/* What grows or stands beside the road in each level. Local +z of anything turned with facing() looks at the road. */
function buildTheme(k){
 const{L,p,r,kind,add,sky,scatter,place,pickC,tint,facing,roundTree,pines,rocks,lamps,balloons,ridge,nearest,blocked,sprite}=k,two={side:THREE.DoubleSide};
 const themes={
 meadow(){
  for(const o of place(6,14,60,11,()=>({}))){ // windmills
   const g=add(new THREE.Group());g.position.set(o.x,o.y-.5,o.z);g.rotation.y=Math.atan2(-o.x,-o.z);
   const b=new THREE.Mesh(cyl(2.4,4,14,8),flat('#f6efe2')),cap=new THREE.Mesh(cone(3,3.4,14,8),flat('#b8402c')),door=new THREE.Mesh(box(1.6,2.8,.4),lam('#7a5236')),hub=new THREE.Group();
   door.position.z=3.7;hub.position.set(0,13.4,3.3);
   for(let i=0;i<4;i++){const a=new THREE.Group(),m=new THREE.Mesh(box(1.9,9,.14,1.2),lam('#fffaf0')),sp=new THREE.Mesh(box(.28,10.4,.24),lam('#7a5236'));a.rotation.z=i*Math.PI/2;m.position.x=.8;m.castShadow=true;a.add(m,sp);hub.add(a)}
   b.castShadow=cap.castShadow=true;g.add(b,cap,door,hub);W.spin.push({o:hub,rz:.6});blocked.push([o.x,o.z,9])}
  roundTree(place(330,3,170,3,tint(['#4c9a34','#5eae3e','#3f8a36','#7cbf45'])));
  scatter([[cyl(.03,.03,.5,4),lam('#4c9a34')],[ball(.2,.55),lam(white),1]],place(700,.6,40,.5,()=>({s:mix(.8,1.6,r()),c:pickC(['#ffe03b',white,'#f2574b','#b07be8'])})),false);
  scatter([[cyl(1.3,1.3,1.5,14).rotateZ(Math.PI/2).translate(.75,1.2,0),lam('#e0b84f')]],place(50,3,50,3,()=>({s:mix(.8,1.2,r())})));
  balloons(5,['#e0261b','#2b7de0','#ffb31f','#8c4bc9','#1f9e6b']);ridge(34,'#7fb58f',60,150,130,260,'dome')},

 beach(){
  const trunk=[];for(let i=0;i<5;i++)trunk.push([new THREE.CylinderGeometry(.24-.02*i,.28-.02*i,1.7,6).translate(i*i*.11,.8+i*1.6,0),lam(i%2?'#a37b4e':'#93693f')]);
  const v=[],ix=[];for(let n=0;n<8;n++){const a=n/8*TAU,c=Math.cos(a),s=Math.sin(a),b=v.length/3;
   for(let j=0;j<=4;j++){const d=j*.95,w=.75*Math.sin((j+.6)/4.6*Math.PI),y=8+.5*j-.32*j*j;v.push(1.8+c*d-s*w,y-.25*w,s*d+c*w,1.8+c*d,y,s*d,1.8+c*d+s*w,y-.25*w,s*d-c*w)}
   for(let j=0;j<4;j++){const q=b+j*3;ix.push(q,q+3,q+1,q+1,q+3,q+4,q+1,q+4,q+2,q+2,q+4,q+5)}}
  scatter([...trunk,[geo(v,ix),lam(white,two),1],[ball(.32).translate(1.5,7.7,.3),lam('#6b4423')]],place(230,2,60,2,tint(['#3f9a45','#56ae4b','#2f8a4b'])));
  scatter([[cyl(.06,.06,2.6,5),lam('#eeeeee')],[new THREE.ConeGeometry(2,.8,8,1,true).translate(0,2.7,0),flat(white,two),1]],place(90,2,26,2.4,()=>({s:1.15,c:pickC(['#e0261b','#ffd21f','#1b8fc4',white,'#f27e1b'])})));
  rocks(60,['#b9a58a','#a08d78'],3,50);
  const boats=[];for(let t=0;t<900&&boats.length<26;t++){const x=(r()-.5)*1100,z=(r()-.5)*900;if(nearest(x,z,8)>85)boats.push({x,z,y:-1.6,ry:r()*TAU,s:mix(1,1.8,r()),c:pickC(['#e0261b',white,'#1b6fc4'])})}
  scatter([[box(3,1.4,9,-.2),lam(white),1],[box(.2,11,.2,1),lam('#7a5236')],[geo([0,2,.3,0,11.5,.3,0,2,5.2,0,2,-.3,0,10,-.3,0,2,-4]),lam('#fff7ea',two)]],boats);
  ridge(9,'#4f9d80',50,120,110,220,'dome')},

 maple(){
  roundTree(place(560,2,150,3,tint(['#d2481f','#e8791e','#f0a824','#b5331d','#d8912a'])));pines(place(130,10,170,3,tint(['#4d6b3a','#5d7a3c'])));rocks(90,['#8c7f74','#a3968a']);
  scatter([[cyl(.55,.55,3.4,9).rotateZ(Math.PI/2).translate(1.7,.5,0),lam('#7a5236')]],place(50,2,40,3,()=>({s:mix(.8,1.3,r())})));
  ridge(32,'#b0714f',80,210,120,240,'cone')},

 canyon(){
  const g0='#4f8a45',arm=(x,y,h)=>[new THREE.CylinderGeometry(.34,.36,h,7).translate(x,y,0),lam(g0)],bar=(x,y,w)=>[new THREE.CylinderGeometry(.32,.32,w,7).rotateZ(Math.PI/2).translate(x,y,0),lam(g0)];
  scatter([[cyl(.5,.55,5,8),lam(g0)],[ball(.5,5),lam(g0)],bar(1,2.2,1.5),arm(1.6,3.1,2.1),bar(-.9,3,1.3),arm(-1.4,3.7,1.7)],place(170,2,90,1.8,()=>({s:mix(.7,1.3,r())})));
  const mesa=(a,b,h,y)=>{const g=new THREE.CylinderGeometry(a,b,h,11,2).translate(0,y+h/2,0),P=g.attributes.position,n=makeNoise(6);for(let i=0;i<P.count;i++){const t=.8+.4*n(P.getX(i)*60+80,P.getZ(i)*60+80);P.setX(i,P.getX(i)*t);P.setZ(i,P.getZ(i)*t)}g.computeVertexNormals();return g};
  scatter([[mesa(1.15,1.6,.35,-.1),flat('#c4693f')],[mesa(.95,1.05,.3,.25),flat('#a94e2d')],[mesa(.9,.95,.22,.55),flat('#d98754')],[mesa(.82,.86,.2,.77),flat('#b0532f')]],place(46,30,240,32,()=>({sx:mix(13,24,r()),sy:mix(24,62,r())})));
  rocks(260,['#b9603a','#cf7a4c','#a14f30'],1,150,.6,4.5);ridge(30,'#c0694a',90,220,90,190,'cone')},

 city(){
  for(let n=0;n<3;n++)for(const v of[0,1]){const l=place(75,12,150,15,i=>({sx:mix(13,21,r()),sy:mix(16,34+n*26,r()**1.3),y:-1,ry:p.h[i],c:pickC(['#5c5470','#6d5a72','#4b4f6e','#75606b'])}));
   const g=box(1,1,1),u=g.attributes.uv;for(let i=0;i<24;i++)i>7&&i<16?u.setXY(i,0,0):u.setY(i,u.getY(i)*(1+n*.6)); // no windows on the roof
   scatter([[g,lam(white,{emissive:C(white),emissiveMap:T.wins[v],emissiveIntensity:.85}),1]],l)}
  scatter([[box(6,2.6,.4,3.2),new THREE.MeshBasicMaterial({toneMapped:false}),1],[cyl(.2,.2,4),lam('#55506a')]],place(46,2,7,2,(i,s)=>({ry:facing(i,s),c:pickC(['#ff4d6d','#ffd21f','#38d9c9','#ff8a1c'])})));
  roundTree(place(90,1,9,1.5,()=>({s:mix(.5,.75,r()),c:pickC(['#3f7a5a','#4d8a5c'])})));lamps('#ffc478',30);ridge(80,'#4a3563',70,260,30,70,'box')},

 snow(){
  scatter([[box(7,4,6),lam('#8a5a3a')],[new THREE.CylinderGeometry(.01,5.6,3.2,4,1).rotateY(Math.PI/4).translate(0,5.6,0),flat(white)],[box(1.4,1.4,.2,1.6).translate(1.8,0,3),new THREE.MeshBasicMaterial({color:C('#ffd27a')})],[box(1.3,2.4,.2).translate(-1.4,0,3),lam('#4a2f20')]],place(18,8,50,7,(i,s)=>({ry:facing(i,s)})));
  pines(place(520,2,160,3,tint(['#3f6f62','#4a7d6b','#dfeaf0','#c9dde4'])));rocks(120,['#8496a4','#a9b9c4'],1,130,.8,3.4);
  scatter([[ball(1,.8),lam(white)],[ball(.72,2.2),lam(white)],[ball(.5,3.2),lam(white)],[new THREE.ConeGeometry(.1,.7,6).rotateX(Math.PI/2).translate(0,3.2,.75),lam('#f27e1b')],[cyl(.42,.42,.6,10).translate(0,3.55,0),lam('#2a2424')],[cyl(.7,.7,.08,10).translate(0,3.5,0),lam('#2a2424')],[new THREE.TorusGeometry(.5,.14,6,12).rotateX(Math.PI/2).translate(0,2.75,0),lam(white),1]],place(26,1.5,9,1.6,(i,s)=>({ry:facing(i,s),c:pickC(['#e0261b','#1c62b8','#22a35a'])})));
  ridge(40,'#a9c4da',150,360,110,220,'cone')},

 lava(){
  rocks(420,['#33262a','#45343a','#221a1d'],1,160,.8,5);
  const hot=()=>flat('#ff7a22',{emissive:C('#ff3c08')});
  scatter([[new THREE.ConeGeometry(.5,4,5).translate(0,1.6,0),hot()],[new THREE.ConeGeometry(.35,2.6,5).rotateZ(-.5).translate(.7,.9,0),hot()]],place(120,1.5,60,1.6,()=>({s:mix(.6,1.5,r())})));
  scatter([[cyl(.2,.45,5,6),lam('#1b1314')],[cyl(.08,.18,2.6,5).rotateZ(.8).translate(0,2.6,0),lam('#1b1314')],[cyl(.08,.16,2.2,5).rotateZ(-.9).translate(0,3.4,0),lam('#1b1314')]],place(110,2,80,1.5,()=>({s:mix(.8,1.5,r())})));
  const g=new THREE.CylinderGeometry(38,230,210,40,10,true).translate(0,90,0),P=g.attributes.position,n=makeNoise(3),c=[];
  for(let i=0;i<P.count;i++){const y=P.getY(i),an=Math.atan2(P.getZ(i),P.getX(i)),t=.86+.3*n(P.getX(i)*2+900,P.getZ(i)*2+900),flow=Math.pow(Math.max(0,Math.sin(an*5+y*.015)),9)*smooth(10,190,y),q=C('#33201f').lerp(C('#ff6a1a'),clamp(flow+smooth(182,198,y),0,1));P.setX(i,P.getX(i)*t);P.setZ(i,P.getZ(i)*t);c.push(q.r,q.g,q.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const v=add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,...two})));v.position.set(-120,0,-640);
  const gl=add(new THREE.Sprite(new THREE.SpriteMaterial({map:T.glow,color:C('#ff6a1a'),fog:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));gl.scale.set(330,260,1);gl.position.set(-120,215,-640);
  W.volcano=new THREE.Vector3(-120,200,-640);lamps('#ff9a4a',46);ridge(30,'#4f1c1c',90,240,90,180,'cone')},

 jungle(){
  const st=n=>[box(1-n*.17,.17,1-n*.17,n*.17),lam(n%2?'#8f9a80':'#7c8870')];
  scatter([st(0),st(1),st(2),st(3),[box(.34,.2,.34,.68),lam('#9aa58a')],[box(.12,.14,.02,.68).translate(0,0,.17),lam('#222b25')]],place(8,32,90,24,(i,s)=>({s:mix(24,34,r()),y:-2,ry:facing(i,s)})).map(o=>(blocked.push([o.x,o.z,19]),o)));
  scatter([[cyl(.45,1,9,7),lam('#5b4a35')],[blob(4.2,10,0,0,.55,3),flat(white),1],[blob(3,12.2,1,.6,.5,5),flat(white),1],[blob(2.4,8.2,-2.6,.8,.5,6),flat(white),1]],place(330,3,130,4,tint(['#2d7a3b','#3c8f45','#246b3d','#56a04a'])));
  const v=[],ix=[];for(let n=0;n<7;n++){const a=n/7*TAU,c=Math.cos(a),s=Math.sin(a),b=v.length/3;v.push(-s*.12,0,c*.12,s*.12,0,-c*.12,c*1.1-s*.42,1.3,s*1.1+c*.42,c*1.1+s*.42,1.3,s*1.1-c*.42,c*2.3,.7,s*2.3);ix.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)}
  scatter([[geo(v,ix),lam(white,two),1]],place(620,.8,60,1,tint(['#4fae4b','#3a9446','#79c055'])),false);
  scatter([[cyl(.16,.22,1,6),lam('#f2e8d5')],[half(.8,10).translate(0,.9,0),lam(white),1]],place(110,.8,24,1,()=>({s:mix(.7,1.7,r()),c:pickC(['#e0403a','#f29a2e','#c05ad0'])})));
  rocks(90,['#66736a','#7c8a7c']);ridge(30,'#5f857a',110,260,110,210,'cone')},

 candy(){
  scatter([[cyl(.16,.16,5),lam('#fffaf2')],[new THREE.CylinderGeometry(2,2,.55,22).rotateX(Math.PI/2).translate(0,6.4,0),[lam(white),lam(white,{map:T.swirl}),lam(white,{map:T.swirl})],1]],place(230,2,110,2.2,(i,s)=>({s:mix(.7,1.5,r()),ry:facing(i,s)+(r()-.5)*1.6,c:pickC(['#ff3d7f','#ff9a2e','#8d5bf0','#25b7a5','#ffd21f','#3f9cf0'])})));
  const cane=canvasTex(32,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,32,64);g.fillStyle='#e3273f';for(let y=-64;y<64;y+=32){g.beginPath();g.moveTo(0,y+32);g.lineTo(32,y);g.lineTo(32,y+16);g.lineTo(0,y+48);g.fill()}},1);cane.repeat.set(4,1);
  const pts=[];for(let i=0;i<=20;i++){const t=i/20;if(t<.65)pts.push(new THREE.Vector3(0,t/.65*5,0));else{const a=(t-.65)/.35*Math.PI;pts.push(new THREE.Vector3(1.1-Math.cos(a)*1.1,5+Math.sin(a)*1.1,0))}}
  scatter([[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.3,8),lam(white,{map:cane})]],place(110,1.5,60,2,()=>({s:mix(.8,1.5,r())})));
  scatter([[half(1.6).scale(1,1.15,1),new THREE.MeshPhongMaterial({shininess:80,specular:0x777777}),1]],place(260,1.5,100,2,()=>({s:mix(.5,1.5,r()),c:pickC(['#ff6f91','#7ed957','#ffb03a','#b57bee','#4fc3f7'])})));
  scatter([[cyl(1.5,1.05,1.7,14),lam('#e5a052')],[blob(1.75,2.4,0,0,.6,2),lam(white),1],[blob(1.15,3.4,0,0,.65,4),lam(white),1],[ball(.36,4.3),lam('#d51f35')]],place(90,3,70,4,()=>({s:mix(1,2.4,r()),c:pickC(['#fff3f7','#ffb1d0','#9fe3cf','#8a5436'])})));
  balloons(5,['#ff3d7f','#8d5bf0','#25b7a5']);ridge(32,'#f08fc0',90,210,110,210,'dome')},

 moon(){
  const claim=l=>(l.forEach(o=>blocked.push([o.x,o.z,(o.s||1)*1.2])),l),rim=()=>new THREE.TorusGeometry(1,.035,5,20).rotateX(Math.PI/2).translate(0,.16,0);
  scatter([[cyl(1.08,1.15,.14,20),lam('#e8e8ec')],[blob(.3,.35,.2,.2,1,3),flat('#4fa35a')],[blob(.22,.3,-.35,-.1,1,4),flat('#5cb863')],[rim(),new THREE.MeshBasicMaterial({color:C('#ffb35a')})],[half(1,20).translate(0,.14,0),new THREE.MeshPhongMaterial({color:C('#8fd0e8'),shininess:120,specular:0xffffff,transparent:true,opacity:.5})]],claim(place(26,14,90,13,()=>({s:mix(6,12,r())}))));
  scatter([[cyl(1.4,1.6,11,12),lam('#f2f2f5')],[cone(1.4,3.6,11,12),lam('#e0261b')],[box(.25,3.4,5.4),lam('#e0261b')],[box(5.4,3.4,.25),lam('#e0261b')],[new THREE.CylinderGeometry(1.45,1.45,.9,12).translate(0,8,0),lam('#2a2930')]],place(9,12,70,6,()=>({s:mix(1,1.8,r()),y:.2})));
  scatter([[cyl(.2,.3,4),lam('#c9c9cf')],[new THREE.SphereGeometry(2.6,14,6,0,TAU,0,1).rotateX(Math.PI).translate(0,2.6,0).rotateX(.7).translate(0,3.6,0),lam('#e8e8ec',two)]],place(24,5,60,4,()=>({s:mix(.8,1.8,r())})));
  scatter([[new THREE.TorusGeometry(1,.2,6,18).rotateX(Math.PI/2).scale(1,.8,1),flat('#b1b0b6')],[new THREE.CircleGeometry(.95,18).rotateX(-Math.PI/2).translate(0,.04,0),lam('#63626a')]],place(80,10,140,13,()=>({s:mix(4,12,r())})));
  rocks(330,['#8d8c92','#a5a4aa','#6f6e76'],1,170,.5,4);lamps('#bfe0ff',44);
  const earth=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#1f62b5';g.fillRect(0,0,w,h);const q=rng(12);for(let n=0;n<9;n++){let x=q()*w,y=40+q()*170;for(let i=0;i<46;i++){g.fillStyle=q()<.6?'#3f8f4a':'#b09a5c';g.beginPath();g.arc(x,y,5+q()*13,0,TAU);g.fill();x+=(q()-.5)*26;y+=(q()-.5)*20}}
   g.fillStyle='#ffffffb0';for(let i=0;i<70;i++){g.beginPath();g.ellipse(q()*w,q()*h,14+q()*46,2+q()*6,(q()-.5)*.5,0,TAU);g.fill()}g.fillRect(0,0,w,14);g.fillRect(0,h-14,w,14)});
  const e=new THREE.Mesh(new THREE.SphereGeometry(125,40,28),new THREE.MeshLambertMaterial({map:earth,fog:false}));e.position.set(620,330,-900);e.rotation.z=.35;sky.add(e);W.spin.push({o:e,ry:.02});
  sprite(T.glow,'#3f86d8',620,330,-905,420,420,.5);ridge(34,'#5c5b66',60,170,120,240,'cone')}
 };
 themes[kind]()}
