import * as T from './vendor/three.module.min.js'
import {shadows} from './film.js'
import {delights} from './delights.js'
import {scenery,looks} from './scenes.js'
import {runner} from './quest.js'
import {stations,landings} from './stops/index.js'

// Street-level worlds share the globe's materials, but have their own terrain,
// foreground, lighting and camera. Build each one only on its first landing.
export function destination(i,kit){
 const {group,box,ball,cone,disk,rod,thread,hot,vec,lit,light,ink,snow,gold,fir,red,present,palm,random,mesh}=kit
 const scene=new T.Scene(),world=group(scene),moving=[],tau=2*Math.PI
 const railway=!!kit.station
 const look=railway?null:looks[i],view={pitch:.21,distance:15,...look?.view}
 const horizon=railway?['#7999d3','#6dc4c0','#ee997a','#b882b1','#586ba3','#fa9873'][i]:look.fog[0]
 scene.fog=new T.FogExp2(horizon,look?look.fog[1]:.012)
 const [above,below,fill]=look?.hemi||[0xffecdc,0xabadf0,1.52],[tint,power,...from]=look?.sun||[0xffd6a1,1.78,-6,10,6]
 scene.add(new T.HemisphereLight(above,below,fill))
 const sun=new T.DirectionalLight(tint,power);sun.position.set(...from);scene.add(sun)
 if(railway){
 const zenith=['#0a153b','#101937','#39204e','#231435','#060c2f','#22214a'][i]
 const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color(zenith)},b:{value:new T.Color(horizon)}},
 vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform vec3 a,b;
 void main(){float y=normalize(v).y;gl_FragColor=vec4(mix(b,a,smoothstep(-.12,.42,y)),1.);
 #include <colorspace_fragment>
 }`})
 mesh(scene,new T.SphereGeometry(104,48,32),sky)
 const moon=ball(scene,lit('#fff7cb'),2.3,i%2?-16:16,16,-48)
 hot(scene,moon.position.x,16,-45,16)
 const stars=[]
 for(let j=0;j<1100;j++)stars.push((random()-.5)*130,random()*37,-45-random()*25)
 const starGeo=new T.BufferGeometry()
 starGeo.setAttribute('position',new T.Float32BufferAttribute(stars,3))
 scene.add(new T.Points(starGeo,new T.PointsMaterial({color:0xfff7e2,size:.104,fog:false})))
 box(world,'#bcd4ec',140,.3,130,0,-.16,-10).userData.flat=true
 }
 function glow(x,y,z,c=0xffa443,power=9){
  const l=new T.PointLight(c,power,8);l.position.set(x,y,z);world.add(l)
 }
 function shadow(x,z,w,d){
  const s=disk(world,new T.MeshBasicMaterial({color:0x24152c,transparent:true,opacity:.22,depthWrite:false}),1,.008,x,.013,z)
  s.scale.set(w,1,d)
 }
 function bulbs(a,b,sag,n,colour=false){
  const pts=[]
  for(let j=0;j<=n;j++){
   const p=a.clone().lerp(b,j/n);p.y-=sag*Math.sin(Math.PI*j/n);pts.push(p)
   ball(world,colour?[lit('#ffcc51'),lit('#ff5c6e'),lit('#78efff')][j%3]:light,.078,p.x,p.y-.08,p.z)
   if(j%3===0)hot(world,p.x,p.y-.08,p.z,.51)
  }
  thread(world,ink,pts,.022)
 }
 function lamp(x,z){
  disk(world,ink,.18,.27,x,.14,z);disk(world,ink,.057,2.4,x,1.2,z)
  box(world,light,.33,.53,.33,x,2.54,z);cone(world,ink,.38,.34,x,2.96,z);hot(world,x,2.54,z,1.5)
  box(world,red,.51,.12,.14,x,2.04,z)
 }
 function windowPane(x,y,z,w,h){
  box(world,ink,w+.16,h+.17,.13,x,y,z)
  box(world,light,w,h,.14,x,y,z+.017)
  box(world,ink,.055,h,.05,x,y,z+.11)
  box(world,ink,w,.05,.05,x,y+.12,z+.11)
 }
 function stall(x,z,c){
  const g=group(world,x,0,z)
  box(g,'#763c2e',2.48,.97,1.18,0,.49,0)
  for(const d of [-1,1])box(g,'#582829',.1,2.24,.12,d*1.13,1.15,0)
  box(g,gold,2.63,.09,1.3,0,1,0)
  for(let k=0;k<9;k++){
   const u=(k-4)*.31
   box(g,k%2?snow:c,.312,.11,1.86,u,2.42,0).rotation.x=.19
   ball(g,k%2?snow:c,.157,u,2.24,.9)
   ball(g,light,.05,u,2.07,.87)
   present(g,u,1.16,.15,[fir,red,'#9b4693'][k%3])
  }
  shadow(x,z,1.7,.94)
 }
 function star(x,y,z,r){
  const s=new T.Shape()
  for(let j=0;j<10;j++){let a=j*Math.PI/5,b=j%2?r*.46:r;s[j?'lineTo':'moveTo'](Math.sin(a)*b,Math.cos(a)*b)}
  mesh(world,new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false}),light,x,y,z);hot(world,x,y,z+.1,r*4)
 }
 function evergreen(x,z,h){
  for(let j=0;j<4;j++){
   const r=h*(.33-j*.053),y=h*(.28+j*.165)
   cone(world,j%2?'#154634':'#19734c',r,.49*h,x,y,z)
   for(let k=0;k<16;k++){
    const a=k*tau/16+j
    ball(world,k%2?light:red,h*.024,x+.88*r*Math.sin(a),y-.19*h,z+.88*r*Math.cos(a))
   }
  }
  star(x,h*1.04,z,h*.115)
 }
 if(railway)kit.station(i,kit,{world,moving,bulbs,windowPane,lamp,glow,star,stall,evergreen})
 const stage=railway?kit.stage:scenery(i,kit,{scene,world,moving,stall})
 // A guide waits beside the path. The raised arm waves on arrival.
 const g=group(world,1.06,railway ? .042 : i===3 ? .24 : 0,3.46)
 const coat=[red,'#286c97','#bc2d75','#157b68','#cc4d24','#594190'][i]
 const face=['#edb47b','#905030','#c48049','#ffd5a5','#c58862','#b56d49'][i]
 const shadowPad=disk(g,'#543e45',.48,.023,0,.017,0);shadowPad.scale.z=.66
 for(const d of [-1,1]){
  box(g,ink,.21,.45,.23,d*.164,.32,0)
  box(g,'#4b2c25',.247,.17,.38,d*.164,.12,.05)
 }
 disk(g,coat,.386,.68,0,.76,0)
 disk(g,snow,.394,.091,0,.46,0)
 for(let j=0;j<3;j++)ball(g,gold,.038,0,.61+j*.14,.39)
 ball(g,face,.398,0,1.43,0)
 for(const d of [-1,1]){
  ball(g,ink,.047,d*.135,1.43,.37)
  ball(g,'#f07960',.051,d*.221,1.35,.31)
 }
 thread(g,'#803c39',[vec(-.074,1.297,.363),vec(0,1.265,.364),vec(.074,1.297,.363)],.014)
 disk(g,gold,.335,.144,0,1.103,0)
 box(g,gold,.14,.391,.09,-.22,.956,.334)
 cone(g,coat,.435,.51,0,1.92,0)
 disk(g,snow,.432,.145,0,1.677,0)
 ball(g,snow,.114,0,2.17,0)
 rod(g,coat,vec(-.31,1,0),vec(-.52,.65,.05),.129)
 ball(g,face,.139,-.52,.62,.05)
 const wave=group(g,.32,.97,0)
 rod(wave,coat,vec(),vec(.38,.34,.08),.12);ball(wave,face,.136,.42,.4,.08)
 moving.push(t=>{wave.rotation.z=.38+.35*Math.sin(t*4);g.rotation.y=-.18+.08*Math.sin(t*1.4)})
 const gifts=group(world,-1.03,railway ? .042 : i===3 ? .26 : 0,3.37)
 gifts.scale.setScalar(2.55)
 present(gifts,0,.12,0,red);present(gifts,-.25,.12,-.12,fir);present(gifts,-.12,.36,-.04,'#7e4996')
 glow(-1,1.5,3.8,0xffaf59,5)
 const local=new T.PerspectiveCamera(44,1,.05,150)
 let yaw=0,pitch=view.pitch,zoom=1,ratio=1,prepared=false
 const fun=delights(scene,{snowy:railway,present,group,solid:()=>[world]}),buffer=new T.Vector2()
 // Two secrets at every stop: the landmark, and one that hides. The hidden one's module builds straight into the finished scene.
 let clock=0
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const act=kit.hide(i,{T,scene,world,kit,camera:local,guide:g,gifts,sparks:fun.sparks,reduce,railway,sfx:(n,d)=>window.Carols?.sfx(n,d),now:()=>clock,say:kit.quest.say})
 const sky=(k,p)=>p.set((k*5%8/7-.5)*17,6+k*3%4*1.5,-13-k%3*2)
 const hidden=runner([act],kit.quest,{reduce,sparks:fun.sparks,sky}),center=new T.Vector3(0,2.37,0),aim=new T.Vector3()
 // With reduced motion the landmark shows one still picture of its moment, then rests again.
 const moment=(railway?stations:landings)[i].landmark;let pose=0,resting=0,cast=null
 function skip(sec,height){for(let k=Math.ceil(sec/.15);k--;){pose+=.15;moving.forEach(fn=>fn(pose,height))}}
 // The sleigh passes overhead just after landing and lets one more present go.
 const rider=kit.rider?.(),down=new T.Raycaster();let landed=0,dropped=true
 if(rider){scene.add(rider);rider.visible=false}
 function flyby(t){
  const f=(t-landed-.5)/5.2;rider.visible=f>0&&f<1
  if(!rider.visible)return
  const [y,z]=look.rider,x=-13+26*f
  rider.position.set(x,y+1.1*Math.sin(f*Math.PI)+.12*Math.sin(t*3),z+2.5*f);rider.rotation.set(.12*Math.sin(t*2),-.12,.16*Math.cos(f*Math.PI))
  rider.traverse(o=>{if(o.name)o.rotation.z=Math.sin(t*9+Number(o.name))*.54})
  if(!dropped&&f>.42){dropped=true;down.camera=local;down.set(new T.Vector3(look.drop[0],8,look.drop[1]),new T.Vector3(0,-1,0));fun.play(down)}
 }
 return {
  hint:stage.hint,invite:stage.invite,moment,marks:stage.marks,
  layout(W,H,left,top,width,height){
   ratio=width/height
   local.fov=2*Math.atan(Math.max(.29,.40/ratio)*H/height)*180/Math.PI
   local.aspect=W/H;local.setViewOffset(W,H,-left/2,H/2-top-height/2,W,H)
  },
  hidden,act,
  // Look for the secret, after the guide has had a chance to answer.
  secret(ray,x,y,only){ray.setFromCamera({x,y},local);const a=hidden.pick(ray);if(a&&!only)hidden.tap(a);return !!a},
  screen(p){return p.clone().project(local)},
  reset(){hidden.leave();yaw=0;pitch=view.pitch;zoom=1},
  move(dx,dy){yaw=T.MathUtils.clamp(yaw-dx*.003,-.72,.72);pitch=T.MathUtils.clamp(pitch+dy*.002,.045,.6)},
  scale(f){zoom=T.MathUtils.clamp(zoom*f,.78,1.82)},
  tap(ray,x,y){
   ray.setFromCamera({x,y},local)
   return ray.intersectObject(g,true).length>0||ray.intersectObject(gifts,true).length>0
  },
  near(ray,x,y){ray.setFromCamera({x,y},local);return stage.near(ray)},
  // Anything other than the guide or gifts: wake the landmark, or else throw a snowball, drop a
  // present or light a firework.
  play(ray,x,y){
   ray.setFromCamera({x,y},local)
   // One story at a time: while the secret is out, a tap is only a tap.
   if(hidden.on||!stage.touch(ray))return reduce?null:fun.play(ray)
   kit.quest.find(moment.id);hidden.rest(reduce?4.5:moment.dur)
   if(reduce){skip(moment.still,innerHeight);resting=clock+4.5}
   return 'scene'
  },
  draw(renderer,t,entry,time=t){
   const dt=Math.min(.1,Math.max(0,time-clock));clock=time
   if(!prepared){prepared=true;shadows(renderer,scene,sun,{reach:15,center:[0,1,-3]});renderer.shadowMap.needsUpdate=true}
   const height=renderer.getDrawingBufferSize(buffer).y;if(resting&&time>resting){resting=0;skip(20,height)}
   moving.forEach(fn=>fn(reduce?pose:t,height));fun.update(t,height);hidden.update(time,dt)
   // Slow machines keep their shadows still. Redraw them when the actors come and go.
   if(cast!==hidden.on){cast=hidden.on;renderer.shadowMap.needsUpdate=true}
   if(rider&&t){if(entry>.9){landed=t;dropped=false}flyby(t)}
   const {k,at,close}=hidden.look,d=(view.distance+entry*7)/zoom/(1+(close-1)*k)
   local.position.set(d*Math.sin(yaw),2.37+d*Math.sin(pitch)+entry*4,d*Math.cos(yaw)*Math.cos(pitch))
   aim.copy(center).lerp(at,k*.8);local.position.addScaledVector(aim,k*.45).addScaledVector(center,-k*.45);local.lookAt(aim)
   renderer.render(scene,local)
  }
 }
}
