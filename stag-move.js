// stag-move.js: made from move.js by togame.py
// The stag's movement. No clips: hooves are planted in the world and stay there until they lift; the legs follow from real joints.
// makeStag(bones, {ground}) -> { step(dt), ... }. bones: name -> THREE.Bone at rest without any turn (stag.glb). Metres, faces +z.
// Fore leg: shoulder blade swings, elbow folds back, wrist ("knee") folds only while the hoof is in the air. Hind leg: knee and hock fold TOGETHER, as in a real deer.
function makeStagMove(THREE, B, rest, opt = {}) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), { PI, sin, cos, min, max, abs, acos, atan2, sqrt, exp, hypot } = Math;
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = t => (t = clamp(t)) * t * (3 - 2 * t), wrap = a => atan2(sin(a), cos(a)), frac = x => x - Math.floor(x);
  const ground = opt.ground || (() => 0), R = n => rest[n];
  // one row per gait: v m/s, stride m, duty = share of the stride a hoof stands, off = when each hoof lands (LH, LF, RH, RF)
  const GAIT = {
    walk:   { v: 1.35, stride: 1.38, duty: .64, off: [0, .23, .5, .73],  lift: [.085, .10],  fold: .85, bob: .012, drop: .045 },
    trot:   { v: 3.4,  stride: 2.15, duty: .42, off: [0, .5, .5, 1.0],    lift: [.15, .17],   fold: 1.25, bob: .030, drop: .05 },
    gallop: { v: 9.0,  stride: 4.20, duty: .20, off: [0, .52, .13, .65], lift: [.27, .30],   fold: 1.60, bob: .055, drop: .075 } };
  const order = ['walk', 'trot', 'gallop'];
  const LEGS = [['L', 0], ['L', 1], ['R', 0], ['R', 1]].map(([s, f], i) => {
    const n = (f ? ['scapula', 'humerus', 'radius', 'cannonF', 'pasternF', 'hoofF'] : ['femur', 'tibia', 'cannonH', 'pasternH', 'hoofH']).map(k => k + '.' + s), j = n.map(R), L = { i, f, s, sg: s === 'L' ? 1 : -1, n, j };
    L.d = j.slice(1).map((p, k) => p.clone().sub(j[k])); L.len = L.d.map(d => d.length());
    L.home = V(j[j.length - 1].x, 0, j[j.length - 1].z); L.cor = j[j.length - 1].y;                              // hoof joint over the ground
    L.toe = V(0, -L.cor, f ? .070 : .070); L.K = j[j.length - 2].clone().sub(j[j.length - 1]);                  // fetlock seen from the hoof joint
    L.pos = V(); L.from = V(); L.yaw = 0; L.air = 0; L.p = 0; L.u = 0; L.pitch = 0; L.over = 0; L.dorsi = 0; return L; });
  const S = { pos: V(), yaw: 0, v: 0, want: 0, turn: 0, wantTurn: 0, graze: 0, wantGraze: 0, look: null, lookOn: 0, alert: 0, T: 0, legs: LEGS, gait: 'stand', acc: 1.6, chew: 0, eyes: 0, max: 0 };
  const mz = Object.fromEntries(Object.keys(rest).map(k => [k, Q()])), wp = {}, X = V(1, 0, 0), Y = V(0, 1, 0), ZZ = V(0, 0, 1);
  const q1 = Q(), q2 = Q(), v1 = V(), v2 = V(), v3 = V(), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4();
  const body = { y: 0, pitch: 0, roll: 0, yaw: 0, x: 0, flex: 0, bend: 0, gp: 0, slope: 0, tilt: 0 };
  const place = (x, z, o) => o.set(x, ground(x, z), z);
  const toWorld = (p, o, yaw = S.yaw) => { const c = cos(yaw), s = sin(yaw); return o.set(S.pos.x + p.x * c + p.z * s, 0, S.pos.z - p.x * s + p.z * c); };
  S.put = (x, z, yaw) => { S.moving = false; S.v = S.turn = 0; S.pos.set(x, 0, z); S.yaw = yaw; body.gp = ground(x, z); for (const L of LEGS) { toWorld(L.home, L.pos); place(L.pos.x, L.pos.z, L.pos); L.yaw = yaw; L.air = 0; L.u = 0; } slopes(1); };
  function slopes(k) { const f = v1.set(sin(S.yaw), 0, cos(S.yaw)), a = ground(S.pos.x + f.x * .42, S.pos.z + f.z * .42), b = ground(S.pos.x - f.x * .45, S.pos.z - f.z * .45), r = ground(S.pos.x + f.z * .2, S.pos.z - f.x * .2) - ground(S.pos.x - f.z * .2, S.pos.z + f.x * .2); body.gp += ((a + b) / 2 - body.gp) * k; body.slope += (atan2(a - b, .87) - body.slope) * k; body.tilt += (atan2(r, .4) - body.tilt) * k; }
  function gaitAt(v) { // blends the rows by speed; the change of gait itself is quick, as in life
    const w = S.gw || (S.gw = [1, 0, 0]); return w; }
  const G = { stride: 1.4, duty: .64, off: [0, .23, .5, .73], lift: [.08, .1], fold: .8, bob: 0, drop: 0 };
  function mixGait(dt) {
    let k = S.gi || 0; const v = S.v; if (k === 0 && v > 2.15) k = 1; else if (k === 1 && v < 1.85) k = 0; else if (k === 1 && v > 5.2) k = 2; else if (k === 2 && v < 4.6) k = 1; S.gi = k; S.gait = S.moving ? order[k] : (abs(S.turn) > .05 ? 'turn' : 'stand');
    const g = GAIT[order[k]], e = 1 - exp(-dt * 5), q = clamp(v / g.v, .25, 1.5), st = g.stride * (k === 2 ? lerp(1, q, .7) : Math.pow(q, .55));
    G.stride += (st - G.stride) * e; const duty = clamp(g.duty * Math.pow(q, -.16), .18, .74); G.duty += (duty - G.duty) * e; for (let i = 0; i < 4; i++) G.off[i] += (g.off[i] - G.off[i]) * e; for (const i of [0, 1]) G.lift[i] += (g.lift[i] * (.6 + .4 * min(1, q)) - G.lift[i]) * e; for (const i of ['fold', 'bob', 'drop']) G[i] += (g[i] * (i === 'fold' ? .7 + .3 * min(1, q) : min(1, q)) - G[i]) * e; }
  const foot = V();
  function feet(dt) {
    const go = S.want > .03 || S.v > .12; if (go && !S.moving) { S.moving = true; S.ph = GAIT.walk.duty - .03; for (const L of LEGS) { if (!L.air) { L.p = max(0, S.ph - G.off[L.i]); continue; } L.air = 1; L.fresh = L.half = 0; L.p = max(G.duty, frac(S.ph - G.off[L.i])); L.p0 = L.p; L.from.copy(L.pos); L.rel = L.pos.clone().sub(S.pos); L.y0 = L.yaw; L.pit0 = L.pitch; } }
    if (!go && S.moving) { S.moving = false; for (const L of LEGS) if (L.air) { L.air = 2; } }
    const f = foot.set(sin(S.yaw), 0, cos(S.yaw));
    if (S.moving) {
      const Tn = max(.36, G.stride / max(S.v, .35)); S.ph = frac(S.ph + dt / Tn);
      for (const L of LEGS) {
        const err = frac(S.ph - G.off[L.i] - L.p + .5) - .5; let r = 1 + clamp(err * 3, -.45, .45);
        const was = L.p; L.p += dt / Tn * r; const D = G.duty;
        if (!L.air && L.p < 1 && (L.p >= D || (L.p > .15 && L.over > .004 && L.back > 0))) { L.air = 1; L.from.copy(L.pos); L.rel = L.pos.clone().sub(S.pos); L.y0 = L.yaw; L.p0 = L.p; L.pit0 = L.pitch; }
        if (L.p >= 1) { L.p -= 1; if (!L.air) L.p = min(L.p, D * .5); }
        if (L.air && was > L.p) { L.air = 0; L.pos.y = ground(L.pos.x, L.pos.z); }                                                      // down: from here on the hoof does not move
        if (L.air) {
          const u = L.u = clamp((L.p - L.p0) / max(.05, 1 - L.p0)), left = (1 - L.p) * Tn / r, half = D * Tn * .5, ya = S.yaw + S.turn * (left + half), am = S.yaw + S.turn * (left + half * .5), Ts = (1 - L.p0) * Tn;
          // the swing is reckoned from the travelling body, so that a fast stag does not leave its hooves behind. rel: seen from the body, axes of the world
          v2.copy(L.home).setX(L.home.x * (S.gi === 2 ? .62 : .80)); const fw = min(S.v * half * (L.f ? 1.10 : 1), L.f ? .40 : .50); v2.z += L.f ? .015 : -.02; toWorld(v2, v3, ya); v3.sub(S.pos); v3.x += sin(am) * fw; v3.z += cos(am) * fw; // never further ahead than the leg can reach
          const m = min(S.v * Ts, .75), u2 = u * u, u3 = u2 * u, h = 3 * u2 - 2 * u3, a0 = (u3 - 2 * u2 + u) * -m, a1 = (u3 - u2) * -m * .8, sx = sin(S.yaw), sz = cos(S.yaw);
          L.pos.x = S.pos.x + lerp(L.rel.x, v3.x, h) + (a0 + a1) * sx; L.pos.z = S.pos.z + lerp(L.rel.z, v3.z, h) + (a0 + a1) * sz; L.yaw = L.y0 + wrap(ya - L.y0) * smooth(u);
          const g0 = ground(L.pos.x, L.pos.z), b = sin(PI * Math.pow(u, .82)); L.pos.y = max(g0, lerp(L.from.y, g0, h)) + G.lift[L.f] * Math.pow(max(0, b), 1.25); }
      }
    } else {
      const fl = LEGS.filter(L => L.air); let worst = null, w0 = 0;
      for (const L of LEGS) { toWorld(L.want || L.home, v3); const e = hypot(v3.x - L.pos.x, v3.z - L.pos.z), a = abs(wrap(S.yaw - L.yaw)); L.err = e + a * .12; if (!L.air && L.err > w0 && !fl.some(o => o === LEGS[(L.i + 1) % 4] || o.f === L.f)) { w0 = L.err; worst = L; } }
      const T = clamp(.52 - abs(S.turn) * .16, .34, .5);
      if (worst && w0 > (abs(S.turn) > .1 ? .085 : .035) && fl.length < (abs(S.turn) > .5 || S.v > .3 ? 2 : 1) && (fl[0] ? fl[0].u > .45 : 1)) { const L = worst; L.air = 2; L.u = 0; L.from.copy(L.pos); L.y0 = L.yaw; L.pit0 = L.pitch; L.fresh = 1; }
      for (const L of LEGS) if (L.air) { if (L.air === 2 && !L.fresh) { L.from.copy(L.pos); L.fy = L.pos.y - ground(L.pos.x, L.pos.z); L.y0 = L.yaw; L.u0 = L.u; L.fresh = 1; L.half = 1; }
        const beg = L.half ? L.u0 : 0; L.u += dt / T; const k = clamp((L.u - beg) / max(.15, 1 - beg)), ya = S.yaw + S.turn * .22; toWorld(L.want || L.home, v3, ya); v3.x += f.x * S.v * .15; v3.z += f.z * S.v * .15; const h = smooth(k); L.pos.x = lerp(L.from.x, v3.x, h); L.pos.z = lerp(L.from.z, v3.z, h); L.yaw = L.y0 + wrap(ya - L.y0) * h;
        const g0 = ground(L.pos.x, L.pos.z); L.pos.y = L.half ? g0 + (L.fy || 0) * (1 - h) : max(g0, lerp(L.from.y, g0, h)) + .065 * Math.pow(sin(PI * k), 1.2);
        if (k >= 1) { L.air = 0; L.u = 0; L.fresh = 0; L.half = 0; L.pos.y = g0; } }
    }
    for (const L of LEGS) if (!L.air) { L.fresh = 0; L.half = 0; L.u = 0; }
  }
  const basis = (d, side, o) => { v3.copy(side).addScaledVector(d, -side.dot(d)).normalize(); const c = new THREE.Vector3().crossVectors(v3, d); return o.makeBasis(v3, d, c); };
  function turnTo(rd, d, side, q) { basis(v1.copy(rd).normalize(), X, m1); basis(v2.copy(d).normalize(), side, m2); return q.setFromRotationMatrix(m2.multiply(m1.transpose())); }
  const seg = V(), H = V(), K = V(), F = V(), E = V(), side = V(), fwd = V(), dn = V();
  const ang2 = (a, b, c) => acos(clamp((a * a + b * b - c * c) / (2 * a * b), -1, 1));
  function solve(L, bq) { // bq: world turn of the part of the body that carries the leg
    const nJ = L.n.length, hoofN = L.n[nJ - 1], pasN = L.n[nJ - 2], yq = Q().setFromAxisAngle(Y, L.yaw), D = G.duty;
    // hoof: flat on the ground while it stands; near the end it rolls over its toe; in the air it hangs, and lands flat, heel a touch first
    const sl = L.air ? 0 : 1; let pit = 0, st = L.air ? 1 : (S.moving ? clamp(L.p / D) : .4); const roll = clamp((L.air ? 0 : S.moving ? (st - .72) / .28 : 0)); const u = L.u;
    const gq = S.gs || 0, rollMax = .62 + .25 * gq; if (!L.air) pit = smooth(roll) * rollMax * min(1, S.v / .8); else { const p0 = L.pit0 || 0; pit = u < .35 ? lerp(p0, 1.05 + .3 * gq, smooth(u / .35)) : lerp(1.05 + .3 * gq, -.06, smooth((u - .35) / .55)); if (!S.moving) pit = lerp(p0, .55 * sin(PI * clamp(u)), .9); }
    let over = 0; const pitW = pit; for (let it = 0; it < 40; it++) { over = solve1(L, bq, pit, u, st, yq); if (L.air || over < -.014 || it > 38 || pit > 1.25 || L.back <= 0) break; pit += .03; } { const lo = L.pitch - S.dt * (L.air ? 15 : 7), hi = L.pitch + S.dt * 15, c = clamp(pit, lo, hi); if (c !== pit) { pit = c; solve1(L, bq, pit, u, st, yq); } } L.need = pit - pitW; L.pitch = pit; }
  function solve1(L, bq, pit, u, st, yq) { const nJ = L.n.length, hoofN = L.n[nJ - 1], pasN = L.n[nJ - 2]; 
    const slp = atan2(ground(L.pos.x + sin(L.yaw) * .06, L.pos.z + cos(L.yaw) * .06) - ground(L.pos.x - sin(L.yaw) * .06, L.pos.z - cos(L.yaw) * .06), .12);
    const hq = new THREE.Quaternion().copy(yq).multiply(q2.setFromAxisAngle(X, pit - slp));
    // toe stays where it stood
    const toeW = v1.copy(L.toe).applyQuaternion(q2.copy(yq).multiply(new THREE.Quaternion().setFromAxisAngle(X, -slp))).add(L.pos); toeW.y += L.cor; const hj = new THREE.Vector3().copy(L.toe).negate().applyQuaternion(hq).add(toeW);
    // fetlock sinks under load
    const gq = S.gs || 0, load = L.air ? 0 : sin(PI * clamp(st)) * (S.moving ? min(1, S.v / 1.4) * (.16 + .16 * gq) : .04), pp = pit * .55 + load - slp * .6 + (L.air ? .25 * sin(PI * u) : 0);
    const pq = new THREE.Quaternion().copy(yq).multiply(q2.setFromAxisAngle(X, pp)); K.copy(L.K).applyQuaternion(pq).add(hj); if (L.air) {}
    mz[hoofN].copy(hq); mz[pasN].copy(pq); L.hj = hj;
    fwd.copy(ZZ).applyQuaternion(bq); yq = null;
    let top = L.n[0], jo = L.j;
    H.copy(jo[0]).sub(R(L.f ? 'chest' : 'pelvis')).applyQuaternion(bq).add(wp[L.f ? 'chest' : 'pelvis']); wp[top] = H.clone(); L.back = -v1.copy(K).sub(H).dot(fwd) + (L.f ? .12 : 0);
    let a = L.f ? 1 : 0, sq = null;
    if (L.f) { // shoulder blade: follows the hoof, about a fifth of its swing
      const rel = v1.copy(K).sub(H); const sw = clamp(atan2(rel.dot(fwd), 1.15) - atan2(L.j[4].z - L.j[0].z, 1.15), -.6, .6) * .62 + (L.air ? .10 * sin(PI * u) : 0); sq = new THREE.Quaternion().copy(bq).multiply(q2.setFromAxisAngle(X, -sw)); mz[top].copy(sq); H.add(v1.copy(L.d[0]).applyQuaternion(sq)); wp[L.n[1]] = H.clone(); }
    const l1 = L.len[a], l2 = L.len[a + 1], l3 = L.len[a + 2]; dn.copy(K).sub(H); let dist = dn.length(); dn.normalize(); side.crossVectors(dn, fwd).normalize().negate(); // side points to the left of the animal
    if (side.dot(v1.copy(X).applyQuaternion(bq)) < 0) side.negate(); const fw = new THREE.Vector3().crossVectors(side, dn); if (fw.dot(fwd) < 0) fw.negate();
    const dir = (an, o) => o.copy(dn).multiplyScalar(cos(an)).addScaledVector(fw, sin(an));                    // an: angle forward of the line from the top joint to the fetlock
    if (L.f) {
      const bell = L.air ? Math.pow(sin(PI * clamp(Math.pow(u, .72))), 1.3) : 0; let fl = .035 + (L.air ? (S.moving ? G.fold : .7) * bell : 0); let c, need = 0;
      for (let k = 0; k < 6; k++) { c = sqrt(l2 * l2 + l3 * l3 + 2 * l2 * l3 * cos(fl)); if (dist < c - l1 * .55) fl += .25; else break; }
      L.over = dist - (l1 + c); { const m = l1 + c, s = .012; if (L.air && dist > m) { const o = dist - m; K.addScaledVector(dn, -o); hj.addScaledVector(dn, -o); dist = m; } if (dist > m - s) dist = m - s * exp(-(dist - m + s) / s); } const A = ang2(l1, dist, c), Bq = ang2(dist, c, l1), g2 = ang2(l2, c, l3);          // humerus points forward?? no: shoulder in front, elbow behind
      const hA = -A, lA = Bq; mz[L.n[1]].copy(turnTo(L.d[1], dir(hA, seg), side, Q())); const e1 = V().copy(H).addScaledVector(seg, l1); wp[L.n[2]] = e1; const rA = lA + g2, cA = lA - ang2(l3, c, l2); // wrist folds so that the shank goes back
      mz[L.n[2]].copy(turnTo(L.d[2], dir(rA, seg), side, Q())); wp[L.n[3]] = V().copy(e1).addScaledVector(seg, l2); mz[L.n[3]].copy(turnTo(L.d[3], dir(cA, seg), side, Q())); L.flex = fl;
    } else {
      const s0 = L.th0 || (L.th0 = PI - L.d[0].angleTo(L.d[1])), h0 = L.hh0 || (L.hh0 = PI - L.d[1].angleTo(L.d[2]));
      const chain = th => { const hk = clamp(h0 + (th - s0) * .92, .5, 3.05); const x1 = 0, y1 = 0; const kx = 0, ky = l1, a1 = PI - th, tx = -sin(a1) * l2, ty = l1 + cos(a1) * l2, a2 = a1 - (PI - hk), ex = tx - sin(a2) * l3, ey = ty + cos(a2) * l3; return [hypot(ex, ey), atan2(-ex, ey), a1, a2]; };
      let lo = .55, hi = 2.9; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (chain(m)[0] < dist) lo = m; else hi = m; } const c = chain(lo); L.over = dist - chain(2.9)[0]; if (L.air && L.over > 0) { K.addScaledVector(dn, -L.over); hj.addScaledVector(dn, -L.over); } L.stifle = lo;
      const t0 = c[1]; // the chain's end lies t0 behind the thigh: turn everything forward by it
      mz[L.n[0]].copy(turnTo(L.d[0], dir(t0, seg), side, Q())); const s1 = V().copy(H).addScaledVector(seg, l1); wp[L.n[1]] = s1; mz[L.n[1]].copy(turnTo(L.d[1], dir(t0 - c[2], seg), side, Q())); wp[L.n[2]] = V().copy(s1).addScaledVector(seg, l2); mz[L.n[2]].copy(turnTo(L.d[2], dir(t0 - c[3], seg), side, Q())); }
    wp[pasN] = K.clone(); wp[hoofN] = hj.clone(); return L.over; }
  const eul = (x, y, z) => Q().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
  const ear = [0, 0], N = { yaw: 0, pit: 0 };
  S.step = dt => { S.dt = dt;
    S.T += dt; const T = S.T; S.gs = lerp(S.gs || 0, S.gi || 0, 1 - exp(-dt * 6)); const dv = S.want - S.v, le = S.led, qk = S.quick || 1; if (le) { S.v = S.want = le[3]; S.turn = le[4]; } else { S.v = max(0, S.v + clamp(dv, -S.acc * 1.5 * dt, S.acc * dt)); S.turn += clamp(S.wantTurn - S.turn, -2.5 * dt, 2.5 * dt); } S.graze += clamp(S.wantGraze - S.graze, -dt * .62 * qk, dt * .42); S.alert += ((S.look ? 1 : 0) * S.lookOn - S.alert) * (1 - exp(-dt * 3 * qk));
    if (le) { S.pos.x = le[0]; S.pos.z = le[1]; S.yaw = le[2]; } else { S.yaw += S.turn * dt; S.pos.x += sin(S.yaw) * S.v * dt; S.pos.z += cos(S.yaw) * S.v * dt; } mixGait(dt); const gz = smooth(S.graze);
    LEGS[1].want = gz > .02 ? V(LEGS[1].home.x + .02, 0, LEGS[1].home.z + .26 * gz) : null; LEGS[3].want = gz > .02 ? V(LEGS[3].home.x - .03, 0, LEGS[3].home.z - .12 * gz) : null;
    feet(dt); slopes(1 - exp(-dt * 9));
    const m = S.moving ? min(1, S.v / 1.2) : 0; S.m = lerp(S.m || 0, m, 1 - exp(-dt * 6)); const k = S.m, ph = (S.ph || 0) * 2 * PI, gi = S.gi || 0, gl = S.gl = lerp(S.gl || 0, gi === 2 && S.moving ? 1 : 0, 1 - exp(-dt * 5)), tr = S.tr = lerp(S.tr || 0, gi === 1 && S.moving ? 1 : 0, 1 - exp(-dt * 5)), wk = clamp(1 - gl - tr) * k, br = sin(T * 1.5) * (1 - k * .5);
    { let o = 0; for (const L of LEGS) o = max(o, (L.air ? (S.moving && L.u > .6 ? L.over + .02 : 0) : L.over + .016)); S.low = clamp((S.low || 0) + (o > 0 ? min(o * 18, 1.1) : -.05) * dt, 0, .16); }
    // the body: two small waves a stride in walk and trot, one big one in the gallop
    body.y = -.012 - S.low - G.drop * k + G.bob * k * ((wk) * cos(2 * ph + .6) + tr * -cos(2 * ph - 2 * PI * .43) + gl * -cos(ph - 2 * PI * .40)) + br * .002 - gz * .10;
    body.pitch = wk * .012 * sin(2 * ph + 1.2) + gl * .085 * sin(ph - 2 * PI * .30) + gz * .13; body.roll = wk * .022 * sin(ph + .4); body.yaw = wk * .035 * sin(ph + 1.9); body.flex = gl * .16 * sin(ph - 2 * PI * .02); body.bend += (clamp(S.turn * .22, -.2, .2) - body.bend) * (1 - exp(-dt * 4));
    const sway = wk * .012 * sin(ph + .5); const yq = eul(0, S.yaw, 0), base = V(S.pos.x + cos(S.yaw) * sway, body.gp + body.y, S.pos.z - sin(S.yaw) * sway);
    const bq = Q().copy(yq).multiply(eul(-body.slope * .92 + body.pitch, body.yaw, -body.roll - body.tilt * -.35)), piv = V(0, .95, 0), at = n => V().copy(R(n)).sub(piv).applyQuaternion(bq).add(piv).add(base);
    // spine: parts take their share of flex (gallop) and bend (turns)
    const mid = at('spine2'); mz.root.copy(yq); const fx = body.flex, bd = body.bend; mz.pelvis.copy(bq).multiply(eul(-fx, -bd * .8, 0)); mz.spine1.copy(bq).multiply(eul(-fx * .45, -bd * .3, 0)); mz.spine2.copy(bq).multiply(eul(fx * .25, bd * .2, 0)); mz.chest.copy(bq).multiply(eul(fx * .7, bd * .8, 0));
    wp.spine2 = mid; wp.chest = V().copy(R('chest')).sub(R('spine2')).applyQuaternion(mz.spine2).add(mid); wp.spine1 = V().copy(R('spine1')).sub(R('spine2')).applyQuaternion(mz.spine1).add(mid); wp.pelvis = V().copy(R('pelvis')).sub(R('spine1')).applyQuaternion(mz.pelvis).add(wp.spine1);
    // neck and head
    let ly = 0, lp = 0; if (S.look) { const hd = wp.head || at('head'), d = V().copy(S.look).sub(hd); ly = clamp(wrap(atan2(d.x, d.z) - S.yaw), -1.9, 1.9); lp = clamp(-atan2(d.y, hypot(d.x, d.z)), -.5, .7); }
    const lk = S.alert; N.yaw += (ly * lk - N.yaw) * (1 - exp(-dt * 3.2 * qk)); N.pit += (lp * lk - N.pit) * (1 - exp(-dt * 3.2 * qk)); const idle = (1 - lk) * (1 - k) * (1 - gz) * .10 * sin(T * .37) * sin(T * .23 + 1);
    const nod = wk * .035 * sin(2 * ph + 2.4) + tr * .01 * sin(2 * ph) - gl * .10 * sin(ph - 2 * PI * .30), reach = gl * .34 + tr * .05, up = lk * -.16 * (1 - gz), yw = N.yaw + idle + bd * .6;
    const nk = [.24, .26, .26], np = [.72, .52, .26]; let py = 0, pp = 0; const nb = ['neck1', 'neck2', 'neck3'], slopeBack = body.slope * .5; let pr = 'chest';
    let gb = S.gb || 1; const neck = () => { py = 0; pp = 0; pr = 'chest';
    for (let i = 0; i < 3; i++) { py += nk[i] * yw; pp += nod * .4 + reach * [.5, .35, .15][i] + up * .5 + gz * gb * np[i] * 1.0; mz[nb[i]].copy(yq).multiply(eul(pp - slopeBack - (S.moving ? 0 : 0), py + bd * .4, 0)); wp[nb[i]] = V().copy(R(nb[i])).sub(R(pr)).applyQuaternion(mz[pr]).add(wp[pr]); pr = nb[i]; }
    wp.head = V().copy(R('head')).sub(R('neck3')).applyQuaternion(mz.neck3).add(wp.neck3); };
    neck(); if (gz > .3) { const mu = v1.set(0, R('head').y ? -.215 : 0, .29).applyAxisAngle(X, nod * -.5 + gz * .62).applyQuaternion(yq), my = wp.head.y + mu.y - ground(wp.head.x + mu.x, wp.head.z + mu.z); S.gb = clamp(gb + (my - .05) * dt * 3 * gz, .8, 1.5); S.mouth = my; } else S.gb = 1.15;
    const chewing = gz * smooth((S.graze - .8) * 5), hp = nod * -.5 - reach * .25 + up * -.4 + N.pit * .75 + lk * -.10 + gz * .62 + chewing * .05 * sin(T * .9) * sin(T * 2.3); mz.head.copy(yq).multiply(eul(hp - slopeBack * .6, yw + bd * .4 + chewing * .10 * sin(T * .55), idle * .25));
    mz.jaw.copy(mz.head).multiply(eul(max(0, chewing * .5 + S.chew) * .10 * (1 + sin(T * 9)), chewing * .03 * sin(T * 4.5), 0));
    for (const [i, s] of [[0, 'L'], [1, 'R']]) { const sg = i ? -1 : 1, fk = pow8(sin(T * (.61 + i * .17) + i * 2)) * sin(T * 21) * .35 * (1 - lk); mz['ear.' + s].copy(mz.head).multiply(eul(0, sg * (-.40 * lk + fk + .12 * sin(T * .31 + i * 3)), sg * (.18 * lk - .25 * gl))); wp['ear.' + s] = null; }
    const tf = pow8(sin(T * .53 + 1)) * sin(T * 17) * .45; mz.tail1.copy(mz.pelvis).multiply(eul(-.05 * k + gl * -.35 + wk * .03 * sin(2 * ph), wk * .10 * sin(ph) + tf, 0)); mz.tail2.copy(mz.pelvis).multiply(eul(gl * -.45, wk * .16 * sin(ph - .6) + tf * 1.4, 0));
    for (const L of LEGS) { solve(L, L.f ? mz.chest : mz.pelvis); S.max = max(S.max, L.over); }
    // write into the bones: local turn = parent's world turn undone, then own
    B.root.position.copy(base).setY(0).setY(0); B.root.quaternion.copy(yq); const inv = Q();
    for (const n in rest) { if (n === 'root') continue; const b = B[n], p = b.parent.name && mz[b.parent.name] ? b.parent.name : S.nm.get(b.parent); inv.copy(mz[p]).invert(); b.quaternion.copy(inv).multiply(mz[n]); }
    B.pelvis.position.copy(wp.pelvis).sub(B.root.position).applyQuaternion(inv.copy(yq).invert());
  };
  const pow8 = x => Math.pow(max(0, x), 12) ;
  S.nm = new Map(Object.keys(rest).map(n => [B[n], n])); S.world = mz; S.at = wp; S.G = G; S.GAIT = GAIT; S.body = body;
  return S; }
