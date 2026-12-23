// hides.js: the hiding spots. Nothing secret lies in the open: every item is inside, under or behind one of these.
const N_ = Math.PI, E_ = Math.PI / 2, W_ = -Math.PI / 2, S_ = 0; // faces north (-z), east (+x), west, south (+z)
const VERB = { urn: 'Look inside the urn', stone: 'Pull out the loose stone', slab: 'Push the slab aside', leaves: 'Brush the leaves away', chest: 'Open the casket', log: 'Reach into the log' };
// Builds one hiding spot. Returns its group, the point where the item shows, and open(k) with k from 0 (shut) to 1 (open).
function makeHide(kind, x, y, z, face, sky, floorNear) {
  const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = face; const seed = Math.abs(Math.round(x * 7 + z * 13));
  const part = (fn, at) => { const q = {}, g = new THREE.Group(); fn(m => q[m] || (q[m] = new Batch())); for (const m in q) g.add(new THREE.Mesh(q[m].geo(), MAT[m])); if (at) g.position.set(...at); G.add(g); return g; };
  const block = (b, a, c, o = {}) => { const [x0, y0, z0] = a, [x1, y1, z1] = c, u = (x1 - x0) / 2, v = (y1 - y0) / 2, w = (z1 - z0) / 2, t = { sky, ...o }, R = (p, q) => o.fit ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[.1, .56], [.1 + p, .56], [.1 + p, .56 + q], [.1, .56 + q]];
    quad(b, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], R(u, v), t); quad(b, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], R(u, v), t); quad(b, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], R(w, v), t);
    quad(b, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], R(w, v), t); quad(b, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], R(u, w), t); quad(b, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], R(u, w), t); };
  const dark = { tint: [.05, .05, .045], sky: 0 }, ease = k => k * k * (3 - 2 * k), O = { sky }; let item, open;
  if (kind === 'urn') {
    const c = { sky, tint: [1.12, .86, .64] }, b = [[0, .17], [.16, .29], [.38, .31], [.56, .2], [.64, .18], [.7, .23]];
    part(B => { for (let i = 0; i < 5; i++) beam(B('rock'), [0, b[i][0], 0], [0, b[i + 1][0], 0], b[i][1], b[i + 1][1], 9, c); beam(B('rock'), [0, .7, 0], [0, .705, 0], .17, .17, 9, dark); });
    const lid = part(B => { beam(B('rock'), [0, 0, 0], [0, .06, 0], .25, .22, 9, c); beam(B('rock'), [0, .06, 0], [0, .15, 0], .05, .07, 6, c); }, [0, .705, 0]);
    item = [0, 1, 0]; open = k => { const e = ease(k); lid.position.set(e * .46, .705 + Math.sin(e * 3.14) * .3 - e * .47, e * .1); lid.rotation.z = -e * 1.15; };
    posts.push({ x, z, r: .24, y0: y, y1: y + .72, hid: 1 });
  } else if (kind === 'stone') { // sits a little proud of its wall, a little paler, with a dark gap all round
    part(B => quad(B('rock'), [-.355, -.225, .012], [.355, -.225, .012], [.355, .225, .012], [-.355, .225, .012], [[0, 0], [1, 0], [1, 1], [0, 1]], dark));
    const s = part(B => block(B('flag'), [-.33, -.2, -.02], [.33, .2, .075], { k: 1.7 })), drop = Math.min(1.2, G.position.y - floorNear(x + Math.sin(face) * .4, z + Math.cos(face) * .4, y) - .2);
    item = [0, 0, .16]; open = k => { const a = ease(Math.min(1, k * 2.2)), b = clamp((k - .45) / .55); s.position.set(b * .52, -b * b * drop, a * .24); s.rotation.set(b * .5, b * .5, 0); };
  } else if (kind === 'slab') {
    part(B => quad(B('rock'), [-.4, .02, .4], [.4, .02, .4], [.4, .02, -.4], [-.4, .02, -.4], [[0, 0], [1, 0], [1, 1], [0, 1]], dark));
    const s = part(B => block(B('flag'), [-.47, 0, -.47], [.47, .09, .47], { k: 1.4 }), [0, .025, 0]); s.rotation.y = .16;
    item = [0, .3, 0]; open = k => { const e = ease(k); s.position.set(e * .62, .025 + e * .05, e * .22); s.rotation.y = .16 + e * .5; s.rotation.z = -e * .1; };
  } else if (kind === 'leaves') {
    const s = part(B => { for (let i = 0; i < 6; i++) { const a = i * 1.05 + seed, q = i ? .34 : 0; beam(B('litter'), [Math.cos(a) * q, -.12, Math.sin(a) * q], [Math.cos(a) * q * .7, .32 - (i % 3) * .06, Math.sin(a) * q * .7], .5, .12, 7, { sky, tint: [1.25, .92, .62] }); }
      for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .12 + i * .065; card(B('leaves'), Math.cos(a) * q, .02, Math.sin(a) * q, .5, .34, a, { sky, tint: [1.45, .85, .5], n: [0, 1, 0] }); } });
    item = [0, .32, 0]; open = k => { const e = ease(k); s.scale.set(1 + e * .5, 1 - e * .86, 1 + e * .5); };
  } else if (kind === 'chest') {
    part(B => { block(B('carved'), [-.5, 0, -.3], [.5, .44, .3], { k: 1.3, fit: 1 }); quad(B('rock'), [-.42, .445, .22], [.42, .445, .22], [.42, .445, -.22], [-.42, .445, -.22], [[0, 0], [1, 0], [1, 1], [0, 1]], dark); });
    const lid = part(B => block(B('flag'), [-.54, 0, -.34], [.54, .11, .34], { k: 1.4 }), [0, .45, 0]);
    item = [0, .72, .05]; open = k => { const e = ease(k); lid.position.set(0, .45, -e * .4); lid.rotation.x = -e * .5; };
    const a = Math.abs(Math.cos(face)) > .5; boxes.push({ x0: x - (a ? .5 : .3), x1: x + (a ? .5 : .3), z0: z - (a ? .3 : .5), z1: z + (a ? .3 : .5), y0: y, y1: y + .56, hid: 1 });
  } else { // a hollow log, open at the end that faces you
    part(B => { beam(B('bark'), [0, .2, -1.5], [0, .24, 0], .27, .33, 8, { sky, k: 1.25 }); beam(B('rock'), [0, .24, 0], [0, .24, .012], .25, .25, 8, { ...dark, sky }); beam(B('bark'), [.1, .4, -.9], [.42, .75, -1.1], .09, .04, 5, { sky, k: 1.2 }); card(B('fern'), .2, .3, -.6, .8, .5, .4, { sky, tint: [1, 1, 1], n: [0, 1, 0] }); });
    item = [0, .3, .2]; open = () => {}; for (let i = 0; i < 4; i++) posts.push({ x: x - Math.sin(face) * i * .42, z: z - Math.cos(face) * i * .42, r: .26, y0: y - .2, y1: y + .48, hid: 1 });
  }
  const c = Math.cos(face), s = Math.sin(face); open(0); return { G, open, at: [x + item[0] * c + item[2] * s, y + item[1], z - item[0] * s + item[2] * c], front: kind === 'stone' ? [s, c] : null };
}
