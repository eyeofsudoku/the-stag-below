// level3.js: The Green Below. A drowned valley almost without light, and the caves under it. Units are metres, north is -z.
U.uGrade.value.set(.86, 1.06, .84); U.uGradeK.value = .85; U.uFogIn.value.set(.008, .022, .012); _s = 37; CAVE_Z = 19.5;
const GREEN = [.16, .85, .3], MOSS = [.34, .8, .16], DEEP = [.08, .6, .38], BLOOD = [1.5, .36, .07]; FLAME = [.3, 1, .34];
OPEN = [
  [-50, 64, -50, 64, 9, 0, 0], [-50, 62, -34, 47, 6, 0, 0], [-26, 43, -26, 43, 12, 0, 0], [-16, 41, 4, 50, 5.5, 0, 0], [14, 52, 14, 52, 13, 0, 0], [14, 42, 14, 26, 6, 0, 0],
  [14, 18, 14, 18, 11.5, 0, 0], [14, 12, 14, 8, 6.5, 0, 0], [4, 17, -14, 15, 5, 0, 1], [-24, 15, -24, 15, 10, 1, 1], [-26, 10, -26, 6, 5.5, 1, 1],
  [24, 21, 40, 28, 5, 0, 2], [48, 33, 48, 33, 10.5, 2, 2], [48, 28, 48, 22, 6, 2, 2]
];
CAVES = [
  [14, 5, 14, -8, 3, 0, -3, 5.6], [14, -18, 14, -18, 11.5, -3, -3, 10], [24, -20, 39, -20, 3, -3, -4, 5.4], [48, -20, 48, -20, 10.5, -4, -4, 9.5], [48, 19, 50, -11, 3, 2, -4, 5.6],
  [6, -26, -5, -42, 3, -3, -6, 5.4], [-10, -50, -10, -50, 9.5, -6, -6, 8], [14, -28, 14, -44, 3, -3, -7, 5.4], [14, -51, 14, -51, 7, -7, -7, 7], [-2, -51, 8, -51, 3, -6, -7, 5.4],
  [16, -51, 26, -51, 4.6, -7, -7.9, 6.4], [31.5, -51, 31.5, -51, 12, -8.2, -8.2, 10.5],
  [31.5, -60, 32, -70, 3.2, -8.2, -9, 6.6], [32, -100, 32, -100, 32, -9, -9, 46],
  [-26, 3, -29, -10, 3, 1, -4, 5.6], [-34, -22, -34, -22, 12.5, -4, -4, 10], [-25, -30, -15, -43, 3, -4, -6, 5.4], [-45, -28, -56, -36, 3, -4, -5, 5.2], [-60, -42, -60, -42, 7.5, -5, -5, 7.5]
];
MOUTHS = [[14, 6, 0], [-26, 4, 1], [48, 20, 2]];
WAYS = [[-50, 66, -34, 47], [-34, 47, -16, 41], [-16, 41, 4, 50], [4, 50, 14, 44], [14, 44, 14, 24], [18, 14, 14, 8], [6, 17, -14, 15], [-14, 15, -26, 6], [22, 20, 40, 28], [40, 28, 48, 22]];
const BLACK = [-34, -22], PIT = { x: 32, z: -100, r: 32, y: -9 }; pit = (x, z) => Math.hypot(x - PIT.x, z - PIT.z) < PIT.r + .8 && z < -66; PITS = true; rim = (x, z) => pit(x, z) && !(z > -76 && Math.abs(x - PIT.x) < 7);
dig = (x, z, f) => { if (z < -72 && Math.hypot(x - PIT.x, z - PIT.z) < PIT.r + 3) return f - 11 * Math.min(clamp((-72 - z) / 25), 1 - .04 * smooth((z + 101) / 8)); // the floor sinks towards the statue
  const r = Math.hypot(x - BLACK[0], z - BLACK[1]); if (r < 11) f -= 1.2 * smooth((8.8 - r) / 2) * smooth((r - 2.6) / 1.4); return f; };
layGround(); MAT.white = mat(TEX.white);
buildGround(); gates(['sigilG', 'sigilG', 'sigilG'], [GREEN, DEEP, MOSS]);
const FOUNT = [[14, 19], [48, -20], [-60, -43]].map(([x, z]) => [x, (cave(x, z)[0] < 0 ? cave(x, z)[1] : groundH(x, z)) + .02, z]); for (const [x, y, z] of FOUNT) fountain(x, y, z);

/* ---------- the valley ---------- */
{ // where you wake: the portal ring, half sunk
  ring(-52, 2.2, 70, 2.5, .45, 18, i => i === 2 || i === 3, { k: 1.1 }); box(-55, -.5, 69, -49, .2, 71.4, 'flag'); lamp3(-52, 2.4, 68, 11, GREEN, .9); disc(-50, 63, 3, -.6, .1); glowcap(-56, 60, 1.2, GREEN); glowcap(-44, 66, 1, DEEP); rubble(-50, 63, 5, 8, 12, 0);
}
{ // the drowned garden: two rows of columns in shallow water
  pond(-37, 33, -15, 53, .34, 1); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const x = -34 + i * 4, z = 43 + s * 4.4 + i * .3, h = 3 + hash(i, s, 5) * 3.4; if (i === 2 && s > 0) continue; column(x, z, -.4, h, .5, h > 4.6); if (h > 4.6) ivyX(x, h, z + .75, 1.4, h * .7); }
  for (let i = 0; i < 3; i++) archWall('x', -32 + i * 4, 48.6, 1.5, 3, i === 1 ? 5.6 : 4.8, .8); quad(B('veil'), [-29.4, .2, 49], [-26.6, .2, 49], [-26.6, 5.2, 49], [-29.4, 5.2, 49], [[0, 0], [1, 0], [1, 1], [0, 1]], { tint: [.1, .8, .3], sky: 1, n: [0, 0, 1] }); for (const c of [-34, -30, -26, -22]) box(c - .5, -.4, 48.5, c + .5, 4.6, 49.5, 'brick');
  box(-28, -.5, 41, -24, .75, 45, 'flag'); box(-27, .7, 42, -25, 1.5, 44, 'carved', { fit: 1, k: 1.3 }); lamp3(-28, 2.6, 47.6, 12, GREEN, 1); lamp3(-22, 1.6, 39, 9, DEEP, .8); glowcap(-17, 47.4, 1.3, GREEN); glowcap(-36, 38, 1, MOSS);
}
{ // the abbey: green light behind three tall windows, and rows of broken arches
  const x = 14, z = 52; for (const [c, t] of [[-5, 8], [0, 11], [5, 7.2]]) { archWall('x', x + c, z + 10, 1.7, 4.4, t, 1); quad(B('veil'), [x + c - 1.7, 1, z + 10.6], [x + c + 1.7, 1, z + 10.6], [x + c + 1.7, 7.2, z + 10.6], [x + c - 1.7, 7.2, z + 10.6], [[0, 0], [1, 0], [1, 1], [0, 1]], { tint: [.12, .95, .3], sky: 1, n: [0, 0, -1] }); lamp3(x + c, 3.4, z + 8.6, 11, GREEN, .9); } for (const c of [-7.4, -2.5, 2.5, 7.4]) box(x + c - .8, -.4, z + 9.8, x + c + .8, 8.4 - Math.abs(c) * .3, z + 11.2);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = z - 6 + i * 5; if (s < 0 && i === 0) continue; archWall('z', q + 2.5, x + s * 7.6 - .4, 1.8, 3, s > 0 && i === 1 ? 7 : 5.4, .8); box(x + s * 7.6 - .5, -.4, q - .6, x + s * 7.6 + .5, 5.2, q + .6); } box(x - 1.6, -.4, z + 5.6, x + 1.6, 1.05, z + 7, 'carved', { fit: 2, k: 1.3 }); box(x - 3.4, -.4, z + 4.4, x + 3.4, .22, z + 9, 'flag'); candle(x - 1, 1.05, z + 6.3); candle(x + 1.1, 1.05, z + 6.2, .2); beam(B('brick'), [x - 4, .5, z - 3], [x - 1, .5, z - 5], .5, .45, 8); for (let t = 0; t <= 1; t += .25) posts.push({ x: lerp(x - 4, x - 1, t), z: lerp(z - 3, z - 5, t), r: .48, y0: 0, y1: 1 }); rubble(x, z, 4, 10, 12);
}
{ // the first fountain's court
  for (let i = 0; i < 8; i++) { const a = i * .785 + .39, px = 14 + Math.cos(a) * 8, pz = 19 + Math.sin(a) * 8; if (trailD(px, pz) < 1.6) continue; column(px, pz, groundH(px, pz) - .3, groundH(px, pz) + 2.4 + hash(i, 6) * 3, .45, i % 2 === 0); }
}
{ // the tree of knots
  const x = -25, z = 17, g = groundH(x, z), o = { k: .9 }; beam(B('bark'), [x, g - .5, z], [x + .8, g + 4.4, z + .3], 1.5, .8, 9, o); beam(B('bark'), [x + .8, g + 4.3, z + .3], [x - .6, g + 8.6, z - .4], .85, .35, 7, o); for (let i = 0; i < 9; i++) { const a = i * .698, r = 3 + hash(i, 1) * 1.6; beam(B('bark'), [x + Math.cos(a) * .9, g + .7, z + Math.sin(a) * .9], [x + Math.cos(a) * r, g - .25, z + Math.sin(a) * r], .42, .12, 5, o); const b = a + .3, y = g + 4.4 + i * .42, e = [x + Math.cos(b) * 4.4, y + 1.4, z + Math.sin(b) * 4.4]; beam(B('bark'), [x + .3, y, z], e, .26, .1, 5, o); beam(B('bark'), e, [e[0] + Math.cos(b + .8) * 1.6, e[1] - .5, e[2] + Math.sin(b + .8) * 1.6], .1, .03, 4, o);
    if (i % 2) { const y0 = e[1] - 2.6; beam(B('bark'), e, [e[0], y0, e[2]], .02, .02, 3, o); beam(B('glow'), [e[0], y0 - .3, e[2]], [e[0], y0, e[2]], .12, .1, 6, lit([.3, 1, .4])); lamp3(e[0], y0, e[2], 7, GREEN, .7); } } posts.push({ x, z, r: 1.6, y0: g - 1, y1: g + 9 }); ivyX(x, g + 4, z + 1.7, 2, 3);
}
{ // the blind watchtower
  const x = 51, z = 36, g = groundH(x, z); box(x - 2.6, g - .5, z - 2.6, x + 2.6, g + 9, z + 2.6, 'brick'); box(x - 3, g + 9, z - 3, x + 3, g + 9.7, z + 3, 'brick'); for (const [a, c] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6], [0, 2.6]]) box(x + a - .5, g + 9.6, z + c - .5, x + a + .5, g + 10.6, z + c + .5); for (const y of [2.4, 5.6]) { quad(B('veil'), [x - .7, g + y, z - 2.66], [x + .7, g + y, z - 2.66], [x + .7, g + y + 1.7, z - 2.66], [x - .7, g + y + 1.7, z - 2.66], [[0, 0], [1, 0], [1, 1], [0, 1]], { tint: [.2, .7, .15], sky: 1, n: [0, 0, -1] }); } lamp3(x - .4, g + 4, z - 4, 11, MOSS, 1); ivyX(x - 1, g + 8, z + 2.72, 3, 6); box(x - 3.4, g - .4, z - 1.2, x - 2.6, g + .42, z + 1.2, 'flag'); brazier(43, groundH(43, 37), 37, .8); rubble(48, 32, 5, 8.6, 12);
}
/* ---------- below ---------- */
{ // the root hall: roots as thick as pillars come down through the roof
  for (let i = 0; i < 9; i++) { const a = i * .698 + .5, r = 5.4 + (i % 3) * 1.7, x = 14 + Math.cos(a) * r, z = -18 + Math.sin(a) * r, c = cave(x, z); if (c[0] > -1 || Math.abs(x - 14) < 2.4) continue; beam(B('bark'), [x + .6, c[2] + .6, z], [x, c[1] + 2.6, z + .4], .55, .34, 7, { sky: 0, k: 1.1 }); beam(B('bark'), [x, c[1] + 2.7, z + .4], [x + .3, c[1] - .4, z], .34, .62, 7, { sky: 0, k: 1.1 }); posts.push({ x: x + .15, z: z + .2, r: .5, y0: c[1] - 1, y1: c[2] }); } glowcap(8, -12, 1.4, GREEN); glowcap(19.6, -25, 1.2, DEEP); glowcap(22, -14.6, 1, MOSS); lamp3(14, 1, -18, 13, DEEP, .8); disc(14, -18, 2.6, -4, cave(14, -18)[1] + .14);
}
{ // the pale mushrooms, round the second fountain
  for (const [a, r, s, c] of [[.4, 7.6, 1.9, GREEN], [1.5, 8, 1.4, DEEP], [2.4, 7.2, 1.7, MOSS], [3.6, 7.8, 1.3, GREEN], [4.9, 8.2, 2, DEEP], [5.6, 7, 1.1, GREEN]]) glowcap(48 + Math.cos(a) * r, -20 + Math.sin(a) * r, s, c);
}
{ // the black water, with a stone boat in it
  const [x, z] = BLACK; pond(x - 10.5, z - 10.5, x + 10.5, z + 10.5, -4.4, 0); const y = cave(x, z)[1]; box(x - 1.7, y - .5, z - .7, x + 1.7, y + .7, z + .7, 'brick', { k: 1.2 }); box(x + 1.7, y, z - .4, x + 2.5, y + 1.3, z + .4, 'carved', { fit: 1, k: 1.3 }); box(x - 2.4, y, z - .4, x - 1.7, y + 1.1, z + .4, 'carved', { fit: 1, k: 1.3 }); lamp3(x, y + 2.6, z, 13, DEEP, 1); for (const [a, c] of [[9.4, 3], [6.6, 1.8], [4.4, .8]]) box(x + a - .8, -7, z + c - .7, x + a + .8, -4.1, z + c + .7, 'flag'); glowcap(x - 10, z + 4, 1.5, GREEN); glowcap(x + 4, z - 11, 1.2, DEEP);
}
{ // the bone chapel: skulls in niches, and a green candle altar
  const [x, z] = [-10, -50], f = cave(x, z)[1], bone = { sky: 0, tint: [.62, .68, .5] }; for (let w = 0; w < 5; w++) { const a = 3.5 + w * .42, cx = x + Math.cos(a) * 7.8, cz = z + Math.sin(a) * 7.8; box(cx - .9, f - .5, cz - .5, cx + .9, f + 3.4, cz + .5, 'brick', { k: 1.1 }); for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const px = cx - .6 + q * .4, py = f + .7 + r * .85; beam(B('white'), [px, py, cz + .5], [px, py + .02, cz + .68], .14, .11, 7, bone); for (const s of [-1, 1]) beam(B('white'), [px + s * .045, py + .02, cz + .68], [px + s * .045, py + .02, cz + .695], .032, .03, 5, { sky: 0, tint: [.02, .03, .02] }); } }
  box(x - 1.3, f - .4, z - 3.4, x + 1.3, f + 1, z - 2.2, 'carved', { fit: 2, k: 1.3 }); for (const s of [-.9, 0, .9]) candle(x + s, f + 1, z - 2.8, .2 + Math.abs(s) * .2); lamp3(x, f + 2.4, z - 1.4, 12, GREEN, 1); lamp3(x + 5, f + 2, z + 3, 8, DEEP, .6); for (const [a, c] of [[-5, 4], [4.6, 5]]) column(x + a, z + c, f - .3, f + 4.4, .5);
}
{ // the deepest fountain
  const f = cave(-60, -43)[1]; for (const [a, s] of [[.6, 1.2], [2.4, 1], [4.2, 1.4]]) glowcap(-60 + Math.cos(a) * 5.4, -42 + Math.sin(a) * 5.4, s, DEEP); for (const s of [-1, 1]) box(-60 + s * 4.6 - .5, f - .4, -47.4, -60 + s * 4.6 + .5, f + 4 + s * .4, -46.4);
}
/* ---------- the bars, and what is behind them ---------- */
const BARX = 21.6, VT = [29.8, 0, -51]; { const c = cave(VT[0], VT[2]); VT[1] = c[1] + 1.55; }
const VLIGHTS = [], GATE = { rise: 3.9, top: -3.5 };
{
  const f = -7.6, z0 = -54.8, z1 = -47.2, top = f + 4.1, x = BARX; box(x - .5, f - 2, z0 - 7, x + .5, f + 11, z0, 'brick'); box(x - .5, f - 2, z1, x + .5, f + 11, z1 + 7, 'brick'); box(x - .55, top, z0, x + .55, f + 11, z1, 'brick'); box(x - .6, f - 2, z0, x + .6, f + .72, z1, 'flag'); for (const s of [-1, 1]) box(x + s * .95 - .36, f - 2, z0 + 1.6, x + s * .95 + .36, f + .34, z1 - 1.6, 'flag'); box(x + 1.25, f - 2, z0 + 1.6, x + 2.1, f - .1, z1 - 1.6, 'flag');
  const iron = { sky: 0, tint: [.34, .32, .3] }, gb = new Batch(); for (let z = z0 + .3; z < z1; z += .46) { beam(gb, [x, f + .5, z], [x, top + .1, z], .032, .032, 6, iron); beam(gb, [x - .02, f + 1.7, z], [x + .02, f + 1.8, z], .045, .045, 6, iron); } for (const y of [f + .74, top - .5]) beam(gb, [x, y + .05, z0], [x, y + .05, z1], .055, .055, 4, iron); GATE.geo = gb.geo(); boxes.push(GATE.box = { x0: x - .3, x1: x + .3, y0: f - 2, y1: f + 11, z0, z1 });
  const [tx, ty, tz] = VT, g = ty - 1.55; disc(tx, tz, 3.1, g - 1, g + .3, 'flag'); disc(tx, tz, 2.3, g - 1, g + .55, 'flag'); box(tx - .62, g + .5, tz - 1.35, tx + .62, ty, tz + 1.35, 'carved', { fit: 3, k: 1.2 }); box(tx - .74, ty - .14, tz - 1.5, tx + .74, ty, tz + 1.5, 'flag');
  for (const [a, c] of [[-4.4, -5.6], [-4.4, 5.6], [6.8, -5.2], [6.8, 5.2]]) { const y = cave(tx + a, tz + c)[1]; beam(B('rock'), [tx + a, y - .2, tz + c], [tx + a, y + .9, tz + c], .26, .14, 6, { sky: 0 }); beam(B('rock'), [tx + a, y + .85, tz + c], [tx + a, y + 1.1, tz + c], .2, .5, 8, { sky: 0 }); posts.push({ x: tx + a, z: tz + c, r: .5, y0: y - 1, y1: y + 1.1 }); FIRES.push([tx + a, y + 1.5, tz + c, 2, 1]); const l = { x: tx + a, y: y + 2.2, z: tz + c, r: 15, c: BLOOD, g: 1.9, g0: 1.9, keep: 1 }; LIGHTS.push(l); VLIGHTS.push(l); } { const l = { x: tx, y: ty + 2.6, z: tz, r: 11, c: BLOOD, g: 1.5, g0: 1.5, keep: 1 }; LIGHTS.push(l); VLIGHTS.push(l); }
  quad(B('sigilR'), [tx + 10.4, g + 1.8, tz - 3], [tx + 10.4, g + 1.8, tz + 3], [tx + 10.4, g + 7.8, tz + 3], [tx + 10.4, g + 7.8, tz - 3], [[0, 0], [1, 0], [1, 1], [0, 1]], { tint: [.8, .8, .8], sky: 0, n: [-1, 0, 0] });
}
// The crowd: a ring round the table with a gap towards the bars, so that you see what they are looking at. The first one leads.
const CROWD = [[VT[0] + 1.35, VT[2]], ...[[1.5, -3.1], [1.9, 2.9], [2.5, -1.9], [3.1, 2.1]].map(([a, c]) => [BARX + a, VT[2] + c])]; for (const [r, n, gap] of [[3.8, 8, .66], [5.1, 11, .52], [6.4, 13, .62]]) for (let i = 0; i < n; i++) { const a = -Math.PI + gap + (i + .5) / n * (Math.PI * 2 - gap * 2) + (hash(i, r, 11) - .5) * .12, x = VT[0] + Math.cos(a) * r, z = VT[2] + Math.sin(a) * r * .92, q = cave(x, z); if (q[0] > -.8 || x < BARX + 1.6 || posts.some(p => p.y1 < 0 && p.y1 > -8 && Math.hypot(p.x - x, p.z - z) < .8 && p.r < 1)) continue; CROWD.push([x, z]); }
const CROWD3 = CROWD.map(([x, z], i) => [x, i ? cave(x, z)[1] : VT[1] - 1, z]);

/* ---------- dead trees and reeds ---------- */
{
  const b = B('bark'), o = { sky: 1, k: .7 }; let n = 0; const busy = (x, z, m) => boxes.some(q => x > q.x0 - m && x < q.x1 + m && z > q.z0 - m && z < q.z1 + m) || posts.some(q => Math.hypot(q.x - x, q.z - z) < q.r + m + .5);
  for (let t = 0; n < 52 && t < 4000; t++) { const x = range(-60, 60), z = range(4, 74), [d] = field(OPEN, x, z), h = groundH(x, z); if (d > -.8 || d < -6 || h > 9 || trailD(x, z) < 2.4 || busy(x, z, 1.1) || Math.hypot(x - 14, z - 18) < 8) continue; n++;
    const s = range(.8, 1.5), a0 = rnd() * 6, lean = range(-.8, .8); beam(b, [x, h - .4, z], [x + lean, h + 4.4 * s, z + .2], .3 * s, .17 * s, 6, o); beam(b, [x + lean, h + 4.3 * s, z + .2], [x + lean * 1.7, h + 8 * s, z - .3], .17 * s, .03, 5, o); for (let i = 0; i < 5; i++) { const a = a0 + i * 1.3, y = h + (2.6 + i * .8) * s, q = [x + lean * .7 + Math.cos(a) * 1.7 * s, y + .5 * s, z + Math.sin(a) * 1.7 * s]; const k = (y - h + .4) / (4.4 * s + .4), k2 = (y - h - 4.3 * s) / (3.7 * s); beam(b, k < 1 ? [x + lean * k, y, z + .2 * k] : [x + lean * (1 + .7 * k2), y, z + .2 - .5 * k2], q, .08 * s, .04, 4, o); beam(b, q, [q[0] + Math.cos(a + .6) * .8, q[1] - .9, q[2] + Math.sin(a + .6) * .8], .04, .01, 3, o); }
    if (n % 3 === 0) card(B('ivy'), x + lean * .6, h + 1.4 * s, z + .4, 1.3, 2.6 * s, a0, { sky: 1, k: .8, n: [0, .4, 1] }); posts.push({ x, z, r: .32 * s, y0: h - 1, y1: h + 40, tree: 1 }); }
  for (const [x, z, c, s] of [[-39, 54, GREEN, 1.2], [-8, 43.6, DEEP, 1.3], [18.6, 34, GREEN, 1.2], [9.6, 30, MOSS, 1], [-6, 12.4, GREEN, 1.3], [-31, 9.6, DEEP, 1.4], [31, 21, GREEN, 1.2], [41.4, 25, DEEP, 1.1], [54, 27, GREEN, 1.3]]) if (!busy(x, z, .3)) glowcap(x, z, s, c);
  const m = new Batch(); for (const a of [.2, 1.25, 2.3]) card(m, 0, -.05, 0, 1.2, 1, a, { tint: [.75, 1.1, .8], sky: 1, n: [0, 1, 0] }); const L = []; for (let t = 0; L.length < 460 && t < 9000; t++) { const x = range(-60, 60), z = range(4, 74), h = groundH(x, z); if (h > 9.5 || field(OPEN, x, z)[0] > -.6 || trailD(x, z) < 1.3 || Math.hypot(x - 14, z - 19) < 4.5 || boxes.some(q => x > q.x0 - .2 && x < q.x1 + .2 && z > q.z0 - .2 && z < q.z1 + .2 && q.y1 > h + .1)) continue; L.push([x, h, z, range(.5, 1.5)]); }
  const mesh = new THREE.InstancedMesh(m.geo(), MAT.fern, L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); mesh.frustumCulled = false; L.forEach(([x, y, z, s], i) => { Q.setFromAxisAngle(Y, i); M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(s, s, s)); mesh.setMatrixAt(i, M); const c = .5 + hash(i, 9) * .5; mesh.setColorAt(i, new THREE.Color(c, c, c)); }); INST.push(mesh);
}
GLADES.push([-46, groundH(-46, 58), 58], [-4, groundH(-4, 46), 46], [14, groundH(14, 33), 33], [-20, groundH(-20, 11), 11], [42, cave(42, -14)[1], -14], [19, cave(19, -20)[1], -20]);
for (const l of LIGHTS) if (!l.keep) { l.g *= 1.15; l.r *= 1.05; }

/* ---------- what is hidden here ---------- */
const SECRETS = [
  [200, 'Coin of the drowned', 'coin'], [201, 'Green glass shard', 'shard'], [202, 'Bell without a tongue', 'bell'], [203, 'Cup of still water', 'cup'], [204, 'Knotted ring', 'ring'], [205, "Watchman's key", 'key'],
  [206, 'Root idol', 'idol'], [207, 'Pale bead', 'bead'], [208, 'Tablet of the ferryman', 'tablet'], [209, 'Antler of bone', 'antler'], [210, 'White mask', 'mask'], [211, 'Heart of the fountain', 'shard']
];
const LYING = [
  ['feather', -46, 61, 1], ['feather', -20, 44.6, 1], ['feather', 10, 46.6, 1], ['feather', -20, 18.6, 2], ['feather', 45, 31, 3],
  ['mushroom', -54, 58, 1], ['mushroom', 17.6, 37, 1], ['mushroom', -19, 9.4, 2], ['mushroom', 10, -23, -2], ['mushroom', 43, -14, -3], ['mushroom', -26, -27, -3], ['mushroom', -14, -45.6, -5]
];
const HIDES = [
  ['urn', -55.6, 68, 1, 0, 200], ['chest', -26, 40.2, 1, N_, 201], ['stone', 14, 57.6, .8, N_, 202], ['urn', 20.6, 13.6, 1, 0, 203], ['leaves', -29.4, 20, 2, 0, 204], ['stone', 48.4, 36, 3.75, W_, 205],
  ['chest', 21.6, -20.6, -2, W_, 206], ['leaves', 54, -26.6, -3, 0, 207], ['chest', -40, -30.4, -3, .8, 208], ['stone', -10, -52.2, -5.5, S_, 209], ['urn', 12.2, -54.6, -6, 0, 210], ['slab', -60, -37.6, -4, .3, 211],
  ['urn', -42, 52, 1, 0, 'match'], ['urn', -12, 45, 1, 0, 'match'], ['urn', 8, 49, 1, 0, 'match'], ['urn', 7, 23.4, 1, 0, 'match'], ['urn', 52, 28, 3, 0, 'match'], ['urn', 6.6, -20, -2, 0, 'match'], ['urn', -4, -46, -5, 0, 'match'], ['urn', -42, -17, -3, 0, 'match']
];
const MOODS = [
  { name: 'Drowned green', fog: [.018, .05, .028], top: [.004, .012, .008], amb: [.055, .15, .085], sun: [.05, .15, .08], far: 38, lamp: 1, moon: .35, shaft: [.35, 1.1, .5] },
  { name: 'Black pine', fog: [.01, .03, .026], top: [.003, .008, .008], amb: [.045, .12, .1], sun: [.04, .11, .09], far: 34, lamp: 1, moon: .2, shaft: [.3, 1, .7] },
  { name: 'Poison moss', fog: [.04, .06, .016], top: [.008, .014, .004], amb: [.085, .15, .05], sun: [.09, .16, .04], far: 38, lamp: 1, moon: .3, shaft: [.6, 1.1, .3] }
];
const at3 = (x, z, r, lo = -12, hi = 12) => p => Math.hypot(p.x - x, p.z - z) < r && p.y > lo && p.y < hi;
const PLACES = [
  { n: 'Where the green begins', t: at3(-50, 63, 7) }, { n: 'The drowned garden', t: at3(-27, 43, 8.6) }, { n: 'The green abbey', t: at3(14, 54, 8.4) }, { n: 'The first fountain', t: at3(14, 19, 6) },
  { n: 'The tree of knots', t: at3(-25, 17, 6.4) }, { n: 'The blind watchtower', t: at3(50, 34, 7) }, { n: 'The root hall', t: at3(14, -18, 9, -9, 4) }, { n: 'The pale mushrooms', t: at3(48, -20, 8.6, -9, 4) },
  { n: 'The black water', t: at3(-34, -22, 10.6, -9, 4) }, { n: 'The bone chapel', t: at3(-10, -50, 7.6, -9, 1) }, { n: 'The bars', t: p => p.x > 14 && p.x < 22 && p.z < -46 && p.z > -57 && p.y < 0 }, { n: 'The deepest fountain', t: at3(-60, -42, 6.2, -9, 1) }
];
const MARK = { 'Where the green begins': [-50, 64], 'The drowned garden': [-26, 43], 'The green abbey': [14, 54], 'The first fountain': [14, 19], 'The tree of knots': [-25, 17], 'The blind watchtower': [51, 36], 'The root hall': [14, -18], 'The pale mushrooms': [48, -20], 'The black water': [-34, -22], 'The bone chapel': [-10, -50], 'The bars': [20, -51], 'The deepest fountain': [-60, -42] };
const SPOTS = {};
const LV = {
  n: 3, name: 'The Green Below', enter: 'Step out of the portal', intro: 'Level 3. There is less light here. The goblins are braver, and far below, voices are singing.',
  start: [-50, 64.5, -.75], cam: [11.6, 2.1, 25.6, .06, -.12], mood: 0, lamp: true, lampC: [.55, .95, .5], flame: 0x7dff8a, creatures: true, fight: true, ambIn: [.045, .12, .068], fountains: FOUNT,
  vigil: { table: VT, turn: Math.PI / 2, crowd: CROWD3, bars: [BARX, -51, -7.4], near: 8, far: 17, lights: VLIGHTS, gate: GATE }, still: p => p.y < -3 && p.x > 5 && p.z < -36,
  signs: [[14, 62.6, 'A veil of light. You can walk through it.'], [-28, 49, 'A veil of light. You can walk through it.']],
  cap: 14, top: 14.5, out: (x, z) => Math.abs(x) > 73 || z > 80 || z < (Math.hypot(x - PIT.x, z - PIT.z) < PIT.r ? PIT.z - PIT.r + .5 : -70),
  solid(x, z, y) { if (y > 13.5) return false; const c = cave(x, z); return c[0] < 0 && (c[2] - y < 2.3 || (c[0] > -.8 && (x > BARX && x < 50 && z < -38 || pit(x, z)))); },
  roof: (x, z) => { const c = cave(x, z); return c[0] < 0 ? pit(x, z) ? Math.min(c[2], 15.4) : c[2] : 99; }, floor: (x, z) => cave(x, z)[1],
  inside: p => underTemple(p.x, p.z, p.y) ? 1 : 0, surf: p => underTemple(p.x, p.z, p.y) || Math.abs(p.y - groundH(p.x, p.z)) > .05 ? 'stone' : surfaceAt(p.x, p.z),
  brook: p => Math.max(0, ...FOUNT.map(q => clamp(1 - Math.hypot(p.x - q[0], p.z - q[2]) / 16))) * .6,
  mist: () => { const q = OPEN[rnd() * OPEN.length | 0], t = rnd(); return [lerp(q[0], q[2], t) + range(-4, 4), lerp(q[1], q[3], t) + range(-4, 4)]; },
  motes: [-34, -22], shaft: [-34, 1.6, -22], lights: [{ x: -34, y: 2, z: -22, r: 15, g: .5, live: 1 }], crows: () => [range(-29, -23), 1.6, range(42, 44)],
  path: () => { const L = []; for (const [a, b, c, d] of WAYS) for (let t = 0; t <= 1; t += .1) L.push([lerp(a, c, t), lerp(b, d, t)]); return L; },
  mapColor(x, z, h, T) {
    for (const q of FOUNT) { const d = Math.hypot(x - q[0], z - q[2]); if (d < 1.8) return [210, 240, 255]; if (d < 5.6) return [36, 120, 230]; }
    const c = cave(x, z); if (c[0] < 0) { if (x > BARX && x < 45 && z < -38 || pit(x, z)) return [120, 44, 22]; if (T.waterY(x, z) > c[1]) return [20, 60, 52]; let k = c[2] - c[1] < 2.3 ? [18, 40, 30] : [78, 118, 92]; for (const b of boxes) if (!b.hid && x > b.x0 - .3 && x < b.x1 + .3 && z > b.z0 - .3 && z < b.z1 + .3 && b.y1 > c[1] + .3 && b.y0 < c[1] + 2) k = [190, 202, 176]; return k; }
    if (h > 9.5) return [10, 24, 18]; if (T.waterY(x, z) > h) return [24, 84, 70]; return T.ruins(x, z, h, trailD(x, z) < 1.7 ? [116, 124, 92] : [40, 78, 50], [22, 46, 30]);
  }
};
