import * as T from './vendor/three.module.min.js'
import {bench,dice,tau,vec} from './snowcraft.js'

// Tools for the living room: painted textures, wood, brass and a cloud of living lights.
export {T,tau,vec,dice}
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k
export const smooth=(x,a=0,b=1)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
export const ease=k=>k<.5?4*k*k*k:1-(-2*k+2)**3/2
export const std=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.8,...o})
// Lamps are brighter than white, so they keep their colour and glow through the film.
const hots=new Map()
export const hot=(c,k=1.5)=>{const id=c+k;if(!hots.has(id)){const m=new T.MeshBasicMaterial({color:c});m.color.multiplyScalar(k);hots.set(id,m)}return hots.get(id)}
export const brass=std('#d9a94f',{metalness:.75,roughness:.32}),iron=std('#2c2b31',{metalness:.4,roughness:.55})
export function paint(w,h,draw,repeat){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat)}return t
}
export function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p?.add(g);return g}
export const live=(p,...at)=>{const g=group(p,...at);g.userData.live=true;return g}
export const kit=(p,seed)=>({...bench(p,dice(seed)),random:dice(seed+7)})
// Shadows for everything solid. `flat` things receive but never cast.
export function shade(root){root.traverse(o=>{if(!o.isMesh||!o.material.isMeshStandardMaterial||o.material.transparent)return;o.receiveShadow=true;o.castShadow=!o.userData.flat});return root}
// The soft dark place under anything that stands on something.
let blobMap
export function blob(p,x,y,z,w,d=w,opacity=.5){
 blobMap??=paint(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(.55,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)})
 const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:blobMap,color:'#1a0a08',transparent:true,opacity,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=1;p.add(m);return m
}

// Every small light in the room is a square that faces the viewer. Each has its own power, so
// candles, tree lights and bulbs can be lit one at a time without touching any material.
export function halos(parent){
 const p=[],c=[],k=[],s=[],w=[],ix=[],q=new T.Color();let n=0,geo=null
 return {
  add(x,y,z,size=.3,tint='#ffb254',{flicker=.12,power=1,core=.16}={}){
   q.set(tint).convertLinearToSRGB()
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x,y,z);c.push(q.r,q.g,q.b);k.push(u,v);s.push(size/2,flicker,n*2.4%tau,core);w.push(power)}
   ix.push(n*4,n*4+1,n*4+2,n*4,n*4+2,n*4+3);return n++
  },
  build(){
   geo=new T.BufferGeometry();for(const [name,a,z] of [['position',p,3],['tint',c,3],['corner',k,2],['info',s,4],['power',w,1]])geo.setAttribute(name,new T.Float32BufferAttribute(a,z))
   geo.setIndex(ix)
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:{value:0}},
    vertexShader:`attribute vec3 tint;attribute vec4 info;attribute vec2 corner;attribute float power;uniform float time;varying vec2 v;varying vec4 c;varying float core;
     void main(){v=corner;core=info.w;c=vec4(tint,power*(1.-info.y*(.5+.5*sin(time*(2.+3.*fract(info.z*7.))+info.z*9.))));
      vec4 q=modelViewMatrix*vec4(position,1.);q.xy+=corner*info.x*(.6+.4*min(1.,power));q.z+=.03;gl_Position=power<.004?vec4(9.):projectionMatrix*q;}`,
    fragmentShader:`varying vec2 v;varying vec4 c;varying float core;void main(){float d=length(v),a=pow(max(0.,1.-d),2.6)*.6,b=smoothstep(core,core*.45,d);
     gl_FragColor=vec4(mix(c.rgb,vec3(1.,.96,.82),b*.7),min(1.,a+b)*c.a);}`})
   const m=new T.Mesh(geo,mat);m.frustumCulled=false;m.renderOrder=4;m.userData.live=true;parent.add(m);this.time=mat.uniforms.time;return this
  },
  set(i,v){const a=geo.attributes.power;if(Math.abs(a.array[i*4]-v)<.003)return;for(let j=0;j<4;j++)a.array[i*4+j]=v;a.needsUpdate=true},
  move(i,x,y,z){const a=geo.attributes.position;for(let j=0;j<4;j++)a.setXYZ(i*4+j,x,y,z);a.needsUpdate=true}
 }
}
// Loose sparks, notes and crumbs: one pool of points with their own speed and weight.
export function motes(parent,max=260){
 const at=new Float32Array(max*3),col=new Float32Array(max*4),size=new Float32Array(max),list=[];let next=0
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('tint',new T.BufferAttribute(col,4));g.setAttribute('size',new T.BufferAttribute(size,1))
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800}},
  vertexShader:'attribute vec4 tint;attribute float size;uniform float h;varying vec4 c;void main(){c=tint;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=c.a<.01?vec4(9.):projectionMatrix*q;gl_PointSize=size*projectionMatrix[1][1]*h*.5/-q.z;}',
  fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.35,d));}'})
 const m=new T.Points(g,mat);m.frustumCulled=false;m.renderOrder=5;m.userData.live=true;parent.add(m);const q=new T.Color()
 return {
  throw(x,y,z,{vx=0,vy=0,vz=0,life=1,s=.03,tint='#ffb04a',fall=0,sway=0}={}){
   const i=next++%max;q.set(tint).convertLinearToSRGB();list[i]={i,x,y,z,vx,vy,vz,life,age:0,s,fall,sway,r:q.r,g:q.g,b:q.b}
  },
  step(dt,h){
   mat.uniforms.h.value=h;let any=false
   for(const e of list){if(!e||e.age>=e.life)continue;any=true;e.age+=dt;e.vy-=e.fall*dt;e.x+=(e.vx+e.sway*Math.sin(e.age*5+e.i))*dt;e.y+=e.vy*dt;e.z+=e.vz*dt
    const k=clamp(1-e.age/e.life);at.set([e.x,e.y,e.z],e.i*3);col.set([e.r,e.g,e.b,Math.min(1,k*2)],e.i*4);size[e.i]=e.s*(.5+.5*k)}
   if(any)for(const n of ['position','tint','size'])g.attributes[n].needsUpdate=true
  }
 }
}
