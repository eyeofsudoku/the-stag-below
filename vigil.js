// vigil.js: the ceremony behind the bars. They sway and sing around the stone table. Come close and look, and they stop, and every face turns to you.
// They keep looking until you are far away. Then they go on as if nothing had happened.
{
  // One face, two states: 0 shut eyes, singing; 1 wide open, looking. Painted once, wrapped round the head with its front in the middle.
  const face = open => makeTex(128, 64, (x, y) => {
    const u = (x - 64) / 64 * 3.14, v = (y - 32) / 32 * 1.57, n = noise(x / 5, y / 5, 401), w = 214 + n * 34; let c = [w, w * .985, w * .94]; const ax = Math.abs(u); if (ax > 1.45) return c.map(q => q * .8);
    const E = (cx, cy, rx, ry) => Math.hypot((ax - cx) / rx, (v - cy) / ry), sh = k => { c = c.map(q => q * k); };
    if (ax > .8 && ax < 1.2 && v < -.05 && v > -.6) sh(.86); if (ax < .1 && v < .16 && v > -.18) sh(ax > .055 ? .8 : 1.03); if (E(.05, -.24, .035, .03) < 1) return [40, 26, 26];
    if (open) { const e = E(.38, .13, .27, .27); if (e < 1) return e > .86 ? [96, 40, 40] : [7, 3, 5]; if (e < 1.25) sh(.6); if (E(0, -.62, .16, .035) < 1) return [58, 24, 26]; if (ax > .34 && ax < .37 && v < -.1 && v > -.1 - .5 * noise(u > 0 ? 3 : 9, 1, 7)) return [60, 34, 38]; }
    else { const e = E(.36, .1, .22, .15); if (e < 1.25) sh(.58); if (Math.abs(v - .06 - ax * .05) < .026 && ax > .16 && ax < .56) return [52, 32, 34]; if (E(0, -.6, .13, .17) < 1) return [26, 8, 12]; }
    return c; });
  TEX.face0 = face(0); TEX.face1 = face(1); MAT.face0 = mat(TEX.face0, { glow: 1 }); MAT.face1 = mat(TEX.face1, { glow: 1 });
}
function makeVigil(C) {
  const { P, scene, snd } = C, V = LV.vigil, [TX, TY, TZ] = V.table, WHITE = [.6, .58, .53], ROBE = [.115, .10, .12], RED = [.36, .018, .03], HAIR = [.035, .028, .035], sky = 0;
  const make = fn => { const q = {}; fn(m => q[m] || (q[m] = new Batch())); return Object.entries(q).map(([m, b]) => [b.geo(), m]); }, hang = (g, L) => L.map(([geo, m]) => { const me = new THREE.Mesh(geo, MAT[m]); g.add(me); return me; });
  const lump = (B, p, q, a, b, c, s = 8) => beam(B(c === WHITE ? 'glow' : 'skin'), p, q, a, b, s, { sky, tint: c });
  // Shared shapes: a long robe, a sleeve with a white hand, a head.
  const robe = make(B => { lump(B, [0, 0, 0], [0, .75, 0], .34, .23, ROBE, 9); lump(B, [0, .75, 0], [0, 1.32, .01], .23, .25, ROBE, 9); lump(B, [0, 1.32, .01], [0, 1.47, .02], .25, .09, ROBE, 9); lump(B, [0, 1.44, .02], [0, 1.58, .03], .055, .05, WHITE, 7); });
  const sleeve = make(B => { lump(B, [0, 0, 0], [0, -.52, .06], .075, .115, ROBE, 7); lump(B, [0, -.5, .06], [0, -.68, .08], .04, .035, WHITE, 6); for (let i = 0; i < 3; i++) lump(B, [(i - 1) * .025, -.67, .08], [(i - 1) * .034, -.84, .1], .013, .008, WHITE, 4); });
  const headG = (() => { const b = new Batch(), N = 16, K = 12, at = (i, k) => { const a = i / N * 6.2832, e = (k / K - .5) * 3.1416, c = Math.cos(e), jaw = k < K / 2 ? 1 - (1 - k / (K / 2)) * .25 : 1, n = [-Math.sin(a) * c, Math.sin(e), -Math.cos(a) * c]; return [[n[0] * .098 * jaw, .15 + n[1] * .148, n[2] * .118 + .015], n, [i / N, k / K]]; };
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) for (const [p, q] of [[i, k], [i + 1, k], [i + 1, k + 1], [i, k], [i + 1, k + 1], [i, k + 1]]) { const [a, n, u] = at(p, q); { const w = .6 + .4 * Math.max(0, n[2]); b.v(a, n, u, [w, w * .96, w * .9], sky); }; } return b.geo(); })();
  const pupils = make(B => { for (const s of [-1, 1]) beam(B('glow'), [s * .04, .168, .118], [s * .04, .168, .136], .0135, .012, 6, { sky, tint: [1, .93, .84] }); });
  const F = V.crowd.map(([x, y, z], i) => { const G = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), tall = .94 + hash(i, 3, 5) * .16; G.position.set(x, y, z); G.scale.set(1, tall, 1); G.add(body); hang(body, robe); head.position.set(0, 1.55, .03); head.scale.setScalar(1.32); body.add(head); const sk = new THREE.Mesh(headG, MAT.face0); head.add(sk); const pup = hang(head, pupils)[0]; pup.visible = false;
    const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .235, 1.36, .02); hang(a, sleeve); body.add(a); return a; }); scene.add(G); const home = Math.atan2(TX - x, TZ - z); return { G, body, head, sk, pup, arms, x, y: y + 1.6 * tall, z, home, y0: y, yaw: home, hy: 0, hp: .3, late: hash(i, 8, 5) * .55, stare: false, ph: hash(i, 4, 5) * .5, priest: i === 0 }; });
  // The one on the table: a grown figure in a long red dress, tied down, with black hair falling over the edge.
  const L = new THREE.Group(); L.position.set(TX, TY, TZ + .62); L.rotation.y = V.turn || 0; scene.add(L); const chest = new THREE.Group(); L.add(chest);
  hang(chest, make(B => { lump(B, [-.5, .13, 0], [-.05, .15, 0], .155, .175, RED, 9); })); hang(L, make(B => { lump(B, [-.05, .13, 0], [.62, .13, 0], .175, .2, RED, 9); lump(B, [.62, .13, 0], [1.02, .1, 0], .2, .25, RED, 9); for (const s of [-1, 1]) { lump(B, [-.42, .13, s * .17], [-.05, .1, s * .36], .06, .055, RED, 6); lump(B, [-.05, .1, s * .36], [.12, .08, s * .44], .032, .026, [.8, .62, .52], 6); lump(B, [1, .09, s * .08], [1.16, .15, s * .09], .04, .03, [.8, .62, .52], 6); }
    for (const x of [-.28, .2, .78]) { const p = a => [x + (a % 2) * .02, .06 + Math.sin(a / 6 * 3.1416) * (.27 - (x > .5 ? 0 : .02)), Math.cos(a / 6 * 3.1416) * .5]; for (let a = 0; a < 6; a++) lump(B, p(a), p(a + 1), .018, .018, [.5, .4, .26], 5); } for (const s of [-1, 1]) lump(B, [.08, .1, s * .44], [.08, -.35, s * .6], .016, .016, [.5, .4, .26], 5); }));
  const face = new THREE.Group(); face.position.set(-.62, .15, 0); L.add(face); hang(face, make(B => { lump(B, [.1, -.01, 0], [0, 0, 0], .05, .05, [.8, .62, .52], 7); lump(B, [.03, 0, 0], [-.09, 0, 0], .075, .1, [.8, .62, .52], 9); lump(B, [-.09, 0, 0], [-.19, 0, 0], .1, .075, HAIR, 9); lump(B, [-.02, -.05, 0], [-.17, -.04, 0], .1, .11, HAIR, 9); }));
  hang(L, make(B => { for (let i = 0; i < 17; i++) { const z = (i - 8) * .026, l = .62 + hash(i, 1, 6) * .5, x = -.92 - hash(i, 2, 6) * .05; lump(B, [-.72, .14, z * .7], [x, .07, z * 1.3], .034, .028, HAIR, 4); lump(B, [x, .07, z * 1.3], [x - .03, .07 - l, z * 1.7], .028, .006, HAIR, 4); } }));
  { // one of them wears something small and bright round the neck
    const f = F.filter(q => !q.priest).sort((a, b) => Math.hypot(a.x - V.bars[0], a.z - V.bars[1]) - Math.hypot(b.x - V.bars[0], b.z - V.bars[1]))[0]; hang(f.body, make(B => { for (let i = 0; i < 7; i++) { const p = k => { const a = (k / 7 - .5) * 2.7; return [Math.sin(a) * .1, 1.18 - Math.cos(a) * .1, .29]; }, w = k => .008 + .011 * Math.min(k, 7 - k); beam(B('glow'), p(i), p(i + 1), w(i), w(i + 1), 4, { sky, tint: [1.1, 1.14, 1.25] }); } })); }
  let down = 0, held = 0, T = 0, gaze = false, k = 0, hold = 0, sung = 0;
  const S = { gaze: () => gaze, wake() { if (gaze || Math.hypot(P.x - V.bars[0], P.z - V.bars[1]) > V.far) return; gaze = true; snd.stare(); }, amount: () => k, down: () => down, figures: F,
    step(dt, play) {
      const d = Math.hypot(P.x - V.bars[0], P.z - V.bars[1]), far = Math.hypot(P.x - TX, P.z - TZ); L.visible = far < 46; F.forEach(f => { f.G.visible = far < 46; }); if (far > 46 && !gaze) { snd.vigil(0, false); return; } T += dt * (1 - k * .96);
      const dx = TX - P.x, dz = TZ - P.z, l = Math.hypot(dx, dz) || 1, facing = (-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / l * Math.cos(P.pitch), under = C.inside() > .5;
      if (play && !gaze && under && d < V.near && facing > .72 && Math.abs(P.y - V.bars[2]) < 5) { if ((hold += dt) > .5) { gaze = true; snd.stare(); C.woke(); } } else if (!gaze) hold = 0;
      if (gaze && d > V.far) { gaze = false; hold = 0; } k += ((gaze ? 1 : 0) - k) * (1 - Math.exp(-dt * (gaze ? 6 : 1.2)));
      if (play) snd.vigil(under ? clamp(1 - (d - 2) / 40) ** 1.7 : clamp(1 - d / 60) ** 3 * .3, gaze || k > .3);
      // After a while they stop looking and go down on their knees.
      held = gaze ? held + dt : 0; { const w = held > 3.6 ? 1 : 0, v = dt * (w ? .75 : .45); down += clamp(w - down, -v, v); } const kn = smooth(down);
      for (const f of F) {
        f.late0 = gaze ? (f.late0 ?? 0) + dt : 0; const st = gaze && f.late0 > .12 + f.late; if (st !== f.stare) { f.stare = st; f.sk.material = st ? MAT.face1 : MAT.face0; f.pup.visible = st; }
        const t = T + f.ph, w = (T % 16) / 16, bow = w > .72 ? Math.sin((w - .72) / .28 * 3.1416) : 0, up = w > .36 && w < .68 ? Math.sin((w - .36) / .32 * 3.1416) : 0, q = 1 - k; let want = f.home; const tp = Math.atan2(P.x - f.x, P.z - f.z), norm = a => Math.atan2(Math.sin(a), Math.cos(a));
        if (st) want = f.home + norm(tp - f.home) * .55; f.yaw += norm(want - f.yaw) * (1 - Math.exp(-dt * (st ? 2.4 : 1.3))); f.G.rotation.y = f.yaw;
        // the head goes first, and further: round to where you are, a little tilted
        const hy = st ? norm(tp - f.yaw) : 0, hp = st ? -Math.atan2(P.y + 1.6 - f.y, Math.hypot(P.x - f.x, P.z - f.z)) : .34 + bow * .25 - up * .75, r = 1 - Math.exp(-dt * (st ? 7 : 2)); f.hy += (hy - f.hy) * r; f.hp += (hp - f.hp) * r; f.head.rotation.set(f.hp, f.hy, st ? (hash(f.x, f.z, 9) - .5) * .5 * k : 0, 'YXZ');
        f.body.rotation.z = Math.sin(t * 1.15) * .085 * q; f.body.rotation.x = bow * .42 * q + kn * .2; f.G.position.y = f.y0 - .6 * kn; f.head.rotation.x += kn * .75; if (st) f.pup.visible = kn < .6; f.arms.forEach((a, i) => { const s = i ? 1 : -1, e = f.priest ? .75 + .25 * up : up; a.rotation.x = -(f.priest ? 2.5 : 2.35) * e * (f.priest ? 1 : q) - .12; a.rotation.z = s * (.12 + .3 * e * q); });
      }
      const br = Math.sin(C.clock() * 2.1); chest.scale.set(1, 1 + br * .035, 1 + br * .02); face.rotation.x = Math.sin(C.clock() * .5) * .25 * (1 - k); V.lights.forEach((q, i) => { q.g = q.g0 * (.88 + .12 * Math.sin(C.clock() * (6 + i))) * (1 - k * .3); });
    } };
  return S;
}
