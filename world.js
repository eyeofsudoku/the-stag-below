// world.js: the ground, water, temple and first ruins of level 1. North (the temple) is -z.
skyAt = z => clamp((z + 49) / 10);   // daylight fades out as you go down the temple stairs
mossy = z => z > -39;
/* ---------- terrain ---------- */
const curveX = z => 9 * Math.sin((z - 55) * .075) * smooth((z + 12) / 20);
const pathX = z => lerp(curveX(z), curveX(22), 1 - smooth((Math.abs(z - 22) - 7) / 8)); // runs straight over the bridge
const streamZ = x => 22 + 4 * Math.sin(x * .09);
// Every place that needs flat ground: x, z, ground height, radius.
const SPOTS = {
  circle: [27, 2, .3, 8], tower: [-28, 34, .3, 8], cloister: [-34, 0, .3, 11], pagoda: [40, 42, .3, 13], abbey: [-46, 58, .3, 14], vault: [54, 2, .3, 10],
  ring: [-54, 14, .3, 8], garden: [25, 72, .3, 10], oak: [-12, 76, .3, 5], well: [14, 38, .3, 4], graves: [-24, 65, .3, 8], camp: [17, 55, .3, 5], crow: [-15, 8, .3, 5], arch: [-53, -5, .3, 8]
};
const STAIR = { x: 36, z0: -5, z1: -23, y0: .4, y1: 13 };
const TRAILS = [[pathX(4), 4, 27, 2], [27, 2, 48, 2], [32, 0, 36, -4], [pathX(36), 36, -24, 34], [-28, 40, -46, 47], [pathX(9), 9, -15, 8], [-15, 8, -30, 3], [-38, 2, -53, -1], [-38, 4, -52, 13], [pathX(56), 56, 17, 55], [17, 55, 31, 42], [14, 38, 17, 55], [pathX(68), 68, 17, 71], [pathX(64), 64, -24, 65], [-24, 65, -40, 60], [pathX(76), 76, -9, 76], [44, 32, 55, 22]];
const segD = (x, z, a, b, c, d) => { const t = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)); return Math.hypot(x - lerp(a, c, t), z - lerp(b, d, t)); };
const mainD = (x, z) => z > -14 ? Math.abs(x - pathX(z)) : 99;
const trailD = (x, z) => { let d = mainD(x, z); for (const t of TRAILS) d = Math.min(d, segD(x, z, ...t) + .5); return d; };
const courtD = (x, z) => Math.hypot(Math.max(0, Math.abs(x) - 20), Math.max(0, z + 12, -38 - z));
const spotD = (x, z) => { let m = 9; for (const k in SPOTS) { const s = SPOTS[k]; m = Math.min(m, Math.hypot(x - s[0], z - s[1]) / s[3]); } return m; };
keepClear = (x, z) => trailD(x, z) < 1.6;
function rawH(x, z) {
  let h = noise(x * .09, z * .09, 1) * 2.4 + noise(x * .25, z * .25, 2) * .7 - .5;
  h = lerp(h, .25, smooth(1 - (trailD(x, z) - 1) / 5));
  for (const k in SPOTS) { const s = SPOTS[k]; h = lerp(h, s[2], smooth(1.6 - Math.hypot(x - s[0], z - s[1]) / s[3])); }
  const sd = Math.abs(z - streamZ(x)); h = lerp(h, .25, smooth(1 - (sd - 2) / 6)); h -= 1.9 * Math.exp(-((sd / 2.6) ** 2));
  h -= 1.7 * smooth(1.35 - Math.hypot(x - 57, z - 18) / 5);                       // the spring
  h -= 1.5 * smooth((7.4 - Math.hypot(x - 25, (z - 72) * 1.15)) / 2.2);           // the drowned garden
  h = lerp(h, 2, 1 - smooth(courtD(x, z) / 10));
  const rough = noise(x * .2, z * .2, 3) * 4;
  const e = Math.max(Math.abs(x) - 62, z - 84); if (e > 0) h += smooth(e / 10) * (17 + rough);
  const c = SPOTS.cloister, keep = 1 - smooth(1.7 - Math.hypot(x - c[0], z - c[1]) / c[3]);
  if (z < -10) h = Math.max(h, 2 + smooth((Math.abs(x) - 21) / 8) * smooth((-10 - z) / 12) * (11 + rough * .5) * keep);
  if (z < -39) h = Math.max(h, Math.min(20, 9 + (-40 - z) * 1.3 + rough * .5) + smooth((Math.abs(x) - 20) / 8) * 4);
  // the stair up the eastern cliff, and its landing
  if (Math.abs(x - STAIR.x) < 4 && z < STAIR.z0 + 1 && z > STAIR.z1 - 1) h = Math.min(h, lerp(STAIR.y0, STAIR.y1, clamp((STAIR.z0 - z) / 18)) - .7);
  h = lerp(h, 13, z < STAIR.z1 + 1 ? smooth(1.7 - Math.hypot(x - STAIR.x, z + 28) / 5) : 0);
  // the hidden garden on top of the temple
  const pd = Math.max(Math.abs(x) - 13, z + 57, -80 - z); if (pd < 4) h = lerp(13 + noise(x * .3, z * .3, 4) * .5, h, smooth(pd / 4));
  return h;
}
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) HG[j * GW + i] = rawH(i * CELL - HALF, j * CELL + N0);
const inHole = (x, z) => Math.abs(x) < 3.3 && z > -70.6 && z < -63.4;
const underTemple = (x, z, y) => inHole(x, z) || (z < -38 && (Math.abs(x) < 4 || (z < -52 && Math.abs(x) < 34)) && y < (z > -42 ? 8 : 10.5));
const surfaceAt = (x, z) => z < -13 && courtD(x, z) < 1 ? 'stone' : trailD(x, z) < 1.8 ? 'mud' : 'leaf';
{
  const P = (i, j) => [i * CELL - HALF, HG[j * GW + i], j * CELL + N0];
  const norm = (i, j) => { const g = (a, b) => HG[clamp(b, 0, NZ) * GW + clamp(a, 0, NX)]; return unit([g(i - 1, j) - g(i + 1, j), 2 * CELL, g(i, j - 1) - g(i, j + 1)]); };
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = i * CELL - HALF + 1, z = j * CELL + N0 + 1;
    if ((z > -40 && z < -38 && Math.abs(x) < 24) || (Math.abs(x) < 4 && z > -72 && z < -62)) continue; // temple front, and the hole in its roof
    const hs = [P(i, j)[1], P(i + 1, j)[1], P(i, j + 1)[1], P(i + 1, j + 1)[1]], steep = Math.max(...hs) - Math.min(...hs);
    let m = 'litter';
    if (steep > 2.1) m = 'rock'; else if (courtD(x, z) < .1 && noise(x * .3, z * .3, 9) > .3) m = 'flag'; else if (trailD(x, z) < 1.7) m = 'path';
    const b = B(m), up = steep > 3 ? 1 : 0;
    const vert = (a, c) => { const p = P(a, c), sd = Math.abs(p[2] - streamZ(p[0])), wet = p[2] > 0 && sd < 3 ? .6 : 1; const t = age(p[0], 0, p[2], wet * 1.05); b.v(p, norm(a, c), up ? [(a + c) / 1, p[1] / 3] : [a, -c], t, 1); };
    vert(i, j); vert(i, j + 1); vert(i + 1, j); vert(i + 1, j); vert(i, j + 1); vert(i + 1, j + 1);
  }
}

/* ---------- water ---------- */
pond(-66, 12, 62, 30, -.85, 1);

/* ---------- the old bridge ---------- */
{
  const x = pathX(22), y = .42;
  box(x - 1.7, -.15, 14.2, x + 1.7, y, 27.6, 'flag');
  for (const z of [17.4, 21.6]) box(x - 1.5, -2.6, z, x + 1.5, -.15, z + 1.1);
  for (const [a, c, h] of [[14.2, 19.4, 1], [20.6, 21.6, .55], [24.8, 27.6, .9]]) box(x - 2.1, -.4, a, x - 1.7, y + h, c);
  for (const [a, c, h] of [[14.2, 16.4, .7], [21.4, 25.8, 1]]) box(x + 1.7, -.4, a, x + 2.1, y + h, c);
  for (const z of [14.2, 27.4]) for (const s of [-1, 1]) box(x + s * 1.95 - .4, -.5, z - .4, x + s * 1.95 + .4, y + 1.5, z + .4);
}
/* ---------- the stone circle ---------- */
{
  const [cx, cz] = SPOTS.circle;
  for (let i = 0; i < 9; i++) {
    if (i === 4) continue; const a = i / 9 * Math.PI * 2 + .2, x = cx + Math.cos(a) * 5.4, z = cz + Math.sin(a) * 5.4, h = 2.3 + hash(i, 5) * 1.7, y = groundH(x, z) - .5;
    beam(B('rock'), [x, y, z], [x + (hash(i, 6) - .5) * .9, y + h, z + (hash(i, 7) - .5) * .9], .75, .45, 5, { k: 1.25 }); posts.push({ x, z, r: .8, y0: y, y1: y + h });
  }
  beam(B('rock'), [cx - 4, .5, cz - 2.6], [cx - 5.6, .6, cz - 4.6], .6, .45, 5, { k: 1.2 });
  box(cx - 1.1, -.2, cz - .7, cx + 1.1, .95, cz + .7, 'carved', { fit: 1, k: 1.15 });
}
/* ---------- the fallen tower ---------- */
{
  const [x, z] = SPOTS.tower, y = -.4;
  const wall = (a, b, c, d, hs) => { const n = hs.length, dx = (c - a) / n, dz = (d - b) / n; hs.forEach((h, i) => { if (!h) return; const p = a + dx * i, q = b + dz * i; dx ? box(p, y, q, p + dx, y + h, q + .8) : box(p, y, q, p + .8, y + h, q + dz); }); };
  wall(x - 4, z - 4, x + 4, z - 4, [8, 7.2, 5.6, 5, 3.4, 2]); wall(x - 4, z - 3.2, x - 4, z + 4, [8.6, 8.2, 6.2, 5.6, 6.6, 5]);
  wall(x + 3.2, z - 3.2, x + 3.2, z + 4, [1.6, 1, 0, 0, 1.4, 2.6]); wall(x - 3.2, z + 3.2, x + 3.2, z + 3.2, [4.4, 2.8, 1.8, 1, 1.5]);
  box(x - 3.2, -.2, z - 3.2, x + 3.2, .36, z + 3.2, 'flag');
  for (let i = 0; i < 7; i++) box(x - 3.2, .3, z + 2.2 - i * .75, x - 2, .72 + i * .42, z + 2.95 - i * .75); // stairs that lead nowhere now
  box(x - 3.2, 3.1, z - 3.2, x - .4, 3.4, z - 2.2, 'flag');
  for (let i = 0; i < 16; i++) { const a = range(-.9, .9), r = range(5, 9), s = range(.25, .7), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (Math.abs(pz - z) < 1.4) continue; const g = groundH(px, pz); box(px - s, g - .2, pz - s, px + s, g + s, pz + s * .8); }
}
/* ---------- the arch and the temple court ---------- */
const DOOR = { x: -8.7, w: 1.15, y: 3, h: 3.2 };
{
  for (const s of [-1, 1]) { box(s * 2.7 - .7, .5, -11.2, s * 2.7 + .7, 6.4, -9.8); box(s * 2.7 - .95, 5.9, -11.45, s * 2.7 + .95, 6.4, -9.55, 'brick', { ghost: 1 }); }
  box(-4, 6.4, -11.2, 4, 7.4, -9.8, 'carved', { fit: 4, k: 1.15 }); box(-2.6, 7.4, -11, .9, 8.1, -10);
  box(-9, 1, -11, -3.4, 3.2, -10); box(-12, 1, -11, -9, 2.6, -10); box(3.4, 1, -11, 6, 4, -10); box(8, 1, -11, 13, 2.8, -10);
  for (const [x, z, h, w] of [[-9, -17, 6.6, 1], [9, -17, 4.2, 0], [-9, -23, 3.1, 0], [9, -23, 6.6, 1], [-9, -29, 6.6, 1], [9, -29, 2.7, 0]]) column(x, z, 1.8, 1.8 + h, .5, !!w);
  box(-9.6, 8.4, -29.6, -8.4, 9.1, -27.8, 'brick', { k: .95 }); // broken off: the next column no longer reaches it
  // toppled columns
  const fall = (x, z, a, L) => { const c = Math.cos(a), s = Math.sin(a); beam(B('brick'), [x, 2.42, z], [x + c * L, 2.42, z + s * L], .5, .45, 8); for (let t = .4; t < L; t += .8) posts.push({ x: x + c * t, z: z + s * t, r: .5, y0: 1.8, y1: 2.88 }); };
  fall(3.4, -16, .35, 3.6); fall(-7.4, -24, .9, 2.8); fall(12, -31, 2.3, 4);
  for (let i = 0; i < 26; i++) { const x = range(5, 18) * (rnd() < .5 ? -1 : 1), z = range(-33, -13), s = range(.18, .55); box(x - s, 1.7, z - s * .8, x + s, 2 + s * .9, z + s * .8); }
  // terrace and front
  box(-14, 1, -38, 14, 2.33, -31.6, 'flag'); box(-13.4, 1, -38, 13.4, 2.66, -32.2, 'flag'); box(-12.8, 1, -38, 12.8, 3, -32.8, 'flag');
  const F = [[-26, -20, 9.6], [-20, -14, 11.4], [-14, DOOR.x - DOOR.w, 12.2], [DOOR.x + DOOR.w, -6, 12.2], [-6, -2, 12.8], [2, 6, 12.8], [6, 12, 11.8], [12, 18, 10.6], [18, 26, 10]];
  for (const [a, b, h] of F) box(a, 0, -40, b, h, -38);
  { // the side door (escape.js) and the dark room behind it. Nothing to find in there: nobody but its people ever gets in.
    const { x, w, y, h } = DOOR, I = { ghost: 1, sky: 0 }; box(x - w, y + h, -40, x + w, 12.2, -38); box(x - w, 0, -40, x + w, y, -38, 'flag'); boxes.push({ x0: x - w, x1: x + w, y0: y - 1, y1: y + h, z0: -39.6, z1: -38.12 });
    for (const s of [-1, 1]) box(x + s * (w + .2) - .2, y, -38, x + s * (w + .2) + .2, y + h + .1, -37.72, 'carved', { fit: 1, k: 1.15 }); box(x - w - .55, y + h + .1, -38, x + w + .55, y + h + .85, -37.62, 'carved', { fit: 2, k: 1.25 });
    box(x - 2.6, y - .3, -45.5, x + 2.6, y, -40, 'flag', I); box(x - 2.9, y, -45.8, x - 2.6, y + 4, -40, 'brick', I); box(x + 2.6, y, -45.8, x + 2.9, y + 4, -40, 'brick', I); box(x - 2.6, y, -45.8, x + 2.6, y + 4, -45.5, 'carved', { ...I, fit: 2 }); box(x - 2.6, y + 3.8, -45.5, x + 2.6, y + 4, -40, 'brick', I);
  }
  box(-2, 7.4, -40, 2, 13.4, -38); box(-2, 1, -40, 2, 3, -38, 'flag');
  for (const s of [-1, 1]) { box(s * 2.5 - .5, 3, -38, s * 2.5 + .5, 7.6, -37.4, 'brick', { k: 1.2 }); if (s > 0) box(s * 7 - 1.6, 3.6, -38, s * 7 + 1.6, 6.8, -37.75, 'carved', { fit: 1, k: 1.2 }); }
  box(-3.4, 7.6, -38, 3.4, 8.8, -37.2, 'carved', { fit: 5, k: 1.2 });
  for (const [x, h] of [[-11.2, 6.2], [-6.2, 6.2], [-3, 6.2], [3, 6.2], [6.6, 3.4], [11, 6.2]]) column(x, -34, 3, 3 + h, .62, h > 4);
  box(-12, 9.2, -34.8, 4, 10.2, -33.2, 'brick', { k: 1.1 }); box(-12, 10.2, -38, -4, 10.6, -33, 'flag'); box(10.2, 9.2, -38, 12, 10, -33.2, 'brick');
  beam(B('brick'), [5.2, 3.5, -33.2], [7.6, 2.6, -29.8], .55, .5, 8); posts.push({ x: 5.8, z: -32.6, r: .7, y0: 2, y1: 4 }, { x: 7, z: -30.7, r: .7, y0: 2, y1: 3.2 });
  const iv = B('ivy');
  for (let i = 0; i < 34; i++) { const x = range(-22, 22); if (Math.abs(x) < 3) continue; const h = range(3, 6), top = Math.abs(x) < 13 ? 11.4 : 9.6; card(iv, x, top - h, -37.9 - i * .001, range(2.5, 4.5), h, 0, { n: [0, .3, 1], sky: 1, k: 1.1 }); }
  for (const [x, y, w, h] of [[-8, 6.8, 5, 3.4], [-1, 7, 4, 3.2], [2.5, 7.6, 3, 2.6]]) card(iv, x, y, -33.14, w, h, 0, { n: [0, .3, 1], sky: 1 });
  for (const [x, w, h] of [[-3, 2.4, 3], [2.2, 3.2, 3.6]]) card(iv, x, 7.4 - h, -9.74, w, h, 0, { n: [0, .3, 1], sky: 1 });
}
/* ---------- below: stairs, hall, candle room ---------- */
{
  for (let i = 0; i < 20; i++) box(-2, -4, -40 - (i + 1) * .6, 2, 3 - (i + 1) * .25, -40 - i * .6, 'flag');
  box(-3, -4, -52, -2, 7.4, -40); box(2, -4, -52, 3, 7.4, -40); box(-3, 7.4, -52, 3, 8.2, -40);
  const D = { k: 1.05 };
  // floor with a sunken pool and a causeway
  box(-13, -4, -60, 13, -2, -52, 'flag', D); box(-13, -4, -81, 13, -2, -74, 'flag', D); box(-13, -4, -74, -7, -2, -60, 'flag', D); box(7, -4, -74, 13, -2, -60, 'flag', D);
  box(-1.2, -4, -74, 1.2, -2, -60, 'flag', { k: 1.25 }); box(-7, -4, -74, -1.2, -2.5, -60, 'flag', { k: .6 }); box(1.2, -4, -74, 7, -2.5, -60, 'flag', { k: .6 });
  pond(-7, -74, -1.2, -60, -2.14, 0); pond(1.2, -74, 7, -60, -2.14, 0);
  // walls
  box(-14, -4, -53, -2, 9, -52); box(2, -4, -53, 14, 9, -52); box(-2, 4.4, -53, 2, 9, -52);
  box(-14, -4, -82, -13, 9, -53); box(13, -4, -82, 14, 9, -71.3); box(13, -4, -68.7, 14, 9, -53); box(13, .8, -71.3, 14, 9, -68.7); box(-14, -4, -82, 14, 9, -81);
  for (const z of [-57, -65, -73]) box(-13.02, .4, z - 1.6, -12.8, 3.6, z + 1.6, 'carved', { fit: 1, k: 1.3 });
  for (const z of [-57, -64]) box(12.8, .4, z - 1.6, 13.02, 3.6, z + 1.6, 'carved', { fit: 1, k: 1.3 });
  // ceiling with a collapsed opening
  box(-14, 9, -63.5, 14, 10, -52); box(-14, 9, -82, 14, 10, -70.5); box(-14, 9, -70.5, -3.2, 10, -63.5); box(3.2, 9, -70.5, 14, 10, -63.5);
  box(-4.3, 10, -72.2, -3.2, 13.6, -61.8, 'rock', { sky: .5 }); box(3.2, 10, -72.2, 4.3, 13.6, -61.8, 'rock', { sky: .5 }); box(-4, 10, -72.2, 4, 13.6, -70.5, 'rock', { sky: .5 }); box(-4, 10, -63.5, 4, 13.6, -61.8, 'rock', { sky: .5 });
  for (const z of [-57, -63.5, -70.5, -77]) for (const s of [-1, 1]) (z === -70.5 && s < 0) ? column(-9.6, z, -2, 2.2, .7, false) : column(s * 9.6, z, -2, 9, .7);
  beam(B('brick'), [-9, -1.4, -69], [-5, -1.7, -64], .66, .6, 8); for (let t = 0; t <= 1; t += .2) posts.push({ x: lerp(-9, -5, t), z: lerp(-69, -64, t), r: .65, y0: -3, y1: -.9 });
  for (let i = 0; i < 22; i++) { const s = range(.2, .6), x = range(-12, 12), z = range(-78, -56); if (Math.abs(x) < 2 + s || (x > 9 && z < -67 && z > -73)) continue; const y = Math.abs(x) < 7 + s && z < -60 && z > -74 ? -2.5 : -2; box(x - s, y - .1, z - s, x + s, y + s, z + s * .8, 'rock'); }
  // roots
  for (let i = 0; i < 22; i++) { const s = rnd() < .5 ? -1 : 1, x = s * range(2.6, 3.8), z = range(-70, -64), L = range(1.5, 6.5); const e = [x - s * range(0, 1.2), 9.6 - L * .5, z + range(-.5, .5)]; beam(B('bark'), [x, 10.2, z], e, .13, .08, 4, { k: 1.3 }); beam(B('bark'), [e[0], e[1] + .06, e[2]], [x - s * range(0, .8), 9.4 - L, z + range(-.4, .4)], .07, .02, 3, { k: 1.3 }); }
  // the stag, seated
  const S = (a, b, c, d, e, f, m = 'brick', k = 1.35) => box(a, b, c, d, e, f, m, { k });
  S(-4, -2, -81, 4, -1.6, -75.4, 'flag'); S(-3.4, -1.6, -81, 3.4, -1.2, -76); S(-2.6, -1.2, -81, 2.6, .9, -78.4, 'carved');
  for (const s of [-1, 1]) {
    S(s * 1.4 - .55, -1.2, -77.7, s * 1.4 + .55, 1.3, -76.6); S(s * 1.4 - .6, .9, -79, s * 1.4 + .6, 1.8, -76.7);
    S(s * 2.1 - .45, 1.9, -79.4, s * 2.1 + .45, 4.6, -78.4); S(s * 1.75 - .4, 1.8, -78.6, s * 1.75 + .4, 2.4, -76.9);
  }
  box(-1.65, .9, -80.4, 1.65, 4.9, -78.6, 'brick', { k: 1.35 }); box(-2.5, 4.2, -80.2, 2.5, 5, -78.8, 'brick', { k: 1.35 });
  const br = B('brick'), k = { k: 1.55 };
  beam(br, [0, 4.8, -79.6], [0, 5.9, -79.2], .6, .5, 6, k); beam(br, [0, 6.75, -79.9], [0, 6.2, -78.7], .55, .62, 8, k); beam(br, [0, 6.3, -78.8], [0, 5, -77.7], .56, .26, 6, k);
  for (const s of [-1, 1]) box(s * .42 - .1, 6.12, -78.35, s * .42 + .1, 6.36, -78.05, 'bark', { ghost: 1, tint: [.05, .05, .04] });
  for (const s of [-1, 1]) {
    beam(br, [s * .5, 6.6, -79.5], [s * 1.3, 6.9, -79.4], .2, .06, 4, k);
    const A = [[s * .35, 6.8, -79.4], [s * 1.3, 7.6, -79.7], [s * 2.5, 7.7, -79.6], [s * 3.1, 8.8, -79.3]];
    for (let i = 0; i < 3; i++) beam(br, A[i], A[i + 1], .17 - i * .03, .14 - i * .03, 5, k);
    beam(br, A[1], [s * 1.2, 8.7, -79.2], .11, .03, 4, k); beam(br, A[2], [s * 2.2, 8.8, -79.2], .1, .03, 4, k); beam(br, A[0], [s * .8, 7.7, -78.7], .1, .03, 4, k);
  }
  // candle room: someone was here not long ago
  box(13, -4, -71.3, 18, -2, -68.7, 'flag'); box(14, -4, -72.3, 18, 2, -71.3); box(14, -4, -68.7, 18, 2, -67.7); box(14, .8, -71.3, 18, 1.8, -68.7);
  box(18, -4, -75, 27, -2, -65, 'flag'); box(18, -4, -76, 27, 3, -75); box(18, -4, -65, 27, 3, -64); box(27, -4, -76, 28, 3, -64); box(17.5, -4, -75, 18.01, 3, -71.3); box(17.5, -4, -68.7, 18.01, 3, -65); box(17.5, .8, -71.3, 18.01, 3, -68.7); box(17.5, 2.6, -76, 28, 3.4, -64);
  box(26.75, -.9, -71.6, 27.02, 2, -68.4, 'carved', { fit: 1, k: 1.5 }); box(25, -2, -71.4, 26.8, -1.1, -68.6, 'brick', { k: 1.3 });
  const cd = [[25.4, -1.1, -71], [25.9, -1.1, -70.6], [26.3, -1.1, -69.2], [25.5, -1.1, -68.9], [26.2, -1.1, -71.1], [24.4, -2, -71.8], [24.1, -2, -68.3], [23.4, -2, -72.6], [19, -2, -74.4], [19, -2, -65.7]];
  cd.forEach(([x, y, z], i) => { const h = .16 + hash(i, 77) * .3; beam(B('glow'), [x, y, z], [x, y + h, z], .06, .055, 5, { tint: [1, .92, .74] }); CANDLES.push([x, y + h, z]); });
  box(20.4, -2, -74.2, 22.4, -1.85, -73.3, 'litter', { ghost: 1, k: 1.7 }); // a bedroll
  box(22.6, -2, -74.2, 23.1, -1.6, -73.7, 'bark', { k: 1.6 });
}

