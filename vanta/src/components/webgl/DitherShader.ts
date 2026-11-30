/**
 * DITHER — the prototype's bayer4() + drive(), unchanged: ±1.5px camera shake, 7-tap horizontal
 * motion blur (dBlur px), desaturation, and an ordered Bayer 4×4 warm-grey dither that blends to colour.
 * Requires HALFTONE_GLSL (toUV, tx, uTime, uDpr) to be included first.
 */
export const DITHER_GLSL = /* glsl */ `
uniform sampler2D tDrive; uniform vec4 rDrive;
uniform float dOp,dDither,dBlur,dScale,dSat;
float b2(vec2 a){a=floor(a);return fract(dot(a,vec2(.5,a.y*.75)));}
float bayer4(vec2 a){return b2(.5*a)*.25+b2(a);}
vec3 drive(vec2 p){
  p+=vec2(sin(uTime*1.57)*1.5,cos(uTime*1.31)*1.)*uDpr;
  vec3 c=vec3(0.);float b=dBlur*uDpr/3.;
  for(int i=-3;i<=3;i++){c+=tx(tDrive,toUV(p+vec2(float(i)*b,0.),rDrive,dScale));}
  c/=7.;
  float l=dot(c,vec3(.299,.587,.114));
  c=mix(vec3(l),c,dSat);
  if(dDither>.001){
    float th=bayer4(floor(p/(2.*uDpr)));
    float lv=step(th,l*1.15+.02);
    vec3 mono=mix(vec3(.055,.05,.045),vec3(.86,.81,.73),lv);
    c=mix(c,mono,dDither);
  }
  return c;
}`;
