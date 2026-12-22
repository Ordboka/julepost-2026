import {vec,part,smooth,arc,during,lerp,tau,canvas} from './kit.js'

// Cora's study. The desk is the context window: it holds six pages and not one more.
// Whatever stays on the shelves might as well not exist until it reaches the desk.
export default function(K){
 const {T,box,ball,cyl,cone,ring,lathe,tube,rod,plate,group,move,sign,text,halo}=K,brass='%#d9a44e',wood='#6e4229',dark='#4f2e1f',oak='#8c5835'
 const win={x:-.55,y:2.65,w:1.6,h:1.5}
 K.shell({kind:'paper',wall:'#2f5346',trim:'#5a3524',panel:'#6b4230',paper:(g,w,h)=>{g.fillStyle='#2c5548';g.fillRect(0,0,w,h);g.strokeStyle='#4b7a66';g.fillStyle='#4b7a66';g.lineWidth=5;for(const [x,y] of [[64,64],[192,192]]){g.save();g.translate(x,y);for(let k=0;k<3;k++){g.save();g.rotate((k-1)*.6);g.beginPath();g.moveTo(0,46);g.quadraticCurveTo(-4,0,0,-44);g.stroke();for(let j=0;j<4;j++)for(const s of [-1,1]){g.beginPath();g.ellipse(s*9,28-j*18,11,4.5,s*-.6,0,7);g.fill()}g.restore()}g.fillStyle='#c9a15a';g.beginPath();g.arc(0,48,7,0,7);g.fill();g.fillStyle='#4b7a66';g.restore()}},
  floor:['#7d5136','#74492f','#87593c','#6b432b'],roof:['#54392b','#4a3226'],beam:'#38241a',window:win,sash:'#ead9b8',curtain:['#8c2f3a','#7a2632']})
 const snow=K.village(win,2)

 // ---------- the desk ----------
 const D=group(K.root,-.65,0,-.1),W=2.9,slope=.82
 for(const x of [-1,1]){box(D,wood,.72,.92,1.15,x*1.05,.5,0);for(let k=0;k<3;k++){box(D,oak,.6,.24,.05,x*1.05,.22+k*.28,.58,{r:.03});ball(D,brass,.035,x*1.05,.22+k*.28,.63,{n:10})}box(D,dark,.78,.08,1.2,x*1.05,.05,0)}
 box(D,dark,W+.2,.1,1.36,0,.98,0);box(D,wood,1.4,.2,.06,0,.86,.5)
 // A sloping top, like the desks where scribes copied books, so that every page can be seen.
 const S=group(D,0,1.42,-.02);S.rotation.x=slope-Math.PI/2+.0
 const top=group(S);box(top,wood,W,1.36,.08,0,0,-.05);box(top,'#2d5b50',W-.16,1.22,.03,0,0,-.005,{r:.01})
 for(const s of [-1,1]){box(top,brass,.045,1.34,.1,s*(W/2-.03),0,.02,{r:.015});box(top,brass,W,.045,.1,0,s*.66,.02,{r:.015});for(const y of [-1,1])ball(top,brass,.055,s*(W/2-.03),y*.66,.06,{n:12})}
 for(const s of [-1,1])plate(D,wood,[[-.62,0],[.55,0],[.47,.12],[-.5,1.0]].map(([a,b])=>[a,b*.84]),.06,s*(W/2-.1)-.03,1.0,-.02,{ry:Math.PI/2})
 sign(D,1.5,.2,text('THIS DESK HOLDS SIX PAGES',{bg:'#3b2418',fg:'#ffd98a',border:'#d9a44e',size:.58}),0,.93,.7,{px:300})

 // Pages: a letter, a recipe, a map, a list, a photo, a contract. The seventh waits its turn.
 const ink='#4a3b48',line=(g,x,y,w,c='#9a8a90')=>{g.fillStyle=c;g.fillRect(x,y,w,5)}
 const faces=[
  ['Letter',(g,w)=>{for(let k=0;k<5;k++)line(g,18,54+k*15,w-36-(k===4?50:0));g.fillStyle='#b9303c';g.beginPath();g.arc(w-32,134,9,0,7);g.fill()}],
  ['Recipe',(g,w)=>{g.fillStyle='#c8743a';g.beginPath();g.arc(w-40,64,15,0,7);g.fill();for(let k=0;k<4;k++){g.fillStyle='#3f8f74';g.fillRect(18,52+k*19,7,7);line(g,32,53+k*19,k<2?56:98)}}],
  ['Map',(g,w)=>{g.strokeStyle='#5b8fb8';g.lineWidth=7;g.beginPath();g.moveTo(10,120);g.bezierCurveTo(60,60,90,150,w-10,70);g.stroke();g.strokeStyle='#b9303c';g.lineWidth=4;g.setLineDash([7,6]);g.beginPath();g.moveTo(28,60);g.lineTo(80,84);g.lineTo(120,120);g.stroke();g.setLineDash([]);g.font='bold 24px Georgia';g.fillStyle='#b9303c';g.fillText('×',120,132)}],
  ['List',(g,w)=>{for(let k=0;k<5;k++){g.strokeStyle=ink;g.lineWidth=3;g.strokeRect(18,48+k*18,10,10);if(k<3){g.strokeStyle='#3f8f74';g.beginPath();g.moveTo(19,53+k*18);g.lineTo(23,58+k*18);g.lineTo(31,45+k*18);g.stroke()}line(g,38,50+k*18,50+(k*37%50))}}],
  ['Photo',(g,w)=>{g.fillStyle='#2c4f7d';g.fillRect(16,46,w-32,92);g.fillStyle='#eaf2ff';g.beginPath();g.ellipse(w/2,146,84,34,0,Math.PI,0);g.fill();g.fillRect(16,130,w-32,8);g.fillStyle='#1f6b4f';g.beginPath();g.moveTo(w/2,58);g.lineTo(w/2+25,120);g.lineTo(w/2-25,120);g.fill();g.fillStyle='#ffd36a';g.beginPath();g.arc(w/2,57,5,0,7);g.fill()}],
  ['Contract',(g,w)=>{for(let k=0;k<4;k++)line(g,18,52+k*13,w-36);g.strokeStyle='#2b4c8f';g.lineWidth=3;g.beginPath();g.moveTo(22,130);g.bezierCurveTo(38,104,40,146,56,122);g.bezierCurveTo(66,110,70,140,88,124);g.stroke();line(g,18,138,80,ink)}],
  ['New page',(g,w)=>{for(let k=0;k<4;k++)line(g,18,56+k*17,w-36-k*14,'#c98a3a')}]
 ]
 const PW=.84,PH=.55,slot=k=>[-.9+(k%3)*.9,.31-(k/3|0)*.6,.03],pages=faces.map(([name,draw],k)=>{
  const g=move(S),m=sign(g,PW,PH,(c,w,h)=>{c.scale(h/160,h/160);w=w/(h/160);c.fillStyle=k===6?'#ffefc0':'#fbf3e0';c.fillRect(0,0,w,160);c.strokeStyle='#d8c39a';c.lineWidth=3;c.strokeRect(2,2,w-4,156);c.fillStyle=ink;c.font='bold 25px Georgia,serif';c.fillText(name,17,34);c.save();c.beginPath();c.rect(0,0,w,160);c.clip();draw(c,w);c.restore()},0,0,.012,{px:330,both:true})
  m.castShadow=true;g.rotation.z=(K.rand()-.5)*.07;return {g,tilt:g.rotation.z}
 })
 let order=[0,1,2,3,4,5],spare=6
 const rest=()=>{order.forEach((n,k)=>{const {g,tilt}=pages[n];g.position.set(...slot(k));g.rotation.set(0,0,tilt);g.visible=true;g.scale.setScalar(1)});const {g}=pages[spare];g.position.copy(basket);g.rotation.set(1.2,.2,.3);g.visible=false}
 const basketAt=vec(-2.55,.35,.95),basket=S.worldToLocal(basketAt.clone());S.updateWorldMatrix(true,false);basket.copy(S.worldToLocal(basketAt.clone()));rest()
 // The basket for pages that slid off, and the letter tray for new ones.
 {const b=group(K.root,-2.55,0,.95);cyl(b,'#a87a48',.26,.5,0,.25,0,{top:.34,open:true,n:20});cyl(b,'#7a5630',.25,.03,0,.02,0);for(const y of [.1,.26,.42])ring(b,'#c0935a',.27+y*.16,.022,0,y,0,{rx:Math.PI/2,n:24});for(let k=0;k<4;k++)box(b,'#f3e6c8',.3,.008,.36,(k-1.5)*.07,.36+k*.03,0,{rx:.5-k*.3,rz:k*.5-.6,r:.003})}
 const tray=vec(1.12,1.42,-.62)

 // Desk lamp, ink and spectacles.
 cyl(D,brass,.14,.04,1.3,1.05,-.45);tube(D,brass,[[1.3,1.05,-.45],[1.34,1.6,-.55],[1.2,2.12,-.5],[.95,2.2,-.3]],.022);const shade=move(D,.86,2.13,-.22);cone(shade,'~#2f7a5c',.3,.24,0,.04,0,{open:true,rx:.35,rz:.3});ball(shade,'*#ffe6a6',.08,-.01,-.03,.03,{n:12});halo(shade,1.6,0,-.08,.1,'#ffc46b',.3)
 const F=group(K.root,2.0,0,-2.55)

 // ---------- the fireplace ----------
 box(F,'#c9bba4',2.1,.12,1.1,0,.06,.25);for(const s of [-1,1]){box(F,'#b8a68c',.36,1.5,.5,s*.78,.8,.05);box(F,'#d2c3aa',.44,.14,.56,s*.78,.2,.06);box(F,'#d2c3aa',.44,.12,.56,s*.78,1.48,.06)}box(F,'#b8a68c',1.9,.34,.5,0,1.58,.05);box(F,dark,2.3,.1,.72,0,1.8,.1);box(F,'#1a100e',1.25,1.35,.05,0,.75,-.12)
 for(let k=0;k<4;k++)cyl(F,['#5a3524','#6b4230'][k%2],.075,.85,(k%2)*.05-.02,.2+(k>>1)*.13,.12+(k%2)*.15,{rz:Math.PI/2+.1*(k-1.5),n:10});const flames=[];for(let k=0;k<6;k++){const m=move(F,-.32+k*.13,.3,.16+.05*(k%2));cone(m,['*#ff8a2e','*#ffc24d','*#fff0a8'][k%3],.1-.012*(k%3),.42-.06*(k%3)+(k===2?.12:0),0,.2,0,{n:8});flames.push(m)}
 const fire=halo(F,2.5,0,.55,.5,'#ff8a3a',.5);for(const s of [-1,1])rod(F,brass,[s*.5,.12,.35],[s*.5,.5,.35],.022);rod(F,brass,[-.5,.22,.36],[.5,.22,.36],.018)
 K.stocking(F,-.7,1.76,.5,'#b9303c');K.stocking(F,-.25,1.76,.5,'#2f6d5e');K.stocking(F,.2,1.76,.5,'#d9a44e');K.stocking(F,.65,1.76,.5,'#b9303c')
 K.candle(F,-.92,1.85,.15,.3);K.candle(F,.95,1.85,.15,.24);K.plant(F,.62,1.85,.12,.75)
 // The mantel clock keeps the room company.
 const C=group(F,-.12,1.85,.12);plate(C,wood,[[-.3,0],[.3,0],[.26,.36],[.16,.5],[0,.55],[-.16,.5],[-.26,.36]],.2,0,0,-.1,{bevel:.02});cyl(C,'#fff4dc',.15,.03,0,.32,.13,{rx:Math.PI/2});ring(C,brass,.155,.02,0,.32,.14);const hand=move(C,0,.32,.155);box(hand,'#2b1a14',.014,.12,.008,0,.05,0);const pend=move(C,0,.14,.14);rod(pend,brass,[0,.03,0],[0,-.06,0],.007);ball(pend,brass,.03,0,-.07,0,{n:10})
 K.wreath(F,0,2.95,-.3,.34);K.garland(F,[-1.1,1.85,.42],[1.1,1.85,.42],.1,14)

 // ---------- the shelves: everything that did not fit ----------
 const B=group(K.root,-2.95,0,-2.72),papers=['#efe0bd','#e4d2a8','#f6ecd2']
 box(B,dark,2.0,3.3,.06,0,1.65,-.2);for(const x of [-.98,0,.98])box(B,wood,.08,3.3,.5,x,1.65,0);for(let y=0;y<6;y++)box(B,wood,2.0,.06,.5,0,.1+y*.64,0);box(B,wood,2.16,.14,.6,0,3.33,.02)
 for(let y=0;y<5;y++)for(const x of [-1,1]){
  const u=x<0?-.92:.05,f=.13+y*.64;if((y+(x>0))%3===0)for(let k=0;k<5;k++)for(let j=0;j<3-(k%2);j++){cyl(B,K.pick(papers),.07,.42,u+.11+k*.165,f+.07+j*.13,.02,{rx:Math.PI/2,n:10});ring(B,'#b9303c',.072,.008,u+.11+k*.165,f+.07+j*.13,.18,{n:12,m:4})}
  else if((y+(x>0))%3===1)K.books(B,u,f,.02,.84,.48,.34);else for(let k=0;k<11;k++)box(B,K.pick(papers),.76,.03,.38,u+.42+(K.rand()-.5)*.05,f+.02+k*.036,.02,{r:.006,ry:(K.rand()-.5)*.1})
 }
 K.pile(B,-.6,3.4,.05,4,1.1);for(let k=0;k<6;k++)box(B,K.pick(papers),.36,.02,.3,.5,3.41+k*.024,.05,{ry:k*.2,r:.005});ball(B,'~#3c6d9c',.2,.1,3.68,.05);ring(B,brass,.23,.012,.1,3.68,.05,{ry:.7});cyl(B,brass,.1,.05,.1,3.43,.05)
 const file=move(K.root,-2.42,2.33,-2.42);box(file,'#c8434a',.1,.46,.36,0,0,0,{r:.015});box(file,'#f6ecd2',.07,.42,.33,.004,.015,.012,{r:.01});box(file,'#ffd98a',.102,.12,.2,0,.05,.09,{r:.01});const fileGlow=halo(file,1.3,0,0,.2,'#ffcf6a',0)
 const open=move(S,0,0,.2);for(const s of [-1,1])box(open,'#c8434a',.66,.86,.02,s*.34,0,0,{r:.01,ry:-s*.12});sign(open,.6,.78,(g,w,h)=>{g.fillStyle='#fbf3e0';g.fillRect(0,0,w,h);g.fillStyle=ink;g.font=`bold ${h*.115}px Georgia,serif`;g.fillText('Saved file',w*.1,h*.17);for(let k=0;k<7;k++)line(g,w*.1,h*(.28+k*.09),w*(k===6?.4:.78))},-.33,0,.03,{ry:.12});sign(open,.6,.78,(g,w,h)=>{g.fillStyle='#fbf3e0';g.fillRect(0,0,w,h);for(let k=0;k<8;k++)line(g,w*.1,h*(.12+k*.09),w*(k===7?.5:.78))},.33,0,.03,{ry:-.12});open.visible=false
 // A ladder, for the pages nobody has read in years.
 for(const s of [-1,1])rod(K.root,oak,[-3.35+s*.2,0,-1.75],[-3.35+s*.17,3.3,-2.4],.035);for(let k=0;k<8;k++)rod(K.root,oak,[-3.53,.35+k*.4,-1.82-k*.079],[-3.17,.35+k*.4,-1.82-k*.079],.026)
 for(const [x,z,n] of [[-1.95,-2.45,7],[.62,-2.5,5],[-3.6,.2,6]])K.pile(K.root,x,0,z,n,1.2);for(let k=0;k<14;k++)box(K.root,K.pick(papers),.36,.03,.28,-3.5+(K.rand()-.5)*.1,.02+k*.031,1.0,{ry:K.rand()*.5,r:.005})

 // ---------- the cat ----------
 const cushion=group(K.root,.62,0,1.0);ball(cushion,'#b9303c',.42,0,.1,0,{s:[1,.28,.8]});for(let k=0;k<4;k++){const a=k*tau/4+.8;ball(cushion,brass,.03,Math.cos(a)*.4,.1,Math.sin(a)*.32,{n:8})}
 const cat=move(K.root,.62,.2,1.0),fur='#d98a4a',stripe='#b3672f',cream='#fbe6c8';ball(cat,fur,.24,0,.14,0,{s:[1.35,.75,.9]});for(let k=0;k<4;k++)ring(cat,stripe,.165-.012*Math.abs(k-1.5),.02,-.16+k*.1,.15,0,{ry:Math.PI/2,n:18,m:5});for(const s of [-1,1])ball(cat,cream,.055,.24,.05,s*.09,{n:10,s:[1.5,.7,.9]})
 const head=move(cat,.29,.24,.04);ball(head,fur,.145,0,0,0,{s:[.95,.9,1.05]});for(const s of [-1,1]){cone(head,fur,.055,.12,-.01,.14,s*.08,{n:6,rx:s*.2});cone(head,'#f2a9a0',.03,.07,.012,.135,s*.08,{n:6,rx:s*.2})}ball(head,cream,.07,.1,-.04,0,{s:[.7,.7,1]});ball(head,'#e07a80',.016,.15,-.02,0,{n:8})
 const shut=move(head),wide=move(head);for(const s of [-1,1]){ring(shut,'#3a2420',.026,.007,.125,.025,s*.06,{a:Math.PI,rz:Math.PI,ry:Math.PI/2,n:10,m:4});ball(wide,'#2b1a14',.024,.12,.03,s*.06,{n:8});ball(wide,'#ffffff',.008,.14,.04,s*.055,{n:6})}wide.visible=false
 const tail=move(cat,-.29,.12,0);tube(tail,fur,[[0,0,0],[-.14,.02,.07],[-.16,.05,.22],[-.05,.07,.32]],.038);ball(tail,cream,.042,-.04,.07,.33,{n:8})
 cat.rotation.y=-.5;cat.scale.setScalar(1.12)

 // The rest of the room.
 K.rug(K.root,.05,2.2,4.4,1.95,'#7a2f3a','#e9cf9a','#2f6d5e')
 for(const s of [1]){const w=group(K.root,4.0,0,.2);w.rotation.y=-Math.PI/2;K.shelf(w,0,2.0,.15,2.4);K.books(w,-1.1,2.03,.15,1.2,.42);K.lantern(w,.4,2.27,.16,.8);K.books(w,.65,2.03,.15,.5,.36);K.picture(w,0,2.85,.04,1.1,.7,(g,W,H)=>{const f=g.createLinearGradient(0,0,0,H);f.addColorStop(0,'#6d9acb');f.addColorStop(1,'#f7d9b4');g.fillStyle=f;g.fillRect(0,0,W,H);g.fillStyle='#f4f7ff';g.beginPath();g.moveTo(0,H);g.lineTo(W*.3,H*.3);g.lineTo(W*.5,H*.62);g.lineTo(W*.72,H*.22);g.lineTo(W,H);g.fill();g.fillStyle='#2f5b4a';for(let k=0;k<14;k++){g.beginPath();g.moveTo(k*W/13,H*.7);g.lineTo(k*W/13+12,H);g.lineTo(k*W/13-12,H);g.fill()}})}
 K.stool(K.root,-1.5,1.05,.6,.26,wood,'#2f6d5e');K.mug(K.root,1.62,1.85,-2.35,'#f0e2c4')
 K.garland(K.root,[-3.9,3.6,-2.75],[0,5.0,-2.75],.3);K.garland(K.root,[0,5.0,-2.75],[3.9,3.6,-2.75],.3)
 K.light({power:64,ambient:.68,ground:'#3a3038',lamps:[['#ff9a5a',4.5,1.9,.8,-1.2],['#ffd08c',2.6,-.5,2.7,1.0],['#86a8ff',3.5,-.5,2.6,-2.2]]})

 const across=(g,a,b,k,h)=>{g.position.lerpVectors(a,b,k);g.position.z+=h*arc(k)},q=vec()
 const trayLocal=S.worldToLocal(vec(.95,2.6,.6))
 return {
  guide:[1.62,1.7,-.14],snow,hint:'Cora keeps her desk full. Tap whatever sparkles, or tap Cora to talk.',
  acts:[
   {id:'page',at:[[-.65,1.55,.1,.75],[-1.5,1.55,.1,.6],[.25,1.55,.1,.6]],label:'The desk with six pages',sound:'paper',dur:3.4,still:3.39,clash:['cat','file'],
    say:['The desk is full. One page in, one page off the edge. In a long chat, the oldest part can drop out like that.','This desk is the context: everything the model can see for one answer.','A page that fell off is not remembered. If it matters, put it back on the desk.','A bigger desk holds more. It also holds more clutter.'],
    begin(){this.out=order[0];this.come=spare},
    step(t){
     const out=pages[this.out],come=pages[this.come],o=part(t,1.1,2.9),i=smooth(part(t,0,.75))
     // The rest move up one place, like people on a bench.
     order.slice(1).forEach((n,k)=>{const f=smooth(part(t,.75+(k*.06),1.25+k*.06)),a=vec(...slot(k+1)),b=vec(...slot(k));pages[n].g.position.lerpVectors(a,b,f);pages[n].g.position.z+=.1*arc(f);pages[n].g.rotation.z=pages[n].tilt+.1*arc(f)})
     come.g.visible=true;const wait=vec(.95,.1,.55);if(t<.9){across(come.g,trayLocal,wait,i,.1);come.g.rotation.set(.4*(1-i),.2*(1-i),-.6*(1-i))}else{const f=smooth(part(t,1.2,1.7));come.g.position.lerpVectors(wait,vec(...slot(5)),f);come.g.rotation.set(0,0,come.tilt*f)}
     const e=part(t,.7,1.1),edge=vec(-1.75,.31,.2);if(o<=0){out.g.position.lerpVectors(vec(...slot(0)),edge,smooth(e));out.g.rotation.set(0,-.3*e,out.tilt+.25*e)}
     else{out.g.position.lerpVectors(edge,basket,o*o*.4+o*.6);out.g.position.x+=.22*Math.sin(o*9)*(1-o);out.g.rotation.set(1.0*Math.sin(o*7)*(1-o)+1.2*o,.5*Math.sin(o*6),.25+o);out.g.scale.setScalar(1-.3*o)}
    },end(){order=[...order.slice(1),this.come];spare=this.out;rest()}},
   {id:'file',at:[[-2.42,2.33,-2.3,.5]],label:'A red file on the shelf',sound:'folder',dur:6,still:3,clash:['page','cat'],say:['A saved file is no help from up there. Its pages have to reach the desk first.','When you attach a document, this is what happens. It is carried to the desk.'],
    begin(){this.a=vec(-2.42,2.33,-2.42);this.b=vec(-.65,2.0,.55)},step(t){const f=t<3?smooth(part(t,.1,1.3)):1-smooth(part(t,4.6,5.8)),on=t>1.3&&t<4.6;file.visible=!on;file.position.lerpVectors(this.a,this.b,f);file.position.y+=.7*arc(f);file.position.z+=.5*arc(f);file.rotation.y=f*1.4;file.rotation.z=f*.5;fileGlow.material.opacity=.5*during(t,0,.3,5.2,5.9);open.visible=on;const k=during(t,1.3,1.6,4.3,4.6);open.scale.set(Math.max(.05,k),1,1);open.position.z=.14+.05*k},end(){file.visible=true;file.position.set(-2.42,2.33,-2.42);file.rotation.set(0,0,0);fileGlow.material.opacity=0;open.visible=false}},
   {id:'cat',at:[[.62,.4,1.0,.42]],label:'The cat on the cushion',sound:'meow',dur:7.2,still:3.4,clash:['page','file'],say:['He takes up room too. So do old drafts and anything else you leave on the desk.','More on the desk is not always better. Two good pages beat a warm cat.'],
    begin(){this.a=vec(.62,.2,1.0);this.b=vec(-.62,1.62,.28)},step(t){
     const go=part(t,.6,1.35),back=part(t,5.9,6.6),f=t<3?smooth(go):1-smooth(back),up=t<3?arc(go):arc(back)
     cat.position.lerpVectors(this.a,this.b,f);cat.position.y+=.75*up;cat.rotation.y=lerp(-.5,t<3?-2.7:-.3,f);cat.rotation.x=0;const lie=smooth(part(t,1.35,2))*(1-smooth(part(t,5.4,5.9)));if(f>.98)cat.rotation.y=-2.7+2.4*lie
     cat.scale.set(1.12*(1+.12*up),1.12*(1-.14*arc(part(t,.25,.6))-.06*lie),1.12);wide.visible=t>.15&&t<2.1||t>5.3&&t<6.8;shut.visible=!wide.visible;tail.rotation.y=.5*Math.sin(t*4)
     pages.forEach(({g,tilt},n)=>{const k=order.indexOf(n);if(k>=0)g.rotation.z=tilt+.12*lie*Math.sin(n*2.1)})
    },end(){cat.position.set(.62,.2,1.0);cat.rotation.set(0,-.5,0);cat.scale.setScalar(1.12);wide.visible=false;shut.visible=true;rest()}}
  ],
  tick(t,dt,r){
   flames.forEach((m,k)=>m.scale.set(1,1+.22*Math.sin(t*9+k*2)+.1*Math.sin(t*21+k),1));fire.material.opacity=.42+.08*Math.sin(t*7)+.05*Math.sin(t*15)
   pend.rotation.z=.4*Math.sin(t*3.1);hand.rotation.z=-t*.1;shade.rotation.z=.02*Math.sin(t*.9)
   if(!r.acts[2].on){cat.scale.y=1.12*(1+.03*Math.sin(t*1.6));tail.rotation.y=.25*Math.sin(t*.8)*Math.max(0,Math.sin(t*.31));head.rotation.x=.04*Math.sin(t*1.6)}
   if(dt&&Math.random()<dt*2.2)K.spark(2+(Math.random()-.5)*.6,.6,-2.2,[(Math.random()-.5)*.3,.9,.2],'#ff9a45',.9,-.2)
  }
 }
}
