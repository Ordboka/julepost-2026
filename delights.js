import * as T from './vendor/three.module.min.js'
import {fireworks} from './fireworks.js'

// Small things to do while looking around. Tap the ground or a building: a snowball flies
// there on the railway, or a present floats down on the sleigh route. Tap the sky: fireworks.
export function delights(scene,{snowy,present,group,solid}){
 const sparks=fireworks(scene,{size:.36}),flying=[],marks=[],falling=[]
 const ballGeo=new T.SphereGeometry(.15,14,10),splatGeo=new T.SphereGeometry(1,12,8)
 const white=new T.MeshStandardMaterial({color:'#ffffff',roughness:.9})
 const colors=['#b92032','#146151','#7e4996','#286c97','#d98a1f'],shapes=['ball','star','willow','ring','heart']
 const silk=['#fff4da','#e2434f'].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.8}))
 const string=new T.LineBasicMaterial({color:'#4a3328'})
 let now=0,count=0,shown=0
 const temp=new T.Vector3(),forward=new T.Vector3(0,0,1)
 function parachute(p){
  const g=group(p,0,.62,0)
  for(let i=0;i<8;i++)g.add(new T.Mesh(new T.SphereGeometry(.52,4,6,i*Math.PI/4,Math.PI/4,0,1.35),silk[i%2]))
  const pts=[];for(let i=0;i<8;i++)pts.push(temp.set(.5*Math.cos(i*Math.PI/4),.12,.5*Math.sin(i*Math.PI/4)).clone(),new T.Vector3(0,-.48,0))
  g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),string));return g
 }
 return {
  sparks,
  play(ray){
   const hit=ray.intersectObjects(solid(),true).find(h=>h.object.isMesh&&!h.object.isInstancedMesh&&h.object.material.isMeshStandardMaterial)
   if(!hit||hit.distance>27){
    // Open the firework level with the tap, in front of the distant hills.
    const p=ray.ray.at(26,new T.Vector3());p.y=Math.max(p.y,5)
    const rise=sparks.launch(p,{shape:shapes[shown++%shapes.length],scale:4.4,rise:.8})
    window.Carols?.sfx('whistle');window.Carols?.sfx('boom',rise)
    return 'sky'
   }
   const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
   if(snowy){
    const m=new T.Mesh(ballGeo,white);m.castShadow=true;scene.add(m)
    const from=ray.ray.origin.clone();from.y-=1.3;from.addScaledVector(ray.ray.direction,2)
    flying.push({m,from,to:hit.point.clone(),normal,start:now,time:.28+hit.distance*.013});window.Carols?.sfx('throw')
    return 'snow'
   }
   const to=hit.point.clone()
   // Presents aimed at a wall land on the ground in front of it.
   if(normal.y<.5){to.addScaledVector(normal,.7);to.y=.03}
   const g=group(scene,to.x,to.y+6,to.z);g.scale.setScalar(1.7);present(g,0,.12,0,colors[count++%colors.length])
   g.traverse(o=>{if(o.isMesh)o.castShadow=true})
   falling.push({g,to,start:now,silk:parachute(g),landed:0,spin:Math.random()*6});window.Carols?.sfx('throw')
   if(falling.length>14)scene.remove(falling.shift().g)
   return 'present'
  },
  update(t,height){
   now=t;sparks.update(t,height)
   for(let i=flying.length;i--;){
    const s=flying[i],f=(t-s.start)/s.time
    if(f<1){s.m.position.lerpVectors(s.from,s.to,f);s.m.position.y+=Math.sin(f*Math.PI)*.9;continue}
    scene.remove(s.m);flying.splice(i,1);window.Carols?.sfx('splat')
    sparks.puff(temp.copy(s.to).addScaledVector(s.normal,.12))
    const mark=new T.Mesh(splatGeo,white);mark.position.copy(s.to);mark.quaternion.setFromUnitVectors(forward,s.normal)
    mark.scale.set(.3+Math.random()*.12,.27+Math.random()*.12,.07);mark.receiveShadow=true;scene.add(mark);marks.push(mark)
    if(marks.length>40)scene.remove(marks.shift())
   }
   for(const p of falling){
    const f=(t-p.start)/2.1
    if(f<1){
     p.g.position.y=p.to.y+6*(1-f);p.g.position.x=p.to.x+Math.sin(f*7+p.spin)*.42*(1-f)
     p.g.rotation.z=Math.cos(f*7+p.spin)*.2*(1-f);p.g.rotation.y=p.spin+f
    }else if(!p.done){
     if(!p.landed){p.landed=t;window.Carols?.sfx('land');sparks.puff(p.to,{n:18,speed:1.5,color:'#ffd98a',life:.6,gravity:3})}
     const u=Math.min(1,(t-p.landed)/.55);p.g.position.set(p.to.x,p.to.y+Math.abs(Math.sin(u*Math.PI*2))*.28*(1-u),p.to.z);p.g.rotation.z=0
     p.silk.scale.set(1+u*.5,Math.max(.01,1-u),1+u*.5);p.silk.position.y=.62*(1-u)
     if(u===1){p.g.remove(p.silk);p.done=true}
    }
   }
  }
 }
}
