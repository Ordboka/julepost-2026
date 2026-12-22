import {T,tau,vec,dice,kit,group,live,hot,clamp,mix} from './home-kit.js'
import {fuse} from './scenery.js'
import {pineGeo} from './snowcraft.js'

// What the window looks out on: a snowy valley that keeps the reader's own time of day.
// How light it is outside, 1 at noon and 0 at night, for a place far enough north to have proper winters.
export function daylight(now){
 const day=(now-new Date(now.getFullYear(),0,0))/864e5,half=6-3*Math.cos(tau*(day+10)/365.25),h=now.getHours()+now.getMinutes()/60,off=Math.abs(h-12.2)
 return clamp((half+.9-off)/1.5)
}
export function outside(scene,reduce){
 const root=group(scene),time={value:0},day={value:0},dusk={value:0},aurora={value:0},flakes={value:1}
 const sky=new T.Mesh(new T.PlaneGeometry(26,14),new T.ShaderMaterial({depthWrite:false,uniforms:{time,day,dusk,aurora},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float time,day,dusk,aurora;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){float y=clamp((v.y-.42)/.42,0.,1.);
   vec3 night=mix(vec3(.075,.17,.4),vec3(.012,.03,.115),pow(y,.7)),noon=mix(vec3(.62,.76,.9),vec3(.24,.45,.76),y),eve=mix(vec3(.93,.45,.33),vec3(.12,.13,.4),pow(y,.55));
   vec3 o=mix(night,noon,day);o=mix(o,eve,dusk*.85);
   vec2 p=vec2(v.x*26.,v.y*14.)*5.,i=floor(p);float r=h(i),w=length(fract(p)-.2-.6*vec2(h(i+3.),h(i+7.)));
   float dark=(1.-day)*(1.-dusk*.7);o+=vec3(1.,.95,.84)*dark*step(.8,r)*smoothstep(.17*fract(r*37.)+.03,0.,w)*(.7+.3*sin(time*2.+r*99.))*smoothstep(0.,.3,y);
   // Curtains of green light, with a little violet at the hem.
   float x=v.x*26.,e=0.;vec3 a=vec3(0.);
   for(int k=0;k<3;k++){float q=float(k),b=.2+q*.13+.07*sin(x*.8+q*2.+time*.16)+.035*sin(x*2.1-time*.23+q);float d=y-b;
    float s=smoothstep(-.03,.02,d)*exp(-max(d,0.)*(5.-q))*(.55+.45*n(vec2(x*5.+q*9.+time*.35,time*.2)))*(.35+.65*n(vec2(x*.7-time*.1,q*4.)));a+=mix(vec3(.12,1.,.52),vec3(.55,.28,.95),smoothstep(0.,.3,d))*s;}
   o+=a*aurora*dark*.8;
   // The moon, low and nearly full.
   vec2 m=vec2(v.x*26.-7.3,v.y*14.-9.05);float d=length(m);o=mix(o,vec3(1.,.96,.82),smoothstep(.31,.28,d)*(1.-day)*(1.-dusk*.5));o+=vec3(.5,.58,.8)*exp(-d*2.1)*.35*(1.-day);
   gl_FragColor=vec4(o,1.);
   #include <colorspace_fragment>
  }`}))
 sky.position.set(-1.8,1.4,-15);root.add(sky)
 // Land and trees take their colour from the sky, never from the lamps indoors.
 const tint={value:new T.Color()},flat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 flat.onBeforeCompile=s=>{s.uniforms.air=tint;s.fragmentShader='uniform vec3 air;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=air;')}
 const land=group(root),b=kit(land,77),r=dice(431)
 for(const [x,y,z,w,h,c] of [[-5.5,-1.6,-13,7,3.5,'#8ea6cc'],[2,-1.8,-13.4,8,3.9,'#7f98c4'],[-2,-2.1,-10,7,2.8,'#b4c6e4'],[-6,-2.3,-7.4,5,2.7,'#ccdaf0'],[1,-2.45,-6.6,6,2.75,'#dbe6f8']]){const m=b.ball(c,1,x,y,z);m.scale.set(w,h,1.6)}
 b.box('#e4edfb',26,.1,9,-1.8,-.25,-7.2)
 for(let k=0;k<44;k++){const far=k<24,x=-9+r()*13,z=far?-9.4-r()*2.4:-4.3-r()*2.6;if(!far&&x>-3.15&&x<-1.5)continue;const h=far?.8+r()*.7:1.1+r()*1.5,m=b.put(pineGeo,new T.MeshBasicMaterial({vertexColors:true}),x,far?.25+.2*Math.sin(x):-.2,z);m.scale.setScalar(h);m.rotation.y=r()*6}
 // A neighbour across the field, with somebody still up.
 const near=group(land,-2.75,.05,-7.7);b.box('#7d3029',.72,.42,.5,0,.2,0,near);for(const s of [-1,1]){const q=b.box('#f2f7ff',.52,.07,.62,s*.2,.53,0,near);q.rotation.z=-s*.62}b.box('#5a2a26',.1,.3,.1,.2,.66,0,near)
 const panes=group(root,-2.75,.05,-7.7),q=kit(panes,3),glowy=[];for(const x of [-.2,.03,.24]){q.box(hot('#ffb54a',1.4),.11,.14,.02,x,.24,.26);glowy.push([-2.75+x,.29,-7.42])}
 fuse(land);for(const o of land.children)o.material=flat
 // Snow falls entirely on the graphics card.
 const N=520,seed=new Float32Array(N*3);for(let k=0;k<N*3;k++)seed[k]=r()
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(seed,3))
 const fall=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time,flakes,h:{value:800},day},
  vertexShader:`uniform float time,h,flakes;varying float a;void main(){float s=.16+.2*position.y,f=fract(position.x*7.+time*s*.22),z=-3.-position.z*5.;
   vec3 p=vec3(-7.+position.x*10.+.12*sin(time*.9+position.y*40.)+time*.0,4.2-f*4.6,z);a=smoothstep(0.,.1,f)*step(position.y,flakes);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=a<.01?vec4(9.):projectionMatrix*q;gl_PointSize=clamp((.02+.03*position.y)*projectionMatrix[1][1]*h*.5/-q.z,1.5,16.);}`,
  fragmentShader:'varying float a;uniform float day;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(.75,.84,1.),vec3(1.),day),a*smoothstep(1.,.25,d)*.9);}'})
 const snow=new T.Points(g,fall);snow.frustumCulled=false;snow.renderOrder=2;root.add(snow)

 // The sleigh, seen from far below: a silhouette with lanterns.
 const sleigh=group(root);sleigh.visible=false
 {const s=kit(sleigh,9),dark='#2a2348',red='#c22b3c',g0=group(sleigh),deer=[]
  s.plate(red,[[-.34,.02],[.2,.02],[.3,.2],[.22,.2],[.12,.12],[-.14,.14],[-.24,.3],[-.36,.32]],.16,0,.05,-.08,g0);s.thread('#e8b64c',[vec(-.38,.02,0),vec(-.2,-.03,0),vec(.22,-.03,0),vec(.38,.08,0)],.012,g0)
  s.ball(red,.085,-.08,.28,0,g0);s.ball('#f0b58c',.05,-.07,.4,0,g0);s.spire(red,.055,.12,-.08,.43,0,8,g0);s.drop('#fff',.02,-.08,.56,0,g0);s.ball('#fff4e0',.045,-.045,.375,0,g0);s.ball('#8a5a34',.1,-.24,.3,0,g0)
  for(let k=0;k<4;k++){const d=live(sleigh,.62+k*.3,.1+k*.018,0);const z=kit(d,k+2);const o=z.ball('#7a4a2c',1,0,0,0);o.scale.set(.1,.045,.04);z.rod('#7a4a2c',vec(.07,.01,0),vec(.12,.1,0),.022);const f=z.ball('#7a4a2c',.035,.145,.115,0);f.scale.x=.05
   for(const e of [-1,1]){z.rod(dark,vec(.12,.14,e*.01),vec(.09,.23,e*.03),.006);z.rod(dark,vec(.105,.18,e*.02),vec(.145,.22,e*.03),.005)}const legs=[-.06,.06].map(x=>{const l=live(d,x,-.02,0);const u=kit(l,4);u.rod('#5d3722',vec(),vec(.03,-.1,0),.011);fuse(l);return l});if(k===3)z.drop(hot('#ff4438',1.6),.016,.195,.115,0);fuse(d);d.userData.legs=legs;deer.push(d)}
  s.thread('#e8b64c',[vec(.24,.2,0),vec(.6,.13,0),vec(1.6,.17,0)],.005,g0);fuse(g0)
  const paint=new T.MeshBasicMaterial({vertexColors:true});sleigh.traverse(o=>{if(o.isMesh)o.material=paint});sleigh.userData.deer=deer}
 sleigh.scale.setScalar(.74)
 let start=-1e9
 const out={root,sleigh,panes:glowy,set(t,o){day.value=o.day;dusk.value=o.dusk
   const c=tint.value.set('#2f4a86').lerp(new T.Color('#f4f8ff'),o.day);c.lerp(new T.Color('#b0799a'),o.dusk*.6)},
  weather(kind){out.kind=kind},kind:'snow',call(t){if(t-start>9||t<start)start=t-(reduce?4.2:0);return start},get flying(){return sleigh.visible},
  at:v=>v.copy(sleigh.position).add(vec(.45,.1,0)),
  update(t,dt){
   time.value=reduce?4:t;const k=reduce?1:1-Math.exp(-dt*1.4);aurora.value=mix(aurora.value,out.kind==='aurora'?1:0,k);flakes.value=mix(flakes.value,out.kind==='snow'?1:0,k)
   const s=t-start,f=s/9.5;sleigh.visible=f>=0&&f<1
   if(sleigh.visible){const e=reduce?.5:f;if(reduce)t=4;sleigh.position.set(mix(-6.9,.6,e),1.42+.75*e+.1*Math.sin(e*9),-6.1);sleigh.rotation.z=.12+.05*Math.cos(e*9);sleigh.userData.deer.forEach((d,k)=>{d.position.y=.1+k*.018+.018*Math.sin(t*7+k*1.4);d.userData.legs.forEach((l,j)=>l.rotation.z=.6*Math.sin(t*9+k*1.4+j*2))})}
  },
  size(h){fall.uniforms.h.value=h}
 }
 return out
}
