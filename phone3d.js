// phone3d.js: the in-game phone (apps and calls), shops, and cheat codes. Loaded after game3d.js.
'use strict';
let call=null,photoIn=null,app='home',typed='',cheatTab=0;
const photos=get('cc_vl_photos',[]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function pay(n){if(save.coins<n){toast('Not enough coins');tone(150,.25,0,'square',.1);return false}save.coins-=n;persist();play([600,900]);return true}
function teleport(id){const p=P[id]||id,v=hero.ride;if(match){match=null;boxer.state='guard'}busy=null;
  let q={x:p.x,z:p.z};if(v&&roomAt(q.x,q.z)){const r=roomAt(q.x,q.z);q={x:r.door.x,z:r.door.z+5}}
  if(v){push(q,1.4);Object.assign(v,{x:q.x,z:q.z,v:0,vy:0,air:false,pitch:0,y:groundAt(q.x,q.z)});hero.x=v.x;hero.z=v.z;hero.y=v.y}else{push(q,.45);hero.x=q.x;hero.z=q.z;hero.y=groundAt(q.x,q.z);hero.vy=0}
  hero.down=0;camYaw=Math.PI;camD=5;walkers.forEach(w=>placeWalker(w,5,70));retraffic();friends.forEach(f=>{f.x=hero.x+1.5;f.z=hero.z+1.5})}
function deliver(kind,col){const r=roomAt(hero.x,hero.z);let v;if(r){v=newVehicle(kind,r.door.x+3,r.door.z+4.5,1.5708,col);v.spawned=true;vehicles.push(v)}else v=spawnVehicle(kind,col);burst(v.x,v.y+1,v.z,[.4,.9,1],20,5);return v}
// ---------- phone shell ----------
const APPS=[['camera','📷','Camera','#3a3f55'],['vlog','🎥','Vlog','#d9363e'],['calls','📞','Phone','#1f9d55'],['messages','💬','Messages','#2f8fe0'],['maps','🗺️','Maps','#2a9d8f'],['cheats','🔑','Cheats','#8a1c7c'],
  ['gallery','🖼️','Gallery','#d97a06'],['music','🎵','Music','#e0447a'],['wallet','💰','Wallet','#a8830c'],['emotes','🕺','Emotes','#6a35b5'],['weather','🌦️','Time & sky','#3676b8'],['settings','⚙️','Settings','#59606c']];
const phoneOpen=()=>$('phone').classList.contains('show');
function openPhone(name='home'){if(document.body.classList.contains('edit')||$('over').classList.contains('show')||$('map').classList.contains('show')||hero.down>0)return;clearInput();typed='';$('phone').classList.add('show');showApp(name);tone(900,.06,0,'sine',.08)}
function closePhone(){$('phone').classList.remove('show');typed=''}
function showApp(name){app=name;const body=$('pBody'),a=APPS.find(a=>a[0]===name);body.innerHTML='';body.className='scroll '+name;body.scrollTop=0;$('pTitle').textContent=a?a[2]:'CyberPhone';
  $('pTime').textContent=`${String(save.hour|0).padStart(2,'0')}:${String((save.hour%1)*60|0).padStart(2,'0')}`;SCREENS[name](body)}
function el(parent,tag,cls,html,fn){const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;if(fn)e.onclick=fn;parent.appendChild(e);return e}
const row=(b,icon,title,sub,fn,right='')=>el(b,'button','prow',`<i>${icon}</i><span><b>${esc(title)}</b><small>${esc(sub)}</small></span><em>${esc(right)}</em>`,fn);
const bigBtn=(b,text,fn,main)=>el(b,'button','pbig'+(main?' main':''),text,fn);
const SCREENS={
  home(b){const g=el(b,'div','icons');for(const[id,i,n,c]of APPS)el(g,'button','appi',`<i style="background:${c}">${i}</i><span>${n}</span>`,()=>id==='settings'?(closePhone(),settings()):showApp(id));
    if(mission.type!=='done')el(b,'p','note',`📌 <b>Level ${mission.n}:</b> ${esc(mission.title)}`)},
  camera(b){el(b,'p','note','Photos are saved in your Gallery and bring new subscribers.');bigBtn(b,'📸 Take photo',()=>{closePhone();photoIn={t:.25,name:placeName()}},true);
    bigBtn(b,'🤳 Selfie',()=>{if(hero.ride){toast('Get off for a selfie');return}closePhone();camYaw=hero.yaw+Math.PI;camPit=.06;looked=-3;camD=3.2;hero.emote='selfie';photoIn={t:1.3,name:'Selfie · '+placeName(),selfie:true}});bigBtn(b,'🖼️ Open gallery',()=>showApp('gallery'))},
  vlog(b){const award=save.subs>=1e7?'💎 Diamond Creator':save.subs>=1e6?'🥇 Gold Creator':save.subs>=1e5?'🥈 Silver Creator':save.subs>=1e3?'🥉 Rising Creator':'🌱 New Creator';
    el(b,'p','note',`<b>${fmt(save.subs)}</b> subscribers · ${award}<br>Videos uploaded: ${save.stats.videos||0}${save.cam?' · Pro camera (+60%)':''}`);
    if(rec)bigBtn(b,'⏹️ Stop recording',()=>{stopVlog();showApp('vlog')},true);else bigBtn(b,'🔴 Start recording',()=>{if(startVlog())closePhone()},true);
    if(save.video)bigBtn(b,`⬆️ Upload video (${save.video.t}s · about +${fmt(save.video.subs)})`,bt=>{const t=bt.currentTarget;t.disabled=true;let n=0;const go=()=>{n+=10;t.textContent=`Uploading… ${n}%`;if(n<100)setTimeout(go,160);else{upload();if(phoneOpen()&&app==='vlog')showApp('vlog')}};go()});
    el(b,'p','note','Walk, dance and show busy places while recording. Waving fans and stunts add extra subscribers.')},
  calls(b){for(const c of CONTACTS)row(b,c.icon,c.name,c.sub,()=>c.menu?c.menu(b,c):startCall(c),c.price?c.price+' 🪙':'')},
  messages(b){const m=[['👩‍💼','Manager Sana',mission.type==='done'?'Shabash! Agla level shuru karein.':`Aaj ka kaam: ${mission.title}. ${mission.hint}`]];
    if(save.video)m.push(['🎬','Studio','Aap ki video tayyar hai. Vlog app se upload karein.']);if(wanted>=1)m.push(['👮','Police','Aap ko dhoondha ja raha hai. Jurmana dein ya chup jayein.']);
    m.push(['🧔','Dost Ali','Yaar Stunt Park chalte hain! Bike tez karo, ramp se udo aur hawa mein FLIP dabao.'],['🔧','Mechanic Bilal','Gaari chahiye? Call karo, main pohancha dunga.'],['🔑','Secret','Cheat try karo: 1091 bike, 6001 super jump, 3103 barish.'],['❤️','Fan',pick(LINES)],['👩','Ammi','Beta waqt pe khana kha lena.']);for(const[i,n,t]of m)row(b,i,n,t,()=>{})},
  maps(b){bigBtn(b,'🗺️ Open the full map',()=>{closePhone();openMap()},true);if(gps)bigBtn(b,'❌ Remove GPS point',()=>{gps=null;showApp('maps')});
    for(const k in ICON){const p=P[k];if(p)row(b,ICON[k],p.name,'Set GPS route',()=>{gps={x:p.x,z:p.z,name:p.name};closePhone();toast('📍 GPS: '+p.name)},Math.round(dist(p))+' m')}},
  cheats(b){const pad=el(b,'div','pad');el(pad,'div','disp',typed||'ENTER CODE').id='disp';const keys=el(pad,'div','keys');for(const k of['1','2','3','4','5','6','7','8','9','⌫','0','OK'])el(keys,'button','',k,()=>keypad(k==='⌫'?'Backspace':k==='OK'?'Enter':k));
    const side=el(b,'div','cl'),tabs=el(side,'div','tabs');CATS.forEach((c,i)=>el(tabs,'button',i===cheatTab?'on':'',c.split(' ')[0],()=>{cheatTab=i;showApp('cheats')}));
    el(side,'h4','',`${CATS[cheatTab]} <small>· ${CHEATS.length} codes in all</small>`);const list=el(side,'div','codes scroll');for(const c of CHEATS.filter(c=>c.cat===cheatTab)){el(list,'button','code'+(c.on&&c.on()?' on':''),`<b>${c.code}</b><span>${esc(c.name)}</span><em>${c.on?(c.on()?'ON':'OFF'):''}</em>`,()=>{const keep=list.scrollTop;runCheat(c.code);if(phoneOpen()&&app==='cheats'){showApp('cheats');$('pBody').querySelector('.codes').scrollTop=keep}})}},
  gallery(b){if(!photos.length){el(b,'p','note','No photos yet. Use the Camera app.');return}const g=el(b,'div','shots');photos.forEach((p,i)=>{const f=el(g,'button','',`<img alt="" src="${p.d}"><span>${esc(p.name)}</span>`,()=>{b.innerHTML='';el(b,'img','full').src=p.d;el(b,'p','note',esc(p.name));bigBtn(b,'🗑️ Delete',()=>{photos.splice(i,1);set('cc_vl_photos',photos);showApp('gallery')});bigBtn(b,'⬅ All photos',()=>showApp('gallery'),true)})})},
  music(b){TRACKS.forEach((t,i)=>row(b,music.on===i?'🔊':'🎵',t.name,music.on===i?'Playing':'Tap to play',()=>{music.on=i;music.i=0;showApp('music')}));if(music.on>=0)bigBtn(b,'⏹️ Stop music',()=>{music.on=-1;showApp('music')},true);if(!sound)el(b,'p','note','Sound is off. Turn it on in Settings.')},
  wallet(b){const s=save.stats;for(const[i,n,v]of[['🪙','Coins',fmt(save.coins)],['👥','Subscribers',fmt(save.subs)],['🏆','Level',save.level],['💪','Strength',save.str+' / 10'],['🎬','Videos',s.videos||0],['📸','Photos',s.photos||0],['🤸','Stunt points',fmt(s.stunt||0)],['👊','Knock outs',s.ko||0],['🥊','Boxing wins',s.wins||0],['🚶','Walked',((s.walk||0)/1000).toFixed(2)+' km'],['🏍️','Driven',((s.drive||0)/1000).toFixed(2)+' km']])row(b,i,n,'',()=>{},String(v))},
  emotes(b){const g=el(b,'div','icons');for(const[i,n,fn]of[['👋','Wave','wave'],['🕺','Dance','dance'],['🗣️','Talk','talk'],['🥊','Fight stance','guard'],['🤳','Pose','selfie'],['📱','On call','call'],['🤸','Flip',()=>{jump();setTimeout(jump,160)}],['🧍','Stop',null]])
    el(g,'button','appi',`<i style="background:#403a7a">${i}</i><span>${n}</span>`,()=>{if(hero.ride){toast('Get off first');return}closePhone();if(typeof fn==='function')fn();else hero.emote=fn})},
  weather(b){el(b,'p','note',`Now: <b>${$('clock').textContent}</b>`);const g=el(b,'div','icons');for(const[i,n,h]of[['🌅','Morning',7],['☀️','Noon',12.5],['🌇','Evening',17.8],['🌙','Night',22]])el(g,'button','appi',`<i style="background:#2b4a7a">${i}</i><span>${n}</span>`,()=>{save.hour=h;persist();closePhone()});
    for(const[i,n,w]of[['☀️','Clear','clear'],['☁️','Cloudy','cloudy'],['🌧️','Rain','rain'],['⛈️','Storm','storm'],['🌫️','Fog','fog'],['❄️','Snow','snow']])el(g,'button','appi',`<i style="background:#44546e">${i}</i><span>${n}</span>`,()=>{mods.weather=w;closePhone()})}
};
const placeName=()=>{const r=roomAt(hero.x,hero.z);if(r)return r.name;let best='City',d=34;for(const k in P){const q=dist(P[k]);if(q<d){d=q;best=P[k].name}}return best};
// ---------- camera ----------
function takePhoto(name){wantShot=src=>{try{const c=document.createElement('canvas');c.width=384;c.height=Math.round(384*src.height/src.width);c.getContext('2d').drawImage(src,0,0,c.width,c.height);photos.unshift({d:c.toDataURL('image/jpeg',.72),name});photos.length=Math.min(photos.length,8);set('cc_vl_photos',photos)}catch(e){}};
  stat('photos');save.subs+=15+Math.min(save.level,40)*2;persist();noise(2500,.09,.25,'highpass');$('flash').style.transition='none';$('flash').style.opacity=.85;setTimeout(()=>{$('flash').style.transition='opacity .45s';$('flash').style.opacity=0},60);toast('📸 Saved to Gallery')}
// ---------- calls ----------
function pickMenu(title,list){const b=$('pBody');b.innerHTML='';b.scrollTop=0;$('pTitle').textContent=title;for(const[i,n,s,fn,r]of list)row(b,i,n,s,fn,r||'')}
const CONTACTS=[
  {icon:'👩‍💼',name:'Manager Sana',sub:'Aaj ka kaam aur GPS',lines:()=>['Assalam o alaikum! Kaise hain?',mission.type==='done'?'Level mukammal! Agla shuru karein.':`Aaj ka kaam: ${mission.title}.`,'Maine GPS laga diya hai. Best of luck!'],done:()=>{const g=goal();if(g)gps={x:g.x,z:g.z,name:g.name}}},
  {icon:'🔫',name:'Gun Dealer',sub:'Hathiyar khareedein (pocket mein)',menu:(b,c)=>pickMenu('Hathiyar',Object.keys(GUNS).map(k=>[GUNS[k].i,GUNS[k].n,GUNS[k].note+(save.guns.includes(k)?' · aap ke paas hai':''),()=>{if(save.guns.includes(k)){save.gun=k;persist();toast(GUNS[k].n+' ready')}else if(pay(GUNS[k].price)){save.guns.push(k);save.gun=k;persist();toast(GUNS[k].n+' bought!',2.5)}},save.guns.includes(k)?(save.gun===k?'in hand':'owned'):GUNS[k].price+' 🪙']))},
  {icon:'🔧',name:'Mechanic Bilal',sub:'Gaari ya bike mangwayen',price:50,menu:(b,c)=>pickMenu('Kaunsi gaari?',Object.keys(MD.NAMES).map(k=>[vdefs[k].two?'🏍️':'🚗',MD.NAMES[k],'Aap ke paas pohanch jayegi',()=>{if(pay(50))startCall({...c,lines:()=>[`Ji, ${MD.NAMES[k]} chahiye?`,'Bas pohanch gayi. Aaram se chalana!'],done:()=>deliver(k)})},'50 🪙']))},
  {icon:'🚕',name:'City Taxi',sub:'Kisi bhi jagah jayen',price:40,menu:(b,c)=>pickMenu('Kahan jana hai?',Object.keys(ICON).filter(k=>P[k]).map(k=>[ICON[k],P[k].name,'Taxi ride',()=>{if(pay(40))startCall({...c,lines:()=>[`${P[k].name}? Theek hai sir.`,'Aa gaya aap ka stop!'],done:()=>teleport(k)})},'40 🪙']))},
  {icon:'🍔',name:'Burger Delivery',sub:'Poori sehat wapas',price:60,lines:()=>['Burger House, order batayen?','Garam burger pohanch gaya. Maze karein!'],cost:60,done:()=>{hero.hp=100;hero.energy=30}},
  {icon:'🚑',name:'Ambulance',sub:'Fauran ilaj',price:80,lines:()=>['Ambulance service. Ghabrayen nahi.','Ilaj ho gaya, apna khayal rakhein.'],cost:80,done:()=>{hero.hp=100}},
  {icon:'🧔',name:'Dost Ali',sub:'Saath ghoomne bulayen / bhejen',lines:()=>friends.length?['Chalo yaar, phir milte hain!']:['Haan yaar!','Abhi aaya, ruko!'],done:()=>friendToggle()},
  {icon:'👩',name:'Ammi',sub:'Ghar par baat karein',lines:()=>['Beta kahan ho?','Khana waqt pe khana aur jaldi ghar aana.','Allah hafiz!'],done:()=>{hero.hp=Math.min(100,hero.hp+20)}},
  {icon:'👮',name:'Police Helpline',sub:'Jurmana de kar maamla khatam',price:100,lines:()=>wanted>=1?['Jurmana mil gaya.','Aainda ehtiyat karein.']:['Sab theek hai, aap ke khilaf kuch nahi.'],cost:()=>wanted>=1?100:0,done:()=>{wanted=0;police=[]}}];
function friendToggle(){if(friends.length){friends=[];return}const f=newNpc('friend',hero.x+2,hero.z+2,{style:'kameez',top:4,bot:5,skin:1,hair:0});f.hp=120;const q={x:f.x,z:f.z};push(q,.5);Object.assign(f,q);friends=[f]}
function startCall(c){if(call){toast('Finish this call first');return}const cost=typeof c.cost==='function'?c.cost():c.cost;if(cost&&!pay(cost))return;closePhone();call={c,t:-1.4,i:-1,lines:c.lines()};$('callbox').style.display='block';$('cName').textContent=c.icon+' '+c.name;$('cText').textContent='Calling…';tone(440,.35,0,'sine',.1);tone(440,.35,.6,'sine',.1)}
function endCall(){call=null;$('callbox').style.display='none'}
$('cEnd').onclick=()=>endCall();
function tickCall(dt){if(photoIn){photoIn.t-=dt;if(photoIn.t<=0){const p=photoIn;photoIn=null;takePhoto(p.name);if(p.selfie)setTimeout(()=>{if(hero.emote==='selfie')hero.emote=null},500)}}
  if(!call)return;call.t+=dt;const i=Math.floor(call.t/2.4);if(call.t>=0&&i!==call.i){call.i=i;if(i<call.lines.length){$('cText').textContent=call.lines[i];tone(620,.05,0,'sine',.06);tone(520,.07,.08,'sine',.05)}else{const c=call.c;endCall();c.done()}}}
// ---------- music ----------
const TRACKS=[{name:'City Drive',wave:'triangle',step:.2,n:[392,0,440,523,0,440,392,0,330,0,392,440,0,392,330,294]},{name:'Night Chill',wave:'sine',step:.34,n:[262,330,392,494,440,392,330,0,247,311,370,466,415,370,311,0]},{name:'Dhol Beat',wave:'square',step:.16,n:[196,0,196,262,0,196,294,0,196,0,330,294,262,0,247,0]}];
const music={on:-1,t:0,i:0};
function tickMusic(dt){if(music.on<0||!sound)return;const tr=TRACKS[music.on];music.t-=dt;if(music.t>0)return;music.t=tr.step;const f=tr.n[music.i%tr.n.length];if(f)tone(f,tr.step*1.4,0,tr.wave,tr.wave==='square'?.025:.05);if(music.i%4===0){tone(tr.n[(music.i/4|0)*4%tr.n.length]/2||98,tr.step*3,0,'sine',.08);noise(120,.12,.12,'lowpass')}if(music.i%2)noise(6000,.04,.025,'highpass');music.i++}
// ---------- shops ----------
function openShop(id){const back=()=>openShop(id),list=[],title={grocery:'🛒 Grocery Store',burger:'🍔 Burger House',tech:'📱 Mobile Zone',fashion:'👕 Fashion Point',showroom:'🚗 Car Showroom',hospital:'🏥 City Hospital',police:'👮 Police Station',studio:'🎬 My Studio'}[id];let note=`Coins: <b>${fmt(save.coins)}</b> · Health: <b>${Math.round(hero.hp)}</b>`;
  const food=(name,price,hp,energy=0)=>list.push([`${name} · ${price} 🪙`,()=>{if(pay(price)){hero.hp=Math.min(100,hero.hp+hp);if(energy)hero.energy=energy;stat('shopping');toast(`${name} bought`);bought();if(mission.type==='done')return;}if(!$('over').classList.contains('show'))return;back()}]);
  if(id==='grocery'){food('🍎 Apples',10,10);food('🧃 Juice',20,25);food('🍪 Biscuits',15,15);food('🥛 Milk',25,30);food('🌴 Dates',30,35);food('⚡ Energy drink (faster 30s)',40,5,30)}
  if(id==='burger'){food('🍔 Burger',35,45);food('🍟 Fries',20,20);food('🍕 Pizza',50,70);food('☕ Chai (faster 20s)',15,10,20)}
  if(id==='tech'){list.push([save.cam?'📸 Pro camera: owned':'📸 Pro camera (+60% vlog subscribers) · 800 🪙',()=>{if(!save.cam&&pay(800))save.cam=true;persist();back()}]);list.push(['📱 Open my phone',()=>{closePanel();openPhone()}])}
  if(id==='fashion'){const o=save.outfit,names={man:'Shirt',woman:'Ladies suit',kameez:'Kameez',strong:'Sports',cap:'Cap style',beard:'Beard style'},S=Object.keys(names);
    const change=(label,fn)=>list.push([`${label} · 50 🪙`,()=>{if(pay(50)){fn();refit()}back()}]);change(`🧍 Style: ${names[o.style]}`,()=>o.style=S[(S.indexOf(o.style)+1)%S.length]);change('👕 Next shirt colour',()=>o.top=(o.top+1)%12);change('👖 Next trouser colour',()=>o.bot=(o.bot+1)%8);change('💇 Next hair colour',()=>o.hair=(o.hair+1)%6)}
  if(id==='showroom'){note+='<br>Bought vehicles stay yours and wait near your studio.';for(const[k,price]of[['cycle',100],['scooter',300],['rickshaw',500],['bike',600],['hatch',900],['van',1200],['sedan',1400],['sportbike',1500],['pickup',1600],['suv',2200],['bus',3000],['truck',3000],['sports',4000],['muscle',5000],['hyper',8000],['tank',12000],['heli',15000]])
    list.push([`${MD.NAMES[k]} · ${price} 🪙`,()=>{if(pay(price)){save.garage.push(k);if(save.garage.length>8)save.garage.shift();persist();const v=newVehicle(k,P.showroom.x+(Math.random()*10-5),P.showroom.z-3,1.5708);v.spawned=true;vehicles.push(v);closePanel();toast(`${MD.NAMES[k]} is waiting outside!`,3)}else back()}]);
    list.push([save.turbo?'🚀 Turbo engine: owned':'🚀 Turbo engine · 600 🪙',()=>{if(!save.turbo&&pay(600))save.turbo=true;persist();back()}])}
  if(id==='hospital')list.push(['❤️ Full treatment · 30 🪙',()=>{if(hero.hp<100&&pay(30))hero.hp=100;back()}]);
  if(id==='police')list.push([wanted>=1?'🧾 Pay fine · 100 🪙':'✅ You have a clean record',()=>{if(wanted>=1&&pay(100)){wanted=0;police=[]}back()}]);
  if(id==='studio'){if(save.video)list.push([`⬆️ Upload video (+${fmt(save.video.subs)})`,()=>{upload();back()}]);list.push(['🎥 Record a vlog',()=>{closePanel();startVlog()}],['😴 Sleep till morning',()=>{save.hour=7;hero.hp=100;persist();closePanel();toast('☀️ Good morning!')}],['🌙 Rest till night',()=>{save.hour=21;persist();closePanel()}],['👕 Change shirt (free at home)',()=>{save.outfit.top=(save.outfit.top+1)%12;refit();back()}])}
  panel(`<h2>${title}</h2><p>${note}</p>`,[...list,['⬅ Leave counter',closePanel,true]])}
// ---------- cheat codes ----------
const CATS=['🚗 Vehicles','👕 Clothes','🕐 Time & weather','✈️ Teleport','💰 Money & fame','⚡ Powers','🏍️ Vehicle powers','🧍 People','🚦 Traffic','🎥 Camera & colours','🧰 More'];
const CHEATS=[];
const cheat=(code,cat,name,run,on)=>CHEATS.push({code,cat,name,run,on});
const flag=(code,cat,name,key,val=true,off=false,after)=>cheat(code,cat,name,()=>{mods[key]=mods[key]===val?off:val;if(after)after()},()=>mods[key]===val);
{const COLN=['Red','White','Black','Blue','Yellow','Green','Grey','Maroon'];Object.keys(MD.NAMES).forEach((k,i)=>COLN.forEach((c,j)=>cheat(1001+i*10+j,0,`${c} ${MD.NAMES[k]}`,()=>deliver(k,j))));
 ['Shirt style','Ladies suit','Kameez shalwar','Sports body','Cap style','Beard style'].forEach((n,i)=>cheat(2001+i,1,n,()=>{save.outfit.style=['man','woman','kameez','strong','cap','beard'][i];refit()}));
 cheat(2000,1,'Surprise outfit',()=>{const o=randLook();save.outfit=o;refit()});
 ['Red','Teal','Purple','Orange','Blue','Gold','Pink','White','Navy','Green','Maroon','Sky blue'].forEach((n,i)=>cheat(2101+i,1,n+' shirt',()=>{save.outfit.top=i;refit()}));
 ['Navy','Denim','Plum','Khaki','Dark blue','White','Black','Olive'].forEach((n,i)=>cheat(2201+i,1,n+' trousers',()=>{save.outfit.bot=i;refit()}));
 ['Light','Wheat','Brown','Fair','Deep','Tan'].forEach((n,i)=>cheat(2301+i,1,n+' skin tone',()=>{save.outfit.skin=i;refit()}));
 ['Black','Dark brown','Brown','Jet black','Grey','Auburn'].forEach((n,i)=>cheat(2401+i,1,n+' hair',()=>{save.outfit.hair=i;refit()}));
 for(let h=0;h<24;h++)cheat(3000+h,2,`Time ${String(h).padStart(2,'0')}:00`,()=>save.hour=h);
 [['Freeze time',0],['Normal time speed',1],['Fast time',12],['Very fast time',60]].forEach(([n,v],i)=>cheat(3030+i,2,n,()=>mods.timeRate=v,()=>mods.timeRate===v));
 [['Clear sky','clear'],['Cloudy','cloudy'],['Rain','rain'],['Thunder storm','storm'],['Fog','fog'],['Snow','snow']].forEach(([n,w],i)=>cheat(3101+i,2,n,()=>mods.weather=w,()=>mods.weather===w));
 Object.keys(ICON).filter(k=>P[k]).forEach((k,i)=>cheat(4001+i,3,'Go to '+P[k].name,()=>teleport(k)));
 let n=0;for(const x of[-72,0,72])for(const z of[-72,0,72]){n++;cheat(4100+n,3,`Go to Chowk ${n}`,()=>teleport({x:x+8.5,z:z+10}))}
 [[100,5001],[1000,5002],[10000,5003],[100000,5004]].forEach(([v,c])=>cheat(c,4,`+${fmt(v)} coins`,()=>{save.coins+=v;persist()}));
 [[1000,5011],[10000,5012],[100000,5013],[1000000,5014]].forEach(([v,c])=>cheat(c,4,`+${fmt(v)} subscribers`,()=>{save.subs+=v;persist()}));
 cheat(5020,4,'+1 strength',()=>{save.str=Math.min(10,save.str+1);persist()});cheat(5021,4,'Maximum strength',()=>{save.str=10;persist()});
 cheat(5030,4,'Coin rain around me',()=>{for(let i=0;i<30;i++){const c=coins[i],q={x:hero.x+Math.cos(i*2.4)*(2+i*.45),z:hero.z+Math.sin(i*2.4)*(2+i*.45)};push(q,.4);Object.assign(c,q,{t:0})}});
 flag(6001,5,'Super jump','superJump');flag(6002,5,'Super speed','superSpeed');flag(6003,5,'Moon gravity','moon');flag(6004,5,'God mode (no damage)','god');flag(6005,5,'One punch knock out','onePunch');
 flag(6006,5,'Giant hero','heroScale',1.8,1);flag(6007,5,'Mini hero','heroScale',.55,1);flag(6008,5,'Mega giant hero','heroScale',3.2,1);flag(6009,5,'Big head','headScale',2.2,1);flag(6010,5,'Tiny head','headScale',.55,1);
 flag(6011,5,'Air jump (double flip)','airJump');flag(6012,5,'Flying (keep pressing jump)','fly');flag(6013,5,'Police ignore me','noWanted',true,false,()=>{wanted=0;police=[]});flag(6014,5,'Slow motion','slow',.45,1);flag(6015,5,'Fast motion','slow',1.6,1);
 flag(6016,5,'Coin magnet','magnet');flag(6017,5,'Rainbow clothes','rainbow');flag(6018,5,'Dizzy walk','drunk');flag(6019,5,'Fireworks party','party');
 flag(6501,6,'Unlimited nitro (hold Nitro)','nitro');flag(6502,6,'Vehicle jump (HOP button)','carJump');flag(6503,6,'Never crash','noCrash');flag(6504,6,'Double top speed','vehTop',1.8,1);flag(6505,6,'Rocket top speed','vehTop',2.8,1);flag(6506,6,'Giant vehicles','vehScale',1.6,1);flag(6507,6,'Mini vehicles','vehScale',.65,1);
 cheat(6508,6,'Turbo engine for free',()=>{save.turbo=true;persist()});cheat(6509,6,'Bring all parked vehicles here',()=>{vehicles.filter(v=>v!==hero.ride).slice(0,10).forEach((v,i)=>{const a=i*.628,q={x:hero.x+Math.sin(a)*8,z:hero.z+Math.cos(a)*8};push(q,1.5);Object.assign(v,q,{v:0,y:groundAt(q.x,q.z),air:false,pitch:0,yaw:a+1.57})})});
 cheat(6510,6,'Remove called vehicles',()=>{for(let i=vehicles.length-1;i>=0;i--)if(vehicles[i].spawned&&vehicles[i]!==hero.ride)vehicles.splice(i,1)});cheat(6511,6,'Park vehicles back',()=>vehicles.forEach(v=>{if(v!==hero.ride){[v.x,v.z,v.yaw]=v.home;v.v=0;v.air=false;v.pitch=0;v.y=groundAt(v.x,v.z)}}));
 cheat(6512,6,'Launch my vehicle into the sky',()=>{const v=hero.ride;if(!v){toast('Get on a vehicle first');return false}v.vy=16;v.air=true;v.airT=0});
 [['Everyone dances','dance'],['Everyone waves','wave'],['Everyone cheers','cheer'],['Everyone sits','sit'],['Everyone freezes','freeze'],['Everyone follows me','follow'],['Everyone gets angry','angry'],['Everyone runs away','run']].forEach(([t,v],i)=>flag(7001+i,7,t,'npc',v,'',()=>{if(!mods.npc)walkers.forEach(p=>{p.angry=false;if(p.state!=='down')p.state='walk'})}));
 [['No people',0],['Few people',.4],['Normal crowd',1],['Double crowd',1.8],['Festival crowd',2.6]].forEach(([t,v],i)=>cheat(7010+i,7,t,()=>{mods.npcCount=v;crowd()},()=>mods.npcCount===v));
 flag(7020,7,'People with big heads','npcHead',2.1,1);flag(7021,7,'Giant people','npcScale',1.7,1);flag(7022,7,'Tiny people','npcScale',.55,1);flag(7023,7,'Everyone looks like me','clones');cheat(7024,7,'Call / send home my friend',()=>friendToggle(),()=>friends.length>0);
 cheat(7025,7,'Boxing champion comes outside',()=>{const p=newNpc('walk',hero.x+Math.sin(hero.yaw)*4,hero.z+Math.cos(hero.yaw)*4,{style:'strong',top:6,bot:6,skin:4,hair:3});p.hp=200;p.state='fight';p.t=60;p.angry=true;walkers[0]=p});
 [['No traffic',0],['Light traffic',.4],['Normal traffic',1],['Heavy traffic',1.6],['Traffic jam',2.4]].forEach(([t,v],i)=>cheat(7501+i,8,t,()=>{mods.trafficCount=v;flow()},()=>mods.trafficCount===v));
 [['Only two-wheelers','bikes'],...['sedan','hatch','suv','sports','muscle','hyper','tank','heli','pickup','van','bus','truck','rickshaw','bike','sportbike','scooter','cycle'].map(k=>[`Only ${MD.NAMES[k]} traffic`,k]),['All vehicle types','']].forEach(([t,v],i)=>cheat(7510+i,8,t,()=>{mods.traffic=v;retraffic()},()=>mods.traffic===v));
 flag(7530,8,'Freeze traffic','traffic','freeze','');[['Slow traffic',.45],['Normal traffic speed',1],['Racing traffic',2]].forEach(([t,v],i)=>cheat(7531+i,8,t,()=>mods.trafficSpeed=v,()=>mods.trafficSpeed===v));
 [['First person camera',3],['Normal camera',0],['Top view camera',4],['Far camera',2],['Close camera',1]].forEach(([t,v],i)=>cheat(8001+i,9,t,()=>{mods.view=null;cfg.view=v;saveCfg()},()=>cfg.view===v));
 [['Red world',[1.5,.65,.65]],['Green world',[.7,1.4,.7]],['Blue world',[.65,.8,1.6]],['Pink world',[1.5,.8,1.25]],['Golden world',[1.45,1.15,.6]],['Purple world',[1.15,.7,1.55]],['Night vision',[1.4,2.8,1.4]],['Dark mode',[.5,.5,.55]],['Bright world',[1.35,1.35,1.35]],['Normal colours',[1,1,1]]].forEach(([t,v],i)=>cheat(8011+i,9,t,()=>mods.tint=v,()=>mods.tint.join()===v.join()));
 cheat(8030,9,'Shadows on / off',()=>mods.shadows=!mods.shadows,()=>mods.shadows);cheat(8031,9,'Smooth graphics on / off',()=>{cfg.low=!cfg.low;cfg.auto=true;saveCfg();layout();crowd();flow()},()=>cfg.low);
 cheat(9000,10,'Turn off ALL cheats',()=>{mods=MODS0();crowd();flow();retraffic();walkers.forEach(p=>{p.angry=false;p.state='walk'})});
 cheat(9001,10,'Full health',()=>{hero.hp=100;hero.down=0});cheat(9002,10,'Complete this mission',()=>{if(mission.type!=='done'){closePhone();finish()}});cheat(9003,10,'Restart this mission',()=>{if(mission.type!=='done')startMission()});
 cheat(9004,10,'Clear police stars',()=>{wanted=0;police=[]});cheat(9005,10,'Five police stars',()=>{mods.noWanted=false;wanted=5;wantedT=40});
 cheat(9006,10,'Big fireworks',()=>{for(let i=0;i<5;i++)burst(hero.x+rand(-10,10),rand(7,14),hero.z+rand(-10,10),pick([[1,.2,.5],[.3,.8,1],[1,.85,.2],[.5,1,.4]]),40,9)});
 cheat(9007,10,'Everyone nearby falls asleep',()=>everyone().forEach(p=>{if(dist(p)<14&&p.kind!=='clerk'){p.state='down';p.t=6;p.anim=0}}));cheat(9008,10,'Wake everyone up',()=>everyone().forEach(p=>{if(p.state==='down')p.t=0}));
 cheat(9009,10,'GPS to my mission',()=>{const g=goal();if(g)gps={x:g.x,z:g.z,name:g.name}});cheat(9010,10,'Back to my studio',()=>resetPlace());cheat(9011,10,'Start vlog recording',()=>{closePhone();startVlog()});
 cheat(9012,10,'Upload my video now',()=>upload());cheat(9013,10,'Take a photo',()=>{closePhone();photoIn={t:.25,name:placeName()}});cheat(9014,10,'Backflip now',()=>{closePhone();jump();setTimeout(jump,160)});
 cheat(9015,10,'Big stunt bonus',()=>addStunt(1000,'CHEAT BONUS'))}
function runCheat(code){const c=CHEATS.find(c=>c.code===+code);if(!c){toast('❌ Wrong code');tone(140,.3,0,'square',.12);return false}if(c.run()===false)return false;stat('cheats');play([700,900,1200]);toast(`🔑 ${c.name}${c.on?(c.on()?' · ON':' · OFF'):''}`,2.4);return true}
function keypad(k){if(app!=='cheats')return;if(k==='Backspace')typed=typed.slice(0,-1);else if(k==='Enter'){if(typed){const ok=runCheat(typed);typed='';if(ok)closePhone()}}else if(typed.length<4)typed+=k;
  const d=$('disp');if(d)d.textContent=typed||'ENTER CODE';if(typed.length===4&&k!=='Backspace'){const code=typed;setTimeout(()=>{if(typed===code&&phoneOpen()&&app==='cheats'){typed='';if(runCheat(code))closePhone();else if($('disp'))$('disp').textContent='WRONG CODE'}},250)}}
$('bPhone').onclick=()=>openPhone();$('pClose').onclick=closePhone;$('pHome').onclick=()=>showApp('home');$('pBack').onclick=()=>app==='home'?closePhone():showApp($('pBody').querySelector('.full')?'gallery':$('pTitle').textContent.endsWith('?')?'calls':'home');
boot();
