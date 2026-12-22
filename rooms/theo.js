import {vec,part,smooth,arc,during,lerp,tau,spring} from './kit.js'

// Theo's bakery. A sentence is rolled out as one strip of dough, then cut into the pieces a
// model would read. The pieces are a plausible example, not the output of a real tokenizer.
export default function(K){
 const {box,ball,cyl,cone,ring,lathe,rod,group,move,sign,text,halo}=K,dough='#dca066',ginger='#a8622f',brass='%#d9a44e',wood='#8a5a36',oak='#b07c4a',icing='#fff6e8'
 const win={x:-1.75,y:2.5,w:1.7,h:1.35}
 K.shell({kind:'plaster',wall:'#c4a681',shades:['#b99b76'],trim:'#5a3826',floor:['#a5694a','#99603f','#b07453','#8f5a3e'],board:.62,roof:['#6a4430','#5f3c2a'],beam:'#4a2d1f',window:win,sash:'#7a4a30',curtain:['#c8434a','#fff1dc']})
 const snow=K.village(win,1)

 // ---------- the oven ----------
 const O=group(K.root,1.75,0,-2.25)
 box(O,'#8c4634',2.2,1.95,1.2,0,.97,0,{r:.08});for(let y=0;y<7;y++)for(let k=0;k<6;k++)box(O,['#9a4f3a','#a65a42','#8a4331','#b0664b'][(k*3+y*5)%4],.33,.22,.05,-.92+k*.36+(y%2)*.1,.2+y*.265,.6,{r:.03})
 box(O,'#c9a67e',2.42,.14,1.4,0,2.0,0);K.plate(O,'#94503c',[[-.95,0],[.95,0],[.36,1.5],[.36,3],[-.36,3],[-.36,1.5]],.8,0,2.06,-.55,{bevel:.03});for(let y=0;y<9;y++){const h=.95-Math.min(1,y*.24/1.5)*.59;for(let k=0;k<4;k++){const x=-h+.2+k*.42+(y%2)*.12;if(x<h-.12)box(O,['#a65a42','#8a4331','#b0664b'][(k+y*2)%3],.3,.17,.05,x,2.2+y*.24,.27,{r:.03})}}
 const arch=(r,c,z,d)=>{for(let k=0;k<=12;k++){const a=k/12*Math.PI;box(O,c,.17,.24,d,Math.cos(a)*r,1.08+Math.sin(a)*r,z,{rz:a-Math.PI/2,r:.03})}}
 arch(.66,'#d9b78c',.63,.16);box(O,'#170d0c',1.16,.85,.06,0,1.05,.62);cyl(O,'#170d0c',.58,.06,0,1.08,.62,{rx:Math.PI/2})
 for(const [x,h] of [[-.34,.2],[-.12,.3],[.12,.24],[.34,.2]])cone(O,'*#ff9a35',.1,h,x,.76+h/2,.68,{n:8});const fire=halo(O,2.1,0,.95,.8,'#ff8a3a',.45)
 for(let k=0;k<6;k++)ball(O,'*#ff6a2a',.06,-.4+k*.16,.72,.67,{n:7})
 const door=move(O,0,.6,.74);box(door,'~#2c2a30',1.22,.78,.07,0,.39,0,{r:.05});box(door,brass,.7,.05,.06,0,.66,.07);for(const s of [-1,1]){box(door,brass,.05,.05,.1,s*.3,.66,.05);box(door,brass,.1,.7,.02,s*.5,.39,.04)}box(door,'*#ffb04a',.6,.16,.02,0,.34,.045)
 const tray=move(O,0,.86,.1);box(tray,'%#a7adb8',1.0,.035,.72,0,0,0);const numbers=[]
 ;['57','803','12','446','9'].forEach((n,k)=>{const g=move(tray,-.36+k*.18,.05,.06);box(g,ginger,.17,.2,.04,0,.11,0,{r:.03,rx:-.35});sign(g,.15,.13,text(n,{bg:'#a8622f',fg:icing,border:'',size:.72}),0,.117,.028,{px:420,rx:-.35});numbers.push(g)})
 tray.visible=false
 cyl(O,'%#c8744a',.2,.26,.62,2.2,.25,{top:.23});ring(O,'%#c8744a',.17,.02,.62,2.42,.25);cyl(O,'~#3c6d7c',.19,.3,-.68,2.22,.2,{top:.16});ball(O,'~#3c6d7c',.05,-.68,2.42,.2)
 K.stocking(O,-.95,1.93,.74,'#c8434a',.85);K.stocking(O,.98,1.93,.74,'#3f7f6c',.85)

 // ---------- the long table ----------
 const M=group(K.root,-.95,0,-.35)
 box(M,oak,3.7,.12,1.35,0,.86,0);box(M,wood,3.4,.16,.06,0,.74,.6);for(const x of [-1,1])for(const z of [-1,1])lathe(M,wood,[[.09,0],[.06,.1],[.1,.2],[.05,.32],[.08,.55],[.11,.7],[.11,.82]],x*1.68,0,z*.52,{n:14});box(M,wood,3.3,.05,1.0,0,.26,0)
 cyl(M,'#eadbc0',.32,.5,-1.2,.54,.1,{top:.24,n:16});ball(M,'#f6ecd8',.24,-1.2,.79,.1,{s:[1,.35,1]});sign(M,.4,.2,text('FLOUR',{bg:'#eadbc0',fg:'#8a3a34',border:'',size:.7}),-1.2,.52,.42,{px:300});box(M,'#7a4b2e',.62,.34,.5,.1,.45,.1);for(let k=0;k<7;k++)ball(M,'#f4dfc4',.085,-.1+(k%4)*.13,.66,-.02+(k>3)*.17,{n:10,s:[.8,1,.8]});K.pile(M,1.15,.29,.1,4,1.1)
 // The sloping board where the dough can be read.
 const slope=-.72,D=group(M,-.42,1.2,.12);D.rotation.x=slope;D.scale.set(.93,1,1)
 box(D,'#8f5f3a',2.98,.72,.07,0,0,-.08);box(D,'#7a4e2f',3.04,.06,.16,0,-.36,-.02);for(const s of [-1,1])rod(M,wood,[-.42+s*1.1,.92,-.38],[-.42+s*1.1,1.38,-.2],.04)
 const bits=['Snow','flakes',' are',' falling','!'],icings=['#c8434a','#3f8f74','#d98f2b','#5b74b8','#9a5a9c'],pen=document.createElement('canvas').getContext('2d'),parts=[];let u=-1.38
 pen.font='bold 100px Georgia,serif';const wide=bits.map((s,k)=>pen.measureText(s).width+(k===4?40:k===1||k===0?14:26)),unit=2.76/wide.reduce((a,b)=>a+b)
 bits.forEach((s,k)=>{
  const w=wide[k]*unit,g=move(D,u+w/2,0,0);u+=w
  box(g,dough,w-.004,.46,.1,0,0,0,{r:.022});const line=(fg,edge)=>(c,W,H)=>{c.clearRect(0,0,W,H);if(edge){c.strokeStyle=edge;c.lineWidth=H*.075;c.setLineDash([H*.02,H*.12]);c.lineCap='round';c.beginPath();c.roundRect(H*.09,H*.09,W-H*.18,H*.82,H*.14);c.stroke();c.setLineDash([])}
   c.font=`bold ${W/wide[k]*100}px Georgia,serif`;c.textBaseline='middle';c.textAlign='center';c.fillStyle=fg;c.fillText(s,W/2,H*.52);if(edge&&s[0]===' '){c.beginPath();c.arc(W/wide[k]*24,H*.56,H*.035,0,7);c.fill()}}
  const plain=sign(g,w,.46,line('#7a4520'),0,0,.054,{px:300,clear:true}),iced=sign(g,w,.46,line('#6b2f1c',icings[k]),0,0,.056,{px:300,clear:true});iced.visible=false
  parts.push({g,x:g.position.x,plain,iced,w,k})
 })
 // Four brass cutters wait on a rail above the board.
 const cutters=[];for(let k=0;k<4;k++){const m=move(D,parts[k].x+parts[k].w/2,0,.75);box(m,'%#d7dbe2',.02,.5,.2,0,0,-.06,{r:.004});box(m,brass,.07,.54,.06,0,0,.06);ball(m,'~#8c3a34',.07,0,0,.14,{n:12});m.visible=false;cutters.push(m)}
 const pin=move(M,1.0,1.03,.42);pin.rotation.y=.35;cyl(pin,'#d9a86c',.09,.7,0,0,0,{rz:Math.PI/2});for(const s of [-1,1])cyl(pin,'#b9303c',.035,.18,s*.43,0,0,{rz:Math.PI/2,n:12})

 // The long name, on its own little rack.
 const N=group(M,1.4,1.02,.1);box(N,wood,.95,.05,.42,0,-.07,0);const nameBits=['Rum','pel','stilt','skin'],name=[];{let v=-.0;nameBits.forEach((s,k)=>{const w=.215*(k>1?1.08:1),g=move(N,-.345+k*.232,.17,0);g.rotation.x=-.2;box(g,'#8a4a24',w,.36,.055,0,0,0,{r:.05});sign(g,w*.94,.2,(c,W,H)=>{c.clearRect(0,0,W,H);c.font=`bold ${H*(s.length>3?.52:.66)}px Georgia,serif`;c.fillStyle=icing;c.textAlign='center';c.textBaseline='middle';c.fillText(s,W/2,H*.55,W*.94)},0,.02,.031,{px:460,clear:true});for(let j=0;j<4;j++)ball(g,'~'+icings[(j+k)%5],.016,-w*.3+j*w*.2,-.12,.03,{n:6});name.push(g)})}

 // Chalkboard: words are not pieces.
 let chalk;const board=K.picture(K.root,.12,2.72,-2.93,.94,.86,g=>{chalk=g},'#6b4229',{px:300})
 let shown='';function tally(n){const s='3 words\n'+n;if(s===shown)return;shown=s;const g=chalk,w=282,h=258;g.fillStyle='#27352f';g.fillRect(0,0,w,h);for(let k=0;k<30;k++){g.fillStyle='rgba(255,255,255,.02)';g.fillRect(Math.sin(k*9)*w*.5+w*.4,k*9,110,14)}g.textAlign='center';g.fillStyle='#fbf3df';g.font='bold 46px Georgia,serif';g.fillText('3 words',w/2,82);g.strokeStyle='#fbf3df88';g.lineWidth=3;g.beginPath();g.moveTo(60,116);g.quadraticCurveTo(w/2,124,w-60,114);g.stroke();g.fillStyle='#ffd27a';g.font='bold 50px Georgia,serif';g.fillText(n,w/2,186);board.material.map.needsUpdate=true}
 tally('? pieces')

 // Mixing bowl with a spoon that never rests.
 const bowl=group(K.root,-2.9,0,1.0);K.stool(bowl,0,0,.72,.3,wood,'#e8d3b0');lathe(bowl,'~#f0e6d2',[[.08,0],[.16,.02],[.3,.2],[.35,.34],[.32,.34],[.26,.2]],0,.78,0);ring(bowl,'~#5b74b8',.335,.016,0,1.06,0,{rx:Math.PI/2});cyl(bowl,dough,.28,.05,0,1.0,0);const spoon=move(bowl,0,1.0,0);rod(spoon,'#c08a55',[.12,-.05,0],[.3,.62,0],.022)
 // Shelves, pans and cookies on strings.
 for(const s of [-1,1]){const w=group(K.root,s*4.0,0,.3);w.rotation.y=-s*Math.PI/2;K.shelf(w,0,1.85,.15,2.6);K.shelf(w,0,2.65,.15,2.6)
  for(let k=0;k<5;k++)K.jar(w,-1.05+k*.5,1.88,.15,.15,.36,[['#c8434a','#fff1dc'],['#d98f2b'],['#6b3f22','#8a5a36'],['#3f8f74','#e9d9b8'],['#e9d9b8']][k],{n:20});K.plant(w,-.9,2.68,.15,.8);K.books(w,-.4,2.68,.15,.8,.34);cyl(w,'%#c8744a',.17,.24,.75,2.8,.15,{top:.2});K.candle(w,1.12,2.68,.16)}
 const rail=[];rod(K.root,'%#5b4630',[-3.75,3.2,-2.55],[-2.75,3.2,-2.55],.025);for(let k=0;k<3;k++){const m=move(K.root,-3.6+k*.36,3.18,-2.5);rod(m,'%#5b4630',[0,0,0],[0,-.35,0],.014);cyl(m,'%#c8744a',.17-.03*k,.07,0,-.5,0,{rx:Math.PI/2});rail.push(m)}
 // Gingerbread folk on a ribbon.
 const men=[];rod(K.root,'#c8434a',[-3.2,3.62,-2.7],[0,4.55,-2.7],.012);rod(K.root,'#c8434a',[0,4.55,-2.7],[3.2,3.62,-2.7],.012)
 for(let k=0;k<9;k++){const x=-2.8+k*.7,m=move(K.root,x,4.55-Math.abs(x)*.29,-2.66);rod(m,'#c8434a',[0,0,0],[0,-.12,0],.008);const g=ginger;if(k%2){ball(m,g,.1,0,-.2,0,{s:[1,1,.35]});box(m,g,.15,.2,.05,0,-.37,0,{r:.05});for(const s of [-1,1]){box(m,g,.16,.07,.045,s*.12,-.34,0,{rz:s*.5,r:.03});box(m,g,.075,.17,.045,s*.06,-.52,0,{rz:s*.25,r:.03});ball(m,icing,.013,s*.035,-.18,.035,{n:6})}for(let j=0;j<2;j++)ball(m,'~#c8434a',.016,0,-.33-j*.07,.03,{n:6})}
  else{const p=[];for(let j=0;j<10;j++){const a=j*tau/10,r=j%2?.09:.19;p.push([Math.sin(a)*r,Math.cos(a)*r])}K.plate(m,g,p,.04,0,-.28,-.02,{bevel:.012});ball(m,icing,.05,0,-.28,.03,{s:[1,1,.3],n:10})}men.push(m)}
 // A gingerbread house, still missing one sweet.
 const G=group(K.root,3.05,0,.75);box(G,wood,1.0,.08,.8,0,.72,0);for(const x of [-1,1])for(const z of [-1,1])box(G,wood,.08,.7,.08,x*.42,.35,z*.32);cyl(G,'#fff6e8',.44,.04,0,.78,0,{n:26});box(G,ginger,.5,.34,.42,0,.97,0);K.plate(G,ginger,[[-.25,0],[.25,0],[0,.26]],.42,0,1.14,-.21);for(const s of [-1,1]){box(G,'#8a4a24',.4,.045,.5,s*.15,1.29,0,{rz:-s*.8});for(let k=0;k<4;k++)ball(G,'~'+icings[k],.03,s*.3,1.17,-.18+k*.12,{n:8});box(G,'*#ffc766',.1,.1,.02,s*.14,1.0,.215)}box(G,icing,.1,.18,.02,0,.89,.215,{r:.04});for(let k=0;k<6;k++)ball(G,icing,.04,-.13+k*.055,1.36-Math.abs(k-2.5)*.045,.24,{n:7})
 K.rug(K.root,.1,2.2,3.9,1.75,'#3e6e66','#f3e2be','#c8434a',{round:true})
 K.lantern(K.root,.62,3.35,-.4,1.1);rod(K.root,'%#5b4630',[.62,3.75,-.4],[.62,5.2,-.4],.012)
 K.light({sky:'#fff0dc',power:62,ambient:.66,lamps:[['#ff9a52',5,1.75,1.1,-.6],['#ffc48a',3.4,.6,2.8,.7],['#86a8ff',4,-1.6,2.4,-2.2]]})

 function rest(){parts.forEach(({g,x,plain,iced})=>{g.position.set(x,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);plain.visible=true;iced.visible=false});cutters.forEach(c=>c.visible=false);pin.position.set(1.0,1.03,.42);pin.rotation.set(0,.35,0);tally('? pieces')}
 let drips=0
 return {
  guide:[1.55,1.75,-.14],snow,hint:'Something is on the pastry board. Tap whatever sparkles, or tap Theo to talk.',
  acts:[
   {id:'dough',at:[[-1.27,1.25,-.1,.8],[-2.2,1.25,-.1,.6],[-.4,1.25,-.1,.6]],label:'The dough sentence',sound:'cut',dur:9,still:4,
    say:['Three words, five pieces. A model reads pieces like these, called tokens. This cut is only an example.','The space goes with the word after it. That little dot is the space. The exclamation mark is a piece of its own.','Another model has other cutters. It could divide the same sentence differently.'],
    step(t){
     // Roll it flat, cut four times, let the pieces hop apart, then roll them together again.
     const back=smooth(part(t,7.4,8.4))
     const roll=t<1.1?part(t,0,1.1):t>7.4?1-part(t,7.4,8.5):-1
     if(roll>=0){pin.position.set(lerp(-1.75,1.05,roll),1.24+.1*arc(roll),.28);pin.rotation.set(slope,0,0);pin.rotation.order='XYZ';pin.children.forEach(m=>m.rotation.x=roll*22)}
     else{const k=smooth(part(t,1.1,1.3));pin.position.set(1.05-.05*k,1.24-.21*k,.28+.14*k);pin.rotation.set(slope*(1-k),.35*k,0)}
     cutters.forEach((c,k)=>{const a=1.05+k*.2,f=part(t,a-.45,a+.1),up=part(t,a+.15,a+.5);c.visible=f>0&&up<1;c.position.z=.75-.68*f**3+.7*up;if(f>=1&&!c.userData.hit&&t<3){c.userData.hit=1;const q=c.getWorldPosition(vec());K.puff(q.x,q.y,q.z,{n:8,color:'#fff4df',speed:.6})}});if(t>4)cutters.forEach(c=>c.userData.hit=0)
     const cut=k=>t>1.15+k*.2&&t<8.4
     parts.forEach(({g,x,plain,iced,k})=>{
      const open=smooth(part(t,1.3+.2*Math.min(k,3),1.9+.2*Math.min(k,3)))*(1-back),hop=arc(part(t,2.3+k*.12,2.8+k*.12))
      g.position.set(x+(k-2)*.085*open,.02*open+hop*.12,.02*open+hop*.3);g.rotation.z=Math.sin(k*2.3)*.06*open+hop*.12*(k%2?1:-1)
      const on=t>2.45+k*.12&&t<7.9;iced.visible=on;plain.visible=!on;if(cut(k)===false)iced.visible=false,plain.visible=true
     })
     const n=[0,1,2,3,4].filter(k=>t>2.45+k*.12).length;tally(t<8.4&&n?n+(n===1?' piece':' pieces'):'? pieces')
    },end:rest},
   {id:'name',at:[[.45,1.28,-.2,.42]],label:'The long name',sound:'crumble',dur:3.6,still:1.6,say:['One long name, four pieces. Unusual words often take more pieces than common ones.','That is why nobody can count tokens exactly by counting words.'],step(t){name.forEach((g,k)=>{const o=during(t,.1,.5,2.9,3.4),h=arc(part(t,.2+k*.18,.75+k*.18));g.position.set(-.345+k*.232+(k-1.5)*.07*o,.17+h*.26,h*.1);g.rotation.z=(k%2?-.12:.12)*o+h*.4*(k%2?1:-1)})},end(){name.forEach((g,k)=>{g.position.set(-.345+k*.232,.17,0);g.rotation.z=0})}},
   {id:'oven',at:[[1.75,1.05,-1.5,.66]],label:'The oven',sound:'oven',dur:6.4,still:3,say:['Every piece has a number, and the model works with the numbers. I made these ones up.','Out come numbers. The app turns them back into text for you.'],step(t){const o=during(t,.1,.7,5.5,6.2),s=during(t,.7,1.4,4.9,5.5);door.rotation.x=1.5*o;tray.visible=t>.5&&t<5.7;tray.position.z=.1+1.0*s;tray.position.y=.86+.1*s;numbers.forEach((g,k)=>{g.position.y=.05+.24*arc(part(t,1.2+k*.16,1.75+k*.16));g.rotation.z=.25*Math.sin(t*5+k)*arc(part(t,1.2+k*.16,1.75+k*.16))});fire.material.opacity=.45+.4*o;if(t>.6&&t<4.5&&Math.random()<.2)K.puff(1.75,1.4,-1.0,{n:2,color:'#ffe9cf',speed:.3,gravity:-.9,life:1.2})},end(){door.rotation.x=0;tray.visible=false}}
  ],
  tick(t,dt){
   spoon.rotation.y=t*1.5;men.forEach((m,k)=>{m.rotation.z=.07*Math.sin(t*1.3+k*.9);m.rotation.y=.4*Math.sin(t*.7+k*2)});rail.forEach((m,k)=>m.rotation.z=.04*Math.sin(t*1.1+k))
   if(door.rotation.x===0)fire.material.opacity=.36+.1*Math.sin(t*7)+.05*Math.sin(t*17)
   drips+=dt;if(drips>1.6){drips=0;K.puff(2.37,2.6,-2,{n:4,color:'#ffe9cf',speed:.2,gravity:-.7,life:1.5})}
  }
 }
}
