// game.js: moods, walking, flying, magic, sound, menus and the low-resolution picture.
{
const LEVEL = LV.n, $ = i => document.getElementById(i), canvas = $('view'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;


THREE.ColorManagement.enabled = false;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1); renderer.autoClear = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(68, 1, .08, 160); cam.rotation.order = 'YXZ';
const rt = new THREE.WebGLRenderTarget(400, 260, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });

const meshes = {}, buildMeshes = () => { const out = []; for (const k in batches) { const m = new THREE.Mesh(batches[k].geo(), MAT[k]); m.frustumCulled = false; if (MAT[k].transparent) m.renderOrder = 2; meshes[k] = m; scene.add(m); out.push(m); delete batches[k]; } return out; };
if (typeof holdTorches === 'function') holdTorches(); buildMeshes();
INST.forEach(m => scene.add(m));

/* sky */
const skyU = { uFogOut: U.uFogOut, uTop: { value: new THREE.Vector3() }, uMoon: { value: 0 }, uBand: { value: new THREE.Vector3() }, uTime: U.uTime }; // uBand: light behind the hills (level 4)
const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 16, 12), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: skyU,
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 uFogOut,uTop,uBand;uniform float uMoon,uTime;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec3 e=normalize(d);float y=clamp(e.y,0.,1.);vec3 c=mix(uFogOut,uTop,smoothstep(.12,.75,y));
  vec2 q=e.xz/(y+.25)*2.2+uTime*.012;float k=n(q)*.6+n(q*2.3)*.4;c*=1.+(k-.5)*.5*smoothstep(.15,.5,y);
  c+=uBand*smoothstep(.0,.2,y)*smoothstep(.72,.22,y)*(.7+.6*k);
  float m=dot(e,normalize(vec3(.42,.5,-.76)));c+=uMoon*(vec3(.75,.82,.9)*step(.9975,m)*(.75+.25*n(e.xy*60.))+vec3(.14,.19,.26)*pow(max(m,0.),40.));
  gl_FragColor=vec4(c,1.);}`
})); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

/* drifting mist, light shaft, candle flames, small floating things */
const puffMat = (color, op, add) => new THREE.SpriteMaterial({ map: TEX.puff, color, opacity: op, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
const floorLow = (x, z) => LV.roof(x, z) < 90 ? LV.floor(x, z) : groundH(x, z);
const mist = [], mistM = puffMat(0xffffff, .16);
for (let i = 0; i < WORLD.mist; i++) { const s = new THREE.Sprite(mistM), [x, z] = LV.mist(); s.position.set(x, floorLow(x, z) + 1, z); const w = range(9, 17); s.scale.set(w, w * .3, 1); s.renderOrder = 4; s.userData = { x, a: rnd() * 6 }; scene.add(s); mist.push(s); }
const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 15.4, 10, 1, true), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Vector3() }, uTime: U.uTime },
  vertexShader: 'varying vec2 v;varying float f;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(normalize(normalMatrix*normal).z)*clamp((34.-length(p.xyz))/14.,0.,1.);gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying vec2 v;varying float f;uniform vec3 c;uniform float uTime;void main(){float s=.7+.3*sin(v.x*44.+uTime*.2)*sin(v.x*18.-uTime*.13);gl_FragColor=vec4(c*.17*s*f*f*smoothstep(0.,.35,v.y),1.);}'
})); shaft.position.set(...LV.shaft); shaft.renderOrder = 5; scene.add(shaft);
const rays = RAYS.map(([x, y, z, w], i) => { const u = { c: { value: new THREE.Vector3() }, uTime: U.uTime }, m = shaft.material.clone(); m.uniforms = u; const s = new THREE.Mesh(new THREE.CylinderGeometry(w * .7, w, 17, 8, 1, true), m); s.position.set(x, y, z); s.rotation.z = .22; s.rotation.x = -.12; s.renderOrder = 5; scene.add(s); return u.c.value; });
const flameM = puffMat(LV.flame || 0xffb050, 1, 1), bloodM = puffMat(0xff6a26, 1, 1), flames = [...CANDLES.map(c => [c[0], c[1] + .09, c[2], 1]), ...FIRES].map(c => { const s = new THREE.Sprite(c[4] ? bloodM : flameM); s.position.set(c[0], c[1], c[2]); s.userData.k = c[3]; s.renderOrder = 6; scene.add(s); return s; });
const motes = { n: 260, p: [], g: new THREE.BufferGeometry() }; motes.a = new Float32Array(motes.n * 3); motes.g.setAttribute('position', new THREE.BufferAttribute(motes.a, 3));
for (let i = 0; i < motes.n; i++) motes.p.push([range(-16, 16), range(0, 9), range(-16, 16), rnd() * 6]);
const moteM = new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, transparent: true, depthWrite: false }), moteO = new THREE.Points(motes.g, moteM); moteO.frustumCulled = false; moteO.renderOrder = 5; scene.add(moteO);

/* crows in the court */
const crowG = new THREE.BufferGeometry(); crowG.setAttribute('position', new THREE.Float32BufferAttribute([0, .2, .24, 0, -.02, -.02, 0, .1, -.34, 0, .06, .1, -.62, .06, -.12, 0, .06, -.16, 0, .06, .1, 0, .06, -.16, .62, .06, -.12], 3));
const crowM = new THREE.MeshBasicMaterial({ color: 0x0c0f0e, side: THREE.DoubleSide });
const crows = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(crowG.clone(), crowM); scene.add(m); return { m, h: LV.crows(), a: rnd() * 6, t: -1, d: i * .13 + rnd() * .2 }; });

/* final pass: 15-bit colour with ordered dithering */
const postU = { t: { value: rt.texture }, r: U.uRes, k: U.uRetro, dark: { value: 0 }, hurt: { value: 0 } };
const post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms: postU, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 v;uniform sampler2D t;uniform vec2 r;uniform float k,dark,hurt;
  float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);} float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
  void main(){vec3 c=texture2D(t,v).rgb;c*=1.-.42*pow(length(v-.5)*1.3,2.4);c=mix(c,vec3(.5,.02,.03),hurt*smoothstep(.15,.75,length(v-.5)));
  if(k>.5){c=floor(c*31.+b4(v*r))/31.;} gl_FragColor=vec4(c*(1.-dark),1.);}`
})), postS = new THREE.Scene(), postC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); post.frustumCulled = false; postS.add(post);

// The normal look is drawn as fine as the screen shows it, up to 1080 lines, and less finely on a machine that cannot keep up. The pixel look has 270 lines.
let fine = 1, slowN = 0, frameN = 0, spent = 0; const fineH = h => Math.round(Math.max(360, Math.min(1080, h * Math.min(devicePixelRatio || 1, 2)) * fine));
function size() {
  const w = innerWidth, h = innerHeight, px = U.uRetro.value > .5, H = px ? 270 : fineH(h), W = Math.max(1, Math.round(H * w / h)); canvas.style.imageRendering = px ? '' : 'auto'; if (rt.samples !== (px ? 0 : 4)) { rt.samples = px ? 0 : 4; rt.dispose(); }
  renderer.setSize(W, H, false); rt.setSize(W, H); U.uRes.value.set(W, H); cam.aspect = w / h; cam.fov = w < h ? 82 : 68; cam.updateProjectionMatrix();
}
addEventListener('resize', size);

/* ---------- state ---------- */
const P = { x: LV.start[0], y: 0, z: LV.start[1], vy: 0, yaw: LV.start[2], pitch: .02, air: false, eye: 0 };
let mode = 'menu', mood = LV.mood, lamp = false, lampOwn = false, dimT = 0, dimWait = 1, play = false, started = false, bob = 0, stepAt = 0, inside = 0, found = new Set(), last = 0, T = 0, fade = 1, touch = false;
const keys = {}, stick = { x: 0, y: 0, id: null };
const cur = JSON.parse(JSON.stringify(MOODS[LV.mood]));
function setMood(i, user) { mood = i; document.querySelectorAll('#moods button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); }
const NEED = Math.ceil(SECRETS.length * .75); // the portal opens with every location and this many secret items; the rest is there for those who stay
const SEC = Object.fromEntries(SECRETS.map(q => [q[0], q])), items = new Set(), inv = { match: 0, feather: 0, mushroom: 0, leaf: 0, sand: 0, dust: 0 }, burnt = new Set(), fx = Object.fromEntries(MAGIC.map(m => [m.id, 0]));
// What stays with you from level to level: magics you have lit, and what you gave for them. gifts[level] = { item, icon, magic }.
const lore = { known: MAGIC.filter(m => m.base).map(m => m.id), gifts: {} };
const mine = () => lore.known.map(k => MAGIC.find(m => m.id === k)), keyMagic = () => { MAGIC.forEach(m => { m.key = undefined; }); mine().forEach((m, i) => { m.key = String((4 + i) % 10); }); for (const m of MAGIC) if (!lore.known.includes(m.id)) fx[m.id] = 0; }; keyMagic();
const ev = new Set(), SLOT = window.DUO && window.DUO.role === 'guest' ? 'with-' + window.DUO.code + '-' : ''; // ev: things that have happened in this level, shared when two play. SLOT: a guest's own saves stay untouched
let had = false, KIDS = null, CR = null, ARM = null, VG = null, NET = null, RITE = null, hurtK = 0, portal = null, done = false, played = 0, mapOn = false, glide = false, hinted = {};
function showFound() { $('rite-go').hidden = !done; $('unstick').hidden = !started; $('found').textContent = started ? `Locations ${found.size} of ${PLACES.length}. Secret items ${items.size} of ${SECRETS.length}.` : ''; }

/* ---------- walking ---------- */
const R = .34, TALL = 1.75, STEP = .52;
// Colliders sorted into 4 m squares, so only the ones near you are checked.
let grid; const NONE = { b: [], p: [] }, cellAt = (x, z) => grid.get(((x + 200) >> 2) * 1000 + ((z + 200) >> 2)) || NONE;
function regrid() {
  grid = new Map(); const add = (k, o, x0, x1, z0, z1) => { for (let i = (x0 + 199.4) >> 2; i <= (x1 + 200.6) >> 2; i++) for (let j = (z0 + 199.4) >> 2; j <= (z1 + 200.6) >> 2; j++) { const q = i * 1000 + j; if (!grid.has(q)) grid.set(q, { b: [], p: [] }); grid.get(q)[k].push(o); } };
  for (const b of boxes) if (!(b.seal !== undefined && burnt.has(b.seal))) add('b', b, b.x0, b.x1, b.z0, b.z1); for (const c of posts) add('p', c, c.x - c.r, c.x + c.r, c.z - c.r, c.z + c.r);
}
function floorAt(x, z, y) {
  let f = underTemple(x, z, y) ? LV.floor(x, z, y) : LV.ground ? Math.max(groundH(x, z), LV.ground(x, z)) : groundH(x, z); const c = cellAt(x, z);
  for (const b of c.b) if (x > b.x0 - .12 && x < b.x1 + .12 && z > b.z0 - .12 && z < b.z1 + .12 && b.y1 <= y + STEP && b.y1 > f) f = b.y1;
  for (const p of c.p) if (!p.tree && p.y1 <= y + STEP && p.y1 > f && (x - p.x) ** 2 + (z - p.z) ** 2 < p.r ** 2) f = p.y1;
  return f;
}
function blocked(x, z, y, free) {
  if (LV.solid(x, z, y)) return true;
  const q = cellAt(x, z);
  for (const b of q.b) if (b.y1 > y + STEP && b.y0 < y + TALL && x > b.x0 - R && x < b.x1 + R && z > b.z0 - R && z < b.z1 + R) return true;
  for (const c of q.p) if (c.y1 > y + STEP && c.y0 < y + TALL && (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + R) ** 2) return true;
  if (!underTemple(x, z, y)) { const h = groundH(x, z); if (h > y + STEP || h > LV.top) return true; if (!free) { const d = Math.hypot(x - P.x, z - P.z); if (d > 1e-5 && h > y - 1.3 && (h - groundH(P.x, P.z)) / d > 1.2) return true; } }
  return LV.out(x, z);
}
const waterY = (x, z) => { for (const w of WATERS) if (x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1) return w.y; return -99; };
// How far you can rise before your head meets stone.
function headroom(x, z, y, ny) { if (underTemple(x, z, y)) ny = Math.max(y, Math.min(ny, LV.roof(x, z, y) - 2.6)); for (const b of cellAt(x, z).b) if (x > b.x0 - .2 && x < b.x1 + .2 && z > b.z0 - .2 && z < b.z1 + .2 && b.y0 >= y + TALL - .15 && b.y0 < ny + TALL) return y; return ny; }
// Dropping off a ledge can leave you with a shoulder inside the wall, where every direction is refused. This slides you out to the nearest free spot.
function freeUp() {
  if (!blocked(P.x, P.z, P.y, 1)) return;
  for (let r = .04; r < 2.5; r += r < .8 ? .04 : .15) for (let i = 0; i < 24; i++) { const x = P.x + Math.cos(i * .2618) * r, z = P.z + Math.sin(i * .2618) * r; if (!blocked(x, z, P.y, 1) && floorAt(x, z, P.y) > -60) { P.x = x; P.z = z; return; } }
}
// The way out of anywhere: the nearest point of the main path.
function toPath() {
  const N = homeNav(); let b = LV.start, bd = 1e9; for (const [x, z] of LV.path()) { const d = Math.hypot(x - P.x, z - P.z); if (d < bd && navAt(N, x, z, floorAt(x, z, floorLow(x, z) + 1)) >= 0 && !blocked(x, z, floorAt(x, z, floorLow(x, z) + 1), 1)) { bd = d; b = [x, z]; } }
  P.x = b[0]; P.z = b[1]; P.y = P.eye = floorAt(P.x, P.z, floorLow(P.x, P.z) + 1); P.vy = 0; P.air = glide = false; setDown(); fade = 1; save();
}
const FV = { x: 0, y: 0, z: 0 };
// Crow flight lasts for the whole level, but you are not always in the air: wing says whether you are flying now.
let wing = false, liftT = 0; const setDown = () => { wing = false; };
function rise() { wing = true; liftT = T; FV.x = FV.z = 0; FV.y = 2.4; P.y = headroom(P.x, P.z, P.y, P.y + .3); P.air = true; glide = true; snd.gust(0); }
function fly(dt, f, s) {
  const run = keys.ShiftLeft || keys.ShiftRight, v = run ? 9 : 5, cp = Math.cos(P.pitch), k = 1 - Math.exp(-dt * 3.2);
  let ty = Math.sin(P.pitch) * f * v + (keys.Space ? 3.6 : 0) - (keys.KeyC ? 3.6 : 0); const cap = LV.capAt ? LV.capAt(P.x, P.z) : LV.cap, push = clamp((P.y - (cap - 1.5)) / 1.5);
  if (push > 0 && !underTemple(P.x, P.z, P.y)) { ty -= push * push * 6; if (push > .5 && ty < .5) tip('wind', 'The wind pushes you back down.', 14); } snd.gust(push);
  FV.x += ((-Math.sin(P.yaw) * f * cp + Math.cos(P.yaw) * s) * v - FV.x) * k; FV.z += ((-Math.cos(P.yaw) * f * cp - Math.sin(P.yaw) * s) * v - FV.z) * k; FV.y += (ty - FV.y) * k;
  const n = Math.ceil(Math.hypot(FV.x, FV.z) * dt / .12) || 1; for (let i = 0; i < n; i++) { const a = P.x + FV.x * dt / n, b = P.z + FV.z * dt / n; if (!blocked(a, P.z, P.y, 1)) P.x = a; else FV.x = 0; if (!blocked(P.x, b, P.y, 1)) P.z = b; else FV.z = 0; const g = floorAt(P.x, P.z, P.y); if (g > P.y) P.y = g; }
  const g = floorAt(P.x, P.z, P.y); let ny = Math.min(cap, P.y + FV.y * dt); if (ny > P.y) ny = headroom(P.x, P.z, P.y, ny); P.y = Math.max(g, ny); P.air = true; P.vy = 0; glide = true;
  if (P.y < g + .02 && ty < -.3 && !keys.Space && T - liftT > .9) { wing = glide = P.air = false; keys.KeyC = false; snd.step(surf(), 1); } // down on the ground: you walk again
}
function walk(dt) {
  freeUp();
  let f = 0, s = 0, turn = 0;
  if (keys.KeyW || keys.ArrowUp) f++; if (keys.KeyS || keys.ArrowDown) f--; if (keys.KeyD) s++; if (keys.KeyA) s--;
  if (keys.ArrowLeft) turn++; if (keys.ArrowRight) turn--; P.yaw += turn * dt * 1.9;
  f -= stick.y; s += stick.x; const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
  if (wing) { fly(dt, f, s); return; } snd.gust(0);
  const wade = !P.air && P.y < waterY(P.x, P.z) - .12, v = ((keys.ShiftLeft || keys.ShiftRight) ? 5.6 : 3.1) * (wade ? .6 : 1) * (fx.wolf > 0 ? 1.8 : 1);
  const dx = (-Math.sin(P.yaw) * f + Math.cos(P.yaw) * s) * v * dt, dz = (-Math.cos(P.yaw) * f - Math.sin(P.yaw) * s) * v * dt;
  const ox = P.x, oz = P.z, n = Math.ceil(Math.hypot(dx, dz) / .12) || 1;
  for (let i = 0; i < n; i++) {
    if (!blocked(P.x + dx / n, P.z, P.y)) P.x += dx / n; if (!blocked(P.x, P.z + dz / n, P.y)) P.z += dz / n;
    if (!P.air) { const g = floorAt(P.x, P.z, P.y); if (g > P.y - .6) P.y = g; else { P.air = true; P.vy = 0; } }
  }
  if (keys.Space && !P.air) { P.vy = fx.leap > 0 ? 9.2 : 4.9; if (fx.leap > 0) glide = 'leap'; P.air = true; keys.Space = false; }
  if (P.air && keys.Space && fx.fly > 0) { keys.Space = false; rise(); return; } // a second press in the air: up again
  if (P.air) {
    P.vy -= 13 * dt; if (glide && P.vy < (glide === 'leap' ? -5 : -2.6)) P.vy = glide === 'leap' ? -5 : -2.6; // the spell lets you down gently
    let ny = P.y + P.vy * dt; const g = floorAt(P.x, P.z, P.y);
    if (P.vy > 0 && headroom(P.x, P.z, P.y, ny) === P.y) { ny = P.y; P.vy = 0; }
    if (ny <= g) { ny = g; P.air = false; glide = false; if (P.vy < -3) snd.step(surf(), 1.6); P.vy = 0; } P.y = ny;
    if (P.y < -60) { [P.x, P.z] = LV.start; P.y = groundH(P.x, P.z); }
  }
  const moved = Math.hypot(P.x - ox, P.z - oz);
  if (!P.air) { bob += moved; if (bob - stepAt > (v > 4 ? 1.9 : 1.72)) { stepAt = bob; snd.step(surf(), v > 4 ? 1.2 : .8); } }
}
const surf = () => P.y < waterY(P.x, P.z) - .05 ? 'water' : LV.surf(P);

/* ---------- sound: all synthesised ---------- */
const WINDK = 1.2, RAINK = .42, FIREK = 1.05, HEARTHK = 1.05, THUNDERK = .55, SCREAMK = .52, LAUGHK = .24, DYINGK = .24, CRYK = .8, BELLK = .8; // how loud the recordings of takes.js are
const snd = (() => {
  let A, W = null, K = null, bed, bedWet, out, dry, wet, wind, brook, cave, windG, brookG, caveG, nb, gust = 0, next = 3, drip = 1, vol = .7; const S = {};
  const loop = (type, f, q) => { const s = A.createBufferSource(); s.buffer = nb; s.loop = true; const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = A.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(bed); s.start(0, Math.random() * 2); return [b, g]; };
  const tone = (f, t, d, g, type = 'sine', slide = 1, w = .3) => { const o = A.createOscillator(), e = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * slide, t + d); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + Math.min(.02, d / 3)); e.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(e); e.connect(dry); const s = A.createGain(); s.gain.value = w; e.connect(s).connect(wet); o.start(t); o.stop(t + d + .05); };
  const hit = (t, d, g, f, q, w) => { const s = A.createBufferSource(); s.buffer = nb; const b = A.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const e = A.createGain(); e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(e); e.connect(dry); const r = A.createGain(); r.gain.value = w; e.connect(r).connect(wet); s.start(t, Math.random() * 2, d + .05); };
  S.start = () => {
    if (A) { A.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C();
    out = A.createGain(); out.gain.value = vol; out.connect(A.destination); dry = A.createGain(); dry.connect(out); bed = A.createGain(); bed.connect(out);
    nb = A.createBuffer(1, A.sampleRate * 3, A.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const ir = A.createBuffer(2, A.sampleRate * 3.2, A.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
    const cv = A.createConvolver(); cv.buffer = ir; wet = A.createGain(); wet.connect(cv).connect(out); bedWet = A.createGain(); bedWet.connect(cv);
    // bed and bedWet carry the wind, the water and the steps: everything that may go on while an animal calls (wild.js).
    W = typeof makeWild === 'function' ? makeWild({ A, out, echo: cv, taps: [dry, wet], P, level: LV.n, fresh: FRESH, spots: LV.ravens, night: () => mood === 2, busy: () => !!song || !!vb || calls.length > 0 || A.currentTime < tuneEnd + 2 || !!(VG && VG.gaze()) || document.body.classList.contains('cine') }) : null; S.wild = W;
    K = typeof makeTakes === 'function' ? makeTakes({ A, dry, wet, bed, level: LV.n, fresh: FRESH }) : null; S.takes = K;
    S.loadClips(); S.loadSong();
    [wind, windG] = loop('lowpass', 380, .6); [brook, brookG] = loop('bandpass', 1150, .7); [cave, caveG] = loop('lowpass', 95, 2);
  };
  S.ctx = () => A && A.state === 'running' ? { A, dry, wet, nb } : null; // for a level that brings its own sounds
  S.vol = v => { vol = v; if (out) out.gain.setTargetAtTime(v, A.currentTime, .05); };
  S.hush = h => { if (A) h ? A.suspend() : A.resume(); };
  // Footsteps are real recordings (steps.wav: public domain, by Kenney, TinyWorlds and Fantozzi). Each entry is [start, length] in seconds.
  const CLIP = {leaf: [[0.0, 0.4], [0.4096, 0.471], [0.8908, 0.372], [1.2728, 0.329], [1.6122, 0.3], [1.922, 0.397], [2.3287, 0.335], [2.6735, 0.338]], mud: [[3.0217, 0.228], [3.2593, 0.233], [3.5019, 0.233], [3.7445, 0.234], [3.9887, 0.224]], squelch: [[4.2222, 0.257]], stone: [[4.4891, 0.205], [4.7044, 0.239], [4.9532, 0.242], [5.2049, 0.25], [5.4646, 0.296], [5.7711, 0.216], [5.9969, 0.193], [6.1998, 0.183], [6.3928, 0.192], [6.5952, 0.215]], urn: [[6.8205, 0.17], [7.0, 0.161]], lid: [[7.1713, 0.487], [7.6683, 0.434]], log: [[8.1123, 0.156], [8.2782, 0.242]]};
  let clips = null, side = 1, feet = true; const lastClip = {};
  S.loadClips = async () => { if (clips || S.loading) return; S.loading = true; try { const r = await fetch('steps.wav' + FRESH); if (r.ok) clips = await A.decodeAudioData(await r.arrayBuffer()); } catch (e) {} if (!voice) try { const r = await fetch('call.wav' + FRESH); if (r.ok) voice = await A.decodeAudioData(await r.arrayBuffer()); } catch (e) {} S.loading = false; }; // without the files, walking is simply silent and nobody calls
  S.clip = (k, g, w = .05, rate = 1, pan = 0, late = 0) => { if (!A || !clips) return; const L = CLIP[k]; let i = Math.random() * L.length | 0; if (i === lastClip[k]) i = (i + 1) % L.length; lastClip[k] = i;
    const s = A.createBufferSource(), e = A.createGain(), r = A.createGain(), t = A.currentTime + late; s.buffer = clips; s.playbackRate.value = rate * (.94 + Math.random() * .12); e.gain.value = g * (.82 + Math.random() * .3); r.gain.value = w; let n = s;
    if (pan && A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan; s.connect(p); n = p; } n.connect(e); e.connect(bed); e.connect(r).connect(bedWet); s.start(t, L[i][0], L[i][1]); };
  S.feet = v => { if (v !== undefined) feet = v; return feet; };
  S.step = (k, g) => { if (!A || !feet) return; const w = .04 + inside * .5, p = (side = -side) * .13; g *= .14;
    if (k === 'water') { S.clip('squelch', g * 1.1, w, .72, p); S.clip('mud', g * .7, w, .8, p, .05); }
    else if (k === 'mud') S.clip('mud', g, w, .92, p); else if (k === 'stone') S.clip('stone', g * .9, w, .9, p); else if (k === 'wood') { const t = A.currentTime, h = .94 + Math.random() * .14; S.clip('stone', g * .34, w, .62, p); hit(t, .05, g * 1.1, 520 * h, .9, .25); tone(118 * h, t, .12, g * 1.5, 'sine', .62, .2); if (Math.random() < .10) tone(230 * h, t + .06, .3, g * .16, 'sawtooth', 1.3, .4); } else { S.clip('leaf', g * .8, w, .84, p); S.clip('mud', g * .45, w, .8, p); } };
  S.open = k => { if (!A) return; const w = .15 + inside * .4; if (k === 'leaves') { S.clip('leaf', .22, w, .8); S.clip('leaf', .18, w, .9, 0, .2); } else if (k === 'urn') { S.clip('urn', .16, w, .85); S.clip('urn', .1, w, .7, 0, .5); } else if (k === 'log') S.clip('log', .18, w, .8); else { S.clip('lid', .3, w, .95); S.clip('lid', .2, w, .75, 0, .22); } };
  S.found = () => { if (!A) return; const t = A.currentTime + .1; [[196, 0], [233.1, .5], [293.7, 1], [277.2, 1.9], [146.8, 1.9]].forEach(([f, d]) => { tone(f, t + d, 3.6, .07, 'triangle', 1, .7); tone(f * 2.003, t + d, 2.4, .022, 'sine', 1, .7); }); };
  S.gust = g => { gust = g; };
  S.take = () => { if (!A) return; const t = A.currentTime; hit(t, .06, .12, 1800, 1, .2); tone(660, t + .03, .16, .035, 'triangle', 1.2, .3); };
  S.secret = () => { if (!A) return; const t = A.currentTime; [[587.3, 0], [698.5, .13], [880, .26], [1174.7, .42]].forEach(([f, d]) => { tone(f, t + d, 1.5, .045, 'triangle', 1, .8); tone(f * 2.01, t + d, .8, .014, 'sine', 1, .8); }); };
  S.cast = i => { if (!A) return; const t = A.currentTime, b = [220, 185, 146.8][i]; [1, 1.5, 2, 3].forEach((m, j) => tone(b * m, t + j * .09, 2.4, .05, 'triangle', i === 2 ? .94 : 1.06, .9)); hit(t, 1.1, .16, [2600, 1500, 480][i], .8, .9); };
  // A small choir of synthetic low voices. line: [semitones from D3, seconds, vowel]. Every singer slides from note to note, a little out of tune and time.
  const VOW = { a: [600, 1040, 2250], o: [400, 750, 2400], u: [330, 600, 2300], e: [440, 1750, 2500], i: [300, 2050, 2800] }, FQ = [9, 9, 16], FG = [1, .5, .13];
  const choir = (bus, t0, line, singers, g, up = 0) => {
    const total = line.reduce((a, q) => a + q[1], 0), sum = A.createGain(), env = A.createGain(); env.gain.setValueAtTime(0, t0);
    let t = t0; line.forEach(([, d], i) => { env.gain.linearRampToValueAtTime(g, t + Math.min(.3, d * .4)); env.gain.setValueAtTime(g, t + d * .82); env.gain.linearRampToValueAtTime(i === line.length - 1 ? 0 : g * .55, t + d); t += d; });
    for (let f = 0; f < 3; f++) { const b = A.createBiquadFilter(), k = A.createGain(); b.type = 'bandpass'; b.Q.value = FQ[f]; k.gain.value = FG[f]; t = t0; for (const [, d, v] of line) { b.frequency.setTargetAtTime(VOW[v][f], t, .09); t += d; } b.frequency.value = VOW[line[0][2]][f]; sum.connect(b).connect(k).connect(env); }
    const body = A.createBiquadFilter(), bg = A.createGain(); body.type = 'lowpass'; body.frequency.value = 260; bg.gain.value = .16; sum.connect(body).connect(bg).connect(env);
    for (let i = 0; i < singers; i++) { const o = A.createOscillator(), v = A.createOscillator(), vg = A.createGain(), off = i * .028 + Math.random() * .03, tune = 1 + (Math.random() - .5) * .011; o.type = 'sawtooth'; v.frequency.value = 4.4 + Math.random() * 1.2; vg.gain.value = 146.83 * 2 ** (up / 12) * .006; v.connect(vg).connect(o.frequency);
      const hz = s => 146.83 * 2 ** ((s + up) / 12) * tune; o.frequency.setValueAtTime(hz(line[0][0]) * .97, t0); t = t0; for (const [s, d] of line) { o.frequency.setTargetAtTime(hz(s), t + off, .055); t += d; } const k = A.createGain(); k.gain.value = 1 / singers ** .7; o.connect(k).connect(sum); o.start(t0 + off); v.start(t0); o.stop(t0 + total + .1); v.stop(t0 + total + .1); }
    env.connect(bus);
  };
  // Only one piece of magic music at a time: a new one fades out the last.
  let cueBus = null; const newBus = (d, w) => { const t = A.currentTime; if (cueBus) cueBus.gain.setTargetAtTime(0, t, .25); const b = cueBus = A.createGain(), dg = A.createGain(), wg = A.createGain(); dg.gain.value = d; wg.gain.value = w; b.connect(dg).connect(dry); b.connect(wg).connect(wet); return b; };
  // Crow flight: monks in a dark church. Phrygian mode, bare fifths, and a last note that rubs against the drone.
  S.chant = long => { if (!A) return; const b = newBus(.5, 1.1), t = A.currentTime + .1, L = long ? [[0, .9, 'o'], [1, .55, 'o'], [0, .7, 'a'], [3, .8, 'a'], [1, .6, 'o'], [0, .9, 'u'], [-2, .6, 'o'], [1, .8, 'a'], [0, 2, 'u']] : [[0, .8, 'o'], [1, .5, 'o'], [3, .7, 'a'], [1, .6, 'o'], [0, 1.7, 'u']], n = L.reduce((a, q) => a + q[1], 0);
    choir(b, t, L, 5, .5); choir(b, t, L, 3, .26, -5); choir(b, t, [[-12, n - 1.5, 'o'], [-12, 2, 'u']], 4, .5); choir(b, t + n - 1.7, [[-11, 1.9, 'u']], 2, .17); };
  // Stag sight: thin high voices a tritone apart, over glass.
  const sightCue = () => { const b = newBus(.4, 1.2), t = A.currentTime + .1; choir(b, t, [[12, 1, 'u'], [13, .8, 'u'], [12, 1.7, 'u']], 3, .3); choir(b, t + .7, [[18, 1.1, 'u'], [17, 1.8, 'u']], 3, .2); [1760, 1864.7, 1318.5].forEach((f, i) => tone(f, t + .1 + i * .9, 1.8, .012, 'sine', 1, .9)); };
  // Ember touch: a slow drum and one deep, rising growl of voices.
  const emberCue = () => { const b = newBus(.6, 1), t = A.currentTime + .1; choir(b, t, [[-12, 1, 'u'], [-11, .8, 'o'], [-9, 1.6, 'a']], 5, .55); choir(b, t + 1.7, [[-3, 1.7, 'a']], 3, .24); [0, .95, 1.75, 2.05].forEach((d, i) => { tone(82, t + d, .55, .3, 'sine', .5, .6); hit(t + d, .16, .1 + i * .02, 260, .8, .6); }); };
  // The magics lit on the map: owl, hare, wolf, wisp. One short figure each.
  const starCue = i => { const b = newBus(.5, 1.1), t = A.currentTime + .1; if (i === 3) { choir(b, t, [[0, .9, 'u'], [6, 1.1, 'u'], [0, 1.6, 'u']], 4, .4); choir(b, t + .9, [[-6, 2.6, 'u']], 2, .2); } else if (i === 4) { [[0, 0], [7, .4], [12, .8], [13, 1.2]].forEach(([s, d]) => choir(b, t + d, [[s, .55 + (d === 1.2) * 1.2, 'a']], 3, .3)); }
    else if (i === 5) { choir(b, t, [[-12, .7, 'u'], [0, .8, 'o'], [1, 1.2, 'a'], [-5, 1.4, 'u']], 5, .45); tone(82, t, .5, .25, 'sine', .5, .6); } else { choir(b, t, [[12, 1.2, 'u'], [8, 1.8, 'u']], 3, .28); [1568, 1318.5, 1661.2, 1244.5].forEach((f, n) => tone(f, t + n * .33, 1.6, .014, 'sine', 1, .9)); } };
  S.ready = i => { if (!A) return; if (i === 0) S.chant(false); else if (i === 1) sightCue(); else if (i === 2) emberCue(); else starCue(i); };
  // Giving an item to the magic map: a rising chord, voice by voice.
  S.rite = () => { if (!A) return; const b = newBus(.5, 1.2), t = A.currentTime + .05; [[-12, 0], [-5, .5], [0, 1], [3, 1.5], [8, 2.1]].forEach(([s, d]) => choir(b, t + d, [[s, 4.6 - d, 'o']], 3, .3)); };
  // --- level 2 ---
  // An animal crying behind stone. near: 0 to 1. shut: heard through the door.
  S.cry = (near, shut) => { if (!A || near < .02) return; if (K && K.has('crying')) { const v = CRYK * near ** 1.6 * (shut ? .6 : 1), i = shut ? Math.random() * 3 | 0 : Math.random() * 2 | 0; K.play('crying', { g: v, room: v * 1.3, top: shut ? 900 : 5000, rate: K.R(.97, 1.06), from: [0, 1.3, 0][i], len: [1.3, 0, 0][i] }); return; } const t = A.currentTime + .05, f = A.createBiquadFilter(), b = A.createGain(), w = A.createGain(); f.type = 'lowpass'; f.frequency.value = shut ? 900 : 3200; b.gain.value = .5 * near ** 1.6; w.gain.value = 1.3; f.connect(b); b.connect(dry); b.connect(w).connect(wet);
    let at = 0; const n = 2 + (Math.random() * 3 | 0); for (let i = 0; i <= n; i++) { const last = i === n, d = last ? 1.1 + Math.random() * .5 : .2 + Math.random() * .14, p = 560 + Math.random() * 130, o = A.createOscillator(), v = A.createOscillator(), vg = A.createGain(), e = A.createGain(), q = A.createBiquadFilter(); o.type = 'sawtooth'; q.type = 'bandpass'; q.Q.value = 3; q.frequency.setValueAtTime(900, t + at); q.frequency.linearRampToValueAtTime(1500, t + at + d * .4); q.frequency.linearRampToValueAtTime(750, t + at + d);
      o.frequency.setValueAtTime(p * .8, t + at); o.frequency.linearRampToValueAtTime(p * 1.25, t + at + d * .3); o.frequency.exponentialRampToValueAtTime(p * .62, t + at + d); v.frequency.value = last ? 8.5 : 14; vg.gain.value = last ? 26 : 12; v.connect(vg).connect(o.frequency); e.gain.setValueAtTime(0, t + at); e.gain.linearRampToValueAtTime(.34, t + at + d * .25); e.gain.linearRampToValueAtTime(0, t + at + d); o.connect(q).connect(e).connect(f); o.start(t + at); v.start(t + at); o.stop(t + at + d + .05); v.stop(t + at + d + .05); at += d + .07 + Math.random() * .1; } };
  // The companion's little voice: 0 hello, 1 warning, 2 pleased.
  S.chirp = k => { if (!A) return; const t = A.currentTime + .02; (k === 1 ? [[300, .18, 1.5], [280, .22, 1.7]] : k === 2 ? [[620, .09, 1.3], [760, .09, 1.3], [940, .2, .8]] : [[520, .12, 1.5], [700, .22, .75]]).forEach(([f, d, s], i) => { tone(f, t + i * .16, d, .085, 'sawtooth', s, .35); tone(f * 2, t + i * .16, d, .035, 'triangle', s, .35); }); };
  S.spit = () => { if (!A) return; const t = A.currentTime; hit(t, .35, .28, 420, .7, .4); tone(190, t, .3, .1, 'sawtooth', .45, .4); hit(t + .05, .5, .1, 1800, .6, .4); };
  S.sizzle = () => { if (!A || K && K.play('singe', { g: .5, rate: .94 + Math.random() * .12 })) return; const t = A.currentTime; hit(t, .8, .16, 3600, .6, .4); hit(t, .3, .3, 170, .8, .6); };
  S.cackle = g => { if (!A) return; const t = A.currentTime, n = 4 + (Math.random() * 3 | 0), p = 210 + Math.random() * 90; for (let i = 0; i < n; i++) { tone(p * (1.5 - i * .1), t + i * .13, .1, .075 * g, 'sawtooth', .7, .7); hit(t + i * .13, .06, .07 * g, 1300, 1.5, .7); } };
  S.goblin = g => { if (!A || g < .02) return; if (!K || !K.has('laugh')) return S.cackle(g); if (K.rest('laugh', g < 1 ? 6 : 1)) return; K.play('laugh', { g: LAUGHK * g, room: LAUGHK * .5 * g, rate: K.R(.88, 1.2), pan: K.R(-.4, .4), len: Math.random() < .4 ? .72 : 0 }); };
  S.shriek = () => { if (!A) return; if (K && K.play('dying', { g: DYINGK, room: DYINGK * .5, rate: K.R(.88, 1.18) })) return; const t = A.currentTime; tone(720, t, .5, .06, 'sawtooth', .35, .8); tone(763, t, .45, .04, 'square', .3, .8); };
  S.dome = () => { if (!A) return; const b = newBus(.45, 1), t = A.currentTime + .05; choir(b, t, [[-12, 1.2, 'u'], [-5, 2.6, 'o']], 4, .4); choir(b, t + .5, [[7, 1.2, 'u'], [8, 2, 'u']], 3, .16); };
  S.befriend = () => { if (!A) return; const b = newBus(.5, 1.1), t = A.currentTime + .1; choir(b, t, [[0, .9, 'u'], [3, .7, 'o'], [7, .9, 'a'], [5, .7, 'o'], [3, 2.2, 'u']], 4, .4); choir(b, t, [[-12, 5.2, 'u']], 3, .35); };
  // Beds of sound that last: acid rain on the dome, and lava.
  let rainG = null, lavaG = null; S.beds = (rain, lava) => { if (!A) return; if (!rainG) { [, rainG] = loop('bandpass', 3400, .4); [, lavaG] = loop('lowpass', 140, 3); } const t = A.currentTime; const real = K && K.bed('rain', rain * RAINK, .4); rainG.gain.setTargetAtTime(real ? 0 : rain * .085, t, .4); lavaG.gain.setTargetAtTime(lava * .5, t, .3); if (!real && rain > .3 && Math.random() < .12) hit(t, .12, .05, 4200 + Math.random() * 2500, 2, .3); };
  // Far below, now and then, someone sings.
  S.far = () => { if (!A) return; const t = A.currentTime + .1, b = A.createGain(), s = [-12, -11, -9, -6][Math.random() * 4 | 0]; b.gain.value = .5; b.connect(wet); choir(b, t, [[s, 2.4, 'u'], [s + 1, 1.6, 'o'], [s, 3, 'u']], 4, .22); };
  // --- Dies irae: the medieval chant for the dead, in our own setting. Notes are semitones from D3, with the length in beats and the vowel sung. ---
  const DIES = [[3, 1, 'i'], [2, 1, 'e'], [3, 1, 'i'], [0, 1.4, 'e'], [2, 1, 'i'], [-2, 1, 'e'], [0, 1, 'i'], [0, 2.4, 'a']], SOLVET = [[3, 1, 'o'], [3, .6, 'e'], [5, .8, 'e'], [3, 1, 'e'], [2, 1, 'u'], [0, 1, 'i'], [-2, 1, 'a'], [2, 1, 'i'], [0, 1, 'a'], [0, 2.6, 'a']];
  const bell = (t, f, g) => [[1, 5], [2.01, 3.4], [2.42, 2.6], [3.02, 1.8], [4.2, 1]].forEach(([m, d], i) => tone(f * m, t, d, g / (i + 1), 'sine', 1, .8));
  // The ceremony. near: 0 to 1. stop: they have seen you, and the singing breaks off.
  let vb = null, vAt = 0, vN = 0;
  S.vigil = (near, stop) => { if (!A) return; const t = A.currentTime; if (vb && (stop || near < .004)) { vb.gain.cancelScheduledValues(t); vb.gain.setTargetAtTime(0, t, stop ? .03 : .4); const o = vb; setTimeout(() => o.disconnect(), stop ? 400 : 2500); vb = null; return; } if (stop || near < .004) return;
    if (!vb) { vb = A.createGain(); vb.gain.value = 0; const d = A.createGain(), w = A.createGain(); d.gain.value = .55; w.gain.value = 1.2; vb.connect(d).connect(dry); vb.connect(w).connect(wet); vAt = t + .15; vN = 0; } vb.gain.setTargetAtTime(near, t, .5);
    if (t > vAt - .25) { const b = .74, L = (vN++ % 2 ? SOLVET : DIES).map(([s, d, v]) => [s, d * b, v]), n = L.reduce((a, q) => a + q[1], 0), low = L.map(([s, d, v]) => [s - 12, d, v]), t0 = Math.max(vAt, t + .05); choir(vb, t0, L, 6, .5); choir(vb, t0, low, 5, .55); choir(vb, t0, L.map(([s, d, v]) => [s - 5, d, v]), 3, .2); choir(vb, t0, [[-24, n * .6, 'u'], [-24, n * .4, 'o']], 3, .4);
      const k = A.createGain(); k.gain.value = 1; k.connect(vb); for (const d of [0, n / 2]) { const o = A.createOscillator(), e = A.createGain(); o.frequency.setValueAtTime(92, t0 + d); o.frequency.exponentialRampToValueAtTime(46, t0 + d + .5); e.gain.setValueAtTime(.32, t0 + d); e.gain.exponentialRampToValueAtTime(.0001, t0 + d + .7); o.connect(e).connect(k); o.start(t0 + d); o.stop(t0 + d + .8); } vAt = t0 + n + .5; } };
  // The moment they turn: a thud, then almost nothing, a thin cluster that will not resolve.
  S.stare = () => { if (!A) return; const b = newBus(.35, 1.2), t = A.currentTime + .03; tone(58, t, 1.6, .5, 'sine', .6, .5); hit(t, .5, .25, 120, .8, .8); choir(b, t + .9, [[18, 3, 'u'], [18, 3, 'i']], 2, .13); choir(b, t + 1.3, [[19, 5.4, 'u']], 2, .11); choir(b, t + 1.8, [[13, 5, 'u']], 2, .09); };
  // Quiet melodies through the levels, all grown from the same chant: plucked in the forest, bowed in the blue gorge, glass and far voices in the green.
  let tune = true, tuneAt = 14, tuneN = 0; S.music = v => { if (v !== undefined) tune = v; return tune; };
  const bow = (bus, f, t, d, g) => { const o = A.createOscillator(), p = A.createOscillator(), v = A.createOscillator(), vg = A.createGain(), q = A.createBiquadFilter(), e = A.createGain(); o.type = p.type = 'sawtooth'; o.frequency.value = f; p.frequency.value = f * 1.004; v.frequency.value = 5; vg.gain.value = f * .005; v.connect(vg); vg.connect(o.frequency); vg.connect(p.frequency); q.type = 'lowpass'; q.frequency.value = f * 3.2; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + d * .35); e.gain.linearRampToValueAtTime(g * .7, t + d * .8); e.gain.linearRampToValueAtTime(0, t + d * 1.12); o.connect(q); p.connect(q); q.connect(e).connect(bus); for (const x of [o, p, v]) { x.start(t); x.stop(t + d * 1.2); } };
  const pluck = (bus, f, t, d, g) => { for (const [m, k, y] of [[1, 1, 'triangle'], [2, .3, 'sine'], [3.01, .12, 'sine']]) { const o = A.createOscillator(), e = A.createGain(); o.type = y; o.frequency.value = f * m; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * k, t + .012); e.gain.exponentialRampToValueAtTime(.0001, t + d / Math.sqrt(m)); o.connect(e).connect(bus); o.start(t); o.stop(t + d + .05); } };
  // Every other melody is the small tune of the music box, recorded once for each of the first four levels (tune1.mp3 to tune4.mp3). In the third it is sung, so its words are written on the screen: [from, to, words, meaning].
  const SUNG = { 3: [0, 17.5].flatMap(o => [['Voca me', 'call me'], ['sub silvam', 'beneath the forest'], ['in noctem', 'into the night'], ['Amen', '']].map(([a, b], i) => [o + .3 + i * 4, o + 4.2 + i * 4, a, b])) };
  let rec = null, song = null; S.loadSong = async () => { if (rec || LV.n > 4 && LV.n !== 6) return; try { const r = await fetch(`tune${LV.n}.mp3` + FRESH); if (r.ok) rec = await A.decodeAudioData(await r.arrayBuffer()); } catch (e) {} }; // without the file, only the other melodies play
  const words = w => { const p = $('choir'); if (w) SUBS.show(p, w[2], { means: w[3], song: true }); else SUBS.hide(p); };
  const songOut = () => { if (!song) return; const { s, e } = song, t = A.currentTime; song = null; words(null); e.gain.setTargetAtTime(0, t, .4); s.stop(t + 2.5); };
  const singSmall = () => { const s = A.createBufferSource(), e = A.createGain(), t = A.currentTime + .1, me = song = { s, e }, W = SUNG[LV.n] || []; let now = null; s.buffer = rec; s.connect(e).connect(dry); s.start(t); s.onended = () => { if (song === me) { song = null; words(null); } };
    const step = () => { if (song !== me) return; if (!tune || vb || (VG && VG.gaze())) return songOut(); const p = A.currentTime - t - (A.outputLatency || 0), w = W.find(q => p >= q[0] && p < q[1]) || null; if (w !== now) words(now = w); requestAnimationFrame(step); }; step(); return rec.duration; };
  S.tune = lev => { if (!A) return 0; if (lev === 6) return rec ? singSmall() + 30 : 60; if (rec && tuneN % 2 === 0) { tuneN++; return singSmall(); } const b = A.createGain(), d = A.createGain(), w = A.createGain(), t = A.currentTime + .1, v = tuneN++ % 3; b.connect(d).connect(dry); b.connect(w).connect(wet); const line = v === 0 ? DIES : v === 1 ? [...DIES, ...SOLVET] : [...DIES.slice(0, 4), [1, 2.4, 'o'], ...DIES.slice(4)], beat = [0, .78, 1.02, 1.1, 1.24, 1.2][lev], hz = s => 146.83 * 2 ** (s / 12), len = line.reduce((a, q) => a + q[1], 0) * beat; let at = t; b.gain.value = 1;
    if (lev === 1) { d.gain.value = .6; w.gain.value = .9; line.forEach(([s, n], i) => { pluck(b, hz(s + 12), at, 2.6, .085); if (i % 4 === 0) pluck(b, hz([-12, -5, -9, -12][i / 4 % 4]), at, 3.4, .07); if (i % 4 === 2) pluck(b, hz(s + 19), at + beat * .5, 2, .025); at += n * beat; }); }
    else if (lev === 2) { d.gain.value = .5; w.gain.value = 1; line.forEach(([s, n], i) => { bow(b, hz(s - 12), at, n * beat, .1); if (i % 4 === 3) pluck(b, hz(s + 13), at + .5, 3, .03); at += n * beat; }); bow(b, hz(-24), t, len * .5, .08); bow(b, hz(-23), t + len * .5, len * .5, .07); }
    else if (lev === 4) { d.gain.value = .5; w.gain.value = 1.2; line.forEach(([s, n], i) => { bow(b, hz(s - 24), at, n * beat, .11); if (i % 2) pluck(b, hz(s - 12), at, 3, .05); if (i % 4 === 0) bell(at, hz(-12), .05); at += n * beat; }); choir(b, t + len * .3, [[-12, len * .4, 'u'], [-11, len * .3, 'o']], 4, .16); }
    else { d.gain.value = .4; w.gain.value = 1.3; line.forEach(([s, n], i) => { pluck(b, hz(s + 24), at, 3.6, .035); pluck(b, hz(s + 24) * 1.007, at + .03, 3.2, .022); if (i % 4 === 0) pluck(b, hz(s + 18), at + beat * .5, 3, .014); at += n * beat; }); choir(b, t, [[-12, len * .5, 'u'], [-11, len * .25, 'o'], [-12, len * .25, 'u']], 4, .2); bell(t + len, 73.4, .07); } return len; };
  // --- level 4 ---
  // Thunder: a crack if it is close, then a long roll. k: strength. late: seconds after the flash.
  S.thunder = (k, late) => { if (!A) return; const t = A.currentTime + late, o = 1 - inside * .75; if (K && K.play('thunder', k > .8 ? { late, g: THUNDERK * k * o, room: .3 * k * o, rate: K.R(.88, 1.06), top: inside > .5 ? 500 : 9000 } : { late, from: 1.1, rise: .7, g: THUNDERK * 1.3 * k * o, room: .5 * k * o, rate: K.R(.8, .98), pan: K.R(-.5, .5), top: inside > .5 ? 350 : 700 + 1300 * k })) return; if (k > .8) hit(t, .3, .3 * o, 1400, .5, .8); for (let i = 0; i < 7; i++) hit(t + i * .33 + Math.random() * .2, 1.3 + Math.random(), .55 * k * o * (1 - i / 9), 60 + Math.random() * 70, .7, .7); tone(46, t, 2.6, .28 * k * o, 'sine', .6, .5); };
  // Somebody far away. Only the echo of it reaches you.
  S.scream = g => { if (!A) return; if (K && K.has('scream')) { if (LV.n === 4 && g < .78 && K.rest('scream', 25)) return; K.play('scream', { g: SCREAMK * .12 * g, room: SCREAMK * g, rate: K.R(.84, 1.08), top: 2600, pan: g < .78 ? K.R(-.6, .6) : 0 }); return; } const t = A.currentTime + .05, o = A.createOscillator(), r = A.createOscillator(), rg = A.createGain(), e = A.createGain(), lp = A.createBiquadFilter(), d = 1.3 + Math.random() * .9, p = 520 + Math.random() * 260; o.type = 'sawtooth'; o.frequency.setValueAtTime(p * .8, t); o.frequency.linearRampToValueAtTime(p * 1.45, t + d * .22); o.frequency.linearRampToValueAtTime(p * 1.3, t + d * .6); o.frequency.exponentialRampToValueAtTime(p * .5, t + d); r.frequency.value = 23 + Math.random() * 14; rg.gain.value = p * .07; r.connect(rg).connect(o.frequency); lp.type = 'lowpass'; lp.frequency.value = 1900; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.22 * g, t + .12); e.gain.setValueAtTime(.2 * g, t + d * .6); e.gain.linearRampToValueAtTime(0, t + d);
    for (const [f, q, k] of [[1050, 5, 1], [2700, 7, .5], [650, 3, .5]]) { const b = A.createBiquadFilter(), bg = A.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; bg.gain.value = k; o.connect(b).connect(bg).connect(lp); } lp.connect(e); e.connect(wet); const dg = A.createGain(); dg.gain.value = .06; e.connect(dg).connect(dry); for (const x of [o, r]) { x.start(t); x.stop(t + d + .1); } };
  S.ignite = () => { if (!A || K && K.play('mark', { g: .8, room: .35 })) return; const t = A.currentTime; hit(t, .5, .16, 2600, .6, .4); hit(t + .12, 1.8, .55, 190, .6, .7); tone(70, t + .1, 1, .3, 'sine', 1.6, .5); };
  S.whoosh = () => { if (!A) return; const t = A.currentTime; for (let i = 0; i < 9; i++) hit(t + i * .3, .8, .2 + i * .012, 260 + i * 60, .5, .7); tone(55, t, 3, .22, 'sawtooth', 1.7, .8); };
  S.lever = () => { if (!A) return; const t = A.currentTime; for (const [d, f] of [[0, 900], [.18, 620], [.5, 300]]) { hit(t + d, .09, .3, f, 3, .7); tone(f * .5, t + d, .12, .06, 'square', .7, .6); } };
  S.grind = g => { if (!A) return; const t = A.currentTime + .4; for (let i = 0; i < 12; i++) { hit(t + i * .15, .24, .32 * g, 90 + Math.random() * 60, 1.4, .6); hit(t + i * .15 + .05, .1, .05 * g, 1500 + Math.random() * 900, 4, .6); } hit(t + 1.9, .3, .5 * g, 80, .8, .8); };
  S.glass = g => { if (!A) return; const t = A.currentTime; [1174.7, 1661.2, 1244.5, 2349.3, 1760].forEach((f, i) => { tone(f, t + i * .11, 3.4, .028 * g, 'sine', .985, 1); tone(f * 1.007, t + i * .11, 2.8, .016 * g, 'triangle', 1.01, 1); }); tone(98, t, 3, .16 * g, 'sine', 1.02, .8); };
  S.dies = () => { if (!A) return; const b = newBus(.6, 1.2), t = A.currentTime + .1, L = DIES.map(([s, d, v]) => [s, d * .78, v]); choir(b, t, L, 6, .5); choir(b, t, L.map(([s, d, v]) => [s - 12, d, v]), 5, .55); choir(b, t, L.map(([s, d, v]) => [s + 7, d, v]), 3, .16); bell(t, 73.4, .16); bell(t + 3.4, 73.4, .13); };
  S.hurtLow = () => { if (!A) return; const t = A.currentTime; hit(t, .9, .5, 90, .7, .7); tone(52, t, 1.6, .4, 'sine', .55, .6); };
  S.hearth = (k, pan) => !!K && K.bed('fire', k * HEARTHK, .3, pan);
  let fireG = null; S.fire = k => { if (!A) return; if (!fireG) [, fireG] = loop('bandpass', 420, .5); const t = A.currentTime, real = K && K.bed('fire', k * FIREK, .3); fireG.gain.setTargetAtTime(real ? 0 : k * .2, t, .3); if (!real && k > .2 && Math.random() < .1 * k) hit(t, .05, .12 * k, 1600 + Math.random() * 1800, 2, .3); };
  // --- the knocking, the small tune, the whisper ---
  // n knocks. how: wood, glass, or under (from below the ground).
  S.knock = (n, how, g) => { if (!A || g < .02) return; for (let i = 0; i < n; i++) { const t = A.currentTime + .03 + i * .42; if (how === 'wood') { hit(t, .1, 1 * g, 420, 2, .3); hit(t, .05, .5 * g, 1400, 2, .2); tone(185, t, .13, .3 * g, 'sine', .7, .3); } else if (how === 'glass') { hit(t, .1, .3 * g, 900, 3, .5); tone(196, t, .3, .16 * g, 'sine', .85, .6); tone(1244, t, .35, .02 * g, 'sine', .99, .8); } else { hit(t, .2, .55 * g, 210, 1.6, 1); hit(t, .22, .3 * g, 105, 1.4, 1); tone(150, t, .26, .2 * g, 'triangle', .6, 1); tone(76, t, .34, .28 * g, 'sine', .62, .9); } } };
  // The tune. On the box the seventh note is missing. Whoever hums it does not leave it out.
  const SMALL = [0, 3, 7, 3, 8, 7, 5, 3, 2, 0], LONG = [1, 1, 2, 1, 1, 2, 1, 1, 2, 3];
  S.box = g => { if (!A || g < .02) return; let t = A.currentTime + .1; const b = A.createGain(), w = A.createGain(); w.gain.value = .7; b.connect(dry); b.connect(w).connect(wet); SMALL.forEach((s, i) => { if (i !== 6) pluck(b, 1174.7 * 2 ** (s / 12) * (1 + (i % 3 - 1) * .003), t, 1.5, .034 * g); t += LONG[i] * .33; }); };
  S.hum = (g, only = 99) => { if (!A) return 2; let t = A.currentTime + .1; const t0 = t; SMALL.slice(0, only).forEach((s, i) => { const f = 293.7 * 2 ** (s / 12), d = LONG[i] * .36, o = A.createOscillator(), v = A.createOscillator(), vg = A.createGain(), q = A.createBiquadFilter(), e = A.createGain(), w = A.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .96, t); o.frequency.linearRampToValueAtTime(f, t + .08); v.frequency.value = 6; vg.gain.value = f * .012; v.connect(vg).connect(o.frequency); q.type = 'lowpass'; q.frequency.value = 620; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.05 * g, t + .07); e.gain.linearRampToValueAtTime(0, t + d * .95); w.gain.value = .4; o.connect(q).connect(e); e.connect(dry); e.connect(w).connect(wet); for (const x of [o, v]) { x.start(t); x.stop(t + d); } t += d; }); return t - t0; };
  S.keep = () => { if (!A) return; const b = newBus(.5, 1.1), t = A.currentTime + .1; S.box(1.3); choir(b, t + .4, [[-12, 2.4, 'u'], [-9, 2.4, 'u'], [-12, 2.6, 'u']], 4, .3); };
  S.paper = () => { if (!A) return; const t = A.currentTime; for (let i = 0; i < 5; i++) hit(t + i * .05 + Math.random() * .03, .14, .11, 3200 + Math.random() * 2600, .8, .15); };
  // A whispered line: breath pushed through the shapes a mouth makes. p: sounds separated by spaces, a dot is a short rest.
  const MOUTH = { r: [420, 1250, 1650, .5, .6], ee: [300, 2250, 2950], y: [290, 2200, 2900, .5], ay: [480, 1950, 2550, 1.2], oo: [330, 950, 2250, 1.1], w: [310, 750, 2200, .5], oh: [470, 900, 2350, 1.3], ow: [720, 1150, 2400, 1.4], uh: [630, 1200, 2450], or: [480, 820, 2100, 1.2], m: [260, 1000, 2100, .8, .3], n: [270, 1500, 2400, .7, .3], ih: [400, 1950, 2550, .6], uu: [440, 1050, 2250, .7], ah: [760, 1650, 2450, .8], l: [370, 1200, 2700, .6, .6] }, HISS = { h: [1500, .1, .16], f: [4800, .1, .1], s: [6400, .16, .22], k: [2300, .06, .4], d: [3300, .05, .3], t: [4200, .05, .35], p: [1000, .04, .5], b: [600, .04, .35] };
  // A voice a long way off (call.wav, one line after another: [start, length] in seconds). line: which of them. way: the direction it comes from, in the world; it stays there while you turn your head. Answers false if it could not be played.
  const CALLS = { 1: [0, 6.53], 2: [6.78, 2.88], 3: [9.91, 4.65], 4: [14.81, 2.33], 5: [17.39, 2.32] }, SAID = { 1: [19.96, 1.55], 2: [21.76, 1.3], 3: [23.31, 1.95], 4: [25.51, 1.65], 5: [27.41, 1.74] }; let voice = null, calls = [], CLEAR = 0, tuneEnd = -9; const side1 = w => -Math.sin(w - P.yaw), back1 = w => clamp(.5 - .5 * Math.cos(w - P.yaw));
  // clear: 1 close enough to follow every word, 0 further away. The words come first, dry; the space answers a moment later, so that it does not cover them.
  S.call = (way, g = 1, line = 1, clear = CLEAR) => { if (!A || !voice || A.state === 'suspended' || A.currentTime < tuneEnd + 2) return false; if (W) W.hold(CALLS[line][1] + 8); tuneAt = Math.max(tuneAt, 14); const t = A.currentTime + .6, s = A.createBufferSource(), F = (type, f, q = .7, b = 0) => { const n = A.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = b; return n; }, G = v => { const n = A.createGain(); n.gain.value = v; return n; }, D = v => { const n = A.createDelay(1); n.delayTime.value = v; return n; };
    const top = lerp(3900, 6200, clear), hp = F('highpass', 210), body = F('peaking', 2700, .8, 5), lp = F('lowpass', top - 900 * back1(way)), pan = A.createStereoPanner ? A.createStereoPanner() : G(1), near = G(lerp(.24, .40, clear) * g), late = D(.11), room = G(lerp(.34, .24, clear) * g), d = D(.68), dl = F('lowpass', 1700), df = G(.36), echo = G(lerp(.5, .38, clear) * g);
    s.buffer = voice; s.connect(hp).connect(body).connect(lp).connect(pan); if (pan.pan) pan.pan.value = .6 * side1(way); pan.connect(near).connect(dry); pan.connect(late).connect(room).connect(wet); lp.connect(d).connect(dl); dl.connect(df).connect(d); dl.connect(echo).connect(wet); s.start(t, ...CALLS[line]); calls.push({ way, pan, lp, top, end: t + CALLS[line][1] + 6, df }); return true; };
  // The same voice, whispering close by, from one ear to the other. Answers false if it could not be played.
  S.said = n => { if (!A || !voice || !SAID[n]) return false; const t = A.currentTime, s = A.createBufferSource(), hp = A.createBiquadFilter(), pan = A.createStereoPanner ? A.createStereoPanner() : A.createGain(), g = A.createGain(), w = A.createGain(); s.buffer = voice; hp.type = 'highpass'; hp.frequency.value = 140; g.gain.value = .9; w.gain.value = .8; if (pan.pan) { pan.pan.setValueAtTime(-.6, t); pan.pan.linearRampToValueAtTime(.5, t + SAID[n][1] + .4); } s.connect(hp).connect(g).connect(pan); pan.connect(dry); pan.connect(w).connect(wet); s.start(t + .15, ...SAID[n]); return true; };
  S.whisper = (p, loud = 1) => { if (!A) return; const T = p.split(' '), sum = A.createGain(), pan = A.createStereoPanner ? A.createStereoPanner() : A.createGain(), w = A.createGain(); sum.gain.value = loud; w.gain.value = .8; if (pan.pan) { pan.pan.setValueAtTime(-.6, A.currentTime); pan.pan.linearRampToValueAtTime(.5, A.currentTime + 3); } sum.connect(pan); pan.connect(dry); pan.connect(w).connect(wet);
    const src = A.createBufferSource(), env = A.createGain(), F = [0, 1, 2].map(i => { const b = A.createBiquadFilter(), g = A.createGain(); b.type = 'bandpass'; b.Q.value = [5, 9, 11][i]; g.gain.value = [.9, 1.1, .5][i]; src.connect(b).connect(g).connect(env); return b; }); src.buffer = nb; src.loop = true; env.connect(sum); env.gain.value = 0; let t = A.currentTime + .15; const t0 = t;
    for (const k of T) { if (k === '.') { env.gain.setTargetAtTime(0, t, .03); t += .1; } else if (HISS[k]) { const [f, d, g] = HISS[k]; env.gain.setTargetAtTime(0, t, .012); const s = A.createBufferSource(), b = A.createBiquadFilter(), e = A.createGain(); s.buffer = nb; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.4; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .02); e.gain.linearRampToValueAtTime(0, t + d + .03); s.connect(b).connect(e).connect(sum); s.start(t, Math.random(), d + .1); t += d + .02; } else { const [a, c, e, l = 1, g = 1] = MOUTH[k], d = .19 * l; [a, c, e].forEach((f, i) => F[i].frequency.setTargetAtTime(f, t, .028)); env.gain.setTargetAtTime(1.5 * g, t, .03); t += d; } }
    env.gain.setTargetAtTime(0, t, .12); src.start(t0 - .05); src.stop(t + 1); };
  // --- the energy ---
  S.bolt = () => { if (!A) return; const t = A.currentTime; tone(980, t, .22, .075, 'triangle', .3, .4); tone(1470, t, .12, .035, 'sine', .5, .5); hit(t, .1, .08, 3200, 1, .3); };
  S.zap = () => { if (!A) return; const t = A.currentTime; hit(t, .22, .2, 900, .7, .5); tone(260, t, .25, .1, 'sawtooth', .4, .4); tone(1900, t, .15, .03, 'sine', .4, .7); };
  S.dry = () => { if (!A) return; const t = A.currentTime; tone(180, t, .12, .05, 'triangle', .7, .2); };
  S.fill = k => { if (!A) return; if (K && K.has('refill') && !K.rest('refill', 2.3)) K.play('refill', { g: .38, room: .4 }); const t = A.currentTime, f = 293.66 * 2 ** ([0, 2, 3, 5, 7, 9, 10, 12][Math.min(7, k * 8 | 0)] / 12); tone(f, t, .7, .035, 'sine', 1, .8); tone(f * 2, t, .4, .012, 'sine', 1.01, .8); };
  S.full = () => { if (!A) return; const t = A.currentTime; [293.7, 440, 587.3, 880].forEach((f, i) => tone(f, t + i * .07, 1.8, .035, 'triangle', 1, .9)); };
  S.hurt = () => { if (!A) return; const t = A.currentTime; hit(t, .25, .45, 160, .8, .3); tone(140, t, .35, .22, 'triangle', .45, .3); tone(420, t, .18, .05, 'sawtooth', .5, .3); };
  // The portal's heart: near is 0 (far across the level) to 1 (beside it).
  let beat = 0; S.heart = (dt, near) => { if (!A || (beat -= dt) > 0) return; beat = 1.25 - .45 * near; const t = A.currentTime + .02, g = .035 + .75 * near ** 2.2;
    for (const [d, f, k] of [[0, 62, 1], [.27 - .05 * near, 74, .68]]) { tone(f, t + d, .3, g * k * .8, 'sine', .7, .25); tone(f * 2, t + d, .2, g * k * .55, 'triangle', .7, .3); tone(f * 3.3, t + d, .13, g * k * .22, 'triangle', .7, .3); hit(t + d, .08, g * k * .3, 150, .9, .2); } };
  S.fade = () => { if (A) { const t = A.currentTime; tone(330, t, .9, .04, 'triangle', .6, .7); } };
  S.burn = () => { if (!A) return; const t = A.currentTime; hit(t, 2.6, .5, 240, .7, .9); hit(t, 1.4, .22, 2400, .6, .6); for (let i = 0; i < 6; i++) hit(t + .3 + i * .23, .16, .35, 110 + i * 25, 1, .8); };
  S.toll = (g, wet) => !!K && K.play('bell', { g: BELLK * g, room: BELLK * g * 1.4, rate: .765, top: wet ? 420 : 9000 });
  S.portal = () => { if (!A) return; const t = A.currentTime + .1; [98, 146.8, 196, 233.1, 293.7, 392, 466.2].forEach((f, i) => { tone(f, t + i * .32, 6, .06, 'triangle', 1, .9); tone(f * 1.005, t + i * .32, 6, .03, 'sawtooth', 1, .5); }); };
  S.flap = () => { if (!A) return; const t = A.currentTime; for (let i = 0; i < 26; i++) hit(t + i * .07 + Math.random() * .04, .06, .16 * (1 - i / 28), 600 + Math.random() * 500, 1, .3); if (!W || !W.caws()) for (let i = 0; i < 4; i++) tone(560 - i * 20, t + .25 + i * .42, .2, .05, 'sawtooth', .72, .5); };
  // The door of level 1 (escape.js). g: loudness, pan: -1 to 1.
  const at = (g, pan, w) => { const e = A.createGain(), r = A.createGain(), p = A.createStereoPanner ? A.createStereoPanner() : A.createGain(); if (p.pan) p.pan.value = pan; e.gain.value = g; r.gain.value = w; e.connect(p); p.connect(dry); p.connect(r).connect(wet); return e; };
  const boom = (to, t, f, d, g, slide = .5, type = 'sine') => { const o = A.createOscillator(), e = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * slide, t + d); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .004); e.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(e).connect(to); o.start(t); o.stop(t + d + .05); };
  const rasp = (to, t, d, f, q, g, type = 'bandpass') => { const s = A.createBufferSource(), b = A.createBiquadFilter(), e = A.createGain(); s.buffer = nb; b.type = type; b.frequency.value = f; b.Q.value = q; e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(e).connect(to); s.start(t, Math.random() * 2, d + .05); };
  S.door = (kind, g, pan = 0) => { if (!A || g < .01) return; const t = A.currentTime + .01, to = at(g, pan, kind === 'slam' ? .8 : .5);
    if (kind === 'slam') { boom(to, t, 92, .75, .9, .38); boom(to, t, 58, 1.1, .7, .55); boom(to, t, 210, .16, .5, .5, 'triangle'); rasp(to, t, .09, 1500, .7, 1.1); rasp(to, t, .34, 340, .8, 1.2); for (const [d, k] of [[.07, .5], [.13, .3], [.21, .2]]) { rasp(to, t + d, .05, 2300, 3, k); boom(to, t + d, 140, .1, k * .4); } }
    else if (kind === 'bar') { rasp(to, t, .38, 700, 1.4, .22); boom(to, t + .4, 120, .22, .6, .5, 'triangle'); rasp(to, t + .4, .1, 900, 1.2, .8); boom(to, t + .52, 170, .1, .3, .6, 'triangle'); rasp(to, t + .52, .06, 2600, 5, .35); }
    else if (kind === 'bang') { boom(to, t, 105, .3, .7, .5); rasp(to, t, .12, 420, 1, .9); rasp(to, t + .03, .06, 1900, 4, .25); } // someone against it from inside
    else if (kind === 'knock') { boom(to, t, 176, .16, .8, .78); rasp(to, t, .05, 620, 1.6, .9); boom(to, t, 88, .24, .5, .7); }
    else if (kind === 'twig') { rasp(to, t, .035, 1900, 2.2, .9); rasp(to, t + .055, .03, 2600, 3, .6); rasp(to, t + .1, .3, 900, .8, .12); boom(to, t, 310, .05, .25, .6, 'triangle'); }
    else if (kind === 'rub') { const s = A.createBufferSource(), b = A.createBiquadFilter(), v = A.createGain(); s.buffer = nb; b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(420, t); b.frequency.linearRampToValueAtTime(900, t + .35); b.frequency.linearRampToValueAtTime(480, t + .8); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.5, t + .3); v.gain.linearRampToValueAtTime(0, t + .85); s.connect(b).connect(v).connect(to); s.start(t, Math.random() * 2, .9); }
    else if (kind === 'breath') { rasp(to, t, .4, 1500, 1.2, .5); rasp(to, t + .06, .3, 2600, 1.5, .25); } };
  S.foot = (g, pan) => { if (A && g > .01) S.clip('stone', g, .35, .82, pan); };
  // Screams behind the door: one recording (screams.mp3, CC0: see README). Not S.scream, the far one of level 4. The door takes the highs away; closer to it you hear more of them.
  // laugh.mp3: see README.
  let gig = null; S.laugh = async (g, pan) => { if (!A) return false; try { if (!gig) { const r = await fetch('laugh.mp3' + FRESH); if (!r.ok) return false; gig = await A.decodeAudioData(await r.arrayBuffer()); } } catch (e) { return false; } const s = A.createBufferSource(), f = A.createBiquadFilter(); s.buffer = gig; f.type = 'lowpass'; f.frequency.value = 2600; s.connect(f).connect(at(g, pan, 1.5)); s.start(); return true; };
  let scr = null; S.loadScreams = async () => { if (!A || scr) return; scr = 1; try { const r = await fetch('screams.mp3' + FRESH); if (r.ok) scr = await A.decodeAudioData(await r.arrayBuffer()); } catch (e) {} };
  S.wail = () => { if (!A || !scr || !scr.duration) return null; const s = A.createBufferSource(), lp = A.createBiquadFilter(), lp2 = A.createBiquadFilter(), e = at(0, 0, .55), end = A.currentTime + scr.duration; s.buffer = scr; lp.type = lp2.type = 'lowpass'; lp.frequency.value = lp2.frequency.value = 900; lp.Q.value = .5; s.connect(lp).connect(lp2).connect(e); s.start(A.currentTime); tuneAt = Math.max(tuneAt, scr.duration + 24);
    return { sec: scr.duration, set(g, hz) { const t = A.currentTime; e.gain.setTargetAtTime(g, t, .12); lp.frequency.setTargetAtTime(hz, t, .15); lp2.frequency.setTargetAtTime(hz * 1.6, t, .15); }, on: () => A.currentTime < end, stop() { const t = A.currentTime; e.gain.cancelScheduledValues(t); e.gain.setTargetAtTime(0, t, .012); s.stop(t + .12); } }; };
  S.screamsReady = () => !!(scr && scr.duration);
  S.hushTune = n => { tuneAt = Math.max(tuneAt, n); if (W) W.hold(n); };
  S.alarm = (d, way) => { if (W) W.alarm(d, way); };
  S.tick = dt => { if (!A || A.state !== 'running') return; const t = A.currentTime, o = 1 - inside; if (calls.length) calls = calls.filter(c => { if (t > c.end) { c.df.disconnect(); c.pan.disconnect(); return false; } if (c.pan.pan) c.pan.pan.setTargetAtTime(.6 * side1(c.way), t, .08); c.lp.frequency.setTargetAtTime(c.top - 900 * back1(c.way), t, .1); return true; }); if (tune && !LV.noTune && play && !vb && !(VG && VG.gaze()) && !(W && W.on()) && (tuneAt -= dt) < 0) { const len = S.tune(LV.n); tuneEnd = t + len; tuneAt = len + 26 + Math.random() * 26; }
    const blow = (.1 + .07 * Math.sin(T * .23) + .04 * Math.sin(T * .71)) * o * (calls.length ? .4 : 1) + .008; if (K) K.tick();
    windG.gain.setTargetAtTime((K && K.bed('wind', blow * WINDK, .3, 0, 2400 + 1200 * Math.sin(T * .19)) ? 0 : blow) + gust * .5, t, .3); wind.frequency.setTargetAtTime(360 + gust * 500 + 170 * Math.sin(T * .19), t, .4);
    brookG.gain.setTargetAtTime(.16 * LV.brook(P), t, .2); caveG.gain.setTargetAtTime(.35 * inside, t, .5);
    if (LV.n > 1) { if ((next -= dt) < 0) { next = 26 + Math.random() * 30; if (W && W.on()) next = 5; else if (o > .5 && Math.random() < .5) { if (!W || !W.ready('owl')) { const f = 340 + Math.random() * 40; tone(f, t, .5, .04, 'sine', .93, .9); tone(f, t + .8, .9, .04, 'sine', .86, .9); } } else S.far(); } }
    else if ((next -= dt) < 0 && o > .5) { next = 2.5 + Math.random() * 7;
      if (mood === 2) { if (W && W.ready('owl')) next += 20; else { const f = 370 + Math.random() * 40; tone(f, t, .45, .05, 'sine', .93, .8); tone(f, t + .75, .16, .035, 'sine', 1, .8); tone(f, t + .98, .8, .05, 'sine', .88, .8); next += 7; } }
      else { const f = 2100 + Math.random() * 1700, n = 2 + (Math.random() * 5 | 0), up = .75 + Math.random() * .6; for (let i = 0; i < n; i++) tone(f * (1 + (i % 2) * .12), t + i * .15, .1, .014, 'sine', up, .7); } }
    if (W) W.tick(dt, inside); if ((drip -= dt) < 0 && inside > .5 && !(W && W.ready('drop'))) { drip = .8 + Math.random() * 3.5; tone(900 + Math.random() * 700, t, .09, .07, 'sine', 1.6, 1.2); } };
  // Whatever else sings, screams or plays the small tune comes first: the recorded one fades. The companion waits with its humming until it is over.
  for (const k of ['hushTune', 'dies', 'wail', 'box']) { const f = S[k]; S[k] = (...a) => { songOut(); if (k === 'box') tuneAt = Math.max(tuneAt, 12); return f(...a); }; }
  const hum = S.hum; S.hum = (...a) => song ? 2 : hum(...a);
  return S;
})();

/* ---------- controls ---------- */
const moodKeys = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 };
let locked = false, drag = null, sens = 1;
const look = (x, y) => { P.yaw -= x * .0023 * sens; P.pitch = clamp(P.pitch - y * .0023 * sens, -1.45, 1.45); };
addEventListener('keydown', e => {
  if (mode === 'road') { const m = MAGIC.find(q => q.id === 'raven'); if (e.code === 'Escape' || !e.repeat && e.code === 'Digit' + m.key) { e.preventDefault(); closeRoad(); } return; }
  if (mode === 'inv' && (e.code === 'KeyI' || e.code === 'Escape' || e.code === 'KeyM')) { e.preventDefault(); if (e.code === 'KeyM') setMap(!mapOn); else closeBag(); return; }
  if (!play) return; if (e.code === 'Escape') { pause(); return; }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.repeat) return; keys[e.code] = true;
  if (e.code === 'KeyF') turnLamp(); if (e.code === 'KeyE') take(); if (e.code === 'KeyQ') ARM.firing = true; if (e.code === 'KeyI') { openBag(); return; } if (e.code === 'KeyM') setMap(!mapOn); const mg = MAGIC.findIndex(m => m.key !== undefined && (e.code === 'Digit' + m.key || e.code === 'Numpad' + m.key)); if (mg >= 0) cast(mg); if (mg < 0 && e.code in moodKeys) { setMood(moodKeys[e.code], true); say(MOODS[mood].name); } });
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyQ') ARM.firing = false; });
addEventListener('mouseup', () => { ARM.firing = false; });
addEventListener('blur', () => { ARM.firing = false; for (const k in keys) keys[k] = false; });
document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === canvas; if (was && !locked && play) { if (FULL.turning()) lock(); else pause(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && play) pause(); });
addEventListener('mousemove', e => { if (play && locked) look(e.movementX, e.movementY); });
canvas.addEventListener('pointerdown', e => { if (!play) return; canvas.focus();
  if (e.pointerType === 'mouse') { if (locked && e.button === 0) ARM.firing = true; if (!locked) { lock(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; } return; }
  canvas.setPointerCapture(e.pointerId);
  if (e.clientX < innerWidth * .45 && stick.id === null) { stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; } else drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', e => { if (stick.id === e.pointerId) { const x = (e.clientX - stick.ox) / 48, y = (e.clientY - stick.oy) / 48, l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; $('nub').style.transform = `translate(${stick.x * 38}px,${stick.y * 38}px)`; }
  else if (drag && drag.id === e.pointerId && !locked) { const k = e.pointerType === 'mouse' ? 1.6 : 2.4; look((e.clientX - drag.x) * k, (e.clientY - drag.y) * k); drag.x = e.clientX; drag.y = e.clientY; } });
const up = e => { if (drag && drag.id === e.pointerId && drag.t && e.pointerType === 'mouse' && !locked && performance.now() - drag.t < 220 && ARM.met) ARM.shoot(); // where the mouse can't be captured, a short click shoots
  if (stick.id === e.pointerId) { stick.id = null; stick.x = stick.y = 0; $('nub').style.transform = ''; } if (drag && drag.id === e.pointerId) drag = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
// The lantern is off until the player lights it. Where the picture itself is too dark to see anything it comes on by itself, and goes out again where it is bright,
// but only as long as the player has never used it in this level: from then on it is theirs alone.
function turnLamp() { lamp = !lamp; lampOwn = true; }
const EYE = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), TOO_DARK = 15, BRIGHT = 46; EYE.canvas.width = 32; EYE.canvas.height = 18; let dimAt = 0;
function dim(dt) {
  if (lampOwn || !started || (dimWait -= dt) > 0 || (dimAt += dt) < .4) return; const step = dimAt; dimAt = 0;
  if (fade > .02 || fx.owl > 0 || document.body.classList.contains('cine') || !$('page').hidden) { dimT = 0; return; }
  EYE.drawImage(canvas, 0, 0, 32, 18); const d = EYE.getImageData(0, 0, 32, 18).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; s /= 576;
  dimT = (lamp ? s > BRIGHT : s < TOO_DARK) ? dimT + step : Math.max(0, dimT - step * 2); if (dimT < (lamp ? 4 : 1.6)) return;
  dimT = 0; lamp = !lamp; dimWait = lamp ? 6 : 10; if (lamp) tip('lantern', touch ? 'It is very dark here, so your lantern is lit. Tap Lantern to turn it off.' : 'It is very dark here, so your lantern is lit. F turns it off.');
}
// Full screen from the start button on, where the browser has it. The switch in the menu is remembered in this browser.
const FULL = (() => {
  const b = $('full'), el = document.documentElement, can = !!(document.fullscreenEnabled && el.requestFullscreen); let on = false, t = -9e9; try { on = localStorage.getItem(KEY + 'full') === '1'; } catch (e) {}
  b.hidden = !can; const paint = () => b.setAttribute('aria-pressed', on); paint();
  b.addEventListener('click', () => { on = !on; paint(); try { localStorage.setItem(KEY + 'full', on ? 1 : 0); } catch (e) {} if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); });
  document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement && play && !touch && !locked) lock(); });
  return { enter() { if (!can || !on || document.fullscreenElement) return; t = performance.now(); try { el.requestFullscreen({ navigationUI: 'hide' }).catch(() => { t = -9e9; }); } catch (e) {} }, turning: () => performance.now() - t < 1200 };
})();
function lock() { try { const r = canvas.requestPointerLock && canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
function begin(e) { if (LEVEL === 7 && done && started) { openRite(); return; } touch = !!e && (e.pointerType === 'touch' || (matchMedia('(pointer:coarse)').matches && !matchMedia('(any-hover:hover)').matches)); play = true; mode = 'play'; if (MENU) fade = 1; if (!started) { started = true; fade = 1; if (LEVEL !== 1 || !TIPS.will('hide')) tip('start', touch ? 'Things are hidden here. Look for loose stones, urns, leaf piles and hollow logs, and tap Take.' : LEVEL === 6 ? 'Things are hidden here. Look into drawers, clocks, beds and coats too.' : 'Things are hidden here. Look for loose stones, urns, leaf piles and hollow logs.', 0); } $('menu').hidden = true; $('bag').hidden = $('rite').hidden = true; $('hud').hidden = false; $('touch').style.display = touch ? 'block' : 'none'; document.body.classList.toggle('t', touch); snd.start(); snd.hush(false); canvas.focus(); recipeTip(); if (!touch) { lock(); setTimeout(() => { if (play && !touch && !locked) tip('catch', 'Click into the picture to look around with the mouse.', 30); }, 1600); } FULL.enter(); }
function halt(m) { play = false; mode = m; ARM.firing = false; for (const k in keys) keys[k] = false; stick.x = stick.y = 0; stick.id = drag = null; if (document.pointerLockElement) document.exitPointerLock(); $('touch').style.display = 'none'; save(); }
function pause() { play = false; mode = 'menu'; save(); ARM.firing = false; for (const k in keys) keys[k] = false; stick.x = stick.y = 0; stick.id = drag = null; if (document.pointerLockElement) document.exitPointerLock(); $('menu').hidden = false; $('hud').hidden = true; $('touch').style.display = 'none'; $('go').textContent = 'Keep walking'; showFound(); snd.hush(true); $('go').focus(); }
$('go').addEventListener('click', begin); $('unstick').addEventListener('click', e => { toPath(); begin(e); }); $('tpp').addEventListener('click', pause); $('tl').addEventListener('click', () => turnLamp()); for (const [n, v] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) $('tj').addEventListener(n, () => { keys.Space = v; }); $('te').addEventListener('click', () => take()); for (const [n, v] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) $('ts').addEventListener(n, () => { ARM.firing = v; }); $('ti').addEventListener('click', () => openBag()); $('tm').addEventListener('click', () => setMap(!mapOn));
document.querySelectorAll('#moods button').forEach(b => b.addEventListener('click', () => setMood(+b.dataset.m, true)));
for (const [id, u, key, start] of [['pixels', U.uRetro, 'the-stag-below-pixel-look', 0]]) {
  const put = v => { u.value = v; FINE.set(!v); $(id).setAttribute('aria-pressed', !!v); size(); };
  let v = start; try { v = +(localStorage.getItem(key) ?? start) ? 1 : 0; } catch (e) {} put(v);
  $(id).addEventListener('click', () => { put(u.value > .5 ? 0 : 1); try { localStorage.setItem(key, u.value); } catch (e) {} });
}
const setTune = v => { snd.music(v); $('tune').setAttribute('aria-pressed', v); }; $('tune').addEventListener('click', () => setTune(!snd.music()));
const setFeet = v => { snd.feet(v); $('feet').setAttribute('aria-pressed', v); }; $('feet').addEventListener('click', () => setFeet(!snd.feet()));
$('vol').addEventListener('input', e => snd.vol(e.target.value / 100)); $('sens').addEventListener('input', e => { sens = e.target.value / 100; });
let sayT; function say(t) { const p = $('place'); p.textContent = t; p.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => p.classList.remove('on'), 3600); }

/* ---------- things to pick up ---------- */
const picks = [], hides = [], iconM = {}; for (const k in ICON) iconM[k] = new THREE.SpriteMaterial({ map: ICON[k], alphaTest: .5 });
const glintM = new THREE.SpriteMaterial({ map: TEX.puff, color: 0xfff2b8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), sightM = new THREE.SpriteMaterial({ map: TEX.puff, color: 0x4dffa0, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
const floorNear = (x, z, y) => floorAt(x, z, y - STEP);
{
  regrid(); const put = (mat, x, y, z, order) => { const s = new THREE.Sprite(mat); s.position.set(x, y, z); if (order) s.renderOrder = order; s.visible = false; scene.add(s); return s; };
  LYING.forEach(([kind, x, z, yh]) => { const y = floorNear(x, z, yh) + .25, s = put(iconM[kind], x, y, z); s.scale.set(.4, .4, 1); picks.push({ kind, x, y, z, s, wait: 0 }); });
  HIDES.forEach(([type, x, z, yh, face, what]) => {
    const y = type === 'stone' ? yh : floorNear(x, z, yh), sky = underTemple(x, z, y) ? skyAt(z, x) : boxes.some(b => b.y0 > y + 1.5 && b.y0 < y + 6 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) && what !== 27 ? .3 : 1, m = makeHide(type, x, y, z, face, sky, floorNear), [a, b, c] = m.at; scene.add(m.G);
    const h = { kind: 'hide', type, what, x: a, y: type === 'stone' ? b : y + .3, z: c, m, k: 0, opened: false, wait: 0, secret: what !== 'match' }; hides.push(h); h.g = put(glintM, a, b, c, 6);
    if (h.secret) { const s = put(iconM[SEC[what][2]], a, b, c); s.scale.set(.44, .44, 1); h.item = { kind: 'secret', i: what, hide: h, x: a, y: b, z: c, s, wait: 0, h: put(sightM, a, b, c, 9) }; picks.push(h.item); }
  });
}
if (typeof makeSix !== 'function') globalThis.SIX = null; // three6.js
let TA = null, HALL = null, SPID = null; // tale.js, hall.js, spiders.js
let aim = null, owlK = 0;
function take() {
  if (!play) return;
  if (STAR4 && STAR4.cine()) { STAR4.skip(); return; } if (SIX && SIX.cine()) { SIX.skip(); return; } if (L5_ && L5_.hold && L5_.hold()) { if (L5_.skip) L5_.skip(); return; } if (HALL && HALL.cine()) { HALL.skip(); return; } if (aim) { const o = aim; aim = null; take.t = T; if (o.kind === 'use') { o.u.act(); return; }
    if (o.kind === 'hide') { o.opened = true; snd.open(o.type); if (!o.secret) { inv.match = Math.min(99, inv.match + 3); o.wait = RESPAWN; setTimeout(() => { snd.take(); toast('+3 matches', 'match'); recipeTip(); }, 380); } save(); return; }
    if (o.loose) SIX.took(o); if (o.kind === 'secret') { items.add(o.i); snd.secret(); SAYS.small('item'); toast(SEC[o.i][1], SEC[o.i][2]); if (items.size === NEED && found.size < PLACES.length) toast('That is enough for the portal. Some locations are still hidden.'); else if (items.size === SECRETS.length) toast('That was the last secret item.'); }
    else { inv[o.kind] = Math.min(99, inv[o.kind] + (o.n || 1)); o.wait = LV.wait && LV.wait(P) || RESPAWN; // under the lid of level 5 things grow back quickly, so nobody is ever stuck
      snd.take(); toast(`+${o.n || 1} ` + STUFF[o.kind][o.n > 1 ? 'many' : 'one'], o.kind); recipeTip(); } save(); return; }
  if (P.air || T - (take.t || -9) < .4) return; take.t = T; const k = GROUND[surf()]; if (inv[k] >= 99) return; inv[k]++; snd.clip(k === 'leaf' ? 'leaf' : 'mud', .12, .05 + inside * .4, 1.05); toast('+1 ' + STUFF[k].one, k); recipeTip();
}
const can = m => lore.known.includes(m.id) && Object.keys(m.need).every(k => inv[k] >= m.need[k]);
const unhint = () => MAGIC.forEach(m => { hinted[m.id] = can(m) ? 1 : 0; }), unspell = () => { for (const m of MAGIC) fx[m.id] = 0; setDown(); }; // you leave the level, and its magics stay behind
// Says, and sings, that a recipe is complete. Several at once take turns.
function recipeTip() { let n = 0; MAGIC.forEach((m, i) => { if (can(m) && !hinted[m.id] && !(fx[m.id] > 0)) { hinted[m.id] = 1; setTimeout(() => { if (!TIPS.show('magic', { key: m.key, name: m.name })) toast(`You can make ${m.name}. Press ${m.key}.`); if (play) snd.ready(i); }, 900 + 5200 * n++); } }); }
function cast(i) {
  const m = MAGIC[i]; if (!lore.known.includes(m.id)) return false; if (cinema() || L5_ && L5_.hold && L5_.hold()) return false;
  if (fx[m.id] > 0) { // it is with you already, and nothing is spent. Flight goes up and down, and the ravens ask where to
    if (m.id === 'fly') { if (wing) { setDown(); glide = true; toast('You let yourself down.'); } else rise(); return true; }
    if (m.id === 'raven') { openRoad(); return false; } toast(`${m.name} is with you until the portal.`); return false; }
  if (!can(m)) { toast(`${m.name} needs ` + Object.keys(m.need).map(k => `${m.need[k]} ${STUFF[k][m.need[k] > 1 ? 'many' : 'one'].toLowerCase()}`).join(' and ')); return false; }
  for (const k in m.need) inv[k] -= m.need[k]; fx[m.id] = 1; unhint(); snd.cast(i % 3); if (m.id === 'fly') { snd.chant(true); rise(); }
  if (m.id !== 'fly' || !TIPS.show('fly')) toast(m.on); save(); if (m.id === 'raven') setTimeout(() => { if (play) openRoad(); }, 900); return m.id !== 'raven';
}
function burn(id) { burnt.add(id); regrid(); const s = SEALS.find(q => q.id === id); for (const k of s.keys) if (meshes[k]) meshes[k].visible = false; }

/* ---------- small messages ---------- */
const toasts = []; function toast(t, icon) { const d = document.createElement('div'); if (icon) { const i = new Image(); i.src = ICON_URL[icon]; i.alt = ''; d.append(i); } d.append(t); $('toast').append(d); toasts.push(d); while (toasts.length > 4) toasts.shift().remove(); setTimeout(() => { d.remove(); const j = toasts.indexOf(d); if (j >= 0) toasts.splice(j, 1); }, 4200); }
const tips = {}; function tip(k, t, again) { if (tips[k] !== undefined && (!again || T - tips[k] < again)) return; tips[k] = T; if (k === 'dry' && !(LV.fountains || []).length || !TIPS.show(k === 'raid' ? LV.fight ? 'shoot' : 'pack' : k)) toast(t); }
const TIPS = makeTips({ knock: () => { if (snd.takes) snd.takes.play('knock', { g: .35, room: .12 }); }, touch: () => touch, play: () => play }); // tips.js: cards that explain something the first time

/* ---------- map ---------- */
const MX = -76, MZ = -86, MW = 152, MH = 180, base = document.createElement('canvas'), veil = document.createElement('canvas'); base.width = MW; base.height = MH; veil.width = MW / 2; veil.height = MH / 2;
const seen = new Uint8Array(veil.width * veil.height), vg = veil.getContext('2d'), mc = $('map'), mg = mc.getContext('2d'); let rx = 1e9, rz = 0, ry = 0, mapT = 0;
const mapTools = { floorAt, blocked, waterY, ruins(x, z, h, c, tree) { const q = cellAt(x, z);
  for (const b of q.b) if (!b.hid && x > b.x0 - .3 && x < b.x1 + .3 && z > b.z0 - .3 && z < b.z1 + .3 && b.y0 < h + 3) c = b.y1 > h + 1.3 ? [214, 206, 172] : [160, 152, 122]; for (const p of q.p) if (!p.hid && Math.hypot(p.x - x, p.z - z) < Math.max(.6, p.r)) c = p.tree ? tree : [214, 206, 172]; return c; } };
function drawBase() {
  const g = base.getContext('2d'), im = g.createImageData(MW, MH);
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    const x = MX + i + .5, z = MZ + j + .5, h = groundH(x, z), n = .85 + hash(i, j, 300) * .25, c = LV.mapColor(x, z, h, mapTools);
    const k = (j * MW + i) * 4; im.data[k] = c[0] * n; im.data[k + 1] = c[1] * n; im.data[k + 2] = c[2] * n; im.data[k + 3] = 255;
  } g.putImageData(im, 0, 0); paintVeil();
}
function paintVeil() { const im = vg.createImageData(veil.width, veil.height); for (let i = 0; i < seen.length; i++) { im.data[i * 4] = 7; im.data[i * 4 + 1] = 11; im.data[i * 4 + 2] = 9; im.data[i * 4 + 3] = seen[i] ? 0 : 250; } vg.putImageData(im, 0, 0); }
function reveal() { if (Math.hypot(P.x - rx, P.z - rz) < 1 && Math.abs(P.y - ry) < 2) return; rx = P.x; rz = P.z; ry = P.y; uncover(P.x, P.z, inside > .5 ? 7 : wing ? 16 : 11); }
let mateX = 1e9, mateZ = 0; const revealMate = (x, z) => { if (Math.hypot(x - mateX, z - mateZ) > 1.5) { mateX = x; mateZ = z; uncover(x, z, 7); } };
function uncover(x, z, R) { const r = R / 2, a = (x - MX) / 2, b = (z - MZ) / 2; let ch = false; for (let j = Math.max(0, b - r | 0); j <= Math.min(veil.height - 1, b + r); j++) for (let i = Math.max(0, a - r | 0); i <= Math.min(veil.width - 1, a + r); i++) if ((i + .5 - a) ** 2 + (j + .5 - b) ** 2 < r * r && !seen[j * veil.width + i]) { seen[j * veil.width + i] = 1; ch = true; } if (ch) paintVeil(); }
function drawMap() {
  const s = mc.width / MW; mg.clearRect(0, 0, mc.width, mc.height); mg.imageSmoothingEnabled = false; const lower = L5_ && L5_.map(MX, MZ, MW, MH); mg.drawImage(lower || base, 0, 0, mc.width, mc.height); mg.imageSmoothingEnabled = true; if (!lower) mg.drawImage(veil, 0, 0, mc.width, mc.height); mg.globalCompositeOperation = 'destination-in'; mg.fillStyle = 'rgba(0,0,0,.56)'; mg.fillRect(0, 0, mc.width, mc.height); mg.globalCompositeOperation = 'source-over'; // you can see the world through it; the marks on top stay solid
 
  const dot = (x, z, r, c) => { mg.fillStyle = '#0b0f0c'; mg.beginPath(); mg.arc((x - MX) * s, (z - MZ) * s, r + 1.6, 0, 7); mg.fill(); mg.fillStyle = c; mg.beginPath(); mg.arc((x - MX) * s, (z - MZ) * s, r, 0, 7); mg.fill(); };
  for (const i of found) { const m = marks[i]; if (m) dot(m[0], m[1], 3.4, '#f0c45a'); }
  // the fountains shine through the dark, so there is always somewhere to go
  for (const q of LV.fountains || []) { const X = (q[0] - MX) * s, Z = (q[2] - MZ) * s, R = 13 + Math.sin(T * 2 + q[0]) * 2, g = mg.createRadialGradient(X, Z, 1, X, Z, R); g.addColorStop(0, 'rgba(190,232,255,1)'); g.addColorStop(.3, 'rgba(60,160,255,.85)'); g.addColorStop(1, 'rgba(30,100,255,0)'); mg.fillStyle = g; mg.beginPath(); mg.arc(X, Z, R, 0, 7); mg.fill(); }
  if (portal) { const k = 6 + Math.sin(T * 4) * 2; dot(portal.x, portal.z, k, '#3df09a'); } { const m = NET && NET.marker(); if (m) dot(m.x, m.z, 4.5, '#ff9d5c'); }
  mg.save(); mg.translate((P.x - MX) * s, (P.z - MZ) * s); mg.rotate(-P.yaw); mg.fillStyle = '#fff'; mg.strokeStyle = '#000'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(0, -10); mg.lineTo(7, 8); mg.lineTo(0, 4); mg.lineTo(-7, 8); mg.closePath(); mg.stroke(); mg.fill(); mg.restore();
}
const marks = PLACES.map(p => typeof MARK[p.n] === 'string' ? SPOTS[MARK[p.n]] : MARK[p.n]);
function setMap(v) { mapOn = v; mc.hidden = !v; if (v) drawMap(); }

/* ---------- the bag ---------- */
// The small bar at the bottom: each magic with its key and the time it has left, and what you carry.
const bar = { m: {}, i: {}, was: '' };
function barBuild() {
  const M = $('bar-m'), I = $('bar-i'); M.replaceChildren(); I.replaceChildren(); bar.m = {};
  mine().forEach(m => { const d = el('button', 'mg'), v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), t = ''; v.setAttribute('viewBox', '-5 -5 10 10'); p.setAttribute('d', GLYPH[m.id]); v.append(p); d.tabIndex = -1; d.setAttribute('aria-label', m.name); d.append(v, el('kbd', '', m.key), t); d.addEventListener('pointerdown', e => { e.preventDefault(); if (play) cast(MAGIC.indexOf(m)); }); M.append(d); bar.m[m.id] = [d, t]; });
  I.append(el('kbd', '', 'I')); for (const k in STUFF) { const s = el('span', 'it'), n = el('span'); s.append(pic(k, 'x'), n); s.title = STUFF[k].many; I.append(s); bar.i[k] = [s, n]; }
  $('bar-k').replaceChildren(...TA.bar(el, pic));
}
function barStep() {
  const key = lore.known.join() + '/' + [...TA.kept].join() + TA.max(); if (bar.was !== key) { bar.was = key; barBuild(); }
  for (const id in bar.m) { const [d] = bar.m[id], on = fx[id] > 0, c = 'mg' + (on ? ' on' : can(MAGIC.find(m => m.id === id)) ? ' can' : ''); if (d.className !== c) d.className = c; }
  for (const k in bar.i) { const [s, n] = bar.i[k], v = String(inv[k]); if (n.textContent !== v) { n.textContent = v; s.classList.toggle('none', !inv[k]); } }
}
let tab = 'inv'; const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, pic = (k, c) => { const i = new Image(); i.src = ICON_URL[k]; i.alt = ''; i.className = c || 'ic'; return i; };
function drawBag() {
  $('tab-inv').setAttribute('aria-selected', tab === 'inv'); $('tab-sec').setAttribute('aria-selected', tab === 'sec'); $('tab-jou').setAttribute('aria-selected', tab === 'jou'); const b = $('bagbody'); b.textContent = '';
  if (tab === 'inv') {
    const g = el('div', 'stuff'); for (const k in STUFF) { const d = el('div', inv[k] ? '' : 'none'); d.append(pic(k), el('b', '', inv[k]), el('span', '', STUFF[k].many)); g.append(d); } b.append(g, el('h2', '', 'Magic'));
    const l = el('div', 'magic'); mine().forEach(m => { const i = MAGIC.indexOf(m), d = el('div'), r = el('div', 'need'); for (const k in m.need) { const n = el('span', inv[k] >= m.need[k] ? 'ok' : ''); n.append(pic(k, 'sm'), `${Math.min(inv[k], m.need[k])}/${m.need[k]} ${STUFF[k].many.toLowerCase()}`); r.append(n); } const on = fx[m.id] > 0, road = on && m.id === 'raven', c = el('button', '', road ? `Choose a place (${m.key})` : on ? 'Active until the portal' : `Make (${m.key})`); c.disabled = !road && (on || !can(m)); c.onclick = () => { if (road) { openRoad(); return; } if (cast(i) || fx[m.id] > 0) closeBag(); }; d.append(el('h3', '', m.name), el('p', '', m.text), r, c); l.append(d); }); b.append(l, el('p', 'note', 'Leaves, sand and dust are everywhere: press E on forest floor, mud or stone. Matches are kept in old urns, feathers fall where crows sit, and mushrooms like the damp.'));
  } else if (tab === 'jou') TA.journal(b, el, pic, NET && NET.mate() ? null : travel);
  else {
    b.append(el('p', 'lvl', 'Level ' + LEVEL));
    const sec = (t, n, of, list) => { const h = el('h2', 'count'); h.append(el('span', '', t), el('b', '', `${n} of ${of}`)); b.append(h, list); };
    const a = el('ul', 'locs'); [...found].forEach(i => a.append(el('li', '', PLACES[i].n))); sec('Locations', found.size, PLACES.length, found.size ? a : el('p', 'note', 'None found yet.'));
    const c = el('div', 'secs'); [...items].forEach(i => { const d = el('div'); d.append(pic(SEC[i][2]), el('span', '', SEC[i][1])); c.append(d); }); sec('Secret items', items.size, SECRETS.length, items.size ? c : el('p', 'note', 'None found yet.'));
    b.append(el('p', 'note', portal ? 'The portal is open. Follow the green lights.' : `The portal opens when you have found every location and ${NEED} of the ${SECRETS.length} secret items.`));
  }
}
function openBag() { if (!play) return; halt('inv'); $('bag').hidden = false; drawBag(); $('tab-' + tab).focus(); }
function closeBag() { $('bag').hidden = true; begin(touch ? { pointerType: 'touch' } : null); }
$('tab-inv').onclick = () => { tab = 'inv'; drawBag(); }; $('tab-sec').onclick = () => { tab = 'sec'; drawBag(); }; $('tab-jou').onclick = () => { tab = 'jou'; drawBag(); }; $('bagx').onclick = closeBag;

/* ---------- finding a way, for the guiding lights ---------- */
const GX = 152, GZ = 176; let trail = null;
// Can you really walk this step, without jumping?
function stroll(x, z, y, x1, z1, y1) {
  if (blocked(x, z, y, 1)) return false; const n = 8, d = Math.hypot(x1 - x, z1 - z) / n; let g = underTemple(x, z, y) ? null : groundH(x, z);
  for (let i = 1; i <= n; i++) { const a = lerp(x, x1, i / n), b = lerp(z, z1, i / n); if (blocked(a, b, y, 1)) return false; const h = underTemple(a, b, y) ? null : groundH(a, b); if (h !== null && g !== null && h > y - 1.3 && (h - g) / d > 1) return false; g = h; y = floorAt(a, b, y); }
  return Math.abs(y - y1) < .3;
}
// Floods outward from a point over everything you can walk on; each cell remembers the next step back.
function nav(x, y, z) {
  const N = { y: new Float32Array(GX * GZ).fill(-999), to: new Int32Array(GX * GZ).fill(-1) }, id = (i, j) => j * GX + i, s = id(x + 76 | 0, z + 84 | 0), q = [s]; N.y[s] = y; N.to[s] = s;
  for (let h = 0; h < q.length; h++) { const c = q[h], ci = c % GX, cj = c / GX | 0, cy = N.y[c]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const i = ci + a, j = cj + b, k = id(i, j); if (i < 0 || j < 0 || i >= GX || j >= GZ || N.to[k] >= 0) continue; const nx = i - 75.5, nz = j - 83.5, f = floorAt(nx, nz, cy + .45); if (f < -60 || !stroll(nx, nz, f, ci - 75.5, cj - 83.5, cy)) continue; N.y[k] = f; N.to[k] = c; q.push(k); } }
  N.n = q.length;
  return N;
}
const homeNav = () => nav(LV.start[0], groundH(LV.start[0], LV.start[1]), LV.start[1]);
function navAt(N, x, z, y) { let best = -1, bd = 9; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const i = (x + 76 | 0) + a, j = (z + 84 | 0) + b, k = j * GX + i; if (i < 0 || j < 0 || i >= GX || j >= GZ || N.to[k] < 0 || Math.abs(N.y[k] - y) > 1.6) continue; const d = Math.hypot(a, b); if (d < bd) { bd = d; best = k; } } return best; }

/* ---------- the portal ---------- */
const swirlU = { uTime: U.uTime, k: { value: 0 } }, swirl = new THREE.Mesh(new THREE.CircleGeometry(2.05, 24), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: swirlU, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 v;uniform float uTime,k;void main(){float r=length(v),a=atan(v.y,v.x);float s=sin(a*3.+r*9.-uTime*2.6)*.5+.5,t=sin(a*5.-r*14.+uTime*1.7)*.5+.5;vec3 c=mix(vec3(.01,.16,.12),vec3(.12,.95,.6),s*.6+t*.3);c+=vec3(.6,1.,.85)*pow(1.-r,3.)*.8+vec3(.3,1.,.7)*smoothstep(.82,1.,r)*.6;gl_FragColor=vec4(c,.94*smoothstep(0.,.25,k-r*.75));}' })); swirl.visible = false; swirl.renderOrder = 3; scene.add(swirl);
const halo = new THREE.Sprite(puffMat(0x2fe08c, .55, 1)); halo.visible = false; halo.renderOrder = 7; scene.add(halo);
const GN = 150, gp = new Float32Array(GN * 3), gG = new THREE.BufferGeometry(); gG.setAttribute('position', new THREE.BufferAttribute(gp, 3)); const guideM = new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, color: 0x19b56c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), guide = new THREE.Points(gG, guideM); guide.frustumCulled = false; guide.visible = false; guide.renderOrder = 8; scene.add(guide);
const wisps = [0, 1, 2].map(() => { const s = new THREE.Sprite(puffMat(0x38ff9c, .8, 1)); s.visible = false; s.renderOrder = 8; scene.add(s); return s; });
let way = null, line = [], lineT = 0;
// A line of points from you to a target, along the ground where the flood N knows the way.
function lineTo(N, x1, y1, z1) {
  const L = [[P.x, P.y, P.z]], D = Math.hypot(P.x - x1, P.z - z1); let c = navAt(N, P.x, P.z, P.y);
  if (c < 0) { for (let i = 1; i <= 18; i++) { const k = i / Math.max(18, D), x = lerp(P.x, x1, k), z = lerp(P.z, z1, k); L.push([x, underTemple(x, z, P.y) ? P.y : Math.max(P.y - i * .4, groundH(x, z)), z]); } } // in the air or on a roof: straight there
  else for (let i = 0; i < 18; i++) { const n = N.to[c]; L.push([c % GX - 75.5, N.y[c], (c / GX | 0) - 83.5]); if (n === c) { L.push([x1, y1, z1]); break; } c = n; } return L;
}
const onLine = (L, s) => { s = clamp(s, 0, L.length - 1.001); const i = s | 0, f = s - i, a = L[i], b = L[i + 1] || a; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
// What the leading magics look for. First what they are made for, then the rest, then the portal.
const seekC = { P, floorAt, blocked, stroll, mark: () => [ev.size, burnt.size, items.size, found.size, portal ? 1 : 0, LEVEL === 5 && RING5.open() ? 1 : 0].join(), share: () => fx.wisp > 0 && fx.prints > 0 ? 1 : 2, // milliseconds of a picture
  gates: () => { const L = SEALS.filter(s => !burnt.has(s.id)).map(s => ({ id: s.id, x: s.x, y: s.y - 1.3, z: s.z, r: 2.4, rank: 0, say: 'A burning sigil bars the way. Ember touch opens it.' }));
  const add = (us, rank, say) => us.forEach((u, i) => { if (u.on()) L.push({ id: 'u' + rank + i, x: u.x, y: rank === 1 ? undefined : u.y - 1, z: u.z, r: u.r, rank, say }); });
  if (LEVEL === 4 && STAR4) { add(STAR4.uses.slice(0, 5), 0, ''); const u = STAR4.uses[5]; if (!STAR4.aligned()) L.push({ id: 'lever', x: u.x, y: u.y - 1, z: u.z, r: u.r, rank: 1, say: '' }); } if (LEVEL === 6 && L5_) { const u = L5_.uses, n = L5_.now(); add([u[0]], 0, ''); if (u[3].on() && u[3].verb() === 'Open the door') add([u[3]], 0, '');
    if (n.long) L.push({ id: 'loop', x: n.pass > 0 ? 3 : 14.6, y: HY, z: 27.5, r: 1, rank: 1, say: n.pass > 0 ? 'The light turns around.' : '' }); else if (!ev.has('h6cold')) add([u[5]], 1, ''); }
  if (LEVEL === 5 && L5_) { if (RING5.ring().length) L.push({ id: 'ring', x: HOLE.x, y: HOLE.y, z: HOLE.z, r: 8.6, rank: 0, say: 'They stand in the way.' }); add([L5_.uses[0]], 1, 'The water is in the way. The bell rope moves it.'); add(L5_.uses.slice(3), 3, 'The crystal can take you there.'); } return L; } };
const GOALS = {
  items: () => [...hides.filter(h => h.secret && !items.has(h.what) && !h.item.moved).map(h => ({ id: 'i' + h.what, x: h.x, y: h.y, z: h.z, front: h.m.front })), ...picks.filter(o => o.kind === 'secret' && o.loose && !items.has(o.i)).map(o => ({ id: 'i' + o.i, x: o.x, y: o.y, z: o.z }))].map(g => ({ ...g, at: (x, y, z) => Math.hypot(g.x - x, g.z - z, g.y - y - .7) < 1.9 && (!g.front || (x - g.x) * g.front[0] + (z - g.z) * g.front[1] > .75) })),
  places: () => PLACES.map((p, i) => ({ id: 'p' + i, x: marks[i] ? marks[i][0] : 0, z: marks[i] ? marks[i][1] : 0, at: (x, y, z) => { if (!p.t({ x, y, z })) return false; const m = marks[i], d = m ? Math.hypot(x - m[0], z - m[1]) : 0; return d < 1 || p.t({ x: x + (x - m[0]) / d * .4, y, z: z + (z - m[1]) / d * .4 }); }, i })).filter(g => !found.has(g.i)),
  keep: () => TA && KEEP_AT && TA.uses[0] && TA.uses[0].on() && TA.uses[0].verb() === 'Take it' ? [TA.uses[0]].map(u => ({ id: 'k', x: u.x, y: u.y, z: u.z, at: (x, y, z) => Math.hypot(u.x - x, u.z - z) < u.r - .2 && Math.abs(u.y - y - 1) < 2 })) : [],
  portal: () => portal ? [{ id: 'o', x: portal.x, y: portal.y, z: portal.z, at: (x, y, z) => Math.hypot(portal.x - x, portal.z - z) < 1.8 && Math.abs(portal.y - y) < 2 }] : []
};
function makeLeader(name, order, words) {
  const seek = makeSeek(seekC); let stage = null, goals = [], poll = 0, told = '', was = '';
  return { seek, info: () => ({ stage, now: seek.now }), rest() { stage = null; was = told = ''; goals = []; poll = 0; seek.step(0, []); }, step(dt) {
    if ((poll -= dt) < 0) { poll = .3; let s = ''; for (const k of order) { goals = GOALS[k](); if (goals.length) { s = k; break; } } if (s !== stage) { if (words[s] && (stage !== null || !s)) toast(words[s]); stage = s; } }
    const n = seek.now = seek.step(dt, goals); if (n && (n.gate || n.far > 1)) { const w = n.gate ? n.gate.id : 'far' + n.goal.id; if (told !== w) { told = w; const t = n.gate ? n.gate.say : wing ? '' : name === 'prints' ? 'Her footprints end here. No path leads on, not on foot.' : n.goal.y > P.y + 3 ? 'No path leads up there on foot.' : 'No path leads there yet, not on foot.'; if (t && t !== was) toast(t); was = t; } } return n; } };
}
const LAST_WORD = { portal: 'Nothing else is hidden here. The way goes to the portal.', '': 'Nothing is hidden here any more.', keep: 'One thing is left here, and it is worth more than the others.' };
const WISP = makeLeader('wisp', ['items', 'places', 'keep', 'portal'], { ...LAST_WORD, places: 'Every hidden item is found. The light goes on to the places you have missed.' }), LARK = makeLeader('prints', ['places', 'keep', 'portal'], { ...LAST_WORD }), PRINTS = makePrints({ scene, floorAt });
// Wisp call: a blue light that runs ahead of you, with two sparks behind it.
const blueW = [0, 1, 2, 3].map(i => { const s = new THREE.Sprite(puffMat(i === 1 ? 0xe4f6ff : 0x58b8ff, i ? .9 : .5, 1)); s.visible = false; s.renderOrder = 8; scene.add(s); return s; }), blueL = { x: 0, y: -999, z: 0, r: 7, c: [.2, .6, 1.3], g: 0 }; let blueAt = 2;
function wispStep(dt) {
  const on = fx.wisp > 0, n = on ? WISP.step(dt) : (WISP.rest(), null); blueW.forEach(w => { w.visible = !!n; }); blueL.g = n ? .9 : 0; blueL.y = -999;
  if (n) { const end = n.L ? n.L[n.L.length - 1][3] - n.s : 14, top = Math.min(9, end); blueAt = blueAt > top + .01 ? top : blueAt + dt * 3.1; if (blueAt >= top && top >= 8.9) blueAt = 2.2; // at the goal it stays and waits
    blueW.forEach((w, i) => { const p = WISP.seek.ahead(Math.max(.6, blueAt - Math.max(0, i - 1) * .55)), a = T * 3 - i * .7; w.position.set(p[0] + Math.cos(a) * .16, p[1] + 1.15 + Math.sin(T * 3.7 - i * .6) * .2, p[2] + Math.sin(a) * .16); const k = [1.9, .55, .42, .28][i] * (1 + .12 * Math.sin(T * 10 + i)); w.scale.set(k, k, 1); if (!i) Object.assign(blueL, { x: p[0], y: p[1] + 1.2, z: p[2] }); }); }
  if (fx.prints > 0) PRINTS.draw(LARK.seek, LARK.step(dt), T); else { LARK.rest(); PRINTS.hide(); }
}
// Raven's road.
const ROAD = makeRoad({ home: () => homeNav(), walked: (N, x, z, y) => navAt(N, x, z, y) >= 0, P, found, marks, floorAt, blocked, MX, MZ, MW, MH, wet: q => waterY(q[0], q[2]) > q[1] + 1.5,
  paint(c) { const g = c.getContext('2d'), lower = L5_ && L5_.map(MX, MZ, MW, MH); g.imageSmoothingEnabled = false; g.drawImage(lower || base, 0, 0, c.width, c.height); g.imageSmoothingEnabled = true; if (!lower) g.drawImage(veil, 0, 0, c.width, c.height); },
  go(q, name) { closeRoad(true); setDown(); P.x = q[0]; P.y = P.eye = q[1]; P.z = q[2]; P.vy = 0; P.air = glide = false; fade = 1; snd.flap(); snd.cast(0); say(name); save(); } });
function openRoad() { if (!(play || mode === 'inv' && !$('bag').hidden) || !(fx.raven > 0) || cinema() || L5_ && L5_.hold && L5_.hold()) return; if (SIX && SIX.busy()) { toast('The ravens will not come into this hall now.'); return; } $('bag').hidden = true; halt('road'); ROAD.show(); }
function closeRoad() { ROAD.close(); begin(touch ? { pointerType: 'touch' } : null); }
$('road-x').onclick = () => closeRoad();
function pickPortal() {
  if (LV.portalAt) return { ...LV.portalAt };
  const N = homeNav(), far = d => GLADES.filter(g => Math.hypot(g[0] - P.x, g[2] - P.z) > d && navAt(N, g[0], g[2], g[1]) >= 0), L = far(30).length ? far(30) : far(0), g = L[Math.random() * L.length | 0];
  return { x: g[0], y: g[1], z: g[2] };
}
function buildPortal() {
  if (LV.noRing) { L5_.gateOpen(!started); way = nav(portal.x, portal.y + .22, portal.z); guide.visible = true; wisps.forEach(w => { w.visible = true; }); return; }
  const { x, y, z } = portal; ring(x, y + 2.3, z, 2.35, .42, 18, () => false, { k: 1.1, sky: 1 }); box(x - 2.6, y - .6, z - 1.1, x + 2.6, y + .22, z + 1.1, 'flag', { sky: 1 }); for (const s of [-1, 1]) box(x + s * 3.3 - .45, y - .5, z - .5, x + s * 3.3 + .45, y + 2.6 + s * .5, z + .5, 'brick', { sky: 1, top: 'moss' });
  buildMeshes(); regrid(); swirl.position.set(x, y + 2.3, z); swirl.visible = true; halo.position.set(x, y + 2.3, z); halo.scale.set(9, 9, 1); halo.visible = true; LX.push({ x, y: y + 2.3, z: z + 1.2, r: 13, c: [.25, 1.3, .8], g: 1 }, { x, y: y + 2.3, z: z - 1.2, r: 13, c: [.25, 1.3, .8], g: .8 }); way = nav(x, y + .22, z + .9); guide.visible = true; wisps.forEach(w => { w.visible = true; });
}
function openPortal(at) { if (portal) return; portal = at && at.x !== undefined ? at : pickPortal(); if (!at && NET) NET.portal(portal); buildPortal(); swirlU.k.value = 0; snd.portal(); if (snd.takes) snd.takes.play('opening', { g: .6, room: .5 }); if (!at) SAYS.small('open', 3); say(LV.noRing ? 'A gate has opened' : 'The portal is open'); if (LV.noRing || !TIPS.show('portal')) toast(LV.noRing ? 'Past it nothing can be laid back. Follow the green lights.' : 'Follow the green lights.'); TA.opened(); { const left = SECRETS.length - items.size; if (left > 0) setTimeout(() => toast(`${left} secret item${left > 1 ? 's are' : ' is'} still hidden. You can stay and look.`), 4500); } save(); }
function guideStep(dt) {
  { const off = !!(LV.below && LV.below(P)); guide.visible = !off; wisps.forEach(w => { w.visible = !off; }); if (off) return; } // on a floor under the one with the portal there is nothing to follow
  swirlU.k.value = Math.min(1.4, swirlU.k.value + dt * .5); const D = Math.hypot(P.x - portal.x, P.z - portal.z);
  if ((lineT -= dt) <= 0) { lineT = .3; line = lineTo(way, portal.x, portal.y, portal.z); }
  const at = s => onLine(line, s), len = line.length - 1;
  for (let i = 0; i < GN; i++) { const s = 1.2 + (i / GN * 16 + T * 3.2) % 16, p = at(Math.min(s, len)), r = .28 + .5 * Math.sin(i * 1.7) ** 2, a = s * 1.5 + T * 2.6 + (i % 3) * 2.09; gp[i * 3] = p[0] + Math.cos(a) * r; gp[i * 3 + 1] = s > len + .5 && D > 6 ? -99 : p[1] + 1.25 + Math.sin(a) * r; gp[i * 3 + 2] = p[2] + Math.sin(a * .7) * r; } gG.attributes.position.needsUpdate = true;
  wisps.forEach((w, i) => { const p = at(Math.min(len, 2.5 + (T * 2.4 + i * 4.5) % 13)); w.position.set(p[0] + Math.cos(T * 3 + i * 2) * .4, p[1] + 1.25 + Math.sin(T * 3.4 + i * 2) * .35, p[2] + Math.sin(T * 3 + i * 2) * .4); const k = .75 + .2 * Math.sin(T * 9 + i); w.scale.set(k, k, 1); }); halo.material.opacity = .4 + .12 * Math.sin(T * 2.2);
  if (play && Math.abs(P.x - portal.x) < 1.5 && Math.abs(P.z - portal.z) < .5 && P.y < portal.y + 3 && swirlU.k.value > 1 && !LV.noRing) finish();
}
let riding = 0;
const rideLook = () => ({ hero: NET ? NET.kind() : 0, two: !!(NET && NET.mate()), volume: $('vol').value / 100, pixels: U.uRetro.value > .5, fine });
const rideNow = from => { const held = { ...keys }; if (from) from.keys = held; save(); play = false; mode = 'ride'; riding = 1; ARM.firing = false; for (const k in keys) keys[k] = false; $('hud').hidden = true; $('touch').style.display = 'none'; snd.hushTune(9999); snd.hush(true); RIDE7.go({ ...rideLook(), from, covered() { riding = 2; }, end() { riding = 0; P.x = 0; P.z = -8; P.yaw = 0; L5_.rideEnd(); snd.hush(false); canvas.style.visibility = 'hidden'; finish(); } }); };
function finish() { P.z += (P.z > portal.z ? 1.6 : -1.6); done = true; if (NET) NET.unready(); snd.portal(); halt('page'); $('hud').hidden = $('menu').hidden = true; TA.ending(openRite); }
// The magic map, shown at the end of a level (rite.js draws it).
const LAST = 8; // the last level that can be played
function theEnd() {
  halt('rite'); $('hud').hidden = $('menu').hidden = true; canvas.style.visibility = 'hidden'; snd.start(); snd.hush(false); RITE = null; const on = f => { if (NET) NET.unready(); f(); wiped = true; location.reload(); };
  showEnd({ level: LEVEL, counts: [found.size, PLACES.length, items.size, SECRETS.length], map: openRite, menu: () => on(save), again: () => on(() => { done = false; Object.assign(P, { x: 0, z: 8, yaw: 0, pitch: 0, vy: 0, air: false }); P.y = P.eye = floorAt(0, 8, .3); save(); }) });
}
function openRite() {
  halt('rite'); $('hud').hidden = true; $('menu').hidden = true; if (LEVEL === 7) canvas.style.visibility = 'hidden';
  const m = NET && NET.mate(); RITE = showRite({ level: LEVEL, played, lore, items: [...items].map(i => SEC[i]).filter(q => !m || q[1] !== m.gift), duo: () => NET && NET.gate(), counts: [found.size, PLACES.length, items.size, SECRETS.length], snd,
    give(item, id, n) { lore.gifts[n || LEVEL] = { item: item[1], icon: item[2], magic: id }; lore.known.push(id); keyMagic(); save(); }, stay: e => { RITE = null; if (LEVEL === 7) { if (NET) NET.unready(); done = false; Object.assign(P, { x: 0, z: 8, yaw: 0, pitch: 0, vy: 0, air: false }); P.y = P.eye = floorAt(0, 8, .3); save(); wiped = true; location.reload(); return; } if (NET) NET.unready(); begin(e); }, next: LEVEL < LAST ? () => { unspell(); travel(LEVEL + 1); } : null, end: LEVEL < LAST ? null : theEnd });
}
// Going to another level: keep what is yours, remember the level, and start the page again there.
function travel(n, fresh) { save(); try { sessionStorage.setItem('the-stag-below-walking', 1); } catch (e) {} const bag = JSON.stringify({ lore, inv, arm: ARM.met ? ARM.n : undefined, tale: TA.state() }); wiped = true; try { if (NET) NET.moved(n); if (!SLOT) localStorage.setItem(KEY + 'level', n); localStorage.setItem(KEY + SLOT + 'bag', bag); if (fresh) localStorage.removeItem(KEY + SLOT + n); } catch (e) {} window.name = SLOT ? '' : 'stag:' + JSON.stringify({ level: n, bag }); location.reload(); }

/* ---------- saving, in this browser ---------- */
const KEY = 'the-stag-below-', SAVE = KEY + SLOT + LEVEL;
// A count from 0 to 1, with a limit for every level. signs.js and net.js use it.
const STEPS = [0, .12, .25, .33, .45, .6, .75, .9, 1], marked = () => STEPS[Math.min(LEVEL, Object.keys(lore.gifts).length)];
const state = () => ({ v: 1, level: LEVEL, at: Date.now(), lore, arm: ARM.met ? ARM.n : undefined, pet: CR ? CR.state() : undefined, six: SIX ? SIX.state() : undefined, hall: HALL && HALL.seen() ? 1 : undefined, taken: HALL ? HALL.music.from() : undefined, p: { x: P.x, y: P.y, z: P.z, yaw: P.yaw, pitch: P.pitch }, loc: [...found], items: [...items], ev: [...ev], inv: { ...inv }, burnt: [...burnt], seen: Array.from({ length: Math.ceil(seen.length / 4) }, (_, i) => (seen[i * 4] | (seen[i * 4 + 1] || 0) << 1 | (seen[i * 4 + 2] || 0) << 2 | (seen[i * 4 + 3] || 0) << 3).toString(16)).join(''), portal, done, played, dusk: SG.dusk(), mood, lamp, lampOwn, mapOn, feet: snd.feet(), tune: snd.music(), fx: { ...fx }, wing, stood: ROAD.stood });
const takeLore = l => { if (l.back || lore.back) lore.back = { ...l.back, ...lore.back }; const gone = lore.back || {}; l.known.forEach(k => MAGIC.some(m => m.id === k) && !lore.known.includes(k) && lore.known.push(k)); lore.gifts = { ...l.gifts, ...lore.gifts }; for (const n in gone) { delete lore.gifts[n]; const q = gone[n].magic, m = MAGIC.find(v => v.id === q); if (m && !m.base && !Object.values(lore.gifts).some(g => g.magic === q)) lore.known = lore.known.filter(k => k !== q); } keyMagic(); };
let wiped = false; function save() { if (!started || wiped) return; try { localStorage.setItem(SAVE, JSON.stringify(state())); } catch (e) {} }
function load(s) {
  if (SIX) SIX.early(s.six);
  if (s.lore) takeLore(s.lore); if (s.arm !== undefined) { ARM.met = true; ARM.n = +s.arm || 0; } if (CR && s.pet) CR.load(s.pet); if (HALL) HALL.load(s.hall, s.taken, Array.isArray(s.ev) && s.ev.includes('hall'));
  started = true; Object.assign(P, s.p); P.air = true; P.vy = 0; s.loc.forEach(i => PLACES[i] && found.add(i)); s.items.forEach(i => SEC[i] && items.add(i)); // finds from older versions that no longer exist are dropped
  for (const k in inv) inv[k] = +(s.inv[k] || 0); (s.burnt || []).forEach(burn); (s.ev || []).forEach(e => happen(e, true)); had = ev.has('d'); if (typeof s.seen === 'string') for (let i = 0; i < s.seen.length; i++) { const v = parseInt(s.seen[i], 16); for (let b = 0; b < 4; b++) if (i * 4 + b < seen.length) seen[i * 4 + b] = v >> b & 1; }
  if (s.fx) for (const m of MAGIC) fx[m.id] = s.fx[m.id] > 0 && lore.known.includes(m.id) ? 1 : 0; wing = fx.fly > 0 && (s.wing ?? true); ROAD.load(s.stood); // older saves: what was active with a time left now lasts for the level
  played = s.played || 0; done = !!s.done; SG.dusk(+s.dusk || 0); setMood(s.mood ?? 1); lampOwn = !!s.lampOwn; lamp = lampOwn && !!s.lamp; if (s.feet === false) setFeet(false); if (s.tune === false) setTune(false); if (s.mapOn) setMap(true); if (s.portal) { portal = s.portal; buildPortal(); swirlU.k.value = 1.4; } if (SIX) SIX.load(s.six); P.eye = P.y; unhint(); showFound();
}
$('t-stuff').onclick = () => { for (const k in inv) inv[k] = Math.min(99, inv[k] + 12); if (LV.fountains) { ARM.met = true; ARM.n = ARM.max; } $('t-note').textContent = 'Added 12 of each ingredient' + (LV.fountains ? ', and filled your energy.' : '.'); };
$('t-portal').onclick = () => { if (portal) { $('t-note').textContent = 'The portal is already open.'; return; } started = true; showFound(); openPortal(); $('t-note').textContent = 'Portal opened. Go back to the forest and follow the lights.'; };
{ const to = LEVEL % LAST + 1; $('t-lev').textContent = 'Go to level ' + to; $('t-lev').onclick = () => travel(to); } $('rite-go').onclick = openRite;
// What happens only once in each level, and again when the level is started over.
const ONCE = { 1: ['s3', 's4', 'l1', 'l2', 'final1'], 2: ['g', 'final2'], 3: ['final3'], 4: ['g4', 'sh', 'pn', 'final4'], 5: ['c-rise', 'c-eyes', 'taken', 'bone', 'book', 'final5'], 6: ['h6lark', 'h6feet', 'h6sat', 'h6gown', 'h6cut', 'h6vL3', 'h6vL4', 'h6vL6', 'h6vL7', 'h6vL7b'], 7: ['t7'] };
let sure = 0; $('t-reset').onclick = () => { if (Date.now() - sure > 4000) { sure = Date.now(); $('t-reset').textContent = 'Press again to erase'; setTimeout(() => { $('t-reset').textContent = 'Start level over'; }, 4000); return; } wiped = true; try { localStorage.removeItem(SAVE); } catch (e) {} TA.restart(ONCE[LEVEL] || []); location.reload(); };

/* ---------- all of it, every frame ---------- */
let saveT = 0, hudT = 0, sealTip = 0;
function systems(dt) {
  const lit = Math.min(1, .42 + (cur.amb[0] + cur.amb[1]) * .55); for (const k in iconM) iconM[k].color.setRGB(lit, lit, lit * .97); glintM.opacity = .5;
  aim = null; let bd = 2.1; const fxs = -Math.sin(P.yaw), fzs = -Math.cos(P.yaw), py = P.y + .7;
  for (const o of picks) {
    if (o.wait > 0) o.wait -= dt; const gone = o.moved ? true : o.kind === 'secret' ? items.has(o.i) : o.wait > 0, shut = o.hide && o.hide.k < .6, dx = o.x - P.x, dz = o.z - P.z, dy = o.y - py, d = Math.hypot(dx, dy, dz); o.s.visible = !gone && !shut && d < 24 && started; if (o.s.visible) o.s.position.y = o.y + Math.sin(T * 1.6 + o.x) * .035;
    if (o.h) { o.h.visible = !gone && fx.sight > 0 && d < 48; if (o.h.visible) { const k = 1 + d * .05 + .2 * Math.sin(T * 5 + o.x); o.h.scale.set(k, k, 1); } }
    if (!gone && !shut && play && d < bd && (d < 1.1 || (dx * fxs + dz * fzs) / (Math.hypot(dx, dz) || 1) > .35)) { bd = d; aim = o; }
  }
  // hiding spots: open, shut again once refilled and you are far away, and give a rare glint up close
  for (const h of hides) {
    const dx = h.x - P.x, dz = h.z - P.z, d = Math.hypot(dx, h.y - py, dz), had = h.secret && (items.has(h.what) || h.item.moved); if (h.wait > 0) h.wait -= dt; else if (!h.secret && h.opened && d > 25) h.opened = false;
    const to = h.opened || had ? 1 : 0; if (h.k !== to) { h.k = to ? Math.min(1, h.k + dt * (h.type === 'stone' ? 1.05 : 1.7)) : 0; h.m.open(h.k); }
    h.m.G.visible = d < 48; h.g.visible = !to && started && d < 5; if (h.g.visible) { const k = .55 * Math.max(0, Math.sin(T * 1.3 + h.x * 3)) ** 10; h.g.scale.set(k + .001, k + .001, 1); }
    if (!to && play && d < bd && (!h.m.front || -dx * h.m.front[0] - dz * h.m.front[1] > .05) && (d < 1 || (dx * fxs + dz * fzs) / (Math.hypot(dx, dz) || 1) > .45)) { bd = d; aim = h; }
  }
  for (const u of L5_ ? [...L5_.uses, ...TA.uses] : STAR4 ? [...STAR4.uses, ...TA.uses] : ESC ? [...ESC.uses, ...TA.uses] : TA.uses) { const dx = u.x - P.x, dz = u.z - P.z, d = Math.hypot(dx, dz); if (play && d < u.r && Math.abs(u.y - py) < 2.4 && u.on() && (d < 1.1 || (dx * fxs + dz * fzs) / (d || 1) > .4) && !(aim && aim.kind !== 'use' && bd < d)) { bd = d; aim = { kind: 'use', u }; } }
  TA.step(dt, T, play); if (!play) return;
  ROAD.step(dt);
  for (const s of SEALS) if (!burnt.has(s.id) && Math.hypot(P.x - s.x, P.z - s.z) < 2.6 && Math.abs(P.y + 1 - s.y) < 3) { if (fx.ember > 0) { burn(s.id); snd.burn(); toast('The seal burns away.'); if (CR) CR.opened(s.id); save(); } else tip('seal', LV.sealTip || 'The sigil is hot. Fire might answer fire.', 25); }
  if (found.size === PLACES.length && items.size >= NEED && !portal && (!LV.portalOn || LV.portalOn()) && !(NET && NET.guest())) openPortal(); wispStep(dt); if (portal) { guideStep(dt); snd.heart(dt, clamp(1 - (Math.hypot(P.x - portal.x, P.z - portal.z, P.y - portal.y) - 3) / 110)); } reveal();
  if ((mapT -= dt) < 0) { mapT = .1; if (mapOn) drawMap(); } if ((saveT += dt) > 6) { saveT = 0; save(); }
  if ((hudT -= dt) < 0) { hudT = .12; const down = P.pitch < -.55 && !P.air; $('hint').textContent = aim ? (aim.kind === 'use' ? aim.u.verb() : aim.kind === 'hide' ? VERB[aim.type] : aim.kind === 'secret' ? 'Take it' : 'Take the ' + STUFF[aim.kind].one) : down ? 'Gather ' + STUFF[GROUND[surf()]].one : ''; $('hint').hidden = !aim && !down; barStep(); $('en').hidden = !ARM.met; $('ts').hidden = !ARM.met; $('enb').style.transform = `scaleX(${ARM.n / ARM.max})`; $('ent').textContent = Math.floor(ARM.n);
    for (const [x, z, t] of LV.signs || []) if (Math.hypot(P.x - x, P.z - z) < 2.8) tip('sign' + x, t, 90); }
}
/* ---------- each frame ---------- */
const LX = [...LIGHTS, ...LV.lights, blueL];
// The companion, the goblins and the acid rain, where a level has them (creatures.js).
const how = () => !ARM.met ? 'Your gremlin steps in front of you.' : touch ? 'Tap Shoot: your energy finds the nearest one.' : 'Click or press Q: your energy finds the nearest one.';
CR = LV.creatures ? makeCreatures({ bow: () => VG ? VG.down() : 0, armed: () => ARM.met, how, struck, P, scene, snd, LX, inv, puffMat, burnt, blocked, floorAt, headroom, toast, say, tip, calm, clock: () => T, inside: () => inside, flying: () => wing, save: () => save(), last: (q, n) => SG.last(q, n), guest: () => !!NET && NET.guest(), rain: () => NET && NET.rain(), hitFar: i => NET && NET.hitFar(i) }) : null;
// Level 5: the nine around the hole can be hit like goblins.
if (typeof makeRing === 'function') { RING5 = makeRing({ P, cam, scene, snd, LX, ev, tip, toast, blocked, emit: id => emit(id), save: () => save(), regrid: () => regrid() }); const { targets, hurt } = CR; CR.targets = () => [...targets(), ...RING5.targets()]; CR.hurt = g => g.folk ? RING5.hurt(g) : hurt(g); }
// Those in the hall (three6.js). A shot finds them like it finds goblins.
TOGETHER = makeTogether({ P, mate: () => NET && NET.at(), name: () => NET ? NET.who() : '', send: id => { if (NET) NET.scene(id); }, draw: () => draw(), goTo: (...a) => goTo(...a), land: () => { setDown(); ARM.firing = false; }, rest: () => { if (CR) CR.rest(10); }, closeBag: () => { if (!$('bag').hidden) closeBag(); }, chime: () => snd.found() });
if (typeof makeSix === 'function') { cam.far = LV.far; SIX = makeSix({ P, cam, scene, snd, LX, ev, inv, items, picks, tip, toast, blocked, floorAt, calm, emit: id => emit(id), save: () => save(), regrid: () => regrid(), red: k => { hurtK = Math.max(hurtK, k); }, black: k => { fade = k; }, still: () => { ARM.firing = false; snd.hurt(); }, noFly: () => { setDown(); }, bear: () => fx.bear > 0, emptied: () => { unhint(); showFound(); }, icon: k => { const s = new THREE.Sprite(iconM[k]); scene.add(s); return s; }, sec: i => SEC[i], mate: () => NET && NET.mate() }); const { targets, hurt } = CR; CR.targets = () => [...targets(), ...SIX.targets()]; CR.hurt = g => g.folk ? SIX.hurt(g) : hurt(g); }
ARM = makeArms({ P, cam, scene, snd, LX, puffMat, CR, tip, toast, touch: () => touch, started: () => started, shot: p => NET && NET.shot(p), save: () => save(), wall: (x, y, z) => { const c = LV.roof(x, z, y); if (y < 13.5 && c < 90 ? y > c || y < LV.floor(x, z, y) - .3 : y < groundH(x, z)) return true; for (const b of cellAt(x, z).b) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y > b.y0 && y < b.y1) return true; return false; } });
if (LV.vigil) cam.far = 420, VG = makeVigil({ woke: () => NET && NET.woke(), P, scene, snd, inside: () => inside, clock: () => T, all: () => found.size >= PLACES.length, met: () => ev.has('v'), meet: () => { if (!ev.has('v')) emit('v'); }, started: () => started, toast, blocked, opened: () => regrid() });
// A goblin that reaches you knocks you back and shakes some energy loose. Nothing worse, yet.
function struck(q) {
  if (fx.bear > 0) { snd.hurtLow(); if (T - (struck.t || -99) > 9) toast("It runs into the bear's hide."); struck.t = T; return; }
  const a = Math.atan2(P.x - q.x, P.z - q.z); for (let i = 0; i < 12; i++) { const x = P.x + Math.sin(a) * .11, z = P.z + Math.cos(a) * .11; if (blocked(x, z, P.y) || Math.abs(floorAt(x, z, P.y) - P.y) > .5) break; P.x = x; P.z = z; }
  hurtK = 1; snd.hurt(); if (snd.takes) snd.takes.play('bite', { g: .6, room: .15 }); const l = Math.round(ARM.lose(5)); toast(l ? `The goblin knocks ${l} energy out of you.` : 'The goblin knocks you back.');
}
// Something has happened in this level, here or at the other player's side.
const cinema = () => !!(SIX && SIX.cine() || STAR4 && STAR4.cine() || L5_ && L5_.cine() || HALL && HALL.cine());
function happen(id, quiet, who) { ev.add(id); if (SAYS) SAYS.event(id, quiet, who); if (TA) TA.event(id, quiet, who); if (LV.event) LV.event(id, quiet, who); }
function emit(id) { happen(id, false, ''); save(); }
const ESC = LV.n === 1 ? makeEscape({ had: () => had, P, cam, scene, snd, LX, puffMat, toast, tip, ev, emit, crows: () => { if (crows[0].t < 0) { crows.forEach(c => { c.t = 0; }); snd.flap(); } }, under: () => underTemple(P.x, P.z, P.y) }) : null;
let chest4 = null; // was the chest behind the glass empty when you came? Then only what you take on this visit wakes the room
if (LEVEL === 4) cam.far = 260, STAR4 = makeStar({ answer: (k, t) => SAYS.moment(k, t), cry: i => SAYS.cry(i), pair: () => !!(NET && NET.mate()), red: k => { hurtK = Math.max(hurtK, k); }, bear: () => fx.bear > 0, mate: () => NET && NET.seen(), P, cam, scene, snd, LX, puffMat, toast, tip, inv, calm, blink: k => { fade = k; }, kind: () => { try { return NET ? NET.kind() : +(localStorage.getItem('the-stag-below-hero') || 0) === 1 ? 1 : 0; } catch (e) { return 0; } }, flying: () => wing, ember: () => fx.ember > 0, lamp: () => lamp, inside: () => inside, burst: (...a) => CR.burst(...a), save: () => save(), hands: v => { SG.hand(v); return true; }, touch: marked, seen: () => !TA.pages.has(4) && !TA.seen('pn'), did: k => TA.seen(k), got: () => { if (!started) return false; if (chest4 === null) chest4 = items.has(307); return TA.took() || items.has(307) && !chest4; }, floor: floorAt, emit, once: k => TA.once(k), petShown: v => CR ? CR.shown(v) : false });
// Small things (signs.js).
if (typeof makeLevel5 === 'function') cam.far = LV.far, L5 = makeLevel5({ answer: (k, t) => SAYS.moment(k, t), cry: i => SAYS.cry(i), talking: () => SAYS.talking(), lore, MAGIC, land: () => setDown(), halt7: v => { ARM.firing = false; }, x7: { keyMagic: () => keyMagic(), icon: k => { const s = new THREE.Sprite(iconM[k]); scene.add(s); return s; }, ride: f => rideNow(f), rideLook: () => rideLook(), finish: () => finish() }, P, cam, scene, snd, LX, ev, meshes, puffMat, toast, tip, calm, skin: MAT.skin, floorAt, floorNear, blocked, lack: () => ({ things: Math.max(0, NEED - items.size), places: PLACES.length - found.size }), flames, halt: m => halt(m), begin: () => begin(touch ? { pointerType: 'touch' } : null), pets: () => CR && CR.pets, tale: () => TA, regrid: () => regrid(), portal: () => portal, emit: id => emit(id), save: () => save(), once: k => TA.once(k), seen: k => TA.seen(k), speak: w => TA.speak(w), black: k => { fade = k; }, lampOff: () => { lamp = false; dimWait = 14; }, mark: () => STEPS.indexOf(marked()), lamp: () => lamp, me: () => ({ air: P.air, fly: wing }), hands: v => SG.hand(v), mate: () => NET && NET.seen(), kind: () => { try { return NET ? NET.kind() : +(localStorage.getItem('the-stag-below-hero') || 0) === 1 ? 1 : 0; } catch (e) { return 0; } } }), buildMeshes(), regrid();
const SAYS = makeHeroTalk({ send: id => { if (NET) NET.scene(id); }, hurt: () => hurtK, busy: () => cinema(), dark: () => LEVEL === 7 || inside > .5, foes: () => CR ? [...CR.gobs, ...CR.far].filter(g => g.on && g.G.visible).map(g => g.G.position) : [], film: () => HALL ? HALL.now() : LEVEL === 7 && EYE7 ? EYE7.now() : null, coming: () => TOGETHER.waiting('hall') || TOGETHER.waiting('eye'), P, ev, snd, emit: id => emit(id), mate: () => NET && NET.seen(), name: h => HEROES[h === 'r' ? 1 : 0].name, kind: () => { try { return NET ? NET.kind() : +(localStorage.getItem('the-stag-below-hero') || 0) === 1 ? 1 : 0; } catch (e) { return 0; } } }); // hero-talk.js
const L5_ = typeof L5 === 'undefined' ? null : L5; // level 5, or nothing
const SG = makeSigns({ LX, P, cam, scene, snd, waterY, blocked, floorAt, lore, touch: marked, tale: () => TA, inside: () => inside, started: () => started, played: () => played, lamp: () => lamp, burnt, portal: () => portal, vigil: () => VG, calm: () => calm, stow: () => !!(L5_ && L5_.over && L5_.over.stow()), busy: () => !!(SIX && SIX.cine() || STAR4 && STAR4.cine() || L5_ && L5_.cine() || HALL && HALL.cine()), kind: () => { try { return NET ? NET.kind() : +(localStorage.getItem('the-stag-below-hero') || 0) === 1 ? 1 : 0; } catch (e) { return 0; } }, mate: () => NET && NET.seen(), me: () => ({ air: P.air, fly: wing }), clock: () => T });
// The small ones with the skulls (kids.js). They keep quiet while something else is to be heard or seen.
let calledAt = -99; if (typeof makeKids === 'function') { const { call } = snd; snd.call = (...a) => { const r = call(...a); if (r) calledAt = T; return r; };
  KIDS = makeKids({ P, cam, scene, snd, cell: cellAt, floorAt, mate: () => NET && NET.seen(), say: m => { if (NET && NET.mate()) NET.say(m); }, quiet: () => { const e = ESC ? ESC.state()[0] : '', near = (x, z, r) => Math.hypot(P.x - x, P.z - z) < r;
    return inside > .3 || underTemple(P.x, P.z, P.y) ? 'temple' : wing || P.y - groundH(P.x, P.z) > 4 ? 'high' : T - calledAt < 14 ? 'call' : /run|shut|scream|still/.test(e) || e === 'wait' && near(-1.6, -22.6, 30) ? 'three' : !TA.seen('final1') && near(14, 38, 12) ? 'well' : SG.D && SG.D.on && SG.D.age < 40 && near(SG.D.S.G.position.x, SG.D.S.G.position.z, 34) ? 'stag' : SAYS.talking() ? 'talk' : document.body.classList.contains('cine') || !$('page').hidden ? 'page' : ''; } }); }
// The hall behind the bars (hall.js), and the spiders (spiders.js).
if (typeof makeHall === 'function') HALL = makeHall({ answer: k => SAYS.moment(k, 0), talking: () => SAYS.talking(), items: () => items.size, need: NEED, all: SECRETS.length, portal: () => portal, renderer, P, cam, scene, snd, LX, puffMat, calm, ev, emit: id => emit(id), save: () => save(), black: k => { fade = k; }, busy: () => { if (wing) setDown(); return wing || P.air; }, pet: first => { CR.rest(80); const q = CR.pets; if (!q.met) return; if (first) { q.x = P.x + (P.x > HALL2.x ? -.95 : .95); q.z = HALL2.bars + .85; q.y = P.y; q.yaw = Math.PI; } else { CR.odd(6, false); snd.cry(.55, false); } } });
SPID = typeof SPIDERS === 'undefined' ? null : SPIDERS.make({ P, scene, snd, floorAt, blocked, waterY, level: LEVEL, loose: () => started && ev.has('hall'), over: () => !!portal });
// Fire licks round a sigil that is a door, so that you can tell it from the ones that are only marks.
const doorF = SEALS.flatMap(s => { const w = s.box.x1 - s.box.x0 > s.box.z1 - s.box.z0, r = 1.55; return Array.from({ length: 9 }, (_, i) => { const a = i * .698, f = new THREE.Sprite(flameM), h = Math.cos(a) * r, side = LIGHTS.find(l => l.seal === s.id); f.position.set(w ? s.x + h : lerp(s.x, side.x, .28), s.y + Math.sin(a) * r, w ? lerp(s.z, side.z, .28) : s.z + h); f.renderOrder = 7; scene.add(f); return { f, id: s.id, i }; }); });
const put = (u, a) => u.value.set(a[0], a[1], a[2]);
function update(dt) {
  T += dt; U.uTime.value = T;
  const held = SIX && SIX.cine() || L5_ && L5_.hold && L5_.hold() || STAR4 && STAR4.cine() || HALL && HALL.cine(); if (play) { if (!held) walk(dt); played += dt; PLACES.forEach((p, i) => { if (!found.has(i) && p.t(P)) { found.add(i); say(p.n); snd.found(); save(); if (CR) CR.found(p.n); } }); }
  systems(dt); if (CR) CR.step(dt, play && !held); ARM.step(dt, play && !held); if (VG) VG.step(dt, play); if (NET) NET.step(dt, T); if (STAR4) STAR4.step(dt, T, play); if (ESC) ESC.step(dt, T, play); if (typeof RING5 !== 'undefined' && RING5) RING5.step(dt, play); if (L5_) L5_.step(dt, T, play); TOGETHER.step(dt, play, held); if (SIX) SIX.step(dt, play); if (HALL) HALL.step(dt, T, play); if (SPID) SPID.step(dt, T, play && !held); if (KIDS) KIDS.step(dt, T, play && !held); hurtK = Math.max(0, hurtK - dt * 1.8); postU.hurt.value = hurtK;
  SAYS.step(dt, play);
  if (play) TIPS.step(dt, { held: held || document.body.classList.contains('cine') || !$('page').hidden || $('place').classList.contains('on'), places: found.size, portal: portal && !LV.noRing, two: NET && NET.mate(), fountain: (LV.fountains || []).length && !ARM.met, crystal: LEVEL === 5 && [...ev].some(k => /^w\d/.test(k)) });
  doorF.forEach(q => { q.f.visible = !burnt.has(q.id); const k = .78 + .3 * Math.sin(T * 9 + q.i * 2.3) * Math.sin(T * 5.3 + q.i); q.f.scale.set(k * .9, k * 1.7, 1); });
  fade = Math.max(0, fade - dt * .6); postU.dark.value = fade;
  const m = MOODS[mood], k = 1 - Math.exp(-dt * 1.6);
  for (const n of ['fog', 'top', 'amb', 'sun', 'shaft']) for (let i = 0; i < 3; i++) cur[n][i] += (m[n][i] - cur[n][i]) * k; cur.far += (m.far - cur.far) * k; cur.moon += (m.moon - cur.moon) * k; const owl = fx.owl > 0 ? 1 : 0; owlK += (owl - owlK) * k;
  const acid = CR ? CR.storm() * (1 - inside) : 0, sour = (a, b) => a.map((v, i) => lerp(v, b[i], acid * (wing ? .2 : .4)) * 1); put(U.uFogOut, sour(cur.fog, [.10, .15, .05])); put(U.uAmb, cur.amb.map(v => v * (1 + owlK * .9))); put(U.uSun, cur.sun); put(skyU.uTop, sour(cur.top, [.05, .09, .03])); { const a = LV.ambIn || [.17, .2, .19]; U.uAmbIn.value.set(...a.map(v => v * (1 + owlK * 1.8))); } skyU.uMoon.value = cur.moon; U.uFar.value = cur.far * (1 + owlK); SG.dim(dt, skyU); if (STAR4) STAR4.sky(skyU); if (L5_) L5_.sky(skyU); if (VG) VG.sky(dt);
  inside += (LV.inside(P) - inside) * Math.min(1, dt * 4);
  // camera
  if (started) {
    P.eye += (P.y - P.eye) * Math.min(1, dt * (P.air ? 40 : 11));
    const b = calm ? 0 : Math.sin(bob * 2.17) * .045; cam.position.set(P.x + Math.cos(P.yaw) * (calm ? 0 : Math.sin(bob * 1.08) * .03), P.eye + 1.62 + b, P.z - Math.sin(P.yaw) * (calm ? 0 : Math.sin(bob * 1.08) * .03)); cam.rotation.set(P.pitch, P.yaw, 0);
  } else { const a = calm ? 0 : Math.sin(T * .1) * .07; cam.position.set(...LV.cam.slice(0, 3)); cam.rotation.set(LV.cam[3], LV.cam[4] + a, 0); }
  if (STAR4 && started) STAR4.camera(dt); if (L5_ && started) L5_.camera(dt); if (SIX && started) SIX.camera(dt); if (HALL && started) HALL.camera(dt); sky.position.copy(cam.position);
  SG.step(dt, T, play);
  // lights: lantern, shaft, pool glow, candles
  const L = (i, x, y, z, r, c, g) => { U.uLP.value[i].set(x, y, z, r); U.uLC.value[i].set(c[0] * g, c[1] * g, c[2] * g); };
  const fl = .92 + .08 * Math.sin(T * 11) * Math.sin(T * 7.3);
  L(0, cam.position.x + Math.cos(P.yaw) * .3, cam.position.y - .35, cam.position.z - Math.sin(P.yaw) * .3, 14, LV.lampC || [1.05, .72, .36], lamp && started ? 1.15 * fl : 0);
  for (const q of LX) { q.d = Math.hypot(q.x - cam.position.x, q.y - cam.position.y, q.z - cam.position.z) - q.r - (q.near || (q.live ? 12 : 0)); if (q.seal !== undefined && burnt.has(q.seal)) q.d = 999; } LX.sort((a, b) => a.d - b.d);
  const near = STAR4 ? STAR4.lights(LX) : LX; for (let i = 1; i < NL; i++) { const q = near[i - 1]; L(i, q.x, q.y, q.z, q.r, q.live ? cur.shaft : q.c, q.live ? q.g : q.g * fl); }
  shaft.material.uniforms.c.value.set(...cur.shaft); rays.forEach(c => c.set(...cur.shaft).multiplyScalar(mood === 2 ? .3 : .55));
  mistM.color.setRGB(...cur.fog.map(v => v * 1.15)); mistM.opacity = .2 * (1 - inside); mist.forEach(s => { s.position.x = s.userData.x + Math.sin(T * .06 + s.userData.a) * 5; });
  flames.forEach((s, i) => { const f = .3 + .06 * Math.sin(T * 13 + i * 2) * Math.sin(T * 8.1 + i); s.scale.set(f * .8 * s.userData.k, f * 1.3 * s.userData.k, 1); });
  // leaves outside, dust inside, fireflies at night
  const night = mood === 2 && inside < .5; moteM.color.setRGB(...(inside > .5 ? cur.shaft.map(v => v * .7) : night ? [.75, .85, .3] : [.52, .42, .22])); moteM.opacity = night ? .85 : inside > .5 ? .3 : .75;
  const wrap = (v, c) => ((v - c + 16) % 32 + 32) % 32 - 16 + c;
  motes.p.forEach((q, i) => { const j = i * 3; if (inside > .5) { if (i > 110) { motes.a[j + 1] = -99; return; } motes.a[j] = LV.motes[0] + Math.sin(q[3] * 9 + T * .05) * 3.2 * ((i % 10) / 10); motes.a[j + 1] = -2 + ((q[1] * 1.4 + T * .06) % 12); motes.a[j + 2] = LV.motes[1] + Math.cos(q[3] * 9 + T * .05) * 3.2 * ((i % 10) / 10); return; }
    if (i > 90) { motes.a[j + 1] = -99; return; } const x = wrap(q[0] + Math.sin(T * .5 + q[3]) * 1.4 + T * .3, cam.position.x), z = wrap(q[2] + Math.cos(T * .4 + q[3]) * 1.2, cam.position.z), g = groundH(x, z), low = underTemple(x, z, P.y);
    motes.a[j] = x; motes.a[j + 2] = z; motes.a[j + 1] = night ? (Math.sin(T * 1.3 + q[3] * 5) > .2 ? g + .5 + q[1] * .25 + Math.sin(T + q[3]) * .3 : -99) : g + 9 - ((T * .7 + q[1] + q[3]) % 9); if (low) motes.a[j + 1] = -99; });
  motes.g.attributes.position.needsUpdate = true;
  // crows
  if (started && crows[0].t < 0 && crows.some(c => Math.hypot(c.h[0] - P.x, c.h[2] - P.z) < 8)) { crows.forEach(c => { c.t = 0; }); snd.flap(); }
  for (const c of crows) { const a = c.m.geometry.attributes.position; if (c.t >= 0) c.t += dt; const t = c.t - c.d;
    if (t < 0) { c.m.position.set(...c.h); c.m.rotation.y = c.a + Math.floor(T * .4 + c.a) * .7; c.m.rotation.x = Math.sin(T * 3 + c.a * 4) > .6 ? .35 : 0; for (const [i, s] of [[4, -1], [8, 1]]) { a.setX(i, s * .1); a.setY(i, -.04); } }
    else { c.m.visible = t < 14; const y = c.a * .3; c.m.position.set(c.h[0] + Math.sin(y) * t * 5, c.h[1] + t * 3.2, c.h[2] - 1 - Math.cos(y) * t * 3); c.m.rotation.set(-.3, Math.PI - y, 0); const w = Math.sin(t * 17 + c.a) * .5; for (const [i, s] of [[4, -1], [8, 1]]) { a.setX(i, s * .62); a.setY(i, .06 + w); } } a.needsUpdate = true; }
  snd.tick(dt);
}
let MENU = null; try { if (typeof makeMenuScene === 'function') MENU = makeMenuScene({ renderer, calm }); } catch (e) { console.warn('menu picture', e); } // the picture behind the menu (menu-scene.js), until the player walks in, also when a saved game waits
function draw() { if (MENU && play) { MENU.drop(); MENU = null; } if (MENU) { MENU.draw(rt, cam.aspect); renderer.render(postS, postC); return; } SG.shadows(renderer); if (STAR4 && started) STAR4.reflect(renderer); if (L5_ && started) L5_.reflect(renderer); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.render(postS, postC); }
const pace = ms => { if (U.uRetro.value > .5 || fine < .45) return; frameN++; spent += ms; if (ms > 42) slowN++; if (frameN < 90 && (spent < 5000 || frameN < 10)) return; if (slowN > frameN * .7) { if (U.uShine.value) U.uShine.value = 0; else { fine *= .8; size(); } } frameN = slowN = spent = 0; }; // most pictures slower than 24 a second for some seconds: first without the relief, then one step less fine each time
function frame(t) { if (window.GAME.hold) return; requestAnimationFrame(frame); const gone = t - last, dt = Math.min(.05, gone / 1000 || 0); last = t; if (riding === 2) return; if (gone < 1500) pace(gone); if (play || !started || riding) update(dt); if (MENU && !play) { if (started) postU.dark.value = fade = Math.max(0, fade - dt * .6); MENU.step(dt); } draw(); if (play) dim(dt); }

/* ---------- start ---------- */
window.GAME = { fine: FINE, menu: () => MENU, signs: () => SG, tale: () => TA, star: () => STAR4, esc: () => ESC, six: () => SIX, life: () => L5_, hall: () => HALL, spiders: () => SPID, kids: () => KIDS, ends: () => aim && aim.u, scene, ev, net: () => NET, rite: () => RITE, LV, lore, MAGIC, openRite, travel, arms: () => ARM, tips: () => TIPS, says: () => SAYS, vigil: () => VG, creatures: () => CR, seekC, GOALS, seek: () => ({ wisp: WISP.info(), prints: LARK.info(), mesh: PRINTS.m }), road: () => ROAD, openRoad, wing: v => { if (v !== undefined) wing = v; return wing; }, rise, setDown, need: NEED, hides, snd, state, stroll, getAim: () => aim, toPath, pickPortal, items, inv, fx, burnt, cast, take, openPortal, nav, navAt, setMap, openBag, closeBag, burn, picks, regrid, portal: () => portal, PLACES, P, cam, update, draw, dim, blocked, floorAt, walk, keys, found, renderer, setMood: i => { setMood(i, true); Object.assign(cur, JSON.parse(JSON.stringify((({ fog, top, amb, sun, shaft, far, moon }) => ({ fog, top, amb, sun, shaft, far, moon }))(MOODS[i])))); }, lamp: v => { lamp = v; }, begin, hold: false };
window.GAME.film = { fresh: () => LEVEL === 1 && !started && !found.size && played < 1, lock, say, go: () => requestAnimationFrame(frame), clear: () => { fade = 0; postU.dark.value = 0; }, leave: () => { save(); wiped = true; } }; // for film.js, the opening film
// Two players (net.js): what the other one can do to this world, and what they need to know of it.
// Puts the player beside a spot, if there is room.
function goTo(x, y, z, hush) { for (const [a, b] of [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2], [0, 0]]) { const f = floorAt(x + a, z + b, y + .3); if (f > -60 && Math.abs(f - y) < 1.2 && !blocked(x + a, z + b, f, 1)) { P.x = x + a; P.z = z + b; P.y = P.eye = f; P.vy = 0; P.air = false; P.yaw = Math.atan2(a, b); if (!hush) fade = .8; return true; } } if (!hush) toast('There is no room to stand there. Try again in a moment.'); return false; }
function duo(fresh) {
  NET = makeNet({ P, cam, scene, snd, LX, toast, level: LEVEL, slot: SLOT, fresh, begin, sets: { loc: found, items, burnt, ev }, playing: () => play, begun: () => started, portal: () => portal && { x: portal.x, y: portal.y, z: portal.z }, gift: () => lore.gifts[LEVEL] ? lore.gifts[LEVEL].item : '',
    learn(k, i, who) {
      if (k === 'loc') { if (!PLACES[i]) return; found.add(i); if (who) { toast(`${who} reached ${PLACES[i].n}.`); snd.fade(); } if (CR) CR.found(PLACES[i].n); }
      else if (k === 'items') { if (!SEC[i]) return; items.add(i); if (who) { toast(`${who} found: ${SEC[i][1]}`, SEC[i][2]); snd.secret(); } }
      else if (k === 'burnt') { if (!SEALS.some(s => s.id === i)) return; burn(i); if (who) { snd.burn(); toast(`${who} burned a seal away.`); } if (CR) CR.opened(i); }
      else happen(i, !who, who); showFound(); save(); },
    setPortal(p, force) { if (portal) { if (force && Math.hypot(p.x - portal.x, p.z - portal.z) > 1) { portal = p; save(); location.reload(); } return; } started = true; openPortal(p); },
    pose: () => ({ x: P.x, y: P.y, z: P.z, yaw: P.yaw, pitch: P.pitch, play, fly: wing, air: P.air, lamp, touch: marked(), begun: started, done, share: CR && CR.share() }),
    shot: (a, b) => { ARM.show(a, b); if (Math.hypot(P.x - a[0], P.z - a[2]) < 25) snd.bolt(); }, hit: i => { if (CR && CR.gobs[i]) CR.hurt(CR.gobs[i]); }, rain: () => CR && CR.startStorm(), wake: () => VG && VG.wake(), mateStep: (dt, m) => CR && CR.mate(dt, m), reveal: revealMate,
    lit: g => g.traverse(o => { o.frustumCulled = false; }), myHero() { if (STAR4) STAR4.dress(); }, go(code) { save(); if (!SLOT) try { const b = KEY + 'with-' + code + '-bag'; if (!localStorage.getItem(b)) localStorage.setItem(b, JSON.stringify({ lore: { known: lore.known, gifts: {} }, inv, arm: ARM.met ? ARM.n : undefined, tale: TA.state() })); } catch (e) {} wiped = true; location.reload(); }, home() { save(); wiped = true; window.name = ''; location.reload(); },
    extra: m => { if (KIDS) KIDS.hear(m); }, goTo, film: id => { if (/^cry[0-3]$/.test(id)) SAYS.cry(+id[3], true); else TOGETHER.join(id); },
    changed() { if (NET && NET.both() && RITE) { RITE.leave(); RITE = null; } else if (RITE && !$('rite').hidden) RITE.draw(); if (NET) NET.paint(); }, leaveOn() { unspell(); travel(LEVEL + 1); } });
  // portraits for the two heroes
  document.querySelectorAll('#heroes canvas' + (LEVEL === 1 ? ',#who canvas' : '')).forEach((c, n) => { const i = n % 2, q = heroPicture(renderer, i, c.width, c.height), keep = {}; for (const u of ['uAmb', 'uSun', 'uFogOut', 'uAmbIn']) keep[u] = U[u].value.clone(); const far = U.uFar.value, lp = U.uLP.value[0].clone(), lc = U.uLC.value[0].clone(); U.uAmb.value.set(.42, .46, .5); U.uSun.value.set(.34, .3, .24); U.uFar.value = 60; U.uLP.value[0].set(1.5, 2.2, 2.6, 9); U.uLC.value[0].set(.4, .3, .18);
    renderer.setRenderTarget(q.rt); renderer.clear(); renderer.render(q.sc, q.cam); const px = new Uint8Array(q.W * q.H * 4); renderer.readRenderTargetPixels(q.rt, 0, 0, q.W, q.H, px); renderer.setRenderTarget(null); q.rt.dispose(); c.width = q.W; c.height = q.H; const g = c.getContext('2d'), im = g.createImageData(q.W, q.H); for (let y = 0; y < q.H; y++) for (let x = 0; x < q.W; x++) { const a = (y * q.W + x) * 4, b = ((q.H - 1 - y) * q.W + x) * 4; for (let k = 0; k < 3; k++) im.data[a + k] = 255 * Math.pow(px[b + k] / 255, .9); im.data[a + 3] = 255; } g.putImageData(im, 0, 0);
    for (const u in keep) U[u].value.copy(keep[u]); U.uFar.value = far; U.uLP.value[0].copy(lp); U.uLC.value[0].copy(lc); });
}
function boot(d) {
  regrid(); P.y = P.eye = LV.startY ?? groundH(P.x, P.z); setMood(LV.mood); lamp = false; $('title').textContent = LV.name; $('intro').textContent = LV.intro; document.querySelectorAll('#moods button').forEach((b, i) => { b.textContent = MOODS[i].name; });
  let s = null, bag = null; try { s = JSON.parse(localStorage.getItem(SAVE)); bag = JSON.parse(localStorage.getItem(KEY + SLOT + 'bag') || localStorage.getItem(KEY + 'bag')); } catch (e) {} if (!bag && !SLOT && /^stag:/.test(window.name)) try { bag = JSON.parse(JSON.parse(window.name.slice(5)).bag); } catch (e) {}
  if (bag) { takeLore(bag.lore); if (bag.arm !== undefined && !(s && s.v === 1)) { ARM.met = true; ARM.n = +bag.arm || 0; } if (!(s && s.v === 1)) for (const k in inv) inv[k] = +(bag.inv[k] || 0); }
  const fresh = !(s && s.v === 1); if (d && d.p && (d.level || 1) === LEVEL && !(s && (s.at || 0) > (d.at || 0))) s = { loc: [], items: [], inv: {}, burnt: [], played: 0, ...d, v: 1 }; // the page was updated while open
  TA = makeTale({ kept: () => SAYS.small('keep', 2), answer: (k, t) => SAYS.moment(k, t), cry: i => SAYS.cry(i), P, scene, snd, puffMat, toast, tip, say, emit, key: KEY + SLOT, bag: bag && bag.tale, gifts: { ...(s && s.lore && s.lore.gifts), ...lore.gifts }, sight: () => fx.sight > 0, quiet: () => L5_ ? P.y < -6 && !portal && !L5_.cine() && !L5_.organ() : inside < .2 && !portal && (!CR || CR.storm() < .05 && !CR.targets().some(q => q.on)) && !(VG && (VG.gaze() || Math.hypot(P.x - LV.vigil.bars[0], P.z - LV.vigil.bars[1]) < 45)) && !(STAR4 && STAR4.cine()) && !(ESC && /run|shut|scream|still/.test(ESC.state()[0])), pet: () => CR && CR.calm(), odd: t => setTimeout(() => CR.odd(5.5, inside > .5), t * 1000), portal: () => portal });
  if (s && s.v === 1) load(s); else { unhint(); showFound(); }
  if (played > 300 || LEVEL > 1 && (Object.keys(lore.gifts).length || ARM.met)) TIPS.old();
  size(); drawBase(); duo(fresh); $('go').disabled = false; $('go').textContent = started ? 'Keep walking' : LV.enter || 'Enter the forest'; if (started) update(.001); requestAnimationFrame(frame);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => started && !wiped ? state() : {});
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
