// Shared state for the snow globe. academy.js and case.js supply every lesson, the
// conversations, the map and the gift; this file provides the helpers they expect.
const $=s=>document.querySelector(s),modal=$('dialog'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let pen=null,ctx=null,last=0,unlockedAt=-5000,px=0,py=0,route=[],target=-1,held=-1
let level=1,progress=[new Set(),new Set(),new Set()],found=new Set(),choice='',sound=false,audio,seen
const notes=3
// Same storage keys as the pixel village, so progress carries between the two versions.
try{
 const state=JSON.parse(localStorage.villageLevels)
 found=new Set(state.found)
 progress=state.visits.map(ids=>new Set(ids))
 if(progress.length===2)progress.splice(1,0,new Set())
 level=state.level
 choice=state.choice||''
}catch{try{choice=JSON.parse(localStorage.juleby2)?.choice||''}catch{}}
while(progress.length<3)progress.push(new Set())
if(![1,2,3].includes(level))level=1
const requested=Number(new URLSearchParams(location.search).get('chapter'))
if([1,2,3].includes(requested)&&progress.slice(0,requested-1).every(s=>s.size===6))level=requested
seen=progress[level-1]
save()
try{sound=localStorage.storySound!=='off'}catch{}
function save(){try{localStorage.villageLevels=JSON.stringify({level,found:[...found],visits:progress.map(s=>[...s]),choice})}catch{}}
function ding(...notes){
 if(!sound)return
 audio??=new AudioContext();audio.resume()
 notes.forEach((hz,i)=>{let a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.105;a.type='triangle';a.frequency.value=hz;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+.35);a.connect(g).connect(audio.destination);a.start(t);a.stop(t+.4)})
}
$('#sound').textContent=sound?'♫ On':'♫ Off'
$('#sound').setAttribute('aria-pressed',sound)
$('#sound').onclick=function(){sound=!sound;try{localStorage.storySound=sound?'on':'off'}catch{}this.textContent=sound?'♫ On':'♫ Off';this.setAttribute('aria-pressed',sound);ding(523,659,784);Carols.enable(sound)}
Carols.ready(['globe','rail','sleigh'][level-1],sound)
Carols.mood({wind:level===3?.8:.45})
function panel(html,buttons){
 modal.innerHTML=html+'<div class="bar"></div>'
 buttons.forEach(([text,fn],i)=>{let b=document.createElement('button');b.textContent=text;b.onclick=fn;if(i===buttons.length-1)b.className='go';$('.bar').append(b)})
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('.go').focus({preventScroll:true})
}
function closeBox(){modal.close();info()}
modal.addEventListener('close',()=>window.snowGlobe?.released())
// Guides 0-5 live in the cabins; 6 is the tree in the middle of the village.
function visit(i){
 if(i<0||i===6&&seen.size<6)return
 const open=()=>i===6?finishLevel():talk(i)
 window.snowGlobe?window.snowGlobe.focus(i,open):open()
}
function readNote(i){
 if(!found.has(i)){found.add(i);save();ding(659,784,1047)}
 window.snowGlobe?.sync()
 panel(`<small class="kicker">Christmas note #${i+1} · ${found.size} of ${notes} found</small>
 <h2>For Dad</h2><p>This note gives you <strong>30 minutes of consulting time with me</strong>, worth <strong>2,000 NOK</strong>. Bring any question you like!</p>
 <p>Merry Christmas!<br>Benjamin</p>`,[['Back',closeBox]])
}
// A letter only shows itself once every secret in its world has been found.
const tally=[9,15,15],tallyWord=['nine','fifteen','fifteen'][level-1]
function earned(n=level-1){
 if(found.has(n)||n===level-1&&window.allFound)return true
 try{return JSON.parse(localStorage[['globeSecrets','railSecrets','skySecrets'][n]]).length>=tally[n]}catch{return false}
}
function landscape(){window.snowGlobe?.rebuild()}
function tick(time){last=time;requestAnimationFrame(tick)}
// Portraits for the guide list and conversations, drawn to match the 3D villagers.
const coats=['#eb614e','#7657c4','#168374','#3670be','#bf407d','#19708e','#b72844']
const skins=['#ffbf89','#dc8e5d','#aa6046','#ffc59c','#cf855c','#fac295','#ffbb82']
const hairs=['#9c4026','#542e29','#332238','#ebe4d2','#382445','#964328','#643a2b']
function person(x,y,i){
 const c=pen.canvas,g=pen
 if(c.width<100){c.width=124;c.height=144}
 g.save();g.clearRect(0,0,c.width,c.height);g.scale(c.width/62,c.height/72)
 const glow=g.createRadialGradient(31,40,4,31,40,34);glow.addColorStop(0,'#ffe6a8');glow.addColorStop(1,'#ffe6a800')
 g.fillStyle=glow;g.fillRect(0,0,62,72)
 const blob=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
 g.fillStyle=coats[i];g.beginPath();g.moveTo(9,72);g.bezierCurveTo(10,52,18,45,31,45);g.bezierCurveTo(44,45,52,52,53,72);g.fill()
 g.fillStyle='#fff8e9';g.beginPath();g.roundRect(17,42,28,8,4);g.fill()
 blob(31,32,14,14.5,skins[i]);blob(18.5,33,3,5,hairs[i]);blob(43.5,33,3,5,hairs[i])
 g.fillStyle='#20213e';blob(25.5,32,1.9,2.3,'#20213e');blob(36.5,32,1.9,2.3,'#20213e')
 blob(22.5,37,2.8,1.8,'#f08a7a88');blob(39.5,37,2.8,1.8,'#f08a7a88')
 g.strokeStyle='#7a3a32';g.lineWidth=1.3;g.beginPath();g.arc(31,36.5,3.6,.35,2.8);g.stroke()
 g.fillStyle=coats[i];g.beginPath();g.moveTo(16,25);g.quadraticCurveTo(28,-2,48,15);g.quadraticCurveTo(47,22,46,25);g.fill()
 g.fillStyle='#fff8e9';g.beginPath();g.roundRect(14,22,34,7,3.5);g.fill();blob(48,13,4.5,4.5,'#fff8e9')
 g.restore()
}
