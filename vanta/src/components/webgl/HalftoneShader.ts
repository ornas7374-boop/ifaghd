/**
 * HALFTONE — the prototype's dots(), unchanged. Round dots sized by sqrt(luminance), source colour kept,
 * random dropout by cell hash, blends back to the sharp image as the cell shrinks to 1px.
 * Shared helpers (hash, toUV, tx) live here too; the compositor and any other ShaderMaterial can include it.
 */
export const HALFTONE_GLSL = /* glsl */ `
uniform vec2 uRes; uniform float uDpr, uTime;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 toUV(vec2 p,vec4 r,float sc){p=(p-uRes*.5)/sc+uRes*.5;return (p-r.xy)/r.zw;}
vec3 tx(sampler2D t,vec2 uv){if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return vec3(0.);return texture2D(t,uv).rgb;}
vec3 dots(sampler2D t,vec2 p,vec4 r,float sc,float cellCss,float drop){
  vec3 sharp=tx(t,toUV(p,r,sc));
  if(cellCss<1.05)return sharp;
  float cell=max(cellCss*uDpr,1.);
  vec2 g=floor(p/cell);vec2 c=(g+.5)*cell;
  vec3 col=tx(t,toUV(c,r,sc));
  float l=dot(col,vec3(.299,.587,.114));
  float rad=sqrt(l)*.66;
  float d=length(p-c)/cell;
  float aa=1.2/cell;
  float a=1.-smoothstep(rad-aa,rad+aa,d);
  if(hash(g)<drop)a=0.;
  vec3 dc=col*a*1.45;
  return mix(sharp,dc,smoothstep(1.05,3.,cellCss));
}`;

export const HALFTONE_UNIFORMS = ['hOp', 'hCell', 'hDrop', 'hScale', 'pOp', 'pCell', 'pDrop', 'pScale', 'pMaskK', 'pBright'] as const;
