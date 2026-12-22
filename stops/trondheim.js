import {bake} from '../bake.js'

// The landmark answers a tap (its scene is in evenings.js); the secret hides nearby. See quest.js.
// Both are true. The archangel on top of the west front was given the face of a young folk singer
// by the sculptor who carved him, and since 1993 a bicycle lift has pushed people by one foot up
// the steep hill beside this bridge. Beginners fall off because they lean forward.
export const landmark={id:'angel',said:'True! The sculptor gave the archangel up there a folk singer’s face.',clue:'High on the left tower stands someone who would rather be on tour. Ring the bells.',dur:11.6,still:6}
export const secret={id:'lift',said:'True: the world’s first bicycle lift pushes you up this hill, by one foot.',clue:'A heavy delivery, a steep hill by the bridge, and something in the road that longs to help.'}
export const hide=ctx=>{const act=lift(ctx);act.end();return act}

// The tune is an old folk melody that everyone here knows from Christmas Eve: [note, beats].
const TUNE=[[67,2],[67,1],[67,1],[69,1],[66,1],[67,2],[71,1.5],[71,.5],[71,1],[71,1],[72,1],[69,1],[71,2],[71,1],[71,1],[74,1],[72,1],[71,2],[69,2],[67,3]],BEAT=.25,SONG=3.1
window.Carols?.define?.({
 // A harmonica (two reeds a hair apart) over a picked guitar.
 'angel-song':(t,{ac,fx,strike,hz})=>{
  let at=t
  for(const [n,b] of TUNE){
   const len=b*BEAT,low=ac.createBiquadFilter(),g=ac.createGain();low.type='bandpass';low.frequency.value=1500;low.Q.value=.6
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.05,at+.05);g.gain.setValueAtTime(.045,at+len*.75);g.gain.linearRampToValueAtTime(.0001,at+len);low.connect(g).connect(fx)
   for(const f of [hz(n),hz(n)*1.006,hz(n-12)]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(low);o.start(at);o.stop(at+len+.02);o.onended=()=>g.disconnect()}
   at+=len
  }
  const G=[43,55,59,62],D=[38,57,62,66],C=[48,55,60,64]
  ;[G,D,G,G,C,G,G,C,D,D,G,G].forEach((c,k)=>c.forEach((n,j)=>strike(hz(n),t+(k*2+j*.5)*BEAT,j?.045:.075,'WOOD')))
 },
 'lift-button':(t,{strike})=>{strike(988,t,.05,'GLASS');strike(1319,t+.12,.05,'GLASS')},
 'lift-boing':(t,{glide,strike})=>{strike(330,t,.09,'WOOD');glide(t,170,520,.16,.1,'triangle')},
 'lift-hum':(t,{glide,hiss})=>{glide(t,82,124,1.9,.09,'triangle');for(let k=0;k<11;k++)hiss(t+k*.17,{f:1300+k*60,q:3,vol:.05,dur:.05})},
 'lift-slip':(t,{glide,strike})=>{strike(240,t,.08,'WOOD');glide(t+.25,1250,230,1.05,.06)},
 'lift-bump':(t,{hiss,strike,bell})=>{hiss(t,{f:900,to:220,q:.5,vol:.26,dur:.4});strike(120,t,.14,'BASS');bell(t+.1,.05)},
 'lift-tut':(t,{strike})=>[0,.2,.4].forEach(d=>strike(620,t+d,.09,'WOOD')),
 'lift-zoom':(t,{glide,hiss})=>{glide(t,110,700,.95,.1,'triangle');hiss(t,{f:400,to:2800,q:.7,vol:.17,dur:1.05,attack:.5})},
 'lift-whee':(t,{glide,strike})=>{glide(t,520,980,.4,.06);glide(t+.42,980,640,.42,.05);for(const d of [.95,1.12])strike(2350,t+d,.05,'GLASS')},
 'lift-down':(t,{hiss,strike})=>{hiss(t,{f:700,to:1900,q:.7,vol:.12,dur:1.2,attack:.5});for(const d of [.2,.36,.75,.91])strike(2350,t+d,.045,'GLASS')}
})

const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,part=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)))
const smooth=t=>t*t*(3-2*t),ramp=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t),back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2
const hold=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
// A wobble that starts at `a` and dies away.
const boing=(t,a,speed=22,fade=5)=>t<a?0:Math.exp((a-t)*fade)*Math.sin((t-a)*speed)
// One-shot sounds and sprays. Late frames catch up; the calm still (dt 0) stays silent.
function cues(list){let n=0;return {reset(){n=0},run(age,dt){if(dt)while(n<list.length&&age>=list[n][0])list[n++][1]()}}}

// ---------- the archangel: a statue with a guitar he has been waiting to play ----------
// He stands at `home` on the tower and plays on `perch`, the top of the bridge gate.
export function angel({T,kit,live,home,perch}){
 const {vec,rod,mesh,box,ball,gold}=kit,stone=new T.Color('#b4c4cd')
 const cloth=c=>({m:new T.MeshStandardMaterial({color:stone,roughness:.8,emissive:'#000000'}),c:new T.Color(c)})
 const robe=cloth('#fff0cf'),skin=cloth('#f3bd90'),hair=cloth('#7a4a2c'),down=cloth('#ffffff'),mats=[robe,skin,hair,down]
 const me=live(...home),joint=(p,x,y,z)=>live(x,y,z,p),blob=(p,c,x,y,z,a,b=a,d=a)=>{const m=ball(p,c,1,x,y,z);m.scale.set(a,b,d);return m}
 mesh(me,new T.LatheGeometry([[0,0],[.36,0],[.34,.08],[.24,.5],[.2,.8],[.12,.96],[0,1]].map(([a,b])=>new T.Vector2(a,b)),16),robe.m)
 for(const d of [-1,1])blob(me,skin.m,d*.12,.03,.26,.08,.05,.13)
 // The left arm holds the neck of the guitar.
 rod(me,robe.m,vec(.17,.86,.03),vec(.4,.68,.2),.075);rod(me,robe.m,vec(.4,.68,.2),vec(.46,.84,.34),.065);ball(me,skin.m,.07,.47,.88,.35)
 const head=joint(me,0,1.17,.02);blob(head,skin.m,0,0,0,.22,.235,.21)
 // That famous mop of curls.
 for(let k=0;k<26;k++){const a=k*2.4,y=1-k/25*1.25,r=Math.sqrt(1-Math.min(1,y*y));if(Math.sin(a)*r>.45&&y<.45)continue;blob(head,hair.m,Math.cos(a)*r*.22,.05+y*.22,Math.sin(a)*r*.2-.03,.095)}
 for(const d of [-1,1]){blob(head,kit.ink,d*.075,.01,.2,.024,.032,.015);blob(head,skin.m,d*.2,-.02,0,.04,.06,.03)}
 blob(head,skin.m,0,-.045,.215,.03,.04,.03)
 // The harmonica on its wire, so both hands stay free.
 const harp=joint(head,0,-.105,.25);box(harp,'#dfe6f2',.22,.03,.07,0,.03,0);box(harp,'#a63b3b',.21,.03,.06,0,0,0);box(harp,'#dfe6f2',.22,.03,.07,0,-.03,0);for(const d of [-1,1])rod(harp,'#dfe6f2',vec(d*.11,0,0),vec(d*.19,-.14,-.14),.01)
 const wings=[-1,1].map(d=>{const g=joint(me,d*.1,.78,-.14);for(let k=0;k<7;k++){const a=1.15-k*.27,l=.62-k*.035,f=blob(g,down.m,d*Math.cos(a)*l*.72,Math.sin(a)*l*.72+.05,-.012*k,.1,l*.62,.03);f.rotation.z=d*(a-Math.PI/2)}bake(g);return g})
 const guitar=joint(me,-.02,.6,.27);guitar.rotation.z=.42
 for(const [x,r] of [[-.13,.2],[.09,.15]]){const b=mesh(guitar,new T.CylinderGeometry(r,r,.1,20),'#c9762f',x,0,0),f=mesh(guitar,new T.CylinderGeometry(r*.93,r*.93,.012,20),'#f0a850',x,0,.055);b.rotation.x=f.rotation.x=Math.PI/2}
 const hole=mesh(guitar,new T.CylinderGeometry(.055,.055,.012,14),'#3b2018',0,0,.064);hole.rotation.x=Math.PI/2
 box(guitar,'#5b3220',.5,.055,.045,.42,0,.05);box(guitar,'#3b2018',.14,.1,.05,.72,0,.05);box(guitar,'#fff3cf',.78,.02,.01,.26,0,.078)
 const arm=joint(me,-.18,.86,.04);rod(arm,robe.m,vec(),vec(-.17,-.2,.14),.075);rod(arm,robe.m,vec(-.17,-.2,.14),vec(.02,-.24,.33),.062);ball(arm,skin.m,.07,.05,-.25,.35)
 const halo=joint(me,0,1.52,-.02);mesh(halo,new T.TorusGeometry(.17,.022,8,28),kit.lit('#ffe27a')).rotation.x=1.35;kit.hot(halo,0,-.45,-.35,1.7)
 for(const g of [harp,head,guitar,arm,halo,me])bake(g)
 // Notes drift up from the strings.
 const pen=live();blob(pen,kit.lit('#ffd76a'),0,0,0,.1,.075,.05);box(pen,kit.lit('#ffd76a'),.028,.32,.028,.085,.16,0);box(pen,kit.lit('#ffd76a'),.14,.05,.028,.15,.3,0);bake(pen)
 const notes=Array.from({length:7},(_,k)=>{const n=k?pen.clone():pen;pen.parent.add(n);return n})
 const mid=vec(perch[0]-2.6,perch[1]+2.3,(home[2]+perch[2])/2),from=vec(...home),to=vec(...perch),glow=new T.Color('#ffb84d')
 return s=>{
  const out=ramp(s,1.1,2.9)*(1-ramp(s,9.8,11.3)),awake=hold(s,.35,1,11,11.5),spread=hold(s,.6,1.15,10.9,11.4),play=hold(s,SONG-.3,SONG,9.35,9.6)
  const flying=hold(s,1,1.3,2.6,2.95)+hold(s,9.75,9.95,10.9,11.3),beat=(s-SONG)/BEAT,land=boing(s,2.9,16,4)+boing(s,11.3,18,7),q=1-out
  me.position.set(from.x*q*q+2*mid.x*q*out+to.x*out*out,from.y*q*q+2*mid.y*q*out+to.y*out*out,from.z*q*q+2*mid.z*q*out+to.z*out*out)
  me.position.y+=.05*play*Math.abs(Math.sin(beat*Math.PI/2))+.12*hold(s,.7,.9,.95,1.1)
  me.scale.setScalar(lerp(.86,1.04,out));me.scale.y*=1-.14*land
  me.rotation.set(.45*flying*(s<6?1:-.4),.12*play*Math.sin(beat*Math.PI/4),.08*play*Math.sin(beat*Math.PI/2)+.5*flying*Math.sin(out*Math.PI)*(s<6?-1:1))
  head.rotation.set(.12*play*Math.cos(beat*Math.PI)+.45*hold(s,9.45,9.6,9.7,9.85),.25*Math.sin(s*1.3)*play,0)
  wings.forEach((g,k)=>{const d=k?1:-1;g.rotation.set(0,d*lerp(1.15,.18,spread),d*(lerp(-.5,.12,spread)+.55*flying*Math.sin(s*15)+.07*play*Math.sin(beat*Math.PI/2)))})
  arm.rotation.z=.3*play*Math.sin(beat*Math.PI*2);guitar.visible=harp.visible=awake>.02;guitar.scale.setScalar(Math.max(.01,back(part(s,1.5,2))*(1-ramp(s,10.6,11.2))));harp.scale.copy(guitar.scale)
  halo.visible=awake>.02;halo.scale.setScalar(Math.max(.01,awake));halo.position.y=1.52+.02*Math.sin(s*3)
  for(const {m,c} of mats){m.color.lerpColors(stone,c,awake);m.emissive.copy(m===down.m||m===robe.m?glow:c).multiplyScalar(.3*awake)}
  notes.forEach((n,k)=>{const f=((s-SONG)/2.1+k/7)%1,on=play*(s-SONG>k*.3?1:0);n.visible=on>.02;if(!n.visible)return;n.position.set(me.position.x+(k%2?1:-1)*(.55+f*1.1)+.14*Math.sin(f*9+k),me.position.y+.7+f*1.7,me.position.z+.35);n.scale.setScalar(on*1.25*Math.sin(f*Math.PI)**.6);n.rotation.z=.3*Math.sin(f*8+k)})
 }
}

// ---------- the bicycle lift: it has pushed people up this hill for years, and has opinions ----------
function lift(ctx){
 const {T,scene,kit,sparks,sfx,reduce}=ctx,{box,ball,mesh,vec,lit,ink,snow,gold,rod,red}=kit
 const joint=(p,x=0,y=0,z=0)=>{const g=kit.group(p,x,y,z);g.userData.live=true;return g}
 const blob=(p,c,x,y,z,a,b=a,d=a)=>{const m=ball(p,c,1,x,y,z);m.scale.set(a,b,d);return m}
 const ring=(p,c,r,w,x,y,z)=>{const m=mesh(p,new T.TorusGeometry(r,w,7,22),c,x,y,z);m.rotation.y=Math.PI/2;return m}
 // Everything stands on the hill's own axes: -z is up the street, and s is how far up.
 const hill=joint(scene,3.3,0,.62);hill.rotation.y=-.42
 const RISE=2.7,high=s=>{const u=part(s,.7,6);return .26+RISE*(.65*u+.35*smooth(u))},tilt=s=>Math.atan((high(s+.15)-high(s-.15))/.3)
 function strip(c,x0,x1,lift,deep=0){
  const p=[],ix=[],N=26
  for(let k=0;k<=N;k++){const s=-.55+k*9/N,y=high(s)+lift;p.push(x0,y-deep,-s,x0,y,-s,x0,y,-s,x1,y,-s,x1,y,-s,x1,y-deep,-s);if(k<N)for(const j of deep?[0,2,4]:[2]){const a=k*6+j;ix.push(a,a+1,a+7,a,a+7,a+6)}}
  if(deep)ix.push(1,0,5,1,5,4)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return mesh(hill,g,c)
 }
 const RAIL=.3
 strip('#dfeafa',-.85,2.5,0,4);strip('#6b5f74',-.6,.66,.02);strip('#241f33',RAIL-.05,RAIL+.05,.045)
 for(const d of [-1,1])strip('#c8ccd8',RAIL+d*.075-.022,RAIL+d*.075+.022,.06)
 for(let k=0;k<26;k++){const s=-.35+k*.3;for(let j=0;j<4;j++){const x=-.47+j*.31+(k%2)*.1;if(Math.abs(x-RAIL)<.2)continue;const b=box(hill,(k+j)%3?'#85778c':'#94869a',.22,.03,.2,x,high(s)+.025,-s);b.rotation.x=tilt(s)}}
 for(let k=0;k<15;k++){const s=k*.55;blob(hill,snow,-.74+.05*Math.sin(k*5),high(s),-s,.17,.13,.32);blob(hill,snow,.82+.05*Math.sin(k*3),high(s),-s,.19,.15,.32)}
 // Small wooden houses lean on each other all the way up.
 const pane=(g,x,y,z,side)=>{const w=side?.05:.3,d=side?.3:.05;box(g,snow,w+(side?0:.09),.42,d+(side?.09:0),x,y,z);box(g,lit('#ffc968'),w+.02,.33,d+.02,x,y,z);box(g,snow,side?w+.03:.035,.33,side?.035:d+.03,x,y,z)}
 const roof=new T.Shape([[-.68,0],[.68,0],[0,.62]].map(([a,b])=>new T.Vector2(a,b)))
 function house(s,c,tall,lean){
  const g=kit.group(hill,1.68,high(s),-s);g.rotation.z=lean
  box(g,c,1.36,tall+1.4,1.5,0,tall/2-.7,0);mesh(g,new T.ExtrudeGeometry(roof,{depth:1.5,bevelEnabled:false}),c,0,tall,-.75)
  for(const d of [-1,1]){const r=box(g,snow,1.04,.12,1.72,d*.37,tall+.36,0);r.rotation.z=-d*.74}
  for(const d of [-.33,.33])pane(g,d,tall-.38,.76);pane(g,0,tall+.2,.76);for(const d of [-.4,.4])pane(g,-.69,tall-.42,d,true)
  box(g,'#5b3340',.05,.66,.34,-.69,.33,0);box(g,'#a5573c',.26,.6,.26,-.32,tall+.62,-.3);box(g,snow,.32,.08,.32,-.32,tall+.95,-.3)
 }
 house(1.75,'#c8553d',1.25,.03);house(3.55,'#e2a63c',1.4,-.025);house(5.35,'#4d8f8b',1.25,.03);house(7.2,'#e9dcc0',1.45,-.02)
 const chimney=vec(1.36,high(7.2)+2.5,-7.5)
 // The button that starts it all.
 rod(hill,'#32405f',vec(.86,.1,-.45),vec(.86,1.3,-.45),.055);box(hill,'#2f6fb0',.26,.3,.16,.86,1.32,-.45);box(hill,snow,.3,.07,.2,.86,1.5,-.45)
 bake(hill)
 const button=joint(hill,.86,1.32,-.36);const lamp=ball(button,new T.MeshBasicMaterial({color:'#4dff9a'}),.075,0,0,0);lamp.scale.z=.05
 // The footplate. It is on springs, and sinks into the road when nobody needs it.
 const plate=joint(hill,RAIL,0,0),orange='#ff8a3c'
 blob(plate,orange,0,.2,0,.17,.22,.1);blob(plate,'#ffa862',0,.12,-.09,.16,.045,.12);rod(plate,'#c8ccd8',vec(0,-.2,0),vec(0,.1,0),.05)
 for(const d of [-1,1]){blob(plate,lit('#ffffff'),d*.075,.36,.03,.078,.09,.06)}
 bake(plate);const pupils=[-1,1].map(d=>{const m=blob(plate,lit('#1b1730'),d*.075,.36,.085,.036,.045,.02);m.userData.live=true;return m})
 // The delivery bicycle. Forward is -z.
 const bike=joint(hill),frame='#2f9a86',wheels=[[-.66,.2],[.42,.27]].map(([z,r])=>{const g=joint(bike,0,r,z);ring(g,ink,r-.025,.035,0,0,0);ring(g,'#d8dde8',r-.07,.012,0,0,0);for(let k=0;k<4;k++){const b=box(g,'#d8dde8',.012,(r-.05)*2,.014,0,0,0);b.rotation.x=k*Math.PI/4}bake(g);return g})
 for(const [a,b] of [[[0,.27,.42],[0,.68,.2]],[[0,.27,.42],[0,.26,.05]],[[0,.26,.05],[0,.68,.2]],[[0,.26,.05],[0,.62,-.3]],[[0,.66,.18],[0,.62,-.3]],[[0,.2,-.66],[0,.34,-.4]],[[0,.34,-.4],[0,.92,-.26]]])rod(bike,frame,vec(...a),vec(...b),.032)
 rod(bike,ink,vec(-.26,.93,-.2),vec(.26,.93,-.2),.027);blob(bike,'#4a2c24',0,.72,.2,.11,.05,.15);ball(bike,gold,.04,.12,.97,-.2)
 box(bike,'#a5673c',.66,.05,.52,0,.42,-.66);for(const d of [-1,1]){box(bike,'#b97a48',.05,.26,.52,d*.32,.55,-.66);box(bike,'#b97a48',.66,.26,.05,0,.55,-.66+d*.25)}
 bake(bike)
 // Its rider: a nisse in grey wool with the reddest hat in town.
 const man=joint(bike,0,.72,.2),wool='#8f9ab0',skin='#f0b98a',boots='#4a2c24'
 mesh(man,new T.LatheGeometry([[0,-.06],[.2,-.06],[.235,.06],[.2,.34],[.12,.5],[0,.52]].map(([a,b])=>new T.Vector2(a,b)),16),wool);const belt=mesh(man,new T.CylinderGeometry(.238,.238,.055,16),boots,0,.07,0)
 const scarf=mesh(man,new T.TorusGeometry(.13,.05,7,16),red,0,.47,0);scarf.rotation.x=Math.PI/2
 bake(man)
 const head=joint(man,0,.68,-.02);ball(head,skin,.2,0,0,0);blob(head,'#fffaf0',0,-.12,-.12,.17,.19,.11);blob(head,'#fffaf0',0,-.26,-.13,.1,.13,.07);blob(head,'#f08e70',0,-.01,-.21,.052,.045,.05);for(const d of [-1,1]){blob(head,ink,d*.075,.045,-.18,.024,.034,.015);blob(head,'#f39b80',d*.13,-.025,-.155,.035,.025,.015);blob(head,'#fffaf0',d*.06,-.05,-.2,.065,.03,.03);blob(head,skin,d*.2,0,0,.04,.06,.045)}
 blob(head,'#fffaf0',0,-.01,.1,.185,.16,.12);const brim=mesh(head,new T.TorusGeometry(.175,.05,8,18),'#e83345',0,.12,0);brim.rotation.x=Math.PI/2;bake(head)
 const hat=joint(head,0,.12,0),tip=joint(hat,0,.3,0);mesh(hat,new T.CylinderGeometry(.105,.19,.32,14),'#e83345',0,.15,0);ball(hat,'#e83345',.105,0,.31,0);mesh(tip,new T.ConeGeometry(.105,.34,14),'#e83345',0,.17,0);ball(tip,'#fffaf0',.07,0,.35,0);bake(hat);bake(tip)
 const legs=[-1,1].map(d=>{const g=joint(bike,d*.13,.68,.17);rod(g,'#39425c',vec(),vec(d*.05,-.5,0),.082);blob(g,boots,d*.05,-.55,-.05,.085,.07,.14);bake(g);return g})
 const arms=[-1,1].map(d=>{const g=joint(man,d*.18,.38,0);rod(g,wool,vec(),vec(0,-.36,0),.068);ball(g,'#c8374a',.075,0,-.4,0);bake(g);return g})
 // Presents ride on the bicycle until they fly, so they belong to the hill.
 const LOAD=[[-.08,.62,-.66,1.9,'#8a4aa3'],[.05,1.05,-.64,1.55,'#c8283a'],[-.02,1.4,-.66,1.2,'#2c8f68']],load=LOAD.map(([,,,k,c])=>{const g=joint(hill);kit.present(g,0,0,0,c);g.scale.setScalar(k);bake(g);return g})
 const p=vec(),q=vec(),c=vec(),spin=new T.Quaternion(),REST=1.2,low=vec(4.05,1.3,.2),top=vec(5.6,3.5,-4.6),aim=low.clone()
 const spray=(x,y,z,o)=>sparks.puff(hill.localToWorld(p.set(x,y,z)),o)
 const list=cues([
  [.62,()=>sfx('lift-button')],[.95,()=>sfx('lift-boing')],[1.1,()=>sfx('lift-hum')],[2.95,()=>sfx('lift-slip')],[4.2,()=>{sfx('lift-bump');spray(0,.3,.5,{n:60,speed:2.6,color:'#eef6ff',life:.9})}],
  [4.55,()=>sfx('lift-boing')],[4.85,()=>sfx('lift-tut')],[6,()=>{sfx('lift-zoom');spray(RAIL,.25,.5,{n:40,speed:2.4,color:'#ffd98a',life:.6})}],[7,()=>sfx('lift-whee')],
  ...[0,1,2].map(k=>[7.75+k*.14,()=>{sfx('pop');sparks.burst(hill.localToWorld(p.copy(chimney)).setY(p.y+.5+k*.25),{shape:'heart',scale:.45+k*.12,n:40,palette:['#ff8a9c','#ffd0c4','#ffd36a']})}]),
  [7.95,()=>spray(0,high(6.8),-6.8,{n:30,speed:1.8,color:'#eef6ff',life:.7})],[9,()=>sfx('lift-down')],[10.2,()=>{sfx('drift');spray(-.2,.25,.2,{n:50,speed:2.2,color:'#eef6ff',life:.8})}],[10.55,()=>sfx('twinkle')]
 ])
 // Everything that can move, in one place: rest is pose() with nothing asked of it.
 function pose({s=.1,y=0,yaw=REST,flip=0,roll=0,lean=0,leg=0,turn=.75,nod=0,arm=0,wave=0,reach=0,hang=0,breath=0}={}){
  bike.position.set(0,high(s)+y,-s);bike.rotation.set(tilt(s)*Math.cos(yaw)+flip,yaw,roll,'YXZ')
  wheels[0].rotation.x=-s/.2;wheels[1].rotation.x=-s/.27
  man.rotation.set(lean,0,-roll*.8);man.scale.set(1-breath*.03,1+breath*.05,1);head.rotation.set(nod-lean*.6,turn,0,'YXZ')
  hat.rotation.set(.12+hang*.35,0,-.1);tip.rotation.set(.25+hang,0,-.55)
  legs[0].rotation.x=.12;legs[1].rotation.set(-.15-.6*leg,0,.16*leg);legs[1].scale.y=1.12+.08*leg
  arms[0].rotation.set(lerp(1.05-lean*.7,2.7,arm),0,-arm*(.35+.4*Math.sin(wave)));arms[1].rotation.set(lerp(1.05-lean*.7,1.35,reach)+arm*(1.65-.5*(1-reach)),0,arm*(.35+.4*Math.sin(wave))+reach*.75)
 }
 function footplate(s,up,x=0,y=0,lx=0,ly=0){plate.position.set(RAIL,high(s)+lerp(-.52,.02,up),-s);plate.visible=up>.01;plate.rotation.set(tilt(s)+x,y,0,'YXZ');plate.scale.set(1-.12*(up-1),1+.25*(up-1),1);pupils.forEach((m,k)=>m.position.set((k?1:-1)*.075+lx*.03,.36+ly*.035,.085))}
 function stow(k,away=0,size=1,swing=0){
  const [x,y,z,r]=LOAD[k],g=load[k];bike.updateMatrix();p.set(x+swing*(k+1)*.09,y,z).applyMatrix4(bike.matrix);g.quaternion.copy(bike.quaternion).multiply(spin.setFromAxisAngle(c.set(0,1,0),.25*(k-1)+away*7))
  if(away){p.lerp(q.copy(chimney),away);p.y+=arc(away)*1.1}
  g.position.copy(p);g.visible=size>.01;g.scale.setScalar(r*size)
 }
 return {
  id:'lift',spots:[[3.3,.95,.6,1]],dur:11,still:2,look:{at:()=>aim,close:1.95},
  begin(){list.reset();aim.copy(low)},
  step(t,dt){
   const climb=part(t,1.1,2.95),slide=part(t,3.2,4.2),zoom=part(t,6,7),jump=part(t,7,7.95),coast=part(t,9,10.25)
   let s=.1;if(t<3.2)s=lerp(.1,3.4,climb**1.25);else if(t<6)s=lerp(3.4,-.12,slide*slide)+.22*ramp(t,4.2,4.5);else if(t<7)s=lerp(.1,6,zoom**1.7);else if(t<9)s=lerp(6,6.9,jump);else s=lerp(6.9,.1,smooth(coast)*.5+coast*.5)
   const yaw=t<8.4?REST*(1-ramp(t,.1,.5)):t<10?-Math.PI*ramp(t,8.45,8.95):lerp(-Math.PI,REST-TAU,ramp(t,10,10.45))
   const fall=hold(t,2.45,2.9,4.1,4.35),panic=hold(t,2.95,3.05,4.2,4.35),pushed=hold(t,.85,1.05,2.7,2.9)+hold(t,5.5,5.75,7,7.1),proud=hold(t,1.45,1.65,2.15,2.35),learn=hold(t,5.25,5.5,6.9,7.1),joy=hold(t,7.05,7.2,8.3,8.5)+hold(t,9,9.2,9.8,10)
   const scold=hold(t,4.6,4.75,5.45,5.6),jolt=boing(t,1.05,26,6)+boing(t,4.2,24,5)+boing(t,7.95,22,5)
   pose({
    s,yaw,y:arc(jump)*1.5+Math.max(0,.09*jolt),flip:TAU*smooth(part(t,7.08,7.86)),roll:.13*panic*Math.sin(t*19)+.05*pushed*Math.sin(t*7)*(t<3?1:0),
    lean:-.6*fall+.22*pushed*(1-fall)+.16*learn+.1*jolt,leg:Math.max(pushed,.4*panic),
    // Over the shoulder: at us when proud, at the footplate when it has something to say.
    turn:.75*(1-ramp(t,.1,.4))+2.5*proud+2.1*scold+.75*ramp(t,10.1,10.5)-.6*hold(t,.45,.55,.75,.9),nod:.35*proud-.25*scold,
    arm:Math.max(joy,panic),wave:t*(panic>.5?21:14),reach:hold(t,.45,.6,.72,.85),hang:1.1*pushed*climb+1.5*zoom*(1-jump)-1.5*slide*(1-ramp(t,4.2,4.4))+.4*jolt+.9*hold(t,9,9.3,10,10.3)
   })
   // The footplate, from the first nudge to a very smug last look.
   const behind=t<4.4?Math.min(s-.52,2.9):t<6?-.5-.35*hold(t,5.6,5.9,5.98,6):t<7?s-.52:6.2
   const up=t<4.4?back(part(t,.85,1.05))*(1-ramp(t,2.92,3)):t<7.4?back(part(t,4.5,4.72))*(1-ramp(t,7.1,7.25)):back(part(t,8,8.2))*(1-ramp(t,8.8,8.95))
   footplate(behind,up,.5*hold(t,5.15,5.35,5.5,5.65)-.3*hold(t,5.6,5.9,5.98,6.05),.65*hold(t,4.75,4.82,5.1,5.2)*Math.sin((t-4.75)*19),scold?-1:0,scold?.6:.3)
   for(let k=0;k<3;k++){const gone=part(t,7.25+k*.14,7.75+k*.14);stow(k,gone<1?gone:0,t<9?(gone<1?1-.45*gone:0):back(part(t,10.5+k*.1,10.7+k*.1)),(.5*boing(t,1.05,17,2)+.8*fall*Math.sin(t*13)+.5*boing(t,4.2,20,4)))}
   lamp.material.color.set(t>.62&&t<.95?'#ffffff':'#4dff9a');button.position.z=-.36-.05*hold(t,.58,.63,.7,.8)
   aim.lerpVectors(low,top,part(s,0,6.9))
   list.run(t,dt)
  },
  end(){pose();footplate(-.5,0);load.forEach((g,k)=>stow(k));lamp.material.color.set('#4dff9a');button.position.z=-.36},
  // He studies the hill and sighs. Behind his back the footplate pops up to offer its services,
  // and is gone whenever he turns to look.
  idle(t){
   const k=t%6.4,up=reduce?1:hold(k,1,1.18,3.5,3.6),look=reduce?0:hold(k,3.35,3.6,4.8,5.1),sigh=reduce?0:hold(k,5.2,5.6,5.9,6.3)
   pose({turn:-.55+2.1*look,nod:.22-.5*look-.45*sigh,breath:reduce?0:Math.sin(t*2)+1.5*hold(k,4.9,5.3,5.4,5.8),hang:.12*Math.sin(t*2)});load.forEach((g,n)=>stow(n))
   footplate(-.5,up*(1-.12*Math.sin(t*9)*hold(k,1.8,2,2.7,2.9)),0,.35*Math.sin(k*4)*up,-1,.5);lamp.material.color.set(reduce||Math.sin(t*4)>-.2?'#4dff9a':'#1d6b48')
  }
 }
}
