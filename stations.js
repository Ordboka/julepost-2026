import * as T from './vendor/three.module.min.js'
import {buildStation} from './evenings.js'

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
