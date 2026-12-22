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
 $('#hint').textContent=seen.size===6?'Return to the book to turn the page.':['Nine secrets are hidden in here. Find them all and a letter appears.','Tap a station to explore, or choose Ride. Fifteen secrets are hiding along the line!','Spin the globe or choose a guide. Fifteen secrets are hiding around the world!'][level-1]
 $('#next').textContent=seen.size===6?(level===3?'Unwrap gift →':'Next chapter →'):['Next cabin →','Next stop →','Next stop →'][level-1]
 if(level===3)$('header strong').textContent='Deliveries'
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
