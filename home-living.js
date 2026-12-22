import {T,vec,tau,kit,group,live,std,brass,hot,paint,shade,blob} from './home-kit.js'
import {fuse} from './scenery.js'

// What the living room remembers: the twelve parcels on the mantelpiece, and Dad's own photographs on the wall.
const ivory='#cbbb9c',red='#c0323a',ink='#241f2c',gold='#e6b04a',blue='#2f5487',wood='#8a5a34'
// Paper and ribbon as they are drawn on the page of the Twelve Days (twelve-art.js), with width and height.
const pale={'#f2e3c6':'#c9b48c','#f6ead2':'#cfc0a2'},PAPER=[['#b3262e','#e6b955',112,92],['#f2e3c6','#a8262d',104,70],['#2b4675','#f2e3c6',84,106],['#c89c68','#b3262e',118,64],['#f6ead2','#2b4675',96,92],['#d59f3d','#a8262d',88,106],['#5b3767','#e6b955',102,84],['#a9c3d6','#b3262e',114,72],['#8b2130','#f2e3c6',108,62],['#c89c68','#2b4675',90,102],['#2f7c80','#e6b955',102,86],['#f2e3c6','#b3262e',116,96]]
const S=.128/112
// What was inside. Each is about twelve centimetres wide, stands on y=0 and faces the room.
const mug=(b,g,x,c,turn)=>{const m=group(g,x,0,0);m.rotation.y=turn;b.turned(c,[[0,0],[.024,0],[.027,.004],[.028,.058],[.024,.058],[.023,.05],[0,.05]],0,0,0,m,20);b.disk('#5b3420',.023,.003,0,.05,0,m);const h=b.put(new T.TorusGeometry(.016,.005,6,14),c,.032,.03,0,m);h.scale.y=1.15;for(const [a,r] of [[.2,.012],[2.4,.01],[4.2,.013]])b.ball('#fff6ea',.007,Math.cos(a)*r,.054,Math.sin(a)*r,m)}
const THINGS=[
 (b,g)=>{const die=(x,y,z,s,turn)=>{const d=group(g,x,y+s/2,z);d.rotation.y=turn;b.box(ivory,s,s,s,0,0,0,d);const p=s*.26;for(const [u,v] of [[-p,-p],[p,p],[0,0],[-p,p],[p,-p]])b.drop(red,s*.09,u,v,s/2,d);for(const u of [-p,p])b.drop(red,s*.09,u,s/2,u,d);for(const u of [-p,0,p])b.drop(red,s*.09,s/2,u,u,d)}
  die(-.03,0,0,.056,.35);die(-.024,.056,-.004,.046,-.3);b.turned('#2f7c80',[[0,0],[.024,0],[.025,.008],[.013,.02],[.009,.052],[.016,.058],[0,.06]],.04,0,.008,g,18);b.ball('#2f7c80',.017,.04,.071,.008,g)},
 (b,g)=>{b.turned('#b96a3a',[[0,0],[.046,0],[.05,.006],[.05,.054],[.053,.058],[.047,.058],[.046,.05],[0,.05]],0,0,0,g);b.disk('#e8a44a',.046,.003,0,.05,0,g);for(const s of [-1,1])b.put(new T.TorusGeometry(.012,.004,6,12),brass,s*.056,.042,0,g)
  const l=group(g,.004,.078,-.012);l.rotation.z=.3;b.disk('#c97a45',.05,.006,0,0,0,l,.044);b.ball(ink,.008,0,.01,0,l);for(const [x,y,r] of [[-.036,.082,.011],[-.044,.1,.009],[-.034,.114,.006]])b.ball('#eef3fb',r,x,y,.01,g)},
 (b,g)=>{const say=(c,dot,x,y,z,w,h,s)=>{const p=[];for(let k=0;k<20;k++){const a=k*tau/20;p.push([Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6*w,Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6*h])}b.plate(c,p,.012,x,y,z,g);b.plate(c,[[s*.012,-h*.8],[s*.036,-h*.8],[s*.042,-h-.02]],.012,x,y,z,g);for(const k of [-1,0,1])b.drop(dot,.0055,x+k*.017,y,z+.013,g)}
  say(ivory,ink,-.018,.092,-.014,.044,.027,-1);say(red,ivory,.02,.045,.01,.042,.025,1)},
 (b,g)=>{const m=group(g,0,.062,0);m.rotation.set(-.16,.25,0);b.box(blue,.092,.122,.006,0,0,.013,m);b.box(blue,.092,.122,.006,0,0,-.013,m);b.box(blue,.006,.122,.03,-.046,0,0,m);b.box(ivory,.084,.112,.021,.001,0,0,m);b.box(ivory,.056,.03,.003,.003,.028,.017,m)
  const w=b.put(new T.TorusGeometry(.014,.006,6,16),gold,.003,-.02,.017,m);for(let k=0;k<6;k++)b.drop(gold,.005,.003+Math.cos(k*tau/6)*.021,-.02+Math.sin(k*tau/6)*.021,.017,m);w.scale.z=.6},
 (b,g)=>{for(let k=0;k<3;k++)b.box(k%2?'#b0a284':'#c4b798',.1,.01,.066,-.008,.006+k*.011,(k-1)*.002,g).rotation.y=k*.07;b.box(ink,.07,.002,.009,-.01,.034,-.018,g);for(let k=0;k<4;k++)b.box('#6f675c',.07,.0015,.003,-.01,.034,-.003+k*.009,g)
  const m=group(g,.022,.074,.006);m.rotation.z=.5;b.put(new T.TorusGeometry(.03,.005,8,24),brass,0,.016,0,m);const q=b.disk('#bcd7ea',.028,.003,0,.016,0,m);q.rotation.x=Math.PI/2;b.rod(wood,vec(0,-.018,0),vec(0,-.062,0),.0065,m)},
 (b,g)=>{const p=group(g,-.018,.056,-.022);p.rotation.x=-.14;b.box(ivory,.08,.11,.004,0,0,0,p);for(let k=0;k<5;k++){b.box('#6f675c',.036,.003,.002,-.014,.036-k*.018,.003,p);b.box(k>3?red:'#6f675c',.013,.003,.002,.026,.036-k*.018,.003,p)}
  ;[[.034,.012,5],[.004,.026,3],[.048,.034,2]].forEach(([x,z,n],c)=>{for(let k=0;k<n;k++)b.disk(k%2?'#cf9a3a':gold,.0165,.0065,x+(k*7%3-1)*.0015,.004+k*.0072,z,g)})},
 (b,g)=>{const m=group(g,-.004,.012,0);m.rotation.z=-.13;b.rod('#c9a878',vec(-.012,-.01,0),vec(-.012,.075,0),.0035,m);b.disk(red,.02,.066,0,.082,0,m);for(const y of [.06,.082,.104])b.disk(ivory,.0206,.007,0,y,0,m);b.spire(gold,.026,.04,0,.114,0,14,m);b.thread(ivory,[vec(0,.05,.004),vec(.012,.038,.008),vec(.01,.026,.006)],.002,m)
  for(const [x,y,s] of [[-.05,.1,.011],[.05,.066,.009],[-.044,.045,.007]])for(const r of [0,1,2]){const q=b.box(gold,s*2,s*.35,s*.35,x,y,.004,g);q.rotation.z=r*Math.PI/3}},
 (b,g)=>{const m=group(g,0,.055,0);m.rotation.x=-.13;b.box(wood,.104,.104,.01,0,0,-.004,m);b.box('#c4b492',.09,.09,.004,0,0,.003,m);b.box('#a98860',.074,.068,.003,0,.006,.005,m);b.box('#8a6b48',.074,.02,.003,0,-.018,.0056,m);for(const [x,h] of [[-.018,.034],[.002,.04],[.02,.026]]){b.box('#4b3524',.014,h*.7,.003,x,-.02+h*.35,.008,m);b.ball('#e3c79c',.0062,x,-.013+h*.8,.008,m).scale.z=.003}b.rod(wood,vec(0,.03,-.01),vec(0,-.05,-.045),.004,m)},
 (b,g)=>{const m=group(g,-.006,.041,0);m.rotation.x=-.16;b.box(ivory,.11,.074,.007,0,0,0,m);b.plate('#e4d3b0',[[-.055,.037],[.055,.037],[0,-.008]],.003,0,0,.0035,m);const w=b.disk(red,.011,.005,0,-.004,.008,m);w.rotation.x=Math.PI/2
  const p=group(g,.05,0,.022);p.rotation.z=-.32;b.rod(blue,vec(0,.014,0),vec(0,.098,0),.0062,p);b.rod(gold,vec(0,.066,0),vec(0,.071,0),.0072,p);const n=b.spire(gold,.006,.015,0,0,0,8,p);n.rotation.x=Math.PI;n.position.y=.008},
 (b,g)=>{b.rod(wood,vec(0,0,0),vec(0,.14,0),.006,g);b.ball('#f3f7ff',.03,0,.002,0,g).scale.y=.011;const arrow=(c,y,s,r)=>{const m=b.plate(c,[[-.03,-.0125],[.034,-.0125],[.052,0],[.034,.0125],[-.03,.0125]],.008,0,y,.004,g);m.rotation.y=s>0?r:Math.PI-r;if(s<0)m.position.z=.012;return m};arrow(red,.115,1,.12);arrow('#2f7c80',.083,-1,.12);arrow(ivory,.052,1,-.2)},
 (b,g)=>{const m=group(g,-.02,.062,0);m.rotation.set(-.12,.12,0);b.box(ink,.062,.12,.01,0,0,0,m);b.box(hot('#ffd79a',.95),.053,.1,.003,0,.001,.005,m);for(let k=0;k<3;k++)b.box(['#b3262e','#2b4675','#b3262e'][k],[.026,.034,.018][k],.012,.002,[-.008,-.004,-.012][k],.03-k*.026,.0075,m)
  const c=group(g,.034,.036,.012);c.rotation.set(-.2,-.25,.05);b.box(ivory,.05,.07,.003,0,0,0,c);for(let k=0;k<4;k++)b.box(k?'#6f675c':red,.034,.003,.002,0,.022-k*.013,.002,c)},
 (b,g)=>{mug(b,g,-.03,red,2.6);mug(b,g,.032,'#c9bb9c',.4)}
]
function wrapped(b,g,i){
 const [p0,r0,w0,h0]=PAPER[i],paper=pale[p0]||p0,ribbon=pale[r0]||r0,w=w0*S,h=h0*S,d=.074
 b.box(paper,w,h,d,0,h/2,0,g);b.box(ribbon,w*.13,h+.002,d+.002,0,h/2,0,g);if(i%2)b.box(ribbon,w+.002,h*.13,d+.002,0,h*.55,0,g)
 for(const s of [-1,1]){const l=b.put(new T.TorusGeometry(.0135,.0045,5,14),ribbon,s*.0155,h+.009,0,g);l.scale.set(1.15,.8,1);l.rotation.z=s*.35}b.ball(ribbon,.007,0,h+.006,0,g)
 return h
}
// The parcels stand along the front of the mantelpiece, tucked into the garland.
export function twelve(scene,lights,{opened,today}){
 const root=group(scene,0,1.578,-1.785),k=kit(root,212),still=group(root),days=[]
 let glow=-1,beam=-1,mine=null
 for(let i=0;i<12;i++){
  const x=(i-5.5)*.159,open=opened.has(i),now=i===today&&!open,g=now?live(root,x,0,0):group(still,x,0,0);let h=.12
  g.rotation.y=[.1,-.16,.07,.14,-.08,.18,-.12,.06,.16,-.1,.12,-.06][i]
  if(open)THINGS[i](k,g);else h=wrapped(k,g,i)
  if(now){fuse(g);mine=g;glow=lights.add(x,1.578+h*.6,-1.845,.66,'#ffc765',{flicker:.05,core:.02});beam=lights.add(x,1.578+h*.55,-1.73,.52,'#ffc765',{flicker:.05,core:.02})}
  days.push({i,open,now,w:vec(x,1.578+h/2,-1.76)})
 }
 fuse(still);shade(root)
 return {days,update(t,calm){if(!mine)return;const s=(calm?.8:.75+.25*Math.sin(t*1.7))*([1,4,11].includes(today)?.72:1);lights.set(glow,s*1.5);lights.set(beam,s*1.05);if(!calm){mine.position.y=.004*Math.max(0,Math.sin(t*1.7));mine.rotation.z=.03*Math.sin(t*11)*Math.max(0,Math.sin(t*.8)-.93)/.07}}}
}

// Up to four of Dad's newest photographs, in frames on the log wall. An empty album leaves the wall as it was.
const PLACES=[[1.215,2.79,.31,-.02],[1.2,2.415,.27,.025],[-1.19,2.74,.29,.02],[1.225,3.13,.23,-.015]],LOGS=-2.5
export function gallery(scene){
 const root=group(scene),frames=[],sides=['#6b4122','#8d6a34','#5a3320','#7a5030'].map(c=>std(c,{roughness:.55})),mat=std('#f4ead4',{roughness:.9}),cube=new T.BoxGeometry(),flat=new T.PlaneGeometry()
 let turn=0
 async function hang(list){
  const mine=++turn,ready=await Promise.all(list.slice(0,PLACES.length).map(async q=>{
   try{const img=await createImageBitmap(new Blob([q.small],{type:'image/jpeg'})),map=paint(img.width,img.height,(g,w,h)=>g.drawImage(img,0,0,w,h));img.close?.();return {q,map}}catch{return null}}))
  if(mine!==turn){ready.forEach(r=>r?.map.dispose());return}
  for(const f of frames){root.remove(f.g);f.map.dispose();f.pic.dispose()}
  const before=new Set(frames.map(f=>f.q.id)),first=!frames.length;frames.length=0
  ready.filter(Boolean).forEach(({q,map},k)=>{
   const [x,y,s,tilt]=PLACES[k],g=live(root,x,y,LOGS);g.rotation.z=tilt
   const add=(geo,m,w,h,d,z)=>{const o=new T.Mesh(geo,m);o.scale.set(w,h,d);o.position.z=z;g.add(o);return o},b=s*.085
   for(const e of [-1,1]){add(cube,sides[k],s,b,.034,.004).position.y=e*(s-b)/2;add(cube,sides[k],b,s,.034,.004).position.x=e*(s-b)/2}
   add(cube,mat,s-b,s-b,.012,-.002)
   const pic=std('#fff',{map,emissiveMap:map,emissive:'#fff',emissiveIntensity:.16,roughness:.6});add(flat,pic,s*.72,s*.72,1,.006)
   shade(g);frames.push({q,g,map,pic,tilt,s,w:vec(x,y,LOGS+.03),bump:first||before.has(q.id)?-9:null})
  })
 }
 return {frames,hang,update(t,calm){for(const f of frames){f.bump??=t;const s=t-f.bump;f.g.rotation.z=f.tilt+(calm||s>3?0:.16*Math.sin(s*7)*Math.exp(-s*1.5))}}}
}
