const modal=$('dialog'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let unlockedAt=-5000,seen=new Set(),choice='',sound=false,audio,route=[],target=-1,px=120,py=175,facing=3,moving=false,last=0,held=-1
try{let data=JSON.parse(localStorage.juleby1);seen=new Set(data.seen);choice=data.choice||''}catch{}
function save(){try{localStorage.juleby1=JSON.stringify({seen:[...seen],choice})}catch{}}
function ding(...notes){
 if(!sound)return
 audio??=new AudioContext();audio.resume()
 notes.forEach((hz,i)=>{let a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.105;a.type='triangle';a.frequency.value=hz;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+.35);a.connect(g).connect(audio.destination);a.start(t);a.stop(t+.4)})
}
$('#sound').onclick=function(){sound=!sound;this.textContent=sound?'♫ På':'♫ Av';ding(523,659,784)}
const dirs=[[0,-1],[-1,0],[1,0],[0,1]]
function free(x,y){
 if(x<2||x>12||y<4||y>16)return false
 if(y<=5||y>=11&&y<=14)return y>=11&&x>=6&&x<=8&&(x!==7||y!==11)
 if(y>=7&&y<=9&&x>=6&&x<=8)return false
 return true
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
 if(i===4&&seen.size<4)return
 let [x,y]=spots[i];walk(x,y+(i===4?-1:1),i)
}
function info(){
 $('#score').textContent=seen.size+' / 4'
 $('#hint').textContent=choice?'Du valgte '+choice+'. Husk å si fra til Benjamin!':seen.size===4?'Gaven er her! Trykk på pakken under treet.':seen.size?'Trykk på en person med ! for å gå dit.':'God jul, pappa! Trykk på de fire med ! for å finne gaven din.'
}
function move(i){
 if(modal.open||route.length)return
 let [x,y]=tile(),[a,b]=dirs[i];facing=i
 if(free(x+a,y+b))route.push([x+a,y+b])
}
function tick(time){
 let step=Math.min(.05,(time-last)/1000)*105;last=time
 if(!modal.open){
 if(!route.length&&target>=0){
 let id=target;target=-1;facing=id===4?3:0
 if(id===4)gift();else talk(id)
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
function evidence(i){
 return '<details><summary>Kilder om bruksgrenser</summary><small>Sjekket 20.12.2026</small>'+villagers[i].sources.map(([label,url])=>`<p><a href="${url}" target="_blank" rel="noopener">${label} ↗</a></p>`).join('')+'</details>'
}
function talk(i,n=0){
 const v=villagers[i],p=providers[i],total=v.lines.length
 const [title,body,answers,correct,explanation]=v.lines[n]
 const lastPage=n===total-1
 ding(480+i*65)
 panel(`<canvas id="portrait" width="31" height="36"></canvas><div class="person">${v.name} · ${v.job}<br><strong>${p[0]} / ${p[1]}</strong></div>
 <small>${n+1} / ${total}</small><h2>${title}</h2><p>${body}</p>
 ${answers?answers.map(text=>'<button class="wide answer">'+text+'</button>').join('')+'<div role="status" id="explain"></div>':''}
 ${n>=5?evidence(i):''}
 ${n>=total-2?`<details><summary>Se abonnement og priser</summary>${plans(i)}</details>`:''}
 ${seen.has(i)&&!n?'<button class="wide recap">Gå til anbefalingen →</button>':''}`,[[n?'← Forrige':'Lukk',()=>n?talk(i,n-1):closeBox()],[lastPage?'Ferdig ✓':'Neste →',()=>{
 if(!lastPage)return talk(i,n+1)
 let fresh=!seen.has(i);seen.add(i);save();closeBox()
 if(fresh){ding(523,659,784,...(seen.size===4?[1047,1319]:[]));if(seen.size===4){facing=3;unlockedAt=last}}
 }]])
 if($('.recap'))$('.recap').onclick=()=>talk(i,total-1)
 if(seen.has(i)&&n===0){
 const limits=document.createElement('button')
 limits.className='wide';limits.textContent='Bruksgrenser';limits.onclick=()=>talk(i,5)
 $('.recap').before(limits)
 }
 if(answers){
 $('.go').textContent='Vis svar'
 function reveal(j){
 $('#explain').innerHTML='<p><b>'+(j===correct?'Riktig! ':j===-1?'Forklaring: ':'Ikke helt. ')+'</b>'+explanation+'</p>'
 document.querySelectorAll('.answer').forEach((b,k)=>{b.disabled=true;if(k===correct)b.style.background='#126047'})
 $('.go').textContent='Neste →';$('.go').onclick=()=>talk(i,n+1)
 $('#explain').scrollIntoView({block:'nearest'})
 }
 $('.go').onclick=()=>reveal(-1)
 document.querySelectorAll('.answer').forEach((b,j)=>b.onclick=()=>reveal(j))
 }
 pen=$('#portrait').getContext('2d');person(15,34,i);pen=ctx
}

function plans(i){
 let p=providers[i]
 return '<p>'+p[4].map(([name,cost,details])=>'<b>'+name+' · '+cost+'</b><br>'+details).join('<br><br>')+'</p><small>Per måned · '+(i===3?'Norge':'USA, norsk pris kan avvike')+' · 20.12.2026</small><a href="'+p[7]+'" target="_blank" rel="noopener">Sjekk pris hos '+p[1]+' ↗</a>'
}
const offers=[['ChatGPT Go','ChatGPT Plus'],['Claude Pro'],['Google AI Plus','Google AI Pro'],['Microsoft 365 Personal']]
function gift(){
 if(seen.size!==4)return
 ding(523,784,1047)
 panel('<h2>God jul, pappa!</h2><p>Du får et abonnement og en kveld der vi setter det opp sammen. Jeg spanderer!</p><label for="pick">Hva har du lyst på?</label><select id="pick">'+offers.flat().map(s=>'<option>'+s+'</option>').join('')+'</select><div id="summary"></div>',[['Til bygda',closeBox],['Velg gave →',()=>{choice=$('#pick').value;save();info();ending()}]])
 let pick=$('#pick');pick.value=choice||'ChatGPT Plus'
 pick.onchange=()=>{let i=offers.findIndex(a=>a.includes(pick.value)),j=offers[i].indexOf(pick.value)+1,p=providers[i][4][j]
 $('#summary').innerHTML='<p>'+p[2]+'</p><p><b>'+villagers[i].name+' sitt råd</b><br>'+villagers[i].lines.at(-1)[1]+'</p><details><summary>Hvor fort bruker jeg opp kvoten?</summary><p>'+((i===0&&j===1)?'Go gir mer kapasitet til chat og filer enn gratisversjonen. Anslagene for Codex på Plus gjelder ikke Go.':villagers[i].lines.slice(5,7).map(line=>line[1]).join('</p><p>'))+'</p>'+evidence(i)+'</details><details><summary>Priser og alternativer</summary>'+plans(i)+'</details>'}
 pick.onchange()
}
function ending(){
 ding(659,784,1047,1319)
 panel('<h2>'+choice+'</h2><p>Sånn! Da gjenstår bare én liten ting.</p><p><b>Så mye magi er det dessverre ikke her. Du må fortsatt si fra til Benjamin om hva du har valgt!</b></p><p>Ingenting er bestilt eller sendt. Vi ordner abonnementet sammen.</p><p>God jul fra Benjamin ♥</p>',[['Velg på nytt',gift],['Til bygda',closeBox]])
}
function mapMenu(){
 panel('<h2>Hvor vil du gå?</h2>'+villagers.map((v,i)=>'<button class="wide">'+(seen.has(i)?'✓':'!')+' '+v.name+' · '+providers[i][0]+'</button>').join('')+(seen.size===4?'<button class="wide">★ Julegaven</button>':'')+'<details><summary>Hjelp og verktøy</summary><p>Trykk på en person for å gå bort. Du kan også gå med pilene og snakke med A. Les hele samtalen og trykk Ferdig.</p><p>En språkmodell (LLM) lager svar ut fra mønstre i tekst. Be om kilder og sjekk viktige svar. Hold passord og private dokumenter utenfor samtalen.</p><p>Dette spillet består av tekstfiler som kan åpnes i VS Code. Git lagrer versjoner vi kan gå tilbake til. GitHub lagrer prosjektet på nettet, og GitHub Pages gjør det spillbart på mobilen.</p><a href="https://github.com/Ordboka/julepost-2026" target="_blank">Se spillets kode ↗</a></details>',[['Lukk',closeBox]])
 document.querySelectorAll('.wide').forEach((b,i)=>b.onclick=()=>{closeBox();visit(i)})
}
$('#map').onclick=mapMenu
$('#action').onclick=()=>{
 let [x,y]=tile(),ids=spots.map(([a,b],i)=>[i,Math.abs(a-x)+Math.abs(b-y)]).filter(([i])=>i<4||seen.size===4).sort((a,b)=>a[1]-b[1])
 visit(ids[0][1]<=1?ids[0][0]:ids.find(([i])=>!seen.has(i))[0])
}
world.onclick=e=>{
 const b=world.getBoundingClientRect(),x=(e.clientX-b.left)*240/b.width,y=(e.clientY-b.top)*304/b.height
 let id=spots.findIndex(([a,c],i)=>Math.abs(x-(a*16+8))<24&&y>=c*16-(i===4?15:38)&&y<c*16+23)
 if(id>=0&&(id!==4||seen.size===4))return visit(id)
 let gx=Math.floor(x/16),gy=Math.floor(y/16)
 if(free(gx,gy))walk(gx,gy)
 else if((gx<6||gx>8)&&(gy<=5||gy>=11&&gy<=14))visit((gx<7?0:1)+(gy>=11?2:0))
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
info();requestAnimationFrame(tick)


