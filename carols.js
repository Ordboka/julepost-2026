// A tiny orchestra. Every carol here is in the public domain and written out as notes,
// so the whole soundtrack is synthesised in the browser with no audio files.
const Carols=window.Carols=(()=>{
const SONGS={
 // note:beats. Chords are one per bar, or two with a slash. `pickup` beats come before bar one.
 silent:{bpm:84,bar:3,key:0,
  tune:`G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3
   A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3
   D5:2 D5 F5:1.5 D5:.5 B4 C5:3 E5:3 C5:1.5 G4:.5 E4 G4:1.5 F4:.5 D4 C4:6`,
  chords:'C C C C G G C C F F C C F F C C G G C C C G C C'},
 tannenbaum:{bpm:100,bar:3,key:0,pickup:1,
  tune:`C4 F4:.75 F4:.25 F4 G4 A4:.75 A4:.25 A4:1.5 A4:.5 G4:.5 A4:.5 Bb4 E4 G4 F4
   C4 F4:.75 F4:.25 F4 G4 A4:.75 A4:.25 A4:1.5 A4:.5 G4:.5 A4:.5 Bb4 E4 G4 F4
   R:.5 C5:.5 C5:.5 A4:.5 D5:1.5 C5:.5 C5:.5 Bb4:.5 Bb4:1.5 Bb4:.5 Bb4:.5 G4:.5 C5:1.5 Bb4:.5 Bb4:.5 A4:.5 A4
   C4 F4:.75 F4:.25 F4 G4 A4:.75 A4:.25 A4:1.5 A4:.5 G4:.5 A4:.5 Bb4 E4 G4 F4:2`,
  chords:'F F C7 F F F C7 F F Gm C7 F F F C7 F'},
 deck:{bpm:138,bar:4,key:0,
  tune:`C5:1.5 Bb4:.5 A4 G4 F4 G4 A4 F4 G4:.5 A4:.5 Bb4:.5 G4:.5 A4:1.5 G4:.5 F4 E4 F4:2
   C5:1.5 Bb4:.5 A4 G4 F4 G4 A4 F4 G4:.5 A4:.5 Bb4:.5 G4:.5 A4:1.5 G4:.5 F4 E4 F4:2
   G4:1.5 A4:.5 Bb4 G4 A4:1.5 Bb4:.5 C5 G4 A4:.5 B4:.5 C5 D5:.5 E5:.5 F5 E5 D5 C5:2
   C5:1.5 Bb4:.5 A4 G4 F4 G4 A4 F4 D5:.5 D5:.5 D5:.5 D5:.5 C5:1.5 Bb4:.5 A4 G4 F4:2`,
  chords:'F F C/F C/F F F C/F C/F C F/C F/Dm C F F Bb/F C/F'},
 jingle:{bpm:168,bar:4,key:0,
  tune:`D4 B4 A4 G4 D4:3 D4:.5 D4:.5 D4 B4 A4 G4 E4:4 E4 C5 B4 A4 F#4:4 D5 D5 C5 A4 B4:4
   D4 B4 A4 G4 D4:4 D4 B4 A4 G4 E4:3 E4 E4 C5 B4 A4 D5 D5 D5 D5 E5 D5 C5 A4 G4:2 D5:2
   B4 B4 B4:2 B4 B4 B4:2 B4 D5 G4:1.5 A4:.5 B4:4 C5 C5 C5:1.5 C5:.5 C5 B4 B4 B4:.5 B4:.5 B4 A4 A4 B4 A4:2 D5:2
   B4 B4 B4:2 B4 B4 B4:2 B4 D5 G4:1.5 A4:.5 B4:4 C5 C5 C5:1.5 C5:.5 C5 B4 B4 B4:.5 B4:.5 D5 D5 C5 A4 G4:4`,
  chords:'G G G C C D D G G G G C C D D G G G G G C G A7 D G G G G C G D7 G'},
 wish:{bpm:172,bar:3,key:0,pickup:1,
  tune:`D4 G4 G4:.5 A4:.5 G4:.5 F#4:.5 E4 E4 E4 A4 A4:.5 B4:.5 A4:.5 G4:.5 F#4 D4 D4
   B4 B4:.5 C5:.5 B4:.5 A4:.5 G4 E4 D4:.5 D4:.5 E4 A4 F#4 G4:2
   D4 G4 G4 G4 F#4:2 F#4 G4 F#4 E4 D4:2 A4 B4 A4 G4 D5 D4 D4:.5 D4:.5 E4 A4 F#4 G4:2`,
  chords:'G C A7 D B7 Em C G G D A7 D G D C G'}
}
// Each place has its own instruments and its own order of songs.
const THEMES={
 book:{songs:['silent','tannenbaum'],lead:'box',shift:12,vol:.8,pace:.94,comp:'soft'},
 globe:{songs:['tannenbaum','silent','wish'],lead:'glass',shift:12,vol:.8,pace:.96,comp:'arp'},
 rail:{songs:['deck','wish'],lead:'box',shift:12,vol:.75,pace:.92,comp:'oom'},
 sleigh:{songs:['jingle','deck'],lead:'glass',shift:12,vol:.75,pace:.95,comp:'oom',bells:true},
 finale:{songs:['wish','jingle','deck'],lead:'both',shift:12,vol:1.1,pace:.92,comp:'oom',bells:true}
}
const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11}
const midi=s=>{const m=/^([A-G])([#b]?)(\d)$/.exec(s);return STEP[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)}
const hz=n=>440*2**((n-69)/12)
function chord(s){
 const m=/^([A-G])([#b]?)(m?)(7?)$/.exec(s),root=STEP[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)
 return [root,root+(m[3]?3:4),root+7,...(m[4]?[root+10]:[])]
}
// Turn a song into a flat list of timed events, measured in beats.
function score(song){
 const out=[];let b=0
 for(const tok of song.tune.trim().split(/\s+/)){
  const [n,d]=tok.split(':'),dur=d?+d:1
  if(n!=='R')out.push({b,dur,n:midi(n),part:'lead'})
  b+=dur
 }
 const total=b;let bar=song.pickup||0
 for(const c of song.chords.split(' ')){
  const halves=c.split('/')
  halves.forEach((h,i)=>out.push({b:bar+i*song.bar/2,dur:song.bar/halves.length,chord:chord(h),part:'chord'}))
  bar+=song.bar
 }
 out.sort((x,y)=>x.b-y.b)
 return {events:out,beats:Math.max(total,bar),bar:song.bar,pickup:song.pickup||0}
}
const scores={}
let ac=null,on=false,theme=null,bus,music,fx,verb,noise,timer=0,turn=0,queue=null,wind,windGain
let mood={chug:0,bells:0,wind:0},nextChug=0,chugStep=0

function boot(){
 if(ac)return
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return
 ac=new A()
 const squash=ac.createDynamicsCompressor();squash.threshold.value=-16;squash.ratio.value=4;squash.connect(ac.destination)
 bus=ac.createGain();bus.gain.value=on?1:0;bus.connect(squash)
 music=ac.createGain();music.gain.value=0;music.connect(bus)
 fx=ac.createGain();fx.connect(bus)
 // A small stone church, made from fading noise.
 verb=ac.createConvolver();const len=ac.sampleRate*2.6|0,ir=ac.createBuffer(2,len,ac.sampleRate)
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**3.2}
 verb.buffer=ir;const wet=ac.createGain();wet.gain.value=.34;verb.connect(wet).connect(bus)
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 const src=ac.createBufferSource();src.buffer=noise;src.loop=true
 wind=ac.createBiquadFilter();wind.type='bandpass';wind.frequency.value=420;wind.Q.value=.7
 windGain=ac.createGain();windGain.gain.value=0;src.connect(wind).connect(windGain).connect(bus);src.start()
 const lfo=ac.createOscillator(),depth=ac.createGain();lfo.frequency.value=.09;depth.gain.value=190;lfo.connect(depth).connect(wind.frequency);lfo.start()
}
function strike(freq,t,vol,partials,out=music){
 for(const [ratio,level,decay] of partials){
  if(freq*ratio>14000)continue
  const o=ac.createOscillator(),g=ac.createGain()
  o.frequency.value=freq*ratio
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*level,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+decay)
  o.connect(g);g.connect(out);g.connect(verb);o.start(t);o.stop(t+decay+.05)
  o.onended=()=>g.disconnect()
 }
}
const BOX=[[1,1,1.5],[2,.22,.8],[5.4,.09,.16]],GLASS=[[1,1,2.1],[4,.17,.5],[2.01,.12,1.2]],WOOD=[[1,1,.55],[2,.3,.25],[3,.12,.12]],BASS=[[1,1,.9],[2,.35,.4]]
function hiss(t,{f=6000,q=1,type='bandpass',vol=.1,dur=.1,to=0,attack=.004},out=fx){
 const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain()
 s.buffer=noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+dur)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 s.connect(b).connect(g).connect(out);s.start(t,Math.random());s.stop(t+dur+.03);s.onended=()=>g.disconnect()
}
function jingleBell(t,vol){hiss(t,{f:8200,q:5,vol:vol*.6,dur:.12});hiss(t+.012,{f:5600,q:9,vol,dur:.16})}
function playEvent(e,t,beat,th,sc){
 if(e.part==='lead'){
  const n=e.n+th.shift
  if(th.lead!=='glass')strike(hz(n),t,.075,BOX)
  if(th.lead!=='box')strike(hz(n),t,.07,GLASS)
  if(th.lead==='both')strike(hz(n-12),t,.05,WOOD)
  return
 }
 const [r,third,fifth,sev]=e.chord,low=r>6?36+r:48+r
 strike(hz(low),t,.09,BASS)
 const tones=[third,fifth,sev??r+12].map(k=>60+(k%12))
 if(th.comp==='oom'){
  for(let b=1;b<e.dur;b++)if(sc.bar===3||b%2)tones.slice(0,2).forEach(n=>strike(hz(n),t+b*beat,.024,WOOD))
 }else{
  const step=th.comp==='arp'?.5:1,run=[tones[0],tones[1],tones[2],tones[1]]
  for(let b=step,k=0;b<e.dur;b+=step,k++)strike(hz(run[k%4]+(th.comp==='arp'?12:0)),t+b*beat,.021,GLASS)
 }
}
function cue(t){
 const th=THEMES[theme],name=th.songs[turn++%th.songs.length],sc=scores[name]??=score(SONGS[name])
 queue={sc,th,i:0,t0:t,beat:60/(SONGS[name].bpm*th.pace),bell:0}
}
function pump(){
 if(!ac||!on||ac.state!=='running'||document.hidden)return
 const now=ac.currentTime,until=now+.7
 if(theme){
  if(!queue)cue(now+.35)
  // After a stall, drop what was missed so the notes never bunch up.
  if(queue.t0+(queue.sc.events[queue.i]?.b??queue.sc.beats)*queue.beat<now-.25)queue.t0=now+.1-(queue.sc.events[queue.i]?.b??queue.sc.beats)*queue.beat
  const q=queue
  while(q.i<q.sc.events.length&&q.t0+q.sc.events[q.i].b*q.beat<until){const e=q.sc.events[q.i++];playEvent(e,q.t0+e.b*q.beat,q.beat,q.th,q.sc)}
  if(q.th.bells)while(q.bell<q.sc.beats&&q.t0+q.bell*q.beat<until){const at=q.t0+q.bell*q.beat;if(at>now)jingleBell(at,q.bell%1?.009:.02);q.bell+=.5}
  if(q.i>=q.sc.events.length&&q.t0+q.sc.beats*q.beat<until)cue(q.t0+(q.sc.beats+(theme==='finale'?1:5))*q.beat)
 }
 if(mood.chug>0||mood.bells>0){
  if(nextChug<now)nextChug=now+.05
  while(nextChug<until){
   if(mood.chug>0)hiss(nextChug,{f:chugStep%4?620:880,q:.8,vol:(chugStep%4?.045:.085)*mood.chug,dur:.15,to:260})
   if(mood.bells>0)jingleBell(nextChug,(chugStep%2?.012:.03)*mood.bells)
   chugStep++;nextChug+=mood.chug>0?.17:.2
  }
 }
}
function wake(){
 if(!on)return
 boot();if(!ac)return
 ac.resume?.()
 if(!timer){timer=setInterval(pump,180);fade()}
}
function fade(){
 if(!ac)return
 const t=ac.currentTime
 bus.gain.cancelScheduledValues(t);bus.gain.setTargetAtTime(on?1:0,t,.12)
 music.gain.cancelScheduledValues(t);music.gain.setTargetAtTime(theme?THEMES[theme].vol:0,t,.5)
 windGain.gain.setTargetAtTime(mood.wind*.05,t,1.2)
}
for(const type of ['pointerdown','keydown','touchend'])addEventListener(type,wake,{capture:true,passive:true})
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():on&&ac.resume()})

function bleat(t,f){
 const o=ac.createOscillator(),b=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),d=ac.createGain()
 o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*.86,t+.5);l.frequency.value=17;d.gain.value=f*.07;l.connect(d).connect(o.frequency)
 b.type='bandpass';b.frequency.value=1150;b.Q.value=1.3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.05);g.gain.setValueAtTime(.05,t+.35);g.gain.exponentialRampToValueAtTime(.0001,t+.55)
 o.connect(b).connect(g).connect(fx);for(const x of [o,l]){x.start(t);x.stop(t+.6)}o.onended=()=>g.disconnect()
}
const glide=(t,from,to,dur,vol,type='sine')=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.05);o.connect(g).connect(fx);o.start(t);o.stop(t+dur+.1);o.onended=()=>g.disconnect()}
const FX={
 // Snow globe surprises.
 pop:t=>{glide(t,240,900,.1,.13);hiss(t+.03,{f:1800,q:.7,vol:.08,dur:.12})},
 spin:t=>{hiss(t+.35,{f:700,to:3200,q:1.4,vol:.09,dur:.9,attack:.3});[1319,1568,1976,2637].forEach((f,i)=>strike(f,t+.5+i*.12,.04,GLASS,fx));hiss(t+1.5,{f:5200,to:3600,q:2,vol:.03,dur:2.8,attack:.4})},
 hush:t=>{for(let i=0;i<6;i++)strike(880*.84**i,t+i*.15,.045,WOOD,fx)},
 twinkle:t=>[2093,2637,3136].forEach((f,i)=>strike(f*(.9+Math.random()*.2),t+i*.07,.02,GLASS,fx)),
 heart:t=>[[523,0],[659,.13],[784,.26],[1047,.5]].forEach(([f,d])=>strike(f,t+d,.07,BOX,fx)),
 bells:t=>{for(let i=0;i<4;i++)jingleBell(t+i*.15,i%2?.03:.06)},
 rustle:t=>{for(let i=0;i<5;i++)hiss(t+i*.07,{f:2600+Math.random()*2000,q:.8,vol:.06,dur:.1})},
 yip:t=>{glide(t+.25,620,1150,.09,.07,'triangle');glide(t+.42,700,1250,.08,.05,'triangle')},
 hop:t=>hiss(t,{f:1100,to:500,q:.7,vol:.06,dur:.09}),
 knock:t=>{strike(1450,t,.09,[[1,1,.1],[2.7,.5,.07]],fx);strike(1850,t+.01,.03,GLASS,fx)},
 hoho:t=>[.9,1.25,1.6].forEach((d,i)=>{glide(t+d,190-i*12,120,.24,.13,'triangle');hiss(t+d,{f:500,q:1,vol:.05,dur:.2})}),
 whirl:t=>{hiss(t,{f:300,to:1500,q:.8,vol:.2,dur:2.2,attack:1});hiss(t+1.8,{f:1400,to:320,q:.8,vol:.17,dur:2.4,attack:.5});glide(t+.1,300,1200,1.1,.03);glide(t+3,1200,320,1.1,.03)},
 found:t=>[784,988,1175,1568].forEach((f,i)=>strike(f,t+i*.07,.05,GLASS,fx)),
 // The carol steps aside while the little box plays.
 musicbox:t=>{
  music.gain.setTargetAtTime(0,t,.08);music.gain.setTargetAtTime(theme?THEMES[theme].vol:0,t+7,.6)
  let b=0;for(const x of 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4'.split(' ')){const [n,d]=x.split(':');strike(hz(midi(n)+12),t+.35+b*.2,.08,BOX,fx);b+=d?+d:1}
 },
 // The railway: a three-note steam whistle, chuffs in time with the wheels, sheep and stations.
 toot:t=>{for(const [f,v] of [[466,.03],[587,.026],[698,.022]]){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(f*.94,t);o.frequency.exponentialRampToValueAtTime(f,t+.09);o.frequency.setValueAtTime(f,t+.6);o.frequency.exponentialRampToValueAtTime(f*.93,t+.85);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*2,t+.07);g.gain.setValueAtTime(v*2,t+.55);g.gain.exponentialRampToValueAtTime(.0001,t+.9);o.connect(g);g.connect(fx);g.connect(verb);o.start(t);o.stop(t+.95);o.onended=()=>g.disconnect()}hiss(t,{f:2600,q:.6,vol:.05,dur:.85,attack:.06})},
 chuff:t=>hiss(t,{f:680+Math.random()*160,to:230,q:.7,vol:.1,dur:.17}),
 halt:t=>{hiss(t,{f:3400,to:900,q:.5,vol:.07,dur:.9,attack:.06});strike(1175,t+.12,.035,GLASS,fx);strike(1568,t+.3,.035,GLASS,fx)},
 drift:t=>{hiss(t,{f:900,to:240,q:.5,vol:.3,dur:.5});hiss(t+.08,{f:3200,to:1200,q:.6,vol:.07,dur:.7})},
 baa:t=>bleat(t,392),baaa:t=>bleat(t,311),
 tram:t=>{for(const d of [0,.24])strike(1865,t+d,.07,[[1,1,.7],[2.76,.4,.35]],fx)},
 toll:t=>[196,247,220,147,196].forEach((f,i)=>strike(f,t+i*.62,.13,[[.5,.45,3],[1,1,2.6],[1.19,.5,2],[1.5,.3,1.5],[2,.4,1.3],[2.74,.2,.7]],fx)),
 orchestra:t=>{const bow=(f,at,dur,v)=>{const o=ac.createOscillator(),b=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;b.type='lowpass';b.frequency.value=1500;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+Math.min(.12,dur*.3));g.gain.linearRampToValueAtTime(0,at+dur);o.connect(b).connect(g);g.connect(fx);g.connect(verb);o.start(at);o.stop(at+dur+.05);o.onended=()=>g.disconnect()}
  for(const [f,d] of [[220,0],[440,.12],[441.6,.3],[659,.5]])bow(f,t+d,1.5-d,.02)
  // Joy to the World, its first line.
  let at=t+1.6;for(const [n,b] of [[74,1],[73,.75],[71,.25],[69,1.5],[67,.5],[66,1],[64,1],[62,1.6]]){for(const [k,v] of [[0,.032],[-12,.02],[4,.008]])bow(hz(n+k),at,b*.42+.08,v);at+=b*.42}},
 crunch:t=>{for(let i=0;i<4;i++)hiss(t+i*.075,{f:2300-i*250,q:1.1,vol:.2,dur:.06});strike(170,t,.06,[[1,1,.1]],fx)},
 plop:t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(920,t+.1);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g).connect(fx);o.start(t);o.stop(t+.2)},
 saucer:t=>[523,659,784,988,1175,1319,1568,1976].forEach((f,i)=>strike(f,t+i*.11,.05,GLASS,fx)),
 fanfare:t=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>strike(f,t+[0,.14,.28,.42,.7,.84,.98][i],.09,BOX,fx)),
 throw:t=>hiss(t,{f:900,to:2600,q:1.2,vol:.09,dur:.22,attack:.05}),
 splat:t=>{hiss(t,{f:1500,to:300,q:.6,vol:.24,dur:.16});strike(150,t,.12,[[1,1,.12]],fx)},
 whistle:t=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(1750,t+.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.022,t+.15);g.gain.exponentialRampToValueAtTime(.0001,t+.85);o.connect(g).connect(fx);o.start(t);o.stop(t+.9)},
 boom:t=>{hiss(t,{f:380,to:70,q:.5,type:'lowpass',vol:.5,dur:.75});for(let i=0;i<9;i++)hiss(t+.2+Math.random()*.7,{f:4200+Math.random()*3000,q:3,vol:.05,dur:.05})},
 land:t=>{strike(210,t,.14,[[1,1,.14]],fx);strike(1568,t+.06,.045,GLASS,fx)},
 // The flight and its six landings.
 whoosh:t=>hiss(t,{f:500,to:1500,q:.5,vol:.1,dur:.6,attack:.2}),
 ring:t=>{hiss(t,{f:1200,to:4200,q:1,vol:.05,dur:.8,attack:.2});[0,4,7,11,14].forEach((n,i)=>strike(hz(72+n),t+i*.06,.05,GLASS,fx))},
 deliver:t=>[0,4,7,12].forEach((n,i)=>strike(hz(72+n),t+i*.09,.075,BOX,fx)),
 geese:t=>{for(let i=0;i<4;i++){const s=t+i*.19+Math.random()*.05,o=ac.createOscillator(),g=ac.createGain(),b=ac.createBiquadFilter(),f=i%2?400:470;o.type='sawtooth';b.type='bandpass';b.frequency.value=1000;b.Q.value=2.5;o.frequency.setValueAtTime(f*.8,s);o.frequency.linearRampToValueAtTime(f,s+.05);o.frequency.linearRampToValueAtTime(f*.72,s+.15);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.045,s+.03);g.gain.exponentialRampToValueAtTime(.0001,s+.16);o.connect(b).connect(g);g.connect(fx);g.connect(verb);o.start(s);o.stop(s+.2);o.onended=()=>g.disconnect()}},
 twinkle:t=>[7,12,16,19,24].forEach((n,i)=>strike(hz(72+n),t+i*.11,.045,GLASS,fx)),
 drum:t=>[0,.75,1.05,1.5].forEach((d,i)=>{strike(i%2?98:72,t+d,.2,[[1,1,.5],[1.6,.3,.2]],fx);hiss(t+d,{f:300,q:.8,vol:.04,dur:.06})}),
 lantern:t=>[0,7,12,4,16,19].forEach((n,i)=>strike(hz(67+n),t+i*.12,.055,BOX,fx)),
 choir:t=>[[60,64,67,72],[65,69,72,77],[67,71,74,79],[60,67,72,76]].forEach((c,j)=>c.forEach((n,k)=>{const s=t+j*1.5,o=ac.createOscillator(),v=ac.createOscillator(),d=ac.createGain(),g=ac.createGain(),b=ac.createBiquadFilter();o.type='triangle';o.frequency.value=hz(n);v.frequency.value=4.6+k*.3;d.gain.value=hz(n)*.006;v.connect(d).connect(o.frequency);b.type='lowpass';b.frequency.value=1500;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.026,s+.35);g.gain.setValueAtTime(.026,s+1.15);g.gain.linearRampToValueAtTime(0,s+1.8);o.connect(b).connect(g);g.connect(fx);g.connect(verb);o.start(s);v.start(s);o.stop(s+1.85);v.stop(s+1.85);o.onended=()=>g.disconnect()})),
 cable:t=>{[0,.5].forEach(d=>[[1,1,1.4],[2.7,.4,.7],[5.1,.2,.3]].forEach(p=>strike(880,t+d,.04,[p],fx)));[0,3,7,10,14].forEach((n,i)=>strike(hz(65+n),t+.8+i*.14,.04,GLASS,fx))},
 marimba:t=>[12,16,19,16,21,19,16,12,14,16,19,16,14,12,9,7,12,16,19,16,21,24,21,19,16,19,16,14,12,7,12,12].forEach((n,i)=>{strike(hz(60+n),t+.25+i*.262,.085,WOOD,fx);if(i%4===0)strike(hz(48+[0,5,7,0][(i>>2)%4]),t+.25+i*.262,.1,WOOD,fx)}),
 lid:t=>{hiss(t,{f:500,to:5200,q:.7,vol:.2,dur:1.1,attack:.5});[523,659,784,1047,1319,1568,2093].forEach((f,i)=>strike(f,t+.25+i*.075,.05,GLASS,fx))}
}
return {
 play(name){if(theme===name)return;theme=name;queue=null;turn=0;fade();if(on&&ac)wake()},
 enable(v){on=!!v;if(on)wake();else fade();if(!on)queue=null},
 // Set without waking, before the first tap has given permission to play sound.
 ready(name,v){theme=name;on=!!v},
 mood(m){mood={...mood,...m};fade()},
 sfx(name,delay=0){if(!on||!ac||ac.state!=='running')return;FX[name]?.(ac.currentTime+.01+delay)},
 // Secrets bring their own sounds: fn(t,{strike,hiss,glide,bell,hz,ac,fx}) starts at time t.
 define(extra){for(const [k,f] of Object.entries(extra))FX[k]=t=>f(t,{strike:(f,t,v,bank='GLASS',out=fx)=>strike(f,t,v,{BOX,GLASS,WOOD,BASS}[bank]||bank,out),hiss,glide,bleat,bell:jingleBell,hz,ac,fx})},
 star(k){if(!on||!ac||ac.state!=='running')return;const s=[0,2,4,7,9],n=72+12*Math.floor(k/5)%36+s[k%5];strike(hz(n),ac.currentTime+.01,.1,GLASS,fx);strike(hz(n+7),ac.currentTime+.09,.07,GLASS,fx)},
 // For checks: beats in the tune must match the bars of harmony.
 audit:()=>Object.entries(SONGS).map(([k,s])=>{const tune=s.tune.trim().split(/\s+/).reduce((a,x)=>a+(+x.split(':')[1]||1),0);return [k,tune-(s.pickup||0),s.chords.split(' ').length*s.bar]}),
 get state(){return {on,theme,ctx:ac?.state,song:queue&&queue.i}}
}
})()
