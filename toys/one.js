// Toys for chapter one: how an AI works. This file holds what the six share, each toy has a file of
// its own beside it: ada, theo, cora, olive, penny and hal. Styles are in one.css.
window.One=(()=>{
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
 const num=n=>Math.round(n).toLocaleString('en-US')
 // Timers and frames that all stop together when the toy is put away.
 function clock(){
  const timers=new Set();let frame=0,off=false
  return {
   after(ms,f){const t=setTimeout(()=>{timers.delete(t);f()},ms);timers.add(t);return t},
   cancel(t){clearTimeout(t);timers.delete(t)},
   // Calls f(0..1) for ms milliseconds, then done. A new run replaces the old one.
   run(ms,f,done){
    cancelAnimationFrame(frame);let t0=0
    const step=t=>{if(off)return;t0||=t;const k=Math.min(1,(t-t0)/ms);f(k);k<1?frame=requestAnimationFrame(step):done?.()}
    frame=requestAnimationFrame(step)
   },
   halt(){cancelAnimationFrame(frame)},
   stop(){off=true;cancelAnimationFrame(frame);timers.forEach(clearTimeout);timers.clear()}
  }
 }
 // One line to take along to a real assistant, and an honest note about what the toy leaves out.
 const ending=(take,note)=>`<p class="t1-take"><b>With a real assistant</b>${take}</p><p class="t1-note">${note}</p>`
 // A row of choices where exactly one is pressed.
 function choose(row,pick){
  const all=[...row.children]
  const set=i=>all.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
  all.forEach((b,i)=>b.onclick=()=>{set(i);pick(i)})
  return set
 }
 // The filled part of a slider follows its knob.
 const fill=r=>r.style.setProperty('--at',(r.value-r.min)/(r.max-r.min)*100+'%')
 return {esc,num,clock,ending,choose,fill}
})()
