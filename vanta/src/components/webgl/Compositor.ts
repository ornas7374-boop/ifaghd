import * as THREE from 'three';
import { HALFTONE_GLSL } from './HalftoneShader';
import { DITHER_GLSL } from './DitherShader';
import type { Rect } from '@/lib/math';

/** Master-stage compositor: hero halftone · phone halftone + sharp mask · drive video with dither. */
const FRAG = /* glsl */ `precision highp float;
uniform sampler2D tHero,tPhone,tMask;
uniform vec4 rHero,rPhone;
uniform float hOp,hCell,hDrop,hScale;
uniform float pOp,pCell,pDrop,pScale,pMaskK,pBright;
${HALFTONE_GLSL}
${DITHER_GLSL}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec3 col=vec3(0.);
  if(hOp>.001){vec2 uh=toUV(p,rHero,hScale);float ef=smoothstep(1.,.8,uh.y)*smoothstep(0.,.06,uh.x)*smoothstep(1.,.94,uh.x)*(1.-smoothstep(.28,.5,length((uh-vec2(.6,.5))*vec2(1.,.75))));col+=dots(tHero,p,rHero,hScale,hCell,hDrop)*hOp*ef;}
  if(pOp>.001){
    vec3 face=dots(tPhone,p,rPhone,pScale,pCell,pDrop);
    vec3 sharp=tx(tPhone,toUV(p,rPhone,pScale));
    float m=texture2D(tMask,clamp(toUV(p,rPhone,pScale),0.,1.)).r*pMaskK;
    col+=mix(face,sharp,m)*pOp*pBright;
  }
  if(dOp>.001)col+=drive(p)*dOp;
  gl_FragColor=vec4(col,1.);
}`;
const VERT = 'void main(){gl_Position=vec4(position.xy,0.,1.);}';

export type CompUniforms = {
  rHero: Rect; rPhone: Rect; rDrive: Rect; time: number;
  hOp: number; hCell: number; hDrop: number; hScale: number;
  pOp: number; pCell: number; pDrop: number; pScale: number; pMaskK: number; pBright: number;
  dOp: number; dDither: number; dBlur: number; dScale: number; dSat: number;
};

export class Compositor {
  renderer: THREE.WebGLRenderer;
  private mat: THREE.ShaderMaterial;
  private scene = new THREE.Scene();
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private dpr = 1;
  video: HTMLVideoElement;
  private loaded = 0;
  onReady?: () => void;
  usingVideo = false;

  constructor(public canvas: HTMLCanvasElement, opts: { video: string; fallback: string }) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    this.renderer.autoClear = false;
    const load = (src: string) => {
      const t = new THREE.TextureLoader().load(src, () => { if (++this.loaded === 3) this.onReady?.(); });
      t.flipY = false; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      return t;
    };
    // DRIVE: real <video> as a VideoTexture (autoplay, muted, loop, playsInline); poster still until it plays
    const v = document.createElement('video');
    Object.assign(v, { src: opts.video, muted: true, loop: true, playsInline: true, autoplay: true, preload: 'auto', crossOrigin: 'anonymous' });
    v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    this.video = v;
    const still = load(opts.fallback);
    const vt = new THREE.VideoTexture(v); vt.flipY = false; vt.minFilter = THREE.LinearFilter; vt.generateMipmaps = false;
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false,
      uniforms: {
        uRes: { value: new THREE.Vector2(1, 1) }, uDpr: { value: 1 }, uTime: { value: 0 },
        tHero: { value: load('media/hero.webp') }, tPhone: { value: load('media/phone-hand.webp') },
        tMask: { value: load('media/phone-hand-mask.png') }, tDrive: { value: still },
        rHero: { value: new THREE.Vector4() }, rPhone: { value: new THREE.Vector4() }, rDrive: { value: new THREE.Vector4() },
        hOp: { value: 0 }, hCell: { value: 24 }, hDrop: { value: 0.8 }, hScale: { value: 1 },
        pOp: { value: 0 }, pCell: { value: 28 }, pDrop: { value: 0 }, pScale: { value: 1 }, pMaskK: { value: 0 }, pBright: { value: 1 },
        dOp: { value: 0 }, dDither: { value: 1 }, dBlur: { value: 8 }, dScale: { value: 1.15 }, dSat: { value: 1 },
      },
    });
    v.addEventListener('playing', () => { this.mat.uniforms.tDrive.value = vt; this.usingVideo = true; }, { once: true });
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat));
  }

  /** Play only while the drive scene can be seen. */
  setVideoActive(on: boolean) {
    const v = this.video;
    if (on && v.paused) v.play().catch(() => {});
    else if (!on && !v.paused) v.pause();
  }

  resize(W: number, H: number) {
    this.dpr = Math.min(devicePixelRatio || 1, 1.5);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(W, H, false);
    this.mat.uniforms.uRes.value.set(Math.round(W * this.dpr), Math.round(H * this.dpr));
    this.mat.uniforms.uDpr.value = this.dpr;
  }

  render(u: CompUniforms) {
    const U = this.mat.uniforms, d = this.dpr;
    const r4 = (k: string, r: Rect) => U[k].value.set(r.x * d, r.y * d, r.w * d, r.h * d);
    r4('rHero', u.rHero); r4('rPhone', u.rPhone); r4('rDrive', u.rDrive);
    U.uTime.value = u.time;
    for (const k of ['hOp', 'hCell', 'hDrop', 'hScale', 'pOp', 'pCell', 'pDrop', 'pScale', 'pMaskK', 'pBright', 'dOp', 'dDither', 'dBlur', 'dScale', 'dSat'] as const) U[k].value = u[k];
    this.renderer.render(this.scene, this.cam);
  }

  dispose() { this.video.pause(); this.video.src = ''; this.renderer.dispose(); this.renderer.forceContextLoss(); }
}
