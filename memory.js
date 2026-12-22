// What the present remembers. Every part of the site keeps its own small record in this browser, and
// this file reads them for each other: who has been met, which parcels are open and what day it is.
// It never writes. Empty, damaged or blocked storage reads as a first visit.
const Memory=(()=>{
const read=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}}
const list=a=>Array.isArray(a)?a:[]
const whole=(a,n)=>new Set(list(a).filter(i=>Number.isInteger(i)&&i>=0&&i<n))
// Try another day with ?date=2026-12-27, or ?date=2026-12-24T17:30. The clock runs on from there.
const asked=/^(\d{4}-\d\d-\d\d)(T\d\d:\d\d)?$/.exec(new URLSearchParams(location.search).get('date')||''),start=asked?new Date(asked[1]+(asked[2]||'T18:00')):null
const shift=start&&!isNaN(start)?start-Date.now():0
const now=()=>new Date(Date.now()+shift)
// Day one is Christmas Day and day twelve is 5 January, counted from nought. -1 is any other day.
const day=(d=now())=>d.getMonth()===11&&d.getDate()>=25?d.getDate()-25:d.getMonth()===0&&d.getDate()<=5?d.getDate()+6:-1
// before: December until the 23rd. eve and day speak for themselves. twelve: up to 5 January. after: until spring.
function season(d=now()){
 const m=d.getMonth(),n=d.getDate(),k=day(d)
 return k===0?'day':k>0?'twelve':m===11?(n===24?'eve':'before'):m<2?'after':'plain'
}
function visits(){
 const v=list(read('villageLevels',{}).visits).slice();if(v.length===2)v.splice(1,0,[])
 return [0,1,2].map(c=>whole(v[c],6))
}
const met=(c,i)=>visits()[c].has(i)
const secret=(c,id)=>list(read(['globeSecrets','railSecrets','skySecrets'][c],[])).includes(id)
function parcels(){const p=read('twelveDays',{});return {opened:whole(p.opened,12),done:whole(p.done,12)}}
// A pretend date follows along from page to page.
const link=url=>{if(!shift)return url;const [path,hash]=url.split('#');return path+(path.includes('?')?'&':'?')+'date='+asked[0]+(hash?'#'+hash:'')}

// The guides know each other, across all three worlds. Whoever has met both hears about it.
// guide: [who they mention, what they say]
const NEIGHBOURS={
 '0-1':['1-2','Iris came up from the railway with a scanned page last week. We counted the pieces together. It took a while.'],
 '0-3':['2-4','Ollie waved from the sleigh this morning. The laptop up there runs one of my open models, with the wifi off.'],
 '0-5':['1-4','Alex down at the railway has a copy of my checklist. Nothing goes out before somebody has said yes.'],
 '1-0':['0-5','Hal in the village looks after my tools. I say what the program should do, and Hal’s side makes sure it can’t do more.'],
 '1-1':['0-0','When an answer sounds a little too smooth, Ada in the village sends it down here to have its sources opened.'],
 '1-2':['0-2','Cora says one of my long scans covered her whole desk. We have agreed on a few pages at a time.'],
 '1-5':['0-4','Penny does the prices and I do the comparing. We both write the question down before we look at the answers.'],
 '2-1':['1-0','Sam from the railway tries out the things I make, and always presses undo twice.'],
 '2-3':['1-3','Max at the railway goes through my formulas. If a row is missing, Max finds it.'],
 '2-4':['0-3','Olive in the village taught me to read the licence before I download. I still do.'],
 '2-5':['1-5','Eve at the railway brings one question and I bring the models. It is the quickest meeting of the week.']
}
function neighbour(c,i){
 const n=NEIGHBOURS[c+'-'+i];if(!n)return ''
 const [w,k]=n[0].split('-').map(Number)
 return met(w,k)?`<p class="aside">${n[1]}</p>`:''
}
return {now,day,season,visits,met,secret,parcels,link,neighbour}
})()
window.Memory=Memory
