// items.js: everything you can find, and what it does. Edit names, places and recipes here.
const RESPAWN = 100;                   // seconds until a taken match, feather or mushroom grows back
const STUFF = {
  match: { one: 'match', many: 'Matches' }, feather: { one: 'crow feather', many: 'Crow feathers' }, mushroom: { one: 'pale mushroom', many: 'Pale mushrooms' },
  leaf: { one: 'leaves', many: 'Leaves' }, sand: { one: 'sand', many: 'Sand' }, dust: { one: 'dust', many: 'Dust' }
};
const GROUND = { leaf: 'leaf', mud: 'sand', water: 'sand', stone: 'dust', wood: 'dust' }; // what you gather by hand on each kind of ground
// The first three are known from the start. The others are stars on the magic map: at the end of a level you give one found item to light one.
const MAGIC = [ // each lasts from the moment you make it until you leave the level
  { id: 'fly', name: 'Crow flight', need: { match: 3, feather: 1 }, base: 1, text: 'You can fly in this level. Look where you want to go. On the ground you walk again; jump twice to take off.', on: 'You are lighter than the fog. Look up and walk.' },
  { id: 'sight', name: 'Stag sight', need: { dust: 3, mushroom: 1 }, base: 1, text: 'Hidden things nearby glow through walls.', on: 'What was hidden is glowing.' },
  { id: 'ember', name: 'Ember touch', need: { match: 1, sand: 2, leaf: 2 }, base: 1, text: 'Your hands burn. Walk up to a burning sigil and it is gone.', on: 'Your hands are burning. Find a sigil.' },
  { id: 'owl', name: 'Owl eyes', need: { dust: 2, feather: 1 }, text: 'The dark opens. You see twice as far, even underground.', on: 'The dark opens its eyes, and so do you.' },
  { id: 'leap', name: "Hare's leap", need: { leaf: 3, feather: 1 }, text: 'You jump three times as high and land softly.', on: 'Your feet forget the ground. Press Space.' },
  { id: 'wolf', name: 'Wolf run', need: { sand: 2, mushroom: 1 }, text: 'You run almost twice as fast.', on: 'Something runs beside you, inside you.' },
  { id: 'wisp', name: 'Wisp call', need: { dust: 2, match: 1 }, text: 'A small blue light leads you to hidden items, then to places you have missed, then to the portal.', on: 'A small light wakes. Follow it.' },
  { id: 'raven', name: "Raven's road", need: { feather: 2, dust: 1 }, text: 'Choose a place you have already found, and you are there.', on: 'The ravens know the way.' },
  { id: 'prints', name: "Lark's footprints", need: { sand: 3, match: 1 }, text: 'Small glowing prints lead you to the places you have not found yet.', on: 'Someone small walked here. Follow her.' },
  { id: 'bear', name: "Bear's hide", need: { leaf: 3, mushroom: 2 }, text: 'Nothing knocks you down, and no hit costs you energy or life.', on: 'Something heavy and warm lies on your shoulders.' }
];
/* 24 x 24 icons, drawn once and used in the world and in the inventory */
const ICON = {}, ICON_URL = {};
{
  const I = {
    match: (g, l) => { l('#5a4326', 4, 7, 21, 15, 19); l('#c9a468', 2, 7, 21, 15, 19 - 9); l('#c9a468', 2, 7, 21, 15, 10); g.fillStyle = '#d0402a'; g.fillRect(13, 5, 6, 6); g.fillStyle = '#ff9a5a'; g.fillRect(15, 6, 2, 2); },
    feather: (g, l) => { g.fillStyle = '#1b2530'; g.beginPath(); g.ellipse(13, 10, 4.5, 10, .6, 0, 7); g.fill(); g.fillStyle = '#46617a'; g.beginPath(); g.ellipse(12, 10, 2, 8, .6, 0, 7); g.fill(); l('#d9d4bd', 1.5, 5, 22, 17, 3); },
    mushroom: g => { g.fillStyle = '#d8d0b4'; g.fillRect(10, 12, 5, 9); g.fillStyle = '#8fa6a0'; g.beginPath(); g.ellipse(12, 10, 9, 6, 0, Math.PI, 0); g.fill(); g.fillRect(3, 10, 18, 3); g.fillStyle = '#e4f2dc'; g.fillRect(7, 6, 3, 2); g.fillRect(14, 8, 3, 2); },
    leaf: g => { [['#8a5a2a', 8, 14, .5], ['#a8842f', 15, 9, -.7], ['#5f7a33', 14, 17, 1.4]].forEach(([c, x, y, r]) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 3.2, 6.5, r, 0, 7); g.fill(); }); },
    sand: g => { g.fillStyle = '#7d6a45'; g.beginPath(); g.ellipse(12, 19, 11, 8, 0, Math.PI, 0); g.fill(); g.fillStyle = '#c8ad74'; g.beginPath(); g.ellipse(11, 19, 8, 6, 0, Math.PI, 0); g.fill(); for (let i = 0; i < 9; i++) { g.fillStyle = '#eddca8'; g.fillRect(4 + i * 7 % 15, 14 + i * 3 % 5, 1, 1); } },
    dust: g => { for (let i = 0; i < 26; i++) { g.fillStyle = ['#b9b6a4', '#8d8b7c', '#dedbc8'][i % 3]; const a = i * 2.4, r = i * .4; g.fillRect(12 + Math.cos(a) * r, 13 + Math.sin(a) * r * .8, 2, 2); } },
    coin: g => { g.fillStyle = '#6e4d17'; g.beginPath(); g.arc(12, 12, 9, 0, 7); g.fill(); g.fillStyle = '#d9a83c'; g.beginPath(); g.arc(12, 12, 7.4, 0, 7); g.fill(); g.fillStyle = '#8c651f'; g.fillRect(11, 8, 2, 9); g.fillRect(8, 7, 2, 4); g.fillRect(14, 7, 2, 4); g.fillStyle = '#ffe79a'; g.fillRect(7, 6, 3, 2); },
    key: (g, l) => { g.strokeStyle = '#c0a25a'; g.lineWidth = 3; g.beginPath(); g.arc(8, 7, 4, 0, 7); g.stroke(); l('#c0a25a', 3, 10, 10, 19, 20); l('#c0a25a', 2.5, 16, 17, 20, 13); l('#8a6f33', 2, 13, 14, 16, 11); },
    cup: g => { g.fillStyle = '#8a8f92'; g.beginPath(); g.moveTo(5, 4); g.lineTo(19, 4); g.lineTo(16, 12); g.lineTo(13, 14); g.lineTo(13, 18); g.lineTo(17, 21); g.lineTo(7, 21); g.lineTo(11, 18); g.lineTo(11, 14); g.lineTo(8, 12); g.fill(); g.fillStyle = '#d5dadb'; g.fillRect(8, 5, 2, 6); g.fillStyle = '#3d1c20'; g.fillRect(6, 4, 12, 1); },
    mask: g => { g.fillStyle = '#cfc6a6'; g.beginPath(); g.moveTo(4, 4); g.lineTo(20, 4); g.lineTo(18, 16); g.lineTo(12, 22); g.lineTo(6, 16); g.fill(); g.fillStyle = '#231d17'; g.fillRect(7, 9, 3, 2); g.fillRect(14, 9, 3, 2); g.fillRect(9, 16, 6, 1); g.fillStyle = '#a13b2a'; g.fillRect(8, 11, 1, 5); g.fillRect(15, 11, 1, 5); },
    ring: g => { g.strokeStyle = '#d4a63e'; g.lineWidth = 3; g.beginPath(); g.arc(12, 14, 6.5, 0, 7); g.stroke(); g.fillStyle = '#4fc08d'; g.fillRect(9, 3, 6, 6); g.fillStyle = '#c9ffe4'; g.fillRect(10, 4, 2, 2); },
    idol: g => { g.fillStyle = '#7c8a6a'; g.fillRect(8, 9, 8, 12); g.fillRect(6, 18, 12, 4); g.fillRect(9, 5, 6, 6); g.fillStyle = '#a9b893'; g.fillRect(9, 6, 2, 13); g.strokeStyle = '#a9b893'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(10, 5); g.lineTo(6, 1); g.moveTo(14, 5); g.lineTo(18, 1); g.stroke(); g.fillStyle = '#1d2418'; g.fillRect(10, 7, 1, 2); g.fillRect(13, 7, 1, 2); },
    shard: g => { g.fillStyle = '#3c6d78'; g.beginPath(); g.moveTo(9, 2); g.lineTo(18, 8); g.lineTo(14, 22); g.lineTo(6, 15); g.fill(); g.fillStyle = '#a6dfe4'; g.beginPath(); g.moveTo(9, 3); g.lineTo(13, 8); g.lineTo(9, 15); g.fill(); },
    tablet: g => { g.fillStyle = '#6d6a5b'; g.beginPath(); g.moveTo(4, 5); g.lineTo(18, 3); g.lineTo(20, 14); g.lineTo(15, 21); g.lineTo(5, 21); g.fill(); g.fillStyle = '#b6b198'; g.fillRect(6, 7, 10, 1); g.fillRect(6, 10, 7, 1); g.fillRect(6, 13, 11, 1); g.fillRect(6, 16, 6, 1); },
    bell: g => { g.fillStyle = '#9b7836'; g.beginPath(); g.moveTo(10, 4); g.lineTo(14, 4); g.lineTo(17, 15); g.lineTo(20, 18); g.lineTo(4, 18); g.lineTo(7, 15); g.fill(); g.fillStyle = '#e0bd6c'; g.fillRect(9, 7, 2, 9); g.fillStyle = '#5c4218'; g.fillRect(11, 19, 3, 3); },
    bead: g => { g.fillStyle = '#1f4a86'; g.beginPath(); g.arc(12, 12, 7.5, 0, 7); g.fill(); g.fillStyle = '#e8ecee'; g.beginPath(); g.arc(12, 12, 4.4, 0, 7); g.fill(); g.fillStyle = '#54a7d8'; g.beginPath(); g.arc(12, 12, 3, 0, 7); g.fill(); g.fillStyle = '#0c1218'; g.fillRect(11, 11, 2, 2); },
    ribbon: (g, l) => { l('#6d6f75', 3, 5, 4, 19, 4); l('#a9adb5', 1.4, 5, 3.4, 19, 3.4); l('#8c1f2e', 4, 11, 5, 7, 20); l('#c23a4c', 2, 11, 5, 7, 20); l('#8c1f2e', 4, 12, 5, 17, 21); l('#c23a4c', 2, 12, 5, 17, 21); g.fillStyle = '#d9566a'; g.fillRect(8, 3, 7, 5); },
    musicbox: (g, l) => { g.fillStyle = '#4a2c1c'; g.fillRect(3, 11, 18, 10); g.fillStyle = '#7a4c2e'; g.fillRect(4, 12, 16, 3); g.fillStyle = '#5d3823'; g.beginPath(); g.moveTo(3, 11); g.lineTo(5, 3); g.lineTo(20, 3); g.lineTo(21, 11); g.fill(); g.fillStyle = '#31406b'; g.fillRect(6, 5, 12, 5); g.fillStyle = '#e8e6dc'; g.fillRect(11, 5, 2, 5); g.fillRect(9, 7, 6, 1); l('#d9b25a', 2, 20, 17, 23, 17); g.fillStyle = '#d9b25a'; g.fillRect(11, 15, 2, 3); },
    diary: (g, l) => { g.fillStyle = '#4a1f1a'; g.beginPath(); g.moveTo(5, 3); g.lineTo(20, 4); g.lineTo(19, 21); g.lineTo(4, 20); g.fill(); g.fillStyle = '#e0d6b4'; g.fillRect(6, 19, 13, 1); g.fillStyle = '#8e3a2c'; g.beginPath(); g.moveTo(7, 3); g.lineTo(20, 4); g.lineTo(19, 18); g.lineTo(6, 17); g.fill(); g.fillStyle = '#e8dcb8'; g.fillRect(9, 7, 7, 5); l('#4a3a52', 1, 10, 9, 15, 8); l('#4a3a52', 1, 10, 11, 14, 10); l('#9cc4e4', 2, 16, 3, 15, 23); },
    stub: (g, l) => { g.fillStyle = '#6a5a40'; g.beginPath(); g.ellipse(12, 20, 8, 2.6, 0, 0, 7); g.fill(); g.fillStyle = '#e6d8b4'; g.fillRect(8, 12, 8, 8); g.beginPath(); g.ellipse(12, 12, 4, 1.7, 0, 0, 7); g.fill(); g.fillStyle = '#fff4d2'; g.fillRect(9, 13, 2, 6); g.fillStyle = '#d2c094'; g.fillRect(15, 14, 2, 5); g.fillStyle = '#e6d8b4'; g.fillRect(6, 17, 3, 3); l('#2a1c12', 1, 12, 12, 12, 9); g.fillStyle = '#ff9a3c'; g.beginPath(); g.ellipse(12, 7, 1.7, 3.2, 0, 0, 7); g.fill(); g.fillStyle = '#ffe9a0'; g.fillRect(11.5, 6.4, 1, 2.6); },
    tally: (g, l) => { g.fillStyle = '#4c4a47'; g.beginPath(); g.moveTo(4, 6); g.lineTo(13, 2); g.lineTo(21, 8); g.lineTo(20, 19); g.lineTo(9, 22); g.lineTo(3, 15); g.fill(); g.fillStyle = '#7d7a72'; g.beginPath(); g.moveTo(5, 6); g.lineTo(13, 3); g.lineTo(20, 8); g.lineTo(18, 17); g.lineTo(9, 20); g.lineTo(5, 14); g.fill(); for (const [x, y] of [[7, 7], [9, 6.6], [11, 6.2], [14, 6.6], [16, 7], [7, 13], [9, 13.4], [11, 13.6], [14, 13]]) l('#efe6d2', 1.1, x, y, x + .3, y + 4.4); },
    note: (g, l) => { g.fillStyle = '#8d7f5e'; g.beginPath(); g.moveTo(4, 4); g.lineTo(19, 2); g.lineTo(21, 20); g.lineTo(6, 22); g.fill(); g.fillStyle = '#ddd0a8'; g.beginPath(); g.moveTo(5, 4); g.lineTo(18, 3); g.lineTo(20, 19); g.lineTo(7, 21); g.fill(); for (const y of [7, 10, 13]) l('#3a3230', 1.4, 8, y + .8, 17, y); l('#3a3230', 1.4, 8, 17, 13, 16.6); },
    photo: g => { g.fillStyle = '#e4dcc4'; g.beginPath(); g.moveTo(4, 3); g.lineTo(17, 3); g.lineTo(15, 8); g.lineTo(18, 12); g.lineTo(15, 17); g.lineTo(17, 21); g.lineTo(4, 21); g.fill(); g.fillStyle = '#8b8066'; g.fillRect(6, 5, 9, 12); g.fillStyle = '#2b2620'; g.fillRect(7, 10, 3, 7); g.fillStyle = '#d8c9a4'; g.fillRect(7, 8, 3, 3); g.fillStyle = '#17130f'; g.fillRect(13, 6, 2, 11); },
    antler: (g, l) => { for (const [c, w] of [['#6d5a3e', 4], ['#d6c39a', 2]]) { l(c, w, 7, 22, 9, 12); l(c, w, 9, 12, 17, 3); l(c, w, 9, 13, 4, 6); l(c, w, 12, 9, 11, 2); l(c, w, 14, 7, 20, 9); } }
  };
  for (const k in I) {
    const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d'); I[k](g, (col, w, a, b, x, y) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); });
    const im = g.getImageData(0, 0, 24, 24); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 110 ? 255 : 0; g.putImageData(im, 0, 0);
    ICON_URL[k] = c.toDataURL(); const t = ICON[k] = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  }
}
