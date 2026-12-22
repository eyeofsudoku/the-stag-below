// creatures2.js: the companion and the goblin, one skinned mesh each, at the level of the heroes. Loaded before creatures.js.
// The joints carry the same names as before, so petStep, mateStep and gobStep move them unchanged. Elbows, knees, jaw, ears and tail tip follow by themselves.
const CR_VS = VS.replace('void main(){', 'attribute vec4 bi,bw;attribute float glo;uniform mat4 uB[12];\nvoid main(){')
  .replace('vec4 p=vec4(position,1.); vec3 n=normal; vec3 t=tint;', 'mat4 sk=uB[int(bi.x)]*bw.x+uB[int(bi.y)]*bw.y+uB[int(bi.z)]*bw.z+uB[int(bi.w)]*bw.w;vec4 p=sk*vec4(position,1.);vec3 n=normalize(mat3(sk)*normal);vec3 t=tint;')
  .replace('vSky=sky;', 'vSky=sky;vC=mix(vC,vec3(.62),glo);'); // eyes and the ember on the tail shine in the dark
const CR_KIT = {};
function creatureKit(kind) {
  if (CR_KIT[kind]) return CR_KIT[kind];
  const d = CREATURE_DATA[kind], raw = (s, T) => new T(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), f = (a, k) => Float32Array.from(a, v => v * k);
  const g = new THREE.BufferGeometry(), A = (n, a, c) => g.setAttribute(n, new THREE.BufferAttribute(a, c)), p = f(raw(d.p, Int16Array), 1e-4), N = p.length / 3;
  A('position', p, 3); A('normal', f(raw(d.n, Int8Array), 1 / 127), 3); A('uv', f(raw(d.u, Uint16Array), 1 / 65535), 2); A('bi', f(raw(d.b, Uint8Array), 1), 4); A('bw', f(raw(d.w, Uint8Array), 1 / 255), 4); A('glo', f(raw(d.g, Uint8Array), 1 / 255), 1);
  A('tint', new Float32Array(N * 3).fill(.82), 3); A('sky', new Float32Array(N).fill(.7), 1); g.setIndex(new THREE.BufferAttribute(raw(d.i, Uint16Array), 1));
  const ix = raw(d.map, Uint8Array), pal = raw(d.pal, Uint8Array), px = new Uint8Array(ix.length * 4);
  for (let i = 0; i < ix.length; i++) { for (let c = 0; c < 3; c++) px[i * 4 + c] = pal[ix[i] * 3 + c]; px[i * 4 + 3] = 255; }
  const tex = new THREE.DataTexture(px, d.size, d.size); tex.needsUpdate = true; tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  return CR_KIT[kind] = { g, tex, J: d.J, names: Object.keys(d.J) };
}
// par: which joint hangs on which. follow(o, t): moves the small joints from what the big ones do, just before drawing.
function makeCreature(kind, par, follow) {
  const K = creatureKit(kind), J = K.J, m = mat(K.tex, { raw: 1 }), G = new THREE.Group(), o = {}, inv = new THREE.Matrix4(), back = K.names.map(n => new THREE.Matrix4().makeTranslation(-J[n][0], -J[n][1], -J[n][2]));
  m.vertexShader = CR_VS; m.uniforms.uB = { value: Array.from({ length: 12 }, () => new THREE.Matrix4()) };
  for (const n of K.names) { const b = o[n] = new THREE.Group(), p = par[n] ? J[par[n]] : [0, 0, 0]; b.position.set(J[n][0] - p[0], J[n][1] - p[1], J[n][2] - p[2]); }
  for (const n of K.names) (par[n] ? o[par[n]] : G).add(o[n]);
  const me = new THREE.Mesh(K.g, m); me.frustumCulled = false; G.add(me);
  me.onBeforeRender = () => { follow(o, U.uTime.value); G.updateWorldMatrix(true, true); inv.copy(G.matrixWorld).invert(); K.names.forEach((n, i) => m.uniforms.uB.value[i].multiplyMatrices(inv, o[n].matrixWorld).multiply(back[i])); m.uniformsNeedUpdate = true; };
  return { G, o, mesh: me };
}
// The companion: about 55 cm without its ears, blue fur, fawn spots, antler buds, two small fangs, an ember on its tail. It faces +z.
function makePet() {
  const c = makeCreature('pet', { head: 'body', eyes: 'head', ear0: 'head', ear1: 'head', arm0: 'body', arm1: 'body', tail: 'body' }, o => {
    for (const i of [0, 1]) { const a = o['arm' + i], up = clamp((-a.rotation.x - 1) / 1.4); if (up > 0) a.rotation.z = (i ? 1 : -1) * (.4 + .45 * up); } // arms held up go past the big head, not through it
  }), o = c.o;
  return { G: c.G, mesh: c.mesh, body: o.body, head: o.head, eyes: o.eyes, ears: [o.ear0, o.ear1], arms: [o.arm0, o.arm1], legs: [o.leg0, o.leg1], tail: o.tail };
}
// The goblin: the same kind of creature gone bad. Bald and scaled, striped, one antler broken, the rest of its mane along the spine.
function makeGoblin() {
  const seed = Math.random() * 9, c = makeCreature('goblin', { head: 'body', arm0: 'body', arm1: 'body', fore0: 'arm0', fore1: 'arm1', shin0: 'leg0', shin1: 'leg1', jaw: 'head', tail: 'body' }, (o, t) => {
    for (const i of [0, 1]) { const l = o['leg' + i].rotation.x, a = o['arm' + i].rotation.x; o['shin' + i].rotation.x = Math.max(0, l) * .9 + Math.max(0, -l) * .25; o['fore' + i].rotation.x = -.35 + (a + .7) * .6; o['arm' + i].rotation.z = (i ? 1 : -1) * .10; }
    o.body.rotation.x = .20; o.head.rotation.x = -.18; o.jaw.rotation.x = .02 + .24 * Math.max(0, Math.sin(t * 3.1 + seed)) ** 3; o.tail.rotation.y = Math.sin(t * 4 + seed) * .45;
  }), o = c.o;
  return { G: c.G, mesh: c.mesh, body: o.body, head: o.head, arms: [o.arm0, o.arm1], legs: [o.leg0, o.leg1] };
}
