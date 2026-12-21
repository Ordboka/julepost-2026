import * as T from './vendor/three.module.min.js'

// One pool of sparks, moved entirely on the graphics card. A burst only writes where
// each spark starts and how fast it leaves, so even a big finale stays cheap.
const palettes=[['#ffd36a','#fff3c4','#ff9d3c'],['#ff5a6a','#ffd0c4','#ffb347'],['#6ae2ab','#e2ffe9','#58c7ff'],['#7cc8ff','#ffffff','#b58cff'],['#ff8ad4','#ffe1f3','#ffd36a']]
const tau=Math.PI*2
function heart(a){return [.82*Math.sin(a)**3,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16]}
function starEdge(a){
 const k=a/tau*10,i=Math.floor(k)%10,f=k%1,at=j=>{const r=j%2?.42:1,b=j*tau/10;return [r*Math.sin(b),r*Math.cos(b)]}
 const p=at(i),q=at(i+1);return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]
}
export function fireworks(parent,{max=5200,size=.3}={}){
 const geo=new T.BufferGeometry(),names=[['position',3],['aVel',3],['aColor',3],['aTime',4]]
 for(const [n,k] of names){const a=new T.BufferAttribute(new Float32Array(max*k),k);a.setUsage(T.DynamicDrawUsage);geo.setAttribute(n,a)}
 geo.attributes.aTime.array.fill(-99)
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{uTime:{value:0},uH:{value:800},uSize:{value:size}},
  // aTime holds start, life, gravity and drag.
  vertexShader:`attribute vec3 aVel,aColor;attribute vec4 aTime;uniform float uTime,uH,uSize;varying vec3 vC;varying float vA;
   void main(){float t=uTime-aTime.x,f=t/aTime.y;vA=0.;gl_PointSize=0.;gl_Position=vec4(2.,2.,2.,1.);if(f<0.||f>1.)return;
    float d=(1.-exp(-aTime.w*t))/aTime.w;vec3 p=position+aVel*d;p.y-=aTime.z*t*t*.5;
    float id=float(gl_VertexID);vA=(1.-f*f)*(f>.45?.55+.45*sin(uTime*31.+id*7.):1.);
    vC=mix(vec3(1.,.98,.88),aColor,smoothstep(0.,.16,f));
    vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(1.5,uSize*(1.-.45*f)*projectionMatrix[1][1]*uH*.5/-m.z);}`,
  fragmentShader:`varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.)+smoothstep(.3,.05,d);if(a*vA<.01)discard;gl_FragColor=vec4(vC,min(1.,a)*vA);}`})
 const points=new T.Points(geo,material);points.frustumCulled=false;points.renderOrder=8;parent.add(points)
 let head=0,now=0,dirty=false
 const c=new T.Color()
 function spark(p,v,color,start,life,gravity=0,drag=1.6){
  const a=geo.attributes,i=head;head=(head+1)%max;dirty=true
  a.position.setXYZ(i,p.x,p.y,p.z);a.aVel.setXYZ(i,v.x,v.y,v.z);c.set(color).convertLinearToSRGB();a.aColor.setXYZ(i,c.r,c.g,c.b);a.aTime.setXYZW(i,start,life,gravity,drag)
 }
 const v=new T.Vector3(),o=new T.Vector3()
 const api={
  puff(p,{n=26,speed=2.2,color='#dcecff',life=.7,gravity=5}={}){
   for(let i=0;i<n;i++){const a=Math.random()*tau,u=Math.random();v.set(Math.cos(a)*(1-u*.6),u*1.3,Math.sin(a)*(1-u*.6)).multiplyScalar(speed*(.4+Math.random()));spark(p,v,color,now,life*(.6+Math.random()*.5),gravity,1.2)}
  },
  burst(p,{shape='ball',scale=5,delay=0,palette=palettes[Math.random()*palettes.length|0],n=230}={}){
   const start=now+delay
   for(let i=0;i<n;i++){
    const a=i/n*tau
    let speed=1,life=1.7+Math.random()*.6,gravity=.9
    if(shape==='heart'||shape==='star'){const [x,y]=shape==='heart'?heart(a):starEdge(a);v.set(x,y,(Math.random()-.5)*.08);speed=.98+Math.random()*.04}
    else if(shape==='ring'){const r=i%4?1:.45;v.set(Math.cos(a)*r,Math.sin(a)*r*.4,Math.sin(a)*r);speed=.97+Math.random()*.06}
    else{const z=Math.random()*2-1,q=Math.sqrt(1-z*z);v.set(Math.cos(a*37)*q,z,Math.sin(a*37)*q);speed=shape==='willow'?.35+Math.random()*.65:i%3?.94+Math.random()*.1:.5;if(shape==='willow'){life+=1.2;gravity=1.7}}
    spark(p,v.multiplyScalar(speed*scale*1.65),shape==='willow'?palettes[0][i%3]:palette[i%3?0:1+i%2],start,life,gravity)
   }
  },
  // A rocket climbs from the ground, then opens at p.
  launch(p,opts={}){
   const rise=opts.rise??.85,from=o.set(p.x*.92,opts.ground??0,p.z).clone()
   for(let i=0;i<34;i++){const f=i/34,e=1-(1-f)**1.7;const q=from.clone().lerp(p,e);v.set((Math.random()-.5)*.25,-.5-Math.random()*.5,0);spark(q,v,'#ffc46b',now+f*rise,.38,0,1)}
   api.burst(p,{...opts,delay:rise+(opts.delay||0)})
   return rise
  },
  spark,palettes,
  update(t,height){
   now=t;material.uniforms.uTime.value=t;material.uniforms.uH.value=height
   if(dirty){for(const [n] of names)geo.attributes[n].needsUpdate=true;dirty=false}
  }
 }
 return api
}
