// level2.js: The Blue Hollow. A night gorge under open sky, and caves below it. Units are metres, north is -z.
U.uGrade.value.set(.98, .84, 1.16); U.uGradeK.value = .85; U.uFogIn.value.set(.022, .03, .085); _s = 23; // all stone and earth turn blue

/* ---------- the shape of the level ----------
   OPEN is the gorge: capsules from (ax, az) to (bx, bz) with a radius and a floor height at each end. Everything else is cliff.
   CAVES are the same, under the cliffs, with a ceiling height as the last number. MOUTHS join the two: a gate facing south at x, z. */
OPEN = [
  [0, 64, 0, 64, 10, 0, 0], [0, 62, -4, 42, 6.5, 0, 0], [-4, 40, -4, 40, 9, 0, 0], [-4, 40, 3, 8, 7, 0, 0], [4, 4, 4, 4, 14, 0, 0], [4, 0, 4, -10, 7, 0, 0],
  [32, 23, 32, 23, 10.5, 1, 1], [10, 10, 30, 21, 5, 0, 1], [30, 18, 30, 12, 5.5, 1, 1],
  [-32, 33, -32, 33, 13, 1, 1], [-8, 37, -28, 33, 5, 0, 1], [-34, 24, -34, 16, 5.5, 1, 1],
  [0, 51, 13, 51, 4.5, 0, 0], [13, 51, 29, 51, 3.4, 0, 8], [36, 51, 36, 51, 7, 8, 8]
];
CAVES = [
  [4, -13, 4, -26, 3, 0, -4, 5.6], [4, -36, 4, -36, 11.5, -4, -4, 10], [-4, -43, -24, -44, 3, -4, -6, 5.4], [-32, -44, -32, -44, 13.5, -6, -6, 11],
  [-43, -44, -55, -44, 3, -6, -5.5, 5.2], [-59, -44, -59, -44, 5, -5.5, -5.5, 5], [12, -43, 30, -45, 3, -4, -3, 5.4], [38, -45, 38, -45, 10.5, -3, -3, 8.5],
  [45, -37, 54, -23, 3, -3, -1, 5.4], [56, -16, 56, -16, 9, -1, -1, 10], [50, -9, 37, 1, 3, -1, .6, 5.4], [37, 1, 30, 9, 3, .6, 1, 5.6],
  [-38, -33, -48, -14, 3, -6, -3, 5.4], [-50, -6, -50, -6, 9, -3, -3, 9.5], [-45, 1, -36, 7, 3, -3, .4, 5.4], [-36, 7, -34, 13, 3, .4, 1, 5.6]
];
MOUTHS = [[4, -12, 0], [30, 10, 1], [-34, 14, 1]];
const LAKE = [-32, -44], HOLLOW = [4, -36], lavaZ = x => -37 + 1.1 * Math.sin(x * .55);
const inHollow = (x, z) => Math.hypot(x - HOLLOW[0], z - HOLLOW[1]) < 11.6;
// Trodden ways through the gorge.
WAYS = [[0, 66, -4, 42], [-4, 42, 3, 12], [3, 12, 4, -10], [-4, 40, -26, 33], [-28, 32, -34, 16], [8, 12, 30, 20], [30, 20, 30, 12], [-2, 51, 13, 51]];
hot = (x, z, w) => inHollow(x, z) && Math.abs(z - lavaZ(x)) < w;
dig = (x, z, f) => { if (inHollow(x, z)) f -= 1.9 * smooth(1.75 - Math.abs(z - lavaZ(x)) / 1.7); const r = Math.hypot(x - LAKE[0], z - LAKE[1]); if (r < 12) f -= 1.15 * smooth((9.6 - r) / 2) * smooth((r - 2.4) / 1.4); return f; };
layGround();

/* ---------- colours that glow, only here ---------- */
TEX.lava = makeTex(64, 64, (x, y) => { const n = tn(x, y, 16, 301) * .55 + tn(x, y, 4, 302) * .45, c = Math.abs(n - .5); return c < .045 ? [255, 236, 150] : c < .12 ? [255, 150, 40] : c < .2 ? [196, 58, 14] : [74, 18, 16]; });
MAT.lava = mat(TEX.lava, { glow: 1, flow: .02 });
MAT.sigilO = mat(TEX.sigil, { alpha: 1, add: 1, double: 1 });
buildGround();
gates(['sigilO', 'sigilB', 'sigilV'], [EMBER, MOONBLUE, VIOLET]);

/* ---------- places in the gorge ---------- */
{ // where the portal lets you out
  ring(0, 2.4, 70.4, 2.5, .45, 18, i => i === 4 || i === 5, { k: 1.2 }); box(-3.2, -.5, 69.2, 3.2, .2, 71.6, 'flag'); for (const s of [-1, 1]) box(s * 3.7 - .5, -.4, 69.8, s * 3.7 + .5, 3 + s * .8, 71, 'brick'); disc(0, 64, 3.2, -.6, .12); card(B('sigilB'), 0, .2, 70.6, 3.6, 3.6, 0, { tint: [.7, .7, .7], sky: 1 }); lamp3(0, 2.4, 68.6, 11, TEAL, .9); crystals(-6.6, 60, VIOLET, 1.1); crystals(6.8, 66, MOONBLUE, 1); rubble(0, 64, 5, 9, 14, 0);
}
{ // the moon gate: a stone ring across the path, with the moon behind it
  const x = -1, z = 26; box(x - 7.5, -.5, z - .9, x - 3.5, 2.6, z + .9); box(x + 3.5, -.5, z - .9, x + 7.5, 1.7, z + .9); ring(x, 3.1, z, 3.5, .62, 22, i => i >= 14 && i <= 18, { k: 1.25 }); for (let i = 0; i < 22; i++) { if (i >= 14 && i <= 18) continue; const a = i / 22 * 6.283, c = (i + 1) / 22 * 6.283; beam(B('glow'), [x + Math.cos(a) * 2.98, 3.1 + Math.sin(a) * 2.98, z + .3], [x + Math.cos(c) * 2.98, 3.1 + Math.sin(c) * 2.98, z + .3], .05, .05, 4, lit([1, .52, .14])); }
  disc(x, z + 5.2, 2.7, -.5, .1); quad(B('sigilB'), [x - 2.5, .16, z + 7.7], [x + 2.5, .16, z + 7.7], [x + 2.5, .16, z + 2.7], [x - 2.5, .16, z + 2.7], [[0, 0], [1, 0], [1, 1], [0, 1]], { tint: [1, 1, 1], sky: 1, n: [0, 1, 0] }); lamp3(x, 1, z + 5.2, 8, MOONBLUE, 1); lamp3(x, 4, z + 1.2, 10, EMBER, .8);
  for (const s of [-1, 1]) torch(x + s * 4.4, 3.3 - s * .4, z + 1.2);
}
{ // the court of the rune pillar
  const [x, z] = [4, 3]; disc(x, z, 7.4, -.6, .12); disc(x, z, 5.2, -.6, .24); disc(x, z, 3, -.6, .4); box(x - 1, .2, z - 1, x + 1, 9.5, z + 1, 'brick', { k: 1.15 }); box(x - 1.3, .2, z - 1.3, x + 1.3, 1.1, z + 1.3); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = 1.6 + i * .85, w = .16 + hash(i, s, 9) * .3; box(x - w, y, z + s * 1.02 - .02, x + w * .4, y + .12, z + s * 1.02 + .02, 'glow', { ghost: 1, tint: [.45, .8, 1] }); box(x - .05 + w * .3, y, z + s * 1.02 - .02, x + .06 + w * .3, y + .5, z + s * 1.02 + .02, 'glow', { ghost: 1, tint: [.45, .8, 1] }); }
  lamp3(x, 3, z + 2.4, 12, MOONBLUE, 1); lamp3(x, 3, z - 2.4, 12, MOONBLUE, .8); for (let i = 0; i < 6; i++) { const a = i * 1.047 + .5; const px = x + Math.cos(a) * 9, pz = z + Math.sin(a) * 9; if (trailD(px, pz) < 1.4) continue; slabUp(px, pz, 1.6 + hash(i, 2) * 1.2, .5, a); candle(px - Math.cos(a), groundH(px, pz) + .05, pz - Math.sin(a), .35); }
  brazier(-7, groundH(-7, -2), -2); brazier(14.4, groundH(14.4, -1), -1);
}
{ // the rain altar: a great round seal under a gable, facing west
  const x = 39, z = 24; box(x, .5, z - 4, x + 2.4, 7, z + 4, 'brick', { k: 1.1 }); for (const s of [-1, 1]) { column(x - .5, z + s * 3.3, .9, 6.4, .55); box(x - 1.1, 6.4, z + s * 2 - 2.1, x + 1, 7.3, z + s * 2 + 2.1, 'carved', { fit: 3, k: 1.2 }); box(x - .6, 7.3, z + s * 1.5 - 1.5, x + 1.4, 8.4, z + s * 1.5 + 1.5); } box(x - .6, 8.4, z - 1.4, x + 1.4, 9.5, z + 1.4);
  for (const [r, h] of [[4.6, 1.25], [3.4, 1.55], [2.2, 1.85]]) { beam(B('flag'), [x - 2, .4, z], [x - 2, h, z], r, r, 14); posts.push({ x: x - 2, z, r: r - .2, y0: 0, y1: h }); } card(B('sigilB'), x - .08, 2, z, 4.4, 4.4, Math.PI / 2, { tint: [1, 1, 1], sky: 1 }); FIRES.push([x - 2, 2.2, z, 1.6]); lamp3(x - 2.4, 2.8, z, 11, EMBER, 1); lamp3(x - 1.6, 4.6, z, 9, TEAL, .8); for (const s of [-1, 1]) brazier(x - 6, groundH(x - 6, z + s * 5), z + s * 5, .8); crystals(26, 28.6, MOONBLUE, 1.1); rubble(32, 23, 6, 9, 12);
}
{ // the violet ruins
  const x = -33, z = 33, o = { k: 1.1 }; for (const [c, t] of [[-4.6, 7.4], [0, 9], [4.6, 6.2]]) { archWall('x', x + c, z + 7, 1.5, 3.4, t, .9, o); quad(B('veil'), [x + c - 1.4, 1, z + 7.8], [x + c + 1.4, 1, z + 7.8], [x + c + 1.4, 5.8, z + 7.8], [x + c - 1.4, 5.8, z + 7.8], [[0, 0], [1, 0], [1, 1], [0, 1]], { tint: [.78, .2, 1.1], sky: 1, n: [0, 0, -1] }); lamp3(x + c, 3, z + 5.6, 9, VIOLET, .75); } for (const c of [-6.9, -2.3, 2.3, 6.9]) box(x + c - .8, .4, z + 6.8, x + c + .8, 7.6 - Math.abs(c) * .3, z + 8, 'brick', o);
  for (const c of [-3, 2.2]) archWall('z', z + c, x - 8.4, 1.5, 3, c < 0 ? null : 5.6, .8, o); for (const c of [-5, -.5, 4.4]) box(x - 8.6, .4, z + c - .6, x - 7.4, 5.2 + c * .2, z + c + .6, 'brick', o); for (const [a, b, h] of [[6.4, 3, 3.6], [6.4, -1.4, 5.8], [3, -5.4, 2.2], [-3, -5.6, 4.6]]) column(x + a, z + b, .8, .8 + h, .55, h > 4.4); box(x - 7, .6, z - 4.6, x + 5, 1.12, z + 6.8, 'flag'); box(x - 7, 1.1, z + 3.4, x - 2.6, 2.2, z + 6.8); beam(B('brick'), [x + .4, 1.5, z - 1], [x + 3.8, 1.5, z + .8], .45, .42, 8); for (let t = 0; t <= 1; t += .25) posts.push({ x: x + lerp(.4, 3.8, t), z: z + lerp(-1, .8, t), r: .45, y0: 0, y1: 1.95 });
  crystals(x + 9, z + 5, VIOLET, 1.4); crystals(x - 4.6, z - 8, VIOLET, 1); rubble(x, z, 7, 11, 16);
}
{ // the cliff stair and its broken gate
  for (let i = 0; i < 24; i++) { const x = 12.6 + i * .69, y = (i + 1) / 24 * 8.05; box(x, y - 1.6, 49, x + .72, y, 53, 'flag'); if (i % 5 === 2) for (const s of [-1, 1]) box(x - .3, y - 1, 51 + s * 2.4 - .35, x + .9, y + 1 + (i % 3) * .3, 51 + s * 2.4 + .35); } box(29, 6, 48.4, 40, 8.06, 53.6, 'flag');
  for (const s of [-1, 1]) box(33.2, 7.5, 51 + s * 2.6 - .8, 34.9, 13.6 + s, 51 + s * 2.6 + .8); box(33, 13, 48, 35.1, 14.2, 52, 'carved', { fit: 4, k: 1.3 }); archWall('z', 51, 33.6, 1.8, 10.6, 14, .8, { k: 1.2 }); brazier(38.6, 8.05, 48.8); brazier(38.6, 8.05, 53.2); lamp3(36, 11, 51, 13, EMBER, 1); lamp3(16, 3.4, 51, 9, EMBER, .5); torch(13, 2.6, 48.7); rubble(36, 51, 4.6, 6.4, 7, 8);
}
/* ---------- places below ---------- */
{ // the ember hollow, with a river of fire
  const b = B('lava'); for (let x = -8; x < 16; x += 2) for (let z = -41; z < -33; z += 2) quad(b, [x, -4.85, z + 2], [x + 2, -4.85, z + 2], [x + 2, -4.85, z], [x, -4.85, z], [[x / 5, -(z + 2) / 5], [(x + 2) / 5, -(z + 2) / 5], [(x + 2) / 5, -z / 5], [x / 5, -z / 5]], { tint: [1, 1, 1], sky: 0, n: [0, 1, 0] });
  for (const x of [-4.5, .6, 7.6, 12]) lamp3(x, -3.6, lavaZ(x), 9.5, x % 2 ? RED : EMBER, 1); box(2.5, -4.75, -40.3, 5.5, -3.82, -33.4, 'flag'); for (const z of [-40, -33.8]) for (const s of [-1, 1]) box(4 + s * 1.75 - .3, -4.6, z - .3, 4 + s * 1.75 + .3, -2.5, z + .3); for (const s of [-1, 1]) torch(4 + s * 1.75, -1.7, -33.8);
  for (const [x, z, h] of [[11.5, -30.4, 1.7], [-3.6, -30.6, 1.3], [-4.6, -41.3, 1], [10.8, -43.4, 1.9]]) slabUp(x, z, h, .8, 0, cave(x, z)[1]); glowcap(-1.8, -29, 1, RED); glowcap(9.2, -28.8, .8, RED);
}
{ // the still lake and its monolith
  const [x, z] = LAKE; pond(x - 11, z - 11, x + 11, z + 11, -6.42, 0); box(x - 1.1, -6.6, z - .5, x + 1.1, -.8, z + .5, 'brick', { k: 1.3 }); box(x - .8, -.8, z - .45, x + .8, 0, z + .45, 'brick', { k: 1.3 }); for (const s of [-1, 1]) card(B('sigilV'), x, -3.9, z + s * .56, 2.1, 2.1, 0, { tint: [1.2, 1.2, 1.2], sky: 0 }); lamp3(x, -2.6, z + 2, 12, VIOLET, 1); lamp3(x, -2.6, z - 2, 12, VIOLET, 1);
  crystals(x + 9.6, z + 6, VIOLET, 1.2); crystals(x - 9.4, z + 7, MOONBLUE, 1.3); crystals(x + 3, z - 11.2, VIOLET, 1); glowcap(x + 11, z - 5, 1.5, MOONBLUE); glowcap(x - 10.8, z - 5.4, 1.7, VIOLET); glowcap(x - 9.6, z - 7.2, .9, VIOLET); glowcap(x + 6.6, z + 10, 1.2, MOONBLUE); for (const [a, c] of [[0, 10], [.5, 7.9], [-.4, 5.9], [.3, 3.9]]) box(x + a - .75, -8, z + c - .7, x + a + .75, -6.14, z + c + .7, 'flag');
}
{ // the weeping cell, behind its sigil
  box(-53.6, -7, -49, -52.6, 1, -45.3); box(-53.6, -7, -42.7, -52.6, 1, -39); box(-53.6, -2.5, -45.3, -52.6, 1, -42.7); box(-54.4, -7, -46, -51.6, -5.62, -42, 'flag'); seal(10, -53.4, -6.2, -45.3, -52.8, -2.5, -42.7, '+x', 3.4);
  for (const s of [-1, 1]) torch(-52.2, -3.2, -44 + s * 1.9); box(-62, -5.8, -46.4, -60, -5.25, -44.6, 'litter', { k: 1.4 }); candle(-57, -5.55, -47.2, .3); candle(-61.6, -5.5, -41.6, .22); for (let i = 0; i < 5; i++) beam(B('bark'), [-60.5 + i * .2, -4.4 + i % 2 * .1, -48.2], [-60.4 + i * .2, -1.6, -48.4], .03, .03, 4, { k: .8 }); lamp3(-59, -3.4, -44, 8, MOONBLUE, .8);
}
{ // the goblin fires: marked stones round a big fire
  const [x, z] = [38, -45], g = cave(x, z)[1]; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .4, px = x + Math.cos(a) * 5.6, pz = z + Math.sin(a) * 5.6; if (i === 4 || i === 1) continue; slabUp(px, pz, 1.5 + hash(i, 7) * .9, .5, a, cave(px, pz)[1]); beam(B('glow'), [px - Math.cos(a) * .47, g + .7, pz - Math.sin(a) * .47], [px - Math.cos(a) * .42, g + 1.2, pz - Math.sin(a) * .42], .06, .06, 4, lit([1, .3, .1])); }
  for (let i = 0; i < 9; i++) { const a = i * .7; beam(B('rock'), [x + Math.cos(a) * 1.3, g - .2, z + Math.sin(a) * 1.3], [x + Math.cos(a) * 1.2, g + .4, z + Math.sin(a) * 1.2], .32, .2, 5); } for (let i = 0; i < 5; i++) beam(B('bark'), [x + Math.cos(i * 1.26) * .9, g, z + Math.sin(i * 1.26) * .9], [x, g + 1, z], .12, .07, 5); posts.push({ x, z, r: 1.1, y0: g - 1, y1: g + .8 }); FIRES.push([x, g + 1.1, z, 4], [x + .3, g + .8, z + .2, 2.6]); lamp3(x, g + 2.2, z, 15, EMBER, 1.3);
  for (const [a, c] of [[7, 3], [-6.6, -4.4]]) { beam(B('bark'), [x + a, g, z + c], [x + a, g + 2.6, z + c], .09, .06, 5, { k: 1.3 }); beam(B('rock'), [x + a, g + 2.4, z + c], [x + a, g + 2.75, z + c], .2, .15, 6, { tint: [1.6, 1.5, 1.2] }); lamp3(x + a, g + 2, z + c, 6, RED, .7); } archWall('x', x, z - 9.2, 1.7, g + 2.2, g + 6, .8, { k: 1.2 });
}
{ // the ring of fire
  const [x, z] = [56, -16], g = cave(x, z)[1]; disc(x, z, 6, g - 1, -.86); disc(x, z, 3.2, g - 1, -.62); for (const [r, y] of [[5.4, -.84], [2.8, -.6]]) for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, c = (i + 1) / 28 * 6.283, w = .3, p = (q, s) => [x + Math.cos(q) * (r + s), y, z + Math.sin(q) * (r + s)]; quad(B('lava'), p(a, 0), p(c, 0), p(c, -w), p(a, -w), [[i / 4, 0], [(i + 1) / 4, 0], [(i + 1) / 4, .3], [i / 4, .3]], { tint: [1.2, 1.1, 1], sky: 0, n: [0, 1, 0] }); }
  FIRES.push([x, .4, z, 3.4], [x, 1.3, z, 2.2]); lamp3(x, 1.2, z, 15, RED, 1.2); lamp3(x + 4, .6, z + 4, 9, EMBER, .7); lamp3(x - 4, .6, z - 4, 9, EMBER, .7); for (const [a, c] of [[6.8, 2], [-6.6, -3.4], [2, 7]]) glowcap(x + a, z + c, 1.1, RED);
}
{ // the drowned window
  const [x, z] = [-50, -6], f = -3; box(x - 7.4, f - 1, z - 3.6, x - 6.2, f + 6.4, z - 1.6); box(x - 7.4, f - 1, z + 1.6, x - 6.2, f + 7, z + 3.6); archWall('z', z, x - 7.2, 1.6, f + 2.6, f + 7, .9, { k: 1.2 }); box(x - 7.3, f - 1, z - 1.6, x - 6.2, f + .9, z + 1.6); quad(B('veil'), [x - 7.1, f + .9, z + 1.6], [x - 7.1, f + .9, z - 1.6], [x - 7.1, f + 5.4, z - 1.6], [x - 7.1, f + 5.4, z + 1.6], [[0, 0], [1, 0], [1, 1], [0, 1]], { tint: [.12, .85, .9], sky: 0, n: [1, 0, 0] }); card(B('sigilB'), x - 6.9, f + 1.9, z, 2.2, 2.2, Math.PI / 2, { tint: [.8, 1.1, 1], sky: 0 }); lamp3(x - 5, f + 3.4, z, 14, TEAL, 1.2); lamp3(x - 1, f + 2, z, 9, TEAL, .5);
  for (const s of [-1, 1]) { column(x - 3.6, z + s * 4, f - .3, f + 5.6, .5); column(x + 1.4, z + s * 4.2, f - .3, f + (s > 0 ? 2.2 : 5.6), .5, s < 0); } box(x - 5.6, f - .5, z - 1.3, x - 4.6, f + 1, z + 1.3, 'carved', { fit: 1, k: 1.4 }); candle(x - 5.1, f + 1, z - .8); candle(x - 5, f + 1, z + .9, .2); crystals(x + 5.4, z + 4.4, TEAL, 1);
}
/* ---------- things growing, or dead, in the gorge ---------- */
{
  const b = B('bark'), o = { sky: 1, k: .75 }; let n = 0;
  for (let t = 0; n < 46 && t < 3000; t++) { const x = range(-48, 46), z = range(-10, 74), [d] = field(OPEN, x, z), h = groundH(x, z); if (d > -1 || d < -5.5 || h > 9 || trailD(x, z) < 2.6 || Math.hypot(x - 4, z - 3) < 8 || (z > 47.5 && z < 54.5 && x > 8) || boxes.some(q => x > q.x0 - 1 && x < q.x1 + 1 && z > q.z0 - 1 && z < q.z1 + 1) || posts.some(q => Math.hypot(q.x - x, q.z - z) < q.r + 1.6)) continue; n++;
    const s = range(.8, 1.4), a0 = rnd() * 6; beam(b, [x, h - .4, z], [x + .4 * s, h + 3.6 * s, z + .2], .36 * s, .2 * s, 6, o); beam(b, [x + .4 * s, h + 3.5 * s, z + .2], [x - .3, h + 6.6 * s, z - .3], .2 * s, .04, 5, o); for (let i = 0; i < 5; i++) { const a = a0 + i * 1.3, y = h + (2.3 + i * .7) * s, q = [x + .3 + Math.cos(a) * 1.5 * s, y + 1.1 * s, z + Math.sin(a) * 1.5 * s]; beam(b, [x + .3, y, z + .1], q, .1 * s, .05, 4, o); beam(b, q, [q[0] + Math.cos(a + .7) * .9 * s, q[1] + .3, q[2] + Math.sin(a + .7) * .9 * s], .05, .015, 3, o); }
    posts.push({ x, z, r: .36 * s, y0: h - 1, y1: h + 40, tree: 1 }); }
  for (const [x, z, c, s] of [[-9.6, 44, VIOLET, 1.4], [3.6, 38, MOONBLUE, 1.2], [-9, 2, VIOLET, 1.3], [16, 7, MOONBLUE, 1], [-20.6, 38.4, VIOLET, 1.2], [24, 16.4, RED, 1.1], [-26, 23.4, VIOLET, 1.5], [5.4, 57, MOONBLUE, 1.2], [-6, 53.6, RED, 1]]) glowcap(x, z, s, c);
  const m = new Batch(); for (const a of [.2, 1.25, 2.3]) card(m, 0, -.05, 0, 1.1, .8, a, { tint: [.9, 1, 1.2], sky: 1, n: [0, 1, 0] }); const L = []; for (let t = 0; L.length < 420 && t < 9000; t++) { const x = range(-48, 46), z = range(-12, 74), h = groundH(x, z); if (h > 9.5 || field(OPEN, x, z)[0] > -.6 || trailD(x, z) < 1.3 || boxes.some(q => x > q.x0 - .2 && x < q.x1 + .2 && z > q.z0 - .2 && z < q.z1 + .2 && q.y1 > h + .1)) continue; L.push([x, h, z, range(.5, 1.3)]); }
  const mesh = new THREE.InstancedMesh(m.geo(), MAT.fern, L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); mesh.frustumCulled = false; L.forEach(([x, y, z, s], i) => { Q.setFromAxisAngle(Y, i); M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(s, s, s)); mesh.setMatrixAt(i, M); const c = .6 + hash(i, 9) * .5; mesh.setColorAt(i, new THREE.Color(c, c, c)); }); INST.push(mesh);
}
GLADES.push([-6, groundH(-6, 45), 45], [-20, groundH(-20, 36), 36], [11.6, groundH(11.6, 13), 13], [30, cave(30, -41)[1], -41], [-29, cave(-29, -32.4)[1], -32.4], [-46, cave(-46, -9)[1], -9]);

/* ---------- what is hidden here ---------- */
const SECRETS = [
  [100, 'Coin with no face', 'coin'], [101, 'Splinter of the moon', 'shard'], [102, 'Silent bell', 'bell'], [103, 'Rain cup', 'cup'],
  [104, 'Violet bead', 'bead'], [105, 'Key to nothing', 'key'], [106, 'Ember ring', 'ring'], [107, 'Tablet of the lake', 'tablet'],
  [108, 'Doll of straw', 'idol'], [109, "Goblin king's mask", 'mask'], [110, 'Burnt antler', 'antler'], [111, 'Tear of the window', 'shard']
];
const LYING = [
  ['feather', -7.6, 40, 1], ['feather', 9.4, -5, 1], ['feather', -27, 30, 2], ['feather', 37, 53.4, 8.6], ['feather', 29, 27, 2],
  ['mushroom', -8.6, 43.4, 1], ['mushroom', 15, 8, 1.4], ['mushroom', -27, 24, 2], ['mushroom', -41, -36.6, -5], ['mushroom', 61.6, -13, 0], ['mushroom', 0, -28.6, -3], ['mushroom', -45.4, -1.4, -2]
];
const HIDES = [
  ['urn', -6.2, 70, 1, 0, 100], ['stone', -6.4, 26.9, 1.1, S_, 101], ['stone', 4, 1.7, .8, N_, 102], ['chest', 40.2, 28.45, 1.4, S_, 103], ['leaves', -39.4, 32, 2, 0, 104], ['urn', 41, 50.8, 9, 0, 105],
  ['urn', 12.8, -40.6, -3, 0, 106], ['stone', -32, -44.5, -5.2, N_, 107], ['chest', -61.6, -42.6, -4.6, E_, 108], ['chest', 44.6, -49.6, -2, W_, 109], ['slab', 60.6, -20.6, -.2, .4, 110], ['stone', -56.2, -8.6, -1.9, E_, 111],
  ['urn', 5.6, 60.6, 1, 0, 'match'], ['urn', -9.4, 37.4, 1, 0, 'match'], ['urn', -4.8, -6.6, 1, 0, 'match'], ['urn', 24.6, 25, 2, 0, 'match'], ['urn', -4.6, -33, -3, 0, 'match'], ['urn', -22.4, -48, -5, 0, 'match'], ['urn', 33.6, -51.6, -2, 0, 'match'], ['urn', -44, -9.6, -2, 0, 'match']
];
/* Three moods. fog = the colour distance fades to, far = how many metres you can see. */
const MOODS = [
  { name: 'Deep blue', fog: [.035, .07, .17], top: [.012, .02, .07], amb: [.13, .25, .58], sun: [.16, .32, .66], far: 50, lamp: 1, moon: 1, shaft: [.5, .85, 1.5] },
  { name: 'Ember night', fog: [.15, .06, .07], top: [.03, .02, .08], amb: [.26, .2, .34], sun: [.52, .26, .14], far: 48, lamp: 1, moon: .7, shaft: [1.3, .7, .5] },
  { name: 'Violet hour', fog: [.11, .05, .19], top: [.03, .02, .1], amb: [.27, .2, .46], sun: [.36, .22, .5], far: 48, lamp: 1, moon: 1, shaft: [1, .6, 1.5] }
];
const at2 = (x, z, r, lo = -9, hi = 12) => p => Math.hypot(p.x - x, p.z - z) < r && p.y > lo && p.y < hi;
const PLACES = [
  { n: 'Where the light let go', t: p => p.z < 62 && p.z > 50 && p.x < 9 }, { n: 'The moon gate', t: at2(-1, 28, 6) }, { n: 'The court of one pillar', t: at2(4, 3, 7) }, { n: 'The rain altar', t: at2(36, 24, 6.4) },
  { n: 'The violet ruins', t: at2(-33, 33, 7.4) }, { n: 'The stair to nowhere', t: p => p.x > 31 && p.y > 7 && p.z > 44 }, { n: 'The ember hollow', t: at2(4, -36, 9, -9, 6) }, { n: 'The still lake', t: at2(-32, -44, 11.5, -9, 6) },
  { n: 'The weeping cell', t: at2(-59, -44, 4.6, -9, 4) }, { n: 'The goblin fires', t: at2(38, -45, 8, -9, 5) }, { n: 'The ring of fire', t: at2(56, -16, 7.4, -9, 8) }, { n: 'The drowned window', t: at2(-50, -6, 7, -9, 6) }
];
const MARK = { 'Where the light let go': [0, 64], 'The moon gate': [-1, 26], 'The court of one pillar': [4, 3], 'The rain altar': [37, 24], 'The violet ruins': [-33, 33], 'The stair to nowhere': [36, 51], 'The ember hollow': [4, -36], 'The still lake': [-32, -44], 'The weeping cell': [-59, -44], 'The goblin fires': [38, -45], 'The ring of fire': [56, -16], 'The drowned window': [-50, -6] };
// The coloured lights burn strong here, and a sigil glows ember instead of gold.
for (const l of LIGHTS) { if (l.seal !== undefined) l.c = EMBER; l.g *= l.seal !== undefined ? .75 : 1.5; l.r *= 1.12; }
const LV = {
  n: 2, name: 'The Blue Hollow', enter: 'Step out of the portal', intro: 'Level 2. The green light closes behind you. Somewhere under the rock, something is crying.', sealTip: 'This sigil burns. It is a locked door: Ember touch opens it.',
  signs: [[-33, 40.8, 'A veil of light. You can walk through it.'], [-57.1, -6, 'A veil of light. It is not a door.'], [39, 24, 'A cold sigil, only a mark. Burning ones are doors.'], [-32, -44, 'A cold sigil, only a mark. Burning ones are doors.']],
  start: [0, 65.5, 0], cam: [-3, 2.6, 41, .1, -.12], mood: 0, lamp: true, creatures: true, ambIn: [.12, .19, .46],
  cap: 14, top: 14.5, out: (x, z) => Math.abs(x) > 73 || z > 80 || z < -70,
  solid(x, z, y) { if (y > 13.5) return false; const c = cave(x, z); if (c[0] >= 0) return false; return c[2] - y < 2.3 || (inHollow(x, z) && y < -3 && Math.abs(z - lavaZ(x)) < 1.75 && Math.abs(x - 4) > 1.5); },
  roof: (x, z) => { const c = cave(x, z); return c[0] < 0 ? c[2] : 99; }, floor: (x, z) => cave(x, z)[1],
  inside: p => underTemple(p.x, p.z, p.y) ? 1 : 0, surf: p => underTemple(p.x, p.z, p.y) || Math.abs(p.y - groundH(p.x, p.z)) > .05 ? 'stone' : surfaceAt(p.x, p.z), brook: () => 0,
  lava: p => clamp(1 - Math.hypot(p.x - 4, p.z + 36) / 20) ** 1.5, cry: [-57, -44],
  mist: () => { for (let i = 0; i < 60; i++) { const s = (rnd() < .6 ? OPEN : CAVES), q = s[rnd() * s.length | 0], t = rnd(); return [lerp(q[0], q[2], t) + range(-4, 4), lerp(q[1], q[3], t) + range(-4, 4)]; } },
  motes: [-32, -44], shaft: [-32, 1.2, -44], lights: [{ x: -32, y: 2, z: -44, r: 17, g: .7, live: 1 }], crows: () => [range(-38, -28), 1.7, range(27, 32)],
  path: () => { const L = []; for (const [a, b, c, d] of WAYS) for (let t = 0; t <= 1; t += .1) L.push([lerp(a, c, t), lerp(b, d, t)]); return L; },
  mapColor(x, z, h, T) {
    const c = cave(x, z); if (c[0] < 0) { if (inHollow(x, z) && Math.abs(z - lavaZ(x)) < 1.7 && Math.abs(x - 4) > 1.5) return [226, 96, 30]; if (T.waterY(x, z) > c[1]) return [70, 60, 140]; let k = c[2] - c[1] < 2.3 ? [30, 38, 62] : [98, 106, 150]; for (const b of boxes) if (!b.hid && x > b.x0 - .3 && x < b.x1 + .3 && z > b.z0 - .3 && z < b.z1 + .3 && b.y1 > c[1] + .3 && b.y0 < c[1] + 2) k = [206, 196, 186]; return k; }
    if (h > 9.5) return [17, 22, 40]; return T.ruins(x, z, h, trailD(x, z) < 1.7 ? [120, 112, 140] : [44, 62, 104], [26, 34, 58]);
  }
};
