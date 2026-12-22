// Cora: a desk with room for fourteen sheets. The answers are scripted, but which one appears
// depends only on what lies on the desk at that moment.
;(()=>{
const {clock,ending,choose}=One
const ROOM=14
const PAPERS={
 frost:{name:'Frost & Son',size:3,gist:'9,000 kr for the winter, every visit included',tint:'#fffaf0',ink:'#a3242c'},
 plough:{name:'Polar Plough',size:3,gist:'6,500 kr for ten visits, then 500 kr each',tint:'#eef5fb',ink:'#2f5f8a'},
 note:{name:'A small note',size:1,gist:'“Last winter: 18 visits”',tint:'#ffe487',ink:'#6b4a00'},
 chat:{name:'Old chat',size:4,gist:'Somewhere in it: lunch on the 27th, at one',tint:'#f1e9f7',ink:'#6a4a9c'},
 manual:{name:'Blower manual',size:5,gist:'All about the snow blower. Starting it: page 31',tint:'#e4efe4',ink:'#2c6648'}
}
const ASK=[
 ['The offers','Which snow clearing offer is cheaper for us?',['frost','plough','note']],
 ['The lunch','When did we say lunch was?',['chat']],
 ['The blower','How do I start the snow blower?',['manual']]
]
// desk is a list of ids, oldest first. Returns [answer, what to notice, mood].
function answer(k,desk){
 const has=id=>desk.includes(id),stray=desk.filter(id=>!ASK[k][2].includes(id)).reduce((s,id)=>s+PAPERS[id].size,0)
 if(k===1)return has('chat')?['The 27th, at one o’clock.','It’s only in the old chat, and the old chat is on the desk.','good']
  :['I don’t have anything about a lunch. When did you talk about it?','You remember that chat. The desk doesn’t.','poor']
 if(k===2)return has('manual')?['Open the manual at page 31. The steps are there.','The thick manual is clutter for one question and the answer to another.','good']
  :['Usually: fuel on, choke out, pull the cord. I can’t see your model.','A general guess. Without the manual it fills in what is common.','so']
 const a=has('frost'),b=has('plough'),n=has('note')
 if(!a&&!b)return [n?'You had 18 visits last winter. I can’t see any offers to compare.':'I can’t see any offers. Could you share them?','The offers exist. They just aren’t on the desk.','poor']
 if(!a||!b)return [a?'Frost & Son asks 9,000 kr for the whole winter. I have nothing to compare it with.':`Polar Plough asks 6,500 kr for ten visits, then 500 kr each.${n?' With 18 visits that makes 10,500 kr.':''} I have nothing to compare it with.`,'Half the question is still off the desk.','so']
 if(!n)return ['Polar Plough, 6,500 kr against 9,000. But extra visits cost 500 kr each, and I can’t see how many you need.','One small note would settle it.','so']
 if(stray>=5)return ['Polar Plough. It asks 6,500 kr, and Frost & Son asks 9,000.','Wrong, and the note was on the desk! It got lost beside a thick pile about something else.','bad']
 return ['Frost & Son, 9,000 kr. With 18 visits Polar Plough comes to 6,500 + 8 × 500 = 10,500 kr.',stray?'It still found the note. A thicker pile might hide it.':'One small note turned the answer around.','good']
}
function put(desk,id){
 const next=[...desk.filter(x=>x!==id),id],fell=[],used=()=>next.reduce((s,x)=>s+PAPERS[x].size,0)
 while(used()>ROOM)fell.push(next.shift())
 return {desk:next,fell}
}
One.cora={PAPERS,ROOM,answer,put}
const sheet=p=>`<svg viewBox="0 0 34 40" aria-hidden="true"><path d="M2 2h22l8 8v28H2z" fill="${p.tint}" stroke="${p.ink}" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 2v8h8" fill="none" stroke="${p.ink}" stroke-width="1.6"/><path d="M7 16h19M7 22h15M7 28h18" stroke="${p.ink}" stroke-width="1.8" stroke-linecap="round" opacity=".55"/></svg>`

Toys.add(1,2,{
 title:'A desk with fourteen sheets',lead:'It can only use what lies on the desk.',
 icon:'<svg viewBox="0 0 48 48"><path d="M3 27h42l-3 7H6z" fill="#a8672f" stroke="#6b3d18" stroke-width="2" stroke-linejoin="round"/><path d="M9 34v10M39 34v10" stroke="#6b3d18" stroke-width="4" stroke-linecap="round"/><path d="M8 9l14-3 4 18-15 3z" fill="#fffaf0" stroke="#8a5a2b" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 14l8-1.700M13 19l8-1.7" stroke="#a3242c" stroke-width="2" stroke-linecap="round"/><path d="M29 16l9 1-1 10h-9z" fill="#ffe487" stroke="#a97928" stroke-width="1.8" stroke-linejoin="round"/></svg>',
 mount(box,kit){
  const time=clock(),ids=Object.keys(PAPERS);let desk=[],ask=0,ghost=null,moved=false,drop=null,fell=''
  const root=kit.el('div','t1 cora',`
   <div class="t1-pick" role="group" aria-label="Your question">${ASK.map(a=>`<button>${a[0]}</button>`).join('')}</div>
   <div class="cora-desk"><div class="cora-top"></div><p class="cora-room"></p></div>
   <div class="cora-reply"><p class="cora-q"></p><p class="cora-a"></p><p class="cora-why"></p><p class="cora-fell"></p></div>
   <div class="cora-shelf" role="group" aria-label="Papers. Press one to put it on the desk or take it off">${ids.map(id=>{const p=PAPERS[id];return `<button data-id="${id}" aria-pressed="false">${sheet(p)}<span><b>${p.name}</b><small>${p.size} sheet${p.size>1?'s':''}<em></em></small></span><i>${p.gist}</i></button>`}).join('')}</div>
   ${ending('It answers from what it has been given right now. Hand it the two papers that matter, not the whole drawer, and start a new chat when you change the subject.',
   'A scripted model of a desk, with no AI behind it. Here the note gets lost when five or more sheets are beside the point. Real models have far bigger desks, and nobody can say exactly when one will overlook a detail. Some apps shorten or summarise old messages where this desk simply drops them.')}`)
  box.append(root)
  const q=s=>root.querySelector(s),top=q('.cora-top'),set=choose(q('.t1-pick'),i=>{ask=i;fell='';kit.sfx('knock');show();kit.say('')})
  const lying=id=>top.querySelector(`.lie[data-id=${id}]`)
  function show(){
   const used=desk.reduce((s,id)=>s+PAPERS[id].size,0),[say,why,mood]=answer(ask,desk)
   // Papers that stay are kept, so only new ones land.
   ;[...top.children].forEach(e=>{if(!desk.includes(e.dataset.id))e.remove()})
   desk.forEach((id,i)=>{
    let e=lying(id)
    if(!e){const p=PAPERS[id];e=kit.el('button','lie',`<b>${p.name}</b>`);e.dataset.id=id;e.style.cssText=`flex-grow:${p.size};--tint:${p.tint};--ink:${p.ink};--turn:${(ids.indexOf(id)*37%5-2)*.9}deg`;e.setAttribute('aria-label',`Take ${p.name} off the desk`)}
    if(top.children[i]!==e)top.insertBefore(e,top.children[i]||null)
   })
   top.style.setProperty('--free',ROOM-used);top.classList.toggle('empty',!used)
   q('.cora-room').innerHTML=`<span>${used} of ${ROOM} sheets</span><i>${Array.from({length:ROOM},(_,i)=>`<u${i<used?' class="on"':''}></u>`).join('')}</i>`
   q('.cora-q').textContent=ASK[ask][1];q('.cora-a').textContent=say;q('.cora-why').textContent=why;q('.cora-fell').textContent=fell;q('.cora-reply').dataset.mood=mood
   root.querySelectorAll('.cora-shelf button').forEach(b=>{const on=desk.includes(b.dataset.id);b.setAttribute('aria-pressed',on);b.querySelector('em').textContent=on?' · on desk':b.dataset.fell?' · fell off':''})
  }
  function lay(id){
   const r=put(desk,id);desk=r.desk;fell=r.fell.length?`The desk was full. ${r.fell.map(f=>PAPERS[f].name).join(' and ')}, there the longest, fell off.`:'';root.querySelectorAll('[data-fell]').forEach(b=>delete b.dataset.fell)
   for(const f of r.fell){
    q(`.cora-shelf [data-id=${f}]`).dataset.fell=1
    if(kit.reduce)continue
    const e=lying(f),d=q('.cora-desk'),a=e.getBoundingClientRect(),b=d.getBoundingClientRect(),g=kit.el('div','lie gone',e.innerHTML)
    g.setAttribute('aria-hidden','true');g.style.cssText=`${e.style.cssText};left:${a.left-b.left}px;top:${a.top-b.top}px;width:${a.width}px`;d.append(g);time.after(900,()=>g.remove())
   }
   kit.done();kit.sfx(r.fell.length?'drift':'rustle');show()
   kit.say(fell+' '+q('.cora-a').textContent)
  }
  function lift(id,back){desk=desk.filter(x=>x!==id);fell='';kit.done();kit.sfx('hop');show();kit.say(q('.cora-a').textContent);if(back)q(`.cora-shelf [data-id=${id}]`).focus({preventScroll:true})}
  root.onclick=e=>{
   const b=e.target.closest('[data-id]');if(!b||moved)return
   const id=b.dataset.id;desk.includes(id)?lift(id,b.classList.contains('lie')):lay(id)
  }
  // With a mouse the papers can be dragged as well. A finger taps, so that it can still scroll.
  root.onpointerdown=e=>{
   const b=e.target.closest('[data-id]');if(!b||e.pointerType==='touch'||e.button)return
   const id=b.dataset.id,x0=e.clientX,y0=e.clientY
   const move=e=>{
    if(!ghost){if(Math.hypot(e.clientX-x0,e.clientY-y0)<8)return;ghost=kit.el('div','cora-ghost',sheet(PAPERS[id]));root.append(ghost);root.classList.add('drag')}
    const r=root.getBoundingClientRect();ghost.style.translate=`${e.clientX-r.left-26}px ${e.clientY-r.top-30}px`
   }
   const up=e=>{
    removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);drop=null
    if(!ghost)return
    ghost.remove();ghost=null;root.classList.remove('drag');moved=true;time.after(0,()=>moved=false)
    if(e.type!=='pointerup')return
    const r=q('.cora-desk').getBoundingClientRect(),over=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom,on=desk.includes(id)
    if(over&&!on)lay(id);else if(!over&&on)lift(id)
   }
   drop=()=>up({type:'pointercancel'})
   addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)
  }
  root.ondragstart=()=>false
  set(0);desk=['frost','plough'];show()
  return ()=>{drop?.();time.stop()}
 }
})
})()
