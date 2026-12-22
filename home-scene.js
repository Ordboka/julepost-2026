import {T,vec,clamp,mix,smooth,ease,halos,motes} from './home-kit.js'
import {film} from './film.js'
import {handClock} from './quest.js'
import {room,WIN,BACK,CUP} from './home-room.js'
import {outside,daylight} from './home-window.js'
import {fire as hearthFire} from './home-fire.js'
import {tree,railway,TREE} from './home-tree.js'
import {shelf} from './home-shelf.js'
import {cat} from './home-cat.js'
import {littleGlobe,letters,candles,paperStar,radio,plate,mug,clock,secretBulbs,parcels,storybook,nisse} from './home-things.js'
import {twelve,gallery} from './home-living.js'
import {keepsakes,advent} from './home-words.js'

// The living room in 3D: puts everything in its place, lights it, moves the camera and finds what was tapped.
const $=s=>document.querySelector(s)
export function build({canvas,reduce,rosters,met,letterFound,choice,secretCount,total,complete,openWorld,visited,metCount,habits,save,sfx,say,act,modal,today,sound,quiet,view,changed}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const small=matchMedia('(pointer:coarse)').matches||Math.min(screen.width,screen.height)<700
 const film1=film(renderer,{strength:.62,maxRatio:small?1.6:2,onChange:()=>layout()})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,60);scene.background=new T.Color('#0b0608')
 // A few soft panels to reflect in glass, brass and lacquer.
 {const e=new T.Scene(),pm=new T.PMREMGenerator(renderer),quad=(c,k,w,h,x,y,z,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;e.add(m)}
  e.add(new T.Mesh(new T.BoxGeometry(20,12,20),new T.MeshBasicMaterial({color:'#3a2014',side:T.BackSide})));quad('#ffb766',6,4,3,-6,2,8,0);quad('#4f86d8',2.4,3,5,-9.5,2,-2,Math.PI/2);quad('#ff7a2c',5,3,2,0,-3,-9,0);quad('#ffd9a0',3,2,2,9.5,3,3,Math.PI/2)
  scene.environment=pm.fromScene(e,.04).texture;scene.environmentIntensity=.3;pm.dispose()}
 const lights=halos(scene),bits=motes(scene),place=room(scene),out=outside(scene,reduce)
 const fire=hearthFire(scene,place,{reduce,motes:bits,sfx});if(habits.fire)fire.light(0,true)
 const spruce=tree(scene,lights,{met}),line=railway(scene,{coaches:met[1],open:openWorld(1),reduce,motes:bits,lights})
 const keeps=shelf(scene,place.nooks,visited),post=letters(scene,letterFound)
 const n=advent(today()),wax=candles(scene,lights,i=>habits.candles??(i<4?i<n:metCount>0)),star=paperStar(scene,lights),set=radio(scene,place.chest)
 const tb=place.table,ball=littleGlobe(scene,vec(tb.x-.17,tb.y+.004,tb.z-.04),met[0],{reduce,lights}),dish=plate(scene,vec(tb.x+.23,tb.y+.004,tb.z+.13)),cup=mug(scene,vec(tb.x+.27,tb.y+.004,tb.z-.2))
 const face=clock(scene),bulbs=secretBulbs(scene,lights,secretCount,total),gift=parcels(scene,{choice,complete}),tome=storybook(scene,vec(-.28,.024,-.18)),imp=nisse(scene,vec(-1.6,0,-1.98))
 const puss=cat(scene,[{p:vec(.1,.026,-.86),turn:-.35},{p:vec(-.02,.16,-1.66),turn:-.5},{p:vec(-2.06,.6,-2.12),turn:-.6,via:.9},{p:vec(.42,.026,-.55),turn:-2.2}],{reduce,sfx,say,changed})
 set.tune=k=>set.set(k>=0,Math.max(0,k));set.tune(habits.radio);out.weather(habits.weather)
 const parcels12=twelve(scene,lights,{opened:Memory.parcels().opened,today:Memory.day(today())}),wall=gallery(scene)
 // Lamplight, firelight, the tree and a little blue from the snow.
 const L=(c,x,y,z,d,decay=1.6)=>{const l=new T.PointLight(c,0,d,decay);l.position.set(x,y,z);scene.add(l);return l}
 const air=new T.HemisphereLight('#ffe0bd','#4a2620',.5),lamp=L('#ffb066',place.lamp.x+.12,place.lamp.y+.05,place.lamp.z+.3,7),hearth=L('#ff8434',0,.75,-1.05,8,1),spruceLight=L('#ffc06a',TREE.x-.5,1.5,TREE.z+1.15,4.5),cup0=L('#ffd394',0,2.75,-1.35,2.6),blue=L('#5f92ff',WIN.x,1.5,BACK+.55,3.6)
 scene.add(air)
 const key=new T.SpotLight('#ffd9ac',0,14,.62,.8,1.1);key.position.set(-1.7,3.3,3.1);key.target.position.set(.25,.9,-1.9)
 const flare=new T.SpotLight('#ff7a2e',0,9,1.18,.9,.6);flare.position.set(0,.42,-2.12);flare.target.position.set(.1,.42,1)
 for(const l of [key,flare]){l.castShadow=true;l.shadow.mapSize.setScalar(small?1024:2048);l.shadow.camera.near=.2;l.shadow.camera.far=12;l.shadow.bias=-.0006;l.shadow.normalBias=.02;l.shadow.radius=5;l.shadow.autoUpdate=false;l.shadow.needsUpdate=true;scene.add(l,l.target)}
 flare.shadow.mapSize.setScalar(1024);flare.shadow.radius=8
 lights.build()
 let lampLevel=habits.dim?0:1,started=false,t=0,last=0,frame=0,day=0,dusk=0,minute=0
 function timeOfDay(){const d=today(),v=daylight(d);day=smooth(v,.35,1);dusk=smooth(v,0,.3)*(1-smooth(v,.42,.95));out.set(t,{day,dusk});face.set(d);blue.color.set('#5f92ff').lerp(new T.Color('#dbe9ff'),day)}

 // ---------- the camera: an armchair, and a few places to lean towards ----------
 const spots={
  room:()=>free.a<.95?{at:vec(.05,1.72,-1.3),w:4.2,h:4.3,yaw:0,pitch:.085}:{at:vec(.02,1.7,-1.6),w:5.85,h:4.5,yaw:0,pitch:.085},
  card:()=>free.a<.95?{at:vec(.05,1.72,-1.3),w:4.05,h:4.2,yaw:0,pitch:.07}:{at:vec(0,1.7,-1.7),w:5.7,h:4.85,yaw:0,pitch:.07},
  tree:()=>({at:vec(TREE.x-.03,1.42,TREE.z+.5),w:2.02,h:2.6,yaw:-.3,pitch:.05}),shelf:()=>({at:vec(0,2.46,CUP.z),w:1.98,h:1.92,yaw:0,pitch:-.02}),
  twelve:()=>({at:vec(0,1.68,-1.8),w:2.1,h:1.05,yaw:0,pitch:.05}),letters:()=>({at:vec(0,1.15,-1.8),w:1.7,h:1.35,yaw:0,pitch:.04}),window:()=>({at:vec(WIN.x+.03,1.66,BACK),w:1.62,h:1.75,yaw:.1,pitch:-.01})
 }
 const free={x:0,y:0,w:1,h:1,a:1},cam={at:vec(),d:7,yaw:0,pitch:.1},from={at:vec(),d:0,yaw:0,pitch:0},to={at:vec(),d:0,yaw:0,pitch:0},aimAt=vec()
 let trip=null,offYaw=0,offPitch=0,offX=0,zoom=1,goalYaw=0,goalPitch=0,goalX=0,goalZoom=1,where='room'
 function fitted(name){const s=spots[name](),k=Math.tan(camera.fov*Math.PI/360),d=Math.max(s.h/2/k*innerHeight/free.h,s.w/2/k/camera.aspect*innerWidth/free.w);return {at:s.at,d,yaw:s.yaw,pitch:s.pitch}}
 function layout(){
  const W=innerWidth,H=innerHeight,sec=$('section').getBoundingClientRect(),tray=$('.tray').getBoundingClientRect()
  let l=0,r=W,top=0,b=H;if(!quiet()){if(W>820)l=Math.max(sec.right,tray.right);else{top=sec.bottom;b=tray.top}}
  if(b-top<H*.3){const m=(top+b)/2;top=m-H*.2;b=m+H*.2}
  Object.assign(free,{x:l,y:top,w:r-l,h:b-top,a:(r-l)/(b-top)})
  renderer.setPixelRatio(film1.ratio());renderer.setSize(W,H,false);camera.aspect=W/H;camera.setViewOffset(W,H,W/2-(l+r)/2,H/2-(top+b)/2,W,H)
  document.documentElement.style.setProperty('--cx',((l+r)/2/W*100).toFixed(1)+'%');out.size(renderer.domElement.height)
  const f=fitted(where);if(trip)to.d=f.d;else{cam.at.copy(f.at);Object.assign(cam,{d:f.d,yaw:f.yaw,pitch:f.pitch})}
 }
 function fly(name){
  where=name;const f=fitted(name);from.at.copy(cam.at);Object.assign(from,{d:cam.d,yaw:cam.yaw,pitch:cam.pitch});to.at.copy(f.at);Object.assign(to,{d:f.d,yaw:f.yaw,pitch:f.pitch})
  goalYaw=goalPitch=goalX=0;goalZoom=1;trip={t,dur:reduce||!started?0:name==='card'?5:1.5}
 }
 function aim(dt){
  if(trip){const f=trip.dur?clamp((t-trip.t)/trip.dur):1,k=ease(f);cam.at.lerpVectors(from.at,to.at,k);cam.d=mix(from.d,to.d,k);cam.yaw=mix(from.yaw,to.yaw,k);cam.pitch=mix(from.pitch,to.pitch,k);if(f>=1)trip=null}
  const k=reduce?1:1-Math.exp(-dt*9);offYaw=mix(offYaw,goalYaw,k);offPitch=mix(offPitch,goalPitch,k);offX=mix(offX,goalX,k);zoom=mix(zoom,goalZoom,k)
  // Breathing: the picture is never entirely still.
  const sway=reduce?0:.012,y=cam.yaw+offYaw+sway*Math.sin(t*.23),p=cam.pitch+offPitch+sway*.4*Math.sin(t*.31+1),d=cam.d/zoom
  aimAt.copy(cam.at);aimAt.x+=offX;camera.position.set(aimAt.x+d*Math.sin(y)*Math.cos(p),aimAt.y+d*Math.sin(p),aimAt.z+d*Math.cos(y)*Math.cos(p))
  camera.position.x=clamp(camera.position.x,-2.7,2.7);camera.position.y=clamp(camera.position.y,.35,3.1);camera.lookAt(aimAt)
 }

 // ---------- what can be tapped ----------
 // r is a radius in metres. Small things are tried first, then the large ones behind them.
 const tmp=vec(),tmp2=vec(),q=vec(),one=v=>()=>[v],things=[
  ...spruce.ornaments.map(o=>({id:'o'+o.i,name:o.has?rosters[o.c][o.k].product:'An empty hook',at:one(o.w),r:.1,small:1,near:'tree',do:()=>act.ornament(o.i)})),
  ...keeps.map(k=>({id:'k'+k.i,name:k.has?keepsakes[k.i][0]:'An empty nook',at:one(k.w),r:.19,small:1,near:'shelf',do:()=>act.keepsake(k.i)})),
  ...post.map(l=>({id:'l'+l.i,name:l.open?'A letter for Dad':'A sealed letter',at:one(l.w),r:.13,small:1,near:'letters',do:()=>act.letter(l.i)})),
  ...parcels12.days.map(d=>({id:'d'+d.i,name:d.open?'Day '+(d.i+1)+': '+TWELVE[d.i].title:d.now?'Today’s parcel':'Parcel for day '+(d.i+1),at:one(d.w),r:.09,small:1,near:'twelve',do:()=>act.day(d.i)})),
  ...[0,1,2,3].map(k=>({id:'p'+k,name:'Your photograph',at:()=>wall.frames[k]?[wall.frames[k].w]:[],r:.17,small:1,do:()=>act.picture(k)})),
  {id:'nisse',name:'?',at:()=>imp.out>.4?[imp.w]:[],r:.11,small:1,do:()=>act.nisse()},{id:'sleigh',name:'The Christmas Flight',at:()=>out.flying?[out.at(tmp)]:[],r:.55,small:1,do:()=>act.sleigh()},
  {id:'cat',name:'The cat',at:()=>[puss.w],r:.2,small:1,do:()=>act.cat()},{id:'globe',name:'The Snow Globe',at:one(ball.w),r:.23,small:1,do:()=>act.globe()},{id:'plate',name:'Biscuits',at:one(dish.w),r:.15,small:1,do:()=>act.plate()},{id:'mug',name:'Cocoa',at:one(cup),r:.07,small:1,do:()=>act.mug()},
  {id:'radio',name:'The radio',at:one(set.w),r:.19,small:1,do:()=>act.radio()},{id:'candles',name:'Candles',at:()=>[wax.w,...wax.w2],r:.15,small:1,do:()=>act.candles()},{id:'parcel',name:choice||'For Dad',at:one(gift.w),r:.25,small:1,do:()=>act.parcel()},
  {id:'book',name:'Back to the book',at:one(tome),r:.18,small:1,do:()=>act.book()},{id:'logs',name:'Put a log on',at:one(place.basket.clone().setY(.2)),r:.22,small:1,do:()=>act.fire()},{id:'clock',name:'The clock',at:one(vec(0,3.72,-2.1)),r:.2,small:1,do:()=>act.clock()},{id:'star',name:'The star',at:one(spruce.star),r:.16,small:1,do:()=>act.star()},
  {id:'train',name:'The Toy Railway',at:()=>[line.at(tmp2)],r:.24,small:1,do:()=>act.train()},{id:'lamp',name:'The lamp',at:one(place.lamp),r:.24,small:1,do:()=>act.lamps()},{id:'bulbs',name:'Lights for secrets',at:()=>bulbs.w,r:.14,small:1,do:()=>act.bulbs()},
  {id:'fire',name:'The fire',at:one(vec(0,.48,-2)),r:.46,do:()=>act.fire()},{id:'window',name:'The window',at:()=>[vec(WIN.x,1.9,BACK),vec(WIN.x,1.4,BACK)],r:.5,do:()=>act.window()},
  {id:'tree',name:'The tree',at:()=>[vec(TREE.x,.85,TREE.z+.4),vec(TREE.x,1.5,TREE.z+.3),vec(TREE.x,2.1,TREE.z+.2)],r:.72,do:()=>act.lean('tree')},{id:'shelf',name:'The shelf',at:one(vec(0,2.45,CUP.z)),r:.85,do:()=>act.lean('shelf')}
 ]
 const screenOf=(v,r)=>{q.copy(v).project(camera);return {x:(q.x+1)/2*innerWidth,y:(1-q.y)/2*innerHeight,front:q.z<1,r:r/camera.position.distanceTo(v)/Math.tan(camera.fov*Math.PI/360)*innerHeight/2}}
 function pickAt(x,y,touch){
  let near=null
  for(const small of [true,false]){
   let best=1,got=null
   for(const e of things){if(!!e.small!==small)continue
    for(const v of e.at()){const s=screenOf(v,e.r);if(!s.front)continue
     // On a small screen an ornament is a tiny target. Lean in first, then choose.
     const d=Math.hypot(s.x-x,s.y-y)/Math.max(s.r,touch?20:11);if(d>=best)continue
     if(touch&&e.near&&view()!==e.near&&!quiet()&&s.r<19)near=e.near;else{best=d;got=e}}}
   if(got)return got
   if(near)return {do:()=>act.lean(near)}
  }
  return null
 }
 const pointers=new Map(),tag=$('#tag');let drag=null,pinch=0
 canvas.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,e);try{canvas.setPointerCapture(e.pointerId)}catch{}if(pointers.size===1)drag={x:e.clientX,y:e.clientY,yaw:goalYaw,pitch:goalPitch,px:goalX,moved:false};else if(drag)drag.moved=true;pinch=0;tag.classList.remove('on')})
 canvas.addEventListener('pointermove',e=>{
  if(pointers.has(e.pointerId))pointers.set(e.pointerId,e)
  if(pointers.size===2){const [a,b]=[...pointers.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch)goalZoom=clamp(goalZoom*d/pinch,.9,2.6);pinch=d;return}
  if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<7)return;drag.moved=true;canvas.classList.add('dragging')
   goalX=clamp(drag.px-dx*cam.d/zoom/innerHeight*.55,-1.7,1.6);goalYaw=clamp(drag.yaw-dx/innerWidth*.35,-.3,.3);goalPitch=clamp(drag.pitch+dy/innerHeight*.5,-.1,.17);return}
  if(e.pointerType==='touch')return
  const got=pickAt(e.clientX,e.clientY);canvas.classList.toggle('pointing',!!got);tag.classList.toggle('on',!!got);if(got){tag.textContent=got.name;tag.style.transform=`translate(${Math.min(innerWidth-tag.offsetWidth-8,e.clientX+16)}px,${Math.max(4,e.clientY-34)}px)`}
 })
 const lift=e=>{pointers.delete(e.pointerId);canvas.classList.remove('dragging');if(!drag||pointers.size)return;const d=drag;drag=null;if(d.moved||e.type!=='pointerup')return;const got=pickAt(e.clientX,e.clientY,e.pointerType==='touch'||innerWidth<=820);got?got.do():act.away()}
 canvas.addEventListener('pointerup',lift);canvas.addEventListener('pointercancel',lift);canvas.addEventListener('pointerleave',()=>tag.classList.remove('on'))
 canvas.addEventListener('wheel',e=>{e.preventDefault();goalZoom=clamp(goalZoom*Math.exp(-e.deltaY*.0012),.9,2.6)},{passive:false})
 canvas.addEventListener('keydown',e=>{
  const s={ArrowLeft:[-.35,0],ArrowRight:[.35,0],ArrowUp:[0,-.04],ArrowDown:[0,.04]}[e.key]
  if(s){e.preventDefault();goalX=clamp(goalX+s[0],-1.7,1.6);goalPitch=clamp(goalPitch+s[1],-.1,.17)}else if(e.key==='+'||e.key==='-')goalZoom=clamp(goalZoom*(e.key==='+'?1.15:1/1.15),.9,2.6)
 })

 // ---------- things that are new since last time arrive one by one ----------
 const had=new Set(habits.seen),fresh=[...spruce.ornaments.filter(o=>o.has).map(o=>['o'+o.i,o]),...keeps.filter(k=>k.has).map(k=>['k'+k.i,k])].filter(([id])=>!had.has(id)),ripe=fresh.filter(([id])=>id[0]==='o').length
 fresh.forEach(([id,o],n)=>{had.add(id);if(!reduce){o.born=1.9+n*Math.min(.3,4.5/fresh.length);o.chime=true;(o.g||o.root).scale.setScalar(.001)}})
 if(fresh.length){habits.seen=[...had];save();const part=(n,w)=>n?n+' '+w+(n>1?'s':''):'';setTimeout(()=>say('New in the room: '+[part(ripe,'ornament'),part(fresh.length-ripe,'keepsake')].filter(Boolean).join(' and ')+'.'),1200)}

 let nextSleigh=openWorld(2)?9:1e9,shown=metCount-ripe
 const tr=.25+.75*metCount/18
 function draw(ms){
  const dt=clamp((ms-last)/1000,0,.1);last=ms;if(document.hidden)return
  film1.pace(ms,modal.open);t+=dt;frame++;const calm=reduce,s=calm?4:t
  if((minute-=dt)<0){minute=20;timeOfDay()}
  lampLevel=calm?(habits.dim?0:1):mix(lampLevel,habits.dim?0:1,1-Math.exp(-dt*2.6))
  fire.update(s,dt);const f=fire.state.light;if(calm)shown=metCount;else if(fresh.length&&t>1.9)shown=Math.min(metCount,shown+dt*Math.max(3,fresh.length/4.5))
  spruce.update(s,dt,{calm,fill:shown});line.update(s,dt);puss.update(t,dt,line.open?line.at(tmp2):null)
  for(const [,o] of fresh)if(o.chime&&t>o.born){o.chime=false;sfx('hang')}
  for(const e of keeps)e.update(t,calm);for(const e of post)e.update(t,calm);gift.update(t,calm);wax.update(s,dt,calm);star.update(s,calm);parcels12.update(t,calm);wall.update(t,calm);set.update(s,dt,calm);dish.update(dt,calm);ball.update(t,dt);imp.update(t,calm)
  if(!calm&&t>nextSleigh){nextSleigh=t+34;out.call(t);if(view()==='window')sfx('bells')}
  out.update(t,dt);lights.time.value=s;bits.step(calm?0:dt,renderer.domElement.height)
  if(set.on&&sound()&&!calm&&frame%46===0)bits.throw(set.w.x+.05,set.w.y+.16,set.w.z,{vy:.16,vx:.05*Math.sin(t*3),life:2.2,s:.028,tint:['#ffd98a','#ff9f8a','#a8e0ff'][frame%3],sway:.12})
  // Every light leans on what is burning.
  air.intensity=mix(.16,.42,lampLevel)+f*.1+day*.12;air.color.set('#ffe0bd').lerp(blue.color,(1-lampLevel)*.35);lamp.intensity=3.3*lampLevel;key.intensity=12.5*lampLevel;place.shadeMat.emissiveIntensity=.95*lampLevel
  hearth.intensity=3.4*f;flare.intensity=(23-8*lampLevel)*f;spruceLight.intensity=1.5+1.2*tr+(1-tr)*2*lampLevel;cup0.intensity=mix(.55,1.5,lampLevel);blue.intensity=mix(2.2,2.6,day)*(1-dusk*.3)
  if(!calm)hearth.position.x=.05*Math.sin(t*7.1)
  // The fire's shadows move with the fire. The lamp's hardly change.
  if(frame%2)flare.shadow.needsUpdate=f>.02;else if(frame%6===0)key.shadow.needsUpdate=true
  aim(dt);renderer.render(scene,camera);film1.glow()
  if(!started){started=true;requestAnimationFrame(()=>$('#veil').classList.add('gone'))}
 }
 const clockwork=handClock(renderer,film1,draw),loop=ms=>{requestAnimationFrame(loop);if(!clockwork.held)draw(ms)}
 addEventListener('resize',layout);const watch=new ResizeObserver(layout);watch.observe($('.tray'));watch.observe($('section'))
 layout();requestAnimationFrame(loop)
 return {get t(){return t},get day(){return day},fire,out,puss,wall,days:parcels12.days,dish,ball,line,gift,wax,imp,set,layout,fly,timeOfDay,
  ring(i,lit){const o=spruce.ornaments[i];o.bump=t;if(lit?.has(i))o.want=1},lift(i){keeps[i].bump=t},tap(i){post[i].bump=t},
  crumbs(){if(!reduce)for(let k=0;k<12;k++)bits.throw(dish.w.x,dish.w.y+.05,dish.w.z,{vx:(Math.random()-.5)*.5,vy:.3+Math.random()*.4,vz:(Math.random()-.5)*.4,fall:2.4,life:.7,s:.011,tint:'#d9a560'})},
  // Hooks for automated checks: hold the clock, find where to tap.
  debug:{T,scene,camera,renderer,clock:clockwork,things,where(id){const e=things.find(e=>e.id===id);return e.at().map(v=>{const s=screenOf(v,e.r);return [s.x,s.y,s.r]})}}
 }
}
