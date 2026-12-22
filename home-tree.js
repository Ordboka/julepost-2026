import {T,tau,vec,dice,kit,group,live,hot,std,brass,paint,shade,blob,clamp,mix,smooth} from './home-kit.js'
import {fuse} from './scenery.js'

// A real spruce, bough by bough, that carries one ornament for every guide. The railway runs round its foot.
export const TREE=vec(1.74,0,-1.12),TRACK=1.1,TOP=2.62
const outline=y=>1.02*clamp(1-(y-.34)/2.42)**.86+.03
export const chapterPaint=[['#d8323f','#f0b83c','#e9e4da','#3f9f83','#c8375d','#4f86d6'],['#e8a93a','#c23a35','#2f8f86','#e4ddcf','#7a5bc4','#d8692f'],['#f2c14e','#dfe6f2','#e2506a','#58a6e8','#8fce7e','#b98cf0']]

function bough(){
 const p=[],c=[],n=[],q=new T.Color(),r=dice(77),dark=new T.Color('#12402f'),tip=new T.Color('#5f9f62')
 const needle=(a,b,w,k)=>{const d=b.clone().sub(a),s=d.clone().cross(vec(0,1)).normalize().multiplyScalar(w);p.push(a.x-s.x,a.y,a.z-s.z,a.x+s.x,a.y,a.z+s.z,b.x,b.y,b.z)
  for(let j=0;j<3;j++){q.copy(dark).lerp(tip,clamp(k*(j===2?1:.45)));c.push(q.r,q.g,q.b);const u=vec(d.x*.5,.8,d.z*.8).normalize();n.push(u.x,u.y,u.z)}}
 const twig=(at,dir,len,m)=>{for(let j=0;j<m;j++){const f=(j+.4)/m,o=at.clone().addScaledVector(dir,len*f);o.y-=.12*f*f*len;const w=.13*(1-f*.45),side=vec(-dir.z,0,dir.x);for(const s of [-1,1]){const b=o.clone().addScaledVector(side,s*w*(.8+r()*.4)).addScaledVector(dir,w*.95);b.y+=.02+r()*.03;needle(o,b,.0105,.25+f*.75)}const u=o.clone().addScaledVector(dir,w*.9);u.y+=w*.62;needle(o,u,.0105,.35+f*.65)}}
 twig(vec(.12,0,0),vec(1,0,0),.9,15)
 for(let k=0;k<5;k++)for(const s of [-1,1]){const x=.22+k*.15,l=.36*(1-k*.13);twig(vec(x,-.12*x*x,0),vec(.74,0,s*.68).normalize(),l,6)}
 const g=new T.BufferGeometry();for(const [k,a] of [['position',p],['color',c],['normal',n]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));return g
}

export function tree(scene,lights,{met,phone}){
 const root=group(scene,TREE.x,0,TREE.z),still=live(root),b=kit(still,31),r=dice(1812)
 b.disk('#5b3520',.075,.5,0,.3,0);b.disk('#7a2a2a',.2,.2,0,.1,0,undefined,.24);b.disk('#e8d9b8',.243,.03,0,.19,0);b.disk('#e8d9b8',.215,.03,0,.05,0)
 for(const [y,r0,h] of [[.72,.5,.75],[1.2,.4,.75],[1.65,.29,.7],[2.1,.16,.6]])b.put(new T.ConeGeometry(r0,h,9),'#0d3226',0,y,0)
 fuse(still)
 // Boughs, longest at the bottom, in rings that never quite line up.
 const places=[];for(let y=.42;y<2.58;y+=.078){const R=outline(y),n=Math.round(6+R*15);for(let k=0;k<n;k++)places.push({y:y+(r()-.5)*.05,a:(k+r()*.7)/n*tau+y*7,R:R*(.86+r()*.22),lift:mix(-.2,.62,(y-.4)/2.2)+(r()-.5)*.16})}
 for(let k=0;k<5;k++)places.push({y:2.5+k*.03,a:k*1.3,R:.18,lift:1.15})
 const green=new T.InstancedMesh(bough(),new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:T.DoubleSide}),places.length),o=new T.Object3D(),q=new T.Color()
 places.forEach(({y,a,R,lift},i)=>{o.position.set(0,y,0);o.rotation.set(0,a,lift,'YXZ');o.scale.set(R,Math.max(.5,R),Math.min(R*1.05,.72));o.updateMatrix();green.setMatrixAt(i,o.matrix);const k=.8+r()*.45;green.setColorAt(i,q.setRGB(k*(.92+r()*.2),k,k*(.86+r()*.18)))})
 green.castShadow=true;green.receiveShadow=true;green.userData.live=true;root.add(green)
 blob(root,0,.014,0,2.5,2.5,.75)

 // Lights wind down from the top. More of them come on with every guide.
 const bulbs=[],COUNT=108;for(let k=0;k<COUNT;k++){const f=(k+.5)/COUNT,y=mix(.5,2.5,1-Math.sqrt(1-f*.985)),a=k*.61+y*2.4,R=outline(y)*(1.0+.04*Math.sin(k*3))
  bulbs.push({i:lights.add(TREE.x+Math.sin(a)*R,y-.03,TREE.z+Math.cos(a)*R,.2,['#ffd98c','#ffcf74','#ffe6ac'][k%3],{flicker:.18,power:0,core:.2}),order:(k*61%COUNT)/COUNT})}
 // Star on top, dark until the tree is full.
 const s=new T.Shape();for(let k=0;k<10;k++){const R=k%2?.055:.14,a=k*Math.PI/5;s[k?'lineTo':'moveTo'](R*Math.sin(a),R*Math.cos(a))}
 const starMat=std('#caa04a',{emissive:'#ffc24a',emissiveIntensity:0,metalness:.6,roughness:.35}),star=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.02,bevelSegments:2}).center(),starMat);star.position.set(0,TOP+.17,.05);star.rotation.y=-.35;star.userData.live=true;root.add(star)
 const starGlow=lights.add(TREE.x-.02,TOP+.17,TREE.z+.1,1.15,'#ffc868',{flicker:.08,power:0,core:.02})

 // ---- eighteen ornaments: bells of glass, then wooden drops, then stars ----
 const look=-.35,rows=[[.62,4],[.94,4],[1.27,3],[1.6,3],[1.93,2],[2.22,2]],spots=[];let n=0
 rows.forEach(([y,m],j)=>{for(let k=0;k<m;k++){const a=look+((k-(m-1)/2)*(m>3?.56:m>2?.66:.95)+(j%2?.15:-.1)),R=outline(y)+.055;spots.push({y:y-.06+(k%2?.035:-.02),a,R})}})
 const lathe=(pts,seg=28)=>new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),seg)
 const drop=lathe([[0,-.135],[.018,-.115],[.05,-.055],[.078,.005],[.075,.04],[.045,.075],[.02,.09],[0,.092]]),ball=new T.SphereGeometry(.082,28,20)
 const star8=(()=>{const g=new T.Shape();for(let k=0;k<16;k++){const R=k%2?.052:.108,a=k*Math.PI/8;g[k?'lineTo':'moveTo'](R*Math.sin(a),R*Math.cos(a))}return new T.ExtrudeGeometry(g,{depth:.014,bevelEnabled:true,bevelSize:.008,bevelThickness:.014,bevelSegments:2}).center()})()
 // A band of folk pattern, painted once per ornament.
 const dress=(c,d,k)=>paint(256,128,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);const light=c==='#e9e4da'||c==='#e4ddcf'||c==='#dfe6f2',ink=light?'#c23a40':'#fff3d6';g.fillStyle=ink;g.strokeStyle=ink;g.lineWidth=3
  g.fillRect(0,h*.36,w,3);g.fillRect(0,h*.62,w,3)
  for(let x=0;x<8;x++){const X=x*32+16,Y=h*.5;if((k+d)%3===0){for(let j=0;j<6;j++){g.beginPath();g.moveTo(X,Y);g.lineTo(X+10*Math.cos(j*tau/6),Y+10*Math.sin(j*tau/6));g.stroke()}}else if((k+d)%3===1){g.beginPath();g.moveTo(X,Y-11);g.lineTo(X+11,Y);g.lineTo(X,Y+11);g.lineTo(X-11,Y);g.fill()}else{g.beginPath();g.arc(X-4,Y-3,5,0,7);g.arc(X+4,Y-3,5,0,7);g.fill();g.beginPath();g.moveTo(X-9,Y);g.lineTo(X+9,Y);g.lineTo(X,Y+11);g.fill()}}
  for(let x=0;x<16;x++){g.beginPath();g.arc(x*16+8,h*.28,2.6,0,7);g.arc(x*16+8,h*.72,2.6,0,7);g.fill()}})
 const gloom=std('#1a2420',{roughness:.9,transparent:true,opacity:.62}),ornaments=spots.map(({y,a,R},i)=>{
  const c=i/6|0,k=i%6,g=live(root,Math.sin(a)*R,y,Math.cos(a)*R);g.rotation.y=a
  const has=met[c].has(k),swing=live(g,0,.115,0),hang=group(swing,0,-.115,0)
  const wire=new T.Mesh(new T.TorusGeometry(.018,.0035,5,14),brass);wire.position.y=.115;hang.add(wire)
  const tone=chapterPaint[c][k],mat=has?std('#fff',{map:dress(tone,c,k),emissive:tone,emissiveIntensity:.06,metalness:c===2?.25:.12,roughness:c===1?.45:.2}):gloom
  if(c===2&&has){mat.map=null;mat.color.set(tone);mat.metalness=.45;mat.roughness=.28}
  const body=new T.Mesh([ball,drop,star8][c],mat);body.rotation.y=k*.7*(c<2);if(c===2)body.position.y=-.02;hang.add(body)
  if(has){const cap=new T.Mesh(new T.CylinderGeometry(.02,.024,.024,12),brass);cap.position.y=c===2?.095:.09;hang.add(cap);if(c===2){const e=new T.Mesh(new T.SphereGeometry(.024,14,10),brass);e.position.set(0,-.02,.022);e.scale.z=.6;hang.add(e)}body.castShadow=true}else body.scale.setScalar(.72)
  const w=vec(TREE.x+Math.sin(a)*R,y,TREE.z+Math.cos(a)*R)
  return {i,c,k,has,g,swing,body,mat,w,lit:0,want:0,born:0,bump:-9,halo:lights.add(w.x+Math.sin(a)*.1,w.y,w.z+Math.cos(a)*.1,.55,tone,{flicker:.1,power:0,core:.02})}
 })
 const total=met.reduce((n,s)=>n+s.size,0)
 return {
  root,ornaments,star:vec(TREE.x,TOP+.17,TREE.z),total,
  update(t,dt,{glow=1,fill=total,calm}={}){
   const k=calm?1:1-Math.exp(-dt*3),part=.14+.86*fill/18
   for(const e of bulbs){const on=smooth(part-e.order,-.01,.03);lights.set(e.i,on*glow)}
   const full=fill>=18?1:0;starMat.emissiveIntensity=mix(starMat.emissiveIntensity,full*1.5,k);lights.set(starGlow,starMat.emissiveIntensity*.5)
   for(const e of ornaments){e.lit=mix(e.lit,e.want,k);if(e.has){e.mat.emissiveIntensity=.06+e.lit*.75;lights.set(e.halo,e.lit*.55)}
    const s=t-e.bump;e.swing.rotation.z=calm?0:.018*Math.sin(t*.9+e.i)+(s<3?.42*Math.sin(s*8)*Math.exp(-s*1.6):0)
    if(e.born){const f=(t-e.born)/.7;e.g.scale.setScalar(calm||f>1?1:f<0?.001:Math.max(.001,1+Math.sin(f*7)*.35*(1-f)-(1-f)**4))}}
  }
 }
}

// The night train in miniature. One coach for every guide met along the line.
export function railway(scene,{coaches,open,reduce,motes,lights}){
 const root=group(scene,TREE.x,0,TREE.z),still=live(root),b=kit(still,3),tone=['#d8344a','#7a55d6','#19a08a','#3f86e0','#e0589f','#f0a030']
 for(let k=0;k<64;k++){const a=k*tau/64,m=b.box('#6a4027',.13,.014,.032,Math.sin(a)*TRACK,.012,Math.cos(a)*TRACK);m.rotation.y=a+Math.PI/2*0+Math.PI/2;m.rotation.y=a-Math.PI/2}
 for(const d of [-.038,.038]){const m=b.put(new T.TorusGeometry(TRACK+d,.0062,5,110),'#c99d56',0,.026,0);m.rotation.x=Math.PI/2}
 // The signal, a small promise that something is coming.
 const sa=-.95,sx=Math.sin(sa)*(TRACK+.13),sz=Math.cos(sa)*(TRACK+.13);b.disk('#efe6d8',.035,.02,sx,.012,sz);b.disk('#efe6d8',.009,.27,sx,.14,sz);b.box('#23323b',.05,.1,.035,sx,.27,sz);b.drop(hot('#ff5340',1.4),.013,sx,.295,sz+.018);const lampOn=lights.add(TREE.x+sx,.245,TREE.z+sz+.03,.1,open?'#74f0a0':'#ff5a46',{power:.8,flicker:0,core:.35})
 fuse(still)
 const cars=[]
 function wheels(k,g,xs,r){for(const x of xs)for(const z of [-.04,.04]){const m=k.put(new T.CylinderGeometry(r,r,.012,14),'#2c2933',x,r,z,g);m.rotation.x=Math.PI/2;const h=k.put(new T.CylinderGeometry(r*.45,r*.45,.016,10),'#e0b04c',x,r,z,g);h.rotation.x=Math.PI/2}}
 {const g=live(root),k=kit(g,8);wheels(k,g,[-.09,-.03,.035],.026);wheels(k,g,[.09],.018);k.box('#1f2a38',.27,.02,.085,0,.05,0);const o=k.put(new T.CylinderGeometry(.041,.041,.17,18),'#c22f38',.04,.1,0);o.rotation.z=Math.PI/2;for(const x of [-.03,.04,.1]){const h=k.put(new T.CylinderGeometry(.0425,.0425,.009,18),'#e8b64c',x,.1,0);h.rotation.z=Math.PI/2}
  const f=k.put(new T.CylinderGeometry(.034,.034,.012,18),'#23262f',.128,.1,0);f.rotation.z=Math.PI/2;k.disk('#23262f',.013,.07,.09,.17,0,g,.021);k.disk('#e8b64c',.022,.01,.09,.207,0);k.ball('#e8b64c',.018,.03,.142,0)
  k.box('#c22f38',.1,.12,.1,-.085,.115,0);k.box('#23262f',.125,.014,.122,-.085,.18,0);for(const z of [-.0515,.0515])k.box(hot('#ffc867',1.3),.055,.045,.003,-.085,.132,z);k.box('#e8b64c',.02,.02,.09,.13,.04,0);k.drop(hot('#fff0c0',1.6),.013,.138,.1,0);fuse(g);shade(g);cars.push({g,gap:.15,engine:true})}
 for(const i of [...coaches].sort()){const g=live(root),k=kit(g,20+i);wheels(k,g,[-.065,.065],.02);k.box('#3a2a2c',.22,.014,.082,0,.044,0)
  if(i%3===2){k.box(tone[i],.21,.05,.088,0,.074,0);for(let j=0;j<3;j++){const c=['#f0c35a','#f3ead8','#e2506a'][j];k.box(c,.055,.055,.055,(j-1)*.063,.118,j%2*.01);k.box('#2f8f74',.057,.057,.01,(j-1)*.063,.118,j%2*.01)}}
  else{k.box(tone[i],.21,.1,.088,0,.1,0);k.box('#f3ead8',.212,.012,.09,0,.076,0);k.box('#f2f0ea',.225,.016,.1,0,.156,0);for(let j=0;j<4;j++)for(const z of [-.0455,.0455])k.box(hot('#ffc867',1.25),.03,.038,.003,(j-1.5)*.048,.11,z)}
  fuse(g);shade(g);cars.push({g,gap:.255})}
 let pos=.4,v=0,puff=0,ran=open
 return {
  open,angle:0,at:p=>p.copy(cars[0].g.position).add(root.position).setY(.12),
  hurry(){v=Math.max(v,.95)},
  update(t,dt){
   v=mix(v,open?.34:0,1-Math.exp(-dt*.6));if(!reduce)pos+=v*dt/TRACK
   let a=pos;cars.forEach((c,i)=>{if(i)a-=(c.gap*.5+cars[i-1].gap*.5+(i===1?.03:0))/TRACK;c.g.position.set(Math.sin(a)*TRACK,.03,Math.cos(a)*TRACK);c.g.rotation.y=a;c.g.rotation.x=0})
   puff-=dt*(.4+v*2);if(open&&!reduce&&puff<0){puff=.2;const e=cars[0].g.position,f=vec(.09,.22,0).applyAxisAngle(vec(0,1),pos);motes.throw(TREE.x+e.x+f.x,.24,TREE.z+e.z+f.z,{vy:.13,life:1.1,s:.05,tint:'#8d8580',sway:.03})}
  }
 }
}
