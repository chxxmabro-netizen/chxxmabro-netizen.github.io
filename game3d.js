// game3d.js: City Vlogger 3D game play. Needs engine3d.js, models3d.js and city3d.js first; phone3d.js after.
'use strict';
const $=i=>document.getElementById(i),{M,Mesh,rgb,L}=E3,{ROADS,BLOCKS,LIMIT}=CITY;
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,rand=(a,b)=>a+Math.random()*(b-a),angle=a=>Math.atan2(Math.sin(a),Math.cos(a)),pick=l=>l[Math.random()*l.length|0];
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e4?(n/1e3).toFixed(1)+'K':Math.floor(n).toString();
// ---------- saved progress ----------
const save=Object.assign({level:1,subs:0,coins:100,turbo:false,look:0,hour:9.5,str:0,cam:false,garage:[],stats:{}},get('cc_vl',{}));
if(!save.outfit)save.outfit={style:'cap',top:1+(save.look||0),bot:0,skin:0,hair:1};
const persist=()=>set('cc_vl',save);
const stat=(k,n=1)=>{save.stats[k]=(save.stats[k]||0)+n};
const cfg=Object.assign({sens:3,size:1,layout:{},low:false,view:0},get('cc_vl_cfg',{}));
const saveCfg=()=>set('cc_vl_cfg',cfg);
if(cfg.ver!==2){cfg.ver=2;cfg.layout={}}
let sound=get('cc_sound',true);
// cheat powers: they last until the game is closed or turned off with code 9000
const MODS0=()=>({superJump:false,superSpeed:false,moon:false,god:false,onePunch:false,heroScale:1,headScale:1,nitro:false,noWanted:false,slow:1,vehTop:1,vehScale:1,rainbow:false,magnet:false,noCrash:false,carJump:false,fly:false,airJump:false,
  npc:'',npcScale:1,npcHead:1,npcCount:1,clones:false,traffic:'',trafficCount:1,trafficSpeed:1,view:null,tint:[1,1,1],weather:'clear',timeRate:1,party:false,rich:false,shadows:true,drunk:false});
let mods=MODS0();
const game=$('game'),cv=$('cv');
let R=null;try{R=E3.Renderer(cv)}catch(e){console.error(e)}
if(!R){document.body.innerHTML='<p style="padding:30px">This phone cannot show these 3D graphics (WebGL 2). Update your browser, or <a style="color:#0ff" href="./?home">play our other games</a>.</p>';throw new Error('no webgl2')}
// ---------- screen: always landscape, even when the phone is held upright ----------
let W=800,H=400,turned=false,touch=matchMedia('(pointer: coarse)').matches;
let RS=1,rsT=0,rsN=0;
function dynRes(real){if(real<=0||real>.5)return;rsT+=real;rsN++;if(rsT<1.4)return;const f=rsN/rsT;rsT=rsN=0;let n=RS;if(f<46)n=Math.max(.5,RS*(f<30?.82:.92));else if(f>57&&RS<1)n=Math.min(1,RS*1.06);if(Math.abs(n-RS)>.01){RS=n;layout()}}
function layout(){const w=innerWidth,h=innerHeight;turned=touch&&h>w;W=turned?h:w;H=turned?w:h;
  Object.assign(game.style,{width:W+'px',height:H+'px',transform:turned?`translate(${w}px,0) rotate(90deg)`:'none'});
  game.classList.toggle('narrow',W<780);let d=Math.min(devicePixelRatio||1,cfg.low?.85:1.6);const px=W*H*d*d,max=cfg.low?7e5:1.7e6;if(px>max)d*=Math.sqrt(max/px);d*=RS;
  cv.width=Math.round(W*d);cv.height=Math.round(H*d);placeControls()}
// screen point -> point inside the (possibly turned) game
const local=e=>turned?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
// centre of each control, measured from the bottom corner it belongs to
const DEF={stick:['l',100,94,128],bJump:['r',52,56,66],bAct:['r',142,58,76],bPunch:['r',52,134,62],bKick:['r',126,138,62],bRun:['r',226,52,60],bRide:['r',52,208,60],bHorn:['r',220,124,56]};
function placeControls(){const base=cl(H/390,.76,1.15)*cfg.size;
  for(const id in DEF){const el=$(id),[side,x,y,w]=DEF[id],c=cfg.layout[id],px=c?c[0]*W:(side==='l'?x*base:W-x*base),py=c?c[1]*H:H-y*base;
    el.style.left=px-w/2+'px';el.style.top=py-w/2+'px';el.style.transform=`scale(${base})`}
  const m=cl(H/390,.7,1.1);$('mini').style.width=$('mini').style.height=108*m+'px';game.style.setProperty('--m',108*m+'px')}
function setTouch(v){document.body.classList.toggle('touch',v);if(v!==touch){touch=v;layout()}}
// ---------- sound ----------
const SND={def:{t:'sawtooth',b:42,m:4,s:1.4,c:420},bike:{t:'sawtooth',b:55,m:6,s:1.4,c:520},sportbike:{t:'sawtooth',b:80,m:9,s:2,c:1100},scooter:{t:'square',b:70,m:5,s:1.2,c:380},tank:{t:'sawtooth',b:22,m:2,s:1.1,c:240},heli:{t:'square',b:16,m:1.2,s:.5,c:520},hyper:{t:'sawtooth',b:78,m:9,s:2.4,c:1500},muscle:{t:'sawtooth',b:30,m:3.2,s:1.5,c:330},sports:{t:'sawtooth',b:66,m:7,s:2,c:1000},truck:{t:'sawtooth',b:26,m:2.4,s:.9,c:250},bus:{t:'sawtooth',b:28,m:2.6,s:1,c:270},van:{t:'sawtooth',b:34,m:3.2,s:1.1,c:340},pickup:{t:'sawtooth',b:36,m:3.6,s:1.2,c:360},suv:{t:'sawtooth',b:38,m:3.8,s:1.3,c:380},hatch:{t:'triangle',b:52,m:5,s:1.5,c:560},rickshaw:{t:'square',b:46,m:8,s:1.6,c:600}};
let ac=null,engine=null,rainGain=null,noiseBuf=null;
function audio(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type='sawtooth';f.type='lowpass';f.frequency.value=420;g.gain.value=0;o.connect(f);f.connect(g);g.connect(ac.destination);o.start();engine={o,g,f};
    noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const r=ac.createBufferSource(),rf=ac.createBiquadFilter();rainGain=ac.createGain();r.buffer=noiseBuf;r.loop=true;rf.type='highpass';rf.frequency.value=1800;rainGain.gain.value=0;r.connect(rf);rf.connect(rainGain);rainGain.connect(ac.destination);r.start()}
  if(ac.state==='suspended')ac.resume()}catch(e){}}
function tone(f,d=.15,delay=0,type='triangle',vol=.16){if(!sound||!ac)return;const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d)}
function noise(freq,dur,vol=.2,type='bandpass'){if(!sound||!ac||!noiseBuf)return;const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t,Math.random()*.5);s.stop(t+dur)}
const play=n=>n.forEach((f,i)=>tone(f,.2,i*.09));
let toastT=0;function toast(t,time=1.9){$('toast').textContent=t;$('toast').style.opacity=1;toastT=time}
let bigT=0;function banner(t){$('stunt').textContent=t;$('stunt').style.opacity=1;bigT=1.6}
// ---------- world ----------
const city=CITY.build(11),P=city.places;
const chunks=city.chunks.map(c=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const p=c.m.p;for(let i=0;i<p.length;i+=16){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);z0=Math.min(z0,p[i+2]);z1=Math.max(z1,p[i+2])}const o={x:(x0+x1)/2,z:(z0+z1)/2,r:Math.hypot(x1-x0,z1-z0)/2,o:R.upload(c.m)};c.m=null;return o});
city.rooms.forEach(r=>{r.lidO=R.upload(r.lid);r.faceO=R.upload(r.face);r.lid=r.face=null});
// spatial grid so that collision checks only look at nearby things
const CELL=12,grid=new Map(),cellKey=(i,k)=>(i+64)*256+k+64;
function addGrid(o,x0,x1,z0,z1,list){for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let k=Math.floor(z0/CELL);k<=Math.floor(z1/CELL);k++){const key=cellKey(i,k);let c=grid.get(key);if(!c)grid.set(key,c={b:[],c:[]});c[list].push(o)}}
city.boxes.forEach(b=>addGrid(b,Math.max(-240,b.x0),Math.min(240,b.x1),b.z0,b.z1,'b'));city.circles.forEach(c=>addGrid(c,c.x-c.r,c.x+c.r,c.z-c.r,c.z+c.r,'c'));
// push a round object out of walls; y is its height above the ground (so low fences can be jumped)
function push(o,rad,y=0){let hit=false;
  for(let i=Math.floor((o.x-rad)/CELL);i<=Math.floor((o.x+rad)/CELL);i++)for(let k=Math.floor((o.z-rad)/CELL);k<=Math.floor((o.z+rad)/CELL);k++){const cell=grid.get(cellKey(i,k));if(!cell)continue;
    for(const b of cell.b){if(b.h>=.8&&y>b.h-.2)continue;const nx=cl(o.x,b.x0,b.x1),nz=cl(o.z,b.z0,b.z1),dx=o.x-nx,dz=o.z-nz,d2=dx*dx+dz*dz;if(d2>=rad*rad)continue;hit=true;
      if(d2>1e-6){const d=Math.sqrt(d2),q=(rad-d)/d;o.x+=dx*q;o.z+=dz*q}else{const l=o.x-b.x0,r=b.x1-o.x,u=o.z-b.z0,v=b.z1-o.z,m=Math.min(l,r,u,v);if(m===l)o.x=b.x0-rad;else if(m===r)o.x=b.x1+rad;else if(m===u)o.z=b.z0-rad;else o.z=b.z1+rad}}
    for(const c of cell.c){const dx=o.x-c.x,dz=o.z-c.z,m=rad+c.r;if(Math.abs(dx)>m||Math.abs(dz)>m)continue;const d=Math.hypot(dx,dz);if(d<m&&d>1e-4){hit=true;o.x+=dx/d*(m-d);o.z+=dz/d*(m-d)}}}
  o.x=cl(o.x,-LIMIT,LIMIT);o.z=cl(o.z,-LIMIT,LIMIT);return hit}
function bump(o,x,z,m){const dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz);if(d<m&&d>1e-4){o.x+=dx/d*(m-d);o.z+=dz/d*(m-d);return true}return false}
function solidAt(x,y,z){const c=grid.get(cellKey(Math.floor(x/CELL),Math.floor(z/CELL)));if(c)for(const b of c.b)if(x>b.x0-.3&&x<b.x1+.3&&z>b.z0-.3&&z<b.z1+.3&&y<b.h+.4)return true;return false}
const RING={x:-104,z:-37,r:4.9},BAG={x:-111,z:-43.5};
const onRoad=(x,z)=>ROADS.some(r=>(Math.abs(x-r)<7&&Math.abs(z)<151)||(Math.abs(z-r)<7&&Math.abs(x)<151));
function groundAt(x,z){let y=onRoad(x,z)?.05:(Math.abs(x)<151&&Math.abs(z)<151)?.12:.05;
  for(const r of city.ramps){const dx=x-r.x,dz=z-r.z,s=Math.sin(r.yaw),c=Math.cos(r.yaw),v=dx*s+dz*c,u=dx*c-dz*s;if(Math.abs(u)<r.w/2&&Math.abs(v)<r.len/2)y=Math.max(y,.12+(r.h-.12)*(v+r.len/2)/r.len)}
  if(Math.abs(x-RING.x)<RING.r&&Math.abs(z-RING.z)<RING.r)y=.35;if(Math.abs(x+108)<1.5&&z>113.5&&z<121.5)y=.47;return y}
const roomAt=(x,z)=>city.rooms.find(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1)||null;
// ---------- meshes ----------
const one=fn=>{const m=new Mesh();fn(m);return R.upload(m)};
const humans={};for(const s of['man','woman','kameez','strong','cap','beard'])humans[s]=R.upload(MD.human(s));
const items={phone:R.upload(MD.item('phone')),gun:R.upload(MD.item('gun'))};
const vdefs={};for(const k in MD.NAMES){const d=MD.vehicle(k);d.o=R.upload(d.mesh);d.mesh=null;vdefs[k]=d}
const pillar=one(m=>{m.set({glow:1}).cyl(0,0,0,1.6,1.6,16,'#ffd23b',18)}),gpsPillar=one(m=>{m.set({glow:1}).cyl(0,0,0,1.2,1.2,22,'#22e0ff',18)}),
  ring=one(m=>{m.set({glow:1});for(let i=0;i<24;i++){const a=i/24*6.2832;m.box(Math.cos(a)*4.5,0,Math.sin(a)*4.5,.9,.2,.9,'#00e5ff',-a)}}),
  coinMesh=one(m=>{m.set({gloss:.8,glow:.35}).cyl(0,0,0,.42,.42,.1,'#ffc51a',16,'z');m.cyl(0,0,0,.25,.25,.14,'#fff08a',14,'z')}),
  targetMesh=one(m=>{m.set({}).cyl(0,0,0,.08,.08,1.4,'#6b4a2c',6);m.cyl(0,1.9,0,.95,.95,.16,'#ffffff',20,'z');m.cyl(0,1.9,.03,.66,.66,.18,'#e5484d',20,'z');m.cyl(0,1.9,.06,.3,.3,.2,'#ffffff',14,'z')}),
  shotMesh=one(m=>{m.set({glow:1}).ball(0,0,0,.14,'#35e8ff',8)}),spark=one(m=>{m.set({glow:1}).ball(0,0,0,.16,'#ffffff',6)}),
  giftMesh=one(m=>{m.set({gloss:.5}).box(0,0,0,.8,.7,.8,'#ff2bd6');m.box(0,0,0,.84,.72,.18,'#ffe27a');m.box(0,0,0,.18,.72,.84,'#ffe27a');m.ball(0,.82,0,.17,'#ffe27a',8)}),
  blobMesh=one(m=>m.cyl(0,0,0,1,1,.01,'#000000',14)),
  poolMesh=one(m=>{m.set({glow:1});m.cyl(0,0,0,3.4,3.4,.01,'#c99a4a',20);m.cyl(0,.012,0,1.7,1.7,.01,'#ffd98a',18)}),
  rainMesh=one(m=>{m.set({glow:1});let a=3;const r=()=>(a=(a*16807)%2147483647)/2147483647;for(let i=0;i<260;i++){const x=r()*36-18,z=r()*36-18,y=r()*8;for(let k=0;k<3;k++)m.quad([x,y+k*8,z],[x+.015,y+k*8,z],[x+.05,y+k*8+.7,z],[x+.035,y+k*8+.7,z],'#8ea3bd',[0,0,1])}});
// ---------- people ----------
const toneRGB=h=>rgb(h);
const paintFor=o=>MD.paintOf(MD.topTones[o.top%12],MD.botTones[o.bot%8],MD.skinTones[o.skin%6],MD.hairTones[o.hair%6]);
const randLook=()=>({style:pick(['man','man','woman','woman','kameez','strong','cap','beard']),top:Math.random()*12|0,bot:Math.random()*8|0,skin:Math.random()*6|0,hair:Math.random()*4|0});
const POLICE={style:'cap',top:8,bot:4,skin:2,hair:0};
const hero={x:-36,y:.12,z:-30,yaw:Math.PI,vy:0,speed:0,ph:0,ride:null,hp:100,down:0,atk:null,hurt:0,combo:0,comboT:0,flipT:-1,emote:null,emoteT:0,aim:0,boost:0,pose:MD.zero(),air:false};
let heroPaint=paintFor(save.outfit);const refit=()=>{heroPaint=paintFor(save.outfit);persist()};
function newNpc(kind,x,z,look){const o=look||randLook();return{kind,x,z,y:0,yaw:rand(0,6.28),look:o,paint:o.paint||paintFor(o),state:'walk',t:0,hp:60,ph:rand(0,6),speed:rand(1.1,1.7),dir:Math.random()<.5?1:-1,bx:0,bz:0,s:0,pose:MD.zero(),anim:0,cool:1,home:null}}
const HS=26.6,PATH=8*HS;
function walkPath(bx,bz,s){const L2=2*HS,q=((s%PATH)+PATH)%PATH,k=q/L2|0,u=q%L2-HS;const[x,z]=k===0?[u,-HS]:k===1?[HS,u]:k===2?[-u,HS]:[-HS,-u];return[bx+x,bz+z]}
// put a walker on a pavement somewhere between min and max metres from the player
function placeWalker(p,min,max){for(let n=0;n<30;n++){const bx=pick(BLOCKS),bz=pick(BLOCKS),s=rand(0,PATH),[x,z]=walkPath(bx,bz,s),d=Math.hypot(x-hero.x,z-hero.z);if((d>min&&d<max)||n===29){Object.assign(p,{bx,bz,s,x,z,state:'walk',hp:60});if(Math.random()<.1){p.state='idle';p.t=rand(3,9);p.anim=0}return p}}return p}
let walkers=[],police=[],statics=[],friends=[],gang=[],eshots=[];
function crowd(){const want=Math.round((cfg.low?20:38)*mods.npcCount);while(walkers.length<want)walkers.push(placeWalker(newNpc('walk',0,0),4,75));walkers.length=want}
function sitter(x,z,yaw,state,look){const p=newNpc('static',x,z,look);p.yaw=yaw;p.state=state;p.home={x,z,yaw,state};statics.push(p);return p}
function populate(){
  for(const[x,z,y]of[[26,-40.2,0],[46,-40.2,0],[40.2,-46,-1.5708],[-118,127,3.14159],[-98,127,3.14159]])sitter(x,z,y,'sit');
  // shop keepers and customers
  for(const c of city.clerks)sitter(c.x,c.z,0,'idle',c.room.id==='police'?POLICE:c.room.id==='hospital'?{style:'woman',top:7,bot:5,skin:3,hair:0}:null).kind='clerk';
  for(const[x,z,y,s]of[[34,-100,1.2,'idle'],[41,-95,-2,'talk'],[-40,50,3.14,'talk'],[32,-45.5,3.14,'idle'],[41,22.5,0,'talk'],[103,-26,3.14,'idle'],[-104,38,0,'idle'],[114,-108,-2.4,'talk'],[-111,-30,1.6,'talk'],[-96,-30,-1.6,'idle'],
    [24,50,.4,'talk'],[25.3,51.6,3.5,'talk'],[48,52,-1,'dance'],[-8,-168,.5,'talk'],[-6.8,-167,3.8,'idle'],[18,-170,0,'dance'],[19.6,-169.5,-.4,'dance'],[-55,-165,1,'wave'],[104,99,0,'idle'],[112,117,3.14,'idle'],[96,108,1.57,'wave'],[44,-24,2.6,'talk'],[45,-25.2,-.5,'talk']]){const q={x,z};push(q,.45);sitter(q.x,q.z,y,s)}
  const trainer=sitter(-111,-41.6,3.14159,'punchbag',{style:'strong',top:0,bot:6,skin:2,hair:0});trainer.kind='static';
  boxer=sitter(-101.5,-37,-1.5708,'guard',{style:'strong',top:6,bot:6,skin:4,hair:3});boxer.kind='boxer';crowd()}
let boxer=null,match=null,wanted=0,wantedT=0;
// ---------- vehicles ----------
const MIL={tank:rgb('#55633f'),heli:rgb('#3f4d45')};
const CARCOL=['#d9363e','#f2f4f7','#1d1f26','#2f6fe0','#e8b307','#1f8f53','#8d96a3','#7a1f2b','#e8720c','#6a35b5','#0fb5c9','#d94f94'].map(rgb);
function newVehicle(kind,x,z,yaw,col){const v={kind,def:vdefs[kind],x,z,y:groundAt(x,z),yaw,vy:0,v:0,lean:0,pitch:0,spin:0,steer:0,paint:MD.paintOf(typeof col==='number'?CARCOL[col]:col||MIL[kind]||pick(CARCOL),[0,0,0],[0,0,0],[0,0,0]),air:false,airT:0,flip:0,turn:0,wheelie:0,wheelieT:0};v.home=[x,z,yaw];return v}
const vehicles=[['bike',-29,-29.5,Math.PI,0],['sports',-45,-29,1.5708,4],['scooter',-26.5,-33,Math.PI,10],['cycle',32,-13,1.5708,3],['hatch',51,-97,0,5],['sportbike',100,28,0,0],['bike',116,22,0,3],['rickshaw',24,30,1.5708,5],
  ['sedan',108,-88,1.5708,1],['suv',-62.5,20,0,2],['pickup',-20,104,1.5708,7],['sportbike',-30,-163,1.5708,8],['suv',62.5,-100,0,9],['scooter',-98,24,0,11],['bike',-8,86,0,6],['sedan',-62.5,-96,0,3]].map(a=>newVehicle(...a));
for(const g of save.garage.slice(-5)){const i=save.garage.indexOf(g);vehicles.push(newVehicle(g,-52+i%5*3.2,-22,Math.PI,i%12))}
function spawnVehicle(kind,col){const f=hero.yaw,mine=vehicles.filter(v=>v.spawned);if(mine.length>7){const old=mine.find(v=>v!==hero.ride);vehicles.splice(vehicles.indexOf(old),1)}
  let q;for(const off of[0,1.2,-1.2,2.4,3.14]){q={x:hero.x+Math.sin(f+off)*3.5,z:hero.z+Math.cos(f+off)*3.5};const o={...q};if(!push(o,1.6))break}push(q,1.6);const v=newVehicle(kind,q.x,q.z,f+1.5708,col);v.spawned=true;vehicles.push(v);return v}
const TKINDS=['sedan','sedan','sedan','hatch','hatch','hatch','suv','suv','pickup','van','bus','truck','rickshaw','rickshaw','rickshaw','bike','bike','bike','scooter','scooter','sportbike'];
let traffic=[];
function place(t,snap,dt=.016){const fx=t.axis?t.dir:0,fz=t.axis?0:t.dir,two=t.def.two,x=(t.axis?t.s:t.road)+fz*(two?5:3.4),z=(t.axis?t.road:t.s)-fx*(two?5:3.4),yaw=Math.atan2(fx,fz);
  if(snap){t.x=x;t.z=z;t.yaw=yaw}else{const k=Math.min(1,dt*Math.max(3,t.v*.7)),turn=angle(yaw-t.yaw)*k;t.x+=(x-t.x)*k;t.z+=(z-t.z)*k;t.yaw+=turn;t.steer=cl(turn*8,-.5,.5);t.lean=two?cl(-turn*7,-.35,.35):0}}
function placeTraffic(t,min,max){const kind=mods.traffic==='bikes'?pick(['bike','sportbike','scooter','cycle']):vdefs[mods.traffic]?mods.traffic:pick(TKINDS);t.kind=kind;t.def=vdefs[kind];t.paint=MD.paintOf(pick(CARCOL),[0,0,0],[0,0,0],[0,0,0]);t.top=Math.min(15,t.def.speed*.55)*rand(.8,1.15);t.rider=t.def.two||kind==='rickshaw'?randLook():null;if(t.rider)t.riderPaint=paintFor(t.rider);
  for(let n=0;n<40;n++){t.axis=Math.random()<.5?0:1;t.road=pick(ROADS);t.s=rand(-140,140);t.dir=Math.random()<.5?1:-1;t.turned=null;place(t,true);const d=Math.hypot(t.x-hero.x,t.z-hero.z);if(d>min&&d<max&&!traffic.some(o=>o!==t&&o.def&&Math.hypot(o.x-t.x,o.z-t.z)<12))break}t.v=t.top*.6;t.wait=0;t.stuck=0;return t}
function flow(){const want=Math.round((cfg.low?11:22)*mods.trafficCount);while(traffic.length<want){const t={steer:0,lean:0,spin:0,horn:0};traffic.push(t);placeTraffic(t,16,100)}traffic.length=want}
const retraffic=()=>traffic.forEach(t=>placeTraffic(t,14,110));
// ---------- coins, targets, effects ----------
const coins=[];for(let i=0;i<60;i++){const r=ROADS[i%5],s=-132+((i*47)%264);coins.push(i%2?{x:r+(i%3-1)*3,z:s,t:0}:{x:s,z:r+(i%3-1)*3,t:0})}
for(let i=0;i<8;i++)coins.push({x:102+i*1.8,z:36+(i%2?3:-3),t:0});
const targets=[...Array(6)].map((_,i)=>({x:P.range.x-15+i*6,z:P.range.z-20-(i%2?-4:0),down:0,move:i%2}));let shots=[],cool=0,sparks=[];
function burst(x,y,z,col,n=14,speed=6){for(let i=0;i<n;i++){const a=rand(0,6.28),b=rand(-.4,1.2);sparks.push({x,y,z,vx:Math.cos(a)*Math.cos(b)*speed*rand(.4,1),vy:Math.sin(b)*speed,vz:Math.sin(a)*Math.cos(b)*speed*rand(.4,1),t:rand(.35,.9),c:col,s:rand(.4,1)})}}
// ---------- input ----------
const input={x:0,y:0,run:false,brake:false,wheelie:false,nitro:false,keys:{}};let camYaw=Math.PI,camPit=.24,looked=9,stickId=null,lookId=null,last=[0,0],editing=null;
const stick=$('stick'),knob=stick.firstElementChild;
function stickMove(e){const[lx,ly]=local(e),cx=stick.offsetLeft+64,cy=stick.offsetTop+64,m=46*(parseFloat(stick.style.transform.slice(6))||1);let dx=(lx-cx)/m,dy=(ly-cy)/m;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}input.x=Math.abs(dx)<.08?0:dx;input.y=Math.abs(dy)<.08?0:dy;knob.style.transform=`translate(${dx*34}px,${dy*34}px)`}
function stickEnd(){stickId=null;input.x=input.y=0;knob.style.transform=''}
const clearInput=()=>{input.keys={};stickEnd();lookId=null;input.brake=input.wheelie=input.nitro=false};
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')setTouch(true);audio()},true);
game.addEventListener('pointerdown',e=>{
  const c=e.target.closest('.ctl');
  if(document.body.classList.contains('edit')){if(c){e.preventDefault();editing={el:c,id:e.pointerId}}return}
  if(e.target.closest('#stick')){e.preventDefault();stickId=e.pointerId;stickMove(e);return}
  if(e.target===cv){e.preventDefault();lookId=e.pointerId;last=local(e)}});
addEventListener('pointermove',e=>{
  if(editing&&e.pointerId===editing.id){const[x,y]=local(e);cfg.layout[editing.el.id]=[cl(x/W,.04,.96),cl(y/H,.08,.94)];placeControls();return}
  if(e.pointerId===stickId)stickMove(e);
  if(e.pointerId===lookId){const p=local(e),k=cfg.sens*.0019;camYaw-=(p[0]-last[0])*k;camPit=cl(camPit+(p[1]-last[1])*k*.7,-.22,1.15);last=p;looked=0}});
const lift=e=>{if(editing&&e.pointerId===editing.id){editing=null;saveCfg()}if(e.pointerId===stickId)stickEnd();if(e.pointerId===lookId)lookId=null};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
addEventListener('contextmenu',e=>e.preventDefault());
// lists scroll by dragging, also when the screen is turned
{let drag=null,moved=false;addEventListener('pointerdown',e=>{moved=false;const el=e.target.closest&&e.target.closest('.scroll');if(el)drag={el,id:e.pointerId,y:local(e)[1],top:el.scrollTop,d:0}},true);
 addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){const d=local(e)[1]-drag.y;if(Math.abs(d)>7)moved=true;if(moved)drag.el.scrollTop=drag.top-d}},true);
 for(const n of['pointerup','pointercancel'])addEventListener(n,()=>drag=null,true);addEventListener('click',e=>{if(moved&&e.target.closest('.scroll')){e.stopPropagation();e.preventDefault()}moved=false},true)}
function tap(id,down,upFn){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();if(document.body.classList.contains('edit'))return;el.classList.add('down');try{el.setPointerCapture(e.pointerId)}catch(x){}down()});
  ['pointerup','pointercancel','lostpointercapture'].forEach(n=>el.addEventListener(n,()=>{el.classList.remove('down');if(upFn)upFn()}))}
tap('bJump',()=>{if(hero.ride)input.brake=true;else jump()},()=>input.brake=false);
tap('bRun',()=>{if(hero.ride){hop();return}input.run=!input.run;$('bRun').classList.toggle('on',input.run)});
tap('bPunch',()=>{if(hero.ride&&(hero.ride.kind==='tank'||hero.ride.kind==='heli')){fireShell();return}if(hero.ride)input.wheelie=true;else attack('punch')},()=>input.wheelie=false);
tap('bKick',()=>{if(hero.ride)input.nitro=true;else attack('kick')},()=>input.nitro=false);
tap('bRide',()=>ride());tap('bAct',()=>act());tap('bHorn',()=>horn());
addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(/^(Arrow|[wasd]$)/.test(k))setTouch(false);
  if(e.target.tagName==='INPUT')return;
  if(k==='p'||k==='Escape'){if($('map').classList.contains('show'))closeMap();else if(phoneOpen())closePhone();else if(paused()){if(mission.type!=='done')closePanel()}else settings();e.preventDefault();return}
  if(phoneOpen()){if(/^[0-9]$/.test(k)||k==='Enter'||k==='Backspace')keypad(k);else if(k==='q')closePhone();return}
  if(paused()){if(k==='Enter'){const b=$('panel').querySelector('.main');if(b)b.click()}return}
  if(k==='Enter'){audio();if(!e.repeat)ride();e.preventDefault();return}
  audio();input.keys[k]=true;if(k.startsWith('Arrow')||k===' ')e.preventDefault();if(e.repeat)return;
  if(k===' '&&!hero.ride)jump();if(k==='j')hero.ride||attack('punch');if(k==='k')hero.ride||attack('kick');if(k==='e')ride();if(k==='f'){if(hero.ride&&(hero.ride.kind==='tank'||hero.ride.kind==='heli'))fireShell();else act()}if(k==='g')nextGun();if(k>='1'&&k<='5')pickGun(+k-1);if(k==='h')horn();if(k==='m')openMap();if(k==='q')openPhone();if(k==='c')openPhone('cheats');if(k==='v')nextView();if(k==='r'&&hero.ride)hop()});
addEventListener('keyup',e=>{input.keys[e.key.length===1?e.key.toLowerCase():e.key]=false});
addEventListener('blur',clearInput);
const VIEWS=['Normal','Close','Far','First person','Top'];
function nextView(){mods.view=null;cfg.view=(cfg.view+1)%5;saveCfg();toast('🎥 '+VIEWS[cfg.view]+' camera')}
// ---------- hero actions ----------
const GRAV=()=>mods.moon?6:20;
function jump(){if(hero.ride||hero.down>0||paused())return;const g=groundAt(hero.x,hero.z);
  if(hero.y<=g+.05){hero.vy=mods.superJump?15:7.2;tone(300,.09,0,'sine',.1);hero.emote=null}
  else if(hero.flipT<0){hero.flipT=0;if(mods.airJump)hero.vy=6;tone(520,.12,0,'sine',.1);addStunt(120,'FLIP!')}else if(mods.fly)hero.vy=7}
function hop(){const v=hero.ride;if(v&&mods.carJump&&!v.air){v.vy=9;v.air=true;v.airT=0;tone(260,.2)}}
function attack(kind){if(hero.ride||hero.down>0||paused())return;const a=hero.atk;if(a&&a.t<.62)return;
  const type=kind==='kick'?'kick':(a&&a.kind==='punchR'||hero.combo%2?'punchL':'punchR');hero.atk={kind:type,t:0,dur:kind==='kick'?.46:.32,done:false};hero.emote=null;
  const near=everyone().filter(p=>p.state!=='down'&&Math.hypot(p.x-hero.x,p.z-hero.z)<2.7).sort((a,b)=>Math.hypot(a.x-hero.x,a.z-hero.z)-Math.hypot(b.x-hero.x,b.z-hero.z))[0];
  if(near)hero.yaw=Math.atan2(near.x-hero.x,near.z-hero.z);else if(Math.hypot(BAG.x-hero.x,BAG.z-hero.z)<2.4)hero.yaw=Math.atan2(BAG.x-hero.x,BAG.z-hero.z);noise(700,.12,.08)}
const everyone=()=>walkers.concat(police,statics,friends,gang);
function strike(){const a=hero.atk,kick=a.kind==='kick',fx=Math.sin(hero.yaw),fz=Math.cos(hero.yaw);let hitAny=false;
  for(const p of everyone()){if(p.state==='down')continue;const dx=p.x-hero.x,dz=p.z-hero.z,d=Math.hypot(dx,dz);if(d>(kick?2.1:1.8)*Math.max(1,mods.heroScale)||(dx*fx+dz*fz)/(d||1)<.4)continue;hitAny=true;
    const dmg=mods.onePunch?999:(kick?22:13)*(1+save.str*.12);p.hp-=dmg;const k=mods.onePunch?2.5:kick?.7:.3;p.x+=fx*k;p.z+=fz*k;push(p,.4);burst(p.x-fx*.2,1.35,p.z-fz*.2,[1,.85,.35],7,3);
    if(p.kind==='clerk'){p.state='hit';p.t=.35;p.hp=60;toast('🧑‍💼 "Dukaan mein larai nahi!"')}
    else if(p.hp<=0){p.state='down';p.t=p.kind==='boxer'?3:5;p.anim=0;stat('ko');tone(150,.3,0,'square',.12);if(p.kind==='boxer'&&match)endMatch(true);else{banner('KNOCK OUT!');if(p.kind!=='friend')crime(p.kind==='police'?1:.6)}}
    else{p.was=p.kind==='walk'?(p.angry||Math.random()<.4?'fight':'flee'):p.kind==='static'?'fight':'fight';p.state='hit';p.t=.32;p.anim=0;if(p.kind==='walk'||p.kind==='static')crime(.25)}}
  if(!hitAny&&Math.hypot(BAG.x-hero.x,BAG.z-hero.z)<2.3){hitAny=true;stat('bag');burst(BAG.x,1.5,BAG.z,[1,.9,.6],6,2);if(save.stats.bag%20===0&&save.str<10){save.str++;persist();banner(`💪 STRENGTH ${save.str}`)}}
  if(hitAny){hero.combo++;hero.comboT=1.6;noise(180,.16,.4,'lowpass');if(hero.combo>2)banner(`👊 COMBO x${hero.combo}`)}}
function crime(n){if(mods.noWanted||match)return;wanted=Math.min(5,wanted+n);wantedT=22}
function hurt(d){if(mods.god||hero.down>0||hero.ride)return;hero.hp-=d;hero.hurt=.32;noise(150,.2,.35,'lowpass');$('hurt').style.opacity=.8;
  if(hero.hp<=0){hero.hp=0;hero.down=3.2;hero.atk=null;hero.combo=0;if(match)endMatch(false)}}
function wake(){const busted=wanted>=1,spot=busted?P.police:P.hospital,fee=Math.min(save.coins,busted?60:30);save.coins-=fee;persist();wanted=0;police=[];Object.assign(hero,{x:spot.x+2,z:spot.z+1.5,y:.14,hp:100,down:0,vy:0});camYaw=Math.PI;toast(busted?`👮 Police station · fine ${fee} coins`:`🏥 Hospital · bill ${fee} coins`,3)}
function horn(){if(hero.ride&&hero.ride.kind==='cycle'){tone(1800,.1);tone(1800,.1,.14);return}tone(392,.4,0,'square',.12);tone(494,.4,0,'square',.09);for(const p of walkers){const d=Math.hypot(p.x-hero.x,p.z-hero.z);if(d<12&&p.state==='walk'&&Math.random()<.5){p.state='flee';p.t=1.6}}}
const nearVehicle=()=>vehicles.filter(v=>Math.hypot(v.x-hero.x,v.z-hero.z)<3.2+v.def.len*.4).sort((a,b)=>Math.hypot(a.x-hero.x,a.z-hero.z)-Math.hypot(b.x-hero.x,b.z-hero.z))[0];
function ride(){if(paused()||hero.down>0)return;
  if(hero.ride){const v=hero.ride;if(Math.abs(v.v)>9){toast('Slow down first');return}if(v.air)return;v.v=0;v.lean=0;v.pitch=0;hero.ride=null;const side=v.def.w+1.1;hero.x=v.x+Math.cos(v.yaw)*side;hero.z=v.z-Math.sin(v.yaw)*side;hero.yaw=v.yaw;hero.y=groundAt(hero.x,hero.z);hero.vy=0;push(hero,.45);input.brake=input.wheelie=input.nitro=false;return}
  const v=nearVehicle();if(!v){toast('Go near a bike or car, or call the mechanic 📞');return}hero.ride=v;v.v=0;hero.atk=null;hero.emote=null;cancel();stopVlog();noise(300,.4,.2);tone(90,.5,0,'sawtooth',.2)}
// ---------- stunts ----------
function addStunt(n,label){n=Math.round(n);if(n<=0)return;stat('stunt',n);banner(`${label} +${n}`);if(rec)rec.subs+=n;if(mission.type==='stunt'){mission.got+=n;if(mission.got>=mission.need)finish()}
  for(const p of walkers)if(p.state==='walk'&&Math.hypot(p.x-hero.x,p.z-hero.z)<14&&Math.random()<.5){p.state='cheer';p.t=2.5;p.anim=0}}
// ---------- missions: the levels never run out ----------
const PLACES=['park','food','ground','showroom','lake','beach','tech','grocery','fashion','gym','stunt'];
let mission,busy=null,rec=null,gps=null;
const spot=n=>({x:P[n].x,z:P[n].z,name:P[n].name,id:n});
const TYPES=['vlog','ride','upload','grocery','gift','fight','photo','stunt','range','parcel','gang'];
function makeMission(n){const k=(n-1)/TYPES.length|0,type=TYPES[(n-1)%TYPES.length],m={type,n,i:0,k,points:[]};
  const other=n===1?'park':PLACES[(n*3+k)%PLACES.length];
  if(type==='vlog'){m.title=`Film a vlog at ${P[other].name}`;m.hint='Walk or ride there, get off, then press Record.';m.points=[spot(other)];m.dur=5+Math.min(k,5)}
  if(type==='ride'){const c=Math.min(9,4+k),pts=[];let x=-72,z=0;const step=(v,j)=>{let q=ROADS[j%5];if(q===v)q=ROADS[(j+2)%5];return q};for(let i=0;i<c;i++){if(i%2===0)x=step(x,n+i*2);else z=step(z,n+i*3+1);pts.push({x,z,name:`Checkpoint ${i+1}`})}
    m.title='Road trip: pass every checkpoint';m.hint='Drive a bike or car through the blue rings.';m.points=pts;let d=0,a={x:hero.x,z:hero.z};for(const p of pts){d+=Math.abs(p.x-a.x)+Math.abs(p.z-a.z);a=p}m.limit=Math.round(30+d/(11+Math.min(k,6)));m.left=null}
  if(type==='upload'){m.title='Upload your video at the Studio';m.hint='Go inside your studio and press Upload.';m.points=[spot('studio')];m.dur=4}
  if(type==='grocery'){m.need=Math.min(6,2+k);m.got=0;m.title=`Shopping: buy ${m.need} things`;m.hint='Go inside the Grocery Store and use the counter.';m.points=[spot('grocery')]}
  if(type==='gift'){const c=Math.min(7,3+k),pts=[];for(let i=0;i<c;i++){const bx=BLOCKS[(i*3+n)%4],bz=BLOCKS[(i+(i/4|0)+n*2)%4],q={x:bx+((i*11)%30-15),z:bz+((i+n)%2?26.4:-26.4)},look=randLook();pts.push({x:q.x,z:q.z,name:`Fan ${i+1}`,look,paint:paintFor(look)})}
    m.title=`Giveaway: give gifts to ${c} fans`;m.hint='Walk up to each fan and press Gift.';m.points=pts}
  if(type==='fight'){m.title='Boxing match at Power Gym';m.hint='Step into the ring and press Fight. Use PUNCH and KICK.';m.points=[{x:RING.x-1.5,z:RING.z,name:'Boxing ring'}]}
  if(type==='photo'){const c=Math.min(5,2+k),pts=[];for(let i=0;i<c;i++){let id=PLACES[(n+i*4+k)%PLACES.length];if(pts.some(p=>p.id===id))id=PLACES[(n+i*4+k+1)%PLACES.length];pts.push(spot(id))}m.title=`Photo tour: ${c} places`;m.hint='Go to each place and press Photo.';m.points=pts}
  if(type==='stunt'){m.need=600+k*500;m.got=0;m.title=`Stunt show: ${m.need} points`;m.hint='Jump ramps, do wheelies or flips.';m.points=[spot('stunt')]}
  if(type==='gang'){m.need=Math.min(10,3+Math.floor(k*1.5));m.title=`Gang war: clear the hideout (${m.need} gangsters)`;m.hint='Go to the Playground. Gangsters will attack! Press FIRE (G or 1-5 changes weapon) or punch with J / K.';m.points=[spot('ground')];m.spawned=false}
  if(type==='range'){m.title='Target challenge';m.need=Math.min(20,6+k*2);m.hits=0;m.hint='Go to the Target Range and press Fire.';m.points=[spot('range')]}
  if(type==='parcel'){const to=PLACES[(n+3+k)%PLACES.length]==='tech'?'ground':PLACES[(n+3+k)%PLACES.length];m.title='New camera delivery';m.hint='Pick up at Mobile Zone, then deliver it.';m.points=[spot('tech'),spot(to)]}
  return m}
function startMission(){busy=null;shots=[];gang.length=0;eshots=[];if(match)match=null;mission=makeMission(save.level);targets.forEach(t=>t.down=0)}
const goal=()=>mission.points[Math.min(mission.i,mission.points.length-1)];
const dist=p=>Math.hypot(p.x-hero.x,p.z-hero.z);
const inRange=()=>!hero.ride&&Math.abs(hero.x-P.range.x)<20&&hero.z>P.range.z-6&&hero.z<P.range.z+18;
function bought(){if(mission.type==='grocery'){mission.got++;if(mission.got>=mission.need)finish()}}
// what the yellow button does right now: [icon, label, function]
function action(){const m=mission,g=goal();if(hero.down>0)return null;
  if(rec)return['⏹️','STOP',stopVlog];
  if(!hero.ride&&(inRange()||gang.some(g=>g.hp>0)))return[GUNS[save.gun].i,'FIRE',fire];if(hero.ride||busy)return null;
  if(g){if(m.type==='vlog'&&dist(g)<7)return['🎥','RECORD',()=>{busy={t:0,dur:m.dur,x:hero.x,z:hero.z,rec:true};tone(880,.1)}];
    if(m.type==='upload'&&dist(g)<6)return['⬆️','UPLOAD',()=>{busy={t:0,dur:m.dur,x:hero.x,z:hero.z,rec:false};tone(880,.1)}];
    if(m.type==='gift'&&dist(g)<3.4)return['🎁','GIFT',()=>{m.i++;play([660,880]);toast('🎉 Fan is happy!');if(m.i>=m.points.length)finish()}];
    if(m.type==='parcel'&&dist(g)<5)return['📦',m.i?'DELIVER':'PICK UP',()=>{m.i++;play([660,880]);toast(m.i>1?'📦 Delivered':'📦 Camera picked up');if(m.i>=m.points.length)finish()}];
    if(m.type==='photo'&&dist(g)<8)return['📸','PHOTO',()=>{takePhoto(g.name);m.i++;if(m.i>=m.points.length)finish();else toast(`📸 ${m.i} / ${m.points.length}`)}]}
  if(!match&&Math.abs(hero.x-RING.x)<RING.r+1.2&&Math.abs(hero.z-RING.z)<RING.r+1.2&&boxer.state!=='down')return['🥊','FIGHT',startMatch];
  const r=roomAt(hero.x,hero.z);if(r&&r.counter&&dist(r.counter)<3.4)return[SHOPICON[r.id]||'🛒',r.id==='studio'?'STUDIO':'SHOP',()=>openShop(r.id)];
  const p=walkers.concat(statics).find(p=>p.kind!=='clerk'&&p.kind!=='boxer'&&p.state!=='down'&&p.state!=='fight'&&p.state!=='flee'&&dist(p)<2.3);if(p)return['💬','TALK',()=>talk(p)];return null}
const LINES=['Assalam o alaikum! Aap ki video zabardast thi!','Bhai, ek selfie ho jaye?','Stunt Park gaye ho? Wahan ramp kamaal ke hain.','Beach pe shaam bohat pyari lagti hai.','Burger House ka burger try karo!','Mobile Zone mein naya camera aaya hai.','Subscribe kar diya maine!','Aaj mausam acha hai na?','Gym mein boxing match laga hai.','Cheat code pata hai? Phone kholo 📱'];
function talk(p){if(p.kind==='walk'){p.state='talk';p.t=3;p.anim=0}p.yaw=Math.atan2(hero.x-p.x,hero.z-p.z);hero.yaw=Math.atan2(p.x-hero.x,p.z-hero.z);say(pick(LINES),3);save.subs+=3;tone(500,.08);tone(640,.08,.1)}
let sayT=0;function say(text,t=3){$('say').textContent=text;$('say').style.display='block';sayT=t}
function act(){if(paused())return;const a=action();if(a)a[2]()}
function cancel(){if(busy){busy=null;toast('Stopped')}}
const GUNS={pistol:{n:'Pistol',i:'🔫',cool:.28,pel:1,spr:0,v:45,price:0,note:'Starter gun'},smg:{n:'SMG',i:'🔫',cool:.09,pel:1,spr:.05,v:52,price:900,note:'Very fast fire'},shotgun:{n:'Shotgun',i:'💥',cool:.75,pel:5,spr:.16,v:42,price:1500,note:'5 pellets at once'},rifle:{n:'Rifle',i:'🎯',cool:.16,pel:1,spr:.015,v:75,price:2500,note:'Fast and accurate'},sniper:{n:'Sniper',i:'🔭',cool:1.1,pel:1,spr:0,v:120,price:4000,note:'Hits from very far'}};
if(!Array.isArray(save.guns))save.guns=['pistol'];if(!GUNS[save.gun])save.gun='pistol';if(!Array.isArray(save.secrets))save.secrets=[];
function nextGun(d=1){const o=save.guns.filter(g=>GUNS[g]);if(!o.length)return;const i=o.indexOf(save.gun);save.gun=o[(i+d+o.length)%o.length];persist();toast(`${GUNS[save.gun].i} ${GUNS[save.gun].n} ready`,1.4);tone(500,.05)}
function pickGun(n){const o=save.guns.filter(g=>GUNS[g]);if(o[n]){save.gun=o[n];persist();toast(`${GUNS[save.gun].i} ${GUNS[save.gun].n} ready`,1.4)}}
function fire(){const G=GUNS[save.gun]||GUNS.pistol;if(cool>0)return;cool=G.cool;const tg=targets.concat(gang.filter(g=>g.hp>0).map(g=>({x:g.x,z:g.z,down:0})));
  let fx=Math.sin(camYaw),fz=Math.cos(camYaw),best=null,score=.86;for(const t of tg){if(t.down>0)continue;const dx=t.x-hero.x,dz=t.z-hero.z,d=Math.hypot(dx,dz),c=(dx*fx+dz*fz)/d;if(c>score&&d<(G.v>100?90:45)){score=c;best=[dx/d,dz/d,d]}}
  if(!best){let near=1e9;for(const t of tg){if(t.down>0)continue;const dx=t.x-hero.x,dz=t.z-hero.z,d=Math.hypot(dx,dz);if(d<near){near=d;best=[dx/d,dz/d,d]}}}
  if(best){fx=best[0];fz=best[1];camYaw+=angle(Math.atan2(fx,fz)-camYaw)*.6;looked=0}hero.yaw=Math.atan2(fx,fz);hero.aim=.7;
  for(let p=0;p<G.pel;p++){const a=Math.atan2(fx,fz)+(Math.random()-.5)*G.spr*2,dx=Math.sin(a),dz=Math.cos(a);shots.push({x:hero.x+dx,y:1.5,z:hero.z+dz,vx:dx*G.v,vz:dz*G.v,vy:best?(1.95-1.5)/(best[2]/G.v):0,t:G.v>100?2.2:1.4})}
  gunSound(save.gun);burst(hero.x+fx,1.5,hero.z+fz,[1,.85,.4],3,2)}


// ---------- gang war ----------
const DMG={pistol:24,smg:14,shotgun:17,rifle:32,sniper:90};
function gunSound(g){if(g==='shotgun'){noise(260,.28,.45,'lowpass');tone(70,.2,0,'sawtooth',.2)}else if(g==='sniper'){noise(1000,.35,.4,'lowpass');tone(60,.4,0,'sawtooth',.25)}else if(g==='smg'){noise(1700,.06,.18,'highpass');tone(520,.05,0,'square',.07)}else if(g==='rifle'){noise(1300,.12,.28,'lowpass');tone(180,.1,0,'sawtooth',.12)}else{noise(1500,.1,.22,'lowpass');tone(720,.07,0,'square',.08)}}
function spawnGang(){const m=mission,c=P.ground;gang.length=0;for(let i=0;i<m.need;i++){const a=i/m.need*6.28,f=freeSpot(c.x+Math.cos(a)*11,c.z+Math.sin(a)*11)||[c.x+Math.cos(a)*11,c.z+Math.sin(a)*11],look=Object.assign(randLook(),{style:'strong',top:i%2?1:3,bot:7}),p=newNpc('gang',f[0],f[1],look);p.paint=paintFor(look);p.hp=55+Math.min(40,save.level*1.5);p.state='fight';p.cool=rand(.5,2);gang.push(p)}m.spawned=true;banner('⚔️ GANG WAR!');play([200,200,150]);toast('Gangsters are attacking! Use FIRE',3)}
function gangAI(p,dt,dx,dz,d){if(p.hp<=0||p.state==='down'){p.hp=Math.min(p.hp,0);p.state='down';p.t=999;return}
  p.state='fight';p.yaw+=angle(Math.atan2(dx,dz)-p.yaw)*Math.min(1,dt*9);
  const want=d>13?1:d<6?-.6:0,sp=4.2;if(want){const nx=p.x+dx/d*want*sp*dt,nz=p.z+dz/d*want*sp*dt;if(!solidAt(nx,.6,nz)){p.x=nx;p.z=nz}}
  const sx=-dz/d*Math.sin(clock*.9+p.ph)*1.5*dt,sz=dx/d*Math.sin(clock*.9+p.ph)*1.5*dt;if(!solidAt(p.x+sx,.6,p.z+sz)){p.x+=sx;p.z+=sz}
  if(d<24&&hero.down<=0&&p.cool<=0){p.cool=rand(1.1,2.1);p.aimT=.35;const a=Math.atan2(dx,dz)+rand(-.07,.07);eshots.push({x:p.x+Math.sin(a),y:1.4,z:p.z+Math.cos(a),vx:Math.sin(a)*34,vz:Math.cos(a)*34,t:1.1});noise(1400,.09,.14,'lowpass')}
  if(d<1.8&&p.cool<.5&&!p.atk){p.atk={t:0,done:false,kind:'punchR'}}
  if(p.atk){p.atk.t+=dt/.42;if(!p.atk.done&&p.atk.t>.5){p.atk.done=true;if(d<1.9&&!hero.ride)hurt(6)}if(p.atk.t>=1)p.atk=null}}
function segD(px,pz,vx,vz,dt,qx,qz){const ex=vx*dt,ez=vz*dt,l=ex*ex+ez*ez||1e-6,t=Math.max(0,Math.min(1,((qx-px)*ex+(qz-pz)*ez)/l));return Math.hypot(px+ex*t-qx,pz+ez*t-qz)}
function gangStep(dt){const m=mission;
  if(m.type==='gang'&&!m.spawned){const g=goal();if(g&&Math.hypot(hero.x-g.x,hero.z-g.z)<46)spawnGang()}
  else if(m.type==='gang'&&m.spawned&&gang.length&&gang.every(g=>g.hp<=0)){m.spawned='done';gang.forEach(g=>g.state='down');stat('gang');finish()}
  for(const s of eshots){s.t-=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;if(s.t>0&&!hero.ride&&hero.down<=0&&segD(s.x,s.z,s.vx,s.vz,dt,hero.x,hero.z)<1.05&&s.y<hero.y+2){s.t=0;hurt(5)}else if(s.t>0&&solidAt(s.x,s.y,s.z))s.t=0}
  eshots=eshots.filter(s=>s.t>0);
  for(const s of shots){if(s.t<=0)continue;for(const g of gang){if(g.hp>0&&segD(s.x,s.z,s.vx,s.vz,dt,g.x,g.z)<.95&&s.y<2.4&&s.y>.1){s.t=0;g.hp-=DMG[save.gun]||24;burst(s.x,s.y,s.z,[1,.3,.25],8,3);tone(300,.06);if(g.hp<=0){g.state='down';stat('ko');tone(150,.3,0,'square',.1)}}}}}
// ---------- secrets: hidden spots with rewards ----------
const SECRET_DEFS=[['range',34,26,'💰 Hidden stash behind the range','coins',400],['lake',-30,28,'🌸 Secret garden by the lake','subs',3000],['park',32,-30,'🧧 Lucky corner in the park','coins',250],['stunt',-34,-30,'🏆 Stunt legend spot','coins',600],['ground',30,30,'⚽ Secret goal','subs',2500],['gym',-30,30,'💪 Hidden training room','str',1],['police',32,-28,'🕵️ Evidence locker','gun','sniper'],['hospital',-32,-28,'💎 Rare diamond','coins',1000],['studio',34,28,'⭐ Golden spot','coins',500],['tech',-30,-30,'📡 Hidden signal','subs',4000]];
const SECRETS=[];
function freeSpot(x,z){for(let r=0;r<=14;r+=1.5)for(let a=0;a<6.3;a+=.7){const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(!solidAt(px,.5,pz)&&!solidAt(px,1.5,pz)&&!solidAt(px+1.2,.8,pz)&&!solidAt(px-1.2,.8,pz)&&!solidAt(px,.8,pz+1.2)&&!solidAt(px,.8,pz-1.2))return[px,pz]}return null}
SECRET_DEFS.forEach((d,i)=>{const p=P[d[0]];if(!p)return;const f=freeSpot(p.x+d[1],p.z+d[2]);if(f)SECRETS.push({id:i,x:f[0],z:f[1],name:d[3],kind:d[4],val:d[5]})});
let secT=0;
function checkSecrets(dt){secT-=dt;for(const s of SECRETS){if(save.secrets.includes(s.id))continue;const d=Math.hypot(hero.x-s.x,hero.z-s.z);
  if(d<14&&secT<=0){burst(s.x,.6,s.z,[1,.9,.3],2,1.2)}
  if(d<2.4){save.secrets.push(s.id);if(s.kind==='coins')save.coins+=s.val;else if(s.kind==='subs')save.subs+=s.val;else if(s.kind==='str')save.str=(save.str||0)+s.val;else if(s.kind==='gun'&&!save.guns.includes(s.val)){save.guns.push(s.val);save.gun=s.val}
    const txt=s.kind==='coins'?`+${s.val} coins`:s.kind==='subs'?`+${fmt(s.val)} subscribers`:s.kind==='str'?'stronger punches':`free ${GUNS[s.val].n}!`;
    persist();play([523,659,784,1047,1319]);burst(s.x,1,s.z,[1,.85,.2],40,5);toast(`SECRET ${save.secrets.length}/${SECRETS.length}: ${s.name} ${txt}`,4.5)}}
  if(secT<=0)secT=.5}
// vlogging with the phone
function startVlog(){if(hero.ride){toast('Get off to film');return false}rec={t:0,subs:0};hero.emote=null;toast('🔴 Recording. Walk, dance, show the city!',2.6);return true}
function stopVlog(){if(!rec)return;const bonus=Math.round(rec.subs*(save.cam?1.6:1));if(rec.t>3){save.video={subs:bonus,t:Math.round(rec.t)};persist();toast('🎬 Video saved. Upload it from your phone.',3)}else toast('Video too short');rec=null}
function upload(){const v=save.video;if(!v){toast('Record a vlog first');return false}save.subs+=v.subs;save.coins+=Math.round(v.subs/12);save.video=null;stat('videos');persist();play([523,784,1047]);toast(`⬆️ Uploaded! +${fmt(v.subs)} subscribers`,3);return true}
// boxing
function startMatch(){match={t:0};boxer.hp=boxer.max=70+Math.min(save.level,60)*6;boxer.state='fight';boxer.cool=1.2;hero.hp=100;Object.assign(hero,{x:RING.x-2,z:RING.z,yaw:1.5708});camYaw=1.5708;banner('🥊 FIGHT!');play([300,300,600])}
function endMatch(won){match=null;if(won){banner('🏆 YOU WIN!');const prize=80+save.level*8;save.coins+=prize;stat('wins');persist();toast(`+${prize} coins`);play([523,659,784,1047]);if(mission.type==='fight')finish()}else{boxer.state='guard';boxer.hp=60;toast('You lost. Train on the red bag and try again!',3)}}
function finish(){const m=mission,n=m.n;if(m.type==='done')return;const coinsW=80+Math.min(n,200)*20,subsW=Math.round(400*Math.min(n,300)*(1+Math.random()*.4));save.coins+=coinsW;save.subs+=subsW;save.level=n+1;persist();play([523,659,784,1047]);busy=null;
  const next=makeMission(n+1);mission={type:'done',points:[],i:0,title:'Level complete',hint:''};
  setTimeout(()=>{closePhone();panel(`<h2>🎉 Level ${n} complete!</h2><p>+${subsW.toLocaleString()} subscribers · +${coinsW} coins</p><p>Next: <b>${next.title}</b></p>`,[[`▶ Level ${n+1}`,()=>{closePanel();startMission()},true],['🏠 All games',home]])},900)}
function fail(why){mission={type:'done',points:[],i:0,title:why,hint:''};tone(120,.5,0,'sawtooth');panel(`<h2>⏱️ ${why}</h2><p>Try this level again.</p>`,[['🔁 Retry',()=>{closePanel();startMission()},true],['🏠 All games',home]])}
// ---------- panels ----------
const paused=()=>$('over').classList.contains('show')||$('map').classList.contains('show')||$('phone').classList.contains('show')||document.body.classList.contains('edit')||document.hidden;
const home=()=>{location.href='./?home'};
function panel(html,buttons){clearInput();const p=$('panel');p.innerHTML=html;const rows=document.createElement('div');rows.className='rows';
  buttons.forEach(([label,fn,main])=>{const b=document.createElement('button');b.className='pb'+(main?' main':'');b.textContent=label;b.onclick=()=>fn(b);rows.appendChild(b)});p.appendChild(rows);$('over').classList.add('show')}
const closePanel=()=>$('over').classList.remove('show');
function resetPlace(){hero.ride=null;Object.assign(hero,{x:-36,z:-30,y:.12,vy:0,down:0,hp:100,yaw:Math.PI});vehicles.forEach(v=>{[v.x,v.z,v.yaw]=v.home;v.v=0;v.air=false;v.pitch=0;v.y=groundAt(v.x,v.z)});camYaw=Math.PI;busy=null;match=null;wanted=0;police=[]}
function settings(){
  panel('<h2>⚙️ Settings</h2>',[['▶ Resume',closePanel,true],
    [`🔊 Sound: ${sound?'On':'Off'}`,()=>{sound=!sound;set('cc_sound',sound);settings()}],[`🖼️ Graphics: ${cfg.low?'Smooth (fast)':'High'}`,()=>{cfg.low=!cfg.low;cfg.auto=true;saveCfg();layout();crowd();flow();settings()}],
    [`👁️ Look speed: ${cfg.sens}  (tap +)`,()=>{cfg.sens=cfg.sens%6+1;saveCfg();settings()}],[`🎥 Camera: ${VIEWS[cfg.view]}`,()=>{nextView();settings()}],['🎮 Move / resize controls',()=>{closePanel();setTouch(true);document.body.classList.add('edit');['bAct','bHorn'].forEach(i=>$(i).classList.remove('off'))}],
    ['🗺️ Open map',()=>{closePanel();openMap()}],['📱 Phone',()=>{closePanel();openPhone()}],['🚑 Back to studio',()=>{resetPlace();closePanel()}],
    ['⛶ Full screen',goFull],['⬇️ Install (play offline)',install],['❓ How to play',help],['🏠 All games',home]])}
function help(){panel(`<h2>❓ How to play</h2><p>Left stick: walk or drive. Drag the right side of the screen to look around.<br><b>PUNCH / KICK</b> to fight, <b>JUMP</b> twice for a flip.<br><b>RIDE</b> gets on any parked bike or car. While driving: <b>BRAKE</b>, <b>WHEELIE</b>, <b>NITRO</b>. In the air hold <b>FLIP</b> for a backflip and steer to spin.<br>The yellow button records, shops, talks and more. 📱 opens your phone (calls, vlog, camera, maps, <b>cheats</b>).<br>Computer: WASD, mouse drag, J punch, K kick, Enter or E: get in/out, F action, Q phone, C cheats, V camera, M map.</p>`,[['⬅ Back',settings,true]])}
let askInstall=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();askInstall=e});
function install(b){if(askInstall){askInstall.prompt();askInstall=null;return}b.textContent=/iphone|ipad|ipod/i.test(navigator.userAgent)?'Safari: Share → Add to Home Screen':'Browser menu ⋮ → Install app'}
async function goFull(){try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape')}catch(e){}}
// ---------- map ----------
const MS=2.4,SPAN=200,mapImg=document.createElement('canvas');mapImg.width=mapImg.height=Math.round(SPAN*2*MS);
const mx=x=>(SPAN-x)*MS,mz=z=>(SPAN-z)*MS;
{const g=mapImg.getContext('2d'),box=(x,z,w,d,c)=>{g.fillStyle=c;g.fillRect(mx(x+w/2),mz(z+d/2),w*MS,d*MS)};g.fillStyle='#62ad58';g.fillRect(0,0,mapImg.width,mapImg.height);box(0,-197,400,44,'#35a7e0');
 for(const[x,z,w,d,c]of city.map)if(z<-150)box(x,z,w,d,c);for(const r of ROADS){box(r,0,14,302,'#4d515b');box(0,r,302,14,'#4d515b')}for(const[x,z,w,d,c]of city.map)if(z>=-150)box(x,z,w,d,c);
 g.fillStyle='#35a7e0';g.beginPath();g.arc(mx(-108),mz(104),15*MS,0,7);g.fill()}
const ICON={studio:'🎬',park:'🌳',tech:'📱',food:'🍔',range:'🎯',ground:'🏏',showroom:'🚗',lake:'💧',grocery:'🛒',gym:'🥊',fashion:'👕',hospital:'🏥',police:'👮',stunt:'🤸',beach:'🏖️'};
const SHOPICON={studio:'🎬',grocery:'🛒',tech:'📱',burger:'🍔',showroom:'🚗',fashion:'👕',hospital:'🏥',police:'👮'};
function marks(g,size,names){g.textAlign='center';g.textBaseline='middle';for(const k in ICON){if(!P[k])continue;g.font=size+'px sans-serif';g.fillStyle='#fff';g.fillText(ICON[k],mx(P[k].x),mz(P[k].z));if(names){g.font=`bold ${size*.55}px sans-serif`;g.lineWidth=4;g.strokeStyle='#000a';g.strokeText(P[k].name,mx(P[k].x),mz(P[k].z)+size*.95);g.fillText(P[k].name,mx(P[k].x),mz(P[k].z)+size*.95)}}}
function dot(g,x,z,r,c){g.fillStyle=c;g.beginPath();g.arc(mx(x),mz(z),r,0,7);g.fill()}
function me(g,s){const v=hero.ride||hero;g.save();g.translate(mx(v.x),mz(v.z));g.rotate(-v.yaw);g.fillStyle='#00e5ff';g.strokeStyle='#04122b';g.lineWidth=s*.18;g.beginPath();g.moveTo(0,-s);g.lineTo(s*.72,s*.75);g.lineTo(0,s*.35);g.lineTo(-s*.72,s*.75);g.closePath();g.fill();g.stroke();g.restore()}
const mini=$('mini').getContext('2d');
function drawMini(){mini.setTransform(1,0,0,1,0,0);mini.fillStyle='#4c8a45';mini.fillRect(0,0,224,224);mini.setTransform(1,0,0,1,112-mx(hero.x),112-mz(hero.z));mini.drawImage(mapImg,0,0);marks(mini,24);
  for(const t of traffic)dot(mini,t.x,t.z,3.5,'#e8ecf5');for(const w of vehicles)if(w!==hero.ride)dot(mini,w.x,w.z,4.5,'#b9a4ff');for(const p of police)dot(mini,p.x,p.z,5,'#ff2d2d');for(const p of gang)if(p.hp>0)dot(mini,p.x,p.z,5,'#ff8c00');
  for(const g of[goal(),gps]){if(!g)continue;let x=mx(g.x),y=mz(g.z);const dx=x-mx(hero.x),dy=y-mz(hero.z),l=Math.hypot(dx,dy);if(l>96){x=mx(hero.x)+dx/l*96;y=mz(hero.z)+dy/l*96}mini.fillStyle=g===gps?'#22e0ff':'#ffd23b';mini.strokeStyle='#000';mini.lineWidth=3;mini.beginPath();mini.arc(x,y,10,0,7);mini.fill();mini.stroke()}me(mini,15)}
function openMap(){const big=$('big'),s=Math.floor(H-70),d=Math.min(devicePixelRatio||1,2);big.width=big.height=s*d;big.style.width=big.style.height=s+'px';const g=big.getContext('2d'),k=s*d/mapImg.width;g.setTransform(k,0,0,k,0,0);g.drawImage(mapImg,0,0);marks(g,26,true);
  mission.points.forEach((p,i)=>{if(i<mission.i)return;dot(g,p.x,p.z,i===mission.i?11:7,i===mission.i?'#ffd23b':'#fff3b0')});if(gps)dot(g,gps.x,gps.z,11,'#22e0ff');me(g,16);clearInput();$('map').classList.add('show')}
const closeMap=()=>$('map').classList.remove('show');
// tap the big map to set a GPS point
$('big').addEventListener('pointerdown',e=>{const b=$('big'),[x,y]=local(e),px=x-(b.offsetLeft+3),py=y-(b.offsetTop+3),s=b.clientWidth;const wx=SPAN-px/s*SPAN*2,wz=SPAN-py/s*SPAN*2;gps={x:wx,z:wz,name:'GPS point'};for(const k in ICON)if(P[k]&&Math.hypot(P[k].x-wx,P[k].z-wz)<18)gps={x:P[k].x,z:P[k].z,name:P[k].name};closeMap();toast('📍 GPS: '+gps.name)});
$('mini').onclick=openMap;$('mapClose').onclick=closeMap;
$('gear').onclick=settings;
$('eDone').onclick=()=>{document.body.classList.remove('edit');saveCfg()};$('eReset').onclick=()=>{cfg.layout={};cfg.size=1;placeControls()};
$('eBig').onclick=()=>{cfg.size=Math.min(1.4,cfg.size+.1);placeControls()};$('eSmall').onclick=()=>{cfg.size=Math.max(.7,cfg.size-.1);placeControls()};
// ---------- update ----------
let clock=0,stepSide=0,rainAmount=0,hornWait=0;
function heliDrive(v,dt,ix,iy){const k=input.keys,def=v.def,up=input.brake||k[' '],down=input.nitro||k.k||k.Shift,th=-iy,g=groundAt(v.x,v.z),fly=v.y>g+.4;
  if(!fly&&!up){v.v+=(0-v.v)*Math.min(1,dt*4)}else v.v+=(th*def.speed*(save.turbo?1.3:1)-v.v)*Math.min(1,dt*(Math.abs(th)>.1?.9:.45));
  const tgt=up?10:down?-10:0;v.vy=v.vy||0;v.vy+=(tgt-v.vy)*Math.min(1,dt*2.5);
  if(fly)v.yaw-=ix*1.35*dt;
  const ox=v.x,oz=v.z;v.x+=Math.sin(v.yaw)*v.v*dt;v.z+=Math.cos(v.yaw)*v.v*dt;
  let bl=false;for(const[dx,dz]of[[0,0],[2.2,0],[-2.2,0],[0,2.2],[0,-2.2]])if(solidAt(v.x+dx,v.y-.4,v.z+dz)){bl=true;break}
  if(bl){v.x=ox;v.z=oz;if(Math.abs(v.v)>6){noise(200,.3,.4,'lowpass');toast('💥 Building! Fly higher')}v.v*=.2}else if(v.y<4){const q={x:v.x,z:v.z};if(push(q,2.3,v.y-.2)){v.x=q.x;v.z=q.z;v.v*=.4}}
  v.y=Math.min(80,v.y+v.vy*dt);const g2=groundAt(v.x,v.z);if(v.y<=g2){if(v.vy<-12&&!mods.noCrash&&!mods.god){banner('💥 HARD LANDING!');noise(120,.5,.5,'lowpass');hero.hp=Math.max(5,hero.hp-15)}v.y=g2;if(v.vy<0)v.vy=0}
  v.air=v.y>g2+.35;v.pitch+=(th*.2-v.pitch)*Math.min(1,dt*4);v.lean+=(-ix*.3-v.lean)*Math.min(1,dt*4);v.spin+=dt*30;v.steer=0;
  hero.x=v.x;hero.z=v.z;hero.y=v.y;hero.yaw=v.yaw;hero.speed=Math.abs(v.v);save.stats.drive=(save.stats.drive||0)+Math.abs(v.v)*dt;
  if(looked>1.1&&Math.abs(v.v)>1.5){camYaw+=angle(v.yaw-camYaw)*Math.min(1,dt*2.5)}}
// tank and helicopter weapons: shells that explode
let shells=[];let shellCool=0;
function fireShell(){const v=hero.ride;if(!v||(v.kind!=='tank'&&v.kind!=='heli')||shellCool>0||paused())return;shellCool=v.kind==='tank'?1.1:.6;
  const fx=Math.sin(v.yaw),fz=Math.cos(v.yaw),L=v.kind==='tank'?5.3:2.4,y=v.y+(v.kind==='tank'?1.8:1.0);
  shells.push({x:v.x+fx*L,y,z:v.z+fz*L,vx:fx*(v.kind==='tank'?70:60)+fx*Math.max(0,v.v),vz:fz*(v.kind==='tank'?70:60)+fz*Math.max(0,v.v),vy:v.kind==='heli'?-9:.3,t:3});
  noise(v.kind==='tank'?90:200,.35,.6,'lowpass');tone(70,.25,0,'sawtooth',.2);burst(v.x+fx*L,y,v.z+fz*L,[1,.7,.3],12,5);if(v.kind==='tank')v.v-=Math.sign(v.v||1)*.8}
function boom(x,y,z){noise(70,.7,.7,'lowpass');tone(55,.5,0,'sawtooth',.25);burst(x,y,z,[1,.6,.2],36,10);burst(x,y+.5,z,[.3,.3,.3],18,5);
  crime(2);
  for(const p of gang)if(p.hp>0&&Math.hypot(p.x-x,p.z-z)<7)p.hp-=200;
  for(const p of walkers.concat(police,statics))if(p.state!=='down'&&p.kind!=='clerk'&&Math.hypot(p.x-x,p.z-z)<6){p.hp-=200;if(p.hp<=0){p.state='down';p.t=5;p.anim=0}}
  for(const t of traffic)if(Math.hypot(t.x-x,t.z-z)<6){t.wait=3;burst(t.x,.8,t.z,[1,.5,.2],10,5)}
  for(const t of targets)if(t.down<=0&&Math.hypot(t.x-x,t.z-z)<6)t.down=2.2}
function updateShells(dt){shellCool-=dt;for(const s of shells){s.t-=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;s.vy-=(s.vy<0?0:6)*dt;s.y+=s.vy*dt;
    let hit=s.y<=groundAt(s.x,s.z)+.1||solidAt(s.x,s.y,s.z);
    if(!hit)for(const t of traffic)if(Math.hypot(s.x-t.x,s.z-t.z)<2.2&&s.y<2.5)hit=true;
    if(!hit)for(const p of gang.concat(walkers,police))if(p.hp>0&&Math.hypot(s.x-p.x,s.z-p.z)<1.4&&s.y<2.5)hit=true;
    if(hit||s.t<=0){s.t=0;boom(s.x,s.y,s.z)}}
  shells=shells.filter(s=>s.t>0)}
function updateDriving(v,dt,ix,iy){if(v.def.fly)return heliDrive(v,dt,ix,iy);const def=v.def,two=def.two,k=input.keys,top=def.speed*(save.turbo?1.3:1)*mods.vehTop,braking=input.brake||k[' '],th=-iy,nitro=(input.nitro||k.k||k.Shift&&mods.nitro)&&(hero.boost<1||mods.nitro);
  if(nitro&&!mods.nitro)hero.boost=Math.min(1,hero.boost+dt*.28);else if(!nitro)hero.boost=Math.max(0,hero.boost-dt*.12);
  if(!v.air){const acc=(def.kind==='cycle'?7:13)*(save.turbo?1.3:1)*Math.max(1,mods.vehTop);
    if(braking)v.v-=Math.sign(v.v)*Math.min(Math.abs(v.v),34*dt);else if(nitro)v.v+=26*dt;else if(th>.1)v.v+=(v.v<0?30:acc)*th*dt;else if(th<-.1)v.v+=(v.v>0?-28:-9)*-th*dt;else v.v-=Math.sign(v.v)*Math.min(Math.abs(v.v),5*dt);
    const lim=top*(nitro?1.55:1);if(v.v>lim)v.v=Math.max(lim,v.v-20*dt);v.v=Math.max(-8,v.v);
    const grip=Math.min(1,Math.abs(v.v)/7)*(1-Math.min(.8,Math.abs(v.v)/top)*.45);v.yaw-=ix*(two?2.3:1.9)*grip*Math.sign(v.v)*dt;
    // wheelie
    if((input.wheelie||k.j)&&two&&v.v>5){v.wheelie=Math.min(1,v.wheelie+dt*3);v.wheelieT+=dt}else{if(v.wheelieT>.7)addStunt(v.wheelieT*90,'WHEELIE');v.wheelieT=0;v.wheelie=Math.max(0,v.wheelie-dt*4)}
    if(nitro&&Math.random()<.7)burst(v.x-Math.sin(v.yaw)*def.len*.55,v.y+.4,v.z-Math.cos(v.yaw)*def.len*.55,[.3,.75,1],2,1.5)}
  else{v.airT+=dt;if(two){if(input.wheelie||k.j){const f=-6.6*dt;v.pitch+=f;v.flip+=f}else v.pitch+=angle(-v.pitch)*Math.min(1,dt*3.2)}const t=-ix*3.4*dt;v.yaw+=t;v.turn+=t}
  v.lean+=((two?ix*Math.min(1,Math.abs(v.v)/14)*.46:ix*Math.min(1,Math.abs(v.v)/25)*.05*-1)-v.lean)*Math.min(1,dt*8);
  v.steer+=(-ix*.45-v.steer)*Math.min(1,dt*10);v.spin+=v.v*dt/def.r;
  const fx=Math.sin(v.yaw),fz=Math.cos(v.yaw),ox=v.x,oz=v.z;v.x+=fx*v.v*dt;v.z+=fz*v.v*dt;
  let hit=false;const half=def.len*.5*mods.vehScale,r=Math.max(.55,def.w*.9)*mods.vehScale;
  for(const off of[half-r*.7,-half+r*.7]){const q={x:v.x+fx*off,z:v.z+fz*off},px=q.x,pz=q.z;let h=push(q,r,v.y-.2);
    if(!v.air||v.y<2.2){for(const t of traffic)if(bump(q,t.x,t.z,r+t.def.len*.38)){h=true;t.wait=1.2}for(const w of vehicles)if(w!==v&&bump(q,w.x,w.z,r+w.def.len*.32))h=true}
    if(h){v.x+=q.x-px;v.z+=q.z-pz;hit=true}}
  // ground and ramps
  const g=groundAt(v.x,v.z);
  if(!v.air){if(g>v.y+.75){v.x=ox;v.z=oz;hit=true}else if(g<v.y-.22){v.air=true;v.airT=0;v.flip=0;v.turn=0}else{const rise=(g-v.y)/Math.max(dt,.001);v.vy=lerp(v.vy,rise,Math.min(1,dt*18));v.y=g}
    if(!v.air){const ahead=groundAt(v.x+Math.sin(v.yaw)*.8,v.z+Math.cos(v.yaw)*.8),back=groundAt(v.x-Math.sin(v.yaw)*.8,v.z-Math.cos(v.yaw)*.8),slope=cl(Math.atan2(ahead-back,1.6),-.5,.5);v.pitch+=(-slope-v.wheelie*.62-v.pitch)*Math.min(1,dt*10)}}
  if(v.air){v.vy-=GRAV()*dt;v.y+=v.vy*dt;if(mods.fly&&(input.brake||k[' ']))v.vy=Math.max(v.vy,5);
    if(v.y<=g){v.y=g;const landed=Math.abs(angle(v.pitch))<1.05||!two;v.air=false;v.vy=0;
      if(!landed&&!mods.noCrash&&!mods.god){v.pitch=0;v.v=0;banner('💥 CRASH!');noise(120,.5,.5,'lowpass');ride();hero.hp=Math.max(5,hero.hp-25);hero.down=1.6;hero.fall=true;return}
      v.pitch=0;if(v.airT>.45){const flips=Math.round(Math.abs(v.flip)/6.2832),spins=Math.floor((Math.abs(v.turn)+.6)/3.1416);addStunt(v.airT*110+flips*500+spins*220,flips?(flips>1?flips+'x FLIP':'FLIP'):spins?spins*180+'° SPIN':'BIG AIR');noise(150,.25,.3,'lowpass');stat('jumps')}}}
  if(hit&&Math.abs(v.v)>3){if(Math.abs(v.v)>12){noise(250,.35,.5,'lowpass');burst(v.x+fx*half,v.y+.7,v.z+fz*half,[1,.7,.3],10,5);toast('💥 Careful!')}v.v*=-.25}
  hero.x=v.x;hero.z=v.z;hero.y=v.y;hero.yaw=v.yaw;hero.speed=Math.abs(v.v);save.stats.drive=(save.stats.drive||0)+Math.abs(v.v)*dt;
  if(looked>1.1&&Math.abs(v.v)>1.5&&!v.air){camYaw+=angle(v.yaw+(v.v<0&&th<-.5?Math.PI:0)-camYaw)*Math.min(1,dt*3);camPit+=(.22-camPit)*Math.min(1,dt*2)}}
function updateFoot(dt,ix,iy){const k=input.keys,mag=Math.min(1,Math.hypot(ix,iy)),run=input.run||k.Shift;
  const slow=hero.atk?.25:1,sp=mag*(run?8.2:3.6)*(mods.superSpeed?2.6:1)*(hero.energy>0?1.4:1)*slow*Math.max(.6,Math.sqrt(mods.heroScale));
  if(mag>.05){const fx=Math.sin(camYaw),fz=Math.cos(camYaw),dx=-fx*iy-fz*ix,dz=-fz*iy+fx*ix,l=Math.hypot(dx,dz);const q=Math.ceil(sp*dt/.3);for(let i=0;i<q;i++){hero.x+=dx/l*sp*dt/q;hero.z+=dz/l*sp*dt/q;push(hero,.4,hero.y-groundAt(hero.x,hero.z))}
    if(!hero.atk)hero.yaw+=angle(Math.atan2(dx,dz)-hero.yaw)*Math.min(1,dt*12);hero.speed=sp;hero.emote=null;save.stats.walk=(save.stats.walk||0)+sp*dt}else hero.speed=0;
  const g=groundAt(hero.x,hero.z);hero.vy-=GRAV()*dt;hero.y+=hero.vy*dt;if(hero.y<=g||(hero.y-g<.3&&hero.vy<0&&hero.air===false)){if(hero.air&&hero.vy<-5)noise(200,.15,.2,'lowpass');hero.y=g;hero.vy=0;hero.air=false;hero.flipT=-1}else hero.air=hero.y>g+.12;
  if(hero.flipT>=0){hero.flipT=Math.min(1,hero.flipT+dt*(mods.moon?1.1:2));}
  if(hero.speed>.5&&!hero.air){const side=Math.floor((hero.ph+1.57)/Math.PI);if(side!==stepSide){stepSide=side;noise(hero.speed>5?500:340,.07,hero.speed>5?.12:.07)}}
  hero.ph+=hero.speed*dt*(hero.speed>4.5?1.75:2.7)/Math.max(.5,mods.heroScale);
  push(hero,.4,hero.y-g);for(const t of traffic)if(bump(hero,t.x,t.z,t.def.len*.5+.4))t.wait=1.2;for(const w of vehicles)if(hero.y<g+1.2)bump(hero,w.x,w.z,w.def.w+.25+(w.def.two?.3:0))}
function updateNpc(p,dt){p.anim+=dt;p.cool-=dt;const dx=hero.x-p.x,dz=hero.z-p.z,d=Math.hypot(dx,dz)||.01;if(p.kind==='gang'){gangAI(p,dt,dx,dz,d);return}
  const move=(tx,tz,sp)=>{const ax=tx-p.x,az=tz-p.z,l=Math.hypot(ax,az);if(l<.05)return l;const s=Math.min(l,sp*dt);p.x+=ax/l*s;p.z+=az/l*s;p.yaw+=angle(Math.atan2(ax,az)-p.yaw)*Math.min(1,dt*9);p.ph+=sp*dt*(sp>4?1.75:2.9);p.moving=sp;push(p,.35);return l};
  p.moving=0;
  if(p.state==='down'){p.t-=dt;if(p.t<=0){p.hp=p.kind==='boxer'?60:45;p.anim=0;if(p.kind==='police'){p.state=wanted?'fight':'walk'}else if(p.kind==='boxer'){p.state='guard'}else if(p.home){p.state=p.home.state}else{p.state='flee';p.t=5}}return}
  if(p.state==='hit'){p.t-=dt;if(p.t<=0){p.state=p.was||'walk';p.t=6;p.anim=0}return}
  if(mods.npc&&p.kind==='walk'&&p.state!=='fight'){if(mods.npc==='dance'){p.state='dance';p.t=.2}else if(mods.npc==='wave'){p.state='wave';p.t=.2}else if(mods.npc==='cheer'){p.state='cheer';p.t=.2}else if(mods.npc==='sit'){p.state='sit';p.t=.2}else if(mods.npc==='freeze'){p.state='idle';p.t=.2}
    else if(mods.npc==='follow'){if(d>3)move(hero.x-dx/d*2.5,hero.z-dz/d*2.5,d>8?7:3);else p.yaw=Math.atan2(dx,dz);p.state='walk';return}else if(mods.npc==='angry'&&d<22){p.state='fight';p.angry=true;p.t=8}else if(mods.npc==='run'&&d<30){p.state='flee';p.t=1}}
  if(p.state==='fight'){const boxing=p.kind==='boxer',reach=1.35;if(boxing&&!match){p.state='guard';return}
    if(d>(boxing?30:p.kind==='police'?60:24)||hero.down>0){p.state=p.home?p.home.state:'walk';return}p.yaw+=angle(Math.atan2(dx,dz)-p.yaw)*Math.min(1,dt*10);
    if(d>reach){move(hero.x-dx/d*1.15,hero.z-dz/d*1.15,boxing?2.6:p.kind==='police'?6.2:3.2);p.yaw=Math.atan2(dx,dz)}
    if(boxing){p.x=cl(p.x,RING.x-4.4,RING.x+4.4);p.z=cl(p.z,RING.z-4.4,RING.z+4.4)}
    if(p.atk){p.atk.t+=dt/.42;if(!p.atk.done&&p.atk.t>.5){p.atk.done=true;if(d<1.75&&!hero.ride&&hero.y-groundAt(hero.x,hero.z)<1)hurt(boxing?5+Math.min(10,save.level*.2):p.kind==='police'?8:6)}if(p.atk.t>=1)p.atk=null}
    else if(d<reach+.35&&p.cool<=0){p.atk={t:0,done:false,kind:pick(['punchR','punchL','punchR','kick'])};p.cool=boxing?rand(.7,Math.max(.9,2-save.level*.03)):rand(.9,1.8)}
    if(!boxing&&p.kind!=='police'){p.t-=dt;if(p.t<=0)p.state=p.home?p.home.state:'walk'}return}
  if(p.state==='flee'){p.t-=dt;move(p.x-dx/d*4,p.z-dz/d*4,5);if(p.t<=0){p.state=p.home?p.home.state:'walk'}return}
  if(['dance','wave','cheer','talk','idle','sit','phone'].includes(p.state)&&p.kind!=='static'&&p.kind!=='clerk'){p.t-=dt;if(p.state!=='sit'&&p.state!=='idle'&&d<12)p.yaw+=angle(Math.atan2(dx,dz)-p.yaw)*Math.min(1,dt*4);if(p.t<=0){p.state=p.kind==='walk'?'walk':p.was||'walk'}return}
  if(p.home){if(Math.hypot(p.x-p.home.x,p.z-p.home.z)>.3){p.state='walk';p.stuck=(p.stuck||0)+dt;move(p.home.x,p.home.z,2);if(p.stuck>5||Math.hypot(p.x-p.home.x,p.z-p.home.z)<.35){p.x=p.home.x;p.z=p.home.z;p.state=p.home.state;p.yaw=p.home.yaw;p.stuck=0}}else{if(p.state==='walk')p.state=p.home.state;p.t-=dt;if(p.state==='talk'&&p.t<=0&&p.kind==='static')p.t=3;
      if(p.kind==='clerk'||p.state==='idle')p.yaw+=angle((d<7?Math.atan2(dx,dz):p.home.yaw)-p.yaw)*Math.min(1,dt*4);else p.yaw=p.home.yaw}return}
  if(p.kind==='police'){if(wanted){p.state='fight';p.gone=0}else{p.gone=(p.gone||0)+dt;move(p.x-dx/d*3,p.z-dz/d*3,1.6)}return}
  if(p.kind==='friend'){if(d>2.6)move(hero.x-dx/d*2,hero.z-dz/d*2,d>7?7:3.4);else p.yaw=Math.atan2(dx,dz);if(d>60){p.x=hero.x+2;p.z=hero.z+2}return}
  // walking along the pavement
  let[tx,tz]=walkPath(p.bx,p.bz,p.s);const off=Math.hypot(tx-p.x,tz-p.z);if(off<.8){p.s+=p.dir*1.1;[tx,tz]=walkPath(p.bx,p.bz,p.s)}move(tx,tz,off>4?3:p.speed);
  if(off>9){p.stuck=(p.stuck||0)+dt;if(p.stuck>6){p.x=tx;p.z=tz;p.stuck=0}}
  if(rec&&d<9&&Math.random()<dt*.25){p.state='wave';p.t=2.2;p.anim=0;rec.subs+=25}else if(Math.random()<dt*.012){p.state=pick(['idle','phone','talk']);p.t=rand(2,6);p.anim=0}}
function update(dt){const slow=mods.slow;dt*=slow;checkSecrets(dt);clock+=dt;looked+=dt/slow;cool-=dt;hero.aim-=dt;hero.hurt-=dt;hero.energy-=dt;hero.comboT-=dt;if(hero.comboT<0)hero.combo=0;const k=input.keys;
  save.hour=(save.hour+dt*mods.timeRate/60)%24;
  let ix=((k.d||k.ArrowRight)?1:0)-((k.a||k.ArrowLeft)?1:0)||input.x,iy=((k.s||k.ArrowDown)?1:0)-((k.w||k.ArrowUp)?1:0)||input.y;
  if(mods.drunk){ix=cl(ix+Math.sin(clock*2.1)*.55,-1,1)}
  if(hero.down>0){hero.down-=dt;hero.vy-=20*dt;const g=groundAt(hero.x,hero.z);hero.y=Math.max(g,hero.y+hero.vy*dt);if(hero.down<=0){hero.down=0;if(hero.hp<=0)wake();hero.fall=false}}
  else if(hero.ride)updateDriving(hero.ride,dt,ix,iy);else updateFoot(dt,ix,iy);
  if(hero.atk){hero.atk.t+=dt/hero.atk.dur;if(!hero.atk.done&&hero.atk.t>.48){hero.atk.done=true;strike()}if(hero.atk.t>=1)hero.atk=null}
  if(hero.down<=0&&hero.hp<100&&hero.hurt<-4)hero.hp=Math.min(100,hero.hp+dt*4);
  // other vehicles coast and settle
  for(const w of vehicles)if(w!==hero.ride){const g=groundAt(w.x,w.z);if(w.y>g+.02||w.air){w.vy-=20*dt;w.y+=w.vy*dt;if(w.y<=g){w.y=g;w.air=false;w.vy=0;w.pitch=0}}else w.y=g;w.lean*=1-dt*5;w.wheelie=0}
  // traffic: stops for anything ahead, turns at junctions, and keeps appearing around the player
  for(const t of traffic){const far=Math.hypot(t.x-hero.x,t.z-hero.z);if(far>125){placeTraffic(t,60,115);continue}
    const fx=Math.sin(t.yaw),fz=Math.cos(t.yaw),L2=t.def.len*.5;const ahead=(o,len,wide=2.3)=>{const dx=o.x-t.x,dz=o.z-t.z,f=dx*fx+dz*fz;return f>0&&f<len+L2&&Math.abs(dx*fz-dz*fx)<wide};
    t.wait-=dt;t.horn-=dt;let player=ahead(hero,7+t.v*.4);let stop=t.wait>0||player||mods.traffic==='freeze';
    if(!stop)for(const o of traffic)if(o!==t&&ahead(o,6+o.def.len*.5,t.def.two?1.5:2.3)&&Math.cos(o.yaw-t.yaw)>-.5){stop=true;break}
    if(!stop)for(const o of vehicles)if(o!==hero.ride&&ahead(o,5,1.9)){stop=true;break}
    if(!stop)for(const p of walkers)if(Math.abs(p.x-t.x)<9&&Math.abs(p.z-t.z)<9&&ahead(p,4,1.4)){stop=true;break}
    t.stuck=stop?t.stuck+dt:0;if(player&&t.stuck>1.2&&t.horn<=0&&far<30){t.horn=rand(3,7);tone(t.def.two?600:370,.35,0,'square',.07)}if(t.stuck>6&&!player)stop=false;if(t.stuck>14){placeTraffic(t,60,115);continue}
    const topv=t.top*mods.trafficSpeed;t.v=stop?Math.max(0,t.v-34*dt):Math.min(topv,t.v+7*dt*mods.trafficSpeed);const before=t.s;t.s+=t.v*t.dir*dt;t.spin+=t.v*dt/t.def.r;
    for(const r of ROADS)if((before-r)*(t.s-r)<=0&&before!==t.s&&t.turned!==r){if(Math.random()<.34){const ns=t.road;t.axis^=1;t.road=r;t.s=ns;t.turned=ns;t.dir=ns>=144?-1:ns<=-144?1:Math.random()<.5?1:-1}else t.turned=r;break}
    if(t.s>144){t.s=144;t.dir=-1;t.turned=null}if(t.s<-144){t.s=-144;t.dir=1;t.turned=null}place(t,false,dt)}
  // people
  for(const p of walkers){const d=Math.hypot(p.x-hero.x,p.z-hero.z);if(d>95&&mods.npc!=='follow'){placeWalker(p,48,85);continue}
    if(hero.ride&&d<3.6&&Math.abs(hero.ride.v)>3&&p.state!=='down'){const ax=(p.x-hero.x)/(d||1),az=(p.z-hero.z)/(d||1);p.x+=ax*(4-d);p.z+=az*(4-d);p.state='flee';p.t=1.4;push(p,.35);tone(520,.12,0,'sine',.06)}updateNpc(p,dt)}
  for(const p of statics)if(Math.hypot(p.x-hero.x,p.z-hero.z)<90||p===boxer)updateNpc(p,dt);for(const p of police)updateNpc(p,dt);for(const p of friends)updateNpc(p,dt);for(const p of gang)updateNpc(p,dt);gangStep(dt);
  for(const p of walkers.concat(statics))if(!hero.ride&&p.state!=='down'&&p.state!=='sit'&&p.kind!=='clerk'&&Math.hypot(p.x-hero.x,p.z-hero.z)<.75){bump(p,hero.x,hero.z,.75)}
  // police
  if(wanted>0){wantedT-=dt;const chasing=police.some(p=>Math.hypot(p.x-hero.x,p.z-hero.z)<28&&p.state!=='down');if(chasing&&!hero.ride)wantedT=Math.max(wantedT,8);if(wantedT<=0){wanted=Math.max(0,wanted-1);wantedT=8;if(!wanted)toast('✅ Police lost you')}
    const want=Math.floor(wanted);while(police.filter(p=>!p.gone).length<want){const p=newNpc('police',0,0,POLICE);const a=camYaw+Math.PI+rand(-1,1);p.x=hero.x+Math.sin(a)*24;p.z=hero.z+Math.cos(a)*24;push(p,.5);p.state='fight';p.hp=80;police.push(p);tone(700,.25,0,'sine',.08);tone(520,.25,.25,'sine',.08)}}
  police=police.filter(p=>!(p.gone>6)&&Math.hypot(p.x-hero.x,p.z-hero.z)<110);if(!wanted)police.forEach(p=>{if(p.state==='fight')p.state='walk'});
  if(match){match.t+=dt;if(Math.hypot(hero.x-RING.x,hero.z-RING.z)>11){match=null;boxer.state='guard';toast('You left the ring')}}
  // coins and targets
  for(const c of coins){if(c.t>0){c.t-=dt;continue}const d=Math.hypot(c.x-hero.x,c.z-hero.z);if(mods.magnet&&d<18){c.x+=(hero.x-c.x)*Math.min(1,dt*5);c.z+=(hero.z-c.z)*Math.min(1,dt*5)}if(d<(hero.ride?2.4:1.3)){c.t=45;save.coins+=10;persist();tone(1050,.12);tone(1400,.16,.07);burst(c.x,groundAt(c.x,c.z)+1,c.z,[1,.85,.2],8,2.5)}}
  targets.forEach((t,i)=>{t.down-=dt;if(t.move)t.x=P.range.x-15+i*6+Math.sin(clock*1.3+i)*2.4});
  for(const s of shots){s.t-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;for(const t of targets)if(s.t>0&&t.down<=0&&Math.hypot(s.x-t.x,s.z-t.z)<1.15&&s.y<3.1){s.t=0;t.down=2.2;tone(900,.1);tone(1300,.15,.06);burst(s.x,s.y,s.z,[1,.4,.3],10,4);
      if(mission.type==='range'){mission.hits++;toast(`🎯 ${mission.hits} / ${mission.need}`);if(mission.hits>=mission.need)finish()}else toast('🎯 Hit!')}if(s.z<P.range.z-21)s.t=0}
  shots=shots.filter(s=>s.t>0);updateShells(dt);
  for(const s of sparks){s.t-=dt;s.vy-=(s.float?1:12)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt}sparks=sparks.filter(s=>s.t>0).slice(-260);
  if(mods.party&&Math.random()<dt*2.2){const c=pick([[1,.2,.5],[.3,.8,1],[1,.85,.2],[.5,1,.4],[.8,.4,1]]);burst(hero.x+rand(-18,18),rand(9,17),hero.z+rand(-18,18),c,34,8);noise(900,.3,.08)}
  // mission progress
  const m=mission,g=goal();
  if(busy){if(Math.hypot(hero.x-busy.x,hero.z-busy.z)>2.5||hero.ride||hero.down>0)cancel();else{busy.t+=dt;if(busy.t>=busy.dur){busy=null;finish()}}}
  if(rec){rec.t+=dt;rec.subs+=dt*(18+Math.min(save.level,50)*3)*(roomAt(hero.x,hero.z)?1.2:1)*(hero.emote==='dance'?2:1)*(hero.speed>.5?1.3:1);if(hero.ride||hero.down>0)stopVlog();else if(rec.t>90)stopVlog()}
  if((busy&&busy.rec)||(rec&&hero.speed<.3&&looked>1.5)){camYaw+=angle(hero.yaw+Math.PI-camYaw)*Math.min(1,dt*3);camPit+=(.08-camPit)*Math.min(1,dt*3)}
  if(m.type==='ride'){if(hero.ride&&m.left===null)m.left=m.limit;if(m.left!==null){m.left-=dt;if(m.left<=0)fail("Time's up")}if(mission===m&&hero.ride&&g&&dist(g)<7){m.i++;play([700,950]);if(m.i>=m.points.length)finish();else toast(`✅ ${m.i} / ${m.points.length}`)}}
  if(gps&&dist(gps)<6){toast('📍 You have arrived');gps=null}
  const wet=mods.weather==='rain'||mods.weather==='storm';rainAmount+=((wet?1:0)-rainAmount)*Math.min(1,dt*.8);
  if(mods.weather==='storm'&&Math.random()<dt*.12){flash=1;setTimeout(()=>noise(90,1.8,.5,'lowpass'),500)}flash=Math.max(0,flash-dt*3);
  tickCall(dt)}
function ticks(dt){tickMusic(dt);if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0}if(bigT>0){bigT-=dt;if(bigT<=0)$('stunt').style.opacity=0}if(sayT>0){sayT-=dt;if(sayT<=0)$('say').style.display='none'}
  const h=+$('hurt').style.opacity;if(h>0)$('hurt').style.opacity=Math.max(0,h-dt*2.4);
  if(engine){const on=sound&&hero.ride&&hero.ride.kind!=='cycle'&&!paused();engine.g.gain.value+=((on?.04+Math.min(.045,hero.speed*.0015):0)-engine.g.gain.value)*.2;if(on){const k=hero.ride.kind,q=SND[k]||(hero.ride.def.two?SND.bike:SND.def);if(engine.o.type!==q.t)engine.o.type=q.t;engine.f.frequency.value=q.c;engine.o.frequency.value=q.b+(hero.speed%14)*q.m+hero.speed*q.s}
    rainGain.gain.value=sound&&!paused()?rainAmount*(roomAt(hero.x,hero.z)?.025:.07):0}}
// ---------- sky and light ----------
let flash=0;
const SKY={day:{top:[.05,.2,.62],hor:[.5,.66,.82],mid:[.25,.45,.75],sunCol:[1.5,1.2,.85],light:[1.5,1.34,1.1],up:[.36,.45,.62],down:[.22,.18,.15]},
  dusk:{top:[.09,.09,.32],hor:[.86,.36,.18],mid:[.45,.28,.42],sunCol:[1.9,.75,.28],light:[1.35,.72,.38],up:[.3,.25,.4],down:[.17,.11,.1]},
  night:{top:[.004,.008,.03],hor:[.028,.038,.095],mid:[.03,.05,.12],sunCol:[.14,.17,.26],light:[.2,.26,.46],up:[.17,.2,.34],down:[.1,.085,.1]}};
function environment(eye,room){const h=save.hour,a=(h-6)/12*Math.PI,e=Math.sin(a),mix=(A,B,k)=>{const o={};for(const f in A)o[f]=A[f].map((v,i)=>lerp(v,B[f][i],k));return o},smooth=v=>{v=cl(v,0,1);return v*v*(3-2*v)};
  const c=e>0?mix(SKY.dusk,SKY.day,smooth(e/.4)):mix(SKY.night,SKY.dusk,smooth((e+.22)/.22)),night=cl((.14-e)/.3,0,1);
  let sun=e>-.04?[Math.cos(a)*.75,Math.max(.14,e),.42]:[-.35,.75,.45];const l=Math.hypot(...sun);sun=sun.map(v=>v/l);
  let far=cfg.low?170:260,cloud=.38;const w=mods.weather,grey=(col,k,mul)=>{const g=(col[0]+col[1]+col[2])/3;return col.map(v=>lerp(v,g,k)*mul)};
  if(w==='cloudy'){cloud=.72;c.light=grey(c.light,.5,.7);c.hor=grey(c.hor,.5,.9);c.top=grey(c.top,.5,.9)}
  if(w==='rain'||w==='storm'){const s=w==='storm';cloud=.92;c.light=grey(c.light,.8,s?.32:.5);c.hor=grey(c.hor,.8,s?.45:.65);c.top=grey(c.top,.75,s?.5:.75);c.mid=grey(c.mid,.8,.7);c.sunCol=grey(c.sunCol,.8,.3);far=cfg.low?130:180}
  if(w==='fog'){cloud=.6;c.hor=grey(c.hor,.8,1);far=75;c.light=grey(c.light,.5,.75)}
  if(w==='snow'){cloud=.8;c.hor=grey(c.hor,.85,1.15);c.light=grey(c.light,.7,.85);c.up=grey(c.up,.6,1.35);far=170}
  if(flash>0){c.light=c.light.map(v=>v+flash*1.4);c.hor=c.hor.map(v=>v+flash*.5)}
  if(room){c.up=c.up.map((v,i)=>Math.max(v,[.62,.58,.52][i]));c.down=c.down.map((v,i)=>Math.max(v,[.34,.3,.26][i]))}
  return Object.assign(c,{sun,night:room?night*.4:night,cloud,far,eye,time:clock,wet:rainAmount})}
// ---------- draw ----------
let VP,eye=[0,5,-40],camD=7;const bones=new Float32Array(224);
// move smoothly from one pose to the next
function blend(cur,t,k){for(const f in t){if(f==='flip'){cur.flip=t.flip;continue}if(Array.isArray(t[f])){cur[f]=[lerp(cur[f][0],t[f][0],k),lerp(cur[f][1],t[f][1],k)]}else cur[f]=lerp(cur[f],t[f],k)}return cur}
function heroTarget(){if(hero.down>0)return MD.pose('down',hero.fall?1:3.2-hero.down);
  if(hero.atk)return MD.pose(hero.atk.kind,hero.atk.t);if(hero.hurt>0)return MD.pose('hit',1-hero.hurt/.32);
  if(hero.flipT>=0&&hero.flipT<1&&hero.air)return MD.pose('flip',hero.flipT);if(hero.air)return MD.pose('jump',Math.min(1,.2+Math.abs(hero.vy)*.1));
  if(call)return MD.pose('call',clock);if(hero.aim>0)return MD.pose('aim',clock);if(rec||(busy&&busy.rec)){const p=MD.pose('selfie',clock);if(hero.speed>.3){const w=MD.pose(hero.speed>4.5?'run':'walk',clock,hero.ph);w.ra=p.ra;w.re=p.re;return w}return p}
  if(busy)return MD.pose('talk',clock);
  if(hero.speed>.3)return MD.pose(hero.speed>4.5?'run':'walk',clock,hero.ph);if(match||everyone().some(p=>p.state==='fight'&&dist(p)<4))return MD.pose('guard',clock);
  if(hero.emote)return MD.pose(hero.emote,clock);return MD.pose('idle',clock)}
function npcTarget(p){if(p.state==='down')return MD.pose('down',p.anim);if(p.state==='hit')return MD.pose('hit',p.anim/.32);if(p.atk)return MD.pose(p.atk.kind,p.atk.t);
  if(p.moving)return MD.pose(p.moving>4?'run':'walk',clock,p.ph);const s=p.state;if(s==='fight'||s==='guard')return MD.pose('guard',clock+p.ph);if(s==='cheer')return MD.pose(p.anim%1.2<.6?'wave':'dance',clock+p.ph);
  if(s==='phone')return MD.pose('call',clock);if(s==='punchbag'){const k=(clock*1.7)%2;return MD.pose(k<1?'punchR':'punchL',k%1)}return MD.pose(['idle','talk','wave','dance','sit'].includes(s)?s:'idle',clock+p.ph)}
const viewNow=()=>mods.view==='first'?3:mods.view==='top'?4:mods.view==='far'?2:cfg.view;
function render(dt){const v=hero.ride,view=viewNow(),sc=v?mods.vehScale:mods.heroScale,room=roomAt(hero.x,hero.z);
  const tx=hero.x,ty=hero.y+(v?1.55:1.45)*Math.max(.35,sc),tz=hero.z;
  let want=(v?5.2+v.def.len*.75+Math.abs(v.v)*.06:5.4)*Math.max(.6,sc),pit=camPit;
  if(view===1)want*=.62;if(view===2)want*=1.8;if(view===4){want=34;pit=1.2}if(room)want=Math.min(want,4.6);
  const cp=Math.cos(pit),dx=-Math.sin(camYaw)*cp,dy=Math.sin(pit),dz=-Math.cos(camYaw)*cp;let look;
  if(view===3){const fy=hero.y+(v?1.5:1.68)*sc,fx=hero.x-dx*.25,fz=hero.z-dz*.25;eye=[fx,fy,fz];look=[fx-dx*5,fy-dy*5,fz-dz*5]}
  else{let free=want;if(!room&&view!==4)for(let d=.8;d<=want;d+=.4)if(solidAt(tx+dx*d,ty+dy*d,tz+dz*d)){free=Math.max(1.4,d-.5);break}
    camD=free<camD?free:camD+(free-camD)*Math.min(1,dt*4);eye=[tx+dx*camD,Math.max(groundAt(tx+dx*camD,tz+dz*camD)+.35,ty+dy*camD),tz+dz*camD];
    // indoors: stay inside the side and back walls; the glass front may be looked through
    if(room){if(eye[2]<=room.z1+.2)eye[0]=cl(eye[0],room.x0+.5,room.x1-.5);else eye[0]=cl(eye[0],room.x0-1.5,room.x1+1.5);eye[2]=Math.max(eye[2],room.z0+.5);if(eye[0]<room.x0+.5||eye[0]>room.x1-.5)eye[2]=Math.max(eye[2],room.z1+.4);const close=Math.hypot(eye[0]-tx,eye[2]-tz);eye[1]=Math.min(3.5,Math.max(eye[1],ty+(close<2.4?1.3:.35)))}
    look=[tx,ty+(room?-.1:.2),tz];
    // selfie framing while filming
    if((rec||(busy&&busy.rec))&&view!==4&&!room){look=[tx,ty-.1,tz]}}
  const asp=cv.width/cv.height,fov=asp>1.6?.98:1.1;
  const env=environment(eye,room),proj=M.persp(fov,asp,.18,620),vm=M.look(eye,look);VP=M.mul(proj,vm);const rot=new Float32Array(vm);rot[12]=rot[13]=rot[14]=0;env.skyVP=M.mul(proj,rot);
  const fl=Math.hypot(look[0]-eye[0],look[2]-eye[2])||1,fx=(look[0]-eye[0])/fl,fz=(look[2]-eye[2])/fl,t=Math.tan(fov/2),high=view===4;
  const seen=(x,z,r)=>{const ax=x-eye[0],az=z-eye[2],f=ax*fx+az*fz;return high?Math.hypot(ax,az)<90+r:f>-r&&f<env.far+r&&Math.abs(ax*fz-az*fx)<Math.max(0,f)*t*asp*1.2+r*1.4};
  // pose everyone once, then draw for the shadow and for the screen
  const k=Math.min(1,dt*16);blend(hero.pose,heroTarget(),hero.atk||hero.flipT>=0?1:k);
  const folk=[];const addFolk=(p,paint,style,pose)=>{const d=Math.hypot(p.x-eye[0],p.z-eye[2]);if(d>(cfg.low?65:105)||!seen(p.x,p.z,2.5))return;folk.push({p,paint,style,pose:pose||blend(p.pose,npcTarget(p),p.atk?1:k),d:Math.hypot(p.x-hero.x,p.z-hero.z)})};
  for(const p of walkers.concat(statics,police,friends,gang))addFolk(p,mods.clones&&p.kind==='walk'?heroPaint:p.paint,mods.clones&&p.kind==='walk'?save.outfit.style:p.look.style);
  const m=mission;if(m.type==='gift')m.points.forEach((q,i)=>{q.yaw=Math.atan2(hero.x-q.x,hero.z-q.z);q.y=0;addFolk(q,q.paint,q.look.style,MD.pose(i<m.i?'dance':i===m.i?'wave':'idle',clock+i))});
  const paintHero=mods.rainbow?MD.paintOf([.5+.5*Math.sin(clock*3),.5+.5*Math.sin(clock*3+2),.5+.5*Math.sin(clock*3+4)],MD.botTones[save.outfit.bot%8],MD.skinTones[save.outfit.skin%6],MD.hairTones[save.outfit.hair%6]):heroPaint;
  const drawRider=(def,body,paint,style,pose,head=1)=>{const seat=def.two?def.seat:[0,.14];MD.rig(bones,0,seat[0],seat[1],0,pose,1,body,head);R.draw(humans[style],bones,paint,undefined,mods.tint)};
  const vb=new Float32Array(224);
  function scene(shadow){const reach=44;
    for(const c of chunks){const d=Math.hypot(c.x-hero.x,c.z-hero.z);if(shadow?d<reach+c.r:seen(c.x,c.z,c.r)||Math.hypot(c.x-eye[0],c.z-eye[2])<c.r+20)R.draw(c.o,null,null,undefined,mods.tint)}
    for(const r of city.rooms){if(shadow&&(room===r||Math.hypot(r.x-hero.x,r.z-hero.z)>reach+20))continue;if(!shadow&&((high&&room===r)||!seen(r.x,r.z,22)))continue;R.draw(r.lidO,null,null,undefined,mods.tint);if(shadow||!(room===r&&eye[2]>r.z1-.1))R.draw(r.faceO,null,null,undefined,mods.tint)}
    const near=(x,z,r=4)=>shadow?Math.hypot(x-hero.x,z-hero.z)<reach:seen(x,z,r)&&Math.hypot(x-eye[0],z-eye[2])<(cfg.low?120:200);
    for(const c of traffic)if(near(c.x,c.z,6)){MD.wheelRig(vb,c.def,c.x,groundAt(c.x,c.z)-.01,c.z,c.yaw,0,c.lean,c.spin,c.steer,mods.vehScale);R.draw(c.def.o,vb,c.paint,undefined,mods.tint);
      if(c.rider&&Math.hypot(c.x-eye[0],c.z-eye[2])<70){const body=vb.slice(0,16);if(c.def.two)drawRider(c.def,body,c.riderPaint,c.rider.style,MD.pose('bike',clock));else drawRider(c.def,body,c.riderPaint,c.rider.style,MD.pose('sit',clock))}}
    for(const w of vehicles)if(near(w.x,w.z,6)){const lift=w.def.two?w.wheelie*.42:0;MD.wheelRig(vb,w.def,w.x,w.y-.01+lift*mods.vehScale,w.z,w.yaw,w.pitch,w.lean,w.spin,w.steer,mods.vehScale);
      const body=vb.slice(0,16);R.draw(w.def.o,vb,mods.rainbow&&w===hero.ride?paintHero:w.paint,undefined,mods.tint);
      if(w===hero.ride&&view!==3&&(w.def.two||w.kind==='rickshaw'))drawRider(w.def,body,paintHero,save.outfit.style,MD.pose(w.def.two?'bike':'sit',clock),mods.headScale)}
    for(const r of city.rooms)if(r.cars)for(const c of r.cars)if(near(c.x,c.z,5)){const d=vdefs[c.kind];c.p=c.p||MD.paintOf(rgb(c.col),[0,0,0],[0,0,0],[0,0,0]);MD.wheelRig(vb,d,c.x,.31,c.z,clock*.3,0,0,0,0);R.draw(d.o,vb,c.p,undefined,mods.tint)}
    for(const f of folk){if(shadow&&f.d>reach*.75)continue;const p=f.p,gy=p.state==='sit'&&!p.moving?-.1:0,s=p.kind==='boxer'?1.06:mods.npcScale;MD.rig(bones,p.x,groundAt(p.x,p.z)+gy,p.z,p.yaw,f.pose,s,null,mods.npcHead);R.draw(humans[f.style],bones,f.paint,undefined,mods.tint);
      if(p.state==='phone'){R.draw(items.phone,bones.subarray(176,192))}}
    if(!v&&(view!==3||shadow)){MD.rig(bones,hero.x,hero.y,hero.z,hero.yaw,hero.pose,mods.heroScale,null,mods.headScale);R.draw(humans[save.outfit.style],bones,paintHero,undefined,mods.tint);
      if(rec||(busy&&busy.rec)||call)R.draw(items.phone,bones.subarray(176,192));else if(hero.aim>0)R.draw(items.gun,bones.subarray(176,192))}
    for(const c of coins)if(c.t<=0&&near(c.x,c.z,1))R.draw(coinMesh,M.trs(c.x,groundAt(c.x,c.z)+.9,c.z,clock*3));
    for(const q of targets)if(near(q.x,q.z,2))R.draw(targetMesh,M.trs(q.x,.1,q.z,0,q.down>0?-Math.min(1.45,(2.2-q.down)*9):0));
    if(m.type==='gift'){const q=goal();if(near(q.x,q.z,2))R.draw(giftMesh,M.trs(q.x,2.5+Math.sin(clock*3)*.15,q.z,clock*2))}}
  const shadows=!cfg.low&&mods.shadows;env.shadows=shadows;R.tris=0;
  if(shadows){R.shadowBegin([hero.x,0,hero.z],env.sun,38,1536);scene(true)}
  R.begin(VP,env);scene(false);
  if(!shadows){const blob=(x,y,z,rx,rz,yaw=0)=>{const b=M.trs(x,y+.04,z,yaw);for(let i=0;i<4;i++){b[i]*=rx;b[8+i]*=rz}R.draw(blobMesh,b,null,.28)};for(const f of folk)blob(f.p.x,groundAt(f.p.x,f.p.z),f.p.z,.42,.42);if(!v)blob(hero.x,groundAt(hero.x,hero.z),hero.z,.45,.45);for(const c of traffic)if(seen(c.x,c.z,4))blob(c.x,.04,c.z,c.def.w*1.1,c.def.len*.55,c.yaw);for(const w of vehicles)if(seen(w.x,w.z,4))blob(w.x,groundAt(w.x,w.z),w.z,w.def.w*1.1,w.def.len*.55,w.yaw)}
  if(env.night>.25&&!room)for(const l of city.lamps)if(Math.abs(l.x-hero.x)<55&&Math.abs(l.z-hero.z)<55&&seen(l.x,l.z,4))R.draw(poolMesh,M.trs(l.x,groundAt(l.x,l.z)+.03,l.z),null,.16*env.night);
  for(const s of shots)R.draw(shotMesh,M.trs(s.x,s.y,s.z));for(const s of shells)R.draw(shotMesh,M.trs(s.x,s.y,s.z,0,0,0,2.2));for(const s of eshots)R.draw(shotMesh,M.trs(s.x,s.y,s.z));
  for(const s of sparks)R.draw(spark,M.trs(s.x,s.y,s.z,0,0,0,s.s*Math.min(1,s.t*2.5)),null,undefined,s.c);
  if(m.type==='ride')m.points.forEach((p,i)=>{if(i>=m.i&&i<m.i+2)R.draw(ring,M.trs(p.x,.25,p.z,clock),null,i===m.i?.85:.35)});
  const g=goal();if(g&&dist(g)>5&&m.type!=='ride'&&!(m.type==='range'&&inRange())&&!match)R.draw(pillar,M.trs(g.x,0,g.z,clock),null,.18+Math.sin(clock*4)*.05);
  if(gps)R.draw(gpsPillar,M.trs(gps.x,0,gps.z,clock),null,.22);
  if(rainAmount>.05&&!room){const snow=mods.weather==='snow',fall=(clock*17)%8;R.draw(rainMesh,M.trs(eye[0],eye[1]-12-fall,eye[2]),null,.45*rainAmount);R.draw(rainMesh,M.trs(eye[0],eye[1]-12-((clock*14+3)%8),eye[2],1.7),null,.3*rainAmount)}
  if(mods.weather==='snow'&&!room){for(let i=0;i<110;i++){const a=i*2.39996,r=1.5+(i*7%160)/10,y=eye[1]+5-((clock*1.6+i*.37)%9);R.draw(spark,M.trs(eye[0]+Math.cos(a)*r+Math.sin(clock+i)*.4,y,eye[2]+Math.sin(a)*r,0,0,0,.18))}}
  if(wantShot){const f=wantShot;wantShot=null;f(cv)}}
let wantShot=null;
// ---------- on-screen text ----------
const labels={};for(const k in ICON){if(!P[k])continue;const d=document.createElement('div');d.className='lb';d.textContent=ICON[k]+' '+P[k].name;$('labels').appendChild(d);labels[k]=d}
const goalLabel=document.createElement('div');goalLabel.className='lb goal';$('labels').appendChild(goalLabel);
function screenAt(x,y,z){const m=VP,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=.5)return null;return[((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*W,(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*H]}
let hudT=0;
const show=(id,v)=>{const el=$(id),d=v?'':'none';if(el.style.display!==d)el.style.display=d};
function hud(dt){const g=gps||goal(),m=mission,inside=roomAt(hero.x,hero.z);
  for(const k in labels){const p=P[k],d=dist(p),s=!inside&&d<80&&d>14&&!(goal()&&goal().name===p.name)&&screenAt(p.x,7.5,p.z),el=labels[k];el.style.display=s&&s[1]>96&&s[1]<H*.6?'':'none';if(s){el.style.left=s[0]+'px';el.style.top=s[1]+'px'}}
  const gs=g&&dist(g)>6&&screenAt(g.x,4.5,g.z);goalLabel.style.display=gs?'':'none';if(gs){goalLabel.textContent=`${g.name} · ${Math.round(dist(g))} m`;const gy=cl(gs[1],150,H-20);goalLabel.style.left=cl(gs[0],gy<200?210:60,W-60)+'px';goalLabel.style.top=gy+'px'}
  const ar=$('arrow');ar.style.display=g&&dist(g)>6?'':'none';if(g){ar.style.transform=`rotate(${-angle(Math.atan2(g.x-hero.x,g.z-hero.z)-camYaw)}rad)`;ar.style.color=gps?'#22e0ff':'#ffd23b'}
  $('bar').style.display=busy?'block':'none';$('rec').style.display=busy||rec?'block':'none';
  if(busy){$('bar').firstElementChild.style.width=busy.t/busy.dur*100+'%';$('rec').textContent=busy.rec?'● REC':'⬆️ Uploading…';$('rec').style.opacity=busy.rec&&clock%1>.6?.3:1}
  else if(rec){$('rec').textContent=`● REC ${Math.floor(rec.t)}s · 👀 ${fmt(rec.subs*3.7)}`;$('rec').style.opacity=1}
  hudT-=dt;if(hudT>0)return;hudT=.1;
  let extra=m.hint;if(m.type==='ride')extra=`Checkpoint ${Math.min(m.i+1,m.points.length)} / ${m.points.length} · ⏱️ ${Math.ceil(m.left===null?m.limit:m.left)} s${hero.ride?'':' · get on a bike or car'}`;
  if(m.type==='gang'&&m.spawned==true)extra=`Gangsters left: ${gang.filter(g=>g.hp>0).length}`;else if(m.type==='gift'||m.type==='photo')extra=`${m.i} / ${m.points.length} · ${m.hint}`;if(m.type==='range'&&inRange())extra=`Hits ${m.hits} / ${m.need}`;if(m.type==='grocery')extra=`Bought ${m.got} / ${m.need} · ${m.hint}`;if(m.type==='stunt')extra=`${m.got} / ${m.need} points · ${m.hint}`;
  const html=`<b>${m.title}</b><span>${extra}</span>`;if($('task').innerHTML!==html)$('task').innerHTML=html;
  $('level').textContent=m.type==='done'?save.level-1||1:m.n;$('subs').textContent=fmt(save.subs);$('coins').textContent=fmt(save.coins);
  $('hp').firstElementChild.style.width=Math.max(0,hero.hp)+'%';$('clock').textContent=`${String(save.hour|0).padStart(2,'0')}:${String((save.hour%1)*60|0).padStart(2,'0')}${mods.weather!=='clear'?' · '+mods.weather:''}${inside?' · '+inside.name:''}`;
  $('stars').textContent=wanted>=1?'★'.repeat(Math.floor(wanted)):'';
  show('foe',!!match);if(match){$('foe').querySelector('i').style.width=Math.max(0,boxer.hp/boxer.max*100)+'%'}
  const riding=!!hero.ride,edit=document.body.classList.contains('edit');
  const label=(id,icon,text)=>{const b=$(id);if(b.children[0].textContent!==icon)b.children[0].textContent=icon;if(b.children[1].textContent!==text)b.children[1].textContent=text};
  {const el=$('enter'),car=!hero.ride&&hero.down<=0&&!paused()&&!inside&&nearVehicle(),out=hero.ride&&Math.abs(hero.ride.v)<=9&&!hero.ride.air;
   if(car||out){const v=car||hero.ride,nm=MD.NAMES[v.kind]||'vehicle',icon=v.def.two?'🏍️':'🚗';el.innerHTML=touch?(car?`${icon} Tap <b>RIDE</b> to get in · ${nm}`:`Tap <b>RIDE</b> to get out`):(car?`${icon} Press <b>ENTER</b> to get in · ${nm}`:`Press <b>ENTER</b> to get out`);el.className='show'}else el.className=''}
  const a=action(),b=$('bAct');if(!edit){b.classList.toggle('off',!a);b.classList.toggle('show',!!a);if(a)label('bAct',a[0],a[1]);$('bHorn').classList.toggle('off',!riding)}
  const nv=!riding&&nearVehicle(),rb=$('bRide');rb.style.opacity=riding||nv?1:.45;label('bRide',riding?'🚶':nv&&!nv.def.two?'🚗':'🏍️',riding?'GET OFF':'RIDE');
  label('bJump',riding?'🛑':'⤴️',riding?'BRAKE':'JUMP');label('bPunch',riding?(hero.ride.def.fly||hero.ride.kind==='tank'?'💥':hero.ride.air?'🔄':'🤸'):'👊',riding?(hero.ride.def.fly||hero.ride.kind==='tank'?'FIRE':hero.ride.air?'FLIP':'WHEELIE'):'PUNCH');label('bKick',riding?'🔥':'🦵',riding?'NITRO':'KICK');label('bRun',riding?'⏫':'🏃',riding?'HOP':'RUN');
  $('bRun').style.visibility=riding&&!mods.carJump&&!edit?'hidden':'';$('bPunch').style.visibility=riding&&!hero.ride.def.two&&!hero.ride.def.fly&&hero.ride.kind!=='tank'&&!edit?'hidden':'';$('speed').textContent=riding?Math.round(Math.abs(hero.ride.v)*4)+' km/h':'';
  drawMini()}
let lastT=0,saveT=0,fpsT=0,fpsN=0,fpsSkip=2;
// if the first seconds of play are too slow, switch to smooth graphics once
function autoQuality(real){if(cfg.auto||cfg.low||real<=0||real>1)return;if(fpsSkip>0){fpsSkip-=real;return}fpsT+=real;fpsN++;if(fpsT>6){cfg.auto=true;if(fpsN/fpsT<24){cfg.low=true;layout();crowd();flow();toast('🖼️ Smooth graphics on for speed (change in Settings)',3.5)}saveCfg()}}
function loop(t){requestAnimationFrame(loop);const real=(t-lastT)/1000,dt=Math.min(.05,real||0);lastT=t;if(document.hidden)return;if(!paused()){autoQuality(real);dynRes(real)}if(!paused()){update(dt);saveT+=dt;if(saveT>5){saveT=0;persist()}}ticks(dt);render(dt);hud(dt)}
addEventListener('resize',layout);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});addEventListener('pagehide',persist);
// ---------- start ----------
function boot(){layout();document.body.classList.toggle('touch',touch);layout();populate();flow();startMission();
  set('cc_recent',['vlogger',...get('cc_recent',[]).filter(i=>i!=='vlogger')].slice(0,4));
  const begin=()=>{audio();if(touch)goFull();closePanel()};
  const intro=()=>panel(`<h2>🎬 City Vlogger 3D</h2><p>A living open city: walk, run, flip, fight, drive, shop, use your phone, film vlogs, do stunts and try 300+ cheat codes. Endless levels. Press G or 1-5 to change weapon (buy at Gun Dealer in your phone Calls). Find the 10 hidden secrets! Works offline after the first load.</p>${touch?'<p>📱 Hold your phone sideways.</p>':'<p>⌨️ WASD move · mouse drag look · J punch · K kick · Enter or E: get in/out · F action · Q phone · C cheats</p>'}`,
    [[save.level>1?`▶ Continue: Level ${save.level}`:'▶ Play',begin,true],...(save.level>1?[['🔁 New game',()=>{Object.assign(save,{level:1,subs:0,coins:100,turbo:false,str:0,cam:false,garage:[],stats:{},video:null,hour:9.5});persist();resetPlace();startMission();begin()}]]:[]),['⬇️ Install (play offline)',install],['🏠 All games',home]]);
  if(/[?&]install/.test(location.search))panel('<h2>⬇️ Install City Vlogger 3D</h2><p>It gets its own icon, opens sideways and works offline.</p>',[['⬇️ Install this game',install,true],['▶ Play now',intro]]);else intro();
  requestAnimationFrame(loop);
  if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})}
for(const[k,pl,dx,dz]of[['tank','police',16,12],['heli','ground',0,-14]]){const s=freeSpot(P[pl].x+dx,P[pl].z+dz);if(s){const v=newVehicle(k,s[0],s[1],0);vehicles.push(v)}}
if(location.hash==='#test')window.__t={get shells(){return shells},fireShell,vehicles,gang,get eshots(){return eshots},P,get mission(){return mission},go:n=>{save.level=n;startMission()},hero,spawnVehicle,nearVehicle,SECRETS,GUNS,save,fire,nextGun,pickGun,solidAt};
