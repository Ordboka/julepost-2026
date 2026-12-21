const people=[
{
 name:'Chet', product:'ChatGPT', company:'OpenAI', url:'https://chatgpt.com/pricing/',
 intro:'ChatGPT is a general-purpose AI assistant. You can use the same conversation to compare documents, analyse a spreadsheet or turn an idea into a working program.',
 plans:{'ChatGPT Go':'For everyday conversations and file uploads when the free limits get in your way.','ChatGPT Plus':'For more involved research and coding, including expanded access to Codex.'},
 topics:[
 ['When would I turn up thinking in ChatGPT?', 'For a simple rewrite I’d stay on Instant. If a comparison has several conflicting conditions, I’d give Sol more reasoning time before changing models. For a bug spread across an entire project, I’d try Astra. The picker can change both model and effort, so check both labels.'],
 ['ChatGPT Search or Deep Research?', 'For a single current fact I’d use Search. For a report comparing several sources I’d use <a href="https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt" target="_blank" rel="noopener">Deep Research</a>. It can work from selected sites and uploaded files. That matters if you want the comparison based on actual supplier documents.'],
 ['When would I switch from ChatGPT to Codex?', 'For understanding a function, a pasted snippet in ChatGPT may be enough. I’d use Codex when the change belongs in a real project. With project access it can trace references, edit related files and run the project’s tests.'],
 ['Would you pay for Go or Plus?', 'I’d consider Go if everyday chats and file uploads are where I keep hitting limits. I’d choose Plus for frequent Codex sessions or deeper research. If the free plan handles your work, I’d keep it. Check the plan comparison below for current access.']
 ]
},
{
 name:'Claude',product:'Claude',company:'Anthropic',url:'https://claude.com/pricing/',
 intro:'Claude is Anthropic’s AI assistant. Two features worth knowing about are Artifacts, where you can see what you’re making, and Claude Code, which can work directly in a software project.',
 plans:{'Claude Pro':'For regular use of Claude and access to Claude Code for work on projects.'},
 topics:[
 ['What is an Artifact?', 'It’s a separate view for something Claude has made, such as a document, diagram or interactive web page. A scorekeeper, for example, can have real buttons and a running total. You can try it while the conversation stays beside it. A working preview doesn’t automatically give you online storage or a public website.'],
 ['Claude Code or an Artifact?', 'For a scorekeeper I want to try immediately in Claude, I’d pick an Artifact. For adding that same scorekeeper to a website I already maintain, I’d use Claude Code. It can work with the existing files, project conventions and test commands.'],
 ['When is Opus worth using over Sonnet?', 'I’d give Sonnet a specific bug with clear steps to reproduce it. If the bug only happens when several parts of the system interact and the cause is unclear, I’d try Opus. I’d judge the switch by whether it finds a failing test that explains the problem.'],
 ['What would make you pick Fable?', 'I’d consider Fable for a long assignment with several deliverables, such as analysing customer feedback, investigating the code and producing a tested change plus a report. For one small change I’d choose Sonnet. Fable’s place in the model catalogue doesn’t guarantee access on Claude Pro.']
 ]
},
{
 name:'Gem',product:'Gemini',company:'Google',url:'https://one.google.com/about/google-ai-plans/',
 intro:'Gemini is the name Google uses for both its AI assistant and its model family. Its connection to apps such as Gmail and Docs is especially useful if your work already lives there.',
 plans:{'Google AI Plus':'For more Gemini use and work in supported Google apps.','Google AI Pro':'For heavier use, higher limits and more storage across Google services.'},
 topics:[
 ['Can Gemini see everything in my account?', 'Signing in doesn’t mean every file is part of every answer. Access depends on the account, connected services, settings and permissions. Even with access, the assistant might retrieve an older draft. The document name and date matter when several versions exist.'],
 ['What does Gemini Deep Research add to Gmail?', 'With Google Workspace connected, <a href="https://support.google.com/gemini/answer/15719111" target="_blank" rel="noopener">Gemini Deep Research</a> can draw on Gmail and Drive alongside web sources. I’d use it to compare a supplier’s public offer with the terms they actually emailed me.'],
 ['Gemini or Gemma for offline use?', 'Gemini is Google’s hosted assistant and model family. Gemma is a separate family with downloadable weights. I’d choose Gemini to work with Google services and a compatible Gemma model in a local app for a laptop without internet. A Gemini subscription isn’t required to run Gemma locally.'],
 ['Is Google AI Pro the same as Gemini Pro?', 'Google AI Pro is a subscription bundle. Gemini Pro is a name Google has used for models. A plan can cover several models and storage. I’d compare the apps and limits in the plan before paying for a familiar name.']
 ]
},
{
 name:'Cooper',product:'Microsoft Copilot',company:'Microsoft',url:'https://www.microsoft.com/en-us/microsoft-365/buy/compare-all-microsoft-365-products',
 intro:'Microsoft Copilot is an AI assistant. With a compatible Microsoft 365 plan, you can also use it inside apps like Word and Excel. That’s handy when the document or spreadsheet is already open.',
 plans:{'Microsoft 365 Personal':'For individual use of Microsoft 365 apps with Copilot, especially Word and Excel.'},
 topics:[
 ['What can it do in Excel?', 'Copilot can suggest formulas and help interpret patterns. A formula is especially useful for recurring work because it recalculates when the numbers change. The spreadsheet can do the arithmetic perfectly and still give a misleading result if the formula leaves out a row.'],
 ['What does Copilot add inside Word?', 'With <a href="https://support.microsoft.com/en-us/word/copilot/start-from-exist" target="_blank" rel="noopener">Copilot in Word</a>, an existing document can supply the layout and structure for a new draft. I’d choose it over a separate chat when the finished document has to follow an established template.'],
 ['Is GitHub Copilot the same thing?', 'GitHub Copilot is a separate coding product for working with software projects. Microsoft 365 Copilot focuses on productivity apps and documents. The shared name doesn’t mean that a subscription to one automatically includes the other.'],
 ['Does Microsoft 365 Personal include the Excel model picker?', 'I wouldn’t choose Personal for that feature. Microsoft lists a commercial Copilot subscription or Microsoft 365 Premium for switching models in Excel. Having Copilot in Excel and being able to select Claude or GPT yourself are separate benefits.']
 ]
}
,
{
 name:'Ollie',product:'Open models',company:'Local AI',plans:{},
 intro:'You can download a language model and run it on your own computer. Qwen and Gemma are two model families with downloadable versions. LM Studio and Ollama are apps that run those models.',
 links:[['LM Studio downloads','https://lmstudio.ai/docs/app/basics/download-model'],['Ollama · Qwen3 4B','https://ollama.com/library/qwen3:4b'],['Qwen model card','https://huggingface.co/Qwen/Qwen3-4B'],['Gemma model card','https://huggingface.co/google/gemma-3-4b-it'],['Open Source AI Definition','https://opensource.org/ai/open-source-ai-definition']],
 topics:[
 ['Qwen3 4B or Gemma 3 4B?', 'For a first text chat I’d try Qwen3 4B with the Ollama command below. To ask questions about a photo I’d try Gemma 3 4B in an app with image support. Both say 4B, but the model cards describe different inputs and licences.'],
 ['How can I try one on my computer?', 'For a graphical interface, install LM Studio, open Discover and look for a small chat model such as Qwen3 4B. Pick a version that fits your computer, download it and select it in Chat. If you prefer a terminal, install Ollama and enter <code>ollama run qwen3:4b</code>. The first run downloads the model. You only need one of these apps.'],
 ['What do 4B and Q4 mean?', '4B means roughly four billion learned parameters. Q4 describes a compressed version that stores many of those values using about four bits each. That saves memory and can reduce accuracy. Four billion values at four bits each take about 2 GB before overhead. The app and the conversation need extra memory too.'],
 ['Can it work offline?', 'Yes. After the download, LM Studio can run a local chat without internet access. There’s no charge per message for that local computation. Your computer supplies the memory, processing power and electricity. Cloud models, web searches and external tools may still send data out if you enable them.']
 ]
},
{
 name:'Rou',product:'OpenRouter',company:'Hosted AI',plans:{},
 intro:'OpenRouter gives you access to models from many developers through one service. You can try a downloadable model on someone else’s hardware, or compare it with a commercial model without installing either one.',
 links:[['OpenRouter Chat','https://openrouter.ai/chat'],['Model catalogue and prices','https://openrouter.ai/models'],['API quickstart','https://openrouter.ai/docs/quickstart'],['Data collection and privacy','https://openrouter.ai/docs/guides/privacy/data-collection']],
 topics:[
 ['How do I try different models?', 'Open OpenRouter Chat from the links below, sign in and pick a model. Check the price first. For a useful comparison, give two models the same short document in separate chats and ask which decisions are still open. Compare their answers with the original. A model that admits something is missing can be more useful than one that fills every gap.'],
 ['Why does OpenRouter list several providers for one model?', 'A developer releases the model, while different companies can run it on their servers. OpenRouter can route requests among those providers. I’d check the specific endpoints for price, response time and data policy before choosing.'],
 ['What happens if an OpenRouter provider is down?', 'Depending on the routing settings, OpenRouter can try another provider serving the same model. A model fallback can instead move to a different model. For a fair comparison, I’d check which model actually answered. See the <a href="https://openrouter.ai/docs/faq" target="_blank" rel="noopener">routing FAQ</a>.'],
 ['Who receives my messages?', 'OpenRouter routes each request to a provider running the model. A model developer and the company running its servers can be different organisations. Logging and retention policies vary by provider. Even if the model has open weights, using it through a hosted service sends your input off your computer.']
 ]
}
]
const lineups=[
 ['Luna, Terra, Sol or Astra?', 'OpenAI', 'https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt',
 'I’d start with Sol for everyday work that takes a few steps. A thinking setting controls how much time a model can spend reasoning. You can sometimes change that without switching models.',
 ['Luna','Quick questions, like explaining a term.'],
 ['Terra','Everyday writing, summaries and interpreting a screenshot.'],
 ['Sol','Comparing three offers with different conditions. GPT-6.2 Sol is one example.'],
 ['Astra','Harder projects, like tracing a bug across several files. In GPT-6.3 Astra, 6.3 is the version.']],
 ['Haiku, Sonnet, Opus or Fable?', 'Anthropic', 'https://platform.claude.com/docs/en/about-claude/models/choosing-a-model',
 'I’d start with Sonnet for coding. The important distinction is how much of the job the model has to figure out on its own.',
 ['Haiku 5.5','Fast, repetitive work. Sort hundreds of messages by topic or pull dates out of invoices.'],
 ['Sonnet 5.5','A clearly defined change. Add a search box to an existing page and test it.'],
 ['Opus 5.5','A change that affects the whole project. Redesign how search works across several apps without breaking existing features.'],
 ['Fable 5.2','A long, open-ended assignment. Investigate why customers can’t find products, compare options, build a prototype and report the evidence. The smaller version number doesn’t make it a lower tier.']],
 ['Flash, Helium, Neon or Carbon?', 'Google', 'https://ai.google.dev/gemini-api/docs/models',
 'You may recognise Flash-Lite for cheap, repeated tasks, Flash for quick general work and Pro for harder reasoning. Google’s Gemini 4 catalogue uses a new set of names. I’d start with Neon for a coding project.',
 ['Helium','Efficient for many similar requests, like extracting details from a stack of forms.'],
 ['Neon','A balance of speed and capability for demanding work, such as adding a feature and checking its tests.'],
 ['Carbon','My pick for a tricky failure that requires reasoning across a diagram, logs and source code.'],
 ['Live','Designed for real-time audio. It serves a different purpose from the text models.']],
 ['Why can Copilot offer GPT and Claude?', 'Microsoft', 'https://support.microsoft.com/en-us/excel/copilot/frequently-asked-questions-about-copilot-in-excel',
 'Copilot is the app experience. In Excel, eligible accounts can use models from different developers to edit a workbook.',
 ['Auto','I’d leave this on for ordinary edits. Copilot chooses the model.'],
 ['GPT and Claude','These are the same families you hear about from OpenAI and Anthropic. Excel supplies the workbook tools and context.'],
 ['Access','Microsoft lists a commercial Copilot subscription or Microsoft 365 Premium for the Excel model switcher. Don’t assume the Personal gift option includes that switcher.']]
]
const modelSource=([,company,url])=>`<a href="${url}" target="_blank" rel="noopener">${company} model guide ↗</a>`
lineups.forEach((entry,i)=>{
 const [question,,,intro,...rows]=entry
 people[i].topics.push([question,intro+'</p>'+rows.map(([name,text])=>`<p><b>${name}</b> — ${text}</p>`).join('')+'<p>'+modelSource(entry)])
})
people[1].intro+=' Haiku, Sonnet, Opus and Fable each have different strengths.'
people[0].topics.push(
 ['What are the equivalents of Haiku and Opus?', 'Compare the job first. These are my starting picks, not an exact ranking. Your app may show only some of these models.</p><p><b>Sort 500 short messages</b><br>Claude Haiku or Gemini Helium. For a quick question in ChatGPT, try Luna.</p><p><b>Build a small app</b><br>Claude Sonnet, GPT Sol or Gemini Neon. I’d start here and see whether the result passes a simple test.</p><p><b>Find a bug across several files</b><br>Claude Opus, GPT Astra or Gemini Carbon. This is where I’d allow more reasoning time.</p><p><b>Research, build and evaluate a whole project</b><br>Claude Fable is aimed at long assignments like this. There’s no clean one-to-one match across providers.</p><p>'+lineups.slice(0,3).map(modelSource).join('<br>')],
 ['Is the biggest number always best?', 'No. In Claude Fable 5.2 and Claude Sonnet 5.5, the numbers track releases within different model lines. Sonnet’s higher number doesn’t tell you which handles a harder job. Likewise, ChatGPT Plus is a subscription, GPT-6.3 Astra is a model and a thinking level is a setting. The plan affects which choices appear.']
)
let read={}
try{read=JSON.parse(localStorage.threeLevelQuestions)||{}}catch{}
const roster=()=>[instructors,workshop,people][level-1]
const levelTitle=()=>['AI Foundations','Working with AI','Choosing an AI'][level-1]
function portrait(canvas,i){
 pen=canvas.getContext('2d');person(15,34,i);pen=ctx
}
function nextStop(){
 if(modal.open)closeBox()
 visit(seen.size===6?6:roster().findIndex((_,i)=>!seen.has(i)))
}
function changeLevel(n){
 if(n<1||n>3||progress.slice(0,n-1).some(group=>group.size<6))return
 level=n;seen=progress[n-1];px=216;py=287;route=[];target=-1;held=-1
 landscape();save();closeBox();ding(523,659,784,1047)
}
function finishLevel(){
 if(seen.size!==6)return
 if(level===3)return gift()
 const next=level+1
 const preview=level===1?'Meet six people who use AI for coding, research, documents and everyday decisions.':'Compare the models and tools, then choose your Christmas gift.'
 panel('<h2>Level '+level+' complete!</h2><p>'+preview+'</p>',[['Stay here',closeBox],['Start Level '+next+' →',()=>changeLevel(next)]])
}
function info(){
 $('section small').textContent='✦  CHRISTMAS VILLAGE   /   LEVEL '+level+' OF 3'
 $('h1').innerHTML=['AI <i>Foundations</i>','Working <i>with AI</i>','Choosing <i>an AI</i>'][level-1]
 $('#story').textContent=['Merry Christmas, Dad! Meet six instructors to learn how AI works. Then explore what you can do with it and choose a model in Level 3.','How much programming do you need to know? When can you trust a report? Explore six practical topics before choosing a tool.','Compare six ways to use AI. Each guide explains when they’d choose their option and when they’d look elsewhere. Meet all six to unlock your gift.'][level-1]
 $('header strong').textContent=level===1?'Instructors':'Guides'
 $('#score').textContent=seen.size+' / 6'
 $('#hint').textContent=seen.size===6?(level<3?'Level '+(level+1)+' unlocked! Return to the tree.':choice?'Your choice: '+choice+'. Let Benjamin know!':'Your present is under the tree.'):'Tap a cabin or choose a destination to walk there.'
 $('#next').textContent=seen.size===6?(level<3?'To Level '+(level+1)+' →':'To the gift →'):'Next stop →'
 $('#people').innerHTML=roster().map((v,i)=>`<button class="${seen.has(i)?'done':''}"><canvas width="31" height="36"></canvas><div>${v.product} ${seen.has(i)?'✓':''}<span>${v.name}</span></div></button>`).join('')
 document.querySelectorAll('#people button').forEach((b,i)=>{portrait(b.firstChild,i);b.onclick=()=>visit(i)})
}
function talk(i,n=null){
 const v=roster()[i],key=level+'-'+i+'-'
 if(!seen.has(i)){
 seen.add(i);save();info();ding(523,659,784)
 if(seen.size===6)unlockedAt=last
 }
 if(n!==null){
 read[key+n]=true
 try{localStorage.threeLevelQuestions=JSON.stringify(read)}catch{}
 }
 const order=v.topics.map((_,j)=>j)

 if(level===3&&i<lineups.length)order.unshift(order.pop())
 const questions=order.map(j=>j===n?'':`<button data-topic="${j}" class="wide ${read[key+j]?'read':''}">${read[key+j]?'✓ ':''}${v.topics[j][0]}</button>`).join('')
 const options=level!==3?'':`<details><summary>${v.links?"Try it and learn more":"Subscription options"}</summary>${Object.entries(v.plans).map(([plan,text])=>'<p><b>'+plan+'</b><br>'+text+'</p>').join('')}${link(v)}</details>`
 panel(`<canvas id="portrait" width="31" height="36"></canvas><div class="person">${v.product}<small>${v.name} · ${v.company}</small></div>
 ${n===null?'<p>'+v.intro+'</p>'+(level===3?'<blockquote>'+verdicts[i]+'</blockquote>':''):'<h2>'+v.topics[n][0]+'</h2><p>'+v.topics[n][1]+'</p>'}
 ${questions}${options}`,
 [['Village',closeBox],n===null?[$('#next').textContent,nextStop]:['Overview',()=>talk(i)]])
 portrait($('#portrait'),i)
 document.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>talk(i,+b.dataset.topic))
}
function mapMenu(){
 const levels=[1,2,3].filter(n=>n!==level&&progress.slice(0,n-1).every(group=>group.size===6))
 const travel=levels.map(n=>'<button data-level="'+n+'">Visit Level '+n+'</button>').join(' ')
 panel('<h2>Level '+level+' · '+levelTitle()+'</h2><div class="destinations">'+[2,3,0,1,4,5].map(i=>'<button data-stop="'+i+'" class="'+(seen.has(i)?'read':'')+'">'+(seen.has(i)?'✓ ':'')+roster()[i].name+'<small>'+roster()[i].product+'</small></button>').join('')+'</div>'+travel,
 [['Close',closeBox],[$('#next').textContent,nextStop]])
 document.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>{closeBox();visit(+b.dataset.stop)})
 document.querySelectorAll("[data-level]").forEach(b=>b.onclick=()=>changeLevel(+b.dataset.level))
}
$('#next').onclick=nextStop
landscape()
function link(v){
 if(v.links)return v.links.map(([name,url])=>`<p><a href="${url}" target="_blank" rel="noopener">${name} ↗</a></p>`).join("")
 return `<a href="${v.url}" target="_blank" rel="noopener">Current plans and pricing at ${v.company} ↗</a>`
}
const offers=people.flatMap(v=>Object.keys(v.plans))
function gift(){
 if(seen.size!==6)return
 ding(523,784,1047)
 panel('<h2>Merry Christmas, Dad!</h2><p>I’m giving you an AI subscription and an evening together to set it up. Pick whichever one sounds most useful to you.</p><label for="pick">Your subscription</label><select id="pick">'+offers.map(s=>'<option>'+s+'</option>').join('')+'</select><div id="summary"></div>',[['Village',closeBox],['Choose gift',()=>{choice=$('#pick').value;save();info();ending()}]])
 const pick=$('#pick')
 pick.value=offers.includes(choice)?choice:'ChatGPT Plus'
 pick.onchange=()=>{
 const v=people.find(v=>v.plans[pick.value])
 $('#summary').innerHTML='<p>'+v.plans[pick.value]+'</p>'+link(v)
 }
 pick.onchange()
}
function ending(){
 panel('<h2>'+choice+'</h2><p>Tell Benjamin which subscription you chose. Nothing has been ordered or sent. We’ll set it up together.</p><p>Merry Christmas!<br>Benjamin</p>',[['Change gift',gift],['Village',closeBox]])
}
$('#map').onclick=mapMenu
info()
requestAnimationFrame(tick)
