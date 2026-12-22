import {vec,part,smooth,arc,during,lerp,tau} from './kit.js'

// Penny's shop sells the same thing in two ways: a ticket for the month, or a meter that counts
// every piece. The prices on the receipt are the example rates from her lesson, not real ones.
export default function(K){
 const {box,ball,cyl,ring,lathe,rod,plate,group,move,sign,text,halo}=K,brass='%#d9a44e',gold='%#f0bd55',wood='#8a5637',oak='#b57d4c',cream='#f6e6c6',plum='#a83a62'
 const win={x:-.75,y:2.75,w:1.8,h:1.35}
 K.shell({kind:'paper',wall:'#7fb0a4',trim:'#cdbd98',panel:'#bda985',paper:(g,w,h)=>{for(let k=0;k<4;k++){g.fillStyle=k%2?'#3f766d':'#4a8378';g.fillRect(k*64,0,64,h)}g.fillStyle='#c9b684';for(let k=0;k<4;k++)g.fillRect(k*64-1.5,0,3,h);for(const [x,y] of [[32,40],[160,168],[96,104],[224,232]]){g.beginPath();for(let k=0;k<12;k++){const a=k*tau/12,r=k%2?4:11;g.lineTo(x+Math.sin(a)*r,y+Math.cos(a)*r)}g.fill()}},
  floor:['#a87a52','#9c6f49','#b3855c','#926642'],roof:['#6a4a38','#5f4130'],beam:'#4b3225',window:win,sash:'#fff3dc',panes:[3,2],curtain:['#a83a62','#b84a72']})
 const snow=K.village(win,5)

 // ---------- the counter ----------
 const C=group(K.root,-.75,0,-.35)
 box(C,plum,3.7,.92,.9,0,.5,0,{r:.04});box(C,oak,3.95,.1,1.14,0,1.0,0);box(C,wood,3.8,.12,1.0,0,.06,0);for(let k=0;k<6;k++){box(C,'#bd5277',.5,.62,.04,-1.52+k*.61,.52,.455,{r:.03});box(C,'%#e2b765',.34,.03,.02,-1.52+k*.61,.76,.482)}for(let k=0;k<13;k++)ball(C,k%2?cream:'#d6557f',.155,-1.86+k*.31,.93,.54,{s:[1,.8,.35],n:12})
 // ---------- the till ----------
 const Q=group(C,-1.2,1.05,-.05)
 box(Q,'~#7d2f45',1.0,.34,.68,0,.17,0,{r:.04});const drawer=move(Q,0,.15,.1);box(drawer,brass,.86,.2,.5,0,0,.0,{r:.02});box(drawer,'#4a2b20',.78,.02,.42,0,.095,0);for(let k=0;k<9;k++)cyl(drawer,gold,.05,.03+.02*(k%3),-.3+(k%3)*.3,.115,-.08+(k/3|0)*.11,{n:14});ball(drawer,'~#fff3dc',.035,0,0,.27,{n:10})
 plate(Q,'~#8f3a52',[[0,0],[.56,0],[.5,.2],[.18,.62],[0,.66]],.94,-.47,.33,.26,{ry:Math.PI/2,bevel:.01});const keys=[];for(let r=0;r<3;r++)for(let k=0;k<5;k++){const m=move(Q,-.3+k*.15,.52+r*.13,.27-r*.115);cyl(m,'~'+['#fff3dc','#ffd98a','#f3c0c8'][r],.05,.05,0,0,0,{rx:.95,n:16});ring(m,brass,.052,.01,0,.015,.02,{rx:-.62,n:18,m:5});keys.push(m)}
 box(Q,brass,.92,.34,.16,0,1.1,-.2,{r:.05});sign(Q,.76,.22,text('$0.028',{bg:'#22292e',fg:'#ffd27a',border:'',size:.8,font:'monospace'}),0,1.1,-.115,{px:300,lit:.5});for(const s of [-1,1])ball(Q,brass,.06,s*.4,1.31,-.2,{n:12});const crank=move(Q,.5,.62,-.05);rod(crank,brass,[0,0,0],[.1,0,0],.025);rod(crank,brass,[.1,0,0],[.1,.24,.08],.02);ball(crank,'~#b9303c',.05,.1,.27,.09,{n:12})
 // The receipt: the sum from her lesson, written out in full.
 const RH=1.45,slip=move(Q,.0,1.02,-.32),receipt=sign(slip,1.12,RH,(g,w,h)=>{g.fillStyle='#e6dcc4';g.beginPath();g.moveTo(0,10);for(let k=0;k<=14;k++)g.lineTo(k*w/14,k%2?0:12);g.lineTo(w,h);g.lineTo(0,h);g.fill();g.fillStyle='#3a2832';g.textAlign='center';g.font='bold 38px Georgia,serif';g.fillText('One request',w/2,60);g.font='italic 27px Georgia,serif';g.fillStyle='#5e2f20';g.fillText('example prices',w/2,94);g.textAlign='left';const row=(y,a,b,c)=>{g.fillStyle='#1d1018';g.font='bold 33px Georgia,serif';g.fillText(a,20,y);g.textAlign='right';g.fillText(c,w-20,y);g.textAlign='left';g.font='26px Georgia,serif';g.fillStyle='#43303a';g.fillText(b,20,y+32)};row(150,'In','10,000 tokens','$0.020');row(232,'Out','1,000 tokens','$0.008');g.fillStyle='#c99b4c';g.fillRect(20,284,w-40,4);g.fillStyle='#860f38';g.font='bold 38px Georgia,serif';g.fillText('Total',20,332);g.textAlign='right';g.fillText('$0.028',w-20,332)},0,RH/2,0,{px:300,both:true,clear:true});slip.visible=false;receipt.material.alphaTest=.5

 // ---------- the jar and the meter ----------
 const J=vec(.02,1.05,.1);{for(let k=0;k<46;k++){const a=K.rand()*tau,q=Math.sqrt(K.rand())*.2;cyl(C,gold,.07,.022,J.x+Math.cos(a)*q,J.y+.05+k*.0085,J.z+Math.sin(a)*q,{n:14,rx:K.rand()*.9-.45,rz:K.rand()*.9-.45})}K.jar(C,J.x,J.y,J.z,.3,.62,'#f0bd55',{n:1,s:.02,lid:false});sign(C,.46,.17,text('TOKENS',{bg:cream,fg:'#8c2f4c',border:'#c99b4c',size:.62}),J.x,J.y+.16,J.z+.31,{px:320})}
 const M=group(C,.88,1.05,-.05)
 box(M,'~#2c6a66',.66,.16,.5,0,.08,0,{r:.04});box(M,'~#2f7a72',.56,.92,.38,0,.6,0,{r:.1});cyl(M,brass,.3,.1,0,.76,.18,{rx:Math.PI/2,n:36});sign(M,.52,.52,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff6e0';g.beginPath();g.arc(w/2,h/2,w*.49,0,7);g.fill();for(let k=0;k<=20;k++){const a=-2.3+k*.23;g.save();g.translate(w/2,h/2);g.rotate(a);g.fillStyle=k>15?'#c5283c':'#3a2832';g.fillRect(-2,-h*.44,k%5?3:5,k%5?h*.06:h*.11);g.restore()}g.fillStyle='#8c5a48';g.font=`bold ${h*.12}px Georgia,serif`;g.textAlign='center';g.fillText('METER',w/2,h*.76)},0,.76,.235,{px:300,clear:true});const needle=move(M,0,.76,.25);box(needle,'#c5283c',.02,.23,.012,0,.09,0);ball(needle,brass,.035,0,0,.005,{n:10})
 let digits;const count=sign(M,.44,.16,g=>{digits=g},0,.32,.196,{px:320,lit:.5});let shown=-1;function meter(n){n=Math.round(n);if(n===shown)return;shown=n;const g=digits;g.fillStyle='#20181d';g.fillRect(0,0,140,51);g.fillStyle='#ffd27a';g.font='bold 44px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(String(n).padStart(4,'0'),70,28);count.material.map.needsUpdate=true}meter(0)
 lathe(M,brass,[[.05,0],[.06,.05],[.18,.17],[.2,.2],[.16,.19],[.04,.07]],0,1.05,0);const glow=halo(M,1.3,0,.75,.4,'#ffcf6a',0)
 const coins=[0,1,2,3,4,5].map(()=>{const g=move(C);cyl(g,gold,.085,.026,0,0,0,{n:20});cyl(g,'%#ffdf8e',.055,.03,0,0,0,{n:16});g.visible=false;return g})

 // ---------- the season ticket ----------
 const S=group(K.root,2.42,.25,-2.2);box(S,wood,1.5,.1,.9,0,1.0,0);for(const x of [-1,1])for(const z of [-1,1])box(S,wood,.1,1.25,.1,x*.62,.375,z*.34);box(S,'#7d3a52',1.4,.5,.05,0,.68,.36,{r:.03})
 for(const s of [-1,1]){cyl(S,brass,.05,1.7,s*.62,1.9,-.2);ball(S,brass,.08,s*.62,2.77,-.2)}box(S,brass,1.38,.12,.16,0,2.68,-.2,{r:.04});const stamp=move(S,0,2.2,-.1);cyl(stamp,brass,.045,.62,0,.36,-.1);box(stamp,'~#b9303c',.62,.14,.36,0,.0,0,{r:.04});box(stamp,'#3a2832',.56,.05,.3,0,-.09,0);ball(stamp,'~#b9303c',.11,0,.74,-.1)
 const ticket=move(S,0,1.36,.12);ticket.rotation.x=-.4;sign(ticket,1.2,.66,(g,w,h)=>{g.fillStyle='#ecd299';g.beginPath();g.roundRect(4,4,w-8,h-8,18);g.fill();g.globalCompositeOperation='destination-out';for(const x of [0,w]){g.beginPath();g.arc(x,h/2,h*.12,0,7);g.fill()}g.globalCompositeOperation='source-over';g.strokeStyle='#b9303c';g.lineWidth=5;g.setLineDash([10,8]);g.strokeRect(26,20,w-52,h-40);g.setLineDash([]);g.fillStyle='#6d1433';g.textAlign='center';g.font=`bold ${h*.24}px Georgia,serif`;g.fillText('ONE MONTH',w/2,h*.45,w*.78);g.font=`italic ${h*.15}px Georgia,serif`;g.fillStyle='#43261a';g.fillText('one app, with limits',w/2,h*.68)},0,0,0,{px:320,clear:true,both:true});box(S,'%#c99b4c',1.25,.05,.3,0,1.07,.18);const valid=move(ticket,.4,.17,.03);const paid=sign(valid,.42,.42,(g,w,h)=>{g.clearRect(0,0,w,h);g.translate(w/2,h/2);g.rotate(-.25);g.strokeStyle=g.fillStyle='#2f7a4c';g.lineWidth=7;g.beginPath();g.arc(0,0,w*.42,0,7);g.stroke();g.textAlign='center';g.textBaseline='middle';g.font=`bold ${h*.25}px Georgia,serif`;g.fillText('PAID',0,2)},0,0,0,{px:300,clear:true});paid.renderOrder=2;valid.visible=false
 let page;const calendar=K.picture(K.root,1.2,2.72,-2.92,.72,.86,g=>{page=g},wood,{px:300});let day=0;function date(n){if(n===day)return;day=n;const g=page,w=216,h=258;g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.fillStyle='#b9303c';g.fillRect(0,0,w,66);g.fillStyle='#fff3dc';g.textAlign='center';g.font='bold 36px Georgia,serif';g.fillText('Day',w/2,46);g.fillStyle='#3a2832';g.font='bold 118px Georgia,serif';g.fillText(n,w/2,192);g.fillStyle='#d8c39a';g.fillRect(0,h-14,w,4);g.fillRect(0,h-7,w,3);calendar.material.map.needsUpdate=true}date(24)

 // ---------- a shop needs sweets ----------
 const sweets=[['#c8434a','#fff1dc'],['#3f8f74','#cfe9cf'],['#d98f2b','#ffd98a'],['#7657c4','#d6c6f5'],['#e07a9a','#ffe1ea'],['#5b8fc4','#e4f1ff']]
 function wall(x,z,ry,w,n){const g=group(K.root,x,0,z);g.rotation.y=ry;for(const [r,y] of [1.62,2.32,3.0].entries()){K.shelf(g,0,y,.16,w,.32,wood);for(let k=0;k<n;k++){const u=-w/2+(k+.5)*w/n;(k+r)%4===3?K.gift(g,u,y+.03,.15,.27,['#b9303c','#2f6d5e','#7657c4'][k%3],'#f3dfb4',{ry:.2}):K.jar(g,u,y+.03,.15,.15,.34,sweets[(k+r*2)%6],{n:18,s:.05,lid:k%2?'~#b9303c':'%#c99b4c'})}}}
 wall(-3.05,-2.98,0,1.7,4);wall(-4.05,.6,Math.PI/2,2.8,6);wall(4.05,.8,-Math.PI/2,2.6,6)
 // Candy canes in a churn, a pair of scales, and a bell above it all.
 const U=group(K.root,-2.6,0,1.0);cyl(U,'~#d8c9a4',.27,.62,0,.31,0,{top:.23});ring(U,'~#b9303c',.262,.02,0,.45,0,{rx:Math.PI/2});for(let k=0;k<7;k++){const a=k*tau/7,g=group(U,Math.cos(a)*.12,.45,Math.sin(a)*.12);g.rotation.set(Math.sin(a)*.22,a,-Math.cos(a)*.22);for(let j=0;j<7;j++)cyl(g,j%2?'~#fff6ea':'~#cf3040',.032,.09,0,.1+j*.088,0,{n:10});for(let j=0;j<6;j++){const b=j/5*Math.PI;ball(g,j%2?'~#cf3040':'~#fff6ea',.036,.09-.09*Math.cos(b),.7+.09*Math.sin(b),0,{n:8})}}
 const V=group(C,-.42,1.05,-.28);cyl(V,brass,.15,.05,0,.025,0);cyl(V,brass,.025,.7,0,.37,0);const beam=move(V,0,.72,0);rod(beam,brass,[-.3,0,0],[.3,0,0],.018);ball(beam,brass,.04,0,.02,0,{n:10});const pans=[-1,1].map(s=>{const g=move(beam,s*.3,0,0);for(const d of [-1,1])rod(g,brass,[0,0,0],[d*.1,-.28,0],.006);lathe(g,brass,[[0,-.33],[.08,-.31],[.13,-.27]],0,0,0);if(s<0)ball(g,'~#c8434a',.05,0,-.26,0,{n:10});else for(let k=0;k<3;k++)cyl(g,gold,.04,.012,0,-.29+k*.014,0,{n:12});return g})
 K.rug(K.root,.0,2.25,4.0,1.8,'#8c2f4c','#e2cfa0','#3f8f80',{round:true})
 K.garland(K.root,[-3.9,3.75,-2.7],[0,5.05,-2.7],.26);K.garland(K.root,[0,5.05,-2.7],[3.9,3.75,-2.7],.26)
 const hang=move(K.root,1.0,4.6,-.2);rod(hang,'%#5b4630',[0,0,0],[0,-.75,0],.012);K.lantern(hang,0,-1.1,0,1.0)
 const board=group(K.root,-.75,3.98,-2.85);plate(board,wood,[[-1.1,-.2],[1.1,-.2],[1.18,0],[1.1,.2],[-1.1,.2],[-1.18,0]],.07,0,0,0,{bevel:.015});sign(board,2.0,.32,text('BY THE MONTH OR BY THE PIECE',{bg:'#c9b283',fg:'#6d1f38',border:'',size:.5}),0,0,.09,{px:320})
 K.light({power:58,ambient:.6,ground:'#4a3040',lamps:[['#ffbe7a',2.4,-2.0,2.6,1.6],['#ffc992',2.2,.6,2.8,1.6],['#86a8ff',4,-.75,2.7,-2.1]]})

 let total=0,from=0,target=0,swing=0,pressed=false
 return {
  guide:[1.68,1.75,-.16],snow,hint:'Two ways to pay in this shop. Tap whatever sparkles, or tap Penny to talk.',
  acts:[
   {id:'meter',at:[[.13,1.8,-.3,.45],[-.73,1.45,-.2,.35]],label:'The token meter',sound:'coins',dur:4.6,still:2,say:['This is the meter. Every piece you send in and every piece that comes back moves it. An API usually charges like that.','An agent can visit the meter many times for one job. A spending limit is a good idea.'],
    begin(){from=total%9000},step(t){coins.forEach((g,k)=>{const f=part(t,.15+k*.42,.7+k*.42);g.visible=f>0&&f<1;g.position.lerpVectors(vec(J.x,J.y+.5,J.z),vec(.88,2.18,-.05),f);g.position.y+=.55*arc(f)-.15*f;g.rotation.set(f*9,0,f*5)});const n=coins.filter((_,k)=>t>.7+k*.42).length;total=from+n*250;target=n?Math.min(1,.25+.13*n)*(1-part(t,3.9,4.6)):0;glow.material.opacity=.4*during(t,.7,1,3.4,4.2)},end(){coins.forEach(g=>g.visible=false);target=0;glow.material.opacity=0}},
   {id:'till',at:[[-1.95,1.7,-.1,.6]],label:'The till',sound:'till',dur:9.4,still:4,say:['A long question and a short answer. Both are counted. These are example prices, not today’s.','A hundred requests like this one would come to $2.80. Small sums add up when a program does the asking.'],
    step(t){const o=during(t,.05,.3,8.2,8.8);drawer.position.z=.1+.34*o*(1+.1*Math.sin(t*20)*Math.exp(-t*4));const up=smooth(part(t,.7,2.2))*(1-smooth(part(t,8.0,8.8)));slip.visible=up>.01;slip.scale.y=Math.max(.01,up);slip.rotation.x=-.06*up;keys.forEach((m,k)=>m.scale.setScalar(t<.6&&Math.floor(t*22)%15===k?.8:1));crank.rotation.x=t<.7?t*9:0},end(){drawer.position.z=.1;slip.visible=false;keys.forEach(m=>m.scale.setScalar(1));crank.rotation.x=0}},
   {id:'ticket',at:[[2.42,2.0,-1.95,.62],[1.2,2.72,-2.9,.42]],label:'The ticket for the month',sound:'stamp',dur:6,still:3,say:['One price for the whole month, for one app. Handy if you use it every day. It still has limits.','The ticket does not feed the meter. An app subscription and an API are usually paid for separately.'],
    begin(){date(1)},step(t){const d=t<.75?part(t,.45,.75)**2:1-smooth(part(t,.9,1.5));stamp.position.y=2.2-.62*d+.1*arc(part(t,0,.45));stamp.position.z=-.1+.22*d;valid.visible=t>.76;ticket.position.y=1.36+.03*Math.sin(t*18)*Math.exp(-Math.max(0,t-.75)*5)*(t>.75);date(Math.round(lerp(1,30,smooth(part(t,1.4,3.1)))));if(!pressed&&t>.75){pressed=true;K.puff(2.42,1.7,-1.9,{n:14,color:'#ffe9c0',speed:.8})}},end(){pressed=false;stamp.position.set(0,2.2,-.1);ticket.position.set(0,1.36,.12);valid.visible=false;date(24)}}
  ],
  tick(t,dt){
   meter(total);swing+=((target?-2.3+target*4.4+.12*Math.sin(t*17):-2.2)-swing)*Math.min(1,dt*7||1);needle.rotation.z=-swing
   const b=.13*Math.sin(t*.9)+.05*Math.sin(t*1.7);beam.rotation.z=b;pans.forEach(p=>p.rotation.z=-b);hang.rotation.z=.03*Math.sin(t*1.05)
  }
 }
}
