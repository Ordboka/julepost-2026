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
 $('#story').textContent=['Shake the snow, then tap a cabin to meet the people inside.','Ride the night train across the viaduct. Step off at each station to explore and meet your guide.','Follow the sleigh around Earth. Look for familiar sights as you deliver presents and meet six guides.'][level-1]
 $('#hint').textContent=seen.size===6?['All six met! The toy railway is open. Go on when you like, or stay and look for secrets.','All six met! The sleigh is ready. Go on when you like, or stay and look for secrets.','All eighteen met! Your present is unlocked.'][level-1]:seen.size?['Nine secrets are hidden in here, if you like a hunt. Find them all and a letter appears.','Fifteen secrets are hiding along the line, if you like a hunt. Tap the sparkles for a clue.','Fifteen secrets are hiding around the world, if you like a hunt. Tap the sparkles for a clue.'][level-1]
  :['Six guides live here. Tap a cabin to visit one, or use the gold button.','Six guides wait along the line. Tap a station to visit one, or use the gold button.','Six guides wait around the world. Tap a stop to visit one, or use the gold button.'][level-1]
 $('header strong').textContent=level===3?'Deliveries':'Guides'
 Steps.refresh();Steps.strip()
 window.snowGlobe?.sync()
}
info()
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
if(level===1)await import('./globe3d.js')
else{
 $('#globe').setAttribute('aria-label',names[level-1]+'. Drag to rotate, tap to explore or use the guide list.')
 $('#home').title='Reset view';$('#home span').textContent='Reset'
 // Only of use away from the map.
 $('#shake').textContent='Map';$('#shake').title=rail?'Return to the railway':'Return to Earth';$('#shake').hidden=true
 $('#nogl').textContent='3D is unavailable. Choose a guide from the list.'
 document.body.classList.add(rail?'rail':'sky')
 try{await import(rail?'./worlds.js':'./sleigh.js')}catch(error){console.error(error);$('#nogl').hidden=false;$('#veil').classList.add('gone')}
}
