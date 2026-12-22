const modal=$('dialog'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let unlockedAt=-5000,seen=new Set(),choice='',sound=false,audio,route=[],target=-1,px=216,py=287,facing=3,moving=false,last=0,held=-1
let level=1,progress=[new Set(),new Set(),new Set()]
const vouchers=[[2,8],[24,17],[3,26]]
// A letter lies in the snow only after all the secrets of its 3D world have been found.
function earned(n){if(found.has(n))return true;try{return JSON.parse(localStorage[['globeSecrets','railSecrets','skySecrets'][n]]).length>=[9,15,15][n]}catch{return false}}
let found=new Set()
try{
 const state=JSON.parse(localStorage.villageLevels)
 found=new Set(state.found)
 progress=state.visits.map(ids=>new Set(ids))
 if(progress.length===2)progress.splice(1,0,new Set())
 level=state.level
 choice=state.choice
}catch{try{choice=JSON.parse(localStorage.juleby2)?.choice||''}catch{}}
seen=progress[level-1]
function save(){try{localStorage.villageLevels=JSON.stringify({level,found:[...found],visits:progress.map(s=>[...s]),choice})}catch{}}
function ding(...notes){
 if(!sound)return
 audio??=new AudioContext();audio.resume()
 notes.forEach((hz,i)=>{let a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.105;a.type='triangle';a.frequency.value=hz;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+.35);a.connect(g).connect(audio.destination);a.start(t);a.stop(t+.4)})
}
$('#sound').onclick=function(){sound=!sound;this.textContent=sound?'♫ On':'♫ Off';ding(523,659,784)}
const dirs=[[0,-1],[-1,0],[1,0],[0,1]]
function free(x,y){
 if(x<2||x>24||y<3||y>27)return false
 if(x>=11&&x<=15&&[3,4,9,10,11,12,19,20,21,26,27].includes(y))return false
 if(x>=12&&x<=14&&y>=13&&y<=14)return false
 if(x===13&&y===16&&seen.size===6)return false
 return !spots.slice(0,6).some(([a,b])=>Math.abs(a-x)<=2&&y>=b-3&&y<=b)
}
function tile(){return [Math.round((px-8)/16),Math.round((py-15)/16)]}
function path(x,y){
 let start=tile(),queue=[[...start,[]]],visited=new Set()
 while(queue.length){
 let [a,b,steps]=queue.shift(),id=a+','+b
 if(visited.has(id))continue
 visited.add(id)
 if(x===a&&y===b)return steps
 for(let [dx,dy] of dirs)if(free(a+dx,b+dy))queue.push([a+dx,b+dy,[...steps,[a+dx,b+dy]]])
 }
 return null
}
function walk(x,y,id=-1){
 let steps=path(x,y)
 if(!steps)return
 let [a,b]=tile()
 route=px===a*16+8&&py===b*16+15?steps:[[a,b],...steps];target=id
}
function visit(i){
 if(i===6&&seen.size<6)return
 let [x,y]=spots[i];walk(x,y+(i===6?-1:1),i)
}
function readNote(i){
 if(!found.has(i)){found.add(i);save();ding(659,784,1047)}
 panel(`<small>Christmas note #${i+1} · ${found.size} of ${vouchers.length} found</small>
 <h2>For Dad</h2><p>This note gives you <strong>30 minutes of consulting time with me</strong>, worth <strong>2,000 NOK</strong>. Bring any question you like!</p>
 <p>Merry Christmas!<br>Benjamin</p>`,[['Back to the village',closeBox]])
}
function move(i){
 if(modal.open||route.length)return
 let [x,y]=tile(),[a,b]=dirs[i];facing=i
 if(free(x+a,y+b))route.push([x+a,y+b])
}
function tick(time){
 let step=Math.min(.05,(time-last)/1000)*154;last=time
 if(!modal.open){
 if(!route.length&&target>=0){
 let id=target;target=-1;facing=id===6?3:0
 if(id>=spots.length)readNote(id-spots.length);else if(id===6)finishLevel();else talk(id)
 }else if(held>=0&&!route.length)move(held)
 moving=!!route.length
 if(moving){
 let [a,b]=route[0],dx=a*16+8-px,dy=b*16+15-py,len=Math.hypot(dx,dy)
 facing=dx?dx<0?1:2:dy<0?0:3
 if(len<=step){px=a*16+8;py=b*16+15;route.shift()}
 else{px+=step*dx/len;py+=step*dy/len}
 }
 render(time)
 }
 requestAnimationFrame(tick)
}
function panel(html,buttons){
 held=-1;route=[];target=-1;moving=false
 modal.innerHTML=html+'<div class="bar"></div>'
 buttons.forEach(([text,fn],i)=>{let b=document.createElement('button');b.textContent=text;b.onclick=fn;if(i===buttons.length-1)b.className='go';$('.bar').append(b)})
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('.go').focus({preventScroll:true})
}
function closeBox(){modal.close();info()}
$('#action').onclick=()=>{
 let [x,y]=tile()
 let note=vouchers.findIndex(([a,b],i)=>earned(i)&&Math.abs(a-x)+Math.abs(b-y)<=1)
 if(note>=0)return readNote(note)
 let ids=spots.map(([a,b],i)=>[i,Math.abs(a-x)+Math.abs(b-y)]).filter(([i])=>i<6||seen.size===6).sort((a,b)=>a[1]-b[1])
 visit(ids[0][1]<=1?ids[0][0]:ids.find(([i])=>!seen.has(i))[0])
}
world.onclick=e=>{
 const b=world.getBoundingClientRect(),x=cameraX+(e.clientX-b.left)*240/b.width,y=cameraY+(e.clientY-b.top)*304/b.height
 let note=vouchers.findIndex(([a,b],i)=>earned(i)&&Math.abs(x-a*16-8)<=12&&Math.abs(y-b*16-7)<=12)
 if(note>=0){
 const [a,b]=vouchers[note]
 return walk(a,b+1,spots.length+note)
 }
 let id=spots.findIndex(([a,c],i)=>Math.abs(x-(a*16+8))<31&&y>=c*16-(i===6?25:75)&&y<c*16+23)
 if(id>=0&&(id!==6||seen.size===6))return visit(id)
 let gx=Math.floor(x/16),gy=Math.floor(y/16)
 if(free(gx,gy))walk(gx,gy)

}
function press(i){if(target>=0||route.length>1)route=route.slice(0,1);target=-1;held=i;move(i)}
document.querySelectorAll('#pad button').forEach((b,i)=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(i)}
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>held=-1
 b.onclick=e=>{if(!e.detail)move(i)}
})
const keys=['ArrowUp','ArrowLeft','ArrowRight','ArrowDown']
onkeydown=e=>{if(modal.open)return
 if(keys.includes(e.key)){e.preventDefault();press(keys.indexOf(e.key))}
 if(e.key.toLowerCase()==='a'&&!e.repeat)$('#action').click()}
onkeyup=onblur=()=>held=-1
