// stag-far.js: puts the stag of stag-body.js and stag-move.js into the game. The game has no moving skins of its own, so the skin is worked out here.
// makeStagSkin(size, ground) gives { S, g, mesh, put, skin }: S is the movement (metres of the stag, game metres / size), g the finished shape, seen from where it stands.
// makeFarStag(size) is the stag out in the forest: { G, step, to, yaw, nod }. Whoever moves G leads it; the hooves follow from where G goes.
let STAG_SKIN = null;
function makeStagSkin(size, ground, own, light = [1, 1, 1]) { // light: its coat is dark, so dark places need more of it
  const D = STAG_BODY, raw = (s, A) => new A(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), F = (s, A, k) => Float32Array.from(raw(s, A), v => v * k), n = D.bones.length;
  if (!STAG_SKIN) { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = '#5a3b22'; x.fillRect(0, 0, 4, 4); const t = STAG_SKIN = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); t.dispose(); t.image = c; t.needsUpdate = true; }; i.src = D.skin; }
  const rest = F(D.pos, Int16Array, 1e-4), rn = F(D.nor, Int8Array, 1 / 127), J = raw(D.j, Uint8Array), W = F(D.w, Uint8Array, 1 / 255), N = rest.length / 3, pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), g = new THREE.BufferGeometry(), A = (k, a, c) => g.setAttribute(k, new THREE.BufferAttribute(a, c));
  A('position', pos, 3); A('normal', nor, 3); A('tint', F(D.tint, Uint8Array, 1.5 / 255).map((v, i) => v * light[i % 3]), 3); A('uv', F(D.uv, Uint16Array, 1 / 65535), 2); A('sky', new Float32Array(N).fill(1), 1); g.setIndex(new THREE.BufferAttribute(raw(D.idx, Uint16Array), 1));
  const B = {}, at = {}, bones = D.bones.map(([k, p, t]) => { const b = B[k] = new THREE.Bone(); b.name = k; b.position.set(...t); if (p >= 0) { B[D.bones[p][0]].add(b); at[k] = at[D.bones[p][0]].clone().add(b.position); } else at[k] = b.position.clone(); return b; });
  const S = makeStagMove(THREE, B, at, { ground: (x, z) => ground(x * size, z * size) / size }), home = D.bones.map(b => at[b[0]]), L = new Float32Array(n * 12);
  const m = mat(STAG_SKIN, { raw: 1, double: 1 }); if (own) own(m); m.uniforms.uFar = { value: 40 }; const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.scale.setScalar(size);
  function skin() { // every corner follows its bones; the place where the stag stands is taken off, so that the numbers stay small
    bones[0].updateMatrixWorld(true); const px = S.pos.x, pz = S.pos.z; for (let j = 0; j < n; j++) { const e = bones[j].matrixWorld.elements, h = home[j], o = j * 12; for (let r = 0; r < 3; r++) { L[o + r * 4] = e[r]; L[o + r * 4 + 1] = e[4 + r]; L[o + r * 4 + 2] = e[8 + r]; L[o + r * 4 + 3] = e[12 + r] - e[r] * h.x - e[4 + r] * h.y - e[8 + r] * h.z - (r === 0 ? px : r === 2 ? pz : 0); } }
    for (let i = 0; i < N; i++) { const a = i * 3, x = rest[a], y = rest[a + 1], z = rest[a + 2], u = rn[a], v = rn[a + 1], w = rn[a + 2]; let X = 0, Y = 0, Z = 0, A = 0, B = 0, C = 0; for (let e = 0; e < 4; e++) { const k = W[i * 4 + e]; if (!k) continue; const o = J[i * 4 + e] * 12; X += k * (L[o] * x + L[o + 1] * y + L[o + 2] * z + L[o + 3]); Y += k * (L[o + 4] * x + L[o + 5] * y + L[o + 6] * z + L[o + 7]); Z += k * (L[o + 8] * x + L[o + 9] * y + L[o + 10] * z + L[o + 11]); A += k * (L[o] * u + L[o + 1] * v + L[o + 2] * w); B += k * (L[o + 4] * u + L[o + 5] * v + L[o + 6] * w); C += k * (L[o + 8] * u + L[o + 9] * v + L[o + 10] * w); } pos[a] = X; pos[a + 1] = Y; pos[a + 2] = Z; nor[a] = A; nor[a + 1] = B; nor[a + 2] = C; }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; mesh.position.set(px * size, 0, pz * size); }
  // where to look: yaw to the left and nod downwards, in radians, seen from the way the body faces
  const eye = new THREE.Vector3(), look = (yaw, nod, k) => { const h = S.at.head || at.head, a = S.yaw + yaw; S.look = eye.set(h.x + Math.sin(a) * 8, h.y - Math.tan(nod) * 8, h.z + Math.cos(a) * 8); S.lookOn = k; };
  return { S, g, mesh, far: m.uniforms.uFar, uniforms: m.uniforms, skin, look };
}
function makeFarStag(size = 1) {
  const K = makeStagSkin(size, (x, z) => groundH(x, z) - .02, null, [1.02, 1, .96]), M = K.S, G = new THREE.Object3D(), f = new THREE.Vector3(), S = { G, mesh: K.mesh, M, far: K.far, clip: 'eat', yaw: 0, nod: 0 }; let fresh = true, v = 0, turn = 0, side = 1;
  Object.defineProperty(G, 'visible', { get: () => K.mesh.visible, set: x => { K.mesh.visible = x; } }); G.visible = false;
  S.to = (clip, t = 0, len = .5) => { S.clip = clip; M.wantGraze = clip === 'eat' && t < 8 ? 1 : 0; if (len < .05) { fresh = true; M.graze = M.wantGraze; } };
  // alert: 0 to 1, it listens and looks where yaw and nod say
  S.step = (dt, T, alert = 0) => { if (dt <= 0) return; f.set(0, 0, 1).applyQuaternion(G.quaternion); const x = G.position.x / size, z = G.position.z / size, yaw = Math.atan2(f.x, f.z), dx = x - M.pos.x, dz = z - M.pos.z, d = Math.hypot(dx, dz);
    if (fresh || d > Math.max(.4, dt * 16)) { M.put(x, z, yaw); v = turn = 0; fresh = false; } else { const e = 1 - Math.exp(-dt * 14), w = Math.atan2(Math.sin(yaw - M.yaw), Math.cos(yaw - M.yaw)); v += (Math.max(0, dx * Math.sin(yaw) + dz * Math.cos(yaw)) / dt - v) * e; turn += (w / dt - turn) * e; }
    M.led = [x, z, yaw, v < .02 ? 0 : v, turn]; M.quick = alert > .9 ? 1.5 : 1; K.look(S.yaw, S.nod, alert); M.step(Math.min(dt, .05)); K.skin(); };
  return S;
}
