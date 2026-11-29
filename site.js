// Shows the social buttons and contact details from links.js
(()=>{
  const L=window.CC_LINKS||{},safe=u=>typeof u==='string'&&/^https:\/\//.test(u.trim())?u.trim():'';
  const items=[[safe(L.youtube),'yt','▶','YouTube'],[safe(L.instagram),'ig','📷','Instagram']].filter(i=>i[0]);
  const make=(box,list)=>list.forEach(([url,cls,icon,name])=>{const a=document.createElement('a');a.href=url;a.className=cls;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',name);a.append(icon+' ');const s=document.createElement('span');s.textContent=name;a.append(s);box.append(a)});
  if(items.length){const side=document.createElement('div');side.className='social';make(side,items);document.body.append(side);
    document.querySelectorAll('.follow').forEach(f=>make(f,items))}
  const c=document.getElementById('contacts');
  if(c){const rows=items.map(i=>[i[3],i[0],i[0]]);const mail=(L.email||'').trim();if(/^[^@\s]+@[^@\s]+$/.test(mail))rows.unshift(['Email',mail,'mailto:'+mail]);
    if(rows.length){c.innerHTML='';rows.forEach(([n,t,u])=>{const p=document.createElement('p'),b=document.createElement('b'),a=document.createElement('a');b.textContent=n+': ';a.href=u;a.textContent=t;p.append(b,a);c.append(p)})}}
})();
