// Toys for chapter two, first half: Sam's bill splitter, Liv's red threads and Iris's receipt.
// ToyBits holds the few helpers that two.js, two-b.js and three.js share.
window.ToyBits={
 // Timers that die with the toy.
 clock(){let ids=[];return {after(ms,f){ids.push(setTimeout(f,ms))},stop(){ids.forEach(clearTimeout);ids=[]}}},
 // The closing thought. It stays folded away until he has tried something, then the toy counts as tried.
 take(box,kit,html){
  const e=kit.el('div','tb-take',`<b>With a real assistant</b><p>${html}</p>`);e.hidden=true;box.append(e)
  return ()=>{kit.done();if(e.hidden){e.hidden=false;kit.sfx('twinkle')}}
 },
 kr:n=>Math.round(n).toLocaleString('en-US')
}
;(()=>{
const {clock,take,kr}=ToyBits

// ---------- Sam: a bill splitter you change by asking ----------
// The code on show is the code that runs. Each wish swaps a few lines of it.
const source=f=>[
 `function split(bill, people${f.wine?', wine':''}) {`,
 f.zero&&"  if (people < 1) return 'Who pays?'",
 f.wine&&"  if (people < 2) return 'Who drinks?'",
 f.tip&&'  bill = bill + bill / 10',
 f.wine?'  let share = (bill - wine) / people':'  let share = bill / people',
 f.wine&&'  let drinker = share + wine/(people-1)',
 f.round&&`  share = Math.${f.ceil?'ceil':'round'}(share)`,
 f.wine&&f.round&&`  drinker = Math.${f.ceil?'ceil':'round'}(drinker)`,
 f.wine?'  return [share, drinker]':'  return share','}'].filter(Boolean)
const wishes=[
 ['zero','Handle zero people','One new line, before the sum. It stops when there is nobody to divide by.'],
 ['round','Round to whole kroner','The share is now rounded to the nearest krone. Try 1,000 kr between 3, and look at “together”.'],
 ['tip','Add a 10% tip','A tenth is added before the bill is shared.'],
 ['wine','Let one person skip the wine','A bigger wish touches more lines. The wine is taken out first, then shared by the others.'],
 ['ceil','Never leave the bill short','One word changed: “round” became “ceil”, which always rounds up. Any kroner to spare go to the waiter.']]
const together=(r,n)=>Array.isArray(r)?r[0]+r[1]*(n-1):r*n
const trials=[
 {name:f=>f.tip?'600 kr plus tip between 3 is 220 each':'600 kr between 3 is 200 each',run:(s,f)=>[s(600,3,0)].flat()[0]===(f.tip?220:200)},
 {name:()=>'0 people gives a clear warning',run:s=>typeof s(600,0,0)==='string'},
 {name:()=>'1,000 kr between 3 gives whole kroner',run:s=>[s(1000,3,0)].flat().every(Number.isInteger)},
 {name:f=>`Together, 3 people cover ${f.tip?'1,100':'1,000'} kr`,run:(s,f)=>together(s(1000,3,0),3)>=(f.tip?1100:1000)-.01},
 {name:()=>'Skipping the wine costs less',when:f=>f.wine,run:s=>{const r=s(900,3,300);return r[0]<r[1]}}]
// Which lines stayed, went and arrived (longest common subsequence).
function diff(a,b){
 const n=a.length,m=b.length,t=Array.from({length:n+1},()=>Array(m+1).fill(0)),out=[]
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)t[i][j]=a[i]===b[j]?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1])
 let i=0,j=0
 while(i<n||j<m)if(i<n&&j<m&&a[i]===b[j]){out.push(['',a[i++]]);j++}else if(i<n&&(j>=m||t[i+1][j]>=t[i][j+1]))out.push(['-',a[i++]]);else out.push(['+',b[j++]])
 return out
}
const safe=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
Toys.add(2,0,{
 title:'The bill splitter',lead:'Ask for changes in plain words. Watch the app and its code change.',
 icon:'<svg viewBox="0 0 48 48"><rect x="9" y="4" width="30" height="40" rx="5" fill="#a3242c"/><rect x="13" y="9" width="22" height="10" rx="2" fill="#dbe8c4"/><path d="M17 16h8" stroke="#2c4a35" stroke-width="2.5"/><g fill="#ffd184"><circle cx="17" cy="26" r="3"/><circle cx="24" cy="26" r="3"/><circle cx="31" cy="26" r="3"/><circle cx="17" cy="35" r="3"/><circle cx="24" cy="35" r="3"/></g><circle cx="31" cy="35" r="3" fill="#8fd0a4"/></svg>',
 mount(box,kit){
  const {el}=kit,time=clock()
  let bill=600,people=3,wine=200,at=0,shown=source({}),lights=[]
  const saves=[{label:'First try',f:{},from:0}],now=()=>saves[at].f
  const root=el('div','sam',`<div class="sam-col"><div class="sam-app"><div class="sam-dial"><output></output><small></small></div><div class="sam-keys"></div></div>
   <div class="sam-tests"><h3>Tests<button class="tb-go" data-run>Run the tests</button></h3><ul></ul></div></div>
   <div class="sam-col"><div class="sam-ask"><h3>What should Sam ask for?</h3><div class="sam-wishes"></div></div>
   <div class="sam-code"><h3>The code that runs it<button class="tb-quiet" data-undo>↶ Undo</button></h3><pre tabindex="0" aria-label="The code. Lines with a plus are new, lines with a minus are gone."></pre><p class="sam-why">This is all of it: divide the bill, show the share.</p></div>
   <div class="sam-saves"><h3>Saved versions</h3><div></div></div></div>`)
  box.append(root,el('p','tb-print','The changes were written in advance, not by a live AI. The calculator really does run the code you see.'))
  const reveal=take(box,kit,'Ask for one change at a time. Then say: “Add a test for the odd cases, like zero people, and show me which lines you changed.” Keep the version that passes.')
  const q=s=>root.querySelector(s)
  const run=()=>new Function('return '+source(now()).join('\n'))()
  const say=n=>Number.isInteger(n)?kr(n)+' kr':n+(isFinite(n)?' kr':'')
  function app(){
   const r=run()(bill,people,wine),out=q('output'),due=now().tip?bill+bill/10:bill,word=typeof r==='string',odd=r===Infinity
   out.textContent=word?r:Array.isArray(r)?r.map(say).join(' · '):say(r)
   out.classList.toggle('long',out.textContent.length>13);out.classList.toggle('odd',odd)
   const sum=word||odd?0:+together(r,people).toFixed(2)
   q('.sam-dial small').textContent=word?'A clear message instead of a strange number':odd?'kr each. That can’t be right.':`${Array.isArray(r)?'no wine · with wine.':'each.'} Together ${sum.toLocaleString('en-US')} of ${kr(due)} kr`
   q('.sam-dial').classList.toggle('short',!word&&!odd&&sum<due-.01)
  }
  function keys(){
   const row=(name,val,step,min,max,set)=>{
    const d=el('div','sam-key',`<span>${name}</span><button aria-label="Less: ${name}">−</button><b>${val()}</b><button aria-label="More: ${name}">+</button>`),[a,b]=d.querySelectorAll('button')
    const move=k=>{set(Math.max(min(),Math.min(max(),k)));d.querySelector('b').textContent=val();app();kit.sfx('knock');if(people===0&&typeof run()(bill,0,wine)!=='string')kit.say('Zero people? The app has no answer for that yet.')}
    a.onclick=()=>move(step(-1));b.onclick=()=>move(step(1));return d}
   q('.sam-keys').replaceChildren(
    row('Bill',()=>kr(bill)+' kr',d=>bill+d*100,()=>200,()=>3000,v=>{bill=v;wine=Math.min(wine,bill)}),
    row('People',()=>people,d=>people+d,()=>0,()=>12,v=>people=v),
    ...now().wine?[row('Wine',()=>kr(wine)+' kr',d=>wine+d*50,()=>0,()=>bill,v=>wine=v)]:[])
  }
  function code(why){
   const next=source(now()),d=diff(shown,next);shown=next
   q('pre').innerHTML=d.map(([s,l],i)=>`<span class="${s==='+'?'add':s==='-'?'del':''}" style="--i:${i}"><i>${s||' '}</i>${safe(l)}</span>`).join('')
   if(why)q('.sam-why').textContent=why
  }
  function tests(){
   q('ul').innerHTML=trials.map((t,i)=>t.when&&!t.when(now())?'':`<li class="${lights[i]??''}"><i aria-hidden="true"></i>${t.name(now())}<span>${lights[i]==='ok'?'passes':lights[i]==='bad'?'fails':'not run'}</span></li>`).join('')
  }
  function ask(){
   q('.sam-wishes').replaceChildren(...wishes.filter(w=>w[0]!=='ceil'||now().round).map(([k,text,why])=>{
    const b=el('button',k==='ceil'?'new':'',now()[k]?'✓ '+text:'“'+text+'”');b.disabled=!!now()[k]
    b.onclick=()=>{saves.push({label:text,f:{...now(),[k]:true},from:at});go(saves.length-1,why);kit.sfx('chuff');kit.say('Changed. The old tests haven’t seen this version yet.');q('.sam-wishes button:not(:disabled)')?.focus({preventScroll:true})}
    return b}))
  }
  function history(){
   q('.sam-saves div').replaceChildren(...saves.map((s,i)=>{const b=el('button',i===at?'on':'',`<small>${i+1}</small>${s.label}`);b.setAttribute('aria-pressed',i===at);b.onclick=()=>{if(i!==at)go(i,'Back to version '+(i+1)+'. Nothing was lost, every version is still here.');kit.sfx('knock')};return b}))
   q('[data-undo]').disabled=!at
  }
  function go(i,why){time.stop();at=i;lights=[];keys();app();code(why);tests();ask();history()}
  q('[data-undo]').onclick=()=>{go(saves[at].from,'Undone. The lines with a minus are gone and the app behaves as before.');kit.sfx('hush');kit.say('Went back one version.')}
  q('[data-run]').onclick=()=>{
   time.stop();lights=[];tests();const s=run(),f=now(),list=trials.map((t,i)=>i).filter(i=>!trials[i].when||trials[i].when(f))
   list.forEach((i,n)=>time.after(kit.reduce?0:220*(n+1),()=>{
    const ok=trials[i].run(s,f);lights[i]=ok?'ok':'bad';tests();kit.sfx(ok?'land':'knock')
    if(n<list.length-1)return
    const bad=list.filter(i=>lights[i]==='bad').length
    kit.say(!bad?'All green. This version is worth keeping.':lights[3]==='bad'?'Rounding made the bill come up short, and a test noticed. There is a new wish for that.':bad+(bad>1?' tests fail':' test fails')+'. Each one tells you what to ask for next.')
    if(at||!bad)reveal()
   }))
  }
  go(0);return time.stop
 }})

// ---------- Liv: follow the red threads ----------
// to: another clipping (0 to 4), 'p' for the press release or 'm' for the measurement.
const news=[
 {paper:'Reindeer Times',head:'Candle burns 60% longer',text:'The new Everglow candle burns 60 per cent longer than an ordinary one, <mark>the company says in a statement</mark>.',to:'p',found:'A company statement. The thread runs to the press release.'},
 {paper:'Evening Mitten',head:'60% more cosy!',text:'Good news for dark evenings. The Everglow burns 60 per cent longer, <mark>the Reindeer Times reports</mark>.',to:0,found:'One paper quoting another. The thread runs to the Reindeer Times.'},
 {paper:'The Lantern',head:'We lit twelve candles',text:'We bought six of each and <mark>timed them in our own kitchen</mark>. The Everglow burned 8 per cent longer.',to:'m',found:'Somebody measured. This thread runs to a different place.'},
 {paper:'Snowdrift Post',head:'“We changed Christmas”',text:'<mark>“We have changed Christmas,”</mark> says founder Stella Wick about a candle that burns 60 per cent longer.',to:'p',found:'The same quote, word for word, is in the press release.'},
 {paper:'Chimney Post',head:'Tests amaze experts',text:'<mark>Tests show</mark> that a new candle burns 60 per cent longer. The article doesn’t say whose tests.',to:'p',found:'Whose tests? The company’s own, says the press release.'}]
const origins={p:{kind:'Press release',head:'Everglow Candles',text:'“Up to 60% longer. We have changed Christmas.” Own test, one candle.'},m:{kind:'Own measurement',head:'Lantern’s kitchen',text:'Twelve candles, one stopwatch: 8% longer.'}}
Toys.add(2,1,{
 title:'Five stories, one candle',lead:'Five papers agree. But who told them?',
 icon:'<svg viewBox="0 0 48 48"><rect x="3" y="5" width="42" height="38" rx="4" fill="#b98351" stroke="#6f4526" stroke-width="3"/><path d="M9 12l13-1 1 14-13 1z" fill="#fff8e9"/><path d="M29 22l11 1-1 13-11-1z" fill="#fff8e9"/><path d="M16 13q2 22 18 11" fill="none" stroke="#c22a34" stroke-width="2.5"/><circle cx="16" cy="13" r="3" fill="#c22a34"/><circle cx="34" cy="24" r="3" fill="#c22a34"/></svg>',
 mount(box,kit){
  const {el}=kit,pulled=new Set();let sel=-1,piled=false
  const root=el('div','liv',`<div class="liv-tally"><span><b>5</b> newspapers</span><i aria-hidden="true">→</i><span class="liv-n"><b>5</b> <em>separate voices, it seems</em></span></div>
   <div class="liv-board"><svg aria-hidden="true"></svg></div>
   <div class="liv-read" aria-live="polite"><p>Tap a clipping to read it and pull its thread.</p></div>`)
  const board=root.querySelector('.liv-board'),svg=root.querySelector('svg')
  const clips=news.map((n,i)=>{const b=el('button',`liv-clip c${i}`,`<u aria-hidden="true"></u><small>${n.paper}</small><b>${n.head}</b>`);b.setAttribute('aria-label',`${n.paper}: ${n.head}. Pull the thread`);b.onclick=()=>pull(i);board.append(b);return b})
  const cards={}
  for(const k in origins){const o=origins[k];cards[k]=el('div','liv-origin '+k,`<u aria-hidden="true"></u><small>${o.kind}</small><b>${o.head}</b><span>${o.text}</span>`);board.append(cards[k])}
  const gather=el('button','tb-go liv-gather','Gather by source');gather.hidden=true
  box.append(root,gather,el('p','tb-print','The papers, the candle and the numbers are all invented.'))
  gather.onclick=()=>{piled=!piled;arrange();gather.textContent=piled?'Spread them out again':'Gather by source';kit.sfx('rustle');if(piled){root.querySelector('.liv-read').innerHTML='<p>Four stories, one press release. The fifth paper measured for itself, and got 8%, not 60%.</p>';board.scrollIntoView({block:'nearest',behavior:kit.reduce?'auto':'smooth'})}}
  const reveal=take(box,kit,'Ask: “Find the original source behind each of these stories. Group the ones that share it, and tell me who measured something themselves.” Then open the sources and look.')
  // Threads leave from the foot of a clipping and end at somebody else's pin.
  const spot=e=>[e.offsetLeft+e.offsetWidth/2,e.offsetTop+7],tail=e=>[e.offsetLeft+e.offsetWidth/2,e.offsetTop+e.offsetHeight-3]
  const origin=i=>{let k=i;while(typeof k==='number'&&pulled.has(k))k=news[k].to;return k}
  function threads(fresh=-1){
   svg.setAttribute('viewBox',`0 0 ${board.clientWidth} ${board.clientHeight}`)
   svg.innerHTML=news.map((n,i)=>{const [x,y]=tail(clips[i]),lean=i%2?-1:1
    if(!pulled.has(i))return `<path class="loose" d="M${x} ${y}q${lean*7} 6 ${lean*3} 13"/><circle class="ring" cx="${x+lean*3}" cy="${y+18}" r="5"/>`
    const [u,v]=spot(typeof n.to==='number'?clips[n.to]:cards[n.to]),sag=Math.min(60,Math.hypot(u-x,v-y)*.2)+8
    const d=`M${x} ${y}C${x+(u-x)*.1} ${y+(v-y)*.4+sag} ${x+(u-x)*.7} ${y+(v-y)*.8+sag} ${u} ${v}`
    return `<path class="shade" d="${d}"/><path class="red${i===fresh?' fresh':''}" d="${d}" pathLength="1"/>`}).join('')
  }
  function pull(i){
   const n=news[i],first=!pulled.has(i);sel=i;pulled.add(i)
   if(piled){piled=false;arrange();gather.textContent='Gather by source'}
   clips.forEach((c,k)=>{c.classList.toggle('on',k===sel);c.classList.toggle('pulled',pulled.has(k))})
   if(typeof n.to==='string')cards[n.to].classList.add('seen')
   threads(first?i:-1)
   const more=typeof n.to==='number'&&!pulled.has(n.to)?' Pull that one too.':first&&pulled.size===5?' So that makes two sources, not five.':''
   root.querySelector('.liv-read').innerHTML=`<small>${n.paper}</small><p>${n.text}</p><p class="liv-found">${n.found}${more}</p>`
   const voices=new Set(news.map((_,k)=>origin(k))).size,out=root.querySelector('.liv-n')
   out.innerHTML=`<b>${voices}</b> <em>${pulled.size===5?'sources in the end':'separate voices, it seems'}</em>`
   if(first){out.classList.remove('hop');void out.offsetWidth;out.classList.add('hop');kit.sfx(n.to==='m'?'found':'rustle')}
   if(pulled.size===5&&gather.hidden){gather.hidden=false;reveal()}
   kit.say('')
  }
  function arrange(){
   board.classList.toggle('piled',piled)
   clips.forEach((c,i)=>{if(!piled){c.style.translate='';return}
    const m=news[i].to==='m',t=cards[m?'m':'p'],k=[0,1,0,2,3][i],w=t.offsetWidth-c.offsetWidth
    c.style.translate=`${t.offsetLeft+w*(m?.5:k/3)-c.offsetLeft}px ${t.offsetTop-c.offsetHeight*.86-k%2*8-c.offsetTop}px`})
  }
  const ro=new ResizeObserver(()=>{threads();arrange()});ro.observe(board)
  return ()=>ro.disconnect()
 }})

// ---------- Iris: what the machine sees in a photo ----------
// A genuinely working little digit reader. The receipt is drawn, blurred, lit and given camera noise,
// then every digit is compared with ten clean shapes. Nothing about the misreadings is scripted.
const RW=360,RH=430
const lines=[['Buns','138',.16],['Coffee','89',.2],['Honey','65',.3],['Candles','96',.22],['TOTAL','388',.26]]
const rowY=[104,138,172,206,252]
const secrets=[['Name','Customer K. Example',296],['Phone','Phone 000 00 000',326],['Card','Card .... 4402',356],['Signature','',398]]
const mono='"Courier New",Cousine,"DejaVu Sans Mono",monospace'
let paper=null
function level(v){let m=0,s=0;for(const x of v)m+=x;m/=v.length;for(const x of v)s+=(x-m)**2;s=Math.sqrt(s)||1;return Float32Array.from(v,x=>(x-m)/s)}
// Three box blurs make a soft round one.
function blur(src,w,h,r){
 let a=Float32Array.from(src),b=new Float32Array(a.length)
 if(r<.2)return a
 const R=Math.floor(r),f=r-R,z=1/(2*r+1)
 for(let pass=0;pass<3;pass++)for(const [n,m,dx,dy] of [[h,w,1,w],[w,h,w,1]]){
  for(let j=0;j<n;j++){
   const o=j*dy,at=k=>a[o+(k<0?0:k>=m?m-1:k)*dx];let sum=0
   for(let k=-R;k<=R;k++)sum+=at(k)
   for(let i=0;i<m;i++){b[o+i*dx]=(sum+f*(at(i-R-1)+at(i+R+1)))*z;sum+=at(i+R+1)-at(i-R)}
  }
  [a,b]=[b,a]
 }
 return a
}
function photo(){
 if(paper)return paper
 const c=document.createElement('canvas');c.width=RW;c.height=RH
 const g=c.getContext('2d',{willReadFrequently:true}),ink=v=>`rgb(${v*255},${v*255},${v*255})`
 g.fillStyle=ink(.93);g.fillRect(0,0,RW,RH)
 g.fillStyle=ink(.2);g.textAlign='center';g.font='bold 25px Georgia,serif';g.fillText('The Cinnamon Corner',RW/2,40);g.font='16px '+mono;g.fillText('18 December  14:05',RW/2,64)
 for(const y of [76,224,266])g.fillRect(24,y,RW-48,1.5)
 const cells=[]
 lines.forEach(([name,digits,v],r)=>{
  g.fillStyle=ink(v);g.textAlign='left';g.font=(r===4?'bold ':'')+'22px '+mono;g.fillText(name,26,rowY[r])
  g.font='bold 27px '+mono;g.textAlign='center'
  ;[...digits].forEach((d,k)=>{const x=RW-34-(digits.length-k)*18;g.fillText(d,x+9,rowY[r]);cells.push({r,k,x,y:rowY[r]-22})})
 })
 g.textAlign='left';g.fillStyle=ink(.25);g.font='18px '+mono
 secrets.forEach(([,t,y])=>g.fillText(t,26,y))
 g.strokeStyle=ink(.2);g.lineWidth=2.2;g.beginPath();g.moveTo(40,400);g.bezierCurveTo(60,350,66,440,84,392);g.bezierCurveTo(96,370,100,415,118,396);g.bezierCurveTo(140,374,140,414,166,394);g.quadraticCurveTo(200,380,250,398);g.stroke()
 const grey=x=>{const d=x.getImageData(0,0,x.canvas.width,x.canvas.height).data,o=new Float32Array(d.length/4);for(let i=0;i<o.length;i++)o[i]=d[i*4]/255;return o}
 // Ten clean shapes to compare with, drawn in the same type.
 const s=document.createElement('canvas');s.width=18;s.height=26
 const h=s.getContext('2d',{willReadFrequently:true})
 h.textAlign='center';h.font='bold 27px '+mono
 const shapes=[...'0123456789'].map(d=>{h.fillStyle='#fff';h.fillRect(0,0,18,26);h.fillStyle='#000';h.fillText(d,9,22);return level(blur(grey(h),18,26,.6))})
 // Crumples: each patch of paper leans its own way, with a light or dark edge where two meet.
 let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 const pts=Array.from({length:26},()=>({x:rnd()*RW,y:rnd()*RH,a:rnd()*6.28,k:rnd()*.0016+.0006,s:rnd()*.08-.04}))
 const fold=new Float32Array(RW*RH),noise=new Float32Array(RW*RH)
 for(let y=0,i=0;y<RH;y++)for(let x=0;x<RW;x++,i++){
  let a=1e9,b=1e9,p=null
  for(const q of pts){const d=(q.x-x)**2+(q.y-y)**2;if(d<a){b=a;a=d;p=q}else if(d<b)b=d}
  const e=Math.sqrt(b)-Math.sqrt(a)
  fold[i]=1+p.s+((x-p.x)*Math.cos(p.a)+(y-p.y)*Math.sin(p.a))*p.k-(e<5?(5-e)*.022*(p.a>3?1:-.7):0)
  noise[i]=(rnd()+rnd()+rnd()-1.5)*.1
 }
 return paper={clean:grey(g),shapes,cells,fold,noise}
}
Toys.add(2,2,{
 title:'The crumpled receipt',lead:'Move the lamp and the lens, and see what a machine can read.',
 icon:'<svg viewBox="0 0 48 48"><path d="M9 4l4 3 4-3 4 3 4-3 4 3 4-3v36l-4 3-4-3-4 3-4-3-4 3-4-3z" fill="#fffaf0" stroke="#b99b6d" stroke-width="1.5"/><path d="M14 14h13M14 20h9M14 26h11" stroke="#6b5a49" stroke-width="2.2"/><circle cx="31" cy="28" r="9.5" fill="#cfe7ee" fill-opacity=".85" stroke="#b9802f" stroke-width="3.5"/><path d="M38 35l7 8" stroke="#6f4526" stroke-width="5" stroke-linecap="round"/></svg>',
 mount(box,kit){
  const {el}=kit,p=photo(),hid=new Set(),val=new Float32Array(RW*RH);let light=.4,focus=.36,soft=null,softAt=-1,reads=[],pick=-1,frame=0,clear=false,moved=false
  const root=el('div','iris',`<div class="iris-desk"><div class="iris-lamp" aria-hidden="true"></div><canvas width="${RW}" height="${RH}" role="img" aria-label="A photo of a crumpled receipt"></canvas>
    <div class="iris-tape"><h3>The machine reads</h3>${lines.map(([n],r)=>`<button data-r="${r}"><small>${n}</small><span></span></button>`).join('')}</div></div>
   <div class="iris-side"><div class="iris-dials"><label class="tb-range"><span>Lamp</span><input type="range" min="0" max="100" value="40" data-k="light" aria-label="Lamp brightness"></label><label class="tb-range"><span>Lens</span><input type="range" min="0" max="100" value="36" data-k="focus" aria-label="Move the lens"></label></div>
   <div class="iris-look"><div class="iris-lens"><canvas width="112" height="112" aria-hidden="true"></canvas></div><p></p></div>
   <p class="iris-sum"></p>
   <div class="iris-hide"><h3>Before you send it, cover what the question doesn’t need</h3><div></div></div></div>`)
  box.append(root,el('p','tb-print','A small but real digit reader: it compares each figure with ten clean shapes. Real assistants are far better at this, but blur and glare trouble them too. The receipt is invented.'))
  const reveal=take(box,kit,'Photograph it flat, in even light. Ask: “Mark any figure you are unsure of, and check that the lines add up to the total.” Cover names and numbers first, and send a fresh picture of the result. A black box laid over a PDF can sometimes be lifted off.')
  const q=s=>root.querySelector(s),c=q('canvas'),g=c.getContext('2d'),lens=q('.iris-lens canvas').getContext('2d'),img=g.createImageData(RW,RH)
  // The photo: ink softened by the lens, lit from the top left, creased, with grain and burnt-out glare.
  function expose(){
   if(softAt!==focus){soft=blur(p.clean,RW,RH,Math.abs(focus-.64)*9);softAt=focus}
   const px=img.data
   for(let y=0,i=0;y<RH;y++)for(let x=0;x<RW;x++,i++){
    const d=((x-40)**2+(y+30)**2)/(RH*RH),lit=.07+light*1.42*Math.exp(-d*.55)
    let v=soft[i]*lit*p.fold[i]+p.noise[i]
    if(light>.6)v+=(light-.6)*3.4*Math.exp(-((x-268)**2+(y-165)**2)/9500)
    v=val[i]=v<0?0:v>1?1:v
    const j=i*4;px[j]=255*(v*1.03+.03);px[j+1]=255*(v*.97+.025);px[j+2]=255*(v*(.8+.12*(1-light))+.05);px[j+3]=255
   }
   for(const k of hid){const y=secrets[k][2],a=k===3?30:17,b=k===3?24:7;for(let v=y-a;v<y+b;v++)for(let x=20;x<RW-70;x++){const j=(v*RW+x)*4;px[j]=22;px[j+1]=20;px[j+2]=24}}
   g.putImageData(img,0,0)
  }
  function read(){
   const v=new Float32Array(18*26)
   reads=p.cells.map(({r,k,x,y})=>{
    const best=Array(10).fill(-1)
    for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
     for(let j=0,n=0;j<26;j++)for(let i=0;i<18;i++,n++)v[n]=val[(y+oy+j)*RW+x+ox+i]
     const z=level(v);p.shapes.forEach((s,d)=>{let t=0;for(let n=0;n<z.length;n++)t+=z[n]*s[n];if(t>best[d])best[d]=t})
    }
    const [a,b]=best.map((t,d)=>[t,d]).sort((a,b)=>b[0]-a[0]),gap=a[0]-b[0]
    return {r,k,x,y,d:a[1],alt:b[1],t:a[0],gap,state:a[0]<.34?'lost':gap<.085||a[0]<.55?'doubt':'sure'}
   })
  }
  function show(){
   const rows=lines.map((_,r)=>reads.filter(c=>c.r===r)),doubt=a=>[...a].sort((a,b)=>a.gap-b.gap)[0]
   rows.forEach((cs,r)=>{const b=q(`[data-r="${r}"]`);b.querySelector('span').innerHTML=cs.map(c=>`<i class="${c.state}">${c.state==='lost'?'?':c.d}</i>`).join('');b.setAttribute('aria-label',`${lines[r][0]}: ${cs.map(c=>c.state==='lost'?'unreadable':c.d+(c.state==='doubt'?' unsure':'')).join(', ')}. Look closer`)})
   const look=doubt(pick<0?reads:rows[pick])
   root.querySelectorAll('[data-r]').forEach(b=>b.classList.toggle('on',+b.dataset.r===look.r))
   lens.imageSmoothingEnabled=false;lens.drawImage(c,look.x-5,look.y-1,28,28,0,0,112,112)
   q('.iris-look p').innerHTML=look.state==='lost'?'<b>No idea.</b> There isn’t enough here to go on.':look.state==='doubt'?`<b>Looks like ${look.d}. Could be ${look.alt}.</b> A guess, so it gets marked.`:`<b>Clearly ${look.d}.</b> No other digit comes close.`
   const lost=reads.some(c=>c.state==='lost'),num=cs=>+cs.map(c=>c.d).join(''),add=rows.slice(0,4).map(num),sum=add.reduce((a,b)=>a+b),total=num(rows[4]),unsure=reads.some(c=>c.state!=='sure'),out=q('.iris-sum')
   out.className='iris-sum '+(lost?'':sum===total?'ok':'bad')
   out.innerHTML=lost?'Some figures can’t be read, so there is nothing to add up yet.':`${add.join(' + ')} = <b>${sum}</b>. The total says <b>${total}</b>. ${sum===total?(unsure?'It adds up, but some digits are guesses.':'It adds up.'):'Something was misread.'}`
   if(moved&&!lost&&sum===total&&!unsure&&!clear){clear=true;kit.sfx('found');kit.say('Same receipt, better photo. Now every digit is clear and the sum agrees.')}
   if(clear)reveal()
  }
  const draw=()=>{frame=0;expose();read();show();q('.iris-lamp').style.opacity=.15+light*.85}
  const later=()=>{if(!frame)frame=requestAnimationFrame(draw)}
  root.querySelectorAll('input').forEach(i=>i.oninput=()=>{moved=true;if(i.dataset.k==='light')light=i.value/100;else focus=i.value/100;later()})
  root.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{pick=pick===+b.dataset.r?-1:+b.dataset.r;show()})
  const toggle=k=>{hid.has(k)?hid.delete(k):hid.add(k);tiles[k].setAttribute('aria-pressed',hid.has(k));kit.sfx('knock');later()
   kit.say(hid.size===4?'The prices are all still there. The person is not.':'')
   q('.iris-hide').scrollIntoView({block:'nearest',behavior:kit.reduce?'auto':'smooth'})
   if(hid.size===4)reveal()}
  const tiles=secrets.map(([n],k)=>{const b=el('button','',n);b.setAttribute('aria-pressed',false);b.onclick=()=>toggle(k);return b})
  q('.iris-hide div').append(...tiles)
  c.onclick=e=>{const b=c.getBoundingClientRect(),y=(e.clientY-b.top)/b.height*RH;if(y>278)toggle(secrets.map((s,k)=>[Math.abs(s[2]-6-y),k]).sort((a,b)=>a[0]-b[0])[0][1])}
  draw();return ()=>cancelAnimationFrame(frame)
 }})
})()
