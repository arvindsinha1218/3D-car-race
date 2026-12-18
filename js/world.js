/* Renderer, textures and everything that stands still: terrain, road, scenery, sky and weather. */
const $=id=>document.getElementById(id),TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
function rng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const C=h=>new THREE.Color(h).convertSRGBToLinear();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

const renderer=new THREE.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,1,.3,2600);
const hemi=new THREE.HemisphereLight(0xffffff,0x888888,.8),sun=new THREE.DirectionalLight(0xffffff,1.6);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.08;
Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:20,far:420});
scene.add(hemi,sun,sun.target);
const pmrem=new THREE.PMREMGenerator(renderer);
const envMats=[]; // car materials that reflect the level's sky

function canvasTex(w,h,draw,rep){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();
 if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const shared=t=>{t.keep=1;return t}; // used by every level, so never disposed
const T={
 glow:shared(canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.35,'#fff9');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64)})),
 flake:shared(canvasTex(64,64,g=>{g.fillStyle='#fff';g.beginPath();g.arc(32,32,26,0,TAU);g.fill()})),
 leaf:shared(canvasTex(32,32,g=>{g.fillStyle='#fff';g.beginPath();g.ellipse(16,16,14,7,.7,0,TAU);g.fill()})),
 rain:shared(canvasTex(32,64,g=>{const l=g.createLinearGradient(0,0,0,64);l.addColorStop(0,'#fff0');l.addColorStop(1,'#fffc');g.fillStyle=l;g.fillRect(15,0,2,64)})),
 cloud:shared(canvasTex(256,128,g=>{const r=rng(5);for(let i=0;i<26;i++){const x=45+r()*166,y=88-r()*44*(1-Math.abs(x-128)/130),s=18+r()*20,q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,'#ffffffcc');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,256,128)}})),
 check:shared(canvasTex(256,64,g=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#111':'#fff';g.fillRect(i*16,j*16,16,16)}},1)),
 banner:shared(canvasTex(1024,128,(g,w,h)=>{g.fillStyle='#e0261b';g.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#111':'#fff';g.fillRect(i*32,j*32,32,32);g.fillRect(w-256+i*32,j*32,32,32)}g.fillStyle='#fff';g.font='italic 800 104px "Barlow Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.fillText('START / FINISH',w/2,101,480)})),
 arrow:shared(canvasTex(128,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='#e0261b';g.beginPath();g.moveTo(34,12);g.lineTo(72,12);g.lineTo(104,64);g.lineTo(72,116);g.lineTo(34,116);g.lineTo(66,64);g.fill()})),
 boost:shared(canvasTex(128,256,(g,w,h)=>{g.fillStyle='#e8620c';g.fillRect(0,0,w,h);g.fillStyle='#ffe63b';for(let i=0;i<3;i++){const y=i*85+6;g.beginPath();g.moveTo(8,y+56);g.lineTo(64,y);g.lineTo(120,y+56);g.lineTo(120,y+80);g.lineTo(64,y+26);g.lineTo(8,y+80);g.fill()}})),
 slick:shared(canvasTex(128,128,g=>{const r=rng(3);g.fillStyle='#fff';for(let i=0;i<9;i++){g.beginPath();g.ellipse(64+(r()-.5)*44,64+(r()-.5)*44,20+r()*18,15+r()*16,r()*3,0,TAU);g.fill()}})),
 beam:shared(canvasTex(64,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const r=g.createRadialGradient(32,124,2,32,104,104);r.addColorStop(0,'#fff');r.addColorStop(1,'#000');g.filter='blur(4px)';g.fillStyle=r;g.beginPath();g.moveTo(24,128);g.lineTo(6,0);g.lineTo(58,0);g.lineTo(40,128);g.fill()})),
 wins:[0,1].map(v=>shared(canvasTex(128,256,(g,w,h)=>{const r=rng(9+v);g.fillStyle='#000';g.fillRect(0,0,w,h);for(let y=8;y<h-8;y+=16)for(let x=8;x<w-8;x+=v?28:16){if(r()<.45)continue;g.fillStyle=['#ffd88a','#ffb75c','#fff0c8','#9fd0ff'][r()*4|0];g.fillRect(x,y,v?20:9,9)}},1))),
 swirl:shared(canvasTex(128,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.translate(64,64);g.fillStyle='#777';for(let i=0;i<6;i++){g.rotate(TAU/6);g.beginPath();g.moveTo(0,0);for(let a=0;a<1.8;a+=.1)g.lineTo(Math.cos(a)*a*50,Math.sin(a)*a*50);for(let a=1.8;a>0;a-=.1)g.lineTo(Math.cos(a+.5)*a*50,Math.sin(a+.5)*a*50);g.fill()}}))
};

/* ---------- where things are along the road ---------- */
function at(p,s,o={}){ // road position at distance s
 let f=(s/p.ds)%p.N;if(f<0)f+=p.N;const i=(f|0)%p.N,j=(i+1)%p.N,t=f-(f|0);
 o.i=i;o.h=p.h[i]+wrapA(p.h[j]-p.h[i])*t;o.x=mix(p.x[i],p.x[j],t);o.z=mix(p.z[i],p.z[j],t);o.y=mix(p.y[i],p.y[j],t);o.k=mix(p.k[i],p.k[j],t);o.slope=(p.y[j]-p.y[i])/p.ds;return o}
function locate(p,x,z,i0,o){ // world point -> distance along the road, and offset from its centre (right is positive)
 let b=i0,bd=1e9;for(let d=-14;d<=14;d++){const i=(i0+d+p.N)%p.N,q=(p.x[i]-x)**2+(p.z[i]-z)**2;if(q<bd){bd=q;b=i}}
 const sh=Math.sin(p.h[b]),ch=Math.cos(p.h[b]),dx=x-p.x[b],dz=z-p.z[b],lat=dz*sh-dx*ch,k=clamp(1-p.k[b]*lat,.3,2);
 o.i=b;o.lat=lat;o.s=((b*p.ds+(dx*sh+dz*ch)/k)%p.len+p.len)%p.len;return o}

function makeNoise(seed){const r=rng(seed),G=Array.from({length:4096},r),v=(x,z)=>G[(x&63)*64+(z&63)];
 const n=(x,z)=>{const a=Math.floor(x),b=Math.floor(z);let u=x-a,w=z-b;u=u*u*(3-2*u);w=w*w*(3-2*w);return mix(mix(v(a,b),v(a+1,b),u),mix(v(a,b+1),v(a+1,b+1),u),w)};
 return(x,z)=>n(x/70,z/70)*.65+n(x/24+9,z/24+9)*.35}

/* ---------- building blocks for scenery ---------- */
const lam=(c,o={})=>new THREE.MeshLambertMaterial({color:C(c),...o}),flat=(c,o)=>new THREE.MeshPhongMaterial({color:C(c),flatShading:true,shininess:0,specular:0,...o}),white='#ffffff';
const cyl=(a,b,h,n=7)=>new THREE.CylinderGeometry(a,b,h,n).translate(0,h/2,0);
const cone=(a,h,y,n=8)=>new THREE.ConeGeometry(a,h,n).translate(0,y+h/2,0);
const box=(w,h,d,y=0)=>new THREE.BoxGeometry(w,h,d).translate(0,y+h/2,0);
const half=(s,n=14)=>new THREE.SphereGeometry(s,n,8,0,TAU,0,Math.PI/2);
const ball=(s,y=0)=>new THREE.SphereGeometry(s,12,9).translate(0,y,0);
function blob(s,y,x=0,z=0,sy=1,seed=1){ // lumpy sphere: leaves, rocks, ice cream
 const g=new THREE.IcosahedronGeometry(s,1),P=g.attributes.position,n=makeNoise(seed);
 for(let i=0;i<P.count;i++){const a=.82+.36*n(P.getX(i)*30+P.getY(i)*17,P.getZ(i)*30+P.getY(i)*11);P.setXYZ(i,P.getX(i)*a+x,P.getY(i)*a*sy+y,P.getZ(i)*a+z)}
 g.computeVertexNormals();return g}
function geo(v,ix){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));if(ix)g.setIndex(ix);g.computeVertexNormals();return g}

let W=null; // the current level
function disposeWorld(){
 if(!W)return;scene.remove(W.root);
 W.root.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const m of[].concat(o.material||[])){for(const k of['map','emissiveMap'])if(m[k]&&!m[k].keep)m[k].dispose();m.dispose()}if(o.isInstancedMesh)o.dispose()});
 W.env.dispose()}

function buildWorld(idx){
 disposeWorld();
 const L=LEVELS[idx],p=buildPath(L),r=rng(idx*77+5),root=new THREE.Group(),edge=L.hw+WALL,noise=makeNoise(idx+20),kind=L.props;
 W={L,idx,p,root,edge,spin:[],pads:[],slicks:[],cans:[],grip:L.grip||1,grav:L.grav||32};
 scene.add(root);const add=m=>(root.add(m),m);

 /* light, fog and sky */
 scene.fog=new THREE.Fog(L.sky[1],L.fog[0],L.fog[1]);
 sun.color=C(L.sun);hemi.color=C(L.sky[L.night?1:0]).lerp(C(white),L.night?.35:.6);hemi.groundColor=C(L.land[0]);
 sun.intensity=kind==='moon'?2.3:L.night?1.25:L.air==='rain'?.8:1.45;hemi.intensity=kind==='moon'?.5:L.night?1.35:L.air==='rain'?.8:.62;
 renderer.toneMappingExposure=kind==='snow'?.8:L.night?1.25:1.02;
 const sd=W.sunDir=new THREE.Vector3(kind==='maple'?-.8:-.55,kind==='maple'?.5:.85,.45).normalize();
 const skyG=new THREE.SphereGeometry(1500,32,24),cols=[],top=C(L.sky[0]),bot=C(L.sky[1]),pa=skyG.attributes.position;
 for(let i=0;i<pa.count;i++){const c=bot.clone().lerp(top,smooth(0,.55,pa.getY(i)/1500));cols.push(c.r,c.g,c.b)}
 skyG.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 const sky=W.sky=add(new THREE.Group());
 const dome=new THREE.Mesh(skyG,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,toneMapped:false,depthWrite:false}));dome.renderOrder=-10;sky.add(dome);
 const sprite=(map,color,x,y,z,w,h,op=1)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,color:C(color),fog:false,toneMapped:false,transparent:true,opacity:op,depthWrite:false}));s.position.set(x,y,z);s.scale.set(w,h,1);s.renderOrder=-8;sky.add(s)};
 { // reflections for the car paint
  const es=new THREE.Scene(),d2=new THREE.Mesh(skyG,dome.material),fl=new THREE.Mesh(new THREE.CircleGeometry(1400,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:C(L.land[0]),fog:false}));fl.position.y=-40;
  const sb=new THREE.Mesh(new THREE.SphereGeometry(120,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(6,5.6,5),fog:false,toneMapped:false}));sb.position.copy(sd).multiplyScalar(900);es.add(d2,fl,sb);
  W.env=pmrem.fromScene(es,0,1,2000);for(const m of[fl,sb]){m.geometry.dispose();m.material.dispose()}
  for(const m of envMats){m.envMap=W.env.texture;m.needsUpdate=true}
 }
 if(kind!=='jungle'){const g=L.night?190:420,d=L.night?80:110;sprite(T.glow,L.sun,sd.x*1300,sd.y*1300,sd.z*1300,g,g);sprite(T.flake,'#fffcf0',sd.x*1290,sd.y*1290,sd.z*1290,d,d)}
 if(kind!=='moon'&&kind!=='city')for(let i=0;i<18;i++){const a=r()*TAU,w=260+r()*330;sprite(T.cloud,{lava:'#4a2226',candy:'#ffd9ec',jungle:'#93a8a2'}[kind]||white,Math.cos(a)*1100,130+r()*400,Math.sin(a)*1100,w,w*.42,.88)}
 else{const v=[];for(let i=0;i<1400;i++){const a=r()*TAU,y=r(),q=Math.sqrt(1-y*y);v.push(Math.cos(a)*q*1400,y*1400+30,Math.sin(a)*q*1400)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
  const s=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false,toneMapped:false,transparent:true,opacity:kind==='city'?.6:1,depthWrite:false}));s.renderOrder=-9;sky.add(s)}

 /* terrain: meets the road smoothly, and its height is kept in a grid that the props stand on */
 const ext=760,GN=210,cell=ext*2/GN,HG=new Float32Array((GN+1)**2),DG=new Float32Array((GN+1)**2);
 const nearest=(x,z,step=3)=>{let d=1e12;for(let i=0;i<p.N;i+=step){const q=(p.x[i]-x)**2+(p.z[i]-z)**2;if(q<d)d=q}return Math.sqrt(d)};
 const base=(x,z,d)=>{const n=noise(x,z);switch(kind){
  case'beach':return 2.6+n*2-smooth(22,75,d)*9;
  case'city':return 1.5;
  case'lava':return n*15-4+smooth(130,330,d)*n*60;
  case'moon':return n*16-2;
  case'canyon':return 1+n*9+smooth(120,320,d)*n*30;
  case'snow':return 2+n*18+smooth(90,300,d)*n*75;
  case'jungle':case'maple':return 1+n*15+smooth(100,320,d)*n*40;
  default:return n*12+smooth(130,340,d)*n*30}};
 for(let a=0;a<=GN;a++)for(let b=0;b<=GN;b++){
  const x=-ext+b*cell,z=-ext+a*cell;let dm=1e12,ws=0,hs=0;
  for(let i=0;i<p.N;i+=5){const q=(p.x[i]-x)**2+(p.z[i]-z)**2,w=1/(q*q+1);ws+=w;hs+=w*p.y[i];if(q<dm)dm=q}
  const d=Math.sqrt(dm),k=a*(GN+1)+b;DG[k]=d;HG[k]=mix(hs/ws-1.5,base(x,z,d),smooth(edge+6,edge+60,d))}
 const ground=(x,z)=>{const u=clamp((x+ext)/cell,0,GN-.001),v=clamp((z+ext)/cell,0,GN-.001),a=v|0,b=u|0,k=a*(GN+1)+b;return mix(mix(HG[k],HG[k+1],u-b),mix(HG[k+GN+1],HG[k+GN+2],u-b),v-a)};
 {const g=new THREE.PlaneGeometry(ext*2,ext*2,GN,GN).rotateX(-Math.PI/2),P=g.attributes.position,c=[],A=C(L.land[0]),B=C(L.land[1]),rock=C({snow:'#8799a8',lava:'#241a1c',canyon:'#a9532f',moon:'#77767d'}[kind]||L.land[0]),green=C('#63a94c'),q=new THREE.Color();
  for(let i=0;i<P.count;i++)P.setY(i,HG[i]);g.computeVertexNormals();const Nn=g.attributes.normal;
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);q.copy(A).lerp(B,clamp(noise(x*3,z*3)*1.7-.35,0,1)).lerp(rock,smooth(.93,.75,Nn.getY(i)));
   if(kind==='beach')q.lerp(green,smooth(.5,.7,noise(x*1.5,z*1.5))*smooth(22,30,DG[i])*smooth(1.2,2.6,HG[i]));c.push(q.r,q.g,q.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}))).receiveShadow=true}
 {const m=add(new THREE.Mesh(new THREE.PlaneGeometry(5000,5000).rotateX(-Math.PI/2),kind==='lava'?new THREE.MeshBasicMaterial({color:C(L.liquid)}):kind==='beach'?new THREE.MeshPhongMaterial({color:C(L.liquid),shininess:140,specular:0x99aaaa}):lam(L.land[0])));
  m.position.y=kind==='lava'?1.2:kind==='beach'?-1.6:-7}

 /* road, kerbs, verges and barriers are long ribbons along the path */
 const ribbon=(a,b,ya,yb,mat,vLen=8)=>{
  const v=[],uv=[],ix=[],rep=Math.max(1,Math.round(p.len/vLen));
  for(let i=0;i<=p.N;i++){const j=i%p.N,rx=-Math.cos(p.h[j]),rz=Math.sin(p.h[j]);
   for(const[l,y,u]of[[a,ya,0],[b,yb,1]]){v.push(p.x[j]+rx*l,p.y[j]+y,p.z[j]+rz*l);uv.push(u,i/p.N*rep)}
   if(i<p.N){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const g=geo(v,ix);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));const m=add(new THREE.Mesh(g,mat));m.receiveShadow=true;m.frustumCulled=false};
 const roadTex=canvasTex(512,512,(g,w,h)=>{
  g.fillStyle=L.road;g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=r()<.5?'#ffffff0d':'#0000000f';g.fillRect(r()*w,r()*h,2+r()*3,2+r()*3)}
  g.fillStyle='#00000012';for(const x of[.24,.4,.6,.76])g.fillRect(w*x-16,0,32,h); // worn tyre lines
  if(kind==='snow'){g.fillStyle='#ffffff38';for(let i=0;i<60;i++){g.beginPath();g.ellipse(r()*w,r()*h,20+r()*50,10+r()*30,r()*3,0,TAU);g.fill()}}
  g.fillStyle=kind==='candy'?'#fff6d8':'#f4f2ec';g.fillRect(12,0,9,h);g.fillRect(w-21,0,9,h);g.fillRect(w/2-5,0,10,h*.42)},1);
 ribbon(-L.hw,L.hw,0,0,L.air==='rain'||kind==='snow'?new THREE.MeshPhongMaterial({map:roadTex,shininess:90,specular:0x556066}):lam(white,{map:roadTex}),14);
 const stripes=(a,b)=>canvasTex(16,64,g=>{g.fillStyle=a;g.fillRect(0,0,16,32);g.fillStyle=b;g.fillRect(0,32,16,32)},1);
 const kc={candy:['#ff5fa2',white],beach:['#1b8fc4',white],city:['#ffcf2e','#22202b'],moon:['#ff8a1c','#e9e9ee'],lava:['#ffb01c','#2a1c1c'],snow:['#1c62b8',white]}[kind]||['#d8271c',white];
 const km=lam(white,{map:stripes(...kc)});ribbon(-L.hw-1.1,-L.hw+.1,.03,.05,km,5);ribbon(L.hw-.1,L.hw+1.1,.05,.03,km,5);
 const vm=lam(L.verge,{side:THREE.DoubleSide});ribbon(-edge,-L.hw-1,-.04,.02,vm);ribbon(L.hw+1,edge,.02,-.04,vm);
 const bm=lam(white,{map:stripes(...(kind==='candy'?['#7fd6c2','#fff8e8']:kind==='jungle'?['#e8c21e','#39403d']:['#f2f0ee',kc[0]])),side:THREE.DoubleSide});
 for(const s of[-1,1]){const A=s*edge,B=s*(edge+.5);ribbon(A,A+s*.02,-.05,1,bm,9);s<0?ribbon(B,A,1,1,bm,9):ribbon(A,B,1,1,bm,9);s<0?ribbon(B-5,B,-4.5,1,vm):ribbon(B,B+5,1,-4.5,vm)}

 /* scenery is instanced: one draw call per part, however many trees */
 const mtx=new THREE.Matrix4(),qt=new THREE.Quaternion(),eu=new THREE.Euler(),vp=new THREE.Vector3(),vs=new THREE.Vector3();
 const scatter=(parts,list,shadow=true)=>{if(!list.length)return;for(const[g,mat,tint]of parts){
  const m=new THREE.InstancedMesh(g,mat,list.length);
  list.forEach((o,i)=>{const s=o.s||1;eu.set(0,o.ry||0,0);vp.set(o.x,o.y,o.z);vs.set(o.sx||s,o.sy||s,o.sx||s);m.setMatrixAt(i,mtx.compose(vp,qt.setFromEuler(eu),vs));if(tint&&o.c)m.setColorAt(i,o.c)});
  m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;add(m)}};
 const blocked=[]; // [x,z,radius] already taken
 const place=(n,near,far,rad,fn)=>{const out=[];for(let t=0;t<n*4&&out.length<n;t++){
  const i=r()*p.N|0,side=r()<.5?-1:1,l=side*(edge+near+r()*r()*(far-near)),x=p.x[i]-Math.cos(p.h[i])*l,z=p.z[i]+Math.sin(p.h[i])*l;
  if(nearest(x,z)<edge+rad)continue;const y=ground(x,z);if(L.liquid&&y<(kind==='lava'?1.8:-.2))continue;
  if(blocked.some(b=>(b[0]-x)**2+(b[1]-z)**2<(b[2]+rad)**2))continue;
  const o=fn(i,side);o.x=x;o.z=z;o.y=y+(o.y||0);o.ry=o.ry??r()*TAU;out.push(o)}return out};
 const pickC=A=>{const c=C(A[r()*A.length|0]);c.offsetHSL((r()-.5)*.02,0,(r()-.5)*.05);return c};
 const tint=A=>()=>({s:mix(.75,1.45,r()),c:pickC(A)});
 const facing=(i,s)=>p.h[i]+(s>0?-Math.PI/2:Math.PI/2)+Math.PI; // local +z towards the road
 const roundTree=l=>scatter([[cyl(.22,.4,3),lam('#6b4a2e')],[blob(2.2,4.4,0,0,.95,3),flat(white),1],[blob(1.5,6,.6,.3,.9,4),flat(white),1]],l);
 const pines=l=>scatter([[cyl(.25,.4,2),lam('#5b4130')],[cone(2.5,3.6,1.5),flat(white),1],[cone(1.9,3.2,3.6),flat(white),1],[cone(1.2,3,5.6),flat(white),1]],l);
 const rocks=(n,c,near=1,far=120,s0=.6,s1=2.2)=>scatter([[blob(1,.3,0,0,.75,8),flat(white),1]],place(n,near,far,s1,()=>({s:mix(s0,s1,r()),c:pickC(c)})));
 const lamps=(c,every)=>{const l=[];for(let s=10,n=0;s<p.len-every/2;s+=every,n++){const q=at(p,s),side=n%2?1:-1,d=side*(edge+1.2);l.push({x:q.x-Math.cos(q.h)*d,z:q.z+Math.sin(q.h)*d,y:q.y-.6,ry:q.h+(side>0?Math.PI/2:-Math.PI/2)})}
  const st=lam('#4c4a55');scatter([[cyl(.12,.2,8.6),st],[new THREE.BoxGeometry(.16,.16,4).translate(0,8.5,2),st],[new THREE.BoxGeometry(.5,.14,1.4).translate(0,8.4,3.6),new THREE.MeshBasicMaterial({color:C(c).multiplyScalar(1.5),toneMapped:false})]],l,false);
  scatter([[new THREE.PlaneGeometry(17,17).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:T.glow,color:C(c),transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})]],l.map(o=>({x:o.x+Math.sin(o.ry)*6,z:o.z+Math.cos(o.ry)*6,y:o.y+.75})),false)};
 const balloons=(n,cs)=>{for(let i=0;i<n;i++){
  const g=new THREE.Group(),a=i/n*TAU+r(),q=new THREE.SphereGeometry(9,16,12),P=q.attributes.position,U=q.attributes.uv,k=[];
  for(let j=0;j<P.count;j++){const w=C(Math.floor((U.getX(j)+1e-4)*16)%2?cs[i%cs.length]:'#fff6e4');k.push(w.r,w.g,w.b);if(P.getY(j)<0){const t=1+P.getY(j)/9*.45;P.setXYZ(j,P.getX(j)*t,P.getY(j)*1.3,P.getZ(j)*t)}}
  q.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.add(new THREE.Mesh(q,new THREE.MeshLambertMaterial({vertexColors:true})),new THREE.Mesh(box(2.4,1.8,2.4,-16.5),lam('#8a5a32')));
  g.position.set(Math.cos(a)*(110+r()*190),55+r()*35,Math.sin(a)*(70+r()*130));add(g);W.spin.push({o:g,y0:g.position.y,bob:r()*9})}};
 const ridge=(n,c,h0,h1,w0,w1,shape)=>{ // hazy hills or towers on the horizon
  const A=C(c),B=C(L.sky[1]),l=[];for(let i=0;i<n;i++){const a=(i+r()*.8)/n*TAU,d=820+r()*260;l.push({x:Math.cos(a)*d,z:Math.sin(a)*d,y:-30,ry:r()*TAU,sx:mix(w0,w1,r()),sy:mix(h0,h1,r()),c:A.clone().lerp(B,.25+.4*(d-820)/260)})}
  const g=shape==='box'?box(1,1,1):shape==='dome'?half(1):new THREE.ConeGeometry(1,1,7,3).translate(0,.5,0);
  if(shape==='cone'){const P=g.attributes.position,n2=makeNoise(2);for(let i=0;i<P.count;i++){const y=P.getY(i);if(y>.02&&y<.98){const t=.8+.5*n2(P.getX(i)*90,P.getZ(i)*90);P.setX(i,P.getX(i)*t);P.setZ(i,P.getZ(i)*t)}}}
  scatter([[g,new THREE.MeshPhongMaterial({fog:false,flatShading:shape==='cone',shininess:0,specular:0}),1]],l,false)};

 /* grandstand beside the start, with a crowd */
 {let best=null;for(const side of[1,-1])for(const s of[6,30,54,-24]){const q=at(p,s),l=side*(edge+9),x=q.x-Math.cos(q.h)*l,z=q.z+Math.sin(q.h)*l,d=nearest(x,z);if(!best||d>best.d+4)best={x,z,y:q.y,ry:q.h+(side>0?Math.PI/2:-Math.PI/2),d}}
  blocked.push([best.x,best.z,20]);const g=add(new THREE.Group()),len=34,steel=lam('#d9d5d0'),grey=lam('#b9b3ad');g.position.set(best.x,best.y-.5,best.z);g.rotation.y=best.ry;
  for(let i=0;i<6;i++){const m=new THREE.Mesh(box(len,4.9+i*.95,1.6,-4),i%2?steel:grey);m.position.z=4-i*1.6;m.castShadow=m.receiveShadow=true;g.add(m)}
  const roof=new THREE.Mesh(new THREE.BoxGeometry(len+2,.3,12),lam(kc[0]));roof.position.set(0,11,-.5);roof.rotation.x=-.1;roof.castShadow=true;g.add(roof);
  for(const x of[-len/2,0,len/2]){const m=new THREE.Mesh(cyl(.2,.2,11.4),steel);m.position.set(x,0,-5);g.add(m)}
  const fans=[],cs=['#e0261b','#ffd21f','#2b7de0',white,'#22a35a','#f27e1b','#8c4bc9'],body=new THREE.InstancedMesh(box(.6,.95,.45),lam(white),190),head=new THREE.InstancedMesh(ball(.24,1.2),lam(white),190);
  for(let i=0;i<190;i++){const row=i%6;fans.push([(r()-.5)*(len-1),.9+row*.95,4-row*1.6,r()*9]);body.setColorAt(i,C(cs[r()*cs.length|0]));head.setColorAt(i,C(['#f1c9a5','#c68a5e','#7d4f33','#e8b48c'][r()*4|0]))}
  body.frustumCulled=head.frustumCulled=false;g.add(body,head);W.fans={fans,body,head,x:best.x,z:best.z,m:new THREE.Matrix4()}}

 /* start gantry and line */
 {const q=at(p,0),g=add(new THREE.Group()),w=edge+1.2,st=lam('#33302f'),bn=lam(white,{map:T.banner});g.position.set(q.x,q.y,q.z);g.rotation.y=q.h;
  for(const s of[-1,1]){const m=new THREE.Mesh(box(.8,8.4,.8,-1),st);m.position.x=s*w;m.castShadow=true;g.add(m)}
  const b=new THREE.Mesh(new THREE.BoxGeometry(w*2+1,2.1,.7),[st,st,st,st,bn,bn]);b.position.y=7.2;b.castShadow=true;
  const l=new THREE.Mesh(new THREE.PlaneGeometry(L.hw*2,4).rotateX(-Math.PI/2),lam(white,{map:T.check,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));l.position.y=.04;l.receiveShadow=true;g.add(b,l)}

 /* arrow boards outside the sharp corners */
 {const l=[[],[]];for(let s=0;s<p.len;s+=13){const q=at(p,s+4);if(Math.abs(q.k)<1/55)continue;const side=q.k>0?-1:1,o=side*(edge+.9);l[q.k>0?0:1].push({x:q.x-Math.cos(q.h)*o,z:q.z+Math.sin(q.h)*o,y:q.y+2,ry:q.h+Math.PI+side*.55})}
  const g0=new THREE.PlaneGeometry(2.6,2.2),g1=g0.clone(),u=g1.attributes.uv;for(let i=0;i<4;i++)u.setX(i,1-u.getX(i));
  const m=()=>lam(white,{map:T.arrow,side:THREE.DoubleSide,emissive:C(white),emissiveMap:T.arrow,emissiveIntensity:L.night?.5:.12}),post=()=>[cyl(.08,.08,3).translate(0,-3,-.06),lam('#55504e')];
  scatter([[g0,m()],post()],l[0]);scatter([[g1,m()],post()],l[1])}

 buildTheme({L,p,r,kind,add,sky,scatter,place,pickC,tint,facing,roundTree,pines,rocks,lamps,balloons,ridge,nearest,blocked,sprite});

 /* boost pads, slippery patches and nitro canisters */
 const decal=(s,lat,w,l,mat,lift)=>{const g=new THREE.PlaneGeometry(w,l,2,6).rotateX(-Math.PI/2),G=g.attributes.position,o={};for(let i=0;i<G.count;i++){const lx=lat+G.getX(i);at(p,s-G.getZ(i),o);G.setXYZ(i,o.x-Math.cos(o.h)*lx,o.y+lift,o.z+Math.sin(o.h)*lx)}g.computeVertexNormals();const m=add(new THREE.Mesh(g,mat));m.frustumCulled=false};
 const straight=[];for(let s=120;s<p.len-60;s+=10){let b=0;for(let d=-10;d<70;d+=10)b=Math.max(b,Math.abs(at(p,s+d).k));if(b<1/90)straight.push(s)}
 const used=[],free=(s,g)=>used.every(u=>Math.min(Math.abs(u-s),p.len-Math.abs(u-s))>g);
 const over={polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3},pm=new THREE.MeshBasicMaterial({map:T.boost,side:THREE.DoubleSide,...over});
 for(let t=0;t<200&&W.pads.length<3+(idx>>1)&&straight.length;t++){const s=straight[r()*straight.length|0],lat=(r()-.5)*L.hw*1.1;if(!free(s,110))continue;used.push(s);W.pads.push({s,lat});decal(s,lat,4.2,9,pm,.05)}
 const sm=new THREE.MeshPhongMaterial({map:T.slick,color:C({snow:'#8fd0ee',lava:'#ff6a1a',candy:'#7a3b1e'}[kind]||'#17151a'),transparent:true,opacity:.86,shininess:150,specular:0xffffff,depthWrite:false,side:THREE.DoubleSide,...over});if(kind==='lava')sm.emissive=C('#c43a06');
 for(let t=0;t<300&&W.slicks.length<(idx<2?0:idx*1.3|0);t++){const s=120+r()*(p.len-200),lat=(r()-.5)*L.hw*1.2;if(!free(s,45))continue;used.push(s);W.slicks.push({s,lat});decal(s,lat,6,7,sm,.045)}
 for(let t=0;t<300&&W.cans.length<5+idx;t++){const s=90+r()*(p.len-130),lat=(r()-.5)*L.hw*1.4;if(!free(s,38))continue;used.push(s);
  const q=at(p,s),g=add(new THREE.Group()),b=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,1.15,12),new THREE.MeshPhongMaterial({color:C('#1f7cf0'),shininess:100,emissive:C('#0b3a86')}));b.castShadow=true;
  g.position.set(q.x-Math.cos(q.h)*lat,q.y+1.1,q.z+Math.sin(q.h)*lat);g.rotation.z=.3;
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:T.glow,color:C('#59b4ff'),transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending}));gl.scale.set(3.4,3.4,1);
  g.add(b,new THREE.Mesh(new THREE.CylinderGeometry(.17,.24,.32,10).translate(0,.72,0),lam('#e9e9ee')),new THREE.Mesh(new THREE.CylinderGeometry(.435,.435,.3,12),lam('#ffd21f')),gl);W.cans.push({s,lat,g,t:0})}

 /* weather falls in a box that follows the camera */
 const air={snow:[1500,T.flake,white,.22,-5],rain:[2600,T.rain,'#dff0f2',1.9,-46],leaf:[170,T.leaf,'#e8791e',.5,-1.8],ember:[420,T.glow,'#ff8a2a',.4,2.4]}[L.air];
 if(air){const n=air[0],v=new Float32Array(n*3),k=new Float32Array(n*3);for(let i=0;i<n;i++){v.set([(r()-.5)*70,r()*34,(r()-.5)*70],i*3);const q=L.air==='leaf'?pickC(['#d2481f','#e8791e','#f0a824','#b5331d']):C(air[2]);k.set([q.r,q.g,q.b],i*3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(v,3));g.setAttribute('color',new THREE.BufferAttribute(k,3));
  const m=add(new THREE.Points(g,new THREE.PointsMaterial({map:air[1],size:air[3],vertexColors:true,transparent:true,opacity:L.air==='rain'?.5:.9,depthWrite:false,blending:L.air==='ember'?THREE.AdditiveBlending:THREE.NormalBlending})));m.frustumCulled=false;
  W.air={m,v,n,fall:air[4],sway:L.air==='leaf'||L.air==='snow'?1.6:.2}}

 /* the speed each stretch allows: a corner limit, then braking distance worked backwards */
 const vc=p.k.map((_,i)=>{let m=0;for(let d=-2;d<=2;d++)m=Math.max(m,Math.abs(p.k[(i+d+p.N)%p.N]));return clamp(1.32/(m+1e-4)*(.75+.25*W.grip),16,95)});
 for(let pass=0;pass<2;pass++)for(let i=p.N-1;i>=0;i--){const n=vc[(i+1)%p.N];vc[i]=Math.min(vc[i],Math.sqrt(n*n+2*26*(.6+.4*W.grip)*p.ds))}
 W.vmax=vc;
 W.line=p.k.map((_,i)=>{let m=0;for(let d=-12;d<=12;d++)m+=p.k[(i+d+p.N)%p.N];return clamp(m/25*170,-1,1)*(L.hw-3)});
 return W}

/* Everything that moves by itself in the scenery. */
function animateWorld(dt,t){
 W.sky.position.set(camera.position.x,0,camera.position.z);
 for(const s of W.spin){if(s.rz)s.o.rotation.z+=s.rz*dt;if(s.ry)s.o.rotation.y+=s.ry*dt;if(s.bob!=null)s.o.position.y=s.y0+Math.sin(t*.5+s.bob)*3}
 for(const c of W.cans){c.g.rotation.y+=dt*2.4;if(c.t>0&&(c.t-=dt)<=0)c.g.visible=true}
 const f=W.fans;if(Math.hypot(camera.position.x-f.x,camera.position.z-f.z)<170){const m=f.m;f.fans.forEach((q,i)=>{m.makeTranslation(q[0],q[1]+Math.max(0,Math.sin(t*7+q[3]))*.3,q[2]);f.body.setMatrixAt(i,m);f.head.setMatrixAt(i,m)});f.body.instanceMatrix.needsUpdate=f.head.instanceMatrix.needsUpdate=true}
 const a=W.air;if(a){const v=a.v,cx=camera.position.x,cy=camera.position.y-12,cz=camera.position.z,w=(x,c,s)=>c+((x-c+s*1.5)%s+s)%s-s/2;
  for(let i=0;i<a.n;i++){const k=i*3;v[k]=w(v[k]+Math.sin(t*1.3+i)*a.sway*dt,cx,70);v[k+1]=w(v[k+1]+a.fall*dt*(.75+(i%7)*.08),cy+17,34);v[k+2]=w(v[k+2]+Math.cos(t+i*2)*a.sway*dt,cz,70)}
  a.m.geometry.attributes.position.needsUpdate=true}
}
