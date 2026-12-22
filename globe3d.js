// The snow globe: a 3D Christmas village rendered with three.js (vendored, MIT).
// Lessons, conversations and the gift stay in academy.js and case.js; this file only
// draws the village and turns taps on cabins, the tree and notes into visit() calls.
import * as THREE from './vendor/three.module.min.js'
import {film} from './film.js'
import {secrets} from './globe-secrets.js'
import {cabins} from './cabins.js'

const canvas=$('#globe')
const baseInfo=window.info
window.info=function(){baseInfo();const h=$('#hint');if(h.textContent.includes('walk there'))h.textContent='Tap a cabin in the globe, or pick a guide from the list.';window.snowGlobe?.sync()}
let renderer=null
try{
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 if(!renderer.getContext())renderer=null
}catch{renderer=null}
if(renderer)start()
else{
 document.body.classList.add('flat');$('#nogl').hidden=false;$('#veil').classList.add('gone');info()
 const s=document.createElement('script');s.src='land.js';document.head.append(s)
}

function start(){
const R=10,FLOOR=-3,TAU=Math.PI*2
const coarse=matchMedia('(pointer:coarse)').matches
const lowPower=coarse||Math.min(screen.width,screen.height)<700
const look=film(renderer,{strength:.6,maxRatio:lowPower?1.6:2,onChange:()=>layout()})
renderer.setPixelRatio(look.ratio())
renderer.toneMapping=THREE.ACESFilmicToneMapping
renderer.shadowMap.enabled=true
renderer.shadowMap.type=THREE.PCFSoftShadowMap

const scene=new THREE.Scene()
scene.fog=new THREE.Fog('#1b2c48',52,118)
const camera=new THREE.PerspectiveCamera(36,1,.1,400)

// ---------- small helpers ----------
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o})
function mesh(geo,mat,parent,x=0,y=0,z=0){
 const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true
 parent?.add(m);return m
}
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t
}
let seed=7
const rand=()=>(seed=seed*16807%2147483647)/2147483647
const lerp=(a,b,t)=>a+(b-a)*t
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2
function groundY(x,z){
 const r=Math.hypot(x,z)
 return FLOOR+.07*Math.sin(x*1.3+z*.7)+.06*Math.cos(z*1.7-x*.4)+Math.max(0,r-7.8)**2*.18
}
const at=(r,a)=>[r*Math.sin(a),r*Math.cos(a)]
const deg=d=>d*Math.PI/180
const glowTex=paint(128,128,(g,w)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w)})
const bokehTex=paint(128,128,(g,w)=>{const r=g.createRadialGradient(64,64,0,64,64,62);r.addColorStop(0,'rgba(255,255,255,.55)');r.addColorStop(.82,'rgba(255,255,255,.7)');r.addColorStop(.92,'rgba(255,255,255,.95)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.beginPath();g.arc(64,64,63,0,TAU);g.fill()})
const sparkTex=paint(128,128,(g)=>{g.translate(64,64);const r=g.createRadialGradient(0,0,0,0,0,20);r.addColorStop(0,'#fff');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(-64,-64,128,128);g.fillStyle='#fff';for(let k=0;k<4;k++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(-5,0);g.lineTo(0,-60);g.lineTo(5,0);g.fill()}})
function glow(color,size,parent,x,y,z,opacity=1){
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false}))
 s.scale.setScalar(size);s.position.set(x,y,z);parent.add(s);return s
}

// ---------- themes: one mood per level ----------
const themes=[
 {top:'#10284a',bottom:'#6f97bd',fog:'#47678c',hemi:['#dcebff','#5d6d8c',1.25],key:['#fff0d6',2.6],keyPos:[-14,22,16],rim:['#9fc6ff',1.1],window:.9,lamp:1.4,cabin:2.2,tree:6,exposure:1.05,stars:.12,envI:.85,hearth:30,bokeh:['#ffe7b8','#c4e2ff','#ffd2a6','#ffffff'],env:['#9cc4ec','#ffe6c0']},
 {top:'#24163a',bottom:'#e08a6a',fog:'#7a4a5e',hemi:['#ffd9c6','#5b3d5e',1.0],key:['#ffb071',2.9],keyPos:[18,12,12],rim:['#c58cff',1.3],window:1.5,lamp:2.2,cabin:3.4,tree:8,exposure:1.05,stars:.35,envI:.7,hearth:60,bokeh:['#ffb36b','#ff8f8f','#ffd99e','#f6a1ff'],env:['#f0a37c','#ffcf8a']},
 {top:'#02060f',bottom:'#0f2446',fog:'#0d1c36',hemi:['#7895c9','#120f24',.5],key:['#a9c2ff',1.15],keyPos:[-10,24,-14],rim:['#6fa8ff',1.0],window:2.8,lamp:3.4,cabin:6,tree:14,exposure:1.12,stars:1,envI:.45,hearth:160,bokeh:['#ffcf70','#ff6b6b','#7fd3ff','#9dffb0','#ffffff'],env:['#2a3f70','#ffc26b']}
]

// ---------- backdrop: gradient sky, stars, bokeh lights, aurora ----------
let skyTex
const starGeo=new THREE.BufferGeometry(),starPos=[]
for(let i=0;i<900;i++){const a=rand()*TAU,y=lerp(-.05,1,rand()**.7),r=Math.sqrt(1-y*y);starPos.push(Math.cos(a)*r*180,y*180,Math.sin(a)*r*180)}
starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3))
const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:'#fff4dd',size:1.1,sizeAttenuation:true,transparent:true,depthWrite:false,fog:false}))
scene.add(stars)
const bokeh=[]
for(let i=0;i<90;i++){
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bokehTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}))
 const a=rand()*TAU,r=70+rand()*60
 const h=rand(),size=3+rand()*9
 s.position.set(Math.cos(a)*r,-7+size*.6+h*38,Math.sin(a)*r);s.scale.setScalar(size)
 s.userData={base:.12+rand()*.3,phase:rand()*TAU,speed:.3+rand()*.7,k:i};bokeh.push(s);scene.add(s)
}
const aurora=new THREE.Mesh(new THREE.CylinderGeometry(110,110,80,128,1,true),new THREE.ShaderMaterial({
 transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,fog:false,
 uniforms:{uTime:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float uTime;varying vec2 vUv;
 void main(){float x=vUv.x*24.;float band=.3+.12*sin(x*1.3+uTime*.25)+.1*sin(x*3.1-uTime*.4);
 float d=abs(vUv.y-band);float a=smoothstep(.22,0.,d)*smoothstep(0.,.12,vUv.y)*(.55+.45*sin(x*2.+uTime*.6));
 vec3 c=mix(vec3(.1,1.,.6),vec3(.5,.35,1.),smoothstep(band,band+.25,vUv.y));
 gl_FragColor=vec4(c*a*.55,a*.55);}`
}))
aurora.position.y=4;aurora.rotation.y=Math.PI;scene.add(aurora)

// ---------- lights ----------
const hemi=new THREE.HemisphereLight('#fff','#445',1);scene.add(hemi)
const key=new THREE.DirectionalLight('#fff',2.5)
key.castShadow=true;key.shadow.mapSize.setScalar(lowPower?1024:2048)
Object.assign(key.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:70})
key.shadow.bias=-.0004;key.shadow.normalBias=.03;key.shadow.radius=4
scene.add(key,key.target)
const rim=new THREE.DirectionalLight('#9cf',1);rim.position.set(6,8,-20);scene.add(rim)
const hearth=new THREE.PointLight('#ffae5c',0,70,1.2);hearth.position.set(-8,-2,26);scene.add(hearth)
const pmrem=new THREE.PMREMGenerator(renderer)
let envTarget=null
function environment(t){
 const room=new THREE.Scene()
 room.add(new THREE.Mesh(new THREE.BoxGeometry(40,24,40),new THREE.MeshBasicMaterial({color:t.top,side:THREE.BackSide})))
 const panel=(c,w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;room.add(m)}
 panel(t.env[0],12,8,-10,4,-19.5,0);panel(t.env[1],5,5,19.5,2,6,Math.PI/2);panel(t.env[1],3,3,-19.5,-2,-8,Math.PI/2)
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshBasicMaterial({color:'#2a1a14'}));floor.rotation.x=-Math.PI/2;floor.position.y=-11.9;room.add(floor)
 envTarget?.dispose();envTarget=pmrem.fromScene(room,.04);scene.environment=envTarget.texture
}

// ---------- table and wooden base ----------
const woodTex=paint(512,512,(g,w,h)=>{
 g.fillStyle='#3b2217';g.fillRect(0,0,w,h)
 for(let i=0;i<260;i++){const y=rand()*h;g.strokeStyle=`rgba(${rand()<.5?'20,10,6':'120,70,45'},${.12+rand()*.25})`;g.lineWidth=.6+rand()*2.4;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=32)g.lineTo(x,y+Math.sin(x/70+i)*5+Math.sin(x/23)*1.5);g.stroke()}
 for(let x=0;x<w;x+=128){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,0,2,h)}
})
woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping;woodTex.repeat.set(5,5)
const table=new THREE.Mesh(new THREE.CircleGeometry(160,64),std('#8a6048',{map:woodTex,roughness:.5}))
table.rotation.x=-Math.PI/2;table.rotation.z=.4;table.position.y=-7.6;table.receiveShadow=true;scene.add(table)
const baseTex=woodTex.clone();baseTex.repeat.set(6,1);baseTex.needsUpdate=true
const baseProfile=[[0,-7.6],[11.5,-7.6],[11.65,-7.45],[11.6,-7.2],[11.25,-6.8],[10.95,-5.6],[10.55,-4.3],[10.1,-3.75],[9.95,-3.6]].map(([r,y])=>new THREE.Vector2(r,y))
const base=mesh(new THREE.LatheGeometry(baseProfile,96),std('#7a4630',{map:baseTex,roughness:.38,metalness:.05,side:THREE.DoubleSide}),scene)
const brass=std('#d6aa5c',{metalness:1,roughness:.28})
mesh(new THREE.CylinderGeometry(9.82,10.02,1.2,96,1,true),brass,scene,0,-3,0)
mesh(new THREE.TorusGeometry(10.6,.09,8,128),brass,scene,0,-4.32,0).rotation.x=Math.PI/2
mesh(new THREE.TorusGeometry(11.42,.12,8,128),brass,scene,0,-7.05,0).rotation.x=Math.PI/2
const plaqueTex=paint(1024,170,(g,w,h)=>{
 const grd=g.createLinearGradient(0,0,0,h);grd.addColorStop(0,'#e8c27a');grd.addColorStop(.5,'#b98a3e');grd.addColorStop(1,'#e2b86c');g.fillStyle=grd;g.fillRect(0,0,w,h)
 g.strokeStyle='#6d4a1d';g.lineWidth=5;g.strokeRect(12,12,w-24,h-24)
 g.fillStyle='#3d260c';g.textAlign='center';g.textBaseline='middle';g.font='italic 64px Georgia,serif';g.fillText('For Dad  ✦  Christmas 2026',w/2,h/2+4)
})
const plaque=mesh(new THREE.CylinderGeometry(10.83,11.07,1.05,48,1,true,-.42,.84),std('#fff',{map:plaqueTex,metalness:.65,roughness:.35}),scene,0,-5.5,0)

// ---------- snowy ground inside the globe ----------
const S=1024,toC=(x,z)=>[(x/20+.5)*S,(.5-z/20)*S],wpx=v=>v/20*S
const guideAngle=i=>deg(30+i*60),CABIN_R=6.1,GUIDE_R=4.45
const lampSpots=[60,120,180,240,300].map(d=>at(5.25,deg(d))).concat([[-1.05,7.6],[1.05,7.6]])
const pond={a:deg(120),r:7.05,size:1.15},snowmanSpot=at(7,deg(180)),sledSpot=at(7.1,deg(242))
const noteSpots=[at(8.15,deg(190)),at(6.9,deg(62)),at(6.15,deg(258))]
const groundTex=paint(S,S,(g)=>{
 g.fillStyle='#eef3fa';g.fillRect(0,0,S,S)
 for(let i=0;i<5000;i++){const[x,y]=[rand()*S,rand()*S];g.fillStyle=rand()<.5?'rgba(190,210,235,.35)':'rgba(255,255,255,.8)';g.fillRect(x,y,1+rand()*2,1+rand()*2)}
 const path='rgba(226,206,178,.9)',[cx,cy]=toC(0,0)
 g.lineCap='round';g.strokeStyle=path;g.lineWidth=wpx(.95);g.beginPath();g.arc(cx,cy,wpx(GUIDE_R),0,TAU);g.stroke()
 const line=(a,b,w)=>{g.lineWidth=wpx(w);g.beginPath();g.moveTo(...toC(...a));g.lineTo(...toC(...b));g.stroke()}
 line([0,2.3],[0,9.6],.9)
 for(let i=0;i<6;i++)line(at(GUIDE_R,guideAngle(i)),at(CABIN_R-1.2,guideAngle(i)),.7)
 for(let i=0;i<400;i++){const a=rand()*TAU,r=GUIDE_R+(rand()-.5)*.6;const[x,y]=toC(...at(r,a));g.fillStyle='rgba(160,128,98,.28)';g.beginPath();g.ellipse(x,y,2.2,3.4,a,0,TAU);g.fill()}
 for(const[x,z]of lampSpots){const[px,py]=toC(x,z),r=g.createRadialGradient(px,py,0,px,py,wpx(1.6));r.addColorStop(0,'rgba(255,196,110,.55)');r.addColorStop(1,'rgba(255,196,110,0)');g.fillStyle=r;g.fillRect(px-80,py-80,160,160)}
 const[rx,ry]=toC(0,0),rr=g.createRadialGradient(rx,ry,wpx(7.6),rx,ry,wpx(9.8));rr.addColorStop(0,'rgba(120,150,200,0)');rr.addColorStop(1,'rgba(120,150,200,.35)');g.fillStyle=rr;g.fillRect(0,0,S,S)
})
{
 const rings=44,segs=140,pos=[],uv=[],idx=[]
 pos.push(0,groundY(0,0),0);uv.push(.5,.5)
 for(let i=1;i<=rings;i++){const r=9.72*(i/rings)**.8;for(let j=0;j<segs;j++){const a=j/segs*TAU,x=r*Math.sin(a),z=r*Math.cos(a);pos.push(x,groundY(x,z),z);uv.push(x/20+.5,z/20+.5)}}
 const v=(i,j)=>1+(i-1)*segs+j%segs
 for(let j=0;j<segs;j++)idx.push(0,v(1,j),v(1,j+1))
 for(let i=1;i<rings;i++)for(let j=0;j<segs;j++){const a=v(i,j),b=v(i,j+1),c=v(i+1,j),d=v(i+1,j+1);idx.push(a,c,b,b,c,d)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 const ground=new THREE.Mesh(geo,std('#ffffff',{map:groundTex,roughness:.92}));ground.receiveShadow=true;scene.add(ground)
}
// Glitter that catches the light on the snow.
const glitter=(()=>{
 const p=[],s=[]
 for(let i=0;i<(lowPower?700:1400);i++){const r=Math.sqrt(rand())*9.3,a=rand()*TAU,[x,z]=at(r,a);p.push(x,groundY(x,z)+.03,z);s.push(rand())}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('aSeed',new THREE.Float32BufferAttribute(s,1))
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:{value:0},uPixel:{value:500}},
  vertexShader:`attribute float aSeed;uniform float uTime,uPixel;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vA=pow(max(0.,sin(uTime*1.7+aSeed*80.)),14.);gl_PointSize=min(14.,.09*uPixel/-mv.z);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying float vA;void main(){vec2 d=abs(gl_PointCoord-.5);float s=max(0.,1.-(d.x+d.y)*2.2)+max(0.,1.-length(d)*6.);gl_FragColor=vec4(vec3(1.,.97,.9)*s*vA,s*vA);}`})
 const pts=new THREE.Points(geo,mat);scene.add(pts);return mat
})()

// ---------- shared materials ----------
const snowMat=std('#f7fbff',{roughness:.75})
const windowMat=std('#3a2410',{emissive:'#ffb347',emissiveIntensity:1,roughness:.4})
const lanternMat=std('#3a2410',{emissive:'#ffc16b',emissiveIntensity:1.5})
const darkWood=std('#4b2c22'),trim=std('#fff3df'),iron=std('#2b3140',{metalness:.6,roughness:.45})
const iceMat=new THREE.MeshStandardMaterial({color:'#dff2ff',roughness:.15,metalness:.1,transparent:true,opacity:.85})
const bulbMats=['#ffd36a','#ff5a5a','#66e0a8','#7cc8ff'].map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:2.2}))
const logTex=paint(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){const grd=g.createLinearGradient(0,y,0,y+32);grd.addColorStop(0,'#9a9a9a');grd.addColorStop(.25,'#fff');grd.addColorStop(.85,'#d8d8d8');grd.addColorStop(1,'#6a6a6a');g.fillStyle=grd;g.fillRect(0,y,w,32)}for(let i=0;i<40;i++){g.fillStyle='rgba(80,50,30,.25)';g.beginPath();g.ellipse(rand()*w,rand()*h,6+rand()*10,1.2,0,0,TAU);g.fill()}})
logTex.wrapS=logTex.wrapT=THREE.RepeatWrapping
const wallColors=['#a35d3f','#b8794e','#8e4c38','#a8754f','#86503c','#b98a5e']
const roofColors=['#b23a35','#5b49a6','#1a735f','#2d5fa6','#a3356b','#1d6984']

// ---------- village pieces ----------
const pickables=[],guides=[],lamps=[]
const doorwayTex=paint(64,112,(g,w,h)=>{const r=g.createRadialGradient(32,70,4,32,60,70);r.addColorStop(0,'#fff6cf');r.addColorStop(.45,'#ffca6e');r.addColorStop(1,'#c9601f');g.fillStyle=r;g.fillRect(0,0,w,h)})
const spillTex=paint(128,128,(g,w,h)=>{const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#ffcf80');f.addColorStop(.5,'rgba(255,170,80,.35)');f.addColorStop(1,'rgba(255,150,60,0)');g.filter='blur(5px)';g.fillStyle=f;g.beginPath();g.moveTo(w*.38,0);g.lineTo(w*.62,0);g.lineTo(w*.92,h);g.lineTo(w*.08,h);g.fill()})
function pickable(obj,pick){obj.userData.pick=pick;pickables.push(obj);return obj}
function cabin(i){
 const g=new THREE.Group(),wall=std('#a35d3f',{map:logTex}),roof=std('#b23a35',{roughness:.7})
 mesh(new THREE.BoxGeometry(2.5,1.6,2.1),wall,g,0,.8,0)
 const tri=new THREE.Shape();tri.moveTo(-1.25,0);tri.lineTo(1.25,0);tri.lineTo(0,1.05);tri.closePath()
 const gable=new THREE.ExtrudeGeometry(tri,{depth:2.1,bevelEnabled:false});gable.translate(0,0,-1.05)
 mesh(gable,wall,g,0,1.6,0)
 const angle=Math.atan2(1.05,1.25),len=1.6/Math.cos(angle),apex=2.65
 for(const s of[-1,1]){
  const cx=s*len/2*Math.cos(angle),cy=apex-len/2*Math.sin(angle)+.06
  const p=mesh(new THREE.BoxGeometry(len,.14,2.55),roof,g,cx,cy,0);p.rotation.z=-s*angle
  const n=[s*Math.sin(angle),Math.cos(angle)]
  const c=mesh(new THREE.BoxGeometry(len*.97,.17,2.48),snowMat,g,cx+n[0]*.14,cy+n[1]*.14,0);c.rotation.z=-s*angle
  for(let k=0;k<7;k++){const ic=mesh(new THREE.ConeGeometry(.05,.18+((k*37+i*11)%5)*.05,5),iceMat,g,s*1.38,1.42,-1.1+k*.37);ic.rotation.x=Math.PI;ic.castShadow=false}
 }
 const flue=[mesh(new THREE.BoxGeometry(.38,.95,.38),std('#7c3b33'),g,.62,2.5,-.45),mesh(new THREE.BoxGeometry(.5,.12,.5),snowMat,g,.62,3.0,-.45)]
 // The door swings out on its hinge, and lamplight spills over the step.
 const door=new THREE.Group();door.position.set(-.31,0,1.06);g.add(door)
 mesh(new THREE.BoxGeometry(.62,1.05,.08),std('#4a2a3a'),door,.31,.53,0)
 mesh(new THREE.SphereGeometry(.04,8,6),brass,door,.51,.5,.05)
 mesh(new THREE.TorusGeometry(.16,.06,8,18),std('#1f6b3a'),door,.31,.74,.06)
 mesh(new THREE.SphereGeometry(.05,8,6),std('#d92b3a'),door,.31,.6,.11)
 const inside=new THREE.Mesh(new THREE.PlaneGeometry(.58,1.02),new THREE.MeshBasicMaterial({map:doorwayTex,toneMapped:false}));inside.position.set(0,.53,1.056);inside.visible=false;g.add(inside)
 const spill=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.7),new THREE.MeshBasicMaterial({map:spillTex,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));spill.rotation.x=-Math.PI/2;spill.position.set(0,.16,2.42);spill.visible=false;g.add(spill)
 mesh(new THREE.BoxGeometry(1,.12,.45),trim,g,0,.06,1.28)
 const win=(x,y,z,ry,w=.46)=>{
  const m=mesh(new THREE.BoxGeometry(w,w,.05),windowMat,g,x,y,z);m.rotation.y=ry;m.castShadow=false
  const f1=mesh(new THREE.BoxGeometry(w+.1,.06,.07),trim,g,x,y-w/2-.02,z);f1.rotation.y=ry
  const f2=mesh(new THREE.BoxGeometry(.04,w,.07),darkWood,g,x,y,z);f2.rotation.y=ry
  const f3=mesh(new THREE.BoxGeometry(w,.04,.07),darkWood,g,x,y,z);f3.rotation.y=ry
  const snow=mesh(new THREE.BoxGeometry(w+.1,.05,.12),snowMat,g,x,y-w/2+.02,z);snow.rotation.y=ry
 }
 win(-.78,.95,1.06,0);win(.78,.95,1.06,0)
 for(const s of[-1,1])for(const z of[-.45,.45])win(s*1.26,.95,z,Math.PI/2)
 win(0,2.02,1.06,0,.34)
 const glows=[glow('#ffb757',1.3,g,-.78,.95,1.2,.55),glow('#ffb757',1.3,g,.78,.95,1.2,.55),glow('#ffb757',.9,g,0,2.02,1.2,.45)]
 const bulbs=new THREE.Group();g.add(bulbs)
 const bulb=(x,y,z,k)=>mesh(new THREE.SphereGeometry(.06,8,6),bulbMats[k%4],bulbs,x,y,z).castShadow=false
 for(let k=0;k<9;k++){const t=k/8;bulb(-1.52*(1-t),1.44+(apex-1.44)*t+.12,1.32,k);bulb(1.52*(1-t),1.44+(apex-1.44)*t+.12,1.32,k+2)}
 for(let k=0;k<8;k++){bulb(-1.5,1.4,-1.1+k*.32,k+1);bulb(1.5,1.4,-1.1+k*.32,k+3)}
 const light=new THREE.PointLight('#ffb35c',2,5,1.6);light.position.set(0,1.3,1.8);g.add(light)
 return {g,wall,roof,bulbs,light,glows,flue,door,inside,spill,open:0,chimney:new THREE.Vector3(.62,3.05,-.45)}
}
function villager(i,scale=1.15){
 const g=new THREE.Group(),coat=std(coats[i],{roughness:.9}),skin=std(skins[i],{roughness:.65}),hair=std(hairs[i]),white=std('#fff8ec')
 for(const s of[-1,1])mesh(new THREE.CylinderGeometry(.1,.12,.26,10),std('#2c2a3a'),g,s*.14,.13,0)
 mesh(new THREE.LatheGeometry([[0,.2],[.43,.22],[.4,.45],[.31,.82],[.2,1.0],[0,1.02]].map(([x,y])=>new THREE.Vector2(x,y)),20),coat,g)
 for(let k=0;k<3;k++)mesh(new THREE.SphereGeometry(.035,8,6),white,g,0,.4+k*.18,.4-k*.045)
 const scarf=mesh(new THREE.TorusGeometry(.2,.075,8,18),std(i%2?'#ffd36a':'#fff8ec'),g,0,1.0,0);scarf.rotation.x=Math.PI/2
 const head=new THREE.Group();head.position.y=1.3;g.add(head)
 mesh(new THREE.SphereGeometry(.3,24,16),skin,head)
 mesh(new THREE.SphereGeometry(.31,20,12,0,TAU,0,1.7),hair,head,0,.02,-.04)
 for(const s of[-1,1]){mesh(new THREE.SphereGeometry(.036,8,6),std('#1c1b2c'),head,s*.1,.03,.27);mesh(new THREE.SphereGeometry(.055,8,6),std('#f29a8a'),head,s*.17,-.06,.23)}
 mesh(new THREE.SphereGeometry(.045,8,6),std(skins[i]),head,0,-.02,.3)
 const hat=new THREE.Group();hat.position.y=.12;hat.rotation.z=-.12;head.add(hat)
 mesh(new THREE.ConeGeometry(.29,.6,18),coat,hat,0,.32,0)
 mesh(new THREE.TorusGeometry(.27,.07,8,20),white,hat,0,.03,0).rotation.x=Math.PI/2
 mesh(new THREE.SphereGeometry(.1,10,8),white,hat,.04,.64,0)
 const arm=s=>{const p=new THREE.Group();p.position.set(s*.3,.86,0);g.add(p);const a=mesh(new THREE.CapsuleGeometry(.085,.36,4,8),coat,p,0,-.24,0);mesh(new THREE.SphereGeometry(.095,10,8),white,p,0,-.5,0);p.rotation.z=s*.38;return p}
 const left=arm(-1),right=arm(1)
 g.scale.setScalar(scale)
 return {g,head,hat,left,right}
}
function marker(){
 const c=document.createElement('canvas');c.width=360;c.height=128
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false}))
 s.renderOrder=20;s.center.set(.5,0);s.userData={c,tex,key:''};return s
}
function drawMarker(s,title,sub,state){
 const keyStr=title+sub+state;if(s.userData.key===keyStr)return;s.userData.key=keyStr
 const g=s.userData.c.getContext('2d'),w=360,h=128;g.clearRect(0,0,w,h)
 g.font='bold 34px Georgia,serif';const tw=Math.max(g.measureText(title).width,(g.font='600 22px system-ui,sans-serif',g.measureText(sub).width))
 const bw=Math.min(w-8,tw+112),x=(w-bw)/2
 g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=10;g.shadowOffsetY=3
 g.fillStyle=state==='done'?'rgba(18,52,58,.92)':'rgba(255,248,233,.96)';g.beginPath();g.roundRect(x,8,bw,88,44);g.fill()
 g.shadowColor='transparent';g.beginPath();g.moveTo(w/2-12,94);g.lineTo(w/2,114);g.lineTo(w/2+12,94);g.fill()
 g.fillStyle=state==='done'?'#6ae2ab':'#ffce52';g.beginPath();g.arc(x+46,52,30,0,TAU);g.fill()
 g.fillStyle='#20213e';g.strokeStyle='#20213e';g.lineWidth=7;g.lineCap='round';g.lineJoin='round'
 if(state==='done'){g.beginPath();g.moveTo(x+33,52);g.lineTo(x+43,63);g.lineTo(x+60,40);g.stroke()}
 else if(state==='gift'){g.fillStyle='#cd2748';g.fillRect(x+28,42,36,28);g.fillStyle='#20213e';g.fillRect(x+43,42,6,28);g.fillRect(x+28,52,36,5)}
 else{g.font='bold 44px Georgia,serif';g.textAlign='center';g.fillText('!',x+46,68)}
 g.textAlign='left';g.fillStyle=state==='done'?'#e8fff4':'#162f45';g.font='bold 34px Georgia,serif';g.fillText(title,x+88,48,bw-106)
 g.font='600 22px system-ui,sans-serif';g.fillStyle=state==='done'?'#9fdcc4':'#655132';g.fillText(sub,x+88,80,bw-106)
 s.userData.tex.needsUpdate=true;s.userData.aspect=1
}

// Six cabins with a guide at each door.
const chimneys=[]
for(let i=0;i<6;i++){
 const a=guideAngle(i),[x,z]=at(CABIN_R,a),c=cabin(i)
 c.g.position.set(x,groundY(x,z)-.05,z);c.g.lookAt(0,c.g.position.y,0);scene.add(c.g)
 c.g.updateMatrixWorld();chimneys.push(c.chimney.clone().applyMatrix4(c.g.matrixWorld))
 const [vx,vz]=at(GUIDE_R+.15,a),v=villager(i)
 v.g.position.set(vx,groundY(vx,vz),vz);v.g.lookAt(0,v.g.position.y,0);scene.add(v.g)
 const m=marker();m.position.set(vx,groundY(vx,vz)+2.55,vz);scene.add(m)
 pickable(c.g,{type:'guide',i});pickable(v.g,{type:'guide',i});pickable(m,{type:'guide',i})
 for(const o of c.flue)o.userData.pick={type:'secret',id:'chimney',arg:i}
 guides.push({...c,v,m,a,phase:i*1.3,home:new THREE.Vector3(x,groundY(x,z),z),spot:new THREE.Vector3(vx,groundY(vx,vz),vz)})
}

// The great tree.
const tree=new THREE.Group();tree.position.set(0,groundY(0,0),0);scene.add(tree)
pickable(tree,{type:'tree'})
mesh(new THREE.CylinderGeometry(.24,.36,.9,12),std('#5a3322'),tree,0,.45,0)
const needle=std('#1c5a44',{roughness:.8,flatShading:true}),twinkles=[]
for(let k=0;k<5;k++){
 const r=2.15-k*.38,h=1.65-k*.08,y=1.15+k*.92
 const cone=new THREE.ConeGeometry(r,h,22,3);const p=cone.attributes.position
 for(let n=0;n<p.count;n++){if(p.getY(n)<h/2-.01){const j=1+(Math.sin(n*12.9898)*43758.5453%1)*.1;p.setX(n,p.getX(n)*j);p.setZ(n,p.getZ(n)*j)}}
 cone.computeVertexNormals();mesh(cone,needle,tree,0,y,0)
 mesh(new THREE.ConeGeometry(r*.6,h*.5,22),snowMat,tree,0,y+h*.27,0)
 for(let n=0;n<9-k;n++){const a=n/(9-k)*TAU+k,f=.25+(n%3)*.2,rr=r*(1-f)*.98+.05,oy=y-h/2+f*h
  const o=mesh(new THREE.SphereGeometry(.1,14,10),new THREE.MeshStandardMaterial({color:['#d9283c','#f2c14e','#3f7fe0','#e8e8f0'][(n+k)%4],metalness:.7,roughness:.2}),tree,Math.sin(a)*rr,oy,Math.cos(a)*rr);o.castShadow=false}
}
for(let n=0;n<90;n++){const t=n/90,y=.6+t*4.7,rr=(2.05-t*1.95)*1.0+.04,a=t*TAU*6.5
 const b=mesh(new THREE.SphereGeometry(.05,8,6),bulbMats[n%4],tree,Math.sin(a)*rr,y,Math.cos(a)*rr);b.castShadow=false;twinkles.push(b)}
const starShape=new THREE.Shape()
for(let k=0;k<10;k++){const a=k/10*TAU,r=k%2?.2:.48;k?starShape.lineTo(Math.sin(a)*r,Math.cos(a)*r):starShape.moveTo(0,r)}
const starGeom=new THREE.ExtrudeGeometry(starShape,{depth:.1,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2});starGeom.center()
const starMat=std('#ffd25c',{emissive:'#ffc23a',emissiveIntensity:.6,metalness:.6,roughness:.3})
const star=mesh(starGeom,starMat,tree,0,5.95,0)
const starGlow=glow('#ffd77a',3,tree,0,5.95,0,.6)
const treeLight=new THREE.PointLight('#ffbf6b',8,9,1.4);treeLight.position.set(0,2.6,0);tree.add(treeLight)
const treeSign=marker();treeSign.position.set(0,groundY(0,0)+6.75,0);scene.add(treeSign);pickable(treeSign,{type:'tree'})

// The present appears under the tree once Level 3 is complete.
const GIFT_Z=3.15,gift=new THREE.Group();gift.position.set(0,groundY(0,GIFT_Z),GIFT_Z);gift.scale.setScalar(1.15);scene.add(gift);pickable(gift,{type:'tree'})
{const red=std('#cf2a45',{roughness:.5}),gold=std('#f4c552',{metalness:.7,roughness:.3})
 mesh(new THREE.BoxGeometry(.95,.72,.95),red,gift,0,.36,0)
 mesh(new THREE.BoxGeometry(.98,.74,.18),gold,gift,0,.36,0);mesh(new THREE.BoxGeometry(.18,.74,.98),gold,gift,0,.36,0)
 for(const s of[-1,1]){const b=mesh(new THREE.TorusGeometry(.17,.055,8,16),gold,gift,s*.15,.82,0);b.rotation.set(0,Math.PI/2,s*.6)}
 glow('#ffd77a',2.4,gift,0,.5,0,.5)}

// Lamp posts with warm light pools.
for(const[x,z]of lampSpots){
 const l=new THREE.Group();l.position.set(x,groundY(x,z),z);scene.add(l)
 mesh(new THREE.CylinderGeometry(.09,.13,.18,10),iron,l,0,.09,0)
 mesh(new THREE.CylinderGeometry(.045,.06,1.75,8),iron,l,0,.95,0)
 const lan=mesh(new THREE.BoxGeometry(.26,.34,.26),lanternMat.clone(),l,0,1.98,0);lan.castShadow=false;pickable(lan,{type:'secret',id:'lamps',arg:lamps.length})
 const cap=mesh(new THREE.ConeGeometry(.24,.2,4),iron,l,0,2.25,0);cap.rotation.y=Math.PI/4
 mesh(new THREE.SphereGeometry(.12,10,6,0,TAU,0,1.4),snowMat,l,0,2.31,0)
 mesh(new THREE.TorusGeometry(.1,.035,6,12),std('#1f6b3a'),l,0,1.6,.05)
 const halo=glow('#ffc477',1.7,l,0,1.98,0,.75)
 lamps.push({lit:1,position:new THREE.Vector3(x,groundY(x,z)+1.98,z),show(){const k=themes[level-1].lamp;lan.material.emissiveIntensity=k*this.lit;halo.material.opacity=Math.min(1,.35+k*.2)*this.lit}})
}

// Frozen pond with a skater.
const [pdx,pdz]=at(pond.r,pond.a)
const pondY=Math.max(...[0,1,2,3,4,5].map(k=>groundY(pdx+Math.sin(k)*1.1,pdz+Math.cos(k)*1.1)))+.03
const ice=mesh(new THREE.CylinderGeometry(pond.size,pond.size,.3,40),std('#cfe9f7',{roughness:.06,metalness:.25}),scene,pdx,pondY-.15,pdz)
const pondRim=mesh(new THREE.TorusGeometry(pond.size,.13,8,40),snowMat,scene,pdx,pondY,pdz);pondRim.rotation.x=Math.PI/2;pondRim.scale.z=.5
const skater=villager(6,.5);scene.add(skater.g);pickable(skater.g,{type:'secret',id:'skater'});pickable(ice,{type:'secret',id:'skater'})

// Snowman.
const snowman=new THREE.Group();snowman.position.set(snowmanSpot[0],groundY(...snowmanSpot),snowmanSpot[1]);snowman.lookAt(0,snowman.position.y,0);scene.add(snowman);pickable(snowman,{type:'secret',id:'snowman'})
const snowHead=new THREE.Group(),snowHat=new THREE.Group(),snowArms=[];snowHead.position.y=1.68;snowHat.position.y=1.93;snowman.add(snowHead,snowHat)
{mesh(new THREE.SphereGeometry(.55,20,14),snowMat,snowman,0,.45,0);mesh(new THREE.SphereGeometry(.4,20,14),snowMat,snowman,0,1.15,0);mesh(new THREE.SphereGeometry(.29,20,14),snowMat,snowHead)
 const coal=std('#1d1d24'),bark=std('#5a3322');for(const s of[-1,1])mesh(new THREE.SphereGeometry(.035,8,6),coal,snowHead,s*.1,.07,.26)
 for(let k=0;k<3;k++)mesh(new THREE.SphereGeometry(.04,8,6),coal,snowman,0,1.0+k*.15,.38-k*.02)
 const nose=mesh(new THREE.ConeGeometry(.05,.26,10),std('#f07c22'),snowHead,0,0,.38);nose.rotation.x=Math.PI/2
 mesh(new THREE.CylinderGeometry(.22,.22,.04,18),coal,snowHat);mesh(new THREE.CylinderGeometry(.16,.17,.32,18),coal,snowHat,0,.17,0)
 mesh(new THREE.CylinderGeometry(.165,.165,.07,18),std('#c42a3a'),snowHat,0,.07,0)
 const sc=mesh(new THREE.TorusGeometry(.28,.07,8,18),std('#c42a3a'),snowman,0,1.43,0);sc.rotation.x=Math.PI/2
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.27,1.1,0);p.rotation.z=-s;snowman.add(p);snowArms.push(p);mesh(new THREE.CylinderGeometry(.025,.03,.8,5),bark,p,0,.4,0);for(const f of[-1,1])mesh(new THREE.CylinderGeometry(.014,.018,.2,4),bark,p,f*.05,.8,0).rotation.z=-f*.6}}

// Sled with presents.
const sled=new THREE.Group();sled.position.set(sledSpot[0],groundY(...sledSpot)+.05,sledSpot[1]);sled.rotation.y=deg(200);scene.add(sled);pickable(sled,{type:'secret',id:'sled'})
{const red=std('#b8323a',{roughness:.5});mesh(new THREE.BoxGeometry(.8,.1,1.5),red,sled,0,.28,0)
 for(const s of[-1,1]){mesh(new THREE.BoxGeometry(.06,.05,1.6),brass,sled,s*.34,.03,0);mesh(new THREE.TorusGeometry(.13,.03,6,10,Math.PI),brass,sled,s*.34,.13,.8).rotation.y=Math.PI/2
  for(const z of[-.45,.45])mesh(new THREE.BoxGeometry(.05,.24,.05),brass,sled,s*.34,.15,z)}
 const box=(w,h,c,rb,x,y,z)=>{const b=mesh(new THREE.BoxGeometry(w,h,w),std(c),sled,x,y,z);mesh(new THREE.BoxGeometry(w+.02,h+.02,.06),std(rb),sled,x,y,z);mesh(new THREE.BoxGeometry(.06,h+.02,w+.02),std(rb),sled,x,y,z);return b}
 box(.42,.32,'#2f6fbf','#ffd36a',0,.5,-.3);box(.34,.3,'#1d7a5a','#fff3df',.05,.48,.3);box(.26,.24,'#ffd36a','#cf2a45',0,.78,-.28)}

// Pines around the edge, instanced for speed.
const pines={parts:[],spots:[]}
{
 const tiers=[[.95,1.25,.95],[.74,1.05,1.55],[.5,.85,2.1]],spots=pines.spots
 const blocked=[...guides.map(g=>[g.home.x,g.home.z,2.3]),...lampSpots.map(([x,z])=>[x,z,.8]),[pdx,pdz,1.9],[...snowmanSpot,1.2],[...sledSpot,1.3],...noteSpots.map(([x,z])=>[x,z,.9])]
 for(let tries=0;spots.length<34&&tries<4000;tries++){
  const s=.6+rand()*.75,r=lerp(6.6,9.25-.98*s,rand()),a=rand()*TAU,[x,z]=at(r,a)
  if(Math.abs(Math.atan2(x,z))<.18)continue
  if(blocked.some(([bx,bz,d])=>Math.hypot(bx-x,bz-z)<d+s*.5))continue
  if(spots.some(p=>Math.hypot(p[0]-x,p[1]-z)<(p[2]+s)*.75))continue
  spots.push([x,z,s])
 }
 const green=std('#1b4d40',{flatShading:true}),parts=[[new THREE.CylinderGeometry(.11,.15,.5,6),std('#4a2c1e'),.25]]
 for(const[r,h,y]of tiers){parts.push([new THREE.ConeGeometry(r,h,9),green,y]);parts.push([new THREE.ConeGeometry(r*.58,h*.46,9),snowMat,y+h*.28])}
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler()
 for(const[geo,mat,y]of parts){
  const inst=new THREE.InstancedMesh(geo,mat,spots.length);inst.castShadow=inst.receiveShadow=true
  spots.forEach(([x,z,s],k)=>{q.setFromEuler(e.set(0,k*2.4,0));m.compose(new THREE.Vector3(x,groundY(x,z)+y*s,z),q,new THREE.Vector3(s,s,s));inst.setMatrixAt(k,m)})
  inst.userData.y=y;pines.parts.push(inst);scene.add(inst)
 }
}

// The Christmas letter. It stays out of sight until all the secrets are found.
const envelopeTex=paint(256,180,(g,w,h)=>{g.fillStyle='#fff8ec';g.fillRect(0,0,w,h);g.strokeStyle='#b58759';g.lineWidth=6;g.beginPath();g.moveTo(6,8);g.lineTo(w/2,h*.6);g.lineTo(w-6,8);g.stroke();g.strokeRect(4,4,w-8,h-8)})
const envelopes=noteSpots.map(([x,z],n)=>{
 const e=new THREE.Group();e.position.set(x,groundY(x,z),z);scene.add(e)
 const body=new THREE.Group();e.add(body)
 const paper=std('#fff8ec'),face=std('#fff',{map:envelopeTex})
 mesh(new THREE.BoxGeometry(.62,.44,.04),[paper,paper,paper,paper,face,paper],body)
 const seal=mesh(new THREE.CylinderGeometry(.075,.075,.03,14),std('#cd2748',{roughness:.4}),body,0,.02,.035);seal.rotation.x=Math.PI/2
 const sparkle=new THREE.Sprite(new THREE.SpriteMaterial({map:sparkTex,color:'#ffe9a8',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}))
 sparkle.scale.setScalar(.9);e.add(sparkle)
 e.scale.setScalar(1.65);if(n===0)pickable(e,{type:'note',n});else e.visible=false
 return {e,body,seal,sparkle,phase:n*2.1}
})

// ---------- particles: falling snow, chimney smoke, confetti ----------
const snow=(()=>{
 const n=lowPower?1600:3200,p=[],s=[]
 for(let i=0;i<n;i++){let x,y,z;do{x=(rand()*2-1)*9.6;y=lerp(-2.9,9.7,rand());z=(rand()*2-1)*9.6}while(x*x+z*z>92);p.push(x,y,z);s.push(rand())}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('aSeed',new THREE.Float32BufferAttribute(s,1))
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uSwirl:{value:0},uLift:{value:0},uPixel:{value:500},uSpeed:{value:reduce?.15:1},uTint:{value:new THREE.Color('#fff')}},
  vertexShader:`attribute float aSeed;uniform float uTime,uSwirl,uLift,uPixel,uSpeed;varying float vA;
  void main(){vec3 p=position;float t=uTime*uSpeed;
   p.y=-2.9+mod(p.y+2.9-t*(.22+aSeed*.32)+uLift*(.6+aSeed)*sin(aSeed*31.),12.6);
   p.x+=sin(t*.7+aSeed*40.)*.18;p.z+=cos(t*.6+aSeed*29.)*.18;
   float a=uSwirl*(1.25-length(p.xz)/10.)*(.6+aSeed*.8);float c=cos(a),s=sin(a);p.xz=mat2(c,-s,s,c)*p.xz;
   vA=step(length(p),9.55)*smoothstep(-2.95,-2.2,p.y);
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(26.,(.05+aSeed*.06)*uPixel/-mv.z);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 uTint;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.1,d)*vA*.95;if(a<.01)discard;gl_FragColor=vec4(uTint,a);}`})
 const pts=new THREE.Points(geo,mat);pts.renderOrder=6;pts.frustumCulled=false;scene.add(pts);return mat
})()
const smoke=(()=>{
 const p=[],b=[],ph=[]
 chimneys.forEach(c=>{for(let k=0;k<26;k++){p.push(0,0,0);b.push(c.x,c.y,c.z);ph.push(k/26+rand()*.03)}})
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('aBase',new THREE.Float32BufferAttribute(b,3));geo.setAttribute('aPhase',new THREE.Float32BufferAttribute(ph,1))
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uPixel:{value:500},uTint:{value:new THREE.Color('#dfe6f2')}},
  vertexShader:`attribute vec3 aBase;attribute float aPhase;uniform float uTime,uPixel;varying float vA;
  void main(){float t=fract(uTime*.09+aPhase);vec3 p=aBase+vec3(sin(t*5.+aPhase*30.)*.3*t-t*aBase.x*.05,t*3.,cos(t*4.+aPhase*20.)*.3*t-t*aBase.z*.05);
   vA=smoothstep(0.,.1,t)*(1.-t)*.5;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(160.,(.25+1.1*t)*uPixel/-mv.z);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 uTint;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d)*vA;if(a<.01)discard;gl_FragColor=vec4(uTint,a);}`})
 const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);return mat
})()
const confetti=(()=>{
 const n=160,geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3),col=new Float32Array(n*3),vel=[]
 const palette=['#ffd36a','#ff5a6a','#6ae2ab','#7cc8ff','#ffffff'].map(c=>new THREE.Color(c))
 for(let i=0;i<n;i++){palette[i%5].toArray(col,i*3);vel.push(new THREE.Vector3())}
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3))
 const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:.22,map:glowTex,vertexColors:true,transparent:true,depthWrite:false}))
 pts.visible=false;pts.frustumCulled=false;scene.add(pts)
 let t0=-1
 return {burst(time,origin){t0=time;pts.visible=true;for(let i=0;i<n;i++){origin.toArray(pos,i*3);const a=rand()*TAU,u=rand()*2-1,s=2+rand()*3.5,r=Math.sqrt(1-u*u);vel[i].set(Math.cos(a)*r*s,Math.abs(u)*s+2,Math.sin(a)*r*s)}},
  update(time,dt){if(t0<0)return;const age=time-t0;if(age>3.2){pts.visible=false;t0=-1;return}
   for(let i=0;i<n;i++){const v=vel[i];v.y-=5.5*dt;v.multiplyScalar(1-dt*.9);pos[i*3]+=v.x*dt;pos[i*3+1]=Math.max(FLOOR+.05,pos[i*3+1]+v.y*dt);pos[i*3+2]+=v.z*dt}
   geo.attributes.position.needsUpdate=true;pts.material.opacity=Math.min(1,(3.2-age)*1.5)}}
})()

// ---------- the glass dome ----------
const glassMat=(side,strength)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side,
 uniforms:{uOpacity:{value:strength},uTint:{value:new THREE.Color('#bfe0ff')},uRim:{value:new THREE.Color('#e8f4ff')}},
 vertexShader:'varying vec3 vN;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`uniform float uOpacity;uniform vec3 uTint,uRim;varying vec3 vN;varying vec3 vW;
 void main(){vec3 v=normalize(cameraPosition-vW);vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
  float f=pow(1.-abs(dot(n,v)),2.6);vec3 r=reflect(-v,n);
  float w1=smoothstep(.955,.992,dot(r,normalize(vec3(-.55,.62,.56))));
  float w2=smoothstep(.97,.996,dot(r,normalize(vec3(.75,.35,.55))))*.6;
  float band=smoothstep(.02,0.,abs(dot(r,normalize(vec3(.2,1.,-.1)))-.62))*.18;
  float a=clamp((.025+f*.5+w1*.32+w2*.7+band)*uOpacity,0.,1.);
  gl_FragColor=vec4(mix(uTint,uRim,f)+vec3(w1*.6+w2+band),a);}`
})
const domeGeo=new THREE.SphereGeometry(R,96,64,0,TAU,0,Math.acos(-.27))
const domeBack=new THREE.Mesh(domeGeo,glassMat(THREE.BackSide,.55));domeBack.renderOrder=2;scene.add(domeBack)
const domeFront=new THREE.Mesh(domeGeo,glassMat(THREE.FrontSide,1));domeFront.renderOrder=30;scene.add(domeFront)

// ---------- surprises: little scenes for the curious ----------
const white=new THREE.Color('#fff'),gold=new THREE.Color('#ffe089')
const hidden=secrets({scene,camera,paint,mesh,std,groundY,glowTex,sparkTex,reduce,guides,snowman:{g:snowman,head:snowHead,hat:snowHat,arms:snowArms},skater,pond:{x:pdx,y:pondY,z:pdz},sled,lamps,pines,chimneys,plaque:pickable(plaque,{type:'secret',id:'plaque'}),
 // Turn the daylight down for a while, and the snow to gold for good.
 dim(d){const t=themes[level-1];hemi.intensity=t.hemi[2]*(1-.86*d);key.intensity=t.key[1]*(1-.94*d);scene.environmentIntensity=t.envI*(1-.75*d);windowMat.emissiveIntensity=t.window*(1+d)},
 gild(k){snow.uniforms.uTint.value.lerpColors(white,gold,k)}})

// Six rooms behind six doors. They listen to the canvas first, and stay quiet until someone steps in.
const rooms=cabins({renderer,look,canvas,reduce,villager,lowPower})
rooms.onleave=()=>stepOut()

// ---------- theme application & sync with lesson progress ----------
let shownLevel=0,doneBefore=[false,false,false],showcase=false
function rebuild(){
 const t=themes[level-1]
 skyTex?.dispose()
 skyTex=paint(4,512,(g,w,h)=>{const grd=g.createLinearGradient(0,0,0,h);grd.addColorStop(0,t.top);grd.addColorStop(.62,t.bottom);grd.addColorStop(1,t.fog);g.fillStyle=grd;g.fillRect(0,0,w,h)})
 scene.background=skyTex;scene.fog.color.set(t.fog)
 hemi.color.set(t.hemi[0]);hemi.groundColor.set(t.hemi[1]);hemi.intensity=t.hemi[2]
 key.color.set(t.key[0]);key.intensity=t.key[1];key.position.set(...t.keyPos)
 rim.color.set(t.rim[0]);rim.intensity=t.rim[1]
 windowMat.emissiveIntensity=t.window;lamps.forEach(l=>l.show())
 treeLight.intensity=t.tree;hearth.intensity=t.hearth;renderer.toneMappingExposure=t.exposure
 stars.material.opacity=t.stars;aurora.visible=level===3
 bokeh.forEach(b=>b.material.color.set(t.bokeh[b.userData.k%t.bokeh.length]))
 smoke.uniforms.uTint.value.set(level===3?'#8f9bb8':'#e4e9f2')
 guides.forEach((g,i)=>{const k=(i+level-1)%6;g.wall.color.set(wallColors[k]);g.roof.color.set(roofColors[k]);g.light.intensity=t.cabin;g.glows.forEach(s=>s.material.opacity=Math.min(.9,.25+t.window*.2))})
 environment(t);scene.environmentIntensity=t.envI;hidden.redim()
 if(shownLevel&&shownLevel!==level){shake(2.2);overview(1.6)}
 shownLevel=level
 sync()
}
function sync(){
 const list=roster()
 guides.forEach((g,i)=>{const done=seen.has(i);drawMarker(g.m,list[i].name,list[i].product,done?'done':'todo');g.bulbs.visible=done})
 const complete=seen.size===6
 starMat.emissiveIntensity=complete?3.2:.5+seen.size*.25
 starGlow.material.opacity=complete?1:.35+seen.size*.06
 gift.visible=complete&&level===3
 treeSign.visible=complete
 if(complete)drawMarker(treeSign,level<3?'Level '+(level+1)+' unlocked':choice?'Your gift':'Your present',level<3?'Tap the tree to continue':choice?choice:'Waiting under the tree',level<3?'todo':'gift')
 envelopes[0].e.visible=earned(0)
 envelopes.forEach((e,n)=>{const got=found.has(n);e.seal.material.color.set(got?'#168374':'#cd2748');e.sparkle.visible=!got})
 if(complete&&!doneBefore[level-1]&&shownLevel===level&&started){showcase=true;if(!rooms.on)celebrate()}
 doneBefore[level-1]=complete
}
function celebrate(){confetti.burst(clock,star.getWorldPosition(new THREE.Vector3()));shake(1.2)}

// ---------- camera: orbit, fly-to, fit to the free screen area ----------
const cam={theta:.35,phi:1.02,dist:60,target:new THREE.Vector3(0,-.6,0)}
let fit=34,mode='overview',fly=null,focusIndex=-1,lastInput=0,clock=0,started=false,shakeCam=0
const view={x:0,y:0,w:1,h:1}
function layout(){
 const W=innerWidth,H=innerHeight
 renderer.setPixelRatio(look.ratio());renderer.setSize(W,H,false)
 camera.aspect=W/H
 let l=0,r=W,t=0,b=H
 const sec=$('section').getBoundingClientRect(),tray=$('.tray').getBoundingClientRect()
 if(W>820)l=Math.max(sec.right,tray.right)+8
 else{t=sec.bottom;b=tray.top}
 if(b-t<H*.3){const m=(t+b)/2;t=m-H*.15;b=m+H*.15}
 if(r-l<W*.3)l=0
 const cx=(l+r)/2-W/2,cy=(t+b)/2-H/2
 camera.setViewOffset(W,H,-cx,-cy,W,H)
 document.documentElement.style.setProperty('--cx',((l+r)/2/W*100).toFixed(1)+'%')
 rooms.layout({W,H,left:l,top:t,width:r-l,height:b-t})
 const tanV=Math.tan(THREE.MathUtils.degToRad(camera.fov/2))
 const was=fit;fit=1.06*Math.max(13.6/(tanV*(b-t)/H),11.3/(tanV*camera.aspect*(r-l)/W))
 scene.fog.near=fit+14;scene.fog.far=fit+85
 const px=renderer.getDrawingBufferSize(new THREE.Vector2()).y/(2*tanV)
 snow.uniforms.uPixel.value=smoke.uniforms.uPixel.value=glitter.uniforms.uPixel.value=px
 if(mode==='overview'&&!fly&&fit!==was)cam.dist=fit
}
const aim=new THREE.Vector3()
function placeCamera(){
 // Lean in a little while a small surprise plays, then ease back.
 const {k,p}=hidden.gaze,sp=Math.sin(cam.phi),dist=lerp(cam.dist,Math.min(cam.dist,Math.max(15,cam.dist*.42)),mode==='focus'?0:k)
 aim.lerpVectors(cam.target,p,mode==='focus'?0:k*.9)
 camera.position.set(aim.x+dist*sp*Math.sin(cam.theta),aim.y+dist*Math.cos(cam.phi),aim.z+dist*sp*Math.cos(cam.theta))
 if(camera.position.length()<10.4||mode==='focus'){
  if(camera.position.length()>9.2)camera.position.setLength(9.2)
  camera.position.y=Math.max(camera.position.y,-2.2)
 }
 camera.position.y=Math.max(camera.position.y,-7)
 if(shakeCam>0){camera.position.x+=Math.sin(clock*55)*shakeCam*.12;camera.position.y+=Math.cos(clock*47)*shakeCam*.08}
 camera.lookAt(aim)
}
function flyTo(to,dur,done){
 const from={theta:cam.theta,phi:cam.phi,dist:cam.dist,target:cam.target.clone()}
 let dt=((to.theta-from.theta)%TAU+TAU*1.5)%TAU-Math.PI
 to={...to,theta:from.theta+dt}
 if(reduce||dur===0){Object.assign(cam,to,{target:to.target.clone()});fly=null;done?.();return}
 fly={from,to,t0:clock,dur,done}
}
function overview(dur=1.4){
 turnBack();mode='overview';focusIndex=-1
 flyTo({theta:cam.theta,phi:1.08,dist:fit,target:new THREE.Vector3(0,-.6,0)},dur)
}
function focus(i,done){
 lastInput=clock
 if(i<6)return doorstep(i,done)
 if(rooms.on)stepOut(0)
 if(i===6){turnBack();mode='overview';focusIndex=-1;flyTo({theta:cam.theta,phi:1.12,dist:fit*.78,target:new THREE.Vector3(0,-.2,0)},1.3,done);return}
}
// Up to the door, which opens, and in through the light. `calling` is the cabin we are walking to.
let calling=-1,callAt=0
const porch=(i,far)=>{const a=guides[i].a,[x,z]=at(5.25,a);return {theta:a+Math.PI+.34,phi:1.2,dist:far?7.4:5.4,target:new THREE.Vector3(x,groundY(x,z)+1.1,z)}}
function doorstep(i,done){
 if(rooms.at===i)return done()
 if(calling===i)return hurry()
 const near=rooms.on
 if(near)stepOut(0)
 const g=guides[i],narrow=camera.aspect<1;mode='focus';focusIndex=i;calling=i;callAt=clock
 // If a room cannot be fetched, the conversation still opens at the door.
 const talkHere=()=>{calling=-1;rooms.undazzle();done()},ready=rooms.load(i).then(()=>true,()=>false)
 const inside=()=>ready.then(ok=>{if(calling!==i)return;if(!ok)return talkHere();return rooms.enter(i).then(()=>{calling=-1;fly=null;lastInput=clock;if(!reduce)ding(784,988,1319)})}).catch(e=>{console.error(e);talkHere()})
 flyTo(porch(i,narrow),near?1.5:1.35,()=>{
  if(calling!==i)return
  window.Carols?.sfx('land');const[x,z]=at(6,g.a);rooms.dazzle()
  flyTo({theta:g.a+Math.PI,phi:1.5,dist:.95,target:new THREE.Vector3(x,groundY(x,z)+.56,z)},.62,inside)
 })
}
// A second tap means: I know the way.
function hurry(){if(fly){fly.t0=-1e9}}
function turnBack(){calling=-1;rooms.undazzle()}
// Back outside. The camera stands at the door we came from while it closes again.
function stepOut(dur=1.7){
 const i=rooms.at;if(i<0)return false
 rooms.leave();calling=-1;fly=null;guides[i].open=reduce?0:1
 Object.assign(cam,porch(i,camera.aspect<1));if(dur){overview(dur);info()}
 if(showcase&&dur){showcase=false;celebrate();focus(6)}
 return true
}
function noteFocus(n,done){
 const e=envelopes[n].e.position
 turnBack();mode='focus';focusIndex=-1
 flyTo({theta:Math.atan2(e.x,e.z)+Math.PI+.3,phi:1.2,dist:3.2,target:e.clone().add(new THREE.Vector3(0,.5,0))},1.3,done)
}
let shakeVel=0,swirl=0,lift=0
function shake(p=1.6){shakeVel+=p*1.4;lift=Math.min(3,lift+p);if(!reduce)shakeCam=Math.min(1,shakeCam+p*.35);lastInput=clock}

// ---------- input ----------
const raycaster=new THREE.Raycaster(),ndc=new THREE.Vector2()
function pickAt(x,y){
 const b=canvas.getBoundingClientRect()
 ndc.set((x-b.left)/b.width*2-1,-(y-b.top)/b.height*2+1)
 raycaster.setFromCamera(ndc,camera)
 if(envelopes[0].e.visible&&raycaster.intersectObject(envelopes[0].e,true).length)return {type:"note",n:0}
 // Guides and their signs come first; otherwise whatever is nearest.
 let first=null
 for(const hit of raycaster.intersectObjects(pickables,true)){
  if(!hit.object.visible)continue
  let o=hit.object;while(o&&!o.userData.pick)o=o.parent
  if(!o||!o.visible)continue
  if(o===treeSign||guides.some(g=>g.v.g===o||g.m===o))return o.userData.pick
  first??=o.userData.pick
 }
 return first||hidden.pick(raycaster)
}
function act(p){
 if(fly)return calling>=0?hurry():undefined
 if(!p)return
 if(p.type==='guide')return visit(p.i)
 if(p.type==='secret')return hidden.tap(p)
 if(p.type==='trace')return p.tap()
 if(p.type==='trace')return p.tap()
 if(p.type==='note'){ding(880,1175);return noteFocus(p.n,()=>readNote(p.n))}
 if(p.type==='tree'){
  if(seen.size===6)return visit(6)
  $('#hint').textContent='The star lights up a little for every guide you meet. '+(6-seen.size)+' to go!'
  starMat.emissiveIntensity=2.5;ding(784)
 }
}
const pointers=new Map();let drag=null,pinch=null
canvas.addEventListener('pointerdown',e=>{
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 lastInput=clock
 if(pointers.size===1)drag={x:e.clientX,y:e.clientY,moved:0,t:performance.now()}
 if(pointers.size===2){const[a,b]=[...pointers.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),dist:cam.dist};drag=null}
})
canvas.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId)
 if(!p){if(e.pointerType==='mouse'&&!fly){const hit=pickAt(e.clientX,e.clientY);canvas.classList.toggle('pointing',!!hit&&!hit.quiet);hover=hit}return}
 const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;lastInput=clock
 if(pinch&&pointers.size===2){const[a,b]=[...pointers.values()];zoomTo(pinch.dist*pinch.d/Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)));return}
 if(!drag||fly)return
 drag.moved+=Math.abs(dx)+Math.abs(dy)
 if(drag.moved>7){
  canvas.classList.add('dragging')
  cam.theta-=dx*.0065;cam.phi=THREE.MathUtils.clamp(cam.phi-dy*.005,.35,mode==='focus'?1.55:1.5)
  const speed=Math.hypot(dx,dy)/Math.max(1,e.timeStamp-(drag.last||e.timeStamp-16))
  drag.last=e.timeStamp
  if(speed>3.2)shake(.35)
 }
})
function release(e){
 if(!pointers.has(e.pointerId))return
 pointers.delete(e.pointerId);canvas.classList.remove('dragging')
 if(drag&&drag.moved<=7&&e.type==='pointerup')act(pickAt(e.clientX,e.clientY))
 if(pointers.size<2)pinch=null
 drag=null
}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release)
canvas.addEventListener('wheel',e=>{e.preventDefault();lastInput=clock;zoomTo(cam.dist*Math.exp(e.deltaY*.0012))},{passive:false})
function zoomTo(d){
 if(fly)return
 if(mode==='focus'){if(d>9.5){overview();return}cam.dist=THREE.MathUtils.clamp(d,2.4,9.6)}
 else cam.dist=THREE.MathUtils.clamp(d,Math.min(fit,12),fit*1.6)
}
let hover=null
addEventListener('keydown',e=>{
 if(modal.open||e.target.closest?.('button,a,select,input'))return
 const k=e.key
 if(k==='ArrowLeft'||k==='ArrowRight'){cam.theta+=k==='ArrowLeft'?-.14:.14;lastInput=clock;e.preventDefault()}
 else if(k==='ArrowUp'||k==='ArrowDown'){cam.phi=THREE.MathUtils.clamp(cam.phi+(k==='ArrowUp'?-.08:.08),.35,1.5);lastInput=clock;e.preventDefault()}
 else if(k==='+'||k==='=')zoomTo(cam.dist*.88)
 else if(k==='-'||k==='_')zoomTo(cam.dist*1.14)
 else if(k==='Escape'&&mode==='focus')overview()
 else if(e.target===canvas&&(k==='Enter'||k===' ')){e.preventDefault();nextStop()}
 else if(k.toLowerCase()==='s'&&!e.repeat)shake(2)
})
$('#home').onclick=()=>stepOut()||overview()
// The chip celebrates in the sky, so step outside to see it.
$('#secrets').addEventListener('click',e=>{if(rooms.on&&e.currentTarget.classList.contains('all')){stepOut(0);overview(0)}},true)
$('#shake').onclick=()=>{if(rooms.shake())return;shake(2.4);ding(1319,1568,1760,2093)}
addEventListener('resize',layout)
new ResizeObserver(layout).observe($('main'))

// ---------- frame loop ----------
let prev=0
const tmp=new THREE.Vector3()
function frame(ms){
 const now=ms/1000,dt=Math.min(.05,now-(prev||now));prev=now;clock=now
 if(rooms.on){look.pace(ms,modal.open);return rooms.draw(now,dt)}
 if(fly){
  const k=Math.min(1,(now-fly.t0)/fly.dur),e=ease(k)
  cam.theta=lerp(fly.from.theta,fly.to.theta,e);cam.phi=lerp(fly.from.phi,fly.to.phi,e)
  cam.dist=lerp(fly.from.dist,fly.to.dist,e)*(1+Math.sin(k*Math.PI)*(fly.dur>2?.0:.08))
  cam.target.lerpVectors(fly.from.target,fly.to.target,e)
  if(k>=1){const d=fly.done;fly=null;d?.()}
 }else if(!reduce&&mode==='overview'&&!modal.open&&now-lastInput>6&&!pointers.size)cam.theta+=dt*.05
 shakeVel*=Math.exp(-dt*1.1);swirl+=shakeVel*dt;lift*=Math.exp(-dt*.9);shakeCam*=Math.exp(-dt*5)
 placeCamera()
 const inside=camera.position.length()<10
 domeFront.visible=!inside;domeBack.material.uniforms.uOpacity.value=inside?.35:.55
 snow.uniforms.uTime.value=now;snow.uniforms.uSwirl.value=swirl;snow.uniforms.uLift.value=lift
 smoke.uniforms.uTime.value=now;glitter.uniforms.uTime.value=now;aurora.material.uniforms.uTime.value=now
 const m=reduce?0:1
 guides.forEach((g,i)=>{
  const active=i===focusIndex||hover?.i===i&&hover.type==='guide'
  // The guide hops aside and the door swings open for whoever is calling.
  const want=calling===i&&now-callAt>.55?1:0;if(g.open!==want)g.open=reduce?want:THREE.MathUtils.clamp(g.open+Math.sign(want-g.open)*dt*1.5,0,1)
  const o=ease(g.open);g.inside.visible=g.spill.visible=o>.001;g.door.rotation.y=-1.95*o;g.spill.material.opacity=o*.85;g.light.intensity=themes[level-1].cabin*(1+o*2.2)
  g.v.g.position.x=g.spot.x+Math.cos(g.a)*1.15*o;g.v.g.position.z=g.spot.z-Math.sin(g.a)*1.15*o
  g.v.g.position.y=g.spot.y+(active?Math.abs(Math.sin(now*5))*.18*m:0)
  g.v.right.rotation.z=.38+(active?(1.9+Math.sin(now*9)*.45)*m||1.9:Math.sin(now*1.3+g.phase)*.06*m)
  g.v.left.rotation.z=-.38-Math.sin(now*1.3+g.phase)*.06*m
  g.v.head.rotation.y=Math.sin(now*.6+g.phase)*.35*m
  const d=camera.position.distanceTo(g.m.position),s=THREE.MathUtils.clamp(d/27,.22,1.4)*(active?1.15:1)
  g.m.scale.set(2.25*s,.8*s,1);g.m.visible=calling!==i&&!window.dadsCamera?.framing;g.m.position.y=g.spot.y+2.5+Math.sin(now*2+g.phase)*.06*m
  g.m.material.opacity=mode==='focus'&&i!==focusIndex?.35:1
 })
 const ds=camera.position.distanceTo(treeSign.position),ts=THREE.MathUtils.clamp(ds/24,.3,1.6)
 treeSign.scale.set(2.25*ts,.8*ts,1);treeSign.visible=seen.size===6&&!window.dadsCamera?.framing
 twinkles.forEach((b,n)=>{if(n<4)b.material.emissiveIntensity=1.4+Math.sin(now*2.2+n*1.7)*1.2*m})
 if(seen.size===6){star.rotation.y=now*.8*m;starGlow.scale.setScalar(3+Math.sin(now*3)*.4*m)}
 else starMat.emissiveIntensity+=((.5+seen.size*.25)-starMat.emissiveIntensity)*dt*2
 gift.rotation.y=Math.sin(now*.8)*.25*m;gift.position.y=groundY(0,GIFT_Z)+Math.abs(Math.sin(now*2))*.12*m
 envelopes.forEach((e,n)=>{
  const got=found.has(n)
  e.body.position.y=got?.24:.75+Math.sin(now*1.8+e.phase)*.12*m
  e.body.rotation.set(got?-1.2:0,got?.3:now*.7*m+e.phase,0)
  e.sparkle.position.y=e.body.position.y+.25;e.sparkle.material.rotation=now*.6;e.sparkle.scale.setScalar(.7+Math.sin(now*3+n)*.2)
 })
 const sa=now*.55*m;skater.g.position.set(pdx+Math.sin(sa)*.62,pondY,pdz+Math.cos(sa)*.62);skater.g.rotation.y=sa+Math.PI/2;skater.g.rotation.z=-.15*m
 skater.right.rotation.z=.9;skater.left.rotation.z=-.9
 bokeh.forEach(b=>{const u=b.userData;b.material.opacity=u.base*(.65+.35*Math.sin(now*u.speed+u.phase))})
 confetti.update(now,dt);hidden.update(now,dt,canvas.height,shakeVel)
 look.pace(ms,modal.open)
 renderer.render(scene,camera);look.glow()
}

// ---------- start ----------
window.snowGlobe={focus,rebuild,sync,overview,
 released(){if(rooms.on)return rooms.settle();if(showcase){showcase=false;if(!fly)focus(6)}else if(mode==='focus'&&focusIndex<0)overview()},
 // Hooks for automated checks.
 debug:{cam,secrets:hidden,rooms,guides,place(){placeCamera();camera.updateMatrixWorld()},screen:(x,y,z)=>{const p=tmp.set(x,y,z).project(camera),b=canvas.getBoundingClientRect();return[(p.x+1)/2*b.width,(1-p.y)/2*b.height]},get mode(){return mode},get fit(){return fit},pickAt,project:i=>{const p=(i===6?tree.position.clone().add(tmp.set(0,2,0)):guides[i].v.g.position.clone().add(tmp.set(0,1,0))).project(camera),b=canvas.getBoundingClientRect();return[(p.x+1)/2*b.width,(1-p.y)/2*b.height]}}}
layout();rebuild();info()
cam.dist=fit*(reduce?1:2.3);cam.phi=reduce?1.08:.5;cam.theta=reduce?.35:-.9
renderer.setAnimationLoop(frame)
requestAnimationFrame(()=>{
 $('#veil').classList.add('gone');started=true
 // Someone may already be on the way to a door.
 if(calling<0&&!rooms.on)flyTo({theta:.35,phi:1.08,dist:fit,target:new THREE.Vector3(0,-.6,0)},3.6)
 lastInput=clock
 // Something from the railway may have found its way in here.
 if(Memory.met(1,5))import('./traces.js').then(t=>{const v=t.village({scene,groundY});pickable(v.g,{type:'trace',tap:v.tap});window.snowGlobe.debug.trace=v}).catch(console.error)
})
}
