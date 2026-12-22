import {T,tau,vec,kit,group,live,hot,shade} from './home-kit.js'
import {fuse} from './scenery.js'

// Twelve keepsakes, one from every stop. Each fits in a nook about 38 by 45 centimetres and
// stands on y=0, facing the room. The words about them are in home-words.js.
const white='#f4f1ea',snow='#f3f7ff',red='#c8323a',ink='#241f2c',gold='#e6b04a',fir='#1f6a4c'
export const makers=[
 // A white roof to walk on, and somebody stripy with skis.
 (b,g)=>{
  b.plate('#dfe7f2',[[-.16,0],[.16,0],[.16,.16],[.03,.16]],.16,0,.02,-.09);b.plate(white,[[-.17,0],[-.13,0],[.05,.17],[.17,.17],[.17,.19],[.03,.19]],.19,0,.02,-.1)
  b.box(hot('#ffc05c',1.1),.09,.09,.01,.105,.1,.075);for(let k=0;k<4;k++)b.box(white,.005,.1,.006,.07+k*.024,.1,.083);b.box('#cfdaea',.13,.09,.1,.09,.25,-.03);b.box('#3e6e96',.34,.02,.22,0,.01,0)
  const t=group(g,-.045,.135,.05);t.rotation.z=.72;t.scale.setScalar(1.25);const o='#f0912e',k=(...a)=>b.ball(...a,t);k(o,.036,0,.055,0).scale.y=.045;k(o,.03,.012,.115,.004);k('#fff1da',.016,.03,.106,.012);for(const s of [-1,1]){k(o,.01,.004,.142,s*.018);b.drop(ink,.005,.036,.122,.012+s*.011,t);b.box(ink,.13,.006,.014,.01,.004,s*.02,t)}
  for(let j=0;j<3;j++)b.box(ink,.052,.006,.05,0,.04+j*.016,0,t).rotation.z=.1;b.thread(o,[vec(-.03,.04,0),vec(-.07,.06,0),vec(-.075,.11,0)],.007,t);b.thread(red,[vec(-.005,.088,0),vec(-.05,.1,.01),vec(-.08,.092,.012)],.009,t)
 },
 // Two red gates on an old bridge, with a green spire behind.
 (b,g)=>{
  b.box('#6f8f9c',.35,.02,.22,0,.01,0);b.box('#8a969b',.12,.17,.08,0,.1,-.075);for(const s of [-1,1]){b.box('#9aa5a8',.055,.21,.07,s*.075,.12,-.07);b.spire('#3b8f78',.045,.1,s*.075,.225,-.07)}b.spire('#3b8f78',.055,.2,0,.19,-.075);b.drop(gold,.009,0,.395,-.075)
  const w=b.put(new T.TorusGeometry(.024,.006,6,16),'#f6e2b0',0,.13,-.032);b.disk(hot('#ffcf7a',1.2),.02,.006,0,.13,-.034).rotation.x=Math.PI/2
  b.box('#a5744d',.13,.018,.24,0,.045,.02);for(const z of [.03,.105]){for(const s of [-1,1]){b.box(red,.018,.2,.02,s*.075,.13,z);b.box(red,.012,.09,.012,s*.1,.085,z).rotation.z=s*.4}b.box(red,.2,.02,.022,0,.225,z);b.box(red,.17,.013,.018,0,.19,z);b.slab?.(red,[vec(-.115,.24,z-.02),vec(.115,.24,z-.02),vec(.115,.24,z+.02),vec(-.115,.24,z+.02)],.01);b.spire(red,.022,.04,0,.24,z)}
 },
 // Gingerbread gables, one of them nibbled.
 (b,g)=>{
  b.box('#8b5a36',.35,.02,.18,0,.01,0);const ginger=['#b8702f','#c98339','#a9622a']
  for(let k=0;k<3;k++){const x=(k-1)*.105,h=.2+(k%2)*.035;b.plate(ginger[k],k===2?[[-.05,0],[.05,0],[.05,h-.07],[.038,h-.055],[.04,h-.03],[.022,h-.022],[.018,h],[0,h+.058],[-.05,h]]:[[-.05,0],[.05,0],[.05,h],[0,h+.06],[-.05,h]],.1,x,.02,-.05)
   for(const s of [-1,1]){if(k===2&&s>0)continue;const m=b.box('#fff6ea',.078,.012,.115,x+s*.026,.02+h+.036,0);m.rotation.z=-s*.87}
   for(let j=0;j<3;j++)for(const s of [-1,1]){if(k===2&&j===2&&s>0)continue;b.box('#fff6ea',.03,.036,.006,x+s*.022,.065+j*.055,.052);b.box(hot('#ffbe5c',1),.02,.026,.008,x+s*.022,.065+j*.055,.053)}
   for(let j=0;j<4;j++)b.drop(['#e2506a','#fff6ea','#3f9f83'][(j+k)%3],.007,x-.036+j*.024,.03,.055)}
  const m=group(g,.135,.02,.075);b.ball('#8d8791',.02,0,.016,0,m).scale.set(.026,.018,.018);b.ball('#8d8791',.013,.022,.024,0,m);for(const s of [-1,1])b.drop('#d6a4a4',.007,.017,.037,s*.009,m);b.thread('#d6a4a4',[vec(-.02,.01,0),vec(-.045,.006,.008),vec(-.06,.014,0)],.0025,m)
 },
 // The leaping stag with his Christmas nose.
 (b,g)=>{
  b.disk('#5b3b2a',.13,.03,0,.015,0);const w='#e8c27a';const line=(...p)=>b.thread(w,p,.0085);const V=(x,y,z=0)=>vec(x,y,z)
  const o=b.ball(w,1,-.02,.19,0);o.scale.set(.085,.042,.036);b.rod(w,V(.04,.2),V(.09,.27),.02);const h=b.ball(w,1,.112,.285,0);h.scale.set(.04,.024,.022)
  line(V(.04,.17,.018),V(.09,.15,.018),V(.12,.115,.018));line(V(.045,.17,-.018),V(.11,.17,-.018),V(.145,.14,-.018));line(V(-.08,.18,.018),V(-.12,.13,.018),V(-.135,.03,.018));line(V(-.07,.17,-.018),V(-.09,.11,-.018),V(-.11,.03,-.018));b.rod('#8a5c34',V(-.015,.03),V(-.015,.16),.006)
  for(const s of [-1,1]){line(V(.098,.3,s*.01),V(.075,.35,s*.035),V(.085,.4,s*.05));for(const [x,y,z] of [[.083,.335,.026],[.077,.365,.04]])line(V(x,y,s*z),V(x+.035,y+.025,s*(z+.012)),V(x+.045,y+.045,s*(z+.014)));b.drop(ink,.005,.118,.292,s*.02)}
  b.ball(hot('#ff3a32',1.9),.0155,.153,.283,0);b.ball(white,.013,-.108,.205,0);b.put(new T.TorusGeometry(.024,.006,6,14),red,.075,.25,0).rotation.set(0,Math.PI/2,.0)
  for(let k=0;k<3;k++)b.pine((k-1)*.09,-.06,.09+k%2*.05,.03)
 },
 // A flying saucer that never left.
 (b,g)=>{
  b.disk('#4d7a5c',.13,.025,0,.012,0);for(let k=0;k<3;k++){const a=k*tau/3+.5;b.thread(white,[vec(Math.sin(a)*.075,.02,Math.cos(a)*.075),vec(Math.sin(a)*.018,.15,Math.cos(a)*.018),vec(Math.sin(a)*.032,.285,Math.cos(a)*.032)],.0085)}b.disk('#d9d3c6',.012,.27,0,.15,0)
  b.turned('#f0a23a',[[0,.27],[.05,.28],[.125,.302],[.13,.309],[.07,.316],[0,.318]],0,0,0);b.disk(hot('#ffd98c',1.3),.062,.024,0,.327,0);b.turned(white,[[.085,.338],[.088,.344],[.03,.365],[0,.368]],0,0,0);b.disk(white,.004,.075,0,.4,0);b.drop(hot('#ff5a4a',1.6),.008,0,.44,0)
  for(let k=0;k<14;k++){const a=k*tau/14;b.drop(hot('#ffe6a6',1.5),.0055,Math.sin(a)*.128,.305,Math.cos(a)*.128)}for(let k=0;k<4;k++)b.pine(.09*Math.cos(k*1.7),.09*Math.sin(k*1.7),.1,.025)
 },
 // Straw, red ribbon and enormous horns.
 (b,g)=>{
  const s='#e8bd5c',s2='#d3a040',V=(x,y,z=0)=>vec(x,y,z),band=(x,y,z,r,q)=>{const m=b.put(new T.TorusGeometry(r,.0065,6,16),red,x,y,z);m.quaternion.setFromUnitVectors(vec(0,0,1),q.normalize());return m}
  for(const x of [-.075,.075])for(const z of [-.032,.032]){b.rod(s2,V(x*1.05,0,z*1.1),V(x,.15,z),.0165);band(x*1.03,.05,z*1.06,.017,V(0,1));band(x,.11,z,.017,V(0,1))}
  b.rod(s,V(-.115,.175),V(.115,.18),.044);for(const x of [-.085,-.03,.03,.085])band(x,.177,0,.0445,V(1,.02));b.rod(s,V(.085,.19),V(.135,.285),.032);band(.112,.24,0,.0335,V(.5,1));b.rod(s,V(.12,.292),V(.2,.268),.024);band(.17,.277,0,.0245,V(1,-.3))
  b.rod(s2,V(.185,.262),V(.18,.215),.009);b.rod(s2,V(-.115,.19),V(-.14,.245),.012)
  for(const z of [-1,1]){b.thread(s,[V(.125,.305,z*.013),V(.115,.365,z*.024),V(.06,.405,z*.034),V(-.01,.395,z*.042),V(-.045,.345,z*.045)],.0095);for(const [x,y] of [[.118,.35],[.07,.402],[.005,.4]])band(x,y,z*(x>.1?.02:.034),.0105,V(x>.1?.1:-1,x>.1?1:.1));b.drop(ink,.006,.15,.3,z*.021)}
  for(let k=0;k<20;k++)b.ball(snow,.03,-.15+k*.016,0,.03*Math.sin(k*2)).scale.y=.01
 },
 // The clock on the roof and twelve grapes.
 (b,g)=>{
  b.box('#d6a78a',.32,.02,.2,0,.01,0);b.box('#c24b38',.26,.15,.11,0,.095,-.03);for(let k=0;k<5;k++){b.box('#f2dfc0',.032,.05,.01,(k-2)*.05,.125,.028);b.box(hot('#ffbe62',1),.02,.036,.01,(k-2)*.05,.123,.031);b.box('#5b2a2a',.03,.05,.012,(k-2)*.05,.047,.028)}b.box('#f2dfc0',.28,.012,.125,0,.175,-.03)
  b.box('#f2dfc0',.09,.12,.085,0,.24,-.03);const f=b.disk('#fffaf0',.034,.012,0,.245,.016);f.rotation.x=Math.PI/2;b.put(new T.TorusGeometry(.035,.005,6,24),gold,0,.245,.02);b.box(ink,.005,.026,.004,0,.257,.026);b.box(ink,.005,.02,.004,.004,.254,.026).rotation.z=-.35
  b.spire('#4b5676',.07,.07,0,.3,-.03);b.disk(gold,.0035,.08,0,.39,-.03);b.ball(gold,.014,0,.42,-.03)
  const v=group(g,.115,.02,.065);for(let k=0;k<12;k++){const y=k<1?0:k<4?1:k<8?2:3;b.ball(k%2?'#8fbf4b':'#a6d05c',.0165,[0,-.014,.014,0,-.022,-.006,.01,.024,-.03,-.01,.012,.03][k],.018+y*.024,[0,0,0,.014,0,.016,.014,0,0,.014,.014,0][k],v)}b.rod('#6b4a2a',vec(0,.09,0),vec(.01,.135,0),.0045,v);const l=b.ball('#4f8a3a',1,.026,.112,0,v);l.scale.set(.025,.004,.018)
 },
 // A church in the shape of a cross, cut from a single rock.
 (b,g)=>{
  const c='#b5563f',d='#8d3f30',cross=[[-.035,-.1],[.035,-.1],[.035,-.035],[.1,-.035],[.1,.035],[.035,.035],[.035,.1],[-.035,.1],[-.035,.035],[-.1,.035],[-.1,-.035],[-.035,-.035]]
  b.disk('#9a4a38',.165,.05,0,.025,0,undefined,.15);b.disk(d,.135,.006,0,.052,0);const lay=(s,h,y,t)=>{const m=b.plate(t,cross.map(([x,z])=>[x*s,z*s]),h,0,y,0);m.rotation.x=-Math.PI/2;m.rotation.z=.32;return m}
  lay(1.12,.03,.05,d);lay(1,.23,.075,c);lay(1.07,.012,.15,d);lay(1.07,.012,.225,d);lay(1.06,.016,.3,'#c96a50');lay(.72,.006,.317,d);lay(.52,.008,.321,'#c96a50');lay(.3,.01,.326,d)
  for(const [x,z] of [[-.02,.09],[.055,.062]])b.box(ink,.022,.03,.008,x,.12,z).rotation.y=.32
  for(let k=0;k<6;k++){const a=-.9+k*.36;b.disk('#fff1d6',.0055,.026,Math.sin(a)*.148,.062,Math.cos(a)*.148);b.drop(hot('#ffc258',1.9),.0068,Math.sin(a)*.148,.084,Math.cos(a)*.148)}
 },
 // A lantern as big as a house, here the size of a saucer.
 (b,g)=>{
  b.box('#6b4326',.2,.022,.1,0,.011,0);for(const s of [-1,1])b.rod('#8a5a30',vec(s*.075,.02,0),vec(s*.05,.14,-.01),.007);const c=group(g,0,.24,0);const D=b.disk('#7c1f4c',.168,.02,0,0,-.008,c);D.rotation.x=Math.PI/2;b.put(new T.TorusGeometry(.168,.009,8,48),gold,0,0,.004,c)
  const petal=(n,r0,r1,w,col,z,o=0)=>{for(let k=0;k<n;k++){const a=(k+o)*tau/n,m=b.put(new T.CircleGeometry(1,14),hot(col[k%col.length],1.15),Math.sin(a)*(r0+r1)/2,Math.cos(a)*(r0+r1)/2,z,c);m.scale.set(w,(r1-r0)/2,1);m.rotation.z=-a}}
  petal(16,.115,.163,.0135,['#ff5a5a','#ffc93f'],.004);petal(12,.068,.118,.0145,['#4fd6b0','#55a8ff'],.0055,.5);petal(8,.022,.074,.0135,['#ff76b8','#ffdf62'],.007);b.disk(hot('#fff0b8',1.5),.022,.01,0,0,.006,c).rotation.x=Math.PI/2
  for(const s of [-1,1])for(let k=0;k<5;k++)b.box(k%2?'#ffc93f':'#ff5a5a',.006,.05,.003,s*(.02+k*.008),-.19,.0,c)
 },
 // White sails cut from one and the same ball.
 (b,g)=>{
  b.box('#2f79a6',.35,.016,.22,0,.008,0);b.box('#b98a6c',.3,.03,.14,0,.03,-.01);b.box('#cda284',.27,.012,.12,0,.05,-.01)
  // Each sail is a curved triangle of the same sphere.
  const sail=(x,z,s,turn)=>{const p=[],ix=[],N=8;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const u=i/N,v=(j/N-.5)*(1-u*.98),a=u*1.18;p.push(Math.sin(a)*Math.cos(v*1.25)*1-.1,Math.sin(u*1.35)*.92+.0,Math.sin(v*1.7)*.62*(1-u*.25))
    if(i<N&&j<N){const o=i*(N+1)+j;ix.push(o,o+N+1,o+1,o+1,o+N+1,o+N+2)}}
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();const m=b.put(q,new T.MeshStandardMaterial({color:'#fbf8f0',side:T.DoubleSide}),x,.052,z);m.scale.setScalar(s);m.rotation.y=turn}
  sail(-.11,-.01,.17,.85);sail(-.035,-.01,.24,.85);sail(.05,-.01,.18,.85);sail(.13,0,.11,2.3)
  b.box(hot('#ffc872',1),.1,.022,.006,-.02,.066,.052);b.ball('#f3933b',.019,.13,.035,.082);for(let k=0;k<3;k++)b.box(snow,.03,.002,.004,-.1+k*.09,.018,.09)
 },
 // A red cabin on its way to the snow.
 (b,g)=>{
  b.box('#4c7a4f',.33,.02,.2,0,.01,0);b.put(new T.ConeGeometry(.15,.33,6),'#7d6a80',.03,.18,-.05).scale.z=.35;b.put(new T.ConeGeometry(.076,.166,6),'#ffd9d2',.03,.264,-.048).scale.z=.37;b.put(new T.ConeGeometry(.1,.22,5),'#6b5b74',-.1,.125,-.05).scale.z=.4;b.put(new T.ConeGeometry(.046,.1,5),'#ffe6de',-.1,.187,-.048).scale.z=.42
  b.rod(ink,vec(-.165,.2,.05),vec(.165,.36,.05),.003);b.rod('#8a8f98',vec(.15,.02,.05),vec(.15,.36,.05),.007);b.rod('#8a8f98',vec(-.155,.02,.05),vec(-.155,.21,.05),.006)
  const c=group(g,-.01,.2,.05);b.rod(ink,vec(0,.075,0),vec(0,.03,0),.004,c);b.box('#d32f36',.1,.085,.07,0,-.012,0,c);b.box('#f4ead8',.104,.01,.074,0,-.03,0,c);b.box('#a8232b',.106,.012,.076,0,.034,0,c);for(const x of [-.028,.028])b.box(hot('#ffcf80',1.15),.036,.034,.074,x,.008,0,c)
  for(let k=0;k<3;k++)b.pine(-.12+k*.12,.075,.07,.02)
 },
 // A dancer carved from a radish.
 (b,g)=>{
  b.disk('#b5733f',.14,.03,0,.015,0,undefined,.15);const r='#d02a55',w='#fff4f0';b.turned(w,[[0,.03],[.082,.034],[.09,.045],[.06,.11],[.03,.165],[0,.17]],0,0,0);b.turned(r,[[.091,.042],[.094,.048],[.082,.07],[.079,.068]],0,0,0);b.turned(r,[[.072,.092],[.0725,.1],[.062,.118],[.06,.115]],0,0,0)
  const o=b.ball(r,1,0,.192,0);o.scale.set(.036,.045,.03);b.ball(w,.031,0,.265,.002);b.ball(r,.032,0,.272,-.006);for(const s of [-1,1]){b.drop(ink,.0045,s*.011,.266,.031);b.thread(w,[vec(s*.03,.205,0),vec(s*.075,.225,.012),vec(s*.1,.275,.01)],.0085);b.drop(w,.0115,s*.1,.28,.01)}b.box(r,.012,.003,.003,0,.252,.032)
  for(let k=0;k<7;k++){const a=(k-3)*.36,m=b.ball(k%2?'#4d9a45':'#72b856',1,Math.sin(a)*.052,.31+Math.cos(a)*.045,-.004);m.scale.set(.014,.05,.007);m.rotation.z=-a}
  for(let k=0;k<5;k++)b.drop(['#ffc93f','#4fb0e0','#ff7a5a'][k%3],.0065,-.03+k*.015,.158,.026)
 }
]
export function shelf(scene,nooks,visited){
 return nooks.map((at,i)=>{
  const root=live(scene,at.x,at.y,at.z),has=visited(i);let halo=null
  if(has){const g=group(root),b=kit(g,60+i);makers[i](b,g);fuse(g);g.scale.setScalar(1.02);shade(g);g.rotation.y=[-.12,.1,-.08,.2,0,.25,0,0,-.05,.12,.1,0][i]}
  // Something stood here, or will: only a ring in the dust.
  else{const m=new T.Mesh(new T.RingGeometry(.075,.095,36),new T.MeshBasicMaterial({color:'#e8d9b8',transparent:true,opacity:.22,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.004;root.add(m)}
  return {i,has,root,home:at.clone(),w:at.clone().add(vec(0,.2,.06)),bump:-9,born:0,update(t,calm){const s=t-this.bump;root.rotation.y=calm||s>1.6?0:tauEase(s/1.6);root.position.y=at.y+(calm||s>1.6?0:.05*Math.sin(Math.PI*s/1.6));root.position.z=at.z+(calm||s>1.6?0:.12*Math.sin(Math.PI*s/1.6))
   if(this.born){const f=(t-this.born)/.6;root.scale.setScalar(calm||f>1?1:Math.max(.001,f<0?0:1-(1-f)**3*Math.cos(f*9)))}}}
 })
}
const tauEase=k=>{const s=k*k*(3-2*k);return s*tau}
