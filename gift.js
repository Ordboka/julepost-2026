const tryIt=`<small>ET LITE FORSØK</small><h2>Gi tre stykker samme jobb</h2>
<p>ChatGPT fra OpenAI bruker modeller i GPT-familien. Hos Anthropic heter både assistenten og modellfamilien Claude. Google bruker navnet Gemini på begge deler.</p>
<p>Prøv denne bestillingen i to av dem. Du kan skrive om alt i feltet.</p>
<textarea aria-label="Bestilling">Lag en modelljernbane i én HTML-fil. Toget skal stoppe på en stasjon med mitt navn. Spør meg hva stasjonen skal hete før du starter. Vis meg deretter hvordan jeg får toget til å kjøre på PC-en min, ett steg om gangen.</textarea>
<button id="copy">Kopier</button><br>
<a target="_blank" href="https://chatgpt.com/">ChatGPT ↗</a><a target="_blank" href="https://claude.ai/">Claude ↗</a><a target="_blank" href="https://gemini.google.com/">Gemini ↗</a>
<p>Ventet den faktisk på navnet? Fikk du i gang toget? Be den så om å legge til en planovergang. Virker det gamle fortsatt?</p>
<p>Det er sånn jeg ville valgt abonnement. Vi sjekker pris og bruksgrenser sammen.</p>`
function openPage(n){
 $('article').innerHTML=n===1?tryIt:`<small>FRA IDÉ TIL JERNBANE</small><h2>På verkstedet</h2>
 <p>Hele toget er tegnet med små firkanter. Her er fargen på vognene. Trykk på fargeprøven, velg en ny farge og se hva som skjer.</p>
 <label><input type="color" value="${red}" style="width:56px" aria-label="Togfarge"><code>red = '${red}'</code></label><button id="look">Se på toget</button>
 <p>Dette endrer bare din utgave frem til du laster siden på nytt.</p>
 ${guide.map(g=>`<details><summary>${g.title}</summary>${g.body}<aside>${g.example}</aside></details>`).join('')}
 <a href="https://github.com/Ordboka/julepost-2026/blob/main/winter.js" target="_blank">Se koden som tegner toget ↗</a>`
 if(n===1)$('#copy').onclick=async function(){let t=$('textarea');try{await navigator.clipboard.writeText(t.value);this.textContent='Kopiert!'}catch{t.select();this.textContent='Velg Kopier'}}
 if(n===2){
 $('article input').oninput=function(){red=this.value;$('code').textContent="red = '"+red+"'";if(paused)draw(last)}
 $('#look').onclick=()=>box.close()}
 if(!box.open)box.showModal()
 box.scrollTop=0
}
$('#work').onclick=()=>openPage(2)
document.querySelectorAll('nav button').forEach((b,i)=>{if(i)b.onclick=()=>openPage(i)})
