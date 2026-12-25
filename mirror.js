// mirror.js: the room behind the glass of level 4.
// C.copies: the shapes (star.js). C.got(): something from this room is in the bag. C.once, C.seen: remembered for each player.
function makeMirrorRoom(C) {
  const { P, cam, scene, snd, LX, G } = C, ROOM = [-26, -53], BACK = G.z - .82, MID = G.y + G.h / 2, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };

  /* ---------- sounds ---------- */
  let buf = null; const load = async () => { if (buf || !snd.ctx()) return; buf = 1; try { const r = await fetch('screams.mp3' + FRESH); if (r.ok) buf = await snd.ctx().A.decodeAudioData(await r.arrayBuffer()); } catch (e) {} };
  // Everything of one moment ends in one soft ceiling: as loud as it can be, never crackling. Voices and rumble are held back separately, so neither pushes the other away.
  let curve = null; const master = echo => { const { A, dry, wet } = snd.ctx(), i = A.createGain(), s = A.createWaveShaper(), w = A.createGain(); if (!curve) curve = Float32Array.from({ length: 2049 }, (_, k) => 1.0 * Math.tanh((k / 1024 - 1) * 2.6)); s.curve = curve; i.gain.value = .5; w.gain.value = echo; i.connect(s); s.connect(dry); s.connect(w).connect(wet); return i; };
  const bus = (to, g) => { const { A } = snd.ctx(), i = A.createGain(), c = A.createDynamicsCompressor(), o = A.createGain(); c.threshold.value = -20; c.knee.value = 8; c.ratio.value = 10; c.attack.value = .003; c.release.value = .14; o.gain.value = g; i.connect(c).connect(o).connect(to); return i; };
  const env = (t, a, g, d) => { const e = snd.ctx().A.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + d); return e; };
  const osc = (to, t, f0, f1, d, g, type, a = .006) => { const o = snd.ctx().A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); o.connect(env(t, a, g, d)).connect(to); o.start(t); o.stop(t + d + .05); };
  const hiss = (to, t, f0, f1, d, g, q = .7, a = .004) => { const { A, nb } = snd.ctx(), s = A.createBufferSource(), b = A.createBiquadFilter(); s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); s.connect(b).connect(env(t, a, g, d)).connect(to); s.start(t, Math.random() * 2); s.stop(t + d + .05); };
  const voice = (to, t, from, len, g, rate = 1) => { if (!buf || !buf.duration) return; const { A } = snd.ctx(), s = A.createBufferSource(), e = A.createGain(), d = len / rate; s.buffer = buf; s.playbackRate.value = rate; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .02); e.gain.setValueAtTime(g, t + d - .25); e.gain.linearRampToValueAtTime(0, t + d); s.connect(e).connect(to); s.start(t, from, len + .05); };
  // Something very large, breathing out: rough low voices pushed through a throat, a slowed scream inside them, and a floor that shakes. d: seconds.
  function beast(to, t, d, g) { const { A } = snd.ctx(), th = A.createGain(), am = A.createGain(), lfo = A.createOscillator(), lg = A.createGain(), e = A.createGain(), sh = A.createWaveShaper(); sh.curve = Float32Array.from({ length: 513 }, (_, k) => Math.tanh((k / 256 - 1) * 4)); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .07); e.gain.setValueAtTime(g, t + d * .55); e.gain.exponentialRampToValueAtTime(.001, t + d);
    am.gain.value = .62; lfo.type = 'sawtooth'; lfo.frequency.setValueAtTime(31, t); lfo.frequency.exponentialRampToValueAtTime(17, t + d); lg.gain.value = .38; lfo.connect(lg).connect(am.gain); lfo.start(t); lfo.stop(t + d); th.gain.value = .5; for (const f of [41, 43.7, 61.5, 82]) { const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .85, t); o.frequency.linearRampToValueAtTime(f * 1.35, t + d * .22); o.frequency.exponentialRampToValueAtTime(f * .62, t + d); o.connect(th); o.start(t); o.stop(t + d + .05); }
    hiss(th, t, 420, 170, d, 1.6, .8, .06); voice(th, t, 5.6, Math.min(1.25, d * .42), 3.4, .42); th.connect(sh); for (const [f, q, k] of [[130, 1.2, 1.5], [340, 3, 1.3], [690, 4, .7], [1150, 5, .28]]) { const b = A.createBiquadFilter(), x = A.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f * .8, t); b.frequency.linearRampToValueAtTime(f * 1.25, t + d * .25); b.frequency.linearRampToValueAtTime(f * .75, t + d); x.gain.value = k; sh.connect(b).connect(x).connect(am); } am.connect(e).connect(to); osc(to, t, 74, 29, d, 1.1 * g, 'sine', .03); }
  // The shapes: a blow, the roar, strings and a scream above it.
  function strike() { if (!snd.ctx()) return; const t = snd.ctx().A.currentTime + .01, m = master(.42), lo = bus(m, 1.5), hi = bus(m, 1.25); snd.hushTune && snd.hushTune(20); osc(lo, t, 130, 34, .9, 1.4, 'sine'); hiss(hi, t, 1900, 260, .4, 1.5); beast(lo, t + .02, 2.3, 1.5); for (const f of [1244.5, 1318.5, 1480, 1661.2, 1760]) osc(hi, t + .02, f, f * 1.05, 1.5, .13, 'sawtooth'); voice(hi, t + .1, 5.55, 1.3, 2.6, .9); }
  // The glass: lightning right behind it, a woman's scream with the same roar underneath, and the thunder rolling away.
  function bolt() { if (!snd.ctx()) return; const t = snd.ctx().A.currentTime + .01, m = master(.5), hi = bus(m, 1.45), lo = bus(m, 1.35), r = bus(m, .8); snd.hushTune && snd.hushTune(20); for (const [d, k] of STRIKES.map((d, i) => [d, [1, .6, .8][i]])) { hiss(hi, t + d, 5200, 700, .2, 1.3 * k); hiss(lo, t + d, 1500, 140, .6, 1.7 * k); osc(lo, t + d, 112, 30, 1, 1.2 * k, 'sine'); } voice(hi, t + .04, 3.36, 2.1, 4.2); beast(lo, t + .05, 2.7, 1.5); for (let i = 0; i < 10; i++) hiss(r, t + .8 + i * .36 + Math.random() * .15, 90 + Math.random() * 80, 55, 1.4 + Math.random(), 1.6 * (1 - i / 11), .7, .12); osc(r, t + .9, 48, 30, 3.8, .7, 'sine', .2); }

  /* ---------- light: one lamp that only burns in these moments ---------- */
  const lamp = { x: ROOM[0], y: -99, z: ROOM[1], r: 17, c: [.62, .88, 1.75], g: 0 }; LX.push(lamp);
  const shine = (x, y, z, g) => { lamp.x = x; lamp.y = g > .01 ? y : -99; lamp.z = z; lamp.g = g; };

  /* ---------- an open hand ---------- */
  const HAND_N = 128, handT = (() => { // one hand, open and flat, drawn as a distance to its edge. The thumb points right.
    const seg = (x, y, a, b, c, d, r0, r1) => { const u = c - a, v = d - b, t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v)); return Math.hypot(x - a - u * t, y - b - v * t) - lerp(r0, r1, t); }, un = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
    const F = [[-.31, .13, -.55, .62, .066, .046], [-.115, .2, -.2, .86, .07, .05], [.085, .21, .1, .93, .072, .05], [.27, .15, .37, .8, .07, .048]], px = new Uint8Array(HAND_N * HAND_N * 4);
    for (let j = 0; j < HAND_N; j++) for (let i = 0; i < HAND_N; i++) { const x = (i + .5) / HAND_N * 2 - 1, y = (j + .5) / HAND_N * 2 - 1; let d = un(seg(x, y, -.15, .02, .13, .04, .2, .21), seg(x, y, -.06, -.26, .07, -.26, .18, .19), .12); d = un(d, seg(x, y, 0, -.35, 0, -.95, .145, .16), .1); for (const f of F) d = un(d, seg(x, y, ...f), .045); d = un(d, un(seg(x, y, .13, -.24, .43, .03, .1, .075), seg(x, y, .43, .03, .62, .27, .07, .05), .03), .07); const v = Math.round(clamp(.5 - d * 2) * 255), k = (j * HAND_N + i) * 4; px[k] = px[k + 1] = px[k + 2] = v; px[k + 3] = 255; }
    const t = new THREE.DataTexture(px, HAND_N, HAND_N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();

  /* ---------- the shapes ---------- */
  const eyes = h => { const J = HERO_DATA[h.kind ? 'rook' : 'wren'].J; h.G.updateMatrixWorld(true); h.eyes.forEach((e, k) => e.position.set((k ? 1 : -1) * .034, J.eye[1] - J.head[1], J.eye[2] - J.head[2] + .05).applyMatrix4(h.o.head.matrixWorld)); };
  // Both hands flat in front of the shoulders, as if on a pane. k: 0 down, 1 up.
  const hands = (h, k, lean = 0, dt = 0, spd = 0) => { h.pose(dt, 0, { spd }); if (k > 0) { for (const [u, l, s] of [[h.o.upR, h.o.loR, -1], [h.o.upL, h.o.loL, 1]]) { h.bend(u, -.42, 0, s * .95, k); h.bend(l, -.12, 0, s * 1.95, k); } h.o.chest.rotateX(lean * k); h.o.head.rotateX((-.26 - lean) * k); } h.sync(); };
  const wrist = (h, i) => { const J = HERO_DATA[h.kind ? 'rook' : 'wren'].J, s = i ? -1 : 1; return new THREE.Vector3((J.hand[0] - J.loR[0]) * s, J.hand[1] - J.loR[1], J.hand[2] - J.loR[2]).applyMatrix4((i ? h.o.loL : h.o.loR).matrixWorld); };
  const palmM = new THREE.MeshBasicMaterial({ color: 0x05070e, alphaMap: handT, alphaTest: .5, side: THREE.DoubleSide }), palmG = new THREE.PlaneGeometry(.44, .44);
  const palms = (h, on) => { if (!h.palms) { if (!on) return; h.palms = [1, -1].map(s => { const m = new THREE.Mesh(palmG, palmM); m.scale.x = s; scene.add(m); return m; }); } h.palms.forEach((m, i) => { m.visible = on; if (on) { m.position.copy(wrist(h, i)); m.position.y += .05; m.rotation.set(0, h.G.rotation.y, (i ? -1 : 1) * .12, 'YXZ'); } }); };
  // Nothing is cut and your view is never touched: they come from where they stand to right before your eyes, and go back the same way.
  let A1 = null, near = false, wait = 0, yaw0 = 0; const homes = new Map(), IN = .3, HOLD = 1.45, BACK_T = .95, SPOT = [[-.66, 2.3], [-.2, 1.6], [.24, 1.75], [.7, 2.35]];
  const side = h => { const a = Math.atan2(P.x - h.G.position.x, P.z - h.G.position.z) - P.yaw; return -Math.atan2(Math.sin(a), Math.cos(a)); }; // how far right of your view it stands
  const inView = h => { const dx = h.G.position.x - P.x, dz = h.G.position.z - P.z, f = -Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz, s = Math.cos(P.yaw) * dx - Math.sin(P.yaw) * dz; return h.ok && f > .5 && Math.abs(s) / f < Math.tan(cam.fov * .00873) * cam.aspect * .92; };
  function shapes(dt, play) {
    if (!A1) {
      if (!C.got()) return; if (P.z < -55.4) near = true; if (!play || !near || C.seen('sh')) return;
      if (Math.cos(P.yaw) > -.25) return; // still turned to the altar
      const n = C.copies.filter(inView).length, turning = Math.abs(P.yaw - yaw0) > dt * 1.4; yaw0 = P.yaw; if (n > 1) wait += dt; if (Math.abs(P.pitch) > .5 || !n || !wait && P.z < -54 || turning && wait < .35 && n > 1) return; C.once('sh'); strike();
      const who = C.copies.filter(h => h.ok && (inView(h) || Math.abs(side(h)) < 1.9)).sort((a, b) => Math.abs(side(a)) - Math.abs(side(b))).slice(0, 4).sort((a, b) => side(a) - side(b)), mid = Math.floor((4 - who.length) / 2); A1 = { t: 0, yaw: P.yaw, who }; C.cry(2);
      for (const [i, h] of who.entries()) { h.spot = SPOT[i + mid]; homes.set(h, [h.G.position.clone(), h.G.rotation.y]); }
    }
    const a = A1; a.t += dt; const t = a.t, end = IN + HOLD, go = clamp(t / IN), back = ease((t - end) / BACK_T), k = go * go * (3 - 2 * go) * (1 - back), up = ease(t / .2) * (1 - ease((t - end - .15) / .6)); if (t < IN * .8) a.yaw = P.yaw; // they come to where you look now
    for (const h of a.who) { const [p, y] = homes.get(h), w = a.yaw - h.spot[0], g = h.G; let x = p.x, z = p.z;
      for (const m of [1, .85, .7]) { const r = (h.spot[1] - .22 * ease((t - IN) / HOLD)) * m, X = P.x - Math.sin(w) * r, Z = P.z - Math.cos(w) * r; if (!h.to || t < IN * .8) { if (cave(X, Z)[0] < -.4 && Math.abs(C.floor(X, Z, P.y) - P.y) < 1.2) { h.to = [X, Z]; break; } } }
      if (h.to) { x = lerp(p.x, h.to[0], k); z = lerp(p.z, h.to[1], k); } g.position.set(x, k <= 0 ? p.y : C.floor(x, z, Math.max(p.y, P.y)), z); const face = Math.atan2(P.x - x, P.z - z), turnBack = ease((t - end - BACK_T) / .8), dy = Math.atan2(Math.sin(y - face), Math.cos(y - face)); g.rotation.y = face + dy * turnBack;
      hands(h, up, .17 * k, dt, t < IN ? 7 : 0); eyes(h); palms(h, up > .55); const e = 1 - ease((t - end - .4) / .7); h.turn = e; h.eyes.forEach(q => { q.visible = e > .02; q.material.opacity = e * ease(t / .1); q.scale.set(.07 + .06 * k, .05 + .04 * k, 1); }); }
    { const w = a.yaw, g = ease(t / .16) * (1.9 - .75 * ease((t - IN) / .7)) * (1 - back); shine(P.x - Math.sin(w) * 4.6, P.y + 3.2, P.z - Math.cos(w) * 4.6, g); }
    if (t > end + BACK_T + .85) { for (const h of a.who) { const [p, y] = homes.get(h); h.G.position.copy(p); h.G.rotation.y = y; hands(h, 0); eyes(h); palms(h, false); h.to = null; h.turn = 0; } A1 = null; C.quiet = .1; }
  }

  /* ---------- the hands on the glass ---------- */
  // The light comes from a lightning far behind the glass (S). The glass shows it, and everything in the room that it reaches is lit by it, with the figure as a shadow in between.
  const SCALE = 1.28, S = new THREE.Vector3(G.x, G.y + 2.9, BACK + 3.1), W = { wB: { value: null }, wH: { value: handT }, wHL: { value: new THREE.Vector2(-.5, 1.7) }, wHR: { value: new THREE.Vector2(.5, 1.7) }, wS: { value: S }, wO: { value: new THREE.Vector4(G.x, G.y, BACK, 0) }, wL: { value: 0 }, wK: { value: 1 }, wF: { value: 0 }, wG: { value: 0 }, wN: { value: 0 } }, WH = `vec2(${(G.w * 2).toFixed(3)},${G.h.toFixed(3)})`;
  // p: a point on the glass in metres, x to the right as you see it, y up from the sill. wF: how much of the figure is there.
  const GL = `uniform sampler2D wB,wH;uniform vec2 wHL,wHR;uniform vec3 wS;uniform vec4 wO;uniform float wL,wK,wF,wG,wN;
    float wHand(vec2 p,vec2 c,float s){vec2 q=(p-c)/.27;q.x*=s;q=mat2(.9928,-.1197,.1197,.9928)*q;if(max(abs(q.x),abs(q.y))>.99)return 0.;return texture2D(wH,q*.5+.5).r*smoothstep(-.98,-.55,q.y);}
    float wBody(vec2 p){return texture2D(wB,p/${WH}+vec2(.5,0.)).r;}
    float wPass(vec3 f,out float edge){float t=(wO.z-wS.z)/(f.z-wS.z);vec3 h=wS+(f-wS)*t;vec2 p=vec2(wO.x-h.x,h.y-wO.y);float soft=.03+.055*max(0.,wO.z-f.z);vec2 e=min(vec2(${G.w.toFixed(3)}-abs(p.x)),vec2(p.y,${G.h.toFixed(3)}-p.y));edge=smoothstep(-soft,soft*2.,min(e.x,e.y));if(f.z>wO.z-.01||t<0.||t>1.)edge=0.;if(edge<=0.)return 0.;
      float s=0.;for(int i=0;i<6;i++){float a=float(i)*2.39996;s+=wBody(p+vec2(cos(a),sin(a))*soft*(.25+.15*float(i)));}s/=6.;s=max(s,.9*smoothstep(.3,.6,max(wHand(p,wHL,1.),wHand(p,wHR,-1.))));return edge*(1.-.94*s*wF);}`;
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(G.w * 2, G.h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: W, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;${GL}
    float r1(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(r1(i),r1(i+vec2(1,0)),q.x),mix(r1(i+vec2(0,1)),r1(i+1.),q.x),q.y);}
    float fork(vec2 p,float o,float s){float x=o+(n(vec2(p.y*1.3,s))-.5)*1.1+(n(vec2(p.y*5.,s+7.))-.5)*.34;return abs(p.x-x);}
    void main(){vec2 p=vec2((v.x-.5)*${WH}.x,v.y*${WH}.y);float dl=length((p-wHL+vec2(0.,.12))*vec2(1.,.8)),dr=length((p-wHR+vec2(0.,.12))*vec2(1.,.8)),dh=min(dl,dr),far=(1.-wF)*.16,R=mix(.03,mix(.055,.105,smoothstep(.25,.8,length(p-vec2(0.,1.5)))),smoothstep(.05,.45,dh))+far,s=0.,w=0.,a0=r1(floor(p*90.))*.6;
    for(int i=0;i<32;i++){float f=(float(i)+.5)/32.,a=float(i)*2.39996+a0,g=exp(-f*1.6);s+=g*wBody(p+vec2(cos(a),sin(a))*sqrt(f)*R);w+=g;}s=s/w*wF;
    // breath on the glass, spreading from the two hands and drawing back to them
    float cloud=n(p*2.6)*.6+n(p*7.)*.3+n(p*19.)*.1,fog=smoothstep(0.,.55,wG*4.6-dh-(cloud-.5)*1.1),side=wN<.5?1.05:wN<1.5?-1.15:.72,b=fork(p,side,3.7+wN*11.),b2=p.y<2.6+wN*.4?fork(p,side+(2.6-p.y)*.5,21.+wN*5.):9.;
    vec3 night=vec3(.034,.058,.135)*(.7+.6*cloud),c=night+vec3(.10,.19,.46)*wL*(.35+.8*exp(-dot(p-vec2(side*.6,2.6),p-vec2(side*.6,2.6))*.32));
    c+=wL*(vec3(.30,.50,1.05)*exp(-b*2.6)+vec3(.62,.82,1.25)*exp(-b*15.)+vec3(.22,.38,.80)*exp(-b2*9.))*(.72+.5*cloud);
    c*=1.-.45*smoothstep(.80,.9,n(vec2(p.x*24.,p.y*1.1)))*fog*.4; // where the damp has run down
    vec3 ink=vec3(.006,.010,.026);c=mix(c,ink+c*.05,smoothstep(.05,.92,s));c+=vec3(.10,.19,.42)*wL*smoothstep(.02,.28,s)*smoothstep(.62,.3,s)*.35; // a thin blue rim
    float q=max(wHand(p,wHL,1.),wHand(p,wHR,-1.))*step(.02,wF);c*=1.-.45*smoothstep(.12,.5,q)*wF;float hd=smoothstep(.46,.54,q)*smoothstep(0.,.5,wF);c=mix(c,ink*.7,hd);
    vec2 e=min(vec2(${WH}.x*.5-abs(p.x)),vec2(p.y,${WH}.y-p.y));float m=min(e.x,e.y);c*=mix(.45,1.,smoothstep(0.,.55,m));
    float veil=fog*(.90+.08*cloud);gl_FragColor=vec4(c,wK*max(veil,max(hd,smoothstep(.1,.8,s)*.92)));}` })); pane.position.set(G.x, MID, BACK - .02); pane.rotation.y = Math.PI; pane.renderOrder = 7; pane.visible = false; scene.add(pane);
  // the beams in the damp air of the passage, with the figure's shadow running through them
  const AIR = 11, air = new THREE.Group(); { const g = new THREE.PlaneGeometry(9, 7), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: W, vertexShader: 'varying vec3 f;varying float d;void main(){vec4 w=modelMatrix*vec4(position,1.);f=w.xyz;vec4 q=viewMatrix*w;d=-q.z;gl_Position=projectionMatrix*q;}', fragmentShader: `varying vec3 f;varying float d;${GL}void main(){float e,k=wPass(f,e),z=wO.z-f.z;gl_FragColor=vec4(vec3(.30,.50,1.05)*k*wL*.052*exp(-z*.28)*smoothstep(.25,1.1,d),1.);}` }); for (let i = 0; i < AIR; i++) { const a = new THREE.Mesh(g, m); a.position.set(G.x, G.y + 2, BACK - .18 - i * .42); a.renderOrder = 8; air.add(a); } air.visible = false; scene.add(air); }
  // Everything built of the game's own material can be lit through the glass.
  let taught = false; function teach() { taught = true; const done = new Set(); scene.traverse(o => { for (const m of [].concat(o.material || [])) { if (done.has(m) || !m.uniforms || !m.uniforms.uLP || !m.fragmentShader.includes('if(uAdd>.5){')) continue; done.add(m); Object.assign(m.uniforms, W);
    m.fragmentShader = m.fragmentShader.replace('void main(){', GL + '\nvoid main(){').replace('if(uAdd>.5){', `if(wL>.004&&uGlow<.5&&uAdd<.5&&vW.z<wO.z){float e,k=wPass(vW,e);if(e>0.){vec3 to=wS-vW,nn=normalize(cross(dFdx(vW),dFdy(vW)));nn*=sign(dot(nn,cameraPosition-vW));float z=wO.z-vW.z;k*=wL*(.22+.78*max(0.,dot(nn,normalize(to))))*exp(-z*.10)*2.5;c+=vec3(.50,.76,1.50)*k*(uRaw>.5?c*1.9+.012:t.rgb*1.15);}}
  if(uAdd>.5){`); m.needsUpdate = true; } }); }
  // your own outline, drawn once as a flat shape and blurred by the glass
  let body = null; function figure(renderer) {
    if (!body) { const rt = new THREE.WebGLRenderTarget(280, 376, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), sc = new THREE.Scene(), o = new THREE.OrthographicCamera(-G.w, G.w, G.h, 0, .1, 10); o.position.z = 5; body = { rt, sc, o, kind: -1, braid: new THREE.Group() }; W.wB.value = rt.texture; }
    const k = C.kind(); if (body.kind === k) return; body.kind = k; if (body.h) body.sc.remove(body.h.G); const h = body.h = makeHero(k); if (h.shade) h.shade(0xffffff); h.G.scale.setScalar(SCALE); h.G.position.y = -.5; h.G.traverse(m => { m.frustumCulled = false; }); body.sc.add(h.G); hands(h, 1); body.sc.remove(body.braid); if (!k) { // the braid hangs clear of the shoulder, so that its outline shows
      const g = body.braid = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffffff }), N = 9; for (let i = 0; i < N; i++) { const t = i / (N - 1), b = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), m), q = (i % 2 ? .026 : .044) * (1 - .3 * t); b.position.set(.235 + .13 * Math.sin(t * 1.9), 1.27 - .42 * t, 0); b.scale.setScalar(q); g.add(b); }
      const tip = new THREE.Mesh(new THREE.ConeGeometry(.034, .10, 7), m); tip.position.set(.352, .80, 0); tip.rotation.z = 3.2; g.add(tip); g.scale.setScalar(SCALE); g.position.y = h.G.position.y; body.sc.add(g); }
    const a = wrist(h, 0), b = wrist(h, 1); W.wHL.value.set(Math.min(a.x, b.x), a.y); W.wHR.value.set(Math.max(a.x, b.x), b.y);
    const c = new THREE.Color(), al = renderer.getClearAlpha(); renderer.getClearColor(c); renderer.setRenderTarget(body.rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(body.sc, body.o); renderer.setRenderTarget(null); renderer.setClearColor(c, al);
  }
  // drawn unseen for two frames, so that nothing has to be prepared in the moment itself
  let warm = 0; const early = new THREE.Mesh(palmG, palmM); early.position.set(ROOM[0], -40, ROOM[1]); early.frustumCulled = early.visible = false; scene.add(early);
  function prepare() { if (warm > 3) return; warm++; early.visible = pane.visible = air.visible = warm < 3; pane.frustumCulled = warm > 2; W.wL.value = W.wG.value = W.wF.value = 0; }
  // One flow: the hands strike the glass, breath spreads from them, the lightning dies away, the figure sinks back and the glass clears.
  let A2 = null; const FREE = 1.75, OVER = 3, STRIKES = [0, .34, .98], FROM = [1.5, -1.7, .8];
  const light = t => (C.calm ? .75 * ease(t / .3) : Math.max(...STRIKES.map((s, i) => t < s ? 0 : ease((t - s) / .035) * [1, .8, 1.1][i] * (.34 + .66 * Math.exp(-(t - s) * 4.2))))) * (1 - ease((t - 1.35) / 1.1));
  function press(dt, play) {
    if (!A2) {
      const d = BACK - P.z; if (!play || !C.got() || !C.seen('sh') || C.seen('pn') || C.quiet > 0 || d > 3 || d < .3 || Math.abs(P.x - G.x) > 2.2 || P.y > 2) return;
      const dx = G.x - P.x, l = Math.hypot(dx, d); if ((-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * d) / l < .8 || Math.abs(P.pitch) > .25 && d > 1.9) return; C.once('pn'); A2 = { t: 0 }; bolt(); C.answer('p5', 1.1);
    } else A2.t += dt;
    const t = A2.t, L = light(t), n = C.calm ? 0 : t < STRIKES[1] ? 0 : t < STRIKES[2] ? 1 : 2; pane.visible = true; air.visible = L > .01; S.x = G.x + FROM[n] * .7; W.wN.value = n; W.wL.value = L; W.wF.value = ease(t / .05) * (1 - ease((t - 1.6) / .85)); W.wK.value = 1 - ease((t - 1.9) / 1.05); W.wG.value = (.3 + .7 * ease(t / .32)) * (1 - ease((t - 1.7) / 1.25)); shine(G.x, G.y + 2.4, BACK - .7, L * .28);
    if (t > OVER) { A2 = null; pane.visible = air.visible = false; W.wL.value = W.wG.value = W.wF.value = 0; shine(0, 0, 0, 0); }
  }

  return {
    // the glass does not let you through while the hands are on it
    holds: (x, z, y) => (A2 ? A2.t < FREE : !!A1 && !C.seen('pn')) && y < 4 && Math.abs(x - G.x) < G.w + .3 && z > BACK - 1.7 && z < G.z,
    busy: () => !!A1 || !!A2, moving: () => !!A1, figure: r => { if (C.got() && P.z < G.z && P.z > -70 && P.x < -14 && (!!A2 || !C.seen('pn'))) figure(r); },
    step(dt, play) { if (!taught) teach(); C.quiet = Math.max(0, (C.quiet || 0) - dt); if (P.z > G.z || P.x > -14 || P.y > 3) { near = false; if (!A1 && !A2) return; } else if (C.got()) { load(); prepare(); } shapes(dt, play); if (!A1 || A1.t > IN + HOLD + .3) press(dt, play); }
  };
}
