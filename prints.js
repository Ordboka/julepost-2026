// Dad's photographs. They live in this browser only (IndexedDB): a small version with its caption
// for the pages of the album, and the full print beside it. camera.js adds them, album.js shows them.
const Prints=(()=>{
const MAX=40,WORLDS=['The Snow Globe','The Toy Railway','The Christmas Flight']
let db=null
function open(){
 return db??=new Promise((yes,no)=>{
  const q=indexedDB.open('dads-album',1)
  q.onupgradeneeded=()=>{q.result.createObjectStore('prints',{keyPath:'id'});q.result.createObjectStore('photos')}
  q.onsuccess=()=>{q.result.onversionchange=()=>{q.result.close();db=null};yes(q.result)}
  q.onerror=()=>no(q.error);q.onblocked=()=>no(new Error('blocked'))
 }).catch(e=>{db=null;throw e})
}
const reply=q=>new Promise((yes,no)=>{q.onsuccess=()=>yes(q.result);q.onerror=()=>no(q.error)})
// Both stores change together or not at all.
async function change(work){
 const t=(await open()).transaction(['prints','photos'],'readwrite'),end=new Promise((yes,no)=>{t.oncomplete=yes;t.onabort=t.onerror=()=>no(t.error||new Error('not saved'))})
 work(t.objectStore('prints'),t.objectStore('photos'));await end
 // The book needs to know how many pages to bind before it can ask the database.
 const n=await reply((await open()).transaction('prints').objectStore('prints').count());remember(n)
}
function remember(n){try{localStorage.albumPrints=n}catch{}}
const count=()=>{try{return Math.max(0,Math.min(MAX,+localStorage.albumPrints||0))}catch{return 0}}
const when=at=>new Date(at).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})

// A picture ready to print, send or keep: cream card, a thin gold line, the caption by hand.
async function framed(info,photo){
 const img=await createImageBitmap(photo),W=1500,H=1840,m=110,s=W-2*m
 try{await document.fonts?.load('700 90px Caveat','Merry')}catch{}
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d')
 g.fillStyle='#fdf8ec';g.fillRect(0,0,W,H)
 const shade=g.createLinearGradient(0,0,W,H);shade.addColorStop(0,'#fff8');shade.addColorStop(1,'#d9c39a44');g.fillStyle=shade;g.fillRect(0,0,W,H)
 g.strokeStyle='#c9a24a';g.lineWidth=3;g.strokeRect(38,38,W-76,H-76);g.lineWidth=1;g.strokeRect(50,50,W-100,H-100)
 g.imageSmoothingQuality='high';g.drawImage(img,m,m,s,s);img.close?.()
 g.strokeStyle='#2a160c44';g.lineWidth=2;g.strokeRect(m,m,s,s)
 g.textAlign='center';g.fillStyle='#2b3a6b'
 const text=info.caption||'',fit=(size,font)=>{do g.font=font(size);while(g.measureText(text).width>s&&(size-=4)>30)}
 if(text){fit(112,z=>`700 ${z}px Caveat,"Segoe Script","Bradley Hand",cursive`);g.fillText(text,W/2,m+s+158)}
 g.fillStyle='#7a6248';g.font='italic 38px Fraunces,Georgia,serif';g.fillText(WORLDS[info.world]+' · '+when(info.at),W/2,m+s+(text?240:180))
 return new Promise((yes,no)=>cv.toBlob(b=>b?yes(b):no(new Error('no picture')),'image/jpeg',.92))
}
return {
 MAX,WORLDS,when,framed,count,
 fileName:info=>'christmas-'+['snow-globe','railway','flight'][info.world]+'-'+new Date(info.at).toISOString().slice(0,10)+'.jpg',
 // Bytes rather than blobs: every browser keeps those the same way.
 async add({photo,small,world}){
  if((await this.list()).length>=MAX)throw Object.assign(new Error('full'),{full:true})
  const at=Date.now(),info={id:at+Math.random(),at,world,caption:'',small:await small.arrayBuffer()},big=await photo.arrayBuffer()
  await change((a,b)=>{a.put(info);b.put(big,info.id)})
  // Ask to be kept when space runs low. Firefox would interrupt with a question, so it is left alone.
  if(!('mozInnerScreenX' in window))navigator.storage?.persist?.().catch(()=>{})
  return info
 },
 async list(){const all=await reply((await open()).transaction('prints').objectStore('prints').getAll());remember(all.length);return all.sort((a,b)=>a.at-b.at)},
 async photo(id){const b=await reply((await open()).transaction('photos').objectStore('photos').get(id));if(!b)throw new Error('missing');return new Blob([b],{type:'image/jpeg'})},
 write:info=>change(a=>a.put(info)),
 // Taking a print out hands it over, so that it can be put straight back.
 async take(info){const big=await (await this.photo(info.id)).arrayBuffer();await change((a,b)=>{a.delete(info.id);b.delete(info.id)});return ()=>change((a,b)=>{a.put(info);b.put(big,info.id)})},
 save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
}
})()
