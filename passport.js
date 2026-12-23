// The travel passport at the back of the storybook: one stamp for every stop (stamps.js), and the reason
// behind every hidden thing Dad has found. book.js binds these pages in.
const Passport=(()=>{
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
// The names of the places are only ever read here, when Dad lifts the fold himself.
// [name, one true thing, the two hidden things by id: [what it was, why it is there]]
const PLACES={
 '2-0':['Oslo, Norway','Every year since 1947, this city has sent a tall Christmas spruce to Trafalgar Square in London, as thanks for Britain’s help during the Second World War.',{
  tigerski:['The tiger on skis','Oslo is called Tigerstaden, the Tiger City. The poet Bjørnstjerne Bjørnson called it a tiger in 1870, and he did not mean it kindly. The name stuck, and now a bronze tiger stands outside the central station. The slope is the roof of the Opera House, which everyone may walk on. Skis are our idea.'],
  sauna:['The giggling sauna','Small wooden saunas float in the harbour beside the Opera. People sit in the heat, jump into the icy fjord and climb back in, all through the winter.']}],
 '2-1':['Trondheim, Norway','The cathedral beyond the gate was built over the grave of St Olav, and it is the northernmost medieval cathedral in the world.',{
  angel:['The angel with a guitar','The archangel Michael stands on top of one of the cathedral’s towers. When the sculptor Kristofer Leirdal made him in the 1960s, he gave him the face of Bob Dylan. So here he finally gets his guitar.'],
  lift:['The bicycle lift','The world’s first bicycle lift opened by the old bridge in 1993. You stay on the bike, put one foot on a small plate, and it pushes you up the hill.']}],
 '2-2':['Bergen, Norway','Every winter since 1991, people here have baked a whole gingerbread town together, with around two thousand little buildings.',{
  gingerbread:['The gingerbread houses','They come from that gingerbread town. Kindergartens, schools and families bake the houses. In 2009 vandals smashed it just before it opened, and the whole city started baking again. The mice are ours, but somebody must be eating the crumbs.'],
  drizzle:['The only one in the rain','It rains here on more than two hundred days a year. In the old joke a visitor asks a boy if it ever stops raining. “I don’t know,” he says. “I’m only twelve.” That is why one person here has rain while everyone else has snow.']}],
 '2-3':['Portland, Oregon, USA','Every Christmas since 1959, the neon stag on a rooftop in the old town has been given a glowing red nose.',{
  nose:['The stag who got a red nose','The stag began as an advertising sign for White Stag sportswear. In 1959 Elizabeth Hirsch, from the family behind the company, suggested a red nose for Christmas, as a greeting to Rudolph. He has worn it every December since.'],
  tinypark:['The tiny park and its tree','Mill Ends Park is about 60 centimetres across. It began as an empty hole for a lamp post, until a newspaper columnist filled it with flowers. In 2013 somebody stole its only tree. A few days later a tree was found lying beside the park.']}],
 '2-4':['Seattle, Washington, USA','Since 1949, a Christmas ship has sailed along the shore here each December with a choir on board, singing to the people around the bonfires.',{
  saucer:['The tower that took off','The Space Needle was built for the World’s Fair in 1962. The first sketch looked like a balloon on a string, and the architect John Graham turned it into a flying saucer. Its first colour was called Galaxy Gold. We only wanted to see if it could fly.'],
  flyingfish:['The flying fish','The fishmongers at Pike Place Market throw the fish to each other across the counter. It started as a way to save steps, and now people come just to watch. The octopus is ours. With eight arms, he seemed right for the job.']}],
 '2-5':['Gävle, Sweden','The first giant straw goat went up on the square in 1966. It burned on New Year’s Eve, and quite a few of the later ones have gone the same way.',{
  jackdaws:['The hungry jackdaws','In December 2023 it was not fire that took the goat. After a wet summer there was still grain in the straw, and flocks of jackdaws came to eat it.'],
  arrow:['Santa and the burning arrow','In December 2005 people dressed as Santa and a gingerbread man shot burning arrows at the goat. It burned down, and they were never caught. That is why you should look twice at a Santa behind a market stall.']}],
 '3-0':['Madrid, Spain','When the clock strikes midnight on New Year’s Eve, people eat twelve grapes, one for each stroke, to bring luck in the new year.',{
  grapes:['The race with twelve grapes','The clock on Puerta del Sol rings the quarter bells first, and then the twelve strokes. If you begin on the quarter bells, you are too early and your mouth is full before midnight. People have been eating the grapes since the 1890s.'],
  sparrows:['The birds in the bronze horse','The horse under King Philip III on Plaza Mayor used to have an open mouth. When the statue was blown up in 1931, the story goes that it was full of small bird bones. Sparrows had flown in for three hundred years and never found the way out. The mouth is closed now. In here, they all got out.']}],
 '3-1':['Lalibela, Ethiopia','Christmas falls on 7 January here, and pilgrims dressed in white gather around eleven churches that were carved out of solid rock.',{
  nightshift:['The night shift','The legend says that men carved the churches by day, and that angels came at night and did twice as much. That is why the mason could safely take a nap.'],
  bees:['The five golden bees','The legend says that a swarm of bees settled around a newborn prince here. His name, Lalibela, is said to mean that the bees knew he would be king. The town is named after him.']}],
 '3-2':['San Fernando, the Philippines','Every December, neighbourhoods compete with giant lanterns about six metres across, each with thousands of bulbs that dance to music.',{
  lanterns:['The battle of the lanterns','Each village builds one giant lantern, and they meet in a contest that is more than a hundred years old. Somebody has to win, so there was a crown.'],
  rotor:['The rooster and the turning drum','The lights are not run by a computer. A man turns big metal drums covered in tape, and hairpins touch the bare metal and light the right bulbs. The rooster is there because the mass before dawn is called Misa de Gallo, the rooster’s mass.']}],
 '3-3':['Sydney, Australia','Christmas comes in the middle of summer, and tens of thousands of people bring picnic blankets to sing carols together in the park near the opera house.',{
  oneball:['The sails that became a ball','The Danish architect Jørn Utzon could not find a way to build the curved roof, until he saw in 1961 that every sail could be cut from one and the same ball. So we put the ball back together.'],
  binbirds:['The cockatoos and the bins','Cockatoos in the suburbs have learned to open rubbish bins, and scientists found that they learn it from each other. People put bricks on the lids. Some birds push the bricks off. The one already inside is an ibis, which everyone there calls a bin chicken.']}],
 '3-4':['Santiago, Chile','The cable car climbs San Cristóbal Hill, where a white statue of the Virgin Mary, fourteen metres tall, looks out over the city.',{
  peaks:['The mountains that blushed','When the sun goes down, the snow on the Andes turns pink and red. People there call it arrebol, and out come all the telephones.'],
  commuter:['The dog in the bus queue','The city has many street dogs that belong to nobody and are fed by everybody. Some of them hop on the bus by themselves and get off again. Nobody knows if they have a favourite stop, so we gave this one a route of its own.']}],
 '3-5':['Oaxaca, Mexico','On 23 December, the Night of the Radishes, carvers show whole scenes cut from big red radishes. The contest has been held since 1897.',{
  radishes:['The thirsty radish dancers','Carved radishes dry out and wilt within a few hours, so they have to be sprinkled with water all evening. That is why the dancers sank, and why they came back so happily after the shower.'],
  alebrije:['The wooden animal that flew','Brightly painted fantasy animals like this are called alebrijes, and they first came to Pedro Linares in a fever dream. The fritter is a Christmas custom here. You eat it from a clay bowl, make a wish and smash the bowl. It wished for wings.']}]
}
// The hidden things that belong to a whole world. No place is named, so these need no fold.
const WIDE=[
 {key:'globeSecrets',title:'Hidden in the snow globe',where:'the village',tales:{
  snowman:['The snowman who lost his head','Every snowman ends like this sooner or later, usually because somebody makes the head too big. This one can put it back on again.'],
  skater:['The little skater','There is always one child who stays on the ice after the others have gone in for cocoa. The heart is for you.'],
  lamps:['When the lamps went out','You can only see the northern lights when it is dark. So somebody in the village turns off the street lamps when the sky is worth looking at.'],
  chimney:['The hearts in the smoke','Someone is sitting by that fire and thinking of you. It had to come out somewhere.'],
  sled:['The sled that flew','Reindeer get all the attention at Christmas. The little sled wanted to show that it could do it too.'],
  fox:['The fox between the pines','Foxes come close to the houses in winter, when it is cold and there is little to eat. The village leaves something out, and nobody says a word about it.'],
  plaque:['The dance on the music box','Many snow globes are music boxes too, with the key hidden under the base. This one winds up when you tap the plaque.'],
  hats:['The hats that changed places','This is what happens when you shake a snow globe too hard. Everyone lands on their feet, but not under the same hat.'],
  santa:['Santa in the wrong house','He checks his list twice, and this is where he sits while he does it. Three knocks is the secret signal, because one knock could be anybody.']}},
 {key:'railSecrets',title:'Hidden along the railway',where:'the line between the stations',tales:{
  moon:['The sleepy moon','A night train needs a night watchman. The moon has done the job for so long that he has learned to do it with his eyes shut.'],
  yeti:['The yeti on the ski jump','There had to be somebody in a mountain that big. He practises when no trains are passing, and the hares give points the way judges do in real ski jumping, with 20 as the best. That is why they are so strict.'],
  stowaways:['The stowaways in the cable car','A ticket costs money, and it is a long way to walk on short legs. They packed the parachute themselves, and that was the mistake.']}},
 {key:'skySecrets',title:'Hidden around the world',where:'the sea and the sky',tales:{
  whale:['The whale with the parcels','Some presents have to cross an ocean, and that used to take weeks by ship. Sea mail is quicker when the ship is a whale.'],
  toplight:['The hatch at the top of the world','Everybody wonders how the presents can reach the whole world in one night. Now you know. They get a flying start.'],
  visitor:['The visitor and the cow','In every flying saucer story, somebody beams up a cow. This one asked first. The island lies in the emptiest part of the ocean, because that is where you land when you do not want to be seen.']}}
]
let book={progress:[],refresh(){},toast(){},chime(){}},guesses={}
try{const g=JSON.parse(localStorage.passportGuesses);if(g&&typeof g==='object')guesses=g}catch{}
const visited=(w,i)=>!!book.progress[w]?.has(i)
const inked=()=>[1,2].reduce((n,w)=>n+[0,1,2,3,4,5].filter(i=>visited(w,i)).length,0)
const had=k=>{try{const a=JSON.parse(localStorage[k]);return new Set(Array.isArray(a)?a:[])}catch{return new Set()}}
const NUM=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine']
// The story of everything found so far. What is still hiding is counted, never named.
function tales(all,key){
 const mine=had(key),ids=Object.keys(all),left=ids.filter(id=>!mine.has(id)).length
 return ids.filter(id=>mine.has(id)).map(id=>`<section class="tale"><h3>${all[id][0]}</h3><p>${all[id][1]}</p></section>`).join('')
  +(left?`<p class="yet">${left===ids.length?(left>1?NUM[left]+' things are':'Something is')+' hiding here':(left>1?NUM[left]+' more things are':'One more thing is')+' still hiding here'}. The ✦ button in the world gives you a clue.</p>`:'')
}
const wide=w=>{const n=had(WIDE[w].key),all=Object.keys(WIDE[w].tales);return `<button class="hid" data-act="tales" data-w="${w}"><b>✦ ${WIDE[w].title}</b><small>${all.filter(id=>n.has(id)).length} of ${all.length} found</small></button>`}
const pages=[{k:'passport',w:1},{k:'passport',w:2}]
const render={
 passport:({w},n)=>`<div class="inner passport"><h2>${w===1?'Travel <i>passport</i>':'<i>By sleigh</i>'}</h2>
  <p class="lede">${w===1?'One stamp for every stop. Tap a stamp to see where it was, and why the hidden things were there.':'Six stops around the world. Write down where you think they were, if you like.'}</p>
  <div class="stamps">${[0,1,2,3,4,5].map(i=>{const id=(w+1)+'-'+i
   return visited(w,i)?`<div class="visa"><button data-act="stamp" data-stamp="${id}" aria-label="Look closer at the stamp: ${Stamps.SEEN[id]}" style="--turn:${[-2,1.5,1,-1.4,-1,2][i]}deg">${Stamps.svg(id)}</button><input data-guess="${id}" value="${esc(guesses[id]||'')}" maxlength="40" placeholder="Where was this?" aria-label="Where was this? Your guess for the stamp showing ${Stamps.SEEN[id]}" autocomplete="off" enterkeyhint="done"></div>`
    :`<div class="visa none">${Stamps.blank()}<span>Still to come</span></div>`}).join('')}</div>
  <div class="hids">${w===1?wide(0)+wide(1):wide(2)}</div><div class="folio">${n}</div></div>`
}
// One line for the table of contents. The passport is open from the very first day.
const rows=at=>`<li><button data-act="toc" data-to="${at}"><span class="roman tocart"><svg class="cam" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM7.5 15.5l3-4 2.5 3 1.7-2 2 3"/><circle cx="15.5" cy="9" r="1.3"/></svg></span><span class="t">Travel Passport<small>${inked()} of 12 stamps, and what the hidden things mean</small></span><span></span><span class="pg">${at}</span></button></li>`

// ---------- a closer look ----------
const card=document.createElement('dialog');card.id='closeup';card.setAttribute('aria-label','A closer look');document.body.append(card)
let changed=false
card.addEventListener('click',e=>{if(e.target===card)card.close();const b=e.target.closest('[data-do]');if(b)DO[b.dataset.do]()})
// The book turns its pages with the arrow keys, but not while Dad is writing or looking.
card.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();e.target.blur()}})
card.addEventListener('close',()=>{card.replaceChildren();if(changed){changed=false;book.refresh(['passport','contents'])}})
document.addEventListener('keydown',e=>{if(e.target.matches?.('.page input')){e.stopPropagation();if(e.key==='Enter')e.target.blur()}})
// A swipe that starts in a line of handwriting moves the cursor instead of the page.
document.addEventListener('pointerdown',e=>{if(e.target.closest?.('.page input'))e.stopPropagation()},true)
const DO={
 close:()=>card.close(),
 fold(){
  const f=card.querySelector('.fold'),up=f.classList.toggle('up'),id=f.dataset.place,[name,fact,all]=PLACES[id]
  f.querySelector('.flap').setAttribute('aria-expanded',up)
  f.querySelector('.under').innerHTML=up?`<b class="town">${name}</b><p>${fact}</p><h4>What was hidden here</h4>${tales(all,id[0]==='2'?'railSecrets':'skySecrets')}<button data-do="fold">Fold it back</button>`:''
  f.querySelector('.flap').tabIndex=up?-1:0
  if(up){book.chime([523,784],.12,.05,'sine');const u=f.querySelector('.under');u.tabIndex=-1;u.focus({preventScroll:true});f.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'})}
  else f.querySelector('.flap').focus({preventScroll:true})
 }
}
function show(html,kind){card.className='stampcard '+kind;card.innerHTML=`<article>${html}<div class="deeds"><button class="go" data-do="close">Back to the passport</button></div></article>`;card.showModal();card.scrollTop=0;card.querySelector('.go').focus({preventScroll:true});book.chime([392,523],.09,.05)}
const stamp=id=>show(`<div class="bigstamp">${Stamps.svg(id)}</div>
  <label>Where was this?<input data-guess="${id}" value="${esc(guesses[id]||'')}" maxlength="40" placeholder="Write your guess" autocomplete="off" enterkeyhint="done"></label>
  <div class="fold" data-place="${id}"><div class="under"></div><button class="flap" data-do="fold" aria-expanded="false"><b>Peek at the answer</b><span>Where it was, and why the hidden things were there</span></button></div>`,'')
document.addEventListener('input',e=>{
 const id=e.target.dataset?.guess;if(!id)return
 guesses[id]=e.target.value;if(card.contains(e.target))changed=true
 try{localStorage.passportGuesses=JSON.stringify(guesses)}catch{}
})
return {
 pages,render,rows,PLACES,WIDE,
 // Which page a link such as ?page=passport means, counted from the first passport page.
 find:name=>name==='passport'?0:-1,
 acts:{stamp:el=>stamp(el.dataset.stamp),tales:el=>{const w=WIDE[+el.dataset.w];show(`<h2>${w.title}</h2><p class="lede">Why there was something in ${w.where}.</p>${tales(w.tales,w.key)}`,'wide')}},
 bind(b){book=b}
}
})()
