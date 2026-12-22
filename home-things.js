import {T,tau,vec,dice,kit,group,live,hot,std,brass,paint,shade,blob,mix,smooth} from './home-kit.js'
import {fuse} from './scenery.js'
import {BACK,WIN,MANTEL,roofAt,W} from './home-room.js'
import {pineGeo} from './snowcraft.js'

// The small things of the room: letters, candles, radio, biscuits, the snow globe, the clock and the parcel.
const serif='Georgia,serif'
// ---- the snow globe on the table. One cabin lights up for every guide met inside it. ----
export function littleGlobe(scene,at,met,{reduce,lights}){
 const root=group(scene,at.x,at.y,at.z),still=live(root),b=kit(still,71),y=.27,R=.185
 b.turned('#5b3020',[[0,0],[.185,0],[.19,.015],[.178,.03],[.165,.075],[.15,.1],[.145,.115],[0,.115]],0,0,0,undefined,40)
 for(const [r,h] of [[.176,.034],[.15,.106]]){const m=b.put(new T.TorusGeometry(r,.0055,8,48),brass,0,h,0);m.rotation.x=Math.PI/2}
 b.turned('#f2f6ff',[[0,.175],[.08,.172],[.135,.162],[.155,.15],[.14,.125],[0,.12]],0,0,0,undefined,36)
 for(let k=0;k<6;k++){const a=k*tau/6+.5,x=Math.sin(a)*.098,z=Math.cos(a)*.098,g=group(still,x,.168,z);g.rotation.y=a;const on=met.has(k);b.box(['#a35d3f','#b8794e','#8e4c38'][k%3],.046,.032,.038,0,.014,0,g);for(const s of [-1,1]){const m=b.box('#f6f9ff',.034,.007,.05,s*.0125,.038,0,g);m.rotation.z=-s*.72}b.box(on?hot('#ffc25a',1.7):'#2a2638',.013,.014,.003,-.009,.017,.0195,g);b.box(on?hot('#ffc25a',1.7):'#2a2638',.013,.014,.003,.011,.017,.0195,g)
  if(on)lights.add(at.x+x*1.25,at.y+.187,at.z+z*1.25,.075,'#ffb14a',{core:.05,flicker:.2})}
 for(let k=0;k<4;k++){const m=b.put(new T.ConeGeometry(.045-k*.009,.045,9),'#22704c',0,.2+k*.024,0)}b.drop(hot('#ffe08a',1.8),.009,0,.305,0)
 for(const [a,r,h] of [[0,.13,.05],[1.1,.135,.045],[2.05,.13,.05],[3.2,.13,.055],[4.2,.135,.045],[5.3,.13,.05]]){const m=b.put(pineGeo,new T.MeshStandardMaterial({vertexColors:true}),Math.sin(a)*r,.155,Math.cos(a)*r);m.scale.setScalar(h)}
 fuse(still);shade(still)
 const glass=new T.Mesh(new T.SphereGeometry(R,40,28),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n,e;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
  fragmentShader:'varying vec3 n,e;void main(){float r=pow(1.-max(0.,dot(n,e)),2.6);vec3 h=reflect(-e,n);float s=smoothstep(.93,.97,dot(h,normalize(vec3(-.5,.62,.55))))*.75+smoothstep(.95,.99,dot(h,normalize(vec3(.6,.1,.4))))*.35;gl_FragColor=vec4(mix(vec3(.6,.76,1.),vec3(1.,.93,.78),s),min(.85,r*.62+s+.035));}'}));glass.position.y=y;glass.renderOrder=3;root.add(glass)
 const N=150,r=dice(6),pos=new Float32Array(N*3),fly=Array.from({length:N},()=>({a:r()*tau,r:Math.sqrt(r())*.15,h:r(),v:.02+r()*.03,s:r()})),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3))
 const flakes=new T.Points(g,new T.PointsMaterial({color:'#ffffff',size:.0075,transparent:true,opacity:.9,depthWrite:false}));flakes.renderOrder=2;flakes.frustumCulled=false;root.add(flakes);let stir=.25
 blob(root,0,.006,0,.6,.56,.6)
 return {root,w:vec(at.x,at.y+.24,at.z),shake(){stir=1},update(t,dt){stir=Math.max(.22,stir-dt*.16);const d=reduce?0:dt;fly.forEach((e,k)=>{e.a+=d*stir*(1.5+e.s*3);e.h+=d*(stir>.4?(e.s-.35)*stir*1.6:-e.v*1.6);if(e.h<0)e.h=stir>.4?.02:1;if(e.h>1)e.h=.98;const y0=.17+e.h*.265,m=Math.sqrt(Math.max(0,R*R*.9-(y0-y)**2)),q=Math.min(e.r,m);pos[k*3]=Math.sin(e.a)*q;pos[k*3+1]=y0;pos[k*3+2]=Math.cos(e.a)*q});g.attributes.position.needsUpdate=true;root.rotation.z=reduce||stir<.55?0:.05*Math.sin(t*24)*(stir-.5)}}
}
// ---- three letters under the mantelpiece ----
export function letters(scene,found){
 const front=(open)=>paint(384,256,(g,w,h)=>{g.fillStyle=open?'#fff6e2':'#ecdcba';g.fillRect(0,0,w,h);g.strokeStyle='#b58b58';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6);g.lineWidth=3
  g.beginPath();g.moveTo(6,h-6);g.lineTo(w*.4,h*.48);g.moveTo(w-6,h-6);g.lineTo(w*.6,h*.48);g.stroke()
  if(open){g.fillStyle='#7a2430';g.font='italic 46px '+serif;g.textAlign='center';g.fillText('For Dad',w/2,h*.76)}else{g.fillStyle='#e2cfa6';g.beginPath();g.moveTo(5,5);g.lineTo(w/2,h*.62);g.lineTo(w-5,5);g.closePath();g.fill();g.stroke()}})
 const maps=[front(false),front(true)]
 return [0,1,2].map(i=>{
  const root=live(scene,(i-1)*.44,MANTEL-.055,-1.735),k=kit(root,i+4),open=found.has(i),g=group(root,0,0,0)
  const paper=new T.Mesh(new T.PlaneGeometry(.29,.193),std('#beb39e',{map:maps[+open],roughness:.95,side:T.DoubleSide}));paper.position.set(0,-.235,0);g.add(paper);paper.castShadow=paper.receiveShadow=true
  k.rod('#b8323a',vec(-.1,-.142,.002),vec(0,-.0,.002),.0035,g);k.rod('#b8323a',vec(.1,-.142,.002),vec(0,-.0,.002),.0035,g)
  if(open){const s=new T.Shape();s.moveTo(-.145,0);s.lineTo(0,.095);s.lineTo(.145,0);const f=new T.Mesh(new T.ShapeGeometry(s),std('#ead9b2',{side:T.DoubleSide}));f.position.set(0,-.139,-.004);g.add(f);k.box('#fffdf6',.23,.07,.002,0,-.128,-.002,g);for(let j=0;j<2;j++)k.box('#8a94b8',.15,.004,.003,0,-.112-j*.016,-.0015,g)}
  else{const s=k.disk('#b3202e',.032,.012,0,-.222,.006,g);s.rotation.x=Math.PI/2;for(const d of [-1,1]){const o=k.ball('#d8505a',.0105,d*.0065,-.219,.013,g);o.scale.z=.004}const v=k.put(new T.ConeGeometry(.0145,.018,4),'#d8505a',0,-.231,.013,g);v.rotation.set(Math.PI,Math.PI/4,0);v.scale.z=.25}
  g.rotation.z=(i-1)*-.035
  return {i,open,root,w:vec((i-1)*.44,MANTEL-.29,-1.72),bump:-9,update(t,calm){const s=t-this.bump;root.rotation.x=calm?0:.012*Math.sin(t*1.3+i)+(s<2.5?.3*Math.sin(s*9)*Math.exp(-s*1.9):0)}}
 })
}
// ---- candles: four for Advent in the window, two on the mantelpiece ----
export function candles(scene,lights,lit){
 const still=group(scene),b=kit(still,14),list=[],x0=WIN.x,y=WIN.y0-.02,z=BACK+.25
 b.box('#7b4526',.66,.03,.085,x0,y+.015,z);for(let k=0;k<4;k++){const x=x0-.24+k*.16;b.disk(brass,.034,.012,x,y+.036,z,undefined,.04);list.push([x,y+.042,z,.15-(3-k)*.0+(k-3)*-.014,'#f3ead6'])}
 for(let k=0;k<16;k++){const m=b.put(new T.ConeGeometry(.018,.06,5),k%2?'#27694a':'#1c5239',x0-.31+k*.0415,y+.036,z+.045*(k%2?1:-1));m.rotation.set(k%2?1.1:-1.1,k,(k%3-1)*.8);if(k%3===0)b.drop('#d5303a',.009,x0-.31+k*.0415,y+.05,z+.05)}
 for(const x of [-1.05,1.05]){const g=[x,MANTEL+.08,-2.03];b.turned(brass,[[0,0],[.055,0],[.058,.008],[.02,.022],[.011,.05],[.019,.075],[.011,.1],[.013,.14],[.032,.155],[.034,.162],[0,.162]],...g);list.push([x,MANTEL+.242,-2.03,.2,'#b3282f'])}
 list.forEach(([x,y,z,h,c])=>{b.disk(c,.0165,h,x,y+h/2,z);b.box('#2a2220',.003,.014,.003,x,y+h+.006,z)})
 fuse(still);shade(still)
 // Little flames, shaped like drops.
 const flame=new T.SphereGeometry(1,10,8);{const p=flame.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k);if(y>0){p.setX(k,p.getX(k)*(1-y*.75));p.setZ(k,p.getZ(k)*(1-y*.75))}}}
 const flames=list.map(([x,y,z,h],i)=>{const m=new T.Mesh(flame,hot('#ffc766',1.9));m.position.set(x,y+h+.026,z);scene.add(m);return {m,i:lights.add(x,y+h+.03,z+.01,.36,'#ff9f3c',{flicker:.22,power:0,core:.02}),on:lit(i)?1:0,k:0,wait:0}})
 return {flames,w:vec(x0,y+.16,z),w2:[vec(-1.05,MANTEL+.35,-2),vec(1.05,MANTEL+.35,-2)],
  all(v,from=0,to=flames.length){for(let i=from;i<to;i++){flames[i].on=v?1:0;flames[i].wait=(i-from)*.22}},
  update(t,dt,calm){flames.forEach((f,i)=>{f.wait-=dt;if(f.wait<=0||calm)f.k=calm?f.on:mix(f.k,f.on,1-Math.exp(-dt*7));const w=calm?1:1+.12*Math.sin(t*9+i*2)+.07*Math.sin(t*17+i);f.m.visible=f.k>.03;f.m.scale.set(.0085*f.k,.026*f.k*w,.0085*f.k);f.m.rotation.z=calm?0:.09*Math.sin(t*3+i*1.7);lights.set(f.i,f.k)})}}
}
// ---- the paper star that every window here has in December ----
export function paperStar(scene,lights){
 const root=live(scene,WIN.x,WIN.y1-.34,BACK+.2),mat=std('#d8402f',{emissive:'#ff5a26',emissiveIntensity:1.05,roughness:.9,flatShading:true}),p=[],N=7
 for(let k=0;k<N;k++){const a=k*tau/N,b=a+tau/N/2,c=a-tau/N/2,o=[Math.sin(a)*.15,Math.cos(a)*.15,0],l=[Math.sin(b)*.062,Math.cos(b)*.062,0],r=[Math.sin(c)*.062,Math.cos(c)*.062,0],q=[Math.sin(a)*.05,Math.cos(a)*.05,.03],m=[0,0,.045];p.push(...o,...l,...q,...o,...q,...r,...q,...l,...m,...q,...m,...r)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();mat.side=T.DoubleSide;root.add(new T.Mesh(g,mat));kit(root,1).rod('#2b2320',vec(0,.05,0),vec(0,.36,0),.003);lights.add(WIN.x,WIN.y1-.34,BACK+.27,.72,'#ff6a34',{flicker:.03,core:.01,power:.75})
 return {update(t,calm){root.rotation.y=calm?0:.22*Math.sin(t*.5)}}
}
// ---- a wooden radio with a warm dial ----
export function radio(scene,at){
 const root=live(scene,at.x+.2,at.y,at.z-.02),still=live(root),b=kit(still,15);b.box('#8a4d2a',.36,.215,.15,0,.12,0);b.box('#a5633a',.375,.018,.16,0,.232,0);for(const s of [-1,1])b.box('#4e2a18',.03,.014,.12,s*.14,.007,0);b.box('#5b321d',.33,.185,.01,0,.12,.072)
 b.box('#d9bd8a',.17,.15,.008,-.07,.122,.078);for(let k=0;k<8;k++)b.box('#a88655',.004,.15,.004,-.145+k*.0215,.122,.0835);for(let k=0;k<2;k++){const m=b.disk('#ecd9ae',.018,.02,.06+k*.075,.062,.084);m.rotation.x=Math.PI/2}
 fuse(still);shade(still)
 const map=paint(256,192,(g,w,h)=>{g.fillStyle='#fff0c4';g.fillRect(0,0,w,h);g.strokeStyle='#8a3a22';g.lineWidth=5;g.beginPath();g.arc(w/2,h*1.02,130,Math.PI*1.14,Math.PI*1.86);g.stroke();for(let k=0;k<13;k++){const a=Math.PI*(1.14+k*.06);g.lineWidth=k%3?3:7;g.beginPath();g.moveTo(w/2+130*Math.cos(a),h*1.02+130*Math.sin(a));g.lineTo(w/2+(k%3?112:100)*Math.cos(a),h*1.02+(k%3?112:100)*Math.sin(a));g.stroke()}})
 const dialMat=new T.MeshBasicMaterial({map}),dial=new T.Mesh(new T.PlaneGeometry(.125,.094),dialMat);dial.position.set(.098,.145,.0785);root.add(dial);const pin=group(root,.098,.1,.08);kit(pin,1).box('#c02a30',.0035,.075,.002,0,.04,0)
 let on=0,want=0,aim=0
 return {w:vec(at.x+.2,at.y+.13,at.z+.06),set(v,k=0){want=v?1:0;aim=[-.75,-.4,0,.38,.72][k]},get on(){return want>0},update(t,dt,calm){const k=calm?1:1-Math.exp(-dt*5);on=mix(on,want,k);dialMat.color.setRGB(.28+on*1.15,.2+on*.88,.12+on*.5);pin.rotation.z=mix(pin.rotation.z,-aim,k);root.scale.y=calm?1:1+on*.006*Math.sin(t*9)}}
}
// ---- biscuits ----
export function plate(scene,at){
 const root=live(scene,at.x,at.y,at.z),still=live(root),b=kit(still,16);b.turned('#f3efe6',[[0,.006],[.1,.008],[.145,.022],[.15,.026],[.148,.03],[.1,.016],[0,.014]],0,0,0,undefined,40);const m=b.put(new T.TorusGeometry(.136,.0035,6,40),'#3f6ea8',0,.024,0);m.rotation.x=Math.PI/2;fuse(still);shade(still)
 const shape=(f,n)=>{const s=new T.Shape();for(let k=0;k<=n;k++){const [x,y]=f(k/n*tau);s[k?'lineTo':'moveTo'](x,y)}return new T.ExtrudeGeometry(s,{depth:.009,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1})}
 const heart=shape(a=>[.0022*16*Math.sin(a)**3,.0022*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))],30),star=shape(a=>{const r=.028+.011*Math.cos(a*6);return [r*Math.sin(a),r*Math.cos(a)]},48),round=shape(a=>{const r=.034+.002*Math.cos(a*12);return [r*Math.sin(a),r*Math.cos(a)]},48)
 const kinds=[[heart,'#a9642c'],[round,'#e6bd78'],[heart,'#b06a30'],[round,'#ddb06a'],[star,'#c98a42'],[heart,'#a9642c']]
 const all=kinds.map(([geo,c],i)=>{const g=group(root),k=kit(g,i),o=new T.Mesh(geo,std(c,{roughness:.9}));o.rotation.x=-Math.PI/2;g.add(o);if(geo===round&&i===1)k.disk('#b3202e',.015,.006,0,.014,0,g);else if(geo===round){for(let j=0;j<9;j++)k.drop('#fff8ea',.004,.022*Math.sin(j*2.4),.0135,.022*Math.cos(j*2.4),g)}else for(let j=0;j<8;j++){const a=j*tau/8;k.drop('#fff8ea',.0032,.021*Math.sin(a)*(geo===star?.8:1),.0135,-.018*Math.cos(a)+(geo===star?0:-.002),g)}
  const a=i*tau/5;g.position.set(i<5?.068*Math.sin(a):.005,i<5?.016:.034,i<5?.068*Math.cos(a):.004);g.rotation.set(i<5?-.16*Math.cos(a):.05,a*1.7,i<5?.16*Math.sin(a):0);shade(g);return {g,gone:0,k:1}})
 let eaten=0
 return {w:vec(at.x,at.y+.03,at.z),bite(){if(eaten>=6){eaten=0;return -1}return eaten++},update(dt,calm){all.forEach((e,i)=>{const want=5-i<eaten?0:1;e.k=calm?want:mix(e.k,want,1-Math.exp(-dt*9));e.g.visible=e.k>.02;e.g.scale.setScalar(Math.max(.001,e.k))})}}
}
export function mug(scene,at){
 const g=live(scene,at.x,at.y,at.z),b=kit(g,18);b.turned('#b8323a',[[0,.004],[.036,.004],[.041,.012],[.043,.09],[.04,.092],[.038,.078],[0,.078]],0,0,0);b.disk('#4a2818',.037,.004,0,.076,0);const h=b.put(new T.TorusGeometry(.024,.0065,8,18),'#b8323a',.052,.05,0);for(let k=0;k<6;k++){const a=k*tau/6;b.drop('#fff6e6',.0065,.0425*Math.sin(a),.046,.0425*Math.cos(a))}for(const [x,z] of [[.008,.006],[-.014,-.004],[.004,-.016]])b.box('#fff6ee',.014,.011,.014,x,.083,z).rotation.y=x*60
 fuse(g);shade(g);return vec(at.x,at.y+.1,at.z)
}
// ---- the clock in the wreath keeps real time ----
export function clock(scene){
 const g=live(scene,0,3.72,-2.12),face=new T.Mesh(new T.CircleGeometry(.145,40),std('#fff',{map:paint(256,256,c=>{c.fillStyle='#fbf3df';c.fillRect(0,0,256,256);c.translate(128,128);c.fillStyle='#3a2320';c.font='600 30px '+serif;c.textAlign='center';c.textBaseline='middle';for(let k=1;k<13;k++){const a=k*tau/12;c.fillText(k,94*Math.sin(a),-94*Math.cos(a))}}),roughness:.6}));face.position.z=-.012;g.add(face)
 const b=kit(g,1),hand=(w,h,z)=>{const p=group(g,0,0,z);b.box('#3a2320',w,h,.003,0,h*.42,0,p);return p},hh=hand(.012,.075,.002),mm=hand(.008,.115,.006);b.drop('#b8323a',.01,0,0,.008)
 return {set(d){mm.rotation.z=-d.getMinutes()/60*tau;hh.rotation.z=-(d.getHours()%12+d.getMinutes()/60)/12*tau}}
}
// ---- thirty-nine bulbs along the rafters, one for every secret ----
export function secretBulbs(scene,lights,count,total){
 const still=group(scene),b=kit(still,19),z=BACK+.45,pts=[],hooks=[-1,-.66,-.33,0,.33,.66,1].map(f=>{const x=f*(W-.28);return vec(x,roofAt(x)-.16,z)})
 for(let h=0;h<6;h++)for(let k=0;k<(h===5?7.5:6.5);k++){const f=(k+.5)/6.5;if(pts.length<total&&f<1){const p=hooks[h].clone().lerp(hooks[h+1],f);p.y-=.5*f*(1-f);pts.push(p)}}
 b.thread('#2a2a26',hooks.flatMap((p,h)=>h<6?[p,...[.25,.5,.75].map(f=>{const q=p.clone().lerp(hooks[h+1],f);q.y-=.5*f*(1-f);return q})]:[p]),.005)
 const colors=['#ffc861','#ff6a58','#7fe0a8','#ffc861','#76c2ff'];while(pts.length<total)pts.push(hooks[6].clone())
 pts.slice(0,total).forEach((p,k)=>{const on=k*17%total<count;b.disk('#26302a',.008,.022,p.x,p.y-.008,p.z);const o=b.ball(on?hot(colors[k%5],1.35):'#3a3631',1,p.x,p.y-.034,p.z);o.scale.set(.0165,.024,.0165);if(on)lights.add(p.x,p.y-.034,p.z+.02,.24,colors[k%5],{flicker:.3,core:.02,power:.9})})
 fuse(still);return {w:pts.filter((_,k)=>k%5===2)}
}
// ---- parcels ----
export function parcels(scene,{choice,complete}){
 const still=group(scene),b=kit(still,21)
 function wrap(x,y,z,w,h,d,paper,ribbon,turn,parent=still){const g=group(parent,x,y,z);g.rotation.y=turn;b.box(paper,w,h,d,0,h/2,0,g);b.box(ribbon,w*.13,h+.004,d+.004,0,h/2,0,g);b.box(ribbon,w+.004,h+.004,w*.13,0,h/2,0,g)
  for(const s of [-1,1]){const m=b.put(new T.TorusGeometry(w*.13,w*.035,6,14),ribbon,s*w*.13,h+w*.085,0,g);m.rotation.set(0,.35*s,s*.62);m.scale.y=.72;const t=b.box(ribbon,w*.24,.004,w*.085,s*w*.19,h+.006,w*.1,g);t.rotation.y=-s*.7}b.ball(ribbon,w*.05,0,h+w*.05,0,g);return g}
 // One pair for every finished chapter, under the boughs.
 const under=[[1.12,0,-.72,.3,.17,.24,'#2f6f62','#f0c35a',.5],[1.5,0,-.5,.24,.23,.24,'#e9dfc9','#c8323a',-.2],[1.98,0,-.5,.34,.13,.24,'#3d5f9c','#f3ead8',.25],[1.35,0,-.98,.26,.3,.24,'#7a3f7a','#f0c35a',.1],[2.32,0,-.76,.24,.2,.2,'#c8323a','#f3ead8',-.4],[1.98,.13,-.5,.18,.12,.16,'#e0a038','#a92a30',.7]]
 under.forEach((p,i)=>{if(complete(i/2|0))wrap(...p)})
 const at=vec(.66,0,.02),mine=wrap(at.x,0,at.z,.42,.31,.36,'#b3262f','#f2c868',.22);for(let k=0;k<26;k++){const f=k%2?1:0,x=((k*37)%19/19-.5)*.37,y=.03+(k*53%23)/23*.25;if(Math.abs(x)>.045&&Math.abs(y-.155)>.035)b.drop('#f6e4bd',.0075,x,y,.1815,mine)}
 fuse(still);shade(still);blob(scene,at.x,.016,at.z,.78,.7,.65)
 const name=choice||'For Dad',tag=live(scene,at.x-.02,.225,at.z+.29);tag.rotation.set(-.3,.12,-.07)
 const card=new T.Mesh(new T.PlaneGeometry(.4,.2),std('#fff',{map:paint(512,256,(g,w,h)=>{g.fillStyle='#fbf1da';g.beginPath();g.moveTo(54,4);g.lineTo(w-4,4);g.lineTo(w-4,h-4);g.lineTo(54,h-4);g.lineTo(4,h/2);g.closePath();g.fill();g.strokeStyle='#c23a40';g.lineWidth=6;g.stroke();g.fillStyle='#8a5a32';g.beginPath();g.arc(48,h/2,11,0,7);g.fill();g.fillStyle='#8a2530';g.textAlign='center'
  const X=w/2+28;if(choice){g.font='italic 40px '+serif;g.fillText('For Dad',X,82);g.fillStyle='#28304a';let s=58;do g.font='700 '+(s-=2)+'px '+serif;while(g.measureText(name).width>380);g.fillText(name,X,160)}else{g.font='italic 78px '+serif;g.fillText('For Dad',X,152)}}),transparent:false,alphaTest:.5,roughness:.95,side:T.DoubleSide}));card.castShadow=true;tag.add(card);kit(tag,1).thread('#c8323a',[vec(-.16,0,.002),vec(-.2,.06,-.05),vec(-.12,.12,-.16)],.0035)
 let bump=-9;return {w:vec(at.x,.2,at.z+.1),nudge(t){bump=t},update(t,calm){const s=t-bump;tag.rotation.z=-.07+(calm||s>2?0:.3*Math.sin(s*10)*Math.exp(-s*2))}}
}
// ---- the storybook, left open on the rug ----
export function storybook(scene,at){
 const g=live(scene,at.x,at.y,at.z),b=kit(g,23);g.rotation.y=.3;b.box('#a8262d',.38,.012,.25,0,.006,0);for(const s of [-1,1])for(let k=0;k<3;k++){const m=b.box('#f7edd8',.175,.007,.235,s*.089,.016+k*.006,0);m.rotation.z=s*(.05-k*.014)}
 fuse(g);const map=paint(512,340,(c,w,h)=>{c.fillStyle='#f8efdb';c.fillRect(0,0,w,h);c.fillStyle='#24406b';c.fillRect(26,30,204,280);c.fillStyle='#fff3d0';c.beginPath();c.arc(180,84,20,0,7);c.fill();c.fillStyle='#e6eefb';c.beginPath();c.ellipse(128,320,150,80,0,Math.PI,0);c.fill();c.fillStyle='#2c7a55';for(const [x,y,s] of [[92,250,60],[160,262,44]]){c.beginPath();c.moveTo(x,y-s*1.6);c.lineTo(x+s*.5,y);c.lineTo(x-s*.5,y);c.fill()}c.fillStyle='#b3262e';c.font='italic 38px '+serif;c.textAlign='center';c.fillText('Merry',384,72);c.fillText('Christmas',384,114);c.fillStyle='#7d6a58';for(let k=0;k<8;k++)c.fillRect(296,150+k*19,k===7?90:176,5)})
 const m=new T.Mesh(new T.PlaneGeometry(.35,.232),std('#fff',{map,roughness:.95}));m.rotation.x=-Math.PI/2;m.position.y=.036;m.userData.flat=true;g.add(m);shade(g);blob(g,0,.002,0,.52,.38,.5);return vec(at.x,at.y+.03,at.z)
}
// ---- somebody small who lives behind the log basket ----
export function nisse(scene,at){
 const g=live(scene,at.x,at.y,at.z),b=kit(g,24);b.turned('#7f8a92',[[0,0],[.075,0],[.07,.06],[.045,.13],[0,.14]],0,0,0);b.ball('#f0b98c',.045,0,.16,.01);b.ball('#f0a07a',.014,0,.158,.056);const h=b.put(new T.ConeGeometry(.055,.17,14),'#c42d38',0,.255,-.004);h.rotation.z=.12;b.drop('#f5efe4',.014,-.01,.345,0);for(const s of [-1,1])b.drop('#1d1a22',.006,s*.017,.172,.05);const w=b.ball('#f5efe4',1,0,.115,.036);w.scale.set(.04,.052,.022);b.disk('#c42d38',.052,.012,0,.185,0);fuse(g);shade(g)
 let next=14,from=-99;return {w:vec(at.x,at.y+.24,at.z),out:0,hide(t){from=t-4.3;next=t+26},update(t,calm){if(calm){g.visible=false;return}if(t>next){from=t;next=t+24}const s=t-from;this.out=smooth(s,0,.7)*(1-smooth(s,4.3,4.8));g.visible=this.out>.01;g.position.y=at.y-.3*(1-this.out);g.rotation.y=.5*Math.sin(s*1.7);g.rotation.z=.08*Math.sin(s*2.3)}}
}
