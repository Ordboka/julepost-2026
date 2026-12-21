import {destination} from './destinations.js'
import {preparePostcards} from './postcards.js'
import * as T from './vendor/three.module.min.js'
import land from './coasts.js'
import {film} from './film.js'
import {fireworks} from './fireworks.js'
import {skies} from './skies.js'
const canvas=$('#globe'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,190)
const look=film(renderer,{strength:.75,onChange:()=>layout()})
const tau=Math.PI*2,rad=Math.PI/180,R=6,up=new T.Vector3(0,1,0),pick=[],labels=[],presents=[],lanterns=[]
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function geo(lat,lon){return vec(Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.cos(lon*rad))}
const nodes=stops.map(s=>geo(s.lat,s.lon))
function arc(a,b,t){
 const d=a.angleTo(b)
 if(d<.0001)return a.clone()
 return a.clone().multiplyScalar(Math.sin(d*(1-t))).addScaledVector(b,Math.sin(d*t)).normalize()
}
function group(p,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);p.add(o);return o}
const root=group(scene),gold='#ffbc48',snow='#fff4da',red='#c31c31',fir='#155241',ink='#241d38'
const lit=color=>new T.MeshBasicMaterial({color})
const light=lit('#fff1a3')
const materials=new Map()
function mesh(p,g,c,x=0,y=0,z=0){
 if(!c.isMaterial&&!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.65}))
 const o=new T.Mesh(g,c.isMaterial?c:materials.get(c));p.add(o);o.position.set(x,y,z);return o
}
const globeGeo=new T.SphereGeometry(1,14,10),cube=new T.BoxGeometry()
function ball(p,c,r,...pos){const o=mesh(p,globeGeo,c,...pos);o.scale.setScalar(r);return o}
function box(p,c,w,h,d,...pos){const o=mesh(p,cube,c,...pos);o.scale.set(w,h,d);return o}
const cone=(p,c,r,h,...pos)=>mesh(p,new T.ConeGeometry(r,h,9),c,...pos)
const disk=(p,c,r,h,...pos)=>mesh(p,new T.CylinderGeometry(r,r*1.04,h,40),c,...pos)
function rod(p,c,a,b,r){
 const delta=b.clone().sub(a),o=disk(p,c,r,delta.length())
 o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(up,delta.normalize());return o
}
function thread(p,c,pts,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,r,6),c)}
function paint(w,h,fn){
 const a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;return tex
}
function sprite(p,map,w,h,x,y,z){
 const o=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
 o.position.set(x,y,z);o.scale.set(w,h,1);p.add(o);return o
}
const glow=paint(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fffcd8');g.addColorStop(.24,'#ffca6b99');g.addColorStop(1,'#ffad4300')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
function hot(p,x,y,z,size){return sprite(p,glow,size,size,x,y,z)}
function clickable(o,i){o.userData.stop=i;pick.push(o)}
let seed=1225
function random(){seed=seed*16807%2147483647;return seed/2147483647}
// Equirectangular coastlines with latitude bands, gilded shoreline and pinprick lights.
const map=paint(3072,1536,(c,w,h)=>{
 const gradient=(colors)=>{const g=c.createLinearGradient(0,0,0,h);colors.forEach(([s,v])=>g.addColorStop(s,v));return g}
 c.fillStyle=gradient([[0,'#cceefa'],[.2,'#174973'],[.51,'#0b4161'],[.8,'#183963'],[1,'#bdefff']]);c.fillRect(0,0,w,h)
 c.strokeStyle='#9fdef731';c.lineWidth=1
 for(let i=0;i<24;i++){c.beginPath();c.moveTo(i*w/24,0);c.lineTo(i*w/24,h);c.moveTo(0,i*h/12);c.lineTo(w,i*h/12);c.stroke()}
 c.beginPath()
 for(const polygon of land){
  polygon.forEach(([lon,lat],i)=>c[i?'lineTo':'moveTo']((180+lon)*w/360,(90-lat)*h/180));c.closePath()
 }
 c.strokeStyle='#59c6cc55';c.lineWidth=9;c.stroke()
 c.fillStyle=gradient([[0,'#effafe'],[.16,'#cbe7d6'],[.23,'#479678'],[.32,'#658e5c'],[.37,'#e3af62'],[.49,'#36865c'],[.63,'#bc9156'],[.75,'#3a916f'],[.87,'#edfbff'],[1,'#edfbff']])
 c.fill();c.strokeStyle='#ffe6a4';c.lineWidth=1.7;c.stroke();c.clip()
 for(let i=0;i<36000;i++){
  const x=random()*w,y=random()*h
  c.fillStyle=i%2?'#fffeda14':'#092b4718';c.fillRect(x,y,random()*9,random()*5)
 }
 for(let i=0;i<4100;i++){
  const x=random()*w,y=280+random()*790;c.fillStyle='#ffec90';c.fillRect(x,y,2,2)
 }
})
const earth=mesh(root,new T.SphereGeometry(R,112,72),new T.MeshStandardMaterial({map,roughness:.88}))
earth.rotation.y=-Math.PI/2
const halo=mesh(root,new T.SphereGeometry(R+.11,80,64),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:'varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=1.-max(0.,dot(normalize(-p.xyz),normalize(normalMatrix*normal)));gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying float edge;void main(){gl_FragColor=vec4(.35,.86,1.,pow(edge,3.)*.77);}'
}))
// A soft green curtain on the night sky, fixed beyond the flight path.
const aurora=new T.ShaderMaterial({
 side:T.BackSide,transparent:true,depthWrite:false,uniforms:{time:{value:0}},
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform float time;
 void main(){
  vec3 n=normalize(v);float x=atan(n.x,-n.z);
  float d=n.y+.14+.085*sin(11.*x+time*.3)+.03*sin(24.*x-time*.25);
  float glow=smoothstep(-.045,.015,d)*exp(-max(d,0.)*9.);
  float streak=.65+.17*sin(128.*x+time*.6)+.15*sin(33.*x-time*.34);
  gl_FragColor=vec4(mix(vec3(.19,1.,.68),vec3(.43,.36,.92),smoothstep(0.,.2,d)),glow*streak*.55);
 }`
})
mesh(scene,new T.SphereGeometry(85,48,40),aurora).renderOrder=-4
const key=new T.DirectionalLight(0xffe6c2,2.06);scene.add(key,new T.HemisphereLight(0xfff7ec,0x9faede,1.62))
const stars=[]
for(let i=0;i<3400;i++){
 const v=geo(Math.asin(random()*2-1)/rad,random()*360).multiplyScalar(42+random()*38)
 stars.push(v.x,v.y,v.z)
}
const glitter=new T.BufferGeometry();glitter.setAttribute('position',new T.Float32BufferAttribute(stars,3))
scene.add(new T.Points(glitter,new T.PointsMaterial({size:1.7,sizeAttenuation:false,color:0xffedcb})))
for(let j=0;j<6;j++){
 const points=[]
 for(let k=0;k<=60;k++)points.push(arc(nodes[j],nodes[(j+1)%6],k/60).multiplyScalar(R+.1+.31*Math.sin(k*Math.PI/60)))
 const line=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineDashedMaterial({color:0xffdc80,dashSize:.115,gapSize:.1}))
 line.computeLineDistances();root.add(line)
}

function present(p,x,y,z,c){
 const g=group(p,x,y,z)
 box(g,c,.24,.23,.24);box(g,gold,.055,.24,.25);box(g,gold,.25,.24,.05)
 for(const d of [-1,1])mesh(g,new T.TorusGeometry(.05,.013,6,12),gold,.05*d,.15,0).rotation.z=d*.4
 return g
}
function tree(p,x,z,h){
 const o=group(p,x,0,z);o.scale.setScalar(h)
 for(let i=0;i<3;i++){
  cone(o,fir,.32-i*.055,.56,0,.28+i*.23,0)
  cone(o,snow,.26-i*.05,.46,0,.36+i*.23,0)
 }
 ball(o,light,.055,0,1.02,0)
}
function house(p,x,z,c,h){
 const o=group(p,x,0,z)
 box(o,c,.47,h,.52,0,h/2,0)
 for(const d of [-1,1]){
  box(o,snow,.4,.065,.64,d*.133,h+.13,0).rotation.z=-d*.77
  box(o,light,.085,.13,.03,d*.12,h*.63,.26)
 }
 box(o,ink,.115,.21,.03,0,.105,.26)
}
function palm(p,x,z){
 const o=group(p,x,0,z)
 rod(o,'#834d2e',vec(),vec(.11,.9,0),.052)
 for(let i=0;i<7;i++){
  const a=i*tau/7,l=ball(o,i%2?'#4aab49':'#13754b',1,.11+.21*Math.sin(a),.89,.21*Math.cos(a))
  l.scale.set(.09,.06,.39);l.rotation.order='YXZ';l.rotation.y=a;l.rotation.x=i%2?.4:-.05
 }
}
const islands=[]
nodes.forEach((v,i)=>{
 const land=group(root);land.position.copy(v).multiplyScalar(R+.015)
 land.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(up.clone().cross(v).normalize(),v,v.clone().cross(up.clone().cross(v)).normalize()))
 islands.push(land);clickable(land,i)
 disk(land,gold,1.12,.11,0,-.04,0)
 disk(land,['#d6ae8a','#b76841','#68ac61','#61babc','#b5a36b','#daa14e'][i],1.1,.1,0,.035,0)
 const o=group(land,0,.09,0)
 if(i===0){
  // Arcaded market square, paired slate spires and a tree of lights.
  box(o,'#bc4c37',1.72,.75,.4,0,.39,-.35)
  box(o,ink,1.81,.09,.5,0,.79,-.35)
  for(const d of [-1,1]){
   box(o,'#b74e3b',.29,.96,.46,d*.66,.49,-.35)
   cone(o,ink,.24,.55,d*.66,1.23,-.35)
   ball(o,light,.035,d*.66,1.52,-.35)
   box(o,'#be573b',.25,.7,.83,d*.8,.36,.21)
   box(o,ink,.29,.08,.87,d*.8,.75,.21)
   box(o,red,.34,.21,.32,d*.48,.13,.41)
   box(o,gold,.4,.07,.37,d*.48,.26,.41)
  }
  for(let j=-4;j<=4;j++){
   box(o,light,.085,.13,.04,j*.18,.61,-.105)
   box(o,ink,.117,.21,.04,j*.18,.11,-.105)
   ball(o,ink,.059,j*.18,.21,-.105)
  }
  cone(o,fir,.32,.93,0,.47,.2)
  for(let j=0;j<28;j++){
   const r=.32-j*.01
   ball(o,light,.026,r*Math.sin(j),.09+j*.029,.2+r*Math.cos(j))
  }
  hot(o,0,.99,.2,.46)
  ball(o,light,.075,0,.99,.2)

 }else if(i===1){
  for(let j=0;j<4;j++)cone(o,'#a34f32',.44,.88+Math.sin(j)*.29,j*.38-.57,.35,-.54)
  for(let k=0;k<2;k++){
   const church=group(o);church.rotation.y=Math.PI/2*k
   box(church,'#b45741',.46,.63,1.42,0,.32,0)
   for(let j=0;j<3;j++)box(church,'#e89b70',.49,.045,1.44,0,.15+j*.22,0)
   for(const d of [-1,1])for(let j=-1;j<=1;j++)box(church,ink,.044,.099,.02,j*.124,.46,d*.72)
  }
  for(let k=0;k<14;k++)ball(o,light,.043,.91*Math.sin(k),.12,.91*Math.cos(k))
 }else if(i===2){
  palm(o,-.77,-.22);palm(o,.72,-.25)
  const wheel=group(o,0,.78,.1);lanterns.push(wheel)
  disk(wheel,red,.61,.08).rotation.x=Math.PI/2
  for(let j=0;j<12;j++){
   const a=j*tau/12
   const petal=ball(wheel,lit(j%2?'#ffdf5b':'#57efcf'),1,.32*Math.sin(a),.32*Math.cos(a),.07)
   petal.scale.set(.065,.24,.046);petal.rotation.z=-a
   ball(wheel,light,.043,.57*Math.sin(a),.57*Math.cos(a),.08)
  }
  hot(wheel,0,0,.16,.51)
 }else if(i===3){
  disk(o,'#e7b963',.74,.12,-.18,.04,.04)
  for(let j=0;j<4;j++){
   const shell=cone(o,snow,.33,1-j*.12,(j-1.8)*.31,.47-j*.055,.18)
   shell.rotation.z=.54
  }
  const arcPts=[]
  for(let j=0;j<=16;j++)arcPts.push(vec((j-8)*.103,.34+.64*Math.sin(j*Math.PI/16),-.45))
  thread(o,ink,arcPts,.049)
  box(o,ink,1.8,.07,.13,0,.29,-.45)
  for(let j=2;j<16;j+=2)rod(o,gold,arcPts[j],vec(arcPts[j].x,.3,-.45),.018)
  palm(o,.78,.03)
 }else if(i===4){
  // High snowy ridges behind the glass tower and hillside cableway.
  for(let j=-2;j<=2;j++){
   const h=1.29+.29*Math.cos(j*2.3)
   cone(o,'#986b87',.42,h,j*.32,h/2,-.42)
   cone(o,snow,.18,h*.42,j*.32,h*.8,-.42)
  }
  const hill=ball(o,'#64744c',.46,-.48,.07,.12)
  hill.scale.set(.51,.48,.48)
  for(let j=0;j<4;j++){
   const h=[.43,1.18,.62,.35][j]
   box(o,'#297d9b',.18,h,.23,.06+j*.21,h/2,.15)
   for(let k=1;k<h*10;k++)box(o,'#9ddce0',.182,.024,.24,.06+j*.21,k*.095,.15)
  }
  rod(o,ink,vec(-.77,.24,.32),vec(-.77,1.03,.32),.027)
  rod(o,ink,vec(-.77,1.03,.32),vec(.7,.53,.44),.013)
  box(o,red,.27,.24,.19,-.31,.69,.36)
  box(o,light,.28,.095,.2,-.31,.723,.36)

 }else{
  for(let j=0;j<3;j++){
   const x=(j-1)*.56
   box(o,['#ef8151','#ffc547','#23938c'][j],.52,.6,.58,x,.3,-.21)
   box(o,'#a24336',.56,.08,.62,x,.62,-.21)
   box(o,ink,.18,.36,.05,x,.18,.095)
  }
  for(let k=0;k<9;k++)box(o,[red,light,'#13b39a','#d1489a'][k%4],.145,.2,.035,(k-4)*.19,.82+.018*(k-4)**2,.15)
  for(let j=-1;j<=1;j++){
   ball(o,red,.14,j*.33,.17,.56)
   for(const d of [-1,1])box(o,fir,.067,.17,.05,j*.33+d*.05,.35,.56).rotation.z=-d*.52
  }
 }
 const label=sprite(land,paint(512,116,c=>{
  c.fillStyle='#651933';c.strokeStyle='#ffcf77';c.lineWidth=7;c.beginPath();c.roundRect(5,5,502,106,52);c.fill();c.stroke()
  c.fillStyle='#fff2ce';c.font='bold 65px Georgia';c.textAlign='center';c.fillText(people[i].product,256,79,440)
 }),2.68,.61,0,2.03,0)
 label.material.depthTest=false;label.renderOrder=5;labels.push(label)
 presents.push(present(o,0,.13,.83,red))
})

// Local +X follows the team. Local +Y always points away from Earth.
const team=group(root),deer=[],legs=[]
clickable(team,7)
const sled=group(team,-.79,0,0)
for(const d of [-1,1]){
 const z=.255*d
 thread(sled,gold,[vec(-.72,-.29,z),vec(-.55,-.35,z),vec(.56,-.35,z),vec(.74,-.21,z),vec(.68,-.12,z)],.039)
 for(const x of [-.36,.35])box(sled,gold,.06,.26,.06,x,-.21,z)
 box(sled,red,1.19,.36,.07,0,.035,z)
 thread(sled,gold,[vec(-.62,.42,z),vec(-.36,.25,z),vec(.26,.21,z),vec(.62,.28,z)],.046)
 box(sled,gold,.94,.036,.08,0,.02,z)
}
box(sled,red,1.2,.13,.53,0,-.105,0)
box(sled,red,.12,.56,.55,-.54,.14,0)
box(sled,red,.13,.45,.54,.53,.06,0)
present(sled,-.34,.41,0,'#06a067');present(sled,-.16,.33,-.17,'#a33687')
ball(sled,red,.25,.16,.29,0)
ball(sled,'#ed9f71',.195,.16,.63,0)
ball(sled,snow,.174,.27,.55,0)
ball(sled,'#ffc192',.071,.362,.65,0)
cone(sled,red,.222,.4,.11,.91,0).rotation.z=.3
disk(sled,snow,.214,.076,.155,.756,0)
ball(sled,snow,.076,.05,1.102,0)
for(const d of [-1,1]){
 ball(sled,ink,.021,.301,.68,d*.115)
 rod(sled,red,vec(.14,.4,d*.2),vec(.45,.37,d*.22),.071)
 ball(sled,fir,.083,.46,.37,d*.22)
 const o=group(team,d===1?.88:.68,.075,d*.36);deer.push(o)
 const coat='#a65b2c'
 const body=ball(o,coat,.2);body.scale.x=.355
 ball(o,snow,.086,-.344,.07,0)
 rod(o,coat,vec(.19,0,0),vec(.34,.36,0),.108)
 ball(o,coat,.165,.38,.37,0)
 ball(o,coat,.108,.51,.33,0)
 ball(o,lit('#ff3434'),.061,.615,.35,0)
 if(d===1)hot(o,.646,.35,0,.32)
 for(const side of [-1,1]){
  ball(o,ink,.026,.443,.409,side*.137)
  const a=vec(.32,.48,side*.087),b=vec(.17,.76,side*.18)
  rod(o,'#673321',a,b,.024)
  rod(o,'#673321',a.clone().lerp(b,.47),vec(.39,.74,side*.167),.022)
  for(const x of [-.21,.21]){
   const leg=group(o,x,-.08,side*.091)
   leg.name=String(x*7+side+d);legs.push({leg,phase:x*7+side+d})
   box(leg,coat,.067,.33,.069,0,-.158)
   box(leg,ink,.084,.085,.08,.012,-.337)
  }
 }
 ball(o,light,.045,.31,.18,.098)
 thread(team,gold,[vec(-.33,.37,d*.22),vec(.07,.15,d*.27),vec(o.position.x+.2,.26,d*.38)],.014)
}
const sparkles=[]
for(let i=0;i<44;i++)sparkles.push(ball(team,i%3?light:lit('#ffbe39'),.025,-1.42-random()*1.7,random()*.24-.32,random()*.46-.23))
const mail=group(root)
mail.position.copy(geo(27,-23)).multiplyScalar(6.75)
const envelope=sprite(mail,paint(256,160,c=>{
 c.fillStyle='#ffedc3';c.fillRect(4,4,248,152);c.lineWidth=10;c.strokeStyle='#942236';c.strokeRect(5,5,246,150)
 c.beginPath();c.moveTo(4,4);c.lineTo(128,95);c.lineTo(252,4);c.stroke()
 c.fillStyle='#b61531';c.beginPath();c.arc(128,90,23,0,tau);c.fill()
}),1.05,.66,0,0,0)
clickable(mail,8)

// Eighteen stars wait along the route for anyone who takes the reins.
const starShape=new T.Shape()
for(let k=0;k<10;k++){const r=k%2?.075:.17,a=k*Math.PI/5;starShape[k?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}
const starGeo=new T.ExtrudeGeometry(starShape,{depth:.05,bevelEnabled:false}).center(),starField=group(root),catchable=[]
starField.visible=false
for(let j=0;j<6;j++)for(let k=0;k<3;k++){
 const a=nodes[j],b=nodes[(j+1)%6],p=arc(a,b,.24+k*.26),side=a.clone().cross(b).normalize()
 p.addScaledVector(side,.13*Math.sin(j*2.1+k*2.4)).normalize()
 const o=group(starField);o.position.copy(p).multiplyScalar(R+1.29);mesh(o,starGeo,light);hot(o,0,0,-.02,.85)
 catchable.push({o,p,got:false})
}
const sparks=fireworks(root,{max:3400,size:.12}),buffer=new T.Vector2()
const air=skies({root,group,mesh,ball,box,cone,disk,rod,vec,geo,arc,nodes,islands,present,earth,land,R,sparks,lit,say})
air.changed=()=>{sync();gift.lastChild.textContent=air.delivered.size+' / 6'}
let reins=null,glide=null
let middle=0,horizon=0,fit,width,zoom=1,lon=7,lat=29,drag=null,travel=null,tour=false,arrived=-1,wait=0
let position=geo(4,4),heading=geo(0,94),last=0
const ray=new T.Raycaster()
const locations=new Map()
let local=null,entryTime=0
// A copy of the sleigh for the scenes to send across their own sky.
function rider(){const o=team.clone();o.scale.setScalar(1);o.quaternion.identity();o.visible=true;return o}
function landAt(i,ms){
 reinsButton.hidden=true
 if(!locations.has(i))locations.set(i,destination(i,{group,box,ball,cone,disk,rod,thread,hot,vec,lit,light,ink,snow,gold,red,fir,present,palm,random,mesh,rider}))
 local=locations.get(i);local.reset();entryTime=ms
 if(!reduce)canvas.animate([{opacity:.22},{opacity:1}],{duration:410,easing:'ease-out'})
 layout()
 $('#hint').textContent=reduce?'Drag to look around · Tap the guide or gifts':'Tap to drop presents, or tap the sky! '+(local.hint||'')
 $('#home').title='Reset view'
 $('#shake').title='Return to Earth'
 canvas.setAttribute('aria-label','Explore the scene. Drag to look around, zoom, or press Enter to meet your guide.')
}
function leave(){
 local=null
 $('#shake').title='Fly the Christmas route'
 canvas.setAttribute('aria-label','Christmas flight. Rotate the globe and choose a stop.')
}
function pauseTour(){
 tour=false;travel=null
}
const tag=document.createElement('button')
tag.id='arrival';tag.hidden=true;document.body.append(tag)
tag.onclick=()=>{
 if(reins){const i=reins.near;if(i>=0){tour=false;depart(i)}return}
 if(arrived>=0)visit(arrived)
}
const reinsButton=document.createElement('button')
reinsButton.id='reins';reinsButton.textContent='★ Take the reins';reinsButton.hidden=true;document.body.append(reinsButton)
const caught=()=>catchable.filter(s=>s.got).length
// A passing remark takes over the hint line for a moment.
let remark=0
function say(text){if(!reins)return;clearTimeout(remark);$('#hint').textContent=text;remark=setTimeout(()=>{remark=0;if(reins)reinsHint()},3600)}
function reinsHint(){if(remark)return;$('#hint').textContent=caught()===catchable.length?'Every star caught! Keep flying as long as you like.':(matchMedia('(pointer:coarse)').matches?'Hold where you want to fly':'← → steer · ↑ faster · or hold the mouse')+' · ★ '+caught()+' / '+catchable.length}
// Ease the camera and sleigh out of wherever they are, so changing mode never jumps.
function ease(ms=1100){if(!reduce)glide={at:performance.now(),ms,camera:camera.position.clone(),turn:camera.quaternion.clone(),team:team.position.clone(),teamTurn:team.quaternion.clone(),size:team.scale.x}}
reinsButton.onclick=()=>{
 overview();ease()
 position=nodes[0].clone().lerp(geo(8,-18),.55).normalize()
 const to=catchable[0].p;heading=to.clone().addScaledVector(position,-position.dot(to)).normalize()
 reins={turn:0,keys:new Set(),drag:0,push:0,speed:.2,near:-1,view:heading.clone(),goal:null,boost:0}
 air.start(position,heading);gift.hidden=false
 if(caught()===catchable.length)catchable.forEach(s=>{s.got=false;s.o.visible=true})
 starField.visible=true;reinsButton.hidden=true;canvas.classList.add('steering')
 $('#shake').textContent='Map';$('#shake').title='Return to the globe';reinsHint();canvas.focus({preventScroll:true})
 window.Carols?.mood({bells:1});ding(784,988,1175,1568)
}
const steering={ArrowLeft:-1,a:-1,A:-1,ArrowRight:1,d:1,D:1},throttle={ArrowUp:'fast',w:'fast',W:'fast',ArrowDown:'slow',s:'slow',S:'slow'}
// An arrow under the title always points to the closest star.
const compass=document.createElement('div')
compass.id='compass';compass.hidden=true;compass.setAttribute('aria-hidden','true')
compass.innerHTML='<svg viewBox="0 0 48 48"><path d="M24 5l12 22-12-6-12 6z"/></svg><b>★</b>';document.body.append(compass)
// The present button works anywhere. Over a stop, the parcel finds its own way down.
const gift=document.createElement('button')
gift.id='gift';gift.hidden=true;gift.title='Drop a present (Space)';gift.setAttribute('aria-label','Drop a present')
gift.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path class="lid" d="M4 11h24v5H4z"/><path class="box" d="M6 16h20v12H6z"/><path class="tie" d="M14 11h4v17h-4zM16 11c-7 0-9-7-5-8 3-.6 5 4 5 8 0-4 2-8.600 5-8 4 1 2 8-5 8z"/></svg><span>0 / 6</span>'
document.body.append(gift)
function dropPresent(){if(reins&&!modal.open)air.drop(team.position,position,heading,reins.near)}
gift.onclick=()=>{dropPresent();canvas.focus({preventScroll:true})}
// Press where you want to go: left or right of the sleigh turns, higher up flies faster.
function aimAt(e){
 const x=(e.clientX-middle)/Math.max(110,width*.3),y=(e.clientY-horizon)/(innerHeight*.3)
 reins.drag=T.MathUtils.clamp(Math.sign(x)*Math.max(0,Math.abs(x)-.08),-1,1);reins.push=T.MathUtils.clamp(-y,-.5,1)
}
addEventListener('keydown',e=>{
 if(!reins||modal.open)return
 if(e.key==='Escape')return overview()
 if(e.key===' '&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)dropPresent();return}
 if(e.key in steering){e.preventDefault();reins.keys.add(steering[e.key])}
 if(e.key in throttle){e.preventDefault();reins.keys.add(throttle[e.key])}
})
addEventListener('keyup',e=>{reins?.keys.delete(steering[e.key]??throttle[e.key])})
addEventListener('blur',()=>{if(reins){reins.keys.clear();reins.drag=reins.push=0}})
function steer(dt,t){
 const keys=reins.keys,hands=(keys.has(1)?1:0)-(keys.has(-1)?1:0)+reins.drag
 // Keep one star as the goal until it is caught or another is clearly closer.
 let best=null
 for(const s of catchable)if(!s.got&&(!best||s.p.angleTo(position)<best.p.angleTo(position)))best=s
 if(!reins.goal||reins.goal.got||best&&best.p.angleTo(position)<reins.goal.p.angleTo(position)-.2)reins.goal=best
 let bearing=0,assist=0
 compass.hidden=!reins.goal
 if(reins.goal){
  const p=reins.goal.p,to=p.clone().addScaledVector(position,-p.dot(position)),gap=p.angleTo(position)
  bearing=Math.atan2(to.dot(heading.clone().cross(position)),to.dot(heading))
  compass.firstChild.style.transform=`rotate(${bearing}rad)`
  // The reindeer know the way: with loose reins they lean toward a star just ahead.
  if(!hands&&gap<.75&&Math.abs(bearing)<.7)assist=T.MathUtils.clamp(bearing*1.3,-.45,.45)
 }
 const want=T.MathUtils.clamp(hands+assist,-1,1),throttled=(keys.has('fast')?1:0)-(keys.has('slow')?.55:0)+reins.push
 // Ease into a turn and straighten up a little quicker.
 reins.turn+=(want-reins.turn)*(1-Math.exp(-dt*(Math.abs(want)>Math.abs(reins.turn)?3.4:6)))
 const cruise=.3*(1+.75*T.MathUtils.clamp(throttled,-.55,1))*(1-.2*Math.abs(reins.turn))*(1+.6*reins.boost)
 reins.boost=Math.max(0,reins.boost-dt/2.8)
 reins.speed+=(cruise-reins.speed)*(1-Math.exp(-dt*2.2))
 heading.applyAxisAngle(position,-reins.turn*1.2*dt)
 const axis=position.clone().cross(heading).normalize(),step=reins.speed*dt
 position.applyAxisAngle(axis,step).normalize()
 heading.applyAxisAngle(axis,step).addScaledVector(position,-heading.dot(position)).normalize()
 reins.view.lerp(heading,1-Math.exp(-dt*4.2)).addScaledVector(position,-reins.view.dot(position)).normalize()
 for(const s of catchable){
  if(s.got)continue
  // Nearby stars drift over to meet the sleigh, so a near miss still counts.
  const gap=s.p.angleTo(position)
  if(gap<.27)s.o.position.lerp(team.position,1-Math.exp(-dt*(.27-gap)*26))
  else s.o.position.lerp(s.p.clone().multiplyScalar(R+1.29),1-Math.exp(-dt*3))
  if(gap>.14)continue
  s.got=true;s.o.visible=false
  const n=caught();window.Carols?.star(n-1);reinsHint()
  sparks.burst(s.o.position,{scale:.75,n:70,palette:sparks.palettes[0]})
  if(n===catchable.length)for(let k=0;k<9;k++){
   const p=position.clone().multiplyScalar(R+3.1).addScaledVector(heading,3.5).addScaledVector(heading.clone().cross(position),(k%3-1)*2.4)
   sparks.burst(p,{shape:['star','ball','heart'][k%3],scale:1.7,delay:.3+k*.42,n:170});window.Carols?.sfx('boom',.3+k*.42)
  }
 }
 const near=nodes.findIndex(n=>n.angleTo(position)<.34)
 if(near!==reins.near){
  reins.near=near;tag.hidden=near<0
  gift.classList.toggle('ready',near>=0&&!air.delivered.has(near));if(near>=0){tag.textContent='Land here · '+people[near].product;ding(988,1319);if(!air.delivered.size)say(matchMedia('(pointer:coarse)').matches?'Tap the parcel to drop a present here.':'Press Space to drop a present here.')}
 }
}
function layout(){
 const W=innerWidth,H=innerHeight,sec=$('section').getBoundingClientRect(),tray=$('.tray').getBoundingClientRect()
 const left=W>820?tray.right:0,top=W>820?0:sec.bottom,height=W>820?H:Math.max(H*.25,tray.top-top)
 width=W-left
 local?.layout(W,H,left,top,width,height)
 renderer.setPixelRatio(look.ratio());renderer.setSize(W,H,false)
 camera.aspect=W/H;camera.setViewOffset(W,H,-left/2,H/2-top-height/2,W,H)
 fit=Math.max(8.65*H/width,8.45*H/height)/Math.tan(camera.fov*rad/2)
 document.documentElement.style.setProperty('--cx',(W+left)*50/W+'%')
 middle=left+width/2;horizon=top+height*.62;compass.style.left=middle+'px';compass.style.top=top+18+'px'
 for(const b of [tag,reinsButton]){b.style.left=(left+width/2)+'px';b.style.top=(top+height-65)+'px'}
 gift.style.left=left+width-(W>820?104:70)+'px';gift.style.top=top+height-(W>820?150:142)+'px'
}
function sync(){
 presents.forEach((o,i)=>{o.visible=seen.has(i)||air.delivered.has(i);labels[i].material.color.set(seen.has(i)?'#91ffb7':'white')})
 envelope.material.opacity=found.has(2)?.45:1
}
function overview(){
 if(!local&&(travel||reins||arrived>=0))ease()
 leave();tour=false;stopSteering();reinsButton.hidden=reduce
 travel=null;tag.hidden=true;zoom=1;arrived=-1
 $('#shake').textContent='Fly';info()
}
function stopSteering(){reins=null;compass.hidden=gift.hidden=true;clearTimeout(remark);remark=0;catchable.forEach(s=>s.o.position.copy(s.p).multiplyScalar(R+1.29));canvas.classList.remove('steering');starField.visible=false;window.Carols?.mood({bells:0})}
function depart(i,done){
 const flying=!!reins
 if(!local)ease(700)
 leave();stopSteering();reinsButton.hidden=true;window.Carols?.mood({bells:.7})
 const from=position.clone(),to=nodes[i]
 const tangent=to.clone().addScaledVector(from,-from.dot(to))
 if(tangent.lengthSq()>.0001)heading=tangent.normalize()
 travel={i,from,to,done,continuing:arrived>=0||flying,start:performance.now(),duration:reduce?0:(done?950:3800)+from.angleTo(to)*(done?490:1800),landed:0}
 arrived=-1;tag.hidden=true;zoom=1
 $('#hint').textContent='Delivery '+(i+1)+' of 6 · '+people[i].product
 $('#shake').textContent='Map'
 ding(988,1319,1568)
}
function focus(i,done){
 if(i===6)return done()
 tour=false
 if(arrived===i){tag.hidden=true;pauseTour();done();return}
 depart(i,done)
}
function fly(){
 if(travel||tour||arrived>=0||reins)return overview()
 tour=true;depart(Math.max(0,nodes.findIndex((_,i)=>!seen.has(i))))
}
$('#home').onclick=()=>{if(local){pauseTour();local.reset();return}overview();lat=29;lon=7;draw(performance.now(),false)}
$('#shake').onclick=fly
window.snowGlobe={sync,focus,released:()=>{
 if(local&&!travel&&!modal.open){
  tag.hidden=false;$('#hint').textContent='Drag to look around · Map returns to the sleigh'
 }else if(!travel&&!local)overview()
}}
function hit(e){
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
 if(local)return local.tap(ray,e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)?arrived:undefined
 const results=ray.intersectObjects([earth,...pick],true)
 for(const h of results){
  let o=h.object
  if(o===earth)return
  while(o&&o.userData.stop===undefined&&o.visible)o=o.parent
  if(o?.visible&&o.userData.stop!==undefined&&h.object.visible)return o.userData.stop
 }
}
const pointers=new Map()
let pinch
function distance(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{
 if(local)pauseTour()
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 if(reins){drag={steer:true};aimAt(e);return}
 drag={x:e.clientX,y:e.clientY,lat,lon}
 if(pointers.size>1){drag=null;pinch=zoom/distance()}
}
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId)){canvas.classList.toggle('pointing',hit(e)!==undefined);return}
 pointers.set(e.pointerId,e)
 if(drag?.steer){if(reins)aimAt(e);return}
 if(local&&pointers.size===2){
  const span=distance();local.scale(span*pinch/zoom);pinch=zoom/span;return
 }
 if(pointers.size===2){zoom=T.MathUtils.clamp(pinch*distance(),.76,1.92);return}
 if(!drag)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(local){
  if(Math.abs(dx)+Math.abs(dy)>6||drag.moved){
   local.move(dx,dy);drag.x=e.clientX;drag.y=e.clientY;drag.moved=true
  }
  return
 }
 if(Math.abs(dx)+Math.abs(dy)>7){
  if(travel||tour||arrived>=0)overview()
  lon=drag.lon-dx*190/width;lat=T.MathUtils.clamp(drag.lat+dy*135/width,-80,80)
 }
}
canvas.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null;if(reins)reins.drag=reins.push=0}
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(drag?.steer){drag=null;if(reins)reins.drag=reins.push=0;return}
 if(!drag)return
 const tap=!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8;drag=null
 if(!tap)return
 const i=hit(e)
 if(local&&i==null){if(!reduce)local.play(ray,e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);return}
 if(i===8){overview();readNote(2)}
 else if(i===7)fly()
 else if(i!=null)visit(i)
}
canvas.onwheel=e=>{e.preventDefault();if(local){pauseTour();local.scale(Math.exp(-e.deltaY*.001));return}zoom=T.MathUtils.clamp(zoom-e.deltaY*.001,.76,1.92)}
canvas.onkeydown=e=>{
 if(reins)return
 if(e.key==='Enter')return local?visit(arrived):nextStop()
 if(local&&e.key.startsWith('Arrow')){
  e.preventDefault();pauseTour();local.move(({ArrowLeft:-36,ArrowRight:36})[e.key]||0,({ArrowUp:-30,ArrowDown:30})[e.key]||0);return
 }
 if(e.key==='Escape')return overview()
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){overview();lon+=e.key==='ArrowRight'?18:-18}
}
function draw(ms,schedule=true){
 if(schedule)requestAnimationFrame(draw)
 if(modal.open&&ms-last<175)return
 const dt=Math.min(.06,(ms-last)/1000);look.pace(ms,modal.open)
 last=ms
 const t=reduce?0:ms*.001
 let height=1.29,close=0,flight=0
 if(travel){
  const {i,from,to,duration,done}=travel
  const f=duration?T.MathUtils.clamp((ms-travel.start)/duration,0,1):1
  const u=f*f*(3-2*f)
  position=arc(from,to,u)
  if(from.angleTo(to)>.001)heading=arc(from,to,Math.min(1,u+.01)).sub(arc(from,to,Math.max(0,u-.01))).normalize()
  height+=Math.sin(u*Math.PI)*.86
  flight=travel.continuing?1:T.MathUtils.smoothstep(f,0,.34)
  close=Math.max(travel.continuing?1-T.MathUtils.smoothstep(f,0,.3):0,T.MathUtils.smoothstep(f,.58,1))
  // One present goes ahead of the sleigh, down to the square below.
  if(!reduce&&!travel.sent&&f>.7){travel.sent=true;air.deliver(team.position,i,Math.max(.5,duration*.27/1000))}
  if(f===1){
   if(!travel.landed){
    travel.landed=ms;arrived=i;wait=ms+5200
    lat=Math.asin(position.y)/rad;lon=Math.atan2(position.x,position.z)/rad
    tag.textContent='Meet '+people[i].name+' · '+people[i].product+'  →';tag.hidden=false
    window.Carols?.mood({bells:0});landAt(i,ms)
    ding(784,988,1175)
   }
   if(done){travel=null}
   else if(!done&&tour&&!reduce&&ms>wait)depart((i+1)%6)
  }
 }else if(arrived>=0){close=flight=1}
 if(local){
  local.draw(renderer,t,reduce?0:1-T.MathUtils.smoothstep(ms-entryTime,0,990))
  look.glow(.85)
  return
 }
 if(reins){if(!modal.open)steer(dt,t);flight=1}
 else if(!travel&&arrived<0){
  const a=4+4*Math.sin(t*.32)
  position=geo(4+.85*Math.sin(t*.65),a);heading=geo(0,a+90)
 }
 const east=up.clone().cross(position).normalize(),north=position.clone().cross(east).normalize()
 const side=heading.clone().cross(position).normalize()
 const tangent=position.clone().cross(side).normalize()
 team.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(tangent,position,side))
 team.position.copy(position).multiplyScalar(R+height+.09*Math.sin(t*2.2)).addScaledVector(east,-1.03*close).addScaledVector(north,1.34*close)
 team.quaternion.slerp(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(east,position,north.clone().negate())),close)
 team.rotateX(-1.54*(1-flight)-.34*close+(reins?reins.turn*.42:0))
 team.scale.setScalar(1.28-.63*flight-.12*close)
 team.rotateZ(.042*Math.sin(t*2))
 legs.forEach(({leg,phase})=>leg.rotation.z=Math.sin(t*9+phase)*.54)
 deer.forEach((o,i)=>o.position.y=.09+.07*Math.sin(t*7+i))
 sparkles.forEach((s,i)=>s.scale.setScalar(.01+.037*(.5+.5*Math.sin(t*5+i))))
 lanterns[0].rotation.z=t*.47
 envelope.position.y=.095*Math.sin(t*1.5)
 const center=geo(lat,lon),gaze=vec()
 camera.position.copy(center).multiplyScalar(fit/zoom)
 camera.up.copy(up)
 if(reins){
  // Ride just behind and above the sleigh, looking over the curve of the Earth.
  const back=T.MathUtils.clamp(fit*.15,4.2,7.4)/zoom
  camera.position.copy(position).multiplyScalar(R+1.5+back*.5).addScaledVector(reins.view,-back)
  gaze.copy(position).multiplyScalar(R+1.15).addScaledVector(reins.view.clone().lerp(heading,.5),1.7);camera.up.copy(position)
  const spin=t*2
  catchable.forEach((s,i)=>{if(!s.got){s.o.quaternion.copy(camera.quaternion);s.o.children[0].rotation.y=spin+i}})
 }else if(flight>0){
  const distance=fit*(.33-.19*close)/zoom
  const chase=position.clone().multiplyScalar(R+distance).addScaledVector(north,-distance*(.52+.28*close)).addScaledVector(east,distance*.18)
  // Blend in spherical coordinates to keep the camera outside the Earth.
  camera.position.copy(arc(center,chase.clone().normalize(),flight)).multiplyScalar(T.MathUtils.lerp(fit/zoom,chase.length(),flight))
  gaze.copy(position).multiplyScalar(flight*(R+1.1-.5*close))
 }
 camera.lookAt(gaze)
 if(!flight)team.quaternion.copy(camera.quaternion).multiply(new T.Quaternion().setFromAxisAngle(vec(1,0,0),.22))
 if(glide){
  const f=(performance.now()-glide.at)/glide.ms,k=f*f*(3-2*f)
  if(f>=1)glide=null
  else{
   // Swing around the Earth, never through it.
   const r=T.MathUtils.lerp(glide.camera.length(),camera.position.length(),k)
   camera.position.copy(arc(glide.camera.clone().normalize(),camera.position.clone().normalize(),k)).multiplyScalar(r)
   camera.quaternion.slerpQuaternions(glide.turn,camera.quaternion.clone(),k)
   const h=T.MathUtils.lerp(glide.team.length(),team.position.length(),k)
   team.position.copy(arc(glide.team.clone().normalize(),team.position.clone().normalize(),k)).multiplyScalar(h)
   team.quaternion.slerpQuaternions(glide.teamTurn,team.quaternion.clone(),k)
   team.scale.setScalar(T.MathUtils.lerp(glide.size,team.scale.x,k))
  }
 }
 key.position.copy(camera.position).add(vec(-8,9,1))
 labels.forEach((s,i)=>{
  // Treat each miniature as an upright pop-up anchored to its latitude
  // and longitude. Its front follows the camera, even south of the equator.
  const visible=nodes[i].dot(flight>.5?position:center)
  const island=islands[i]
  island.visible=visible>.035
  island.quaternion.copy(camera.quaternion)
  island.rotateX(.39)
  island.position.copy(nodes[i]).multiplyScalar(R+.47)
  // Stops duck a little as the sleigh passes over, so they never block the way ahead.
  const over=reins?T.MathUtils.smoothstep(Math.acos(Math.min(1,visible)),.08,.5):1
  island.scale.setScalar(T.MathUtils.smoothstep(visible,.035,.23)*(.5+.5*over))
  if(island.visible){
   const toward=camera.position.clone().sub(island.position).normalize()
   island.position.addScaledVector(toward,reins?.76*over:.76)
  }
  s.visible=reins?visible>.6&&visible<.93&&nodes[i].dot(reins.view)>.2:flight<.2&&visible>.19
  const w=reins?1.9:width<510?3.38:2.55;s.scale.set(w,w*.23,1)
 })
 aurora.uniforms.time.value=t
 team.updateMatrixWorld();air.update(t,dt,{reins,position,heading,team,flying:glide?0:reins?1:flight*(1-close),camera})
 sparks.update(t,renderer.getDrawingBufferSize(buffer).y)
 renderer.render(scene,camera);look.glow()
}
addEventListener('resize',layout);new ResizeObserver(layout).observe($('.tray'))
reinsButton.hidden=reduce
layout();sync();draw(0);$('#veil').classList.add('gone')

preparePostcards(renderer,islands,false)
