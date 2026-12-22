// Ada: a language model small enough to see through. It really is trained here, in the browser, by
// counting which word follows which in the little text below, and then writes one word at a time.
;(()=>{
const {esc,clock,ending,fill}=One
const STORY=`The baker sleeps above the warm bakery.
The fox sleeps under the old pine.
The cat sleeps beside the warm stove.
The baker bakes gingerbread for Santa.
The children sing carols by the old church.
The postman brings letters to the old church.
The postman brings gingerbread to Santa.
The cat waits on the roof for letters.
The fox waits under the window for gingerbread.
The children wait by the window for Santa.
Santa lands on the roof of the old church.
Santa brings one present to the warm bakery.
The snow falls on the roof of the bakery.
The baker lights the stove for Santa.`.split('\n')
const words=s=>s.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]
function train(lines){
 const seen=[new Map(),new Map(),new Map()],face=new Map(),texts=[]
 const add=(m,k,w)=>{let c=m.get(k);if(!c)m.set(k,c=new Map());c.set(w,(c.get(w)||0)+1)}
 for(const line of lines){
  const raw=words(line);if(!raw.length)continue
  const low=raw.map(w=>w.toLowerCase())
  // A capital only counts when it is still there in the middle of a sentence.
  raw.forEach((w,i)=>{if(i)face.set(low[i],{w,mid:true});else if(!face.get(low[0])?.mid)face.set(low[0],{w})})
  texts.push(low)
  const all=['^','^',...low,'.']
  for(let i=2;i<all.length;i++){add(seen[0],'',all[i]);add(seen[1],all[i-1],all[i]);add(seen[2],all[i-2]+' '+all[i-1],all[i])}
 }
 return {seen,texts,show:w=>face.get(w)?.w||w,size:face.size}
}
// Mostly the last two words, partly the last one, and a crumb of plain word frequency.
// The daring dial is a real temperature: it flattens or sharpens the same chances.
function predict(m,said,heat){
 const [a,b]=['^','^',...said].slice(-2),parts=[[m.seen[2].get(a+' '+b),.55],[m.seen[1].get(b),.42],[m.seen[0].get(''),.03]],p=new Map()
 let known=0
 for(const [c,k] of parts){if(!c)continue;known+=k;const n=[...c.values()].reduce((x,y)=>x+y,0);c.forEach((v,w)=>p.set(w,(p.get(w)||0)+k*v/n))}
 if(said.length<2)p.delete('.') // no sentence of a single word
 let sum=0;p.forEach((v,w)=>{v=(v/known)**(1/heat);p.set(w,v);sum+=v})
 return [...p].map(([w,v])=>({w,p:v/sum})).sort((x,y)=>y.p-x.p)
}
const draw=(list,r=Math.random())=>{for(const x of list)if((r-=x.p)<0)return x.w;return list[0].w}
// Which lines did a finished sentence come from? Longest matching runs, from left to right.
function sources(m,said){
 const at=(line,run)=>{for(let i=0;i+run.length<=line.length;i++)if(run.every((w,k)=>line[i+k]===w))return true}
 const out=[]
 for(let i=0;i<said.length;){
  let n=said.length-i,line=-1
  for(;n>0;n--){line=m.texts.findIndex(t=>at(t,said.slice(i,i+n)));if(line>=0)break}
  n=Math.max(1,n);out.push({run:said.slice(i,i+n),line});i+=n
 }
 return out
}
const copied=(m,said)=>m.texts.findIndex(t=>t.length===said.length&&t.every((w,i)=>w===said[i]))
One.ada={STORY,train,predict,sources,copied}

Toys.add(1,0,{
 title:'The sentence machine',lead:'It has read fourteen lines. Let it write the fifteenth.',
 icon:'<svg viewBox="0 0 48 48"><path d="M13 5h22v18H13z" fill="#fffaf0" stroke="#8a5a2b" stroke-width="2"/><path d="M17 11h14M17 16h9" stroke="#a3242c" stroke-width="2.4" stroke-linecap="round"/><path d="M7 22h34l3 18H4z" fill="#a3242c" stroke="#6d1820" stroke-width="2" stroke-linejoin="round"/><g fill="#ffd98a"><circle cx="14" cy="29" r="2.6"/><circle cx="24" cy="29" r="2.6"/><circle cx="34" cy="29" r="2.6"/><rect x="13" y="34" width="22" height="3.6" rx="1.8"/></g></svg>',
 mount(box,kit){
  const time=clock();let news='',mine=(kit.load()?.mine||[]).filter(s=>typeof s==='string').slice(0,12),m,said=['the'],running=0,over=false
  const root=kit.el('div','t1 ada',`
   <div class="ada-machine">
    <div class="ada-paper"><p></p></div>
    <div class="ada-next"></div>
    <div class="ada-dial"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="#d9ab55" stroke="#8a5f1d" stroke-width="2"/><circle cx="22" cy="22" r="13" fill="#f1cf86" stroke="#a97928"/><path d="M22 21V5" stroke="#5b2c14" stroke-width="3.4" stroke-linecap="round"/></svg>
     <label>Daring <b></b><input type="range" min="0" max="100" value="55"></label></div>
    <div class="t1-row"><button class="t1-main" data-a="all">Write it out</button><button data-a="one">One word</button><button data-a="new">Start over</button></div>
   </div>
   <div class="ada-book"><h3>All it has ever read</h3><ol></ol>
    <form><label>Teach it a line of your own<input type="text" maxlength="90" autocomplete="off" placeholder="The baker plays chess in July"></label><button>Teach</button></form><p class="ada-msg"></p></div>
   ${ending('A smooth sentence shows that the words fit together. It doesn’t show that they’re true. For anything that matters, ask where it comes from and look there.',
   'This is a real but tiny language model. It counts words and looks only two back. A large model has billions of learned numbers, takes in whole documents and handles sentences it has never met. What they share is the rhythm: work out what is likely next, pick, repeat.')}`)
  box.append(root)
  const q=s=>root.querySelector(s),paper=q('.ada-paper p'),next=q('.ada-next'),dial=q('.ada-dial input'),list=q('ol'),field=q('form input')
  // Quarter to two and a half. One would leave the counted chances as they are.
  const heat=()=>.25*10**(dial.value/100)
  const rows=[0,1,2,3,4].map(()=>{const b=kit.el('button','ada-word','<i></i><span></span><em></em>');next.append(b);return b})
  const rest=kit.el('p','ada-rest'),verdict=kit.el('div','ada-verdict');next.append(rest,verdict)
  const pretty=run=>run.map(w=>m.show(w)).join(' '),cap=s=>s.charAt(0).toUpperCase()+s.slice(1)
  function read(){
   m=train([...STORY,...mine])
   list.innerHTML=[...STORY,...mine].map((s,i)=>`<li${i<STORY.length?'':' class="mine"'}><span>${esc(s)}</span>${i<STORY.length?'':`<button data-drop="${i-STORY.length}" aria-label="Take away: ${esc(s)}">×</button>`}</li>`).join('')
  }
  function show(){
   // The two underlined words are everything the machine looks at.
   const n=said.length
   paper.innerHTML=n?said.map((w,i)=>{const t=esc(i?m.show(w):cap(m.show(w)));return i>=n-2&&!over?`<u>${t}</u>`:t}).join(' ')+(over?'.':'<s></s>'):'<s></s><span>Which word comes first?</span>'
   next.classList.toggle('over',over)
   fill(dial)
   q('.ada-dial svg path').setAttribute('transform',`rotate(${-130+dial.value*2.6} 22 22)`)
   q('.ada-dial b').textContent=dial.value<30?'careful':dial.value<70?'balanced':'wild'
   dial.setAttribute('aria-valuetext',q('.ada-dial b').textContent)
   q('[data-a=one]').disabled=over
   q('[data-a=all]').textContent=running?'Pause':over?'Write another':'Write it out'
   ;[...list.children].forEach((li,i)=>li.classList.remove('from'))
   if(over)return judge()
   const p=predict(m,said,heat())
   rows.forEach((b,i)=>{
    const x=p[i];b.hidden=!x;if(!x)return
    b.dataset.w=x.w;b.children[0].style.width=Math.max(1.5,x.p*100)+'%'
    b.children[1].textContent=x.w==='.'?'end the sentence':said.length?m.show(x.w):cap(m.show(x.w));b.children[2].textContent=(x.p<.01?'<1':Math.round(x.p*100))+'%'
   })
   const other=p.slice(5).reduce((s,x)=>s+x.p,0);rest.textContent=news?news:p.length>5?`${p.length-5} other words share ${other<.01?'less than 1':Math.round(other*100)}%`:'\u00a0'
   const tail=said.slice(-2);if(tail.length)m.texts.forEach((t,i)=>{if(t.some((w,k)=>w===tail.at(-1)&&(tail.length<2||t[k-1]===tail[0])))list.children[i].classList.add('from')})
  }
  function judge(){
   const same=copied(m,said),from=sources(m,said)
   if(same>=0){verdict.innerHTML=`<b class="stamp ok">Copied</b><p>Line ${same+1}, word for word. The likeliest path often runs through something it has read.</p>`;list.children[same].classList.add('from')}
   else{
    verdict.innerHTML=`<b class="stamp">Made up</b><p>No line says this. It was stitched together from:</p><ul>${from.slice(0,4).map(f=>`<li><b>${esc(pretty(f.run))}</b> <span>line ${f.line+1}</span></li>`).join('')}${from.length>4?`<li><span>and ${from.length-4} more scraps</span></li>`:''}</ul>`
    from.forEach(f=>list.children[f.line]?.classList.add('from'))
   }
   kit.say((same>=0?'Copied from the text: ':'Made up, and just as fluent: ')+cap(pretty(said))+'.');kit.sfx(same>=0?'knock':'twinkle')
  }
  function halt(){time.cancel(running);running=0}
  function put(w){
   if(over)return
   news='';   kit.done();if(w==='.'||said.length>=24)over=true;else{said.push(w);kit.sfx('hop')}
   if(over)halt()
   show()
  }
  function auto(){put(draw(predict(m,said,heat())));if(!over){running=time.after(430,auto);show()}}
  function fresh(first=[]){halt();news='';said=first;over=false;kit.say('')}
  rows.forEach(b=>b.onclick=()=>{halt();put(b.dataset.w);if(over)q('[data-a=all]').focus({preventScroll:true})})
  dial.oninput=show
  q('[data-a=one]').onclick=()=>{halt();put(draw(predict(m,said,heat())));if(over)q('[data-a=all]').focus({preventScroll:true})}
  q('[data-a=all]').onclick=()=>{if(running){halt();show()}else{if(over)fresh();auto()}}
  q('[data-a=new]').onclick=()=>{fresh(['the']);show()}
  q('form').onsubmit=e=>{
   e.preventDefault();const w=words(field.value);q('.ada-msg').textContent=w.length<2?'Give it at least two words.':'';if(w.length<2){kit.say('Give it at least two words.');return}
   if(mine.length>=12)mine.shift()
   mine.push(field.value.trim().replace(/[.!?\s]*$/,'')+'.');kit.save({mine});field.value='';read()
   // Stand just before the first place where the new line makes a difference.
   const low=w.map(x=>x.toLowerCase()),old=train([...STORY,...mine.slice(0,-1)]);let k=0
   while(k<low.length-1&&old.seen[2].get(['^','^',...low.slice(0,k)].slice(-2).join(' '))?.has(low[k]))k++
   fresh();said=low.slice(0,k);news=`Your line is read. “${m.show(low[k])}” is now one of the guesses here.`;show();kit.done();kit.sfx('pop')
   kit.say(news)
   q('.ada-machine').scrollIntoView({block:'nearest',behavior:kit.reduce?'auto':'smooth'})
  }
  list.onclick=e=>{const b=e.target.closest('[data-drop]');if(!b)return;mine.splice(+b.dataset.drop,1);kit.save({mine});fresh(['the']);read();show();kit.say('Forgotten. The guesses are counted again.');field.focus({preventScroll:true})}
  read();show()
  return ()=>time.stop()
 }
})
})()
