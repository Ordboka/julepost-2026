const names=['The Snow Globe','The Toy Railway','The Christmas Flight']
const back=n=>location.assign('index.html?page='+(1+2*n))
$('#map').onclick=()=>back(level)
window.finishLevel=()=>{if(seen.size===6)back(level+1)}
const original=window.info
const rail=level===2
window.info=()=>{
 original()
 $('section small').textContent='✦  CHAPTER '+['I','II','III'][level-1]+'   /   '+levelTitle()
 $('h1').textContent=names[level-1]
 $('#story').textContent=['Shake the snow, then tap a cabin to meet the people inside.','Ride the night train across the viaduct. Stop at a station to discover a practical use for AI.','Follow the sleigh around Earth. Each stop brings a local Christmas tradition and a guide to one AI tool.'][level-1]
 $('#hint').textContent=seen.size===6?'Return to the book to turn the page.':['Find the letter near the snowman.','Tap a station or ride aboard the engine.','Drag the globe or choose a city to visit.'][level-1]
 $('#next').textContent=seen.size===6?(level===3?'Unwrap gift →':'Next chapter →'):['Next cabin →','Next stop →','Next city →'][level-1]
 if(level===3){
  $('header strong').textContent='Deliveries'
  document.querySelectorAll('#people button').forEach((el,i)=>{
   el.lastChild.firstChild.textContent=stops[i].city+(seen.has(i)?' ✓':'')
   el.querySelector('span').textContent=people[i].product
  })
 }
 window.snowGlobe?.sync()
}
info()
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
if(level===1)await import('./globe3d.js')
else{
 $('#globe').setAttribute('aria-label',names[level-1]+'. Drag to rotate, tap to explore or use the guide list.')
 $('#home').title='Reset view';$('#home span').textContent='Reset'
 $('#shake').textContent=rail?'Ride':'Fly'
 $('#shake').title=rail?'Ride the train':'Fly the Christmas route'
 $('#nogl').textContent='3D is unavailable. Choose a guide from the list.'
 document.body.classList.add(rail?'rail':'sky')
 try{await import(rail?'./worlds.js':'./sleigh.js')}catch(error){console.error(error);$('#nogl').hidden=false;$('#veil').classList.add('gone')}
}
