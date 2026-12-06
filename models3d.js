// models3d.js: people and vehicles, shaped by code.
const MD=(()=>{
'use strict';
const{M,Mesh,rgb}=E3;
// paint slots: 1 top, 2 bottom, 3 skin, 4 hair
const P=(slot,shade=1,layer=0,gloss=0)=>({c:[shade,shade,shade],paint:slot,layer,gloss});
const TOP=P(1,1,E3.L.cloth),BOT=P(2,1,E3.L.cloth),SKIN=P(3),HAIR=P(4);
// bones: 0 hips 1 chest 2 head 3/4 left arm 5/6 right arm 7/8 left leg 9/10 right leg 11 item in right hand
// every part is modelled around its own joint
function human(style){
  const m=new Mesh(),fem=style==='woman',kameez=style==='kameez'||fem,big=style==='strong';
  const bone=b=>{m.set({});m.s.bone=b};
  const tube=(list,k,n=10,sq=1)=>m.lathe(list,k,n,sq);
  const w=big?1.14:fem?.9:1;
  // hips
  bone(0);tube([[-.12,.09*w,.08],[-.06,.165*w,.115],[.03,.158*w,.108],[.11,.14*w,.095],[.15,.1,.07]],BOT,12,.85);
  if(kameez){tube([[-.36,.218,.155],[-.2,.208,.146],[0,.186,.124],[.07,.162*w,.112],[.13,.148*w,.104]],TOP,12,.85)}
  else{m.set({gloss:.2});m.s.bone=0;tube([[.085,.15*w,.104],[.125,.145*w,.1]],'#26211c',12,.85);m.box(0,.083,.105,.05,.045,.012,'#c9b46a')}
  // chest and neck (joint just above the waist)
  bone(1);tube([[-.04,.138*w,.098],[.07,.14*w,.1],[.2,.17*w,.115],[.31,.19*w,.118],[.39,.19*w,.1],[.44,.13,.082],[.47,.065,.06]],TOP,12,.82);
  tube([[.43,.058,.056],[.52,.052,.052]],SKIN,10);
  if(fem){m.set({layer:E3.L.cloth});m.s.bone=1;for(const s of[-1,1])m.skin([[s*.15,.435,.02],[s*.11,.36,.112],[s*.055,.24,.122],[s*.012,.15,.112]].map(([x,y,z])=>[[x-.028,y,z],[x,y+.012,z+.014],[x+.028,y,z],[x,y-.012,z-.012]]),'#ffd9a0');m.box(0,-.1,-.128,.15,.52,.022,'#ffd9a0')}
  else if(!kameez){m.set({});m.s.bone=1;m.box(0,.395,.098,.075,.055,.015,'#e9e9ee')}else{m.set({});m.s.bone=1;for(const y of[.16,.24,.32,.39])m.ball(0,y,.115,.012,'#f2f2f2',6)}
  // head
  bone(2);tube([[-.03,.045,.045,0,.012],[0,.066,.07,0,.02],[.04,.086,.093,0,.012],[.09,.097,.105],[.14,.1,.108],[.19,.092,.102,0,-.004],[.225,.068,.08,0,-.006],[.243,.025,.03,0,-.006]],SKIN,14);
  for(const s of[-1,1]){m.set({gloss:.5});m.s.bone=2;m.ball(s*.037,.115,.0955,.019,'#f4f1ec',8,.011,.009);m.ball(s*.036,.115,.1045,.0085,'#2b1a10',7);m.ball(s*.033,.118,.111,.0026,'#ffffff',5);
    m.set({paint:4});m.s.bone=2;m.box(s*.038,.135,.101,.043,.009,.012,[.8,.8,.8],s*.18);m.set({paint:3});m.s.bone=2;m.ball(s*.102,.105,-.008,.012,[1,1,1],7,.03,.022);m.box(s*.037,.126,.1,.036,.005,.012,[.86,.86,.86],s*.12)}
  m.set({paint:3});m.s.bone=2;m.lathe([[.06,.019,.016,0,.108],[.075,.016,.021,0,.11],[.125,.009,.01,0,.101]],[.96,.93,.93],8);
  m.set({gloss:.25});m.s.bone=2;m.ball(0,.036,.098,.03,fem?'#b5445a':'#9a5750',8,.0075,.01);m.ball(0,.048,.099,.024,fem?'#c05066':'#a4655b',8,.005,.008);
  // hair
  m.set({paint:4});m.s.bone=2;
  if(style==='cap'){m.set({paint:1});m.s.bone=2;tube([[.165,.108,.116],[.215,.1,.108],[.255,.065,.075],[.268,.02,.02]],[.8,.8,.8],14);m.box(0,.168,.13,.15,.016,.1,[.7,.7,.7]);m.set({paint:4});m.s.bone=2;tube([[.08,.096,.07,0,-.045],[.17,.106,.08,0,-.035]],[1,1,1],12)}
  else{tube([[.16,.104,.09,0,-.028],[.2,.103,.114,0,-.006],[.238,.082,.096,0,-.004],[.262,.04,.052,0,.002],[.268,.01,.01]],[1,1,1],14);
    tube([[.06,.075,.055,0,-.055],[.11,.1,.072,0,-.045],[.17,.108,.088,0,-.03]],[.94,.94,.94],12);m.box(.0,.205,.085,.15,.035,.03,[1,1,1])}
  if(fem){tube([[-.2,.09,.035,0,-.1],[-.04,.115,.055,0,-.085],[.1,.112,.075,0,-.05],[.2,.11,.1,0,-.012]],[.97,.97,.97],12);m.ball(0,.17,-.105,.058,[.9,.9,.9],9)}
  if(style==='beard'||style==='kameez'){tube([[-.036,.048,.03,0,.046],[0,.074,.045,0,.055],[.035,.088,.05,0,.045],[.052,.093,.044,0,.025]],[.85,.85,.85],12);m.box(0,.054,.107,.05,.009,.008,[.8,.8,.8])}
  // arms (joint at the shoulder; elbow .29 lower)
  for(const[u,f,s]of[[3,4,1],[5,6,-1]]){const t=big?1.36:fem?.92:1.1;
    bone(u);m.ball(-s*.008,-.012,0,.054*t,TOP,10);tube([[-.17,.045*t],[-.07,.056*t],[0,.06*t]],TOP);if(kameez)tube([[-.3,.037*t],[-.17,.046*t]],TOP);else tube([[-.3,.034*t],[-.22,.042*t],[-.165,.044*t]],SKIN);
    bone(f);m.ball(0,0,0,.037*t,kameez?TOP:SKIN,8);tube([[-.25,.023*t],[-.1,.039*t],[0,.036*t]],kameez?TOP:SKIN);
    tube([[-.355,.012,.024,0,.004],[-.33,.018,.038,0,.006],[-.28,.021,.036],[-.245,.02,.024]],SKIN,8);m.set({paint:3});m.s.bone=f;m.lathe([[-.325,.009,.009,-s*.008,.04],[-.275,.012,.012,0,.026]],[1,1,1],6)}
  // legs (joint at the hip; knee .45 lower, ground .93 lower)
  for(const[th,sh]of[[7,8],[9,10]]){const t=big?1.14:fem?.88:1;
    bone(th);tube([[-.45,.062*t,.064],[-.3,.074*t],[-.1,.089*t,.092],[.02,.082*t,.085]],BOT);
    bone(sh);m.ball(0,0,0,.063*t,BOT,9);tube([[-.41,.044*t],[-.26,.054*t,.06],[-.12,.064*t,.066,0,-.006],[.01,.062*t]],BOT);
    if(kameez)tube([[-.43,.036],[-.4,.047]],BOT);else tube([[-.44,.048],[-.39,.047]],BOT);
    const shoe=fem?'#7a2f45':kameez?'#5a3a22':'#e8e8ec';m.set({gloss:.25});m.s.bone=sh;
    m.skin([[-.07,.045,.055],[-.02,.058,.075],[.06,.056,.055],[.13,.048,.036],[.165,.025,.02]].map(([z,hw,h])=>Array.from({length:10},(_,i)=>{const a=i/10*6.28318;return[Math.cos(a)*hw,-.478+Math.max(-.35,Math.sin(a))*h*.8+h*.28,z]})),shoe);
    m.box(0,-.485,.045,.108,.025,.235,'#3a3a42')}
  // held items: they hang from the right hand
  return m}
function item(kind){const m=new Mesh();m.s.bone=0;
  if(kind==='phone'){m.set({gloss:.6});m.box(0,-.09,0,.08,.16,.012,'#0c0c10');m.set({glow:.55});m.box(0,-.082,.0075,.07,.14,.003,'#5ec8ff')}
  else{m.set({gloss:.5});m.box(0,-.16,0,.05,.22,.06,'#20242e');m.box(0,-.075,-.06,.04,.05,.1,'#38404f');m.set({glow:.8});m.box(0,-.175,0,.035,.012,.035,'#37e6ff')}return m}
const skinTones=['#e9b993','#d29b74','#b07a55','#f2cbaa','#9a6a48','#c88c65'].map(rgb),hairTones=['#17110e','#241712','#3a2417','#0d0d10','#6b6b72','#4a2a14'].map(rgb);
const topTones=['#d9363e','#1f8f83','#6a35b5','#e8720c','#2f6fe0','#e9b307','#d94f94','#eef0f4','#232739','#3f7d3a','#7a1f2b','#8fb9e8'].map(rgb),botTones=['#232a45','#35527c','#4a4458','#7d634a','#1b2d47','#e8e4da','#2c2c31','#58665a'].map(rgb);
const paintOf=(top,bot,skin,hair)=>new Float32Array([1,1,1,...top,...bot,...skin,...hair]);
// ---------- posing ----------
// pose fields: y, lean, twist, hp (head), hy, la/ra [swing, out], le/re elbow, lt/rt thigh, lk/rk knee, ls/rs leg out, flip, roll
const zero=()=>({y:0,lean:0,twist:0,hp:0,hy:0,la:[0,.08],ra:[0,.08],le:-.12,re:-.12,lt:0,rt:0,lk:0,rk:0,ls:0,flip:0,roll:0});
function pose(kind,t,ph=0){const p=zero(),s=Math.sin,c=Math.cos;
  if(kind==='idle'){p.lean=s(t*1.6)*.015;p.la=[s(t*1.1)*.04,.1];p.ra=[-s(t*1.1)*.04,.1];p.hy=s(t*.45)*.25;p.y=s(t*1.6)*.004}
  else if(kind==='walk'){const a=s(ph);p.lt=-a*.48;p.rt=a*.48;p.lk=Math.max(0,c(ph))*.85+.05;p.rk=Math.max(0,-c(ph))*.85+.05;p.la=[a*.42,.09];p.ra=[-a*.42,.09];p.le=-.18-Math.max(0,-a)*.35;p.re=-.18-Math.max(0,a)*.35;p.y=Math.abs(c(ph))*.04-.02;p.twist=a*.09;p.lean=.04}
  else if(kind==='run'){const a=s(ph);p.lt=-a*.92-.15;p.rt=a*.92-.15;p.lk=Math.max(0,c(ph))*1.75+.2;p.rk=Math.max(0,-c(ph))*1.75+.2;p.la=[a*1,.16];p.ra=[-a*1,.16];p.le=-1.35;p.re=-1.35;p.y=Math.abs(c(ph))*.1-.07;p.twist=a*.17;p.lean=.24;p.hp=-.14}
  else if(kind==='jump'){const u=Math.min(1,t*3);p.lt=-.85*u;p.rt=-.25*u;p.lk=1.3*u;p.rk=.7*u;p.la=[-1.1*u,.35];p.ra=[-.7*u,.35];p.le=-.6;p.re=-.5;p.lean=.12}
  else if(kind==='flip'){p.lt=p.rt=-1.7;p.lk=p.rk=2.1;p.la=p.ra=[-1,.2];p.le=p.re=-1.5;p.lean=.5;p.flip=t*6.28318}
  else if(kind==='punchR'||kind==='punchL'){const k=s(Math.min(1,t)*3.14159),R=kind==='punchR';p.la=[-.65,.2];p.ra=[-.65,.2];p.le=-2.05;p.re=-2.05;if(R){p.ra=[-.65-k*.95,.2-k*.2];p.re=-2.05+k*1.95;p.twist=k*.5}else{p.la=[-.65-k*.95,.2-k*.2];p.le=-2.05+k*1.95;p.twist=-k*.5}p.lt=-.3;p.rt=.28;p.lk=.3;p.rk=.18;p.lean=.1+k*.1;p.y=-.03}
  else if(kind==='kick'){const k=s(Math.min(1,t)*3.14159);p.rt=-k*1.65;p.rk=(1-k)*1.2*s(Math.min(1,t)*3.14159);p.lk=.15;p.lean=-k*.32;p.la=[-.5,.7*k+.2];p.ra=[.3,.6*k+.2];p.le=p.re=-1.1;p.twist=-k*.2}
  else if(kind==='guard'){const b=s(t*5)*.03;p.la=[-.6,.22];p.ra=[-.6,.22];p.le=p.re=-2.05;p.lt=-.28;p.rt=.24;p.lk=.32;p.rk=.22;p.lean=.12;p.y=-.04+b}
  else if(kind==='hit'){const k=s(Math.min(1,t)*3.14159);p.lean=-k*.4;p.hp=-k*.5;p.la=[k*.5,.4];p.ra=[k*.3,.5];p.lk=p.rk=k*.3}
  else if(kind==='down'){const k=Math.min(1,t*2.6);p.flip=-1.52*k;p.y=-.82*k*k;p.la=[-.3,1.1*k];p.ra=[.1,.9*k];p.lt=-.15*k;p.lk=.4*k;p.hp=.15*k}
  else if(kind==='sit'){p.y=-.34;p.lt=p.rt=-1.5;p.lk=p.rk=1.4;p.la=p.ra=[-.9,.06];p.le=p.re=-.55;p.lean=-.08}
  else if(kind==='bike'){p.lt=p.rt=-1.18;p.lk=p.rk=1.32;p.ls=.13;p.lean=.34;p.hp=-.28;p.la=p.ra=[-1.02,.14];p.le=p.re=-.4}
  else if(kind==='selfie'){Object.assign(p,pose('idle',t));p.ra=[-1.28,.34];p.re=-.55;p.hy=0;p.la=[-.15,.18+s(t*3)*.05]}
  else if(kind==='aim'){Object.assign(p,pose('idle',t));p.ra=[-1.55,.02];p.re=-.05;p.la=[-1.3,-.25];p.le=-.5;p.hy=0}
  else if(kind==='call'){Object.assign(p,pose('idle',t));p.ra=[-.35,.28];p.re=-2.45;p.hy=.1}
  else if(kind==='wave'){Object.assign(p,pose('idle',t));p.ra=[-.15,2.5+s(t*9)*.22];p.re=-.45}
  else if(kind==='dance'){const a=s(t*6),b=c(t*6);p.la=[-.3+a*.5,1.4+b*.8];p.ra=[-.3-a*.5,1.4-b*.8];p.le=-1+a*.6;p.re=-1-a*.6;p.twist=a*.4;p.lt=Math.max(0,a)*-.7;p.rt=Math.max(0,-a)*-.7;p.lk=Math.max(0,a)*1.1;p.rk=Math.max(0,-a)*1.1;p.y=Math.abs(b)*.07-.04;p.hy=b*.3}
  else if(kind==='talk'){Object.assign(p,pose('idle',t));p.ra=[-.45+s(t*3.2)*.2,.2];p.re=-1.1+s(t*4.1)*.4;p.hp=s(t*5)*.05}
  return p}
// turn a pose into the 14 bone matrices
const T=(x,y,z,pit=0,rol=0,yaw=0)=>M.trs(x,y,z,yaw,pit,rol);
function rig(out,x,y,z,yaw,p,scale=1,base=null,head=1){const set=(i,m)=>out.set(m,i*16);
  let root=M.trs(x,y+(.965+p.y)*scale,z,yaw,0,p.roll,scale);if(p.flip)root=M.mul(root,T(0,0,0,p.flip));if(base)root=M.mul(base,root);
  set(0,root);const chest=M.mul(root,T(0,.1,0,p.lean,0,p.twist));set(1,chest);
  let hd=M.mul(chest,T(0,.5,0,p.hp,0,p.hy-p.twist*.6));if(head!==1)hd=M.mul(hd,M.trs(0,0,0,0,0,0,head));set(2,hd);
  for(const[u,f,sx,a,e]of[[3,4,1,p.la,p.le],[5,6,-1,p.ra,p.re]]){const up=M.mul(chest,T(sx*.21,.372,0,a[0],sx*a[1]));set(u,up);const fo=M.mul(up,T(0,-.29,0,e));set(f,fo);if(u===5)set(11,M.mul(fo,T(0,-.3,.03,0)))}
  for(const[th,sh,sx,a,k]of[[7,8,1,p.lt,p.lk],[9,10,-1,p.rt,p.rk]]){const up=M.mul(root,T(sx*.092,-.035,0,a,sx*p.ls));set(th,up);set(sh,M.mul(up,T(0,-.45,0,k)))}
  return out}
// ---------- vehicles ----------
// bones: 0 body, 1-4 wheels (front left, front right, rear left, rear right); paint slot 1 = body colour
const BODY=P(1,1,0,.75),GLASS={c:'#1b2a38',gloss:.9},BLACK={c:'#15161b',gloss:.15},CHROME={c:'#cdd3da',gloss:.8};
function wheel(m,r,w,bone,x,y,z){const from=m.p.length;m.set({});m.s.bone=bone;const n=18,ring=(dx,rr,k)=>Array.from({length:n},(_,i)=>{const a=i/n*6.28318;return[dx,Math.cos(a)*rr,Math.sin(a)*rr]});
  const rim=r*.64;m.skin([ring(-w/2,rim),ring(-w/2,r*.9),ring(-w*.32,r),ring(w*.32,r),ring(w/2,r*.9),ring(w/2,rim)],BLACK,false,false);
  for(const s of[-1,1]){const x0=s*w*.42;m.set({gloss:.7});m.s.bone=bone;m.cyl(x0,0,0,rim,rim,w*.12,'#aeb6c0',n,'x');for(let i=0;i<5;i++){const a=i/5*6.28318,cs=Math.cos(a),sn=Math.sin(a),X=s*(w*.5);m.tri([X,cs*rim*.2-sn*.02,sn*rim*.2+cs*.02],[X,Math.cos(a-.2)*rim*.9,Math.sin(a-.2)*rim*.9],[X,Math.cos(a+.2)*rim*.9,Math.sin(a+.2)*rim*.9],'#e8edf3',[s,0,0])}m.cyl(s*w*.52,0,0,rim*.2,rim*.2,.025,'#60666f',10,'x')}
  for(let i=from;i<m.p.length;i+=16){m.p[i]+=x;m.p[i+1]+=y;m.p[i+2]+=z}}
// a car body from stations along its length: [z, bottom, belt, roof, halfWidth, roofHalfWidth]
function shell(m,st,wz,wr,r){const bottom=(z,b)=>{for(const w of wz){const d=Math.abs(z-w);if(d<wr)b=Math.max(b,r+Math.sqrt(wr*wr-d*d)-.02)}return b};
  const zs=[];for(let i=0;i<st.length-1;i++){const a=st[i],b=st[i+1],steps=Math.max(1,Math.ceil((b[0]-a[0])/.14));for(let k=0;k<steps;k++){const u=k/steps;zs.push(a.map((v,j)=>v+(b[j]-v)*u))}}zs.push(st[st.length-1]);
  const rings=zs.map(([z,b0,belt,roof,hw,rw])=>{const b=Math.min(bottom(z,b0),belt-.08),cab=roof>belt+.06,top=cab?roof:belt+.015,tw=cab?rw:hw*.8;
    const half=[[0,b],[hw*.8,b],[hw*.98,b+.07],[hw,(b+belt)/2+.02],[hw*.99,belt-.05],[hw*.94,belt],[cab?tw*1.04:tw,cab?top-.09:top-.004],[tw*.86,top],[0,top+.025]];
    return[...half.map(([x,y])=>[x,y,z]),...half.slice(1,-1).reverse().map(([x,y])=>[-x,y,z])]});
  m.set({});m.s.bone=0;const S=zs;
  m.skin(rings,(i,j)=>{const a=S[i],b=S[i+1]||a,ha=a[3]-a[2],hb=b[3]-b[2],side=j===5||j===10,over=j>=6&&j<=9;if(j<=1||j>=14)return BLACK;
    const cab=ha>.06&&hb>.06,slope=Math.abs(b[3]-a[3])>.025;if(side&&cab&&!(a[6]||b[6]))return GLASS;if(over&&(ha>.03||hb>.03)&&slope)return GLASS;return BODY},true,true)}
const KINDS={
  sedan:{len:4.4,r:.36,wz:[1.38,-1.35],w:.9,speed:25,st:[[-2.2,.42,.78,.78,.66,0],[-2.08,.3,.94,.94,.84,0],[-1.45,.24,.98,.98,.9,0],[-1.05,.24,.97,1.2,.91,.7],[-.55,.24,.96,1.43,.91,.68],[-.2,.24,.95,1.46,.91,.69],[.35,.24,.94,1.43,.91,.68],[1.0,.24,.92,.94,.9,.7],[1.65,.25,.86,.86,.89,0],[2.1,.3,.74,.74,.8,0],[2.22,.42,.62,.62,.62,0]],pillar:[-.2]},
  hatch:{len:3.7,r:.33,wz:[1.18,-1.18],w:.84,speed:22,st:[[-1.85,.42,.86,.86,.68,0],[-1.74,.28,.98,1.22,.82,.66],[-1.3,.24,.98,1.48,.84,.66],[-.3,.24,.96,1.52,.85,.66],[.3,.24,.94,1.48,.85,.65],[.95,.24,.9,.92,.84,.66],[1.55,.26,.8,.8,.8,0],[1.85,.4,.62,.62,.6,0]],pillar:[-.35]},
  suv:{len:4.5,r:.43,wz:[1.4,-1.4],w:.96,speed:24,st:[[-2.25,.55,1.0,1.0,.78,0],[-2.15,.38,1.14,1.72,.93,.78],[-1.2,.34,1.14,1.86,.96,.8],[.2,.34,1.12,1.84,.96,.78],[.75,.34,1.1,1.66,.96,.76],[1.25,.34,1.08,1.1,.95,.78],[1.95,.36,1.0,1.0,.93,0],[2.25,.52,.84,.84,.76,0]],pillar:[-1.25,-.25]},
  sports:{len:4.4,r:.37,wz:[1.4,-1.35],w:.97,speed:38,st:[[-2.2,.36,.74,.74,.74,0],[-2.05,.22,.86,.86,.92,0],[-1.3,.18,.88,.9,.98,0],[-.75,.18,.84,1.12,.96,.64],[-.15,.18,.8,1.2,.95,.62],[.35,.18,.78,1.14,.95,.6],[1.15,.18,.74,.75,.95,.6],[1.8,.19,.62,.62,.92,0],[2.2,.26,.44,.44,.7,0]],pillar:[]},
  pickup:{len:4.9,r:.42,wz:[1.55,-1.5],w:.95,speed:21,st:[[-2.45,.5,1.02,1.02,.9,0],[-2.35,.38,1.06,1.06,.95,0],[-.55,.34,1.06,1.06,.95,0],[-.45,.34,1.08,1.72,.95,.76],[.6,.34,1.08,1.8,.95,.76],[1.25,.34,1.06,1.1,.95,.78],[2.1,.36,.98,.98,.92,0],[2.45,.52,.8,.8,.74,0]],pillar:[]},
  van:{len:4.3,r:.34,wz:[1.4,-1.35],w:.9,speed:20,st:[[-2.15,.42,1.05,1.05,.78,0],[-2.05,.3,1.1,1.9,.88,.8],[-1,.28,1.1,2.0,.9,.8],[.6,.28,1.08,2.0,.9,.8],[1.25,.28,1.06,1.84,.9,.76],[1.8,.28,1.02,1.1,.88,.76],[2.15,.4,.82,.82,.74,0]],pillar:[-1.1,.15]},
  bus:{len:9.6,r:.52,wz:[3.1,-3],w:1.2,speed:15,st:[[-4.8,.6,1.4,1.4,1.1,0],[-4.7,.45,1.45,3,1.18,1.1],[-3.4,.42,1.45,3.05,1.2,1.12],[-1.7,.42,1.45,3.05,1.2,1.12],[0,.42,1.45,3.05,1.2,1.12],[1.7,.42,1.45,3.05,1.2,1.12],[3.5,.42,1.45,3.05,1.2,1.12],[4.55,.45,1.35,3,1.18,1.1],[4.8,.6,1.2,2.2,1.05,.9]],pillar:[-3.4,-1.7,0,1.7,3.5]},
  truck:{len:7.2,r:.54,wz:[2.45,-2.1],w:1.15,speed:15,st:[[1.2,.55,1.5,2.9,1.14,1.06],[2.4,.55,1.5,2.95,1.15,1.04],[2.95,.55,1.48,2.7,1.14,1.0],[3.4,.6,1.45,1.6,1.12,1.0],[3.6,.75,1.2,1.2,.98,0]],pillar:[],bed:true}};
function car(kind){const K=KINDS[kind],m=new Mesh(),{r,wz,w}=K,hl=K.len/2;
  const st=K.st;
  shell(m,st,wz,r+.07,r);
  for(const z of K.pillar){m.set({paint:1,gloss:.6});const i=Math.max(0,st.findIndex(a=>a[0]>z)-1),A=st[i],B=st[i+1],u=(z-A[0])/(B[0]-A[0]),s=A.map((v,j)=>v+(B[j]-v)*u);for(const sx of[-1,1])m.box(sx*(s[4]+s[5])*.502,s[2],z,.05,s[3]-s[2]-.08,.11,[.35,.35,.35])}
  if(K.bed){m.set({layer:E3.L.metal,gloss:.2});m.box(0,1.05,-1.35,2.34,2.15,4.5,'#d9dde2');m.set({});m.box(0,.7,-1,1.9,.35,5,'#2a2c33');for(const sx of[-1,1])m.box(sx*1.18,1.7,-1.35,.03,.6,3.6,'#d9363e')}
  // wheel wells, bumpers, lights, grille, plates, mirrors, handles
  for(const z of wz){m.set({});m.box(0,r*.5,z,w*1.55,r*1.3,r*1.7,'#0b0b0e')}
  const front=st[st.length-1],rear=st[0],fz=front[0],rz=K.bed?-3.6:rear[0],fy=(front[1]+front[2])/2,ry=K.bed?1.15:(rear[1]+rear[2])/2;
  m.set({gloss:.15});m.box(0,Math.max(.22,front[1]-.1),fz-.07,front[4]*2.15,.2,.2,'#202228');m.box(0,Math.max(.22,K.bed?.6:rear[1]-.1),rz+.07,(K.bed?1.1:rear[4])*2.15,.2,.2,'#202228');
  for(const s of[-1,1]){m.set({glow:.75,gloss:.8});m.box(s*front[4]*.68,fy+.01,fz-.005,front[4]*.42,.13,.05,'#fff3d0',-s*.12);m.set({glow:.5,gloss:.6});m.box(s*(K.bed?1:rear[4])*.7,ry+.02,rz+.005,(K.bed?1:rear[4])*.36,.14,.05,'#e0141f');
    const a=st.reduce((q,v)=>v[3]-v[2]>.06&&v[0]>q[0]?v:q,st[0]);m.set({paint:1,gloss:.6});m.box(s*(a[4]+.13),a[2]+.04,a[0]+.28,.2,.13,.1,[.8,.8,.8]);m.set({});m.box(s*(a[4]+.02),a[2]+.05,a[0]+.28,.1,.04,.06,'#15161b');
    m.set({gloss:.8});for(const z of[.25,-.55])if(kind!=='bus'&&kind!=='truck')m.box(s*(w+.002),.84+(kind==='suv'||kind==='pickup'?.16:kind==='van'?.1:0),z,.02,.035,.17,'#cdd3da')}
  m.set({gloss:.4});m.box(0,fy-.1,fz+.002,front[4]*.8,.12,.025,'#101114');for(let i=-3;i<=3;i++)m.box(i*front[4]*.1,fy-.1,fz+.012,.015,.12,.012,'#aeb6c0');
  m.set({});m.box(0,fy-.27,fz+.04,.52,.13,.015,'#f4f4f0');m.box(0,ry-.2,rz-.04,.52,.13,.015,'#ffd23b');m.set({gloss:.3});m.box(-.45*w,.2,rz+.02,.09,.09,.28,'#6c727a');
  if(kind==='tank'){m.s.bone=0;m.set({gloss:.2});for(const s of[-1,1]){m.box(s*1.62,.5,0,.55,.95,6.5,'#1c1e1b');for(let z=-2.9;z<=2.9;z+=.58)m.box(s*1.62,.12,z,.6,.12,.3,'#2b2e29')}
    m.set({paint:1,gloss:.35});m.box(0,1.62,-.3,2.1,.72,2.6,[1,1,1]);m.box(0,1.45,1.05,1.9,.3,1.2,[.9,.9,.9]);m.set({gloss:.2});m.box(0,1.7,3.3,.24,.24,3.6,'#2a2f27');m.box(0,1.7,5.0,.34,.34,.4,'#1d201b');m.box(.55,2.1,-.8,.5,.12,.5,'#2a2f27');m.set({glow:.4});m.box(.55,2.04,-.8,.3,.04,.3,'#6a7a58')}
  if(kind==='sports'||kind==='hyper'){m.set({paint:1,gloss:.7});m.box(0,kind==='hyper'?1.0:1.06,-1.98,1.75,.05,.32,[.9,.9,.9]);for(const s of[-.7,.7])m.box(s,.86,-1.98,.07,.2,.12,[.3,.3,.3])}
  if(kind==='suv'){m.set(CHROME);for(const s of[-.62,.62])m.box(s,1.9,-.55,.06,.07,2.1,'#cdd3da')}
  const wide=kind==='bus'||kind==='truck'?.34:.27;[[1,w-wide*.42,wz[0]],[2,-w+wide*.42,wz[0]],[3,w-wide*.42,wz[1]],[4,-w+wide*.42,wz[1]]].forEach(([b,x,z])=>wheel(m,r,wide,b,x,r,z));
  return{mesh:m,wheels:[[w-wide*.42,r,wz[0]],[-w+wide*.42,r,wz[0]],[w-wide*.42,r,wz[1]],[-w+wide*.42,r,wz[1]]],...K,kind}}
// auto rickshaw: three wheels, canvas hood, open sides
function rickshaw(){const m=new Mesh(),r=.26;m.set({paint:1,gloss:.6});
  const ring=(z,hw,y0,y1)=>[[0,y0,z],[hw,y0,z],[hw,y1,z],[0,y1,z],[-hw,y1,z],[-hw,y0,z]];
  m.skin([ring(-1.35,.5,.42,.95),ring(-1.2,.66,.32,1.02),ring(-.45,.66,.3,1.02),ring(-.4,.64,.3,.5),ring(.55,.55,.3,.48),ring(.75,.45,.32,1.0),ring(1.1,.24,.34,.85),ring(1.28,.1,.42,.62)],BODY);
  m.set({layer:E3.L.cloth});m.skin([[-1.3,.5,1.62],[-1.1,.66,1.84],[0,.68,1.9],[.6,.55,1.82],[.82,.4,1.66]].map(([z,hw,y])=>ring(z,hw,y-.09,y)),'#23262e');
  m.set({gloss:.5});for(const[x,z,y0]of[[.6,-1.22,1],[-.6,-1.22,1],[.62,-.35,1],[-.62,-.35,1],[.4,.78,.98],[-.4,.78,.98]])m.cyl(x,y0,z,.025,.025,.75,'#1c1f26',6);
  m.set(GLASS);m.s.bone=0;m.quad([-.39,1.05,.79],[.39,1.05,.79],[.37,1.6,.77],[-.37,1.6,.77],'#24384a');
  m.set({});m.box(0,.5,-.85,1.1,.18,.55,'#7a1f2b');m.box(0,.68,-1.12,1.1,.55,.12,'#7a1f2b');m.box(0,.5,.12,.4,.14,.36,'#18191f');m.box(0,.86,.62,.7,.05,.05,'#18191f');
  m.set({glow:.75});m.box(0,.66,1.27,.16,.13,.05,'#fff3d0');m.set({glow:.5});for(const s of[-1,1])m.box(s*.45,.62,-1.36,.14,.14,.04,'#e0141f');
  m.set({});m.box(0,.55,-1.37,.4,.12,.02,'#ffd23b');
  const wheels=[[0,r,1.02],[0,-9,0],[.66,r,-.85],[-.66,r,-.85]];[1,3,4].forEach(b=>{const w=wheels[b-1];wheel(m,r,.14,b,...w)});wheel(m,.001,.001,2,0,-9,0);
  return{mesh:m,wheels,len:2.8,r,w:.72,speed:13,kind:'rickshaw'}}
function bike(kind){const m=new Mesh(),sp=kind==='sportbike',sc=kind==='scooter',cy=kind==='cycle',r=sc?.24:cy?.34:.32,zf=cy?.58:.7,zr=cy?-.55:-.66;
  const tube=(a,b,rad,k,gl=.6)=>{m.set({gloss:gl,paint:k===1?1:0});m.s.bone=0;const c=k===1?[1,1,1]:k,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),f=[dx/l,dy/l,dz/l];let u=Math.abs(f[1])>.9?[1,0,0]:[0,1,0];
    let s=[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]];const sl=Math.hypot(...s);s=s.map(v=>v/sl);const t=[f[1]*s[2]-f[2]*s[1],f[2]*s[0]-f[0]*s[2],f[0]*s[1]-f[1]*s[0]];
    const ring=p=>Array.from({length:8},(_,i)=>{const q=i/8*6.28318;return[0,1,2].map(j=>p[j]+(s[j]*Math.cos(q)+t[j]*Math.sin(q))*rad)});m.skin([ring(a),ring(b)],c)};
  const blob=(list,k)=>{m.set({paint:1,gloss:.75});m.s.bone=0;m.skin(list.map(([z,hw,y,hh])=>Array.from({length:12},(_,i)=>{const a=i/12*6.28318;return[Math.cos(a)*hw,y+Math.sin(a)*hh,z]})),k||[1,1,1])};
  for(const s of[-.075,.075]){tube([s,r,zf],[s,.9,zf-.24],.025,'#c4cad2',.8);tube([s,r,zr],[s,.46,-.12],.026,cy?1:'#2a2d35')}
  if(cy){tube([0,.34,.0],[0,.8,-.2],.025,1);tube([0,.34,0],[0,.85,.36],.025,1);tube([0,.74,-.17],[0,.82,.38],.022,1);tube([0,.34,0],[0,r,zr],.02,1);tube([0,.76,-.18],[0,r,zr],.018,1);m.set({});m.box(0,.83,-.25,.1,.05,.26,'#15161b');m.cyl(0,.34,0,.1,.1,.03,'#9aa1ab',14,'x');m.box(.1,.22,0,.1,.03,.07,'#222');m.box(-.1,.45,0,.1,.03,.07,'#222')}
  else{m.set({layer:E3.L.metal,gloss:.5});m.s.bone=0;m.box(0,.3,.02,.22,.28,.46,'#8c929c');m.set({gloss:.7});for(let i=0;i<4;i++)m.box(0,.34+i*.06,.2,.25,.02,.16,'#c4cad2');
    tube([0,.82,.46],[0,.5,.1],.04,'#2a2d35');tube([0,.5,-.1],[0,.72,-.7],.035,'#2a2d35');tube([.13,.34,.18],[.15,.4,-.82],.045,'#b9c0ca',.85);
    if(sc){blob([[-.9,.08,.62,.09],[-.7,.2,.55,.2],[-.3,.19,.54,.2],[-.1,.12,.5,.14]]);blob([[.18,.17,.33,.05],[.45,.16,.34,.06]]);blob([[.42,.1,.55,.2],[.56,.2,.72,.3],[.64,.08,.9,.14]]);m.set({});m.box(0,.74,-.48,.26,.09,.6,'#15161b')}
    else{blob(sp?[[-.12,.1,.8,.08],[.08,.17,.86,.16],[.34,.16,.86,.14],[.5,.07,.84,.07]]:[[-.08,.08,.8,.07],[.1,.15,.84,.12],[.34,.13,.83,.1],[.44,.05,.8,.05]]);
      blob(sp?[[-1.02,.03,.94,.03],[-.82,.11,.86,.08],[-.45,.12,.72,.1],[-.1,.09,.66,.08]]:[[-.9,.05,.74,.04],[-.7,.12,.68,.08],[-.3,.12,.62,.09],[-.05,.08,.6,.06]]);
      m.set({});m.box(0,sp?.81:.75,-.4,.24,.09,sp?.52:.66,'#15161b');if(sp)blob([[.2,.1,.42,.1],[.5,.2,.6,.22],[.72,.19,.82,.2],[.9,.06,.88,.07]]);
      if(kind==='bike'){m.set(CHROME);m.s.bone=0;m.box(0,.7,-.92,.3,.03,.2,'#cdd3da')}}
    blob([[zr-.3,.05,r+.28,.03],[zr,.09,r+r*.98+.04,.035],[zr+.2,.07,r+.3,.03]]);blob([[zf-.22,.07,r+.31,.03],[zf,.085,r+r*.98+.03,.035],[zf+.24,.05,r+.24,.03]])}
  const hy=cy?.98:1.06,hz=cy?.38:.42;tube([0,.82,hz+.04],[0,hy,hz-.02],.03,'#2a2d35');tube([-.34,hy,hz-.08],[.34,hy,hz-.08],.018,'#b9c0ca',.8);for(const s of[-1,1]){tube([s*.25,hy,hz-.08],[s*.36,hy,hz-.08],.028,'#141519',.1);if(!cy){tube([s*.24,hy,hz-.08],[s*.31,hy+.16,hz-.04],.008,'#9aa1ab');m.set({gloss:.9});m.ball(s*.32,hy+.18,hz-.04,.045,'#c4cad2',8,.03,.015)}}
  if(!cy){m.set({paint:1,gloss:.7});m.s.bone=0;m.ball(0,.98,hz+.15,.13,[1,1,1],12,.11,.1);m.set({glow:.8,gloss:.9});m.ball(0,.97,hz+.245,.07,'#fff3d0',10,.055,.03);m.set({glow:.55});m.box(0,sp?.9:.72,zr-.34,.1,.05,.04,'#e0141f');m.set({});m.box(0,sp?.74:.56,zr-.36,.18,.11,.015,'#f4f4f0')}
  wheel(m,r,cy?.07:sc?.14:.16,1,0,r,zf);wheel(m,r,cy?.07:sc?.16:.2,3,0,r,zr);wheel(m,.001,.001,2,0,-9,0);wheel(m,.001,.001,4,0,-9,0);
  return{mesh:m,wheels:[[0,r,zf],[0,-9,0],[0,r,zr],[0,-9,0]],len:2,r,w:.35,speed:cy?13:sp?42:sc?19:30,kind,two:true,seat:cy?[.03,-.22]:sc?[-.07,-.4]:sp?[-.04,-.36]:[-.08,-.38]}}
function heli(){const m=new Mesh();m.s.bone=0;
  const blob=(list,k)=>{m.set({paint:1,gloss:.6});m.skin(list.map(([z,hw,y,hh])=>Array.from({length:12},(_,i)=>{const a=i/12*6.28318;return[Math.cos(a)*hw,y+Math.sin(a)*hh,z]})),k||[1,1,1])};
  blob([[2.2,.1,1.0,.1],[1.7,.55,1.1,.45],[.7,.88,1.3,.78],[-.6,.82,1.3,.72],[-1.8,.42,1.35,.42],[-2.6,.14,1.4,.14]]);
  blob([[-2.4,.14,1.42,.14],[-5.0,.07,1.55,.08]]);
  m.set({gloss:.3});m.box(0,2.0,-4.9,.06,1.0,.8,[.85,.85,.85]);m.set({});m.box(.1,1.6,-5.0,.04,.9,.1,'#15171c');
  m.set(GLASS);m.quad([-.5,1.0,1.75],[.5,1.0,1.75],[.4,1.75,.75],[-.4,1.75,.75],'#24384a');
  m.set({gloss:.3});m.cyl(0,2.0,0,.08,.08,.45,'#15171c',8);m.box(0,2.45,0,7.2,.04,.3,'#15171c');m.box(0,2.46,0,.3,.04,7.2,'#15171c');m.set({});
  for(const s of[-1,1]){m.box(s*.7,.14,0,.08,.08,3.0,'#15171c');m.box(s*.62,.5,.8,.06,.7,.06,'#15171c');m.box(s*.62,.5,-.8,.06,.7,.06,'#15171c')}
  m.set({glow:.8});m.box(0,1.0,2.25,.12,.08,.06,'#fff3d0');m.set({glow:.6});m.box(0,1.5,-5.1,.1,.1,.05,'#e0141f');
  for(let b=1;b<=4;b++)wheel(m,.001,.001,b,0,-9,0);
  return{mesh:m,wheels:[[0,-9,0],[0,-9,0],[0,-9,0],[0,-9,0]],len:5,r:.3,w:1,speed:46,kind:'heli',fly:true}}
function vehicle(kind){return kind==='heli'?heli():kind==='rickshaw'?rickshaw():['bike','sportbike','scooter','cycle'].includes(kind)?bike(kind):car(kind)}
// extra cars from our own sports and sedan outlines (original designs, not copies of any real model)
(function(){const S=KINDS.sports,D=KINDS.sedan;
  KINDS.hyper=Object.assign({},S,{len:4.7,w:1.0,speed:48,st:S.st.map(v=>[v[0]*1.06,Math.max(.14,v[1]-.04),v[2]*.97,Math.max(v[2]*.97,v[3]*.86),v[4]*1.05,v[5]*.9])});
  KINDS.muscle=Object.assign({},D,{len:4.8,r:.4,w:.98,speed:34,st:D.st.map(v=>[v[0]*1.08,v[1],v[2],v[5]?v[3]*.86:v[3],v[4]*1.06,v[5]*.9])});
  KINDS.tank={len:6.6,r:.5,wz:[2.5,-2.5],w:1.5,speed:15,st:[[-3.3,.5,.95,.95,.95,0],[-3.2,.4,1.2,1.2,1.4,0],[-1.5,.4,1.25,1.25,1.45,0],[1.5,.4,1.25,1.25,1.45,0],[3.0,.4,1.05,1.05,1.3,0],[3.3,.5,.85,.85,.9,0]],pillar:[]};
})();
const NAMES={tank:'Army Tank',heli:'Helicopter',hyper:'Hyper Coupe',muscle:'Muscle Car',sedan:'Sedan',hatch:'Hatchback',suv:'SUV',sports:'Sports Car',pickup:'Pickup',van:'Van',bus:'Bus',truck:'Truck',rickshaw:'Rickshaw',bike:'Street Bike',sportbike:'Sport Bike',scooter:'Scooter',cycle:'Bicycle'};
// place a vehicle: body matrix plus spinning, steering wheels
function wheelRig(out,def,x,y,z,yaw,pit,rol,spin,steer,scale=1){const body=M.trs(x,y,z,yaw,pit,rol,scale);for(let i=0;i<14;i++)out.set(body,i*16);
  def.wheels.forEach(([wx,wy,wz],i)=>{const front=wz>0&&i<2;out.set(M.mul(body,M.mul(M.mul(M.trs(wx,wy,wz,front?steer:0),M.trs(0,0,0,0,spin)),M.trs(-wx,-wy,-wz))),(i+1)*16)});return out}
return{human,item,pose,zero,rig,paintOf,skinTones,hairTones,topTones,botTones,vehicle,wheelRig,KINDS,NAMES}
})();
