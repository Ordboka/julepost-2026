// The camera (camera.js) was built for the three worlds and leans on their shared names.
// In the living room they mean this: a click for a sound, and nobody to talk to by tapping.
const $=s=>document.querySelector(s),modal=$('dialog'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const level=4,ding=()=>window.Carols?.sfx('click')
let visit=()=>{},readNote=()=>{}
