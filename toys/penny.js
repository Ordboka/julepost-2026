// Penny: coins for paying per use against one monthly ticket. The rates are the example rates from
// her own lesson in academy.js, two and eight dollars for a million tokens in and out.
;(()=>{
const {num,clock,ending,fill}=One
const IN=2,OUT=8,TICKET=20,WEEKS=52/12,PAGE=650,STEPS=10
// What one job reads and writes. An agent takes ten turns: nine of them write 200 tokens and bring
// back 800 of results, and every turn reads everything so far once more.
function bill({jobs,pages,words,agent}){
 const start=50+pages*PAGE,answer=Math.round(words*4/3)
 const read=agent?STEPS*start+1000*(STEPS*(STEPS-1)/2):start,write=answer+(agent?(STEPS-1)*200:0)
 const reading=read*IN/1e6,writing=write*OUT/1e6,each=reading+writing,month=each*jobs*WEEKS
 return {read,write,reading,writing,each,month,even:Math.floor(TICKET/(each*WEEKS))+1}
}
One.penny={bill,TICKET}
const money=(x,small=.01)=>x<small?'$'+x.toFixed(4):'$'+x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const READY=[['Quick chats',{jobs:20,pages:0,words:200}],['Long contracts',{jobs:20,pages:80,words:500}],['Agent at work',{jobs:20,pages:20,words:500,agent:true}]]

Toys.add(1,4,{
 title:'Coins or a ticket?',lead:'Load the scale and see when a subscription pays.',
 icon:'<svg viewBox="0 0 48 48"><path d="M24 8v32M13 42h22" stroke="#8a5f1d" stroke-width="3.5" stroke-linecap="round"/><path d="M7 17l34-6" stroke="#c9973f" stroke-width="3.5" stroke-linecap="round"/><circle cx="24" cy="9" r="3.5" fill="#d9ab55" stroke="#8a5f1d" stroke-width="1.5"/><path d="M8 17l-5 13h11zM40 11l-5 13h11z" fill="none" stroke="#8a5f1d" stroke-width="1.5"/><path d="M2 30h13q-1 6-6.5 6T2 30zM34 24h13q-1 6-6.5 6T34 24z" fill="#d9ab55" stroke="#8a5f1d" stroke-width="1.5"/><ellipse cx="8.5" cy="28" rx="4.5" ry="2" fill="#ffd45e" stroke="#9a6a10"/><path d="M37 17h8v6h-8z" fill="#a3242c"/></svg>',
 mount(box,kit){
  const time=clock();let s={agent:false,...READY[0][1]},tilt=null
  const slide=(k,t,min,max,step)=>`<label data-k="${k}"><span>${t}</span><b></b><input type="range" min="${min}" max="${max}" step="${step}"></label>`
  const root=kit.el('div','t1 penny',`
   <div class="penny-two"><div class="penny-left"><svg viewBox="0 0 360 176" role="img"></svg><p class="penny-sum"><b></b><span></span></p></div>
   <div class="penny-right"><div class="t1-pick" role="group" aria-label="Examples">${READY.map(r=>`<button>${r[0]}</button>`).join('')}</div>
    ${slide('jobs','Questions a week',1,100,1)}${slide('pages','Pages sent along each time',0,100,1)}${slide('words','Words in each answer',50,2000,50)}
    <div class="t1-switches"><button role="switch" aria-checked="false"><i></i>An agent does it, in ten turns</button></div></div></div>
   <table class="penny-bill"><caption>On the till</caption><tbody></tbody></table>
   <p class="penny-even"></p>
   ${ending('Your question costs next to nothing. The long document sent along with it costs more, and an agent sends it again at every turn. Start free, and pay monthly when you notice you use it most days.',
   'Example prices only: $2 for a million tokens read, $8 for a million written, and a $20 ticket. Real prices change, tickets have limits, and an app subscription buys more than answers. Paying per use is mostly for programs that call a model directly. Here a page is 650 tokens and a month is 52 ÷ 12 weeks. Many services give a discount for reading the same text again, and that isn’t counted.')}`)
  box.append(root)
  const q=s=>root.querySelector(s),svg=q('.penny-left svg'),ready=[...q('.t1-pick').children],agent=q('[role=switch]')
  svg.innerHTML=`<path d="M20 170h320" stroke="#d8c39a" stroke-width="3" stroke-linecap="round"/><path d="M144 168q4-14 28-16V34h16v118q24 2 28 16z" fill="#b98436" stroke="#6e4511" stroke-width="2"/><path d="M176 44v104" stroke="#f3d08a" stroke-width="3" stroke-linecap="round"/>
   <g class="beam"><path d="M58 33q62-14 122-6 60-8 122 6-62-2-122 7-60-9-122-7z" fill="#d9ab55" stroke="#6e4511" stroke-width="2"/><path d="M180 28V8" stroke="#6e4511" stroke-width="3" stroke-linecap="round"/></g><circle cx="180" cy="33" r="8" fill="#f1cf86" stroke="#6e4511" stroke-width="2"/>
   ${['coins','ticket'].map(c=>`<g class="pan ${c}"><path d="M0 0L-46 74M0 0L46 74" stroke="#8a5f1d" stroke-width="1.6"/><g class="load"></g><path d="M-54 74H54q-6 20-54 20T-54 74z" fill="#d9ab55" stroke="#6e4511" stroke-width="2"/><path d="M-42 81q16 7 40 7" stroke="#f3d08a" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`).join('')}`
  svg.querySelector('.ticket .load').innerHTML='<g transform="rotate(-3) translate(0 2)"><path d="M-33 32h66v10a5 5 0 0 0 0 10v18h-66V52a5 5 0 0 0 0-10z" fill="#a3242c" stroke="#6d1820" stroke-width="1.5"/><path d="M-26 36h52v30h-52z" fill="none" stroke="#ffd98a" stroke-dasharray="2 2"/><text y="46" class="tiny">MONTH</text><text y="62" class="fee">$20</text></g>'
  // Gold is a dollar, copper is ten cents.
  function coins(m){
   const copper=m<1,n=copper?Math.max(1,Math.min(9,Math.round(m*10))):Math.min(50,Math.round(m)),cols=copper?Math.ceil(n/3):Math.min(5,Math.ceil(n/8)),per=Math.ceil(n/cols);let out=''
   for(let c=0;c<cols;c++)for(let i=0;i<per&&c*per+i<n;i++)out+=`<g transform="translate(${(c-(cols-1)/2)*18} ${71-i*5})"><path d="M-8.5-2.500v3.500a8.5 3 0 0 0 17 0v-3.500z" fill="${copper?'#a65a28':'#d49a1e'}" stroke="${copper?'#6b3310':'#8a5f0c'}"/><ellipse cy="-2.5" rx="8.5" ry="3" fill="${copper?'#e09a63':'#ffd95e'}" stroke="${copper?'#6b3310':'#8a5f0c'}"/></g>`
   return out+(m>=50.5?`<text y="112" class="more">and ${num(m-50)} more</text>`:'')
  }
  // Left arm down means the coins weigh more.
  function lean(a){
   tilt=a;const r=a*Math.PI/180;svg.querySelector('.beam').setAttribute('transform',`rotate(${-a} 180 33)`)
   ;[['coins',-1],['ticket',1]].forEach(([c,k])=>svg.querySelector('.'+c).setAttribute('transform',`translate(${180+k*120*Math.cos(r)} ${33-k*120*Math.sin(r)})`))
  }
  function show(){
   const b=bill(s),goal=Math.max(-13,Math.min(13,Math.log2(b.month/TICKET)*7)),from=tilt
   for(const l of root.querySelectorAll('label[data-k]')){const i=l.querySelector('input'),v=s[l.dataset.k];if(+i.value!==v)i.value=v;l.querySelector('b').textContent=num(v);fill(i)}
   agent.setAttribute('aria-checked',s.agent)
   ready.forEach((x,i)=>{const p=READY[i][1];x.setAttribute('aria-pressed',p.jobs===s.jobs&&p.pages===s.pages&&p.words===s.words&&!!p.agent===s.agent)})
   svg.querySelector('.coins .load').innerHTML=coins(b.month)
   const words=b.month>TICKET*1.02?'The $20 ticket is cheaper.':b.month<TICKET*.98?'Paying per use is cheaper.':'As good as even.'
   q('.penny-sum b').textContent=money(b.month)+' a month in coins';q('.penny-sum span').textContent=words
   svg.setAttribute('aria-label',`A scale. ${money(b.month)} in coins against a $20 ticket. ${words}`)
   q('tbody').innerHTML=`<tr><th>Reads ${num(b.read)} tokens</th><td>${money(b.reading,1)}</td></tr><tr><th>Writes ${num(b.write)} tokens</th><td>${money(b.writing,1)}</td></tr><tr><th>One question</th><td>${money(b.each,1)}</td></tr><tr><th>${s.jobs} a week, for a month</th><td>${money(b.month)}</td></tr>`
   q('.penny-even').textContent=b.even<2?'Questions this size make the ticket cheaper from the very first one each week.':`Questions this size make the ticket cheaper from ${num(b.even)} a week.`
   if(tilt===null||kit.reduce)lean(goal)
   else time.run(900,k=>lean(goal+(from-goal)*Math.exp(-5*k)*Math.cos(k*9)*(1-k)))
  }
  root.querySelectorAll('input').forEach(i=>{const k=i.closest('label').dataset.k;i.oninput=()=>{s[k]=+i.value;show();kit.done()};i.onchange=()=>kit.sfx('knock')})
  ready.forEach((b,i)=>b.onclick=()=>{s={agent:false,...READY[i][1]};show();kit.done();kit.sfx('knock');kit.say(q('.penny-even').textContent)})
  agent.onclick=()=>{s.agent=!s.agent;show();kit.done();kit.sfx('knock');kit.say(s.agent?'Ten turns, and each one reads everything again.':'')}
  show()
  return ()=>time.stop()
 }
})
})()
