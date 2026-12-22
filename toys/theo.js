// Theo: a real byte-pair tokenizer, learned from the sample below each time the page loads.
// It starts with single bytes and keeps gluing together the pair it sees most often.
;(()=>{
const {esc,num,ending}=One
const SAMPLE=`The snow is falling on the village and the lights are on in every window. The children are baking gingerbread in the kitchen.
Merry Christmas and a happy new year! Merry Christmas to all of you, and to all a good night. Dear Dad, merry Christmas.
The baker is baking bread and berry cake. There is a berry in the bread and a berry on the cake. Winter berry, blue berry, red berry.
Straw stars and straw goats are made of straw. The straw is in the barn and the raw wood is by the door.
What is the shortest way to the station? What time is the train leaving? Can you read this and tell me what it is about?
Can you help me write a letter to the people in the village? How long is the letter, and how many letters are there in the word?
The question is short and the document is long. The answer is in the document. Please read the document and answer the question.
Under the tree there is a present for everyone. Everyone is waiting for the evening, when the presents are opened.
Snowman, snowball, snow storm, snowflake. The snowman is standing in the snow with a carrot for a nose.
God jul og godt nytt år! God jul til alle sammen, og takk for det gamle året. Kjære pappa, god jul.
Snøen faller over byen, og det lyser i alle vinduer. Barna baker pepperkaker på kjøkkenet. Pepper og kaker, pepperkaker og pepperkake.
Huset er pyntet til jul. Et lite hus, et stort hus og et pepperkakehus. Julen er her, og hele huset lukter av kaker og kanel.
Juletreet står i stua. Jula varer helt til påske. Julegaver, julekaker, julestjerne, julekveld, julemat, julelys og juletre.
Treet er grønt og treet er stort. Under treet ligger det gaver til alle. Stjernen er på toppen av treet, foten er under treet.
Nissen kommer på besøk om kvelden. Nissen har rød lue og hvitt skjegg. Nissen spiser grøt på låven.
Snø på taket, snø på veien, snømann, snøball, snøstorm og snøfnugg. Snømannen står i snøen.
Hva er det beste med julen? Hvor lang er veien til stasjonen? Kan du lese dette og si hva det handler om? Kan du hjelpe meg?
Vi synger en sang og går rundt treet. Så spiser vi middag og åpner gaver. Det er en god kveld, og alle er glade.
Baker, bakeren, bakeriet. Bakeren er i bakeriet om morgenen. Butikken selger brød, kaker og boller.
Å, for en jul! Å, så fint! Åpne døren. Året er snart over. Åtte gaver. Årets jul.
Øya ligger der ute. Øst og vest. Øverst på treet. Ønsk deg noe. Øynene lyser. Øl og ost.
Ærlig talt. Ære være dem som baker. Æsj, kald grøt! Ærfugl i vinden. Ærlig og god.
Pepperkaker, pepperkakehus, pepperkakedeig, pepperkakemann og pepperkakehjerte. Julekake, bløtkake, honningkake, eplekake, småkaker og småkake.
Lekehus, fuglehus, gjestehus, bakehus, julehus og kakehus. Pepperkakebakeren, kakebakeren, brødbakeren og hjemmebakeren. Pepper, pepperkverner og pepperstein.
Juletrefest, juletrepynt, juletrelys, juletrefot. Snømannfot, bordfot. Vinterferie, vinterdag, vinternatt.`
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true})
// Bytes are kept as a string of characters 0 to 255, so a piece can be a key in a map.
const bytes=s=>String.fromCharCode(...enc.encode(s))
const split=s=>s.match(/ ?\p{L}+| ?\p{N}{1,3}| ?[^\s\p{L}\p{N}]+|\s+/gu)||[]
let ranks=null
function glue(parts,a,b){const out=[];for(let i=0;i<parts.length;i++)if(parts[i]===a&&parts[i+1]===b){out.push(a+b);i++}else out.push(parts[i]);return out}
function learn(merges=560){
 const count=new Map();for(const w of split(SAMPLE.replace(/\n/g,' ')))count.set(w,(count.get(w)||0)+1)
 const list=[...count].map(([w,n])=>({p:[...bytes(w)],n}));ranks=new Map()
 for(let id=256;id<256+merges;id++){
  const pairs=new Map()
  for(const {p,n} of list)for(let i=1;i<p.length;i++){const k=p[i-1]+'\n\n'+p[i];pairs.set(k,(pairs.get(k)||0)+n)}
  let best='',most=1;pairs.forEach((n,k)=>{if(n>most){most=n;best=k}})
  if(!best)break
  const [a,b]=best.split('\n\n');ranks.set(best,id);for(const x of list)x.p=glue(x.p,a,b)
 }
 ids=new Map([...ranks].map(([k,id])=>[k.replace('\n\n',''),id]))
}
let ids=null
function cut(text){
 if(!ranks)learn()
 return split(text).flatMap(w=>{
  let p=[...bytes(w)]
  for(;;){
   let low=Infinity,at=null;for(let i=1;i<p.length;i++){const k=p[i-1]+'\n\n'+p[i],r=ranks.get(k);if(r<low){low=r;at=k}}
   if(!at)break
   p=glue(p,...at.split('\n\n'))
  }
  return p.map(x=>{let t=null;try{t=dec.decode(Uint8Array.from(x,c=>c.charCodeAt(0)))}catch{}return {t,id:x.length>1?ids.get(x):x.charCodeAt(0)}})
 })
}
One.theo={cut}
const TRAY=200000,GOODS=[['A page',650,'#cf8a4a'],['A 40-page PDF',26000,'#a3242c'],['A novel',130000,'#2c6648']]
const TRY=['Merry Christmas, Dad!','Pepperkakehusbakeren','strawberry','Snømannen på taket ⛄']

Toys.add(1,1,{
 title:'The token bakery',lead:'Type something and see it cut into cookies.',
 icon:'<svg viewBox="0 0 48 48"><rect x="3" y="12" width="17" height="24" rx="6" fill="#c07a3d" stroke="#7d451c" stroke-width="2"/><rect x="24" y="12" width="21" height="24" rx="6" fill="#d9985a" stroke="#7d451c" stroke-width="2"/><g fill="none" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round"><path d="M8 18q3.5-3 7 0t0 6-7 6"/><path d="M29 19h11M29 25h11M29 31h6"/></g><path d="M22 4v40" stroke="#a3242c" stroke-width="2.4" stroke-dasharray="4 4"/></svg>',
 mount(box,kit){
  const load=[0,0,0];let flipped=false,pieces=[]
  const root=kit.el('div','t1 theo',`
   <textarea rows="2" maxlength="400" aria-label="Your text" spellcheck="false">${TRY[0]}</textarea>
   <div class="theo-try">${['Greeting','Long word','Berry','Snow'].map((t,i)=>`<button data-i="${i}">${t}</button>`).join('')}</div>
   <div class="theo-tray" role="img"></div>
   <div class="theo-count"><p><b></b> <span></span></p><p><b></b> <span></span></p><p class="big"><b></b> <span></span></p><button class="t1-main" aria-pressed="false">Turn them over</button></div>
   <p class="theo-say"></p>
   <div class="theo-more"><h3>How full is the big tray?</h3>
    <p>Your text is already on it. Now send something along with it.</p>
    <div class="t1-row">${GOODS.map((g,i)=>`<button data-g="${i}"><i style="background:${g[2]}"></i>+ ${g[0]}</button>`).join('')}<button data-g="-1">Clear</button></div>
    <svg class="theo-big" viewBox="0 0 516 180" role="img"></svg><p class="theo-sum"></p></div>
   ${ending('A short question about a long PDF is a long question. And if you need letters counted or a word spelled backwards, check the answer. It was handed numbers, not letters.',
   'A toy tokenizer. It really learned its pieces when this page opened, by joining the pairs it met most often in a page of English and Norwegian. Real ones learn from far more text and cut differently, so the numbers here mean nothing elsewhere. Pages and novels are rounded guesses, about four pieces for three English words. The big tray holds 200,000 as an example.')}`)
  box.append(root)
  const q=s=>root.querySelector(s),area=q('textarea'),tray=q('.theo-tray'),flip=q('.theo-count button')
  function bake(){
   const text=area.value;pieces=cut(text)
   const letters=(text.match(/\p{L}/gu)||[]).length,words=(text.match(/[\p{L}\p{N}]+/gu)||[]).length
   tray.innerHTML=pieces.length?pieces.map(({t,id},i)=>`<span class="cookie c${id%4}" style="--i:${Math.min(i,30)}"><b>${t===null?'<i>crumb</i>':esc(t).replace(/^ /,'<i>·</i>').replace(/\n/g,'↵').replace(/ /g,'·')}</b><small>${id}</small></span>`).join(''):'<p>Nothing in the oven yet.</p>'
   tray.classList.toggle('over',flipped)
   tray.setAttribute('aria-label',flipped?'The numbers the model gets: '+pieces.map(p=>p.id).join(', '):'Pieces: '+pieces.map(p=>p.t===null?'part of a sign':p.t.trim()||'space').join(', '))
   ;[[words,'word'],[letters,'letter'],[pieces.length,'piece']].forEach(([n,t],i)=>{const p=root.querySelectorAll('.theo-count p')[i];p.children[0].textContent=n;p.children[1].textContent=t+(n===1?'':'s')})
   hint(text);big()
  }
  function hint(text){
   let say='A dot marks a space that was baked into the piece.'
   const long=(text.match(/\p{L}+/gu)||[]).find(w=>w.length>13),low=text.trim().toLowerCase()
   if(flipped)say=low==='strawberry'?'This is all the model gets. How many r’s can you count?':'This is all the model gets. The letters are on the side it never sees.'
   else if(low==='strawberry')say='You can see three r’s. Turn the cookies over and look again.'
   else if(pieces.some(p=>p.t===null))say='The little picture isn’t in this vocabulary, so it crumbles into raw bytes.'
   else if(long)say='A long word it hasn’t met is built from shorter ones it has.'
   q('.theo-say').textContent=say
  }
  function big(){
   const own=pieces.length,total=own+load.reduce((s,n,i)=>s+n*GOODS[i][1],0),dots=[]
   // Every cookie is a thousand pieces. Whatever is smaller than that is a crumb.
   const runs=[[own,'#7657c4'],...load.map((n,i)=>[n*GOODS[i][1],GOODS[i][2]])];let edge=0
   const upto=runs.map(([n,c])=>[edge+=n,c])
   for(let i=0;i<200;i++){
    const mid=i*1000+500,hit=upto.find(([e])=>mid<e),x=18+(i%25)*20,y=20+Math.floor(i/25)*20
    dots.push(hit?`<circle cx="${x}" cy="${y}" r="8" fill="${hit[1]}"/><circle cx="${x-2}" cy="${y-2}" r="2" fill="#fff" opacity=".55"/>`:i===Math.round(total/1000)&&total%1000?`<circle cx="${x}" cy="${y}" r="${1.6+5*(total%1000)/1000}" fill="#ffd98a"/>`:`<circle cx="${x}" cy="${y}" r="7" fill="#000" opacity=".1"/>`)
   }
   q('.theo-big').innerHTML='<rect x="2" y="2" width="512" height="176" rx="14" fill="#8d9298" stroke="#5f656c" stroke-width="4"/><rect x="8" y="8" width="500" height="164" rx="9" fill="#a9aeb4"/>'+dots.join('')
   const left=TRAY-total,sum=left<0?`${num(-left)} pieces don’t fit. Something has to be left out or shortened.`:load.some(Boolean)?`${num(total)} pieces. Your own text is ${num(own)} of them.`:`${num(own)} pieces. A crumb. There’s room for ${num(TRAY)}.`
   q('.theo-sum').textContent=sum;q('.theo-sum').classList.toggle('full',left<0);q('.theo-big').setAttribute('aria-label','Tray for 200,000 pieces. '+sum)
   return sum
  }
  area.oninput=()=>{kit.done();bake()}
  q('.theo-try').onclick=e=>{const b=e.target.closest('button');if(!b)return;area.value=TRY[b.dataset.i];bake();kit.done();kit.sfx('hop');kit.say(`Cut into ${pieces.length} pieces.`)}
  flip.onclick=()=>{flipped=!flipped;flip.setAttribute('aria-pressed',flipped);flip.textContent=flipped?'Turn them back':'Turn them over';bake();kit.done();kit.sfx('rustle');kit.say(q('.theo-say').textContent)}
  q('.theo-more .t1-row').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.g;if(i<0)load.fill(0);else if(load[i]<20)load[i]++;kit.sfx(i<0?'rustle':'plop');kit.say(big())}
  bake()
 }
})
})()
