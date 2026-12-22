import * as T from './vendor/three.module.min.js'
import {bench,dice,pineGeo,painted} from './snowcraft.js'
import {fuse} from './scenery.js'
import {makers} from './home-shelf.js'

// Small things that have wandered from one world into another. Each turns up only when Dad has
// been where it came from. They are not secrets: nothing counts them, and they say one line each.
const tau=Math.PI*2,group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
const lamp=(c,k=1.3)=>{const m=new T.MeshBasicMaterial({color:c});m.color.multiplyScalar(k);return m}
let timer=0
function tell(text,ms=8000){
 const h=document.querySelector('#hint'),before=h.textContent===tell.last?tell.before:h.textContent
 tell.last=h.textContent=text;tell.before=before;clearTimeout(timer);timer=setTimeout(()=>{if(h.textContent===text)h.textContent=before},ms)
 window.Carols?.sfx('twinkle')
}
const tapper=(root,lines)=>{let n=0;return (ray,only)=>{if(!ray.intersectObject(root,true).length)return false;if(!only)tell(lines[n++%lines.length]);return true}}

// In the village: the straw goat from the railway, out in the snow between two cabins.
export function village({scene,groundY}){
 // In the open snow by the lamp post, where the cabins and the trees leave a gap.
 const a=51*tau/360,x=5.5*Math.sin(a),z=5.5*Math.cos(a),g=group(scene,x,groundY(x,z)-.03,z),b=bench(g,dice(65));makers[5](b,g);fuse(g);g.scale.setScalar(3.4);g.rotation.y=-.35
 g.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.castShadow=o.receiveShadow=true})
 const lines=['The straw goat from the railway. It seems to have followed you home.','It says nothing. It is a goat made of straw.'];let n=0
 return {g,tap:()=>tell(lines[n++%2])}
}

// On the railway: the whole village under glass, tied to the roof of the last coach.
export function railway({coach}){
 const g=group(coach,.1,2.42,0);g.scale.setScalar(1.12);const still=group(g),b=bench(still,dice(31))
 b.turned('#6b3f26',[[0,0],[.6,0],[.62,.05],[.5,.12],[.5,.2],[.56,.24],[0,.24]],0,0,0);b.turned('#d9a94f',[[.565,.225],[.58,.25],[.565,.275]],0,0,0)
 const snow=b.ball('#e9f1ff',.5,0,.26,0);snow.scale.y=.07
 for(let k=0;k<6;k++){const a=k*tau/6+.3,c=group(still,.29*Math.sin(a),.28,.29*Math.cos(a));c.rotation.y=a;b.box(['#a8443a','#7d4a30','#2f6a63'][k%3],.15,.11,.12,0,.055,0,c)
  for(const s of [-1,1]){const r=b.box('#f4f7ff',.105,.022,.15,s*.042,.135,0,c);r.rotation.z=-s*.75}
  for(const [u,v,ry] of [[0,.063,0],[.078,0,Math.PI/2]]){const w=b.box(lamp('#ffc65c',1.5),.05,.05,.006,u,.055,v,c);w.rotation.y=ry}}
 const tree=new T.Mesh(pineGeo,painted);tree.scale.setScalar(.44);tree.position.y=.28;still.add(tree)
 // Two straps, because the line is bumpy.
 for(const s of [-1,1])b.thread('#c8323a',[new T.Vector3(s*.3,-.02,.76),new T.Vector3(s*.42,.13,.56),new T.Vector3(s*.44,.25,.36),new T.Vector3(s*.44,.25,-.36),new T.Vector3(s*.42,.13,-.56),new T.Vector3(s*.3,-.02,-.76)],.022)
 fuse(still)
 // Glass shows at its edge, where the light has to go the long way round.
 const glass=new T.Mesh(new T.SphereGeometry(.56,32,24),new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec3 n,v;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
  fragmentShader:'varying vec3 n,v;void main(){float k=pow(1.-abs(dot(normalize(n),normalize(v))),2.4),s=smoothstep(.93,.97,dot(normalize(n),normalize(vec3(-.45,.6,.66))));gl_FragColor=vec4(mix(vec3(.55,.75,1.),vec3(1.),s),min(.95,.07+k*.9+s*.75));}'}));glass.position.y=.68;g.add(glass)
 return {g,tap:tapper(g,['The snow globe from Chapter One is on the roof today. All six lamps are lit.','Somebody has tied it down with two red straps. Very sensible.'])}
}

// On the flight: a toy train that has found its way to the top of the world and goes round the workshop.
export function flight({root,R,reduce}){
 const r=1.3,g=group(root,0,Math.sqrt(R*R-r*r)+.125,0),still=group(g),b=bench(still,dice(77))
 const ring=(c,w,y)=>{const m=b.put(new T.TorusGeometry(r,w,5,72),c,0,y,0);m.rotation.x=Math.PI/2;m.scale.z=.5;return m}
 ring('#eef4ff',.085,-.066).scale.z=1.1;for(const d of [-.034,.034]){const m=b.put(new T.TorusGeometry(r+d,.007,4,72),'#8b95a8',0,.036,0);m.rotation.x=Math.PI/2}
 for(let k=0;k<48;k++){const a=k*tau/48,s=b.box('#7a4a2f',.115,.012,.024,Math.sin(a)*r,.027,Math.cos(a)*r);s.rotation.y=a-Math.PI/2}
 fuse(still)
 const train=group(g),glow=lamp('#ffc65c',1.5)
 // Cars sit on the circle one behind another. Forward is +x at the top of the ring.
 ;[0,1,2].forEach(k=>{
  const a=-k*.25,c=group(train,Math.sin(a)*r,.045,Math.cos(a)*r),q=bench(c,dice(5));c.rotation.y=a;c.scale.setScalar(1.5)
  for(const x of [-.06,.06])for(const z of [-.04,.04]){const w=q.disk('#241d38',.024,.014,x,.02,z);w.rotation.x=Math.PI/2}
  if(!k){q.box('#241d38',.2,.022,.08,0,.036,0);const t=q.disk('#c8323a',.04,.12,.03,.085,0);t.rotation.z=Math.PI/2;q.box('#1f6b52',.07,.1,.085,-.062,.1,0);q.box('#f7f2ea',.09,.016,.1,-.062,.157,0);q.box(glow,.04,.036,.088,-.062,.112,0);q.disk('#241d38',.014,.05,.062,.145,0,undefined,.022);q.ball(glow,.017,.094,.088,0)}
  else{q.box('#241d38',.19,.02,.08,0,.036,0);q.box(k>1?'#c8323a':'#1f6b52',.185,.085,.082,0,.088,0);q.box('#f7f2ea',.2,.02,.094,0,.14,0);for(const x of [-.055,0,.055])q.box(glow,.032,.034,.086,x,.095,0)}
  fuse(c)
 })
 // It moves by itself whenever it is in the picture, and costs nothing when it is not.
 if(!reduce){let last=0;const m=train.children[0].children.find(o=>o.isMesh);m.onBeforeRender=()=>{const now=performance.now();train.rotation.y+=Math.min(.05,(now-last)/1000)*.34;last=now}}
 return {g,tap:tapper(g,['The toy train took a wrong turn somewhere, and is very happy about it.','Round and round the workshop. No timetable today.'])}
}
