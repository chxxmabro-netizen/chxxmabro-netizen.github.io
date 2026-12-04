// Shared helpers for all CyberCraft games: top bar, scores, sound, popups.
const Kit=(()=>{
  const $=id=>document.getElementById(id);
  const get=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}};
  const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  let cfg,sound=get('cc_sound',true),ac=null,best=0,score=0,startBest=0;
  function tone(f,d=.14,delay=0,type='triangle',vol=.18){
    if(!sound)return;
    try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
      const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;
      g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}
  }
  const play=(notes,type)=>notes.forEach((f,i)=>tone(f,.18,i*.08,type));
  const buzz=p=>{try{if(sound&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
  function confetti(n=60){
    const c=['#00f0ff','#ff2bd6','#ffc233','#7ed957','#8f7bff'];
    for(let i=0;i<n;i++){const d=document.createElement('div');d.className='bit';d.style.background=c[i%5];d.style.left='50%';d.style.top='42%';document.body.appendChild(d);
      const x=(Math.random()-.5)*innerWidth,y=(Math.random()-.7)*innerHeight*.8;
      d.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${x*.7}px,${y}px) rotate(300deg)`,opacity:1,offset:.6},{transform:`translate(${x}px,${y+180}px) rotate(500deg)`,opacity:0}],{duration:1100+Math.random()*500,easing:'ease-out'});
      setTimeout(()=>d.remove(),1600)}
  }
  function toast(t){document.querySelectorAll('.toast').forEach(e=>e.remove());const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1050)}
  const stars=n=>'⭐'.repeat(n)+'☆'.repeat(3-n);
  let touch=matchMedia('(pointer: coarse)').matches,shownAt=0;
  // phones get on-screen controls, computers use the keyboard; switches by itself
  function setTouch(v){document.body.classList.toggle('touch',v);if(v!==touch){touch=v;dispatchEvent(new Event('resize'))}}
  function stick(el,fn){const knob=el.firstElementChild;let id=null;
    const move=e=>{const r=el.getBoundingClientRect(),m=r.width/2;let dx=(e.clientX-r.left-m)/(m*.7),dy=(e.clientY-r.top-m)/(m*.7);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}knob.style.transform=`translate(${dx*m*.5}px,${dy*m*.5}px)`;fn(dx,dy)};
    const end=e=>{if(e.pointerId!==id)return;id=null;knob.style.transform='';fn(0,0)};
    el.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;try{el.setPointerCapture(id)}catch(x){}move(e)});
    el.addEventListener('pointermove',e=>{if(e.pointerId===id)move(e)});
    ['pointerup','pointercancel','lostpointercapture'].forEach(n=>el.addEventListener(n,end))}
  // canvas covers the whole screen; the game world stays clear of the top bar and the thumbs
  function screen(cv,ww,wh){const st=cv.parentElement,w=st.clientWidth,h=st.clientHeight,d=devicePixelRatio||1,top=62;
    let zone=touch?8:46,k=Math.min(w/ww,(h-top-zone)/wh);
    if(touch&&(w-ww*k)/2<150){zone=Math.min(150,h*.25);k=Math.min(w/ww,(h-top-zone)/wh)}
    const ox=(w-ww*k)/2,oy=top+(h-top-zone-wh*k)/2;cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.getContext('2d').setTransform(d*k,0,0,d*k,d*ox,d*oy);
    return{x:-ox/k,y:-oy/k,w:w/k,h:h/k}}
  let ask=null;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
  function install(b){
    if(matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches&&!document.fullscreenElement){b.textContent='✅ Already installed';return}
    if(ask){const p=ask;ask=null;p.prompt();return}
    let n=$('ihelp');if(!n){n=document.createElement('p');n.id='ihelp';n.style.margin='10px 0 0';b.after(n)}
    n.textContent=/iphone|ipad|ipod/i.test(navigator.userAgent)?'In Safari tap Share, then "Add to Home Screen".':'Open your browser menu (⋮) and choose "Install app" or "Add to Home screen".';
  }
  async function share(b){const url=location.href.split(/[?#]/)[0];
    try{if(navigator.share)await navigator.share({title:cfg.name,text:`Play ${cfg.name} free on CyberCraft Games!`,url});else{await navigator.clipboard.writeText(url);b.textContent='✅ Link copied'}}catch(e){}}
  function settings(){
    const full=document.fullscreenEnabled;
    popup('<h2>⚙️ Paused</h2>',[['▶ Resume',close,true],[sound?'🔊 Sound: On':'🔇 Sound: Off',b=>{sound=!sound;set('cc_sound',sound);$('snd').textContent=sound?'🔊':'🔇';b.textContent=sound?'🔊 Sound: On':'🔇 Sound: Off'}],
      ...(full?[['⛶ Full screen',()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}}]]:[]),['⬇️ Install this game',install],['📤 Share this game',share],...(cfg.id==='farm'?[]:[['🔁 Restart',()=>begin(!!cfg.retry)]])]);
  }
  addEventListener('pointerdown',e=>{if(e.pointerType==='touch')setTouch(true)},true);
  addEventListener('keydown',e=>{
    if(/^(Arrow|[wasd]$)/.test(e.key))setTouch(false);
    const o=$('overlay');if(!o||e.repeat)return;
    if(o.classList.contains('show')){if((e.key==='Enter'||e.key===' ')&&Date.now()-shownAt>500){const b=o.querySelector('.btn.main');if(b){e.preventDefault();b.click()}}}
    else if(e.key==='p'||e.key==='P'||e.key==='Escape')settings();
  });
  function popup(html,buttons){
    shownAt=Date.now();
    const o=$('overlay'),p=o.firstElementChild;p.innerHTML=html;
    buttons.forEach(([label,fn,main])=>{const b=document.createElement('button');b.className='btn'+(main?' main':'');b.textContent=label;b.onclick=()=>fn(b);p.appendChild(b)});
    const a=document.createElement('a');a.className='btn';a.href='./?home';a.textContent='🏠 All games';p.appendChild(a);
    o.classList.add('show');
  }
  const close=()=>$('overlay').classList.remove('show');
  function setScore(n){score=n;$('score').textContent=n;if(n>best){best=n;set('cc_best_'+cfg.id,n);$('best').textContent=n}}
  // Level finished: show stars and move on. The games never run out of levels.
  function levelDone(level,starCount,info,next){
    confetti(110);play([523,659,784,1047]);
    popup(`<h2>🎉 Level ${level} complete!</h2><p style="font-size:2rem;margin:4px 0">${stars(starCount)}</p><p>${info}</p>`,[[`▶ Level ${level+1}`,()=>{close();next()},true]]);
  }
  function over(title='Game Over',info=''){
    const record=score>startBest;
    if(record){confetti(90);play([523,659,784,1047])}else{play([392,330,262],'sawtooth');buzz([90,50,90])}
    setTimeout(()=>popup(`<h2>${record?'🏆 New Record!':title}</h2><p class="big">${score}</p><p>${info||(record?'Amazing! You beat your best.':'Best: '+best+'. Try again!')}</p>`,
      [...(cfg.revive?[['❤️ Continue playing',()=>{close();cfg.revive()},true]]:[]),[cfg.retry?'🔁 Retry level':'🔁 Start again',()=>begin(!!cfg.retry),!cfg.revive],['📤 Share score',async b=>{
        const text=`I scored ${score} in ${cfg.name} by CyberCraft Games! Can you beat me? ${location.protocol.startsWith('http')?location.href:''}`;
        try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);b.textContent='✅ Copied!'}}catch(e){}}]]),600);
  }
  function begin(resume){close();startBest=best;setScore(0);cfg.start(resume===true)}
  function init(c){
    if(c.full)document.querySelector('.app').classList.add('full');document.body.classList.toggle('touch',touch);
    cfg=c;best=get('cc_best_'+c.id,0);startBest=best;
    document.querySelector('.app').insertAdjacentHTML('afterbegin',`<div class="top"><a class="ico" href="./?home" aria-label="All games">🏠</a><div class="title">${c.name}</div><button class="ico" id="snd" aria-label="Sound"></button><button class="ico" id="gear" aria-label="Settings">⚙️</button></div>
      <div class="stats"><div class="stat"><span>Score</span><b id="score">0</b></div><div class="stat"><span>Best</span><b id="best">${best}</b></div>${(c.extra||[]).map(([id,l])=>`<div class="stat"><span>${l}</span><b id="${id}">0</b></div>`).join('')}</div>`);
    document.body.insertAdjacentHTML('beforeend','<div class="overlay" id="overlay"><div class="panel"></div></div>');
    const icon=()=>$('snd').textContent=sound?'🔊':'🔇';icon();
    $('gear').onclick=settings;
    $('snd').onclick=()=>{sound=!sound;set('cc_sound',sound);icon();tone(660)};
    const saved=c.resume&&c.resume();
    const menu=()=>popup(`<h2>${c.name}</h2><p>${c.help}</p>${c.keys?`<p class="kb">⌨️ ${c.keys}<br>Enter: start · P: pause</p>`:''}`,saved?[['▶ '+saved,()=>begin(true),true],['🔁 New game',()=>begin(false)]]:[['▶ Play',()=>begin(false),true]]);
    set('cc_recent',[c.id,...get('cc_recent',[]).filter(i=>i!==c.id)].slice(0,4));
    if(/[?&]install/.test(location.search))popup(`<h2>⬇️ ${c.name}</h2><p>Install this game on your phone or computer. It gets its own icon and works offline after it has loaded once.</p>`,[['⬇️ Install this game',install,true],['▶ Play now',menu]]);else menu();
    if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
  // press-and-hold button: calls fn(true) while held
  function hold(el,fn){const on=v=>e=>{e.preventDefault();el.classList.toggle('down',v);fn(v)};
    el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(x){}on(true)(e)});['pointerup','pointercancel','lostpointercapture'].forEach(n=>el.addEventListener(n,on(false)));el.addEventListener('contextmenu',e=>e.preventDefault())}
  // sharp canvas that fills the stage with a fixed logical size
  function fit(cv,w,h){const st=cv.parentElement;let used=0;[...st.children].forEach(c=>{if(c!==cv)used+=c.offsetHeight+10});
    const k=Math.max(.3,Math.min(st.clientWidth/w,(st.clientHeight-used)/h)),d=devicePixelRatio||1;cv.style.width=w*k+'px';cv.style.height=h*k+'px';cv.width=Math.round(w*k*d);cv.height=Math.round(h*k*d);cv.getContext('2d').setTransform(k*d,0,0,k*d,0,0)}
  const coins={get:()=>get('cc_coins',0),add(n){set('cc_coins',Math.max(0,get('cc_coins',0)+n));const e=$('coins');if(e)e.textContent=get('cc_coins',0)}};
  return{coins,hold,fit,stick,screen,init,setScore,over,levelDone,get,set,popup,close,tone,play,buzz,confetti,toast,get score(){return score},get paused(){return document.hidden||$('overlay').classList.contains('show')}};
})();
