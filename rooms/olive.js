import {vec,part,smooth,arc,during,lerp,tau} from './kit.js'

// Olive's clock shop. On the left a clock you can open, copy and take home: an open-weight model
// running on your own table. On the right a sealed one that only answers down the line.
export default function(K){
 const {box,ball,cyl,cone,ring,lathe,tube,rod,plate,group,move,sign,text,halo,gear}=K,brass='%#d9a44e',copper='%#c8744a',steel='%#aab2be',wood='#7b4a2d',dark='#4a2b20',oak='#99653f'
 const win={x:2.2,y:2.55,w:1.7,h:1.5}
 K.shell({kind:'paper',wall:'#5a2a38',trim:'#4e2d22',panel:'#5e3728',paper:(g,w,h)=>{g.fillStyle='#59293a';g.fillRect(0,0,w,h);g.fillStyle='#64303f';for(let k=0;k<4;k+=2)g.fillRect(k*64,0,64,h);g.fillStyle=g.strokeStyle='#a3705a';g.lineWidth=2.5;for(const [x,y] of [[32,64],[96,192],[160,64],[224,192]]){g.save();g.translate(x,y);for(let k=0;k<4;k++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(9,-12,0,-27);g.quadraticCurveTo(-9,-12,0,0);g.fill()}g.beginPath();g.arc(0,0,16,0,7);g.stroke();g.restore()}},
  floor:['#8a5e3e','#7f5537','#956847','#755034'],roof:['#54382b','#4a3026'],beam:'#36211a',window:win,sash:'#f0dfbd'})
 const snow=K.village(win,4)
 // The big lit house on the hill, where the sealed clock's works really are.
 const far=group(K.root,3.2,0,-3);far.position.y=win.y-.55
 {box(far,'!#5e6b8f',1.05,.72,.5,.0,.34,-2.35);plate(far,'!#3a4468',[[-.62,0],[.62,0],[.36,.3],[-.36,.3]],.6,0,.68,-2.65);box(far,'!#f0f5ff',.76,.06,.6,0,1.0,-2.35);for(let y=0;y<2;y++)for(let x=0;x<4;x++)box(far,'*#ffd27a',.13,.17,.02,-.36+x*.24,.2+y*.3,-2.09);for(let k=0;k<2;k++)cyl(far,'!#4a5578',.06,.4,-.25+k*.5,1.15,-2.35,{n:8})}
 const farGlow=halo(far,2.2,0,.45,-1.9,'#ffc85e',.25)

 // ---------- the bench ----------
 const B=group(K.root,-.75,0,-.55)
 box(B,oak,3.8,.13,1.3,0,.88,0);box(B,wood,3.6,.16,.07,0,.76,.55);for(const x of [-1.72,1.72])for(const z of [-.5,.5])box(B,wood,.14,.84,.14,x,.42,z);for(let k=0;k<4;k++){box(B,'#87563a',.72,.2,.05,-1.26+k*.84,.7,.6,{r:.03});ball(B,brass,.03,-1.26+k*.84,.7,.65,{n:10})}
 box(B,wood,3.5,.06,1.1,0,.24,0);K.books(B,-1.55,.27,.1,.9,.36);K.gift(B,.0,.27,.15,.36,'#2f6d5e','#f3c65a',{ry:.3});K.pile(B,.85,.27,.1,4,1.2);for(let k=0;k<3;k++)cyl(B,'#f3e2bc',.055,.5,1.35+k*.1,.33+(k%2)*.09,.1,{rx:Math.PI/2,n:12})

 // The open clock. Every wheel is on a peg and can be lifted out.
 const O=group(B,-.98,.945,-.08)
 box(O,'~#6b3a22',1.22,.12,.56,0,.06,0);box(O,brass,1.1,.03,.46,0,.135,0);for(const x of [-1,1])for(const z of [-1,1]){cyl(O,brass,.028,1.36,x*.48,.82,z*.17,{n:12});ball(O,brass,.05,x*.48,1.53,z*.17,{n:12})}
 plate(O,'%#c99545',[[-.52,.02],[.52,.02],[.52,.16],[.2,.3],[.52,.9],[.52,1.3],[0,1.42],[-.52,1.3],[-.52,.9],[-.2,.3],[-.52,.16]],.03,0,.16,-.19)
 const wheels=[[-.2,.52,.21,16,brass,.02,1],[.13,.42,.15,12,copper,.02,-1.4],[.2,.86,.27,20,'%#e2b765',-.06,.8],[-.17,1.0,.2,15,steel,-.02,-1.08],[-.02,.7,.11,9,'%#e08a5a',.09,2],[.12,1.22,.13,10,copper,.05,-1.66]].map(([x,y,r,n,c,z,v],k)=>{const g=move(O,x,y+.12,z+.02);gear(g,c,r,n,.035,0,0,0,{spokes:r>.14?5:0});return {g,x,y:y+.12,z:z+.02,v,k}})
 // A slim chapter ring lets the works show through.
 const dial=move(O,0,.95,.19);ring(dial,'%#f0d9a2',.42,.045,0,0,0,{n:44,m:6});for(let k=0;k<12;k++){const a=k*tau/12;box(dial,'#3a2418',.022,k%3?.05:.085,.02,Math.sin(a)*.42,Math.cos(a)*.42,.04,{rz:-a,r:.003})}
 const hands=(p,z,c)=>{const h=move(p,0,0,z),m=move(p,0,0,z+.012);box(h,c,.032,.2,.012,0,.09,0);box(m,c,.022,.32,.012,0,.15,0);ball(m,c,.03,0,0,.004,{n:10});return [h,m]},oh=hands(dial,.05,'#2b2440')
 const op=move(O,0,.46,.1);rod(op,brass,[0,0,0],[0,-.24,0],.01);cyl(op,brass,.075,.025,0,-.26,0,{rx:Math.PI/2,n:20})
 sign(B,.86,.2,text('OPEN',{bg:'#a98c58',fg:'#2f190c',border:'#8a5a2c',size:.7}),-.98,.99,.42,{px:300,rx:-.25})
 const link=halo(O,1.6,0,.8,.3,'#ffcf7a',0)

 // The sealed clock: lacquer, gold and a padlock.
 const C=group(B,1.02,.945,-.05),blue='~#20325c'
 box(C,'~#16233f',1.12,.14,.66,0,.07,0);box(C,blue,.94,1.42,.54,0,.84,0,{r:.05});plate(C,blue,[[-.58,0],[.58,0],[0,.46]],.6,0,1.53,-.3,{bevel:.02});for(const s of [-1,1]){rod(C,brass,[s*.6,1.55,.33],[0,2.02,.33],.025);box(C,brass,.035,1.38,.02,s*.42,.84,.275)}box(C,brass,.86,.035,.02,0,.2,.275);ball(C,brass,.07,0,2.06,.1,{n:14})
 const face=sign(C,.62,.62,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff0cf';g.beginPath();g.arc(w/2,h/2,w*.48,0,7);g.fill();g.fillStyle='#22314f';g.font=`bold ${h*.13}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';['XII','III','VI','IX'].forEach((s,k)=>g.fillText(s,w/2+Math.sin(k*tau/4)*w*.36,h/2-Math.cos(k*tau/4)*h*.36));for(let k=0;k<60;k++){const a=k*tau/60;g.fillRect(w/2+Math.sin(a)*w*.45-1,h/2-Math.cos(a)*h*.45-1,3,3)}},0,1.12,.281,{clear:true,px:300,lit:.4});ring(C,brass,.325,.03,0,1.12,.28,{n:40});const face3=move(C,0,1.12,.29),ch=hands(face3,.0,'#22314f')
 box(C,'~#16233f',.6,.42,.03,0,.47,.275,{r:.02});ring(C,brass,.055,.016,0,.56,.33,{a:Math.PI,n:16});box(C,brass,.17,.14,.06,0,.49,.33,{r:.03});ball(C,'#2b1a14',.018,0,.495,.365,{n:8})
 for(const s of [-1,1])cyl(C,'*#ffce73',.03,.02,s*.2,.44,.295,{rx:Math.PI/2,n:12});const lamp=halo(C,1.3,0,1.1,.45,'#ffd890',.28)
 // The little door above the dial, and the bird behind it.
 cyl(C,'#0f1830',.13,.04,0,1.67,.31,{rx:Math.PI/2});const flap=move(C,-.13,1.67,.335);cyl(flap,brass,.135,.02,.13,0,0,{rx:Math.PI/2});ball(flap,'~#c5283c',.025,.2,0,.02,{n:8})
 const bird=move(C,0,1.65,.1);ball(bird,'#e9f0ff',.085,0,0,0,{s:[.9,.9,1.2]});ball(bird,'#e9f0ff',.06,0,.075,.06);cone(bird,'*#ffb43a',.022,.07,0,.07,.14,{rx:Math.PI/2,n:8});for(const s of [-1,1])ball(bird,'#1c1b2c',.01,s*.03,.09,.11,{n:6});rod(bird,brass,[0,-.02,-.2],[0,-.02,0],.015);bird.visible=false
 const slip=move(K.root);sign(slip,.62,.36,(g,w,h)=>{g.fillStyle='#fff8e6';g.fillRect(0,0,w,h);g.strokeStyle='#d9a44e';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#22314f';g.textAlign='center';g.font=`bold ${h*.3}px Georgia,serif`;g.fillText('Answer',w/2,h*.47);g.fillStyle='#b9956a';for(const [x,y,l] of [[.18,.62,.64],[.18,.76,.45]])g.fillRect(w*x,h*y,w*l,h*.05)},0,0,0,{px:320,both:true});slip.visible=false
 sign(B,.86,.2,text('SEALED',{bg:'#20325c',fg:'#ffe2a0',border:'#d9a44e',size:.7}),1.02,.99,.46,{px:300,rx:-.25})

 // The telephone between them, wired to the sealed one.
 const P=group(B,.12,.945,.2);lathe(P,'~#2a2028',[[0,0],[.17,0],[.17,.04],[.06,.1],[.035,.16],[.035,.5],[.05,.54],[0,.56]],0,0,0);const mouth=group(P,0,.56,.02);lathe(mouth,'~#2a2028',[[.02,0],[.04,.05],[.085,.12],[.08,.12],[.03,.06]],0,0,0,{rx:1.1});rod(P,brass,[-.02,.42,0],[-.16,.42,0],.012);const ear=move(P,-.17,.42,.0);lathe(ear,'~#2a2028',[[.02,.12],[.03,.0],[.03,-.14],[.065,-.2],[0,-.2]],0,0,0);ring(P,brass,.055,.012,0,.1,0,{rx:Math.PI/2});tube(P,'#2a2028',[[-.17,.5,0],[-.32,.25,.1],[-.25,.03,.18],[-.05,.03,.1]],.012)
 tube(B,'#2a2028',[[.22,.97,.1],[.4,.96,-.1],[.55,.96,-.1]],.013)

 // The line: out of the clock, through a switch, out through the window to the far house.
 const SW=group(K.root,1.02,2.42,-2.9);box(SW,'#3a2620',.36,.56,.08,0,0,0,{r:.04});for(const y of [-.17,.14])box(SW,brass,.1,.07,.09,0,y,.06);const lever=move(SW,0,-.17,.12);box(lever,copper,.05,.33,.03,0,.16,0);cyl(lever,'~#b9303c',.045,.17,0,.37,.0);const ok=move(SW,.0,.36,.02);ball(ok,'*#7fe0a0',.045,0,0,0,{n:10});const bad=move(SW,.0,.36,.02);ball(bad,'*#ff5a4a',.045,0,0,0,{n:10});bad.visible=false
 const path=[[.27,2.98,-.5],[.45,3.3,-1.3],[.85,3.0,-2.6],[1.02,2.66,-2.82]].map(a=>vec(...a)),away=[[1.02,2.2,-2.82],[1.2,1.95,-2.84],[1.33,2.3,-2.86],[1.5,2.98,-2.88],[2.0,3.02,-3.3],[2.8,2.98,-4.2],[3.15,3.0,-4.95]].map(a=>vec(...a))
 tube(K.root,'#241a22',path,.018);tube(K.root,'#241a22',away,.014)
 const curve=new K.T.CatmullRomCurve3([...path,vec(1.02,2.42,-2.78),...away]),pulse=move(K.root);ball(pulse,'*#fff3b8',.05,0,0,0,{n:10});halo(pulse,.9,0,0,0,'#ffcf5a',.9);pulse.visible=false

 // Walls full of time. No two of them quite agree.
 const small=[],styles=[[-3.45,2.5,.3,'~#7b4a2d'],[-2.75,3.12,.27,'~#2f6d5e'],[-2.62,2.3,.24,brass],[-1.95,2.72,.34,'~#8c2f3a'],[-1.18,3.35,.3,'~#e8d3a2'],[-1.05,2.52,.22,copper],[-.35,3.0,.28,'~#3c5a8c'],[.35,3.75,.26,'~#7b4a2d'],[-3.3,1.75,.22,'~#e8d3a2']]
 for(const [k,[x,y,r,c]] of styles.entries()){
  const g=group(K.root,x,y,-2.88),d=k%3===0;if(d)plate(g,c,[[-r*1.15,-r*.8],[r*1.15,-r*.8],[r*1.15,r*.75],[0,r*1.7],[-r*1.15,r*.75]],.14,0,0,-.08,{bevel:.015});else cyl(g,c,r*1.14,.12,0,0,0,{rx:Math.PI/2,n:30})
  sign(g,r*1.8,r*1.8,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='#fff4dc';q.beginPath();q.arc(w/2,h/2,w*.49,0,7);q.fill();q.fillStyle='#3a2418';for(let j=0;j<12;j++){q.save();q.translate(w/2,h/2);q.rotate(j*tau/12);q.fillRect(-w*.015,-h*.44,w*.03,j%3?h*.06:h*.12);q.restore()}},0,0,.085,{px:260,clear:true})
  const h=move(g,0,0,.1),m=move(g,0,0,.11);box(h,'#2b1a14',.022,r*.5,.008,0,r*.22,0);box(m,'#2b1a14',.016,r*.75,.008,0,r*.34,0);let p=null;if(d){p=move(g,0,-r*.8,.0);rod(p,brass,[0,0,0],[0,-r*1.2,0],.01);ball(p,brass,r*.2,0,-r*1.25,0,{s:[1,1,.4],n:14})}
  small.push({h,m,p,o:k*2.3,r})
 }
 // A tall case clock, blueprints and a drawer full of spares.
 const G=group(K.root,-3.35,0,-1.1);G.rotation.y=.6;box(G,wood,.74,.3,.5,0,.15,0);box(G,oak,.58,1.5,.4,0,1.0,0);box(G,'#1c1210',.36,1.1,.02,0,1.05,.2);box(G,wood,.74,.7,.5,0,2.05,0);plate(G,wood,[[-.42,0],[.42,0],[.28,.2],[0,.34],[-.28,.2]],.46,0,2.4,-.23);sign(G,.52,.52,(q,w,h)=>{q.fillStyle='#fff0d0';q.fillRect(0,0,w,h);q.strokeStyle='#8a5a2c';q.lineWidth=6;q.beginPath();q.arc(w/2,h/2,w*.44,0,7);q.stroke();q.fillStyle='#3a2418';for(let j=0;j<12;j++){q.save();q.translate(w/2,h/2);q.rotate(j*tau/12);q.fillRect(-3,-h*.4,6,h*.09);q.restore()}},0,2.05,.26,{px:240});const gp=move(G,0,1.6,.23);rod(gp,brass,[0,0,0],[0,-.8,0],.014);cyl(gp,brass,.12,.03,0,-.85,0,{rx:Math.PI/2});const gh=hands(G,.27,'#2b1a14');gh.forEach(h=>{h.position.y=2.05;h.scale.setScalar(.6)})
 const plan=group(K.root,-3.97,0,1.4);plan.rotation.y=Math.PI/2;K.picture(plan,0,2.3,.04,1.9,1.15,(g,w,h)=>{g.fillStyle='#244a72';g.fillRect(0,0,w,h);g.strokeStyle='#eaf4ff';g.lineWidth=2.5;for(const [x,y,r] of [[.3,.5,.3],[.52,.36,.17],[.66,.62,.22],[.84,.4,.12]]){g.beginPath();g.arc(w*x,h*y,h*r,0,7);g.stroke();g.beginPath();g.arc(w*x,h*y,h*r*.25,0,7);g.stroke();for(let k=0;k<12;k++){g.save();g.translate(w*x,h*y);g.rotate(k*tau/12);g.strokeRect(-4,-h*r-7,8,7);g.restore()}}g.fillStyle='#eaf4ff';g.font=`italic ${h*.09}px Georgia,serif`;g.fillText('How it is made',w*.05,h*.94)},wood)
 const R=group(K.root,4.0,0,.4);R.rotation.y=-Math.PI/2;box(R,wood,2.2,1.6,.4,0,.8,.2);for(let y=0;y<4;y++)for(let x=0;x<5;x++){box(R,'#87563a',.38,.32,.04,-.86+x*.43,.24+y*.39,.41,{r:.025});ball(R,brass,.025,-.86+x*.43,.24+y*.39,.45,{n:8})}K.lantern(R,-.7,1.85,.2,.9);K.jar(R,-.15,1.6,.2,.13,.28,['#d9a44e','#c8744a','#aab2be'],{s:.03,n:24});gear(R,copper,.3,18,.05,.35,1.9,.15,{ry:.1});gear(R,steel,.2,14,.05,.75,1.8,.2);K.plant(R,.98,1.6,.2,.8)
 K.rug(K.root,.1,2.2,4.2,1.9,'#27465c','#ecd5a2','#a83a44');K.stool(K.root,-1.55,.95,.62,.25,wood,'#2f6d5e')
 K.garland(K.root,[-3.9,3.75,-2.7],[0,5.05,-2.7],.24);K.garland(K.root,[0,5.05,-2.7],[3.9,3.75,-2.7],.24);K.candle(B,-1.7,.945,.3,.2);K.mug(B,-.33,.945,.42,'#3f7f6c')
 // Tools laid out on the cloth.
 box(B,'#2f6d5e',.5,.012,.3,-.36,.952,.38,{ry:.1});for(let k=0;k<3;k++)rod(B,k%2?copper:steel,[-.52+k*.11,.97,.48],[-.48+k*.11,.97,.28],.011)
 const hang=move(K.root,.35,5.2,.0);rod(hang,'%#5b4630',[0,0,0],[0,-1.05,0],.012);K.lantern(hang,0,-1.4,0,1.0)
 K.light({power:74,ambient:.72,ground:'#3d2c3c',lamps:[['#ffbe7a',3,-1.7,2.7,1.5],['#ffc992',2.6,.3,2.8,1.4],['#86a8ff',4,2.2,2.6,-2.1]]})

 const tell=(h,m,t)=>{h.rotation.z=-t/12;m.rotation.z=-t}
 let beat=0,online=1,sparked=false
 return {
  guide:[1.72,1.72,-.16],snow,hint:'Two clocks, two ways to own the time. Tap whatever sparkles, or tap Olive to talk.',
  acts:[
   {id:'open',at:[[-1.73,1.7,-.35,.62]],label:'The open clock',sound:'works',dur:6,still:2.6,say:['Nothing hidden here. With an open-weight model you download the works and run them on your own table, if the licence allows.','Open weights means you get the finished wheels. Open source also shares what you need to study and change how they were made.'],
    step(t){const k=smooth(part(t,.1,1.2))*(1-smooth(part(t,3.6,4.9)));wheels.forEach((w,n)=>{const a=n/6*tau+t*.5;w.g.position.set(lerp(w.x,Math.cos(a)*.72,k),lerp(w.y,1.0+Math.sin(a)*.62,k),lerp(w.z,.42,k))});dial.position.z=.19+.5*k;dial.scale.setScalar(1-.45*k);dial.position.y=.95+.02*k;link.material.opacity=.4*k},end(){wheels.forEach(w=>w.g.position.set(w.x,w.y,w.z));dial.position.set(0,.95,.19);dial.scale.setScalar(1);link.material.opacity=0}},
   {id:'sealed',at:[[.27,2.0,-.25,.62],[-.63,1.55,-.2,.3]],label:'The sealed clock and its telephone',sound:'phone',dur:6.6,still:4,clash:['line'],say:['You can use this one, but not open it. Your question travels down the line, and the answer comes back.','A closed model lives with its maker. You reach it through a service.','Mind you, an open model can also run on somebody else’s machine. Then your words travel too.'],
    step(t){
     ear.position.y=.42+.07*Math.abs(Math.sin(t*30))*(t<.8);const f=t<2.0?smooth(part(t,.7,1.7)):1-smooth(part(t,2.0,2.75));pulse.visible=t>.7&&t<2.75;curve.getPoint(f,pulse.position);farGlow.material.opacity=.25+.75*during(t,1.6,1.8,2.1,2.6)
     const o=during(t,2.6,2.85,5.6,5.9);flap.rotation.y=-2*o;bird.visible=o>.05;bird.position.z=.1+.36*o;bird.rotation.x=.3*Math.sin(t*11)*(t>2.8&&t<4.1);const s=during(t,3.0,3.4,5.3,5.7);slip.visible=s>.02;slip.position.set(.27,2.1+.18*s,.12+.3*s);slip.scale.setScalar(Math.max(.02,s*1.2));slip.rotation.z=.05*Math.sin(t*3)
    },end(){ear.position.y=.42;pulse.visible=slip.visible=bird.visible=false;flap.rotation.y=0;farGlow.material.opacity=.25}},
   {id:'line',at:[[1.02,2.5,-2.8,.42]],label:'The switch on the line',sound:'plug',dur:6.4,still:2.6,clash:['sealed'],say:['Line down. The sealed clock has nobody to ask. The one on the table keeps ticking.','No internet, no problem, if the whole model is on your own machine. It does need a machine strong enough.'],
    step(t){const o=during(t,0,.25,4.7,5);lever.rotation.x=1.15*o;ok.visible=o<.5;bad.visible=o>=.5;online=1-during(t,.2,.9,5,5.6);if(!sparked&&t>.05){sparked=true;for(let k=0;k<12;k++)K.spark(1.02,2.55,-2.7,[(Math.random()-.5)*1.6,Math.random()*1.4,.8],'#9fd0ff',.5,3)}},end(){sparked=false;online=1;lever.rotation.x=0;ok.visible=true;bad.visible=false}}
  ],
  tick(t,dt){
   const s=Math.floor(t)+smooth(part(t%1,0,.18));wheels.forEach(w=>w.g.rotation.z=s*.32*w.v);tell(oh[0],oh[1],s*tau/60+5.1);op.rotation.z=.42*Math.sin(t*Math.PI)
   beat+=dt*online;tell(ch[0],ch[1],beat*tau/60+1.2);face.material.emissiveIntensity=.05+.38*online;face.material.color.setScalar(.35+.65*online);lamp.material.opacity=.28*online
   small.forEach(({h,m,p,o},k)=>{tell(h,m,o+t*.03*(1+k%3));if(p)p.rotation.z=.36*Math.sin(t*(2.4+k*.17)+k)});gp.rotation.z=.16*Math.sin(t*2);tell(gh[0],gh[1],4+t*.02);hang.rotation.z=.03*Math.sin(t*.9)
  }
 }
}
