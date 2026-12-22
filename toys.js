// Something to try with your hands for every guide. This file only adds the invitation to a
// conversation and gives each toy a page to live on. The toys themselves are in toys/.
//
//  Toys.add(level,index,{title,lead,icon,mount(box,kit)})
//   title  what the toy is called, lead one line that makes you want to try it
//   icon   inline SVG, 48 by 48
//   mount  builds the toy inside `box`. It may return a function that cleans up (timers, frames)
//  kit: el(tag,class,html) reduce sfx(name) ding(...hz) say(text) load() save(value) level index done()
//   say   announces a change to screen readers, done() ticks the toy off after a first real try
window.Toys=(()=>{
 const all=new Map(),key=(l,i)=>l+'-'+i
 let state={},clean=null
 try{state=JSON.parse(localStorage.villageToys)||{}}catch{}
 const store=()=>{try{localStorage.villageToys=JSON.stringify(state)}catch{}}
 const el=(tag,cls='',html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e}
 function stop(){const f=clean;clean=null;modal.classList.remove('toy');f?.()}
 const basePanel=window.panel
 window.panel=(...args)=>{stop();basePanel(...args)}
 modal.addEventListener('close',stop)
 function open(i){
  const toy=all.get(key(level,i)),v=roster()[i],k=key(level,i),mine=()=>state[k]??={}
  panel(`<small class="toy-kick">${v.name} · Try it yourself</small><h2>${toy.title}</h2><p class="toy-lead">${toy.lead}</p><div class="toy-box"></div><p class="toy-live" aria-live="polite"></p>`,
   [['Back to '+v.name,()=>talk(i)],[$('#next').textContent,nextStop]])
  modal.classList.add('toy')
  const box=modal.querySelector('.toy-box'),live=modal.querySelector('.toy-live')
  clean=toy.mount(box,{el,reduce,ding,level,index:i,sfx:(n,d)=>window.Carols?.sfx(n,d),say:t=>live.textContent=t,
   load:()=>mine().data,save:d=>{mine().data=d;store()},done(){if(!mine().done){mine().done=true;store()}}})||null
  modal.scrollTop=0
 }
 function invite(i){
  const toy=all.get(key(level,i));if(!toy)return
  const done=state[key(level,i)]?.done
  const b=el('button','toy-card'+(done?' done':''),`<span class="toy-icon" aria-hidden="true">${toy.icon||''}</span><span><small>${done?'✓ Tried it · Play again':'Try it yourself'}</small><b>${toy.title}</b><i>${toy.lead}</i></span>`)
  b.onclick=()=>open(i)
  const after=modal.querySelector('.sample'),before=modal.querySelector('.wide')
  after?after.after(b):before?before.before(b):modal.querySelector('.bar').before(b)
 }
 const base=window.talk
 window.talk=(i,n=null)=>{base(i,n);if(n===null)invite(i)}
 return {add:(l,i,toy)=>all.set(key(l,i),toy),open}
})()
