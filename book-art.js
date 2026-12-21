// Paper-cut storybook illustrations. Every scene is drawn from a seed so a page
// looks the same each time it is opened, while each villager gets their own place.
const Art=(()=>{
const rng=seed=>{let s=(seed*9301+49297)%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647}
const PAL=[
 {sky:'sky0',far:'#c9cfe4',farSnow:'#fbf4f1',mid:'#a3b1d1',hill:'#e9e3ea',pine:'#47736d',pine2:'#335a5a',snow:'#fdf8f0',shade:'#e2dde8',path:'#efd9bd'},
 {sky:'sky1',far:'#7c95c0',farSnow:'#e3eaf5',mid:'#56739f',hill:'#cbd7ea',pine:'#2a5263',pine2:'#1d3d4d',snow:'#f2f5fa',shade:'#c4d0e4',path:'#d9c4b0'},
 {sky:'sky2',far:'#2e4b76',farSnow:'#9fb6d6',mid:'#1f3961',hill:'#8ea4c6',pine:'#173a48',pine2:'#0e2934',snow:'#dbe4f2',shade:'#a3b5d1',path:'#b9a99f'}
]
const WALLS=['#a8352b','#d49a3c','#efe3cc','#5f8290','#6f915c','#8b4a6a','#b5583a','#3f6f8a']
const COATS=['#c0392b','#6f52b5','#1f8a76','#356fb8','#b83f7a','#1d6f8e','#b5762a','#55803d','#9c2f4d','#3d5aa3']
const SKIN=['#ffd3ad','#f1b98b','#d69466','#a8693f','#ffcfa6','#e8a979','#c98255']
const HAIR=['#8e3e22','#4a2b23','#2c2030','#e8e2d6','#3a2645','#b86a2c','#6b4a35','#a9a39a']
const KNIT=['#e8483f','#f2c14e','#3a9d8f','#f7f1e3','#7b5cd6','#e27d36','#4f8fd8']
const f=n=>Math.round(n*10)/10

// Shared gradients and filters live once in the document so every page copy can use them.
const DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="sky0" x2="0" y2="1"><stop offset="0" stop-color="#8ea6d2"/><stop offset=".5" stop-color="#e9b9b4"/><stop offset=".78" stop-color="#ffd8a9"/></linearGradient>
<linearGradient id="sky1" x2="0" y2="1"><stop offset="0" stop-color="#142c55"/><stop offset=".55" stop-color="#4b74a6"/><stop offset=".85" stop-color="#f0b98c"/></linearGradient>
<linearGradient id="sky2" x2="0" y2="1"><stop offset="0" stop-color="#060d24"/><stop offset=".6" stop-color="#14294f"/><stop offset=".9" stop-color="#2c4c72"/></linearGradient>
<linearGradient id="aur" x2="0" y2="1"><stop offset="0" stop-color="#7cffc4" stop-opacity="0"/><stop offset=".45" stop-color="#6dffbf" stop-opacity=".55"/><stop offset=".8" stop-color="#46d7c9" stop-opacity=".18"/><stop offset="1" stop-color="#46d7c9" stop-opacity="0"/></linearGradient>
<linearGradient id="aur2" x2="0" y2="1"><stop offset="0" stop-color="#c58cff" stop-opacity="0"/><stop offset=".5" stop-color="#b57cff" stop-opacity=".35"/><stop offset="1" stop-color="#7cffc4" stop-opacity="0"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffe7a3" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc864" stop-opacity=".45"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<radialGradient id="moonglow"><stop offset="0" stop-color="#fff6d8" stop-opacity=".7"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
<radialGradient id="rays"><stop offset="0" stop-color="#fff2b8" stop-opacity="1"/><stop offset=".6" stop-color="#ffd36b" stop-opacity=".35"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b5"/><stop offset=".45" stop-color="#e0b04f"/><stop offset=".7" stop-color="#b9842c"/><stop offset="1" stop-color="#f6d77e"/></linearGradient>
<filter id="cut" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" flood-color="#2b2140" flood-opacity=".3"/></filter>
<filter id="cutSoft" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#2b2140" flood-opacity=".22"/></filter>
</defs></svg>`

const P=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`

function pine(x,y,h,c,snow,cls=''){
 const w=h*.36
 let s=`<g class="${cls}">`+P(`M${f(x-h*.03)} ${y}h${f(h*.06)}v${f(-h*.16)}h${f(-h*.06)}z`,'#5b3b33')
 for(let k=0;k<4;k++){
  const top=y-h+k*h*.2,bw=w*(.42+k*.22),b=top+h*.34
  s+=P(`M${f(x)} ${f(top)}L${f(x-bw)} ${f(b)}Q${f(x)} ${f(b-h*.05)} ${f(x+bw)} ${f(b)}Z`,c)
  s+=P(`M${f(x)} ${f(top)}L${f(x-bw*.55)} ${f(top+h*.18)}q${f(bw*.18)} ${f(-h*.03)} ${f(bw*.3)} ${f(h*.01)}q${f(bw*.12)} ${f(-h*.05)} ${f(bw*.25)} 0q${f(bw*.15)} ${f(-h*.03)} ${f(bw*.55)} ${f(h*.01)}Z`,snow)
 }
 return s+'</g>'
}
function mountains(p,r){
 let d='M-20 470',caps=''
 let x=-20
 while(x<620){
  const w=90+r()*120,h=120+r()*130,px=x+w/2,py=470-h
  d+=`L${f(px)} ${f(py)}L${f(x+w)} ${f(470-r()*30)}`
  caps+=P(`M${f(px)} ${f(py)}L${f(px-w*.2)} ${f(py+h*.28)}l${f(w*.08)} -10 ${f(w*.08)} 12 ${f(w*.09)} -14 ${f(w*.15)} ${f(h*.24-2)}Z`,p.farSnow)
  x+=w*.75
 }
 return `<g filter="url(#cutSoft)">${P(d+'L620 800H-20Z',p.far)}${caps}</g>`
}
function hills(p,r,y0){
 let s=`<g filter="url(#cut)">`+P(`M-20 ${y0}Q150 ${y0-60} 300 ${y0-20}T620 ${y0-30}V800H-20Z`,p.mid)
 for(let i=0;i<26;i++){const x=-10+i*25+r()*10;s+=pine(x,y0-18+Math.sin(i*.9)*14+r()*10,50+r()*40,p.pine2,p.farSnow)}
 return s+'</g>'
}
function sky(c,r,moon=true){
 const p=PAL[c]
 let s=`<rect width="600" height="800" fill="url(#${p.sky})"/>`
 const stars=c?70:18
 for(let i=0;i<stars;i++){
  const x=r()*600,y=r()*(c?420:240),rr=r()*1.5+.4
  s+=`<circle class="tw" style="animation-delay:-${f(r()*4)}s" cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="#fff8de" opacity="${c?.9:.6}"/>`
 }
 if(c===2){
  s+=`<g class="aurora"><path d="M-40 250C80 120 200 300 320 170S520 120 660 210V330C520 240 420 290 320 300S100 230 -40 360Z" fill="url(#aur)"/><path class="a2" d="M-40 140C120 60 240 220 380 110S560 90 660 120V220C540 170 440 230 360 220S110 150 -40 250Z" fill="url(#aur2)"/></g>`
 }
 if(moon){
  const mx=c===0?470:430+r()*90,my=c===0?150:110+r()*40
  s+=`<g class="hot moon" data-act="moon"><circle cx="${f(mx)}" cy="${f(my)}" r="80" fill="url(#moonglow)"/><circle cx="${f(mx)}" cy="${f(my)}" r="${c===0?30:26}" fill="${c===0?'#fff3d9':'#fff6dc'}"/>`+
   (c?`<circle cx="${f(mx+9)}" cy="${f(my-4)}" r="26" fill="url(#${p.sky})" opacity="0"/><circle cx="${f(mx-8)}" cy="${f(my-6)}" r="5" fill="#efe2c2"/><circle cx="${f(mx+7)}" cy="${f(my+9)}" r="3.6" fill="#efe2c2"/>`:'')+
   `<path class="shoot" d="M${f(mx-60)} ${f(my-50)}l-150 70" stroke="#fff8e0" stroke-width="3" stroke-linecap="round" fill="none"/></g>`
 }
 return s
}
function flakes(r,n=16){
 let s='<g class="snowfall" aria-hidden="true">'
 for(let i=0;i<n;i++)s+=`<circle class="flake" style="animation-duration:${f(9+r()*10)}s;animation-delay:-${f(r()*18)}s" cx="${f(r()*600)}" cy="-10" r="${f(1.6+r()*2.8)}" fill="#fff" opacity="${f(.6+r()*.4)}"/>`
 return s+'</g>'
}
function cabin(x,y,w,o){
 const h=w*.6,rh=w*.42,wall=o.wall,dark=o.wall==='#efe3cc'?'#c9b48f':'#00000030',L=x-w/2,T=y-h,eave=w*.12
 let s=`<g class="pop" style="--d:${o.delay||0}s" filter="url(#cut)">`
 // chimney behind roof
 const cx=x+w*.2
 s+=`<g class="hot chimney" data-act="smoke"><rect x="${f(cx-12)}" y="${f(T-rh*.95)}" width="26" height="${f(rh*.8)}" fill="#7d4a3d"/><rect x="${f(cx-16)}" y="${f(T-rh*.98)}" width="34" height="10" rx="5" fill="${o.snow}"/>`
 for(let k=0;k<4;k++)s+=`<circle class="puff" style="animation-delay:-${k*.9}s" cx="${f(cx+1)}" cy="${f(T-rh-8)}" r="${8+k*2}" fill="#fff" opacity=".0"/>`
 s+=`<g class="burst">${[0,1,2,3,4].map(k=>`<circle cx="${f(cx+1)}" cy="${f(T-rh-8)}" r="${10+k*3}" fill="#fff"/>`).join('')}</g></g>`
 s+=`<rect x="${f(L)}" y="${f(T)}" width="${w}" height="${f(h)}" fill="${wall}"/>`
 for(let j=1;j<7;j++)s+=`<rect x="${f(L)}" y="${f(T+j*h/7)}" width="${w}" height="2.2" fill="${dark}" opacity=".55"/>`
 s+=`<rect x="${f(L)}" y="${f(T)}" width="9" height="${f(h)}" fill="#00000022"/><rect x="${f(L+w-9)}" y="${f(T)}" width="9" height="${f(h)}" fill="#00000022"/>`
 // roof and its snow
 s+=P(`M${f(L-eave)} ${f(T+6)}L${f(x)} ${f(T-rh)}L${f(L+w+eave)} ${f(T+6)}Z`,o.roof||'#3a2d3d')
 s+=P(`M${f(L-eave-6)} ${f(T+4)}L${f(x)} ${f(T-rh-10)}L${f(L+w+eave+6)} ${f(T+4)}q-14 12 -26 2q-12 14 -30 4q-10 10 -22 1L${f(x)} ${f(T-rh+16)}L${f(L+20)} ${f(T+8)}q-12 9 -24 0q-10 8 -${f(eave-4)} 0Z`,o.snow)
 for(let k=0;k<9;k++){const ix=L-eave+18+k*(w+2*eave-36)/8;s+=P(`M${f(ix-3)} ${f(T+6)}l3 ${f(9+(k*7)%11)}l3 ${f(-9-(k*7)%11)}Z`,'#ffffffcc')}
 // lights strung along the eaves appear once the villager has been met
 s+='<g class="lights">'
 for(let k=0;k<=12;k++){const t=k/12,lx=L-eave+t*(w/2+eave),ly=T+6-t*(rh+6)+5;const rx=L+w+eave-t*(w/2+eave)
  s+=`<circle class="bulb" style="animation-delay:-${f(k*.37)}s" cx="${f(lx)}" cy="${f(ly+3)}" r="4.2" fill="${['#ffd35c','#ff6b5e','#7ef0b8','#7fc4ff'][k%4]}"/><circle class="bulb" style="animation-delay:-${f(k*.29)}s" cx="${f(rx)}" cy="${f(ly+3)}" r="4.2" fill="${['#7fc4ff','#ffd35c','#ff6b5e','#7ef0b8'][k%4]}"/>`}
 s+='</g>'
 // windows
 const ww=w*.17,wh=h*.34
 for(const [k,wx] of [[0,L+w*.17],[1,L+w*.83-ww]]){
  const on=o.lit?.[k]??true
  s+=`<g class="hot win${on?' on':''}" data-act="win"><circle class="halo" cx="${f(wx+ww/2)}" cy="${f(T+h*.35+wh/2)}" r="${f(ww*1.5)}" fill="url(#glow)"/><rect x="${f(wx-4)}" y="${f(T+h*.35-4)}" width="${f(ww+8)}" height="${f(wh+8)}" rx="3" fill="#f6ecd8"/><rect class="pane" x="${f(wx)}" y="${f(T+h*.35)}" width="${f(ww)}" height="${f(wh)}" fill="#ffd77a"/><rect x="${f(wx+ww/2-1.5)}" y="${f(T+h*.35)}" width="3" height="${f(wh)}" fill="#6a4a3c"/><rect x="${f(wx)}" y="${f(T+h*.35+wh/2-1.5)}" width="${f(ww)}" height="3" fill="#6a4a3c"/><rect x="${f(wx-7)}" y="${f(T+h*.35+wh+2)}" width="${f(ww+14)}" height="7" rx="3.5" fill="${o.snow}"/></g>`
 }
 // door with wreath
 const dw=w*.2,dh=h*.55,dx=x-dw/2
 s+=`<path d="M${f(dx)} ${f(y)}V${f(y-dh+dw/2)}a${f(dw/2)} ${f(dw/2)} 0 0 1 ${f(dw)} 0V${f(y)}Z" fill="#4a2f3a"/><circle cx="${f(dx+dw*.78)}" cy="${f(y-dh*.4)}" r="2.6" fill="#f2c14e"/>`
 s+=`<g class="hot wreath" data-act="wreath"><circle cx="${f(x)}" cy="${f(y-dh+dw*.45)}" r="${f(dw*.28)}" fill="none" stroke="#2f6b45" stroke-width="7"/><circle cx="${f(x-6)}" cy="${f(y-dh+dw*.3)}" r="2.6" fill="#e8483f"/><circle cx="${f(x+7)}" cy="${f(y-dh+dw*.52)}" r="2.6" fill="#e8483f"/><path d="M${f(x-7)} ${f(y-dh+dw*.72)}l7 -5 7 5 -3 9 -4 -6 -4 6Z" fill="#d23a35"/></g>`
 s+=`<rect x="${f(dx-8)}" y="${f(y-2)}" width="${f(dw+16)}" height="8" rx="4" fill="#ccb59a"/>`
 // name board under the eaves
 if(o.sign){
  const est=o.sign.length*10.6+30,sw=Math.min(w-18,Math.max(96,est)),fit=est>w-18?` textLength="${f(sw-26)}" lengthAdjust="spacingAndGlyphs"`:''
  s+=`<g class="hot sign" data-act="sign"><g class="swing" style="transform-origin:${f(x)}px ${f(T+8)}px"><rect x="${f(x-sw/2)}" y="${f(T+8)}" width="${f(sw)}" height="34" rx="6" fill="#f3e2bf" stroke="#7a4b2e" stroke-width="3"/><text x="${f(x)}" y="${f(T+31)}" text-anchor="middle" class="signtext"${fit}>${esc(o.sign)}</text></g></g>`
 }
 return s+'</g>'
}
function look(seed){
 const r=rng(seed*7+3)
 const pick=a=>a[Math.floor(r()*a.length)]
 return {coat:COATS[seed%COATS.length],skin:pick(SKIN),hair:pick(HAIR),knit:KNIT[(seed*3)%KNIT.length],band:pick(KNIT),scarf:KNIT[(seed+2)%KNIT.length],stripe:'#fff6e6',beard:r()<.25,glasses:r()<.3,bun:r()<.3,long:r()<.35}
}
function villager(x,y,s,lk,cls='') {
 let g=`<g class="${cls}"><g class="villager" transform="translate(${f(x)} ${f(y)}) scale(${s})"><g class="hop">`
 g+=`<ellipse cx="0" cy="0" rx="46" ry="9" fill="#2a2a5a" opacity=".16"/>`
 g+=`<rect x="-24" y="-16" width="20" height="17" rx="7" fill="#3b2a2c"/><rect x="5" y="-16" width="20" height="17" rx="7" fill="#3b2a2c"/>`
 if(lk.long)g+=P('M-30 -140Q-38 -120 -30 -100H30Q38 -120 30 -140Z',lk.hair)
 g+=`<g><path d="M-24 -108Q-34 -84 -36 -60" stroke="${lk.coat}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="-36" cy="-56" r="8.5" fill="${lk.knit}"/></g>`
 g+=P('M-30 -12Q-35 -62 -25 -112Q0 -122 25 -112Q35 -62 30 -12Q0 -6 -30 -12Z',lk.coat)
 g+=P('M-31 -16Q0 -9 31 -16L30 -5Q0 1 -30 -5Z','#fff6e6')
 g+=`<path d="M0 -112V-14" stroke="#00000033" stroke-width="2"/>`+[-92,-70,-48].map(b=>`<circle cx="5" cy="${b}" r="3.2" fill="#3b2a2c" opacity=".7"/>`).join('')
 g+=`<g transform="translate(24 -106)"><g class="arm"><path d="M0 0Q10 24 11 48" stroke="${lk.coat}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="12" cy="52" r="8.5" fill="${lk.knit}"/></g></g>`
 // scarf
 g+=`<rect x="-22" y="-124" width="44" height="15" rx="7.5" fill="${lk.scarf}"/><g class="tail"><path d="M10 -114q6 26 2 44h13q2 -22 -4 -44Z" fill="${lk.scarf}"/><path d="M12 -95h12M12 -84h13" stroke="${lk.stripe}" stroke-width="4"/></g><path d="M-14 -124v15M0 -124v15" stroke="${lk.stripe}" stroke-width="4"/>`
 // head
 g+=`<circle cx="-25" cy="-142" r="6" fill="${lk.skin}"/><circle cx="25" cy="-142" r="6" fill="${lk.skin}"/><circle cx="0" cy="-142" r="25" fill="${lk.skin}"/>`
 g+=P('M-25 -148Q-24 -166 0 -168Q24 -166 25 -148Q14 -160 0 -158Q-14 -160 -25 -148Z',lk.hair)
 if(lk.beard)g+=P('M-22 -138Q-20 -110 0 -110Q20 -110 22 -138Q12 -126 0 -128Q-12 -126 -22 -138Z',lk.hair)
 g+=`<circle cx="-13" cy="-134" r="5.5" fill="#f07b6e" opacity=".5"/><circle cx="13" cy="-134" r="5.5" fill="#f07b6e" opacity=".5"/>`
 g+=`<g class="eyes"><ellipse cx="-9" cy="-144" rx="2.8" ry="3.4" fill="#2b2230"/><ellipse cx="9" cy="-144" rx="2.8" ry="3.4" fill="#2b2230"/></g>`
 if(lk.glasses)g+=`<circle cx="-9" cy="-144" r="7" fill="none" stroke="#3b2a2c" stroke-width="1.8"/><circle cx="9" cy="-144" r="7" fill="none" stroke="#3b2a2c" stroke-width="1.8"/><path d="M-2 -145h4" stroke="#3b2a2c" stroke-width="1.8"/>`
 g+=`<path d="M-2 -139q2 2 4 0" stroke="#b4644f" stroke-width="2" fill="none" stroke-linecap="round"/>`
 g+=`<path class="smile" d="M-7 -131Q0 ${lk.beard?-127:-125} 7 -131" stroke="#7a2f2f" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
 // knitted hat
 g+=P('M-27 -150Q-28 -190 0 -192Q28 -190 27 -150Z',lk.knit)
 g+=[-16,-8,0,8,16].map(k=>`<path d="M${k} -152Q${k*1.05} -175 ${k*.6} -188" stroke="#00000020" stroke-width="2" fill="none"/>`).join('')
 g+=`<rect x="-30" y="-160" width="60" height="15" rx="7.5" fill="${lk.band}"/><path d="M-26 -153h52" stroke="#ffffff55" stroke-width="2" stroke-dasharray="4 4"/>`
 g+=`<circle class="pom" cx="0" cy="-196" r="10" fill="${lk.band==='#f7f1e3'?'#e8483f':'#fff6e6'}"/>`
 return g+'</g></g></g>'
}
function bubble(x,y,lines,side=0){
 const w=Math.max(...lines.map(l=>l.length))*9.2+34,h=lines.length*24+20,bx=Math.min(590-w,Math.max(10,x-w/2+side*40))
 return `<g class="bubble" aria-hidden="true"><rect x="${f(bx)}" y="${f(y-h)}" width="${f(w)}" height="${h}" rx="18" fill="#fffaf0" stroke="#3b2a2c" stroke-width="2.5"/><path d="M${f(x-8)} ${f(y-1.5)}l${-6+side*4} 20 18 -20" fill="#fffaf0" stroke="#3b2a2c" stroke-width="2.5" stroke-linejoin="round"/><path d="M${f(x-10)} ${f(y-1.5)}h21" stroke="#fffaf0" stroke-width="4"/>${lines.map((l,i)=>`<text x="${f(bx+w/2)}" y="${f(y-h+30+i*24)}" text-anchor="middle" class="say">${esc(l)}</text>`).join('')}</g>`
}
function snowman(x,y,s,p){
 return `<g class="hot snowman" data-act="snowman"><g class="pop" style="--d:.35s"><g transform="translate(${x} ${y}) scale(${s})" filter="url(#cutSoft)"><ellipse cx="0" cy="0" rx="44" ry="8" fill="#2a2a5a" opacity=".14"/><circle cx="0" cy="-34" r="36" fill="#fff"/><circle cx="0" cy="-92" r="27" fill="#fff"/><circle cx="0" cy="-136" r="20" fill="#fff"/><path d="M-30 -24a36 36 0 0 0 58 6" stroke="${p.shade}" stroke-width="6" fill="none" opacity=".8"/><circle cx="-7" cy="-141" r="2.6" fill="#2b2230"/><circle cx="7" cy="-141" r="2.6" fill="#2b2230"/><path d="M0 -135l22 4 -22 4Z" fill="#ee7a2a"/>${[-100,-88,-76].map(b=>`<circle cx="0" cy="${b}" r="3" fill="#2b2230"/>`).join('')}<path d="M-24 -96l-34 -22M24 -96l32 -24M48 -117l8 -10" stroke="#6b4632" stroke-width="4" stroke-linecap="round"/><rect x="-23" y="-120" width="46" height="8" rx="4" fill="#d23a35"/><g class="hat"><rect x="-22" y="-158" width="44" height="6" rx="2" fill="#2b2230"/><rect x="-14" y="-186" width="28" height="30" rx="3" fill="#2b2230"/><rect x="-14" y="-166" width="28" height="5" fill="#d23a35"/></g></g></g></g>`
}
function fence(x0,x1,y,p,robin){
 let s='<g filter="url(#cutSoft)">'
 s+=`<rect x="${x0}" y="${y-38}" width="${x1-x0}" height="7" fill="#8a5a3c"/><rect x="${x0}" y="${y-20}" width="${x1-x0}" height="7" fill="#8a5a3c"/>`
 for(let x=x0+10;x<x1;x+=38)s+=`<path d="M${x} ${y}V${y-48}l7 -8 7 8V${y}Z" fill="#9b6a47"/><ellipse cx="${x+7}" cy="${y-55}" rx="9" ry="4" fill="${p.snow}"/>`
 s+=`<rect x="${x0}" y="${y-41}" width="${x1-x0}" height="4" rx="2" fill="${p.snow}"/>`
 if(robin){const rx=x0+38*Math.round((x1-x0)/76)-8
  s+=`<g class="hot robin" data-act="robin" transform="translate(${rx} ${y-50})"><g class="bird"><ellipse cx="0" cy="-8" rx="12" ry="10" fill="#7a5238"/><ellipse cx="-4" cy="-6" rx="7" ry="7" fill="#e5552f"/><circle cx="-8" cy="-14" r="6.5" fill="#7a5238"/><circle cx="-10" cy="-15" r="1.6" fill="#1d1520"/><path d="M-15 -14l-5 2 5 1Z" fill="#f2b33d"/><path d="M10 -8l9 -6 -2 9Z" fill="#5e3f2b"/></g></g>`}
 return s+'</g>'
}
function lamp(x,y,p){
 return `<g class="hot lamp on" data-act="lamp" filter="url(#cutSoft)"><circle class="halo" cx="${x}" cy="${y-118}" r="46" fill="url(#glow)"/><rect x="${x-3}" y="${y-110}" width="6" height="110" fill="#2f2b3a"/><path d="M${x-14} ${y-104}h28l-4 -26h-20Z" fill="#2f2b3a"/><rect class="pane" x="${x-9}" y="${y-126}" width="18" height="20" fill="#ffd77a"/><path d="M${x-16} ${y-128}h32l-16 -14Z" fill="#2f2b3a"/><ellipse cx="${x}" cy="${y-140}" rx="10" ry="4" fill="${p.snow}"/></g>`
}
function sled(x,y){
 return `<g class="hot sled" data-act="sled" transform="translate(${x} ${y})" filter="url(#cutSoft)"><g class="slide"><path d="M-46 -6H40q14 0 14 -14" stroke="#6b4632" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="-44" y="-26" width="80" height="12" rx="4" fill="#c63a32"/><rect x="-36" y="-16" width="5" height="10" fill="#6b4632"/><rect x="22" y="-16" width="5" height="10" fill="#6b4632"/><path d="M38 -20q30 -10 46 6" stroke="#d9c08a" stroke-width="2.5" fill="none"/><rect x="-36" y="-44" width="34" height="20" rx="3" fill="#3a9d8f"/><rect x="-21" y="-44" width="4" height="20" fill="#f2c14e"/><rect x="2" y="-38" width="26" height="14" rx="3" fill="#f2c14e"/><rect x="13" y="-38" width="4" height="14" fill="#d23a35"/></g></g>`
}
function treeLit(x,y,h,p,cls='',star=true){
 let s=`<g class="hot xtree ${cls}" data-act="tree" filter="url(#cut)">`+pine(x,y,h,p.pine,p.snow)
 const r=rng(Math.round(x+y+h))
 for(let i=0;i<Math.round(h/9);i++){const t=.18+r()*.74,yy=y-h+t*h*.95,ww=h*.34*(t+.1)*.95,xx=x+(r()*2-1)*ww
  s+=`<circle class="bulb" style="animation-delay:-${f(r()*3)}s" cx="${f(xx)}" cy="${f(yy)}" r="${f(Math.max(3,h/70))}" fill="${['#ffd35c','#ff6b5e','#7ef0b8','#7fc4ff','#ffffff'][i%5]}"/>`}
 if(star)s+=`<g class="treestar"><circle cx="${x}" cy="${y-h-4}" r="${f(h/9)}" fill="url(#glow)"/>${starPath(x,y-h-4,h/18,'#ffd35c')}</g>`
 return s+'</g>'
}
function starPath(x,y,r,c){
 let d=''
 for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;d+=(i?'L':'M')+f(x+Math.cos(a)*rr)+' '+f(y+Math.sin(a)*rr)}
 return P(d+'Z',c)
}
function fox(x,y,flip){
 return `<g class="foxwrap" style="--dx:${flip?-46:46}px"><g class="fox" transform="translate(${x} ${y}) scale(${flip?-1:1} 1)"><path d="M0 0q-6 -30 6 -44l6 10 10 -2 8 -10q8 18 0 46Z" fill="#e2762f"/><path d="M8 -8q6 -12 16 0q-8 6 -16 0Z" fill="#fff"/><circle cx="10" cy="-26" r="2.2" fill="#1d1520"/><circle cx="22" cy="-26" r="2.2" fill="#1d1520"/><circle cx="16" cy="-17" r="2.6" fill="#1d1520"/></g></g>`
}
function envelope(x,y,k,rot=-14,p=PAL[0]){
 return `<g class="hot note" data-act="note" data-note="${k}"><g transform="translate(${x} ${y}) rotate(${rot})"><g class="env"><rect x="-26" y="-18" width="52" height="36" rx="3" fill="#c8312f" stroke="#7d1a1d" stroke-width="2"/><path d="M-26 -16l26 18 26 -18" fill="none" stroke="#7d1a1d" stroke-width="2"/><circle cx="0" cy="2" r="6" fill="#f2c14e"/></g><g class="glint">${starPath(30,-24,8,'#fff6c8')}</g></g><path d="M${x-44} ${y+22}q16 -22 40 -12q22 -16 46 2q8 6 2 14Z" fill="${p.snow}" filter="url(#cutSoft)"/></g>`
}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function wrap(t,n){const w=t.split(' '),out=[''];for(const x of w){if((out.at(-1)+' '+x).trim().length>n)out.push(x);else out[out.length-1]=(out.at(-1)+' '+x).trim()}return out}

// A villager's own page: their cabin, their sign, and a few things to poke.
function villagerScene(c,i,v,opts={}){
 const r=rng(c*31+i*7+5),p=PAL[c],side=(i+c)%2?1:-1
 const lk=look(c*6+i)
 const hx=300+side*-70,vx=300+side*150
 let s=`<svg class="art" viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${esc(v.name)} outside a snowy cabin">`
 s+=sky(c,r)+mountains(p,r)+hills(p,r,540)
 s+=`<g filter="url(#cut)">${P('M-20 620Q200 570 340 600T620 585V800H-20Z',p.hill)}</g>`
 // a background tree that a fox hides behind
 const tx=side>0?70:530
 s+=`<g class="hot hide" data-act="fox">${fox(tx+(side>0?18:-18),600,side<0)}${pine(tx,612,150+r()*30,p.pine,p.snow)}</g>`
 s+=cabin(hx,640,250,{wall:WALLS[(c*6+i)%WALLS.length],snow:p.snow,sign:v.product,signSide:-side,lit:[r()<.8,r()<.6],roof:['#3a2d3d','#4a3a2c','#2d3a3d'][c],delay:.05})
 s+=`<g filter="url(#cut)">${P(`M-20 700Q180 650 300 680T620 668V800H-20Z`,p.snow)}${P(`M-20 760Q240 720 420 748T620 740V800H-20Z`,p.shade)}</g>`
 s+=`<path d="M${hx-20} 646q-10 40 -60 70t-40 90h110q-20 -40 10 -80t0 -80Z" fill="${p.path}" opacity=".55"/>`
 const extras=['snowman','fence','lamp','sled'].sort(()=>r()-.5).slice(0,2)
 const hints=[]
 for(const e of extras){
  hints.push({snowman:'The snowman is ticklish.',fence:'A robin is resting on the fence.',lamp:'Try the lamp post.',sled:'Someone left a sled out.'}[e])
  if(e==='snowman')s+=snowman(side>0?118:482,748,.85,p)
  if(e==='fence')s+=fence(side>0?420:0,side>0?600:180,690,p,true)
  if(e==='lamp')s+=lamp(side>0?560:40,712,p)
  if(e==='sled')s+=sled(side>0?470:130,775)
 }
 if(opts.note!=null)s+=envelope(side>0?84:516,752,opts.note,side>0?-16:14,p)
 s+=`<g class="hot person" data-act="person">${villager(vx,735,1.12,lk,'pop')}${bubble(vx,735-235,opts.say||['Hi!'],-side)}</g>`
 s+=flakes(r)
 return {svg:s+'</svg>',hints}
}
// The chapter map: six cabins around the village tree. Tapping a cabin turns to that villager.
function villageScene(c,roster,met,opts={}){
 const r=rng(c*97+11),p=PAL[c]
 let s=`<svg class="art" viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Chapter ${c+1} village map">`
 s+=sky(c,r)+mountains(p,r)+hills(p,r,470)
 s+=`<g filter="url(#cut)">${P('M-20 520Q160 470 300 500T620 490V800H-20Z',p.hill)}</g>`
 s+=`<path d="M300 800Q250 700 300 640T300 520" stroke="${p.path}" stroke-width="40" fill="none" opacity=".6" stroke-linecap="round"/>`
 const pos=[[112,462,104],[300,452,96],[488,462,104],[104,640,132],[496,640,132]]
 roster.forEach((v,k)=>{
  if(k===5)return
  const [x,y,w]=pos[k]
  s+=`<g class="hot cabinlink${met.has(k)?' met':''}" data-act="goto" data-to="${k}" aria-label="${esc(v.name)}">${cabin(x,y,w,{wall:WALLS[(c*6+k)%WALLS.length],snow:p.snow,lit:[true,met.has(k)],roof:['#3a2d3d','#4a3a2c','#2d3a3d'][c],delay:.1+k*.08})}<g class="tag pop" style="--d:${.5+k*.08}s"><rect x="${x-46}" y="${y+5}" width="92" height="25" rx="12.5" fill="#fffaf0" stroke="#3b2a2c" stroke-width="2"/><text x="${x}" y="${y+22.5}" text-anchor="middle" class="tagtext">${met.has(k)?'✓ ':''}${esc(v.name)}</text></g></g>`
 })
 s+=`<g filter="url(#cut)">${P('M-20 740Q180 700 300 720T620 712V800H-20Z',p.snow)}</g>`
 s+=treeLit(300,712,200,p,'pop')
 // the sixth villager waits by the tree
 const v5=roster[5]
 s+=`<g class="hot cabinlink${met.has(5)?' met':''}" data-act="goto" data-to="5">${villager(410,778,.62,look(c*6+5),'pop')}<g class="tag pop" style="--d:.9s"><rect x="364" y="${786-12}" width="92" height="24" rx="12" fill="#fffaf0" stroke="#3b2a2c" stroke-width="2"/><text x="410" y="${791}" text-anchor="middle" class="tagtext">${met.has(5)?'✓ ':''}${esc(v5.name)}</text></g></g>`
 if(opts.note!=null)s+=envelope(190,748,opts.note,-10,p)
 s+=flakes(r,20)
 return s+'</svg>'
}
// End of a chapter: everyone you met gathers round the tree.
function gatheringScene(c,roster,met,opts={}){
 const r=rng(c*13+71),p=PAL[c]
 let s=`<svg class="art" viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Villagers gathered around the Christmas tree">`
 s+=sky(c,r)+mountains(p,r)+hills(p,r,520)
 s+=`<g filter="url(#cut)">${P('M-20 600Q200 560 300 580T620 570V800H-20Z',p.snow)}</g>`
 s+=treeLit(300,640,330,p,'pop big')
 for(let k=0;k<4;k++){const x=230+k*46,w=30+((k*13)%20);s+=`<g class="pop" style="--d:${.4+k*.05}s"><rect x="${x}" y="${640-w*.8}" width="${w}" height="${w*.8}" rx="3" fill="${['#c8312f','#3a9d8f','#f2c14e','#6f52b5'][k]}"/><rect x="${x+w/2-3}" y="${640-w*.8}" width="6" height="${w*.8}" fill="#fff6e6"/></g>`}
 const places=[[90,700],[170,740],[250,770],[350,770],[430,740],[510,700]]
 roster.forEach((v,k)=>{const [x,y]=places[k]
  s+=met.has(k)?`<g class="hot person" data-act="person">${villager(x,y,.62,look(c*6+k),'pop')}${bubble(x,y-136,['Merry','Christmas!'])}</g>`:`<g opacity=".35">${villager(x,y,.62,{...look(c*6+k),coat:'#9aa3b8',knit:'#c7cddb',band:'#c7cddb',scarf:'#c7cddb'})}</g>`})
 if(opts.note!=null)s+=envelope(470,640,opts.note,12,p)
 s+=flakes(r,22)
 return s+'</svg>'
}
// The present. Classes on the svg (.untied, .open) drive the unwrapping.
function giftScene(locked){
 const p=PAL[2],r=rng(404)
 let s=`<svg class="art giftart" viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice" role="img" aria-label="A wrapped Christmas present">`
 s+=sky(2,r,false)+mountains(p,r)+hills(p,r,540)
 s+=`<g filter="url(#cut)">${P('M-20 640Q200 600 300 620T620 610V800H-20Z',p.snow)}</g>`
 s+=treeLit(90,640,260,p,'',true)+treeLit(530,630,200,p,'',true)
 s+=`<circle class="rays" cx="300" cy="520" r="260" fill="url(#rays)"/>`
 s+=`<g class="giftcard"><rect x="176" y="430" width="248" height="130" rx="10" fill="#fffaf0" stroke="#c9a24a" stroke-width="4"/><text x="300" y="478" text-anchor="middle" class="cardtext">An AI subscription</text><text x="300" y="506" text-anchor="middle" class="cardsub">+ an evening together</text><text x="300" y="530" text-anchor="middle" class="cardsub">to set it up</text></g>`
 s+=`<g class="hot box" data-act="gift" filter="url(#cut)">`
 s+=`<rect x="160" y="520" width="280" height="200" rx="6" fill="#b8282f"/><path d="M160 560h280" stroke="#00000022" stroke-width="3"/>`
 for(let k=0;k<7;k++)s+=starPath(185+k*38,600+(k%2)*60,7,'#f2c14e55')
 s+=`<g class="ribbonV"><rect x="285" y="520" width="30" height="200" fill="#f2c14e"/></g>`
 s+=`<g class="lid"><rect x="148" y="488" width="304" height="48" rx="6" fill="#d23a35"/><rect x="285" y="488" width="30" height="48" fill="#f2c14e"/><g class="bow"><path d="M300 490C250 430 220 470 240 488Z" fill="#f2c14e" stroke="#b98a2a" stroke-width="3"/><path d="M300 490C350 430 380 470 360 488Z" fill="#f2c14e" stroke="#b98a2a" stroke-width="3"/><path d="M296 492l-26 46 14 -4 8 12ZM304 492l26 46 -14 -4 -8 12Z" fill="#e6b13e"/><circle cx="300" cy="490" r="11" fill="#e6b13e"/></g></g>`
 if(locked)s+=`<g class="padlock"><path d="M300 560v40" stroke="#5a4636" stroke-width="2"/><path d="M286 612v-12a14 14 0 0 1 28 0v12" fill="none" stroke="#6b6b7a" stroke-width="6"/><rect x="278" y="610" width="44" height="36" rx="6" fill="#c9a24a"/><circle cx="300" cy="626" r="5" fill="#5a4636"/></g>`
 s+=`</g>`
 s+=flakes(r,22)
 return s+'</svg>'
}
// A small head-and-shoulders portrait used on stamps and answer cards.
function portrait(c,i){
 return `<svg class="portrait" viewBox="-60 -215 120 120" aria-hidden="true"><rect x="-60" y="-215" width="120" height="120" fill="${['#f6d7c4','#c9d6ec','#2a3d63'][c]}"/>${villager(0,0,1,look(c*6+i))}</svg>`
}
function cover(){
 let s=`<svg class="coverart" viewBox="0 0 400 300" aria-hidden="true"><g fill="none" stroke="url(#gold)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">`
 s+=`<path d="M40 250H360"/><path d="M90 250V200l35 -30 35 30v50M80 208l45 -40 45 40M110 250v-24h18v24"/><path d="M250 250V214l26 -22 26 22v36M242 220l34 -30 34 30"/>`
 s+=`<path d="M200 70l-46 70h20l-30 46h24l-34 52h132l-34 -52h24l-30 -46h20Z"/><path d="M196 238h8v12h-8z"/>`
 s+=`</g>`+starPath(200,56,14,'url(#gold)')
 for(const [x,y,r] of [[60,90,5],[340,80,6],[110,60,3.5],[300,130,4],[350,180,3],[50,160,3.6]])s+=starPath(x,y,r,'url(#gold)')
 return s+'</svg>'
}
return {DEFS,villagerScene,villageScene,gatheringScene,giftScene,portrait,cover,starPath,wrap,esc}
})()
