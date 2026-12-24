// places.js: the ruins added for level 1. Each block is one location, in world metres.
/* the moss pagoda and its shrine */
{
  const [x, z] = SPOTS.pagoda, D = { sky: 1, k: .95 };
  box(x - 8.5, -.6, z - 8.5, x + 8.5, 1.2, z + 8.5); box(x - 7, 1, z - 7, x + 7, 2.4, z + 7);
  for (let i = 0; i < 4; i++) box(x - 10 + i * .42, -.6, z - 1.8, x - 8.4, .3 + (i + 1) * .3 - .3 + .0, z + 1.8, 'flag'); for (let i = 0; i < 4; i++) box(x - 8.4 + i * .38, 1, z - 1.5, x - 6.9, 1.2 + (i + 1) * .3, z + 1.5, 'flag');
  for (const s of [-1, 1]) { box(x - 10, -.4, z + s * 2.2 - .4, x - 6.8, 1.9, z + s * 2.2 + .4); box(x - 7, 2.4, z + s * 2.2 - .5, x - 6, 3.6, z + s * 2.2 + .5, 'carved', { fit: 1, k: 1.2 }); }
  // cella
  box(x - 4.6, 2.4, z - 4.6, x - 3.3, 7.6, z - 1.1); box(x - 4.6, 2.4, z + 1.1, x - 3.3, 7.6, z + 4.6); box(x - 4.6, 5.5, z - 1.1, x - 3.3, 7.6, z + 1.1);
  box(x + 3.3, 2.4, z - 4.6, x + 4.6, 7.6, z + 4.6); box(x - 3.3, 2.4, z - 4.6, x + 3.3, 7.6, z - 3.3); box(x - 3.3, 2.4, z + 3.3, x + 3.3, 7.6, z + 4.6);
  for (const s of [-1, 1]) { box(x - 5.1, 2.4, z + s * 1.7 - .45, x - 4.6, 6, z + s * 1.7 + .45, 'carved', { fit: 1, k: 1.25 }); box(x - 4.9, 3, z + s * 3.4 - .8, x - 4.6, 6.4, z + s * 3.4 + .8, 'carved', { fit: 1, k: 1.2 }); box(x + s * 2 - 1, 3, z - 4.9, x + s * 2 + 1, 6.4, z - 4.6, 'carved', { fit: 1, k: 1.1 }); box(x + s * 2 - 1, 3, z + 4.6, x + s * 2 + 1, 6.4, z + 4.9, 'carved', { fit: 1, k: 1.2 }); }
  box(x - 5.4, 6, z - 1.9, x - 4.4, 7, z + 1.9, 'carved', { fit: 2, k: 1.25 });
  // dark inside
  const I = { ghost: 1, sky: .12, k: .9 }; box(x - 3.32, 2.41, z - 3.32, x + 3.32, 2.45, z + 3.32, 'flag', I); box(x + 3.24, 2.4, z - 3.3, x + 3.32, 7.6, z + 3.3, 'brick', I); box(x - 3.3, 2.4, z - 3.32, x + 3.3, 7.6, z - 3.24, 'brick', I); box(x - 3.3, 2.4, z + 3.24, x + 3.3, 7.6, z + 3.32, 'brick', I); box(x - 3.3, 7.5, z - 3.3, x + 3.3, 7.6, z + 3.3, 'brick', I);
  box(x + 1.4, 2.4, z - .9, x + 2.6, 3.4, z + .9, 'carved', { fit: 1, sky: .2, k: 1.4 }); candle(x + 1.7, 3.4, z - .6); candle(x + 2.2, 3.4, z + .7, .2); candle(x + 2.6, 2.44, z - 2.6, .4); lamp3(x + 1, 4, z, 7, ORANGE, .8);
  // roof tiers, stepping up to the highest point in the level
  let y = 7.6; for (const [h, q] of [[5, .5], [4.1, 2.2], [4.5, .4], [3.2, 2], [3.6, .4], [2.3, 1.7], [2.7, .3], [1.4, 1.2]]) { box(x - h, y, z - h, x + h, y + q, z + h); y += q; }
  for (const s of [-1, 1]) for (const t of [-1, 1]) { box(x + s * 4.4 - .4, 8.1, z + t * 4.4 - .4, x + s * 4.4 + .4, 9.3, z + t * 4.4 + .4); box(x + s * 3.3 - .3, 10.7, z + t * 3.3 - .3, x + s * 3.3 + .3, 11.6, z + t * 3.3 + .3); }
  for (const s of [-1, 1]) { ivyZ(x - 5.06, 8.3, z + s * 3.5, 2.6, range(3, 5)); ivyX(x + s * 3, 8.2, z + 5.06, 3, 4.5); ivyX(x + s * 2.5, 8.2, z - 5.06, 3.4, 4); ivyZ(x - 8.56, 1.4, z + s * 5, 4, 1.6); ivyZ(x - 4.2, 10.8, z + s * 1.6, 3, 2.4); }
  for (const s of [-1, 1]) { box(x - 6, -.4, z + s * 12 - .5, x + 1, 2.4 + s * .5, z + s * 12 + .5); box(x + 2.5, -.4, z + s * 12 - .5, x + 6, 1.4, z + s * 12 + .5); column(x - 9.5, z + s * 6, 0, 4.6 - s, .5, s < 0); }
  rubble(x, z, 9.6, 13, 24); RAYS.push([x - 7, 7, z - 4, 2.2]);
}
/* the rune gate, and the vault behind its seal */
{
  const x = 52, z = 2;
  box(x - 5.4, -.5, z - 6, x + 9, .6, z + 6, 'flag'); box(x - 6, -.5, z - 6.4, x - 5.4, .45, z + 6.4, 'flag');
  box(x, .5, z - 6, x + 1, 7.4, z - 1.3); box(x, .5, z + 1.3, x + 1, 7.4, z + 6); box(x, 4.2, z - 1.3, x + 1, 7.4, z + 1.3);
  box(x + 1, .5, z - 6, x + 9, 6, z - 5); box(x + 1, .5, z + 5, x + 9, 6, z + 6); box(x + 8, .5, z - 5, x + 9, 6, z + 5); box(x + .5, 5.6, z - 6, x + 9, 6.4, z + 6);
  const I = { ghost: 1, sky: 0 }; box(x + 1, .6, z - 5, x + 8, .64, z + 5, 'flag', I); box(x + 1, 5.5, z - 5, x + 8, 5.6, z + 5, 'brick', I); box(x + 1, .5, z - 5, x + 8, 5.6, z - 4.94, 'brick', I); box(x + 1, .5, z + 4.94, x + 8, 5.6, z + 5, 'brick', I); box(x + 7.94, .5, z - 5, x + 8, 5.6, z + 5, 'brick', I); box(x + 1, .5, z + 1.3, x + 1.05, 5.6, z + 5, 'brick', I); box(x + 1, .5, z - 5, x + 1.05, 5.6, z - 1.3, 'brick', I);
  seal(0, x + .1, .5, z - 1.3, x + .9, 4.2, z + 1.3, '-x', 5);
  for (const c of [-5.2, -2.7, 2.7, 5.2]) column(x - 4, z + c, .5, 6.2, .5, true); box(x - 4.8, 6.2, z - 6.2, x - 3.2, 7.2, z + 3.6, 'brick', { k: 1.05 }); box(x - 3.4, 6.3, z - 6, x, 6.9, z - 1.6); box(x - 3.4, 6.3, z + 1, x, 6.9, z + 3.2);
  for (const c of [-2.7, 2.7]) lantern(x - 4.9, .6, z + c); lantern(x - 7, .3, z + 7.4);
  box(x + 5.6, .6, z - 1.1, x + 7, 1.7, z + 1.1, 'carved', { fit: 1, sky: 0, k: 1.5 }); for (const [a, b] of [[7.4, -4.3], [7.4, 4.3], [2, -4.2], [2, 4.2]]) candle(x + a, .64, z + b, .5); lamp3(x + 5, 2.4, z, 10, [1.3, .8, .32], .9);
  for (const c of [-5, 4.4]) ivyZ(x - 4.86, 7.2, z + c, 2.4, 3.2); rubble(x - 3, z, 7, 10, 14);
}
/* the broken abbey and the bell ledge */
{
  const x0 = -52, x1 = -40, z0 = 48, z1 = 69;
  box(x0, -.4, z0, x1, .36, z1, 'flag');
  // west front
  archWall('x', -46, z0, 1.9, 3.4, 9.6, 1.1); box(x0 - .6, -.4, z0, -47.9, 10.4, z0 + 1.1); box(-44.1, -.4, z0, x1 + .6, 7.6, z0 + 1.1); box(-47.9, 9.6, z0, -45, 11.4, z0 + 1.1);
  // aisles
  const bays = [52, 56, 60, 64], tl = [8.4, 7.2, 7.8, 6.8], tr = [6.6, null, 7, 8.6];
  bays.forEach((c, i) => {
    archWall('z', c, x0 - .5, 1.35, 3, tl[i], .9); box(x0 - .5, .3, c - 1.35, x0 + .4, 1.3, c + 1.35);
    if (tr[i]) archWall('z', c, x1 - .4, 1.35, 3, tr[i], .9);
  });
  for (const [c, a, b] of [[50, 8.8, 6.9], [54, 7.8, 4.6], [58, 7.5, 5.2], [62, 7.4, 7.6], [66.6, 7.6, 9]]) { const h = c > 66 ? 1.25 : .65; box(x0 - .6, -.4, c - h, x0 + .5, a, c + h); box(x1 - .5, -.4, c - h, x1 + .6, b, c + h); box(x0 - 1.4, -.4, c - .5, x0 - .6, a - 3, c + .5); box(x1 + .6, -.4, c - .5, x1 + 1.4, Math.max(1, b - 3), c + .5); }
  // far wall with the great window, and the ledge above it
  archWall('x', -46, z1 - 1, 2.3, 3.6, 8.6, 1); box(x0, -.4, z1 - 1, -48.3, 10, z1); box(-43.7, -.4, z1 - 1, x1, 11, z1); box(-48.3, -.4, z1 - 1, -43.7, 1.7, z1);
  box(-49.6, 8.6, z1 - 3.4, -42.4, 9.1, z1, 'flag'); for (const s of [-49, -43]) box(s - .4, 7.4, z1 - 3, s + .4, 8.6, z1 - 1);
  archWall('x', -46, z1 - 2.6, 1.1, 10.8, null, .5, { round: 1, th: .5 }); for (const s of [-1, 1]) box(-46 + s * 1.35 - .25, 9.1, z1 - 2.6, -46 + s * 1.35 + .25, 11.3, z1 - 2.1);
  beam(B('rock'), [-46, 10.5, z1 - 2.35], [-46, 11.4, z1 - 2.35], .55, .3, 8, { k: 1.4 }); beam(B('bark'), [-47.15, 11.47, z1 - 2.35], [-44.85, 11.47, z1 - 2.35], .09, .09, 5);
  // one arch still crossing the nave
  archWall('x', -46, 58.6, 3.4, 3.6, null, .8, { th: .7 }); for (const s of [-1, 1]) box(-46 + s * 3.8 - .4, .3, 58.6, -46 + s * 3.8 + .4, 3.8, 59.4);
  box(-47, .3, 65, -45, 1.4, 66, 'carved', { fit: 2, k: 1.25 }); candle(-46.7, 1.4, 65.4); candle(-45.4, 1.4, 65.6, .2);
  for (const c of [51, 57, 63]) { ivyZ(x0 + .56, 7.6, c, 2.6, range(3, 5)); ivyZ(x1 - .56, 6.2, c + 2, 2.6, range(2, 4)); } ivyX(-49.5, 10, z0 - .06, 3.4, 5); ivyX(-42.5, 7.4, z0 - .06, 3, 4); ivyX(-44.6, 8.4, 59.46, 2.4, 3);
  rubble(-46, 58, 8.6, 13, 20); rubble(-46, 54, 1.8, 4.6, 7, .36); RAYS.push([-46, 7, 63, 2.4], [-43, 7, 55, 1.8]);
}
/* the cloister, with a sealed niche above its stairs */
{
  const x = -34, z = 0;
  box(x - 7, -.4, z - 5, x + 7, .36, z + 7, 'flag');
  for (const c of [-4.4, 0, 4.4]) archWall('x', x + c, z - 5, 1.7, 3.2, 6.4, .7); for (const c of [-6.4, -2.2, 2.2, 6.4]) { column(x + c, z - 4.65, .3, 3.3, .42); box(x + c - .5, 3.3, z - 5, x + c + .5, 6.4 + (c === 2.2 ? .8 : 0), z - 4.3); }
  for (const c of [-2, 2.4]) archWall('z', z + c, x - 7.2, 1.6, 3, c < 0 ? 5.8 : null, .7); for (const c of [-3.9, .2, 4.4]) box(x - 7.3, 0, z + c - .4, x - 6.4, c > 3 ? 3.2 : 5.2, z + c + .4);
  column(x + 6.6, z, .3, 5, .42); column(x + 6.6, z + 4.4, .3, 2.4, .42, false);
  for (let i = 0; i < 7; i++) box(x - 5, -.4, z - 5.6 - i * .5, x + 5, .3 + (i + 1) * .3, z - 5 - i * .5, 'flag'); box(x - 5, -.4, z - 13.6, x + 5, 2.4, z - 8.5, 'flag');
  box(x - 5, 2.3, z - 10.6, x - 1.1, 6.6, z - 9.8); box(x + 1.1, 2.3, z - 10.6, x + 5, 6.6, z - 9.8); box(x - 1.1, 5.2, z - 10.6, x + 1.1, 6.6, z - 9.8);
  seal(1, x - 1.1, 2.3, z - 10.5, x + 1.1, 5.2, z - 9.9, '+z', 3);
  box(x - 3, 2.3, z - 14, x - 2.2, 6, z - 10.6); box(x + 2.2, 2.3, z - 14, x + 3, 6, z - 10.6); box(x - 3, 2.3, z - 14.6, x + 3, 6, z - 13.8); box(x - 3, 5.6, z - 14.4, x + 3, 6.4, z - 10.4); const I = { ghost: 1, sky: 0 }; box(x - 2.2, 2.4, z - 13.8, x + 2.2, 2.44, z - 10.6, 'flag', I); box(x - 2.2, 2.4, z - 13.8, x + 2.2, 5.6, z - 13.75, 'carved', { ...I, fit: 1 }); candle(x - 1.7, 2.44, z - 13.3, .4); candle(x + 1.7, 2.44, z - 13.3, .3); lamp3(x, 3.6, z - 12.3, 6, ORANGE, .8);
  box(x - 1, .3, z + 1, x + 1, 1.45, z + 2.4, 'carved', { fit: 1, k: 1.2 }); box(x - 1.2, 1.45, z + .8, x + 1.2, 1.65, z + 2.6); beam(B('rock'), [x + .4, .2, z + 3.4], [x + .2, 1.2, z + 3], .5, .25, 5); column(x - 2.8, z - 1.6, .3, 2.6, .34, false);
  for (const c of [-6, -1.6, 2.6, 5.6]) ivyX(x + c, 6.3, z - 4.24, 2.4, range(2, 4.4)); for (const c of [-3.2, .8]) ivyZ(x - 6.44, 5.4, z + c, 2.2, 3); rubble(x, z + 2, 8, 11, 12); rubble(x + 1, z, 2.6, 5, 5, .36); RAYS.push([x + 2, 7, z + 1, 2]);
}
/* the sleeping ring */
{
  const [x, z] = SPOTS.ring; disc(x, z, 5.4, -.4, .6); disc(x, z, 4.6, 0, .9); disc(x, z, 3.8, 0, 1.2, 'moss');
  ring(x, 4.2, z, 3, .5, 20, i => i === 3, { k: 1.05 }); ring(x, 4.2, z, 2.25, .2, 16, () => false, { k: 1.2 }); box(x - 1.6, 1, z - .7, x + 1.6, 1.55, z + .7);
  for (const s of [-1, 1]) { box(x + s * 6.6 - .6, -.4, z - .6, x + s * 6.6 + .6, 5 + s, z + .6); box(x + s * 6.6 - .8, 5 + s, z - .8, x + s * 6.6 + .8, 5.5 + s, z + .8); } ivyX(x - 1.6, 7.2, z + .52, 2.4, 2.4); ivyX(x + 1.9, 6.4, z + .52, 1.8, 2.2); rubble(x, z, 6, 8.6, 9);
}
/* the drowned garden */
{
  const [x, z] = SPOTS.garden; pond(x - 9, z - 8, x + 9, z + 8, -.45, 1);
  for (const a of [-4.4, 0, 4.4]) for (const s of [-1, 1]) column(x + a, z + s * 3, -1.6, a === 4.4 && s > 0 ? 2.4 : 5.4, .5, !(a === 4.4 && s > 0));
  for (const s of [-1, 1]) box(x - 5.2, 5.4, z + s * 3 - .45, x + (s > 0 ? 1 : 5.2), 6, z + s * 3 + .45); for (const a of [-4.4, 0]) box(x + a - .35, 6, z - 3.8, x + a + .35, 6.4, z + 3.8); beam(B('bark'), [x - 4.4, 6.5, z - 1], [x + 4.2, 6.1, z - 1.4], .1, .08, 4); beam(B('bark'), [x - 4.4, 6.5, z + 1], [x, 6.5, z + 1], .1, .08, 4);
  for (const [a, b] of [[-6.6, 0], [-5, .3], [-3.4, -.2], [-1.8, .2]]) box(x + a - .6, -2, z + b - .55, x + a + .6, -.2, z + b + .55, 'flag'); disc(x, z, 1.3, -2, -.05, 'moss', 8);
  for (let i = 0; i < 10; i++) ivyX(x + range(-5, 4), 5.7, z + (i % 2 ? 3.5 : -3.5), 1.8, range(1.2, 3)); rubble(x, z, 8.4, 10, 8); RAYS.push([x + 1, 7, z, 2.2]);
}
/* the spring: where the stream falls out of the rock */
{
  const b = B('fall'); for (let i = 0; i < 4; i++) { const x = 62.6 - (i < 1 ? .3 : 0); quad(b, [x + i * .5, -.9 + i * 2.2, 20.2], [x + i * .5, -.9 + i * 2.2, 16], [x + i * .5 + .5, 1.3 + i * 2.2, 16], [x + i * .5 + .5, 1.3 + i * 2.2, 20.2], [[0, i], [1.4, i], [1.4, i + 1], [0, i + 1]], { tint: [1.35, 1.4, 1.4], n: [-.8, .6, 0], sky: 1 }); }
  for (const [x, z, r, h] of [[61.5, 14, 1.6, 5], [61.8, 22, 1.7, 4.4], [59, 13, 1, 1.8], [58.6, 23, 1.1, 1.5], [54, 22.6, .8, 1.1]]) { const y = groundH(x, z); beam(B('rock'), [x, y - 1, z], [x + .5, y + h, z], r, r * .6, 6, { k: 1.1 }); posts.push({ x, z, r: r * .9, y0: y - 1, y1: y + h }); }
  disc(57, 18, .9, -3, -.6, 'moss', 7);
}
/* the hollow oak */
{
  const [x, z] = SPOTS.oak, b = B('bark'), o = { sky: 1, k: 1.1 };
  for (let i = 0; i < 10; i++) { if (i === 0 || i === 9) continue; const a = i / 10 * 6.283 + .31, c = Math.cos(a), s = Math.sin(a); beam(b, [x + c * 2.3, -.6, z + s * 2.3], [x + c * 1.7, 3.8, z + s * 1.7], .8, .75, 6, o); posts.push({ x: x + c * 2.1, z: z + s * 2.1, r: .72, y0: -1, y1: 40, tree: 1 }); beam(b, [x + c * 2.6, .7, z + s * 2.6], [x + c * 5, -.3, z + s * 5], .4, .12, 5, o); }
  beam(b, [x, 3, z], [x + .4, 9, z], 2.2, 1.3, 9, o); boxes.push({ x0: x - 1.8, x1: x + 1.8, z0: z - 1.8, z1: z + 1.8, y0: 3, y1: 12 });
  for (let i = 0; i < 6; i++) { const a = i * 1.05, c = Math.cos(a), s = Math.sin(a); beam(b, [x + c, 7, z + s], [x + c * 6, 11 + (i % 2) * 2, z + s * 6], .7, .15, 6, o); for (const q of [.3, 1.9]) card(B('leaves'), x + c * 5, 8.4 + (i % 3), z + s * 5, 7.5, 6, a + q, { tint: [.9, 1, .85], sky: 1, n: [0, .9, 0] }); } card(B('leaves'), x, 10, z, 9, 7, .5, { tint: [1, 1.05, .9], sky: 1, n: [0, 1, 0] }); card(B('leaves'), x, 10, z, 9, 7, 2.1, { tint: [1, 1.05, .9], sky: 1, n: [0, 1, 0] });
  candle(x - 1, .3, z + .6, .2);
}
/* the well */
{
  const [x, z] = SPOTS.well; for (let i = 0; i < 10; i++) { const a = i * .628; box(x + Math.cos(a) * 1.25 - .36, -.4, z + Math.sin(a) * 1.25 - .36, x + Math.cos(a) * 1.25 + .36, 1.05 + hash(i, 3) * .2, z + Math.sin(a) * 1.25 + .36); }
  box(x - 1, -.4, z - 1, x + 1, .5, z + 1, 'water', { ghost: 1, k: .4 }); boxes.push({ x0: x - 1, x1: x + 1, z0: z - 1, z1: z + 1, y0: -1, y1: .5 }); for (const s of [-1, 1]) { beam(B('bark'), [x + s * 1.5, 0, z], [x + s * 1.4, 3, z], .13, .12, 5); posts.push({ x: x + s * 1.5, z, r: .15, y0: 0, y1: 3 }); } beam(B('bark'), [x - 1.7, 2.9, z], [x + 1.7, 3, z], .14, .14, 5); beam(B('cloth'), [x + .2, 2.9, z], [x + .2, 1.4, z], .025, .025, 3);
}
/* the leaning graves */
{
  const [x, z] = SPOTS.graves; for (let i = 0; i < 17; i++) { const a = (i % 6) * 2.1 - 5.2 + hash(i, 1) * .7, c = (i / 6 | 0) * 3 - 3.4 + hash(i, 2) * .8; if (Math.abs(c) < 1.1 && a > -2) continue; const h = .7 + hash(i, 3) * .8; beam(B(i % 3 ? 'rock' : 'brick'), [x + a, -.3, z + c], [x + a + (hash(i, 4) - .5) * .5, .3 + h, z + c + (hash(i, 5) - .5) * .4], .5, .38, 4, { k: 1.25 }); posts.push({ x: x + a, z: z + c, r: .38, y0: 0, y1: .3 + h }); }
  box(x + 3, -.3, z - 6.6, x + 5.6, 3, z - 4.2); box(x + 2.7, 3, z - 6.9, x + 5.9, 3.5, z - 3.9); box(x + 3.7, .3, z - 4.2, x + 4.9, 2.4, z - 4.1, 'carved', { fit: 1, k: 1.3, ghost: 1 }); candle(x + 4.3, .35, z - 3.6, .2);
}
/* the camp: someone was here last night */
{
  const [x, z] = SPOTS.camp, c = B('cloth'), t = { tint: [1.5, 1.25, .95], sky: 1 }; quad(c, [x + 1.4, .2, z + 3.6], [x + 1.4, .2, z + .8], [x + 2.7, 2.1, z + .8], [x + 2.7, 2.1, z + 3.6], [[0, 0], [1, 0], [1, 1], [0, 1]], t); quad(c, [x + 4, .2, z + .8], [x + 4, .2, z + 3.6], [x + 2.7, 2.1, z + 3.6], [x + 2.7, 2.1, z + .8], [[0, 0], [1, 0], [1, 1], [0, 1]], t); boxes.push({ x0: x + 1.7, x1: x + 3.7, z0: z + .9, z1: z + 3.5, y0: 0, y1: 1.7 });
  for (let i = 0; i < 8; i++) { const a = i * .785; beam(B('rock'), [x + Math.cos(a) * .7, .1, z + Math.sin(a) * .7], [x + Math.cos(a) * .7, .5, z + Math.sin(a) * .7], .2, .13, 5); } for (const a of [0, 1, 2]) beam(B('bark'), [x + Math.cos(a) * .5, .35, z + Math.sin(a) * .5], [x - Math.cos(a) * .4, .55, z - Math.sin(a) * .4], .09, .08, 5);
  FIRES.push([x, .75, z, 2.2]); lamp3(x, 1.2, z, 11, [1.35, .66, .22], 1.15); beam(B('bark'), [x - 2.4, .5, z - 1], [x - 1.6, .5, z + 1.6], .28, .25, 7); boxes.push({ x0: x - 2.5, x1: x - 1.4, z0: z - 1, z1: z + 1.6, y0: 0, y1: .75 });
}
/* the crow tree */
{
  const [x, z] = SPOTS.crow, b = B('bark'), o = { sky: 1, k: .8 }; beam(b, [x, -.6, z], [x + .8, 6, z + .3], 1.1, .6, 8, o); beam(b, [x + .8, 5.8, z + .3], [x - .6, 11.5, z], .6, .15, 6, o); posts.push({ x, z, r: 1, y0: -1, y1: 40, tree: 1 });
  for (const [y, a, c, e] of [[3.4, 4.4, 6.2, 1], [4.6, -3.8, 7.4, 1.4], [5.6, 1.6, 8, -3.8], [6, -1, 8.6, 4], [7.4, 3, 10.6, -1.6], [8.4, -3, 11, -1]]) { beam(b, [x + .5, y, z + .1], [x + a, c, z + e], .28, .07, 5, o); beam(b, [x + a * .7, lerp(y, c, .7), z + e * .7], [x + a * 1.1, c - .9, z + e * 1.5], .1, .03, 4, o); }
  for (let i = 0; i < 9; i++) { const a = i * .7, q = 4.2; if (i === 3 || i === 4) continue; beam(B('rock'), [x + Math.cos(a) * q, 0, z + Math.sin(a) * q], [x + Math.cos(a) * q, .7 + hash(i, 8) * .5, z + Math.sin(a) * q], .35, .2, 5); }
}
/* the green arch */
{
  const [x, z] = SPOTS.arch; archWall('x', x, z - 1, 2, 3, 7.4, 2, { round: 1 }); box(x - 4.4, -.4, z - 1.3, x - 2, 7.4, z + 1.3); box(x + 2, -.4, z - 1.3, x + 4.2, 6.6, z + 1.3); box(x - 4.6, 7.4, z - 1.4, x + 2.8, 8, z + 1.4); box(x - 7.8, -.4, z - .8, x - 4.4, 3.8, z + .8); box(x + 4.2, -.4, z - .8, x + 6, 4.6, z + .8); box(x + 6, -.4, z - .8, x + 8, 2, z + .8);
  for (let i = 0; i < 3; i++) box(x - 2.8 + i * .3, -.4, z + 1.3, x + 2.8 - i * .3, .9 - i * .2, z + 2 + i * .5, 'flag'); box(x - 2, -.4, z - 5, x + 2, .9, z + 1.3, 'flag'); box(x - 3.4, .2, z - 5.4, x + 3.4, 1.1, z - 5, 'brick');
  for (const [a, w, h] of [[-3.4, 2.6, 6], [2.9, 2.6, 5], [-1.2, 2, 2.4], [1.2, 1.6, 1.8], [-6, 3, 3], [5, 2, 3.6]]) { ivyX(x + a, Math.abs(a) > 4.4 ? (a < 0 ? 3.9 : 4.7) : 7.5, z + 1.36, w, h); } rubble(x, z, 6, 9, 14); RAYS.push([x, 7, z + 3, 2]);
}
/* the cliff stair and its gate */
{
  const { x, z0, z1, y0, y1 } = STAIR, n = 36; for (let i = 0; i < n; i++) { const y = lerp(y0, y1, (i + 1) / n), z = z0 - i * .5; box(x - 2, y - 1.4, z - .5, x + 2, y, z, 'flag'); if (i % 6 === 2 && i !== 14) for (const s of [-1, 1]) box(x + s * 2.4 - .4, y - 2, z - 1.6, x + s * 2.4 + .4, y + 1 + (i % 4) * .3, z); }
  box(x - 4, 11, -31, x + 4, 13.02, z1, 'flag'); for (const s of [-1, 1]) box(x + s * 2.6 - .7, 12, -27, x + s * 2.6 + .7, 17.4, -25.8); box(x - 4, 17.4, -27.1, x + 3.6, 18.6, -25.7, 'carved', { fit: 4, k: 1.2 }); lantern(x - 1.6, 13, -25.4); ivyX(x - 2.6, 17.4, -25.7, 1.8, 3.4); box(x - 1, 13, -30.6, x + 1, 14, -29.6, 'carved', { fit: 1, k: 1.2 });
}
/* the garden above the temple, reached through the hole in the hall's roof */
{
  const y = 13, o = { sky: 1 }; for (const [x, z, h] of [[-9, -76, 3.6], [-9, -60, 3.6], [9, -76, 3.6], [9, -60, 1.8]]) column(x, z, y - .6, y + h, .45, h > 2, o); box(-9.6, y + 3.6, -76.5, -8.4, y + 4.1, -59.5, 'brick', { sky: 1, top: 'moss' });
  box(-1.2, y - .4, -78.4, 1.2, y + 1.1, -77, 'carved', { fit: 1, sky: 1, k: 1.3 }); for (const s of [-1, 1]) lantern(s * 2.2, y + .3, -77.6);
  for (let i = 0; i < 9; i++) { const x = range(5.5, 12) * (rnd() < .5 ? -1 : 1), z = range(-78, -59), s = range(.2, .5); box(x - s, y - .2, z - s, x + s, y + .3 + s, z + s, 'brick', { sky: 1, top: 'moss' }); }
}
