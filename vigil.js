// vigil.js: the ceremony behind the bars. They sway and sing around the stone table. Come close and look, and they stop, and every face turns to you.
// They keep looking until you are far away. Then they go on as if nothing had happened. Once every place of the level is found the bars rise, and they stand in two lines and wait.
function makeVigil(C) {
  const { P, scene, snd } = C, V = LV.vigil, [TX, TY, TZ] = V.table, RED = [.36, .018, .03], HAIR = [.035, .028, .035], sky = 0, norm = a => Math.atan2(Math.sin(a), Math.cos(a));
  const make = fn => { const q = {}; fn(m => q[m] || (q[m] = new Batch())); return Object.entries(q).map(([m, b]) => [b.geo(), m]); }, hang = (g, L) => L.map(([geo, m]) => { const me = new THREE.Mesh(geo, MAT[m]); g.add(me); return me; });
  const lump = (B, p, q, a, b, c, s = 8) => beam(B('skin'), p, q, a, b, s, { sky, tint: c });
  scene.add(TITAN.group); const lid = LID && new THREE.Mesh(LID.geo(), MAT.rock); if (lid) scene.add(lid); const shaft = SHAFT && new THREE.Mesh(SHAFT.geo(), MAT.rock); if (shaft) scene.add(shaft);
  // the floor under a figure, with the round steps of the table and of the statue
  const ground = (x, z) => { const a = Math.hypot(x - TX, z - TZ), g = TY - 1.55; let y = cave(x, z)[1]; if (a < 3.1) y = Math.max(y, g + .3); if (a < 2.3) y = Math.max(y, g + .55); if (Math.hypot(x - TITAN.x, z - TITAN.z) < TITAN.r) y = Math.max(y, TITAN.y); return y; };
  // Where they stand once the way is free: two lines from the bars to the tunnel, two arcs before the statue, and the one in red at its feet.
  const WAY = [[21.6, -51], [26.2, -52.8], [28.4, -57], [31.4, -61.6], [32, -70]], SPOT = [];
  { const len = WAY.slice(1).map((p, i) => Math.hypot(p[0] - WAY[i][0], p[1] - WAY[i][1])), at = d => { let i = 0; while (i < len.length - 1 && d > len[i]) d -= len[i++]; const t = d / len[i], a = WAY[i], b = WAY[i + 1]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), (b[0] - a[0]) / len[i], (b[1] - a[1]) / len[i]]; };
    for (let d = 2.4; d < 14.5; d += 1.35) for (const s of [-1, 1]) { const [x, z, ux, uz] = at(d), p = [x - uz * s * 1.5, z + ux * s * 1.5]; if (cave(...p)[0] < -.7 && !posts.some(q => q.y1 < 0 && q.y1 > -9 && Math.hypot(q.x - p[0], q.z - p[1]) < q.r + .45)) if (!SPOT.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1)) SPOT.push([...p, 0]); }
    for (let i = 0; SPOT.length < V.crowd.length - 1 && i < 60; i++) { const a = (.34 + (i >> 1) * .115) * (i % 2 ? 1 : -1), p = [TITAN.x + Math.sin(a) * (TITAN.r + 1.7), TITAN.z + Math.cos(a) * (TITAN.r + 1.7)]; if (cave(...p)[0] < -.9 && !posts.some(q => q.y1 < 0 && Math.hypot(q.x - p[0], q.z - p[1]) < q.r + .5) && !SPOT.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1)) SPOT.push([...p, 1]); } }
  const F = V.crowd.map(([x, y, z], i) => { const priest = i === 0, tall = .95 + hash(i, 3, 5) * .13, S = WITCH.make(priest ? 'cantor' : 'singer', { scale: tall * (priest ? 1.06 : 1) }), G = S.G; S.end = .05; S.o.head.rotation.order = 'YXZ'; S.tone.value.set(1.25, .62, .24); G.position.set(x, y, z); scene.add(G); const home = Math.atan2(TX - x, TZ - z);
    return { S, G, i, x, z, y: y + 1.6 * tall, home, yaw: home, hy: 0, hp: .3, kn: 0, late: hash(i, 8, 5) * .55, stare: false, ph: hash(i, 4, 5) * .5, priest, tall, vis: true, go: null, spd: 0, pr: 1, hw: 0, look: 0, hold: 0, first: false }; });
  // The one on the table: a grown figure in a long red dress, tied down, with black hair falling over the edge.
  const L = new THREE.Group(); L.position.set(TX, TY, TZ + .62); L.rotation.y = V.turn || 0; scene.add(L); const chest = new THREE.Group(); L.add(chest);
  hang(chest, make(B => { lump(B, [-.5, .13, 0], [-.05, .15, 0], .155, .175, RED, 9); })); hang(L, make(B => { lump(B, [-.05, .13, 0], [.62, .13, 0], .175, .2, RED, 9); lump(B, [.62, .13, 0], [1.02, .1, 0], .2, .25, RED, 9); for (const s of [-1, 1]) { lump(B, [-.42, .13, s * .17], [-.05, .1, s * .36], .06, .055, RED, 6); lump(B, [-.05, .1, s * .36], [.12, .08, s * .44], .032, .026, [.8, .62, .52], 6); lump(B, [1, .09, s * .08], [1.16, .15, s * .09], .04, .03, [.8, .62, .52], 6); }
    for (const x of [-.28, .2, .78]) { const p = a => [x + (a % 2) * .02, .06 + Math.sin(a / 6 * 3.1416) * (.27 - (x > .5 ? 0 : .02)), Math.cos(a / 6 * 3.1416) * .5]; for (let a = 0; a < 6; a++) lump(B, p(a), p(a + 1), .018, .018, [.5, .4, .26], 5); } for (const s of [-1, 1]) lump(B, [.08, .1, s * .44], [.08, -.35, s * .6], .016, .016, [.5, .4, .26], 5); }));
  const face = new THREE.Group(); face.position.set(-.62, .15, 0); L.add(face); hang(face, make(B => { lump(B, [.1, -.01, 0], [0, 0, 0], .05, .05, [.8, .62, .52], 7); lump(B, [.03, 0, 0], [-.09, 0, 0], .075, .1, [.8, .62, .52], 9); lump(B, [-.09, 0, 0], [-.19, 0, 0], .1, .075, HAIR, 9); lump(B, [-.02, -.05, 0], [-.17, -.04, 0], .1, .11, HAIR, 9); }));
  hang(L, make(B => { for (let i = 0; i < 17; i++) { const z = (i - 8) * .026, l = .62 + hash(i, 1, 6) * .5, x = -.92 - hash(i, 2, 6) * .05; lump(B, [-.72, .14, z * .7], [x, .07, z * 1.3], .034, .028, HAIR, 4); lump(B, [x, .07, z * 1.3], [x - .03, .07 - l, z * 1.7], .028, .006, HAIR, 4); } }));
  { // one of them wears something small and bright round the neck
    const f = F.filter(q => !q.priest).sort((a, b) => Math.hypot(a.x - V.bars[0], a.z - V.bars[1]) - Math.hypot(b.x - V.bars[0], b.z - V.bars[1]))[0], c = f.S.o.chest, g = new THREE.Group(); f.S.G.updateMatrixWorld(true); const w = c.getWorldPosition(new THREE.Vector3()); f.G.worldToLocal(w); g.position.set(-w.x, -w.y, -w.z); c.add(g); f.first = true;
    hang(g, make(B => { for (let i = 0; i < 7; i++) { const p = k => { const a = (k / 7 - .5) * 2.7; return [Math.sin(a) * .085, 1.40 - Math.cos(a) * .085, .135]; }, w = k => .007 + .009 * Math.min(k, 7 - k); beam(B('glow'), p(i), p(i + 1), w(i), w(i + 1), 4, { sky, tint: [1.1, 1.14, 1.25] }); } })); }
  // Everyone has a place to go; nearest first, so that nobody has to cross the room.
  { const L = F.filter(f => !f.priest); SPOT.forEach(q => { L.sort((a, b) => Math.hypot(a.x - q[0], a.z - q[1]) - Math.hypot(b.x - q[0], b.z - q[1])); const f = L.shift(); if (f) f.to = q; }); F[0].to = [TITAN.x, TITAN.z + TITAN.r - 2.6, 2]; }
  const wax = make(B => { beam(B('glow'), [0, -.13, 0], [0, .03, 0], .02, .018, 5, { sky, tint: [.95, .74, .46] }); beam(B('glow'), [0, .035, 0], [0, .07, 0], .006, .016, 4, { sky, tint: [1.9, 1.15, .42] }); beam(B('glow'), [0, .07, 0], [0, .15, 0], .016, .002, 4, { sky, tint: [1.9, 1.15, .42] }); })[0][0], CAN = new THREE.InstancedMesh(wax, MAT.glow, F.length), M4 = new THREE.Matrix4(); CAN.frustumCulled = false; CAN.visible = false; scene.add(CAN);
  const gate = new THREE.Group(); { const m = new THREE.Mesh(V.gate.geo, MAT.skin); gate.add(m); scene.add(gate); }
  const QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), EU = new THREE.Euler();
  let down = 0, held = 0, watch = 6.5, T = 0, gaze = false, k = 0, hold = 0, open = 0, ready = false, out = 0, rise = 0, deep = 0; const lampC = LV.lampC.slice(), amb = LV.ambIn.slice();
  // The way there: round the table, then along the line to the tunnel.
  const route = f => { const [x, z, far] = f.to, L = [], polar = (px, pz) => Math.atan2(pz - TZ, px - TX), a = polar(f.x, f.z), e = far ? [31.2, -60.4] : [x, z], r = 4.6 + (f.i % 4) * .45, d = norm(polar(...e) - a), n = Math.ceil(Math.abs(d) / .3); for (let i = 0; i <= n; i++) L.push([TX + Math.cos(a + d * i / Math.max(1, n)) * r, TZ + Math.sin(a + d * i / Math.max(1, n)) * r]); if (far) L.push([31.4, -61.6], [32, -70], [32 + Math.sign(x - 32.01) * 2, -72.6]); L.push([x, z]); return L; };
  const place = f => { f.x = f.to[0]; f.z = f.to[1]; f.go = null; f.spd = 0; f.home = f.to[2] ? Math.atan2(TITAN.x - f.x, TITAN.z - f.z) : f.home; f.yaw = f.home; f.hold = 1; };
  for (const f of F) if (!f.to[2]) { let b = 1e9; for (let i = 0; i < WAY.length - 1; i++) for (let t = 0; t <= 1; t += .05) { const x = lerp(WAY[i][0], WAY[i + 1][0], t), z = lerp(WAY[i][1], WAY[i + 1][1], t), d = Math.hypot(x - f.to[0], z - f.to[1]); if (d < b) { b = d; f.side = Math.atan2(x - f.to[0], z - f.to[1]); } } }
  function unbar(now) {
    open = 1; gaze = false; hold = 0; if (now) L.visible = false; else out = 2.2; for (const f of F) { if (!f.to[2]) f.end = f.side; else f.end = Math.atan2(TITAN.x - f.to[0], TITAN.z - f.to[1]); }
    if (now) { rise = 1; gate.position.y = V.gate.rise; F.forEach(f => { place(f); f.home = f.yaw = f.end; }); } else { snd.grind(.9); F.forEach(f => { f.go = route(f); f.wait = 2.5 + hash(f.i, 6, 5) * 3; }); }
    V.gate.box.y0 = V.gate.top; C.opened();
  }
  const S = { gaze: () => gaze, wake() { if (open || gaze || Math.hypot(P.x - V.bars[0], P.z - V.bars[1]) > V.far) return; gaze = true; snd.stare(); }, amount: () => k, down: () => down, figures: F, open: () => open, rise: () => rise,
    // warm air in the rooms, and the great stag: as large as it is when you stand below it, larger than that from the valley
    sky(dt) {
      const under = LV.inside(P) > .5, room = under && (P.x > 22.4 && P.z < -38 || pit(P.x, P.z)), w = 1 - Math.exp(-dt * 2.2); deep += ((room ? 1 : 0) - deep) * w; TITAN.skulls.see(P.x, P.z, under); const g = TITAN.group, s = room ? 1 : S.far; g.visible = room || !under; if (g.scale.x !== s) { g.scale.setScalar(s); if (room) g.position.set(TITAN.x, TITAN.y, TITAN.z); else g.position.set(...S.away); TITAN.lit(room); TITAN.near.visible = room; TITAN.far.visible = !room; if (lid) lid.visible = !room; if (shaft) shaft.visible = room; }
      if (deep > .002 || S.was) { S.was = deep > .002; U.uFogIn.value.set(lerp(.02, .085, deep), lerp(.03, .026, deep), lerp(.03, .011, deep)); U.uFar.value = lerp(U.uFar.value, Math.max(U.uFar.value, 88), deep); const W = [.98, .56, .27], A = [.15, .072, .042]; for (let i = 0; i < 3; i++) { LV.lampC[i] = lerp(lampC[i], W[i], deep); LV.ambIn[i] = lerp(amb[i], A[i], deep); } }
    }, far: 3.4, away: [8, 106, -200],
    step(dt, play) {
      const d = Math.hypot(P.x - V.bars[0], P.z - V.bars[1]), far = Math.min(Math.hypot(P.x - TX, P.z - TZ), open ? Math.hypot(P.x - PIT.x, P.z - PIT.z) : 1e9), under = C.inside() > .5;
      if (!ready && C.started()) { ready = true; if (C.all()) { if (C.met()) unbar(true); else C.toast('Far below, the singing has not stopped.'); } } // an old save: they have been open for a while
      if (gaze && held > 1) C.meet(); // nobody gets past the bars without having been seen once, and never while they are still looking
      if (!open && C.started() && C.all() && C.met() && (!gaze || held > 7.5)) { const hear = under && d < 34; unbar(!hear); C.toast(hear ? 'The iron is moving. The bars are open.' : 'Far below, iron is moving. The bars are open.'); if (!hear) snd.grind(.35); }
      if (out > 0) { out -= dt; if (out < 1.1 || d > 12) L.visible = false; } // the fires go out for a moment, and when they come back the table is empty
      if (open && rise < 1) { rise = Math.min(1, rise + dt / 4.5); gate.position.y = V.gate.rise * smooth(rise); }
      const seen = far < 46 && (under || !open); if (!open) L.visible = far < 46; CAN.visible = !!open && seen; if (!seen && !gaze) { F.forEach(f => { f.G.visible = false; if (f.go) { place(f); f.home = f.yaw = f.end; } }); snd.vigil(0, false); return; } T += dt * (1 - k * .96);
      const dx = TX - P.x, dz = TZ - P.z, l = Math.hypot(dx, dz) || 1, facing = (-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / l * Math.cos(P.pitch);
      // At the bars you can watch them for a while: they lift their arms. Then the one with the crescent stops and turns to you, and a moment later all the others, together.
      if (play && !open && !gaze && under && d < V.near && facing > .45 && Math.abs(P.y - V.bars[2]) < 5) { if (!hold) watch = 6 + Math.random() * 1.5; if ((hold += dt) > watch + 2.4) { gaze = true; snd.stare(); C.woke(); } } else if (!gaze) hold = Math.max(0, hold - dt * 1.5);
      const spied = !open && !gaze && hold > watch, lift = open || gaze ? 0 : Math.max(0, Math.sin(clamp((hold - .6) / 7.4) * 3.1416)) ** .7;
      if (gaze && d > V.far) { gaze = false; hold = 0; } k += ((gaze ? 1 : 0) - k) * (1 - Math.exp(-dt * (gaze ? 6 : 1.2)));
      if (play) snd.vigil((under ? clamp(1 - ((open ? Math.min(far, d) : d) - 2) / 40) ** 1.7 : clamp(1 - d / 60) ** 3 * .3) * (open ? .55 : 1), gaze || k > .3);
      // After a while they stop looking and go down on their knees.
      held = gaze ? held + dt : 0; { const w = held > 3.6 ? 1 : 0, v = dt * (w ? .75 : .45); down += clamp(w - down, -v, v); }
      const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), clock = C.clock(); let most = 0;
      F.forEach((f, i) => {
        const pd = Math.hypot(P.x - f.x, P.z - f.z), S = f.S, o = S.o;
        if (f.go) { // on the way to a new place
          if (f.kn < .05 && (f.wait -= dt) < 0) { const [x, z] = f.go[0], a = x - f.x, b = z - f.z, r = Math.hypot(a, b); f.spd += (1.15 - f.spd) * Math.min(1, dt * 3); if (r < .22) { f.go.shift(); if (!f.go.length) { f.go = null; f.home = f.end; f.x = f.to[0]; f.z = f.to[1]; } } else { const m = Math.min(r, f.spd * dt); f.x += a / r * m; f.z += b / r * m; f.home = Math.atan2(a, b); } }
        } else f.spd += (0 - f.spd) * Math.min(1, dt * 5);
        const at = open && !f.go, bowed = at && pd < (f.kn > .4 ? 6.4 : 4.4) ? 1 : 0, w1 = open ? bowed : down; f.kn = open ? f.kn + clamp(w1 - f.kn, -dt * .7, dt * .85) : down; most = Math.max(most, f.kn); const kn = smooth(f.kn); f.hold += ((at ? 1 : 0) - f.hold) * Math.min(1, dt * 1.6);
        const vis = f.G.visible = pd < 3 || pd < 60 && (-sy * (f.x - P.x) - cy * (f.z - P.z)) > -1.5; f.late0 = gaze ? (f.late0 ?? 0) + dt : 0; const st = open ? at && pd < 9.5 : f.first && spied || gaze && (f.first && f.stare || f.late0 > .06 + f.late * .22); if (st !== f.stare) { f.stare = st; S.face(st ? 1 : 0); }
        f.look += ((f.first && st && !open ? 1 : 0) - f.look) * (1 - Math.exp(-dt * 2.6)); const still = Math.max(k, f.look), t = T + f.ph, w = (T % 16) / 16, bow = (w > .72 ? Math.sin((w - .72) / .28 * 3.1416) : 0) * (1 - clamp(hold) * (open ? 0 : 1)), up = Math.max(lift, w > .36 && w < .68 ? Math.sin((w - .36) / .32 * 3.1416) : 0), q = open ? .4 * (1 - f.hold * .6) : 1 - still, tp = Math.atan2(P.x - f.x, P.z - f.z); let want = f.home;
        if (st) want = f.home + norm(tp - f.home) * (open ? f.priest ? 1 : .3 : f.first ? .85 : .55); f.yaw += norm(want - f.yaw) * (1 - Math.exp(-dt * (f.go ? 5 : st ? f.first && !gaze ? 1.5 : 2.4 : 1.3)));
        // the head goes first, and further: round to where you are, a little tilted
        const y0 = ground(f.x, f.z), hy = st ? clamp(norm(tp - f.yaw), -1.35, 1.35) : 0, hp = st ? clamp(-Math.atan2(P.y + 1.6 - (y0 + (1.6 - .44 * kn) * f.tall), Math.max(.6, pd)), -.5, .5) : f.go ? .12 : open ? .16 : .24 + bow * .22 - up * .7, r = 1 - Math.exp(-dt * (st ? f.first && !gaze ? 2.6 : 7 : 2)); f.hy += (hy - f.hy) * r; f.hp += (hp - f.hp) * r; f.y = y0 + 1.6 * f.tall; f.y1 = (f.y1 ?? y0) + (y0 - (f.y1 ?? y0)) * Math.min(1, dt * 9);
        f.G.position.set(f.x, f.y1, f.z); f.G.rotation.y = f.yaw; if (!vis) return; S.pose(dt, T + f.i * 1.7, { spd: f.spd });
        // Recorded movement: slowly the arms go up and wide, later a deep bow. While you watch at the bars, the arms go up in any case.
        const lay = (n, p, m) => { if (m > .002) S.shift(MOVES.put(o, n, p, { loop: false, mix: m }), m); }, edge = p => p <= 0 || p >= 1 ? 0 : smooth(clamp(p / .09)) * smooth(clamp((1 - p) / .12)), s16 = t % 16, near = clamp(hold / .6), calm = 1 - still, pl = (s16 - 3.2) / 7.6, ph = (hold - .5 - f.ph * .6) / 7.6, pb = (s16 - 11.4) / 4.2, up1 = f.i % 2 ? 'lift2' : 'lift1';
        let wl = 0; if (!open && !f.priest) { wl = Math.max(edge(ph), edge(pl) * (1 - near)) * calm; lay(up1, edge(ph) > 0 ? ph : pl, wl); lay('bow', pb, edge(pb) * (1 - near) * calm * (.72 + .28 * hash(f.i, 9, 4))); }
        if (f.priest) { f.pr += ((open ? (f.go ? 0 : lerp(.9, .15, kn)) : 1) - f.pr) * Math.min(1, dt * 1.5); lay('lift1', .47 + Math.sin(clock * .55) * .06, f.pr); }
        lay('kneel', f.kn, smooth(clamp(f.kn * 6)));
        if (!f.priest && f.hold > .02 && open) for (const s of [0, 1]) S.arm(s, -.62 - .1 * kn, -.31, 1, f.hold); // both hands close round the candle
        // The head: with the movement, a little lowered. But when they look at you, it is turned to you whatever the body does.
        f.hw += ((st ? 1 : 0) - f.hw) * r; if (!open) o.head.rotateX((.24 + .16 * calm) * (1 - wl) + .3 * kn); else o.head.rotateX(.34 + .1 * kn);
        if (f.hw > .002) { QA.setFromEuler(EU.set(f.hp, f.hy, (hash(f.i, 7, 9) - .5) * .34 * (open ? .6 : still), 'YXZ')); QB.copy(o.hip.quaternion).multiply(o.chest.quaternion).invert().multiply(QA); o.head.quaternion.slerp(QB, f.hw * (open ? .6 : 1)); }
        S.settle(); if (open && !f.priest) { S.between(S.tip); S.tip.y += .065; M4.makeTranslation(S.tip.x, S.tip.y, S.tip.z); const h = f.hold > .3 ? 1 : 0; M4.scale(new THREE.Vector3(h, h, h)); CAN.setMatrixAt(i, M4); const fl = .85 + .15 * Math.sin(clock * 9 + f.i * 2); S.light.value.set(S.tip.x, S.tip.y + .1, S.tip.z, h ? 1.7 * fl : .1); } else { M4.makeScale(0, 0, 0); CAN.setMatrixAt(i, M4); }
      }); if (open) { CAN.instanceMatrix.needsUpdate = true; down = most; }
      // you cannot walk through them
      if (open && play) for (const f of F) { const a = P.x - f.x, b = P.z - f.z, r = Math.hypot(a, b); if (r < .52 && r > .001 && Math.abs(P.y - f.y1) < 1.6) { const x = f.x + a / r * .52, z = f.z + b / r * .52; if (!C.blocked(x, z, P.y, 1)) { P.x = x; P.z = z; } } }
      const br = Math.sin(clock * 2.1); if (L.visible) { chest.scale.set(1, 1 + br * .035, 1 + br * .02); face.rotation.x = Math.sin(clock * .5) * .25 * (1 - k); } V.lights.forEach((q, i) => { q.g = q.g0 * (.88 + .12 * Math.sin(clock * (6 + i))) * (1 - k * .3) * (out > 0 ? clamp(Math.abs(out - 1.1) * 2.2 - .5) : 1); });
    } };
  return S;
}
