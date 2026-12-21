import {destination as makeDestination} from './destinations.js'
import {stationKit} from './stations.js'
import {preparePostcards} from './postcards.js'
import * as T from './vendor/three.module.min.js'
import {film,shadows} from './film.js'
import {presentExpress,add} from './train.js'
const rail=level===2,canvas=$('#globe'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.1,200)
const look=film(renderer,{strength:.7,onChange:()=>layout()})
const tau=Math.PI*2,items=[],labels=[],sparks=[],wheels=[],pick=[],links=[]
const palette=['#ed5653','#37c5ba','#ffb437','#7899ff','#df71bf','#5cd499']
function group(p,x=0,y=0,z=0){
 const g=new T.Group();p.add(g);g.position.set(x,y,z);return g
}
const root=group(scene),orbit=group(root)
function mesh(p,geo,color,x=0,y=0,z=0){
 const m=new T.Mesh(geo,color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.52}))
 p.add(m);m.position.set(x,y,z);return m
}
const box=(p,c,w,h,d,...xyz)=>mesh(p,new T.BoxGeometry(w,h,d),c,...xyz)
const ball=(p,c,r,...xyz)=>mesh(p,new T.SphereGeometry(r,36,24),c,...xyz)
const cyl=(p,c,r,h,...xyz)=>mesh(p,new T.CylinderGeometry(r,r,h,64),c,...xyz)
const ring=(p,c,r,d,y)=>{const m=mesh(p,new T.TorusGeometry(r,d,8,112),c,0,y);m.rotation.x=Math.PI/2;return m}
const lit=color=>new T.MeshBasicMaterial({color})
const gold=new T.MeshStandardMaterial({color:0xffbe50,metalness:.38,roughness:.26})
const dark='#192437',snow='#fff9ec',red='#b92032',light=lit('#fff2b4')
scene.add(new T.HemisphereLight(0xfff4d9,0xbdb5f8,1.55))
const sun=new T.DirectionalLight(0xffe4bf,2.4);sun.position.set(-4,9,6);scene.add(sun)
const rim=new T.DirectionalLight(0x85ceff,2);rim.position.set(5,4,-8);scene.add(rim)
function sprite(p,paint,w,h,x,y,z){
 const a=document.createElement('canvas');a.width=384;a.height=384*h/w
 paint(a.getContext('2d'),a.width,a.height)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
 const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
 p.add(s);s.position.set(x,y,z);s.scale.set(w,h,1);return s
}
function halo(p,size,x,y,z,col){
 return sprite(p,(c,w)=>{const g=c.createRadialGradient(192,192,0,192,192,192);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,w,w)},size,size,x,y,z)
}
function beamGlow(){
 const a=document.createElement('canvas');a.width=4;a.height=64;const c=a.getContext('2d'),g=c.createLinearGradient(0,0,0,64)
 g.addColorStop(0,'#150e05');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,4,64)
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(a),transparent:true,...add,side:T.DoubleSide,depthWrite:false})
}
function clickable(p,i){p.userData.index=i;pick.push(p)}

function mark(p,i,y){
 const s=sprite(p,(c,w,h)=>{
  c.fillStyle='#091c32';c.strokeStyle='#ffdb89';c.lineWidth=6
  c.beginPath();c.roundRect(4,4,w-8,h-8,38);c.fill();c.stroke()
  c.font='bold 37px Georgia';c.textAlign='center';c.fillStyle='#fff1cd'
  c.fillText(roster()[i].product,192,h/2+12,340)
 },rail?5.1:2.76,rail?1.25:.68,0,y,0)
 s.material.fog=false;s.material.depthTest=false;s.renderOrder=6;labels.push(s)
}
function place(o,a,r){o.position.x=Math.sin(a)*r;o.position.z=Math.cos(a)*r;o.rotation.y=a}
const engine=group(root),cars=[],peaks=group(root),trail=[],windows=[],motors=[]
const cableCars=[],track=12
const skyTime={value:0}
function northernLights(){
 const mat=new T.ShaderMaterial({
  side:T.BackSide,transparent:true,depthWrite:false,uniforms:{time:skyTime},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform float time;
  void main(){
   vec3 n=normalize(v);
   float x=atan(n.x,-n.z);
   float y=n.y+.37;
   float a=y-.09*sin(x*7.+time*.21)-.07*sin(13.*x-time*.24);
   float band=smoothstep(-.04,.015,a)*exp(-max(0.,a)*7.);
   float wave=.56+.16*sin(60.*x+time*.4)+.13*sin(132.*x+time*.7)+.1*sin(19.*x-time);
   gl_FragColor=vec4(mix(vec3(.13,.98,.75),vec3(.57,.38,.95),smoothstep(.0,.18,a)),band*wave*.67);
  }`})
 mesh(scene,new T.SphereGeometry(93,56,32),mat).renderOrder=-3
}

let seed=153
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function pine(p,x,y,z,h){
 const o=group(p,x,y,z)
 for(let i=0;i<3;i++){
  const r=h*(.3-i*.055)
  mesh(o,new T.ConeGeometry(r,h*.52,7),i===1?'#12505a':'#12384a',0,h*(.26+i*.23))
  mesh(o,new T.ConeGeometry(r*.84,h*.45,7),snow,0,h*(.33+i*.23))
 }
}
function batch(parent){
 parent.updateMatrixWorld(true)
 const groups=new Map()
 parent.traverse(o=>{
  if(!o.isMesh)return
  const shape=o.geometry.type,sized=shape==='ConeGeometry'?o.geometry.parameters.radialSegments:shape==='BoxGeometry'?'':JSON.stringify(o.geometry.parameters)
  const key=shape+sized+o.material.color.getHex()+o.material.type
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(o)
 })
 for(const objects of groups.values()){
  const first=objects[0],geo=first.geometry,p=geo.parameters
  const base=geo.type==='ConeGeometry'?new T.ConeGeometry(1,1,p.radialSegments):geo.type==='BoxGeometry'?new T.BoxGeometry(1,1,1):geo
  const instances=new T.InstancedMesh(base,first.material,objects.length)
  objects.forEach((m,i)=>{
   const mat=m.matrixWorld.clone()
   if(geo.type==='ConeGeometry')mat.scale(new T.Vector3(m.geometry.parameters.radius,m.geometry.parameters.height,m.geometry.parameters.radius))
   if(geo.type==='BoxGeometry')mat.scale(new T.Vector3(m.geometry.parameters.width,m.geometry.parameters.height,m.geometry.parameters.depth))
   instances.setMatrixAt(i,mat);m.removeFromParent()
  })
  parent.add(instances)
 }
}
if(rail){
 scene.fog=new T.FogExp2('#586498',.003)
 const bed=group(root)
 cyl(root,'#192b46',13.55,.9,0,-4.5)
 cyl(root,'#81cee8',13.55,.22,0,-3.96)
 ring(root,gold,13.56,.095,-4.2)
 for(let j=0;j<30;j++){
  const o=group(bed);place(o,tau*j/30,track)
  box(o,'#53373a',.65,4,1.25,0,-2)
  box(o,'#a97154',1.1,.48,1.5,0,-.78)
  box(o,dark,2.65,.38,1.65,0,-.34)
  box(o,snow,2.65,.16,1.74,0,-.1)
  box(o,gold,2.65,.08,.06,0,-.34,.85)
  if(j%2===0){
   cyl(o,dark,.049,1.65,0,.79,1.02);box(o,light,.25,.42,.25,0,1.72,1.02)
   halo(o,1.4,0,1.72,1.02,'#ffba58')
  }
 }
 for(let j=0;j<154;j++){
  const o=group(bed);place(o,tau*j/154,track);box(o,'#64362c',.17,.1,1.23,0,.045)
 }
 batch(bed)
 for(const r of [track-.66,track+.66])ring(root,gold,r,.064,.16)
 for(let j=0;j<7;j++){
  const o=group(peaks);place(o,j*2.4,j?3.8:0)
  const h=j?6+rand()*4:13,r=j?3.35:5.6
  mesh(o,new T.ConeGeometry(r,h,8),j%2?'#35547b':'#496889',0,h/2-3)
  mesh(o,new T.ConeGeometry(r*.58,h*.56,8),snow,0,h*.72-2.96)
 }
 for(let j=0;j<80;j++){
  const a=j*2.4,r=5.8+rand()*4.3
  const h=2.6+rand()*3.1
  const offset=a%(tau/6)-tau/12
  // Leave room for the stations and for the little hills where the sheep wait.
  const gap=(a+tau/12)%(tau/6)-tau/12
  if(Math.hypot(r*Math.sin(offset),r*Math.cos(offset)-8.9)>3.2&&Math.hypot(r*Math.sin(gap),r*Math.cos(gap)-10.2)>2.3)pine(peaks,r*Math.sin(a),-2.7,r*Math.cos(a),h)
 }
 batch(peaks)
 northernLights()
 for(const side of [-1,1]){
  const start=new T.Vector3(side*8.3,2.55,3.4),end=new T.Vector3(0,10.45,0)
  const delta=end.clone().sub(start)
  const cable=cyl(root,dark,.036,delta.length())
  cable.position.lerpVectors(start,end,.5);cable.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
  const car=group(root)
  cyl(car,dark,.045,.64,0,-.32)
  box(car,red,1.15,1.13,.91,0,-1.17)
  box(car,light,1.17,.48,.93,0,-1.08)
  box(car,dark,.07,.49,.95,0,-1.08)
  box(car,snow,1.29,.16,1.04,0,-.61)
  cableCars.push({car,start,end,side})
  clickable(car,7)
 }
 cyl(root,gold,.055,1.2,0,10.35)
 box(root,red,.94,.54,.05,.45,10.68)

 for(let i=0;i<6;i++){
  const stop=group(orbit);place(stop,(i+.5)*tau/6,8.9)
  items.push(stop);clickable(stop,i)
  cyl(stop,'#284660',2.48,3.45,0,-2.25)
  cyl(stop,snow,2.55,.35,0,-.38)
  stationModel(stop,i)
  const lamp=halo(stop,3,0,1,1.5,'#ffad34');windows.push(lamp)
  mark(stop,i,[3.58,4.8,3.73,4.01,4.88,4.41][i])
 }
 for(let i=1;i<=3;i++){
  const o=group(root);cars.push(o);clickable(o,7)
  if(i===1){
   // An open wagon, so the presents on board are always in view.
   box(o,dark,2.94,.25,1.48,0,.81);box(o,'#a9713f',2.8,.1,1.36,0,1.06)
   for(const d of [-1,1]){box(o,red,2.9,.56,.1,0,1.24,d*.7);box(o,gold,2.94,.08,.14,0,1.54,d*.7);box(o,red,.1,.56,1.4,d*1.42,1.24,0);box(o,gold,.14,.08,1.5,d*1.42,1.54,0)}
   continue
  }
  box(o,dark,2.94,.25,1.48,0,.81)
  box(o,i===2?'#166357':red,2.85,1.27,1.36,0,1.53)
  box(o,gold,2.9,.09,1.39,0,1.13)
  box(o,dark,3.02,.21,1.5,0,2.24)
  box(o,snow,3.05,.095,1.52,0,2.38)
  for(let j=-1;j<=1;j++)box(o,light,.61,.62,1.39,j*.87,1.68)
 }
 const moon=ball(root,lit('#fff2ce'),2.15,11,11,-12)
 halo(root,10,11,11,-12,'#ffe595')
 const beam=mesh(engine,new T.ConeGeometry(1.22,6,26,1,true),beamGlow(),4.42,1.52,0);beam.rotation.z=Math.PI/2

 box(engine,red,2.95,.35,1.28,0,.83)
 box(engine,'#17675e',1,1.55,1.24,-.87,1.73)
 box(engine,dark,1.24,.18,1.51,-.87,2.53)
 box(engine,light,.65,.61,1.26,-.87,1.92)
 cyl(engine,red,.59,1.74,.41,1.51).rotation.z=Math.PI/2
 for(const x of [-.32,.56,1.26])cyl(engine,gold,.62,.09,x,1.51).rotation.z=Math.PI/2
 cyl(engine,dark,.23,.8,.82,2.31);cyl(engine,gold,.31,.16,.82,2.72)
 ball(engine,light,.23,1.35,1.53);halo(engine,1.7,1.58,1.55,0,'#ffbd48')
 clickable(engine,7)
}else{
 const core=ball(root,lit('#ffdf89'),1.2);halo(root,6,0,0,0,'#ffb453')
 const lamp=new T.PointLight(0xffbb64,46,12);root.add(lamp)
 for(let i=0;i<3;i++){const o=ring(root,gold,1.64+i*.35,.029,0);o.rotation.set(i*.7,.42+i,.6);sparks.push(o)}

 clickable(core,7)
}
const ship=group(root),planets=[],rockBelt=group(root)
if(!rail){
 const nebula=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;
  float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float noise(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  float cloud(vec2 p){float sum=0.;float k=.55;for(int i=0;i<6;i++){sum+=k*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.;k*=.52;}return sum;}
  void main(){vec3 n=normalize(v);vec2 p=vec2(n.x+.5*n.z,n.y-.45*n.z)*4.;
  float a=cloud(p*1.4);float d=cloud(p*2.+a*3.);
  float band=exp(-abs(p.y-.48*p.x+.65+1.5*(a-.5))*1.45);
  vec3 col=vec3(.019,.027,.096)+mix(vec3(.11,.44,.68),vec3(.58,.17,.53),smoothstep(-2.,1.4,p.x))*band*d*1.75;
  col+=vec3(.5,.62,.88)*pow(max(0.,d-.31),3.)*band*3.;
  gl_FragColor=vec4(col,1.);}`})
 mesh(scene,new T.SphereGeometry(89,32,24),nebula)
 for(let i=0;i<6;i++){
  const o=group(orbit),r=[1.16,.94,1.34,1.1,.85,1.14][i]
  place(o,i*tau/6+.25,4.85)
  o.position.y=[.14,1.05,-.42,.32,1.22,-.54][i]
  items.push(o);clickable(o,i)
  const p=group(o);p.rotation.z=[.32,-.3,-.46,.18,.5,-.56][i]
  const surface=ball(p,'white',r);planets.push(surface)
  const tex=document.createElement('canvas');tex.width=768;tex.height=384
  const c=tex.getContext('2d');c.fillStyle=palette[i];c.fillRect(0,0,768,384)
  for(let k=0;k<220;k++){
   c.fillStyle=k%3?'#fff8df45':'#0e164146';c.beginPath()
   if(i===0||i===2){
    const y=rand()*384
    for(let x=0;x<=768;x+=4)c.lineTo(x,y+Math.sin(x*tau/384+y*.04)*8+Math.cos(x*tau/128)*2)
    c.lineTo(768,y+rand()*16);c.lineTo(0,y+rand()*10)
   }else{
    const x=rand()*768,y=rand()*384
    c.ellipse(x,y,rand()*(i===3?58:25),rand()*16,rand()*.42,0,tau)
   }
   c.fill()
  }
  if(i===3||i===5){
   for(let j=0;j<9;j++){
    let x=rand()*768,y=rand()*384
    for(let k=0;k<120;k++){
     x+=rand()*24-12;y+=rand()*16-8;c.fillStyle=i===3?'#61b393':'#136571'
     c.beginPath();c.arc(x,y,rand()*11,0,tau);c.fill()
    }
   }
  }
  surface.material.map=new T.CanvasTexture(tex);surface.material.map.colorSpace=T.SRGBColorSpace
  halo(o,r*3.9,0,0,0,palette[i]).material.opacity=.52
  if(i===2||i===5){
   for(let k=0;k<12;k++)ring(p,k%4===0?gold:lit(k%2?'#dbc3a3':'#fce9ca'),r+.22+k*.048,.018,0)
  }else{
   const moon=group(p);motors.push(moon)
   ball(moon,snow,.145,r+.37,.29,0)
  }
  mark(o,i,r+.64)
  const link=mesh(orbit,new T.CylinderGeometry(.016,.016,o.position.length(),8),light)
  link.position.copy(o.position).multiplyScalar(.5);link.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),o.position.clone().normalize());links.push(link)
 }
 const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:'#aca6c8',flatShading:true}),540)
 const dummy=new T.Object3D()
 for(let j=0;j<540;j++){
  place(dummy,j*2.4,6.85+rand()*1.12);dummy.position.y=(rand()-.5)*.56;dummy.scale.setScalar(.023+rand()**3*.105);dummy.rotation.z=rand()*5;dummy.updateMatrix();rocks.setMatrixAt(j,dummy.matrix)
 }
 rockBelt.add(rocks);rockBelt.rotation.x=.17
 cyl(ship,snow,.21,.72).rotation.x=Math.PI/2
 mesh(ship,new T.ConeGeometry(.21,.43,16),red,0,0,.57).rotation.x=Math.PI/2
 ball(ship,lit('#61dfee'),.14,0,.16,.12)
 for(const x of [-1,1])box(ship,red,.16,.12,.41,x*.24,0,-.18).rotation.y=-x*.32
 halo(ship,.92,0,0,-.44,'#50faff')
 for(let j=0;j<32;j++)trail.push(ball(root,lit(j<14?'#77faff':'#b9c7fe'),.067))
 clickable(ship,7)
}

if(rail)for(const o of [engine,...cars])for(const x of [-.88,.88])for(const z of [-.69,.69]){
 const wheel=group(o,x,.52,z);wheels.push(wheel)
 cyl(wheel,dark,.36,.16).rotation.x=Math.PI/2
 cyl(wheel,gold,.24,.19).rotation.x=Math.PI/2
 box(wheel,red,.4,.08,.22)
}
const line=rail?presentExpress({root,engine,wagon:cars[0],kit:{group,mesh,box,ball,cyl},place}):null
const mail=group(root,rail?-4.7:0,rail?1:2.65,rail?10:0)
const envelope=sprite(mail,c=>{
 c.fillStyle='#ffedc3';c.fillRect(8,8,368,236);c.strokeStyle='#96322d';c.lineWidth=12;c.strokeRect(8,8,368,236)
 c.beginPath();c.moveTo(8,8);c.lineTo(192,144);c.lineTo(376,8);c.stroke();c.fillStyle='#b32424';c.beginPath();c.arc(192,136,37,0,tau);c.fill()
},rail?2.2:1.23,rail?1.44:.81,0,0,0)
clickable(mail,8)
const points=new T.BufferGeometry(),coords=[]
for(let i=0;i<1900;i++)coords.push((Math.random()-.5)*55,(Math.random()-.5)*45,(Math.random()-.5)*48)
points.setAttribute('position',new T.Float32BufferAttribute(coords,3))
const dust=new T.Points(points,new T.PointsMaterial({size:rail?.064:.048,color:0xfff3cf,transparent:true,opacity:.8}));scene.add(dust)
let angle=0,goal=0,pitch=rail?.52:.78,zoom=1,fit,drag=null,focus=null
const kit=stationKit({group,lit,light,red,snow,gold,random:rand})
const scenes=new Map()
const arrival=document.createElement('button')
arrival.id='arrival';arrival.hidden=true;document.body.append(arrival)
arrival.onclick=()=>{if(local)visit(focus);else if(line?.docked>=0)visit(line.docked)}
let local=null,platformTime=0,stepped=false
const sceneHint=reduce?'Drag to look around · Tap the guide or gifts':'Tap to throw snowballs, or tap the sky!'
function disembark(ms){
 if(!scenes.has(focus)){
  const made=makeDestination(focus,kit),stage=kit.stage,play=made.play
  // Each station has one thing of its own to tap. Everything else is snowballs and fireworks.
  if(stage){made.invite=stage.invite;made.near=stage.near;made.play=(...a)=>stage.tap(a[0])?'moment':play(...a)}
  scenes.set(focus,made)
 }
 local=scenes.get(focus);local.reset();platformTime=ms
 layout()
 arrival.textContent='Meet '+workshop[focus].name+' · '+workshop[focus].product+' →'
 arrival.hidden=false
 canvas.setAttribute('aria-label','Look around the station. Tap the guide or gifts, or press Enter to talk.')
 $('#shake').textContent=stepped?'Ride':'Map';$('#shake').title=stepped?'Back to the train':'Return to the railway'
 $('#hint').textContent=sceneHint+(reduce?'':' '+(local.invite||''))
 if(!reduce)canvas.animate([{opacity:.18},{opacity:1}],{duration:410,easing:'ease-out'})
 ding(784,988,1175)
}
function layout(){
 const W=innerWidth,H=innerHeight,sec=$('section').getBoundingClientRect(),tray=$('.tray').getBoundingClientRect()
 const left=W>820?tray.right:0,top=W>820?0:sec.bottom,height=W>820?H:Math.max(H*.3,tray.top-top)
 local?.layout(W,H,left,top,W-left,height)
 arrival.style.left=(W+left)/2+'px';arrival.style.top=top+height-(line?.driving?W-left<560?196:210:65)+'px'
 line?.layout(W,(W+left)/2,top,W-left,height)
 renderer.setPixelRatio(look.ratio());renderer.setSize(W,H,false)
 camera.aspect=W/H;camera.setViewOffset(W,H,-left/2,H/2-top-height/2,W,H)
 fit=Math.max(8.25*H/(W-left),7.15*H/height)/Math.tan(camera.fov*Math.PI/360)
 document.documentElement.style.setProperty('--cx',(W+left)*50/W+'%')
}
function sync(){
 labels.forEach((s,i)=>{s.material.color.set(seen.has(i)?'#58ff90':'white');if(links[i])links[i].visible=seen.has(i)})
 envelope.material.opacity=found.has(level-1)?.55:1
}
let riding=false,travel=null,train=.38,shipAngle=-.65,blend=0
const mix=T.MathUtils.lerp,forward=new T.Vector3(),target=new T.Vector3(),target2=new T.Vector3(),flight=new T.Vector3(),destination=new T.Vector3()
function reset(){
 local=null;arrival.hidden=true
 canvas.setAttribute('aria-label','Rotate the railway and tap a station to enter.')
 $('#shake').title='Ride the train'
 zoom=1;pitch=rail?.5:.72;focus=null;riding=false;travel=null;gazeX=gazeY=0
 if(line?.driving){line.start(false);canvas.classList.remove('steering');layout()}
 $('#shake').textContent=rail?'Ride':'Fly'
}
function aim(i,done){
 if(i===6)return done()
 if(local&&focus===i){arrival.hidden=true;done();return}
 stepped=!!line?.driving||!!local&&stepped
 reset();focus=i
 $('#hint').textContent='Next stop · '+workshop[i].product
 $('#shake').textContent='Map'
 const a=Math.atan2(items[i].position.x,items[i].position.z)
 const from=rail?train:shipAngle
 let delta=((a-from)%tau+tau)%tau
 if(delta>tau-.2)delta-=tau
 travel={from,to:from+delta,start:performance.now(),elapsed:0,duration:reduce?0:1.12+delta*.14,done}
 if(!reduce)ding(...(rail?[440,554,659]:[392,587,784,1175]))
}
function spin(){
 if(local||travel){const again=local&&stepped&&!reduce;reset();info();if(!again)return}
 if(riding){reset();info();return}
 riding=true;stepped=false;zoom=1
 $('#shake').textContent='Map';$('#shake').title='Return to the map'
 if(rail&&!reduce){line.start(true);canvas.classList.add('steering');layout();canvas.focus({preventScroll:true})}
 else $('#hint').textContent=rail?'Tap a passing station to stop there.':'Tap a planet to approach it.'
 ding(523,784,1047)
}
$('#home').onclick=()=>{if(local)return local.reset();reset();goal=0;info()}
$('#shake').onclick=spin
window.snowGlobe={sync,focus:aim,released:()=>{
 if(local&&!modal.open){
  arrival.hidden=false
  $('#hint').textContent=stepped?'Drag to look around · Ride returns to the train':'Drag to look around · Map returns to the railway'
 }else if(!travel&&!local&&!riding)reset()
}}

const ray=new T.Raycaster()
function hit(e){
 if(local)return local.tap(ray,e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)?focus:undefined
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
 let obj=ray.intersectObjects(pick,true)[0]?.object
 while(obj&&obj.userData.index===undefined)obj=obj.parent
 return obj?.userData.index
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:angle,p:pitch}}
canvas.onpointermove=e=>{
 if(!drag){canvas.classList.toggle('pointing',hit(e)!==undefined||!!local?.near?.(ray));return}
 if(local){
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.abs(dx)+Math.abs(dy)>6||drag.moved){
   local.move(dx,dy);drag.x=e.clientX;drag.y=e.clientY;drag.moved=true
  }
  return
 }
 if(line?.driving){
  // Lean out of the cab for a look around.
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.abs(dx)+Math.abs(dy)>6||drag.moved){drag.moved=true;gazeX=T.MathUtils.clamp(gazeX-dx*.005,-1.5,1.5);gazeY=T.MathUtils.clamp(gazeY+dy*.02,-2.4,5);drag.x=e.clientX;drag.y=e.clientY}
  return
 }
 if(riding&&Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>6){reset();info()}
 goal=angle=drag.a+(e.clientX-drag.x)*.009;pitch=T.MathUtils.clamp(drag.p+(e.clientY-drag.y)*.005,.23,1.35)
}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
 if(!drag)return
 const tap=!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8;drag=null
 if(tap&&!travel){const i=hit(e);if(local&&i==null&&!reduce)return void local.play(ray,e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);if(i===8)readNote(level-1);else if(i===7)line?.driving?line.whistle():spin();else if(i!=null)visit(i)}
}
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch')pointers.set(e.pointerId,[e.clientX,e.clientY])
 if(pointers.size===2){drag=null;pinch=distance();startZoom=zoom}
})
const pointers=new Map()
let pinch,startZoom
function distance(){const [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return
 pointers.set(e.pointerId,[e.clientX,e.clientY])
 if(local&&pointers.size===2&&pinch){
  const span=distance();local.scale(span/pinch);pinch=span;return
 }
 if(pointers.size===2&&pinch)zoom=T.MathUtils.clamp(startZoom*distance()/pinch,.7,1.65)
})
for(const name of ['pointerup','pointercancel'])canvas.addEventListener(name,e=>pointers.delete(e.pointerId))
canvas.onwheel=e=>{e.preventDefault();if(local)return local.scale(Math.exp(-e.deltaY*.001));zoom=T.MathUtils.clamp(zoom-e.deltaY*.001,.7,1.65)}
canvas.onkeydown=e=>{
 if(e.key==='Enter')return local?visit(focus):line?.docked>=0&&line.driving?arrival.onclick():nextStop()
 if(e.key==='Escape'){reset();info();return}
 if(local&&e.key.startsWith('Arrow')){
  e.preventDefault();local.move(({ArrowLeft:-36,ArrowRight:36})[e.key]||0,({ArrowUp:-30,ArrowDown:30})[e.key]||0);return
 }
 if(line?.driving){if(e.key==='ArrowRight')gazeX=Math.min(1.5,gazeX+.3);if(e.key==='ArrowLeft')gazeX=Math.max(-1.5,gazeX-.3);return}
 if(e.key==='ArrowRight')goal+=tau/6
 if(e.key==='ArrowLeft')goal-=tau/6
}
let lastFrame=0,followAngle=0,chugging=0,gazeX=0,gazeY=0,lean=0
if(line){
 line.onDock=i=>{
  arrival.hidden=i<0
  if(i>=0)arrival.textContent='Step off · '+workshop[i].product+' →'
 }
 line.onWake(()=>{gazeX=gazeY=0})
 if(reduce)line.still()
}
function draw(ms){
 requestAnimationFrame(draw)
 if(modal.open&&ms-lastFrame<100)return
 look.pace(ms,modal.open)
 const dt=Math.min(.18,(ms-lastFrame)/1000);lastFrame=ms
 const t=reduce?0:ms*.001
 if(!modal.open&&!drag&&!reduce&&focus===null){
  if(rail)train=line.move(dt,train,riding?.49:.2)
  else shipAngle+=dt*(riding?.66:.28)
 }
 const chug=!local&&!reduce&&rail&&travel?1:0
 if(chug!==chugging)window.Carols?.mood({chug:chugging=chug})
 if(travel){
  travel.elapsed=Math.max(0,(ms-travel.start)/1000)
  const k=travel.duration?Math.min(travel.elapsed/travel.duration,1):1
  const a=mix(travel.from,travel.to,k*k*(3-2*k))
  if(rail)train=a;else shipAngle=a
  if(k===1){travel=null;disembark(ms)}
 }
 if(local){
  local.draw(renderer,t,reduce?0:1-T.MathUtils.smoothstep(ms-platformTime,0,990))
  look.glow(.85)
  return
 }
 angle+=(goal-angle)*(reduce?1:1-Math.exp(-dt*7))
 const active=riding||focus!==null
 blend+=((active?1:0)-blend)*(reduce?1:1-Math.exp(-dt*4.5))
 const y=rail?1.45:0,d=fit*(rail?1.87:1.06)/zoom
 camera.position.set(d*Math.cos(pitch)*Math.sin(angle),y+d*Math.sin(pitch),d*Math.cos(pitch)*Math.cos(angle))
 target.set(0,y,0)
 if(rail){
  skyTime.value=t
  cableCars.forEach(({car,start,end,side})=>{
   car.position.lerpVectors(start,end,.5+side*.43*Math.sin(t*.47+.42))
   car.rotation.z=.064*Math.sin(t*1.7)
  })
  place(engine,train,track)
  cars.forEach((car,i)=>place(car,train-(i+1)*.276,track))
  wheels.forEach(w=>w.rotation.z=-train*34)
  if(!reduce){engine.updateMatrixWorld(true);line.scenery(dt,t,train)}
  windows.forEach((o,i)=>o.material.opacity=seen.has(i)||line.delivered(i)?.95:.15)
  const dist=fit*.39/zoom
  const a=train-Math.min(.7,dist*.047)
  const r=track+dist*.67
  flight.set(Math.sin(a)*r,2+dist*.53,Math.cos(a)*r)
  const ahead=train+(focus===null?.21:0)
  destination.set(Math.sin(ahead)*10.9,1.48,Math.cos(ahead)*10.9)
  if(line.driving){
   // Ride along just outside the viaduct, looking down the line. Speed pulls the camera back.
   lean+=(line.speed-lean)*(1-Math.exp(-dt*2.5))
   const wide=fit/(innerWidth<600?21:18.5)/zoom,back=(.52+lean*.16)*Math.min(1.2,wide)-gazeX,out=12+7*wide,shake=line.jolt*.09*Math.sin(t*50)
   flight.set(Math.sin(train-back)*out,2.4+5*wide+lean*.8+gazeY+shake,Math.cos(train-back)*out)
   destination.set(Math.sin(train+.22-gazeX*.12)*11,.9,Math.cos(train+.22-gazeX*.12)*11)
  }
 }else{
  sparks.forEach((o,i)=>o.rotation.y=t*.34+i)
  motors.forEach((o,i)=>o.rotation.y=t*(.59+i*.15))
  planets.forEach((o,i)=>o.rotation.y=t*(.09+i*.02))
  rockBelt.rotation.y=t*.045
  const radius=focus===null?3.48:2.92
  place(ship,shipAngle,radius)
  ship.position.y=.45+.3*Math.sin(shipAngle*3)
  forward.set(Math.sin(shipAngle+.34)*radius,ship.position.y,Math.cos(shipAngle+.34)*radius)
  if(focus!==null)forward.lerp(items[focus].position,travel?travel.elapsed/travel.duration||0:1)
  ship.lookAt(forward)
  trail.forEach((s,i)=>{
   const a=shipAngle-.018*(i+1)
   place(s,a,radius);s.position.y=.45+.3*Math.sin(a*3);s.scale.setScalar(1-i/32)
  })
  const a=shipAngle-(focus===null?.86:.22)
  const dist=fit*.26/zoom
  flight.set(Math.sin(a)*(3.4+dist),1.55+dist*.48,Math.cos(a)*(3.4+dist))
  destination.copy(ship.position).lerp(forward,.62)
  if(focus!==null){
   const dest=items[focus].position
   const f=travel?Math.min(1,travel.elapsed/travel.duration):1
   destination.lerp(dest,f*f)
   flight.lerp(new T.Vector3(Math.sin(shipAngle-.28)*(5+dist),dest.y+dist*.33,Math.cos(shipAngle-.28)*(5+dist)),f*f)
  }
 }
 labels.forEach((s,i)=>{
  const near=line?.driving&&line.docked!==i&&(((i+.5)*tau/6-train+.05)%tau+tau)%tau<1.02
  s.visible=blend<.24||near
  const size=rail&&near?s.getWorldPosition(target2).distanceTo(flight)*(innerWidth<600?.1:.125):(rail?5.1:2.76)*(innerWidth<600?1.23:1)
  s.scale.set(size,size*.245,1)
  // A sign slides away before it reaches the row of presents.
  s.material.opacity=line?.driving?T.MathUtils.clamp(((1-s.getWorldPosition(target2).project(camera).y)/2*innerHeight-line.roof-14)/22,0,1):1
 })
 if(line)mail.visible=!line.driving
 mail.position.y=(rail?3.35:2.65)+.16*Math.sin(t*2.3)
 dust.position.y=rail?-(t*.42)%8:0;dust.rotation.y=t*.009
 // Fly around the scenery instead of crossing through the mountain.
 const heading=Math.atan2(flight.x,flight.z)
 if(blend<.01)followAngle=angle
 followAngle+=Math.atan2(Math.sin(heading-followAngle),Math.cos(heading-followAngle))
 if(blend>.998&&!drag)angle=goal=angle+tau*Math.round((followAngle-angle)/tau)
 const az=mix(angle,followAngle,blend)
 const radius=mix(d*Math.cos(pitch),Math.hypot(flight.x,flight.z),blend)
 camera.position.set(radius*Math.sin(az),mix(camera.position.y,flight.y,blend),radius*Math.cos(az))
 target.lerp(destination,blend);camera.lookAt(target)

 // Keep the station facades upright, facing the current viewing position.
 items.forEach(stop=>{
  const dx=camera.position.x-stop.position.x,dz=camera.position.z-stop.position.z
  stop.rotation.y=Math.atan2(dx,dz)
 })
 renderer.render(scene,camera);look.glow()
}
addEventListener('resize',layout);new ResizeObserver(layout).observe($('.tray'))
layout();sync();draw(0);$('#veil').classList.add('gone')

function stationModel(stop,i){
 const p=group(stop,0,-.2,0)
 const cone=(r,h,c,x,y,z)=>mesh(p,new T.ConeGeometry(r,h,8),c,x,y,z)
 function timber(x,z,w,h,c){
  box(p,c,w,h,1,x,h/2,z)
  for(const d of [-1,1]){
   box(p,snow,w*.76,.095,1.22,x+d*w*.28,h+w*.23,z).rotation.z=-d*.72
   for(let k=0;k<2;k++)box(p,light,w*.18,.3,.055,x+d*w*.21,h*(.32+.43*k),z+.51)
  }
 }
 function fir(x,z,h){
  for(let k=0;k<3;k++){
   cone(h*(.28-k*.045),h*.54,'#125246',x,h*(.29+k*.216),z)
   cone(h*(.22-k*.041),h*.42,snow,x,h*(.39+k*.216),z)
  }
 }
 function beam(a,b,r,c){
  const delta=b.clone().sub(a)
  const m=cyl(p,c,r,delta.length())
  m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
 }
 function ferry(x,z){
  box(p,dark,1.44,.19,.53,x,.16,z)
  box(p,snow,1.27,.29,.49,x,.38,z)
  box(p,'#136458',.85,.21,.45,x,.62,z)
  for(let k=-2;k<=2;k++)box(p,light,.13,.135,.02,x+k*.22,.38,z+.25)
 }
 const v=(x,y,z)=>new T.Vector3(x,y,z)
 if(i!==5)cyl(p,'#3e95a6',2.51,.09,0,.035,0)
 if(i===0){
  // Sloping waterfront opera house and the twin brick towers behind it.
  for(const x of [-1.14,-.26]){
   box(p,'#9c4734',.74,2.39,.68,x,1.25,-1.19)
   box(p,snow,.79,.1,.73,x,2.47,-1.19)
   for(let j=0;j<3;j++)box(p,light,.11,.23,.05,x+.2*(j-1),2.12,-.835)
  }
  cyl(p,light,.2,.06,-1.14,1.68,-.84).rotation.x=Math.PI/2
  box(p,'#246181',2.85,.79,1.64,.05,.56,.14)
  for(let j=0;j<11;j++)box(p,'#90d5dd',.056,.76,.04,j*.26-1.25,.57,.98)
  box(p,snow,3.88,.16,1.28,.12,.64,1.03).rotation.z=.32
  box(p,snow,3.38,.17,1.54,.08,1.15,-.08).rotation.z=.105
  box(p,snow,1.17,.15,1.04,.8,1.51,-.15).rotation.z=-.17
  fir(1.71,-.91,2.26)
 }else if(i===1){
  box(p,'#596f74',2.72,1.48,1.13,0,.97,-.71)
  for(const x of [-1,0,1]){
   const h=x===0?2.55:1.91
   box(p,'#66777d',.68,h,.77,x,h/2,-.32)
   cone(.59,x===0?1.47:.96,'#206456',x,h+(x===0?.7:.46),-.32)
   box(p,light,.16,.78,.04,x,1.34,.081)
  }
  cyl(p,light,.31,.065,0,2.06,.09).rotation.x=Math.PI/2
  box(p,'#693626',4.1,.21,.86,0,.46,1.1)
  for(const x of [-1.26,1.26]){
   for(const z of [.71,1.49])box(p,red,.16,1.61,.17,x,.85,z)
   box(p,red,.26,.19,1.32,x,1.65,1.1)
   box(p,snow,.3,.09,1.38,x,1.79,1.1)
  }
  for(const z of [.72,1.48])box(p,red,4,.13,.11,0,.86,z)
 }else if(i===2){
  const paint=['#b9342b','#f4b944','#f9e0a3','#b85829','#942636']
  paint.forEach((c,j)=>timber((j-2)*.79,-.32,.77,1.59+(j%3)*.24,c))
  box(p,'#75442b',4.1,.29,.52,0,.22,.52)
  ferry(.5,1.38)
 }else if(i===3){
  const green='#278875'
  fir(-1.72,-.52,2.8);fir(.13,-1.11,3.2);fir(1.79,-.67,2.1)
  for(const x of [-1.21,1.21]){
   for(const dx of [-.23,.23]){
    box(p,green,.17,2.57,.41,x+dx,1.37,.39)
    cone(.16,.57,green,x+dx,2.89,.39)
   }
   box(p,green,.56,.17,.41,x,2.32,.39)
  }
  box(p,green,4.4,.23,.67,0,.81,.39)
  for(let j=-6;j<6;j++){
   const y=k=>1.46+k*k*.03
   beam(v(j*.2,y(j),.7),v((j+1)*.2,y(j+1),.7),.047,green)
   box(p,green,.036,y(j)-.89,.04,j*.2,(y(j)+.89)/2,.7)
  }
  box(p,red,1,.41,.42,-.22,1.12,.51)
  box(p,light,.78,.19,.05,-.22,1.16,.73)
  const wreath=ring(p,green,.102,.037,1.12);wreath.position.set(.21,1.12,.76);wreath.rotation.x=0
 }else if(i===4){
  fir(-1.39,-.43,2.02);fir(1.57,-.43,2.34)
  for(const d of [-1,1])beam(v(d*.71,.1,0),v(-d*.19,2.84,0),.105,snow)
  cyl(p,snow,.09,3.97,0,2,0)
  cone(1.03,.53,snow,0,2.81,0).rotation.x=Math.PI
  cyl(p,light,.87,.24,0,3.11,0)
  cone(1.09,.39,'#ff693a',0,3.42,0)
  ball(p,light,.098,0,4,0)
  ferry(-.57,1.37)
 }else{
  box(p,'#a75842',2.93,1.75,.91,0,.94,-.83)
  for(const x of [-1.18,0,1.18]){
   const h=x?1.85:2.6
   cyl(p,'#b06b48',.46,h,x,h/2,-.46)
   cone(.66,1.09,'#248474',x,h+.54,-.46)
   for(let j=0;j<3;j++)box(p,light,.15,.22,.07,x,.54+j*.52,.014)
  }
  for(const d of [-1,1])timber(d*1.21,.86,1,.81,'#8d4230')
  fir(0,1.14,2.06)
  for(let j=0;j<12;j++)ball(p,j%2?light:red,.075,.35*Math.sin(j*2),.42+j*.115,1.47)
 }
}

preparePostcards(renderer,items,true)
shadows(renderer,scene,sun,{reach:15.5,center:[0,1,0]})
