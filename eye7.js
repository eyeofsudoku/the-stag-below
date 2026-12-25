const EYE = { x: 0, y: 25.5, z: -113, w: 34, h: 24.5, she: [0, WATER7, -51] };
const RED7 = { look: true, twitch: true, wideDeer: true };
const TE = { rise: 6.5, arms: 9.3, scream: 10, up: 10.4, held: 18.6, pupil: 19.6, full: 22.3, shut: 22.9, find: 25.1, lid: 27.6, closed: 30.7, back: 31.8, end: 36.2 };
function makeEye(C) {
  const { P, cam, scene, snd } = C, V3 = THREE.Vector3, [SX, SY, SZ] = EYE.she, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = (t, a, b) => smooth((t - a) / (b - a)), v = (x, y, z) => new V3(x, y, z);
  const G = new THREE.Group(); scene.add(G);
  const EU = { uTime: U.uTime, uLit: { value: 1 }, uIris: { value: 0 }, uShut: { value: 0 }, uPup: { value: new THREE.Vector4(0, 0, 0, 0) }, uRing: { value: new THREE.Vector2(-1, 0) }, uLP: U.uLP, uLC: U.uLC, uFlash: { value: 0 } };
  const f1 = n => n.toFixed(2);
  const LOOK = `
  uniform float uTime,uLit,uIris,uShut,uFlash; uniform vec4 uPup; const vec3 EC=vec3(${f1(EYE.x)},${f1(EYE.y)},${f1(EYE.z)}); const vec2 EH=vec2(${f1(EYE.w)},${f1(EYE.h)});
  float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
  float fb(vec2 p){ return n2(p)*.5+n2(p*2.03+7.1)*.3+n2(p*4.1+3.7)*.2; }
  vec2 lids(float x){ float q=clamp(1.-x*x/(EH.x*EH.x),0.,1.),k=sqrt(q),m=-EH.y*.34*q; return vec2(mix(EH.y*k,m,uShut),mix(-EH.y*k,m,uShut)); }
  vec3 eye(vec2 p,float soft){
    vec2 L=lids(p.x); float in_=smoothstep(-soft,soft,L.x-p.y)*smoothstep(-soft,soft,p.y-L.y)*step(abs(p.x),EH.x); if(uShut>.995) in_=0.;
    float g=clamp(.5-p.y/(2.*EH.y),0.,1.);
    vec2 w=vec2(p.x*.045,p.y*.10-uTime*.05); float c=fb(w+vec2(fb(w*1.7+uTime*.02)*1.6,0.));
    vec3 a=mix(vec3(.50,.012,.016),vec3(1.05,.22,.08),pow(g,2.4))*(.80+.42*c);
   
    vec2 r=p-uPup.zw; float d=length(r*vec2(.90,1.)),R=EH.y*.90; vec2 e=r/max(d,.01); float th=n2(e*13.+d*.07)*.55+n2(e*29.-d*.05)*.45,vein=smoothstep(.80,.97,1.-abs(n2(p*.16+5.)*2.-1.))*.22;
    vec3 ir=mix(vec3(.20,.0,.004),vec3(1.12,.20,.045),smoothstep(.22,.80,th))*(1.15-.55*d/R); ir+=vec3(.75,.34,.06)*pow(clamp(1.-d/(R*.62),0.,1.),2.)*(.35+.9*th); ir*=1.-.86*smoothstep(R*.80,R*.99,d);
    vec3 wh=vec3(.46,.03,.028)*(.7+.5*c)+vec3(.35,.0,.0)*vein; ir=mix(ir,wh,smoothstep(R*.985,R*1.03,d));
    a=mix(a,ir,uIris);
    vec2 q=abs(r)/max(uPup.xy,vec2(.001)); float s=pow(pow(q.x,2.7)+pow(q.y,2.7),.37)+(th-.5)*.10; float pu=uPup.x>.01?1.-smoothstep(.95,1.05,s):0.; a+=vec3(.9,.35,.06)*uIris*smoothstep(1.45,1.0,s)*(1.-pu)*step(.01,uPup.x)*.55; a=mix(a,vec3(.004,.0,.001),pu);
    vec2 gl=(p-vec2(-10.5,11.))*mat2(.94,-.34,.34,.94)/vec2(4.2,2.0); a+=vec3(1.,.72,.62)*uIris*(smoothstep(1.,.55,length(gl))*.85+smoothstep(1.,.5,length((p-vec2(9.5,-9.))/vec2(1.5,.9)))*.35);
    a*=1.-.62*uIris*smoothstep(9.,0.,L.x-p.y); a*=.55+.45*smoothstep(0.,3.,min(L.x-p.y,p.y-L.y));
    return a*in_*uLit*(1.+uFlash);
  }`;
  const VSW = 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const ball = new THREE.Mesh(new THREE.PlaneGeometry(EYE.w * 2, EYE.h * 2), new THREE.ShaderMaterial({ uniforms: EU, vertexShader: VSW, fragmentShader: `varying vec3 vW;${LOOK}void main(){vec3 c=eye(vW.xy-EC.xy,.12);if(c.r+c.g<.001&&uPup.x<.01)discard;gl_FragColor=vec4(c,1.);}` })); ball.position.set(EYE.x, EYE.y, EYE.z); ball.renderOrder = -5; G.add(ball);
  const NA = 220, NR = 34, lp = new Float32Array((NA + 1) * (NR + 1) * 3), ls = new Float32Array((NA + 1) * (NR + 1) * 2), lg = new THREE.BufferGeometry(); { const ix = []; for (let i = 0; i < NA; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } lg.setIndex(ix); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('fold', new THREE.BufferAttribute(ls, 2)); }
  let lastShut = -1;
  function lids(k) {
    if (Math.abs(k - lastShut) < .0004) return; lastShut = k; const W = EYE.w, H = EYE.h;
    for (let i = 0; i <= NA; i++) { const a = i / NA * 6.28319, ca = Math.cos(a), sa = Math.sin(a), ex = ca * W, ey = sa * H, q = Math.max(0, 1 - ca * ca), my = -H * .34 * q, y0 = lerp(ey, my, k), hang = sa > 0 ? k : k * .4;
      for (let j = 0; j <= NR; j++) { const s = j / NR, e = Math.pow(s, 1.7), ox = ca * W * 3.4, oy = sa * H * 3.6, n = (i * (NR + 1) + j) * 3; let x = lerp(ex, ox, e), y = lerp(ey, oy, e); const pull = (y0 - ey) * Math.pow(1 - s, 2.6); y += pull;
        const gather = sa > 0 ? 1 - k * .55 : 1, f = Math.sin(Math.pow(s, .55) * 23 + Math.sin(a * 3 + 1) * .7 + noise(ca * 3 + 9, sa * 3 + 9, 701) * 3) * gather * (1.5 * smooth(s * 9) * (1 - s * .6)) + (noise(ca * 7 + s * 6 + 20, sa * 7 + 20, 702) - .5) * 2.2 * smooth(s * 4);
        const inE = Math.max(0, 1 - (x / W) ** 2 - (y / H) ** 2), over = Math.sqrt(inE) * 7;
        lp[n] = EYE.x + x; lp[n + 1] = EYE.y + y; lp[n + 2] = EYE.z + .5 + over + 1.1 * Math.exp(-s * 40) + f + s * 14 + hang * .4 * (1 - s); const m = (i * (NR + 1) + j) * 2; ls[m] = s; ls[m + 1] = a; } }
    lg.attributes.position.needsUpdate = lg.attributes.fold.needsUpdate = true;
  }
  const LV3 = { ...EU, uFog: U.uFogOut };
  const lid = new THREE.Mesh(lg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: LV3, vertexShader: 'attribute vec2 fold;varying vec2 vF;' + VSW.replace('vW=w.xyz;', 'vW=w.xyz;vF=fold;'), fragmentShader: `varying vec3 vW;varying vec2 vF;uniform vec3 uFog;${LOOK}
  void main(){ vec3 N=normalize(cross(dFdx(vW),dFdy(vW))),V=normalize(cameraPosition-vW); if(dot(N,V)<0.) N=-N; vec2 p=vW.xy-EC.xy; float open=uLit*(1.-uShut)*(1.+uFlash);
    vec3 to=vec3(p*vec2(.35,.30)*(1.-uShut*.4),2.)+vec3(0.,-uShut*8.,0.)-vec3(p,vW.z-EC.z); float r=length(to),d=max(dot(N,to/r),0.);
    float edge=exp(-vF.x*vF.x*900.),near=exp(-vF.x*7.); float skin=.75+.5*fb(vec2(vF.y*22.,vF.x*60.))+.25*n2(vW.xy*1.3);
    vec3 c=vec3(.42,.018,.016)*skin*skin*(d*exp(-vF.x*13.)*.9+.10*near)*open+vec3(.55,.05,.02)*edge*open*.35; c+=vec3(.045,.016,.018)*skin*(.25+.75*max(dot(N,normalize(vec3(-.3,.8,.5))),0.))*near*(.25+.75*open);
    float sh=smoothstep(.06,.75,uShut); c+=vec3(.50,.026,.020)*skin*skin*sh*uLit*exp(-vF.x*5.)*(.10+.9*pow(max(dot(N,normalize(vec3(.05,-.75,.62))),0.),1.6))+vec3(.55,.07,.03)*exp(-vF.x*70.)*sh*uLit*.8;
    float out_=smoothstep(.30,.92,vF.x); gl_FragColor=vec4(mix(c,uFog*.8,out_),1.); }` })); lid.frustumCulled = false; lid.renderOrder = -4; G.add(lid);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(320, 320 - 0), new THREE.ShaderMaterial({ uniforms: EU, vertexShader: VSW, fragmentShader: `varying vec3 vW;uniform vec4 uLP[${NL}];uniform vec3 uLC[${NL}];uniform vec2 uRing;${LOOK}
  void main(){ if(vW.z<EC.z) discard; vec3 V=vW-cameraPosition; float D=length(V); V/=D; vec2 q=vW.xz; float t=uTime;
    vec2 s=vec2(n2(q*vec2(.5,1.6)+vec2(t*.20,t*.35))-.5,n2(q*vec2(.45,2.1)+vec2(-t*.15,t*.5)+9.)-.5)*.6+vec2(n2(q*vec2(1.7,5.)+t*.6)-.5,n2(q*vec2(1.6,6.)-t*.7+4.)-.5)*.4; vec3 N=vec3(s.x*.020,1.,s.y*.085);
    vec2 o=q-vec2(${f1(SX)},${f1(SZ)}); float rr=length(o),w=0.; if(uRing.x>=0.){ float f=rr-uRing.x*2.6; w=sin(f*5.)*exp(-f*f*.10)*exp(-uRing.x*.16)*uRing.y; } w+=sin(rr*7.-t*2.6)*exp(-rr*.9)*.25*step(uRing.x,-.5); N.xz+=o/max(rr,.1)*w*.09; N=normalize(N);
    vec3 R=reflect(V,N); R.y=abs(R.y); float k=(EC.z-vW.z)/min(R.z,-.02); vec2 p=(vW+R*k).xy-EC.xy; float fr=mix(.30,1.,pow(1.-max(-V.y,0.),4.)); vec3 c=vec3(.006,.004,.006);
    if(R.z<-.02){ c+=eye(p,1.6)*fr*.82; float away=max(length(p/EH)-1.,0.); c+=vec3(.30,.012,.012)*exp(-away*3.2)*uLit*(1.-uShut)*(1.-step(length(p/EH),1.))*fr*.5; }
    for(int i=0;i<3;i++){ vec3 l=uLP[i].xyz-vW; float r=length(l),a=max(0.,1.-r/uLP[i].w); vec3 H=normalize(l/max(r,.01)-V); if(i==0||uLP[i].w>100.) c+=min(uLC[i],vec3(1.5))*a*pow(max(dot(normalize(vec3(s.x*.10,1.,s.y*.18)),H),0.),90.)*.8+uLC[i]*a*a*(.05+.22*max(s.x+s.y,0.)); }
    gl_FragColor=vec4(c,1.); }` })); water.rotation.x = -Math.PI / 2; water.position.set(0, WATER7, -160 - 7); water.renderOrder = -3; G.add(water);
  const upside = new THREE.Group(); upside.scale.y = -1; upside.position.y = 2 * WATER7; G.add(upside);
  const darkM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...EU, uAmbIn: U.uAmbIn }, vertexShader: `uniform float uTime;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);float d=max(${f1(WATER7)}-w.y,0.);w.x+=(sin(w.y*5.+uTime*2.1)*.035+sin(w.y*1.7-uTime*1.3)*.05)*min(d,3.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: `varying vec3 vW;uniform vec3 uAmbIn;void main(){ if(vW.y>${f1(WATER7)}) discard; vec3 V=normalize(vW-cameraPosition); gl_FragColor=vec4(vec3(.008,.002,.004)+max(uAmbIn-.05,0.)*.10,mix(.30,1.,pow(1.-min(abs(V.y),1.),3.))); }` });
  { const g = TREES7.geo(), a = new THREE.Mesh(g, MAT.bark), b = new THREE.Mesh(g, darkM); a.frustumCulled = b.frustumCulled = false; b.renderOrder = -2; G.add(a); upside.add(b); }
  const haze = new THREE.Sprite(C.puffMat(0xff2410, .0, 1)); haze.position.set(EYE.x, EYE.y - 8, EYE.z + 24); haze.scale.set(130, 84, 1); haze.renderOrder = 6; G.add(haze);
  const lamp = { x: EYE.x, y: EYE.y - 6, z: EYE.z + 6, r: 150, c: [1.5, .16, .10], g: 1, live: false }; C.LX.push(lamp);
  const HU = { uFogIn: { value: v(.05, .006, .006) }, uFogOut: { value: v(.05, .006, .006) }, uFar: { value: 260 }, uAmbIn: { value: v(.05, .02, .025) }, uLP: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -99, 0, 1)) }, uLC: { value: Array.from({ length: NL }, () => v(0, 0, 0)) }, uShadeK: { value: 0 } };
  const holder = new THREE.Group(); G.add(holder); const she = makeLikeness({ G: holder, own: m => { Object.assign(m.uniforms, HU); return m; }, cam, at: [SX, SY, SZ] });
  { const twin = new THREE.Group(); upside.add(twin); she.group.traverse(o => { if (o.isMesh) { const m = new THREE.Mesh(o.geometry, darkM); m.frustumCulled = false; m.matrixAutoUpdate = false; m.matrix = o.matrix; m.renderOrder = -1; twin.add(m); } }); she.twin = twin; }
  let cine = null, seen = false, clock = 0, sound = null, ringT = -1; const at = v(0, 0, 0), to = v(0, 0, 0), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), M = new THREE.Matrix4(), UP = v(0, 1, 0);
  const PULLS = [[10.4, 12.0, 1.35], [13.3, 15.0, 1.5], [15.4, 18.6, 1.0]];
  const END_CAM = [0, 1.9, -39.2], TOP = END_CAM[1] + (EYE.y - END_CAM[1]) * (END_CAM[2] - SZ) / (END_CAM[2] - EYE.z);
  const height = t => { if (t < TE.rise) return .90; const y0 = .90 + 1.0 * ease(t, TE.rise, TE.arms) + .05 * Math.sin((t - TE.rise) * 1.4) * ease(t, TE.rise + 1, TE.arms), sum = PULLS.reduce((a, b) => a + b[2], 0); return y0 + (TOP - 1.9) * PULLS.reduce((a, b) => a + b[2] / sum * ease(t, b[0], b[1]), 0); };
  const pull = t => PULLS.reduce((a, b) => Math.max(a, t > b[0] && t < b[1] ? Math.sin(Math.PI * clamp((t - b[0]) / (b[1] - b[0]))) : 0), 0);
  const audio = { buf: null, async load() { const k = snd.ctx && snd.ctx(); if (!k || audio.buf || audio.busy) return; audio.busy = true; try { const r = await fetch('eye.mp3' + (typeof FRESH === 'undefined' ? '' : FRESH)); if (r.ok) audio.buf = await k.A.decodeAudioData(await r.arrayBuffer()); } catch (e) {} },
    play(late = 0) { const k = snd.ctx && snd.ctx(); if (!k || !audio.buf) return null; const s = k.A.createBufferSource(), g = k.A.createGain(); s.buffer = audio.buf; s.connect(g).connect(k.dry); const t0 = k.A.currentTime - late; s.start(0, late); return { t: () => k.A.currentTime - t0, soft(v) { g.gain.setTargetAtTime(v, k.A.currentTime, .1); }, stop() { const t = k.A.currentTime; g.gain.setTargetAtTime(0, t, .25); s.stop(t + 1.4); } }; } };
  const GAZE = [[TE.shut, 0, 0], [TE.shut + .55, -9.5, 2.2], [TE.shut + 1.15, 8.6, 3.4], [TE.shut + 1.7, 6.5, -4.6], [TE.find, 0, -3.4]];
  function eyeAt(t, T) {
    const over = t >= 99, shut = over ? 1 : Math.max(ease(t, TE.lid, TE.closed - .25) ** 1.35, RED7.twitch ? .055 * Math.max(0, 1 - Math.abs(t - 16.6) / .16) : 0), full = clamp((t - TE.pupil) / (TE.full - TE.pupil)) ** 1.7, tight = ease(t, TE.shut, TE.shut + .22);
    let gx = 0, gy = 0; if (RED7.look) for (const [a, x, y] of GAZE) { const k = ease(t, a, a + .13); gx = lerp(gx, x, k); gy = lerp(gy, y, k); }
    const w = RED7.wideDeer ? [15.5, 11.2, 11.6, 4.3] : [12.5, 12.5, 6.4, 6.4], hold = ease(t, TE.find + .1, TE.find + .9), br = over ? 0 : .12 * Math.sin(T * 7) * ease(t, TE.shut + .3, TE.find);
    let pw = lerp(w[0], w[2] + hold * 1.6, tight) * full, ph = lerp(w[1], w[3] + hold * 1.1, tight) * full; if (t > TE.shut) { pw += br * 2; ph += br; }
    EU.uShut.value = shut; lids(shut); EU.uPup.value.set(over ? 0 : pw, over ? .001 : Math.max(.001, ph), gx, gy); EU.uIris.value = over ? 0 : ease(t, TE.pupil - .5, TE.pupil + 1.9);
    const swallowed = 1 - ease(t, TE.pupil + .6, TE.full - .7), beat = .035 * Math.sin(T * 1.1), lit = over ? 0 : (1 - ease(t, TE.closed + .1, TE.closed + 1.7)) * (.86 + beat + (C.calm ? .05 : .16) * pull(t)) * (1 - .16 * ease(t, TE.rise, TE.arms) * (1 - ease(t, TE.arms, TE.scream))); EU.uLit.value = lit; const l = lit * (1 - shut) * (1 - .22 * full); lamp.g = l * 1.05 / .97; lamp.on = l; haze.material.opacity = .17 * l; haze.visible = l > .01;
    HU.uLP.value[0].set(SX, SY + 6, SZ - 9, 42); HU.uLC.value[0].set(.34 * l * swallowed, .03 * l * swallowed, .018 * l * swallowed); HU.uLP.value[1].set(SX - 6, she.chest[1] + 5, SZ - 5, 24); HU.uLC.value[1].set(.28 * l * swallowed, .025 * l * swallowed, .015 * l * swallowed); HU.uAmbIn.value.set(.034 * l * swallowed, .009 * l * swallowed, .010 * l * swallowed); HU.uFogIn.value.set(.05 * swallowed, .006 * swallowed, .006 * swallowed); if (LV.ambIn) { const k = over ? 1 : ease(t, TE.closed + .4, TE.end); LV.ambIn[0] = lerp(.045, .20, k); LV.ambIn[1] = lerp(.032, .23, k); LV.ambIn[2] = lerp(.036, .31, k); }
    return l;
  }
  const SEE = [EYE.x, EYE.y - 7.5, EYE.z];
  const WAY = [[TE.rise - .4, [1.4, 1.05, SZ + 9.2], [0, 2.5, SZ], 50], [TE.arms + .4, [.9, .95, SZ + 7.4], [0, 2.7, SZ], 50], [TE.held, END_CAM, [0, 11, SZ - 40], 54], [TE.full + .4, [0, 2.2, -40], [0, 19.5, EYE.z], 50], [TE.lid, [0, 2.8, -45], [0, 23, EYE.z], 45], [TE.closed + .5, [0, 2.8, -45], [0, 21, EYE.z], 45]];
  const herm = (a, b, c, d, k) => { const m0 = (c - a) / 2, m1 = (d - b) / 2, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * b + (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) * c + (k3 - k2) * m1; };
  function camera() {
    if (!cine) return; const t = cine.t; let e = 0; q0.copy(cam.quaternion); at.copy(cam.position); const f0 = cine.fov, self = at.clone();
    const n = WAY.length; let p, l, f; if (t <= WAY[0][0]) { p = WAY[0][1]; l = WAY[0][2]; f = WAY[0][3]; e = 1 - ease(t, 0, WAY[0][0]); } else if (t >= WAY[n - 1][0]) { [, p, l, f] = WAY[n - 1]; e = ease(t, TE.back, TE.end - .2); }
    else { let i = 0; while (t > WAY[i + 1][0]) i++; const k0 = clamp((t - WAY[i][0]) / (WAY[i + 1][0] - WAY[i][0])), k = smooth(k0), a = WAY[i], b = WAY[i + 1]; p = a[1].map((x, j) => lerp(x, b[1][j], k)); l = a[2].map((x, j) => lerp(x, b[2][j], k)); f = lerp(a[3], b[3], k); }
    to.set(...p); const sh = C.calm ? 0 : .05 * pull(t) + .05 * ease(t, TE.pupil, TE.full) * (1 - ease(t, TE.shut, TE.shut + .3)) + .09 * Math.max(0, 1 - Math.abs(t - TE.closed) * 1.6); to.x += Math.sin(clock * 41) * sh * .5; to.y += Math.sin(clock * 53 + 1) * sh * .5;
    M.lookAt(to, v(...l), UP); q1.setFromRotationMatrix(M); cam.position.lerpVectors(to, self, e); cam.quaternion.copy(q1).slerp(q0, e); cam.fov = lerp(f, f0, e); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function start(late = 0) { cine = { t: late, fov: cam.fov }; she.reset(); ringT = -1; document.body.classList.add('cine'); snd.hushTune(50); sound = audio.play(late); if (C.hands) C.hands(false); }
  TOGETHER.scene('eye', { can: () => !cine && !seen, load: () => audio.load(), ready: () => !!audio.buf, ok: () => P.z < ROAD.shore + 4 && P.z > ROAD.end && Math.abs(P.x) < ROAD.w, at: [1.2, 0, ROAD.shore + 1.2], face: [SX, SZ], go(late) { if (C.open) C.open(); start(late); } });
  function finish() { if (!cine) return; cam.fov = cine.fov; cam.updateProjectionMatrix(); cine = null; seen = true; document.body.classList.remove('cine'); if (C.hands) C.hands(true); if (sound) { sound.stop(); sound = null; } C.save(); if (C.after) C.after(); }
  function step(dt, T, play) {
    clock = T; if (!seen) audio.load();
    if (!cine && play && !seen && P.z < ROAD.shore + 1.5 && !C.busy() && Math.abs(wrap(P.yaw - Math.atan2(P.x - SX, P.z - SZ))) < .55) { start(); C.answer('p9'); TOGETHER.call('eye'); }
    if (cine && play) { const c = cine; c.t += dt; if (sound && c.talk !== C.talking()) { c.talk = C.talking(); sound.soft(c.talk ? .55 : 1); } if (sound && c.t < TE.end - .5) { const e = sound.t() - c.t; c.t += clamp(e, -dt * .5, .25); } if (c.t >= TE.end) finish(); }
    const t = cine ? cine.t : seen ? 99 : 0; eyeAt(t, T); const show = t < TE.full + .05; holder.visible = she.twin.visible = show;
    if (t > TE.rise + .5 && ringT < 0 && t < 90) ringT = 0; if (ringT >= 0) ringT += dt; EU.uRing.value.set(ringT > 14 ? -.2 : ringT < 0 ? -1 : ringT, 1);
    if (show) { const up = ease(t, TE.rise, TE.rise + 1.0), arch = ease(t, TE.rise + .3, TE.arms + .2), pu = pull(t), yell = ease(t, TE.scream, TE.scream + .1);
      she.pose(dt, T, { y: height(t), stand: 1 - up, arch, tilt: lerp(1.5708, .16, ease(t, TE.rise + .2, TE.arms + .1)), turn: lerp(1.5708, .72, ease(t, TE.rise - .1, TE.arms - .3)) + .10 * Math.sin((t - TE.arms) * .7) * ease(t, TE.arms, TE.arms + 2), open: ease(t, TE.arms - .5, TE.scream - .05), drift: up, jolt: (C.calm ? .3 : 1) * yell * (.16 + .5 * pu), jaw: t < TE.scream ? .15 * arch : .75 + .25 * pu }); }
  }
  return { G, step, camera() { camera(); if (holder.visible) she.strands(); }, cine: () => !!cine, seen: () => seen, load(s) { seen = !!s; }, skip() { if (!cine || cine.t < 3 || cine.t >= TE.back - 1.2) return; if (sound) { sound.stop(); sound = null; } cine.t = TE.closed - 1.6; }, now: () => cine ? cine.t : null, state: () => cine && +cine.t.toFixed(2), at(t) { if (!cine) start(); if (sound) { sound.stop(); sound = null; } cine.t = t; }, again() { if (cine) return; seen = false; ringT = -1; she.reset(); } };
}
