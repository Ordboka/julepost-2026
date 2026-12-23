import * as T from './vendor/three.module.min.js'
import {bake} from './bake.js'
import {fireworks} from './fireworks.js'

// The Present Express. It runs by itself, with six presents in the open wagon. Sheep hop off the line
// as it comes, snowdrifts burst, and a tap on the engine blows the whistle.
const tau=Math.PI*2
const colors=['#d8344a','#7a55d6','#19a08a','#3f86e0','#e0589f','#f0a030']
// Adds light without darkening the painted page behind the canvas.
export const add={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}
const ahead=(a,b)=>((a-b)%tau+tau)%tau

export function presentExpress({root,engine,wagon,kit,place}){
 const {group,mesh,box,ball,cyl}=kit
 const std=c=>new T.MeshStandardMaterial({color:c}),white=std('#fdfaf2'),coal=std('#2a2740'),ribbon=std('#ffd36a')
 const sparks=fireworks(root,{size:.5,max:3600}),v3=new T.Vector3(),m4=new T.Matrix4(),q=new T.Quaternion(),s3=new T.Vector3()
 const sfx=(n,d)=>window.Carols?.sfx(n,d)

 // Six presents ride in the open wagon.
 colors.forEach((c,i)=>{
  const g=group(wagon,(i%3-1)*.86,1.12,i<3?-.3:.3),paper=std(c)
  const w=.6+i%2*.06,h=.56+(i*7%3)*.11
  box(g,paper,w,h,w*.9,0,h/2,0);box(g,ribbon,.13,h+.02,w*.92,0,h/2,0);box(g,ribbon,w+.02,h+.02,.13,0,h/2,0)
  for(const d of [-1,1]){const b=mesh(g,new T.TorusGeometry(.13,.045,6,12),ribbon,d*.13,h+.09,0);b.rotation.set(0,.5,d*.5)}
  bake(g);g.traverse(o=>{if(o.isMesh)o.castShadow=true})
 })
 // Between the platforms: sheep in three gaps and snowdrifts in the other three.
 const curl=new T.SphereGeometry(1,14,10)
 const lamb=(p,scale)=>{
  const ball=(p,c,r,...at)=>{const m=mesh(p,curl,c,...at);m.scale.setScalar(r);return m}
  const g=group(p);g.userData.live=true;g.scale.setScalar(scale)
  const wool=ball(g,white,.4,0,.62,0);wool.scale.set(.5,.4,.4)
  for(let j=0;j<7;j++)ball(g,white,.21,.42*Math.cos(j*.9),.68+.2*Math.sin(j*2.4),.3*Math.sin(j*.9))
  const face=ball(g,coal,.2,.56,.84,0);face.scale.set(.23,.22,.17)
  ball(g,white,.13,.5,1.05,0)
  for(const d of [-1,1]){const e=ball(g,coal,.09,.46,.93,d*.22);e.scale.set(.054,.054,.135);ball(g,white,.04,.75,.89,d*.08)}
  for(const x of [-.26,.26])for(const z of [-.18,.18])box(g,coal,.1,.4,.1,x,.2,z)
  return bake(g)
 }
 const flocks=[],drifts=[]
 for(let k=0;k<6;k++){
  const a=k*tau/6,post=group(root);place(post,a,10.05)
  if(k%2===0){
   cyl(post,'#2c4766',1.25,3.4,0,-2,0);cyl(post,white,1.32,.32,0,-.3,0)
   const sheep=[-1,0,1].map(j=>{
    const g=lamb(root,j?.95:.72)
    return {g,j,k:0,a:a+j*.062,r:12+(j?.28*j:-.42),mound:[a+j*.062,10+(j?.05:.62)],turn:1.5+j*1.1+(j?0:2.4)}
   })
   flocks.push({a,sheep,away:0,late:0})
  }else{
   const g=group(root);place(g,a,12);g.userData.live=true
   for(let j=0;j<7;j++){const b=ball(g,white,1,(j-3)*.26,.3,((j*5)%7-3)*.2);b.scale.set(.5+(j%3)*.12,.46+(j%2)*.24,.52)}
   bake(g);drifts.push({a,g,k:1,gone:false})
  }
 }
 // Cotton wool steam. Each chuff leaves the chimney in time with the wheels.
 const N=46,puffs=Array.from({length:N},()=>({p:new T.Vector3(),v:new T.Vector3(),age:9,life:1,size:.4}))
 const cloud=new T.InstancedMesh(new T.SphereGeometry(1,12,9),new T.MeshStandardMaterial({color:'#fffaf0',emissive:'#57506e',emissiveIntensity:.55}),N);cloud.frustumCulled=false;root.add(cloud)
 let next=0
 function puff(x,y,z,up,size,life,spread=.25){
  const o=puffs[next++%N];o.p.set(x,y,z).applyMatrix4(engine.matrixWorld);o.age=0;o.life=life;o.size=size
  o.v.set((Math.random()-.5)*spread-Math.sin(angle)*.35,up,(Math.random()-.5)*spread-Math.cos(angle)*.35)
 }
 function steam(dt){
  puffs.forEach((o,i)=>{
   o.age+=dt;const f=o.age/o.life
   if(f<1){o.p.addScaledVector(o.v,dt);o.v.multiplyScalar(1-dt*1.1)}
   const size=f<1?o.size*(.35+1.1*f)*Math.min(1,(1-f)*2.6):0
   cloud.setMatrixAt(i,m4.compose(o.p,q,s3.setScalar(size)))
  })
  cloud.instanceMatrix.needsUpdate=true
 }

 let speed=0,angle=0,beat=0,rock=0,clock=0
 function whistle(){
  sfx('toot');rock=.03
  for(let j=0;j<11;j++)setTimeout(()=>puff(.16,2.35,.1,3.4,.26,.75,.5),j*45)
  let heard=0
  for(const f of flocks)if(!f.away&&ahead(f.a,angle)<1){f.away=1;f.late=clock;heard++}
  if(heard){sfx('baa',.28);sfx('baaa',.62)}
 }

 return {
  sparks,
  whistle,
  // Where the train rolls next. `auto` is its speed.
  move(dt,at,auto){speed+=(auto-speed)*(1-Math.exp(-dt*2));return angle=at+speed*dt},
  // Everything beside the line, whatever is moving the train.
  scenery(dt,t,at){
   angle=at;clock=t
   beat+=dt*Math.max(speed,.2)
   if(beat>.062){beat%=.062;puff(.82,2.95,0,1.7,.42,1.5)}
   rock+=-rock*Math.min(1,dt*4);engine.rotation.z=rock*Math.sin(t*13)
   for(const f of flocks){
    const d=ahead(f.a,at),past=tau-d
    if(!f.away&&(d<.75||past<1.35)){f.away=1;f.late=t-.4}
    if(f.away&&past>1.75&&d>1.45){f.away=0;f.late=t}
    f.sheep.forEach((s,j)=>{
     if(t-f.late>j*.13)s.k=T.MathUtils.clamp(s.k+(f.away?1:-1)*dt*2.1,0,1)
     const e=s.k*s.k*(3-2*s.k),a=T.MathUtils.lerp(s.a,s.mound[0],e),r=T.MathUtils.lerp(s.r,s.mound[1],e)
     const joy=s.k===1&&past<1.3?Math.abs(Math.sin(t*6+j))*.22:Math.max(0,Math.sin(t*1.3+s.a*9+j*2)-.93)*1.4
     s.g.position.set(Math.sin(a)*r,T.MathUtils.lerp(.14,-.16,e)+Math.sin(s.k*Math.PI)*1.5+joy,Math.cos(a)*r)
     s.g.rotation.y=a+(s.k===0||s.k===1?s.turn+.16*Math.sin(t*.8+j*2):s.turn+(f.away?1:-1)*e*1.4);s.g.rotation.z=.25*Math.sin(s.k*tau)
    })
   }
   for(const o of drifts){
    const d=ahead(o.a,at)
    if(!o.gone&&d<.2){
     o.gone=true;sfx('drift')
     for(let j=0;j<4;j++)sparks.puff(v3.set(Math.sin(o.a)*(11.4+j*.4),.6+j*.2,Math.cos(o.a)*(11.4+j*.4)),{n:30,speed:4.4,color:'#f2f8ff',life:1,gravity:7})
     for(let j=0;j<8;j++)puff(1.7,.6+Math.random()*.7,(j%2?1:-1)*(.5+Math.random()*.5),1.5+Math.random(),.36,.8,3)
    }
    if(o.gone&&d<tau-2.1&&d>1.2)o.gone=false
    o.k+=((o.gone?0:1)-o.k)*(1-Math.exp(-dt*(o.gone?20:2)));o.g.scale.set(o.k*1.1,Math.max(.001,o.k),o.k*1.1);o.g.visible=o.k>.02
   }
   steam(dt);sparks.update(t,innerHeight*Math.min(devicePixelRatio,1.8))
  },
  still(){
   for(let j=0;j<6;j++)puff(.82-j*.45,3+j*.4,0,0,.42+j*.05,9);puffs.forEach(o=>o.v.set(0,0,0))
   for(const f of flocks)f.sheep.forEach(s=>{s.g.position.set(Math.sin(s.mound[0])*s.mound[1],-.16,Math.cos(s.mound[0])*s.mound[1]);s.g.rotation.y=s.mound[0]+s.turn})
   steam(.6)
  }
 }
}
