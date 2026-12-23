// own-shadow.js: the player's own sharp shadow, thrown by one light behind them. Needs core.js and heroes2.js.
// The hero's body is drawn from the place of the light into a picture that always fits the body, so the edge stays sharp
// however long the shadow gets. Stone that wants to receive it reads that picture (see giant-face.js).
// mark: 0 to 7, how far the evening has gone; higher marks add up.
function makeOwnShadow(kind = 0) {
  const hero = makeHero(kind), J = HERO_DATA[kind ? 'rook' : 'wren'].J, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, .5, 80), white = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const rt = new THREE.WebGLRenderTarget(1024, 1024, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); hero.shade(0xffffff); sc.add(hero.G);
  const part = (fn, parent) => { const b = new Batch(); fn(b); const m = new THREE.Mesh(b.geo(), white); m.frustumCulled = false; parent.add(m); return m; };
  // fingers: they hang from the hands and grow downwards
  const hands = ['R', 'L'].map((s, i) => { const G = new THREE.Group(), e = i ? 1 : -1, l = J['lo' + s]; G.position.set(e * Math.abs(J.hand[0]) - l[0], J.hand[1] - l[1] + .05, J.hand[2] - l[2] - .02); hero.o['lo' + s].add(G);
    G.userData.f = [-1.4, -.5, .5, 1.4].map(k => { const f = new THREE.Group(); f.position.set(e * .012 + k * .021, 0, k * .014); f.rotation.z = k * .085 + e * .10; f.rotation.x = -k * .06; part(b => { beam(b, [0, 0, 0], [0, -.09, 0], .017, .015, 5); beam(b, [0, -.088, 0], [.004 * k, -.17, .012], .0175, .012, 5); beam(b, [.004 * k, -.168, .012], [.002 * k, -.25, .004], .013, .002, 5); }, f); G.add(f); return f; }); return G; });
  // six pieces a side, each one appears by itself
  hero.o.head.scale.set(1.32, 1.36, 1.32); // on the floor the head is seen very flat, a little larger it reads as a head
  const crown = new THREE.Group(); hero.o.head.add(crown); const top = (kind ? 1.80 : 1.70) - J.head[1] - .05;
  const horn = [-1, 1].map(s => { const G = new THREE.Group(), P = (x, y, z) => [s * x, y, z]; G.position.set(s * .06, top, 0); part(b => { beam(b, P(0, -.04, 0), P(.05, .10, 0), .022, .019, 6); }, G); const full = part(b => { for (const [p, q, a, c] of [[P(.05, .10, 0), P(.20, .22, -.03), .019, .017], [P(.20, .22, -.03), P(.33, .40, -.02), .017, .014], [P(.33, .40, -.02), P(.34, .64, .04), .014, .003], [P(.09, .13, 0), P(.10, .32, .08), .013, .002], [P(.21, .23, -.03), P(.19, .47, .03), .013, .002], [P(.30, .35, -.02), P(.47, .50, 0), .012, .002]]) beam(b, p, q, a, c, 6); }, G); G.userData.full = full; crown.add(G); return G; });
  const S = { hero, rt, cam, mark: 0, late: 0, sink: .3, body: null, head: 0, was: 0, u: { uSelf: { value: rt.texture }, uSelfM: { value: new THREE.Matrix4() }, uSelfD: { value: 0 } } }, c = new THREE.Vector3(), dir = new THREE.Vector3();
  // at: feet. yaw: where the player looks. light: [x, y, z]. on: 0 to 1, how much of the light burns. lamp: the lantern is on. air: off the ground.
  // The body stands a little deep in the floor (and is that much longer), so the shadow begins at the ankles, right under you, and no feet are seen.
  // It is mirrored, because your lantern is in your left hand.
  S.step = (dt, T, at, yaw, pitch, spd, light, on, lamp = false, air = false, fly = false) => {
    const m = S.mark, step = v => clamp(m - v + 1), ease = r => 1 - Math.exp(-dt * r); if (S.body === null || Math.abs(S.was - yaw) > 2) { S.body = yaw; S.head = 0; } S.was = yaw;
    S.late += (spd - S.late) * (m >= 3 ? ease(spd > S.late ? 9 : m >= 4 ? 2.1 : 5) : 1); if (S.late < .12) S.late = 0;
    const turn = yaw - S.body; S.body += turn * (m >= 5 ? ease(2.6) : 1); S.head += ((m >= 5 ? clamp(turn * 2.4, -1.35, 1.35) : 0) - S.head) * ease(14);
    S.sink += ((air || fly ? 0 : .3) - S.sink) * ease(12); hero.G.position.set(at[0], at[1] - S.sink, at[2]); hero.G.rotation.y = S.body + Math.PI; const tall = lerp(1, 1.24, step(5)); hero.G.scale.set(-1, tall + S.sink / 1.7, 1);
    hero.pose(dt, T, { spd: S.late, pitch: pitch * .5, foot: true, side: true, lamp, air, fly }); if (S.head) { hero.o.head.rotateY(-S.head); hero.sync(); }
    const len = step(1) * .25 + step(2) * .35 + step(5) * .1; hands.forEach((h, n) => { h.visible = m > 0 && !(lamp && !n); h.userData.f.forEach((f, i) => f.scale.set(1, .5 + len * (i % 3 ? 1.12 : 1), 1)); });
    crown.visible = m >= 6; horn.forEach(h => { h.userData.full.visible = m >= 7; });
    const H = (kind ? 1.8 : 1.7) * tall + (m >= 7 ? .95 : m >= 6 ? .25 : .12); c.set(at[0], at[1] + H * .5, at[2]); cam.position.set(...light); cam.lookAt(c); const d = cam.position.distanceTo(c); cam.fov = 2 * Math.atan((H * .5 + .22) / Math.max(1.2, d - .3)) * 57.2958; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); S.u.uSelfM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); c.set(...at).sub(cam.position); S.u.uSelfD.value = on > .01 ? c.dot(cam.getWorldDirection(dir)) - .1 : 0; // stone nearer to the light than your feet stays bright
  };
  S.draw = renderer => { if (!S.u.uSelfD.value) return; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); };
  return S;
}
