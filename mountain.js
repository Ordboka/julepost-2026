import * as T from './vendor/three.module.min.js'
import {fuse} from './scenery.js'
import {clock,tau,white,frost,ink,wood,gold,red,warm,vec,live,lit,dice,pineGeo,painted,glows,bench} from './snowcraft.js'

// The landscape in the middle of the toy railway: one great mountain with cabins on its
// ledges and a string of lanterns to the summit, woods at its foot and a viaduct over the water.
const {smoothstep:ease,lerp,clamp}=T.MathUtils
const hills=[[tau/6,4.5,2.6],[tau/3,4.3,4.7],[tau/2,4.4,3.4],[tau*2/3,4.2,5.3],[tau*5/6,4.5,2.9],[-.55,1.35,7.7],[2.35,1.45,7.5],[-2.4,1.3,8],[.42,1.55,7.1],[1.3,2.2,5.4],[-1.35,2.1,5.9]].map(([a,r,h])=>[Math.sin(a)*r,Math.cos(a)*r,h])
// Level places: x, z, height, radius. The first is the summit, the next two hold the waterfall.
const ledges=[[0,0,9.42,.5],[0,2.15,4.7,.62],[0,3.65,.75,.8]]
const ridged=x=>1-Math.abs(Math.sin(x))
function rough(x,z){
 const r=Math.hypot(x,z),a=Math.atan2(x,z)
 const veins=.55*ridged(a*2.5+.5*Math.sin(r*1.2)+.9)+.3*ridged(a*5.5+r*.7)+.15*ridged(a*11.5-r*1.5)
 let h=-4.7+14.6*Math.max(0,1-r/7.1)**1.17+(veins-.45)*Math.min(r,2.4)*1.15*ease(7.4-r,0,2.4)
 for(const [px,pz,top] of hills){
  const u=x-px,w=z-pz,d=Math.hypot(u,w),b=Math.atan2(u,w),s=-4.7+(top+4.7)*(1-d/3.3)+(.5*ridged(b*2.5+px)+.3*ridged(b*4.5+d)-.4)*Math.min(d,1.3)*1.1
  const k=clamp(.5+(s-h)/1.6,0,1);h=lerp(h,s,k)+.4*k*(1-k)
 }
 return h+.09*Math.sin(x*4.1+z*2.3)*Math.sin(z*3.7-x*1.9)
}
export function ground(x,z){
 let h=rough(x,z)
 for(const [px,pz,y,r] of ledges)h=lerp(y,h,ease(Math.hypot(x-px,z-pz),r,r*1.75))
 return h
}
const cabins=[[.72,2.7],[-1,2.55],[-.62,4.4],[1.95,2.3],[2.75,3.1],[3.75,2.4],[-2.15,3.3],[1.35,3.6]].map(([a,r])=>[Math.sin(a)*r,Math.cos(a)*r,a])
for(const [x,z] of cabins)ledges.push([x,z,rough(x,z)-.05,.4])

export function landscape({root,peaks,track,moving}){
 const random=dice(4711),lamps=[]
 moving.push(t=>clock.value=t)
 mountain(peaks,random,lamps,moving)
 woods(peaks,random,lamps)
 viaduct(root,track,lamps)
 water(root,track,moving,random,lamps)
 glows(root,lamps)
}

function mountain(peaks,random,lamps,moving){
 const rings=46,segs=132,R=8.6,p=[],c=[],ix=[],q=new T.Color(),rock=new T.Color('#51679f'),low=new T.Color('#33497f'),snow=new T.Color(white),blue=new T.Color('#a9c1ec')
 for(let i=0;i<=rings;i++)for(let j=0;j<=segs;j++){
  const r=R*(i/rings)**1.15,a=(j%segs+(i%2)*.5)/segs*tau,x=Math.sin(a)*r,z=Math.cos(a)*r,y=ground(x,z),e=.14
  const slope=Math.hypot(ground(x+e,z)-ground(x-e,z),ground(x,z+e)-ground(x,z-e))/(2*e)
  const hollow=(ground(x+.5,z)+ground(x-.5,z)+ground(x,z+.5)+ground(x,z-.5))/4-y
  p.push(x,y,z);q.copy(low).lerp(rock,ease(y,-3,5))
  const cover=1-ease(slope-.05*y+.35*Math.sin(a*17+r*3)*Math.sin(r*5),3,4.2)
  q.lerp(snow.clone().lerp(blue,ease(hollow,.02,.4)*.85),clamp(cover,0,1));q.toArray(c,c.length)
  if(i&&j<segs){const o=(i-1)*(segs+1)+j,u=o+segs+1;ix.push(o,u,o+1,o+1,u,u+1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals()
 peaks.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85})))
 const still=new T.Group();peaks.add(still)
 const {box,ball,drop,disk,plate,rod,put,spire,thread}=bench(still,random)
 // Little lit cabins, each looking out from its own ledge.
 for(const [x,z,a] of cabins){
  const o=new T.Group(),k=random();o.position.set(x,ground(x,z),z);o.rotation.y=a;o.scale.setScalar(1.12);still.add(o)
  plate(['#8e4a35','#a5573a','#b5353b'][k*3|0],[[-.3,-.1],[.3,-.1],[.3,.34],[0,.62],[-.3,.34]],.5,0,0,-.25,o)
  for(const d of [-1,1]){const s=box(white,.48,.1,.66,d*.18,.52,0,o);s.rotation.z=-d*.75;box(lit(warm[k*4|0]),.14,.17,.03,d*.14,.2,.26,o)}
  box(wood,.09,.24,.09,.17,.66,-.08,o);ball(white,.075,.17,.79,-.08,o)
  lamps.push([x+Math.sin(a)*.4,ground(x,z)+.25,z+Math.cos(a)*.4,1.5,'#d9822e',.12])
 }
 // The summit hut, where both cable cars arrive, with a star for everyone below.
 disk('#6c7fae',.62,.3,0,9.4,0,still,.56);box('#a8483a',.98,.62,.8,0,9.82,0)
 for(const a of [0,1,2,3]){const o=new T.Group();o.rotation.y=a*tau/4;still.add(o);for(const d of [-1,1])box(lit(warm[a]),.2,.3,.03,d*.22,9.84,a%2?.5:.41,o)}
 const roof=spire(white,.86,.5,0,10.1,0);roof.scale.z=.95;box(wood,1.1,.07,.94,0,10.12,0)
 rod(gold,vec(0,10.4,0),vec(0,11.1,0),.045)
 const star=[];for(let k=0;k<10;k++){const r=k%2?.17:.4;star.push([Math.sin(k*tau/10)*r,Math.cos(k*tau/10)*r])}
 for(const a of [0,tau/4]){const s=plate(lit('#ffe28a'),star,.1,0,11.35,0);s.rotation.y=a;s.translateZ(-.05)}
 lamps.push([0,11.35,0,3.6,'#ffb040',.25],[0,9.9,.5,2,'#e08c34',.1],[0,9.9,-.5,2,'#e08c34',.1])
 const flag=live(new T.Group());flag.position.set(0,10.72,0);peaks.add(flag);const cloth=new T.Mesh(new T.BoxGeometry(.62,.32,.03),new T.MeshStandardMaterial({color:red}));cloth.position.x=.34;flag.add(cloth);moving.push(t=>flag.rotation.y=.4+.4*Math.sin(t*1.8))
 // Lanterns wind round and round the mountain, all the way up.
 for(let k=0;k<92;k++){
  const f=k/91,r=5.5-4.7*f**.85,a=.35+f*tau*2.1,x=Math.sin(a)*r,z=Math.cos(a)*r,y=ground(x,z)
  drop(lit(warm[k%4]),.05,x,y+.16,z);lamps.push([x,y+.17,z,.62,'#ffa844',.3])
 }
 // A frozen waterfall between two ledges, with a pale blue light inside the ice.
 const ice='#7cc4e6',ice2='#c4e8f8'
 for(let k=0;k<15;k++){
  const x=(k-7)*.1+.03*Math.sin(k*5),top=4.74-.05*Math.abs(k-7)*.4,h=2.4+1.45*Math.abs(Math.sin(k*2.3)),r=.085+.035*Math.sin(k*1.7)
  const m=put(new T.ConeGeometry(r,h,7),k%3?ice2:ice,x,top-h/2,2.86+.12*Math.cos(k*1.9));m.rotation.x=Math.PI
  const foot=put(new T.ConeGeometry(r*1.3,.9+random()*.9,7),k%2?ice2:ice,x*1.1,1.2,3.02+.1*Math.sin(k*3))
  foot.scale.z=.8
 }
 disk('#bfeaf8',.78,.06,0,.78,3.65);disk(ice,.55,.065,.05,.785,3.6)
 for(let k=0;k<11;k++){const a=k/11*tau,b=ball(white,.2+random()*.1,Math.sin(a)*.8,.78,3.65+Math.cos(a)*.8);b.scale.y*=.6}
 thread(ice,[vec(0,4.75,2.1),vec(.02,4.78,2.5),vec(0,4.7,2.85)],.16)
 lamps.push([0,3.2,3.2,2.8,'#143f5c',.4],[0,1.2,3.4,1.8,'#143f5c',.4]);for(let k=0;k<9;k++){const x=(k-4)*.17,y=1.3+k*2.3%3.1;drop(lit('#dff8ff'),.03,x,y,3);lamps.push([x,y,3.05,.5,'#8fdcff',.95])}
 // Fresh ski tracks, and the skier who can't get enough of them.
 const run=k=>{const r=1.9+k*3.4,a=-.36+.17*Math.sin(k*15)*(.4+k*.6)*Math.min(1,2/r+.4),x=Math.sin(a)*r,z=Math.cos(a)*r;return vec(x,ground(x,z)+.045,z)}
 for(const d of [-.05,.05]){const pts=[];for(let k=0;k<=70;k++){const v=run(k/70);v.x+=d;v.y=ground(v.x,v.z)+.02;pts.push(v)}put(new T.TubeGeometry(new T.CatmullRomCurve3(pts),180,.017,4),'#6f8fd0').userData.flat=true}
 const skier=live(new T.Group());peaks.add(skier)
 {const b=bench(skier,random);b.folk(0,.02,0,'#e8404a',skier,1.15);for(const d of [-1,1]){b.box(ink,.035,.02,.5,d*.06,.01,.04);b.rod(ink,vec(d*.1,.22,.05),vec(d*.2,.02,-.1),.012)}fuse(skier)}
 moving.push(t=>{const k=(t*.075+.55)%1.12,f=Math.min(1,k),v=run(f),n=run(Math.min(1,f+.012));skier.visible=k<1.02;skier.position.copy(v);if(f<.985)skier.lookAt(n.x,v.y,n.z);skier.rotateZ(.35*Math.cos(f*15))})
 fuse(still)
}

// Firs wherever the ground is kind enough, leaving room for the stations and the sheep.
function woods(peaks,random,lamps){
 const spots=[],free=(x,z)=>{
  const a=Math.atan2(x,z),r=Math.hypot(x,z),s=((a%(tau/6))+tau/6)%(tau/6)-tau/12,g=((a+tau/12)%(tau/6)+tau/6)%(tau/6)-tau/12
  if(Math.hypot(r*Math.sin(s),r*Math.cos(s)-8.9)<3.05||Math.hypot(r*Math.sin(g),r*Math.cos(g)-10.2)<2)return false
  if(Math.abs(x)<1.05&&z>1.7&&z<6.6||cabins.some(([u,w])=>Math.hypot(x-u*1.12,z-w*1.12)<.85))return false
  // Leave the cable, the ski run and the bare upper slopes open.
  if(Math.abs(Math.abs(x)*.379-z*.925)<.95&&z>0)return false
  if(z>1&&Math.abs(a+.36)<.2)return false
  return r>2.9
 }
 for(let k=0;k<900&&spots.length<104;k++){
  const a=random()*tau,r=2.9+random()*5.3,x=Math.sin(a)*r,z=Math.cos(a)*r,y=ground(x,z)
  if(!free(x,z)||y<-3.7||y>4.6||spots.some(s=>Math.hypot(s[0]-x,s[2]-z)<.62))continue
  spots.push([x,y-.08,z,clamp(1.05+(3.4-y)*.27,.8,3.1)*(.8+random()*.45)])
 }
 // Two sentinels keep the frozen pool company.
 for(const [x,z,h] of [[-1.15,4.3,1.5],[1.2,4.4,1.8],[1,3,1.05],[-1.35,5.5,2.3],[.95,5.7,2.1],[-.35,6.3,1.7]])spots.push([x,ground(x,z)-.1,z,h])
 const m=new T.InstancedMesh(pineGeo,painted,spots.length),o=new T.Object3D(),tint=new T.Color(),beads=new T.Group();peaks.add(m,beads)
 const {drop}=bench(beads,random),colors=['#ffd884','#ff8a7a','#ffd884','#8fdcff','#ffd884','#a5f0a8']
 spots.forEach(([x,y,z,h],n)=>{
  o.position.set(x,y,z);o.rotation.y=random()*tau;o.scale.set(h*1.06,h,h*1.06);o.updateMatrix();m.setMatrixAt(n,o.matrix);m.setColorAt(n,tint.setScalar(.86+random()*.2))
  if(n%8!==3||h<1.3)return
  // A lit tree here and there, wound with bulbs.
  for(let k=0;k<20;k++){const f=k/20,a=f*tau*3.6,r=h*.31*(1-f*.86),c=colors[k%6];drop(lit(c),.045+h*.008,x+Math.sin(a)*r,y+h*(.2+f*.72),z+Math.cos(a)*r);lamps.push([x+Math.sin(a)*r,y+h*(.2+f*.72),z+Math.cos(a)*r,.55,c,.5])}
  lamps.push([x,y+h*.45,z,h*1.25,'#7a4312',.1])
 })
 fuse(beads)
}

// Stone arches, one after another. Each kind of piece is drawn once and repeated.
function viaduct(root,track,lamps){
 const repeat=(n,build)=>{
  const g=new T.Group(),o=new T.Object3D();build(bench(g,Math.random));fuse(g)
  for(const part of g.children){
   const m=new T.InstancedMesh(part.geometry,part.material,n)
   for(let j=0;j<n;j++){const a=tau*j/n;o.position.set(Math.sin(a)*track,0,Math.cos(a)*track);o.rotation.y=a;o.updateMatrix();m.setMatrixAt(j,o.matrix)}
   root.add(m)
  }
 }
 const stone='#8a5a5c',arch=[[-1.33,-4.1],[-.86,-4.1],[-.86,-2.05]]
 for(let k=1;k<12;k++){const a=Math.PI*(1-k/12);arch.push([Math.cos(a)*.86,-2.05+Math.sin(a)*.86])}
 arch.push([.86,-2.05],[.86,-4.1],[1.33,-4.1],[1.33,-.45],[-1.33,-.45])
 repeat(30,({box,plate,ball})=>{
  plate(stone,arch,1.14,0,0,-.57)
  for(let k=0;k<9;k++){const a=Math.PI*(k+.5)/9,b=box(k%2?'#c08d78':'#a87468',.27,.24,1.24,Math.cos(a)*.95,-2.05+Math.sin(a)*.95,0);b.rotation.z=a+Math.PI/2}
  for(const d of [-1,1]){box('#6d4650',.5,.34,1.4,d*1.1,-3.72,0);const s=ball(white,.3,d*1.12,-3.53,.62);s.scale.set(.36,.1,.2);box('#a87468',.3,.16,1.3,d*1.1,-2.1,0)}
  box('#4a3448',2.65,.28,1.62,0,-.36,0);box(gold,2.65,.07,.05,0,-.33,.83);box(white,2.65,.16,1.74,0,-.1,0)
  // Snow hangs over the edge in soft scallops, with an icicle or two.
  for(let k=0;k<4;k++){const b=ball(white,.3,(k-1.5)*.65,-.12,.84);b.scale.set(.36,.13+.05*(k%2),.1)}
 })
 repeat(15,({box,rod,ball,spire})=>{
  rod(ink,vec(0,0,1.02),vec(0,1.5,1.02),.05);box(lit('#ffe9ae'),.24,.34,.24,0,1.68,1.02);spire(ink,.24,.2,0,1.86,1.02);ball(white,.1,0,2.03,1.02).scale.y=.06
  // A second lantern hangs under every other arch and lights the water.
  rod(ink,vec(1.255,-1.15,.62),vec(1.255,-1.45,.62),.03);box(lit('#ffd98a'),.2,.26,.2,1.255,-1.6,.62)
 })
 repeat(154,({box})=>box('#64362c',.17,.1,1.23,0,.045,0))
 for(let j=0;j<15;j++)for(const [a,r,y,s,c] of [[0,1.02,1.7,1.9,'#e8923a'],[tau/30,.7,-1.6,1.9,'#c06a24']]){const b=tau*j/15+a;lamps.push([Math.sin(b)*(track+r),y,Math.cos(b)*(track+r),s,c,.08])}
}

// Night water with a rim of ice. It catches the lanterns under the arches and the moon.
function water(root,track,moving,random,lamps){
 const R=13.55,still=new T.Group();root.add(still)
 const {put,ball}=bench(still,random)
 put(new T.CylinderGeometry(R,R-.5,.9,72),'#1b2f56',0,-4.5,0);const rim=put(new T.TorusGeometry(13.56,.1,8,96),gold,0,-4.1,0);rim.rotation.x=Math.PI/2
 for(let k=0;k<70;k++){const a=k/70*tau+random()*.05,r=13.42-random()*.12,b=ball(white,.3,Math.sin(a)*r,-3.95,Math.cos(a)*r);b.scale.set(.42+random()*.3,.1+random()*.09,.2+random()*.1);b.rotation.y=a}
 // Ice floes that got away.
 for(let k=0;k<26;k++){const a=random()*tau,r=random()<.5?12.95:10.3+random()*.8,b=ball(k%3?white:frost,.3,Math.sin(a)*r,-3.84,Math.cos(a)*r);b.scale.set(.2+random()*.2,.045,.14+random()*.1);b.rotation.y=random()*3}
 fuse(still)
 const m=new T.Mesh(new T.RingGeometry(3.5,R,96,1),new T.ShaderMaterial({uniforms:{time:clock},
  vertexShader:'varying vec2 w;void main(){w=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 w;uniform float time;
  void main(){
   float r=length(w),a=atan(w.x,w.y);vec2 e=normalize(cameraPosition.xz);
   float u=dot(w,e),s=dot(w,vec2(-e.y,e.x));
   float n=sin(u*7.+s*1.1+time*1.2)+sin(u*11.3-s*1.9-time*1.6)+.7*sin(u*19.+s*3.3+time*2.2);
   vec3 c=mix(vec3(.018,.085,.19),vec3(.05,.24,.38),smoothstep(-13.,13.,u));
   c+=vec3(.12,.36,.46)*smoothstep(.9,2.3,n)*.75;
   c+=vec3(.45,.55,.6)*smoothstep(2.1,2.6,n)*.5;
   float k=(fract(a*${(15/tau).toFixed(5)})-.5)/${(15/tau).toFixed(5)}*r;
   float d=abs(k+n*.06),q=r-12.4;
   c+=vec3(1.,.5,.14)*exp(-d*d*3.2)*exp(-q*q*.7)*(.45+.75*smoothstep(-.6,1.6,n));
   c+=vec3(.25,.5,.6)*smoothstep(.35,0.,abs(r-13.3+.05*n))*.4;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}))
 m.rotation.x=-Math.PI/2;m.position.y=-3.84;root.add(m)
 // Three small boats go round and round under their own lanterns.
 const fleet=live(new T.Group()),shine=[];root.add(fleet)
 for(let k=0;k<3;k++){
  const o=new T.Group(),a=k*tau/3+.35,b=bench(o,random);o.position.set(Math.sin(a)*13.02,-3.8,Math.cos(a)*13.02);o.rotation.y=a;fleet.add(o)
  b.plate(['#c8353f','#2f86b5','#e9a93c'][k],[[-.62,.3],[-.45,0],[.42,0],[.7,.36]],.42,0,0,-.21);b.box('#f3e4c8',1.18,.05,.46,.02,.31,0);b.box('#fff4df',.38,.3,.32,-.2,.46,0);b.box(white,.46,.07,.4,-.2,.64,0);b.box(lit(warm[1]),.22,.13,.34,-.2,.48,0)
  b.rod(wood,vec(.24,.3,0),vec(.24,1.1,0),.03);b.drop(lit('#ffe2a0'),.075,.24,1.14,0);b.folk(.42,.24,0,undefined,o,.9)
  for(let j=1;j<5;j++)for(const d of [-1,1]){const x=.24+d*j*.13,y=1.1-j*.16;b.drop(lit(j%2?'#ffd884':'#ff9a8a'),.032,x,y,0)}
  shine.push([Math.sin(a)*13.05,-2.75,Math.cos(a)*13.05,1.3,'#d98a36',.1])
 }
 fuse(fleet);glows(fleet,shine);moving.push(t=>{fleet.rotation.y=t*.035;fleet.position.y=.03*Math.sin(t*1.5)})
 // A breath of mist where the woods meet the water.
 for(let k=0;k<14;k++){const a=k*2.4,r=7.2+k%3;lamps.push([Math.sin(a)*r,-2.7,Math.cos(a)*r,5.5,'#0f1d3a',.3])}
}

// A gondola with snow on its roof, and the mast where its cable starts.
export function gondola(car,random=dice(77)){
 const b=bench(car,random)
 b.rod(ink,vec(0,0,0),vec(0,-.6,0),.045);b.box(ink,.4,.1,.16,0,0,0)
 b.box(red,1.15,.62,.91,0,-1.42,0);b.box('#8e2030',1.05,.1,.82,0,-1.76,0);b.box(lit('#ffdf98'),1.1,.5,.86,0,-.92,0);b.box(red,1.19,.09,.95,0,-.65,0);b.box(gold,1.18,.06,.94,0,-1.16,0)
 for(const x of [-1,0,1])for(const z of [-1,1])b.box(red,.08,.5,.05,x*.55,-.92,z*.44)
 for(const x of [-1,1])b.box(red,.05,.5,.08,x*.56,-.92,0)
 const s=b.ball(white,.6,0,-.6,0);s.scale.set(.66,.17,.53);b.wreath(0,-1.42,.48,.17);b.wreath(0,-1.42,-.48,.17)
 fuse(car);glows(car,[[0,-.9,.5,2,'#c9742a',.08],[0,-.9,-.5,2,'#c9742a',.08]])
}
export function pylon(root,start){
 const g=new T.Group(),{x,y,z}=start,b=bench(g,dice(31));g.position.set(x,0,z);g.rotation.y=Math.atan2(x,z);root.add(g)
 b.disk('#3b5284',1,3.6,0,-2.3,0,g,.72);b.ball(white,.8,0,-.5,0).scale.y=.24
 for(const d of [-1,1])for(const e of [-1,1])b.rod('#b8434a',vec(d*.42,-.5,e*.3),vec(d*.1,y,e*.06),.055)
 for(const [h,w] of [[.3,.33],[1.15,.23],[1.9,.15]])b.box('#b8434a',w*2,.07,w*1.5,0,h,0)
 b.box(ink,.7,.12,.24,0,y,0);b.box(white,.76,.06,.3,0,y+.09,0);b.drop(lit('#ff8a6a'),.09,0,y+.2,0);fuse(g)
}
