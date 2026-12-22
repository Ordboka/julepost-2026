import {terrain,direction} from './terrain.js'

// The painted Earth: raised mountains, snow, deserts, a moving sea and its thin shell of air.
// skies.js supplies the sun, the city lights and the weather through earth.userData.air.
export function makeEarth({T,root,mesh,land,R}){
 const maps=terrain(land,R,stops.map(s=>direction(s.lat,s.lon))),blank=new T.DataTexture(new Uint8Array(4),1,1);blank.needsUpdate=true
 const air={sun:{value:direction(-23,-75)},time:{value:0},night:{value:blank},drift:{value:0},coast:{value:maps.coast},ground:{value:maps.ground},climate:{value:maps.climate},cover:{value:maps.cover},noise:{value:maps.noise}}
 const shape=new T.SphereGeometry(R,300,180),P=shape.attributes.position,U=shape.attributes.uv
 for(let i=0;i<P.count;i++){const k=1+maps.height(U.getY(i)*180-90,U.getX(i)*360-180)/R;P.setXYZ(i,P.getX(i)*k,P.getY(i)*k,P.getZ(i)*k)}
 shape.computeBoundingSphere()
 const rgb=h=>{const c=new T.Color(h);return `vec3(${[c.r,c.g,c.b].map(v=>v.toFixed(4))})`}
 const material=new T.MeshLambertMaterial();material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,air)
  s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 wn,wp;varying vec2 q;void main() {wn=mat3(modelMatrix)*normal;wp=(modelMatrix*vec4(position,1.)).xyz;q=uv;')
  s.fragmentShader=s.fragmentShader.replace('void main() {',`varying vec3 wn,wp;varying vec2 q;uniform vec3 sun;uniform float time,drift;uniform sampler2D coast,ground,climate,cover,night;uniform sampler3D noise;
   vec3 facing,shine;void main() {`)
  .replace('#include <color_fragment>',`
   vec3 w=normalize(wn),V=normalize(cameraPosition-wp),east=normalize(vec3(w.z,0.,-w.x)),north=cross(w,east);
   float lat=asin(clamp(w.y,-1.,1.))*57.2958,far=abs(lat);
   vec4 g=texture2D(ground,q),b=texture2D(climate,q),n=texture(noise,w*1.55),f=texture(noise,w*6.3);
   float shore=texture2D(coast,q).r+(f.r-.5)*.16+(n.g-.5)*.08,soft=max(fwidth(shore),.02),dry=smoothstep(.36,.72,b.r+(n.g-.5)*.4),land=smoothstep(.5-soft,.5+soft,shore),high=g.b*1.3;
   // Land: jungle, meadow and dark northern woods, gold grass round the deserts, rock above.
   float hot=1.-smoothstep(11.,31.,far+(n.r-.5)*12.),lush=smoothstep(.2,.7,b.b+(n.g-.5)*.5);
   vec3 c=mix(mix(${rgb('#5f9a3c')},${rgb('#a3b14a')},n.g),mix(${rgb('#7fa63d')},${rgb('#d0a544')},smoothstep(.3,.7,n.g)),hot);
   c=mix(c,mix(${rgb('#0f6a41')},${rgb('#2f9a4d')},f.g),max(lush,hot*smoothstep(.6,.8,n.r)*.7));
   c=mix(c,mix(${rgb('#1f5d4a')},${rgb('#3f7d4b')},f.r),smoothstep(43.,56.,far+(n.r-.5)*14.)*.85);
   c=mix(c,${rgb('#b98f3c')},smoothstep(.1,.45,b.r+(n.r-.5)*.3)*(1.-lush)*.85);
   c=mix(c,mix(mix(${rgb('#dba353')},${rgb('#cc7536')},n.r),${rgb('#a94f2c')},smoothstep(.62,.95,f.g)*.5),dry);
   c=mix(c,mix(${rgb('#75574f')},${rgb('#b0826a')},f.g),smoothstep(.4,.72,high+(f.r-.5)*.16)*.85);
   c*=.82+.36*f.b;
   float white=smoothstep(.1,.9,(far-(lat>0.?49.:61.))/10.+(n.r-.5)*1.9+(f.g-.5)*.9-b.g*2.2+high*1.1),steep=length(g.rg-.5)*4.,cap=smoothstep(.5,.66,high+(f.r-.5)*.2-dry*.05)*smoothstep(1.55,.75,steep+(f.g-.5)*.9);
   white=max(white*(1.-.75*smoothstep(.8,1.5,steep+(f.g-.5)*.8)*smoothstep(.35,.55,high)),cap);
   vec3 snow=mix(${rgb('#c3d6f4')},${rgb('#fdf6ee')},.35+.65*smoothstep(.2,.8,n.b*.5+f.r*.5));c=mix(c,snow*.77,white);
   c=mix(c,${rgb('#f6cf86')},smoothstep(.66,.54,shore)*(1.-white*.75)*.8);
   // Sea: turquoise over the shelves, midnight blue in the deep, white floes at the poles.
   float shelf=smoothstep(.02,.5,g.a+(n.g-.5)*.1),swell=texture(noise,w*4.7+vec3(time*.006,0.,-time*.004)).r;
   vec3 sea=mix(mix(${rgb('#0b3a8e')},${rgb('#1268b4')},n.r*.6+swell*.4),${rgb('#1497b4')},shelf*.85);
   sea=mix(sea,${rgb('#45cdbf')},smoothstep(.14,.5,shore)*(.75+.25*swell)*(1.-smoothstep(45.,70.,far)*.55));
   float lap=sin(shore*62.-time*1.1+n.r*9.);sea+=smoothstep(.72,1.,lap)*smoothstep(.12,.42,shore)*(1.-land)*vec3(.13,.2,.19);
   float floes=smoothstep(.0,.22,(far-(lat>0.?71.:63.))/14.+(n.r-.5)*.9)*smoothstep(.02,.075,abs(f.g-.5)+abs(n.b-.5)*.3-.012);
   sea=mix(sea,mix(${rgb('#bfe0f2')},${rgb('#f4f7fa')},f.r)*.85,floes);
   vec4 r=texture(noise,w*11.+vec3(-time*.012,time*.01,time*.008)),r2=texture(noise,w*17.-vec3(time*.013,0.,time*.011));
   float water=(1.-land)*(1.-floes);
   vec2 tilt=mix((g.rg-.5)*4.*(.75+.25*f.b)+(f.rg-.5)*.34*(.3+high),(r.rg+r2.gr-1.)*.11+(vec2(swell,n.g)-.5)*.1,water);
   facing=normalize(w-east*tilt.x-north*tilt.y);
   // Low sun catches one side of every ridge before the plain below it.
   float sunny=dot(w,sun),day=smoothstep(-.16,.26,sunny+(dot(facing,sun)-sunny)*.35*(1.-water)),dusk=exp(-pow((sunny-.03)*5.5,2.));
   float cloud=smoothstep(.5,.8,texture2D(cover,q-vec2(drift,0.)+vec2(.004,-.004)).r+(n.g-.5)*.4);
   diffuseColor.rgb=mix(sea,c,land)*mix(mix(vec3(.2,.3,.6),vec3(.36,.49,.82),white*land),vec3(1.08,1.04,1.),day)*(1.-.55*cloud*day)*mix(vec3(1.),vec3(1.02,.78,.68),dusk*.75);
   float dark=1.-smoothstep(-.12,.16,sunny);
   vec3 towns=texture2D(night,q).rgb,lamp=normalize((vec4(-.55,.62,.56,0.)*viewMatrix).xyz);
   shine=towns*(dark*1.9+.12);
   float glint=pow(max(0.,dot(facing,normalize(sun+V))),90.)*1.5+pow(max(0.,dot(facing,normalize(sun+V))),12.)*.13;
   float moon=pow(max(0.,dot(facing,normalize(lamp+V))),16.)*.26*(.35+1.3*r.g),fleck=smoothstep(.9,1.,texture(noise,w*13.).a)*smoothstep(.2,1.,sin(time*1.7+f.a*40.));
   shine+=water*(1.-cloud*.8)*(glint*smoothstep(-.05,.2,sunny)*vec3(1.,.77,.45)+moon*(.35+dark)*vec3(.55,.75,1.)+fleck*(.1+moon*2.)*vec3(.8,.9,1.));
   shine+=white*land*fleck*.4*vec3(.9,.95,1.);
   // A thread of gold leaf where the land meets the sea.
   float leaf=smoothstep(.47,.5,shore)*smoothstep(.59,.53,shore)*(1.-floes);shine+=leaf*mix(vec3(.16,.09,.02),vec3(.34,.17,.045),dark);
   float rim=pow(1.-max(0.,dot(w,V)),3.2);
   shine+=rim*(mix(vec3(.03,.1,.32),vec3(.16,.46,.85),day)*.62+dusk*vec3(.7,.24,.09)*.7)+dusk*vec3(.05,.013,.004);`)
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(facing,0.)).xyz);')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=shine;')
 }
 const earth=mesh(root,shape,material);earth.rotation.y=-Math.PI/2;Object.assign(earth.userData,{air,maps})
 // Air: how close each line of sight passes to the Earth decides how much of it glows.
 const halo=mesh(root,new T.SphereGeometry(R*1.2,64,48),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{sun:air.sun},
  vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`varying vec3 p;uniform vec3 sun;void main(){vec3 d=normalize(p-cameraPosition),m=cameraPosition-d*dot(cameraPosition,d);float h=length(m)-${R.toFixed(1)},s=dot(normalize(m),sun);
   float k=exp(-max(h,0.)*6.)*.55+exp(-max(h,0.)*2.2)*.2;k*=smoothstep(1.18,.5,h);
   float dusk=exp(-pow((s-.02)*3.6,2.));vec3 c=mix(vec3(.13,.24,.72),vec3(.32,.76,1.),smoothstep(-.3,.35,s));c=mix(c,mix(vec3(1.,.42,.2),vec3(.95,.45,.75),smoothstep(.0,.6,h)),dusk*.75);
   gl_FragColor=vec4(c,k*(.62+.38*smoothstep(-.4,.2,s)));}`}))
 halo.renderOrder=-1
 return earth
}
