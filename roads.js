// roads.js: finding a way through a level, for the magics that lead you: Wisp call, Lark's footprints and Raven's road.

// Looks for the nearest of several goals that can really be walked to, floor above floor. It works in small bites, so no picture is held up.
// A goal: { id, x, z, y (may be missing), at(x, y, z): are you there when you stand here? }. Gates are what may stand in between: { id, x, y, z, r, say }.
function makeSeek(C) {
  const { P } = C, Q = .5, GX = 304, GZ = 416, OX = 75.75, OZ = 103.75, // squares of half a metre, so that narrow doors count too
    STEPS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  let job = null, now = null, wait = 0, T = 0, astray = 0, airT = 0, at = null, sign = '', signT = 0, moved = false;
  // What may open or close a way. Only when this changes is it worth looking again after nothing was found.
  const signs = () => C.mark() + C.gates().map(g => g.id).join();
  function* flood(goals, gates, out) {
    const head = new Int32Array(GX * GZ).fill(-1), next = [], cell = [], Y = [], to = [], edges = [], add = (k, y, from) => { next.push(head[k]); cell.push(k); Y.push(y); to.push(from); head[k] = cell.length - 1; };
    const knows = (k, y) => { for (let n = head[k]; n >= 0; n = next[n]) if (Math.abs(Y[n] - y) < .9) return true; return false; }, X = k => k % GX * Q - OX, Z = k => (k / GX | 0) * Q - OZ;
    const y0 = P.air ? C.floorAt(P.x, P.z, P.y + .2) : P.y, near = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const i = Math.round((P.x + OX) / Q) + a, j = Math.round((P.z + OZ) / Q) + b; if (i >= 0 && j >= 0 && i < GX && j < GZ) near.push([Math.hypot(X(j * GX + i) - P.x, Z(j * GX + i) - P.z), j * GX + i]); }
    near.sort((a, b) => a[0] - b[0]); for (const strict of [1, 0]) for (const [, k] of near) { if (cell.length) break; const y = C.floorAt(X(k), Z(k), y0 + .5); if (Math.abs(y - y0) < 1.3 && !C.blocked(X(k), Z(k), y, 1) && (!strict || C.stroll(P.x, P.z, y0, X(k), Z(k), y))) add(k, y, -1); }
    const trace = n => { const L = []; for (; n >= 0; n = to[n]) L.push([X(cell[n]), Y[n], Z(cell[n])]); return L.reverse(); };
    for (let h = 0; h < cell.length; h++) {
      const k = cell[h], i = k % GX, j = k / GX | 0, x = X(k), z = Z(k), y = Y[h];
      for (const g of goals) if (g.at(x, y, z)) { out.goal = g; out.path = trace(h); if (g.y !== undefined) out.path.push([g.x, y, g.z]); else { const d = Math.hypot(g.x - x, g.z - z), u = x + (g.x - x) / d * .7, v = z + (g.z - z) / d * .7; if (d > 1 && C.stroll(x, z, y, u, v, C.floorAt(u, v, y + .45))) out.path.push([u, y, v]); } return; } // a step further in
      for (const g of gates) if ((!out.gate || g.rank < out.gate.rank) && Math.hypot(g.x - x, g.z - z) < g.r && (g.y === undefined || Math.abs(g.y - y) < 3)) { out.gate = g; out.gatePath = trace(h); }
      for (const [a, b] of STEPS8) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= GX || v >= GZ) continue; const q = v * GX + u, nx = u * Q - OX, nz = v * Q - OZ; let f = C.floorAt(nx, nz, y + .45); if (f < -60) continue; let ok = !knows(q, f) && Math.abs(f - y) < .7 && C.stroll(x, z, y, nx, nz, f); if (ok) add(q, f, h); else { if (f < y - .4 && !knows(q, f) && !C.blocked(nx, nz, y, 1)) edges.push([q, f, h]); const f2 = C.floorAt(nx, nz, y + 1); if (f2 > y + .4 && !knows(q, f2) && C.stroll(x, z, y, nx, nz, f2)) edges.push([q, f2, h]); } }
      if (h % 24 === 23) yield;
      if (h === cell.length - 1) { for (const [q, f, from] of edges) if (!knows(q, f)) add(q, f, from); edges.length = 0; } // nowhere left to walk: now also down over the edges and up the high steps
    }
  }
  // Softens the corners and measures the way along it.
  const smooth3 = L => { const M = L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)]; return i && i < L.length - 2 ? [(a[0] + p[0] * 2 + b[0]) / 4, p[1], (a[2] + p[2] * 2 + b[2]) / 4, 0] : [...p, 0]; }); for (let i = 1; i < M.length; i++) M[i][3] = M[i - 1][3] + Math.hypot(M[i][0] - M[i - 1][0], M[i][2] - M[i - 1][2]); return M; };
  function start(goals) { const out = {}; job = { out, goals, f: flood(goals, C.gates(), out) }; wait = 1; astray = 0; at = [P.x, P.y, P.z]; sign = signs(); moved = false; }
  function finish() {
    const { out, goals } = job; job = null; let path = out.path, goal = out.goal, far = 0, gate = null; if (!goal) { if (out.gate) { gate = out.gate; path = out.gatePath; path.push([gate.x, path[path.length - 1][1], gate.z]); } goal = goals.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; far = gate ? 0 : (now && now.goal.id === goal.id && now.far || 0) + 1; }
    now = { goal, gate, far, L: path ? smooth3(path) : null, s: 0, off: 0, at: T, isNew: !now || now.goal.id !== goal.id || now.gate !== gate || !now.far !== !far };
  }
  // Where on the way are you? Sets how far along it, and how far beside it.
  function place() { let b = 0, bd = 1e9; now.L.forEach((p, i) => { const d = Math.hypot(p[0] - P.x, p[2] - P.z, (p[1] - P.y) * 1.5); if (d < bd) { bd = d; b = i; } }); now.s = now.L[b][3]; now.off = bd; }
  return {
    // Returns { goal, gate, far, L, s } or null while nothing is known yet.
    step(dt, goals) {
      T += dt; wait -= dt; if (!goals.length) { job = now = null; return null; }
      const has = g => goals.some(q => q.id === g.id); if (now && !has(now.goal)) now = null; if (job && !job.goals.every(has)) job = null;
      if (now && now.L) { place(); astray = now.off > 1 ? astray + dt : 0; } airT = P.air ? airT + dt : 0; if ((signT -= dt) < 0) { signT = .8; moved = moved || signs() !== sign; }
      const due = () => now.L ? now.off > 3.2 || astray > 2 || now.gate && (moved || T - now.at > 30) : moved || T - now.at > (now.far > 1 ? 30 : 1.5) || Math.hypot(P.x - at[0], P.y - at[1], P.z - at[2]) > 8;
      if (!job && (!now || wait < 0 && (!P.air || airT > 1.2) && due())) start(goals);
      if (job) { const t = performance.now(); let r; do r = job.f.next(); while (!r.done && performance.now() - t < C.share()); if (r.done) finish(); }
      return now;
    },
    // A point on the way, d metres ahead of you. Without a way on foot it goes straight there.
    ahead(d) {
      if (!now) return null; if (!now.L) { const g = now.goal, y = g.y === undefined ? P.y : g.y, D = Math.hypot(g.x - P.x, g.z - P.z, y - P.y) || 1, k = Math.min(1, d / D); return [lerp(P.x, g.x, k), lerp(P.y, y, k), lerp(P.z, g.z, k), 0]; }
      const L = now.L, s = Math.min(now.s + d, L[L.length - 1][3]); let i = 1; while (i < L.length - 1 && L[i][3] < s) i++; const a = L[i - 1] || L[0], b = L[i] || a, k = clamp((s - a[3]) / (b[3] - a[3] || 1)); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), Math.atan2(b[0] - a[0], b[2] - a[2])];
    }
  };
}

// Lark's footprints: small lit prints on the ground, left and right, that brighten one after the other as if someone walked there.
function makePrints(C) {
  const N = 40, GAP = .46, c = document.createElement('canvas'); c.width = 32; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.filter = 'blur(.6px)'; // a small shoe, heel at the top of the picture's lower end
  g.beginPath(); g.moveTo(16, 4); g.bezierCurveTo(26, 5, 27, 20, 23, 34); g.lineTo(10, 34); g.bezierCurveTo(5, 21, 7, 5, 16, 4); g.fill(); g.beginPath(); g.moveTo(11, 40); g.lineTo(22, 40); g.bezierCurveTo(24, 54, 22, 59, 16, 59); g.bezierCurveTo(10, 59, 9, 52, 11, 40); g.fill();
  const t = new THREE.CanvasTexture(c), geo = new THREE.PlaneGeometry(.2, .4); geo.rotateX(-Math.PI / 2); const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: t, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), N);
  m.frustumCulled = false; m.renderOrder = 6; m.visible = false; const col = new THREE.Color(), o = new THREE.Object3D(); for (let i = 0; i < N; i++) m.setColorAt(i, col); C.scene.add(m); o.rotation.order = 'YXZ';
  let L = null; const laid = new Map(); // the prints of this way that have been worked out: a matrix, or null where there is no ground for one
  const lay = (seek, now, s, left) => {
    const p = seek.ahead(s - now.s), side = left ? .13 : -.13, x = p[0] + Math.cos(p[3]) * side, z = p[2] - Math.sin(p[3]) * side, at = (u, v) => { const y = C.floorAt(u, v, p[1] + .5); return Math.abs(y - p[1]) < .8 ? y : p[1]; };
    if (Math.abs(C.floorAt(x, z, p[1] + .5) - p[1]) > .6) return null; const dx = Math.sin(p[3]) * .15, dz = Math.cos(p[3]) * .15, a = at(x + dx, z + dz), b = at(x - dx, z - dz);
    o.position.set(x, Math.max((a + b) / 2, at(x, z)) + .035, z); o.rotation.set(Math.atan2(b - a, .3), p[3] + Math.PI, 0); o.updateMatrix(); return o.matrix.clone(); };
  return { m, hide() { m.visible = false; }, draw(seek, now, T) {
    m.visible = !!(now && now.L); if (!m.visible) return; if (now.L !== L) { L = now.L; laid.clear(); } const end = L[L.length - 1][3]; let k = 0;
    for (let i = Math.ceil((now.s + .5) / GAP); k < N; i++) {
      const s = i * GAP, d = s - now.s; if (s > end || d > 17) break; if (!laid.has(i)) laid.set(i, lay(seek, now, s, i % 2)); const q = laid.get(i); if (!q) continue;
      const w = ((s - T * 2.4) % 9 + 9) % 9, l = 1.5 * (.5 + 1.05 * Math.exp(-w * w * .5) + .5 * Math.exp(-((9 - w) ** 2) * 1.2)) * clamp((17 - d) / 5) * clamp(d / 1.6); // light runs along them, away from you
      m.setMatrixAt(k, q); m.setColorAt(k++, col.setRGB(l, .74 * l, .38 * l)); }
    m.count = k; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } };
}

// Raven's road: a map of the places you have found. Choose one, and you are there.
function makeRoad(C) {
  const box = document.getElementById('road'), body = document.getElementById('road-body'), stood = {}; let look = 0;
  const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  // The floors of a spot, from the lowest up.
  const floors = (x, z) => { const o = []; for (let y = LV.cap + 9; y > -60; y -= .9) { const f = C.floorAt(x, z, y); if (f > -60 && f < y + .5 && (!o.length || f < o[0] - .3)) o.unshift(f); } return o; };
  const good = (i, x, y, z) => !C.blocked(x, z, y, 1) && PLACES[i].t({ x, y, z }) && Math.abs(C.floorAt(x, z, y + .3) - y) < .4;
  // Where you stood when you were there. For places found before there was this magic: a free spot near the middle of the place, best one that can be walked to from the start.
  let home = null; const guess = {};
  function spot(i) {
    if (stood[i]) { const [x, y, z] = stood[i]; if (good(i, x, y, z)) return stood[i]; } if (guess[i] && good(i, ...guess[i])) return guess[i]; const m = C.marks[i]; if (!m) return null; home = home || C.home();
    for (const walk of [1, 0]) for (let r = 0; r < 10; r += .5) for (let a = 0; a < (r ? 14 : 1); a++) { const x = m[0] + Math.cos(a * .449) * r, z = m[1] + Math.sin(a * .449) * r; for (const y of floors(x, z)) if (good(i, x, y, z) && (!walk || C.walked(home, x, z, y))) return guess[i] = [x, y, z]; } return null;
  }
  const open = () => !box.hidden;
  return { stood, spot, open, close() { box.hidden = true; },
    load(s) { if (s && typeof s === 'object') for (const i in s) if (PLACES[i] && Array.isArray(s[i]) && s[i].length === 3 && s[i].every(Number.isFinite)) stood[i] = s[i]; },
    step(dt) { if ((look -= dt) > 0 || C.P.air) return; look = .4; const { x, y, z } = C.P; for (const i of C.found) if (!stood[i] && good(i, x, y, z)) stood[i] = [x, y, z].map(v => Math.round(v * 100) / 100); },
    show() {
      body.textContent = ''; const map = E('div', 'roadmap'), list = E('ol', 'roadlist'), c = E('canvas'); c.width = 456; c.height = 540; C.paint(c); map.append(c); let n = 0, first = null;
      for (const i of [...C.found].sort((a, b) => a - b)) { n++; const m = C.marks[i], q = spot(i), wet = !q || C.wet(q), go = () => { C.go(q, PLACES[i].n); }, li = E('li'), b = E('button', '', PLACES[i].n); b.disabled = wet; if (wet) b.append(E('i', '', q || LV.n === 5 ? 'under water' : 'not now')); b.onclick = go; b.dataset.i = i; li.append(b); list.append(li); if (!first && !b.disabled) first = b;
        if (m) { const d = E('button', 'roaddot', n); d.tabIndex = -1; d.title = PLACES[i].n; d.setAttribute('aria-label', PLACES[i].n); d.disabled = b.disabled; d.style.left = (m[0] - C.MX) / C.MW * 100 + '%'; d.style.top = (m[1] - C.MZ) / C.MH * 100 + '%'; d.onclick = go; d.onmouseenter = () => b.classList.add('here'); d.onmouseleave = () => b.classList.remove('here'); b.onmouseenter = b.onfocus = () => d.classList.add('here'); b.onmouseleave = b.onblur = () => d.classList.remove('here'); map.append(d); } }
      body.append(map, n ? list : E('p', 'note', 'You have not found a place here yet.')); box.hidden = false; (first || document.getElementById('road-x')).focus();
    } };
}
