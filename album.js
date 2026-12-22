// The travel album at the back of the storybook: photographs from the three worlds and the living room (prints.js)
// and a passport with one stamp for every stop (stamps.js). book.js binds these pages in.
const Album=(()=>{
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const PER=4,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
// The names of the places are only ever read here, when Dad lifts the fold himself.
const PLACES={
 '2-0':['Oslo, Norway','Every year since 1947, this city has sent a tall Christmas spruce to Trafalgar Square in London, as thanks for Britain’s help during the Second World War.'],
 '2-1':['Trondheim, Norway','The cathedral beyond the gate was built over the grave of St Olav, and it is the northernmost medieval cathedral in the world.'],
 '2-2':['Bergen, Norway','Every winter since 1991, people here have baked a whole gingerbread town together, with around two thousand little buildings.'],
 '2-3':['Portland, Oregon, USA','Every Christmas since 1959, the neon stag on a rooftop in the old town has been given a glowing red nose.'],
 '2-4':['Seattle, Washington, USA','Since 1949, a Christmas ship has sailed along the shore here each December with a choir on board, singing to the people around the bonfires.'],
 '2-5':['Gävle, Sweden','The first giant straw goat went up on the square in 1966. It burned on New Year’s Eve, and quite a few of the later ones have gone the same way.'],
 '3-0':['Madrid, Spain','When the clock strikes midnight on New Year’s Eve, people eat twelve grapes, one for each stroke, to bring luck in the new year.'],
 '3-1':['Lalibela, Ethiopia','Christmas falls on 7 January here, and pilgrims dressed in white gather around eleven churches that were carved out of solid rock.'],
 '3-2':['San Fernando, the Philippines','Every December, neighbourhoods compete with giant lanterns about six metres across, each with thousands of bulbs that dance to music.'],
 '3-3':['Sydney, Australia','Christmas comes in the middle of summer, and tens of thousands of people bring picnic blankets to sing carols together in the park near the opera house.'],
 '3-4':['Santiago, Chile','The cable car climbs San Cristóbal Hill, where a white statue of the Virgin Mary, fourteen metres tall, looks out over the city.'],
 '3-5':['Oaxaca, Mexico','On 23 December, the Night of the Radishes, carvers show whole scenes cut from big red radishes. The contest has been held since 1897.']
}
const PROMPTS=['Something that made you smile','A place you recognise','The village under glass','The train, if it holds still','The sleigh in mid-air','Somebody waving']
let book={progress:[],refresh(){},toast(){},chime(){},open:()=>0},prints=[],ready=false,urls=new Map(),guesses={}
try{guesses=JSON.parse(localStorage.passportGuesses)||{}}catch{}
const spreads=Math.max(1,Math.ceil(Prints.count()/(2*PER)))
const pages=[...Array(spreads*2).keys()].map(leaf=>({k:'album',leaf})).concat([{k:'passport',w:1},{k:'passport',w:2}])
const url=q=>{if(!urls.has(q.id))urls.set(q.id,URL.createObjectURL(new Blob([q.small],{type:'image/jpeg'})));return urls.get(q.id)}
const visited=(w,i)=>!!book.progress[w]?.has(i)
const inked=()=>[1,2].reduce((n,w)=>n+[0,1,2,3,4,5].filter(i=>visited(w,i)).length,0)
const short=at=>new Date(at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
const total=()=>ready?prints.length:Prints.count()
const CAM='<svg class="cam" viewBox="0 0 24 24" role="img" aria-label="camera"><path d="M3.5 8.2h3.7l1.5-2.5h6.6l1.5 2.5h3.7v10.6h-17z"/><circle cx="12" cy="13.2" r="3.5"/></svg>'

function mount(q,k){
 const turn=[-2.4,1.8,1.2,-1.6,2.2,-1.1,-2,1.5][k%8]
 if(!q)return `<div class="mount empty" style="--turn:${turn}deg"><div class="spot"><u></u><u></u><u></u><u></u>${prints.length||!ready?'':`<span>${PROMPTS[k%6]}</span>`}</div></div>`
 const hold=k%3===1?'<u></u><u></u><u></u><u></u>':k%3?'<s></s>':'<s class="a"></s><s class="b"></s>'
 return `<div class="mount" style="--turn:${turn}deg"><button class="snap${k%3===1?' plain-snap':''}" data-act="print" data-id="${q.id}" aria-label="Look at the photograph ${q.caption?'“'+esc(q.caption)+'”':'from '+Prints.WORLDS[q.world]+', '+Prints.when(q.at)}">${hold}<img src="${url(q)}" alt="">${q.world===3?`<i class="homemark">${Prints.POSTMARK}</i>`:''}<span class="cap">${esc(q.caption)}</span></button><small>${Prints.WORLDS[q.world].replace('The ','')} · ${short(q.at)}</small></div>`
}
const render={
 album:({leaf},n)=>{
  const none=ready&&!prints.length,mine=prints.slice(leaf*PER,leaf*PER+PER),first=!leaf,slots=none&&first?2:PER
  return `<div class="inner albumpage${none&&first?' invite':''}">${first?`<h2>Travel <i>album</i></h2>`:''}
  ${none&&first?`<p class="lede">There is a camera in every world. Look for ${CAM} in the corner, frame something you like and press the red button.</p><p class="hand">The prints will wait for you here.</p>`:''}
  <div class="mounts n${slots}">${[...Array(slots).keys()].map(k=>mount(mine[k],none?(first?k:k+2):leaf*PER+k)).join('')}</div>
  ${none&&first?`<button class="cta" data-act="enter" data-c="${book.open()}">Take the camera out →</button>`:''}<div class="folio">${n}</div></div>`},
 passport:({w},n)=>`<div class="inner passport"><h2>${w===1?'Travel <i>passport</i>':'<i>By sleigh</i>'}</h2>
  <p class="lede">${w===1?'A stamp for every stop you have visited. Write down where you think it was. Tap a stamp to look closer.':'Six stops around the world. Nobody is keeping score.'}</p>
  <div class="stamps">${[0,1,2,3,4,5].map(i=>{const id=(w+1)+'-'+i
   return visited(w,i)?`<div class="visa"><button data-act="stamp" data-stamp="${id}" aria-label="Look closer at the stamp: ${Stamps.SEEN[id]}" style="--turn:${[-2,1.5,1,-1.4,-1,2][i]}deg">${Stamps.svg(id)}</button><input data-guess="${id}" value="${esc(guesses[id]||'')}" maxlength="40" placeholder="Where was this?" aria-label="Where was this? Your guess for the stamp showing ${Stamps.SEEN[id]}" autocomplete="off" enterkeyhint="done"></div>`
    :`<div class="visa none">${Stamps.blank()}<span>Still to come</span></div>`}).join('')}</div><div class="folio">${n}</div></div>`
}
// Two lines for the table of contents. The album is open from the very first day.
function rows(at){
 const n=total(),line=(to,icon,title,small)=>`<li><button data-act="toc" data-to="${to}"><span class="roman tocart">${icon}</span><span class="t">${title}<small>${small}</small></span><span></span><span class="pg">${to}</span></button></li>`
 return line(at,CAM,'Travel Album',n?n===1?'One photograph so far':n+' photographs so far':'A camera in every world')
  +line(at+spreads*2,'<svg class="cam" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM7.5 15.5l3-4 2.5 3 1.7-2 2 3"/><circle cx="15.5" cy="9" r="1.3"/></svg>','Travel Passport',inked()+' of 12 stamps')
}

// ---------- a closer look ----------
const card=document.createElement('dialog');card.id='closeup';card.setAttribute('aria-label','A closer look');document.body.append(card)
let now=null,big='',changed=false
card.addEventListener('click',e=>{if(e.target===card)card.close()})
// The book turns its pages with the arrow keys, but not while Dad is writing or looking.
card.addEventListener('keydown',e=>{e.stopPropagation();if(now&&!e.target.matches('input')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}else if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();e.target.blur()}})
card.addEventListener('close',()=>{const kind=now?'album':'passport';keep();if(big)URL.revokeObjectURL(big);big='';now=null;card.replaceChildren();if(changed){changed=false;book.refresh([kind,'contents'])}})
document.addEventListener('keydown',e=>{if(e.target.matches?.('.page input')){e.stopPropagation();if(e.key==='Enter')e.target.blur()}})
// A swipe that starts in a line of handwriting moves the cursor instead of the page.
document.addEventListener('pointerdown',e=>{if(e.target.closest?.('.page input'))e.stopPropagation()},true)

function keep(){
 const box=card.querySelector('.caption');if(!now||!box||box.value.trim()===now.caption)return
 now.caption=box.value.trim();changed=true;Prints.write(now).catch(()=>book.toast('The caption could not be saved in this browser.'))
}
const step=d=>{const k=prints.indexOf(now)+d;if(k>=0&&k<prints.length){keep();look(prints[k])}}
async function look(q,focus){
 now=q;const k=prints.indexOf(q)
 card.className='photo';card.innerHTML=`<article><div class="print"><img src="${url(q)}" alt="Photograph from ${Prints.WORLDS[q.world]}"><input class="caption" value="${esc(q.caption)}" maxlength="60" placeholder="Write a caption" aria-label="Caption" autocomplete="off" enterkeyhint="done"><p>${Prints.WORLDS[q.world]} · ${Prints.when(q.at)}</p></div>
  <nav><button data-do="back" aria-label="Previous photograph" ${k?'':'disabled'}>‹</button><span>${k+1} of ${prints.length}</span><button data-do="on" aria-label="Next photograph" ${k<prints.length-1?'':'disabled'}>›</button></nav>
  <div class="deeds"><button data-do="save">Save a copy</button><button data-do="share" hidden>Share</button><button data-do="out">Take out</button><button class="go" data-do="close">Back to the album</button></div>
  <p class="where">Photographs are kept in this browser, on this device only. Save a copy of the ones you want to keep for good.</p></article>`
 if(!card.open)card.showModal()
 card.scrollTop=0;card.querySelector(focus||'.go').focus({preventScroll:true})
 try{const test=new File([''],'a.jpg',{type:'image/jpeg'});card.querySelector('[data-do=share]').hidden=!navigator.canShare?.({files:[test]})}catch{}
 try{const full=await Prints.photo(q.id);if(now!==q)return;if(big)URL.revokeObjectURL(big);big=URL.createObjectURL(full);card.querySelector('img').src=big}catch{}
}
const DO={
 close:()=>card.close(),back:()=>step(-1),on:()=>step(1),
 async save(){keep();try{Prints.save(await Prints.framed(now,await Prints.photo(now.id)),Prints.fileName(now));book.chime([784,988],.08,.05)}catch{book.toast('The picture could not be saved. Please try again.')}},
 async share(){keep();const q=now
  try{const file=new File([await Prints.framed(q,await Prints.photo(q.id))],Prints.fileName(q),{type:'image/jpeg'});await navigator.share({files:[file],title:q.caption||'A Christmas photograph'})}
  catch(e){if(e.name!=='AbortError')book.toast('Sharing did not work here. Save a copy instead.')}},
 async out(){
  keep();const q=now;changed=false
  try{
   const undo=await Prints.take(q);prints=prints.filter(x=>x!==q);now=null;card.close();book.refresh(['album','contents'])
   offer('Photograph taken out.',async()=>{try{await undo();prints=[...prints,q].sort((a,b)=>a.at-b.at);book.refresh(['album','contents']);book.chime([659,880],.09,.05)}catch{book.toast('It could not be put back.')}})
  }catch{book.toast('That did not work. The photograph is still in the album.')}
 },
 fold(b){
  const f=card.querySelector('.fold'),up=f.classList.toggle('up'),[name,fact]=PLACES[f.dataset.place]
  f.querySelector('.flap').setAttribute('aria-expanded',up);f.querySelector('.under').innerHTML=up?`<b>${name}</b><p>${fact}</p><button data-do="fold">Fold it back</button>`:''
  f.querySelector('.flap').tabIndex=up?-1:0;(up?f.querySelector('.under button'):f.querySelector('.flap')).focus({preventScroll:true})
  if(up){book.chime([523,784],.12,.05,'sine');f.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'})}
 }
}
card.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)DO[b.dataset.do](b)})
function stamp(id){
 card.className='stampcard';card.innerHTML=`<article><div class="bigstamp">${Stamps.svg(id)}</div>
  <label>Where was this?<input data-guess="${id}" value="${esc(guesses[id]||'')}" maxlength="40" placeholder="Write your guess" autocomplete="off" enterkeyhint="done"></label>
  <div class="fold" data-place="${id}"><div class="under" aria-live="polite"></div><button class="flap" data-do="fold" aria-expanded="false"><b>Peek at the answer</b><span>Lift the paper when you are ready</span></button></div>
  <div class="deeds"><button class="go" data-do="close">Back to the passport</button></div></article>`
 card.showModal();card.scrollTop=0;card.querySelector('.go').focus({preventScroll:true});book.chime([392,523],.09,.05)
}
document.addEventListener('input',e=>{
 const id=e.target.dataset?.guess;if(!id)return
 guesses[id]=e.target.value;if(card.contains(e.target))changed=true
 try{localStorage.passportGuesses=JSON.stringify(guesses)}catch{}
})
let offerT
function offer(text,undo){
 document.querySelector('#undo')?.remove();clearTimeout(offerT)
 const o=document.createElement('div');o.id='undo';o.setAttribute('role','status');o.innerHTML=`<span>${text}</span><button>Put it back</button>`
 document.body.append(o);o.querySelector('button').onclick=()=>{o.remove();undo()};offerT=setTimeout(()=>o.remove(),9000)
}
return {
 pages,render,rows,
 // Which page a link such as ?page=album or ?page=newest means, counted from the first album page.
 find:name=>name==='album'?0:name==='passport'?spreads*2:name==='newest'?Math.max(0,Math.ceil(Prints.count()/PER)-1):-1,
 acts:{print:el=>{const q=prints.find(q=>q.id===+el.dataset.id);if(q)look(q)},stamp:el=>stamp(el.dataset.stamp)},
 bind(b){
  book=b;Prints.list().then(all=>{prints=all;ready=true;book.refresh(['album','contents'])}).catch(()=>{ready=true;book.refresh(['album'])})
 }
}
})()
