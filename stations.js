import * as T from './vendor/three.module.min.js'

// The six stops use the same street camera and controls as the sleigh landings.
export function stationKit({group,lit,light,red,snow,gold,random}){
 const vec=(...args)=>new T.Vector3(...args)
 const mats=new Map(),cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,10)
 function mesh(p,geo,c,x=0,y=0,z=0){
  if(!c.isMaterial&&!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c}))
  const m=new T.Mesh(geo,c.isMaterial?c:mats.get(c));p.add(m);m.position.set(x,y,z);return m
 }
 function box(p,c,w,h,d,...pos){const m=mesh(p,cube,c,...pos);m.scale.set(w,h,d);return m}
 function ball(p,c,r,...pos){const m=mesh(p,sphere,c,...pos);m.scale.setScalar(r);return m}
 const cone=(p,c,r,h,...pos)=>mesh(p,new T.ConeGeometry(r,h,12),c,...pos)
 const disk=(p,c,r,h,...pos)=>mesh(p,new T.CylinderGeometry(r,r,h,18),c,...pos)
 function rod(p,c,a,b,r){
  const delta=b.clone().sub(a),m=disk(p,c,r,delta.length())
  m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(vec(0,1,0),delta.normalize());return m
 }
 function thread(p,c,pts,r){
  return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),36,r,6),c)
 }
 const a=document.createElement('canvas');a.width=a.height=128
 const ctx=a.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#ffffcb');gradient.addColorStop(.19,'#ffb34fa8');gradient.addColorStop(1,'#ff8d2800')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 const glow=new T.SpriteMaterial({map:new T.CanvasTexture(a),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 function hot(p,x,y,z,size){
  const m=new T.Sprite(glow);m.position.set(x,y,z);m.scale.setScalar(size);p.add(m)
 }
 function present(p,x,y,z,c){
  const g=group(p,x,y,z)
  box(g,c,.24,.23,.24);box(g,gold,.055,.24,.25);box(g,gold,.25,.24,.05)
  for(const d of [-1,1])mesh(g,new T.TorusGeometry(.05,.013,6,12),gold,.05*d,.15,0).rotation.z=d*.4
 }
 return {group,lit,light,red,snow,gold,random,box,ball,disk,cone,thread,rod,hot,mesh,present,vec,ink:'#201d32',fir:'#146151',station:buildStation}
}

function buildStation(i,kit,props){
 const {group,box,disk,ball,cone,rod,thread,vec,mesh,hot,red,snow,gold,ink,fir,lit,light,random}=kit
 const {world,moving,bulbs,windowPane,lamp,glow,star,stall,evergreen}=props
 const white='#e5f3ff',river='#164b68',slate='#293864',wood='#884438'
 const pine=(x,z,h)=>{
  for(let j=0;j<3;j++){
   const r=h*(.28-j*.05),y=h*(.27+j*.216)
   cone(world,j%2?'#125347':'#173749',r,h*.53,x,y,z)
   cone(world,white,r*.85,h*.46,x,y+h*.056,z)
  }
 }
 function wreath(p,x,y,z,r){
  mesh(p,new T.TorusGeometry(r,.22*r,7,20),fir,x,y,z)
  for(let j=0;j<8;j++)ball(p,j%2?red:light,.135*r,x+r*Math.cos(j*Math.PI/4),y+r*Math.sin(j*Math.PI/4),z+.2*r)
  for(const d of [-1,1])box(p,red,.42*r,.75*r,.1,x+d*r*.23,y-r,z+.22*r).rotation.z=d*.4
 }
 function cottage(x,z,h,c,w=2.4){
  box(world,c,w,h,2.6,x,h*.5,z)
  for(const d of [-1,1]){
   box(world,white,w*.83,.18,3.04,x+d*w*.275,h+w*.25,z).rotation.z=-d*.74
   for(let k=0;k<2;k++)windowPane(x+d*w*.244,h*(.29+.45*k),z+1.33,w*.19,.64)
  }
  box(world,wood,.38,1.52,.53,x+w*.33,h+.7,z-.3)
  box(world,white,.54,.16,.66,x+w*.33,h+1.51,z-.3)
  wreath(world,x,h-.06,z+1.47,.26)
 }
 function harbor(){
  box(world,river,60,.18,16,0,.1,-7.12)
  for(let k=0;k<86;k++)box(world,k%5?'#5286a0':light,.23+random()*.94,.014,.035,(random()-.5)*29,.203,-random()*13)
  if(i===0||i===3)return
  for(let k=-5;k<=5;k++){
   if(i===1&&k===0)continue
   const x=k*2
   disk(world,wood,.119,1.17,x,.55,1)
   disk(world,white,.14,.1,x,1.16,1)
   if(k<5&&!(i===1&&k===-1))thread(world,'#a67952',[vec(x,.84,1),vec(x+1,.51,1),vec(x+2,.84,1)],.045)
  }
 }
 function ferry(z,speed){
  const boat=group(world,0,.55,z)
  box(boat,ink,3.75,.54,1.3)
  box(boat,snow,3.37,.72,1.21,0,.6,0)
  box(boat,fir,3.64,.14,1.37,0,1,0)
  box(boat,snow,1.45,.47,.86,.41,1.29,0)
  box(boat,light,1.34,.24,.88,.41,1.31,0)
  box(boat,red,.34,.69,.47,-.61,1.32,0)
  for(let j=-3;j<=3;j++)box(boat,light,.25,.36,1.235,j*.425,.61,0)
  moving.push(t=>{boat.position.x=7.6*Math.sin(speed*t+.22);boat.rotation.z=.033*Math.sin(t*2.3)})
 }
 // Snow banks, lamps, the platform edge and distant mountains.
 for(let j=-7;j<=7;j++){
  const h=6+random()*7,x=j*6
  cone(world,'#46578a',6,h,x,h*.5,-23)
  cone(world,'#b8d7ed',2.45,h*.406,x,h*.8,-23)
 }
 for(const d of [-1,1]){
  lamp(d*4.36,2.53);glow(d*4.36,2.48,2.53,0xffb451,12)
  for(let j=0;j<5;j++)pine(d*(7+random()*3),-10-j*2,3+random()*5)
  for(let j=0;j<8;j++)ball(world,white,.4+random()*.4,d*(4.7+j*.72),.07,3.2+random()*.48)
 }
 if(i===0||i===5){
  for(let j=0;j<12;j++)for(let x=-2;x<=2;x++){
   const c=i===0?['#b3c7df','#c7dbea']:['#8a7078','#947b78']
   box(world,c[(x+j+2)%2],1.24,.06,.68,x*1.26+(j%2)*.34,.01,1.19+j*.69)
  }
 }else{
  const planks=i===1?['#944539','#a44e3a']:i===4?['#546078','#606d82']:['#a27c68','#ab8874']
  for(let j=0;j<16;j++)box(world,planks[j%2],i===1?4:6,.05,.54,0,.013,1.48+j*.57)
 }
 if(i===3){
  for(const d of [-1,1]){
   for(let k=0;k<4;k++)pine(d*(4.75+k*1.35),.38-k*.54,3+random()*2.55)
   for(let k=0;k<6;k++)ball(world,white,.29+random()*.23,d*(2.88+k*.51),.03,1.13)
  }
 }
 const flakes=new Float32Array(3*610)
 for(let j=0;j<flakes.length;j+=3){
  flakes[j]=(random()-.5)*34;flakes[j+1]=random()*21;flakes[j+2]=random()*25-16
 }
 const geometry=new T.BufferGeometry()
 const attr=new T.BufferAttribute(flakes,3);geometry.setAttribute('position',attr)
 const snowflakes=new T.Points(geometry,new T.PointsMaterial({color:0xffffff,size:.049,transparent:true,opacity:.88}))
 world.add(snowflakes)
 let last=0
 moving.push(t=>{
  const dt=Math.min(.12,t-last);last=t
  for(let k=1;k<flakes.length;k+=3)flakes[k]=(flakes[k]+21-dt*(.7+k%5*.22))%21
  attr.needsUpdate=true;snowflakes.position.x=.54*Math.sin(t*.5)
 })
 if(i===0){
  harbor()
  for(const x of [-5.1,-1.75]){
   box(world,'#983e32',2.99,7.68,2.28,x,3.84,-11)
   box(world,white,3.1,.18,2.5,x,7.78,-11)
   for(let k=-2;k<=2;k++)box(world,light,.27,.73,.05,x+k*.55,6.92,-9.84)
  }
  disk(world,light,.96,.13,-5.1,5.04,-9.79).rotation.x=Math.PI/2
  for(const a of [0,2.12])rod(world,ink,vec(-5.1,5.04,-9.7),vec(-5.1+.72*Math.sin(a),5.04+.72*Math.cos(a),-9.7),.06)
  box(world,'#237097',11.1,2.3,3.7,.8,1.41,-5.54)
  for(let k=0;k<20;k++)box(world,k%4?'#76c1c8':light,.155,2.21,.07,k*.55-4.38,1.4,-3.66)
  box(world,white,12,.29,3.8,.72,2.89,-5.64).rotation.z=.088
  box(world,white,12.5,.29,2.17,.64,1.83,-3.07).rotation.z=.244
  box(world,white,4.1,.36,3.03,2.4,3.51,-5.4).rotation.z=-.24
  for(let k=0;k<9;k++)for(const d of [-1,1])box(world,'#86a1b2',.123,.03,.24,-4.61+k*.61,.69+k*.153,-2.84+d*.17).rotation.z=.244
  pine(6.3,-9,6.4)
  bulbs(vec(-7,5.7,0),vec(7,5.7,0),1.54,28)
 }else if(i===1){
  harbor()
  box(world,'#637782',9,4.86,3,0,2.47,-10)
  for(const x of [-3.47,0,3.47]){
   const h=x?6.67:8.24
   box(world,'#61757a',2.14,h,2.86,x,h/2,-9.71)
   cone(world,'#177465',1.77,x?3.83:5,x,h+(x?1.9:2.5),-9.71)
   for(const d of [-1,1])windowPane(x+d*.41,h-1.2,-8.24,.29,1.24)
  }
  const rose=group(world,0,4.39,-8.01)
  disk(rose,ink,1.13,.14).rotation.x=Math.PI/2
  for(let j=0;j<12;j++)ball(rose,lit(j%2?'#ff9674':'#ffda7d'),.218,.72*Math.sin(j*Math.PI/6),.72*Math.cos(j*Math.PI/6),.12)
  ball(rose,light,.38,0,0,.13)
  box(world,wood,3.96,.41,10,0,.29,-3.62)
  for(let k=0;k<4;k++)box(world,'#8f3f30',3.79,.11*(k+1),.27,0,.055*(k+1),2.25-k*.26)
  box(world,ink,1.54,2.2,.26,0,1.53,-8.06)
  for(const d of [-1,1])windowPane(d*1.34,2.03,-8.31,.41,2.18)
  for(const z of [-1.3,-5.96]){
   for(const d of [-1,1])box(world,red,.35,4.33,.42,d*1.95,2.41,z)
   box(world,red,5.14,.32,.56,0,4.45,z)
   box(world,white,5.32,.16,.65,0,4.69,z)
   wreath(world,0,4.19,z+.36,.58)
  }
  for(const d of [-1,1]){
   box(world,red,.17,.18,10,d*1.92,1.61,-3.59)
   for(let j=0;j<=12;j++)box(world,red,.105,1.11,.14,d*1.92,1.03,1.16-j*.8)
   pine(d*5.43,-8.63,6)
  }
 }else if(i===2){
  harbor()
  const paints=['#274f77','#b7372b','#ecad43','#e9d0a1','#a43423','#cb622f','#52624a']
  for(let j=-3;j<=3;j++){
   const x=j*2.68,h=4.52+(j+3)%3*.52
   cottage(x,-8,h,paints[j+3],2.64)
   box(world,wood,2.68,.33,.84,x,.4,-6.46)
   for(const d of [-1,1])for(let k=0;k<5;k++)ball(world,light,.073,x+d*(.09+.27*k),h+1.28-.26*k,-6.43)
  }
  ferry(-3.8,.215)
  bulbs(vec(-9,6,-5),vec(9,6,-5),2,38,true)
 }else if(i===3){
  harbor()
  const green='#247361'
  for(let j=-8;j<=8;j++)pine(j*1.49,-13,3+random()*4.39)
  for(const x of [-4.7,4.7]){
   for(const d of [-1,1]){
    box(world,green,.56,7.42,.87,x+d*.76,3.79,-6)
    cone(world,green,.52,1.86,x+d*.76,8.37,-6)
    ball(world,light,.106,x+d*.76,9.33,-6)
   }
   box(world,green,1.8,.45,.9,x,6.43,-6)
   wreath(world,x,6.23,-5.49,.62)
  }
  box(world,green,30,.57,1.69,0,1.82,-6.14)
  const cable=[]
  for(let k=-12;k<=12;k++){
   const x=k*.39,y=4.55+2.79*(k/12)**2
   cable.push(vec(x,y,-5.59))
   rod(world,green,vec(x,1.96,-5.59),vec(x,y,-5.59),.047)
   ball(world,light,.084,x,y,-5.47)
  }
  thread(world,green,cable,.124)
  const tram=group(world,0,2.87,-5.16)
  box(tram,red,3.2,1.42,1);box(tram,white,3.4,.17,1.16,0,.77,0)
  for(let k=-2;k<=2;k++)box(tram,light,.46,.71,.04,k*.584,.16,.51)
  wreath(tram,1.23,-.1,.58,.308)
  moving.push(t=>tram.position.x=Math.sin(t*.35)*8)
  for(const d of [-1,1])pine(d*6.1,-.2,5.4)
 }else if(i===4){
  harbor()
  for(let j=-8;j<=8;j++){
   const h=1.8+random()*3.4,x=j*1.7
   box(world,slate,1.56,h,1.6,x,h/2,-14)
   for(let k=1;k<h;k+=.7)box(world,light,1,.13,.05,x,k,-13.19)
  }
  const wheel=group(world,-4.33,2.83,-10.4)
  mesh(wheel,new T.TorusGeometry(2.25,.069,6,52),white)
  for(let j=0;j<14;j++){
   const a=j*Math.PI/7,x=2.25*Math.cos(a),y=2.25*Math.sin(a)
   rod(wheel,white,vec(),vec(x,y,0),.025)
   ball(wheel,j%2?light:lit('#ff6375'),.162,x,y,.04)
  }
  moving.push(t=>wheel.rotation.z=t*.21)
  for(const d of [-1,1]){
   rod(world,white,vec(d*2,0,-9),vec(-d*.5,7.7,-9),.235)
   pine(d*5.8,-8,5.2);pine(d*7,-8,6.97)
  }
  disk(world,white,.286,11,0,5.5,-9)
  cone(world,white,2.61,1.29,0,7.45,-9).rotation.x=Math.PI
  disk(world,light,2.19,.67,0,8.32,-9)
  cone(world,'#f76532',2.73,1.18,0,9.16,-9)
  star(0,10.97,-9,.41)
  ferry(-3.1,.26)
  bulbs(vec(-7,5.52,.2),vec(7,5.52,.2),1.39,24)
 }else{
  box(world,'#995944',11,5.42,2.2,0,2.7,-10)
  for(const x of [-4.48,0,4.48]){
   const h=x?6.21:8.18
   disk(world,'#bd7148',1.42,h,x,h/2,-9.26)
   cone(world,'#267766',1.99,3.66,x,h+1.8,-9.26)
   ball(world,light,.133,x,h+3.67,-9.26)
   for(let j=1;j<h;j+=1.16)windowPane(x,j,-7.83,.47,.66)
  }
  for(const d of [-1,1]){
   stall(d*3.11,-1.17,d>0?red:fir)
   cottage(d*6.25,-4,3.21,wood)
   evergreen(d*5.63,1.34,4.21)
  }
  evergreen(0,-4.28,6.41)
  bulbs(vec(-7,6.1,0),vec(7,6.1,0),1.73,26)
  for(const x of [-.79,.79]){
   const u=x*3.72
   disk(world,red,.22,.49,u,1.32,-.71)
   disk(world,'#623522',.2,.031,u,1.57,-.71)
   mesh(world,new T.TorusGeometry(.148,.048,6,14),red,u+.229,1.34,-.71)
   for(let j=0;j<4;j++){
    const puff=ball(world,new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}),.1)
    moving.push(t=>{const f=(t*.64+j*.25)%1;puff.position.set(u+.088*Math.sin(6*f),1.58+f,-.71);puff.material.opacity=.55*(1-f)})
   }
  }
 }
}
