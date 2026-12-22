import {bake} from '../bake.js'

// The landmark answers a tap (its scene is in evenings.js); the secret hides nearby. See quest.js.
export const landmark={id:'gingerbread',said:'Every year the children here bake their whole town again. Mind the mice.',clue:'One of the houses by the water smells of cinnamon.',dur:6.2,still:3.4}
export const secret={id:'drizzle',said:'“Does it ever stop raining here?” “I don’t know. I’m only twelve.”',clue:'Snow for everyone tonight. Well, nearly everyone. Look for a yellow raincoat.'}
export const hide=ctx=>{const act=drizzle(ctx);act.end();return act}

window.Carols?.define?.({
 'bergen-pop':(t,{glide,hiss})=>{glide(t,210,640,.09,.06);hiss(t+.05,{f:1500,to:600,q:.7,vol:.09,dur:.12})},
 'bergen-rain':(t,{hiss})=>hiss(t,{f:3600,to:2900,q:.4,vol:.075,dur:3.8,attack:.7}),
 'bergen-grumble':(t,{hiss,glide})=>{hiss(t,{f:240,to:80,q:.6,type:'lowpass',vol:.3,dur:1});glide(t+.1,120,75,.6,.08,'triangle')},
 'bergen-plink':(t,{strike})=>[[1568,0],[1319,.24],[1760,.62]].forEach(([f,d])=>strike(f,t+d,.05)),
 'bergen-sun':(t,{strike})=>[523,659,784,1047,1319].forEach((f,i)=>strike(f,t+i*.09,.05,'BOX')),
 'bergen-achoo':(t,{glide,hiss})=>{glide(t,300,560,.3,.05,'triangle');glide(t+.32,470,650,.16,.05,'triangle');hiss(t+.6,{f:2600,to:500,q:.6,vol:.24,dur:.35});glide(t+.6,620,200,.22,.07,'triangle')}
})

const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,part=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)))
const smooth=t=>t*t*(3-2*t),ramp=(t,a,b)=>smooth(part(t,a,b)),back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2
const hold=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
// A wobble that starts at `a` and dies away.
const boing=(t,a,speed=22,fade=5)=>t<a?0:Math.exp((a-t)*fade)*Math.sin((t-a)*speed)
// One-shot sounds and sprays. Late frames catch up; the calm still (dt 0) stays silent.
function cues(list){let n=0;return {reset(){n=0},run(age,dt){if(dt)while(n<list.length&&age>=list[n][0])list[n++][1]()}}}

// ---------- the drizzle: a very old joke from a very wet town ----------
// It snows on everybody except one child, who has a small private rain cloud. The cloud wants a
// bigger audience, the whole wharf puts up umbrellas, and then, for two seconds, it stops.
function drizzle(ctx){
 const {T,scene,kit,sparks,sfx}=ctx,{ball,disk,box,mesh,rod,thread,vec,lit,ink}=kit
 const joint=(p,x=0,y=0,z=0)=>{const g=kit.group(p,x,y,z);g.userData.live=true;return g}
 const blob=(p,c,x,y,z,a,b=a,d=a)=>{const m=ball(p,c,1,x,y,z);m.scale.set(a,b,d);return m}

 // The child: oilskins, a sou'wester and the patience of a local.
 const oil='#ffc928',oilDark='#e0a010',skin='#f3c19a',home=vec(2.95,.02,1.95),kid=joint(scene,...home.toArray())
 mesh(kid,new T.CylinderGeometry(.17,.33,.5,14),oil,0,.47,0);disk(kid,oilDark,.335,.045,0,.24,0)
 for(const d of [-1,1]){disk(kid,'#d8323f',.085,.22,d*.12,.11,0);blob(kid,'#d8323f',d*.12,.05,.05,.095,.06,.14)}
 for(let k=0;k<3;k++)ball(kid,ink,.024,0,.36+k*.12,.3-k*.045)
 bake(kid)
 const head=joint(kid,0,.7,0);blob(head,skin,0,.19,0,.245,.225,.225)
 const brim=mesh(head,new T.CylinderGeometry(.21,.36,.1,18),oil,0,.33,-.035);brim.rotation.x=-.2
 blob(head,oil,0,.36,-.02,.225,.19,.215);disk(head,oilDark,.225,.03,0,.375,-.025).rotation.x=-.2
 for(const d of [-1,1]){ball(head,ink,.029,d*.085,.19,.212);ball(head,'#f08a78',.036,d*.15,.12,.168)}
 thread(head,'#8a3a34',[vec(-.05,.105,.21),vec(0,.085,.222),vec(.05,.105,.21)],.011);bake(head)
 const shades=joint(head);for(const d of [-1,1])blob(shades,ink,d*.088,.195,.225,.078,.058,.022);box(shades,ink,.08,.018,.02,0,.215,.24);for(const d of [-1,1])ball(shades,lit('#ffffff'),.012,d*.088-.025,.215,.246);bake(shades)
 const arm=d=>{const g=joint(kid,d*.17,.64,.03);rod(g,oil,vec(),vec(0,-.27,0),.066);ball(g,skin,.066,0,-.31,0);bake(g);return g},palm=arm(-1),grip=arm(1)

 // The cloud is one soft shape that turns from slate to pearl when it runs dry.
 const slate=new T.Color('#7388a8'),pearl=new T.Color('#f4f0f6'),fluff=new T.MeshStandardMaterial({color:slate,roughness:.95,emissive:'#26324c'})
 const cloud=joint(scene);for(const [x,y,a,b] of [[0,0,.62,.4],[-.55,-.06,.42,.3],[.56,-.05,.44,.31],[-.28,.24,.4,.34],[.24,.28,.45,.38],[.9,-.12,.24,.18],[-.88,-.13,.24,.17]])blob(cloud,fluff,x,y,0,a,b,a*.78)
 bake(cloud)
 const face=joint(cloud,0,.02,.46),eyes=joint(face,0,.05,0);for(const d of [-1,1]){blob(eyes,ink,d*.19,0,.02,.062,.08,.04);ball(eyes,lit('#ffffff'),.02,d*.19+.02,.03,.058)};bake(eyes)
 for(const d of [-1,1])blob(face,'#ef8fa6',d*.33,-.08,-.03,.07,.042,.03);bake(face)
 const grin=thread(face,ink,[vec(-.09,-.07,.04),vec(0,-.12,.05),vec(.09,-.07,.04)],.018),oh=blob(face,ink,0,-.1,.04,.05,.06,.02)

 // Rain: thin rods falling through whatever space the cloud commands.
 const most=230,rain=new T.InstancedMesh(new T.BoxGeometry(.016,.3,.016),new T.MeshBasicMaterial({color:'#b9dcff',transparent:true,opacity:.62,depthWrite:false}),most);rain.frustumCulled=false;scene.add(rain)
 const at=new T.Matrix4(),dice=(k,s)=>{const v=Math.sin(k*127.1+s*311.7)*43758.5453;return v-Math.floor(v)},drops=Array.from({length:most},(_,k)=>[dice(k,1)*2-1,dice(k,2)*2-1,dice(k,3),.8+.5*dice(k,4)])
 // wide 0 is a private shower, 1 the whole harbour.
 function pour(t,wide,much,floor){
  rain.count=Math.round(much*lerp(22,most,wide));rain.visible=rain.count>0
  const top=cloud.position.y-.2*cloud.scale.y,w=lerp(.3,7,wide),d=lerp(.16,5,wide),cz=lerp(cloud.position.z,-2,wide),low=lerp(floor,.2,wide),tall=lerp(.5,1.35,wide),thick=lerp(1,2,wide)
  for(let k=0;k<rain.count;k++){const [x,z,f,v]=drops[k];at.makeScale(thick,tall,thick).setPosition(cloud.position.x*(1-wide)+x*w,top-((f+t*v*lerp(1.5,1.25,wide))%1)*(top-low),cz+z*d);rain.setMatrixAt(k,at)}
  rain.instanceMatrix.needsUpdate=true
 }

 // Umbrellas: one scalloped canopy in four colourings, folded by scaling.
 const cloth=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8,emissive:'#241a2c'}),stick=new T.CylinderGeometry(.022,.022,1,6).translate(0,.5,0)
 const canopies=[['#e8394a','#fff3e2'],['#2f8fd0','#ffd24a'],['#27a27a','#fff3e2'],['#ff8fb4','#fff8f0']].map(pair=>{
  const g=new T.SphereGeometry(1,32,7,0,TAU,0,1.25).toNonIndexed(),p=g.attributes.position,c=new Float32Array(p.count*3),two=pair.map(v=>new T.Color(v))
  for(let k=0;k<p.count;k+=3){const a=Math.atan2(p.getZ(k)+p.getZ(k+1)+p.getZ(k+2),p.getX(k)+p.getX(k+1)+p.getX(k+2)),hue=two[Math.floor((a+TAU)/TAU*8)%2];for(let j=0;j<3;j++)hue.toArray(c,(k+j)*3)}
  for(let k=0;k<p.count;k++){const y=p.getY(k),low=(1-y)/.685,a=Math.atan2(p.getZ(k),p.getX(k));p.setY(k,y-1+.16*low*low*Math.abs(Math.sin(a*4)))}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return g
 })
 function umbrella(p,hue,x,y,z,r,len){
  const g=joint(p,x,y,z),s=mesh(g,stick,'#5a3a30'),top=joint(g,0,len,0),m=new T.Mesh(canopies[hue],cloth);s.scale.set(r*1.3,len,r*1.3);top.add(m);ball(top,'#ffd98a',.05*r,0,.03,0)
  // k: 0 furled, 1 open. up: 0 put away, 1 held high.
  return {g,tip:vec(x,y+len,z),set(k,up=1,sway=0){g.visible=up>.01;g.scale.setScalar(Math.max(.01,up));m.scale.set(r*lerp(.11,1,k),r*lerp(1.25,.66,k),r*lerp(.11,1,k));g.rotation.z=sway}}
 }
 const mine=umbrella(grip,1,0,-.31,0,.68,1.08)
 // [umbrella, when it opens]: the guide, the presents, the little cakes, then roof after roof.
 const others=[[umbrella(scene,0,.62,.72,3.5,1.02,2.05),2.75],[umbrella(scene,2,-1.25,.9,3.2,.86,1.15),3],[umbrella(scene,3,-3.15,.9,1.75,1.05,1.2),3.25]]
 const tops=[.5,0,.42,.4,.25,.6,.1].map((h,k)=>[(k-2)*2.34-1.2,h+4.75]),order=[0,1,2,4,5,6,3]
 order.forEach((k,n)=>others.push([umbrella(scene,k===3?3:n%3,tops[k][0],tops[k][1],-7.3,k===3?1.5:1.25,1.15),3.55+n*.19]))
 // The sky's apology.
 const bow=new T.RingGeometry(8.3,9.5,72,6,0,Math.PI),tone=['#b07cff','#5aa8ff','#4fe0b0','#a8ec5a','#ffe04a','#ff9a3c','#ff5a68'].map(v=>new T.Color(v)),hues=new Float32Array(bow.attributes.position.count*3)
 for(let k=0;k<hues.length/3;k++)tone[Math.floor(k/73)].toArray(hues,k*3)
 bow.setAttribute('color',new T.BufferAttribute(hues,3))
 const rainbow=new T.Mesh(bow,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false}));rainbow.position.set(.4,.4,-12);scene.add(rainbow)

 const nook=vec(2.92,2.2,1.95),stagePoint=vec(.7,7.55,-5),aim=vec(),p=vec(),q=vec()
 let age=0
 const list=cues([
  [.9,()=>sfx('bergen-pop')],[1.45,()=>sfx('bergen-grumble')],[2.45,()=>sfx('bergen-rain')],...others.map(([,a])=>[a,()=>sfx('bergen-pop')]),
  [5.95,()=>sfx('bergen-plink')],[6.6,()=>sfx('bergen-sun')],[7,()=>{sfx('twinkle');sparks.burst(p.set(2.95,2.5,1.9),{shape:'star',scale:.7,n:36,palette:['#ffe9a0','#fff8e0','#ffc24a']})}],
  [8.35,()=>sfx('bergen-achoo')],[8.95,()=>{sparks.puff(p.copy(stagePoint).setZ(-4),{n:50,speed:3,color:'#bfe2ff',life:.8,gravity:5});sfx('bergen-pop');sfx('bergen-pop',.09)}]
 ])
 function kidPose(look,nod,out,shrug,squash){
  head.rotation.set(nod,look,shrug*.22);head.position.y=.7-shrug*.05
  palm.rotation.set(-1.15*out-.5*shrug,0,-.28-.75*out-.95*shrug);grip.rotation.set(-.12,0,.3);mine.g.rotation.x=.12
  kid.scale.set(1+squash*.5,1-squash,1+squash*.5)
 }
 return {
  id:'drizzle',spots:[[2.95,.8,1.95,.62],[2.92,2.05,1.95,.58]],dur:11.8,still:5.45,
  // Close on the child for the question, wide for the umbrellas.
  look:{at(){const w=hold(age,1.5,2.5,9.3,10);return aim.set(lerp(2.1,.1,w),lerp(1.8,2.9,w),lerp(1.4,0,w))},get close(){return lerp(1.5,1,hold(age,1.5,2.5,9.3,10))}},
  begin(){list.reset();age=0},
  step(t,dt){
   age=t
   const away=hold(t,1.75,2.6,10.5,11.5),dry=hold(t,5.75,6.35,8.3,8.85),breath=hold(t,1.35,1.75,1.8,2.05)+.8*hold(t,8.35,8.85,8.9,9)
   // Rain first on one, then on all; it stops, and everyone holds their breath.
   const wide=hold(t,2.35,3,10.3,10.8),much=t<5?1:t<8?1-ramp(t,5.5,6.1):t<10.2?ramp(t,8.95,9.05):lerp(.15,1,Math.abs(part(t,10.2,11.6)*2-1))
   cloud.position.lerpVectors(nook,stagePoint,away);cloud.position.y+=.06*Math.sin(t*2.4)+.9*Math.sin(Math.PI*away)*.6
   const size=lerp(.52,2.15,away)*(1-.16*dry),hum=wide*(1-dry)*.035*Math.sin(t*19),sneeze=.35*boing(t,8.95,17,4)
   cloud.scale.set(size*(1+.1*breath-hum+sneeze),size*(1+.24*breath+hum-sneeze),size)
   cloud.rotation.z=.12*Math.sin(t*11)*hold(t,1,1.1,1.5,1.7)-.14*hold(t,8.3,8.7,8.9,9)
   fluff.color.lerpColors(slate,pearl,dry);face.position.x=.14*hold(t,6.5,6.7,7.2,7.4)-.14*hold(t,7.4,7.6,8.1,8.3)+.12*hold(t,.95,1.05,1.3,1.4)*Math.sin(t*20)
   eyes.scale.y=1-.88*Math.max(hold(t,8.55,8.8,9,9.15),hold(t,3.4,3.6,5.2,5.4)*.6);const gasp=hold(t,.92,1,1.7,1.8)+hold(t,5.9,6,6.7,6.8)+hold(t,8.4,8.5,9.1,9.2)>.5;grin.visible=!gasp;oh.visible=gasp
   pour(t,wide,much,lerp(1.15,1.75,ramp(t,.9,1.05)))
   // Every umbrella flicks open, folds when it stops, and bursts open again all together.
   const fold=1-ramp(t,6.25,6.6),again=t<8.95?0:back(part(t,8.95,9.15)),gone=1-ramp(t,10.5,10.9)
   const open=a=>t<a?0:Math.max(back(part(t,a,a+.24))*fold,again)*gone
   others.forEach(([u,a],n)=>u.set(open(a),back(part(t,a-.22,a))*(1-ramp(t,10.9,11.2)),.05*Math.sin(t*2.2+n*1.7)+.14*boing(t,a,16,5)+.14*boing(t,8.95,16+n,5)))
   mine.set(open(.9),1,-.45+.27*Math.min(1,open(.9))+.12*boing(t,.9,16,5))
   // A bouncing drop or two on the canopies.
   if(dt&&much>.6&&wide>.9){const [u,a]=others[Math.random()*others.length|0];if(t>a+.3&&open(a)>.8)sparks.spark(p.copy(u.tip),q.set(Math.random()*2-1,.9,Math.random()),'#cfe8ff',ctx.now(),.45,4,1)}
   rainbow.visible=t>6.35&&t<9.1;rainbow.material.opacity=.62*hold(t,6.4,7.1,8.9,9.05)
   // Him: so? Then shades on at the first hint of fair weather, for as long as it lasts.
   const cool=hold(t,6.75,7.02,10.7,11);shades.visible=cool>.02;shades.position.y=.55*(1-cool);shades.scale.setScalar(.3+.7*cool)
   const shrug=hold(t,.2,.4,.72,.88)+hold(t,9.6,9.8,10.35,10.55),joy=hold(t,7.05,7.2,8.2,8.4)
   kidPose(-.5*hold(t,.05,.2,.8,.95)*.5-.45*hold(t,2.2,2.5,5.8,6.1),-.3*hold(t,.95,1.1,1.9,2.1)-.32*hold(t,5.9,6.2,8.8,8.95),Math.max(1-ramp(t,.05,.2),hold(t,5.9,6.2,6.7,6.8),ramp(t,11,11.4)),shrug,.1*boing(t,.9,20,6)+.12*boing(t,8.95,18,5)+.05*joy*Math.sin(t*13))
   list.run(t,dt)
  },
  end(){others.forEach(([u])=>u.set(0,0));mine.set(0);rainbow.visible=shades.visible=oh.visible=false;grin.visible=true;fluff.color.copy(slate);face.position.x=0;cloud.rotation.z=0;this.idle(0)},
  // Snow all round, and a drizzle for one. Now and then a hand goes out to check. Still raining.
  idle(t){
   const k=t%5,check=1-hold(k,2.8,3.1,4.5,4.9)
   cloud.position.copy(nook);cloud.position.y+=.04*Math.sin(t*2);cloud.scale.set(.52*(1+.03*Math.sin(t*3)),.52*(1-.03*Math.sin(t*3)),.52);eyes.scale.y=1-.9*hold(k,1,1.06,1.1,1.18)
   mine.set(0,1,-.45);kidPose(.3*Math.sin(t*.7),-.22*check,check,0,.012*Math.sin(t*3));pour(t,0,1,1.15)
  }
 }
}
