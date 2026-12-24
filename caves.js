// caves.js: land made of cliffs and caves, shared by level 2 and later. A level fills in OPEN, CAVES, MOUTHS and WAYS, then calls layGround() and buildGround().
// OPEN and CAVES are capsules from (ax, az) to (bx, bz) with a radius and a floor height at each end; caves add a ceiling height. MOUTHS join the two: a gate facing south at x, z.
let OPEN = [], CAVES = [], MOUTHS = [], WAYS = [], CAVE_Z = 13.5, WALL = 23; // no cave reaches further south than CAVE_Z
let pit = () => false, LID = null, SHAFT = null, PITS = false, rim = () => false; // rim: where a level builds the wall of its pit itself. pit: where a cave is open to the sky
let UNDER = null;                                               // a level with floors above each other says itself what is underground: (x, z, y)
let keepRoof = false, dig = (x, z, f) => f, hot = () => false;                    // a level can carve its cave floors, and say where lava runs
const VIOLET = [.95, .3, 1.35], EMBER = [1.5, .47, .13], RED = [1.4, .22, .12], TEAL = [.2, .95, 1], MOONBLUE = [.3, .55, 1.35];
const seg2 = (s, x, z) => { const L = (s[2] - s[0]) ** 2 + (s[3] - s[1]) ** 2, t = L ? clamp(((x - s[0]) * (s[2] - s[0]) + (z - s[1]) * (s[3] - s[1])) / L) : 0; return [Math.hypot(x - lerp(s[0], s[2], t), z - lerp(s[1], s[3], t)) - s[4], t]; };
// Signed distance to the nearest edge (negative inside), with floor and ceiling blended between the shapes.
function field(list, x, z) { let d = 99, f = 0, h = 0, w = 0; for (const s of list) { const [e, t] = seg2(s, x, z), k = Math.max(0, 2 - e) ** 3 + 1e-9 / (1 + e * e); d = Math.min(d, e); f += lerp(s[5], s[6], t) * k; h += (s[7] || 0) * k; w += k; } return [d, f / w, h / w]; }
const wob = (x, z, s) => (noise(x * .35, z * .35, s) - .5) * 1.5;
function caveAt(x, z) { // [distance to wall, floor, ceiling]
  const [e, f0, h] = field(CAVES, x, z), d = e + wob(x, z, 31) * clamp((-e + .6) / 2 + .3); let f = f0 + (noise(x * .4, z * .4, 32) - .5) * .35;
  const f1 = f; f = dig(x, z, f); const up = keepRoof ? f1 : f; // keepRoof: digging does not pull the ceiling down with it
  const t = clamp(-d / 3.1), roof = d >= 0 ? up - .4 : up + h * (1 - (1 - t) ** 2.4) ** .417 + (noise(x * .5, z * .5, 33) - .5) * h * .16 * t; return [d, f, roof];
}
// Which places are underground. In a gate, the passage counts as cave from the gate's front.
const gateAt = (x, z) => MOUTHS.find(m => Math.abs(x - m[0]) < 2.3 && z <= m[1] && z > m[1] - 2.2);
const pastGate = (x, z) => MOUTHS.some(m => Math.abs(x - m[0]) < 7 && z > m[1] - 1 && z < m[1] + 7);
const CV = new Map(), CSTEP = .5; // a fine grid of cave floor and ceiling, worked out once and read between the points
const cgrid = (i, j) => { const k = (i + 400) * 1000 + j + 400; let v = CV.get(k); if (!v) CV.set(k, v = caveAt(i * CSTEP, j * CSTEP)); return v; };
const OUT = [9, -50, -50];
function cave(x, z) {
  const g = gateAt(x, z); if (g) return [-1, g[2] + .08, g[2] + 5.2]; if (z > CAVE_Z || pastGate(x, z)) return OUT;
  const a = x / CSTEP, b = z / CSTEP, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, p = cgrid(i, j); if (p[0] > 2) return OUT;
  const q = cgrid(i + 1, j), r = cgrid(i, j + 1), s = cgrid(i + 1, j + 1), m = n => lerp(lerp(p[n], q[n], u), lerp(r[n], s[n], u), v); return [m(0), m(1), m(2)];
}
const underTemple = (x, z, y) => UNDER ? UNDER(x, z, y) : y < 13.5 && cave(x, z)[0] < 0; // the same name level 1 uses for "indoors"
skyAt = (z, x) => gateAt(x, z) ? .35 : cave(x, z)[0] < .6 ? 0 : 1;

function rawH(x, z) {
  const [e, f] = field(OPEN, x, z), d = e + wob(x, z, 41) * 1.1; let h = f + (noise(x * .22, z * .22, 42) - .4) * .55 * clamp(-d / 3);
  if (d > 0) h = f + smooth(d / 5.5) * (WALL + noise(x * .12, z * .12, 43) * 5) + noise(x * .5, z * .5, 44) * Math.min(d, 3) * .6;
  for (const [mx, mz] of MOUTHS) { if (Math.abs(x - mx) < 10 && z <= mz - 1.9 && z > mz - 18) h = Math.max(h, 17); else if (Math.abs(x - mx) < 3.5 && z > mz - 1 && z < mz + 3) h = lerp(h, f, .9); }
  return h;
}
const segD = (x, z, a, b, c, d) => { const t = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)); return Math.hypot(x - lerp(a, c, t), z - lerp(b, d, t)); };
const trailD = (x, z) => Math.min(...WAYS.map(w => segD(x, z, ...w)));
const surfaceAt = (x, z) => trailD(x, z) < 1.7 ? 'mud' : 'leaf';
keepClear = (x, z) => trailD(x, z) < 1.8;

function layGround() { for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) HG[j * GW + i] = rawH(i * CELL - HALF, j * CELL + N0); }
MAT.skin = mat(TEX.white, { raw: 1, double: 1 }); // creatures keep their own colours
// A veil of light in a window: you see through it, from both sides, and can walk through it.
TEX.veil = makeTex(64, 64, (x, y) => { const n = noise(x / 5, y / 13, 311) * .6 + noise(x / 2.5, y / 6, 312) * .4, e = Math.min(x, 63 - x) / 9, v = 120 + n * 135; return [v, v, v, 255 * (.2 + .45 * n + .3 * clamp(1 - e))]; });
MAT.veil = mat(TEX.veil, { alpha: 1, glow: 1, double: 1, flow: .03 });
// The antler sigil in other colours. Only the gold one on a door burns; these are marks.
const sigilTex = (a, b, c) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.drawImage(TEX.sigil.image, 0, 0); const im = g.getImageData(0, 0, 128, 128), D = im.data; for (let i = 0; i < D.length; i += 4) { const l = (D[i] + D[i + 1] + D[i + 2]) / 540; D[i] = a * l; D[i + 1] = b * l; D[i + 2] = c * l; } g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };
for (const [k, c] of Object.entries({ B: [90, 190, 255], V: [210, 90, 255], G: [70, 240, 110], R: [255, 70, 24] })) MAT['sigil' + k] = mat(sigilTex(...c), { alpha: 1, add: 1, double: 1 });
const lit = c => ({ tint: c, sky: 1 });
// A cluster of crystals that light the rock around them.
function crystals(x, z, c, s = 1, y = null) {
  const g = y ?? (cave(x, z)[0] < 0 ? cave(x, z)[1] : groundH(x, z)), m = Math.max(...c), b = c.map(v => v / m); for (let i = 0; i < 6; i++) { const a = i * 1.1 + x, q = i ? .28 * s : 0, h = (i ? .5 + hash(i, x, 5) * .6 : 1.5) * s, p = [x + Math.cos(a) * q, g - .1, z + Math.sin(a) * q], t = [p[0] + Math.cos(a) * h * .35 * (i ? 1 : .2), g + h, p[2] + Math.sin(a) * h * .35 * (i ? 1 : .2)]; beam(B('glow'), p, t, .13 * s, .02, 5, lit(b.map(v => v * (.55 + hash(i, z, 6) * .45)))); }
  posts.push({ x, z, r: .3 * s, y0: g - 1, y1: g + 1.2 * s }); lamp3(x, g + 1.1 * s, z, 6 + 2 * s, c, .8);
}
// Mushrooms as tall as you, glowing from below the cap.
function glowcap(x, z, s, c) {
  const g = cave(x, z)[0] < 0 ? cave(x, z)[1] : groundH(x, z), m = Math.max(...c), b = c.map(v => v / m); beam(B('rock'), [x, g - .2, z], [x + .15 * s, g + 1.5 * s, z], .15 * s, .1 * s, 6, { k: 1.5 }); beam(B('glow'), [x + .15 * s, g + 1.42 * s, z], [x + .15 * s, g + 1.56 * s, z], .5 * s, .74 * s, 9, lit(b.map(v => v * .9))); beam(B('rock'), [x + .15 * s, g + 1.55 * s, z], [x + .15 * s, g + 1.95 * s, z], .76 * s, .18 * s, 9, { k: 1.3 });
  posts.push({ x, z, r: .2 * s, y0: g - 1, y1: g + 2 * s }); if (s > 1) lamp3(x, g + 1.2 * s, z, 6.5, c, .6);
}
let FLAME = EMBER; // the light of torches and braziers
const brazier = (x, y, z, k = 1) => { beam(B('rock'), [x, y - .2, z], [x, y + .75, z], .3, .16, 6, { k: 1.2 }); beam(B('rock'), [x, y + .7, z], [x, y + 1, z], .2, .48, 8, { k: 1.2 }); posts.push({ x, z, r: .4, y0: y - 1, y1: y + 1 }); FIRES.push([x, y + 1.3, z, 1.7 * k]); lamp3(x, y + 1.9, z, 11, FLAME, 1.05 * k); };
// The iron arm that holds a torch at x, y, z: the wall stands u, v away from it.
const torchArm = (x, y, z, u, v) => { const iron = { k: .45 }, h = y - .42, d = Math.hypot(u, v), at = (e, q) => [x + u / d * e, q, z + v / d * e];
  beam(B('bark'), at(0, h), at(d + .12, h - .1), .025, .035, 5, iron); beam(B('bark'), at(.02, h - .24), at(d + .12, h - .3), .018, .025, 4, iron); for (const q of [h - .26, h - .03]) beam(B('bark'), [x, q, z], [x, q + .06, z], .1, .1, 7, iron); beam(B('bark'), at(d - .02, h - .22), at(d + .08, h - .22), .17, .17, 6, iron); };
// wall: [u, v] from the torch to its wall. Without it, holdTorches looks for the nearest one.
const TORCHES = [], torch = (x, y, z, wall) => { if (wall) torchArm(x, y, z, ...wall); else TORCHES.push([x, y, z]); FIRES.push([x, y, z, .9]); beam(B('bark'), [x, y - .7, z], [x, y - .12, z], .05, .08, 5, { k: 1.4 }); lamp3(x, y + .3, z, 8, FLAME, .8); };
const slabUp = (x, z, h, w, a, g = groundH(x, z)) => { const c = Math.cos(a) * w, s = Math.sin(a) * w; beam(B('rock'), [x, g - .5, z], [x + (hash(x, z, 3) - .5) * .5, g + h, z + (hash(z, x, 3) - .5) * .5], w, w * .7, 5, { k: 1.25 }); posts.push({ x, z, r: w * .9, y0: g - 1, y1: g + h }); };

function buildGround(land = true) { // land: false leaves the open ground to the level
  const P = (i, j) => [i * CELL - HALF, HG[j * GW + i], j * CELL + N0], norm = (i, j) => { const g = (a, b) => HG[clamp(b, 0, NZ) * GW + clamp(a, 0, NX)]; return unit([g(i - 1, j) - g(i + 1, j), 2 * CELL, g(i, j - 1) - g(i, j + 1)]); };
  if (land) for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = i * CELL - HALF + 1, z = j * CELL + N0 + 1; if (MOUTHS.some(m => Math.abs(x - m[0]) < 8 && Math.abs(z - m[1] + 1) < 1)) continue;
    const hs = [P(i, j)[1], P(i + 1, j)[1], P(i, j + 1)[1], P(i + 1, j + 1)[1]], steep = Math.max(...hs) - Math.min(...hs), high = Math.min(...hs) > 21, over = pit(x, z) || high, b = over ? LID || (LID = new Batch()) : B(steep > 1.9 ? 'rock' : trailD(x, z) < 1.6 ? 'path' : 'litter'), up = steep > 3;
    if (high && (!PITS || z > 6)) continue; // over a pit, and the tops of the hills: a lid, only shown to someone who is outside
    const vert = (a, c) => { const p = P(a, c); if (high) p[1] = Math.min(p[1], 17.5); b.v(p, norm(a, c), up ? [(a + c), p[1] / 3] : [a, -c], age(p[0], 0, p[2], up ? 1.25 : 1.05), 1); }; vert(i, j); vert(i, j + 1); vert(i + 1, j); vert(i + 1, j); vert(i, j + 1); vert(i + 1, j + 1);
  }
  if (land && !PITS) for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { // the hill above a gate reaches down behind the gate's wall
    const x = i * CELL - HALF + 1, z = j * CELL + N0 + 1, m = MOUTHS.find(m => Math.abs(x - m[0]) < 8 && Math.abs(z - m[1] + 1) < 1); if (!m) continue; const a = P(i, j), c = P(i + 1, j), y = m[2] + 9; if (Math.min(a[1], c[1]) < y || Math.min(a[1], c[1], P(i, j - 1)[1], P(i + 1, j - 1)[1]) > 21) continue; let up = 0; for (let k = 1; k < 9; k++) for (const e of [i, i + 1]) up = Math.max(up, P(e, j - k)[1] - P(e, j)[1]); if (up < 1) continue; // a flat top is not seen from below
    quad(B('rock'), [a[0], y, a[2]], [c[0], y, c[2]], c, a, [[a[0] / 3, y / 3], [c[0] / 3, y / 3], [c[0] / 3, c[1] / 3], [a[0] / 3, a[1] / 3]], { sky: 1 }); }
  if (PITS) for (const m of MOUTHS) for (let i = -12; i < 12; i += 3) for (let y = 9; y < 17; y += 3) { const z = m[1] - 2.1, p = (a, c) => [m[0] + a, c, z - (c - 9) * .06]; quad(LID, p(i, y), p(i + 3, y), p(i + 3, y + 3), p(i, y + 3), [[i / 3, y / 3], [i / 3 + 1, y / 3], [i / 3 + 1, y / 3 + 1], [i / 3, y / 3 + 1]], { sky: 1 }); } // the cliff above each way in
  // caves: one mesh for the floor, one for the ceiling that curves down into walls
  const X0 = Math.floor(Math.min(...CAVES.map(s => Math.min(s[0], s[2]) - s[4]))) - 3, X1 = Math.max(...CAVES.map(s => Math.max(s[0], s[2]) + s[4])) + 3, Z0 = Math.floor(Math.min(...CAVES.map(s => Math.min(s[1], s[3]) - s[4]))) - 3; // every cave, whole
  for (let x = X0; x < X1; x++) for (let z = Z0; z < CAVE_Z + .5; z++) {
    const near = MOUTHS.some(m => Math.abs(x + .5 - m[0]) < 7 && z + .5 > m[1] - 1); if (near || z > CAVE_Z - 1.5) continue; const c = [[x, z], [x + 1, z], [x, z + 1], [x + 1, z + 1]].map(([a, b]) => [a, b, ...cgrid(a / CSTEP, b / CSTEP)]); if (Math.min(...c.map(q => q[2])) > .3) continue;
    const F = c.map(q => [q[0], q[3], q[1]]), R = c.map(q => [q[0], Math.max(q[4], q[3] - .4), q[1]]), lava = hot(x + .5, z + .5, 2.4), o = { sky: 0, k: lava ? .8 : 1.1 }, uv = p => [p[0] / 2, p[2] / 2], gx = R[1][1] + R[3][1] - R[0][1] - R[2][1], gz = R[2][1] + R[3][1] - R[0][1] - R[1][1], side = gx * gz > 0 ? -1 : 1, wv = p => [(p[0] + side * p[2]) / 2.4, p[1] / 2.4];
    if (!keepRoof || Math.max(...F.map(p => p[1])) - Math.min(...F.map(p => p[1])) < 4) tri(B(lava ? 'rock' : 'path'), [F[0], F[2], F[1]], [uv(F[0]), uv(F[2]), uv(F[1])], o), tri(B(lava ? 'rock' : 'path'), [F[1], F[2], F[3]], [uv(F[1]), uv(F[2]), uv(F[3])], o);
    if (rim(x + .5, z + .5)) continue; if (Math.min(...R.map(p => p[1])) > 15 && pit(x + .5, z + .5)) continue; const st = Math.max(...R.map(p => p[1])) - Math.min(...R.map(p => p[1])) > 1.2 ? wv : uv, rb = pit(x + .5, z + .5) ? SHAFT || (SHAFT = new Batch()) : B('rock'); tri(rb, [R[0], R[1], R[2]], [st(R[0]), st(R[1]), st(R[2])], { sky: 0, k: 1.2 }); tri(rb, [R[1], R[3], R[2]], [st(R[1]), st(R[3]), st(R[2])], { sky: 0, k: 1.2 });
  }
  // teeth of stone, hanging and standing
  for (let n = 0, t = 0; n < 90 && t < 4000; t++) { const x = range(-62, 64), z = range(-58, CAVE_Z - 5.5), [d, f, r] = cave(x, z); if (d > -1.2 || r - f < 4.5 || CAVES.some(s => s[4] < 4 && seg2(s, x, z)[0] < .3)) continue; n++;
    const L = range(.7, 2.6), w = range(.15, .42); beam(B('rock'), [x, r + .6, z], [x + range(-.2, .2), r - L, z], w, .03, 5, { sky: 0, k: 1.3 });
    if (n % 3 === 0 && d < -1.2 && d > -3.2 && !hot(x, z, 3)) { beam(B('rock'), [x, f - .3, z], [x, f + L * .8, z], w * 1.4, .05, 5, { sky: 0, k: 1.3 }); posts.push({ x, z, r: w, y0: f - 1, y1: f + L * .8 }); } }
}
function gates(signs, glows) {
 MOUTHS.forEach(([x, z, f], i) => {
  for (const s of [-1, 1]) { box(x + (s > 0 ? 2.2 : -9), f - 2, z - 2, x + (s > 0 ? 9 : -2.2), f + 13 - (s > 0 ? 2 : 0), z, 'brick'); box(x + (s > 0 ? 3.1 : -8.6), f - 2, z - .1, x + (s > 0 ? 8.6 : -3.1), f + .95, z + 1.5); boxes.push({ x0: x + (s > 0 ? 3.1 : -9.5), x1: x + (s > 0 ? 9.5 : -3.1), y0: f - 2, y1: f + 6.4, z0: z - .1, z1: z + 1.4, hid: 1 }); column(x + s * 3.5, z + .9, f - .2, f + 6.4, .55); box(x + s * 6.2 - 1.4, f + 1, z, x + s * 6.2 + 1.4, f + 4.4, z + .22, 'carved', { fit: 1, k: 1.3 }); }
  archWall('x', x, z - 2, 2.2, f + 2, f + 6.4, 2); box(x - 2.2, f + 6.4, z - 2, x + 2.2, f + 12, z); box(x - 4.4, f + 6.4, z - .2, x + 4.4, f + 7.4, z + 1.6, 'carved', { fit: 5, k: 1.3 }); box(x - 2.4, f - 1, z - 2.4, x + 2.4, f + .08, z + 1.6, 'flag');
  card(B(signs[i]), x, f + 7.6, z + .12, 3.4, 3.4, 0, { tint: [1, 1, 1], sky: 1, n: [0, 0, 1] }); for (const s of [-1, 1]) torch(x + s * 2.7, f + 2.9, z + .35); lamp3(x, f + 8.6, z + 1.6, 9, glows[i], .8);
  rubble(x, z + 5, 4.4, 8, 9, f);
});
}

// Every torch is held by an iron arm from the nearest wall. Called once, when all walls stand (game.js).
function holdTorches() {
  for (const [x, y, z] of TORCHES) { const h = y - .42; let d = 1.3, wx = 0, wz = 0;
    for (const b of boxes) { if (h < b.y0 || h > b.y1) continue; const u = clamp(x, b.x0, b.x1), v = clamp(z, b.z0, b.z1), e = Math.hypot(u - x, v - z); if (e > .03 && e < d) { d = e; wx = u; wz = v; } }
    for (const p of posts) { if (h < p.y0 || h > p.y1) continue; const e = Math.hypot(x - p.x, z - p.z) - p.r * .8; if (e > .03 && e < d) { d = e; wx = x + (p.x - x) / (e + p.r * .8) * e; wz = z + (p.z - z) / (e + p.r * .8) * e; } }
    for (let i = 0; i < 24; i++) { const a = i * .2618, c = Math.cos(a), s = Math.sin(a); for (let e = .1; e < d; e += .05) { const q = cave(x + c * e, z + s * e); if (cave(x, z)[0] < 0 && (q[0] >= 0 || q[2] < h)) { d = e; wx = x + c * e; wz = z + s * e; break; } } }
    if (d < 1.25) torchArm(x, y, z, wx - x, wz - z); else TORCHES.loose = (TORCHES.loose || 0) + 1; }
}
