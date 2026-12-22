import {T,vec,kit,live,clamp,mix,smooth,std,dice,group,paint} from './home-kit.js'
import {fuse} from './scenery.js'

// The fire: cold embers until somebody lights it, higher for every log.
export function fire(parent,{hearth,basket},{reduce,motes,sfx}){
 const root=group(parent,hearth.x,hearth.y,hearth.z),still=live(root),b=kit(still,6),r=dice(12)
 const bark=paint(128,64,g=>{g.fillStyle='#ece4d6';g.fillRect(0,0,128,64);for(let k=0;k<46;k++){g.fillStyle=r()<.7?'#3a302b':'#b8a894';g.fillRect(r()*128,r()*64,4+r()*14,1+r()*2.5)}},[1,1])
 const birch=std('#fff',{map:bark,roughness:.95}),cut=std('#d9ab72',{roughness:.9}),char=std('#2b1d18',{emissive:'#ff4a10',emissiveIntensity:0,roughness:1})
 const logGeo=new T.CylinderGeometry(.046,.05,.44,12,1,true).rotateZ(Math.PI/2),endGeo=new T.CircleGeometry(.046,12)
 function log(p,charred){const g=group(p),m=new T.Mesh(logGeo,charred?char:birch);g.add(m);for(const s of [-1,1]){const e=new T.Mesh(endGeo,charred?char:cut);e.position.x=s*.22;e.rotation.y=s*Math.PI/2;g.add(e)}g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g}
 // Ash, embers and the logs that lie ready on the dogs.
 for(let k=0;k<40;k++){const o=b.ball(['#4a403c','#5d524c','#332b28'][k%3],.03+r()*.03,(r()-.5)*.62,.0+r()*.015,(r()-.5)*.26);o.scale.y=.02}
 fuse(still)
 const coalMat=new T.MeshBasicMaterial({color:'#000'}),coals=[];for(let k=0;k<26;k++){const o=new T.Mesh(new T.IcosahedronGeometry(.018+r()*.016,0),coalMat);o.position.set((r()-.5)*.46,.018+r()*.03,(r()-.5)*.2);root.add(o);coals.push(o)}
 const bed=[[0,.13,.06,.05],[0,.13,-.07,-.04],[.02,.215,0,.55]].map(([x,y,z,a])=>{const g=log(root,true);g.position.set(x,y,z);g.rotation.y=a;return g})
 // Spare logs in the basket.
 const spare=[[-.02,.1,.07,.1],[.03,.1,-.05,-.12],[0,.19,.02,.06],[.02,.27,.05,-.14],[-.02,.27,-.06,.12]].map(([x,y,z,a])=>{const g=log(parent);g.position.set(basket.x+x,y,basket.z+z);g.rotation.y=a+Math.PI/2*.12;g.rotation.z=.04;return g})
 const flying=log(parent);flying.visible=false
 // Flames are painted by noise on three sheets, one behind the other.
 const time={value:0},power={value:0},sheets=[]
 const flame=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{time,power},
  vertexShader:'attribute float seed;varying vec3 v;void main(){v=vec3(uv,seed);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform float time,power;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){float x=(v.x-.5)*2.,y=v.y,t=time*1.35;
   float a=n(vec2(x*2.3+v.z*7.,y*2.4-t*1.5))*.6+n(vec2(x*5.+v.z*3.,y*5.-t*2.6))*.4;
   x+=(a-.5)*.75*y;float tongues=.62+.38*n(vec2(x*2.6+v.z*11.,t*.55)),height=power*tongues*(1.-pow(abs(x),2.4));
   float f=height-y*(.92+.3*a)-.34*(1.-a)*smoothstep(0.,.5,y);float k=smoothstep(0.,.42,f)*smoothstep(1.,.72,abs(x))*smoothstep(0.,.06,y);
   vec3 c=mix(vec3(.85,.12,.015),vec3(1.,.42,.05),smoothstep(.05,.4,k));c=mix(c,vec3(1.,.77,.27),smoothstep(.35,.78,k));c=mix(c,vec3(1.,.95,.74),smoothstep(.8,1.,k)*smoothstep(.5,.05,y));
   float o=smoothstep(.02,.3,k);gl_FragColor=vec4(c*o,o*.72);
  }`})
 for(let k=0;k<3;k++){const g=new T.PlaneGeometry(.74-k*.08,.84).translate(0,.42,0);g.setAttribute('seed',new T.Float32BufferAttribute(Array(4).fill(k*1.7),1));const m=new T.Mesh(g,flame);m.position.set((k-1)*.03,.03,.1-k*.1);m.renderOrder=3;m.userData.live=true;root.add(m);sheets.push(m)}
 const state={on:false,heat:0,extra:0,light:0,logs:0};let toss=null,caught=-1e9,tick=0
 const from=vec(basket.x,.34,basket.z),to=vec(hearth.x+.02,hearth.y+.28,hearth.z+.02)
 const burst=n=>{if(!reduce)for(let k=0;k<n;k++)motes.throw(hearth.x+(r()-.5)*.4,hearth.y+.2+r()*.2,hearth.z+.06+r()*.1,{vx:(r()-.5)*.3,vy:.5+r()*.8,vz:r()*.16,life:.7+r()*.9,s:.012+r()*.012,tint:r()<.5?'#ffcf70':'#ff8a34',sway:.25})}
 return {
  state,root,
  light(t,quiet){state.on=true;caught=quiet?-1e9:t;if(quiet)state.heat=.78;else sfx('match')},
  out(){state.on=false;sfx('hiss')},
  add(t){if(toss)return;toss={t};state.logs++;sfx('lift')},
  update(t,dt){
   time.value=t;const k=1-Math.exp(-dt*(state.on?.9:1.6))
   state.extra=Math.max(0,state.extra-dt*.014)
   const want=state.on?.78+Math.min(.36,state.extra):0;state.heat=reduce?want:mix(state.heat,want,k)
   if(toss){const f=reduce?1:clamp((t-toss.t)/.85),g=flying;g.visible=f<1;g.position.lerpVectors(from,to,smooth(f));g.position.y+=Math.sin(f*Math.PI)*.42;g.position.z+=Math.sin(f*Math.PI)*.62;g.rotation.set(f*5.5,.1+f*.5,0)
    if(f>=1){toss=null;sfx('log');state.extra=Math.min(.4,state.extra+.16);if(state.on)burst(46);else{state.on=true;caught=t}}}
   const flick=reduce?.9:.78+.13*Math.sin(t*11.3)+.09*Math.sin(t*23.7+1.4)+.1*Math.sin(t*5.1)
   state.light=state.heat*flick;power.value=state.heat*1.06;for(const m of sheets)m.visible=state.heat>.02
   const glow=Math.max(.16,state.heat*1.3)*(.8+.2*Math.sin(t*2.3));coalMat.color.setRGB(2.1*glow,.5*glow,.09*glow);char.emissiveIntensity=state.heat*.9*(.8+.2*Math.sin(t*3.1))
   tick-=dt;if(state.heat>.3&&tick<0){tick=.09+r()*.35;if(!reduce)motes.throw(hearth.x+(r()-.5)*.36,hearth.y+.3,hearth.z+.08,{vy:.35+r()*.5,vx:(r()-.5)*.1,life:.8+r(),s:.008+r()*.008,tint:'#ffae52',sway:.15});if(r()<.24)sfx('crackle')}
  }
 }
}
