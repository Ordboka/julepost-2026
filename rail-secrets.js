import * as T from './vendor/three.module.min.js'
import {bake} from './bake.js'

// Three secrets on the railway map: the moon has fallen asleep on duty, somebody blue
// lives in the mountain, and the cable car carries more passengers than it should.
const tau=Math.PI*2,lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=t=>t*t*(3-2*t),ease=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t)
const back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2,hold=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const found={
 moon:['He promised to keep an eye on the trains. One eye.','The night watchman is asleep up there. Three good pokes should do it.'],
 yeti:['Ten, ten and nine and a half. The hares are strict.','Something in the big mountain keeps blinking at you.'],
 stowaways:['Always check who packed your parachute.','One of the cable cars has left the end of a scarf outside.']
}
window.Carols?.define?.({
 moonGrumble:(t,{glide})=>{glide(t,150,96,.34,.13,'triangle');glide(t+.3,120,82,.4,.1,'triangle')},
 moonYawn:(t,{glide,hiss})=>{glide(t,190,330,.7,.07,'triangle');glide(t+.7,330,120,1.2,.07,'triangle');hiss(t+.1,{f:500,to:1500,q:.8,vol:.09,dur:1.7,attack:.9})},
 moonSneeze:(t,{glide,hiss,strike})=>{glide(t,520,150,.18,.14,'triangle');hiss(t,{f:3800,to:500,q:.5,vol:.26,dur:.5});[2637,2093,3136,2349,2794,1976,3520].forEach((f,i)=>strike(f,t+.3+i*.12,.035))},
 moonSnore:(t,{hiss,glide})=>{hiss(t,{f:260,to:420,q:2.2,vol:.11,dur:.8,attack:.4});glide(t+.95,700,420,.6,.022)},
 yodel:(t,{glide,strike})=>{[[392,.0,.24],[659,.24,.2],[523,.46,.22],[784,.7,.42],[659,1.14,.5]].forEach(([f,d,l])=>{glide(t+d,f*.97,f,l,.07,'triangle');glide(t+d+.34,f*.97,f,l,.02,'triangle')});strike(98,t+.2,.07,'BASS')},
 skiing:(t,{hiss})=>{for(let i=0;i<7;i++)hiss(t+i*.55,{f:i%2?1500:2100,to:i%2?2600:1100,q:.7,vol:.09,dur:.6,attack:.2})},
 chute:(t,{hiss,glide})=>{hiss(t,{f:420,to:1300,q:.6,vol:.17,dur:.28,attack:.05});glide(t,190,380,.12,.08)},
 falling:(t,{glide})=>glide(t,1500,620,.7,.045),
 squeak:(t,{glide})=>{glide(t,760,1120,.09,.055,'triangle');glide(t+.13,840,1240,.08,.045,'triangle')},
 rising:(t,{strike})=>[0,3,7,10,12,15,19].forEach((n,i)=>strike(523*2**(n/12),t+i*.17,.04))
})

// Clay for all the little actors: shared shapes and colours, melted together by bake.
function clay(){
 const sphere=new T.SphereGeometry(1,20,14),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,16),spike=new T.ConeGeometry(1,1,18),mats=new Map()
 const mat=c=>{if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:1}));return mats.get(c)}
 const glow=c=>{const k='*'+c;if(!mats.has(k))mats.set(k,new T.MeshBasicMaterial({color:c,fog:false}));return mats.get(k)}
 const group=(p,x=0,y=0,z=0,live=true)=>{const g=new T.Group();g.position.set(x,y,z);g.userData.live=live;p?.add(g);return g}
 const mesh=(p,geo,c,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);p.add(m);return m}
 const ball=(p,c,r,...xyz)=>{const m=mesh(p,sphere,c,...xyz);r.length?m.scale.set(...r):m.scale.setScalar(r);return m}
 const box=(p,c,w,h,d,...xyz)=>{const m=mesh(p,cube,c,...xyz);m.scale.set(w,h,d);return m}
 const cyl=(p,c,r,h,...xyz)=>{const m=mesh(p,tube,c,...xyz);m.scale.set(r,h,r);return m}
 const cone=(p,c,r,h,...xyz)=>{const m=mesh(p,spike,c,...xyz);m.scale.set(r,h,r);return m}
 const bow=(p,c,r,w,turn=tau,...xyz)=>mesh(p,new T.TorusGeometry(r,w,8,28,turn),c,...xyz)
 const rod=(p,c,a,b,r)=>{const m=cyl(p,c,r,a.distanceTo(b));m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(vec(0,1,0),b.clone().sub(a).normalize());return m}
 return {mat,glow,group,mesh,ball,box,cyl,cone,bow,rod}
}
const show=(o,k)=>{o.visible=k>.004;o.scale.setScalar(Math.max(k,.004))}

export function railSecrets({scene,camera,moon,cableCars,peaks,items,root,sparks,reduce,sfx}){
 const {glow,group,mesh,ball,box,cyl,cone,bow,rod}=clay(),a=vec(),b=vec(),c=vec(),flat=vec(),right=vec(),above=vec()
 const facing=()=>{right.setFromMatrixColumn(camera.matrixWorld,0);above.setFromMatrixColumn(camera.matrixWorld,1)}
 const yawTo=p=>Math.atan2(camera.position.x-p.x,camera.position.z-p.z)
 const puff=(p,n,speed,color='#f2f8ff',life=.9,gravity=5)=>{if(!reduce)sparks.puff(p,{n,speed,color,life,gravity})}
 // Runs each cue of an act once, in order, however large the steps are.
 const cues=(act,t,list)=>{while(act.f<list.length&&t>=list[act.f][0])list[act.f++][1]()}

 // ---------- the moon on night duty ----------
 const home=moon.position.clone(),size=moon.scale.x,shine=root.children.find(o=>o.isSprite&&o.position.distanceTo(home)<.1)
 moon.geometry.computeBoundingSphere()
 const R=moon.geometry.boundingSphere.radius*size,face=group(scene),brown=glow('#7a4f2c')
 const eyes=[-1,1].map(d=>{
  const g=group(face,d*.33,.14,.93),lid=bow(g,brown,.17,.036,Math.PI);lid.rotation.z=Math.PI
  const open=group(g);ball(open,glow('#ffffff'),[.2,.24,.08]);const pupil=ball(open,glow('#33241d'),[.105,.13,.05],0,0,.06);ball(pupil,glow('#ffffff'),[.3,.3,.4],.35,.4,.8)
  const brow=group(g,0,.4,0);rod(brow,brown,vec(-.12,0,0),vec(.12,0,0),.032)
  return {g,lid,open,pupil,brow,d}
 })
 for(const d of [-1,1])ball(face,glow('#ec947c'),[.15,.1,.05],d*.6,-.17,.83)
 const nose=ball(face,glow('#f0a581'),.14,0,-.05,1.02)
 const smile=bow(face,brown,.24,.036,Math.PI*.8,0,-.28,.9);smile.rotation.z=-Math.PI*.9
 const mouth=group(face,0,-.42,.86);ball(mouth,glow('#6b2433'),[1,1,.14]);ball(mouth,glow('#ef7d83'),[.62,.4,.1],0,-.5,.08)
 const cap=group(face)
 {
  const red='#d8283f',white='#fff6e6'
  bow(cap,white,.66,.13,tau,0,.68,0).rotation.x=Math.PI/2
  // A long striped cap which bends over to one side.
  for(let i=0;i<9;i++){const f=i/8,m=ball(cap,i%2?white:red,[.63*(1-f*.78),.2,.63*(1-f*.78)],.62*f*f*1.5,.78+.95*Math.sin(f*2.1)*.86,0);m.rotation.z=-f*1.9}
  ball(cap,white,.19,1.02,1.38,0);bake(cap)
 }
 const bubble=group(face,.1,-.1,1.05),skin=new T.MeshBasicMaterial({color:'#a8e4ff',transparent:true,opacity:.34,depthWrite:false,fog:false})
 ball(bubble,skin,1,.8,-.55,0).renderOrder=9;const gleam=ball(bubble,glow('#ffffff'),[.2,.1,.03],.45,-.02,.68);gleam.rotation.z=.7
 // What the moon dreams about: counting sheep.
 const lamb=group(bubble,.8,-.8,0);lamb.userData.live=true
 {
  ball(lamb,glow('#ffffff'),[.27,.21,.2],0,.2,0);for(let j=0;j<6;j++)ball(lamb,glow('#fff3df'),.11,.2*Math.cos(j*1.05),.24+.09*Math.sin(j*1.05),.09)
  ball(lamb,'#3a3350',[.11,.1,.09],.29,.3,.05);for(const x of [-.13,.13])box(lamb,'#3a3350',.05,.17,.05,x,.02,0);bake(lamb)
 }
 const starShape=new T.Shape();for(let k=0;k<10;k++){const r=k%2?.18:.4,q=k*Math.PI/5;starShape[k?'lineTo':'moveTo'](r*Math.sin(q),r*Math.cos(q))}
 const starGeo=new T.ExtrudeGeometry(starShape,{depth:.12,bevelEnabled:false}).center(),stars=Array.from({length:14},()=>{const s=mesh(scene,starGeo,glow('#ffd766'));s.visible=false;return s})
 const zed=(()=>{const n=document.createElement('canvas');n.width=n.height=64;const g=n.getContext('2d');g.font='italic bold 58px Georgia';g.textAlign='center';g.fillStyle='#fff4cf';g.fillText('z',32,46);const m=new T.CanvasTexture(n);m.colorSpace=T.SRGBColorSpace;return m})()
 const zeds=[0,1].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:zed,transparent:true,depthWrite:false,fog:false}));face.add(s);return s})
 // l and r open the eyes, m is [width, height] of the mouth and x, y aim the pupils.
 function pose({l=0,r=0,w=0,h=0,x=0,y=0,twitch=0,brow=0}){
  face.position.copy(moon.position);face.lookAt(camera.position);face.scale.copy(moon.scale).multiplyScalar(R/size)
  eyes.forEach((e,i)=>{const o=i?r:l;e.open.visible=o>.06;e.lid.visible=!e.open.visible;e.open.scale.set(1,Math.max(o,.05),1);e.pupil.position.set(x*.08,y*.1,.06);e.brow.position.y=.34+.05*o+brow*.08;e.brow.rotation.z=e.d*(brow*.5-.12)})
  mouth.visible=h>.03;smile.visible=!mouth.visible;mouth.scale.set(Math.max(.02,w),Math.max(.02,h),1)
  nose.position.set(twitch*.035,-.05+Math.abs(twitch)*.05,1.02);nose.scale.setScalar(.14*(1+Math.abs(twitch)*.16))
 }
 const moonAct={id:'moon',taps:3,dur:12,still:9.75,pokes:0,poked:-9,time:0,
  spots:()=>[[moon.position.x,moon.position.y,moon.position.z,2.5]],
  tease(n){this.pokes=n;this.poked=this.time;sfx('moonGrumble');return n===1?'Mmmf. Five more minutes.':'One eye. He has seen you now.'},
  idle(t){
   this.time=t
   const q=t-this.poked,grump=q>=0?1-ease(q,.9,1.4):0,peek=this.pokes===2?(q<0?1:ease(q,.35,.6)):0,n=t%4.6,breath=Math.sin(t*1.35)
   moon.scale.setScalar(size*(1+.012*breath));moon.position.copy(home);moon.position.x+=Math.sin(q*26)*.16*grump*(1-part(q,.3,.9))
   pose({l:peek*.8,x:-1,y:-1,twitch:n<.8?Math.sin(n*23)*Math.sin(n/.8*Math.PI):0,brow:-grump,w:.16,h:grump*.12})
   cap.visible=bubble.visible=false
   zeds.forEach((s,i)=>{const f=(t*.21+i*.5)%1;s.visible=!this.pokes&&t>0;s.position.set(.62+f*.75,.55+f*.95,.8);s.scale.setScalar(.2+f*.34);s.material.opacity=Math.sin(f*Math.PI)*.9})
  },
  begin(now){this.pokes=0;this.f=0;this.t0=now;zeds.forEach(s=>s.visible=false);facing();b.copy(right);flat.set(-camera.position.x,0,-camera.position.z).normalize()},
  step(t,dt){
   facing()
   const lean=hold(t,.1,1.3,10.6,11.8),swell=.16*hold(t,2.2,4.1,4.15,4.3),choo=hold(t,4.15,4.25,4.4,5.1),sigh=.03*Math.sin(t*2.6)*part(t,7,7.6)
   moon.position.copy(home).addScaledVector(right,-2.4*lean).addScaledVector(above,-4.5*lean+.6*choo).addScaledVector(right,choo*.9)
   const jump=.35*arc(part(t,0,.4));moon.position.addScaledVector(above,jump);moon.scale.set(1+choo*.12+swell,1-choo*.14+swell*.8+jump*.2,1+swell).multiplyScalar(size*(1+.62*lean+sigh))
   if(shine)shine.position.copy(moon.position)
   const wake=ease(t,0,.15)*(1-ease(t,1.5,1.9)),look=ease(t,4.7,4.9)*(1-ease(t,6.9,7.7)),wink=hold(t,10,10.15,10.55,10.75)
   const yawn=hold(t,1.6,2.5,3.2,3.6),ah=.38*(arc(part(t,3.55,3.85))+arc(part(t,3.85,4.15))),oops=.5*hold(t,4.75,4.9,5.7,6)
   const x=t<1.6?Math.sin(part(t,.5,1.4)*tau)*1.2:t<6?Math.sin(part(t,4.9,5.9)*tau)*1.1:0
   pose({l:wake*1.15+look,r:wake*1.15+look+wink,w:.15+.3*yawn+.12*ah+.3*choo-.05*oops,h:Math.max(.55*yawn,ah*.7,choo*.34,oops*.2,.1*hold(t,.1,.2,.8,1.1)),x,y:t>6?1:-.7,brow:Math.max(wake,look*.6,ah*2,yawn*.7),twitch:t>3.3&&t<4.15?Math.sin(t*44)*part(t,3.3,4):0})
   // The yawn swallows the stars. The sneeze gives them back.
   a.copy(moon.position).addScaledVector(c.copy(camera.position).sub(moon.position).normalize(),R*1.7).addScaledVector(above,-.6*R)
   stars.forEach((s,i)=>{
    const come=part(t,1.75+i*.07,2.75+i*.07),go=part(t,4.18+i*.012,5.7+i%5*.16),q=i*2.4
    s.visible=(come>0&&come<1)||(go>0&&go<1);if(!s.visible)return
    if(come<1){const r=5.6*(1-come*come),w=q+come*2.6;s.position.copy(a).addScaledVector(right,Math.cos(w)*r).addScaledVector(above,Math.sin(w)*r);s.scale.setScalar(.9*Math.min(1,come*5)*(1-.65*come))}
    else{const w=q,r=3+(i*37%10)*.75;c.set(Math.sin(w)*r,0,Math.cos(w)*r);s.position.lerpVectors(a,c,go);s.position.y+=arc(go)*3.2;s.scale.setScalar(1.15*Math.min(1,(1-go)*6))}
    s.quaternion.copy(camera.quaternion);s.rotateZ(t*3+i)
   })
   // The nightcap drops in, bounces and stays for the nap.
   const drop=part(t,6,6.5),hat=t<6.5?1:1+.16*Math.sin((t-6.5)*16)*(1-part(t,6.5,7.2));cap.visible=t>6&&t<11.75
   cap.position.set(0,.1+(1-drop*drop)*3.4,0);cap.rotation.z=.12;cap.scale.set(1/hat,hat,1/hat);if(t>11.3)cap.scale.multiplyScalar(1-ease(t,11.3,11.75)+.01)
   // One breath, two breaths, and the bubble holds a dream.
   const grow=.42*ease(t,7.6,8.3)-.12*ease(t,8.4,8.8)+.6*ease(t,8.8,9.7);bubble.visible=grow>.01&&t<9.95;show(bubble,bubble.visible?grow*(1+.03*Math.sin(t*9)):0)
   const leap=(t*1.15)%1;lamb.position.set(.8+(leap-.5)*.7,-1.02+arc(leap)*.5,0);lamb.rotation.z=.5-leap;lamb.scale.setScalar(1.5)
   cues(this,t,[[0,()=>sfx('squeak')],[1.6,()=>sfx('moonYawn')],[4.16,()=>{sfx('moonSneeze');if(!reduce)sparks.burst(a,{shape:'willow',scale:3.4,n:260})}],[6.5,()=>sfx('land')],[7.6,()=>sfx('moonSnore')],[8.8,()=>sfx('moonSnore')],[9.95,()=>{sfx('pop');bubble.getWorldPosition(c);if(!reduce)sparks.burst(c,{shape:'ball',scale:1.5,n:110,palette:sparks.palettes[3]})}]])
   if(t>5.2&&t<6.4&&!reduce&&dt)for(let k=0;k<2;k++){const w=Math.random()*tau,r=2+Math.random()*8;c.set(Math.sin(w)*r,1.5+Math.random()*3,Math.cos(w)*r);sparks.spark(c,b.set(0,-.4,0),'#ffe08a',this.t0+t,.7,0,1)}
  },
  end(){moon.position.copy(home);moon.scale.setScalar(size);shine?.position.copy(home);cap.visible=bubble.visible=false;stars.forEach(s=>s.visible=false);this.poked=-9}
 }

 // ---------- somebody in the mountain ----------
 const ray=new T.Raycaster(),down=vec(0,-1,0)
 const ground=(x,z)=>{ray.set(a.set(x,16,z),down);return ray.intersectObject(peaks,true)[0]?.point.y??-2.9}
 // His front door faces the starting view, a little below the snow line.
 const doorA=.1,doorR=2.15,door=group(scene),peep=group(door,0,.12,.1),den=group(door,0,0,0,false)
 door.visible=false
 ball(peep,'#17263f',[.86,.44,.2]);const irises=[-1,1].map(d=>{const e=group(peep,d*.33,.02,.17);ball(e,glow('#fff3a8'),[.2,.23,.08]);const p=ball(e,glow('#1b2036'),[.09,.13,.05],0,0,.06);p.userData.live=true;e.userData.pupil=p;return e})
 ball(den,'#f4f8ff',[.62,.2,.32],-.45,-.36,.2);ball(den,'#f4f8ff',[.66,.24,.34],.4,-.38,.2);ball(den,'#f4f8ff',[.95,.2,.36],0,.6,.02);bake(den)
 const yeti=group(scene),fur='#7fbdf0',pale='#e9f6ff',arms=[]
 yeti.visible=false
 {
  const o=group(yeti,0,0,0,false)
  ball(o,fur,[.66,.78,.56],0,1.02,0);ball(o,pale,[.46,.54,.3],0,.94,.33);ball(o,fur,[.58,.54,.5],0,1.86,.04);ball(o,pale,[.42,.3,.24],0,1.72,.36)
  for(const d of [-1,1]){ball(o,fur,[.24,.36,.26],d*.32,.36,.02);ball(o,fur,[.24,.14,.36],d*.32,.12,.1);ball(o,fur,.17,d*.5,2.18,0);ball(o,'#ffc0cf',.09,d*.5,2.2,.13);ball(o,'#1a2140',[.29,.23,.12],d*.24,1.98,.42);ball(o,glow('#ffae34'),[.23,.17,.12],d*.24,1.98,.47);ball(o,glow('#fff3c0'),[.06,.04,.03],d*.24-.07,2.05,.585)}
  const strap=bow(o,'#d8283f',.53,.07,tau,0,1.97,.02);strap.rotation.x=Math.PI/2;strap.scale.set(1.08,1,1.2)
  ball(o,'#5b1f38',[.2,.12,.08],0,1.63,.55);for(const d of [-1,1])box(o,'#ffffff',.08,.09,.06,d*.08,1.7,.61)
  for(let i=0;i<5;i++)ball(o,fur,[.09,.2,.09],(i-2)*.13,2.38-Math.abs(i-2)*.03,0).rotation.z=-(i-2)*.3
  const scarf=bow(o,'#ffc23d',.42,.13,tau,0,1.42,.05);scarf.rotation.x=Math.PI/2
  bake(o)
  for(const d of [-1,1]){const arm=group(yeti,d*.56,1.34,.04);ball(arm,fur,[.2,.46,.22],0,-.34,0);ball(arm,'#d8283f',.21,0,-.78,.04);bake(arm);arms.push(arm)}
 }
 const plank=(p,x)=>{const s=group(p,x,0,0);box(s,'#e2293f',.27,.08,2.3,0,.02,0);box(s,'#ffe49a',.09,.09,2.1,0,.025,0);const tip=box(s,'#e2293f',.27,.08,.5,0,.17,1.32);tip.rotation.x=-.7;box(s,'#22304f',.3,.13,.4,0,.09,0);return bake(s)}
 const skis=group(yeti,0,-.04,0);plank(skis,-.33);plank(skis,.33)
 const drift=group(scene);drift.visible=false
 const heap=group(drift,0,0,0,false);for(let i=0;i<9;i++)ball(heap,'#f6faff',[.95-.05*(i%4),.66+.12*(i%3),.8],(i%5-2)*.62,.1+(i>4?.38:0),(i%3-1)*.4)
 bake(heap)
 const stuck=group(drift,0,1.1,-.1),legs=[-1,1].map(d=>{const g=group(stuck,d*.5,0,0),s=plank(g,0);s.rotation.x=-Math.PI/2;s.position.y=1.15;ball(g,fur,[.2,.34,.2],0,.72,.1);return g})
 const mitt=group(drift,0,.3,-.1);ball(mitt,fur,[.19,.7,.19],0,-.1,0);ball(mitt,'#d8283f',[.27,.29,.2],0,.72,0);ball(mitt,'#d8283f',[.1,.24,.1],-.13,1,.05);bake(mitt)
 const score=text=>{const n=document.createElement('canvas');n.width=128;n.height=100;const g=n.getContext('2d');g.fillStyle='#fffaf0';g.fillRect(0,0,128,100);g.strokeStyle='#d8283f';g.lineWidth=9;g.strokeRect(4,4,120,92);g.fillStyle='#1b2546';g.font='bold '+(text.length>2?62:78)+'px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(text,64,54);const m=new T.CanvasTexture(n);m.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:m,fog:false})}
 const card=new T.PlaneGeometry(1.44,1.12)
 const hares=['10','10','9½'].map((text,i)=>{
  const g=group(drift,(i-1)*1.42,.1,.85),o=group(g,0,0,0,false),coat=['#b9794a','#8d6a55','#d09a5c'][i]
  ball(o,coat,[.42,.56,.38],0,.4,0);ball(o,coat,[.4,.38,.36],0,1.1,.06);ball(o,'#fff3e2',[.24,.17,.14],0,.99,.34);ball(o,'#e8697c',.06,0,1.07,.47)
  for(const d of [-1,1]){const e=ball(o,coat,[.12,.42,.09],d*.18,1.68,0);e.rotation.z=-d*.16;ball(o,'#22182a',.065,d*.17,1.19,.36)}
  bake(o)
  const sign=group(g,0,1.9,-.12);mesh(sign,card,score(text),0,1.05,.04);rod(sign,'#8a5a34',vec(0,-1.1,0),vec(0,.6,0),.06)
  return {g,sign}
 })
 const N=96,path=Array.from({length:N+1},()=>vec())
 let real=null
 function settle(){const y=ground(Math.sin(doorA)*doorR,Math.cos(doorA)*doorR);door.position.set(Math.sin(doorA)*(doorR+.12),y+.15,Math.cos(doorA)*(doorR+.12));door.rotation.y=doorA;door.visible=true;return real=door.position}
 // Feel the way round the mountain, then stretch a string over the bumps: those are the jumps.
 function trace(yaw){
  const gap=((yaw-doorA)%tau+tau*1.5)%tau-Math.PI,turn=tau+gap
  for(let i=0;i<=N;i++){const f=i/N,q=doorA+turn*f,r=lerp(doorR+.2,3.05,f**.8);path[i].set(Math.sin(q)*r,0,Math.cos(q)*r);path[i].y=ground(path[i].x,path[i].z)}
  const floor=path.map(p=>p.y)
  for(let k=0;k<260;k++)for(let i=1;i<N;i++)path[i].y=Math.max(floor[i],(path[i-1].y+path[i+1].y)/2+.004)
 }
 const along=(f,out)=>{const k=clamp(f,0,1)*N,i=Math.min(N-1,k|0);return out.lerpVectors(path[i],path[i+1],k-i)}
 const yetiAct={id:'yeti',dur:12,still:10.1,
  spots(){const p=real||settle();return Math.cos(Math.atan2(camera.position.x,camera.position.z)-doorA)>.25?[[p.x,p.y+.15,p.z,1.55]]:[]},
  idle(t){
   if(!real)settle()
   // Awake for a few seconds, then out of sight again.
   const n=(t+3)%6.4,open=t?hold(n,.3,.6,5.2,5.5):1,blink=1-hold(n,1.7,1.78,1.84,1.94)-hold(n,2.1,2.18,2.24,2.34)-hold(n,4,4.08,4.14,4.24)
   peep.scale.y=.5+.5*open
   irises.forEach(e=>{e.visible=open>.1;e.scale.y=Math.max(.06,blink*open);e.userData.pupil.position.x=.07*Math.sin(clamp((n-2.8)*5,-1.57,1.57))})
  },
  begin(now){this.f=0;this.t0=now;settle();const yaw=yawTo(a.set(0,0,0));trace(yaw);drift.position.copy(path[N]);path[N].y+=.5;drift.position.y=path[N].y;drift.rotation.y=yaw;this.yaw=yaw;irises.forEach(e=>e.visible=true)},
  step(t,dt){
   // He listens to his own echo until the whole slope shivers.
   const shake=hold(t,.2,.5,1.35,1.5)
   door.position.x=Math.sin(doorA)*(doorR+.12)+Math.sin(t*52)*.07*shake;peep.scale.y=1.2;irises.forEach(e=>{e.visible=t<1.5;e.scale.y=1.1;e.userData.pupil.position.x=0})
   const run=part(t,2.75,7),f=run**1.25,out=ease(t,1.45,1.6);yeti.visible=t>1.45&&t<7
   if(yeti.visible){
    along(f,yeti.position);along(f+.02,b);b.y=lerp(yeti.position.y,b.y,.8)
    const pop=part(t,1.45,2.15),brag=hold(t,2.05,2.25,2.6,2.85),q=Math.atan2(yeti.position.x,yeti.position.z)
    if(t<2.75){yeti.position.y+=arc(pop)*3.1;yeti.rotation.set(0,this.yaw+tau*2*smooth(pop),0);b.y+=0}
    else{yeti.up.set(-Math.sin(q)*.5,1,-Math.cos(q)*.5).normalize();yeti.lookAt(b);yeti.rotateZ(Math.sin(t*5.2)*.22);yeti.rotateX(.12)}
    const squash=t<2.75?.2*arc(part(t,2.12,2.4)):0;yeti.scale.set(1+squash,1-squash,1+squash).multiplyScalar(1.12*(.35+.65*out))
    // Arms: thrown wide to show off, then paddling for balance.
    const flap=Math.sin(t*13)*.35*Math.min(1,run*9);arms.forEach((m,i)=>{const d=i?1:-1;m.rotation.set(0,0,d*(.55+2*brag+(run?1+flap*d:0)+.9*arc(pop)))})
    if(!reduce&&run>0&&dt){c.copy(yeti.position);for(let k=0;k<2;k++)sparks.puff(c,{n:7,speed:2.3,color:k?'#dcecff':'#ffffff',life:.8,gravity:4})}
   }
   const crash=7,rise=back(part(t,crash-.05,crash+.3)),sink=ease(t,11,11.6);drift.visible=t>crash-.05&&t<11.7
   if(drift.visible){
    drift.scale.set(rise,rise*(1+.3*Math.sin((t-crash)*17)*(1-part(t,crash,crash+.7))),rise);drift.scale.multiplyScalar(1.15*(1-sink*.95));drift.position.y=path[N].y-sink*.8
    const kick=hold(t,7.3,7.5,8.1,8.4)+hold(t,9.6,9.8,10.5,10.8)*.7;legs.forEach((g,i)=>g.rotation.set(Math.sin(t*15+i*2.6)*.24*kick,0,(i?-1:1)*.2+Math.sin(t*12+i*Math.PI)*.2*kick))
    hares.forEach(({g,sign},i)=>{const u=back(part(t,7.95+i*.42,8.3+i*.42));g.visible=u>.01;g.position.y=lerp(-1.9,-.35,u);g.scale.setScalar(.9);g.rotation.z=Math.sin(t*4+i)*.05;sign.position.y=1+.45*back(part(t,8.15+i*.42,8.45+i*.42));sign.rotation.z=Math.sin(t*5+i*2)*.08})
    const thumb=back(part(t,9.5,9.85));mitt.visible=thumb>.01;mitt.position.y=lerp(.2,2.75,thumb);mitt.rotation.z=-.15+Math.sin(t*9)*.16*part(t,9.8,10)
   }
   cues(this,t,[[0,()=>sfx('yodel')],[.4,()=>puff(real,34,2.4)],[.95,()=>puff(real,34,3)],[1.46,()=>{sfx('pop');puff(real,70,5)}],[2.15,()=>{sfx('land');puff(yeti.position,30,2.6)}],[2.75,()=>sfx('skiing')],[crash,()=>{sfx('drift');sfx('splat');a.copy(path[N]);a.y+=1;puff(a,130,6.5,'#ffffff',1.3,6);puff(a,60,3.4,'#cfe4ff',1.1,3)}],[8,()=>sfx('ring')],[8.42,()=>sfx('ring')],[8.84,()=>sfx('hush')],[9.5,()=>sfx('pop')],[11.1,()=>{puff(path[N],50,3);sfx('hop')}]])
  },
  end(){yeti.visible=drift.visible=false;settle()}
 }

 // ---------- too many penguins in a cable car ----------
 const cabin=cableCars[0],car=cabin.car,hatch=group(car,-.55,-.5,0);box(hatch,'#b92032',1.2,.1,1,.55,0,0);box(hatch,'#fff9ec',1.24,.1,1.04,.55,.09,0);bake(hatch)
 const tail=[0,1,2,3].map(i=>{const g=group(i?null:car,i?.36:.5,i?0:-.52,i?0:.35);box(g,i%2?'#fff1c9':'#ff9a2b',.4,.26,.07,.2,0,0);return g});tail.forEach((g,i)=>i&&tail[i-1].add(g))
 const crew=['#ff9a2b','#e2293f','#2fb98a','#a266e0'].map((c1,i)=>{
  const g=group(scene),o=group(g,0,0,0,false);g.visible=false
  ball(o,'#26304f',[.5,.68,.45],0,.66,0);ball(o,'#ffffff',[.36,.52,.24],0,.58,.27);ball(o,'#26304f',[.42,.38,.38],0,1.28,.02);for(const d of [-1,1]){ball(o,'#ffffff',[.17,.2,.12],d*.16,1.28,.3);ball(o,'#131728',.075,d*.14,1.29,.41);ball(o,'#ff9b28',[.2,.08,.28],d*.2,.04,.14)}
  cone(o,'#ff9b28',.11,.3,0,1.16,.48).rotation.x=Math.PI/2
  ball(o,c1,[.42,.3,.4],0,1.5,-.01);const rim=bow(o,'#fff6e6',.37,.075,tau,0,1.46,0);rim.rotation.x=Math.PI/2;ball(o,'#fff6e6',.14,0,1.86,0);bake(o)
  const wings=[-1,1].map(d=>{const w=group(g,d*.44,.98,0);ball(w,'#26304f',[.11,.42,.22],d*.05,-.32,0);return w})
  return {g,wings,gear:group(g,0,1.9,0)}
 })
 {
  // Four ways down: Grandfather's long johns, an umbrella, a mitten, and a balloon.
  const [johns,brolly,mitten,balloon]=crew.map(p=>p.gear),red='#e2293f'
  ball(johns,red,[1.02,.62,.72],0,1.75,0);cyl(johns,'#fff6e6',1,.16,0,2.1,0).scale.set(.8,.14,.58)
  for(const d of [-1,1]){rod(johns,red,vec(d*.55,1.6,0),vec(d*.52,.3,0),.33);ball(johns,red,.33,d*.52,.3,0);cyl(johns,'#fff6e6',.3,.22,d*.52,.02,0)}
  box(johns,'#fff6e6',.62,.42,.05,0,1.72,.71);box(johns,red,.54,.34,.06,0,1.72,.72);for(const d of [-1,1])ball(johns,'#ffd35a',.07,d*.2,1.84,.77)
  for(let i=0;i<8;i++){const m=mesh(brolly,new T.ConeGeometry(1.25,.75,2,1,true,i*tau/8,tau/8),i%2?'#ffffff':red,0,1.55,0);m.material=m.material.clone();m.material.side=T.DoubleSide}
  rod(brolly,'#8a5a34',vec(.0,-.5,.3),vec(0,1.9,0),.05);ball(brolly,'#ffd35a',.09,0,1.98,0)
  ball(mitten,'#24a07c',[.78,.95,.42],0,1.7,0);ball(mitten,'#24a07c',[.26,.5,.3],.86,1.5,0).rotation.z=-.6;box(mitten,'#fff6e6',1.36,.36,.76,0,.86,0);ball(mitten,'#fff6e6',[.3,.3,.06],0,1.8,.41);ball(mitten,red,[.17,.17,.08],0,1.8,.43)
  for(const d of [-1,1])rod(mitten,'#fff6e6',vec(d*.6,.75,0),vec(d*.42,-.4,0),.035)
  ball(balloon,glow('#ff6f91'),[.72,.86,.72],0,1.9,0);cone(balloon,glow('#ff6f91'),.14,.2,0,1.02,0);ball(balloon,glow('#ffe0e8'),[.13,.22,.05],-.32,2.2,.56).rotation.z=-.4;rod(balloon,'#fff6e6',vec(0,1,0),vec(.1,-.4,0),.025)
  bake(johns);bake(mitten);bake(balloon)
 }
 const jump=[2.6,3.55,4.25,5.9],land=[6,6.6,7.25],stay=vec(),spin=t=>Math.sin(t*22)
 const stowaways={id:'stowaways',first:true,dur:12.4,still:6.1,signs:[],
  spots:()=>[[car.position.x,car.position.y-.9,car.position.z,1.5]],
  idle(t){
   tail.forEach((g,i)=>g.rotation.set(0,i?Math.sin(t*4.4-i)*.35:-.5,Math.sin(t*3.6-i*.9)*.3-(i?.05:.1)))
   // Now and then the lid lifts, and somebody has a look at the view.
   const n=(t+1.5)%5.6,up=t?hold(n,.4,.8,2.3,2.6):1,p=crew[0];hatch.rotation.z=up*.95;p.g.visible=up>.05
   if(p.g.visible){car.updateMatrixWorld();car.localToWorld(p.g.position.set(.1,-1.3+up*.62,0));p.g.rotation.set(0,yawTo(p.g.position)+Math.sin(clamp((n-1.5)*4,-1.57,1.57))*.7,0);p.g.scale.setScalar(.62);p.gear.visible=false;p.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.12)}
  },
  begin(now){
   this.f=0;this.t0=now;facing();stay.copy(car.position)
   // The three nearest signs make fine landing places.
   const near=[...items].sort((p,q)=>p.position.distanceToSquared(camera.position)-q.position.distanceToSquared(camera.position)).slice(0,3).sort((p,q)=>p.position.dot(right)-q.position.dot(right))
   this.signs=near.map(o=>{const s=o.children.find(k=>k.isSprite&&k.renderOrder===6);return {o,s,y:s?s.position.y:3.5}})
  },
  step(t,dt){
   facing();const free=ease(t,10.6,12.2);car.position.lerpVectors(stay,car.position,free)
   const rock=hold(t,0,.2,1,1.2)+.5*hold(t,2.45,2.6,2.8,3.2)+.4*hold(t,5.2,5.4,5.8,6.1);car.rotation.z=Math.sin(t*19)*.13*rock+.05*Math.sin(t*1.7);car.updateMatrixWorld()
   hatch.rotation.z=2.2*back(part(t,.75,1.05))*(1-ease(t,6.6,7))
   tail.forEach((g,i)=>g.rotation.set(0,i?Math.sin(t*9-i)*.4:-.5,Math.sin(t*8-i)*.4))
   crew.forEach(({g,wings,gear},i)=>{
    const from=[.95,2.05,3.6,4.7][i],go=jump[i],pop=back(part(t,from,from+.35)),age=t-go;g.visible=t>from
    if(!g.visible)return
    car.localToWorld(g.position.set(i===1&&t<go?.62*(1-hold(t,2.35,2.5,2.7,3))-.1:.12,-1.5+pop*(i===1&&t<2.9?.9:1.05),0));const yaw=yawTo(g.position);let w=.25,open=0,s=.75,sway=0
    if(age<0){
     g.rotation.set(0,yaw,0)
     // The first one looks down and would rather not. The second one helps.
     if(!i){g.rotation.x=.55*hold(t,1.35,1.55,1.75,1.9);g.rotation.y+=Math.sin(part(t,1.9,2.45)*tau*2)*.75;w=.25+.8*hold(t,1.9,2,2.4,2.5)}
     if(i===1)g.rotation.z=.5*hold(t,2.42,2.55,2.7,3)
     if(i===3){g.rotation.y+=Math.sin(part(t,5,5.7)*tau)*.8;w=.25+1.5*hold(t,5.3,5.6,5.8,5.9)}
    }else if(i<3){
     const {o,s:sign,y}=this.signs[i],q=part(t,go,land[i]),k=smooth(q)*.35+q*.65,tipping=t-land[i]
     // The sign gives a little under each landing.
     const bob=tipping>0?-.34*Math.exp(-tipping*3.2)*Math.sin(tipping*11):0;if(sign)sign.position.y=y+bob
     c.set(o.position.x,y+bob+(sign?sign.scale.y/2:.6)-.1,o.position.z)
     const top=arc(part(age,0,.5))*1.3,drop=age<.75?0:part(q,.75/(land[i]-go),1)
     g.position.lerp(c,k);g.position.y+=top-(age<.75?part(age,.3,.75)*1.6:1.6*(1-ease(drop,0,.35)));sway=Math.sin(age*2.7+i)*(1-ease(q,.8,1));g.position.addScaledVector(right,sway*.8)
     open=back(part(age,.72,1))*(1-ease(tipping,.05,.4));s=lerp(.75,1.45,ease(age,.2,1.4));g.rotation.set(0,yaw+(age<.7&&!i?age*9:0),sway*.3)
     w=age<.75?1.6+spin(t)*.8:tipping>0?.3:2.75
     // Safe and sound, they watch the fourth one go the wrong way.
     if(tipping>.5){const wave=hold(t,8.4,8.7,10.2,10.6);w=.3+.12*Math.sin(t*3+i)+(i%2?1:.9)*2.2*wave+spin(t*.55+i)*.3*wave;g.rotation.x=-.32*hold(t,7.4+i*.1,7.8,10.3,10.6)}
     if(tipping>0){const squash=.3*Math.exp(-tipping*6)*Math.cos(tipping*14),bye=part(t,10.7+i*.18,11.35+i*.18);g.scale.set(1+squash,1-squash,1+squash);g.position.y+=arc(Math.min(bye*1.3,1))*1.6-bye*bye*3.4;s*=1-ease(bye,.6,1)*.98;if(bye>=1)g.visible=false;g.scale.multiplyScalar(s)}
     else g.scale.setScalar(s)
    }else{
     // Down is this way. No. No, it is not.
     const fall=arc(part(age,0,.45))*1.2-ease(age,.3,.85)*1.5,lift=Math.max(0,age-.9);g.position.y+=fall+lift*lift*.42+lift*.5;g.position.addScaledVector(right,Math.sin(lift*1.5)*1.1+lift*.35)
     open=back(part(age,.65,.95));sway=Math.sin(lift*2);g.rotation.set(0,yaw,sway*.16);w=age<.9?1.7+spin(t)*.8:2.7;if(lift>1.2)wings[0].rotation.z=0
     s=1.4*lerp(.55,1,ease(age,.1,1))*(1-ease(t,10.4,11.5)*.99);g.visible=t<11.5
    }
    if(!(age>=0&&i<3&&t>land[i]))g.scale.setScalar(s)
    gear.visible=open>.02;gear.scale.setScalar(Math.max(.02,open));wings.forEach((m,k)=>m.rotation.z=(k?1:-1)*(i===3&&age>1.8&&!k?1.5+spin(t*.5)*.6:w))
   })
   const at=i=>()=>{sfx('land');puff(crew[i].g.position,30,2.6);sfx('squeak',.15)},chute=i=>()=>{sfx('chute');b.copy(crew[i].g.position);b.y+=3;puff(b,18,2,'#fff0c8',.5,1)}
   cues(this,t,[[0,()=>sfx('rustle')],[.8,()=>{sfx('pop');sfx('squeak',.2)}],[2.5,()=>sfx('knock')],[2.62,()=>sfx('falling')],[3.34,chute(0)],[3.6,()=>sfx('squeak')],[4.3,chute(1)],[5,chute(2)],[5.95,()=>sfx('falling')],[6.02,at(0)],[6.55,()=>sfx('rising')],[6.62,at(1)],[7.27,at(2)],[8.5,()=>sfx('squeak')],[10.75,()=>sfx('hop')],[10.95,()=>sfx('hop')],[11.15,()=>sfx('hop')],[11.45,()=>{sfx('twinkle');if(!reduce)sparks.burst(crew[3].g.position,{shape:'star',scale:1.6,n:120})}]])
  },
  end(){crew.forEach(p=>{p.g.visible=false;p.g.rotation.set(0,0,0)});hatch.rotation.z=0;for(const {s,y} of this.signs)if(s)s.position.y=y}
 }
 return [moonAct,yetiAct,stowaways]
}
