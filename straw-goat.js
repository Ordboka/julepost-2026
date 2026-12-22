import * as T from './vendor/three.module.min.js'
import {fuse} from './scenery.js'

// The great straw goat, bundle by bundle: one for the square itself (evenings.js) and a small
// one beside the toy railway (station-models.js). It stands on y=0, about seven units to the tip
// of its horns, and looks along +x. Every straw is drawn in the vertices, so it needs no texture.
const vec=(x,y,z=0)=>new T.Vector3(x,y,z),{lerp,clamp}=T.MathUtils
const straw=new T.MeshStandardMaterial({vertexColors:true}),stalks=['#ffdf8c','#e8b24c','#c98d33'].map(color=>new T.MeshStandardMaterial({color}))
const ribbon=new T.MeshStandardMaterial({color:'#d3202f'}),snowy=new T.MeshStandardMaterial({color:'#f3f8ff'}),wood=new T.MeshStandardMaterial({color:'#7a4a30'})
const button=new T.MeshStandardMaterial({color:'#2a1a1c'}),eyeWhite=new T.MeshBasicMaterial({color:'#e6e0d2'})
const globe=new T.SphereGeometry(1,14,10),pebble=new T.SphereGeometry(1,9,6),blade=new T.ConeGeometry(.02,1,3,1,true).translate(0,.5,0),up=vec(0,1),axis=vec(0,0,1)

// `loose` leaves the joints free to move; without it the whole goat may be fused away.
export function strawGoat({loose=true}={}){
 let seed=40961;const random=()=>(seed=seed*16807%2147483647)/2147483647
 const joint=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);if(loose)g.userData.live=true;p?.add(g);return g}
 const add=(p,geo,m,at)=>{const o=new T.Mesh(geo,m);if(at)o.position.copy(at);p.add(o);return o}
 // A sheaf along a curve: ridged with single straws, drawn in wherever a red band is tied.
 function sheaf(p,path,radii,bands,{n=22,fray=0,band=.07}={}){
  const curve=new T.CatmullRomCurve3(path),len=curve.getLength(),rings=Math.max(6,Math.ceil(len/.13)),{normals,binormals}=curve.computeFrenetFrames(rings)
  const wide=f=>{const k=f*(radii.length-1),j=Math.min(radii.length-2,Math.floor(k));return lerp(radii[j],radii[j+1],k-j)}
  const pos=[],col=[],index=[],m=n*2,shade=Array.from({length:m},(_,j)=>j%2?.5+.5*random():.12*random()),dark=new T.Color('#935e22'),pale=new T.Color('#ffd97c'),c=new T.Color()
  for(let k=0;k<=rings;k++){
   const f=k/rings,at=curve.getPointAt(f);let r=wide(f)
   for(const b of bands)r*=1-.13*Math.exp(-(((f-b)*len/(.3*wide(b)+.05))**2))
   for(let j=0;j<m;j++){
    const a=j/m*Math.PI*2,q=r*(j%2?1.035:.95)*(1+.03*(random()-.5));pos.push(at.x+(normals[k].x*Math.cos(a)+binormals[k].x*Math.sin(a))*q,at.y+(normals[k].y*Math.cos(a)+binormals[k].y*Math.sin(a))*q,at.z+(normals[k].z*Math.cos(a)+binormals[k].z*Math.sin(a))*q)
    c.copy(dark).lerp(pale,clamp(shade[j]+.16*(random()-.5),0,1));col.push(c.r,c.g,c.b)
    if(k<rings){const l=(j+1)%m,o=k*m;index.push(o+j,o+l,o+m+j,o+l,o+m+l,o+m+j)}
   }
  }
  // Cut ends, pale as fresh stubble.
  for(const [k,flip] of [[0,1],[rings,0]]){
   const at=curve.getPointAt(k/rings),o=pos.length/3,t=curve.getTangentAt(k/rings).multiplyScalar(flip?-.05:.05);pos.push(at.x+t.x,at.y+t.y,at.z+t.z);c.set('#f6d58a');col.push(c.r,c.g,c.b)
   for(let j=0;j<m;j++){const a=k*m+j,b=k*m+(j+1)%m;flip?index.push(o,b,a):index.push(o,a,b)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals();add(p,g,straw)
  for(const f of bands){const o=add(p,new T.TorusGeometry(wide(f)*.9,band,6,20),ribbon,curve.getPointAt(f));o.quaternion.setFromUnitVectors(axis,curve.getTangentAt(f));o.scale.z=1.8}
  // A few straws never stay where they are told.
  const spike=(f,out,long)=>{
   const k=Math.round(f*rings),a=random()*6.28,d=normals[k].clone().multiplyScalar(Math.cos(a)).addScaledVector(binormals[k],Math.sin(a)),o=add(p,blade,stalks[random()*3|0],curve.getPointAt(f).addScaledVector(d,wide(f)*(out>.9?.9:random())))
   o.quaternion.setFromUnitVectors(up,d.multiplyScalar(out).addScaledVector(curve.getTangentAt(f),f<.5?-1:1).normalize());o.scale.set(1.2,long,1.2)
  }
  for(let k=0;k<len*7;k++)spike(random(),1.1+random(),.12+random()*.13)
  for(let k=0;k<fray;k++)spike(1,.15+.45*random(),.18+random()*.22)
 }
 const root=joint(null),body=joint(root,0,2.6)
 for(const [x,z] of [[1.12,.5],[1.12,-.5],[-1.12,.5],[-1.12,-.5]])sheaf(root,[vec(x*.96,2.75,z),vec(x,1.4,z*1.04),vec(x*1.03,.02,z*1.1)],[.33,.29,.27,.38],[.2,.42,.64,.86],{n:13,fray:12,band:.055})
 sheaf(body,[vec(-1.72,.52),vec(-.6,.44),vec(.6,.44),vec(1.72,.56)],[.74,.86,.84,.86,.78],[.09,.29,.5,.71,.91],{n:30,fray:16,band:.085})
 const neck=joint(body,1.2,.75)
 sheaf(neck,[vec(-.1,-.45),vec(.2,.55),vec(.42,1.62)],[.66,.55,.46,.44],[.36,.58,.8],{n:20})
 // A proper Christmas bow, tied at the throat.
 const bow=new T.Group();bow.position.set(.66,.62,-.36);bow.rotation.y=1.05;neck.add(bow)
 for(const d of [-1,1]){const l=add(bow,globe,ribbon,vec(d*.3,.06));l.scale.set(.32,.2,.12);l.rotation.z=d*.35;const t=add(bow,new T.BoxGeometry(.19,.95,.05),ribbon,vec(d*.2,-.48));t.rotation.z=d*.24}
 add(bow,globe,ribbon,vec(0,0,.05)).scale.setScalar(.15)
 const head=joint(neck,.42,1.7)
 sheaf(head,[vec(-.5,.2),vec(.2,.07),vec(1.22,-.3)],[.36,.47,.4,.27],[.42,.86],{n:18,fray:4,band:.055})
 const jaw=joint(head,.42,-.27)
 sheaf(jaw,[vec(-.05,0),vec(.35,-.12),vec(.68,-.27)],[.2,.17,.13],[],{n:10})
 sheaf(jaw,[vec(.5,-.2),vec(.52,-.6),vec(.42,-1.1)],[.17,.2,.06],[.2],{n:10,fray:14,band:.035})
 for(const d of [-1,1]){
  // The horns are half the goat: up, over and most of the way back to the tail.
  sheaf(head,[vec(-.02,.38,d*.17),vec(-.12,1.12,d*.3),vec(-.75,1.72,d*.46),vec(-1.6,1.72,d*.6),vec(-2.2,1.12,d*.68),vec(-2.3,.5,d*.66)],[.2,.215,.2,.17,.13,.06],[.03,.17,.31,.45,.59,.73,.87],{n:11,fray:3,band:.042})
  sheaf(head,[vec(-.18,.22,d*.34),vec(-.3,.24,d*.68),vec(-.42,.08,d*1.02)],[.1,.15,.04],[],{n:7,fray:4})
  add(head,globe,button,vec(.36,.25,d*.36)).scale.setScalar(.075);add(head,globe,button,vec(1.27,-.24,d*.12)).scale.setScalar(.045)
 }
 const tail=joint(body,-1.66,.92);sheaf(tail,[vec(.1,-.12),vec(-.22,.25),vec(-.32,.78)],[.17,.22,.13],[.3],{n:10,fray:18,band:.04})
 // Snow along the back and brow; it can be shaken off.
 const snow=joint(body);for(const [x,y,z,a,b,c] of [[-1.15,1.24,0,.5,.13,.42],[-.45,1.24,.03,.62,.14,.46],[.35,1.24,-.03,.6,.13,.45]])add(snow,globe,snowy,vec(x,y,z)).scale.set(a,b,c)
 for(const [x,y,z,a,b,c] of [[1.12,2.83,0,.26,.09,.22]])add(snow,globe,snowy,vec(x,y,z)).scale.set(a,b,c)
 // The timber it is built on.
 for(let k=0;k<7;k++)add(root,new T.BoxGeometry(3.5,.16,.3),wood,vec(0,-.08,(k-3)*.31))
 for(const x of [-1.5,0,1.5])add(root,new T.BoxGeometry(.26,.34,2.3),wood,vec(x,-.3))
 for(const x of [-1.76,1.76])add(root,globe,snowy,vec(x,-.02)).scale.set(.13,.09,1.05)
 // It only opens its eyes when it has a reason to.
 const eyes=loose?[-1,1].map(d=>{const g=joint(head,.42,.34,d*.33),pupil=joint(g);add(g,globe,eyeWhite).scale.setScalar(.19);add(pupil,globe,button).scale.setScalar(.095);add(pupil,globe,eyeWhite,vec(.05,.045,-.075)).scale.setScalar(.026);g.visible=false;return {g,pupil,d}}):[]
 const gaze=vec(0,0),goat={root,body,neck,head,jaw,tail,snow,
  // open 0 to 1; lx looks forward, ly up.
  look(open,lx=0,ly=0){for(const {g,pupil,d} of eyes){g.visible=open>.02;g.scale.set(Math.min(1.2,.5+open*.6),open,Math.min(1.2,.5+open*.6));pupil.position.copy(gaze.set((d<0?.5:.85)+lx,ly,d<0?-.75:-.4).normalize().multiplyScalar(.125))}},
  rest(){root.scale.set(1,1,1);root.position.copy(home);root.rotation.set(0,facing,0);body.rotation.set(0,0,0);body.scale.set(1,1,1);neck.rotation.set(0,0,0);head.rotation.set(0,0,0);jaw.rotation.set(0,0,0);tail.rotation.set(0,0,0);tail.scale.set(1,1,1);tail.visible=true;snow.visible=true;snow.scale.set(1,1,1);goat.look(0)},
  stand(x,y,z,turn){home.set(x,y,z);facing=turn;goat.rest();return goat}
 }
 const home=vec(0,0);let facing=0
 if(loose)for(const g of [tail,jaw,head,neck,body,snow,root])fuse(g)
 for(const {g,pupil} of eyes){fuse(pupil);fuse(g)}
 return goat
}

// Jackdaws, all in two draws. put(k,…) places one bird; `flap` runs from folded (0) to full wingbeats.
export function jackdaws(parent,n){
 const g=new T.Group(),coal=new T.MeshStandardMaterial({color:'#1f2233'}),grey=new T.MeshStandardMaterial({color:'#7f88a6'}),pale=new T.MeshStandardMaterial({color:'#f4f8ff'})
 const lump=(m,x,y,z,a,b,c)=>{const o=new T.Mesh(pebble,m);o.position.set(x,y,z);o.scale.set(a,b,c);g.add(o);return o}
 lump(coal,0,.17,0,.13,.13,.23).rotation.x=-.35;lump(grey,0,.29,.12,.105,.11,.11);lump(coal,0,.32,.17,.1,.1,.1);lump(coal,0,.12,-.27,.07,.025,.17)
 for(const d of [-1,1]){lump(pale,d*.075,.345,.225,.028,.03,.028);lump(coal,d*.082,.345,.248,.014,.016,.014)}
 const beak=new T.Mesh(new T.ConeGeometry(.035,.14,5),coal);beak.position.set(0,.3,.32);beak.rotation.x=Math.PI/2;g.add(beak)
 fuse(g);const mesh=g.children[0],many=(geo,m,c)=>{const o=new T.InstancedMesh(geo,m,c);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;o.userData.live=true;parent.add(o);return o}
 const wing=new T.BufferGeometry().setFromPoints([vec(0,0,.13),vec(.3,.03,.15),vec(.62,0,-.05),vec(.34,0,-.13),vec(0,0,-.14)]);wing.setIndex([0,1,3,0,3,4,1,2,3]);wing.computeVertexNormals()
 const bodies=many(mesh.geometry,mesh.material,n),wings=many(wing,new T.MeshStandardMaterial({color:'#31364d',side:T.DoubleSide}),n*2)
 const o=new T.Object3D(),w=new T.Object3D(),m=new T.Matrix4();o.rotation.order='YXZ'
 return {
  put(k,p,yaw,pitch,roll,flap,size=1){
   o.position.copy(p);o.rotation.set(pitch,yaw,roll);o.scale.setScalar(size);o.updateMatrix();bodies.setMatrixAt(k,o.matrix)
   for(const d of [0,1]){w.position.set(d?.07:-.07,.22,0);w.rotation.set(0,0,(d?1:-1)*flap*.9);w.scale.set((d?1:-1)*(flap?1:.01),1,1);w.updateMatrix();wings.setMatrixAt(k*2+d,m.multiplyMatrices(o.matrix,w.matrix))}
   bodies.instanceMatrix.needsUpdate=wings.instanceMatrix.needsUpdate=true
  }
 }
}
