(()=>{// A seeded winter landscape keeps the same composition on every visit.
let seed=24
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
let scene=`<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0a2034"/><stop offset=".42" stop-color="#256481"/><stop offset=".68" stop-color="#faa977"/></linearGradient>
<radialGradient id="halo"><stop stop-color="#ffdd92" stop-opacity=".75"/><stop offset="1" stop-color="#ffdf98" stop-opacity="0"/></radialGradient>
<filter id="grain"><feTurbulence baseFrequency=".61" numOctaves="3" stitchTiles="stitch"/></filter></defs>
<path fill="url(#sky)" d="M0 0H1000V600H0z"/>
<circle fill="url(#halo)" cx="746" cy="197" r="156"/><circle cx="746" cy="197" r="47" fill="#fff0bc"/>`
function path(d,c){scene+='<path d="'+d+'" fill="'+c+'"/>'}
for(let i=0;i<180;i++){
 let x=rand()*1000,y=rand()*350,r=rand()*1.55
 scene+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffeec6"/>`
 if(i%16===0)path(`M${x} ${y-7}l1 6 5 1-5 1-1 6-1-6-5-1 5-1z`,'#fff2c3')
}
path('M0 405L440 312 490 335 609 232 673 294 696 283 781 349 904 224 1000 294V600H0','#779cb3')
path('M490 335L609 232 673 294 621 264 645 303 598 260 572 295 575 279ZM781 349L904 224 1000 294 928 266 905 247 878 301 882 268Z','#e5e1d8')
path('M0 400L374 268 505 368 560 326 703 390 830 311 879 339 1000 265V600H0','#305977')
function pine(x,y,h,c,snow=false){
 scene+=`<g transform="translate(${x} ${y}) scale(${h/100})">`
 path('M-2 0V-80H2V0',c)
 for(let j=0;j<7;j++){
 let w=6+j*2.9,t=-100+j*11
 path(`M0 ${t}L${-w} ${t+23}l${w*.45} -2 -4 5 12 -4 ${w*1.55-8} 3Z`,c)
 if(snow)path(`M0 ${t}l${-w} 23 ${w*.62} -5 3 2 3 -4 ${w*1.38-6} 7Z`,j%2?'#8bb0c6':'#bcd3dc')
 }
 scene+='</g>'
}
for(let i=0;i<155;i++)pine(i*7,427+24*Math.sin(i/13),35+rand()*55,'#163d56')
path('M0 469Q300 372 600 432T1000 398V600H0','#bdceda')
path('M0 520Q350 481 570 450T1000 470V600H0','#e6e7e1')
for(let x of [482,530,570,870,922])pine(x,465,106+rand()*100,'#103448',true)
path('M543 466L742 450 903 488 667 479Z','#8aaac1')
path('M595 456V385L673 326 742 386V467Z','#a53827')
path('M742 467V385L839 373V449Z','#652634')
path('M778 340V295H800V349','#672637')
path('M774 300V290H804V299','#eff2ee')
path('M574 393L669 310 786 316 861 383 735 399 670 337Z','#122739')
path('M570 385L663 304Q668 300 682 303L791 310 865 375 736 388 669 324 576 394Z','#fff4df')
path('M669 324L736 388 865 375 796 345 739 350Z','#afcada')
path('M649 461V406H682V463','#362237')
for(let [x,y] of [[608,406],[696,406],[656,360],[758,405],[802,400]]){
 scene+=`<circle cx="${x+11}" cy="${y+13}" r="46" fill="url(#halo)"/>`
 path(`M${x} ${y}h22v27h-22Z`,'#ffcf69')
 path(`M${x+10} ${y}h2v27h-2ZM${x} ${y+11}h22v2h-22Z`,'#843d28')
}
path('M651 463Q540 481 697 511T547 600H813Q895 541 723 506T682 463Z','#f8d59f')
path('M0 475Q341 424 669 600H0M1000 441Q946 512 704 600H1000','#779eb7')
for(let x of [270,350,452,973,911,1010,398,520,861])pine(x,550+rand()*70,132+rand()*209,'#09283b',true)
path('M0 506Q362 461 617 600H0M1000 532L752 600H1000','#102e44')
scene+='<path d="M0 0H1000V600H0Z" filter="url(#grain)" opacity=".095"/>'
for(let i=0;i<104;i++)scene+=`<circle cx="${rand()*1000}" cy="${rand()*600}" r="${rand()*2.3}" fill="white" opacity=".75">${matchMedia('(prefers-reduced-motion: reduce)').matches?'':'<animateTransform attributeName="transform" type="translate" from="0 -600" to="-50 600" dur="'+(22+rand()*28)+'s" begin="-'+rand()*45+'s" repeatCount="indefinite"/>'}</circle>`
document.querySelector('#land').innerHTML=scene
})();
