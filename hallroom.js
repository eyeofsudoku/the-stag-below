// hallroom.js: the stone of the great hall in level 2 and the black stuff that runs over it. hall.js holds the scene that plays in it.
// Shape and light come from hall.bin: a few pieces (one bay, one pier, the ends) that are set up again and again, and for each place how much light of the windows and of the round opening arrives there, worked out in advance.
// How thick the black stuff lies is drawn into two pictures first (HF.wall: along the walls, HF.flat: floor and vault, seen from above); the stone swells by them and shines by their slope.
function makeHallRoom({ renderer, G, HU, own, HX, HY, SX, SZ }) {
  const V3 = THREE.Vector3, V2 = THREE.Vector2, fresh = typeof FRESH === 'undefined' ? '' : FRESH, PER = 36, HIGH = 24, half = THREE.HalfFloatType;
  const K = { uOz: { value: 0 }, uDay: { value: new V3() }, uSunC: { value: new V3() }, uTopC: { value: new V3() }, uAir: { value: new V3() }, uPane: { value: new V3() }, uBeam: { value: new V3() }, uCreep: { value: 0 }, uShineOn: U.uShine, uTime: U.uTime };

  /* ---------- how thick it lies ---------- */
  const NOISE = `
  float h1(float n){ return fract(sin(n*127.1)*43758.545); } float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float n1(float x){ float i=floor(x),f=x-i; f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
  float n2(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y); }
  float smax(float a,float b,float k){ float h=clamp(.5+.5*(a-b)/k,0.,1.); return mix(b,a,h)+k*h*(1.-h); }`;
  const pass = (w, h, wrap, body) => { const rt = new THREE.WebGLRenderTarget(w, h, { type: half, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: wrap, depthBuffer: false }), m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: K, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 v; uniform float uOz,uCreep;' + NOISE + body }), s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return { rt, s }; };
  // Along a wall: v.x goes round (repeats after ${PER} m), v.y is the depth below the crown. A thin skin with folds comes first, ropes of three sizes run ahead of it, each with a heavy end.
  const wallP = pass(1536, 1024, THREE.RepeatWrapping, `
  float loopN(float c,float k,float s){ float n=floor(${PER}.*k+.5),x=c/${PER}.*n,i=floor(x),f=x-i; f=f*f*(3.-2.*f); return mix(h1(mod(i,n)+s),h1(mod(i+1.,n)+s),f); }
  float loop2(vec2 p,float k,float s){ float n=floor(${PER}.*k+.5),x=p.x/${PER}.*n,i=floor(x),f=x-i,j=floor(p.y),g=p.y-j; f=f*f*(3.-2.*f); g=g*g*(3.-2.*g); return mix(mix(h2(vec2(mod(i,n)+s,j)),h2(vec2(mod(i+1.,n)+s,j)),f),mix(h2(vec2(mod(i,n)+s,j+1.)),h2(vec2(mod(i+1.,n)+s,j+1.)),f),g); }
  float ropes(vec2 q,float N,float sd,float T,float lo,float hi,float t){ float W=${PER}./N,a=0.; for(int k=-1;k<2;k++){ float i=floor(q.x/W)+float(k),e=mod(i,N)+sd,r1=h1(e),r2=h1(e+.37),r3=h1(e+.71),r4=h1(e+.13);
      float L=25.*(uOz*mix(lo,hi,r2*r2)-.05-.07*r3); if(L<.05) continue;
      float w=W*mix(.15,.33,r4)*(.75+.5*n1(q.y*.9/sqrt(W)+r1*90.-t*.5)),tip=exp(-pow((L-q.y-w)/(1.7*w+.05),2.)); w*=mix(.62,1.,exp(-q.y*.12))+.50*tip; float x=(i+.5+(r1-.5)*.7)*W+(n1(q.y*.33/sqrt(W)+r3*50.)-.5)*W*.75,dx=(q.x-x)/w,dy=max(q.y-L+w,0.)/w,d=1.-dx*dx-dy*dy*.6; if(d<=0.) continue; a=smax(a,sqrt(d)*min(w,.62)*T*(1.+.35*tip),.03); } return a; }
  void main(){ vec2 q=vec2(v.x*${PER}.,v.y*${HIGH}.); float t=uCreep;
    float L=25.*(uOz*(.42+.62*loopN(q.x,.30,3.)+.38*loopN(q.x,1.1,9.)+.16*loopN(q.x,3.,5.))-.10),g=L-q.y,film=0.;
    if(g>0.){ float wv=(loop2(vec2(q.x,q.y*.35),.5,40.)-.5)*1.6; vec2 p=vec2(mod(q.x+wv,${PER}.),q.y); float a=loop2(vec2(p.x,p.y*.16-t*.22),1.6,60.),b=loop2(vec2(p.x,p.y*.30-t*.40),4.2,80.),fold=loop2(vec2(p.x,p.y*1.5-t*.6+2.*loop2(vec2(p.x,p.y*.2),.8,20.)),.7,95.); film=(.035+.13*a*a+.055*b*b+.07*fold*fold*a)*smoothstep(0.,.55,g)+.05*exp(-g*g*9.)*smoothstep(0.,.08,g); }
    float r=ropes(q,12.,11.,.62,.34,1.55,t); r=smax(r,ropes(q,30.,211.,.72,.30,1.75,t),.04); r=smax(r,ropes(q,84.,411.,.85,.26,2.05,t*1.4),.02);
    float h=film>0.?smax(film,r,.05):r; gl_FragColor=vec4(max(h,0.),0.,0.,1.); }`);
  // Floor (r) and vault (g), 44 x 60 m from above. It comes in from the walls and spreads from the feet of the piers; on the floor bubbles rise.
  const flatP = pass(768, 1024, THREE.ClampToEdgeWrapping, `
  void main(){ vec2 q=(v-.5)*vec2(44.,60.),w=vec2(q.x,q.y); float t=uCreep,wall=min(22.-abs(q.x),30.-abs(q.y)),pz=abs(mod(q.y+24.+4.5,9.)-4.5),px=abs(abs(q.x)-10.5),dp=abs(q.y)<33.?length(vec2(px,pz))-1.7:9.;
    float e=n2(q*.45)*4.+n2(q*1.3)*1.7+n2(q*3.7)*.45, g=smax((uOz-.72)*34.-wall-e,(uOz-.80)*17.-dp-e*.75,1.2),h=0.;
    if(g>0.){ h=.085*(1.-exp(-g*3.))+.045*exp(-pow((g-.25)*3.5,2.)); vec2 p=q+vec2(n2(q*.5+t*.05),n2(q*.5+7.-t*.04))*2.; h+=(.055*n2(p*.9+t*.07)+.030*n2(p*2.3-t*.12))*smoothstep(0.,1.5,g);
      for(int k=0;k<2;k++){ float S=k==0?1.9:.95; vec2 c=floor(q/S),f=q/S-c-.5; float r=h2(c+float(k)*17.),y=fract(t*(.05+.07*r)+r*7.),R=(.10+.20*r)*smoothstep(0.,.7,y)*(1.-smoothstep(.93,.96,y)); vec2 o=(vec2(h2(c+3.),h2(c+9.))-.5)*.4; float d=1.-dot(f-o,f-o)/(R*R+1e-5); if(d>0.&&r>.35) h+=sqrt(d)*R*S*.55*smoothstep(1.,2.5,g); } }
    float e2=n2(q*.5+40.)*5.+n2(q*1.6+9.)*2.+n2(q*4.)*.6,u=uOz*30.-min(wall,dp*.9+2.2)-e2,b=0.; if(u>0.){ float c=n2(q*.9+3.),d=n2(q*1.6+t*.05); b=.05*(1.-exp(-u*2.))+.05*exp(-pow((u-.3)*2.8,2.))+(.26*c*c*c+.04*d)*smoothstep(0.,3.,u); }
    gl_FragColor=vec4(h,b,0.,1.); }`);

  /* ---------- what everything here shines with ---------- */
  const SHINE = NOISE + `
  uniform float uOz,uTime,uFar,uShineOn; uniform vec3 uDay,uSunC,uTopC,uAir,uPane,uBeam,uFogIn; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}];
  const vec2 AX=vec2(${SX.toFixed(1)},${SZ.toFixed(1)});
  float st(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); }
  float pane(float z,float y,float s){ float w=abs(mod(z+118.,9.)-4.5); return st(1.25+s,1.25-s,w)*smoothstep(6.6-s,6.6+s,y)*st(s,-s,y-13.6-1.9*sqrt(max(0.,1.-min(1.,w/1.25)))); }
  // what a ray from p along r meets: tall windows, the rose, the pillar of light, dim stone
  vec3 mirror(vec3 p,vec3 r,float s){ float tx=((r.x>0.?${(HX + 22).toFixed(1)}:${(HX - 22).toFixed(1)})-p.x)/(abs(r.x)<1e-4?1e-4:r.x),tz=((r.z>0.?-58.:-118.)-p.z)/(abs(r.z)<1e-4?1e-4:r.z),t=min(tx,tz); vec3 q=p+r*t; float y=q.y-(${HY.toFixed(1)}),b=.12+s*t;
    vec3 c=(uDay*.0035+uAir*.4+uTopC*.0009)*mix(.35,1.,smoothstep(-.3,.5,r.y)); float l=0.; if(tx<tz) l=pane(q.z,y,b)*min(1.,1.3/(b+.9)); else if(r.z<0.){ float d=length(vec2(q.x-${HX.toFixed(1)},y-15.4)); l=st(5.2+b,5.2-b,d)*(.55+.45*smoothstep(-.4,.4,sin(atan(q.x-${HX.toFixed(1)},y-15.4)*12.)*(d-1.))); }
    c+=uPane*l*(1.-smoothstep(.35,1.25,uOz+.02*(y-10.)));
    vec2 a=AX-p.xz; float k=dot(r.xz,r.xz),u=max(dot(a,r.xz)/max(k,1e-4),0.); vec3 e=p+r*u; float d=length(e.xz-AX),w=1.5+s*u*1.2; c+=uBeam*exp(-d*d/(w*w))*(1.6/w)*smoothstep(-1.,1.5,e.y-(${HY.toFixed(1)}))*st(34.,28.,e.y); return c; }
  vec3 lamps(vec3 p,vec3 n,vec3 v,float gl,float k){ vec3 c=vec3(0.); for(int i=0;i<7;i++){ vec3 d=uLP[i].xyz-p; float r=length(d),a=max(0.,1.-r/uLP[i].w); if(a<=0.||uLC[i].r<.003) continue; float s=max(dot(n,normalize(d/max(r,.01)+v)),0.); c+=uLC[i]*uLC[i]*a*(pow(s,gl)*k+pow(s,gl*.18)*k*.03); } return c; }
  vec3 tar(vec3 p,vec3 n,vec3 v,float h){ float nv=max(dot(n,v),0.),f=.045+.955*pow(1.-nv,5.); vec3 r=reflect(-v,n); r=normalize(r); vec3 c=vec3(.0008,.0007,.0009)+(uDay*.0003+uAir*.02+uTopC*.00015)*(.5+.5*n.y)+mirror(p,r,.05)*f*1.9+lamps(p,n,v,160.,.9)*.8; return c+vec3(.055,.018,.008)*dot(uDay*.010+uTopC*.004,vec3(.33))*exp(-h*30.); }
  vec3 out_(vec3 c,vec3 w){ c=1.-exp(-max(c-.0012,0.)*1.6); c=pow(c,vec3(.4545)); float d=length(w-cameraPosition),f=1.-pow(1.-clamp((d-4.)/(uFar*1.5-4.),0.,1.),1.6); return mix(c,uFogIn,f*.85); }`;

  /* ---------- stone ---------- */
  const T0 = new THREE.DataTexture(new Uint8Array(4), 1, 1), tex = { tCol: { value: null }, tNor: { value: null }, tWall: { value: wallP.rt.texture }, tFlat: { value: flatP.rt.texture } };
  const VSH = `attribute vec2 oct,msk; attribute vec4 lit,dir; varying vec3 vW,vN,vL,vD; varying vec2 vU; varying vec3 vC; flat varying float vM,vK; varying float vA,vT; varying vec2 vG;` + NOISE + `
  uniform sampler2D tWall,tFlat; uniform float uAx;
  vec3 un(vec2 e){ vec3 v=vec3(e,1.-abs(e.x)-abs(e.y)); if(v.z<0.) v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.); return normalize(v); }
  void main(){ float uSide=modelMatrix[0][0]<0.?-1.:1.; vec3 uCen=modelMatrix[3].xyz; float mk=floor(msk.x*255.+.5); vM=floor(mk/8.); vK=mk-vM*8.; vT=msk.y*255./180.; vec4 w=modelMatrix*vec4(position,1.); vec3 n=un(oct),s=vec3(modelMatrix[0][0],1.,modelMatrix[2][2]); n=normalize(n/s); vN=n; vU=vK>3.5&&abs(vT-1.)<.004?w.xz*vec2(1.,-1.)/4.4:uv;
    vec3 L=pow(lit.xyz,vec3(2.5))/10.; vL=vec3(uSide>0.?L.x:L.y,L.z/(1.+4.*L.z),0.); vA=lit.w; vD=un(dir.xy)*vec3(uSide,1.,1.);
    vec2 c=vec2(0.); if(vK<1.5) c=vec2(uAx>.5?w.x:w.z*uSide,${(HY + 24).toFixed(1)}-w.y); else if(vK<2.5){ vec2 q=w.xz-uCen.xz; c=vec2(abs(atan(q.y,q.x*uSide))*1.45+uCen.z*2.3+uSide*7.,${(HY + 16.2).toFixed(1)}-w.y); } else c=w.xz-vec2(${HX.toFixed(1)},-88.);
    vC=vec3(c,0.); vG=vec2(.72+.5*(n2(w.xz*.23+w.y*.31)*.6+n2(vec2(w.x+w.z,w.y)*.9)*.4),vK>.5&&vK<1.5?n2(vec2(c.x*2.6,c.y*.13))*n2(vec2(c.x*.8,c.y*.05+5.)):0.); float h=0.; if(vK>.5&&vK<2.5) h=textureLod(tWall,c/vec2(${PER}.,${HIGH}.),0.).r; else if(vK>2.5){ vec4 q=textureLod(tFlat,c/vec2(44.,60.)+.5,0.); h=vK<3.5?q.g:q.r; }
    if(vK>2.5&&vK<3.5) w.y-=h*.9; else w.xyz+=n*h*(vK<1.5?.9:.8); vC.z=h; if(vK>3.5&&abs(vT-1.)<.004&&length(w.xz-vec2(${SX.toFixed(1)},${SZ.toFixed(1)}))<5.2) w.y-=.05+h; /* under the round pavement */ vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const FSH = `precision highp sampler2DArray; uniform sampler2DArray tCol,tNor; uniform sampler2D tWall,tFlat; varying vec3 vW,vN,vL,vD; varying vec2 vU; varying vec3 vC; flat varying float vM,vK; varying float vA,vT; varying vec2 vG;` + SHINE + `
  float thick(vec2 c){ if(vK<.5) return 0.; if(vK<2.5) return c.y<0.?texture2D(tWall,vec2(c.x/${PER}.,.002)).r:texture2D(tWall,c/vec2(${PER}.,${HIGH}.)).r; vec4 q=texture2D(tFlat,c/vec2(44.,60.)+.5); return vK<3.5?q.g:q.r; }
  void main(){ 
    vec3 N=normalize(vN),V=normalize(cameraPosition-vW),a=dFdx(vW),b=dFdy(vW),r1=cross(b,N),r2=cross(N,a); float D=dot(a,r1),sD=sign(D); vec2 ux=dFdx(vU),uy=dFdy(vU),cx=dFdx(vC.xy),cy=dFdy(vC.xy);
    float h=0.; vec2 g=vec2(0.); if(vK>.5&&uOz>.001){ h=thick(vC.xy); float e=vK<2.5?.03:.06; g=vec2(thick(vC.xy+vec2(e,0.))-thick(vC.xy-vec2(e,0.)),thick(vC.xy+vec2(0.,e))-thick(vC.xy-vec2(0.,e)))/(2.*e); }
    float cov=smoothstep(.004,.022,h); vec3 c=vec3(0.),nor=vec3(0.);
    if(vM>3.5&&vM<4.5){ vec2 q=fract(vU*vec2(9.,6.5)); float lead=min(min(q.x,1.-q.x),min(q.y,1.-q.y)); c=uPane*(.80+.35*h2(floor(vU*vec2(9.,6.5)))+.25*(n2(vU*14.)-.5))*mix(1.,smoothstep(.02,.07,lead),.75*(1.-smoothstep(.10,.5,length(fwidth(vU))*8.)))*1.15; }
    else if(cov<.995){ float ly=vM>4.5?2.:vM; vec3 t=textureGrad(tCol,vec3(vU,ly),ux,uy).rgb,q=textureGrad(tNor,vec3(vU,ly),ux,uy).rgb; t*=t; nor=vec3(q.xy*2.-1.,0.); vec2 sl=-nor.xy/sqrt(max(1.-dot(nor.xy,nor.xy),.05)); float far=length(a)+length(b); // slope of the relief, metres per metre
      vec2 dh=vec2(dot(sl,ux),dot(sl,uy))*4.*(vM>4.5?.3:1.25); vec3 n=abs(D)*N-sD*(dh.x*r1+dh.y*r2); n=dot(n,n)>1e-24?normalize(n):N; if(dot(n,V)<.0) n=normalize(n-V*dot(n,V)*1.02);
      vec3 al=t*vT*vG.x; al*=mix(vec3(.50,.50,.52),vec3(1.),smoothstep(.08,.55,vA)); al*=1.-.75*smoothstep(.28,.62,vG.y); if(vM>4.5) al=vec3(.030,.024,.022)*(1.6*vG.x-.55);
      float damp=smoothstep(.0,.05,uOz>.001&&vK>.5?max(h,max(thick(vC.xy-vec2(0.,.45)),thick(vC.xy-vec2(.12,.20)))):0.); al*=1.-.62*damp; float ro=q.z*(1.-.55*damp);
      float ds=max(dot(vD,N),0.),dy=.30+.70*max(dot(vD,n),0.),d0=.30+.70*ds; vec3 up=normalize(vec3(AX.x,${(HY + 24).toFixed(1)},AX.y)-vW); float tp=(.25+.75*max(dot(up,n),0.))/(.25+.75*max(dot(up,N),0.));
      vec3 li=uDay*vL.x*clamp(dy/d0,.35,1.9)*(1.+.35*(n.y-N.y))+uTopC*vL.y*clamp(tp,.35,2.)+uAir*(.12+.88*vA)*(.75+.25*n.y+.5*(n.y-N.y));
      if(uSunC.r>.002){ vec3 S=vec3(-.8913,.4457,-.0980); float cs=dot(n,S); if(cs>0.&&dot(N,S)>-.05){ float u=(${(HX - 22.62).toFixed(2)}-vW.x)/S.x; if(u>.4){ vec3 p=vW+S*u; float s=.02+u*.006; li+=uSunC*cs*pane(p.z,p.y-(${HY.toFixed(1)}),s)*(1.-.8*st(.06+s,.03,abs(mod(p.z+118.,9.)-4.5)))*step(vW.y,${(HY + 13).toFixed(1)}); } } }
      float gl=mix(10.,120.,(1.-ro)*(1.-ro)),kk=(.10+.9*(1.-ro))*.25*(.3+.7*vA); vec3 sp=vec3(0.); bool wet=uShineOn>.5&&far<.4;
      for(int i=0;i<7;i++){ vec3 d=uLP[i].xyz-vW; float r2=dot(d,d),R=uLP[i].w; if(r2>R*R||uLC[i].r<.003) continue; float r=sqrt(r2),k=1.-r/R; d/=max(r,.01); if(i>0) li+=uLC[i]*uLC[i]*k*k*(.25+.75*max(dot(n,d),0.))*(i<3?.30:.7)*(.35+.65*vA); if(wet) sp+=uLC[i]*uLC[i]*k*pow(max(dot(n,normalize(d+V)),0.),gl); }
      c=al*li+sp*kk; if(wet&&(vM>.5&&vM<1.5||damp>.1)){ vec3 m=normalize(mix(n,N,.55)); float w=(.03+.8*pow(1.-max(dot(m,V),0.),4.))*(1.-ro)*1.5*(.3+.7*vA); if(w>.012) c+=mirror(vW,reflect(-V,m),.06+.22*ro)*w; } }
    if(cov>.003){ vec2 dh=vec2(dot(g,cx),dot(g,cy)); vec3 n=abs(D)*N-sD*(dh.x*r1+dh.y*r2); n=dot(n,n)>1e-24?normalize(n):N; if(dot(n,V)<.02) n=normalize(n+V*(.04-dot(n,V))); vec3 k=tar(vW,n,V,h)*(.45+.55*vA); c=mix(c,k,cov); }
    gl_FragColor=vec4(out_(c,vW),1.); }`;
  const base = { ...HU, ...K, ...tex }, stone = ax => { const m = new THREE.ShaderMaterial({ uniforms: { ...base, uAx: { value: ax } }, vertexShader: VSH, fragmentShader: FSH, side: THREE.DoubleSide }); return m; }, sides = stone(0), ends = stone(1); // few materials, so that what is near is drawn first and hides the rest

  /* ---------- threads that hang from the vault and the capitals, and drops that let go ---------- */
  const drips = (() => { const g = new THREE.InstancedBufferGeometry(), S = 8, R = 22, p = [], ix = []; for (let j = 0; j <= R; j++) for (let i = 0; i <= S; i++) { p.push(Math.cos(i / S * 6.28319), j / R, Math.sin(i / S * 6.28319)); if (j && i) { const k = j * (S + 1) + i; ix.push(k - 1, k - S - 2, k, k, k - S - 2, k - S - 1); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
    const A = [], B2 = [], add = (x, y, z, l, s, on) => { const i = A.length / 4; A.push(x, y, z, l); B2.push(s, hash(i, 1, 771), hash(i, 2, 771), on); }, zs = [-64, -73, -82, -91, -100, -109], arch = u => Math.sqrt(Math.max(0, 1.55 ** 2 - (u + .55) ** 2)) / Math.sqrt(2.1);
    for (const z of zs) for (const s of [-1, 1]) { for (let k = 0; k < 9; k++) { const a = hash(k, z, 773) * 6.283, r = 1.62; add(HX + s * 10.5 + Math.cos(a) * r, HY + 13.38, z + Math.sin(a) * r, .5 + hash(k, z + s, 774) * 2.6, .035 + .06 * hash(k, z + s, 775) ** 2, .30 + .3 * hash(k, z, 776)); }
      for (let k = 0; k < 7; k++) { const u = hash(k, z + s, 781) * .92, d = hash(k, z, 782) < .5; if (d) add(HX + s * 10.5 * u, HY + 13.2 + 10.4 * arch(u), z, .4 + hash(k, z + s, 783) * 2.8, .03 + .055 * hash(k, z + s, 784) ** 2, .45 + .35 * (1 - u)); else add(HX + s * 10.5, HY + 13.15 + 10.4 * arch(u), z - 4.5 + (hash(k, z, 785) < .5 ? -1 : 1) * 4.5 * u, .4 + hash(k, z + s, 783) * 2.4, .03 + .055 * hash(k, z + s, 784) ** 2, .4 + .3 * (1 - u)); }
      for (let k = 0; k < 5; k++) add(HX + s * 21.72, HY + 5.1, z - 4.5 + (hash(k, z + s, 786) - .5) * 7.4, .2 + hash(k, z + s, 787) * .9, .025 + .035 * hash(k, z, 788), .8 + .3 * hash(k, z + s, 789)); }
    g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(B2), 4)); g.instanceCount = A.length / 4;
    const m = new THREE.ShaderMaterial({ uniforms: base, vertexShader: `attribute vec4 a,b; uniform float uOz,uCreep; varying vec3 vW,vN; void main(){ float on=clamp((uOz-b.w)*3.2,0.,1.),T=5.+7.*b.y,ph=fract(uCreep/T+b.z),grow=min(ph/.78,1.),fall=max(ph-.78,0.)*T; float y=position.y,L=a.w*on*(fall>0.?mix(1.,.45,min(1.,fall*2.5)):mix(.45,1.,grow*grow)),r=b.x*on; vec3 c=a.xyz; float rad,yy;
      float bulb=r*mix(.7,1.5,grow)*(fall>0.?mix(1.5,.7,min(1.,fall*2.5))/1.5:1.);
      if(y<.62){ float k=y/.62; yy=-L*k; rad=r*(1.6*exp(-k*9.)+.28+.10*sin(k*17.+b.y*9.)); rad=mix(rad,bulb*sqrt(max(0.,1.-pow((k-.94)/.06,2.))),smoothstep(.86,.95,k)); if(k>.995) rad=0.; }
      else { float k=(y-.64)/.36; k=clamp(k,0.,1.); float d=r*1.35*step(.0001,fall),go=L*0.+a.w*on+4.9*fall*fall; yy=-go+d*1.9*(1.-2.*k)*(1.+fall*.8); rad=d*sqrt(max(0.,1.-pow(2.*k-1.,2.)))*(1.-.35*(1.-k)); if(c.y+yy<${(HY + .03).toFixed(2)}) { rad=0.; yy=${HY.toFixed(1)}-c.y; } }
      vec3 p=c+vec3(position.x*rad,yy,position.z*rad); vN=normalize(vec3(position.x,y<.62?.1:(.5-(y-.64)/.36)*1.6,position.z)); vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: 'varying vec3 vW,vN;' + SHINE + 'void main(){ vec3 n=normalize(vN),v=normalize(cameraPosition-vW); gl_FragColor=vec4(out_(tar(vW,n,v,.08),vW),1.); }', side: THREE.DoubleSide });
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; G.add(me); return me; })();

  /* ---------- fetch and set up ---------- */
  const room = { ready: false, K, drips, triangles: 0 }; let busy = null;
  const load = () => busy || (busy = (async () => { const names = ['wall', 'flag', 'dress', 'web'], pic = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'hall-' + n + '.webp' + fresh; });
    const [buf, ...pics] = await Promise.all([fetch('hall.bin' + fresh).then(r => { if (!r.ok) throw Error('hall.bin'); return r.arrayBuffer(); }), ...names.map(pic), ...names.map(n => pic(n + '-n'))]);
    const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d', { willReadFrequently: true }), pack = async list => { const d = new Uint8Array(S * S * 16); for (let i = 0; i < 4; i++) { cx.save(); cx.translate(0, S); cx.scale(1, -1); cx.drawImage(list[i], 0, 0); cx.restore(); d.set(cx.getImageData(0, 0, S, S).data, i * S * S * 4); await new Promise(r => setTimeout(r)); } const t = new THREE.DataArrayTexture(d, S, S, 4); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
    tex.tCol.value = await pack(pics.slice(0, 4)); tex.tNor.value = await pack(pics.slice(4));
    const hl = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), o = 4 + hl, U2 = {};
    for (const [k, u] of Object.entries(J.units)) { const q = new Uint16Array(buf, o + u.p, u.n * 3), p = new Float32Array(u.n * 3), t = new Int16Array(buf, o + u.u, u.n * 2), w = new Float32Array(u.n * 2); for (let i = 0; i < u.n * 3; i++) p[i] = u.lo[i % 3] + q[i] / 65535 * u.sc[i % 3]; for (let i = 0; i < u.n * 2; i++) w[i] = t[i] / 2048; const A = (a, n, z) => new THREE.BufferAttribute(a, n, z); U2[k] = { n: u.n, position: A(p, 3), uv: A(w, 2), oct: A(new Int8Array(buf, o + u.o, u.n * 2), 2, true), msk: A(new Uint8Array(buf, o + u.m, u.n * 2), 2, true), index: A(new Uint16Array(buf, o + u.i, u.t), 1) }; }
    for (const [k, x, y, z, s, at] of J.places) { const u = U2[k], g = new THREE.BufferGeometry(); for (const n of ['position', 'uv', 'oct', 'msk']) g.setAttribute(n, u[n]); g.setIndex(u.index); const ib = new THREE.InterleavedBuffer(new Uint8Array(buf, o + at, u.n * 8), 8), id = new THREE.InterleavedBuffer(new Int8Array(buf, o + at, u.n * 8), 8); g.setAttribute('lit', new THREE.InterleavedBufferAttribute(ib, 4, 0, true)); g.setAttribute('dir', new THREE.InterleavedBufferAttribute(id, 4, 4, true)); g.computeBoundingSphere(); g.boundingSphere.radius += .6;
      for (const m of [1, -1]) { const me = new THREE.Mesh(g, k === 'rose' || k === 'front' ? ends : sides); me.scale.set(m, 1, s); me.position.set(HX + m * x, HY + y, z); me.updateMatrixWorld(); me.matrixAutoUpdate = false; G.add(me); room.triangles += u.index.count / 3; } }
    room.ready = true; })().catch(e => { console.warn('hall', e); busy = null; }));
  // draw the two pictures of the black stuff; only when something in them has changed
  let was = -1, last = -1; const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  room.flow = (oz, t, live) => { K.uOz.value = oz; K.uCreep.value = t; drips.visible = oz > .3 && room.ready; if (!room.ready || oz < .001 && was < .001 && was >= 0) return; if (was >= 0 && Math.abs(t - last) < (live ? .03 : U.uShine.value > .5 ? .24 : 1e9)) return; was = oz; last = t; const r0 = renderer.getRenderTarget(); for (const p of [wallP, flatP]) { renderer.setRenderTarget(p.rt); renderer.render(p.s, cam2); } renderer.setRenderTarget(r0); };
  room.load = load; return room;
}
