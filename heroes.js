// heroes.js: the two people you can be. You see them on each other when two play, and in mirrors.
const HEROES = [{ id: 'wren', name: 'Wren', text: 'Long braid, short coat, a satchel full of maps.' }, { id: 'rook', name: 'Rook', text: 'Hood, long cloak, and a lantern that never went out.' }];
if (!MAT.skin) MAT.skin = mat(TEX.white, { raw: 1, double: 1 });
// Kind 2 is nobody you can be: long pale dress, loose dark hair.
// Builds one hero, 1.75 m tall, facing +z. Returns the group and pose(), which moves the joints.
function makeHero(kind) {
  const sky = .55, SKIN = [.64, .45, .35], DARK = [.10, .085, .08], EYE = [.05, .04, .05], pale = kind === 2, wren = kind !== 1;
  const COAT = pale ? [.56, .57, .60] : wren ? [.40, .15, .10] : [.17, .23, .35], TRIM = pale ? [.50, .51, .55] : wren ? [.60, .44, .22] : [.44, .49, .54], LEG = pale ? [.50, .42, .37] : wren ? [.30, .29, .24] : [.15, .16, .20], BOOT = pale ? [.46, .38, .34] : wren ? [.26, .15, .09] : [.11, .10, .11], HAIR = pale ? [.09, .06, .05] : wren ? [.40, .15, .06] : [.10, .085, .08], SHIRT = wren ? [.52, .50, .43] : [.34, .33, .32];
  const part = (parent, at, fn) => { const g = new THREE.Group(), q = {}; fn(m => q[m] || (q[m] = new Batch())); for (const m in q) { const me = new THREE.Mesh(q[m].geo(), MAT[m]); me.frustumCulled = false; g.add(me); } g.position.set(...at); parent.add(g); return g; };
  const lump = (B, p, q, r0, r1, c, s = 7) => beam(B('skin'), p, q, r0, r1, s, { sky, tint: c });
  const ball = (B, c, r, col, cut) => { const N = 12, K = 8, at = (i, k) => { const a = i / N * 6.2832, e = (k / K - .5) * 3.1416, n = [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)]; return [[c[0] + n[0] * r[0], c[1] + n[1] * r[1], c[2] + n[2] * r[2]], unit([n[0] / r[0], n[1] / r[1], n[2] / r[2]])]; };
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) { if (cut && cut((i + .5) / N * 6.2832, (k + .5) / K)) continue; for (const T of [[[i, k], [i + 1, k], [i + 1, k + 1]], [[i, k], [i + 1, k + 1], [i, k + 1]]]) for (const [a, b] of T) { const [p, n] = at(a, b); B('skin').v(p, n, [.5, .5], col, sky); } } };
  const G = new THREE.Group(), hip = part(G, [0, .92, 0], B => { if (pale) { lump(B, [0, -.66, 0], [0, -.1, 0], .27, .2, COAT, 10); lump(B, [0, -.1, 0], [0, .14, 0], .2, .17, COAT, 10); return; } lump(B, [0, -.06, 0], [0, .12, 0], .155, .145, LEG, 8); lump(B, [0, .08, 0], [0, .13, 0], .16, .16, BOOT, 8); });
  const chest = part(hip, [0, .12, 0], B => {
    lump(B, [0, -.12, 0], [0, .12, .005], wren ? .185 : .2, .165, COAT, 9); lump(B, [0, .12, .005], [0, .36, 0], .165, .2, COAT, 9); lump(B, [0, .36, 0], [0, .47, 0], .2, .075, COAT, 9); lump(B, [0, .44, 0], [0, .54, .01], .052, .05, SKIN, 7);
    if (pale) { for (let i = 0; i < 6; i++) { const p = k => { const a = (k / 6 - .5) * 2.6; return [Math.sin(a) * .045, .33 - Math.cos(a) * .045, .185]; }; lump(B, p(i), p(i + 1), .009 + .004 * Math.min(i, 6 - i), .009 + .004 * Math.min(i + 1, 5 - i), [.95, .97, 1.1], 4); } } else if (wren) { lump(B, [0, .15, .135], [0, .4, .125], .055, .07, SHIRT, 5); lump(B, [-.17, .42, .06], [.2, -.08, .1], .02, .02, TRIM, 4); lump(B, [-.17, .42, -.08], [.2, -.08, -.1], .02, .02, TRIM, 4); lump(B, [.24, -.2, -.07], [.24, -.03, -.07], .1, .1, BOOT, 6); lump(B, [.24, -.03, -.07], [.24, 0, -.07], .11, .09, TRIM, 6); }
    else { lump(B, [0, .4, 0], [0, .5, .02], .19, .11, TRIM, 9); lump(B, [0, .4, .17], [0, .36, .19], .03, .02, [.95, .75, .3], 6); }
  });
  const head = part(chest, [0, .53, .015], B => {
    ball(B, [0, .13, 0], [.098, .13, .112], SKIN); lump(B, [0, .13, .1], [0, .105, .132], .014, .02, SKIN, 5);
    for (const s of [-1, 1]) { ball(B, [s * .038, .148, .097], [.015, .011, .012], [.72, .71, .68]); ball(B, [s * .038, .148, .105], [.008, .01, .007], EYE); lump(B, [s * .02, .177, .104], [s * .06, .18, .09], .006, .005, HAIR, 4); }
    lump(B, [-.024, .072, .1], [.024, .072, .1], .006, .006, [.56, .26, .23], 4);
    if (wren) { ball(B, [0, .15, -.014], [.114, .138, .122], HAIR, (a, k) => Math.cos(a) > .42 && k < .74); lump(B, [0, .16, -.11], [0, .1, -.16], .06, .05, HAIR, 7); }
    else { ball(B, [0, .14, -.02], [.142, .172, .16], COAT, (a, k) => Math.cos(a) > .45 && k < .82); lump(B, [0, .28, -.05], [0, .2, -.23], .08, .03, COAT, 7); ball(B, [0, .15, -.014], [.108, .134, .115], HAIR, (a, k) => Math.cos(a) > .3 && k < .8); }
  });
  const braid = wren ? part(head, [0, .1, -.16], B => { for (let i = 0; i < 5; i++) lump(B, [0, -i * .085, 0], [0, -i * .085 - .085, 0], .042 - i * .004, .03 - i * .003, HAIR, 6); lump(B, [0, -.425, 0], [0, -.45, 0], .024, .024, TRIM, 6); lump(B, [0, -.45, 0], [0, -.53, 0], .026, .006, HAIR, 6); }) : null;
  // The cloak hangs from the shoulders in a front and a back half, so it can swing.
  const cape = wren ? null : part(chest, [0, .4, 0], B => { const n = 7; for (let i = 0; i < n; i++) { const p = (k, r, y) => { const a = 1.75 + k / n * 2.78 + Math.PI * 0, c = a; return [Math.sin(c) * r, y, Math.cos(c) * r * .82]; }; for (const [r0, y0, r1, y1] of [[.2, .04, .27, -.4], [.27, -.4, .36, -1.02]]) for (const s of [1, -1]) { const A = [p(i, r0, y0), p(i + 1, r0, y0), p(i + 1, r1, y1), p(i, r1, y1)]; if (s < 0) A.reverse(); quad(B('skin'), A[0], A[1], A[2], A[3], [[0, 0], [1, 0], [1, 1], [0, 1]], { sky, tint: COAT.map(v => v * (i % 2 ? .82 : 1.05) * (s < 0 ? .7 : 1)) }); } } });
  const arms = [-1, 1].map(s => { const up = part(chest, [s * .215, .36, 0], B => { ball(B, [0, 0, 0], [.072, .07, .072], COAT); lump(B, [0, 0, 0], [s * .025, -.27, 0], .062, .052, COAT); }); const low = part(up, [s * .025, -.27, 0], B => { lump(B, [0, 0, 0], [0, -.17, .015], .054, .05, COAT); lump(B, [0, -.17, .015], [0, -.21, .02], .054, .052, TRIM); lump(B, [0, -.21, .02], [0, -.32, .03], .034, .03, SKIN, 6); }); return { up, low }; });
  const lampG = part(arms[0].low, [0, -.34, .04], B => { beam(B('rock'), [0, -.04, 0], [0, -.06, 0], .02, .055, 6, { sky, k: 1.2 }); beam(B('glow'), [0, -.07, 0], [0, -.18, 0], .042, .042, 6, { sky, tint: [1.4, .85, .35] }); beam(B('rock'), [0, -.18, 0], [0, -.2, 0], .055, .055, 6, { sky, k: 1.2 }); });
  const legs = [-1, 1].map(s => { const up = part(hip, [s * .085, -.03, 0], B => lump(B, [0, 0, 0], [0, -.42, 0], .092, .064, LEG)); const low = part(up, [0, -.42, 0], B => { lump(B, [0, .02, 0], [0, -.14, 0], .064, .06, wren ? LEG : LEG); lump(B, [0, -.12, 0], [0, -.4, 0], .07, .055, BOOT); lump(B, [0, -.44, -.045], [0, -.43, .13], .052, .042, BOOT, 6); }); return { up, low }; });
  const S = { G, kind, arms, lamp: lampG, hand: new THREE.Vector3(), walk: 0, k: 0, air: 0, fly: 0,
    // spd in metres a second; pitch where they look; lamp lit or not
    pose(dt, T, { spd = 0, air = false, fly = false, pitch = 0, lamp = false, point = 0 }) {
      const e = 1 - Math.exp(-dt * 9), t = Math.sin, m = Math.min(1, spd / 3), run = clamp((spd - 3.4) / 2.2); S.k += ((fly || air ? 0 : m) - S.k) * e; S.fly += ((fly ? 1 : 0) - S.fly) * e; S.air += ((air && !fly ? 1 : 0) - S.air) * e; S.walk += spd * dt * (2.35 - run * .35); const w = S.walk, k = S.k, a = (.52 + run * .35) * k, br = t(T * 1.9);
      hip.position.y = .92 - Math.abs(t(w)) * -.03 * k - run * k * .03; hip.rotation.x = S.fly * 1.05 + run * k * .14; hip.rotation.y = t(w) * .08 * k; chest.rotation.y = -t(w) * .16 * k; chest.rotation.x = .02 + br * .012 + k * .04; chest.scale.y = 1 + br * .006;
      head.rotation.x = clamp(-pitch * .7, -.6, .6) - S.fly * .75; head.rotation.y = k < .1 ? t(T * .43) * .12 : 0;
      legs.forEach((l, i) => { const s = i ? 1 : -1, q = t(w) * s; l.up.rotation.x = -q * a + S.air * (i ? -.75 : .15) + S.fly * (.12 + t(T * 2.3 + i * 2) * .1); l.low.rotation.x = Math.max(0, Math.cos(w) * s) * a * 1.35 + .05 * k + S.air * .8 + S.fly * .22; });
      arms.forEach((r, i) => { const s = i ? 1 : -1, q = t(w) * s, hold = lamp && !i ? 1 : 0; r.up.rotation.x = lerp(q * a * .9 - S.air * .5 - S.fly * (i ? 2.7 : 2.2), -.75 + br * .02, hold * (1 - S.fly)); r.up.rotation.z = s * (.09 + S.air * .55 + S.fly * .18 + br * .01); r.low.rotation.x = lerp(-(.16 + run * k * 1.1 + S.air * .3), -.55, hold * (1 - S.fly)); if (i && point > 0) { r.up.rotation.x = lerp(r.up.rotation.x, -1.5 - pitch, clamp(point * 3)); r.low.rotation.x *= 1 - clamp(point * 3); } });
      if (braid) { braid.rotation.x = -head.rotation.x * .8 + .05 - S.k * .25 - run * k * .4 - S.fly * .9 + S.air * .5; braid.rotation.z = t(w) * .16 * k + t(T * 1.3) * .03; } if (cape) { cape.rotation.x = k * .1 + run * k * .34 + S.air * .4 + S.fly * .22 + t(T * 1.7) * .02 + t(w * 2) * .03 * k; }
      lampG.visible = lamp; lampG.rotation.x = -(arms[0].up.rotation.x + arms[0].low.rotation.x + hip.rotation.x); G.updateMatrixWorld(true); S.hand.setFromMatrixPosition(lampG.matrixWorld);
    } };
  return S;
}
// A small portrait for the menu, painted with the game's own renderer.
function heroPicture(renderer, kind, W, H) {
  const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, .1, 20), h = makeHero(kind); sc.background = new THREE.Color(.05, .075, .07); h.pose(1, .6, { lamp: true }); h.G.rotation.y = kind ? .45 : -.45; sc.add(h.G); cam.position.set(0, 1.42, 3); cam.lookAt(0, 1.16, 0); return { rt, sc, cam, W, H };
}
