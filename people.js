// people.js: unpacks the low-poly people (singer-data, folk-data, three-data, pale-data, crowd-data, woman-data). Each has a painted picture, corners that are partly flat, and,
// where the mouth opens, a second picture of the face that fades in: fear for those who scream, closed eyes for those who sing.
const PEOPLE = (() => {
  const raw = (s, T) => new T(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), F = (a, k) => Float32Array.from(a, v => v * k), GEO = new Map(), PIC = new Map();
  // points are shared where the surface is soft and split where it has an edge; f says how flat each point is
  function unpack(d) {
    if (GEO.has(d)) return GEO.get(d); const p = F(raw(d.p, Int16Array), 1e-4), n = F(raw(d.n, Int8Array), 1 / 127), u = F(raw(d.u, Uint16Array), 1 / 65535), b = raw(d.b, Uint8Array), w = F(raw(d.w, Uint8Array), 1 / 255), f = raw(d.f, Uint8Array), ix = raw(d.i, Uint16Array), m = d.m ? F(raw(d.m, Int8Array), .0005) : null, dy = d.d ? raw(d.d, Uint8Array) : null;
    const o = { p: [], n: [], u: [], b: [], w: [], m: [], d: [], i: [], from: [] }, seen = new Map();
    for (let t = 0; t < ix.length; t += 3) {
      const [a, c, e] = [ix[t] * 3, ix[t + 1] * 3, ix[t + 2] * 3], x1 = p[c] - p[a], y1 = p[c + 1] - p[a + 1], z1 = p[c + 2] - p[a + 2], x2 = p[e] - p[a], y2 = p[e + 1] - p[a + 1], z2 = p[e + 2] - p[a + 2]; let X = y1 * z2 - z1 * y2, Y = z1 * x2 - x1 * z2, Z = x1 * y2 - y1 * x2; const L = Math.hypot(X, Y, Z) || 1; X /= L; Y /= L; Z /= L;
      for (let k = 0; k < 3; k++) { const q = ix[t + k], g = f[q] / 255; let nx = n[q * 3] * (1 - g) + X * g, ny = n[q * 3 + 1] * (1 - g) + Y * g, nz = n[q * 3 + 2] * (1 - g) + Z * g; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        const key = g < .02 ? q : q + '|' + Math.round(nx * 24) + ',' + Math.round(ny * 24) + ',' + Math.round(nz * 24); let j = seen.get(key); if (j === undefined) { j = o.p.length / 3; seen.set(key, j); o.p.push(p[q * 3], p[q * 3 + 1], p[q * 3 + 2]); o.n.push(nx, ny, nz); o.u.push(u[q * 2], u[q * 2 + 1]); for (let i = 0; i < 4; i++) { o.b.push(b[q * 4 + i]); o.w.push(w[q * 4 + i]); } for (let i = 0; i < 3; i++) o.m.push(m ? m[q * 3 + i] : 0); o.d.push(dy ? dy[q] : 0); } o.i.push(j); }
    }
    GEO.set(d, o); return o;
  }
  function geo(d, tint = .5, sky = 0) {
    const o = unpack(d), g = new THREE.BufferGeometry(), A = (n, a, c) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, c)), N = o.p.length / 3;
    A('position', o.p, 3); A('normal', o.n, 3); A('mo', o.m, 3); A('uv', o.u, 2); A('bi', o.b, 4); A('bw', o.w, 4); A('tint', new Float32Array(N * 3).fill(tint), 3); A('sky', new Float32Array(N).fill(sky), 1); g.setIndex(o.i); g.userData.tris = o.i.length / 3; return g;
  }
  // A picture out of the file itself. Until it is unpacked, a moment later, the figure is plain grey-brown.
  function pic(src) {
    if (PIC.has(src)) return PIC.get(src); const t = new THREE.DataTexture(new Uint8Array([90, 70, 62, 255]), 1, 1), e = { t, im: null, wait: [] }; t.needsUpdate = true; const i = new Image();
    i.onload = () => { const q = e.t; q.dispose(); q.isDataTexture = false; q.image = i; q.format = THREE.RGBAFormat; q.flipY = false; q.unpackAlignment = 4; q.magFilter = THREE.LinearFilter; q.minFilter = THREE.LinearMipmapLinearFilter; q.generateMipmaps = true; q.anisotropy = 4; q.needsUpdate = true; e.im = i; e.wait.splice(0).forEach(f => f(i)); };
    i.src = src; PIC.set(src, e); return e;
  }
  const tex = d => pic(d.pic).t;
  // the second picture of the face. uFace: 0 the first, 1 the second
  function face(m, d) { if (!d.fear) return null; m.uniforms.map2 = { value: pic(d.fear).t }; const u = m.uniforms.uFace = { value: 0 }; m.fragmentShader = m.fragmentShader.replace('uniform sampler2D map;', 'uniform sampler2D map,map2; uniform float uFace;').replace('vec4 t=texture2D(map,vT);', 'vec4 t=texture2D(map,vT); if(uFace>.003) t=mix(t,texture2D(map2,vT),uFace);'); return u; }
  // Paints one figure anew, as soon as its picture is there. fn gets { data, width, height } and gives back the new points.
  function repaint(m, d, fn, S = 256) { const e = pic(d.pic), go = i => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, S, S); const t = new THREE.DataTexture(fn(x.getImageData(0, 0, S, S)), S, S); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; m.uniforms.map = { value: t }; }; if (e.im) go(e.im); else e.wait.push(go); }
  const scared = v => smooth((v - .42) / .40);
  return { unpack, geo, tex, face, repaint, scared, raw, ready: () => [...PIC.values()].every(e => e.im) };
})();
