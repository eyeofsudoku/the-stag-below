// core.js: what every level is built from. Random numbers, textures, the material, blocks, beams and small props.
let STAR4 = null; // what burns, moves and watches in level 4 (star.js); nothing in the other levels
// Units are metres. North is -z. Everything is generated, no image files.
const WORLD = { seed: 7, pines: 520, oaks: 95, deadTrees: 90, ferns: 1300, mist: 64 };

/* ---------- random and noise ---------- */
let _s = WORLD.seed;
const rnd = () => { _s = (_s + 0x6D2B79F5) | 0; let t = Math.imul(_s ^ (_s >>> 15), 1 | _s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const range = (a, b) => a + rnd() * (b - a);
const hash = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 974634777); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
function noise(x, y, s = 0, per = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
  const w = v => per ? ((v % per) + per) % per : v;
  return lerp(lerp(hash(w(xi), w(yi), s), hash(w(xi + 1), w(yi), s), fx), lerp(hash(w(xi), w(yi + 1), s), hash(w(xi + 1), w(yi + 1), s), fx), fy);
}

/* ---------- textures: tiny, hard-edged, drawn pixel by pixel ---------- */
function makeTex(w, h, fn, after) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = fn(x, y), i = (y * w + x) * 4;
    im.data[i] = p[0]; im.data[i + 1] = p[1]; im.data[i + 2] = p[2]; im.data[i + 3] = p[3] === undefined ? 255 : p[3];
  }
  g.putImageData(im, 0, 0);
  if (after) after(g);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return FINE.add(t);
}
const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const scl = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const tn = (x, y, cell, s) => noise(x / cell, y / cell, s, 64 / cell);
const stoneBase = (x, y, s = 1) => {
  let c = mixc([92, 90, 78], [140, 134, 112], tn(x, y, 8, s) * .6 + tn(x, y, 2, s + 1) * .4);
  const m = tn(x, y, 16, s + 2) * .6 + tn(x, y, 4, s + 3) * .4;
  if (m > .55) c = mixc(c, [74, 94, 48], clamp((m - .55) * 5) * .8);
  return c;
};
const TEX = {
  litter: makeTex(64, 64, (x, y) => {
    let c = mixc([52, 58, 32], [88, 94, 50], tn(x, y, 8, 11) * .5 + tn(x, y, 2, 12) * .5);
    const l = hash(x >> 1, y >> 1, 13);
    if (l > .9) c = [122, 92, 48]; else if (l > .84) c = [88, 62, 36]; else if (l < .07) c = [32, 38, 22];
    return scl(c, .85 + hash(x, y, 14) * .3);
  }),
  path: makeTex(64, 64, (x, y) => {
    let c = mixc([74, 62, 44], [116, 98, 68], tn(x, y, 16, 21) * .4 + tn(x, y, 4, 22) * .6);
    if (hash(x >> 2, y >> 2, 23) > .9) c = [132, 126, 106];
    if (hash(x >> 1, y, 24) > .95) c = [78, 86, 44];
    return scl(c, .85 + hash(x, y, 25) * .25);
  }),
  rock: makeTex(64, 64, (x, y) => {
    const r = Math.abs(tn(x, y, 16, 31) + tn(x, y, 8, 32) * .5 - .75), layer = tn(x + tn(x, y, 16, 35) * 12, y * 2 % 64, 8, 33);
    let c = mixc([62, 66, 60], [122, 122, 106], layer);
    if (r < .05) c = [36, 40, 36];
    if (tn(x, y, 16, 34) > .62) c = mixc(c, [66, 86, 44], .6);
    return scl(c, .88 + hash(x, y, 36) * .24);
  }),
  brick: makeTex(64, 64, (x, y) => {
    const row = y >> 4, ox = (x + (row & 1) * 16) & 63, col = ox >> 5, bx = ox & 31, by = y & 15;
    const k = .78 + hash(col, row, 41) * .4;
    if (bx === 0 || by === 15) return [38, 40, 32];
    let c = scl(stoneBase(x, y, 42), k);
    if (by === 0 || bx === 1) c = scl(c, 1.2); if (by === 14 || bx === 31) c = scl(c, .72);
    if (hash(x >> 1, y >> 1, 43) > .965) c = scl(c, .55);
    return scl(c, .92 + hash(x, y, 44) * .16);
  }),
  flag: makeTex(64, 64, (x, y) => {
    const row = y >> 5, ox = (x + row * 13) & 63, bx = ox & 31, by = y & 31, k = .82 + hash(ox >> 5, row, 51) * .3;
    if (bx < 2 || by < 2) return tn(x, y, 4, 52) > .5 ? [62, 78, 38] : [40, 42, 30];
    let c = scl(stoneBase(x, y, 53), k * .95);
    if (Math.abs(tn(x, y, 8, 54) - .5) < .02) c = scl(c, .55);
    return scl(c, .92 + hash(x, y, 55) * .16);
  }),
  carved: makeTex(64, 64, (x, y) => (y < 4 || y > 59) ? scl(stoneBase(x, y, 61), .62) : scl(stoneBase(x, y, 62), .95 + hash(x, y, 63) * .14), g => {
    const draw = (c, o) => {
      g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 3;
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(32 + s * 3 + o, 38 + o); g.lineTo(32 + s * 10 + o, 28 + o); g.lineTo(32 + s * 21 + o, 25 + o); g.lineTo(32 + s * 25 + o, 11 + o);
        g.moveTo(32 + s * 11 + o, 28 + o); g.lineTo(32 + s * 9 + o, 12 + o); g.moveTo(32 + s * 19 + o, 25 + o); g.lineTo(32 + s * 17 + o, 13 + o); g.stroke();
      }
      g.beginPath(); g.moveTo(24 + o, 37 + o); g.lineTo(40 + o, 37 + o); g.lineTo(35 + o, 55 + o); g.lineTo(29 + o, 55 + o); g.fill();
    };
    draw('rgba(190,184,152,.75)', 1); draw('rgb(46,48,38)', 0);
  }),
  bark: makeTex(64, 64, (x, y) => {
    const r = tn(x * 1 + tn(x, y, 16, 71) * 6, (y >> 2), 4, 72);
    let c = mixc([40, 34, 26], [98, 84, 64], r);
    if (tn(x, y, 16, 73) > .6) c = mixc(c, [74, 90, 48], .55);
    return scl(c, .85 + hash(x, y, 74) * .3);
  }),
  pine: makeTex(64, 128, (x, y) => {
    const tier = 13, ty = (y % tier) / tier, base = 3 + (y / 128) * 25;
    const hw = base * (.45 + .6 * ty) + (hash(x >> 1, y >> 1, 81) - .5) * 7, d = Math.abs(x - 31.5);
    const on = d < hw && !(hash(x, y, 82) > .8 && d > hw * .35) && !(ty > .8 && hash(x >> 1, y, 83) > .5);
    let c = mixc([26, 42, 28], [74, 96, 52], (1 - ty) * .6 + hash(x, y >> 1, 84) * .4);
    if (d < 2) c = [44, 36, 26];
    return [...c, on ? 255 : 0];
  }),
  leaves: makeTex(64, 64, (x, y) => {
    const d = Math.hypot(x - 32, y - 32) / 32, n = noise(x / 6, y / 6, 91) * .7 + hash(x >> 1, y >> 1, 92) * .5;
    return [...mixc([34, 48, 24], [104, 108, 50], hash(x >> 1, y >> 1, 93) * .7 + (1 - y / 64) * .3), n > .28 + d * d * .75 ? 255 : 0];
  }),
  fern: makeTex(64, 64, () => [40, 56, 26, 0], g => {
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (k - 4) * .3, L = 50 - Math.abs(k - 4) * 4; g.fillStyle = ['#3c5426', '#566f32', '#71853e'][k % 3];
      for (let t = 0; t < L; t += 1.5) {
        const px = 32 + Math.cos(a) * t * .75, py = 63 + Math.sin(a) * t + t * t * .006 * Math.abs(k - 4) * .5, w = 7 * (1 - t / L) + 1;
        g.fillRect(px | 0, py | 0, 1, 2); if ((t / 1.5 | 0) % 2) g.fillRect((px - w / 2) | 0, py | 0, w | 0, 1);
      }
    }
  }),
  ivy: makeTex(64, 64, (x, y) => {
    const v = Math.abs(((x + Math.sin(y * .15) * 4) % 16 + 16) % 16 - 8), len = 24 + hash(x >> 4, 0, 101) * 40;
    const on = y < len && (v < 1 || (v < 6 && hash(x >> 1, y >> 1, 102) > .52));
    return [...mixc([34, 52, 24], [92, 112, 50], hash(x >> 1, y >> 1, 103)), on ? 255 : 0];
  }),
  water: makeTex(64, 64, (x, y) => { const n = tn(x, y, 8, 111) * .6 + tn(x, y, 4, 112) * .4; return n > .7 ? [88, 112, 100] : mixc([30, 48, 44], [62, 84, 74], n); }),
  moss: makeTex(64, 64, (x, y) => {
    let c = mixc([46, 66, 28], [104, 126, 52], tn(x, y, 8, 131) * .5 + tn(x, y, 2, 132) * .5);
    if (tn(x, y, 16, 133) > .66) c = stoneBase(x, y, 134);
    return scl(c, .8 + hash(x, y, 135) * .35);
  }),
  broad: makeTex(64, 64, () => [50, 80, 34, 0], g => {
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .42, L = 34 - Math.abs(k - 3) * 3, x = 32 + Math.cos(a) * L * .75, y = 62 + Math.sin(a) * L;
      g.strokeStyle = '#3a5226'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 63); g.lineTo(x, y); g.stroke();
      g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.fillStyle = ['#36542a', '#486a30', '#587a38'][k % 3]; g.beginPath(); g.ellipse(0, -7, 6.5, 13, 0, 0, 7); g.fill(); g.fillStyle = '#33501f'; g.fillRect(-1, -19, 1, 25); g.restore(); }
  }),
  sigil: makeTex(128, 128, () => [0, 0, 0, 255], g => {
    g.translate(64, 64); g.lineCap = 'round';
    for (const [c, w] of [['#5a1c00', 6], ['#e8701a', 3], ['#ffd27a', 1]]) { g.strokeStyle = c; g.lineWidth = w;
      for (const q of [60, 42, 38]) { g.beginPath(); g.arc(0, 0, q - 3, 0, 7); g.stroke(); }
      for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.translate(0, -48); g.beginPath(); const k = i % 6; g.moveTo(0, -5); g.lineTo(0, 5); if (k & 1) { g.moveTo(-4, -4); g.lineTo(4, 0); } if (k & 2) { g.moveTo(-4, 4); g.lineTo(0, -1); g.lineTo(4, 4); } if (k & 4) { g.moveTo(3, 0); g.arc(0, 0, 3, 0, 7); } g.stroke(); g.restore(); }
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3, 6); g.lineTo(s * 9, -3); g.lineTo(s * 20, -6); g.lineTo(s * 24, -20); g.moveTo(s * 10, -3); g.lineTo(s * 9, -20); g.moveTo(s * 3, 6); g.lineTo(0, 26); g.stroke(); } }
  }),
  puff: makeTex(64, 64, (x, y) => { const d = Math.hypot(x - 32, (y - 32) * 1.5) / 32; return [255, 255, 255, 255 * smooth(1 - d) * (.45 + .55 * noise(x / 9, y / 9, 121))]; }),
  white: makeTex(4, 4, () => [255, 255, 255])
};
FINE.names(TEX);

/* ---------- the material ---------- */
const NL = 9;
const U = {
  uTime: { value: 0 }, uRes: { value: new THREE.Vector2(400, 260) }, uRetro: { value: 0 }, uShine: { value: 1 }, // uShine: relief and wet stone, 0 on slow computers; uRetro: 1 for the pixel look, 0 for the normal one
  uFogOut: { value: new THREE.Vector3() }, uFogIn: { value: new THREE.Vector3(.02, .03, .03) }, uFar: { value: 40 },
  uAmb: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3() }, uDir: { value: new THREE.Vector3(.5, .7, .4).normalize() },
  uAmbIn: { value: new THREE.Vector3(.17, .2, .19) }, uGrade: { value: new THREE.Vector3(1, 1, 1) }, uGradeK: { value: 0 }, // a level can wash all stone and earth in one colour
  uShade: { value: null }, uShadeM: { value: new THREE.Matrix4() }, uShadeP: { value: new THREE.Vector4(0, -99, 0, 1) }, uShadeK: { value: 0 }, // the light that throws a shadow (signs.js): distances seen from it, where it is, how far it reaches
  uLP: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -99, 0, 1)) }, uLC: { value: Array.from({ length: NL }, () => new THREE.Vector3()) }
};
const VS = `
attribute vec3 tint; attribute float sky;
uniform float uTime,uFar,uSway,uFlow,uAddV; uniform vec2 uRes;
uniform vec3 uAmb,uSun,uDir,uAmbIn; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}];
varying vec3 vC; varying vec2 vT; varying vec3 vW; varying float vFog; varying float vSky;
#ifdef TRI
varying vec3 vP;
#endif
#ifdef RELIEF
varying vec3 vN; varying vec4 vE; // where most of the light comes from (all but the lantern), and how much light there is
#endif
void main(){
  vec4 p=vec4(position,1.); vec3 n=normal; vec3 t=tint;
  #ifdef USE_INSTANCING
    p=instanceMatrix*p; n=normalize(mat3(instanceMatrix)*n);
  #endif
  #ifdef TRI
    vP=p.xyz;
  #endif
  #ifdef USE_INSTANCING_COLOR
    t*=instanceColor;
  #endif
  vec4 w=modelMatrix*p; n=normalize(mat3(modelMatrix)*n);
  w.x+=sin(uTime*1.1+w.x*.4+w.z*.3)*uSway*uv.y;
  vW=w.xyz;
  vec3 l=mix(uAmbIn,uAmb*(.72+.28*n.y)+uSun*max(dot(n,uDir),0.),sky);
  vec3 e=uDir*dot(uSun,vec3(.33))*sky*step(0.,dot(n,uDir));
  for(int i=0;i<${NL};i++){ vec3 d=uLP[i].xyz-w.xyz; float r=length(d); float a=max(0.,1.-r/uLP[i].w); l+=uLC[i]*a*a*(.35+.65*max(dot(n,d/max(r,.01)),0.)); if(i>0) e+=d/max(r,.01)*dot(uLC[i],vec3(.33))*a*a*.65*step(0.,dot(n,d)); }
  vC=uAddV>.5?tint:t*min(l,vec3(1.15)); vSky=sky;
  #ifdef RELIEF
    vN=n; vE=vec4(e,dot(min(l,vec3(1.15)),vec3(.33)));
  #endif
  vec4 v=viewMatrix*w; vFog=clamp((length(v.xyz)-3.)/(uFar-3.),0.,1.); vFog=1.-pow(1.-vFog,1.7);
  vec4 c=projectionMatrix*v;
  vT=uv+vec2(0.,uTime*uFlow);
  gl_Position=c;
}`;
const FS = `
uniform sampler2D map; uniform vec3 uFogOut,uFogIn,uGrade; uniform float uCut,uAlpha,uGlow,uAdd,uGradeK,uRaw,uRetro;
uniform sampler2D uShade; uniform mat4 uShadeM; uniform vec4 uShadeP; uniform float uShadeK;
varying vec3 vC; varying vec2 vT; varying vec3 vW; varying float vFog; varying float vSky;
#ifdef TRI
varying vec3 vP;
#endif
#ifdef RELIEF
varying vec3 vN; varying vec4 vE; uniform float uShine; uniform vec2 uRel; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}];
float speck(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(dot(i,vec2(12.7,31.1)),dot(i+vec2(1.,0.),vec2(12.7,31.1)),dot(i+vec2(0.,1.),vec2(12.7,31.1)),dot(i+1.,vec2(12.7,31.1))))*4375.85); return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); }
// The picture on a surface is read as its height: joints and cracks are dark, so they lie deeper. The light of the lantern and of the fires plays over it, and on wet places each of them is mirrored.
vec3 relief(vec3 c,float h,float soft){
  vec3 N=normalize(vN),a=dFdx(vW),b=dFdy(vW); if(!gl_FrontFacing) N=-N; float hh=soft/(soft+.2); h=mix(hh,h/(h+.2),.24)*uRel.x/(1.+30.*length(abs(a)+abs(b))); float hx=dFdx(h),hy=dFdy(h);
  vec3 to=cameraPosition-vW; float d2=dot(to,to); if(d2>1600.||max(c.r,max(c.g,c.b))<.006) return c;
  vec3 r1=cross(b,N),r2=cross(N,a); float d=dot(a,r1); vec3 n=abs(d)*N-sign(d)*(hx*r1+hy*r2); float q=dot(n,n); vec3 B=q>1e-24?n*inversesqrt(q):N;
  vec3 L=uLP[0].xyz-vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*1.5-vec3(0.,.55,0.)-vW; float r=length(L),f=max(0.,1.-r/uLP[0].w); L/=max(r,.01);
  float s=dot(vE.xyz,B-N)+dot(uLC[0],vec3(.33))*f*f*(max(dot(B,L),0.)-max(dot(N,L),0.)),near=1.-smoothstep(900.,1600.,d2); s=s*3.2/max(vE.w,.06)+(B.y-N.y)*.75; c*=mix(1.,clamp(1.+s,.3,2.1)*mix(.62,1.12,smoothstep(.15,.6,hh)),near);
  if(N.y<.5||uRel.y<.3) return c;
  float w=smoothstep(.34,.60,speck(vW.xz*.8))*uRel.y*near;
  if(w>.02){ vec3 V=to*inversesqrt(d2); c*=1.-.25*w; B=normalize(mix(B,N,.65*w)); float p=mix(20.,170.,w*w),g=.06+.94*pow(1.-max(dot(B,V),0.),4.); vec3 m=mix(uFogIn,uFogOut,vSky)*g*1.6;
    for(int i=0;i<${NL};i++){ vec3 D=uLP[i].xyz-vW; float R2=dot(D,D),W=uLP[i].w*1.15; if(R2<W*W){ float R=sqrt(R2),e=dot(B,normalize(D/max(R,.01)+V)); if(e>.8) m+=uLC[i]*(1.-R/W)*pow(e,p)*(.25+2.2*g); } }
    c+=m*w; }
  return c;
}
#endif
float shade(){
  float d=length(vW-uShadeP.xyz),r=uShadeP.w; vec4 q=uShadeM*vec4(vW,1.); if(d>r||q.w<.05) return 0.; vec2 u=q.xy/q.w*.5+.5; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) return 0.;
  float s=0.,e=.0012+d*.0004; for(int i=0;i<5;i++){ vec2 o=i==0?vec2(0.):i==1?vec2(e,0.):i==2?vec2(-e,0.):i==3?vec2(0.,e):vec2(0.,-e); vec4 t=texture2D(uShade,u+o); s+=step((t.r+t.g/255.)*r+.34,d); }
  return s*.2*min(1.,(1.-d/r)*2.6);
}
void main(){
  #ifdef TRI // rough stone: laid on from the side each face looks to, so that no slope can stretch it
    vec3 a=pow(abs(normalize(cross(dFdx(vP),dFdy(vP))))+.001,vec3(6.)); a/=a.x+a.y+a.z; vec3 q=vP/2.3;
    vec4 t=texture2D(map,q.zy*vec2(-1.,1.)+vec2(.37,.31))*a.x+texture2D(map,vec2(q.x,-q.z)+.2)*a.y+texture2D(map,q.xy)*a.z;
  #else
    vec4 t=texture2D(map,vT);
  #endif
  #ifdef NEEDLE // close to the eye a branch gets needles at its edges, where the picture alone has too few points
    if(uRetro<.5){ vec2 z=vec2(textureSize(map,0)),q=vT*z,f=fwidth(q); float g=max(f.x,f.y),k=smoothstep(.5,.25,g); if(k>0.){
      vec4 o=vec4(textureLod(map,vT,1.).rgb*.55,smoothstep(.75,.95,t.a)); float s=fract(vT.x)<.5?-1.:1.;
      for(int i=0;i<5;i++){ // five layers of single needles; each is there as a whole if the branch is at its middle
        float a=i==0?-.35:i==1?.95:i==2?.25:i==3?-1.:.6; vec2 d=vec2(s*sin(a+.45),-cos(a+.45)),e=vec2(-d.y,d.x); float u=dot(q,e)/1.05+float(i)*.37,n=floor(u),h=fract(sin(n*12.99+float(i)*7.7)*43758.5),v=dot(q,d)/8.+h,m=floor(v),r=fract(sin(n*3.17+m*71.3+float(i))*9137.3);
        vec4 c=textureLod(map,(e*(n+.5-float(i)*.37)*1.05+d*(m+.5-h)*8.)/z,1.); float y=fract(v)*2.-1.,w=(1.-y*y)*.42*(.7+.5*r)-abs(fract(u)-.5+(r-.5)*.3*y),b=clamp(w*1.05/g+.5,0.,1.)*step(.42,c.a);
        o.rgb=mix(o.rgb,c.rgb*(.7+.75*r)*(1.+w*.5),b); o.a=max(o.a,b); }
      t=mix(t,o,k); } }
  #endif
  float al=1.; if(uCut>0.&&uRetro<.5){ al=clamp((t.a-uCut*.8)/max(fwidth(t.a),.0001)+.5,0.,1.); if(al<.1) discard; } else if(t.a<uCut) discard;
  t.rgb=mix(t.rgb,dot(t.rgb,vec3(.34,.42,.24))*uGrade,uGradeK*(1.-uRaw));
  vec3 c=t.rgb*vC*mix(1.75,1.,uGlow);
  #ifdef RELIEF
    if(uRetro<.5&&uShine>.5){
      #ifdef TRI
        vec4 o=t;
      #else
        vec4 o=texture2D(map,vT,1.9);
      #endif
      c=relief(c,dot(t.rgb,vec3(.33)),dot(o.rgb,vec3(.33))); }
  #endif
  if(uShadeK>.01&&uGlow<.5) c*=1.-.68*uShadeK*shade();
  if(uAdd>.5){ gl_FragColor=vec4(t.rgb*vC*(1.-vFog)*1.5,1.); return; }
  gl_FragColor=vec4(mix(c,mix(uFogIn,uFogOut,vSky),vFog),uAlpha*mix(1.,t.a,step(uCut,.001))*al);
}`;
// How deep the relief of a surface is, in metres, and how wet it can be. Only in the normal look.
const RELIEF = { brick: [.16, .4], flag: [.17, 1], carved: [.16, .4], rock: [.30, .5], bark: [.16, .1], litter: [.07, .2], path: [.09, .6], moss: [.04, .35], ashlar: [.09, .7], nave: [.07, 1], vault: [.05, .3], plank: [.02, .2], marb: [.012, .5], marbC: [.012, .4], flute: [.012, .4] };
function mat(map, o = {}) {
  const rel = !o.cut && !o.alpha && !o.glow && !o.add && !o.flow && RELIEF[Object.keys(TEX).find(k => TEX[k] === map)];
  const m = new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: FS, defines: { ...(o.tri && { TRI: 1 }), ...(o.needles && { NEEDLE: 1 }), ...(rel && { RELIEF: 1 }) }, side: o.double ? THREE.DoubleSide : THREE.FrontSide,
    transparent: !!o.alpha, depthWrite: !o.alpha, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { ...U, map: { value: map }, uCut: { value: o.cut || 0 }, uAlpha: { value: o.alpha || 1 }, uGlow: { value: o.glow || 0 }, uAdd: { value: o.add || 0 }, uSway: { value: o.sway || 0 }, uRel: { value: new THREE.Vector2(...(rel || [0, 0])) }, uFlow: { value: o.flow || 0 }, uRaw: { value: o.raw || o.glow || o.add ? 1 : 0 }, uAddV: { value: o.add || o.glow || 0 } }
  }); return o.cut ? FINE.cut(m) : m;
}
const MAT = {
  litter: mat(TEX.litter), path: mat(TEX.path), rock: mat(TEX.rock, { tri: 1 }), brick: mat(TEX.brick), flag: mat(TEX.flag), carved: mat(TEX.carved), bark: mat(TEX.bark),
  pine: mat(TEX.pine, { cut: .5, double: 1, sway: .09, needles: 1 }), leaves: mat(TEX.leaves, { cut: .5, double: 1, sway: .12 }), fern: mat(TEX.fern, { cut: .5, double: 1, sway: .07 }),
  ivy: mat(TEX.ivy, { cut: .5, double: 1 }), water: mat(TEX.water, { alpha: .8, flow: .035 }), glow: mat(TEX.white, { glow: 1 }),
  brickD: mat(TEX.brick, { double: 1 }), moss: mat(TEX.moss), broad: mat(TEX.broad, { cut: .5, double: 1, sway: .06 }), cloth: mat(TEX.litter, { double: 1 }),
  fall: mat(TEX.water, { alpha: .8, double: 1, flow: .7 }), sigil: mat(TEX.sigil, { alpha: 1, add: 1, double: 1 })
};

/* ---------- geometry batches: one mesh per material ---------- */
class Batch {
  constructor() { this.p = []; this.n = []; this.u = []; this.t = []; this.s = []; }
  v(p, n, u, t, s) { this.p.push(...p); this.n.push(...n); this.u.push(...u); this.t.push(...t); this.s.push(s); }
  geo() {
    const g = new THREE.BufferGeometry(), A = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    A('position', this.p, 3); A('normal', this.n, 3); A('uv', this.u, 2); A('tint', this.t, 3); A('sky', this.s, 1); return g;
  }
}
const batches = {}; const B = k => batches[k] || (batches[k] = new Batch());
const boxes = [], posts = [];        // colliders: boxes and upright cylinders
let skyAt = () => 1;                 // how much sky a point sees, by z and x. Each level sets its own.
let mossy = () => false;             // whether a block at this z grows moss on top
const age = (x, y, z, k = 1) => { const n = noise(x * .45 + y * .3, z * .45 + y * .6, 200), g = noise(x * .3, z * .3 + y * .4, 201); const b = (.62 + n * .6) * k; return [b * (1 - g * .14), b, b * (1 - g * .2)]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function tri(b, P, UV, o = {}) {
  const n = o.n || unit(cross(sub(P[1], P[0]), sub(P[2], P[0])));
  for (let i = 0; i < 3; i++) b.v(P[i], n, UV[i], o.tint || age(...P[i], o.k), o.sky ?? skyAt(P[i][2], P[i][0]));
}
function quad(b, a, c, d, e, UV, o) { tri(b, [a, c, d], [UV[0], UV[1], UV[2]], o); tri(b, [a, d, e], [UV[0], UV[2], UV[3]], o); }
// A stone block, split into tiles of about 2 m so light and textures stay even.
function box(x0, y0, z0, x1, y1, z1, m = 'brick', o = {}) {
  const T = 2, topM = o.top || (m === 'brick' && mossy(z0) && o.sky === undefined ? 'moss' : m);
  const face = (org, du, dv, lu, lv, uo, vo, b = B(m)) => {
    const nu = Math.max(1, Math.round(lu / T)), nv = Math.max(1, Math.round(lv / T)), shape = lu / (o.fit || 1) / lv, fit = !o.fit || m !== 'carved' ? o.fit : shape < .48 ? 0 : shape > 2.1 ? Math.max(1, Math.round(lu / lv)) : o.fit; if (o.fit && !fit) b = B('brick'); // a carving is repeated rather than pulled wide, and not squeezed onto a narrow side: plain blocks there
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i / nu * lu, c = (i + 1) / nu * lu, e = j / nv * lv, f = (j + 1) / nv * lv;
      const P = (u, v) => [org[0] + du[0] * u + dv[0] * v, org[1] + du[1] * u + dv[1] * v, org[2] + du[2] * u + dv[2] * v];
      const V = (u, v) => fit ? [u / lu * fit, v / lv] : [(uo + u) / T, (vo + v) / T];
      quad(b, P(a, e), P(c, e), P(c, f), P(a, f), [V(a, e), V(c, e), V(c, f), V(a, f)], o);
    }
  };
  const X = x1 - x0, Y = y1 - y0, Z = z1 - z0;
  face([x0, y0, z1], [1, 0, 0], [0, 1, 0], X, Y, x0, y0); face([x1, y0, z0], [-1, 0, 0], [0, 1, 0], X, Y, -x1, y0);
  face([x1, y0, z1], [0, 0, -1], [0, 1, 0], Z, Y, -z1, y0); face([x0, y0, z0], [0, 0, 1], [0, 1, 0], Z, Y, z0, y0);
  face([x0, y1, z1], [1, 0, 0], [0, 0, -1], X, Z, x0, -z1, B(topM)); face([x0, y0, z0], [1, 0, 0], [0, 0, 1], X, Z, x0, z0);
  if (!o.ghost) boxes.push({ x0, y0, z0, x1, y1, z1 });
}
// The top of a round platform: laid in square tiles of 1 m like every other floor. One big fan of triangles would drag the paving along with every step you take.
function roundFloor(b, rim, c, r, o = {}) {
  const T = 1, y = c[1], X = Math.floor((c[0] - r) / T), Z = Math.floor((c[2] - r) / T), N = Math.ceil(2 * r / T) + 1;
  const cut = (P, ax, v, s) => { const Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = (p[ax] - v) * s, e = (q[ax] - v) * s; if (a >= 0) Q.push(p); if (a * e < 0) { const t = a / (a - e); Q.push([p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t]); } }); return Q; };
  for (let i = X; i < X + N; i++) { const col = cut(cut(rim, 0, i * T, 1), 0, (i + 1) * T, -1); if (col.length < 3) continue; for (let j = Z; j < Z + N; j++) { const P = cut(cut(col, 2, j * T, 1), 2, (j + 1) * T, -1); for (let k = 2; k < P.length; k++) tri(b, [P[0], P[k - 1], P[k]], [P[0], P[k - 1], P[k]].map(p => [p[0] / 2, -p[2] / 2]), { ...o, n: [0, 1, 0] }); } }
}
// A tapered many-sided beam between two points: columns, trunks, branches, antlers.
function beam(b, p, q, r0, r1, sides = 6, o = {}) {
  const d = unit(sub(q, p)), up = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], s = unit(cross(up, d)), t = cross(d, s), L = Math.hypot(...sub(q, p)), seg = Math.max(1, Math.round(L / 2.2));
  const at = (i, k) => { const a = i / sides * Math.PI * 2, f = k / seg, r = lerp(r0, r1, f), c = Math.cos(a) * r, e = Math.sin(a) * r; return [p[0] + d[0] * L * f + s[0] * c + t[0] * e, p[1] + d[1] * L * f + s[1] * c + t[1] * e, p[2] + d[2] * L * f + s[2] * c + t[2] * e]; };
  const rep = Math.max(1, Math.round(r0 * 3)), near = rep / (Math.PI * (r0 + r1)), vs = near > .8 ? Math.min(near, 2.4) : .5; // thin things: as many repeats along as around
  for (let k = 0; k < seg; k++) for (let i = 0; i < sides; i++) { const u0 = i / sides * rep, u1 = (i + 1) / sides * rep, v0 = k * L / seg * vs, v1 = (k + 1) * L / seg * vs; quad(b, at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], o); }
  for (const [k, e, f] of [[seg, q, 1], [0, p, 0]]) if (f && d[1] > .99 && r1 >= 1.2) roundFloor(b, Array.from({ length: sides }, (_, i) => at(i, k)), e, r1, o); else for (let i = 0; i < sides; i++) { const a = at(i, k), c = at(i + 1, k), R = (f ? r1 : r0) / 2, U = i => [.5 + Math.cos(i / sides * 6.28319) * R, .5 + Math.sin(i / sides * 6.28319) * R], U3 = f ? [[.5, .5], U(i), U(i + 1)] : [[.5, .5], U(i + 1), U(i)]; tri(b, f ? [e, a, c] : [e, c, a], U3, o); }
}
function column(x, z, y0, y1, r = .55, whole = true, o = {}) {
  box(x - r * 1.35, y0, z - r * 1.35, x + r * 1.35, y0 + .4, z + r * 1.35, 'brick', { ...o, ghost: 1 });
  beam(B('brick'), [x, y0 + .4, z], [x, y1 - (whole ? .4 : 0), z], r, r * .86, 8, o);
  if (whole) box(x - r * 1.35, y1 - .4, z - r * 1.35, x + r * 1.35, y1, z + r * 1.35, 'brick', { ...o, ghost: 1 });
  posts.push({ x, z, r: r * 1.25, y0, y1 });
}
const card = (b, x, y, z, w, h, a, o = {}) => { const c = Math.cos(a) * w / 2, s = Math.sin(a) * w / 2; quad(b, [x - c, y, z - s], [x + c, y, z + s], [x + c, y + h, z + s], [x - c, y + h, z - s], [[0, 0], [1, 0], [1, 1], [0, 1]], o); };

/* ---------- the ground: a height for every 2 m, filled in by each level ---------- */
const CELL = 2, HALF = 76, N0 = -100, NX = HALF, NZ = 98; // x: -76..76, z: -100..96
const GW = NX + 1, GH = NZ + 1, HG = new Float32Array(GW * GH);
function groundH(x, z) {
  const fx = clamp((x + HALF) / CELL, 0, NX - .001), fz = clamp((z - N0) / CELL, 0, NZ - .001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j;
  const a = HG[j * GW + i], b = HG[j * GW + i + 1], c = HG[(j + 1) * GW + i], d = HG[(j + 1) * GW + i + 1];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}

/* ---------- water ---------- */
const WATERS = [];
function pond(x0, z0, x1, z1, y, sky) {
  WATERS.push({ x0, z0, x1, z1, y });
  const b = B('water');
  for (let x = x0; x < x1; x += 2) for (let z = z0; z < z1; z += 2) { const a = Math.min(x + 2, x1), c = Math.min(z + 2, z1); quad(b, [x, y, c], [a, y, c], [a, y, z], [x, y, z], [[x / 3, -c / 3], [a / 3, -c / 3], [a / 3, -z / 3], [x / 3, -z / 3]], { tint: [1, 1, 1], sky, n: [0, 1, 0] }); }
}

/* ---------- props ---------- */
const CANDLES = [], INST = [], GLADES = []; // GLADES: clearings, one of which will hold the portal
let keepClear = () => false;         // where rubble must not fall
const LIGHTS = [], SEALS = [], RAYS = [], FIRES = [];
const lamp3 = (x, y, z, r, c, g = 1) => LIGHTS.push({ x, y, z, r, c, g });
const ORANGE = [1.25, .62, .2];
// A wall section with an arched opening. ax: direction it runs in; c: centre; f: where its face starts; hw: half width.
function archWall(ax, c, f, hw, ys, top, dep, o = {}) {
  const b = B('brickD'), n = 8, H = u => o.round ? ys + Math.sqrt(Math.max(0, hw * hw - u * u)) : ys + Math.sqrt(Math.max(0, 4 * hw * hw - (Math.abs(u) + hw) ** 2));
  const P = (u, y, w) => ax === 'x' ? [c + u, y, f + w] : [f + w, y, c + u], N = (a, y, s) => ax === 'x' ? [a, y, s] : [s, y, a], T = u => top === null ? H(u) + (o.th || .8) : top;
  let run = 0; for (let i = 0; i < n; i++) {
    const u0 = -hw + i / n * 2 * hw, u1 = -hw + (i + 1) / n * 2 * hw, a = H(u0), d = H(u1), A = T(u0), D = T(u1), m = (u0 + u1) / 2 / hw, e = Math.hypot(u1 - u0, d - a) / 2, g = Math.hypot(u1 - u0, D - A) / 2, w0 = run; run += e;
    for (const [w, s] of [[0, -1], [dep, 1]]) quad(b, P(u0, a, w), P(u1, d, w), P(u1, D, w), P(u0, A, w), [[u0 / 2, a / 2], [u1 / 2, d / 2], [u1 / 2, D / 2], [u0 / 2, A / 2]], { ...o, n: N(0, 0, s) });
    quad(b, P(u0, a, 0), P(u1, d, 0), P(u1, d, dep), P(u0, a, dep), [[0, w0], [0, run], [dep / 2, run], [dep / 2, w0]], { ...o, n: unit(N(-m, -.7, 0)), k: .7 });
    quad(B('moss'), ...(ax === 'x' ? [P(u0, A, dep), P(u1, D, dep), P(u1, D, 0), P(u0, A, 0)] : [P(u0, A, 0), P(u1, D, 0), P(u1, D, dep), P(u0, A, dep)]).map(p => p), [[0, 0], [g, 0], [g, dep / 2], [0, dep / 2]], { ...o, n: [0, 1, 0] });
    const p = P(u0, Math.min(a, d), 0), q = P(u1, Math.max(A, D), dep); boxes.push({ x0: p[0], y0: p[1], z0: p[2], x1: q[0], y1: q[1], z1: q[2] });
  }
}
function disc(x, z, r, y0, y1, m = 'flag', sides = 14) { beam(B(m), [x, y0, z], [x, y1, z], r, r, sides); posts.push({ x, z, r: r - .3, y0, y1 }); }
// Upright stone ring facing z.
function ring(x, y, z, R, t, n = 18, skip = () => false, o = {}) {
  for (let i = 0; i < n; i++) { if (skip(i)) continue; const a = i / n * 6.2832, c = (i + 1) / n * 6.2832, p = [x + Math.cos(a) * R, y + Math.sin(a) * R, z], q = [x + Math.cos(c) * R, y + Math.sin(c) * R, z]; beam(B('brick'), p, q, t, t, 6, o); boxes.push({ x0: Math.min(p[0], q[0]) - t * .6, x1: Math.max(p[0], q[0]) + t * .6, y0: Math.min(p[1], q[1]) - t * .6, y1: Math.max(p[1], q[1]) + t * .6, z0: z - t, z1: z + t }); }
}
const ivyX = (x, yTop, z, w, h) => card(B('ivy'), x, yTop - h, z, w, h, 0, { n: [0, .4, 1], sky: 1, k: 1.15 });
const ivyZ = (x, yTop, z, w, h) => card(B('ivy'), x, yTop - h, z, w, h, Math.PI / 2, { n: [1, .4, 0], sky: 1, k: 1.15 });
// What a loose thing at x, z would lie on: the ground or cave floor, or the highest floor laid there so far that is no higher than y.
const restY = (x, z, y = -99) => { const c = typeof cave === 'function' ? cave(x, z) : null; let h = c && c[0] < 0 ? c[1] : groundH(x, z); for (const b of boxes) if (!b.loose && !b.hid && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 > h && b.y1 <= y + .35) h = b.y1; for (const p of posts) if (!p.tree && p.y1 > h && p.y1 <= y + .35 && Math.hypot(x - p.x, z - p.z) < p.r) h = p.y1; return h; };
// Fallen blocks. y: roughly how high the floor lies there, where it is not the ground. Each block reaches down to the lowest point below it, so none can hang in the air.
const rubble = (x, z, r0, r1, n, y = null) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, q = range(r0, r1), s = range(.2, .65), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; if (keepClear(px, pz)) continue; const at = (u, v) => y === null ? groundH(px + u * s, pz + v * s * .8) : Math.min(y, restY(px + u * s, pz + v * s * .8, y)), g = at(0, 0), low = Math.min(g, at(-1, -1), at(1, -1), at(-1, 1), at(1, 1)); box(px - s, low - .2, pz - s * .8, px + s, g + s * .9, pz + s * .8); boxes[boxes.length - 1].loose = 1; } };
const candle = (x, y, z, h = .3) => { beam(B('glow'), [x, y, z], [x, y + h, z], .06, .055, 5, { tint: [1, .92, .74] }); CANDLES.push([x, y + h, z]); };
const lantern = (x, y, z) => { box(x - .16, y, z - .16, x + .16, y + .42, z + .16, 'glow', { ghost: 1, tint: [1, .68, .32] }); box(x - .2, y + .42, z - .2, x + .2, y + .52, z + .2, 'bark', { ghost: 1 }); FIRES.push([x, y + .25, z, .8]); lamp3(x, y + .5, z, 7, ORANGE, .8); };
// A doorway closed by a burning sigil. The Ember touch spell burns it away.
function seal(id, x0, y0, z0, x1, y1, z1, face, size) {
  const k = 'seal' + id, s = 'sigil' + id; MAT[k] = MAT.brick; MAT[s] = MAT.sigil; box(x0, y0, z0, x1, y1, z1, k, { top: k }); const b = boxes[boxes.length - 1]; b.seal = id;
  const cy = (y0 + y1) / 2 + .1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, o = { tint: [1, 1, 1], sky: 1, n: [0, 0, 1] };
  if (face === '+x') card(B(s), x1 + .12, cy - size / 2, cz, size, size, Math.PI / 2, o); else if (face === '-x') card(B(s), x0 - .12, cy - size / 2, cz, size, size, Math.PI / 2, o); else card(B(s), cx, cy - size / 2, z1 + .12, size, size, 0, o);
  SEALS.push({ id, box: b, x: cx, y: cy, z: cz, keys: [k, s] }); lamp3(face === '-x' ? x0 - 1.4 : face === '+x' ? x1 + 1.4 : cx, cy, face === '+z' ? z1 + 1.4 : cz, 10, ORANGE, 1); LIGHTS[LIGHTS.length - 1].seal = id;
}

