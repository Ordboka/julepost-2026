import * as T from './vendor/three.module.min.js'
import {bake} from './bake.js'

// Three secrets around the Earth: something large in the ocean, a trapdoor at the very top,
// and a visitor on the far side who would like to help.
const tau=Math.PI*2,lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=t=>t*t*(3-2*t),ease=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t)
const back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2,hold=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const found={
 whale:['Special delivery, by sea mail.','Someone large is blowing bubbles in the ocean, west of Santa.'],
 toplight:['And that is how the presents get up to speed.','A small red light is blinking at the very top of the world.'],
 visitor:['Application approved. She gives milk, too.','Turn the Earth to its emptiest ocean. On a tiny island, somebody is watching a star that moves.']
}
window.Carols?.define?.({
 whaleSong:(t,{glide})=>{glide(t,210,340,.7,.075);glide(t+.65,340,170,.9,.075);glide(t+.1,420,660,.7,.018);glide(t+1.5,190,300,.5,.05)},
 breach:(t,{hiss,glide})=>{hiss(t,{f:500,to:2600,q:.5,vol:.26,dur:.9,attack:.08});glide(t,120,330,.7,.09)},
 bigsplash:(t,{hiss,strike})=>{hiss(t,{f:1400,to:180,q:.4,vol:.4,dur:1});hiss(t+.15,{f:3600,to:1200,q:.6,vol:.1,dur:1.1});strike(62,t,.2,'BASS')},
 fountain:(t,{hiss,strike})=>{hiss(t,{f:900,to:3000,q:.6,vol:.12,dur:2.4,attack:.25});[0,4,7,12,16,19,24].forEach((n,i)=>strike(523*2**(n/12),t+.2+i*.13,.045))},
 klaxon:(t,{glide})=>{for(let i=0;i<3;i++){glide(t+i*.26,466,455,.1,.05,'triangle');glide(t+i*.26+.12,622,610,.1,.05,'triangle')}},
 hatch:(t,{hiss,strike})=>{hiss(t,{f:240,to:700,q:1.2,vol:.17,dur:.7,attack:.2});strike(131,t+.62,.12,'WOOD');strike(196,t+.68,.08,'WOOD')},
 seesaw:(t,{strike,glide})=>{strike(175,t,.16,'WOOD');glide(t+.02,230,980,.2,.09)},
 bigseesaw:(t,{strike,glide})=>{strike(98,t,.24,'BASS');strike(147,t,.18,'WOOD');glide(t+.03,260,2100,.95,.06)},
 ufo:(t,{glide})=>{for(let i=0;i<5;i++){glide(t+i*.2,520+i*36,760+i*36,.1,.03);glide(t+i*.2+.1,760+i*36,520+i*36,.1,.03)}},
 beam:(t,{glide,strike})=>{glide(t,180,720,1.4,.04,'triangle');[0,2,4,6,8,10,12].forEach((n,i)=>strike(392*2**(n/12),t+i*.16,.03))},
 moo:(t,{glide})=>{glide(t,128,176,.22,.13,'triangle');glide(t+.2,176,118,.75,.13,'triangle');glide(t+.2,352,236,.7,.025,'triangle')},
 disco:(t,{strike})=>[0,7,3,10,7,14,10,19].forEach((n,i)=>strike(440*2**(n/12),t+i*.13,.05,'BOX'))
})

function clay(){
 const sphere=new T.SphereGeometry(1,20,14),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,16),spike=new T.ConeGeometry(1,1,18),mats=new Map()
 const mat=c=>{if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:1}));return mats.get(c)}
 const glow=c=>{const k='*'+c;if(!mats.has(k))mats.set(k,new T.MeshBasicMaterial({color:c}));return mats.get(k)}
 const group=(p,x=0,y=0,z=0,live=true)=>{const g=new T.Group();g.position.set(x,y,z);g.userData.live=live;p?.add(g);return g}
 const mesh=(p,geo,c,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);p.add(m);return m}
 const ball=(p,c,r,...xyz)=>{const m=mesh(p,sphere,c,...xyz);r.length?m.scale.set(...r):m.scale.setScalar(r);return m}
 const box=(p,c,w,h,d,...xyz)=>{const m=mesh(p,cube,c,...xyz);m.scale.set(w,h,d);return m}
 const cyl=(p,c,r,h,...xyz)=>{const m=mesh(p,tube,c,...xyz);m.scale.set(r,h,r);return m}
 const cone=(p,c,r,h,...xyz)=>{const m=mesh(p,spike,c,...xyz);m.scale.set(r,h,r);return m}
 const bow=(p,c,r,w,turn=tau,...xyz)=>mesh(p,new T.TorusGeometry(r,w,8,28,turn),c,...xyz)
 const rod=(p,c,a,b,r)=>{const m=cyl(p,c,r,a.distanceTo(b));m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(vec(0,1,0),b.clone().sub(a).normalize());return m}
 const gift=(p,c,s,...xyz)=>{const g=group(p,...xyz);box(g,c,s,s,s,0,s/2,0);box(g,'#ffd35a',s*.22,s*1.02,s*1.03,0,s/2,0);box(g,'#ffd35a',s*1.03,s*1.02,s*.22,0,s/2,0);for(const d of [-1,1]){const b=ball(g,'#ffd35a',[s*.22,s*.1,s*.12],d*s*.2,s*1.1,0);b.rotation.z=d*.5}return bake(g)}
 return {mat,glow,group,mesh,ball,box,cyl,cone,bow,rod,gift}
}
const colors=['#e2293f','#7a55d6','#19a08a','#3f86e0','#e0589f','#f08a30']

export function skySecrets({scene,camera,R,geo,sparks,reduce,sfx}){
 const {mat,glow,group,mesh,ball,box,cyl,cone,bow,rod,gift}=clay(),a=vec(),b=vec(),c=vec(),x=vec(),y=vec(),z=vec(),m4=new T.Matrix4(),q4=new T.Quaternion(),s3=vec(1,1,1)
 const cues=(act,t,list)=>{while(act.f<list.length&&t>=list[act.f][0])list[act.f++][1]()}
 const puff=(p,n,speed,color='#e8f6ff',life=.8,gravity=3)=>{if(!reduce)sparks.puff(p,{n,speed,color,life,gravity})}
 // A little pop-up stage in front of the globe. Like the six stops it stands nearly upright
 // on the screen, whichever way the Earth is turned, and only leans a little with the ground.
 function stage(lat,lon,lift,scale){
  const n=geo(lat,lon),g=group(scene),at=(out,px,py,pz=0)=>g.localToWorld(out.set(px,py,pz))
  g.scale.setScalar(scale)
  const face=()=>{
   z.copy(camera.position).normalize();const near=n.dot(z);g.visible=near>-.15;if(!g.visible)return false
   y.copy(n).addScaledVector(z,-near).multiplyScalar(.3).addScaledVector(camera.up,1).addScaledVector(z,-camera.up.dot(z)).normalize();const cos=.44
   y.multiplyScalar(Math.sqrt(1-cos*cos)).addScaledVector(z,cos)
   z.addScaledVector(y,-z.dot(y)).normalize();x.crossVectors(y,z)
   g.quaternion.setFromRotationMatrix(m4.makeBasis(x,y,z));g.position.copy(n).multiplyScalar(R).addScaledVector(z,lift);g.updateMatrixWorld()
   return true
  }
  return {n,g,at,face,visible:()=>n.dot(a.copy(camera.position).normalize())>.12}
 }

 // ---------- the whale ----------
 const sea=stage(21,-43,1.7,.86),whale=group(sea.g);whale.rotation.order='ZYX'
 // Whatever is under water stays out of sight.
 const surface=new T.Plane(),planes=[surface],wetMats=new Map(),wet=(s,Kind=T.MeshStandardMaterial)=>{const k=s+Kind.name;if(!wetMats.has(k)){const m=new Kind({color:s,clippingPlanes:planes,...(Kind===T.MeshStandardMaterial?{roughness:.6}:{fog:false})});wetMats.set(k,m)}return wetMats.get(k)},shine=s=>wet(s,T.MeshBasicMaterial)
 scene.onBeforeRender=renderer=>{renderer.localClippingEnabled=true}
 const afloat=()=>{if(!sea.face())return false;surface.setFromNormalAndCoplanarPoint(a.setFromMatrixColumn(sea.g.matrixWorld,1).normalize(),sea.g.position);return true}
 {
  // One smooth body: dark above, pale and pleated below, with the tail swept up.
  const rings=30,sides=22,p=[],col=[],idx=[],blue=new T.Color('#2f6fc0'),deep=new T.Color('#24549c'),cream=new T.Color('#eaf4ff'),groove=new T.Color('#bcd6f0')
  for(let i=0;i<=rings;i++){
   const f=i/rings,px=1.45-3.2*f,r=f<.36?.76*Math.sqrt(Math.max(0,1-((f-.36)/.36)**2)):lerp(.1,.76,(1-(f-.36)/.64)**1.35),up=f>.45?.95*(f-.45)**2*2:0
   for(let j=0;j<=sides;j++){
    const w=j/sides*tau,cy=Math.cos(w),k=cy<-.28+.5*Math.max(0,f-.55)?(j%2?groove:cream):f>.7?deep:blue
    p.push(px,up+cy*r*(cy<0?.86:1),Math.sin(w)*r*1.04);col.push(k.r,k.g,k.b)
    if(i<rings&&j<sides){const v=i*(sides+1)+j;idx.push(v,v+1,v+sides+1,v+1,v+sides+2,v+sides+1)}
   }
  }
  const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(p,3));shape.setAttribute('color',new T.Float32BufferAttribute(col,3));shape.setIndex(idx);shape.computeVertexNormals()
  mesh(whale,shape,new T.MeshStandardMaterial({vertexColors:true,roughness:.55,side:T.DoubleSide,clippingPlanes:planes}))
 }
 const trims=group(whale,0,0,0,false),fluke=group(whale,-1.7,.55,0),fins=[-1,1].map(d=>{const f=group(whale,.35,-.3,d*.66);const m=ball(f,wet('#2f6fc0'),[.24,.07,.46],-.05,-.05,d*.36);m.rotation.x=d*.5;return f})
 for(const d of [-1,1]){const m=ball(fluke,wet('#2f6fc0'),[.3,.08,.56],-.22,.06,d*.42);m.rotation.y=-d*.5}bake(fluke)
 for(const d of [-1,1]){
  ball(trims,wet('#f7a7b4'),[.12,.08,.05],.98,-.16,d*.53)
  const grin=bow(trims,wet('#1d3f78'),.3,.028,1.5,1.0,.08,d*.52);grin.rotation.set(0,d*.55,-2.4)
 }
 bake(trims)
 const lids=[-1,1].map(d=>{const e=group(whale,.86,.14,d*.68);e.rotation.y=d>0?.25:Math.PI-.25;ball(e,shine('#ffffff'),[.15,.18,.07]);ball(e,shine('#1b2340'),[.09,.12,.05],.02*d,0,.05);ball(e,shine('#ffffff'),.035,.03,.06,.1);return e})
 const hat=group(whale,.5,.68,0);{const o=group(hat,0,0,0,false),red=wet('#e2293f');bow(o,wet('#fff6e6'),.35,.11).rotation.x=Math.PI/2;cone(o,red,.36,.52,0,.25,0)}
 const tip=group(hat,0,.42,0);cone(tip,wet('#e2293f'),.2,.5,-.12,.12,0).rotation.z=.8;ball(tip,wet('#fff6e6'),.15,-.36,.32,0);bake(tip);bake(hat)
 whale.visible=false
 // Water, all of it: one crowd of drops shared by the bubbles, the splashes and the fountain.
 const D=170,drops=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:'#dff4ff',emissive:'#6fb7e8',emissiveIntensity:.55,roughness:.4}),D),dice=Array.from({length:D*3},(_,i)=>{const s=Math.sin(i*127.1+3.7)*43758.5;return s-Math.floor(s)})
 drops.frustumCulled=false;sea.g.add(drops);drops.visible=false
 const drop=(i,px,py,pz,s)=>drops.setMatrixAt(i,m4.compose(b.set(px,py,pz),q4,s3.setScalar(Math.max(s,.0001))))
 const waves=[0,1,2].map(()=>{const m=mesh(sea.g,new T.RingGeometry(.86,1,48),new T.MeshBasicMaterial({color:'#d6f2ff',transparent:true,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;return m})
 // A round of ocean for him to swim in, painted with a foamy edge.
 const pool=(()=>{const n=document.createElement('canvas');n.width=n.height=256;const g=n.getContext('2d'),f=g.createRadialGradient(128,128,20,128,128,127);f.addColorStop(0,'#2c86b8f2');f.addColorStop(.72,'#1a5f94e8');f.addColorStop(.84,'#4fb4d8c0');f.addColorStop(.9,'#e6fbffd0');f.addColorStop(1,'#bdeeff00');g.fillStyle=f;g.fillRect(0,0,256,256);const map=new T.CanvasTexture(n);map.colorSpace=T.SRGBColorSpace;const m=mesh(sea.g,new T.CircleGeometry(1,48),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,-.02,0);m.rotation.x=-Math.PI/2;m.visible=false;return m})()
 const flood=k=>{pool.visible=k>.02;pool.scale.set(2.35*k,1.5*k,1)}
 const wave=(i,age,px,size=1.6)=>{const w=waves[i],k=age/1.7;w.visible=k>0&&k<1;if(!w.visible)return;w.position.set(px,.01,0);w.scale.setScalar(.15+size*(1-(1-k)**2));w.scale.y*=.75;w.material.opacity=.75*(1-k)}
 const bands=(()=>{
  const n=document.createElement('canvas');n.width=n.height=512;const g=n.getContext('2d');g.lineWidth=9
  ;['#ff5a68','#ff9b3d','#ffe14f','#59d98b','#4db4ff','#a878ff'].forEach((s,i)=>{g.strokeStyle=s;g.beginPath();g.arc(256,256,250-i*8.4,0,tau);g.stroke()})
  const map=new T.CanvasTexture(n);map.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide})
 })()
 const rainbow=mesh(sea.g,new T.RingGeometry(1.95,2.45,72,1,0,Math.PI),bands,0,-.1,-.5);rainbow.visible=false;rainbow.scale.x=-1
 const cargo=colors.map(s=>gift(sea.g,s,.36));cargo.forEach(g=>g.visible=false)
 const whaleAct={id:'whale',dur:12.4,still:8.1,
  spots:()=>sea.visible()?[[...sea.at(a,0,.25).toArray(),1.05]]:[],
  idle(t){
   if(!afloat())return
   // A slow back rolls by, then a small spout.
   const n=t?t%5.2:1.3,rise=hold(n,.2,.9,2.6,3.4);flood(.62*rise);fluke.visible=false;whale.visible=rise>.02;whale.position.set(-.3+n*.17,-.98+.6*rise,0);whale.rotation.set(0,-.35,.1-.07*n);hat.visible=false;whale.scale.setScalar(.8)
   const q=n-1;drops.visible=q>0&&q<1.5
   if(drops.visible){for(let i=0;i<D;i++){const u=q*1.05-dice[i]*.5,w=dice[i+D]*tau;i<46&&u>0&&u<.9?drop(i,.25+Math.cos(w)*u*.5*dice[i+D*2],.02+arc(u/.9)*(.6+.45*dice[i+9]),Math.sin(w)*u*.3,.05*(1-u*.5)):drop(i,0,-9,0,0)}drops.instanceMatrix.needsUpdate=true}
   waves.forEach(w=>w.visible=false);wave(0,n-.4,0,.9)
  },
  begin(){this.f=0;afloat();hat.visible=whale.visible=drops.visible=fluke.visible=true;whale.scale.setScalar(1)},
  step(t){
   afloat();flood(back(part(t,0,.6))*(1-ease(t,11.9,12.35)))
   const circle=t<2.4,leap=part(t,2.9,4.75),up=ease(t,5.5,6.15),dive=part(t,10.4,12)
   let wink=1
   hat.visible=true;tip.rotation.z=Math.sin(t*7)*.15
   if(circle){
    // First only the hat goes round, and we have all seen that film.
    const w=t*2.75+2.6,sink=ease(t,1.95,2.35);whale.position.set(Math.cos(w)*.95-.5*Math.cos(w),-1.02-sink*.9,Math.sin(w)*.42);whale.rotation.set(0,Math.sin(w)>0?0:Math.PI,0)
   }else if(t<5.3){
    const px=lerp(-1.7,1.75,leap),h=-1.7+4.5*arc(leap),w=Math.atan2(4.5*4*(1-2*leap),3.45*1.6);whale.position.set(px,h,0);whale.rotation.set(tau*ease(leap,.22,.8),0,w*.85);whale.visible=t>2.75
    tip.rotation.z=-1.1*Math.cos(leap*Math.PI)
   }else{
    const bob=Math.sin(t*2.6)*.05,puffed=hold(t,6.1,6.5,6.55,6.75)
    whale.position.set(-.35-.5*(1-up)+dive*.95,lerp(-1.7,.16,up)+bob-2.1*dive*dive+.25*arc(part(t,10.2,10.75)),0)
    whale.rotation.set(0,-.38*(1-dive),.12-.16*puffed-1.35*ease(t,10.4,11.3));whale.scale.set(1-.05*puffed,1+.1*puffed,1+.1*puffed);wink=t>9.7&&t<10.1?.12:1
   }
   fluke.rotation.z=Math.sin(t*(t<5.3?9:3))*.35+Math.sin(t*12)*.4*ease(t,10.9,11.2);fins.forEach((g,i)=>g.rotation.x=(i?-1:1)*(.3+.6*Math.abs(Math.sin(t*(circle?3:4)))*(t<5.3?1:.4)));lids.forEach((e,i)=>e.scale.y=i?wink:1)
   // Drops: bubbles, then two great splashes, then the fountain.
   const jet=hold(t,6.65,7.15,9.2,9.6),head=1.95*jet
   for(let i=0;i<D;i++){
    const r1=dice[i],r2=dice[i+D],r3=dice[i+D*2],w=r2*tau;let done=false
    for(const [at,px,force] of [[2.98,-1.35,1],[4.62,1.5,1.45]]){
     const u=(t-at)/(.75+.5*r1);if(u<=0||u>=1)continue
     const far=(.35+r3*1.1)*force;drop(i,px+Math.cos(w)*far*u,arc(u)*(.5+1.5*r1)*force,Math.sin(w)*far*u*.6,.085*(1.2-u)*(.6+r3));done=true
    }
    if(!done&&circle&&t>.1&&i<40){const u=(t*1.6+r1)%1;drop(i,Math.cos(w)*r3*.8,.02+arc(u)*.16,Math.sin(w)*r3*.4,.05*Math.sin(u*Math.PI));done=true}
    if(!done&&jet>.02){
     const u=(t*(1.05+r3*.35)+r1)%1,climb=Math.min(1,u*1.9),fall=Math.max(0,u-.5)*2,side=(r2-.5)*2
     drop(i,-.02+side*(.07+.75*fall),.78+head*(1-(1-climb)**2)-fall*fall*(head+.55),(r3-.5)*(.12+.7*fall),(.045+.05*r3)*Math.min(1,jet*2)*(1-fall*.4));done=true
    }
    if(!done)drop(i,0,-9,0,0)
   }
   drops.instanceMatrix.needsUpdate=true
   wave(0,t-3,-1.35,1.5);wave(1,t<9?t-4.65:t-11.3,t<9?1.5:.6,2.4);wave(2,t<6?t-4.95:t-6,t<6?1.5:-.3,1.7)
   // Six parcels hop out one by one and dance on the water. Then each finds its own way home.
   cargo.forEach((g,i)=>{
    const out=part(t,6.75+i*.17,7.3+i*.17),off=part(t,9.15+i*.13,10.15+i*.13);g.visible=out>0&&off<1;if(!g.visible)return
    const w=t*2.1+i*tau/6,px=Math.cos(w)*.95,py=1.05+head+.22*Math.sin(t*5+i*1.9)
    g.position.set(-.02+px*smooth(out),lerp(.75,py,back(out)),Math.sin(w)*.45*out+.05)
    const d=(i%2?1:-1)*(1.6+i*.35);if(off)g.position.x+=d*off,g.position.y+=arc(off)*1.5-off*1.2,g.position.z+=off*.8
    g.rotation.set(t*2+i,t*3,0);g.scale.setScalar(Math.max(.01,Math.min(1,out*3)*(1-off**3)))
   })
   const bright=hold(t,7.1,7.5,9.8,10.5);rainbow.visible=bright>.01;bands.opacity=.8*bright;rainbow.geometry.setDrawRange(0,Math.floor(72*ease(t,7.05,8))*6)
   cues(this,t,[[0,()=>sfx('whaleSong')],[2,()=>sfx('plop')],[2.95,()=>{sfx('breach');puff(sea.at(c,-1.3,.2),50,2.6)}],[4.62,()=>{sfx('bigsplash');puff(sea.at(c,1.5,.2),110,3.6)}],[6.65,()=>sfx('fountain')],...cargo.map((g,i)=>[6.8+i*.17,()=>sfx('hop')]),...cargo.map((g,i)=>[10.12+i*.13,()=>{if(!reduce)sparks.burst(sea.g.localToWorld(c.copy(g.position)),{shape:i%2?'star':'heart',scale:.55,n:56});sfx(i%3?'hop':'deliver')}]),[11.3,()=>{sfx('plop');puff(sea.at(c,.6,.1),40,1.8)}]])
  },
  end(){whale.visible=drops.visible=rainbow.visible=pool.visible=false;cargo.forEach(g=>g.visible=false);waves.forEach(w=>w.visible=false);lids.forEach(e=>e.scale.y=1);fins.forEach(f=>f.rotation.x=0)}
 }

 // ---------- the hatch at the top of the world ----------
 const top=stage(89.9,0,.8,.8),ice=group(top.g,0,.02,0,false);ball(ice,'#f2f8ff',[1.5,.2,1.2],0,0,0);bow(ice,'#ffffff',1.02,.11,tau,0,.17,0).rotation.x=Math.PI/2;for(let i=0;i<7;i++)ball(ice,'#ffffff',.14+i%3*.05,1.2*Math.cos(i*.9+.2),.12,1*Math.sin(i*.9+.2));bake(ice)
 const pit=cyl(top.g,glow('#ffb44a'),.97,.02,0,.2,0);pit.visible=false
 const doors=[-1,1].map(d=>{const g=group(top.g,d*.96,.23,0),m=mesh(g,new T.CylinderGeometry(.96,.96,.08,24,1,false,d>0?0:Math.PI,Math.PI),'#dcebfb',-d*.96,0,0);m.userData.live=true;for(let i=0;i<3;i++)box(g,'#e2293f',.12,.09,[1.7,1.45,.95][2-i]*.9,-d*(.2+i*.27),.005,0);return g})
 const pole=group(top.g,0,.2,0);{for(let i=0;i<8;i++)cyl(pole,i%2?'#e2293f':'#ffffff',.085,.15,0,.075+i*.15,0);bow(pole,'#ffd35a',.1,.03,tau,0,1.2,0).rotation.x=Math.PI/2;bake(pole)}
 const lamp=ball(pole,new T.MeshBasicMaterial({color:'#ff4a3d'}),.13,0,1.33,0),dark=new T.Color('#6e1a1f'),bright=new T.Color('#ff4a3d')
 const lift=group(top.g),deck=group(lift,0,0,0,false);cyl(deck,'#a9713f',.9,.1,0,0,0);mesh(deck,new T.CylinderGeometry(.03,.26,.42,4),'#2b7a63',0,.26,0);box(deck,'#7a55d6',.44,.62,.44,1.02,.36,-.32);box(deck,'#ffd35a',.46,.1,.46,1.02,.62,-.32);bake(deck)
 const plank=group(lift,0,.5,0);box(plank,'#e2293f',2.3,.08,.4,0,0,0);for(const d of [-1,1])box(plank,'#ffd35a',.34,.1,.42,d*.96,.01,0);bake(plank)
 const elf=(coat,cap)=>{
  const g=group(lift),o=group(g,0,0,0,false);for(const d of [-1,1]){cyl(o,'#fff1d8',.065,.22,d*.11,.14,0);ball(o,'#8a4a2c',[.09,.06,.15],d*.11,.04,.05)}
  cone(o,coat,.3,.62,0,.5,0);cyl(o,'#4a2b22',.225,.07,0,.38,0);ball(o,'#ffcda2',.23,0,.88,0);for(const d of [-1,1]){ball(o,'#ffcda2',[.12,.06,.04],d*.25,.9,0).rotation.z=d*.4;ball(o,'#22182a',.036,d*.085,.92,.205);ball(o,'#f79a8c',[.05,.035,.02],d*.14,.84,.19)}ball(o,'#f3a57f',.045,0,.86,.23);bake(o)
  const h=group(g,0,.98,0);bow(h,'#fff6e6',.2,.06).rotation.x=Math.PI/2;cone(h,cap,.21,.46,0,.22,0);ball(h,'#fff6e6',.085,0,.47,0);bake(h)
  const arms=[-1,1].map(d=>{const m=group(g,d*.17,.66,0);ball(m,coat,[.065,.19,.075],0,-.15,0);ball(m,'#fff6e6',.065,0,-.33,0);return bake(m)})
  return {g,h,arms}
 }
 const jumper=elf('#e2293f','#19a08a'),loader=elf('#19a08a','#e2293f'),shots=colors.slice(1,4).map(s=>gift(lift,s,.34)),huge=gift(lift,'#7a55d6',.86)
 const chute=group(loader.g,0,1.2,0);for(let i=0;i<8;i++){const m=mesh(chute,new T.SphereGeometry(.92,5,8,i*tau/8,tau/8,0,Math.PI*.42),new T.MeshStandardMaterial({color:i%2?'#fff6e6':'#e2293f',roughness:1,side:T.DoubleSide}),0,0,0);m.scale.y=.85}for(const d of [-1,1])rod(chute,'#fff6e6',vec(d*.75,.2,0),vec(d*.2,-.45,0),.014)
 const starShape=new T.Shape();for(let k=0;k<10;k++){const r=k%2?.13:.3,w=k*Math.PI/5;starShape[k?'lineTo':'moveTo'](r*Math.sin(w),r*Math.cos(w))}
 const star=mesh(top.g,new T.ExtrudeGeometry(starShape,{depth:.09,bevelEnabled:false}).center(),glow('#ffd34f')),leftHat=group(top.g);{bow(leftHat,'#fff6e6',.2,.06).rotation.x=Math.PI/2;cone(leftHat,'#19a08a',.21,.46,0,.22,0);ball(leftHat,'#fff6e6',.085,0,.47,0);bake(leftHat)}
 const hand=group(top.g,0,0,.12);ball(hand,'#e2293f',[.07,.24,.08],0,0,0);ball(hand,'#fff6e6',.09,0,.26,0);bake(hand)
 const extras=[lift,pit,star,leftHat,hand];extras.forEach(o=>o.visible=false)
 // Each jump: [take-off, landing]. The last one is not his own.
 const hops=[[2.15,2.6],[3.1,3.5],[3.95,4.3]],BANG=5.55
 const topAct={id:'toplight',first:true,dur:13.2,still:9.3,
  spots:()=>[[...top.at(a,0,.85).toArray(),.95]],
  idle(t){if(!top.face())return;const on=t%1.5<.75||!t;lamp.material.color.copy(on?bright:dark);lamp.scale.setScalar(on?.15:.12)},
  begin(){this.f=0;top.face();lift.visible=pit.visible=true},
  step(t){
   top.face()
   const open=ease(t,.75,1.35)*(1-ease(t,11.1,11.45)),rise=back(part(t,1.25,1.85))*(1-ease(t,10.4,11)),stow=ease(t,.55,.85)*(1-ease(t,12.4,12.75))
   const fast=t<1?Math.sin(t*38)>0:Math.sin(t*9)>0;lamp.material.color.copy(fast?bright:dark);lamp.scale.setScalar(fast?.17:.12)
   pole.position.set(0,.2-1.6*stow,0);pole.rotation.z=.05*Math.sin(t*40)*(1-part(t,.4,.6));pole.visible=stow<.98
   const nudge=hold(t,12.05,12.12,12.3,12.4)*.35;doors.forEach((g,i)=>g.rotation.z=(i?-1:1)*(2.15*open+nudge+.09*arc(part(t,11.45,11.65))));pit.visible=open>.03||nudge>.02
   lift.visible=rise>.02;lift.position.y=lerp(-1.75,.26,rise);lift.scale.setScalar(lerp(.62,1,rise))
   // The plank tips toward whoever landed last.
   let tilt=.3;hops.forEach(([,b1],i)=>{tilt=t>b1?lerp(-.3,.3,ease(t,b1+.28,b1+.48))+(t<b1+.07?.6*(1-part(t,b1,b1+.07)):0):tilt})
   if(t>BANG)tilt=-.36+.1*Math.exp(-(t-BANG)*5)*Math.cos((t-BANG)*24);plank.rotation.z=tilt
   const end=s=>.5+Math.sin(tilt)*s*.96+.05
   // The jumper climbs up on the box and lets himself drop, three times over.
   {const {g,h,arms}=jumper;let px=1.02,py=.67,pz=-.32,w=.35,sq=0
    hops.forEach(([p,l])=>{const fly=part(t,p,l),home=part(t,l+.18,l+.45);if(t<p-.2)return
     if(fly<1){px=lerp(1.02,.96,fly);pz=lerp(-.32,0,fly);py=lerp(.67,.5,fly)+arc(fly)*.75;w=2.5*arc(fly)+.35;sq=.25*arc(part(t,p-.2,p))}
     else{px=lerp(.96,1.02,home);pz=lerp(0,-.32,home);py=lerp(end(1),.67,home)+arc(home)*.5;sq=.35*arc(part(t,l,l+.16))}})
    // Then he puts his shoulder to something much too big.
    const shove=hold(t,4.75,5.05,5.3,5.6);px+=.1*shove+Math.sin(t*50)*.02*shove
    const awe=ease(t,5.85,6.1)*(1-ease(t,10,10.3));if(t>5)w=lerp(1.6*shove+.3,2.75+Math.sin(t*(t>9?16:5))*.2,awe)
    g.position.set(px,py,pz);g.rotation.set(-.3*awe*(t<9?1:0),t>5?-.5:-.35-.5*(t<4.6?1:0),.12*shove);g.scale.set(1+sq,1-sq,1+sq);arms.forEach((m,i)=>m.rotation.z=(i?1:-1)*w);h.visible=t<10.9;h.position.y=.98+.12*arc(part(t,5.6,5.9))}
   // The big one waits above the plank, wobbles, and drops.
   const tipOver=part(t,5.2,BANG),grow=back(part(t,4.45,4.75));huge.visible=t>4.45&&t<10.98;huge.position.set(lerp(1.05,.93,tipOver),t<BANG?lerp(1.55,end(1),tipOver*tipOver)+.05*Math.sin(t*30)*(1-tipOver):end(1),t<BANG?lerp(-.2,0,tipOver):0);huge.rotation.z=t<BANG?Math.sin(t*23)*.05:tilt;huge.scale.setScalar(Math.max(.01,grow*(1-ease(t,10.3,10.75))))
   // One present for every jump, and then the loader leans in for a better look.
   shots.forEach((g,i)=>{const [p,l]=hops[i],u=t-l,ready=i?hops[i-1][1]+.3:1.2;g.visible=t>ready&&u<.72;const k=back(part(t,ready,ready+.25));if(u<0){g.position.set(-.95,end(-1),0);g.rotation.set(0,0,tilt);g.scale.setScalar(Math.max(.01,k))}else{g.position.set(-.95-u*(.5+i*1.1)*(i===1?-1:1),.75+u*4.4-u*u*1.8,u*.7);g.rotation.set(u*7,u*5,0);g.scale.setScalar(1)}})
   {const {g,h,arms}=loader,fly=t-BANG,down=part(t,7.6,9.5),peer=ease(t,4.45,4.8);let px=lerp(-1.42,-.95,peer),py=lerp(.12,end(-1),peer)+arc(part(t,4.45,4.8))*.35,w=.4+1.3*hold(t,2.6,2.7,2.95,3.1)+1.3*hold(t,3.5,3.6,3.8,3.95),turn=.35,roll=0
    if(fly>0&&down<=0){py=.6+fly*7-fly*fly*.8;px=-.95+fly*.35;w=2.6+Math.sin(t*30)*.4;turn=fly*9}
    if(down>0){const sway=Math.sin(t*2.9)*(1-ease(down,.75,1));px=lerp(-.3,-.95,smooth(down))+sway*.5;py=lerp(3.3,end(-1),down);roll=sway*.32;w=2.7;turn=.25}
    if(t>9.5)w=.5+2.1*hold(t,9.55,9.7,10.2,10.4)
    g.visible=!(t>BANG+1.1&&t<7.6);g.position.set(px,py,.08);g.rotation.set(peer&&fly<0?.32*Math.sin(part(t,4.8,5.5)*Math.PI):0,turn,roll);const sq=.3*arc(part(t,9.5,9.72));g.scale.set(1+sq,1-sq,1+sq);arms.forEach((m,i)=>m.rotation.z=(i?1:-1)*w);h.position.y=.98
    const spread=t>7.6?back(part(t,7.6,7.85))*(1-ease(t,9.5,9.8)):0;chute.visible=spread>.02;chute.scale.setScalar(Math.max(.02,spread))
    // He comes back with a souvenir and puts it where the light belongs.
    star.visible=t>7.6&&t<13.1
    if(t<10.95){lift.updateMatrixWorld();g.localToWorld(star.position.set(0,1.32,.24));top.g.worldToLocal(star.position)}
    else star.position.set(0,lerp(-.4,1.72-1.6*stow+.2,ease(t,12.4,12.75)),0);star.visible&&=t<10.8||t>12.45;star.rotation.y=Math.sin(t*3)*.6;star.scale.setScalar(Math.max(.01,1-ease(t,12.95,13.1)))}
   // The doors shut a moment too soon for one hat.
   const caught=ease(t,10.9,11.05);leftHat.visible=t>10.9&&t<12.34;const reach=hold(t,11.95,12.15,12.2,12.4);leftHat.position.set(0,.27+.1*arc(part(t,11.42,11.65))-.6*ease(t,12.2,12.36),.12);leftHat.rotation.z=.2*Math.sin(t*20)*(1-part(t,11.45,11.9))*caught-.12;hand.visible=reach>.02;hand.position.set(-.02,-.12+.46*reach,.3);hand.rotation.z=Math.sin(t*22)*.12
   const pop=i=>()=>{sfx('seesaw');if(!reduce)sparks.burst(lift.localToWorld(c.set(-.95-(i===1?-1:1)*(.5+i*1.1)*.72,2.98,.5)),{shape:['star','heart','ring'][i],scale:.8,delay:.72,n:110,palette:sparks.palettes[i]});sfx('boom',.72)}
   cues(this,t,[[0,()=>sfx('klaxon')],[.75,()=>sfx('hatch')],[1.85,()=>puff(top.at(c,0,.3,.9),26,1.4)],[2.6,pop(0)],[3.5,pop(1)],[4.3,pop(2)],[4.75,()=>sfx('rustle')],[BANG,()=>{sfx('bigseesaw');puff(top.at(c,.9,.8),44,2)}],[BANG+1.15,()=>{sfx('twinkle');if(!reduce)sparks.burst(top.at(c,-.55,6.6),{shape:'star',scale:.5,n:60})}],[7.65,()=>sfx('whoosh')],[9.5,()=>{sfx('land');sfx('bells',.15)}],[11.42,()=>{sfx('land');puff(top.at(c,0,.35,.5),30,1.4)}],[12.2,()=>sfx('pop')],[12.75,()=>{sfx('deliver');if(!reduce)sparks.burst(top.at(c,0,1.9),{shape:'ball',scale:.7,n:80,palette:sparks.palettes[0]})}]])
  },
  end(){extras.forEach(o=>o.visible=false);doors.forEach(g=>g.rotation.z=0);pole.visible=true;pole.position.set(0,.2,0);pole.rotation.z=0}
 }

 // ---------- a visitor above the emptiest ocean ----------
 const far=stage(3,-158,.8,1.2),isle=group(far.g,0,0,0,false),palmTop=vec(1.02,1.62,-.25)
 {
  ball(isle,'#3fb7c9',[1.75,.1,1.15],0,-.12,0);ball(isle,'#d8b26c',[1.45,.26,.9],0,-.06,0);ball(isle,'#63b45c',[.62,.16,.42],.78,.14,-.22)
  const bend=[vec(.72,.1,-.25),vec(.76,.65,-.25),vec(.87,1.18,-.25),palmTop];for(let i=0;i<3;i++)rod(isle,i%2?'#9a6237':'#ad7443',bend[i],bend[i+1],.1-.014*i)
  for(let i=0;i<8;i++){const w=i*tau/8,l=ball(isle,i%2?'#2f9a55':'#46b765',[.12,.05,.46],1.02+.38*Math.sin(w),1.6-.05*(i%2),-.25+.38*Math.cos(w));l.rotation.order='YXZ';l.rotation.set(.45,w,0)}
  for(const [px,py] of [[.94,1.5],[1.1,1.48]])ball(isle,'#6b4128',.085,px,py,-.12);ball(isle,'#ff8f6b',[.1,.05,.08],-1,.17,.42);bake(isle)
 }
 const cow=group(far.g),spot='#3a2c33'
 {
  const o=group(cow,0,0,0,false);ball(o,'#fffaf0',[.44,.3,.29],0,.52,0);for(const p of [[.12,.7,.17,.17],[-.24,.6,.21,.14],[-.08,.62,-.2,.18],[.2,.48,.25,.1]])ball(o,spot,[p[3],p[3]*.8,.09],p[0],p[1],p[2])
  ball(o,'#ffb3b5',[.14,.09,.12],-.18,.26,0);bake(o)
 }
 const hooves=[[-.27,-.13],[-.27,.13],[.25,-.13],[.25,.13]].map(([px,pz])=>{const g=group(cow,px,.38,pz);cyl(g,'#fffaf0',.075,.28,0,-.14,0);cyl(g,spot,.085,.09,0,-.32,0);return bake(g)})
 const rope=group(cow,-.42,.62,0);rod(rope,'#fffaf0',vec(),vec(-.14,-.3,0),.026);ball(rope,spot,.06,-.15,-.33,0);bake(rope)
 const skull=group(cow,.44,.8,0);
 {
  const o=group(skull,0,0,0,false);ball(o,'#fffaf0',[.21,.23,.2],.02,.04,0);ball(o,spot,[.13,.15,.08],-.02,.1,.14);ball(o,'#ffb3b5',[.15,.12,.17],.17,-.06,0);for(const d of [-1,1]){ball(o,'#8a4a52',.026,.3,-.03,d*.06);ball(o,'#fffaf0',[.05,.07,.13],-.06,.13,d*.25).rotation.x=-d*.3;ball(o,glow('#ffffff'),.065,.13,.12,d*.13);ball(o,glow('#1d1622'),.036,.18,.125,d*.145);cone(o,'#e9d3a4',.035,.13,-.03,.29,d*.1)}
  const bell=bow(o,'#e2293f',.17,.035,tau,-.1,-.16,0);bell.rotation.y=Math.PI/2;ball(o,'#ffd35a',.075,-.02,-.33,0);bake(o)
 }
 const costume=group(skull,.02,.2,0);for(const d of [-1,1]){const p=[vec(0,0,d*.1),vec(-.06,.26,d*.2),vec(.02,.5,d*.26)];rod(costume,'#a5693a',p[0],p[1],.032);rod(costume,'#a5693a',p[1],p[2],.028);rod(costume,'#a5693a',p[1],vec(.16,.4,d*.24),.024);rod(costume,'#a5693a',vec(-.03,.13,d*.15),vec(.13,.22,d*.19),.024)}ball(costume,glow('#ff3b30'),.105,.32,-.22,0);bake(costume);costume.visible=false
 const ufo=group(far.g),hull=group(ufo,0,0,0,false);ball(hull,'#b9a7ea',[.88,.2,.88],0,0,0);ball(hull,'#7d67c4',[.5,.16,.5],0,-.13,0);bow(hull,'#ffd35a',.86,.045).rotation.x=Math.PI/2;cyl(hull,'#e9e2ff',.42,.08,0,.18,0);bake(hull)
 const rim=[0,1].map(k=>{const g=group(ufo),m=new T.MeshBasicMaterial();for(let i=k;i<12;i+=2)ball(g,m,.075,.8*Math.cos(i*tau/12),.06,.8*Math.sin(i*tau/12));return {g:bakeLights(g,m),m}})
 const pilot=group(ufo,0,.22,0);ball(pilot,'#7fdc6a',[.2,.24,.19],0,.14,0);for(const d of [-1,1]){ball(pilot,'#141a2e',[.065,.1,.05],d*.085,.17,.155).rotation.z=-d*.35;ball(pilot,glow('#ffffff'),.02,d*.075,.21,.2)}bow(pilot,'#fff6e6',.15,.045,tau,0,.32,0).rotation.x=Math.PI/2;cone(pilot,'#e2293f',.15,.24,0,.43,0);ball(pilot,'#fff6e6',.05,.0,.56,0);bake(pilot)
 const glass=ball(ufo,new T.MeshBasicMaterial({color:'#bff3ff',transparent:true,opacity:.26,depthWrite:false}),[.4,.52,.4],0,.2,0)
 const ray=mesh(far.g,new T.CylinderGeometry(.24,.8,1,28,1,true),new T.MeshBasicMaterial({color:'#a8ff9c',transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));ray.visible=false
 const thanks=gift(far.g,'#e0589f',.34);thanks.visible=false
 // The rim lights share one drawing for every second lamp, so they can blink in turn.
 function bakeLights(g,m){const list=[...g.children],n=new T.InstancedMesh(list[0].geometry,m,list.length);list.forEach((o,i)=>{o.updateMatrix();n.setMatrixAt(i,o.matrix);g.remove(o)});g.add(n);return g}
 const HOME=vec(-.5,.17,.22),party=['#ff5a68','#ffe14f','#59d98b','#4db4ff','#ff8ad4']
 function lights(t,mode){rim.forEach(({m},i)=>m.color.set(mode?party[(Math.floor(t*9)+i*2)%5]:(Math.floor(t*3)+i)%2?'#ffe98a':'#6d5a2a'))}
 function hover(t,k){ufo.position.set(lerp(-1.55,-.5,k)+Math.sin(t*.9)*.12*(1-k),lerp(2.65,2.35,k)+Math.sin(t*1.7)*.07,-.1);ufo.scale.setScalar(lerp(.3,1,k))}
 const visitor={id:'visitor',dur:13,still:3.1,
  spots:()=>far.visible()?[[...far.at(a,-.1,.9).toArray(),1.5]]:[],
  idle(t){
   if(!far.face())return
   hover(t,0);lights(t,0);ufo.rotation.set(.2,0,Math.sin(t*1.3)*.12);cow.position.copy(HOME);cow.rotation.set(0,-.35,0);cow.scale.setScalar(1.1)
   // Chew, chew, and one eye on the sky.
   const look=hold(t%5,1.4,1.8,3.8,4.2);skull.rotation.set(0,.5*look-.45,.45*look+Math.sin(t*6)*.035*(1-look));rope.rotation.z=Math.sin(t*2.4)*.35;hooves.forEach(g=>g.rotation.z=0)
  },
  begin(now){this.f=0;this.t0=now;far.face()},
  step(t){
   far.face()
   const swoop=back(part(t,.1,1.15)),leave=ease(t,11.4,12.4),k=swoop*(1-leave);hover(t,k);ufo.position.x+=arc(part(t,.1,1.15))*1.4+arc(leave)*2.6;ufo.position.y+=arc(leave)*.9
   const busy=hold(t,3.35,3.5,4.6,4.75),nod=hold(t,7,7.15,7.7,7.9);ufo.rotation.set(.24+.2*Math.sin(t*14)*nod,0,Math.sin(t*2.2)*.07-.45*arc(part(t,.1,1.15))+Math.sin(t*31)*.09*busy);ufo.scale.multiplyScalar(1+.06*Math.sin(t*22)*busy);pilot.rotation.y=Math.sin(t*1.8)*.4;pilot.position.y=.22+.07*Math.abs(Math.sin(t*8))*(nod+busy);lights(t,busy>.1||t>8&&t<10.2)
   const on=hold(t,1.35,1.6,3.3,3.5)+hold(t,4.65,4.85,6.25,6.45)+hold(t,10.5,10.65,11.2,11.4);ray.visible=on>.02
   if(ray.visible){const h=ufo.position.y-.15;ray.position.set(ufo.position.x,h/2+.05,.1);ray.scale.set(on,h,on*.8);ray.material.opacity=.3*on*(1+.14*Math.sin(t*26))}
   // Up she goes, still chewing. Down she comes, promoted.
   const up=ease(t,1.75,3.35),down=ease(t,4.8,6.2),h=up*(1-down),dressed=t>4&&t<12.45;cow.visible=h<.985
   cow.position.lerpVectors(HOME,b.set(ufo.position.x,ufo.position.y-.62,.05),h);cow.scale.setScalar(1.1*(1-.75*ease(h,.72,1)));cow.rotation.set(Math.sin(t*2)*.2*arc(h),-.35+tau*(up+down),Math.sin(t*2.6)*.28*arc(h))
   let run=0,gaze=hold(t,.5,.9,1.7,1.9)*.5+.35*h
   const dance=hold(t,6.4,6.6,7.9,8);cow.position.y+=Math.abs(Math.sin(t*9))*.14*dance;costume.visible=dressed;costume.scale.setScalar(dressed?1+.25*Math.sin(t*20)*hold(t,12.1,12.2,12.4,12.45):1)
   // Well, if one has the antlers for it.
   const u=part(t,8,10.3)
   if(u>0&&u<1){const w=smooth(u)*tau;run=1;cow.position.set(HOME.x+1.75*Math.sin(w)*(1-.25*Math.cos(w)),HOME.y+1.35*(1-Math.cos(w))*.98,HOME.z+.95*Math.sin(w)*Math.sin(w)*Math.sign(Math.PI-w));cow.rotation.set(0,w<Math.PI*.55||w>Math.PI*1.5?0:Math.PI,(w<Math.PI?.55:.3)*Math.cos(w));cow.rotation.y-=.3;if(!reduce)for(let i=0;i<3;i++)sparks.spark(far.g.localToWorld(c.copy(cow.position).add(a.set((Math.random()-.5)*.4,.4*Math.random(),0))),a.set((Math.random()-.5)*.4,-.3,(Math.random()-.5)*.4),i%2?'#ffd97a':'#fff3c4',this.t0+t,.9,.3,1)}
   const bump=.3*arc(part(t,10.3,10.55));cow.scale.x*=1+bump;cow.scale.y*=1-bump
   skull.rotation.set(0,.4*Math.sin(t*7)*dance-.35*(1-h),gaze-.35*hold(t,6.35,6.5,6.9,7.05)+Math.sin(t*9)*.05);rope.rotation.z=Math.sin(t*(run?20:6))*.5
   hooves.forEach((g,i)=>g.rotation.z=run?Math.sin(t*21+(i>1?1.6:0)+i*.4)*.95:Math.sin(t*5+i*1.7)*.5*arc(h)+Math.sin(t*18+i*2)*.4*dance)
   // A small thank-you for her trouble.
   const fall=part(t,10.65,11.3);thanks.visible=t>10.6&&t<12.75;thanks.position.set(-.5+.72*1.05,lerp(1.9,.18,fall*fall),.42);thanks.rotation.y=t*2*(1-fall);thanks.scale.setScalar(Math.max(.01,(1+.2*arc(part(t,11.3,11.5)))*(1-ease(t,12.5,12.75))))
   cues(this,t,[[0,()=>sfx('ufo')],[1.4,()=>sfx('beam')],[2,()=>sfx('moo')],[3.4,()=>sfx('disco')],[4.7,()=>sfx('beam')],[6.25,()=>{sfx('land');puff(far.at(c,-.5,.2,.4),24,1.2,'#ffe2a8')}],[6.5,()=>sfx('moo')],[8,()=>sfx('bells')],[8.6,()=>sfx('bells')],[9.2,()=>sfx('bells')],[9.8,()=>sfx('bells')],[10.3,()=>{sfx('land');puff(far.at(c,-.5,.2,.4),44,1.8,'#ffe2a8')}],[11.3,()=>sfx('deliver')],[11.6,()=>sfx('ufo')],[12.45,()=>{sfx('pop');puff(far.at(c,.1,1.3,.4),30,1.4,'#ffd97a')}],[12.5,()=>sfx('moo')]])
  },
  end(){cow.visible=true;costume.visible=ray.visible=thanks.visible=false}
 }
 return [whaleAct,topAct,visitor]
}
