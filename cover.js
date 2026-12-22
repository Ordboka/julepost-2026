// The picture on the cover, stamped in gold. It keeps up with the story: a window or a star is lit
// for every guide Dad has met, a finished world comes to life, and Christmas comes and goes.
const Cover=(()=>{
const g=(cls,s)=>`<g class="${cls}">${s}</g>`,p=(d,x='')=>`<path d="${d}" ${x}/>`
const star=(x,y,r)=>{let d='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.45:r;d+=(k?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return d+'Z'}
const flake=(x,y,r)=>`M${x-r} ${y}h${2*r}M${x-r/2} ${(y-r*.87).toFixed(1)}l${r} ${(r*1.74).toFixed(1)}M${x+r/2} ${(y-r*.87).toFixed(1)}l${-r} ${(r*1.74).toFixed(1)}`
const pane=(x,y,w,h,on)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${on?'on':'off'}"/>`
const TREE='M200 50l-35 50h16l-25 38h20l-30 44h108l-30-44h20l-25-38h16Z'

function art({met,season,day,opened,gift}){
 const done=met.map(s=>s.size===6),all=done.every(Boolean),festive=season==='eve'||season==='day'||season==='twelve',white=season==='day'||season==='twelve'||season==='after'
 let lines='',lit='',snow=''
 // The village under glass: three cabins, six windows.
 lines+=p('M47 167A52 52 0 1 1 113 167')+p('M44 167h72M40 173h80l7 21H33Z')+p('M52 184h56','opacity=".6"')+p('M30 146q50-15 100 0','opacity=".75"')
 ;[[50,144],[80,139],[110,144]].forEach(([x,y],k)=>{
  lines+=p(`M${x-10} ${y+15}v-14h20v14M${x-14} ${y+4}l14-13 14 13`)
  for(const j of [0,1])lit+=pane(x-7+j*8.5,y+4,5.4,6.4,met[0].has(k*2+j))
  if(white)snow+=`M${x-13} ${y+1}l13-12 13 12`
 })
 if(done[0])lit+=[[58,112],[72,100],[92,106],[104,122],[80,118],[46,126],[66,126],[94,92]].map(([x,y],k)=>`<circle class="fall" cx="${x}" cy="${y}" r="1.5" style="animation-delay:-${k*.7}s"/>`).join('')
 // The night train on its viaduct: two coaches with six windows between them.
 lines+=p('M262 170H392M266 194v-9a13 13 0 0 1 26 0v9M298 194v-9a13 13 0 0 1 26 0v9M330 194v-9a13 13 0 0 1 26 0v9M362 194v-9a13 13 0 0 1 26 0v9')
 ;[266,306].forEach((x,k)=>{
  lines+=p(`M${x} 163v-20h36v20ZM${x-2} 143h40M${x+36} 160h4`)+`<circle cx="${x+8}" cy="166" r="3.6"/><circle cx="${x+28}" cy="166" r="3.6"/>`
  for(const j of [0,1,2])lit+=pane(x+4+j*10.4,147.5,7.4,7.4,met[1].has(k*3+j))
  if(white)snow+=`M${x-1} 140.500h38`
 })
 lines+=p('M346 163v-26h14v26M344 137h18M360 146h20q4 0 4 5v12h-24M374 146v-9h-3l2-4h5l2 4h-3v9')+`<circle cx="353" cy="166" r="4"/><circle cx="367" cy="166" r="3.6"/><circle cx="379" cy="166" r="3.6"/>`+pane(349.5,141.500,7,7,false)
 if(done[1])lit+=p('M385 151l15-6v13Z','class="beam"')+[0,1,2].map(k=>`<circle class="puff" cx="374" cy="128" r="4.5" style="animation-delay:-${k*1.2}s"/>`).join('')+pane(349.5,141.500,7,7,true)
 // The sleigh, and a star behind it for every stop.
 lines+=g(done[2]?'sleigh flies':'sleigh',p('M322 50q2 11 10 11h17q6 0 7-10M320 66h36q6 0 6-5M331 61v5M349 61v5M329 50l5-8 5 8M356 54q10-3 17-3M373 53q1-6 9-6h7q5-1 6-7M375 53l-3 8M387 52l4 8M394 41l5-1M393 39l-1-7M393 35l4-4'))
 for(let k=0;k<6;k++)lit+=p(star(238+k*15,67-k*3.4+(k%2?-4:0),4.6),`class="${met[2].has(k)?'on':'off'}"`)
 // The tree in the middle, and the present under it.
 lines+=p(TREE)+p('M195 182h10v12h-10z')
 const bright=all||festive;lit+=p(star(200,42,12),`class="${bright?'on':'off'} top"`)
 if(bright)lit+=[[200,72],[188,88],[211,93],[179,122],[201,114],[222,128],[171,168],[193,150],[214,164],[232,174]].map(([x,y],k)=>`<circle class="on bulb" cx="${x}" cy="${y}" r="2.7" style="animation-delay:-${(k*.37).toFixed(2)}s"/>`).join('')
 if(white)snow+='M166 98q9 5 15 0M157 136q9 6 18 1M139 180q12 6 26 0M234 180q12 6 26 0M225 137q9 5 18-1M220 99q8 4 14-1'
 const box=p('M233 194v-15h20v15ZM231 179v-5h24v5ZM243 174v20M243 174q-9-1-8-6t8 6q9-1 8-6t-8 6')
 if(all&&!gift)lit+=g('waiting',box);else lines+=g(gift?'had':'',box)
 lines+=p('M22 194h242M392 194h-6')
 // What the calendar brings.
 if(season==='eve')lines+=p('M66 26a20 20 0 1 0 21 29a16 16 0 0 1-21-29Z')
 if(day===6||day===7)lit+=[[62,44,24],[118,30,17]].map(([x,y,r],n)=>g('burst',[...Array(12).keys()].map(k=>{const a=k*Math.PI/6,q=k%2?.72:1;return p(`M${(x+Math.cos(a)*r*.3).toFixed(1)} ${(y+Math.sin(a)*r*.3).toFixed(1)}L${(x+Math.cos(a)*r*q).toFixed(1)} ${(y+Math.sin(a)*r*q).toFixed(1)}`)}).join('')).replace('class="burst"',`class="burst" style="animation-delay:-${n*1.3}s;transform-origin:${x}px ${y}px"`)).join('')
 if(day>=0)for(let k=0;k<12;k++){
  const x=73+k*22,was=opened.has(k),s=p(was?`M${x} 208h12v9h-12ZM${x+13} 217l3-12`:`M${x} 208h12v9h-12ZM${x+6} 207v10M${x+6} 207q-5-1-4-4t4 4q5-1 4-4t-4 4`)
  if(k===day&&!was)lit+=g('now',s);else lines+=g(was?'spent':'',s)
 }
 const sky=[[150,34,4],[118,66,3],[30,92,3.5],[262,104,3.500],[338,104,4],[298,120,2.6],[146,76,2.4],[388,96,3]].filter(([x,y])=>!(season==='eve'&&x<30))
 return `<svg class="coverart scene s-${season}" viewBox="14 18 388 ${day>=0?204:184}" aria-hidden="true"><g class="foil">${lines}${p(sky.map(s=>flake(...s)).join(''),'stroke-width="1.2" opacity=".8"')}</g><g class="lit">${lit}</g>${snow?p(snow,'class="caps"'):''}</svg>`
}
// Snow on Christmas Eve and Christmas Day, and now and then in the days that follow.
const falling=season=>{const n={eve:26,day:16,twelve:9}[season]||0;return n?`<div class="snowfall" aria-hidden="true">${[...Array(n).keys()].map(k=>`<i style="left:${k*61.8%100}%;--s:${3+k*7%5}px;animation-duration:${9+k*37%8}s;animation-delay:-${(k*2.3%17).toFixed(1)}s"></i>`).join('')}</div>`:''}

// One line that fits the moment. It says what day it is, never what Dad ought to do about it.
const NTH=['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve']
function line({season,day,opened,begun,date}){
 const parcel=day>=0&&!opened.has(day)?` <a href="${Memory.link('twelve.html#day-'+(day+1))}">There is a small parcel for today.</a>`:''
 if(season==='eve')return begun?'It is Christmas Eve.<br>Your place by the tree is kept.':'It is Christmas Eve.<br>Three little worlds are waiting inside.'
 if(season==='day')return 'It is Christmas Day.'+(parcel?'<br>'+parcel:'<br>Stay as long as you like.')
 if(day===6)return 'The last evening of the year.'+(parcel?'<br>'+parcel:'<br>Listen for the fireworks.')
 if(day===7)return 'Happy New Year, Dad.'+(parcel?'<br>'+parcel:'')
 if(season==='twelve')return `It is day ${NTH[day]} of Christmas.`+(parcel?'<br>'+parcel:'<br>There is no hurry.')
 if(season==='after'&&begun)return 'Christmas is packed away,<br>but in here the lamps are still lit.'
 if(season==='before'&&date===23)return 'Tomorrow is Christmas Eve.<br>'+(begun?'Your bookmark is still in place.':'Three little worlds are waiting inside.')
 return begun?'Good to see you again, Dad.<br>Your bookmark is still in place.':'Three little worlds<br>and one present under the tree'
}
// Where he left off, in words. book.js finds the page.
const WHERE={0:'in the snow globe',1:'with the toy railway',2:'with the Christmas flight',gift:'with the present',home:'in the living room',twelve:'with the Twelve Days',album:'in your album',passport:'in your passport',colophon:'from the last page',back:'from the last page'}
const place=pg=>WHERE[pg.c??pg.k.split('-')[0]]||''
return {
 place,
 // {met,gift,begun}: the book's own progress. The rest comes from the calendar and the parcels.
 page(o){
  const d=Memory.now(),s={...o,date:d.getDate(),season:Memory.season(d),day:Memory.day(d),opened:Memory.parcels().opened}
  return {snow:falling(s.season),art:art(s),line:line(s)}
 }
}
})()
