// heroes2.js: Wren and Rook as one skinned mesh each. Loaded after heroes.js, whose makeHero stays for kind 2.
// Same joints, same pose() and the same fields as before, so nothing else in the game has to know.
const makeHeroOld=makeHero,HERO_TEX={},SKIN_VS=VS.replace('void main(){','attribute vec4 bi,bw;uniform mat4 uB[12];uniform vec2 uLong;\nvoid main(){').replace('vec4 p=vec4(position,1.); vec3 n=normal; vec3 t=tint;','mat4 sk=uB[int(bi.x)]*bw.x+uB[int(bi.y)]*bw.y+uB[int(bi.z)]*bw.z+uB[int(bi.w)]*bw.w;vec3 r0=position;if((bi.x==4.||bi.x==6.)&&r0.y<uLong.y)r0.y-=(uLong.y-r0.y)*uLong.x;vec4 p=sk*vec4(r0,1.);vec3 n=mat3(sk)*normal;vec3 t=tint;');
const HERO_GEO={};function heroGeo(k){if(HERO_GEO[k])return HERO_GEO[k];const d=HERO_DATA[k],B=(s,T)=>{const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new T(a.buffer);},g=new THREE.BufferGeometry(),F=(a,s)=>Float32Array.from(a,v=>v*s),A=(n,a,c)=>g.setAttribute(n,new THREE.BufferAttribute(a,c)),p=F(B(d.p,Int16Array),1e-4),N=p.length/3;
 A('position',p,3);A('normal',F(B(d.n,Int8Array),1/127),3);A('uv',F(B(d.u,Uint16Array),1/65535),2);A('bi',F(B(d.b,Uint8Array),1),4);A('bw',F(B(d.w,Uint8Array),1/255),4);A('tint',new Float32Array(N*3).fill(.72),3);A('sky',new Float32Array(N).fill(.8),1);g.setIndex(new THREE.BufferAttribute(B(d.i,Uint16Array),1));
 const ix=B(d.map,Uint8Array),pal=B(d.pal,Uint8Array),px=new Uint8Array(ix.length*4);for(let i=0;i<ix.length;i++){for(let c=0;c<3;c++)px[i*4+c]=pal[ix[i]*3+c];px[i*4+3]=255;}const t=HERO_TEX[k]=new THREE.DataTexture(px,d.size,d.size);t.flipY=false;t.needsUpdate=true;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.magFilter=t.minFilter=THREE.NearestFilter; FINE.skin(t);t.generateMipmaps=false;return HERO_GEO[k]=g;}
function makeHeroNew(kind){
 const id=kind?'rook':'wren',g=heroGeo(id),J=HERO_DATA[id].J;
 const m=mat(HERO_TEX[id],{raw:1});m.vertexShader=SKIN_VS;m.uniforms.uB={value:Array.from({length:12},()=>new THREE.Matrix4())};m.uniforms.uLong={value:new THREE.Vector2(0,kind?.868:.842)};
 const G=new THREE.Group(),me=new THREE.Mesh(g,m);me.frustumCulled=false;G.add(me);
 const o={},par={hip:null,chest:'hip',head:'chest',upR:'chest',loR:'upR',upL:'chest',loL:'upL',ulR:'hip',llR:'ulR',ulL:'hip',llL:'ulL',x:kind?'chest':'head'},names=['hip','chest','head','upR','loR','upL','loL','ulR','llR','ulL','llL','x'];
 for(const k of ['hip','chest','head','upR','loR','upL','loL','ulR','llR','ulL','llL','x']){const b=o[k]=new THREE.Group(),p=par[k]?J[par[k]]:[0,0,0];b.position.set(J[k][0]-p[0],J[k][1]-p[1],J[k][2]-p[2]);(par[k]?o[par[k]]:G).add(b);}
 const {hip,chest,head}=o,arms=[{up:o.upR,low:o.loR},{up:o.upL,low:o.loL}],legs=[{up:o.ulR,low:o.llR},{up:o.ulL,low:o.llL}],braid=kind?null:o.x,cape=kind?o.x:null,H0=J.hip[1];
 // a lantern with a ring, a cage and a flame
 const lampG=new THREE.Group(),lh=J.hand;lampG.position.set(lh[0]-J.loR[0],lh[1]-J.loR[1],lh[2]-J.loR[2]);o.loR.add(lampG);{const q={},B=k=>q[k]||(q[k]=new Batch()),t={sky:.8,tint:[.30,.24,.15]},s=6;
  beam(B('lampm'),[0,.02,0],[0,-.03,0],.006,.006,5,t);beam(B('lampm'),[0,-.03,0],[0,-.075,0],.016,.062,s,t);beam(B('lampm'),[0,-.075,0],[0,-.085,0],.066,.066,s,t);beam(B('glow'),[0,-.09,0],[0,-.20,0],.036,.044,s,{sky:.8,tint:[1.5,.92,.38]});beam(B('lampm'),[0,-.205,0],[0,-.225,0],.062,.066,s,t);for(let i=0;i<4;i++){const a=i*1.571+.4;beam(B('lampm'),[Math.cos(a)*.054,-.08,Math.sin(a)*.054],[Math.cos(a)*.054,-.21,Math.sin(a)*.054],.005,.005,4,t);}
  if(!MAT.lampm)MAT.lampm=mat(TEX.white,{raw:1});for(const k in q){const a=new THREE.Mesh(q[k].geo(),MAT[k]);a.frustumCulled=false;lampG.add(a);}}
 const qe=new THREE.Quaternion(),eu=new THREE.Euler(),inv=new THREE.Matrix4(),T0=new THREE.Matrix4();
 const S={G,kind,arms,lamp:lampG,eye:J.eye,hand:new THREE.Vector3(),walk:0,k:0,air:0,fly:0,land:9,airT:0,o,
 // a joint turned to these angles, or part of the way there
 bend(b,x,y,z,k=1){qe.setFromEuler(eu.set(x,y,z));if(k>=1)b.quaternion.copy(qe);else b.quaternion.slerp(qe,k);},
 // where the body is after a movement was laid over it
 shift(h,k=1){hip.position.x+=(h[0]-hip.position.x)*k;hip.position.y+=(H0+h[1]-hip.position.y)*k;hip.position.z+=(J.hip[2]+h[2]-hip.position.z)*k;},
 // turns something held in a hand upright, whatever the arm does
 plumb(g,low=o.loR,up=o.upR){g.quaternion.copy(hip.quaternion).multiply(chest.quaternion).multiply(up.quaternion).multiply(low.quaternion).invert();},
 // Everything here is recorded movement (moves.js): standing, a walk, a jog and a sprint that run into each other with the speed, a leap and a landing. Only flying, the lantern arm and aiming are set by hand.
 pose(dt,T,{spd=0,air=false,fly=false,pitch=0,lamp=false,point=0,foot=false,side=false}){
  const e=1-Math.exp(-dt*9),t=Math.sin,run=clamp((spd-3.4)/2.2);S.k+=((fly||air?0:clamp(spd/.7))-S.k)*e;S.fly+=((fly?1:0)-S.fly)*e;S.air+=((air&&!fly?1:0)-S.air)*(1-Math.exp(-dt*13));
  if(air&&!fly)S.airT+=dt;else{if(S.airT>.3)S.land=0;S.airT=0;}S.land+=dt;
  const j=foot?clamp((spd-3.4)/.7):clamp((spd-1.4)/1.4),r=foot?clamp((spd-4.1)/1.2):clamp((spd-3.3)/2),far=foot?lerp(Math.max(1.32,Math.min(spd,3.6)*1.13),4.55,r):spd<2.8?lerp(1.32,2.23,j):lerp(2.23,4.55,r);S.walk+=spd*dt/(far*(1+clamp((spd-5.6)/5)*.45)*(J.hip[1]/.91));const w=S.walk,k=S.k,br=t(T*1.9),W=w*6.2832,m=lerp(lerp(1,1.12,j),1+clamp((spd-5.6)/5)*.15,r);
  S.shift(MOVES.put(o,r>0?'jog':'walk',w,{amp:m}));if(r>0)S.shift(MOVES.put(o,'sprint',w,{mix:r,amp:m}),r);else if(j>0)S.shift(MOVES.put(o,'jog',w,{mix:j}),j);
  if(k<1)S.shift(MOVES.put(o,'stand',T/6,{mix:1-k}),1-k);
  if(S.air>.002){MOVES.put(o,'fall',T/2.5,{mix:S.air});S.shift([0,0,0],S.air);}
  if(S.land<.8){const q=(1-smooth(S.land/.8))*(1-k*.6)*(1-S.fly);S.shift(MOVES.put(o,'land',.1+S.land/1.23,{loop:false,mix:q}),q);}
  if(S.fly>.002){const f=S.fly;S.bend(hip,1.05,0,0,f);S.bend(chest,.02+br*.012,0,0,f);S.bend(head,-.75,0,0,f);legs.forEach((l,i)=>{S.bend(l.up,.12+t(T*2.3+i*2)*.1,0,0,f);S.bend(l.low,.22,0,0,f);});arms.forEach((a,i)=>{S.bend(a.up,i?-2.7:-2.2,0,(i?1:-1)*(.23+br*.01),f);S.bend(a.low,-.16,0,0,f);});S.shift([0,0,0],f);}
  head.rotateX(clamp(-pitch*.7,-.6,.6)-.24*(1-k)*(1-S.air)*(1-S.fly));if(k<.1)head.rotateY(t(T*.43)*.12);
  if(lamp){const h=1-S.fly;S.bend(o.upR,-.55+br*.02+t(W)*.05*k,0,-.06,h);S.bend(o.loR,-.85,0,0,h);if(side){S.bend(o.upR,-.22+br*.02+t(W)*.06*k,0,-.46,h);S.bend(o.loR,-.34,0,-.62,h);}lampG.scale.setScalar(side?1.45:1);}
  if(point>0){const h=clamp(point*3);S.bend(o.upL,-1.5-pitch,0,.05,h);S.bend(o.loL,0,0,0,h);}
  if(braid){braid.rotation.x=-head.rotation.x*.8+.05+k*.18+run*k*.4-S.fly*.9+S.air*.5;braid.rotation.z=t(W)*.16*k+t(T*1.3)*.03;}if(cape)cape.rotation.x=k*.1+run*k*.34+S.air*.4+S.fly*.22+t(T*1.7)*.02+t(W*2)*.03*k;
  lampG.visible=lamp;if(lamp){S.plumb(lampG);lampG.rotateX(t(W*2)*.12*k+t(T*1.4)*.03);}S.sync();},
 sync(){G.updateMatrixWorld(true);S.hand.setFromMatrixPosition(lampG.matrixWorld);inv.copy(G.matrixWorld).invert();names.forEach((n,i)=>{m.uniforms.uB.value[i].multiplyMatrices(inv,o[n].matrixWorld).multiply(T0.makeTranslation(-J[n][0],-J[n][1],-J[n][2]));});}};
 // the shape of the hands: 0 to 1
 S.long=k=>{m.uniforms.uLong.value.x=k;};
 // drawn as distance from a light at w.xyz that reaches w.w metres (signs.js)
 S.cast=w=>{const pull=S.pull={value:0},F='uniform vec4 w;uniform float pull;varying vec3 q;void main(){float d=clamp((length(q-w.xyz)-pull)/w.w,0.,.999)*255.;gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);}',M=(vs,u)=>new THREE.ShaderMaterial({uniforms:{...u,w,pull},side:THREE.DoubleSide,fragmentShader:F,vertexShader:vs});me.material=M('attribute vec4 bi,bw;uniform mat4 uB[12];uniform vec2 uLong;varying vec3 q;void main(){mat4 k=uB[int(bi.x)]*bw.x+uB[int(bi.y)]*bw.y+uB[int(bi.z)]*bw.z+uB[int(bi.w)]*bw.w;vec3 r0=position;if((bi.x==4.||bi.x==6.)&&r0.y<uLong.y)r0.y-=(uLong.y-r0.y)*uLong.x;vec4 a=modelMatrix*k*vec4(r0,1.);q=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}',{uB:m.uniforms.uB,uLong:m.uniforms.uLong});const L=M('varying vec3 q;void main(){vec4 a=modelMatrix*vec4(position,1.);q=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}',{});lampG.traverse(o=>{if(o.isMesh)o.material=L;});};
 // flat black, for the shapes behind the glass
 S.shade=c=>{const k=new THREE.Color(c);me.material=new THREE.ShaderMaterial({uniforms:{uB:m.uniforms.uB,uLong:m.uniforms.uLong},vertexShader:'attribute vec4 bi,bw;uniform mat4 uB[12];uniform vec2 uLong;void main(){vec3 r0=position;if((bi.x==4.||bi.x==6.)&&r0.y<uLong.y)r0.y-=(uLong.y-r0.y)*uLong.x;mat4 k=uB[int(bi.x)]*bw.x+uB[int(bi.y)]*bw.y+uB[int(bi.z)]*bw.z+uB[int(bi.w)]*bw.w;gl_Position=projectionMatrix*modelViewMatrix*k*vec4(r0,1.);}',fragmentShader:`void main(){gl_FragColor=vec4(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)},1.);}`});lampG.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshBasicMaterial({color:c});});};
 return S;}
makeHero=k=>k===2?makeHeroOld(2):makeHeroNew(k);
