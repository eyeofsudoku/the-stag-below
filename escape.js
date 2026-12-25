// escape.js: the first scare. Three robed figures stand in the temple court, busy with something on the floor: one kneels and wipes, one searches the ground, one talks. You come near, one of them turns, and they run for the side door and slam it.
// It happens once in every game. The door stays shut afterwards, and nothing you could need lies behind it. The place of the door is DOOR in world.js.
TEX.plank = makeTex(64, 64, (x, y) => { const p = x >> 4, e = x & 15, g = tn(x * 2, y / 5, 4, 811 + p) * .6 + tn(x * 4, y / 2, 8, 815) * .4, d = e === 0 || e === 15 ? .3 : 1, nail = (y % 32 === 6 || y % 32 === 25) && (e === 5 || e === 10) ? .35 : 1; return scl([112, 88, 66], (.5 + g * .75) * d * nail * (.86 + hash(p, 3, 816) * .28)); });
if (!MAT.plank) MAT.plank = mat(TEX.plank, { double: 1 });

/* ---------- the black stuff on the floor ---------- */
// uv: across and along. kind: 0 a long smear, 1 a drop or puddle, 2 a hand, 3 fingers dragged.
const gooMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: { ...U },
  vertexShader: `attribute vec3 q; uniform float uFar; varying vec3 vW,vN,vQ; varying vec2 vU; varying float vF; void main(){ vW=(modelMatrix*vec4(position,1.)).xyz; vN=normalize(mat3(modelMatrix)*normal); vQ=q; vU=uv; vec4 v=viewMatrix*vec4(vW,1.); vF=clamp((length(v.xyz)-3.)/(uFar-3.),0.,1.); vF=1.-pow(1.-vF,1.7); gl_Position=projectionMatrix*v; }`,
  fragmentShader: `uniform vec3 uFogOut,uAmb,uSun,uDir; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}]; varying vec3 vW,vN,vQ; varying vec2 vU; varying float vF;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }
float cap(vec2 p,vec2 a,vec2 b,float r){ vec2 d=b-a; float t=clamp(dot(p-a,d)/dot(d,d),0.,1.); return length(p-a-d*t)-r; }
float smin(float a,float b,float k){ float x=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,x)-k*x*(1.-x); }
float thick(vec2 u){ float s=vQ.y;
  if(vQ.x<.5){ float w=n(vec2(u.y*.7,s))-.5, x=u.x+w*.5; float a=abs(x),e=.34+.42*n(vec2(s+x,u.y*.9))+.22*n(vec2(x*3.+s,u.y*3.1)); float body=smoothstep(e+.14,e-.22,a);
    float fine=n(vec2(x*17.+s+w*3.,u.y*.55)),comb=n(vec2(x*7.+s,u.y*.28+4.)),patchy=n(vec2(x*1.7+7.,u.y*1.15+s)),blot=n(vec2(x*4.+2.,u.y*4.+s));
    float k=comb*.40+fine*.26+patchy*.44+blot*.16+vQ.z*.5-a*.30; return body*smoothstep(.34,.72,k)*(.45+.55*patchy+.25*fine); }
  if(vQ.x<1.5){ float r=length(u),a=atan(u.y,u.x); float e=.66+.24*n(vec2(a*1.6+s*9.,s))+.1*sin(a*3.+s*6.); return smoothstep(e,e-.34,r); }
  if(vQ.x<2.5){ float d=length((u-vec2(0.,-.42))*vec2(1.,.92))-.30; for(int i=0;i<4;i++){ float k=float(i)-1.5; d=smin(d,cap(u,vec2(k*.17,-.22),vec2(k*.27,.62-abs(k-.2)*.13),.074),.07); } d=smin(d,cap(u,vec2(.2,-.45),vec2(.66,-.08),.085),.08); d+=(n(u*7.+s)-.5)*.10; return smoothstep(.03,-.09,d)*(.6+.4*n(u*5.+s)); }
  float m=0.; for(int i=0;i<4;i++){ float k=float(i)-1.5,l=n(vec2(float(i)*3.1,s))*.35; float x=u.x-k*.42-.10*(n(vec2(u.y*2.,s+float(i)))-.5); m=max(m,smoothstep(.17,.05,abs(x))*smoothstep(-1.,-.75,u.y)*smoothstep(1.-l,.3-l,u.y)*(.5+.5*n(vec2(x*20.,u.y*3.+s)))); } return m; }
void main(){ float t=thick(vU); if(t<.04) discard;
  vec3 N=normalize(vN); vec2 g=vec2(dFdx(t),dFdy(t)); vec3 dx=dFdx(vW),dy=dFdy(vW); float det=max(1e-5,dot(cross(dx,dy),cross(dx,dy))); vec3 cr=cross(dx,dy); vec3 grad=(cross(dy,cr)*g.x+cross(cr,dx)*g.y)/det; grad*=min(1.,9./max(length(grad),.001)); vec3 R1=vec3(n(vW.xz*6.)-.5+(n(vW.xz*23.)-.5)*.5,0.,n(vW.zx*6.+9.)-.5+(n(vW.zx*23.+4.)-.5)*.5)*.42; N=normalize(N-grad*.055+R1);
  vec3 V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=normalize(N-2.*dot(N,V)*V); float fr=pow(1.-max(dot(N,V),0.),4.); vec3 L=normalize(uDir+V); vec3 c=vec3(.006,.006,.008)+uFogOut*(.03+.75*fr)+uAmb*.55*smoothstep(.80,.99,N.y*.5+.5*dot(N,normalize(V+vec3(.1,1.,-.4))))*smoothstep(.25,.8,n(vW.xz*3.)) *.35+uSun*pow(max(dot(N,L),0.),60.)*1.6;
  for(int i=0;i<${NL};i++){ vec3 d=uLP[i].xyz-vW; float r=length(d),a=max(0.,1.-r/uLP[i].w); d/=max(r,.01); vec3 H=normalize(d+V); float s=max(dot(N,H),0.); c+=uLC[i]*a*(pow(s,110.)*2.4+pow(s,18.)*.2); }
  gl_FragColor=vec4(mix(c,uFogOut,vF),smoothstep(.04,.26,t)*.97); }` });
function makeGoo() {
  const p = [], nn = [], u = [], q = [], put = (P, N, UV, Q) => { p.push(...P); nn.push(...N); u.push(...UV); q.push(...Q); }, Y = (x, z) => { if (z < -37.9) return DOOR.y; let y = groundH(x, z); for (const b of boxes) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 > y && b.y1 < 3.2) y = b.y1; return y; };
  const four = (P, N, Q, UV = [[-1, -1], [1, -1], [1, 1], [-1, 1]]) => { for (const i of [0, 1, 2, 0, 2, 3]) put(P[i], N, UV[i], Q); };
  // the drag: from the path outside, through the arch and the court, up the steps and under the door
  const RAIL = [[pathX(5), 5], [pathX(1), 1], [pathX(-3) + .3, -3], [.5, -7], [.1, -11], [-.5, -15], [-1.7, -19], [-1.6, -22.6], [-3.4, -26], [-6, -29.4], [-8.2, -32], [DOOR.x, -35], [DOOR.x + .05, -38], [DOOR.x, -41]], EDGE = [-31.6, -32.2, -32.8];
  const at = t => { const i = Math.min(RAIL.length - 2, Math.floor(t)), f = t - i, g = k => RAIL[clamp(k, 0, RAIL.length - 1)], c = j => { const [a, b, d, e] = [g(i - 1)[j], g(i)[j], g(i + 1)[j], g(i + 2)[j]]; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }; return [c(0), c(1)]; };
  const strip = (off, w, t0, t1, seed, wet) => { const M = 6; let L = []; for (let t = t0; t <= t1 + 1e-6; t += .035) L.push(at(Math.min(t, t1)));
    let s = 0, prev = null; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 1e-5) continue; const d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], ww = w * (.8 + .35 * Math.sin(s * .5 + seed)), o = off + .22 * Math.sin(s * .33 + seed * 2);
      const row = (c, e, dy) => Array.from({ length: M + 1 }, (_, k) => { const v = (k / M * 2 - 1), x = c[0] - d[1] * (v * ww + o), z = c[1] + d[0] * (v * ww + o); return { x, z, y: Y(x, z) + .022, v, s: s + e }; }); prev = prev || row(a, 0); const next = row(b, len);
      for (let k = 0; k < M; k++) { const c = [prev[k], prev[k + 1], next[k + 1], next[k]], ed = EDGE.find(e => c[0].z > e && c[2].z <= e || c[1].z > e && c[3].z <= e), V = r => [[r.x, r.y, r.z], [r.v, r.s]], add = (Q, N) => { const P = Q.map(V); for (const i of [0, 1, 2, 0, 2, 3]) put(P[i][0], N, P[i][1], [0, seed, wet]); };
        if (ed === undefined) { add(c, [0, 1, 0]); continue; } const cut = (m, n) => { const f = clamp((m.z - ed) / (m.z - n.z || 1)), k = (g, y, z) => ({ x: lerp(m.x, n.x, f), z, y, v: m.v, s: lerp(m.s, n.s, f) + g }), lo = Math.min(m.y, n.y), hi = Math.max(m.y, n.y); return [k(0, lo, ed + .02), k(.3, hi, ed + .02)]; }, [l, h] = cut(c[0], c[3]), [l2, h2] = cut(c[1], c[2]); // up the front of a step
        add([c[0], c[1], l2, l], [0, 1, 0]); add([l, l2, h2, h], [0, 0, 1]); add([h, h2, c[2], c[3]], [0, 1, 0]); }
      prev = next; s += len; } };
  const E = RAIL.length - 1; strip(0, .62, 1.6, E, 1.7, .1); strip(.42, .24, .3, E, 5.2, .05); strip(-.5, .2, 3.4, E, 8.9, .25); strip(.05, .8, 6.5, E, 12.4, -.02);
  const blob = (x, z, r, sd, st = 1, a = 0) => { const y = Y(x, z) + .026, c = Math.cos(a) * r, s = Math.sin(a) * r; if ([[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([i, j]) => Math.abs(Y(x + i * r, z + j * r) + .026 - y) > .12)) return; four([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const X = x + i * c - j * s * st, Z = z + i * s + j * c * st; return [X, Y(X, Z) + .026, Z]; }), [0, 1, 0], [1, sd, 0]); };
  for (let i = 0; i < 86; i++) { const [x, z] = at(hash(i, 1, 821) ** .8 * (E - 1.2)), a = hash(i, 2, 821) * 6.28, d = .45 + hash(i, 3, 821) * 1.1; blob(x + Math.cos(a) * d, z + Math.sin(a) * d, .03 + hash(i, 4, 821) ** 3 * .2, i * .37, 1 + hash(i, 5, 821) * .6, a); }
  blob(-1.5, -22.5, 1.05, 3.1); blob(-2.2, -21.8, .6, 5.3); blob(-.8, -23.2, .5, 7.7); blob(.1, -10.8, .55, 2.2);
  // hands: one that held on to the arch, some on the floor, fingers dragged along
  const stamp = (kind, c, right, up, r, sd, L = 1) => { const N = unit(cross(right, up)); four([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [0, 1, 2].map(k => c[k] + right[k] * i * r + up[k] * j * r * L + N[k] * .012)), N, [kind, sd, 0]); };
  stamp(2, [-2.13, 3.55, -9.78], [.97, .24, 0], [-.24, .97, 0], .14, 1.3); stamp(3, [-2.2, 3.12, -9.78], [.99, .1, 0], [-.1, .99, 0], .13, 4.1, 2.1);
  for (const [t, off, a, k] of [[5.3, .95, .5, 2], [8.3, -1.0, -.3, 2], [8.75, -.92, -.1, 3], [10.55, .75, .2, 3]]) { const [x, z] = at(t), [x2, z2] = at(t + .1), d = Math.atan2(x2 - x, z2 - z), b = d + a + (k === 3 ? Math.PI : Math.PI), f = [Math.sin(b), 0, Math.cos(b)], r = [f[2], 0, -f[0]], X = x + Math.cos(d) * off, Z = z - Math.sin(d) * off; stamp(k, [X, Y(X, Z) + .02, Z], [-r[0], 0, -r[2]], f, k === 2 ? .15 : .2, t, k === 3 ? 2.6 : 1); }
  const g = new THREE.BufferGeometry(), A = (k, a, c) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, c)); A('position', p, 3); A('normal', nn, 3); A('uv', u, 2); A('q', q, 3); return { g, four, stamp };
}

// stain.mp3: what the three say to each other in Latin. Who speaks (0 talks, 1 wipes, 2 searches the ground), where the line begins, how long the words are, how long with their echo, the rest before the next one.
const STAIN = [[0, .2, 1.96, 3.2, .8], [1, 3.67, 2.94, 4.05, .7], [2, 8, 1.58, 2.8, 1], [0, 11.07, 3.32, 4.48, .8], [1, 15.82, 1.32, 2.4, .55], [2, 18.49, 1.66, 2.68, 2.6], [0, 21.44, 1.71, 2.13, 0]];
function makeEscape(C) {
  const { P, cam, scene, snd } = C, { x: X, w: W, y: DY, h: DH } = DOOR, FRONT = -38, POOL = [-1.6, -22.6], RED = [1.5, .36, .12];
  const goo = gooMat(), G = makeGoo(), floor = new THREE.Mesh(G.g, goo); floor.renderOrder = 1; scene.add(floor);

  /* the door: two leaves that open inwards */
  const leaves = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(X + s * W, DY, FRONT - .55); const w = W - .012, q = {}, B = m => q[m] || (q[m] = new Batch()), o = { sky: .3, k: 1.05 }, iron = { sky: .3, tint: [.13, .125, .13] };
    const slab = (b, x0, y0, z0, x1, y1, z1, o, f) => { const R = (a, c) => f ? [[0, 0], [a / 1.15, 0], [a / 1.15, c / 1.6], [0, c / 1.6]] : [[0, 0], [1, 0], [1, 1], [0, 1]], x = x1 - x0, y = y1 - y0, z = z1 - z0; quad(b, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], R(x, y), o); quad(b, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], R(x, y), o); quad(b, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], R(z, y), o); quad(b, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], R(z, y), o); quad(b, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], R(x, z), o); };
    const a = s < 0 ? 0 : -w, b = s < 0 ? w : 0; slab(B('plank'), a, .035, -.07, b, DH - .02, .07, { ...o, tint: [.62, .58, .55] }, 1); for (const y of [.42, 1.62, 2.72]) { slab(B('skin'), a, y, -.085, b, y + .13, .085, iron); for (let i = 0; i < 5; i++) { const n = a + (i + .5) / 5 * w; slab(B('skin'), n - .022, y + .04, .08, n + .022, y + .09, .105, { sky: .3, tint: [.2, .19, .19] }); } }
    { const c = s < 0 ? w - .2 : -w + .2; for (let i = 0; i < 10; i++) { const p = i => { const t = i * .628; return [c + Math.cos(t) * .1, 1.32 + Math.sin(t) * .1, .115]; }; beam(B('skin'), p(i), p(i + 1), .014, .014, 5, iron); } }
    for (const m in q) g.add(new THREE.Mesh(q[m].geo(), MAT[m])); scene.add(g); return { g, s, w }; });
  { // black hands on the planks, sliding down
    const p = [], n = [], u = [], q = []; const put = (kind, x, y, r, a, sd, L) => { const c = Math.cos(a), s = Math.sin(a), P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + (i * c - j * s * L) * r, y + (i * s + j * c * L) * r, .092]), UV = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...P[i]); n.push(0, 0, 1); u.push(...UV[i]); q.push(kind, sd, 0); } };
    put(2, .72, 1.98, .15, .25, 2.7, 1); put(3, .70, 1.45, .14, .06, 6.6, 2.8); put(2, .36, 1.2, .14, -.3, 9.1, 1); const g = new THREE.BufferGeometry(), A = (k, a, c) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, c)); A('position', p, 3); A('normal', n, 3); A('uv', u, 2); A('q', q, 3); const m = new THREE.Mesh(g, goo); m.renderOrder = 1; leaves[0].g.add(m); }
  const glow = { x: X, y: DY + 1.4, z: -42.6, r: 11, c: RED, g: 0 }; C.LX.push(glow);
  const slit = new THREE.Mesh(new THREE.PlaneGeometry(W * 2 - .06, .05), new THREE.MeshBasicMaterial({ color: 0xff5a1e, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); slit.position.set(X, DY + .03, FRONT - .47); scene.add(slit); // light under the closed door
  const seam = new THREE.Mesh(new THREE.PlaneGeometry(.018, DH - .1), slit.material); seam.position.set(X, DY + DH / 2, FRONT - .47); scene.add(seam);
  const dust = Array.from({ length: 9 }, (_, i) => { const s = new THREE.Sprite(C.puffMat(0xb9b2a2, 0, 0)); s.visible = false; scene.add(s); return { s, a: hash(i, 1, 831) * 2 - 1, b: hash(i, 2, 831) }; });

  /* the lantern they leave behind */
  { const g = new THREE.Group(), q = {}, B = m => q[m] || (q[m] = new Batch()), t = { sky: .8, tint: [.24, .19, .13] }; beam(B('skin'), [0, 0, 0], [0, .05, 0], .12, .11, 6, t); beam(B('glow'), [0, .07, 0], [0, .24, 0], .05, .06, 6, { tint: [1.5, .85, .34] }); beam(B('skin'), [0, .27, 0], [0, .36, 0], .13, .03, 6, t); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4; beam(B('skin'), [Math.cos(a) * .1, .04, Math.sin(a) * .1], [Math.cos(a) * .1, .28, Math.sin(a) * .1], .009, .009, 4, t); } for (const m in q) g.add(new THREE.Mesh(q[m].geo(), MAT[m])); g.position.set(-2.75, groundH(-2.75, -23.5) + .02, -23.5); g.rotation.y = .5; scene.add(g); C.LX.push({ x: -2.75, y: 2.75, z: -23.5, r: 9.5, c: [1.25, .66, .26], g: 1.05 }); }

  /* the three */
  const WAY = [[-3.2, -26], [-5.4, -29.2], [-7.6, -32.2], [X, -34.8], [X, -39], [X, -43.4]], N = 3;
  const who = [[-1.15, -23.85, .55, 1.02, 'talk', .25], [-2.35, -22.55, 1.0, .97, 'wipe', 0], [-.45, -22.0, .8, 1.06, 'search', -.5]].map(([x, z, late, tall, does, off], i) => { const S = WITCH.make(i === 2 ? 'cantor' : 'singer', { scale: tall }); S.face(0); S.o.head.rotation.order = 'YXZ'; S.tone.value.set(1.25, .66, .28); S.lamp.visible = false; scene.add(S.G);
    const side = (i - 1) * .5, pts = [[x, z], ...WAY.map(([a, b], k) => [a + (k < 3 ? side : side * .5) * (k > 4 ? 2.4 : 1), b + (k < 2 ? side * .5 : k === 5 ? side : 0)])], len = [0]; for (let k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    return { S, i, x, z, late, tall, does, up: 0, pts, len, home: Math.atan2(POOL[0] - x, POOL[1] - z) + off, hip: S.o.hip.position.y, d: 0, v: 0, ph: i * .37, yaw: 0, hy: 0, k: 0, foot: 0, in: false }; });
  const along = (f, d) => { let i = 0; while (i < f.len.length - 2 && d > f.len[i + 1]) i++; const t = clamp((d - f.len[i]) / (f.len[i + 1] - f.len[i])), a = f.pts[i], b = f.pts[i + 1]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; };
  const stepY = z => z > -31.35 ? 2 : z < -32.95 ? 3 : 2 + smooth((-31.35 - z) / 1.6); // up the steps in one go
  const show = v => who.forEach(f => { f.S.G.visible = v; });

  // away: shut, waiting until you are far enough off to be set up. wait: they stand there. run, shut, scream, still, over.
  let st = null, t = 0, open = 0, swing = 0, shake = 0, voice = null, bang = [], knocks = 0, light = 0, watched = 0, wiped = 0, hold = 0, startled = false; const dd = () => Math.hypot(P.x - X, P.z - FRONT, (P.y - DY) * .7);
  const ear = (x, z) => { const a = x - P.x, b = z - P.z, d = Math.hypot(a, b) || 1; return { pan: (a * Math.cos(P.yaw) - b * Math.sin(P.yaw)) / d * .75 * Math.min(1, d / 3), d }; };
  const loud = (d, near, far) => clamp(1 - (d - near) / (far - near)) ** 1.6;
  const go = (s) => { st = s; t = 0; };
  // Their talk: line after line, each from where the speaker is, thinner with distance. The last line of the file is for the moment they notice you.
  const talk = (() => {
    const box = document.getElementById('choir'), WORDS = TALE.stain; let buf = null, asked = false, next = 0, rest = .5, cur = null, shown = false;
    const words = w => { if (!w && !shown) return; shown = !!w; if (w) SUBS.show(box, w); else SUBS.hide(box); };
    function load() { const c = !asked && snd.ctx(); if (!c) return; asked = true; fetch('stain.mp3' + FRESH).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(a => c.A.decodeAudioData(a)).then(b => { buf = b; }).catch(e => console.warn('No recorded talk', e)); }
    function place() { const p = who[cur.f].S.G.position, e = ear(p.x, p.z), t = cur.A.currentTime; cur.g.gain.setTargetAtTime(cur.k * loud(e.d, 3, 34), t, .06); cur.lp.frequency.setTargetAtTime(lerp(1500, 9000, clamp(1 - (e.d - 5) / 22)), t, .1); if (cur.p.pan) cur.p.pan.setTargetAtTime(e.pan, t, .06); return e.d; }
    function quiet() { if (!cur) return; const t = cur.A.currentTime; cur.g.gain.cancelScheduledValues(t); cur.g.gain.setTargetAtTime(0, t, .03); cur.s.stop(t + .25); cur = null; words(null); }
    function line(i, k) {
      const c = buf && snd.ctx(); if (!c) return false; quiet(); snd.hushTune(9); const { A } = c, [f, a, sec, len] = STAIN[i], s = A.createBufferSource(), lp = A.createBiquadFilter(), g = A.createGain(), p = A.createStereoPanner ? A.createStereoPanner() : A.createGain(), w = A.createGain();
      s.buffer = buf; lp.type = 'lowpass'; lp.Q.value = .4; g.gain.value = 0; w.gain.value = .1; s.connect(lp).connect(g).connect(p); p.connect(c.dry); p.connect(w).connect(c.wet); s.start(A.currentTime + .05, a, len); cur = { A, s, g, lp, p, f, k, t: 0, sec }; if (place() < 24) words(WORDS[i]); return true;
    }
    return { load, quiet, ready: () => !!buf, speaker: () => cur && cur.t < cur.sec ? cur.f : -1, state: () => [!!buf, next, cur ? cur.f : -1, shown], again() { next = 0; rest = .5; }, notice: () => line(6, .95),
      // on: they are at work and you are near enough
      step(dt, on) { if (cur) { cur.t += dt; place(); if (cur.t > cur.sec + .35) words(null); if (cur.t > cur.sec + 1) cur = null; } if (!on || (rest -= dt) > 0) return; if (line(next, .62)) { rest = STAIN[next][2] + STAIN[next][4]; next = (next + 1) % 6; } else rest = .5; } };
  })();
  function reset() { who.forEach(f => { f.d = f.v = f.k = f.up = 0; f.in = false; }); open = 1; watched = hold = 0; talk.again(); go('wait'); who.forEach(f => place(f, 0, 0)); show(true); } // put in their places at once, or all three stand in the middle of the map until you are near
  // the cloth on the wet stone, one soft rub for every round of the arm
  function work(dt) { wiped += dt; const len = MOVES.sec('wipe') / 4; if (wiped > len) { wiped %= len; const f = who[1], e = ear(f.S.G.position.x, f.S.G.position.z); snd.door('rub', .32 * loud(e.d, 2, 20), e.pan); } }
  function start() { go('run'); snd.loadScreams(); snd.hushTune(60); const e = ear(...POOL); startled = false; hold = talk.notice() ? 1.1 : 0; if (!hold) snd.door('breath', .5 * loud(e.d, 4, 30), e.pan); if (!C.ev.has('d')) C.emit('d'); }
  function place(f, dt, T) {
    const o = f.S.o, [x, z] = along(f, f.d), y = st === 'wait' || f.d < .05 ? groundH(x, z) : stepY(z), G = f.S.G, first = f.i === 0;
    // busy with the black stuff; when they notice you they straighten up first, and the kneeling one takes longest
    const h = MOVES.put(o, f.does, T / MOVES.sec(f.does) + f.i * .31); let hx = h[0], up = h[1], hz = h[2];
    if (st === 'run') { f.up = clamp((t - [.05, .3, .22][f.i]) / [.4, .75, .5][f.i]); const k = smooth(f.up), s = MOVES.put(o, 'stand', T / 6, { mix: k }); hx = lerp(hx, s[0], k); up = lerp(up, s[1], k); hz = lerp(hz, s[2], k);
      const look = k * (1 - f.k), a = Math.atan2(P.x - x, P.z - z) - f.home, n = Math.atan2(Math.sin(a), Math.cos(a)); if (look > .001) { o.chest.rotateY(clamp(n * .35, -.6, .6) * look); o.head.rotateY(clamp(n * .6, -1.25, 1.25) * look); } if (look > .4) f.S.face(1); }
    { // whoever speaks looks at the next one, the others look at the speaker; those who bend down lift their heads for it
      const s = talk.speaker(), o1 = who[s === f.i ? (s + 1) % N : Math.max(0, s)].S.G.position, a = Math.atan2(o1.x - x, o1.z - z) - f.home, n = Math.atan2(Math.sin(a), Math.cos(a)), e = Math.min(1, dt * 3.2); f.at = (f.at || 0) + ((st === 'wait' && s >= 0 ? n : f.at || 0) - (f.at || 0)) * e; f.eye = (f.eye || 0) + ((st === 'wait' && s >= 0 ? 1 : 0) - (f.eye || 0)) * e;
      const k = f.eye * (1 - smooth(f.up)) * (1 - f.k); if (k > .002) { o.chest.rotateY(clamp(f.at * .25, -.4, .4) * k); o.head.rotateY(clamp(f.at * .6, -1.05, 1.05) * k); o.head.rotateX(((first ? 0 : -.38) + (s === f.i ? Math.sin(T * 5.3 + f.i) * .035 : 0)) * k); } }
    if (f.k > 0) { const i = f.i, amp = 1.17; up = lerp(up, MOVES.run(o, i, f.ph, amp, f.k), f.k); o.hip.rotateX(.13 * f.k); if (first && f.d > 9 && f.d < 15) o.head.rotateY(Math.sin(clamp((f.d - 9) / 6) * Math.PI) * -1.0); }
    hx *= 1 - f.k; hz *= 1 - f.k; const nx = along(f, f.d + .5), want = f.k > 0 && f.d < f.len.at(-1) - .3 ? Math.atan2(nx[0] - x, nx[1] - z) : f.k > 0 ? f.yaw : f.home; if (f.k > 0) { const a = Math.atan2(Math.sin(want - f.yaw), Math.cos(want - f.yaw)); f.yaw += a * Math.min(1, dt * 9); } else f.yaw = f.home;
    o.hip.position.y = f.hip + up; const c = Math.cos(f.yaw), s = Math.sin(f.yaw); G.position.set(x + (hx * c + hz * s) * f.tall, y, z + (hz * c - hx * s) * f.tall); G.rotation.y = f.yaw; f.S.sync();
  }
  function runners(dt, T) { let last = 0; if (hold && Math.hypot(P.x - POOL[0], P.z - POOL[1]) < 5.5) hold = Math.min(hold, t); if (!startled && t >= hold) { startled = true; C.crows(); } for (const f of who) { if (t > f.late + hold) { f.k = Math.min(1, f.k + dt * 4.5); const gap = Math.hypot(P.x - f.S.G.position.x, P.z - f.S.G.position.z); f.v = Math.min(7.4 - f.i * .1 + 5 * clamp((7 - gap) / 5), f.v + dt * 17); /* always faster than you */ f.d = Math.min(f.len.at(-1), f.d + f.v * dt); const stride = MOVES.len(f.i) * 1.22, was = f.ph; f.ph += f.v * dt / stride; if (Math.floor(was * 2) !== Math.floor(f.ph * 2) && f.d < f.len.at(-1)) { const e = ear(f.S.G.position.x, f.S.G.position.z); snd.foot(.5 * loud(e.d, 2, 34), e.pan); } } place(f, dt, T); if (along(f, f.d)[1] < -40.9) last++; } return last === N; }
  const puff = () => dust.forEach(q => { q.t = 0; q.s.visible = true; });

  function step(dt, T, play) {
    if (st === null) { if (!play) return; if (C.had()) { show(false); go('over'); } else { show(false); go('away'); if (Math.hypot(P.x - POOL[0], P.z - POOL[1]) > 27) reset(); } }
    t += dt; const far = Math.hypot(P.x - POOL[0], P.z - POOL[1]), D = dd(), e = ear(X, FRONT);
    if (st === 'away') { if (far > 40) reset(); }
    else if (st === 'wait') {
      if (far < 34) who.forEach(f => place(f, dt, T)); if (far < 45) { snd.loadScreams(); talk.load(); }
      const a = Math.atan2(POOL[0] - P.x, POOL[1] - P.z), face = Math.cos(a - (P.yaw + Math.PI)); // 1 when you look straight at them
      if (play) { if (C.under() || P.z < -33 || D < 12) { show(false); open = 0; go('away'); } else if (P.y < 9 && (P.z < -10.2 && far < 9.2 && face > .6 || far < 7 || (watched += far < 12.5 && P.z < -10.2 && face > .85 ? dt : 0) > (talk.ready() ? 18 : 6))) start(); /* time to listen, if you keep still */ if (play && far < 20) work(dt); }
    } else if (st === 'run') { if (runners(dt, T) || t > 7 + hold) { if (!swing) swing = .001; } if (swing) { swing += dt; open = 1 - Math.min(1, swing / .3) ** 2.2; if (swing >= .3) { swing = 0; open = 0; shake = 1; snd.door('slam', 1.15 * loud(e.d, 3, 60), e.pan); puff(); show(false); bang = []; go('shut'); } } }
    else if (st === 'shut') { if (t > .95 && !knocks) { knocks = 1; snd.door('bar', .8 * loud(e.d, 2, 40), e.pan); } if (t > 3.1 && (snd.screamsReady() || t > 9)) { knocks = 0; voice = snd.wail(); bang = voice ? [1.4, 1.75, 2, 5.9, 6.2, 6.4, 9.4, 9.65, 9.85] : []; go('scream'); } }
    else if (st === 'scream') { const n = voice ? voice.sec : 1.5; if (voice) voice.set(.46 * Math.max(.05, loud(e.d, 3, 75)), lerp(620, 1900, clamp(1 - (e.d - 1.5) / 20))); while (bang.length && t > bang[0]) { bang.shift(); shake = .75; snd.door('bang', .36 * loud(e.d, 2, 45), e.pan); } if (t > n - .1) { if (voice) voice.stop(); voice = null; go('still'); } }
    else if (st === 'still') { snd.hushTune(12); if (t > 5.5 && !knocks && D < 17) { knocks = 1; t = 5.5; snd.door('knock', 1.5 * loud(e.d, 1.5, 26), e.pan); shake = .12; } if (knocks === 1 && t > 6.75) { knocks = 2; snd.door('knock', 1.6 * loud(e.d, 1.5, 26), e.pan); shake = .12; } if (knocks === 2 && t > 9) go('over'); if (t > 240 && !knocks) t = 6; } // the two knocks wait until you are there to hear them

    talk.step(dt, play && st === 'wait' && far < 32 && !C.under() && P.y < 9); if (st === 'away') talk.quiet();

    shake = Math.max(0, shake - dt * 2.6); const j = Math.sin(T * 71) * shake * .02; leaves.forEach(l => { l.g.rotation.y = -l.s * (open * 1.72 + Math.abs(j)); }); if (voice) snd.hushTune(20);
    const alive = st === 'wait' || st === 'run' || st === 'shut' || st === 'scream', busy = st === 'scream' ? .55 + .45 * Math.sin(T * 17) * Math.sin(T * 6.1) : 1; light += ((alive ? 1 : 0) - light) * Math.min(1, dt * (st === 'still' ? 14 : 5)); glow.z = open > .1 ? -41.4 : -38.9; glow.y = open > .1 ? DY + 1.6 : DY + .3; glow.r = open > .1 ? 10 : 4.5; glow.g = light * busy * (open > .1 ? 1.2 : .7); slit.visible = seam.visible = open < .05 && light > .02; slit.material.opacity = light * busy * .9;
    for (const q of dust) if (q.s.visible) { q.t += dt; const k = q.t / 1.7; if (k > 1) { q.s.visible = false; continue; } q.s.position.set(X + q.a * (W + k * .7), DY + .1 + q.b * 2.6 * (1 - k * .3), FRONT + .15 + k * (.5 + q.b)); const z = .5 + k * 1.5; q.s.scale.set(z, z, 1); q.s.material.opacity = .3 * (1 - k); }
  }
  LV.event = (id, quiet) => { if (id === 'd' && !quiet && st === 'wait' && Math.hypot(P.x - POOL[0], P.z - POOL[1]) < 32) start(); }; // the other player set it off, and you are near enough to see it
  const uses = [{ x: X, y: DY + 1, z: FRONT + .3, r: 2.4, on: () => open < .05 && st !== 'wait' && st !== 'away', verb: () => 'Try the door', act() { shake = .3; snd.door('knock', .35, 0); C.toast(st === 'over' ? 'Barred from inside. It is quiet now.' : 'Barred from inside.'); } }];
  return { step, uses, talk: talk.state, state: () => [st, +t.toFixed(2), +open.toFixed(2)], who };
}
