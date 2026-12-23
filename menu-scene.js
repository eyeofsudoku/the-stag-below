// menu-scene.js: the living picture behind the menu. A clearing at night with a grazing stag; the camera looks down on it and circles without end.
// It has its own scene and its own light, and uses only core.js and menu-stag.js, so it is the same in front of every level and changes nothing in it.
// makeMenuScene({ renderer, calm }) gives step(dt), draw(target, aspect) and drop(). game.js calls them until the player walks in.
// To change the picture later: LOOK holds the light and what is in the clearing, grow() the trees.
function makeMenuScene({ renderer, calm, look = {} }) {
  const LOOK = { stag: true, crows: 9, flies: 84, marks: true, haze: 1,
    air: [[.066, .205, .160], [.052, .135, .265], [.255, .215, .080]], // what the distance fades into: green, then blue, then yellow, as the camera comes round
    top: [.012, .028, .052], amb: [.125, .175, .19], sun: [.15, .22, .20], far: 44, ...look };
  const TURN = 67.2, STILL = [28, 38.2], CALM = [[9.5, 16], [50.5, 57]]; // one turn takes as long as the song. STILL: the chorus begins at 28.8, and just before it everything stops
  let seed = 4711; const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, rr = (a, b) => a + R() * (b - a); // its own dice: the levels are built from core's
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 140), W1 = { tint: [1, 1, 1], sky: 1 }, V = (x, y, z) => new THREE.Vector3(x, y, z), own = [];
  const add = (geo, m, order) => { const o = new THREE.Mesh(geo, m); o.frustumCulled = false; if (order) o.renderOrder = order; S.add(o); return o; };
  const keepM = m => { own.push(m); return m; };

  /* ---------- the ground ---------- */
  const H = (x, z) => { const r = Math.hypot(x, z), k = smooth((r - 5) / 12); return (noise(x * .13 + 40, z * .13 + 40, 501) * 1.5 - .5) * k + noise(x * .5 + 40, z * .5 + 40, 502) * .16 * smooth((r - 2) / 4) + smooth((r - 17) / 26) * 3.4; };
  { const moss = new Batch(), leaf = new Batch(), RI = [0, 1, 2, 3, 4, 5, 6, 7.2, 8.6, 10.2, 12, 14, 16.5, 19.5, 23, 27, 32, 38, 46, 58], n = 40;
    const P = (i, j) => { const a = j / n * 6.28319 + i * .04, x = Math.cos(a) * RI[i], z = Math.sin(a) * RI[i]; return [x, H(x, z), z]; }, N = (x, z) => unit([H(x - .4, z) - H(x + .4, z), .8, H(x, z - .4) - H(x, z + .4)]);
    for (let i = 0; i < RI.length - 1; i++) for (let j = 0; j < n; j++) for (const T of i ? [[P(i, j), P(i + 1, j + 1), P(i + 1, j)], [P(i, j), P(i, j + 1), P(i + 1, j + 1)]] : [[P(0, 0), P(1, j + 1), P(1, j)]]) {
      const cx = (T[0][0] + T[1][0] + T[2][0]) / 3, cz = (T[0][2] + T[1][2] + T[2][2]) / 3, b = noise(cx * .3 + 60, cz * .3 + 60, 503) > lerp(.18, .75, smooth((Math.hypot(cx, cz) - 8) / 8)) ? moss : leaf;
      for (const p of T) { const k = (.42 + noise(p[0] * .4 + 90, p[2] * .4 + 90, 504) * .4); b.v(p, N(p[0], p[2]), [p[0] / 2, -p[2] / 2], [k * .82, k, k * .8], 1); } }
    add(moss.geo(), MAT.moss); add(leaf.geo(), MAT.litter); }

  /* ---------- what grows ---------- */
  const grassT = makeTex(64, 32, () => [40, 60, 30, 0], g => { for (let i = 0; i < 46; i++) { const x = 2 + hash(i, 1, 511) * 60, h = 12 + hash(i, 2, 511) * 19, b = (hash(i, 3, 511) - .5) * 13; g.fillStyle = ['#33502a', '#48692f', '#5f7f3b', '#7d9449'][hash(i, 4, 511) * 4 | 0]; for (let t = 0; t < h; t++) g.fillRect(Math.round(x + b * (t / h) ** 2), 31 - t, t < h * .45 ? 2 : 1, 1); } }), grassM = keepM(mat(grassT, { cut: .5, double: 1, sway: .06 }));
  const plant = (parts, list, col = [1, 1], grey = .7) => { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); for (const [b, m] of parts) { const I = new THREE.InstancedMesh(b.geo(), m, list.length); I.frustumCulled = false; list.forEach(([x, y, z, s, t = 1], i) => { E.set((hash(i, 1, 521) - .5) * .12, hash(i, 2, 521) * 6.28, (hash(i, 3, 521) - .5) * .12); Q.setFromEuler(E); M.compose(V(x, y, z), Q, V(s, s * t, s)); I.setMatrixAt(i, M); const c = grey * (.75 + hash(i, 5, 521) * .5); I.setColorAt(i, new THREE.Color(c * col[0], c, c * col[1])); }); S.add(I); } };
  const STONES = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.28319 + .35 + (hash(i, 1, 531) - .5) * .22, r = 9.1 + hash(i, 2, 531) * .9; return { a, r, x: Math.cos(a) * r, z: Math.sin(a) * r, h: 2.1 + hash(i, 3, 531) * 1.2, w: .8 + hash(i, 4, 531) * .28 }; });
  { const g = new Batch(), f = new Batch(), G = [], F = []; for (const a of [.2, 1.25, 2.3]) card(g, 0, -.04, 0, 1, .5, a, { ...W1, n: [0, 1, 0] }); for (const a of [0, 1.05, 2.1]) card(f, 0, -.08, 0, 1.5, 1.1, a, { ...W1, n: [0, 1, 0] });
    for (let i = 0; i < 2700; i++) { const r = 14.5 * Math.sqrt(R()), a = R() * 6.28319, x = Math.cos(a) * r, z = Math.sin(a) * r, k = noise(x * .35 + 70, z * .35 + 70, 505); if (k < .2 && r > 2.5) continue; G.push([x, H(x, z), z, rr(.45, .85) * (r < 2.4 ? .8 : 1), .55 + k * .75]); }
    for (let i = 0; i < 330; i++) { const r = 8.4 + 26 * R(), a = R() * 6.28319, x = Math.cos(a) * r, z = Math.sin(a) * r; if (r < 12 && R() < .55) continue; F.push([x, H(x, z), z, rr(.6, 1.35)]); }
    plant([[g, grassM]], G, [.92, .95], .5); plant([[f, MAT.fern]], F, [.85, .95]); }
  const PERCH = STONES.map((s, i) => [s.x, H(s.x, s.z) + s.h - .02, s.z]).filter((_, i) => i % 2 === 0);
  (function grow() {
    const pine = [new Batch(), new Batch()], oak = [new Batch(), new Batch()], dead = new Batch(), sk = { sky: 1 };
    beam(pine[0], [0, -.8, 0], [0, 8, 0], .36, .14, 7, sk); for (let i = 0; i < 4; i++) card(pine[1], 0, 1.9, 0, 5.4, 11.5, i * Math.PI / 4, { ...W1, n: [Math.sin(i), .8, Math.cos(i)] });
    for (let i = 0; i < 7; i++) { const a = i * 2.4, y = 1.1 + i * .28; beam(pine[0], [0, y, 0], [Math.cos(a) * .9, y + .12, Math.sin(a) * .9], .05, .012, 4, sk); }
    beam(oak[0], [0, -.8, 0], [.2, 3.4, 0], .75, .48, 8, sk); beam(oak[0], [.2, 3.3, 0], [-.5, 7.5, .4], .48, .2, 7, sk); for (const [x, y, z] of [[2.8, 6, .6], [-2.6, 5.6, -1.1], [.4, 6.4, 2.6], [.8, 5.4, -2.6]]) beam(oak[0], [.1, 3.2, 0], [x, y, z], .26, .08, 5, sk);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; beam(oak[0], [Math.cos(a) * .4, .5, Math.sin(a) * .4], [Math.cos(a) * 1.8, -.3, Math.sin(a) * 1.8], .24, .08, 5, sk); }
    for (const [x, y, z, s] of [[2.4, 5, .6, 4.4], [-2.4, 4.6, -1, 4.6], [.4, 5.4, 2.2, 4.4], [.8, 4.4, -2.4, 4.2], [-.4, 6.6, .3, 5]]) for (const a of [.4, 1.97]) card(oak[1], x, y - .6, z, s, s * .85, a, { ...W1, n: [Math.sin(a), .8, Math.cos(a)] });
    const twig = (b, p, d, L, r, n) => { const q = [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L]; beam(b, p, q, r, r * .55, n > 1 ? 6 : 4, sk); if (!n) return; for (let i = 0; i < (n > 2 ? 4 : 3); i++) { const t = i ? .45 + R() * .5 : 1, o = p.map((v, k) => lerp(v, q[k], t)); twig(b, o, unit([d[0] * .7 + rr(-.85, .85), d[1] * .55 + rr(-.15, .6), d[2] * .7 + rr(-.85, .85)]), L * rr(.5, .72), r * .52, n - 1); } };
    twig(dead, [0, -.6, 0], unit([.08, 1, .04]), 3.6, .33, 3);
    const taken = [], put = (n, r0, r1, gap, s0, s1) => { const L = []; for (let t = 0; t < n * 30 && L.length < n; t++) { const r = Math.sqrt(rr(r0 * r0, r1 * r1)), a = R() * 6.28319, x = Math.cos(a) * r, z = Math.sin(a) * r; if (taken.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + gap)) continue; taken.push([x, z, gap]); L.push([x, H(x, z), z, rr(s0, s1), rr(.9, 1.3)]); } return L; };
    // two bare trees at the edge, with branches for the crows
    for (const [a, r] of [[1.15, 12.6], [3.7, 12.2]]) { const x = Math.cos(a) * r, z = Math.sin(a) * r, y = H(x, z), b = new Batch(), i = Math.sin(a), c = -Math.cos(a), at = (u, v, w) => [x + i * u - Math.cos(a) * w, y + v, z + c * u - Math.sin(a) * w]; taken.push([x, z, 2]);
      beam(b, at(0, -.7, 0), at(.25, 3.1, 0), .5, .33, 8, sk); beam(b, at(.25, 3, 0), at(-.35, 6.4, -.3), .33, .15, 7, sk); beam(b, at(-.35, 6.3, -.3), at(.2, 9.4, .1), .15, .03, 5, sk);
      for (const [p, q, w] of [[[.2, 2.7, 0], [2.5, 3.9, .9], .17], [[2.5, 3.9, .9], [3.7, 5.3, 1], .09], [[2.4, 3.85, .9], [3.6, 3.75, 1.5], .06], [[.1, 3.9, -.1], [-2.3, 4.9, .7], .15], [[-2.3, 4.9, .7], [-3, 6.4, .6], .08], [[-2.2, 4.85, .7], [-3.5, 4.8, 1.1], .06], [[-.2, 5.4, -.2], [1.6, 6.9, .2], .1], [[1.6, 6.9, .2], [1.9, 8, .3], .05]]) beam(b, at(...p), at(...q), w, w * .45, 5, sk);
      for (let k = 0; k < 6; k++) { const e = k * 1.05; beam(b, [x + Math.cos(e) * .25, y + .35, z + Math.sin(e) * .25], [x + Math.cos(e) * 1.3, H(x + Math.cos(e) * 1.3, z + Math.sin(e) * 1.3) - .12, z + Math.sin(e) * 1.3], .18, .06, 5, sk); }
      add(b.geo(), MAT.bark); PERCH.push(at(1.7, 3.55, .62), at(-1.5, 4.64, .43), at(3.1, 3.86, 1.27)); }
    plant([[oak[0], MAT.bark], [oak[1], MAT.leaves]], put(17, 15, 34, 2.2, .85, 1.35), [.9, 1], .6); plant([[dead, MAT.bark]], put(26, 13.4, 34, 1.3, .8, 1.35), [1, 1], .62); plant([[pine[0], MAT.bark], [pine[1], MAT.pine]], [...put(34, 14.2, 22, 1.25, .85, 1.35), ...put(105, 21, 47, 1.15, 1, 1.7)], [.85, 1.05], .62);
  })();

  /* ---------- old stones, and the mark of the first level ---------- */
  const lum = (() => { const im = TEX.sigil.image, w = im.width, d = im.getContext('2d').getImageData(0, 0, w, w).data; return makeTex(w, w, (x, y) => { const i = (y * w + x) * 4, v = Math.min(255, Math.max(d[i], d[i + 1], d[i + 2])); return [v, v, v]; }); })();
  const HUE = [[.22, 1, .5], [.25, .6, 1], [1, .78, .25]], marks = [];
  if (LOOK.marks) {
    const b = new Batch(), small = new Batch();
    for (const s of STONES) { const y = H(s.x, s.z), i = [Math.cos(s.a), Math.sin(s.a)], lean = (hash(s.h * 99 | 0, 1) - .5) * .3; // a slab: broad towards the middle, rough at the top
      const at = (u, v, w) => { const k = 1 - .3 * (v / s.h) ** 2; return [s.x - i[1] * (u * k + lean * v / s.h) + i[0] * w, y + v, s.z + i[0] * (u * k + lean * v / s.h) + i[1] * w]; }, hw = s.w, D = .24, tops = [s.h - .3, s.h, s.h - .14], U = [-hw, -hw * .15, hw];
      const f = (...p) => quad(b, ...p, [[0, 0], [1, 0], [1, 1], [0, 1]], { sky: 1, k: .95 });
      for (let j = 0; j < 2; j++) { const u0 = U[j], u1 = U[j + 1], t0 = tops[j], t1 = tops[j + 1]; for (const [q0, q1, r0, r1] of [[-.5, s.h * .5, 0, 0]]) { f(at(u0, q0, D), at(u0, q1, D), at(u1, q1, D), at(u1, q0, D)); f(at(u1, q0, -D), at(u1, q1, -D), at(u0, q1, -D), at(u0, q0, -D)); } f(at(u0, s.h * .5, D), at(u0, t0, D * .7), at(u1, t1, D * .7), at(u1, s.h * .5, D)); f(at(u1, s.h * .5, -D), at(u1, t1, -D * .7), at(u0, t0, -D * .7), at(u0, s.h * .5, -D)); f(at(u0, t0, D * .7), at(u0, t0, -D * .7), at(u1, t1, -D * .7), at(u1, t1, D * .7)); }
      f(at(-hw, -.5, -D), at(-hw, tops[0], -D * .7), at(-hw, tops[0], D * .7), at(-hw, -.5, D)); f(at(hw, -.5, D), at(hw, tops[2], D * .7), at(hw, tops[2], -D * .7), at(hw, -.5, -D));
      const n = marks.length, m = keepM(mat(lum, { add: 1, alpha: 1, double: 1, cut: 0 })), g = new Batch(), e = hw * .72, c = s.h * .52; for (const w of [D + .03, -D - .03]) quad(g, at(-e, c - e, w), at(e, c - e, w), at(e, c + e, w), at(-e, c + e, w), [[0, 0], [1, 0], [1, 1], [0, 1]], W1); const o = add(g.geo(), m, 3); marks.push({ tint: o.geometry.attributes.tint, hue: HUE[n % 3], p: n * 1.7, x: s.x - i[0] * .9, y: y + 1.1, z: s.z - i[1] * .9 }); }
    const sm = add(b.geo(), keepM(mat(TEX.rock, { tri: 1, double: 1 }))); sm.geometry.computeVertexNormals();
    { const nm = sm.geometry.attributes.normal, ps = sm.geometry.attributes.position; for (let k = 0; k < nm.count; k++) { /* both sides are drawn: let every face look away from its own stone */ const s = STONES.reduce((a, q) => Math.hypot(q.x - ps.getX(k), q.z - ps.getZ(k)) < Math.hypot(a.x - ps.getX(k), a.z - ps.getZ(k)) ? q : a), y = H(s.x, s.z) + s.h * .45, d = (ps.getX(k) - s.x) * nm.getX(k) + (ps.getY(k) - y) * nm.getY(k) + (ps.getZ(k) - s.z) * nm.getZ(k); if (d < 0) nm.setXYZ(k, -nm.getX(k), -nm.getY(k), -nm.getZ(k)); } }
    // the same mark, burnt into the grass, very large
    const g = new Batch(), n = 16, r = 5.5; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const P = (a, c) => { const x = (a / n * 2 - 1) * r, z = (c / n * 2 - 1) * r; return [x, H(x, z) + .05, z]; }, T = (a, c) => [a / n, 1 - c / n]; quad(g, P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), [T(i, j + 1), T(i + 1, j + 1), T(i + 1, j), T(i, j)], W1); }
    const o = add(g.geo(), keepM(mat(lum, { add: 1, alpha: 1, double: 1 })), 3); marks.push({ tint: o.geometry.attributes.tint, hue: [.12, .85, .42], p: 0, big: 1 });
  }

  /* ---------- sky, haze and mist ---------- */
  const skyU = { air: { value: V(0, 0, 0) }, top: { value: V(...LOOK.top) }, warm: { value: 1 } }, skyM = keepM(new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: skyU, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 air,top;void main(){float y=normalize(d).y;gl_FragColor=vec4(mix(air,top,smoothstep(.02,.5,y)),1.);}' })), sky = add(new THREE.SphereGeometry(100, 16, 12), skyM, -10);
  const time = { value: 0 }, beams = [];
  const ray = (x, z, w, h, c, k) => { const u = { c: { value: V(...c) }, k: { value: k }, uTime: time }, m = keepM(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: 'varying vec2 v;varying float f;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(normalize(normalMatrix*normal).z);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec2 v;varying float f;uniform vec3 c;uniform float uTime,k;void main(){float s=.62+.38*sin(v.x*44.+uTime*.21)*sin(v.x*19.-uTime*.13);gl_FragColor=vec4(c*k*s*f*f*smoothstep(0.,.45,v.y)*smoothstep(1.,.75,v.y),1.);}' })), o = add(new THREE.CylinderGeometry(w * .45, w, h, 14, 1, true), m, 5); o.position.set(x + 1.2, H(x, z) + h / 2 - .2, z - 1.6); o.rotation.set(-.2, 0, -.15); beams.push({ u, k, p: beams.length * 1.9 }); };
  ray(0, 0, 2.9, 15, [.42, 1, .62], .2 * LOOK.haze); for (const [x, z, w, c, k] of [[-9.5, 5, 1.7, [.35, .7, 1], .10], [8, 9.5, 1.4, [.4, 1, .7], .085], [11.5, -6, 2, [.95, .85, .4], .075], [-6, -11.5, 1.8, [.35, .9, .8], .09], [-14, -5, 1.5, [.35, .65, 1], .09], [2, 15, 1.6, [.5, 1, .55], .075]]) ray(x, z, w, 17, c, k * 2.1 * LOOK.haze);
  const mistM = keepM(new THREE.SpriteMaterial({ map: TEX.puff, transparent: true, depthWrite: false, opacity: .2 })), mist = Array.from({ length: 44 }, (_, i) => { const s = new THREE.Sprite(mistM), a = i * 2.4, r = i < 10 ? rr(3, 8) : rr(10.5, 27), w = i < 10 ? rr(4, 7) : rr(9, 16); s.scale.set(w, w * .26, 1); s.renderOrder = 4; s.userData = { x: Math.cos(a) * r, z: Math.sin(a) * r, y: (i < 10 ? .25 : rr(.7, 2.4)), p: R() * 6 }; S.add(s); return s; });

  /* ---------- fireflies ---------- */
  const nf = LOOK.flies, fl = Array.from({ length: nf }, (_, i) => { const a = R() * 6.28319, r = i < 34 ? rr(1.8, 7) : rr(7, 19); return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: rr(.35, i < 34 ? 2 : 3.4), p: R() * 6.28, q: rr(.5, 1.2), s: rr(.7, 1.5), c: R() < .7 ? [1, .86, .32] : R() < .6 ? [.55, 1, .45] : [.45, .8, 1] }; });
  const flG = new THREE.BufferGeometry(), flP = new Float32Array(nf * 3), flC = new Float32Array(nf * 3); flG.setAttribute('position', new THREE.BufferAttribute(flP, 3)); flG.setAttribute('color', new THREE.BufferAttribute(flC, 3));
  const dots = new THREE.Points(flG, keepM(new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))), glow = new THREE.Points(flG, keepM(new THREE.PointsMaterial({ size: .62, sizeAttenuation: true, map: TEX.puff, vertexColors: true, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }))); for (const o of [dots, glow]) { o.frustumCulled = false; o.renderOrder = 6; S.add(o); }

  /* ---------- the stag ---------- */
  const raw = (s, A) => new A(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer); let ST = null; const SIZE = .42;
  if (LOOK.stag && typeof STAG_DATA !== 'undefined') {
    const D = STAG_DATA, n = D.names.length, F = (s, A, k) => Float32Array.from(raw(s, A), v => v * k), rest = F(D.pos, Int16Array, 1 / 6000), N = rest.length / 3, g = new THREE.BufferGeometry(), idx = raw(D.idx, Uint16Array);
    const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3); g.setAttribute('position', new THREE.BufferAttribute(rest, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); const rn = g.attributes.normal.array.slice();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('tint', new THREE.BufferAttribute(F(D.tint, Uint8Array, 1 / 255), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 2), 2)); g.setAttribute('sky', new THREE.BufferAttribute(new Float32Array(N).fill(1), 1));
    const G = new THREE.Group(), m = keepM(mat(TEX.white, { raw: 1 })), o = (m.uniforms.uShadeK = { value: 0 }, m.uniforms.uFar = { value: 90 }, new THREE.Mesh(g, m)); o.frustumCulled = false; G.add(o); G.scale.setScalar(SIZE); G.position.set(0, -.01, -.15); S.add(G);
    const clips = {}; for (const k in D.clips) { const c = D.clips[k]; clips[k] = { n: c.n, t: c.t, q: F(c.q, Int16Array, 1 / 32767), p: F(c.p, Int16Array, 1 / 5000) }; }
    const inv = raw(D.inv, Float32Array), J = raw(D.j, Uint8Array), W = F(D.w, Uint8Array, 1 / 255), at = k => D.names.indexOf(k);
    ST = { D, n, N, g, G, o, rest, rn, pos, nor, clips, inv, J, W, q: new Float32Array(n * 4), p: new Float32Array(D.move.length * 3), q0: new Float32Array(n * 4), p0: new Float32Array(D.move.length * 3), M: new Float32Array(n * 12), L: new Float32Array(n * 12), clip: 'eat', t: 2.6, v: 1, mix: 1, len: .5, mode: 'graze', yaw: 0, nod: 0, yawV: 0, goal: 0, goalN: 0, sharp: 0, ears: [0, 0], earT: [0, 0], look: { [at('Neck1')]: .16, [at('Neck2')]: .22, [at('Neck3')]: .27, [at('Head')]: .35 }, ear: [at('EarL'), at('EarR')], tail: at('Tail1') };
  }
  const Qa = new THREE.Quaternion(), Qb = new THREE.Quaternion(), Ma = new THREE.Matrix4();
  function sample(c, t) { // one moment of a movement, into ST.q and ST.p; while changing over, mixed with the pose it came from
    const { q, p, q0, p0, n } = ST, f = clamp(t / c.t) * (c.n - 1), i = Math.min(c.n - 2, f | 0), u = f - i, k = smooth(ST.mix), P = ST.D.move.length, a = i * n * 4, b = a + n * 4;
    for (let j = 0; j < n * 4; j += 4) { const mix = (A, ia, B, ib, w) => { const d = A[ia] * B[ib] + A[ia + 1] * B[ib + 1] + A[ia + 2] * B[ib + 2] + A[ia + 3] * B[ib + 3] < 0 ? -1 : 1; let l = 0; for (let e = 0; e < 4; e++) { const v = A[ia + e] * (1 - w) + B[ib + e] * d * w; q[j + e] = v; l += v * v; } l = 1 / Math.sqrt(l); for (let e = 0; e < 4; e++) q[j + e] *= l; }; mix(c.q, a + j, c.q, b + j, u); if (k < 1) mix(q0, j, q, j, k); }
    for (let j = 0; j < P * 3; j++) { const v = lerp(c.p[i * P * 3 + j], c.p[(i + 1) * P * 3 + j], u); p[j] = k < 1 ? lerp(p0[j], v, k) : v; }
  }
  const to = (clip, t, len) => { ST.q0.set(ST.q); ST.p0.set(ST.p); ST.clip = clip; ST.t = t; ST.mix = 0; ST.len = len; };
  function hear(sharp, side) { if (!ST || ST.mode !== 'graze') return; ST.mode = 'rise'; ST.sharp = sharp; ST.side = side; ST.v = sharp ? 2.3 : 1; to('eat', 8.05, sharp ? .22 : .5); ST.for = 0; }
  function leave() { if (ST && (ST.mode === 'rise' || ST.mode === 'listen')) { ST.mode = 'lower'; ST.v = 1; ST.goal = ST.goalN = 0; to('eat', .05, .7); } }
  function stagStep(dt, ts) {
    const s = ST; s.t += dt * s.v; s.mix = Math.min(1, s.mix + dt / s.len);
    if (s.mode === 'graze' && s.t > 7.9) to('eat', 2.35, .6);
    if (s.mode === 'lower' && s.t > 2.35) s.mode = 'graze';
    if (s.mode === 'rise' && s.t > 9.3) { s.goal = s.side * (s.sharp ? 1.05 : .7); s.goalN = s.sharp ? .16 : .1; }
    if (s.mode === 'rise' && s.t > 10.9) { s.mode = 'listen'; s.v = s.sharp ? .3 : .8; to('idle', 0, .5); }
    if (s.mode === 'listen') { s.for += dt; if (s.t > s.clips[s.clip].t - .02) to(s.sharp || s.clip === 'idle2' ? 'idle' : 'idle2', 0, .35); if (s.for > (s.sharp ? 3.6 : 2.2)) { s.goal = s.side * (s.sharp ? .55 : -.45); s.goalN = s.sharp ? .3 : .05; } } // then lower, and nearer: it comes from below
    const w = s.sharp ? 7.5 : 3.4; s.yawV += ((s.goal - s.yaw) * w * w - s.yawV * 2 * w) * dt; s.yaw += s.yawV * dt; s.nod += (s.goalN - s.nod) * (1 - Math.exp(-dt * w * .6)); // it turns quickly and stops without swinging back
    sample(s.clips[s.clip], s.t);
    const up = s.mode === 'listen' || s.mode === 'rise' ? 1 : 0; for (let e = 0; e < 2; e++) { const sg = e ? -1 : 1, fk = Math.max(0, Math.sin(ts * (1.3 + e * .27) + e * 2) - .86) * 7 * Math.sin(ts * 31), want = up ? .5 + s.side * sg * .25 : fk * .55; s.ears[e] += (want - s.ears[e]) * (1 - Math.exp(-dt * 16)); }
    const { D, n, M, L, q, p, inv } = s;
    for (let j = 0; j < n; j++) {
      const mv = D.move.indexOf(j), r = D.rest[j], tx = mv < 0 ? r[0] : p[mv * 3], ty = mv < 0 ? r[1] : p[mv * 3 + 1], tz = mv < 0 ? r[2] : p[mv * 3 + 2]; Qa.set(q[j * 4], q[j * 4 + 1], q[j * 4 + 2], q[j * 4 + 3]);
      if (j === s.ear[0] || j === s.ear[1]) { const e = j === s.ear[0] ? 0 : 1; Qb.setFromAxisAngle(ear3, s.ears[e] * (e ? -1 : 1)); Qa.multiply(Qb); }
      if (j === s.tail) { Qb.setFromAxisAngle(tail3, Math.max(0, Math.sin(ts * .9) - .8) * 2.4 * Math.sin(ts * 19)); Qa.multiply(Qb); }
      Ma.makeRotationFromQuaternion(Qa); const e = Ma.elements, o = j * 12, P = D.parent[j]; // rows of three and a place
      const l = [e[0], e[4], e[8], tx, e[1], e[5], e[9], ty, e[2], e[6], e[10], tz]; if (P < 0) M.set(l, o); else mul(M, P * 12, l, 0, M, o);
      const k = s.look[j]; if (k) { const a = s.yaw * k, c = Math.cos(a), d = Math.sin(a), b = s.nod * k, cb = Math.cos(b), sb = Math.sin(b); for (let i = 0; i < 3; i++) { let x = M[o + i], y = M[o + 4 + i], z = M[o + 8 + i]; const y1 = cb * y - sb * z, z1 = sb * y + cb * z; M[o + i] = c * x + d * z1; M[o + 4 + i] = y1; M[o + 8 + i] = -d * x + c * z1; } }
      mul(M, o, inv, o, L, o);
    }
    const { rest, rn, pos, nor, J, W, N } = s; for (let i = 0; i < N; i++) { const a = i * 3, x = rest[a], y = rest[a + 1], z = rest[a + 2], u = rn[a], v = rn[a + 1], w = rn[a + 2]; let X = 0, Y = 0, Z = 0, A = 0, B = 0, C = 0; for (let e = 0; e < 4; e++) { const k = W[i * 4 + e]; if (!k) continue; const o = J[i * 4 + e] * 12; X += k * (L[o] * x + L[o + 1] * y + L[o + 2] * z + L[o + 3]); Y += k * (L[o + 4] * x + L[o + 5] * y + L[o + 6] * z + L[o + 7]); Z += k * (L[o + 8] * x + L[o + 9] * y + L[o + 10] * z + L[o + 11]); A += k * (L[o] * u + L[o + 1] * v + L[o + 2] * w); B += k * (L[o + 4] * u + L[o + 5] * v + L[o + 6] * w); C += k * (L[o + 8] * u + L[o + 9] * v + L[o + 10] * w); } pos[a] = X; pos[a + 1] = Y; pos[a + 2] = Z; nor[a] = A; nor[a + 1] = B; nor[a + 2] = C; }
    s.g.attributes.position.needsUpdate = s.g.attributes.normal.needsUpdate = true;
  }
  const ear3 = V(0, 1, 0), tail3 = V(0, 0, 1);
  function mul(A, a, B, b, O, o) { const r = MU; for (let i = 0; i < 3; i++) { const x = A[a + i * 4], y = A[a + i * 4 + 1], z = A[a + i * 4 + 2]; for (let k = 0; k < 4; k++) r[i * 4 + k] = x * B[b + k] + y * B[b + 4 + k] + z * B[b + 8 + k] + (k === 3 ? A[a + i * 4 + 3] : 0); } for (let i = 0; i < 12; i++) O[o + i] = r[i]; }
  const MU = new Float32Array(12);

  /* ---------- crows ---------- */
  const crows = [], crowM = keepM(mat(TEX.white, { raw: 1, double: 1 })); {
    const body = new Batch(), fold = new Batch(), wing = new Batch(), K = { sky: 1, tint: [.105, .125, .16] }, B2 = { sky: 1, tint: [.22, .22, .21] }, r = [[-.2, .02, .012], [-.13, .05, .045], [-.03, .075, .08], [.07, .09, .078], [.14, .13, .05], [.19, .165, .052], [.235, .168, .036], [.255, .165, .016]]; // a long body, the head a little higher
    for (let i = 0; i < r.length - 1; i++) beam(body, [0, r[i][1], r[i][0]], [0, r[i + 1][1], r[i + 1][0]], r[i][2], r[i + 1][2], 9, K); beam(body, [0, .163, .245], [0, .145, .335], .017, .003, 5, B2); // beak
    quad(body, [-.03, .03, -.17], [.03, .03, -.17], [.055, -.015, -.37], [-.055, -.015, -.37], [[0, 0], [1, 0], [1, 1], [0, 1]], K); for (const s of [-1, 1]) { beam(body, [s * .028, .03, .03], [s * .032, -.055, .045], .008, .006, 4, B2); quad(fold, [s * .062, .13, .1], [s * .082, .05, .06], [s * .05, .02, -.27], [s * .02, .095, -.2], [[0, 0], [1, 0], [1, 1], [0, 1]], K); }
    quad(wing, [0, 0, .09], [0, 0, -.09], [.26, .01, -.12], [.24, .015, .1], [[0, 0], [1, 0], [1, 1], [0, 1]], K); for (let i = 0; i < 6; i++) { const a = .5 - i * .3, c = Math.cos(a), d = Math.sin(a), x = .245, z = .095 - i * .036, L = .3 - i * .014; quad(wing, [x, .012, z], [x, .012, z - .05], [x + c * L, .035, z - .045 + d * L], [x + c * L * .92, .035, z + .012 + d * L], [[0, 0], [1, 0], [1, 1], [0, 1]], K); }
    const gb = body.geo(), gf = fold.geo(), gw = wing.geo(); gb.computeVertexNormals();
    const perch = i => PERCH[i % PERCH.length], floor = () => { const a = R() * 6.28319, r = rr(2.7, 5.2), x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, H(x, z) + .06, z]; };
    const wheel = Math.min(2, LOOK.crows); for (let i = 0; i < LOOK.crows; i++) { const G = new THREE.Group(), T = new THREE.Group(), w = [1, -1].map(s => { const o = new THREE.Mesh(gw, crowM); o.scale.x = s; o.position.set(s * .05, .12, .03); o.frustumCulled = false; T.add(o); return o; }), b = new THREE.Mesh(gb, crowM), f = new THREE.Mesh(gf, crowM); T.add(b, f); for (const o of [b, f]) o.frustumCulled = false; G.add(T); G.scale.setScalar(1.35); S.add(G);
      const c = { G, T, w, f, i, a: R() * 6.28, t: -1, spot: i < wheel ? -1 : i - wheel < 5 ? (i - wheel) * 2 : -2, q: R() * 9 }; if (i >= wheel) { c.at = c.spot >= 0 ? perch(c.spot).slice() : floor(); G.position.set(...c.at); } c.fly = i < wheel; crows.push(c); }
    crows.go = c => { if (c.fly || c.t >= 0) return; const used = new Set(crows.map(o => o.spot)); let n = -1; for (let k = 0; k < 20 && n < 0; k++) { const j = R() * PERCH.length | 0; if (!used.has(j)) n = j; } c.from = c.at; if (c.spot >= 0 && R() < .4 || n < 0) { c.spot = -2; c.to = floor(); } else { c.spot = n; c.to = perch(n).slice(); } c.t = 0; c.len = Math.max(1.6, Math.hypot(c.to[0] - c.from[0], c.to[2] - c.from[2]) / 5.2); const d = R() < .5 ? -1 : 1; c.mid = [(c.from[0] + c.to[0]) / 2 + (c.to[2] - c.from[2]) * .22 * d, Math.max(c.from[1], c.to[1]) + 1.7, (c.from[2] + c.to[2]) / 2 - (c.to[0] - c.from[0]) * .22 * d]; };
  }
  const wings = (c, open, up) => { c.f.visible = !open; for (let i = 0; i < 2; i++) { c.w[i].visible = open; c.w[i].rotation.z = (i ? -1 : 1) * up; } };
  function crowStep(dt, ts, t) {
    for (const c of crows) {
      if (c.fly) { const a = t * (c.i ? -.17 : .21) + c.i * 2.6, r = 12.5 + c.i * 3 + Math.sin(t * .13 + c.i) * 2.2, x = Math.cos(a) * r, z = Math.sin(a) * r, d = c.i ? -1 : 1; c.G.position.set(x, 4.9 + c.i * .8 + Math.sin(t * .23 + c.i * 2) * .8, z); c.G.rotation.set(0, Math.atan2(-Math.sin(a) * d, Math.cos(a) * d), 0); c.T.rotation.z = -d * .3; const beat = smooth((Math.sin(ts * .8 + c.i * 2) + .1) * 3); c.wh = (c.wh || 0) + dt * 13 * beat; wings(c, true, lerp(.12, Math.sin(c.wh) * .75, beat)); continue; }
      if (c.t >= 0) { c.t += dt / c.len; const u = smooth(c.t), B = k => (1 - u) ** 2 * c.from[k] + 2 * u * (1 - u) * c.mid[k] + u * u * c.to[k], x = B(0), y = B(1), z = B(2), p = c.G.position, dx = x - p.x, dz = z - p.z; if (Math.hypot(dx, dz) > .001) { const w = Math.atan2(dx, dz); c.a += Math.atan2(Math.sin(w - c.a), Math.cos(w - c.a)) * Math.min(1, dt * 9); } p.set(x, y, z); c.G.rotation.y = c.a; c.T.rotation.set(-.35 * Math.cos(c.t * 3.14), 0, 0); c.wh = (c.wh || 0) + dt * 17; wings(c, true, Math.sin(c.wh) * .85); if (c.t >= 1) { c.t = -1; c.at = c.to; p.set(...c.at); c.q = ts; } continue; }
      wings(c, false, 0); const k = ts * .55 + c.i * 1.9, turn = Math.floor(k), h = hash(turn, c.i, 541); c.look = c.look === undefined ? h : c.look + (h - c.look) * Math.min(1, dt * 10); c.G.rotation.y = c.a + (c.look - .5) * 1.5; // small quick turns, as birds do
      const ground = c.spot < 0, peck = ground && hash(turn, c.i, 542) > .5 ? Math.max(0, Math.sin((k - turn) * 12.57)) * .85 : 0; c.T.rotation.set(peck - (ground ? .05 : .28), 0, 0); c.T.position.y = ground ? 0 : .05;
    }
  }

  /* ---------- the stag's shadow: an ordinary one, on the grass ---------- */
  const LAMP = V(3.4, 8.6, -4.6), REACH = 17, shRT = new THREE.WebGLRenderTarget(512, 512, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), shCam = new THREE.PerspectiveCamera(34, 1, 1, 30), shS = new THREE.Scene(), shM = new THREE.Matrix4(), white = new THREE.Color(1, 1, 1), was = new THREE.Color(); let shO = null;
  shCam.position.copy(LAMP); shCam.lookAt(0, .7, .2); shCam.updateMatrixWorld(); shM.multiplyMatrices(shCam.projectionMatrix, shCam.matrixWorldInverse);
  if (ST) { shO = new THREE.Mesh(ST.g, keepM(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { L: { value: V(LAMP.x, LAMP.y, LAMP.z) }, r: { value: REACH } }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying vec3 w;uniform vec3 L;uniform float r;void main(){float d=distance(w,L)/r*255.;gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);}' }))); shO.frustumCulled = false; shO.scale.copy(ST.G.scale); shO.position.copy(ST.G.position); shS.add(shO); }

  /* ---------- time ---------- */
  let t = 3, ts = 3, rate = 1, clock = 4, turnN = 0, hush = 0; const say = window.MENU_SONG, cross = (a, b, x) => a <= b ? a < x && x <= b : a < x || x <= b;
  function step(dt) {
    t += dt; const song = window.MENU_SONG ? window.MENU_SONG.time() : -1, was = clock; clock = song >= 0 ? song % TURN : (clock + dt) % TURN;
    if (Math.abs(clock - was) < 1 || clock < was) { // not on the jump when the song starts
      if (cross(was, clock, STILL[0])) hush = 1; if (cross(was, clock, STILL[0] + .75)) hear(1, turnN % 2 ? -1 : 1); if (cross(was, clock, STILL[1])) { hush = 0; leave(); crows.go(crows[2 + (turnN % 3)]); for (const c of crows) if (c.spot === -2) crows.go(c); turnN++; }
      if (turnN % 2 === 0 && cross(was, clock, 5.6)) { crows.go(crows[2 + (turnN / 2 % 3)]); if (song >= 0 && window.MENU_SONG.caw) window.MENU_SONG.caw(turnN); }
      CALM.forEach(([a, b], i) => { if (cross(was, clock, a)) hear(0, (turnN + i) % 2 ? 1 : -1); if (cross(was, clock, b)) { leave(); if (crows.length > 4) crows.go(crows[3 + ((turnN + i) % 4)]); } }); }
    else { hush = clock > STILL[0] && clock < STILL[1] ? 1 : 0; if (!hush) leave(); }
    rate += ((hush ? .03 : 1) - rate) * (1 - Math.exp(-dt * (hush ? 5 : 1.4))); const ds = dt * rate; ts += ds; time.value = ts;
    if (ST) stagStep(dt, ts); crowStep(crows.some(c => c.t >= 0) ? Math.max(ds, dt * .9) : ds, ts, t);
    for (let i = 0; i < nf; i++) { const f = fl[i], j = i * 3, b = Math.max(0, Math.sin(ts * f.q + f.p)) ** 1.5 * lerp(.34, 1, rate) * f.s; flP[j] = f.x + Math.sin(ts * .31 * f.q + f.p) * 1.1 + Math.sin(ts * .83 + f.p * 3) * .25; flP[j + 1] = H(f.x, f.z) + f.y + Math.sin(ts * .47 + f.p * 2) * .35; flP[j + 2] = f.z + Math.cos(ts * .27 * f.q + f.p * 2) * 1.1; for (let k = 0; k < 3; k++) flC[j + k] = f.c[k] * b; } flG.attributes.position.needsUpdate = flG.attributes.color.needsUpdate = true;
    for (const m of marks) { const b = (m.big ? .10 : .34) * (.72 + .28 * Math.sin(ts * .6 + m.p)) + (1 - rate) * (m.big ? .16 : .42); m.b = b; const a = m.tint.array; for (let i = 0; i < a.length; i += 3) { a[i] = m.hue[0] * b; a[i + 1] = m.hue[1] * b; a[i + 2] = m.hue[2] * b; } m.tint.needsUpdate = true; }
    for (const b of beams) b.u.k.value = b.k * (.8 + .2 * Math.sin(ts * .17 + b.p)); for (const s of mist) { const u = s.userData; s.position.set(u.x + Math.sin(ts * .07 + u.p) * 2.4, H(u.x, u.z) + u.y, u.z + Math.cos(ts * .05 + u.p) * 2); }
  }

  /* ---------- the picture ---------- */
  const KEEP = ['uTime', 'uFar', 'uGradeK', 'uShade', 'uShadeK'], VECS = ['uFogOut', 'uAmb', 'uSun', 'uDir', 'uShadeP'], keepL = U.uLP.value.map(() => [new THREE.Vector4(), new THREE.Vector3()]), keepV = VECS.map(k => U[k].value.clone()), keepS = new THREE.Matrix4(), kept = [];
  function draw(target, aspect, wide = innerWidth) {
    const a = calm ? .9 : t / TURN * 6.28319, out = 6.1 + Math.sin(t * .061) * .3, up = 4.05 + Math.sin(t * .047) * .25, tall = aspect < 1; cam.aspect = aspect; cam.fov = tall ? 64 : 57; cam.updateProjectionMatrix();
    { const p = cam.projectionMatrix; p.elements[8] = tall ? 0 : -Math.min(.36, 440 / wide); p.elements[9] = tall ? -.52 : -.09; cam.projectionMatrixInverse.copy(p).invert(); } // the stag stands to the right of the menu, above the words of the song
    cam.position.set(Math.cos(a) * out, up, Math.sin(a) * out); cam.lookAt(0, 1.45, 0); cam.updateMatrixWorld(); sky.position.copy(cam.position);
    KEEP.forEach((k, i) => { kept[i] = U[k].value; }); VECS.forEach((k, i) => keepV[i].copy(U[k].value)); U.uLP.value.forEach((v, i) => { keepL[i][0].copy(v); keepL[i][1].copy(U.uLC.value[i]); }); keepS.copy(U.uShadeM.value);
    const back = a + Math.PI, near = x => Math.max(0, Math.cos(back - x)) ** 1.6, w = [near(.4) + .12, near(2.5), near(4.6)], sum = w[0] + w[1] + w[2], air = [0, 1, 2].map(k => (LOOK.air[0][k] * w[0] + LOOK.air[1][k] * w[1] + LOOK.air[2][k] * w[2]) / sum);
    U.uTime.value = ts; U.uFar.value = LOOK.far; U.uGradeK.value = 0; U.uFogOut.value.set(...air); skyU.air.value.set(...air); U.uAmb.value.set(...LOOK.amb); U.uSun.value.set(...LOOK.sun); U.uDir.value.copy(LAMP).normalize(); mistM.color.setRGB(...air.map(v => Math.min(1, v * 1.7 + .02)));
    const L = (i, x, y, z, r, c, g) => { U.uLP.value[i].set(x, y, z, r); U.uLC.value[i].set(c[0] * g, c[1] * g, c[2] * g); }, ba = back + .5;
    L(0, LAMP.x * .55, 5.6, LAMP.z * .55, 11, [.62, 1, .74], 1.5); L(1, Math.cos(ba) * 4.6, 3.4, Math.sin(ba) * 4.6, 7.5, [.5, .8, 1], 3.2); L(2, Math.cos(4.6) * 15, 3, Math.sin(4.6) * 15, 15, [1, .74, .25], 1.7); L(3, 0, .5, 1.6, 5.5, [.2, 1, .5], .22 + (1 - rate) * .3);
    const near5 = marks.filter(m => !m.big); L(4, Math.cos(a - .5) * 4, 3.6, Math.sin(a - .5) * 4, 7, [.62, .85, .8], .85); for (let i = 5; i < NL; i++) { const m = near5[(i - 5) * 7 / 4 | 0]; if (m) L(i, m.x, m.y, m.z, 4.6, m.hue, m.b * 1.5); else L(i, 0, -99, 0, 1, [0, 0, 0], 0); }
    if (shO) { const al = renderer.getClearAlpha(); renderer.getClearColor(was); renderer.setRenderTarget(shRT); renderer.setClearColor(white, 1); renderer.clear(); renderer.render(shS, shCam); renderer.setClearColor(was, al); U.uShade.value = shRT.texture; U.uShadeM.value.copy(shM); U.uShadeP.value.set(LAMP.x, LAMP.y, LAMP.z, REACH); U.uShadeK.value = 1; } else U.uShadeK.value = 0;
    renderer.setRenderTarget(target); renderer.clear(); renderer.render(S, cam); renderer.setRenderTarget(null);
    KEEP.forEach((k, i) => { U[k].value = kept[i]; }); VECS.forEach((k, i) => U[k].value.copy(keepV[i])); U.uLP.value.forEach((v, i) => { v.copy(keepL[i][0]); U.uLC.value[i].copy(keepL[i][1]); }); U.uShadeM.value.copy(keepS);
  }
  function drop() { const g = new Set(); S.traverse(o => { if (o.geometry) g.add(o.geometry); if (o.isInstancedMesh) o.dispose(); }); g.forEach(q => q.dispose()); own.forEach(m => m.dispose()); grassT.dispose(); lum.dispose(); shRT.dispose(); S.clear(); }
  step(.016);
  return { step, draw, drop, state: () => ({ t, ts, rate, clock, mode: ST && ST.mode, yaw: ST && ST.yaw }), set: (c, a) => { clock = c; if (a !== undefined) t = a; }, stag: ST, crows, scene: S, cam };
}
