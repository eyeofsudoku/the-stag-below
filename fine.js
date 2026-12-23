// fine.js: the surfaces of the normal look. Every texture that core.js makes signs up here. In the normal look it is swapped for a finer picture
// (fine-*.webp for the common ones, redrawn here for all others) and shown softly; in the pixel look it is the small one again.
const FINE = (() => {
  const PICS = ['bark', 'brick', 'broad', 'carved', 'fern', 'flag', 'ivy', 'leaves', 'litter', 'moss', 'path', 'pine', 'rock'], list = [], cuts = [], waiting = []; let on = false, busy = false;
  const rand = (x, y) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const bend = t => { t = (t - .22) / .56; t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  // Four to eight times finer: edges stay clear but wander a little, so that no square is left, and a light grain lies over it.
  function redraw(c) {
    const w = c.width, h = c.height, K = Math.max(w, h) > 128 ? 2 : Math.max(w, h) > 64 ? 4 : w < 9 ? 1 : 512 / Math.max(w, h) >= 8 ? 8 : 4; if (K === 1) return c;
    const a = c.getContext('2d').getImageData(0, 0, w, h).data, W = w * K, H = h * K, o = document.createElement('canvas'); o.width = W; o.height = H; const g = o.getContext('2d'), im = g.createImageData(W, H), d = im.data, PX = Math.round(w / 1.6), PY = Math.round(h / 1.6);
    const wave = (x, y, s) => { x *= PX / W; y *= PY / H; const X = Math.floor(x), Y = Math.floor(y), u = bend(x - X), v = bend(y - Y), q = (i, j) => rand((X + i) % PX + s, (Y + j) % PY); return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v - .5; };
    const X4 = new Int32Array(4), Y4 = new Int32Array(4), wx = new Float32Array(4), wy = new Float32Array(4), w16 = new Float32Array(16), p16 = new Int32Array(16), spline = (t, o) => { const r = 1 - t; o[0] = r * r * r / 6; o[1] = (3 * t * t * t - 6 * t * t + 4) / 6; o[2] = (3 * r * r * r - 6 * r * r + 4) / 6; o[3] = t * t * t / 6; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = (x + .5) / K - .5 + wave(x, y, 0) * .45, v = (y + .5) / K - .5 + wave(x, y, 5000) * .45, X = Math.floor(u), Y = Math.floor(v); spline(u - X, wx); spline(v - Y, wy); for (let k = 0; k < 4; k++) { X4[k] = (X + k - 1 + w) % w; Y4[k] = (Y + k - 1 + h) % h * w; }
      let r = 0, q = 0, b = 0, al = 0, n = 0; const s = u - X, t = v - Y; for (let k = 0; k < 16; k++) { const m = p16[k] = (Y4[k >> 2] + X4[k & 3]) * 4, i = k & 3, j = k >> 2; w16[k] = wx[i] * wy[j]; al += a[m + 3] * w16[k]; if (i === 0 || i === 3 || j === 0 || j === 3) continue; const f = (i === 1 ? 1 - s : s) * (j === 1 ? 1 - t : t); r += a[m] * f; q += a[m + 1] * f; b += a[m + 2] * f; }
      let R = 0, Q = 0, B = 0, S = 0; for (let k = 0; k < 16; k++) { const m = p16[k], e = (a[m] - r) ** 2 + (a[m + 1] - q) ** 2 + (a[m + 2] - b) ** 2, f = w16[k] / (1 + e * e * 2e-6); R += a[m] * f; Q += a[m + 1] * f; B += a[m + 2] * f; S += f; } // of the colours around, mostly those close to the mean at this point: slanting lines come out smooth and still have an edge
      const i = (y * W + x) * 4; n = (1 + (rand(x, y) - .5) * .07 + (rand(x >> 1, y >> 1) - .5) * .08) / S; d[i] = R * n; d[i + 1] = Q * n; d[i + 2] = B * n; d[i + 3] = al;
    }
    g.putImageData(im, 0, 0); return o;
  }
  const look = (e, image, soft) => { const t = e.t; t.image = image; t.magFilter = soft ? THREE.LinearFilter : e.mag; t.minFilter = soft ? (e.skin ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter) : e.min; t.generateMipmaps = soft && !e.skin; t.anisotropy = soft && !e.skin ? 8 : 1; t.dispose(); t.needsUpdate = true; };
  const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'fine-' + n + '.webp' + FRESH; });
  async function work() { // one at a time, between two pictures of the game
    if (busy) return; busy = true;
    while (waiting.length) { const e = waiting.shift(); if (!on) continue; if (!e.fine) { if (e.name) try { e.fine = await load(e.name); } catch (x) {} if (!e.fine) { await new Promise(r => setTimeout(r, 4)); e.fine = e.skin || e.plain ? e.old : redraw(e.old); } } if (on) look(e, e.fine, true); }
    busy = false;
  }
  const add = (t, o) => { const e = { t, old: t.image, mag: t.magFilter, min: t.minFilter, ...o }; list.push(e); if (on) { waiting.push(e); work(); } return t; };
  return {
    add: t => add(t), skin: t => add(t, { skin: true }),
    names(T) { for (const e of list) { const n = Object.keys(T).find(k => T[k] === e.t); if (PICS.includes(n)) e.name = n; if (n === 'sigil' || n === 'puff') e.plain = true; } },
    cut(m) { cuts.push(m); m.alphaToCoverage = on; return m; },
    set(v) { if (v === on) return; on = v; cuts.forEach(m => { m.alphaToCoverage = v; }); if (v) { waiting.push(...list); work(); } else { waiting.length = 0; list.forEach(e => look(e, e.old, false)); } },
    ready: () => !busy && !waiting.length, count: () => list.length
  };
})();
