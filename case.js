const people=[
{
 name:'Chet', product:'ChatGPT', company:'OpenAI', url:'https://chatgpt.com/pricing/',
 intro:'ChatGPT is a general-purpose AI assistant. You can talk to it, show it a photo or give it a document. In one app you can plan a dinner, make sense of a spreadsheet or turn an idea into a small program.',
 plans:{'ChatGPT Go':'For everyday chats, file uploads and images when the free limits get in your way. OpenAI says this plan may show ads.','ChatGPT Plus':'For stronger models, more Deep Research and expanded access to Codex. No ads.'},
 topics:[
 ['When would I turn up thinking in ChatGPT?', 'When the question has several conditions that pull against each other. Rewriting a text message needs no extra thinking. Comparing three mobile plans for a whole family might. On Free and Go, choose Think for one message. On Plus, you can pick a higher thinking level or a stronger model.'],
 ['ChatGPT Search or Deep Research?', 'For one current fact, like opening hours, I’d use Search. For a report that compares many sources, such as which heat pump suits an old house, I’d use <a href="https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt" target="_blank" rel="noopener">Deep Research</a>. It takes longer. You can point it to websites you trust and add your own files.'],
 ['When would I switch from ChatGPT to Codex?', 'When the work lives in a real project with many files. For a question about a few lines of code, the chat is enough. Codex can open the project, change several files and run its tests. If you never plan to build software, you can happily ignore it.'],
 ['Would you pay for Go or Plus?', 'I’d consider Go if ordinary chats, uploads and images are where I hit the limits. I’d choose Plus for stronger models, more Deep Research or regular use of Codex. Free and Go may show ads, and Plus doesn’t. If the free plan does what you need, keep it.']
 ]
},
{
 name:'Claude',product:'Claude',company:'Anthropic',url:'https://claude.com/pricing',
 intro:'Claude is Anthropic’s AI assistant. Two features are worth knowing. Artifacts let you see and try what you’re making, and Claude Code works directly in a software project.',
 plans:{'Claude Pro':'For regular use of Claude, with more use than Free, the Opus models and Claude Code.'},
 topics:[
 ['What is an Artifact?', 'It’s a separate view for something Claude has made, such as a document, a diagram or a small web page. Ask for a packing list for a cabin weekend, and you can get one with boxes to tick. You try it while the chat stays beside it, and say what to change. Before you rely on it, check whether it saves your ticks.'],
 ['Claude Code or an Artifact?', 'For a scorekeeper I want to try right away, I’d ask for an Artifact. To add that scorekeeper to a website I already run, I’d use Claude Code, because it can work with the files that are there. Claude Code comes with Pro, not with the free plan.'],
 ['When is Opus worth using over Sonnet?', 'When Sonnet has had a fair try and the problem is still tangled. Sonnet is fine for tidying up a letter. For a budget where loan, tax and rent all affect each other, I’d try Opus. Give both the same task and see which one finds something you can check. Opus needs a paid plan.'],
 ['What would make you pick Fable?', 'A long job with several parts, such as reading ten years of minutes from a housing association, finding every decision and building a searchable overview. For one small task I’d choose Sonnet. Fable isn’t part of the normal use in Claude Pro. At the moment you pay extra for it with usage credits.']
 ]
},
{
 name:'Gem',product:'Gemini',company:'Google',url:'https://one.google.com/about/google-ai-plans/',
 intro:'Gemini is Google’s name for both its AI assistant and its family of models. It can connect to Google services such as Gmail and Drive, which is handy if your emails and documents already live there.',
 plans:{'Google AI Plus':'For more Gemini use, help inside Gmail and more storage. Google lists help inside Docs and Sheets under Pro.','Google AI Pro':'For higher limits, Gemini inside Docs, Sheets and Drive, and much more storage.'},
 topics:[
 ['Can Gemini see everything in my account?', 'Not automatically. It depends on which apps are connected, your settings and the feature you use. Even with access, it can pick the wrong version of a file. If you ask when the plumber is coming, check that the answer comes from the latest email.'],
 ['What does Gemini Deep Research add to Gmail?', 'It can put your own mail and the web in the same report. In <a href="https://support.google.com/gemini/answer/15719111" target="_blank" rel="noopener">Gemini Deep Research</a>, open Sources and choose Gmail or Drive. Google Workspace has to be connected first. I’d use it to compare the insurance offer in my inbox with the terms on the company’s website.'],
 ['Gemini or Gemma for offline use?', 'Gemma. The Gemini app relies on Google’s servers. Gemma is a separate family of models from Google that you can download and run in a local app, even on a laptop without internet. You don’t need a Gemini subscription for that.'],
 ['Is Google AI Pro the same as Gemini Pro?', 'No. Google AI Pro is a subscription with several models, higher limits and storage. Gemini Pro is a model name from before Gemini 4. When you compare plans, look at what you can do with them, and don’t buy on the word Pro alone.']
 ]
},
{
 name:'Cooper',product:'Microsoft Copilot',company:'Microsoft',url:'https://www.microsoft.com/en-us/microsoft-365/buy/compare-all-microsoft-365-products',
 intro:'Microsoft Copilot is an AI assistant you can chat with. With the right Microsoft 365 plan, it also works inside apps like Word and Excel. That’s handy when the document is already open.',
 plans:{'Microsoft 365 Personal':'For one person who uses Word, Excel and the other Microsoft 365 apps and wants Copilot inside them.'},
 topics:[
 ['What can it do in Excel?', 'It can suggest formulas and explain what a table shows. In a household budget, you could ask which costs grew most since last year. The sums can be right and the answer still wrong if the formula misses a row, so check which cells it used.'],
 ['What does Copilot add inside Word?', 'It can start from something you already have. With <a href="https://support.microsoft.com/en-us/word/copilot/start-from-exist" target="_blank" rel="noopener">Copilot in Word</a>, last year’s notice for an annual meeting can become this year’s, with the same layout. I’d use it when the finished document has to look like the old one. Then I’d check every date and name.'],
 ['Is GitHub Copilot the same thing?', 'No. GitHub Copilot helps people write and review software. Microsoft Copilot is for chat, documents and everyday work. They share a name, but don’t count on one subscription giving you the other. If you want help with Word, you don’t need GitHub Copilot.'],
 ['Does Microsoft 365 Personal include the Excel model picker?', 'No. Microsoft says you need Microsoft 365 Premium or a commercial Copilot subscription to switch models in Excel. Personal does include Copilot in Excel. You just don’t choose between GPT and Claude yourself. For most household spreadsheets, I wouldn’t pay more for that.']
 ]
}
,
{
 name:'Ollie',product:'Open models',company:'Local AI',plans:{},
 intro:'You can download a language model and run it on your own computer. Qwen and Gemma are two model families you can download. LM Studio and Ollama are apps that run them.',
 links:[['LM Studio downloads','https://lmstudio.ai/docs/app/basics/download-model'],['Ollama · Qwen3.5 4B','https://ollama.com/library/qwen3.5:4b'],['Qwen model card','https://huggingface.co/Qwen/Qwen3.5-4B'],['Gemma model card','https://huggingface.co/google/gemma-4-E4B-it'],['Open Source AI Definition','https://opensource.org/ai/open-source-ai-definition']],
 topics:[
 ['Qwen3.5 4B or Gemma 4 E4B?', 'Both are small models that can read text and pictures, and both use the generous Apache 2.0 licence. I’d start with Qwen3.5 4B because it’s the smaller download: about 3 to 4 GB in Ollama, against 6 to 7 GB. If you have room, give both the same letter and keep the one that answers better.'],
 ['How can I try one on my computer?', 'The easy way is LM Studio. Install it, open Discover, search for Qwen3.5 4B and choose a version that fits your computer. Download it and pick it in Chat. If you prefer typing commands, install Ollama and enter <code>ollama run qwen3.5:4b</code>. The first run downloads the model. You only need one of the two apps.'],
 ['What do 4B and Q4 mean?', '4B means about four billion learned numbers. Q4 means most of them are stored with about four bits each. Like a compressed photo, it takes less space and can lose some detail. Four billion numbers at four bits is about 2 GB. Extra parts and your conversation need room on top. In E4B, the E means “effective”, and the file is larger than 4B suggests.'],
 ['Can it work offline?', 'Yes. Once the model is downloaded, you can chat with it in LM Studio without internet, for example on a flight. There’s no charge per message, only your own electricity. A small model knows less than the big online ones, so don’t use it as an encyclopedia. If you turn on web search or cloud models, your text can leave the computer.']
 ]
},
{
 name:'Rou',product:'OpenRouter',company:'Hosted AI',plans:{},
 intro:'OpenRouter lets you use models from many companies through one account. It’s a bit like a travel agent: you ask in one place, and someone else runs the train. You can try a model without installing it or subscribing to its maker’s app.',
 links:[['OpenRouter Chat','https://openrouter.ai/chat'],['Model catalogue and prices','https://openrouter.ai/models'],['API quickstart','https://openrouter.ai/docs/quickstart'],['Data collection and privacy','https://openrouter.ai/docs/guides/privacy/data-collection']],
 topics:[
 ['How do I try different models?', 'Open OpenRouter Chat from the links below and choose two models. You can send both the same message and read the answers side by side. Some models are free with a daily limit. Others use credit you pay in advance, so check the price first. Try a real task, like summing up a long article, and see which one admits that something is missing.'],
 ['Why does OpenRouter list several providers for one model?', 'One company makes the model, but several can run it on their servers. The price, speed and privacy rules can differ. OpenRouter normally picks a provider for you. If you care where your text goes, look at the providers before you start.'],
 ['What happens if an OpenRouter provider is down?', 'It normally tries another provider with the same model, so you may not notice. A program can also be set up with a list of backup models, and then a different model may answer. If you’re comparing models, check which one replied. The <a href="https://openrouter.ai/docs/faq" target="_blank" rel="noopener">OpenRouter FAQ</a> explains the details.'],
 ['Who receives my messages?', 'OpenRouter, and the provider that runs the model. OpenRouter says it doesn’t normally store your messages unless you allow it, but each provider has its own rules. Check the privacy settings in your account. Even with an open model, your text leaves your computer, so keep private papers out of it.']
 ]
}
]
const lineups=[
 ['Luna, Terra, Sol or Astra?', 'OpenAI', 'https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt',
 'On Free and Go, ordinary chats use Luna. With Plus, I’d start with Sol for anything that takes a few steps. A thinking setting gives a model more time to reason, and you can often change that without changing the model.',
 ['Luna','Quick, everyday questions, like explaining a word in a letter.'],
 ['Terra','General everyday work. You may not see this one in an ordinary chat.'],
 ['Sol','Questions with several steps, like comparing three offers with different conditions. GPT-6.2 Sol is one example.'],
 ['Astra','Demanding projects, like analysing several long reports. In GPT-6.3 Astra, 6.3 is the version and Astra is the model.']],
 ['Haiku, Sonnet, Opus or Fable?', 'Anthropic', 'https://platform.claude.com/docs/en/about-claude/models/choosing-a-model',
 'I’d start with Sonnet for ordinary tasks. The question is how much of the job the model has to figure out on its own. For developers, Anthropic suggests starting with Opus.',
 ['Haiku 5.5','Fast, simple work in large amounts. Sort hundreds of messages by topic, or pull the dates out of a pile of invoices.'],
 ['Sonnet 5.6','A clear task. Rewrite a letter, explain a table or add a search box to a web page.'],
 ['Opus 5.6','A harder job with many connected parts, like planning a renovation where budget, order and deadlines affect each other. Needs a paid plan.'],
 ['Fable 5.2','Long, open-ended work, like researching a problem, building a solution and reporting the evidence. Its lower version number doesn’t make it a smaller model. On Pro it costs extra.']],
 ['Flash, Helium, Neon or Carbon?', 'Google', 'https://aistudio.google.com/docs/models',
 'Flash and Pro are names from the Gemini 3 models, and you may still see them. The newest models are named after chemical elements. Google’s plan page currently puts Helium in AI Plus, adds Neon in AI Pro and Carbon in the more expensive Ultra plan.',
 ['Helium','Fast and efficient. My pick for everyday questions and for many similar jobs, like reading details from a stack of forms.'],
 ['Neon','A balance of speed and strength for bigger tasks, such as working through a long report or building a small app.'],
 ['Carbon','The strongest at reasoning. For hard problems that mix diagrams, text and code.'],
 ['Live','Made for spoken conversation and video as it happens. It has a different purpose from the other three.']],
 ['Why can Copilot offer GPT and Claude?', 'Microsoft', 'https://support.microsoft.com/en-us/excel/copilot/frequently-asked-questions-about-copilot-in-excel',
 'Copilot is the app, and models from different companies can do the work inside it. It’s a bit like one shop selling several brands. In Excel, some accounts can choose which model to use.',
 ['Auto','I’d leave this on. Copilot chooses the model for you.'],
 ['GPT and Claude','The same model families you know from OpenAI and Anthropic. Excel gives them your workbook and the tools to edit it.'],
 ['Access','You need Microsoft 365 Premium or a commercial Copilot subscription to choose. The Personal gift option has Copilot in Excel, but not this choice.']]
]
const modelSource=([,company,url])=>`<a href="${url}" target="_blank" rel="noopener">${company} model guide ↗</a>`
// Every maker's model names come right after the first four questions, and are asked first.
const lineupAt=4
lineups.forEach((entry,i)=>{
 const [question,,,intro,...rows]=entry
 people[i].topics.push([question,intro+'</p>'+rows.map(([name,text])=>`<p><b>${name}</b><br>${text}</p>`).join('')+'<p>'+modelSource(entry)])
})
people[1].intro+=' Its models are called Haiku, Sonnet, Opus and Fable, and each has different strengths.'
people[0].topics.push(
 ['What are the equivalents of Haiku and Opus?', 'Start with the job. These are my own starting points, not an exact ranking, and your app may show only some of them.</p><p><b>Sort 500 short messages</b><br>Claude Haiku or Gemini Helium. For a quick question in ChatGPT, Luna.</p><p><b>Build a small app</b><br>Claude Sonnet, GPT Sol or Gemini Neon. See whether the result passes a simple test before you move up.</p><p><b>Solve a problem with many connected parts</b><br>Claude Opus, GPT Astra or Gemini Carbon. Here I’d also allow more thinking time.</p><p><b>Research, build and evaluate a whole project</b><br>Claude Fable is made for long jobs like this. There’s no neat one-to-one match between companies.</p><p>'+lineups.slice(0,3).map(modelSource).join('<br>')],
 ['Is the biggest number always best?', 'No. The number is a version, a bit like the year of a car, and it mostly helps you compare within one model line. Claude Sonnet 5.6 has a higher number than Claude Fable 5.2, but Fable is built for harder jobs. The names mix different things too. ChatGPT Plus is a subscription, GPT-6.3 Astra is a model and a thinking level is a setting. Your plan decides which ones you can choose.']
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

 if(level===3&&i<lineups.length)order.unshift(...order.splice(lineupAt,1))
 const questions=order.map(j=>j===n?'':`<button data-topic="${j}" class="wide ${read[key+j]?'read':''}">${read[key+j]?'✓ ':''}${v.topics[j][0]}</button>`).join('')
 const options=level!==3?'':`<details><summary>${v.links?"Try it and learn more":"Subscription options"}</summary>${Object.entries(v.plans).map(([plan,text])=>'<p><b>'+plan+'</b><br>'+text+'</p>').join('')}${link(v)}</details>`
 panel(`<canvas id="portrait" width="31" height="36"></canvas><div class="person">${v.product}<small>${v.name} · ${v.company}</small></div>
 ${n===null?'<p>'+v.intro+'</p>'+(window.Memory?.neighbour(level-1,i)||'')+(level===3?'<blockquote>'+verdicts[i]+'</blockquote>':''):'<h2>'+v.topics[n][0]+'</h2><p>'+v.topics[n][1]+'</p>'}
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
