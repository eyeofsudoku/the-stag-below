// creatures.js: the companion, the goblins it burns, and the acid rain it shields you from. Nothing here can hurt you yet.
function makeCreatures(C) {
  const { P, scene, snd, LX, blocked, floorAt } = C, FIGHT = LV.fight, sky = .45, SKIN = [.19, .15, .34], EAR = [.62, .22, .36], EYE = [1, .72, .16], GOB = [.27, .42, .25], CLOTH = [.42, .14, .18], BONE = [.86, .80, .66];
  // Builds a jointed body. Each part has its own pivot, so it can be turned.
  const part = (parent, at, fn) => { const g = new THREE.Group(), q = {}; fn(m => q[m] || (q[m] = new Batch())); for (const m in q) { const me = new THREE.Mesh(q[m].geo(), MAT[m]); me.frustumCulled = false; g.add(me); } g.position.set(...at); parent.add(g); return g; };
  const lump = (B, p, q, r0, r1, c, s = 7) => beam(B('skin'), p, q, r0, r1, s, { sky, tint: c }), dot = (B, p, r, c) => beam(B('glow'), [p[0], p[1], p[2] - r * .5], [p[0], p[1], p[2] + r * .5], r, r * .7, 6, { sky, tint: c });
  const flap = (B, a, b, c, col) => tri(B('skin'), [a, b, c], [[0, 0], [1, 0], [0, 1]], { sky, tint: col, n: [0, .5, .8] });

  // A smooth ball, squashed as you like: the soft shapes of the gremlin.
  const ball = (B, c, r, col, m = 'skin') => { const N = 12, K = 8, at = (i, k) => { const a = i / N * 6.2832, e = (k / K - .5) * 3.1416, n = [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)]; return [[c[0] + n[0] * r[0], c[1] + n[1] * r[1], c[2] + n[2] * r[2]], unit([n[0] / r[0], n[1] / r[1], n[2] / r[2]])]; };
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) for (const T of [[[i, k], [i + 1, k], [i + 1, k + 1]], [[i, k], [i + 1, k + 1], [i, k + 1]]]) for (const [a, b] of T) { const [p, n] = at(a, b); B(m).v(p, n, [.5, .5], col, sky); } };
  // The gremlin: a round dark head that is mostly eyes, two big ears, a very small body, two fangs. It faces +z and stands about 55 cm tall.
  function gremlin() {
    const G = new THREE.Group(), body = part(G, [0, .13, 0], B => { ball(B, [0, .06, 0], [.095, .11, .09], SKIN); });
    const head = part(body, [0, .17, .01], B => { ball(B, [0, .1, 0], [.165, .135, .15], SKIN); for (const s of [-1, 1]) beam(B('skin'), [s * .032, .035, .143], [s * .032, .003, .148], .011, .002, 4, { sky, tint: BONE }); });
    const eyes = part(head, [0, .11, 0], B => { for (const s of [-1, 1]) { ball(B, [s * .072, 0, .112], [.056, .062, .045], EYE, 'glow'); ball(B, [s * .068, 0, .149], [.011, .045, .012], [.03, .01, .04]); } });
    const ears = [-1, 1].map(s => part(head, [s * .115, .15, -.01], B => { flap(B, [-s * .02, -.06, 0], [-s * .03, .07, 0], [s * .27, .15, -.04], SKIN); flap(B, [s * .012, -.03, .01], [s * .004, .05, .01], [s * .2, .12, -.022], EAR); }));
    const arms = [-1, 1].map(s => part(body, [s * .085, .1, .02], B => lump(B, [0, 0, 0], [s * .035, -.1, .03], .024, .028, SKIN, 6)));
    const legs = [-1, 1].map(s => part(G, [s * .052, .09, 0], B => { lump(B, [0, .02, 0], [0, -.06, 0], .036, .03, SKIN, 6); ball(B, [0, -.065, .025], [.036, .025, .055], SKIN); }));
    const tail = part(body, [0, 0, -.07], B => { lump(B, [0, 0, 0], [0, .03, -.13], .022, .014, SKIN, 5); lump(B, [0, .03, -.13], [0, .15, -.19], .014, .009, SKIN, 5); ball(B, [0, .17, -.19], [.03, .04, .03], [1, .5, .12], 'glow'); });
    scene.add(G); G.visible = false; return { G, body, head, eyes, ears, arms, legs, tail };
  }
  function goblin() {
    const G = new THREE.Group(), body = part(G, [0, .5, 0], B => { lump(B, [0, -.1, 0], [0, .2, .03], .17, .24, GOB); lump(B, [0, .2, .03], [0, .42, .1], .24, .12, GOB); lump(B, [0, -.22, 0], [0, .0, 0], .22, .19, CLOTH); });
    const head = part(body, [0, .46, .14], B => { lump(B, [0, -.08, 0], [0, .08, 0], .13, .17, GOB); lump(B, [0, .08, 0], [0, .17, -.02], .17, .07, GOB); lump(B, [0, 0, .12], [0, -.05, .3], .05, .015, GOB, 5); for (const s of [-1, 1]) { dot(B, [s * .075, .05, .15], .055, [1, .16, .06]); flap(B, [s * .13, -.02, 0], [s * .13, .09, 0], [s * .42, .13, -.06], GOB); lump(B, [s * .05, -.09, .13], [s * .05, -.03, .15], .014, .004, BONE, 4); } });
    const arms = [-1, 1].map(s => part(body, [s * .22, .26, .06], B => { lump(B, [0, 0, 0], [s * .08, -.2, .12], .055, .045, GOB, 5); lump(B, [s * .08, -.2, .12], [s * .04, -.3, .28], .045, .06, GOB, 5); if (s > 0) { beam(B('bark'), [.05, -.5, .1], [.03, .3, .5], .025, .025, 4, { sky }); lump(B, [.03, .3, .5], [.02, .5, .6], .06, .005, BONE, 4); } }));
    const legs = [-1, 1].map(s => part(G, [s * .12, .36, 0], B => { lump(B, [0, .04, 0], [s * .02, -.3, .02], .08, .05, GOB, 5); lump(B, [s * .02, -.33, -.04], [s * .02, -.33, .16], .05, .04, GOB, 5); }));
    scene.add(G); G.visible = false; return { G, body, head, arms, legs, on: false };
  }
  const pet = gremlin(), pal = gremlin(), pets = { met: !LV.cry, x: LV.cry ? LV.cry[0] - 2.4 : P.x - 1, z: LV.cry ? LV.cry[1] : P.z - 1.5, y: 0, vy: 0, yaw: 1.57, hop: 0, spd: 0, look: 0, busy: 0, mood: 0, say: 3 }; pets.y = LV.cry ? floorAt(pets.x, pets.z, -5) : groundH(pets.x, pets.z); pets.home = [pets.x, pets.y, pets.z];
  const gobs = [0, 1, 2, 3, 4].map(goblin), crumbs = []; let T = 0, cryT = 1, raidT = 45, stormT = 26, storm = 0, stormOn = 0, stage = { rain: 0, raid: 0 }, freed = false, dome = 0, meetT = 0;

  // When two play: the other one's gremlin, and the goblins that hunt the other one. They live in the other browser, and are only shown here.
  const far = [], palAt = { x: 0, y: 0, z: 0, yaw: 0, hop: 0, on: false }, domeP = { v: 0 };
  function mateStep(dt, m) {
    const e = 1 - Math.exp(-dt * 11), turn = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * e, cell = LV.cry && !(m && m.pet && m.pet[4]) && burntCell(), on = !!m && !!(cell || m.pet && m.pet[4]); pal.G.visible = on; domeP.m.visible = !!m && m.dome > .02 && dome > .02; if (domeP.m.visible) domeP.m.position.set(m.x, m.y + .4, m.z);
    if (on) { const q = cell ? [LV.cry[0] - 2.4, pets.home[1], LV.cry[1] + 1.1, 1.57] : m.pet, d = Math.hypot(q[0] - palAt.x, q[2] - palAt.z); if (!palAt.on || d > 9) Object.assign(palAt, { x: q[0], y: q[1], z: q[2], yaw: q[3] }); const v = d * e / Math.max(dt, .001); palAt.x += (q[0] - palAt.x) * e; palAt.y += (q[1] - palAt.y) * e; palAt.z += (q[2] - palAt.z) * e; palAt.yaw = turn(palAt.yaw, q[3]); const mv = v > .5; palAt.hop += dt * (mv ? 5 + v * 1.6 : 0); const h = mv && !m.fly ? Math.abs(Math.sin(palAt.hop)) : 0;
      pal.G.position.set(palAt.x, palAt.y + h * .16, palAt.z); pal.G.rotation.y = palAt.yaw; pal.body.rotation.x = mv ? .28 : .04; pal.head.rotation.z = mv ? 0 : .2 * Math.sin(T * .5 + 2); pal.eyes.scale.y = (T * .29) % 1 > .965 ? .1 : 1; pal.ears.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (m.fly ? Math.sin(T * 26) * .7 : mv ? -.25 + h * .5 : .04); }); pal.legs.forEach((a, i) => { a.rotation.x = mv ? Math.sin(palAt.hop + i * .6) * .9 : 0; }); pal.arms.forEach((a, i) => { a.rotation.x = m.dome > .1 ? -2.6 : mv ? Math.sin(palAt.hop + i * 3.14) * .7 : -.15; }); pal.tail.rotation.y = Math.sin(T * 2.6) * .5; } palAt.on = on;
    const L = m ? m.gobs : []; while (far.length < Math.min(5, L.length)) { const g = goblin(); far.push(Object.assign(g, { far: true, id: far.length, hp: 1, aimed: 0, big: 1, flash: 0, dying: 0, w: 0 })); }
    far.forEach((g, i) => { const q = L.find(a => a[0] === i), p = g.G.position; if (g.dying > 0) { g.dying -= dt; g.G.scale.set(1 + (.7 - g.dying) * .4, Math.max(.02, g.dying / .7), 1 + (.7 - g.dying) * .4); g.G.visible = g.dying > 0; if (!q) g.on = false; return; }
      if (!q) { if (g.on) { g.on = false; g.aimed = 0; g.dying = .7; snd.sizzle(); burst(p.x, p.y + .6, p.z, 12, 3, true, .5); } else g.G.visible = false; return; }
      if (!g.on) { g.on = true; g.aimed = 0; p.set(q[1], q[2], q[3]); } const d = Math.hypot(q[1] - p.x, q[3] - p.z); if (d > 6) p.set(q[1], q[2], q[3]); p.x += (q[1] - p.x) * e; p.y += (q[2] - p.y) * e; p.z += (q[3] - p.z) * e; g.hp = q[5]; g.big = q[6]; g.G.visible = true; if (g.flash > 0) g.flash -= dt; g.G.scale.set(q[6], q[6] * (g.flash > 0 ? .86 + .14 * Math.cos(g.flash * 40) : 1), q[6]); g.G.rotation.y = turn(g.G.rotation.y, q[4]); g.w += dt * (d > .02 ? 11 : 2); const w = g.w; g.legs[0].rotation.x = Math.sin(w) * .8; g.legs[1].rotation.x = -Math.sin(w) * .8; g.arms[0].rotation.x = -.5 + Math.sin(w) * .4; g.body.position.y = .5 + Math.abs(Math.sin(w)) * .07; });
  }

  /* ---------- the protection sphere ---------- */
  const hits = Array.from({ length: 6 }, () => new THREE.Vector4(0, 1, 0, -9)), domeU = { t: { value: 0 }, k: { value: 0 }, air: { value: 0 }, h: { value: hits } };
  const domeM = new THREE.Mesh(new THREE.IcosahedronGeometry(2.7, 4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: domeU,
    vertexShader: 'varying vec3 n,v;void main(){n=normalize(position);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec3 n,v;uniform float t,k,air;uniform vec4 h[6];
    float hex(vec2 p){p=abs(p);return max(dot(p,normalize(vec2(1.,1.732))),p.x);}
    void main(){if(n.y<-.35||n.y>k*2.4-1.2)discard;vec2 q=vec2(atan(n.z,n.x)*3.82,n.y*5.2);vec2 r=vec2(1.,1.732),a=mod(q,r)-r*.5,b=mod(q-r*.5,r)-r*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;float e=smoothstep(.40,.5,hex(g));
    float w=0.;for(int i=0;i<6;i++){float d=distance(n,h[i].xyz),s=t-h[i].w;w+=smoothstep(.09,0.,abs(d-s*1.1))*max(0.,1.-s*1.5);}
    vec3 c=mix(vec3(.45,.12,.9),vec3(1.,.42,.12),.5+.5*sin(n.y*4.+t*1.3+n.x*2.));float edge=smoothstep(.12,.0,abs(n.y-(k*2.4-1.2)));
    float rim=smoothstep(.95,.64,-normalize(v).z);
    gl_FragColor=vec4(c*(e*(.11+.05*sin(t*2.+q.x))+.006+w*.45+edge*.5)*mix(.12,1.,rim)*(1.-.6*air),1.);}` })); domeM.visible = false; domeM.renderOrder = 9; scene.add(domeM); domeP.m = new THREE.Mesh(domeM.geometry, domeM.material); domeP.m.visible = false; domeP.m.renderOrder = 9; scene.add(domeP.m);
  const domeLight = { x: 0, y: -99, z: 0, r: 8, c: [.9, .45, 1.2], g: 0 }, globLight = { x: 0, y: -99, z: 0, r: 9, c: [1.5, .6, .15], g: 0 }, petLight = { x: 0, y: -99, z: 0, r: 4.5, c: [1.1, .55, .2], g: .5 }; LX.push(domeLight, globLight, petLight);
  /* ---------- acid rain ---------- */
  const RN = 420, rp = new Float32Array(RN * 6), rainG = new THREE.BufferGeometry(); rainG.setAttribute('position', new THREE.BufferAttribute(rp, 3)); const drops = Array.from({ length: RN }, () => [0, -99, 0, 0]);
  const rainM = new THREE.LineBasicMaterial({ color: 0x9fd84a, transparent: true, opacity: .5, depthWrite: false }), rain = new THREE.LineSegments(rainG, rainM); rain.frustumCulled = false; rain.visible = false; rain.renderOrder = 6; scene.add(rain);
  const drop = (d, first) => { const a = Math.random() * 6.28, r = 1 + Math.random() ** .6 * 17; d[0] = P.x + Math.cos(a) * r; d[2] = P.z + Math.sin(a) * r; d[1] = P.y + (first ? Math.random() * 13 : 9 + Math.random() * 4); d[3] = floorAt(d[0], d[2], P.y + 9); if (d[3] > P.y + 12) d[1] = -99; };
  let nHit = 0;
  function rainStep(dt) {
    const v = storm * (1 - C.inside()); rain.visible = v > .03; rainM.opacity = (C.flying() ? .32 : .5) * v; snd.beds(v, LV.lava ? LV.lava(P) : 0); if (!rain.visible) return;
    drops.forEach((d, i) => { d[1] -= 17 * dt; const dx = d[0] - P.x, dy = d[1] - P.y - .4, dz = d[2] - P.z, l = Math.hypot(dx, dy, dz), on = dome > .7 && l < 2.75;
      if (on && dy > -.5 && i % 3 === 0) { hits[nHit = (nHit + 1) % 6].set(dx / l, dy / l, dz / l, domeU.t.value); } if (d[1] < d[3] || on || Math.hypot(dx, dz) > 20) drop(d, d[1] < -50);
      const j = i * 6; rp[j] = d[0]; rp[j + 1] = d[1]; rp[j + 2] = d[2]; rp[j + 3] = d[0] + .05; rp[j + 4] = d[1] + .62; rp[j + 5] = d[2]; }); rainG.attributes.position.needsUpdate = true;
  }
  /* ---------- lava, embers and smoke ---------- */
  const fireM = C.puffMat(0xff8a2a, 1, 1), smokeM = C.puffMat(0x8a3fd0, .8, 1), bits = Array.from({ length: 60 }, () => { const s = new THREE.Sprite(fireM); s.visible = false; s.renderOrder = 7; scene.add(s); return { s, t: 0, v: [0, 0, 0] }; }); let bitN = 0;
  const burst = (x, y, z, n, sp, smoke, size = .4) => { for (let i = 0; i < n; i++) { const b = bits[bitN = (bitN + 1) % bits.length], a = Math.random() * 6.28, u = Math.random(); b.s.material = smoke && i % 2 ? smokeM : fireM; b.s.position.set(x, y, z); b.v = [Math.cos(a) * sp * u, sp * (.4 + Math.random() * .9), Math.sin(a) * sp * u]; b.t = b.T = .5 + Math.random() * .6; b.k = size * (.5 + Math.random()); b.g = smoke && i % 2 ? -1 : 5; b.s.visible = true; } };
  const globs = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.15, 0), new THREE.MeshBasicMaterial({ color: 0xffb040 })), h = new THREE.Sprite(fireM); h.scale.set(1.1, 1.1, 1); m.add(h); m.visible = false; scene.add(m); return { m, t: -1 }; });
  const mouth = () => [pet.G.position.x + Math.sin(pets.yaw) * .2, pet.G.position.y + .36, pet.G.position.z + Math.cos(pets.yaw) * .2];
  function spit(g) { const b = globs.find(q => q.t < 0); if (!b) return; b.a = mouth(); b.g = g; b.t = 0; b.m.visible = true; g.marked = true; pets.busy = FIGHT ? 1.5 : .9; pets.yaw = Math.atan2(g.G.position.x - pet.G.position.x, g.G.position.z - pet.G.position.z); snd.spit(); burst(...b.a, 5, 1.4, false, .25); }
  function kill(g) { if (!g.on) return; const q = g.G.position; g.on = false; g.dying = .7; snd.sizzle(); snd.shriek(); burst(q.x, q.y + .6, q.z, 16, 3, true, .5); }
  // From level 3 on they run after you, round corners if they can, and strike when they reach you.
  function chase(g, q, d, dt) {
    const v = g.sp * dt, a = Math.atan2(P.x - q.x, P.z - q.z); if (g.push > 0) { g.push -= dt; const x = q.x - Math.sin(a) * dt * 5, z = q.z - Math.cos(a) * dt * 5; if (!blocked(x, z, q.y, 1) && Math.abs(floorAt(x, z, q.y) - q.y) < .5) { q.x = x; q.z = z; } return; }
    if (d < 1.25) { g.near += dt; if (g.near > .55) { g.near = -1.4; C.struck(q); } return; } let ok = false;
    for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const w = a + o * (g.side || 1), x = q.x + Math.sin(w) * .45, z = q.z + Math.cos(w) * .45; if (blocked(x, z, q.y, 1) || LV.fence && LV.fence(q.x, q.z, x, z)) continue; const f = floorAt(x, z, q.y); if (Math.abs(f - q.y) > .55 || f < -20) continue; q.x += Math.sin(w) * v; q.z += Math.cos(w) * v; q.y += (floorAt(q.x, q.z, q.y) - q.y) * Math.min(1, dt * 10); ok = true; if (o) g.side = Math.sign(o) * (g.side || 1); break; }
    g.lost = ok && d < 24 ? 0 : g.lost + dt; if (g.lost > 5) { g.on = false; g.G.visible = false; burst(q.x, q.y + .5, q.z, 6, 1.4, true, .6); } // lost you: gone in a puff
  }
  function globStep(dt) {
    let lead = null; for (const b of globs) { if (b.t < 0) continue; b.t += dt / .55; const q = b.g.G.position, k = Math.min(1, b.t); b.m.position.set(lerp(b.a[0], q.x, k), lerp(b.a[1], q.y + .6, k) + Math.sin(k * 3.14) * 1.1, lerp(b.a[2], q.z, k)); b.m.rotation.x += dt * 9; lead = b.m.position; if (Math.random() < .5) burst(lead.x, lead.y, lead.z, 1, .5, false, .22);
      if (b.t >= 1) { b.t = -1; b.m.visible = false; kill(b.g); } }
    if (lead) Object.assign(globLight, lead); globLight.y = lead ? lead.y : -99; globLight.g = lead ? 1.2 : 0;
    for (const b of bits) if (b.s.visible) { b.t -= dt; if (b.t <= 0) { b.s.visible = false; continue; } b.v[1] -= b.g * dt; b.s.position.x += b.v[0] * dt; b.s.position.y += b.v[1] * dt; b.s.position.z += b.v[2] * dt; const k = b.k * (b.t / b.T); b.s.scale.set(k, k, 1); }
  }
  /* ---------- goblins ---------- */
  // Looks for a clear straight run towards you, so they never walk through a wall.
  function runway(min, max) {
    for (let t = 0; t < 26; t++) { const a = t < 14 ? Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw)) + (Math.random() - .5) * 1.8 : Math.random() * 6.28, L = []; let x = P.x, z = P.z, y = floorAt(x, z, P.y); for (let d = .5; d <= max; d += .5) { const a1 = P.x + Math.sin(a) * d, b1 = P.z + Math.cos(a) * d; if (blocked(a1, b1, y, 1) || LV.fence && LV.fence(x, z, a1, b1)) break; const f = floorAt(a1, b1, y); if (Math.abs(f - y) > .55 || f < -20) break; x = a1; z = b1; y = f; L.push([x, y, z]); } if (L.length * .5 >= min) return L; } return null;
  }
  function raid(n) {
    let c = 0; for (const g of gobs) { if (c >= n || g.on || g.dying > 0) continue; const L = runway(8, 15); if (!L) continue; const big = FIGHT && stage.raid > 3 && c === 0; g.on = true; g.marked = false; g.big = big ? 1.35 : FIGHT ? .92 : 1; g.hp = big ? 3 : FIGHT && stage.raid > 1 && c % 2 ? 2 : 1; g.flash = 0; g.aimed = 0; g.push = 0; g.near = 0; g.lost = 0; g.L = L; g.i = L.length - 1; g.wait = c * .7 + Math.random() * .4; g.G.position.set(...L[g.i]); g.G.scale.setScalar(.01); g.G.visible = true; g.sp = big ? 1.5 : FIGHT ? 1.7 + Math.min(.7, stage.raid * .12) + Math.random() * .4 : 1.9 + Math.random() * .7; c++; burst(L[g.i][0], L[g.i][1] + .4, L[g.i][2], 6, 1.4, true, .7); }
    if (c) { snd.cackle(1); snd.chirp(1); C.tip('raid', FIGHT ? 'Goblins. ' + C.how() : 'Goblins. Your gremlin steps in front of you.', 0); } return c;
  }
  function gobStep(dt) {
    let nearest = null, nd = 99;
    for (const g of gobs) { const q = g.G.position;
      if (g.dying > 0) { g.dying -= dt; g.G.scale.set(1 + (.7 - g.dying) * .4, Math.max(.02, g.dying / .7), 1 + (.7 - g.dying) * .4); g.G.rotation.y += dt * 9; if (g.dying <= 0) g.G.visible = false; continue; }
      if (!g.on) { g.G.visible = false; continue; } const s = Math.min(g.big, g.G.scale.x + dt * 2.2); g.G.scale.setScalar(s); if (g.flash > 0) { g.flash -= dt; g.G.scale.y = s * (.86 + .14 * Math.cos(g.flash * 40)); } g.G.rotation.y = Math.atan2(P.x - q.x, P.z - q.z); if ((g.wait -= dt) > 0) continue;
      const d = Math.hypot(P.x - q.x, P.z - q.z); if (d < nd && !g.marked) { nd = d; nearest = g; }
      if (FIGHT) chase(g, q, d, dt); else if (g.i > 5 && d > 3) { const t = g.L[g.i - 1], l = Math.hypot(t[0] - q.x, t[2] - q.z), v = g.sp * dt; if (l <= v) g.i--; else { q.x += (t[0] - q.x) / l * v; q.z += (t[2] - q.z) / l * v; q.y += (t[1] - q.y) * Math.min(1, v / l * 1.4); } }
      const w = T * g.sp * 5 + g.sp * 9; g.legs[0].rotation.x = Math.sin(w) * .8; g.legs[1].rotation.x = -Math.sin(w) * .8; g.arms[0].rotation.x = -.5 + Math.sin(w) * .4; g.arms[1].rotation.x = -.9 + Math.cos(w * .5) * .35; g.body.position.y = .5 + Math.abs(Math.sin(w)) * .07; g.body.rotation.z = Math.sin(w) * .08; g.head.rotation.y = Math.sin(w * .3) * .3; if (Math.random() < dt * .25) snd.cackle(clamp(1 - d / 18));
      if (d > 32) { g.on = false; g.G.visible = false; } }
    if (pets.met && nearest && !LV.still?.(P) && nd < (FIGHT && C.armed() ? 3.7 : 6.4) && pets.busy <= 0 && storm < .4) spit(nearest); return nearest;
  }
  /* ---------- the companion ---------- */
  const clearLine = (x, z) => { let y = floorAt(P.x, P.z, P.y); const n = 5; for (let i = 1; i <= n; i++) { const a = lerp(P.x, x, i / n), b = lerp(P.z, z, i / n); if (blocked(a, b, y, 1)) return null; const f = floorAt(a, b, y); if (Math.abs(f - y) > .6) return null; y = f; } return y; };
  function petStep(dt, foe) {
    const q = pet.G.position; pet.G.visible = pets.met || burntCell(); if (!pet.G.visible) return; if (pets.busy > 0) pets.busy -= dt;
    let tx = pets.x, tz = pets.z, ty = pets.y; const fly = C.flying(), dP = Math.hypot(P.x - pets.x, P.z - pets.z);
    if (pets.met) {
      const last = crumbs[crumbs.length - 1]; if (!last || Math.hypot(last[0] - P.x, last[1] - P.y, last[2] - P.z) > .45) { crumbs.push([P.x, P.y, P.z]); if (crumbs.length > 60) crumbs.shift(); }
      // Beside you and a little ahead, where you can see it. In tight places it falls in behind.
      const guard = foe || storm > .3, a = guard && foe ? Math.atan2(foe.G.position.x - P.x, foe.G.position.z - P.z) + .5 : P.yaw + Math.PI + (storm > .3 ? .42 : .46), r = storm > .3 ? 2.35 : 3.3; let sx = P.x + Math.sin(a) * r, sz = P.z + Math.cos(a) * r, sy = fly ? P.y : clearLine(sx, sz);
      if (sy === null) { sx = P.x + Math.sin(P.yaw + Math.PI - .75) * r; sz = P.z + Math.cos(P.yaw + Math.PI - .75) * r; sy = clearLine(sx, sz); } if (sy === null) { const c = crumbs[Math.max(0, crumbs.length - 4)]; [sx, sy, sz] = c; }
      const still = Math.hypot(sx - pets.x, sz - pets.z); if (still > (pets.go ? .25 : 1) || guard) pets.go = still > .25; if (pets.go) { tx = sx; tz = sz; } ty = sy;
      if (dP > 16 || Math.abs(P.y - pets.y) > 9) { burst(q.x, q.y + .4, q.z, 8, 1.5, true); [pets.x, pets.y, pets.z] = [sx, sy, sz]; burst(sx, sy + .4, sz, 10, 1.5, true); tx = sx; tz = sz; }
    }
    const dx = tx - pets.x, dz = tz - pets.z, d = Math.hypot(dx, dz), v = Math.min(d / dt, clamp(d * 2.6, 0, 13)); pets.spd += (v - pets.spd) * Math.min(1, dt * 9); if (d > .02) { pets.x += dx / d * Math.min(d, pets.spd * dt); pets.z += dz / d * Math.min(d, pets.spd * dt); }
    if (!fly) { const f = floorAt(pets.x, pets.z, Math.max(pets.y, ty) + .3); ty = f > -20 ? f : ty; } pets.y += (ty - pets.y) * Math.min(1, dt * (fly ? 5 : 12));
    const moving = pets.spd > .5, want = moving ? Math.atan2(dx, dz) : foe ? Math.atan2(foe.G.position.x - pets.x, foe.G.position.z - pets.z) : Math.atan2(P.x - pets.x, P.z - pets.z); let da = want - pets.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); if (pets.busy <= 0) pets.yaw += da * Math.min(1, dt * 8);
    pets.hop += dt * (moving ? 5 + pets.spd * 1.6 : 0); const h = moving && !fly ? Math.abs(Math.sin(pets.hop)) : 0, shield = clamp(dome); q.set(pets.x, pets.y + h * .16 + (fly ? .7 + Math.sin(T * 3) * .12 : 0) + shield * .06, pets.z); pet.G.rotation.y = pets.yaw;
    const br = Math.sin(T * 2.6); pet.body.rotation.x = moving ? .28 : .04; pet.body.scale.set(1 + br * .015, 1 - h * .06 + br * .02, 1); pet.head.rotation.x = (moving ? -.25 : clamp((P.y + 1.4 - pets.y) / Math.max(1, dP) * -.35, -.5, .2)) - Math.max(0, pets.busy - .4) * 1.4; pet.head.rotation.z = !moving && Math.sin(T * .35) > .6 ? .28 * Math.sin(T * .35) : 0; { const w = C.bow(); if (w > .02) { pet.body.rotation.x += w * .75; pet.head.rotation.x += w * .5; } } pet.head.rotation.y = !moving && dP > 3.5 ? Math.sin(T * .7) * .5 : 0;
    const tw = Math.max(0, Math.sin(T * 1.7)) ** 24 * .5; pet.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = s * ((fly ? Math.sin(T * 26) * .7 : moving ? -.25 + h * .5 : .04) + tw * (i ? 1 : 0) + shield * .35); e.rotation.y = s * (moving ? .5 : .12); });
    pet.arms.forEach((a, i) => { a.rotation.x = shield > .1 ? -2.6 * shield + Math.sin(T * 9 + i) * .08 : moving ? Math.sin(pets.hop + i * 3.14) * .7 : -.15 + br * .05; a.rotation.z = shield * (i ? .4 : -.4); }); pet.legs.forEach((a, i) => { a.rotation.x = moving ? Math.sin(pets.hop + i * .6) * .9 : 0; }); pet.tail.rotation.y = Math.sin(T * (moving ? 7 : 2.2)) * .5; pet.tail.rotation.x = fly ? -.5 : 0;
    Object.assign(petLight, { x: q.x, y: q.y + .5, z: q.z });
    { const b = (T * .31 + Math.sin(T * .13)) % 1; pet.eyes.scale.y = foe ? .72 : b > .965 ? .1 : 1; } // narrows its eyes at goblins, and blinks
    if (pets.met && (pets.say -= dt) < 0) { pets.say = 14 + Math.random() * 22; if (!foe && storm < .2) snd.chirp(0); }
  }
  const burntCell = () => LV.cry && C.burnt.has(10);
  function meet() { pets.met = true; meetT = 1; snd.befriend(); snd.chirp(2); C.say('The gremlin follows you'); C.toast('It has stopped crying. It will not leave your side.'); burst(pets.x, pets.y + .6, pets.z, 12, 1.6, false, .3); raidT = 28; stormT = 34; C.save(); }

  return {
    storm: () => storm, pets, gobs, far, mate: mateStep, targets: () => far.length ? gobs.concat(far) : gobs, share: () => ({ pet: [pets.x, pet.G.position.y, pets.z, pets.yaw, pets.met ? 1 : 0], dome, gobs: gobs.map((g, i) => [i, g.G.position.x, g.G.position.y, g.G.position.z, g.G.rotation.y, g.hp, g.big]).filter((q, i) => gobs[i].on) }), raid, burst, kill, soon(t) { raidT = Math.min(raidT, t); },
    hurt(g) { if (!g.on) return; if (g.far) { g.flash = .3; snd.sizzle(); C.hitFar(g.id); return; } if (--g.hp <= 0) kill(g); else { g.flash = .3; g.push = .22; snd.sizzle(); } }, dome: () => dome, shown(v) { const was = pet.G.visible; pet.G.visible = v; return was; }, calm: () => pets.met && storm < .2 && !gobs.some(g => g.on), startStorm: () => { if (!pets.met || stormOn > 0) return; stormOn = 24; snd.chirp(1); snd.dome(); },
    opened(id) { if (id === 10) { freed = true; snd.chirp(0); C.tip('cell', 'Two eyes look up at you.', 0); } },
    found(n) { if (n === 'The goblin fires' && pets.met) raidT = Math.min(raidT, 2.5); else if (n === 'The goblin fires') C.toast('The fire is warm. Nobody is home.'); },
    state: () => ({ met: pets.met, rain: stage.rain, raid: stage.raid }), load(s) { if (s.met) { pets.met = true; [pets.x, pets.z, pets.y] = [P.x, P.z, P.y]; raidT = 30; stormT = 50; } Object.assign(stage, { rain: s.rain || 0, raid: s.raid || 0 }); },
    step(dt, play) {
      T += dt; domeU.t.value = T; const foe = play ? gobStep(dt) : null; petStep(dt, foe && Math.hypot(foe.G.position.x - P.x, foe.G.position.z - P.z) < 13 ? foe : null); globStep(dt); if (!play) return;
      // crying, until you are together
      if (!pets.met) { const d = Math.hypot(P.x - LV.cry[0], P.z - LV.cry[1]), open = burntCell(); if ((cryT -= dt) < 0) { cryT = open ? 2.6 : 4 + Math.random() * 3.5; snd.cry(clamp(1 - d / 46) * (C.inside() > .5 ? 1 : .5), !open); if (d < 30 && !open) C.tip('cry', 'Something is crying in the dark.', 0); } if (open && d < 4.4 && Math.abs(P.y - pets.y) < 3) meet(); }
      else {
        // acid rain: only under open sky, and never without the sphere
        if (stormOn > 0) { stormOn -= dt; if (stormOn <= 0) { stage.rain++; stormT = 80 + Math.random() * 60; } } else if (C.inside() < .5 && !gobs.some(g => g.on) && !C.guest() && (stormT -= dt) < 0) { stormOn = 24; C.rain(); snd.chirp(1); snd.dome(); C.toast(stage.rain ? 'The sky turns sour again.' : 'Acid rain. Your gremlin raises a sphere around you.'); }
        // goblins: any time, but not in the rain
        if (stormOn <= 0 && !gobs.some(g => g.on) && !C.flying() && !LV.still?.(P) && (!FIGHT || C.armed()) && (raidT -= dt) < 0) { raidT = raid(FIGHT ? [1, 2, 2, 3, 3, 4][Math.min(5, stage.raid)] : 2 + Math.min(2, stage.raid)) ? (stage.raid++, FIGHT ? 42 + Math.random() * 30 : 65 + Math.random() * 50) : 4; }
      }
      const up = stormOn > 0 && C.inside() < .5 ? 1 : 0; storm += ((stormOn > 0 && dome > .5 ? 1 : 0) - storm) * Math.min(1, dt * .8); dome = clamp(dome + dt * (up ? .7 : storm < .12 ? -.9 : up ? 0 : C.inside() > .5 ? -.9 : 0)); domeU.k.value = dome; domeU.air.value += ((C.flying() ? 1 : 0) - domeU.air.value) * Math.min(1, dt * 3); domeM.visible = dome > .02; domeM.position.set(P.x, P.y + .4, P.z); domeM.rotation.y = T * .06; Object.assign(domeLight, { x: P.x, y: dome > 0 ? P.y + 2.2 : -99, z: P.z, g: dome * .55 });
      rainStep(dt);
    }
  };
}
