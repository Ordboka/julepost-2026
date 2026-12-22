import {fuse} from './scenery.js'
import {T,tau,vec,dice,std,brass,iron,paint,group,kit,shade,blob,mix} from './home-kit.js'

// The room itself: log walls under a steep roof, a stone hearth with a keepsake cupboard above it,
// a window to the snow, and the furniture. Everything still is fused, wood keeps its painted grain.
export const W=3.2,BACK=-2.6,EAVE=2.5,RIDGE=4.45,FRONT=6.4
export const roofAt=x=>RIDGE-(RIDGE-EAVE)*Math.abs(x)/W
export const WIN={x:-1.98,w:1.16,y0:.98,y1:2.24},MANTEL=1.5,CUP={w:1.74,y0:1.68,y1:3.2,z:-2.02}

const grain=(tone,lines,seed)=>paint(512,256,(g,w,h)=>{
 const r=dice(seed);g.fillStyle=tone;g.fillRect(0,0,w,h)
 for(let i=0;i<lines;i++){const y=r()*h,a=r();g.strokeStyle=a<.55?`rgba(70,34,14,${.05+r()*.16})`:`rgba(255,226,170,${.05+r()*.12})`;g.lineWidth=.5+r()*2.4;g.beginPath();for(let x=-8;x<=w+8;x+=24)g.lineTo(x,y+Math.sin(x/w*tau+i)*3+Math.sin(x/w*tau*3+i*2)*1.4);g.stroke()}
 for(let i=0;i<5;i++){const x=40+r()*430,y=20+r()*216;for(let k=4;k;k--){g.strokeStyle=`rgba(74,34,14,${.5-k*.08})`;g.lineWidth=1.6;g.beginPath();g.ellipse(x,y,k*3.2,k*1.7,0,0,7);g.stroke()}g.fillStyle='rgba(60,26,12,.75)';g.beginPath();g.ellipse(x,y,3,1.8,0,0,7);g.fill()}
},[1,1])

// Round logs laid on each other. Each is a half cylinder with its own shade.
function logWall(rows,map){
 const p=[],n=[],u=[],c=[],ix=[],r=dice(91),S=6,q=new T.Color()
 for(const {a,b,h,out} of rows){
  const d=b.clone().sub(a),len=d.length(),t=.82+r()*.3,v0=r(),at=p.length/3
  for(let j=0;j<=S;j++){const w=-Math.PI/2+j/S*Math.PI,y=Math.sin(w)*h*.5,o=Math.cos(w)*h*.34
   for(const e of [a,b]){p.push(e.x+out.x*o,e.y+y,e.z+out.z*o);n.push(out.x*Math.cos(w),Math.sin(w),out.z*Math.cos(w));u.push(v0+(e===b?len/2.2:0),v0*3+j/S*.42)
    const k=t*(.42+.58*Math.cos(w)**.6);q.setRGB(k,k*(.97+r()*.03),k*.96);c.push(q.r,q.g,q.b)}
   if(j<S){const m=at+j*2,f=d.clone().cross(vec(0,1)).dot(out)>0;f?ix.push(m,m+1,m+3,m,m+3,m+2):ix.push(m,m+3,m+1,m,m+2,m+3)}
  }
 }
 const g=new T.BufferGeometry();for(const [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.setIndex(ix)
 return new T.Mesh(g,std('#b48e6e',{map,vertexColors:true,roughness:.78,side:T.DoubleSide}))
}

export function room(scene){
 const root=group(scene),still=group(root),b=kit(still,411),{box,ball,drop,disk,turned,thread,rod,put,plate,wreath}=b,random=dice(5)
 const pine=grain('#f0c58e',90,17),plank=grain('#d9a469',110,29)
 // ---- walls: the gable at the back, with a hole for the window, and two long sides ----
 const rows=[],H=.235,mid=(WIN.w/2)+.06
 for(let y=H/2,k=0;y<RIDGE-.1;y+=H,k++){
  const half=Math.min(W,W*(RIDGE-y+.1)/(RIDGE-EAVE)),out=vec(0,0,1),row=(x0,x1)=>x1-x0>.02&&rows.push({a:vec(x0,y,BACK),b:vec(x1,y,BACK),h:H*1.04,out})
  if(y>WIN.y0-.06&&y<WIN.y1+.06){row(-half,WIN.x-mid);row(WIN.x+mid,half)}else row(-half,half)
  if(y<EAVE+.1)for(const s of [-1,1])rows.push({a:vec(s*W,y+H/2*(k%1),BACK),b:vec(s*W,y,FRONT),h:H*1.04,out:vec(-s)})
 }
 const walls=logWall(rows,pine);root.add(walls)
 // ---- floor and roof boards ----
 const boarded=(w,l,n,tone,seed,rough)=>{ // one geometry, one plank after another
  const p=[],u=[],c=[],nn=[],ix=[],r=dice(seed),s=w/n
  for(let k=0;k<n;k++)for(let z=-r()*1.4;z<l;){const e=z+1.7+r()*1.3,z0=Math.max(0,z),z1=Math.min(l,e)-.006,x0=k*s-w/2+.004,x1=x0+s-.008,o=p.length/3,t=.8+r()*.34,v=r(),h=r()
   p.push(x0,0,z0,x1,0,z0,x1,0,z1,x0,0,z1);nn.push(0,1,0,0,1,0,0,1,0,0,1,0);u.push(h,v,h,v+.34,h+(z1-z0)/2,v+.34,h+(z1-z0)/2,v);for(let j=0;j<4;j++)c.push(t,t*.98,t*.95);ix.push(o,o+2,o+1,o,o+3,o+2);z=e}
  const g=new T.BufferGeometry();for(const [k,a,q] of [['position',p,3],['normal',nn,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,q));g.setIndex(ix)
  const m=new T.Mesh(g,std(tone,{map:plank,vertexColors:true,roughness:rough,side:T.DoubleSide}));m.userData.flat=true;return m
 }
 const under=new T.Mesh(new T.PlaneGeometry(W*2,FRONT-BACK),std('#3a2114'));under.rotation.x=-Math.PI/2;under.position.set(0,-.012,(FRONT+BACK)/2);root.add(under)
 const floor=boarded(W*2,FRONT-BACK,26,'#b8794a',8,.78);floor.position.z=BACK;root.add(floor)
 const slope=Math.atan2(RIDGE-EAVE,W),span=Math.hypot(RIDGE-EAVE,W)+.1
 for(const s of [-1,1]){
  const roof=boarded(span,FRONT-BACK,15,'#9a6238',s+20,.85),g=group(root,s*W/2,(EAVE+RIDGE)/2+.02,BACK);g.rotation.z=-s*slope;g.add(roof);const lid=new T.Mesh(new T.PlaneGeometry(span,FRONT-BACK),std('#2a150d',{side:T.DoubleSide}));lid.rotation.x=-Math.PI/2;lid.position.set(0,.02,(FRONT-BACK)/2);lid.userData.flat=true;g.add(lid)
  for(const n of roof.geometry.attributes.normal.array.keys())roof.geometry.attributes.normal.array[n]*=-1
 }
 // Beams: rafters follow the roof, with a tie beam across each pair.
 const beam=(a,c,w,h,tone='#7b4526')=>{const d=c.clone().sub(a),m=box(tone,w,h,d.length(),0,0,0);m.position.lerpVectors(a,c,.5);m.lookAt(c);return m}
 for(const z of [BACK+.16,-.75,1.1,2.95])for(const s of [-1,1])beam(vec(s*W,EAVE-.03,z),vec(0,RIDGE-.05,z),.13,.17)
 beam(vec(0,RIDGE-.09,BACK),vec(0,RIDGE-.09,FRONT),.2,.22,'#6d3c20')
 for(const s of [-1,1]){beam(vec(s*(W-.05),EAVE-.06,BACK),vec(s*(W-.05),EAVE-.06,FRONT),.16,.2,'#7b4526');box('#7b4526',.17,EAVE,.17,s*(W-.07),EAVE/2,BACK+.07);box('#6d3c20',.07,.13,FRONT-BACK,s*(W-.1),.065,(FRONT+BACK)/2)}
 for(const [x0,x1] of [[-W,-1.1],[1.1,W]])box('#6d3c20',x1-x0,.13,.07,(x0+x1)/2,.065,BACK+.11)

 // ---- the hearth: rounded field stones, a thick shelf, and a white chimney ----
 const stones=['#8d8580','#a39a92','#7a7472','#b3a89c','#968a80','#85807f'],zf=-2.02,ow=1.06,oh=.86,sill=.14
 const stone=(x,y,z,w,h,d)=>{const m=ball(stones[random()*6|0],1,x,y,z);m.scale.set(w*.56,h*.57,d*.5);m.rotation.z=(random()-.5)*.12}
 box('#4a3e38',2.06,1.45,.04,0,.72,BACK+.02);for(const s of [-1,1])box('#574a43',(2.06-ow)/2-.04,1.42,.5,s*(ow/2+(2.06-ow)/4+.02),.71,-2.33)
 box('#574a43',2.02,1.42-sill-oh-.03,.5,0,(1.42+sill+oh+.03)/2,-2.33)
 for(let y=.1,k=0;y<1.42;y+=.185,k++)for(let x=-1.03+(k%2?0:-.1);x<1.03;){const w=.2+random()*.14,c=x+w/2;if(!(Math.abs(c)<ow/2+w*.36&&y<sill+oh-.02)&&Math.abs(c)<1.04)stone(c,y,zf-.06,w,.18,.16);x+=w}
 for(const s of [-1,1])for(let y=.1;y<1.42;y+=.185)for(let z=-2.5;z<-2.1;z+=.22)stone(s*1.03,y,z,.14,.18,.22)
 // An arch of standing stones over the opening.
 for(let k=0;k<9;k++){const m=box(stones[k*5%6],.128,.2,.14,(k-4)*.136,sill+oh+.07-Math.abs(k-4)**2*.0045,zf+.03);m.rotation.z=-(k-4)*.045}
 // Inside: soot, and iron dogs that hold the logs.
 const soot='#1c1312';box(soot,ow+.1,oh+.1,.03,0,sill+oh/2,-2.5);for(const s of [-1,1])box('#17100e',.04,oh+.05,.52,s*(ow/2+.01),sill+oh/2,-2.31);box('#120c0b',ow,.04,.5,0,sill+oh+.02,-2.31)
 for(let y=0;y<4;y++)for(let x=0;x<5;x++)box(['#1d1310','#17100e','#231713'][(x+y*2)%3],.19,.17,.02,(x-2)*.205+(y%2?.05:-.05),sill+.12+y*.19,-2.48)
 for(const s of [-1,1]){box(iron,.03,.04,.42,s*.27,sill+.07,-2.28);const p=disk(iron,.017,.28,s*.27,sill+.15,-2.06);drop(brass,.032,s*.27,sill+.31,-2.06)}
 // Hearthstone, wide enough for a cat.
 for(let k=0;k<5;k++)box(['#77706d','#837a74','#6e6866','#8a817a','#7b7370'][k],.42,sill-.02,.62,(k-2)*.43,sill/2,-1.83)
 // The mantelpiece, one heavy beam on two brackets.
 box('#8a5230',2.56,.13,.5,0,MANTEL-.02,-2.02);box('#a5683c',2.6,.035,.54,0,MANTEL+.06,-2.02);for(const s of [-1,1]){box('#74421f',.14,.2,.3,s*1.02,MANTEL-.18,-1.98);ball('#74421f',.075,s*1.02,MANTEL-.27,-1.88)}
 // White chimney above, tapering into the roof.
 const lime='#c9beb0';plate(lime,[[-1,MANTEL],[1,MANTEL],[1,3.42],[.94,3.52],[.56,3.86],[.52,3.96],[.52,4.4],[-.52,4.4],[-.52,3.96],[-.56,3.86],[-.94,3.52],[-1,3.42]],.4,0,0,-2.61)

 // ---- the keepsake cupboard: twelve open nooks ----
 const wood='#2f5d58',edge='#c2ab80',cw=CUP.w,ch=CUP.y1-CUP.y0,cy=(CUP.y0+CUP.y1)/2,cz=CUP.z
 box('#1f3f3f',cw,ch,.03,0,cy,-2.2);const nooks=[]
 for(const s of [-1,1])box(wood,.055,ch+.05,.3,s*cw/2,cy,cz-.04)
 for(let k=0;k<=3;k++){const y=CUP.y0+k*ch/3;box(wood,cw,.04,.29,0,y,cz-.045);box(edge,cw+.02,.022,.02,0,y,cz+.105)}
 for(let k=1;k<4;k++)box(wood,.028,ch,.24,-cw/2+k*cw/4,cy,cz-.06)
 for(const s of [-1,1])box(edge,.022,ch+.05,.02,s*cw/2,cy,cz+.12)
 box(wood,cw+.18,.06,.36,0,CUP.y1+.045,cz-.03);box(edge,cw+.2,.02,.37,0,CUP.y1+.085,cz-.03)
 // A carved crown with a heart, as painted by somebody with a steady hand.
 {const s=new T.Shape();s.moveTo(-.62,0);s.quadraticCurveTo(-.5,.13,-.3,.1);s.quadraticCurveTo(-.16,.09,-.13,.2);s.quadraticCurveTo(0,.33,.13,.2);s.quadraticCurveTo(.16,.09,.3,.1);s.quadraticCurveTo(.5,.13,.62,0);put(new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}),wood,0,CUP.y1+.09,cz)
  heart(0,CUP.y1+.2,cz+.035,.052,'#d23c3c');for(const d of [-1,1]){for(let k=0;k<3;k++)drop(edge,.014,d*(.2+k*.09),CUP.y1+.13-k*.016,cz+.035)}}
 function heart(x,y,z,r,c,at){for(const d of [-1,1]){const o=ball(c,r,x+d*r*.55,y,z,at);o.scale.z=r*.3}const o=put(new T.ConeGeometry(r*1.42,r*1.7,4),c,x,y-r*.88,z,at);o.rotation.set(Math.PI,Math.PI/4,0);o.scale.z=.22}
 for(let k=0;k<12;k++){const col=k%4,row=k/4|0;nooks.push(vec(-cw/2+(col+.5)*cw/4,CUP.y1-(row+1)*ch/3+.022,cz-.045))}

 // ---- the window ----
 const {x:wx,w:ww,y0,y1}=WIN,wy=(y0+y1)/2,wh=y1-y0,frame='#cdc3b2'
 for(const s of [-1,1]){box(frame,.12,wh+.24,.12,wx+s*(ww/2+.04),wy,BACK+.1);box(frame,.035,wh,.16,wx+s*(ww/2-.01),wy,BACK)}
 box(frame,ww+.32,.13,.14,wx,y1+.06,BACK+.1);box('#c9463d',ww+.36,.03,.16,wx,y1+.135,BACK+.1)
 box(frame,ww+.36,.06,.36,wx,y0-.05,BACK+.2);box('#d8cbb4',ww+.24,.09,.1,wx,y0-.12,BACK+.1)
 box(frame,.05,wh,.05,wx,wy,BACK+.02);for(const y of [y0+wh/3,y0+wh*2/3])box(frame,ww,.028,.035,wx,y,BACK+.02);for(const s of [-1,1])box(frame,.028,wh,.035,wx+s*ww/4,wy,BACK+.02)
 // Snow has settled in the corners outside.
 for(let j=0;j<3;j++)for(let k=0;k<4;k++){const x=wx-ww/2+(k+.5)*ww/4,y=y0+j*wh/3+.016;for(const [d,r] of [[-.1,.055],[0,.03],[.09,.045]]){const o=ball('#dfeaff',r,x+d,y,BACK-.03);o.scale.set(r*1.6,r*(d?1:.7),.03)}}
 // Linen curtains and a red-checked valance.
 const check=paint(128,128,g=>{g.fillStyle='#f6ead2';g.fillRect(0,0,128,128);g.fillStyle='rgba(190,38,44,.62)';for(let k=0;k<4;k++){g.fillRect(k*32,0,16,128);g.fillRect(0,k*32,128,16)}},[5,1])
 const cloth=(w,h,folds,m)=>{const g=new T.PlaneGeometry(w,h,folds*4,1),p=g.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,Math.cos((p.getX(k)/w+.5)*folds*tau)*.028*(p.getY(k)<0?1.25:.7));g.computeVertexNormals();const o=new T.Mesh(g,m);root.add(o);return o}
 const val=cloth(ww+.42,.25,9,std('#b9afa0',{map:check,side:T.DoubleSide,roughness:.95}));val.position.set(wx,y1+.03,BACK+.24)
 const linen=std('#a3998a',{side:T.DoubleSide,roughness:.95});for(const s of [-1,1]){const o=cloth(.27,wh+.42,4,linen);o.position.set(wx+s*(ww/2+.13),wy-.06,BACK+.21)}
 rod(brass,vec(wx-ww/2-.3,y1+.17,BACK+.25),vec(wx+ww/2+.3,y1+.17,BACK+.25),.013)

 // ---- a painted chest under the window ----
 const chest=group(still,-1.86,0,BACK+.42);box('#9c3b34',1.02,.48,.46,0,.3,0,chest);box('#b8493f',1.08,.06,.5,0,.565,0,chest);box('#7d2b28',1.08,.07,.5,0,.05,0,chest)
 for(const x of [-.25,.25]){box('#2f5d58',.42,.32,.02,x,.31,.232,chest);box(edge,.46,.018,.026,x,.48,.236,chest);box(edge,.46,.018,.026,x,.14,.236,chest);for(let k=0;k<6;k++){const a=k*tau/6;drop(k%2?'#f0c35a':'#e86a55',.028,x+.075*Math.cos(a),.31+.075*Math.sin(a),.246,chest)}drop('#fff2d8',.034,x,.31,.25,chest);for(const s of [-1,1])for(const j of [-1,1])drop('#8fc0a4',.022,x+s*.15,.31+j*.09,.246,chest)}
 blob(root,-1.86,.012,BACK+.5,1.5,.9,.6)
 // A white hyacinth keeps the radio company.
 {const g=group(chest,-.36,.595,.02);disk('#efe6d8',.075,.12,0,.06,0,g,.09);disk('#3b2418',.07,.01,0,.122,0,g);for(let k=0;k<6;k++){const a=k*tau/6,l=ball('#3f7c4a',1,Math.cos(a)*.05,.2,Math.sin(a)*.05,g);l.scale.set(.016,.12,.022);l.rotation.z=-Math.cos(a)*.35;l.rotation.x=Math.sin(a)*.35}
  for(let k=0;k<34;k++){const y=.22+k*.0062,a=k*2.4,r=.042*(1-k/60);drop('#f4eefc',.021,Math.cos(a)*r,y,Math.sin(a)*r,g)}}

 // ---- low table, log basket, floor lamp ----
 const tx=-1.32,tz=-.5,ty=.43,table=group(still,tx,0,tz)
 turned('#8d5732',[[0,ty],[.53,ty],[.555,ty-.012],[.55,ty-.04],[.5,ty-.055],[0,ty-.055]],0,0,0,table,48)
 for(let k=0;k<4;k++){const a=k*tau/4+.6;rod('#74421f',vec(Math.cos(a)*.3,ty-.05,Math.sin(a)*.3),vec(Math.cos(a)*.42,0,Math.sin(a)*.42),.026,table)}
 blob(root,tx,.018,tz,1.5,1.3,.55)
 const doily=new T.Mesh(new T.CircleGeometry(.41,40),std('#fff',{map:paint(512,512,g=>{g.fillStyle='#c33a37';g.fillRect(0,0,512,512);g.translate(256,256);g.strokeStyle='#f8ead2';g.fillStyle='#f8ead2';for(const r of [240,222,120]){g.lineWidth=r>230?9:4;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
  for(let k=0;k<16;k++){g.save();g.rotate(k*tau/16);g.translate(0,-172);for(const [x,y] of [[0,-24],[0,24],[-20,0],[20,0],[0,0]]){g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillRect(-7,-7,14,14);g.restore()}g.restore()}})}));doily.rotation.x=-Math.PI/2;doily.position.set(tx,ty+.003,tz);doily.userData.flat=true;root.add(doily)
 // Birch logs.
 const basket=group(still,-1.3,0,-1.8);
 {const g=basket;for(let k=0;k<9;k++){const a=k*tau/9;box('#a8743f',.02,.26,.02,Math.cos(a)*.2,.13,Math.sin(a)*.16,g)}for(let j=0;j<5;j++){const m=put(new T.TorusGeometry(.2+j*.006,.02,5,26),j%2?'#b98548':'#94622f',0,.03+j*.055,0,g);m.rotation.x=Math.PI/2;m.scale.y=.8}
  const l=put(new T.TorusGeometry(.2,.018,6,20,Math.PI),'#94622f',0,.24,0,g)}
 const lx=-2.86,lz=-2.12,lamp=group(still,lx,0,lz);disk(brass,.13,.025,0,.0125,0,lamp);disk(brass,.012,1.55,0,.79,0,lamp)
 const shadeMat=std('#f2d6a4',{emissive:'#ffa64d',emissiveIntensity:0,side:T.DoubleSide,roughness:.9}),cap=new T.Mesh(new T.CylinderGeometry(.13,.225,.3,28,1,true),shadeMat);cap.position.set(lx,1.66,lz);cap.userData.flat=true;root.add(cap)

 // ---- a woven rug ----
 const rugMap=paint(1024,640,(g,w,h)=>{
  g.fillStyle='#a92a2e';g.fillRect(0,0,w,h);const band=(i,c,t)=>{g.strokeStyle=c;g.lineWidth=t;g.strokeRect(i,i,w-2*i,h-2*i)}
  band(16,'#f3e2c4',10);band(44,'#1f4644',34);band(72,'#f3e2c4',8)
  const dia=(x,y,s,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s,y);g.lineTo(x,y+s);g.lineTo(x-s,y);g.fill()}
  for(let x=44;x<w;x+=36){dia(x,44,9,'#f0c35a');dia(x,h-44,9,'#f0c35a')}for(let y=80;y<h-60;y+=36){dia(44,y,9,'#f0c35a');dia(w-44,y,9,'#f0c35a')}
  // Eight-pointed stars, the mitten pattern everybody's grandmother knew.
  const star=(x,y,s,c)=>{g.fillStyle=c;for(let k=0;k<8;k++){g.save();g.translate(x,y);g.rotate(k*Math.PI/4);g.beginPath();g.moveTo(0,-s*.1);g.lineTo(s*.27,-s*.5);g.lineTo(0,-s);g.lineTo(-s*.27,-s*.5);g.fill();g.restore()}}
  for(let k=0;k<3;k++){star(w/2+(k-1)*270,h/2,120,'#f3e2c4');dia(w/2+(k-1)*270,h/2,16,'#a92a2e')}
  for(let k=0;k<4;k++)for(const y of [170,h-170])dia(w/2+(k-1.5)*270,y,26,k%2?'#1f4644':'#f0c35a')
  for(let y=0;y<h;y+=4){g.fillStyle=y%8?'rgba(0,0,0,.09)':'rgba(255,255,255,.05)';g.fillRect(0,y,w,2)}for(let x=0;x<w;x+=5){g.fillStyle='rgba(0,0,0,.05)';g.fillRect(x,0,2,h)}
 })
 const rug=new T.Mesh(new T.BoxGeometry(1.9,.02,1.2),[0,0,0,0,0,0].map((_,k)=>k===2?std('#fff',{map:rugMap,roughness:.98}):std('#8a2226')));rug.position.set(-.38,.012,-.62);rug.userData.flat=true;root.add(rug)
 rug.receiveShadow=true;for(let k=0;k<32;k++)for(const s of [-1,1])box('#f3e2c4',.07,.008,.016,-.38+s*.98,.006,-1.19+k*.0368)

 // ---- a spruce garland on the mantel, swags along the first rafters ----
 const needle=(a,c,sag,n,r)=>{for(let k=0;k<n;k++){const f=k/(n-1),y=mix(a.y,c.y,f)-sag*4*f*(1-f),m=put(new T.ConeGeometry(r*(.8+random()*.4),r*3,5),['#1f6243','#2a7650','#184f3a'][k%3],mix(a.x,c.x,f)+(random()-.5)*r,y+(random()-.5)*r*.8,mix(a.z,c.z,f)+(random()-.5)*r*.6);m.rotation.set((random()-.5)*2.2,random()*3,(k%2?1:-1)*(1.2+random()*.7));if(k%5===2)drop('#d5303a',r*.42,m.position.x,m.position.y-.005,m.position.z+r*.9)}}
 needle(vec(-1.27,MANTEL+.09,-1.83),vec(1.27,MANTEL+.09,-1.83),0,74,.034)
 needle(vec(-1.27,MANTEL+.08,-1.8),vec(-1.31,MANTEL-.42,-1.86),0,14,.03);needle(vec(1.27,MANTEL+.08,-1.8),vec(1.31,MANTEL-.42,-1.86),0,14,.03)
 wreath(0,3.72,-2.17,.2);wreath(WIN.x,WIN.y1+.42,BACK+.16,.17)

 fuse(still)
 shade(root);under.castShadow=walls.castShadow=false
 return {root,walls,nooks,shadeMat,lamp:vec(lx,1.62,lz),hearth:vec(0,sill+.1,-2.28),table:vec(tx,ty,tz),basket:vec(-1.3,.3,-1.8),chest:vec(-1.86,.595,BACK+.42),heart,sill:vec(wx,y0-.02,BACK+.2),random}
}
