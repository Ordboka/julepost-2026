// Twelve paper-cut parcels, drawn once and shared by the book and by twelve.html.
// A parcel stands on y=204 in a 200 by 210 box. What is inside peeks out once it has been opened.
const TwelveArt=(()=>{
const f=n=>Math.round(n*10)/10
const P=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`
const line=(d,c,w=2,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`
const star=(x,y,r,c)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;d+=(i?'L':'M')+f(x+Math.cos(a)*q)+' '+f(y+Math.sin(a)*q)}return P(d+'Z',c)}
const flake=(x,y,r,c)=>line([0,60,120].map(a=>{const u=a*Math.PI/180,X=Math.cos(u)*r,Y=Math.sin(u)*r;return `M${f(x-X)} ${f(y-Y)}L${f(x+X)} ${f(y+Y)}`}).join(''),c,1.5)

// width, height, paper colour, ribbon colour, how it is tied, tile size and what is printed on the paper
const BOX=[
 [112,92,'#b3262e','#e6b955','bow',26,flake(7,7,5,'#f6e3c4')+flake(20,20,3.4,'#f6e3c4')],
 [104,70,'#f2e3c6','#a8262d','bow',24,'<path d="M0 5h24M0 17h24M5 0v24M17 0v24" stroke="#c23b36" stroke-width="5" opacity=".5"/><path d="M0 11h24M11 0v24" stroke="#2f6b45" stroke-width="1.4" opacity=".6"/>'],
 [84,106,'#2b4675','#f2e3c6','bow',28,star(7,8,4.6,'#e6b955')+star(21,22,3,'#e6b955')],
 [118,64,'#c89c68','#b3262e','twine',30,P('M9 3l6 9h-3l5 7H1l5-7H3z','#fbf1dd')+P('M23 19l3 5h-6z','#fbf1dd')],
 [96,92,'#f6ead2','#2b4675','rosette',18,'<path d="M-3 21L21 -3M-12 12L12 -12M6 30L30 6" stroke="#c23b36" stroke-width="5"/>'],
 [88,106,'#d59f3d','#a8262d','bow',22,'<circle cx="6" cy="6" r="3" fill="#fff3d6"/><circle cx="17" cy="17" r="3" fill="#fff3d6"/>'],
 [102,84,'#5b3767','#e6b955','bow',30,P('M12 5a7 7 0 1 0 6 11a6 6 0 0 1-6-11z','#e8c977')+'<circle cx="24" cy="6" r="1.6" fill="#e8c977"/><circle cx="4" cy="24" r="1.6" fill="#e8c977"/><circle cx="24" cy="24" r="1" fill="#e8c977"/>'],
 [114,72,'#a9c3d6','#b3262e','bow',24,'<path d="M0 12l6-6 6 6 6-6 6 6M0 18l6-6 6 6 6-6 6 6" stroke="#fdf8ee" stroke-width="2.4" fill="none"/><path d="M12 -1l2.5 2.5-2.5 2.5-2.5-2.5zM0 22l2.5 2.5-2.5 2.5zM24 22l-2.5 2.5 2.5 2.5z" fill="#c23b36"/>'],
 [108,62,'#8b2130','#f2e3c6','rosette',22,P('M6 10C-1 5 2 0 6 3.4C10 0 13 5 6 10zM17 21c-7-5-4-10 0-6.6c4-3.4 7 1.6 0 6.6z','#f0d3b6')],
 [90,102,'#c89c68','#2b4675','twine',16,'<path d="M4 0v16" stroke="#a8262d" stroke-width="3"/><path d="M12 0v16" stroke="#fbf1dd" stroke-width="2"/>'],
 [102,86,'#2f7c80','#e6b955','bow',24,P('M6 3l5 9H1zM18 15l5 9H13z','#f6ead2')+P('M18 3l5 9H13zM6 15l5 9H1z','#1f5f66')],
 [116,96,'#f2e3c6','#b3262e','bow',30,star(8,9,5.4,'#c9973a')+star(23,24,5.4,'#c9973a')+'<circle cx="23" cy="8" r="1.8" fill="#b3262e"/><circle cx="8" cy="24" r="1.8" fill="#b3262e"/>']
]
const shade=(c,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('')

const DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${BOX.map((b,i)=>`<pattern id="tdp${i}" width="${b[5]}" height="${b[5]}" patternUnits="userSpaceOnUse">${b[6]}</pattern>`).join('')}
<linearGradient id="tdside"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#1d1022" stop-opacity="0"/><stop offset="1" stop-color="#1d1022" stop-opacity=".34"/></linearGradient>
<linearGradient id="tdgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b5"/><stop offset=".45" stop-color="#e0b04f"/><stop offset=".72" stop-color="#b0791f"/><stop offset="1" stop-color="#f3d27a"/></linearGradient>
<radialGradient id="tdglow"><stop offset="0" stop-color="#ffe7a3" stop-opacity=".85"/><stop offset=".4" stop-color="#ffc864" stop-opacity=".34"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<linearGradient id="tdwood" x2="0" y2="1"><stop offset="0" stop-color="#a9713f"/><stop offset=".22" stop-color="#8a5630"/><stop offset="1" stop-color="#5a3319"/></linearGradient>
<pattern id="tdwall" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#1d4433"/>${flake(15,15,6,'#c9a24a66')}${star(45,45,3,'#c9a24a55')}</pattern>
<filter id="tdcut" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="0" dy="2.4" stdDeviation="2" flood-color="#120a14" flood-opacity=".38"/></filter>
</defs></svg>`

// ---------- the twelve small things inside, each standing on 0,0 ----------
const ink='#33232c'
const THINGS=[
 // two dice and a pawn
 `<g transform="rotate(-9 -18 -18)"><rect x="-42" y="-44" width="42" height="42" rx="8" fill="#fbf3e2"/><rect x="-42" y="-44" width="42" height="42" rx="8" fill="url(#tdside)"/>${[[-32,-34],[-10,-34],[-21,-23],[-32,-12],[-10,-12]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.7" fill="#b3262e"/>`).join('')}</g>
 <g transform="rotate(13 0 -60)"><rect x="-16" y="-80" width="33" height="33" rx="7" fill="#c23b36"/>${[[-7,-71],[0.5,-63.5],[8,-56]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="#fff3d6"/>`).join('')}</g>
 ${P('M12 0q3-20 9-28h12q6 8 9 28z','#2f7c80')}<rect x="17" y="-32" width="20" height="6" rx="3" fill="#24646b"/><circle cx="27" cy="-42" r="11.5" fill="#2f7c80"/><circle cx="23" cy="-46" r="3.4" fill="#fff" opacity=".45"/>`,
 // a pan on the boil
 `${line('M-16 -62q-7-7 0-13t0-12M2 -64q-7-7 0-13t0-12M20 -62q-7-7 0-13t0-12','#fff8e6',3.4,'opacity=".85"')}
 ${P('M-6 -42l7-27 9 2-3 27z','#e27d36')}${line('M4 -66l-7-9M6 -67l0-11M8 -66l7-8','#5d9a4e',4)}${P('M-26 -40q-2-15 12-16q12 2 10 16z','#7fae5a')}<circle cx="22" cy="-44" r="9" fill="#c23b36"/>
 <rect x="-42" y="-43" width="78" height="43" rx="8" fill="#4b6478"/><rect x="-42" y="-43" width="78" height="43" rx="8" fill="url(#tdside)"/><rect x="-46" y="-46" width="86" height="8" rx="4" fill="#6d879a"/>${line('M38 -33h22','#3b2a2c',8)}`,
 // two speech bubbles
 `<g>${P('M-44 -74q0-9 9-9h42q9 0 9 9v22q0 9-9 9h-24l-13 13 1-13h-6q-9 0-9-9z','#fbf3e2')}<text x="-14" y="-54" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="700" font-size="27" fill="#b3262e">?</text></g>
 <g>${P('M-10 -36q0-8 8-8h38q8 0 8 8v18q0 8-8 8h-3l1 11-12-11h-24q-8 0-8-8z','#e6b955')}<circle cx="5" cy="-27" r="3.4" fill="${ink}"/><circle cx="17" cy="-27" r="3.4" fill="${ink}"/><circle cx="29" cy="-27" r="3.4" fill="${ink}"/></g>`,
 // a manual with one line marked
 `${P('M-46 -66q24-8 46 4q22-12 46-4V-4q-24-8-46 4q-22-12-46-4z','#8b2130')}${P('M-42 -68q22-7 42 5V-5q-20-11-42-5z','#fbf3e2')}${P('M42 -68q-22-7-42 5V-5q20-11 42-5z','#f3e6cb')}
 ${line('M-34 -56q14-3 26 3M-34 -46q14-3 26 3M-34 -26q14-3 26 3','#b49f86',2.6)}<path d="M-35 -36q14-3 28 3" stroke="#f2c14e" stroke-width="8" fill="none"/>${line('M-34 -36q14-3 26 3','#5a4334',2.6)}
 <circle cx="22" cy="-42" r="9" fill="none" stroke="#4b6478" stroke-width="5"/><circle cx="22" cy="-42" r="13" fill="none" stroke="#4b6478" stroke-width="4" stroke-dasharray="4 4.2"/>${line('M11 -20q10-4 22-1','#b49f86',2.6)}${P('M26 -72h9v24l-4.5-5-4.5 5z','#c23b36')}`,
 // a newspaper under a magnifying glass
 `<g transform="rotate(-7)"><rect x="-44" y="-72" width="66" height="72" rx="3" fill="#fbf3e2"/><rect x="-37" y="-65" width="52" height="8" fill="${ink}"/>${line('M-37 -50h24M-37 -43h24M-37 -36h24M-37 -29h52M-37 -22h52M-37 -15h40','#a8957e',2.6)}<rect x="-8" y="-52" width="23" height="18" fill="#9db9cf"/></g>
 ${line('M31 -22L48 -2','#7a4b2e',9)}<circle cx="19" cy="-37" r="20" fill="#d9ecf5" fill-opacity=".72" stroke="url(#tdgold)" stroke-width="6"/>${line('M9 -44q4-7 11-7','#fff',3.4)}`,
 // coins and a ruled sheet
 `<rect x="-42" y="-78" width="56" height="78" rx="3" fill="#fbf3e2"/><rect x="-42" y="-78" width="56" height="13" rx="3" fill="#2f6b45"/>${line('M-42 -51h56M-42 -37h56M-42 -23h56M-14 -65v65','#c9b48c',1.6)}${line('M-36 -58h15M-36 -44h12M-36 -30h16','#a8957e',3)}${line('M-6 -58h13M-6 -44h9M-6 -30h13','#2f6b45',3)}
 ${[0,1,2,3,4,5].map(i=>`<ellipse cx="${27+(i%2)*1.6}" cy="${-6-i*7}" rx="17" ry="6" fill="#b0791f"/><ellipse cx="${27+(i%2)*1.6}" cy="${-8.5-i*7}" rx="17" ry="6" fill="#efc65f"/>`).join('')}<ellipse cx="28.6" cy="-43.5" rx="10" ry="3" fill="none" stroke="#b0791f" stroke-width="1.6"/>`,
 // a firework rocket
 `${line('M4 0L15 -40','#a9713f',4)}<g transform="rotate(15 12 -36)">${P('M0 -30v-32q0-4 4-4h16q4 0 4 4v32z','#c23b36')}<path d="M0 -40h24M0 -50h24" stroke="#fff3d6" stroke-width="4"/>${P('M-5 -64L12 -88L29 -64z','#e6b955')}</g>
 ${[0,45,90,135,180,225,270,315].map(a=>{const u=a*Math.PI/180;return line(`M${f(-22+Math.cos(u)*7)} ${f(-52+Math.sin(u)*7)}L${f(-22+Math.cos(u)*19)} ${f(-52+Math.sin(u)*19)}`,a%90?'#7fd6c4':'#ffd76b',3.6)}).join('')}${star(-37,-17,6,'#ffd76b')}${star(36,-22,5,'#7fd6c4')}`,
 // an old photograph
 `<g transform="rotate(8 10 -30)"><rect x="-18" y="-76" width="60" height="70" rx="2" fill="#e3cfa9"/></g><g transform="rotate(-6)"><rect x="-42" y="-78" width="68" height="78" rx="2" fill="#fdf6e6"/><rect x="-36" y="-72" width="56" height="52" fill="#d8b98c"/><circle cx="6" cy="-59" r="6" fill="#f6e3bd"/>${P('M-36 -38l17-19 13 14 10-9 16 16v16h-56z','#a07c54')}${P('M-36 -27q28-9 56 0v7h-56z','#7b5a3b')}${line('M-28 -10h34','#8c7a9c',3)}</g>`,
 // a letter and a pen
 `<g transform="rotate(-5)"><rect x="-46" y="-56" width="80" height="54" rx="4" fill="#fbf3e2"/>${P('M-46 -54l40 30 40-30v-2h-80z','#ecdab7')}${line('M-46 -54l40 31 40-31','#c0a67c',2.2)}<circle cx="-6" cy="-24" r="9" fill="#b3262e"/><circle cx="-6" cy="-24" r="5" fill="none" stroke="#7f1920" stroke-width="1.8"/></g>
 <g transform="rotate(24 34 -10)"><rect x="29" y="-78" width="10" height="56" rx="4" fill="#2b4675"/><rect x="29" y="-42" width="10" height="4" fill="#e6b955"/>${P('M29 -22h10l-5 15z','#e6b955')}</g>`,
 // a signpost with two ways to go
 `<rect x="-4" y="-84" width="9" height="84" rx="2" fill="#8a5a3c"/><circle cx=".5" cy="-86" r="6" fill="#e6b955"/>${P('M-8 -78h38l13 11-13 11H-8z','#c23b36')}${P('M10 -51h-40l-13 11 13 11h40z','#2f7c80')}${line('M2 -67h22M-24 -40h24','#fff3d6',4)}
 ${P('M-22 0q2-9 22-9t24 9z','#fdf8f0')}`,
 // a phone keeping score, with a card behind it
 `<g transform="rotate(-15 -24 -20)"><rect x="-44" y="-72" width="44" height="62" rx="5" fill="#fbf3e2"/>${P('M-22 -26c-18-13-11-26 0-17c11-9 18 4 0 17z','#c23b36')}</g><g transform="rotate(6)"><rect x="-9" y="-80" width="46" height="80" rx="8" fill="${ink}"/><rect x="-4" y="-73" width="36" height="64" rx="3" fill="#fbf3e2"/><rect x="-4" y="-73" width="36" height="15" fill="#2f7c80"/>${line('M2 -50h11M2 -40h11M2 -30h11','#a8957e',3)}${line('M21 -50h6M21 -40h6M21 -30h6','#b3262e',3.6)}<rect x="3" y="-22" width="22" height="9" rx="4.5" fill="#e6b955"/></g>`,
 // two mugs, one for each
 `${line('M-24 -52q-7-6 0-12t0-11M20 -46q-7-6 0-12t0-11','#fff8e6',3.4,'opacity=".85"')}
 <path d="M-8 -32a11 11 0 0 1 0 20" fill="none" stroke="#b3262e" stroke-width="6"/><rect x="-44" y="-45" width="38" height="45" rx="6" fill="#b3262e"/>${flake(-25,-22,9,'#fff3d6')}<ellipse cx="-25" cy="-45" rx="19" ry="4.5" fill="#5a3320"/>
 <path d="M38 -28a10 10 0 0 1 0 18" fill="none" stroke="#2b4675" stroke-width="6"/><rect x="2" y="-40" width="36" height="40" rx="6" fill="#2b4675"/>${star(20,-19,9,'#e6b955')}<ellipse cx="20" cy="-40" rx="18" ry="4.2" fill="#5a3320"/>`
]
const thing=(i,cls='')=>`<svg class="thing ${cls}" viewBox="-58 -98 122 104" aria-hidden="true"><g filter="url(#tdcut)">${THINGS[i]}</g></svg>`

function tie(kind,c,w){
 const d=shade(c,.72),l=shade(c,1.14)
 if(kind==='rosette')return `<g class="tie">${[0,45,90,135].map(a=>`<ellipse rx="25" ry="7.5" fill="${a%90?c:d}" transform="translate(0 -13) rotate(${a})"/>`).join('')}<circle cy="-13" r="8" fill="${l}"/><circle cy="-13" r="3.6" fill="${d}"/></g>`
 if(kind==='twine')return `<g class="tie">${line('M0 -3q-22-20-27-7t27 7q22-20 27-7t-27 7M0 -3q-9 9-17 12M0 -3q8 10 15 13',c,3)}${line('M-3 -5q-14-7-32-5M-9 -7l-7-9M-16 -9l-9-7M-13 -8l-7 7','#3f7d50',3.4)}<circle cx="-1" cy="-6" r="4.4" fill="#c23b36"/><circle cx="6" cy="-10" r="4" fill="#c23b36"/></g>`
 return `<g class="tie">${P('M-2 -4q-9 12-23 20l3-9-8-3q14-6 22-14zM2 -4q9 12 23 20l-3-9 8-3q-14-6-22-14z',d)}${P('M0 -6C-9 -32-38 -33-34 -15C-32 -3-10 -2 0 -6zM0 -6C9 -32 38 -33 34 -15C32 -3 10 -2 0 -6z',c)}${P('M-5 -8C-13 -23-29 -25-27 -15C-25 -8-12 -6-5 -8zM5 -8C13 -23 29 -25 27 -15C25 -8 12 -6 5 -8z',d)}<rect x="-7.5" y="-14" width="15" height="15" rx="5" fill="${l}"/></g>`
}
function parcel(i,o={}){
 const [w,h,base,rib,kind]=BOX[i],x=100-w/2,top=204-h,lw=w+10,lh=21,ly=top-lh+7,thin=kind==='twine',rw=thin?3:15
 // The lid comes to rest leaning on the right-hand side of the box.
 const th=77*Math.PI/180,cx=100,cy=ly+lh/2,ex=x+w+lw/2*Math.cos(th)+lh/2*Math.sin(th)-5,ey=204-lw/2*Math.sin(th)-lh/2*Math.cos(th)
 const band=(y,H)=>thin?line(`M97 ${y}v${H}M103 ${y}v${H}`,rib,2.6):`<rect x="${100-rw/2}" y="${y}" width="${rw}" height="${H}" fill="${rib}"/><path d="M${100-rw/2+3} ${y}v${H}M${100+rw/2-3} ${y}v${H}" stroke="${shade(rib,.78)}" stroke-width="1.2"/>`
 const tissue=(dy,c)=>{let d=`M${x+5} ${top+16}`;for(let k=0;k<=8;k++)d+=`L${f(x+5+(w-10)*k/8)} ${f(top+(k%2?-13:-2)+dy-((k*5+i*3)%4))}`;return P(d+`L${x+w-5} ${top+16}Z`,c)}
 return `<svg class="parcel${o.open?' open':''}${o.done?' done':''}" ${o.at||'viewBox="12 26 176 184"'} aria-hidden="true" style="--lx:${f(ex-cx)}px;--ly:${f(ey-cy)}px;--ox:${cx}px;--oy:${f(cy)}px;--tag:${i%2?5:-6}deg">
 <ellipse cx="100" cy="204" rx="${w*.6}" ry="6" fill="#0a0508" opacity=".38"/>
 <g class="inside"><rect x="${x+3}" y="${top-1}" width="${w-6}" height="14" fill="${shade(base,.4)}"/>${tissue(-3,'#e9dcc0')}<g transform="translate(98 ${top+(i===11?-3:i===1?8:13)})"><g class="thingin" filter="url(#tdcut)">${THINGS[i]}</g></g>${tissue(5,'#fdf6e4')}</g>
 <g class="boxy" filter="url(#tdcut)"><rect x="${x}" y="${top}" width="${w}" height="${h}" rx="2.5" fill="${base}"/><g transform="translate(${x} ${top})"><rect width="${w}" height="${h}" rx="2.5" fill="url(#tdp${i})"/></g></g>
 <g class="strap">${band(top,h)}</g><rect x="${x}" y="${top}" width="${w}" height="${h}" rx="2.5" fill="url(#tdside)"/><rect class="under" x="${x}" y="${top+6}" width="${w}" height="8" fill="#1d1022" opacity=".26"/>
 <g class="plid"><g filter="url(#tdcut)"><rect x="${100-lw/2}" y="${ly}" width="${lw}" height="${lh}" rx="3" fill="${base}"/><g transform="translate(${100-lw/2} ${ly})"><rect width="${lw}" height="${lh}" rx="3" fill="url(#tdp${i})"/></g><rect x="${100-lw/2}" y="${ly}" width="${lw}" height="${lh}" rx="3" fill="#fff" opacity=".1"/><rect x="${100-lw/2}" y="${ly}" width="${lw}" height="${lh}" rx="3" fill="url(#tdside)"/></g>${band(ly,lh)}</g>
 <g transform="translate(100 ${ly+1})">${tie(kind,rib,w)}</g>
 <g class="curl">${line(`M${x-14} 201q8-13 15-4t14 0q7-9 13-1`,rib,thin?2.6:5)}</g>
 <g transform="translate(${100-(w>100?22:13)} ${top+h/2+5})"><g class="ptag"><path d="M10 -26Q14 -34 ${w>100?22:13} ${f(-h/2-8)}" stroke="#f6ead2" stroke-width="1.6" fill="none"/><g filter="url(#tdcut)">${P('M-23 -14l9-10h28l9 10v33a3 3 0 0 1-3 3h-40a3 3 0 0 1-3-3z','#fbf1da')}</g><circle cy="-16" r="3" fill="#6b4a35"/><text y="15" text-anchor="middle" class="tagno" font-family="Fraunces,Georgia,serif" font-weight="700" font-size="${i>8?27:30}" fill="#8b1f28">${i+1}</text></g></g>
 <g class="wax" transform="translate(${x+w-15} 187)"><g class="waxin"><path d="M0 -17q8 1 11 6t6 11q-1 8-6 11t-11 6q-8-1-11-6t-6-11q1-8 6-11t11-6z" fill="url(#tdgold)"/><circle r="11" fill="none" stroke="#8a5f17" stroke-width="1.3" opacity=".7"/>${line('M-5 0l4 5 7-9','#5c3c0c',3.4)}</g></g></svg>`
}
// The page in the book: three parcels on each of four shelves. The wall and the boards run past the
// edges, so the picture fills a narrow phone page as well as a wide one.
function scene(opened=[],done=[]){
 let s=`<svg class="art twelveart" viewBox="0 0 600 790" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Twelve small parcels on four wooden shelves" style="overflow:visible"><rect x="-400" y="-500" width="1400" height="1900" fill="url(#tdwall)"/><rect x="-400" y="-500" width="1400" height="1900" fill="#08140f" opacity=".18"/>`
 for(let r=0;r<4;r++){
  const y=206+r*186
  s+=`<ellipse cx="300" cy="${y-70}" rx="330" ry="120" fill="url(#tdglow)" opacity=".34"/><rect x="-400" y="${y}" width="1400" height="19" fill="url(#tdwood)"/><rect x="-400" y="${y+19}" width="1400" height="15" fill="#06100b" opacity=".34"/>`
  for(let k=0;k<3;k++){const i=r*3+k;s+=parcel(i,{open:opened.includes(i),done:done.includes(i),at:`x="${17+k*193}" y="${y-173}" width="172" height="179" viewBox="12 26 176 184" overflow="visible"`})}
 }
 let g='M-60 -6',b=''
 for(let k=0;k<5;k++)g+=`q72 52 144 0`
 for(let k=0;k<26;k++){const t=k/25*5,q=t%1,x=-60+t*144,y=-6+104*q*(1-q);b+=`<circle cx="${f(x)}" cy="${f(y+6)}" r="5" fill="${['#ffd35c','#ff6b5e','#7ef0b8','#7fc4ff'][k%4]}"/>`}
 return s+line(g,'#123022',5)+b+'</svg>'
}
// Closed and open are plain states here. The page adds the movement between them.
const STYLE=`<style>
.parcel .thingin{transform:translateY(74px) scale(.7);opacity:0;transform-box:fill-box;transform-origin:50% 100%}
.parcel.open .thingin{transform:none;opacity:1}
.parcel .inside{opacity:0}.parcel.open .inside{opacity:1}
.parcel .plid{transform-origin:var(--ox) var(--oy)}
.parcel.open .plid{transform:translate(var(--lx),var(--ly)) rotate(77deg)}
.parcel.open .tie,.parcel.open .strap,.parcel.open .under{opacity:0}
.parcel.open .tie{transform:translate(-34px,60px) rotate(-50deg) scale(.6)}
.parcel .curl{opacity:0}.parcel.open .curl{opacity:1}
.parcel .ptag{transform:rotate(var(--tag))}
.parcel .waxin{transform:scale(0)}.parcel.done .waxin{transform:rotate(-8deg)}
</style>`
document.body.insertAdjacentHTML('afterbegin',DEFS+STYLE)
return {parcel,thing,scene}
})()
