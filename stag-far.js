// stag-far.js: the stag of menu-stag.js out in the forest. It grazes, lifts its head, and walks off between the trees.
// makeFarStag() gives { G, step, to, yaw, nod }: put G on the ground, choose a movement, call step.
function makeFarStag(size = .44) {
  const raw = (s, A) => new A(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), F = (s, A, k) => Float32Array.from(raw(s, A), v => v * k), D = STAG_DATA, n = D.names.length, m = D.move.length;
  const rest = F(D.pos, Int16Array, 1 / 6000), N = rest.length / 3, g = new THREE.BufferGeometry(), pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), at = k => D.names.indexOf(k), A = (k, a, c) => g.setAttribute(k, new THREE.BufferAttribute(a, c));
  A('position', rest, 3); g.setIndex(new THREE.BufferAttribute(raw(D.idx, Uint16Array), 1)); g.computeVertexNormals(); const rn = g.attributes.normal.array.slice();
  A('position', pos, 3); A('normal', nor, 3); A('tint', F(D.tint, Uint8Array, 1.5 / 255), 3); A('uv', new Float32Array(N * 2), 2); A('sky', new Float32Array(N).fill(1), 1);
  const G = new THREE.Group(), M0 = mat(TEX.white, { raw: 1 }), me = new THREE.Mesh(g, M0); M0.uniforms.uFar = { value: 40 }; me.frustumCulled = false; me.scale.setScalar(size); G.add(me); G.visible = false;
  const clips = {}; for (const k in D.clips) { const c = D.clips[k]; clips[k] = { n: c.n, t: c.t, q: F(c.q, Int16Array, 1 / 32767), p: F(c.p, Int16Array, 1 / 5000) }; }
  const inv = raw(D.inv, Float32Array), J = raw(D.j, Uint8Array), W = F(D.w, Uint8Array, 1 / 255), q = new Float32Array(n * 4), p = new Float32Array(m * 3), q0 = q.slice(), p0 = p.slice(), M = new Float32Array(n * 12), L = new Float32Array(n * 12), MU = new Float32Array(12);
  const bend = { [at('Neck1')]: .16, [at('Neck2')]: .22, [at('Neck3')]: .27, [at('Head')]: .35 }, ears = [at('EarL'), at('EarR')], tail = at('Tail1'), Qa = new THREE.Quaternion(), Qb = new THREE.Quaternion(), Ma = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
  const S = { G, far: M0.uniforms.uFar, clip: 'eat', t: 2.5, mix: 1, len: .5, yaw: 0, nod: 0, len0: k => clips[k].t };
  const mul = (A, a, B, b, O, o) => { for (let i = 0; i < 3; i++) { const x = A[a + i * 4], y = A[a + i * 4 + 1], z = A[a + i * 4 + 2]; for (let k = 0; k < 4; k++) MU[i * 4 + k] = x * B[b + k] + y * B[b + 4 + k] + z * B[b + 8 + k] + (k === 3 ? A[a + i * 4 + 3] : 0); } O.set(MU, o); };
  S.to = (clip, t = 0, len = .5) => { q0.set(q); p0.set(p); S.clip = clip; S.t = t; S.mix = 0; S.len = len; };
  // alert: 0 to 1, the ears turn forward
  S.step = (dt, T, alert = 0) => {
    const c = clips[S.clip]; S.t += dt; if (S.clip === 'eat') { if (S.t > 7.9 && S.t < 8) S.to('eat', 2.35, .6); S.t = Math.min(S.t, c.t); } else S.t %= c.t; S.mix = Math.min(1, S.mix + dt / S.len);
    const f = clamp(S.t / c.t) * (c.n - 1), i = Math.min(c.n - 2, f | 0), u = f - i, k = smooth(S.mix), a = i * n * 4, b = a + n * 4;
    const blend = (A, x, B, y, w, j) => { const d = A[x] * B[y] + A[x + 1] * B[y + 1] + A[x + 2] * B[y + 2] + A[x + 3] * B[y + 3] < 0 ? -1 : 1; let l = 0; for (let e = 0; e < 4; e++) { const v = A[x + e] * (1 - w) + B[y + e] * d * w; q[j + e] = v; l += v * v; } l = 1 / Math.sqrt(l); for (let e = 0; e < 4; e++) q[j + e] *= l; };
    for (let j = 0; j < n * 4; j += 4) { blend(c.q, a + j, c.q, b + j, u, j); if (k < 1) blend(q0, j, q, j, k, j); }
    for (let j = 0; j < m * 3; j++) { const v = lerp(c.p[i * m * 3 + j], c.p[(i + 1) * m * 3 + j], u); p[j] = k < 1 ? lerp(p0[j], v, k) : v; }
    for (let j = 0; j < n; j++) {
      const mv = D.move.indexOf(j), r = D.rest[j], tx = mv < 0 ? r[0] : p[mv * 3], ty = mv < 0 ? r[1] : p[mv * 3 + 1], tz = mv < 0 ? r[2] : p[mv * 3 + 2], e = ears.indexOf(j), o = j * 12, P = D.parent[j]; Qa.set(q[j * 4], q[j * 4 + 1], q[j * 4 + 2], q[j * 4 + 3]);
      if (e >= 0) Qa.multiply(Qb.setFromAxisAngle(Y, (alert * .5 + (1 - alert) * Math.max(0, Math.sin(T * (1.3 + e * .27) + e * 2) - .86) * 4 * Math.sin(T * 31)) * (e ? -1 : 1))); if (j === tail) Qa.multiply(Qb.setFromAxisAngle(Z, Math.max(0, Math.sin(T * .9) - .8) * 2.4 * Math.sin(T * 19)));
      const E = Ma.makeRotationFromQuaternion(Qa).elements, l = [E[0], E[4], E[8], tx, E[1], E[5], E[9], ty, E[2], E[6], E[10], tz]; if (P < 0) M.set(l, o); else mul(M, P * 12, l, 0, M, o);
      const h = bend[j]; if (h) { const y = S.yaw * h, c = Math.cos(y), d = Math.sin(y), cb = Math.cos(S.nod * h), sb = Math.sin(S.nod * h); for (let i = 0; i < 3; i++) { const x = M[o + i], y1 = cb * M[o + 4 + i] - sb * M[o + 8 + i], z1 = sb * M[o + 4 + i] + cb * M[o + 8 + i]; M[o + i] = c * x + d * z1; M[o + 4 + i] = y1; M[o + 8 + i] = c * z1 - d * x; } }
      mul(M, o, inv, o, L, o);
    }
    for (let i = 0; i < N; i++) { const a = i * 3, x = rest[a], y = rest[a + 1], z = rest[a + 2], u = rn[a], v = rn[a + 1], w = rn[a + 2]; let X = 0, Y = 0, Z = 0, A = 0, B = 0, C = 0; for (let e = 0; e < 4; e++) { const k = W[i * 4 + e]; if (!k) continue; const o = J[i * 4 + e] * 12; X += k * (L[o] * x + L[o + 1] * y + L[o + 2] * z + L[o + 3]); Y += k * (L[o + 4] * x + L[o + 5] * y + L[o + 6] * z + L[o + 7]); Z += k * (L[o + 8] * x + L[o + 9] * y + L[o + 10] * z + L[o + 11]); A += k * (L[o] * u + L[o + 1] * v + L[o + 2] * w); B += k * (L[o + 4] * u + L[o + 5] * v + L[o + 6] * w); C += k * (L[o + 8] * u + L[o + 9] * v + L[o + 10] * w); } pos[a] = X; pos[a + 1] = Y; pos[a + 2] = Z; nor[a] = A; nor[a + 1] = B; nor[a + 2] = C; }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  return S;
}
