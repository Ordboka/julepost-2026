import * as T from './vendor/three.module.min.js'

// The look shared by every world: warm lights that glow, soft shadows, and a quality
// governor that quietly trades sparkle for speed on slower phones and laptops.
const quad='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
export function film(renderer,{strength=.85,maxRatio=1.8,onChange}={}){
 const scene=new T.Scene(),camera=new T.Camera(),size=new T.Vector2(),LEVELS=5
 const plane=new T.Mesh(new T.PlaneGeometry(2,2));plane.frustumCulled=false;scene.add(plane)
 const pass=(fragmentShader,uniforms,o={})=>new T.ShaderMaterial({vertexShader:quad,fragmentShader,uniforms,depthTest:false,depthWrite:false,...o})
 // Only bright, warm or colourful light glows. Snow is bright too, but nearly white, so it stays crisp.
 const pick=pass(`varying vec2 v;uniform sampler2D map;uniform vec2 px;
  vec3 key(vec2 p){vec3 c=texture2D(map,p).rgb;float l=dot(c,vec3(.3,.59,.11));float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
   return c*(smoothstep(.72,.93,l)*smoothstep(.2,.31,s)+.03*smoothstep(.95,1.,l));}
  void main(){gl_FragColor=vec4((key(v+px*vec2(-1,-1))+key(v+px*vec2(1,-1))+key(v+px*vec2(-1,1))+key(v+px))*.25,1.);}`,{map:{value:null},px:{value:new T.Vector2()}})
 const down=pass(`varying vec2 v;uniform sampler2D map;uniform vec2 px;
  void main(){vec3 c=texture2D(map,v).rgb*4.;
   c+=texture2D(map,v+px*vec2(-1,-1)).rgb+texture2D(map,v+px*vec2(1,-1)).rgb+texture2D(map,v+px*vec2(-1,1)).rgb+texture2D(map,v+px).rgb;
   gl_FragColor=vec4(c/8.,1.);}`,{map:{value:null},px:{value:new T.Vector2()}})
 const tent=`varying vec2 v;uniform sampler2D map;uniform vec2 px;uniform float k;
  void main(){vec3 c=texture2D(map,v).rgb*4.;
   c+=2.*(texture2D(map,v+px*vec2(1,0)).rgb+texture2D(map,v-px*vec2(1,0)).rgb+texture2D(map,v+px*vec2(0,1)).rgb+texture2D(map,v-px*vec2(0,1)).rgb);
   c+=texture2D(map,v+px).rgb+texture2D(map,v-px).rgb+texture2D(map,v+px*vec2(1,-1)).rgb+texture2D(map,v+px*vec2(-1,1)).rgb;
   gl_FragColor=vec4(c/16.*k,0.);}`
 const add={transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation}
 const up=pass(tent,{map:{value:null},px:{value:new T.Vector2()},k:{value:1}},add)
 let shot=null,chain=[],w=0,h=0,tier=0,slow=0,frames=0,previous=0,order=null,fine=false
 function resize(){
  renderer.getDrawingBufferSize(size)
  if(size.x===w&&size.y===h)return
  w=size.x;h=size.y;shot?.dispose();chain.forEach(t=>t.dispose())
  shot=new T.FramebufferTexture(w,h);shot.minFilter=shot.magFilter=T.LinearFilter
  chain=Array.from({length:LEVELS},(_,i)=>new T.WebGLRenderTarget(Math.max(2,w>>i+1),Math.max(2,h>>i+1),{type:T.HalfFloatType,depthBuffer:false}))
 }
 function draw(material,target){plane.material=material;renderer.setRenderTarget(target);renderer.render(scene,camera)}
 // The camera (camera.js) asks for one frame in finer detail. It is copied right after it is drawn,
 // before the browser clears it, and the next frame goes back to normal.
 window.takePicture=(ratio,take)=>{if(order)return false;order={ratio,take};fine=true;onChange?.(tier);return true}
 function bloom(k){
   resize();renderer.copyFramebufferToTexture(shot)
   const auto=renderer.autoClear;renderer.autoClear=false
   pick.uniforms.map.value=shot;pick.uniforms.px.value.set(.5/w,.5/h);draw(pick,chain[0])
   for(let i=1;i<LEVELS;i++){down.uniforms.map.value=chain[i-1].texture;down.uniforms.px.value.set(1/chain[i-1].width,1/chain[i-1].height);draw(down,chain[i])}
   up.uniforms.k.value=.82
   for(let i=LEVELS-1;i>0;i--){up.uniforms.map.value=chain[i].texture;up.uniforms.px.value.set(1/chain[i].width,1/chain[i].height);draw(up,chain[i-1])}
   up.uniforms.map.value=chain[0].texture;up.uniforms.px.value.set(1/chain[0].width,1/chain[0].height);up.uniforms.k.value=strength*k;draw(up,null)
   renderer.autoClear=auto
 }
 return {
  // Leave the original picture untouched and add its glow on top.
  glow(k=1){
   if(tier<2)bloom(k)
   if(order){const {take}=order;order=null;take(renderer.domElement)}
  },
  ratio:()=>Math.max(order?.ratio||0,Math.min(devicePixelRatio,[maxRatio,1.25,1.1,1][tier])),
  // Call once per frame. `paused` frames, such as those behind a dialog, are not counted.
  pace(ms,paused){
   if(fine&&!order){fine=false;onChange?.(tier)}
   const dt=ms-previous;previous=ms
   if(paused||document.hidden||dt>1000){frames=slow=0;return}
   frames++;if(dt>27)slow++
   if(frames<70)return
   if(slow>frames*.6&&tier<3){tier++;if(tier===3)renderer.shadowMap.autoUpdate=false;onChange?.(tier)}
   frames=slow=0
  },
  get tier(){return tier}
 }
}

// Give a finished scene soft shadows from one light. Glowing and see-through parts never cast any.
export function shadows(renderer,scene,light,{reach=16,center=[0,0,0],size=2048,distance=34}={}){
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const small=matchMedia('(pointer:coarse)').matches
 light.castShadow=true;light.position.normalize().multiplyScalar(distance).add(new T.Vector3(...center))
 light.target.position.set(...center);scene.add(light.target)
 light.shadow.mapSize.setScalar(small?Math.min(1024,size):size)
 Object.assign(light.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:1,far:distance*2.2})
 light.shadow.bias=-.0005;light.shadow.normalBias=.045;light.shadow.radius=3
 scene.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial||o.material.transparent)return
  o.receiveShadow=true;o.castShadow=!o.userData.flat
 })
}
