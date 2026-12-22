import * as T from './vendor/three.module.min.js'
// Fifteen secrets are hidden along the railway and the flight: three on the map and two at every
// stop, the landmark (moments.js) and one that hides. The snow globe has nine of its own. This file
// counts them, gives clues, plays them one at a time and delivers the letter at the end.
//
// A secret is an object:
//  id      key in the `found` table of its module: {id:[said when found, clue]}
//  spots   [[x,y,z,radius],…] in scene coordinates, or a function returning it
//  taps    how many taps it takes (default 1); tease(n) returns a remark for the early ones
//  sound   effect played as it begins, dur its length, still the moment shown in calm mode
//  begin() step(age,dt) end() draw the scene; end puts everything back
//  idle(t,dt) runs whenever the secret is resting
//  look    {at:Vector3 or a function, close:1.5} lets the camera at a stop lean in
//  first   on the maps: win over a station or guide in the same place
export function quest(key,clues){
 // clues: [{at:-1 for the map or a stop index, id, said, clue}]
 const total=clues.length,had=new Set(),byId=new Map(clues.map(c=>[c.id,c]))
 try{for(const id of JSON.parse(localStorage[key]))if(byId.has(id))had.add(id)}catch{}
 if(had.size===total)window.allFound=true
 const chip=document.createElement('button');chip.id='secrets';chip.title='Little surprises hidden in this world. Tap for a clue.'
 $('#sound').before(chip)
 let turn=0,said='',before='',quiet=0,due=false,here=-1
 function count(){
  chip.innerHTML='✦ '+had.size+' / '+total+'<span> secrets</span>';chip.classList.toggle('all',had.size===total)
  chip.setAttribute('aria-label',had.size+' of '+total+' secrets found. '+(had.size<total?'Give me a clue.':'You found them all.'))
 }
 function say(text){const h=$('#hint');if(h.textContent!==said)before=h.textContent;h.textContent=said=text;clearTimeout(quiet);quiet=setTimeout(()=>{if(h.textContent===said)h.textContent=before},8000)}
 chip.onclick=()=>{
  const left=clues.filter(c=>!had.has(c.id))
  if(!left.length){if(found.has(level-1))say('Every secret found, and the letter opened. Well done, Dad!');else letter();return}
  // A clue for this very place comes first. From the map, point to the stop as well.
  const near=left.filter(c=>c.at===here),c=near.length?near[turn++%near.length]:left[turn++%left.length]
  say(c.at===here?c.clue:c.at<0?(here<0?'':'Nothing more to find here. ')+'Out on the map: '+c.clue:(here<0?'':'Nothing more to find here. ')+'At '+roster()[c.at].product+': '+c.clue)
 }
 count()
 return {
  had,total,say,
  at(i){here=i},
  find(id){
   if(had.has(id)){say(byId.get(id).said);return false}
   had.add(id);try{localStorage[key]=JSON.stringify([...had])}catch{}
   count();say('✦ '+byId.get(id).said);window.Carols?.sfx('found',.25)
   chip.classList.remove('new');void chip.offsetWidth;chip.classList.add('new')
   if(had.size===total){window.allFound=true;due=true}
   return true
  },
  get due(){return due},done(){due=false}
 }
}

// The letter floats in over whichever scene found the last secret.
export function letter(){
 if(found.has(level-1)||document.querySelector('#letter'))return
 const b=document.createElement('button');b.id='letter'
 b.innerHTML=`<svg viewBox="0 0 240 160" aria-hidden="true"><rect x="3" y="3" width="234" height="154" rx="8" fill="#fff3d6" stroke="#b58759" stroke-width="4"/><path d="M5 154L92 78M235 154L148 78" stroke="#d9b98a" stroke-width="4" fill="none"/><path d="M5 6L120 100 235 6z" fill="#ffe9bd" stroke="#b58759" stroke-width="4" stroke-linejoin="round"/><circle cx="120" cy="92" r="21" fill="#c31c31"/><path d="M120 104c-20-13-10-24 0-15 10-9 20 2 0 15z" fill="#ffd9a0"/></svg><b>A letter for Dad</b><span>You found all ${tallyWord} secrets. Tap to open it.</span>`
 b.onclick=()=>{b.remove();readNote(level-1)}
 document.body.append(b);window.Carols?.sfx('lid');$('#hint').textContent='You found all '+tallyWord+' secrets! A letter has arrived for you.'
 window.snowGlobe?.sync()
}

// Plays the secrets of one scene. `sparks` is that scene's firework pool.
export function runner(acts,q,{reduce,sparks,sky,wall}={}){
 const knocks=new Map(),p=new T.Vector3(),look={k:0,at:new T.Vector3(),close:1}
 let now=0,on=null,t0=0,quiet=0
 const spots=a=>typeof a.spots==='function'?a.spots():a.spots
 function stop(){const a=on;on=null;a.end?.();quiet=now}
 function start(a){
  on=a;t0=now;a.begin?.(now);window.Carols?.sfx(a.sound)
  if(reduce)a.step(a.still??a.dur*.5,0)
 }
 function party(){
  q.done()
  if(!reduce&&sparks&&sky)['star','heart','ball','ring','willow','star','heart','ball'].forEach((shape,i)=>{const rise=.5+i*.32;sparks.launch(sky(i,p),{shape,scale:sky.scale||3,rise,ground:sky.ground??0,n:200});window.Carols?.sfx('boom',rise)})
  window.Carols?.sfx('fanfare');setTimeout(letter,reduce?0:1500)
 }
 return {
  acts,look,get on(){return on},
  // The closest hit, measured against each target's own size.
  pick(ray){
   let best=1,got=null;const limit=wall?.(ray.ray)??1e9
   for(const a of acts)for(const [x,y,z,r] of spots(a)){
    p.set(x,y,z);if(p.distanceTo(ray.ray.origin)>limit)continue
    const d=ray.ray.distanceToPoint(p)/r;if(d<best){best=d;got=a}
   }
   return got
  },
  tap(a){
   if(on)return true
   const n=(knocks.get(a)||0)+1
   if(n<(a.taps||1)){knocks.set(a,n);const text=a.tease?.(n);if(text)q.say(text);return true}
   knocks.set(a,0);start(a);q.find(a.id);return true
  },
  leave(){if(on)stop();look.k=0},
  // Something else is on show: hold the letter back until it is over.
  rest(sec){quiet=now+sec},
  update(t,dt){
   now=t
   if(on){const age=t-t0;if(age>=(reduce?4.5:on.dur))stop();else if(!reduce)on.step(age,dt)}
   for(const a of acts)if(a!==on)a.idle?.(reduce?0:t,reduce?0:dt)
   if(q.due&&!on&&now-quiet>.6&&!modal.open)party()
   const want=on?.look&&!reduce&&t-t0<on.dur-.8?1:0
   if(want){const at=on.look.at;p.copy(typeof at==='function'?at():at);look.k<.03?look.at.copy(p):look.at.lerp(p,1-Math.exp(-dt*4));look.close=on.look.close||1.4}
   look.k+=(want-look.k)*(1-Math.exp(-dt*(want?3:2.2)))
  }
 }
}

// For checks and screenshots: hold the clock, then step the page forward by hand.
export function handClock(renderer,look,draw){
 let at=null
 const hold={
  get held(){return at!==null},
  hold(ms=performance.now()){at=ms},
  advance(sec,step=1/20){
   if(at===null)at=performance.now()
   const render=renderer.render,glow=look.glow,n=Math.max(1,Math.round(sec/step))
   for(let k=0;k<n;k++){
    at+=step*1000
    if(k<n-1){renderer.render=()=>{};look.glow=()=>{}}else{renderer.render=render;look.glow=glow}
    draw(at)
   }
  }
 }
 return hold
}
