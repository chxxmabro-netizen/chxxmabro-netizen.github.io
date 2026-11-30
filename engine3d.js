// engine3d.js: CyberCraft 3D engine (WebGL2). Textures are painted by code, so the game needs no downloads.
const E3=(()=>{
'use strict';
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)].map(v=>v/255);
const col=c=>typeof c==='string'?rgb(c):c;
// ---------- matrices (column major) ----------
const M={
  id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
  mul(a,b,o=new Float32Array(16)){for(let c=0;c<4;c++){const b0=b[c*4],b1=b[c*4+1],b2=b[c*4+2],b3=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*b0+a[4+r]*b1+a[8+r]*b2+a[12+r]*b3}return o},
  persp(fov,asp,n,f){const t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o},
  ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1])},
  look(e,c){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2],l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;let xx=zz,xz=-zx;l=Math.hypot(xx,xz)||1;xx/=l;xz/=l;const yx=zy*xz,yy=zz*xx-zx*xz,yz=-zy*xx;
    return new Float32Array([xx,yx,zx,0,0,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])},
  // translate * yaw(y) * pitch(x) * roll(z) * scale
  trs(x,y,z,yaw=0,pit=0,rol=0,s=1,sy=s){const cy=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),cr=Math.cos(rol),sr=Math.sin(rol);
    return new Float32Array([(cy*cr+sn*sp*sr)*s,(cp*sr)*s,(-sn*cr+cy*sp*sr)*s,0,(-cy*sr+sn*sp*cr)*sy,(cp*cr)*sy,(sn*sr+cy*sp*cr)*sy,0,(sn*cp)*s,(-sp)*s,(cy*cp)*s,0,x,y,z,1])}
};
// ---------- painted textures ----------
// layers: alpha 255 marks glass (shiny, may light up at night)
const L={flat:0,asphalt:1,pave:2,grass:3,sand:4,brick:5,flats:6,tower:7,plaster:8,wood:9,tile:10,roof:11,water:12,signs:13,goods:14,leaf:15,cloth:16,shopfront:17,metal:18,marble:19};
const TILE={0:[1,1],1:[7,7],2:[2.4,2.4],3:[7,7],4:[6,6],5:[3,3.2],6:[3,3.2],7:[3,3.2],8:[4,4],9:[2.5,2.5],10:[2,2],11:[3,3],12:[10,10],13:[1,1],14:[2.4,.8],15:[2,2],16:[1,1],17:[4,3.4],18:[2,2],19:[3,3]};
const SIGNS=['CYBER STUDIO','GROCERY MART','MOBILE ZONE','BURGER HOUSE','FASHION POINT','POWER GYM','CITY HOSPITAL','POLICE','CAR SHOWROOM','TARGET CLUB','STUNT PARK','CHAI CAFE','BAKERY','PHARMACY','BOOK CORNER','CYBERCRAFT'];
function textures(){
  const N=256,names=Object.keys(L),data=new Uint8Array(N*N*4*names.length);let a=5;
  const R=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});
  const mk=document.createElement('canvas');mk.width=mk.height=N;const k=mk.getContext('2d',{willReadFrequently:true});
  const fill=(s,x=0,y=0,w=N,h=N)=>{g.fillStyle=s;g.fillRect(x,y,w,h)};
  const grain=(n,amp,sz=1.5)=>{for(let i=0;i<n;i++){const v=R()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${R()*amp})`;const s=sz*(.4+R());g.fillRect(R()*N,R()*N,s,s)}};
  const blotch=(n,cols,r1,r2,al)=>{for(let i=0;i<n;i++){g.globalAlpha=al;g.fillStyle=cols[R()*cols.length|0];const x=R()*N,y=R()*N,r=r1+R()*(r2-r1);for(const dx of[-N,0,N])for(const dy of[-N,0,N]){g.beginPath();g.arc(x+dx,y+dy,r,0,7);g.fill()}}g.globalAlpha=1};
  const glass=(x,y,w,h)=>{const gr=g.createLinearGradient(x,y,x+w*.4,y+h);gr.addColorStop(0,'#7f9fc0');gr.addColorStop(.45,'#33506f');gr.addColorStop(.55,'#4a6c8e');gr.addColorStop(1,'#1c2e45');fill(gr,x,y,w,h);k.fillStyle='#fff';k.fillRect(x,y,w,h)};
  const paint={
    flat(){fill('#fff')},
    asphalt(){fill('#55565c');blotch(90,['#4c4d52','#5c5d64','#515259'],4,22,.3);grain(4200,.14,1.5);g.strokeStyle='rgba(25,25,28,.45)';g.lineWidth=1;for(let i=0;i<5;i++){let x=R()*N,y=R()*N;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){x+=R()*26-13;y+=R()*26-13;g.lineTo(x,y)}g.stroke()}},
    pave(){fill('#8f8b85');for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=168+R()*26|0;fill(`rgb(${v},${v-5},${v-12})`,x*64+(y%2?32:0)+2,y*64+2,60,60);if(y%2&&x===3)fill(`rgb(${v},${v-5},${v-12})`,2-32,y*64+2,60,60)}grain(2600,.16)},
    grass(){fill('#5a8a39');blotch(160,['#4b7a2e','#6c9c42','#547f33','#7aa64b'],3,16,.45);for(let i=0;i<3600;i++){g.strokeStyle=['#6fa044','#47742a','#89b455','#3f6a26'][i%4];const x=R()*N,y=R()*N;g.beginPath();g.moveTo(x,y);g.lineTo(x+R()*4-2,y-3-R()*5);g.stroke()}},
    sand(){fill('#d9c291');blotch(80,['#cdb380','#e6d2a4'],5,22,.4);grain(6000,.22,1.2)},
    brick(){fill('#b8aa9c');for(let r=0;r<16;r++)for(let i=-1;i<5;i++){const x=i*60+(r%2)*30,y=r*16,v=R()*38|0;fill(`rgb(${150+v},${78+v*.6|0},${58+v*.4|0})`,x+1,y+1,57,13)}grain(2200,.18);fill('#d8d2c8',52,50,152,156);fill('#8a8278',52,206,152,8);glass(62,60,132,136);fill('#e8e4dc',124,60,8,136);fill('#e8e4dc',62,112,132,6)},
    flats(){fill('#ded8cd');blotch(50,['#d2cbbd','#e7e2d8'],8,30,.4);grain(1800,.1);fill('#c3bbae',0,232,N,24);fill('#9d968a',0,230,N,3);fill('#857d70',40,46,176,150);glass(48,54,160,134);fill('#5c564c',126,54,5,134);fill('#b7503f',34,32,188,14);fill('#6f675c',36,196,184,10)},
    tower(){fill('#9aa4b2');glass(6,10,118,212);glass(132,10,118,212);fill('#cfd6e0',0,228,N,6);fill('#68717f',0,234,N,22);fill('#aab3c0',0,118,N,3)},
    plaster(){fill('#e9e6df');blotch(120,['#dedad1','#f4f2ec','#e1ddd5'],6,30,.35);grain(3000,.1)},
    wood(){for(let i=0;i<8;i++){const v=R()*30|0;fill(`rgb(${146+v},${100+v*.7|0},${62+v*.4|0})`,0,i*32,N,31);fill('rgba(40,22,8,.55)',0,i*32+31,N,1);g.strokeStyle='rgba(70,40,18,.35)';for(let j=0;j<7;j++){const y=i*32+R()*30;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(80,y+R()*8-4,170,y+R()*8-4,N,y);g.stroke()}}},
    tile(){fill('#b9b4aa');for(let y=0;y<2;y++)for(let x=0;x<2;x++){fill((x+y)%2?'#e7e2d8':'#d5cfc2',x*128+2,y*128+2,124,124)}blotch(70,['#fff','#c4bdb0'],2,14,.18)},
    roof(){fill('#8f8d8a');blotch(90,['#7d7b78','#a09e9a','#84817c'],5,24,.4);grain(3000,.2);g.strokeStyle='rgba(40,40,40,.3)';g.strokeRect(0,0,N,N)},
    water(){fill('#2f7fa8');for(let i=0;i<420;i++){g.strokeStyle=R()<.5?'rgba(170,225,240,.4)':'rgba(10,55,95,.4)';g.lineWidth=1+R()*2;const x=R()*N,y=R()*N;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+9,y-5,x+18+R()*14,y);g.stroke()}k.fillStyle='#fff';k.fillRect(0,0,N,N)},
    signs(){const bg=['#141a3a','#b3202a','#0b5fa5','#d97a06','#8a1c7c','#1d1d22','#0f7a54','#1f3f8f'];g.textAlign='center';g.textBaseline='middle';for(let i=0;i<16;i++){const x=(i%2)*128,y=(i>>1)*32;fill(bg[i%8],x,y,128,32);fill('#ffd23b',x+3,y+27,122,2);g.fillStyle='#fff';let s=17;do{g.font=`900 ${s--}px sans-serif`}while(g.measureText(SIGNS[i]).width>120);g.fillText(SIGNS[i],x+64,y+15)}},
    goods(){fill('#3a2f28');for(let r=0;r<2;r++){let x=2;while(x<N-8){const w=14+R()*26,h=60+R()*46,hue=R()*360|0;fill(`hsl(${hue} 70% ${42+R()*22}%)`,x,r*128+118-h,w,h);fill('rgba(255,255,255,.8)',x+3,r*128+118-h*.62,w-6,h*.2);fill('rgba(0,0,0,.25)',x+w-3,r*128+118-h,3,h);x+=w+2}fill('#b98b5a',0,r*128+118,N,10)}},
    leaf(){fill('#3f6d2c');for(let i=0;i<1500;i++){g.fillStyle=['#55882f','#2f5a22','#6da23c','#427a2e','#88b84a'][i%5];g.save();g.translate(R()*N,R()*N);g.rotate(R()*6.3);g.beginPath();g.ellipse(0,0,7+R()*5,3+R()*2,0,0,7);g.fill();g.restore()}},
    cloth(){fill('#f2f2f2');for(let i=0;i<N;i+=3){fill('rgba(0,0,0,.07)',i,0,1,N);fill('rgba(0,0,0,.05)',0,i,N,1)}grain(1500,.08)},
    shopfront(){fill('#2d3038');glass(8,20,92,228);glass(108,20,50,236);glass(164,20,50,236);glass(222,20,30,228);fill('#c9ced6',108,140,106,6);fill('#c9ced6',160,20,3,236);fill('#4b505c',0,0,N,18);for(let i=0;i<9;i++){fill(`hsl(${R()*360} 55% 55%)`,16+(i%3)*28,150+(i/3|0)*28,20,22)}},
    metal(){const gr=g.createLinearGradient(0,0,N,0);for(let i=0;i<=8;i++)gr.addColorStop(i/8,i%2?'#cfd3d9':'#8f959e');fill(gr);grain(1500,.12)},
    marble(){fill('#e9e6e0');for(let i=0;i<26;i++){g.strokeStyle=`rgba(120,115,110,${.15+R()*.25})`;g.lineWidth=.6+R()*1.6;let x=R()*N,y=R()*N;g.beginPath();g.moveTo(x,y);for(let j=0;j<8;j++){x+=R()*50-18;y+=R()*34-17;g.lineTo(x,y)}g.stroke()}}
  };
  names.forEach((n,i)=>{g.clearRect(0,0,N,N);k.fillStyle='#000';k.fillRect(0,0,N,N);paint[n]();const px=g.getImageData(0,0,N,N).data,mask=k.getImageData(0,0,N,N).data;for(let p=0;p<N*N;p++){const o=(i*N*N+p)*4;data[o]=px[p*4];data[o+1]=px[p*4+1];data[o+2]=px[p*4+2];data[o+3]=mask[p*4]}});
  return{N,count:names.length,data}
}
// ---------- mesh builder ----------
// vertex: position, normal, colour, texture uv, layer, gloss, glow, bone, paint slot
class Mesh{
  constructor(){this.p=[];this.s={layer:0,gloss:0,glow:0,bone:0,paint:0}}
  set(o){Object.assign(this.s,{layer:0,gloss:0,glow:0,paint:0},o);return this}
  vert(x,y,z,nx,ny,nz,c,u,v){const s=this.s;this.p.push(x,y,z,nx,ny,nz,c[0],c[1],c[2],u,v,s.layer,s.gloss,s.glow,s.bone,s.paint)}
  tri(a,b,d,c,n,ta,tb,td){c=col(c);if(!n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(...n)||1;n=[n[0]/l,n[1]/l,n[2]/l]}
    const T=TILE[this.s.layer],uv=(p,t)=>t||(Math.abs(n[1])>.7?[p[0]/T[0],p[2]/T[1]]:Math.abs(n[0])>Math.abs(n[2])?[p[2]/T[0],-p[1]/T[1]]:[p[0]/T[0],-p[1]/T[1]]);
    for(const[p,t]of[[a,ta],[b,tb],[d,td]]){const q=uv(p,t);this.vert(p[0],p[1],p[2],n[0],n[1],n[2],c,q[0],q[1])}}
  quad(a,b,c,d,k,n,uv){this.tri(a,b,c,k,n,uv&&uv[0],uv&&uv[1],uv&&uv[2]);this.tri(a,c,d,k,n,uv&&uv[0],uv&&uv[2],uv&&uv[3])}
  // box centred at x,z standing from y up to y+h; textures follow its own faces
  box(x,y,z,w,h,d,c,yaw=0,skip=''){const cs=Math.cos(yaw),sn=Math.sin(yaw),T=TILE[this.s.layer];
    const P=(i,j,k)=>{const lx=i*w/2,lz=k*d/2;return[x+lx*cs+lz*sn,y+j*h,z-lx*sn+lz*cs]};
    const face=(a,b,cc,dd,len,ht)=>{const u=len/T[0],v=ht/T[1];this.quad(a,b,cc,dd,c,null,[[0,v],[u,v],[u,0],[0,0]])};
    face(P(-1,0,1),P(1,0,1),P(1,1,1),P(-1,1,1),w,h);face(P(1,0,-1),P(-1,0,-1),P(-1,1,-1),P(1,1,-1),w,h);
    face(P(1,0,1),P(1,0,-1),P(1,1,-1),P(1,1,1),d,h);face(P(-1,0,-1),P(-1,0,1),P(-1,1,1),P(-1,1,-1),d,h);
    if(!skip.includes('t'))face(P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),w,d);if(!skip.includes('b'))face(P(-1,0,-1),P(1,0,-1),P(1,0,1),P(-1,0,1),w,d)}
  flat(x,y,z,w,d,c){this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,[0,1,0])}
  // smooth surface through rings of points (all rings the same length, closed loops)
  skin(rings,colors,capA=true,capB=true){const n=rings[0].length,m=rings.length,N=rings.map(r=>r.map(()=>[0,0,0]));
    const idx=(i,j)=>rings[i][(j+n)%n];
    for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const a=idx(i,j),b=idx(i,j+1),c=idx(i+1,j+1),d=idx(i+1,j);
      const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2];const f=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];
      for(const[p,q]of[[i,j],[i,(j+1)%n],[i+1,(j+1)%n],[i+1,j]])for(let k=0;k<3;k++)N[p][q][k]+=f[k]}
    // make normals point away from the middle
    let out=0;for(let i=0;i<m;i++){let cx=0,cy=0,cz=0;for(const p of rings[i]){cx+=p[0]/n;cy+=p[1]/n;cz+=p[2]/n}for(let j=0;j<n;j++){const p=rings[i][j],q=N[i][j];out+=q[0]*(p[0]-cx)+q[1]*(p[1]-cy)+q[2]*(p[2]-cz)}}
    const sg=out<0?-1:1;for(const r of N)for(const q of r){const l=(Math.hypot(...q)||1)*sg;q[0]/=l;q[1]/=l;q[2]/=l}
    const base={...this.s};
    for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){let k=typeof colors==='function'?colors(i,j):colors;if(k&&k.c!==undefined){Object.assign(this.s,{layer:0,gloss:0,glow:0,paint:0},k);k=k.c}else Object.assign(this.s,base);k=col(k);
      for(const[p,q]of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const Q=q%n,v=rings[p][Q],nn=N[p][Q];this.vert(v[0],v[1],v[2],nn[0],nn[1],nn[2],k,q/n*2,p/(m-1)*2)}}
    Object.assign(this.s,base);
    for(const[on,i,i2]of[[capA,0,1],[capB,m-1,m-2]]){if(!on)continue;const r=rings[i],c=[0,0,0],c2=[0,0,0];for(let j=0;j<n;j++)for(let k=0;k<3;k++){c[k]+=r[j][k]/n;c2[k]+=rings[i2][j][k]/n}
      const d=[c[0]-c2[0],c[1]-c2[1],c[2]-c2[2]],l=Math.hypot(...d)||1,nn=[d[0]/l,d[1]/l,d[2]/l];let k=typeof colors==='function'?colors(i?m-2:0,0):colors;if(k&&k.c!==undefined){Object.assign(this.s,{layer:0,gloss:0,glow:0,paint:0},k);k=k.c}
      for(let j=0;j<n;j++)this.tri(c,r[j],r[(j+1)%n],k,nn);Object.assign(this.s,base)}}
  // upright tube made of ellipses: [y, radiusX, radiusZ, centreX, centreZ]
  lathe(list,c,n=10,squash=1,capA=true,capB=true){this.skin(list.map(([y,rx,rz=rx,cx=0,cz=0])=>Array.from({length:n},(_,i)=>{const a=i/n*6.28318,u=Math.cos(a),w=Math.sin(a);return[cx+Math.sign(u)*Math.pow(Math.abs(u),squash)*rx,y,cz+Math.sign(w)*Math.pow(Math.abs(w),squash)*rz]})),c,capA,capB)}
  // cylinder or cone; axis y stands on y, axis x or z is centred on the point
  cyl(x,y,z,r1,r2,h,c,n=10,axis='y'){const ring=(t,r)=>Array.from({length:n},(_,i)=>{const a=i/n*6.28318,u=Math.cos(a)*r,w=Math.sin(a)*r;return axis==='y'?[x+u,y+t*h,z+w]:axis==='x'?[x+(t-.5)*h,y+u,z+w]:[x+w,y+u,z+(t-.5)*h]});
    const a=ring(0,r1),b=ring(1,r2);for(let i=0;i<n;i++){const j=(i+1)%n,m=(i+.5)/n*6.28318,u=Math.cos(m),w=Math.sin(m),s=(r1-r2)/h,q=axis==='y'?[u,s,w]:axis==='x'?[s,u,w]:[w,u,s],l=Math.hypot(...q);this.quad(a[i],a[j],b[j],b[i],c,[q[0]/l,q[1]/l,q[2]/l])}
    const e=axis==='y'?[0,1,0]:axis==='x'?[1,0,0]:[0,0,1],f=[-e[0],-e[1],-e[2]],C=t=>axis==='y'?[x,y+t*h,z]:axis==='x'?[x+(t-.5)*h,y,z]:[x,y,z+(t-.5)*h];
    for(let i=0;i<n;i++){const j=(i+1)%n;if(r1>0)this.tri(C(0),a[j],a[i],c,f);if(r2>0)this.tri(C(1),b[i],b[j],c,e)}}
  // ellipsoid, optionally bumpy for foliage
  ball(x,y,z,rx,c,n=9,ry=rx,rz=rx,rough=0){const m=Math.max(4,n*2/3|0),P=[];for(let j=0;j<=m;j++){const b=j/m*3.14159-1.5708,r=[];for(let i=0;i<n;i++){const a=i/n*6.28318,k=1+rough*(Math.sin(i*12.9+j*7.7+x)*.5);r.push([x+Math.cos(a)*Math.cos(b)*rx*k,y+Math.sin(b)*ry*k,z+Math.sin(a)*Math.cos(b)*rz*k])}P.push(r)}this.skin(P,c,false,false)}
}
// ---------- renderer ----------
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec2 t;layout(location=4)in vec4 e;layout(location=5)in float slot;
uniform mat4 vp,sv,bones[14];uniform vec3 paint[5];
out vec3 vC,vW,vN;out vec3 vT;out vec4 vS;out float vG,vGlow;
void main(){mat4 B=bones[int(e.w+.5)];vec4 w=B*vec4(p,1.);vec3 N=normalize(mat3(B)*n);int s=int(slot+.5);vC=s>0?paint[s]*c:c;vW=w.xyz;vN=N;vT=vec3(t,e.x);vG=e.y/255.;vGlow=e.z/255.;vS=sv*vec4(w.xyz+N*.09,1.);gl_Position=vp*w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;
in vec3 vC,vW,vN;in vec3 vT;in vec4 vS;in float vG,vGlow;out vec4 o;
uniform sampler2DArray tex;uniform sampler2DShadow shadow;uniform vec3 eye,sunDir,sunCol,upCol,downCol,fogCol,skyCol,tint;uniform float far,night,alpha,wet,texel,time,shadowOn;
float hash(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5453);}
void main(){vec2 uv=vT.xy;int layer=int(vT.z+.5);if(layer==12)uv+=vec2(sin(time*.6+vW.z*.2)*.02,time*.025);
vec4 tx=texture(tex,vec3(uv,float(layer)));vec3 base=tx.rgb*vC*tint;base*=base;
vec3 N=normalize(vN);vec3 V=normalize(eye-vW);if(!gl_FrontFacing&&dot(N,V)<0.)N=-N;
float glass=tx.a;float gloss=max(vG,glass*.75);
if(layer==12){float k=.06*(1.-smoothstep(15.,70.,distance(vW,eye)));N=normalize(N+vec3(sin(vW.x*.9+sin(vW.z*.31)*2.+time*1.7)*k,0.,cos(vW.z*1.1+sin(vW.x*.23)*2.+time*1.3)*k));gloss=.8;}
float wetK=wet*step(.9,N.y);gloss=max(gloss,wetK*.55);base*=1.-wetK*.35;
float sh=1.;vec3 s=vS.xyz/vS.w*.5+.5;
if(shadowOn>.5&&s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.){float a=0.;for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2)a+=texture(shadow,vec3(s.xy+vec2(i,j)*texel*.8,s.z-.0012));a=a*.25;vec2 q=abs(s.xy-.5)*2.;sh=mix(a,1.,smoothstep(.8,1.,max(q.x,q.y)));}
float d=max(dot(N,sunDir),0.)*sh;vec3 amb=mix(downCol,upCol,N.y*.5+.5);vec3 colr=base*(sunCol*d+amb);
if(gloss>.01){vec3 R=reflect(-V,N);float fr=.05+.95*pow(1.-max(dot(N,V),0.),4.);vec3 env=mix(downCol*.7,skyCol,smoothstep(-.15,.5,R.y));
colr=mix(colr,env,clamp(fr*gloss+gloss*.07,0.,.85));colr+=sunCol*pow(max(dot(R,sunDir),0.),90.)*gloss*sh*1.5;}
if(night>0.){if(glass>.6&&layer!=12){float on=step(.56,hash(floor(vT.xy+vec2(.003))+floor(vW.xz*.05)));colr+=vec3(1.,.72,.36)*on*night*.85;}
colr+=base*vGlow*night*(layer==13?1.1:3.2);}
if(vGlow>.99)colr=base*1.6;
float dist=distance(vW,eye);float f=clamp((dist-far*.28)/(far*.72),0.,1.);colr=mix(colr,fogCol,f*f*(3.-2.*f));
colr=(colr*(2.51*colr+.03))/(colr*(2.43*colr+.59)+.14);o=vec4(sqrt(clamp(colr,0.,1.)),alpha);}`;
const SVS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=4)in vec4 e;uniform mat4 sv,bones[14];void main(){gl_Position=sv*(bones[int(e.w+.5)]*vec4(p,1.));}`;
const SFS=`#version 300 es
precision mediump float;void main(){}`;
const KVS=`#version 300 es
layout(location=0)in vec2 p;out vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}`;
const KFS=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform mat4 inv;uniform vec3 top,hor,sunDir,sunCol;uniform float night,time,cloud;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 a=inv*vec4(q,1.,1.);vec3 d=normalize(a.xyz/a.w);float up=max(d.y,0.);vec3 c=mix(hor,top,pow(up,.55));
float s=max(dot(d,sunDir),0.);c+=sunCol*(pow(s,800.)*6.+pow(s,24.)*.22+pow(s,4.)*.06);
if(night>.01){vec2 g=d.xz/(d.y+.25)*240.;float st=step(.996,h(floor(g)))*smoothstep(.5,.1,length(fract(g)-.5))*step(.02,d.y);c+=st*night*(.5+.5*sin(time*2.+h(floor(g))*40.))*.7;}
if(d.y>0.02){vec2 p=d.xz/(d.y+.12)*1.5+vec2(time*.012,0.);float n=noise(p)*.55+noise(p*2.1)*.28+noise(p*4.3)*.17;float k=smoothstep(1.-cloud-.18,1.-cloud+.22,n)*smoothstep(.02,.2,d.y);
vec3 cc=mix(hor*1.15,sunCol*.55+top*.5,smoothstep(.4,.9,n));c=mix(c,cc,k*.9);}
c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);o=vec4(sqrt(clamp(c,0.,1.)),1.);}`;
function inverse(m){const o=new Float32Array(16),a=m;const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];
  const det=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
  o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*det;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*det;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*det;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*det;o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*det;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*det;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*det;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*det;o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*det;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*det;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*det;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*det;o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*det;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*det;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*det;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*det;return o}
function Renderer(canvas){
  const gl=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return{p,u}};
  const main=prog(VS,FS),shad=prog(SVS,SFS),sky=prog(KVS,KFS);
  const T=textures(),tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,T.N,T.N,T.count,0,gl.RGBA,gl.UNSIGNED_BYTE,T.data);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
  let SZ=0,sTex=null;const fbo=gl.createFramebuffer();
  function shadowSize(n){if(n===SZ)return;SZ=n;if(sTex)gl.deleteTexture(sTex);gl.activeTexture(gl.TEXTURE1);sTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,n,n,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sTex,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  const quad=gl.createVertexArray();gl.bindVertexArray(quad);const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  const one=new Float32Array(16*14);for(let i=0;i<14;i++)one.set(M.id(),i*16);const paint0=new Float32Array(15).fill(1);
  let cur=null,SV=M.id(),inShadow=false;
  const R={gl,tris:0,
    upload(mesh){const n=mesh.p.length/16,buf=new ArrayBuffer(n*32),f=new Float32Array(buf),b=new Int8Array(buf),u=new Uint8Array(buf),P=mesh.p;
      for(let i=0;i<n;i++){const s=i*16,o=i*32,w=i*8;f[w]=P[s];f[w+1]=P[s+1];f[w+2]=P[s+2];b[o+12]=P[s+3]*127;b[o+13]=P[s+4]*127;b[o+14]=P[s+5]*127;u[o+16]=P[s+6]*255;u[o+17]=P[s+7]*255;u[o+18]=P[s+8]*255;u[o+19]=P[s+15];f[w+5]=P[s+9];f[w+6]=P[s+10];u[o+28]=P[s+11];u[o+29]=P[s+12]*255;u[o+30]=P[s+13]*255;u[o+31]=P[s+14]}
      const vao=gl.createVertexArray();gl.bindVertexArray(vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);
      for(const[i,sz,type,norm,off]of[[0,3,gl.FLOAT,false,0],[1,3,gl.BYTE,true,12],[2,3,gl.UNSIGNED_BYTE,true,16],[5,1,gl.UNSIGNED_BYTE,false,19],[3,2,gl.FLOAT,false,20],[4,4,gl.UNSIGNED_BYTE,false,28]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,sz,type,norm,32,off)}
      gl.bindVertexArray(null);return{vao,n}},
    shadowBegin(center,sun,half,size){shadowSize(size);const step=half*2/size,cx=Math.round(center[0]/step)*step,cz=Math.round(center[2]/step)*step,c=[cx,0,cz];
      SV=M.mul(M.ortho(-half,half,-half,half,1,260),M.look([c[0]+sun[0]*120,c[1]+sun[1]*120,c[2]+sun[2]*120],c));
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,size,size);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(shad.p);gl.uniformMatrix4fv(shad.u.sv,false,SV);cur=shad;inShadow=true},
    begin(vp,env){inShadow=false;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);gl.useProgram(sky.p);gl.bindVertexArray(quad);const k=sky.u;gl.uniformMatrix4fv(k.inv,false,inverse(env.skyVP));gl.uniform3fv(k.top,env.top);gl.uniform3fv(k.hor,env.hor);gl.uniform3fv(k.sunDir,env.sun);gl.uniform3fv(k.sunCol,env.sunCol);gl.uniform1f(k.night,env.night);gl.uniform1f(k.time,env.time);gl.uniform1f(k.cloud,env.cloud);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);gl.useProgram(main.p);cur=main;const u=main.u;gl.uniformMatrix4fv(u.vp,false,vp);gl.uniformMatrix4fv(u.sv,false,SV);gl.uniform1i(u.tex,0);gl.uniform1i(u.shadow,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sTex);
      gl.uniform3fv(u.eye,env.eye);gl.uniform3fv(u.sunDir,env.sun);gl.uniform3fv(u.sunCol,env.light);gl.uniform3fv(u.upCol,env.up);gl.uniform3fv(u.downCol,env.down);gl.uniform3fv(u.fogCol,env.hor);gl.uniform3fv(u.skyCol,env.mid);gl.uniform1f(u.far,env.far);gl.uniform1f(u.night,env.night);gl.uniform1f(u.wet,env.wet);gl.uniform1f(u.time,env.time);gl.uniform1f(u.texel,1/(SZ||1024));gl.uniform1f(u.shadowOn,env.shadows?1:0);gl.uniform1f(u.alpha,1);gl.uniform3f(u.tint,1,1,1)},
    // draw a mesh; bones = one matrix (placing it) or 14 packed matrices (moving parts)
    draw(o,bones,paint,alpha,tint){gl.bindVertexArray(o.vao);let b=one;if(bones){if(bones.length===16){b=R.scratch;for(let i=0;i<14;i++)b.set(bones,i*16)}else b=bones}gl.uniformMatrix4fv(cur.u.bones,false,b);
      if(!inShadow){gl.uniform3fv(cur.u.paint,paint||paint0);gl.uniform3fv(cur.u.tint,tint||[1,1,1]);if(alpha!==undefined){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(cur.u.alpha,alpha)}}
      gl.drawArrays(gl.TRIANGLES,0,o.n);R.tris+=o.n/3;if(alpha!==undefined&&!inShadow){gl.disable(gl.BLEND);gl.depthMask(true);gl.uniform1f(cur.u.alpha,1)}},
    scratch:new Float32Array(16*14)
  };
  shadowSize(1024);return R
}
return{rgb,col,M,Mesh,Renderer,L,TILE,SIGNS}
})();
