import {build} from './home-scene.js'
import {chapterPaint} from './home-tree.js'
import {worlds,ideas,keepsakes,carols,biscuits,greeting} from './home-words.js'

// Home for Christmas. Everything Dad has done in the three worlds ends up in this room.
// This file reads the progress, runs the panel and says what each thing does; home-scene.js draws it.
// Progress is only ever read here. The room keeps its own habits (fire, lamps, radio) in `homeRoom`.
const $=s=>document.querySelector(s),canvas=$('#globe'),modal=$('dialog'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const rosters=[instructors,workshop,people],tally=[9,15,15],total=39
const read=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}}
const saved=read('villageLevels',{}),met=Memory.visits(),letterFound=new Set(Array.isArray(saved.found)?saved.found:[]),choice=typeof saved.choice==='string'?saved.choice:''
const finds=['globeSecrets','railSecrets','skySecrets'].map((k,i)=>{const a=read(k,[]);return Array.isArray(a)?Math.min(tally[i],new Set(a).size):0}),secretCount=finds[0]+finds[1]+finds[2]
const complete=c=>met[c].size===6,openWorld=c=>met.slice(0,c).every(s=>s.size===6),allMet=met.every(s=>s.size===6),metCount=met.reduce((n,s)=>n+s.size,0)
const visited=i=>met[1+(i/6|0)].has(i%6),kept=keepsakes.filter((_,i)=>visited(i)).length
const habits={fire:false,dim:false,radio:-1,weather:'snow',candles:null,seen:[],...read('homeRoom',{})}
if(!carols[habits.radio])habits.radio=-1
if(!Array.isArray(habits.seen))habits.seen=[]
const save=()=>{try{localStorage.homeRoom=JSON.stringify(habits)}catch{}}
let sound=true;try{sound=localStorage.storySound!=='off'}catch{}
const sfx=(n,d)=>window.Carols?.sfx(n,d)
// The gift spread and the spread about this room, as numbered in book.js.
const GIFT=9,PAGE=11
// The Twelve Days on the mantelpiece, and Dad's photographs with the newest first.
const days=Memory.parcels().opened,framing=()=>document.body.classList.contains('framing')
let pictures=[]

// ---------- the panel ----------
const icon=d=>`<i class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></i>`
const ICONS={
 tree:'M12 2.5l5 7h-3l4.500 6H13v5h-2v-5H5.500L10 9.500H7z',shelf:'M4 4h16v16H4zM4 12h16M12 4v16',letters:'M3.500 6h17v12h-17zM3.500 6.500L12 13l8.500-6.500',
 parcel:'M4 9h16v11H4zM3 6h18v3H3zM12 6v14M12 6C8 6 7 2.500 9.500 2.500S12 6 12 6s0-3.500 2.500-3.500S16 6 12 6',globe:'M12 3a7.500 7.500 0 1 0 .01 0zM5.500 19h13l1 2.500h-15zM12 6.500l3 4.500H9z',
 train:'M4 6h7v9H4zM11 9h7l2 6h-9M16 9V5.500M7 18.500a1.500 1.500 0 1 0 .01 0M16 18.500a1.500 1.500 0 1 0 .01 0',sleigh:'M4 5c0 5 2 8 5 8h8c2 0 3-2 3-4M3 18.500h15c2.500 0 3.500-1.500 3-3M8 13v5.500M15 13v5.500',
 fire:'M12 21c-4 0-6.500-2.500-6.500-6C5.500 10 11 8.500 10.500 3c4 2.500 8 7 8 12 0 3.500-2.500 6-6.500 6zM12 21c-1.700 0-3-1.200-3-3 0-2 2-3 2.500-5 2 1.500 3.500 3 3.500 5s-1.300 3-3 3z',
 radio:'M3.500 8.500h17v11h-17zM7 8.500L17 4M8 14a2 2 0 1 0 .01 0M14 12.500h4M14 15.500h4',candle:'M9 10h6v10H9zM12 10V8M12 3c1.500 1.500 1.700 4 0 5-1.700-1-1.500-3.500 0-5zM6 20h12',
 cat:'M5 9V4l4 3h6l4-3v5c1 5-2 10-7 10S4 14 5 9zM9.500 11.500v1M14.500 11.500v1M11 15l1 1 1-1',window:'M4 3.500h16v17H4zM12 3.500v17M4 12h16',plate:'M12 4a8 8 0 1 0 .01 0M12 8.500a3.500 3.500 0 1 0 .01 0',
 twelve:'M3 12h7v8H3zM14 12h7v8h-7zM8.500 3h7v7h-7zM12 3v7M6.500 12v8M17.500 12v8',camera:'M3.500 8.200h3.700l1.500-2.500h6.600l1.500 2.500h3.700v10.600h-17zM12 9.700a3.500 3.500 0 1 0 .01 0',
 bulbs:'M3 5c5 6 13 6 18 0M7 9v2M12 10v2M17 9v2M7 11a1.700 2.300 0 1 0 .01 0M12 12a1.700 2.300 0 1 0 .01 0M17 11a1.700 2.300 0 1 0 .01 0'}
function panel(html,buttons){
 if(framing())return
 modal.innerHTML=html+'<div class="bar"></div>'
 buttons.forEach(([text,fn],i)=>{const b=document.createElement('button');b.textContent=text;b.onclick=fn;if(i===buttons.length-1)b.className='go';$('.bar').append(b)})
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('.go').focus({preventScroll:true})
}
const close=()=>modal.close()
modal.addEventListener('click',e=>{if(e.target===modal)close()})

let still2d=false,view='room',clockOffset=Memory.now()-Date.now(),world=null,quiet=false,hintTimer=0,faint=0
const lit=new Set(),today=()=>new Date(Date.now()+clockOffset)
const burning=()=>world?world.fire.state.on:habits.fire
const usual=()=>view==='tree'?(metCount?'Tap an ornament to light it and remember one good idea.':'Eighteen hooks, waiting for eighteen guides.')
 :view==='shelf'?(kept?'Tap a keepsake to pick it up.':'Twelve empty nooks. Every stop you visit leaves something here.')
 :view==='letters'?'A letter opens when every secret in its world is found.'
 :view==='twelve'?Memory.day(today())>=0&&!days.has(Memory.day(today()))?'Today’s parcel is the one that glows.':'Twelve small parcels, one a day from Christmas Day to 5 January. Open them in any order.'
 :view==='window'?'Tap the sky to change the weather.'
 :!burning()&&!still2d?'The fire is laid and ready. Somebody should light it.'
 :greeting(today())+(metCount<18?' The room fills up as you meet more guides.':' Everything here is something you did.')
function say(text,ms=9000){$('#hint').textContent=text;clearTimeout(hintTimer);hintTimer=setTimeout(()=>$('#hint').textContent=usual(),ms)}
const go=url=>{if(!framing())location.assign(Memory.link(url))},visit=c=>go('globe.html?chapter='+(c+1)),nextWorld=()=>[0,1,2].find(c=>!complete(c))??0

function info(){
 $('#score').textContent=metCount+' / 18'
 $('#story').textContent=!metCount?'An almost empty room, a bare tree and a cold fireplace. What you find in the book ends up here.':allMet?'You brought all of this home, Dad. Sit down and look around.':'Every guide you meet hangs an ornament on the tree. Every stop leaves something on the shelf.'
 $('#sound').textContent=sound?'♫ On':'♫ Off';$('#sound').setAttribute('aria-pressed',sound)
 $('#lamps').setAttribute('aria-pressed',!habits.dim);$('#lamps').title=habits.dim?'Turn the lamps up':'Dim the lamps'
 $('#next').textContent=!burning()&&!still2d?'Light the fire':metCount<18?'Meet the next guide →':!choice?'Unwrap your gift →':still2d?'Back to the book →':'Sit back a while'
 list()
}
$('#next').onclick=()=>!burning()&&world?act.fire():metCount<18?visit(nextWorld()):!choice?go('index.html?page='+GIFT):world?sitBack(true):go('index.html?page='+PAGE)
$('#map').onclick=()=>go('index.html?page='+(allMet?PAGE:2))
$('#home').onclick=()=>look('room')
$('#lamps').onclick=()=>act.lamps()
$('#sound').onclick=()=>{sound=!sound;try{localStorage.storySound=sound?'on':'off'}catch{}Carols.enable(sound);info();if(sound)setTimeout(()=>sfx('twinkle'),80)}
function list(){
 const box=$('#people'),before=box.contains(document.activeElement)&&document.activeElement.dataset.key,scroll=[box.scrollLeft,box.scrollTop],items=[]
 const add=(key,name,sub,fn,cls='',ic=icon(ICONS[key]))=>items.push({key,name,sub,fn,cls,ic})
 const sky={snow:'Snow',aurora:'Northern lights',clear:'Clear sky'}[habits.weather],wax=world?.wax.flames.some(f=>f.on)?'Lit':'Unlit'
 if(view==='room'){
  add('tree','Tree',metCount+' of 18 ornaments',()=>look('tree'),allMet?'done':'');add('shelf','Shelf',kept+' of 12 keepsakes',()=>look('shelf'),kept===12?'done':'')
  add('letters','Letters',letterFound.size+' of 3 opened',()=>look('letters'),letterFound.size===3?'done':'');add('parcel','Parcel',choice||(allMet?'Ready to unwrap':'With your name on'),()=>act.parcel(),choice?'done':'')
  add('twelve','Twelve Days',days.size?days.size+' of 12 opened':'Twelve small parcels',()=>look('twelve'));add('camera','Pictures',pictures.length?pictures.length===1?'One on the wall':Math.min(4,pictures.length)+' on the wall':'Take the first one',()=>pictures.length?act.picture(0):window.dadsCamera?.start())
  add('fire','Fire',burning()?'Put a log on':'Waiting for a match',()=>act.fire());add('radio','Radio',habits.radio<0?'Off':carols[habits.radio][1],()=>act.radio())
  add('candle','Candles',wax,()=>act.candles());add('window','Window',sky,()=>look('window'))
  add('cat','Cat',!world||world.puss.asleep?'Asleep':'Awake',()=>act.cat());add('plate','Biscuits','Go on, take one',()=>act.plate())
  add('globe','Snow globe','Chapter One',()=>act.globe());add('train','Toy train','Chapter Two',()=>act.train());add('sleigh','Sleigh','Chapter Three',()=>act.sleigh())
  add('bulbs','Rafters',secretCount+' of 39 secrets',()=>act.bulbs(),secretCount===total?'done':'')
 }else{
  add('back','← Back to the room','',()=>look('room'),'wide','')
  if(view==='tree')rosters.forEach((r,c)=>r.forEach((v,k)=>{const has=met[c].has(k),i=c*6+k;add('o'+i,has?v.product:'Empty hook',has?v.name:'Waiting for '+v.name,()=>act.ornament(i),(has?'':'quiet')+(lit.has(i)?' lit':''),`<i class="bead ${has?'':'none'}" style="--tone:${chapterPaint[c][k]}"></i>`)}))
  if(view==='shelf')keepsakes.forEach(([name],i)=>{const has=visited(i),v=rosters[1+(i/6|0)][i%6];add('k'+i,has?name:'Empty nook',has?'From '+v.name:'Stop '+(i%6+1)+', '+['','railway','flight'][1+(i/6|0)],()=>act.keepsake(i),has?'':'quiet','')})
  if(view==='letters')[0,1,2].forEach(i=>add('l'+i,letterFound.has(i)?'Letter '+(i+1):'Sealed letter',letterFound.has(i)?'Opened':finds[i]+' of '+tally[i]+' secrets',()=>act.letter(i),letterFound.has(i)?'done':'quiet',icon(ICONS.letters)))
  if(view==='twelve')TWELVE.forEach((d,i)=>{const has=days.has(i),now=Memory.day(today())===i;add('d'+i,has?d.title:'Parcel '+(i+1),now?'Today':'Day '+(i+1)+', '+(i<7?25+i+' December':i-6+' January'),()=>act.day(i),(has?'':'quiet')+(now?' today':''),'')})
  if(view==='window'){add('sleigh','Sleigh',openWorld(2)?'Call it over':'Not flying yet',()=>act.sleigh());add('window','Weather',sky,()=>act.sky());add('candle','Candles',wax,()=>act.candles())}
 }
 box.replaceChildren(...items.map(({key,name,sub,fn,cls,ic})=>{const b=document.createElement('button');b.dataset.key=key;b.className=cls;b.innerHTML=ic+`<div>${name}${sub?`<span>${sub}</span>`:''}</div>`;b.onclick=fn;return b}))
 ;[box.scrollLeft,box.scrollTop]=scroll
 if(before)(box.querySelector(`[data-key="${before}"]`)||box.firstChild)?.focus({preventScroll:true})
}
function look(name){
 if(framing())return
 const box=$('#people'),from=box.contains(document.activeElement),was=view;view=name;info();box.scrollTop=box.scrollLeft=0;clearTimeout(hintTimer);$('#hint').textContent=usual();world?.fly(name)
 // Coming back, the focus lands on the thing he was looking at.
 if(from)(name==='room'&&box.querySelector(`[data-key="${was}"]`)||box.firstChild).focus({preventScroll:true})
}
function sitBack(on){
 quiet=on;document.body.classList.toggle('still',on);$('#rise').hidden=!on;clearTimeout(faint);view='room'
 if(on){$('#rise').classList.remove('faint');faint=setTimeout(()=>$('#rise').classList.add('faint'),5000);canvas.focus({preventScroll:true})}else{info();$('#next').focus({preventScroll:true})}
 world?.layout();world?.fly(on?'card':'room')
}
$('#rise').onclick=()=>sitBack(false)

// ---------- what each thing does ----------
const One=['One','Two','Three'],flat=()=>say('That needs the 3D room, which is switched off in this browser.')
function door(c){
 const left=6-met[c].size,secrets=finds[c]+' of '+tally[c]+' secrets'
 if(!openWorld(c)){panel(`<p class="kicker">Chapter ${One[c]}</p><h2>${worlds[c]}</h2><p>${c===1?'The track is laid and the engine is polished, but the signal is still red.':'Not yet. But if you are very quiet, you can almost hear the bells.'} Meet everyone in ${worlds[c-1]} first.</p>`,[['Stay here',close],['Meet the next guide →',()=>visit(nextWorld())]]);return}
 panel(`<p class="kicker">Chapter ${One[c]}</p><h2>${worlds[c]}</h2><p>${['Six small cabins, with a light in the window for every guide you have met.','One coach for every guide you have met along the line.','There it goes, over the valley and round the world.'][c]}</p><p>${left?`${left} ${left>1?'guides are':'guide is'} still waiting there, and you have found ${secrets}.`:`You have met everyone there and found ${secrets}.`}</p>`,[['Stay here',close],[['Step into the snow','Board the train','Take the reins'][c]+' →',()=>visit(c)]])
}
const act={
 fire(){if(!world)return flat();if(!burning()){world.fire.light(world.t);habits.fire=true;say('There. Now it is Christmas in here.')}else{world.fire.add(world.t);say(['A birch log. The bark catches first.','Another one. Listen to it.','Warmer already.'][world.fire.state.logs%3])}save();info()},
 lamps(){habits.dim=!habits.dim;save();sfx('click');say(habits.dim?'Lamps down. Only the tree, the candles and the fire.':'Lamps up again.');info()},
 radio(){habits.radio=habits.radio>=carols.length-1?-1:habits.radio+1;save();tune();sfx('click');say(habits.radio<0?'Radio off. Just the fire.':(sound?'On the radio: ':'The radio is ready with ')+carols[habits.radio][1]+(sound?'.':'. Turn the sound on to hear it.'));world?.set.tune(habits.radio);info()},
 candles(){if(!world)return flat();const on=!world.wax.flames.some(f=>f.on);world.wax.all(on);habits.candles=on;save();sfx(on?'match':'puff');say(on?'Four for Advent, and two on the mantelpiece.':'Out. The smoke smells of Christmas too.');info()},
 cat(){if(!world)return flat();world.puss.tap(world.t);info()},
 plate(){if(!world)return flat();const n=world.dish.bite();if(n<0){sfx('twinkle');say('The plate is full again. Nobody saw who did it.')}else{sfx('crunchy');say(biscuits[n]);world.crumbs()}},
 mug(){say('Cocoa with marshmallows. Still warm.');sfx('sip')},
 book(){go('index.html?page='+(allMet?PAGE:2))},
 bulbs(){say(secretCount?secretCount+' of the 39 bulbs under the roof are lit, one for every secret you have found.'+(secretCount<total?'':' That is all of them!'):'39 dark bulbs under the roof. Every secret you find in the three worlds lights one.');sfx('twinkle')},
 clock(){const d=today();say('It is '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+'. '+greeting(d))},
 star(){say(allMet?'The star is lit. All eighteen ornaments are home.':'The star lights up when all eighteen ornaments are hanging.');if(allMet)sfx('found')},
 nisse(){world.imp.hide(world.t);sfx('giggle');say('Did you see that? A red hat, behind the log basket. Leave out some porridge.')},
 sky(){
  if(!world)return flat()
  const dark=world.day<.45,order=dark?['snow','aurora','clear']:['snow','clear'];habits.weather=order[(order.indexOf(habits.weather)+1)%order.length];save();world.out.weather(habits.weather);sfx('ring')
  say({snow:'Snow. The big, slow kind.',aurora:'Northern lights! Dim the lamps to see them better.',clear:dark?'A clear, cold night full of stars.':'Clear and cold. The northern lights come out after dark.'}[habits.weather]);info()
 },
 globe(){world?.ball.shake();sfx('spin');door(0)},
 train(){if(openWorld(1)){world?.line.hurry();sfx('toot')}door(1)},
 sleigh(){
  if(!openWorld(2)||!world)return door(2)
  world.out.call(world.t);sfx('bells');if(view!=='window')look('window');say('Listen. Bells!');clearTimeout(act.wait);act.wait=setTimeout(()=>{if(!modal.open)door(2)},reduce?900:6800)
 },
 parcel(){
  world?.gift.nudge(world.t);sfx('rustle')
  if(choice)panel(`<p class="kicker">Under the tree</p><h2>${choice.replace(/</g,'&lt;')}</h2><p>This is the present you chose. Nothing has been ordered or sent. Tell Benjamin which one it is. We’ll set it up together.</p><p>Merry Christmas!<br>Benjamin</p>`,[['Back',close],['Open the gift page →',()=>go('index.html?page='+(GIFT+1))]])
  else if(allMet)panel('<p class="kicker">Under the tree</p><h2>For Dad</h2><p>It has your name on it, and it is ready. Untie the ribbon in the book and choose what is inside.</p>',[['Not yet',close],['Unwrap it →',()=>go('index.html?page='+GIFT)]])
  else panel(`<p class="kicker">Under the tree</p><h2>For Dad</h2><p>It has your name on it. No shaking! It opens on the gift page of the book, once you have met all eighteen guides. ${18-metCount} to go.</p>`,[['Put it back',close],['Meet the next guide →',()=>visit(nextWorld())]])
 },
 ornament(i){
  const c=i/6|0,k=i%6,v=rosters[c][k],has=met[c].has(k)
  if(!has){const can=openWorld(c);world?.ring(i);panel(`<div class="keep"><div class="orb none"></div><div><small>${worlds[c]}</small><h2>An empty hook</h2></div></div><p>It is waiting for ${v.name}, who will tell you about ${c<2&&v.product!=='AI coding'?v.product[0].toLowerCase()+v.product.slice(1).replace('ai','AI'):v.product}. ${can?'':'That world opens a little later in the book.'}</p>`,[['Back to the tree',close],['Meet the next guide →',()=>visit(can?c:nextWorld())]]);return}
  lit.add(i);world?.ring(i,lit);sfx('ornament');info()
  panel(`<div class="keep" style="--tone:${chapterPaint[c][k]}"><div class="orb"></div><div><small>${v.name} · ${worlds[c]}</small><h2>${v.product}</h2></div></div><p class="idea">${ideas[c][k]}</p>`,[['Back to the tree',close],['Visit '+v.name+' again →',()=>visit(c)]])
 },
 keepsake(i){
  const c=1+(i/6|0),k=i%6,v=rosters[c][k],has=visited(i);world?.lift(i)
  if(!has){const can=openWorld(c);panel(`<p class="kicker">Shelf · nook ${i+1} of 12</p><h2>An empty nook</h2><p>There is a ring in the dust, just the right size for something small. It comes home with you from stop ${k+1} in ${worlds[c]}, where ${v.name} is waiting.</p>`,[['Back to the shelf',close],[can?'Go there →':'Meet the next guide →',()=>visit(can?c:nextWorld())]]);return}
  sfx('knock');panel(`<p class="kicker">${worlds[c]} · stop ${k+1}</p><h2>${keepsakes[i][0]}</h2><p>${keepsakes[i][1]}</p><p>You brought it home from the place where you met ${v.name}. Do you remember where it was?</p>`,[['Put it back',close],['Travel there again →',()=>visit(c)]])
 },
 letter(i){
  world?.tap(i)
  if(letterFound.has(i)){sfx('rustle');panel(`<p class="kicker">Christmas note #${i+1} · ${worlds[i]}</p><h2>For Dad</h2><p>This note gives you <strong>30 minutes of consulting time with me</strong>, worth <strong>2,000 NOK</strong>. Bring any question you like!</p><p>Merry Christmas!<br>Benjamin</p>`,[['Hang it up again',close]]);return}
  const ready=finds[i]>=tally[i],can=openWorld(i)
  panel(`<p class="kicker">${worlds[i]}</p><h2>A sealed letter</h2><p>${ready?'You have found every secret there. The letter is waiting for you in that world. Read it there, and it hangs open here.':`The seal breaks when every secret in ${worlds[i]} is found. You have ${finds[i]} of ${tally[i]}.`}</p>`,[['Leave it',close],can?[ready?'Fetch the letter →':'Look for secrets →',()=>visit(i)]:['Meet the next guide →',()=>visit(nextWorld())]])
 },
 day(i){sfx('rustle');go('twelve.html?from=home#day-'+(i+1))},
 picture,
 lean:name=>{if(!quiet&&view!==name)look(name)},window(){view==='window'||quiet?act.sky():look('window')},away(){if(view!=='room'&&!quiet)look('room')}
}

// ---------- Dad's own photographs ----------
let shown=''
async function picture(k){
 const q=pictures[k];if(!q)return
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
 URL.revokeObjectURL(shown);shown=URL.createObjectURL(new Blob([q.small],{type:'image/jpeg'}))
 panel(`<figure class="snap"><img src="${shown}" alt="Your photograph from ${Prints.WORLDS[q.world]}"><figcaption>${q.caption?`<b>${esc(q.caption)}</b>`:''}${Prints.WORLDS[q.world]} · ${Prints.when(q.at)}</figcaption></figure>`,[['Close',close],...(pictures.length>1?[['Next picture',()=>picture((k+1)%Math.min(4,pictures.length))]]:[]),['Open the album →',()=>go('index.html?page=album')]])
 try{const full=await Prints.photo(q.id);if(pictures[k]===q&&modal.querySelector('.snap img')?.src===shown){const u=URL.createObjectURL(full);URL.revokeObjectURL(shown);modal.querySelector('.snap img').src=shown=u}}catch{}
}
// The wall waits until the room is up. Without a database it simply stays bare.
const hangAll=()=>Prints.list().then(all=>{pictures=all.reverse();world?.wall.hang(pictures);if(view==='room')list()}).catch(()=>{})
addEventListener('newprint',hangAll);setTimeout(hangAll,600)
// What a photograph is of, as a first caption. Dad can write his own in the album.
const caption=()=>({tree:'The tree',shelf:'Things brought home',letters:'On the mantelpiece',twelve:'Twelve small parcels',window:{snow:'Snow outside',aurora:'Northern lights',clear:'A clear sky'}[habits.weather]})[view]||(burning()?'By the fire':'The living room')

// ---------- sounds that belong to this room ----------
const tune=()=>Carols.radio(habits.radio<0?null:carols[habits.radio][0])
Carols.define({
 match:(t,k)=>{k.hiss(t,{f:3200,to:5200,q:.8,vol:.16,dur:.28,attack:.03});k.hiss(t+.3,{f:900,to:420,q:.5,vol:.13,dur:.9,attack:.2})},
 crackle:(t,k)=>{for(let i=0;i<1+Math.random()*3;i++)k.hiss(t+Math.random()*.25,{f:1600+Math.random()*2600,q:3,vol:.035+Math.random()*.05,dur:.025})},
 lift:(t,k)=>k.strike(230,t,.05,'WOOD'),log:(t,k)=>{k.strike(150,t,.16,'WOOD');k.strike(210,t+.09,.09,'WOOD');for(let i=0;i<9;i++)k.hiss(t+.05+Math.random()*.6,{f:1500+Math.random()*3000,q:3,vol:.09,dur:.03})},
 click:(t,k)=>k.strike(1300,t,.05,'WOOD'),puff:(t,k)=>k.hiss(t,{f:1200,to:400,q:.7,vol:.12,dur:.35,attack:.08}),
 mew:(t,k)=>{k.glide(t,520,820,.16,.05,'triangle');k.glide(t+.17,820,470,.32,.045,'triangle')},purr:(t,k)=>{for(let i=0;i<26;i++)k.hiss(t+i*.055,{f:170+i%8*6,q:1.6,vol:.17*Math.sin(Math.PI*(i+1)/27),dur:.045,type:'lowpass'})},
 crunchy:(t,k)=>{for(let i=0;i<6;i++)k.hiss(t+i*.085+Math.random()*.02,{f:2400-i*170,q:1.2,vol:.13,dur:.045})},sip:(t,k)=>k.hiss(t,{f:1500,to:2600,q:2.5,vol:.06,dur:.4,attack:.15}),
 giggle:(t,k)=>[880,1047,932,1109,988].forEach((f,i)=>k.glide(t+i*.1,f,f*1.14,.06,.04,'triangle')),
 ornament:(t,k)=>[0,7,12,16].forEach((n,i)=>k.strike(k.hz(76+n),t+i*.06,.045,'GLASS')),hang:(t,k)=>k.strike(k.hz(76+[0,2,4,7,9,12][Math.random()*6|0]),t,.05,'GLASS')
})
Carols.ready(null,sound);tune()
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open)quiet?sitBack(false):act.away()})

try{world=build({canvas,reduce,rosters,met,letterFound,choice,secretCount,total,complete,openWorld,visited,metCount,habits,save,sfx,say,act,modal,today,sound:()=>sound,quiet:()=>quiet,view:()=>view,changed:info})}
catch(error){still2d=true;console.error(error);document.body.classList.add('flat');$('#nogl').hidden=false;$('#veil').classList.add('gone')}
look(new URLSearchParams(location.search).get('look')==='twelve'?'twelve':'room')
window.homeRoom={caption,get pictures(){return pictures},get debug(){return world?.debug},get view(){return view},act,look,sitBack,habits,met,time(h,date){const d=new Date(date||Date.now()),n=Math.floor(h);d.setHours(n,Math.round((h-n)*60));clockOffset=d-Date.now();world?.timeOfDay();look(view)}}
