// creatures2.js: the companion and the goblin, one skinned mesh each, at the level of the heroes. Loaded before creatures.js.
// The joints carry the same names as before, so petStep, mateStep and gobStep move them unchanged. Elbows, knees, jaw, ears and tail tip follow by themselves.
const CR_VS = VS.replace('void main(){', 'attribute vec4 bi,bw;attribute float glo;uniform mat4 uB[20];\nvoid main(){')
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
  const tex = new THREE.DataTexture(px, d.size, d.size); tex.needsUpdate = true; tex.magFilter = tex.minFilter = THREE.NearestFilter; FINE.skin(tex); tex.generateMipmaps = false;
  return CR_KIT[kind] = { g, tex, J: d.J, names: Object.keys(d.J) };
}
// par: which joint hangs on which. follow(o, t): moves the small joints from what the big ones do, just before drawing.
function makeCreature(kind, par, follow) {
  const K = creatureKit(kind), J = K.J, m = mat(K.tex, { raw: 1 }), G = new THREE.Group(), o = {}, inv = new THREE.Matrix4(), back = K.names.map(n => new THREE.Matrix4().makeTranslation(-J[n][0], -J[n][1], -J[n][2]));
  m.vertexShader = CR_VS; m.uniforms.uB = { value: Array.from({ length: 20 }, () => new THREE.Matrix4()) };
  for (const n of K.names) { const b = o[n] = new THREE.Group(), p = par[n] ? J[par[n]] : [0, 0, 0]; b.position.set(J[n][0] - p[0], J[n][1] - p[1], J[n][2] - p[2]); }
  for (const n of K.names) (par[n] ? o[par[n]] : G).add(o[n]);
  const me = new THREE.Mesh(K.g, m); me.frustumCulled = false; G.add(me);
  me.onBeforeRender = () => { follow(o, U.uTime.value); G.updateWorldMatrix(true, true); inv.copy(G.matrixWorld).invert(); K.names.forEach((n, i) => m.uniforms.uB.value[i].multiplyMatrices(inv, o[n].matrixWorld).multiply(back[i])); m.uniformsNeedUpdate = true; };
  return { G, o, mesh: me };
}
// The companion: a small wild animal on four feet, about 40 cm at the head, pale and dark grey. It faces +z.
// Each small joint is worked out from the big ones that the game sets, so drawing twice in one frame (mirrors) changes nothing.
function makePet() {
  const c = makeCreature('pet', { trunk: 'body', neck: 'trunk', head: 'neck', jaw: 'head', eyes: 'head', ear0: 'head', ear1: 'head', arm0: 'trunk', arm1: 'trunk', upper0: 'arm0', upper1: 'arm1', fore0: 'upper0', fore1: 'upper1', shin0: 'leg0', shin1: 'leg1', tail: 'trunk' }, (o, t) => {
    const lean = Math.min(o.body.rotation.x, .28), up = clamp((-o.arm0.rotation.x - 1) / 1.4), glide = o.tail.rotation.x < -.3 ? 1 : 0, foe = o.eyes.scale.y > .5 && o.eyes.scale.y < .9 ? 1 : 0;
    o.trunk.rotation.x = -.85 * lean - .10 * up; o.neck.rotation.x = .10 - .42 * up + .22 * foe + .5 * lean; o.jaw.rotation.x = Math.max(foe * (.34 + .08 * Math.sin(t * 23)), up * (.20 + .06 * Math.sin(t * 5))); // howls while it holds the sphere, shows its teeth to goblins
    for (const i of [0, 1]) { const s = i ? 1 : -1, a = o['arm' + i], l = o['leg' + i].rotation.x, e = o['ear' + i];
      o['upper' + i].rotation.x = .13 - up * (a.rotation.x + .10) - glide * .9; if (up > 0) a.rotation.z = s * .10 * up; o['fore' + i].rotation.x = -.35 * Math.max(0, a.rotation.x); o['shin' + i].rotation.x = Math.max(0, l) * .7 + glide * .8;
      e.rotation.z = clamp(e.rotation.z, -.22, .22); e.rotation.x = -.75 * foe - .5 * glide - .45 * up; } // ears back when it is angry
  }), o = c.o;
  return { G: c.G, mesh: c.mesh, body: o.body, head: o.head, eyes: o.eyes, ears: [o.ear0, o.ear1], arms: [o.arm0, o.arm1], legs: [o.leg0, o.leg1], tail: o.tail };
}
// The goblin: a starved animal of the same kind, walking on its knuckles. About 95 cm at the back.
function makeGoblin() {
  const seed = Math.random() * 9, c = makeCreature('goblin', { head: 'body', jaw: 'head', ear0: 'head', ear1: 'head', arm0: 'body', arm1: 'body', upper0: 'arm0', upper1: 'arm1', fore0: 'upper0', fore1: 'upper1', shin0: 'leg0', shin1: 'leg1', tail: 'body' }, (o, t) => {
    [-.5, -.9].forEach((rest, i) => { const a = o['arm' + i].rotation.x, w = a ? a - rest : 0, l = o['leg' + i].rotation.x; o['upper' + i].rotation.x = a ? -rest : 0; o['fore' + i].rotation.x = -Math.max(0, -w) * .9 - .05; o['shin' + i].rotation.x = Math.max(0, l) * .8; o['ear' + i].rotation.y = (i ? 1 : -1) * .25 * Math.max(0, Math.sin(t * 1.3 + seed + i * 2)) ** 12; });
    o.head.rotation.x = .10 + .10 * Math.sin(t * 1.7 + seed); o.jaw.rotation.x = .10 + .32 * Math.max(0, Math.sin(t * 1.9 + seed)) ** 6; o.tail.rotation.y = Math.sin(t * 2 + seed) * .3;
  }), o = c.o;
  return { G: c.G, mesh: c.mesh, body: o.body, head: o.head, arms: [o.arm0, o.arm1], legs: [o.leg0, o.leg1] };
}
