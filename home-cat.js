import {T,vec,kit,live,group,shade,blob,clamp,mix,smooth} from './home-kit.js'
import {fuse} from './scenery.js'

// A grey cat with white socks. It sleeps, it wakes, it moves to a better place, and it sleeps.
const coat='#6d6a72',dark='#4d4a54',sock='#f3eee6',pink='#e59a94'
export function cat(scene,spots,{reduce,sfx,say,changed}){
 const root=group(scene),shadow=blob(root,0,.004,0,.6,.46,.6),body=group(root);let mode='curl',at=0,to=0,t0=0,awake=false,step=0,purr=-9,blink=0,lead=0
 const head=(p,k)=>{ // looks along +x
  const h=live(p),b=kit(h,2);b.ball(coat,.078,0,0,0).scale.set(.074,.068,.076);const m=b.ball(sock,1,.052,-.022,0);m.scale.set(.034,.026,.038);b.ball(pink,.008,.085,-.012,0);for(const s of [-1,1]){const e=b.put(new T.ConeGeometry(.031,.062,4),coat,-.008,.078,s*.043);e.rotation.set(s*.22,.75,0);const q=b.put(new T.ConeGeometry(.018,.042,4),pink,.004,.076,s*.043);q.rotation.set(s*.22,.75,0)}
  for(let j=-1;j<2;j++)b.box(dark,.035,.004,.01,.014,.068,j*.018).rotation.z=-.3;for(const s of [-1,1])for(let j=0;j<3;j++){const w=b.rod('#e9e4da',vec(.066,-.018,s*.022),vec(.062,-.012+j*.013-.012,s*.1),.0012)}
  fuse(h)
  const eyes=live(h),c=kit(eyes,1),lid=live(h),l=kit(lid,1);for(const s of [-1,1]){const e=c.ball('#b9d36a',1,.064,.012,s*.031);e.scale.set(.012,.0145,.0125);const i=c.ball('#15131a',1,.0745,.012,s*.0315);i.scale.set(.004,.012,.0045);const q=l.thread(dark,[vec(.07,.008,s*.018),vec(.076,.002,s*.031),vec(.066,.008,s*.044)],.003)}
  fuse(eyes);fuse(lid);return {h,eyes,lid,open(v){eyes.visible=v;lid.visible=!v}}
 }
 // Curled up, nose under tail.
 const curl=group(body),c=kit(group(curl),3);{const g=curl.children[0];const o=c.ball(coat,1,0,.085,0);o.scale.set(.2,.098,.165);const h=c.ball(coat,1,-.075,.088,-.02);h.scale.set(.125,.1,.13);for(let k=0;k<5;k++){const q=c.box(dark,.012,.02,.15,-.12+k*.05,.158+.022*Math.sin(k*.8),-.03);q.rotation.x=.06;q.visible=true}
  c.thread(coat,[vec(-.18,.05,.05),vec(-.13,.045,.165),vec(.02,.045,.2),vec(.13,.05,.17)],.03);c.ball(sock,.031,.14,.05,.165);const p=c.ball(sock,1,.12,.03,.12);p.scale.set(.05,.024,.028);fuse(g)}
 const ch=head(curl);ch.h.position.set(.145,.095,.075);ch.h.rotation.set(0,-.7,-.25)
 // Sitting up, tail round the feet.
 const sit=group(body),s=kit(group(sit),4);{const g=sit.children[0];const o=s.ball(coat,1,-.03,.115,0);o.scale.set(.115,.12,.1);const u=s.ball(coat,1,.022,.19,0);u.scale.set(.074,.13,.07);u.rotation.z=-.16;const w=s.ball(sock,1,.066,.2,0);w.scale.set(.036,.075,.042)
  for(const d of [-1,1]){s.rod(coat,vec(.055,.17,d*.036),vec(.08,.03,d*.036),.022);const q=s.ball(sock,1,.09,.018,d*.036);q.scale.set(.032,.02,.023);const f=s.ball(coat,1,.0,.055,d*.075);f.scale.set(.07,.058,.038)}fuse(g)}
 const sh=head(sit);sh.h.position.set(.062,.335,0);const tail=live(sit),tk=kit(tail,1);tk.thread(coat,[vec(0,0,0),vec(-.08,-.01,.06),vec(-.05,-.012,.15),vec(.06,-.01,.17)],.02);tk.ball(sock,.021,.062,-.01,.17);fuse(tail);tail.position.set(-.11,.035,0)
 // On its way.
 const walk=group(body),wk=kit(group(walk),5);{const g=walk.children[0];const o=wk.ball(coat,1,0,.185,0);o.scale.set(.165,.068,.064);const q=wk.ball(coat,1,-.1,.185,0);q.scale.set(.08,.075,.066);wk.rod(coat,vec(.11,.2,0),vec(.17,.25,0),.042);for(let k=0;k<5;k++)wk.box(dark,.012,.02,.085,-.12+k*.052,.246,0);fuse(g)}
 const wh=head(walk);wh.h.position.set(.2,.275,0);const wt=live(walk),wtk=kit(wt,1);wtk.thread(coat,[vec(0,0,0),vec(-.08,.03,0),vec(-.12,.13,0),vec(-.1,.22,0)],.017);wtk.ball(sock,.018,-.1,.22,0);fuse(wt);wt.position.set(-.165,.205,0)
 const legs=[[.1,1],[.1,-1],[-.115,1],[-.115,-1]].map(([x,z])=>{const l=live(walk,x,.15,z*.034),k=kit(l,1);k.rod(coat,vec(),vec(0,-.12,0),.019);const q=k.ball(sock,1,.008,-.134,0);q.scale.set(.026,.017,.02);fuse(l);return l})
 for(const p of [curl,sit,walk])shade(p)
 const place=v=>{root.position.copy(v.p);body.rotation.y=v.turn}
 const show=m=>{mode=m;curl.visible=m==='curl';sit.visible=m==='sit';walk.visible=m==='walk'}
 place(spots[0]);show('curl');ch.open(false)
 const lines=['The cat opens one eye. You may stay.','The cat has found a better place. It was always the plan.','The cat stretches, all the way to the last toe.','The cat has decided that this is hers now.','Purring. That is a yes.']
 let turn=0,now=0;const a=vec(),z=vec()
 return {
  get asleep(){return mode==='curl'},w:vec(),
  // First tap wakes it. After that it walks on.
  tap(t){
   if(mode==='walk')return
   if(!awake){awake=true;t0=t;ch.open(true);sfx('mew');say(lines[0]);step=1;show('sit');sh.open(true);return}
   to=(at+1)%spots.length;t0=t;show('walk');wh.open(true);step=2;sfx(turn%2?'purr':'mew');say(lines[1+turn++%4])
  },
  update(t,dt,watch){
   now=t;const age=t-t0;this.w.copy(root.position);this.w.y+=mode==='curl'?.1:.2
   const breath=reduce?0:Math.sin(t*1.5);curl.scale.set(1+.012*breath,1+.03*breath,1+.012*breath)
   if(mode==='curl'){ch.open(age>0&&age<0);if(!reduce)ch.h.rotation.z=-.25+.02*breath}
   if(mode==='sit'){
    // It watches the train go by.
    const want=watch?clamp(Math.atan2(-(watch.z-root.position.z),watch.x-root.position.x)-body.rotation.y,-1,1):0
    lead=reduce?want:mix(lead,Math.abs(want)>.99?0:want,1-Math.exp(-dt*2.5));sh.h.rotation.y=lead;sh.h.rotation.z=reduce?0:.04*Math.sin(t*.8);tail.rotation.y=reduce?0:.16*Math.sin(t*1.7)*(Math.sin(t*.4)>0?1:.2)
    sh.open(!(t%3.7<.13));const stretch=clamp(age/.9);sit.scale.set(1+.16*Math.sin(stretch*Math.PI),1-.13*Math.sin(stretch*Math.PI),1)
    if(age>16){show('curl');awake=false;t0=-1e9;ch.open(false);sfx('purr');changed?.()}
   }
   if(mode==='walk'){
    const from=spots[at],dest=spots[to],len=from.p.distanceTo(dest.p),dur=reduce?.01:Math.max(1.4,len/.72),f=clamp(age/dur);a.copy(from.p);z.copy(dest.p)
    const e=f,hopUp=smooth(e,.0,.14),hopDn=smooth(e,.84,1),floor=.02
    root.position.x=mix(a.x,z.x,smooth(e,.02,.98));root.position.z=mix(a.z,z.z,smooth(e,.02,.98))+(dest.via||from.via||0)*Math.sin(e*Math.PI)
    root.position.y=e<.5?mix(a.y,floor,hopUp)+Math.sin(hopUp*Math.PI)*(a.y>.1?.1:0):mix(floor,z.y,hopDn)+Math.sin(hopDn*Math.PI)*(z.y>.1?.22:0)
    const dx=z.x-a.x,dz=z.z-a.z+(dest.via||from.via||0)*Math.PI*Math.cos(e*Math.PI);body.rotation.y=Math.atan2(-dz,dx);legs.forEach((l,k)=>l.rotation.z=.55*Math.sin(t*11+(k===0||k===3?0:Math.PI)));walk.position.y=.006*Math.abs(Math.sin(t*11));wt.rotation.x=.25*Math.sin(t*3)
    if(f>=1){at=to;place(spots[at]);show('sit');t0=t;lead=0;sfx('purr')}
   }
  }
 }
}
