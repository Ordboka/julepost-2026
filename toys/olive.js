// Olive: follow one letter. The map is drawn from three switches, and route() decides everything.
;(()=>{
const {clock,ending,choose}=One
// how: 0 an ordinary app, 1 an open model at a hosting company, 2 an open model at home.
function route(how,search,wifi){
 const home=how===2,legs=[],who=[],works={answer:home||wifi,search:search&&wifi}
 if(!home){legs.push(wifi?'firm':'door');if(wifi)who.push(how?'The hosting company':'The company behind the app')}
 if(search&&wifi){legs.push(home?'web':'on');who.push('A search service sees the search words')}
 return {open:how>0,legs,who,works}
}
One.olive={route}
const TELL=(how,search,wifi)=>how===2
 ?!wifi&&search?'No signal, so no web search. The model still answers, from what it learned.'
 :search?'The letter stays home. The search words don’t.'
 :wifi?'The whole letter stays in the house.':'No signal, and it still works. Nothing needs to leave.'
 :!wifi?how?'You may download this model, but here it runs on their machine. No signal, no answer.':'The letter gets no further than the door.'
 :how?'An open model, and still your letter lies on somebody else’s machine.':'Your letter is read by a model on the company’s machines.'
const WAY={firm:'M92 128C120 60 176 42 236 62',door:'M92 128C99 111 107 100 116 92',on:'M268 84C292 100 302 118 300 142',web:'M92 134C150 176 220 186 280 164'}
const engine=(x,y)=>`<g transform="translate(${x} ${y})" class="engine"><circle r="17" fill="#ffd98a" opacity=".35"/><g class="turn">${[0,45,90,135].map(a=>`<rect x="-13" y="-3" width="26" height="6" rx="1.5" fill="#d9a441" stroke="#6e4511" stroke-width="1.2" transform="rotate(${a})"/>`).join('')}<circle r="9" fill="#e8bb62" stroke="#6e4511" stroke-width="1.4"/></g><circle r="3.6" fill="#7a2d16"/></g>`

Toys.add(1,3,{
 title:'Follow the letter',lead:'Flip three switches. Who gets to read it?',
 icon:'<svg viewBox="0 0 48 48"><rect x="4" y="12" width="40" height="27" rx="3" fill="#fffaf0" stroke="#8a5a2b" stroke-width="2"/><path d="M5 14l19 15 19-15M5 38l14-13M43 38L29 25" fill="none" stroke="#8a5a2b" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="28" r="6.5" fill="#a3242c" stroke="#6d1820" stroke-width="1.6"/><path d="M24 24.500v7M20.7 26.500l6.6 3M27.3 26.500l-6.6 3" stroke="#ffd98a" stroke-width="1.5" stroke-linecap="round"/></svg>',
 mount(box,kit){
  const time=clock();let how=0,search=false,wifi=true
  const root=kit.el('div','t1 olive',`
   <div class="t1-pick" role="group" aria-label="Which model"><button><b>An app</b><small>closed model, their machine</small></button><button><b>Hosted</b><small>open model, their machine</small></button><button><b>At home</b><small>open model, your machine</small></button></div>
   <div class="olive-two"><div class="olive-map"><svg viewBox="0 0 360 206" role="img"></svg></div>
   <div class="olive-side"><div class="t1-switches"><button role="switch" data-s="wifi"><i></i>Wi-Fi</button><button role="switch" data-s="search"><i></i>Web search</button></div>
    <div class="olive-tags"><p><small>The model</small><b></b></p><p><small>Your letter</small><b></b></p></div>
    <p class="olive-tell"></p><ul></ul></div></div>
   ${ending('“Open” tells you who may download the model. It doesn’t tell you who reads your letter. Before you paste something private, ask one thing: on whose machine will this be read?',
   'A simplified map. Services differ, and a company may keep, delete or learn from what you send according to its own terms and your settings. An app at home can also send things out by itself, so look through its settings once.')}`)
  box.append(root)
  const q=s=>root.querySelector(s),svg=q('.olive-map svg')
  const house=(x,y,wall,roof)=>`<g transform="translate(${x} ${y})"><path d="M-30 0v-32h60v32z" fill="${wall}"/><path d="M-37-30L0-58 37-30z" fill="${roof}"/><path d="M-37-30L0-58 37-30q-8 5-13 0-6 6-12 0-6 6-12 0-6 6-12 0-6 6-12 0-6 5-13 0z" fill="#f7fbff"/><path d="M-24-24h20v17h-20z" fill="#ffd98a"/>${how===2?'':'<path d="M-14-24v17M-24-15.500h20" stroke="#7a4a20" stroke-width="1.5"/>'}</g>`
  function draw(){
   const r=route(how,search,wifi),home=how===2
   svg.innerHTML=`<defs><linearGradient id="o-sky" x2="0" y2="1"><stop stop-color="#1d2c57"/><stop offset="1" stop-color="#5a5f95"/></linearGradient></defs>
    <rect width="360" height="206" fill="url(#o-sky)"/>
    <g fill="#fff" opacity=".8">${[[30,24],[70,46],[128,20],[160,52],[190,14],[330,28],[345,70],[20,70],[110,40],[312,50]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${1+i%3*.4}"/>`).join('')}</g>
    <path d="M150 130Q236 62 360 100V206H150z" fill="#93a5cf"/><path d="M0 140q70-34 170 10t190-6v62H0z" fill="#eaf2fb"/><path d="M0 176q90-20 180 6t180-4v28H0z" fill="#fff"/>
    <g fill="#2f5a52"><path d="M10 148l11-30 11 30zM160 158l8-22 8 22zM332 104l8-24 8 24z"/></g><g fill="#fff"><path d="M16 132l5-14 5 14-5-3zM165 147l3-11 3 11-3-2zM337 92l3-12 3 12-3-3z"/></g>
    ${house(70,160,'#a5482f','#6d2a20')}
    <g transform="translate(70 160)"><path d="M6 0v-22h15V0z" fill="#5b2c14"/><circle cx="18" cy="-11" r="1.3" fill="#ffd98a"/><path d="M26-46v-30" stroke="#d9a441" stroke-width="2.5"/>${wifi?'<path d="M20-80q6-6 12 0M15-85q11-11 22 0" fill="none" stroke="#ffd98a" stroke-width="2.4" stroke-linecap="round"/>':'<path d="M20-86l12 10M32-86l-12 10" stroke="#ff9c8f" stroke-width="2.8" stroke-linecap="round"/>'}</g>
    <g opacity="${home?.45:1}"><path d="M212 100V46h72v54z" fill="#5c6f96"/><path d="M205 48h86l-8-14h-70z" fill="#33456d"/><path d="M205 48h86l-3-5q-8 5-14 0-7 6-14 0-7 6-14 0-7 6-14 0-7 5-13 0-7 5-12 0z" fill="#f7fbff"/>${[0,1,2].map(i=>`<path d="M264 ${56+i*13}h13v7h-13z" fill="${home?'#8c9abb':'#ffd98a'}"/>`).join('')}</g>
    <g transform="translate(300 176)" opacity="${search&&wifi?1:.55}"><path d="M-24 0v-26h48V0z" fill="#7b4c86"/><path d="M-29-24h58l-8-13h-42z" fill="#54305e"/><path d="M-29-24h58l-3-5q-8 5-15 0-6 5-13 0-7 5-13 0-6 4-11 0z" fill="#f7fbff"/><circle cx="-2" cy="-13" r="5.5" fill="#ffe9b8" stroke="#ffd98a" stroke-width="2"/><path d="M2-9l6 6" stroke="#ffd98a" stroke-width="3" stroke-linecap="round"/></g>
    ${home?engine(56,144):engine(236,74)}
    <g class="way">${r.legs.map(l=>`<path d="${WAY[l]}" class="${l==='on'||l==='web'?'thin':''}"/>`).join('')}</g>
    <g class="names"><text x="70" y="181">Your house</text><text x="248" y="24" class="up">${how===1?'Hosting company':how?'Not involved':'App company'}</text><text x="300" y="195">Web search</text></g>
    <g class="letter"><g class="env"><rect x="-13" y="-9" width="26" height="18" rx="2" fill="#fffaf0" stroke="#5b2c14" stroke-width="1.5"/><path d="M-12-8L0 2 12-8" fill="none" stroke="#5b2c14" stroke-width="1.5"/><circle cy="2" r="3.6" fill="#a3242c"/></g></g>
    <g class="slip" visibility="hidden"><rect x="-13" y="-6" width="26" height="12" rx="2" fill="#ffe487" stroke="#6b4a00" stroke-width="1.3"/><path d="M-8 0h16" stroke="#6b4a00" stroke-width="2"/></g>`
   svg.setAttribute('aria-label','A map with your house, a company’s machine and a search service. '+TELL(how,search,wifi))
   root.querySelectorAll('[role=switch]').forEach(b=>b.setAttribute('aria-checked',b.dataset.s==='wifi'?wifi:search))
   const [a,b]=root.querySelectorAll('.olive-tags p'),away=how<2&&wifi
   a.lastChild.textContent=r.open?'Open weights':'Closed';a.className=r.open?'open':'shut'
   b.lastChild.textContent=away?'Leaves home':how<2?'Stuck at the door':'Stays home';b.className=away?'no':'yes'
   q('.olive-tell').textContent=TELL(how,search,wifi)
   const li=(ok,t)=>`<li class="${ok?'on':'off'}"><b aria-hidden="true">${ok?'✓':'×'}</b>${t}</li>`
   q('ul').innerHTML=`<li class="eye"><b>Can read it:</b> ${['You',...r.who].join('. ')}.</li>`+li(r.works.answer,r.works.answer?'You get an answer':'No answer')+li(r.works.search,r.works.search?'Fresh facts from the web':search?'Web search is cut off':'No fresh facts, search is off')
   walk(r)
  }
  const put=(e,x,y)=>{e.setAttribute('transform',`translate(${x} ${y})`);e.setAttribute('visibility','visible')}
  function walk(r){
   const ways=[...svg.querySelectorAll('.way path')],env=svg.querySelector('.letter'),slip=svg.querySelector('.slip')
   const at=(i,k)=>{const p=ways[i].getPointAtLength(ways[i].getTotalLength()*k);put(r.legs[i]==='on'||r.legs[i]==='web'?slip:env,p.x,p.y)}
   time.halt();put(env,how===2?84:92,how===2?150:128)
   if(!ways.length)return
   if(kit.reduce){ways.forEach((_,i)=>at(i,r.legs[i]==='door'?1:.75));return}
   const leg=i=>{const door=r.legs[i]==='door';time.run(door?800:1500,k=>at(i,door?Math.sin(k*Math.PI*.86):k*k*(3-2*k)),()=>{if(i+1<ways.length)leg(i+1);else kit.sfx(door?'knock':'plop')})}
   leg(0)
  }
  const flip=()=>{draw();kit.done();kit.sfx('hop');kit.say(`${TELL(how,search,wifi)}`)}
  choose(q('.t1-pick'),i=>{how=i;flip()})(0)
  root.querySelectorAll('[role=switch]').forEach(b=>b.onclick=()=>{if(b.dataset.s==='wifi')wifi=!wifi;else search=!search;flip()})
  draw()
  return ()=>time.stop()
 }
})
})()
