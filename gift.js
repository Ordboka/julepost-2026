const $=q=>document.querySelector(q)
const providers=[
['ChatGPT','OpenAI','En samtale du kan bygge videre på','Begynn her hvis du vil veksle mellom å snakke, laste opp bilder og jobbe med tekst. GPT er navnet på modellfamilien som ligger bak ChatGPT.',
[['Free','Gratis','Prøv tale, bilder, filer og nettsøk. Flere av verktøyene har lave bruksgrenser.'],['Go','8 USD','Mer plass til opplastinger, bilder og talesamtaler. Kan vise annonser.'],['Plus','20 USD','Mer avansert problemløsing og større kapasitet til undersøkelser med flere kilder.'],['Pro','Fra 100 USD','Høyere grenser for tung bruk. Jeg ville ventet til vi vet hva som faktisk begrenser deg.']],
'Ta bilde av innholdet i kjøleskapet. Be om to middager, velg én og be om en tidsplan. Prøv å gjøre siste del med stemmen mens du lager maten.','https://chatgpt.com/','https://openai.com/chatgpt/pricing/'],
['Claude','Anthropic','Fra utkast til noe du kan bruke','Claude er navnet på både appen og modellene. Prøv Artifacts, et eget felt ved siden av samtalen der du kan se og endre et dokument eller en liten app.',
[['Free','Gratis','Søk på nettet, lag filer og prøv Artifacts. Det er grenser både per fem timer og per uke.'],['Pro','20 USD','Mer bruk, flere modellvalg, prosjekter og kodeverktøyet Claude Code. Årsbetaling er 200 USD på forskudd.'],['Max / Ultra','100 / 200 USD','For lange arbeidsøkter med høyere bruksgrenser. Enkelte modeller kan kreve egne kreditter.']],
'Be om et interaktivt poengskjema for fire kortspillere som et Artifact. Spill én runde. Be så om en angreknapp og sjekk at poengene fortsatt stemmer.','https://claude.ai/','https://claude.com/pricing'],
['Gemini','Google','Når filene allerede ligger i Google','Gemini er både en modellfamilie og en assistent. Her handler valget også om hvilke Google-apper du bruker og hvor mye lagringsplass du trenger.',
[['Gratis','0 kr','Prøv Gemini i nettleseren før du kobler til andre tjenester.'],['Google AI Plus','7,99 USD','Mer bruk av Gemini, hjelp i Gmail og 400 GB skylagring.'],['Google AI Pro','19,99 USD','Høyere grenser, 5 TB og Gemini i blant annet Dokumenter, Disk og Regneark.'],['Google AI Ultra','Se lokal pris','For svært omfattende bruk. Sjekk særlig om du trenger de ekstra grensene.']],
'Gi Gemini en offentlig turrute. Be om en pakkeliste sortert etter vær. Med Pro kan du jobbe videre med listen direkte i Google Dokumenter.','https://gemini.google.com/','https://one.google.com/intl/no_no/about/google-ai-plans/'],
['Copilot','Microsoft','Hjelp der du skriver og regner','Copilot er en assistent som bruker språkmodeller. Microsoft 365 kombinerer den med kontorprogrammene. Sjekk om du allerede betaler for en pakke.',
[['Copilot','Gratis','Start med spørsmål i nettleseren.'],['365 Personal','121 kr','Én person. Word, Excel, PowerPoint og Outlook med Copilot og bruksgrenser.'],['365 Family','155 kr','Opptil seks personer kan dele kontorprogrammene. KI-fordelene er for abonnementseieren.'],['365 Premium','259 kr','Utvidet KI-bruk for eieren. Aktuelt hvis du stadig møter grenser i jobb med dokumenter.']],
'Lag et lite regneark med tre tenkte strømregninger. Be Copilot foreslå en formel for snittet. Bytt ut ett tall og se om resultatet endrer seg.','https://copilot.microsoft.com/','https://www.microsoft.com/nb-no/microsoft-365/buy/compare-all-microsoft-365-products']]
const row=(a,b,c='')=>`<div class="row"><span>${c}</span><b>${a}</b>${b}</div>`
const link=(url,name)=>`<a href="${url}" target="_blank" rel="noopener">${name} ↗</a>`
const pages=[
['Gaven','Pappas håndbok i KI','Fra Benjamin','God jul, pappa!',`<p>Du får et abonnement på en KI-assistent du velger selv. Og en kveld der vi to finner ut hva du kan bruke den til.</p>
<p>Jeg har brukt to av dem til å lage denne boka. Jeg brukte kodeverkt?yet Codex fra OpenAI og fikk hjelp av Claude fra Anthropic. Claude har blant annet jobbet med eksemplene du skal prøve. Toget ute på sporet er tegnet av kode, helt ned til hver lille prikk med snø.</p>
<p>Jeg har lyst til at vi skal lage noe sammen også. På siste stopp får du prøve en liten app og ta med deg din egen utgave hjem.</p>
<aside><b>Reiseruta</b><br>Hvordan virker det? → Fire leverandører → Velg abonnement → Prøv selv → Bygg din første app</aside><p><em>God jul fra Benjamin</em></p>`],
['Grunnlaget','Hva er en LLM?','Grunnlaget','Hva skjer når du trykker «send»?',`<p>Skriv «På julaften spiser vi …». Ribbe? Pinnekjøtt? En språkmodell kan foreslå begge deler. Den vet ikke hva du har på bordet.</p>
${row('1. Modellen','LLM betyr stor språkmodell. Den har lært mønstre fra store mengder tekst og lager et svar én tekstbit om gangen. Det forklarer hvorfor også en feil kan høres overbevisende ut.')}
${row('2. Appen','ChatGPT er appen. GPT er en familie av modeller den bruker. Appen kan også gi modellen tilgang til et bilde, nettsøk eller en kalkulator.')}
${row('3. Abonnementet','Du betaler for tilgang til bestemte funksjoner og høyere grenser. Lange samtaler, filer og krevende oppgaver kan bruke opp kapasiteten raskere.')}
<aside>Spør du når neste tog går, må assistenten slå opp rutetabellen. Be om lenken og sjekk datoen selv.</aside>`],
...providers.map(([name,company,title,intro,plans,task,url,price])=>[name,name,company,title,`<p>${intro}</p><p class="tag">Per måned · ${name==='Copilot'?'Norge':'USA · norsk pris kan avvike'}</p>${plans.map(([a,c,b])=>row(a,b,c)).join('')}<aside><b>Prøv dette</b><br>${task}</aside>${link(url,'Åpne '+name)}${link(price,'Se pris hos leverand?ren')} ${name==='Gemini'?link('https://blog.google/products-and-platforms/products/google-one/google-ai-plus-availability/','Plus i USA')+link('https://blog.google/innovation-and-ai/products/gemini-app/student-offer-google-ai/','Pro i USA'):''}<br><small>Priser sjekket 20. desember 2026</small>`]),
['Sammenlign','Hva passer deg?','Valg av abonnement','Hvor vil du ha hjelpen?',`<p>Velg den oppgaven du helst vil komme i gang med. Du kan endre svaret og sammenligne.</p>${['Snakke, tolke bilder og undersøke ting','Skrive lengre tekster og lage små programmer','Jobbe i Gmail og Google Dokumenter','Få hjelp i Word og Excel'].map((v,i)=>`<label><input type="radio" name="pick" value="${i}"> ${v}</label>`).join('')}<aside id="result">Velg en oppgave for å få mitt forslag.</aside>
${providers.map(([name,,,,plans])=>row(name,plans.slice(1).map(([a,b])=>a+' · '+b).join(' / '))).join('')}
<p>Prisene er per måned. USD er amerikanske veiledende priser. Se etter norsk totalpris, når tilbud utløper og hva som fornyes automatisk. Vi starter med én tjeneste.</p>`],
...lessons.map(({title,intro,steps,prompt},i)=>[['Spør bedre','Filer og kilder','Fra idé til app'][i],['Gode spørsmål','Filer og kilder','Din første app'][i],'Praktisk øvelse '+(i+1),title,`<p>${intro}</p>${steps.map(s=>row(s.title,s.body)).join('')}${i===2?link('https://code.visualstudio.com/','VS Code')+link('https://git-scm.com/','Git')+link('https://github.com/','GitHub'):''}<aside><b>Prøv i din egen samtale</b><textarea aria-label="Rediger oppgaven">${prompt}</textarea><button id="copy">Kopier oppgaven</button></aside>${providers.map(p=>link(p[6],p[0])).join(' ')}`]),
['Handlelista','Din egen handleliste','Verksted','Her er en fungerende utgave',`<p>Legg til en vare og kryss den av. Prøv å skrive inn det samme to ganger. Hva skulle du ønske at appen gjorde da?</p><aside id="demo"><h3>Handlelista</h3><form><input required maxlength="70" aria-label="Vare" placeholder="Ny vare"><button class="action">Legg til</button></form><div id="list"></div></aside><button class="action" id="save">Last ned din egen app ↓</button><p>Åpne den nedlastede HTML-filen i nettleseren. Den virker uten nett. Lista lagres lokalt når nettleseren tillater det. Den synkroniseres ikke mellom enheter.</p><p>Neste forsøk kan være å be assistenten om å slå sammen like varer. Gi den HTML-filen og test med to liter melk.</p>`],
['Gavekortet','En kveld sammen','Til pappa','Nå er det din tur',`<p id="choice"></p>${row('Før vi bestiller','Vi åpner to gratisversjoner og gir dem samme oppgave. Vi ser hvilken som faktisk fikk deg i mål.')}
${row('Jeg spanderer','Vi sjekker prisen og avtaler hvor lenge abonnementet skal vare. Du bruker din egen konto, og vi går gjennom personvern og fornyelse sammen.')}
${row('Så lager vi noe','En handleliste var mitt forslag. Nå vil jeg høre ditt. Hva har du alltid tenkt at det burde finnes et lite program for?')}<p><em>Gleder meg, pappa.<br>Benjamin</em></p>`]]

function shopping(){
 const form=document.querySelector('form'),list=document.querySelector('#list'),field=form.querySelector('input')
 let items=[['Melk',false],['Kaffe',true]]
 try{items=JSON.parse(localStorage.getItem('juleliste'))||items}catch{}
 function render(){
 list.replaceChildren()
 items.forEach(([name,done],i)=>{
 let line=document.createElement('div'),label=document.createElement('label'),check=document.createElement('input'),text=document.createElement('span'),del=document.createElement('button')
 check.type='checkbox';check.checked=done;text.textContent=' '+name;del.textContent='Fjern'
 check.onchange=()=>{items[i][1]=check.checked;save()}
 del.onclick=()=>{items.splice(i,1);render()}
 label.append(check,text);line.append(del,label);list.append(line)})
 save()}
 function save(){try{localStorage.setItem('juleliste',JSON.stringify(items))}catch{}}
 form.onsubmit=e=>{e.preventDefault();if(field.value.trim())items.push([field.value.trim(),false]);field.value='';render();field.focus()}
 render()
}
let pick=-1,index=0
const menu=$('select')
pages.forEach(([name],i)=>menu.add(new Option((i+1)+' · '+name,i)))
function display(){
 index=Math.max(0,Math.min(pages.length-1,parseInt(location.hash.slice(1))||0))
 let [name,heading,tag,title,body]=pages[index]
 menu.value=index;$('output').textContent=(index+1)+' / '+pages.length
 $('progress').max=pages.length;$('progress').value=index+1
 $('h1').textContent=heading;$('header p').textContent=index?tag:'Fra Benjamin'
 $('article').innerHTML='<div class="tag">'+tag+'</div><h2>'+title+'</h2>'+body
 $('#back').disabled=!index;$('#next').textContent=index===pages.length-1?'Til starten ↺':(index?'Neste · '+pages[index+1][0]:'Start reisen')+' →'
 if($('#copy'))$('#copy').onclick=async function(){try{await navigator.clipboard.writeText($('textarea').value);this.textContent='Kopiert!'}catch{$('textarea').select();this.textContent='Velg Kopier'}}
 const advice=['ChatGPT Plus hvis du trenger grundige undersøkelser. Go holder ofte hvis du bare vil sende flere bilder.','Claude Pro hvis gratisgrensen stopper deg midt i arbeidet. Prøv Artifacts gratis først.','Google AI Pro for Dokumenter og Regneark. For Gmail alene ville jeg prøvd Plus.','Microsoft 365 Personal. Se først om du har det fra før.']
 document.querySelectorAll('[name=pick]').forEach((el,i)=>{el.onchange=()=>{pick=i;$('#result').textContent=advice[i]};if(i===pick){el.checked=true;el.onchange()}})
 if($('#choice'))$('#choice').textContent=pick<0?'Vi velger abonnement sammen.':advice[pick]
 if($('#demo')){
 shopping()
 $('#save').onclick=()=>{
 const content='<!doctype html><html lang="nb"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Handlelista</title><style>'+$('style').textContent+'body{max-width:560px;margin:auto;padding:15px}</style>'+$('#demo').outerHTML+'<script>('+shopping.toString()+')()</script></html>'
 let a=document.createElement('a');a.download='Handleliste.html';a.href=URL.createObjectURL(new Blob([content],{type:'text/html'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }}
 window.scrollTo(0,0)
}
menu.onchange=()=>location.hash=menu.value
$('#back').onclick=()=>location.hash=index-1
$('#next').onclick=()=>location.hash=(index+1)%pages.length
addEventListener('hashchange',display);display()
