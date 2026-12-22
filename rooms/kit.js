import * as T from '../vendor/three.module.min.js'

// A joiner's bench for the six cabins. Everything still in a room is fused into a handful of
// meshes with painted corners; anything that moves lives in a group from move().
// The first letter of a colour picks its finish: % metal, ~ glossy, * a light, ! outdoors.
export const tau=Math.PI*2,{lerp,clamp}=T.MathUtils
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=t=>t*t*(3-2*t),arc=t=>4*t*(1-t)
export const during=(t,a,b,c,d)=>smooth(part(t,a,b))*(1-smooth(part(t,c,d)))
export const spring=t=>t>=1?1:1-Math.exp(-6*t)*Math.cos(11*t)
const finish={
 '':new T.MeshStandardMaterial({vertexColors:true,roughness:.82}),
 '~':new T.MeshStandardMaterial({vertexColors:true,roughness:.32}),
 '%':new T.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.85}),
 '*':new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),
 '!':new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
}
const kinds=new Set(Object.values(finish)),tint=new T.Color(),tmp=new T.Vector3(),m4=new T.Matrix4(),m3=new T.Matrix3(),inv=new T.Matrix4()
const outdoorSun=vec(-.45,.75,.5).normalize()

export function canvas(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
const haloTex=canvas(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.2,'rgba(255,255,255,.5)');r.addColorStop(.55,'rgba(255,255,255,.12)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)})

// A box with softly rounded edges, so that every edge catches some lamplight.
function softBox(w,h,d,r){
 const g=new T.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,n=g.attributes.normal,half=[w/2,h/2,d/2],q=[0,0,0],e=[0,0,0]
 r=Math.min(r,...half)*.999
 for(let k=0;k<p.count;k++){
  for(let a=0;a<3;a++){
   const f=p.getComponent(k,a)/half[a],s=Math.sign(f),edge=Math.abs(f)>.9,inner=half[a]-r
   q[a]=s*inner;e[a]=edge?s:0
  }
  tmp.set(...e).normalize();n.setXYZ(k,tmp.x,tmp.y,tmp.z);p.setXYZ(k,q[0]+tmp.x*r,q[1]+tmp.y*r,q[2]+tmp.z*r)
 }
 return g
}
export function put(parent,geo,color,x=0,y=0,z=0){
 const f=finish[color[0]]?color[0]:'',n=geo.attributes.position.count,a=new Float32Array(n*3);tint.set(f?color.slice(1):color)
 for(let k=0;k<n;k++)tint.toArray(a,k*3)
 geo.setAttribute('color',new T.BufferAttribute(a,3))
 const m=new T.Mesh(geo,finish[f]);m.position.set(x,y,z);m.castShadow=m.receiveShadow=f!=='*'&&f!=='!';parent.add(m);return m
}
// Fuse the still parts of a group. Groups marked live are left for their own turn.
export function bake(root){
 root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert()
 const sets=new Map(),spent=[]
 const walk=o=>{
  if(o!==root&&o.userData.live)return
  if(o.isMesh&&kinds.has(o.material)){
   const key=o.material.id+(o.castShadow?'c':''),g=o.geometry,P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color
   if(!sets.has(key))sets.set(key,{m:o.material,cast:o.castShadow,p:[],n:[],c:[],i:[]})
   const s=sets.get(key),at=s.p.length/3
   m4.multiplyMatrices(inv,o.matrixWorld);m3.getNormalMatrix(m4)
   for(let k=0;k<P.count;k++){
    tmp.fromBufferAttribute(P,k).applyMatrix4(m4);s.p.push(tmp.x,tmp.y,tmp.z)
    tmp.fromBufferAttribute(N,k).applyMatrix3(m3).normalize();s.n.push(tmp.x,tmp.y,tmp.z)
    const shade=o.material===finish['!']?.6+.4*Math.max(0,tmp.dot(outdoorSun)):1
    s.c.push(C.getX(k)*shade,C.getY(k)*shade,C.getZ(k)*shade)
   }
   const n=g.index?g.index.count:P.count,order=m4.determinant()<0?[0,2,1]:[0,1,2]
   for(let k=0;k<n;k+=3)for(const j of order)s.i.push(at+(g.index?g.index.getX(k+j):k+j))
   spent.push(o)
  }
  o.children.forEach(walk)
 }
 walk(root);spent.forEach(o=>{o.removeFromParent();o.geometry.dispose()})
 for(const s of sets.values()){
  const g=new T.BufferGeometry();for(const [k,a] of [['position',s.p],['normal',s.n],['color',s.c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3))
  g.setIndex(s.i);const o=new T.Mesh(g,s.m);o.castShadow=s.cast;o.receiveShadow=s.m.isMeshStandardMaterial;root.add(o)
 }
 return root
}

// ---------- the bench ----------
export function bench(root,seed=5){
 const rand=()=>(seed=seed*16807%2147483647)/2147483647,pick=a=>a[rand()*a.length|0],lives=[],faces=[]
 const at=(m,o)=>{if(o){if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz}return m}
 const box=(p,c,w,h,d,x,y,z,o)=>at(put(p,softBox(w,h,d,o?.r??Math.min(.035,w*.3,h*.3,d*.3)),c,x,y,z),o)
 const ball=(p,c,r,x,y,z,o)=>{const m=at(put(p,new T.SphereGeometry(r,o?.n||18,o?.n?o.n*.7|0:12),c,x,y,z),o);if(o?.s)m.scale.set(...o.s);return m}
 const cyl=(p,c,r,h,x,y,z,o)=>at(put(p,new T.CylinderGeometry(o?.top??r,r,h,o?.n||24,1,!!o?.open),c,x,y,z),o)
 const cone=(p,c,r,h,x,y,z,o)=>at(put(p,new T.ConeGeometry(r,h,o?.n||20),c,x,y,z),o)
 const ring=(p,c,r,d,x,y,z,o)=>at(put(p,new T.TorusGeometry(r,d,o?.m||8,o?.n||32,o?.a||tau),c,x,y,z),o)
 const lathe=(p,c,pts,x,y,z,o)=>at(put(p,new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),o?.n||28),c,x,y,z),o)
 const tube=(p,c,pts,r=.03,n=0)=>put(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>q.isVector3?q:vec(...q))),n||pts.length*7,r,7),c)
 const rod=(p,c,a,b,r=.03,o)=>{a=a.isVector3?a:vec(...a);b=b.isVector3?b:vec(...b);const d=b.clone().sub(a),m=cyl(p,c,r,d.length(),0,0,0,{n:10,...o});m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());return m}
 const plate=(p,c,pts,d,x,y,z,o)=>{const s=new T.Shape();pts.forEach(([a,b],k)=>s[k?'lineTo':'moveTo'](a,b));return at(put(p,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!o?.bevel,bevelSize:o?.bevel||0,bevelThickness:o?.bevel||0,bevelSegments:2}),c,x,y,z),o)}
 const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 // A group that will be animated.
 const move=(p,x=0,y=0,z=0)=>{const g=group(p,x,y,z);g.userData.live=true;lives.push(g);return g}
 // A flat picture painted on a canvas: signs, papers, dials.
 function sign(p,w,h,draw,x,y,z,o={}){
  const px=o.px||220,m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:canvas(w*px|0,h*px|0,draw),roughness:.85,transparent:!!o.clear,side:o.both?T.DoubleSide:T.FrontSide,...(o.lit?{emissive:'#fff',emissiveIntensity:o.lit}:{})}))
  if(o.lit)m.material.emissiveMap=m.material.map
  m.position.set(x,y,z);m.receiveShadow=!o.clear;p.add(m);return at(m,o)
 }
 const text=(line,{bg='#f6e7c4',fg='#3a2418',size=.5,font='Georgia,serif',weight='bold',border='#8a5a2c'}={})=>(g,w,h)=>{
  const lines=[].concat(line);g.fillStyle=bg;g.fillRect(0,0,w,h)
  if(border){g.strokeStyle=border;g.lineWidth=h*.035;g.strokeRect(h*.06,h*.06,w-h*.12,h-h*.12)}
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle'
  lines.forEach((s,k)=>{g.font=`${weight} ${h*size/lines.length**.8}px ${font}`;g.fillText(s,w/2,h*(.5+(k-(lines.length-1)/2)*.8/lines.length)+h*.02,w*.88)})
 }
 // Soft light around a lamp or flame.
 function halo(p,size,x,y,z,color='#ffb35c',k=.55){
  const s=new T.Sprite(new T.SpriteMaterial({map:haloTex,color,transparent:true,opacity:k,blending:T.AdditiveBlending,depthWrite:false}));s.scale.setScalar(size);s.position.set(x,y,z);s.raycast=()=>{};s.renderOrder=5;p.add(s);return s
 }
 const flames=[]
 function candle(p,x,y,z,h=.22,r=.045){
  cyl(p,'~#fff3dc',r,h,x,y+h/2,z,{n:12});const f=move(p,x,y+h+.05,z);ball(f,'*#ffdf8a',.028,0,.01,0,{n:8,s:[1,1.9,1]});flames.push({f,k:rand()*9,h:halo(p,.5,x,y+h+.07,z,'#ff9d3c',.5)})
 }
 function lantern(p,x,y,z,s=1){
  const g=group(p,x,y,z);g.scale.setScalar(s)
  cyl(g,'%#5b4630',.13,.05,0,-.21,0,{n:8});cyl(g,'*#ffc766',.095,.32,0,0,0,{n:8});for(let k=0;k<4;k++)rod(g,'%#5b4630',[.12*Math.cos(k*tau/4+.4),-.2,.12*Math.sin(k*tau/4+.4)],[.12*Math.cos(k*tau/4+.4),.18,.12*Math.sin(k*tau/4+.4)],.013)
  cone(g,'%#5b4630',.18,.16,0,.26,0,{n:8});ring(g,'%#5b4630',.05,.012,0,.38,0,{n:14});halo(g,1.7,0,0,0,'#ffa94d',.5);return g
 }
 // A swag of spruce with small lights between two points.
 function garland(p,a,b,sag=.35,n=22,bulbs=true){
  a=vec(...a);b=vec(...b);const colours=['*#ffd36a','*#ff6b5e','*#7fe0ae','*#8cc8ff']
  for(let k=0;k<=n;k++){
   const f=k/n,q=a.clone().lerp(b,f);q.y-=sag*arc(f)
   for(let j=0;j<3;j++)cone(p,pick(['#1f5f43','#2a7551','#174d38']),.075,.24,q.x+(rand()-.5)*.09,q.y+(rand()-.5)*.09,q.z+(rand()-.5)*.09,{n:5,rx:rand()*6,ry:rand()*6,rz:rand()*6})
   if(bulbs&&k%2===0){const c=colours[k/2%4];ball(p,c,.036,q.x,q.y-.07,q.z+.08,{n:8});halo(p,.34,q.x,q.y-.07,q.z+.1,c.slice(1),.32)}
   else if(k%4===1)ball(p,'~#c22b36',.034,q.x,q.y-.06,q.z+.08,{n:8})
  }
 }
 function wreath(p,x,y,z,r=.3){
  for(let k=0;k<34;k++){const a=k/34*tau;cone(p,pick(['#1f5f43','#2a7551','#174d38']),.07,.22,x+Math.cos(a)*r,y+Math.sin(a)*r,z+rand()*.05,{n:5,rx:rand(),rz:a+rand()*1.4})}
  for(let k=0;k<7;k++){const a=k/7*tau;ball(p,'~#d23a3f',.032,x+Math.cos(a)*r,y+Math.sin(a)*r,z+.11,{n:8})}
  bow(p,x,y-r,z+.12,.7)
 }
 function bow(p,x,y,z,s=1,c='#c8283a'){for(const d of [-1,1]){ring(p,c,.085*s,.032*s,x+d*.085*s,y,z,{n:14,m:6,rz:d*.4});rod(p,c,[x,y,z],[x+d*.09*s,y-.2*s,z],.024*s)}ball(p,c,.045*s,x,y,z+.02,{n:8})}
 function gift(p,x,y,z,s=.4,c='#b9303c',tie='#f3c65a',o={}){
  const g=group(p,x,y,z),h=s*(o.h||.8);g.rotation.y=o.ry||0;box(g,c,s,h,s,0,h/2,0);box(g,'~'+tie,s*1.02,h*1.01,s*.16,0,h/2,0,{r:.01});box(g,'~'+tie,s*.16,h*1.01,s*1.02,0,h/2,0,{r:.01});bow(g,0,h+.05*s,0,s*2,'~'+tie);return g
 }
 const covers=['#8b2f39','#2f5d62','#c28a3a','#4d3f6b','#3e6b46','#a4552e','#273a5c','#d9c7a0']
 function books(p,x,y,z,w,h=.36,d=.24,o={}){
  let u=0;const g=group(p,x,y,z);g.rotation.y=o.ry||0
  while(u<w-.05){
   const t=.045+rand()*.06,k=h*(.72+rand()*.28),lean=rand()<.12?.16:0,c=pick(o.colours||covers)
   box(g,c,t,k,d,u+t/2+lean*.1,k/2,0,{r:.012,rz:-lean});if(rand()<.6)box(g,'%#d9ab55',t*1.02,.016,d*1.01,u+t/2+lean*.1,k*.78,0,{r:.002,rz:-lean})
   u+=t+.006+lean*.3
  }
 }
 const pile=(p,x,y,z,n=4,s=1)=>{for(let k=0,h=y;k<n;k++){const t=.05+rand()*.04;box(p,pick(covers),.4*s,t,.29*s,x+(rand()-.5)*.05,h+t/2,z,{ry:(rand()-.5)*.6,r:.012});box(p,'#f3e6c8',.385*s,t*.7,.28*s,x+.01,h+t/2,z+.008,{r:.004});h+=t}}
 function shelf(p,x,y,z,w,d=.3,c='#6b4128'){box(p,c,w,.06,d,x,y,z);for(const s of [-1,1]){box(p,c,.05,.2,d*.75,x+s*(w/2-.14),y-.12,z-.02);}}
 function mug(p,x,y,z,c='#c8384a'){cyl(p,'~'+c,.075,.15,x,y+.075,z,{n:18});ring(p,'~'+c,.05,.016,x+.085,y+.08,z,{n:14});cyl(p,'#4a2a1c',.064,.01,x,y+.147,z,{n:16})}
 function jar(p,x,y,z,r,h,fill,o={}){
  // Glass is drawn as a bright rim and a lid; the sweets inside do the rest.
  const colours=[].concat(fill);for(let k=0;k<(o.n||26);k++){const a=rand()*tau,q=Math.sqrt(rand())*r*.78;ball(p,'~'+pick(colours),o.s||.045,x+Math.cos(a)*q,y+.04+(k/(o.n||26))*h*(o.f||.72),z+Math.sin(a)*q,{n:8})}
  const glass=new T.Mesh(new T.CylinderGeometry(r,r,h,24,1,true),glassPaint);glass.position.set(x,y+h/2,z);glass.renderOrder=4;p.add(glass)
  ring(p,'~#dff0f2',r,.012,x,y+.012,z,{rx:Math.PI/2,n:28,m:5});if(o.lid!==false){cyl(p,o.lid||'%#c99b4c',r*1.03,.06,x,y+h+.02,z);ball(p,o.lid||'%#c99b4c',r*.18,x,y+h+.08,z,{n:10})}
 }
 function gear(p,c,r,teeth,d,x,y,z,o={}){
  const s=new T.Shape(),n=teeth*4;for(let k=0;k<n;k++){const a=(k+.5)/n*tau,q=k%4<2?r:r*(1-.17*Math.min(1,10/teeth));s[k?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}
  const hole=(x,y,q)=>{const h=new T.Path();h.absarc(x,y,q,0,tau,true);s.holes.push(h)};hole(0,0,r*.12);const k=o.spokes??5;if(k)for(let j=0;j<k;j++){const a=j/k*tau;hole(Math.cos(a)*r*.48,Math.sin(a)*r*.48,r*.17)}
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1,curveSegments:10});g.translate(0,0,-d/2);const m=at(put(p,g,c,x,y,z),o);cyl(p,'%#7a5630',r*.2,d*1.9,x,y,z,{rx:Math.PI/2,n:12});return m
 }
 function stocking(p,x,y,z,c='#b9303c',s=1){const g=group(p,x,y,z);g.scale.setScalar(s);box(g,c,.17,.34,.1,0,-.2,0,{r:.05});box(g,c,.28,.14,.11,.06,-.38,0,{r:.06});box(g,'#fff3e0',.2,.1,.13,0,-.03,0,{r:.04});return g}
 function plant(p,x,y,z,s=1,pot='#b4583a'){const g=group(p,x,y,z);g.scale.setScalar(s);cyl(g,pot,.1,.2,0,.1,0,{top:.14});for(let k=0;k<9;k++){const a=k/9*tau;ball(g,k%2?'#c5283c':'#de4450',.08,Math.cos(a)*.13,.32+(k%3)*.05,Math.sin(a)*.13,{n:8,s:[1.3,.35,.8],ry:-a,rz:.5})}for(let k=0;k<6;k++){const a=k/6*tau+.3;ball(g,'#2c6b45',.09,Math.cos(a)*.17,.23,Math.sin(a)*.17,{n:8,s:[1.4,.3,.8],ry:-a})}ball(g,'~#ffd05c',.03,0,.42,0,{n:8});return g}
 function picture(p,x,y,z,w,h,draw,c='%#b98a45',o={}){box(p,c,w+.12,h+.12,.05,x,y,z);return sign(p,w,h,draw,x,y,z+.032,o)}
 function stool(p,x,z,h=.62,r=.24,c='#8a5733',top='#b9303c'){cyl(p,c,r,.07,x,h,z);ball(p,top,r*.95,x,h+.03,z,{s:[1,.28,1]});for(let k=0;k<3;k++){const a=k/3*tau+.5;rod(p,c,[x+Math.cos(a)*r*.6,h,z+Math.sin(a)*r*.6],[x+Math.cos(a)*r*1.05,0,z+Math.sin(a)*r*1.05],.028)}}
 function rug(p,x,z,w,d,main,line,accent,o={}){
  const m=sign(p,w,d,(g,W,H)=>{
   if(o.round){g.beginPath();g.ellipse(W/2,H/2,W/2,H/2,0,0,7);g.clip()}
   g.fillStyle=main;g.fillRect(0,0,W,H)
   if(o.round)for(let k=0;k<9;k++){g.strokeStyle=[line,accent,main][k%3];g.lineWidth=H*.034;g.beginPath();g.ellipse(W/2,H/2,W*(.485-k*.052),H*(.485-k*.052),0,0,7);g.stroke()}
   else{
    g.strokeStyle=line;g.lineWidth=H*.03;g.strokeRect(H*.06,H*.06,W-H*.12,H-H*.12);g.lineWidth=H*.012;g.strokeRect(H*.12,H*.12,W-H*.24,H-H*.24)
    const s=H*.1;for(let u=H*.24;u<W-H*.2;u+=s*1.5)for(let v=H*.24;v<H*.8;v+=s*1.36){g.save();g.translate(u,v);g.strokeStyle=g.fillStyle=(Math.round(u/s/1.5)+Math.round(v/s/1.36))%2?line:accent;g.lineWidth=s*.12;g.rotate(Math.PI/4);if((Math.round(u/s)+Math.round(v/s))%3)g.fillRect(-s*.2,-s*.2,s*.4,s*.4);else for(let k=0;k<3;k++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(-s*.42,0);g.lineTo(s*.42,0);g.stroke()}g.restore()}
   }
   // Woven threads.
   for(let v=0;v<H;v+=3){g.fillStyle=v%6?'rgba(0,0,0,.09)':'rgba(255,255,255,.05)';g.fillRect(0,v,W,1.4)}
  },x,.024,z,{rx:-Math.PI/2,px:150,clear:o.round});m.receiveShadow=true;if(o.ry)m.rotation.z=o.ry
  if(!o.round&&!o.ry)for(const s of [-1,1])for(let k=0;k<d*16;k++)box(p,'#e9d9b8',.11,.014,.018,x+s*(w/2+.045),.016,z-d/2+(k+.5)/16,{r:.004,ry:(rand()-.5)*.4})
  return m
 }

 // ---------- the walls, the roof and the window ----------
 const W=4.1,EAVE=3.45,RIDGE=5.5,BACK=-3,FRONT=9
 function wall(p,half,top,hole,o){
  const wide=(y,m=0)=>{let a=half;if(top(0)>EAVE&&y>EAVE)a=half*(RIDGE-y)/(RIDGE-EAVE);return Math.max(0,a-m)}
  const shape=new T.Shape();shape.moveTo(-half,0);shape.lineTo(half,0);shape.lineTo(half,top(half));if(top(0)>top(half))shape.lineTo(0,top(0));shape.lineTo(-half,top(half));shape.closePath()
  if(hole){const h=new T.Path(),{x,y,w,h:t}=hole;h.moveTo(x-w/2,y-t/2);h.lineTo(x-w/2,y+t/2);h.lineTo(x+w/2,y+t/2);h.lineTo(x+w/2,y-t/2);h.closePath();shape.holes.push(h)}
  const still=m=>{m.castShadow=false;return m}
  if(o.kind==='paper'){
   const map=canvas(256,256,o.paper);map.wrapS=map.wrapT=T.RepeatWrapping
   const g=new T.ShapeGeometry(shape),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)/1.1,uv.getY(k)/1.1)
   const m=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.9}));m.receiveShadow=true;p.add(m)
   // Panelling up to the hip.
   for(let x=-half+.4;x<half;x+=.8){still(box(p,o.trim,.78,1.12,.07,x,.56,.03,{r:.015}));still(box(p,o.panel||o.trim,.54,.8,.05,x,.58,.075,{r:.03}))}
   still(box(p,o.trim,half*2,.09,.15,0,1.15,.07));still(box(p,o.trim,half*2,.18,.12,0,.09,.07))
   return
  }
  still(put(p,new T.ShapeGeometry(shape),o.wall))
  const shades=o.shades||[o.wall],clear=(a,b,y,r)=>hole&&Math.abs(y-hole.y)<hole.h/2+r&&b>hole.x-hole.w/2-r&&a<hole.x+hole.w/2+r
  if(o.kind==='log'){
   const r=.2;for(let y=r;y<top(0);y+=r*1.9){const a=wide(y,.02);if(a<.15)break
    const spans=clear(-a,a,y,r*.4)?[[-a,hole.x-hole.w/2],[hole.x+hole.w/2,a]]:[[-a,a]]
    for(const [u,v] of spans)if(v-u>.05){still(cyl(p,pick(shades),r,v-u,(u+v)/2,y,-.04,{rz:Math.PI/2,n:14}));for(let k=0;k<(v-u)*1.2;k++)still(box(p,o.dark||'#4a2a1c',.12+rand()*.3,.012,.01,u+rand()*(v-u),y+(rand()-.5)*.14,r-.045,{r:.002}))}
   }
  }else if(o.kind==='plank'){
   const w=.42;for(let x=-half+w/2;x<half;x+=w){
    const h=Math.min(top(x-w/2),top(x+w/2),top(x)),spans=clear(x-w/2,x+w/2,hole?.y,0)?[[0,hole.y-hole.h/2],[hole.y+hole.h/2,h]]:[[0,h]]
    for(const [u,v] of spans){still(box(p,pick(shades),w-.015,v-u,.08,x,(u+v)/2,.02,{r:.018}));for(let k=0;k<3;k++)still(ball(p,o.dark||'#4a2a1c',.02,x+(rand()-.5)*.25,u+rand()*(v-u),.062,{n:6,s:[1,1.7,.3]}))}
   }
   still(box(p,o.trim,half*2,.16,.12,0,.08,.07))
  }else{
   // Plaster between timbers.
   const beam=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]);still(box(p,o.trim,d,.2,.12,(a[0]+b[0])/2,(a[1]+b[1])/2,.04,{rz:Math.atan2(b[1]-a[1],b[0]-a[0])}))}
   beam([-half,.12],[half,.12]);beam([-half,EAVE-.05],[half,EAVE-.05]);const step=half*2/Math.round(half*2/1.64)
   for(let x=-half;x<=half+.01;x+=step)if(!clear(x-.1,x+.1,hole?.y,0))beam([x,0],[x,EAVE])
   if(top(0)>EAVE){beam([0,EAVE],[0,RIDGE]);for(const s of [-1,1]){beam([s*half*.5,EAVE],[s*half*.5,EAVE+(RIDGE-EAVE)*.5]);beam([s*half*.48,EAVE],[0,EAVE+.95])}}
   for(let k=0;k<70;k++){const x=(rand()*2-1)*half*.95,y=rand()*EAVE,r=.14+rand()*.2;if(!clear(x-r,x+r,y,r))still(ball(p,rand()<.5?o.wall:o.shades?.[0]||o.wall,r,x,y,-.004,{n:7,s:[1,.7,.05]}))}
  }
 }
 function shell(o){
  const room=group(root),win=o.window||{x:0,y:2.1,w:1.7,h:1.45},out=o.out||.0
  const back=group(room,0,0,BACK);wall(back,W,x=>EAVE+(RIDGE-EAVE)*(1-Math.abs(x)/W),win,o)
  for(const s of [-1,1]){const g=group(room,s*W,0,(BACK+FRONT)/2);g.rotation.y=-s*Math.PI/2;wall(g,(FRONT-BACK)/2,()=>EAVE,null,o)}
  const still=m=>{m.castShadow=false;return m}
  // Floorboards of random lengths.
  still(box(room,o.gap||'#24140f',W*2,.05,FRONT-BACK,0,-.05,(BACK+FRONT)/2))
  const bw=o.board||.46;for(let x=-W+bw/2,k=0;x<W;x+=bw,k++)for(let z=BACK-rand()*2;z<FRONT;){const l=1.8+rand()*2.2;still(box(room,pick(o.floor),bw-.014,.06,l-.014,x,-.03,z+l/2,{r:.012}));z+=l}
  // The roof from the inside.
  const slope=Math.atan2(RIDGE-EAVE,W),len=Math.hypot(RIDGE-EAVE,W)
  for(const s of [-1,1]){
   const g=group(room,s*W/2,(EAVE+RIDGE)/2,(BACK+FRONT)/2);g.rotation.z=-s*slope
   for(let k=0;k<8;k++)still(box(g,pick(o.roof),len/8-.012,.06,FRONT-BACK,-len/2+(k+.5)*len/8,.06,0,{r:.015}))
   for(let z=BACK+.35;z<FRONT;z+=1.75)still(box(g,o.beam,len,.2,.17,0,-.06,z-(BACK+FRONT)/2))
  }
  still(box(room,o.beam,.24,.26,FRONT-BACK,0,RIDGE-.17,(BACK+FRONT)/2));for(const s of [-1,1])still(box(room,o.beam,.22,.24,FRONT-BACK,s*(W-.08),EAVE,(BACK+FRONT)/2))
  if(o.tie!==undefined){still(box(room,o.beam,W*2,.22,.22,0,EAVE+.14,o.tie));still(rod(room,o.beam,[0,EAVE+.2,o.tie],[0,RIDGE-.2,o.tie],.09))}
  frame(room,win,o);return {room,win,W,EAVE,RIDGE,BACK}
 }
 function frame(p,{x,y,w,h},o){
  const c=o.sash||'#fff3df',z=BACK
  for(const s of [-1,1]){box(p,c,.12,h+.2,.24,x+s*(w/2+.02),y,z);box(p,c,w+.2,.12,.24,x,y+s*(h/2+.02),z)}
  const n=o.panes||[2,2];for(let k=1;k<n[0];k++)box(p,c,.05,h,.07,x-w/2+k*w/n[0],y,z-.02);for(let k=1;k<n[1];k++)box(p,c,w,.05,.07,x,y-h/2+k*h/n[1],z-.02)
  box(p,c,w+.42,.07,.36,x,y-h/2-.08,z+.12)
  // Snow gathers in the corners outside.
  for(let k=0;k<9;k++)ball(p,'!#e8f1ff',.1+rand()*.07,x-w/2+(k+.5)*w/9,y-h/2+.02,z-.14,{n:8,s:[1.4,.7+Math.abs(k-4)*.1,.5]})
  if(o.curtain){const g=group(p,x,y,z+.16);rod(g,'%#b98a45',[-w/2-.4,h/2+.22,0],[w/2+.4,h/2+.22,0],.025);for(const s of [-1,1]){ball(g,'%#b98a45',.05,s*(w/2+.42),h/2+.22,0,{n:10});for(let k=0;k<5;k++)cyl(g,o.curtain[k%o.curtain.length],.075-.01*(k%2),h+.42,s*(w/2+.32-k*.085),-.02,.02*(k%2),{n:10,top:.05});box(g,'%#d9ab55',.36,.05,.14,s*(w/2+.14),-.18,.01)}}
 }
 // The village outside: painted light, deep blue dusk, and room for the snow between.
 function village(win,seedShift=0){
  const g=group(root,win.x*1.38+.35,0,BACK);g.scale.setScalar(.6);for(let k=0;k<seedShift;k++)rand()
  const sky=new T.Mesh(new T.PlaneGeometry(34,20),new T.MeshBasicMaterial({toneMapped:false,map:canvas(1024,600,(c,w,h)=>{
   const f=c.createLinearGradient(0,0,0,h);f.addColorStop(0,'#0c1b3f');f.addColorStop(.42,'#25457e');f.addColorStop(.62,'#6d86b8');f.addColorStop(.72,'#d99a8f');f.addColorStop(1,'#ffd4a0');c.fillStyle=f;c.fillRect(0,0,w,h)
   for(let k=0;k<240;k++){c.fillStyle=`rgba(255,248,225,${.3+rand()*.7})`;c.beginPath();c.arc(rand()*w,rand()*h*.55,.5+rand()*1.3,0,7);c.fill()}
   // The curve of the glass dome.
   c.strokeStyle='rgba(215,236,255,.35)';c.lineWidth=3;c.beginPath();c.arc(w/2,h*1.02,h*.86,Math.PI*1.08,Math.PI*1.92);c.stroke();c.lineWidth=8;c.strokeStyle='rgba(225,242,255,.22)';c.beginPath();c.arc(w/2,h*1.02,h*.845,Math.PI*1.2,Math.PI*1.33);c.stroke()
  })}));sky.position.set(0,4.4,-13);g.add(sky)
  ball(g,'!#cfe0fb',9,0,-8.3,-9,{s:[1.6,1,.8],n:30})
  const pine=(x,z,s)=>{const y=ground(x,z);for(let k=0;k<3;k++){cone(g,'!#1d5548',(.62-k*.15)*s,.8*s,x,y+(.55+k*.46)*s,z,{n:9});cone(g,'!#eef5ff',(.4-k*.1)*s,.42*s,x,y+(.75+k*.46)*s,z,{n:9})}}
  const ground=(x,z)=>-8.3+9*Math.sqrt(Math.max(.01,1-(x/14.4)**2-((z+9)/7.2)**2))
  const hut=(x,z,s,c,r)=>{const q=group(g,x,ground(x,z)-.05,z);q.scale.setScalar(s);q.rotation.y=r;box(q,'!#8e5138',1.5,.95,1.2,0,.47,0);plate(q,'!#8e5138',[[-.75,0],[.75,0],[0,.62]],1.2,0,.93,-.6)
   for(const d of [-1,1]){box(q,'!'+c,1.12,.08,1.5,d*.46,1.28,0,{rz:-d*.69});box(q,'!#f4f8ff',1.08,.1,1.44,d*.47,1.36,0,{rz:-d*.69});box(q,'*#ffc45c',.28,.3,.03,d*.42,.55,.61);halo(q,1,d*.42,.55,.7,'#ff9d3c',.4)}
   box(q,'!#4a2a3a',.3,.6,.04,0,.3,.61);box(q,'!#7c3b33',.2,.5,.2,.38,1.6,-.2);box(q,'!#f4f8ff',.26,.08,.26,.38,1.88,-.2)}
  const lift=win.y-2.1;g.position.y=win.y-.82
  hut(-1.55,-5.3,.8,'#b23a35',.4);hut(1.6,-5.5,.8,'#2d5fa6',-.4);hut(-5.4,-7.4,1.1,'#1a735f',.5);hut(5.4,-7.6,1.1,'#a3356b',-.5)
  for(const [x,z,s] of [[-2.5,-4.6,.72],[2.45,-4.7,.6],[-4,-6.4,1.1],[4.1,-6.6,1.1],[-7,-7,1.4],[7,-7,1.4],[-1.7,-8.2,1],[1.9,-8.4,1.1],[-3.6,-4,.8],[3.9,-4.2,.8]])pine(x,z,s)
  // The great tree in the middle of it all.
  const tree=group(g,0,0,-6.4),ty=ground(0,-6.4);tree.position.y=ty;tree.scale.setScalar(.78);for(let k=0;k<5;k++){cone(tree,'!#1b5c47',1.02-k*.18,.9,0,.6+k*.46,0,{n:12});cone(tree,'!#e9f3ff',(1.02-k*.18)*.6,.4,0,.8+k*.46,0,{n:12});for(let j=0;j<6;j++){const a=(j+.5*(k%2))/6*Math.PI-.05,r=(1-k*.18);ball(tree,['*#ffd36a','*#ff6b5e','*#8cc8ff'][(j+k)%3],.045,Math.cos(a)*r*.86,.32+k*.46,Math.sin(a)*r*.86,{n:6})}}
  ball(tree,'*#ffe08a',.1,0,3.02,0,{n:8});halo(tree,1.7,0,3.02,0.1,'#ffc24d',.8)
  for(const x of [-.95,.95]){const y=ground(x,-4.6);rod(g,'!#2b3140',[x,y,-4.6],[x,y+.85,-4.6],.025);box(g,'*#ffd27a',.13,.17,.13,x,y+.92,-4.6);halo(g,.9,x,y+.92,-4.5,'#ffab4a',.6)}
  return snowfall(win,lift)
 }
 function snowfall(win,lift){
  const n=260,p=[],s=[];for(let k=0;k<n;k++){const z=rand();p.push((rand()-.5)*(3+z*6),rand()*6,-.35-z*4.5);s.push(rand())}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('aSeed',new T.Float32BufferAttribute(s,1))
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:3},uPixel:{value:900},uGust:{value:0}},
   vertexShader:`attribute float aSeed;uniform float uTime,uPixel,uGust;void main(){vec3 p=position;p.y=mod(p.y-uTime*(.35+aSeed*.4),6.)-1.;p.x+=sin(uTime*.7+aSeed*40.)*.2+uGust*sin(aSeed*31.+uTime*3.);p.y+=uGust*.6*sin(aSeed*17.+uTime*4.);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(16.,(.03+aSeed*.045)*uPixel/-mv.z);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:'void main(){float a=smoothstep(.5,.12,length(gl_PointCoord-.5));if(a<.02)discard;gl_FragColor=vec4(1.,1.,1.,a*.95);}'})
  const o=new T.Points(geo,m);o.position.set(win.x,lift,BACK);o.frustumCulled=false;root.add(o);return m.uniforms
 }
 return {T,root,rand,pick,box,ball,cyl,cone,ring,lathe,tube,rod,plate,group,move,sign,text,halo,candle,lantern,garland,wreath,bow,gift,books,pile,shelf,mug,jar,gear,stocking,plant,picture,stool,rug,shell,village,put,covers,flames,
  // Fuse everything once the room is furnished.
  finish(){bake(root);lives.forEach(bake)}
 }
}
const glassPaint=new T.MeshStandardMaterial({color:'#e8f7fa',roughness:.08,metalness:.1,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false})
export {glassPaint}
