// city3d.js: a small WebGL engine and open city made for CyberCraft Games (no external libraries).
// It is shared: new 3D games can reuse the engine, city, vehicles and people.
const C3=(()=>{
'use strict';
const rgb=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
// ---------- matrices (column major) ----------
const M={
  mul(a,b,o=new Float32Array(16)){for(let c=0;c<4;c++){const b0=b[c*4],b1=b[c*4+1],b2=b[c*4+2],b3=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*b0+a[4+r]*b1+a[8+r]*b2+a[12+r]*b3}return o},
  persp(fov,asp,n,f){const t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o},
  look(e,c){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2],l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;let xx=zz,xz=-zx;l=Math.hypot(xx,xz)||1;xx/=l;xz/=l;const yx=zy*xz,yy=zz*xx-zx*xz,yz=-zy*xx;
    return new Float32Array([xx,yx,zx,0,0,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])},
  // translate, then turn (yaw), then tip (pitch about x), then roll (about z), then scale
  trs(x,y,z,yaw=0,pit=0,rol=0,s=1){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),cr=Math.cos(rol),sr=Math.sin(rol);
    return new Float32Array([(cy*cr+sy*sp*sr)*s,(cp*sr)*s,(-sy*cr+cy*sp*sr)*s,0,(-cy*sr+sy*sp*cr)*s,(cp*cr)*s,(sy*sr+cy*sp*cr)*s,0,(sy*cp)*s,(-sp)*s,(cy*cp)*s,0,x,y,z,1])}
};
// ---------- mesh builder: position, normal, colour ----------
class Mesh{
  constructor(){this.v=[]}
  tri(a,b,c,col,n){if(!n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(...n)||1;n=[n[0]/l,n[1]/l,n[2]/l]}
    for(const p of[a,b,c])this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],col[0],col[1],col[2])}
  quad(a,b,c,d,col,n){this.tri(a,b,c,col,n);this.tri(a,c,d,col,n)}
  // box centred at x,z, standing from y to y+h
  box(x,y,z,w,h,d,col,yaw=0){const c=typeof col==='string'?rgb(col):col,cs=Math.cos(yaw),sn=Math.sin(yaw);
    const P=(i,j,k)=>{const lx=i*w/2,lz=k*d/2;return[x+lx*cs+lz*sn,y+j*h,z-lx*sn+lz*cs]};
    this.quad(P(-1,0,1),P(1,0,1),P(1,1,1),P(-1,1,1),c);this.quad(P(1,0,-1),P(-1,0,-1),P(-1,1,-1),P(1,1,-1),c);
    this.quad(P(1,0,1),P(1,0,-1),P(1,1,-1),P(1,1,1),c);this.quad(P(-1,0,-1),P(-1,0,1),P(-1,1,1),P(-1,1,-1),c);
    this.quad(P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),c);this.quad(P(-1,0,-1),P(1,0,-1),P(1,0,1),P(-1,0,1),c)}
  flat(x,y,z,w,d,col){const c=typeof col==='string'?rgb(col):col;this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,[0,1,0])}
  // cylinder or cone; axis 'y' stands on y, axis 'x' or 'z' is centred on the point
  cyl(x,y,z,r1,r2,h,col,n=8,axis='y'){const c=typeof col==='string'?rgb(col):col;
    const P=(a,t,r)=>{const u=Math.cos(a)*r,w=Math.sin(a)*r;return axis==='y'?[x+u,y+t*h,z+w]:axis==='x'?[x+(t-.5)*h,y+u,z+w]:[x+w,y+u,z+(t-.5)*h]};
    for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;
      const q=[P(a,0,r1),P(b,0,r1),P(b,1,r2),P(a,1,r2)],m=(a+b)/2,u=Math.cos(m),w=Math.sin(m),nn=axis==='y'?[u,(r1-r2)/h,w]:axis==='x'?[0,u,w]:[w,u,0],l=Math.hypot(...nn),N=[nn[0]/l,nn[1]/l,nn[2]/l];
      this.quad(q[0],q[1],q[2],q[3],c,N);
      const e0=axis==='y'?[0,-1,0]:axis==='x'?[-1,0,0]:[0,0,-1],e1=[-e0[0],-e0[1],-e0[2]];
      if(r1>0)this.tri(P(0,0,0),P(b,0,r1),P(a,0,r1),c,e0);if(r2>0)this.tri(P(0,1,0),P(a,1,r2),P(b,1,r2),c,e1)}}
  ball(x,y,z,r,col,n=7,sy=1){const c=typeof col==='string'?rgb(col):col,m=5;
    const P=(i,j)=>{const a=i/n*6.2832,b=j/m*3.1416-1.5708;return[x+Math.cos(a)*Math.cos(b)*r,y+Math.sin(b)*r*sy,z+Math.sin(a)*Math.cos(b)*r]};
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=P(i,j),b=P(i+1,j),d=P(i+1,j+1),e=P(i,j+1);
      const N=p=>{const q=[p[0]-x,(p[1]-y)/sy,p[2]-z],l=Math.hypot(...q);return[q[0]/l,q[1]/l,q[2]/l]};
      const push=(p)=>{const k=N(p);this.v.push(p[0],p[1],p[2],k[0],k[1],k[2],c[0],c[1],c[2])};[a,b,d,a,d,e].forEach(push)}}
}
// ---------- renderer ----------
function Renderer(canvas){
  const gl=canvas.getContext('webgl',{antialias:true,powerPreference:'high-performance'});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p};
  const main=prog(`attribute vec3 p,n,c;uniform mat4 vp,m;uniform vec3 eye,tint;uniform float far;varying vec3 col;varying float fog;
    void main(){vec4 w=m*vec4(p,1.);vec3 N=normalize((m*vec4(n,0.)).xyz);float sun=max(dot(N,normalize(vec3(.45,.8,.35))),0.);
    vec3 amb=mix(vec3(.40,.35,.36),vec3(.50,.55,.69),N.y*.5+.5);col=c*tint*(amb+vec3(.56,.50,.40)*sun);
    float d=distance(w.xyz,eye);fog=clamp((d-far*.45)/(far*.55),0.,1.);gl_Position=vp*w;}`,
   `precision mediump float;uniform float alpha;varying vec3 col;varying float fog;void main(){gl_FragColor=vec4(mix(col,vec3(.74,.87,.98),fog),alpha);}`);
  const sky=prog(`attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}`,
   `precision mediump float;varying vec2 q;uniform float hz;uniform vec2 sun;uniform float asp;void main(){float t=clamp((q.y-hz)*1.1,0.,1.);vec3 c=mix(vec3(.74,.87,.98),vec3(.22,.50,.93),t);
    float d=length((q-sun)*vec2(asp,1.));c=mix(c,vec3(1.,.95,.72),smoothstep(.11,.085,d));c+=vec3(.25,.2,.08)*smoothstep(.5,0.,d);gl_FragColor=vec4(c,1.);}`);
  const loc={p:gl.getAttribLocation(main,'p'),n:gl.getAttribLocation(main,'n'),c:gl.getAttribLocation(main,'c')},U={};
  ['vp','m','eye','tint','far','alpha'].forEach(k=>U[k]=gl.getUniformLocation(main,k));
  const skyP=gl.getAttribLocation(sky,'p'),hz=gl.getUniformLocation(sky,'hz'),sunU=gl.getUniformLocation(sky,'sun'),aspU=gl.getUniformLocation(sky,'asp');
  const skyBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const I=M.trs(0,0,0);let VP;
  return{gl,
    upload(mesh){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.v),gl.STATIC_DRAW);return{b,n:mesh.v.length/9}},
    begin(vp,eye,far,horizon,sunPos){VP=vp;gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(sky);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);
      for(let i=0;i<3;i++)gl.disableVertexAttribArray(i);gl.enableVertexAttribArray(skyP);gl.vertexAttribPointer(skyP,2,gl.FLOAT,false,0,0);
      gl.uniform1f(hz,horizon);gl.uniform2f(sunU,sunPos[0],sunPos[1]);gl.uniform1f(aspU,canvas.width/canvas.height);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);gl.useProgram(main);gl.uniformMatrix4fv(U.vp,false,vp);gl.uniform3fv(U.eye,eye);gl.uniform1f(U.far,far);gl.uniform1f(U.alpha,1);gl.uniform3f(U.tint,1,1,1)},
    draw(o,m,tint,alpha){gl.bindBuffer(gl.ARRAY_BUFFER,o.b);for(const[a,off]of[[loc.p,0],[loc.n,12],[loc.c,24]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,off)}
      gl.uniformMatrix4fv(U.m,false,m||I);gl.uniform3fv(U.tint,tint||[1,1,1]);
      if(alpha!==undefined){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(U.alpha,alpha)}
      gl.drawArrays(gl.TRIANGLES,0,o.n);
      if(alpha!==undefined){gl.disable(gl.BLEND);gl.depthMask(true);gl.uniform1f(U.alpha,1)}}
  };
}
// ---------- the open city ----------
const ROADS=[-144,-72,0,72,144],BLOCKS=[-108,-36,36,108],LIMIT=178;
function City(seed=11){
  let a=seed;const rnd=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const pick=l=>l[rnd()*l.length|0];
  const CH=60,chunks=new Map(),boxes=[],circles=[],map=[];
  const at=(x,z)=>{const k=Math.floor(x/CH)+','+Math.floor(z/CH);let c=chunks.get(k);if(!c){c={m:new Mesh(),x:(Math.floor(x/CH)+.5)*CH,z:(Math.floor(z/CH)+.5)*CH};chunks.set(k,c)}return c.m};
  const solid=(x,z,w,d,h)=>boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h});
  const rect=(x,z,w,d,col)=>map.push([x,z,w,d,col]);
  function building(x,z,w,d,h,col,opt={}){const m=at(x,z);m.box(x,0,z,w,h,d,col);m.box(x,h,z,w+.6,.5,d+.6,opt.roof||'#5b6072');m.box(x,0,z,w+.24,1,d+.24,'#6d7285');
    if(rnd()<.6)m.box(x+w*.2,h+.5,z-d*.15,w*.3,1.4,d*.3,'#8d93a6');
    const glass=['#2d4f7c','#386394','#264366'];
    for(let y=2.1;y<h-1.3;y+=2.7){for(let i=-w/2+1.7;i<=w/2-1.5;i+=2.6){for(const s of[1,-1]){const c=rgb(rnd()<.18?'#ffe39a':pick(glass)),Z=z+s*(d/2+.04);m.quad([x+i-.75*s,y,Z],[x+i+.75*s,y,Z],[x+i+.75*s,y+1.5,Z],[x+i-.75*s,y+1.5,Z],c,[0,0,s])}}
      for(let i=-d/2+1.7;i<=d/2-1.5;i+=2.6){for(const s of[1,-1]){const c=rgb(rnd()<.18?'#ffe39a':pick(glass)),X=x+s*(w/2+.04);m.quad([X,y,z+i+.75*s],[X,y,z+i-.75*s],[X,y+1.5,z+i-.75*s],[X,y+1.5,z+i+.75*s],c,[s,0,0])}}}
    solid(x,z,w,d,h);rect(x,z,w,d,'#8a90ab')}
  function tree(x,z,s=1){const m=at(x,z),kind=rnd();circles.push({x,z,r:.55*s});
    if(kind<.22){m.cyl(x,0,z,.28*s,.18*s,4.6*s,'#8a6a42',6);for(let i=0;i<6;i++){const a=i*1.047+rnd(),X=Math.cos(a),Z=Math.sin(a),y=4.6*s;m.tri([x,y+.2,z],[x+X*2.4*s-Z*.6,y-.5,z+Z*2.4*s+X*.6],[x+X*2.4*s+Z*.6,y-.5,z+Z*2.4*s-X*.6],rgb('#2f9e49'),[0,1,0]);m.tri([x,y+.2,z],[x+X*2.4*s+Z*.6,y-.5,z+Z*2.4*s-X*.6],[x+X*2.4*s-Z*.6,y-.5,z+Z*2.4*s+X*.6],rgb('#247d39'),[0,1,0])}}
    else if(kind<.55){m.cyl(x,0,z,.3*s,.24*s,1.6*s,'#6b4a2c',6);const g=pick(['#1f7a45','#2a8c4a','#186a3c']);m.cyl(x,1.4*s,z,1.7*s,0,2.4*s,g,7);m.cyl(x,2.8*s,z,1.3*s,0,2.2*s,g,7)}
    else{m.cyl(x,0,z,.32*s,.22*s,2.2*s,'#6b4a2c',6);const g=pick(['#3da04b','#56b04a','#2f8c55','#7fae35']);m.ball(x,3.2*s,z,1.7*s,g,7,.85);m.ball(x+.9*s,2.6*s,z+.4*s,1*s,g,6);m.ball(x-.8*s,2.8*s,z-.5*s,1.1*s,g,6)}}
  function lamp(x,z){const m=at(x,z);m.cyl(x,0,z,.14,.1,5,'#4a4f63',6);m.box(x,5,z,.7,.25,.7,'#ffe9a8');circles.push({x,z,r:.25})}
  function bench(x,z,yaw=0){const m=at(x,z);m.box(x,.45,z,2.2,.15,.7,'#a9713f',yaw);m.box(x-Math.sin(yaw)*.35,.6,z-Math.cos(yaw)*.35,2.2,.6,.12,'#a9713f',yaw);m.box(x,0,z,1.8,.45,.15,'#3c4050',yaw);circles.push({x,z,r:.8})}
  function stall(x,z,col){const m=at(x,z);m.box(x,0,z,4,1.1,2.2,'#b98552');for(const i of[-1.9,1.9])for(const k of[-1,1])m.cyl(x+i,0,z+k,.08,.08,2.8,'#ddd',5);
    for(let i=0;i<5;i++)m.box(x-1.76+i*.88,2.8,z,.88,.25,2.8,i%2?'#ffffff':col);for(let i=0;i<4;i++)m.ball(x-1.3+i*.85,1.35,z,.28,pick(['#ff8a2b','#ffd23b','#e5484d','#7ac74f']),6);solid(x,z,4,2.2,3)}
  // ground, roads, markings, pavements
  for(let x=-240;x<240;x+=CH)for(let z=-240;z<240;z+=CH)at(x+1,z+1).flat(x+CH/2,0,z+CH/2,CH,CH,'#62ad58');
  for(const r of ROADS){for(let s=-151;s<151;s+=12){const len=Math.min(12,151-s),c=s+len/2;at(r,c).flat(r,.03,c,14,len,'#474b5c');at(c,r).flat(c,.032,r,len,14,'#474b5c')}rect(r,0,14,302,'#3d4154');rect(0,r,302,14,'#3d4154')}
  for(const r of ROADS)for(let s=-142;s<142;s+=6){if(ROADS.some(q=>Math.abs(s+1.5-q)<10))continue;at(r,s).flat(r,.06,s+1.5,.3,3,'#f6f1c8');at(s,r).flat(s+1.5,.062,r,3,.3,'#f6f1c8')}
  for(const x of ROADS)for(const z of ROADS)for(let i=-5.4;i<=5.4;i+=1.8){const m=at(x,z);for(const s of[-9,9]){if(Math.abs(z+s)<150)m.flat(x+i,.065,z+s,.9,2.4,'#eef0f8');if(Math.abs(x+s)<150)m.flat(x+s,.067,z+i,2.4,.9,'#eef0f8')}}
  for(const bx of BLOCKS)for(const bz of BLOCKS){const m=at(bx,bz);for(const s of[-27,27]){m.box(bx,0,bz+s,58,.12,4,'#c9c4bb');m.box(bx+s,0,bz,4,.13,50,'#c9c4bb')}
    for(let i=-20;i<=20;i+=20){lamp(bx+i,bz+28.3);lamp(bx+i,bz-28.3);lamp(bx+28.3,bz+i+10);lamp(bx-28.3,bz+i-10)}}
  const walls=['#ff9f7a','#f2c14e','#7fc8f8','#b9a7ff','#8fd9a8','#ff8fab','#f4efe6','#d9a47c','#6fb7b0'];
  const special={'1,1':'studio','2,1':'park','1,2':'shop','2,2':'food','0,0':'range','3,3':'ground','3,0':'showroom','0,3':'lake'};
  const places={};
  BLOCKS.forEach((bx,i)=>BLOCKS.forEach((bz,j)=>{const kind=special[i+','+j],m=at(bx,bz);
    const floor=(col)=>{for(const dx of[-12.5,12.5])for(const dz of[-12.5,12.5])at(bx+dx,bz+dz).flat(bx+dx,.05,bz+dz,25,25,col);rect(bx,bz,50,50,col)};
    if(kind==='studio'){floor('#bfae96');for(let i=-22;i<=22;i+=4)for(let k=-6;k<=22;k+=4)if(((i+k)/4&1)===0)m.flat(bx+i,.07,bz+k,4,4,'#cdbda4');
      for(const s of[-1,1]){m.flat(bx+s*18.5,.09,bz+7,9,34,'#6fbf5c');m.box(bx+s*13.4,.1,bz+7,.5,.5,34,'#8d6e52');for(let k=-8;k<=22;k+=3)m.ball(bx+s*13.4,.85,bz+k,.5,k%2?'#2f9e49':'#47ae52',6);solid(bx+s*13.4,bz+7,.6,34,.9)}building(bx,bz-15,24,12,9,'#6a4cff',{roof:'#ff2bd6'});
      m.box(bx,0,bz-8.8,3,3.6,.3,'#23253d');m.box(bx,4.4,bz-8.7,11,2,.4,'#111325');m.box(bx-3.4,4.9,bz-8.4,1.6,1,.2,'#ff3b4e');for(let k=0;k<4;k++)m.box(bx-.9+k*1.5,5,bz-8.45,1,.8,.1,'#00e5ff');
      m.flat(bx,.08,bz-5,5,5,'#ff2bd6');for(const dx of[-21,21])for(const dz of[-21,-8,6,20])tree(bx+dx,bz+dz,.9);places.studio={name:'My Studio',x:bx,z:bz-5}}
    else if(kind==='park'){floor('#6fbf5c');m.flat(bx,.08,bz,6,50,'#e2d3a8');m.flat(bx,.082,bz,50,6,'#e2d3a8');
      m.cyl(bx,0,bz,5,5,.7,'#b9bccb',16);m.cyl(bx,.7,bz,4.3,4.3,.08,'#4fc3f7',16);m.cyl(bx,.7,bz,.7,.5,2.2,'#d7d9e4',8);m.ball(bx,3.3,bz,.9,'#8fdcff',8,.6);circles.push({x:bx,z:bz,r:5.1});
      for(let k=0;k<26;k++){const x=(rnd()-.5)*44,z=(rnd()-.5)*44;if(Math.abs(x)<6||Math.abs(z)<6||(Math.abs(x)<12&&z>0))continue;tree(bx+x,bz+z,.8+rnd()*.5)}
      for(const s of[-9,9]){bench(bx+s,bz-4.6);bench(bx+4.6,bz+s,-1.571)}
      for(let k=0;k<60;k++){const x=(rnd()-.5)*46,z=(rnd()-.5)*46;if(Math.abs(x)<4||Math.abs(z)<4)continue;m.ball(bx+x,.22,bz+z,.22,pick(['#ff4d6d','#ffd23b','#ffffff','#c05cff']),5)}
      places.park={name:'City Park',x:bx,z:bz+13}}
    else if(kind==='shop'){floor('#d5d8e4');building(bx,bz+14,22,13,8,'#ffb703',{roof:'#023047'});m.box(bx,0,bz+7.4,4,3.4,.3,'#8ecae6');m.box(bx,4.2,bz+7.3,12,2,.4,'#023047');m.cyl(bx,5.2,bz+7,.75,.75,.4,'#ffffff',12,'z');m.cyl(bx,5.2,bz+6.75,.38,.38,.3,'#219ebc',10,'z');
      building(bx-17,bz-14,12,12,12,pick(walls));building(bx+17,bz-14,12,12,16,pick(walls));for(const dx of[-9,9])tree(bx+dx,bz+3);places.shop={name:'Camera Shop',x:bx,z:bz+4}}
    else if(kind==='food'){floor('#e6c9a0');const cols=['#e5484d','#2a9d8f','#7b2cbf','#f77f00'];[-16,-8,8,16].forEach((dx,k)=>{stall(bx+dx,bz-14,cols[k]);stall(bx+dx,bz+14,cols[(k+2)%4])});
      for(const dx of[-18,18])for(const dz of[-4,4]){m.cyl(bx+dx,0,bz+dz,.15,.15,.9,'#888',6);m.cyl(bx+dx,.9,bz+dz,1.2,1.2,.15,'#fff',10);m.cyl(bx+dx,2.1,bz+dz,2,0,.9,pick(cols),8);m.cyl(bx+dx,1,bz+dz,.06,.06,1.2,'#ddd',5);circles.push({x:bx+dx,z:bz+dz,r:1.2})}
      places.food={name:'Food Street',x:bx,z:bz}}
    else if(kind==='range'){floor('#c2a878');m.box(bx,0,bz-22,44,5,2,'#7a5a3a');solid(bx,bz-22,44,2,5);for(const s of[-22,22]){m.box(bx+s,0,bz-6,1.2,2,32,'#9a7a52');solid(bx+s,bz-6,1.2,32,2)}
      m.flat(bx,.08,bz+4,36,.6,'#ffffff');for(let k=-3;k<=3;k++)m.box(bx+k*5,0,bz+5.4,2.4,.5,.8,'#d08b3c');places.range={name:'Target Range',x:bx,z:bz+10}}
    else if(kind==='ground'){floor('#4f9e45');m.flat(bx,.09,bz,5,22,'#d9bd86');for(const s of[-9,9])for(const k of[-.5,0,.5])m.cyl(bx+k,0,bz+s,.08,.08,1.1,'#fff',5);
      for(let k=0;k<40;k++){const a=k/40*6.2832;m.box(bx+Math.cos(a)*19,.05,bz+Math.sin(a)*19,.6,.15,.6,'#ffffff')}
      for(const s of[-1,1])for(let h=0;h<3;h++){m.box(bx+s*(22+h*.9),h*.7,bz,1,.8,30,['#e5484d','#ffd23b','#3da9fc'][h])}solid(bx-23,bz,3.4,30,2.4);solid(bx+23,bz,3.4,30,2.4);places.ground={name:'Cricket Ground',x:bx,z:bz+3}}
    else if(kind==='showroom'){floor('#cfd3df');building(bx,bz-15,30,12,7,'#e9edf7',{roof:'#e5484d'});m.box(bx,.2,bz-8.7,26,4,.2,'#4cc9f0');m.box(bx,4.9,bz-8.6,10,1.4,.3,'#e5484d');
      [-14,-6,6,14].forEach((dx,k)=>{m.cyl(bx+dx,0,bz,2.8,2.8,.35,'#8b90a8',12);circles.push({x:bx+dx,z:bz,r:2.8});addCar(m,bx+dx,.35,bz,['#e5484d','#ffd23b','#7b2cbf','#2ee6a8'][k],.4*k)});places.showroom={name:'Car Showroom',x:bx,z:bz+12}}
    else if(kind==='lake'){floor('#79c262');m.cyl(bx,0,bz-4,17,17,.1,'#e5d29a',20);m.cyl(bx,.1,bz-4,15,15,.06,'#35a7e0',20);circles.push({x:bx,z:bz-4,r:14.6});
      m.box(bx,.2,bz+9,3,.3,8,'#a9713f');for(let k=0;k<20;k++){const a=k/20*6.2832;tree(bx+Math.cos(a)*22,bz-4+Math.sin(a)*(k%2?20:22),.9)}places.lake={name:'Blue Lake',x:bx,z:bz+17}}
    else{const downtown=Math.abs(bx)<50||Math.abs(bz)<50;floor(downtown?'#cdc8c0':'#8cc67a');
      for(const dx of[-13,13])for(const dz of[-13,13]){if(rnd()<.14){for(let k=0;k<5;k++)tree(bx+dx+(rnd()-.5)*14,bz+dz+(rnd()-.5)*14);continue}
        if(downtown)building(bx+dx,bz+dz,13+rnd()*5,13+rnd()*5,12+rnd()*22,pick(walls));
        else{const x=bx+dx,z=bz+dz,w=10+rnd()*3,h=4+rnd()*3.5,col=pick(walls),r=pick(['#b5473c','#4a5a8a','#7a4a2c']);building(x,z,w,10,h,col,{roof:r});const q=at(x,z);
          const A=[x-w/2-.5,h+.5,z+5.5],B=[x+w/2+.5,h+.5,z+5.5],Cc=[x+w/2+.5,h+.5,z-5.5],D=[x-w/2-.5,h+.5,z-5.5],T=[x,h+3.4,z],R=rgb(r);q.tri(A,B,T,R);q.tri(B,Cc,T,R);q.tri(Cc,D,T,R);q.tri(D,A,T,R)}}
      for(let k=-1;k<=1;k++){tree(bx,bz+k*17,.8);if(k)tree(bx+k*17,bz,.8)}}
  }));
  // outskirts: trees and hills all around
  for(let k=0;k<420;k++){const x=(rnd()-.5)*350,z=(rnd()-.5)*350;if(Math.abs(x)<156&&Math.abs(z)<156)continue;tree(x,z,.9+rnd()*.8)}
  for(let k=0;k<36;k++){const a=k/36*6.2832,r=232+rnd()*30,x=Math.cos(a)*r,z=Math.sin(a)*r,h=22+rnd()*30;at(Math.max(-239,Math.min(239,x)),Math.max(-239,Math.min(239,z))).cyl(x,-1,z,30+rnd()*20,rnd()<.4?5:0,h,pick(['#4f8f68','#5d8f86','#6f9bb0']),7)}
  return{chunks:[...chunks.values()],boxes,circles,map,places,rnd}
}
// ---------- vehicles and people ----------
function addCar(m,x,y,z,col,yaw=0){const c=Math.cos(yaw),s=Math.sin(yaw),B=(lx,ly,lz,w,h,d,k)=>m.box(x+lx*c+lz*s,y+ly,z-lx*s+lz*c,w,h,d,k,yaw);
  B(0,.38,0,2,.62,4.2,col);B(0,1,-.25,1.8,.62,2.1,'#1d2c4a');B(0,1.6,-.35,1.86,.14,1.7,col);B(0,1,.84,1.84,.1,.1,col);B(0,1,-1.34,1.84,.62,.14,col);
  for(const sx of[-1,1]){B(sx*.65,.62,2.1,.45,.22,.08,'#fff6b0');B(sx*.65,.62,-2.1,.45,.22,.08,'#ff3040');for(const sz of[-1.4,1.4]){B(sx*.98,0,sz,.36,.82,.86,'#15151c');B(sx*1.17,.26,sz,.04,.3,.34,'#cfd3df')}}
  B(0,.4,2.12,1.2,.18,.06,'#23253d')}
function carMesh(col){const m=new Mesh();addCar(m,0,0,0,col);return m}
function bikeMesh(col){const m=new Mesh();for(const z of[-.95,.95]){m.cyl(0,.46,z,.46,.46,.24,'#15151c',12,'x');m.cyl(0,.46,z,.2,.2,.28,'#cfd3df',8,'x')}
  m.box(0,.5,0,.34,.34,1.5,'#2b2e40');m.box(0,.78,.3,.5,.42,.75,col);m.box(0,.86,-.38,.38,.18,.9,'#15151c');m.box(0,.9,-.95,.34,.22,.4,col);
  m.box(0,.6,.86,.14,.78,.14,'#cfd3df');m.box(0,1.36,.76,1,.1,.1,'#20222e');m.box(0,1.12,.98,.32,.28,.16,col);m.box(0,1.16,1.07,.2,.16,.04,'#fff6b0');m.box(0,.84,-1.18,.2,.12,.06,'#ff3040');
  m.cyl(.24,.42,-.55,.09,.09,1,'#9ca0b0',6,'z');return m}
function personMeshes(R,shirt,pants,skin,hair,girl,pack){const t=new Mesh();if(pack){t.box(0,.92,-.28,.46,.5,.22,pack);t.box(0,1.04,-.41,.3,.22,.05,'#ffffff');for(const s of[-.19,.19])t.box(s,1.1,.18,.07,.4,.02,pack)}t.box(0,.82,0,.62,.68,.34,shirt);t.box(0,.8,0,.6,.1,.36,'#23253d');
  t.box(0,1.5,0,.16,.1,.16,skin);t.box(0,1.58,0,.42,.42,.4,skin);t.box(0,1.94,-.01,.48,.14,.46,hair);t.box(0,1.62,-.21,.46,.34,.08,hair);if(girl){t.box(0,1.34,-.2,.5,.34,.12,hair)}
  for(const s of[-.1,.1])t.box(s,1.77,.205,.07,.07,.02,'#17171f');t.box(0,1.65,.205,.16,.035,.02,'#8e3b3b');
  const leg=new Mesh();leg.box(0,-.76,0,.26,.78,.28,pants);leg.box(0,-.82,.05,.27,.16,.4,'#22232e');
  const arm=new Mesh();arm.box(0,-.3,0,.18,.34,.22,shirt);arm.box(0,-.66,0,.15,.38,.18,skin);
  return{t:R.upload(t),leg:R.upload(leg),arm:R.upload(arm)}}
// draw a person: swing = leg angle, sit = riding pose, aim = right arm forward
function drawPerson(R,p,x,y,z,yaw,swing,sit,aim,lean=0){const base=M.trs(x,y,z,yaw,0,lean),part=(mesh,px,py,pz,pitch)=>R.draw(mesh,M.mul(base,M.trs(px,py,pz,0,pitch)));
  R.draw(p.t,base);
  if(sit){for(const s of[-.2,.2])part(p.leg,s,.84,0,-1.15);for(const s of[-.41,.41])part(p.arm,s,1.42,0,-1.15)}
  else{part(p.leg,-.16,.82,0,swing);part(p.leg,.16,.82,0,-swing);part(p.arm,.41,1.42,0,-swing*.8);part(p.arm,-.41,1.42,0,aim?-1.5:swing*.8)}}
return{rgb,M,Mesh,Renderer,City,ROADS,BLOCKS,LIMIT,carMesh,bikeMesh,personMeshes,drawPerson}
})();
