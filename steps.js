// Keeps one clear way forward through a visit. The gold button always names the very next step,
// a conversation says what is optional, and a card that goes on below its edge shows it.
;(()=>{
const arrival=()=>$('#arrival')
let here=-1
// The guide standing in front of him, or -1 on the way between two of them.
const present=()=>{const a=arrival();return a&&!a.hidden&&/^(Meet|Talk)/.test(a.textContent)?here:-1}
function greet(button,i){
 const v=roster()[i];here=i
 button.textContent=seen.has(i)?'Talk to '+v.name+' again →':'Meet '+v.name+' · '+v.product+' →'
 refresh()
}
function label(){
 const i=present()
 if(i>=0&&!seen.has(i))return 'Meet '+roster()[i].name+' →'
 if(seen.size===6)return level===3?'Unwrap gift →':'Next chapter →'
 return seen.size?['Next cabin →','Next stop →','Next stop →'][level-1]:['Visit the first cabin →','Ride to the first stop →','Fly to the first stop →'][level-1]
}
function refresh(){
 const i=present(),a=arrival()
 if(i>=0&&seen.has(i)&&a.textContent.startsWith('Meet'))a.textContent='Talk to '+roster()[i].name+' again →'
 $('#next').textContent=label()
}
// On a phone the list of guides is a strip. Keep the one that matters now in view.
function strip(){
 const box=$('#people'),i=present(),k=i>=0?i:roster().findIndex((_,j)=>!seen.has(j)),b=box.children[k]
 if(b&&box.scrollWidth>box.clientWidth)box.scrollLeft=b.offsetLeft-box.offsetLeft-12
}
// Whoever he has walked up to comes first, also when he takes the guides in his own order.
const onward=nextStop
nextStop=()=>{const i=present();i>=0&&!seen.has(i)&&!modal.open?visit(i):onward()}
$('#next').onclick=nextStop
new MutationObserver(()=>{refresh();strip()}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']})
window.Steps={greet,refresh,strip}

// ---------- the conversation ----------
const talking=talk
talk=(i,n=null)=>{
 talking(i,n)
 const v=roster()[i],[first,last]=modal.querySelectorAll('.bar button')
 if(n!==null){
  first.textContent='Back to '+v.name;first.onclick=()=>talk(i)
  last.textContent=$('#next').textContent;last.onclick=nextStop
  return
 }
 first.textContent='Look around'
 const topics=[...modal.querySelectorAll('[data-topic]')],more=modal.querySelector('details'),start=topics[0]||more
 // The comparison is one more thing to ask, so it stands with the questions.
 const compare=modal.querySelector('.wide.read:not([data-topic])')
 if(compare){compare.classList.add('compare');topics.at(-1).after(compare)}
 if(topics.length>4){
  const rest=document.createElement('details');rest.className='rest';rest.innerHTML='<summary>More questions</summary>'
  topics[2].after(rest);rest.append(...topics.slice(3))
 }
 const ask=document.createElement('p');ask.className='ask';ask.textContent=topics.length?'Ask '+v.name+' something, if you like':'More from '+v.name+', if you like'
 start.before(ask)
}

// A tap on a guide in the world opens the card under his finger. The same tap must not press a button on it.
let pressed=null
addEventListener('pointerdown',e=>{pressed=e.target},true)
modal.addEventListener('click',e=>{if(e.detail&&pressed&&!modal.contains(pressed)){e.stopPropagation();e.preventDefault()}},true)

// ---------- more below ----------
const edge=()=>modal.classList.toggle('more',modal.open&&modal.scrollHeight-modal.scrollTop-modal.clientHeight>44)
let due=0
const soon=()=>{due||=requestAnimationFrame(()=>{due=0;edge()})}
modal.addEventListener('scroll',edge,{passive:true})
modal.addEventListener('toggle',soon,true)
new MutationObserver(soon).observe(modal,{childList:true,subtree:true})
addEventListener('resize',soon)
// The arrow is only a drawing, but a tap on it does what it says.
modal.addEventListener('click',e=>{if(e.target.matches('.bar')&&modal.classList.contains('more'))modal.scrollBy({top:modal.clientHeight*.6,behavior:reduce?'auto':'smooth'})})
})()
