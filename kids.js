// kids.js: the small ones with the big skulls, in level 1. They peek out from behind trees, run past, creep up from behind, cry until you come, run circles round you, and are gone again.
// First the figure (makeKid: model, bones, steps), then what they do (makeKids). Each player's browser plays its own pranks and tells the other one where the figures are, so both see and hear the same.
const KID_PX = .00128, KID_BONES = (() => { // where the joints are at rest, in metres. The numbers are points of the model sheet, its floor at 955
  const B = {}, put = (k, par, x, y, z = 0) => { B[k] = { par, p: [x * KID_PX, (955 - y) * KID_PX, z * KID_PX] }; };
  put('pelvis', null, 0, 563); put('spine', 'pelvis', 0, 480); put('chest', 'spine', 0, 392); put('neck', 'chest', 0, 352); put('head', 'neck', 0, 314);
  for (const [n, s] of [['R', -1], ['L', 1]]) { put('up' + n, 'chest', s * 55, 398, -4); put('lo' + n, 'up' + n, s * 94, 476, -8); put('hand' + n, 'lo' + n, s * 126, 557, 6); put('hip' + n, 'pelvis', s * 34, 595); put('knee' + n, 'hip' + n, s * 42, 718, 6); put('ank' + n, 'knee' + n, s * 48, 905, -2); put('toe' + n, 'ank' + n, s * 56, 940, 46); }
  put('gF', 'pelvis', 0, 560, 14); put('gB', 'pelvis', 0, 560, -24); put('gL', 'pelvis', 18, 560); put('gR', 'pelvis', -18, 560); return B;
})(), KID_NAMES = Object.keys(KID_BONES);

/* ---------- the picture: one of 256 by 256, bone, cloth, sockets, teeth and three looks of the eyes ---------- */
const KID_TEX = makeTexKid();
function makeTexKid() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), im = g.createImageData(256, 256), R = (x, y, s) => hash(x, y, s);
  const blot = (x, y, s, k) => noise(x / k, y / k, s) * .6 + noise(x / k * 2.3, y / k * 2.3, s + 1) * .4;
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    let p; const X = x >> 1, Y = y >> 1, grain = .9 + R(X, Y, 701) * .2;
    if (y < 128 && x < 128) { const m = blot(X, Y, 710, 9), d = blot(X, Y, 720, 4); p = mixc([150, 126, 101], [186, 164, 136], m); if (d > .62) p = mixc(p, [122, 92, 72], (d - .62) * 2.2); p = scl(p, grain); }
    else if (y < 128) { const m = blot(X, Y, 730, 10), d = blot(X, Y, 740, 6), e = blot(X, Y, 750, 5); p = mixc([104, 116, 142], [138, 152, 178], m); if (d > .56) p = mixc(p, [112, 122, 170], (d - .56) * 2.4); if (e > .58) p = mixc(p, [150, 122, 104], (e - .58) * 2.3); p = scl(p, grain); }
    else p = [28, 21, 18];
    const i = (y * 256 + x) * 4; im.data.set([p[0], p[1], p[2], 255], i);
  }
  g.putImageData(im, 0, 0);
  // teeth: 64 by 32 at (64,128); the row reads from the middle of the mouth outwards
  for (let x = 0; x < 64; x++) for (let y = 0; y < 32; y++) { const t = x % 13, gap = t < 2, mid = y > 13 && y < 17, v = .86 + R(x >> 1, y >> 1, 760) * .2 - (y > 26 || y < 3 ? .12 : 0); const q = gap && y > 3 && y < 29 ? [66, 47, 36] : mid ? [82, 60, 47] : scl([190, 169, 140], v); g.fillStyle = `rgb(${q.map(v => v | 0)})`; g.fillRect(64 + x, 128 + y, 1, 1); }
  // eyes: 48 by 48 each at y 200. 0 tired, 1 shut, 2 wide open. The nose is on the left side
  for (let f = 0; f < 3; f++) { const ox = f * 48; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    const u = (x - 23.5) / 23.5, v = (y - 23.5) / 23.5, r = Math.hypot(u, v), ir = f === 2 ? .40 : .46, ix = -.04, iy = f === 2 ? -.02 : .06, q = Math.hypot(u - ix, v - iy); let p = scl([176, 170, 158], (1.02 - .5 * r * r) * (.84 + .2 * (v * .5 + .5)) * (f === 2 ? 1.12 : .95));
    if (q < ir) p = q > ir * .84 ? [58, 63, 70] : q < ir * (f === 2 ? .30 : .44) ? [14, 13, 15] : mixc([134, 146, 160], [88, 100, 116], clamp(.5 - (v - iy) / ir * .5)); if (Math.hypot(u - ix + .14, v - iy + .16) < .045) p = [214, 218, 222];
    const lid = f === 0 ? -.22 + u * .20 : f === 1 ? .42 : -.86, low = f === 0 ? .66 : f === 1 ? .42 : .92; if (v < lid) p = scl([104, 84, 70], (lid - v < .13 ? .52 : .82) + v * .16); else if (v < lid + .16 && f !== 1) p = scl(p, .55); if (v > low) p = scl([98, 78, 66], v - low < .1 ? .55 : .8);
    if (r > .98) p = [30, 22, 19]; g.fillStyle = `rgb(${p.map(v => clamp(v, 0, 255) | 0)})`; g.fillRect(ox + x, 200 + y, 1, 1); } }
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.flipY = false; return t; // stays as it is painted, in both looks: the small squares belong to it
}

/* ---------- the model ---------- */
const KID_GEO = (() => {
  const G = { p: [], n: [], u: [], t: [], bi: [], bw: [], e: [] }, id = k => KID_NAMES.indexOf(k), count = {}; let part = '';
  // P: points in sheet units. W: bone weights, one for all or one each. o.in: a point inside the body (the face looks away from it), o.to: a point it looks at. o.uv: [region, x, y of the middle] or a list
  function face(P, W, o = {}) {
    const each = typeof W === 'function' ? P.map(W) : P.map((_, i) => Array.isArray(W[0]) && Array.isArray(W[0][0]) ? W[i] : W);
    for (let i = 2; i < P.length; i++) { let T = [0, i - 1, i], [a, b, c] = T.map(k => P[k]), n = unit(cross(sub(b, a), sub(c, a))); const m = [0, 1, 2].map(k => (a[k] + b[k] + c[k]) / 3), way = o.to ? sub(o.to, m) : sub(m, o.in || [0, m[1], 0]); if (n[0] * way[0] + n[1] * way[1] + n[2] * way[2] < 0) { T = [0, i, i - 1]; n = n.map(v => -v); } count[part] = (count[part] || 0) + 1;
      for (const k of T) { const q = P[k], w = each[k]; G.p.push(q[0] * KID_PX, q[1] * KID_PX, q[2] * KID_PX); G.n.push(...n); G.bi.push(...[0, 1, 2, 3].map(j => w[j] ? id(w[j][0]) : 0)); G.bw.push(...[0, 1, 2, 3].map(j => w[j] ? w[j][1] : 0)); G.e.push(o.eye ? 1 : 0);
        const s = (typeof o.k === 'function' ? o.k(q) : Array.isArray(o.k) ? o.k[k] : o.k ?? 1) * .66; G.t.push(s, s, s);
        if (Array.isArray(o.uv) && Array.isArray(o.uv[0])) G.u.push(o.uv[k][0] / 256, o.uv[k][1] / 256); else { const [r, cx, cy] = o.uv || ['bone', 0, 200], A = Math.abs(n[0]), C = Math.abs(n[2]), B = Math.abs(n[1]), h = A > C && A > B ? q[2] : q[0], v = B > A && B > C ? q[2] : q[1], z = r === 'cloth' ? .2 : .32, f = v => clamp(v, -61, 61); G.u.push(((r === 'cloth' ? 192 : 64) + f((h - cx) * z)) / 256, (64 - f((v - cy) * z)) / 256); } } }
  }
  const Y = y => 955 - y, V = (x, y, z) => [x, Y(y), z];
  // rings of points one above the other: { c, rx, rz, w, k }
  function loft(L, n, o = {}) { const at = (r, i) => { const a = (i + (o.turn || 0)) / n * 6.28319, m = r.f ? r.f(i, a) : 1; return [r.c[0] + Math.sin(a) * r.rx * m, r.c[1] + (r.y ? r.y(i, a) : 0), r.c[2] + Math.cos(a) * r.rz * m]; }; for (let j = 1; j < L.length; j++) for (let i = 0; i < n; i++) { const a = L[j - 1], b = L[j], mid = [0, 1, 2].map(k => (a.c[k] + b.c[k]) / 2), wa = q => a.w(q), wb = q => b.w(q), Q = [at(a, i), at(a, i + 1), at(b, i + 1), at(b, i)], sh = o.fold ? (i % 2 ? .86 : 1.03) : 1; face(Q, [wa(Q[0]), wa(Q[1]), wb(Q[2]), wb(Q[3])], { in: mid, uv: o.uv, k: [a.k ?? 1, a.k ?? 1, b.k ?? 1, b.k ?? 1].map(v => v * sh) }); }
    for (const e of o.caps || []) { const r = L.at(e), other = L.at(e ? -2 : 1); face(Array.from({ length: n }, (_, i) => at(r, i)), q => r.w(q), { in: other.c, uv: o.uv, k: r.k ?? 1 }); } }
  const only = (...a) => () => a.map((b, i) => i % 2 ? null : [b, a[i + 1]]).filter(Boolean), H = [['head', 1]];

  part = 'skull'; const low = q => clamp(.62 + (q[1] - Y(300)) / 190 * .5, .6, 1.04);
  for (const s of [-1, 1]) {
    const Q = { c1: [0, 126, 80], c0: [0, 97, 26], c2: [0, 80, -42], c3: [0, 118, -100], c4: [0, 188, -130], c5: [0, 262, -102], c6: [0, 297, -50], g: [0, 180, 92], n0: [0, 226, 92], n2: [0, 264, 104], u: [0, 280, 105], d: [0, 306, 99], e: [0, 304, 34], t1: [66, 104, 30], t2: [80, 107, -44], t3: [60, 130, -102], w1: [122, 184, 12], w2: [121, 186, -54], w3: [82, 192, -114], l1: [101, 264, 18], l2: [97, 266, -50], l3: [56, 264, -94], b0: [48, 122, 70], b1: [20, 188, 89], b2: [54, 160, 83], b3: [100, 178, 48], e3: [99, 226, 46], e2: [62, 246, 73], e1: [23, 228, 89], k2: [48, 263, 82], m1: [44, 280, 91], m2: [39, 306, 85], m3: [46, 298, 26] }, q = k => V(Q[k][0] * s, Q[k][1], Q[k][2]);
    const F = (ks, o) => face(ks.split(' ').map(q), H, { in: V(0, 205, -20), k: low, uv: ['bone', 0, Y(195)], ...o });
    for (const f of ['c0 t1 t2 c2', 'c2 t2 t3 c3', 'c3 t3 w3 c4', 't2 w2 w3 t3', 't1 w1 w2 t2', 'c4 w3 l3 c5', 'w3 w2 l2 l3', 'w2 w1 l1 l2', 'c5 l3 l2 c6', 'c1 b0 t1 c0', 'b0 b3 w1 t1', 'c1 g b1', 'c1 b1 b2 b0', 'b0 b2 b3', 'b3 e3 w1', 'w1 e3 l1', 'e3 e2 k2 l1', 'g n0 e1 b1', 'e1 n0 n2 k2', 'e1 k2 e2', 'n2 u m1 k2', 'k2 m1 m3 l1']) F(f);
    for (const f of ['c6 l2 l1', 'd e m3 m2', 'e c6 l1 m3']) F(f, { k: .52, in: V(0, 200, 0) });
    face(['u', 'm1', 'm2', 'd'].map(q), H, { in: V(0, 290, 0), uv: [[65, 129], [104, 129], [104, 158], [65, 158]], k: 1 }); face(['m1', 'm3', 'm3', 'm2'].map(q).slice(0, 2).concat([q('m2')]), H, { in: V(0, 290, 40), uv: [[104, 129], [127, 142], [104, 158]], k: .8 });
    // the nose: two dark halves of a gap that is open at the bottom
    face([V(0, 229, 95), V(s * 17, 261, 101), V(s * 7, 263, 104.5), V(0, 250, 103.5)], H, { to: V(0, 250, 400), uv: ['dark'], k: .45, ...{ uv: [[10, 140], [20, 140], [20, 150], [10, 150]] } });
    // the socket, and the eye in it
    const ring = ['b1', 'b2', 'b3', 'e3', 'e2', 'e1'], mid = [60, 205, 38], inn = ring.map(k => { const a = Q[k]; return [mid[0] + (a[0] - mid[0]) * .8, mid[1] + (a[1] - mid[1]) * .8, 84 - (a[0] - 20) * .5 - 30]; }), dk = [[10, 170], [22, 170], [22, 182], [10, 182]], P3 = a => V(a[0] * s, a[1], a[2]);
    ring.forEach((k, i) => { const j = (i + 1) % 6; face([q(k), q(ring[j]), P3(inn[j]), P3(inn[i])], H, { to: V(60 * s, 205, 130), uv: dk, k: [2.6, 2.6, 1, 1] }); }); face(inn.map(P3), H, { to: V(60 * s, 205, 400), uv: inn.map(() => [12, 172]), k: .8 });
    const N = 9, cx = 60, cy = 208, r = 28, z = x => 84 - (x - 20) * .5 - 17, rim = Array.from({ length: N }, (_, i) => { const a = i / N * 6.28319; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z(cx + Math.cos(a) * r) - 7]; }), uvE = a => [24 + (a[0] - cx) / r * 23, 224 + (a[1] - cy) / r * 23], c = [cx, cy, z(cx) + 4];
    for (let i = 0; i < N; i++) { const L = [c, rim[i], rim[(i + 1) % N]]; face(L.map(P3), H, { to: V(60 * s, 205, 400), uv: L.map(uvE), k: 1.12, eye: 1 }); }
  }
  part = 'antlers'; const stick = (a, b, r0, r1, o) => { const d = unit(sub(b, a)), x = unit(cross(Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], d)), y = cross(d, x), P = (c, r, i) => [0, 1, 2].map(k => c[k] + (x[k] * Math.cos(i * 1.5708 + .6) + y[k] * Math.sin(i * 1.5708 + .6)) * r); for (let i = 0; i < 4; i++) face([P(a, r0, i), P(a, r0, i + 1), P(b, r1, i + 1), P(b, r1, i)], H, { in: [0, 1, 2].map(k => (a[k] + b[k]) / 2), uv: ['bone', b[0], b[1]], ...o }); face([0, 1, 2, 3].map(i => P(b, r1, i)), H, { in: a, uv: ['bone', b[0], b[1]], ...o }); };
  for (const s of [-1, 1]) { const f = V(s * 69, 70, -2); stick(V(s * 50, 116, -8), f, 12, 9, { k: .84 }); stick(f, V(s * 107, 58, 12), 9, 6.5, { k: .95 }); stick(f, V(s * 56, 40, -14), 9, 6.5, { k: .95 }); }

  part = 'gown'; const c = ['cloth', 0, Y(590)], hem = (i, a) => -(hash(i, 4, 771) - .5) * 26, pl = k => i => 1 + (i % 2 ? -k : k), dir = (rest, k) => q => { const l = Math.hypot(q[0], q[2] + 10) || 1, z = (q[2] + 10) / l, x = q[0] / l; return [...(rest ? [rest] : []), [z > 0 ? 'gF' : 'gB', z * z * k], [x > 0 ? 'gL' : 'gR', x * x * k]]; };
  loft([{ c: V(0, 343, -4), rx: 34, rz: 27, w: only('chest', .6, 'neck', .4), k: .92 }, { c: V(0, 365, -5), rx: 41, rz: 34, w: only('chest', 1), k: .74 }, { c: V(0, 379, -6), rx: 63, rz: 42, w: only('chest', 1) }, { c: V(0, 420, -7), rx: 57, rz: 49, w: only('chest', 1), k: .86 }], 10, { uv: c, caps: [0] });
  loft([{ c: V(0, 420, -7), rx: 55, rz: 48, w: only('chest', 1), k: .58 }, { c: V(0, 520, -8), rx: 73, rz: 69, f: pl(.03), w: only('chest', .3, 'spine', .7), k: .86 }, { c: V(0, 655, -10), rx: 103, rz: 99, f: pl(.035), w: dir(['pelvis', .22], .78), k: .95 }, { c: V(0, 813, -13), rx: 141, rz: 131, f: pl(.03), y: hem, w: dir(null, 1), k: .82 }], 14, { uv: c, fold: 1 });
  for (const [n, s] of [['R', -1], ['L', 1]]) loft([{ c: V(s * 52, 388, -6), rx: 22, rz: 30, w: only('up' + n, .5, 'chest', .5), k: .98 }, { c: V(s * 92, 476, -8), rx: 34, rz: 36, w: only('up' + n, .5, 'lo' + n, .5), k: .9 }, { c: V(s * 119, 572, -4), rx: 44, rz: 42, y: (i, a) => Math.sin(a) * s * 18, w: only('lo' + n, 1), k: .74 }], 6, { uv: ['cloth', s * 90, Y(480)], turn: .5 });

  part = 'arms'; for (const [n, s] of [['R', -1], ['L', 1]]) { const lo = only('lo' + n, 1), ha = only('hand' + n, 1), uv = ['bone', s * 130, Y(600)];
    loft([{ c: V(s * 97, 484, -7), rx: 10, rz: 10, w: lo, k: .4 }, { c: V(s * 125, 553, 5), rx: 9, rz: 10, w: lo, k: .7 }], 4, { uv, turn: .5 }); loft([{ c: V(s * 126, 555, 6), rx: 10, rz: 11, w: ha, k: .74 }, { c: V(s * 134, 584, 8), rx: 13, rz: 23, w: ha }, { c: V(s * 135, 613, 9), rx: 11, rz: 24, w: ha, k: .92 }], 4, { uv, turn: .5, caps: [-1] });
    for (let i = 0; i < 4; i++) { const z = -8 + i * 11.6, l = [0, 7, 9, 2][i]; loft([{ c: V(s * 136, 610, z), rx: 8, rz: 6.4, w: ha, k: .8 }, { c: V(s * 135, 634 + l * .5, z + 1), rx: 7, rz: 5.8, w: ha }, { c: V(s * 128, 657 + l, z + 2), rx: 4.6, rz: 4.2, w: ha, k: .82 }], 3, { uv, turn: s > 0 ? .25 : -.25 }); }
    loft([{ c: V(s * 128, 580, 26), rx: 8, rz: 8, w: ha, k: .9 }, { c: V(s * 120, 622, 36), rx: 4.6, rz: 4.6, w: ha }], 3, { uv }); }

  part = 'legs'; for (const [n, s] of [['R', -1], ['L', 1]]) { const kn = 'knee' + n, an = only('ank' + n, 1), to = only('toe' + n, 1), uv = ['bone', s * 48, Y(860)], tz = .2 * s, O = [s * 48, 0, -2], P = (x, y, z) => { const X = x * s, c = Math.cos(tz), d = Math.sin(tz); return [O[0] + X * c + z * d, Y(y), O[2] + z * c - X * d]; };
    loft([{ c: V(s * 34, 600, 0), rx: 13, rz: 13, w: only('hip' + n, 1), k: .4 }, { c: V(s * 42, 718, 6), rx: 15, rz: 16, w: only('hip' + n, .5, kn, .5), k: .42 }, { c: V(s * 46, 812, 0), rx: 17, rz: 18, w: only(kn, 1), k: .5 }, { c: V(s * 48, 903, -2), rx: 14, rz: 16, w: only(kn, .6, 'ank' + n, .4), k: .95 }], 5, { uv });
    // the foot: x outwards, z forwards, from the ankle
    const A = [P(-15, 896, -16), P(15, 896, -16), P(16, 900, 14), P(-15, 900, 14)], S = [P(-18, 954, -34), P(18, 954, -34), P(27, 954, 40), P(-22, 954, 40)], M = [P(-22, 934, 40), P(27, 936, 40)], i = P(0, 930, 2), o = { in: i, uv }, oo = { ...o, k: .78 };
    face([A[0], A[1], S[1], S[0]], an, oo); face([A[3], A[2], M[1], M[0]], an, o); face([A[1], A[2], M[1], S[2], S[1]], an, oo); face([A[0], A[3], M[0], S[3], S[0]], an, oo);
    for (let t = 0; t < 4; t++) { const x0 = -22 + t * 12.4, x1 = x0 + 10.6, L = [84, 82, 77, 70][t], b = 933 + t * .8, Q = [P(x0, b, 39), P(x1, b, 39), P(x1, 941, L), P(x0, 941, L), P(x0, 954, L), P(x1, 954, L), P(x1, 954, 39), P(x0, 954, 39)], c = { in: P((x0 + x1) / 2, 947, 55), uv }; face([Q[0], Q[1], Q[2], Q[3]], to, c); face([Q[3], Q[2], Q[5], Q[4]], to, { ...c, k: .85 }); face([Q[1], Q[6], Q[5], Q[2]], to, { ...c, k: .5 }); face([Q[0], Q[3], Q[4], Q[7]], to, { ...c, k: .5 }); } }
  part = 'neck'; loft([{ c: V(0, 356, -2), rx: 16, rz: 17, w: only('neck', 1), k: .55 }, { c: V(0, 330, 0), rx: 19, rz: 20, w: only('neck', 1), k: .8 }, { c: V(0, 298, 0), rx: 17, rz: 18, w: only('neck', .3, 'head', .7), k: .5 }], 5, {});
  const g = new THREE.BufferGeometry(), N = G.e.length, A = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); A('position', G.p, 3); A('normal', G.n, 3); A('uv', G.u, 2); A('tint', G.t, 3); A('sky', new Float32Array(N).fill(1), 1); A('bi', G.bi, 4); A('bw', G.bw, 4); A('aEye', G.e, 1); g.count = count; return g;
})();
const KID_VS = VS.replace('void main(){', `attribute vec4 bi,bw; attribute float aEye; uniform mat4 uB[${KID_NAMES.length}]; uniform float uEye;\nvoid main(){`).replace('vec4 p=vec4(position,1.); vec3 n=normal;', 'mat4 sk=uB[int(bi.x+.5)]*bw.x+uB[int(bi.y+.5)]*bw.y+uB[int(bi.z+.5)]*bw.z+uB[int(bi.w+.5)]*bw.w; vec4 p=sk*vec4(position,1.); vec3 n=normalize(mat3(sk)*normal);').replace('vT=uv+vec2(0.,uTime*uFlow);', 'vT=uv+vec2(aEye*uEye*.1875,0.);');

/* ---------- bones, legs and steps ---------- */
// S.x, S.z, S.yaw: where the body is and looks; move them, and the feet follow by themselves: one foot is always lifted and put down again, and while it is down it stays on its spot.
function makeKid(C, tall = 1) {
  const m = mat(KID_TEX, { raw: 1, double: 1 }); m.vertexShader = KID_VS; const N = KID_NAMES.length, Bm = Array.from({ length: N }, () => new THREE.Matrix4()); m.uniforms.uB = { value: Bm }; m.uniforms.uEye = { value: 0 };
  const G = new THREE.Group(), me = new THREE.Mesh(KID_GEO, m); me.frustumCulled = false; G.add(me); G.visible = false; G.scale.setScalar(tall);
  const v3 = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c), qn = () => new THREE.Quaternion(), E = new THREE.Euler(), rest = {}, pos = {}, rot = {}; for (const k of KID_NAMES) { rest[k] = v3(...KID_BONES[k].p); pos[k] = rest[k].clone(); rot[k] = qn(); }
  const off = (a, b) => rest[b].clone().sub(rest[a]), len = (a, b) => rest[a].distanceTo(rest[b]), q1 = qn(), q2 = qn(), a1 = v3(), a2 = v3(), a3 = v3(), a4 = v3(), OFF = {}; for (const k of KID_NAMES) if (KID_BONES[k].par) OFF[k] = off(KID_BONES[k].par, k);
  const child = (k, q) => { const p = KID_BONES[k].par; pos[k].copy(OFF[k]).applyQuaternion(rot[p]).add(pos[p]); rot[k].copy(rot[p]); if (q) rot[k].multiply(q); }, eul = (q, x, y, z, o = 'YXZ') => q.setFromEuler(E.set(x, y, z, o));
  // Two bones that reach for a point. up, lo, end: their names. pole: the side to which the joint in the middle bends. Answers how far the end is from the point.
  function reach(up, lo, end, to, pole) {
    const A = pos[up], l1 = OFF[lo].length(), l2 = OFF[end].length(), d = a1.copy(to).sub(A), L = clamp(d.length(), Math.abs(l1 - l2) + .004, (l1 + l2) * .9995); d.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = a2.copy(pole).addScaledVector(d, -pole.dot(d)); if (p.lengthSq() < 1e-6) p.set(0, 0, 1); p.normalize();
    const mid = pos[lo].copy(A).addScaledVector(d, x).addScaledVector(p, h); pos[end].copy(A).addScaledVector(d, L); const par = rot[KID_BONES[up].par];
    const aim = (k, off, from, dir) => { a3.copy(off).applyQuaternion(from).normalize(); rot[k].setFromUnitVectors(a3, dir).multiply(from); }; aim(up, OFF[lo], par, a4.copy(mid).sub(A).normalize()); aim(lo, OFF[end], rot[up], a4.copy(pos[end]).sub(mid).normalize()); return pos[end].distanceTo(to);
  }
  const S = { G, m, tall, x: 0, z: 0, y: 0, yaw: 0, v: 0, arms: 'hang', look: null, bow: 0, tilt: 0, eye: 0, shake: 0, lean: 0, wild: 0, crouch: 0, onStep: null, err: 0, steps: 0, bones: pos, rot, feet: null };
  const side = [-1, 1], n2 = ['R', 'L'], HALF = .062 * tall, feet = S.feet = side.map(s => ({ s, x: 0, z: 0, y: 0, yaw: 0, up: false, t: 0, d: 1, lift: 0, fx: 0, fz: 0, fy: 0, tx: 0, tz: 0, pitch: 0, bend: 0 })), H = { yaw: 0, pitch: 0, tilt: 0, vy: 0, vp: 0, vt: 0, ty: 0, tp: 0, tt: 0, next: 0 }, arm = side.map(s => ({ p: v3(s * .16, .5, .01), d: v3(0, -1, 0) })), gown = { x: 0, z: 0, vx: 0, vz: 0, front: 0, back: 0, r: 0, l: 0 }; let last = 0, ox = 0, oz = 0, oy = 0, vx = 0, vz = 0, drop = 0, phase = 0, blink = 2, mood = 1, whim = 1, shrug = 0;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), home = (f, x, z, yaw) => [x + Math.cos(yaw) * HALF * f.s, z - Math.sin(yaw) * HALF * f.s];
  S.place = (x, z, yaw) => { S.x = ox = x; S.z = oz = z; S.yaw = oy = yaw; S.v = vx = vz = 0; for (const f of feet) { [f.x, f.z] = home(f, x, z, yaw); f.y = C.ground(f.x, f.z); f.yaw = yaw; f.up = false; f.lift = f.pitch = f.bend = 0; } S.y = (feet[0].y + feet[1].y) / 2; H.yaw = H.pitch = H.tilt = H.vy = H.vp = H.vt = 0; drop = 0; gown.x = gown.z = gown.vx = gown.vz = 0; S.step(1e-4, 0); };
  const under = (x, z) => clamp(C.ground(x, z), S.y - .26 * tall, S.y + .26 * tall); // a foot never goes further up or down than a leg can
  function walk(dt) {
    const k = 1 / Math.max(dt, 1e-4); if (dt > 1e-3) { const e = 1 - Math.exp(-dt * 16); vx += ((S.x - ox) * k - vx) * e; vz += ((S.z - oz) * k - vz) * e; } const spin = wrap(S.yaw - oy) * k; ox = S.x; oz = S.z; oy = S.yaw; const sp = Math.hypot(vx, vz), run = clamp((sp - 1.1) / 1.4), reachL = lerp(.10, .21, run) * tall; S.v = sp; S.run = run;
    for (const f of feet) if (f.up) { // in the air: the place where it will come down is corrected all the way
      f.t += dt / f.d; const left = Math.max(0, 1 - f.t) * f.d, ahead = clamp(sp > .08 ? reachL * whim / sp : 0, 0, .5), [hx, hz] = home(f, S.x + vx * (left + ahead), S.z + vz * (left + ahead), S.yaw + clamp(spin * .12, -.5, .5)); f.tx = hx; f.tz = hz; const e = smooth(Math.min(1, f.t)); f.x = lerp(f.fx, f.tx, e); f.z = lerp(f.fz, f.tz, e); f.lift = Math.sin(Math.min(1, f.t) * Math.PI) * lerp(.045, .13, run) * tall * f.h; f.yaw = f.y0 + wrap(S.yaw + f.s * .04 - f.y0) * e; f.pitch = lerp(f.p0, -.12 - run * .2, Math.min(1, f.t * 1.25)) * (f.t < .85 ? 1 : (1 - f.t) / .15); f.bend *= 1 - Math.min(1, dt * 14); f.y = lerp(f.fy, under(f.tx, f.tz), e);
      if (f.t >= 1) { f.up = false; f.lift = f.pitch = f.bend = 0; f.y = under(f.x, f.z); S.steps++; if (S.onStep) S.onStep(f, sp); }
    }
    // which one is lifted next: the one that lies furthest from where it belongs
    let best = null, bd = 0; for (const f of feet) if (!f.up) { const [hx, hz] = home(f, S.x, S.z, S.yaw), ex = f.x - hx, ez = f.z - hz, e = Math.hypot(ex, ez), back = sp > .08 ? -(ex * vx + ez * vz) / sp : 0, turned = Math.abs(wrap(S.yaw + f.s * .04 - f.yaw)); f.back = back; const need = sp > .15 ? Math.max(back / (reachL * whim * .92), Math.sqrt(Math.max(0, e * e - back * back)) / (.09 * tall), turned / .5) : Math.max(e / (.035 * tall), turned / .24) - (f.s === last ? .25 : 0); if (need > bd) { bd = need; best = f; } }
    const other = best && feet[best.s < 0 ? 1 : 0]; if (best && bd > 1 && (!other.up || run > .3 && other.t > .55 || best.back > .27 * tall)) { const f = best; f.up = true; f.t = 0; f.fx = f.x; f.fz = f.z; f.fy = f.y; f.y0 = f.yaw; f.p0 = f.pitch; whim = lerp(.72 + Math.random() * .5, .92 + Math.random() * .16, run); f.d = lerp(.24 + Math.random() * .12, clamp(.42 / Math.max(sp, .1), .085, .15), run); f.h = .75 + Math.random() * .5; last = f.s; }
    for (const f of feet) if (!f.up) { const b = clamp(((f.back || 0) / tall - .03) / .2); f.pitch += (b * .95 - f.pitch) * Math.min(1, dt * 30); f.bend = f.pitch; } // the heel comes off first, the toes stay down
    const [a, b] = feet, w0 = a.up ? .25 : 1, w1 = b.up ? .25 : 1; S.y += ((a.y * w0 + b.y * w1) / (w0 + w1) - S.y) * (1 - Math.exp(-dt * (6 + sp * 5)));
  }
  const spring = (x, v, to, k, d, dt) => { v += ((to - x) * k - v * d) * dt; return [x + v * dt, v]; };
  S.step = (dt, T) => {
    walk(dt); const c = Math.cos(S.yaw), s = Math.sin(S.yaw), loc = (o, x, y, z) => { const X = (x - S.x) / tall, Z = (z - S.z) / tall; return o.set(X * c - Z * s, (y - S.y) / tall, X * s + Z * c); }, run = S.run, sp = S.v, sub = Math.max(1, Math.ceil(dt / .012)), h = dt / sub;
    // the head: it looks first, in small quick jerks, and rests in between
    if ((H.next -= dt) < 0) { H.next = S.run > .4 ? .1 : .16 + Math.random() * .5; let ty = 0, tp = 0; if (S.look) { const dx = S.look[0] - S.x, dz = S.look[2] - S.z, d = Math.hypot(dx, dz) || .1; ty = clamp(wrap(Math.atan2(dx, dz) - S.yaw), -1.35, 1.35); tp = clamp(Math.atan2(S.y + .95 * tall - S.look[1], d), -.75, .5); } else { ty = (Math.random() - .5) * .7; tp = Math.random() * .15; } H.ty = ty; H.tp = tp; mood = .8 + Math.random() * .4; }
    const tt = S.tilt || (S.look && run < .2 ? Math.sin(T * .7 + tall * 40) * .12 : 0); for (let i = 0; i < sub; i++) { [H.yaw, H.vy] = spring(H.yaw, H.vy, H.ty, 150, 17, h); [H.pitch, H.vp] = spring(H.pitch, H.vp, H.tp + S.bow + run * .22, 120, 15, h); [H.tilt, H.vt] = spring(H.tilt, H.vt, tt + (S.wild ? Math.sin(T * 13 + tall * 9) * .3 * S.wild : 0), S.tilt ? 60 : 90, S.tilt ? 8.5 : 13, h); }
    phase = 0; { const f = feet[0].up ? feet[0] : feet[1].up ? feet[1] : null; if (f) phase = f.s * Math.sin(Math.min(1, f.t) * Math.PI); }
    // hips: over the feet, and never further from them than the legs can reach
    const A = feet.map((f, i) => { const o = v3(), n = n2[i], an = rest['ank' + n], tz = rest['toe' + n].z - an.z, ty = an.y - rest['toe' + n].y, yw = f.yaw - S.yaw, co = Math.cos(f.pitch), si = Math.sin(f.pitch); loc(o, f.x, f.y + f.lift, f.z); const zb = tz, back = zb - (zb * co - ty * si) , upw = zb * si + ty * co - ty; o.y += an.y + (f.pitch > 0 ? upw : 0); const m = f.pitch > 0 ? back : 0; o.x += Math.sin(yw) * m; o.z += Math.cos(yw) * m; return o; });
    const lean = S.lean + run * .30 + clamp(sp, 0, 1) * .05, mx = (A[0].x + A[1].x) / 2, mz = (A[0].z + A[1].z) / 2, still = 1 - clamp(sp / .5); pos.pelvis.copy(rest.pelvis); pos.pelvis.x += clamp(mx, -.05, .05) * still * .8 + phase * -.018 * (1 - run * .5); pos.pelvis.z += clamp(mz, -.06, .06) * still * .8 - lean * .05; pos.pelvis.y += -.014 - S.crouch * .1 + run * .02 * Math.abs(phase) + Math.sin(T * 2.1) * .0025; eul(rot.pelvis, lean * .35, phase * .16 * (.4 + run), phase * -.05);
    let need = 0; feet.forEach((f, i) => { const n = n2[i], hp = a1.copy(OFF['hip' + n]).applyQuaternion(rot.pelvis).add(pos.pelvis), R = (OFF['knee' + n].length() + OFF['ank' + n].length()) * .992, d2 = (hp.x - A[i].x) ** 2 + (hp.z - A[i].z) ** 2, top = A[i].y + Math.sqrt(Math.max(.0004, R * R - d2)); need = Math.max(need, hp.y - top); }); drop = Math.max(need, drop + (need - drop) * (1 - Math.exp(-dt * 11))); pos.pelvis.y -= drop;
    const sob = S.shake ? Math.sin(T * 17) * .035 * S.shake * (Math.sin(T * 2.7) > -.3 ? 1 : .2) : 0; child('spine', eul(q1, lean * .4 + .05 + sob, phase * -.1 * run, phase * .05)); for (const n of n2) OFF['up' + n].set(rest['up' + n].x - rest.chest.x, rest['up' + n].y - rest.chest.y + shrug * .05, rest['up' + n].z - rest.chest.z + shrug * .035); shrug += ((S.arms === 'eyes' ? 1 : 0) - shrug) * Math.min(1, dt * 7); child('chest', eul(q1, lean * .3 + .06 + S.bow * .25, phase * -.16 * (.4 + run), (S.wild ? Math.sin(T * 11) * .10 * S.wild : 0)));
    eul(q2, H.pitch, H.yaw, H.tilt); child('neck'); rot.neck.copy(rot.chest).slerp(q2, .45); child('head'); rot.head.copy(rot.neck).slerp(q2, .94);
    // arms
    const e = 1 - Math.exp(-dt * (S.arms === 'boo' ? 22 : 9)); arm.forEach((r, i) => { const n = n2[i], s = side[i], P = a3.set(0, 0, 0), D = a4.set(0, -1, 0), sh = a1.copy(OFF['up' + n]).applyQuaternion(rot.chest).add(pos.chest);
      if (S.arms === 'eyes') { P.set(s * .058, .012, .165).applyQuaternion(rot.head).add(pos.head); D.set(-s * .06, .97, -.2).applyQuaternion(rot.head); } else if (S.arms === 'boo') { P.set(sh.x + s * .13, sh.y + .13 + Math.sin(T * 31 + i) * .008, sh.z + .11); D.set(s * .25, .8, .55); } else if (S.arms === 'wild') { const w = T * (12.6 + i * 1.7) + i * 2.1 + tall * 30; P.set(sh.x + s * (.12 + .05 * Math.sin(w * .7)), sh.y + .13 + .055 * Math.sin(w), sh.z + .06 * Math.cos(w)); D.set(s * .5 + Math.sin(w * 1.3) * .5, .85, Math.cos(w) * .4); } else if (S.arms === 'tree' && i === (S.hold > 0 ? 1 : 0)) { P.set(sh.x + s * .12, sh.y + .06, sh.z + .12); D.set(s * .1, .75, .5); }
      else { const sw = -phase * s * lerp(.05, .10, run); P.set(sh.x + s * (.085 + run * .03), sh.y - .185 + run * .02, sh.z + .03 + sw - run * .05 + lean * .08); D.set(-s * .05, -1, .1 + sw * 2); }
      r.p.lerp(P, e); r.d.lerp(D, e); const pole = a2.set(s * .55, S.arms === 'hang' ? -.1 : -.6, -.6).clone(); reach('up' + n, 'lo' + n, 'hand' + n, r.p, pole); a3.copy(OFF['hand' + n]).applyQuaternion(rot['lo' + n]).normalize(); rot['hand' + n].setFromUnitVectors(a3, a4.copy(r.d).normalize()).multiply(rot['lo' + n]); rot['hand' + n].slerp(rot['lo' + n], .12); });
    // legs
    S.err = 0; feet.forEach((f, i) => { const n = n2[i]; pos['hip' + n].copy(OFF['hip' + n]).applyQuaternion(rot.pelvis).add(pos.pelvis); rot['hip' + n].copy(rot.pelvis); const yw = f.yaw - S.yaw; S.err = Math.max(S.err, reach('hip' + n, 'knee' + n, 'ank' + n, A[i], a2.set(Math.sin(yw) + side[i] * .12, 0, Math.cos(yw)).clone())); eul(rot['ank' + n], f.pitch, yw, 0); pos['toe' + n].copy(OFF['toe' + n]).applyQuaternion(rot['ank' + n]).add(pos['ank' + n]); eul(q1, -f.bend, 0, 0); rot['toe' + n].copy(rot['ank' + n]).multiply(q1); });
    // the gown: the cloth lags behind, and the knees push it away
    const lvx = (vx * c - vz * s), lvz = (vx * s + vz * c); for (let i = 0; i < sub; i++) { [gown.z, gown.vz] = spring(gown.z, gown.vz, clamp(-lvz * .085, -.42, .3) + Math.sin(T * 1.3) * .012, 70, 9, h); [gown.x, gown.vx] = spring(gown.x, gown.vx, clamp(-lvx * .08, -.3, .3) + phase * .05, 70, 8, h); }
    let push = 0, kick = 0; for (const n of n2) for (const [q, w] of [[pos['knee' + n], 1], [a1.lerpVectors(pos['knee' + n], pos['ank' + n], .4), 1]]) { const gy = pos.pelvis.y + .004 - q.y; if (gy < -.03 || Math.hypot(gy, q.z) > .36) continue; push = Math.max(push, (Math.atan2(q.z + .05, Math.max(gy, .02)) - .40) * 1.25); kick = Math.max(kick, (Math.atan2(-q.z + .05, Math.max(gy, .02)) - .40) * 1.25); } push = Math.min(push, 1.25); kick = Math.min(kick, 1); { const to = Math.max(push, gown.z); gown.front += (to - gown.front) * Math.min(1, dt * (to > gown.front ? 60 : 16)); } gown.back += (Math.min(-kick, gown.z) - gown.back) * Math.min(1, dt * 14); eul(q1, -gown.front, 0, 0); child('gF', q1); eul(q1, -gown.back, 0, 0); child('gB', q1); const sx = clamp(Math.max(pos.kneeL.x - .06, 0) * 1.5, 0, .3), sr = clamp(Math.max(-pos.kneeR.x - .06, 0) * 1.5, 0, .3); eul(q1, 0, 0, Math.max(sx, gown.x)); child('gL', q1); eul(q1, 0, 0, Math.min(-sr, gown.x)); child('gR', q1);
    KID_NAMES.forEach((k, i) => { Bm[i].makeRotationFromQuaternion(rot[k]); a1.copy(rest[k]).applyQuaternion(rot[k]); Bm[i].setPosition(pos[k].x - a1.x, pos[k].y - a1.y, pos[k].z - a1.z); });
    if ((blink -= dt) < 0) blink = 2.2 + Math.random() * 3.5; m.uniforms.uEye.value = S.eye === 0 && blink < .13 ? 1 : S.eye; G.position.set(S.x, S.y + (S.hop || 0), S.z); G.rotation.y = S.yaw;
  };
  S.hop = 0; S.lids = v => { if (v !== undefined) m.uniforms.uEye.value = v; return m.uniforms.uEye.value; }; return S;
}

/* ---------- what they do ---------- */
// kids.mp3: where each voice begins and how long it is. Sources: README.md.
const KID_CUT = { laugh: [[.05, 2.5], [2.65, 1.651], [4.401, 1.667], [6.168, 1.105], [7.373, 1.029]], maniac: [[8.502, 3.794], [12.396, 3.826]], cry: [[16.322, 3.274], [19.696, 3.25], [23.046, 1.628], [24.774, 1.75]], boo: [[26.624, .938], [27.661, .804], [28.565, .64]], weird: [[29.305, 3.79], [33.195, 2.059], [35.354, 1.528], [36.982, 4], [41.082, 2.727]] };
const KID_SOUNDS = Object.keys(KID_CUT), KID_ARMS = ['hang', 'eyes', 'boo', 'wild', 'tree'], KID_TALL = [1, .87, 1.13], KID_PITCH = [1, 1.13, .9];

// C: P, cam, scene, snd, cell(x, z), floorAt, inside(), quiet(), mate(), guest(), say(message)
function makeKids(C) {
  const { P, cam, scene, snd } = C, R = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0], wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), far = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  let T = 0, play = false, act = null, name = '', gap = 26, count = 0, bag = ['peek', 'dash', 'cry', 'boo'], lastAct = '', sent = 0, buf = null, asked = false, warm = 3, why = '';

  /* ----- the ground they can use ----- */
  const solid = (x, z, y, r = .2) => { const q = C.cell(x, z); for (const b of q.b) if (b.y1 > y + .4 && b.y0 < y + 1.3 && x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return true; for (const c of q.p) if (c.y1 > y + .4 && c.y0 < y + 1.3 && (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + r) ** 2) return true; return Math.abs(x) > 70 || z > 88 || z < -37.4; };
  // the height of the ground there, or null if they cannot stand there coming from height y
  const stand = (x, z, y, r) => { if (solid(x, z, y, r)) return null; const f = C.floorAt(x, z, y); if (Math.abs(f - y) > .55) return null; for (const w of WATERS) if (x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1 && w.y > f - .02) return null; return f; };
  const ground = (x, z) => C.floorAt(x, z, groundH(x, z) + 1.2);

  /* ----- who can see them ----- */
  const V = new THREE.Vector3(), eyes = () => { const L = [{ x: cam.position.x, y: cam.position.y, z: cam.position.z, yaw: P.yaw, me: 1 }], m = C.mate(); if (m) L.push({ x: m.x, y: m.y + 1.62, z: m.z, yaw: m.yaw, pitch: m.pitch }); return L; };
  const clear = (e, x, y, z) => { const dx = x - e.x, dy = y - e.y, dz = z - e.z, d = Math.hypot(dx, dz), n = Math.ceil(d / .3); for (let i = 1; i < n; i++) { const t = i / n, X = e.x + dx * t, Y = e.y + dy * t, Z = e.z + dz * t; if (Y < groundH(X, Z) - .1) return false; const q = C.cell(X, Z); for (const c of q.p) if (Y < c.y1 && Y > c.y0 && (X - c.x) ** 2 + (Z - c.z) ** 2 < (c.r * .82) ** 2) return false; for (const b of q.b) if (!b.hid && X > b.x0 && X < b.x1 && Z > b.z0 && Z < b.z1 && Y > b.y0 && Y < b.y1) return false; } return true; };
  const inView = (e, x, y, z, more = 0) => { if (e.me) { V.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); if (V.z > .4) return false; const h = Math.tan(cam.fov * Math.PI / 360) * Math.max(.3, -V.z), m = .5 + more; return Math.abs(V.x) < h * cam.aspect + m && Math.abs(V.y) < h + m; } return Math.abs(wrap(Math.atan2(e.x - x, e.z - z) - e.yaw)) < 1.35 + more * .2; };
  function seen(x, y, z, tall = 1, more = 0) { cam.updateMatrixWorld(); for (const e of eyes()) { const d = Math.hypot(x - e.x, z - e.z); if (d > U.uFar.value * 1.02) continue; if (d > 1.2 && !inView(e, x, y + .6, z, more)) continue; const c = (z - e.z) / (d || 1), s = -(x - e.x) / (d || 1); for (const o of [0, -.26, .26]) for (const h of [.15, .6, 1.12]) if (clear(e, x + c * o, y + h * tall, z + s * o)) return true; } return false; }
  const near = (x, z) => { let b = 1e9; for (const e of eyes()) b = Math.min(b, far(e, x, z)); return b; };
  const facing = (x, z) => Math.abs(wrap(Math.atan2(P.x - x, P.z - z) - P.yaw)); // how far from the middle of the player's view

  /* ----- the figures ----- */
  const shadeM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { uFar: U.uFar }, vertexShader: 'varying vec2 v; varying float d; void main(){ v=position.xz/.475; vec4 p=modelViewMatrix*vec4(position,1.); d=length(p.xyz); gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform float uFar; varying vec2 v; varying float d; void main(){ float a=1.-length(v); if(a<.01) discard; gl_FragColor=vec4(0.,0.,0.,a*.72*max(0.,1.-d/uFar)); }' }), shadeG = new THREE.PlaneGeometry(.95, .95).rotateX(-Math.PI / 2), up = new THREE.Vector3(0, 1, 0);
  function figure(i) {
    const k = { i, on: false, v: 0, yaw: 0, to: null, sp: 0, slide: null, face: null, flee: 0, hid: 0, stuck: 0, turn: 1, turnT: 0, voice: null }, S = k.S = makeKid({ ground }, KID_TALL[i]); scene.add(S.G);
    k.shade = new THREE.Mesh(shadeG, shadeM); k.shade.visible = false; k.shade.renderOrder = 1; scene.add(k.shade);
    S.onStep = (f, sp) => { const e = ear(f.x, f.z), g = loud(e.d, 22) * clamp(.35 + sp * .3, 0, 1.25); if (g < .02) return; const s = surfaceAt(f.x, f.z); snd.clip(s === 'stone' ? 'stone' : s === 'mud' ? 'mud' : 'leaf', g * .2, .12, 1.32 * KID_PITCH[i], e.pan); };
    k.put = (x, z, yaw) => { S.y = ground(x, z); Object.assign(k, { yaw, v: 0, to: null, slide: null, face: null, flee: 0, hid: 0, stuck: 0, leap: 0, was: 'hang', alone: false }); rest(k); S.place(x, z, yaw); k.on = true; k.gen = ((k.gen || 0) + 1) % 100; S.G.visible = k.shade.visible = true; };
    k.off = () => { k.on = false; S.G.visible = k.shade.visible = false; k.flee = 0; k.to = null; }; return k;
  }
  const rest = k => Object.assign(k.S, { arms: 'hang', hold: 1, look: null, bow: 0, tilt: 0, eye: 0, shake: 0, lean: 0, wild: 0, crouch: 0 });
  const mine = [0, 1, 2].map(figure); let theirs = null; const other = () => theirs || (theirs = [0, 1, 2].map(i => Object.assign(figure(i), { far: 1 })));
  const all = () => theirs ? [...mine, ...theirs] : mine, busy = () => mine.some(k => k.on);
  // sits the soft shadow on the ground under a figure and moves its bones
  const show = (k, dt) => { const S = k.S; if (S.arms !== k.was) { if (S.arms === 'boo') k.leap = .5; k.was = S.arms; } k.leap = Math.max(0, (k.leap || 0) - dt); { const u = 1 - k.leap / .5; S.hop = u > .12 && u < 1 ? .34 * (1 - (2 * (u - .12) / .88 - 1) ** 2) : 0; } S.step(dt, T + k.i * 7); k.shade.position.set(S.x, S.y + .02, S.z); const e = .3; V.set(ground(S.x - e, S.z) - ground(S.x + e, S.z), 2 * e, ground(S.x, S.z - e) - ground(S.x, S.z + e)); if (Math.abs(V.x) > .5 || Math.abs(V.z) > .5) V.set(0, 1, 0); k.shade.quaternion.setFromUnitVectors(up, V.normalize()); };

  function drive(k, dt) {
    const S = k.S; if ((k.turnT -= dt) < 0) { k.turnT = R(.5, 1.3); k.turn = -k.turn; }
    if (k.flee) run(k, dt);
    if (k.slide) { const dx = k.slide[0] - S.x, dz = k.slide[1] - S.z, d = Math.hypot(dx, dz), m = Math.min(d, k.slide[2] * dt); if (d > .01) { S.x += dx / d * m; S.z += dz / d * m; } k.v = 0; }
    else {
      let want = 0, a = k.yaw; if (k.to) { const dx = k.to[0] - S.x, dz = k.to[1] - S.z, d = Math.hypot(dx, dz); if (d > .12) { a = Math.atan2(dx, dz); want = Math.min(k.sp, Math.max(.3, d * 5)); const w = way(k, a, Math.min(d, 1.6)); if (w === null) { want = 0; k.stuck += dt; } else a = w; } }
      const turn = want > 1.2 ? 9 : 4.5, da = wrap((want ? a : k.face === null ? k.yaw : k.face) - k.yaw); k.yaw += clamp(da, -turn * dt, turn * dt); if (want) want *= Math.max(.12, Math.cos(Math.min(1.5, Math.abs(da)))); k.v += clamp(want - k.v, -16 * dt, 11 * dt);
      if (k.v > .01) { const x = S.x + Math.sin(k.yaw) * k.v * dt, z = S.z + Math.cos(k.yaw) * k.v * dt; if (stand(x, z, S.y, .13) === null && stand(S.x, S.z, S.y, .13) !== null) { k.v *= .5; k.stuck += dt; } else { S.x = x; S.z = z; k.stuck = Math.max(0, k.stuck - dt * .5); } }
    }
    S.yaw = k.yaw; show(k, dt);
  }
  // the free direction closest to the wanted one
  function way(k, a, d) {
    for (const o of [0, .35, -.35, .7, -.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, 2.9]) { const b = a + o * k.turn; let y = k.S.y, ok = true; for (let t = .4; ok && t <= Math.max(.41, d); t += .4) { const x = k.S.x + Math.sin(b) * t, z = k.S.z + Math.cos(b) * t, f = stand(x, z, y, .22); if (f === null) { ok = false; break; } y = f; if (near(x, z) < (k.close || .85) && near(x, z) < near(k.S.x, k.S.z)) ok = false; for (const q of mine) if (q !== k && q.on && far(q.S, x, z) < .5 && far(q.S, k.S.x, k.S.z) > .3) ok = false; } if (ok) { if (o) k.turnT = Math.max(k.turnT, .5); return b; } } return null;
  }
  // away like mad, in curves, until nobody can see it any more
  function run(k, dt) {
    const S = k.S; k.flee += dt; Object.assign(S, { bow: 0, tilt: 0, shake: 0, crouch: 0, lean: .12, eye: 2, look: null, arms: 'wild', wild: 1 }); k.close = .85;
    if (!k.to || k.stuck > .35 || far({ x: k.to[0], z: k.to[1] }, S.x, S.z) < 1.4 || k.flee > k.next) { let best = null, bs = -1e9; const here = near(S.x, S.z); for (let i = 0; i < 14; i++) { const a = R(-3.15, 3.15), d = R(5, 9), x = S.x + Math.sin(a) * d, z = S.z + Math.cos(a) * d, f = stand(x, z, ground(x, z)); if (f === null || Math.abs(f - S.y) > 2.5) continue; const s = (near(x, z) - here) * 1.2 + R(0, 4) - Math.abs(wrap(a - k.yaw)) * (k.stuck > .35 ? 0 : 1.1) - (seen(x, f, z) ? 0 : -5); if (s > bs) { bs = s; best = [x, z]; } } k.to = best || k.to; k.stuck = 0; k.next = k.flee + R(1.2, 2.4); }
    k.sp = k.fast; if ((k.look = (k.look || 0) - dt) < 0) { k.look = .12; k.hid = seen(S.x, S.y, S.z, S.tall, .3) ? 0 : k.hid + .12; } if (k.hid > .3 && near(S.x, S.z) > 3 && k.flee > .6) k.off();
  }
  const flee = (k, loudly) => { if (!k.on || k.flee) return; k.flee = .001; k.next = 0; k.to = null; k.slide = null; k.face = null; k.fast = R(4.3, 5.2); k.hid = 0; if (loudly) say(k, loudly === true ? 'maniac' : loudly, .62); };

  /* ----- sounds ----- */
  const ear = (x, z) => { const a = x - P.x, b = z - P.z, d = Math.hypot(a, b) || .01; return { d, pan: (a * Math.cos(P.yaw) - b * Math.sin(P.yaw)) / d * .8 * Math.min(1, d / 1.5) }; }, loud = (d, max) => clamp(1 - (d - 1.2) / max) ** 1.7, voices = [], lastCut = {};
  const load = () => { const q = !asked && snd.ctx(); if (!q) return; asked = true; fetch('kids.mp3' + FRESH).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(a => q.A.decodeAudioData(a)).then(b => { buf = b; }).catch(e => console.warn('No voices for the small ones', e)); };
  // at: a figure, or a spot { x, z }
  function voice(at, kind, i, g, rate, late = 0) {
    const q = buf && snd.ctx(); if (!q) return 0; const { A } = q, [from, len] = KID_CUT[kind][i]; if (at.voice && !at.voice.done) hush(at, .06); const s = A.createBufferSource(), lp = A.createBiquadFilter(), e = A.createGain(), p = A.createStereoPanner ? A.createStereoPanner() : A.createGain(), w = A.createGain(); s.buffer = buf; s.playbackRate.value = rate; lp.type = 'lowpass'; lp.Q.value = .4; e.gain.value = 0; s.connect(lp).connect(e).connect(p); p.connect(q.dry); p.connect(w).connect(q.wet); s.start(A.currentTime + .02 + late, from, len);
    const v = at.voice = { at, s, e, p, w, lp, g, A, end: A.currentTime + .1 + late + len / rate, done: false }; tune(v, .001); voices.push(v); return len / rate;
  }
  function tune(v, k = .05) { const o = v.at.S || v.at, e = ear(o.x, o.z), t = v.A.currentTime; v.e.gain.setTargetAtTime(v.done ? 0 : v.g * loud(e.d, 36), t, k); v.lp.frequency.setTargetAtTime(lerp(1300, 11000, clamp(1 - (e.d - 3) / 26) ** 1.5), t, k); v.w.gain.setTargetAtTime(.1 + clamp(e.d / 30) * .35, t, k); if (v.p.pan) v.p.pan.setTargetAtTime(e.pan, t, k); }
  const hush = (at, k = .12) => { const v = at.voice; if (!v || v.done) return; v.done = true; tune(v, k); try { v.s.stop(v.A.currentTime + k * 6); } catch (e) {} if (at.S && !at.far) C.say({ k: 'kidh', i: at.i }); };
  // a voice of one of mine, heard by both players
  function say(at, kind, g = .5) { const L = KID_CUT[kind]; let i = Math.random() * L.length | 0; if (i === lastCut[kind]) i = (i + 1) % L.length; lastCut[kind] = i; const f = at.S ? at.i : -1, o = at.S || at, rate = (f < 0 ? R(.9, 1.1) : KID_PITCH[f]) * R(.96, 1.05), len = voice(at, kind, i, g, rate); C.say({ k: 'kidv', f, s: KID_SOUNDS.indexOf(kind), n: i, g, r: +rate.toFixed(3), x: +o.x.toFixed(1), z: +o.z.toFixed(1) }); return len || L[i][1]; }

  /* ----- the pranks ----- each is told step by step; a yield is one picture of the game */
  let dt = 0; function* wait(s, until) { for (let t = 0; t < s; t += dt) { if (until && until()) return true; yield; } return false; }
  const spot = (r0, r1, a0, a1, ok) => { for (let n = 0; n < 40; n++) { const a = R(a0, a1) * (Math.random() < .5 ? -1 : 1), d = R(r0, r1), h = P.yaw + Math.PI + a, x = P.x + Math.sin(h) * d, z = P.z + Math.cos(h) * d, g = ground(x, z), f = stand(x, z, g, .35); if (f === null || Math.abs(f - P.y) > 2.4 || near(x, z) < 4 || seen(x, f, z, 1.1, .8) || ok && !ok(x, z, f)) continue; return [x, z]; } return null; }; // a place out of everyone's sight; a: the angle from the middle of the view
  const toMe = k => Math.atan2(P.x - k.S.x, P.z - k.S.z), watch = k => { k.S.look = [P.x, P.y + 1.5, P.z]; }, gang = n => [0, 1, 2].sort(() => Math.random() - .5).slice(0, n).map(i => mine[i]), dist = k => far(P, k.S.x, k.S.z), looked = (k, a = .6) => facing(k.S.x, k.S.z) < a && seen(k.S.x, k.S.y, k.S.z, k.S.tall);
  const crowd = () => Math.min(3, 1 + (Math.random() < .35 + count * .06 ? 1 : 0) + (Math.random() < .2 + count * .05 ? 1 : 0));
  function* boo(k, hold = .75) { k.to = k.slide = null; k.face = toMe(k); Object.assign(k.S, { arms: 'boo', eye: 2, lean: .32, bow: 0, tilt: 0, shake: 0, wild: 0, crouch: 0 }); watch(k); say(k, 'boo', .72); yield* wait(hold, () => { k.face = toMe(k); watch(k); return false; }); flee(k, Math.random() < .75 ? 'maniac' : 'laugh'); }

  const DO = {
    // half a skull beside a trunk, a giggle, gone; then from the other side
    *peek() {
      const L = []; for (const c of posts) { if (!c.tree || c.r < .26) continue; const d = far(P, c.x, c.z); if (d < 4.5 || d > 12.5 || facing(c.x, c.z) > 1.4) continue; const ux = (c.x - P.x) / d, uz = (c.z - P.z) / d, x = c.x + ux * (c.r + .3), z = c.z + uz * (c.r + .3), f = stand(x, z, ground(x, z), .1); if (f === null || Math.abs(f - P.y) > 2.2 || seen(x, f, z)) continue; L.push({ c, x, z, s: facing(c.x, c.z) * 6 + Math.abs(d - 7.5) * 1.3 + R(0, 4) }); }
      if (!L.length) return false; const { c, x, z } = L.sort((a, b) => a.s - b.s)[0], [k] = gang(1); k.put(x, z, Math.atan2(P.x - x, P.z - z)); let side = Math.random() < .5 ? 1 : -1, out = 0;
      const stay = () => { const d = far(P, c.x, c.z) || 1, ux = (c.x - P.x) / d, uz = (c.z - P.z) / d, b = c.r + .3, l = out * side * (c.r + .36); k.slide = [c.x + ux * b * (1 - out * .55) - uz * l, c.z + uz * b * (1 - out * .55) + ux * l, out ? 1.0 : 1.7]; k.yaw += clamp(wrap(toMe(k) - k.yaw), -3 * dt, 3 * dt); watch(k); return dist(k) < 3; };
      say(k, Math.random() < .6 ? 'laugh' : 'weird', .5); if (yield* wait(9, () => stay() || facing(c.x, c.z) < .75 && T > 0 && Math.random() < dt * 1.6)) if (dist(k) < 3) { yield* boo(k); return; }
      for (let n = 1 + (Math.random() * 3 | 0); n >= 0; n--) { out = 1; k.S.tilt = -side * R(.3, .8); k.S.arms = 'tree'; k.S.hold = side; if (Math.random() < .5) say(k, 'laugh', .5); if (yield* wait(R(1.1, 2.3), stay)) { yield* boo(k); return; } out = 0; if (yield* wait(R(.6, 1.5), stay)) { yield* boo(k); return; } side = Math.random() < .7 ? -side : side; }
      k.S.tilt = 0; if (Math.random() < .5) yield* boo(k, .5); else flee(k, 'laugh');
    },
    // one or more run past in front of you, arms in the air
    *dash() {
      const s = Math.random() < .5 ? 1 : -1, a0 = s * R(1.0, 1.35), at = (a, d) => { const h = P.yaw + Math.PI + a; return [P.x + Math.sin(h) * d, P.z + Math.cos(h) * d]; }; let p = null; for (let i = 0; i < 24 && !p; i++) { const [x, z] = at(a0 + s * R(0, .5), R(7, 13)), f = stand(x, z, ground(x, z), .3); if (f !== null && Math.abs(f - P.y) < 2 && !seen(x, f, z, 1.1, .6)) p = [x, z]; } if (!p) return false;
      const L = gang(Math.max(crowd(), Math.random() < .6 ? 2 : 1)), d = R(5, 8), way = [at(s * .45, d), at(-s * .35, d * R(.8, 1.1)), at(-s * 1.2, d + 3)]; let n = 0;
      for (const k of L) { if (n && seen(p[0], ground(...p), p[1], 1.1, .3)) break; k.put(p[0], p[1], Math.atan2(way[0][0] - p[0], way[0][1] - p[1])); Object.assign(k.S, { arms: 'wild', wild: 1, eye: 2, lean: .1 }); k.leg = 0; k.sp = R(3.9, 4.8); k.t = 0; if (!n || Math.random() < .5) say(k, n ? 'laugh' : 'maniac', .62); n++; for (let t = R(.35, .8); t > 0; t -= dt) { onward(); yield; } }
      function onward() { for (const k of L) if (k.on && !k.flee) { k.t += dt; k.to = way[k.leg]; if (far(k.S, ...k.to) < 1 || k.stuck > .4) { k.leg++; k.stuck = 0; } if (k.leg > 2 || k.t > 7) flee(k); } }
      yield* wait(9, () => { onward(); return !L.some(k => k.on && !k.flee); });
    },
    // little steps behind you, a giggle at your ear
    *boo() {
      const p = spot(9, 15, 1.7, 3.1); if (!p) return false; const [k] = gang(1); k.put(p[0], p[1], Math.atan2(P.x - p[0], P.z - p[1])); k.close = 1; const goal = () => { const h = P.yaw, r = 1.5; k.to = [P.x + Math.sin(h) * r, P.z + Math.cos(h) * r]; if (dist(k) < 1.8) { k.to = null; k.face = toMe(k); } watch(k); };
      k.sp = R(2.9, 3.6); const caught = yield* wait(12, () => { goal(); return dist(k) < 1.8 || looked(k, .8) || k.stuck > 1.5; }); if (k.stuck > 1.5) { flee(k, 'laugh'); return; } if (caught && dist(k) > 4.5) { yield* wait(.45, () => { k.to = null; watch(k); }); yield* boo(k); return; }
      k.S.tilt = R(.4, .8) * (Math.random() < .5 ? -1 : 1); say(k, Math.random() < .7 ? 'laugh' : 'weird', .42); yield* wait(R(2.2, 4), () => { goal(); k.sp = 3; return looked(k, .85); }); yield* boo(k, .9);
    },
    // it stands with its back to you and sobs, until you come close
    *cry() {
      const p = spot(8, 15, 0, 1.6, (x, z) => trailD(x, z) < 9 || courtD(x, z) < 1) || spot(8, 16, 0, 3.1); if (!p) return false; const [k] = gang(1); k.put(p[0], p[1], Math.atan2(p[0] - P.x, p[1] - P.z) + R(-.5, .5)); Object.assign(k.S, { arms: 'eyes', bow: .72, shake: 1, eye: 1 }); let next = 0;
      const came = yield* wait(R(32, 46), () => { if ((next -= dt) < 0) next = say(k, 'cry', .55) + R(.1, 1.2); k.face = Math.atan2(k.S.x - P.x, k.S.z - P.z); if (Math.abs(wrap(k.face - k.yaw)) < 1) k.face = null; return near(k.S.x, k.S.z) < 3.4; });
      hush(k); k.S.shake = 0; if (!came) { flee(k, 'laugh'); return; } k.face = null; yield* wait(R(.9, 1.6)); Object.assign(k.S, { arms: 'hang', bow: 0, eye: 2, tilt: R(.7, 1) * (Math.random() < .5 ? -1 : 1) }); yield* wait(.55, () => watch(k)); k.face = toMe(k); if (Math.random() < .5) say(k, 'weird', .5); yield* wait(R(.7, 1.3), () => { k.face = toMe(k); watch(k); return dist(k) < 1.2; }); yield* boo(k, .8);
    },
    // it only moves while you look away
    *sneak() {
      const p = spot(10, 16, .5, 2.6); if (!p) return false; const [k] = gang(1); k.put(p[0], p[1], Math.atan2(P.x - p[0], P.z - p[1])); say(k, 'weird', .5); let looks = 0, was = false, pose = 0;
      yield* wait(40, () => { const l = looked(k, 1.05); if (l && !was) { looks++; pose = R(-.9, .9); } was = l; if (l) { k.to = null; k.v *= .6; Object.assign(k.S, { tilt: pose, arms: looks > 1 ? 'boo' : 'hang', lean: .12, wild: 0, eye: 2 }); watch(k); } else { k.to = [P.x, P.z]; k.close = 1.6; k.sp = 3.4; k.S.arms = 'hang'; k.S.tilt = 0; if (dist(k) < 2.1) k.to = null; k.face = toMe(k); } return l && (looks > 3 || dist(k) < 2.7 && looks > 1) || dist(k) < 1.3 || k.stuck > 2; }); yield* boo(k, .7);
    },
    // all of them, round and round you
    *ring() {
      let free = 0; for (let i = 0; i < 10; i++) { const a = i * .628, x = P.x + Math.sin(a) * 2.7, z = P.z + Math.cos(a) * 2.7; if (stand(x, z, P.y + .1, .2) !== null) free++; } if (free < 9) return false; const L = gang(3), s = Math.random() < .5 ? 1 : -1; let n = 0; for (const k of L) { const p = spot(8, 14, 1.2, 3.1); if (!p) continue; k.put(p[0], p[1], Math.atan2(P.x - p[0], P.z - p[1])); Object.assign(k.S, { arms: 'wild', wild: 1, eye: 2 }); k.sp = R(3.8, 4.3); k.ph = n++ * 2.094; k.close = 1.3; } if (n < 2) { L.forEach(k => k.off()); return false; }
      const M = L.filter(k => k.on); let t = 0, next = 0, end = R(6.5, 9); yield* wait(14, () => { M.forEach(k => { const a = Math.atan2(k.S.x - P.x, k.S.z - P.z), d = dist(k); k.to = d > 3.6 ? [P.x, P.z] : [P.x + Math.sin(a + s * .75) * 2.6, P.z + Math.cos(a + s * .75) * 2.6]; k.S.look = [P.x, P.y + 1.4, P.z]; if (d < 4) t += dt / M.length; }); if ((next -= dt) < 0) { next = R(.5, 1.3); say(one(M), Math.random() < .7 ? 'laugh' : 'weird', .5); } return t > end; });
      if (Math.random() < .6) { M.forEach(k => { k.to = null; k.face = toMe(k); Object.assign(k.S, { arms: 'boo', wild: 0, lean: .3 }); watch(k); }); say(M[0], 'boo', .72); yield* wait(.8, () => { M.forEach(k => { k.face = toMe(k); watch(k); }); }); } M.forEach((k, i) => flee(k, i < 2 ? i ? 'laugh' : 'maniac' : false));
    },
    // it counts at a tree, and then they all come
    *count() {
      const L = []; for (const c of posts) { if (!c.tree || c.r < .26) continue; const d = far(P, c.x, c.z); if (d < 8 || d > 17) continue; for (const s of [-1, 1]) { const ux = (c.x - P.x) / d, uz = (c.z - P.z) / d, x = c.x - uz * s * (c.r + .42) - ux * .1, z = c.z + ux * s * (c.r + .42) - uz * .1, f = stand(x, z, ground(x, z), .12); if (f === null || Math.abs(f - P.y) > 2 || seen(x, f, z, 1.1, .5)) continue; L.push([x, z, c]); } } if (!L.length) return false;
      const [x, z, c] = one(L), G = gang(3), k = G[0]; k.put(x, z, Math.atan2(c.x - x, c.z - z)); Object.assign(k.S, { arms: 'eyes', bow: .5, eye: 1 }); let n = 0, next = .6; const came = yield* wait(14, () => { if ((next -= dt) < 0) { n++; next = .95; const e = ear(x, z), a = { t: 1 }; snd.clip('log', .34 * loud(e.d, 26), .3, 1.5, e.pan); C.say({ k: 'kidt', x: +x.toFixed(1), z: +z.toFixed(1) }); k.S.bow = .75; } else k.S.bow += (.5 - k.S.bow) * Math.min(1, dt * 6); return n > 9 || near(x, z) < 3.2; });
      Object.assign(k.S, { arms: 'hang', bow: 0, eye: 2, tilt: .6 }); for (const q of G.slice(1)) { const p = spot(7, 13, .9, 3.1); if (p) { q.put(p[0], p[1], Math.atan2(P.x - p[0], P.z - p[1])); Object.assign(q.S, { arms: 'wild', wild: 1, eye: 2 }); q.close = 1.5; } } k.face = toMe(k); yield* wait(.8, () => { watch(k); G.slice(1).forEach(q => { if (q.on) { q.to = [P.x, P.z]; q.sp = 4; } }); }); say(k, 'boo', .7); yield* wait(R(1, 1.8), () => { watch(k); G.slice(1).forEach(q => { if (q.on) { q.to = dist(q) < 1.7 ? null : [P.x, P.z]; } }); }); G.forEach((q, i) => flee(q, i < 2 ? i ? 'laugh' : 'maniac' : false));
    },
    // only voices, now here, now there
    *voices() {
      let a = R(0, 6.3); const sad = Math.random() < .3; for (let n = 2 + (Math.random() * 3 | 0); n > 0; n--) { a += R(1.4, 3.2); const d = sad ? R(9, 14) : R(3.5, 9), at = { x: P.x + Math.sin(a) * d, z: P.z + Math.cos(a) * d }; yield* wait(say(at, sad ? 'cry' : Math.random() < .65 ? 'laugh' : 'weird', .5) * R(.7, 1.2)); }
    }
  };
  const start = n => { const g = DO[n](); if (!g) return false; const r = g.next(); if (r.done && r.value === false) return false; act = r.done ? null : g; name = n; lastAct = n; count++; return true; };
  const pause = () => { gap = Math.random() < .14 ? R(32, 48) : R(...(count < 5 ? [10, 25] : [7, 19])); };
  function pick() { if (!bag.length) { bag = ['peek', 'peek', 'dash', 'dash', 'cry', 'boo', 'boo', 'sneak', 'ring', 'voices', 'voices', 'count'].sort(() => Math.random() - .5); } for (let i = 0; i < bag.length; i++) { const n = bag[i]; if (n === lastAct && bag.some(q => q !== n)) continue; if (start(n)) { bag.splice(i, 1); return true; } } if (count > 3 && Math.random() < .2) return start('voices'); return false; }
  const scare = quietly => { act = null; for (const k of mine) if (k.on && !k.flee) flee(k, quietly ? false : 'laugh'); };

  /* ----- two players ----- */
  const num = (v, a, b) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : 0; let silent = 0, told = false;
  function tell() { const L = mine.filter(k => k.on); if (!L.length && !told) return; told = L.length > 0; const r = v => Math.round(v * 100) / 100; C.say({ k: 'kids', a: L.map(k => { const S = k.S; return [k.i, r(S.x), r(S.z), r(wrap(S.yaw)), KID_ARMS.indexOf(S.arms), S.eye, r(S.wild), r(S.bow), r(S.tilt), r(S.lean), r(S.shake), r(S.crouch), S.hold > 0 ? 1 : 0, k.gen, ...(S.look ? S.look.map(r) : [])]; }) }); }
  function hear(m) {
    if (m.k === 'kids' && Array.isArray(m.a)) {
      silent = 0; const O = other(), here = new Set(); for (const q of m.a.slice(0, 3)) { if (!Array.isArray(q)) continue; const k = O[num(q[0], 0, 2) | 0], x = num(q[1], -75, 75), z = num(q[2], -85, 95), yaw = num(q[3], -4, 4), S = k.S; here.add(k); if (!k.on || k.alone || k.from !== q[13] || far(S, x, z) > 6) { k.from = q[13]; k.put(x, z, yaw); k.vx = k.vz = 0; k.p = null; } const now = performance.now() / 1000, p = k.p, h = p ? clamp(now - p.t, .05, .4) : 1; if (p) { k.vx = clamp((x - p.x) / h, -6, 6); k.vz = clamp((z - p.z) / h, -6, 6); } k.p = { x, z, yaw, t: now }; k.age = 0; k.flee = 0; Object.assign(S, { arms: KID_ARMS[num(q[4], 0, 4) | 0], eye: num(q[5], 0, 2) | 0, wild: num(q[6], 0, 1), bow: num(q[7], -1, 1), tilt: num(q[8], -1.2, 1.2), lean: num(q[9], -.5, .6), shake: num(q[10], 0, 1), crouch: num(q[11], 0, 1), hold: num(q[12], 0, 1), look: q.length > 16 ? [num(q[14], -90, 90), num(q[15], -60, 60), num(q[16], -100, 110)] : null }); }
      for (const k of O) if (k.on && !here.has(k)) leave(k);
    } else if (m.k === 'kidv') { const kind = KID_SOUNDS[num(m.s, 0, KID_SOUNDS.length - 1) | 0], i = num(m.n, 0, KID_CUT[kind].length - 1) | 0, f = num(m.f, -1, 2) | 0, at = f < 0 ? { x: num(m.x, -90, 90), z: num(m.z, -100, 110) } : other()[f]; if (f >= 0 && !at.on) { at.S.x = num(m.x, -90, 90); at.S.z = num(m.z, -100, 110); } if (play) voice(at, kind, i, num(m.g, 0, .8), clamp(num(m.r, .7, 1.4), .7, 1.4)); }
    else if (m.k === 'kidh') { if (theirs) hush(theirs[num(m.i, 0, 2) | 0]); }
    else if (m.k === 'kidt' && play) { const e = ear(num(m.x, -90, 90), num(m.z, -100, 110)); snd.clip('log', .34 * loud(e.d, 26), .3, 1.5, e.pan); }
  }
  // nothing more is heard of one of theirs: it is gone, or, if it can still be seen here, it runs off by itself first
  function leave(k) { if (k.alone) return; if (!seen(k.S.x, k.S.y, k.S.z, k.S.tall)) { k.off(); return; } flee(k); k.alone = true; k.v = Math.min(4, Math.hypot(k.vx, k.vz)); }
  function follow(k, dt) { const S = k.S, p = k.p; k.age += dt; const t = Math.min(k.age, .25), e = 1 - Math.exp(-dt * 13); const dx = (p.x + k.vx * t - S.x) * e, dz = (p.z + k.vz * t - S.z) * e, m = Math.min(1, 8 * dt / (Math.hypot(dx, dz) || 1)); S.x += dx * m; S.z += dz * m; k.yaw += wrap(p.yaw - k.yaw) * e; S.yaw = k.yaw; show(k, dt); }

  /* ----- every picture of the game ----- */
  function step(d, t, on) {
    dt = Math.min(d, .05); T = t; play = on; if (!on) return; load();
    if (warm > 0) { warm--; for (const k of mine) { k.S.G.position.y = -200; k.S.G.visible = warm > 0; } if (warm > 0) return; } // drawn once far below the ground, so that the first scare does not make the picture stop
    const hushed = why = C.quiet(); if (hushed && act) scare(true); if (hushed) gap = Math.max(gap, 6);
    const m = C.mate(), theirsNear = !!(theirs && theirs.some(k => k.on && near(k.S.x, k.S.z) < 45)); if (act) { if (act.next().done) act = null; if (!act) pause(); } else if (!hushed && !busy() && !theirsNear && (gap -= dt) < 0) { if (!pick()) gap = 2.5; }
    for (const k of mine) if (k.on) { drive(k, dt); if (k.on && !k.flee && !act) flee(k); }
    if (theirs) { silent += d; for (const k of theirs) if (k.on) { if (k.alone) drive(k, dt); else if (silent > 1.6 || !m) leave(k); else follow(k, dt); } if (theirsNear) gap = Math.max(gap, 8); }
    if (m && (sent += dt) > .09) { sent = 0; tell(); }
    for (let i = voices.length - 1; i >= 0; i--) { const v = voices[i]; if (v.A.currentTime > v.end) voices.splice(i, 1); else if (!v.done) tune(v); }
  }
  return { step, hear, mine, theirs: () => theirs, start: n => { for (const k of mine) k.off(); act = null; return start(n); }, soon: s => { gap = s; }, scare, seen, state: () => ({ quiet: why, name: act ? name : '', gap: +gap.toFixed(1), count, bag: bag.length, on: mine.filter(k => k.on).length, buf: !!buf, voices: voices.length }), names: Object.keys(DO) };
}

