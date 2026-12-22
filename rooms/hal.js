import {vec,part,smooth,arc,during,lerp,tau} from './kit.js'

// Hal's stable. A clockwork reindeer has one job: put the star on the tree. The harness lets it
// look, act and check, and go round again when the first try fails. The gate waits for a person.
export default function(K){
 const {box,ball,cyl,cone,ring,tube,rod,plate,group,move,sign,text,halo,gear}=K,brass='%#d9a44e',copper='%#c8744a',steel='%#aab2be',wood='#7f5130',pale='#c08a55',dark='#4c2f20',straw=['#e2b85c','#d1a146','#eccb7b'],red='~#b9303c'
 const win={x:-1.75,y:2.75,w:1.55,h:1.3}
 K.shell({kind:'log',wall:'#a06a3e',shades:['#96613a','#a87247','#8c5933'],trim:'#5b3a25',panel:'#7a4d2e',floor:['#7f5b3c','#74523a','#896443','#6d4c33'],roof:['#5e412c','#533925'],beam:'#3c2719',window:win,sash:'#e9d7b2',tie:-1.6})
 const snow=K.village(win,6),{rand,pick}=K

 // Straw everywhere, as in any honest stable.
 for(let k=0;k<150;k++){const x=rand()*7.4-3.7,z=-2.7+rand()*5.6;box(K.root,pick(straw),.2+rand()*.22,.008,.014,x,.006+rand()*.012,z,{ry:rand()*3,r:.002}).castShadow=false}
 function bale(p,x,y,z,ry=0,s=1){const g=group(p,x,y,z);g.rotation.y=ry;g.scale.setScalar(s);box(g,straw[1],1,.5,.55,0,.25,0,{r:.05});for(let k=0;k<34;k++)box(g,pick(straw),.2+rand()*.2,.012,.02,rand()*.8-.4,.04+rand()*.44,.275,{rz:rand()-.5,r:.003});for(let k=0;k<16;k++)box(g,pick(straw),.25,.012,.02,rand()*.7-.35,.505,rand()*.45-.22,{ry:rand()*3,r:.003});for(const q of [-.25,.25]){box(g,'#a8323c',.035,.52,.57,q,.25,0,{r:.01})}return g}
 bale(K.root,3.15,0,-2.3,-.1);bale(K.root,2.95,.5,-2.35,.15,.9);bale(K.root,-3.2,0,.75,.5);bale(K.root,3.4,0,.2,1.3)

 // ---------- the mechanical reindeer ----------
 const D=move(K.root,-.95,0,-.55)
 box(D,'~#8c2f3a',1.75,.1,.66,.0,.24,0,{r:.04});box(D,brass,1.77,.025,.68,0,.24,0);for(const x of [-.62,.62])for(const z of [-1,1]){const w=group(D,x,.17,z*.38);cyl(w,wood,.17,.07,0,0,0,{rx:Math.PI/2,n:24});ring(w,brass,.165,.018,0,0,.02*z,{n:28});ball(w,brass,.04,0,0,.04*z,{n:10})}
 const leg=(p,x,y,z,b)=>{rod(p,pale,[x,y,z],[x+b,y-.42,z],.065);ball(p,brass,.07,x+b,y-.42,z,{n:12});rod(p,pale,[x+b,y-.42,z],[x,y-.8,z],.045);cyl(p,dark,.065,.09,x,y-.81,z,{top:.05,n:14})}
 for(const z of [-.17,.17])leg(D,-.55,1.14,z,-.08)
 // The body turns about its hips, so it can rear up when it needs to reach.
 const body=move(D,-.55,1.05,0);for(const z of [-.17,.17])leg(body,1.02,.09,z,.06)
 ball(body,pale,.36,.0,.12,0,{s:[1,.95,.85],n:24});cyl(body,pale,.33,.95,.5,.13,0,{rz:Math.PI/2,n:26});ball(body,pale,.38,1.0,.16,0,{s:[.95,1,.85],n:24});for(let k=0;k<5;k++)ring(body,wood,.332,.008,.12+k*.19,.13,0,{ry:Math.PI/2,n:30,m:5});ball(body,'#f2e2c4',.1,-.36,.24,0,{s:[1,1.1,.8],n:12})
 // A round window in its side: you can see that it is a machine.
 cyl(body,'#241712',.25,.05,.5,.15,.315,{rx:Math.PI/2,n:30});ring(body,brass,.255,.03,.5,.15,.34,{n:36});const cogs=[[.42,.2,.12,11,brass,1],[.6,.12,.1,9,copper,-1.22],[.47,.03,.07,7,steel,1.6]].map(([x,y,r,n,c,v])=>{const g=move(body,x,y,.35);gear(g,c,r,n,.025,0,0,0,{spokes:r>.09?4:0});return {g,v}})
 const key=move(body,.1,.5,0);rod(key,brass,[0,-.1,0],[0,.1,0],.025);for(const s of [-1,1])ring(key,brass,.075,.02,s*.08,.15,0)
 const neck=move(body,1.08,.3,0);rod(neck,pale,[0,-.05,0],[.24,.56,0],.15,.11);for(let k=0;k<3;k++)ring(neck,wood,.15-.012*k,.01,.05+k*.07,.12+k*.17,0,{rx:Math.PI/2,ry:.38,n:24,m:5})
 const head=move(neck,.25,.6,0);ball(head,pale,.2,.06,.04,0,{s:[1.15,.95,.85],n:22});ball(head,'#d6a873',.13,.27,-.03,0,{s:[1.25,.85,.9],n:18});ball(head,'*#ff5a48',.055,.43,.01,0,{n:14});halo(head,.45,.45,.01,.05,'#ff5a48',.4)
 for(const s of [-1,1]){ball(head,'#21161a',.032,.15,.1,s*.145,{n:10});ball(head,'*#ffffff',.01,.165,.115,s*.172,{n:6});ball(head,pale,.09,-.09,.15,s*.17,{s:[.55,.5,1.3],n:12,rx:-s*.5});tube(head,brass,[[-.02,.2,s*.08],[-.1,.42,s*.2],[-.02,.62,s*.32],[.06,.76,s*.33]],.022);tube(head,brass,[[-.09,.4,s*.19],[.06,.5,s*.24],[.12,.6,s*.23]],.017);tube(head,brass,[[-.06,.53,s*.27],[-.2,.65,s*.33],[-.22,.76,s*.33]],.017)}
 // The harness itself: straps, bells and a brass box that does the listening.
 const H=move(body);for(const x of [.2,.84])ring(H,red,.375,.036,x,.14,0,{ry:Math.PI/2,n:38,m:8});for(const s of [-1,1]){tube(H,red,[[.2,.3,s*.335],[.5,.42,s*.27],[.84,.32,s*.33],[1.2,.24,s*.27],[1.38,.2,0]],.026);for(let k=0;k<4;k++)ball(H,brass,.045,.9+k*.13,.24-.02*k,s*(.375-.012*k*k),{n:12})}box(H,'~#8c2430',.34,.13,.3,.52,.53,0,{r:.04});box(H,brass,.24,.05,.2,.52,.62,0,{r:.02});const eye=halo(H,.5,.52,.66,.1,'#7fe0ff',.5);ball(H,'*#a8ecff',.035,.52,.66,.0,{n:10});ring(H,brass,.06,.014,.52,.72,0)
 const MUZZLE=vec(.5,.06,.02),at=vec()
 const muzzle=()=>{K.root.updateWorldMatrix(true,false);D.updateMatrixWorld(true);at.copy(MUZZLE);head.localToWorld(at);return K.root.worldToLocal(at)}
 const X0=-.95,pose=(go,rear,n,h)=>{D.position.x=X0+.64*go;body.rotation.z=.27*rear;neck.rotation.z=n;head.rotation.z=h}
 // The tree is exactly as tall as the reindeer can reach when it tries its best.
 pose(1,1,.05,-.12);const top=muzzle().clone();pose(0,0,0,0)

 // ---------- the little tree ----------
 const tree=group(K.root,top.x+.02,0,-.55),th=top.y-.08;cyl(tree,'~#8c2f3a',.2,.3,0,.15,0,{top:.25});cyl(tree,dark,.05,.4,0,.4,0);const u=(th-.42)/4.15;for(let k=0;k<4;k++)cone(tree,k%2?'#2a7557':'#236a4f',(.5-k*.1),u*1.6,0,.42+u*(.8+k*.92),0,{n:16});const lit=move(tree),off=move(tree);for(let k=0;k<26;k++){const f=k/26,a=k*2.4,y=.52+f*(th-.8),r=.46*(1-f)+.05;ball(lit,['*#ffd36a','*#ff7a66','*#8fd0ff','*#a8f0a0'][k%4],.03,Math.cos(a)*r,y,Math.sin(a)*r,{n:8});ball(off,['~#8a6b35','~#7d3530','~#3f6078','~#4b7347'][k%4],.03,Math.cos(a)*r,y,Math.sin(a)*r,{n:8})}const glow=halo(tree,2.6,0,1.35,.3,'#ffcf6a',.0);lit.visible=false
 K.gift(K.root,top.x+.42,0,-.75,.32,'#2f6d5e','#f3c65a',{ry:.4})
 const star=move(K.root);plate(star,'*#ffd978',Array.from({length:10},(_,k)=>{const a=k*tau/10,r=k%2?.065:.155;return [Math.sin(a)*r,Math.cos(a)*r]}),.05,0,0,-.025);const shine=halo(star,.8,0,0,.06,'#ffc545',.45)

 // ---------- the board: look, act, check, and round again ----------
 const B=group(K.root,2.12,2.6,-2.72);box(B,dark,1.62,1.36,.08,0,0,0,{r:.03});box(B,'#26382f',1.5,1.24,.03,0,0,.04)
 const spots=[[0,.34],[.44,-.24],[-.44,-.24]];sign(B,1.46,1.2,(g,w,h)=>{const X=x=>w/2+x/1.46*w,Y=y=>h/2-y/1.2*h;g.clearRect(0,0,w,h);g.strokeStyle=g.fillStyle='#e9d9b0';g.lineWidth=w*.012;const R=.4/1.46*w,cx=X(0),cy=Y(-.02);for(let k=0;k<3;k++){const a=-Math.PI/2+k*tau/3+.5,b=a+1.05;g.beginPath();g.arc(cx,cy,R,a,b);g.stroke();const x=cx+Math.cos(b)*R,y=cy+Math.sin(b)*R,t=b+Math.PI/2;g.beginPath();for(const [d,q] of [[.05,0],[-.02,.045],[-.02,-.045]])g.lineTo(x+(Math.cos(t)*d-Math.sin(t)*q)*w/1.46*1.1,y+(Math.sin(t)*d+Math.cos(t)*q)*w/1.46*1.1);g.fill()}g.textAlign='center';g.textBaseline='middle';g.font=`bold ${h*.115}px Georgia,serif`;['LOOK','ACT','CHECK'].forEach((s,k)=>g.fillText(s,X(spots[k][0]),Y(spots[k][1]-(k?.21:-.2))))},0,0,.06,{px:340,clear:true})
 const bulbs=['#7fd4ff','#ffd06a','#7fe0a0'].map((c,k)=>{const [x,y]=spots[k];cyl(B,brass,.115,.05,x,y,.07,{rx:Math.PI/2,n:24});ball(B,'~#4a4034',.085,x,y,.09,{s:[1,1,.6],n:16});const m=move(B,x,y,.1);ball(m,'*'+c,.09,0,0,0,{s:[1,1,.6],n:16});halo(m,.8,0,0,.05,c,.7);m.visible=false;return m}),bad=move(B,spots[2][0],spots[2][1],.1);ball(bad,'*#ff5a4a',.09,0,0,0,{s:[1,1,.6],n:16});halo(bad,.8,0,0,.05,'#ff5a4a',.7);bad.visible=false
 const lamp=(n,no)=>{bulbs.forEach((b,k)=>b.visible=k===n&&!no);bad.visible=n===2&&!!no}
 // The harness speaks to the board over this cord.
 tube(K.root,'#3a2419',[[-.45,4.9,-.6],[.4,4.4,-1.6],[1.6,3.8,-2.6],[2.12,3.28,-2.72]],.013)
 const pulley=group(K.root,-.98,4.85,-.55);cyl(pulley,brass,.13,.07,0,0,0,{rx:Math.PI/2,n:20});box(pulley,dark,.1,.35,.14,0,.18,0);const rope=move(K.root,-.98,4.75,-.55);cyl(rope,'#c9a771',.012,1,0,-.5,0,{n:6});rope.visible=false

 // What is left without a harness: a suggestion.
 const thought=move(K.root);sign(thought,1.5,.72,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#efe4cd';g.beginPath();g.roundRect(4,4,w-8,h*.84,h*.34);g.fill();g.fillStyle='#1c100a';g.textAlign='center';g.textBaseline='middle';g.font=`italic bold ${h*.165}px Georgia,serif`;g.fillText('“You could put',w/2,h*.29);g.fillText('the star on the tree.”',w/2,h*.56)},0,0,0,{px:360,clear:true});for(const [x,y,r] of [[-.34,-.33,.07],[-.24,-.47,.04]])ball(thought,'#fff6e4',r,x,y,0,{s:[1,1,.3],n:14});thought.visible=false

 // ---------- the gate that asks first ----------
 const G=group(K.root,-2.72,0,-1.95);G.rotation.y=.32;for(const x of [-.78,.78]){box(G,dark,.15,1.75,.15,x,.87,0);ball(G,brass,.08,x,1.8,0,{n:12})}box(G,dark,1.7,.12,.12,0,1.7,0);box(G,wood,.1,.8,1.3,-.86,.4,-.6)
 const gate=move(G,-.69,0,.04);for(let k=0;k<6;k++)box(gate,k%2?wood:'#8d5c38',.2,1.06+.05*(k%2),.05,.12+k*.225,.62,0);for(const y of [.32,.92])box(gate,dark,1.36,.1,.05,.68,y,.045);box(gate,dark,1.42,.09,.04,.68,.62,.045,{rz:.43});sign(gate,.92,.3,text('ASK FIRST',{bg:'#e6cf9d',fg:'#8c2430',border:'#8c2430',size:.6}),.68,.98,.09,{px:320});ring(gate,brass,.06,.015,1.22,.66,.1)
 for(let k=0;k<4;k++){const g=group(G,-.42+k*.28,0,-.35-.22*(k%2));ball(g,['#c9b083','#b99e70'][k%2],.24,0,.25,0,{s:[.8,1.1,.7],n:14});cyl(g,'#c9b083',.07,.12,0,.52,0,{top:.11,n:12});ring(g,'#a8323c',.075,.015,0,.5,0,{rx:Math.PI/2,n:14})}
 for(const s of [-1,1])ball(G,'~#4a4034',.055,s*.13,1.7,.08,{n:10});const wait=move(G,-.13,1.7,.085);ball(wait,'*#ff6a55',.06,0,0,0,{n:12});halo(wait,.5,0,0,.05,'#ff6a55',.5);const yes=move(G,.13,1.7,.085);ball(yes,'*#7fe0a0',.06,0,0,0,{n:12});halo(yes,.7,0,0,.05,'#7fe0a0',.7);yes.visible=false

 // ---------- everything else a stable collects ----------
 for(const s of [0,1])ring(K.root,steel,.13,.028,-.35+s*.4,2.55+s*.12,-2.72,{a:Math.PI*1.45,rz:-Math.PI*.22,n:22,m:7})
 const T=group(K.root,3.98,0,.6);T.rotation.y=-Math.PI/2;box(T,dark,2.8,.12,.1,0,2.2,.06);for(let k=0;k<5;k++){rod(T,brass,[-1.1+k*.55,2.2,.1],[-1.1+k*.55,2.24,.28],.018);if(k%2)ring(T,k===1?red:'#7a4a2a',.27,.03,-1.1+k*.55,1.93,.2,{n:26});else tube(T,'#5f3824',[[-1.15+k*.55,2.2,.2],[-1.24+k*.55,1.6,.2],[-1.1+k*.55,1.3,.2],[-.96+k*.55,1.6,.2],[-1.05+k*.55,2.2,.2]],.02)}
 const L=group(K.root,-3.98,0,.9);L.rotation.y=Math.PI/2;K.shelf(L,0,1.9,.16,1.8,.32,wood);for(let k=0;k<3;k++)K.jar(L,-.6+k*.42,1.93,.17,.13,.28,['#c8743a','#d9a44e','#b9303c'],{s:.05,n:14});K.books(L,.5,1.93,.16,.3,.3)
 const bucket=group(K.root,1.0,0,.75);cyl(bucket,'%#8d98a5',.2,.34,0,.17,0,{top:.25});for(let k=0;k<9;k++){const a=k*2.4,r=.03+.016*k;cone(bucket,'#e0772e',.045,.3,Math.cos(a)*r,.4,Math.sin(a)*r,{rx:Math.PI+.3*Math.sin(a),rz:.3*Math.cos(a),n:10});ball(bucket,'#3f8f4c',.045,Math.cos(a)*r*1.5,.56,Math.sin(a)*r*1.5,{s:[.8,1.4,.8],n:7})}
 rod(K.root,wood,[2.35,.05,-2.45],[2.5,1.75,-2.75],.025);K.wreath(K.root,.15,3.35,-2.72,.34);K.garland(K.root,[-3.9,3.72,-1.45],[0,3.72,-1.45],.14);K.garland(K.root,[0,3.72,-1.45],[3.9,3.72,-1.45],.14)
 K.stool(K.root,-1.75,1.35,.5,.23,wood,'#a8323c');K.mug(K.root,-1.75,.52,1.35,'#2f6d5e')
 const hang=move(K.root,.35,4.95,.2);rod(hang,'%#5b4630',[0,0,0],[0,-.7,0],.012);K.lantern(hang,0,-1.05,0,1.0)
 K.light({power:66,ambient:.66,ground:'#4a3226',lamps:[['#ffb765',3,-1.9,2.5,1.4],['#ffc98a',2.6,.7,2.8,1.4],['#86a8ff',4,-1.75,2.7,-2.1]]})

 let hold=1,n=0,cheered=false
 const from=vec(),floor=vec(top.x-.42,.16,-.1)
 const rest=()=>{pose(0,0,0,0);hold=1;lamp(-1);H.position.set(0,0,0);H.rotation.z=0;rope.visible=thought.visible=lit.visible=false;off.visible=true;glow.material.opacity=0;neck.rotation.y=0}
 return {
  guide:[1.75,1.75,-.16],snow,hint:'The star belongs on the tree. Tap whatever sparkles, or tap Hal to talk.',
  acts:[
   {id:'loop',at:[[-.85,1.3,-.2,.72],[.35,1.95,-.3,.35]],label:'The reindeer in its harness',sound:'clop',dur:10.6,still:8.4,clash:['harness'],say:['It looks, tries, checks, and tries again. The harness is what lets it act and see what happened.','It checks its own work, but it can still be wrong. Look at the result yourself.'],
    begin(){rest();cheered=false},step(t){
     const go=during(t,1.1,1.7,3.6,4.1)+during(t,5.1,5.7,9.3,10.2),up=during(t,1.7,2.4,2.6,3.1),rear=during(t,5.8,6.8,7.6,8.4),down=during(t,4.05,4.4,4.7,5.0)
     pose(go,rear,-.18*up+.05*rear-1.0*down,.14*during(t,.15,.5,.8,1.1)*Math.sin(t*9)-.12*rear-.25*down+.16*Math.sin(t*10)*during(t,7.9,8.1,8.8,9));neck.rotation.y=.4*Math.sin((t-3.4)*13)*during(t,3.4,3.5,3.95,4.05)
     const m=muzzle()
     if(t<2.5){hold=1;star.position.copy(m)}
     else if(t<4.4){hold=0;const f=part(t,2.5,2.95);if(!from.lengthSq())from.copy(m);star.position.lerpVectors(from,floor,f);star.position.y=lerp(from.y,floor.y,f*f)+.16*arc(part(t,2.95,3.25));star.rotation.z=-2.2*f}
     else if(t<4.75){const f=smooth(part(t,4.4,4.75));star.position.lerpVectors(floor,m,f);star.rotation.z=-2.2*(1-f)}
     else if(t<7.2)star.position.copy(m)
     else if(t<9.6){star.position.set(top.x+.02,top.y+.03,top.z)}
     else{const f=smooth(part(t,9.6,10.5));star.position.lerpVectors(top,m,f);star.position.y+=.25*arc(f)}
     hold=0;const on=t>7.5&&t<9.6;lit.visible=on;off.visible=!on;glow.material.opacity=.42*during(t,7.4,7.8,9.3,9.7)
     if(on&&!cheered){cheered=true;for(let k=0;k<26;k++){const a=rand()*tau;K.spark(top.x,top.y,-.5,[Math.cos(a)*1.3,.4+rand()*1.6,Math.sin(a)*.8],k%3?'#ffd36a':'#fff3c8',1.1,2)}}
     t<1.1?lamp(0):t<2.95?lamp(1):t<4.4?lamp(2,true):t<5.1?lamp(0):t<7.4?lamp(1):t<9.6?lamp(2):lamp(-1)
    },end(){from.set(0,0,0);star.rotation.z=0;rest()}},
   {id:'harness',at:[[-1.0,1.75,-.4,.3]],label:'The harness',sound:'droop',dur:5.6,still:2.6,clash:['loop'],say:['Without the harness it can still suggest what to do. It just cannot do it.','The same reindeer works differently in another harness. That is why one model can behave differently in two apps.'],
    begin(){rest()},step(t){const f=smooth(part(t,.1,.9))*(1-smooth(part(t,4.0,4.8))),limp=during(t,.6,1.3,4.2,4.9);H.position.y=.95*f;H.rotation.z=.05*Math.sin(t*3)*f;rope.visible=t<5;rope.scale.y=Math.max(.1,4.75-(1.05+.78+.95*f));pose(0,0,-.55*limp,-.4*limp);const s=smooth(part(t,1.3,1.7))*(1-smooth(part(t,3.8,4.2)));thought.visible=s>.02;thought.scale.setScalar(Math.max(.02,s));thought.position.set(.42,2.78+.03*Math.sin(t*2),.15);eye.material.opacity=.5-.3*limp},end(){eye.material.opacity=.5;rest()}},
   {id:'gate',at:[[-2.6,1.05,-1.8,.6]],label:'The gate marked Ask first',sound:'latch',dur:4.6,still:2.2,say:['Some steps wait for a person. Nothing leaves through that gate until somebody says yes.','You decide what a harness may do alone. Reading is one thing. Sending, buying or deleting is another.'],
    step(t){const o=during(t,1.35,2.2,3.5,4.3);gate.rotation.y=-1.15*o+.012*Math.sin(t*60)*(t<.75);const y=t>1.25&&t<4.2;yes.visible=y;wait.visible=!y},end(){gate.rotation.y=0;yes.visible=false;wait.visible=true}}
  ],
  tick(t,dt){
   n+=dt*(H.position.y>.3?0:1);cogs.forEach(({g,v})=>g.rotation.z=n*.9*v);key.rotation.y=n*.7;if(hold){neck.rotation.z+=H.position.y>.02?0:.03*Math.sin(t*1.3)-neck.rotation.z;star.position.copy(muzzle())}shine.material.opacity=.45+.1*Math.sin(t*3);hang.rotation.z=.03*Math.sin(t*.95)
  }
 }
}
