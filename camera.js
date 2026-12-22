// A camera for all three worlds and the living room. The viewfinder lies on top of the running scene, so turning,
// zooming, driving and steering all go on underneath. The prints wait in the storybook's album.
;(()=>{
const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8.2h3.7l1.5-2.5h6.6l1.5 2.5h3.7v10.6h-17z"/><circle cx="12" cy="13.2" r="3.5"/><path d="M18 10.8h.1"/></svg>'
// Each film is a short list of CSS filter steps. The viewfinder uses them as they are, and develop()
// does the same sums on the finished picture, because not every browser can filter a canvas.
const FILMS=[
 {name:'Natural',steps:[]},
 {name:'Warm',steps:[['sepia',.26],['saturate',1.25],['brightness',1.06]],edge:'#5a240030'},
 {name:'Moonlight',steps:[['saturate',.3],['sepia',.5],['hue-rotate',178],['saturate',1.35],['brightness',.96]],edge:'#040a2a70'},
 {name:'Postcard',steps:[['sepia',.62],['saturate',.9],['contrast',.86],['brightness',1.12]],edge:'#4a2a1050',grain:14}
]
const css=f=>f.steps.map(([n,v])=>`${n}(${v}${n==='hue-rotate'?'deg':''})`).join(' ')||'none'
function matrix([name,v]){
 const luma=(a,b,c)=>s=>[a+(1-a)*s,b-b*s,c-c*s,0, a-a*s,b+(1-b)*s,c-c*s,0, a-a*s,b-b*s,c+(1-c)*s,0]
 if(name==='saturate')return luma(.213,.715,.072)(v)
 if(name==='brightness')return [v,0,0,0, 0,v,0,0, 0,0,v,0]
 if(name==='contrast'){const k=127.5*(1-v);return [v,0,0,k, 0,v,0,k, 0,0,v,k]}
 if(name==='sepia'){const q=1-v;return [.393+.607*q,.769-.769*q,.189-.189*q,0, .349-.349*q,.686+.314*q,.168-.168*q,0, .272-.272*q,.534-.534*q,.131+.869*q,0]}
 const c=Math.cos(v*Math.PI/180),s=Math.sin(v*Math.PI/180)
 return [.213+c*.787-s*.213,.715-c*.715-s*.715,.072-c*.072+s*.928,0, .213-c*.213+s*.143,.715+c*.285+s*.14,.072-c*.072-s*.283,0, .213-c*.213-s*.787,.715-c*.715+s*.715,.072+c*.928+s*.072,0]
}
function develop(g,size,film){
 if(film.steps.length){
  const img=g.getImageData(0,0,size,size),d=img.data,all=film.steps.map(matrix)
  // One matrix for the whole recipe.
  const m=all.reduce((a,b)=>[0,1,2].flatMap(r=>[0,1,2,3].map(k=>[0,1,2].reduce((t,j)=>t+b[r*4+j]*a[j*4+k],k===3?b[r*4+3]:0))))
  for(let i=0;i<d.length;i+=4){
   const r=d[i],q=d[i+1],b=d[i+2],n=film.grain?(Math.random()-.5)*film.grain:0
   d[i]=m[0]*r+m[1]*q+m[2]*b+m[3]+n;d[i+1]=m[4]*r+m[5]*q+m[6]*b+m[7]+n;d[i+2]=m[8]*r+m[9]*q+m[10]*b+m[11]+n
  }
  g.putImageData(img,0,0)
 }
 if(film.edge){const e=g.createRadialGradient(size/2,size/2,size*.36,size/2,size/2,size*.74);e.addColorStop(0,film.edge.slice(0,7)+'00');e.addColorStop(1,film.edge);g.fillStyle=e;g.fillRect(0,0,size,size)}
}
// On the maps the sky is a CSS gradient behind a see-through canvas, so paint that first.
function backdrop(g,box,size){
 const s=getComputedStyle(document.body),k=size/box.width,m=/radial-gradient\((?:[^,]*?at )?([\d.]+)% ([\d.]+)%,(.*)\)$/.exec(s.backgroundImage)
 g.fillStyle=/rgba?\(0, 0, 0, 0\)/.test(s.backgroundColor)?'#071226':s.backgroundColor;g.fillRect(0,0,size,size)
 if(!m)return
 const W=innerWidth,H=innerHeight,x=W*m[1]/100,y=H*m[2]/100,rx=Math.max(x,W-x)*Math.SQRT2,ry=Math.max(y,H-y)*Math.SQRT2
 const stops=[...m[3].matchAll(/(rgba?\([^)]*\))\s*([\d.]+)?%?/g)],fill=g.createRadialGradient(0,0,0,0,0,1)
 stops.forEach(([,c,at],i)=>fill.addColorStop(Math.min(1,at!=null?at/100:i/(stops.length-1||1)),c))
 g.save();g.scale(k,k);g.translate(x-box.left,y-box.top);g.scale(rx,ry);g.fillStyle=fill;g.fillRect(-9,-9,18,18);g.restore()
}

const el=(tag,o={})=>Object.assign(document.createElement(tag),o),canvas=$('#globe')
const open=el('button',{id:'camera',hidden:true,title:'Take a photograph (C)',innerHTML:ICON});open.setAttribute('aria-label','Take a photograph')
const finder=el('div',{id:'finder',hidden:true});finder.setAttribute('role','region');finder.setAttribute('aria-label','Camera')
finder.innerHTML=`<div class="view"><i></i><i></i><i></i><i></i></div><div class="mouth"></div>
 <div class="back"><small>✦ CAMERA</small><p class="tip">${matchMedia('(pointer:coarse)').matches?'Drag to turn · pinch to zoom':'Drag to turn · scroll to zoom · Space takes the picture'}</p>
 <div class="films" role="group" aria-label="Film">${FILMS.map((f,i)=>`<button data-film="${i}" aria-pressed="${!i}"><span style="filter:${css(f)}"></span>${f.name}</button>`).join('')}</div>
 <div class="keys"><button class="close">Close</button><button class="shutter" aria-label="Take the picture"><b></b></button><a class="album" href="index.html?page=newest" aria-label="Open the album"><span></span><em>Album</em></a></div>
 <p class="said" role="status"></p></div>`
document.body.append(open,finder)
const view=finder.querySelector('.view'),out=finder.querySelector('.mouth'),back=finder.querySelector('.back'),said=finder.querySelector('.said'),shutter=finder.querySelector('.shutter'),album=finder.querySelector('.album')
let framing=false,busy=false,film=0,box={left:0,top:0,width:300},rolling=false,print=null,last=''
const many=n=>n===1?'1 photograph':n+' photographs'
const full=()=>Prints.count()>=Prints.MAX
const tell=(text,html)=>{said[html?'innerHTML':'textContent']=text}
function count(){album.setAttribute('aria-label','Open the album. '+many(Prints.count()));shutter.classList.toggle('full',full())}
function place(){
 const W=innerWidth,H=innerHeight,sec=$('section').getBoundingClientRect(),tray=$('.tray').getBoundingClientRect()
 // The same free area the scene is centred in, so nothing moves when the camera comes up.
 const wide=W>820,left=wide?tray.right:0,top=wide?0:sec.bottom,high=wide?H:Math.max(H*.3,tray.top-top)
 let x=(left+W)/2,y=top+high/2,s
 open.style.top=(wide?20:top+12)+'px'
 if(!framing)return
 const flat=!wide&&H<521
 finder.className=wide?'wide':flat?'flat':'tall'
 if(wide)s=Math.min(H-(H<520?28:72),W-left-56)
 else if(flat){s=H-24;y=H/2;x=Math.max(s/2+12,Math.min(x,W-back.offsetWidth-24-s/2))}
 else{const h=back.offsetHeight||230;s=Math.min(W-28,H-h-30);y=Math.max(s/2+14,Math.min(y,H-h-s/2-14))}
 box={left:Math.round(x-s/2),top:Math.round(y-s/2),width:Math.round(s)}
 for(const o of [view,out])Object.assign(o.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.width+'px'})
 back.style.left=wide?'20px':'';back.style.width=wide?left-20+'px':''
}
function load(i){
 film=i;finder.querySelectorAll('[data-film]').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 const f=css(FILMS[i]);view.style.backdropFilter=view.style.webkitBackdropFilter=f
 view.style.backgroundImage=FILMS[i].edge?`radial-gradient(circle at 50% 50%,${FILMS[i].edge.slice(0,7)}00 36%,${FILMS[i].edge} 74%)`:''
}
const key=(type,name)=>dispatchEvent(new KeyboardEvent(type,{key:name}))
function start(){
 if(framing||modal.open||open.hidden)return
 // A train on the move keeps rolling while both hands are on the camera.
 const cab=$('#cab');rolling=!!cab&&!cab.hidden&&+$('#go').style.getPropertyValue('--v')>.05
 framing=true;document.body.classList.add('framing');finder.hidden=false;place();count()
 if(rolling)key('keydown','ArrowUp')
 if(full())tell(`The album is full, with ${Prints.MAX} photographs. Take one out to make room.`);else tell('')
 shutter.focus({preventScroll:true});ding(880)
}
function stop(){
 if(!framing)return
 framing=false;document.body.classList.remove('framing');finder.hidden=true;put()
 if(rolling)key('keyup','ArrowUp')
 rolling=false;(canvas.classList.contains('steering')?canvas:open).focus({preventScroll:true})
}
const toBlob=(c,q)=>new Promise((yes,no)=>c.toBlob(b=>b?yes(b):no(new Error('no picture')),'image/jpeg',q))
async function shoot(){
 if(!framing||busy)return
 if(full()){tell(`The album is full, with ${Prints.MAX} photographs. Open it and take one out to make room.`);return}
 busy=true;put()
 const W=innerWidth,H=innerHeight,most=matchMedia('(pointer:coarse)').matches?4e6:6e6
 try{
  const picture=await new Promise((yes,no)=>{
   const late=setTimeout(()=>no(new Error('late')),4000)
   const ok=takePicture(Math.min(1400/box.width,Math.sqrt(most/(W*H)),4),source=>{
    try{
     const k=source.width/W,size=Math.min(1400,Math.round(box.width*k)),c=el('canvas',{width:size,height:size}),g=c.getContext('2d',{willReadFrequently:true})
     g.imageSmoothingQuality='high';backdrop(g,box,size)
     g.drawImage(source,box.left*k,box.top*k,box.width*k,box.width*k,0,0,size,size);clearTimeout(late);yes(c)
    }catch(e){clearTimeout(late);no(e)}
   })
   if(!ok){clearTimeout(late);no(new Error('busy'))}
  })
  window.Carols?.sfx('shutter')
  if(!reduce)finder.animate([{backgroundColor:'#fffdf4'},{backgroundColor:'#fffdf400'}],{duration:420,easing:'ease-out'})
  develop(picture.getContext('2d'),picture.width,FILMS[film])
  const tiny=el('canvas',{width:420,height:420}),t=tiny.getContext('2d');t.imageSmoothingQuality='high';t.drawImage(picture,0,0,420,420)
  const photo=await toBlob(picture,.88),small=await toBlob(tiny,.84)
  slide(small)
  try{
   await Prints.add({photo,small,world:level-1,caption:window.homeRoom?.caption()||''});dispatchEvent(new Event('newprint'))
   count();tell('Kept in your album. '+many(Prints.count())+' so far.')
  }catch(e){
   const info={at:Date.now(),world:level-1,caption:window.homeRoom?.caption()||''}
   tell((e.full?'The album is full.':'This browser could not keep the photograph.')+' <button class="rescue">Save it to your device</button>',true)
   said.querySelector('.rescue').onclick=async()=>Prints.save(await Prints.framed(info,photo),Prints.fileName(info))
  }
 }catch(e){console.error(e);tell('That one did not come out. Please try again.')}
 busy=false
}
// The print slides out of the camera, develops, and is put away in the album.
function slide(small){
 if(last)URL.revokeObjectURL(last)
 last=URL.createObjectURL(small)
 const p=print=el('button',{className:'print',innerHTML:`<img src="${last}" alt="Your new photograph">`});p.setAttribute('aria-label','Put the photograph in the album')
 out.append(p);p.onclick=()=>put(p);
 // Scrolling over the print still zooms the scene behind it.
 p.addEventListener('wheel',e=>{e.preventDefault();canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:e.deltaY,cancelable:true,bubbles:true}))},{passive:false})
 window.Carols?.sfx('eject',.25)
 if(framing&&document.activeElement===document.body)shutter.focus({preventScroll:true})
 p.timer=setTimeout(()=>put(p),reduce?3200:5200)
}
function put(p=print){
 if(!p||p.gone)return
 p.gone=true;clearTimeout(p.timer);if(p===print)print=null
 const spot=album.querySelector('span');spot.style.backgroundImage=`url(${last})`;album.classList.add('has')
 if(p===document.activeElement)shutter.focus({preventScroll:true})
 if(reduce||!framing)return p.remove()
 out.classList.add('open')
 const a=p.getBoundingClientRect(),b=spot.getBoundingClientRect()
 p.animate([{transform:'rotate(-3deg)'},{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) rotate(4deg) scale(${b.width/a.width})`,opacity:.7}],{duration:520,easing:'cubic-bezier(.5,0,.4,1)',fill:'forwards'}).finished.finally(()=>{p.remove();if(!out.children.length)out.classList.remove('open')})
}

open.onclick=start;shutter.onclick=shoot;finder.querySelector('.close').onclick=stop
finder.querySelectorAll('[data-film]').forEach((b,i)=>b.onclick=e=>{load(i);ding(988);/* After a click or a tap, Space takes the picture again. */if(e.detail)shutter.focus({preventScroll:true})})
addEventListener('keydown',e=>{
 if(!e.isTrusted||e.altKey||e.ctrlKey||e.metaKey)return
 if(!framing){if(e.key.toLowerCase()==='c'&&!modal.open&&!e.target.closest?.('input,textarea,select')){e.preventDefault();start()}return}
 if(modal.open)return
 const inside=e.target.closest?.('#finder'),hold=()=>{e.preventDefault();e.stopImmediatePropagation()}
 if(e.key==='Escape'){hold();stop()}
 else if((e.key===' '||e.key==='Enter')&&!inside){hold();if(!e.repeat)shoot()}
 else if(['+','=','-','_'].includes(e.key)){hold();canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:'+='.includes(e.key)?-90:90,cancelable:true,bubbles:true}))}
 // The arrows belong to the scene, wherever the focus is.
 else if(e.key.startsWith('Arrow')&&inside){hold();canvas.dispatchEvent(new KeyboardEvent('keydown',{key:e.key,repeat:e.repeat,bubbles:true,cancelable:true}))}
},true)
// Tapping a guide while framing should not start a conversation behind the camera.
const meet=visit,opened=readNote
visit=i=>{if(!framing)meet(i)};readNote=i=>{if(!framing)opened(i)}
addEventListener('resize',place);for(const s of ['section','.tray'])new ResizeObserver(place).observe($(s))
window.Carols?.define?.({
 shutter:(t,{hiss,strike})=>{hiss(t,{f:3800,to:1500,q:1.2,vol:.2,dur:.05});strike(260,t,.1,'WOOD');hiss(t+.09,{f:2500,to:900,q:1,vol:.16,dur:.07});strike(190,t+.09,.08,'WOOD')},
 eject:(t,{hiss,glide})=>{hiss(t,{f:900,to:1500,q:3,vol:.07,dur:.75,attack:.08});glide(t,150,210,.7,.022,'triangle')}
})
load(0)
// Only when a 3D world is really running.
const wait=setInterval(()=>{if((window.snowGlobe||window.homeRoom?.debug)&&window.takePicture){clearInterval(wait);open.hidden=false;place()}},250)
setTimeout(()=>clearInterval(wait),90000)
window.dadsCamera={start,stop,shoot,get framing(){return framing},get busy(){return busy},get box(){return box}}
})()
