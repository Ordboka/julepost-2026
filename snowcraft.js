import * as T from './vendor/three.module.min.js'
import {add} from './train.js'

// Shared craft for the toy railway: soft snowy firs, glowing lamps, shimmering water
// and one clock that keeps them all alive. Everything still is fused into very few meshes.
export const clock={value:0},tau=Math.PI*2
export const white='#e6eefc',frost='#c3d5f2',ink='#20233c',wood='#7d4633',fir='#1c6a55',gold='#f0b84a',red='#c42d38'
export const warm=['#ffe2a0','#ffcf78','#ffc163','#ffeec6']
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const live=o=>{o.userData.live=true;return o}
export function dice(seed){return ()=>(seed=seed*16807%2147483647)/2147483647}

// One fir, a metre high: four drooping skirts, each with a scalloped pillow of snow on top.
export const pineGeo=(()=>{
 const N=9,rows=[],p=[],c=[],ix=[],dark='#0f4442',mid='#1d6b57'
 rows.push([.035,0,wood,0],[.035,.2,wood,0])
 for(let k=0;k<4;k++){
  const y=.13+k*.2,r=.32-k*.07
  rows.push([r*.4,y+.05,dark,0],[r,y,dark,1],[r*.94,y+.035,mid,1],[r*.78,y+.085,mid,1],[r*.8,y+.1,white,1],[r*.6,y+.165,white,.5],[r*.34,y+.24,white,0])
 }
 rows.push([.001,1,white,0])
 const q=new T.Color()
 rows.forEach(([r,y,col,w],n)=>{for(let j=0;j<=N;j++){
  const a=j%N/N*tau+n*.012,f=1-w*.13*(j%N%2);p.push(Math.sin(a)*r*f,y+w*.02*(j%N%2),Math.cos(a)*r*f);q.set(col).toArray(c,c.length)
  if(n&&j<N){const o=(n-1)*(N+1)+j,u=o+N+1;ix.push(o,o+1,u,o+1,u+1,u)}
 }})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g
})()
export const painted=new T.MeshStandardMaterial({vertexColors:true,roughness:.8})

// All the lamps of one place are a single mesh of little squares that turn to the viewer.
export function glows(parent,list){
 const p=[],c=[],k=[],s=[],ix=[],q=new T.Color()
 list.forEach(([x,y,z,size=.5,tint='#ffb254',flicker=.15],n)=>{
  q.set(tint).convertLinearToSRGB()
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x,y,z);c.push(q.r,q.g,q.b);k.push(u,v);s.push(size/2,flicker,n*2.4%tau)}
  ix.push(n*4,n*4+1,n*4+2,n*4,n*4+2,n*4+3)
 })
 const g=new T.BufferGeometry()
 for(const [name,a,w] of [['position',p,3],['tint',c,3],['corner',k,2],['info',s,3]])g.setAttribute(name,new T.Float32BufferAttribute(a,w))
 g.setIndex(ix)
 const m=new T.Mesh(g,glowPaint);m.frustumCulled=false;m.raycast=()=>{};m.renderOrder=3;live(m);parent.add(m);return m
}
const glowPaint=new T.ShaderMaterial({transparent:true,depthWrite:false,...add,uniforms:{time:clock},
 vertexShader:`attribute vec3 tint,info;attribute vec2 corner;uniform float time;varying vec2 v;varying vec3 c;
  void main(){v=corner;c=tint*(1.-info.y*(.5+.5*sin(time*2.6+info.z*3.)));vec4 q=modelViewMatrix*vec4(position,1.);
   q.xy+=corner*info.x*length(modelMatrix[0].xyz);q.z+=.16;gl_Position=projectionMatrix*q;}`,
 fragmentShader:`varying vec2 v;varying vec3 c;void main(){float d=max(0.,1.-length(v));gl_FragColor=vec4(c*(d*d*d*.8+smoothstep(.8,1.,d)*.35),1.);}`})

// A round pond. Lamps are [x,z,colour,width]; each one trails a shimmering streak towards us.
export function pond(parent,r,lamps,{y=.07,deep='#0f3f63',sky='#5f8fc4'}={}){
 const pts=lamps.slice(0,8);while(pts.length<8)pts.push([99,0,'#000',1])
 const m=new T.Mesh(new T.CircleGeometry(r,48),new T.ShaderMaterial({
  uniforms:{time:clock,at:{value:pts.map(([x,z,,w=.2])=>vec(x,z,w))},hue:{value:pts.map(q=>new T.Color(q[2]))},deep:{value:new T.Color(deep)},sky:{value:new T.Color(sky)},r:{value:r}},
  vertexShader:'varying vec2 w;void main(){w=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 w;uniform float time,r;uniform vec3 at[8],hue[8],deep,sky;
   void main(){
    float n=sin(w.y*17.+w.x*3.+time*1.3)+sin(w.y*27.-w.x*5.-time*1.7)+.7*sin(w.y*41.+w.x*9.+time*2.1);
    vec3 c=mix(deep,sky,.2+.25*smoothstep(1.,-1.,w.y/r))+sky*.45*smoothstep(1.,2.3,n);
    for(int i=0;i<8;i++){float d=w.y-at[i].y;if(d<0.)continue;float x=(w.x-at[i].x+n*.025)/(at[i].z*(.8+d*.3));c+=hue[i]*exp(-x*x)*(.4+.6*smoothstep(-.8,1.5,n))*exp(-d*.45)*.9;}
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}))
 m.rotation.x=-Math.PI/2;m.position.y=y;live(m);parent.add(m);return m
}

// A workbench for one model: every shape has unit size and one shared colour, ready to be fused.
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8),bead=new T.SphereGeometry(1,6,4),paints=new Map(),lamps=new Map()
const paint=c=>{if(!paints.has(c))paints.set(c,new T.MeshStandardMaterial({color:c}));return paints.get(c)}
export const lit=c=>{if(!lamps.has(c))lamps.set(c,new T.MeshBasicMaterial({color:c}));return lamps.get(c)}
export function bench(p,random){
 const put=(geo,c,x=0,y=0,z=0,at=p)=>{const m=new T.Mesh(geo,c.isMaterial?c:paint(c));m.position.set(x,y,z);at.add(m);return m}
 const box=(c,w,h,d,...at)=>{const m=put(cube,c,...at);m.scale.set(w,h,d);return m}
 const ball=(c,r,...at)=>{const m=put(sphere,c,...at);m.scale.setScalar(r);return m}
 const drop=(c,r,...at)=>{const m=put(bead,c,...at);m.scale.setScalar(r);return m}
 const disk=(c,r,h,x,y,z,at,top=r)=>put(new T.CylinderGeometry(top,r,h,16),c,x,y,z,at)
 const spire=(c,r,h,x,y,z,n=4,at=p)=>{const m=put(new T.ConeGeometry(r,h,n),c,x,y+h/2,z,at);if(n===4)m.rotation.y=Math.PI/4;return m}
 const plate=(c,pts,d,x,y,z,at)=>{const s=new T.Shape();pts.forEach(([a,b],k)=>s[k?'lineTo':'moveTo'](a,b));return put(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),c,x,y,z,at)}
 const turned=(c,pts,x,y,z,at,n=28)=>put(new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),n),c,x,y,z,at)
 const thread=(c,pts,r,at=p)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length*4,r,5),c,0,0,0,at)
 function rod(c,a,b,r,at){const d=b.clone().sub(a),m=put(new T.CylinderGeometry(r,r,d.length(),7),c,0,0,0,at);m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());return m}
 // A slab with any four corners.
 function slab(c,pts,th){
  const [a,b,d]=pts;if(b.clone().sub(a).cross(d.clone().sub(a)).y<0)pts=[...pts].reverse()
  const v=[...pts,...pts.map(q=>q.clone().setY(q.y-th))],f=[0,1,2,0,2,3,4,6,5,4,7,6]
  for(let k=0;k<4;k++){const n=(k+1)%4;f.push(k,k+4,n+4,k,n+4,n)}
  const g=new T.BufferGeometry().setFromPoints(f.map(k=>v[k]));g.computeVertexNormals();return put(g,c)
 }
 const pine=(x,z,h,y=0,at)=>{const m=put(pineGeo,painted,x,y,z,at);m.scale.setScalar(h);m.rotation.y=random()*tau;return m}
 const pane=(x,y,z,w,h,c=warm[random()*4|0],frame='#f6e6cb',at)=>{box(frame,w+.045,h+.045,.03,x,y,z,at);box(lit(c),w,h,.04,x,y,z+.006,at)}
 function wreath(x,y,z,r,at){
  put(new T.TorusGeometry(r,.32*r,6,14),fir,x,y,z,at);for(let j=0;j<6;j++)drop(j%2?red:lit(warm[0]),.2*r,x+r*Math.cos(j*tau/6),y+r*Math.sin(j*tau/6),z+.28*r,at)
  drop(red,.38*r,x,y-r,z+.3*r,at)
 }
 // Townsfolk, big enough to be seen from the train.
 const wool=['#d8404f','#2f8fc0','#f0ac34','#8d62cc','#36a37a','#ee7f50'],faces=['#f0bd8f','#a8643f','#d79a68','#ffd9b0']
 function folk(x,y,z,c=wool[random()*6|0],at,s=1){
  const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);(at||p).add(g)
  disk(c,.1,.22,0,.13,0,g,.05);ball(faces[random()*4|0],.075,0,.3,0,g);const hat=wool[random()*6|0];spire(hat,.082,.14,0,.33,0,8,g);drop(white,.03,0,.47,0,g);disk(hat,.07,.035,0,.235,0,g);return g
 }
 // Soft pillows of snow along a line.
 function drifts(a,b,n,r){for(let k=0;k<n;k++){const f=(k+.5)/n,m=ball(white,r*(.8+.5*random()),a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,a.z+(b.z-a.z)*f);m.scale.x*=1.45;m.scale.y*=.62}}
 const moved=(x=0,y=0,z=0)=>{const g=live(new T.Group());g.position.set(x,y,z);p.add(g);return g}
 return {put,box,ball,drop,disk,spire,plate,turned,thread,rod,slab,pine,pane,wreath,folk,drifts,moved}
}
