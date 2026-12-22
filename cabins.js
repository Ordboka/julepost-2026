import * as T from './vendor/three.module.min.js'
import {fireworks} from './fireworks.js'
import {bench,vec,smooth,part,put,tau} from './rooms/kit.js'
import {sounds} from './rooms/sounds.js'

// Behind the six little doors. Each room is built the first time someone steps inside
// (rooms/*.js) and keeps its own light, camera and things to touch. globe3d.js owns the
// village, the doors and the walk up to them.
//
// Something to touch is an object:
//  id      a short name
//  at      [[x,y,z,radius],…] in the room; the first one carries the small sparkle
//  label   what it is, for the keyboard and screen readers
//  say     a line from the guide, or several that take turns
//  sound   effect played as it begins; dur its length; still the moment shown in calm mode
//  begin(n) step(age,dt) end() draw it; end puts everything back
//  clash   ids that must stop first
const files=['ada','theo','cora','olive','penny','hal']
const {clamp}=T.MathUtils

export function cabins({renderer,look,canvas,reduce,villager,lowPower}){
 const rooms=new Map(),loading=new Map(),$$=(tag,id)=>{const e=document.createElement(tag);e.id=id;document.body.append(e);return e}
 const css=document.createElement('link');css.rel='stylesheet';css.href='cabins.css?v=1';document.head.append(css)
 const warm=$$('div','threshold'),arrival=$$('button','arrival'),remark=$$('p','remark'),marks=$$('div','marks')
 arrival.hidden=true;remark.hidden=true;remark.setAttribute('role','status');warm.setAttribute('aria-hidden','true')
 arrival.onclick=()=>visit(at)
 const homeTitle=$('#home').title,canvasLabel=canvas.getAttribute('aria-label')
 let room=null,at=-1,clock=0,entered=0,box={W:1,H:1,left:0,top:0,width:1,height:1},quiet=0,rattle=0,gust=0,env=null,lastDraw=0
 const sfx=(n,d)=>n&&window.Carols?.sfx(n,d)
 window.Carols?.define(sounds)

 // ---------- one room ----------
 function build(i,make){
  const scene=new T.Scene(),root=new T.Group();scene.add(root);scene.background=new T.Color('#160c10')
  if(!env){
   // A few warm panels for the brass to reflect.
   const s=new T.Scene(),glow=(c,w,h,x,y,z,ry,k=1)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;s.add(m)}
   s.add(new T.Mesh(new T.BoxGeometry(20,12,20),new T.MeshBasicMaterial({color:'#4a2b20',side:T.BackSide})));glow('#ffc98a',5,4,-7,3,5,2.2,2.2);glow('#fff0d2',3,5,7,2,6,-2.3,2);glow('#7fa8e8',4,3,0,1,-9,0,1.5)
   const p=new T.PMREMGenerator(renderer);env=p.fromScene(s,.03).texture;p.dispose()
  }
  scene.environment=env;scene.environmentIntensity=.42
  const mood={sky:'#ffe9d2',ground:'#4a3448',ambient:.72,key:'#ffe0b8',power:78,lamps:[['#ffb070',6,-2.6,2,-.6],['#ffc48a',5,0,3.2,1.2],['#7ea6ff',3,1,2.2,-2.3]]}
  const lamps=[],kit=bench(root,11+i*7),sparks=fireworks(scene,{max:900,size:.16})
  let now=0
  const K=Object.assign(kit,{reduce,sfx,sparks,
   light:o=>Object.assign(mood,o),
   puff:(x,y,z,o)=>{if(!reduce)sparks.puff(vec(x,y,z),{n:14,speed:.8,gravity:-.4,life:.9,...o})},
   spark:(x,y,z,v,c='#ffd36a',life=.8,g=2)=>{if(!reduce)sparks.spark(vec(x,y,z),v.isVector3?v:vec(...v),c,now,life,g,1.4)}
  })
  const made=make(K)
  kit.finish()
  scene.add(new T.HemisphereLight(mood.sky,mood.ground,mood.ambient))
  const key=new T.SpotLight(mood.key,mood.power,22,.82,.75,1.45);key.position.set(...(mood.from||[-1.7,6.6,6.2]));key.target.position.set(...(mood.to||[.1,.5,-.9]));scene.add(key,key.target)
  key.castShadow=true;key.shadow.mapSize.setScalar(lowPower?1024:2048);key.shadow.bias=-.0006;key.shadow.normalBias=.025;key.shadow.radius=4;key.shadow.camera.near=2;key.shadow.camera.far=16
  for(const [c,p,x,y,z] of mood.lamps){const l=new T.PointLight(c,p,9,1.5);l.position.set(x,y,z);l.userData.p=p;scene.add(l);lamps.push(l)}
  // The villager who lives here: the same little person who waits outside in the snow.
  const [gx,gz,turn=0,gy=0]=made.guide,v=villager(i,.86),spot=new T.Group();spot.position.set(gx,gy,gz);spot.rotation.y=turn;spot.add(v.g);root.add(spot)
  const smile=put(v.head,new T.TorusGeometry(.075,.012,6,14,2.2),'#7a3a32',0,-.075,.283);smile.rotation.set(.32,0,Math.PI+.47);smile.castShadow=false
  // The still parts of a coat need no separate drawing either.
  const camera=new T.PerspectiveCamera(40,1,.1,60)
  const acts=made.acts.map(a=>({used:false,n:0,on:false,t0:0,...a,def:a}))
  return {i,scene,root,camera,acts,gx,spot,made,lamps,key,v,spot,sparks,K,yaw:0,pitch:.14,zoom:1,set tick(t){now=t}}
 }
 function load(i){
  if(rooms.has(i))return Promise.resolve(rooms.get(i))
  if(!loading.has(i))loading.set(i,import('./rooms/'+files[i]+'.js').catch(e=>{loading.delete(i);throw e}))
  return loading.get(i).then(m=>()=>m.default)
 }
 function dispose(r){
  r.scene.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){m.map?.dispose();if(!m.vertexColors)m.dispose()}})
  r.key.shadow.map?.dispose();r.key.shadow.dispose?.()
 }

 // ---------- in and out ----------
 async function enter(i){
  const got=await load(i)
  if(typeof got==='function'){
   rooms.set(i,build(i,got()))
   if(lowPower)for(const [k,r] of rooms){if(rooms.size<=3)break;if(k!==i&&k!==at){dispose(r);rooms.delete(k)}}
  }
  if(room)hush()
  room=rooms.get(i);at=i;room.yaw=0;room.pitch=room.made.view?.pitch??.13;room.zoom=1;entered=clock=performance.now()/1000;quiet=0
  const g=roster()[i]
  arrival.textContent='Meet '+g.name+' · '+g.product+' →';arrival.hidden=false
  $('#home').title='Back out to the snow globe';$('#shake').title='Shake the snow globe from the inside'
  document.body.classList.add('indoors')
  canvas.setAttribute('aria-label',g.name+'’s cabin. Drag to look around. Press Enter to talk to '+g.name+', or Escape to go back outside.')
  instruct();markers();layout(box);renderer.shadowMap.needsUpdate=true
  // Let the slow first frame happen behind the light.
  render(clock,0);warm.classList.remove('on')
 }
 function instruct(){$('#hint').textContent=room.made.hint+' Globe takes you back out.'}
 function hush(){room.acts.forEach(a=>a.on&&stop(a));remark.hidden=true;quiet=0;rattle=0}
 function leave(){
  if(!room)return false
  hush();room=null;at=-1;arrival.hidden=true;marks.replaceChildren();document.body.classList.remove('indoors')
  $('#home').title=homeTitle;$('#shake').title='Shake the snow globe';canvas.setAttribute('aria-label',canvasLabel);canvas.classList.remove('pointing','dragging')
  renderer.shadowMap.needsUpdate=true
  if(!reduce){warm.classList.add('on','now');void warm.offsetWidth;warm.classList.remove('now');warm.classList.remove('on')}
  return true
 }

 // ---------- things to touch ----------
 function stop(a){a.on=false;a.def.end?a.def.end():a.def.step?.(a.dur)}
 function say(text){remark.innerHTML='';const b=document.createElement('b');b.textContent=roster()[at].name;remark.append(b,' '+text);remark.hidden=false;remark.classList.remove('new');void remark.offsetWidth;remark.classList.add('new');quiet=clock+Math.max(7,text.length*.09)}
 function touch(a){
  const lines=[].concat(a.say)
  if(a.on){if(clock-a.t0<Math.min(1.2,a.dur*.5))return;stop(a)}
  for(const id of a.clash||[]){const b=room.acts.find(x=>x.id===id);if(b?.on)stop(b)}
  a.on=true;a.t0=clock;a.def.begin?.(a.n);sfx(a.sound)
  if(reduce)a.def.step?.(a.still??a.dur*.5,0)
  say(lines[a.n++%lines.length]);a.used=true;a.mark?.classList.add('used')
 }
 function markers(){
  marks.replaceChildren(...room.acts.map(a=>{
   const b=document.createElement('button');b.setAttribute('aria-label',a.label);b.className=a.used?'used':'';b.onclick=()=>touch(a);a.mark=b;return b
  }))
 }
 const ray=new T.Raycaster(),p=new T.Vector3()
 function pick(x,y){
  ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},room.camera)
  if(ray.intersectObject(room.spot,true).length)return 'guide'
  let best=1,got=null
  for(const a of room.acts)for(const [u,v,w,r] of a.at){const d=ray.ray.distanceToPoint(p.set(u,v,w))/r;if(d<best){best=d;got=a}}
  return got
 }
 function screen(x,y,z){p.set(x,y,z).project(room.camera);return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}

 // ---------- hands: the same gestures as at the stations ----------
 const fingers=new Map();let drag=null,pinch=0
 const span=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 const scale=f=>{room.zoom=clamp(room.zoom*f,.86,1.9)}
 const turn=(dx,dy)=>{room.yaw=clamp(room.yaw-dx*.0032,-.44,.44);room.pitch=clamp(room.pitch+dy*.002,.02,.36)}
 const on=(name,fn,o)=>canvas.addEventListener(name,e=>{if(!room)return;e.stopImmediatePropagation();fn(e)},{capture:true,...o})
 on('pointerdown',e=>{try{canvas.setPointerCapture(e.pointerId)}catch{}fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fingers.size===1)drag={moved:0};else{drag=null;pinch=span()}})
 on('pointermove',e=>{
  const f=fingers.get(e.pointerId)
  if(!f){if(e.pointerType==='mouse')canvas.classList.toggle('pointing',!!pick(e.clientX,e.clientY));return}
  const dx=e.clientX-f.x,dy=e.clientY-f.y;f.x=e.clientX;f.y=e.clientY
  if(fingers.size===2){const s=span();scale(s/Math.max(20,pinch));pinch=s;return}
  if(!drag)return
  drag.moved+=Math.abs(dx)+Math.abs(dy)
  if(drag.moved>7){canvas.classList.add('dragging');turn(dx,dy)}
 })
 for(const name of ['pointerup','pointercancel'])on(name,e=>{
  if(!fingers.delete(e.pointerId))return
  canvas.classList.remove('dragging');const tap=drag&&drag.moved<=7&&name==='pointerup';drag=null
  if(!tap)return
  const got=pick(e.clientX,e.clientY);if(got==='guide')visit(at);else if(got)touch(got)
 })
 on('wheel',e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))},{passive:false})
 addEventListener('keydown',e=>{
  if(!room||modal.open)return
  const k=e.key
  if(k==='Escape'){e.stopImmediatePropagation();e.preventDefault();api.onleave();return}
  if(e.target.closest?.('button,a,select,input'))return
  e.stopImmediatePropagation()
  if(k.startsWith('Arrow')){e.preventDefault();turn({ArrowLeft:40,ArrowRight:-40}[k]||0,{ArrowUp:36,ArrowDown:-36}[k]||0)}
  else if(k==='+'||k==='=')scale(1.12);else if(k==='-'||k==='_')scale(.89)
  else if((k==='Enter'||k===' ')&&e.target===canvas){e.preventDefault();visit(at)}
  else if(k.toLowerCase()==='s'&&!e.repeat)shake()
 },true)
 // Shaking the globe while standing inside it.
 function shake(){if(!room)return false;rattle=reduce?0:1;gust=reduce?0:1;sfx('rattle');say(reduce?'Goodness. Somebody shook the globe!':['Hold on to something! Somebody shook the globe.','There goes the snow again.','I glued the plates down years ago.'][shakes++%3]);return true}
 let shakes=0

 // ---------- drawing ----------
 function layout(b){
  box=b;const x=b.left+b.width/2
  arrival.style.left=remark.style.left=x+'px';arrival.style.top=b.top+b.height-(b.height<430?54:66)+'px'
  remark.style.top=b.top+(b.height<430?8:16)+'px';remark.style.maxWidth=Math.min(560,b.width-28)+'px'
  if(!room)return
  const c=room.camera,ratio=b.width/b.height
  room.spot.position.x=room.gx*(ratio<.8?.84:1)
  c.fov=2*Math.atan(Math.max(.36,.355/ratio)*b.H/b.height)*180/Math.PI;c.aspect=b.W/b.H
  c.setViewOffset(b.W,b.H,-(x-b.W/2),-(b.top+b.height/2-b.H/2),b.W,b.H)
 }
 const eye=new T.Vector3()
 function render(t,dt){
  const r=room,still=reduce?0:t,age=t-entered,{sparks,made,v,K}=r,height=renderer.domElement.height
  r.tick=t
  made.tick?.(reduce?2.2:t,reduce?0:dt,r)
  for(const a of r.acts)if(a.on){const n=t-a.t0;if(n>=(reduce?5:a.dur))stop(a);else if(!reduce)a.def.step?.(n,dt)}
  K.flames.forEach(({f,k,h})=>{const s=1+.12*Math.sin(still*9+k)+.08*Math.sin(still*23+k*3);f.scale.set(1,s,1);f.rotation.z=.08*Math.sin(still*5+k);h.material.opacity=.42*s})
  r.lamps.forEach((l,k)=>{l.intensity=l.userData.p*(k===0?1+.09*Math.sin(still*8.3)+.07*Math.sin(still*13.7):1)})
  // A hello on arrival, then a small wave now and again.
  const hello=reduce?1:Math.max(1-smooth(part(age,3.4,4.2)),smooth(part(still%9,6.6,7.1))*(1-smooth(part(still%9,8.2,8.8))))
  v.right.rotation.z=.38+hello*(1.95+(reduce?0:Math.sin(t*9)*.38));v.left.rotation.z=-.38-Math.sin(still*1.3)*.06
  v.head.rotation.y=Math.sin(still*.6)*.22-r.yaw*.4;v.head.rotation.z=hello*.07;v.g.position.y=reduce?0:hello*Math.abs(Math.sin(t*5))*.05*(age<4.2?1:0);v.g.rotation.y=Math.sin(still*.5)*.06
  if(quiet&&t>quiet){remark.hidden=true;quiet=0}
  if(made.snow){made.snow.uTime.value=reduce?3:t;made.snow.uGust.value=gust*.7;made.snow.uPixel.value=height/(2*Math.tan(r.camera.fov*Math.PI/360))}
  rattle*=Math.exp(-dt*2.2);gust*=Math.exp(-dt*.7)
  const ratio=box.width/box.height,e=reduce?0:1-smooth(part(age,0,1.5)),d=(made.view?.d??8.6)/r.zoom-e*0+e*2.1
  const [cx,cy,cz]=made.view?.at||[0,1.72,-.7],low=ratio<.9?.1:0
  eye.set(cx+d*Math.sin(r.yaw)*Math.cos(r.pitch),cy+low+d*Math.sin(r.pitch),cz+d*Math.cos(r.yaw)*Math.cos(r.pitch));eye.x=clamp(eye.x,-3.75,3.75)
  r.root.rotation.z=rattle*.02*Math.sin(t*31);r.root.position.y=rattle*.05*Math.abs(Math.sin(t*37))
  r.camera.position.copy(eye);r.camera.lookAt(cx,cy+low*1.6,cz);r.camera.updateMatrixWorld()
  sparks.update(t,height)
  for(const a of r.acts)if(a.mark){const [x,y]=screen(...a.at[0]);a.mark.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
  renderer.toneMappingExposure=1.02;renderer.render(r.scene,r.camera);look.glow(.8)
 }
 // Closing a conversation leads back to the room, so the button says so.
 new MutationObserver(()=>{if(room)for(const b of modal.querySelectorAll('.bar button'))if(b.textContent==='Village')b.textContent='Cabin'}).observe(modal,{childList:true,subtree:true})
 const api={
  load,enter,leave,layout,touch,shake,onleave(){},
  get on(){return !!room},get at(){return at},
  // The light in the doorway fills the view while the room gets ready.
  dazzle(){if(!reduce)warm.classList.add('on')},undazzle(){warm.classList.remove('on')},
  draw(t,dt){
   clock=t
   if(modal.open){if(t-lastDraw<.1)return}
   render(t,Math.min(.05,modal.open?t-lastDraw:dt));lastDraw=t
  },
  settle(){if(room){$('#hint').textContent=room.made.hint+' Globe takes you back out.';arrival.hidden=false}},
  // Hooks for automated checks.
  pick,screen,get room(){return room},rooms
 }
 return api
}
