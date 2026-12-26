// woman7.js: the woman who turns round and screams, then runs with the others. Shape, bones and the pose of the scream: woman-data.js. Movement: moves.js.
// Fear is a second picture of her face; it comes with the open mouth.
const WOMAN_VS = SKIN_VS.replace('uB[12]', 'uB[26]').replace('attribute vec4 bi,bw;', 'attribute vec4 bi,bw;attribute vec3 mo;uniform float uM;').replace('vec3 r0=position;', 'vec3 r0=position+mo*uM;'), PI7 = Math.PI;
function makeWoman(scene, [X, Z], look) {
  const d = WOMAN_DATA, J = d.J, names = d.names, V3 = THREE.Vector3, Q4 = THREE.Quaternion, g = PEOPLE.geo(d, .56), m = mat(PEOPLE.tex(d), { raw: 1, double: 1 }), uF = PEOPLE.face(m, d);
  m.vertexShader = WOMAN_VS; Object.assign(m.uniforms, { uB: { value: names.map(() => new THREE.Matrix4()) }, uM: { value: 0 }, uLong: { value: new THREE.Vector2(0, 0) } }); temple7(m);
  const G = new THREE.Group(), me = new THREE.Mesh(g, m), B = {}; me.frustumCulled = false; G.add(me); scene.add(G);
  names.forEach((k, i) => { const b = B[k] = new THREE.Group(), p = d.par[i], q = p ? J[p] : [0, 0, 0]; b.position.set(J[k][0] - q[0], J[k][1] - q[1], J[k][2] - q[2]); (p ? B[p] : G).add(b); });
  const o = { hip: B.pelvis, chest: B.chest, head: B.head, x: new THREE.Group() }; for (const s of ['R', 'L']) Object.assign(o, { ['up' + s]: B['upperarm.' + s], ['lo' + s]: B['forearm.' + s], ['ul' + s]: B['thigh.' + s], ['ll' + s]: B['shin.' + s] });
  const inv = new THREE.Matrix4(), T0 = new THREE.Matrix4(), sync = () => { G.updateMatrixWorld(true); inv.copy(G.matrixWorld).invert(); names.forEach((n, k) => { m.uniforms.uB.value[k].multiplyMatrices(inv, B[n].matrixWorld).multiply(T0.makeTranslation(-J[n][0], -J[n][1], -J[n][2])); }); };
  const e1 = new THREE.Euler(), q1 = new Q4(), turn = (b, x, y, z) => b.quaternion.multiply(q1.setFromEuler(e1.set(x, y, z, 'YXZ')));
  // The model stands with her arms a little away from the body, the recorded movements begin with hanging arms: this turns the one into the other.
  const HANG = {}; for (const k in d.hang) { const r = d.hang[k]; HANG[k] = new Q4().setFromRotationMatrix(new THREE.Matrix4().set(r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, 0, 0, 0, 1)); }
  const hang = () => { for (const s of ['R', 'L']) { const u = HANG['up' + s], l = HANG['lo' + s]; o['up' + s].quaternion.multiply(u); o['lo' + s].quaternion.premultiply(q1.copy(u).invert()).multiply(l); } };
  const POSE = Object.entries(d.pose).filter(([k, q]) => B[k] && q.length === 4 && !/thigh|foot/.test(k)).map(([k, q]) => [B[k], new Q4(...q)]);
  const mk = new Batch(), ov = (r, a) => { const x = Math.sin(a) * r * .080, y = Math.cos(a) * r * .115; return [x, y, Math.sqrt(Math.max(0, 1 - r * r * .92)) * .062 + Math.max(0, 1 - Math.abs(x) / .016) * clamp((.02 - y) / .05) * clamp((y + .045) / .02) * .016]; }, R = [1, .6, 0], n = 10;
  for (let i = 0; i < 2; i++) for (let k = 0; k < n; k++) { const a = k / n * 6.2832, b = (k + 1) / n * 6.2832; quad(mk, ov(R[i], a), ov(R[i + 1], a), ov(R[i + 1], b), ov(R[i], b), [[0, 0], [0, 1], [1, 1], [1, 0]], { sky: 0, tint: [.86, .82, .73] }); }
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832, b = (k + 1) / 6 * 6.2832, z = ov(.4, s * 1.2)[2], q = t => [s * .031 + Math.sin(t) * .0185, .013 + Math.cos(t) * .0125, z + .004]; quad(mk, q(a), [s * .031, .013, z + .006], [s * .031, .013, z + .006], q(b), [[0, 0], [0, 1], [1, 1], [1, 0]], { sky: 0, tint: [.006, .006, .008] }); }
  const mask = new THREE.Mesh(mk.geo(), temple7(mat(TEX.white, { raw: 1, double: 1 }))); mask.frustumCulled = false; scene.add(mask); let mt = -1; const from = new V3(), q0 = new Q4(), fq = new Q4(), I = new Q4();
  const back = Math.atan2(X - look[0], Z - look[1]), home = new V3(X, 0, Z); let on = true;
  const S = { G, o, B, m, head: new V3(X, 1.62, Z), show(a) { on = a; G.visible = mask.visible = a; }, reset() { mt = -1; },
    step(t, T, scream, run, a) {
      if (!on) return; for (const k of names) B[k].quaternion.identity(); const go = a && a.st > 0, qs = MOVES.put(o, 'stand', (T / MOVES.sec('stand')) % 1), tn = smooth((t - .10) / .78), hu = smooth((t - .34) / .62), cry = clamp((t - scream + .06) / .14) * (1 - smooth((t - scream - 1.33) / .5) * .4), sh = cry * (1 - smooth((t - scream - 1.2) / .4)) * Math.sin(T * 41) * .014; let h = qs;
      if (go) { h = MOVES.put(o, ['run1', 'run2', 'run3'][a.clip] || 'run1', a.ph % 1); G.position.set(a.x, 0, a.z); G.rotation.y = a.yaw; }
      else { G.position.copy(home); G.rotation.y = back + PI7 * tn; const st = Math.sin(tn * Math.PI) * .10; for (const [u, l, s] of [['ulR', 'llR', 1], ['ulL', 'llL', -1]]) { turn(o[u], -st * (1 + s) * 1.6 + hu * .05 * s, 0, hu * .04 * -s); turn(o[l], st * (1 + s) * 2.4 + hu * .08, 0, 0); } }
      hang(); const keep = go ? 1 - smooth((t - run - .3) / 1.2) : 1, k = hu * keep; o.hip.position.set(J.pelvis[0] + h[0], J.pelvis[1] + h[1] - (go ? 0 : hu * .035), J.pelvis[2]);
      o.chest.quaternion.slerp(I, k * .8); for (const [b, q] of POSE) b.quaternion.slerp(q, k); turn(B.spine, (.06 * hu - .10 * cry) * keep, 0, sh * 1.5); turn(o.chest, 0, sh, sh); // the hands stay on the head: what shakes is the whole upper body
      if (!go && t > -5 && t < .1 + .8) turn(o.head, 0, Math.sin(clamp((t + .25) / .7) * Math.PI) * .5 * (1 - k), 0);
      m.uniforms.uM.value = go ? lerp(.25, 1, keep) : lerp(0, 1, cry); uF.value = Math.max(PEOPLE.scared(m.uniforms.uM.value), go ? .8 : hu * .8 * keep); sync(); S.head.set(0, .12, .06); o.head.localToWorld(S.head);
      const face = q => { q.set(0, .092, .098); o.head.localToWorld(q); }; if (t < .40) { mt = -1; face(mask.position); o.head.getWorldQuaternion(mask.quaternion); } else { if (mt < 0) { mt = t; face(from); o.head.getWorldQuaternion(q0); } const u = t - mt, fall = .56, y = from.y - 4.9 * u * u - .2 * u, k2 = Math.min(1, u / fall); mask.position.set(from.x + (.42 * k2 + .10 * clamp((u - fall) / .3)) * Math.sin(G.rotation.y + .5), Math.max(u > fall ? .02 + .10 * Math.max(0, Math.sin((u - fall) / .26 * Math.PI)) * (u < fall + .26 ? 1 : 0) : .02, y), from.z + (.42 * k2 + .10 * clamp((u - fall) / .3)) * Math.cos(G.rotation.y + .5)); fq.setFromEuler(new THREE.Euler(-Math.PI / 2 + .05, .9, .0)); mask.quaternion.slerpQuaternions(q0, fq, clamp(u / (fall + .2))); }
    } };
  S.step(-9, 0, 1, 3, null); return S;
}
