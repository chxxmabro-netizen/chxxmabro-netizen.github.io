// city3d.js: the open city of City Vlogger 3D: roads, buildings, shops you can walk into, beach and ramps.
const CITY=(()=>{
'use strict';
const{M,Mesh,L}=E3;
const ROADS=[-144,-72,0,72,144],BLOCKS=[-108,-36,36,108],LIMIT=200,CH=48;
function build(seed=11){
  let a=seed;const rnd=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const pick=l=>l[rnd()*l.length|0];
  const chunks=new Map(),boxes=[],circles=[],map=[],places={},rooms=[],ramps=[],clerks=[],lamps=[];
  const at=(x,z)=>{const k=Math.floor(x/CH)+','+Math.floor(z/CH);let c=chunks.get(k);if(!c){c={m:new Mesh(),x:(Math.floor(x/CH)+.5)*CH,z:(Math.floor(z/CH)+.5)*CH};chunks.set(k,c)}return c.m.set({})};
  const solid=(x,z,w,d,h)=>boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h});
  const rect=(x,z,w,d,col)=>map.push([x,z,w,d,col]);
  const tex=(m,layer,gloss=0)=>m.set({layer,gloss});
  // a textured ground patch, cut into pieces so far parts can be skipped
  function ground(x,z,w,d,y,layer,c,step=24){for(let i=0;i<w-.01;i+=step)for(let k=0;k<d-.01;k+=step){const ww=Math.min(step,w-i),dd=Math.min(step,d-k),px=x-w/2+i+ww/2,pz=z-d/2+k+dd/2;tex(at(px,pz),layer).flat(px,y,pz,ww,dd,c)}}
  // sign board with painted lettering; yaw 0 faces +z
  function sign(m,id,x,y,z,w,yaw=0){const h=w/4,c=Math.cos(yaw),s=Math.sin(yaw),u=(id%2)*.5,v=(id>>1)/8,P=(i,j)=>[x+c*i*w/2,y+j*h,z-s*i*w/2];
    m.set({layer:L.signs,glow:.32});m.quad(P(-1,0),P(1,0),P(1,1),P(-1,1),'#ffffff',[s,0,c],[[u+.004,v+.123],[u+.496,v+.123],[u+.496,v+.002],[u+.004,v+.002]]);m.set({});m.box(x-s*.1,y-.08,z-c*.1,w+.16,h+.16,.14,'#15161c',yaw)}
  const walls=['#f1ead9','#d9b99b','#c9d4dd','#e7c27d','#b7cdb4','#e0a896','#f4f0ea','#a9bacb','#cfc3b0'];
  function roofStuff(x,z,w,d,h){const m=at(x,z);tex(m,L.roof).flat(x,h+.02,z,w,d,'#c9c6c0');
    tex(m,L.plaster);for(const s of[-1,1]){m.box(x,h,z+s*(d/2-.12),w,.8,.25,'#d6d2ca');m.box(x+s*(w/2-.12),h,z,.25,.8,d-.5,'#d6d2ca')}
    if(rnd()<.7){const tx=x+w*.24,tz=z-d*.2;m.set({});for(const i of[-.7,.7])for(const k of[-.7,.7])m.box(tx+i,h,tz+k,.12,1.1,.12,'#4a4d55');m.set({gloss:.35});m.cyl(tx,h+1.1,tz,1.05,1.05,1.7,pick(['#2c6fbb','#17181d','#d8d8dc']),14);m.cyl(tx,h+2.8,tz,1.05,.2,.3,'#33363d',14)}
    for(let i=0;i<3;i++)if(rnd()<.55){const ax=x-w*.3+i*w*.28,az=z+d*.22;tex(m,L.metal,.3).box(ax,h,az,1.3,.8,.9,'#d3d6da');m.set({}).cyl(ax,h+.8,az,.34,.34,.06,'#22242a',10)}
    if(rnd()<.35){m.set({});m.cyl(x-w*.3,h,z-d*.3,.06,.04,4.5,'#7a7f89',6);for(let i=0;i<3;i++)m.box(x-w*.3,h+2.4+i*.8,z-d*.3,1.3-i*.3,.05,.05,'#7a7f89')}}
  function building(x,z,w,d,floors,o={}){w=Math.max(6,Math.round(w/3)*3);d=Math.max(6,Math.round(d/3)*3);const h=floors*3.2,base=o.shops?3.4:0,m=at(x,z),style=o.style||pick([L.flats,L.flats,L.brick,L.tower]),col=o.col||(style===L.flats?pick(walls):style===L.brick?pick(['#ffffff','#e9c9b5','#d8d8d8']):pick(['#ffffff','#cfe0ee','#e8d8c0']));
    if(base){tex(m,L.shopfront).box(x,0,z,w,base,d,'#ffffff',0,'t');tex(m,L.plaster);m.box(x,base,z,w+.7,.28,d+.7,'#8c857a');
      for(const[side,yaw,len]of[[1,0,w],[-1,Math.PI,w]]){const n=Math.floor(len/6);for(let i=0;i<n;i++){const sx=x-len/2+len/n*(i+.5);sign(m,9+(rnd()*6|0),sx,2.72,z+side*(d/2+.42),Math.min(4.4,len/n-.5),yaw);if(rnd()<.6){const c=pick(['#c0392b','#1f7a8c','#2f6b3a','#d68910','#6a3d9a']);for(let k=0;k<6;k++){m.set({layer:L.cloth});const ax=sx-1.8+k*.72,Z=z+side*(d/2),cc=k%2?'#f4efe4':c;m.quad([ax-.36,2.7,Z+side*.05],[ax+.36,2.7,Z+side*.05],[ax+.36,2.3,Z+side*1.2],[ax-.36,2.3,Z+side*1.2],cc)}}}}}
    tex(m,style,style===L.tower?.35:0).box(x,base+(base?.28:0),z,w,h,d,col,0,'tb');
    const top=base+(base?.28:0)+h;
    if(style===L.flats&&rnd()<.75){for(let f=1;f<floors;f+=1){const y=base+(base?.28:0)+f*3.2;for(let i=-w/2+3;i<w/2-1;i+=6){for(const s of[1,-1]){const Z=z+s*(d/2+.45);tex(m,L.plaster).box(x+i,y-.08,Z,2.8,.14,.95,'#bdb6aa');m.set({gloss:.4});m.box(x+i,y+.9,Z+s*.42,2.8,.07,.07,'#31343c');for(let k=-1.35;k<=1.36;k+=.45)m.box(x+i+k,y+.06,Z+s*.42,.05,.86,.05,'#31343c')}}}}
    if(style===L.brick){tex(m,L.plaster);for(let f=0;f<=floors;f++)m.box(x,base+(base?.28:0)+f*3.2-.09,z,w+.22,.16,d+.22,'#e8e1d4',0,'b')}
    if(style===L.tower){m.set({gloss:.6});for(const i of[-w/2,w/2])for(const k of[-d/2,d/2])m.box(x+i,0,z+k,.45,top,.45,'#c4cbd4')}
    roofStuff(x,z,w,d,top);solid(x,z,w,d,top);rect(x,z,w,d,style===L.tower?'#7d93ad':style===L.brick?'#a8776a':'#a9a49a')}
  // a building you can walk into: walls with a doorway on the +z side, furniture, and a lid that hides while you are inside
  function room(id,name,x,z,w,d,signId,o={}){const m=at(x,z),H=3.8,wall=o.wall||'#e9e2d4',door=2.8,front=z+d/2,lid=new Mesh(),face=new Mesh();
    tex(m,o.floor||L.tile,.25).flat(x,.14,z,w,d,o.floorCol||'#ffffff');
    const seg=(cx,cz,ww,dd,h=H,c=wall)=>{tex(m,L.plaster).box(cx,0,cz,ww,h,dd,c);solid(cx,cz,ww,dd,h)};
    seg(x,z-d/2+.15,w,.3);seg(x-w/2+.15,z,.3,d-.6);seg(x+w/2-.15,z,.3,d-.6);
    const side=(w-door)/2;for(const s of[-1,1]){const cx=x+s*(door/2+side/2);tex(m,L.brick).box(cx,0,front-.15,side,.7,.3,o.trim||'#c9b8a6');solid(cx,front-.15,side,.3,H);
      // window frames (kept apart so the camera can look into the shop)
      for(let i=0;i<=Math.floor(side/1.6);i++){const px=cx-side/2+.06+i*(side-.12)/Math.max(1,Math.floor(side/1.6));face.set({gloss:.5});face.box(px,.7,front-.15,.1,2.5,.18,'#3a3f4a')}
      face.set({gloss:.5});face.box(cx,3.2,front-.15,side,.1,.2,'#3a3f4a')}
    face.set({layer:L.plaster});face.box(x,3.25,front-.15,w,.55,.32,o.trim||'#c9b8a6');
    for(const s of[-1,1])face.set({glow:.5}).box(x+s*(door/2+.35),2.5,front+.06,.18,.3,.14,'#ffd88a');
    // windows, a plinth and a painted band on the outside of the other walls
    for(const[len,yaw,ox,oz]of[[d,1.5708,w/2+.03,0],[d,-1.5708,-w/2-.03,0],[w,3.14159,0,-d/2-.03]]){const c=Math.cos(yaw),s=Math.sin(yaw),n=Math.floor((len-2)/3.2);
      tex(m,L.brick).box(x+ox,0,z+oz,len,.7,.06,o.trim||'#c9b8a6',yaw);tex(m,L.plaster).box(x+ox,3.3,z+oz,len,.28,.09,o.trim||'#c9b8a6',yaw);
      for(let i=0;i<n;i++){const t=(i-(n-1)/2)*3.2,px=x+ox+c*t,pz=z+oz-s*t;m.set({}).box(px,1.15,pz,1.9,1.75,.05,'#f2efe8',yaw);m.set({layer:L.flat,gloss:.9}).box(px+s*.025,1.25,pz+c*.025,1.7,1.55,.03,'#2f4a68',yaw);m.set({}).box(px+s*.045,1.25,pz+c*.045,.07,1.55,.02,'#f2efe8',yaw)}}
    // lid: ceiling, roof, shop sign and upper floors
    lid.set({layer:L.plaster,glow:.25});lid.quad([x-w/2,H-.02,z-d/2],[x+w/2,H-.02,z-d/2],[x+w/2,H-.02,front],[x-w/2,H-.02,front],'#f6f2ea',[0,-1,0]);
    lid.set({glow:1});for(let i=-w/2+3;i<w/2-1;i+=4.5)for(let k=-d/2+2.5;k<d/2-1;k+=4.5)lid.quad([x+i-.7,H-.05,z+k-.25],[x+i+.7,H-.05,z+k-.25],[x+i+.7,H-.05,z+k+.25],[x+i-.7,H-.05,z+k+.25],'#d8d4c4',[0,-1,0]);
    lid.set({layer:o.upper||L.flats});const fl=o.floors===undefined?1+(rnd()*2|0):o.floors;if(fl)lid.box(x,H+.35,z,w,fl*3.2,d,o.upperCol||pick(walls),0,'tb');
    const top=H+.35+fl*3.2;lid.set({layer:L.plaster});lid.box(x,H,z,w+.5,.35,d+.5,'#8d8579');lid.set({layer:L.roof});lid.flat(x,top+.02,z,w,d,'#bdb9b2');lid.set({layer:L.plaster});for(const s of[-1,1]){lid.box(x,top,z+s*(d/2-.12),w,.7,.25,'#d6d2ca');lid.box(x+s*(w/2-.12),top,z,.25,.7,d-.5,'#d6d2ca')}
    sign(lid,signId,x,H+.45,front+.4,Math.min(w-2,10));
    const r={id,name,x,z,w,d,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,door:{x,z:front},counter:null,lid,face};rooms.push(r);rect(x,z,w,d,o.map||'#c9793f');
    places[id]={name,x,z:z+d/2-2.2};
    // furniture helpers
    const counter=(cx,cz,len=5)=>{tex(m,L.wood,.2).box(cx,0,cz,len,1.05,.9,'#caa27a');tex(m,L.marble,.5).box(cx,1.05,cz,len+.25,.1,1.1,'#ffffff');m.set({gloss:.6});m.box(cx+len*.3,1.15,cz,.55,.38,.35,'#23262e');m.set({glow:.4}).box(cx+len*.3,1.3,cz+.18,.42,.2,.02,'#7fd8ff');solid(cx,cz,len,.9,1.2);r.counter={x:cx,z:cz+1.5};clerks.push({x:cx-len*.15,z:cz-.95,yaw:0,room:r});places[id]={name,x:cx,z:cz+1.7}};
    const shelf=(cx,cz,len,yaw=0)=>{const c=Math.cos(yaw),s=Math.sin(yaw);m.set({gloss:.3});m.box(cx,0,cz,len,2.1,.16,'#59606c',yaw);for(const y of[.25,1.05]){tex(m,L.goods).box(cx,y,cz,len-.1,.74,.62,'#ffffff',yaw,'t');m.set({});m.box(cx,y-.06,cz,len,.08,.74,'#d7dbe0',yaw)}solid(cx,cz,Math.abs(c)*len+Math.abs(s)*.8,Math.abs(s)*len+Math.abs(c)*.8,2.1)};
    const table=(cx,cz,cl)=>{m.set({gloss:.3});m.cyl(cx,0,cz,.09,.09,.76,'#9aa1ab',8);tex(m,L.wood,.35).cyl(cx,.76,cz,.75,.75,.08,'#c99d6e',16);for(const s of[-1,1]){m.set({});m.box(cx+s*1.05,.4,cz,.5,.09,.5,cl);m.box(cx+s*1.29,.49,cz,.09,.55,.5,cl);m.box(cx+s*1.05,0,cz,.1,.4,.1,'#555a63')}circles.push({x:cx,z:cz,r:.75})};
    const rack=(cx,cz)=>{m.set({gloss:.6});m.box(cx,1.55,cz,3.2,.05,.05,'#c4cad2');for(const s of[-1.55,1.55])m.box(cx+s,0,cz,.06,1.55,.06,'#c4cad2');for(let i=0;i<9;i++){const px=cx-1.35+i*.34;tex(m,L.cloth).box(px,.55,cz,.1,.95,.62,pick(['#d9363e','#1f8f83','#6a35b5','#e8720c','#2f6fe0','#eef0f4','#232739','#e9b307']))}solid(cx,cz,3.3,.7,1.6)};
    return{m,r,counter,shelf,table,rack}}
  function tree(x,z,s=1){const m=at(x,z),kind=rnd();circles.push({x,z,r:.4*s});
    if(kind<.2)return palm(x,z,s);
    tex(m,L.wood).cyl(x,0,z,.27*s,.18*s,2.6*s,'#8a6a4c',8);for(const[dx,dz,dy]of[[.7,.2,.5],[-.6,-.3,.3],[.1,-.7,.7]])m.cyl(x+dx*.35*s,2.1*s,z+dz*.35*s,.09*s,.05*s,(1+dy)*s,'#7a5c42',6);
    const g=pick(['#ffffff','#d7f0b0','#b9dcb4','#f0f0a8']);tex(m,L.leaf);m.ball(x,3.9*s,z,1.75*s,g,10,1.35*s,1.75*s,.45);for(const[dx,dy,dz,r]of[[1.15,3.2,.35,1.05],[-1.05,3.45,-.5,1.15],[.15,4.75,.7,.95],[-.3,3.1,1.05,.9],[.4,3.35,-1.1,.95]])m.ball(x+dx*s,dy*s,z+dz*s,r*s,g,8,r*.8*s,r*s,.55)}
  function palm(x,z,s=1){const m=at(x,z);tex(m,L.wood);let px=x,pz=z;const bx=(rnd()-.5)*.35,bz=(rnd()-.5)*.35;for(let i=0;i<6;i++){m.cyl(px,i*1.05*s,pz,(.27-i*.022)*s,(.25-i*.022)*s,1.08*s,i%2?'#a8845e':'#96744f',9);px+=bx*i*.18;pz+=bz*i*.18}
    const y=6.3*s;for(let i=0;i<9;i++){const an=i*.698+rnd()*.3,X=Math.cos(an),Z=Math.sin(an);tex(m,L.leaf);let prev=[px,y,pz];for(let k=1;k<=4;k++){const r=k*.82*s,p=[px+X*r,y+(Math.sin(k*.75)*.75-k*k*.1)*s,pz+Z*r],w=(k===4?.04:.62-k*.08)*s,w0=(k===1?.12:.62-(k-1)*.08)*s;m.quad([prev[0]-Z*w0,prev[1],prev[2]+X*w0],[p[0]-Z*w,p[1]-.15,p[2]+X*w],[p[0],p[1]+.12,p[2]],[prev[0],prev[1]+.12,prev[2]],'#e4ffc0');m.quad([prev[0],prev[1]+.12,prev[2]],[p[0],p[1]+.12,p[2]],[p[0]+Z*w,p[1]-.15,p[2]-X*w],[prev[0]+Z*w0,prev[1],prev[2]-X*w0],'#c6ee9c');prev=p}}
    m.set({});for(const i of[0,2.1,4.2])m.ball(px+Math.cos(i)*.28,y-.28,pz+Math.sin(i)*.28,.2*s,'#6b4a22',7)}
  function bush(x,z,r=.6){tex(at(x,z),L.leaf).ball(x,r*.7,z,r,pick(['#e8ffd0','#c8e6b0','#ffffff']),8,r*.8,r,.5)}
  // street lamp with a curved arm; dx,dz point towards the road
  function lamp(x,z,dx,dz){const m=at(x,z);m.set({gloss:.45});m.cyl(x,0,z,.16,.1,5.6,'#3b404c',8);m.cyl(x,0,z,.28,.2,.5,'#2e323c',8);for(let i=1;i<=3;i++)m.box(x+dx*i*.45,5.5+Math.sin(i*.9)*.25,z+dz*i*.45,dx?.55:.11,.1,dz?.55:.11,'#3b404c');
    m.set({gloss:.3});m.box(x+dx*1.7,5.42,z+dz*1.7,.55,.2,.55,'#2e323c');m.set({glow:.85}).box(x+dx*1.7,5.34,z+dz*1.7,.42,.09,.42,'#ffe4a8');circles.push({x,z,r:.22});lamps.push({x:x+dx*1.7,z:z+dz*1.7})}
  function bench(x,z,yaw=0){const m=at(x,z),s=Math.sin(yaw),c=Math.cos(yaw);tex(m,L.wood,.15);for(const k of[-.22,0,.22])m.box(x+s*k,.46,z+c*k,2.1,.07,.18,'#c4935f',yaw);for(const y of[.72,.96])m.box(x-s*.38,y,z-c*.38,2.1,.18,.07,'#c4935f',yaw);m.set({gloss:.4});for(const k of[-.9,.9]){m.box(x+c*k,0,z-s*k,.09,.46,.6,'#262a33',yaw);m.box(x+c*k-s*.38,.4,z-s*k-c*.38,.08,.75,.08,'#262a33',yaw)}circles.push({x,z,r:.85})}
  function bin(x,z){const m=at(x,z);m.set({gloss:.35});m.cyl(x,0,z,.32,.38,.95,'#1f6f4a',12);m.cyl(x,.95,z,.42,.34,.14,'#2b2f37',12);circles.push({x,z,r:.4})}
  function hydrant(x,z){const m=at(x,z);m.set({gloss:.55});m.cyl(x,0,z,.2,.18,.62,'#c92a2a',10);m.ball(x,.65,z,.2,'#c92a2a',9,.14);m.cyl(x,.4,z,.09,.09,.62,'#a31f1f',8,'x');circles.push({x,z,r:.25})}
  function signal(x,z,dx,dz){const m=at(x,z);m.set({gloss:.4});m.cyl(x,0,z,.12,.1,4.4,'#2c3039',8);m.box(x,4.1,z,.4,1.15,.4,'#14151a');[['#ff2b2b',5],['#ffb020',4.65],['#27e06a',4.3]].forEach(([c,y],i)=>m.set({glow:i===2?.9:.12}).box(x+dx*.21,y-.1,z+dz*.21,dx?.04:.22,.22,dz?.04:.22,c));circles.push({x,z,r:.2})}
  function billboard(x,z,id,yaw){const m=at(x,z),c=Math.cos(yaw),s=Math.sin(yaw);m.set({gloss:.3});for(const k of[-2.6,2.6])m.cyl(x+c*k-s*.11,0,z-s*k-c*.11,.1,.1,4.2,'#444a55',8);sign(m,id,x,4.2,z,8.6,yaw);sign(m,id,x-s*.22,4.2,z-c*.22,8.6,yaw+3.14159);for(const k of[-2.6,2.6])circles.push({x:x+c*k,z:z-s*k,r:.3})}
  function fence(x,z,len,alongX){const m=at(x,z);m.set({gloss:.35});for(let i=-len/2;i<=len/2;i+=.75)m.box(x+(alongX?i:0),0,z+(alongX?0:i),.07,1.05,.07,'#22262f');for(const y of[.35,.92])m.box(x,y,z,alongX?len:.08,.07,alongX?.08:len,'#22262f');solid(x,z,alongX?len:.25,alongX?.25:len,1.05)}
  function ramp(x,z,yaw,len=7,h=2,w=5){const m=at(x,z),s=Math.sin(yaw),c=Math.cos(yaw),P=(u,v,y)=>[x+s*v+c*u,y,z+c*v-s*u],a=-len/2,b=len/2;
    tex(m,L.metal,.25);m.quad(P(-w/2,a,.12),P(w/2,a,.12),P(w/2,b,h),P(-w/2,b,h),'#ffcf4a');m.set({});m.quad(P(-w/2,b,0),P(w/2,b,0),P(w/2,b,h),P(-w/2,b,h),'#33363f');for(const u of[-w/2,w/2])m.tri(P(u,a,0),P(u,b,0),P(u,b,h),'#4a4e58');
    for(let i=1;i<5;i++){const v=a+len*i/5,y=.14+(h-.12)*i/5;m.quad(P(-w/2,v,y),P(w/2,v,y),P(w/2,v+.25,y+.25*h/len),P(-w/2,v+.25,y+.25*h/len),'#23252c')}ramps.push({x,z,yaw,len,h,w})}
  // ---- ground, roads and markings ----
  ground(0,10,480,430,0,L.grass,'#e9f2d8',48);
  for(const r of ROADS){ground(r,0,14,302,.04,L.asphalt,'#d6d8de',16);
    for(const[s0,s1]of[[-137,-79],[-65,-7],[7,65],[79,137]]){ground((s0+s1)/2,r,s1-s0,14,.042,L.asphalt,'#d6d8de',16)}}
  for(const r of ROADS)for(let s=-141;s<141;s+=6){if(ROADS.some(q=>Math.abs(s+1.5-q)<12))continue;for(const o of[-.16,.16]){at(r,s).flat(r+o,.075,s+1.5,.12,6,'#e9b92f');at(s,r).flat(s+1.5,.077,r+o,6,.12,'#e9b92f')}
    if((s/6|0)%2===0){for(const o of[-3.5,3.5]){at(r,s).flat(r+o,.075,s+1.5,.1,2.6,'#e7e7e2');at(s,r).flat(s+1.5,.077,r+o,2.6,.1,'#e7e7e2')}}}
  for(const r of ROADS)for(const o of[-6.6,6.6])for(const[s0,s1]of[[-137,-79],[-65,-7],[7,65],[79,137]]){at(r,(s0+s1)/2).flat(r+o,.074,(s0+s1)/2,.14,s1-s0-8,'#e7e7e2');at((s0+s1)/2,r).flat((s0+s1)/2,.076,r+o,s1-s0-8,.14,'#e7e7e2')}
  for(const x of ROADS)for(const z of ROADS){for(let i=-5.5;i<=5.5;i+=1.6){const m=at(x,z);for(const s of[-9.2,9.2]){if(Math.abs(z+s)<150)m.flat(x+i,.08,z+s,.8,2.6,'#e4e4df');if(Math.abs(x+s)<150)m.flat(x+s,.082,z+i,2.6,.8,'#e4e4df')}}
    const m=at(x,z);m.set({gloss:.4});m.cyl(x+2.2,.03,z-1.8,.75,.75,.06,'#383a40',14);if(Math.abs(x)<100&&Math.abs(z)<100){signal(x+8,z+8,0,1);signal(x-8,z-8,0,-1)}}
  // pavements with kerbs, lamps and street furniture
  BLOCKS.forEach((bx,i)=>BLOCKS.forEach((bz,j)=>{for(const s of[-27,27]){for(const[px,pz,w,d]of[[bx,bz+s,58,4],[bx+s,bz,4,50]]){const n=Math.ceil(Math.max(w,d)/12);for(let k=0;k<n;k++){const ww=w>d?w/n:w,dd=w>d?d:d/n,X=w>d?px-w/2+ww*(k+.5):px,Z=w>d?pz:pz-d/2+dd*(k+.5);tex(at(X,Z),L.pave).box(X,0,Z,ww,.13,dd,'#e6e2da',0,'b')}}
      const k=at(bx,bz+s);k.set({});k.box(bx,0,bz+s*1.0755,58,.16,.18,'#8f8c86');at(bx+s,bz).set({}).box(bx+s*1.0755,0,bz,.18,.16,58,'#8f8c86')}
    for(let t=-18;t<=18;t+=18){lamp(bx+t,bz+28.4,0,1);lamp(bx+t,bz-28.4,0,-1);lamp(bx+28.4,bz+t+8,1,0);lamp(bx-28.4,bz+t-8,-1,0)}
    bin(bx+9,bz+28.2);bin(bx-28.2,bz+9);if((i+j)%2)hydrant(bx-9,bz-28.2);else bench(bx-8,bz+26.2,3.14159)}));
  // ---- the sixteen blocks ----
  const special={'1,1':'studio','2,1':'park','1,2':'tech','2,2':'food','0,0':'range','3,3':'ground','3,0':'showroom','0,3':'lake','2,0':'grocery','0,1':'gym','3,1':'fashion','0,2':'hospital','3,2':'stunt','1,3':'police'};
  const floor=(bx,bz,layer,c,mc)=>{ground(bx,bz,50,50,.09,layer,c,25);rect(bx,bz,50,50,mc)};
  const corners=(bx,bz,which)=>which.forEach(([dx,dz])=>building(bx+dx,bz+dz,12,12,2+(rnd()*3|0),{shops:rnd()<.5}));
  BLOCKS.forEach((bx,i)=>BLOCKS.forEach((bz,j)=>{const kind=special[i+','+j];
    if(kind==='studio'){floor(bx,bz,L.pave,'#d9c9b4','#c9bca6');
      const R=room('studio','My Studio',bx,bz-15,18,13,0,{wall:'#4b3fa8',trim:'#2a2350',floor:L.wood,floors:1,upper:L.tower,upperCol:'#d9ccff',map:'#7b5cff'});const m=R.m;
      // desk with screens, camera on tripod, soft lights, sofa and a play button trophy
      tex(m,L.wood,.35).box(bx-5.5,.75,bz-19.6,3.6,.12,1.3,'#8a5f3c');for(const k of[-1.6,1.6])m.box(bx-5.5+k,0,bz-19.6,.14,.75,1.1,'#262a33');for(const k of[-.85,.85]){m.set({gloss:.7});m.box(bx-5.5+k,1.12,bz-19.9,1.45,.85,.08,'#101116');m.set({glow:.55}).box(bx-5.5+k,1.18,bz-19.85,1.33,.73,.02,k<0?'#4fd8ff':'#ff6fcf')}m.set({});m.box(bx-5.5,.87,bz-19.25,1.1,.05,.35,'#1b1d24');solid(bx-5.5,bz-19.6,3.6,1.3,1)
      ;for(const k of[4.6,7]){m.set({gloss:.4});m.cyl(bx+k,0,bz-17,.05,.05,2.1,'#23262e',6);m.set({glow:.8}).ball(bx+k,2.3,bz-17,.45,'#fff0cc',12,.45,.12)}m.set({gloss:.6});m.cyl(bx+3,0,bz-18.2,.04,.04,1.45,'#23262e',6);m.box(bx+3,1.45,bz-18.2,.45,.3,.35,'#17181e');m.cyl(bx+3,1.6,bz-17.95,.11,.11,.18,'#30424f',10,'z');
      tex(m,L.cloth).box(bx+6.2,0,bz-12.3,3.2,.5,1.2,'#c2327f');m.box(bx+6.2,.5,bz-12.85,3.2,.75,.3,'#c2327f');for(const k of[-1.75,1.75])m.box(bx+6.2+k,0,bz-12.3,.35,.85,1.25,'#a52a6c');solid(bx+6.2,bz-12.4,3.9,1.4,1);
      sign(m,15,bx,2.1,bz-21.15,6);R.r.counter={x:bx-5.5,z:bz-18};places.studio={name:'My Studio',x:bx-4,z:bz-16.8};
      for(const s of[-1,1]){fence(bx+s*23,bz+7,30,false);for(let k=-6;k<=20;k+=4.5)bush(bx+s*21,bz+k,.75);palm(bx+s*18,bz-20,1);tree(bx+s*18.5,bz+17,.85)}
      m.set({});for(const k of[-8,-4,0,4,8])at(bx+k,bz+6).flat(bx+k,.11,bz+6,.14,6,'#f2f2ee')}
    else if(kind==='grocery'){floor(bx,bz,L.pave,'#d4d0c8','#b9c7b0');const R=room('grocery','Grocery Store',bx,bz+10,20,16,1,{wall:'#e8f0dc',trim:'#3d7a3a',floors:1,map:'#35a853'});
      for(const k of[-6.4,-2.2,2.2,6.4])R.shelf(bx+k,bz+8.2,6,1.5708);R.shelf(bx-5,bz+2.7,7);R.shelf(bx+4,bz+2.7,7);R.counter(bx+5.8,bz+14.2,4);
      for(let k=0;k<12;k++){const x=bx-7.8+(k%4)*.8,z=bz+19.3+(k/4|0)*.75;tex(R.m,L.wood).box(x,0,z,.7,.45,.65,'#b98a56');for(let q=0;q<4;q++)R.m.set({gloss:.3}).ball(x-.18+(q%2)*.36,.52,z-.15+(q>>1)*.3,.15,['#e84a32','#f5a524','#8bc34a'][k%3],7)}solid(bx-6.6,bz+20,3.5,2.4,.6);
      corners(bx,bz,[[-15,-15],[0,-15],[15,-15]])}
    else if(kind==='tech'){floor(bx,bz,L.pave,'#d8d8de','#c2c6d6');const R=room('tech','Mobile Zone',bx,bz+11,18,13,2,{wall:'#e9eef8',trim:'#1d4f91',floors:2,map:'#2f6fe0'});R.counter(bx,bz+7.2,6);
      for(const s of[-1,1])for(const k of[9.5,13.5]){const m=R.m;tex(m,L.marble,.5).box(bx+s*5.6,0,bz+k,2.6,.9,1.3,'#ffffff');for(let q=-1;q<=1;q++){m.set({gloss:.9});m.box(bx+s*5.6+q*.7,.9,bz+k,.26,.45,.04,'#101116');m.set({glow:.55}).box(bx+s*5.6+q*.7,.93,bz+k+.025,.22,.39,.01,['#4fd8ff','#ff8ad0','#8dff9e'][q+1])}solid(bx+s*5.6,bz+k,2.6,1.3,1)}
      corners(bx,bz,[[-16,-15],[0,-16],[16,-15]])}
    else if(kind==='food'){floor(bx,bz,L.pave,'#e8cfa8','#e2c08a');const R=room('burger','Burger House',bx,bz-13,18,13,3,{wall:'#f8d9a8',trim:'#a3201c',floors:1,map:'#e8720c'});R.counter(bx,bz-16.8,7);for(const k of[-5,0,5])R.table(bx+k,bz-11,'#c0392b');
      const m=R.m;for(const[k,c]of[[-6.5,'#ffb703'],[6.5,'#fb5607']]){const X=bx+k,Z=bz-18.4;tex(m,L.metal,.5).box(X,0,Z,1.7,.95,1,'#d6dae0');m.box(X,1.85,Z,1.9,.35,1.1,c);m.set({gloss:.8}).box(X,.95,Z-.2,1.5,.9,.5,'#1c2129');for(const q of[-.5,0,.5]){m.set({gloss:.7}).cyl(X+q,.96,Z+.2,.16,.19,.45,q?'#e8f6ff':c,10);m.set({glow:.6}).box(X+q,1.5,Z+.06,.22,.14,.02,'#8dff9e')}solid(X,Z,1.8,1.1,2.2)}
      const cols=['#e5484d','#2a9d8f','#7b2cbf','#f77f00'];[-16,-6,6,16].forEach((dx,k)=>{const q=at(bx+dx,bz+16),X=bx+dx,Z=bz+16;tex(q,L.wood).box(X,0,Z,4,1.05,1.8,'#c99466');q.set({gloss:.4});for(const s of[-1.9,1.9])for(const t of[-.8,.8])q.cyl(X+s,0,Z+t,.06,.06,2.7,'#cfd3d9',6);for(let n=0;n<6;n++){q.set({layer:L.cloth});q.box(X-1.75+n*.7,2.7,Z,.7,.18,2.5,n%2?'#f4efe4':cols[k])}sign(q,11+k%2,X,1.75,Z-1.28,3.2,3.14159);for(let n=0;n<5;n++)q.set({gloss:.4}).ball(X-1.4+n*.7,1.2,Z+.3,.18,pick(['#e9a23b','#b5562b','#7ac74f','#f4d35e']),8);solid(X,Z,4,1.8,2.9)});
      for(const dx of[-16,16])for(const dz of[-2,5]){const q=at(bx+dx,bz+dz);q.set({gloss:.4});q.cyl(bx+dx,0,bz+dz,.07,.07,2.4,'#cfd3d9',6);q.set({layer:L.cloth});q.cyl(bx+dx,2.2,bz+dz,2,0,.75,pick(cols),12);R.table(bx+dx,bz+dz,'#2a6f97')}
      places.food={name:'Food Street',x:bx,z:bz+6}}
    else if(kind==='park'){floor(bx,bz,L.grass,'#ffffff','#6fbf5c');const m=at(bx,bz);ground(bx,bz,6,50,.12,L.pave,'#e8dcc0',10);ground(bx,bz,50,6,.122,L.pave,'#e8dcc0',10);
      tex(m,L.marble,.4).cyl(bx,0,bz,5,5,.75,'#e6e2da',28);tex(m,L.water).cyl(bx,.75,bz,4.35,4.35,.06,'#ffffff',28);tex(m,L.marble,.4).cyl(bx,.75,bz,.8,.5,2,'#e6e2da',14);m.cyl(bx,2.75,bz,1.7,1.9,.28,'#e6e2da',20);tex(m,L.water).cyl(bx,3.03,bz,1.65,1.65,.05,'#ffffff',20);m.set({gloss:.9}).ball(bx,3.6,bz,.35,'#bfe9ff',10,.7);circles.push({x:bx,z:bz,r:5.15});
      for(let k=0;k<30;k++){const x=(rnd()-.5)*44,z=(rnd()-.5)*44;if(Math.abs(x)<7||Math.abs(z)<7||(Math.abs(x)<12&&z>0))continue;tree(bx+x,bz+z,.85+rnd()*.4)}
      for(const s of[-10,10]){bench(bx+s,bz-4.2,0);bench(bx+4.2,bz+s,-1.5708);lamp(bx+s,bz+4,0,-1)}
      for(let k=0;k<90;k++){const x=(rnd()-.5)*46,z=(rnd()-.5)*46;if(Math.abs(x)<4||Math.abs(z)<4||Math.hypot(x,z)<6)continue;at(bx+x,bz+z).set({}).ball(bx+x,.2,bz+z,.13,pick(['#ff4d6d','#ffd23b','#ffffff','#c05cff']),5)}
      places.park={name:'City Park',x:bx,z:bz+13}}
    else if(kind==='gym'){floor(bx,bz,L.pave,'#c8c4bc','#b9aaa0');const R=room('gym','Power Gym',bx,bz,24,20,5,{wall:'#6d7280',trim:'#a3201c',floor:L.wood,floors:0,map:'#b3202a'});const m=R.m;
      tex(m,L.cloth).box(bx+4,0,bz-1,10,.35,10,'#2b5f9e');m.set({gloss:.4});for(const s of[-4.9,4.9])for(const t of[-4.9,4.9])m.cyl(bx+4+s,.35,bz-1+t,.1,.1,1.4,'#d9363e',8);for(const y of[1,1.35,1.7]){for(const t of[-4.9,4.9])if(t<0)m.box(bx+4,y,bz-1+t,9.8,.05,.05,'#f2f2f2');for(const s of[-4.9,4.9])m.box(bx+4+s,y,bz-1,.05,.05,9.8,'#f2f2f2')}
      for(let k=0;k<4;k++){const z=bz-7+k*3.6;m.set({gloss:.55});m.box(bx-9,.45,z,1.8,.12,.55,'#17181e');m.box(bx-9,0,z,1.4,.45,.12,'#8c929c');m.box(bx-9.6,1.1,z,.07,.07,2.1,'#cdd3da');for(const t of[-1,1])m.cyl(bx-9.6,1.13,z+t*.9,.36,.36,.16,'#17181e',14,'z');for(const t of[-.5,.5])m.box(bx-9.6,0,z+t,.1,1.15,.1,'#8c929c');solid(bx-9.2,z,2.2,2.2,.8)}
      m.set({layer:L.cloth,gloss:.3});m.cyl(bx-3,.9,bz-7.5,.4,.4,1.5,'#9e2b25',14);m.set({}).box(bx-3,2.4,bz-7.5,.04,1.4,.04,'#222');circles.push({x:bx-3,z:bz-7.5,r:.45});
      places.gym={name:'Power Gym',x:bx+4,z:bz+4.7};for(const s of[-19,19])for(const t of[-18,18])tree(bx+s,bz+t)}
    else if(kind==='fashion'){floor(bx,bz,L.pave,'#e2dbd8','#d6bfd0');const R=room('fashion','Fashion Point',bx,bz+11,20,14,4,{wall:'#f6e4ef',trim:'#8a1c7c',floor:L.marble,floors:2,map:'#d94f94'});for(const s of[-1,1]){R.rack(bx+s*5.6,bz+8.5);R.rack(bx+s*5.6,bz+12);R.rack(bx+s*5.6,bz+15.2)}R.counter(bx,bz+6.6,5);corners(bx,bz,[[-16,-14],[0,-15],[16,-14]])}
    else if(kind==='hospital'){floor(bx,bz,L.pave,'#dde3e6','#e8eef2');const R=room('hospital','City Hospital',bx,bz-2,26,15,6,{wall:'#f2f8fa',trim:'#cfe3ea',floors:4,upper:L.flats,upperCol:'#f4fbff',map:'#e5484d'});R.counter(bx,bz-6.5,6);const m=R.m;
      for(const k of[-9,-5,5,9]){tex(m,L.cloth).box(bx+k,.45,bz-6.3,1.4,.28,2.8,'#eef4fa');m.box(bx+k,.73,bz-7.3,1,.16,.55,'#bfe3f5');m.set({gloss:.5}).box(bx+k,0,bz-6.3,1.3,.45,2.7,'#9aa6b2');solid(bx+k,bz-6.3,1.5,2.9,.8)}
      R.r.lid.set({});R.r.lid.box(bx,9,bz+5.65,1,3,.12,'#e5484d');R.r.lid.box(bx,10,bz+5.66,3,1,.12,'#e5484d');for(const s of[-18,18])for(const t of[-16,0,16])palm(bx+s,bz+t)}
    else if(kind==='police'){floor(bx,bz,L.pave,'#cdd2da','#aab8cc');const R=room('police','Police Station',bx,bz+10,20,13,7,{wall:'#dfe7f2',trim:'#1f3f8f',floors:2,upper:L.brick,upperCol:'#dfe6ff',map:'#1f3f8f'});R.counter(bx-3,bz+7,5);const m=R.m;m.set({gloss:.5});for(let k=3;k<9;k+=.4)m.box(bx+k,0,bz+8.6,.07,3.6,.07,'#3a404c');solid(bx+6,bz+8.6,6,.2,3.6);corners(bx,bz,[[-16,-14],[16,-14]])}
    else if(kind==='showroom'){floor(bx,bz,L.pave,'#d9dce4','#cfd3df');const R=room('showroom','Car Showroom',bx,bz-12,34,16,8,{wall:'#f4f6fa',trim:'#b3202a',floor:L.marble,floors:0,map:'#4cc9f0'});R.counter(bx+12,bz-17,4);
      R.r.cars=[[-10,'sports','#e5484d'],[-2,'suv','#20242c'],[6,'sedan','#e9edf2']].map(([dx,k,c])=>{R.m.set({gloss:.5});R.m.cyl(bx+dx,.1,bz-11.5,2.9,2.9,.22,'#8b90a0',24);circles.push({x:bx+dx,z:bz-11.5,r:2.6});return{x:bx+dx,z:bz-11.5,kind:k,col:c}});
      places.showroom={name:'Car Showroom',x:bx,z:bz+9};for(const s of[-21,21]){palm(bx+s,bz+18);palm(bx+s,bz+4)}billboard(bx,bz+20,8,0)}
    else if(kind==='range'){floor(bx,bz,L.sand,'#e3cfa6','#c2a878');const m=at(bx,bz-22);tex(m,L.brick).box(bx,0,bz-22,44,5,1.6,'#c9a690');solid(bx,bz-22,44,1.6,5);for(const s of[-22,22]){tex(at(bx+s,bz-6),L.brick).box(bx+s,0,bz-6,1.2,2.2,32,'#d8c0ac');solid(bx+s,bz-6,1.2,32,2.2)}
      at(bx,bz+4).flat(bx,.12,bz+4,36,.5,'#ffffff');for(let k=-3;k<=3;k++){tex(at(bx+k*5,bz+5.4),L.wood).box(bx+k*5,0,bz+5.4,2.4,.55,.8,'#b98350')}billboard(bx+13,bz+20,9,0);places.range={name:'Target Range',x:bx,z:bz+10}}
    else if(kind==='ground'){floor(bx,bz,L.grass,'#dcf5c4','#4f9e45');tex(at(bx,bz),L.sand).flat(bx,.13,bz,5,22,'#e0c796');for(const s of[-9,9]){const m=at(bx,bz+s);tex(m,L.wood);for(const k of[-.3,0,.3])m.cyl(bx+k,0,bz+s,.05,.05,1,'#f0e0c0',6);m.box(bx,1,bz+s,.75,.06,.08,'#f0e0c0')}
      for(let k=0;k<56;k++){const an=k/56*6.2832;at(bx+Math.cos(an)*19,bz+Math.sin(an)*19).set({}).box(bx+Math.cos(an)*19,.09,bz+Math.sin(an)*19,.55,.14,.55,'#ffffff')}
      for(const s of[-1,1]){const m=at(bx+s*23,bz);for(let h=0;h<4;h++){tex(m,L.plaster).box(bx+s*(21.6+h*.85),0,bz,.9,.55*(h+1),32,['#d9d4ca','#c9453f','#e9b92f','#3a86c8'][h])}m.set({gloss:.4});for(let k=-15;k<=15;k+=10)m.cyl(bx+s*24.4,0,bz+k,.12,.12,5.2,'#cfd3d9',8);m.set({layer:L.metal,gloss:.3}).box(bx+s*23,5.2,bz,4.4,.18,32,'#c9ced6');solid(bx+s*23,bz,3.8,32,2.2)}
      for(const s of[-1,1])for(const t of[-1,1]){const m=at(bx+s*23,bz+t*22);m.set({gloss:.4}).cyl(bx+s*23,0,bz+t*22,.25,.14,13,'#aab0b9',8);m.set({glow:.9}).box(bx+s*23,13,bz+t*22,2.2,1.1,.4,'#fffbe0');circles.push({x:bx+s*23,z:bz+t*22,r:.35})}places.ground={name:'Cricket Ground',x:bx,z:bz+3}}
    else if(kind==='stunt'){floor(bx,bz,L.asphalt,'#c9cbd2','#6b6e78');ramp(bx-11,bz-8,0,8,2.2);ramp(bx+11,bz+8,3.14159,8,2.2);ramp(bx,bz-4,0,10,3.4,6);ramp(bx+14,bz-14,-1.5708,6,1.4);ramp(bx-14,bz+14,1.5708,6,1.4);
      for(let k=0;k<26;k++){const an=k/26*6.2832,x=bx+Math.cos(an)*22.5,z=bz+Math.sin(an)*22.5,m=at(x,z);m.set({});m.cyl(x,0,z,.28,.05,.75,'#ff6a13',10);m.cyl(x,.32,z,.19,.15,.14,'#ffffff',10)}billboard(bx-17,bz+23,10,0);places.stunt={name:'Stunt Park',x:bx,z:bz+16}}
    else if(kind==='lake'){floor(bx,bz,L.grass,'#ffffff','#79c262');const m=at(bx,bz-4);tex(m,L.sand).cyl(bx,0,bz-4,17.5,17,.14,'#ffffff',40);tex(m,L.water).cyl(bx,.14,bz-4,15,15,.03,'#d8f4ff',40);circles.push({x:bx,z:bz-4,r:14.6});
      tex(m,L.wood).box(bx,.25,bz+9.5,3,.22,8,'#c4935f');for(const s of[-1.4,1.4])for(let k=6;k<=13;k+=2.3)m.cyl(bx+s,0,bz+k,.09,.09,1.15,'#8a6242',8);for(let k=0;k<18;k++){const an=k/18*6.2832;if(Math.sin(an)>.8)continue;tree(bx+Math.cos(an)*21.5,bz-4+Math.sin(an)*(k%2?19.5:21),.85)}
      bench(bx-10,bz+19,3.14159);bench(bx+10,bz+19,3.14159);places.lake={name:'Blue Lake',x:bx,z:bz+17}}
    else{const downtown=Math.abs(bx)<50||Math.abs(bz)<50;floor(bx,bz,downtown?L.pave:L.grass,downtown?'#d6d2ca':'#eef6dc',downtown?'#c4c0b8':'#8cc67a');
      for(const dx of[-13,13])for(const dz of[-13,13]){if(rnd()<.12){for(let k=0;k<5;k++)tree(bx+dx+(rnd()-.5)*14,bz+dz+(rnd()-.5)*14);continue}
        if(downtown)building(bx+dx,bz+dz,15+rnd()*5,15+rnd()*5,4+(rnd()*8|0),{shops:true});
        else if(rnd()<.45)building(bx+dx,bz+dz,13,13,2+(rnd()*3|0),{style:pick([L.flats,L.brick]),shops:rnd()<.3});
        else house(bx+dx,bz+dz,dz>0?1:-1)}
      for(let k=-1;k<=1;k++){tree(bx,bz+k*19,.75);if(k)tree(bx+k*19,bz,.75)}}
  }));
  function house(x,z,face){const w=12,d=9,h=3.2*(1+(rnd()<.5?1:0)),m=at(x,z),col=pick(walls),roof=pick(['#b5473c','#4a5a8a','#8a5236','#37695a']),f=z+face*d/2;
    tex(m,L.plaster).box(x,0,z,w,h,d,col,0,'t');m.box(x,h,z,w+.1,.15,d+.1,'#bfb8ab');
    // door, windows and porch
    tex(m,L.wood,.2).box(x,0,f,1.3,2.4,.16,'#8a5a36');m.set({gloss:.8}).ball(x+.4,1.15,f+face*.1,.06,'#d9b25a',6);
    for(let fl=0;fl<h/3.2;fl++)for(const s of[-3.6,3.6]){m.set({}).box(x+s,.85+fl*3.2,f,2.5,1.6,.1,'#f4f1ea');m.set({layer:L.flat,gloss:.9}).box(x+s,.97+fl*3.2,f+face*.04,2.2,1.36,.08,'#33506f');m.set({}).box(x+s,.97+fl*3.2,f+face*.09,.08,1.36,.03,'#f4f1ea')}
    tex(m,L.roof);const o=.6,A=[x-w/2-o,h+.15,z-d/2-o],B=[x+w/2+o,h+.15,z-d/2-o],C=[x+w/2+o,h+.15,z+d/2+o],D=[x-w/2-o,h+.15,z+d/2+o],R1=[x-w/2+2.4,h+2.8,z],R2=[x+w/2-2.4,h+2.8,z];m.quad(A,B,R2,R1,roof);m.quad(C,D,R1,R2,roof);m.tri(B,C,R2,roof);m.tri(D,A,R1,roof);
    tex(m,L.pave).box(x,0,f+face*1.1,2.6,.16,2.2,'#d8d2c6');for(const s of[-4.5,4.5])bush(x+s,f+face*1.2,.65);solid(x,z,w,d,h+1.5);rect(x,z,w,d,'#b9876a')}
  // ---- outskirts: beach and sea to the south, woods and hills elsewhere ----
  ground(0,-174,420,38,.05,L.sand,'#fff2cf',24);ground(0,-316,640,248,.07,L.water,'#bfeaff',48);rect(0,-171,360,30,'#e6d29a');
  for(let x=-150;x<=150;x+=13){if(rnd()<.8)palm(x+rnd()*4,-160-rnd()*6,1+rnd()*.3);if(rnd()<.45){const m=at(x,-176),Z=-175-rnd()*8,c=pick(['#e5484d','#3a86ff','#ffbe0b','#2ec4b6']);m.set({gloss:.4}).cyl(x,0,Z,.05,.05,2.3,'#e8e8ec',6);m.set({layer:L.cloth}).cyl(x,2,Z,1.7,0,.7,c,12);tex(m,L.cloth).box(x+1.5,.1,Z,.9,.14,2.2,pick(['#ff8fab','#90e0ef','#fff3b0']));circles.push({x,z:Z,r:.2})}}
  boxes.push({x0:-240,x1:240,z0:-300,z1:-192,h:.3});
  places.beach={name:'Sunset Beach',x:0,z:-166};
  for(let k=0;k<520;k++){const x=(rnd()-.5)*400,z=(rnd()-.5)*400;if((Math.abs(x)<158&&Math.abs(z)<158)||z<-150)continue;tree(x,z,.9+rnd()*.7)}
  for(let k=0;k<38;k++){const an=k/38*3.7-.28,r=250+rnd()*30,x=Math.cos(an)*r,z=Math.sin(an)*r,h=24+rnd()*34,m=at(Math.max(-239,Math.min(239,x)),Math.max(-120,Math.min(239,z))),rad=34+rnd()*22,c=pick(['#7d9c86','#6f8f96','#8aa08a']);m.set({layer:L.leaf});const P=[[rad,-1],[rad*.72,h*.32],[rad*.38,h*.7],[rad*.12,h*.95],[.5,h]].map(([q,y],i)=>Array.from({length:14},(_,n)=>{const t=n/14*6.2832,j=1+Math.sin(n*5.3+i*2.1+k)*.16;return[x+Math.cos(t)*q*j,y,z+Math.sin(t)*q*j]}));m.skin(P,c,false,false)}
  ramp(-108,72-3.5,1.5708,6,1.3,4);ramp(40,-144+3.5,1.5708,6,1.5,4);
  return{chunks:[...chunks.values()],boxes,circles,map,places,rooms,ramps,clerks,lamps,rnd}
}
return{build,ROADS,BLOCKS,LIMIT}
})();
