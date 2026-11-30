import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { HALFTONE_GLSL } from './HalftoneShader';
import { RING, spark } from '@/lib/data';
import type { Rect } from '@/lib/math';

/**
 * HERO CARDS — a cylinder of glass trading cards around the head, in Three.js.
 *  • glass: MeshPhysicalMaterial (transmission, roughness .15, clearcoat 1, a touch of iridescence)
 *    refracting the halftone portrait, which is drawn in this scene as an opaque backdrop
 *  • faces: CanvasTexture per card (ticker, price, % change, glowing chart line)
 *  • occlusion: hero-cutout.webp masks every fragment that is behind the head plane (z < 0)
 *  • post: depth of field (front sharp, back soft) + rotational motion blur in one gather pass,
 *    and a bloom (quarter-res layer + separable Gaussian) fed only by the chart lines
 */

const LAYER_GLOW = 1;
const D = 1400; // camera distance — 1 world unit = 1 CSS px on the head plane

export type CardDraw = { i: number; m: THREE.Matrix4; alpha: number; lod: number; sweep: number };

type CardRig = {
  glass: THREE.Mesh; front: THREE.Mesh; back: THREE.Mesh; glow: THREE.Mesh;
  glassMat: THREE.MeshPhysicalMaterial; frontMat: THREE.MeshBasicMaterial; backMat: THREE.MeshBasicMaterial; glowMat: THREE.MeshBasicMaterial;
  bias: { value: number }; alpha: { value: number }; sweep: { value: number };
};

// ── occlusion + per-card controls, injected into the stock materials ──
const occ = {
  tCut: { value: null as THREE.Texture | null },
  rCut: { value: new THREE.Vector4(0, 0, 1, 1) },
  uOccOn: { value: 0 },
  uViewport: { value: new THREE.Vector2(1, 1) },
};
function patch(mat: THREE.Material, opts: { bias?: { value: number }; alpha?: { value: number }; sweep?: { value: number }; glass?: boolean }) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, occ, { uBias: opts.bias ?? { value: 0 }, uCardAlpha: opts.alpha ?? { value: 1 }, uSweep: opts.sweep ?? { value: -9 } });
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'varying float vWZ;\nvoid main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vWZ = (modelMatrix * vec4(transformed, 1.0)).z;');
    let fs = sh.fragmentShader.replace(
      'void main() {',
      `uniform sampler2D tCut; uniform vec4 rCut; uniform vec2 uViewport; uniform float uOccOn, uBias, uCardAlpha, uSweep; varying float vWZ;
void main() {
  if (uOccOn > .5 && vWZ < 0.) {
    vec2 sp = vec2(gl_FragCoord.x, uViewport.y - gl_FragCoord.y) / uViewport;
    vec2 cu = (sp - rCut.xy) / rCut.zw;
    if (cu.x > 0. && cu.y > 0. && cu.x < 1. && cu.y < 1. && texture2D(tCut, cu).a > .5) discard;
  }`,
    );
    if (fs.includes('#include <map_fragment>'))
      fs = fs.replace('#include <map_fragment>', `#ifdef USE_MAP
  diffuseColor *= texture2D(map, vMapUv, uBias);
#endif`);
    fs = fs.replace('#include <dithering_fragment>', opts.glass
      ? '#include <dithering_fragment>\n gl_FragColor.a = uCardAlpha * mix(.1, 1., gl_FragColor.a);'
      : `#include <dithering_fragment>
  #ifdef USE_MAP
  { float d = vMapUv.x * .75 + (1. - vMapUv.y) * .45 - uSweep;
    float sw = exp(-d * d * 36.) * .32 + exp(-d * d * 400.) * .25;
    gl_FragColor.rgb += vec3(sw) * gl_FragColor.a; }
  #endif
  gl_FragColor.a *= uCardAlpha;`);
    sh.fragmentShader = fs;
  };
}

// ── card faces: drawn once in 2D (prototype's drawAtlas cell, one canvas per card) ──
function drawFace(i: number, lineOnly: boolean, font: string) {
  const [t, p, c, up] = RING[i];
  const CW = 512, CH = 320;
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
  const x = cv.getContext('2d')!;
  const w = CW - 24, h = CH - 24, r = 38;
  x.translate(12, 12);
  const path = () => { x.beginPath(); x.moveTo(r, 0); x.arcTo(w, 0, w, h, r); x.arcTo(w, h, 0, h, r); x.arcTo(0, h, 0, 0, r); x.arcTo(0, 0, w, 0, r); x.closePath(); };
  const col = up ? '#34D27B' : '#FF4D4D';
  const pts = spark(i * 77 + 13, up, 30).split(' ').map((s) => s.split(',').map(Number));
  const cx0 = 26, cy0 = h * 0.52, cw = w - 52, chh = h * 0.38;
  const line = () => { x.beginPath(); pts.forEach(([px, py], k) => { const X = cx0 + (px / 100) * cw, Y = cy0 + (py / 30) * chh; if (k) x.lineTo(X, Y); else x.moveTo(X, Y); }); };
  if (lineOnly) {
    line(); x.strokeStyle = col; x.lineWidth = 7; x.lineJoin = 'round'; x.stroke();
  } else {
    path(); const bg = x.createLinearGradient(0, 0, w * 0.4, h);
    bg.addColorStop(0, 'rgba(58,66,62,0.62)'); bg.addColorStop(1, 'rgba(16,19,18,0.5)'); x.fillStyle = bg; x.fill();
    x.save(); path(); x.clip();
    const hl = x.createLinearGradient(0, 0, 0, h * 0.5); hl.addColorStop(0, 'rgba(255,255,255,0.10)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = hl; x.fillRect(0, 0, w, h * 0.5);
    line(); x.lineTo(cx0 + cw, cy0 + chh); x.lineTo(cx0, cy0 + chh); x.closePath();
    const ar = x.createLinearGradient(0, cy0, 0, cy0 + chh); ar.addColorStop(0, up ? 'rgba(52,210,123,0.28)' : 'rgba(255,77,77,0.24)'); ar.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = ar; x.fill();
    line(); x.strokeStyle = col; x.lineWidth = 5; x.lineJoin = 'round'; x.shadowColor = col; x.shadowBlur = 22; x.stroke(); x.shadowBlur = 0;
    x.restore();
    path(); x.strokeStyle = 'rgba(255,255,255,0.24)'; x.lineWidth = 3; x.stroke();
    x.textBaseline = 'top';
    x.fillStyle = '#fff'; x.font = `600 34px ${font}`; x.fillText(t, 28, 26);
    x.fillStyle = col; x.font = `500 30px ${font}`; x.textAlign = 'right'; x.fillText(c, w - 28, 28); x.textAlign = 'left';
    x.fillStyle = '#F5F5F5'; x.font = `400 54px ${font}`; x.fillText('$' + p, 28, 74);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// ── final pass: DOF + motion blur gather, bloom add, linear → sRGB, premultiplied out ──
const POST_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tColor, tDepth, tBloom;
uniform vec2 uRes; uniform vec4 uBox; uniform float uNear, uFar, uD, uR, uAperture, uOmega, uDpr, uBloom;
varying vec2 vUv;
float zWorldAt(vec2 uv, out float raw){ raw = texture2D(tDepth, uv).x; return uD + perspectiveDepthToViewZ(raw, uNear, uFar); }
float cocOf(float raw, float zw){ return raw >= .99999 ? 0. : clamp((uR * .8 - zw) / uR, 0., 2.) * uAperture * uDpr; }
vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
void main(){
  vec4 c0 = texture2D(tColor, vUv);
  vec4 acc = c0;
  vec2 px = vUv * uRes;
  bool inBox = px.x > uBox.x && px.y > uBox.y && px.x < uBox.z && px.y < uBox.w;
  if (inBox && (uAperture > .01 || abs(uOmega) > 1e-5)) {
    float raw0; float z0 = zWorldAt(vUv, raw0);
    float coc0 = cocOf(raw0, z0);
    // rotational motion blur: screen velocity of a point on the cylinder is omega * z
    float zmb = z0;
    if (raw0 >= .99999) { // empty pixel: borrow the nearest card depth so edges smear outward too
      for (int k = 1; k <= 4; k++) { float rr; float zz = zWorldAt(vUv + vec2(float(k) * 10. * uDpr / uRes.x, 0.), rr); if (rr < .99999) { zmb = zz; break; }
        zz = zWorldAt(vUv - vec2(float(k) * 10. * uDpr / uRes.x, 0.), rr); if (rr < .99999) { zmb = zz; break; } }
      if (zmb == z0) zmb = 0.;
    }
    float mb = clamp(uOmega * zmb * uDpr, -40. * uDpr, 40. * uDpr);
    float maxR = max(coc0, uAperture * uDpr * 1.6);
    float wsum = 1.;
    const int N = 16;
    for (int i = 0; i < N; i++) {
      float fi = float(i);
      float r = sqrt((fi + .5) / float(N)) * maxR;
      float th = fi * 2.39996;
      vec2 o = vec2(cos(th), sin(th)) * r + vec2(mb * (fi / float(N - 1) - .5), 0.);
      vec2 uv = vUv + o / uRes;
      float rs; float zs = zWorldAt(uv, rs);
      float cs = cocOf(rs, zs);
      float w = smoothstep(r - 1., r + .5, max(cs, coc0)) ;
      if (abs(mb) > .5) w = max(w, rs < .99999 ? 1. : 0.);
      acc += texture2D(tColor, uv) * w; wsum += w;
    }
    acc /= wsum;
  }
  vec4 b = texture2D(tBloom, vUv) * uBloom;
  acc.rgb += b.rgb; acc.a = max(acc.a, max(b.r, max(b.g, b.b)) * .9);
  acc.a = clamp(acc.a, 0., 1.);
  vec3 un = acc.a > 1e-4 ? acc.rgb / acc.a : vec3(0.);
  gl_FragColor = vec4(toSRGB(clamp(un, 0., 4.)) * acc.a, acc.a);
}`;

// halftone portrait backdrop (same dots() as the compositor) — opaque, so the glass can refract it
const BACKDROP_FRAG = /* glsl */ `precision highp float;
uniform sampler2D tHero; uniform vec4 rHero; uniform float hOp, hCell, hDrop, hScale;
${HALFTONE_GLSL}
vec3 toLinear(vec3 c){ return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uh = toUV(p, rHero, hScale);
  float ef = smoothstep(1.,.8,uh.y)*smoothstep(0.,.06,uh.x)*smoothstep(1.,.94,uh.x)*(1.-smoothstep(.28,.5,length((uh-vec2(.6,.5))*vec2(1.,.75))));
  vec3 c = dots(tHero, p, rHero, hScale, hCell, hDrop) * hOp * ef;
  float a = max(c.r, max(c.g, c.b));
  gl_FragColor = vec4(toLinear(c), a);
}`;

export class HeroCards {
  renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 20, 6000);
  private rt!: THREE.WebGLRenderTarget;
  private rtGlow!: THREE.WebGLRenderTarget;
  private rtBlurA!: THREE.WebGLRenderTarget;
  private rtBlurB!: THREE.WebGLRenderTarget;
  private blurMat = new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
      void main(){ vec4 c = texture2D(tSrc, vUv) * .2270270;
        c += (texture2D(tSrc, vUv + uDir * 1.3846153) + texture2D(tSrc, vUv - uDir * 1.3846153)) * .3162162;
        c += (texture2D(tSrc, vUv + uDir * 3.2307692) + texture2D(tSrc, vUv - uDir * 3.2307692)) * .0702702;
        gl_FragColor = c; }`,
    uniforms: { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false,
  });
  private blurScene = new THREE.Scene();
  private post: THREE.ShaderMaterial;
  private postScene = new THREE.Scene();
  private orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private backdrop: THREE.ShaderMaterial;
  private rigs: CardRig[] = [];
  private dpr = 1;
  private W = 1; private H = 1;
  mobile = false;
  private cw = 176; private chh = 108;

  constructor(public canvas: HTMLCanvasElement, opts: { mobile: boolean; count: number }) {
    this.mobile = opts.mobile;
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the post pass encodes sRGB itself
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    this.scene.environmentIntensity = 0.9;
    pmrem.dispose();

    const loader = new THREE.TextureLoader();
    const cut = loader.load('media/hero-cutout.webp'); cut.flipY = false; cut.generateMipmaps = false; cut.minFilter = THREE.LinearFilter;
    occ.tCut.value = cut;
    const hero = loader.load('media/hero.webp'); hero.flipY = false; hero.generateMipmaps = false; hero.minFilter = THREE.LinearFilter;

    // backdrop: full-screen halftone portrait, drawn first, never depth-tested, never blurred
    this.backdrop = new THREE.ShaderMaterial({
      vertexShader: 'void main(){gl_Position=vec4(position.xy,.999,1.);}', fragmentShader: BACKDROP_FRAG,
      depthTest: false, depthWrite: false,
      uniforms: {
        tHero: { value: hero }, rHero: { value: new THREE.Vector4() }, uRes: { value: new THREE.Vector2() }, uDpr: { value: 1 }, uTime: { value: 0 },
        hOp: { value: 1 }, hCell: { value: 24 }, hDrop: { value: 0.8 }, hScale: { value: 1 },
      },
    });
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.backdrop);
    bd.frustumCulled = false; bd.renderOrder = -10;
    this.scene.add(bd);

    this.buildCards(opts.count);

    this.post = new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: POST_FRAG, depthTest: false, depthWrite: false, transparent: false,
      uniforms: {
        tColor: { value: null }, tDepth: { value: null }, tBloom: { value: null },
        uRes: { value: new THREE.Vector2() }, uNear: { value: 20 }, uFar: { value: 6000 }, uD: { value: D }, uR: { value: 255 },
        uAperture: { value: 0 }, uOmega: { value: 0 }, uDpr: { value: 1 }, uBloom: { value: 1.6 }, uBox: { value: new THREE.Vector4() },
      },
    });
    this.postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post));
    this.blurScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.blurMat));
  }

  private buildCards(count: number) {
    this.rigs.forEach((r) => { this.scene.remove(r.glass, r.front, r.back, r.glow); });
    this.rigs = [];
    const cw = this.mobile ? 104 : 176, chh = this.mobile ? 66 : 108, rad = this.mobile ? 12 : 20, depth = this.mobile ? 2 : 3;
    this.cw = cw; this.chh = chh;
    const slab = new THREE.ExtrudeGeometry(roundedRect(cw - 4, chh - 4, rad), { depth, bevelEnabled: true, bevelThickness: 0.8, bevelSize: 1.2, bevelSegments: 3, curveSegments: 8 });
    slab.translate(0, 0, -depth / 2);
    const plane = new THREE.PlaneGeometry(cw * (512 / 488), chh * (320 / 296)); // texture has a 12px transparent margin
    const font = getComputedStyle(document.body).fontFamily || 'Inter Tight, system-ui, sans-serif';
    for (let i = 0; i < count; i++) {
      const bias = { value: 0 }, alpha = { value: 1 }, sweep = { value: 0.5 };
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xdfe8e3, metalness: 0, roughness: 0.15, transmission: 1, thickness: depth * 1.6, ior: 1.45,
        clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.22, iridescenceIOR: 1.3, iridescenceThicknessRange: [120, 420],
        specularIntensity: 1, envMapIntensity: 1.1, transparent: true, depthWrite: true,
      });
      patch(glassMat, { alpha, glass: true });
      const face = drawFace(i, false, font), glowTex = drawFace(i, true, font);
      const frontMat = new THREE.MeshBasicMaterial({ map: face, transparent: true, depthWrite: false });
      const backMat = new THREE.MeshBasicMaterial({ map: face, transparent: true, depthWrite: false, color: 0x808080 });
      const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(2.4, 2.4, 2.4) });
      [frontMat, backMat].forEach((m) => patch(m, { bias, alpha, sweep }));
      patch(glowMat, { bias, alpha });
      const glass = new THREE.Mesh(slab, glassMat);
      const front = new THREE.Mesh(plane, frontMat);
      const back = new THREE.Mesh(plane, backMat);
      const glow = new THREE.Mesh(plane, glowMat);
      glow.layers.set(LAYER_GLOW);
      for (const m of [glass, front, back, glow]) { m.matrixAutoUpdate = false; m.frustumCulled = false; this.scene.add(m); }
      this.rigs.push({ glass, front, back, glow, glassMat, frontMat, backMat, glowMat, bias, alpha, sweep });
    }
  }

  get cardSize() { return [this.cw, this.chh]; }

  resize(W: number, H: number, mobile: boolean, count: number) {
    if (mobile !== this.mobile || count !== this.rigs.length) { this.mobile = mobile; this.buildCards(count); }
    this.W = W; this.H = H;
    this.dpr = Math.min(devicePixelRatio || 1, 1.5);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(W, H, false);
    this.camera.fov = (2 * Math.atan(H / 2 / D) * 180) / Math.PI;
    this.camera.aspect = W / H; this.camera.position.set(0, 0, D); this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();
    const pw = Math.round(W * this.dpr), ph = Math.round(H * this.dpr);
    this.rt?.dispose();
    this.rt = new THREE.WebGLRenderTarget(pw, ph, { type: THREE.HalfFloatType, samples: 2, depthTexture: new THREE.DepthTexture(pw, ph, THREE.FloatType) });
    const gw = Math.max(1, Math.round(pw / 4)), gh = Math.max(1, Math.round(ph / 4));
    [this.rtGlow, this.rtBlurA, this.rtBlurB].forEach((t) => t?.dispose());
    this.rtGlow = new THREE.WebGLRenderTarget(gw, gh, { type: THREE.HalfFloatType });
    this.rtBlurA = new THREE.WebGLRenderTarget(gw, gh, { type: THREE.HalfFloatType });
    this.rtBlurB = new THREE.WebGLRenderTarget(gw, gh, { type: THREE.HalfFloatType });
    occ.uViewport.value.set(pw, ph);
    const P = this.post.uniforms; P.uRes.value.set(pw, ph); P.uDpr.value = this.dpr;
    const B = this.backdrop.uniforms; B.uRes.value.set(pw, ph); B.uDpr.value = this.dpr;
  }

  /**
   * One frame. `cards` carry world matrices built exactly like the prototype (px units, head-centred);
   * `hero` drives the backdrop halftone; `occlude` is the cut-out rect (screen px) or null.
   */
  render(o: {
    cards: CardDraw[]; hero: { rect: Rect; op: number; cell: number; drop: number; scale: number };
    occlude: Rect | null; R: number; omega: number; dof: boolean; motionBlur: boolean;
  }) {
    const d = this.dpr;
    const B = this.backdrop.uniforms;
    B.rHero.value.set(o.hero.rect.x * d, o.hero.rect.y * d, o.hero.rect.w * d, o.hero.rect.h * d);
    B.hOp.value = o.hero.op; B.hCell.value = o.hero.cell; B.hDrop.value = o.hero.drop; B.hScale.value = o.hero.scale;
    occ.uOccOn.value = o.occlude ? 1 : 0;
    if (o.occlude) occ.rCut.value.set(o.occlude.x / this.W, o.occlude.y / this.H, o.occlude.w / this.W, o.occlude.h / this.H);

    const shown = new Set<number>();
    const flipY = new THREE.Matrix4().makeRotationY(Math.PI);
    const zOff = (z: number) => new THREE.Matrix4().makeTranslation(0, 0, z);
    const slabFront = (this.mobile ? 1 : 1.5) + 0.8 + 0.7; // half depth + bevel + gap: faces sit just in front of the glass
    for (const c of o.cards) {
      const r = this.rigs[c.i]; if (!r) continue;
      shown.add(c.i);
      r.glass.matrix.copy(c.m); r.glass.matrixWorldNeedsUpdate = true;
      r.front.matrix.copy(c.m).multiply(zOff(slabFront));
      r.glow.matrix.copy(r.front.matrix);
      r.back.matrix.copy(c.m).multiply(zOff(-slabFront)).multiply(flipY);
      r.alpha.value = c.alpha; r.bias.value = c.lod; r.sweep.value = c.sweep;
      for (const m of [r.glass, r.front, r.back, r.glow]) { m.visible = c.alpha > 0.003; m.matrixWorld.copy(m.matrix); }
      // explicit draw order: back-to-front by card depth; within a card, far face → glass → near face
      const facing = c.m.elements[10] >= 0; // card's +z axis points at the camera
      const base = 1000 + Math.round(c.m.elements[14]) * 4;
      r.back.renderOrder = base + (facing ? 0 : 2); r.glass.renderOrder = base + 1; r.front.renderOrder = base + (facing ? 2 : 0); r.glow.renderOrder = base + 3;
    }
    this.rigs.forEach((r, i) => { if (!shown.has(i)) [r.glass, r.front, r.back, r.glow].forEach((m) => (m.visible = false)); });

    // screen-space bounds of every drawn card (+ blur margin) so the gather pass skips empty sky
    const v = new THREE.Vector3(), box = [Infinity, Infinity, -Infinity, -Infinity];
    const hw = this.cw * 0.6, hh = this.chh * 0.6;
    for (const c of o.cards) for (const [cx, cy] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) {
      v.set(cx, cy, 0).applyMatrix4(c.m).project(this.camera);
      const X = (v.x * 0.5 + 0.5) * this.W * d, Y = (v.y * 0.5 + 0.5) * this.H * d;
      box[0] = Math.min(box[0], X); box[1] = Math.min(box[1], Y); box[2] = Math.max(box[2], X); box[3] = Math.max(box[3], Y);
    }
    const pad = 60 * d;
    this.post.uniforms.uBox.value.set(box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad);
    const ren = this.renderer;
    // 1) chart-line layer → quarter-res target → two separable Gaussian passes (wide, then wider)
    ren.setClearColor(0, 0);
    this.camera.layers.set(LAYER_GLOW);
    occ.uViewport.value.set(this.rtGlow.width, this.rtGlow.height);
    ren.setRenderTarget(this.rtGlow); ren.clear(true, true, true);
    ren.render(this.scene, this.camera);
    this.camera.layers.set(0);
    const gw = this.rtGlow.width, gh = this.rtGlow.height;
    const blur = (src: THREE.WebGLRenderTarget, dst: THREE.WebGLRenderTarget, dx: number, dy: number) => {
      this.blurMat.uniforms.tSrc.value = src.texture; this.blurMat.uniforms.uDir.value.set(dx / gw, dy / gh);
      ren.setRenderTarget(dst); ren.render(this.blurScene, this.orthoCam);
    };
    blur(this.rtGlow, this.rtBlurA, 1.5, 0); blur(this.rtBlurA, this.rtBlurB, 0, 1.5);
    blur(this.rtBlurB, this.rtBlurA, 3.5, 0); blur(this.rtBlurA, this.rtBlurB, 0, 3.5);
    occ.uViewport.value.set(this.rt.width, this.rt.height);
    // 2) main: backdrop + glass + faces into an HDR target with depth
    ren.setRenderTarget(this.rt); ren.setClearColor(0, 0); ren.clear(true, true, true);
    ren.render(this.scene, this.camera);
    // 3) DOF + motion blur + bloom → screen
    const P = this.post.uniforms;
    P.tColor.value = this.rt.texture; P.tDepth.value = this.rt.depthTexture; P.tBloom.value = this.rtBlurB.texture;
    P.uR.value = o.R; P.uAperture.value = o.dof ? 3.2 : 0; P.uOmega.value = o.motionBlur ? o.omega : 0;
    ren.setRenderTarget(null); ren.clear(true, true, true);
    ren.render(this.postScene, this.orthoCam);
  }

  dispose() {
    [this.rt, this.rtGlow, this.rtBlurA, this.rtBlurB].forEach((t) => t?.dispose());
    this.renderer.dispose(); this.renderer.forceContextLoss();
  }
}
