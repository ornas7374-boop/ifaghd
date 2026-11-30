'use client';
import { Renderer, Program, Mesh, Triangle, Texture } from 'ogl';

/**
 * One fragment shader, three looks — shared by HalftoneShader + DitherShader:
 *  • halftone: round dots, radius from luminance, source colour kept, random dropout, mask stays sharp
 *  • dither:   ordered Bayer 4×4, monochrome warm grey, blends back to colour
 *  • grade:    zoom, horizontal motion blur, saturation, darken
 */
const vertex = /* glsl */ `#version 300 es
in vec2 position; in vec2 uv; out vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0., 1.); }`;

const fragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform sampler2D uTexA, uTexB, uMask;
uniform vec2 uRes, uImg, uFocus;
uniform float uDpr, uZoom, uCell, uDropout, uMix, uUseMask, uDither, uBlurX, uSat, uDark, uAlphaDots, uTime, uDotGain;

vec2 coverUV(vec2 fc){
  vec2 s = uRes / uImg; float sc = max(s.x, s.y) * uZoom;
  vec2 size = uImg * sc; vec2 off = (uRes - size) * uFocus;
  return (fc - off) / size;
}
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 sampleImg(vec2 uv, float bias){
  vec3 c = texture(uTexA, uv, bias).rgb;
  if (uMix > 0.001) c = mix(c, texture(uTexB, uv, bias).rgb, uMix);
  return c;
}
vec3 sampleBlur(vec2 fc, float bias){
  if (uBlurX < 0.5) return sampleImg(coverUV(fc), bias);
  vec3 acc = vec3(0.); float w = 0.;
  for (int i = -4; i <= 4; i++){
    float k = 1. - abs(float(i)) / 5.;
    acc += sampleImg(coverUV(fc + vec2(float(i) * uBlurX * uDpr * .25, 0.)), bias) * k; w += k;
  }
  return acc / w;
}
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
float bayer4(vec2 p){
  int x = int(mod(p.x, 4.)), y = int(mod(p.y, 4.));
  int i = x + y * 4;
  int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
  return (float(m[i]) + .5) / 16.;
}
vec3 grade(vec3 c){
  c = mix(vec3(lum(c)), c, uSat);
  return c * (1. - uDark);
}
void main(){
  vec2 fc = gl_FragCoord.xy;
  vec3 direct = grade(sampleBlur(fc, 0.));
  float m = uUseMask > .001 ? texture(uMask, coverUV(fc)).r * uUseMask : 0.;

  // ── halftone ──
  float cellPx = max(uCell, 1.) * uDpr;
  float h = smoothstep(1.05, 2.6, uCell);
  vec3 col = direct; float a = 1.;
  if (h > 0.) {
    vec2 id = floor(fc / cellPx);
    vec2 center = (id + .5) * cellPx;
    vec3 sc = grade(sampleBlur(center, log2(cellPx)));
    float L = lum(sc);
    float r = cellPx * .5 * sqrt(L) * uDotGain;
    float d = length(fc - center);
    float dot_ = 1. - smoothstep(r - .9, r + .6, d);
    float n = hash(id + 7.13);
    float keep = step(uDropout, n * .98 + .01);
    dot_ *= keep;
    vec3 dots = sc * dot_;
    col = mix(direct, dots, h);
    a = mix(1., dot_, h * uAlphaDots);
  }
  // ── dither ──
  if (uDither > 0.001) {
    float t = bayer4(floor(fc / (2. * uDpr)));
    float L = lum(col);
    vec3 dark = vec3(.075, .068, .062), light = vec3(.86, .83, .78);
    vec3 dith = L > t ? light : dark;
    col = mix(col, dith, uDither);
  }
  // mask keeps the phone + hand crisp, whatever the effect is doing
  col = mix(col, grade(sampleImg(coverUV(fc), 0.)) * (1. - uDark * .0), m);
  a = mix(a, 1., m);
  outColor = vec4(col * a, a);
}`;

export type ShaderState = {
  cell: number; dropout: number; mix: number; zoom: number; dither: number; blurX: number;
  sat: number; dark: number; useMask: number; alphaDots: number; focusX: number; focusY: number; dotGain: number;
};

export const defaultState = (): ShaderState => ({
  cell: 1, dropout: 0, mix: 0, zoom: 1, dither: 0, blurX: 0, sat: 1, dark: 0, useMask: 0,
  alphaDots: 1, focusX: 0.5, focusY: 0.5, dotGain: 1.15,
});

type Opts = { src: string; srcB?: string; mask?: string; video?: HTMLVideoElement | null; size: [number, number] };

export class MediaShader {
  state: ShaderState = defaultState();
  private renderer: Renderer;
  private program: Program;
  private mesh: Mesh;
  private texA: Texture; private texB: Texture; private texMask: Texture;
  private video?: HTMLVideoElement | null;
  private last = '';
  private ro: ResizeObserver;
  visible = true;
  private dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  constructor(public canvas: HTMLCanvasElement, opts: Opts) {
    this.renderer = new Renderer({ canvas, dpr: this.dpr, alpha: true, premultipliedAlpha: true, antialias: false, webgl: 2 });
    const gl = this.renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    const mk = (mip = true) => new Texture(gl, { generateMipmaps: mip, minFilter: mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR });
    this.video = opts.video;
    this.texA = mk(!opts.video); this.texB = mk(); this.texMask = mk(false);
    const load = (tex: Texture, url?: string) => {
      if (!url) return;
      const img = new Image(); img.decoding = 'async'; img.src = url;
      img.onload = () => { tex.image = img; this.last = ''; };
    };
    if (!opts.video) load(this.texA, opts.src);
    load(this.texB, opts.srcB); load(this.texMask, opts.mask);
    this.program = new Program(gl, {
      vertex, fragment, transparent: true, depthTest: false,
      uniforms: {
        uTexA: { value: this.texA }, uTexB: { value: this.texB }, uMask: { value: this.texMask },
        uRes: { value: [1, 1] }, uImg: { value: opts.size }, uFocus: { value: [0.5, 0.5] },
        uDpr: { value: this.dpr }, uZoom: { value: 1 }, uCell: { value: 1 }, uDropout: { value: 0 }, uMix: { value: 0 },
        uUseMask: { value: 0 }, uDither: { value: 0 }, uBlurX: { value: 0 }, uSat: { value: 1 }, uDark: { value: 0 },
        uAlphaDots: { value: 1 }, uTime: { value: 0 }, uDotGain: { value: 1.15 },
      },
    });
    this.mesh = new Mesh(gl, { geometry: new Triangle(gl), program: this.program });
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas.parentElement || canvas);
    this.resize();
  }

  resize() {
    const box = this.canvas.parentElement || this.canvas;
    const { clientWidth: w, clientHeight: h } = box;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    // OGL writes px sizes into style; keep the canvas fluid
    this.canvas.style.width = '100%'; this.canvas.style.height = '100%';
    this.program.uniforms.uRes.value = [w * this.dpr, h * this.dpr];
    this.last = '';
  }

  render() {
    if (!this.visible) return;
    const v = this.video;
    const videoLive = !!v && v.readyState >= 2;
    if (videoLive) { this.texA.image = v!; this.texA.needsUpdate = true; }
    const s = this.state;
    const key = Object.values(s).map((n) => n.toFixed(3)).join('|');
    if (!videoLive && key === this.last) return;
    this.last = key;
    const u = this.program.uniforms;
    u.uCell.value = s.cell; u.uDropout.value = s.dropout; u.uMix.value = s.mix; u.uZoom.value = s.zoom;
    u.uDither.value = s.dither; u.uBlurX.value = s.blurX; u.uSat.value = s.sat; u.uDark.value = s.dark;
    u.uUseMask.value = s.useMask; u.uAlphaDots.value = s.alphaDots; u.uFocus.value = [s.focusX, s.focusY];
    u.uDotGain.value = s.dotGain;
    this.renderer.render({ scene: this.mesh });
  }

  destroy() {
    this.ro.disconnect();
    this.renderer.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

/** Global registry so the master timeline can drive any layer by id. */
export const shaders = new Map<string, MediaShader>();
