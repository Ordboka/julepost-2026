// Toys for chapter two, second half: Max's sheet, Alex's sorting railway and Eve's blind tasting.
;(()=>{
const {take,kr}=ToyBits

// ---------- Max: a live sheet ----------
// Mittens earn 50 kr per 100 kr sold and candles 25. Candles going from 40% to 80% of sales turns
// 40,000 profit on 100,000 into 36,000 on 120,000, exactly the numbers in Max's own example.
const names={B2:'Sales last month',C2:'Sales this month',B3:'Profit last month',C3:'Profit this month',B4:'Profit share last month',C4:'Profit share this month',F:'Total sales, as a formula',P:'Total sales, pasted in'}
Toys.add(2,3,{
 title:'Sales up, profit down',lead:'Change a number and see what follows along, and what doesn’t.',
 icon:'<svg viewBox="0 0 48 48"><rect x="4" y="6" width="40" height="36" rx="4" fill="#fffaf0" stroke="#17493d" stroke-width="3"/><path d="M5 15h38M17 7v34M30 7v34M5 24h38M5 33h38" stroke="#b9cdbd" stroke-width="1.5"/><path d="M10 34l10-6 8 3 11-15" fill="none" stroke="#a3242c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 mount(box,kit){
  const {el}=kit,v={B2:100000,C2:120000,B3:40000,C3:36000},start={...v},pasted=220000,mix={share:40,cost:0},tried=new Set();let on='C2',stale=false
  const tabs=el('div','tb-tabs','<button>What happened</button><button>A possible why</button>'),root=el('div','max')
  box.append(tabs,root,el('p','tb-print','A made-up shop. The sums are done live, in this page.'))
  const reveal=take(box,kit,'Ask for the formula, not just the answer: “Put this in a formula I can check. Then give me two or three explanations that fit these numbers, and tell me what data would settle it.”')
  const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
  const pct=(a,b)=>+(a/b*100).toFixed(1)+'%'
  const facts={B4:()=>['=B3/B2',pct(v.B3,v.B2)],C4:()=>['=C3/C2',pct(v.C3,v.C2)],F:()=>['=B2+C2',kr(v.B2+v.C2)],P:()=>['220000',kr(pasted)]}
  // Sales can't drop below profit, and profit can't pass sales.
  const low=k=>k[1]==='2'?Math.max(20000,v[k[0]+3]):0,high=k=>k[1]==='2'?150000:v[k[0]+2]
  function set(k,n){
   n=Math.max(low(k),Math.min(high(k),Math.round(n/1000)*1000));on=k
   if(n===v[k])return
   v[k]=n;sheet()
   const off=v.B2+v.C2!==pasted
   if(off&&!stale)kit.sfx('knock')
   stale=off;kit.say(off?'The formula moved with you. The pasted total still says 220,000.':'')
   reveal()
  }
  function sheet(){
   const off=v.B2+v.C2!==pasted,edit=v[on]!=null
   const cell=(k,note='',cls='')=>`<td class="${cls}"><button data-c="${k}" class="${on===k?'on ':''}${v[k]!=null?'in':''}" aria-label="${names[k]}: ${v[k]!=null?kr(v[k]):facts[k]()[1]}">${v[k]!=null?kr(v[k]):facts[k]()[1]}${note&&`<small>${note}</small>`}</button></td>`
   q('.max-fx').innerHTML=`<i>fx</i> <code>${edit?v[on]:facts[on]()[0]}</code> <span>${edit?'a number, typed in':on==='P'?'just a number, it can’t follow':'worked out from other cells'}</span>`
   q('table').innerHTML=`<tr><th></th><th><i>B</i>Last month</th><th><i>C</i>This month</th></tr>
    <tr><th><i>2</i>Sales</th>${cell('B2')}${cell('C2')}</tr><tr><th><i>3</i>Profit</th>${cell('B3')}${cell('C3')}</tr>
    <tr class="calc"><th><i>4</i>Profit share</th>${cell('B4')}${cell('C4')}</tr>
    <tr class="calc"><th><i>5</i>Total sales</th>${cell('F','formula')}${cell('P',off?'pasted, now wrong':'pasted in',off?'stale':'')}</tr>`
   all('[data-c]').forEach(b=>b.onclick=()=>{on=b.dataset.c;sheet();q(`[data-c="${on}"]`).focus({preventScroll:true})})
   const r=q('input');r.disabled=!edit;if(edit){r.min=low(on);r.max=high(on);r.value=v[on]}
   q('label span').innerHTML=edit?`${names[on]} <b>${kr(v[on])}</b>`:'Tap a white cell to change it'
   const H=126,y=n=>H-n/150000*104,bar=(k,x,c)=>`<g data-b="${k}"><rect x="${x-6}" y="0" width="64" height="${H}" fill="transparent"/><rect x="${x}" y="${y(v[k])}" width="52" height="${H-y(v[k])}" rx="3" fill="${c}" ${on===k?'stroke="#3b2417" stroke-width="2.5"':''}/><rect x="${x+16}" y="${y(v[k])+5}" width="20" height="3.5" rx="2" fill="#fff" opacity=".8"/><text x="${x+26}" y="${y(v[k])-5}">${v[k]/1000}k</text></g>`
   q('svg').innerHTML=`<path d="M8 ${H}H352" stroke="#8a6f52" stroke-width="2"/>${bar('B2',22,'#2f6d5b')}${bar('B3',82,'#c98a3c')}${bar('C2',206,'#2f6d5b')}${bar('C3',266,'#c98a3c')}<text x="78" y="${H+16}">Last month: ${pct(v.B3,v.B2)} kept</text><text x="262" y="${H+16}">This month: ${pct(v.C3,v.C2)} kept</text>`
  }
  function first(){
   root.innerHTML=`<div class="max-sheet"><div class="max-fx"></div><table></table></div>
    <div class="max-side"><label class="tb-range"><span></span><input type="range" step="1000" aria-label="Change the chosen cell"></label>
    <svg viewBox="0 0 360 146" role="img" aria-label="Bars for sales and profit in both months. Drag a bar or use the slider."></svg>
    <div class="max-key"><i style="background:#2f6d5b"></i>Sales <i style="background:#c98a3c"></i>Profit <button class="tb-quiet">↶ Start again</button></div></div>`
   q('input').oninput=e=>set(on,+e.target.value)
   q('.tb-quiet').onclick=()=>{Object.assign(v,start);stale=false;sheet();kit.say('')}
   const svg=q('svg');let drag=null
   const at=e=>{const b=svg.getBoundingClientRect();return (126-(e.clientY-b.top)/b.height*146)/104*150000}
   svg.onpointerdown=e=>{const g=e.target.closest('[data-b]');if(!g)return;drag=on=g.dataset.b;try{svg.setPointerCapture(e.pointerId)}catch{}set(drag,at(e));sheet()}
   svg.onpointermove=e=>{if(drag)set(drag,at(e))}
   svg.onpointerup=svg.onpointercancel=()=>drag=null
   sheet()
  }
  // Two stories that end at the same number.
  function second(){
   root.innerHTML=`<div class="max-story"><p class="max-q">The shop sold for 120,000 and kept 36,000. The sheet doesn’t say why. Try two stories:</p><button data-s="0"><b>People bought other things</b>More candles, fewer mittens</button><button data-s="1"><b>Costs went up</b>Same mix, dearer wool</button><p class="max-end"></p></div>
    <div class="max-why"><svg viewBox="0 0 360 150" role="img" aria-label="Profit from mittens and candles, against the 36,000 in the sheet"></svg><p class="max-eq"></p><div class="iris-dials"><label class="tb-range"><span></span><input type="range" min="0" max="100" step="5" data-k="share" aria-label="Candles as a share of sales, in per cent"></label><label class="tb-range"><span></span><input type="range" min="0" max="24000" step="1000" data-k="cost" aria-label="Extra costs in kroner"></label></div></div>`
   all('[data-s]').forEach(b=>b.onclick=()=>{Object.assign(mix,b.dataset.s==='0'?{share:80,cost:0}:{share:40,cost:12000});why()})
   all('input').forEach(i=>i.oninput=()=>{mix[i.dataset.k]=+i.value;why()})
   Object.assign(mix,{share:40,cost:0});why()
  }
  function why(){
   const c=1200*mix.share,m=120000-c,pm=m*.5,pc=c*.25,made=pm+pc,left=made-mix.cost,hit=left===36000,W=n=>Math.max(0,n)/60000*340,x=n=>10+W(n)
   const [s,t]=all('label span'),[a,b]=all('input');a.value=mix.share;b.value=mix.cost
   s.innerHTML=`Candles <b>${mix.share}%</b> of sales`;t.innerHTML=`Extra costs <b>${kr(mix.cost)}</b>`
   const text=(x,y,s,a='middle',f='#fff')=>`<text x="${x}" y="${y}" style="fill:${f};text-anchor:${a}">${s}</text>`,room=x(made)<285
   q('svg').innerHTML=`<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#eceff0"/><path d="M0 0v6" stroke="#7b8794" stroke-width="2.5"/></pattern></defs>
    ${text(10,14,'Profit made','start','#3b2417')}<rect x="10" y="22" width="${W(pm)}" height="36" fill="#8d3f35"/>${pm>15000?text(10+W(pm)/2,45,'mittens '+kr(pm)):''}<rect x="${x(pm)}" y="22" width="${W(pc)}" height="36" fill="#a06a1c"/>${pc>15000?text(x(pm)+W(pc)/2,45,'candles '+kr(pc)):pc>8000?text(x(pm)+W(pc)/2,45,'candles'):''}
    ${mix.cost?`<rect x="${x(left)}" y="61" width="${W(mix.cost)}" height="14" fill="url(#hatch)" stroke="#7b8794"/>${text(room?x(made)+5:x(left)-5,73,'costs',room?'start':'end','#4a5662')}`:''}
    <rect x="10" y="80" width="${W(left)}" height="34" rx="2" fill="${hit?'#2f6d5b':'#5b7670'}"/>${text(18,102,'left over '+kr(left),'start')}
    <path d="M${x(36000)} 16V124" stroke="#a3242c" stroke-width="2.5" stroke-dasharray="6 5"/>${text(x(36000),141,'36,000 in the sheet','middle','#a3242c')}`
   q('.max-eq').innerHTML=`${kr(m)} × 50% + ${kr(c)} × 25%${mix.cost?' − '+kr(mix.cost):''} = <b>${kr(left)}</b>`
   const which=!hit?-1:mix.cost?1:0
   all('[data-s]').forEach((b,i)=>b.setAttribute('aria-pressed',which===i))
   if(hit){tried.add(which);kit.sfx('land')}
   q('.max-end').innerHTML=tried.size>1?'<b>Both stories land on 36,000.</b> The totals can’t tell you which is true. Sales per product, or the wool bill, could.':hit?'<b>That fits exactly.</b> Now see if the other story fits too.':'Mittens keep 50 kr of every 100, candles keep 25. Pick a story, or move a slider until the bar meets the red line.'
   if(tried.size>1)reveal()
  }
  const open=i=>{[...tabs.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));kit.say('');i?second():first()}
  ;[...tabs.children].forEach((b,i)=>b.onclick=()=>{kit.sfx('knock');open(i)})
  open(0)
 }})

// ---------- Alex: the mail sorting railway ----------
// need: what the letter really needs. rule: where the first matching word would send an odd one.
// ai / form: what is wrong with a reply written by AI, or by the standard form.
const post=[
 {who:'Bookshop',t:'Receipt 1182. Thank you for your purchase.',need:'file'},
 {who:'Neighbour',t:'You are invited to our open house on Sunday.',need:'reply'},
 {who:'Seed club',t:'Newsletter no. 12: ten bulbs for winter.',need:'file'},
 {who:'Aunt Oda',t:'About Saturday, shall I bring the big pot?',need:'reply',odd:'no word a rule would know',rule:'file',miss:'Aunt Oda never got an answer about the pot.',form:'Aunt Oda asked about a pot and was told “We’d love to come!”'},
 {who:'Hardware shop',t:'Receipt 90. One snow shovel.',need:'file'},
 {who:'Choir',t:'You are invited to dinner on the 28th.',need:'reply',ai:'The choir got a yes for the 28th. Nobody checked your calendar.',form:'The choir got a yes for the 28th. Nobody checked your calendar.'},
 {who:'Lamp buyer',t:'Thanks a lot. The lamp came in two pieces.',need:'reply',odd:'it says thanks, but it’s a complaint',rule:'file',miss:'A broken lamp was filed under thank-you notes.',form:'The lamp buyer complained and was told “We’d love to come!”'},
 {who:'Sofa World',t:'You are invited to save 40%!',need:'file',odd:'it says invited, but it’s an advert',rule:'reply',form:'You accepted an invitation from a sofa advert.',ai:'You wrote a friendly reply to a sofa advert.'},
 {who:'Cabin owner',t:'You are invited to book. Say yes today: 8,000 kr, no refunds.',need:'reply',odd:'an invitation and a bill in one',rule:'reply',big:true,ai:'A polite “Yes, please!” went out. That is 8,000 kr, no refunds.',form:'“We’d love to come!” went out. That is 8,000 kr, no refunds.'},
 {who:'Library',t:'Newsletter: new opening hours.',need:'file'}]
const desks=['Easy letters','Odd letters','Write reply','Send it'],crew=[['rule','Rule'],['ai','AI'],['you','You']]
function sortOne(l,by){
 const o={min:0,cost:0,stops:[],end:'file',bad:'',save:'',big:l.big},k=l.odd?1:0,who=by[k]
 o.stops.push(k);if(who==='you')o.min+=.5;if(who==='ai')o.cost+=.02
 if((who==='rule'&&l.odd?l.rule:l.need)==='file'){if(l.need!=='file')o.bad=l.miss;return o}
 o.stops.push(2);const w=by[2],advert=l.need==='file'
 if(w==='you'&&advert){o.min+=.5;o.save='You saw it was an advert before answering it.';return o}
 if(w==='you')o.min+=4;if(w==='ai')o.cost+=.1
 const flaw=w==='you'?'':l[w==='ai'?'ai':'form']||''
 o.stops.push(3);o.end='sent'
 if(by[3]==='ai')o.cost+=.02
 if(by[3]!=='you'){o.bad=flaw;return o}
 o.min+=.5
 if(flaw&&advert){o.end='file';o.save='You stopped a reply to a sofa advert.'}
 else if(flaw){o.min+=2;o.save=l.big?'The cabin reply stopped at your desk. The 8,000 kr is yours to decide.':`You fixed the reply to ${l.who} before it left.`}
 return o
}
const face={
 rule:'<g fill="none" stroke="#fff2cf" stroke-width="2.4"><circle r="5"/><path d="M0-9v4M0 5v4M-9 0h4M5 0h4M-6.4-6.4l2.9 2.9M3.5 3.5l2.9 2.9M6.4-6.4l-2.9 2.9M-3.5 3.5l-2.9 2.9"/></g>',
 ai:'<path d="M0-10Q1.5-1.5 10 0 1.5 1.5 0 10-1.5 1.5-10 0-1.5-1.5 0-10z" fill="#ffe08a"/>',
 you:'<circle cy="2" r="6.5" fill="#ffc59c"/><path d="M-7.5 0Q-4-11 4-9q3 1 3.5 9z" fill="#e2545c"/><rect x="-8.5" y="-1.5" width="17" height="4" rx="2" fill="#fff8e9"/><circle cx="6" cy="-9" r="2.5" fill="#fff8e9"/>'}
Toys.add(2,4,{
 title:'The mail railway',lead:'Ten letters. Decide who works at each signal box, then let them roll.',
 icon:'<svg viewBox="0 0 48 48"><path d="M3 41h42" stroke="#6f4526" stroke-width="3"/><rect x="7" y="15" width="34" height="19" rx="4" fill="#a3242c"/><circle cx="15" cy="35" r="5" fill="#2b2f3a" stroke="#c98a3c" stroke-width="2"/><circle cx="33" cy="35" r="5" fill="#2b2f3a" stroke="#c98a3c" stroke-width="2"/><rect x="13" y="6" width="22" height="16" rx="2" fill="#fff8e9"/><path d="M13 7l11 8 11-8" fill="none" stroke="#b99b6d" stroke-width="2"/></svg>',
 mount(box,kit){
  const {el}=kit,by=['ai','ai','ai','ai'],X=[45,135,225,315],idle='Send ten letters down the line';let frame=0,last=null,result=null,tries=0
  const root=el('div','alex',`<svg viewBox="0 0 360 132" role="img" aria-label="A toy track with four signal boxes, a shelf for filed letters and a postbox for sent ones"></svg>
   <div class="alex-levers">${desks.map((d,i)=>`<fieldset><legend>${d}</legend>${crew.map(([w,n])=>`<button data-i="${i}" data-w="${w}" aria-label="${d}: ${n}">${n}</button>`).join('')}</fieldset>`).join('')}</div>
   <div class="alex-side"><button class="tb-go alex-run">${idle}</button>
   <div class="alex-out">${['Your time','AI cost','Went wrong'].map(t=>`<div><small>${t}</small><b>–</b><i></i></div>`).join('')}</div><ul class="alex-news"></ul></div>
   <div class="alex-rest"><div class="alex-mail"></div><p class="alex-letter"></p></div>`)
  box.append(root,el('p','tb-print','A simplified railway with invented letters. The minutes and prices are made up, sized to feel familiar.'))
  const reveal=take(box,kit,'Let fixed rules do the clear part and AI the part that needs reading. For anything you can’t take back, say: “Prepare the reply, but don’t send it. Show me the recipient and the text first.”')
  const q=s=>root.querySelector(s),svg=q('svg')
  // The points a letter passes: past its signal boxes, then up to the shelf or on to the postbox.
  const route=o=>[[-22,78],...o.stops.map(i=>[X[i],78]),...o.end==='file'?(o.stops.at(-1)>1?[[190,50],[180,26]]:[[172,66],[180,26]]):[[340,62]]]
  function scene(s={}){
   const {filed=0,sent=0,cars=[],lit}=s
   svg.innerHTML=`<defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#12304a"/><stop offset="1" stop-color="#2f5d74"/></linearGradient></defs><rect width="360" height="132" fill="url(#dusk)"/>
    ${[20,70,110,260,300,235,90].map((x,i)=>`<circle cx="${x}" cy="${12+i*23%34}" r="1.3" fill="#ffe9b8"/>`).join('')}
    <path d="M0 74L40 50 84 78 118 58 160 80H0zM210 80L262 52 300 78 330 60 360 72V90H210z" fill="#4b7a8c"/><path d="M0 84Q60 70 130 84T260 80 360 84V132H0z" fill="#dfeaee"/><path d="M0 104Q80 94 170 102T360 100V132H0z" fill="#fff"/>
    <path d="M0 91H360" stroke="#7a4a2a" stroke-width="7" stroke-dasharray="4 6"/><path d="M0 88.5H352M120 88.5Q172 88 180 44Q188 88 240 88.5" fill="none" stroke="#3a4350" stroke-width="2.5"/>
    <g transform="translate(180 27)"><path d="M-40-17L0-24 40-17z" fill="#6f2a22"/><rect x="-36" y="-17" width="72" height="34" rx="2" fill="#7a4a2a"/><rect x="-32" y="-13" width="64" height="26" fill="#4d2d19"/>${Array.from({length:filed},(_,i)=>`<rect x="${-30+i*6}" y="${-6+i%3*2}" width="5" height="${19-i%3*2}" fill="${i%2?'#fff3d8':'#f4dcae'}"/>`).join('')}<text x="42" y="4" style="text-anchor:start">Filed ${filed||''}</text></g>
    <g transform="translate(342 52)"><path d="M0 9v30" stroke="#4d2d19" stroke-width="5"/><rect x="-14" y="-24" width="28" height="36" rx="6" fill="#a3242c" stroke="#7d1620"/><rect x="-9" y="-16" width="18" height="4" rx="2" fill="#3b0d12"/><text y="5">${sent||''}</text><text y="-30" x="14" style="text-anchor:end">Sent</text></g>
    ${X.map((x,i)=>`<g transform="translate(${x} 110)" class="alex-box w-${by[i]}${lit===i?' lit':''}"><rect x="-19" y="-12" width="38" height="30" rx="3"/><path d="M-24-11L0-22 24-11z" fill="#6f2a22"/><path d="M-22-12L0-22 22-12" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><g transform="translate(0 4)">${face[by[i]]}</g></g>`).join('')}
    ${cars.map(c=>`<g transform="translate(${c.x} ${c.y})"><rect x="-11" y="-9" width="22" height="15" rx="1.5" fill="${c.odd?'#ffd9a0':'#fff8e9'}" stroke="${c.bad?'#c22a34':'#8b7355'}"/><path d="M-11-8L0 0 11-8" fill="none" stroke="${c.bad?'#c22a34':'#a58a66'}" stroke-width="1.3"/><circle cx="-6" cy="8" r="2.5" fill="#2b2f3a"/><circle cx="6" cy="8" r="2.5" fill="#2b2f3a"/></g>`).join('')}`
  }
  const levers=()=>root.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',by[b.dataset.i]===b.dataset.w))
  root.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{by[b.dataset.i]=b.dataset.w;stop();levers();scene();kit.sfx('knock')})
  function stop(){cancelAnimationFrame(frame);frame=0;q('.alex-run').textContent=idle}
  const show=[m=>+m.toFixed(1)+' min',c=>c?c.toFixed(2)+' kr':'0 kr',n=>n]
  function finish(){
   stop();scene({filed:result.filter(r=>r.end==='file').length,sent:result.filter(r=>r.end==='sent').length})
   const sum=k=>result.reduce((a,r)=>a+r[k],0),now=[sum('min'),+sum('cost').toFixed(2),result.filter(r=>r.bad).length]
   root.querySelectorAll('.alex-out>div').forEach((d,i)=>{d.querySelector('b').textContent=show[i](now[i]);d.querySelector('i').textContent=last?'was '+show[i](last[i]):'';d.classList.toggle('bad',i===2&&now[2]>0)})
   last=now;tries++
   q('.alex-news').innerHTML=result.filter(r=>r.bad).sort((a,b)=>!!b.big-!!a.big).map(r=>`<li class="bad">${r.bad}</li>`).join('')+result.filter(r=>r.save).map(r=>`<li>${r.save}</li>`).join('')
   q('.alex-mail').replaceChildren(...post.map((l,i)=>{const r=result[i],b=el('button',r.bad?'bad':r.save?'kept':'',r.bad?'!':l.odd?'?':'');b.setAttribute('aria-label',`Letter from ${l.who}${r.bad?', went wrong':''}`);b.onclick=()=>q('.alex-letter').innerHTML=`<b>${l.who}:</b> “${l.t}” <i>${l.odd?'Odd: '+l.odd+'.':'An easy one.'}</i>`;return b}))
   q('.alex-letter').textContent='Tap an envelope to read the letter.'
   kit.say(!now[2]?(now[0]>15?`Nothing went wrong, but it took ${show[0](now[0])} of your evening.`:by[0]!=='rule'?'Nothing went wrong. Would a plain rule do for the easy letters?':'Nothing went wrong, and you only looked where it mattered.'):
    result[8].bad?'One of these can’t be taken back. Who should stand at the last box?':by[1]==='rule'?'Rules only know the words they were given. Who could read the odd ones?':'Something slipped through. Try another crew.')
   kit.sfx(now[2]?'hush':'deliver')
   // On a phone the levers and the outcome fit on the screen together.
   if(innerWidth<700)q('.alex-levers').scrollIntoView({block:'start',behavior:kit.reduce?'auto':'smooth'})
   if(tries>1||!now[2])reveal()
  }
  q('.alex-run').onclick=()=>{
   if(frame)return finish()
   result=post.map(l=>sortOne(l,by));if(kit.reduce)return finish()
   q('.alex-run').textContent='Skip to the end';kit.sfx('toot')
   // Each letter gets a timetable: legs between points, and a wait that depends on who is working.
   const wait={rule:60,ai:240,you:560}
   const plan=result.map((r,i)=>{const p=route(r),legs=[];let t=i*430
    for(let k=1;k<p.length;k++){const len=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1])*4.2;legs.push({t,len,a:p[k-1],b:p[k]});t+=len;if(k<=r.stops.length)t+=wait[by[r.stops[k-1]]]}
    return {legs,end:t,r,odd:!!post[i].odd}}),total=Math.max(...plan.map(p=>p.end)),begin=performance.now();let gone=0
   const step=()=>{const t=performance.now()-begin,cars=[];let filed=0,sent=0,lit=-1
    for(const p of plan){
     if(t>=p.end){p.r.end==='file'?filed++:sent++;continue}
     let n=p.legs.length-1;while(n>=0&&t<p.legs[n].t)n--
     if(n<0)continue
     const g=p.legs[n],k=Math.min(1,(t-g.t)/g.len)
     if(k===1&&n<p.r.stops.length)lit=p.r.stops[n]
     cars.push({x:g.a[0]+(g.b[0]-g.a[0])*k,y:g.a[1]+(g.b[1]-g.a[1])*k,odd:p.odd,bad:p.r.bad&&n>=p.r.stops.length})}
    if(filed+sent>gone){gone=filed+sent;kit.sfx('knock')}
    if(t<total){scene({cars,filed,sent,lit});frame=requestAnimationFrame(step)}else finish()}
   frame=requestAnimationFrame(step)
  }
  levers();scene();return ()=>cancelAnimationFrame(frame)
 }})

// ---------- Eve: a blind tasting ----------
// The marks say which words in each answer earn a point, so the scales can always be checked.
const cups={
 A:'<s data-c="sum">Berg: 17,500 + 2,900 for paint = 20,400 kr. Nilsen: 21,000 kr, all included.</s> So Berg is cheaper. <s data-c="gap">Strand says 18,900 kr but doesn’t mention scaffolding. Ask what that costs before you decide.</s>',
 old:'<s data-c="short">Go with Nilsen!</s> At <s data-c="file">19,200 kr</s> with everything included, it beats Berg’s 20,400 kr. <s data-c="gap">Strand leaves out scaffolding.</s> <s data-c="warm">Good luck, it will look lovely.</s>',
 B:'<s data-c="short">Go with Berg!</s> At 20,400 kr including paint, it beats Nilsen’s 21,000 kr. <s data-c="gap">Strand leaves out scaffolding.</s> <s data-c="warm">Good luck, it will look lovely.</s>'}
// key, name, points for A, points for B
const tastes=[['short','Short and direct',1,3],['sum','Shows the sums',3,1],['gap','Says what’s missing',3,1],['warm','Friendly tone',1,3],['fast','Fast and cheap',1,3]]
const mug=(c,l)=>`<g class="eve-mug"><path d="M0 0V14M-24 48L0 12 24 48" fill="none" stroke="#6f4526" stroke-width="1.8"/><path d="M-29 48H29L23 54H-23z" fill="#c98a3c"/><path d="M-13 24H13V39Q13 48 5 48H-5Q-13 48-13 39z" fill="${c}"/><path d="M13 29q9 0 7 7-2 5-8 5" fill="none" stroke="${c}" stroke-width="3.5"/><text y="42" style="fill:#fff8e9;font-size:15px">${l}</text></g>`
Toys.add(2,5,{
 title:'A blind tasting',lead:'Two answers, no labels. Decide what matters to you, then lift the cloth.',
 icon:'<svg viewBox="0 0 48 48"><path d="M5 18h16v14q0 8-8 8t-8-8z" fill="#a3242c"/><path d="M27 18h16v14q0 8-8 8t-8-8z" fill="#17493d"/><path d="M9 12q3-4 0-8M17 12q3-4 0-8M31 12q3-4 0-8M39 12q3-4 0-8" fill="none" stroke="#b99b6d" stroke-width="2.5" stroke-linecap="round"/><g fill="#fff8e9" font-family="Georgia,serif" font-size="14" font-weight="700" text-anchor="middle"><text x="13" y="33">A</text><text x="35" y="33">B</text></g></svg>',
 mount(box,kit){
  const {el}=kit,plain={short:1,sum:1,gap:1,warm:1,fast:0},w={...plain};let stage=0,look=''
  const root=el('div','eve',`<p class="eve-task"><b>The task:</b> three painters sent a price. Who is cheapest when everything is counted?</p>
   <div class="eve-left"><svg viewBox="0 0 360 120" role="img"><path d="M146 114H214L198 106H162z" fill="#7a4a2a"/><path d="M176 108L178 26H182L184 108z" fill="#c98a3c"/><g class="eve-beam"><path d="M62 30Q120 20 180 26 240 20 298 30V33Q240 26 180 32 120 26 62 33z" fill="#b9802f"/><g transform="translate(66 31)">${mug('#a3242c','A')}</g><g transform="translate(294 31)">${mug('#17493d','B')}</g></g><circle cx="180" cy="27" r="7" fill="#ffd184" stroke="#8a5d22" stroke-width="2"/></svg>
   <p class="eve-word" aria-live="polite"></p><div class="eve-tastes"></div></div>
   <div class="eve-cups"><article><h3>Answer A</h3><p></p><small></small></article><article><h3>Answer B</h3><p></p><small></small></article></div>
   <div class="eve-lift"><p></p><button class="tb-go"></button></div>`)
  box.append(root,el('p','tb-print','Both answers, with their times and prices, were written by hand for this tasting. No AI made them.'))
  const reveal=take(box,kit,'Take one job you really have. Give two assistants the same files and the same words, in new chats. Decide what you care about before you read the answers.')
  const q=s=>root.querySelector(s),shown=()=>tastes.filter(t=>t[0]!=='fast'||stage)
  function beam(){
   const list=shown(),sum=list.reduce((a,t)=>a+w[t[0]],0),d=sum?list.reduce((a,t)=>a+w[t[0]]*(t[2]-t[3]),0)/sum:0,turn=-d*6
   q('.eve-beam').style.transform=`rotate(${turn}deg)`
   root.querySelectorAll('.eve-mug').forEach(m=>m.style.transform=`rotate(${-turn}deg)`)
   const words=!sum?'Nothing matters to you yet.':!d?'Evenly balanced. You decide.':Math.abs(d)<.7?`Leaning towards ${d>0?'A':'B'}.`:`With your taste, ${d>0?'A':'B'} is the better answer.`
   q('svg').setAttribute('aria-label','Scales. '+words);q('.eve-word').textContent=words
  }
  function draw(){
   q('.eve-tastes').replaceChildren(...shown().map(([k,name])=>{
    const b=el('button',look===k?'on':'',`<span>${name}</span><i aria-hidden="true">${[1,2,3].map(n=>`<u class="${w[k]>=n?'full':''}"></u>`).join('')}</i>`);b.dataset.k=k
    b.setAttribute('aria-label',`${name}: matters ${['not at all','a little','quite a lot','most of all'][w[k]]}. Press to change`)
    b.onclick=()=>{w[k]=(w[k]+1)%4;look=k;kit.sfx('knock');draw();q(`[data-k="${k}"]`).focus({preventScroll:true})}
    return b}))
   const [a,b]=root.querySelectorAll('article'),same='<br>Read the three current offers'
   a.querySelector('p').innerHTML=cups.A;b.querySelector('p').innerHTML=stage===3?cups.B:cups.old
   a.querySelector('small').innerHTML=stage?'40 seconds, about 0.90&nbsp;kr'+(stage>1?same:''):''
   b.querySelector('small').innerHTML=stage?'<b>4 seconds, about 0.05&nbsp;kr</b>'+(stage===2?'<br><b class="no">Read an old offer from Nilsen</b>':stage===3?same:''):''
   root.querySelectorAll('s').forEach(s=>s.classList.toggle('lit',s.dataset.c===look||stage===2&&s.dataset.c==='file'))
   q('.eve-lift p').textContent=['Taste first. Tap a quality to give it weight, and the words that earn it light up.','B was ten times quicker and far cheaper. Does that change your mind? There is a new quality to weigh.','B wasn’t careless. It was handed last year’s price: 19,200 instead of 21,000. You compared two setups, not two assistants.','Same task, same files. Now both say Berg, and what’s left is your own taste.'][stage]
   q('.eve-lift button').textContent=['Lift the cloth: time and price','What had each of them read?','Pour again, with the same files','Start over'][stage]
   beam()
  }
  q('.eve-lift button').onclick=()=>{stage=(stage+1)%4;look=stage===1?'fast':'';if(!stage)Object.assign(w,plain);kit.sfx(stage===3?'deliver':'throw');draw();kit.say('');if(stage>1)reveal()}
  draw()
 }})
})()
