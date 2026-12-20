const $=q=>document.querySelector(q),box=$('dialog')
const assistants=[
 ['ChatGPT','OpenAI · GPT','Ta et bilde av en ukjent knapp på et apparat. Be om hjelp til å finne riktig side i bruksanvisningen.','https://chatgpt.com/'],
 ['Claude','Anthropic · Claude','Gi den noen stikkord fra en tur. Be om en kort reiseskildring og jobb videre med ordlyden sammen.','https://claude.ai/'],
 ['Gemini','Google · Gemini','Be om to forslag til en helgetur. Få avstander og pauser satt opp i en tabell.','https://gemini.google.com/']]
const prompts=[
 ['Planlegge en tur','Jeg vil ta en rolig dagstur med tog fra Oslo. Spør først om dato, budsjett og hva jeg liker. Foreslå så to turer med en kort gåtur og et lunsjstopp. Vis hvor jeg kan sjekke rutetidene.'],
 ['Lage middag','Jeg har poteter, løk og egg. Spør hva annet jeg har og hvor mange vi er. Lag deretter en enkel middag med mengder og en tidsplan så alt er ferdig samtidig.'],
 ['Forstå noe nytt','Hvordan virker en varmepumpe når det er minusgrader ute? Bruk et eksempel fra et kjøkken. Still ett spørsmål om gangen for å sjekke at jeg har forstått det.'],
 ['Bygge et julekort','Lag et digitalt julekort med snø og en knapp som tenner lysene i et hus. Samle alt i én HTML-fil. Forklar hvordan jeg åpner den på PC-en min og endrer hilsenen. Jeg har aldri skrevet kode.']]
let step=0,choice=0
const pages=[
 ['En gave til deg','Kjære pappa,',`<p>Hva om vi kunne lage en nettside sammen en kveld, bare ved å beskrive det vi ser for oss? Det var sånn dette julekortet ble til.</p><aside><h3>Du får et KI-abonnement</h3><p>Du velger hvilken assistent du vil ha. Jeg spanderer abonnementet og setter av en kveld til å komme i gang sammen med deg.</p></aside><p>Jeg gleder meg mest til å se hva du får lyst til å lage.</p><h3>God jul fra Benjamin</h3>`,'Prøv selv'],
 ['Juleverkstedet','Lag ditt eget kort',`Denne lille kortmaskinen er laget med KI. Prøv å endre navnet, himmelen og antall stjerner.<div id="card"><span>☾</span><strong></strong><div></div></div><label>Til　<input id="name" maxlength="30" value="pappa"></label><label>Himmel　<input type="color" id="color" value="#123956"></label><label>Stjerner　<input id="stars" type="range" min="0" max="20" value="7"></label><details><summary>Hvordan ble dette laget?</summary><p>En språkmodell kan skrive koden som kobler glidebryteren til stjernene. Nettleseren kjører koden. Her skjer alt lokalt, uten at du sender noe til en KI.</p></details>`,'Møt assistentene'],
 ['Velg sammen','Tre å prøve',`<p>Alle tre kan forklare, skrive og lage kode. Prøv samme oppgave hos flere. Hvem forklarer best på norsk, og hvem stiller gode spørsmål?</p>`+assistants.map(([app,family,tip,url])=>`<details><summary>${app}　＋</summary><b>${family}</b><p>${tip}</p><a href="${url}" target="_blank" rel="noopener">Åpne ${app} ↗</a></details>`).join('')+'<p>Vi sjekker pris, grenser og hvilke funksjoner som følger med før vi velger.</p>','Lag et spørsmål'],
 ['Første samtale','Hva er du nysgjerrig på?',`Velg et eksempel og gjør det til ditt eget. Kopier teksten og lim den inn hos en assistent.<label><select aria-label="Oppgave">${prompts.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label><textarea aria-label="Spørsmål"></textarea><button id="copy">Kopier teksten</button><p>${assistants.map(([a,,,url])=>`<a target="_blank" rel="noopener" href="${url}">${a} ↗</a>`).join(' ')}</p>Tips: Skriv «Gjør det enklere» eller «Vis meg et eksempel» i samme samtale.`,'Åpne verktøykassa'],
 ['Liten oppslagsbok','Verktøykassa',`<p>Du trenger bare en nettleser for å begynne. Hvis vi får lyst til å lage noe større, er det nyttig å kjenne disse ordene.</p>`+guide.map(g=>`<details><summary>${g.title}</summary>${g.body}<aside>${g.example}</aside></details>`).join(''),'Kvelden vår'],
 ['Gavekort','En kveld med deg',`<p>Du tar med én ting du alltid har lurt på. Jeg tar med kaffen.</p><aside><b>Første kvarter</b><p>Vi prøver spørsmålet ditt hos flere assistenter og velger en favoritt.</p><b>Neste kvarter</b><p>Vi ordner abonnementet, ser over personvern og lagrer en snarvei.</p><b>Resten av kvelden</b><p>Vi bygger noe du kan bruke. Kanskje en turplanlegger, en oppskriftsbok eller ditt eget julekort?</p></aside><h3>Gleder meg, pappa!</h3>`,'Til julekortet']]
function show(n){
 if(n===pages.length){box.close();return}
 step=n
 const [label,title,body,next]=pages[n]
 $('small').textContent=(n+1)+' / '+pages.length+'　'+label
 $('section').innerHTML='<h2>'+title+'</h2>'+body
 $('#back').hidden=!n;$('#back').style.visibility=n?'visible':'hidden';$('#next').textContent=next
 if(n===1){
 const update=()=>{$('#card strong').textContent='God jul, '+$('#name').value+'!';$('#card').style.background=$('#color').value;$('#card').style.color=parseInt($('#color').value.slice(3,5),16)>155?'#061128':'white';$('#card div').textContent='✦'.repeat(+$('#stars').value)}
 document.querySelectorAll('input').forEach(el=>el.oninput=update);update()
 }
 if(n===3){
 const menu=$('select'),t=$('textarea');menu.value=choice
 menu.onchange=()=>{choice=+menu.value;t.value=prompts[choice][1];$('#copy').textContent='Kopier teksten'};menu.onchange()
 t.oninput=()=>{prompts[choice][1]=t.value;$('#copy').textContent='Kopier teksten'}
 $('#copy').onclick=async function(){try{await navigator.clipboard.writeText(t.value);this.textContent='Kopiert ✓'}catch{t.select();this.textContent='Velg Kopier i menyen'}}
 }
 if(!box.open)box.showModal()
 box.scrollTop=0;$('#close').focus({preventScroll:true})
}
$('#open').onclick=()=>show(0);$('#close').onclick=()=>box.close();$('#next').onclick=()=>show(step+1);$('#back').onclick=()=>show(step-1)
let audio,timer
$('#sound').onclick=function(){
 if(audio){clearInterval(timer);audio.close();audio=null;this.textContent='♫　Lyd av';return}
 audio=new AudioContext();this.textContent='♫　Lyd på'
 function play(){[0,7,12,16,14,7,4,7,-3,4,9,12,11,7,4,2, -5,2,7,11,9,4,2,7,0,7,16,19,14,12,7,4].forEach((v,i)=>{
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.55
 o.frequency.value=261.63*2**(v/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.065,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+2.7);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+3)})}
 play();timer=setInterval(play,17600)
}

