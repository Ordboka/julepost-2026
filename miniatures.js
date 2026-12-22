import * as T from './vendor/three.module.min.js'

// The six stops as they stand on the Earth: snow globes holding small copies of scenes.js.
// Each one brings its own evening with it, so it keeps the light of its scene wherever the
// Earth turns. Everything inside is a single mesh: moving parts are bones, and water, lamps
// and lantern rotors are modes of the same shader. A globe costs four draws in all.
const tau=Math.PI*2,R=1.16,MID=.6,BONES=14,{clamp,smoothstep:smooth}=T.MathUtils
const MATTE=0,GLOW=1,WATER=2,ROSE=3,ROTOR=4
const bead=new T.SphereGeometry(1,8,5),orb=new T.SphereGeometry(1,14,10),mound=new T.SphereGeometry(1,24,9,0,tau,0,Math.PI/2),cube=new T.BoxGeometry(),quad=new T.PlaneGeometry(1,1),still=new T.Matrix4()
const bowl=new T.SphereGeometry(R,48,32,0,tau,0,Math.acos(-MID/R)).translate(0,MID,0)

// Air and light. `sun` and `lamps` are in the globe's own space, front is +Z.
const evenings=[
 {sky:['#0b1444','#33408f','#c0708c'],stars:1,hemi:['#8f9ff0','#6a4452',.95],sun:['#c4ceff',.75,-.5,.8,.6],wood:'#6e1730',dust:'#f4f2ff',
  lamps:[['#ffb060',.95,0,.42,.38],['#ff9440',.7,0,.2,-.25],['#ffa850',.5,-.62,.3,.55],['#ffa850',.5,.62,.3,.55]]},
 {sky:['#101645','#5a4386','#f59a62'],stars:1,hemi:['#a9a6f2','#8a4a3c',.85],sun:['#ffc6a0',.95,-.6,.75,.5],wood:'#5d2a1c',dust:'#c9764e',
  lamps:[['#ffa850',.95,0,.22,.42],['#ff9a48',.5,-.55,.65,-.5],['#ff9a48',.5,.55,.65,-.5]]},
 {sky:['#0b0a36','#3a2580','#a8479a'],stars:1.1,hemi:['#9a94f4','#4a3f7a',.85],sun:['#b4b8ff',.6,-.5,.8,.6],wood:'#3a1c66',dust:'#4f9a56',
  lamps:[['#ff6a80',.85,0,.6,.35],['#5ad0ff',.5,-.65,.5,.05],['#ffd050',.5,.65,.5,.05]]},
 {sky:['#27509c','#a87cb8','#f29a68'],stars:.35,hemi:['#d3d2f4','#4a86a0',1],sun:['#ffc08c',1.12,-.7,.5,.55],wood:'#0f4f5c',dust:'#f2d69a',
  lamps:[['#ffb868',.55,.5,.4,.7],['#ffac60',.45,.05,.3,.35]]},
 {sky:['#4a59a8','#cf83ac','#e58f7c'],stars:.3,hemi:['#d8c6f2','#6a5a7a',.95],sun:['#ffb488',1.25,-.75,.5,.5],wood:'#5a2350',dust:'#a9a052',
  lamps:[['#ffb868',.5,.25,.2,.25],['#ffb060',.4,-.3,.25,.7]]},
 {sky:['#1a1650','#6a3a92','#ff9868'],stars:1,hemi:['#bba8f6','#8a4a42',.95],sun:['#ffd6b4',.75,-.5,.75,.65],wood:'#7a1f4c',dust:'#e0a070',
  lamps:[['#ffb060',.55,0,.3,-.12],['#ffc078',.6,0,.5,.75],['#ff9a50',.4,-.7,.35,.15],['#ff9a50',.4,.7,.35,.15]]}
]

const artVertex=`attribute vec3 color;attribute vec4 art;uniform mat4 bones[${BONES}];varying vec3 p,n,c,v;varying vec3 a;
 void main(){mat4 b=bones[int(art.w)];vec4 q=b*vec4(position,1.);p=q.xyz;n=mat3(b)*normal;v=normalMatrix*n;c=color;a=art.xyz;gl_Position=projectionMatrix*modelViewMatrix*q;}`
const artFragment=`varying vec3 p,n,c,v,a;uniform float t;uniform vec3 up,down,sun,sunAt,rim,lampAt[4],lamp[4];
 vec3 hue(float k){k=mod(k,6.);return k<1.?vec3(1.,.06,.1):k<2.?vec3(1.,.5,.03):k<3.?vec3(.05,.8,.2):k<4.?vec3(.04,.42,1.):k<5.?vec3(.9,.06,.6):vec3(1.,.86,.5);}
 vec3 dance(float m,float ring,float w,float n){float b=floor(t*2.5+.001);
  return hue(floor(m<.5?ring+b:m<1.5?ring+b+(mod(w,4.)<2.?0.:3.):m<2.5?mod(w+b*2.+ring*2.,n)/n*6.:mod(ring+b,2.)<1.?w:w+3.+b));}
 void main(){
  vec3 o;
  if(a.x>3.5){
   // A disc of small lamps, driven through turning patterns like the real rotors.
   float s=a.x-4.,r=length(a.yz),g=atan(a.y,a.z)/6.2831853+.5,ring=floor(r*6.),k=ring<1.?6.:ring<2.?12.:ring<4.?20.:28.,w=g*k,e=fwidth(r)*3.;
   vec2 q=vec2(fract(w)-.5,fract(r*6.)-.5);
   float petal=smoothstep(.5+e,.36-e,length(q*vec2(1.+.7*smoothstep(-.1,.5,q.y),.95))),turn=mod(t*.16+s*.3,1.),mode=floor(t*.16+s*.3)+s;
   o=mix(dance(mod(mode-1.,4.),ring+s*2.,floor(w),k),dance(mod(mode,4.),ring+s*2.,floor(w),k),step(r,turn*9.));
   o=pow(o,vec3(1.5))*petal*(1.05+.25*sin(t*5.-r*8.))+vec3(.05,.015,.07);
   o=mix(vec3(1.,.9,.6),o,smoothstep(.1,.17,r));
  }else if(a.x>.5&&a.x<1.5)o=c;
  else if(a.x>1.5&&a.x<2.5){
   // Evening water, with the sunset lying along it.
   float r=.6*sin(p.z*34.+sin(p.x*6.+t*.6)*1.4+t*1.3)+.4*sin(p.x*15.+p.z*55.-t*1.8);
   o=c*(.85+.25*r)+vec3(1.,.42,.18)*smoothstep(.25,.95,r)*(.2+.75*exp(-pow((p.x+.45-p.z*.3)*3.2,2.)));
  }else{
   vec3 m=normalize(n)*(gl_FrontFacing?1.:-1.),l=mix(down,up,m.y*.5+.5)+sun*max(0.,dot(m,sunAt));
   for(int i=0;i<4;i++){vec3 d=lampAt[i]-p;float q=dot(d,d);l+=lamp[i]*(.3+.7*max(0.,dot(m,d)/sqrt(q+.0001)))/(.16+q*4.5);}
   // Walls and coats darken softly where they meet the ground.
   l*=mix(1.,.58+.42*smoothstep(0.,.15,p.y),step(abs(m.y),.7)*step(0.,p.y));
   o=c*l+rim*pow(1.-abs(normalize(v).z),3.)*(.35+.65*max(0.,m.y));
   if(a.x>2.5)o+=vec3(1.,.2,.24)*c*smoothstep(.45,1.1,p.y)*(.3+.16*sin(t*.5));
  }
  gl_FragColor=vec4(o,1.);
  #include <colorspace_fragment>
 }`
const pass='varying vec3 p,n,q;void main(){p=position;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);q=m.xyz;gl_Position=projectionMatrix*m;}'
const airFragment=`varying vec3 p;uniform vec3 a,b,c;uniform float t,stars;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 void main(){float y=p.y;vec3 o=mix(c,b,smoothstep(.25,.85,y));o=mix(o,a,smoothstep(.75,1.5,y));
  vec2 g=vec2(p.x,y)*9.,i=floor(g);float r=h(i),d=length(fract(g)-.25-.5*vec2(h(i+3.),h(i+7.)));
  o+=vec3(1.,.93,.8)*stars*step(.62,r)*smoothstep(.13,.02,d)*smoothstep(.6,1.2,y)*(.7+.3*sin(t*2.+r*99.));
  float k=sin(p.x*5.+y*3.+t*.05)+sin(p.x*11.-y*16.+2.)*.6;o+=c*.18*smoothstep(.5,1.5,k)*smoothstep(.4,.7,y)*smoothstep(1.4,.9,y);
  gl_FragColor=vec4(o,1.);
  #include <colorspace_fragment>
 }`
const glassFragment=`varying vec3 n,q;void main(){vec3 m=normalize(n);float f=1.-max(0.,dot(m,normalize(-q)));
  // A pale rim, a window's reflection high on the left and a soft return low on the right.
  float w=smoothstep(.1,0.,abs(length(m.xy)-.83)-.022)*smoothstep(.34,.0,abs(atan(m.y,-m.x)-.72)-.12),s=smoothstep(.1,.0,abs(length(m.xy)-.88))*smoothstep(.5,0.,abs(atan(-m.y,m.x)-.35));
  float k=pow(f,4.6)*.7+w*.5+s*.16;gl_FragColor=vec4(mix(vec3(.62,.86,1.),vec3(1.),w),min(k,.85));}`
const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:pass,fragmentShader:glassFragment})

export function miniature(i,land,{group,mesh,vec,lit,moving}){
 const e=evenings[i],o=group(land,0,.09,0),world=new T.Group(),bones=[],moves=[],bulbs=[],clock={value:0}
 const gold='#e9a93c',pale='#e6cda8',ink='#262035',fir='#1d6b49',red='#d3263a',warm=lit('#ffc468'),bright=lit('#ffe9ae')
 let seed=71+i*17
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 const tag=(q,mode)=>{q.userData.mode=mode;return q}
 const bone=(x=0,y=0,z=0)=>{const g=group(world,x,y,z);g.userData.bone=bones.length+1;bones.push(g);return g}
 const box=(p,c,w,h,d,...at)=>{const q=mesh(p,cube,c,...at);q.scale.set(w,h,d);return q}
 const ball=(p,c,r,...at)=>{const q=mesh(p,r>.09?orb:bead,c,...at);q.scale.setScalar(r);return q}
 const cyl=(p,c,a,b,h,x=0,y=0,z=0,n=12)=>mesh(p,new T.CylinderGeometry(a,b,h,n),c,x,y,z)
 const cone=(p,c,r,h,x,y,z,n=12)=>cyl(p,c,0,r,h,x,y,z,n)
 const thread=(p,c,pts,r,n=20)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,5),c)
 const rod=(p,c,a,b,r)=>{const q=cyl(p,c,r,r,a.distanceTo(b),0,0,0,6);q.position.lerpVectors(a,b,.5);q.quaternion.setFromUnitVectors(vec(0,1,0),b.clone().sub(a).normalize());return q}
 // A four-sided roof or block that narrows toward its top.
 const hip=(p,c,w,h,d,x,y,z,top=.6)=>{const q=mesh(p,new T.CylinderGeometry(.7071*top,.7071,1,4).rotateY(Math.PI/4),c,x,y,z);q.scale.set(w,h,d);q.userData.facet=true;return q}
 const surface=(p,ix,c)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}
 // A soft point of light. `go` lets it drift: a direction and the seconds one trip takes.
 const bulb=(x,y,z,size=.16,tint='#ffb552',{flicker=.15,phase=random(),hold=0,go=[0,0,0,0]}={})=>bulbs.push({at:[x,y,z],size,tint,info:[flicker,phase,hold],go})
 function garland(a,b,sag,n,tints=['#ffbe58'],size=.13){
  const pts=Array.from({length:n+1},(_,k)=>{const f=k/n,q=a.clone().lerp(b,f);q.y-=sag*4*f*(1-f);return q})
  thread(world,ink,pts,.006,n*2);pts.forEach((q,k)=>{const c=tints[k%tints.length];ball(world,lit(c),.015,q.x,q.y-.015,q.z);bulb(q.x,q.y-.015,q.z,size,c)});return pts
 }
 // Worn slabs in rows, each a slightly different shade, trimmed to the round floor.
 function paving(base,row,wide,{vary=.3,from=-1,y=.004}={}){
  const c=new T.Color(),grout=mesh(world,new T.CircleGeometry(.985,56),new T.Color(base).multiplyScalar(.5).getStyle());grout.rotation.x=-Math.PI/2
  for(let z=Math.max(from,-.96),r=0;z<.98;z+=row,r++)for(let x=-1.1-(r%2)*wide/2;x<1.1;x+=wide){
   const edge=Math.sqrt(Math.max(0,.965-(z+row/2)**2)),x0=Math.max(x,-edge)+.006,x1=Math.min(x+wide,edge)-.006
   if(x1-x0<.02)continue
   c.set(base).multiplyScalar(1-vary/2+random()*vary);const q=mesh(world,quad,'#'+c.getHexString(),(x0+x1)/2,y,z+row/2);q.rotation.x=-Math.PI/2;q.scale.set(x1-x0,row-.012,1)
  }
 }
 // Little people, built like the guides: round heads, bell coats, facing +Z.
 function person(p,x,y,z,{coat=red,skin='#c98a5e',hair='#2b1d24',hat,shawl,s=.13,turn=0,arms=0}={}){
  const g=group(p,x,y,z);g.scale.setScalar(s);g.rotation.y=turn
  cyl(g,shawl||coat,.28,.52,1.05,0,.52,0);ball(g,skin,.4,0,1.42,0)
  for(const d of [-1,1]){ball(g,ink,.06,d*.15,1.44,.36);if(arms>1)rod(g,coat,vec(d*.25,.9,0),vec(d*.55,1.75,.1),.11);else rod(g,shawl||coat,vec(d*.3,.92,.05),vec(d*.12,.8,.45),.12)}
  if(shawl){ball(g,shawl,.46,0,1.5,-.13);cyl(g,coat,.53,.54,.1,0,.08,0)}else ball(g,hair,.42,0,1.53,-.08)
  if(hat==='santa'){cone(g,red,.42,.6,0,1.98,-.03).rotation.z=-.16;cyl(g,'#fff6e6',.44,.44,.15,0,1.68,-.03);ball(g,'#fff6e6',.12,.06,2.27,-.03)}
  if(hat==='straw'){cyl(g,'#f0d08a',.68,.72,.07,0,1.7,0);cyl(g,'#e2b968',.28,.34,.28,0,1.85,0)}
  return g
 }
 function palm(x,z,h,lean=0,size=1,trunk=.026){
  thread(world,'#8a5c3a',[vec(x,0,z),vec(x+lean*.3,h*.55,z),vec(x+lean,h,z)],trunk,8)
  const p=[],c=[],ix=[],a=new T.Color('#1f7a45'),b=new T.Color('#9ad052'),q=new T.Color()
  for(let k=0;k<11;k++){
   const w=k*2.4,lift=.5-(k%3)*.28,L=(.3+(k%2)*.05)*size
   for(let j=0;j<=5;j++){
    const f=j/5,r=f*L,y=(lift*f-1.15*f*f)*L,m=.075*size*Math.sin(Math.PI*(.12+f*.88))*(j%2?1.15:.75),n=p.length/3;q.copy(a).lerp(b,f*.9)
    p.push(r*Math.sin(w),y,r*Math.cos(w),r*Math.sin(w)+m*Math.cos(w),y-m*.45,r*Math.cos(w)-m*Math.sin(w),r*Math.sin(w)-m*Math.cos(w),y-m*.45,r*Math.cos(w)+m*Math.sin(w))
    for(let s=0;s<3;s++)c.push(q.r*(s?.72:1.1),q.g*(s?.72:1.1),q.b*(s?.72:1.1));if(j<5)ix.push(n,n+1,n+3,n+3,n+1,n+4,n,n+3,n+2,n+3,n+5,n+2)
   }
  }
  const crown=bone(x+lean,h,z);mesh(crown,surface(p,ix,c),'#ffffff');for(let k=0;k<3;k++)ball(crown,'#7c4e2c',.03*size,.035*Math.sin(k*2.1),-.03,.035*Math.cos(k*2.1))
  moves.push(t=>{crown.rotation.z=.07*Math.sin(t*1.1+x*5);crown.rotation.x=.05*Math.sin(t*1.4+x*3)})
 }
 // A striped market stall with a glowing counter.
 function stall(x,z,turn,tint,s=1){
  const g=group(world,x,0,z);g.rotation.y=turn;g.scale.setScalar(s)
  box(g,'#7a4630',.36,.13,.2,0,.065,0);box(g,lit('#e08a3a'),.33,.13,.02,0,.2,-.09)
  for(let k=0;k<6;k++){ball(g,['#ffc23e',red,'#58b06a'][k%3],.026,(k-2.5)*.058,.145,.05);const q=box(g,k%2?'#fff4e2':tint,.0667,.014,.25,(k-2.5)*.0667,.32,.03);q.rotation.x=.5;box(g,k%2?'#fff4e2':tint,.0667,.05,.012,(k-2.5)*.0667,.245,.141)}
  for(const d of [-1,1])for(const q of [-.08,.11])box(g,'#5a3428',.016,.3,.016,d*.17,.15,q)
  const w=vec(0,.2,.12).applyEuler(g.rotation);bulb(x+w.x*s,.2*s,z+w.z*s,.42*s,'#ff9c40',{flicker:.06})
 }
 const ridge=(x,z,r,h,colors,n=9,mode=MATTE)=>{
  const p=[],c=[],ix=[],q=new T.Color(),cs=colors.map(k=>new T.Color(k)),rows=6,shift=random()*9
  for(let j=0;j<=rows;j++)for(let k=0;k<n;k++){
   const f=j/rows,a=k*tau/n+shift,s=(1-f)**1.12*r*(1+(random()-.5)*.36)*(k%2?1.18:.74)
   p.push(s*Math.sin(a)+(random()-.5)*.05*r,h*f*(j<rows?1+(random()-.5)*.14:1),s*Math.cos(a));const m=clamp(f+(random()-.5)*.24,0,.999)*(cs.length-1),u=m|0;q.copy(cs[u]).lerp(cs[u+1],smooth(m-u,.3,.7));c.push(q.r,q.g,q.b)
   if(j<rows){const u=j*n+k,w=j*n+(k+1)%n;ix.push(u,w,u+n,w,w+n,u+n)}
  }
  const o=tag(mesh(world,surface(p,ix,c),'#ffffff',x,0,z),mode);o.userData.facet=true;return o
 }

 ;[square,rock,lanterns,harbour,heights,radishes][i]()
 plinth()
 build()
 return o

 // A turned wooden foot with gilded rims and a ring of small lights.
 function plinth(){
  const lathe=(c,pts)=>mesh(world,new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),64),c)
  lathe(e.wood,[[1.17,-.3],[1.15,-.24],[1.07,-.2],[1.05,-.1],[1.06,-.06]])
  lathe('#d99a48',[[1.05,-.075],[1.085,-.06],[1.09,-.03],[1.06,-.005],[.98,0]]);lathe('#d99a48',[[1.1,-.35],[1.19,-.34],[1.2,-.31],[1.17,-.285],[1.12,-.275]])
  for(let k=0;k<26;k++){const a=k*tau/26,c=k%2?'#ffd278':['#ff6a5e','#ffb04a','#6fe0d0','#8fe0ff','#ff9ab8','#ff7ac0'][i],x=1.075*Math.sin(a),z=1.075*Math.cos(a);ball(world,lit(c),.021,x,-.145,z);if(z>-.3)bulb(x*1.02,-.145,z*1.02,.13,c,{flicker:.45,phase:k/13})}
  // A little of the place has drifted against the glass.
  for(let k=0;k<34;k++){const a=k*tau/34+random()*.1,s=.035+random()*.04;if(Math.cos(a)>.95)continue;ball(world,e.dust,s,.945*Math.sin(a),0,.945*Math.cos(a)).scale.set(s*1.5,s*.7,s*1.2)}
 }

 // Melt all of it into one mesh, then add the air, the lamps and the glass.
 function build(){
  world.updateMatrixWorld(true)
  const pos=[],nor=[],col=[],art=[],ix=[],m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3()
  const walk=(q,b,home)=>{
   if(q.userData.bone){b=q.userData.bone;home=q.matrixWorld.clone().invert()}
   if(q.isMesh){
    const g=q.userData.facet&&q.geometry.index?q.geometry.toNonIndexed():q.geometry;if(q.userData.facet)g.computeVertexNormals()
    const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,U=g.attributes.uv,k0=q.material.color,at=pos.length/3,mode=q.userData.mode??(q.material.isMeshBasicMaterial?GLOW:MATTE)
    m.multiplyMatrices(home,q.matrixWorld);nm.getNormalMatrix(m)
    for(let k=0;k<P.count;k++){
     v.fromBufferAttribute(P,k).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(N,k).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z)
     C?col.push(C.getX(k),C.getY(k),C.getZ(k)):col.push(k0.r,k0.g,k0.b);art.push(mode,mode>=ROTOR?U.getX(k)*2-1:0,mode>=ROTOR?U.getY(k)*2-1:0,b)
    }
    const n=g.index?g.index.count:P.count;for(let k=0;k<n;k++)ix.push(at+(g.index?g.index.getX(k):k))
   }
   q.children.forEach(c=>walk(c,b,home))
  }
  walk(world,0,still)
  const g=new T.BufferGeometry();for(const [n,a,s] of [['position',pos,3],['normal',nor,3],['color',col,3],['art',art,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,s))
  g.setIndex(ix);g.boundingSphere=new T.Sphere(vec(0,.6,0),1.5)
  const tint=(c,k=1)=>new T.Color(c).multiplyScalar(k),lamps=Array.from({length:4},(_,k)=>e.lamps[k]||['#000000',0,0,9,0]),[s,power,...sunAt]=e.sun
  const mats=Array.from({length:BONES},(_,k)=>bones[k-1]?.matrix||still)
  mesh(o,g,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:artVertex,fragmentShader:artFragment,uniforms:{t:clock,bones:{value:mats},up:{value:tint(e.hemi[0],e.hemi[2])},down:{value:tint(e.hemi[1],e.hemi[2])},sun:{value:tint(s,power)},sunAt:{value:vec(...sunAt).normalize()},
   rim:{value:tint(e.sky[2],.55)},lamp:{value:lamps.map(l=>tint(l[0],l[1]*.42))},lampAt:{value:lamps.map(l=>vec(...l.slice(2)))}}}))
  const air=mesh(o,bowl,new T.ShaderMaterial({side:T.BackSide,vertexShader:pass,fragmentShader:airFragment,uniforms:{t:clock,stars:{value:e.stars},a:{value:tint(e.sky[0])},b:{value:tint(e.sky[1])},c:{value:tint(e.sky[2])}}}))
  // Seen from afar, a globe near the edge of the Earth moves along the line of sight toward the
  // eye. It looks the same, but the curve of the Earth no longer cuts through its back.
  const eye=vec(),home=o.position.clone();let near=0
  air.onBeforeRender=(_,__,camera)=>{near=smooth(camera.position.length(),12,16)*(2.3-2*smooth(eye.copy(camera.position).sub(land.position).normalize().dot(land.position)/land.position.length(),.6,.97));land.worldToLocal(eye.copy(camera.position)).normalize()}
  // Postcards photograph a copy, which belongs back in the middle of the picture.
  o.clone=deep=>{const copy=T.Group.prototype.clone.call(o,deep);copy.position.copy(home);return copy}
  // Every lamp is a small square that turns to face the eye.
  const at=[],uv=[],info=[],shade=[],go=[],order=[]
  bulbs.forEach((b,k)=>{const c=tint(b.tint).convertLinearToSRGB();for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){at.push(...b.at);uv.push(x,y);shade.push(c.r,c.g,c.b,b.size/2);info.push(...b.info);go.push(...b.go)}order.push(k*4,k*4+1,k*4+2,k*4,k*4+2,k*4+3)})
  const h=new T.BufferGeometry();for(const [n,a,z] of [['position',at,3],['uv',uv,2],['shade',shade,4],['info',info,3],['go',go,4]])h.setAttribute(n,new T.Float32BufferAttribute(a,z))
  h.setIndex(order);h.boundingSphere=g.boundingSphere
  const halo=mesh(o,h,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:clock},
   vertexShader:`attribute vec4 shade,go;attribute vec3 info;uniform float t;varying vec4 c;varying vec2 q;
    void main(){float k=1.-info.x*(.5+.5*sin(t*(2.5+3.*fract(info.y*7.))+info.y*40.)),f=go.w>0.?fract(t/go.w+info.y):0.,w=mod(t,11.);
     // Candles marked \`hold\` are lit one after another, and rest together before the next round.
     if(info.z>0.&&t>0.)k*=.12+.88*smoothstep(0.,.35,w-1.-info.y*4.)*(1.-smoothstep(10.,11.,w));
     if(go.w>0.)k*=sin(3.1416*sqrt(f));
     vec3 p=position+go.xyz*(info.z<0.?1.-pow(1.-f,3.):f);if(info.z<0.)p.y-=.12*f*f;
     q=uv;c=vec4(shade.rgb,k);vec4 m=modelViewMatrix*vec4(p,1.);m.xy+=uv*shade.w*length(modelViewMatrix[0].xyz)*(.7+.3*k);m.z+=.05;gl_Position=projectionMatrix*m;}`,
   fragmentShader:'varying vec4 c;varying vec2 q;void main(){float d=length(q),a=pow(max(0.,1.-d),2.3)*.6,b=smoothstep(.27,.08,d);gl_FragColor=vec4(mix(c.rgb,vec3(1.,.96,.8),b*.7),min(1.,a+b)*c.a);}'}))
  halo.renderOrder=2;mesh(o,bowl,glass).renderOrder=3
  const step=t=>{clock.value=t;o.position.copy(home).addScaledVector(eye,near);moves.forEach(fn=>fn(t));bones.forEach(b=>b.updateMatrix())}
  step(0);moving.push(t=>{if(land.visible)step(t)})
 }

 // Red arcades, slate spires and a tree of lights, with the first snow coming down.
 function square(){
  const wall='#c23f33',slate='#46517e'
  paving('#a58d8a',.12,.2)
  // One stretch of the arcaded front: shop arches below, two rows of tall windows, a slate roof.
  function front(g,w,h,n){
   const s=w/n;box(g,wall,w,h,.2,0,h/2,-.1);box(g,pale,w+.03,.022,.24,0,.235,-.09);box(g,pale,w+.04,.03,.26,0,h,-.09);hip(g,slate,w+.02,.15,.24,0,h+.085,-.1,.72)
   for(let k=0;k<n;k++){
    const x=(k-(n-1)/2)*s;box(g,lit('#f08c38'),s*.62,.13,.02,x,.065,.004);cyl(g,lit('#f08c38'),s*.31,s*.31,.02,x,.13,.004).rotation.x=Math.PI/2
    box(g,pale,s*.2,.225,.04,x-s/2,.112,.01);if(k===n-1)box(g,pale,s*.2,.225,.04,x+s/2,.112,.01)
    for(let y=.34;y<h-.06;y+=.17){box(g,pale,s*.62,.125,.012,x,y,.004);box(g,(k*3+y*50|0)%4?warm:lit('#ff9d4a'),s*.42,.1,.012,x,y,.01);box(g,ink,s*.7,.014,.04,x,y-.06,.02)}
   }
  }
  const main=group(world,0,0,-.42);front(main,.8,.8,7)
  for(let k=-1;k<=1;k++){box(main,pale,.1,.12,.08,k*.24,.9,.03);box(main,warm,.055,.075,.02,k*.24,.9,.07);hip(main,slate,.14,.07,.12,k*.24,.99,.03,.05)}
  for(const d of [-1,1]){
   const g=group(world,d*.69,0,-.26);g.rotation.y=-d*.62;front(g,.42,.62,4)
   const x=d*.45,z=-.4;box(world,'#cf4a3b',.2,1.02,.24,x,.51,z);box(world,pale,.25,.035,.29,x,1.03,z);hip(world,slate,.25,.13,.27,x,1.11,z,.45);box(world,pale,.1,.08,.1,x,1.19,z);hip(world,'#6673b4',.12,.3,.12,x,1.38,z,.02);ball(world,bright,.022,x,1.54,z);bulb(x,1.54,z,.16,'#ffd98a')
   for(const y of [.4,.62,.84]){box(world,pale,.105,.15,.02,x,y,z+.12);box(world,warm,.068,.115,.02,x,y,z+.125)}
  }
  // The tree, wound with lamps from skirt to star.
  const tz=.06,H=.98;cyl(world,'#5a3a2c',.05,.06,.1,0,.05,tz)
  for(let k=0;k<6;k++){const f=k/6;cone(world,k%2?'#1f7550':'#175a40',.3*(1-f)+.035,.3,0,.2+f*(H-.26),tz,14)}
  for(let k=0;k<74;k++){const f=k/74,r=.3*(1-f)+.012,a=k*.52,c=['#ffc35a','#ffefb8','#ff5a4e','#ffc35a','#6fd8ff'][k%5];ball(world,lit(c),.0135,r*Math.sin(a),.1+f*(H-.13),tz+r*Math.cos(a));bulb(r*Math.sin(a),.1+f*(H-.13),tz+r*Math.cos(a)+.01,.085,c,{flicker:.65,phase:f*2})}
  const star=bone(0,H+.05,tz),s=new T.Shape();for(let k=0;k<10;k++){const r=k%2?.034:.082,a=k*Math.PI/5;s[k?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}
  mesh(star,new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}).center(),lit('#fff0b0'));bulb(0,H+.05,tz+.03,.42,'#ffd070',{flicker:.12});moves.push(t=>{star.rotation.y=.7*Math.sin(t*1.3);star.scale.setScalar(1+.08*Math.sin(t*3))})
  // The bronze rider lifts his staff over the market.
  const b='#4f8a78',g=group(world,-.42,0,.13);g.scale.setScalar(1.12)
  box(g,pale,.2,.04,.15,0,.02,0);box(g,'#e2c8a2',.15,.19,.1,0,.13,0);box(g,pale,.18,.025,.13,0,.235,0);ball(g,b,.05,0,.345,0).scale.set(.085,.047,.042)
  for(const [x,q] of [[-.06,-.01],[-.045,.02],[.05,-.005],[.065,.045]])rod(g,b,vec(x,.33,x>0?.018:-.018),vec(x+q,.25,x>0?.018:-.018),.012)
  rod(g,b,vec(.06,.36,0),vec(.1,.44,0),.025);ball(g,b,.028,.122,.438,0).scale.x=.045;rod(g,b,vec(-.075,.36,0),vec(-.115,.28,0),.011);cyl(g,b,.026,.034,.1,0,.42,0);ball(g,b,.028,0,.49,0);cyl(g,b,.045,.045,.01,0,.51,0);rod(g,b,vec(.01,.44,.02),vec(.09,.5,.03),.01)
  stall(-.66,.44,.5,red);stall(.66,.44,-.5,'#1f8a60');stall(.47,.13,-.25,'#e8a02e',.85)
  for(const d of [-1,1])garland(vec(d*.86,.66,-.1),vec(0,H,tz),.1,10,['#ffc061','#ff7263','#ffc061','#8fd7ff'],.12)
  garland(vec(-.86,.6,.05),vec(.86,.6,.05),.12,15,['#ffc061'],.11)
  // Shoppers go round the tree, and one small child cannot stop jumping.
  for(let k=0;k<4;k++){const q=bone();person(q,0,0,0,{coat:['#3f8fd0','#a35ac0','#f0a83a','#3fae84'][k],hat:k%2?'':'santa',skin:['#e7b48a','#c98a5e'][k%2],s:.108});moves.push(t=>{const a=t*.16*(k%2?-1:1)+k*1.65+.6;q.position.set(.44*Math.sin(a),.012*Math.abs(Math.sin(t*5+k)),.24+.33*Math.cos(a));q.rotation.y=a+(k%2?-1:1)*Math.PI/2})}
  const kid=bone(.24,0,.66);person(kid,0,0,0,{coat:'#ff7a5a',s:.09,arms:2,hat:'santa',turn:-.3});moves.push(t=>{const f=Math.abs(Math.sin(t*3.2));kid.position.y=.07*f;kid.scale.set(1.06-.1*f,.92+.12*f,1.06-.1*f)})
  person(world,-.26,0,.68,{coat:'#e05a7a',s:.12,turn:.4})
  for(let k=0;k<46;k++){const a=random()*tau,r=.9*Math.sqrt(random());bulb(r*Math.sin(a),1.35,r*Math.cos(a),.05,'#dfe8ff',{flicker:0,go:[.12*Math.sin(k),-1.3,.1,7+random()*4]})}
 }

 // A cross-shaped church cut down into the rock, seen across its trench before dawn.
 function rock(){
  const tuff='#c8644a',deep='#97483a',edge='#eab27e',shade='#4a2028'
  paving('#b56a4b',.15,.24,{vary:.24})
  // The plateau, cut away at the front so the court can be seen.
  const shelf=(w,back,front,y,h,r,c)=>{
   const s=new T.Shape(),a=Math.asin(clamp(front/r,-1,1)),x=r*Math.cos(a)
   s.moveTo(w,-back);s.lineTo(w,front);if(x>w)s.lineTo(x,front);s.absarc(0,0,r,a,-Math.PI-a,true);s.lineTo(-w,front);s.lineTo(-w,-back)
   const q=mesh(world,new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:26}),c,0,y+h,0);q.rotation.x=Math.PI/2;q.userData.facet=true
  }
  shelf(.66,.56,.42,0,.16,.96,deep);shelf(.7,.6,.2,.16,.03,1.0,edge);shelf(.7,.6,.18,.19,.15,1.01,tuff);shelf(.74,.64,-.06,.34,.03,1.04,edge);shelf(.74,.64,-.08,.37,.17,1.04,'#b5553f');shelf(.77,.67,-.12,.54,.035,1.06,'#e39a68')
  const top=.575
  // Nested crosses stand in relief on the roof. The church is turned a little to show its arms.
  const church=group(world,0,0,-.06);church.rotation.y=.42
  const corners=(s,l)=>[[s,l],[s,s],[l,s],[l,-s],[s,-s],[s,-l],[-s,-l],[-s,-s],[-l,-s],[-l,s],[-s,s],[-s,l]].map(a=>new T.Vector2(...a))
  const cross=(s,l,y,h,c,w=0)=>{const p=new T.Shape(corners(s,l));if(w)p.holes.push(new T.Path(corners(s-w,l-w)));mesh(church,new T.ExtrudeGeometry(p,{depth:h,bevelEnabled:false}),c,0,y,0).rotation.x=-Math.PI/2}
  cross(.27,.56,0,.03,deep);cross(.245,.535,.03,.03,edge);cross(.2,.49,.06,.5,'#d26c4e');for(const y of [.2,.36])cross(.212,.502,y,.022,edge)
  cross(.222,.512,.55,.04,'#e08a60');cross(.2,.49,.59,.004,'#a84c39');cross(.2,.49,.59,.035,'#ffd0a0',.035);cross(.135,.4,.59,.03,'#ffd0a0',.03);cross(.075,.3,.59,.026,'#ffd0a0',.028)
  const arch=(g,x,y,z,w,h,c=warm)=>{box(g,edge,w+.03,h+.03,.012,x,y,z);cyl(g,edge,w/2+.015,w/2+.015,.012,x,y+h/2,z,14).rotation.x=Math.PI/2;box(g,c,w,h,.014,x,y,z+.004);cyl(g,c,w/2,w/2,.014,x,y+h/2,z+.004,14).rotation.x=Math.PI/2}
  for(let k=0;k<4;k++){
   const g=group(church);g.rotation.y=k*Math.PI/2;for(const d of [-1,0,1])arch(g,d*.12,.435,.49,.05,.06)
   k?[-1,1].forEach(d=>arch(g,d*.09,.27,.49,.05,.06,shade)):(arch(g,0,.17,.49,.12,.2,lit('#ff9c3e')),box(g,'#7a3428',.012,.22,.014,0,.17,.5))
   for(const d of [-1,1]){const w=group(g,d*.2,0,.345);w.rotation.y=d*Math.PI/2;arch(w,0,.435,0,.06,.06);arch(w,0,.27,0,.05,.06,shade)}
  }
  for(let k=0;k<3;k++)box(church,k%2?edge:deep,.2+k*.05,.02,.07,0,.05-k*.018,.57+k*.05)
  // Thatched houses and flat-topped trees along the rim.
  for(const [x,z,s] of [[-.52,-.76,1],[.5,-.78,1.05],[.93,-.3,.8],[-.93,-.34,.8]]){cyl(world,'#c98058',.085*s,.09*s,.11*s,x,top+.055*s,z);box(world,warm,.045*s,.075*s,.02,x-.02*Math.sign(x),top+.04*s,z+.085*s);cone(world,'#e0b468',.135*s,.14*s,x,top+.17*s,z);bulb(x-.02*Math.sign(x),top+.05*s,z+.11*s,.2,'#ff9a44')}
  for(const [x,z,s] of [[-.75,-.6,1],[.74,-.62,1.1],[-.27,-.86,.8]]){rod(world,'#6a4433',vec(x,top,z),vec(x+.02,top+.16*s,z),.013);for(let k=0;k<4;k++)ball(world,k%2?'#6f9a52':'#4c7d4c',.075*s,x+.02+.07*s*Math.cos(k*1.7),top+.19*s+.02*(k%2),z+.05*s*Math.sin(k*1.7)).scale.y=.045*s}
  // Pilgrims in white, and the flame that goes from hand to hand.
  const hems=['#d8394c','#e8ac3c','#3f9c6c','#4a7fc0'],skins=['#6b3f2a','#85513a','#573222'],groups=[bone(),bone()]
  let n=0
  const pilgrim=(x,y,z,turn,phase,s=.115)=>{
   person(groups[n%2],x,y,z,{shawl:['#fffaf0','#f6ead6'][n%2],coat:hems[n%4],skin:skins[n%3],s,turn});const u=x+Math.sin(turn)*.6*s,w=z+Math.cos(turn)*.6*s
   cyl(groups[n%2],'#fff3d6',.007,.007,.045,u,y+s*.95,w,5);bulb(u,y+s*1.2,w+.01,.17,'#ffa03e',{flicker:.3,phase,hold:1});n++
  }
  for(let k=0;k<7;k++){const x=(k-3)*.13;pilgrim(x,top,-.71-(k%2)*.05,-x*.3,.55+Math.abs(x)*.5,.105)}
  for(const d of [-1,1]){
   for(const [k,x,y,z] of [[0,.42,0,.5],[1,.58,0,.6],[2,.34,0,.69],[3,.52,0,.77],[4,.8,.19,.33],[5,.86,.37,.06],[6,.9,top,-.17]])pilgrim(d*x,y,z,-d*(.35+k*.09),.03+k*.09,k<4?.125:.112)
   for(let k=0;k<3;k++){const x=d*(.17+k*.015),z=.62+k*.11;cyl(world,'#fff0cf',.012,.014,.05,x,.025,z,6);bulb(x,.065,z,.13,'#ffa03e',{flicker:.35,phase:k*.03,hold:1})}
   // Processional umbrellas turn beside the door.
   const u=bone(.2+d*.17,0,.5-d*.07);cyl(u,'#6b4226',.008,.008,.42,0,.21,0,6);cone(u,d>0?'#d02f5c':'#2f78d0',.125,.085,0,.44,0,16);cyl(u,'#ffc750',.125,.125,.022,0,.395,0,16);for(let k=0;k<9;k++)ball(u,bright,.01,.123*Math.cos(k*tau/9),.377,.123*Math.sin(k*tau/9));ball(u,'#ffd070',.018,0,.49,0)
   moves.push(t=>{u.rotation.y=t*.6*d;u.rotation.z=.05*Math.sin(t*1.4+d);u.position.y=.015*Math.sin(t*1.7+d)})
  }
  moves.push(t=>groups.forEach((g,k)=>{g.rotation.z=.012*Math.sin(t*1.2+k*3);g.position.y=.006*Math.sin(t*1.7+k*3)}))
 }

 // Three giant lanterns answer one another under the palms.
 function lanterns(){
  paving('#6f6a98',.13,.2,{vary:.35})
  function parol(x,y,z,r,k){
   tag(mesh(world,new T.CircleGeometry(r,56),bright,x,y,z),ROTOR+k);cyl(world,'#3a2450',r*1.06,r*1.06,.05,x,y,z-.035,48).rotation.x=Math.PI/2
   mesh(world,new T.TorusGeometry(r*1.02,.013,6,56),lit('#ffc24a'),x,y,z);const n=k?20:30
   for(let j=0;j<n;j++){const a=j*tau/n,c=j%2?'#ffd04e':'#ff4a72',u=x+r*1.09*Math.sin(a),v=y+r*1.09*Math.cos(a);ball(world,lit(c),.021,u,v,z-.01);bulb(u,v,z+.02,.12,c,{flicker:.6,phase:j/n*3})}
   for(const d of [-1,1])rod(world,'#b98a4c',vec(x+d*r*.72,0,z-.1),vec(x+d*r*.45,y-r*.5,z-.07),.02);bulb(x,y,z+.06,r*.95,['#ff5f9a','#58b8ff','#ffb14a'][k],{flicker:.25,phase:k*.3})
  }
  parol(0,.88,-.16,.52,0);parol(-.7,.6,-.4,.31,1);parol(.7,.6,-.4,.31,2)
  palm(-.44,-.72,1.18,-.08,1.15);palm(.46,-.72,1.16,.08,1.15);palm(-.88,.06,.62,-.05,.85);palm(.9,.02,.66,.03,.85)
  // A painted jeepney has brought half the neighbourhood.
  const j=bone(-.55,0,.4),chrome='#e4e8f6';j.rotation.y=.42
  for(const [c,w,h,d,x,y] of [[chrome,.4,.1,.19,-.03,.115],[red,.402,.035,.196,-.03,.1],['#ffc23e',.402,.014,.198,-.03,.135],[chrome,.13,.08,.17,.22,.1],[red,.42,.022,.21,-.03,.275],['#ffc23e',.3,.022,.13,-.05,.297],['#2f8fd8',.1,.03,.14,.2,.15]])box(j,c,w,h,d,x,y,0)
  box(j,lit('#ffb24e'),.37,.085,.13,-.03,.215,0);for(let k=0;k<5;k++)for(const d of [-1,1])box(j,chrome,.014,.1,.014,-.22+k*.095,.215,d*.09)
  for(const x of [-.15,.19])for(const d of [-1,1]){cyl(j,ink,.05,.05,.03,x,.05,d*.092,14).rotation.x=Math.PI/2;cyl(j,chrome,.022,.022,.034,x,.05,d*.092,8).rotation.x=Math.PI/2}
  for(const d of [-1,1])ball(j,bright,.02,.288,.11,d*.055)
  for(let k=0;k<7;k++)ball(j,lit(['#ff5d7c','#ffd36a','#5fe0c0'][k%3]),.012,-.21+k*.06,.262,.108);moves.push(t=>{j.position.y=.006*Math.abs(Math.sin(t*9));j.rotation.z=.012*Math.sin(t*4.5)})
  bulb(-.29,.13,.36,.2,'#ffeaa8')
  // Star lanterns with paper tails on a bamboo rail.
  const cane='#c79a56';rod(world,cane,vec(.42,0,.36),vec(.43,.44,.34),.012);rod(world,cane,vec(.86,0,.2),vec(.86,.46,.2),.012);rod(world,cane,vec(.38,.42,.36),vec(.9,.44,.18),.011)
  const shape=new T.Shape();for(let k=0;k<10;k++){const r=k%2?.034:.08,a=k*Math.PI/5;shape[k?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}
  for(let k=0;k<3;k++){const x=.51+k*.135,z=.33-k*.045,c=['#ff4a72','#ffc02e','#2fd8b0'][k],s=bone(x,.43,z);mesh(s,new T.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:false}),lit(c),0,-.1,0);mesh(s,new T.TorusGeometry(.066,.006,5,20),lit('#ffe9a8'),0,-.1,.02);for(const d of [-1,0,1])box(s,lit(d?'#ffe9b0':c),.008,.07,.006,d*.016,-.2,.01).rotation.z=d*.12;bulb(x,.33,z+.03,.26,c,{flicker:.15});moves.push(t=>s.rotation.z=.16*Math.sin(t*1.6+k*1.3))}
  // The crowd watches with its arms in the air.
  for(let k=0;k<4;k++){
   const g=bone();for(let q=0;q<3;q++){const d=q%2?1:-1,x=[-.27,.18,.36][q]+(k-1.5)*.075+(q>1?.12:0),z=.3+(k%2)*.12+(q===2?.24:q*.06);person(g,x,0,z,{coat:['#ff5470','#ffc23e','#3ac0a0','#5a94ea','#d060c0','#fff0dc'][(k*2+q)%6],skin:['#b67c4e','#c98f60'][q%2],hair:'#1f1622',s:.1+(q%2)*.012,turn:Math.PI-d*.3,arms:(k+q)%3?2:0})}
   moves.push(t=>g.position.y=.055*Math.abs(Math.sin(t*(2.7+k*.23)+k)))
  }
 }

 // Summer dusk on the harbour: white shells, the great arch, and carols on the quay.
 function harbour(){
  const water=tag(mesh(world,new T.CircleGeometry(.985,64),'#1a7f9c',0,.004,0),WATER);water.rotation.x=-Math.PI/2
  // City lights beyond the point.
  for(let k=0;k<8;k++){const x=.34+k*.075,h=[.3,.46,.36,.58,.42,.5,.3,.24][k],z=-.72+k*.045;box(world,k%2?'#586ea8':'#7482bc',.068,h,.08,x,h/2,z);for(let y=.06;y<h-.03;y+=.055)for(const q of [-.017,.017])if(random()>.3)box(world,warm,.017,.026,.01,x+q,y,z+.041)}
  cyl(world,'#e6d2a0',.013,.018,.74,.5,.37,-.74,8);cyl(world,gold,.055,.032,.06,.5,.76,-.74);cyl(world,gold,.03,.055,.03,.5,.805,-.74);cyl(world,gold,.003,.006,.14,.5,.88,-.74,5)
  // The arch with its deck, hangers and stone pylons.
  const steel='#3d4c78',bz=-.56,bx=-.36,W=.5,lo=[],hi=[],N=12
  for(let k=0;k<=N;k++){const f=k/N,q=4*f*(1-f),x=bx+(f-.5)*2*W;lo.push(vec(x,.26+.44*q,bz));hi.push(vec(x,.34+.5*q,bz))}
  for(const z of [-.04,.04]){for(const l of [lo,hi])thread(world,steel,l.map(p=>p.clone().setZ(bz+z)),.014,30);for(let k=0;k<=N;k++){rod(world,steel,lo[k].clone().setZ(bz+z),hi[k].clone().setZ(bz+z),.008);if(k<N)rod(world,steel,(k<N/2?hi[k]:lo[k]).clone().setZ(bz+z),(k<N/2?lo[k+1]:hi[k+1]).clone().setZ(bz+z),.007);if(k&&k<N&&z>0)rod(world,steel,lo[k].clone().setZ(bz+z),vec(lo[k].x,.25,bz+z),.006)}}
  box(world,steel,1.24,.035,.13,bx+.02,.25,bz);for(const d of [-1,1])for(const z of [-.07,.07]){const x=bx+d*(W+.02);if(x>-.95)hip(world,'#e8c79c',.085,.42,.06,x,.21,bz+z,.8)}
  hi.forEach((p,k)=>bulb(p.x,p.y+.02,bz+.05,.13,'#ffd68a',{phase:k/N}));for(let k=0;k<9;k++)bulb(bx-.46+k*.115,.285,bz+.07,.09,'#ffbe62')
  // White shells: each half is a slice of a sphere, fanned from its foot to the ridge.
  const isle=group(world,.1,0,-.06);isle.rotation.y=-.2
  box(isle,'#c08a64',1.16,.07,.46,.02,.035,0);box(isle,'#e0aa80',1.06,.05,.38,.02,.095,0);for(let k=0;k<3;k++)box(isle,'#edc49c',.24,.02,.06,-.5,.03+k*.025,.2-k*.045)
  function shell(x,z,s,dir=1){
   const p=[],ix=[],gp=[],gi=[],mouth=[],n=12
   for(const side of [1,-1]){
    const foot=vec(.18,0,side*.62),from=p.length/3
    for(let a=0;a<=n;a++)for(let b=0;b<=6;b++){
     const f=a/n,m=b/6,q=foot.clone().lerp(vec(-1.12+f*1.62,.02+1.62*Math.sin(f*1.32)**.86,0),m),u=Math.sin(m*Math.PI)*.17;q.add(vec(u*.05,u*.32,side*u*.95));p.push(q.x*dir,q.y,q.z)
     if(a<n&&b<6){const o=from+a*7+b;ix.push(o,o+7,o+1,o+1,o+7,o+8)}if(a===n)mouth.push(q)
    }
   }
   for(let k=0;k<7;k++){for(const q of [mouth[k],mouth[k+7]])gp.push((q.x-.09)*dir,q.y*.96,q.z*.95);if(k<6){const q=k*2;gi.push(q,q+1,q+2,q+1,q+3,q+2)}}
   mesh(isle,surface(p,ix),'#b9b3bd',x,.12,z).scale.setScalar(s);mesh(isle,surface(gp,gi),lit('#ffa348'),x,.12,z).scale.setScalar(s)
  }
  shell(-.22,-.02,.37);shell(.06,-.02,.43);shell(.33,-.02,.33);shell(.47,.02,.19,-1);shell(-.42,.07,.18,-1)
  for(let k=0;k<12;k++){const v=vec(-.5+k*.094,.135,.2).applyEuler(isle.rotation);bulb(v.x+.1,.14,v.z-.05,.11,'#ffc060')}
  // Timber quay in front, where the choir stands.
  const c=new T.Color();for(let k=0;k<13;k++){const x=(k-6)*.127,z0=.6,z1=Math.sqrt(.94-x*x);if(z1-z0<.04)continue;c.set('#d29a62').multiplyScalar(.8+random()*.35);box(world,'#'+c.getHexString(),.12,.035,z1-z0,x,.03,(z0+z1)/2)}
  box(world,'#7c4c34',1.46,.05,.03,0,.025,.6);for(let k=-3;k<=3;k++)if(k){cyl(world,'#7c4c34',.014,.016,.12,k*.23,.08,.61,6);ball(world,bright,.018,k*.23,.15,.61);bulb(k*.23,.15,.62,.18,'#ffc060')}
  box(world,'#b23a42',.36,.05,.09,.43,.07,.72);box(world,'#8f2c3a',.38,.1,.08,.44,.095,.64)
  for(let k=0;k<2;k++){const g=bone();for(let q=0;q<4;q++){const row=(q+k)%2,x=.29+q*.095+(row?.01:0);person(g,x,row?.145:.095,row?.64:.72,{coat:['#fffaf0','#ee4050','#36b0a0','#ffc84e'][(q+k*2)%4],skin:['#e9b48c','#8b5638','#f2c7a2'][(q+k)%3],hair:['#5a3a24','#1f1622','#c89b52'][q%3],hat:'santa',s:.1})}moves.push(t=>{g.rotation.z=.028*Math.sin(t*1.6+k*2.6);g.position.y=.012*Math.abs(Math.sin(t*1.6+k*1.5))})}
  person(world,.17,.045,.63,{coat:'#34508c',hat:'santa',s:.11,turn:1.7,arms:2})
  for(let k=0;k<4;k++)bulb(.3+k*.1,.4,.68,.09,'#fff0b0',{flicker:.3,go:[-.1+.07*k,.55,-.1,4+k*.4]})
  // A green and cream ferry crosses to and fro, past small sails.
  const f=bone(),green='#1f8a60',cream='#fff0cc'
  for(const [col,w,h,d,y] of [[green,.3,.055,.12,.03],[cream,.29,.055,.105,.08],[warm,.27,.028,.11,.083],[green,.3,.012,.115,.112],[cream,.2,.045,.09,.14],[warm,.18,.022,.095,.142],[green,.21,.012,.1,.166]])box(f,col,w,h,d,0,y,0)
  for(const d of [-1,1])cyl(f,green,.06,.06,.055,d*.15,.03,0,14);cyl(f,'#ffbe3f',.022,.024,.06,0,.2,0,10);cyl(f,ink,.023,.023,.016,0,.23,0,10)
  moves.push(t=>{f.position.set(-.46+.24*Math.sin(t*.28),.004*Math.sin(t*2),.38);f.rotation.z=.025*Math.sin(t*1.7);f.rotation.y=.12*Math.cos(t*.28)})
  for(const [x,z,s,col] of [[-.8,-.1,1,'#fff6e4'],[-.62,.12,.75,'#ff7a62'],[.84,.08,.85,'#ffd27a']]){const b=bone(x,0,z),q=new T.Shape();b.scale.setScalar(s);q.moveTo(0,0);q.lineTo(.13,0);q.lineTo(0,.27);ball(b,'#8a4a3c',.05,0,.015,0).scale.set(.1,.03,.035);cyl(b,cream,.005,.005,.32,0,.18,0,5);mesh(b,new T.ShapeGeometry(q),col,.008,.05,0);const p=mesh(b,new T.ShapeGeometry(q),col,-.008,.05,0);p.scale.set(-.6,.85,1);moves.push(t=>{b.rotation.z=.09*Math.sin(t*1.2+x*7);b.position.x=x+.03*Math.sin(t*.3+x)})}
  palm(-.72,.56,.5,.07,.85)
  // Far fireworks open over the arch.
  for(const [x,y,z,col,phase] of [[-.32,1.24,-.62,'#ff6f8e',.88],[.34,1.3,-.55,'#ffd36a',.38]])for(let k=0;k<30;k++){const a=k*tau/15,r=k<15?.27:.15;bulb(x,y,z,.075,k<15?col:'#fff0c4',{flicker:.2,phase,hold:-1,go:[r*Math.sin(a),r*Math.cos(a),.05,5.5]})}
 }

 // The last pink light on the peaks, a glass tower, and red cabins over the hill.
 function heights(){
  const meadow=mesh(world,new T.CircleGeometry(.985,48),'#8f7a86');meadow.rotation.x=-Math.PI/2
  const snowy=['#51437c','#76558f','#a8688f','#d98a9c','#ffe9e6','#fffaf6'],low=['#4a4478','#6f5890','#9f7296']
  for(const [x,z,r,h] of [[-.68,-.4,.34,.72],[-.44,-.5,.44,.98],[-.14,-.52,.36,.8],[.1,-.5,.46,1.14],[.4,-.5,.4,.86],[.62,-.42,.38,.98]])ridge(x,z,r,h,snowy,9,ROSE)
  for(const [x,z,r,h] of [[-.66,-.16,.24,.36],[-.24,-.26,.28,.4],[.24,-.24,.26,.36],[.7,-.14,.24,.36]])ridge(x,z,r,h,low,8)
  // A city filling up with lamplight.
  const block=(x,z,w,h,c)=>{box(world,c,w,h,w,x,h/2,z);for(let y=.04;y<h-.025;y+=.05)for(const q of [-.25,.25])if(random()>.35)box(world,random()>.3?warm:bright,w*.26,.024,.008,x+q*w,y,z+w/2)}
  for(let k=0;k<24;k++){const x=-.6+k*.063+random()*.03,z=-.2+(k*7%5)*.065;if(Math.abs(x-.34)<.1&&z>-.1)continue;block(x,z,.07+random()*.025,.1+random()*.2+(1-Math.abs(x-.3))*.1,['#4d68ac','#6b7cc0','#8576b0','#5a86bc'][k%4])}
  const T0=vec(.34,0,.02);hip(world,'#3f86c4',.17,1.02,.17,T0.x,.51,T0.z,.62)
  for(let k=0;k<13;k++){const y=.06+k*.074,w=.17*(1-.38*y/1.02);for(const q of [-.24,.24])box(world,(k*3+(q>0?1:0))%4?lit('#ffd68c'):lit('#9fe4ff'),w*.3,.036,.01,T0.x+q*w,y,T0.z+w/2)}
  hip(world,lit('#ffe2a6'),.1,.08,.1,T0.x,1.06,T0.z,.7);rod(world,ink,vec(T0.x,1.1,T0.z),vec(T0.x,1.19,T0.z),.006);ball(world,lit('#ff5a4a'),.016,T0.x,1.2,T0.z);bulb(T0.x,1.2,T0.z,.22,'#ff5a4a',{flicker:.8});bulb(T0.x,1.06,T0.z+.06,.34,'#ffc470',{flicker:.05})
  for(let k=0;k<36;k++)bulb(-.72+random()*1.5,.03+random()*.08,-.05+random()*.24,.07,['#ffc069','#ffe2a8','#ff9a58'][k%3])
  // A dry summer hill, a stone wall and wild flowers.
  mesh(world,mound,'#7f9d50',-.54,0,.32).scale.set(.36,.4,.34);mesh(world,mound,'#a3a656',0,0,.62).scale.set(.72,.045,.27)
  for(let k=0;k<13;k++){const x=(k-6)*.105,h=.075+(k%3)*.012;if(x<-.35)continue;box(world,['#d8ae98','#bd9580','#e8c4a4'][k%3],.1,h,.06,x,.03+h/2,.45);if(k%3===0){ball(world,bright,.02,x,.15,.45);bulb(x,.15,.46,.2,'#ffb858')}}
  for(let k=0;k<44;k++){const left=k%2,a=random()*tau,r=random(),x=left?-.54+.32*r*Math.sin(a):(random()-.5)*1.3,z=left?.32+.3*r*Math.cos(a):.62+random()*.2,y=left?.4*Math.sqrt(Math.max(0,1-((x+.54)/.36)**2-((z-.32)/.34)**2)):.03;if(!left&&(Math.abs(x)<.17||x*x+z*z>.85))continue;cone(world,'#7d8a3c',.012,.05,x,y+.02,z,5);ball(world,['#ff9a3c','#ffe04a','#ff6a8a'][k%3],.016,x,y+.055,z)}
  // Cabins cross from the hill to the far side and back.
  const A=vec(-.68,1,.3),B=vec(.92,.66,.42),along=(f,q)=>q.copy(A).lerp(B,f).setY(A.y+(B.y-A.y)*f-.3*f*(1-f)),iron='#3a3050',at=vec()
  for(const x of [-.06,.06])rod(world,iron,vec(A.x+x*1.6,.28,A.z),vec(A.x+x*.4,1.03,A.z),.013);box(world,iron,.2,.03,.05,A.x,1.02,A.z);for(const y of [.5,.75])box(world,iron,.12,.012,.02,A.x,y,A.z)
  rod(world,iron,vec(.88,0,.42),vec(.9,.69,.42),.014);thread(world,iron,Array.from({length:13},(_,k)=>along(k/12,vec())),.008,24);box(world,iron,.1,.025,.05,.89,.69,.42)
  for(let k=0;k<2;k++){
   const c=bone();rod(c,iron,vec(),vec(0,-.1,0),.009);box(c,iron,.07,.018,.025,0,0,0);box(c,red,.23,.085,.15,0,-.235,0);box(c,'#fff0d8',.234,.014,.154,0,-.19,0);box(c,lit('#ffc877'),.19,.075,.1,0,-.155,0);box(c,red,.235,.022,.155,0,-.108,0);cyl(c,'#b3182a',.06,.115,.022,0,-.09,0)
   for(const x of [-.105,0,.105])for(const z of [-.065,.065])box(c,red,.014,.09,.014,x,-.15,z);for(const x of [-.05,.055]){ball(c,'#c98f60',.027,x,-.155,.05);ball(c,x<0?'#fff6e6':'#ffd27a',.026,x,-.137,.045)}
   mesh(c,new T.TorusGeometry(.028,.011,6,14),'#25a068',0,-.235,.08)
   moves.push(t=>{const f=.5-.4*Math.cos(t*.2+k*Math.PI+1.1);along(f,c.position);c.position.z+=.01;c.rotation.z=.07*Math.sin(t*1.5+k)})
  }
  palm(.7,.24,.34,.02,.8,.045)
  // Friends watch from the wall while a street dog keeps them company.
  const pals=bone();for(const [x,coat,s,arms] of [[-.3,'#ff6a8c',.115,0],[-.2,'#4a94d8',.12,2],[.34,'#ffd04e',.09,2],[.44,'#a35ac8',.12,0]])person(pals,x,.03,.57,{coat,s,arms,turn:Math.PI-x*.6});moves.push(t=>{pals.rotation.z=.012*Math.sin(t*1.5);pals.position.y=.006*Math.abs(Math.sin(t*2.4))})
  const dog=bone(-.42,.03,.7),fur='#e0a058';dog.rotation.y=.5;ball(dog,fur,.03,0,.05,0).scale.set(.05,.027,.026);ball(dog,fur,.028,.05,.085,0);ball(dog,ink,.009,.077,.083,0);for(const x of [-.03,.03])for(const z of [-.013,.013])cyl(dog,'#b87c40',.006,.006,.04,x,.02,z,5);for(const z of [-.015,.015])cone(dog,'#9a6038',.01,.025,.045,.115,z,5);rod(dog,fur,vec(-.045,.06,0),vec(-.075,.095,0),.007);moves.push(t=>{dog.position.y=.03+.03*Math.max(0,Math.sin(t*2.6))*Math.abs(Math.sin(t*5.2))})
  // A parasol over cold peach drinks.
  const s=group(world,.7,0,.6);box(s,'#ffb648',.17,.1,.1,0,.05,0);rod(s,'#8a5a3c',vec(0,.1,0),vec(0,.3,0),.007);for(let k=0;k<8;k++)mesh(s,new T.ConeGeometry(.135,.07,2,1,true,k*tau/8,tau/8),k%2?'#fff4e2':red,0,.31,0);for(let k=0;k<3;k++)cyl(s,lit('#ff9c3c'),.013,.01,.04,-.05+k*.05,.12,.02,7);bulb(.7,.2,.66,.26,'#ffb050')
  // A condor turns on the warm air.
  const bird=bone();for(const d of [-1,1]){const w=mesh(bird,new T.ShapeGeometry(new T.Shape([[-.025,0],[.025,0],[.02,.1],[.03,.15],[0,.14],[-.02,.155],[-.03,.1]].map(a=>new T.Vector2(...a)))),'#2f2846');w.rotation.x=d*1.3}
  ball(bird,'#2f2846',.018).scale.x=.045;ball(bird,'#fff3ea',.013,.045,.003,0);moves.push(t=>{const a=t*.35+2.4;bird.position.set(.05+.42*Math.cos(a),1.36+.03*Math.sin(t*.7),-.1+.3*Math.sin(a));bird.rotation.set(.3,-a-Math.PI/2,0)})
 }

 // The night the radishes dance, under rows of cut paper.
 function radishes(){
  const stone='#c9bd8e',cream='#eadcae',dark='#6b4a56'
  paving('#c98a6c',.12,.19,{vary:.28})
  // Carved church front with twin bell towers.
  const c=group(world,0,0,-.55)
  box(c,stone,.46,.86,.18,0,.43,0);cyl(c,stone,.17,.17,.17,0,.84,0,24).rotation.x=Math.PI/2;for(const y of [.32,.6,.84])box(c,cream,.5,.026,.22,0,y,0)
  for(const x of [-.19,-.115,.115,.19])for(const y of [.17,.46,.72])cyl(c,cream,.014,.017,y>.6?.2:.25,x,y,.1,7)
  box(c,lit('#ff9c40'),.13,.2,.02,0,.1,.092);cyl(c,lit('#ff9c40'),.065,.065,.02,0,.2,.092,16).rotation.x=Math.PI/2;mesh(c,new T.TorusGeometry(.08,.013,6,16,Math.PI),cream,0,.2,.1)
  box(c,lit('#ffb650'),.08,.13,.02,0,.45,.092);cyl(c,lit('#ffd780'),.062,.062,.02,0,.725,.1,18).rotation.x=Math.PI/2;mesh(c,new T.TorusGeometry(.068,.014,6,20),cream,0,.725,.11);bulb(0,.725,-.43,.24,'#ffc060',{flicker:.05});bulb(0,.17,-.43,.26,'#ff9a44',{flicker:.06})
  for(const d of [-1,1]){
   const x=d*.32;box(c,stone,.19,.92,.22,x,.46,.01);for(const y of [.32,.6,.92])box(c,cream,.225,.026,.255,x,y,.01);for(const y of [.18,.46,.75]){box(c,cream,.085,.14,.012,x,y,.12);box(c,dark,.055,.11,.014,x,y,.124)}
   box(c,stone,.16,.2,.18,x,1.03,.01);box(c,lit('#ffb24e'),.08,.13,.19,x,1.02,.01);box(c,cream,.2,.022,.22,x,1.14,.01);ball(c,'#e0804c',.1,x,1.15,.01).scale.set(.095,.1,.1);cyl(c,cream,.016,.02,.05,x,1.27,.01,7);box(c,dark,.01,.08,.01,x,1.33,.01);box(c,dark,.045,.01,.01,x,1.34,.01);bulb(x,1.02,-.42,.22,'#ffae50',{flicker:.08})
   // Painted houses step forward on both sides.
   for(let k=0;k<3;k++){
    const g=group(world,d*(.6+k*.13),0,-.4+k*.24);g.rotation.y=-d*(.35+k*.3);const h=[.5,.42,.36][k],col=(d>0?['#ff7a3c','#9a62d0','#ffc03c']:['#1fb8a8','#ff5a92','#4f94e8'])[k]
    box(g,col,.24,h,.2,0,h/2,0);box(g,'#fff4dc',.26,.022,.22,0,h,0);box(g,'#b84a36',.25,.05,.21,0,.025,0);box(g,'#6a3040',.06,.15,.012,-.055,.08,.104);box(g,'#fff4dc',.07,.09,.01,.055,.12,.102);box(g,warm,.05,.07,.012,.055,.12,.104)
    for(const q of [-.055,.055]){box(g,'#fff4dc',.068,.105,.01,q,h-.12,.102);box(g,warm,.046,.082,.012,q,h-.12,.104);box(g,ink,.085,.01,.03,q,h-.18,.11);for(let r=0;r<3;r++)ball(g,r%2?'#ff9ab8':'#ff3a5c',.012,q-.025+r*.025,h-.17,.122)}
   }
  }
  // Cut tissue paper, in rows that breathe with the evening air.
  const papers=['#ff3f86','#ffb01e','#12c4ac','#a75ae8','#ff6430','#3a9cff']
  for(const [y,z,half,n,k0] of [[.96,-.12,.88,10,0],[.84,.3,.86,9,3]]){
   const pts=garland(vec(-half,y,z),vec(half,y,z),.055,n*2,['#ffd070','#ffe9b0'],.085)
   for(let s=0;s<2;s++){
    const b=bone(0,y-.05,z);for(let k=s;k<n;k+=2){
     const p=pts[k*2],q=pts[k*2+2],w=(q.x-p.x)*.88,x=(p.x+q.x)/2,top=(p.y+q.y)/2-y+.035,g=group(b,x,top,0);g.rotation.z=Math.atan2(q.y-p.y,q.x-p.x)
     box(g,lit(new T.Color(papers[(k+k0)%6]).multiplyScalar(.8).getStyle()),w,.13,.004,0,-.065,0);for(let r=0;r<4;r++)mesh(g,new T.CircleGeometry(w/8,3,-Math.PI/2),lit(new T.Color(papers[(k+k0)%6]).multiplyScalar(.8).getStyle()),(r-1.5)*w/4,-.14,0)
     for(let r=0;r<6;r++){const u=r*tau/6;mesh(g,new T.CircleGeometry(.0125,6),lit('#ffe9b8'),.032*Math.cos(u),-.068+.032*Math.sin(u),.004)}mesh(g,new T.CircleGeometry(.012,6),lit('#ffe9b8'),0,-.068,.004)
    }
    moves.push(t=>{b.rotation.x=.24*Math.sin(t*1.7+s*2+z*4)})
   }
  }
  // The market table and its troupe of carved radishes.
  const skin='#f0245c',leaf='#5cc044';box(world,'#8f2f72',.92,.13,.2,0,.065,.46);box(world,'#fff4dc',.94,.014,.22,0,.136,.46);box(world,'#6aac44',.9,.014,.18,0,.147,.46)
  for(let k=0;k<15;k++){const q=mesh(world,new T.CircleGeometry(.034,3,-Math.PI/2),['#ffc23e','#1fc4ac','#fff4dc','#ff6b3c'][k%4],(k-7)*.062,.118,.572);q.scale.y=1.2}
  for(let k=0;k<6;k++){
   const b=bone((k-2.5)*.145,.153,.46),s=new T.Group();b.add(s);s.scale.setScalar(.3)
   k%2?cone(s,skin,.24,.36,0,.17,0):[-1,1].forEach(d=>cyl(s,skin,.045,.035,.2,d*.09,.09,0,7));ball(s,skin,.2,0,.36,0).scale.set(.19,.22,.18);ball(s,'#fff4ee',.13,0,.36,.09)
   ball(s,'#fff4ee',.17,0,.68,0);ball(s,skin,.18,0,.735,-.03).scale.y=.155;for(const d of [-1,1]){ball(s,ink,.03,d*.07,.68,.155);rod(s,skin,vec(d*.16,.44,0),vec(d*.34,k%3?.62:.3,.06),.045)}
   for(let q=0;q<5;q++){const l=ball(s,q%2?leaf:'#8fdc58',.2,.11*Math.sin(q*1.26),1,.08*Math.cos(q*1.26));l.scale.set(.06,.2,.045);l.rotation.z=-.55*Math.sin(q*1.26)}
   if(k===1||k===4){cyl(s,'#ffe9b0',.32,.34,.035,0,.84,0);cyl(s,'#ffd98a',.12,.16,.15,0,.92,0)}
   moves.push(t=>{const f=Math.abs(Math.sin(t*3.4+k*Math.PI/2));b.position.y=.153+.045*f;b.rotation.z=.2*Math.sin(t*3.4+k*Math.PI/2);b.rotation.y=k%2?.9*Math.sin(t*1.7+k):0;b.scale.set(1.05-.08*f,.94+.1*f,1.05-.08*f)})
  }
  // Two tall festival puppets sway beside it.
  for(const d of [-1,1]){
   const g=bone(d*.66,0,.42),q=group(g);q.scale.setScalar(.118);const face=d>0?'#c07a4c':'#d99a6a',hair='#2a1826'
   cone(q,d>0?'#1fc0a8':'#ff4f92',1.15,2.6,0,1.3,0,18);for(let k=0;k<3;k++)cyl(q,['#ffd04e','#fff4dc','#9a5ad0'][k],1-k*.23,1.1-k*.23,.17,0,.35+k*.52,0,18);cyl(q,'#fff4dc',.5,.6,.6,0,2.55,0);ball(q,face,.68,0,3.5,0);ball(q,hair,.7,0,3.7,-.16)
   for(const s of [-1,1]){ball(q,ink,.09,s*.24,3.54,.63);ball(q,'#ff8a80',.12,s*.4,3.32,.5);rod(q,'#fff4dc',vec(s*.45,2.7,0),vec(s*1.05,1.75,.2),.17);ball(q,face,.18,s*1.08,1.7,.2)}
   if(d>0){cyl(q,'#f0d08a',1.1,1.14,.09,0,4.02,0,20);cyl(q,'#e2b968',.42,.52,.45,0,4.25,0)}else for(let k=0;k<7;k++)ball(q,k%2?'#ff4a72':'#ffd04e',.17,.56*Math.sin((k-3)*.44),4.12,.46*Math.cos((k-3)*.44)-.05)
   moves.push(t=>{g.rotation.y=.5*Math.sin(t*.9+d)-d*.25;g.rotation.z=.07*Math.sin(t*1.9+d);g.position.y=.015*Math.abs(Math.sin(t*2.2))})
   // Red winter flowers in clay pots.
   for(const [x,z] of [[.36,.72],[.5,.68]]){cyl(world,'#d8703f',.035,.026,.05,d*x,.025,z,9);for(let k=0;k<7;k++){const a=k*2.4,r=k?.028:0;ball(world,k===5?'#3f8a44':'#ff2444',.022,d*x+r*Math.sin(a),.066+(k?0:.012),z+r*Math.cos(a)).scale.y=.012}ball(world,'#ffd24a',.008,d*x,.092,z)}
  }
  person(world,-.2,0,.68,{coat:'#ffc23e',skin:'#b56d49',s:.105,turn:2.7});person(world,.21,0,.69,{coat:'#38a8e0',skin:'#b56d49',s:.095,turn:-2.8,arms:2})
 }
}
