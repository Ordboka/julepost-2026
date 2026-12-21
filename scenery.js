import * as T from './vendor/three.module.min.js'
import {fireworks} from './fireworks.js'

// Shared craft for the six landings: small people, palms, skies and living lights.
// Everything that stands still is fused into a few meshes, so a full square stays cheap.
const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.72}),bright=new T.MeshBasicMaterial({vertexColors:true})
const facet=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,flatShading:true}),leafy=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:T.DoubleSide})
const v=new T.Vector3(),m3=new T.Matrix3(),m4=new T.Matrix4(),inverse=new T.Matrix4()

export function fuse(root){
 root.updateWorldMatrix(true,true);inverse.copy(root.matrixWorld).invert()
 const sets=new Map(),spent=[]
 const walk=o=>{
  if(o!==root&&o.userData.live)return
  const m=o.material
  if(o.isMesh&&!o.isInstancedMesh&&!m.map&&!m.transparent&&!o.userData.keep&&(m.isMeshStandardMaterial||m.isMeshBasicMaterial)){
   const base=m.isMeshBasicMaterial?bright:m.side===T.DoubleSide?leafy:m.flatShading?facet:solid,key=base.id+(o.userData.flat?'f':'')
   if(!sets.has(key))sets.set(key,{base,flat:o.userData.flat,p:[],n:[],c:[],i:[]})
   const s=sets.get(key),g=o.geometry,P=g.attributes.position,N=g.attributes.normal,C=m.vertexColors&&g.attributes.color,at=s.p.length/3
   m4.multiplyMatrices(inverse,o.matrixWorld);m3.getNormalMatrix(m4)
   for(let k=0;k<P.count;k++){
    v.fromBufferAttribute(P,k).applyMatrix4(m4);s.p.push(v.x,v.y,v.z)
    v.fromBufferAttribute(N,k).applyMatrix3(m3).normalize();s.n.push(v.x,v.y,v.z)
    C?s.c.push(C.getX(k),C.getY(k),C.getZ(k)):s.c.push(m.color.r,m.color.g,m.color.b)
   }
   const n=g.index?g.index.count:P.count,order=m4.determinant()<0?[0,2,1]:[0,1,2]
   for(let k=0;k<n;k+=3)for(const j of order)s.i.push(at+(g.index?g.index.getX(k+j):k+j))
   spent.push(o)
  }
  o.children.forEach(walk)
 }
 walk(root);spent.forEach(o=>o.removeFromParent())
 for(const s of sets.values()){
  const g=new T.BufferGeometry()
  for(const [name,a] of [['position',s.p],['normal',s.n],['color',s.c]])g.setAttribute(name,new T.Float32BufferAttribute(a,3))
  g.setIndex(s.i);const o=new T.Mesh(g,s.base);if(s.flat)o.userData.flat=true;root.add(o)
 }
 return root
}

// Every bulb and candle in a scene is one point in a single cloud. A wave can run through
// them in order of phase; those marked `hold` stay dark until it has passed.
function halos(parent,moving){
 const p=[],c=[],a=[],color=new T.Color()
 let began=-9,rate=1
 return {
  add(x,y,z,size=.5,tint='#ffb95e',{flicker=0,phase=0,hold=0}={}){color.set(tint).convertLinearToSRGB();p.push(x,y,z);c.push(color.r,color.g,color.b);a.push(size,flicker,phase,hold)},
  wave(t,speed=1){began=t;rate=speed},
  build(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('tint',new T.Float32BufferAttribute(c,3));g.setAttribute('info',new T.Float32BufferAttribute(a,4))
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},h:{value:800},wave:{value:99}},
    vertexShader:`attribute vec3 tint;attribute vec4 info;uniform float t,h,wave;varying vec4 vc;
     void main(){float d=wave-info.z,f=1.-info.y*(.5+.5*sin(t*(5.+mod(float(gl_VertexID),5.))+float(gl_VertexID)*2.4));
      float k=f*mix(1.,smoothstep(0.,.12,d),info.w)*(1.+1.5*exp(-d*d*30.));vc=vec4(tint,k);
      vec4 q=modelViewMatrix*vec4(position,1.);q.z+=.12;gl_Position=projectionMatrix*q;gl_PointSize=info.x*(.7+.3*k)*projectionMatrix[1][1]*h*.5/-q.z;}`,
    fragmentShader:`varying vec4 vc;void main(){float d=length(gl_PointCoord-.5)*2.,a=pow(max(0.,1.-d),2.4)*.62,b=smoothstep(.3,.1,d);
     gl_FragColor=vec4(mix(vc.rgb,vec3(1.,.97,.83),b*.75),min(1.,(a+b)*vc.a));}`})
   const points=new T.Points(g,mat);points.frustumCulled=false;points.renderOrder=3;parent.add(points)
   moving.push((t,h)=>{mat.uniforms.t.value=t;mat.uniforms.h.value=h||800;mat.uniforms.wave.value=t===0?99:(t-began)*rate})
  }
 }
}

export function sky(scene,moving,{zenith,mid,horizon,haze=horizon,sun=[0,-1,0],sunTint='#000000',cloud='#ffffff',cover=0,stars=1}){
 const col=c=>({value:new T.Color(c)})
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:{value:0},a:col(zenith),b:col(mid),c:col(horizon),d:col(haze),s:{value:new T.Vector3(...sun).normalize()},st:col(sunTint),cl:col(cloud),cover:{value:cover},stars:{value:stars}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 a,b,c,d,s,st,cl;uniform float t,cover,stars;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec3 q=normalize(v);float y=q.y;
   vec3 o=mix(d,c,smoothstep(-.06,.05,y));o=mix(o,b,smoothstep(.03,.24,y));o=mix(o,a,smoothstep(.2,.62,y));
   float g=max(0.,dot(q,s));o+=st*(pow(g,6.)*.35+pow(g,60.)*.6);
   vec2 p=vec2(atan(q.x,-q.z)*3.,y*13.);p.x+=t*.008;float k=n(p)*.55+n(p*2.3)*.3+n(p*5.1)*.15;
   k=smoothstep(.72-cover*.4,.95-cover*.25,k)*smoothstep(.02,.12,y)*smoothstep(.75,.25,y);o=mix(o,cl,k*.62*step(.001,cover));
   vec2 e=vec2(atan(q.x,-q.z)*70.,asin(clamp(y,-1.,1.))*70.),i=floor(e);float r=h(i),w=length(fract(e)-.2-.6*vec2(h(i+3.),h(i+7.)));
   o+=vec3(1.,.96,.86)*stars*step(.86,r)*smoothstep(.13*fract(r*37.),0.,w)*smoothstep(.06,.4,y)*(.72+.28*sin(t*2.+r*99.))*(1.-k);
   gl_FragColor=vec4(o,1.);
   #include <colorspace_fragment>
  }`})
 const o=new T.Mesh(new T.SphereGeometry(104,48,32),mat);o.renderOrder=-5;o.userData.keep=true;scene.add(o);moving.push(t=>mat.uniforms.t.value=t)
}

export function canvas(w,h,fn){
 const a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}

// One feathered frond, repeated around a slender leaning trunk.
const frond=(()=>{
 const p=[],c=[],ix=[],N=15,a=new T.Color('#2f8a4a'),b=new T.Color('#8cc34e'),q=new T.Color()
 for(let j=0;j<=N;j++){
  const f=j/N,x=.1+f*1.9,y=.62*f-1.35*f*f,w=.44*Math.sin(Math.PI*Math.min(1,.12+f*.88))**.7*(j%2?1:.42)||0
  p.push(x,y,0,x+.13,y-w*.45,w,x+.13,y-w*.45,-w);q.copy(a).lerp(b,f*.8);c.push(q.r*1.15,q.g*1.15,q.b,q.r*.75,q.g*.8,q.b*.8,q.r*.75,q.g*.8,q.b*.8)
  if(j<N){const k=j*3;ix.push(k,k+1,k+3,k+3,k+1,k+4,k,k+3,k+2,k+3,k+5,k+2)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g
})()
let crown

export function craft(kit,world,moving){
 const {group,mesh,ball,box,cone,rod,thread,vec,light,random}=kit
 const sparks=fireworks(world,{max:900,size:.3}),lights=halos(world,moving)
 moving.push((t,h)=>sparks.update(t,h||800))
 const live=o=>{o.userData.live=true;return o}
 const cyl=(p,c,top,bottom,h,x=0,y=0,z=0,n=14)=>mesh(p,new T.CylinderGeometry(top,bottom,h,n),c,x,y,z)
 const stone=c=>new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.9})
 // Little people share the guide's proportions. They face +Z.
 function figure(p,x,z,{coat='#b92032',skin='#c98a5e',hair='#2b1d24',hat,shawl,bare,hem='#c8923a',trousers='#2a2740',skirt,hold,y=0,s=.72,turn=0,arms=0}={}){
  const o=live(group(p,x,y,z));o.scale.setScalar(s);o.rotation.y=turn
  if(!skirt&&!shawl)for(const d of [-1,1])cyl(o,trousers,.13,.13,.5,d*.17,.25,0,8)
  cyl(o,shawl||coat,.29,skirt||shawl?.52:.4,skirt||shawl?.98:.72,0,skirt||shawl?.52:.76,0,16)
  if(skirt)cyl(o,skirt,.4,.56,.42,0,.24,0,16)
  if(shawl)cyl(o,hem,.525,.535,.07,0,.09,0,16)
  ball(o,skin,.36,0,1.42,0)
  for(const d of [-1,1]){ball(o,'#241a2a',.043,d*.125,1.43,.335).scale.z=.02;ball(o,'#e57a62',.045,d*.205,1.34,.285).scale.z=.02}
  if(shawl){
   // A soft cotton shawl: folded over the shoulder with a woven border, and often drawn up over the hair.
   cyl(o,shawl,.27,.47,.36,0,1.02,-.02,16).scale.z=.9;if(!bare)ball(o,shawl,.4,0,1.5,-.13).scale.set(.405,.4,.34)
   const fold=box(o,hem,.075,.66,.03,.07,.78,.41);fold.rotation.set(-.2,0,.5)
  }
  if(!shawl||bare)ball(o,hair,.385,0,1.5,-.06).scale.z=.35
  if(hat==='santa'){cone(o,'#c8283a',.37,.52,0,1.93,-.02).rotation.z=-.16;cyl(o,'#fff6e6',.375,.375,.12,0,1.7,-.02);ball(o,'#fff6e6',.095,.05,2.2,-.02)}
  if(hat==='straw'){cyl(o,'#ecca82',.62,.66,.05,0,1.69,0,20);cyl(o,'#e2b968',.27,.31,.26,0,1.83,0,16);cyl(o,'#b5323f',.315,.315,.07,0,1.74,0,16)}
  if(hat==='wool'){ball(o,coat,.4,0,1.56,-.03).scale.y=.3;ball(o,'#fff6e6',.1,0,1.92,-.03)}
  for(const d of [-1,1]){
   const hand=arms===2?vec(d*.5,1.72,.12):arms===1||hold?vec(d*.13,.93,.44):vec(d*.47,.62,.06)
   rod(o,shawl||coat,vec(d*.27,1.02,.02),hand,.095);ball(o,skin,.1,hand.x,hand.y,hand.z)
  }
  if(hold==='candle'){cyl(o,'#fff3d6',.045,.045,.26,0,.98,.5,8);ball(o,light,.045,0,1.15,.5).scale.y=.08}
  if(hold==='book')box(o,'#8b2635',.46,.05,.3,0,1,.54).rotation.x=.55
  if(hold==='staff'){cyl(o,'#6b4226',.03,.03,1.9,.16,.98,.5,6);box(o,'#d8ad52',.3,.05,.06,.16,1.94,.5)}
  return fuse(o)
 }
 function palm(x,z,h,lean=.12,y=0,trunk=.1){
  const o=group(world,x,y,z)
  thread(o,'#7c5638',[0,.35,.7,1].map(f=>vec(lean*h*f*f,h*f,0)),trunk);for(let j=1;j<9;j++){const f=j/9;cyl(o,'#694530',trunk*1.15,trunk*1.25,.05,lean*h*f*f,h*f,0,8)}
  cyl(o,'#6e4a30',trunk*1.4,trunk*2.4,.4,0,.18,0,9)
  if(!crown){
   crown=new T.Group()
   for(let k=0;k<13;k++){const l=new T.Mesh(frond,leafy);l.rotation.order='YXZ';l.rotation.y=k*2.4;l.rotation.z=.42-(k%4)*.2;l.scale.setScalar(.92+(k%3)*.12);crown.add(l)}
   for(let k=0;k<4;k++)ball(crown,'#8a5a30',.12,.15*Math.cos(k*1.6),-.12,.15*Math.sin(k*1.6))
   fuse(crown)
  }
  const top=live(crown.clone());top.position.set(lean*h,h,0);top.scale.setScalar(.75+h*.085);o.add(top)
  const r=random()*6;top.rotation.y=r;moving.push(t=>{top.rotation.z=.05*Math.sin(t*.9+r);top.rotation.x=.04*Math.sin(t*1.2+r)})
 }
 function string(a,b,sag,n,{tints=['#ffc061'],size=.62,wire='#2a2033',phase=0,span=0,flicker=.12}={}){
  const pts=[]
  for(let j=0;j<=n;j++){const f=j/n,p=a.clone().lerp(b,f);p.y-=sag*4*f*(1-f);pts.push(p);lights.add(p.x,p.y-.09,p.z,size,tints[j%tints.length],{flicker,phase:phase+span*f})}
  mesh(world,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n*2,.018,4),wire);return pts
 }
 // Jagged ridgeline facing the viewer, coloured from foot to summit.
 function ridge(z,base,height,colors,{width=90,step=1.6,seed=1,depth=7,rough=1,material=facet}={}){
  const p=[],c=[],ix=[],n=Math.round(width/step),rows=7,q=new T.Color(),cs=colors.map(k=>new T.Color(k))
  const hash=k=>{const s=Math.sin(k*91.7+seed*13.3)*4371.5;return s-Math.floor(s)}
  for(let j=0;j<=n;j++){
   const x=(j/n-.5)*width,top=height*(.52+.2*Math.sin(x*.21+seed)+.13*Math.sin(x*.53+seed*2)+.34*(hash(j)-.4)*rough*(j%2?1:.35))
   for(let r=0;r<=rows;r++){
    const f=r/rows,j1=(hash(j*31+r)-.5)*rough
    p.push(x+j1*step*.8*(1-f*.4),base+top*(f**1.12)+(r&&r<rows?j1*height*.05:0),z+depth*(1-f)*(.55+.45*hash(j*7+(j%2)))+j1)
    const k=T.MathUtils.clamp(f*top/height*1.45+j1*.12,0,.999)*(cs.length-1),i=Math.floor(k);q.copy(cs[i]).lerp(cs[i+1],T.MathUtils.smoothstep(k-i,.2,.8));c.push(q.r,q.g,q.b)
    if(j<n&&r<rows){const o=j*(rows+1)+r;ix.push(o,o+rows+1,o+1,o+1,o+rows+1,o+rows+2)}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals()
  return mesh(world,g,material)
 }
 // Notes, steam and other soft pictures that rise and fade.
 function drift(map,n,fn){
  const list=Array.from({length:n},()=>{const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,opacity:0}));world.add(s);return s})
  moving.push(t=>list.forEach((s,i)=>fn(s,t,i)))
 }
 const puff=canvas(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#ffffffb0');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64)})
 function steam(x,y,z,s=1){drift(puff,5,(o,t,i)=>{const f=(t*.28+i/5)%1;o.position.set(x+.18*Math.sin(t+i*2)*f*s,y+f*1.7*s,z);o.scale.setScalar((.35+f*.9)*s);o.material.opacity=.4*Math.sin(f*Math.PI)})}
 return {live,cyl,stone,figure,palm,string,ridge,drift,steam,lights,sparks}
}
