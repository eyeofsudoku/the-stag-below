// cathedral.js: the Drowned Cathedral under the valley of level 5. The building and its water; who is in it lives in level5-life.js.
// x: across (west -, east +). z: along, from the organ loft in the north (-75) to the altar in the south (+3). Heights are absolute.
const CA = { F: -28, LOFT: -12, GAL: -17.2, SPR: -12.2, CROWN: -6.4, HX: 5.5, AX: 12, Z0: -75, ZL: -69, ZC: -27, ZD: -15, Z1: 3, TX: 27, HI: -17.62, LO: -27.62, BAY: 6 };
const WATER = { y: CA.LO, to: CA.HI, u: { value: CA.HI } }; // where the water stands now

/* ---------- stone and glass ---------- */
{
  const T128 = (x, y, c, s) => noise(x / c, y / c, s, 128 / c), slime = (c, x, y, s) => { const m = T128(x, y, 32, s) * .6 + T128(x, y, 8, s + 1) * .4; return m > .56 ? mixc(c, [58, 84, 62], clamp((m - .56) * 5) * .7) : c; };
  TEX.ashlar = makeTex(128, 128, (x, y) => { const row = y >> 4, ox = (x + (row & 1 ? 19 : 0) + (row % 3) * 5) & 127, w = 32, col = ox >> 5, bx = ox & 31, by = y & 15, k = .84 + hash(col, row, 501) * .26; if (bx === 0 || by === 15) return [52, 56, 52];
    let c = scl(mixc([112, 112, 102], [150, 147, 130], T128(x, y, 16, 502) * .5 + T128(x, y, 4, 503) * .5), k); if (by === 0 || bx === 1) c = scl(c, 1.12); if (by === 14 || bx === 31) c = scl(c, .8); if (T128(x + T128(x, y, 16, 506) * 14, y * 4 % 128, 16, 504) > .7) c = scl(c, .74); if (hash(x >> 1, y >> 1, 505) > .975) c = scl(c, .6); return scl(slime(c, x, y, 507), .94 + hash(x, y, 508) * .12); });
  TEX.vault = makeTex(64, 64, (x, y) => { const row = y >> 3, ox = (x + (row & 1) * 8) & 63, bx = ox & 15, by = y & 7, k = .84 + hash(ox >> 4, row, 511) * .26; if (bx === 0 || by === 7) return [58, 60, 56]; return scl(mixc([104, 104, 96], [142, 139, 124], tn(x, y, 8, 512)), k * (.93 + hash(x, y, 513) * .14)); });
  TEX.nave = makeTex(128, 128, (x, y) => { const a = (x + y) & 127, b = (x - y + 128) & 127, bx = a & 31, by = b & 31, dark = ((a >> 5) + (b >> 5)) & 1; if (bx < 1 || by < 1) return [34, 40, 36]; let c = dark ? mixc([54, 60, 58], [78, 82, 76], T128(x, y, 8, 521)) : mixc([112, 112, 98], [146, 142, 122], T128(x, y, 8, 522)); c = scl(c, .84 + hash(a >> 5, b >> 5, 523) * .26); if (Math.abs(T128(x, y, 16, 524) - .5) < .012) c = scl(c, .5); return scl(slime(c, x, y, 525), .92 + hash(x, y, 526) * .16); });
  // glass: small leaded panes in rows, brighter towards the top, some gone dark, a narrow figure standing in the middle
  TEX.glass = makeTex(64, 192, (x, y) => { const cx = x - 31.5, t = y / 192, fig = (Math.hypot(cx / 7, (y - 62) / 9) < 1) || (y > 68 && y < 172 && Math.abs(cx) < 6 + (y - 68) * .075 + (Math.abs(y - 90) < 10 ? 4 : 0)); const d1 = (x + y) % 10, d2 = (x - y + 960) % 10, px = Math.floor((x + y) / 10), py = Math.floor((x - y + 960) / 10), h = hash(px, py, 531);
    if (d1 === 0 || d2 === 0 || Math.abs(cx) > 29) return [6, 12, 12]; let c = fig ? (y < 72 ? [204, 214, 170] : mixc([10, 30, 34], [22, 52, 52], h)) : h > .97 ? [140, 70, 48] : h > .88 ? [186, 226, 190] : h < .1 ? [16, 34, 36] : mixc([44, 118, 116], [110, 190, 168], hash(px, py, 532)); return scl(c, (1.12 - t * .5) * (.8 + .3 * noise(x / 9, y / 9, 533)) * (.94 + hash(x, y, 534) * .12)); });
  TEX.rose = makeTex(192, 192, (x, y) => { const X = x - 95.5, Y = y - 95.5, r = Math.hypot(X, Y) / 95.5, a = Math.atan2(Y, X), n = r < .3 ? 8 : 16, s = ((a / 6.28319 * n + 16.5) % 1), e = Math.abs(s - .5) * 6.28 / n * r; if (r > .985) return [0, 0, 0, 0]; const lead = r > .93 || Math.abs(r - .3) < .022 || Math.abs(r - .64) < .018 || r < .07 || (Math.abs(s - .5) > .5 - .02 / Math.max(r, .1)); if (lead) return [8, 14, 13, 255];
    const k = Math.floor(a / 6.28319 * n + 16.5), ring = r < .3 ? 0 : r < .64 ? 1 : 2, h = hash(k, ring, 541), cell = Math.hypot((s - .5) * 6.28 / n * r * 3.4, (r - [.18, .47, .79][ring]) * [6, 5, 6][ring]) < 1; const base = cell ? [[190, 210, 160], [66, 150, 148], [150, 84, 62]][ring] : [[60, 120, 110], [26, 66, 74], [34, 86, 88]][ring]; return [...scl(base, (.75 + h * .5) * (.85 + .3 * noise(x / 7, y / 7, 542))), 255]; });
  TEX.beam = makeTex(32, 64, (x, y) => { const v = (.35 + .65 * noise(x / 4, 3, 551)) * smooth(Math.min(x, 31 - x) / 9) * smooth((63 - y) / 40) * smooth(y / 5); return [255 * v, 255 * v, 255 * v]; });
}
// Stone that knows the water: a green tide line where the water has stood for years, a cold murk over everything below the surface, and moving light near it.
const CA_GLSL = `uniform float uWL; uniform float uTime2;
float ch(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1,0)),f.x),mix(ch(i+vec2(0,1)),ch(i+1.),f.x),f.y);}
float caust(vec2 p){float t=uTime2*.55;vec2 q=p*1.1+vec2(cn(p*.8+t),cn(p*.8-t+7.))*1.7;float a=1.-abs(cn(q+t*.6)*2.-1.),b=1.-abs(cn(q*1.7-t*.5+3.)*2.-1.);return pow(a*b,3.2);}
void main(){`;
const CA_WET = `vec3 c=t.rgb*vC*mix(1.75,1.,uGlow);
  { float up=vW.y-uWL, n=cn(vW.xz*.9+vW.y*.4)*1.1; float old=smoothstep(.5,-.6,vW.y-(${CA.HI.toFixed(2)})-n*.9+.4);
    if(uGlow<.5){ c=mix(c,c*vec3(.62,.86,.70),old*.75); c*=1.-.35*smoothstep(.9,.0,abs(vW.y-(${CA.HI.toFixed(2)})-n*.5));
      vec2 w=abs(vW.x-floor(vW.x+.5))<2.?vec2(vW.x+vW.y*.7,vW.z-vW.y*.45):vW.xz; float k=up>0.?exp(-up*.34)*.55:exp(up*.10)*.9; c+=vec3(.10,.34,.30)*caust(w)*k*(.25+t.r)*uCaus; if(up>0.&&up<1.2) c*=mix(.72,1.,up/1.2); }
    if(up<0.) c=mix(vec3(.004,.030,.032),c*vec3(.42,.86,.80),exp(up*.16)); }`;
// The light of the windows is worked out once for every corner of the building (bakeWindows) and carried in `sky`, so it costs none of the nine moving lights.
const CA_DAY = { value: 1 }, WINDOWS = [];
const caMat = (map, o) => { const m = mat(map, o); m.uniforms.uWL = WATER.u; m.uniforms.uTime2 = U.uTime; m.uniforms.uCaus = { value: 1 }; m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform float uCaus;\n' + CA_GLSL).replace('vec3 c=t.rgb*vC*mix(1.75,1.,uGlow);', CA_WET); m.uniforms.uGradeK = { value: 0 };
  m.vertexShader = m.vertexShader.replace('mix(uAmbIn,uAmb*(.72+.28*n.y)+uSun*max(dot(n,uDir),0.),sky)', 'uAmbIn+vec3(.52,1.,.90)*sky*uDay').replace('vSky=sky', 'vSky=0.').replace('void main(){', 'uniform float uDay;\nvoid main(){'); m.uniforms.uDay = CA_DAY; return m; };
const caGlass = (t, cut) => { const m = caMat(t, { glow: 1, double: 1, cut }); m.fragmentShader = m.fragmentShader.replace(/uFogOut,vSky\),vFog\)/, 'uFogOut,vSky),vFog*.42)'); return m; }; // the windows shine through the haze
Object.assign(MAT, { cs: caMat(TEX.ashlar, { double: 1 }), cv: caMat(TEX.vault, { double: 1 }), cf: caMat(TEX.nave), cr: caMat(TEX.rock, { tri: 1 }), cb: caMat(TEX.bark), cm: caMat(TEX.white, { raw: 1 }), cg: caGlass(TEX.glass), co: caGlass(TEX.rose, .5), cray: mat(TEX.beam, { add: 1, double: 1 }) });
Object.assign(MAT.cray, { transparent: true, depthWrite: false });
const CATH = ['cs', 'cv', 'cf', 'cr', 'cb', 'cm', 'cg', 'co', 'cray']; // the meshes that are only drawn when you are down there

/* ---------- masonry ---------- */
const caTint = (p, k = 1) => { const n = .74 + noise(p[0] * .4 + p[1] * .3, p[2] * .4 + p[1] * .5, 560) * .42; return [n * k, n * k, n * k * .97]; };
const cq = (b, a, c, d, e, uv, n, k) => { for (const [i, j, l] of [[0, 1, 2], [0, 2, 3]]) { const P = [a, c, d, e], N = n || unit(cross(sub(P[j], P[i]), sub(P[l], P[i]))); for (const q of [i, j, l]) b.v(P[q], Array.isArray(N[0]) ? N[q] : N, uv[q], caTint(P[q], k), 0); } };
// A flat piece of wall in tiles of 2 m. P(u, v) gives the place, u along and v up, both in metres.
function sheet(b, P, u0, u1, v0, v1, n, k, T = 4) { const nu = Math.max(1, Math.round((u1 - u0) / 2)), nv = Math.max(1, Math.round((v1 - v0) / 2)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = lerp(u0, u1, i / nu), c = lerp(u0, u1, (i + 1) / nu), d = lerp(v0, v1, j / nv), e = lerp(v0, v1, (j + 1) / nv); cq(b, P(a, d), P(c, d), P(c, e), P(a, e), [[a / T, d / T], [c / T, d / T], [c / T, e / T], [a / T, e / T]], n, k); } }
const cbox = (x0, y0, z0, x1, y1, z1, m = 'cs', o = {}) => box(x0, y0, z0, x1, y1, z1, m, { sky: 0, ...o });
const PT = (u, hw) => Math.sqrt(Math.max(0, 4 * hw * hw - (Math.abs(u) + hw) ** 2)); // the height of a pointed arch over its springing
// A wall along x or z with pointed openings. holes: { c: middle, hw: half width, y0: sill, ys: springing }
function gwall(ax, c0, c1, f, th, y0, y1, holes = [], o = {}) {
  const b = B(o.m || 'cs'), Q = (u, y, w) => ax === 'x' ? [u, y, f + w] : [f + w, y, u], N = s => ax === 'x' ? [0, 0, s] : [s, 0, 0], col = (a, e, d, g) => { const p = Q(a, d, 0), q = Q(e, g, th); boxes.push({ x0: Math.min(p[0], q[0]), x1: Math.max(p[0], q[0]), y0: d, y1: g, z0: Math.min(p[2], q[2]), z1: Math.max(p[2], q[2]) }); };
  const plain = (a, e, d, g) => { if (e - a < .01 || g - d < .01) return; for (const [w, s] of [[0, -1], [th, 1]]) sheet(b, (u, v) => Q(u, v, w), a, e, d, g, N(s), o.k); col(a, e, d, g); };
  let at = c0; for (const h of [...holes].sort((p, q) => p.c - q.c)) { const a = h.c - h.hw, e = h.c + h.hw; plain(at, a, y0, y1); at = e; if (h.y0 > y0) { plain(a, e, y0, h.y0); sheet(b, (u, v) => Q(u, h.y0, v), a, e, 0, th, [0, 1, 0], 1.1); }
    for (const s of [a, e]) sheet(b, (u, v) => Q(s, v, u), 0, th, h.y0, h.ys, null, .8); // the sides of the opening
    const n = 8; for (let i = 0; i < n; i++) { const u0 = -h.hw + i / n * 2 * h.hw, u1 = -h.hw + (i + 1) / n * 2 * h.hw, p = h.ys + PT(u0, h.hw), q = h.ys + PT(u1, h.hw), rows = Math.max(1, Math.round((y1 - Math.min(p, q)) / 2.2));
      for (let r = 0; r < rows; r++) for (const [w, s] of [[0, -1], [th, 1]]) { const g = t => [lerp(p, y1, t), lerp(q, y1, t)], [p0, q0] = g(r / rows), [p1, q1] = g((r + 1) / rows), U = v => (h.c + v) / 4; cq(b, Q(h.c + u0, p0, w), Q(h.c + u1, q0, w), Q(h.c + u1, q1, w), Q(h.c + u0, p1, w), [[U(u0), p0 / 4], [U(u1), q0 / 4], [U(u1), q1 / 4], [U(u0), p1 / 4]], N(s), o.k); }
      cq(b, Q(h.c + u0, p, 0), Q(h.c + u1, q, 0), Q(h.c + u1, q, th), Q(h.c + u0, p, th), [[0, i / 4], [0, (i + 1) / 4], [th / 4, (i + 1) / 4], [th / 4, i / 4]], ax === 'x' ? unit([-(u0 + u1), -h.hw, 0]) : unit([0, -h.hw, -(u0 + u1)]), .75); col(h.c + u0, h.c + u1, Math.min(p, q), y1); }
    if (h.roll) for (const w of h.roll) { let l = null; for (let i = 0; i <= 10; i++) { const u = (i / 5 - 1) * h.hw, p = Q(h.c + u, h.ys + PT(u, h.hw), w); if (l) beam(b, l, p, h.rr || .13, h.rr || .13, 5, { sky: 0, k: 1.15 }); l = p; } for (const s of [-1, 1]) beam(b, Q(h.c + s * h.hw, h.y0, w), Q(h.c + s * h.hw, h.ys, w), h.rr || .13, h.rr || .13, 5, { sky: 0, k: 1.15 }); }
  }
  plain(at, c1, y0, y1);
}
// A window: glowing glass with stone bars, set on the face of a wall. s: the side the glass looks to.
function lancet(ax, c, f, hw, y0, ys, s, o = {}) {
  const Q = (u, y, w) => ax === 'x' ? [c + u, y, f + w * s] : [f + w * s, y, c + u], top = ys + PT(0, hw), n = 8, k = o.k || 1, g = B('cg'), T = [k, k, k], st = B('cs'), so = { sky: 0, k: 1.05 };
  for (let i = 0; i < n; i++) { const u0 = (i / n * 2 - 1) * hw, u1 = ((i + 1) / n * 2 - 1) * hw, a = ys + PT(u0, hw), e = ys + PT(u1, hw), V = (u, y) => [(u / hw + 1) / 2, (y - y0) / (top - y0)], P = [[u0, y0], [u1, y0], [u1, e], [u0, a]]; for (const q of [[0, 1, 2], [0, 2, 3]]) for (const j of q) g.v(Q(P[j][0], P[j][1], .06), ax === 'x' ? [0, 0, s] : [s, 0, 0], V(...P[j]), T, 0); }
  { const h = (y0 + ys) / 2 + hw * .5; for (const y of ys - y0 > 5 ? [lerp(y0, ys, .25), lerp(y0, ys, .8)] : [h]) WINDOWS.push({ p: Q(0, y, .5), n: ax === 'x' ? [0, 0, s] : [s, 0, 0], g: Math.sqrt(hw * (ys - y0 + hw)) * k * (ys - y0 > 5 ? .8 : 1), lim: o.lim }); }
  let l = null; for (let i = 0; i <= 8; i++) { const u = (i / 4 - 1) * hw, p = Q(u, ys + PT(u, hw), .1); if (l) beam(st, l, p, .15, .15, 5, so); l = p; } for (const q of [-1, 1]) beam(st, Q(q * hw, y0, .1), Q(q * hw, ys, .1), .15, .15, 5, so); beam(st, Q(-hw - .2, y0, .1), Q(hw + .2, y0, .1), .18, .18, 5, so);
  if (hw > .8) { beam(st, Q(0, y0, .1), Q(0, ys + hw * .25, .1), .07, .07, 4, so); for (const q of [-1, 1]) { l = null; for (let i = 0; i <= 6; i++) { const u = (i / 3 - 1) * hw / 2, p = Q(q * hw / 2 + u, ys - .1 + PT(u, hw / 2), .1); if (l) beam(st, l, p, .06, .06, 4, so); l = p; } } }
}
// A pointed vault over a rectangle, two barrels crossing, with ribs.
const PV = t => (1 - Math.abs(t) ** 1.7) ** .72; // from 0 at the wall to 1 at the ridge
function vault(x0, x1, z0, z1, ys, rise, o = {}) {
  const n = o.n || 8, b = B('cv'), H = (u, v) => ys + rise * Math.max(PV(u), PV(v)), P = (i, j) => { const u = i / n * 2 - 1, v = j / n * 2 - 1; return [lerp(x0, x1, i / n), H(u, v), lerp(z0, z1, j / n)]; }, gone = o.gone || (() => false);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (gone(i / n, j / n)) continue; const a = P(i, j), c = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1), u = (i + .5) / n * 2 - 1, v = (j + .5) / n * 2 - 1, along = PV(u) > PV(v), uv = p => along ? [p[2] / 2, (p[0] + p[1]) / 2] : [p[0] / 2, (p[2] + p[1]) / 2], T = (q) => { const N = unit(cross(sub(q[1], q[0]), sub(q[2], q[0]))), k = N[1] > 0 ? -1 : 1; for (const p of q) b.v(p, scl(N, k), uv(p), caTint(p, .95), 0); }; if (u * v > 0) { T([a, c, d]); T([a, d, e]); } else { T([a, c, e]); T([c, d, e]); } }
  const r = o.r || .16, rib = (f, k = r) => { let l = null; for (let i = 0; i <= 10; i++) { const p = f(i / 5 - 1); if (l && !gone((p[0] - x0) / (x1 - x0), (p[2] - z0) / (z1 - z0))) beam(B('cs'), l, p, k, k, 5, { sky: 0, k: 1.1 }); l = p; } }, X = t => lerp(x0, x1, (t + 1) / 2), Z = t => lerp(z0, z1, (t + 1) / 2), y = t => ys + rise * PV(t) - r * .5;
  rib(t => [X(t), y(t), Z(t)]); rib(t => [X(t), y(t), Z(-t)]); if (o.a !== 0) rib(t => [X(t), y(t), z0], r * 1.5); if (o.b) rib(t => [X(t), y(t), z1], r * 1.5); beam(B('cs'), [X(0), ys + rise + .1, Z(0)], [X(0), ys + rise - .45, Z(0)], .42, .26, 8, { sky: 0 });
}
// A pier: a thick core with thin shafts around it.
function pier(x, z, y0, y1, r = .72, shafts = [], o = {}) {
  const b = B('cs'), so = { sky: 0, k: 1 }; beam(b, [x, y0, z], [x, y0 + .55, z], r * 1.55, r * 1.45, 8, so); beam(b, [x, y0 + .55, z], [x, y0 + .8, z], r * 1.45, r * 1.05, 8, so); beam(b, [x, y0 + .8, z], [x, y1 - .7, z], r, r, 8, so); beam(b, [x, y1 - .7, z], [x, y1, z], r * 1.02, r * 1.5, 8, so);
  for (let i = 0; i < 4; i++) { const a = i * 1.5708, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; beam(b, [X, y0 + .8, Z], [X, y1 - .3, Z], .17, .17, 5, { sky: 0, k: 1.12 }); } posts.push({ x, z, r: r * 1.3, y0, y1: y1 + 1 });
  for (const [sx, sz, top] of shafts) { beam(b, [x + sx, y1 - .2, z + sz], [x + sx, top - .35, z + sz], .2, .2, 6, { sky: 0, k: 1.1 }); beam(b, [x + sx, top - .35, z + sz], [x + sx, top, z + sz], .22, .4, 6, { sky: 0, k: 1.1 }); }
}
const stairs = (ax, a, dir, f0, f1, y0, y1, base, m = 'cs') => { const n = Math.ceil(Math.abs(y1 - y0) / .4), h = (y1 - y0) / n, w = .5; for (let i = 0; i < n; i++) { const c = a + dir * i * w, d = c + dir * w, y = y0 + h * (i + (h > 0 ? 1 : 0)); if (ax === 'x') cbox(Math.min(c, d), base, f0, Math.max(c, d), y, f1, m); else cbox(f0, base, Math.min(c, d), f1, y, Math.max(c, d), m); } return a + dir * n * w; }; // returns where the stair ends
const ray = (p, q, w0, w1, k, c = [.30, .78, .70]) => { const d = unit(sub(q, p)), s = Math.abs(d[2]) > .8 ? [1, 0, 0] : [0, 0, 1], L = Math.hypot(...sub(q, p)), n = Math.max(2, Math.round(L / 4)), b = B('cray'); for (const t of [s, unit(cross(d, s))]) for (let i = 0; i < n; i++) { const f = i / n, g = (i + 1) / n, P = (h, e) => { const w = lerp(w0, w1, h) * e; return [0, 1, 2].map(j => lerp(p[j], q[j], h) + t[j] * w); }, V = [[P(f, -1), 0, 1 - f], [P(f, 1), 1, 1 - f], [P(g, 1), 1, 1 - g], [P(g, -1), 0, 1 - g]]; for (const j of [0, 1, 2, 0, 2, 3]) b.v(V[j][0], [0, 1, 0], [V[j][1], V[j][2]], c.map(v => v * k), 0); } };

function buildCathedral() {
  const { F, LOFT, GAL, SPR, CROWN, HX, AX, Z0, ZL, ZC, ZD, Z1, TX, BAY } = CA, rise = CROWN - SPR, naveBays = (ZC - Z0) / BAY, choirBays = (Z1 - ZD) / BAY, open = new Set(['-1:3', '1:5', '1:2']), th = .9, so = { sky: 0 };
  // floors
  const floor = (x0, x1, z0, z1, y = F, n = [0, 1, 0]) => sheet(B('cf'), (u, v) => [u, y, -v], x0, x1, -z1, -z0, n, 1, 4);
  floor(-AX, AX, Z0, ZC); floor(-TX, TX, ZC, ZD); floor(-AX, AX, ZD, Z1 + 7);
  // nave and choir, bay by bay
  const zs = [...Array(naveBays)].map((_, i) => [Z0 + i * BAY, i]).concat([...Array(choirBays)].map((_, i) => [ZD + i * BAY, 100 + i]));
  for (const [z, i] of zs) {
    const m = z + BAY / 2, choir = i >= 100, loft = z < ZL, broken = i === 5; vault(-HX, HX, z, z + BAY, SPR, rise, { b: z + BAY === ZC || z + BAY === Z1, gone: broken ? (u, v) => Math.hypot(u - .72, v - .5) < .3 : null });
    for (const s of [-1, 1]) {
      const f = s * HX - th / 2; const gap = open.has(s + ':' + i);
      gwall('z', z, z + BAY, f, th, F, GAL - .3, [{ c: m, hw: 2.25, y0: F, ys: -22, roll: [0, th], rr: .16 }]);
      gwall('z', z, z + BAY, f, th, GAL - .3, SPR - .9, loft ? [] : gap ? [{ c: m, hw: 1.9, y0: GAL, ys: -16, roll: [0, th], rr: .1 }] : [-1, 1].map(q => ({ c: m + q * 1.25, hw: .92, y0: GAL + .95, ys: -15.4, roll: [s > 0 ? 0 : th], rr: .09 })));
      gwall('z', z, z + BAY, f, th, SPR - .9, CROWN + .6, loft ? [{ c: m, hw: 1, y0: LOFT, ys: LOFT + 1.4, roll: [0, th], rr: .12 }] : []); if (!loft) lancet('z', m, f + (s > 0 ? 0 : th), 1.15, -11.5, -9.6, -s, { k: 1.25, lim: q => Math.abs(q[0]) < HX + .1 });
      cbox(f + (s > 0 ? -.16 : th), GAL - .45, z, f + (s > 0 ? 0 : th + .16), GAL - .2, z + BAY, 'cs', { ghost: 1, k: 1.2 }); cbox(f + (s > 0 ? -.13 : th), SPR - 1.1, z, f + (s > 0 ? 0 : th + .13), SPR - .9, z + BAY, 'cs', { ghost: 1, k: 1.2 });
      // aisle and gallery above it
      const a = Math.min(s * HX, s * AX), e = Math.max(s * HX, s * AX); vault(a, e, z, z + BAY, -22, 4, { n: 6, r: .1 }); cbox(s > 0 ? HX : -AX, GAL - .5, z, s > 0 ? AX : -HX, GAL, z + BAY, 'cs', { k: .95 });
      const door = !choir && (s < 0 ? i === 3 : i === 5); // to the hall of statues in the west, to the room of the book in the east
      const tall = z < ZL + BAY; gwall('z', z, z + BAY, s > 0 ? AX : -AX - th, th, F, tall ? LOFT + 3.6 : SPR - .4, door ? [{ c: m, hw: 1.25, y0: F, ys: -25, roll: [s > 0 ? 0 : th], rr: .16 }] : []); if (!door) lancet('z', m, s * AX, 1.2, -25.4, -21.6, -s, { k: 1, lim: q => q[1] < -17.5 && q[0] * s > 1 }); if (!loft) lancet('z', m, s * AX, .75, -16.1, -14.9, -s, { k: .8, lim: q => q[1] > GAL - .6 && q[0] * s > HX - .5 });
      sheet(B('cv'), (m, v) => { const u = m / (AX - HX); return [lerp(s * HX, s * AX, u), loft ? LOFT + 3.2 : tall ? lerp(LOFT + 3.2, lerp(SPR - 1.1, -13.9, u), (v - ZL) / BAY) : lerp(SPR - 1.1, -13.9, u), v]; }, 0, AX - HX, z, z + BAY, [0, -1, 0], .8, 2);
      if (!loft && i % 2 === (s > 0 ? 1 : 0)) ray([s * (HX - .5), -9.4, m], [-s * 3.6, F + .2, m + (choir ? 0 : 5)], .9, 2.1, .16);
    }
  }
  sheet(B('cv'), (u, v) => [u, CROWN + .75, v], -AX - 1, AX + 1, Z0 - 1.6, Z1 + 9, [0, -1, 0], .55, 6); sheet(B('cv'), (u, v) => [u, CROWN + .75, v], -TX - 1, TX + 1, ZC - 1, ZD + 1, [0, -1, 0], .55, 6); // the rock over the vaults
  for (const [z, i] of zs.concat([[ZC, 98], [Z1, 199]])) if (z > Z0) for (const s of [-1, 1]) { const cr = z === ZC || z === ZD; pier(s * HX, z, F, -21.9, cr ? 1.05 : .74, [[-s * (cr ? .95 : .62), 0, SPR]]); cbox(s * HX - .62, -22, z - (cr ? .95 : .72), s * HX + .62, SPR - .2, z + (cr ? .95 : .72), 'cs', { k: 1.05 }); beam(B('cs'), [s * AX - s * .1, F, z], [s * AX - s * .1, -22, z], .3, .3, 6, so); }
  // crossing and transepts
  vault(-HX, HX, ZC, ZD, SPR, rise + 1.2, { n: 10, b: 1 }); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = HX + k * (TX - HX) / 3, e = HX + (k + 1) * (TX - HX) / 3; vault(Math.min(s * a, s * e), Math.max(s * a, s * e), ZC, ZD, SPR, rise, { b: 1 }); }
  for (const s of [-1, 1]) { const a = s > 0 ? AX : -TX, e = s > 0 ? TX : -AX;
    gwall('x', a, e, ZC - th, th, F, CROWN + .6); gwall('x', a, e, ZD, th, F, CROWN + .6); for (const q of [16.6, 22.4]) { lancet('x', s * q, ZD, 1.3, -24, -15.5, -1, { k: 1.1 }); lancet('x', s * q, ZC, 1.1, -14.6, -10.6, 1, { k: 1.1 }); }
    gwall('z', ZC, ZD, s > 0 ? TX : -TX - th, th, F, CROWN + .6); lancet('z', -21, s * TX, 1.9, -25, -13.6, -s, { k: 1.3 }); for (const q of [-24.6, -17.4]) lancet('z', q, s * TX, 1, -24.5, -15.5, -s, { k: 1.1 });
    gwall('x', s > 0 ? HX : -AX, s > 0 ? AX : -HX, ZC - th, th, GAL, CROWN + .6, [{ c: s * 9.6, hw: 1.2, y0: GAL, ys: -15.2, roll: [th], rr: .12 }]); gwall('x', s > 0 ? HX : -AX, s > 0 ? AX : -HX, ZD, th, -22, CROWN + .6);
    cbox(s > 0 ? 8 : -12.2, GAL - .5, ZC, s > 0 ? 12.2 : -8, GAL, ZC + 2.6, 'cs'); beam(B('cs'), [s * 8.2, GAL - .5, ZC + 2.3], [s * 8.2, F, ZC + 2.3], .34, .4, 8, so); posts.push({ x: s * 8.2, z: ZC + 2.3, r: .4, y0: F, y1: GAL - .4 }); stairs('x', s * 12.2, s, ZC, ZC + 2.6, GAL, F, F); }
  // the end: five tall windows around the altar
  const pts = []; for (let i = 0; i <= 5; i++) { const a = Math.PI * i / 5; pts.push([Math.cos(a) * -HX, Z1 + Math.sin(a) * 5.8]); }
  for (let i = 0; i < 5; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = unit([-(z1 - z0), 0, x1 - x0]), nn = (x0 + x1) / 2 * n[0] + ((z0 + z1) / 2 - Z1) * n[2] > 0 ? scl(n, -1) : n, P = (u, y, w = 0) => [lerp(x0, x1, u / L) + nn[0] * w, y, lerp(z0, z1, u / L) + nn[2] * w]; sheet(B('cs'), (u, v) => P(u, v), 0, L, F, CROWN + 1, nn, 1);
    const hw = L * .3, c = L / 2, y0 = -23.2, ys = -12.4, g = B('cg'); for (let q = 0; q < 8; q++) { const u0 = (q / 4 - 1) * hw, u1 = ((q + 1) / 4 - 1) * hw, a = ys + PT(u0, hw), e = ys + PT(u1, hw), top = ys + PT(0, hw), R = [[u0, y0], [u1, y0], [u1, e], [u0, a]]; for (const j of [0, 1, 2, 0, 2, 3]) g.v(P(c + R[j][0], R[j][1], .08), nn, [(R[j][0] / hw + 1) / 2, (R[j][1] - y0) / (top - y0)], [1.7, 1.75, 1.6], 0); }
    let l = null; for (let q = 0; q <= 8; q++) { const u = (q / 4 - 1) * hw, p = P(c + u, ys + PT(u, hw), .12); if (l) beam(B('cs'), l, p, .16, .16, 5, so); l = p; } for (const q of [-hw, 0, hw]) beam(B('cs'), P(c + q, y0, .12), P(c + q, ys, .12), q ? .16 : .08, q ? .16 : .08, 5, so);
    beam(B('cs'), P(0, F, .1), P(0, SPR, .1), .3, .24, 7, so); beam(B('cs'), P(0, SPR, .1), [0, CROWN - .2, Z1 + .3], .2, .16, 5, so); { const A = P(0, SPR), D = P(L, SPR), top = [0, CROWN + .1, Z1]; for (let r = 0; r < 4; r++) { const h = t => [0, 1, 2].map(j => j === 1 ? lerp(SPR, top[1], PV(1 - t)) : 0), q = (p, t) => [lerp(p[0], top[0], t), lerp(SPR, top[1], Math.sin(t * 1.5708)), lerp(p[2], top[2], t)], a = r / 4, e = (r + 1) / 4; cq(B('cv'), q(A, a), q(D, a), q(D, e), q(A, e), [[0, a * 3], [2, a * 3], [2, e * 3], [0, e * 3]], [0, -1, 0], .9); } }
    for (let q = 0; q < 6; q++) { const p = P(L * (q + .5) / 6, F, -.35); boxes.push({ x0: p[0] - .5, x1: p[0] + .5, y0: F - 1, y1: CROWN, z0: p[2] - .5, z1: p[2] + .5 }); } for (const y of [-21, -15]) WINDOWS.push({ p: P(c, y, .6), n: nn, g: 3.4, lim: q => Math.abs(q[0]) < HX + 1 || q[2] < ZD }); if (i % 2 === 0) ray(P(c, -14, .3), [(x0 + x1) / 2 * .1, F + .3, Z1 - 7 - i], .9, 2.4, .2); }
  floor(-HX - .5, HX + .5, Z1, Z1 + 6);
  // the ends of the aisles beside the choir, and steps up to the altar
  for (const s of [-1, 1]) gwall('x', s > 0 ? HX : -AX, s > 0 ? AX : -HX, Z1, th, F, CROWN); for (let i = 0; i < 4; i++) cbox(-HX + .3, F - .3, -5 + i * .9, HX - .3, F + .28 * (i + 1), Z1 + 5.4, 'cf', { ghost: 0 });
  // north end: the loft, the organ, the round window above it
  gwall('x', -AX - th, AX + th, Z0 - 1.6, 1.6, F, CROWN + 1.6, [{ c: 0, hw: 1, y0: LOFT, ys: LOFT + 1.45, roll: [1.6], rr: .14 }]); cbox(-AX, LOFT - .6, Z0, AX, LOFT, ZL, 'cs', { top: 'cf' });
  { const g = B('co'), R = 1.12, y = -7.62, z = Z0 + .1; const V = [[-R, -R], [R, -R], [R, R], [-R, R]].map(([a, b]) => [[a, y + b, z], [(a / R + 1) / 2, (b / R + 1) / 2]]); for (const j of [0, 1, 2, 0, 2, 3]) g.v(V[j][0], [0, 0, 1], V[j][1], [1.5, 1.5, 1.4], 0); ringZ(0, y, z, R, .13); WINDOWS.push({ p: [0, y, z + .6], n: [0, 0, 1], g: 3.6, lim: q => Math.abs(q[0]) < HX + 1 }); }
  for (let x = -HX + .4; x < HX - .2; x += 1.1) if (Math.abs(x) > .4) beam(B('cs'), [x, LOFT, ZL - .15], [x, LOFT + .85, ZL - .15], .1, .07, 6, so); cbox(-HX, LOFT + .85, ZL - .3, HX, LOFT + 1.02, ZL, 'cs', { ghost: 1 }); boxes.push({ x0: -HX, x1: HX, y0: LOFT, y1: LOFT + 1.02, z0: ZL - .3, z1: ZL });
  for (const s of [-1, 1]) { // the organ stands on both sides of the door, its tallest pipes outside
    cbox(s > 0 ? 1.7 : -5, LOFT, Z0 + .05, s > 0 ? 5 : -1.7, LOFT + 1.3, Z0 + 1.2, 'cb', { k: 1.2 }); for (let i = 0; i < 9; i++) { const x = s * (1.95 + i * .36), h = 1.9 + (Math.abs(i - 5.5) < 1 ? 3.1 : i * .28 + (i % 2) * .15), r = .10 + h * .014; beam(B('cm'), [x, LOFT + 1.3, Z0 + .7], [x, LOFT + 1.75, Z0 + .7], .03, r, 7, { sky: 0, tint: [.42, .44, .40] }); beam(B('cm'), [x, LOFT + 1.75, Z0 + .7], [x, LOFT + 1.75 + h, Z0 + .7], r, r, 7, { sky: 0, tint: scl([.46, .48, .42], .8 + hash(i, 3, 571) * .35) }); }
    const e = stairs('z', ZL, 1, s > 0 ? 7.2 : -10.2, s > 0 ? 10.2 : -7.2, LOFT, GAL, GAL - .2); gwall('z', ZL, e, s > 0 ? 7 : -7.2, .2, GAL, GAL + 1.1); }
}
/* ---------- what is left inside ---------- */
const WICKS = [], CANDLE = [1.35, .70, .26], tallow = (x, y, z, h) => { beam(B('glow'), [x, y, z], [x, y + h, z], .05, .045, 5, { tint: [1, .86, .62], sky: 0 }); WICKS.push([x, y + h + .09, z]); };
const shoal = (x, y, z, n, r, g = 1) => { for (let i = 0; i < n; i++) { const a = i * 2.4, q = r * Math.sqrt((i + .5) / n); tallow(x + Math.cos(a) * q, y, z + Math.sin(a) * q, .12 + hash(i, x * 9, 581) * .3); } lamp3(x, y + .8, z, 7.5, CANDLE, g * .85); }; // a crowd of candles with one light
// An iron lever in the case of the organ, with thick old pipes that go up into the rock, stained black.
const LEVER5 = [3.35, CA.LOFT + .82, CA.Z0 + 1.42]; { const [x, y, z] = LEVER5, I = k => ({ sky: 0, tint: [.125 * k, .135 * k, .14 * k] }), K = { sky: 0, tint: [.012, .012, .014] };
  for (const s of [-1, 1]) { beam(B('cm'), [x + s * .13, y - .82, z], [x + s * .13, y + .12, z], .05, .045, 5, I(1)); } beam(B('cm'), [x, y - .82, z - .02], [x, y - .72, z - .02], .32, .30, 8, I(.8));
  for (const [dx, r] of [[.62, .15], [1.02, .11], [-.58, .12]]) { const X = x + dx, Z = z - .12; beam(B('cm'), [X, CA.LOFT, Z], [X, CA.LOFT + 5.4, Z], r, r, 8, I(1.1)); for (const h of [.5, 1.9, 3.4]) beam(B('cm'), [X, CA.LOFT + h, Z], [X, CA.LOFT + h + .13, Z], r * 1.32, r * 1.32, 8, I(1.5)); for (let i = 0; i < 3; i++) { const q = i * 2 + dx, h = hash(i, dx * 9, 591); beam(B('cm'), [X + Math.cos(q) * r * .96, CA.LOFT + 1.95 - h * .2, Z + Math.abs(Math.sin(q)) * r * .96], [X + Math.cos(q) * r * .98, CA.LOFT + .55 + h * .9, Z + Math.abs(Math.sin(q)) * r * .98], .035, .012, 5, K); } }
  posts.push({ x: x + .8, z: z - .12, r: .3, y0: CA.LOFT - 1, y1: CA.LOFT + 5, hid: 1 }); shoal(x - 1.15, CA.LOFT, z + .15, 5, .28, .8); }
function furnish() {
  const { F, LOFT, GAL, HX, AX, ZL, ZC, Z1, SPR, CROWN } = CA, so = { sky: 0 }, top = F + 1.12;
  // the altar: a long block on the steps, candles that somebody has lit
  cbox(-1.9, top, .2, 1.9, top + 1.05, 1.5, 'cs', { k: 1.15 }); cbox(-2.15, top + 1.05, .05, 2.15, top + 1.25, 1.65, 'cs', { k: 1.3 }); shoal(-1.55, top + 1.25, .9, 5, .35, .9); shoal(1.55, top + 1.25, .9, 5, .35, .9); shoal(-3.4, top, 2.2, 9, .8, .8); shoal(3.4, top, 2.2, 9, .8, .8);
  for (const [x, z, n] of [[-4.4, ZL - .8, 7], [4.4, ZL - .8, 7]]) shoal(x, LOFT + 1.02, z + .65, n, .16, .9); for (const [x, z] of [[-7, -55.4], [7, -43.4], [-7, -31.4], [11.2, -61], [-11.2, -46.4]]) shoal(x, GAL, z, 8, .5, .85);
  // iron rings that hung over the nave: two still do
  const wheel = (x, y, z, r, tilt, cut) => { const P = a => [x + Math.cos(a) * r, y + Math.cos(a) * r * tilt, z + Math.sin(a) * r], o = { sky: 0, tint: [.30, .30, .27] }; for (let i = 0; i < 16; i++) beam(B('cm'), P(i / 16 * 6.2832), P((i + 1) / 16 * 6.2832), .06, .06, 5, o); for (let i = 0; i < 4; i++) { beam(B('cm'), P(i * 1.5708), [x, y, z], .04, .04, 4, o); if (!cut) beam(B('cm'), P(i * 1.5708), [x, y + 2.2, z], .025, .025, 4, o); } if (!cut) { beam(B('cm'), [x, y + 2.2, z], [x, CROWN, z], .04, .04, 4, o); for (let i = 0; i < 8; i++) { const p = P(i / 8 * 6.2832 + .2); tallow(p[0], p[1] + .05, p[2], .24); } lamp3(x, y + .3, z, 10, CANDLE, .7); } };
  wheel(0, -13.6, -60, 1.7, 0); wheel(0, -13.9, -42, 1.7, .05); wheel(1.6, F + .55, -50, 1.7, .32, 1);
  // stones that fell out of the broken vault
  for (let i = 0; i < 26; i++) { const a = hash(i, 1, 591) * 6.28, r = Math.sqrt(hash(i, 2, 591)) * 4.4, x = 1.6 + Math.cos(a) * r, z = -42 + Math.sin(a) * r * .9, q = .25 + hash(i, 3, 591) * .6, y = F + (r < 1.8 ? .4 : 0); if (Math.abs(x) > 4.9) continue; cbox(x - q, y - .1, z - q * .8, x + q * 1.2, y + q * 1.1, z + q, 'cs', { k: .95 }); }
}
// The side rooms, dry only at low water: statues in the west, the monks' books in the east.
const STATUES = [[-28.6, -60.4, .5], [-28.8, -55.6, 1.2], [-28.8, -49.2, 1.7], [-26, -47, 2.6], [-20.6, -46.9, 3.5], [-17.6, -49.4, 4.2], [-17.4, -59.6, 5.2], [-21, -61.2, 6.0], [-25.4, -61, .3]], BOOK5 = [25.7, -42];
function buildRooms() {
  const { F } = CA, so = { sky: 0 }, room = (x0, x1, z0, z1, door, side) => {
    sheet(B('cf'), (u, v) => [u, F, -v], x0, x1, -z1, -z0, [0, 1, 0], .95, 4); const y1 = -19.3, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
    gwall('x', x0 - .9, x1 + .9, z0 - .9, .9, F, y1); gwall('x', x0 - .9, x1 + .9, z1, .9, F, y1); const hole = [{ c: door, hw: 1.25, y0: F, ys: -25, roll: [side < 0 ? 0 : .9], rr: .14 }];
    gwall('z', z0, z1, x0 - .9, .9, F, y1, side > 0 ? hole : []); gwall('z', z0, z1, x1, .9, F, y1, side < 0 ? hole : []);
    for (const [a, b] of [[x0, xm], [xm, x1]]) for (const [c, d] of [[z0, zm], [zm, z1]]) vault(a, b, c, d, -24.4, 4.4, { n: 6, r: .12, b: 1 }); pier(xm, zm, F, -24.4, .5);
    const a = side < 0 ? x1 + .9 : 12.9, b = side < 0 ? -12.9 : x0 - .9; sheet(B('cf'), (u, v) => [u, F, -v], a - .9, b + .9, -door - 1.25, -door + 1.25, [0, 1, 0], .9, 4); for (const s of [-1, 1]) cbox(a, F, door + (s > 0 ? 1.25 : -1.9), b, -21.6, door + (s > 0 ? 1.9 : -1.25), 'cs', { k: .85 }); cbox(a, -22.7, door - 1.3, b, -21.6, door + 1.3, 'cs', { k: .8 }); };
  room(-31, -15, -63, -45, -54, -1); room(15, 29, -50, -34, -42, 1);
  for (const [x, z] of STATUES) { cbox(x - .62, F, z - .62, x + .62, F + .34, z + .62, 'cs', { k: 1.1 }); posts.push({ x, z, r: .42, y0: F, y1: F + 2.3 }); } cbox(-28.9, F, -52.9, -27.7, F + .34, -51.7, 'cs', { k: 1.1 }); // one stand is empty
  const bier = (x, z, w, d, n, r, g) => { cbox(x - w, F, z - d, x + w, F + .62, z + d, 'cs', { k: 1.05 }); shoal(x, F + .62, z, n, r, g); }; // low stones for the candles, higher than the last water
  bier(-21.4, -57.2, .6, .4, 8, .3, .8); bier(-16.3, -57.4, .5, .5, 6, .25, .75); bier(-29.9, -57.6, .5, .5, 6, .25, .75); bier(-24.4, -45.9, .6, .4, 6, .25, .7);
  for (const [x, z, X, Z] of [[-26.8, -56, -28.2, -52.4], [23.7, -44.4, 25.6, -42.1]]) { ray([x, -20.2, z], [X, F + .4, Z], .45, 1.5, .34); lamp3((x + X) / 2, -23.6, (z + Z) / 2, 11, [.42, .78, .74], .95); } // a crack in the vault lets the pale light down
  // shelves, and a desk with one book
  TEX.shelf = makeTex(128, 64, (x, y) => { const row = y >> 4, by = y & 15; if (by > 13) return [70, 52, 36]; const k = Math.floor((x + hash(row, 0, 611) * 9) / (4 + row % 2)), h = hash(k, row, 612), top = 2 + hash(k, row, 613) * 4; if (h > .82 || by < top) return [12, 14, 12]; const e = (x + hash(row, 0, 611) * 9) % (4 + row % 2) < 1 ? .55 : 1; return scl([[86, 46, 34], [52, 66, 54], [92, 80, 54], [40, 46, 58]][k & 3], e * (.7 + hash(x, y, 614) * .35)); }); MAT.cd = caMat(TEX.shelf, { double: 1 });
  const shelf = (x0, z0, x1, z1) => { const w = Math.hypot(x1 - x0, z1 - z0), n = Math.abs(x1 - x0) > Math.abs(z1 - z0) ? [0, 0, z0 < -42 ? 1 : -1] : [-1, 0, 0]; sheet(B('cd'), (u, v) => [lerp(x0, x1, u / w), v, lerp(z0, z1, u / w)], 0, w, F + .1, F + 3.7, n, 1.2, 4); const t = .55, q = [Math.min(x0, x1) - (n[0] ? 0 : .06), Math.min(z0, z1) - (n[0] ? .06 : n[2] > 0 ? t : 0), Math.max(x0, x1) + (n[0] ? t : .06), Math.max(z0, z1) + (n[0] ? .06 : n[2] > 0 ? 0 : t)]; cbox(q[0], F + 3.7, q[1], q[2], F + 3.9, q[3], 'cb'); cbox(q[0], F, q[1], q[2], F + .1, q[3], 'cb'); boxes.push({ x0: q[0], x1: q[2], z0: q[1], z1: q[3], y0: F, y1: F + 3.9 }); };
  shelf(15.6, -49.4, 21.4, -49.4); shelf(22.6, -49.4, 28.4, -49.4); shelf(17, -34.6, 21.4, -34.6); shelf(22.6, -34.6, 28.4, -34.6); shelf(28.4, -44.6, 28.4, -36); shelf(18.6, -46.2, 22.4, -46.2);
  { const [x, z] = BOOK5, o = { sky: 0, k: 1.1 }; beam(B('cb'), [x, F, z], [x, F + 1.0, z], .22, .13, 7, o); beam(B('cb'), [x, F, z], [x, F + .12, z], .5, .42, 8, o); cq(B('cb'), [x - .32, F + .98, z + .42], [x - .32, F + .98, z - .42], [x + .3, F + 1.32, z - .42], [x + .3, F + 1.32, z + .42], [[0, 0], [1, 0], [1, 1], [0, 1]], [-.5, .8, 0], 1); posts.push({ x, z, r: .5, y0: F, y1: F + 1.3 }); bier(x + 1.6, z - 1.6, .45, .45, 7, .25, .85); bier(x + 1.6, z + 1.8, .4, .4, 5, .22, .7); bier(16, -46.6, .4, .4, 5, .2, .7); }
  shoal(17.2, F + 3.92, -49.7, 4, .2, .5);
  // an empty font in the east arm, the bell's frame in the west, a little pulpit that only high water reaches
  beam(B('cs'), [20, F, -20], [20, F + .75, -20], .34, .3, 8, so); beam(B('cs'), [20, F + .75, -20], [20, F + 1.15, -20], .4, .95, 8, so); beam(B('cr'), [20, F + 1.13, -20], [20, F + 1.16, -20], .8, .8, 8, { sky: 0, k: .3 }); posts.push({ x: 20, z: -20, r: .95, y0: F, y1: F + 1.2 });
  cbox(-5.3, -19.0, -10.4, -3.5, -18.5, -7.6, 'cs', { top: 'cf' }); beam(B('cs'), [-4.4, -21.6, -9], [-4.4, -19, -9], .12, 1.1, 8, so); for (const [a, b] of [[-10.4, -10.2], [-7.8, -7.6]]) cbox(-5, -18.5, a, -3.5, -17.6, b, 'cs');
}
function bakeWindows() {
  const CELLS = new Map(), R = 24; for (const w of WINDOWS) for (let i = Math.floor((w.p[2] - R) / 8); i <= (w.p[2] + R) / 8; i++) { if (!CELLS.has(i)) CELLS.set(i, []); CELLS.get(i).push(w); }
  for (const k of ['cs', 'cv', 'cf', 'cr', 'cb', 'cm', 'cd']) { const b = batches[k]; if (!b) continue; for (let i = 0; i < b.s.length; i++) { const j = i * 3, x = b.p[j], y = b.p[j + 1], z = b.p[j + 2], a = b.n[j], c = b.n[j + 1], d = b.n[j + 2]; let l = 0;
    for (const w of CELLS.get(Math.floor(z / 8)) || []) { const X = w.p[0] - x, Y = w.p[1] - y, Z = w.p[2] - z, q = Math.hypot(X, Y, Z) || .1; if (q > R || (w.lim && !w.lim([x, y, z]))) continue; const out = -(X * w.n[0] + Y * w.n[1] + Z * w.n[2]) / q, on = (X * a + Y * c + Z * d) / q; if (out < -.1) continue; l += w.g * (.22 + .78 * Math.max(0, on)) * (.25 + .75 * Math.max(0, out)) * (1 - q / R) ** 2 / (1 + q * q * .02); }
    b.s[i] = Math.min(1.5, l * .19); } }
}
const ringZ = (x, y, z, R, t) => { for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832, c = (i + 1) / 20 * 6.2832; beam(B('cs'), [x + Math.cos(a) * R, y + Math.sin(a) * R, z], [x + Math.cos(c) * R, y + Math.sin(c) * R, z], t, t, 5, { sky: 0, k: 1.15 }); } };

/* ---------- the water: one level surface through every room, with the building mirrored in it ---------- */
function makeWater(scene, cam) {
  const rt = new THREE.WebGLRenderTarget(240, 135, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), tm = new THREE.Matrix4(), u = { map: { value: rt.texture }, uM: { value: tm }, uTime: U.uTime, uFog: U.uFogIn, uFar: U.uFar, uStir: { value: 0 }, uDeep: { value: 1 }, uLP: U.uLP, uLC: U.uLC };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: 'uniform mat4 uM;varying vec4 vR;varying vec3 vW;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=uM*w;vec4 v=viewMatrix*w;vD=length(v.xyz);gl_Position=projectionMatrix*v;}', fragmentShader: `uniform sampler2D map;uniform float uTime,uFar,uStir,uDeep;uniform vec3 uFog;uniform vec4 uLP[${NL}];uniform vec3 uLC[${NL}];varying vec4 vR;varying vec3 vW;varying float vD;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float w(vec2 p){return n(p*.9+uTime*vec2(.10,.16))*.6+n(p*2.3-uTime*vec2(.22,.09))*.3+n(p*6.+uTime*.5)*.1;}
  void main(){ vec2 p=vW.xz; float e=.18,a=w(p),dx=w(p+vec2(e,0.))-a,dz=w(p+vec2(0.,e))-a; vec3 N=normalize(vec3(-dx*(1.1+uStir*2.5),1.,-dz*(1.1+uStir*2.5))),V=normalize(cameraPosition-vW);
  vec2 r=vR.xy/vR.w+N.xz*vec2(.16,.24); vec3 R=texture2D(map,clamp(r,.002,.998)).rgb; float f=.30+.66*pow(1.-max(dot(N,V),0.),3.);
  vec3 c=mix(vec3(.010,.066,.066),R*vec3(.80,1.,.96)+vec3(0.,.008,.010),f); for(int i=0;i<${NL};i++){ vec3 d=uLP[i].xyz-vW; float q=length(d),k=max(0.,1.-q/uLP[i].w); c+=uLC[i]*pow(max(dot(N,normalize(d/q+V)),0.),90.)*k*.9; }
  float g=clamp((vD-3.)/(uFar-3.),0.,1.); g=1.-pow(1.-g,1.7); gl_FragColor=vec4(mix(c,uFog,g),mix(mix(.30,.62,uDeep),.94,f)); }` });
  const x0 = -34, x1 = 34, z0 = CA.Z0, z1 = CA.Z1 + 6, g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); const mesh = new THREE.Mesh(g, m); mesh.position.set((x0 + x1) / 2, WATER.y, (z0 + z1) / 2); mesh.renderOrder = 3; mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
  const v = new THREE.PerspectiveCamera(), E = new THREE.Vector3(), Tt = new THREE.Vector3(), rot = new THREE.Matrix4(), pl = new THREE.Plane(), cp = new THREE.Vector4(), q = new THREE.Vector4();
  return { mesh, u, step() { u.uDeep.value = clamp((WATER.y - CA.F) / 4); WATER.u.value = mesh.position.y = WATER.y; }, reflect(renderer, hide = []) {
    if (!mesh.visible) return; const y = WATER.y; if (cam.position.y < y + .05) return; cam.updateMatrixWorld(); E.setFromMatrixPosition(cam.matrixWorld); rot.extractRotation(cam.matrixWorld); Tt.set(0, 0, -1).applyMatrix4(rot).add(E);
    v.position.set(E.x, 2 * y - E.y, E.z); v.up.set(0, 1, 0).applyMatrix4(rot); v.up.y *= -1; v.up.multiplyScalar(-1); Tt.y = 2 * y - Tt.y; v.up.set(0, 1, 0).applyMatrix4(rot).reflect(new THREE.Vector3(0, 1, 0)); v.lookAt(Tt); v.far = cam.far; v.near = cam.near; v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix);
    tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(Tt.set(0, 1, 0), E.set(0, y - .02, 0)).applyMatrix4(v.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const p = v.projectionMatrix; q.set((Math.sign(cp.x) + p.elements[8]) / p.elements[0], (Math.sign(cp.y) + p.elements[9]) / p.elements[5], -1, (1 + p.elements[10]) / p.elements[14]); cp.multiplyScalar(2 / cp.dot(q)); p.elements[2] = cp.x; p.elements[6] = cp.y; p.elements[10] = cp.z + 1; p.elements[14] = cp.w;
    const was = hide.map(o => o.visible), rw = U.uRes.value.x, rh = U.uRes.value.y; hide.forEach(o => { o.visible = false; }); mesh.visible = false; U.uRes.value.set(rt.width, rt.height); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, v); mesh.visible = true; U.uRes.value.set(rw, rh); hide.forEach((o, i) => { o.visible = was[i]; }); renderer.setRenderTarget(null);
  } };
}
