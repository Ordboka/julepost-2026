// One toy for all of chapter three: lay out what you would use AI for and see which balloons rise.
// Every number and reason is in the table below. The guides' own words come from verdicts in academy.js.
//
// The result is kept in localStorage.whichSuitsMe so that other pages can show it:
//  {uses:{letters:2,photos:1}, top:['ChatGPT'], close:['Claude'], start:'free'|'local'|'metered', at:'2026-12-24T18:00:00.000Z'}
//   uses   the cards he laid out: 1 now and then, 2 often, 3 every day
//   top    products floating highest, close those just below (names as in people[].product)
//   start  what the helper suggests trying first. Missing key means he hasn't used it, or cleared the table.
;(()=>{
const {take}=ToyBits
const often=['','now and then','often','every day']
// Per card: how well each of the six fits, 0 to 3, and why.
// Order: ChatGPT, Claude, Gemini, Copilot, open models, OpenRouter.
const jobs=[
 {k:'letters',name:'Write letters',art:'<path d="M6 9h20v14H6z"/><path d="M6 10l10 7 10-7"/>',fit:[[3,'Writing is one of the everyday things it covers in one place.'],[3,'Good for shaping a draft beside the conversation.'],[2,'Writes well, and best if the letter ends up in Gmail or Docs.'],[2,'Handy if the letter starts in Word.'],[1,'Can do it, with setup first and some waiting.'],[1,'Works, but it is more of a model shop than a writing desk.']]},
 {k:'trips',name:'Plan trips',art:'<path d="M4 19l24-9-5 10-7-2-3 6-2-6z"/>',fit:[[3,'One conversation can hold the search, the comparing and the plan.'],[2,'Can turn a rough plan into a neat itinerary.'],[3,'Useful if the bookings already sit in your Gmail.'],[1,'Can help, but this is not where it stands out.'],[0,'Offline, it can’t know today’s times and prices.'],[1,'Lets you ask a model, without the travel desk around it.']]},
 {k:'office',name:'Word and Excel',art:'<path d="M6 7h20v18H6zM6 13h20M6 19h20M13 7v18"/>',fit:[[1,'You can upload a sheet, but it isn’t inside Excel with you.'],[1,'You can hand it a file, then take the result back to Excel.'],[1,'Its home is Google’s documents, not Microsoft’s.'],[3,'With the right Microsoft 365 plan it sits inside Word and Excel.'],[0,'No connection to Office out of the box.'],[0,'No connection to Office out of the box.']]},
 {k:'google',name:'Gmail and Google Docs',art:'<path d="M9 5h10l5 5v17H9zM19 5v5h5M13 15h7M13 20h7"/>',fit:[[1,'You can paste or upload, one thing at a time.'],[1,'You can paste or upload, one thing at a time.'],[3,'It can work with Gmail and Docs once you connect them.'],[0,'Its home is Microsoft’s apps.'],[0,'It only sees what you give it on your own machine.'],[0,'No connection to your mail out of the box.']]},
 {k:'photos',name:'Photos and voice',art:'<path d="M4 10h6l2-3h8l2 3h6v15H4z"/><circle cx="16" cy="17" r="5"/>',fit:[[3,'Pictures and talking are both part of the app.'],[1,'Reads pictures well. Talking matters less here.'],[3,'Pictures and talking are both part of the app.'],[1,'Possible, but documents are its strong side.'],[1,'Some, like Gemma, can look at a photo.'],[0,'For voice and files, a dedicated app is better.']]},
 {k:'code',name:'Tinker with programs',art:'<path d="M12 9l-7 7 7 7M20 9l7 7-7 7"/>',fit:[[2,'Codex gives you a route into coding.'],[3,'You see the little program working beside the chat.'],[1,'It can write one. Trying it takes an extra step or two.'],[0,'Office work is its strong side, not small programs.'],[1,'Possible, and slower on an ordinary computer.'],[2,'The way to connect a small program of your own to a model.']]},
 {k:'private',name:'Offline, on my computer',art:'<path d="M8 14h16v12H8zM11 14v-3a5 5 0 0110 0v3M16 18v4"/>',fit:[[0,'Your text goes to a company’s servers.'],[0,'Your text goes to a company’s servers.'],[0,'Your text goes to a company’s servers.'],[0,'Your text goes to a company’s servers.'],[3,'The model runs on your own computer, even without internet.'],[0,'Your text goes on to whoever runs the model.']]},
 {k:'many',name:'Try many models',art:'<circle cx="9" cy="10" r="4"/><circle cx="23" cy="10" r="4"/><circle cx="16" cy="22" r="4"/>',fit:[[0,'You mostly meet one family of models here.'],[0,'You mostly meet one family of models here.'],[0,'You mostly meet one family of models here.'],[0,'Not what it is made for.'],[1,'Many to download, one at a time, if they fit.'],[3,'Models from many makers in one place, paid by use.']]}]
const colours=[['#2f7d67','#e9f3e6'],['#c8693c','#fdeedd'],['#3b6fb0','#e6eefb'],['#6d5aa8','#efe9fa'],['#a3242c','#fbe3dc'],['#b9802f','#fff3d2']]
const short=['ChatGPT','Claude','Gemini','Copilot','Open models','Open<wbr>Router']
const list=a=>a.length<3?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a.at(-1)
let uses={}
try{const u=JSON.parse(localStorage.whichSuitsMe).uses;for(const j of jobs)if([1,2,3].includes(u[j.k]))uses[j.k]=u[j.k]}catch{}

// Fit from 0 to 3 for each of the six: an average over the cards, where "every day" counts three times.
function weigh(){
 const on=jobs.filter(j=>uses[j.k]),sum=on.reduce((a,j)=>a+uses[j.k],0)
 const fit=people.map((_,i)=>sum?on.reduce((a,j)=>a+uses[j.k]*j.fit[i][0],0)/sum:0),best=Math.max(...fit)
 return {on,fit,best,top:sum?[0,1,2,3,4,5].filter(i=>best-fit[i]<.21):[],close:sum?[0,1,2,3,4,5].filter(i=>best-fit[i]>=.21&&best-fit[i]<.55):[]}
}
function advice({on,top,close}){
 if(!on.length)return {html:'Tap a card once for “now and then”, twice for “often”, three times for “every day”.'}
 const all=list(top.map(i=>people[i].product)),busy=on.some(j=>uses[j.k]>1),paid=top.filter(i=>Object.keys(people[i].plans).length)
 const start=paid.length?'free':top.includes(4)?'local':'metered'
 let html=top.length>3?'<b>Several would do nicely.</b> Pick the one you already have an account with.'
  :top.length>1?`<b>${all} are too close to call.</b> Give them the same small job and see which you like.`
  :`<b>${all} ${top[0]===4?'float':'floats'} highest.</b>${close.length?` ${list(close.map(i=>people[i].product))} ${close.length>1||close[0]===4?'are':'is'} not far below.`:''}`
 html+=start==='local'?' No subscription needed. It costs a download, some setup and enough memory.'
  :start==='metered'?' No subscription needed. You pay a little each time, so check the price first.'
  :!busy?' <b>Free is enough for this.</b> There is no reason to pay for now and then.'
  :' Start free here too. Paying makes sense the day you keep hitting the limits.'
 const wants=uses.private&&!top.includes(4)?' Offline pulls the other way: only a model on your own computer can do that. Some people keep both.':''
 return {html:html+wants,start}
}
function balloon(i){
 const [a,b]=colours[i]
 return `<svg viewBox="0 0 60 78" aria-hidden="true"><path d="M22 53L25 65M38 53L35 65" stroke="#6f4526" stroke-width="1.5"/><path d="M30 2C13 2 4 14 4 27c0 12 10 20 17 27h18c7-7 17-15 17-27C56 14 47 2 30 2z" fill="${a}"/><path d="M30 2c-8 0-11 13-11 25 0 11 3 20 6 27h10c3-7 6-16 6-27C41 15 38 2 30 2z" fill="${b}"/><path d="M5 24q25 9 50 0" fill="none" stroke="#ffd184" stroke-width="3"/><path d="M12 11q-5 7-5 15" fill="none" stroke="#fff" stroke-width="2.5" opacity=".5" stroke-linecap="round"/><rect x="22" y="64" width="16" height="11" rx="2.5" fill="#9a6232"/><path d="M22 67h16M22 71h16" stroke="#6f4526"/></svg>`
}
function compass(root,kit,i0,reveal){
 const {el}=kit;let see=i0,touched=false
 root.innerHTML=`<div class="suit-sky"><svg class="suit-land" viewBox="0 0 360 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52L50 24 96 54 150 14 214 56 268 26 320 52 360 36V90H0z" fill="#3f6b80"/><path d="M150 14l-20 18 14-3 8 7 8-8 14 3zM50 24L34 34l12-1 8 5 10-5zM268 26l-17 12 11-2 8 6 12-5z" fill="#e9f2f4"/><path d="M0 58Q80 40 180 56T360 50V90H0z" fill="#dbe8ed"/><path d="M0 64Q100 52 210 63T360 61V90H0z" fill="#fff"/></svg><div class="suit-row"></div></div>
  <div class="suit-side"><h3>What would you really use it for?</h3><div class="suit-cards"></div></div>
  <p class="suit-advice" aria-live="polite"></p><div class="suit-why"></div>`
 const row=root.querySelector('.suit-row'),cards=root.querySelector('.suit-cards')
 const flags=people.map((p,i)=>{const b=el('button','suit-b',`${balloon(i)}<span>${short[i]}</span>`);b.onclick=()=>{see=i;kit.sfx('pop');draw()};row.append(b);return b})
 const tiles=jobs.map(j=>{const b=el('button','',`<svg viewBox="0 0 32 32" aria-hidden="true">${j.art}</svg><span>${j.name}<small></small></span><i aria-hidden="true"><u></u><u></u><u></u></i>`)
  b.onclick=()=>{const n=((uses[j.k]||0)+1)%4;n?uses[j.k]=n:delete uses[j.k];touched=true;const w=weigh();if(w.top.length===1)see=w.top[0];kit.sfx(n?'knock':'hush');draw()};cards.append(b);return b})
 function draw(){
  const w=weigh(),a=advice(w)
  flags.forEach((b,i)=>{
   // No decimals on show: close ones simply hang side by side.
   b.style.setProperty('--up',w.on.length?Math.round(w.fit[i]/3*12)/12:.12+[.1,.22,.04,.18,.08,.2][i]*.5)
   b.classList.toggle('top',w.top.includes(i));b.classList.toggle('on',i===see);b.setAttribute('aria-pressed',i===see)
   b.setAttribute('aria-label',people[i].product+(w.on.length?w.top.includes(i)?', floating highest':w.close.includes(i)?', close to the top':w.fit[i]<.7?', near the ground':', somewhere in the middle':'')+'. Show why')})
  tiles.forEach((b,k)=>{const n=uses[jobs[k].k]||0;b.dataset.n=n;b.querySelector('small').textContent=often[n];b.setAttribute('aria-label',`${jobs[k].name}: ${often[n]||'not laid out'}. Press to change`)})
  root.querySelector('.suit-advice').innerHTML=a.html
  const gifts=Object.keys(people[see].plans),done=progress.every(s=>s.size===6),pull=['not a match','a small lift','a good lift','a strong lift']
  // His own guide has just said this in the conversation, so only the other five are quoted.
  root.querySelector('.suit-why').innerHTML=`<h3>Why ${see===4?'an open model':people[see].product} ${w.on.length?(w.top.includes(see)?'floats high':w.fit[see]<1?'stays low':'hangs where it does'):'might suit you'}</h3>
   ${w.on.length?`<ul>${[...w.on].sort((a,b)=>uses[b.k]*b.fit[see][0]-uses[a.k]*a.fit[see][0]).map(j=>`<li class="f${j.fit[see][0]}"><b>${j.name}</b><em>${pull[j.fit[see][0]]}${uses[j.k]>1?', '+often[uses[j.k]]:''}</em>${j.fit[see][1]}</li>`).join('')}</ul>`:''}
   ${see===i0?'':`<blockquote>${verdicts[see]}<cite>${people[see].name}</cite></blockquote>`}
   <p class="suit-gift">${gifts.length?`Among the gifts: <b>${list(gifts)}</b>. ${done?'<a href="index.html?page=9">See all the gift choices →</a>':'You can choose once you have met everyone.'}`:'Not among the gift subscriptions, because you don’t need one to try it.'} ${gifts.length?'The choice is yours, whatever the balloons say.':''}</p>`
  if(touched){try{w.on.length?localStorage.whichSuitsMe=JSON.stringify({uses,top:w.top.map(i=>people[i].product),close:w.close.map(i=>people[i].product),start:a.start,at:new Date().toISOString()}):delete localStorage.whichSuitsMe}catch{}}
  if(touched&&w.on.length>1)reveal()
 }
 draw()
}

// Ollie's extra: billions of values times bits, divided by eight, is gigabytes.
const sizes=[1,2,4,8,14,20,32,70,120],grains=[2,3,4,5,6,8,16],rams=[8,16,24,32,48,64,128]
const pretty=n=>+n.toFixed(n<10?1:0)
function suitcase(root,kit,reveal){
 let s=2,g=2,r=1
 root.innerHTML=`<div class="fit-case"></div><div class="fit-dials"><label class="tb-range"><span></span><input type="range" min="0" max="8" value="2" aria-label="Size of the model, in billions of values"></label><label class="tb-range"><span></span><input type="range" min="0" max="6" value="2" aria-label="Bits used for each value"></label><label class="tb-range"><span></span><input type="range" min="0" max="6" value="1" aria-label="Memory in your computer"></label></div>
  <p class="fit-sum"></p><p class="fit-say"></p>`
 const [a,b,c]=root.querySelectorAll('input'),t=root.querySelectorAll('label span'),q=x=>root.querySelector(x)
 function draw(){
  s=+a.value;g=+b.value;r=+c.value
  const P=sizes[s],B=grains[g],M=rams[r],w=P*B/8,extra=w*.2+1,sys=4,need=w+extra+sys,full=need>M,tight=!full&&need>M*.85
  a.setAttribute('aria-valuetext',P+' billion');b.setAttribute('aria-valuetext',B+' bits');c.setAttribute('aria-valuetext',M+' gigabytes')
  t[0].innerHTML=`Model size <b>${P}B</b>`;t[1].innerHTML=`Stored in <b>${B} bits</b>${B===4?' (Q4)':''}`;t[2].innerHTML=`Computer memory <b>${M} GB</b>`
  // The suitcase stays the same size. What sticks out past its edge doesn't fit.
  const W=300,scale=W/Math.max(M,Math.min(need,M*1.13)),x=n=>n*scale,edge=x(M),X=22,parts=[[sys,'#7f97a6'],[w,'#a3242c'],[extra,'#e0a85a']];let at=0
  q('.fit-case').innerHTML=`<svg viewBox="0 0 344 128" role="img" aria-label="${full?'It does not fit':'It fits'}"><path d="M${X+edge/2-24} 24v-8q0-7 7-7h34q7 0 7 7v8" fill="none" stroke="#6f4526" stroke-width="5"/><rect x="${X-8}" y="22" width="${edge+16}" height="74" rx="9" fill="#9a6232" stroke="#6f4526" stroke-width="3"/><rect x="${X}" y="30" width="${edge}" height="58" rx="2" fill="#f7e6c3"/>
   ${parts.map(([n,col])=>{const d=`<rect x="${X+x(at)}" y="33" width="${Math.max(2,Math.min(x(n),334-X-x(at))-1.5)}" height="52" rx="2" fill="${col}"/>`;at+=n;return X+x(at-n)>332?'':d}).join('')}
   ${full?`<path d="M${X+edge+3} 26V92" stroke="#fff" stroke-width="3" stroke-dasharray="5 4"/>`:''}<rect x="${X-8}" y="22" width="${edge+16}" height="74" rx="9" fill="none" stroke="#6f4526" stroke-width="3"/>
   <text x="172" y="116">${M} GB in the case, ${pretty(need)} GB to pack</text></svg><p><span><i style="background:#7f97a6"></i>the computer itself, 4 GB</span> <span><i style="background:#a3242c"></i>the model, ${pretty(w)} GB</span> <span><i style="background:#e0a85a"></i>app and chat, ${pretty(extra)} GB</span></p>`
  q('.fit-sum').innerHTML=`${P} billion values × ${B} bits ÷ 8 = <b>${pretty(w)} GB</b>`
  q('.fit-say').innerHTML=full?`<b>It doesn’t fit.</b> ${P*3/8*1.2+5<=M&&B>4?'Try fewer bits, or a smaller model.':'Try a smaller model.'}`:tight?'<b>It just fits.</b> Close the other programs first, and keep the chats short.':`<b>It fits.</b> ${B<4?'With this few bits the answers may suffer.':P>=20?'Fitting isn’t the same as fast. A model this big may type slowly.':'There is room for the rest of your day too.'}`
  q('.fit-say').className='fit-say '+(full?'bad':'ok')
 }
 ;[a,b,c].forEach(i=>i.oninput=()=>{draw();reveal()})
 draw()
}

const icon='<svg viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="#2f5d74"/><path d="M0 40q14-9 26-3t22-4v8q0 7-7 7H8q-8 0-8-8z" fill="#fff"/><path d="M29 5c-8 0-12 6-12 12 0 5 5 9 8 12h8c3-3 8-7 8-12 0-6-4-12-12-12z" fill="#c8693c"/><path d="M29 5c-4 0-5 6-5 12 0 5 1 9 3 12h4c2-3 3-7 3-12 0-6-1-12-5-12z" fill="#fff3d2"/><rect x="25" y="32" width="8" height="5" rx="1" fill="#9a6232"/><path d="M11 18c-4 0-6 3-6 6s2 4 4 6h4c2-2 4-3 4-6s-2-6-6-6z" fill="#a3242c"/><rect x="9" y="32" width="4" height="3" fill="#9a6232"/></svg>'
const wording=[
 ['Is ChatGPT the one for me?','Lay out what you would use it for and see if Chet’s balloon rises.'],
 ['Would Claude suit me?','Lay out your own plans and see which of six balloons rises.'],
 ['Do I live in Google’s world?','Say what you do in a week and watch six balloons find their height.'],
 ['Word, Excel, or something else?','Say what you do in a week and see where Copilot ends up.'],
 ['Local, or in the cloud?','See which of six suits you, then check what fits on your computer.'],
 ['One app, or a whole shelf?','Lay out what you would use and see when trying many makes sense.']]
// It is the same table at every stop, and the cards stay where he left them.
const again=()=>Object.keys(uses).length?'The same six balloons, your cards still out':''
wording.forEach(([title,lead],i)=>Toys.add(3,i,{title,lead,icon,kick:again,mount(box,kit){
 const root=kit.el('div','suit')
 let tabs=null
 if(i===4){tabs=kit.el('div','tb-tabs','<button>Which suits me?</button><button>Will it fit?</button>');box.append(tabs)}
 const print=kit.el('p','tb-print')
 box.append(root,print)
 const reveal=take(box,kit,'Take the job you marked as every day and do it for real, once, in a free version. That tells you more than any balloon.')
 const open=n=>{
  root.className=n?'fit':'suit';tabs&&[...tabs.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===n))
  print.textContent=n?'A rule of thumb, not a promise: a fifth extra plus 1 GB for the app and chat, and 4 GB for the computer itself. The app you use will show the real size.':'A simple sum of the reasons you can read above, chosen by hand from what the six guides say. It’s a starting point. Apps and plans change.'
  n?suitcase(root,kit,reveal):compass(root,kit,i,reveal)
 }
 tabs&&[...tabs.children].forEach((b,n)=>b.onclick=()=>{kit.sfx('knock');open(n)})
 open(0)
}}))
})()
