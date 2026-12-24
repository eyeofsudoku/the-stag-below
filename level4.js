// level4.js: The Ashen Star. A burnt plain under a storm, with a star cut into the ground, and the caves north of it. Units are metres, north is -z.
U.uGrade.value.set(.86, .94, 1.14); U.uGradeK.value = .95; U.uFogIn.value.set(.008, .010, .018); _s = 53; CAVE_Z = 3.5; WALL = 11.5;
const FIRE4 = [1.5, .56, .14], STEEL = [.34, .48, .85], NIGHT = [.16, .24, .55]; FLAME = FIRE4;
const HEART = [0, 40], STAR_R = 27, TIPS = [0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + i * Math.PI * .4; return [HEART[0] + Math.cos(a) * STAR_R, HEART[1] + Math.sin(a) * STAR_R]; }), LINES4 = TIPS.map((p, i) => [p, TIPS[(i + 2) % 5]]);
OPEN = [
  [0, 40, 0, 40, 36, 0, 0], [0, 76, 0, 82, 6.5, 0, 1], [-20, 14, -20, 8, 5.5, 0, 0], [20, 14, 20, 8, 5.5, 0, 0], [-34, 54, -48, 60, 6.5, 0, 1], [-48, 60, -48, 60, 8, 1, 1], [34, 54, 47, 58, 6.5, 0, 0], [48, 58, 48, 58, 8, 0, 0]
];
CAVES = [
  [-20, 1, -22, -14, 3, 0, -2, 5.6], [-26, -26, -26, -26, 11, -2, -2, 9], [-26, -35, -26, -45, 3, -2, -3, 5.6], [-26, -53, -26, -53, 9, -3, -3, 9],
  [20, 1, 24, -12, 3, 0, -3, 5.6], [27, -23, 27, -23, 10, -3, -3, 9], [18, -27, 6, -34, 3, -3, -4, 5.4], [-1, -38, -1, -38, 8.5, -4, -4, 7.5],
  [35, -29, 45, -38, 3, -3, -5, 5.6], [52, -47, 52, -47, 11.5, -5, -5, 10]
];
MOUTHS = [[-20, 4, 0], [20, 4, 0]];
WAYS = [[0, 84, 0, 62], [0, 62, -34, 54], [-34, 54, -48, 60], [0, 62, 34, 54], [34, 54, 48, 58], [-20, 18, -20, 6], [20, 18, 20, 6], [-20, 18, 20, 18]];
layGround(); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const d = Math.hypot(i * CELL - HALF - HEART[0], j * CELL + N0 - HEART[1]), k = j * GW + i; if (d < 36) HG[k] = lerp(HG[k] * .15, HG[k], smooth((d - 30) / 5)); }
// Where the people of the hills stand: single flat cells right at the lip of the rock, so their feet are on it, and one terrace over the north wall for the gathering.
const CREST = [], RITE4 = { x: 0, z: -4.6, r: 3.5, y: 0 };
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i * CELL - HALF, z = j * CELL + N0, k = j * GW + i; if (z > 1 || z < -14 || Math.abs(x) > 14) continue; const t = 12 + .3 * (1 - z), w = smooth((12 - Math.abs(x)) / 5) * smooth((z + 14) / 5); HG[k] = lerp(HG[k], t, z > -1 && Math.abs(x) < 9 ? 1 : w); }
RITE4.y = groundH(RITE4.x, RITE4.z); { const x = RITE4.x, z = RITE4.z - 6.6, g = groundH(x, z); RITE4.top = g + 2.7; for (const [w, a, b] of [[2.6, -1, .9], [1.9, .8, 1.8], [1.25, 1.7, 2.7]]) box(x - w, g + a, z - w * .8, x + w, g + b, z + w * .8, 'carved', { ghost: 1, k: 1.2 }); }
for (const deg of [273, 281, 289, 297, 48, 56, 64, 72, 140, 220]) { const a = deg * Math.PI / 180, c = [0, 0]; for (let r = 36; r < 56; r += .5) { const i = Math.floor((HEART[0] + Math.sin(a) * r + HALF) / CELL), j = Math.floor((HEART[1] - Math.cos(a) * r - N0) / CELL), K = [j * GW + i, j * GW + i + 1, (j + 1) * GW + i, (j + 1) * GW + i + 1], h = K.map(k => HG[k]); if (Math.min(...h) < 9.5) continue; const y = Math.max(...h) + .25; K.forEach(k => { HG[k] = y; }); const x = i * CELL - HALF + 1, z = j * CELL + N0 + 1, d = Math.hypot(HEART[0] - x, HEART[1] - z); CREST.push([x + (HEART[0] - x) / d * .45, y, z + (HEART[1] - z) / d * .45]); break; } }
MAT.white = mat(TEX.white); buildGround(); gates(['sigilB', 'sigilB'], [STEEL, STEEL]);
const FOUNT = [[-49, 60], [-1, -38]].map(([x, z]) => [x, (cave(x, z)[0] < 0 ? cave(x, z)[1] : groundH(x, z)) + .02, z]); for (const [x, y, z] of FOUNT) fountain(x, y, z);
const gy = (x, z) => groundH(x, z), out4 = (i, d) => { const a = -Math.PI / 2 + i * Math.PI * .4; return [TIPS[i][0] + Math.cos(a) * d, TIPS[i][1] + Math.sin(a) * d]; };

/* ---------- the star in the ground: two low stone kerbs along every line, and a cold fire bowl at every tip ---------- */
for (const [[ax, az], [bx, bz]] of LINES4) { const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L; for (const s of [-1, 1]) for (let t = 1.8; t < L - 1.8; t += 1.4) { const t1 = Math.min(L - 1.8, t + 1.32), p = (q, o, u) => { const x = ax + dx * q - dz * s * o, z = az + dz * q + dx * s * o; return [x, gy(x, z) + u, z]; }, o = { sky: 1, k: 1.25, n: [0, 1, 0] }, A = [p(t, .42, .1), p(t1, .42, .1), p(t1, .66, .1), p(t, .66, .1)]; if (s > 0) A.reverse(); quad(B('flag'), A[0], A[1], A[2], A[3], [[0, 0], [.66, 0], [.66, .12], [0, .12]], o);
  const E = [p(t, .66, .1), p(t1, .66, .1), p(t1, .7, -.12), p(t, .7, -.12)]; if (s > 0) E.reverse(); quad(B('flag'), E[0], E[1], E[2], E[3], [[0, 0], [.66, 0], [.66, .1], [0, .1]], { sky: 1, k: .8 }); } }
TIPS.forEach(([x, z]) => { const y = gy(x, z), o = { k: 1.3 }; disc(x, z, 1.9, y - .5, y + .12, 'flag'); beam(B('brick'), [x, y, z], [x, y + .8, z], .36, .24, 7, o); beam(B('carved'), [x, y + .75, z], [x, y + 1.15, z], .3, .78, 9, o); beam(B('rock'), [x, y + 1.13, z], [x, y + 1.14, z], .66, .66, 9, { sky: 1, tint: [.05, .05, .06] }); for (let i = 0; i < 5; i++) { const a = i * 1.3; beam(B('bark'), [x + Math.cos(a) * .5, y + 1.12, z + Math.sin(a) * .5], [x - Math.cos(a) * .12, y + 1.55, z - Math.sin(a) * .12], .07, .05, 4, { k: .8 }); } posts.push({ x, z, r: .72, y0: y - 1, y1: y + 1.2 }); });

/* ---------- the plain ---------- */
{ // where you wake
  ring(0, 3.2, 87.4, 2.5, .45, 18, i => i === 4 || i === 12, { k: 1.1 }); box(-3, .4, 86.4, 3, 1.15, 88.8, 'flag'); lamp3(0, 3.4, 85, 12, STEEL, .9); for (const [x, z, h] of [[-5.4, 77, 2.6], [5, 79, 3.4], [-4.6, 70.5, 4.2], [4.8, 71, 3.6]]) slabUp(x, z, h, .5, x); crystals(-4.6, 83.6, STEEL, .9); crystals(5.2, 74.6, STEEL, .8); rubble(0, 80, 3, 6, 8, 1);
}
{ // the heart of the star: a low black altar inside a ring of five stones
  const [x, z] = HEART, y = gy(x, z); disc(x, z, 4.4, y - .6, y + .14, 'flag'); disc(x, z, 2.5, y - .6, y + .34, 'flag'); box(x - 1.3, y + .2, z - .75, x + 1.3, y + 1.2, z + .75, 'carved', { fit: 2, k: 1.2 }); box(x - 1.5, y + 1.15, z - .92, x + 1.5, y + 1.36, z + .92, 'flag'); for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * Math.PI * .4; slabUp(x + Math.cos(a) * 5.4, z + Math.sin(a) * 5.4, 2.6 + hash(i, 4) * 1.2, .42, a); }
}
{ // tip 0, north: the witches' pulpit, a stair of black stone with a chair on it
  const [x, z] = out4(0, 5.2), y = gy(x, z); box(x - 3.4, y - .5, z - 2.2, x + 3.4, y + .4, z + 2.2, 'flag'); box(x - 2.4, y + .3, z - 2.2, x + 2.4, y + .8, z + 1.3, 'brick'); box(x - 1.5, y + .7, z - 2.2, x + 1.5, y + 1.2, z + .4, 'brick'); box(x - .8, y + 1.2, z - 2, x + .8, y + 1.8, z - .9, 'carved', { fit: 1, k: 1.3 }); box(x - .95, y + 1.2, z - 2.3, x + .95, y + 4.4, z - 1.95, 'carved', { fit: 1, k: 1.3 });
  for (const s of [-1, 1]) { beam(B('bark'), [x + s * .8, y + 4.2, z - 2.1], [x + s * 1.5, y + 5.5, z - 2], .13, .08, 5, { k: 1.2 }); beam(B('bark'), [x + s * 1.5, y + 5.4, z - 2], [x + s * 1.1, y + 6.5, z - 1.8], .08, .015, 5, { k: 1.2 }); slabUp(x + s * 4.6, z - .6, 4.6, .5, s); } candle(x - 2, y + .8, z + .6); candle(x + 2, y + .8, z + .5, .3);
}
{ // tip 1, east: the tree of cages
  const [x, z] = out4(1, 5.4), g = gy(x, z), o = { k: .8 }; beam(B('bark'), [x, g - .5, z], [x - .5, g + 5, z + .2], 1, .55, 8, o); beam(B('bark'), [x - .5, g + 4.9, z + .2], [x + .6, g + 9.4, z - .3], .55, .16, 6, o); posts.push({ x, z, r: 1.1, y0: g - 1, y1: g + 9 }); for (let i = 0; i < 6; i++) { const a = i * .698, r = 2.2; beam(B('bark'), [x + Math.cos(a * 1.5) * .6, g + .6, z + Math.sin(a * 1.5) * .6], [x + Math.cos(a * 1.5) * r, g - .2, z + Math.sin(a * 1.5) * r], .3, .08, 5, o); }
  const iron = { sky: 1, tint: [.13, .14, .17] }; for (let i = 0; i < 6; i++) { const a = i * 1.05 + 2.2, y = g + 5 + i * .55, e = [x + Math.cos(a) * 3.7, y + 1, z + Math.sin(a) * 3.7], l = 1.2 + hash(i, 2, 4) * 1.5, c = [e[0], e[1] - l, e[2]]; beam(B('bark'), [x - .2, y, z], e, .2, .07, 5, o); beam(B('skin'), e, c, .025, .025, 4, iron); // an empty iron cage
    for (let k = 0; k < 8; k++) { const q = k * .785, X = c[0] + Math.cos(q) * .42, Z = c[2] + Math.sin(q) * .42; beam(B('skin'), [X, c[1] - 1.6, Z], [X, c[1] - .35, Z], .022, .022, 4, iron); beam(B('skin'), [X, c[1] - .35, Z], c, .022, .022, 4, iron); } for (const h of [.35, 1, 1.6]) beam(B('skin'), [c[0], c[1] - h - .03, c[2]], [c[0], c[1] - h, c[2]], h > 1.5 ? .45 : .44, h > 1.5 ? .45 : .44, 8, h > 1.5 ? iron : { ...iron, tint: [.1, .11, .13] }); }
}
{ // tip 2, south-east: the black chapel, open to the sky
  const [x, z] = out4(2, 6.2), y = gy(x, z); for (const s of [-1, 1]) { box(x + s * 4.2 - .45, y - 1, z - 3.6, x + s * 4.2 + .45, y + 4.2 + s, z + 3.4, 'brick'); for (const q of [-3.4, 3.2]) { box(x + s * 4.2 - .7, y - 1, z + q - .7, x + s * 4.2 + .7, y + 6.4 - (q > 0 ? 0 : 1.4), z + q + .7, 'brick'); beam(B('brick'), [x + s * 4.2, y + 6.3 - (q > 0 ? 0 : 1.4), z + q], [x + s * 4.2, y + 9 - (q > 0 ? 0 : 1.4), z + q], .6, .04, 4, {}); } }
  archWall('x', x, z + 3.2, 1.6, y + 3.6, y + 7.6, .9); for (const s of [-1, 1]) box(x + s * 2.9 - 1.3, y - 1, z + 2.75, x + s * 2.9 + 1.3, y + 6.6, z + 3.65, 'brick'); quad(B('veil'), [x - 1.6, y + 1, z + 3.2], [x + 1.6, y + 1, z + 3.2], [x + 1.6, y + 5.6, z + 3.2], [x - 1.6, y + 5.6, z + 3.2], [[0, 0], [1, 0], [1, 1], [0, 1]], { tint: [.2, .3, .7], sky: 1, n: [0, 0, -1] }); box(x - 1.7, y - 1, z + 2.7, x + 1.7, y + 1, z + 3.7, 'brick'); lamp3(x, y + 3, z + 1.6, 10, NIGHT, 1.2);
  box(x - 1.2, y - .3, z + .6, x + 1.2, y + 1.05, z + 1.6, 'carved', { fit: 2, k: 1.2 }); candle(x - .8, y + 1.05, z + 1.1); candle(x + .7, y + 1.05, z + 1.2, .25);
}
{ // tip 3, south-west: the raven stones
  const [x, z] = out4(3, 5.4); for (let i = 0; i < 9; i++) { const a = i * .698 + .4, px = x + Math.cos(a) * 4.2, pz = z + Math.sin(a) * 4.2; if (Math.hypot(px - TIPS[3][0], pz - TIPS[3][1]) < 2.4) continue; slabUp(px, pz, 2.4 + hash(i, 7) * 2.8, .5, a); } const y = gy(x, z); disc(x, z, 1.5, y - .5, y + .2, 'flag'); beam(B('rock'), [x, y, z], [x + .2, y + 1.1, z], .5, .3, 6, { k: 1.3 }); posts.push({ x, z, r: .5, y0: y - 1, y1: y + 1.1 });
}
{ // tip 4, west: the cold pyre, a stake in a hill of burnt wood
  const [x, z] = out4(4, 5.2), y = gy(x, z); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 2.6 - (i % 5) * .16, h = .3 + (i % 4) * .42; beam(B('bark'), [x + Math.cos(a) * r, y - .1, z + Math.sin(a) * r], [x + Math.cos(a + .5) * .4, y + h + .7, z + Math.sin(a + .5) * .4], .13, .09, 5, { sky: 1, tint: [.3, .3, .34] }); } beam(B('bark'), [x, y, z], [x + .1, y + 6, z], .2, .15, 6, { k: .7 }); beam(B('bark'), [x - .9, y + 4.6, z], [x + 1.1, y + 4.75, z], .1, .1, 5, { k: .7 }); for (const h of [2.2, 2.4, 3.5]) beam(B('skin'), [x, y + h, z], [x, y + h + .07, z], .24, .24, 7, { sky: 1, tint: [.12, .13, .15] }); posts.push({ x, z, r: 1.9, y0: y - 1, y1: y + 1.3 }, { x, z, r: .25, y0: y, y1: y + 6 });
}
{ // the grave yard, east, and the fountain court, west
  for (let i = 0; i < 13; i++) { const x = 44 + (i % 4) * 3.1 + hash(i, 1, 3), z = 53.6 + (i / 4 | 0) * 3.3 + hash(i, 2, 3) * .8; if (trailD(x, z) < 1.3 || field(OPEN, x, z)[0] > -1.2) continue; const y = gy(x, z), w = .42, h = 1 + hash(i, 5) * .7; box(x - w, y - .3, z - .1, x + w, y + h, z + .12, 'carved', { fit: 1, k: 1.25 }); if (i % 3 === 0) { beam(B('flag'), [x, y + h - .1, z], [x, y + h + .9, z], .08, .08, 4, {}); beam(B('flag'), [x - .35, y + h + .5, z], [x + .35, y + h + .5, z], .07, .07, 4, {}); } }
  box(50.4, -.4, 61.6, 54, 3.2, 64.8, 'brick'); box(50, 3.1, 61.2, 54.4, 3.7, 65.2, 'flag'); quad(B('veil'), [50.36, .2, 63.9], [50.36, .2, 62.5], [50.36, 2.5, 62.5], [50.36, 2.5, 63.9], [[0, 0], [1, 0], [1, 1], [0, 1]], { tint: [.25, .35, .8], sky: 1, n: [-1, 0, 0] }); lamp3(49, 1.6, 63, 9, STEEL, .9); crystals(42.4, 62.4, STEEL, .8);
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + .2, x = -49 + Math.cos(a) * 6.4, z = 60 + Math.sin(a) * 6.4; if (trailD(x, z) < 1.5) continue; column(x, z, gy(x, z) - .3, gy(x, z) + 2 + hash(i, 6) * 3, .42, i % 2 === 0); }
}
/* ---------- below ---------- */
const HALL = [-26, -26], RAIL = 5.2, GLASS = { x: -26, z: -36.35, w: 1.75, y: 0, h: 4.7 }, LEVER = { x: -17.05, y: 0, z: -29 };
{ // the hall of glass: a great mirror in the north wall, a smaller one on a round rail, a lever in the wall
  const [x, z] = HALL, f = cave(x, z)[1], fy = f + .22; GLASS.y = fy + .1; disc(x, z, 7.2, f - 1, fy, 'flag'); LEVER.y = cave(LEVER.x - 1.4, LEVER.z)[1] + 1.25; const steel = { sky: 0, tint: [.42, .46, .55] };
  for (const r of [RAIL - .34, RAIL + .34]) for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, b = (i + 1) / 40 * 6.2832; beam(B('skin'), [x + Math.sin(a) * r, fy + .03, z + Math.cos(a) * r], [x + Math.sin(b) * r, fy + .03, z + Math.cos(b) * r], .045, .045, 4, steel); } for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; beam(B('bark'), [x + Math.sin(a) * (RAIL - .55), fy + .01, z + Math.cos(a) * (RAIL - .55)], [x + Math.sin(a) * (RAIL + .55), fy + .01, z + Math.cos(a) * (RAIL + .55)], .06, .06, 4, { sky: 0, k: 1.2 }); }
  // the wall that holds the great mirror: an opening, framed in carved stone
  const g = GLASS, zw = g.z - .1; box(x - 12, f - 3, zw - .9, x - g.w, f + 12, zw, 'brick'); box(x + g.w, f - 3, zw - .9, x + 12, f + 12, zw, 'brick'); box(x - g.w, g.y + g.h, zw - .9, x + g.w, f + 12, zw, 'brick'); box(x - g.w, f - 3, zw - .9, x + g.w, g.y, zw + .5, 'flag'); box(x - g.w, f - 3, zw - 1.6, x + g.w, g.y - .32, zw - .9, 'flag');
  for (const s of [-1, 1]) { box(x + s * (g.w + .32) - .34, f - .5, zw - .1, x + s * (g.w + .32) + .34, g.y + g.h + .5, zw + .34, 'carved', { fit: 1, k: 1.5 }); beam(B('carved'), [x + s * (g.w + .32), g.y + g.h + .5, zw + .1], [x + s * (g.w + .5), g.y + g.h + 1.5, zw + .1], .24, .03, 5, { sky: 0, k: 1.5 }); candle(x + s * 3.2, f + .9, zw + .9); beam(B('rock'), [x + s * 3.2, f - .2, zw + .9], [x + s * 3.2, f + .9, zw + .9], .2, .13, 6, { sky: 0, k: 1.3 }); posts.push({ x: x + s * 3.2, z: zw + .9, r: .25, y0: f - 1, y1: f + 1 }); } box(x - g.w - .66, g.y + g.h, zw - .1, x + g.w + .66, g.y + g.h + .62, zw + .36, 'carved', { fit: 3, k: 1.5 });
  { const l = LEVER; box(l.x - .3, l.y - 2.2, l.z - 1.1, l.x + 3, l.y + 2.8, l.z + 1.1, 'brick', { k: 1.2 }); box(l.x - .42, l.y - .5, l.z - .34, l.x - .2, l.y + .5, l.z + .34, 'carved', { fit: 1, k: 1.6, ghost: 1 }); torch(l.x - .5, l.y + 1.5, l.z - .8); }
  for (const [a, c] of [[.9, 9], [2.2, 9.2], [5.1, 9.2]]) { const px = x + Math.sin(a) * c, pz = z + Math.cos(a) * c, q = cave(px, pz); if (q[0] < -.6) column(px, pz, q[1] - .3, q[2] + .4, .5, false); } lamp3(x, f + 5, z, 16, STEEL, 1.35); lamp3(x, f + 3, z - 8, 11, STEEL, .9); lamp3(x + 1, f + 3.4, z + 7, 12, STEEL, 1); crystals(x - 8.6, z + 3, STEEL, 1.1);
}
{ // behind the glass: the same room, only wrong. The candles burn downwards from the roof.
  const x = -26, z = -53, c = cave(x, z), f = c[1]; disc(x, z, 4.4, f - 1, f + .2, 'flag'); box(x - 1.1, f + .1, z - 5.6, x + 1.1, f + 1.2, z - 4.7, 'carved', { fit: 2, k: 1.4 }); for (let i = 0; i < 12; i++) { const a = i * .5236, r = 3.4 + (i % 2) * 1.7, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, q = cave(X, Z); if (q[0] > -.8) continue; const y = Math.min(q[2] - .2, f + 6.4); beam(B('white'), [X, y + .5, Z], [X, y - .35, Z], .07, .06, 6, { sky: 0, tint: [.7, .74, .9] }); beam(B('skin'), [X, q[2] + .5, Z], [X, y + .48, Z], .014, .014, 4, { sky: 0, tint: [.1, .11, .14] }); FIRES.push([X, y - .52, Z, .55]); } lamp3(x, f + 5, z, 14, STEEL, 1.6); lamp3(x, f + 2, z - 4, 8, STEEL, .9); for (const s of [-1, 1]) { const q = cave(x + s * 6, z - 3); beam(B('rock'), [x + s * 6, q[1] - .4, z - 3], [x + s * 6, q[1] + 2.8, z - 3], .5, .2, 6, { sky: 0, k: 1.5 }); posts.push({ x: x + s * 6, z: z - 3, r: .5, y0: f - 1, y1: f + 3 }); }
}
const POT = [27, 0, -23]; { // the cauldron
  const [x, , z] = POT, f = POT[1] = cave(x, z)[1], iron = { sky: 0, tint: [.34, .36, .44] }; disc(x, z, 2.6, f - 1, f + .16, 'flag'); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .4; beam(B('bark'), [x + Math.cos(a) * 1.5, f + .1, z + Math.sin(a) * 1.5], [x, f + 3.6, z], .06, .05, 5, iron); } const P4 = [[.55, .5], [.98, .8], [1.05, 1.15], [.86, 1.55], [.98, 1.66]]; for (let i = 0; i < 4; i++) beam(B('rock'), [x, f + P4[i][1], z], [x, f + P4[i + 1][1], z], P4[i][0], P4[i + 1][0], 16, iron); beam(B('pool'), [x, f + 1.5, z], [x, f + 1.67, z], .8, .8, 12, { sky: 1, tint: [.3, .42, .9] }); posts.push({ x, z, r: 1.15, y0: f - 1, y1: f + 1.7 }); lamp3(x, f + 2.4, z, 13, [.4, .6, 1.5], 1.2); lamp3(x, f + .6, z, 7, FIRE4, .9); for (let i = 0; i < 5; i++) FIRES.push([x + Math.cos(i * 1.257) * .62, f + .45, z + Math.sin(i * 1.257) * .62, 1.1]);
  for (const [a, r] of [[.2, 7.6], [2.7, 8], [4.4, 7.8]]) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, q = cave(X, Z); if (q[0] > -.7) continue; box(X - .9, q[1] - .3, Z - .4, X + .9, q[1] + .95, Z + .4, 'brick', { k: 1.2 }); candle(X - .4, q[1] + .95, Z); candle(X + .4, q[1] + .95, Z, .2); }
}
{ // the crypt of names: the second fountain, and walls of small doors
  const x = -1, z = -38, f = cave(x, z)[1]; for (let w = 0; w < 4; w++) { const a = 3.7 + w * .6, X = x + Math.cos(a) * 7, Z = z + Math.sin(a) * 7; box(X - 1, f - .5, Z - .5, X + 1, f + 3.6, Z + .5, 'brick', { k: 1.15 }); for (let r = 0; r < 3; r++) for (const s of [-.5, .5]) quad(B('carved'), [X + s - .4, f + .35 + r * 1.05, Z + .52], [X + s + .4, f + .35 + r * 1.05, Z + .52], [X + s + .4, f + 1.2 + r * 1.05, Z + .52], [X + s - .4, f + 1.2 + r * 1.05, Z + .52], [[0, 0], [1, 0], [1, 1], [0, 1]], { sky: 0, k: 1.5 }); }
}
const STAGE = { x: 52, z: -56.6, y: 0, w: 8.4, h: 7.2 }, STAGE_L = [];
{ // the shadow play: one bare wall, lit by a fire nobody tends
  const s = STAGE, c = cave(52, -47); s.y = c[1]; box(s.x - s.w - 4, s.y - 3, s.z - 1.6, s.x + s.w + 4, s.y + 12, s.z, 'brick', { k: 1.7 }); box(s.x - 1, s.y - .4, -44.6, s.x + 1, s.y + .5, -43, 'flag'); for (const [a, k] of [[-5.2, 1.4], [0, 1.6], [5.2, 1.4]]) { const l = { x: s.x + a, y: s.y + 2.6, z: s.z + 3.4, r: 9.5, c: FIRE4, g: k, g0: k }; LIGHTS.push(l); STAGE_L.push(l); } for (const q of [-7, 7]) { const e = cave(s.x + q, -48); if (e[0] < -.8) { column(s.x + q, -48, e[1] - .3, e[1] + 5, .5); } }
}
/* ---------- burnt trees ---------- */
{
  const b = B('bark'), o = { sky: 1, k: .55 }; let n = 0; const busy = (x, z, m) => boxes.some(q => x > q.x0 - m && x < q.x1 + m && z > q.z0 - m && z < q.z1 + m) || posts.some(q => Math.hypot(q.x - x, q.z - z) < q.r + m + .5), lineD = (x, z) => Math.min(...LINES4.map(([p, q]) => segD(x, z, p[0], p[1], q[0], q[1])));
  for (let t = 0; n < 34 && t < 4000; t++) { const x = range(-56, 56), z = range(6, 84), d = field(OPEN, x, z)[0], h = gy(x, z), r = Math.hypot(x - HEART[0], z - HEART[1]); if (d > -.8 || h > 8 || trailD(x, z) < 2.2 || r < 28.5 || lineD(x, z) < 2.4 || busy(x, z, 1.2)) continue; n++;
    const s = range(.7, 1.3), a0 = rnd() * 6, l = range(-1, 1); beam(b, [x, h - .4, z], [x + l, h + 3.6 * s, z + .2], .28 * s, .15 * s, 6, o); beam(b, [x + l, h + 3.5 * s, z + .2], [x + l * 1.6, h + 6.6 * s, z - .4], .15 * s, .02, 5, o); for (let i = 0; i < 4; i++) { const a = a0 + i * 1.6, y = h + (2 + i * .8) * s, q = [x + l * .7 + Math.cos(a) * 1.5 * s, y + .8 * s, z + Math.sin(a) * 1.5 * s]; const k = (y - h + .4) / (3.6 * s + .4), k2 = (y - h - 3.5 * s) / (3.1 * s); beam(b, k < 1 ? [x + l * k, y, z + .2 * k] : [x + l * (1 + .6 * k2), y, z + .2 - .6 * k2], q, .07 * s, .03, 4, o); beam(b, q, [q[0] + Math.cos(a - .7) * .7, q[1] + .5, q[2] + Math.sin(a - .7) * .7], .03, .008, 3, o); } posts.push({ x, z, r: .3 * s, y0: h - 1, y1: h + 40, tree: 1 }); }
  const m = new Batch(); for (const a of [.3, 1.5]) card(m, 0, -.05, 0, .9, .7, a, { tint: [.42, .44, .55], sky: 1, n: [0, 1, 0] }); const L = []; for (let t = 0; L.length < 300 && t < 9000; t++) { const x = range(-56, 56), z = range(6, 86), h = gy(x, z); if (h > 7 || field(OPEN, x, z)[0] > -.6 || trailD(x, z) < 1.2 || lineD(x, z) < 1.2 || Math.hypot(x, z - 40) < 5 || boxes.some(q => x > q.x0 - .2 && x < q.x1 + .2 && z > q.z0 - .2 && z < q.z1 + .2 && q.y1 > h + .1)) continue; L.push([x, h, z, range(.5, 1.2)]); }
  const mesh = new THREE.InstancedMesh(m.geo(), MAT.fern, L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); mesh.frustumCulled = false; L.forEach(([x, y, z, s], i) => { Q.setFromAxisAngle(Y, i); M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(s, s, s)); mesh.setMatrixAt(i, M); const c = .5 + hash(i, 9) * .5; mesh.setColorAt(i, new THREE.Color(c, c, c)); }); INST.push(mesh);
}
GLADES.push([-10, gy(-10, 27), 27], [11, gy(11, 27), 27], [0, gy(0, 58), 58], [-41, gy(-41, 57), 57], [21, cave(21, -20)[1], -20]);

/* ---------- what is hidden here ---------- */
const SECRETS = [
  [300, 'Nail from the pyre', 'key'], [301, 'Smallest cage key', 'key'], [302, 'Chapel ember in glass', 'bead'], [303, "Raven's ring", 'ring'], [304, "Witch's thimble", 'cup'], [305, 'Coin for the ferryman of ash', 'coin'], [306, 'Splinter of the great mirror', 'shard'],
  [307, 'The face that looked back', 'mask'], [308, 'Spoon-bell of the cauldron', 'bell'], [309, 'Tablet of small names', 'tablet'], [310, 'Horned puppet', 'idol'], [311, 'Grave antler', 'antler'], [312, 'Bead of blue rain', 'bead']
];
const LYING = [
  ['feather', -13, 67, 1], ['feather', -22, 66, 1], ['feather', 30, 27, 1], ['feather', 8, 74, 1], ['feather', -30, 44, 1],
  ['mushroom', -44, 63, 2], ['mushroom', 45, 62, 1], ['mushroom', -30, -20, -1], ['mushroom', 31, -17, -2], ['mushroom', 3, -34, -3], ['mushroom', 47, -42, -4]
];
const HIDES = [
  ['leaves', -34, 32.6, 1, 0, 300], ['urn', 31.3, 24.4, 1, 0, 301], ['chest', 17, 70.9, 1, S_, 302], ['slab', -20.6, 69.4, 1, .4, 303], ['urn', 2.7, 8.4, 1, 0, 304], ['slab', 2.2, 43.4, 1, .3, 305], ['chest', -33.4, -29, -1, E_, 306],
  ['chest', -26, -59.4, -2, 0, 307], ['urn', 32.6, -28.4, -2, 0, 308], ['stone', -1, -44.44, -2.6, S_, 309], ['chest', 58.4, -44, -4, W_, 310], ['leaves', 47, 63.4, 1, 0, 311], ['urn', -53.4, 56.4, 2, 0, 312],
  ['urn', -4.6, 78, 2, 0, 'match'], ['urn', 4.4, 66, 1, 0, 'match'], ['urn', -29, 60, 1, 0, 'match'], ['urn', 29.6, 60, 1, 0, 'match'], ['urn', -14, 15, 1, 0, 'match'], ['urn', 14, 15.4, 1, 0, 'match'], ['urn', -20.3, -20.2, -1, 0, 'match'], ['urn', 20.4, -17.6, -2, 0, 'match'], ['urn', 44.6, -51, -4, 0, 'match']
];
const MOODS = [
  { name: 'Ash night', fog: [.030, .038, .062], top: [.006, .008, .018], amb: [.085, .10, .16], sun: [.05, .07, .14], far: 62, lamp: 1, moon: .4, shaft: [.4, .55, 1.1] },
  { name: 'Black storm', fog: [.018, .021, .036], top: [.003, .004, .009], amb: [.06, .07, .115], sun: [.035, .05, .1], far: 50, lamp: 1, moon: .15, shaft: [.35, .5, 1] },
  { name: 'Cold smoke', fog: [.055, .062, .085], top: [.012, .014, .026], amb: [.12, .13, .18], sun: [.06, .08, .14], far: 48, lamp: 1, moon: .3, shaft: [.45, .55, .9] }
];
const at3 = (x, z, r, lo = -12, hi = 12) => p => Math.hypot(p.x - x, p.z - z) < r && p.y > lo && p.y < hi, spot4 = (i, d, r) => at3(...out4(i, d), r);

const PLACES = [
  { n: 'Where the ash falls', t: at3(0, 80, 6) }, { n: 'The heart of the star', t: at3(...HEART, 5) }, { n: "The witches' pulpit", t: spot4(0, 3.6, 5) }, { n: 'The tree of cages', t: spot4(1, 4, 5) }, { n: 'The black chapel', t: spot4(2, 5, 5.4) }, { n: 'The raven stones', t: spot4(3, 5, 5) }, { n: 'The cold pyre', t: spot4(4, 4, 5) },
  { n: 'The graves without names', t: at3(48, 58, 7) }, { n: 'The hall of glass', t: at3(-26, -26, 9.4, -9, 4) }, { n: 'Behind the glass', t: at3(-26, -53, 7.4, -9, 4) }, { n: 'The cauldron', t: at3(27, -23, 8.4, -9, 4) }, { n: 'The crypt of names', t: at3(-1, -38, 7, -9, 2) }, { n: 'The shadow play', t: at3(52, -47, 9, -9, 4) }, { n: 'The burning star', t: () => !!STAR4 && STAR4.whole() }
];
const MARK = { 'Where the ash falls': [0, 81], 'The heart of the star': HEART, "The witches' pulpit": TIPS[0], 'The tree of cages': TIPS[1], 'The black chapel': out4(2, 5), 'The raven stones': out4(3, 5), 'The cold pyre': out4(4, 4), 'The graves without names': [48, 58], 'The hall of glass': HALL, 'Behind the glass': [-26, -53], 'The cauldron': [27, -23], 'The crypt of names': [-1, -38], 'The shadow play': [52, -47], 'The burning star': [HEART[0], HEART[1] - 3] };
const SPOTS = {};
const LV = {
  n: 4, name: 'The Ashen Star', enter: 'Step out of the portal', intro: 'Level 4. A star is cut into the burnt ground, and its five fires have gone out. Someone on the hills is waiting for them.',
  start: [0, 80.5, 0], cam: [0, 9.5, 73, -.06, 0], mood: 0, lamp: true, lampC: [.62, .72, 1.05], flame: 0xffa040, creatures: true, fight: true, ambIn: [.05, .06, .095], fountains: FOUNT,
  signs: [[TIPS[2][0], TIPS[2][1], 'A cold fire bowl. One match would be enough.'], [LEVER.x - 1.4, LEVER.z, 'A lever. The rail in the floor runs in a ring.'], [GLASS.x, GLASS.z + 2, 'A mirror as tall as a door. It wants to see something other than you.']],
  still: p => p.y < -1 && p.z < -36 && p.x > 38 || p.z < GLASS.z && p.x < -14 && p.y < 0,
  cap: 8.6, top: 9.5, out: (x, z) => Math.abs(x) > 73 || z > 90 || z < -70,
  solid(x, z, y) { if (STAR4 && STAR4.solid(x, z, y)) return true; if (y > 11) return false; const c = cave(x, z); return c[0] < 0 && c[2] - y < 2.3; },
  event: (id, quiet, who) => STAR4 && STAR4.event(id, quiet, who), fence: (a, b, c, d) => !!STAR4 && STAR4.fence(a, b, c, d),
  roof: (x, z) => { const c = cave(x, z); return c[0] < 0 ? c[2] : 99; }, floor: (x, z) => cave(x, z)[1],
  ravens: [[...out4(3, 5), 14], [48, 58, 13]],
  inside: p => underTemple(p.x, p.z, p.y) ? 1 : 0, surf: p => underTemple(p.x, p.z, p.y) || Math.abs(p.y - groundH(p.x, p.z)) > .05 ? 'stone' : surfaceAt(p.x, p.z), brook: p => Math.max(0, ...FOUNT.map(q => clamp(1 - Math.hypot(p.x - q[0], p.z - q[2]) / 16))) * .6,
  mist: () => { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 32; return [HEART[0] + Math.cos(a) * r, HEART[1] + Math.sin(a) * r]; },
  motes: [-26, -26], shaft: [-26, 2, -53], lights: [{ x: -26, y: 2, z: -53, r: 13, g: .5, live: 1 }], crows: () => { const [x, z] = out4(3, 5.4), a = rnd() * 6.28; return [x + Math.cos(a) * 4.2, 3.4 + rnd(), z + Math.sin(a) * 4.2]; },
  path: () => { const L = []; for (const [a, b, c, d] of WAYS) for (let t = 0; t <= 1; t += .1) L.push([lerp(a, c, t), lerp(b, d, t)]); return L; },
  mapColor(x, z, h, T) {
    for (const q of FOUNT) { const d = Math.hypot(x - q[0], z - q[2]); if (d < 1.8) return [210, 240, 255]; if (d < 5.6) return [36, 90, 200]; }
    const c = cave(x, z); if (c[0] < 0) { let k = c[2] - c[1] < 2.3 ? [22, 26, 40] : [92, 100, 124]; for (const b of boxes) if (!b.hid && x > b.x0 - .3 && x < b.x1 + .3 && z > b.z0 - .3 && z < b.z1 + .3 && b.y1 > c[1] + .3 && b.y0 < c[1] + 2) k = [186, 190, 204]; return k; }
    if (h > 7) return [12, 15, 26]; for (const [p, q] of LINES4) if (segD(x, z, p[0], p[1], q[0], q[1]) < .8) return [20, 20, 26]; return T.ruins(x, z, h, trailD(x, z) < 1.7 ? [112, 114, 124] : [64, 70, 88], [30, 32, 44]);
  }
};
