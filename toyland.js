import * as T from './vendor/three.module.min.js'
import {fuse} from './scenery.js'
import {direction} from './terrain.js'

// Small things that live on the map: woods, villages, ships, ice and a workshop at the top.
const tau=Math.PI*2,up=new T.Vector3(0,1,0)
export function toyland({root,group,mesh,ball,box,cone,disk,rod,vec,lit,earth,R}){
 const {maps,air}=earth.userData,{random}=maps
 // Everything here shares the Earth's own day and night.
 const toned=(material,glow)=>{
  material.onBeforeCompile=s=>{
   s.uniforms.sun=air.sun
   s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 at;void main() {').replace('#include <project_vertex>',`#include <project_vertex>
    vec4 place=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    place=instanceMatrix*place;
    #endif
    at=(modelMatrix*place).xyz;`)
   s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 at;uniform vec3 sun;void main() {').replace('#include <color_fragment>',`#include <color_fragment>
    float day=smoothstep(-.16,.26,dot(normalize(at),sun));diffuseColor.rgb*=${glow?'mix(1.,.62,day)':'mix(vec3(.24,.33,.66),vec3(1.1,1.05,1.),day)'};`)
  }
  return material
 }
 const matt=toned(new T.MeshLambertMaterial({vertexColors:true})),shiny=toned(new T.MeshBasicMaterial({vertexColors:true}),true)
 // Build once, then use the fused shape as often as needed.
 const shape=make=>{const g=new T.Group();make(g);return fuse(g).children.map(o=>[o.geometry,o.material.isMeshBasicMaterial?shiny:matt])}
 const o=new T.Object3D(),tint=new T.Color()
 function plant(parts,places){
  for(const [g,m] of parts){
   const all=new T.InstancedMesh(g,m,places.length)
   places.forEach(({v,rise=0,size,turn=random()*tau,color},k)=>{
    o.position.copy(v).multiplyScalar(R+rise);o.quaternion.setFromUnitVectors(up,v);o.rotateY(turn);o.scale.setScalar(size);o.updateMatrix();all.setMatrixAt(k,o.matrix)
    if(m===matt)all.setColorAt(k,tint.set(color||'#ffffff'))
   })
   all.computeBoundingSphere();root.add(all)
  }
 }
 const clear=v=>stops.every(s=>direction(s.lat,s.lon).angleTo(v)>.17)
 const scatter=(want,south,north,suits,size,tones)=>{
  const list=[]
  for(let k=0;k<want*60&&list.length<want;k++){
   const lat=south+(north-south)*random(),lon=random()*360-180
   if(maps.land(lat,lon)<.85||maps.mountain(lat,lon)>.5)continue
   const v=direction(lat,lon);if(random()>suits(lat,lon,v)||!clear(v))continue
   list.push({v,rise:maps.height(lat,lon)-.012,size:size*(.7+random()*.6),color:tones[random()*tones.length|0]})
  }
  return list
 }
 const thick=v=>maps.grove(v)>.52?1:.1
 const cones=(g,snowy)=>{for(let i=0;i<3;i++){mesh(g,new T.ConeGeometry(.42-i*.1,.5,7),'#23694f',0,.4+i*.27,0);if(snowy)mesh(g,new T.ConeGeometry(.37-i*.09,.4,7),'#f4f6fb',0,.49+i*.27,0)}mesh(g,new T.CylinderGeometry(.09,.11,.24,5),'#6b4530',0,.09,0)}
 plant(shape(g=>cones(g,true)),scatter(520,50,70,(a,b,v)=>thick(v)*(1-maps.dry(a,b)),.2,['#ffffff','#dff0ff','#cfe6d8']))
 plant(shape(g=>cones(g)),scatter(260,38,56,(a,b,v)=>thick(v)*(1-maps.dry(a,b)*1.4),.17,['#ffffff','#c9f0b8','#ffe9b0']))
 plant(shape(g=>{for(const [x,y,z,r] of [[0,.42,0,.4],[.3,.3,.1,.28],[-.22,.32,-.2,.3]])mesh(g,new T.IcosahedronGeometry(r,1),'#2f9450',x,y,z)}),scatter(330,-26,24,(a,b)=>maps.lush(a,b)**2,.17,['#ffffff','#d8ff9e','#9fe8c0']))
 // Toy villages with a light in every window.
 const towns=[[59.9,10.7],[63.4,10.4],[60.4,5.8],[59.3,17.8],[61.5,24],[52.3,21],[48.7,9.5],[52.4,-1.5],[47.3,2.2],[42.7,12.5],[56,38],[56,60],[55,83],[52.2,104.3],[62,129.6],[43.2,142.6],[36.2,138.5],[39.9,116],[30.6,104],[25.5,79],[33.7,73],[35.7,51.8],[39.5,33],[30.5,30.8],[34,-6],[9,8],[-1.3,36.6],[-26,28],[-33,19.5],[45.6,-74.5],[41.2,-75],[41.8,-89],[51,-114],[47.4,-120.5],[37.5,-120.5],[33,-97.5],[39.7,-104],[4.8,-74],[-12,-76],[-22.8,-46.5],[-34.3,-59.5],[-15.8,-48],[-37.2,145],[-32,117],[-43.2,172],[64.2,-21],[64.8,-147.7],[67,-51],[58.5,-94]],homes=[]
 for(const [lat,lon] of towns)for(let k=0;k<4;k++){
  const a=k*1.7+lat,d=k?1.7:0,x=lon+d*Math.cos(a)/Math.cos(lat*Math.PI/180),y=lat+d*Math.sin(a),v=direction(y,x);if(maps.land(y,x)<.6||!clear(v))continue
  homes.push({v,rise:maps.height(y,x)-.008,size:k?.15:.19,turn:a*3,color:['#ff6f5e','#ffd08a','#fff4dc','#7fc6d8','#ff9c5a'][random()*5|0]})
 }
 plant(shape(g=>{
  box(g,'#d2d2d2',.62,.5,.52,0,.25,0);for(const d of [-1,1])box(g,'#dcd6d0',.5,.08,.66,d*.19,.62,0).rotation.z=-d*.75
  for(const d of [-1,1])for(const x of [-.17,.17])box(g,lit('#ffc65c'),.15,.19,.03,x,.28,d*.262)
 }),homes)
 // Ice: bergs in the southern ocean and off the northern shelf.
 const bergs=[];for(let k=0;k<90&&bergs.length<34;k++){const s=k%3,lat=s?-61-random()*6:64+random()*9,lon=s?random()*360-180:-58+random()*18;if(maps.land(lat,lon)<.05)bergs.push({v:direction(lat,lon),rise:-.03,size:.1+random()*.13})}
 plant(shape(g=>{const a=mesh(g,new T.IcosahedronGeometry(.6,0),'#e6f6ff',0,.2,0);a.scale.set(1,1.2,.8);mesh(g,new T.IcosahedronGeometry(.38,0),'#b9e2f5',.55,.1,.2)}),bergs)

 // Little steamers, lamps from stem to stern, plod back and forth on their own short run.
 const hull=shape(g=>{
  const s=new T.Shape();s.moveTo(-.5,-.13);s.lineTo(.3,-.13);s.quadraticCurveTo(.5,-.08,.62,0);s.quadraticCurveTo(.5,.08,.3,.13);s.lineTo(-.5,.13);s.closePath()
  mesh(g,new T.ExtrudeGeometry(s,{depth:.15,bevelEnabled:false}),'#c4323a').rotation.x=-Math.PI/2
  box(g,'#fff4da',.6,.11,.19,-.12,.2,0);box(g,'#fff4da',.3,.1,.16,-.08,.3,0);for(const x of [-.2,.02]){disk(g,'#f0b13c',.05,.2,x,.44,0);disk(g,'#2c2740',.052,.05,x,.55,0)}
  for(let k=0;k<5;k++)for(const d of [-1,1])box(g,lit('#ffd873'),.06,.05,.02,-.34+k*.11,.2,d*.1)
  rod(g,'#6a4a36',vec(.36,.14,0),vec(.36,.62,0),.012);for(let k=0;k<9;k++)ball(g,lit(['#ffe9a0','#ff7a5c','#7fe8b4'][k%3]),.032,.56-k*.13,.64-.11*Math.abs(k-1.5)*(k<2?2:.62),0)
 }),ships=[[44,-42,33,-62],[10,-28,-14,-24],[-12,70,6,86],[30,-150,20,-172],[33,165,44,176],[-46,120,-40,96],[-30,-100,-14,-112],[64,2,69,8],[-38,-20,-34,4],[8,135,19,150]].map(([a,b,c,d],k)=>{
  const g=group(root);for(const [shape,m] of hull)g.add(new T.Mesh(shape,m));g.scale.setScalar(.36)
  const from=direction(a,b),to=direction(c,d);return {g,from,to,axis:from.clone().cross(to).normalize(),span:from.angleTo(to),k}
 })

 // The workshop at the top of the world. Its striped pole belongs to a secret in sky-secrets.js.
 const home=group(root,0,R+.05,0);home.scale.setScalar(.95)
 disk(home,'#f3f6fd',.95,.06,0,-.01,0)
 for(let k=0;k<3;k++){
  const g=group(home);g.rotation.y=k*tau/3+.4;const c=['#c4323a','#1f6b52','#d2762f'][k]
  box(g,c,.42,.28,.34,.5,.15,0);for(const d of [-1,1]){const r=box(g,'#fdf7ef',.42,.07,.27,.5,.37,d*.115);r.rotation.x=d*.72}
  box(g,'#7a4a34',.07,.2,.07,.6,.5,-.08)
  for(const d of [-1,1])for(const x of [.4,.6])box(g,lit('#ffc65c'),.09,.11,.02,x,.17,d*.175)
  for(const d of [-1,1])box(g,lit('#ffc65c'),.02,.12,.1,.5+d*.215,.16,0)
 }
 for(let k=0;k<9;k++){const a=k*tau/9+.1,g=group(home,.82*Math.cos(a),0,.82*Math.sin(a));g.scale.setScalar(.3+.08*(k%3));cones(g,true)}
 for(let k=0;k<18;k++){const a=k*tau/18;ball(home,lit(['#ffe08a','#ff7a5c','#7fe8b4'][k%3]),.028,.93*Math.cos(a),.05,.93*Math.sin(a))}
 fuse(home)

 // Snow falls over the north, sinking and swaying entirely on the graphics card.
 const flakes=new T.BufferGeometry(),seeds=[];for(let k=0;k<900;k++)seeds.push(random(),random(),random())
 flakes.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
 const fall=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:air.time,h:{value:800}},
  vertexShader:`uniform float time,h;varying float a;void main(){float f=fract(position.z-time*(.05+.03*position.x)),s=mix(.74,1.,position.y),o=position.x*6.2831853+time*.02+.03*sin(time*.7+position.z*40.),c=sqrt(1.-s*s);
   vec4 p=modelViewMatrix*vec4(vec3(sin(o)*c,s,cos(o)*c)*(${R.toFixed(1)}+.08+f*.95),1.);a=smoothstep(0.,.12,f)*smoothstep(1.,.7,f)*smoothstep(.74,.84,s);gl_Position=projectionMatrix*p;gl_PointSize=clamp((.035+.03*position.y)*projectionMatrix[1][1]*h*.5/-p.z,1.5,14.);}`,
  fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.95,.98,1.,a*smoothstep(1.,.3,d)*.85);}'})
 const drift=new T.Points(flakes,fall);drift.frustumCulled=false;drift.renderOrder=2;drift.onBeforeRender=r=>{fall.uniforms.h.value=r.domElement.height};root.add(drift)

 const p=vec(),q=vec(),z=vec(),basis=new T.Matrix4()
 return t=>{
  for(const s of ships){
   // Turn round slowly at each end instead of flipping.
   const u=t*.012/s.span+s.k*.37,f=.5-.5*Math.cos(u*tau),turn=Math.PI*T.MathUtils.smoothstep(-Math.sin(u*tau),-.25,.25)
   p.copy(s.from).applyAxisAngle(s.axis,s.span*f);q.copy(s.axis).cross(p);z.copy(q).cross(p)
   s.g.quaternion.setFromRotationMatrix(basis.makeBasis(q,p,z));s.g.rotateY(turn);s.g.rotateX(.09*Math.sin(t*1.1+s.k));s.g.rotateZ(.06*Math.sin(t*.9+s.k*2))
   s.g.position.copy(p).multiplyScalar(R-.012+.008*Math.sin(t*1.3+s.k))
  }
 }
}
