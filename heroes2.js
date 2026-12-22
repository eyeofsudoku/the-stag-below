// heroes2.js: Wren and Rook as one skinned mesh each. Loaded after heroes.js, whose makeHero stays for kind 2.
// Same joints, same pose() and the same fields as before, so nothing else in the game has to know.
const makeHeroOld=makeHero,HERO_TEX={},SKIN_VS=VS.replace('void main(){','attribute vec4 bi,bw;uniform mat4 uB[12];\nvoid main(){').replace('vec4 p=vec4(position,1.); vec3 n=normal; vec3 t=tint;','mat4 sk=uB[int(bi.x)]*bw.x+uB[int(bi.y)]*bw.y+uB[int(bi.z)]*bw.z+uB[int(bi.w)]*bw.w;vec4 p=sk*vec4(position,1.);vec3 n=mat3(sk)*normal;vec3 t=tint;');
const HERO_GEO={};function heroGeo(k){if(HERO_GEO[k])return HERO_GEO[k];const d=HERO_DATA[k],B=(s,T)=>{const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new T(a.buffer);},g=new THREE.BufferGeometry(),F=(a,s)=>Float32Array.from(a,v=>v*s),A=(n,a,c)=>g.setAttribute(n,new THREE.BufferAttribute(a,c)),p=F(B(d.p,Int16Array),1e-4),N=p.length/3;
 A('position',p,3);A('normal',F(B(d.n,Int8Array),1/127),3);A('uv',F(B(d.u,Uint16Array),1/65535),2);A('bi',F(B(d.b,Uint8Array),1),4);A('bw',F(B(d.w,Uint8Array),1/255),4);A('tint',new Float32Array(N*3).fill(.72),3);A('sky',new Float32Array(N).fill(.8),1);g.setIndex(new THREE.BufferAttribute(B(d.i,Uint16Array),1));
 const ix=B(d.map,Uint8Array),pal=B(d.pal,Uint8Array),px=new Uint8Array(ix.length*4);for(let i=0;i<ix.length;i++){for(let c=0;c<3;c++)px[i*4+c]=pal[ix[i]*3+c];px[i*4+3]=255;}const t=HERO_TEX[k]=new THREE.DataTexture(px,d.size,d.size);t.flipY=false;t.needsUpdate=true;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return HERO_GEO[k]=g;}
function makeHeroNew(kind){
 const id=kind?'rook':'wren',g=heroGeo(id),J=HERO_DATA[id].J;
 const m=mat(HERO_TEX[id],{raw:1});m.vertexShader=SKIN_VS;m.uniforms.uB={value:Array.from({length:12},()=>new THREE.Matrix4())};
 const G=new THREE.Group(),me=new THREE.Mesh(g,m);me.frustumCulled=false;G.add(me);
 const o={},par={hip:null,chest:'hip',head:'chest',upR:'chest',loR:'upR',upL:'chest',loL:'upL',ulR:'hip',llR:'ulR',ulL:'hip',llL:'ulL',x:kind?'chest':'head'},names=['hip','chest','head','upR','loR','upL','loL','ulR','llR','ulL','llL','x'];
 for(const k of ['hip','chest','head','upR','loR','upL','loL','ulR','llR','ulL','llL','x']){const b=o[k]=new THREE.Group(),p=par[k]?J[par[k]]:[0,0,0];b.position.set(J[k][0]-p[0],J[k][1]-p[1],J[k][2]-p[2]);(par[k]?o[par[k]]:G).add(b);}
 const {hip,chest,head}=o,arms=[{up:o.upR,low:o.loR},{up:o.upL,low:o.loL}],legs=[{up:o.ulR,low:o.llR},{up:o.ulL,low:o.llL}],braid=kind?null:o.x,cape=kind?o.x:null,H0=J.hip[1];
 // a lantern with a ring, a cage and a flame
 const lampG=new THREE.Group(),lh=J.hand;lampG.position.set(lh[0]-J.loR[0],lh[1]-J.loR[1],lh[2]-J.loR[2]);o.loR.add(lampG);{const q={},B=k=>q[k]||(q[k]=new Batch()),t={sky:.8,tint:[.30,.24,.15]},s=6;
  beam(B('lampm'),[0,.02,0],[0,-.03,0],.006,.006,5,t);beam(B('lampm'),[0,-.03,0],[0,-.075,0],.016,.062,s,t);beam(B('lampm'),[0,-.075,0],[0,-.085,0],.066,.066,s,t);beam(B('glow'),[0,-.09,0],[0,-.20,0],.036,.044,s,{sky:.8,tint:[1.5,.92,.38]});beam(B('lampm'),[0,-.205,0],[0,-.225,0],.062,.066,s,t);for(let i=0;i<4;i++){const a=i*1.571+.4;beam(B('lampm'),[Math.cos(a)*.054,-.08,Math.sin(a)*.054],[Math.cos(a)*.054,-.21,Math.sin(a)*.054],.005,.005,4,t);}
  if(!MAT.lampm)MAT.lampm=mat(TEX.white,{raw:1});for(const k in q){const a=new THREE.Mesh(q[k].geo(),MAT[k]);a.frustumCulled=false;lampG.add(a);}}
 const inv=new THREE.Matrix4(),T0=new THREE.Matrix4();
 const S={G,kind,arms,lamp:lampG,eye:J.eye,hand:new THREE.Vector3(),walk:0,k:0,air:0,fly:0,o,
 pose(dt,T,{spd=0,air=false,fly=false,pitch=0,lamp=false,point=0}){
  const e=1-Math.exp(-dt*9),t=Math.sin,mm=Math.min(1,spd/3),run=clamp((spd-3.4)/2.2);S.k+=((fly||air?0:mm)-S.k)*e;S.fly+=((fly?1:0)-S.fly)*e;S.air+=((air&&!fly?1:0)-S.air)*e;S.walk+=spd*dt*(2.35-run*.35);const w=S.walk,k=S.k,a=(.52+run*.35)*k,br=t(T*1.9);
  hip.position.y=H0+Math.abs(t(w))*.03*k-run*k*.03;hip.rotation.x=S.fly*1.05+run*k*.14;hip.rotation.y=t(w)*.08*k;chest.rotation.y=-t(w)*.16*k;chest.rotation.x=.02+br*.012+k*.04;
  head.rotation.x=clamp(-pitch*.7,-.6,.6)-S.fly*.75;head.rotation.y=k<.1?t(T*.43)*.12:0;
  legs.forEach((l,i)=>{const s=i?1:-1,q=t(w)*s;l.up.rotation.x=-q*a+S.air*(i?-.75:.15)+S.fly*(.12+t(T*2.3+i*2)*.1);l.low.rotation.x=Math.max(0,Math.cos(w)*s)*a*1.35+.05*k+S.air*.8+S.fly*.22;});
  arms.forEach((r,i)=>{const s=i?1:-1,q=t(w)*s,hold=lamp&&!i?1:0;r.up.rotation.x=lerp(q*a*.9-S.air*.5-S.fly*(i?2.7:2.2),-.55+br*.02,hold*(1-S.fly));r.up.rotation.z=s*(.05+S.air*.55+S.fly*.18+br*.01);r.low.rotation.x=lerp(-(.16+run*k*1.1+S.air*.3),-.85,hold*(1-S.fly));if(i&&point>0){r.up.rotation.x=lerp(r.up.rotation.x,-1.5-pitch,clamp(point*3));r.low.rotation.x*=1-clamp(point*3);}});
  if(braid){braid.rotation.x=-head.rotation.x*.8+.05-S.k*-.18+run*k*.4-S.fly*.9+S.air*.5;braid.rotation.z=t(w)*.16*k+t(T*1.3)*.03;}if(cape)cape.rotation.x=k*.1+run*k*.34+S.air*.4+S.fly*.22+t(T*1.7)*.02+t(w*2)*.03*k;
  lampG.visible=lamp;lampG.rotation.x=-(arms[0].up.rotation.x+arms[0].low.rotation.x+hip.rotation.x);S.sync();},
 sync(){G.updateMatrixWorld(true);S.hand.setFromMatrixPosition(lampG.matrixWorld);inv.copy(G.matrixWorld).invert();names.forEach((n,i)=>{m.uniforms.uB.value[i].multiplyMatrices(inv,o[n].matrixWorld).multiply(T0.makeTranslation(-J[n][0],-J[n][1],-J[n][2]));});}};
 // flat black, for the shapes behind the glass
 S.shade=c=>{const k=new THREE.Color(c);me.material=new THREE.ShaderMaterial({uniforms:{uB:m.uniforms.uB},vertexShader:'attribute vec4 bi,bw;uniform mat4 uB[12];void main(){mat4 k=uB[int(bi.x)]*bw.x+uB[int(bi.y)]*bw.y+uB[int(bi.z)]*bw.z+uB[int(bi.w)]*bw.w;gl_Position=projectionMatrix*modelViewMatrix*k*vec4(position,1.);}',fragmentShader:`void main(){gl_FragColor=vec4(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)},1.);}`});lampG.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshBasicMaterial({color:c});});};
 return S;}
makeHero=k=>k===2?makeHeroOld(2):makeHeroNew(k);
