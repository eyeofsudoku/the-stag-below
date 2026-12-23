// giant-face.js: the wall with the stone face. Needs core.js and face-data.js.
// Model space: x right, y up, z towards the player; the wall's front is near z = 0. In the game everything is `s` times larger.
// The light is real: shadows of two positions of the big fire, of the fires in the mouth and of the sky were traced on the
// finely carved shape and stored in one grey picture. The shader mixes them, so the shadows move while the fire flickers.
const FACE = { s: 1.35, x: 0, y: 0, z: -34, lipZ: 7.6, mouthY: 5, end: -27 };
FACE.world = (x, y, z) => [FACE.x + x * FACE.s, FACE.y + y * FACE.s, FACE.z + z * FACE.s];
FACE.pyre = FACE.world(-27.5, 0, 41);
FACE.mid = FACE.world(0, 7.35, 2.2);   // the light of the fire that hangs over the way, 3 m above it
FACE.fires = [-1, 1].map(s => FACE.world(s * 4.05, 5.0, 2));
// Height of the way up the tongue and through the throat, or null beside it.
FACE.floor = (wx, wz) => {
  const x = Math.abs(wx - FACE.x) / FACE.s, z = (wz - FACE.z) / FACE.s; if (z < FACE.end - .5 || z > 20) return null;
  const w = z > 15.2 ? 1.6 + (z - 15.2) * .6 : z > 5 ? 2.35 : z > -7 ? 2.7 : z > -13 ? 2.2 : 1.6; if (x > w) return null;
  return FACE.y + FACE.s * (z > FACE.lipZ ? FACE.mouthY + .1 - (z - FACE.lipZ) * .47 + .4 * smooth((z - FACE.lipZ) / 2) : FACE.mouthY + .1);
};
// Where you can stand near the wall: true inside stone, hands, teeth.
FACE.solid = (wx, wz, y) => { const x = Math.abs(wx - FACE.x) / FACE.s, z = (wz - FACE.z) / FACE.s; if (FACE.floor(wx, wz) !== null) return false; if (y > FACE.y + 2 && z < 16 && x < 6) return true; return z < 5 || (z < 13.5 && x < 7) || (z < 11.5 && x < 34) || (z < 15.5 && x < 2.8); };

const FACE_VS = `
uniform float uTime,uFar; uniform vec3 uSun,uAmbIn; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}];
varying vec3 vP,vN,vL; varying vec2 vU; varying float vD;
void main(){
  vec4 w=modelMatrix*vec4(position,1.); vec3 n=normalize(mat3(modelMatrix)*normal),l=vec3(0.);
  float r=length(uLP[0].xyz-w.xyz),a=max(0.,1.-r/uLP[0].w); l+=uLC[0]*a*a*(.35+.65*max(dot(n,(uLP[0].xyz-w.xyz)/max(r,.01)),0.)); // the player's lantern
  vP=w.xyz; vN=n; vL=l; vU=uv; vec4 v=viewMatrix*w; vD=length(v.xyz); gl_Position=projectionMatrix*v;
}`;
const FACE_FS = `
uniform sampler2D map,uLight; uniform vec4 uScale; uniform vec3 uFogOut,uKey,uMouth,uSky; uniform float uMix,uTime,uHaze,uIn,uSelfD; uniform vec3 uMid,uMidP; uniform sampler2D uLight2,uSelf,uInkT; uniform mat4 uSelfM; uniform vec4 uInkR,uFaceP; uniform vec3 uPyre; uniform float uInk,uInkTop;
varying vec3 vP,vN,vL; varying vec2 vU; varying float vD;
void main(){
  // stone from three sides, chosen by the true side of the triangle, so it is never pulled into bands on faces that point another way
  vec3 b=abs(cross(dFdx(vP),dFdy(vP))); vec3 q=vP*.5;
  vec3 t=b.x>b.y&&b.x>b.z?texture2D(map,q.zy).rgb:b.y>b.z?texture2D(map,q.xz).rgb:texture2D(map,q.xy).rgb;
  t=mix(t,vec3(.392,.375,.322),smoothstep(12.,75.,vD)*.85);
  vec4 l=texture2D(uLight,vU); l*=l*uScale;
  vec3 c=t*1.75*(uKey*mix(l.r,l.g,uMix)+uMouth*l.b+uSky*l.a+vL*(.3+l.a));
  // The floor is kept brightest.
  // The fire that hangs over the way, and the player's own shadow in it. The passage is paler and calmer, so the shadow reads.
  if(uIn>.001&&vP.z<uMidP.z+14.){ vec3 e=vP-uMidP; float r=length(e),m=.22+.78*texture2D(uLight2,vU).r,s=0.; vec4 h=uSelfM*vec4(vP,1.);
    if(uSelfD>0.&&h.w>uSelfD){ vec2 g=h.xy/h.w*.5+.5; if(all(greaterThan(g,vec2(.002)))&&all(lessThan(g,vec2(.998)))) s=smoothstep(.35,.65,texture2D(uSelf,g).r); }
    float edge=smoothstep(uMidP.z+14.,uMidP.z+5.,vP.z)*uIn; c*=1.-.5*edge; float deep=smoothstep(uMidP.z-1.,uMidP.z-9.,vP.z); vec3 pale=mix(t,vec3(.47,.44,.38),.62*deep);
    c=mix(c,pale*1.75*(uKey*mix(l.r,l.g,uMix)*.25+uMouth*l.b*.22+uSky*l.a*.6+vL*(.3+l.a)),deep*uIn); c+=pale*1.75*uMid*m*(1.-s)*mix(.46,1.,smoothstep(2.5,11.,r))/(1.+r*r/260.)*mix(.5,1.,smoothstep(4.6,.4,vP.y-uMidP.y+3.2+abs(vP.x)*.55))*edge; }
  // Black and wet: the picture says when it reaches a place (r), how thick it is there (g) and how far out the stone is (b), so nothing behind is stained.
  if(uInk>0.){ vec3 mq=(vP-uFaceP.xyz)/uFaceP.w; vec2 k=(mq.xy-uInkR.xy)/uInkR.zw; k.y=1.-k.y; if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.){ vec3 i=texture2D(uInkT,k).rgb; float go=uInk-i.r*uInkTop,th=i.g*smoothstep(0.,.035,go),a=smoothstep(.10,.30,th)*step(abs(mq.z-(i.b*22.-8.)),1.6);
    if(a>0.){ vec2 e=vec2(.0045,0.); vec2 g=vec2(texture2D(uInkT,k+e.xy).g-texture2D(uInkT,k-e.xy).g,texture2D(uInkT,k-e.yx).g-texture2D(uInkT,k+e.yx).g);
      float run=sin(i.r*150.-uTime*5.5+mq.x*3.)*.5+sin(i.r*67.-uTime*3.1-mq.x*5.)*.5; vec3 V=normalize(cameraPosition-vP),N=normalize(normalize(vN)+vec3(-g.x,-g.y+run*.16,.25)*1.1); vec3 D=normalize(uPyre-vP); float s=max(dot(N,normalize(D+V)),0.),fr=pow(1.-max(dot(N,V),0.),3.);
      vec3 ink=vec3(.005,.005,.007)+uKey*(pow(s,60.)*.6+pow(s,9.)*.035)+uSky*(.10+.9*fr)*.5+uMouth*pow(max(dot(N,normalize(vec3(-vP.x*.1,-.8,.6)+V)),0.),22.)*.07; c=mix(c,ink,a); } } }
  float f=1.-exp(-vD*uHaze*(.35+1.5*exp(-max(0.,vP.y)*.085)));  // haze lies low, the face stands above it
  gl_FragColor=vec4(mix(c,uFogOut,f),1.);
}`;
const FLAME_VS = 'uniform vec2 uS;varying vec2 v;varying float d;void main(){v=uv;vec4 c=modelMatrix*vec4(0.,0.,0.,1.);vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-c.xyz));vec4 w=vec4(c.xyz+r*position.x*uS.x+vec3(0.,position.y*uS.y,0.),1.);vec4 e=viewMatrix*w;d=length(e.xyz);gl_Position=projectionMatrix*e;}';
const FLAME_FS = `varying vec2 v;varying float d;uniform float uTime,uSeed,uHaze,uRetro;uniform vec2 uPix;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 u=uRetro>.5?(floor(v*uPix)+.5)/uPix:v;float t=uTime*1.7+uSeed*7.;float x=(u.x-.5)*2.;x+=(n(vec2(u.y*3.-t*1.3,uSeed))-.5)*.75*u.y;
float s=n(vec2(x*3.2+uSeed*9.,u.y*3.4-t*1.9))*.62+n(vec2(x*7.,u.y*7.-t*3.1))*.38;float w=mix(.86,.10,pow(u.y,.75));
float a=(1.-abs(x)/w)*1.35+.12-u.y*.6+(s-.5)*1.7;a*=smoothstep(1.,.75,u.y)*smoothstep(1.,.62,abs(u.x-.5)*2.);if(a<.12)discard;
vec3 c=a>.78?vec3(1.,.86,.5):a>.46?vec3(1.,.56,.15):a>.24?vec3(.86,.27,.05):vec3(.42,.08,.02);
if(uRetro<.5){c=mix(vec3(.10,.01,0.),vec3(.80,.22,.04),smoothstep(.10,.38,a));c=mix(c,vec3(1.,.52,.13),smoothstep(.32,.62,a));c=mix(c,vec3(1.,.86,.5),smoothstep(.62,1.05,a));}gl_FragColor=vec4(c*1.25*exp(-d*uHaze*.25),1.);}`;

// Plain old stone for the face: grain, pits and fine cracks, but no moss and no big patches that would break up the carving.
TEX.faceStone = makeTex(64, 64, (x, y) => {
  const g = tn(x, y, 4, 951) * .5 + tn(x, y, 2, 952) * .5, w = tn(x, y, 16, 953); let c = mixc([84, 81, 70], [116, 111, 96], g * .7 + w * .3);
  if (hash(x >> 1, y >> 1, 954) > .965) c = scl(c, .7); if (Math.abs(tn(x, y, 16, 955) - .5) < .012) c = scl(c, .72);
  return scl(c, .93 + hash(x, y, 956) * .14);
});

async function makeGiantFace() {
  const D = FACE_DATA, raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const buf = await new Response(new Blob([raw(D.mesh)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  let o = 0; const cut = (T, n) => { const a = new T(buf.slice(o, o + n * T.BYTES_PER_ELEMENT)); o += n * T.BYTES_PER_ELEMENT; return a; };
  const g = new THREE.BufferGeometry(), p = cut(Int16Array, D.verts * 3), uv = cut(Uint16Array, D.verts * 2), ix = cut(Uint16Array, D.tris * 3), nn = cut(Int8Array, D.verts * 3);
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p, v => v / 400), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3, true)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const im = await createImageBitmap(new Blob([raw(D.sheet)], { type: 'image/webp' })), S = im.width / 2, c = document.createElement('canvas'); c.width = c.height = S * 2; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const px = new Uint8Array(S * S * 4); for (let k = 0; k < 4; k++) { const d = x.getImageData((k % 2) * S, (k >> 1) * S, S, S).data; for (let i = 0; i < S * S; i++) px[i * 4 + k] = d[i * 4]; }
  const L = new THREE.DataTexture(px, S, S); L.magFilter = THREE.LinearFilter; L.minFilter = THREE.LinearMipmapLinearFilter; L.generateMipmaps = true; L.needsUpdate = true;
  const haze = { value: .0026 }, u = { uTime: U.uTime, uFar: U.uFar, uLP: U.uLP, uLC: U.uLC, uSun: U.uSun, uAmbIn: U.uAmbIn, uFogOut: U.uFogOut, map: { value: TEX.faceStone }, uLight: { value: L }, uScale: { value: new THREE.Vector4(...D.light) }, uKey: { value: new THREE.Vector3() }, uMouth: { value: new THREE.Vector3() }, uSky: { value: new THREE.Vector3(.085, .115, .17) }, uMix: { value: 0 }, uHaze: haze, uIn: { value: 0 }, uMid: { value: new THREE.Vector3() }, uMidP: { value: new THREE.Vector3(...FACE.mid) }, uLight2: { value: null }, uSelf: { value: null }, uSelfM: { value: new THREE.Matrix4() }, uSelfD: { value: 0 }, uInkT: { value: null }, uInkR: { value: new THREE.Vector4(INK_DATA.x, INK_DATA.y, INK_DATA.w, INK_DATA.h) }, uInkTop: { value: INK_DATA.t }, uInk: { value: 0 }, uFaceP: { value: new THREE.Vector4(FACE.x, FACE.y, FACE.z, FACE.s) }, uPyre: { value: new THREE.Vector3(FACE.pyre[0], 9, FACE.pyre[2]) } };
  { const i3 = await createImageBitmap(new Blob([raw(INK_DATA.sheet)], { type: 'image/png' })), q = document.createElement('canvas'); q.width = i3.width; q.height = i3.height; const y = q.getContext('2d', { willReadFrequently: true }); y.drawImage(i3, 0, 0); const t3 = new THREE.DataTexture(new Uint8Array(y.getImageData(0, 0, q.width, q.height).data.buffer), q.width, q.height); t3.magFilter = t3.minFilter = THREE.LinearFilter; t3.needsUpdate = true; u.uInkT.value = t3; }
  { const i2 = await createImageBitmap(new Blob([raw(D.midSheet)], { type: 'image/webp' })), q = document.createElement('canvas'); q.width = i2.width; q.height = i2.height; const y = q.getContext('2d', { willReadFrequently: true }); y.drawImage(i2, 0, 0); const d = y.getImageData(0, 0, q.width, q.height).data, t2 = new THREE.DataTexture(new Uint8Array(d.buffer), q.width, q.height); t2.magFilter = t2.minFilter = THREE.LinearFilter; t2.needsUpdate = true; u.uLight2.value = t2; }
  const G = new THREE.Group(), me = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: FACE_VS, fragmentShader: FACE_FS, uniforms: u })); me.position.set(FACE.x, FACE.y, FACE.z); me.scale.setScalar(FACE.s); G.add(me);
  const quad = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), flame = (q, w, h, seed, pix) => { const m = new THREE.Mesh(quad, new THREE.ShaderMaterial({ vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uRetro: U.uRetro, uHaze: haze, uS: { value: new THREE.Vector2(w, h) }, uSeed: { value: seed }, uPix: { value: new THREE.Vector2(pix, pix * h / w | 0) } } })); m.position.set(...q); m.frustumCulled = false; m.renderOrder = 6; G.add(m); return m; };
  FACE.fires.forEach(([x, y, z], i) => { flame([x, y - .2, z], 6.4, 8.6, i * 3.1 + .3, 30); flame([x + (i ? -.6 : .6), y - .2, z + .8], 3.6, 4.6, i * 2.3 + 1.7, 20); });
  { const [x, y, z] = FACE.pyre; flame([x, y + .4, z], 12, 15, 5.2, 34); flame([x - 1.5, y + .3, z + .8], 6, 7, 6.9, 26); flame([x + 1.8, y + .3, z + 1.1], 5, 6, 8.3, 24); }
  // The third fire hangs over the way, in an iron basket on chains, just inside the teeth. You pass under it: your shadow lies behind you as you come,
  // shrinks to your feet below it, and grows ahead of you as you go on. Its light comes up slowly while you climb the tongue, so nothing appears suddenly.
  const M0 = FACE.mid, wake = [flame([M0[0], M0[1] - .5, M0[2]], 2.9, 3.5, 11.3, 26), flame([M0[0] - .35, M0[1] - .5, M0[2] + .12], 1.7, 2.3, 13.9, 16), flame([M0[0] + .4, M0[1] - .5, M0[2] + .1], 1.6, 2, 17.1, 16)], size0 = wake.map(m => m.material.uniforms.uS.value.clone());
  { const b = new Batch(), e = new Batch(), [X, Y, Z] = M0, I = { sky: 0, tint: [.13, .10, .08] }, at = (a, r, y) => [X + Math.cos(a) * r, Y + y, Z + Math.sin(a) * r], n = 12, w = 6.2832 / n;
    for (const [r, y, t] of [[.80, -.28, .035], [.66, -.52, .022], [.34, -.74, .026]]) for (let i = 0; i < n; i++) beam(b, at(i * w, r, y), at((i + 1) * w, r, y), t, t, 5, I);
    for (let i = 0; i < n; i++) { beam(b, at(i * w, .86, -.12), at(i * w, .66, -.52), .02, .022, 4, I); beam(b, at(i * w, .66, -.52), at(i * w, .34, -.74), .022, .022, 4, I); beam(b, at(i * w, .34, -.74), at(i * w + 3.14, .04, -.78), .02, .02, 4, I); }
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .1 + .034 * i, c = hash(i, 5, 7); beam(e, at(a, r, -.66 + r * .3), at(a + .5, r * .8, -.46 + r * .2), .10, .07, 5, { sky: 0, tint: [.55 + c * .5, .16 + c * .16, .03] }); }
    const link = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), m = Math.ceil(L / .2); for (let i = 0; i < m; i++) { const k = v => p.map((c, d) => c + (q[d] - c) * v / m); beam(b, k(i), k(i + .8), i % 2 ? .034 : .019, i % 2 ? .034 : .019, 4, I); } };
    for (let i = 0; i < 3; i++) link(at(i * 2.094 + .5, .82, -.26), at(i * 2.094 + .5, .07, 3.9)); link([X, Y + 3.9, Z], [X, Y + 9.6, Z]); beam(b, [X, Y + 3.8, Z], [X, Y + 4.0, Z], .11, .11, 7, I);
    for (const [q, m] of [[b, mat(TEX.white, { raw: 1 })], [e, mat(TEX.white, { glow: 1 })]]) { const o = new THREE.Mesh(q.geo(), m); o.frustumCulled = false; G.add(o); } }
  let inK = 0, lastT = 0;
  // sparks from the mouth and from the great fire
  const N = 150, sp = new Float32Array(N * 3), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const spk = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffa040, size: 1.3, sizeAttenuation: false, transparent: true, depthWrite: false })); spk.frustumCulled = false; spk.renderOrder = 7; G.add(spk);
  // what falls from the edge above the mouth: short black streaks
  const FALL = INK_DATA.drops.flatMap((d, i) => [0, 1, 2, 3, 4].map(k => ({ p: FACE.world(d[0] + (hash(i, k, 8) - .5) * .3, d[1], d[2] + .15), t: d[3], o: hash(i, k, 9), v: .55 + .3 * hash(i, k, 10) }))), fp = new Float32Array(FALL.length * 6), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); const fall = new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ color: 0x040405 })); fall.frustumCulled = false; fall.visible = false; G.add(fall);
  const wob = (t, a) => .5 + .5 * Math.sin(t * 5.1 + a) * Math.sin(t * 3.3 + a * 2) + .22 * Math.sin(t * 11.7 + a);
  return { group: G, mesh: me, u, get inside() { return inK; }, ink(v, t) { // v: how far it has run, 0 to INK_DATA.t and on
    u.uInk.value = v; fall.visible = v > .3; if (!fall.visible) return; const low = FACE.y + FACE.s * (FACE.mouthY + .1); FALL.forEach((f, i) => { const q = (t * f.v + f.o * 7) % (v < 1.6 ? 1.15 : 5), y = f.p[1] - q * q * 9, on = v > f.t + .06 && y > low; fp.set(on ? [f.p[0], y, f.p[2], f.p[0], Math.max(low, y - .25 - q * 1.1), f.p[2]] : [0, -99, 0, 0, -99, 0], i * 6); }); fg.attributes.position.needsUpdate = true; }, receive(s) { Object.assign(u, s.u); me.material.uniforms.uSelf = s.u.uSelf; me.material.uniforms.uSelfM = s.u.uSelfM; me.material.uniforms.uSelfD = s.u.uSelfD; }, step(t, d = 99) { // d: how far the player is from the hanging fire; 0 once they have passed it
    const dt = clamp(t - lastT, 0, .1); lastT = t; const want = 1 - clamp((d - 11) / 15); inK += clamp(want - inK, -dt * .7, dt * .7); const up = smooth(inK); wake.forEach((m, i) => { m.material.uniforms.uS.value.copy(size0[i]).multiplyScalar(.45 + .55 * up); });
    const a = wob(t, 0), b = wob(t * 1.2, 2.4), k = .90 + .16 * a, m = .82 + .30 * b; u.uMix.value = clamp(a); u.uKey.value.set(3.5 * k, 1.95 * k, .88 * k); u.uMouth.value.set(1.9 * m, .74 * m, .17 * m);
    { const s = .97 + .05 * b; u.uIn.value = up; u.uMid.value.set(2.5 * s, 1.24 * s, .46 * s); }
    for (let i = 0; i < N; i++) { const h = i % 3 ? FACE.pyre : FACE.fires[i % 2], e = hash(i, 1, 7), q = (t * (.09 + e * .1) + hash(i, 2, 7)) % 1, r = (i % 3 ? 3.4 : 1.1); sp[i * 3] = h[0] + (hash(i, 3, 7) - .5) * r + Math.sin(t * 1.4 + i) * q * 2.5; sp[i * 3 + 1] = h[1] + 1.5 + q * (i % 3 ? 26 : 11); sp[i * 3 + 2] = h[2] + (hash(i, 4, 7) - .5) * r + (i % 3 ? 0 : q * 13); } sg.attributes.position.needsUpdate = true;
    return { k, m }; } };
}
