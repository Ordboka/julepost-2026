import * as T from './vendor/three.module.min.js'
import {fuse,canvas} from './scenery.js'

// Three secrets of the flight: a bronze horse who needs to stretch his legs, bees who
// remember a king, and a jeepney with somebody on board. Every pose is drawn from the
// secret's age alone; sounds and sparks are cues that each fire once.
export const found={
 horse:['Four hundred years of standing still. You would need a trot too.','Statues never move. So who keeps swishing that tail?'],
 bees:['They say bees once hailed a king here. They still remember him.','Listen up by the roof. Something small and golden is humming.'],
 jeepney:['Next stop: the top of the charts!','One of these passengers is up with the sun. Look for the ride that winks.']
}
export const hide=(i,ctx)=>[horse,bees,jeepney][i](ctx)

const TAU=Math.PI*2,{clamp,lerp}=T.MathUtils
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=t=>t*t*(3-2*t),ease=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t)
const back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2
// Up at a, down again at b, taking `d` seconds each way.
const hold=(t,a,b,d=.4)=>ease(t,a,a+d)*(1-ease(t,b-d,b))
const a=new T.Vector3(),b=new T.Vector3(),m4=new T.Matrix4(),q4=new T.Quaternion(),eu=new T.Euler(),size=new T.Vector3()
// Runs [when,what] pairs in order, however long a frame takes.
function cues(list){let k=0;return {reset(){k=0},run(t){while(k<list.length&&t>=list[k][0])list[k++][1]()}}}

// Take pieces out of the fused scenery, so that they can move. Whole triangles inside
// `test` leave the still meshes and come back as their own, in the space of `into`.
function lift(world,into,test){
 into.updateWorldMatrix(true,false);const inverse=into.matrixWorld.clone().invert()
 for(const o of [...world.children]){
  const g=o.geometry;if(!o.isMesh||o.userData.flat||!g.index||!g.attributes.color)continue
  const {position:P,normal:N,color:C}=g.attributes,inside=new Uint8Array(P.count),keep=[],p=[],n=[],c=[],ix=[],slot=new Map()
  for(let k=0;k<P.count;k++)inside[k]=test(a.fromBufferAttribute(P,k).applyMatrix4(inverse))?1:0
  const I=g.index.array
  for(let k=0;k<I.length;k+=3){
   if(!(inside[I[k]]&&inside[I[k+1]]&&inside[I[k+2]])){keep.push(I[k],I[k+1],I[k+2]);continue}
   for(let j=k;j<k+3;j++){
    const v=I[j]
    if(!slot.has(v)){
     slot.set(v,slot.size);a.fromBufferAttribute(P,v).applyMatrix4(inverse);p.push(a.x,a.y,a.z)
     a.fromBufferAttribute(N,v).transformDirection(inverse);n.push(a.x,a.y,a.z);c.push(C.getX(v),C.getY(v),C.getZ(v))
    }
    ix.push(slot.get(v))
   }
  }
  if(!ix.length)continue
  g.setIndex(keep)
  const taken=new T.BufferGeometry()
  for(const [name,list] of [['position',p],['normal',n],['color',c]])taken.setAttribute(name,new T.Float32BufferAttribute(list,3))
  taken.setIndex(ix);into.add(new T.Mesh(taken,o.material))
 }
}

// ---------- 0. The bronze horse ----------
function horse({scene,world,kit,sparks,sfx}){
 const {group,ball,rod,mesh,cone,vec,snow,red,gold,lit}=kit
 window.Carols?.define?.({
  horseWake:(t,{strike,hiss})=>{for(let i=0;i<7;i++)hiss(t+.25+i*.09,{f:3200-i*180,q:.8,vol:.07,dur:.08});strike(311,t+.1,.05,[[1,1,1.4],[2.76,.5,.9],[5.4,.2,.4]])},
  horseClang:(t,{strike,hiss})=>{for(const [f,d] of [[196,0],[247,.05]])strike(f,t+d,.1,[[1,1,1.1],[2.76,.6,.8],[5.4,.3,.4]]);hiss(t,{f:400,to:160,q:.6,vol:.12,dur:.18})},
  horseHoof:(t,{strike})=>strike(900+Math.random()*180,t,.045,[[1,1,.07],[1.6,.5,.05]]),
  horseNeigh:(t,{ac,fx})=>{
   const o=ac.createOscillator(),w=ac.createOscillator(),d=ac.createGain(),f=ac.createBiquadFilter(),g=ac.createGain()
   o.type='sawtooth';o.frequency.setValueAtTime(620,t);o.frequency.linearRampToValueAtTime(1050,t+.18);o.frequency.exponentialRampToValueAtTime(330,t+1.1)
   w.frequency.value=13;d.gain.value=95;w.connect(d).connect(o.frequency);f.type='bandpass';f.frequency.value=1300;f.Q.value=1.1
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.06);g.gain.setValueAtTime(.045,t+.6);g.gain.exponentialRampToValueAtTime(.0001,t+1.15)
   o.connect(f).connect(g).connect(fx);for(const x of [o,w]){x.start(t);x.stop(t+1.2)}o.onended=()=>g.disconnect()
  }
 })
 const home=vec(-4.9,2.68,-6.6),old=group(scene,home.x,0,home.z)
 // The still statue steps aside for a jointed one of exactly the same shape.
 lift(world,old,p=>Math.abs(p.x)<1.4&&p.y>2.681&&p.y<4.9&&Math.abs(p.z)<.55);old.visible=false
 const metal=new T.MeshStandardMaterial({color:'#3f5a52',roughness:.72}),dull=metal.color.clone(),polished=new T.Color('#a8703a'),ember=new T.Color('#2c1606')
 const root=group(scene,home.x,home.y,home.z),lean=group(root,-.5,0,0),body=group(lean,.5,0,0)
 ball(body,metal,.4,0,.77,0).scale.set(.68,.38,.34)
 const legs=[[-.5,-.1,-.14],[-.4,.12,.17],[.42,-.05,-.17],[.56,.25,.14]].map(([x,foot,side])=>{const rest=x>0?.14:-.14,o=group(body,x,.62,rest);rod(o,metal,vec(),vec(foot,-.58,0),.085);return {o,rest,side,front:x>0}})
 const neck=group(body,.5,.87,0);rod(neck,metal,vec(),vec(.32,.65,0),.19);ball(neck,metal,.2,.48,.63,0).scale.set(.32,.17,.15)
 const tail=group(body,-.62,.92,0);rod(tail,metal,vec(),vec(-.3,-.6,0),.08)
 const rider=group(body,0,1,0),cyl=(p,c,r,s,h,x,y,z)=>mesh(p,new T.CylinderGeometry(r,s,h,14),c,x,y,z)
 cyl(rider,metal,.19,.25,.75,0,.37,0);ball(rider,metal,.17,.03,.92,0)
 const brim=cyl(rider,metal,.3,.3,.04,.03,1.02,0),arm=group(rider,.1,.52,.15);rod(arm,metal,vec(),vec(.5,.15,.05),.06)
 // Only there while he is awake: ears, bright eyes, a festive blanket and a proper hat.
 const extras=[group(neck),group(body,0,.77,0),group(rider),group(rider,.03,1,0)],[face,rug,dress,hat]=extras
 for(const d of [-1,1]){cone(face,metal,.055,.2,.4,.84,d*.09);ball(face,lit('#fff2c0'),.036,.6,.69,d*.125)}
 for(let k=0;k<4;k++)rod(face,red,vec(-.14+k*.1,.1+k*.17,0),vec(-.2+k*.1,.2+k*.18,0),.085)
 const cloth=mesh(rug,new T.SphereGeometry(1,20,12,0,TAU,0,1.75),red);cloth.scale.set(.4,.41,.37)
 for(const x of [-.25,.25])mesh(rug,new T.TorusGeometry(.355,.028,6,24),gold,x,-.01,0).rotation.y=Math.PI/2
 cone(hat,'#e0304a',.24,.5,0,.27,0).rotation.z=.2;cyl(hat,snow,.26,.26,.11,0,.04,0);ball(hat,snow,.09,-.07,.54,0)
 // The rider gets a face, a scarf and a cape that streams out behind.
 for(const d of [-1,1])ball(dress,lit('#fff2c0'),.028,.18,.95,d*.065)
 const scarf=mesh(dress,new T.TorusGeometry(.17,.055,8,20),'#e0304a',0,.76,0);scarf.rotation.x=Math.PI/2
 const cape=new T.PlaneGeometry(.5,.8,6,6).rotateY(-Math.PI/2),C=cape.attributes.position;for(let k=0;k<C.count;k++){const f=.5-C.getY(k)/.8;C.setXYZ(k,-.2-f*.42,.74-f*.62,C.getZ(k)*(.7+f))}cape.computeVertexNormals()
 mesh(dress,cape,new T.MeshStandardMaterial({color:'#c31c31',side:T.DoubleSide}))
 extras.forEach(o=>fuse(o))
 // Fresh snow has settled on him. It has to go somewhere when he shakes.
 const caps=[group(rider,.03,1.04,0),group(body,-.3,1.05,0),group(neck,.44,.78,0)]
 ball(caps[0],snow,.2).scale.set(.27,.12,.27);ball(caps[1],snow,.2).scale.set(.26,.1,.2);ball(caps[2],snow,.1).scale.set(.15,.06,.11)
 root.traverse(o=>{if(o.isMesh)o.userData.keep=true})
 // Once round the tree, starting at the plinth's corner; angle 0 is right in front of it.
 const A0=-2,ground=(k,out)=>out.set(2.45*Math.sin(k),0,-4.6+3.2*Math.cos(k)),heading=k=>{const h=Math.atan2(3.2*Math.sin(k),2.45*Math.cos(k));return h+TAU*Math.round((k-h)/TAU)}
 let strides=0
 const at=(x,y,z)=>root.localToWorld(b.set(x,y,z))
 const list=cues([
  [.45,()=>sparks.puff(at(0,1.3,0),{n:60,speed:2.2,color:'#eef4ff',life:.9,gravity:4})],
  [.8,()=>sparks.puff(at(-.2,1,0),{n:30,speed:1.8,color:'#eef4ff',life:.8,gravity:4})],
  [1.05,()=>{sfx('pop');sparks.puff(at(0,2.2,0),{n:20,speed:1.4,color:'#ffd98a'})}],
  [1.75,()=>sfx('throw')],
  [2.4,()=>{sfx('horseClang');sparks.puff(at(0,.05,0),{n:46,speed:2.8,color:'#ffcf8a',gravity:5})}],
  [4.4,()=>sfx('horseNeigh')],
  [5.6,()=>{sfx('knock');sparks.burst(at(.2,2.6,0),{shape:'star',scale:.9,n:70,palette:sparks.palettes[0]})}],
  [8.15,()=>sfx('throw')],
  [8.95,()=>{sfx('horseClang');sparks.puff(at(0,.05,0),{n:30,speed:1.8,color:'#ffcf8a',gravity:5})}],
  [10.05,()=>{sfx('splat');sparks.puff(at(0,2.1,0),{n:50,speed:1.9,color:'#eef4ff',life:.8,gravity:5})}]
 ])
 function snowed(k,drop=0){caps.forEach((o,i)=>{o.visible=k>0;o.scale.setScalar(Math.max(.001,k*(i?1:1+drop*.6)));if(!i)o.position.y=1.04+drop*4})}
 function rest(){
  strides=0;list.reset();root.position.copy(home);root.rotation.set(0,0,0);root.scale.setScalar(1);lean.rotation.set(0,0,0);body.position.set(.5,0,0);body.rotation.set(0,0,0)
  for(const o of [neck,tail,rider,arm,hat])o.rotation.set(0,0,0)
  legs.forEach(l=>{l.o.rotation.z=0;l.o.position.z=l.rest});extras.forEach(o=>o.visible=false);brim.visible=true;hat.position.y=1
  metal.color.copy(dull);metal.emissive.setScalar(0);snowed(1)
 }
 rest()
 return {
  id:'horse',spots:[[-4.55,4,-6.6,.85]],sound:'horseWake',dur:10.7,still:5.05,look:{at:()=>a.set(lerp(-1.6,-.6,root.position.y<1?1:0),2.2,-3.6),close:1.28},
  begin:rest,end:rest,
  step(t,dt){
   const wake=ease(t,.2,1.1)*(1-ease(t,9.2,9.8)),down=part(t,1.75,2.4),up=part(t,8.15,8.95),floor=smooth(down)*(1-smooth(up))
   const lap=t<5?lerp(A0,0,ease(t,2.45,4.3)):lerp(0,A0+TAU,ease(t,5.95,8.15)),going=hold(t,2.4,4.35,.3)+hold(t,5.95,8.15,.35),wild=t>5?1.35:1
   const rear=hold(t,4.3,5.95,.42),shake=hold(t,.3,1.15,.15)*Math.sin(t*46),air=arc(down)+arc(up),step=lap*7.5
   ground(lap,a);root.position.copy(home).lerp(a,floor)
   root.position.y+=1.5*arc(down)+1.9*arc(up)+Math.abs(Math.sin(step))*.16*wild*going
   root.rotation.y=(t<2.4?heading(A0)*smooth(down):t<8.15?heading(lap):lerp(heading(A0+TAU),TAU,smooth(up)))-rear*.3
   // Bend before each leap, squash on each landing.
   const squash=.2*(hold(t,1.35,1.85,.2)+hold(t,2.36,2.75,.12)+hold(t,7.95,8.25,.12)+hold(t,8.9,9.25,.12)),big=1+.5*floor
   root.scale.set(big*(1+squash*.5),big*(1-squash),big*(1+squash*.5))
   lean.rotation.z=.82*rear+.35*(part(t,1.75,1.95)*(1-part(t,1.95,2.4))-up*(1-up)*1.2)+Math.sin(step*2)*.07*wild*going
   body.rotation.x=shake*.1;neck.rotation.set(shake*.3,-.5*hold(t,.95,1.65,.2),Math.sin(step*2+1)*.12*going-.2*air-.5*rear+Math.sin(t*9)*.08*rear)
   legs.forEach((l,k)=>{
    const paw=l.front?rear*(.95+.5*Math.sin(t*13+k*2.4)):-rear*.62
    l.o.position.z=lerp(l.rest,l.side,wake);l.o.rotation.z=Math.sin(step*2+[0,Math.PI,Math.PI*.9,0][k])*.62*wild*going+paw+(l.front?.8:-.8)*air
   })
   tail.rotation.set(Math.sin(t*8)*.35*wake,0,-(.35+.25*wild*going+.3*air)*wake)
   rider.rotation.z=-.12*rear+Math.sin(step*2+2)*.08*going;arm.rotation.z=1.15*rear+Math.sin(t*14)*.25*rear
   // The hat goes up at the top of the pose, and comes straight back down onto his head.
   const toss=part(t,4.85,5.6),capped=part(t,1.02,1.25)*(t<10.05?1:0)
   extras.forEach(o=>{const k=o===hat?back(capped)*(capped>0):wake;o.visible=k>.02;o.scale.setScalar(Math.max(.02,k))})
   brim.visible=!capped;hat.position.y=1+1.25*arc(toss);hat.rotation.z=TAU*2*smooth(toss)
   metal.color.copy(dull).lerp(polished,wake);metal.emissive.copy(ember).multiplyScalar(wake)
   // Off with the snow at once; one last lump finds him just as he freezes.
   if(t<9.7)snowed(1-part(t,.45,.9));else{snowed(1,1-part(t,9.7,10.05)**2);if(t<10.05)caps[1].visible=caps[2].visible=false}
   if(!dt)return
   list.run(t)
   const n=Math.floor((lap-A0)*7.5/Math.PI);if(going>.2&&n>strides){strides=n;sfx('horseHoof');sparks.puff(at(-.3,.05,0),{n:7,speed:1.1,color:'#ffcf8a',life:.6,gravity:3})}
  },
  idle(t){
   const f=t%3.8,w=f<.95?Math.sin(f/.95*Math.PI)*Math.sin(f*20):0
   tail.rotation.set(w*.5,0,-Math.abs(w)*.95)
  }
 }
}

// ---------- 1. The golden bees ----------
function bees({scene,kit,sparks,sfx,now,reduce}){
 const {group,ball,hot,lit,vec}=kit
 window.Carols?.define?.({
  beesHum:(t,{glide,strike,hz})=>{for(const [n,d,v] of [[50,0,.035],[57,.5,.028],[62,1.1,.022]])glide(t+d,hz(n),hz(n)*1.02,3.4-d,v,'triangle');[74,76,79,81,86].forEach((n,i)=>strike(hz(n),t+1.2+i*.34,.03))},
  beesCrown:(t,{strike,hz})=>[[62,66,69],[67,71,74],[62,69,74,78]].forEach((c,j)=>c.forEach((n,k)=>strike(hz(n),t+j*.75+k*.05,.05,'BOX'))),
  beesStar:(t,{strike,hz})=>[62,69,74,78,81,86,90].forEach((n,i)=>strike(hz(n),t+i*.09,.055)),
  beesHome:(t,{glide,strike,hz})=>{glide(t,hz(62),hz(50),1.8,.025,'triangle');[86,81,78,74].forEach((n,i)=>strike(hz(n),t+i*.3,.025))}
 })
 const hive=vec(0,4.55,-7.2),middle=vec(0,reduce?6.8:7.75,-6.6),perch=vec(2.35,5.05,-6.4)
 // In calm mode the camera stays put, so the crown hangs lower. Where each light belongs, first in a crown and then in a star with eight points.
 const N=760,crown=[],star=[],tint=[],info=[],honey=['#ffb52e','#ffd56a','#fff0b8'].map(c=>new T.Color(c)),gems=['#ff5a4a','#4fe39a','#5ab8ff'].map(c=>new T.Color(c))
 const rand=k=>{const s=Math.sin(k*127.1+3.7)*43758.5;return s-Math.floor(s)}
 for(let k=0;k<N;k++){
  const f=k/N,q=rand(k),ang=rand(k+.5)*TAU;let x=0,y=0,z=0,c=honey[k%3],big=.17+.09*q
  if(f<.42){const row=k%3,g=k*2.399963;x=1.5*Math.cos(g);z=1.5*Math.sin(g);y=-.95+row*.2;if(row===1&&k%2)big=.12}
  else if(f<.72){ // Eight tall points on the band.
   const u=((f-.42)/.3*8),w=u%1,tip=1-Math.abs(w*2-1),g=u/8*TAU,r=1.5+.16*tip;x=r*Math.cos(g);z=r*Math.sin(g);y=-.5+.85*tip}
  else if(f<.9){ // Four arches meet at the top.
   const u=(f-.72)/.18*4,w=u%1,g=(Math.floor(u)+.5)*TAU/4+TAU/8,h=w*Math.PI/2;x=1.45*Math.cos(h)*Math.cos(g);z=1.45*Math.cos(h)*Math.sin(g);y=-.5+1.55*Math.sin(h)}
  else if(f<.95){const w=rand(k+9)*2-1;x=k%2?w*.24:0;y=1.42+(k%2?.08:w*.36);big=.2}
  else{const j=k%16,g=j/16*TAU,r=j%2?1.52:1.68;x=r*Math.cos(g);z=r*Math.sin(g);y=j%2?-.75:.42;c=gems[j%3];big=j%2?.42:.5}
  crown.push(x,y,z)
  // The star is drawn by its edges and spines, with the long points upright.
  const p=k%8,g=p*TAU/8,l=p%4===0?2.7:p%2===0?2.1:1.35,u=(k>>3)%19/19+q*.03,edge=(k>>3)%5-2,e=g+Math.sign(edge)*TAU/16,near=.5
  star.push(edge?lerp(near*Math.sin(e),l*Math.sin(g),u):l*u*Math.sin(g),edge?lerp(near*Math.cos(e),l*Math.cos(g),u):l*u*Math.cos(g),(rand(k+7)-.5)*.1)
  tint.push(c.r,c.g,c.b);info.push(q,ang,rand(k+2),big)
 }
 const geo=new T.BufferGeometry()
 for(const [n,l,w] of [['position',crown,3],['star',star,3],['tint',tint,3],['info',info,4]])geo.setAttribute(n,new T.Float32BufferAttribute(l,w))
 const u={t:{value:0},h:{value:800},hive:{value:hive},mid:{value:middle}}
 const swarm=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,
  vertexShader:`attribute vec3 star,tint;attribute vec4 info;uniform float t,h;uniform vec3 hive,mid;varying vec4 vc;
   float s(float a,float b){return smoothstep(a,b,t);}
   vec3 rise(float f){float a=info.y+f*7.5,r=.12+(1.1+1.3*info.z)*sin(min(1.,f*1.08)*2.6)*step(.001,f);return hive+vec3(r*cos(a),f*3.6,r*sin(a)*.8);}
   void main(){
    float o=clamp((t-.9-info.x*1.5)/2.3,0.,1.),g=t*.55,m=s(5.9+info.z*.35,6.95+info.z*.35),e=s(8.9+info.x*.7,10.1+info.x*.7);
    vec3 c=vec3(position.x*cos(g)+position.z*sin(g),position.y+.06*sin(t*1.6),position.z*cos(g)-position.x*sin(g));
    c.yz=mat2(.985,.174,-.174,.985)*c.yz;
    vec3 p=mix(rise(o*o*(3.-2.*o)),mid+c*1.2,smoothstep(.5,1.,o));
    float w=info.y+m*5.;vec3 q=mid+star*(1.+.035*sin(t*4.));
    p=mix(p,q,m)+vec3(cos(w),sin(w)*.6,sin(w))*sin(m*3.1416)*.9;
    p=mix(p,rise(1.-e),smoothstep(0.,.6,e));
    p+=.028*vec3(sin(t*9.+info.y*7.),cos(t*8.+info.y*9.),sin(t*7.+info.y*5.));
    float live=smoothstep(0.,.06,o)*(1.-smoothstep(.86,1.,e));
    vc=vec4(mix(tint,vec3(1.,.86,.5),m*.7),live*(.72+.28*sin(t*(5.+info.z*4.)+info.y*9.)));
    vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=info.w*mix(.75+.45*smoothstep(.6,1.,o)*(1.-.35*step(.01,position.y)*step(length(position.xz),1.46)),.62,m)*(1.-.3*e)*projectionMatrix[1][1]*h*.5/-v.z;}`,
  fragmentShader:`varying vec4 vc;void main(){float d=length(gl_PointCoord-.5)*2.,g=pow(max(0.,1.-d),2.)*.6+smoothstep(.42,.12,d);
   gl_FragColor=vec4(mix(vc.rgb,vec3(1.,.97,.8),smoothstep(.3,.0,d)*.7),min(1.,g)*vc.a);
   #include <colorspace_fragment>
  }`}))
 swarm.frustumCulled=false;swarm.renderOrder=7;swarm.onBeforeRender=r=>u.h.value=r.getDrawingBufferSize(frame).y;scene.add(swarm)
 const frame=new T.Vector2()
 // A handful of real bees, drawn large enough to love, who lead the way.
 const model=group(new T.Group());for(let k=0;k<4;k++)ball(model,lit(k%2?'#5a2c12':'#ffc23a'),.1,-.12+k*.075,0,0).scale.set(.065,[.085,.105,.1,.085][k],[.085,.105,.1,.085][k])
 ball(model,lit('#7a4218'),.075,.17,.01,0);for(const d of [-1,1])ball(model,lit('#fff6d8'),.02,.225,.035,d*.035)
 fuse(model)
 const wing=new T.CircleGeometry(1,12).rotateX(-Math.PI/2),flock=[new T.InstancedMesh(model.children[0].geometry,model.children[0].material,5),new T.InstancedMesh(wing,new T.MeshBasicMaterial({color:'#fff3cf',transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false}),10)]
 for(const o of flock){o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o)}
 const halo=hot(scene,perch.x,perch.y,perch.z,2.2),glow=hot(scene,middle.x,middle.y,middle.z-.3,1),well=hot(scene,hive.x,hive.y+.2,hive.z,1),lamp=new T.PointLight('#ffc45e',0,17)
 lamp.position.set(0,7.2,-3.4);scene.add(lamp)
 const place=(k,t,age,out)=>{
  const g=t*(1.15+k*.13)+k*TAU/5,lead=hold(age,.5,10.3,1.5),r=lerp(.5+.12*k,2.5,lead),mid=ease(age,1.2,3)*(1-ease(age,8.9,10.2))
  out.copy(perch).lerp(hive,lead).lerp(middle,mid)
  return out.set(out.x+r*Math.cos(g),out.y+.16*Math.sin(t*2.3+k*2)+(k-2)*.13*(1+lead*1.6),out.z+r*.75*Math.sin(g))
 }
 function fly(t,age){
  for(let k=0;k<5;k++){
   place(k,t,age,a);place(k,t+.06,age,b).sub(a);const yaw=Math.atan2(-b.z,b.x),s=1.5
   q4.setFromEuler(eu.set(0,yaw,.12*Math.sin(t*6+k)));flock[0].setMatrixAt(k,m4.compose(a,q4,size.setScalar(s)))
   for(const d of [0,1]){
    const flap=(d?1:-1)*(.35+.55*Math.sin(t*41+k*2));b.set(.01,.1,(d?1:-1)*.11).multiplyScalar(s).applyEuler(eu.set(0,yaw,0)).add(a)
    q4.setFromEuler(eu.set(-flap,yaw,.1,'YXZ'));eu.order='XYZ';flock[1].setMatrixAt(k*2+d,m4.compose(b,q4,size.set(.075*s,1,.12*s)))
   }
  }
  for(const o of flock)o.instanceMatrix.needsUpdate=true
 }
 let fallen=0
 const list=cues([[3.3,()=>sfx('beesCrown')],[6.75,()=>{sfx('beesStar');sparks.burst(b.copy(middle),{shape:'ring',scale:1.7,n:110,palette:sparks.palettes[0]})}],[8.9,()=>sfx('beesHome')]])
 let clock=0
 function rest(){fallen=0;list.reset();u.t.value=0;swarm.visible=glow.visible=well.visible=false;lamp.intensity=0;halo.material.opacity=.3}
 halo.material=halo.material.clone();glow.material=glow.material.clone();well.material=well.material.clone();rest()
 return {
  id:'bees',spots:[[perch.x,perch.y,perch.z,.95]],sound:'beesHum',dur:11.2,still:5,look:{at:vec(0,6.1,-6.5),close:1.05},
  begin(){rest();swarm.visible=glow.visible=well.visible=true},end:rest,
  step(t,dt){
   u.t.value=t;fly(clock+t,t)
   const shine=ease(t,2.4,4)*(1-ease(t,8.9,10.2)),flash=ease(t,6.6,7)*(1-ease(t,7,8.9))
   lamp.intensity=26*shine+40*flash;glow.material.opacity=.32*shine+.4*flash;glow.scale.setScalar(5.5+4*flash+.2*Math.sin(t*3))
   well.material.opacity=.85*Math.max(hold(t,.2,4,.8),hold(t,9.2,11.1,.6));well.scale.setScalar(3+.3*Math.sin(t*5));halo.material.opacity=.3*(1-hold(t,.2,11.1,.8))
   if(!dt)return
   list.run(t)
   // A little of the star's light comes down to everyone who came.
   for(;fallen<130&&t>6.9+fallen*.012;fallen++)sparks.spark(a.set((Math.random()-.5)*13,6.4+Math.random()*1.6,-9+Math.random()*9),b.set((Math.random()-.5)*.4,-1.1-Math.random()*.7,0),fallen%3?'#ffcf6a':'#fff3c8',now(),2.2+Math.random()*.9,.12,.35)
  },
  idle(t){clock=t;fly(t,0)}
 }
}

// ---------- 2. The jeepney's star passenger ----------
function jeepney({scene,world,kit,sparks,sfx}){
 const {group,ball,box,rod,thread,mesh,cone,hot,lit,light,vec}=kit
 const BEAT=.4,START=1.9
 window.Carols?.define?.({
  jeepStart:(t,{hiss,glide})=>{for(let i=0;i<9;i++)hiss(t+i*.07,{f:150+i*8,q:1.2,vol:.13,dur:.08});for(const d of [.15,.4])for(const f of [392,494])glide(t+d,f,f*.99,.14,.03,'square')},
  jeepHorn:(t,{glide})=>[523,659,784].forEach((f,i)=>{for(const k of [1,1.26])glide(t+i*.12,f*k,f*k*.99,i>1?.3:.1,.018,'square')}),
  jeepBeat:(t,{strike,hiss,hz})=>{
   for(let i=0;i<18;i++){const at=t+i*.4;strike(hz([43,43,48,50][(i>>1)%4]),at,.13,'BASS');if(i%2)hiss(at,{f:1900,q:.7,vol:.07,dur:.1});hiss(at+.2,{f:7500,q:2,vol:.03,dur:.05})}
   const tune=[67,71,74,71,76,74,71,67, 72,76,79,76,81,79,76,72];for(let i=0;i<32;i++)if(i%8!==7)strike(hz(tune[i%16]+(i>15&&i%2?12:0)),t+.8+i*.2,.045,i%3?'WOOD':'BOX')},
  jeepCrow:(t,{glide})=>[[0,520,700,.12],[.17,700,760,.1],[.32,760,1080,.16],[.52,1120,640,.62]].forEach(([d,f,to,dur])=>{glide(t+d,f,to,dur,.045,'sawtooth');glide(t+d,f*2,to*2,dur,.012,'triangle')})
 })
 const park=vec(-5.3,0,-2.2),spot=vec(-2.55,0,.35),jeep=group(scene,park.x,0,park.z);jeep.rotation.y=.5
 const wheels=group(jeep),top=group(jeep),hull=group(jeep)
 const near=p=>Math.abs(p.z)<.8&&p.x>-1.75&&p.x<2.32&&p.y>-.05&&p.y<2.3
 lift(world,wheels,p=>near(p)&&Math.abs(p.z)>.5&&[-1.1,1.45].some(x=>Math.hypot(p.x-x,p.y-.36)<.345))
 lift(world,top,p=>near(p)&&p.y>1.95);lift(world,hull,near)
 // The roof is hinged along its far edge.
 const roof=group(hull,0,1.95,-.72);for(const o of [...top.children]){o.position.set(0,-1.95,.72);roof.add(o)}
 box(roof,'#7a1c34',2.8,.03,1.3,-.2,-.005,.72);box(hull,'#2a1230',2.7,.05,1.2,-.2,1.9,0)
 const rim=group(hull);for(let k=0;k<22;k++){const f=k/22*4,s=Math.floor(f),w=f%1*2-1;ball(rim,lit(['#ff5d7c','#ffd36a','#5fe0c0'][k%3]),.05,-.2+(s%2?(s>1?-1:1)*1.36:(s?-w:w)*1.36),1.96,s%2?(s>1?-w:w)*.6:(s?1:-1)*.62)}
 fuse(rim)
 const lamps=[-1,1].map(d=>{const s=hot(hull,2.24,.86,d*.42,1);s.material=s.material.clone();return s})
 // The singer: hackles, comb, a proud tail, and stage presence.
 const singer=group(hull,.35,1.9,0),torso=group(singer,0,.42,0),live=o=>{o.userData.live=true;return o}
 singer.rotation.y=-.95
 for(const d of [-1,1]){rod(singer,'#ffb02e',vec(d*.13,0,0),vec(d*.13,.35,0),.035);for(const q of [-.5,0,.5])rod(singer,'#ffb02e',vec(d*.13,.02,0),vec(d*.13+q*.16,.02,.17),.025)}
 fuse(singer)
 const neck=live(group(torso,0,.32,.12)),head=live(group(neck,0,.52,.06)),jaw=live(group(head,0,-.05,.17)),wings=[-1,1].map(d=>live(group(torso,d*.33,.2,0))),tail=live(group(torso,0,.24,-.28)),shades=live(group(head,0,.06,.16))
 ball(torso,'#d63b2a',.4,0,.12,-.02).scale.set(.36,.38,.43);ball(torso,'#ff9c2f',.3,0,.2,.16).scale.set(.31,.33,.28)
 for(let k=0;k<3;k++)mesh(neck,new T.CylinderGeometry(.13+k*.045,.2+k*.05,.24,14),['#ffd257','#ffb52e','#ff8a24'][k],0,.4-k*.16,.02)
 ball(head,'#ffd257',.21);for(let k=0;k<4;k++)ball(head,'#e8203a',.1,0,.22+[.0,.05,.03,-.04][k],.12-k*.09).scale.set(.045,[.1,.14,.13,.09][k],.075)
 for(const d of [-1,1]){ball(head,'#e8203a',.07,d*.05,-.2,.17).scale.set(.045,.1,.045);ball(head,'#fff',.062,d*.11,.05,.155);ball(head,'#1c1424',.034,d*.12,.05,.205)}
 const beak=cone(head,'#ffb02e',.085,.24,0,-.005,.29);beak.rotation.x=Math.PI/2;const lower=cone(jaw,'#f09018',.07,.18,0,0,.1);lower.rotation.x=Math.PI/2
 for(const d of [-1,1]){const o=wings[(d+1)/2];ball(o,'#b32436',.3,d*.03,-.12,-.03).scale.set(.075,.27,.25);for(let k=0;k<3;k++)ball(o,['#ffb52e','#1f8f86','#1c5f9a'][k],.1,d*.05,-.22-k*.06,-.12+k*.1).scale.set(.06,.17,.07)}
 for(let k=0;k<7;k++){const s=(k-3)*.12,h=.95-Math.abs(k-3)*.1;thread(tail,['#12806e','#1b5fae','#2aa894','#6a3fb0'][k%4],[vec(0,-.05,0),vec(s*.7,h*.72,-.2),vec(s*1.3,h,-.55),vec(s*1.7,h*.62,-.88)],.07)}
 for(const d of [-1,1]){mesh(shades,new T.CylinderGeometry(.115,.115,.05,18),'#15101f',d*.12,0,.06).rotation.x=Math.PI/2;mesh(shades,new T.TorusGeometry(.115,.018,6,20),lit('#ffcf5a'),d*.12,0,.085);box(shades,lit('#cfeaff'),.075,.02,.01,d*.12-.02,.035,.09).rotation.z=.6;rod(shades,'#ffcf5a',vec(d*.22,.01,.06),vec(d*.22,.01,-.14),.014)}
 box(shades,lit('#ffcf5a'),.08,.025,.03,0,.02,.08)
 const mic=live(group(singer,0,0,.5));rod(mic,'#cfd3e6',vec(),vec(0,.95,0),.022);mesh(mic,new T.CylinderGeometry(.14,.16,.04,14),'#3a3352',0,.02,0);ball(mic,light,.075,0,1,0)
 for(const o of [torso,neck,head,jaw,...wings,tail,shades,mic]){live(o);fuse(o)}
 // Sweeping lights, paper confetti and notes.
 const ray=new T.CylinderGeometry(.62,.05,5,18,1,true).translate(0,2.5,0),fade=[];for(let k=0;k<ray.attributes.position.count;k++){const w=(1-ray.attributes.position.getY(k)/5)**1.5;fade.push(w,w,w)}
 ray.setAttribute('color',new T.Float32BufferAttribute(fade,3))
 const beams=['#ff3f7a','#ffc83a','#3fe0c0','#5a9cff'].map((color,k)=>{const o=mesh(hull,ray,new T.MeshBasicMaterial({color,vertexColors:true,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}),-1.3+k*.75,1.95,-.3);o.renderOrder=4;return o})
 const PAPER=130,paper=new T.InstancedMesh(new T.PlaneGeometry(.17,.11),new T.MeshBasicMaterial({side:T.DoubleSide}),PAPER),shade=new T.Color()
 for(let k=0;k<PAPER;k++)paper.setColorAt(k,shade.set(['#ff4f7b','#ffd048','#43d9b0','#5fb4ff','#fff3dc','#b678ff'][k%6]))
 paper.frustumCulled=false;hull.add(paper)
 const note=canvas(64,64,g=>{g.fillStyle=g.strokeStyle='#fff';g.lineWidth=6;for(const x of [18,46]){g.beginPath();g.ellipse(x-5,50,10,7,-.4,0,TAU);g.fill();g.beginPath();g.moveTo(x+3,50);g.lineTo(x+3,14);g.stroke()}g.fillRect(18,10,34,9)})
 const notes=['#ffd76a','#ff8ab8','#8af0d8','#ffffff'].map(color=>{const s=new T.Sprite(new T.SpriteMaterial({map:note,color,transparent:true,depthWrite:false}));s.renderOrder=6;hull.add(s);return s})
 const rnd=k=>{const s=Math.sin(k*91.7+1.3)*4371.5;return s-Math.floor(s)}
 function scatter(t){
  for(let k=0;k<PAPER;k++){
   const s=t-(k%2?4.2:6.7)-rnd(k)*.12,life=2.7+rnd(k+3)*.8
   if(s<0||s>life){flat.makeScale(0,0,0);paper.setMatrixAt(k,flat);continue}
   const e=(1-Math.exp(-2.3*s))/2.3,g=rnd(k+5)*TAU,r=1.2+3*rnd(k+8);a.set(.35+Math.cos(g)*r*e+.12*Math.sin(s*5+k),Math.max(.04,2.3+(5.5+3.6*rnd(k+11))*e-.42*s*s),Math.sin(g)*r*e)
   q4.setFromEuler(eu.set(s*(4+k%5),k,s*(3+k%4)));paper.setMatrixAt(k,m4.compose(a,q4,size.setScalar(Math.min(1,(life-s)*3))))
  }
  paper.instanceMatrix.needsUpdate=true
 }
 const flat=new T.Matrix4(),stage=(x,y,z)=>hull.localToWorld(b.set(x,y,z))
 const exhaust=()=>sparks.puff(stage(-1.8,.45,.4),{n:9,speed:.9,color:'#8d86b8',life:.7,gravity:-1})
 const thud=()=>{for(const d of [-1,1])sparks.puff(stage(d*1.3,.1,.5),{n:16,speed:1.8,color:'#b9a8e8',life:.6,gravity:3})}
 const list=cues([
  [START,()=>sfx('jeepBeat')],[.35,exhaust],[.65,exhaust],[.9,()=>{sfx('jeepHorn');sfx('throw')}],[1.8,()=>{sfx('land');thud()}],
  [2.75,()=>{sfx('pop');sparks.puff(stage(.3,2,0),{n:34,speed:2.4,color:'#ffd98a'})}],
  [4,()=>{sfx('knock');sparks.puff(stage(.3,3.9,.2),{n:16,speed:1.4,color:'#ffffff',life:.5})}],
  [4.25,()=>{sfx('jeepCrow');sparks.burst(stage(1.9,5.6,-1.6),{shape:'star',scale:1,n:70})}],
  [6.7,()=>{sfx('jeepCrow');for(const d of [-1,1])sparks.burst(stage(.3+d*2,5.6,-1.6),{shape:'heart',scale:1,n:70,palette:sparks.palettes[4]})}],
  [8.5,()=>sfx('knock')],[8.6,()=>sfx('throw')],[9.4,()=>{sfx('land');thud()}],[9.7,()=>sfx('pop')],[10.5,()=>{sfx('knock');sfx('jeepHorn')}]
 ])
 const winkAt=t=>{const f=t%4.6;return f<.35||f>.55&&f<.95?1:0}
 function rest(){
  list.reset();jeep.position.copy(park);jeep.rotation.set(0,.5,0);jeep.scale.setScalar(1);hull.position.set(0,0,0);hull.rotation.set(0,0,0);hull.scale.setScalar(1);wheels.position.y=0;roof.rotation.x=0
  singer.visible=rim.visible=paper.visible=false;beams.forEach(o=>o.visible=false);notes.forEach(o=>o.visible=false);lamps.forEach(s=>s.material.opacity=0)
 }
 rest()
 return {
  id:'jeepney',spots:[[-4.75,1.5,-2,.8],[-3.9,1.1,-2.6,.6]],sound:'jeepStart',dur:11.2,still:4.6,look:{at:vec(-2.2,2.9,-.4),close:1.4},
  begin(){rest();rim.visible=paper.visible=true},end:rest,
  step(t,dt){
   const beat=(t-START)/BEAT,on=hold(t,START,8.2,.3),hop=Math.abs(Math.sin(beat*Math.PI))*on,rumble=hold(t,0,.95,.15),out=part(t,.95,1.8),home=part(t,8.6,9.4),air=arc(out)+arc(home)
   // It clears the crowd in one bound to get to its stage, and in another to get home.
   const bend=.16*(hold(t,.65,1.05,.15)+hold(t,1.78,2.1,.1)+hold(t,8.4,8.7,.1)+hold(t,9.38,9.7,.1))
   jeep.position.copy(park).lerp(spot,smooth(out)*(1-smooth(home)));jeep.position.y=2.5*air;jeep.scale.set(1+bend*.4,1-bend,1+bend*.4)
   jeep.rotation.set(0,.5-.36*smooth(out)*(1-smooth(home)),.3*(Math.sin(out*TAU)-Math.sin(home*TAU)))
   hull.position.y=.17*hop+.02*Math.sin(t*70)*rumble;wheels.position.y=Math.max(0,hop-.55)*.22*on
   hull.rotation.set(.05*Math.sin(beat*Math.PI)*on,0,.045*Math.sin(beat*Math.PI/2)*on);const sq=.05*(1-hop)*on;hull.scale.set(1+sq*.5,1-sq,1+sq*.5)
   // Open for the show, shut after it, and once more for a last look round.
   const peek=hold(t,9.65,10.5,.14),open=back(part(t,2.7,3.25))*part(t,2.7,2.8)*(1-ease(t,8.15,8.5))
   roof.rotation.x=-1.85*open-.62*peek-.05*rumble*Math.abs(Math.sin(t*24))
   const show=hold(t,3.2,8.2,.4),up=t>3.05?back(part(t,3.05,3.6))*(1-ease(t,7.8,8.25)):0
   singer.visible=up>.02||peek>.02
   const crow=hold(t,4.25,5.35,.16)+hold(t,6.7,7.8,.16),sing=crow||hold(t,5.35,6.7,.1)*Math.max(0,Math.sin(beat*TAU)),groove=Math.sin(beat*Math.PI)*show,breath=hold(t,4,4.28,.1)+hold(t,6.45,6.72,.1)
   singer.position.y=1.9-1.5*(1-Math.max(up,peek*.34))
   singer.scale.set(1+.12*breath,1-.17*breath+.09*crow,1+.12*breath).multiplyScalar(t>9?.85:lerp(.8,1.45,clamp(up,0,1)))
   singer.rotation.set(0,-.95+.22*groove*(1-crow)+Math.sin(t*9)*.4*peek,0);torso.position.y=.42+.07*Math.abs(groove);torso.rotation.set(-.22*crow+.1*breath,0,.12*groove)
   neck.rotation.set(-.12*crow+.35*breath,0,-.14*groove);neck.scale.y=1+.3*crow;head.scale.y=1/neck.scale.y;head.rotation.x=-.42*crow+.12*Math.sin(beat*TAU)*show*(1-crow);jaw.rotation.x=.75*sing
   wings.forEach((o,i)=>o.rotation.z=(i?1:-1)*(.12+1.35*crow+.45*crow*Math.sin(t*22)+.35*Math.max(0,groove*(i?1:-1))));tail.rotation.set(-.16*crow,.2*groove,.1*groove)
   mic.visible=t<9
   // The glasses arrive from above, and lift off for a moment on the high note.
   const fall=part(t,3.55,4),jump=arc(part(t,6.9,7.6));shades.visible=t>3.55;shades.position.y=.06+2*(1-fall*fall)+.6*jump+.05*arc(part(t,4,4.2));shades.rotation.z=TAU*(1-fall)+TAU*smooth(part(t,6.9,7.6))
   rim.visible=t<8.5&&t>2.7
   beams.forEach((o,k)=>{o.visible=show>.01;o.material.opacity=show*(.17+.09*Math.sin(beat*Math.PI*2+k*1.7));o.rotation.set(.12*Math.sin(t*1.9+k),0,(1.5-k)*.24+.3*Math.sin(t*2.3+k*1.4))})
   notes.forEach((o,k)=>{const f=((t-4.4)/2+k/4)%1;o.visible=t>4.4&&t<8&&(t-4.4)/2+k/4>=(k?1:0);o.position.set(-.9-.9*f+.2*Math.sin(f*9+k),2.9+1.9*f,.5);o.scale.setScalar(.25+.32*arc(f));o.material.opacity=Math.min(1,f*6)*(1-f);o.material.rotation=.3*Math.sin(f*8+k)})
   const flash=t<.8?(t<.18||t>.36&&t<.62?1:0):on*(Math.floor(beat)%2?.9:.35)+(t>10.5&&t<10.8?1:0)
   lamps.forEach(s=>{s.material.opacity=flash;s.scale.setScalar(1.5+flash)})
   scatter(t)
   if(dt)list.run(t)
  },
  idle(t){
   // One headlight winks, and the roof lifts a crack as if someone inside cannot wait.
   lamps[1].material.opacity=t?winkAt(t):0;lamps[1].scale.setScalar(1.9)
   const f=t%4.6;roof.rotation.x=t&&f>1.4&&f<2.4?-.26*Math.sin((f-1.4)*Math.PI)*(.7+.3*Math.sin(f*30)):0
  }
 }
}
