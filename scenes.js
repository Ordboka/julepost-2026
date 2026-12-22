import * as T from './vendor/three.module.min.js'
import {craft,fuse,sky,canvas} from './scenery.js'
import {grapes} from './stops/madrid.js'
import {nightShift} from './stops/lalibela.js'
import {DECK,HALT,ROPE} from './stops/santiago.js'

// Light, air and camera for each landing. `rider` is where the sleigh crosses the sky and
// `drop` is where its present comes down. The scenes themselves follow below.
export const looks=[
 {fog:['#3b3f74',.011],hemi:['#aab6f4','#a06a54',1.25],sun:['#b9c8ff',.85,-6,10,7],view:{pitch:.13,distance:17.4},rider:[6.5,-7.6],drop:[-2.5,2.3]},
 {fog:['#564064',.01],hemi:['#aebcff','#a8705c',1.15],sun:['#ccd6ff',1.15,-7,10,5],view:{pitch:.31,distance:17.6},rider:[6.6,-9],drop:[-2.4,3]},
 {fog:['#2d2358',.012],hemi:['#aab0ff','#5a5f86',1.35],sun:['#a9b8ff',.7,-6,10,7],view:{pitch:.19,distance:16.4},rider:[6.4,-4.6],drop:[-2.4,2.6]},
 {fog:['#f2b291',.0075],hemi:['#e6d6e6','#5a7f96',1.15],sun:['#ffbe88',1.25,-9,7,5],view:{pitch:.2,distance:16.4},rider:[5.9,-7],drop:[-2.4,2.8]},
 {fog:['#e9a3a6',.0065],hemi:['#ffdcd8','#6a6a7a',1.25],sun:['#ffb389',1.6,-9,7,6],view:{pitch:.18,distance:16.4},rider:[6.3,-8],drop:[-2.5,2.6]},
 {fog:['#7c4372',.009],hemi:['#c9b4ff','#a8603c',1.12],sun:['#ffd2a4',1,-6,10,8],view:{pitch:.19,distance:16.4},rider:[5.6,-4.4],drop:[-2.5,2.5]}
]
const tau=Math.PI*2,clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep,double=color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.8})

export function scenery(i,kit,{scene,world,moving,stall}){
 const {group,mesh,ball,box,cone,rod,thread,hot,vec,lit,light,fir,red,random}=kit
 const {live,cyl,stone,figure,palm,string,ridge,drift,steam,lights,sparks}=craft(kit,world,moving)
 const zones=[]
 let now=0,began=-99,opening=2.8,first=true,go=()=>{}
 moving.push(t=>now=t)
 const sound=(name,delay)=>window.Carols?.sfx(name,delay)
 const zone=(x,y,z,w,h,d)=>zones.push(new T.Box3(new T.Vector3(x-w/2,y-h/2,z-d/2),new T.Vector3(x+w/2,y+h/2,z+d/2)))
 function point(x,y,z,color,power,reach=11){const l=new T.PointLight(color,power,reach);l.position.set(x,y,z);world.add(l);return l}
 function ground(map,repeat,color='#ffffff'){
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeat,repeat)
  const o=mesh(world,new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({map,color,roughness:.88}),0,0,-20);o.rotation.x=-Math.PI/2;o.userData.flat=true
 }
 // Rows of worn stones, each a slightly different shade.
 const paving=(base,n,wide=1)=>canvas(512,512,(g,w)=>{
  const s=w/n;g.fillStyle=base;g.fillRect(0,0,w,w)
  for(let y=0;y<n;y++)for(let x=-1;x<n;x+=wide){const k=random();g.fillStyle=k>.5?`rgba(255,235,210,${(k-.5)*.28})`:`rgba(20,8,34,${.06+(.5-k)*.4})`;g.beginPath();g.roundRect((x+(y%2)*wide/2)*s+2,y*s+2,s*wide-4,s-4,5);g.fill()}
 })
 function stroll(o,a,b,z,seconds,offset=0){
  moving.push(t=>{const f=(t/seconds+offset)%1,on=f<.5,k=on?f*2:2-f*2;o.position.set(a+(b-a)*k,Math.abs(Math.sin(t*5+offset*9))*.06,z);o.rotation.set(0,(on?1:-1)*Math.sign(b-a)*1.15,.045*Math.sin(t*5+offset*9))})
 }
 const sway=(o,amount=.06,speed=1.5,phase=0)=>moving.push(t=>{o.rotation.z=amount*Math.sin(t*speed+phase)})
 const win=(x,y,z,w,h,on=random()>.24,frame='#ead0ac')=>{
  box(world,frame,w+.2,h+.2,.1,x,y,z);box(world,on?lit(random()>.4?'#ffcf7d':'#ffb65c'):'#34436b',w,h,.12,x,y,z+.02)
  box(world,'#55303a',.045,h,.05,x,y,z+.09);box(world,'#55303a',w,.045,.05,x,y+h*.12,z+.09)
 }
 function lantern(x,z,h=2.7){
  cyl(world,'#262033',.12,.2,.24,x,.12,z,8);cyl(world,'#262033',.045,.06,h,x,h/2,z,8)
  box(world,lit('#ffd894'),.26,.4,.26,x,h+.16,z);cone(world,'#262033',.3,.26,x,h+.49,z);lights.add(x,h+.16,z,1.7,'#ff9f45',{flicker:.06})
 }
 const starShape=(inner,outer)=>{const s=new T.Shape();for(let k=0;k<10;k++){const r=k%2?inner:outer,a=k*Math.PI/5;s[k?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}return s}
 const flag=(x,y,z,w,h,c)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,-h);mesh(world,new T.ShapeGeometry(s),double(c),x,y,z)}
 const hint=[square,rock,lanterns,harbour,heights,radishes][i]()
 // Two scenes greet every visitor with something small, and again now and then. The others
 // save their whole story for the tap.
 if(i===1||i===5)moving.push(t=>{
  if(!t)return
  if(first){first=false;began=t-30+opening}
  else if(t-began>30){began=t;go(t)}
 })
 lights.build();fuse(world)
 const near=ray=>zones.some(b=>ray.ray.intersectsBox(b))
 return {hint,near,marks:()=>zones.map(b=>b.getCenter(new T.Vector3()).toArray()),touch(ray){if(!near(ray))return false;first=false;began=now;go(now,true);return true}}

 // A red arcaded square on New Year's Eve, with a clock on the roof and grapes at the ready.
 function square(){
  sky(scene,moving,{zenith:'#0a1238',mid:'#27337a',horizon:'#b3688a',haze:'#7a4a76',cloud:'#8a78b8',cover:.35,stars:1.2})
  ground(paving('#86706c',12,2),26,'#c9b2a8')
  const wall='#a93d32',pale='#dcc3a4',slate='#3b4263',z=-10.6
  const fresco=canvas(1024,384,(g,w,h)=>{
   g.fillStyle='#d9a27a';g.fillRect(0,0,w,h)
   for(let k=0;k<8;k++){
    const x=k*w/7,tone=['#7c4a58','#46708a','#a8583f','#5d7a5c'][k%4]
    for(const y of [70,258]){
     g.fillStyle='#f0d2a6';g.beginPath();g.ellipse(x,y+22,34,74,0,0,tau);g.fill()
     g.fillStyle=tone;g.beginPath();g.moveTo(x-22,y+84);g.quadraticCurveTo(x-20,y-8,x,y-10);g.quadraticCurveTo(x+24,y,x+22,y+84);g.fill()
     g.fillStyle='#c98d66';g.beginPath();g.arc(x,y-22,12,0,tau);g.fill();g.strokeStyle='#c98d66';g.lineWidth=7;g.beginPath();g.moveTo(x-6,y+10);g.quadraticCurveTo(x-34,y-(k%2?26:-22),x-20,y-34+(k%3)*22);g.stroke()
    }
    g.strokeStyle='#8c4a3e';g.lineWidth=6;g.beginPath();g.arc(x+w/14,150,46,.2,Math.PI-.2);g.stroke()
   }
   g.fillStyle='#b9603f';g.fillRect(0,184,w,16);g.fillRect(0,0,w,12)
  })
  box(world,wall,25,6.3,2,0,3.35,z-1);box(world,wall,9.4,7.4,2,0,3.9,z-.8)
  mesh(world,new T.PlaneGeometry(9.2,4.2),new T.MeshStandardMaterial({map:fresco,roughness:.9}),0,4.9,z+.23)
  for(const [w,y,d] of [[9.8,7.65,2.6],[25.5,6.6,2.4]])box(world,pale,w,.2,d,0,y,z-.7)
  // Slate roofs, dormers and paired spires.
  for(const d of [-1,1])for(let k=0;k<4;k++){const o=mesh(world,new T.CylinderGeometry(.01,.71,1,4).rotateY(Math.PI/4),slate,d*(6.4+k*2.05),7.25,z-.9);o.scale.set(2.4,1.15,2.6)}
  box(world,slate,9.2,.75,1.5,0,8.05,z-1);for(let k=-2;k<=2;k++){box(world,pale,.62,.7,.4,k*1.55,8.1,z+.1);box(world,lit('#ffc46d'),.32,.44,.06,k*1.55,8.08,z+.32);cone(world,slate,.5,.4,k*1.55,8.62,z+.1)}
  for(const d of [-1,1]){
   box(world,'#b54a3b',1.7,8.6,2,d*5.35,4.3,z-.4);box(world,pale,2,.2,2.3,d*5.35,8.6,z-.4);box(world,pale,.66,.6,.66,d*5.35,9.9,z-.4)
   mesh(world,new T.CylinderGeometry(.3,1.25,1.1,4),slate,d*5.35,9.2,z-.4).rotation.y=Math.PI/4;mesh(world,new T.CylinderGeometry(.01,.52,1.5,4),slate,d*5.35,10.9,z-.4).rotation.y=Math.PI/4;ball(world,light,.1,d*5.35,11.7,z-.4)
   for(const y of [3.4,5,6.7])win(d*5.35,y,z+.62,.6,.95,true)
  }
  for(let k=-9;k<=9;k++){
   // Granite arcade with shop light glowing inside.
   const x=k*1.3,tower=Math.abs(Math.abs(x)-5.35)<1,f=z+(Math.abs(x)<4.7?.28:.05),shop=lit(k%3?'#c4692f':'#e08a3c')
   box(world,shop,1.02,1.5,.05,x,.95,f);mesh(world,new T.CylinderGeometry(.51,.51,.05,18),shop,x,1.68,f).rotation.x=Math.PI/2
   box(world,pale,.26,2.3,.34,x+.65,1.15,f+.12)
   if(!tower)for(const y of [3.35,5.05]){
    win(x,y,f,.52,.96);box(world,'#2a2334',.95,.07,.42,x,y-.6,f+.2);for(const q of [-.42,-.14,.14,.42])box(world,'#2a2334',.03,.34,.03,x+q,y-.42,f+.4);box(world,'#2a2334',.95,.035,.035,x,y-.25,f+.4)
   }
   if(Math.abs(x)<4.4)win(x,6.75,f,.5,.6)
  }
  box(world,pale,25,.16,.5,0,2.38,z+.35)
  for(const d of [-1,1]){
   box(world,'#8f3530',2.5,6.4,15,d*9.9,3.2,-3.4);box(world,slate,2.9,.7,15.4,d*9.9,6.7,-3.4)
   for(let k=0;k<7;k++){box(world,lit('#c4692f'),.05,1.9,1.1,d*8.63,1,2.6-k*1.75);for(const y of [3.4,5.1])box(world,random()>.3?lit('#ffc571'):'#34436b',.06,.95,.55,d*8.62,y,2.6-k*1.75)}
  }
  // A bronze rider on a stone plinth, watching over the market.
  const bronze='#3f5a52',o=group(world,-4.9,0,-6.6)
  box(o,pale,2,.3,1.4,0,.15,0);box(o,'#cbb294',1.5,2.3,.95,0,1.4,0);box(o,pale,1.75,.16,1.2,0,2.6,0)
  ball(o,bronze,.4,0,3.45,0).scale.set(.68,.38,.34)
  for(const [x,b] of [[-.5,-.1],[-.4,.12],[.42,-.05],[.56,.25]])rod(o,bronze,vec(x,3.3,x>0?.14:-.14),vec(x+b,2.72,x>0?.14:-.14),.085)
  rod(o,bronze,vec(.5,3.55,0),vec(.82,4.2,0),.19);ball(o,bronze,.2,.98,4.18,0).scale.set(.32,.17,.15);rod(o,bronze,vec(-.62,3.6,0),vec(-.92,3,0),.08)
  cyl(o,bronze,.19,.25,.75,0,4.05,0);ball(o,bronze,.17,.03,4.6,0);cyl(o,bronze,.3,.3,.04,.03,4.7,0);rod(o,bronze,vec(.1,4.2,.15),vec(.6,4.35,.2),.06)
  // The tree and its spiral of lights.
  const tx=0,tz=-4.9,H=6.3
  cyl(world,'#5a3a2c',.3,.4,.8,tx,.4,tz)
  for(let k=0;k<9;k++){const f=k/9;cone(world,k%2?'#1a5a3e':'#144a38',1.95*(1-f)+.12,1.35,tx,.95+f*(H-1.5),tz)}
  for(let k=0;k<250;k++){const f=k/250,r=1.98*(1-f)+.09,a=k*.44;lights.add(tx+r*Math.sin(a),.55+f*(H-1.05),tz+r*Math.cos(a),.42,['#ffc35a','#fff0c0','#ff6a5e','#ffc35a','#74d6ff'][k%5],{flicker:.3,phase:f})}
  for(let k=0;k<30;k++){const f=k/30,r=1.9*(1-f)+.06,a=k*2.4;ball(world,k%2?'#d0263a':'#f2b13c',.12,tx+r*Math.sin(a),.62+f*(H-1.5),tz+r*Math.cos(a))}
  for(const [x,zz,col] of [[-4.5,-1.6,red],[4.5,-1.6,'#1b6b52'],[6.3,2.2,red],[-6.5,2.2,'#1b6b52']]){
   stall(x,zz,col);lights.add(x,2,zz+.2,2.4,'#ff9c48',{flicker:.08,phase:1.15})
   for(let k=0;k<5;k++)ball(world,['#f2c14b','#d0263a','#6a4fa8'][k%3],.13,x+(k-2)*.45,1.8+.12*(k%2),zz+.7).scale.y=.16
  }
  for(const [x,zz] of [[-2.9,-3.4],[2.9,-3.4],[-7.4,-5],[7.4,-5]])lantern(x,zz)
  for(const d of [-1,1])string(vec(d*8.6,6.2,1),vec(d*.1,6.1,-4.9),.42,26,{phase:1.1,span:.5})
  string(vec(-8.6,5.7,-6),vec(8.6,5.7,-8),.36,32,{tints:['#ffc061','#ff7263','#ffc061','#8fd7ff'],phase:1.2,span:.4})
  // Shoppers in winter coats, and a chestnut seller with a warm pan.
  const coats=['#b5303d','#2f6b8f','#7b4a92','#d08a2c','#3c7a5a','#c25b7c']
  for(let k=0;k<7;k++)stroll(figure(world,0,0,{coat:coats[k%6],skin:['#e7b48a','#c98a5e','#f0c4a0'][k%3],hair:['#3a2430','#7a4a2c','#c9a064'][k%3],hat:['santa','wool',''][k%3],s:.62+(k%3)*.07,skirt:k%2?'#3b2d4a':0}),k%2?-6.6:6.4,k%2?6.2:-6.8,-3.1-k*.52-(k>3?1.6:0),24+k*3.4,k*.23)
  figure(world,-4.5,-2.3,{coat:'#3c5b86',hat:'wool',s:.75,arms:1});figure(world,4.5,-2.3,{coat:'#a8433c',hat:'santa',s:.75,arms:1})
  sway(figure(world,-2.7,-.5,{coat:'#e0a030',s:.5,arms:2,hat:'santa',turn:2.7}),.09,4);sway(figure(world,-3.5,-.3,{coat:'#7b4a92',s:.72,skirt:'#4a2c5a',turn:2.4,arms:1}),.03,1.3)
  cyl(world,'#2c2733',.42,.34,.8,3.05,.4,-.2);cyl(world,'#4c3a34',.5,.44,.16,3.05,.87,-.2);for(let k=0;k<9;k++)ball(world,'#6b3520',.09,3.05+.3*Math.cos(k*2.1),.98,-.2+.26*Math.sin(k*1.7));steam(3.05,1,-.2,.9);lights.add(3.05,.45,.2,1,'#ff6a2c',{flicker:.4})
  figure(world,3.65,-.75,{coat:'#5c4636',s:.74,hat:'wool',turn:-.3,arms:1})
  point(0,3.2,-1.6,'#ffad5c',34,13);point(-4.6,2.4,-.6,'#ff9a48',12,8);point(4.6,2.4,-.6,'#ff9a48',12,8);point(0,2,-8.4,'#ff8a45',22,14)
  const star=live(group(world,tx,H+.15,tz));star.scale.setScalar(1.1)
  mesh(star,new T.ExtrudeGeometry(starShape(.2,.46),{depth:.12,bevelEnabled:false}).center(),light);hot(star,0,0,.02,1.9).material.blending=T.AdditiveBlending
  moving.push(t=>star.rotation.y=Math.sin(t*1.1)*.4)
  // The clock, the wigs and the twelve grapes are in stops/madrid.js.
  go=grapes({kit,world,moving,figure,live,cyl,lights,sparks,sound})
  zone(2.32,9.3,-10.1,2.6,3.4,1.6);zone(-1.02,1.3,.35,2.7,2.3,.9);zone(2.05,1.3,.35,.9,2.3,.9);zone(0,3.4,-4.9,3.4,6.8,2.6)
  return 'Tap the clock on the roof.'
 }

 // A church carved down into the rock, seen from the rim before dawn.
 function rock(){
  sky(scene,moving,{zenith:'#0b1034',mid:'#2b2f6e',horizon:'#e08a62',haze:'#8c5566',sun:[.35,-.02,-1],sunTint:'#ff9a58',cloud:'#b9789a',cover:.3,stars:1.5})
  const tuff='#b0604a',deep='#86463a',lichen='#c99a72',shade='#5a2a2c',rim=4.7
  ground(paving('#a3583f',5),16,'#e0a48a')
  // The plateau around the trench, cut into rough steps.
  const slab=(x,z,w,d,h,col=tuff)=>{
   const g=new T.BoxGeometry(w,h,d,Math.max(1,w/1.4|0),3,Math.max(1,d/1.4|0)),p=g.attributes.position
   for(let k=0;k<p.count;k++){const s=Math.sin(p.getX(k)*3.1+p.getY(k)*5.7+p.getZ(k)*4.3+x);p.setXYZ(k,p.getX(k)+s*.13,p.getY(k)+(p.getY(k)>h/2-.1?0:s*.08),p.getZ(k)+Math.cos(s*9)*.12)}
   g.computeVertexNormals();mesh(world,g,stone(col),x,h/2,z)
  }
  slab(0,-20.6,60,10,rim);slab(-13.7,-8,12,20,rim,'#a94e37');slab(13.7,-8,12,20,rim,'#a94e37')
  slab(-11.6,4.6,7,5.4,2.6,deep);slab(11.6,4.6,7,5.4,2.6,deep);slab(-9.4,8.2,5,3,1.2,deep);slab(9.4,8.2,5,3,1.2,deep)
  for(let k=0;k<5;k++)box(world,lichen,1.8,.22,.6,-7.05,.2+k*.44,2.2-k*.55)
  ridge(-46,rim-2,9,['#4b3560','#7a4a68','#b8705f'],{seed:4,rough:.5,step:2.4})
  // Cross-shaped church, with nested crosses in relief on its roof.
  const church=group(world,0,0,-7.2),h=4.35,arm=1.72,len=4.7
  const corners=(s,l)=>[[s,l],[s,s],[l,s],[l,-s],[s,-s],[s,-l],[-s,-l],[-s,-s],[-l,-s],[-l,s],[-s,s],[-s,l]].map(a=>new T.Vector2(...a))
  const cross=(s,l,y,t,col,w=0)=>{const p=new T.Shape(corners(s,l));if(w)p.holes.push(new T.Path(corners(s-w,l-w)));mesh(church,new T.ExtrudeGeometry(p,{depth:t,bevelEnabled:false}),col,0,y,0).rotation.x=-Math.PI/2}
  for(let k=0;k<3;k++)cross(arm+.75-k*.25,len+.75-k*.25,k*.17,.17,k%2?lichen:deep)
  cross(arm,len,.5,h-.5,tuff)
  for(const y of [1.35,2.3,3.2])cross(arm+.09,len+.09,y,.13,lichen)
  cross(arm+.13,len+.13,h-.12,.2,'#c56f4c');cross(arm-.1,len-.1,h+.02,.08,'#a54c37')
  cross(arm-.28,len-.28,h+.08,.17,'#e0a074',.24);cross(arm-.75,len-1.1,h+.08,.15,'#e0a074',.2);cross(arm-1.18,len-1.95,h+.08,.13,'#e0a074',.18)
  // Doors and windows cut into every face, warm from the candles within.
  const q=new T.Shape();q.moveTo(-.2,-.42);q.lineTo(.2,-.42);q.lineTo(.2,.05);q.quadraticCurveTo(.34,.1,.32,.24);q.quadraticCurveTo(.12,.24,0,.56);q.quadraticCurveTo(-.12,.24,-.32,.24);q.quadraticCurveTo(-.34,.1,-.2,.05)
  const ogee=new T.ShapeGeometry(q),arch=(p,x,y,z,s,on)=>{mesh(p,ogee,lichen,x,y,z).scale.setScalar(s*1.32);mesh(p,ogee,on?lit('#ffac4e'):shade,x,y,z+.02).scale.setScalar(s)}
  for(let k=0;k<4;k++){
   const face=group(church);face.rotation.y=k*Math.PI/2
   for(const d of [-1,0,1])arch(face,d*1.05,2.72,len+.03,.68,d||k)
   if(!k){box(face,lichen,1.35,1.8,.1,0,1.4,len+.05);box(face,lit('#ff9a3e'),.92,1.5,.12,0,1.27,len+.07);box(face,'#6a2f28',.1,1.5,.13,0,1.27,len+.08);for(const d of [-1,1])for(const y of [.75,1.8])box(face,'#8a4030',.2,.2,.3,d*.62,y,len+.12)}
   else for(const d of [-1,1])box(face,shade,.36,.6,.04,d*.9,1.8,len+.03)
   for(const d of [-1,1]){const w=group(face,d*(arm+.03),0,2.9);w.rotation.y=d*Math.PI/2;arch(w,0,2.72,0,.62,1);box(w,shade,.34,.55,.04,0,1.8,0)}
  }
  for(let k=0;k<5;k++)box(world,k%2?lichen:deep,2.3+k*.3,.13,.36,0,.55-k*.12,-1.75+k*.34)
  // Round thatched houses, olive trees and open ground above.
  for(const [x,z,s] of [[-8.6,-17.4,1],[-5.2,-19,.8],[7.4,-18,1.05],[11,-16.4,.85],[-12.5,-15,.9]]){
   cyl(world,'#a8694c',1.05*s,1.12*s,1.5*s,x,rim+.75*s,z);cyl(world,lit('#ffae58'),.24*s,.24*s,.75*s,x,rim+.45*s,z+.9*s,8);cone(world,'#b08a55',1.5*s,1.25*s,x,rim+2*s,z);cone(world,'#8f6d42',1.62*s,.5*s,x,rim+1.55*s,z);lights.add(x,rim+.5*s,z+1.2*s,1.2*s,'#ff9440',{flicker:.2})
  }
  for(const [x,z,s] of [[-10.4,-10,1.2],[10.6,-9.5,1.25],[3.8,-18,1],[-1.8,-19.4,1.1],[-10,-3.2,.9],[10.2,-2.6,.95]]){
   rod(world,'#5b3b2d',vec(x,rim,z),vec(x+.2,rim+1.3*s,z),.13);for(let k=0;k<5;k++)mesh(world,new T.IcosahedronGeometry(.62*s,1),stone(k%2?'#5f7a4a':'#4a6645'),x+.2+.55*s*Math.cos(k*2.3),rim+1.6*s+.3*Math.sin(k*3),z+.45*s*Math.sin(k*2.3)).scale.y=.68
  }
  // Pilgrims in white shawls hold candles along the rim, down the steps and around the court.
  const hems=['#c93c4a','#d9a23c','#3d8a62','#3f6fa8'],skins=['#6b3f2a','#85513a','#573222','#7a4830']
  const candle=(x,y,z,phase,size=.95)=>lights.add(x,y,z,size,'#ff9f42',{flicker:.3,phase,hold:1})
  let n=0
  const pilgrim=(x,z,y,turn,phase,opts={})=>{
   const s=.62+random()*.12,o=figure(world,x,z,{shawl:['#f0e7d8','#e6d8c2','#f2ece2','#eadfd0'][n%4],bare:n%3===1,hem:hems[n%4],skin:skins[n%4],hold:'candle',y,s,turn,...opts})
   if(!opts.hold)candle(x+Math.sin(turn)*.5*s,y+1.17*s,z+Math.cos(turn)*.5*s+.05,phase,.6);sway(o,.045,1.15,phase*4+n*.1);n++
  }
  for(let k=0;k<17;k++){const x=(k-8)*.98;pilgrim(x,-15.2-(k%2)*.65,rim,-x*.03,.9+Math.abs(x)*.05)}
  for(const d of [-1,1]){
   for(let k=0;k<7;k++)pilgrim(d*(7.5+(k%2)*.7),-13.4+k*1.5,rim,-d*1.05,.55+(6-k)*.06)
   for(let k=0;k<5;k++)pilgrim(d*(2.75+k*.98),-.55+(k%2)*.75-k*.12,0,-d*(.35+k*.12),.12+k*.06)
   for(let k=0;k<3;k++)pilgrim(d*(4.4+k*1.05),1.25+(k%2)*.5,0,-d*.75,.05+k*.05)
   // Clergy with processional umbrellas and prayer staffs beside the door.
   pilgrim(d*1.95,-1.1,0,-d*.2,.2,{hold:'staff',s:.78,hem:'#d9a23c'})
   const u=live(group(world,d*2.45,0,-1.35));cyl(u,'#6b4226',.03,.03,3.1,0,1.55,0,6);cone(u,d>0?'#a12a48':'#2f5f93',.98,.5,0,3.2,0);cyl(u,'#e3b04b',.98,.98,.13,0,2.93,0,18);for(let k=0;k<14;k++)ball(u,'#ffe0a0',.05,.96*Math.cos(k*tau/14),2.83,.96*Math.sin(k*tau/14));ball(u,'#ffd070',.09,0,3.5,0);fuse(u);moving.push(t=>{u.rotation.y=.35*Math.sin(t*.7+d);u.position.y=.05*Math.sin(t*1.4+d)})
   for(let k=0;k<11;k++){const z=5.4-k*.62,x=d*(1.95+.28*Math.sin(k*.9)),q=.16+random()*.24;cyl(world,'#fff0cf',.07,.08,q,x,q/2,z,8);candle(x,q+.1,z,k*.014)}
  }
  point(0,2.3,.2,'#ffb06a',24,11);point(0,rim+1.8,-13.6,'#ffb270',22,13);point(-5.6,1.6,.6,'#ffab66',11,9);point(5.6,1.6,.6,'#ffab66',11,9)
  zone(0,2.4,-7,7,5,8)
  // Until the first flame is passed on, the court waits by moonlight.
  opening=1.3;lights.wave(1e9)
  // By itself the court only passes the candlelight along. A tap tells how the church was made.
  const shift=nightShift({scene,world,kit,sparks,lights});moving.push(shift.update)
  go=(t,tapped)=>{if(shift.on)return;if(tapped)shift.play(t);else{lights.wave(t,.42);sound('drum')}}
  return 'Tap the church to meet the night shift.'
 }

 // Giant lanterns answer one another with rings of coloured light.
 function lanterns(){
  sky(scene,moving,{zenith:'#0a0a30',mid:'#2a1f66',horizon:'#8a3f86',haze:'#3c2a66',cloud:'#6a4a94',cover:.35,stars:1.3})
  ground(paving('#4c4a66',9),18,'#8f8db0')
  // Each lantern is a disc of small lamps driven through turning patterns, like the real rotors.
  // Patterns 0-3 fill the disc; 4 is the star, 5 a flower, 6 a pinwheel, 7 opens ring by ring and
  // 8 shows a picture in bulbs. `beat` moves them on; `level` is the current in the wires.
  const vertexShader='varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
  const fragmentShader=`varying vec2 q;uniform float t,beat,level,mode,prev,mixer,seed,kick,fade;uniform sampler2D face;
   vec3 hue(float k){k=mod(k,6.);return k<1.?vec3(1.,.13,.2):k<2.?vec3(1.,.72,.1):k<3.?vec3(.15,.92,.42):k<4.?vec3(.12,.72,1.):k<5.?vec3(.95,.2,.8):vec3(1.,.93,.72);}
   vec3 dance(float m,float ring,float wedge,float n){
    float b=floor(beat+.001),k,r=length(q),a=atan(q.x,q.y);
    if(m<.5)k=ring+b;
    else if(m<1.5)k=ring*.5+b+(mod(wedge,4.)<2.?0.:3.);
    else if(m<2.5)k=floor(mod(wedge+b*2.+ring*2.,n)/n*6.);
    else if(m<3.5)k=mod(ring+b,2.)<1.?wedge:wedge+3.+b;
    else if(m<4.5){
     float f=abs(mod(a+.6283,1.2566)-.6283),edge=.86*.36*.5878/(.86*sin(f)+.36*sin(.6283-f));
     if(r<edge)return mix(vec3(1.,.62,.08),vec3(1.,.95,.75),step(.5,fract((ring-b)*.25)))*1.1;
     return ring>6.5?hue(floor(wedge*.5)+b)*.9:mod(floor(a/.31416+b),2.)<1.?vec3(.85,.05,.2):vec3(.05,.2,.6);
    }else if(m<5.5){
     float s=b*.1963,big=.42+.5*abs(cos(4.*(a+s))),small=.2+.36*abs(cos(3.*(a-s)));
     return r<small?mix(vec3(1.,.85,.3),vec3(1.,.4,.1),r*1.8):r<big?(r>big-.13?vec3(1.,.9,.95):vec3(1.,.16,.55)):vec3(.02,.34,.3)+vec3(0.,.2,.1)*mod(wedge+b,2.);
    }else if(m<6.5){
     float w=a/6.2832*6.+r*2.6-b*.25;return hue(floor(w))*(fract(w)<.58?1.1:.1);
    }else{float on=mod(b,9.);return ring<=on?hue(ring+floor(b/9.))*(ring>on-1.?1.3:.85):vec3(.035,.02,.07);}
    return hue(floor(k)+seed);}
   // The picture is made of finer bulbs, set in rows.
   vec3 paint(){vec2 g=q*21.,c=floor(g)+.5;return texture2D(face,c/42.+.5).rgb*smoothstep(.56,.34,length(g-c))*1.12;}
   void main(){float r=length(q),a=atan(q.x,q.y)/6.2831853+.5;if(r>1.)discard;
    float ring=floor(r*8.),n=ring<1.?8.:ring<3.?16.:ring<6.?32.:48.,w=a*n,wedge=floor(w);
    vec2 c=vec2(fract(w)-.5,fract(r*8.)-.5);
    float petal=smoothstep(.5,.33,abs(c.x)*(1.+.9*smoothstep(-.1,.5,c.y))+max(0.,abs(c.y)-.3)*.9),now=step(r,mixer),pic=step(7.5,mix(prev,mode,now));
    vec3 o=mix(dance(prev,ring,wedge,n),dance(mode,ring,wedge,n),now)*petal*(.92+.3*sin(t*6.-r*9.));
    o=mix(mix(o,vec3(1.,.9,.55),step(r,.13)*.9),paint(),pic)+o*(1.-pic)*kick*exp(-pow((r-mixer)*5.,2.))*1.6;
    o+=vec3(1.,.75,.35)*smoothstep(.02,.0,abs(r-.985))*.8;o=o*level+vec3(.09,.04,.12);
    gl_FragColor=vec4(o,fade>.5?pow(max(0.,1.-r),1.3)*.5*level:1.);}`
  const list=[]
  function parol(x,y,z,r,seed){
   const u={t:{value:0},beat:{value:0},level:{value:1},face:{value:null},mode:{value:4},prev:{value:4},mixer:{value:2},seed:{value:seed*2},kick:{value:0},fade:{value:0}}
   mesh(world,new T.CircleGeometry(r,72),new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader}),x,y,z)
   cyl(world,'#2a1c3a',r*1.03,r*1.03,.22,x,y,z-.14,48).rotation.x=Math.PI/2
   // Scalloped rim of small lamps, on a bamboo frame.
   const n=Math.round(r*15);for(let k=0;k<n;k++){const a=k*tau/n;ball(world,k%2?'#ffd46a':'#e8425e',r*.055,x+r*1.05*Math.sin(a),y+r*1.05*Math.cos(a),z-.05);lights.add(x+r*1.08*Math.sin(a),y+r*1.08*Math.cos(a),z+.05,.3+r*.06,k%2?'#ffd36a':'#ff5d7c',{flicker:.5,phase:k/n+seed*.4})}
   for(const d of [-1,1])rod(world,'#8f6a3c',vec(x+d*r*.75,0,z-.5),vec(x+d*r*.42,y+r*.4,z-.35),.09);rod(world,'#8f6a3c',vec(x-r*.9,y-r*.98,z-.4),vec(x+r*.9,y-r*.98,z-.4),.08)
   // Its colours spill across the ground in front.
   const glow=mesh(world,new T.CircleGeometry(r*1.5,48),new T.ShaderMaterial({uniforms:{...u,fade:{value:1}},vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),x,.025,z+r*.8);glow.rotation.x=-Math.PI/2;glow.scale.y=.75
   list.push(u)
  }
  parol(0,4.5,-5.4,3.45,0);parol(-6.2,4.1,-8.4,2.4,1);parol(6.2,4.1,-8.4,2.4,2)
  const wash=[point(0,3.6,-2.6,'#ff6a80',34,13),point(-5,3,-5.6,'#5ad0ff',14,9),point(5,3,-5.6,'#ffd050',14,9)],tint=new T.Color()
  const power=wash.map(l=>l.intensity),ramp=(f,from,to)=>smooth(f,from,from+.35)*(1-smooth(f,to-.35,to))
  // Lantern k plays the patterns of `modes`, a list of [when,pattern], at moment f.
  function play(k,f,modes,level,beat){
   const u=list[k];let i=0;while(i<modes.length-1&&f>=modes[i+1][0])i++
   u.prev.value=modes[Math.max(0,i-1)][1];u.mode.value=modes[i][1];u.level.value=level;u.beat.value=beat
   const g=f-modes[i][0];u.mixer.value=i?Math.min(2,g*2.2):2;u.kick.value=i?clamp(1-g/1.2,0,1):0
   wash[k].intensity=power[k]*level
  }
  // The duel: the left village shows off, the right one answers, the middle one outdoes them
  // both, and at last all three shine together. Side lanterns stay lit after 7.7 s.
  const parts=[
   [[[0,4],[4.7,7],[5.9,5],[6.8,6],[7.8,4]],f=>ramp(f,4.9,1e9)],
   [[[0,6],[.4,7],[1.3,6],[2.1,3],[7.7,6]],f=>Math.max(ramp(f,.5,2.9),ramp(f,7.6,1e9))],
   [[[0,5],[2.5,7],[3.5,5],[4.3,2],[7.7,5]],f=>Math.max(ramp(f,2.7,5),ramp(f,7.6,1e9))]
  ]
  let duel=-99
  // The secret behind the lanterns (stops/sanfernando.js) holds the show and drives it by itself.
  const show=world.userData.lanterns={play,held:false,cheer:[0,0],list}
  moving.push(t=>{
   const f=t?t-duel:99
   list.forEach((u,k)=>{u.t.value=t;wash[k].color.lerp(tint.setHSL([.97,.14,.4,.56,.86][Math.floor(t*.75+k*2)%5],.85,.6),.07)})
   if(show.held)return
   parts.forEach(([modes,on],k)=>{const rest=1-smooth(f,0,.4);play(k,f,modes,Math.max(rest,.1+.9*on(f)),f<10?f*4.5:t*2.2)})
   const all=ramp(f,7.8,10.4);show.cheer[0]=Math.max(all,ramp(f,.9,2.9),.6*ramp(f,5,7.8));show.cheer[1]=Math.max(all,ramp(f,3.1,5),.6*ramp(f,5,7.8))
  })
  // Star lanterns with paper tails hang on bamboo either side of the path.
  function hang(x,y,z,s,col){
   const o=live(group(world,x,y,z))
   mesh(o,new T.ExtrudeGeometry(starShape(.4,1),{depth:.16,bevelEnabled:true,bevelSize:.06,bevelThickness:.12,bevelSegments:1}),lit(col),0,-1.1,-.08).scale.setScalar(.78);mesh(o,new T.TorusGeometry(.82,.05,6,28),lit('#ffe49a'),0,-1.1,0)
   for(const d of [-1,1])for(let k=0;k<6;k++)box(o,lit(k%2?'#ffe9b0':col),.035,.55,.02,d*.46+(k-2.5)*.045,-2,0).rotation.z=(k-2.5)*.07
   rod(o,'#cdb07a',vec(0,0,0),vec(0,-.4,0),.02);o.scale.setScalar(s);fuse(o);sway(o,.09,1.3,x);lights.add(x,y-1.1*s,z+.1,1.9*s,col,{flicker:.12})
  }
  for(const d of [-1,1]){
   rod(world,'#a98045',vec(d*4.6,0,.9),vec(d*4.7,4,.9),.075);rod(world,'#a98045',vec(d*8.4,0,.6),vec(d*8.3,4.2,.6),.075);rod(world,'#a98045',vec(d*4.2,3.75,.9),vec(d*8.7,4,.6),.06)
   hang(d*5.15,3.8,.85,.66,d>0?'#ff5470':'#ffc23e');hang(d*6.4,3.85,.75,.84,d>0?'#35d0ae':'#ff5fa8');hang(d*7.6,3.9,.65,.66,d>0?'#ffc23e':'#53b8ff')
   for(let k=0;k<4;k++)palm(d*(7.6+k*1.5),-3-k*3.1,5.6+k*.9+(k%2),-d*.07)
   palm(d*9.4,1.5,6.2,-d*.1);string(vec(d*8.3,4.2,.6),vec(d*9.4,5.6,-8),.5,16,{tints:['#ff5d7c','#ffd36a','#5fe0c0']})
  }
  // A painted jeepney has brought half the neighbourhood.
  const j=group(world,-5.3,0,-2.2);j.rotation.y=.5
  for(const [c,w,h,d,x,y] of [['#d9dde8',2.9,.72,1.35,-.2,.95],['#c92d4b',2.9,.22,1.38,-.2,.86],['#ffc23e',2.9,.08,1.4,-.2,1.05],['#2f7fc0',2.9,.1,1.4,-.2,.7],['#e7ebf4',1,.62,1.2,1.62,.82],['#c92d4b',2.95,.13,1.45,-.2,2.02],['#ffc23e',2.2,.13,.9,-.35,2.15]])box(j,c,w,h,d,x,y,0)
  for(let k=0;k<5;k++)box(j,'#d9dde8',.07,.72,.07,-1.55+k*.66,1.65,.64);box(j,lit('#d99a4c'),2.6,.5,.9,-.25,1.63,0)
  for(const x of [-1.1,1.45])for(const d of [-1,1]){cyl(j,'#1d1a26',.34,.34,.2,x,.36,d*.62,16).rotation.x=Math.PI/2;cyl(j,'#d9dde8',.15,.15,.22,x,.36,d*.62,10).rotation.x=Math.PI/2}
  for(const d of [-1,1])ball(j,lit('#fff1bd'),.13,2.14,.86,d*.42);for(let k=0;k<4;k++)box(j,'#8f97a8',.04,.3,.1,2.14,.8,(k-1.5)*.14)
  // A bamboo stand with steaming purple rice cakes.
  const st=group(world,5.5,0,-1.4);box(st,'#a07842',2.2,.85,1,0,.43,0);for(let k=0;k<9;k++)cyl(st,'#c39a58',.09,.09,.86,(k-4)*.26,.43,.52,7);for(const d of [-1,1])cyl(st,'#8f6a3c',.05,.05,2.3,d,1.15,.3,7)
  box(st,'#b8925a',2.7,.14,1.8,0,2.32,.1).rotation.x=.2;for(let k=0;k<12;k++)box(st,k%2?'#a27d48':'#c9a469',.2,.34,.05,(k-5.5)*.225,2,.98)
  for(let k=0;k<6;k++){box(st,'#3f8a4a',.3,.03,.44,(k-2.5)*.33,.9,.15);cyl(st,'#8a4bb0',.07,.07,.3,(k-2.5)*.33,.98,.15,8).rotation.x=Math.PI/2}steam(5.1,1,-1.2,.8);lights.add(5.5,1.9,-.9,2,'#ffb25a',{flicker:.08})
  figure(world,5.6,-2.1,{coat:'#e0a030',skin:'#b67c4e',hat:'straw',s:.74,arms:1})
  // The crowd faces the light and jumps when it changes.
  const crowd=[]
  for(let k=0;k<18;k++){const d=k%2?1:-1;crowd.push(figure(world,d*(1.75+(k>>1)*.56),-1.9-(k%4)*.42-(k>11?.3:0),{coat:['#e2485e','#f1b23c','#3aa58c','#4c79c4','#b857a4','#f0e4d0'][k%6],skin:['#b67c4e','#a56b42','#c98f60'][k%3],skirt:k%3===1?'#5a3a72':0,hair:'#1f1622',s:k%5===2?.46:.66,turn:Math.PI-d*.25,arms:k%3?0:2}))}
  moving.push(t=>{crowd.forEach((o,k)=>{o.position.y=Math.abs(Math.sin(t*(2.6+(k%3)*.4)*(show.cheer[k%2]>.5?2:1)+k))*(.05+show.cheer[k%2]*.34);o.rotation.z=.06*Math.sin(t*2.2+k)})})
  zone(0,4.5,-5.4,7,7,1);zone(-6.3,3.5,-8.4,4.6,4.6,1);zone(6.3,3.5,-8.4,4.6,4.6,1)
  // Three judges at a table hold up their points after every turn.
  const POINTS=['8 9 8','9 8 9','10 10 10'].map(p=>p.split(' ')),sheet=canvas(384,384,g=>{
   g.textAlign='center';g.textBaseline='middle';g.font='900 82px Georgia,serif'
   POINTS.forEach((row,y)=>row.forEach((p,x)=>{g.fillStyle=y>1?'#ffd35c':'#fff3da';g.fillRect(x*128,y*128,128,128);g.strokeStyle='#c22a48';g.lineWidth=10;g.strokeRect(x*128+9,y*128+9,110,110);g.fillStyle='#a81c3c';g.fillText(p,x*128+64,y*128+70)}))
  }),paper=new T.MeshBasicMaterial({map:sheet,side:T.DoubleSide,color:'#e6dcd0'})
  const jury=group(world,2.95,0,.1);jury.rotation.y=-.12
  box(jury,'#b8324c',2.3,.1,.62,0,.66,-.5);box(jury,'#e9b949',2.3,.13,.03,0,.57,-.18);for(const d of [-1,1])box(jury,'#7c4b2c',.1,.62,.5,d*1.05,.31,-.5)
  const cards=[0,1,2].map(k=>{
   figure(jury,(k-1)*.72,0,{coat:['#3aa58c','#f1b23c','#b857a4'][k],skin:['#a56b42','#c98f60','#b67c4e'][k],hair:'#1f1622',hat:k===1?'straw':0,s:.62,turn:Math.PI})
   const o=live(group(jury,(k-1)*.72,0,.12)),faces=POINTS.map((_,y)=>{const g=new T.PlaneGeometry(.7,.7),uv=g.attributes.uv;for(let j=0;j<4;j++)uv.setXY(j,(k+uv.getX(j))/3,(2-y+uv.getY(j))/3);return mesh(o,g,paper,0,.52,.03)})
   rod(o,'#cda066',vec(0,-.5,0),vec(0,.5,0),.03);return {o,faces}
  })
  moving.push(t=>{
   const f=t&&!show.held?t-duel:99,turn=f<4?0:f<7?1:2
   cards.forEach(({o,faces},k)=>{const up=[ramp(f,2.2+k*.12,3.6),ramp(f,4.4+k*.12,5.8),ramp(f,8.1+k*.12,10.4)][turn];o.visible=up>.02;o.position.y=.55+1.05*up;o.rotation.z=.07*Math.sin(t*7+k)*up;faces.forEach((q,y)=>q.visible=y===turn)})
  })
  go=t=>{if(show.held)return;duel=t;sound('lanternDuel');lights.wave(t,.8)}
  return 'Tap a lantern to start the battle of the villages.'
 }

 // Summer dusk on the harbour, with a choir on the steps.
 function harbour(){
  sky(scene,moving,{zenith:'#1f3f86',mid:'#7a6fb0',horizon:'#f0936a',haze:'#f2a878',sun:[-.5,.05,-1],sunTint:'#7a3c14',cloud:'#f0908c',cover:.75,stars:.5})
  // Evening water: long ripples carrying the sunset and the pale roofs.
  const sea=new T.ShaderMaterial({uniforms:{t:{value:0},song:{value:0}},vertexShader:'varying vec3 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
   fragmentShader:`varying vec3 p;uniform float t,song;
   void main(){float far=smoothstep(2.,-42.,p.z);vec3 o=mix(vec3(.02,.19,.3),vec3(.5,.42,.48),far);
    float r=.6*sin(p.z*5.+sin(p.x*.7+t*.6)*1.4+t*1.1)+.4*sin(p.x*2.1+p.z*9.-t*1.7);
    o+=vec3(.95,.55,.32)*smoothstep(.5,1.,r)*(.14+.4*exp(-pow((p.x-p.z*.48+2.)*.16,2.)));
    o+=.6*(vec3(1.,.86,.66)+.5*song*vec3(.1,-.2,.6))*exp(-pow((p.x-1.6)/5.2,2.))*exp(-abs(p.z+6.2)*.42)*smoothstep(-.2,.9,r)*.5;
    gl_FragColor=vec4(o,1.);
    #include <colorspace_fragment>
   }`})
  mesh(world,new T.PlaneGeometry(160,90),sea,0,-.06,-44.4).rotation.x=-Math.PI/2
  ridge(-50,-1,3.6,['#4c5a78','#6e6a84'],{width:130,seed:2,rough:.35,step:2.4})
  // City lights beyond the point.
  for(let k=0;k<19;k++){const x=7+k*1.35,h=2+random()*4.6,z=-25-random()*3;box(world,k%2?'#4a5a80':'#5d6488',1.15,h,1.2,x,h/2,z);for(let y=.5;y<h-.2;y+=.42)for(const q of [-.34,0,.34])if(random()>.45)box(world,lit('#ffd390'),.16,.16,.04,x+q,y,z+.62)}
  cyl(world,'#c9b98e',.16,.22,6.6,10.6,3.3,-24,10);cyl(world,'#e2b451',.72,.42,.75,10.6,6.8,-24);cyl(world,'#e2b451',.42,.7,.3,10.6,7.3,-24);cyl(world,'#c9b98e',.03,.06,1.7,10.6,8.2,-24,6)
  // The great arch, its deck and four stone pylons.
  const steel='#39445e',bz=-20,bx=-6.5,span=11.5,lo=[],hi=[]
  for(let k=0;k<=20;k++)for(const [list,r,y] of [[lo,5.4,1.7],[hi,5.7,2.9]])list.push(vec(bx+(k/20-.5)*2*span,y+r*4*k/20*(1-k/20),bz))
  const at=(p,z)=>p.clone().setZ(bz+z)
  for(const d of [-.55,.55]){for(const p of [lo,hi])thread(world,steel,p.map(q=>at(q,d)),.11);for(let k=0;k<20;k++){rod(world,steel,at(lo[k],d),at(hi[k],d),.05);rod(world,steel,at((k%2?lo:hi)[k],d),at((k%2?hi:lo)[k+1],d),.05)}}
  box(world,steel,44,.3,1.5,bx,2.75,bz);for(let k=1;k<20;k++)if(lo[k].y>2.9)rod(world,steel,vec(lo[k].x,2.8,bz+.55),at(lo[k],.55),.035)
  for(const d of [-1,1])for(const q of [-1,1])box(world,'#d2b795',1.05,5.3,.7,bx+d*(span+.5),2.6,bz+q*1.1)
  for(let k=0;k<26;k++)lights.add(bx-13+k,3.05,bz+.8,.7,'#ffd18a',{flicker:.05,phase:k/26})
  for(let k=1;k<20;k++)lights.add(hi[k].x,hi[k].y+.12,bz+.6,.5,'#ffe9bd',{phase:.4+k/30})
  // White sails: each is a slice of one sphere, fanned from two feet to a ridge. All of them are a
  // single mesh, and every point also knows its place on the ball they can be put together into.
  const song={value:0},clock={value:0},lift={value:[0,0,0,0,0,0]},pose={value:new T.Vector3()},sails=[[],[],[],[],[],[]],panes=[[],[]]
  const shellMat=new T.MeshStandardMaterial({color:'#e8dccd',roughness:.5,side:T.DoubleSide})
  shellMat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{song,clock,lift,pose})
   // pose holds how far the ball has turned, how wide it stands open, and how brightly its seams glow.
   s.vertexShader=s.vertexShader.replace('void main() {',`attribute vec3 home,round,slot;uniform float lift[6];uniform vec3 pose;varying vec3 wp,seam;
    vec3 swing(vec3 p,float m){float a=slot.x*1.047198*m,b=-1.570796*m,c=pose.x*m;p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.yz;p.xz=mat2(cos(c),sin(c),-sin(c),cos(c))*p.xz;return p;}
    void main() {float m=lift[int(slot.y+.5)];`)
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=swing(normalize(mix(normal,round,m)),m);')
    .replace('#include <begin_vertex>',`vec3 transformed=swing(mix(position-home,round*1.95,m)+vec3(0.,pose.y*m,0.),m)+mix(home,vec3(2.2,5.75,-9.),m)+vec3(0.,1.3,-.6)*sin(m*3.1416);
     wp=transformed;seam=vec3(slot.z,pose.z*m,m);`)
   s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 wp,seam;uniform float song,clock;void main() {').replace('#include <emissivemap_fragment>',`float band=wp.x*.55+wp.y*.8-clock*1.3;vec3 wash=.5+.5*cos(band+vec3(0.,2.1,4.2));totalEmissiveRadiance+=mix(vec3(.07,.04,.03),wash*vec3(.6,.3,.55),song*.8);
    totalEmissiveRadiance+=vec3(1.6,.95,.3)*seam.y*smoothstep(.9,.96,abs(seam.x));if(!gl_FrontFacing)totalEmissiveRadiance+=vec3(.7,.33,.08)*pow(seam.z,4.);
    diffuseColor.rgb*=.94+.06*step(.08,fract(wp.y*3.+abs(wp.z)*1.2));`)
  }
  function shell(x,z,s,dir=1,w=.62){
   const [p,round,home,slot,ix,cut]=sails,N=12,mouth=[],k=cut.length,turn=[0,1,2,3,-2,-1][k];cut.push(k)
   for(const side of [1,-1]){
    const foot=vec(.18,0,side*w),from=p.length/3
    for(let a=0;a<=N;a++)for(let b=0;b<=6;b++){
     const f=a/N,e=b/6,q=foot.clone().lerp(vec(-1.12+f*1.62,.02+1.5*Math.sin(f*1.32)**.86,0),e),bulge=Math.sin(e*Math.PI)*.17
     q.add(vec(bulge*.05,bulge*.32,side*bulge*.95));p.push(x+q.x*dir*s,1.02+q.y*s,z+q.z*s);home.push(x,1.02+.7*s,z);slot.push(turn,k,2*f-1)
     // On the ball the feet are the poles, and the ridge is a piece of the equator.
     const wide=(f-.5)*tau/6*dir,up=e*Math.PI/2;round.push(Math.sin(up)*Math.sin(wide),Math.sin(up)*Math.cos(wide),side*Math.cos(up))
     if(a<N&&b<6){const o=from+a*7+b,order=side*dir>0?[0,7,1,1,7,8]:[0,1,7,1,8,7];ix.push(...order.map(j=>o+j))}
     if(a===N)mouth.push(q)
    }
   }
   // Warm glass closes the open mouth.
   const [gp,gi]=panes,at=gp.length/3;for(let k=0;k<7;k++){for(const q of [mouth[k],mouth[k+7]])gp.push(x+(q.x-.09)*dir*s,1.02+q.y*.96*s,z+q.z*.95*s);if(k<6){const q=at+k*2;gi.push(q,q+1,q+2,q+1,q+3,q+2)}}
  }
  const surface=(p,ix,m,more={})=>{const g=new T.BufferGeometry();for(const [name,a] of Object.entries({position:p,...more}))g.setAttribute(name,new T.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();const o=mesh(world,g,m);o.userData.keep=true;o.frustumCulled=false;return o}
  const oz=-9.6
  box(world,'#b98563',12.6,.7,5.2,1.9,.3,oz);box(world,'#a57053',11.4,.4,4.4,1.9,.82,oz);for(let k=0;k<6;k++)box(world,'#d3a17c',3.2,.12,.4,-3.7,.14+k*.13,oz+2.2-k*.34)
  shell(-1.7,oz-.2,2.25);shell(.5,oz-.2,2.72);shell(2.95,oz-.2,2.15);shell(5.2,oz,1.35,-1);shell(6.9,oz+.9,1.25);shell(-3.7,oz+1.2,1.05,-1)
  surface(sails[0],sails[4],shellMat,{round:sails[1],home:sails[2],slot:sails[3]});const glass=surface(...panes,new T.MeshBasicMaterial({color:'#e39a55',side:T.DoubleSide}))
  // Put together, the sails make a bauble, so it gets a gold cap and a loop to hang it by.
  const cap=live(group(world,2.2,7.6,-9));cyl(cap,'#f0b63f',.34,.4,.3,0,.08,0,16);mesh(cap,new T.TorusGeometry(.2,.05,8,18),'#ffd27a',0,.42,0);fuse(cap);cap.visible=false
  for(let k=0;k<20;k++)lights.add(-4.2+k*.64,.66,oz+2.7,.7,'#ffc27a',{flicker:.1,phase:.3+k/40})
  // Boats: a green and cream ferry, and small sails with lanterns.
  const boat=live(group(world,0,.05,-3.6)),cream='#f4e4bd',green='#1f6b4c',cabin=lit('#ffd892')
  for(const [c,w,h,d,y] of [[green,3.3,.42,1.05,.2],[cream,3.2,.52,.92,.66],[cabin,2.9,.24,.95,.68],[cream,2.3,.4,.8,1.12],[cabin,2,.17,.83,1.14],[green,3.3,.09,1,.95],[green,2.4,.09,.9,1.36]])box(boat,c,w,h,d,0,y,0)
  for(const d of [-1,1]){cyl(boat,green,.525,.525,.42,d*1.65,.2,0,16).scale.x=1.2;box(boat,cream,.42,.34,.5,d*.75,1.55,0)}
  for(let k=0;k<9;k++)box(boat,cream,.09,.3,.97,-1.35+k*.337,.68,0);cyl(boat,'#f0b63f',.16,.18,.5,0,1.62,0);cyl(boat,'#1d2338',.165,.165,.12,0,1.86,0)
  mesh(boat,new T.TorusGeometry(.2,.055,6,18),fir,1.95,.7,.44);fuse(boat);boat.scale.setScalar(.92);moving.push(t=>{boat.position.x=-1.5+6.8*Math.sin(t*.13+.7);boat.rotation.z=.02*Math.sin(t*1.7);boat.position.y=.03*Math.sin(t*1.3)})
  for(const [x,z,s,c] of [[-6.4,-7,.9,'#fff2dc'],[-9.3,-10,1.1,'#f26b5a'],[8.6,-5.6,.8,'#ffd27a']]){
   const b=live(group(world,x,0,z)),sail=new T.Shape();sail.moveTo(0,0);sail.lineTo(.95,0);sail.lineTo(0,1.9)
   ball(b,'#733c35',1,0,.12,0).scale.set(.78,.22,.26);cyl(b,'#d8c19a',.025,.03,2.3,0,1.3,0,6);mesh(b,new T.ShapeGeometry(sail),double(c),.05,.42,0).rotation.y=.3;fuse(b);b.scale.setScalar(s)
   moving.push(t=>{b.rotation.z=.05*Math.sin(t*1.1+x);b.position.x=x+.7*Math.sin(t*.12+x)})
  }
  // Timber promenade with a bunting-hung choir stage on the left.
  const deck=canvas(512,512,(g,w)=>{for(let k=0;k<16;k++){g.fillStyle=['#b98254','#c48d5e','#ad784c','#bf8657'][k%4];g.fillRect(0,k*32,w,32);g.fillStyle='#59372c';g.fillRect(0,k*32,w,2.5);for(let q=0;q<2;q++)g.fillRect((q*256+(k%2)*128)%w,k*32,2.5,32);g.fillStyle='#6f452f22';for(let q=0;q<26;q++)g.fillRect(random()*w,k*32+4+random()*24,40+random()*120,1.5)}})
  deck.wrapS=deck.wrapT=T.RepeatWrapping;deck.repeat.set(5,2.4)
  const floor=mesh(world,new T.PlaneGeometry(40,17),new T.MeshStandardMaterial({map:deck,roughness:.8}),0,.24,7.6);floor.rotation.x=-Math.PI/2;floor.userData.flat=true;box(world,'#6b4433',40,.5,.24,0,0,-.95)
  for(let k=-6;k<=6;k++)if(k>-1||k<-4){cyl(world,'#6b4433',.09,.1,1,k*1.9,.72,-.75,8);ball(world,light,.1,k*1.9,1.32,-.75);lights.add(k*1.9,1.32,-.75,1,'#ffc06a',{flicker:.12,phase:.2})}
  thread(world,'#e8dcc0',[vec(-.2,1.05,-.75),vec(3,.92,-.75),vec(6,1.02,-.75),vec(12,1,-.75)],.035)
  for(let k=0;k<3;k++)box(world,k%2?'#a5413d':'#8d3036',4.4,.34,.75,-4.05,.42+k*.3,.55-k*.72)
  const choir=[]
  for(let r=0;r<3;r++)for(let k=0;k<5-(r%2);k++){
   const q=choir.length,o=figure(world,-4.05+(k-2+(r%2)*.5)*.82,.55-r*.72,{coat:['#f7f0e2','#d23c48','#f7f0e2','#2f8f86'][q%4],skin:['#e9b48c','#8b5638','#d79a6c','#5f3a28','#f2c7a2'][q%5],hair:['#5a3a24','#1f1622','#c89b52','#2a1a1a','#a5552c'][q%5],hat:q%3===1?0:'santa',skirt:q%2?'#3b4a6c':0,hold:'book',y:.59+r*.3,s:.6,turn:.32})
   const m=ball(o,'#7a2630',.055,0,1.27,.33);m.scale.z=.02;choir.push([o,m])
  }
  const maestro=figure(world,-1.75,.9,{coat:'#24304f',hat:'santa',s:.66,y:.24,turn:-2.2,arms:2})
  string(vec(-6.7,4.3,.3),vec(-1.3,4.3,.3),.42,18,{phase:.1,span:.4});for(const x of [-6.7,-1.3])cyl(world,'#6b4433',.06,.08,4.2,x,2.3,.3,8)
  string(vec(-1.3,4.3,.3),vec(8.8,5.4,1),.6,26,{phase:.5,span:.5})
  for(let k=0;k<15;k++)flag(-6.5+k*.37,3.55+.2*Math.abs(k-7)/7,.5,.32,.36,['#e2485e','#ffc64c','#2f9c94','#fff2dc'][k%4])
  // Families on blankets wave candles for the last verse.
  const fans=[]
  for(const [x,z,col] of [[4.2,1.2,'#e2485e'],[6.5,.5,'#2f9c94'],[-6.9,3.6,'#ffc64c'],[5.9,3.3,'#4c79c4']]){
   box(world,col,1.7,.03,1.15,x,.27,z).rotation.y=.2
   for(const d of [-1,1]){const n=fans.length,s=d>0?.52:.62;fans.push(figure(world,x+d*.42,z,{coat:['#ffd27a','#6fc3b4','#f08a72','#f7f0e2'][n%4],skin:['#d79a6c','#8b5638','#f2c7a2'][n%3],hat:n%2?'straw':0,s,y:.2,turn:Math.PI*.8*(x>0?-1:1),arms:2}));lights.add(x+d*.42,.2+1.95*s,z,.65,'#ffd68a',{flicker:.3,phase:.1})}
  }
  box(world,'#4f86b8',.75,.42,.5,4.95,.45,2.1);box(world,'#f7f0e2',.78,.12,.53,4.95,.7,2.1)
  palm(8.6,2.6,6.6,-.1,.2);palm(-9.2,1.6,6.9,.09,.2)
  const note=(c,s)=>canvas(64,64,g=>{g.fillStyle=c;g.font='52px serif';g.textAlign='center';g.fillText(s,32,49)})
  let k1=0,sung=-99,again=false
  for(const [map,o] of [[note('#fff3c9','♪'),0],[note('#ffd27a','♫'),.5]])drift(map,6,(s,t,k)=>{const f=(t*.19+k/6+o/6)%1;s.position.set(-4.4+(k%3)*.9+f*(2.6+k*.5)+.35*Math.sin(t*1.4+k*2),2.6+f*4.2,.3-f*3);s.scale.setScalar(.34+.3*f);s.material.opacity=Math.sin(f*Math.PI)*(.3+.7*k1)})
  moving.push(t=>{
   const s=t-sung;k1=t?smooth(s,0,1)*(1-smooth(s,9,11)):.5;song.value+=(k1-song.value)*.08;sea.uniforms.song.value=song.value;sea.uniforms.t.value=clock.value=t
   choir.forEach(([o,m],k)=>{o.rotation.z=(.035+.05*k1)*Math.sin(t*1.6);m.scale.y=.018+.045*(.3+.7*k1)*Math.abs(Math.sin(t*3.2+k*.5))})
   fans.forEach((o,k)=>o.rotation.z=.09*Math.sin(t*1.6+(k>>1)))
   if(again&&s>9.2)go(t)
   maestro.rotation.z=.16*k1*Math.sin(t*3.2)
   // The sails leave one by one, close into a ball, turn, open like an orange and go home again.
   for(let k=0;k<6;k++)lift.value[k]=smooth(s,.4+k*.17,2.1+k*.17)*(1-smooth(s,6.9+k*.15,8.3+k*.15))
   // The glass bows out while its roof is away.
   glass.scale.y=1-.97*lift.value[2];glass.position.y=1.02*(1-glass.scale.y)-.15*lift.value[2]
   pose.value.set(s>0&&s<10?1.2+s*.75:0,1.1*(1-smooth(s,2.8,3.25))+.95*smooth(s,6.1,6.8),smooth(s,3.15,3.3)*(1-smooth(s,5.9,6.4))*(1+2*Math.exp(-Math.abs(s-3.3)*4)))
   const on=smooth(s,3.2,3.45)*(1-smooth(s,5.9,6.1));cap.visible=on>0;cap.scale.setScalar(on+.35*Math.sin(on*Math.PI));cap.rotation.y=-s
  })
  point(-3.6,3.4,2.2,'#ffb868',20,9);point(1.4,2.2,-6.2,'#ffa866',13,11)
  zone(-4.05,1.9,0,4.6,3,2.4);zone(1.7,2.9,oz,12,4.4,4)
  go=t=>{
   // A tap on the way home is remembered until every sail is back.
   if(t-sung<9.2){again=t-sung>6;return}
   sung=t;again=false;lights.wave(t,.4);sound('choir');sound('whoosh',.4);sound('ring',3.2);sound('whoosh',6.9)
   // Fireworks from the bridge as the last seam closes, and a shower of gold when it opens.
   for(let k=0;k<4;k++)sparks.burst(vec(-8.5+k*3.1,7.4+(k%2)*1.4,-15),{shape:['willow','ball','ring','heart'][k],scale:2.4,delay:3.3+k*.7,n:130});sound('boom',3.3);sound('boom',4.7)
   sparks.burst(vec(2.2,5.75,-9),{shape:'ring',scale:3.6,delay:3.25,n:90});sparks.burst(vec(2.2,5.75,-9),{shape:'star',scale:2.6,delay:6.3,n:130})
  }
  return 'Tap the white sails. They are only parked there.'
 }

 // A hillside above the city as the last pink light climbs the peaks.
 function heights(){
  sky(scene,moving,{zenith:'#34407f',mid:'#a06aa0',horizon:'#ffb48e',haze:'#ffd0a8',sun:[-.75,.02,-.75],sunTint:'#ff9c66',cloud:'#ff9fa0',cover:.6,stars:.45})
  // Snowfields that catch the light long after the city has lost it.
  const rose={value:.55},snowfield=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85})
  snowfield.onBeforeCompile=s=>{
   s.uniforms.rose=rose
   s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 wp;void main() {wp=(modelMatrix*vec4(position,1.)).xyz;')
   s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 wp;uniform float rose;void main() {').replace('#include <emissivemap_fragment>','float up=smoothstep(3.,13.,wp.y);diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.3,.46),up*clamp(rose-.55,0.,1.));totalEmissiveRadiance+=vec3(1.,.3,.34)*up*(.02+rose*.24)*(.5+.5*diffuseColor.g);')
  }
  ridge(-46,-3,16.5,['#5a4a7a','#7f6092','#a87c9e','#f3d3da','#fff4f2','#fffaf8'],{width:120,seed:3,step:2.6,depth:13,rough:1.1,material:snowfield}).userData.keep=true
  ridge(-34,-4,9.4,['#4a4470','#6a5580','#9a6d86'],{width:100,seed:8,step:2.2,depth:8})
  // A valley of lights below the terrace.
  const base=-5.4;mesh(world,new T.PlaneGeometry(130,60),new T.MeshStandardMaterial({color:'#5a5570'}),0,base,-36).rotation.x=-Math.PI/2
  const facade=canvas(128,256,(g,w,h)=>{g.fillStyle='#4a5c86';g.fillRect(0,0,w,h);for(let y=6;y<h;y+=14)for(let x=6;x<w;x+=15){const k=random();g.fillStyle=k>.66?(k>.88?'#fff0c4':'#ffc36e'):'#3b4b76';g.fillRect(x,y,9,8)}})
  const glass=new T.MeshStandardMaterial({color:'#9fb0d8',map:facade,emissive:'#ffffff',emissiveMap:facade,emissiveIntensity:.32,roughness:.4})
  const city=new T.InstancedMesh(new T.BoxGeometry(),glass,70),block=new T.Object3D(),tone=new T.Color(),roofs=[];world.add(city)
  for(let k=0;k<70;k++){const x=(random()-.5)*46,w=.9+random()*.7,h=1.7+random()*3.3+(Math.abs(x-5)<5?random()*2.4:0);block.position.set(x,base+h/2,-13-random()*17);block.scale.set(w,h,w);roofs.push([x,base+h,block.position.z+w*.6,w]);block.updateMatrix();city.setMatrixAt(k,block.matrix);city.setColorAt(k,tone.set(['#b9c6ea','#e3b7b4','#98a6cf','#d9cbd6'][k%4]))}
  // The tall glass tower tapers toward a small crown.
  mesh(world,new T.CylinderGeometry(.78,1.14,13.4,4),glass,5.4,base+6.7,-17.5).rotation.y=.5;mesh(world,new T.CylinderGeometry(.55,.74,1.1,4),lit('#ffd9a0'),5.4,base+13.9,-17.5).rotation.y=.5;lights.add(5.4,base+14.9,-17.5,1.6,'#ff6a5a',{flicker:.6})
  for(let k=0;k<230;k++)lights.add((random()-.5)*44,base+.25+random()*1.4,-11-random()*22,.35+random()*.35,['#ffc069','#ffe2a8','#ff9a58'][k%3],{flicker:.2,phase:random()*1.4})
  // A dry summer hill with a stone wall, wildflowers and one stout native palm.
  const rise=x=>smooth(Math.abs(x),6,16)*2.6,g=new T.PlaneGeometry(70,24,40,14),p=g.attributes.position
  for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),edge=smooth(y,6.5,12);p.setZ(k,-edge*4.5+(Math.abs(x)>3.4?.28*Math.sin(x*1.3+y)*Math.sin(y*1.9)+.15:0)+rise(x)*(1-edge))}g.computeVertexNormals()
  const terrace=mesh(world,g,new T.MeshStandardMaterial({color:'#93874f',flatShading:true,roughness:1}),0,-.02,7.4);terrace.rotation.x=-Math.PI/2;terrace.userData.flat=true
  const path=mesh(world,new T.PlaneGeometry(4.6,14),new T.MeshStandardMaterial({map:paving('#b78f76',8),roughness:.95}),0,.03,6.2);path.rotation.x=-Math.PI/2;path.userData.flat=true
  for(let k=-9;k<=9;k++){const h=.62+random()*.14;mesh(world,new T.BoxGeometry(.92,h,.5),stone(['#b99583','#a5836f','#c9a48c'][(k+9)%3]),k*.93,h/2,-1.35);if(k%4===0){box(world,'#8f6d5c',.5,1,.55,k*.93,.5,-1.3);lights.add(k*.93,1.2,-1.3,1.1,'#ffb760',{flicker:.15,phase:.1});ball(world,light,.12,k*.93,1.14,-1.3)}}
  for(let k=0;k<120;k++){const x=(k%2?1:-1)*(2.7+random()*6),z=-.8+random()*7,y=.1+rise(x);cone(world,['#8f9448','#b0a552','#828a48'][k%3],.07,.3+random()*.3,x,y+.15,z);if(k%3===0)ball(world,['#ff9a3c','#f7d34a','#e2607a'][k%9/3|0],.075,x+.06,y+.46,z)}
  palm(-6.9,.4,4,.02,.1,.3)
  // Red cabins rise from beside the path to the far hill.
  const A=vec(10.8,4.9,1.6),B=vec(-10.5,9.4,-17),along=f=>A.clone().lerp(B,f).add(vec(0,-3.4*f*(1-f),0)),iron='#2b2740'
  for(const s of [0,1])thread(world,iron,Array.from({length:21},(_,k)=>along(k/20).add(vec(s*.8,s*.15,-s*1.5))),.035)
  for(const d of [-1,1])rod(world,'#4a3b55',vec(-9.6+d*.9,-4,-16.2),vec(-9.6+d*.25,9.2,-16.2),.12);box(world,'#4a3b55',2.4,.2,.5,-9.6,9.2,-16.2)
  const cabins=[];let shone=-99
  for(let k=0;k<4;k++){
   const o=live(group(world)),b=group(o,0,-1.55,0),paint='#d3202f',dark='#b3182a';rod(o,iron,vec(0,0,0),vec(0,-.75,0),.05);box(o,iron,.7,.1,.14,0,0,0)
   box(b,paint,1.9,.62,1.3,0,-.5,0);box(b,dark,1.7,.16,1.15,0,-.88,0);box(b,paint,1.92,.16,1.32,0,.68,0);cyl(b,dark,.55,.92,.22,0,.86,0,16);box(b,'#fff0d8',1.93,.08,1.33,0,-.2,0)
   for(const x of [-.9,-.02,.86])for(const z of [-.6,.6])box(b,paint,.09,.85,.09,x,.22,z);box(b,lit('#ffc877'),1.7,.05,1.1,0,.57,0);box(b,'#7a3040',1.7,.8,.03,0,.2,-.6)
   for(let q=0;q<2;q++)figure(b,(q-.5)*.8,.1,{coat:['#ffd27a','#3aa58c','#f7f0e2','#7b4a92'][(k+q)%4],skin:['#d79a6c','#b67c4e','#e9b48c'][(k+q)%3],hat:(k+q)%2?'santa':'straw',s:.52,y:-.5,arms:2}).userData.live=false
   mesh(b,new T.TorusGeometry(.26,.075,7,18),'#1f7a52',0,-.48,.7);ball(b,'#ffd27a',.07,0,-.73,.74)
   fuse(o);const l=hot(o,0,-1.3,.5,1.7).material;l.blending=T.AdditiveBlending;l.opacity=.5;cabins.push(o)
  }
  moving.push(t=>cabins.forEach((o,k)=>{const up=k%2===0,f=(t*.017+k*.25+.13)%1;o.position.copy(along(up?f:1-f));if(!up)o.position.add(vec(.8,.15,-1.5));o.rotation.z=.045*Math.sin(t*1.1+k)+clamp(1-(t-shone)/3,0,1)*.12*Math.sin(t*7);o.rotation.y=-.35}))
  // Cold peach and wheat drinks for the climb, a hillside summer favourite.
  const st=group(world,-4.75,.05,-.1);box(st,'#e2ad4a',1.7,.8,.85,0,.55,0);box(st,'#c8453f',1.75,.14,.9,0,.98,0);for(const d of [-1,1]){cyl(st,'#5a3b30',.3,.3,.09,d*.55,.3,.48,16).rotation.x=Math.PI/2;cyl(st,'#8a5a3c',.035,.035,1.6,d*.78,1.75,0,6)}
  for(let k=0;k<8;k++)mesh(st,new T.ConeGeometry(1.25,.5,4,1,true,k*tau/8,tau/8),double(k%2?'#fff0d8':'#d3303c'),0,2.72,0)
  for(let k=0;k<5;k++){cyl(st,'#f0a040',.1,.075,.3,-.6+k*.3,1.2,.15,10);cyl(st,'#ffe2a0',.1,.1,.04,-.6+k*.3,1.36,.15,10);ball(st,'#e8863a',.055,-.58+k*.3,1.4,.15)}
  figure(world,-4.7,-.75,{coat:'#3aa58c',skin:'#c98f60',hat:'straw',s:.74,arms:1})
  // Friends at the wall watch the peaks. When the light turns, up go the telephones, all with the same picture.
  const snap=new T.MeshBasicMaterial({map:canvas(96,64,(g,w,h)=>{g.fillStyle='#ff9c98';g.fillRect(0,0,w,h);g.fillStyle='#ffd9a8';g.fillRect(0,40,w,24);for(const [c,y,q] of [['#fff0ee',12,0],['#f07f9c',30,14]]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let k=0;k<=6;k++)g.lineTo(k*16+q-8,y+(k%2?22:0)+k%3*5);g.lineTo(w,h);g.fill()}})}),phones=[]
  for(const [k,x,coat,s] of [[0,-1.9,'#e2607a',.7],[1,-2.6,'#3f6fa8',.74],[2,-3.2,'#ffd27a',.5],[3,2.4,'#7b4a92',.68]]){
   const o=figure(world,x,-.75,{coat,s,hair:k%2?'#2b1d24':'#5a3a24',turn:Math.PI+(k-1.5)*.12,arms:k===2?2:0,skirt:k%2?0:'#d9a860'});sway(o,.035,1.2+k*.2,k)
   const a=live(group(o));for(const d of [-1,1])rod(a,coat,vec(d*.3,1.05,.1),vec(d*.34,2.02,.3),.085);box(a,'#241a2a',.86,.6,.05,0,2.2,.3);fuse(a);mesh(a,new T.PlaneGeometry(.78,.52),snap,0,2.2,.27).rotation.y=Math.PI;phones.push(a)
  }
  // So does everybody else in the valley: one small flash after another from the balconies.
  const flash=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{s:{value:99},h:{value:800}},
   vertexShader:'attribute float at;uniform float s,h;varying float k;void main(){float d=s-at;k=d<0.?0.:exp(-d*4.);vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=k<.02?0.:(.7+2.1*k)*projectionMatrix[1][1]*h*.5/-q.z;}',
   fragmentShader:'varying float k;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float d=length(p),a=pow(max(0.,1.-d),2.5)+.5*max(0.,1.-d)*smoothstep(.12,0.,min(p.x,p.y));gl_FragColor=vec4(.93,.97,1.,min(1.,a*k*1.6));}'}),spots=[],when=[]
  for(let k=0;k<350;k++){const [x,y,z,w]=roofs[k%70],r=k*.618%1;spots.push(x+(r-.5)*w*.8,y-.15-(k/70|0)*.75,z);when.push(1.5+5.2*(k*.381966%1))}
  const cloud=new T.BufferGeometry();cloud.setAttribute('position',new T.Float32BufferAttribute(spots,3));cloud.setAttribute('at',new T.Float32BufferAttribute(when,1))
  const flashes=new T.Points(cloud,flash);flashes.frustumCulled=false;flashes.renderOrder=4;world.add(flashes)
  moving.push((t,h)=>{const s=t-shone;flash.uniforms.s.value=s;flash.uniforms.h.value=h||800;flashes.visible=s>1&&s<9;phones.forEach((a,k)=>{const u=smooth(s,.7+k*.22,1.1+k*.22)*(1-smooth(s,7.4+k*.15,7.9+k*.15));a.visible=u>.01;a.position.y=-1.15*(1-u)+.03*Math.sin(t*3+k)*u})})
  // A condor circles on the warm air.
  const bird=live(group(world)),wings=[-1,1].map(d=>{const w=live(group(bird)),s=new T.Shape([[-.22,0],[.2,0],[.16,.95],[.3,1.32],[.06,1.2],[.08,1.5],[-.1,1.22],[-.14,1.42],[-.24,1.05]].map(a=>new T.Vector2(...a)));mesh(w,new T.ShapeGeometry(s),double('#2a2433')).rotation.x=d*Math.PI/2;for(const y of [-.012,.012])mesh(w,new T.PlaneGeometry(.17,.72),double('#efe6ea'),-.09,y,d*.6).rotation.x=d*Math.PI/2;return fuse(w)})
  ball(bird,'#2a2433',.2).scale.set(.42,.13,.13);ball(bird,'#fff3ea',.12,.36,.03,0);ball(bird,'#e08a7a',.09,.48,.03,0);cone(bird,'#2a2433',.16,.4,-.5,0,0).rotation.z=-Math.PI/2;fuse(bird)
  // It knows exactly when to fly through everybody's picture.
  const pose=vec(),soar=(t,s,to)=>{const a=t*.24+1.2,k=smooth(s,2.2,3.4)*(1-smooth(s,5.4,7)),f=(s-2.2)/4.8;return to.set(-2+7*Math.cos(a),7.2+.5*Math.sin(t*.5),-10+4.5*Math.sin(a)).lerp(pose.set(9-15*f,6.1-1.9*Math.sin(f*Math.PI),-9+8.5*Math.sin(f*Math.PI)),k)},next=vec()
  moving.push(t=>{const s=t-shone,k=smooth(s,2.2,3.4)*(1-smooth(s,5.4,7));soar(t,s,bird.position);soar(t+.05,s+.05,next).sub(bird.position);bird.rotation.set(0,Math.atan2(-next.z,next.x),0);bird.rotateX(.26+.8*k);bird.scale.setScalar(1+.5*k);wings.forEach((w,k)=>w.rotation.x=(k?-1:1)*(.14+.12*Math.max(0,Math.sin(t*.9))*Math.sin(t*4)))})
  moving.push(t=>{const s=t-shone;rose.value=t?.4+.12*Math.sin(t*.25)+1.35*smooth(s,0,2)*(1-smooth(s,6,12)):.75})
  point(1,2.6,2,'#ffb070',14,8);point(4.6,2.2,1,'#ffc070',9,6)
  // A little halt on the branch line. The regular passengers are in stops/santiago.js.
  const line=new T.CatmullRomCurve3(ROPE.map(a=>vec(...a)),false,'centripetal');mesh(world,new T.TubeGeometry(line,60,.026,5),iron)
  const [hx,hy,hz]=HALT;const deck=(x,w,y)=>{box(world,'#7a4e36',w,y,1.5,x,y/2-.03,hz+.2);for(let k=Math.round(w/.42),n=k;k--;)box(world,k%2?'#a06c48':'#b57d55',w/n-.02,.05,1.56,x+((k+.5)/n-.5)*w,y-.025,hz+.2)};deck(hx-.85,3.3,DECK);deck(hx-2.68,.4,DECK/2);box(world,'#ffd27a',.09,.02,1.5,hx-.8,DECK+.005,hz+.2)
  cyl(world,'#3f7f78',.09,.13,3.7,hx+1.2,1.85,hz-.1,10);rod(world,'#3f7f78',vec(hx+1.2,3.5,hz-.1),vec(hx-.1,3.32,hz),.075);ball(world,light,.13,hx+1.2,3.8,hz-.1);lights.add(hx+1.2,3.8,hz-.1,1.5,'#ffb760',{flicker:.08})
  for(const d of [.1,.55]){const y=hy+.14+d*.1;cyl(world,'#ffd27a',.15,.15,.07,hx+d,y,hz+.05,16).rotation.x=Math.PI/2;rod(world,'#3f7f78',vec(hx+d,y,hz),vec(hx+d,3.38,hz),.035)}
  figure(world,hx-2.2,hz+.12,{coat:'#4f7fc0',skirt:'#e8b04a',skin:'#d79a6c',s:.74,y:DECK,turn:1.25,arms:1})
  zone(0,9,-40,60,14,14)
  go=t=>{shone=t;lights.wave(t+1,.35);sound('cable')}
  return 'Tap the peaks. The whole city has its camera ready.'
 }

 // The night the radishes dance.
 function radishes(){
  sky(scene,moving,{zenith:'#15123f',mid:'#54307c',horizon:'#f58a5e',haze:'#c2627a',cloud:'#c56a94',cover:.5,stars:1.1})
  ground(paving('#a8765c',10),20,'#e2b496')
  const cantera='#c3b98f',pale='#e6dcb4',dark='#5b4150',z=-10.8
  // Carved green stone, twin bell towers and a warm doorway.
  box(world,cantera,5.6,6.6,1.6,0,3.3,z);for(const y of [2.35,4.3,6.1])box(world,pale,5.9,.2,1.9,0,y,z)
  cyl(world,cantera,1.7,1.7,1.5,0,6.2,z,28).rotation.x=Math.PI/2
  for(let r=0;r<3;r++)for(const x of [-2.4,-1.35,1.35,2.4]){cyl(world,pale,.11,.13,1.6,x,1.45+r*1.9,z+.9,10);box(world,pale,.34,.12,.3,x,2.27+r*1.88,z+.9)}
  for(const x of [-1.88,1.88])for(const y of [1.4,3.3,5.2]){box(world,'#8f8562',.52,1,.05,x,y,z+.83);cyl(world,pale,.1,.17,.55,x,y-.1,z+.92,8);ball(world,pale,.11,x,y+.26,z+.92)}
  box(world,lit('#ffa24a'),1.5,1.7,.06,0,.95,z+.82);cyl(world,lit('#ffa24a'),.75,.75,.06,0,1.75,z+.82,24).rotation.x=Math.PI/2;mesh(world,new T.TorusGeometry(.85,.12,8,24,Math.PI),pale,0,1.75,z+.9)
  cyl(world,lit('#ffd27a'),.62,.62,.06,0,5.05,z+.96,20).rotation.x=Math.PI/2;mesh(world,new T.TorusGeometry(.66,.1,8,24),pale,0,5.05,z+.97);box(world,lit('#ffb65c'),.8,1,.06,0,3.3,z+.82)
  for(const d of [-1,1]){
   const x=d*3.75;box(world,cantera,2,6.8,2,x,3.4,z);for(const y of [2.35,4.3,6.7])box(world,pale,2.25,.2,2.25,x,y,z);for(const y of [1.3,3.4,5.4]){box(world,dark,.44,.9,.05,x,y,z+1.01);box(world,pale,.66,.12,.12,x,y+.55,z+1.05)}
   box(world,cantera,1.6,1.5,1.6,x,7.5,z);box(world,lit('#ffb65c'),.62,1,1.62,x,7.45,z);box(world,pale,1.85,.16,1.85,x,8.3,z);ball(world,'#c77a4e',.86,x,8.38,z).scale.y=.72;cyl(world,pale,.16,.2,.4,x,9.15,z,8);box(world,'#4a3b45',.05,.5,.05,x,9.55,z);box(world,'#4a3b45',.3,.05,.05,x,9.62,z)
   lights.add(x,7.5,z+1,1.8,'#ffae58',{flicker:.08,phase:1.2})
   // Painted houses with iron balconies and flower boxes.
   for(let k=0;k<4;k++){
    const x=d*(6.1+k*2.55),zz=z+1.4+k*1.1+(k>1?1.2:0),h=[4.3,3.7,4.6,4][k],col=(d>0?['#e8703f','#8a5ab0','#f2b13c','#2f9c94']:['#2f9c94','#f2b13c','#d9527c','#4c79c4'])[k]
    box(world,col,2.5,h,2.4,x,h/2,zz);box(world,'#fff0d8',2.62,.18,2.5,x,h,zz);box(world,'#a84836',2.62,.5,.08,x,.25,zz+1.2)
    box(world,'#6a3b3a',.78,1.6,.08,x-.55,.9,zz+1.22);win(x+.55,1.35,zz+1.2,.62,.8,true,'#fff0d8');for(const q of [-.55,.55]){win(x+q,h-1.15,zz+1.2,.6,.95,random()>.3,'#fff0d8');box(world,'#3a2a3a',.9,.05,.36,x+q,h-1.75,zz+1.38);for(let r=0;r<4;r++)ball(world,r%2?'#e2324e':'#ff7a9a',.09,x+q-.3+r*.2,h-1.62,zz+1.5)}
   }
  }
  // Cut tissue paper: birds, flowers and suns, with light coming through the holes.
  const cut=(col,kind)=>canvas(192,160,(g,w,h)=>{
   g.fillStyle=col;g.fillRect(0,0,w,h-16);for(let k=0;k<12;k++){g.beginPath();g.moveTo(k*16,h-17);g.lineTo(k*16+16,h-17);g.lineTo(k*16+8,h);g.fill()}
   g.globalCompositeOperation='destination-out';const hole=(x,y,r,s=r)=>{g.beginPath();g.ellipse(x,y,r,s,0,0,tau);g.fill()}
   for(let k=0;k<13;k++){hole(8+k*14.7,10,3.4);hole(8+k*14.7,h-27,3.4)}for(let k=0;k<7;k++){hole(9,26+k*15,3);hole(w-9,26+k*15,3)}
   g.save();g.translate(w/2,70)
   if(kind===0)for(let k=0;k<8;k++){g.save();g.rotate(k*tau/8);hole(0,-26,7,15);g.restore()}
   else if(kind===1){hole(0,0,14);for(let k=0;k<12;k++){g.save();g.rotate(k*tau/12);g.beginPath();g.moveTo(-5,-20);g.lineTo(5,-20);g.lineTo(0,-42);g.fill();g.restore()}}
   else for(const d of [-1,1]){g.save();g.scale(d,1);g.beginPath();g.moveTo(8,6);g.quadraticCurveTo(20,-28,52,-24);g.quadraticCurveTo(40,-8,56,8);g.quadraticCurveTo(30,20,8,6);g.fill();hole(17,28,6,9);hole(35,30,4,7);g.restore()}
   g.restore();for(const x of [30,w-30])for(const y of [34,104]){hole(x,y,6);hole(x-11,y,3);hole(x+11,y,3);hole(x,y-11,3);hole(x,y+11,3)}
  })
  // One mesh per picture: every banner ripples in the same evening breeze.
  const wind={value:0},sheets=[['#f0447c',0],['#ffb52e',1],['#1fb4a0',2],['#9a5bd0',0],['#ff6b3c',2],['#3f8fe0',1]].map(([col,kind])=>({map:cut(col,kind),p:[],uv:[],ix:[],s:[]}))
  function row(y,z,sag,n,o){
   const pts=string(vec(-9,y,z),vec(9,y,z),sag,n*2,{tints:['#ffc061','#ffe3a4'],size:.5,phase:.6,span:.6})
   for(let k=0;k<n;k++){
    const p=pts[k*2],q=pts[k*2+2].clone().lerp(p,.08),s=sheets[(k+o)%6],at=s.p.length/3,L=(q.x-p.x)*.86
    for(let r=0;r<=3;r++)for(const [e,u] of [[p,0],[q,1]]){s.p.push(e.x,e.y-.05-L*r/3,e.z);s.uv.push(u,1-r/3);s.s.push(r/3,k*.9+o*2)}
    for(let r=0;r<3;r++){const m=at+r*2;s.ix.push(m,m+2,m+1,m+1,m+2,m+3)}
   }
  }
  row(6.9,1.2,.42,15,0);row(6.7,-2.6,.38,16,2);row(7.1,-6.2,.32,17,4)
  for(const s of sheets){
   const g=new T.BufferGeometry();for(const [n,a,k] of [['position',s.p,3],['uv',s.uv,2],['sway',s.s,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(s.ix)
   mesh(world,g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{map:{value:s.map},t:wind},vertexShader:'attribute vec2 sway;uniform float t;varying vec2 u;varying float k;void main(){u=uv;vec3 p=position;float a=sin(t*2.1+sway.y+p.x*.6)*.5+sin(t*3.7+sway.y*1.7)*.25;p.z+=sway.x*sway.x*(a*.42+.1);p.x+=sway.x*sin(t*1.3+sway.y)*.05;k=.86+.2*a*sway.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform sampler2D map;varying vec2 u;varying float k;void main(){vec4 c=texture2D(map,u);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb*k,1.);\n#include <colorspace_fragment>\n}'}))
  }
  // The market table: carved radishes in two tiers among green leaves.
  const skin='#d81f52',flesh='#fff0ea',leaf='#4d9a3c'
  box(world,'#7a2a5a',7.4,.96,1.5,0,.48,-1.4);box(world,'#fff3da',7.5,.07,1.62,0,.98,-1.4);box(world,'#5f8f3e',7.2,.08,1.35,0,1.03,-1.4);box(world,'#8a5a3c',5.4,.34,.5,0,1.2,-1.85);box(world,'#6fa048',5.4,.05,.52,0,1.39,-1.85)
  for(let k=0;k<25;k++)flag((k-12)*.3,.94,-.58,.3,.22,['#ffc23e','#1fb4a0','#fff3da','#ff6b3c'][k%4])
  function radish(x,z,y,s,role){
   const b=live(group(world,x,y,z));b.scale.setScalar(s)
   for(const d of [-1,1])cyl(b,skin,.05,.03,.3,d*.1,.14,0,7)
   ball(b,skin,.28,0,.5,0).scale.set(.27,.31,.25);ball(b,flesh,.2,0,.5,.1).scale.set(.17,.22,.17);for(let k=0;k<3;k++)box(b,skin,.2,.025,.03,0,.4+k*.09,.265)
   if(role==='skirt'){cone(b,skin,.42,.5,0,.27,0);for(let k=0;k<9;k++)box(b,flesh,.035,.3,.02,.33*Math.sin(k*tau/9),.2,.33*Math.cos(k*tau/9)).rotation.y=k*tau/9}
   ball(b,flesh,.2,0,.95,0);ball(b,skin,.215,0,1.01,-.03).scale.set(.215,.19,.2);for(const d of [-1,1]){ball(b,'#3a1a2a',.026,d*.07,.95,.185);ball(b,'#f08aa0',.03,d*.12,.89,.16)}thread(b,'#a02448',[vec(-.05,.87,.185),vec(0,.845,.19),vec(.05,.87,.185)],.01)
   if(role==='hat'){cyl(b,'#e9b9ab',.36,.38,.03,0,1.13,0,18);cyl(b,'#e9b9ab',.13,.17,.2,0,1.23,0,12)}
   if(role==='guitar'){const g=group(b,.04,.5,.29);g.rotation.z=.5;ball(g,'#c98a45',.17,0,0,0).scale.set(.2,.15,.06);ball(g,'#c98a45',.12,.2,0,0).scale.z=.06;ball(g,'#3a1a2a',.05,.06,0,.05).scale.z=.02;box(g,'#7a4a2a',.42,.05,.04,.45,0,0)}
   const play=role==='mallets',arms=[-1,1].map(d=>{const a=live(group(b,d*.24,.68,0)),h=play?vec(d*.12,-.16,.24):vec(d*.2,.12,.06);rod(a,skin,vec(),h,.045);ball(a,flesh,.05,h.x,h.y,h.z);if(role==='maraca'&&d>0){ball(a,'#ffc23e',.09,.22,.28,.06);cyl(a,'#8a5a3c',.02,.02,.16,.21,.18,.06,6)}return fuse(a)})
   return {b:fuse(b),arms,x,z,y,s,play,spin:role==='skirt',k:x*1.7}
  }
  const troupe=[['maraca',-2.04],['hat',-1.02],['skirt',0],['hat',1.02],['guitar',2.04]].map(([r,x])=>radish(x,-1.88,1.41,.92,r))
  for(const [x,r] of [[-2.9,'skirt'],[-2.1,'guitar'],[-1.17,'mallets'],[-.6,'mallets'],[.35,'skirt'],[1.15,'hat'],[2.15,'skirt'],[2.95,'maraca']])troupe.push(radish(x,-1.05,1.06,.86,r))
  // Carved radishes keep for a few hours at most: after a tap they droop one by one, until the water comes.
  // Each knows when it fades and when the can passes over it.
  const POUR=6.2,SWEEP=2.9,DONE=12.2,sweep=s=>3.5-7*clamp((s-POUR)/SWEEP,0,1),arc=f=>f>0&&f<1?4*f*(1-f):0
  troupe.forEach((r,k)=>{r.fade=3+1.7*(k*5%13)/13;r.wet=POUR+SWEEP*(3.4-r.x)/7+.4;r.lean=k*7%5/2-1})
  // All the leaves are one mesh, so they can flop.
  const tops=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshStandardMaterial({roughness:.72}),troupe.length*6),at4=new T.Matrix4(),bend=new T.Quaternion(),axis=vec(),spot=vec(),thin=vec(.055,.23,.035),green=[new T.Color('#6cb84a'),new T.Color(leaf)],tired=new T.Color('#a8a03c'),tint=new T.Color();tops.frustumCulled=false;world.add(tops)
  function leaves(r,j,w){
   r.b.updateMatrix()
   for(let k=0;k<6;k++){
    const a=k*1.05,tilt=.5+w*(1.75+.3*Math.sin(k*2+j)),x=Math.sin(a),z=Math.cos(a)
    bend.setFromAxisAngle(axis.set(z,0,-x),tilt);spot.set(x*(.03+.2*Math.sin(tilt)),1.15+.2*Math.cos(tilt),z*(.03+.2*Math.sin(tilt)))
    tops.setMatrixAt(j*6+k,at4.compose(spot,bend,thin).premultiply(r.b.matrix));tops.setColorAt(j*6+k,tint.copy(green[k%2]).lerp(tired,w*.8))
   }
  }
  // Two of them share a marimba.
  const m=group(world,-.88,1.06,-.72);for(let k=0;k<9;k++)box(m,k%2?'#c98a45':'#a5642f',.1,.03,.3-k*.012,(k-4)*.115,.42,0);for(const d of [-1,1]){box(m,'#6b3a22',1.08,.05,.04,0,.38,d*.11);for(const q of [-1,1])box(m,'#6b3a22',.04,.4,.04,q*.46,.2,d*.1)}
  for(let k=0;k<26;k++)ball(world,k%2?leaf:'#79b650',.12,(k-12.5)*.28,1.07,-.68+(k%3)*.03).scale.set(.15,.07,.1)
  for(let k=0;k<8;k++){ball(world,skin,.13,-3.4+k*.97,1.12,-.82);cone(world,leaf,.09,.26,-3.4+k*.97,1.34,-.82)}
  let dance=0,at=-99,struck=0,full=false,last=99
  // Tall festival puppets turn slowly at the edge of the square.
  for(const d of [-1,1]){
   const o=live(group(world,d*5.35,0,-4.2)),face=d>0?'#b06a42':'#c98a5e',hair='#241622'
   cone(o,d>0?'#1fa392':'#d9527c',1.15,2.6,0,1.3,0);for(let k=0;k<3;k++)cyl(o,['#ffc23e','#fff0d8','#7b4a92'][k],1.02-k*.23,1.08-k*.23,.13,0,.35+k*.52,0,20);cyl(o,'#fff3da',.5,.58,.55,0,2.55,0,16);ball(o,face,.62,0,3.45,0);ball(o,hair,.65,0,3.62,-.12).scale.set(.66,.56,.6)
   for(const q of [-1,1]){ball(o,hair,.075,q*.21,3.5,.57);ball(o,'#f07a7a',.09,q*.34,3.3,.5).scale.z=.03;if(d<0)for(let k=0;k<4;k++)ball(o,k%2?'#ffc23e':hair,.13,q*.62,3.35-k*.21,.1)}thread(o,'#a02438',[vec(-.17,3.25,.56),vec(0,3.17,.6),vec(.17,3.25,.56)],.03)
   if(d>0){cyl(o,'#ecca82',1.02,1.06,.07,0,3.95,0,24);cyl(o,'#e2b968',.4,.5,.42,0,4.15,0,16);box(o,hair,.42,.07,.05,0,3.31,.6)}else for(let k=0;k<7;k++)ball(o,k%2?'#ff5a7a':'#ffc23e',.15,.5*Math.sin((k-3)*.42),4.02,.42*Math.cos((k-3)*.42)-.05)
   const arms=[-1,1].map(q=>{const a=live(group(o,q*.55,2.65,0));rod(a,'#fff3da',vec(),vec(q*.55,-1,.15),.17);ball(a,face,.17,q*.57,-1.08,.15);return fuse(a)})
   fuse(o);moving.push(t=>{o.rotation.y=.55*Math.sin(t*.8+d)-d*.35;o.rotation.z=.06*Math.sin(t*1.9+d);o.position.y=.09*Math.abs(Math.sin(t*2.2));arms.forEach((a,k)=>a.rotation.z=(k?1:-1)*(.35+.3*Math.sin(t*2.2+k)+.5*dance*Math.abs(Math.sin(t*3))));if(d>0)sprinkle(o,arms[1],t)})
  }
  // The one in the hat has a watering can, and rushes along behind the table when the troupe wilts.
  const CAN=vec(4.75,.4,-1.95),can=live(group(world)),blue='#23b5c9'
  cyl(can,blue,.33,.4,.66,0,0,0,18);for(const y of [-.27,.27])cyl(can,'#ffd24a',y>0?.355:.405,y>0?.365:.415,.07,0,y,0,18);ball(can,blue,.33,0,.3,0).scale.y=.12;rod(can,blue,vec(-.3,-.12,0),vec(-.92,.36,0),.07);cyl(can,'#ffd24a',.2,.09,.17,-.97,.4,0,14).rotation.z=.9
  const loop=mesh(can,new T.TorusGeometry(.27,.045,8,20),'#ffd24a',.3,.1,0);loop.scale.y=1.15;fuse(can)
  const DROPS=110,FALL=.62,rain=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshBasicMaterial({color:'#a9e6ff'}),DROPS),none=new T.Matrix4().makeScale(0,0,0),upright=new T.Quaternion(),drop=vec(.022,.075,.022),hash=k=>{const v=Math.sin(k*127.1+3.7)*43758.5;return v-Math.floor(v)};rain.frustumCulled=false;rain.visible=false;world.add(rain)
  function sprinkle(o,arm,t){
   const s=full?t-at:99,{lerp}=T.MathUtils,out=smooth(s,5.3,POUR)*(1-smooth(s,9.3,11.3)),lift=smooth(s,5.1,5.9)*(1-smooth(s,10.7,11.5)),back=smooth(s,9.1,9.6)
   // A start of surprise first, then a hurried trot.
   o.position.x=lerp(5.35,sweep(s),out);o.position.z=lerp(-4.2,-3.4,out);o.position.y+=.55*arc((s-4.8)/.45)+.3*out*Math.abs(Math.sin(s*8.5))
   o.rotation.y=lerp(o.rotation.y,-.8+1.5*back,out);arm.rotation.z=lerp(arm.rotation.z,1.9,lift)
   o.updateMatrix();spot.set(1.42,3.5,.35).applyMatrix4(o.matrix);can.position.copy(CAN).lerp(spot,lift);can.rotation.set(0,.4*lift,.6*smooth(s,POUR-.2,POUR+.1)*(1-smooth(s,9.1,9.4)))
   rain.visible=s>POUR&&s<9.1+FALL
   if(rain.visible){
    for(let k=0;k<DROPS;k++){
     const n=Math.floor((s-k/DROPS*FALL)/FALL),e=n*FALL+k/DROPS*FALL,f=s-e,q=k+n*DROPS
     if(e<POUR||e>9.1){rain.setMatrixAt(k,none);continue}
     spot.set(sweep(e)-.1+(hash(q)-.5)*(.3+1.5*f),3.4-.5*f-4*f*f,-1.95+(.1+1.5*hash(q+7))*f);rain.setMatrixAt(k,at4.compose(spot,upright,drop))
    }
    rain.instanceMatrix.needsUpdate=true
   }
  }
  // A seven-pointed piñata and pots of red winter flowers.
  const pin=live(group(world,4.3,6.1,-1.1));ball(pin,'#ff5a8a',.42);for(let k=0;k<7;k++){const a=k*tau/7;cone(pin,['#ffc23e','#1fb4a0','#9a5bd0','#ff6b3c'][k%4],.2,.75,.68*Math.sin(a),.68*Math.cos(a),0).rotation.z=-a;for(let r=0;r<3;r++)box(pin,['#fff3da','#ff5a8a','#3f8fe0'][r],.02,.34,.02,1.06*Math.sin(a)+(r-1)*.05,1.06*Math.cos(a)-.17,0)}rod(pin,'#e8d4a8',vec(0,.4,0),vec(0,1.2,0),.02);fuse(pin);pin.scale.setScalar(.82);moving.push(t=>{pin.rotation.z=.13*Math.sin(t*1.2);pin.rotation.y=.6*Math.sin(t*.5)})
  for(const d of [-1,1])for(const [x,zz] of [[4.7,.3],[5.9,1.7],[3.9,-3.4]]){
   cyl(world,'#c5663e',.34,.24,.46,d*x,.23,zz,12)
   for(let k=0;k<9;k++){const a=k*2.4,r=.26+.1*(k%3),px=d*x+r*Math.sin(a),pz=zz+r*Math.cos(a),y=.62+.1*(k%3);for(let q=0;q<5;q++){const l=ball(world,k%4===3?'#3f7a3c':'#e0243c',.13,px+.1*Math.sin(q*1.26),y,pz+.1*Math.cos(q*1.26));l.scale.set(.06,.025,.12);l.rotation.y=q*1.26}ball(world,'#ffd24a',.035,px,y+.04,pz)}
  }
  // Townspeople come to look.
  const coats=['#fff0e0','#d9527c','#2f9c94','#7b4a92','#f2b13c','#e8703f']
  for(let k=0;k<6;k++)stroll(figure(world,0,0,{coat:coats[k],skin:['#b56d49','#a05f3e','#c98a5e'][k%3],skirt:k%2?['#c83a5e','#3f6fa8','#7a3a7a'][k>>1]:0,hat:k%2?0:'straw',s:.6+(k%3)*.06}),k%2?-4.6:4.4,k%2?4.2:-4.8,-3.6-k*.62,28+k*4,k*.19)
  for(const [k,x,s,r] of [[1,-4.3,.72,1.9],[4,-4.85,.48,1.8],[2,4.35,.7,-1.9]])sway(figure(world,x,-.9,{coat:coats[k],skin:'#b56d49',s,turn:r,skirt:'#c83a5e',arms:1}),.04,1.7,x)
  for(const d of [-1,1]){lantern(d*6.4,-1.8,3);lantern(d*3.1,-6.8,2.9);point(d*1.85,3.1,.7,'#ffbe78',20,8)}
  point(0,3,-7.6,'#ff9a50',30,12)
  // They keep very still until somebody taps the table. The short dance on arrival stops before anyone wilts.
  moving.push(t=>{
   const s=t-at,beat=t*7.2,step=s-last,lively=t?smooth(s,0,.4)*(1-(full?smooth(s,11,DONE):smooth(s,8.5,10))):0;last=s;dance=lively
   for(let j=0;j<troupe.length;j++){
    const r=troupe[j],w=full?smooth(s,r.fade,r.fade+.95)*(1-smooth(s,r.wet,r.wet+.22)):0,since=full?s-r.wet:-1,boing=since>0?Math.sin(since*13)*Math.exp(-since*3.5):0,dance=lively*(1-w)
    r.b.position.y=r.y+dance*Math.abs(Math.sin(beat*.5+(r.play?0:r.k)))*(r.play?.04:.22)+(r.play?.2:.6)*arc(since/.55);r.b.rotation.z=dance*.22*Math.sin(beat*.5+r.k)+.02*Math.sin(t+r.k)+w*.42*r.lean;r.b.rotation.x=w*.32;r.b.scale.set(r.s*(1+.1*w-.12*boing),r.s*(1-.24*w+.24*boing),r.s*(1+.1*w-.12*boing));r.b.rotation.y=dance*(r.spin?s*2.6:.5*Math.sin(beat*.25+r.k))
    r.arms.forEach((a,q)=>a.rotation[r.play?'x':'z']=dance*(r.play?.45*Math.sin(beat+q*Math.PI):(q?1:-1)*(.35+.5*Math.sin(beat*.5+r.k)))-(r.play?0:(q?1:-1)*.35*w))
    leaves(r,j,w)
    if(since>=0&&since<step&&step<.3)sparks.puff(spot.set(r.x,r.y+1.1,r.z+.2),{n:12,speed:1.5,color:'#bfeaff',life:.7,gravity:4})
   }
   tops.instanceMatrix.needsUpdate=tops.instanceColor.needsUpdate=true
   if(dance>.6&&!(full&&s>3&&s<9.4)&&t-struck>.55){struck=t;const r=troupe[5+Math.random()*8|0];sparks.puff(vec(r.x,r.y+1,r.z),{n:7,speed:1,color:['#ffc23e','#ff5a8a','#3fe0c0'][t*3%3|0],life:.8,gravity:2})}
  })
  zone(0,1.7,-1.4,7.4,1.9,1.6)
  go=(t,tapped)=>{if(t-at<(full?DONE:tapped?0:3))return;at=t;full=!!tapped;lights.wave(t,.6);sound(full?'radishShow':'marimba')}
  return 'Tap the radishes. They only have tonight.'
 }
}
