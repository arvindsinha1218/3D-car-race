/* The ten levels. Each pts list is a closed loop of control points in metres; the start line is placed on the straightest stretch. */
const LEVELS=[
{name:'Windmill Meadow',note:'A gentle first lap',laps:3,ai:.74,hw:10,hill:4,
 pts:[[-180,-90],[0,-110],[180,-90],[235,0],[180,90],[60,80],[0,40],[-60,80],[-180,90],[-235,0]],
 sky:['#2f8fe0','#bfe6fa'],fog:[160,720],land:['#6cb544','#8fcb55'],verge:'#79bd49',road:'#5a5d63',far:'#8fbfae',props:'meadow',sun:'#fff0cf',card:'#4d9d35'},
{name:'Palm Beach',note:'Sea on every side',laps:3,ai:.78,hw:10,hill:3,
 pts:[[-240,-60],[-160,-140],[-20,-130],[60,-70],[150,-120],[250,-80],[260,40],[170,110],[50,70],[-60,120],[-190,120],[-260,40]],
 sky:['#1d9be0','#c8f1f5'],fog:[180,800],land:['#f0d79a','#e6c67f'],verge:'#ecd08c',road:'#6b675f',far:'#6fb59c',liquid:'#12a5b8',props:'beach',sun:'#fff3d0',card:'#0f93a8'},
{name:'Maple Forest',note:'Twisty, with falling leaves',laps:2,ai:.81,hw:9.5,hill:7,
 pts:[[-230,-120],[-80,-150],[60,-130],[110,-60],[200,-60],[260,20],[210,120],[100,130],[50,50],[-40,20],[-90,90],[-190,130],[-270,60],[-210,-20]],
 sky:['#e08a4a','#ffe1ad'],fog:[110,560],land:['#a8783a','#c08f43'],verge:'#b5893f',road:'#544e4c',far:'#c98a5c',props:'maple',sun:'#ffd79a',air:'leaf',card:'#c2571f'},
{name:'Red Canyon',note:'Long straights, tight hairpins',laps:2,ai:.84,hw:9.5,jumps:1,hill:7,
 pts:[[-280,-130],[0,-150],[240,-140],[290,-85],[240,-30],[60,-40],[5,10],[60,60],[230,60],[280,110],[230,160],[-60,150],[-150,90],[-160,0],[-260,-30],[-310,-80]],
 sky:['#3f8ccf','#ffdcb0'],fog:[180,760],land:['#cf7440','#dd8d52'],verge:'#d8864c',road:'#63564f',far:'#c0694a',props:'canyon',sun:'#ffe2b5',card:'#b84a22'},
{name:'Midnight City',note:'Square corners under street lights',laps:2,ai:.86,hw:9.5,hill:2,night:1,
 pts:[[-235,-160],[-60,-160],[55,-160],[92,-125],[92,-55],[128,-20],[225,-20],[262,15],[262,125],[225,160],[65,160],[30,125],[30,75],[-5,40],[-95,40],[-130,75],[-130,125],[-165,160],[-235,160],[-270,125],[-270,-125]],
 sky:['#171233','#6d3f70'],fog:[120,620],land:['#3a3748','#454155'],verge:'#4c485c',road:'#3b3a45',far:'#3d2a52',props:'city',sun:'#c5b8ff',card:'#4a2f78'},
{name:'Frozen Pass',note:'Snow on the road, so brake early',laps:2,ai:.85,hw:9.5,jumps:1,hill:9,grip:.55,
 pts:[[-260,-40],[-230,-140],[-110,-170],[-20,-110],[80,-170],[210,-160],[270,-70],[200,0],[90,-20],[20,40],[100,100],[220,90],[280,150],[190,215],[0,200],[-90,130],[-170,180],[-270,130],[-220,40]],
 sky:['#6ba6d4','#eef6fb'],fog:[90,480],land:['#f2f7fb','#dfeaf3'],verge:'#e6eff6',road:'#a9bccb',far:'#b4cde0',props:'snow',sun:'#fff6ea',air:'snow',card:'#4b8db8'},
{name:'Lava Ridge',note:'Round the mouth of a volcano',laps:2,ai:.9,hw:9,jumps:1,hill:8,night:1,
 pts:[[-60,-205],[80,-200],[190,-140],[150,-50],[210,30],[290,90],[220,180],[90,170],[30,90],[-50,110],[-90,200],[-210,195],[-275,95],[-195,30],[-115,-25],[-185,-95],[-160,-185]],
 sky:['#2a0f16','#b8401f'],fog:[110,560],land:['#3b2a2b','#4c3433'],verge:'#4a3534',road:'#4a4347',far:'#5c201d',liquid:'#ff5a12',props:'lava',sun:'#ffb58a',air:'ember',card:'#8f1f12'},
{name:'Monsoon Jungle',note:'Heavy rain and slippery bends',laps:2,ai:.91,hw:9,jumps:1,hill:8,grip:.68,
 pts:[[-270,-150],[-150,-190],[-60,-130],[-85,-35],[0,15],[75,-45],[55,-150],[140,-205],[260,-160],[285,-40],[195,20],[215,110],[270,185],[165,230],[70,160],[-20,120],[-90,195],[-210,205],[-285,125],[-205,50],[-270,-40]],
 sky:['#4b6a6c','#b4c9bf'],fog:[60,380],land:['#2f7a3d','#48934a'],verge:'#3f8843',road:'#4b5356',far:'#6f9488',props:'jungle',sun:'#dfeee4',air:'rain',card:'#1f6b45'},
{name:'Candy Kingdom',note:'Sweet to look at, hard to win',laps:2,ai:.95,hw:8.5,jumps:2,hill:9,
 pts:[[-285,0],[-255,-130],[-145,-185],[-70,-105],[10,-130],[70,-215],[190,-215],[265,-125],[185,-50],[85,-40],[60,40],[150,80],[260,45],[310,130],[225,215],[90,175],[0,210],[-90,155],[-65,50],[-145,5],[-195,80],[-195,190],[-290,205],[-325,100]],
 sky:['#f58fc0','#fff0d2'],fog:[140,620],land:['#ffc2dc','#ffd9e8'],verge:'#b9ecd6',road:'#8b5a6b',far:'#f3a3cd',props:'candy',sun:'#fff3e2',card:'#d8418a'},
{name:'Moon Base Final',note:'Low gravity, longest lap',laps:2,ai:.985,hw:8.5,jumps:3,hill:11,grav:9,night:1,
 pts:[[-300,-70],[-280,-185],[-170,-225],[-85,-155],[-120,-50],[-40,5],[35,-65],[10,-180],[110,-235],[225,-195],[200,-90],[290,-30],[315,85],[220,135],[120,75],[40,125],[90,215],[20,275],[-95,225],[-70,120],[-160,65],[-215,145],[-200,240],[-300,255],[-350,145],[-290,50]],
 sky:['#05060d','#23233a'],fog:[220,820],land:['#8d8c92','#a3a1a6'],verge:'#97959c',road:'#4d4c58',far:'#55545f',props:'moon',sun:'#ffffff',card:'#55536b'}];
const WALL=7; // grass between the road edge and the barrier, in metres

/* Control points -> evenly spaced samples: position, heading, height, curvature. No drawing code here. */
function buildPath(L){
 const P=L.pts,n=P.length,raw=[];
 for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];
  for(let j=0;j<40;j++){const t=j/40,q=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);raw.push([q(0),q(1)])}}
 const even=(R,N)=>{const m=R.length,c=[0];for(let i=0;i<m;i++){const a=R[i],b=R[(i+1)%m];c.push(c[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const out=[];let j=0;for(let i=0;i<N;i++){const s=c[m]*i/N;while(c[j+1]<s)j++;const t=(s-c[j])/(c[j+1]-c[j]||1),a=R[j],b=R[(j+1)%m];out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}return{out,len:c[m]}};
 let e=even(raw,700),S=e.out;const N=Math.round(e.len/2);S=even(S,N).out;
 for(let k=0;k<130;k++)S=S.map((p,i)=>{const a=S[(i+N-1)%N],b=S[(i+1)%N];return[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]});
 e=even(S,N);S=e.out;const len=e.len,ds=len/N;
 const head=i=>{const a=S[(i+N-1)%N],b=S[(i+1)%N];return Math.atan2(b[0]-a[0],b[1]-a[1])};
 let H=S.map((_,i)=>head(i));const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 let K=S.map((_,i)=>-wrap(H[(i+2)%N]-H[(i+N-2)%N])/(4*ds)); // positive bends right
 let best=0,bv=1e9;for(let i=0;i<N;i++){let v=0;for(let j=-35;j<55;j++)v+=Math.abs(K[(i+j+N)%N]);if(v<bv){bv=v;best=i}}
 const rot=A=>A.slice(best).concat(A.slice(0,best));S=rot(S);H=rot(H);K=rot(K);
 const Y=S.map((_,i)=>{const a=i/N*Math.PI*2;return 3+L.hill*(1.5-Math.cos(a)*.55-Math.cos(a*3)*.45-Math.sin(a*5)*.25*Math.sin(a/2)**2)/1.5});
 // jump humps go on the straightest stretches away from the start
 const J=[];for(let c=0;c<(L.jumps||0);c++){let b=-1,bv=1e9;for(let i=70;i<N-75;i+=4){if(J.some(j=>Math.abs(j-i)<90))continue;let v=0;for(let d=-25;d<50;d++)v=Math.max(v,Math.abs(K[(i+d+N)%N]));if(v<bv){bv=v;b=i}}if(b<0||bv>1/80)break;J.push(b);for(let d=-14;d<=14;d++)Y[(b+d+N)%N]+=1.8*(.5+.5*Math.cos(d/14*Math.PI))}
 return{jumps:J,N,len,ds,x:S.map(p=>p[0]),z:S.map(p=>p[1]),y:Y,h:H,k:K};
}
