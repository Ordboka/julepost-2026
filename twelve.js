(()=>{
const $=s=>document.querySelector(s)
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')

// The last day speaks of his own evening only once the present is no longer a surprise.
if(Memory.visits().every(s=>s.size===6)){const d=TWELVE[11]
 d.task='Write your own instructions for the assistant, and plan the evening with Benjamin.'
 d.next=d.next.replace(/^[^.]+\./,'Benjamin and I are going to spend an evening setting up my AI subscription.')
}

// ---------- what he has opened, tried and noted ----------
let state={opened:[],done:[],notes:{}}
try{
 const s=JSON.parse(localStorage.twelveDays)||{},ok=a=>Array.isArray(a)?[...new Set(a)].filter(i=>TWELVE[i]):[]
 state={opened:ok(s.opened),done:ok(s.done),notes:{}}
 for(const i of TWELVE.keys())if(typeof s.notes?.[i]==='string')state.notes[i]=s.notes[i]
}catch{}
const save=()=>{try{localStorage.twelveDays=JSON.stringify(state)}catch{}}
const has=(k,i)=>state[k].includes(i)
const noted=()=>TWELVE.map((d,i)=>state.notes[i]?.trim()&&`Day ${i+1}, ${d.title}: ${state.notes[i].trim()}`).filter(Boolean)

// ---------- dates: 25 December is day one, 5 January is day twelve ----------
const now=()=>Memory.now()
const dayOf=d=>d.getMonth()===11&&d.getDate()>=25?d.getDate()-25:d.getMonth()===0&&d.getDate()<=5?d.getDate()+6:-1
const season=()=>{const d=now();return Math.max(2026,d.getFullYear()-(d.getMonth()<11?1:0))}
const dateOf=(i,y=season())=>new Date(y,11,25+i)
const short=i=>dateOf(i).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
const long=i=>dateOf(i).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})

// ---------- sound, shared with the rest of the book ----------
let sound=true
try{sound=localStorage.storySound!=='off'}catch{}
Carols.define({
 unwrap:(t,s)=>{for(let i=0;i<6;i++)s.hiss(t+i*.06,{f:2300+Math.random()*2400,q:.8,vol:.07,dur:.1});[784,1047,1319].forEach((f,i)=>s.strike(f,t+.34+i*.08,.05))},
 seal:(t,s)=>{s.strike(190,t,.12,'WOOD');[1047,1319,1568,2093].forEach((f,i)=>s.strike(f,t+.08+i*.07,.045))}
})
Carols.ready('book',sound)
const soundUi=()=>{const w='Sound '+(sound?'on':'off'),b=$('#snd');b.innerHTML=`♪<span> ${w}</span>`;b.setAttribute('aria-pressed',sound);b.setAttribute('aria-label',w)}
$('#snd').onclick=()=>{sound=!sound;try{localStorage.storySound=sound?'on':'off'}catch{};soundUi();Carols.enable(sound)}
soundUi()
// Go back to the page he left. The book itself decides whether that page is open yet.
try{const p=+localStorage.storybookPage;if(p>1)$('#back').href='index.html?page='+p}catch{}
// Whoever came from the mantelpiece in the living room goes back to it.
if(new URLSearchParams(location.search).get('from')==='home'){$('#back').href='home.html?look=twelve';$('#back').textContent='‹ Back to the living room'}
$('#back').href=Memory.link($('#back').getAttribute('href'))

// ---------- the shelf ----------
function cell(i){
 const d=TWELVE[i],t=dayOf(now())===i
 return `<button data-day="${i}" class="${t?'today':''}" aria-label="Day ${i+1}, ${long(i)}: ${d.title}.${t?' Today.':''}${has('done',i)?' Tried.':has('opened',i)?' Opened.':''}">${t?'<span class="lantern"><svg viewBox="0 18 40 40"><path d="M20 20l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z" fill="url(#tdgold)"/></svg></span>':''}
 ${TwelveArt.parcel(i,{open:has('opened',i),done:has('done',i)})}<span class="label" aria-hidden="true">${t?'Today':short(i)}</span><span class="name" aria-hidden="true">${has('opened',i)?d.title:''}</span></button>`
}
let drawnFor
function shelf(){
 drawnFor=now().toDateString()
 $('#shelf').innerHTML=TWELVE.map((_,i)=>`<li>${cell(i)}</li>`).join('')
 words()
}
function words(){
 const t=dayOf(now()),n=state.done.length,late=now()>=new Date(2027,0,6)
 $('#today').innerHTML=t>=0?`<button data-day="${t}" class="hand">Today is day ${t+1}: ${TWELVE[t].title} →</button>`
  :`<span class="hand">${late?'The days have passed, but the parcels keep. Open any of them.':'Day one is Christmas Day. You can open any of them now, too.'}</span>`
 $('#tally').textContent=n===12?'All twelve tried. They work on ordinary days, too.':n?`${n} of 12 tried. Take the rest in any order.`:''
 $('#ics').hidden=late
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&drawnFor!==now().toDateString()&&!card.open)shelf()})

// ---------- the card ----------
const card=$('#card')
let day=-1,timer=0
const typed={} // what he fills into the brackets, kept until he leaves the page
const blanks=(text,i,part)=>{let n=0;return esc(text).replace(/\[([^\]]+)\]/g,m=>{const k=i+part+n++,v=typed[k]
 return `<span class="gap${v?' mine':''}" contenteditable="true" role="textbox" spellcheck="false" tabindex="0" data-k="${k}" data-was="${m}" aria-label="Replace: ${m.slice(1,-1)}">${v?esc(v):m}</span>`})}
const slip=(i,part,label)=>`<div class="slip ${part}"><div class="sliphead"><h3>${label}</h3><button class="copy" data-copy="${part}" aria-label="Copy: ${label}">Copy</button></div><div class="text" data-part="${part}">${blanks(TWELVE[i][part],i,part)}</div><p class="said" role="status"></p></div>`
const HOMES=[['ChatGPT','https://chatgpt.com/'],['Claude','https://claude.ai/'],['Gemini','https://gemini.google.com/'],['Copilot','https://copilot.microsoft.com/']]
function write(i){
 const d=TWELVE[i],done=has('done',i)
 day=i
 card.innerHTML=`<article class="letter"><button class="x" data-do="close" aria-label="Close the card">×</button>
 <header><div class="art">${TwelveArt.thing(i)}</div><div><p class="kick">Day ${i+1} · ${long(i)}</p><h2 id="cardtitle" tabindex="-1">${d.title}</h2><p class="habit">${d.habit}</p></div></header>
 <div class="cols"><div><p class="why">${d.why}</p><p class="need"><b>About ${d.mins} minutes.</b> ${d.need}.</p>
 ${slip(i,'prompt','Send this')}
 <p class="tip">Tap the words in [brackets] to write your own.${d.tip?' '+d.tip:''}</p>
 <p class="homes">Paste into ${HOMES.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</p></div>
 <div><h3>What to look for</h3><p>${d.look}</p>
 ${slip(i,'next','Then send this')}
 ${i===11&&noted().length?'<button class="plain" data-do="notes">Put my notes in</button>':''}
 ${d.care?`<p class="care"><b>Worth remembering.</b> ${d.care}</p>`:''}
 <p class="quote">“${d.book[1]}”<br><span>${d.book[0]}, from the book</span></p>
 <label class="note"><span>What happened?</span><input id="note" maxlength="200" autocomplete="off" placeholder="One line for yourself" value="${esc(state.notes[i]||'')}"></label></div></div>
 <nav><button class="plain" data-do="go" data-to="${i-1}" ${i?'':'disabled'} aria-label="Previous day">‹<span> Day ${i||1}</span></button>
 <button class="cta" data-do="done" aria-pressed="${done}">${done?'✓ Tried it':'I tried it'}</button>
 <button class="plain" data-do="go" data-to="${i+1}" ${i<11?'':'disabled'} aria-label="Next day"><span>Day ${Math.min(12,i+2)} </span>›</button></nav></article>`
 card.scrollTop=0
 try{history.replaceState(null,'','#day-'+(i+1))}catch{}
}
function mark(i){if(!has('opened',i)){state.opened.push(i);save()}}
// The card grows out of its parcel and goes back into it.
function fly(i,out){
 const p=$('#shelf').children[i]?.querySelector('.parcel')
 if(calm.matches||!p||!card.animate)return null
 const a=p.getBoundingClientRect(),b=card.getBoundingClientRect()
 const small={transform:`translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height*.4-b.y-b.height/2}px) scale(${Math.max(.08,a.width*.6/b.width)}) rotate(-7deg)`,opacity:.2}
 return card.animate(out?[{transform:'none',opacity:1},small]:[small,{opacity:1,offset:.35},{transform:'none',opacity:1}],{duration:out?260:460,easing:out?'cubic-bezier(.5,0,.8,.4)':'cubic-bezier(.2,.85,.3,1.04)'})
}
function open(i){
 clearTimeout(timer)
 const fresh=!has('opened',i),li=$('#shelf').children[i]
 mark(i)
 const show=()=>{write(i);if(!card.open)card.showModal();card.scrollTop=0;$('#cardtitle').focus({preventScroll:true});fly(i)}
 if(!fresh){Carols.sfx('rustle');return show()}
 Carols.sfx('unwrap')
 li.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'})
 li.querySelector('.parcel').classList.add('open','lifting');li.querySelector('.name').textContent=TWELVE[i].title
 // Leave time to see the lid come off.
 timer=setTimeout(show,calm.matches?0:950)
}
let closing=false
function shut(){
 if(closing||!card.open)return
 const a=fly(day,true),end=()=>{closing=false;if(card.open)card.close()}
 if(!a)return end()
 closing=true;a.onfinish=a.oncancel=end
}
card.addEventListener('cancel',e=>{e.preventDefault();shut()})
card.addEventListener('close',()=>{
 closing=false;shelf()
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 $(`#shelf [data-day="${day}"]`)?.focus()
})

// ---------- copying ----------
async function copy(part){
 const box=card.querySelector(`[data-part="${part}"]`),said=box.parentNode.querySelector('.said'),text=box.textContent
 let ok=false
 try{await navigator.clipboard.writeText(text);ok=true}catch{
  const t=document.createElement('textarea');t.value=text;t.readOnly=true;t.style.cssText='position:fixed;top:0;opacity:0';card.append(t)
  t.select();t.setSelectionRange(0,text.length);try{ok=document.execCommand('copy')}catch{};t.remove()
 }
 if(!ok){const r=document.createRange(),s=getSelection();r.selectNodeContents(box);s.removeAllRanges();s.addRange(r)}
 const left=box.querySelectorAll('.gap:not(.mine)').length
 said.textContent=!ok?'The text is selected. Copy it the way you usually do.':left?`Copied. ${left===1?'One bracket is still an example. Change it':left+' brackets are still examples. Change them'} here, or after you paste.`:box.querySelector('.gap')?'Copied, with your own words in it.':'Copied.'
 if(ok){Carols.sfx('twinkle');const b=card.querySelector(`[data-copy="${part}"]`);b.textContent='Copied';b.classList.add('ok');setTimeout(()=>{b.textContent='Copy';b.classList.remove('ok')},2200)}
}
// Brackets are small text fields. Select all on entry, so typing replaces the example.
card.addEventListener('focusin',e=>{const g=e.target.closest('.gap');if(g)setTimeout(()=>{if(document.activeElement!==g)return;const r=document.createRange(),s=getSelection();r.selectNodeContents(g);s.removeAllRanges();s.addRange(r)})})
card.addEventListener('focusout',e=>{const g=e.target.closest('.gap');if(!g)return
 const v=g.textContent.replace(/\s+/g,' ').trim(),own=v&&v!==g.dataset.was
 g.textContent=own?v:g.dataset.was;g.classList.toggle('mine',!!own);if(own)typed[g.dataset.k]=v;else delete typed[g.dataset.k]
})
card.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.target.id==='note'||e.target.closest('.gap'))){e.preventDefault();e.target.blur()}})
card.addEventListener('paste',e=>{if(!e.target.closest?.('.gap'))return;e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain').replace(/\s+/g,' '))})
card.addEventListener('drop',e=>{if(e.target.closest?.('.gap'))e.preventDefault()})
card.addEventListener('input',e=>{if(e.target.id!=='note')return
 const v=e.target.value;if(v.trim())state.notes[day]=v;else delete state.notes[day];save()})

const DO={
 close:shut,
 go:b=>{const i=+b.dataset.to,back=i<day;if(!TWELVE[i])return;mark(i);Carols.sfx('rustle');write(i);$('#cardtitle').focus({preventScroll:true})
  if(!calm.matches)card.querySelector('.letter').animate([{opacity:.2,transform:`translateX(${back?-26:26}px)`},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})},
 done:b=>{const on=!has('done',day)
  state.done=on?[...state.done,day]:state.done.filter(i=>i!==day);save()
  b.setAttribute('aria-pressed',on);b.textContent=on?'✓ Tried it':'I tried it';if(on)Carols.sfx('seal')},
 notes:()=>{const g=card.querySelector('[data-part=next] .gap');typed[g.dataset.k]=g.textContent=noted().join('; ');g.classList.add('mine');card.querySelector('.slip.next .said').textContent='Your notes are in. Read them through before you copy.'}
}
// A drag that selects text and ends outside the card must not close it.
let pressed=null
document.addEventListener('pointerdown',e=>pressed=e.target)
document.addEventListener('click',e=>{
 if(e.target===card)return pressed===card&&shut()
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.day)open(+b.dataset.day)
 else if(b.dataset.copy)copy(b.dataset.copy)
 else if(b.dataset.do)DO[b.dataset.do](b)
})

// ---------- calendar: twelve all-day entries, 25 December 2026 to 5 January 2027 ----------
const site=hash=>{const u=new URL('twelve.html',location.href);u.hash=hash||'';return u.href}
const icsText=s=>s.replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n')
// No line may be longer than 75 bytes. Continued lines begin with a space, and a letter is never split.
function fold(s){
 const enc=new TextEncoder(),out=[];let row='',n=0
 for(const ch of s){const b=enc.encode(ch).length;if(n+b>75){out.push(row);row=' ';n=1}row+=ch;n+=b}
 return [...out,row].join('\r\n')
}
function calendar(){
 const ymd=d=>d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')
 const stamp=now().toISOString().replace(/[-:]|\.\d+/g,'')
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Christmas Storybook//The Twelve Days//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',
  ...TWELVE.flatMap((d,i)=>['BEGIN:VEVENT',`UID:twelve-days-2026-${String(i+1).padStart(2,'0')}@christmas-storybook`,'DTSTAMP:'+stamp,
   'DTSTART;VALUE=DATE:'+ymd(dateOf(i,2026)),'DTEND;VALUE=DATE:'+ymd(dateOf(i+1,2026)),
   'SUMMARY:'+icsText(`Day ${i+1}: ${d.title}`),'DESCRIPTION:'+icsText(`${d.task}\nAbout ${d.mins} minutes.\n\n${site('day-'+(i+1))}`),
   'URL:'+site('day-'+(i+1)),'TRANSP:TRANSPARENT','END:VEVENT']),'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n'
}
$('#ics').onclick=()=>{
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([calendar()],{type:'text/calendar;charset=utf-8'}))
 a.href=u;a.download='the-twelve-days.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)
 $('#icsnote').textContent='Open the downloaded file to add the twelve days to your calendar. They are all-day entries, and the file sets no reminders.'
}

// ---------- two A4 pages for the fridge door ----------
const flat=s=>esc(s).replace(/([a-z])\n\n/g,'$1<br>').replace(/\n\n/g,' ').replace(/\n/g,'<br>').replace(/\[[^\]]+\]/g,'<i>$&</i>')
$('#sheet').innerHTML=[0,6].map(from=>`<section><header><h1>The Twelve Days</h1><p>Days ${from+1} to ${from+6}. Send the first text to any AI assistant, then the second.<br>Put your own words where it says <i>[brackets]</i>.</p></header><div class="six">${TWELVE.slice(from,from+6).map((d,k)=>{const i=from+k
 return `<article><h2><b>${i+1}</b><span>${d.title}<small>${short(i)} · ${d.habit}</small></span><em></em></h2><p>${flat(d.prompt)}</p><p class="check">${d.check}</p><p><strong>Then:</strong> ${flat(d.next)}</p></article>`}).join('')}</div><footer>Never give an assistant passwords, BankID codes or national ID numbers. <span>${esc(site())}</span></footer></section>`).join('')
$('#print').onclick=()=>print()

// ---------- fairy lights along the top of the shelf ----------
$('#garland').innerHTML='<div>'+[0,1,2,3,4,5].map(()=>'<svg viewBox="0 0 200 46" preserveAspectRatio="none"><path d="M0 3Q100 62 200 3" fill="none" stroke="#173a28" stroke-width="5"/><path d="M0 3Q100 62 200 3" fill="none" stroke="#3a7d52" stroke-width="7" stroke-dasharray="2 5"/></svg>').join('')+'</div>'+
 Array.from({length:36},(_,n)=>{const t=(n%6+.5)/6;return `<i style="left:${((n+.5)/36*100).toFixed(2)}%;top:${(3+118*t*(1-t)).toFixed(1)}px;--c:${['#ffd35c','#ff6b5e','#7ef0b8','#7fc4ff'][n%4]};animation-delay:-${(n*.7%3.4).toFixed(1)}s"></i>`}).join('')

shelf()
// A link from the calendar opens its own day.
const fromHash=()=>{const m=/^#day-(\d+)$/.exec(location.hash),i=m?m[1]-1:-1;if(!TWELVE[i]||card.open&&day===i)return;if(card.open){mark(i);write(i)}else open(i)}
addEventListener('hashchange',fromHash);fromHash()
window.twelveDays={calendar,fold,dayOf,get state(){return state}}
})()
