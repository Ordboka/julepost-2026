import * as T from './vendor/three.module.min.js'
import {bake} from './bake.js'
import {fireworks} from './fireworks.js'

// Six winter evenings beside the line. Each one has its own light, its own small lives
// going on, and one thing worth tapping. The places are never named.
const tau=Math.PI*2
const moods=[
 {sky:['#0a1440','#e39a86'],hemi:['#dfe8ff','#7a83bd',1.2],sun:['#ffd2b0',1.35],fog:'#a58fb6',water:'#12365c'},
 {sky:['#050d2c','#2f7f8c'],hemi:['#cfe2ff','#5a6fa8',1.12],sun:['#c8dcff',1.2],fog:'#3f7288',water:'#0d3a4e'},
 {sky:['#1d1748','#f0906c'],hemi:['#ffe4dc','#7d6fb0',1.2],sun:['#ffc191',1.45],fog:'#b57c8e',water:'#213a63'},
 {sky:['#1a1446','#c983ae'],hemi:['#ebe4ff','#6c6eac',1.2],sun:['#ffcfc4',1.3],fog:'#9a78a8',water:'#1c3d58'},
 {sky:['#070e36','#6d74bd'],hemi:['#dbe4ff','#5c66a8',1.12],sun:['#d5dcff',1.2],fog:'#6a72b0',water:'#12305c'},
 {sky:['#1a1a4a','#f2a07c'],hemi:['#ffe9d8','#7a6db0',1.18],sun:['#ffc48f',1.4],fog:'#b88796',water:'#17345a'}
]
const invites=['And tap the glass hall.','And ring the great bells.','And try a bite of the gingerbread house.','And wave to the streetcar.','And tap the saucer in the sky.','And drop a marshmallow in a mug.']

export function buildStation(i,kit,props){
 const {group,box,disk,ball,cone,rod,thread,vec,mesh,snow,gold,ink,fir,red,lit,light}=kit
 const {world,moving,bulbs,lamp,glow,star,stall,evergreen}=props
 let seed=977*(i+3);const random=()=>(seed=seed*16807%2147483647)/2147483647
 const mood=moods[i],white='#eef5ff',frost='#cfe0f5',wood='#7d4433',deep=mood.water
 const warm=['#ffe2a0','#ffd07c','#ffc163','#ffeec6'].map(lit),tints=new Map()
 const tint=c=>{if(!tints.has(c))tints.set(c,lit(c));return tints.get(c)}
 const scene=world.parent
 scene.traverse(o=>{
  if(o.isHemisphereLight){o.color.set(mood.hemi[0]);o.groundColor.set(mood.hemi[1]);o.intensity=mood.hemi[2]}
  if(o.isDirectionalLight){o.color.set(mood.sun[0]);o.intensity=mood.sun[1]}
  const u=o.material?.uniforms;if(u?.a?.value?.isColor){u.a.value.set(mood.sky[0]);u.b.value.set(mood.sky[1])}
 })
 scene.fog?.color.set(mood.fog);if(scene.fog?.density)scene.fog.density=.0105

 // ---- a small workshop of shapes
 const live=(x=0,y=0,z=0,p=world)=>{const g=group(p,x,y,z);g.userData.live=true;return g}
 const bead=new T.SphereGeometry(1,7,5),drop=(p,c,r,...at)=>{const m=mesh(p,bead,c,...at);m.scale.setScalar(r);return m}
 const spire=(p,c,r,h,x,y,z,n=4)=>{const m=mesh(p,new T.ConeGeometry(r,h,n),c,x,y+h/2,z);if(n===4)m.rotation.y=Math.PI/4;return m}
 const plate=(p,c,pts,d,x=0,y=0,z=0)=>{
  const s=new T.Shape();pts.forEach(([a,b],k)=>s[k?'lineTo':'moveTo'](a,b));return mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),c,x,y,z)
 }
 // A slab with any four corners, for roofs that lie down in the water.
 function slab(p,c,pts,th){
  const [a,b,d]=pts;if(b.clone().sub(a).cross(d.clone().sub(a)).y<0)pts=[...pts].reverse()
  const v=[...pts,...pts.map(q=>q.clone().setY(q.y-th))],f=[0,1,2,0,2,3,4,6,5,4,7,6]
  for(let k=0;k<4;k++){const n=(k+1)%4;f.push(k,k+4,n+4,k,n+4,n)}
  const g=new T.BufferGeometry().setFromPoints(f.map(k=>v[k]));g.computeVertexNormals();return mesh(p,g,c)
 }
 function pine(x,z,h,p=world,y=0){
  disk(p,wood,h*.035,h*.2,x,y+h*.08,z)
  for(let j=0;j<4;j++){
   const r=h*(.27-j*.052),u=y+h*(.25+j*.175),turn=random()*3
   const a=mesh(p,new T.ConeGeometry(r,h*.36,9),j%2?'#1a5a4e':'#164a4a',x,u,z);a.rotation.y=turn
   const b=mesh(p,new T.ConeGeometry(r*.8,h*.27,9),white,x,u+h*.058,z);b.rotation.y=turn+.3
  }
 }
 function wreath(p,x,y,z,r){
  mesh(p,new T.TorusGeometry(r,.24*r,7,20),fir,x,y,z)
  for(let j=0;j<8;j++)drop(p,j%2?red:light,.13*r,x+r*Math.cos(j*Math.PI/4),y+r*Math.sin(j*Math.PI/4),z+.22*r)
  for(const d of [-1,1])box(p,red,.3*r,.7*r,.08,x+d*r*.2,y-r*1.15,z+.2*r).rotation.z=d*.35
 }
 function pane(p,x,y,z,w,h,c,frame='#fff4df'){
  box(p,frame,w+.12,h+.12,.08,x,y,z);box(p,c||warm[random()*4|0],w,h,.1,x,y,z+.012)
  box(p,frame,.045,h,.13,x,y,z);box(p,frame,w,.045,.13,x,y+h*.12,z)
 }
 // Hills cut from paper, one sheet behind another.
 function ridge(z,base,amp,c,rough=1,capped=0){
  const pts=[],a=random()*9,b=random()*9
  for(let k=0;k<=80;k++){const x=k*2-80;pts.push([x,base+amp*(.55*Math.sin(x*.11+a)+.3*Math.sin(x*.27*rough+b)+.24*(random()-.5)*rough)])}
  plate(world,c,[[-80,-1],...pts,[80,-1]],.3,0,0,z)
  if(capped)plate(world,frost,[...pts,...[...pts].reverse().map(([x,y],k)=>[x,y-capped*(.6+.4*(k%3))])],.34,0,0,z)
 }
 // One great mountain with snow running down its gullies.
 function peak(x,z,r,h,rock,cap=white,down=.62){
  const g=new T.CylinderGeometry(.01,r,h,96,30,true),p=g.attributes.position,col=new Float32Array(p.count*3),A=new T.Color(rock),B=new T.Color(cap)
  for(let k=0;k<p.count;k++){
   const y=p.getY(k)/h+.5,a=Math.atan2(p.getZ(k),p.getX(k)),j=1+(.12*Math.sin(a*5+y*5)+.08*Math.sin(a*11+2-y*7)+.045*Math.sin(a*19+y*15))*(1.05-y)
   p.setX(k,p.getX(k)*j);p.setZ(k,p.getZ(k)*j)
   A.clone().lerp(B,T.MathUtils.smoothstep(y,1-down-.05+.12*Math.sin(a*11+2)+.12*Math.sin(a*19+y*15),1-down+.05+.12*Math.sin(a*11+2)+.12*Math.sin(a*19+y*15))).toArray(col,k*3)
  }
  g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,fog:false,emissive:mood.fog,emissiveIntensity:.28}));m.position.set(x,h/2-.5,z);m.userData.live=true;world.add(m)
 }
 // Dark water that carries every light on the shore down towards us.
 const lamps=[],water={value:0},mirror=(x,z,c='#ffb45a',w=.35)=>lamps.push([x,z,c,w])
 function harbour(near=.9,far=-15,shine=1){
  box(world,deep,120,.18,near-far,0,.09,(near+far)/2)
  const pts=lamps.slice(0,14);while(pts.length<14)pts.push([99,0,'#000',1])
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
   uniforms:{time:water,at:{value:pts.map(([x,z,,w])=>new T.Vector3(x,z,w))},hue:{value:pts.map(p=>new T.Color(p[2]))},sky:{value:new T.Color(mood.sky[1])},deep:{value:new T.Color(deep)},shine:{value:shine}},
   vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:`varying vec3 w;uniform float time,shine;uniform vec3 at[14],hue[14],sky,deep;
   void main(){
    float r=sin(w.z*5.1+w.x*.7+time*1.3)+sin(w.z*8.3-w.x*1.1-time*1.7)+.7*sin(w.z*13.+w.x*2.3+time*2.1);
    vec3 c=mix(deep*.75,sky*.42,smoothstep(1.,-18.,w.z)*.7);
    c+=sky*.16*smoothstep(1.1,2.4,r);
    for(int i=0;i<14;i++){float d=w.z-at[i].y;if(d<0.)continue;float x=(w.x-at[i].x+r*.07*(1.+d*.12))/(at[i].z*(.7+d*.035));c+=hue[i]*exp(-x*x)*(.5+.5*smoothstep(-.8,1.5,r))*exp(-d*.16)*shine*.52;}
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`})
  const s=new T.Mesh(new T.PlaneGeometry(120,near-far),m);s.rotation.x=-Math.PI/2;s.position.set(0,.2,(near+far)/2);world.add(s)
  // The snowy edge of the quay.
  for(let k=-13;k<=13;k++){const b=ball(world,white,.5,k*.95+random()*.3,0,near+.05+random()*.14);b.scale.set(.62,.17+random()*.1,.3)}
 }
 function railing(gap=0){
  for(let k=-6;k<=6;k++){
   const x=k*2;if(Math.abs(x)<gap)continue
   disk(world,wood,.12,1.1,x,.55,1.15);ball(world,white,.17,x,1.13,1.15).scale.y=.1
   if(k<6&&Math.abs(x+2)>=gap&&!(gap&&x<0&&x+2>0))thread(world,'#c49a68',[vec(x,.86,1.15),vec(x+1,.58,1.15),vec(x+2,.86,1.15)],.045)
  }
 }
 // Townsfolk no taller than the lamp posts, always on their way somewhere.
 const faces=['#f0bd8f','#a8643f','#d79a68','#ffd9b0','#8a5236'],woolens=['#c8374a','#2f7fa8','#e0a02e','#7d55b8','#2f8f6c','#e2734a','#f3ead8']
 function folk(x,y,z,s=1,p=world,c=woolens[random()*7|0],extra){
  const g=live(x,y,z,p);g.scale.setScalar(s)
  mesh(g,new T.CylinderGeometry(.14,.27,.62,10),c,0,.42,0);for(const d of [-1,1])box(g,'#352a3c',.11,.2,.16,d*.1,.1,.02)
  ball(g,faces[random()*5|0],.19,0,.88,0);const hat=woolens[random()*7|0];mesh(g,new T.ConeGeometry(.19,.27,10),hat,0,1.09,0);drop(g,white,.065,0,1.24,0)
  mesh(g,new T.TorusGeometry(.15,.055,6,12),hat,0,.73,0).rotation.x=Math.PI/2
  extra?.(g);bake(g);return g
 }
 function stroll(g,a,b,pace,phase=0){
  const d=b.clone().sub(a),len=d.length()
  moving.push(t=>{const f=(t*pace/len+phase)%2,k=f<1?f:2-f,s=f<1?1:-1;g.position.lerpVectors(a,b,k);g.position.y+=Math.abs(Math.sin(t*6+phase*9))*.06;g.rotation.set(0,Math.atan2(d.x*s,d.z*s),.07*Math.sin(t*6+phase*9))})
  return g
 }
 const smokeMat=new T.MeshBasicMaterial({color:mood.hemi[0],transparent:true,opacity:.3,depthWrite:false})
 const wisp=()=>{const m=new T.Mesh(bead,smokeMat);m.userData.live=true;world.add(m);return m}
 function smoke(x,y,z,s=1){
  for(let j=0;j<4;j++){const m=wisp();moving.push(t=>{const f=(t*.16+j/4+x+50)%1;m.position.set(x+f*f*1.6+.12*Math.sin(f*9+j),y+f*2.6*s,z);m.scale.setScalar(s*(.1+f*.42)*Math.min(1,(1-f)*3))})}
 }
 // Light bulbs that can chase each other.
 function chain(points,colors,r=.075){
  const m=new T.InstancedMesh(bead,new T.MeshBasicMaterial({color:0xffffff}),points.length),at=new T.Matrix4(),c=new T.Color(),base=colors.map(v=>new T.Color(v))
  points.forEach((p,k)=>{m.setMatrixAt(k,at.makeScale(r,r,r).setPosition(p));m.setColorAt(k,base[k%base.length])});world.add(m)
  return fn=>{points.forEach((p,k)=>m.setColorAt(k,c.copy(base[k%base.length]).multiplyScalar(fn(k/points.length,k))));m.instanceColor.needsUpdate=true}
 }
 function gulls(n,x,y,z){
  const wing=new T.BufferGeometry().setFromPoints([vec(0,0,-.12),vec(0,0,.14),vec(.62,0,-.02)]);wing.computeVertexNormals()
  const mat=new T.MeshBasicMaterial({color:'#fff6ee',side:T.DoubleSide})
  for(let j=0;j<n;j++){
   const g=live(),w=[1,-1].map(d=>{const m=new T.Mesh(wing,mat);m.scale.x=d;g.add(m);return m})
   moving.push(t=>{const a=t*(.32+j*.05)+j*2.4;g.position.set(x+Math.cos(a)*(3.5+j),y+j*.5+.4*Math.sin(t*.7+j),z+Math.sin(a)*2);g.rotation.y=-a;w[0].rotation.z=.45*Math.sin(t*5+j*2);w[1].rotation.z=-w[0].rotation.z})
  }
 }
 const sparks=(size,max)=>{const f=fireworks(scene,{size,max});moving.push(t=>f.update(t,innerHeight*Math.min(devicePixelRatio,1.8)));return f}

 // ---- the moment: tap the place that sparkles
 const spots=[],stage=kit.stage={invite:invites[i],near:ray=>ray.intersectObjects(spots,false).length>0,marks:()=>spots.map(m=>m.position.toArray()),touch(ray){const hit=ray.intersectObjects(spots,false)[0];if(!hit)return false;stage.last=hit.object;began=clock;played=true;stage.start();return true}}
 let clock=0,began=-99,played=false
 const twinkle=new T.Sprite(new T.SpriteMaterial({map:sparkle(),transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,fog:false}));twinkle.renderOrder=7;world.add(twinkle)
 function spot(x,y,z,w,h,d,tx=x,ty=y,tz=z+d/2){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial());m.visible=false;m.position.set(x,y,z);m.userData.live=true;world.add(m);spots.push(m)
  if(spots.length===1)twinkle.position.set(tx,ty,tz)
 }
 const sfx=(n,d)=>window.Carols?.sfx(n,d)
 const since=()=>clock-began,swell=(a,b,c)=>{const s=since();return T.MathUtils.smoothstep(s,0,a)*(1-T.MathUtils.smoothstep(s,b,c))}
 moving.push(t=>{clock=t;water.value=t;const k=.5+.5*Math.sin(t*2.6);twinkle.visible=!played;twinkle.scale.setScalar((.9+.9*k)*(i===5?.55:1));twinkle.material.rotation=t*.5;twinkle.material.opacity=.35+.6*k})

 // Shared foreground: lamps, drifts and falling snow.
 for(const d of [-1,1]){
  lamp(d*4.36,2.53);glow(d*4.36,2.48,2.53,0xffb451,13)
  for(let j=0;j<8;j++){const b=ball(world,white,.4+random()*.4,d*(4.7+j*.72),.02,3+random()*.7);b.scale.y*=.62}
 }
 const flakes=new Float32Array(3*700)
 for(let j=0;j<flakes.length;j+=3){flakes[j]=(random()-.5)*34;flakes[j+1]=random()*21;flakes[j+2]=random()*25-14}
 const geometry=new T.BufferGeometry(),attr=new T.BufferAttribute(flakes,3);geometry.setAttribute('position',attr)
 const falling=new T.Points(geometry,new T.PointsMaterial({color:0xffffff,size:.085,map:dot(),transparent:true,opacity:.9,depthWrite:false}));world.add(falling)
 let last=0
 moving.push(t=>{const dt=Math.min(.12,t-last);last=t;for(let k=1;k<flakes.length;k+=3)flakes[k]=(flakes[k]+21-dt*(.6+k%5*.2))%21;attr.needsUpdate=true;falling.position.x=.6*Math.sin(t*.4)})
 function paving(a,b){for(let j=0;j<12;j++)for(let x=-2;x<=2;x++)box(world,[a,b][(x+j+2)%2],1.22,.06,.66,x*1.26+(j%2)*.34,.01,1.75+j*.69)}
 function planks(a,b,w=6){for(let j=0;j<15;j++)box(world,j%2?a:b,w,.05,.54,0,.013,1.75+j*.57)}

 ;[opera,cathedral,wharf,bridge,saucerTower,castleMarket][i]()
 bake(world)

 // White marble rising out of the fjord, and two brick towers keeping the time.
 function opera(){
  ridge(-34,5.2,1.6,'#5b649f',.6);ridge(-29,3.1,1.3,'#3f4b86',1,.5)
  for(let k=0;k<46;k++)drop(world,warm[k%4],.07+random()*.05,(random()-.5)*50,1+random()*2.2,-28.5)
  paving('#b9cbe4','#cfe0f2')
  const brick='#93402f',hall=(x,w,h,d=2.4)=>{box(world,brick,w,h,d,x,h/2,-12.4);box(world,'#7a3226',w+.12,.24,d+.12,x,h-.7,-12.4);box(world,white,w+.24,.2,d+.24,x,h+.08,-12.4)}
  hall(-5.05,2.2,4.3);hall(-7,2.15,7.9);hall(-3.1,2.15,7.3)
  for(const [x,h] of [[-7,7.9],[-3.1,7.3]])for(let r=0;r<4;r++)for(let k=-1;k<=1;k++)if(!(x<-5&&r<2))box(world,random()<.75?warm[random()*4|0]:'#5c2a26',.26,.62,.06,x+k*.56,h-1.5-r*1.25,-11.18)
  for(let r=0;r<3;r++)for(let k=-1;k<=1;k++)box(world,warm[(r+k+4)%4],.34,.66,.06,-5.05+k*.62,3.4-r*1.1,-11.18)
  disk(world,'#e7b64c',.82,.12,-7,6.1,-11.14).rotation.x=Math.PI/2;disk(world,tint('#fff3cf'),.7,.14,-7,6.1,-11.12).rotation.x=Math.PI/2
  const hands=[.52,.36].map((l,k)=>{const h=live(-7,6.1,-11);box(h,ink,.07,l,.05,0,l/2-.05,k*.03);return h})
  moving.push(t=>{hands[0].rotation.z=-t*.5;hands[1].rotation.z=-2.2-t*.042})
  // The opera: ramps, a glowing glass hall and a white box for the stage.
  const ice='#f7fbff',ice2='#d3e0f2'
  slab(world,'#9fb6d2',[vec(-6.8,.24,-1.7),vec(6.9,.24,-1.7),vec(7.6,.55,-9),vec(-5.4,.55,-9)],.5)
  slab(world,ice,[vec(-6.6,.3,-2),vec(-.4,.3,-1.6),vec(4.9,3.4,-4.5),vec(1.5,3.4,-6.6)],.34)
  slab(world,ice2,[vec(-6.6,.3,-2),vec(1.5,3.4,-6.6),vec(-.6,3.4,-8.6),vec(-6,.4,-7)],.3)
  slab(world,ice,[vec(.6,3.42,-4.3),vec(7.6,3.42,-3.6),vec(8,3.7,-9.4),vec(-1.2,3.5,-9.2)],.34)
  slab(world,ice2,[vec(6.8,.3,-1.8),vec(8.6,.3,-2.4),vec(8.6,3.5,-7),vec(7.4,3.5,-4.1)],.3)
  box(world,'#dfe9f5',4.9,2.05,2.9,3.4,4.5,-7.3);box(world,white,5.1,.16,3.1,3.4,5.56,-7.3)
  for(let k=0;k<15;k++)box(world,'#b3c4da',.05,1.86,.05,1.15+k*.32,4.48,-5.83)
  box(world,'#fff4e2',7,2.86,.3,3.6,1.9,-6.4)
  for(const [x,r] of [[2.6,1],[4.1,1.25],[5.6,.95]])disk(world,'#b56a34',r*.72,2.8,x,1.9,-5.5)
  for(let k=0;k<5;k++)box(world,'#8f4c25',5.4,.08,1.8,4.1,.8+k*.55,-5.4)
  const bars=[];for(let k=0;k<17;k++){const g=live(1.55+k*.37,.52,-3.98),m=new T.Mesh(new T.BoxGeometry(.29,1,.05),new T.MeshBasicMaterial({color:'#ffcf7d',transparent:true,opacity:.42,depthWrite:false}));m.position.y=.5;g.add(m);bars.push([g,m.material])}
  for(let k=0;k<18;k++)rod(world,'#e9f6ff',vec(1.36+k*.37,.4,-3.9),vec(1.36+k*.37,3.2,-3.9),.022)
  box(world,'#e9f6ff',6.4,.05,.06,4.5,1.75,-3.9)
  const inside=new T.PointLight('#ffb765',13,8);inside.position.set(4.2,2.3,-2.4);world.add(inside)
  mirror(2.3,-2,'#ffb765',.9);mirror(4,-2,'#ffc982',1.1);mirror(5.9,-2,'#ffb765',.8);mirror(-7,-10,'#ffe7ae',.5);mirror(-3.1,-10,'#ffb25c',.6);mirror(-9.5,-12);mirror(9.6,-12);mirror(-12,-12,'#ff8f6b')
  harbour(.9,-26)
  // Footprints, and the people who are making them.
  const climb=[vec(-4.9,.31,-2.35),vec(2.2,3.43,-5.4)]
  for(let k=0;k<26;k++){const p=climb[0].clone().lerp(climb[1],k/26).addScaledVector(vec(.4,0,.9),k%2?.09:-.09);box(world,'#8ea5c6',.15,.03,.08,p.x,p.y+.02,p.z).rotation.set(0,.4,.4)}
  for(let k=0;k<4;k++)stroll(folk(0,0,0,.62),climb[0].clone().add(vec(0,0,-.14*k)),climb[1].clone().add(vec(0,0,-.14*k)),.42+k*.05,k*.47)
  const floors=[3.5,3.5,3.5,.32,.32,.32],crowd=[[2.3,-4.3],[3,-4.4],[6.6,-4.2],[-.6,-2.3],[5.4,-2.5],[6,-2.6]].map(([x,z],k)=>folk(x,floors[k],z,.62))
  moving.push(t=>{const k=swell(.5,7.5,8.5);crowd.forEach((g,n)=>{g.position.y=floors[n]+Math.abs(Math.sin(t*(k>.5?7:2.2)+n*2))*(.03+.22*k);g.rotation.y=.4*Math.sin(t*.6+n)})})
  // A floating sauna and some gulls.
  const sauna=live(-3.1,.3,-.5);box(sauna,'#8b5a3c',1.5,.16,1,0,0,0);box(sauna,'#a96b41',1.02,.72,.72,.1,.44,0);box(sauna,white,1.16,.1,.86,.1,.84,0);box(sauna,warm[1],.3,.3,.02,.02,.5,.38);disk(sauna,ink,.05,.4,.42,1.05,-.1);bake(sauna)
  moving.push(t=>{sauna.position.y=.32+.035*Math.sin(t*1.4);sauna.rotation.z=.03*Math.sin(t*1.1)});smoke(-2.68,1.55,-.6,.45);folk(-.62,.09,.2,.42,sauna,'#e2734a')
  gulls(3,-1,6.4,-6);pine(9.6,-9,5);pine(-10.4,-9.4,5.4);pine(-9.2,-8.4,3.6)
  bulbs(vec(-7,5.9,1),vec(7,5.9,1),1.05,28)
  // Notes drift out through the roof when the orchestra finds its pitch.
  const notes=Array.from({length:14},(_,k)=>{
   const g=live(),c=tint(['#ffdf8a','#ff9f8a','#9fe6ff','#ffffff'][k%4]);ball(g,c,.15,0,0,0).scale.y=.11;box(g,c,.035,.5,.035,.13,.25,0)
   if(k%2){ball(g,c,.15,.36,.05,0).scale.y=.11;box(g,c,.035,.5,.035,.49,.3,0);box(g,c,.4,.08,.035,.31,.52,0).rotation.z=.12}else box(g,c,.16,.07,.035,.2,.44,0).rotation.z=-.5
   bake(g);return g
  })
  stage.start=()=>sfx('orchestra')
  moving.push(t=>{
   const k=swell(.6,7.4,8.6),s=since()
   bars.forEach(([g,m],n)=>{const beat=.35+.65*Math.abs(Math.sin(s*(3.2+n%5*.7)+n*1.3));g.scale.y=T.MathUtils.lerp(2.62,.5+2.15*beat,k);m.opacity=.36+.44*k*beat+.05*Math.sin(t*1.3+n)})
   inside.intensity=13+22*k
   notes.forEach((g,n)=>{const f=(s-.9-n*.42)/2.9;g.visible=f>0&&f<1;if(!g.visible)return;g.position.set(1.8+n%7*.72+.5*Math.sin(f*7+n),3.7+f*4.2,-3.4+(n%3)*.3);g.rotation.z=.3*Math.sin(f*8+n);g.scale.setScalar(1.25*Math.min(1,f*6,(1-f)*4))})
  })
  spot(4.3,2.4,-4.6,7.4,4.4,3,4.4,2.1,-3.3)
 }

 // The cathedral on the far bank, seen through the red gates of the old bridge.
 function cathedral(){
  ridge(-40,5.6,1.6,'#2a5a78',.6);ridge(-33,3.6,1.4,'#1c4460',1,.4)
  const curtain=aurora();curtain.position.set(0,15,-52);world.add(curtain)
  const stone='#7f97a3',stone2='#6a828f',green='#2b8f7c',cz=-15
  for(let k=0;k<30;k++){const b=ball(world,white,1,(k-15)*1.5,.1,-11+random()*.6);b.scale.set(1.3,.5+random()*.3,.9)}
  const church=group(world,0,.55,cz);church.scale.setScalar(.84)
  box(church,stone2,5.2,3.4,2.4,0,1.7,0);box(church,white,5.3,.14,2.5,0,3.44,0)
  for(const x of [-2.5,2.5]){
   box(church,stone,1.7,4.7,1.9,x,2.35,.5);spire(church,green,1.32,1.7,x,4.7,.5);for(const [a,b] of [[-.75,-.35],[.75,-.35],[-.75,1.35],[.75,1.35]])spire(church,stone,.16,.75,x+a,4.7,b)
   for(const d of [-1,1])pane(church,x+d*.36,3.6,1.48,.24,.9,warm[1],stone2);for(let k=-1;k<=1;k++)pane(church,x+k*.46,1.9,1.48,.2,.7,warm[(k+4)%4],stone2)
  }
  box(church,stone,1.9,5.1,1.9,0,2.55,-.3);spire(church,green,1.42,4.1,0,5.1,-.3);for(const [a,b] of [[-.8,-1.1],[.8,-1.1],[-.8,.5],[.8,.5]])spire(church,green,.24,1.1,a,5.1,b)
  drop(church,gold,.13,0,9.22,-.3)
  // Rows of little statues under the great rose.
  for(let r=0;r<2;r++)for(let k=-3;k<=3;k++){box(church,stone2,.28,.62,.12,k*.44,.75+r*.82,1.32);drop(church,'#c9d6dc',.09,k*.44,1.02+r*.82,1.4)}
  plate(church,ink,[[-.42,0],[.42,0],[.42,.7],[0,1.12],[-.42,.7]],.1,0,0,1.42)
  const rose=live(0,3.05,1.42,church);disk(rose,stone,1.02,.1).rotation.x=Math.PI/2
  const petals=[];for(let r=0;r<3;r++)for(let k=0;k<[1,8,16][r];k++){const a=k*tau/[1,8,16][r],m=new T.Mesh(bead,new T.MeshBasicMaterial({color:'#fff'}));m.scale.set([.17,.13,.09][r],[.17,.2,.13][r],.05);m.position.set(Math.sin(a)*[0,.44,.79][r],Math.cos(a)*[0,.44,.79][r],.08);m.rotation.z=-a;rose.add(m);petals.push([m.material,r,k])}
  const hue=new T.Color()
  mirror(0,-11,'#ff9d6b',.8);mirror(-2.5,-11,'#ffcf7d',.5);mirror(2.5,-11,'#ffcf7d',.5)
  // River warehouses on their stilts.
  const paint=['#b8402f','#e0a63a','#3d7a78','#d9c9a0','#8c3a4c','#c96a35']
  ;[[-7.7,-8.4],[-9.7,-8.6],[-11.7,-8.8],[7.7,-8.4],[9.7,-8.6],[11.7,-8.8]].forEach(([x,z],k)=>{
   const h=2.6+(k%3)*.35;plate(world,paint[k],[[-.95,.9],[.95,.9],[.95,.9+h],[0,1.75+h],[-.95,.9+h]],2.4,x,0,z-1.2)
   for(const d of [-1,1]){box(world,white,1.4,.14,2.7,x+d*.5,1.42+h,z).rotation.z=-d*.72;for(const e of [-.9,.9])disk(world,wood,.07,1.5,x+d*.75,.3,z+e)}
   for(let r=0;r<2;r++)for(const d of [-1,0,1])pane(world,x+d*.55,1.55+r*1.05,z+1.24,.26,.42)
   if(k%2)smoke(x+.5,2.2+h,z);mirror(x,z+1.3,['#ff8f5c','#ffc765','#8fe0d0','#ffd89a','#ff8f9c','#ffae5c'][k],.6)
  })
  harbour(1,-12)
  slab(world,'#8c4a38',[vec(-1.95,.42,1.2),vec(1.95,.42,1.2),vec(1.95,.5,-11.4),vec(-1.95,.5,-11.4)],.3)
  for(let k=0;k<20;k++)box(world,'#6f3a2e',3.9,.025,.05,0,.445+k*.004,.9-k*.63)
  for(let k=0;k<4;k++)box(world,'#8f4a38',3.79,.11*(k+1),.27,0,.055*(k+1),2.1-k*.26)
  const scarlet='#c42d2f',scarlet2='#a32127'
  for(const z of [-.6,-8.4]){
   for(const d of [-1,1]){
    box(world,scarlet,.46,5.2,.5,d*2.35,2.9,z);box(world,scarlet2,.62,.3,.66,d*2.35,.55,z)
    rod(world,scarlet,vec(d*2.3,4.5,z),vec(d*1.2,5.75,z),.1);spire(world,scarlet,.26,.7,d*2.35,5.95,z);drop(world,gold,.1,d*2.35,6.68,z);if(z>-2)wreath(world,d*2.35,4,z+.32,.33)
   }
   plate(world,scarlet,[[-2.9,0],[-2,.02],[-1.3,.22],[0,.36],[1.3,.22],[2,.02],[2.9,0],[2.9,.34],[1.6,.5],[0,.72],[-1.6,.5],[-2.9,.34]],.4,0,5.5,z-.2)
   plate(world,white,[[-2.9,.34],[-1.6,.5],[0,.72],[1.6,.5],[2.9,.34],[2.9,.45],[1.6,.63],[0,.88],[-1.6,.63],[-2.9,.45]],.5,0,5.5,z-.25)
  }
  for(const d of [-1,1]){
   box(world,scarlet,.14,.14,12,d*1.95,1.42,-4.9);box(world,white,.17,.05,12,d*1.95,1.51,-4.9)
   for(let k=0;k<20;k++)box(world,scarlet,.07,.95,.07,d*1.95,.93,.9-k*.62)
   for(let k=0;k<4;k++){rod(world,scarlet2,vec(d*1.9,.3,-1.4-k*2.4),vec(d*1.9,-.4,-2.4-k*2.4),.12);drop(world,warm[1],.1,d*1.95,1.66,-1.8-k*1.9);kit.hot(world,d*1.95,1.66,-1.8-k*1.9,.7)}
   pine(d*5.6,-10.3,4.6);pine(d*4.5,-10.9,3.3);pine(d*8.5,.2,3.4)
  }
  planks('#a54c3b','#944334',4);railing(3)
  // Carol singers with their lanterns, and someone hurrying home.
  const choir=[[-3.1,1.9],[-3.75,2.2],[-2.55,2.25]].map(([x,z],k)=>{const g=folk(x,.05,z,.95,world,['#c8374a','#3d6fb0','#e0a02e'][k],g=>drop(g,warm[0],.09,.24,.5,.24));g.rotation.y=.35;kit.hot(g,.24,.5,.26,.8);return g})
  moving.push(t=>choir.forEach((g,k)=>{g.rotation.z=.07*Math.sin(t*1.9);g.position.y=.05+.04*Math.abs(Math.sin(t*1.9+k))}))
  stroll(folk(0,0,0,.8),vec(-.9,.52,-1.2),vec(-.7,.56,-10.6),.6,.3);stroll(folk(0,0,0,.8),vec(.8,.52,-2),vec(1,.56,-10.6),.45,1.2)
  // The bells.
  const brass=new T.MeshStandardMaterial({color:'#f0b84a',metalness:.4,roughness:.3,emissive:'#7a4a10',emissiveIntensity:.6})
  const bells=[-2.5,0,2.5].map(x=>{const g=live(x*.84,x?4.5:5.3,cz+(x?1.75:1.2));mesh(g,new T.LatheGeometry([[0,-.6],[.36,-.6],[.24,-.45],[.2,-.2],[.1,-.02],[0,0]].map(([a,b])=>new T.Vector2(a,b)),14),brass);drop(g,ink,.08,0,-.65,0);g.scale.setScalar(x?.95:1.25);return g})
  const rings=Array.from({length:5},()=>{const m=new T.Mesh(new T.TorusGeometry(1,.02,6,56),new T.MeshBasicMaterial({color:'#ffe0a0',transparent:true,depthWrite:false}));m.userData.live=true;m.visible=false;world.add(m);return m})
  stage.start=()=>sfx('toll')
  moving.push(t=>{
   const k=swell(.3,5.2,8),s=since()
   bells.forEach((g,n)=>g.rotation.z=k*.75*Math.sin(s*5.06+n*.9)+.03*Math.sin(t+n))
   rings.forEach((m,n)=>{const f=(s-n*.62-.05)/2.2;m.visible=f>0&&f<1;if(!m.visible)return;m.position.set([0,-2.1,2.1,0,0][n],4.7,cz+2);m.scale.setScalar(.5+f*6);m.material.opacity=.75*(1-f)**2})
   petals.forEach(([m,r,n])=>m.color.copy(hue.setHSL((.03+r*.05+n*.055*k+t*.12*k)%1,.95,.62)).multiplyScalar(.85+.35*Math.sin(t*1.5+n*.8+r)*(.3+k)+.5*k))
   curtain.material.uniforms.time.value=t;curtain.material.uniforms.gain.value=.62+.75*k
  })
  spot(0,4.4,cz+.6,7.2,8,3.4,0,5.4,cz+2.4)
 }

 // Painted gables shoulder to shoulder, and one that smells of ginger.
 function wharf(){
  ridge(-40,8.5,2,'#6b5b92',.5);ridge(-32,6.2,1.5,'#4c4a80',.8,.5);ridge(-24,3.2,1,'#3a3f72',1.2,.35)
  // The little railway up the mountain, with lights all the way.
  const up=k=>vec(-8.6+k*4.4,3+k*6.2,-23.2);for(let k=0;k<=13;k++)drop(world,warm[k%4],.085,...up(k/13).toArray())
  const lift=[0,1].map(()=>{const g=live();box(g,red,.8,.42,.4);box(g,warm[0],.62,.18,.42,0,.06,0);bake(g);g.rotation.z=.95;return g})
  moving.push(t=>lift.forEach((g,k)=>g.position.copy(up(.5+(k?-.5:.5)*Math.sin(t*.16)))))
  for(let k=0;k<54;k++)drop(world,warm[k%4],.06+random()*.05,(random()-.5)*36,1.6+random()*3.6,-23.4)
  const paints=['#335f86','#b93a2e','#e9a93c','#f1dfb4',null,'#c8622d','#a83431','#4f6a52'],wz=-7.6
  paints.forEach((c,k)=>{
   if(!c)return
   const x=(k-3)*2.34-1.2,h=3.35+[.1,.5,0,.42,0,.25,.6,.1][k]
   plate(world,c,[[-1.13,.3],[1.13,.3],[1.13,h],[0,h+1.55],[-1.13,h]],3,x,0,wz-3)
   for(let r=1;r<7;r++)box(world,ink,2.2,.012,.02,x,.4+r*.46,wz+.006)
   for(const d of [-1,1]){box(world,white,2.02,.17,3.4,x+d*.6,h+.86,wz-1.5).rotation.z=-d*.94;box(world,k%2?'#fff4df':'#efe0c0',1.94,.12,.12,x+d*.58,h+.72,wz+.06).rotation.z=-d*.94}
   for(let r=0;r<2;r++)for(const d of [-1,0,1])pane(world,x+d*.68,1.72+r*1.15,wz+.05,.36,.58)
   pane(world,x,h+.42,wz+.05,.4,.5);box(world,wood,.62,1,.1,x-.55,.8,wz+.05);box(world,warm[2],.7,.62,.08,x+.42,.92,wz+.05)
   for(let q=0;q<7;q++)for(const d of [-1,1])drop(world,q%3?light:tint('#ff9d6b'),.055,x+d*(.1+q*.165),h+1.5-q*.226,wz+.2)
   if(k%2)wreath(world,x,h-.12,wz+.14,.2)
   if(k%3===1)smoke(x+.6,h+1.6,wz-1.4,1);mirror(x,wz+1,['#7fb4ff','#ff7a5c','#ffc155','#ffe6b0','','#ff9a55','#ff7a6b','#a9d69a'][k],.8)
  })
  mirror(1.14,wz+1,'#ffb765',1);box(world,'#6d3f2e',40,.36,1.7,0,.32,wz+.75);for(let k=0;k<26;k++)disk(world,wood,.08,.7,k*1.2-15,.2,wz+1.5)
  for(let k=0;k<5;k++)stroll(folk(0,0,0,.72),vec(-8+k*3,.5,wz+1.1),vec(-3+k*3,.5,wz+1.15),.35+k*.06,k*.4)
  harbour(1,-7)
  // The gingerbread house. Three bites, and then someone bakes it whole again.
  const gx=1.14,gh=3.75,bread='#b8682f',icing='#fffaf2',nips=[[1.02,gh+.35,.72],[.55,gh+1.05,.55],[1.12,gh-.75,.72],[.02,gh+1.35,.6]]
  const bites=[1,2,3,4].map(n=>nips.slice(0,n)),inBite=(x,y,b,r=0)=>b.some(c=>Math.hypot(x-c[0],y-c[1])<c[2]+r)
  // Walk the edge of the house and hop inside every bite.
  function outline(b){
   const edge=[],corner=[[-1.13,.3],[1.13,.3],[1.13,gh],[0,gh+1.55],[-1.13,gh]]
   corner.forEach((p,k)=>{const q=corner[(k+1)%5],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.07);for(let s=0;s<n;s++)edge.push([p[0]+(q[0]-p[0])*s/n,p[1]+(q[1]-p[1])*s/n])})
   return edge.map(([x,y])=>{
    const vx=-.1-x,vy=2-y,l=Math.hypot(vx,vy);let s=0
    while(s<2.6&&inBite(x+vx/l*s,y+vy/l*s,b))s+=.02
    return [x+vx/l*s,y+vy/l*s]
   })
  }
  const sweets=['#ff5d6e','#ffd05a','#6fdc9a','#7fc4ff'],states=bites.map(b=>{
   const g=live(gx,0,wz),pts=outline(b)
   plate(g,bread,pts,.5,0,0,-.45);plate(g,tint('#e79a4a'),pts.map(([x,y])=>[x*.985,(y-2)*.985+2]),2.4,0,0,-2.9)
   for(const d of [-1,1])for(let q=0;q<13;q++){
    const x=d*q*.108,y=gh+1.62-q*.1485;if(inBite(x,y,b,.1))continue
    box(g,'#fff2e2',.17,.17,3.3,x,y,-1.35).rotation.z=-d*.94;if(q%2===1)drop(g,sweets[(q>>1)%4],.11,x,y+.03,.34)
   }
   const line=(x1,y1,x2,y2)=>{const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/.085);for(let k=0;k<=n;k++){const x=x1+(x2-x1)*k/n,y=y1+(y2-y1)*k/n;if(!inBite(x,y,b,.07))drop(g,icing,.05,x,y,.07)}}
   for(const [x,y] of [[-.6,1.75],[.6,1.75],[-.6,2.9],[.6,2.9],[0,4.05]]){
    if(inBite(x,y,b,.3))continue
    box(g,warm[0],.42,.52,.06,x,y,.05);line(x-.25,y-.3,x+.25,y-.3);line(x-.25,y+.3,x+.25,y+.3);line(x-.25,y-.3,x-.25,y+.3);line(x+.25,y-.3,x+.25,y+.3);line(x,y-.3,x,y+.3)
   }
   box(g,'#6b3414',.6,.95,.08,0,.85,.05);line(-.34,.4,-.34,1.36);line(.34,.4,.34,1.36);line(-.34,1.36,.34,1.36);drop(g,'#ff5d6e',.07,.18,.85,.12)
   for(let k=0;k<=8;k++){const x=-1.05+k*.262,y=2.33+.1*(k%2?-1:1);if(!inBite(x,y,b,.05))drop(g,sweets[k%3],.085,x,y,.08)}
   for(const x of [-1,1]){rod(g,'#fff6ee',vec(x,.35,.16),vec(x,1.5,.16),.075);for(let k=0;k<5;k++)disk(g,'#e23b4e',.079,.1,x,.5+k*.23,.16).rotation.z=.35}
   bake(g);return g
  })
  let eaten=0
  const mouse=live(),grey='#8f8a96';ball(mouse,grey,.34,0,0,0).scale.y=.4;ball(mouse,grey,.29,0,.45,.08)
  for(const d of [-1,1]){ball(mouse,grey,.17,d*.25,.72,0).scale.z=.05;ball(mouse,'#f2a7a7',.11,d*.25,.72,.05).scale.z=.03;drop(mouse,ink,.045,d*.11,.52,.34)}
  drop(mouse,'#f08090',.055,0,.42,.38);mesh(mouse,new T.ConeGeometry(.2,.36,12),red,0,.86,.02).rotation.z=.2;drop(mouse,white,.07,-.05,1.05,.02);mesh(mouse,new T.TorusGeometry(.2,.05,6,14),white,0,.7,.02).rotation.x=Math.PI/2;ball(mouse,bread,.1,.02,.24,.36);bake(mouse)
  const crumbs=sparks(.3,500);states.forEach((g,k)=>g.visible=!k)
  stage.start=()=>{
   eaten=(eaten+1)%4;sfx(eaten?'crunch':'saucer');states.forEach((g,k)=>g.visible=k===eaten)
   const b=bites[eaten].at(-1);crumbs.puff(vec(gx+b[0],b[1],wz+.4),{n:60,speed:2.2,color:eaten?'#e9a35c':'#fff3d6',life:1.1,gravity:6})
  }
  moving.push(t=>{
   // The culprit peeps out now and then, and always comes back for more.
   const s=since(),k=s<4?swell(.25,2.8,3.6):.55*Math.max(0,Math.sin(t*.5))**6
   mouse.position.set(gx+.72,gh-1.05+1.25*k+(s<3?.05*Math.sin(t*22):0),wz-.55);mouse.rotation.set(0,.25*Math.sin(t*1.7),.08*Math.sin(t*9)*(s<3?1:0));mouse.visible=k>.02
   states[eaten].scale.y=1+.05*Math.exp(-s*5)*Math.sin(s*28)
  })
  spot(gx,2.8,wz,2.5,5.6,1.6,gx+.75,gh+.5,wz+.6)
  // A fishing boat strung with lights.
  const boat=live(-3.4,.4,-2.6);plate(boat,'#2f6f93',[[-1.7,.65],[-1.3,-.05],[1.2,-.05],[1.9,.8]],1,0,0,-.5);box(boat,white,3.3,.1,1.04,0,.62,0);box(boat,'#f6ead2',.95,.8,.75,-.6,1.05,0);box(boat,red,1.1,.12,.9,-.6,1.5,0);for(const x of [-.85,-.4])box(boat,warm[0],.26,.3,.77,x,1.15,0);rod(boat,wood,vec(.55,.6,0),vec(.55,3.1,0),.05)
  for(const [a,b] of [[1.8,.9],[-1.6,.75]])for(let k=0;k<=9;k++)drop(boat,k%2?light:tint(['#ff7a7a','#8fe8c0'][k%4>>1]),.06,.55+(a-.55)*k/9,3.05+(b-3.05)*k/9-.35*Math.sin(k/9*Math.PI),0)
  bake(boat);moving.push(t=>{boat.position.set(-3.4+.3*Math.sin(t*.2),.42+.05*Math.sin(t*1.3),-2.6);boat.rotation.z=.035*Math.sin(t*1.1)})
  planks('#a67b62','#b58b70');railing()
  // A tray of tiny gingerbread homes, cooling on the quay.
  const tray=group(world,-3.15,0,1.95);box(tray,wood,1.9,.1,.8,0,.78,0);for(const x of [-.8,.8])for(const z of [-.3,.3])box(tray,wood,.09,.76,.09,x,.38,z);box(tray,red,1.94,.3,.82,0,.7,0);box(tray,white,1.98,.09,.86,0,.86,0)
  for(let k=0;k<4;k++){
   const x=-.66+k*.44,h=.3+k%2*.13;plate(tray,bread,[[-.17,0],[.17,0],[.17,h],[0,h+.24],[-.17,h]],.3,x,.9,-.15);for(const d of [-1,1])box(tray,'#fff6ea',.31,.05,.36,x+d*.09,.9+h+.14,0).rotation.z=-d*.95
   box(tray,warm[1],.1,.12,.02,x,1.05,.16);drop(tray,sweets[k],.045,x,.9+h+.02,.17)
  }
  gulls(3,1,7.2,-5);bulbs(vec(-8,6.3,-1),vec(8,6.3,-1),1.1,34,true)
 }

 // The green bridge, its last streetcar and a mountain that watches over both.
 function bridge(){
  peak(-6.4,-42,15,17,'#565f9c','#f6e6f2',.66);ridge(-34,4.2,1.5,'#4a4f8c',.8);ridge(-27,2.7,1.1,'#33456f',1.2)
  const green='#2f8a76',green2='#22695f',bz=-8.2,deck=2.25
  for(let k=0;k<26;k++)pine((k-12.5)*1.35+random()*.6,-15.5-random()*2,2.4+random()*2.6)
  const cableY=x=>{const a=Math.abs(x);return a<4.6?3.35+3.35*(a/4.6)**2:6.7-(a-4.6)*.62}
  box(world,green,36,.36,1.5,0,deck,bz);box(world,green2,36,.12,1.62,0,deck-.26,bz);box(world,white,36,.06,1.4,0,deck+.2,bz);box(world,green2,34,.09,.12,0,deck-.92,bz+.72)
  for(let k=-24;k<24;k++){rod(world,green2,vec(k*.7,deck-.3,bz+.72),vec((k+1)*.7,deck-.9,bz+.72),.035);rod(world,green2,vec(k*.7,deck-.9,bz+.72),vec((k+1)*.7,deck-.3,bz+.72),.035)}
  for(const x of [-4.6,4.6]){
   for(const d of [-1,1]){
    box(world,green,.42,6.2,.62,x+d*.72,3.1,bz);box(world,green2,.6,.7,.9,x+d*.72,.35,bz)
    spire(world,green,.36,1.35,x+d*.72,6.2,bz);drop(world,tint('#ff6b5c'),.09,x+d*.72,7.62,bz);kit.hot(world,x+d*.72,7.62,bz,.8)
    for(const e of [-1,1])spire(world,green,.13,.62,x+d*.72+e*.24,6.2,bz+.2)
   }
   // Pointed arches, like church windows, hold each tower together.
   for(const [y,h] of [[4.35,1.6],[deck+.2,1.5]])for(const e of [-1,1]){rod(world,green,vec(x+e*.55,y,bz),vec(x+e*.42,y+h*.62,bz),.085);rod(world,green,vec(x+e*.42,y+h*.62,bz),vec(x,y+h,bz),.085)}
   for(const y of [4.25,6.05])box(world,green,1.7,.26,.6,x,y,bz);wreath(world,x,5.05,bz+.42,.4)
  }
  const line=[],bulbsAt=[]
  for(let k=-48;k<=48;k++){
   const x=k*.24;line.push(vec(x,cableY(x),bz+.62));if(k%2)continue
   bulbsAt.push(vec(x,cableY(x)+.02,bz+.76));if(Math.abs(Math.abs(x)-4.6)>.9&&cableY(x)>deck+.4)rod(world,green,vec(x,deck+.2,bz+.62),vec(x,cableY(x),bz+.62),.022)
  }
  mesh(world,new T.TubeGeometry(new T.CatmullRomCurve3(line),120,.075,6),green)
  const chase=chain(bulbsAt,['#ffe9a8','#ffd070'],.085)
  const tram=live(0,deck+.24,bz+.22);box(tram,'#c9363c',2.9,.62,.86,0,.5,0);box(tram,'#f6e8cc',2.9,.6,.84,0,1.08,0);box(tram,'#8e2230',3.02,.12,.98,0,1.44,0);box(tram,white,2.7,.1,.86,0,1.54,0);box(tram,ink,2.7,.14,.7,0,.12,0)
  for(let k=-3;k<=3;k++)box(tram,warm[(k+3)%4],.3,.42,.88,k*.4,1.08,0);for(const d of [-1,1]){box(tram,warm[0],.03,.4,.6,d*1.46,1.08,0);drop(tram,light,.11,d*1.47,.48,0);kit.hot(tram,d*1.6,.48,.1,1)}
  wreath(tram,0,.5,.46,.2);rod(tram,ink,vec(.2,1.55,0),vec(.75,2,0),.025);bake(tram)
  // A neon stag leaps over the rooftops. Its nose waits for Christmas.
  const roof=group(world,.6,0,-12.6);box(roof,'#7d3f3a',4.4,3.3,1.6,0,1.65,0);box(roof,white,4.6,.16,1.8,0,3.38,0);for(let r=0;r<2;r++)for(let k=-3;k<=3;k++)pane(roof,k*.58,1.1+r*1.15,.82,.3,.6)
  for(const x of [-1.5,1.5])rod(roof,ink,vec(x,3.4,.2),vec(x*.8,4.4,.2),.05)
  const neon=new T.MeshBasicMaterial({color:'#bff4ff'}),stag=live(.5,4.2,-12.3),tube=(pts,r=.075)=>mesh(stag,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y])=>vec(x,y,0))),pts.length*7,r,6),neon);stag.scale.setScalar(1.2)
  tube([[1.1,.95],[.55,1.12],[-.1,1.02],[-.55,1.2],[-.88,1.72],[-1.02,1.95],[-1.3,1.9],[-1.62,1.68],[-1.6,1.55],[-1.25,1.55],[-1.05,1.3],[-.9,.85],[-.5,.62],[.1,.6],[.7,.5],[1.15,.62],[1.1,.95]])
  for(const leg of [[[-.8,.75],[-1.25,.5],[-1.7,.72]],[[-.62,.65],[-1.05,.22],[-1.5,.3]],[[.95,.6],[1.35,.2],[1.75,-.05]],[[1.08,.75],[1.6,.5],[2,.32]],[[1.12,.95],[1.3,1.1]]])tube(leg)
  for(const horn of [[[-.95,1.95],[-.7,2.3],[-.35,2.42]],[[-.78,2.2],[-.85,2.6]],[[-.55,2.35],[-.5,2.7]]])tube(horn,.06)
  const nose=mesh(stag,bead,new T.MeshBasicMaterial({color:'#8a2434'}),-1.66,1.62,.05);nose.scale.setScalar(.13)
  const flare=new T.Sprite(new T.SpriteMaterial({map:dot(),color:'#ff3040',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));flare.position.set(-1.66,1.62,.2);stag.add(flare)
  mirror(.6,-12,'#8fe8ff',1.4);mirror(-4.6,bz+.5,'#ffd98a',.5);mirror(4.6,bz+.5,'#ffd98a',.5);mirror(-2.6,bz+.5,'#ffb765',.9);mirror(2.8,bz+.5,'#ffb765',.9);mirror(-9,-13);mirror(9.5,-13)
  harbour(1,-15)
  for(const d of [-1,1]){pine(d*6.7,.1,4.6);pine(d*8.4,-.8,5.6);pine(d*5.5,1.1,2.5);for(let k=0;k<7;k++)ball(world,white,.34+random()*.3,d*(3.4+k*.5),.02,1.2+random()*.3).scale.y*=.6}
  // A beaver in a red hat goes round and round with a very small tree.
  const beaver=live(),fur='#7a4a2c';ball(beaver,fur,.42,0,.12,0).scale.set(.62,.3,.36);ball(beaver,fur,.28,.55,.26,0);for(const d of [-1,1]){drop(beaver,'#5a331d',.08,.45,.5,d*.17);drop(beaver,ink,.045,.76,.34,d*.13)}
  drop(beaver,ink,.06,.83,.24,0);ball(beaver,'#4a2c1c',.3,-.78,.08,0).scale.set(.36,.05,.2);mesh(beaver,new T.ConeGeometry(.17,.34,10),red,.5,.62,0).rotation.z=.25;drop(beaver,white,.07,.44,.8,0)
  const twig=group(beaver,-.05,.35,0);twig.rotation.z=1.15;for(let k=0;k<3;k++)mesh(twig,new T.ConeGeometry(.2-k*.045,.3,8),k%2?'#2a7a5c':'#1d6048',0,.12+k*.17,0);bake(beaver)
  moving.push(t=>{const a=t*.36;beaver.position.set(Math.cos(a)*3.4-.4,.16+.03*Math.sin(t*3),-3.1+Math.sin(a)*1.3);beaver.rotation.y=-Math.atan2(Math.cos(a)*1.3,-Math.sin(a)*3.4);beaver.rotation.z=.05*Math.sin(t*3)})
  planks('#a27c68','#ab8874')
  const pair=[folk(-3,.05,2,1),folk(-3.55,.05,2.15,.72)];moving.push(t=>pair.forEach((g,k)=>{g.rotation.y=2.6+.15*Math.sin(t+k);g.position.y=.05+Math.abs(Math.sin(t*(3+k)))*.05*(1+4*swell(.2,3,5))}))
  stage.start=()=>{sfx('tram');sfx('tram',.75);sfx('saucer',.9)}
  spot(0,deck+1,bz+.2,4,2.3,1.6);spot(.6,5.5,-12.3,4.6,3.4,1.4)
  let where=0,go=1,before=0
  moving.push(t=>{
   const dt=Math.min(.1,Math.max(0,t-before));before=t;const s=since(),k=swell(.4,6,7.6)
   // Ding ding! It pauses to say hello, then rolls on.
   go+=((s<3.2?0:1)-go)*(1-Math.exp(-dt*3));where+=dt*go*.3;const x=8.8*Math.sin(where)
   tram.position.set(x,deck+.24+.012*Math.sin(t*17)*go+(s<2?Math.abs(Math.sin(s*9))*.1*(1-s/2):0),bz+.22);tram.rotation.z=.01*Math.sin(t*3)*go
   spots[0].position.x=x;twinkle.position.set(x+.9,deck+1.9,bz+1.2)
   chase((f,n)=>.62+.3*Math.sin(t*2+n*1.7)+k*1.5*Math.max(0,Math.sin(f*16-t*9))**3)
   const leap=s>1&&s<9,jump=s>1&&s<2.6?(s-1)/1.6:0,hum=.8+.1*Math.sin(t*2.2)-(Math.sin(t*13)>.985?.3:0)
   neon.color.set(leap?'#d8fbff':'#9fdfee').multiplyScalar(leap?1.15:hum);nose.material.color.set(leap?(Math.sin(t*7)>-.3?'#ff3b48':'#c02034'):'#8a2434');flare.scale.setScalar(leap?2.2+.6*Math.sin(t*7):.01)
   stag.position.y=4.2+Math.sin(jump*Math.PI)*.7;stag.rotation.z=.16*Math.sin(jump*tau)
  })
 }

 // A saucer of light above the firs, and the ferry bringing everybody home.
 function saucerTower(){
  peak(5.4,-46,20,19,'#6470ae','#ffd9dc',.7);ridge(-36,3.4,1.2,'#454f92',.8);ridge(-30,2,.9,'#2f3f78',1.2)
  const nz=-11.4,blues=['#263562','#2f3f74','#1f2c57','#384a82']
  ;[[-10.4,3.2],[-9,4.6],[-7.7,3.6],[-6.6,5.4],[-5.3,4],[-4.1,2.9],[-3,3.7],[3.1,3.5],[4.3,5],[5.5,6.1],[6.9,4.2],[8.1,5.2],[9.5,3.4],[10.8,4.4]].forEach(([x,h],k)=>{
   box(world,blues[k%4],1.22,h,1.4,x,h/2,-15);box(world,white,1.3,.1,1.5,x,h+.04,-15)
   for(let y=.5;y<h-.2;y+=.42)for(let c=-1;c<=1;c++)if(random()<.68)box(world,random()<.8?warm[random()*4|0]:tint('#a8d8ff'),.2,.2,.05,x+c*.34,y,-14.28)
   if(k%4===3)spire(world,blues[1],.5,1.2,x,h,-15);if(k%3===0){rod(world,ink,vec(x,h,-15),vec(x,h+.9,-15),.03);drop(world,tint('#ff5a5a'),.07,x,h+.95,-15)}
   if(k%2)mirror(x,-13,'#ffcf8a',.5)
  })
  // The tower: three legs that lean in, a waist, and the saucer on top.
  const steel='#eef3ff',steel2='#b9c8e8',turn=(p,pts,c)=>mesh(p,new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),40),c)
  for(const a of [0,tau/3,2*tau/3]){const c=(r,y)=>vec(Math.sin(a+.5)*r,y,nz+Math.cos(a+.5)*r);thread(world,steel,[c(1.75,.2),c(.95,2),c(.42,3.3),c(.6,4.5),c(1.15,5.6)],.13);rod(world,steel2,c(1.12,1.5),vec(0,1.5,nz),.05)}
  disk(world,steel2,.3,5.6,0,2.8,nz);disk(world,steel,1.05,.16,0,1.55,nz);for(let y=.7;y<5.3;y+=.55)disk(world,steel,.34,.05,0,y,nz)
  const saucer=live(0,5.7,nz)
  turn(saucer,[[.3,-.35],[1.3,-.12],[2.25,.16],[2.3,.24],[0,.24]],steel);turn(saucer,[[1.72,.2],[1.86,.66],[0,.66]],warm[1]);turn(saucer,[[2.14,.6],[2.14,.68],[0,.68]],'#ff9a4a');turn(saucer,[[2.12,.66],[2.06,.76],[1.35,1.02],[.6,1.2],[.32,1.6],[0,1.62]],steel)
  for(let k=0;k<22;k++){const a=k*tau/22;rod(saucer,steel2,vec(Math.sin(a)*1.8,.22,Math.cos(a)*1.8),vec(Math.sin(a)*1.92,.64,Math.cos(a)*1.92),.025)}
  rod(saucer,steel,vec(0,1.6,0),vec(0,2.35,0),.05);bake(saucer)
  const rimAt=[];for(let k=0;k<44;k++){const a=k*tau/44;rimAt.push(vec(Math.sin(a)*2.3,5.9,nz+Math.cos(a)*2.3))}
  const rim=chain(rimAt,['#fff0b0','#ffb765'],.075);star(0,8.2,nz,.22)
  // Lights strung from the mast, the way they do it every winter.
  const mast=[];for(let k=0;k<10;k++)for(let j=1;j<=7;j++){const a=k*tau/10+.2;mast.push(vec(Math.sin(a)*j*.28,8.05-j*.21,nz+Math.cos(a)*j*.28))}
  const crown=chain(mast,['#8dffc0','#ffe08a','#ff8a8a','#8fd0ff'],.055)
  const halo=new T.PointLight('#ffb765',18,12);halo.position.set(0,4.6,nz+2);world.add(halo)
  const cab=live(0,1,nz+.42);box(cab,'#ffb12e',.42,.5,.3);box(cab,warm[0],.3,.3,.32,0,.02,0);bake(cab)
  const wheel=live(-6.7,2.75,-10.6),pods=[];for(const [r,w] of [[2.05,.055],[1.8,.03]])mesh(wheel,new T.TorusGeometry(r,w,6,56),white)
  for(let j=0;j<14;j++){const a=j*Math.PI/7,x=2.05*Math.cos(a),y=2.05*Math.sin(a);rod(wheel,white,vec(),vec(x,y,0),.02);drop(wheel,tint(['#7fe8ff','#ff8fd0','#ffe08a'][j%3]),.1,x*.55,y*.55,.05);const p=live();box(p,['#e84a5f','#3fa7d6','#f2b134'][j%3],.34,.3,.3,0,-.2,0);box(p,warm[0],.36,.12,.32,0,-.17,0);bake(p);pods.push([p,a])}
  bake(wheel);for(const d of [-1,1])rod(world,steel2,vec(-6.7+d*1.1,.1,-10.4),vec(-6.7,2.75,-10.4),.075)
  moving.push(t=>{wheel.rotation.z=t*.2;pods.forEach(([p,a])=>p.position.set(-6.7+2.05*Math.cos(a+t*.2),2.75+2.05*Math.sin(a+t*.2),-10.5))})
  box(world,'#3a2c45',40,.5,3,0,.25,-12.4);for(let k=0;k<18;k++)ball(world,white,.6,(k-8.5)*1.3,.5,-11).scale.y=.2
  for(const d of [-1,1]){pine(d*3.4,-10,2.6);pine(d*2.5,-9.9,1.9);pine(d*4.6,-9.9,3.2);pine(d*8.9,-9.4,4.6);pine(d*7.4,.1,4.6);pine(d*9,-.8,5.8)}
  mirror(0,-10,'#ffc56b',1.1);mirror(-6.7,-10,'#ff9fd8',.7);mirror(-5.8,-10,'#8fe8ff',.5);mirror(-7.8,-10,'#ffe08a',.5);mirror(1.2,-3.6,'#ffcf8a',1.1)
  harbour(1,-11)
  const hull='#f4f7ff',trim='#1d7a5f',ferry=live(0,.45,-4.3);plate(ferry,hull,[[-2.6,0],[2.6,0],[2.95,.62],[-2.95,.62]],1.3,0,-.1,-.65);box(ferry,trim,5.7,.13,1.34,0,.3,0);box(ferry,hull,4.6,.5,1.16,0,.78,0);box(ferry,hull,3.6,.42,1,0,1.24,0);box(ferry,trim,3.74,.08,1.1,0,1.48,0)
  for(const d of [-1,1]){box(ferry,hull,.6,.36,.8,d*1.35,1.68,0);box(ferry,warm[0],.62,.16,.7,d*1.35,1.72,0)}box(ferry,trim,.44,.6,.5,0,1.8,0);box(ferry,ink,.46,.1,.52,0,2.12,0)
  for(let k=-6;k<=6;k++)box(ferry,warm[(k+6)%4],.22,.24,1.18,k*.33,.8,0);for(let k=-4;k<=4;k++)box(ferry,warm[(k+5)%4],.22,.2,1.02,k*.37,1.26,0);wreath(ferry,0,.78,.62,.2);bake(ferry)
  const waves=[-1,1].map(d=>folk(d*.9,1.5,.35,.5,ferry))
  moving.push(t=>{ferry.position.set(5.6*Math.sin(t*.14+.3),.46+.03*Math.sin(t*1.2),-4.3);ferry.rotation.z=.012*Math.sin(t);waves.forEach((g,k)=>g.position.y=1.5+Math.abs(Math.sin(t*3+k))*.08)})
  gulls(3,1,5.2,-5);planks('#546078','#606d82');railing()
  // The lift shoots up, the lights race round and the roof lets go of a few rockets.
  const rockets=sparks(.36,3600),queue=[],at=vec()
  stage.start=()=>{sfx('saucer');queue.length=0;for(let k=0;k<5;k++)queue.push([clock+1.5+k*.42,k])}
  moving.push(t=>{
   while(queue.length&&t>=queue[0][0]){const k=queue.shift()[1];at.set((k-2)*2.6,7.9-Math.abs(k-2)*.5,nz-.6);sfx('boom',rockets.launch(at,{shape:['ring','ball','star','ball','heart'][k],scale:1.25,rise:.55,ground:5.6,n:170}))}
   const s=since(),k=swell(.3,5,7),up=s<8?s<1.4?T.MathUtils.smoothstep(s,0,1.2):1-T.MathUtils.smoothstep(s,5,8):.5-.5*Math.cos(t*.3);cab.position.y=.8+up*4.3
   saucer.rotation.y=t*.25+(s<8?T.MathUtils.smoothstep(s,0,6)*tau*2:0)
   rim((f,n)=>.6+.25*Math.sin(t*1.6+n)+k*1.5*Math.max(0,Math.sin(f*tau*4-t*10)));crown((f,n)=>.6+.4*Math.sin(t*2.2+n*1.9)+.5*k);halo.intensity=18+34*k
  })
  spot(0,4.6,nz,4.8,7.4,4.6,0,6.6,nz+2.4)
 }

 // A copper-roofed castle on the cliff, the market below it, and two mugs on a barrel.
 function castleMarket(){
  ridge(-40,4,1.1,'#7a6698',.6);ridge(-32,2.4,.9,'#5a5688',1,.4)
  const cz=-14.6,brick='#b0644a',brick2='#99523e',copper='#3f9a86',copper2='#2f7d70',hill=1.5
  for(let k=0;k<19;k++){const h=hill+.2+random()*.35;box(world,k%2?'#6c6286':'#7a7094',1.35,h,2,(k-9)*1.25,h/2,-12.6+random()*.4);ball(world,white,1,(k-9)*1.25,h,-12.4).scale.set(.86,.24,1.1)}
  const castle=group(world,0,hill,cz)
  const windows=(x,y,z,w,rows,cols,dy=.52)=>{for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const u=x+(c-(cols-1)/2)*w/cols;box(castle,'#f6e3c4',.25,.37,.04,u,y+r*dy,z);box(castle,random()<.82?warm[random()*4|0]:'#5b4060',.17,.29,.06,u,y+r*dy,z+.01)}}
  function mansard(x,y,w,h,d){
   plate(castle,copper,[[-w/2,0],[w/2,0],[w/2-.32,h],[-w/2+.32,h]],d,x,y,-d/2);box(castle,white,w-.6,.09,d*.8,x,y+h+.03,0)
   for(let k=0;k<Math.floor(w/.72);k++){const u=x-w/2+.55+k*.72;if(u>x+w/2-.3)break;plate(castle,brick,[[-.17,0],[.17,0],[.17,.34],[0,.58],[-.17,.34]],.3,u,y+.08,d/2-.18);box(castle,warm[k%4],.15,.22,.04,u,y+.26,d/2+.13)}
  }
  const turret=(x,z,r,h,roof,c)=>{disk(castle,brick2,r,h,x,h/2,z);mesh(castle,new T.ConeGeometry(r*1.27,roof,18),c,x,h+roof/2,z);mesh(castle,new T.ConeGeometry(r*.56,roof*.45,18),white,x,h+roof*.79,z);drop(castle,gold,.1,x,h+roof+.03,z)}
  for(const d of [-1,1]){
   box(castle,brick,4.3,2.1,1.7,d*4.1,1.05,0);windows(d*4.1,.42,.86,4,3,8);mansard(d*4.1,2.1,4.5,.95,1.9)
   turret(d*6.6,.3,.86,3.1,2,copper2);for(let y=.6;y<3;y+=.66)for(const e of [-.34,.34])box(castle,warm[1],.17,.3,.05,d*6.6+e,y,1.12)
   turret(d*2,.7,.62,3.7,1.7,copper);for(let y=.6;y<3.5;y+=.66)box(castle,warm[2],.17,.3,.05,d*2,y,1.31)
  }
  box(castle,brick,2.9,4.5,2,0,2.25,0);windows(0,.5,1.01,2.6,7,5,.56);box(castle,'#f1d7ae',3.02,.12,2.1,0,4.42,0)
  plate(castle,copper,[[-1.6,0],[1.6,0],[.62,1.75],[-.62,1.75]],2.1,0,4.5,-1.05);plate(castle,white,[[-.95,1.16],[.95,1.16],[.64,1.8],[-.64,1.8]],2.2,0,4.5,-1.1);for(const x of [-.7,0,.7]){plate(castle,brick,[[-.2,0],[.2,0],[.2,.42],[0,.76],[-.2,.42]],.3,x,4.56,.86);box(castle,warm[0],.18,.28,.04,x,4.78,1.18)}
  rod(castle,ink,vec(0,6.2,0),vec(0,7.05,0),.03);const flag=live(.02,8.42,cz);box(flag,red,.6,.34,.03,.32,0,0);moving.push(t=>flag.rotation.y=.35*Math.sin(t*2.6))
  // The toboggan run, down from the terrace.
  const top=vec(6.9,3.9,-12),end=vec(2.9,.25,-6.2),run=k=>top.clone().lerp(end,k).setY(.25+3.65*(1-k)**1.35)
  for(let k=0;k<22;k++){
   const a=run(k/22),b=run((k+1)/22),m=a.clone().add(b).multiplyScalar(.5),g=group(world,...m.toArray());g.lookAt(b)
   box(g,wood,1.25,.12,.42,0,-.07,0);box(g,'#dff0ff',1,.05,.42,0,.01,0);for(const d of [-1,1])box(g,wood,.1,.3,.42,d*.6,.08,0)
   if(k%2===0){for(const d of [-1,1])drop(world,warm[k%4],.075,m.x+d*.52,m.y+.42,m.z+d*.36);if(m.y>.6)rod(world,wood,m,vec(m.x,0,m.z),.07)}
  }
  const sled=live();box(sled,red,.5,.08,1,0,.12,0);for(const d of [-1,1])box(sled,gold,.05,.05,1.1,d*.2,.05,0);bake(sled);folk(0,.12,-.15,.6,sled);folk(0,.12,.26,.48,sled)
  moving.push(t=>{const c=t*.17%1,k=c<.5?(c/.5)**1.9:1;sled.visible=c<.62;const p=run(k),q=run(Math.min(1,k+.02));if(k>=1){const s=(c-.5)/.12;p.x-=s*1.4;p.z+=s*1.9;q.set(p.x-1,p.y,p.z+1.36)}sled.position.copy(p);sled.position.y+=.06;sled.lookAt(q.x,q.y+.06,q.z)})
  // Market street.
  paving('#8d7480','#9a8386')
  for(const d of [-1,1]){
   stall(d*3.35,-1.7,d>0?red:fir)
   const x=d*7,z=-4.4,h=2.7;plate(world,d>0?'#8e4a3e':'#6d5f8c',[[-1.5,0],[1.5,0],[1.5,h],[0,h+1.5],[-1.5,h]],3,x,0,z-1.5)
   for(const e of [-1,1]){box(world,white,2.3,.18,3.4,x+e*.82,h+.82,z).rotation.z=-e*.785;pane(world,x+e*.75,h-.7,z+1.54,.5,.62)}
   pane(world,x,h+.35,z+1.54,.42,.5);box(world,wood,.66,1.3,.12,x-.5,.65,z+1.5);box(world,warm[2],1,.8,.1,x+.55,.95,z+1.5);wreath(world,x-.5,.95,z+1.58,.2);smoke(x+.8,h+1.7,z-.6)
   evergreen(d*5.7,1.1,2.9);pine(d*9.6,-3,5)
  }
  evergreen(0,-6.2,5);const fairy=[];for(let k=0;k<74;k++){const f=k/74,a=f*tau*6;fairy.push(vec(Math.sin(a)*1.72*(1-f*.93),.75+f*4.1,-6.2+Math.cos(a)*1.72*(1-f*.93)))}
  const spiral=chain(fairy,['#ffe9a0','#ff8f8f','#9fe8ff','#ffe9a0','#b8ff9f'],.07),heart=new T.PointLight('#ffb765',14,9);heart.position.set(0,3.2,-3.2);world.add(heart)
  for(let k=0;k<4;k++)stroll(folk(0,0,0,.85),vec(-5+k*2.4,0,-3.2-k%2*.5),vec(-1.2+k*2.2,0,-3-k%3*.4),.38+k*.05,k*.55)
  for(const [x,z,r] of [[-2.1,-.55,2.9],[2.3,-.5,3.4],[4.2,-.6,2.8]])folk(x,0,z,.9).rotation.y=r
  // The barrel, and hot chocolate for two.
  const bx=-2.75,bz=2.35;mesh(world,new T.LatheGeometry([[0,0],[.5,0],[.6,.42],[.5,.84],[0,.84]].map(([a,b])=>new T.Vector2(a,b)),18),'#8f5636',bx,0,bz);for(const y of [.16,.68])mesh(world,new T.TorusGeometry(.545,.03,6,22),ink,bx,y,bz).rotation.x=Math.PI/2;disk(world,'#b57a4e',.66,.07,bx,.87,bz)
  const mugs=[-1,1].map((d,k)=>{const x=bx+d*.3,z=bz+(k?.04:.12),c=k?'#2c7d6b':'#c8303f';mesh(world,new T.CylinderGeometry(.25,.21,.46,20),c,x,1.14,z);mesh(world,new T.TorusGeometry(.13,.04,6,14),c,x+d*.28,1.14,z);disk(world,'#fff3dc',.262,.03,x,1.37,z);disk(world,'#5d2f1a',.215,.035,x,1.375,z);drop(world,'#fff',.045,x,1.17,z+.235);return [x,1.4,z]})
  for(const [x,y,z] of mugs)for(let j=0;j<4;j++){const m=wisp();moving.push(t=>{const f=(t*.4+j/4+x+9)%1,k=1+1.1*swell(.8,3,5);m.position.set(x+.07*Math.sin(6*f+j),y+f*.95*k,z);m.scale.setScalar((.05+.13*f)*k*Math.min(1,(1-f)*3))})}
  const mallows=[],splash=sparks(.17,600);let mug=mugs[0]
  const hearts=Array.from({length:5},()=>{const s=new T.Shape();s.moveTo(0,-.16);s.bezierCurveTo(-.26,.02,-.18,.24,0,.1);s.bezierCurveTo(.18,.24,.26,.02,0,-.16);const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:'#fff1ea',transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));m.userData.live=true;m.visible=false;world.add(m);return m})
  stage.start=()=>{
   mug=mugs[stage.last.userData.mug];const old=mallows.filter(m=>m.mug===mug);if(old.length>4){world.remove(old[0].g);mallows.splice(mallows.indexOf(old[0]),1)}
   const g=live(...mug);mesh(g,new T.CylinderGeometry(.075,.08,.12,12),'#fff6f0').castShadow=true;mallows.push({g,mug,start:clock,done:false,a:random()*tau,r:.03+random()*.08});sfx('throw')
  }
  moving.push(t=>{
   const s=since(),k=swell(.8,3,5)
   for(const m of mallows){
    const f=(t-m.start)/.62,[x,y,z]=m.mug
    if(f<1){m.g.position.set(x+m.r*Math.cos(m.a),y+2.2*(1-f*f),z+m.r*Math.sin(m.a));m.g.rotation.set(f*7,0,f*5);continue}
    if(!m.done){m.done=true;sfx('plop');splash.puff(vec(x,y+.05,z),{n:34,speed:1.3,color:'#b0683c',life:.55,gravity:6})}
    m.g.position.y=y+.02+.02*Math.sin(t*2+m.a)+.1*Math.exp(-(f-1)*4)*Math.sin((f-1)*18);m.g.rotation.set(.3*Math.sin(m.a),m.a,.3*Math.cos(m.a))
   }
   hearts.forEach((m,n)=>{const f=(s-.75-n*.26)/1.9;m.visible=f>0&&f<1;if(!m.visible)return;m.position.set(mug[0]+.22*Math.sin(f*6+n*2),mug[1]+.2+f*2,mug[2]);m.scale.setScalar((.6+f*1.1)*Math.min(1,(1-f)*3));m.material.opacity=.9*(1-f)})
   spiral((f,n)=>.62+.3*Math.sin(t*2+n*1.7)+1.4*k*Math.max(0,Math.sin(f*14-t*8))**2);heart.intensity=14+14*k
  })
  mugs.forEach(([x,y,z],k)=>{spot(x,y-.05,z,.62,1,.7,bx,1.95,bz+.3);spots[k].userData.mug=k})
  bulbs(vec(-7,5.9,-.5),vec(7,5.9,-.5),1.2,26);bulbs(vec(-8,5.4,-7),vec(8,5.4,-7),.9,24,true)
 }
}

let sparkleMap=null,dotMap=null
function canvas(n,draw){const a=document.createElement('canvas');a.width=a.height=n;draw(a.getContext('2d'));const m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;return m}
function dot(){return dotMap??=canvas(64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.45,'#ffffffd0');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,64,64)})}
function sparkle(){return sparkleMap??=canvas(128,c=>{c.translate(64,64);const g=c.createRadialGradient(0,0,0,0,0,26);g.addColorStop(0,'#fff');g.addColorStop(1,'#ffe39a00');c.fillStyle=g;c.fillRect(-64,-64,128,128);c.fillStyle='#fff3c8';for(let k=0;k<4;k++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(-5,0);c.lineTo(0,-62);c.lineTo(5,0);c.fill()}})}
function aurora(){
 const m=new T.Mesh(new T.PlaneGeometry(150,44),new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:{time:{value:0},gain:{value:.6}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float time,gain;
  float veil(float x,float o,float s){float y=.3+o+.09*sin(x*9.+time*.22*s+o*9.)+.05*sin(x*21.-time*.3);float d=v.y-y;return smoothstep(-.02,.03,d)*exp(-max(0.,d)*5.5)*(.6+.25*sin(x*90.+time*.7*s)+.2*sin(x*37.-time*.5));}
  void main(){float a=veil(v.x,0.,1.),b=veil(v.x+.13,.16,-1.);float h=v.y;vec3 c=mix(vec3(.12,1.,.62),vec3(.5,.35,1.),smoothstep(.35,.95,h))*a+mix(vec3(.2,.9,.9),vec3(.8,.3,.9),smoothstep(.45,1.,h))*b*.7;
  float e=smoothstep(0.,.12,v.x)*smoothstep(1.,.88,v.x)*smoothstep(1.,.8,v.y);gl_FragColor=vec4(c*gain*e,1.);}`}))
 m.userData.live=true;return m
}
