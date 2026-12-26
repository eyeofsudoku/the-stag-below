// ring.js: nine people who hold hands around a closed hole. They turn from right to left, and every face stays on you.
// Each one falls after ten hits of the blue energy; the others close the ring again. When the last one falls, the lid breaks away.
// Bodies: folk-data.js. Recorded steps and falls: ring-moves.js. Cries: beasts.mp3 (CC0, see README).
// uL: lying down. The robe settles on the floor instead of going through it.
const FOLK_VS = SKIN_VS.replace('attribute vec4 bi,bw;', 'attribute vec4 bi,bw;attribute vec3 mo;uniform float uM,uE,uL;').replace('vec3 n=mat3(sk)*normal;', 'vec3 n=mat3(sk)*normal; if(uL>0.){ vec4 lg=step(6.5,bi)*step(bi,vec4(10.5))*bw; p.y=mix(p.y,max(p.y*(1.-.45*(lg.x+lg.y+lg.z+lg.w)),.02),uL); }').replace('vec3 r0=position;', 'vec3 r0=position+mo*uM;').replace('t*min(l,vec3(1.15));', 't*min(l,vec3(1.15))+vec3(.10,.34,.85)*uE*(.35+.65*fract(sin(dot(floor(position*22.),vec3(12.9,78.2,37.7))+floor(uTime*24.))*43758.5));');
function makeFolk(i) {
  const d = FOLK_DATA[i], J = d.J, g = PEOPLE.geo(d, .45), t = PEOPLE.tex(d);
  const m = mat(t, { raw: 1, double: 1 }), uF = PEOPLE.face(m, d); m.vertexShader = FOLK_VS; Object.assign(m.uniforms, { uB: { value: Array.from({ length: 12 }, () => new THREE.Matrix4()) }, uM: { value: 0 }, uE: { value: 0 }, uL: { value: 0 } });
  const G = new THREE.Group(), me = new THREE.Mesh(g, m); me.frustumCulled = false; G.add(me); const names = ['hip', 'chest', 'head', 'upR', 'loR', 'upL', 'loL', 'ulR', 'llR', 'ulL', 'llL', 'x'], par = { chest: 'hip', head: 'chest', upR: 'chest', loR: 'upR', upL: 'chest', loL: 'upL', ulR: 'hip', llR: 'ulR', ulL: 'hip', llL: 'ulL', x: 'head' }, o = {};
  for (const k of names) { const b = o[k] = new THREE.Group(), q = par[k] ? J[par[k]] : [0, 0, 0]; b.position.set(J[k][0] - q[0], J[k][1] - q[1], J[k][2] - q[2]); (par[k] ? o[par[k]] : G).add(b); }
  const inv = new THREE.Matrix4(), T0 = new THREE.Matrix4(), hand = J.hand, leg = J.ulL[1] - .08;
  // where a closed hand is, seen from the elbow, for each side
  const grip = { R: new THREE.Vector3(hand[0] - J.loR[0], hand[1] - J.loR[1], hand[2] - J.loR[2]), L: new THREE.Vector3(-hand[0] - J.loL[0], hand[1] - J.loL[1], hand[2] - J.loL[2]) };
  return { G, o, J, d, leg, grip, H: d.H, uM: m.uniforms.uM, uE: m.uniforms.uE, uL: m.uniforms.uL, sync() { uF.value = PEOPLE.scared(m.uniforms.uM.value); G.updateMatrixWorld(true); inv.copy(G.matrixWorld).invert(); names.forEach((n, k) => { m.uniforms.uB.value[k].multiplyMatrices(inv, o[n].matrixWorld).multiply(T0.makeTranslation(-J[n][0], -J[n][1], -J[n][2])); }); } };
}
let RING5 = null; // the circle, once the level has started
function makeRing(C) {
  const { P, cam, scene, snd, LX, ev } = C, H = HOLE, NEED5 = 10, V3 = THREE.Vector3, Q4 = THREE.Quaternion, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
  const fx = 'chanting'; let T = 0, TH = 0, phase = 0, open = 0, openT = -1, close = 0, met = false, aloneT = 0, jolt = 0, stepN = 0;
  const F = FOLK_DATA.map((_, i) => { const S = makeFolk(i); scene.add(S.G); return { S, i, a: i / 9 * TAU, x: 0, z: 0, yaw: 0, hits: 0, shock: 0, amp: 0, on: true, hp: NEED5, aimed: 0, big: 1.6, folk: true, G: { position: new V3() }, w: { R: 0, L: 0 }, fall: null, mouth: .1, seed: i * 7.31, jx: 0, jz: 0, side: 0, twitch: 0, at: { R: new V3(), L: new V3() } }; });
  let ring = [...F]; const alive = () => ring.length;

  /* ---------- the lid: nine stone leaves over the hole ---------- */
  const lid = [], crack = []; { const n = 9, r = H.r + .07; for (let i = 0; i < n; i++) { const b = new Batch(), a0 = i / n * TAU + .012, a1 = (i + 1) / n * TAU - .012, am = (a0 + a1) / 2, cx = Math.sin(am) * r * .6, cz = Math.cos(am) * r * .6, p = (a, q, y) => [Math.sin(a) * q - cx, y, Math.cos(a) * q - cz], m = 3;
      for (let k = 0; k < m; k++) { const a = lerp(a0, a1, k / m), c = lerp(a0, a1, (k + 1) / m); for (const [q0, q1] of [[0, .5], [.5, 1]]) { quad(b, p(a, r * q0, 0), p(a, r * q1, 0), p(c, r * q1, 0), p(c, r * q0, 0), [[k / m, q0], [k / m, q1], [(k + 1) / m, q1], [(k + 1) / m, q0]], { sky: 0, tint: [1.02, .96, .86], n: [0, 1, 0] }); } quad(b, p(a, r, -.26), p(c, r, -.26), p(c, r, 0), p(a, r, 0), [[0, 0], [.4, 0], [.4, .2], [0, .2]], { sky: 0, tint: [.6, .56, .5] }); }
      for (const [a, s] of [[a0, 1], [a1, -1]]) { const q = [p(a, 0, -.26), p(a, r, -.26), p(a, r, 0), p(a, 0, 0)]; if (s < 0) q.reverse(); quad(b, ...q, [[0, 0], [1, 0], [1, .2], [0, .2]], { sky: 0, tint: [.55, .5, .45] }); }
      const g = new THREE.Mesh(b.geo(), MAT.carved); g.position.set(H.x + cx, H.y, H.z + cz); scene.add(g); lid.push({ g, v: 0, t: 0, am, y0: H.y });
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(.045, r * .97), new THREE.MeshBasicMaterial({ color: 0x9cc4ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); gl.geometry.rotateX(-Math.PI / 2); gl.geometry.translate(0, 0, r * .485); gl.rotation.y = i / n * TAU; gl.position.set(H.x, H.y + .012, H.z); scene.add(gl); crack.push(gl); } }
  const plug = { x0: H.x - H.r, x1: H.x + H.r, y0: H.y - .5, y1: H.y, z0: H.z - H.r, z1: H.z + H.r, hid: 1 }; boxes.push(plug);
  /* ---------- light ---------- */
  const lam = (x, y, z, r, c) => { const l = { x, y: -199, z, r, c, g: 0, yy: y }; LX.push(l); return l; }, hallL = LX.filter(q => LIGHTS.includes(q) && q.y > 0 && HR(q.x, q.z) < 18), up = lam(H.x, H.y + .9, H.z, 6.5, [.45, .68, 1.3]), zap = lam(0, 0, 0, 7, [.3, .75, 1.7]), room = [lam(H.x, H.low + 4.1, H.z, 9, [.5, .66, 1.15]), lam(H.x + 3, H.low + 2.1, H.z + 3, 8.5, [1.2, .62, .26]), lam(H.x - 3, H.low + 2.1, H.z - 3.2, 8.5, [.42, .60, 1.15]), lam(H.x, H.y - 5, H.z, 6, [.4, .55, 1])]; let below = false;
  const beamM = new THREE.Mesh(new THREE.CylinderGeometry(H.r * 1.25, H.r * .92, 5.4, 18, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k;void main(){gl_FragColor=vec4(vec3(.32,.5,.95)*k*pow(1.-u.y,2.2)*.42,1.);}' })); beamM.position.set(H.x, H.y + 2.7, H.z); beamM.visible = false; beamM.renderOrder = 6; scene.add(beamM);
  // jagged little arcs of electricity
  const SEG = 96, ap = new Float32Array(SEG * 6), ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.BufferAttribute(ap, 3)); const arcs = new THREE.LineSegments(ag, new THREE.LineBasicMaterial({ color: 0xa8e4ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); arcs.frustumCulled = false; arcs.renderOrder = 8; scene.add(arcs); let an = 0;
  const arc = (a, b, k = .12) => { let q = a.clone(); const n = 5; for (let i = 1; i <= n && an < SEG; i++) { const p = a.clone().lerp(b, i / n); if (i < n) p.add(new V3((Math.random() - .5) * k * 2, (Math.random() - .5) * k * 2, (Math.random() - .5) * k * 2)); ap.set([q.x, q.y, q.z, p.x, p.y, p.z], an * 6); an++; q = p; } };

  /* ---------- sound ---------- */
  const SND = (() => {
    let X = null, bus = null, gate, vs = [], next = 0, line = 0, buf = null, cries, nb, last = -1, beat = null, REC = null; const S = {}, rec = () => REC && REC.ready();
    // Nine voices: low ones a rubbing semitone apart, the middle a tritone above, the high ones on quarter tones. [semitones from D3, gain, formant group]
    const PART = [[12.5, .5, 2], [-12, 1, 0], [13.6, .45, 2], [-11, .95, 0], [0, .8, 1], [6.4, .6, 1], [14.7, .4, 2], [-5.8, .85, 0], [7.3, .6, 1]];
    // one phrase: [steps, seconds, vowel]. In the spirit of plainsong, but every end slides away instead of coming to rest.
    const LINE = [[[0, 1.5, 'o'], [1, .8, 'o'], [0, .8, 'o'], [-2, 1.4, 'u'], [-1.5, 2.6, 'a']], [[0, 1, 'e'], [3, .9, 'a'], [1, .8, 'a'], [0, 1, 'o'], [1.4, 3, 'i']], [[-2, 1.2, 'u'], [0, .8, 'o'], [1, 1.6, 'a'], [6, 2.4, 'a'], [5.3, 1.6, 'e']], [[0, 1, 'o'], [1, .6, 'o'], [-1, .8, 'u'], [-3.5, 3.2, 'u']]], VOW = { a: [640, 1080, 2500], o: [420, 780, 2500], u: [330, 620, 2400], e: [450, 1750, 2600], i: [300, 2150, 2900] };
    const hz = s => 146.83 * 2 ** (s / 12);
    S.start = () => {
      const c = snd.ctx && snd.ctx(); if (X || !c) return; X = c.A; nb = c.nb; REC = makeCircleVoices(X, c, F); bus = X.createGain(); bus.gain.value = 0; const sq = X.createWaveShaper(), cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cv[i] = Math.tanh(x * 1.6) / Math.tanh(1.6); } sq.curve = cv; const lim = X.createDynamicsCompressor(); lim.threshold.value = -20; lim.knee.value = 6; lim.ratio.value = 20; lim.attack.value = .004; lim.release.value = .2; const lp = X.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400; const dg = X.createGain(), wg = X.createGain(); dg.gain.value = .42; wg.gain.value = .55; bus.connect(sq).connect(lp).connect(lim); lim.connect(dg).connect(c.dry); lim.connect(wg).connect(c.wet);
      gate = [0, 1, 2].map(k => { const inp = X.createGain(), f = [0, 1, 2].map(j => { const b = X.createBiquadFilter(), g = X.createGain(); b.type = 'bandpass'; b.Q.value = [7, 8, 14][j]; b.frequency.value = VOW.o[j] * (1 + k * .07); g.gain.value = [1, .62, .2][j]; inp.connect(b).connect(g).connect(bus); return b; }); const body = X.createBiquadFilter(), bg = X.createGain(); body.type = 'lowpass'; body.frequency.value = 300; bg.gain.value = .13; inp.connect(body).connect(bg).connect(bus); return { inp, f, k }; });
      vs = PART.map(([s, g, k], i) => { const o = X.createOscillator(), v = X.createOscillator(), vg = X.createGain(), e = X.createGain(), br = X.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(s); v.frequency.value = 4.1 + i * .23; vg.gain.value = hz(s) * .009; v.connect(vg).connect(o.frequency); e.gain.value = F[i].on ? g * .24 : 0; br.gain.value = 1; o.connect(e).connect(br).connect(gate[k].inp); o.start(); v.start(); return { o, e, br, s, g, i }; });
      // two thin tones that rub against each other, far back: what makes it hurt a little
      beat = X.createGain(); beat.gain.value = .012; for (const q of [1864, 1893, 2637]) { const o = X.createOscillator(); o.frequency.value = q; o.connect(beat); o.start(); } beat.connect(bus);
      cries = X.createGain(); const cl = X.createDynamicsCompressor(); cl.threshold.value = -16; cl.ratio.value = 12; cl.attack.value = .003; const cd = X.createGain(), cw = X.createGain(); cd.gain.value = .34; cw.gain.value = .5; cries.connect(cl); cl.connect(cd).connect(c.dry); cl.connect(cw).connect(c.wet); next = X.currentTime + .1;
      fetch('beasts.mp3' + FRESH).then(r => r.ok ? r.arrayBuffer() : null).then(a => a && X.decodeAudioData(a)).then(b => { buf = b; }).catch(() => {});
    };
    S.step = (g, solo, dread) => { if (!X) return; const t = X.currentTime; REC.step(g, solo); if (rec()) g = 0; bus.gain.setTargetAtTime(g, t, .25); beat.gain.setTargetAtTime(.004 + .010 * dread, t, .5); if (t < next - .15) return;
      const L = LINE[line++ % LINE.length]; let q = Math.max(t + .02, next); for (const [s, d, v] of L) { const end = s === L[L.length - 1][0]; for (const w of vs) { const off = Math.random() * .09 + w.i * .012, drift = end ? (w.i % 2 ? 1 : -1) * (.35 + w.i * .13) : 0; w.o.frequency.setTargetAtTime(hz(w.s + s * (w.s > 3 && w.s < 9 ? -.5 : 1)), q + off, solo ? .16 : .07); if (drift) w.o.frequency.setTargetAtTime(hz(w.s + s + drift), q + off + d * .45, d * .3); } gate.forEach(z => z.f.forEach((b, j) => b.frequency.setTargetAtTime(VOW[v][j] * (1 + z.k * .07), q, .1))); q += d; } next = q + (solo ? 1.3 : .25); };
    S.silence = i => { if (vs[i]) vs[i].e.gain.setTargetAtTime(0, X.currentTime, .05); };
    S.choke = (i, d) => { if (REC) REC.choke(i); if (vs[i]) { const t = X.currentTime, g = vs[i].br.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, .01); g.setTargetAtTime(1, t + d, .25); } };
    S.solo = i => { if (vs[i]) vs[i].e.gain.setTargetAtTime(.5, X.currentTime, 1.5); };
    // An animal's cry, broken up by the current.
    S.cry = (i, d, death) => { if (!X || !buf) return; let k = death ? 12 : 0; if (!death) { do k = Math.random() * 12 | 0; while (k === last); last = k; } const cut = k === 12 ? [16.8, 2.1] : [k * 1.4, 1.25], t = X.currentTime, rate = (death ? [.62, .42, .7, .36, .48, .58, .66, .4, .55] : [.92, .58, .98, .5, .66, .84, 1.06, .54, .8])[i] * (.94 + Math.random() * .12);
      const one = (cut, rate, g, wait) => { const s = X.createBufferSource(), e = X.createGain(), lp = X.createBiquadFilter(), am = X.createGain(), lf = X.createOscillator(), lg = X.createGain(), D = cut[1] / rate; s.buffer = buf; s.playbackRate.value = rate; lp.type = 'lowpass'; lp.frequency.value = clamp(6500 - d * 190, 900, 6500); lf.type = 'square'; lf.frequency.value = 21 + Math.random() * 9; lg.gain.value = .34; am.gain.value = .62; lf.connect(lg).connect(am.gain); e.gain.value = g * clamp(1.1 - d / 34, .08, 1); s.connect(am).connect(lp).connect(e).connect(cries); const T1 = t + wait; s.start(T1, cut[0], cut[1]); lf.start(T1); lf.stop(T1 + D); lg.gain.setValueAtTime(.34, T1); lg.gain.linearRampToValueAtTime(.05, T1 + D * .8); if (death) s.playbackRate.setTargetAtTime(rate * .6, T1 + .5, .8); };
      one(cut, rate, .9, 0); if (death) one([(i % 12) * 1.4, 1.25], rate * .9, .8, .06); };
    const noise1 = (t, d, g, type, f, q, to = 'dry') => { const s = X.createBufferSource(), b = X.createBiquadFilter(), e = X.createGain(); s.buffer = nb; b.type = type; b.frequency.value = f; b.Q.value = q; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + Math.min(.02, d * .2)); e.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(e).connect(cries); s.start(t, Math.random() * 2, d + .05); };
    S.crackle = (d, n = 7) => { if (!X) return; const t = X.currentTime, k = clamp(1.1 - d / 30, .05, 1); if (REC.shot('zap', k * .8, n > 7 ? .8 : .9 + Math.random() * .22)) n = 2; for (let i = 0; i < n; i++) noise1(t + Math.random() * .45, .02 + Math.random() * .04, .32 * k, 'highpass', 2600 + Math.random() * 2600, .7); };
    S.thud = (g, f = 70) => { if (!X || g < .01) return; const t = X.currentTime; noise1(t, .16, g, 'lowpass', f * 2.2, .8); noise1(t + .02, .10, g * .35, 'bandpass', 420, .7); };
    S.stone = (g, d = .8) => { if (!X) return; const t = X.currentTime; noise1(t, d, g, 'bandpass', 170, .8); noise1(t, d * .8, g * .5, 'bandpass', 620, 1.2); };
    S.fall = d => { if (!X || !REC.shot('fall', clamp(1.1 - d / 28, 0, 1), .9 + Math.random() * .2)) S.thud(.5 * clamp(1.1 - d / 28), 62); };
    S.leaf = () => { if (X) S.stone(REC.lid() ? .12 : .34, .5); };
    S.far = () => { if (!X) return; const t = X.currentTime; for (let i = 0; i < 3; i++) noise1(t + i * .11, .5, .4 - i * .1, 'lowpass', 150, .9); };
    S.buf = () => !!buf; return S;
  })();

  /* ---------- posing ---------- */
  const v1 = new V3(), v2 = new V3(), v3 = new V3(), v4 = new V3(), q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), e1 = new THREE.Euler(0, 0, 0, 'YXZ');
  function reach(S, s, target, w, out = 0) { // turns one arm so that its hand comes to a point in the world
    if (w <= .001) return; const { o } = S, U = o['up' + s], L = o['lo' + s], c = o.chest, sg = s === 'R' ? -1 : 1, a = L.position.length(), b = S.grip[s].length(); v1.copy(target); c.worldToLocal(v1); v1.sub(U.position); const d = clamp(v1.length(), .12, (a + b) * .985); v1.normalize(); const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sa = Math.sqrt(1 - ca * ca); v2.set(sg * (.35 + out), -1, -.55); v2.addScaledVector(v1, -v2.dot(v1)).normalize(); // the elbow falls down and back
    v3.copy(v1).multiplyScalar(a * ca).addScaledVector(v2, a * sa); v4.copy(v1).multiplyScalar(d).sub(v3).normalize(); q1.setFromUnitVectors(v2.copy(L.position).normalize(), v3.normalize()); U.quaternion.slerp(q1, w); q2.copy(q1).invert(); v4.applyQuaternion(q2); q3.setFromUnitVectors(v2.copy(S.grip[s]).normalize(), v4.normalize()); L.quaternion.slerp(q3, w); }
  const shoulder = (S, s, v) => v.copy(S.o['up' + s].position).applyMatrix4(S.o.chest.matrixWorld);
  const jit = (f, k) => { const n = Math.floor(T * 27) + k * 13.7 + f.seed; return (Math.sin(n * 127.1) * 43758.5 % 1 + Math.sin(n * 311.7) * 1234.5 % 1) * .7; };
  function turnHead(f, k) { // the face keeps to the player as far as a neck allows
    const { o } = f.S; o.head.getWorldPosition(v1); const y = wrap(Math.atan2(cam.position.x - v1.x, cam.position.z - v1.z) - f.yaw), p = Math.atan2(cam.position.y - .05 - v1.y - .1, Math.hypot(cam.position.x - v1.x, cam.position.z - v1.z)); e1.set(clamp(-p, -.5, .75), clamp(y, -1.25, 1.25), .10 * Math.sin(T * .7 + f.seed)); q1.setFromEuler(e1); o.hip.getWorldQuaternion(q2); f.S.G.getWorldQuaternion(q3); o.chest.getWorldQuaternion(q2); q2.invert().multiply(q3).multiply(q1); o.head.quaternion.slerp(q2, k); }
  function stand(f, dt, slow) {
    const { S } = f, { o, J, leg } = S, sp = f.speed || 0, lat = f.lat || 0, k = clamp(Math.abs(sp) / .3); o.hip.position.set(0, J.hip[1], J.hip[2]);
    const m = RING_MOVES.pose(o, lat >= 0 ? 'right' : 'left', phase + f.i * .035), I = q1.identity().clone(); for (const n of ['ulR', 'llR', 'ulL', 'llL', 'hip', 'chest']) o[n].quaternion.slerp(I, 1 - k * (/^u|^l/.test(n) ? .95 : .7)); o.hip.position.y += (m.h - .97) * leg * k;
    const sw = Math.sin(T * .9 + f.i * .7); o.chest.rotateZ(.055 * sw); o.chest.rotateX(.04 + .02 * Math.sin(T * 1.8 + f.seed)); 
    for (const s of ['R', 'L']) { const g = s === 'R' ? -1 : 1; o['up' + s].quaternion.setFromEuler(e1.set(-.10, 0, g * .16)); o['lo' + s].quaternion.setFromEuler(e1.set(-.22, 0, 0)); }
    const A = f.amp; if (A > .01) { // the current runs through: back arched, arms flung stiff, knees giving way
      const j = k => jit(f, k) * A; o.hip.position.y -= .10 * A + Math.abs(j(1)) * .03; o.hip.rotateX(.05 * A + j(2) * .08); o.hip.rotateZ(j(3) * .10); o.chest.rotateX(-.42 * A + j(4) * .20); o.chest.rotateY(j(5) * .26); o.chest.rotateZ(j(6) * .16); for (const s of ['R', 'L']) { const g = s === 'R' ? -1 : 1, n = g > 0 ? 7 : 11; o['up' + s].quaternion.slerp(q1.setFromEuler(e1.set(-.55 + j(n) * .6, 0, g * (1.05 + j(n + 1) * .5))), Math.min(1, A * 1.2)); o['lo' + s].quaternion.slerp(q1.setFromEuler(e1.set(-1.15 + j(n + 2) * .7, 0, -g * .3)), Math.min(1, A * 1.2)); o['ul' + s].rotateX(-.28 * A + j(n + 3) * .2); o['ll' + s].rotateX(.5 * A + j(n + 4) * .22); } }
  }

  /* ---------- hits and falls ---------- */
  // How each one lies in the end, face down and quite still. Turns in radians: the head to one side; arms: [sideways lift, bend of the elbow]; legs: [apart, bend of the knee, foot turned out].
  const LIE = [
    { hd: 1.15, R: [2.35, .9], L: [.35, .15], r: [.10, .10, .9], l: [.22, .35, .7] }, { hd: -1.2, R: [.5, .3], L: [2.1, 1.1], r: [.20, .30, .6], l: [.06, .08, .9] }, { hd: 1.05, R: [.25, .1], L: [.45, .2], r: [.07, .10, .8], l: [.10, .12, .8] },
    { hd: -1.1, R: [2.7, .3], L: [.4, .3], r: [.24, .30, .7], l: [.05, .10, .9] }, { hd: 1.2, R: [1.5, 1.2], L: [2.3, 1.0], r: [.05, .08, .9], l: [.16, .2, .8] }, { hd: -1.15, R: [.3, .2], L: [2.75, .4], r: [.12, .1, .8], l: [.22, .32, .6] },
    { hd: 1.1, R: [2.2, 1.3], L: [2.2, 1.3], r: [.12, .12, .8], l: [.08, .1, .8] }, { hd: -1.2, R: [.9, .5], L: [.3, .15], r: [.08, .1, .9], l: [.2, .28, .7] }, { hd: 1.15, R: [2.5, .6], L: [1.1, .5], r: [.2, .26, .7], l: [.06, .1, .9] }];
  const LQ = {}, LN = ['hip', 'chest', 'head', 'upR', 'loR', 'upL', 'loL', 'ulR', 'llR', 'ulL', 'llL'], qe = (x, y, z, o = 'XYZ') => new Q4().setFromEuler(new THREE.Euler(x, y, z, o));
  function lying(f) { // the turns of the last pose, worked out once for each person
    if (LQ[f.i]) return LQ[f.i]; const p = LIE[f.i], q = LQ[f.i] = { hip: qe(1.57, 0, 0), chest: qe(-.03, 0, 0), head: qe(-.12, p.hd, 0) };
    for (const s of ['R', 'L']) { const g = s === 'R' ? -1 : 1, a = p[s], l = p[s.toLowerCase()]; q['up' + s] = qe(-.10, 0, g * a[0]); q['lo' + s] = qe(0, 0, g * a[1]); q['ul' + s] = qe(0, g * l[2] * .4, g * l[0]); q['ll' + s] = qe(l[1] * .5, g * l[2], 0); }
    return q; }
  function lay(f, t, twitch = 0) { // moment t of the fall, 0 to 1: the recorded fall first, then the body goes limp and ends face down
    const { S } = f, { o, J, leg } = S, q = f.fall, k = ease(clamp(t * 1.25)), m = RING_MOVES.pose(o, q.clip, t), jump = m.h > 1 ? 1 + (m.h - 1) * .2 : m.h, w = ease((t - .5) / .45), Q = lying(f), h0 = J.hip[1] + (jump - .97) * leg;
    for (const n of LN) o[n].quaternion.slerp(Q[n], n === 'hip' || n === 'chest' ? w : ease((t - .42) / .55));
    o.hip.position.set(m.x * leg * (1 - w), lerp(h0, .15, w), J.hip[2] + m.z * leg * (1 - w)); S.G.position.set(lerp(q.x0, q.x1, k), H.y - (q.drop || 0), lerp(q.z0, q.z1, k)); S.G.rotation.set(q.tilt || 0, q.yaw, 0); S.uL.value = q.drop ? 0 : w;
    if (t < .35) { const g = 1 - t / .35; o.chest.rotateX(jit(f, 4) * .3 * g); o.head.rotateX(-.3 * g + jit(f, 5) * .3 * g); } if (twitch > 0) { o.chest.rotateX(-Math.abs(jit(f, 5)) * .10 * twitch); o.head.rotateY(jit(f, 4) * .12 * twitch); for (const n of ['upR', 'loL']) o[n].rotateZ(jit(f, n.length) * .16 * twitch); } S.sync(); }
  function drop(f, quiet) { // the tenth hit
    if (!f.on) return; f.on = false; f.hp = 0; const n = ring.length, was = ring.indexOf(f); ring.splice(was, 1); const last = n === 1, down = F.filter(q => q.fall && !q.last); f.last = last;
    if (quiet) { f.a = f.i / 9 * TAU; f.x = H.x + Math.sin(f.a) * 1.7; f.z = H.z + Math.cos(f.a) * 1.7; }
    let a = f.a; if (!last) { for (let k = 0; k < 40; k++) { const o = k * .06 * (k % 2 ? 1 : -1); if (down.every(q => Math.abs(wrap(q.fall.a - f.a - o)) > .62)) { a = f.a + o; break; } } }
    // Everyone falls forwards, away from the hole; who looked the other way is turned round by the last shock.
    const clip = ['down1', 'down2', 'down3'][f.i % 3], yaw = last ? f.yaw : a + clamp(wrap(f.yaw - a), -.6, .6), r = last ? .1 : 3.1; f.fall = { t: quiet ? 1 : 0, sec: RING_MOVES.get(clip).sec, clip, a, yaw0: f.yaw, yaw1: f.yaw + wrap(yaw - f.yaw), yaw: quiet ? yaw : f.yaw, x0: f.x, z0: f.z, x1: H.x + Math.sin(a) * r, z1: H.z + Math.cos(a) * r }; f.twitch = quiet ? 0 : 5;
    SND.silence(f.i); crack.forEach((c, i) => { c.on = 9 - ring.length > i; });
    if (quiet) { f.S.uE.value = 0; f.S.uM.value = .25; lay(f, 1); if (!ring.length) { openT = 99; f.S.G.visible = false; breakLid(true); } settle(); return; }
    SND.cry(f.i, dist(f), true); SND.crackle(dist(f), 16); close = 1.15; jolt = 1; const left = ring.length; if (left === 1) { aloneT = 0; SND.solo(ring[0].i); }
    C.toast(left > 1 ? `One has fallen. ${['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][left]} reach for each other again.` : left ? 'One is left. There is no hand to hold.' : 'The singing has stopped.'); if (!left) openT = 0; C.save(); }
  const settle = () => { const n = ring.length; if (n) { ring.sort((p, q) => p.i - q.i); TH = 0; ring.forEach((f, k) => { f.a = k * TAU / n; }); } };
  function breakLid(quiet) { const i = boxes.indexOf(plug); if (i >= 0) boxes.splice(i, 1); C.regrid(); if (quiet) { open = 1; lid.forEach(l => { l.g.visible = false; }); crack.forEach(c => { c.visible = false; }); } }
  const dist = f => Math.hypot(f.x - P.x, f.z - P.z, H.y - P.y), toP = () => Math.atan2(cam.position.x - H.x, cam.position.z - H.z);
  function event(id, quiet, who) { const m = /^q(\d)(\d)$/.exec(id); if (!m) return; const f = F[+m[1]]; if (!f) return; const n = [...ev].filter(e => e[0] === 'q' && e[1] === m[1] && e.length === 3).length; if (n <= f.hits) return; f.hits = n; f.hp = Math.max(0, NEED5 - n); if (f.hits >= NEED5) { drop(f, quiet); return; } if (quiet) return;
    f.shock = .72; f.fresh = 1; const d = dist(f); SND.cry(f.i, d, false); SND.crackle(d); SND.choke(f.i, 1); const k = ring.indexOf(f), n2 = ring.length; if (n2 > 1) for (const s of [1, n2 - 1]) { const g = ring[(k + s) % n2]; if (g !== f) g.shock = Math.max(g.shock, .26 * Math.min(1, g.w.R + g.w.L)); } } // it runs on through the hands they hold
  function hurt(f) { for (let k = 0; k < NEED5; k++) if (!ev.has('q' + f.i + k)) { C.emit('q' + f.i + k); return; } }

  let shown = 0;
  function step(dt, play) {
    T += dt; an = 0; const n = ring.length, pa = toP(), near = Math.hypot(P.x - H.x, P.z - H.z), deep = P.y < H.y - 4.1; if (snd.ctx && snd.ctx()) SND.start(); jolt = Math.max(0, jolt - dt);
    if (!met && play && near < 12.5) { met = true; C.tip('ring', 'They are standing on something. They never look away from you.', 0); }
    if (close > 0) { close -= dt; if (close <= 0 && n) { let s = 0, c = 0; ring.forEach((f, k) => { s += Math.sin(f.a - k * TAU / n); c += Math.cos(f.a - k * TAU / n); }); TH = Math.atan2(s, c); } }
    const N = close > 0 ? n + 1 : n, alone = n === 1, shockN = ring.some(f => f.shock > .3), R = alone ? .34 : Math.max(.62, 1.27 / (2 * Math.sin(Math.PI / Math.max(2, N)))), v = (alone ? .26 * (ring[0].hits > 4 ? 0 : 1) : .50) * (shockN ? .3 : 1) * (close > 0 ? .25 : 1), w = Math.min(.8, v / R); TH -= w * dt; phase += v * dt / .56;
    if (n && Math.floor(phase * 2) !== stepN) { stepN = Math.floor(phase * 2); SND.thud(.16 * clamp(1 - near / 26) * (n / 9 + .2)); }
    ring.forEach((f, k) => {
      if (close <= 0) { const want = TH + k * TAU / n, e = wrap(want - f.a); f.a += clamp(e * 2.4, -1.1, 1.1) * dt; } f.a -= w * dt; f.r = f.r === undefined ? R : f.r + clamp((R - f.r) * 2, -.6, .6) * dt;
      f.shock = Math.max(0, f.shock - dt); f.amp += ((f.shock > 0 ? Math.min(1, .35 + f.shock * 1.4) : 0) - f.amp) * (1 - Math.exp(-dt * (f.shock > 0 ? 30 : 9)));
      const x0 = f.x, z0 = f.z; f.x = H.x + Math.sin(f.a) * f.r + jit(f, 20) * .03 * f.amp; f.z = H.z + Math.cos(f.a) * f.r + jit(f, 21) * .03 * f.amp;
      const rel = wrap(f.a - pa), fr = Math.abs(rel) < Math.PI / 2, tp = Math.atan2(cam.position.x - f.x, cam.position.z - f.z), want = tp + (alone ? 0 : (fr ? rel : wrap(rel + Math.PI)) * .56), dy = wrap(want - f.yaw); f.yaw += clamp(dy * 7, -3.4, 3.4) * dt; if (f.fresh === undefined && Math.abs(dy) > 1) f.yaw = want; f.turn = Math.abs(dy); f.front = fr;
      const tx = -Math.cos(f.a) * v, tz = Math.sin(f.a) * v; f.lat = -(tx * Math.cos(f.yaw) - tz * Math.sin(f.yaw)); f.speed = v; f.G.position.set(f.x, H.y, f.z); f.S.G.position.set(f.x, H.y, f.z); f.S.G.rotation.set(0, f.yaw, 0); if (deep) return; stand(f, dt); f.S.G.updateMatrixWorld(true); });
    // hands: each one's leading hand meets the next one's trailing hand
    if (!deep) ring.forEach((f, k) => { const LS = f.front ? 'R' : 'L'; f.lead = LS; f.trail = f.front ? 'L' : 'R'; });
    if (!deep && n > 1) ring.forEach((f, k) => { const g = ring[(k + n - 1) % n], s = f.lead, u = g.trail; if (n === 2 && k === 1 && f.lead === g.lead) { /* two people: both hands */ } shoulder(f.S, s, v1); shoulder(g.S, u, v2); const gap = Math.hypot(v1.x - v2.x, v1.z - v2.z) / 2, L = Math.min(f.S.o.loR.position.length() + f.S.grip.R.length(), g.S.o.loR.position.length() + g.S.grip.R.length()) * .95, y = (v1.y + v2.y) / 2 - Math.max(.16, Math.sqrt(Math.max(.02, L * L - gap * gap))), p = v1.add(v2).multiplyScalar(.5); p.y = y; if (gap > L) { const q = Math.sin(T * 5 + f.seed) * .05; p.y += q - .05; p.x += Math.sin(T * 4.1 + g.seed) * .05; } f.at[s].copy(p); g.at[u].copy(p); f.S['q' + s] = g.S['q' + u] = 1; });
    if (!deep) ring.forEach(f => { for (const s of ['R', 'L']) { let to = f.shock > 0 || f.turn > .55 || n < 2 ? 0 : 1; f.w[s] += (to - f.w[s]) * (1 - Math.exp(-dt * (to ? 5 : 12))); if (alone) { // nobody there: both arms held out, the fingers searching
          shoulder(f.S, s, v3); const g = s === 'R' ? -1 : 1, c = Math.cos(f.yaw), z = Math.sin(f.yaw), q = .47, h = -.20 + .05 * Math.sin(T * 2.3 + g); f.at[s].set(v3.x + (g * q) * c + .10 * z + Math.sin(T * 3.3 + g) * .03, v3.y + h, v3.z - (g * q) * z + .10 * c); f.w[s] += ((f.shock > 0 ? 0 : 1) - f.w[s]) * (1 - Math.exp(-dt * 6)); }
        reach(f.S, s, f.at[s], f.w[s]); } turnHead(f, .92 * (1 - f.amp * .75)); if (f.amp > .05) f.S.o.head.rotateX(-.35 * f.amp + jit(f, 30) * .35 * f.amp);
      const sing = .10 + .16 * (1 + Math.sin(T * 1.35 + f.seed * .3)) * (.6 + .4 * Math.sin(T * 3.1 + f.i)); f.mouth += ((f.amp > .2 ? 1.05 : alone ? .25 + f.hits * .07 : sing) - f.mouth) * (1 - Math.exp(-dt * (f.amp > .2 ? 22 : 6))); f.S.uM.value = f.mouth; f.S.uE.value = f.amp * (.5 + .5 * Math.abs(jit(f, 40))); f.S.sync(); if (f.amp > .3) sparks(f, 2); f.S.G.visible = true; });
    // the fallen
    for (const f of F) { const q = f.fall; if (!q) continue; if (q.t < 1) { q.t = Math.min(1, q.t + dt / q.sec); q.yaw = lerp(q.yaw0, q.yaw1, ease(q.t * 2.6)); lay(f, q.t); f.S.uE.value = Math.max(0, 1 - q.t * 1.6); f.S.uM.value = lerp(1.1, .25, q.t); if (q.t < .5) sparks(f, 3); if (!q.hit && q.t > .8) { q.hit = 1; SND.fall(dist(f)); } } else if (f.twitch > 0) { f.twitch -= dt; const k = Math.max(0, Math.sin(f.twitch * 5.1) - .82) * 5 * Math.min(1, f.twitch / 2); lay(f, 1, k); f.S.uE.value = k * .4; if (k > .3) sparks(f, 1); } f.S.G.visible = !deep && !(f.last && open >= 1 && openT > 9); }
    // the lid
    crack.forEach((c, i) => { if (!c.visible) return; const to = c.on ? .55 + .2 * Math.sin(T * 2.4 + i) : 0; c.material.opacity += (to - c.material.opacity) * Math.min(1, dt * 2.5); });
    if (openT >= 0 && openT < 98) { const was = openT; openT += dt; if (was < 2.3 && openT >= 2.3) { SND.stone(.5, 1.6); jolt = 1; } const last = F.find(f => f.last); lid.forEach((l, i) => { const t0 = 3.1 + ((i * 4) % 9) * .27; if (openT < t0) { if (openT > 2.3) l.g.position.y = l.y0 + Math.sin(T * 70 + i * 2) * .008; return; } if (!l.t) { l.t = 1; SND.leaf(); crack[i].visible = false; } l.v += 13 * dt; l.g.position.y -= l.v * dt; l.g.rotation.x += dt * (1.2 + i % 3) * Math.cos(l.am); l.g.rotation.z -= dt * (1.2 + i % 3) * Math.sin(l.am); if (l.g.position.y < H.low - 1) { if (l.g.visible) SND.far(); l.g.visible = false; } });
      if (last && openT > 4.1 && last.fall.t >= 1) { last.v5 = (last.v5 || 0) + 13 * dt; last.fall.drop = (last.fall.drop || 0) + last.v5 * dt; last.fall.tilt = Math.min(1.1, (last.fall.tilt || 0) + dt * .9); last.twitch = 0; if (last.fall.drop < 20) lay(last, 1); else last.S.G.visible = false; }
      if (was < 5.6 && openT >= 5.6) { open = 1; breakLid(false); C.save(); C.toast('The hole is open.'); } if (openT > 12) openT = 99; }
    // light
    const O = open ? 1 : openT > 3 && openT < 98 ? (openT - 3) / 3 : (9 - n) / 9 * .35, set = (l, g) => { l.g = g; l.y = g > .01 ? l.yy : -199; }; set(up, deep ? 0 : O * 1.1); room.forEach((l, i) => set(l, open && (deep || i === 3) ? [1.1, .8, .8, .7][i] * (P.y < H.y - 2 ? 1 : .4) : 0)); beamM.visible = O > .5 && !deep; beamM.material.uniforms.k.value = O; const sh = F.find(f => f.amp > .2 && f.on) || F.find(f => f.fall && f.fall.t < .5); if (sh && !deep) Object.assign(zap, { x: sh.x, y: H.y + 1.7, z: sh.z, g: .9 + .5 * jit(sh, 50) }); else zap.y = -199;
    if (deep !== below) { below = deep; hallL.forEach(l => { l.y += deep ? 900 : -900; }); }
    if (an || shown) { ap.fill(0, an * 6); ag.attributes.position.needsUpdate = true; shown = an; }
    // you cannot walk through them
    if (play && !deep && P.y < H.y + 1.6) for (const f of ring) { const dx = P.x - f.x, dz = P.z - f.z, d = Math.hypot(dx, dz); if (d < .62 && d > .001) { const k = .62 / d, x = f.x + dx * k, z = f.z + dz * k; if (!C.blocked(x, z, P.y, 1)) { P.x = x; P.z = z; } } }
    const loud = n ? clamp(1 - Math.hypot(P.x - H.x, P.z - H.z) / 40) ** 1.4 * (close > 0 ? .55 : 1) * (.62 + .38 * n / 9) * (alone && ring[0].hits > 4 ? .15 : 1) * (P.y < H.y - 3 ? .3 : 1) : 0; SND.step(play ? loud : loud * .4, alone, clamp(1 - near / 11));
  }
  const js = ['head', 'upR', 'loR', 'upL', 'loL', 'hip', 'llR', 'llL'];
  function sparks(f, n) { for (let i = 0; i < n; i++) { f.S.o[js[Math.random() * 8 | 0]].getWorldPosition(v1); f.S.o[js[Math.random() * 8 | 0]].getWorldPosition(v2); const k = .16; v1.x += (Math.random() - .5) * k * 2; v1.z += (Math.random() - .5) * k * 2; v2.x += (Math.random() - .5) * k * 2; v2.y += (Math.random() - .5) * k; arc(v1, v2, .09); } }
  return { step, event, hurt, F, ring: () => ring, targets: () => ring, open: () => open, openT: () => openT, shake: () => jolt, SND, state: () => ({ T, n: ring.length, open, openT, close }) };
}
