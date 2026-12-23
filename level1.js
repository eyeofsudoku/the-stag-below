// level1.js: The Stag Below, level 1. Its secrets, hiding spots, places and light.
// The 24 secret items, one hidden in each location: id, name, icon. Saved games use the ids, so never reuse or renumber them.
// Where each one is hidden: see hides.js.
const SECRETS = [
  [0, 'Ferryman\'s coin', 'coin'], [1, 'First antler', 'antler'], [5, 'Tower ring', 'ring'], [7, 'Weeping mask', 'mask'],
  [13, 'Broken tablet', 'tablet'], [14, 'Warm ring', 'ring'], [16, 'Mask of the sky', 'mask'], [22, 'Ring of the summit', 'ring'],
  [26, 'Mask in the grass', 'mask'], [23, 'Gold cup', 'cup'], [28, 'Communion cup', 'cup'], [27, 'Abbey bell', 'bell'],
  [32, 'Garden cup', 'cup'], [33, 'The hidden figure', 'idol'], [35, 'Ring within the ring', 'ring'], [49, 'Tablet of the cliff', 'tablet'],
  [48, 'Laughing mask', 'mask'], [37, 'Lily bead', 'bead'], [42, 'Oak idol', 'idol'], [43, 'Wishing coin', 'coin'],
  [44, 'Gravedigger\'s key', 'key'], [46, 'Traveller\'s cup', 'cup'], [47, 'Shed antler', 'antler'], [40, 'Spring tablet', 'tablet']
];
// Feathers and mushrooms, only where crows sit and damp gathers. They grow back. Matches are in the urns (hides.js).
const LYING = [
  ['feather', -13.2, 6, 1], ['feather', -16.6, 5.6, 1], ['feather', 4, -21, 3], ['feather', 34.4, -27.4, 13.4], ['feather', -6, -64, 14], ['feather', -45, 52, 1], ['feather', 29.4, 37, 1],
  ['mushroom', -8.4, 73.6, 1], ['mushroom', -15.4, 73, 1], ['mushroom', -28, 62, 1], ['mushroom', 17, 65.6, 1], ['mushroom', 54, 12.6, 1], ['mushroom', -23.4, 29.6, 1], ['mushroom', 8.2, -66, -1.6]
];
// Each row: kind, x, z, a height just above its floor (or the stone's own height for 'stone'), the way it faces, what is inside.
// Inside is either a secret's id (see items.js) or 'match' for a box of three matches.
// eslint
const HIDES = [
  // one secret in each of the 24 locations
  ['stone', pathX(22) + 1.1, 18.5, -.5, S_, 0],      // the old bridge, underneath, on a pier
  ['leaves', 24.9, -4.4, 1, 0, 1],                   // the stone circle, behind a standing stone
  ['stone', -29.6, 30.8, 4.6, S_, 5],                // the fallen tower, at the top of its stairs
  ['urn', 11.5, -11.75, 2.6, 0, 7],                  // the temple court, behind the end of the wall
  ['stone', 2.6, -79.8, -.2, E_, 13],                // the hall, in the side of the stag's seat
  ['stone', 18.01, -66.2, -1.2, E_, 14],             // someone was here
  ['leaves', .2, -79.1, 14, 0, 16],                  // the garden above, behind the pedestal
  ['urn', 40, 42, 16.6, 0, 22],                      // the moss pagoda, on its roof
  ['leaves', 56, 9.2, 1, 0, 26],                     // the rune gate, round the back
  ['chest', 58.3, 2, 2, W_, 23],                     // the sealed vault
  ['stone', -46, 66, .95, S_, 28],                   // the broken abbey, behind the altar
  ['urn', -43.1, 67.2, 9.4, 0, 27],                  // the bell ledge
  ['stone', -40.4, .2, 1.3, E_, 32],                 // the cloister, in a pillar
  ['chest', -34, -13.2, 2.7, S_, 33],                // the hidden niche
  ['slab', -54, 11.6, 1.5, 0, 35],                   // the sleeping ring
  ['stone', 36, -30.6, 13.55, N_, 49],               // the cliff gate, behind the pedestal
  ['urn', -59, -6.7, 1, 0, 48],                      // the green arch, behind its wing
  ['slab', 25, 72, .3, 0, 37],                       // the drowned garden, on the mossy stone
  ['leaves', -12.5, 75.5, .8, 0, 42],                // inside the hollow oak
  ['stone', 14.38, 36.45, .82, N_, 43],               // the well, on the far side
  ['stone', -19.7, 58.4, 1.75, N_, 44],                 // the leaning graves, behind the crypt
  ['log', 20.6, 59.8, .8, .5, 46],                   // the cold camp, behind the tent
  ['log', -18, 10.6, .8, 2.2, 47],                   // the crow tree
  ['urn', 60.2, 15.7, .5, 0, 40],                    // the spring, beside the falling water
  // matches, which are back in place a while after you leave
  ['urn', 14.9, 58, .8, 0, 'match'], ['urn', 24.4, -73.8, -1.6, 0, 'match'], ['urn', -43.2, 65.4, .8, 0, 'match'], ['urn', 42.6, 44.6, 2.9, 0, 'match'], ['urn', -28.6, 5.6, .8, 0, 'match'], ['urn', -25.6, 35.8, .8, 0, 'match'],
  ['urn', 11.9, -79.8, -1.6, 0, 'match'], ['urn', 12.2, -37.2, 3.4, 0, 'match'], ['urn', 10.6, -70, 14, 0, 'match'], ['leaves', 38.9, -29.4, 13.4, 0, 'match'], ['log', 4.6, 50.6, 1, 1, 'match']
];
const MOODS = [
  { name: 'Morning fog', fog: [.62, .68, .65], top: [.74, .79, .78], amb: [.56, .61, .58], sun: [.34, .32, .25], far: 44, lamp: 0, moon: 0, shaft: [1.25, 1.3, 1.15] },
  { name: 'Green dusk', fog: [.31, .37, .30], top: [.16, .21, .21], amb: [.40, .46, .39], sun: [.50, .38, .20], far: 40, lamp: 0, moon: 0, shaft: [1.25, 1.1, .7] },
  { name: 'Moonlight', fog: [.065, .10, .145], top: [.02, .035, .07], amb: [.17, .23, .31], sun: [.22, .30, .42], far: 38, lamp: 1, moon: 1, shaft: [.6, .8, 1.15] }
];
const near = (k, q, y0 = -9, y1 = 99) => p => Math.hypot(p.x - SPOTS[k][0], p.z - SPOTS[k][1]) < q && p.y >= y0 && p.y < y1;
const PLACES = [
  { n: 'The old bridge', t: p => Math.hypot(p.x - pathX(22), p.z - 22) < 5 }, { n: 'The stone circle', t: near('circle', 5) }, { n: 'The fallen tower', t: near('tower', 4.5) },
  { n: 'The temple court', t: p => p.z < -13 && p.z > -31 && Math.abs(p.x) < 19 && p.y < 9 }, { n: 'The hall of the stag', t: p => p.z < -54 && p.x < 13 && p.y < 8 }, { n: 'Someone was here', t: p => p.z < -60 && p.x > 19 && p.y < 3 },
  { n: 'The garden above', t: p => p.y > 12.5 && p.z < -56 && p.z > -81 && Math.abs(p.x) < 14 && !inHole(p.x, p.z) }, { n: 'The moss pagoda', t: near('pagoda', 9.5, 1) }, { n: 'The small shrine', t: p => Math.abs(p.x - 40) < 3 && Math.abs(p.z - 42) < 3 && p.y > 2 && p.y < 6 },
  { n: 'The rune gate', t: p => p.x > 46 && p.x < 52 && Math.abs(p.z - 2) < 6 }, { n: 'The sealed vault', t: p => p.x > 53.4 && p.x < 60 && Math.abs(p.z - 2) < 5 && p.y < 5 }, { n: 'The broken abbey', t: p => p.x > -52 && p.x < -40 && p.z > 49.5 && p.z < 68 && p.y < 6 },
  { n: 'The bell ledge', t: p => p.y > 8.8 && p.x > -50 && p.x < -42 && p.z > 65 && p.z < 69.5 }, { n: 'The cloister', t: near('cloister', 6.4) }, { n: 'The hidden niche', t: p => Math.abs(p.x + 34) < 2.3 && p.z < -10.8 && p.z > -14 && p.y > 2 && p.y < 5 },
  { n: 'The sleeping ring', t: near('ring', 4.8, .5) }, { n: 'The cliff gate', t: p => p.y > 12.5 && Math.abs(p.x - 36) < 4.5 && p.z < -23 && p.z > -33 }, { n: 'The green arch', t: near('arch', 4.4) },
  { n: 'The drowned garden', t: near('garden', 7) }, { n: 'The hollow oak', t: near('oak', 1.4) }, { n: 'The well', t: near('well', 2.9) }, { n: 'The leaning graves', t: near('graves', 5.4) },
  { n: 'The cold camp', t: near('camp', 4) }, { n: 'The crow tree', t: near('crow', 4) }
];
PLACES.push({ n: 'The spring', t: p => Math.hypot(p.x - 57, p.z - 18) < 5 }); PLACES.splice(PLACES.findIndex(p => p.n === 'The small shrine'), 1); // 24 in all
const MARK = { 'The old bridge': [pathX(22), 22], 'The stone circle': 'circle', 'The fallen tower': 'tower', 'The temple court': [0, -24], 'The hall of the stag': [0, -64], 'Someone was here': [23, -70], 'The garden above': [0, -77], 'The moss pagoda': 'pagoda', 'The rune gate': [48, 2], 'The sealed vault': [56, 2], 'The broken abbey': [-46, 56], 'The bell ledge': [-46, 67], 'The cloister': 'cloister', 'The hidden niche': [-34, -12], 'The sleeping ring': 'ring', 'The cliff gate': [36, -27], 'The green arch': 'arch', 'The drowned garden': 'garden', 'The hollow oak': 'oak', 'The well': 'well', 'The leaning graves': 'graves', 'The cold camp': 'camp', 'The crow tree': 'crow', 'The spring': [57, 18] };
const LV = {
  n: 1, name: 'The Stag Below', intro: "Something was built in this forest, and then it was left alone. Follow the path, or don't.",
  start: [0, 57, .3], cam: [1.5, 4.2, -14, .1, .16], mood: 1, lamp: false,
  cap: 17.5, top: 18.4,              // the wind's limit, just above the roof of the pagoda (16.3), and the highest ground you may stand on
  out: (x, z) => Math.abs(x) > 73 || z > 92 || z < -83,
  solid: () => false, roof: () => 99, floor: () => -50, // caves: none here, the temple is made of blocks
  ravens: [[-15, 8, 12], [-24, 65, 13]],
  inside: p => !underTemple(p.x, p.z, p.y) || p.y > 10 ? 0 : p.z < -46 ? 1 : clamp((-39 - p.z) / 7),
  surf: p => (p.z < -31 && p.y < 10) || Math.abs(p.y - groundH(p.x, p.z)) > .05 ? 'stone' : surfaceAt(p.x, p.z),
  brook: p => Math.max(clamp(1 - Math.abs(p.z - streamZ(p.x)) / 20) ** 2, 2 * clamp(1 - Math.hypot(p.x - 61, p.z - 18) / 22) ** 2),
  mist: () => [range(-64, 64), range(-32, 84)], motes: [0, -67], shaft: [0, 5.5, -67],
  lights: [{ x: 0, y: 4, z: -67, r: 19, g: 1.05, live: 1 }, { x: 0, y: -1, z: -67, r: 11, g: .5, live: 1 }, { x: 0, y: 5.5, z: -73.5, r: 13, g: 1.25, live: 1 }, { x: 24.6, y: -.3, z: -70, r: 11, c: [1.25, .72, .3], g: .95 }, { x: 15, y: -.6, z: -70, r: 7, c: [1, .55, .22], g: .4 }],
  crows: () => [range(-6, 6), 2.2, range(-27, -18)],
  path: () => { const L = []; for (let z = -10; z <= 70; z++) L.push([pathX(z), z]); return L; },
  mapColor(x, z, h, T) {
    if (underTemple(x, z, -1.5) && z < -39.5) { const y = z > -52 ? lerp(3, -2, clamp((-40 - z) / 12)) + .3 : -1.9, q = T.floorAt(x, z, y); return q < -6 || T.blocked(x, z, q, 1) ? [30, 34, 31] : q < -2.3 ? [54, 92, 88] : [150, 144, 118]; }
    if (h > 9 && !(Math.abs(x - 36) < 4 && z > -32)) return [38, 44, 38];
    return T.ruins(x, z, h, h < T.waterY(x, z) ? [62, 104, 104] : courtD(x, z) < .5 ? [128, 126, 100] : trailD(x, z) < 1.7 ? [142, 118, 78] : [58, 78, 46], [34, 52, 32]);
  }
};
