// level5.js: The Drowned Cathedral. A valley with a stone face at its end, a way in through the mouth, a round hall with a sealed hole, and what stands in the water far below.
// Layers lie above each other, so everything here asks for the height too: the valley and the hall above y = -6, the cathedral below.
// giant-face.js holds the wall, cathedral.js the building, ring.js the nine in the hall, level5-life.js all that moves.
U.uGrade.value.set(1.0, .98, .90); U.uGradeK.value = .55; U.uFogIn.value.set(.020, .014, .010); _s = 71; CAVE_Z = -69.6; WALL = 24; keepRoof = true;
const HOLE = { x: 0, z: -85, r: 1.3, y: 5.81, plat: 8.3, room: 6.7, low: -10.75, neck: -4.25 }, HR = (x, z) => Math.hypot(x - HOLE.x, z - HOLE.z), EMB = [1.45, .60, .19], DEEP = -6; FLAME = EMB;
const wayX = z => 5 * Math.sin((z - 6) * .055) * smooth((z + 2) / 25);
OPEN = [[0, 92, 0, -30, 46, 0, 0]]; WAYS = []; for (let z = 92; z > -18; z -= 5) WAYS.push([wayX(z), z, wayX(z - 5), z - 5]);
CAVES = [[0, -60, 0, -73, 2.5, 6.78, 5.75, 5.4], [0, -85, 0, -85, 12, 5.75, 5.75, 9.5], [-14.6, -81, -14.6, -81, 5, 5.75, 5.75, 6], [14.6, -89, 14.6, -89, 5, 5.75, 5.75, 6]];
const lowDig = (x, z) => HOLE.low + (noise(x * .8, z * .8, 77) - .5) * .12;
dig = (x, z, f) => { const d = HR(x, z), y = HOLE.y - .12; return d < 7.15 && !(z > -78.4 && Math.abs(x) < 1.6) ? lowDig(x, z) : d < 10 ? y : lerp(y, f, smooth((d - 10) / 1.6)); };

/* ---------- where you are: floors and ceilings by height ---------- */
const ROOMS5 = [[-12.9, 12.9, -75, 9], [-27, 27, -27, -15], [-15.2, -12, -55.2, -52.8], [-31, -15, -63, -45], [12, 15.2, -43.2, -40.8], [15, 29, -50, -34]], inRoom = (x, z) => ROOMS5.some(r => x > r[0] && x < r[1] && z > r[2] && z < r[3]), corridor = (x, z) => Math.abs(x) < .8 && z > -80.2 && z < -74.9;
const inThroat = (x, z) => z < FACE.z + 9 && z > -71 && FACE.floor(x, z) !== null, SWIM = 1.25; // SWIM: how deep your feet hang when you float
const lowFloor = (x, z) => HR(x, z) < 7.15 && z < -79.3 ? cave(x, z)[1] : z < -79.3 ? HOLE.low : z < -75 ? CA.LOFT : Math.max(CA.F, WATER.y - CA.F > SWIM + .1 ? WATER.y - SWIM : CA.F);
const lowRoof = (x, z, y) => { if (HR(x, z) < 1.02) return 40; if (z < -75) return corridor(x, z) && HR(x, z) > 5.6 ? -7.4 : HOLE.neck - .3 - Math.max(0, HR(x, z) - 2) * .55; if (Math.abs(x) > 29.5 || (x > 13 && z < -28) || (x < -13 && z < -28)) return -19.8; if (Math.abs(x) > 5 && z < -63 && y > CA.GAL - .5) return lerp(CA.LOFT + 3.1, -13.4, clamp((z + 69) / 6)); if (Math.abs(x) > 5.6 && (z < -27 || z > -15)) return y > CA.GAL - .5 ? -13.2 : -17.9; return -7.2; };
UNDER = (x, z, y) => y < DEEP || inThroat(x, z) || cave(x, z)[0] < 0;
skyAt = (z, x) => cave(x, z)[0] < .6 ? 0 : 1;

/* ---------- the valley ---------- */
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i * CELL - HALF, z = j * CELL + N0; let h = noise(x * .08, z * .08, 1) * 2.2 + noise(x * .3, z * .3, 2) * .6 - 1; h = lerp(h, 0, smooth(1.6 - Math.abs(x - wayX(z)) / 5)); h = lerp(h, .1, smooth(1.8 - Math.hypot(x - FACE.pyre[0], z - FACE.pyre[2]) / 8)); h = lerp(h, -.1, smooth((-2 - z) / 8)); const e = Math.abs(x) - 50 + noise(z * .1, 3, 5) * 6; if (e > 0) h += smooth(e / 16) * (18 + noise(x * .15, z * .15, 6) * 9); const s = z - 90; if (s > 0) h += smooth(s / 6) * 5 * smooth(Math.abs(x) / 9); if (z < -40) h = 30; HG[j * GW + i] = h; }
{ const P = (i, j) => [i * CELL - HALF, HG[j * GW + i], j * CELL + N0], nor = (i, j) => { const g = (a, b) => HG[clamp(b, 0, NZ) * GW + clamp(a, 0, NX)]; return unit([g(i - 1, j) - g(i + 1, j), 2 * CELL, g(i, j - 1) - g(i, j + 1)]); };
  for (let j = 32; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = i * CELL - HALF + 1, z = j * CELL + N0 + 1, hs = [P(i, j)[1], P(i + 1, j)[1], P(i, j + 1)[1], P(i + 1, j + 1)[1]], steep = Math.max(...hs) - Math.min(...hs), d = Math.abs(x - wayX(z)), b = B(steep > 1.9 ? 'rock' : d < 2.4 ? 'flag' : d < 4 + noise(x * .4, z * .4, 8) * 3 ? 'path' : 'litter'); const v = (a, c) => { const p = P(a, c); b.v(p, nor(a, c), [p[0] / 2, -p[2] / 2], age(p[0], 0, p[2]), 1); }; v(i, j); v(i, j + 1); v(i + 1, j); v(i + 1, j); v(i, j + 1); v(i + 1, j + 1); } }
for (const [z, a, b] of [[74, 2.2, 1.6], [58, 3.6, 2.4], [42, 6.6, 5.8], [26, 2.2, 6.8], [10, 6.4, 3.4]]) for (const s of [-1, 1]) { const x = wayX(z) + s * 5.4, h = s < 0 ? a : b, y = groundH(x, z) - .4; column(x, z, y, y + h, .75, h > 5); }
for (let i = 0; i < 70; i++) { const x = range(-46, 46), z = range(-14, 84); if (Math.abs(x - wayX(z)) < 4 || Math.hypot(x - FACE.pyre[0], z - FACE.pyre[2]) < 9) continue; const s = range(.25, i % 9 ? .8 : 1.7), y = groundH(x, z); box(x - s, y - .4, z - s * .8, x + s * range(.8, 1.4), y + s * range(.5, 1.1), z + s, 'rock'); }
{ const [x, y, z] = FACE.pyre; for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283; beam(B('rock'), [x + Math.cos(a) * 5.2, y - .6, z + Math.sin(a) * 5.2], [x + Math.cos(a) * 4.9, y + .9 + hash(i, 3) * .5, z + Math.sin(a) * 4.9], .95, .6, 5); } for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 3.2; beam(B('bark'), [x + Math.cos(a) * r, y, z + Math.sin(a) * r], [x - Math.cos(a) * .4, y + 2.2 + hash(i, 5) * 1.8, z - Math.sin(a) * .4], .3, .2, 5, { k: .7 }); } }
for (let i = 0, n = 0; i < 900 && n < 150; i++) { const x = range(-70, 70), z = range(-14, 94), d = Math.abs(x - wayX(z)); if (d < 15 + 12 * smooth((90 - z) / 40) || Math.hypot(x - FACE.pyre[0], z - FACE.pyre[2]) < 13 || (x > -44 && x < -8 && z < 24)) continue; n++; const y = groundH(x, z), k = range(.8, 1.35); beam(B('bark'), [x, y - .6, z], [x, y + 5 * k, z], .34 * k, .2, 6); posts.push({ x, z, r: .36 * k, y0: y - 1, y1: y + 9, tree: 1 }); for (let q = 0; q < 3; q++) card(B('pine'), x, y + 1.2, z, 5.4 * k, 10.5 * k, q * 1.05 + i, { tint: [.8, .9, .8], sky: 1, n: [Math.sin(q), .8, Math.cos(q)] }); }
for (const [x, z] of [[-13, 52], [15, 34], [12, 66], [-16, 12], [22, 8]]) { const y = groundH(x, z), o = { k: .8 }; posts.push({ x, z, r: .4, y0: y - 1, y1: y + 6, tree: 1 }); beam(B('bark'), [x, y - .5, z], [x + .4, y + 4, z], .4, .25, 6, o); beam(B('bark'), [x + .4, y + 3.9, z], [x - .2, y + 8.4, z - .4], .25, .05, 5, o); for (let i = 0; i < 6; i++) { const a = i * 1.9, h = 2.6 + i * .8; beam(B('bark'), [x + .2, y + h, z], [x + Math.cos(a) * 2.2, y + h + 1.8, z + Math.sin(a) * 1.6], .13, .02, 4, o); } }
buildGround(false); MAT.white = mat(TEX.white);

/* ---------- the hall behind the face ---------- */
for (const s of [-1, 1]) box(s > 0 ? 4.7 : -5.4, 5, -68, s > 0 ? 5.4 : -4.7, 15, -52, 'path', { sky: 0, k: .5, tint: [.62, .36, .20], ghost: 1 }); // rock behind the fine cracks of the throat
{ const z = -70.9, f = 6.7; archWall('x', 0, z - .5, 2.0, f + 2.0, f + 7, .9, { sky: 0 }); for (const s of [-1, 1]) box(s > 0 ? 2 : -5.2, f - 1, z - .5, s > 0 ? 5.2 : -2, f + 7, z + .4, 'brick', { sky: 0 }); box(-2.6, f - .6, z - 1.4, 2.6, f + .07, z + .6, 'flag', { sky: 0 }); } // the joint between the throat and the rock
const FOUNT = [[-15.4, -80.6], [15.4, -89.4]].map(([x, z]) => [x, cave(x, z)[1] + .02, z]); for (const q of FOUNT) fountain(...q);
{ // the round floor around the hole: worn flagstones, and two carved bands
  const { x, z, y, r, plat } = HOLE, n = 40, R = [r, 1.75, 2.5, 3.3, 4.2, 5.2, 6.2, 7.2, plat], P = (a, q, h = 0) => [x + Math.sin(a) * q, y + h, z + Math.cos(a) * q], f = B('flag'), c = B('carved');
  for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = [P(a, R[k]), P(a, R[k + 1]), P(b, R[k + 1]), P(b, R[k])], band = k === 0 || k === 5; quad(band ? c : f, ...p, band ? [[i / 4, 0], [i / 4, 1], [(i + 1) / 4, 1], [(i + 1) / 4, 0]] : p.map(q => [q[0] / 2, -q[2] / 2]), { sky: 0, k: band ? .85 : 1, tint: [1.02, .94, .88], n: [0, 1, 0] }); }
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; quad(f, P(a, plat, -.3), P(b, plat, -.3), P(b, plat), P(a, plat), [[i, 0], [i + 1, 0], [i + 1, .2], [i, .2]], { sky: 0 }); quad(c, P(b, r, -.42), P(a, r, -.42), P(a, r), P(b, r), [[i / 4, 0], [(i + 1) / 4, 0], [(i + 1) / 4, .4], [i / 4, .4]], { sky: 0, k: 1.2 }); }
  const w = .2; for (let u = -plat; u < plat - .01; u += w) { const m = u + w / 2, o = Math.sqrt(Math.max(.01, plat * plat - m * m)), h = Math.abs(m) < r ? Math.sqrt(r * r - m * m) : 0; for (const s of h ? [-1, 1] : [0]) boxes.push({ x0: x + u, x1: x + u + w, y0: y - .9, y1: y, z0: z + (s === 0 ? -o : s > 0 ? h : -o), z1: z + (s === 0 ? o : s > 0 ? o : -h), hid: 1 }); }
}
{ // the shaft, narrow at the top, and the room it opens into. The door in its south side leads to the organ loft.
  const { x, z, y } = HOLE, D = y + .94, prof = [[y - .42, 1.3], [-2.2 + D, 1.42], [-3.4 + D, 1.36], [-4.8 + D, 1.5], [-6.2 + D, 1.38], [-7.6 + D, 1.52], [-9 + D, 1.44], [-10.2 + D, 1.6], [-11 + D, 2.1], [-11.5 + D, 3.2], [-12 + D, 4.5], [-12.7 + D, 5.7], [-13.6 + D, 6.4], [-14.8 + D, 6.7], [-16.2 + D, 6.75], [-17.9 + D, 6.8]], n = 36, b = B('rock');
  const P = (k, i) => { const [h, r] = prof[k], a = (i % n) / n * 6.2832, j = k ? 1 + (noise(Math.cos(a) * 2 + 9, (h - D) * .8 + Math.sin(a) * 2, 78) - .5) * (k > 8 ? .16 : .22) : 1; return [x + Math.sin(a) * r * j, h + (k > 7 && k < 13 ? (noise(a * 3, k, 79) - .5) * .5 : 0), z + Math.cos(a) * r * j]; };
  for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < n; i++) { if (k > 11 && (i === 0 || i === n - 1)) continue; const p = [P(k + 1, i + 1), P(k + 1, i), P(k, i), P(k, i + 1)]; tri(b, [p[0], p[1], p[2]], [[0, 0], [1, 0], [1, 1]], { sky: 0, k: 1.35 }); tri(b, [p[0], p[2], p[3]], [[0, 0], [1, 1], [0, 1]], { sky: 0, k: 1.35 }); }
  // buildGround leaves out the squares of floor that lie half in the room and half under the hall: here they are laid at the height of the room, up to the wall
  for (let X = x - 9; X < x + 9; X++) for (let Z = z - 9; Z < z + 9; Z++) { const c = [[X, Z], [X + 1, Z], [X, Z + 1], [X + 1, Z + 1]], low = c.filter(q => HR(...q) < 7.15).length; if (!low || low === 4 || (X >= -2 && X < 2 && Z >= -79)) continue; // not over the steps in the doorway
    const F = c.map(q => [q[0], lowDig(...q), q[1]]), uv = p => [p[0] / 2, p[2] / 2], o = { sky: 0, k: 1.1 }; for (const t of [[0, 2, 1], [1, 2, 3]]) tri(B('path'), t.map(i => F[i]), t.map(i => uv(F[i])), o); }
  // small cuts, all round the wall
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g = cv.getContext('2d'); g.strokeStyle = '#efe6d2'; for (let row = 0; row < 7; row++) for (let q = 0; q < 26; q++) { const X = 6 + q * 19.4 + hash(q, row, 81) * 4, Y = 6 + row * 17.5 + hash(row, q, 82) * 3; if (hash(q, row, 83) > .93) continue; for (let i = 0; i < 5; i++) { g.lineWidth = 1 + hash(i, q, row) * .8; g.globalAlpha = .55 + hash(q, i, row) * .45; const X0 = X + i * 2.9 + (i > 2 ? 2 : 0); g.beginPath(); g.moveTo(X0, Y + hash(i, row, 84) * 2); g.lineTo(X0 + (hash(i, q, 85) - .5) * 2, Y + 11 + hash(i, q, 86) * 2); g.stroke(); } }
  const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.wrapS = THREE.RepeatWrapping; FINE.add(t); TEX.cuts = t; MAT.cuts = mat(t, { cut: .3, double: 1 });
  { const at = (i, h) => { const k = h > prof[14][0] ? 13 : 14, p = P(k, i), q = P(k + 1, i), t = (h - p[1]) / (q[1] - p[1]), e = [lerp(p[0], q[0], t), h, lerp(p[2], q[2], t)], l = Math.hypot(e[0] - x, e[2] - z), m = 1 - .07 / l; return [x + (e[0] - x) * m, h, z + (e[2] - z) * m]; }, H = [HOLE.low + .32, prof[14][0], HOLE.low + 2.45];
    for (let i = 1; i < n - 1; i++) for (let j = 0; j < 2; j++) { const v = h => (h - H[0]) / (H[2] - H[0]), u = i / 6; quad(B('cuts'), at(i + 1, H[j]), at(i, H[j]), at(i, H[j + 1]), at(i + 1, H[j + 1]), [[u + 1 / 6, v(H[j])], [u, v(H[j])], [u, v(H[j + 1])], [u + 1 / 6, v(H[j + 1])]], { sky: 0, tint: [.85, .80, .70] }); } }
  // the way out of it: a short passage, and steps down to the loft
  const f = HOLE.low, o = { sky: 0 }; for (const s of [-1, 1]) cbox(s > 0 ? 1.12 : -2, f - 1.8, -79.4, s > 0 ? 2 : -1.12, f + 3.6, -76.6, 'cs', o); cbox(-2, f + 3, -79.4, 2, f + 3.8, -76.6, 'cs', o); cbox(-1.12, f - 1.6, -79.7, 1.12, f + .08, -78.98, 'cs', o); for (let i = 0; i < 3; i++) cbox(-1.12, CA.LOFT - .3, -78.98 + i * .4, 1.12, f - .31 * (i + 1), -78.58 + i * .4, 'cs', o); cbox(-1.12, CA.LOFT - .5, -77.85, 1.12, CA.LOFT, -74.9, 'cs', { ...o, top: 'cf' });
}
for (let i = 0; i < 4; i++) { const a = .785 + i * 1.571; brazier(HOLE.x + Math.sin(a) * 6.6, HOLE.y, HOLE.z + Math.cos(a) * 6.6, .95); }
for (let i = 0; i < 9; i++) { const a = .35 + i * .698, X = Math.sin(a) * 10.4, Z = HOLE.z + Math.cos(a) * 10.4, c = cave(X, Z); if (c[0] > -.9 || Math.abs(X) < 3 && Z > HOLE.z + 6 || Math.abs(Math.abs(X) - 10) < 2.4 && (X < 0 ? Math.abs(Z + 81) < 3.4 : Math.abs(Z + 89) < 3.4)) continue; slabUp(X, Z, 3 + hash(i, 5) * 1.6, .5, a, c[1]); }
lamp3(0, HOLE.y + 6.3, HOLE.z + 1, 17, [.78, .80, .92], 1.5); lamp3(0, 9.4, -73.4, 8, EMB, .7);
buildCathedral(); buildRooms(); furnish(); bakeWindows();
WATERS.push(WATER.pool = { x0: -31, x1: 31, z0: CA.Z0, z1: 9, y: WATER.y });

/* ---------- what is hidden here ---------- */
const CRYSTAL5 = [[4.6, 82, 1, 'in the valley'], [-4.6, -77.6, 6.6, 'in the round hall'], [-10.4, -72.4, -11.6, 'on the organ loft'], [9.2, -17.4, -27.6, 'by the crossing']];
const SECRETS = [
  [400, "Pilgrim's last coin", 'coin'], [401, 'Chip of a stone tooth', 'shard'], [402, "Rope-maker's ring", 'ring'], [403, 'Key from the ashes', 'key'], [404, "Singer's cup", 'cup'], [405, 'Bead from an open hand', 'bead'],
  [406, "Organist's little bell", 'bell'], [407, 'Glass eye of a saint', 'bead'], [408, 'Face that was never finished', 'mask'], [409, 'Slate the water could not clean', 'tablet'], [410, 'Antler from the font', 'antler'], [411, 'Angel made of candle ends', 'idol']
];
const LOW5 = HOLE.low + .8, LYING = [['match', 2.6, -82.2, LOW5], ['match', 3.6, -84, LOW5], ['match', 1.9, -80.8, LOW5], ['match', -3.4, -82.4, LOW5], ['match', -4.2, -84.2, LOW5], ['match', -2.4, -80.8, LOW5], ['feather', 4.4, -86.4, LOW5], ['feather', -4.4, -87, LOW5], ['feather', 1.2, -80.2, LOW5], ['match', 1.6, -89.9, LOW5], ['mushroom', -2.2, -90.2, LOW5],
  ['feather', -13, 50, 1], ['feather', 15.8, 32.4, 1], ['feather', -15, 13, 1], ['mushroom', 22.4, 70, 2], ['mushroom', -20, 60, 2], ['mushroom', 24, 18, 2], ['feather', 9.5, -58, -16], ['mushroom', -9.4, -36, -16], ['feather', 16, -17, -27], ['mushroom', -10.8, -2, -27]];
const HIDES = [
  ['slab', 9, 75.4, 1, .3, 400], ['leaves', 27.5, -14.5, 1, 0, 401], ['leaves', -23.4, 68.6, 2, 0, 402], ['urn', FACE.pyre[0] + 8.4, FACE.pyre[2] - 3.6, 1, 0, 403], ['chest', -17.6, -79, 6.4, E_, 404], ['urn', 17.4, -86.6, 6.4, 0, 405],
  ['chest', 9.6, -73.9, -11.4, 0, 406], ['urn', 11.2, -52.4, -16.8, 0, 407], ['chest', -29.8, -54, -27.6, E_, 408], ['stone', 28.88, -46, -26.5, W_, 409], ['chest', 25.6, -18.2, -27.6, W_, 410], ['urn', -4.5, -9, -18.3, 0, 411],
  ['urn', 4.6, 86, 2, 0, 'match'], ['urn', -4.8, 57, 1, 0, 'match'], ['urn', 9.4, 44.6, 1, 0, 'match'], ['urn', -9.6, -71, -11.4, 0, 'match'], ['urn', 10.8, -34, -16.8, 0, 'match'], ['urn', -10.9, -20, -27.6, 0, 'match'], ['urn', 4.6, -4, -27.4, 0, 'match'], ['urn', 16.4, -35.4, -27.6, 0, 'match']
];
const VAL = { sun: [.05, .07, .11], lamp: 1, shaft: [.3, .7, .65] }, MOODS = [
  { ...VAL, name: 'Watch fire', fog: [.020, .027, .046], top: [.010, .014, .030], amb: [.13, .17, .25], far: 150, moon: 0 },
  { ...VAL, name: 'Pale night', fog: [.036, .046, .066], top: [.014, .020, .040], amb: [.17, .21, .29], far: 130, moon: .6 },
  { ...VAL, name: 'Smoke', fog: [.040, .032, .028], top: [.012, .010, .012], amb: [.12, .13, .17], far: 100, moon: 0 }
];
const high5 = p => p.y > DEEP, PLACES = [
  { n: 'The long way in', t: p => high5(p) && p.z > 60 && p.z < 88 }, { n: 'The watch fire', t: p => high5(p) && Math.hypot(p.x - FACE.pyre[0], p.z - FACE.pyre[2]) < 12 }, { n: 'The stone face', t: p => high5(p) && p.z < -8 && p.z > -26 }, { n: 'The throat', t: p => high5(p) && p.z < -44 && p.z > -70 && inThroat(p.x, p.z) },
  { n: 'The round hall', t: p => high5(p) && p.z < -74 && HR(p.x, p.z) < 11 }, { n: 'Under the lid', t: p => p.y < -8 && HR(p.x, p.z) < 6 }, { n: 'The organ loft', t: p => p.y < DEEP && p.y > -14 && p.z > -75 && p.z < -67 }, { n: 'The drowned nave', t: p => p.y < -16.5 && Math.abs(p.x) < 5 && p.z > -68 && p.z < -28 },
  { n: 'The great bell', t: p => p.y < DEEP && Math.hypot(p.x + 19.5, p.z + 21) < 6 }, { n: 'The hall of statues', t: p => p.y < -20 && p.x < -15.5 && p.z < -44 }, { n: 'The drowned book', t: p => p.y < -20 && p.x > 15.5 && p.z < -33 }, { n: 'The last altar', t: p => p.y < -20 && Math.abs(p.x) < 5 && p.z > -6 }
];
const MARK = { 'The long way in': [wayX(74), 74], 'The watch fire': [FACE.pyre[0], FACE.pyre[2]], 'The stone face': [0, -20], 'The throat': [0, -55], 'The round hall': [0, -78], 'Under the lid': [0, -84], 'The organ loft': [0, -71], 'The drowned nave': [0, -48], 'The great bell': [-19.5, -21], 'The hall of statues': [-23, -54], 'The drowned book': [22, -42], 'The last altar': [0, 1] }, SPOTS = {};
for (const [x, z] of [[-12, 34], [13, 50], [-9, 66], [16, 20]]) GLADES.push([x, groundH(x, z), z]);
let L5 = null; // what moves here (level5-life.js)
const LV = {
  n: 5, name: 'The Drowned Cathedral', enter: 'Step out of the portal', intro: 'Level 5. At the end of the valley a face is cut into the rock, as tall as a hill, and a fire burns in its mouth.',
  start: [wayX(90), 90, .03], cam: [0, 3.2, 86, .11, 0], mood: 0, lamp: true, lampC: [.80, .68, .52], flame: 0xffa040, creatures: true, calm: true, test: 1, far: 420, ambIn: [.050, .043, .040], fountains: FOUNT, foe: 'people',
  signs: [], still: p => p.y < DEEP || p.z < -40, shy: p => p.y < -20 && p.z > -10 && Math.abs(p.x) < 9 ? [0, lowFloor(0, -13), -13] : null, wait: p => p.y < DEEP ? 15 : 0,
  cap: 14.4, top: 15.5, out: (x, z) => z > 93 || z < -99 || (z > -72 && Math.abs(x) > 46),
  solid(x, z, y) {
    if (y < DEEP) { const d = HR(x, z); if (z < -78.6 || (z < -74.9 && !inRoom(x, z))) return corridor(x, z) ? false : y > HOLE.neck - 1.2 ? d > .98 : d > 5.75; if (z < -74.9) return !corridor(x, z); return !inRoom(x, z); }
    if (z < -70.8) { const c = cave(x, z), d = HR(x, z); if (c[0] >= 0) return true; if (y < HOLE.y - 1.66) return d > .98; return c[2] - y < 2.3; }
    if (Math.hypot(x - FACE.pyre[0], z - FACE.pyre[2]) < 6.4 && y < 6) return true;
    if (z < FACE.z + 21 * FACE.s) { if (FACE.solid(x, z, y)) return true; const f = FACE.floor(x, z); if (f !== null && f > y + .95) return true; if (z < FACE.z) return f === null || y > f + 3.4; } return false; },
  roof(x, z, y = 0) { if (y < DEEP) return lowRoof(x, z, y); if (inThroat(x, z)) return FACE.floor(x, z) + 5.6; const c = cave(x, z), d = HR(x, z); if (c[0] >= 0) return 99; return d < 7.2 && d > 1.02 && y < HOLE.y - 7 ? HOLE.neck - .3 - Math.max(0, d - 2) * .55 : c[2]; },
  floor(x, z, y = 0) { return y < DEEP ? lowFloor(x, z) : inThroat(x, z) ? FACE.floor(x, z) : cave(x, z)[1]; },
  ground(x, z) { const f = FACE.floor(x, z); return f === null ? -99 : f; }, // the tongue lies on the open ground
  below: p => p.y < DEEP, inside: p => UNDER(p.x, p.z, p.y) ? 1 : 0, surf: p => p.y < DEEP || UNDER(p.x, p.z, p.y) ? 'stone' : Math.abs(p.x - wayX(p.z)) < 2.4 ? 'stone' : surfaceAt(p.x, p.z), brook: p => p.y < DEEP ? .25 : Math.max(0, ...FOUNT.map(q => clamp(1 - Math.hypot(p.x - q[0], p.z - q[2]) / 12))) * .5,
  event: (id, quiet, who) => { if (RING5) RING5.event(id, quiet, who); if (L5) L5.event(id, quiet, who); },
  mist: () => [range(-44, 44), range(-16, 84)], motes: [0, -300], shaft: [0, -200, -300], lights: [], crows: () => { const z = 42, x = wayX(z) - 5.4, a = rnd() * 6.28; return [x + Math.cos(a) * .6, groundH(x, z) + 6.5, z + Math.sin(a) * .6]; },
  path: () => { const L = []; for (let z = 88; z > -10; z -= 6) L.push([wayX(z), z]); return L; },
  mapColor(x, z, h, T) { if (z < -70) { const c = cave(x, z); if (c[0] >= 0) return [12, 10, 9]; const d = HR(x, z); return d < HOLE.r ? [20, 16, 14] : d < HOLE.plat ? [140, 122, 96] : [92, 80, 66]; } if (z < FACE.z + 14) return inThroat(x, z) || FACE.floor(x, z) !== null ? [200, 120, 60] : [70, 62, 52]; const q = Math.hypot(x - FACE.pyre[0], z - FACE.pyre[2]); if (q < 5.5) return [240, 150, 60]; if (h > 7) return [14, 18, 24]; return T.ruins(x, z, h, Math.abs(x - wayX(z)) < 2.4 ? [128, 126, 112] : [58, 68, 60], [26, 38, 32]); }
};
if (typeof window !== 'undefined') window.LV5 = LV;
