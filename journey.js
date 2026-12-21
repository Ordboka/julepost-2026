const names=['The Snow Globe','The Toy Railway','The Star Atlas']
const back=n=>location.assign('index.html?page='+(1+2*n))
$('#map').onclick=()=>back(level)
window.finishLevel=()=>{if(seen.size===6)back(level+1)}
const original=window.info
const rail=level===2
window.info=()=>{
 original()
 $('section small').textContent='✦  CHAPTER '+['I','II','III'][level-1]+'   /   '+levelTitle()
 $('h1').textContent=names[level-1]
 $('#story').textContent=['Shake the snow, then tap a cabin to meet the people inside.','Each parcel holds a practical AI project. Tap one to unpack it, or wind the engine to bring the next one around.','Choose a planet to meet its guide. Discover where each AI shines and where another tool might serve you better.'][level-1]
 $('#hint').textContent=seen.size===6?'Return to the book to turn the page.':['Find the letter near the snowman.','Drag to turn the railway. Look for a letter in the snow.','Trace the constellation by visiting each planet.'][level-1]
 $('#next').textContent=seen.size===6?(level===3?'Unwrap gift →':'Next chapter →'):['Next cabin →','Next parcel →','Next planet →'][level-1]
 window.snowGlobe?.sync()
}
info()
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
if(level===1)await import('./globe3d.js')
else{
 $('#globe').setAttribute('aria-label',names[level-1]+'. Drag to rotate, tap to explore or use the guide list.')
 $('#home').title='Reset view';$('#home span').textContent='Reset'
 $('#shake').textContent=rail?'Wind ↻':'Spin ↻'
 $('#shake').title=rail?'Wind the engine':'Spin the planets'
 $('#nogl').textContent='3D is unavailable. Choose a guide from the list.'
 document.body.classList.add(rail?'rail':'sky')
 try{await import('./worlds.js')}catch(error){console.error(error);$('#nogl').hidden=false;$('#veil').classList.add('gone')}
}
