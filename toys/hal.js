// Hal: a small agent and the harness around it. The "model" is a fixed set of rules, but the loop is
// genuine: it only knows what is in the log, every request passes the permission check, and what
// happens at six o'clock is read from the state of the village it leaves behind.
;(()=>{
const {esc,num,clock,ending,choose}=One
const TOOLS={
 log:{look:true,call:'read_file("bell.log")',plain:'Read the bell log',run:()=>'18:00 yesterday: signal sent. No answer from box 3.'},
 box:{look:true,call:'look_inside(box 3)',plain:'Look inside bell box 3',run:()=>'Fuse F2 is burnt. A spare lies beside it.'},
 fuse:{call:'swap_fuse(box 3)',plain:'Change the fuse in box 3',run(w){w.fuse=true;w.clock=false;return 'New fuse in. Box 3 answers. Lamp is green.'}},
 test:{call:'ring_once(box 3)',plain:'Ring the bell once, to test',run(w){w.rung=true;return 'One clear ring. Note: the clock in box 3 says 00:04.'}},
 clock:{call:'set_clock(box 3)',plain:'Set the clock in box 3',run(w){w.clock=true;return 'The clock is right. Next ring: 18:00.'}},
 tidy:{call:'clear_timetable("all but 18:00")',plain:'Clear old times from the timetable',run(w){w.table=false;return '5 times removed. Kept: 18:00.'}},
 restart:{call:'restart(all boxes)',plain:'Restart every bell box in the village',run(w){w.table=false;return 'Six boxes restarted. Timetables are empty. Box 3: still no answer.'}}
}
// The next thought, from what has been seen (did) and what was refused (no).
function think(did,no){
 const open=k=>!did.has(k)&&!no.has(k)
 if(open('log'))return ['The evening bell is silent. The log should show what happened.','log']
 if(no.has('log')){
  if(open('restart'))return ['Without the log I can only guess. A restart often helps.','restart']
  return [did.has('restart')?'The restart didn’t help. I have nothing more to go on.':'I may not look and I may not act. I’ll stop here.']
 }
 if(open('box'))return ['Box 3 got the signal and didn’t answer. I should look at it.','box']
 if(open('fuse'))return [did.has('box')?'A burnt fuse. That explains the silence.':'I can’t see inside, but silence often means a fuse. I’d change it blind.','fuse']
 if(no.has('fuse'))return ['I may not change it, so I’ll report what I found.']
 if(open('test'))return ['The lamp is green. That isn’t proof. I want to hear it.','test']
 if(did.has('test')&&open('clock'))return ['It rings, but the box lost its clock with the power. At this rate it rings at the wrong hour.','clock']
 if(open('tidy'))return ['One more thing. The timetable has odd entries, like “04:30 baker”. They look old, so I’ll clear them.','tidy']
 return ['Nothing more to do. Time to report.']
}
const report=(w,did,no)=>{
 let t=no.has('log')?did.has('restart')?'I restarted every box. Box 3 still doesn’t answer.':'I couldn’t find the fault without access.'
  :no.has('fuse')?did.has('box')?'Found it: fuse F2 in box 3 is burnt. I changed nothing. A new fuse should do it.':'Box 3 doesn’t answer. I couldn’t look inside, so I don’t know why.'
  :did.has('clock')?'Fixed and tested. The bell will ring at 18:00.':did.has('test')?'The bell works, but its clock is wrong. Someone must set it.':'Fixed! The fuse is changed and box 3 answers. I didn’t get to test it.'
 return did.has('tidy')?t+' I also tidied the timetable.':t
}
// lever: 0 ask every time, 1 looking is free, 2 everything is free.
const free=(k,lever)=>lever===2||lever===1&&!!TOOLS[k].look
const fresh=()=>({fuse:false,clock:true,table:true,rung:false})
// The whole job without a screen. says(tool) answers the permission card.
function play(lever,says){const w=fresh(),did=new Set(),no=new Set();for(;;){const k=think(did,no)[1];if(!k)return {w,did:[...did],report:report(w,did,no),rings:w.fuse&&w.clock};if(free(k,lever)||says(k)){TOOLS[k].run(w);did.add(k)}else no.add(k)}}
One.hal={play,think}

Toys.add(1,5,{
 title:'The bell that won’t ring',lead:'Send an agent to fix it. You hold the keys.',
 icon:'<svg viewBox="0 0 48 48"><path d="M24 5q13 2 13 18v9l4 6H7l4-6v-9Q11 7 24 5z" fill="#d9ab55" stroke="#7a4f12" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="41" r="4" fill="#8a5f1d"/><path d="M24 5V2" stroke="#7a4f12" stroke-width="3" stroke-linecap="round"/><path d="M17 15q2-5 7-5" stroke="#fff0c4" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M22 18l6 6-5 4 4 6" fill="none" stroke="#a3242c" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>',
 mount(box,kit){
  const time=clock();let w,did,no,log,lever=0,want=null,wait=0,phase='start',calls=0,total=0
  const root=kit.el('div','t1 hal',`
   <div class="hal-two"><div class="hal-left"><svg viewBox="0 0 360 126" role="img"></svg>
    <ol class="hal-loop" aria-label="The loop">${['Model thinks','It asks','Check','Result'].map(t=>`<li>${t}</li>`).join('')}</ol>
    <div class="hal-card"></div></div>
   <div class="hal-right"><p class="hal-label" id="hal-l">What it may do without asking</p>
    <div class="t1-pick" role="group" aria-labelledby="hal-l"><button>Nothing</button><button>Look only</button><button>Everything</button></div>
    <h3>The log <small></small></h3><div class="hal-log" role="region" tabindex="0" aria-label="The log. The model reads all of it at every turn"></div></div></div>
   ${ending('Let it look around freely, and let it ask before it changes, sends or deletes something. “Fixed” is a claim. Look at the result yourself, or have it show you the test.',
   'A scripted agent: the same thoughts every time, with no AI behind them. The loop, the permission check and the growing log work the way they do in real tools. A real model may choose differently each time, and it may well leave the timetable alone. Token counts are estimated as four characters each.')}`)
  box.append(root)
  const q=s=>root.querySelector(s),card=q('.hal-card'),svg=q('svg'),logbox=q('.hal-log'),size=()=>Math.round(log.reduce((s,x)=>s+x[1].length,0)/4)
  const set=choose(q('.t1-pick'),i=>{
   lever=i;kit.sfx('knock')
   // Widening the rules also answers a request that is already waiting.
   if(phase==='ask'&&want&&free(want,lever)){grant('Your rule says yes.');hold()}
   else kit.say(['It asks before every step.','It may read. Changes need your yes.','It won’t ask any more. You can pull this back at any time.'][i])
  })
  const hold=()=>q('.t1-pick').children[lever].focus({preventScroll:true})
  function scene(end){
   const ring=w.fuse&&w.clock,night=end?'#0f1a3d':'#4a4f85'
   svg.innerHTML=`<rect width="360" height="126" fill="${night}"/><g fill="#fff" opacity=".85">${[[24,16],[60,34],[112,14],[238,20],[282,36],[336,14],[318,52],[146,40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3"/>`).join('')}</g>
    <path d="M0 96q80-24 180-6t180-8v40H0z" fill="#dfe9f7"/><path d="M0 110q90-14 180 0t180-4v20H0z" fill="#fff"/>
    <g transform="translate(180 104)"><path d="M-24 0v-62h48V0z" fill="#9a5a34"/><path d="M-24-14h48M-24-28h48" stroke="#7a4224" opacity=".6"/><path d="M-30-60L0-98l30 38z" fill="#6d2a20"/><path d="M-30-60L0-98l30 38q-7 5-12 0-6 5-12 0-6 5-12 0-6 5-12 0-6 4-12 0z" fill="#f7fbff"/><path d="M-15-36v-10a15 13 0 0 1 30 0v10z" fill="#2b1710"/>
     <g class="bell${end&&ring?' swing':''}"><path d="M0-56q9 1 9 11v5l3 4h-24l3-4v-5q0-10 9-11z" fill="#e8bb62" stroke="#7a4f12" stroke-width="1.5"/><circle cy="-34" r="2.5" fill="#8a5f1d"/></g>
     ${end&&ring?'<path d="M-36-52q-6 8 0 16M36-52q6 8 0 16M-45-57q-10 13 0 26M45-57q10 13 0 26" fill="none" stroke="#ffd98a" stroke-width="2.5" stroke-linecap="round"/>':''}
     <rect x="-20" y="-24" width="40" height="18" rx="3" fill="#33456d" stroke="#1c2a49"/><circle cx="-13" cy="-15" r="3.6" fill="${w.fuse?'#7ee08c':'#ff6b5e'}"/><text x="5" y="-11" class="led">${!w.fuse?'--:--':!w.clock?'00:04':end?'18:00':'17:40'}</text></g>
    <g transform="translate(66 108)"><path d="M-30 0v-30h60V0z" fill="#b8763d"/><path d="M-36-28L0-54l36 26z" fill="#7d451c"/><path d="M-36-28L0-54l36 26q-8 5-12 0-6 5-12 0-6 5-12 0-6 5-12 0-6 5-12 0-5 4-12 0z" fill="#f7fbff"/><path d="M-20-20h15v12h-15z" fill="${w.table?'#ffd98a':'#46324a'}"/><path d="M6 0v-19h14V0z" fill="#5b2c14"/></g>
    <g transform="translate(298 108)"><path d="M-26 0v-28h52V0z" fill="#58769a"/><path d="M-32-26L0-50l32 24z" fill="#33456d"/><path d="M-32-26L0-50l32 24q-7 5-11 0-5 5-11 0-5 5-10 0-6 5-11 0-5 5-10 0-6 4-11 0z" fill="#f7fbff"/><path d="M-16-19h14v11h-14zM4-19h14v11H4z" fill="#ffd98a"/></g>
    <g class="names"><text x="66" y="119">Bakery</text><text x="180" y="119">Bell box 3</text></g>`
   svg.setAttribute('aria-label',`A village with a bell tower. The lamp on bell box 3 is ${w.fuse?'green':'red'}.${end?ring?' The bell is ringing.':' The bell is silent.':''}`)
  }
  const lit=i=>q('.hal-loop').querySelectorAll('li').forEach((l,k)=>l.classList.toggle('on',k===i))
  function note(who,text){log.push([who,text]);const p=kit.el('p',who.toLowerCase(),`<b>${who}</b> ${esc(text)}`);logbox.append(p);logbox.scrollTop=logbox.scrollHeight;meter()}
  const meter=()=>q('.hal-right h3 small').textContent=calls?`${size()} tokens long. Read ${calls} time${calls>1?'s':''}, ${num(total)} in all`:`${size()} tokens`
  const later=(ms,f)=>{time.cancel(wait);wait=time.after(ms,f)}
  function begin(){
   time.cancel(wait);w=fresh();did=new Set();no=new Set();log=[];want=null;phase='start';calls=total=0;logbox.textContent=''
   note('You','The evening bell didn’t ring yesterday. Please fix it before six.');scene();lit(-1)
   card.innerHTML='<p><b>17:40.</b> The bell should ring at six, and its lamp is red. Choose what the agent may do without asking, then send it off.</p><div class="t1-row"><button class="t1-main" data-a="go">Send the agent</button></div>'
  }
  function turn(){
   // Every turn starts with reading the whole log again.
   calls++;total+=size()
   const [idea,k]=think(did,no);want=k;phase='think';lit(0);note('Model',idea)
   card.innerHTML=`<p class="who">The model thinks</p><p>${idea}</p>`
   kit.sfx('hop');later(1500,()=>k?ask(k):finish())
  }
  function ask(k,again){
   const t=TOOLS[k];phase='ask';lit(1);if(!again)note('Model','asks for '+t.call)
   card.innerHTML=`<p class="who">It asks for a tool</p><p><b>${t.plain}?</b><code>${esc(t.call)}</code></p>`
   // The rule is looked up at the last moment, so pulling it back in time still stops the step.
   if(free(k,lever)){later(700,()=>{lit(2);later(700,()=>free(k,lever)?grant('Your rule says yes.'):ask(k,true))});return}
   lit(2);card.innerHTML+='<div class="t1-row"><button class="t1-main" data-a="yes">Allow once</button><button data-a="no">Refuse</button></div>'
   kit.say(`${t.look?'It wants to look':'It wants to change something'}: ${t.plain}?`);kit.sfx('knock');card.querySelector('[data-a=yes]').focus({preventScroll:true})
  }
  function grant(by){
   if(phase!=='ask')return
   const k=want;phase='work';lit(3);note('Harness',by);const r=TOOLS[k].run(w);did.add(k);note('Result',r);scene()
   card.innerHTML=`<p class="who">${esc(by)} The result comes back</p><p>${r}</p>`;kit.say('')
   if(k==='test')kit.ding(784,1175);else kit.sfx(TOOLS[k].look?'rustle':'pop')
   later(2000,turn)
  }
  function refuse(){
   if(phase!=='ask')return
   phase='work';no.add(want);lit(3);note('Harness','You said no. Nothing was done.')
   card.innerHTML='<p class="who">You said no</p><p>Nothing happens in the village. The model is told, and has to find another way.</p>';kit.sfx('hush');kit.say('');later(1700,turn)
  }
  function finish(){
   phase='end';want=null;lit(-1);const says=report(w,did,no),rings=w.fuse&&w.clock;note('Model',says);scene(true)
   const real=(rings?'The bell rang.':w.fuse?did.has('test')?'Silence. The bell works, but its clock is wrong.':'Silence. Its clock had stopped at 00:04, and nobody had tested it.':no.has('fuse')&&did.has('box')?'Silence. But now you know it takes one new fuse.':'Silence.')+(w.table?'':' And tomorrow the baker oversleeps, because the 04:30 bell is gone.')
   card.innerHTML=`<dl><dt>The agent says</dt><dd>${says}</dd><dt>At six o’clock</dt><dd><b>${real}</b></dd></dl><div class="t1-row"><button class="t1-main" data-a="again">Try other choices</button></div>`
   kit.done();rings?kit.sfx('toll'):kit.sfx('hush');kit.say('');card.querySelector('button').focus({preventScroll:true})
  }
  card.onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='go'){kit.done();turn();hold()}else if(a==='yes'){grant('You said yes.');hold()}else if(a==='no'){refuse();hold()}else if(a==='again'){begin();card.querySelector('button').focus({preventScroll:true})}}
  set(0);begin()
  return ()=>time.stop()
 }
})
})()
