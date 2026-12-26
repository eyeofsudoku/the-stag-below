// witches.js: the people of level 4. They stand on the two heroes' bodies and joints, so they walk on real feet, but wear their own robes, hats and hoods and an ashen paint.
TEX.robe = makeTex(64, 64, (x, y) => { const f = tn(x, y / 6, 4, 611) * .55 + tn(x, y / 3, 2, 612) * .25 + tn(x, y, 16, 613) * .2, d = hash(x, y >> 1, 614); return scl([158, 150, 160], (.55 + f * .75) * (d > .97 ? .6 : 1) * (.93 + hash(x, y, 615) * .14)); });
const WITCH = (() => {
  const NAMES = ['hip', 'chest', 'head', 'upR', 'loR', 'upL', 'loL', 'ulR', 'llR', 'ulL', 'llL', 'x'], BONE = Object.fromEntries(NAMES.map((n, i) => [n, i]));
  const STYLES = {
    witch: { id: 'wren', skin: [.60, .66, .56], cloth: [.36, .31, .42], hair: [.62, .62, .66], robe: [.21, .17, .26], rag: [.27, .22, .30], hat: [.17, .14, .22], band: [.62, .26, .12] },
    crone: { id: 'wren', skin: [.56, .58, .47], cloth: [.40, .33, .28], hair: [.40, .38, .36], robe: [.25, .20, .17], rag: [.31, .25, .20], hat: [.20, .16, .15], band: [.35, .42, .30] },
    hood: { id: 'rook', skin: [.62, .60, .56], cloth: [.42, .36, .38], hair: [.3, .3, .3], robe: [.20, .17, .20] },
    priest: { id: 'wren', skin: [.70, .70, .66], cloth: [.62, .20, .16], hair: [.75, .74, .76], robe: [.40, .10, .09], rag: [.24, .08, .08], horn: [.66, .60, .48] },
    singer: { id: 'wren', skin: [1.2, 1.17, 1.1], cloth: [.3, .24, .2], hair: [.1, .1, .1], robe: [.50, .43, .36], bare: 1 },
    cantor: { id: 'wren', skin: [1.2, 1.17, 1.1], cloth: [.3, .24, .2], hair: [.1, .1, .1], robe: [.40, .045, .04], bare: 1 },
    pale: { id: 'wren', skin: [.86, .84, .82], cloth: [.95, .97, 1.06], hair: [.13, .09, .08], robe: [.74, .76, .83], wash: .55 }
  };
  // vertices that know which joints move them
  class Cloth extends Batch {
    constructor() { super(); this.bi = []; this.bw = []; this.on = () => [[2, 1]]; }
    v(p, n, u, t, s) { super.v(p, n, u, t, s); const q = this.on(p).filter(a => a[1] > .001).slice(0, 4), k = q.reduce((a, b) => a + b[1], 0) || 1; for (let i = 0; i < 4; i++) { this.bi.push(q[i] ? q[i][0] : 0); this.bw.push(q[i] ? q[i][1] / k : 0); } }
    geo() { const g = super.geo(); g.setAttribute('bi', new THREE.Float32BufferAttribute(this.bi, 4)); g.setAttribute('bw', new THREE.Float32BufferAttribute(this.bw, 4)); return g; }
  }
  // rings of points sewn together, with soft normals
  function loft(b, R, tint, rep = 4, closed = true) {
    const n = R[0].length, m = R.length, at = (i, j) => R[clamp(j, 0, m - 1)][closed ? (i + n) % n : clamp(i, 0, n - 1)], N = (i, j) => unit(cross(sub(at(i, j + 1), at(i, j - 1)), sub(at(i + 1, j), at(i - 1, j)))), c = typeof tint === 'function' ? tint : () => tint;
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < (closed ? n : n - 1); i++) for (const [a, d] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) b.v(at(i + a, j + d), N(i + a, j + d), [(i + a) / n * rep, (j + d) / (m - 1)], c(i + a, (j + d) / (m - 1)), .8);
  }
  const bodies = {}, coats = {};
  function data(id) {
    if (bodies[id]) return bodies[id]; const d = HERO_DATA[id], raw = (s, T) => new T(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), g = heroGeo(id); return bodies[id] = { d, g, J: d.J, p: g.attributes.position.array, uv: g.attributes.uv.array, bi: g.attributes.bi.array, bw: g.attributes.bw.array, ix: raw(d.map, Uint8Array), pal: raw(d.pal, Uint8Array), size: d.size };
  }
  const isSkin = (r, g, b) => r > g && g > b && r - b > 22 && r - b < 125 && r + g + b > 285 && r < g * 1.75;
  function paint(name) { // the same drawing in other colours, and a tint for the hair
    if (coats[name]) return coats[name]; const s = STYLES[name], q = data(s.id), px = new Uint8Array(q.ix.length * 4), P = [];
    for (let i = 0; i < 256; i++) { const [r, g, b] = [q.pal[i * 3], q.pal[i * 3 + 1], q.pal[i * 3 + 2]], L = r * .34 + g * .5 + b * .16, w = s.wash ? L * (1 - s.wash) + 190 * s.wash : L, c = isSkin(r, g, b) ? s.skin.map(v => v * L * 1.05) : s.cloth.map(v => v * w); P.push(c.map(v => clamp(v, 0, 255))); }
    for (let i = 0; i < q.ix.length; i++) { const c = P[q.ix[i]]; px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = 255; }
    const t = new THREE.DataTexture(px, q.size, q.size); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; FINE.skin(t); t.needsUpdate = true;
    const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'bi', 'bw', 'sky']) g.setAttribute(k, q.g.attributes[k]); g.setIndex(q.g.index); const n = q.p.length / 3, tint = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const o = q.ix[Math.min(q.size - 1, q.uv[i * 2 + 1] * q.size | 0) * q.size + Math.min(q.size - 1, q.uv[i * 2] * q.size | 0)] * 3, bone = q.bi[i * 4], hair = s.id === 'wren' && (bone === 2 || bone === 11) && q.pal[o] > q.pal[o + 1] * 1.6 && !(q.p[i * 3 + 2] > .09 && q.p[i * 3 + 1] < q.J.eye[1] + .03), h = s.hair; for (let c = 0; c < 3; c++) tint[i * 3 + c] = hair ? h[c] / Math.max(.2, s.cloth[c]) * (s.wash ? .55 : 1.5) : (bone === 8 || bone === 10) && !s.wash ? 1.7 : .8; }
    g.setAttribute('tint', new THREE.BufferAttribute(tint, 3)); return coats[name] = { t, g };
  }
  // The singers: only the head, the hands and the feet are kept, everything between is robe. Bald, painted white, with a dark red band across the eyes. Two faces: 0 singing with shut eyes, 1 looking.
  let mask = null;
  function masks() {
    if (mask) return mask; const q = data('wren'), J = q.J, S = q.size, n = q.p.length / 3, src = q.g.index.array, keep = [], base = new Float32Array(S * S * 3), pos = new Float32Array(S * S * 3).fill(99), part = new Uint8Array(S * S), top = q.d.n;
    const at = i => [q.p[i * 3], q.p[i * 3 + 1], q.p[i * 3 + 2]], tex = i => [q.uv[i * 2] * S, q.uv[i * 2 + 1] * S], pick = (u, v) => q.ix[clamp(v | 0, 0, S - 1) * S + clamp(u | 0, 0, S - 1)] * 3, isHair = i => { const b = q.bi[i * 4]; if (b === 11) return true; if (b !== 2) return false; const [u, v] = tex(i), o = pick(u, v), [, y, z] = at(i); return q.pal[o] > q.pal[o + 1] * 1.6 && !(z > .1 && y < J.eye[1] + .05); };
    for (let t = 0; t < src.length; t += 3) { const T = [src[t], src[t + 1], src[t + 2]], bone = T.map(i => q.bi[i * 4]), P = T.map(at); let kind = 0;
      if (bone.every(b => b === 2) && !T.some(isHair) && P.every(p => p[1] < J.eye[1] + .046)) kind = 1; else if (bone.every(b => b === 1 || b === 2) && P.every(p => p[1] > 1.41 && Math.hypot(p[0], p[2]) < .075)) kind = 1; else if (bone.every(b => b === 4 || b === 6) && P.every(p => p[1] < J.hand[1] + .075)) kind = 2; else if (bone.every(b => b === 8 || b === 10) && P.every(p => p[1] < .26)) kind = 3; if (!kind) continue; keep.push(...T);
      const U = T.map(tex), x0 = Math.floor(Math.min(...U.map(u => u[0]))) - 1, x1 = Math.ceil(Math.max(...U.map(u => u[0]))) + 1, y0 = Math.floor(Math.min(...U.map(u => u[1]))) - 1, y1 = Math.ceil(Math.max(...U.map(u => u[1]))) + 1, [a, b, c] = U, D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(D) < 1e-6 || (x1 - x0) * (y1 - y0) > 9000) continue;
      for (let y = Math.max(0, y0); y <= Math.min(S - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(S - 1, x1); x++) { const px = x + .5, py = y + .5, e = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / D, f = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / D, g = 1 - e - f, m = Math.min(e, f, g), k = y * S + x; if (m < -.35 || (m < -.001 && part[k])) continue; part[k] = kind; for (let w = 0; w < 3; w++) pos[k * 3 + w] = P[0][w] * e + P[1][w] * f + P[2][w] * g; } }
    const make = open => { const px = new Uint8Array(S * S * 4); for (let k = 0; k < S * S; k++) { const o = q.ix[k] * 3, L = (q.pal[o] * .34 + q.pal[o + 1] * .5 + q.pal[o + 2] * .16) / 165, x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], h = hash(k % S, k / S | 0, 931), r = noise(x * 90 + 40, y * 60, 932); let c = [0, 0, 0];
      if (part[k] === 3) c = [44 * L + 16, 30 * L + 12, 24 * L + 10]; else if (part[k]) { const s = clamp(L, .62, 1.1) * (.93 + h * .1) * (.93 + r * .1); c = [226 * s, 220 * s, 206 * s];
        if (part[k] === 1 && z > .0) { const ey = y - J.eye[1], ax = Math.abs(x), hi = .0225 + (r - .5) * .012, lo = -.02 - (noise(x * 160 + 9, 3, 933) > .72 ? .014 * h : 0) + (r - .5) * .008; if (ey < hi && ey > lo && z > .03 && ax < .08) c = [104 * s + 14 * r, 12, 14]; const e = Math.hypot((ax - .031) / .0155, ey / (open ? .0082 : .003)); if (z > .05) { if (open) { if (e < 1.45) c = [30, 6, 6]; if (e < 1) c = Math.hypot(ax - .031, ey) < .0042 ? [8, 4, 4] : [246, 236, 216]; } else if (e < 1 && ey < .002) c = [28, 4, 5];
          const my = y - (J.eye[1] - .068), mx = x; if (z > .08 && Math.hypot(mx / .024, my / .0085) < 1) c = [92, 34, 34]; if (z > .08 && !open && Math.hypot(mx / .0135, (my + .001) / .0125) < 1) c = [18, 4, 5]; } } }
      px[k * 4] = clamp(c[0], 0, 255); px[k * 4 + 1] = clamp(c[1], 0, 255); px[k * 4 + 2] = clamp(c[2], 0, 255); px[k * 4 + 3] = 255; } const t = new THREE.DataTexture(px, S, S); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; FINE.skin(t); t.needsUpdate = true; return t; };
    const map = new Map(), idx = keep.map(i => { if (!map.has(i)) map.set(i, map.size); return map.get(i); }), g = new THREE.BufferGeometry(); for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2], ['bi', 4], ['bw', 4], ['sky', 1]]) { const A = q.g.attributes[k].array, B = new Float32Array(map.size * w); for (const [i, j] of map) for (let c = 0; c < w; c++) B[j * w + c] = A[i * w + c]; g.setAttribute(k, new THREE.BufferAttribute(B, w)); } g.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(map.size * 3).fill(.62), 3)); g.setIndex(idx); return mask = { g, t: [make(0), make(1)], n: idx.length / 3 };
  }
  const robes = {};
  function robe(name) {
    if (robes[name]) return robes[name]; const s = STYLES[name], q = data(s.id), J = q.J, b = new Cloth(), n = q.p.length / 3, wren = s.id === 'wren', TAU = 6.28319;
    if (s.bare) {
      const N = 20, ringOf = ([y, rx, rz, zc, fold], j) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, k = 1 + (fold || 0) * (Math.sin(i * Math.PI * .5 + .5) + .5 * Math.sin(i * 2.6 + 1)); return [Math.sin(a) * rx * k, y - (j > 0 && j < 4 ? Math.abs(Math.sin(a)) ** 3 * .035 : 0), Math.cos(a) * rz * k + zc]; }), top = J.hip[1] + .06, hem = .06, col = (i, t) => s.robe.map(v => v * (i % 2 ? .84 : 1.1) * (1 - t * .22));
      b.on = p => { if (p[1] > top) { const k = clamp((Math.abs(p[0]) - .1) / .08) * .45 * clamp((p[1] - 1.2) / .15), c = clamp((p[1] - top) / .16); return [[BONE.chest, c * (1 - k)], [BONE.hip, (1 - c) * (1 - k)], [p[0] < 0 ? BONE.upR : BONE.upL, k]]; } const t = smooth((top - p[1]) / (top - hem) * 1.25) * .94, k = clamp(.5 + p[0] * 2.6), kn = clamp((J.llR[1] - p[1] + .05) / .3) * .85 * Math.abs(k * 2 - 1), L = k > .5; return [[BONE.hip, 1 - t], [L ? BONE.ulL : BONE.ulR, t * (L ? k : 1 - k) * (1 - kn)], [L ? BONE.llL : BONE.llR, t * (L ? k : 1 - k) * kn], [L ? BONE.ulR : BONE.ulL, t * (L ? 1 - k : k)]]; };
      loft(b, [[1.492, .050, .054, .004], [1.462, .078, .070, -.002], [1.432, .135, .088, -.006], [1.385, .182, .102, -.006], [1.30, .176, .118, 0, .01], [1.18, .152, .122, .004, .015], [1.05, .142, .116, .004, .02], [.95, .162, .134, .006, .03], [.80, .188, .162, .008, .045], [.60, .212, .188, .01, .06], [.40, .236, .212, .01, .07], [.20, .262, .238, .01, .08], [hem, .285, .262, .01, .09]].map(ringOf), col, 6);
      for (const side of [-1, 1]) { const L = side > 0, u = J[L ? 'upL' : 'upR'], e = J[L ? 'loL' : 'loR'], h = [Math.abs(J.hand[0]) * side, J.hand[1] + .055, J.hand[2] - .02], P = [[u[0] - side * .045, u[1] + .012, u[2] - .012, .066], [...u.map((v, k) => lerp(v, e[k], .18)), .067], [...u.map((v, k) => lerp(v, e[k], .6)), .06], [...e, .06], [...e.map((v, k) => lerp(v, h[k], .45)), .074], [...h, .104]]; let R = P.map((p, j) => { const d = unit(sub(P[Math.min(5, j + 1)], P[Math.max(0, j - 1)])), w = unit(cross([0, 0, 1], d)), v = cross(d, w); return Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, c = Math.cos(a) * p[3], f = Math.sin(a) * p[3] * (Math.sin(a) < 0 && j > 3 ? 1 + (j - 3) * .45 : 1); return [0, 1, 2].map(k => p[k] + w[k] * c + v[k] * f); }).reverse(); });
        b.on = p => { const up = L ? BONE.upL : BONE.upR, lo = L ? BONE.loL : BONE.loR, k = clamp((e[1] + .05 - p[1]) / .1), c = clamp((p[1] - u[1] + .03) / .07) * .4; return [[lo, k], [up, (1 - k) * (1 - c)], [BONE.chest, (1 - k) * c]]; }; loft(b, R, (i, t) => s.robe.map(v => v * (i % 2 ? .86 : 1.08) * (1 - t * .15)), 2); }
      { // the crown of the head
        b.on = p => { const k = clamp((p[1] - J.eye[1] + .166) / .1); return [[BONE.head, k], [BONE.chest, 1 - k]]; }; const c = [0, J.eye[1] + .014, .018], A = 20, K = 13, at = (i, k) => { const a = i / A * TAU, C = Math.cos(a); if (k < 2) return [Math.sin(a) * [.043, .046][k], J.eye[1] - [.165, .115][k], -.002 + C * (C > 0 ? .042 : [.036, .042][k])]; const e = lerp(-.8, Math.PI / 2, (k - 2) / (K - 2)), q = Math.cos(e), u = smooth(clamp((e + .14) / .19)); return [Math.sin(a) * q * lerp(.074, .083, u), c[1] + Math.sin(e) * .106, c[2] + C * q * (C > 0 ? lerp(.05, .133, u) : .102 * lerp(.62, 1, smooth(clamp((e + .8) / .75))))]; }; loft(b, Array.from({ length: K + 1 }, (_, k) => Array.from({ length: A }, (_, i) => at(i, K - k))), (i, t) => [1.02, .99, .93], 1); }
      return robes[name] = b.geo();
    }
    // how far the body reaches from the middle, by height and direction; the robe has to clear it
    const reach = (y, a, bones, dy = .07) => { let r = 0; for (let i = 0; i < n; i++) { if (Math.abs(q.p[i * 3 + 1] - y) > dy || !bones.includes(q.bi[i * 4])) continue; const x = q.p[i * 3], z = q.p[i * 3 + 2], e = Math.atan2(x, z) - a; if (Math.cos(e) > .93) r = Math.max(r, Math.hypot(x, z) * Math.cos(e)); } return r; };
    { // skirt: from the belt to the ankles, feet free. It follows the legs.
      const top = J.hip[1] + .10, hem = wren ? .30 : .34, M = 9, N = 22, prev = Array(N).fill(0), R = [];
      for (let j = 0; j <= M; j++) { const t = j / M, y = lerp(top, hem, t); R.push(Array.from({ length: N }, (_, i) => { const a = i / N * TAU, back = Math.cos(a) < 0 && !wren, base = lerp(.15, back ? .25 : .36, t ** .8), r0 = Math.max(base, reach(y, a, [0, 1, 7, 8, 9, 10]) + .018, prev[i] * .985); prev[i] = r0; const r = r0 * (1 + .075 * t * Math.sin(i * Math.PI * .5 * 1.0 + .6) + .04 * t * Math.sin(i * 2.7)), h = j === M ? (hash(i, 3, 71) - .35) * .16 : 0; return [Math.sin(a) * r, y + h, Math.cos(a) * r]; })); }
      b.on = p => { const t = smooth((top - p[1]) / (top - hem) * 1.25) * .92, k = clamp(.5 + p[0] * 2.6), kn = clamp((J.llR[1] - p[1] + .05) / .3) * .75 * Math.abs(k * 2 - 1), L = k > .5; return [[BONE.hip, 1 - t], [L ? BONE.ulL : BONE.ulR, t * (L ? k : 1 - k) * (1 - kn)], [L ? BONE.llL : BONE.llR, t * (L ? k : 1 - k) * kn], [L ? BONE.ulR : BONE.ulL, t * (L ? 1 - k : k)]]; };
      R.unshift(R[0].map(p => [p[0] * .82, p[1] + .035, p[2] * .82])); loft(b, R, (i, t) => s.robe.map(v => v * (i % 2 ? .78 : 1.12) * (1 - t * .2)), 6);
      const sash = (k, dy, w) => R[1].map((p, i) => [p[0] * k, top + dy + w * Math.sin(i / N * TAU + .8) * .02, p[2] * k]); loft(b, [sash(.9, .045, 1), sash(1.05, .03, 1), sash(1.07, -.02, 1), sash(.98, -.04, 1)], (s.band || s.rag || s.robe).map(v => v * .75), 5);
    }
    for (const side of [-1, 1]) { // wide sleeves that hang from the forearm
      const e = J[side < 0 ? 'loR' : 'loL'], h = [J.hand[0] * -side * -1, J.hand[1], J.hand[2]]; h[0] = Math.abs(J.hand[0]) * side; const d = unit(sub(h, e)), L = Math.hypot(...sub(h, e)) * .66, u = unit(cross([0, 0, 1], d)), w = cross(d, u), R = []; for (let j = 0; j <= 4; j++) { const t = j / 4; R.push(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, r = lerp(.064, .125, t * t) + (j === 4 ? (hash(i, side, 72) - .5) * .02 : 0), c = Math.cos(a) * r, f = Math.sin(a) * r * (1 + (Math.sin(a) > 0 ? 0 : t * 1.1)); return [0, 1, 2].map(k => e[k] + d[k] * (L * t - .03) + u[k] * c + w[k] * f); }).reverse()); }
      b.on = () => [[side < 0 ? BONE.loR : BONE.loL, 1]]; loft(b, R, (i, t) => s.robe.map(v => v * (1.05 - t * .3)), 2);
    }
    if (s.rag) { // a torn shawl over the shoulders
      const N = 20, R = [[1.0, 0], [.88, .4], [.6, .75], [0, 1]].map(([k, t], j) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, y = lerp(J.head[1] - .2, J.head[1] - .005, k) - (j === 3 ? hash(i, 5, 73) * .15 : 0), rx = [.075, .15, .235, .285][j], rz = [.07, .11, .165, .20][j]; return [Math.sin(a) * rx, y - Math.abs(Math.sin(a)) * [0, .03, .05, .09][j], Math.cos(a) * rz - .012]; }));
      b.on = p => { const k = clamp((Math.abs(p[0]) - .1) / .16) * .6; return [[BONE.chest, 1 - k], [p[0] < 0 ? BONE.upR : BONE.upL, k]]; }; loft(b, R, (i, t) => s.rag.map(v => v * (i % 2 ? .85 : 1.1) * (1 - t * .1)), 5);
    }
    b.on = () => [[BONE.head, 1]]; const top = J.eye[1] + .125, sk = s.skin.map(v => v * .55), o = c => ({ sky: .8, tint: c });
    if (s.hat || s.horn) { // hooked nose, sharp chin
      const y = J.eye[1], z = J.eye[2]; beam(b, [0, y - .015, z - .016], [0, y - .052, z + .038], .012, .017, 5, o(sk)); beam(b, [0, y - .052, z + .038], [0, y - .078, z + .030], .016, .004, 5, o(sk)); beam(b, [0, y - .128, z - .035], [0, y - .142, z + .008], .024, .008, 5, o(sk)); }
    if (s.hat) {
      const N = 16, c = [0, top - .035, -.015], R = [], ring = (r, y, dx, dz, w = 0) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return [c[0] + dx + Math.sin(a) * r, c[1] + y + w * Math.sin(a * 2 + .7) + w * .7 * Math.sin(a * 3), c[2] + dz + Math.cos(a) * r - y * .22]; });
      loft(b, [ring(.10, -.005, 0, 0), ring(.2, -.012, 0, 0, .012), ring(.315, -.035, 0, 0, .032)], (i, t) => s.hat.map(v => v * (1.1 - t * .25)), 5); loft(b, [ring(.121, -.01, 0, 0), ring(.117, .055, 0, 0)], s.band, 4);
      loft(b, [ring(.118, 0, 0, 0), ring(.1, .11, 0, 0), ring(.072, .24, .012, -.01), ring(.05, .35, .035, -.04), ring(.032, .42, .075, -.1), ring(.004, .43, .13, -.19)], (i, t) => s.hat.map(v => v * (i % 2 ? .9 : 1.1)), 3); }
    if (s.horn) for (const k of [-1, 1]) { const P = [[.05, .01, 0], [.16, .13, -.03], [.21, .30, -.02], [.17, .47, .05]], at = i => [P[i][0] * k, top + P[i][1] - .03, P[i][2]]; for (let i = 0; i < 3; i++) beam(b, at(i), at(i + 1), .024 - i * .005, .019 - i * .006, 6, o(s.horn)); beam(b, at(1), [.30 * k, top + .22, .06], .015, .003, 5, o(s.horn)); beam(b, at(2), [.34 * k, top + .40, .0], .013, .003, 5, o(s.horn)); beam(b, at(1), [.13 * k, top + .22, .09], .012, .003, 5, o(s.horn)); }
    if (wren) { // loose hair
      const len = name === 'pale' ? .5 : .34; b.on = p => { const t = clamp((J.eye[1] - .02 - p[1]) / .3) * .85; return [[BONE.head, 1 - t], [BONE.chest, t]]; };
      for (let i = 0; i < 15; i++) { const a = lerp(1.0, TAU - 1.0, i / 14), l = len * (.75 + hash(i, 4, 74) * .5), w = .034, R = [0, .3, .65, 1].map((t, j) => { const r = [.09, .118, .125, .135][j] + hash(i, 6, 75) * .02 + (Math.cos(a) < 0 ? t * .05 : 0), y = top - .02 - t * (l + .1), z = j < 3 ? w * (1 - t * .35) : .006; return [-1, 0, 1].map(k => { const e = a + k * z / r; return [Math.sin(e) * r * .92, y + Math.sin(t * 9 + i) * .004, Math.cos(e) * r * 1.02 - .015]; }); }); loft(b, R, s.hair.map(v => v * (.55 + hash(i, 7, 76) * .4)), 1, false); }
    }
    if (name === 'pale') { b.on = () => [[BONE.chest, 1]]; for (let i = 0; i < 6; i++) { const p = k => { const a = (k / 6 - .5) * 2.6; return [Math.sin(a) * .04, J.head[1] - .13 - Math.cos(a) * .04, .172]; }; beam(b, p(i), p(i + 1), .008 + .004 * Math.min(i, 6 - i), .008 + .004 * Math.min(i + 1, 5 - i), 4, o([1.1, 1.12, 1.25])); } }
    return robes[name] = b.geo();
  }
  // Only the hem of a robe stirs in the wind. Everything higher keeps to the body, so that a skull stays with its face and a sleeve with its hand.
  const lightVS = SKIN_VS.replace('void main(){', 'uniform vec4 uTL;uniform vec3 uTC;\nvoid main(){').replace('*uSway*uv.y', '*uSway*uv.y*(1.-smoothstep(.15,.7,position.y))').replace('vC=uAddV', '{ vec3 d=uTL.xyz-w.xyz; float r=length(d),a=max(0.,1.-r/uTL.w); l+=uTC*a*a*(.22+.95*max(dot(n,d/max(r,.01)),0.)); }\n  vC=uAddV');
  // the singers and the pale girl have bodies of their own (people.js); they stand on the same joints and move the same way
  const NEW = { singer: () => typeof SINGER_DATA !== 'undefined' && SINGER_DATA.singer, cantor: () => typeof SINGER_DATA !== 'undefined' && SINGER_DATA.cantor, pale: () => typeof PALE_DATA !== 'undefined' && PALE_DATA.pale };
  const newVS = lightVS.replace('attribute vec4 bi,bw;', 'attribute vec4 bi,bw;attribute vec3 mo;uniform float uM;').replace('vec3 r0=position;', 'vec3 r0=position+mo*uM;'), NGEO = {}; let count = 0;
  function onJoints(d) { const keep = HERO_DATA.wren; heroGeo('wren'); HERO_DATA.wren = { ...keep, J: d.J }; try { return makeHero(0); } finally { HERO_DATA.wren = keep; } }
  // name: one of the styles. far: seen across the whole plain, so the mist must not swallow it.
  function make(name, { scale = 1, far = 0, torch = 0, broom = 0, staff = 0 } = {}) {
    const id = STYLES[name].id, nd = NEW[name] && NEW[name](), S = nd ? onJoints(nd) : makeHero(id === 'rook' ? 1 : 0), bare = !nd && STYLES[name].bare, c = nd ? { g: NGEO[name] || (NGEO[name] = PEOPLE.geo(nd, name === 'pale' ? .74 : .60, .8)), t: PEOPLE.tex(nd) } : bare ? { g: masks().g, t: masks().t[0] } : paint(name), me = S.G.children[0], m = me.material, o = S.o, J = nd ? nd.J : data(id).J, light = { value: new THREE.Vector4(0, -99, 0, 1) }, tone = { value: new THREE.Vector3(1.5, .72, .28) };
    const own = m => { m.vertexShader = lightVS; m.uniforms.uTL = light; m.uniforms.uTC = tone; if (far) m.uniforms.uFar = { value: far }; };
    me.geometry = c.g; m.uniforms.map = { value: c.t }; own(m); if (nd) { const uM = m.uniforms.uM = { value: 0 }, uF = PEOPLE.face(m, nd), k = count++ * 1.7, sync = S.sync; m.vertexShader = newVS; m.side = nd && name !== 'pale' ? THREE.FrontSide : THREE.DoubleSide; m.needsUpdate = true; if (uF) { uF.value = 1; let sings = 1; S.face = i => { sings = i ? 0 : 1; uF.value = sings; }; S.sync = () => { const t = U.uTime.value * 1.15 + k; uM.value = sings * clamp(.26 + .20 * Math.sin(t) + .10 * Math.sin(t * 2.7 + 1)); sync(); }; } } else { const rm = mat(TEX.robe, { raw: 1, double: 1, sway: .05 }); rm.uniforms.uB = m.uniforms.uB; own(rm); const r = new THREE.Mesh(robe(name), rm); r.frustumCulled = false; S.G.add(r); } S.G.scale.setScalar(scale); S.name = name; S.light = light; S.tone = tone; S.lamp.visible = false;
    const wood = (fn, parent) => { const b = new Batch(); fn(b); const k = mat(TEX.robe, { raw: 1, double: 1 }); if (far) k.uniforms.uFar = { value: far }; const w = new THREE.Mesh(b.geo(), k); w.frustumCulled = false; parent.add(w); return w; }, W = { sky: .8, tint: [.34, .24, .17] };
    const grip = new THREE.Group(); grip.position.set(J.hand[0] - J.loR[0], J.hand[1] - J.loR[1] + .02, J.hand[2] - J.loR[2]); o.loR.add(grip); S.grip = grip; S.tip = new THREE.Vector3();
    if (bare) S.face = i => { m.uniforms.map.value = masks().t[i]; };
    if (torch) { wood(b => { beam(b, [0, -.28, 0], [0, .52, 0], .015, .02, 5, W); beam(b, [0, .5, 0], [0, .64, 0], .035, .055, 6, { sky: .8, tint: [.16, .12, .1] }); }, grip); S.end = .72; }
    if (staff) { wood(b => { beam(b, [0, -.78, 0], [0, .75, 0], .018, .02, 5, W); for (const [a, c, r0, r1] of [[[0, .72, 0], [.12, .86, 0], .018, .013], [[.12, .86, 0], [.05, 1.0, 0], .013, .004], [[0, .72, 0], [-.12, .86, 0], .018, .013], [[-.12, .86, 0], [-.05, 1.0, 0], .013, .004]]) beam(b, a, c, r0, r1, 5, W); }, grip); S.end = .88; }
    if (broom) { S.broom = wood(b => { beam(b, [0, 0, -.7], [0, .03, 1.15], .02, .017, 6, W); beam(b, [0, 0, -.68], [0, 0, -.78], .03, .055, 7, { sky: .8, tint: [.5, .22, .12] }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .025 + .09 * Math.sqrt(i / 16); beam(b, [Math.cos(a) * r * .4, Math.sin(a) * r * .4, -.76], [Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.3 - .03, -1.32 - hash(i, 8, 77) * .16], .016, .005, 4, { sky: .8, tint: [.42 + hash(i, 9, 78) * .16, .31, .17] }); } }, o.hip); S.broom.position.set(0, -.1, .04); }
    // Holds a torch or staff upright whatever the arm does. Call after changing joints.
    S.settle = () => { S.plumb(grip); S.sync(); if (S.end) S.tip.set(0, S.end, 0).applyMatrix4(grip.matrixWorld); };
    const PALM = ['loR', 'loL'].map((b, i) => new THREE.Vector3((i ? 1 : -1) * Math.abs(J.hand[0]) - J[b][0], J.hand[1] - J[b][1], J.hand[2] - J[b][2])), PV = new THREE.Vector3();
    // The place between the two hands, where a candle is held. Call after settle.
    S.between = v => { o.loL.updateWorldMatrix(true, false); return v.copy(PALM[0]).applyMatrix4(o.loR.matrixWorld).add(PV.copy(PALM[1]).applyMatrix4(o.loL.matrixWorld)).multiplyScalar(.5); };
    // The palm of one hand (0 right, 1 left), in the world.
    S.palm = (i, v) => v.copy(PALM[i]).applyMatrix4((i ? o.loL : o.loR).matrixWorld);
    // a: 0 hangs, 1 lifted straight up, both arms or one
    S.arm = (i, x, z, bend, k = 1) => { S.bend(i ? o.upL : o.upR, x, 0, (i ? 1 : -1) * z, k); S.bend(i ? o.loL : o.loR, -bend, 0, 0, k); };
    S.ride = (T, k) => { o.hip.rotation.set(.12, 0, 0); o.hip.position.y = J.hip[1]; o.chest.rotation.set(.42 + Math.sin(T * 1.3 + k) * .04, 0, 0); o.head.rotation.set(-.42, Math.sin(T * .5 + k) * .25, 0); for (const [u, l, s] of [[o.ulR, o.llR, -1], [o.ulL, o.llL, 1]]) { u.rotation.set(-1.02, 0, s * .16); l.rotation.set(1.45 + Math.sin(T * 1.7 + s + k) * .07, 0, 0); } S.arm(0, -1.02, -.16, .22); S.arm(1, -1.18, -.16, .16); o.x.rotation.x = -.9 + Math.sin(T * 6 + k) * .12; S.sync(); };
    return S;
  }
  return { make };
})();
