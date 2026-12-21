import * as T from './vendor/three.module.min.js'
const rail=level===2,canvas=$('#globe'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.1,200)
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
function clickable(p,i){p.userData.index=i;pick.push(p)}
function mark(p,i,y){
 const s=sprite(p,c=>{c.fillStyle='#102033';c.beginPath();c.arc(192,192,177,0,tau);c.fill();c.lineWidth=12;c.strokeStyle='#ffdf9b';c.stroke();c.fillStyle='#fff4ce';c.font='bold 215px Georgia';c.textAlign='center';c.fillText(i+1,192,263)},.72,.72,0,y,0)
 s.material.depthTest=false;s.renderOrder=6;labels.push(s)
}
function place(o,a,r){o.position.x=Math.sin(a)*r;o.position.z=Math.cos(a)*r;o.rotation.y=a}
const engine=group(orbit),steam=[]
if(rail){
 cyl(root,'#561c21',6.45,.9,0,-.69);cyl(root,'#873737',6.55,.45,0,-.55)
 for(const y of [-1.08,-.79,-.33,-.16])ring(root,gold,6.48,.075,y)
 cyl(root,snow,6.5,.23,0,-.12)
 for(let i=0;i<100;i++){
  const a=i*tau/100,o=group(root);place(o,a,4.92)
  box(o,'#744334',.18,.1,1.15,0,.04)
  if(i%2===0)ball(o,light,.066,0,-.57,1.65)
 }
 for(const r of [4.59,5.24])ring(root,gold,r,.065,.15)
 for(let j=0;j<9;j++){
  const tree=group(root);place(tree,j*2.4,j?2.65:0)
  const u=j?.36+(j%3)*.08:1
  tree.scale.setScalar(u)
  cyl(tree,'#87472f',.32,1,0,.5)
  for(let i=0;i<4;i++){
   const r=2-i*.38,y=1.65+i*.97
   mesh(tree,new T.ConeGeometry(r,2.6,14),i%2?'#146053':'#104236',0,y)
   mesh(tree,new T.ConeGeometry(r*.82,2.2,14),snow,0,y+.33)
   if(!j)for(let k=0;k<14;k++){
    const a=k*tau/14+i
    ball(tree,k%2?light:red,.115,r*.92*Math.sin(a),y-1.02,r*.92*Math.cos(a))
   }
  }
 }
 const star=new T.Shape()
 for(let i=0;i<=10;i++){let r=i%2?.26:.61;star[i?'lineTo':'moveTo'](Math.sin(i*Math.PI/5)*r,Math.cos(i*Math.PI/5)*r)}
 mesh(root,new T.ExtrudeGeometry(star,{depth:.14,bevelSize:.035,bevelThickness:.04}),lit('#ffdc65'),0,6.21)
 halo(root,2.8,0,6.2,0,'#ffbd46')
 place(engine,0,4.92)
 box(engine,red,2.95,.35,1.28,0,.83)
 box(engine,'#17675e',1,1.55,1.24,-.87,1.73)
 box(engine,dark,1.24,.18,1.51,-.87,2.53)
 box(engine,light,.65,.61,1.26,-.87,1.92)
 cyl(engine,red,.59,1.74,.41,1.51).rotation.z=Math.PI/2
 for(const x of [-.32,.56,1.26])cyl(engine,gold,.62,.09,x,1.51).rotation.z=Math.PI/2
 cyl(engine,dark,.23,.8,.82,2.31);cyl(engine,gold,.31,.16,.82,2.72)
 ball(engine,light,.23,1.35,1.53);halo(engine,1.7,1.58,1.55,0,'#ffbd48')
 for(let i=0;i<8;i++)steam.push(ball(engine,new T.MeshBasicMaterial({color:0xfff5e7,transparent:true,depthWrite:false}),.25))
 clickable(engine,7)
}else{
 const core=ball(root,lit('#ffdf89'),1.2);halo(root,6,0,0,0,'#ffb453')
 const lamp=new T.PointLight(0xffbb64,46,12);root.add(lamp)
 for(let i=0;i<3;i++){const o=ring(root,gold,1.64+i*.35,.029,0);o.rotation.set(i*.7,.42+i,.6);sparks.push(o)}
 ring(root,gold,6.4,.035,0);ring(root,gold,6.65,.014,0)
 for(let i=0;i<96;i++){const o=group(root);place(o,i*tau/96,6.5);box(o,gold,.022,.035,i%4?.12:.37)}
 clickable(core,7)
}
for(let i=0;i<6;i++){
 const o=group(orbit),color=palette[i]
 place(o,rail?(i+1)*tau/7:i*tau/6+.28,rail?4.92:4.82)
 items.push(o);clickable(o,i)
 if(rail){
  box(o,dark,2.72,.22,1.38,0,.83)
  box(o,gold,2.78,.09,1.4,0,.98)
  const parcel=group(o,0,1.01)
  box(parcel,color,1.76,1.24,1.34,0,.63)
  box(parcel,color,1.87,.24,1.43,0,1.26)
  box(parcel,gold,.25,1.42,1.45,0,.71);box(parcel,gold,1.9,1.42,.23,0,.71)
  for(const side of [-1,1]){
   const bow=mesh(parcel,new T.TorusGeometry(.27,.07,10,24),gold,side*.27,1.59);bow.scale.y=.62;bow.rotation.z=side*.48
  }
  mark(o,i,3.22)
 }else{
  o.position.y=Math.sin(i*2.1)*.65
  const p=group(o);p.rotation.z=(i-2)*.21
  const r=[1.12,.94,1.17,1.03,.85,1.08][i]
  const surface=ball(p,color,r)
  const tex=document.createElement('canvas');tex.width=512;tex.height=256
  const c=tex.getContext('2d');c.fillStyle=color;c.fillRect(0,0,512,256)
  for(let k=0;k<42;k++){
   c.fillStyle=k%2?'#fff6b736':'#1d174421';c.beginPath()
   for(let x=0;x<=512;x+=4)c.lineTo(x,k*6+Math.sin(x*tau/512*3+k*.2)*9)
   c.lineTo(512,k*6+6);c.lineTo(0,k*6+6);c.fill()
  }
  surface.material.color.set('white');surface.material.map=new T.CanvasTexture(tex);surface.material.map.colorSpace=T.SRGBColorSpace
  if(i%2===0){ring(p,gold,r+.37,.065,0);ring(p,light,r+.55,.022,0)}
  else for(let j=0;j<=i/2;j++)ball(p,snow,.17,.9+j*.28,.86-j*.45,.47)
  mark(o,i,1.85)
  const link=mesh(orbit, new T.CylinderGeometry(.035,.035,o.position.length(),8),light)
  link.position.copy(o.position).multiplyScalar(.5);link.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),o.position.clone().normalize());links.push(link)
 }
}
if(rail)for(const o of [engine,...items])for(const x of [-.88,.88])for(const z of [-.69,.69]){
 const wheel=group(o,x,.52,z);wheels.push(wheel)
 cyl(wheel,dark,.36,.16).rotation.x=Math.PI/2
 cyl(wheel,gold,.24,.19).rotation.x=Math.PI/2
 box(wheel,red,.4,.08,.22)
}
const mail=group(root,rail?-3.45:0,rail?1:2.65,rail?2.4:0)
const envelope=sprite(mail,c=>{
 c.fillStyle='#ffedc3';c.fillRect(8,8,368,236);c.strokeStyle='#96322d';c.lineWidth=12;c.strokeRect(8,8,368,236)
 c.beginPath();c.moveTo(8,8);c.lineTo(192,144);c.lineTo(376,8);c.stroke();c.fillStyle='#b32424';c.beginPath();c.arc(192,136,37,0,tau);c.fill()
},1.23,.81,0,0,0)
clickable(mail,8)
const points=new T.BufferGeometry(),coords=[]
for(let i=0;i<1900;i++)coords.push((Math.random()-.5)*55,(Math.random()-.5)*45,(Math.random()-.5)*48)
points.setAttribute('position',new T.Float32BufferAttribute(coords,3))
const dust=new T.Points(points,new T.PointsMaterial({size:rail?.064:.048,color:0xfff3cf,transparent:true,opacity:.8}));scene.add(dust)
let angle=0,goal=0,pitch=rail?.52:.78,zoom=1,fit,wind=0,wait=0,drag=null,focus=null
function layout(){
 const W=innerWidth,H=innerHeight,sec=$('section').getBoundingClientRect(),tray=$('.tray').getBoundingClientRect()
 const left=W>820?tray.right:0,top=W>820?0:sec.bottom,height=W>820?H:Math.max(H*.3,tray.top-top)
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(W,H,false)
 camera.aspect=W/H;camera.setViewOffset(W,H,-left/2,H/2-top-height/2,W,H)
 fit=Math.max(8.25*H/(W-left),7.15*H/height)/Math.tan(camera.fov*Math.PI/360)
 document.documentElement.style.setProperty('--cx',(W+left)*50/W+'%')
}
function sync(){
 labels.forEach((s,i)=>{s.material.color.set(seen.has(i)?'#58ff90':'white');if(links[i])links[i].visible=seen.has(i)})
 envelope.material.opacity=found.has(level-1)?.55:1
}
function reset(){zoom=1;pitch=rail?.52:.78;wind=0;focus=null}
function aim(i,done){
 if(i===6)return done()
 reset();focus=i;goal=-Math.atan2(items[i].position.x,items[i].position.z)
 goal+=tau*Math.round((angle-goal)/tau)
 zoom=1.38;clearTimeout(wait);wait=setTimeout(done,reduce?0:520)
}
function spin(){reset();goal=angle+(rail?tau/7:tau/3);wind=reduce?0:1;ding(523,784,1047)}
$('#home').onclick=()=>{reset();goal=0}
$('#shake').onclick=spin
window.snowGlobe={sync,focus:aim,released:reset}
const ray=new T.Raycaster()
function hit(e){
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
 let obj=ray.intersectObjects(pick,true)[0]?.object
 while(obj&&obj.userData.index===undefined)obj=obj.parent
 return obj?.userData.index
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:angle,p:pitch};wind=0}
canvas.onpointermove=e=>{
 if(!drag){canvas.classList.toggle('pointing',hit(e)!==undefined);return}
 goal=angle=drag.a+(e.clientX-drag.x)*.009;pitch=T.MathUtils.clamp(drag.p+(e.clientY-drag.y)*.005,.23,1.35)
}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
 if(!drag)return
 const tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8;drag=null
 if(tap){const i=hit(e);if(i===8)readNote(level-1);else if(i===7)spin();else if(i!=null)visit(i)}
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
 if(pointers.size===2&&pinch)zoom=T.MathUtils.clamp(startZoom*distance()/pinch,.7,1.65)
})
for(const name of ['pointerup','pointercancel'])canvas.addEventListener(name,e=>pointers.delete(e.pointerId))
canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom-e.deltaY*.001,.7,1.65)}
canvas.onkeydown=e=>{if(e.key==='Enter')nextStop();if(e.key==='ArrowRight')spin();if(e.key==='ArrowLeft')goal-=tau/(rail?7:6)}
let lastFrame=0
function draw(ms){
 requestAnimationFrame(draw)
 const dt=Math.min(.05,(ms-lastFrame)/1000);lastFrame=ms
 const t=reduce?0:ms*.001
 if(!reduce&&!modal.open&&!drag&&focus===null){goal+=dt*((rail?.078:.04)+wind*1.8);wind*=Math.exp(-dt*1.5)}
 angle+=(goal-angle)*(reduce?1:1-Math.exp(-dt*7))
 orbit.rotation.y=angle
 wheels.forEach(w=>w.rotation.z=-angle*13)
 steam.forEach((s,i)=>{let f=(t*.7+i/8)%1;s.position.set(.82-f,2.86+f*1.85,0);s.scale.setScalar(.47+f);s.material.opacity=.66*(1-f)})
 sparks.forEach((o,i)=>o.rotation.y=t*.34+i)
 mail.position.y=(rail?2.55:2.65)+.16*Math.sin(t*2.3)
 dust.position.y=rail?-(t*.42)%8:0;dust.rotation.y=t*.009
 const y=rail?1.36:0,d=fit/zoom
 camera.position.set(0,y+d*Math.sin(pitch),d*Math.cos(pitch));camera.lookAt(0,y,0)
 renderer.render(scene,camera)
}
addEventListener('resize',layout);new ResizeObserver(layout).observe($('.tray'))
layout();sync();draw(0);$('#veil').classList.add('gone')
