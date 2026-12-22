/* ---------- plants ---------- */
{
  const taken = []; const free = (x, z, r) => !taken.some(t => (t[0] - x) ** 2 + (t[1] - z) ** 2 < (t[2] + r) ** 2);
  const bridgeX = pathX(22);
const ok = (x, z, gap) => trailD(x, z) > gap && courtD(x, z) > 1.5 && Math.abs(z - streamZ(x)) > 3.2 && spotD(x, z) > (gap > 2 ? 1.02 : .8) && Math.hypot(x - 57, z - 18) > 6 && z > -36 && !(Math.abs(x - 36) < 5 && z < -2) && !(Math.abs(z + 10.5) < 1.5 && Math.abs(x) < 14);
  for (let t = 0; t < 9000 && GLADES.length < 18; t++) { const x = range(-58, 58), z = range(-6, 80), h = groundH(x, z); if (h > 3 || spotD(x, z) < 1.15 || Math.abs(z - streamZ(x)) < 6 || Math.hypot(x - 57, z - 18) < 10 || (Math.abs(x - 36) < 7 && z < 0) || GLADES.some(g => Math.hypot(g[0] - x, g[2] - z) < 13)) continue;
    let flat = true; for (let a = 0; a < 12; a++) if (Math.abs(groundH(x + Math.cos(a * .524) * 3.2, z + Math.sin(a * .524) * 3.2) - h) > .75) flat = false; if (flat) { GLADES.push([x, h, z]); taken.push([x, z, 3.6]); } }
  const pineG = [new Batch(), new Batch()], oakG = [new Batch(), new Batch()], deadG = [new Batch()], fernG = [new Batch()], w = { tint: [1, 1, 1], sky: 1 };
  beam(pineG[0], [0, -.6, 0], [0, 5.5, 0], .34, .2, 6, { sky: 1 });
  for (let i = 0; i < 3; i++) card(pineG[1], 0, 1.7, 0, 5.4, 10.5, i * Math.PI / 3, { ...w, n: [Math.sin(i), .8, Math.cos(i)] });
  beam(oakG[0], [0, -.8, 0], [.2, 3.4, 0], .75, .48, 7, { sky: 1 }); beam(oakG[0], [.2, 3.3, 0], [-.5, 7.5, .4], .48, .2, 6, { sky: 1 });
  for (const [x, y, z] of [[2.8, 6, .6], [-2.6, 5.6, -1.1], [.4, 6.4, 2.6], [.8, 5.4, -2.6]]) beam(oakG[0], [.1, 3.2, 0], [x, y, z], .26, .08, 5, { sky: 1 });
  for (let i = 0; i < 5; i++) { const a = i * 1.26; beam(oakG[0], [Math.cos(a) * .4, .5, Math.sin(a) * .4], [Math.cos(a) * 1.7, -.3, Math.sin(a) * 1.7], .24, .1, 4, { sky: 1 }); }
  for (const [x, y, z, s] of [[2.4, 5, .6, 4.4], [-2.4, 4.6, -1, 4.6], [.4, 5.4, 2.2, 4.4], [.8, 4.4, -2.4, 4.2], [-.4, 6.6, .3, 5]]) for (const a of [.4, 1.97]) card(oakG[1], x, y - .6, z, s, s * .85, a, { ...w, n: [Math.sin(a), .8, Math.cos(a)] });
  beam(deadG[0], [0, -.6, 0], [.3, 3.6, .1], .32, .22, 6, { sky: 1 }); beam(deadG[0], [.3, 3.5, .1], [-.1, 7.6, -.3], .22, .05, 5, { sky: 1 });
  for (const [y, x, h, z] of [[2.6, 1.7, 4.2, .4], [3.6, -1.7, 5, .6], [4.6, 1.2, 6.2, -.9], [5.2, -1, 6.8, -.5], [3, -.2, 4, -1.6]]) beam(deadG[0], [.2, y, 0], [x, h, z], .11, .02, 4, { sky: 1 });
  for (const a of [0, 1.05, 2.1]) card(fernG[0], 0, -.08, 0, 1.5, 1.1, a, { ...w, n: [0, 1, 0] });
  const plant = (n, parts, gap, r, smin, smax, rad, col) => {
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), list = [];
    for (let t = 0; t < n * 14 && list.length < n; t++) {
      const x = range(-70, 70), z = range(-36, 90), s = range(smin, smax); if (!ok(x, z, gap) || (r && !free(x, z, r))) continue;
      const h = groundH(x, z), sl = Math.abs(groundH(x + 1, z) - groundH(x - 1, z)) + Math.abs(groundH(x, z + 1) - groundH(x, z - 1)); if (sl > 3.4) continue;
      if (r) { taken.push([x, z, r]); posts.push({ x, z, r: rad * s, y0: h - 1, y1: h + 40, tree: 1 }); } list.push([x, h - (r ? sl * .25 : 0), z, s]);
    }
    for (const [b, m] of parts) {
      const mesh = new THREE.InstancedMesh(b.geo(), MAT[m], list.length); mesh.frustumCulled = false;
      list.forEach(([x, y, z, s], i) => { E.set((hash(i, 1) - .5) * .1, hash(i, 2) * 6.28, (hash(i, 3) - .5) * .1); Q.setFromEuler(E); M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(s, s * (.85 + hash(i, 4) * .4), s)); mesh.setMatrixAt(i, M); const c = .7 + hash(i, 5) * .5; mesh.setColorAt(i, new THREE.Color(c * col[0], c, c * col[1] * (.8 + hash(i, 6) * .3))); });
      INST.push(mesh);
    }
  };
  plant(WORLD.oaks, [[oakG[0], 'bark'], [oakG[1], 'leaves']], 3.4, 2.4, .85, 1.5, .75, [1, 1]);
  plant(WORLD.pines, [[pineG[0], 'bark'], [pineG[1], 'pine']], 2.8, 1.25, .8, 1.55, .36, [.95, 1]);
  plant(WORLD.deadTrees, [[deadG[0], 'bark']], 2.6, 1, .8, 1.4, .34, [1.05, 1]);
  plant(WORLD.ferns, [[fernG[0], 'fern']], 1.9, 0, .6, 1.4, 0, [1, .9]);
  // big leaves and ferns crowding the ruins
  const bigG = new Batch(); for (const a of [.2, 1.25, 2.3]) card(bigG, 0, -.06, 0, 1.7, 1.5, a, { ...w, n: [0, 1, 0] });
  const spots = [...Object.values(SPOTS), [0, -25, 2, 17], [0, -69, 13, 12]], L = [];
  for (const s of spots) for (let i = 0; i < 20; i++) { const a = rnd() * 6.28, q = s[3] * range(.35, 1.1), x = s[0] + Math.cos(a) * q, z = s[1] + Math.sin(a) * q; if (trailD(x, z) < 1.4 || (z > -40 && z < -32) || inHole(x, z) || (Math.abs(x) < 5 && z < -61 && z > -73)) continue; const y = groundH(x, z); if (boxes.some(b => x > b.x0 - .3 && x < b.x1 + .3 && z > b.z0 - .3 && z < b.z1 + .3 && b.y1 > y + .1) || posts.some(p => Math.hypot(p.x - x, p.z - z) < p.r)) continue; L.push([x, y, z, range(.32, .72)]); }
  const mesh = new THREE.InstancedMesh(bigG.geo(), MAT.broad, L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); mesh.frustumCulled = false;
  L.forEach(([x, y, z, s], i) => { Q.setFromAxisAngle(Y, i); M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(s, s, s)); mesh.setMatrixAt(i, M); const c = .75 + hash(i, 9) * .4; mesh.setColorAt(i, new THREE.Color(c, c, c)); }); INST.push(mesh);
}
