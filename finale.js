import * as T from './vendor/three.module.min.js'
import {film,shadows} from './film.js'
import {fireworks} from './fireworks.js'

// The last page of the story, played when Dad lifts the lid. All eighteen villagers, the
// toy train and the sleigh meet under one tree while the present writes across the sky.
const tau=Math.PI*2,mix=T.MathUtils.lerp,smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const coats=['#eb614e','#7657c4','#168374','#3670be','#bf407d','#19708e'],skins=['#ffbf89','#dc8e5d','#aa6046','#ffc59c','#cf855c','#fac295']

export function finale({button='Choose your present →',onClose}={}){
 const box=document.createElement('dialog');box.id='finale';box.setAttribute('aria-label','Fireworks over the Christmas village, spelling Merry Christmas, Dad')
 box.innerHTML='<canvas></canvas><button type="button">Skip</button>'
 document.body.append(box)
 const canvas=box.firstChild,go=box.lastChild
 let renderer
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch{box.remove();onClose?.();return false}
 box.showModal()
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.1,260),look=film(renderer,{strength:.95,maxRatio:1.8,onChange:()=>layout()})
 let seed=2412;const rand=()=>(seed=seed*16807%2147483647)/2147483647
 scene.fog=new T.FogExp2('#16264f',.011)
 const mats=new Map(),std=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.75}));return mats.get(c)},lit=c=>new T.MeshBasicMaterial({color:c,fog:false})
 const gold=new T.MeshStandardMaterial({color:'#ffc24f',metalness:.35,roughness:.3}),snow='#f3f7ff',warm=lit('#fff0b0'),bulbs=['#ffd35c','#ff6b5e','#7ef0b8','#8fd0ff'].map(lit)
 const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,18,12)
 const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 function mesh(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m.isMaterial?m:std(m));o.position.set(x,y,z);p.add(o);return o}
 const block=(p,c,w,h,d,...at)=>{const o=mesh(p,cube,c,...at);o.scale.set(w,h,d);return o}
 const ball=(p,c,r,...at)=>{const o=mesh(p,orb,c,...at);o.scale.setScalar(r);return o}
 const cone=(p,c,r,h,...at)=>mesh(p,new T.ConeGeometry(r,h,14),c,...at)
 const tube=(p,c,r,h,...at)=>mesh(p,new T.CylinderGeometry(r,r,h,20),c,...at)
 const glowMap=(()=>{const a=document.createElement('canvas');a.width=a.height=128;const c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff6cf');g.addColorStop(.25,'#ffc266a0');g.addColorStop(1,'#ff9a3000');c.fillStyle=g;c.fillRect(0,0,128,128);const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t})()
 const halo=(p,size,x,y,z,o=1)=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,fog:false}));s.scale.setScalar(size);s.position.set(x,y,z);p.add(s);return s}

 // ---------- sky ----------
 const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{time:{value:0}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform float time;
  void main(){vec3 n=normalize(v);float x=atan(n.x,-n.z);
   vec3 c=mix(vec3(.17,.23,.44),vec3(.018,.028,.095),smoothstep(-.02,.5,n.y));
   float d=n.y-.24-.06*sin(x*6.+time*.17)-.03*sin(x*15.-time*.23);
   float a=smoothstep(-.05,.02,d)*exp(-max(d,0.)*8.)*(.6+.2*sin(x*70.+time*.5)+.2*sin(x*23.-time*.4));
   gl_FragColor=vec4(c+mix(vec3(.1,.75,.5),vec3(.4,.24,.78),smoothstep(0.,.2,d))*a*.36,1.);}`})
 mesh(scene,new T.SphereGeometry(120,48,32),sky)
 const starry=[];for(let i=0;i<1700;i++){const a=rand()*tau,y=rand(),r=Math.sqrt(1-y*y);starry.push(Math.cos(a)*r*110,y*110,Math.sin(a)*r*110)}
 const starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.Float32BufferAttribute(starry,3))
 scene.add(new T.Points(starGeo,new T.PointsMaterial({color:'#fff3d8',size:.34,fog:false})))
 const moon=group(scene,30,33,-78);ball(moon,lit('#fff4d4'),4.4);halo(moon,26,0,0,1,.55)

 // ---------- village ----------
 scene.add(new T.HemisphereLight('#a8bcf5','#5b5f8c',1.15))
 const key=new T.DirectionalLight('#cfdcff',1.5);key.position.set(9,13,8);scene.add(key)
 const fire=new T.PointLight('#ffffff',0,90,1);fire.position.set(0,19,-4);scene.add(fire)
 const land=new T.PlaneGeometry(150,110,60,44),lp=land.attributes.position
 for(let i=0;i<lp.count;i++){const x=lp.getX(i),z=-lp.getY(i),r=Math.hypot(x,z);lp.setZ(i,Math.max(0,r-15)**1.25*.075*(.8+.35*Math.sin(x*.21)*Math.cos(z*.17)))}
 land.computeVertexNormals();const ground=mesh(scene,land,'#dfe8fb');ground.rotation.x=-Math.PI/2;ground.userData.flat=true
 for(let j=-8;j<=8;j++){const h=12+rand()*13,x=j*9+rand()*4;cone(scene,'#39487e',9,h,x,h/2-1,-54-rand()*8);cone(scene,'#cfdcf6',9*.42,h*.42,x,h*.79-.95,scene.children.at(-1).position.z)}
 function pine(x,z,h){const g=group(scene,x,0,z);for(let i=0;i<3;i++){const r=h*(.29-i*.055);cone(g,'#164a42',r,h*.5,0,h*(.3+i*.21),0);cone(g,snow,r*.8,h*.4,0,h*(.37+i*.21),0)}}
 for(let i=0;i<34;i++){const a=mix(-1.45,1.45,rand()),r=17+rand()*15;pine(Math.sin(a)*r*1.35,-Math.cos(a)*r,3+rand()*4.6)}
 const peak=new T.Shape();peak.moveTo(-1.65,0);peak.lineTo(1.65,0);peak.lineTo(0,1.32);peak.closePath()
 const gable=new T.ExtrudeGeometry(peak,{depth:2.7,bevelEnabled:false})
 function cabin(x,z,wall,roof){
  const g=group(scene,x,0,z);g.rotation.y=Math.atan2(-x,6-z)
  block(g,wall,3.3,2.1,2.7,0,1.05,0)
  for(const d of [-1,1]){block(g,roof,2.35,.16,3.2,d*.92,2.62,0).rotation.z=-d*.68;block(g,snow,2.3,.2,3.1,d*.95,2.78,0).rotation.z=-d*.68;block(g,warm,.6,.62,.08,d*.98,1.2,1.36);halo(g,2.5,d*.98,1.2,1.6,.55)}
  mesh(g,gable,wall,0,2.1,-1.35)
  block(g,'#4a2a2a',.74,1.35,.1,0,.68,1.36);block(g,'#7c3b33',.5,1.3,.5,.95,3.1,-.4);block(g,snow,.62,.16,.62,.95,3.8,-.4)
  for(let k=0;k<11;k++)ball(g,bulbs[k%4],.075,mix(-1.75,1.75,k/10),3.38-Math.abs(k-5)*.29,1.66)
 }
 [[-12.5,-3,'#a35d3f','#b23a35'],[12.5,-3,'#8e4c38','#1a735f'],[-9.8,-9.5,'#b8794e','#5b49a6'],[9.8,-9.5,'#a8754f','#2d5fa6'],[-3.9,-12.5,'#86503c','#a3356b'],[4.6,-12.5,'#b98a5e','#b23a35']].forEach(a=>cabin(...a))

 // The tree. It lights from the ground up once the lid is off.
 const tree=group(scene,0,0,-3),lights=[]
 tube(tree,'#5a3322',.42,1.2,0,.6,0)
 for(let k=0;k<6;k++){const r=2.85-k*.43,y=1.75+k*1.05;cone(tree,k%2?'#1a5c45':'#155040',r,2.1,0,y,0);cone(tree,snow,r*.5,.8,0,y+.68,0)}
 for(let i=0;i<150;i++){const f=i/150,y=.95+f*6.7,r=(2.72-f*2.5),a=f*tau*8;const m=ball(tree,bulbs[i%4],.085,Math.sin(a)*r,y,Math.cos(a)*r);m.visible=false;lights.push({m,f})}
 const shape=new T.Shape();for(let k=0;k<10;k++){const r=k%2?.33:.8,a=k*Math.PI/5;shape[k?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}
 const top=mesh(tree,new T.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:false}).center(),warm,0,8.55,0),topGlow=halo(tree,6,0,8.55,.1,0);top.visible=false
 const treeLamp=new T.PointLight('#ffb964',0,20,1.3);treeLamp.position.set(0,3.4,4.4);tree.add(treeLamp)

 // The toy railway, running around the trunk.
 const RAIL=4.35;for(const r of [RAIL-.2,RAIL+.2]){const o=mesh(tree,new T.TorusGeometry(r,.035,6,96),gold,0,.12,0);o.rotation.x=Math.PI/2}
 for(let i=0;i<60;i++){const a=i/60*tau,o=block(tree,'#6b3d30',.62,.05,.13,Math.sin(a)*RAIL,.05,Math.cos(a)*RAIL);o.rotation.y=a+Math.PI/2}
 const cars=[0,1,2,3].map(i=>{
  const g=group(tree)
  if(!i){block(g,'#b92032',1.05,.2,.5,0,.36,0);tube(g,'#b92032',.23,.62,.14,.62,0).rotation.z=Math.PI/2;block(g,'#17675e',.38,.62,.5,-.34,.72,0);block(g,'#192437',.48,.08,.6,-.34,1.06,0);tube(g,'#192437',.08,.34,.32,.95,0);ball(g,warm,.09,.5,.62,0);halo(g,1.1,.6,.62,0,.8)}
  else{block(g,i%2?'#166357':'#b92032',.95,.42,.5,0,.52,0);block(g,warm,.72,.17,.52,0,.58,0);block(g,snow,1.02,.09,.58,0,.78,0)}
  for(const x of [-.3,.3])for(const z of [-.27,.27])tube(g,'#192437',.13,.06,x,.22,z).rotation.x=Math.PI/2
  return g})

 // Eighteen villagers in a half circle, facing the sky.
 const folk=[]
 for(let i=0;i<18;i++){
  const back=i%2,k=(i-8.5)/8.5,a=k*1.32,r=back?8.5:7.3,g=group(scene,Math.sin(a)*r,0,-3+Math.cos(a)*r*.62);g.rotation.y=a*.25+(Math.abs(k)<.4?0:-k*.35)
  const coat=coats[i%6],skin=skins[(i*5+(i/6|0))%6]
  tube(g,coat,.3,.62,0,.52,0);ball(g,coat,.3,0,.82,0).scale.y=.2;tube(g,snow,.31,.09,0,.24,0)
  ball(g,skin,.29,0,1.13,0);tube(g,i%3?'#ffd36a':snow,.23,.12,0,.88,0)
  for(const d of [-1,1]){ball(g,'#20213e',.034,d*.1,1.16,.27);ball(g,'#f08a7a',.045,d*.17,1.07,.23)}
  cone(g,coat,.29,.46,0,1.55,0);tube(g,snow,.3,.1,0,1.34,0);ball(g,snow,.085,0,1.79,0)
  const arms=[-1,1].map(d=>{const p=group(g,d*.28,.78,0),m=tube(p,coat,.085,.4,0,-.18,0);m.scale.z=1;ball(p,snow,.095,0,-.4,0);p.rotation.z=d*.4;return p})
  folk.push({g,arms,p:i*1.7})
 }

 // The present itself.
 const gift=group(scene,0,0,7.6),lid=group(gift,0,1.62,0)
 block(gift,'#b81f30',2.1,1.5,2.1,0,.75,0);block(gift,gold,.36,1.52,2.13,0,.755,0);block(gift,gold,2.13,1.52,.36,0,.755,0)
 block(lid,'#d2323f',2.3,.36,2.3);block(lid,gold,.38,.38,2.33);block(lid,gold,2.33,.38,.38)
 for(const d of [-1,1]){const b=mesh(lid,new T.TorusGeometry(.33,.09,10,24),gold,d*.32,.42,0);b.rotation.z=d*.5;b.scale.y=.72}
 ball(lid,gold,.15,0,.27,0)
 const inside=block(gift,lit('#fff3b8'),1.86,.04,1.86,0,1.5,0);inside.visible=false
 const beam=mesh(gift,new T.CylinderGeometry(3.4,.85,24,40,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,uniforms:{k:{value:0},time:{value:0}},
  vertexShader:'varying vec2 u;varying vec3 n,p;void main(){u=uv;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);p=m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader:'varying vec2 u;varying vec3 n,p;uniform float k,time;void main(){float e=pow(abs(dot(normalize(n),normalize(p))),1.6);float s=.8+.2*sin(u.x*44.+time*1.4)*sin(u.x*17.-time);gl_FragColor=vec4(1.,.82,.45,k*e*s*pow(1.-u.y,1.7)*.42);}'}),0,13.5,0)
 const giftLamp=new T.PointLight('#ffcf77',0,16,1.4);giftLamp.position.set(0,2.6,0);gift.add(giftLamp)

 // The sleigh, crossing in front of the moon.
 const sleigh=group(scene);sleigh.visible=false
 {block(sleigh,'#b92032',1.7,.5,.8,-1.5,0,0);block(sleigh,'#b92032',.2,.8,.8,-2.3,.35,0);block(sleigh,gold,2.1,.08,.1,-1.4,-.4,.35);block(sleigh,gold,2.1,.08,.1,-1.4,-.4,-.35)
  ball(sleigh,'#c62436',.42,-1.3,.5,0);ball(sleigh,'#ffc59c',.25,-1.25,1,0);cone(sleigh,'#c62436',.26,.5,-1.3,1.35,0);ball(sleigh,'#8a4fa8',.35,-1.95,.5,0)
  for(let i=0;i<3;i++){const x=.5+i*1.35,d=group(sleigh,x,.1,0);ball(d,'#a5672f',.3).scale.set(.5,.26,.22);ball(d,'#a5672f',.2,.5,.36,0);cone(d,'#a5672f',.12,.5,.36,.2,0);for(const q of [-1,1]){block(d,'#6b3d22',.05,.42,.05,.44,.68,q*.12).rotation.z=q*.3;for(const u of [-.3,.3])block(d,'#8a5226',.07,.42,.07,u,-.35,q*.1)}if(i===2){ball(d,lit('#ff4a3a'),.08,.7,.36,0);halo(d,1.1,.75,.36,0,.9)}}}

 // ---------- weather and sparks ----------
 const flakes=new Float32Array(900*3);for(let i=0;i<flakes.length;i+=3){flakes[i]=(rand()-.5)*44;flakes[i+1]=rand()*24;flakes[i+2]=-22+rand()*38}
 const flakeGeo=new T.BufferGeometry(),flakeAttr=new T.BufferAttribute(flakes,3);flakeGeo.setAttribute('position',flakeAttr)
 const dot=(()=>{const a=document.createElement('canvas');a.width=a.height=32;const c=a.getContext('2d'),g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,32,32);return new T.CanvasTexture(a)})()
 scene.add(new T.Points(flakeGeo,new T.PointsMaterial({map:dot,color:'#ffffff',size:.17,transparent:true,opacity:.85,depthWrite:false})))
 const sparks=fireworks(scene,{max:12000,size:.62})

 // ---------- the message ----------
 let words=null
 const wordMat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,uniforms:{uTime:{value:-1},uClock:{value:0},uH:{value:800},uSize:{value:.2}},
  vertexShader:`attribute vec3 aTo,aColor;attribute float aSeed;uniform float uTime,uClock,uH,uSize;varying vec3 c;varying float a;
   void main(){float f=clamp((uTime-aSeed*1.5)/2.1,0.,1.);float e=1.-pow(1.-f,3.);vec3 from=vec3(0.,2.,7.6);
    vec3 p=mix(from,aTo,e);float s=sin(f*3.1416),w=aSeed*40.+f*7.;p+=vec3(cos(w)*3.2,s*3.,sin(w)*3.2)*s;
    p+=vec3(sin(uClock*.8+aSeed*90.),cos(uClock*.7+aSeed*70.),0.)*.035*f;
    float tw=.68+.32*sin(uClock*(2.+aSeed*3.)+aSeed*400.);a=smoothstep(0.,.06,f)*mix(.4,tw,e);c=mix(vec3(1.,.72,.3),aColor,e);
    vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(1.6,uSize*mix(.75,1.,e)*projectionMatrix[1][1]*uH*.5/-m.z);}`,
  fragmentShader:'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,.1,d);if(k*a<.02)discard;gl_FragColor=vec4(c,k*a);}'})
 function write(tall){
  const lines=tall?['Merry','Christmas,','Dad']:['Merry Christmas,','Dad'],px=130,W=tall?760:1240,H=lines.length*px*1.12|0
  const a=document.createElement('canvas');a.width=W;a.height=H;const c=a.getContext('2d',{willReadFrequently:true})
  c.textAlign='center';c.textBaseline='middle';lines.forEach((s,i)=>{c.font=`${i===lines.length-1?'italic ':''}700 ${i===lines.length-1?px*1.12:px}px Fraunces,Georgia,serif`;c.fillStyle=i===lines.length-1?'#f00':'#fff';c.strokeStyle=c.fillStyle;c.lineWidth=5;c.lineJoin='round';c.strokeText(s,W/2,(i+.52)*px*1.12);c.fillText(s,W/2,(i+.52)*px*1.12)})
  const data=c.getImageData(0,0,W,H).data,to=[],color=[],seeds=[],step=4
  let left=W,right=0
  for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step)if(data[(y*W+x)*4+3]>120){left=Math.min(left,x);right=Math.max(right,x)}
  const view=camera.position.clone();camera.position.copy(shot.pos);camera.lookAt(shot.at);camera.updateMatrixWorld()
  // Fit the words to the open sky above the tree, whatever the shape of the screen.
  const plane=-14,at=y=>{const d=V(0,y,.5).unproject(camera).sub(camera.position);return camera.position.clone().addScaledVector(d,(plane-camera.position.z)/d.z)}
  const depth=camera.position.distanceTo(at(.5)),wide=2*depth*Math.tan(camera.fov*Math.PI/360)*camera.aspect
  const roomy=Math.abs(at(.93).y-at(tall?.42:.4).y),scale=Math.min(wide*.86/(right-left),roomy/H),middle=(at(.93).y+at(tall?.42:.4).y)/2
  camera.position.copy(view)
  for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step){
   const o=(y*W+x)*4;if(data[o+3]<=120)continue
   to.push((x+(rand()-.5)*3-(left+right)/2)*scale,middle+(H/2-y+(rand()-.5)*3)*scale,plane);seeds.push(rand())
   color.push(...(data[o+1]<100?[1,.42,.38]:rand()<.3?[1,.96,.82]:[1,.79,.38]))
  }
  if(words){words.removeFromParent();words.geometry.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(to,3));g.setAttribute('aTo',new T.Float32BufferAttribute(to,3));g.setAttribute('aColor',new T.Float32BufferAttribute(color,3));g.setAttribute('aSeed',new T.Float32BufferAttribute(seeds,1))
  words=new T.Points(g,wordMat);words.frustumCulled=false;words.renderOrder=12;scene.add(words);wordMat.uniforms.uSize.value=scale*step*2.1
 }

 // ---------- camera and timing ----------
 const shot={pos:V(),at:V()},near={pos:V(0,3.3,16),at:V(0,1.5,7.6)},buffer=new T.Vector2()
 let W=0,H=0
 function layout(){
  W=innerWidth;H=innerHeight;const tall=W/H<.95
  renderer.setPixelRatio(look.ratio());renderer.setSize(W,H,false);camera.aspect=W/H
  camera.fov=tall?66:52;camera.updateProjectionMatrix()
  moon.position.set(tall?14:33,tall?28:31,-78)
  shot.pos.set(0,tall?4.4:4,tall?26:23);shot.at.set(0,tall?10.4:8.8,-6);near.pos.z=tall?18.5:15.5
  write(tall)
 }
 const FLY=4.2,OPEN=1.5
 let begin=0,last=0,alive=true,nextShow=0,volley=0,opened=false,ready=false,flash=0,hue='#ffd9a0'
 const shapes=['ball','willow','star','ball','ring','heart','ball'],queue=[]
 function shell(t,x,y,z,opts={}){
  const shape=opts.shape||shapes[volley++%shapes.length],rise=sparks.launch(V(x,y,z),{shape,scale:opts.scale||6.4+Math.random()*2.6,n:340,ground:1,rise:.9})
  window.Carols?.sfx('whistle');window.Carols?.sfx('boom',rise);queue.push(t+rise)
 }
 function frame(ms){
  if(!alive)return
  requestAnimationFrame(frame)
  begin||=ms;const t=(ms-begin)/1000,dt=Math.min(.06,t-last);last=t
  look.pace(ms,false)
  // One continuous move: close on the box, up the beam, then back to see everyone.
  const m=smooth(t,OPEN+.5,OPEN+5.2),lift=Math.sin(smooth(t,OPEN,OPEN+4.6)*Math.PI)
  const wideness=ready?1:m
  camera.position.lerpVectors(near.pos,shot.pos,wideness);camera.position.x=Math.sin(t*.11)*1.5*wideness;camera.position.y+=lift*1.1
  camera.lookAt(mix(near.at.x,shot.at.x,m),mix(near.at.y,shot.at.y,m)+lift*2.4,mix(near.at.z,shot.at.z,m))
  // The lid trembles, then goes.
  if(t<OPEN){const k=t/OPEN;lid.position.y=1.62+Math.abs(Math.sin(t*21))*.06*k;lid.rotation.z=Math.sin(t*33)*.035*k;gift.scale.set(1+Math.sin(t*17)*.012*k,1,1)}
  else{
   if(!opened){opened=true;inside.visible=true;gift.scale.setScalar(1);window.Carols?.sfx('lid');sparks.puff(V(0,2,7.6),{n:220,speed:6,color:'#ffb347',life:1.8,gravity:3})}
   const u=t-OPEN;lid.position.set(-u*2.7,Math.max(.2,1.62+u*8-u*u*5.2),-u*.6);const down=lid.position.y<=.2
   if(down&&!lid.userData.x)lid.userData.x=[lid.position.x,lid.position.z]
   if(lid.userData.x){lid.position.set(lid.userData.x[0],.2,lid.userData.x[1]);lid.rotation.z=0}else lid.rotation.z=u*3.9
  }
  const open=smooth(t,OPEN,OPEN+.7),calm=1-.8*smooth(t,FLY,FLY+3.5)
  beam.material.uniforms.k.value=open*calm;beam.material.uniforms.time.value=t;giftLamp.intensity=open*calm*(17+2*Math.sin(t*7))
  if(open&&Math.random()<dt*26*calm){const a=t*4+Math.random()*2;sparks.spark(V(Math.cos(a)*.8,1.7,7.6+Math.sin(a)*.8),V(Math.cos(a)*.6,4+Math.random()*4,Math.sin(a)*.6),Math.random()<.5?'#ff9d3c':'#ffd36a',t,1.6,-.2,.5)}
  // Lights climb the tree.
  const climb=smooth(t,OPEN+1.6,OPEN+4);lights.forEach(({m,f},i)=>{m.visible=f<climb;m.scale.setScalar(.075+.03*Math.sin(t*3+i*1.9))})
  if(climb>=1&&!top.visible){top.visible=true;window.Carols?.star(9);sparks.burst(V(0,8.5,-3),{scale:2.4,palette:sparks.palettes[0],n:140})}
  top.rotation.y=t*.7;topGlow.material.opacity=top.visible?.75+.15*Math.sin(t*2.4):0;treeLamp.intensity=climb*26
  cars.forEach((g,i)=>{const a=t*.55-i*.262;g.position.set(Math.sin(a)*RAIL,0,Math.cos(a)*RAIL);g.rotation.y=a})
  // Everyone sways to the carol, and cheers when something goes off.
  folk.forEach(({g,arms,p},i)=>{const joy=Math.min(1,flash*1.2)*(opened?1:0),hop=Math.abs(Math.sin(t*5.6+p))*(.05+.3*joy)*smooth(t,OPEN,OPEN+1);g.position.y=hop;g.rotation.z=Math.sin(t*2.8+(i%2)*Math.PI)*.05;arms.forEach((a,k)=>{const d=k?1:-1;a.rotation.z=d*mix(.4,2.65+Math.sin(t*9+p)*.25,joy)})})
  // The show.
  if(t>FLY+1.8&&t>nextShow){
   const wide=camera.aspect<.95?7.5:19,s=volley%2?1:-1
   shell(t,s*(wide*.45+Math.random()*wide*.55),11+Math.random()*8,-19-Math.random()*6)
   nextShow=t+(t<13?.62:1.5)+Math.random()*.7
  }
  while(queue.length&&queue[0]<t){queue.shift();flash=1;hue=['#ffd9a0','#ffb3b3','#b9ffdd','#bcd9ff'][Math.random()*4|0]}
  flash*=Math.exp(-dt*2.1);fire.color.set(hue);fire.intensity=flash*34
  wordMat.uniforms.uTime.value=t-FLY+1.2;wordMat.uniforms.uClock.value=t
  // Sleigh pass, every twenty seconds.
  const s=(t-9)%20/7;sleigh.visible=t>9&&s<1
  if(sleigh.visible){
   sleigh.position.set(mix(-46,52,s),17+Math.sin(s*Math.PI)*9+Math.sin(t*3)*.25,-34);sleigh.rotation.z=.34*Math.cos(s*Math.PI);sleigh.scale.setScalar(1.25)
   for(let k=0;k<2;k++)sparks.spark(sleigh.position.clone().add(V(-3.4+Math.random(),-.6+Math.random()*.6,0)),V(-1.4,-.3+Math.random()*.6,0),k?'#ffd36a':'#fff6d6',t,1.6+Math.random(),.25,.8)
  }
  for(let i=1;i<flakes.length;i+=3){flakes[i]-=dt*(.8+i%7*.11);if(flakes[i]<0)flakes[i]+=24}flakeAttr.needsUpdate=true
  if(!ready&&t>10){ready=true;go.textContent=button;go.classList.add('ready')}
  sky.uniforms.time.value=t
  const h=renderer.getDrawingBufferSize(buffer).y;sparks.update(t,h);wordMat.uniforms.uH.value=h
  renderer.render(scene,camera);look.glow()
 }
 // Tap anywhere in the sky for one more.
 canvas.onpointerdown=e=>{
  if(last<OPEN+2)return
  const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
  const p=ray.ray.at(40,V());shell(last,p.x,Math.max(6,p.y),p.z,{scale:7})
 }
 function close(){
  if(!alive)return
  alive=false;removeEventListener('resize',layout);box.classList.add('leaving')
  setTimeout(()=>{box.close();box.remove();scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose?.()});renderer.dispose();renderer.forceContextLoss()},420)
  onClose?.()
 }
 go.onclick=close;box.addEventListener('cancel',e=>{e.preventDefault();close()})
 addEventListener('resize',layout)
 layout();shadows(renderer,scene,key,{reach:17,center:[0,1,-1],distance:36})
 // Compile everything while the screen is still dark, so the lid never stutters.
 renderer.compile(scene,camera);go.focus({preventScroll:true});requestAnimationFrame(ms=>{box.classList.add('on');frame(ms)})
 window.Carols?.play('finale')
 return {close,get time(){return last},get ready(){return ready}}
}
