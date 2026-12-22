(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const esc=Art.esc
document.body.insertAdjacentHTML('afterbegin',Art.DEFS)

const worlds=['The Snow Globe','The Toy Railway','The Christmas Flight']
const stories=[
 'Dad, a whole village fits inside this glass ball. Give it a shake and watch the snow settle on the roofs. Behind six little doors, the villagers will show you how an AI finds its words.',
 'Climb aboard, Dad. I’ve put six places along this little railway. See how many you recognise from the window. At every stop there’s an idea for using AI and a prompt to try at home.',
 'The train has reached the end of the line, Dad. I hear sleigh bells! Follow the lights from a winter market to a warm summer harbour. Six more places to recognise, six presents to deliver, and one last gift waiting for you.'
]
const CH=[
 {roster:instructors,title:'AI Foundations',html:'AI <i>Foundations</i>',word:'One',roman:'I',sub:'How AI works',
  story:'Merry Christmas, Dad! Meet six instructors to learn how AI works. Then explore what you can do with it, and choose a model in Chapter Three.',
  next:'Next, meet six people who use AI for coding, research, documents and everyday decisions.'},
 {roster:workshop,title:'Working with AI',html:'Working <i>with AI</i>',word:'Two',roman:'II',sub:'What you can do with it',
  story:'How much programming do you need to know? When can you trust a report? Explore six practical topics before choosing a tool.',
  next:'Next, compare the models and tools, then choose your Christmas gift.'},
 {roster:people,title:'Choosing an AI',html:'Choosing <i>an AI</i>',word:'Three',roman:'III',sub:'Pick a model, then your gift',
  story:'Compare six ways to use AI. Each guide explains when they’d choose their option and when they’d look elsewhere. Meet all six to unlock your gift.',
  next:'You have met all eighteen villagers. Your present is waiting on the next page.'}
]
// Where the three Christmas notes are tucked away.
const NOTES={'art-0-2':0,'art-1-4':1,'open-art-2':2}
const secretsIn=k=>{try{return JSON.parse(localStorage[['globeSecrets','railSecrets','skySecrets'][k]]).length}catch{return 0}}
// The Twelve Days live on their own page. The book only shows which parcels have been opened.
const twelve=k=>{try{const a=JSON.parse(localStorage.twelveDays)[k];return Array.isArray(a)?a:[]}catch{return []}}
const NOTE_WHERE=['Chapter One','Chapter Two','Chapter Three']

const pages=[{k:'cover'},{k:'endpaper'},{k:'contents'}]
CH.forEach((ch,c)=>{
 pages.push({k:'open-art',c},{k:'open-text',c})
})
const GIFT=pages.length
pages.push({k:'gift-art'},{k:'gift-text'},{k:'home-art'},{k:'home-text'},{k:'twelve-art'},{k:'twelve-text'})
// The travel album (album.js) comes last, and is open from the first day.
const ALBUM=pages.length;pages.push(...Album.pages)
const END=pages.length;pages.push({k:'colophon'},{k:'back'})
const inAlbum=p=>p>=ALBUM&&p<END
const LAST=pages.length-1
const startOf=c=>3+2*c,endOf=c=>4+2*c

// Progress is shared with the pixel village, so both versions remember the same visits.
let progress=[new Set(),new Set(),new Set()],found=new Set(),choice='',read={},level=1
try{
 const st=JSON.parse(localStorage.villageLevels)
 const v=st.visits||[];if(v.length===2)v.splice(1,0,[])
 progress=[0,1,2].map(k=>new Set(v[k]||[]));found=new Set(st.found||[]);choice=st.choice||'';level=st.level||1
}catch{}
try{read=JSON.parse(localStorage.threeLevelQuestions)||{}}catch{}
let bookmark=0
try{bookmark=Math.min(LAST,Math.max(0,+localStorage.storybookPage||0))}catch{}
let sound=true
try{sound=localStorage.storySound!=='off'}catch{}

const complete=c=>progress[c].size===6
// The chapter he is in the middle of, or -1 when all three are done.
const now=()=>CH.findIndex((_,c)=>!complete(c))
const allDone=()=>CH.every((_,c)=>complete(c))
const reachable=p=>inAlbum(p)||CH.every((_,c)=>endOf(c)>=p||complete(c))
// Where to carry on: the page he left, or the next open chapter once that one is finished. 0 is a first visit.
const leftOff=(()=>{
 const pg=pages[bookmark],begun=progress.some(s=>s.size)
 if(bookmark>2&&pg&&reachable(bookmark)&&!(pg.c!=null&&complete(pg.c)))return bookmark
 if(bookmark<3&&!begun)return 0
 const c=CH.findIndex((_,c)=>!complete(c));return c<0?choice?GIFT+2:GIFT:startOf(c)
})()
function save(){
 const c=pages[at]?.c
 if(c!=null&&reachable(startOf(c)))level=c+1
 try{
  localStorage.villageLevels=JSON.stringify({level,found:[...found],visits:progress.map(s=>[...s]),choice})
  localStorage.threeLevelQuestions=JSON.stringify(read)
  // Closing the book again on its cover doesn’t lose the place.
  if(at)localStorage.storybookPage=at
 }catch{}
}

// ---------- sound ----------
let ac
function audio(){if(!sound)return null;try{ac??=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch{return null}}
function chime(notes,gap=.11,vol=.07,type='triangle'){
 const a=audio();if(!a)return
 notes.forEach((hz,i)=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*gap
  o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.9)
  o.connect(g).connect(a.destination);o.start(t);o.stop(t+1)})
}
function bells(){chime([1568,2093,1568,2637],.07,.035,'sine')}
function rustle(){
 const a=audio();if(!a)return
 const len=a.sampleRate*.5,b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**1.6
 const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime
 src.buffer=b;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(3400,t);f.frequency.exponentialRampToValueAtTime(700,t+.45)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+.5)
 src.connect(f).connect(g).connect(a.destination);src.start(t)
}
function musicBox(){chime([784,784,784,0,784,784,784,0,784,988,659,698,784],.16,.06,'sine')}
function thump(){const a=audio();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.frequency.setValueAtTime(180,t);o.frequency.exponentialRampToValueAtTime(60,t+.15);g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.25)}

// The sky show plays once the lid is off. It needs WebGL and is skipped for reduced motion.
const canShow=!reduce&&(()=>{try{const g=document.createElement('canvas').getContext('webgl2');g?.getExtension('WEBGL_lose_context')?.loseContext();return !!g}catch{return false}})()
let showing=false,showModule=null
const loadShow=()=>showModule??=import('./finale.js').catch(e=>{showModule=null;throw e})
function sky(after){
 if(showing)return
 showing=true
 const done=()=>{showing=false;Carols.play('book');after?.()}
 loadShow().then(m=>document.fonts.load('700 40px Fraunces').catch(()=>{}).then(()=>m.finale({button:choice?'Back to the book →':'Choose your present →',onClose:done}))).catch(done)
}

// ---------- page rendering ----------
const order=(c,i)=>{const o=CH[c].roster[i].topics.map((_,j)=>j);if(c===2&&i<lineups.length)o.unshift(...o.splice(lineupAt,1));return o}
const key=(c,i,n)=>(c+1)+'-'+i+'-'+n
const say=(c,v)=>[`Hi, I’m ${v.name}!`,c<2?`Ask me about ${v.product.toLowerCase()}.`:`Let me tell you about ${v.product}.`]
function link(v){
 if(v.links)return v.links.map(([name,url])=>`<p><a href="${url}" target="_blank" rel="noopener">${name} ↗</a></p>`).join('')
 return `<p><a href="${v.url}" target="_blank" rel="noopener">Current plans and pricing at ${v.company} ↗</a></p>`
}
const folio=n=>`<div class="folio">${n}</div>`
const head=c=>`<header class="rh"><span>Chapter ${CH[c].roman}</span><span>${CH[c].title}</span></header>`
let giftStage=choice?2:0,pending=choice||'ChatGPT Plus',changing=false

const R={
 cover:()=>{const c=Cover.page({met:progress,gift:choice,begun:leftOff>0});return `<div class="cloth">${c.snow}<div class="frame">
  <div class="kick">A Christmas storybook · 2026</div>
  <h1>Merry Christmas,<br><i>Dad</i></h1>
  ${c.art}
  <p class="sub">${c.line}</p>
  <button class="seal" data-act="open"><span>Open</span></button>
  ${leftOff?`<button class="cont" data-act="continue">Carry on ${Cover.place(pages[leftOff])} →</button>`:''}
 </div></div>`},
 endpaper:()=>`<div class="endpaper"><div class="bookplate">
  <div class="exl">Ex Libris</div><div class="owner">Dad</div>
  <p>This book belongs to Dad.<br>Merry Christmas, from Benjamin.</p></div>
  <div class="howto"><b>How to read it</b>
  <p>Three little worlds are hiding in here. In each one, six guides tell you something about AI in plain words.</p>
  <p>Meet all six and the next world opens. After the third, so does your present.</p>
  <p>The toys, the secrets and the camera are there for fun. Take your time. The book remembers where you were.</p>
  <p>Swipe a page or use the red arrows to turn it.</p></div></div>`,
 contents:()=>`<div class="inner toc-page"><h2 class="toc-h">Contents</h2><ol class="toc">
  ${CH.map((ch,c)=>{const open=reachable(startOf(c))
   return `<li><button data-act="toc" data-to="${startOf(c)}" ${open?'':'aria-disabled="true"'} class="${open?c===now()?'now':'':'locked'}"><span class="roman">${ch.roman}</span><span class="t">${worlds[c]}<small>${open?(c===now()?`<b>${progress[c].size||c?'Carry on here':'Start here'}</b> · `:'')+ch.sub:'Opens after Chapter '+CH[c-1].word}</small></span><span class="dots" aria-label="${progress[c].size} of 6 met">${[0,1,2,3,4,5].map(k=>`<i class="${progress[c].has(k)?'on':''}"></i>`).join('')}</span><span class="pg">${open?startOf(c):'🔒'}</span></button></li>`}).join('')}
  <li><button data-act="toc" data-to="${GIFT}" class="${allDone()?choice?'':'now':'locked'}" ${allDone()?'':'aria-disabled="true"'}><span class="roman">✦</span><span class="t">The Gift<small>${choice?'You chose '+esc(choice):allDone()?'<b>Waiting under the tree</b>':'Opens after Chapter Three'}</small></span><span></span><span class="pg">${allDone()?GIFT:'🔒'}</span></button></li>
  </ol><ol class="toc more"><li><button data-act="home"><span class="roman">⌂</span><span class="t">Home for Christmas<small>${allDone()?'Come and sit down':'A room that fills up as you go'}</small></span><span></span><span class="pg">→</span></button></li>
  <li><button data-act="twelve"><span class="roman">❄</span><span class="t">The Twelve Days<small>${twelve('done').length?twelve('done').length+' of 12 tried':'To try after Christmas'}</small></span><span></span><span class="pg">→</span></button></li>${Album.rows(ALBUM)}</ol>
  <a class="alt" href="classic.html">Prefer the pixel village? Walk it instead →</a>${folio(2)}</div>`,

 'open-art':({c},n)=>`<figure class="pic-page"><button class="pic portal" data-act="intro" data-c="${c}"><img src="plate${c}.png" alt="${worlds[c]}"></button><figcaption><b>${worlds[c]}</b><span>${mode==='single'?'Tap for the introduction':'Tap the picture to enter'}</span></figcaption>${folio(n)}</figure>`,
 'open-text':({c},n)=>`<div class="inner opener"><div class="kick">Chapter ${CH[c].word}</div><div class="roman-big">${CH[c].roman}</div><h2>${worlds[c]}</h2>
 <p class="lede drop">${stories[c]}</p><button class="cta" data-act="enter" data-c="${c}">${['Step into the snow','Board the train','Take the reins'][c]} →</button>
 <p class="sub">${CH[c].title} · ${progress[c].size} / 6</p>${complete(c)?'<button class="plain" data-act="next">Turn the page →</button>':''}${folio(n)}</div>`,
 'gift-art':(_,n)=>`<figure class="pic-page"><div class="pic">${Art.giftScene(!allDone()).replace('class="art giftart"',`class="art giftart${giftStage>0?' untied':''}${giftStage>1?' open':''}"`)}</div><figcaption><b>Under the tree</b><span class="gcap">${giftCaption()}</span></figcaption>${folio(n)}</figure>`,
 'gift-text':(_,n)=>`<div class="inner gift">${giftText()}${folio(n)}</div>`,
 'home-art':(_,n)=>`<figure class="pic-page"><button class="pic portal" data-act="home"><img src="plate3.jpg" alt="A timber living room on Christmas Eve, with a fire and a tree"></button><figcaption><b>Home for Christmas</b><span>Tap the picture to go in</span></figcaption>${folio(n)}</figure>`,
 'home-text':(_,n)=>`<div class="inner opener"><div class="kick">Afterwards</div><h2>Home for Christmas</h2>
 <p class="lede drop">All three journeys end in the same place: a warm room with an armchair. Every guide you met has hung an ornament on the tree, and every stop has left something on the shelf.</p><button class="cta" data-act="home">Go inside →</button>
 <p class="sub">Light the fire · wake the cat · watch the snow</p>${folio(n)}</div>`,
 'twelve-art':(_,n)=>`<figure class="pic-page"><button class="pic portal" data-act="twelve" aria-label="Open the Twelve Days">${TwelveArt.scene(twelve('opened'),twelve('done'))}</button><figcaption><b>The Twelve Days</b><span>Tap the shelves to open them</span></figcaption>${folio(n)}</figure>`,
 'twelve-text':(_,n)=>`<div class="inner opener"><div class="kick">After Christmas Eve</div><h2>The Twelve Days</h2>
  <p class="lede drop">Twelve small parcels, one for each day from Christmas Day to 5 January. In each there is one real thing to try with an AI assistant. They take 5 to 15 minutes, and you can open them whenever you like.</p>
  <button class="cta" data-act="twelve">Open the parcels →</button>${twelve('done').length?`<p class="sub">${twelve('done').length} of 12 tried</p>`:''}${folio(n)}</div>`,
 colophon:(_,n)=>`<div class="inner colophon"><div class="theend">The End</div><p class="lede">…or rather, the beginning. Every villager in this book is happy to be asked again, and <a href="twelve.html" data-act="twelve">twelve small parcels</a> are waiting for the days after Christmas.</p>
  <h3>Christmas notes</h3><div class="notes">${[0,1,2].map(k=>found.has(k)?`<button class="envtile" data-act="note" data-note="${k}"><span>✉</span>Note ${k+1}</button>`:`<button class="envtile missing" data-act="enter" data-c="${k}"><span>?</span>${secretsIn(k)} of ${[9,15,15][k]} secrets found in ${NOTE_WHERE[k]}</button>`).join('')}</div>
  <p class="sign">With love,<br>Benjamin</p><button class="plain" data-act="home">Sit by the fire for a while →</button>${folio(n)}</div>`,
 back:()=>`<div class="endpaper back"><div class="bookplate"><div class="exl">Read it again</div>
  <button data-act="toc" data-to="2">Back to the contents</button><button data-act="home">Home for Christmas</button><a class="alt" href="twelve.html" data-act="twelve">Open the Twelve Days</a><a class="alt" href="classic.html">Walk the pixel village</a></div></div>`,
 ...Album.render
}
function noteAt(id){return id in NOTES?NOTES[id]:null}
function giftCaption(){return !allDone()?'Meet all eighteen villagers to open it.':giftStage===0?'Tap the bow to untie it.':giftStage===1?'Now lift the lid.':'Merry Christmas!'}
function giftText(){
 const again=canShow?' <button class="plain" data-act="sky">See the fireworks again</button>':''
 if(!allDone())return `<div class="kick">The Gift</div><h2>Not yet…</h2><p class="lede">There is a present under the tree with your name on it. Meet all eighteen villagers to open it.</p>`
 if(!choice&&giftStage<2)return `<div class="kick">The Gift</div><h2>Merry Christmas, <i>Dad!</i></h2><p class="lede drop">There is a present under the tree with your name on it. Untie the ribbon and lift the lid to see what’s inside.</p><p class="hand">Go on, it’s for you.</p>`
 if(choice&&!changing)return `<div class="kick">Your choice</div><div class="chosen"><h2>${esc(choice)}</h2><div class="wax" aria-hidden="true">✓</div></div>
  <p>Tell Benjamin which subscription you chose. Nothing has been ordered or sent. We’ll set it up together.</p><p class="sign">Merry Christmas!<br>Benjamin</p><button class="plain" data-act="change">Change gift</button>${again}`
 const v=people.find(v=>v.plans[pending])
 return `<div class="kick">The Gift</div><h2 class="small">Merry Christmas, <i>Dad!</i></h2><p>I’m giving you an AI subscription and an evening together to set it up. Pick whichever one sounds most useful to you.</p>
  <div class="tickets" role="radiogroup" aria-label="Your subscription">${offers.map(o=>{const w=people.find(v=>v.plans[o]);return `<button role="radio" aria-checked="${o===pending}" class="ticket${o===pending?' sel':''}" data-act="pick" data-plan="${esc(o)}"><b>${esc(o)}</b><small>${w.company}</small></button>`}).join('')}</div>
  <div class="plandesc"><p>${v.plans[pending]}</p>${link(v)}</div>
  <button class="cta" data-act="choose">Choose ${esc(pending)} →</button>`
}
function pageEl(n,side){
 const pg=pages[n],el=document.createElement('div')
 el.className=`page ${side} k-${pg.k}`;el.dataset.n=n
 if(pg.c!=null){el.dataset.c=pg.c;if(pg.i!=null){el.dataset.i=pg.i;if(progress[pg.c].has(pg.i))el.classList.add('met')}}
 el.innerHTML=R[pg.k](pg,n)+(n>0&&n<LAST?`<button class="corner" data-act="${side==='left'?'prev':'next'}" aria-label="${side==='left'?'Previous page':'Next page'}"></button>`:'')
 return el
}

// ---------- layout ----------
const book=$('#book'),stage=$('#stage'),L=$('#L'),Rs=$('#R')
let mode='',pw=0,ph=0,at=0,busy=false
function layout(){
 const W=innerWidth,H=innerHeight,spread=W>=700&&W/H>1.15
 const top=H<480?44:58,bottom=spread?(H<480?10:28):72
 const availW=spread?W-(W<1000?110:190):W-24,availH=H-top-bottom
 const n=spread?2:1
 let w=availW/n,h=availH
 const maxA=h<520?1.08:.78,minA=spread?.6:.54
 if(w/h>maxA)w=h*maxA
 if(w/h<minA)h=w/minA
 if(h>980){w*=980/h;h=980}
 const changed=(spread?'spread':'single')!==mode
 mode=spread?'spread':'single';pw=Math.floor(w);ph=Math.floor(h)
 document.documentElement.style.cssText+=`;--pw:${pw}px;--ph:${ph}px;--n:${n};--top:${top}px;--bottom:${bottom}px`
 document.body.className=mode+(H<480?' short':'')
 return changed
}
const spreadOf=p=>Math.floor((p+1)/2)
const sideOf=n=>mode==='single'?'right':n===0?'right':n%2?'left':'right'
function fill(slot,n,live=false){
 if(slot.dataset.n===String(n))return
 slot.dataset.n=String(n);slot.replaceChildren()
 if(n==null||n>LAST)return
 const el=pageEl(n,sideOf(n));el.classList.add(live&&!reduce?'live':'settled');slot.append(el)
}
function view(){return mode==='spread'?(s=>[s?2*s-1:null,2*s<=LAST?2*s:null])(spreadOf(at)):[null,at]}
function show(live=true){
 const [l,r]=view()
 book.classList.toggle('closed',mode==='spread'&&at===0)
 fill(L,l,live);fill(Rs,r,live)
 settle()
}
function refresh(kinds){
 for(const slot of [L,Rs]){const n=slot.dataset.n;if(n===''||n==='null')continue
  if(!kinds||kinds.includes(pages[+n].k)){const y=slot.querySelector('.inner')?.scrollTop;slot.dataset.n='';fill(slot,+n);const inn=slot.querySelector('.inner');if(inn&&y)inn.scrollTop=y}}
}
function settle(){
 markMet();ui();save()
 const stack=Math.min(14,Math.max(2,pw/40))
 book.style.setProperty('--ls',(mode==='spread'&&at>0?stack*Math.min(1,at/LAST)+1:0)+'px')
 book.style.setProperty('--rs',(stack*(1-at/LAST)+1)+'px')
}

// ---------- turning pages ----------
function neighbour(dir){
 let t
 if(mode==='spread'){t=spreadOf(at)+dir;if(t<0||t>spreadOf(LAST))return null;t=t?2*t-1:0}
 else{t=at+dir;if(t<0||t>LAST)return null}
 // While the chapters around it are still locked, the album opens from the contents and leads back there.
 return inAlbum(at)&&!reachable(t)?(dir<0?2:null):t
}
function beginTurn(target){
 busy=true
 const leaf=document.createElement('div');leaf.className='leaf'
 let front,back,dir
 if(mode==='spread'){
  const s=spreadOf(at),t=spreadOf(target);dir=t>s?1:-1
  if(dir>0){front=2*s;back=2*t-1;fill(Rs,2*t<=LAST?2*t:null,true)}
  else{front=2*t;back=2*s-1;fill(L,t?2*t-1:null,true)}
  book.classList.toggle('closed',t===0)
 }else{
  dir=target>at?1:-1
  if(dir>0){front=at;fill(Rs,target,true)}else front=target
  back=null
 }
 leaf.innerHTML='<div class="face front"><div class="shade"></div></div><div class="face back"><div class="shade"></div></div>'
 const fp=pageEl(front,'right');fp.classList.add('settled');leaf.firstChild.prepend(fp)
 const bp=back==null?Object.assign(document.createElement('div'),{className:'page left blank'}):pageEl(back,'left');bp.classList.add('settled');leaf.lastChild.prepend(bp)
 if(front===0)leaf.classList.add('coverleaf')
 book.append(leaf)
 const cast=document.createElement('div');cast.className='castshade';(dir>0||mode==='single'?Rs:Rs).append(cast)
 const apply=p=>{
  const a=dir>0?p:1-p
  leaf.style.transform=`rotateY(${-180*a}deg)`
  leaf.style.setProperty('--a',a.toFixed(3))
  cast.style.opacity=(Math.sin(a*Math.PI)*.9).toFixed(3)
  cast.style.width=(100*(1-a)).toFixed(1)+'%'
 }
 apply(0)
 return {dir,apply,end(commit){
  leaf.remove();cast.remove()
  if(commit)at=target
  busy=false
  if(!commit&&mode==='spread')book.classList.toggle('closed',at===0)
  const [l,r]=view();fill(L,l);fill(Rs,r);settle()
  if(commit&&book.contains(document.activeElement)===false&&document.activeElement===document.body)book.focus({preventScroll:true})
 }}
}
const ease=k=>k<.5?4*k*k*k:1-(-2*k+2)**3/2
function run(ctl,from,commit,dur){
 const to=commit?1:0,t0=performance.now(),d=reduce?0:dur*Math.abs(to-from)
 const step=now=>{const k=d?Math.min(1,(now-t0)/d):1;ctl.apply(from+(to-from)*(d?ease(k):1));k<1?requestAnimationFrame(step):ctl.end(commit)}
 requestAnimationFrame(step)
}
function same(target){return mode==='spread'?spreadOf(target)===spreadOf(at):target===at}
function turnTo(target){
 if(busy||target==null)return
 target=Math.max(0,Math.min(LAST,target))
 if(same(target)){at=target;return}
 if(!reachable(target))return blocked(target)
 rustle()
 run(beginTurn(target),0,true,mode==='spread'?900:700)
}
function blocked(target){
 const c=CH.findIndex((_,c)=>endOf(c)<target&&!complete(c))
 const missing=CH[c].roster.filter((_,i)=>!progress[c].has(i)).map(v=>v.name)
 toast(`Meet ${list(missing)} in Chapter ${CH[c].word} first.`)
 book.classList.remove('nope');void book.offsetWidth;book.classList.add('nope');thump()
}
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1)
const next=()=>turnTo(neighbour(1)),prev=()=>turnTo(neighbour(-1))

// drag a page to turn it
let drag=null,suppress=false
stage.addEventListener('pointerdown',e=>{
 if(busy||e.button>0||$('#card').open)return
 const pg=e.target.closest('.slot .page');if(!pg)return
 drag={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId,ctl:null,p:0,v:0,lx:e.clientX,lt:performance.now()}
})
stage.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.ctl){
  if(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.3)return
  const target=neighbour(dx<0?1:-1)
  if(target==null){drag=null;return}
  if(!reachable(target)){blocked(target);drag=null;return}
  drag.ctl=beginTurn(target);rustle()
  try{stage.setPointerCapture(e.pointerId)}catch{}
 }
 const span=mode==='spread'?pw*1.5:pw*1.05
 drag.p=Math.max(0,Math.min(1,(drag.ctl.dir>0?-dx:dx)/span))
 const now=performance.now();drag.v=(e.clientX-drag.lx)/Math.max(1,now-drag.lt);drag.lx=e.clientX;drag.lt=now
 drag.ctl.apply(drag.p)
})
function release(e){
 if(!drag||e.pointerId!==drag.id)return
 const d=drag;drag=null
 if(!d.ctl)return
 suppress=true;setTimeout(()=>suppress=false,60)
 const fling=performance.now()-d.lt>90?0:(d.ctl.dir>0?-d.v:d.v)
 run(d.ctl,d.p,d.p>.33||fling>.45,mode==='spread'?700:520)
}
stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release)

// ---------- met, ui ----------
function markMet(){
 for(const slot of [L,Rs]){
  const pg=slot.firstChild;if(!pg||!pg.classList.contains('k-text'))continue
  const c=+pg.dataset.c,i=+pg.dataset.i
  if(progress[c].has(i))continue
  progress[c].add(i);save()
  $$(`.slot .page[data-c="${c}"][data-i="${i}"]`).forEach(p=>p.classList.add('met','just-met'))
  setTimeout(()=>chime([523,659,784]),350)
  if(complete(c)){
   setTimeout(()=>{toast(c<2?`Chapter ${CH[c].word} complete! Chapter ${CH[c+1].word} is unlocked.`:'All eighteen met! Your present is unlocked.');confetti(140);chime([523,659,784,1047,1319],.12)},900)
  }
 }
}
function ui(){
 const pg=pages[at],c=pg.c
 $('#where').innerHTML=c!=null?`<b>Chapter ${CH[c].roman}</b> · ${progress[c].size} of 6 met`:pg.k.startsWith('home')?'<b>Home for Christmas</b>':pg.k.startsWith('twelve')?'<b>The Twelve Days</b>':inAlbum(at)?`<b>Travel ${pg.k}</b>`:pg.k==='colophon'||pg.k==='back'?'<b>The End</b>':at>=GIFT?'<b>The Gift</b>':'<b>A Christmas storybook</b>'
 $('#notes').textContent='✉ '+found.size+'/3'
 $('#notes').setAttribute('aria-label',`Christmas notes found: ${found.size} of 3`)
 const [l,r]=view()
 $('#pageno').textContent=at===0?'Cover':mode==='spread'?(l??'')+(r!=null?'–'+r:''):at+' / '+LAST
 $('#prev').disabled=neighbour(-1)==null;$('#next').disabled=neighbour(1)==null
 $('#live').textContent=at===0?'Cover':'Page '+(mode==='spread'?(l??r):at)
}

// ---------- cards ----------
const card=$('#card');let dirty=false
function openCard(html,cls){
 card.className=cls;card.innerHTML=html
 if(!card.open)card.showModal()
 card.scrollTop=0;card.querySelector('.go')?.focus({preventScroll:true})
}
card.addEventListener('close',()=>{if(dirty){dirty=false;refresh(['text','end-text','contents'])}})
card.addEventListener('click',e=>{if(e.target===card)card.close()})
function question(c,i,n){
 const v=CH[c].roster[i],o=order(c,i),nx=o[(o.indexOf(n)+1)%o.length]
 read[key(c,i,n)]=true;save();dirty=true;chime([784,988],.08,.05)
 openCard(`<article class="letter"><header class="lh">${Art.portrait(c,i)}<div><small>${v.name} · ${v.product}</small><h2>${v.topics[n][0]}</h2></div></header>
 <div class="body"><p>${v.topics[n][1]}</p></div>
 <nav class="lbar"><button data-act="close">Back to the book</button><button class="go" data-act="q" data-c="${c}" data-i="${i}" data-n="${nx}">${read[key(c,i,nx)]?'Next':'Next question'} →</button></nav></article>`,'k-letter')
}
function plans(i){
 const v=people[i]
 openCard(`<article class="letter"><header class="lh">${Art.portrait(2,i)}<div><small>${v.name} · ${v.company}</small><h2>${v.links?'Try it and learn more':'Subscription options'}</h2></div></header>
 <div class="body">${Object.entries(v.plans).map(([plan,text])=>'<p><b>'+plan+'</b><br>'+text+'</p>').join('')}${link(v)}</div>
 <nav class="lbar"><button class="go" data-act="close">Back to the book</button></nav></article>`,'k-letter')
}
function note(k){
 if(!found.has(k)){found.add(k);save();musicBox();confetti(90)}
 $$(`.note[data-note="${k}"]`).forEach(e=>e.classList.add('found'))
 dirty=true;ui()
 openCard(`<article class="voucher"><div class="vstamp" aria-hidden="true">✉</div><small>Christmas note #${k+1} · ${found.size} of 3 found</small>
 <h2>For Dad</h2><p>This note gives you <strong>30 minutes of consulting time with me</strong>, worth <strong>2,000 NOK</strong>. Bring any question you like!</p>
 <p class="sign">Merry Christmas!<br>Benjamin</p><nav class="lbar"><button class="go" data-act="close">Back to the book</button></nav></article>`,'k-voucher')
}

// ---------- interactions ----------
function flash(el,cls,ms){el.classList.remove(cls);void el.getBoundingClientRect();el.classList.add(cls);clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove(cls),ms)}
function enter(el){
 const c=+el.dataset.c
 if(!reachable(startOf(c)))return
 save();rustle();document.body.classList.add('entering')
 setTimeout(()=>location.assign('globe.html?chapter='+(c+1)),reduce?0:450)
}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
const ACT={
 intro:el=>mode==='single'?next():enter(el),enter,
 twelve:()=>{save();rustle();location.assign('twelve.html')},
 open:()=>turnTo(1),continue:()=>turnTo(leftOff),next,prev,close:()=>card.close(),home:()=>location.assign('home.html'),
 toc:el=>{if(el.getAttribute('aria-disabled')){const t=+el.dataset.to;return blocked(t)}turnTo(+el.dataset.to)},
 q:el=>question(+el.dataset.c,+el.dataset.i,+el.dataset.n),
 plans:el=>plans(+el.dataset.i),
 note:el=>note(+el.dataset.note),
 win:el=>{el.classList.toggle('on');chime([el.classList.contains('on')?1047:784],.1,.05,'sine')},
 lamp:el=>{el.classList.toggle('on');chime([660],.1,.05,'sine')},
 smoke:el=>{flash(el,'puffing',1400);chime([392,330],.12,.05,'sine')},
 wreath:el=>{flash(el,'jingle',700);bells()},
 sign:el=>{flash(el,'swinging',900);chime([523,392],.1,.04,'triangle')},
 person:el=>{flash(el,'talking',2800);const pg=el.closest('.page'),c=+(pg.dataset.c||0),i=+(pg.dataset.i||0);chime([[523,659,784],[587,740,880],[659,784,988],[698,880,1047],[784,988,1175],[880,1109,1319]][i%6],.09,.06)},
 fox:el=>{el.classList.toggle('peek');chime(el.classList.contains('peek')?[1319,1568]:[1568,1319],.07,.04,'sine')},
 snowman:el=>{flash(el,'bump',900);chime([392,523],.1,.05)},
 robin:el=>{flash(el,'fly',2500);chime([2637,3136,2637,3520],.06,.025,'sine')},
 sled:el=>{flash(el,'go',1700);chime([330,392,494],.08,.04)},
 tree:el=>{flash(el,'sparkle',2200);bells()},
 moon:el=>{flash(el,'shooting',1300);chime([1760,2349],.15,.03,'sine')},
 gift:()=>{
  if(!allDone())return toast('Meet all eighteen villagers to open your present.')
  if(giftStage>=2)return canShow?sky():bells()
  giftStage++
  $$('.giftart').forEach(s=>{s.classList.toggle('untied',giftStage>0);s.classList.toggle('open',giftStage>1)})
  $$('.gcap').forEach(s=>s.textContent=giftCaption())
  if(giftStage===1){chime([659,523],.12,.06);if(canShow)loadShow().catch(()=>{})}
  else if(canShow){setTimeout(()=>sky(()=>{if(mode==='single')next()}),650);refresh(['gift-text'])}
  else{musicBox();confetti(220);refresh(['gift-text']);if(mode==='single')toast('Turn the page to choose your gift →')}
 },
 sky:()=>sky(),
 pick:el=>{pending=el.dataset.plan;chime([880],.1,.04);refresh(['gift-text'])},
 choose:()=>{choice=pending;changing=false;save();chime([523,659,784,1047],.1);confetti(160);refresh(['gift-text','contents'])},
 change:()=>{changing=true;pending=choice;refresh(['gift-text'])},
 sound:()=>{sound=!sound;try{localStorage.storySound=sound?'on':'off'}catch{};soundUi();chime([523,659,784]);Carols.enable(sound)},
 ...Album.acts,
 bulb:el=>{flash(el,'ping',600);chime([+el.dataset.hz],.1,.06,'sine')}
}
document.addEventListener('click',e=>{
 if(suppress){e.preventDefault();return}
 const el=e.target.closest('[data-act]')
 if(el&&!el.closest('.leaf')){
  if(el.getAttribute('aria-disabled')&&el.dataset.act!=='toc')return
  e.preventDefault();ACT[el.dataset.act]?.(el);return
 }
 const pg=e.target.closest('.slot .page')
 if(!pg||busy||e.target.closest('a,button,select,input'))return
 if(pg.classList.contains('k-cover'))return turnTo(1)
 const b=pg.getBoundingClientRect(),x=(e.clientX-b.left)/b.width
 if(pg.classList.contains('left')&&x<.14)prev()
 else if(pg.classList.contains('right')&&x>.86)next()
 else if(mode==='single'&&x<.08&&at>0)prev()
})
addEventListener('keydown',e=>{
 if(card.open||showing||e.altKey||e.ctrlKey||e.metaKey)return
 if(['ArrowRight','PageDown'].includes(e.key)){e.preventDefault();next()}
 else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();prev()}
 else if(e.key==='Home'){e.preventDefault();turnTo(at===0?0:2)}
})
$('#prev').onclick=prev;$('#next').onclick=next
$('#toc').onclick=()=>turnTo(2)
function soundUi(){$('#snd').innerHTML='♪<span> Sound '+(sound?'on':'off')+'</span>';$('#snd').setAttribute('aria-pressed',sound);$('#snd').setAttribute('aria-label','Sound '+(sound?'on':'off'))}
$('#notes').onclick=()=>allDone()?turnTo(END):toast(`Christmas notes found: ${found.size} of 3. Find every secret in a world and its letter appears.`)
soundUi()

// cover tilts and catches the light under the pointer
stage.addEventListener('pointermove',e=>{
 if(reduce||at!==0||busy)return
 const cv=$('.slot .k-cover');if(!cv)return
 const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5
 cv.style.setProperty('--rx',(-y*6).toFixed(2)+'deg');cv.style.setProperty('--ry',(x*8).toFixed(2)+'deg');cv.style.setProperty('--gx',(x*100+50).toFixed(1)+'%')
})

// ---------- toast & confetti ----------
let toastT
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3800)}
const cv=$('#confetti'),cx=cv.getContext('2d');let bits=[],raf=0
function confetti(n){
 if(reduce)return
 cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio
 for(let i=0;i<n;i++)bits.push({x:innerWidth*(.3+Math.random()*.4),y:innerHeight*.45,vx:(Math.random()-.5)*14,vy:-6-Math.random()*12,r:Math.random()*6.28,vr:(Math.random()-.5)*.4,s:5+Math.random()*7,c:['#e8483f','#f2c14e','#3a9d8f','#fff6e6','#7fc4ff','#b57cff'][i%6],life:0})
 if(!raf)raf=requestAnimationFrame(tickConfetti)
}
function tickConfetti(){
 cx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);cx.clearRect(0,0,innerWidth,innerHeight)
 bits=bits.filter(b=>b.y<innerHeight+40&&b.life<400)
 for(const b of bits){b.life++;b.vy+=.32;b.vx*=.99;b.x+=b.vx;b.y+=b.vy;b.r+=b.vr
  cx.save();cx.translate(b.x,b.y);cx.rotate(b.r);cx.scale(1,Math.cos(b.life/6));cx.fillStyle=b.c;cx.fillRect(-b.s/2,-b.s/4,b.s,b.s/2);cx.restore()}
 raf=bits.length?requestAnimationFrame(tickConfetti):0
}

// fairy lights along the top double as a tiny glockenspiel
;(()=>{
 const g=$('#garland'),hz=[523,587,659,784,880,1047,1175,1319,1568,1760,1568,1319,1175,1047,880,784,659,587]
 let s=`<svg viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 8Q125 50 250 12T500 12T750 12T1010 8" fill="none" stroke="#2b3a2a" stroke-width="2.2"/>`
 const n=hz.length
 for(let k=0;k<n;k++){const x=20+k*(960/(n-1)),seg=(x+10)/250%1,y=10+Math.sin(seg*Math.PI)*28
  s+=`<g class="gb" data-act="bulb" data-hz="${hz[k]}" style="animation-delay:-${(k*.43).toFixed(2)}s"><rect x="${x-2.5}" y="${y-2}" width="5" height="6" fill="#3a3a32"/><ellipse cx="${x}" cy="${y+9}" rx="5.5" ry="8" fill="${['#ffd35c','#ff6b5e','#7ef0b8','#7fc4ff','#ffb0e0'][k%5]}"/></g>`}
 g.innerHTML=s+'</svg>'
})()

addEventListener('resize',()=>{if(busy)return;const ch=layout();if(ch){L.dataset.n='';Rs.dataset.n=''}show(false)})
Album.bind({progress,refresh,toast,chime,open:()=>[2,1,0].find(c=>reachable(startOf(c)))})
layout();at=0;show(true)
if(new URLSearchParams(location.search).has('page')){const q=new URLSearchParams(location.search).get('page'),a=Album.find(q),p=a<0?+q:ALBUM+a;if(Number.isInteger(p)&&p>=0&&p<=LAST){at=reachable(p)?p:2;show(false);opened(at)}}
// Coming back with all six met is worth a word, once.
function opened(p){
 const c=p===GIFT?2:pages[p].k==='open-art'?pages[p].c-1:-1
 if(c<0||!complete(c)||(c<2?progress[c+1].size:choice))return
 try{if(sessionStorage.bookOpened===String(c))return;sessionStorage.bookOpened=c}catch{}
 setTimeout(()=>{toast(c<2?`Chapter ${CH[c].word} complete! ${worlds[c+1]} is open.`:'All eighteen met! Your present is unlocked.');confetti(140);chime([523,659,784,1047,1319],.12)},700)
}
Carols.ready('book',sound)
window.storybook={turnTo,get at(){return at},pages,progress,found,get mode(){return mode},get busy(){return busy}}
})()
