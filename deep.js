// deep.js: the rooms behind the bars in level 3, and the pit north of them. Walls of old bones, candles, and a stag of stone 40 m high (its shape is in titan.js).
TEX.bones = makeTex(128, 128, (x, y) => {
  const put = (c, k) => scl(c, k * (.9 + hash(x, y, 901) * .2)), old = tn(x, y, 16, 902), B = [176, 150, 112], D = [22, 13, 9];
  if (y < 40) { // a course of skulls
    const i = Math.floor(x / 32), u = (x % 32) - 16 + (hash(i, 1, 903) - .5) * 3, v = y - 19 + (hash(i, 2, 903) - .5) * 3, h = Math.hypot(u / 13.5, (v + 4) / 14), jaw = Math.abs(u) < 8 - Math.max(0, v - 12) * .5 && v > 4 && v < 17; if (h > 1 && !jaw) return put(D, 1); for (const s of [-1, 1]) if (Math.hypot((u - s * 5.4) / 4.1, (v - 1) / 4.4) < 1) return put(D, .7); if (Math.abs(u) < 2.2 - Math.abs(v - 8) * .5 && v > 5 && v < 11) return put(D, .8); if (v > 11 && v < 16 && Math.abs(u) < 7 && x % 3 === 0) return put(D, 1.4); return put(mixc(B, [214, 196, 160], old), clamp(1.25 - h * .55 - (jaw ? .1 : 0), .35, 1.2)); }
  const row = Math.floor((y - 40) / 11), w = 16, X = x + (row % 2) * 8, i = Math.floor(X / w) % 8, u = (X % w) - 8 + (hash(i, row, 904) - .5) * 2.4, v = ((y - 40) % 11) - 5.5 + (hash(i, row, 905) - .5) * 2, a = Math.min(Math.hypot(u - 3.1, v), Math.hypot(u + 3.1, v + .6)), k = .72 + hash(i, row, 906) * .5; // and courses of long bones, seen from the end
  return a > 4.5 ? put(D, 1) : a < 1.3 ? put(B, .62 * k) : put(mixc(B, [206, 186, 148], old), clamp(1.2 - a * .13, .4, 1.1) * k);
});
MAT.bones = mat(TEX.bones, { raw: 1, double: 1 });
const WARM = [1.6, .52, .13], WAX = { sky: 0, tint: [1.0, .82, .55] }, FLAMELET = { sky: 0, tint: [1.9, 1.15, .42] };
// A candle whose flame is part of the wax: hundreds of them cost one drawing.
const taper = (x, y, z, h) => { beam(B('skin'), [x, y, z], [x, y + h, z], .035, .03, 5, WAX); beam(B('glow'), [x, y + h + .01, z], [x, y + h + .06, z], .008, .021, 4, FLAMELET); beam(B('glow'), [x, y + h + .06, z], [x, y + h + .16, z], .021, .002, 4, FLAMELET); };
const heap = (x, z, n, r, y = null) => { for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * Math.sqrt((i + .3) / n), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; taper(px, (y ?? cave(px, pz)[1]) - .02, pz, .1 + hash(i, Math.round(x * 7), 907) * .34); } };
// one skull, facing +z, about 0.3 m
function skull(b, T = [.72, .62, .46], far = false) {
  const o = c => ({ sky: 0, tint: T.map(v => v * c) }), N = far ? 6 : 9, K = far ? 4 : 7, J = far ? 3 / 7 : 1, S = far ? 4 : 6, at = (i, k) => { const a = i / N * 6.2832, e = (k / K - .5) * 3.1416, c = Math.cos(e); return [Math.sin(a) * c * .105, .15 + Math.sin(e) * .105, Math.cos(a) * c * .125 - .01]; };
  for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) { const P = [at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)]; tri(b, [P[0], P[1], P[2]], [[0, 0], [1, 0], [1, 1]], o(.75 + k / J * .05)); tri(b, [P[0], P[2], P[3]], [[0, 0], [1, 1], [0, 1]], o(.75 + k / J * .05)); }
  beam(b, [0, .085, .05], [0, .02, .062], .066, .044, far ? 5 : 7, o(.72)); if (!far) beam(b, [0, .1, .085], [0, .045, .098], .042, .036, 6, o(.95)); const d = { sky: 0, tint: [.03, .014, .01] }; for (const s of [-1, 1]) beam(b, [s * .04, .135, .06], [s * .043, .134, .1185], .03, .0275, S, d); if (!far) beam(b, [0, .095, .08], [0, .093, .128], .013, .009, 4, d); if (!far) beam(b, [-.03, .046, .1305], [.03, .046, .1305], .004, .004, 4, d);
}
const SKULLS = []; // x, y, z, turn, size
// A wall of bones along the edge of a cave: from the middle (cx, cz) outwards, for every direction that skip() lets through.
function ossuary(cx, cz, R, H, n, skip) {
  const at = i => { const a = i / n * 6.2832; let r = R - 5; while (cave(cx + Math.cos(a) * r, cz + Math.sin(a) * r)[0] < -.55 && r < R + 3) r += .08; const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; return [x, cave(x, z)[1], z, a, r]; }, P = Array.from({ length: n + 1 }, (_, i) => at(i)); let u = 0;
  for (let i = 0; i < n; i++) { const p = P[i], q = P[i + 1], L = Math.hypot(q[0] - p[0], q[2] - p[2]), u1 = u + L / 1.9, b = B('bones'); if (skip((p[0] + q[0]) / 2, (p[2] + q[2]) / 2) || L > 2.2) { u = u1; continue; } const nn = unit([-Math.cos((p[3] + q[3]) / 2), 0, -Math.sin((p[3] + q[3]) / 2)]), M = Math.ceil(H / 1.9);
    for (let j = 0; j < M; j++) { const y0 = j * 1.9 - .2, y1 = Math.min(H, y0 + 1.9), v0 = 0, v1 = (y1 - y0) / 1.9; quad(b, [p[0], p[1] + y0, p[2]], [q[0], q[1] + y0, q[2]], [q[0], q[1] + y1, q[2]], [p[0], p[1] + y1, p[2]], [[u, v0], [u1, v0], [u1, v1], [u, v1]], { sky: 0, n: nn, tint: [.95 - j * .12, .92 - j * .12, .86 - j * .12] }); }
    for (let k = 0; k < Math.round(L / .3); k++) { const t = (k + .5) / Math.round(L / .3), x = lerp(p[0], q[0], t), z = lerp(p[2], q[2], t); SKULLS.push([x + nn[0] * .06, lerp(p[1], q[1], t) + H - .05, z + nn[2] * .06, Math.atan2(nn[0], nn[2]) + (hash(i, k, 908) - .5) * .7, 1 + hash(i, k, 909) * .3]); if (hash(i, k, 910) > .62) SKULLS.push([x + nn[0] * (.25 + hash(i, k, 911) * .25), cave(x, z)[1] - .04, z + nn[2] * (.25 + hash(i, k, 911) * .25), Math.atan2(nn[0], nn[2]) + (hash(i, k, 912) - .5) * 1.6, 1.1 + hash(i, k, 913) * .3]); }
    if (i % 3 === 0) { const x = (p[0] + q[0]) / 2 + nn[0] * .7, z = (p[2] + q[2]) / 2 + nn[2] * .7; heap(x, z, 5 + Math.floor(hash(i, 5, 914) * 5), .42); }
    u = u1; }
}
const VR = [31.5, -51], roomGap = (x, z) => x < 22.6 || (x < 24.5 && Math.abs(z + 51) < 5.4) || (z < -59 && Math.abs(x - 31.6) < 4.2);
ossuary(VR[0], VR[1], 12, 4.3, 46, roomGap); ossuary(PIT.x, PIT.z, PIT.r, 5.6, 104, (x, z) => z > -71.5 && Math.abs(x - 32) < 4.6);
for (const [x, z, n, r] of [[24.4, -56.8, 14, .8], [24.4, -45.4, 14, .8], [38.8, -58.6, 16, .9], [40.6, -51, 18, 1], [38.4, -43.6, 16, .9], [28.6, -61.4, 9, .6], [34.7, -61.2, 9, .6]]) heap(x, z, n, r);
for (const [x, z] of [[29.4, -64], [34.1, -66.5], [29.6, -69], [34.6, -70.4]]) heap(x, z, 6, .4);
for (const [x, y, z, r, g] of [[24.6, -5.6, -57, 9, .8], [24.6, -5.6, -45, 9, .8], [40, -5.4, -51, 11, 1.1], [31.8, -6, -63.5, 9, 1.2], [32, -6.5, -70, 11, 1.1]]) LIGHTS.push({ x, y, z, r, c: WARM, g, keep: 1 });

/* ---------- the pit ---------- */
{ // its wall, in one piece from the floor to an uneven rim high above the stag
  const N = 96, M = 13, b = SHAFT || (SHAFT = new Batch()), P = Array.from({ length: N }, (_, i) => { const a = i / N * 6.2832, c = Math.cos(a), s = Math.sin(a); let r = PIT.r - 5; while (cave(PIT.x + c * r, PIT.z + s * r)[0] < -.12 && r < PIT.r + 3) r += .06; const x = PIT.x + c * r, z = PIT.z + s * r, y0 = cave(PIT.x + c * (r - 1), PIT.z + s * (r - 1))[1] - 1.5, mouth = z > -74 && Math.abs(x - 32) < 6.4, low = mouth ? PIT.y + 6.4 : y0, top = 27 + noise(c * 3 + 9, s * 3 + 9, 931) * 13;
    return Array.from({ length: M + 1 }, (_, k) => { const y = lerp(low, top, k / M), up = Math.max(0, y - PIT.y - 4), R = r + up * .05 + smooth(up / 7) * ((noise(c * 7 + 20, s * 7 + y * .16 + 20, 932) - .5) * 5 + (noise(c * 19 + 40, s * 19 + y * .4 + 40, 933) - .5) * 1.6); return [PIT.x + c * R, y, PIT.z + s * R]; }); });
  for (let i = 0; i < N; i++) for (let k = 0; k < M; k++) { const p = P[i], q = P[(i + 1) % N], t = v => ({ sky: 0, k: 1.25 - .75 * v / M }); tri(b, [p[k], q[k], q[k + 1]], [[0, 0], [1, 0], [1, 1]], t(k)); tri(b, [p[k], q[k + 1], p[k + 1]], [[0, 0], [1, 1], [0, 1]], t(k)); }
}

/* ---------- the stag ---------- */
// Weathered stone in large soft patches, with a few cracks: small stones would hide the shape.
TEX.titan = makeTex(128, 128, (x, y) => { const w = (a, c, s) => noise(x / a, y / c, s, 128 / a), f = w(32, 32, 941) * .5 + w(8, 16, 942) * .3 + w(4, 4, 943) * .2, d = Math.abs(w(32, 32, 944) - .5) + Math.abs(w(8, 8, 945) - .5) * .12, k = (.72 + f * .5) * (d < .012 ? .5 : 1) * (.95 + hash(x, y, 946) * .1); return scl([172, 162, 146], k); });
const TITAN = { x: 32, z: -114, y: 0, r: 15, size: 7, turn: 1.05, group: new THREE.Group(), body: new THREE.Group() };
{
  const D = TITAN_DATA, raw = (s, A) => new A(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), K = 2.4, pos = Float32Array.from(raw(D.pos, Int16Array), v => v / 5000 * TITAN.size / K), N = pos.length / 3, open = raw(D.open, Uint8Array), g = new THREE.BufferGeometry(), A = (k, a, c) => g.setAttribute(k, new THREE.BufferAttribute(a, c)), tint = new Float32Array(N * 3), y = cave(TITAN.x, TITAN.z)[1] + .3;
  for (let i = 0; i < N; i++) { const o = (open[i] / 255) ** 1.5, k = .16 + 1.05 * o; tint[i * 3] = k; tint[i * 3 + 1] = k * (.93 + .05 * o); tint[i * 3 + 2] = k * (.84 + .12 * o); }
  A('position', pos, 3); A('normal', Float32Array.from(raw(D.nor, Int8Array), v => v / 127), 3); A('tint', tint, 3); A('uv', new Float32Array(N * 2), 2); A('sky', new Float32Array(N), 1); g.setIndex(new THREE.BufferAttribute(raw(D.idx, Uint16Array), 1));
  // It has its own lights, so that all of it can be seen from the tunnel, wherever the nearest candles are.
  const m = TITAN.mat = mat(TEX.titan, { raw: 1, tri: 1 }), me = new THREE.Mesh(g, m), sun = [[20, 1, 24, 56, 1.75, .8, .33], [-15, 1, 8, 30, .8, .26, .07], [6, 32, 30, 32, .95, .6, .36], [-12, 24, -16, 34, 1.5, .4, .08], [20, 30, -14, 34, 1.4, .4, .1]];
  m.uniforms.uFar = { value: 900 }; m.uniforms.uLP = { value: Array.from({ length: NL }, (_, i) => sun[i] ? new THREE.Vector4(TITAN.x + sun[i][0], y + sun[i][1], TITAN.z + sun[i][2], sun[i][3]) : new THREE.Vector4(0, -999, 0, 1)) }; m.uniforms.uLC = { value: Array.from({ length: NL }, (_, i) => new THREE.Vector3(...(sun[i] ? sun[i].slice(4) : [0, 0, 0]))) };
  const amb = m.uniforms.uAmbIn; TITAN.lit = near => { m.uniforms.uAmbIn = near ? { value: new THREE.Vector3(.10, .06, .045) } : amb; m.uniforms.uLP.value.forEach((p, i) => { if (sun[i]) p.y = near ? y + sun[i][1] : -999; }); };
  me.scale.setScalar(K); me.frustumCulled = false; TITAN.body.add(me); TITAN.body.rotation.y = TITAN.turn; const G = TITAN.group; G.add(TITAN.body); TITAN.y = y; G.position.set(TITAN.x, y, TITAN.z);
  // fire behind it: one sheet of light, soft at every edge
  const sheet = (w, h, z, y0, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: U.uTime, k: { value: k } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float t,k;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+1.),q.x),q.y);}void main(){vec2 p=vec2(v.x*7.,v.y*6.-t*.28);float s=n(p+vec2(n(p*1.7+t*.1)*1.4,0.))*.55+n(p*2.6-vec2(0.,t*.35))*.3+n(p*6.)*.15;float x=abs(v.x-.5)*2.,e=smoothstep(1.,.25,x)*smoothstep(1.,.45,v.y+.18*x)*smoothstep(0.,.05,v.y);float a=e*(.45+.75*s)*(1.15-v.y*.65),f=smoothstep(.5,.78,s+(.42-v.y)*.5)*e;gl_FragColor=vec4((vec3(1.,.27,.05)*a*.62+vec3(1.,.55,.16)*f*.55)*k,1.);}' })); m.position.set(0, y0 + h / 2, z); m.frustumCulled = false; G.add(m); return m; };
  TITAN.near = sheet(40, 74, -10.5, -2, 1.1); TITAN.far = sheet(76, 62, -12, -4, .62);
  disc(TITAN.x, TITAN.z, TITAN.r, y - 1.5, y, 'flag', 30);
  { // you cannot walk or fly through it: small boxes round every part of it
    const c = Math.cos(TITAN.turn), s = Math.sin(TITAN.turn), Q = new Map(), S = 1.4, H = 2; for (let i = 0; i < N; i++) { const x = pos[i * 3] * K, h = pos[i * 3 + 1] * K, z = pos[i * 3 + 2] * K, X = TITAN.x + x * c + z * s, Z = TITAN.z - x * s + z * c, k = Math.floor(X / S) + ',' + Math.floor(Z / S); if (!Q.has(k)) Q.set(k, new Set()); Q.get(k).add(Math.floor(h / H)); }
    for (const [k, L] of Q) { const [a, e] = k.split(',').map(Number); for (const h of [...L].sort((p, q) => p - q)) { if (L.has(h - 1)) continue; let t = h; while (L.has(t + 1)) t++; boxes.push({ x0: a * S, x1: a * S + S, z0: e * S, z1: e * S + S, y0: y + h * H, y1: y + (t + 1) * H, hid: 1 }); } }
  }
  for (const [a, k] of [[.12, 2.6], [.88, 2.6], [-.1, 3.2], [1.1, 3.2]]) { const x = TITAN.x + Math.cos(a * Math.PI) * 18.5, z = TITAN.z + 2 + Math.sin(a * Math.PI) * 18.5, h = cave(x, z)[1]; beam(B('rock'), [x, h - .3, z], [x, h + 1.3, z], .5, .28, 7, { sky: 0 }); beam(B('rock'), [x, h + 1.25, z], [x, h + 1.7, z], .4, 1, 9, { sky: 0 }); posts.push({ x, z, r: .95, y0: h - 1, y1: h + 1.8 }); FIRES.push([x, h + 2.4, z, k * 1.5, 1]); LIGHTS.push({ x, y: h + 3.4, z, r: 22, c: WARM, g: 1.5, keep: 1 }); }
  for (const s of [-1, 1]) for (const [x, z] of [[11, -80], [20, -88]]) { const X = PIT.x + s * x, h = cave(X, z)[1]; heap(X, z, 14, 1.1); LIGHTS.push({ x: X, y: h + 2.6, z, r: 17, c: WARM, g: 1.2, keep: 1 }); }
  LIGHTS.push({ x: TITAN.x, y: y + 9, z: TITAN.z + 15, r: 30, c: [1.3, .42, .12], g: 1.2, keep: 1 }); for (let i = 0; i < 11; i++) { const a = .3 + i * .254; heap(TITAN.x + Math.cos(a) * (TITAN.r - 1.1), TITAN.z + Math.sin(a) * (TITAN.r - 1.1), 9, .7, y); }
}
{ // every loose skull in two drawings: those near the player, and the rest with fewer sides. Nobody sees them from above the ground or through the dark, so there they are not drawn
  MAT.boneW = mat(TEX.white, { raw: 1 }); const n = SKULLS.length, Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), M = SKULLS.map(([x, y, z, a, s]) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(Y, a), new THREE.Vector3(s, s, s))), C = SKULLS.map((_, i) => { const c = .7 + hash(i, 3, 915) * .45; return new THREE.Color(c, c * .97, c * .92); });
  const make = far => { const b = new Batch(); skull(b, undefined, far); const m = new THREE.InstancedMesh(b.geo(), MAT.boneW, n); m.frustumCulled = false; m.setColorAt(0, C[0]); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.count = 0; INST.push(m); return m; }, near = make(false), rest = make(true); let ax = 1e9, az = 1e9, was = null;
  TITAN.skulls = { near, rest, see(x, z, under) { if (under === was && Math.hypot(x - ax, z - az) < .8) return; ax = x; az = z; was = under; near.count = rest.count = 0; if (under) SKULLS.forEach((q, i) => { const r = Math.hypot(q[0] - x, q[2] - z); if (r > 64) return; const m = r < 6.5 ? near : rest; m.setMatrixAt(m.count, M[i]); m.setColorAt(m.count++, C[i]); }); for (const m of [near, rest]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } } };
}
