/* Cars, driving, rivals, effects, sound, screens and the main loop. */
const VMAX=60,NVMAX=79,RACERS=8; // metres per second; the dial shows km/h
const PAINTS=[['Red','#e0261b'],['Blue','#1c6fe0'],['Yellow','#ffc514'],['Green','#17994f'],['White','#f4f4f2'],['Purple','#7a3fd0']];
const RIVALS=[['Pepper','#ff7a1a'],['Juno','#22b8b0'],['Bolt','#f2d21b'],['Mango','#e85fa4'],['Rex','#3d8f3a'],['Pixel','#5c7cf0'],['Ziggy','#a9aeb8'],['Coco','#8a4b2d']];

/* ---------- saved progress ---------- */
const KEY='ten-track-racer-1',save={open:1,stars:[],best:[],paint:0,mute:false};
try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};

/* ---------- cars ---------- */
const glassM=new THREE.MeshStandardMaterial({color:C('#10161c'),metalness:.6,roughness:.08}),darkM=new THREE.MeshLambertMaterial({color:C('#191719')}),rimM=new THREE.MeshStandardMaterial({color:C('#d5d8dc'),metalness:.8,roughness:.25}),headM=new THREE.MeshBasicMaterial({color:C('#fff6d8')});
envMats.push(glassM,rimM);
function side(pts,w,bevel){ // a side profile (length, height) pushed out to width w
 const s=new THREE.Shape();pts.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));
 return new THREE.ExtrudeGeometry(s,{depth:w-bevel*2,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2}).translate(0,0,-(w-bevel*2)/2).rotateY(-Math.PI/2)}
const G={
 body:side([[-2.05,.42],[2.1,.36],[2.16,.56],[1.9,.72],[.95,.88],[-1.2,.98],[-2.1,.96]],1.9,.09),
 cabin:side([[-1.5,.95],[1,.86],[.2,1.36],[-.85,1.4]],1.5,.06),
 roof:side([[-.82,1.42],[.18,1.385],[.14,1.46],[-.76,1.49]],1.36,.02),
 tyre:new THREE.CylinderGeometry(.4,.4,.34,18).rotateZ(Math.PI/2),rim:new THREE.CylinderGeometry(.25,.25,.36,10).rotateZ(Math.PI/2),
 wing:new THREE.BoxGeometry(1.9,.07,.46).translate(0,1.42,-1.95),post:new THREE.BoxGeometry(.08,.46,.2),skirt:new THREE.BoxGeometry(2.02,.16,3.1).translate(0,.38,0),
 stripe:side([[-.8,1.5],[.12,1.475],[.12,1.485],[-.8,1.51]],.5,.004),bonnet:side([[.98,.975],[1.86,.815],[1.86,.825],[.98,.985]],.5,.004),
 head:new THREE.BoxGeometry(.46,.14,.1),tail:new THREE.BoxGeometry(.56,.13,.08),shadow:new THREE.PlaneGeometry(3,5.4).rotateX(-Math.PI/2),beam:new THREE.PlaneGeometry(9,20).rotateX(-Math.PI/2).translate(0,0,-12).rotateY(Math.PI)};
const shadeM=new THREE.MeshBasicMaterial({map:T.glow,color:0,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
const beamM=new THREE.MeshBasicMaterial({map:T.beam,color:C('#fff0c4'),transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5});
function makeCar(color){
 const g=new THREE.Group(),b=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color:C(color),metalness:.3,roughness:.26,envMapIntensity:.5}),tail=new THREE.MeshBasicMaterial({color:C('#7a0d0a')});envMats.push(paint);
 const m=(geom,mat,x=0,y=0,z=0,to=b)=>{const o=new THREE.Mesh(geom,mat);o.position.set(x,y,z);to.add(o);return o};
 m(G.body,paint).castShadow=true;m(G.cabin,glassM).castShadow=true;m(G.roof,paint);m(G.wing,paint).castShadow=true;m(G.skirt,darkM);
 const str=color==='#f4f4f2'?new THREE.MeshLambertMaterial({color:C('#e0261b')}):new THREE.MeshLambertMaterial({color:C('#ffffff')});m(G.stripe,str);m(G.bonnet,str);
 for(const s of[-1,1]){m(G.post,darkM,s*.62,1.18,-1.92);m(G.head,headM,s*.66,.66,2.1);m(G.tail,tail,s*.62,.78,-2.19)}
 const wheels=[],front=[];for(const[x,z]of[[.9,1.32],[-.9,1.32],[.9,-1.3],[-.9,-1.3]]){const h=new THREE.Group(),w=new THREE.Group();h.position.set(x,.4,z);m(G.tyre,darkM,0,0,0,w).castShadow=true;m(G.rim,rimM,0,0,0,w);h.add(w);g.add(h);wheels.push(w);if(z>0)front.push(h)}
 const sh=m(G.shadow,shadeM,0,.06,0,g),beam=m(G.beam,beamM,0,.1,0,g);g.add(b);g.rotation.order='YXZ';scene.add(g);
 return{g,b,paint,str,tail,wheels,front,sh,beam,spin:0}}

const cars=[];
for(let i=0;i<RACERS;i++){const[name,color]=i?RIVALS[i-1]:['You',PAINTS[save.paint][1]];cars.push({id:i,name,color,m:makeCar(color),x:0,y:0,z:0,h:0,lat:0,dist:0,i:0,v:0,roll:0,pitch:0,steer:0})}
const me=cars[0];
function setPaint(i){save.paint=i;me.color=PAINTS[i][1];me.m.paint.color=C(me.color);me.m.str.color=C(i===4?'#e0261b':'#ffffff');store()}

/* ---------- effects: smoke, sparks, flames, confetti, skid marks ---------- */
const FX=(()=>{
 const n=900,pos=new Float32Array(n*3),col=new Float32Array(n*4),size=new Float32Array(n),V=new Float32Array(n*3),life=new Float32Array(n),max=new Float32Array(n),s0=new Float32Array(n),grow=new Float32Array(n),al=new Float32Array(n),gr=new Float32Array(n);let k=0;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('col',new THREE.BufferAttribute(col,4));g.setAttribute('size',new THREE.BufferAttribute(size,1));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:600}},vertexShader:'attribute vec4 col;attribute float size;uniform float h;varying vec4 c;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(size*h/max(-p.z,.5),260.);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.35,d));}'});
 const pts=new THREE.Points(g,mat);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);const c=new THREE.Color();
 const SN=500,sp=new Float32Array(SN*12),sk=new THREE.BufferGeometry(),ix=[];for(let i=0;i<SN;i++){const q=i*4;ix.push(q,q+1,q+2,q+1,q+3,q+2)}sk.setAttribute('position',new THREE.BufferAttribute(sp,3));sk.setIndex(ix);
 const sm=new THREE.Mesh(sk,new THREE.MeshBasicMaterial({color:0x0a0808,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));sm.frustumCulled=false;scene.add(sm);let si=0;
 return{mat,
  add(x,y,z,vx,vy,vz,color,t,s,gw=0,a=1,gv=0){const i=k=(k+1)%n,q=i*3;pos[q]=x;pos[q+1]=y;pos[q+2]=z;V[q]=vx;V[q+1]=vy;V[q+2]=vz;c.set(color);col[i*4]=c.r;col[i*4+1]=c.g;col[i*4+2]=c.b;life[i]=max[i]=t;s0[i]=s;grow[i]=gw;al[i]=a;gr[i]=gv},
  skid(a,b){const q=si++%SN*12;sp.set([...a[0],...a[1],...b[0],...b[1]],q);sk.attributes.position.needsUpdate=true},
  clear(){life.fill(0);sp.fill(0);sk.attributes.position.needsUpdate=true},
  step(dt){for(let i=0;i<n;i++){if(life[i]<=0){size[i]=0;col[i*4+3]=0;continue}life[i]-=dt;const q=i*3,t=1-life[i]/max[i];V[q+1]-=gr[i]*dt;pos[q]+=V[q]*dt;pos[q+1]+=V[q+1]*dt;pos[q+2]+=V[q+2]*dt;size[i]=s0[i]+grow[i]*t;col[i*4+3]=Math.max(0,al[i]*(1-t))}
   for(const a of['position','col','size'])g.attributes[a].needsUpdate=true}}})();
const rnd=a=>(Math.random()-.5)*a;

/* ---------- sound, made on the fly ---------- */
const snd={ctx:null,
 start(){if(this.ctx){this.ctx.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  const c=this.ctx=new A(),out=this.out=c.createGain();out.gain.value=save.mute?0:.5;out.connect(c.destination);
  const f=this.f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=600;this.eg=c.createGain();this.eg.gain.value=0;f.connect(this.eg);this.eg.connect(out);
  this.o=[['sawtooth',1,.4],['square',.5,.35],['sawtooth',1.01,.3]].map(([t,m,v])=>{const o=c.createOscillator(),g=c.createGain();o.type=t;g.gain.value=v;o.connect(g);g.connect(f);o.start();return[o,m]});
  const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.buf=b;
  const loop=(type,fr,q)=>{const s=c.createBufferSource(),bf=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;bf.type=type;bf.frequency.value=fr;bf.Q.value=q;g.gain.value=0;s.connect(bf);bf.connect(g);g.connect(out);s.start();return g};
  this.sk=loop('bandpass',1500,3);this.wd=loop('lowpass',700,.5);this.nt=loop('bandpass',420,.8)},
 drive(on,v,gas,skid,nitro){if(!this.ctx)return;const t=this.ctx.currentTime,k=v/VMAX,gear=Math.min(5,k*5.2|0),r=clamp(k*5.2-gear,0,1.3),hz=on?58+gear*9+r*64:50,set=(p,x,w=.06)=>p.setTargetAtTime(x,t,w);
  for(const[o,m]of this.o)set(o.frequency,hz*m);set(this.f.frequency,350+gas*700+k*900);set(this.eg.gain,on?.13+gas*.1:0);set(this.sk.gain,on?skid*.22:0);set(this.wd.gain,on?k*k*.16:0);set(this.nt.gain,on&&nitro?.5:0)},
 tone(f,d,type='square',v=.2,to=f,at=0){if(!this.ctx)return;const c=this.ctx,t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(this.out);o.start(t);o.stop(t+d)},
 hit(v){if(!this.ctx)return;const c=this.ctx,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=this.buf;f.type='lowpass';f.frequency.value=900;g.gain.setValueAtTime(v,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.25);s.connect(f);f.connect(g);g.connect(this.out);s.start(0,Math.random());s.stop(c.currentTime+.3)},
 mute(){save.mute=!save.mute;store();if(this.ctx)this.out.gain.value=save.mute?0:.5;labelSound()}};

/* ---------- input ---------- */
const keys={},KM={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'drift',ShiftLeft:'nitro',ShiftRight:'nitro',KeyN:'nitro'};
let touchOn=matchMedia('(pointer:coarse)').matches;
const inp={steer:0,gas:0,brake:0,drift:false,nitro:false};
function readInput(){
 let st=(keys.right?1:0)-(keys.left?1:0),br=keys.down?1:0,gas=keys.up||(touchOn&&!br)?1:0,dr=!!keys.drift,ni=!!keys.nitro;
 const p=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);
 if(p){const b=i=>p.buttons[i]&&p.buttons[i].value||0;if(Math.abs(p.axes[0])>.15)st=p.axes[0];if(b(14))st=-1;if(b(15))st=1;gas=Math.max(gas,b(7),b(0));br=Math.max(br,b(6),b(1));dr=dr||b(2)>.5||b(5)>.5;ni=ni||b(3)>.5||b(4)>.5}
 inp.steer=st;inp.gas=gas;inp.brake=br;inp.drift=dr;inp.nitro=ni}

/* ---------- race state ---------- */
let mode='menu',level=Math.min(save.open,10)-1,clock=0,raceT=0,countT=0,lampN=0,doneT=0,order=[],msgT=0,camMode=0,shake=0,camH=0,lastLap=0,started=false,place=8;
const tmp={},q1={};

function grid(){
 const p=W.p;cars.forEach((c,i)=>{const slot=i?i-1:RACERS-1; // you start at the back
  c.dist=-8-slot*7.5;c.lat=(slot%2?1:-1)*3.6;c.lane=((i*37%10)/10-.45)*W.L.hw*1.1;c.skill=i?1-(i-1)*.017:.97;c.v=0;c.vx=c.vz=c.vy=0;c.finish=0;c.auto=i>0;c.nitro=.5;c.boost=c.slip=c.slide=0;c.air=false;c.roll=c.pitch=c.steer=0;
  const q=at(p,c.dist,tmp);c.i=q.i;c.h=q.h;c.x=q.x-Math.cos(q.h)*c.lat;c.z=q.z+Math.sin(q.h)*c.lat;c.y=q.y});
 camH=me.h;FX.clear()}

/* Stick to the road, or leave a crest when the ground falls away faster than gravity pulls. */
function fly(c,gy,vy,dt){
 if(!c.air){if(c.vy-W.grav*dt>vy+.25&&c.v>20)c.air=true;else{c.vy=vy;c.y=gy;return}}
 c.vy-=W.grav*dt;c.y+=c.vy*dt;if(c.y>gy)return;
 if(c.vy<vy-4){if(!c.auto){snd.hit(.3);shake=Math.max(shake,.2)}for(let i=0;i<10;i++)FX.add(c.x+rnd(2),gy+.2,c.z+rnd(2),rnd(4),1,rnd(4),'#d9d4d0',.6,.6,1.6,.4)}
 c.y=gy;c.vy=vy;c.air=false}

/* Rivals run on the road's own coordinates: distance along it, and offset across it. */
function driveAuto(c,dt){
 const p=W.p,gap=c.dist-me.dist,race=mode==='race'&&!me.auto;
 let top=VMAX*W.L.ai*c.skill;if(race)top*=1-clamp((gap-50)/160,0,1)*.09+clamp((-gap-50)/160,0,1)*.07;
 const want=Math.min(top,W.vmax[c.i]*(.86+.12*W.L.ai));
 let lane=clamp(W.line[c.i]*.75+c.lane*.6,-W.L.hw+1.6,W.L.hw-1.6);
 let lim=want;for(const o of cars){if(o===c)continue;const d=o.dist-c.dist;if(d>0&&d<6+c.v*.45&&Math.abs(o.lat-c.lat)<2.7&&o.v<c.v+3){lane=o.lat+(o.lat>0?-3.2:3.2);if(d<7)lim=Math.min(lim,o.v)}}
 for(const s of W.slicks){const d=((s.s-c.dist)%p.len+p.len)%p.len;if(d<30&&Math.abs(s.lat-lane)<3.4)lane=s.lat+(s.lat>0?-3.8:3.8)}
 c.v+=clamp(lim-c.v,-34*dt,(26*(1-(c.v/(top*1.12))**2)+3)*dt);if(c.v<0)c.v=0;
 const lv=clamp((lane-c.lat)*1.5,-1,1)*Math.min(7,c.v*.22);c.lv=mix(c.lv||0,lv,1-Math.exp(-5*dt));c.lat+=c.lv*dt;
 const lim2=W.edge-1.2;c.lat=clamp(c.lat,-lim2,lim2);
 const q=at(p,c.dist,tmp);c.dist+=c.v*dt/Math.max(.4,1-q.k*c.lat);
 const n=at(p,c.dist,tmp);c.i=n.i;c.x=n.x-Math.cos(n.h)*c.lat;c.z=n.z+Math.sin(n.h)*c.lat;
 const nh=n.h-Math.atan2(c.lv,Math.max(c.v,6));c.steer=mix(c.steer,clamp(n.k*26,-1,1),.1);c.h=nh;c.slopeV=n.slope;fly(c,n.y,n.slope*c.v,dt);c.roll=mix(c.roll,clamp(n.k*c.v*.05,-.09,.09),.1);c.pitch=mix(c.pitch,0,.1)}

/* You drive freely on the ground; the road only tells the car where it is. */
function driveMe(dt){
 const c=me,p=W.p,hw=W.L.hw;
 c.steer+=clamp(inp.steer-c.steer,-dt*(inp.steer?5.5:9),dt*(inp.steer?5.5:9));
 let fx=Math.sin(c.h),fz=Math.cos(c.h),vf=c.vx*fx+c.vz*fz,vl=-c.vx*fz+c.vz*fx; // vl is positive to the right
 const off=Math.abs(c.lat)>hw+1.2,nit=inp.nitro&&c.nitro>.01&&inp.gas>0&&!off;c.nit=nit||c.boost>0;
 if(nit)c.nitro=Math.max(0,c.nitro-dt*.34);c.boost=Math.max(0,c.boost-dt);c.slip=Math.max(0,c.slip-dt);
 const top=off?28:c.nit?NVMAX:VMAX;
 if(!c.air){
  if(inp.gas&&vf<top)vf+=inp.gas*(c.nit?42:27)*(1-Math.max(0,vf/(top*1.04))**2)*dt*(.8+.2*W.grip);
  if(inp.brake)vf=vf>.5?Math.max(0,vf-46*(.55+.45*W.grip)*dt):Math.max(-9,vf-14*dt);
  if(!inp.gas&&!inp.brake)vf-=Math.sign(vf)*Math.min(Math.abs(vf),7*dt);
  if(vf>top)vf-=(vf-top)*(off?2.6:.9)*dt;
 }
 const sp=Math.hypot(vf,vl),dir=vf<-.3?-1:1,drift=inp.drift&&vf>14;
 let yaw=c.steer*1.78*Math.min(1,Math.abs(vf)/11)*(1-.24*clamp(vf/VMAX,0,1.2))*dir*(drift?1.42:1)*(c.air?.35:1);
 if(c.slip>0)yaw+=Math.sin(clock*13)*1.5*Math.min(1,vf/30);
 if(!inp.steer&&!c.air&&vf>8)yaw+=wrapA(c.h-p.h[c.i])*.9; // a light pull back to the road's direction
 c.h-=yaw*dt;
 // turn the velocity into the car's new frame, then let the tyres bite
 const wx=fx*vf-fz*vl,wz=fz*vf+fx*vl;fx=Math.sin(c.h);fz=Math.cos(c.h);vf=wx*fx+wz*fz;vl=-wx*fz+wz*fx;
 const gripNow=c.air?.1:(c.slip>0?1:drift?2.1:7.5*W.grip),before=Math.hypot(vf,vl);vl*=Math.exp(-gripNow*dt);
 const after=Math.hypot(vf,vl);if(after>.1&&!c.air){const k=mix(after,before,drift?.72:.55)/after;vf*=k;vl*=k}
 c.slide=clamp((Math.abs(vl)-2.5)/9,0,1)*(c.air?0:1);if(drift&&c.slide>.1&&!off)c.nitro=Math.min(1,c.nitro+dt*.2*(.4+c.slide));
 c.vx=fx*vf-fz*vl;c.vz=fz*vf+fx*vl;c.v=vf;c.x+=c.vx*dt;c.z+=c.vz*dt;
 let q=locate(p,c.x,c.z,c.i,q1);
 // barriers: slide along them and lose a little speed
 const lim=W.edge-1.15;if(Math.abs(q.lat)>lim){const s=Math.sign(q.lat),rx=-Math.cos(p.h[q.i]),rz=Math.sin(p.h[q.i]),push=Math.abs(q.lat)-lim;c.x-=rx*s*push;c.z-=rz*s*push;const vn=(c.vx*rx+c.vz*rz)*s;
  if(vn>0){c.vx-=rx*s*vn*1.25;c.vz-=rz*s*vn*1.25;const k=1-clamp(vn*.012,0,.35);c.vx*=k;c.vz*=k;const face=wrapA(p.h[q.i]-c.h);if(Math.abs(face)<1.5)c.h+=face*clamp(vn*.03,.02,.4);
   if(vn>4){snd.hit(clamp(vn*.03,.1,.7));shake=Math.max(shake,clamp(vn*.02,0,.5));for(let i=0;i<14;i++)FX.add(c.x+rx*s,c.y+.5,c.z+rz*s,c.vx*.4+rnd(8),2+Math.random()*5,c.vz*.4+rnd(8),i%2?'#ffd35c':'#fff3c8',.45,.16,0,1,16)}}
  q=locate(p,c.x,c.z,q.i,q1)}
 c.i=q.i;c.lat=q.lat;const L=p.len;let d=q.s-((c.dist%L)+L)%L;if(d>L/2)d-=L;if(d<-L/2)d+=L;c.dist+=d;
 // height: stick to the road, or fly off a crest when the ground falls away faster than gravity pulls
 const g=at(p,c.dist,tmp);c.slopeV=g.slope*Math.cos(wrapA(c.h-g.h));
 fly(c,g.y,c.slopeV*Math.hypot(c.vx,c.vz),dt);
 c.roll=mix(c.roll,clamp(c.steer*vf*.0024+vl*-.008,-.13,.13),1-Math.exp(-8*dt));c.pitch=mix(c.pitch,(inp.brake&&vf>2?.04:0)-(c.nit?.045:inp.gas&&vf<25?.025:0),1-Math.exp(-7*dt));
 c.off=off&&!c.air&&sp>5;
 // things on the road
 const s=((c.dist%L)+L)%L,near=(o,w,l)=>Math.abs(o.lat-c.lat)<w&&Math.abs(o.s-s)<l&&!c.air;
 for(const o of W.pads)if(near(o,3,5)&&c.boost<.9){if(c.boost<=0)snd.tone(220,.5,'sawtooth',.2,880);c.boost=1.25;const k=Math.max(1,66/Math.max(sp,20));c.vx*=k;c.vz*=k}
 for(const o of W.slicks)if(near(o,3.4,3.6)&&c.slip<=0&&sp>14){c.slip=.85;snd.tone(500,.4,'sine',.2,160)}
 for(const o of W.cans)if(o.t<=0&&near(o,2,2.6)){o.t=7;o.g.visible=false;c.nitro=Math.min(1,c.nitro+.4);snd.tone(660,.12,'triangle',.3);snd.tone(990,.2,'triangle',.3,990,.09);for(let i=0;i<16;i++)FX.add(o.g.position.x,o.g.position.y,o.g.position.z,c.vx*.7+rnd(8),rnd(8)+2,c.vz*.7+rnd(8),'#8fd0ff',.5,.35)}}

function bump(){ // car against car, in road coordinates
 const p=W.p;
 for(let i=0;i<RACERS;i++)for(let j=i+1;j<RACERS;j++){const a=cars[i],b=cars[j],d=b.dist-a.dist,l=b.lat-a.lat,pd=4.3-Math.abs(d),pl=2.05-Math.abs(l);if(pd<=0||pl<=0||Math.abs(a.y-b.y)>1.4)continue;
  const ma=a.auto?.5:.35,mb=1-ma,slide=(c,ds,dl)=>{if(c.auto){c.dist+=ds;c.lat=clamp(c.lat+dl,-W.edge+1.2,W.edge-1.2)}else{const h=p.h[c.i];c.x+=Math.sin(h)*ds-Math.cos(h)*dl;c.z+=Math.cos(h)*ds+Math.sin(h)*dl;c.lat+=dl;c.dist+=ds}};
  if(pl<pd*.55){const s=l<0?-1:1;slide(a,0,-s*pl*ma);slide(b,0,s*pl*mb);if(!a.auto){const h=p.h[a.i],k=-s*2.2;a.vx+=-Math.cos(h)*k*.5;a.vz+=Math.sin(h)*k*.5}}
  else{const back=d>0?a:b,front=d>0?b:a,dv=back.v-front.v;slide(back,-pd*.5,0);slide(front,pd*.5,0);if(dv>0){const set=(c,v)=>{if(c.auto)c.v=v;else{const k=c.v>1?v/c.v:1;c.vx*=k;c.vz*=k;c.v=v}};set(back,front.v+dv*.15);set(front,front.v+dv*.55)}}
  if(i===0&&!me.auto&&clock-(me.hitT||0)>.3){me.hitT=clock;snd.hit(.35);shake=Math.max(shake,.16);for(let n=0;n<8;n++)FX.add((a.x+b.x)/2,a.y+.6,(a.z+b.z)/2,me.vx*.6+rnd(7),2+rnd(4),me.vz*.6+rnd(7),'#ffd98a',.35,.14,0,1,14)}}}

/* ---------- one simulation step ---------- */
function rank(){order=[...cars].sort((a,b)=>(a.finish||1e9)-(b.finish||1e9)||b.dist-a.dist);place=order.indexOf(me)+1}
function step(dt){
 clock+=dt;
 if(mode==='menu'){for(const c of cars)driveAuto(c,dt);bump();return}
 if(mode==='count'){countT+=dt;const n=Math.min(3,countT-.7|0);if(countT>.7&&n!==lampN-1&&lampN<3){lampN++;snd.tone(330,.22,'square',.16)}
  [...$('lights').children].forEach((e,i)=>e.className=i<lampN?'r':'');
  if(countT>4){mode='race';raceT=0;snd.tone(720,.6,'square',.2);[...$('lights').children].forEach(e=>e.className='g');setTimeout(()=>$('lights').hidden=true,900);say('Go!',.9);if(inp.gas){me.boost=.35}}return}
 if(mode!=='race'&&mode!=='done')return;
 raceT+=dt;const goal=W.L.laps*W.p.len;
 for(const c of cars)c.auto?driveAuto(c,dt):driveMe(dt);
 bump();
 for(const c of cars)if(!c.finish&&c.dist>=goal)c.finish=raceT;
 rank();
 if(mode==='race'){
  const lap=Math.floor(me.dist/W.p.len);if(lap>lastLap){lastLap=lap;if(lap===W.L.laps-1)say('Final lap',1.6);if(lap<W.L.laps)snd.tone(880,.25,'triangle',.3,1320)}
  const back=Math.cos(wrapA(me.h-W.p.h[me.i]))<-.3&&me.v>6;me.wrong=back?(me.wrong||0)+dt:0;if(me.wrong>.8)say('Wrong way',.3);
  if(me.finish)finish()}
 else if((doneT+=dt)>1.7&&$('end').hidden&&!doneShown){doneShown=true;$('end').hidden=false;$('touch').hidden=true;($('next').hidden?$('again'):$('next')).focus()}}
let doneShown=false;

function finish(){
 mode='done';doneT=0;doneShown=false;me.auto=true;me.lane=0;const n=place,won=n<=3,st=won?4-n:0,old=save.best[level],rec=!old||me.finish<old;
 if(rec)save.best[level]=me.finish;save.stars[level]=Math.max(save.stars[level]||0,st);
 const opens=won&&level<9&&save.open<level+2;if(opens)save.open=level+2;store();
 say(n===1?'You win!':ord(n)+' place',1.7);
 (won?[523,659,784,1047]:[392,330]).forEach((f,i)=>snd.tone(f,.35,'triangle',.3,f,i*.14));
 if(won)for(let i=0;i<260;i++)FX.add(me.x+Math.sin(me.h)*24+rnd(26),me.y+9+rnd(8),me.z+Math.cos(me.h)*24+rnd(26),rnd(6),rnd(5),rnd(6),['#e0261b','#ffd21f','#2b7de0','#22a35a','#ff6fae'][i%5],3+Math.random()*2,.42,0,1,2.4);
 $('etitle').textContent=n===1?(level===9?'Champion!':'You win!'):ord(n)+' place';
 $('esub').textContent=(won?(level===9?'You have beaten the final track.':opens?LEVELS[level+1].name+' is now open.':'Finished in '+fmt(me.finish)+'.'):'Finish in the top three to open the next level.')+(rec&&old?' New best time.':'');
 $('estars').innerHTML=stars(st);$('estars').setAttribute('aria-label',st+' of 3 stars');
 $('etable').innerHTML=order.map((c,i)=>`<li${c===me?' class="me"':''}><span>${i+1}</span><i style="background:${c.color}"></i><span>${c.name}</span><span>${fmt(c.finish||raceT+(W.L.laps*W.p.len-c.dist)/Math.max(15,c.dist/raceT))}</span></li>`).join('');
 $('next').hidden=!(level<9&&save.open>level+1);drawLevels()}

/* ---------- put the cars where the simulation says ---------- */
const prevW=[null,null];
function pose(dt){
 const night=!!W.L.night;
 for(const c of cars){const m=c.m;m.g.position.set(c.x,c.y,c.z);m.g.rotation.y=c.h;const tilt=c.air?clamp(-(c.vy||0)*.012,-.25,.25):-Math.atan(c.slopeV||0);m.g.rotation.x=tilt;
  m.b.rotation.z=c.roll;m.b.rotation.x=c.pitch;m.b.position.y=c.v>5?Math.sin(clock*31+c.id*2)*.006*(c.off?7:1):0;
  m.spin+=c.v*dt/.4;for(const w of m.wheels)w.rotation.x=m.spin;for(const f of m.front)f.rotation.y=-c.steer*.42;
  m.beam.visible=night&&c.id===0;m.sh.visible=!c.air;const br=c===me&&!c.auto&&inp.brake;m.tail.color.copy(br?tailOn:tailOff)}
 if(mode==='menu'||mode==='pause')return;
 // exhaust flames, tyre smoke, dust and skid marks
 const c=me,s=Math.sin(c.h),k=Math.cos(c.h);
 if(c.nit&&!c.auto)for(const x of[-.5,.5])for(let i=0;i<2;i++)FX.add(c.x-s*2.4+k*x,c.y+.5,c.z-k*2.4-s*x,c.vx*.8-s*6+rnd(1.5),rnd(1.5)+.6,c.vz*.8-k*6+rnd(1.5),i?'#ffcf3b':'#4fb0ff',.2,.55,-.4,.9);
 const marking=(c.slide>.25||(inp.brake&&c.v>18))&&!c.air&&!c.auto;
 for(let w=0;w<2;w++){const x=w?.9:-.9,px=c.x-s*1.3+k*x,pz=c.z-k*1.3-s*x,y=c.y+.07;
  if(marking&&!c.off){const e=[[px-k*.15,y,pz+s*.15],[px+k*.15,y,pz-s*.15]];if(prevW[w])FX.skid(prevW[w],e);prevW[w]=e;if(Math.random()<.7)FX.add(px,y+.2,pz,c.vx*.25+rnd(2),.9,c.vz*.25+rnd(2),W.L.air==='rain'?'#cfdcdd':W.L.props==='snow'?'#ffffff':'#d9d4d0',.8,.6,2.6,.34)}else prevW[w]=null;
  if(c.off&&Math.random()<.75)FX.add(px,y+.1,pz,c.vx*.3+rnd(3),2,c.vz*.3+rnd(3),W.L.land[0],.7,.5,1.9,.6,3);
  if(W.L.air==='rain'&&c.v>20)FX.add(px,y+.15,pz,c.vx*.5+rnd(2),1.6,c.vz*.5+rnd(2),'#dbe8e8',.4,.35,1.1,.28,2)}
 if(W.volcano&&Math.random()<.35)FX.add(W.volcano.x+rnd(50),200,W.volcano.z+rnd(50),rnd(30),34+Math.random()*30,rnd(30),Math.random()<.5?'#ff7a1a':'#ffd05a',4,5,0,1,18)}
const tailOn=C('#ff2a1a').multiplyScalar(1.6),tailOff=C('#8a100c');

const look=new THREE.Vector3(),camP=new THREE.Vector3();
function aim(dt){
 const c=me;let fov=62;
 if(mode==='menu'){const t=cars[3],a=t.h+Math.PI*.82+(calm?0:Math.sin(clock*.13)*.9),d=10.5;camera.position.lerp(camP.set(t.x+Math.sin(a)*d,t.y+3.6,t.z+Math.cos(a)*d),snap?1:1-Math.exp(-6*dt));look.set(t.x+Math.sin(t.h)*3,t.y+.9,t.z+Math.cos(t.h)*3);camera.lookAt(look);fov=52}
 else{
  const turn=1-Math.exp(-(c.slide>.3?3.6:6)*dt);camH+=wrapA(c.h-camH)*(snap?1:turn);
  const hood=camMode===1&&!c.auto,a=mode==='done'?camH+doneT*.35:camH,d=mode==='done'?-9:camMode===2?-12.5:-7.6-c.v*.018,up=camMode===2?6.2:2.9;
  if(hood){camera.position.set(c.x+Math.sin(c.h)*.5,c.y+1.5,c.z+Math.cos(c.h)*.5);look.set(c.x+Math.sin(c.h)*20,c.y+1.1+(c.slopeV||0)*20,c.z+Math.cos(c.h)*20)}
  else{const bk=c.dist+d,gy=at(W.p,bk,tmp).y;camera.position.set(c.x+Math.sin(a)*d,Math.max(c.y+up-(c.slopeV||0)*3,gy+1.6),c.z+Math.cos(a)*d);look.set(c.x+Math.sin(camH)*7,c.y+1.15+(c.slopeV||0)*7,c.z+Math.cos(camH)*7)}
  if(shake>.005&&!calm){camera.position.x+=rnd(shake);camera.position.y+=rnd(shake);shake*=Math.exp(-7*dt)}else shake=0;
  camera.lookAt(look);fov=60+clamp(c.v/VMAX,0,1.4)*14+(c.nit&&!c.auto?6:0)}
 snap=false;const tall=camera.aspect<.8?14:0;camera.fov+=(fov+tall-camera.fov)*(1-Math.exp(-5*dt));
 camera.updateProjectionMatrix();
 const f=mode==='menu'?cars[3]:me;sun.target.position.set(f.x+Math.sin(f.h)*28,f.y,f.z+Math.cos(f.h)*28);sun.position.copy(sun.target.position).addScaledVector(W.sunDir,200)}
let snap=true;

/* ---------- head-up display ---------- */
const ord=n=>n+(['th','st','nd','rd'][n]||'th'),fmt=t=>(t/60|0)+':'+(t%60).toFixed(2).padStart(5,'0');
const say=(t,s)=>{$('msg').textContent=t;msgT=s};
let mapBg=null,mapK=null;
function drawMapBg(){const p=W.p,x0=Math.min(...p.x),x1=Math.max(...p.x),z0=Math.min(...p.z),z1=Math.max(...p.z),k=300/Math.max(x1-x0,z1-z0);mapK=(x,z)=>[170+(x-(x0+x1)/2)*k,170+(z-(z0+z1)/2)*k];
 mapBg=document.createElement('canvas');mapBg.width=mapBg.height=340;const g=mapBg.getContext('2d');g.lineJoin='round';for(const[w,c]of[[22,'#1d1512'],[13,'#ffffff']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();for(let i=0;i<p.N;i+=3)g.lineTo(...mapK(p.x[i],p.z[i]));g.closePath();g.stroke()}
 const[a,b]=mapK(p.x[0],p.z[0]);g.save();g.translate(a,b);g.rotate(-p.h[0]);g.fillStyle='#e0261b';g.fillRect(-13,-4,26,8);g.restore()}
function hud(dt){
 if(msgT>0&&(msgT-=dt)<=0)$('msg').textContent='';
 const L=W.L,set=(id,t)=>{const e=$(id);if(e._t!==t)e.innerHTML=e._t=t};
 set('pos',`${place}<small>${ord(place).slice(-2)} of ${RACERS}</small>`);set('lap',`Lap ${clamp(Math.floor(me.dist/W.p.len)+1,1,L.laps)} of ${L.laps}`);
 set('time',fmt(me.finish||raceT));set('best',save.best[level]?'Best '+fmt(save.best[level]):'');set('kmh',`${Math.round(Math.abs(me.v)*3.6)}<small> km/h</small>`);
 $('nitro').firstElementChild.style.transform=`scaleX(${me.nitro})`;$('help').style.visibility=raceT>9?'hidden':'visible';
 const g=$('map').getContext('2d');g.clearRect(0,0,340,340);g.drawImage(mapBg,0,0);for(let i=RACERS-1;i>=0;i--){const c=cars[i],[x,y]=mapK(c.x,c.z);g.beginPath();g.arc(x,y,i?9:14,0,TAU);g.fillStyle=c.color;g.fill();g.lineWidth=i?3:5;g.strokeStyle=i?'#1d1512':'#1d1512';g.stroke();if(!i){g.lineWidth=2;g.strokeStyle='#fff';g.beginPath();g.arc(x,y,17,0,TAU);g.stroke()}}}

/* ---------- menu ---------- */
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.3-5 7.2-.9z" fill="',stars=n=>[0,1,2].map(i=>STAR+(i<n?'#ffd21f" stroke="#1d1512" stroke-width="1.4':'#0003" stroke="#0005')+'"/></svg>').join('');
const PATHS=LEVELS.map(L=>{const p=buildPath(L),x0=Math.min(...p.x),x1=Math.max(...p.x),z0=Math.min(...p.z),z1=Math.max(...p.z);let d='';for(let i=0;i<p.N;i+=6)d+=(i?'L':'M')+p.x[i].toFixed()+' '+p.z[i].toFixed();return`<svg class="map" aria-hidden="true" viewBox="${x0-20} ${z0-20} ${x1-x0+40} ${z1-z0+40}"><path d="${d}Z" fill="none" stroke="#fff" stroke-width="5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`});
function drawLevels(){
 $('levels').innerHTML=LEVELS.map((L,i)=>{const lock=i>=save.open;return`<button id="lv${i+1}" style="background:${L.card}" class="${lock?'lock':''}" aria-pressed="${i===level}" aria-label="Level ${i+1}, ${L.name}${lock?', locked':`, ${save.stars[i]||0} of 3 stars`}">${PATHS[i]}<b>${i+1}</b>${lock?'<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10V7a6 6 0 0112 0v3h1.5v12h-15V10zm3 0h6V7a3 3 0 00-6 0z" fill="#fff"/></svg>':`<span class="stars">${stars(save.stars[i]||0)}</span>`}</button>`}).join('');
 const L=LEVELS[level],lock=level>=save.open;$('lname').textContent=`${level+1}. ${L.name}`;$('lnote').textContent=lock?`Finish in the top three on ${LEVELS[level-1].name} to open this track.`:L.note+(save.best[level]?`. Best ${fmt(save.best[level])}`:'')+'.';$('race').disabled=lock;$('race').textContent=lock?'Locked':'Race'}
$('paints').innerHTML=PAINTS.map(([n,c],i)=>`<button aria-label="${n}" aria-pressed="${i===save.paint}"><i style="background:${c}"></i></button>`).join('');
$('paints').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=[...$('paints').children].indexOf(b);setPaint(i);[...$('paints').children].forEach((x,j)=>x.setAttribute('aria-pressed',i===j))};
$('levels').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.id.slice(2)-1;if(i===level)return;level=i;drawLevels();$('lv'+(i+1)).focus();$('lv'+(i+1)).scrollIntoView({block:'nearest',inline:'center'});requestAnimationFrame(()=>setTimeout(showMenu,0))};
const labelSound=()=>{for(const i of['snd1','snd2'])$(i).textContent=save.mute?'Sound off':'Sound on'};

function load(){if(W&&W.idx===level)return;buildWorld(level);drawMapBg()}
function showMenu(){
 load();mode='menu';grid();for(const c of cars){c.auto=true;c.v=30}me.lane=-2;snap=true;$('menu').hidden=false;for(const i of['hud','end','pause','touch'])$(i).hidden=true;drawLevels();resize()}
function startRace(){
 if(level>=save.open)return;snd.start();load();grid();mode='count';countT=0;lampN=0;raceT=0;lastLap=0;place=RACERS;doneShown=false;msgT=0;$('msg').textContent='';snap=true;for(const k in keys)keys[k]=false;for(const c of W.cans){c.t=0;c.g.visible=true}
 for(const i of['menu','end','pause'])$(i).hidden=true;$('hud').hidden=false;$('lights').hidden=false;[...$('lights').children].forEach(e=>e.className='');$('touch').hidden=!touchOn;document.body.classList.toggle('hasTouch',touchOn);$('view').focus({preventScroll:true});resize()}
let before='race';
function pause(menu){
 if(mode!=='race'&&mode!=='count'&&!menu)return;before=menu?'menu':mode;if(!menu){mode='pause'}$('ptitle').textContent=menu?'How to play':'Paused';$('resume').textContent=menu?'Got it':'Keep racing';$('restart').hidden=$('quit').hidden=!!menu;$('pause').hidden=false;$('resume').focus()}
function resume(){$('pause').hidden=true;if(before!=='menu'){mode=before;for(const k in keys)keys[k]=false;$('view').focus({preventScroll:true})}else $('race').focus()}
function reset(){if(mode!=='race')return;const q=at(W.p,me.dist,tmp);me.x=q.x;me.z=q.z;me.y=q.y;me.h=q.h;me.vx=Math.sin(q.h)*8;me.vz=Math.cos(q.h)*8;me.vy=0;me.air=false;me.slip=0;snap=true}

$('race').onclick=$('again').onclick=$('restart').onclick=startRace;$('next').onclick=()=>{level=Math.min(9,level+1);startRace()};
$('tomenu').onclick=$('quit').onclick=()=>{showMenu();$('race').focus()};$('resume').onclick=resume;$('pauseb').onclick=()=>pause();$('how').onclick=()=>pause(true);$('snd1').onclick=$('snd2').onclick=()=>snd.mute();
addEventListener('keydown',e=>{
 if(!$('pause').hidden){if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat)resume();return}
 if(mode!=='race'&&mode!=='count')return;const k=KM[e.code];if(k){keys[k]=true;e.preventDefault()}
 if(e.repeat)return;if(e.code==='KeyC')camMode=(camMode+1)%3;else if(e.code==='KeyR')reset();else if(e.code==='KeyP'||e.code==='Escape')pause();else if(e.code==='KeyM')snd.mute()});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)keys[k]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
for(const b of document.querySelectorAll('#touch button')){const k=b.dataset.k,on=v=>e=>{e.preventDefault();keys[k]=v;b.classList.toggle('on',v);if(v)b.setPointerCapture(e.pointerId)};b.onpointerdown=on(true);b.onpointerup=b.onpointercancel=b.onlostpointercapture=on(false);b.oncontextmenu=e=>e.preventDefault()}
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touchOn){touchOn=true;document.body.classList.add('hasTouch');if(mode==='race'||mode==='count')$('touch').hidden=false}});

/* ---------- main loop ---------- */
let ratio=Math.min(devicePixelRatio||1,2),slow=0;
function resize(){
 const w=innerWidth||1,h=innerHeight||1;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;FX.mat.uniforms.h.value=h*ratio*.9;
 if(mode==='menu'){const s=$('sheet').offsetHeight;camera.setViewOffset(w,h,0,s*.42,w,h)}else camera.clearViewOffset();camera.updateProjectionMatrix()}
addEventListener('resize',resize);
function advance(dt){
 readInput();if(mode!=='pause'){const n=Math.max(1,Math.ceil(dt*60));for(let i=0;i<n;i++)step(dt/n);pose(dt);FX.step(dt)}
 aim(dt);animateWorld(mode==='pause'?0:dt,clock);if(mode!=='menu')hud(dt);
 snd.drive((mode==='race'||mode==='count'||mode==='done')&&!save.mute,mode==='count'?(inp.gas?30:0):me.v,inp.gas,me.auto?0:Math.max(me.slide,me.slip>0?.6:0),me.nit&&!me.auto)}
let last=0;
function frame(t){
 requestAnimationFrame(frame);const raw=(t-last)/1000;last=t;const dt=clamp(raw,0,.08);advance(dt);renderer.render(scene,camera);
 // drop the resolution a step at a time if this device can't keep up
 if(raw>.028&&raw<.3)slow++;else slow=Math.max(0,slow-1);if(slow>70&&ratio>.7){ratio=Math.max(.7,ratio*.8);slow=0;resize()}}
setPaint(save.paint);labelSound();
const ready=document.fonts&&document.fonts.load?Promise.race([document.fonts.load('italic 800 40px "Barlow Condensed"'),new Promise(r=>setTimeout(r,1500))]):Promise.resolve();
ready.catch(()=>{}).then(()=>setTimeout(()=>{showMenu();$('lv'+(level+1)).scrollIntoView({block:'nearest',inline:'center'});$('load').hidden=true;requestAnimationFrame(frame)},30));
