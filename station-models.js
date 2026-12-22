import * as T from './vendor/three.module.min.js'
import {fuse} from './scenery.js'
import {tau,white,frost,ink,wood,gold,red,warm,vec,live,lit,dice,glows,pond,bench} from './snowcraft.js'

// The six stations as they stand beside the toy railway: miniatures of evenings.js, with the
// same landmarks, colours and small lives. They always turn their faces to the viewer.
export function stationModel(stop,i,moving){
 const p=new T.Group();p.position.y=-.2;stop.add(p)
 const random=dice(1733*(i+2)),b=bench(p,random),{box,ball,drop,disk,spire,plate,turned,thread,rod,slab,put,pine,pane,wreath,folk,drifts,moved}=b
 const lights=[],mirrors=[],glow=(...a)=>lights.push(a),mirror=(...a)=>mirrors.push(a)
 // Land behind a line across the pond, with a soft white shore.
 function shore(z,h,c=white){
  const a=Math.asin(z/2.42),pts=[];for(let k=0;k<=24;k++){const f=a-(Math.PI+2*a)*k/24;pts.push([Math.cos(f)*2.42,-Math.sin(f)*2.42])}
  const m=plate(c,pts,h,0,0,0);m.rotation.x=-Math.PI/2
  const w=Math.sqrt(2.42**2-z*z);drifts(vec(-w,h*.75,z),vec(w,h*.75,z),15,.17);return h
 }
 const bulbs=(pts,colors=['#ffe2a0'],r=.032,size=.34)=>pts.forEach((v,k)=>{const c=colors[k%colors.length];drop(lit(c),r,v.x,v.y,v.z);glow(v.x,v.y,v.z,size,c,.6)})
 const swag=(a,c,sag,n)=>Array.from({length:n+1},(_,k)=>{const f=k/n,v=a.clone().lerp(c,f);v.y-=sag*4*f*(1-f);return v})
 const put3=(g,v)=>g.position.set(v.x,v.y,v.z)
 // Somebody walking to and fro.
 function stroll(a,c,pace,phase,color,s=1){
  const g=live(folk(0,0,0,color,p,s));fuse(g);const d=c.clone().sub(a),len=d.length()
  moving.push(t=>{const f=(t*pace/len+phase)%2,k=f<1?f:2-f,w=f<1?1:-1;g.position.lerpVectors(a,c,k);g.position.y+=Math.abs(Math.sin(t*6+phase*9))*.035;g.rotation.y=Math.atan2(d.x*w,d.z*w)})
 }
 pedestal(stop,random)
 let water={}
 ;[opera,cathedral,wharf,bridge,saucer,castle][i]()
 fuse(p);if(mirrors.length)pond(p,2.44,mirrors,water);glows(p,lights)

 // White marble rising out of the fjord, and two brick towers keeping the time.
 function opera(){
  water={deep:'#123f68',sky:'#8d8fc0'}
  const at=(x,y,z)=>vec((x-.9)*.285,y*.4,(z+4.7)*.3+.05),ice='#f3f8ff',ice2='#b9cbe6',brick='#a8462f'
  shore(-1.05,.2)
  // Town hall towers.
  for(const [x,h] of [[-1.5,2.95],[-.52,2.65]]){
   box(brick,.74,h,.62,x,h/2,-1.45);box('#7d3122',.8,.08,.68,x,h-.3,-1.45);box(white,.84,.1,.72,x,h+.03,-1.45)
   for(let r=0;r<4;r++)for(let k=-1;k<=1;k++)if(x>-1||r)box(lit(warm[(r*2+k+4)%4]),.12,.22,.03,x+k*.21,h-.55-r*.36-(x<-1?.18:0),-1.13)
  }
  box(brick,.4,1.75,.5,-1.01,.87,-1.45);box(white,.44,.08,.56,-1.01,1.77,-1.45)
  let d=disk(gold,.27,.07,-1.5,2.5,-1.12);d.rotation.x=Math.PI/2;d=disk(lit('#fff0c4'),.215,.08,-1.5,2.5,-1.11);d.rotation.x=Math.PI/2
  const hand=moved(-1.5,2.5,-1.06);box(ink,.035,.17,.02,0,.075,0,hand);fuse(hand);moving.push(t=>hand.rotation.z=-1-t*.35);box(ink,.12,.035,.02,-1.45,2.5,-1.065)
  glow(-1.5,2.5,-1,1,'#d99a3c');glow(-.52,2.1,-1,1.3,'#8a4a1c')
  // Ramps you can walk on, straight out of the water.
  slab(ice2,[at(-6.9,.24,-1.7),at(6.9,.24,-1.7),at(7.4,.5,-9),at(-5.4,.5,-9)],.2)
  slab(ice,[at(-6.6,.36,-2),at(-.4,.36,-1.6),at(4.6,3.4,-4.4),at(1.5,3.4,-6.6)],.14)
  slab(ice2,[at(-6.6,.36,-2),at(1.5,3.4,-6.6),at(-.6,3.4,-8.6),at(-6,.4,-7)],.12)
  slab(ice,[at(.6,3.46,-4.3),at(8,3.46,-3.5),at(7.6,3.7,-9.2),at(-1.2,3.5,-9.2)],.13)
  slab(ice,[at(6.7,.36,-1.8),at(8.5,.36,-2.5),at(8.5,3.5,-6.8),at(7.3,3.5,-4)],.12)
  // The stage tower, ribbed in white metal.
  const c=at(3.6,4.6,-7.4);box('#d6e2f3',1.42,.78,.85,c.x,c.y,c.z);box(white,1.5,.09,.93,c.x,c.y+.42,c.z);for(let k=0;k<11;k++)box('#94abcf',.025,.74,.02,c.x-.64+k*.128,c.y,c.z+.435)
  // The glass hall and the great wooden wave inside it.
  const h=at(3.9,0,-4.35);box(lit('#ffc968'),1.75,1.13,.05,h.x+.08,.74,h.z-.26);for(const [x,r] of [[-.42,.24],[.08,.32],[.58,.24]])disk('#c46a2e',r,1.1,h.x+x,.72,h.z-.2,p,r*1.25)
  for(let k=0;k<3;k++)box('#a35424',1.6,.045,.36,h.x+.08,.42+k*.3,h.z-.1)
  for(let k=0;k<10;k++)box('#fff3d4',.026,1.18,.026,h.x-.76+k*.186,.76,h.z+.12);box('#fff3d4',1.72,.03,.03,h.x+.08,.78,h.z+.12)
  for(let k=0;k<4;k++)folk(h.x-.55+k*.4,.22,h.z+.02,undefined,p,.75)
  glow(h.x,.8,h.z+.35,2,'#d07a24',.12);glow(h.x+.6,.7,h.z+.35,1.6,'#d07a24',.12)
  mirror(h.x-.4,.7,'#ffb04e',.3);mirror(h.x+.35,.7,'#ffbe62',.34);mirror(h.x+.9,.65,'#ffb04e',.26);mirror(-1.5,-.5,'#ffd890',.2)
  // Footprints climb the roof, and so do the people making them.
  const foot=at(-3.6,.42,-2.1),top=at(2.6,3.46,-5.2)
  for(let k=1;k<15;k++){const v=foot.clone().lerp(top,k/15);const m=box('#7f98c6',.07,.02,.045,v.x,v.y+.03,v.z+(k%2?.05:-.05));m.rotation.z=.6}
  stroll(foot,top,.16,.35,'#d8404f');stroll(foot.clone().setZ(foot.z-.2),top.clone().setZ(top.z-.2),.2,1.3,'#f0ac34')
  for(const [x,z,w] of [[3.2,-4.7,'#2f8fc0'],[4.2,-4.6,'#f0ac34'],[7,-4.6,'#d8404f']])folk(...at(x,3.5,z).toArray(),w)
  // A floating sauna, small, warm and slightly too full.
  const sauna=moved(-.95,.1,1.62);box('#8b5a3c',.72,.09,.44,0,0,0,sauna);box('#b06a3d',.44,.34,.32,.08,.2,0,sauna);box(white,.54,.07,.42,.08,.4,0,sauna);box(lit(warm[1]),.17,.16,.02,.06,.22,.165,sauna);disk(ink,.03,.2,.22,.5,-.05,sauna);folk(-.25,.04,.05,'#ee7f50',sauna,.8);fuse(sauna);mirror(-.9,1.75,'#ffb35a',.15);glow(-.88,.35,1.86,.9,'#c9742a')
  moving.push(t=>{sauna.position.y=.1+.022*Math.sin(t*1.4);sauna.rotation.z=.05*Math.sin(t*1.1)})
  // Notes drift out through the roof.
  for(let k=0;k<3;k++){const g=moved(),n=lit(['#ffdf8a','#ff9f8a','#9fe6ff'][k]);ball(n,.075,0,0,0,g).scale.y=.055;box(n,.022,.26,.022,.062,.13,0,g);box(n,.1,.045,.022,.11,.24,0,g).rotation.z=-.4;fuse(g)
   moving.push(t=>{const f=(t*.13+k/3+.12)%1;g.position.set(h.x-.4+k*.45+.14*Math.sin(f*9+k),1.5+f*1.5,.5);g.rotation.z=.3*Math.sin(f*11+k);g.scale.setScalar(1.25*Math.min(1,f*6,(1-f)*4))})}
  pine(2.02,-1,1.35,.1);pine(1.65,-1.45,1.7,.1)
 }

 // The cathedral on the far bank, seen through the red gates of the old bridge.
 function cathedral(){
  water={deep:'#0c4657',sky:'#4fa3a5'}
  const stone='#8ea6b3',dark='#667f91',green='#2f9d84',z=-.62,y0=.24
  shore(-.42,.2)
  box(dark,1.75,1.12,1.5,0,y0+.56,z-.55);for(const d of [-1,1]){const s=box(green,1,.09,1.4,d*.42,y0+1.32,z-.55);s.rotation.z=-d*.55}
  // West front.
  box(stone,1.1,1.5,.4,0,y0+.75,z);plate(stone,[[-.55,0],[.55,0],[0,.36]],.4,0,y0+1.5,z-.2)
  for(const d of [-1,1]){
   box(stone,.62,1.85,.62,d*.82,y0+.92,z);box(white,.7,.07,.7,d*.82,y0+1.87,z);spire(green,.5,.82,d*.82,y0+1.9,z)
   for(const e of [-1,1]){spire(stone,.075,.34,d*.82+e*.27,y0+1.88,z+.27);box(lit(warm[1]),.12,.42,.03,d*.82+e*.13,y0+1.42,z+.31)}
   for(let k=-1;k<=1;k++)box(lit(warm[k+1]),.09,.28,.03,d*.82+k*.17,y0+.72,z+.31)
   drop(gold,.05,d*.82,y0+2.75,z);glow(d*.82,y0+1.42,z+.45,1,'#b5702a')
  }
  // The green spire, with small ones standing guard.
  box(stone,.62,2.05,.62,0,y0+1.02,z-.62);box(white,.7,.06,.7,0,y0+2.06,z-.62);spire(green,.5,1.4,0,y0+2.07,z-.62);for(const d of [-1,1])spire(green,.1,.5,d*.26,y0+2.05,z-.36);drop(gold,.065,0,y0+3.49,z-.62)
  for(let k=0;k<3;k++)box(lit(warm[k]),.09,.22,.03,(k-1)*.17,y0+1.82,z-.3)
  // Rows of statues, a dark door, and the rose.
  for(let r=0;r<2;r++)for(let k=-2;k<=2;k++){box(dark,.15,.26,.04,k*.2,y0+.42+r*.3,z+.21);drop('#d8e4ea',.045,k*.2,y0+.5+r*.3,z+.24)}
  plate(ink,[[-.15,0],[.15,0],[.15,.22],[0,.38],[-.15,.22]],.05,0,y0,z+.22)
  const rose=moved(0,y0+1.32,z+.23);let d=disk(gold,.39,.05,0,0,0,rose);d.rotation.x=Math.PI/2;d=disk('#33254d',.355,.06,0,0,.005,rose);d.rotation.x=Math.PI/2
  drop(lit('#fff0b8'),.075,0,0,.05,rose);for(let k=0;k<8;k++){const a=k*tau/8,m=drop(lit(['#ff7a6b','#ffd068'][k%2]),1,Math.sin(a)*.165,Math.cos(a)*.165,.04,rose);m.scale.set(.05,.085,.03);m.rotation.z=-a}
  for(let k=0;k<16;k++){const a=(k+.5)*tau/16;drop(lit(['#74dcff','#ffb45e','#ff8fc0','#9af0b0'][k%4]),.042,Math.sin(a)*.295,Math.cos(a)*.295,.04,rose)}
  fuse(rose);moving.push(t=>rose.rotation.z=.12*t);glow(0,y0+1.32,z+.45,1.5,'#c9682e',.35)
  mirror(0,-.3,'#ff9d6b',.3)
  // River warehouses on their stilts.
  ;[[-1.86,-.12,'#c9432f'],[1.86,-.12,'#e6aa3a'],[-1.6,-1.12,'#3f8a86'],[1.6,-1.12,'#e0d0a6']].forEach(([x,zz,c],k)=>{
   const h=.72,y=.2;plate(c,[[-.32,0],[.32,0],[.32,h],[0,h+.34],[-.32,h]],.7,x,y,zz-.35);for(const e of [-1,1]){const s=box(white,.52,.08,.82,x+e*.18,y+h+.19,zz);s.rotation.z=-e*.81;disk(wood,.04,.4,x+e*.24,.1,zz+.3)}
   for(let r=0;r<2;r++)for(const e of [-1,1])pane(x+e*.14,y+.24+r*.32,zz+.36,.12,.18)
   if(k<2){mirror(x,zz+.4,['#ff8f5c','#ffc765'][k],.24);glow(x,y+.4,zz+.55,1.1,'#a85c20')}
  })
  // The old town bridge.
  slab('#a0553d',[vec(-.62,.3,2.2),vec(.62,.3,2.2),vec(.5,.3,-.4),vec(-.5,.3,-.4)],.12);for(let k=0;k<13;k++)box('#743b2c',1.16-k*.013,.02,.03,0,.305,2.1-k*.19)
  for(const [zz,w,h] of [[1.32,.86,1.5],[.02,.68,1.22]]){
   for(const e of [-1,1]){box(red,.16,h,.18,e*w,h/2+.06,zz);box('#97222b',.24,.14,.26,e*w,.16,zz);rod(red,vec(e*w,h-.28,zz),vec(e*w*.5,h+.06,zz),.04);spire(red,.13,.28,e*w,h+.2,zz);drop(gold,.045,e*w,h+.5,zz);if(zz>1){wreath(e*w,h-.35,zz+.12,.12);glow(e*w,h-.35,zz+.25,.7,'#a85c20')}}
   const q=w+.2;plate(red,[[-q,0],[0,.13],[q,0],[q,.15],[0,.3],[-q,.15]],.2,0,h+.02,zz-.1);plate(white,[[-q,.15],[0,.3],[q,.15],[q,.21],[0,.37],[-q,.21]],.26,0,h+.02,zz-.13)
  }
  for(const e of [-1,1]){rod(red,vec(e*.63,.56,2.15),vec(e*.51,.56,-.35),.035);for(let k=0;k<9;k++){const zz=2.1-k*.29,x=e*(.625-k*.014);box(red,.035,.27,.035,x,.43,zz);if(k%2===0)bulbs([vec(x,.64,zz)],['#ffd98a'],.045,.6)}}
  stroll(vec(-.22,.31,1.9),vec(-.16,.31,-.3),.2,.3,'#8d62cc',1.05);stroll(vec(.25,.31,1.7),vec(.2,.31,-.3),.15,1.1,'#f0ac34',1.05)
  // Carol singers on the quay, each with a lantern; and two swans who like the tune.
  const swans=moved();for(const e of [0,1]){const g=new T.Group();g.position.set(e*.34,0,e*.16);swans.add(g);ball(white,.12,0,.07,0,g).scale.set(.17,.09,.1);rod(white,vec(.12,.08,0),vec(.16,.26,0),.027,g);drop(white,.05,.18,.27,0,g);drop('#ff9a3c',.025,.235,.265,0,g)}
  fuse(swans);moving.push(t=>{const s=Math.sin(t*.16+.6);swans.position.set(1.42+.22*s,.075,1.12+.16*Math.sin(t*.32));swans.rotation.y=.5*Math.cos(t*.16+.6)})
  const raft=ball(white,.4,-1.45,.06,1.15);raft.scale.set(.52,.1,.36);[['#d8404f',-1.7],['#2f8fc0',-1.45],['#f0ac34',-1.2]].forEach(([c,x],k)=>{folk(x,.13,1.15+.1*(k%2),c,p,1.12);drop(lit(warm[0]),.04,x+.1,.28,1.27+.1*(k%2));glow(x+.1,.28,1.3+.1*(k%2),.6,'#e0923a')})
  mirror(-1.4,1.45,'#ffb765',.3);for(const e of [-1,1])pine(e*1.2,-.2,.85,.12)
  pine(-.95,-1.9,1.5,.1);pine(1,-1.9,1.35,.1)
 }

 // Painted gables shoulder to shoulder, and one that smells of ginger.
 function wharf(){
  water={deep:'#1b4570',sky:'#a48bb4'}
  shore(-.3,.2)
  // The hill behind, with its small railway and a light in every kitchen.
  let m=ball('#5b5a9a',1,-.2,.1,-1.55);m.scale.set(2,2.75,.72);m=ball('#c9cdf2',1,-.2,2.02,-1.57);m.scale.set(1.13,.86,.6)
  const face=(x,y)=>-1.55+.76*Math.sqrt(Math.max(0,1-((x+.2)/2)**2-((y-.1)/2.75)**2))+.03
  for(let k=0;k<30;k++){const x=-1.7+random()*2.9,y=1.7+random()*.62;if(((x+.2)/2)**2+((y-.1)/2.75)**2<.86){drop(lit(warm[k%4]),.03,x,y,face(x,y));if(k%3===0)glow(x,y,face(x,y)+.05,.4,'#d98a36')}}
  const up=k=>{const x=-1.05+k*.75,y=1.72+k*1;return vec(x,y,face(x,y)+.07)};for(let k=0;k<9;k++)drop(lit('#ffd884'),.022,...up(k/8).toArray())
  const lift=moved();box(red,.24,.14,.12,0,0,0,lift);box(lit(warm[0]),.18,.065,.13,0,.02,0,lift);fuse(lift);moving.push(t=>put3(lift,up(.5-.5*Math.cos(t*.25+1.4))));lift.rotation.z=.6
  const paints=['#c13a2e','#3f78a8','#f2b03e',null,'#f3e2b8','#b8392f','#d9722f'],fz=.05
  paints.forEach((c,k)=>{
   if(!c)return
   const x=(k-3)*.61-(k<3?.12:-.12),w=.3,h=1.12+[.12,.3,.05,0,.2,.34,.02][k],y=.3,back=Math.abs(x)>1.6?.75:1
   plate(c,[[-w,0],[w,0],[w,h],[0,h+.44],[-w,h]],back,x,y,fz-back)
   for(const d of [-1,1]){let s=box(white,.55,.085,back+.12,x+d*.165,y+h+.25,fz-back/2+.03);s.rotation.z=-d*.97;s=box('#fff0d2',.53,.05,.04,x+d*.155,y+h+.19,fz+.03);s.rotation.z=-d*.97}
   for(let r=0;r<2;r++)for(const d of [-1,1])pane(x+d*.14,y+.55+r*.42,fz+.015,.13,.21)
   pane(x,y+h+.1,fz+.015,.12,.15);box(wood,.14,.28,.03,x-.12,y+.14,fz+.01);box(lit(warm[2]),.18,.17,.03,x+.12,y+.2,fz+.01)
   bulbs([0,1,2,3,4,5,6].map(q=>vec(x+(q-3)*.095,y+h+.43-Math.abs(q-3)*.139,fz+.08)),k%2?['#ffe2a0','#ff9a7a']:['#ffe2a0'],.025,.24)
   if(k%2)wreath(x,y+h-.1,fz+.05,.06)
   mirror(x,.35,['#ff7a5c','#8fc0ff','#ffc155','','#ffe6b0','#ff7a6b','#ff9a55'][k],.2);glow(x,y+.7,fz+.2,1.05,'#94501c')
  })
  // The gingerbread house: bigger than its neighbours, and somebody has been at the corner.
  const bread='#bd6a2f',crumb='#eea258',w=.41,h=1.4,y=.3,gz=.22
  const nibble=(a,c,n)=>{const o=[];for(let k=0;k<n;k++){const u=a.map((v,j)=>v+(c[j]-v)*k/n),v=a.map((q,j)=>q+(c[j]-q)*(k+1)/n),mx=(u[0]+v[0])/2,my=(u[1]+v[1])/2,r=Math.hypot(v[0]-u[0],v[1]-u[1])/2,s=Math.atan2(u[1]-my,u[0]-mx);for(let q=0;q<7;q++){const f=s-Math.PI*q/6;o.push([mx+Math.cos(f)*r,my+Math.sin(f)*r])}}return o}
  const bite=nibble([w,h-.33],[.09,h+.5],3),shape=s=>[[-w*s,0],[w*s,0],...bite.map(([a,c])=>[a*s,c*s]),[0,(h+.6)*s],[-w*s,h*s]]
  plate(bread,shape(1),.1,0,y,gz-.1);plate(crumb,shape(.985),1,0,y,gz-1.1)
  let s=box('#fff6ea',.76,.1,1.25,-.23,y+h+.32,gz-.52);s.rotation.z=.97
  for(let k=0;k<6;k++)drop(lit(['#ff5d6e','#ffd05a','#6fdc9a'][k%3]),.055,-.41+k*.073,y+h+.06+k*.107,gz+.12)
  const ice=(x1,y1,x2,y2)=>rod('#fffaf2',vec(x1,y+y1,gz+.02),vec(x2,y+y2,gz+.02),.018)
  for(const [x,yy] of [[-.19,.62],[.19,.62],[-.19,1.1]]){box(lit(warm[0]),.17,.22,.03,x,y+yy,gz+.01);ice(x-.1,yy-.13,x+.1,yy-.13);ice(x-.1,yy+.13,x+.1,yy+.13);ice(x-.1,yy-.13,x-.1,yy+.13);ice(x+.1,yy-.13,x+.1,yy+.13)}
  box('#6b3414',.2,.34,.03,0,y+.17,gz+.01);ice(-.12,0,-.12,.36);ice(.12,0,.12,.36);ice(-.12,.36,.12,.36);for(let k=0;k<8;k++)drop(['#ff5d6e','#ffd05a','#6fdc9a','#7fc4ff'][k%4],.036,-.36+k*.1,y+.86+.03*(k%2),gz+.03)
  for(const d of [-1,1])for(let k=0;k<6;k++)disk(k%2?red:white,.045,.09,d*.36,y+.05+k*.09,gz+.09)
  glow(0,y+.8,gz+.3,1.7,'#b8621f');mirror(0,.45,'#ffb765',.26)
  // The culprit, who always comes back for more.
  const mouse=moved(.25,0,gz-.22);ball('#a09aa8',.13,0,0,0,mouse);for(const d of [-1,1]){drop('#a09aa8',.065,d*.1,.12,0,mouse);drop('#f2a7a7',.042,d*.1,.12,.035,mouse);drop(ink,.02,d*.045,.035,.12,mouse)}drop('#f08090',.025,0,-.01,.135,mouse);spire(red,.08,.17,0,.1,.02,8,mouse);drop(white,.032,0,.28,.02,mouse);fuse(mouse)
  moving.push(t=>{mouse.position.y=y+h-.12+.22*Math.max(0,Math.sin(t*.7+1.2))**.5;mouse.rotation.set(0,.3*Math.sin(t*1.7),.1*Math.sin(t*8))})
  // The quay, its stilts and the people out for a look.
  box('#80492f',4.5,.12,.5,0,.24,.3);for(let k=0;k<13;k++)disk(wood,.045,.3,-2.1+k*.35,.12,.53);drifts(vec(-2.2,.31,.52),vec(2.2,.31,.52),12,.06)
  stroll(vec(-2,.31,.42),vec(-.6,.31,.42),.17,.4,'#8d62cc');stroll(vec(.55,.31,.42),vec(1.95,.31,.42),.13,1.2,'#36a37a')
  // A fishing boat strung with lights, and a dinghy.
  const boat=moved(-.62,.1,1.42);plate('#1766a0',[[-.68,.26],[-.52,-.03],[.5,-.03],[.8,.34]],.42,0,0,-.21,boat);box('#b07a4a',1.3,.04,.4,.03,.26,0,boat);for(const d of [-1,1])box(white,1.4,.05,.04,.04,.29,d*.21,boat);box('#f8ecd4',.4,.32,.32,-.24,.45,0,boat);box(red,.48,.07,.4,-.24,.64,0,boat);for(const d of [-1,1])box(lit(warm[0]),.12,.13,.34,-.24+d*.1,.49,0,boat);rod(wood,vec(.24,.25,0),vec(.24,1.2,0),.028,boat)
  const rig=[[.75,.4],[-.62,.34]].flatMap(([x,yy])=>swag(vec(.24,1.2,0),vec(x,yy,0),.05,6));rig.forEach((v,k)=>drop(lit(['#ffe2a0','#ff8a7a','#ffe2a0','#8fe8c0'][k%4]),.03,v.x,v.y,v.z,boat));fuse(boat);glows(boat,[[-.24,.5,.2,1.2,'#b8661f'],...rig.map((v,k)=>[v.x,v.y,v.z,.3,k%2?'#ff9a7a':'#ffd884',.6])])
  mirror(-.75,1.65,'#ffc765',.3)
  moving.push(t=>{boat.position.x=-.62+.1*Math.sin(t*.3);boat.position.y=.1+.022*Math.sin(t*1.3);boat.rotation.z=.04*Math.sin(t*1.1)})
  plate('#e9a93c',[[-.36,.16],[-.26,0],[.26,0],[.4,.18]],.26,1.25,.07,1.2);box(wood,.62,.03,.2,1.26,.235,1.33);folk(1.2,.2,1.33,'#d8404f')
 }

 // The green bridge, its last streetcar and a mountain that watches over both.
 function bridge(){
  water={deep:'#1a4767',sky:'#9a86bb'}
  const green='#2f9c82',dark='#1f6f60',z=.12,deck=.98
  shore(-.55,.2)
  // The far white mountain, blushing.
  const g=new T.CylinderGeometry(.02,1.15,2.5,72,14,true),q=g.attributes.position,col=[],A=new T.Color('#6a6fb4'),B=new T.Color('#f7e0ee')
  for(let k=0;k<q.count;k++){const y=q.getY(k)/2.5+.5,a=Math.atan2(q.getZ(k),q.getX(k)),j=1+(.12*Math.sin(a*5+y*5)+.08*Math.sin(a*11-y*7))*(1.05-y);q.setX(k,q.getX(k)*j);q.setZ(k,q.getZ(k)*j*.62);A.clone().lerp(B,T.MathUtils.smoothstep(y,.3+.14*Math.sin(a*9),.5+.14*Math.sin(a*9))).toArray(col,k*3)}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();put(g,new T.MeshStandardMaterial({vertexColors:true}),-.62,1.35,-1.5)
  for(const [x,zz,h] of [[-2,-.85,1.7],[-1.55,-1.15,2.2],[1.65,-1.15,2.5],[2.05,-.75,1.7],[-1.95,.95,1.1],[2,.98,1.25]])pine(x,zz,h,.12)
  for(const d of [-1,1])for(let k=0;k<3;k++){const m=ball(white,.34,d*(1.75+k*.22),.06,.95-k*.05);m.scale.set(.36,.14,.36)}
  // Towers like church windows.
  for(const x of [-1.2,1.2]){
   for(const d of [-1,1]){box(green,.17,2.5,.3,x+d*.25,1.25,z);box(dark,.25,.34,.42,x+d*.25,.17,z);spire(green,.17,.6,x+d*.25,2.5,z);bulbs([vec(x+d*.25,3.14,z)],['#ff6b5c'],.045,.7);for(const e of [-1,1])spire(green,.055,.28,x+d*.25+e*.1,2.48,z+.1)}
   for(const [y,h] of [[1.62,.62],[deck+.08,.5]])for(const e of [-1,1])rod(green,vec(x+e*.19,y,z),vec(x,y+h,z),.045)
   for(const y of [1.6,2.42])box(green,.64,.13,.28,x,y,z);wreath(x,2,z+.17,.13);glow(x,2,z+.3,.8,'#a85c20')
   mirror(x,z+.25,'#ffd98a',.2)
  }
  // Deck, truss, and cables full of bulbs.
  box(green,4.7,.14,.6,0,deck,z);box(white,4.7,.04,.56,0,deck+.08,z);box(dark,4.6,.05,.06,0,deck-.32,z+.28)
  for(let k=-9;k<9;k++){const x=k*.255;rod(dark,vec(x,deck-.08,z+.28),vec(x+.1275,deck-.32,z+.28),.018);rod(dark,vec(x+.1275,deck-.32,z+.28),vec(x+.255,deck-.08,z+.28),.018)}
  const cable=x=>{const a=Math.abs(x);return a<1.2?1.42+1.12*(a/1.2)**2:2.54-(a-1.2)*1.05},line=[]
  for(let k=-23;k<=23;k++){const x=k*.1;if(cable(x)>deck)line.push(vec(x,cable(x),z+.26));if(k%2===0&&Math.abs(Math.abs(x)-1.2)>.28)rod(green,vec(x,deck,z+.26),vec(x,cable(x),z+.26),.011)}
  thread(green,line,.034);bulbs(line.filter((_,k)=>k%2===0).map(v=>v.clone().add(vec(0,.03,.05))),['#ffe9a8','#ffd070'],.034,.36)
  // A brick shop with a neon stag on its roof.
  box('#a34f42',1.25,1.4,.6,.4,.89,-.95);box(white,1.33,.08,.68,.4,1.62,-.95);for(let k=0;k<4;k++)pane(-.05+k*.3,1.36,-.64,.16,.2)
  const neon=lit('#b4f1ff'),stag=moved(.3,1.72,-.8),tube=(pts,r=.032)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y])=>vec(x*.43,y*.43,0))),pts.length*4,r,5),neon,0,0,0,stag)
  tube([[1.1,.95],[.55,1.12],[-.1,1.02],[-.55,1.2],[-.88,1.72],[-1.02,1.95],[-1.3,1.9],[-1.62,1.68],[-1.6,1.55],[-1.25,1.55],[-1.05,1.3],[-.9,.85],[-.5,.62],[.1,.6],[.7,.5],[1.15,.62],[1.1,.95]])
  for(const leg of [[[-.8,.75],[-1.25,.5],[-1.7,.72]],[[-.62,.65],[-1.05,.22],[-1.5,.3]],[[.95,.6],[1.35,.2],[1.75,-.05]],[[1.08,.75],[1.6,.5],[2,.32]]])tube(leg)
  for(const horn of [[[-.95,1.95],[-.7,2.3],[-.35,2.42]],[[-.78,2.2],[-.85,2.6]],[[-.55,2.35],[-.5,2.7]]])tube(horn,.026)
  drop(lit('#ff4050'),.065,-.71,.7,.03,stag);fuse(stag);glows(stag,[[-.71,.7,.05,.8,'#ff3040',.7],[0,.5,.05,1.9,'#1c5a70',.4]]);moving.push(t=>{stag.position.y=1.72+.08*Math.abs(Math.sin(t*1.1));stag.rotation.z=.05*Math.sin(t*2.2)});mirror(.6,-.3,'#8fe8ff',.4)
  // Ding ding.
  const tram=moved(0,deck+.1,z+.04);box('#d63f47',1,.24,.36,0,.19,0,tram);box('#fbedd0',1,.24,.35,0,.42,0,tram);box('#8e2230',1.06,.06,.42,0,.565,0,tram);ball(white,.5,0,.59,0,tram).scale.set(.5,.055,.19);box(ink,.9,.07,.3,0,.05,0,tram)
  for(let k=-2;k<=2;k++)box(lit(warm[(k+2)%4]),.14,.17,.37,k*.19,.42,0,tram);for(const d of [-1,1]){box(lit(warm[0]),.02,.17,.26,d*.5,.42,0,tram);drop(lit('#fff0b8'),.05,d*.51,.17,0,tram)}wreath(0,.19,.2,.075,tram);rod(ink,vec(.1,.6,0),vec(.28,.8,0),.014,tram);fuse(tram)
  glows(tram,[[0,.42,.25,1.5,'#c06a24',.08],[.58,.18,.1,.8,'#ffc870',.1],[-.58,.18,.1,.8,'#ffc870',.1]]);mirror(-.35,z+.3,'#ffb765',.24);mirror(.35,z+.3,'#ffb765',.24)
  moving.push(t=>{const x=1.62*Math.sin(t*.22);tram.position.x=x;tram.position.y=deck+.1+.006*Math.sin(t*17)})
  // A beaver in a red hat goes round and round with a very small tree.
  const beaver=moved(),fur='#8a5432';ball(fur,.2,0,.05,0,beaver).scale.set(.26,.13,.15);ball(fur,.12,.23,.12,0,beaver);drop(ink,.028,.345,.12,0,beaver);for(const d of [-1,1])drop(ink,.02,.31,.17,d*.06,beaver);ball('#4a2c1c',.1,-.34,.04,0,beaver).scale.set(.16,.025,.09);spire(red,.075,.17,.21,.2,0,8,beaver);drop(white,.035,.21,.38,0,beaver)
  const twig=pine(.05,0,.38,.15,beaver);twig.rotation.z=1.2;fuse(beaver)
  moving.push(t=>{const a=t*.4+1.75,x=Math.cos(a),y=Math.sin(a);beaver.position.set(x*1.05,.075+.012*Math.sin(t*3),1.42+y*.42);beaver.rotation.y=-Math.atan2(x*.42,-y*1.05)})
 }

 // A saucer of light above the firs, and the ferry bringing everybody home.
 function saucer(){
  water={deep:'#123c6e',sky:'#6f83cf'}
  const steel='#eef3ff',steel2='#a9bce4',z=-.55,blues=['#34488a','#40549a','#2b3c78','#4a62ac'],top=2.98
  shore(-.05,.2)
  // The city on the hill.
  ;[[-2.02,1],[-1.62,1.55],[-1.2,1.25],[-.78,1.75],[-.36,1.2],[.42,1.35],[.84,1.9],[1.26,1.5],[1.68,1.75],[2.05,1.05]].forEach(([x,h],k)=>{
   const zz=-1.42+(Math.abs(x)>1.7?.35:0);box(blues[k%4],.39,h,.45,x,h/2+.15,zz);box(white,.43,.06,.49,x,h+.17,zz)
   for(let y=.45;y<h;y+=.2)for(let c=-1;c<=1;c++)if(random()<.74)box(lit(random()<.8?warm[random()*4|0]:'#9ad4ff'),.075,.1,.02,x+c*.11,y+.12,zz+.23)
   if(k%3===0)bulbs([vec(x,h+.42,zz)],['#ff5a5a'],.035,.5),rod(ink,vec(x,h+.15,zz),vec(x,h+.4,zz),.012)
  })
  // Three legs that lean in, a waist, and the saucer on top.
  for(let k=0;k<3;k++){const a=k*tau/3+tau/6,c=(r,y)=>vec(Math.sin(a)*r,y,z+Math.cos(a)*r);thread(steel,[c(.66,.1),c(.36,1.05),c(.17,1.75),c(.25,2.35),c(.52,top-.05)],.062)}
  disk(steel2,.1,2.9,0,1.5,z);disk(steel,.42,.07,0,.95,z);for(let k=0;k<7;k++)disk(steel,.15,.025,0,.5+k*.33,z)
  turned(steel,[[0,-.18],[.15,-.17],[.62,-.05],[1.02,.09],[1.05,.13],[0,.13]],0,top,z);turned(lit('#ffb84a'),[[.99,.12],[.84,.4],[0,.4]],0,top,z);for(let k=0;k<20;k++){const a=k*tau/20;rod('#8a5a3c',vec(Math.sin(a)*1,top+.13,z+Math.cos(a)*1),vec(Math.sin(a)*.85,top+.4,z+Math.cos(a)*.85),.014)}
  turned('#ff8a3c',[[.88,.39],[.9,.42],[.88,.45],[0,.45]],0,top,z);turned(steel,[[.86,.44],[.8,.48],[.42,.6],[.2,.7],[.11,.84],[0,.85]],0,top,z);rod(steel,vec(0,top+.75,z),vec(0,top+1.12,z),.025)
  bulbs([vec(0,top+1.16,z)],['#fff0b8'],.07,1.3)
  // The ring of light turns slowly around the rim.
  const ring=moved(0,top+.12,z),rim=[];for(let k=0;k<28;k++){const a=k*tau/28;rim.push([Math.sin(a)*1.06,0,Math.cos(a)*1.06,.34,k%4?'#ffc060':'#8fe0ff',.5]);drop(lit(k%4?'#fff0b0':'#a8ecff'),.035,Math.sin(a)*1.06,0,Math.cos(a)*1.06,ring)}
  fuse(ring);glows(ring,rim);moving.push(t=>ring.rotation.y=t*.4)
  for(let k=0;k<8;k++)bulbs(swag(vec(0,top+1.08,z),vec(Math.sin(k*tau/8+.2)*.72,top+.52,z+Math.cos(k*tau/8+.2)*.72),.02,5).slice(1),['#8dffc0','#ffe08a','#ff8a8a','#8fd0ff'],.026,.22)
  glow(0,top+.2,z+.8,2.8,'#b8681f',.15);glow(0,top-.5,z+.5,1.6,'#6a3a12',.1)
  const cab=moved(0,1,z+.17);box('#ffb12e',.17,.22,.12,0,0,0,cab);box(lit(warm[0]),.12,.13,.13,0,.01,0,cab);fuse(cab);moving.push(t=>cab.position.y=1.7-.95*Math.cos(t*.4+1))
  // The great wheel on the waterfront.
  const wx=-1.5,wy=1.02,wz=-.28,wheel=moved(wx,wy,wz),spots=[];for(const [r,w] of [[.76,.03],[.62,.014]])put(new T.TorusGeometry(r,w,6,36),white,0,0,0,wheel)
  for(let k=0;k<10;k++){const a=k*tau/10,x=Math.cos(a),y=Math.sin(a),c=['#7fe8ff','#ff8fd0','#ffe08a'][k%3];rod(white,vec(),vec(x*.76,y*.76,0),.01,wheel);drop(lit(c),.045,x*.46,y*.46,.03,wheel);ball(['#f0506a','#3fb0e6','#ffc03c'][k%3],.095,x*.78,y*.78,.02,wheel);spots.push([x*.46,y*.46,.05,.42,c,.5],[x*.78,y*.78,.08,.34,c,.3])}
  fuse(wheel);glows(wheel,spots);moving.push(t=>wheel.rotation.z=t*.22);for(const d of [-1,1])rod(steel2,vec(wx+d*.42,.1,wz+.12),vec(wx,wy,wz+.08),.032);mirror(wx,.05,'#ff9fd8',.32);mirror(wx+.35,.05,'#8fe8ff',.2)
  for(const [x,zz,h] of [[-.78,-.1,.85],[.72,-.15,1.1],[1.15,-.2,1.5],[1.62,-.28,1.9],[2.05,-.3,1.4],[-2.15,-.35,1.05]])pine(x,zz,h,.13)
  mirror(0,.1,'#ffc56b',.4);mirror(1.3,.1,'#ffcf8a',.2)
  // The last ferry, with everyone waving.
  const ferry=moved(0,.1,1.22),green='#1f8a68';plate('#f7faff',[[-.86,0],[.86,0],[1,.24],[-1,.24]],.5,0,-.02,-.25,ferry);box(green,1.92,.06,.52,0,.11,0,ferry);box('#f7faff',1.56,.2,.44,0,.32,0,ferry);box('#f7faff',1.2,.17,.38,0,.5,0,ferry);box(green,1.28,.045,.44,0,.6,0,ferry);for(const d of [-1,1]){box('#f7faff',.22,.14,.3,d*.44,.68,0,ferry);box(lit(warm[0]),.23,.065,.26,d*.44,.7,0,ferry)}box(green,.17,.26,.2,0,.73,0,ferry);box(ink,.18,.05,.21,0,.88,0,ferry)
  for(let k=-4;k<=4;k++)box(lit(warm[k+4&3]),.095,.11,.46,k*.165,.33,0,ferry);for(let k=-3;k<=3;k++)box(lit(warm[k+4&3]),.09,.09,.4,k*.165,.51,0,ferry);wreath(0,.32,.24,.085,ferry);for(const d of [-1,1])folk(d*.22,.62,.12,undefined,ferry,.72);fuse(ferry)
  glows(ferry,[[-.4,.4,.35,1.4,'#a85c20',.1],[.4,.4,.35,1.4,'#a85c20',.1]]);mirror(-.3,1.45,'#ffcf8a',.4);mirror(.45,1.45,'#ffcf8a',.4)
  moving.push(t=>{ferry.position.set(.62*Math.sin(t*.2+.9),.1+.014*Math.sin(t*1.2),1.22);ferry.rotation.z=.014*Math.sin(t)})
 }

 // A copper-roofed castle on the cliff, the market below it, and two mugs on a barrel.
 function castle(){
  const brick='#bb6748',dark='#9c4f3a',copper='#3fa890',copper2='#2f8a7a',z=-1.15,hill=.62
  ball(white,2.4,0,.02,0).scale.y=.11
  for(let k=0;k<11;k++){const x=(k-5)*.41,d=Math.sqrt(5.5-x*x);box(k%2?'#7a7098':'#8a80a8',.44,hill+.06*(k%3),Math.max(.3,d-.5),x,hill/2,-.5-(d-.5)/2);const m=ball(white,.2,x,hill+.02,-.56);m.scale.set(.27,.11,.2)}
  const roof=(x,y,w,h,d)=>{plate(copper,[[-w/2,0],[w/2,0],[w/2-.14,h],[-w/2+.14,h]],d,x,y,z-d/2);box(white,w-.22,.06,d*.86,x,y+h+.02,z);for(let k=0;k<Math.floor(w/.3);k++){const u=x-w/2+.2+k*.3;plate(brick,[[-.075,0],[.075,0],[.075,.14],[0,.24],[-.075,.14]],.12,u,y+.03,z+d/2-.07);box(lit(warm[k%4]),.065,.1,.02,u,y+.1,z+d/2+.06)}}
  const turret=(x,zz,r,h,rh,c)=>{disk(dark,r,h,x,hill+h/2,zz);disk('#f1d7ae',r*1.08,.05,x,hill+h,zz);put(new T.ConeGeometry(r*1.32,rh,14),c,x,hill+h+rh/2,zz);put(new T.ConeGeometry(r*.6,rh*.45,14),white,x,hill+h+rh*.79,zz);drop(gold,.045,x,hill+h+rh+.03,zz);for(let y=.3;y<h-.1;y+=.3)box(lit(warm[(y*9|0)%4]),.09,.15,.02,x,hill+y,zz+r)}
  for(const d of [-1,1]){
   box(brick,1.1,.86,.62,d*1.12,hill+.43,z);for(let r=0;r<2;r++)for(let k=0;k<4;k++)box(lit(warm[(r+k*3)%4]),.11,.19,.02,d*1.12+(k-1.5)*.24,hill+.28+r*.34,z+.315);roof(d*1.12,hill+.86,1.16,.36,.7)
   turret(d*1.76,z+.2,.27,1.14,.78,copper2);turret(d*.56,z+.3,.21,1.5,.66,copper)
   glow(d*1.12,hill+.5,z+.5,1.5,'#94501c')
  }
  box(brick,.94,1.78,.76,0,hill+.89,z);for(let r=0;r<4;r++)for(let k=-1;k<=1;k++)box(lit(warm[(r*2+k+4)%4]),.13,.21,.02,k*.25,hill+.42+r*.36,z+.385);box('#f1d7ae',1,.06,.82,0,hill+1.76,z)
  plate(copper,[[-.54,0],[.54,0],[.22,.74],[-.22,.74]],.82,0,hill+1.79,z-.41);plate(white,[[-.33,.5],[.33,.5],[.23,.77],[-.23,.77]],.86,0,hill+1.79,z-.43);for(const x of [-.24,.24]){plate(brick,[[-.09,0],[.09,0],[.09,.18],[0,.31],[-.09,.18]],.14,x,hill+1.82,z+.33);box(lit(warm[0]),.08,.12,.02,x,hill+1.91,z+.48)}
  rod(ink,vec(0,hill+2.5,z),vec(0,hill+2.95,z),.018);const flag=moved(0,hill+2.84,z);box(red,.3,.17,.02,.16,0,0,flag);fuse(flag);moving.push(t=>flag.rotation.y=.3+.35*Math.sin(t*2.6));glow(0,hill+1.2,z+.6,1.7,'#a85c20')
  // Brick paving for the market.
  for(let j=0;j<5;j++)for(let k=-2;k<=2;k++){const x=k*.44+(j%2)*.2,zz=.78+j*.3;if(Math.hypot(x,zz)<2.1)box(['#a98078','#b88f84','#9a7472'][(j+k+4)%3],.41,.05,.27,x,.255-Math.hypot(x,zz)**2*.03,zz)}
  // The great snowy tree.
  const tz=.12,h=2.05;pine(0,tz,h,.2);const wrap=[];for(let k=0;k<52;k++){const f=k/52,a=f*tau*5.5,r=h*.315*(1-f*.9);wrap.push(vec(Math.sin(a)*r,.2+h*(.17+f*.76),tz+Math.cos(a)*r))}
  bulbs(wrap,['#ffe9a0','#ff7f7f','#ffe9a0','#8fe0ff','#ffe9a0','#b8ff9f'],.042,.36);const star=[];for(let k=0;k<10;k++){const r=k%2?.065:.16;star.push([Math.sin(k*tau/10)*r,Math.cos(k*tau/10)*r])}plate(lit('#ffe48e'),star,.05,0,2.36,tz);glow(0,2.36,tz+.1,1.3,'#ffb040',.4);glow(0,1,tz+.6,2.2,'#7a4212')
  // Striped stalls full of small temptations.
  for(const d of [-1,1]){
   const x=d*1.32,zz=.62,c=d<0?'#1f7d61':'#d03a40'
   box(wood,.86,.3,.42,x,.37,zz);box('#e9c08a',.92,.05,.48,x,.54,zz);for(const e of [-1,1])for(const q of [-1,1])rod(wood,vec(x+e*.42,.2,zz+q*.2),vec(x+e*.42,1.02,zz+q*.2),.024)
   for(let k=0;k<7;k++){const s=box(k%2?'#fff4e2':c,.143,.04,.64,x+(k-3)*.143,1.08,zz+.06);s.rotation.x=.38;drop(k%2?'#fff4e2':c,.07,x+(k-3)*.143,.95,zz+.36)}
   const m=ball(white,.5,x,1.17,zz-.12);m.scale.set(.53,.09,.2);m.rotation.x=.3
   for(let k=0;k<6;k++)ball(['#ff6b5c','#ffd05a','#7fd0ff','#8be09a'][k%4],.058,x-.35+k*.14,.61,zz+.1);box(lit('#ffd27a'),.8,.26,.02,x,.8,zz-.2);glow(x,.76,zz+.3,1.5,'#c9742a');folk(x+d*.05,.36,zz-.08,undefined,p,1.1)
  }
  bulbs(swag(vec(-1.95,1.35,.35),vec(-.1,1.75,.55),.09,9),['#ffd884','#ff9a8a'],.03,.32);bulbs(swag(vec(.1,1.75,.55),vec(1.95,1.35,.35),.09,9),['#ffd884','#8fdcff'],.03,.32)
  stroll(vec(-.85,.2,1.2),vec(.55,.2,1.2),.17,.5,'#8d62cc',1.2);stroll(vec(.95,.2,1.5),vec(-.2,.2,1.75),.13,1.2,'#2f8fc0',1.2)
  // Two hot chocolates, a little larger than life.
  const bx=-1.02,bz=1.62,by=.1;turned('#9a5c38',[[0,0],[.27,0],[.34,.18],[.27,.36],[0,.36]],bx,by,bz);for(const y of [.08,.28]){const m=put(new T.TorusGeometry(.305,.02,5,18),ink,bx,by+y,bz);m.rotation.x=Math.PI/2}disk('#c48a5a',.37,.04,bx,by+.38,bz)
  for(const d of [-1,1]){const x=bx+d*.17,c=d<0?'#d8404f':'#2c9a80',y=by+.4;disk(c,.12,.26,x,y+.13,bz,p,.145);const m=put(new T.TorusGeometry(.075,.025,6,12),c,x+d*.16,y+.13,bz);disk('#fff3dc',.15,.02,x,y+.262,bz);disk('#5d2f1a',.122,.025,x,y+.266,bz);for(let k=0;k<3;k++)drop('#fff8f0',.042,x+.055*Math.sin(k*2.1),y+.29,bz+.055*Math.cos(k*2.1));drop(white,.03,x,y+.14,bz+.135)}
  // Steam in the shape of small round clouds.
  const steam=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:'#fff3e4',transparent:true,opacity:.34,depthWrite:false}),6),o=new T.Object3D();steam.frustumCulled=false;live(steam);p.add(steam)
  moving.push(t=>{for(let k=0;k<6;k++){const f=(t*.35+k/6+.1)%1;o.position.set(bx+(k%2?.17:-.17)+.05*Math.sin(f*7+k),by+.72+f*.55,bz);o.scale.setScalar((.03+.085*f)*Math.min(1,(1-f)*3));o.updateMatrix();steam.setMatrixAt(k,o.matrix)}steam.instanceMatrix.needsUpdate=true})
  // The toboggan run from the terrace.
  const run=k=>vec(2.02-.1*k,.13+.78*(1-k)**1.25,-.62+k*1.95);for(let k=0;k<14;k++){const a=run(k/14),c=run((k+1)/14),g=new T.Group();g.position.copy(a.clone().add(c).multiplyScalar(.5));p.add(g);g.lookAt(p.localToWorld(c.clone()));box('#cfe6ff',.3,.05,.17,0,0,0,g);for(const d of [-1,1])box(wood,.04,.12,.17,d*.17,.03,0,g);if(k%3===1)bulbs([a.clone().add(vec(.19,.16,0))],['#ffd884'],.035,.45)}
  const sled=moved();box(red,.18,.05,.34,0,.05,0,sled);folk(0,.06,.05,'#f0ac34',sled,.8);folk(0,.06,-.1,'#2f8fc0',sled,.95);fuse(sled);moving.push(t=>{const k=(t*.3+.35)%1.6,f=Math.min(1,k)**1.6;sled.visible=k<1.25;put3(sled,run(f));sled.position.y+=.03;sled.rotation.x=.45*(1-f)})
  pine(-2.02,.02,1.25,.12);pine(1.62,1.45,.8,.05);pine(-1.85,1.2,.75,.05)
 }
}

// A block of frosted rock to stand on, with snow hanging softly over its edge.
function pedestal(stop,random){
 const g=new T.Group(),b=bench(g,random);stop.add(g)
 const geo=new T.CylinderGeometry(2.42,2.5,3.6,26,7,true),q=geo.attributes.position,col=[],A=new T.Color('#2b4274'),B=new T.Color('#6880b8')
 for(let k=0;k<q.count;k++){const a=Math.atan2(q.getZ(k),q.getX(k)),y=q.getY(k),n=.5+.5*Math.sin(a*7+Math.sin(y*2)*1.5)*Math.sin(a*3+y*2.6),j=.93+.09*n;q.setX(k,q.getX(k)*j);q.setZ(k,q.getZ(k)*j);A.clone().lerp(B,n*.75+(y+1.8)*.08).toArray(col,k*3)}
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();b.put(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}),0,-2.3,0)
 b.disk(white,2.5,.3,0,-.36,0)
 for(let k=0;k<30;k++){const a=k/30*tau,m=b.ball(k%5?white:frost,.3,Math.sin(a)*2.47,-.3,Math.cos(a)*2.47);m.scale.set(.3+random()*.1,.15+random()*.05,.13+random()*.05);m.rotation.y=a}
 for(let k=0;k<22;k++){const a=k*2.4,h=.25+random()*.5,m=b.put(new T.ConeGeometry(.05,h,5),'#cdeaff',Math.sin(a)*2.52,-.42-h/2,Math.cos(a)*2.52);m.rotation.x=Math.PI}
 fuse(g)
}
