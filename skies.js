import * as T from './vendor/three.module.min.js'
import {fuse} from './scenery.js'

// Everything the sleigh meets on its way round the Earth: weather, night, neighbours in the
// air and presents on their way down. sleigh.js keeps the steering; this only decorates it.
const tau=Math.PI*2,{clamp,smoothstep:smooth,lerp}=T.MathUtils
// Longitude, latitude and brightness of the world's larger clusters of light.
const cities=[-.1,51.5,9,2.3,48.9,9,4.6,51.5,9,9,48.7,6,7,51.4,9,13.4,52.5,6,9.2,45.5,8,12.5,41.9,6,-3.7,40.4,7,2.2,41.4,5,-9.1,38.7,5,18,59.3,4,10.7,59.9,4,5.3,60.4,2,10.4,63.4,2,12.6,55.7,5,25,60.2,4,21,52.2,5,19,47.5,5,30.5,50.4,5,37.6,55.8,8,30.3,59.9,5,29,41,8,23.7,38,5,31.2,30,9,31,27,4,32.6,25.7,3,35.2,31.9,6,44.4,33.3,5,51.4,35.7,7,55.3,25.2,7,46.7,24.7,5,39,12,2,38.7,9,4,36.8,-1.3,4,28,-26.2,7,18.4,-33.9,5,3.4,6.5,7,7.5,9,4,-.2,5.6,4,-17.4,14.7,3,-7.6,33.6,5,10.2,36.8,4,72.9,19,9,77.2,28.6,9,88.4,22.6,8,80.3,13,7,77.6,13,7,67,24.9,7,74.3,31.5,7,90.4,23.8,8,79.9,6.9,3,100.5,13.7,8,106.8,-6.2,9,112.7,-7.3,6,101.7,3.1,6,103.8,1.3,7,106.7,10.8,7,105.8,21,6,121,14.6,8,120.7,15,4,114.1,22.4,9,113.3,23.1,9,121.5,31.2,9,120.2,30.3,7,116.4,39.9,9,117.2,39.1,7,104.1,30.7,7,114.3,30.6,6,108.9,34.3,5,121.5,25,6,127,37.5,9,129,35.2,6,139.7,35.7,10,135.5,34.7,9,136.9,35.2,7,141.4,43,4,130.4,33.6,5,151.2,-33.9,7,145,-37.8,7,153,-27.5,5,138.6,-34.9,3,115.9,-32,4,174.8,-36.8,4,-74,40.7,10,-71,42.4,7,-77,38.9,8,-75.2,40,7,-84.4,33.7,7,-80.2,25.8,7,-87.6,41.9,9,-83,42.3,6,-79.4,43.7,7,-73.6,45.5,5,-71.2,46.8,3,-97,32.8,8,-95.4,29.8,8,-90,30,4,-93.3,45,5,-105,39.7,5,-112,33.4,6,-118.2,34,10,-122.3,37.7,8,-122.3,47.6,6,-122.7,45.5,4,-123.1,49.3,5,-99.1,19.4,9,-103.3,20.7,5,-100.3,25.7,5,-96.7,17.1,3,-90.5,14.6,4,-82.4,23.1,4,-74.1,4.7,6,-66.9,10.5,5,-77,-12,6,-79.9,-2.2,4,-70.7,-33.5,7,-58.4,-34.6,9,-56.2,-34.9,4,-46.6,-23.5,10,-43.2,-22.9,8,-47.9,-15.8,5,-38.5,-12.9,5,-34.9,-8,5,-51.2,-30,5,-49.3,-25.4,5]

export function skies({root,group,mesh,ball,box,cone,disk,rod,vec,geo,arc,nodes,islands,present,earth,land,R,sparks,lit,say}){
 let seed=771
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 const sound=(name,delay)=>window.Carols?.sfx(name,delay),temp=vec(),spin=new T.Quaternion(),basis=new T.Matrix4()
 // December sunlight circles slowly; on the far side the cities come on.
 const sun={value:geo(-23,-75)},night=(()=>{
  const a=document.createElement('canvas');a.width=2048;a.height=1024;const c=a.getContext('2d'),w=2048,h=1024
  c.fillStyle='#000';c.fillRect(0,0,w,h);c.beginPath();for(const p of land){p.forEach(([lon,lat],i)=>c[i?'lineTo':'moveTo']((180+lon)*w/360,(90-lat)*h/180));c.closePath()}c.clip()
  const spot=(x,y,r,v)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,214,140,${v})`);g.addColorStop(.35,`rgba(255,160,70,${v*.4})`);g.addColorStop(1,'rgba(255,140,50,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
  for(let i=0;i<cities.length;i+=3){
   const x=(180+cities[i])*w/360,y=(90-cities[i+1])*h/180,k=cities[i+2]
   spot(x,y,k*1.5,.8);for(let j=0;j<k*7;j++){const q=random()*tau,r=random()**1.6*k*5;spot(x+r*Math.cos(q),y+r*.8*Math.sin(q),1.2+random()*2.2,.5+random()*.5)}
  }
  const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t
 })()
 earth.material.onBeforeCompile=s=>{
  s.uniforms.sun=sun;s.uniforms.night={value:night}
  s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 wn;void main() {wn=mat3(modelMatrix)*normal;')
  s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 wn;uniform vec3 sun;uniform sampler2D night;void main() {').replace('#include <emissivemap_fragment>',
   'float day=smoothstep(-.22,.3,dot(normalize(wn),sun));diffuseColor.rgb*=mix(vec3(.25,.31,.6),vec3(1.12,1.07,1.),day);totalEmissiveRadiance+=texture2D(night,vMapUv).rgb*(1.-day)*1.9+vec3(1.,.34,.16)*exp(-pow((day-.45)*4.6,2.))*.045;')
 }
 // Soft clouds drift just below the sleigh, close enough to brush with the runners.
 const cover=group(root),clouds=[],puffs=[]
 for(let k=0;k<64;k++){
  const j=k%6,p=k<42?arc(nodes[j],nodes[(j+1)%6],.1+.8*random()):geo(random()*130-65,random()*360),side=nodes[j].clone().cross(nodes[(j+1)%6]).normalize()
  if(k<42)p.addScaledVector(side,(random()-.5)*.7).normalize()
  if(nodes.some(n=>n.angleTo(p)<.27))continue
  const size=.62+random()*.5,east=vec(0,1,0).cross(p).normalize(),north=p.clone().cross(east),high=R+.8
  clouds.push({p,size,met:-9});const turn=random()*tau
  for(let q=0;q<7;q++){const u=(q-3)*.15*size,r=(.2-.028*Math.abs(q-3)+random()*.05)*size,o=p.clone().multiplyScalar(high+(q%2)*.07*size).addScaledVector(east,u*Math.cos(turn)+(random()-.5)*.12*size).addScaledVector(north,u*Math.sin(turn)+(random()-.5)*.12*size);puffs.push([o,r,p])}
 }
 const fluff=new T.InstancedMesh(new T.IcosahedronGeometry(1,3),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{sun},
  vertexShader:'varying vec3 n,e,w;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);w=normalize(p.xyz);n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);e=normalize(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'varying vec3 n,e,w;uniform vec3 sun;void main(){float f=max(0.,dot(normalize(n),normalize(e))),u=dot(normalize(n),w)*.5+.5,d=smoothstep(-.25,.3,dot(w,sun));vec3 c=mix(vec3(.36,.42,.68),vec3(.95,.93,.95),u);c=mix(c*vec3(.72,.78,.98),c,d)+vec3(.25,.09,.04)*exp(-pow((d-.45)*4.,2.));gl_FragColor=vec4(c,smoothstep(.08,.85,f)*.5);}'}),puffs.length)
 {const o=new T.Object3D();puffs.forEach(([p,r,up],k)=>{o.position.copy(p);o.quaternion.setFromUnitVectors(vec(0,1,0),up);o.scale.set(r*1.2,r*.78,r*1.2);o.updateMatrix();fluff.setMatrixAt(k,o.matrix)})}
 fluff.frustumCulled=false;fluff.renderOrder=1;cover.add(fluff)
 // Northern and southern lights stand around the poles.
 const polar=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0}},
  vertexShader:'varying vec2 q;uniform float t;void main(){q=uv;float a=uv.x*6.2831853,b=1.1+.085*sin(a*3.+t*.22)+.05*sin(a*7.-t*.3)+.02*sin(a*13.+t*.5),r=6.25+uv.y*1.55;vec3 p=vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b))*r;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'varying vec2 q;uniform float t;void main(){float a=q.x*6.2831853,s=.55+.25*sin(a*41.+t*.9)+.2*sin(a*97.-t*1.3),k=smoothstep(0.,.1,q.y)*pow(1.-q.y,1.7)*s*(.6+.4*sin(a*4.+t*.35));gl_FragColor=vec4(mix(vec3(.16,1.,.6),vec3(.62,.3,1.),smoothstep(.08,.75,q.y)),k*.62);}'})
 for(const d of [1,-1]){const o=mesh(root,new T.PlaneGeometry(1,1,220,6),polar);o.scale.y=d;o.frustumCulled=false;o.renderOrder=2}
 // Aurora hoops sit on the route between the stars and give a gentle push.
 const hoops=[],shimmer=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0}},
  vertexShader:'varying vec2 q;varying float f;void main(){q=uv;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec2 q;varying float f;uniform float t;void main(){float k=.5+.5*sin(q.x*18.85-t*2.6);gl_FragColor=vec4(mix(vec3(.2,1.,.66),vec3(.66,.46,1.),k)+.25*f,(.35+.65*f)*(.7+.3*sin(q.x*50.+t*5.)));}'})
 const hoopGeo=new T.TorusGeometry(.64,.034,10,64),veil=new T.CircleGeometry(.62,40),sheen=new T.MeshBasicMaterial({color:'#5dffc0',transparent:true,opacity:.07,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),gates=group(root);gates.visible=false
 for(let j=0;j<6;j++)for(const f of nodes[j].angleTo(nodes[(j+1)%6])>1.5?[.37,.63]:[.37]){
  const a=nodes[j],b=nodes[(j+1)%6],p=arc(a,b,f),o=group(gates);o.position.copy(p).multiplyScalar(R+1.29);mesh(o,hoopGeo,shimmer);mesh(o,veil,sheen)
  hoops.push({o,p,way:b.clone().addScaledVector(p,-p.dot(b)).normalize(),used:-9})
 }
 const face=(o,p,h)=>{const s=h.clone().cross(p).normalize();o.quaternion.setFromRotationMatrix(basis.makeBasis(s,p,s.clone().cross(p)))}
 // A skein of geese. Fly close and they fall in beside the sleigh for a while.
 const flock=group(root),geese=[],goose=fuse((()=>{const g=new T.Group(),grey='#c4b09a',b=ball(g,grey,.1);b.scale.set(.2,.1,.1);rod(g,'#3c3438',vec(.14,.02,0),vec(.4,.09,0),.032);ball(g,'#3c3438',.056,.42,.1,0);ball(g,'#fff4e4',.036,.4,.08,0).scale.z=.058;cone(g,'#e8903c',.026,.09,.5,.1,0).rotation.z=-Math.PI/2;ball(g,'#fff4e4',.06,-.17,0,0).scale.set(.1,.05,.075);return g})())
 const wing=fuse((()=>{const g=new T.Group(),s=new T.Shape();s.moveTo(-.09,0);s.lineTo(.08,0);s.quadraticCurveTo(.12,.16,.03,.24);s.lineTo(-.17,.43);s.quadraticCurveTo(-.1,.2,-.09,0);mesh(g,new T.ShapeGeometry(s),new T.MeshStandardMaterial({color:'#d8c5ae',side:T.DoubleSide})).rotation.x=Math.PI/2;return g})())
 for(let k=0;k<7;k++){const o=group(flock,-.3*Math.ceil(k/2),0,(k%2?1:-1)*.27*Math.ceil(k/2)),wings=[1,-1].map(d=>{const w=group(o);w.add(wing.clone());w.scale.z=d;return w});o.add(goose.clone());geese.push({o,wings,k})}
 const skein={p:geo(12,14),h:vec(),until:0,rest:0,high:1.75};skein.h.copy(geo(10,60)).addScaledVector(skein.p,-skein.p.dot(geo(10,60))).normalize()
 // Two striped balloons carry early risers with a basket of parcels.
 const balloons=[[4,.56,.27,'#c8283a'],[1,.42,-.3,'#1f8a7a']].map(([j,f,off,c],n)=>{
  const a=nodes[j],b=nodes[(j+1)%6],p=arc(a,b,f).addScaledVector(a.clone().cross(b).normalize(),off).normalize(),o=group(root),g=group(o)
  for(let k=0;k<12;k++){const m=mesh(g,new T.SphereGeometry(.44,3,14,k*tau/12,tau/12,0,2.45),new T.MeshStandardMaterial({color:k%2?'#fff1d6':c,roughness:.7}),0,.92,0);m.scale.y=1.12}
  cone(g,c,.29,.22,0,.47,0).rotation.x=Math.PI;disk(g,'#ffbc48',.17,.05,0,.38,0);for(let k=0;k<14;k++)ball(g,lit('#ffd98a'),.022,.45*Math.sin(k*tau/14),.86+.03*(k%2),.45*Math.cos(k*tau/14))
  box(g,'#9a6236',.24,.17,.24,0,.05,0);box(g,'#ffbc48',.26,.03,.26,0,.13,0);for(const x of [-1,1])for(const z of [-1,1])rod(g,'#5b3b2d',vec(x*.11,.13,z*.11),vec(x*.14,.39,z*.14),.008)
  ball(g,'#d79a6c',.06,0,.22,0);cone(g,'#c8283a',.06,.09,0,.29,0);present(g,.13,.1,.16,'#1b6b52').scale.setScalar(.34)
  const arm=group(g,.05,.19,0);arm.userData.live=true;rod(arm,'#2f6b8f',vec(),vec(.07,.09,0),.016);ball(arm,'#d79a6c',.02,.075,.1,0)
  fuse(g);const flame=mesh(o,new T.ConeGeometry(.045,.14,8),lit('#ffb347'),0,.42,0);o.scale.setScalar(1.15);return {o,p,arm,flame,n,met:-99}
 })
 // Two ribbons of light stream from the runners.
 const N=54,trail=[-1,1].map(d=>{
  const g=new T.BufferGeometry(),ix=[];for(let k=0;k<N-1;k++){const o=k*2;ix.push(o,o+1,o+2,o+1,o+3,o+2)}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*6),3).setUsage(T.DynamicDrawUsage));g.setAttribute('age',new T.BufferAttribute(new Float32Array(N*2),1).setUsage(T.DynamicDrawUsage));g.setAttribute('edge',new T.BufferAttribute(new Float32Array(N*2).map((_,k)=>k%2?1:-1),1));g.setIndex(ix)
  const o=new T.Mesh(g,ribbon);o.frustumCulled=false;o.renderOrder=2;o.visible=false;root.add(o);return {o,d,list:[]}
 })
 // Presents under silk, shared by hand drops and the automatic deliveries.
 const silk=['#fff4da','#e2434f'].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.8})),parcels=[],delivered=new Set(),paper=['#c31c31','#155241','#7e4996','#286c97','#d98a1f']
 let count=0,strayed=false,ahead=null,eye=null
 // Hearts and stars drawn toward the viewer, so they read from anywhere above the Earth.
 function bloom(p,shape,scale,palette,delay=0,n=150){
  if(!eye)return
  const x=vec(1,0,0).applyQuaternion(eye.quaternion),y=vec(0,1,0).applyQuaternion(eye.quaternion),z=x.clone().cross(y),colors=sparks.palettes[palette%5]
  for(let k=0;k<n;k++){
   const a=k*tau/n;let u=Math.sin(a),v=Math.cos(a),w=0
   if(shape==='heart'){v=(13*v-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;u=.95*u**3}
   else if(shape==='star'){const q=k/n*10,i=Math.floor(q),f=q-i,at=j=>[(j%2?.42:1)*Math.sin(j*tau/10),(j%2?.42:1)*Math.cos(j*tau/10)],[c,d]=at(i),[e,g]=at(i+1);u=c+(e-c)*f;v=d+(g-d)*f}
   else{w=Math.random()*2-1;const q=Math.sqrt(1-w*w);u=q*Math.cos(k*2.4);v=q*Math.sin(k*2.4)}
   sparks.spark(p,x.clone().multiplyScalar(u).addScaledVector(y,v).addScaledVector(z,w).multiplyScalar(scale*1.6*(k%4?1:.62)),colors[k%3],eye.t+delay,1.6+Math.random()*.6,0)
  }
 }
 function parcel(from,to,{stop=-1,time=1.5,quiet=false}={}){
  const g=group(root);g.position.copy(from);present(g,0,-.1,0,paper[count++%5])
  const chute=group(g,0,.5,0);for(let k=0;k<8;k++)chute.add(new T.Mesh(new T.SphereGeometry(.4,3,5,k*Math.PI/4,Math.PI/4,0,1.35),silk[k%2]))
  for(let k=0;k<4;k++)rod(chute,'#4a3328',vec(.38*Math.cos(k*tau/4),.08,.38*Math.sin(k*tau/4)),vec(0,-.42,0),.007)
  parcels.push({g,chute,from:from.clone(),to:to.clone(),stop,time,age:0,quiet});sound('throw')
 }
 function land_(o){
  sound('land');o.landed=true
  if(o.quiet){bloom(o.to.clone().multiplyScalar(1.06),'star',.8,0,0,100);return}
  if(o.stop<0){sparks.puff(o.to,{n:20,speed:.7,color:'#ffe2a0',life:.8,gravity:0});if(!strayed){strayed=true;say('Somebody will have a nice surprise there.')}return}
  const fresh=!delivered.has(o.stop);delivered.add(o.stop);bloom(o.to.clone().multiplyScalar(1.05),'ball',.9,o.stop);sound('deliver')
  // Thanks rise from the square and open where the pilot can see them.
  if(ahead){bloom(ahead(),['heart','star','ball'][o.stop%3],.95,o.stop+1,.2,190);sound('boom',.25)}
  api.changed?.()
  if(!fresh)return say('A second present. Lucky them!')
  say(delivered.size<6?'Right on target! '+delivered.size+' of 6 presents delivered.':'All six presents delivered. Well flown, Dad!')
  if(delivered.size===6&&ahead)for(let k=0;k<8;k++){bloom(ahead(((k*2)%5-2)*.95,(k%3)*.5),['star','ball','heart'][k%3],1.15,k,1.3+k*.42);sound('boom',1.3+k*.42)}
 }
 const api={
  delivered,
  // Over a stop the present finds its own way to the square; anywhere else it drifts to the ground.
  drop(from,position,heading,near){
   if(parcels.filter(o=>!o.landed).length>3)return
   const to=near>=0?islands[near].position.clone().addScaledVector(nodes[near],.15):position.clone().addScaledVector(heading,.2).normalize().multiplyScalar(R+.12)
   parcel(from,to,{stop:near,time:near>=0?1.25:1.7})
  },
  deliver(from,i,time){parcel(from,islands[i].position.clone().addScaledVector(nodes[i],.2),{stop:i,time,quiet:true})},
  start(position,heading,t){skein.p.copy(position).applyAxisAngle(position.clone().cross(heading).normalize(),.95);skein.p.addScaledVector(heading.clone().cross(position),.12).normalize();skein.h.copy(heading).addScaledVector(skein.p,-heading.dot(skein.p)).normalize();skein.until=skein.rest=0;hoops.forEach(h=>h.used=-9)},
  update(t,dt,{reins,position,heading,team,flying,camera}){
   sun.value.copy(geo(-23,-75-t*.9));polar.uniforms.t.value=shimmer.uniforms.t.value=ribbon.uniforms.t.value=t
   cover.rotation.y=t*.0035;gates.visible=!!reins;flock.visible=flying>.5||!!reins
   const side=heading.clone().cross(position)
   if(camera){eye=camera;eye.t=t}
   ahead=reins?(x=-.95,y=0)=>position.clone().multiplyScalar(R+2.05+y).addScaledVector(heading,2.8).addScaledVector(side,x):null
   if(reins){
    // Skim a cloud and it curls up behind the runners.
    const mine=position.clone().applyAxisAngle(vec(0,1,0),-cover.rotation.y)
    for(const c of clouds)if(c.p.angleTo(mine)<.085*c.size+.03){
     if(t-c.met>6){sound('whoosh');c.met=t}
     if(Math.random()<dt*22)for(const d of [-1,1]){temp.copy(heading).multiplyScalar(-.25).addScaledVector(side,d*(.35+Math.random()*.4)).addScaledVector(position,.3+Math.random()*.5);sparks.spark(team.position.clone().addScaledVector(position,-.3).addScaledVector(side,d*.14),temp,'#8fa6d8',t,.9,0,1.8)}
    }
    for(const h of hoops){
     const gap=h.p.angleTo(position);h.o.visible=gap<1.7
     if(!h.o.visible)continue
     h.o.scale.setScalar(smooth(1.7-gap,0,.35)*(1+.05*Math.sin(t*2+h.p.x*9)+.5*clamp(1-(t-h.used)*1.6,0,1)))
     // Turn to meet the sleigh, whichever way it comes.
     h.o.quaternion.identity();const w=gap<.9?heading:h.way,z=w.clone().addScaledVector(h.p,-w.dot(h.p)).normalize();h.want??=new T.Quaternion();h.want.setFromRotationMatrix(basis.makeBasis(h.p.clone().cross(z),h.p,z));h.now??=h.want.clone();h.now.slerp(h.want,1-Math.exp(-dt*3));h.o.quaternion.copy(h.now)
     if(gap<.115&&t-h.used>3){h.used=t;reins.boost=1;sound('ring');for(let k=0;k<54;k++){const a=k*tau/54;temp.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(h.p,Math.sin(a));sparks.spark(h.o.position.clone().addScaledVector(temp,.62),temp.multiplyScalar(.7).addScaledVector(heading,.8),k%3?'#5dffc0':'#b98cff',t,1.1,0,1.4)}}
    }
   }
   if(flock.visible){
    const s=skein,gap=s.p.angleTo(position)
    if(reins&&t>s.rest&&t>s.until&&gap<.42){s.until=t+15;s.rest=t+34;sound('geese');say('The geese are coming along for a while.')}
    if(t<s.until&&reins){
     const want=position.clone().addScaledVector(side,-.17).addScaledVector(heading,.27).normalize();s.p.lerp(want,1-Math.exp(-dt*1.9)).normalize();s.h.lerp(heading,1-Math.exp(-dt*2.5))
     if(Math.random()<dt*.16)sound('geese')
    }else{
     if(reins&&gap>1.7){s.p.copy(position).applyAxisAngle(position.clone().cross(heading).normalize(),1.3).addScaledVector(side,.3*Math.sin(t)).normalize();s.h.copy(heading)}
     s.p.addScaledVector(s.h,.15*dt).normalize();s.h.applyAxisAngle(s.p,.1*dt*Math.sin(t*.13))
    }
    s.h.addScaledVector(s.p,-s.h.dot(s.p)).normalize()
    s.high+=((t<s.until?1.5:1.8)-s.high)*(1-Math.exp(-dt));flock.position.copy(s.p).multiplyScalar(R+s.high+.05*Math.sin(t*1.3));face(flock,s.p,s.h);flock.scale.setScalar(.8)
    for(const {o,wings,k} of geese){o.position.y=.05*Math.sin(t*1.7+k);wings.forEach((w,q)=>w.rotation.x=(q?1:-1)*(-.3+.85*Math.sin(t*8.5+k*.8)))}
   }
   for(const b of balloons){
    b.o.position.copy(b.p).multiplyScalar(R+.72+.06*Math.sin(t*.7+b.n*2));b.o.quaternion.setFromUnitVectors(vec(0,1,0),b.p).multiply(spin.setFromAxisAngle(vec(0,1,0),t*.12))
    // From the globe view they stand up like everything else on the map.
    b.flame.scale.set(1,.6+.7*Math.max(0,Math.sin(t*1.1+b.n))*(.8+.2*Math.sin(t*23)),1);b.arm.rotation.z=.5*Math.sin(t*6)
    if(reins&&b.p.angleTo(position)<.4&&t-b.met>25){b.met=t;say('“Merry Christmas!” call the balloonists.');sound('twinkle');bloom(b.o.position.clone().multiplyScalar(1.17),'heart',.6,1,0,110)}
   }
   // Stardust and ribbons follow whenever the sleigh is properly under way.
   ribbon.uniforms.boost.value+=((reins?.boost||0)-ribbon.uniforms.boost.value)*(1-Math.exp(-dt*5))
   for(const r of trail){
    r.o.visible=flying>.6&&t>0;if(!r.o.visible){r.list.length=0;continue}
    const p=vec(-1.45,-.33,r.d*.255).applyMatrix4(team.matrixWorld);if(r.list[0]&&r.list[0].p.distanceTo(p)>1.4)r.list.length=0
    r.list.unshift({p,s:side.clone(),t});if(r.list.length>N)r.list.length=N
    const P=r.o.geometry.attributes.position,A=r.o.geometry.attributes.age
    for(let k=0;k<N;k++){const q=r.list[Math.min(k,r.list.length-1)],age=clamp((t-q.t)/.95,0,1),w=.06*(1-age*.6);P.setXYZ(k*2,q.p.x-q.s.x*w,q.p.y-q.s.y*w,q.p.z-q.s.z*w);P.setXYZ(k*2+1,q.p.x+q.s.x*w,q.p.y+q.s.y*w,q.p.z+q.s.z*w);A.setX(k*2,age);A.setX(k*2+1,age)}
    P.needsUpdate=A.needsUpdate=true
    if(Math.random()<dt*34){temp.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(.28);sparks.spark(p,temp,reins?.boost>.1?'#6dffc4':Math.random()>.4?'#ffd98a':'#fff6dc',t,.9+Math.random()*.7,0,1.2)}
   }
   for(let k=parcels.length;k--;){
    const o=parcels[k];o.age+=dt;const f=Math.min(1,o.age/o.time),n=o.to.clone().normalize()
    o.g.position.lerpVectors(o.from,o.to,f).addScaledVector(n,Math.sin(f*Math.PI)*.22);if(f<1)o.g.position.addScaledVector(side,.07*Math.sin(f*8)*(1-f))
    o.g.quaternion.setFromUnitVectors(vec(0,1,0),n).multiply(spin.setFromAxisAngle(vec(0,1,0),o.age));o.g.scale.setScalar(.95*(o.landed?clamp(1-(o.age-o.time-1.6)*2,0,1):smooth(o.age,0,.2)))
    o.chute.scale.setScalar(smooth(o.age,.05,.4)*(o.landed?clamp(1-(o.age-o.time)*3,.001,1):1)||.001)
    if(f===1&&!o.landed)land_(o)
    if(o.age>o.time+2.2){root.remove(o.g);parcels.splice(k,1)}
   }
  }
 }
 return api
}
const ribbon=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},boost:{value:0}},
 vertexShader:'attribute float age,edge;varying float a,b;void main(){a=age;b=edge;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float a,b;uniform float t,boost;void main(){vec3 c=mix(mix(vec3(1.,.66,.2),vec3(1.,.25,.35),a),mix(vec3(.4,1.,.75),vec3(.6,.4,1.),a),boost);gl_FragColor=vec4(c,pow(1.-a,1.5)*pow(1.-b*b,1.4)*(.5+.4*boost)*smoothstep(0.,.08,a));}'})
