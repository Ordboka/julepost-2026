import {vec,part,smooth,arc,during,lerp,tau,clamp} from './kit.js'

// Ada's workshop. One brass engine drives three quite different machines: a letter writer, a
// talking horn and a knitting frame. The engine is the model; the machines are the apps.
export default function(K){
 const {box,ball,cyl,cone,ring,lathe,tube,rod,plate,group,move,sign,text,halo,gear}=K,brass='%#d9a44e',dark='%#4b3a34',copper='%#c8744a'
 const wood='#8c5a38',oak='#a87246',win={x:-1.55,y:2.5,w:1.5,h:1.5}
 K.shell({kind:'plank',wall:'#5d4a44',shades:['#7a5e52','#715549','#836759','#6b5046'],trim:'#46342f',floor:['#97704f','#8a6546','#a07a58','#7f5c40'],roof:['#5e4438','#553c31'],beam:'#3f2b23',window:win,sash:'#f7ead2'})
 const snow=K.village(win,3)
 K.rug(K.root,.35,2.15,4.3,2.1,'#7d2636','#f0d9a8','#3f7f7c')

 // The engine: a round boiler with a fire in its heart.
 const E=group(K.root,.2,0,-1.75)
 box(E,'#6d3a30',2.3,.34,1.3,0,.17,0);for(let k=0;k<7;k++)box(E,k%2?'#8a4a3b':'#7a4034',.3,.14,1.33,-1+k*.33,.24,0,{r:.02})
 for(const s of [-1,1]){box(E,dark,.16,.3,.9,s*.62,.46,0);cyl(E,brass,.09,.08,s*.62,.36,.5,{rx:Math.PI/2})}
 cyl(E,'~#2f7a72',.68,1.7,0,1.18,0,{rz:Math.PI/2,n:36});for(const x of [-.8,-.3,.3,.8]){cyl(E,brass,.7,.07,x,1.18,0,{rz:Math.PI/2,n:36})}
 for(const s of [-1,1])ball(E,brass,.67,s*.84,1.18,0,{s:[.28,1,1],n:26})
 for(let k=0;k<14;k++){const a=k/14*tau;for(const x of [-.8,.8])ball(E,'%#f2c877',.03,x,1.18+Math.cos(a)*.705,Math.sin(a)*.705,{n:6})}
 // The little window onto the fire.
 cyl(E,brass,.36,.1,0,1.2,.66,{rx:Math.PI/2,n:30});cyl(E,'*#ff8a2e',.27,.05,0,1.2,.71,{rx:Math.PI/2,n:30})
 for(let k=0;k<3;k++)box(E,dark,.03,.54,.03,(k-1)*.16,1.2,.76)
 const fire=halo(E,2.2,0,1.2,.86,'#ff8a3a',.4),flame=move(E,0,1.02,.755)
 for(const [x,h,c] of [[-.12,.2,'*#ffc24d'],[0,.32,'*#fff0a8'],[.12,.23,'*#ffb43a']])cone(flame,c,.07,h,x,h/2,0,{n:8})
 sign(E,1.0,.23,text('THE MODEL',{bg:'#3b2418',fg:'#ffd98a',border:'#d9a44e',size:.6}),0,.62,.68,{px:300})
 // Chimney, whistle and gauge.
 lathe(E,'~#2a3240',[[.13,0],[.13,1.2],[.2,1.3],[.27,1.62],[.29,1.66],[.22,1.68]],-.52,1.78,-.1);ring(E,brass,.15,.03,-.52,1.95,-.1,{rx:Math.PI/2});ring(E,brass,.28,.025,-.52,3.42,-.1,{rx:Math.PI/2})
 lathe(E,brass,[[.2,0],[.2,.1],[.13,.2],[.1,.36],[0,.42]],.12,1.82,0);const cord=move(E,.12,2.26,0);cyl(cord,copper,.05,.22,0,.08,0);ball(cord,brass,.06,0,.22,0)
 const dial=move(E,.6,2.02,.32);cyl(E,dark,.05,.3,.6,1.85,.26);cyl(E,brass,.2,.08,.6,2.02,.27,{rx:Math.PI/2});cyl(E,'#fff4dc',.165,.02,.6,2.02,.315,{rx:Math.PI/2});for(let k=0;k<7;k++){const a=-2.2+k*.73;box(E,k>4?'#c5283c':'#3a2418',.014,.045,.01,.6+Math.sin(a)*.13,2.02+Math.cos(a)*.13,.328,{rz:-a,r:.002})}
 box(dial,'#c5283c',.018,.14,.012,0,.05,.018,{r:.004})
 // The flywheel, big enough to notice from the door.
 const wheel=move(E,1.32,1.18,.1);{ring(wheel,'~#b9303c',.78,.075,0,0,0,{ry:Math.PI/2,n:48});ring(wheel,brass,.7,.025,0,0,0,{ry:Math.PI/2,n:48});cyl(wheel,brass,.14,.22,0,0,0,{rz:Math.PI/2});for(let k=0;k<6;k++){const a=k/6*tau;rod(wheel,'~#b9303c',[0,0,0],[0,Math.cos(a)*.76,Math.sin(a)*.76],.035)}ball(wheel,brass,.07,.1,.5,0)}
 box(E,dark,.14,1.1,.2,1.55,.6,.1)
 // The shaft along the wall that carries the power to all three.
 const shaft=move(K.root,.2,2.95,-1.95);cyl(shaft,brass,.045,6.6,0,0,0,{rz:Math.PI/2});for(const x of [-3.1,1.12,2.55]){cyl(shaft,'~#b9303c',.24,.12,x,0,0,{rz:Math.PI/2});for(let k=0;k<3;k++)box(shaft,'#f3dfb4',.125,.05,.05,x,Math.cos(k*tau/3)*.2,Math.sin(k*tau/3)*.2)}
 for(const x of [-2.6,1.9]){box(K.root,dark,.09,.5,.09,x+.2,3.18,-1.95);ring(K.root,dark,.08,.03,x+.2,2.95,-1.95,{ry:Math.PI/2})}
 // Belts run down from it: two straps each, with stitches that travel along.
 const belts=[]
 function belt(a,b,gap){a=vec(...a);b=vec(...b);const side=vec(0,0,1).multiplyScalar(gap),stitches=[];for(const s of [-1,1]){const p=a.clone().addScaledVector(side,s),q=b.clone().addScaledVector(side,s*.7);rod(K.root,'#4a2c1e',p,q,.022,{n:6});for(let k=0;k<5;k++){const m=move(K.root);box(m,'*#ffd889',.03,.09,.03,0,0,0,{r:.01});stitches.push({m,p,q,s,k})}}belts.push(stitches)}
 belt([-2.9,2.95,-1.95],[-2.95,1.45,-1.0],.2);belt([1.32,2.95,-1.95],[1.6,1.9,-1.65],.2);belt([2.75,2.95,-1.95],[2.85,1.5,-1.15],.2)

 // ---------- first machine: the letter writer ----------
 const A=group(K.root,-2.5,0,-.55);bench(A,1.7,1.0)
 function bench(g,w,d){box(g,oak,w,.09,d,0,.86,0);for(const x of [-1,1])for(const z of [-1,1])box(g,wood,.11,.84,.11,x*(w/2-.12),.42,z*(d/2-.12));box(g,wood,w-.2,.07,d-.24,0,.22,0);box(g,wood,w-.2,.14,.05,0,.75,d/2-.1)}
 box(A,'~#26332f',1.0,.16,.66,0,.99,-.02,{r:.05});box(A,'~#2e6d66',.96,.3,.36,0,1.2,-.14,{r:.09});box(A,brass,.98,.03,.03,0,1.08,.31)
 cyl(A,dark,.085,1.12,0,1.42,-.2,{rz:Math.PI/2});for(const s of [-1,1])cyl(A,brass,.1,.07,s*.59,1.42,-.2,{rz:Math.PI/2})
 const keys=[];for(let r=0;r<3;r++)for(let k=0;k<8;k++){const m=move(A,-.36+k*.1+r*.02,1.09+(2-r)*.035,.27-(2-r)*.095);cyl(m,'#fff1d4',.036,.03,0,0,0,{n:12});cyl(m,brass,.041,.014,0,-.012,0,{n:12});keys.push(m)}
 // The page: five small pieces of a sentence, put down one after another.
 const pieces=['Dear Dad,','it is','snowing','in the','globe.'],page={n:5,shown:-1},paper=sign(A,.74,.9,g=>{page.g=g;g.fillStyle='#fffaf0';g.fillRect(0,0,999,999)},0,1.86,-.24,{px:300,both:true,rx:-.12})
 function type(n){
  if(page.shown===n)return;page.shown=n;const g=page.g,w=222,h=270;g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.strokeStyle='#e4cfa4';g.lineWidth=3;g.strokeRect(8,8,w-16,h-16)
  g.font='bold 23px "Courier New",monospace';g.textAlign='left';pieces.slice(0,n).forEach((s,k)=>{const [x,y]=[[22,62],[22,106],[105,106],[22,150],[119,150]][k];if(k===n-1&&n<5){g.fillStyle='#ffd98a';g.fillRect(x-4,y-24,g.measureText(s).width+8,33)}g.fillStyle='#2d2233';g.fillText(s,x,y)});if(n<5){g.fillStyle='#b9303c';const [x,y]=[[22,62],[22,106],[105,106],[22,150],[119,150]][n];g.fillRect(x,y-20,4,26)}
  g.fillStyle='#b9303c';g.beginPath();g.arc(w/2-7,216,8,0,7);g.arc(w/2+7,216,8,0,7);g.fill();g.beginPath();g.moveTo(w/2-15,219);g.lineTo(w/2,238);g.lineTo(w/2+15,219);g.fill()
  paper.material.map.needsUpdate=true
 }
 type(5)
 sign(A,1.0,.17,text('LETTER WRITER',{bg:'#2e4a5c',fg:'#ffe6b4',border:'#d9a44e',size:.6}),0,.76,.44,{px:300})
 K.pile(A,.66,.905,.28,2,.7);K.mug(A,-.68,.905,.3)

 // ---------- second machine: the horn that talks ----------
 const B=group(K.root,1.72,0,-1.5)
 const H=move(B,.0,1.62,.12)
 box(B,'~#7a2f3c',.74,1.2,.62,0,.6,0,{r:.05});for(const y of [.28,.7])box(B,brass,.76,.025,.64,0,y,0);for(let k=0;k<4;k++)box(B,'*#ffb14a',.07,.22,.02,-.18+k*.12,.96,.315)
 cyl(B,brass,.12,.24,0,1.3,.05)
 lathe(H,'%#e0ab52',[[.05,0],[.06,.16],[.1,.42],[.2,.66],[.4,.84],[.56,.9],[.57,.92],[.39,.87],[.17,.68],[.07,.42],[.03,.1]],0,-.3,.0,{rx:1.05,n:36})
 for(let k=0;k<10;k++){const a=k/10*tau,q=vec(Math.cos(a)*.56,.61,Math.sin(a)*.56).applyAxisAngle(vec(1,0,0),1.05);ball(H,'%#f7d391',.03,q.x,q.y+.0,q.z,{n:6})}
 sign(B,.62,.17,text('TALKER',{bg:'#2e4a5c',fg:'#ffe6b4',border:'#d9a44e',size:.6}),0,.48,.325,{px:300})
 const bubble=move(K.root,1.75,2.4,-.6);bubble.visible=false
 const chat=sign(bubble,1.15,.56,(g,w,h)=>{g.fillStyle='#fff8e9';g.strokeStyle='#d9a44e';g.lineWidth=5;g.beginPath();g.roundRect(6,6,w-12,h*.72,24);g.fill();g.stroke();g.beginPath();g.moveTo(w*.42,h*.72);g.lineTo(w*.5,h*.97);g.lineTo(w*.6,h*.72);g.fill();g.stroke();g.fillRect(w*.42,h*.66,w*.18,h*.07);g.fillStyle='#33202c';g.font=`bold ${h*.3}px Georgia,serif`;g.textAlign='center';g.fillText('Hello, Dad!',w/2,h*.48)},0,0,0,{px:300,clear:true})
 chat.material.depthTest=false;chat.renderOrder=9;chat.material.emissive.set('#fff');chat.material.emissiveMap=chat.material.map;chat.material.emissiveIntensity=.35

 // ---------- third machine: the knitting frame ----------
 const C=group(K.root,3.0,0,-.35);C.rotation.y=-.42
 box(C,wood,1.3,.12,.7,0,.12,0);for(const s of [-1,1]){box(C,oak,.12,1.75,.14,s*.58,.95,0);ball(C,brass,.09,s*.58,1.88,0)}box(C,oak,1.28,.14,.16,0,1.74,0);cyl(C,brass,.05,1.1,0,1.5,.05,{rz:Math.PI/2})
 const needles=[];for(let k=0;k<11;k++){const m=move(C,-.42+k*.084,1.43,.09);rod(m,'%#e9e4da',[0,.0,0],[0,-.2,0],.012,{n:6});ball(m,'~#c5283c',.02,0,.02,0,{n:6});needles.push(m)}
 // The knitted scarf, stitched as a picture that scrolls down.
 const knit=sign(C,.86,1.05,(g,w,h)=>{const n=20,m=24,s=w/n;for(let v=0;v<m;v++)for(let u=0;u<n;u++){const y=v%12,x=Math.abs(u-9.5),heart=y>1&&y<9&&(y<4?x<4.2&&!(y===2&&(x<1||x>3)):x<8.2-y);g.fillStyle=y===0||y===11?'#f4e3c0':heart?'#ffd36a':(v>>1)%6===5?'#a8283a':'#bb3040';g.beginPath();g.moveTo(u*s,v*h/m);g.lineTo((u+.5)*s,(v+.45)*h/m);g.lineTo((u+1)*s,v*h/m);g.lineTo((u+1)*s,(v+.6)*h/m);g.lineTo((u+.5)*s,(v+1.05)*h/m);g.lineTo(u*s,(v+.6)*h/m);g.fill()}},0,.76,.1,{px:240,rx:.06})
 knit.material.map.wrapT=1000
 for(let k=0;k<3;k++){ball(C,['#bb3040','#f4e3c0','#ffd36a'][k],.13,-.3+k*.3,.3,.42,{n:12});ring(C,['#a02535','#dcc79c','#e5b84a'][k],.11,.012,-.3+k*.3,.3,.42,{rx:k,ry:1,n:18})}
 cyl(C,'~#b9303c',.26,.09,.72,1.35,-.2,{rz:Math.PI/2});cyl(C,brass,.07,.2,.68,1.35,-.2,{rz:Math.PI/2})
 sign(C,.8,.17,text('KNITTER',{bg:'#2e4a5c',fg:'#ffe6b4',border:'#d9a44e',size:.6}),0,1.74,.085,{px:300})

 // Tools, drawings and clutter.
 const T=group(K.root,3.98,0,1.2);T.rotation.y=-Math.PI/2;box(T,'#6a412c',1.9,1.1,.05,0,2,0)
 for(let k=0;k<6;k++){const x=-.75+k*.3;rod(T,k%2?'%#cfd3da':wood,[x,2.3,.06],[x,1.75+.08*(k%3),.06],.022);k%3===0?box(T,'%#8b929e',.2,.09,.07,x,2.32,.06):k%3===1?ring(T,'%#8b929e',.05,.018,x,2.36,.06):cone(T,'%#cfd3da',.035,.18,x,1.72,.06,{rx:Math.PI})}
 const L=group(K.root,-4.0,0,1.0);L.rotation.y=Math.PI/2;K.shelf(L,0,1.75,.14,2.2);K.shelf(L,0,2.5,.14,2.2);K.books(L,-1,1.78,.14,.8);K.jar(L,.1,1.78,.14,.12,.3,['#d9a44e','#c8744a'],{n:18});K.jar(L,.5,1.78,.14,.12,.24,['#8b929e','#cfd3da'],{n:18,s:.03});K.plant(L,.85,1.78,.12,.8);gear(L,copper,.24,14,.06,-.75,2.78,.12);gear(L,brass,.16,11,.06,-.38,2.7,.14);K.lantern(L,.1,2.76,.14,.8);K.books(L,.45,2.53,.14,.6,.3)
 K.picture(K.root,2.45,2.35,-2.93,.95,.72,(g,w,h)=>{g.fillStyle='#24476b';g.fillRect(0,0,w,h);g.strokeStyle='#cfe4ff66';g.lineWidth=1;for(let k=0;k<12;k++){g.beginPath();g.moveTo(k*w/11,0);g.lineTo(k*w/11,h);g.moveTo(0,k*h/9);g.lineTo(w,k*h/9);g.stroke()}g.strokeStyle='#eaf4ff';g.lineWidth=3;g.beginPath();g.arc(w*.3,h*.5,h*.22,0,7);g.stroke();for(const y of [.22,.5,.78]){g.beginPath();g.moveTo(w*.46,h*.5);g.lineTo(w*.68,h*y);g.stroke();g.strokeRect(w*.68,h*y-h*.09,w*.2,h*.18)}},wood)
 K.garland(K.root,[-3.9,3.5,-2.75],[0,4.9,-2.75],.32);K.garland(K.root,[0,4.9,-2.75],[3.9,3.5,-2.75],.32);K.wreath(K.root,.75,3.85,-2.8,.34)
 const swing=move(K.root,-2.75,4.35,-.9);rod(swing,dark,[0,0,0],[0,-1.05,0],.012);K.lantern(swing,0,-1.4,0,1.1)
 K.gift(K.root,-1.05,0,.35,.5,'#2f6d5e','#f3dfb4',{ry:.4});K.gift(K.root,-.62,0,.75,.34,'#b9303c','#f3c65a',{ry:-.3});K.gift(K.root,-1.0,.4,.32,.3,'#e8d3a2','#b9303c',{ry:.1})
 K.stool(K.root,-3.05,.95);cyl(K.root,'#6b4630',.3,.5,3.2,.25,1.5,{top:.34,n:18});ring(K.root,dark,.32,.02,3.2,.35,1.5,{rx:Math.PI/2});for(let k=0;k<5;k++)rod(K.root,k%2?oak:copper,[3.1+k*.05,.3,1.5],[3.0+k*.1,1.05+.1*(k%3),1.45+.05*k],.03)
 K.light({lamps:[['#ff9a52',4.5,.2,1.1,.5],['#ffc48a',6,-2.4,2.7,.2],['#7ea6ff',4,-2.2,2.4,-2.2]]})

 // ---------- what moves ----------
 let spin=0,power=0,revs=0
 const puffs={t:0}
 function machines(t,dt,on){
  // Which machine is at work: 0 letters, 1 horn, 2 knitting.
  for(const [k,b] of belts.entries())for(const {m,p,q,s,k:j} of b){const f=((spin*.12*(s>0?1:-1)+j/5)%1+1)%1;m.position.lerpVectors(p,q,f);m.visible=on[k]>.05;m.lookAt(q);m.rotateX(Math.PI/2)}
 }
 return {
  guide:[1.35,1.75,-.12],snow,hint:'Three machines, one engine. Tap whatever sparkles, or tap Ada to talk.',
  view:{pitch:.13},
  acts:[
   {id:'engine',at:[[.2,1.25,-1,.62],[1.5,1.2,-1.6,.5]],label:'The brass engine',sound:'engine',dur:4.8,still:2.2,say:['One engine, three machines. The engine is the model. The machines are the apps you actually touch.','Same engine behind all three. That is why one company’s model can turn up in many apps.'],
    step(t){revs=during(t,0,.7,3.7,4.8);cord.position.y=2.26-.05*during(t,3.5,3.6,4.2,4.4);if(t>3.5&&t<4.2)K.puff(.32,4.1,-1.75,{n:3,color:'#ffe8cf',speed:.5,gravity:-1})},end(){revs=0;cord.position.y=2.26}},
   {id:'writer',at:[[-2.5,1.55,-.5,.68]],label:'The letter writer',sound:'keys',dur:6,still:2.4,say:['It adds one likely piece, looks at the page again, then adds the next. A real model works in that rhythm too. This page is only a toy.','Put an engine behind a keyboard and you get a writing app.'],
    step(t){const n=t<.25?0:Math.min(5,Math.floor((t-.25)/.8)+1);type(n);keys.forEach((m,k)=>{const on=t>.25&&t<4.3&&Math.floor(t*8.3)*7%24===k;m.position.y+=((on?-.035:0)+1.09+(2-(k>>3))*.035-m.position.y)*.6});paper.position.y=1.86+.012*Math.sin(Math.min(t,4.3)*24)*(t<4.3)},end(){type(5);paper.position.y=1.86}},
   {id:'horn',at:[[1.72,1.75,-1.1,.55]],label:'The talking horn',sound:'horn',dur:4.2,still:2,say:['Same engine, other manners. Each app gives the model its own instructions and tools, so the answers differ.','A chat app is an engine with a friendly horn on the front.'],
    begin(){bubble.visible=true},step(t){const k=during(t,.25,.6,3.5,4);bubble.scale.setScalar(Math.max(.001,k*(1+.12*Math.sin(Math.min(t,1.2)*9)*(t<1.2))));bubble.position.y=2.38+.05*Math.sin(t*3);H.scale.setScalar(1+.07*Math.abs(Math.sin(t*13))*(t<1.7));H.rotation.z=.08*Math.sin(t*6)*(t<2)},end(){bubble.visible=false;H.scale.setScalar(1);H.rotation.z=0}},
   {id:'knit',at:[[2.95,1.2,-.25,.6]],label:'The knitting frame',sound:'loom',dur:3.6,still:1,say:['This one turns the same power into scarves. What an app can do depends on the tools around the model.','Nobody asks the engine to knit. They ask the app.'],step(t){knit.userData.run=during(t,0,.3,3,3.6)},end(){knit.userData.run=0}}
  ],
  tick(t,dt,r){
   const busy=id=>r.acts.find(a=>a.id===id)?.on?1:0,on=[Math.max(revs,busy('writer')),Math.max(revs,busy('horn')),Math.max(revs,knit.userData.run||0)]
   power+=(Math.max(...on)*(revs>.1?1:.5)-power)*Math.min(1,dt*4);spin+=dt*(1.1+power*9)
   wheel.rotation.x=spin;shaft.rotation.x=spin*1.4;dial.rotation.z=1.6-power*3-Math.sin(t*3)*.08
   flame.scale.set(1+.1*Math.sin(t*11),1+.22*Math.sin(t*7)+power*.35,1);fire.material.opacity=.3+.08*Math.sin(t*6)+power*.35
   machines(t,dt,on)
   needles.forEach((m,k)=>m.position.y=1.43+.05*Math.sin(spin*2.2+k*1.3)*(.25+on[2]));knit.material.map.offset.y+=dt*(.015+on[2]*.22)
   if(revs>.1)keys.forEach((m,k)=>m.position.y=1.09+(2-(k>>3))*.035-.03*(Math.sin(t*20+k*2.1)>.6)*revs)
   if(revs>.1&&!busy('horn')){H.scale.setScalar(1+.05*revs*Math.abs(Math.sin(t*9)))}
   swing.rotation.z=.035*Math.sin(t*1.1)
   puffs.t+=dt*(1+power*3);if(puffs.t>1.3){puffs.t=0;K.puff(-.32,3.5,-1.85,{n:7,color:'#ffdcb8',speed:.35,gravity:-.9,life:1.3})}
  }
 }
}
