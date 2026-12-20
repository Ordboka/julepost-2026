const $=s=>document.querySelector(s),world=$('#world'),ctx=world.getContext('2d')
let pen=ctx
const ink='#20213e',white='#fff8df',ice='#aac6ed',yellow='#ffce52',pine='#154550',coats=['#eb614e','#7657c4','#168374','#3670be','#b72844']
function r(x,y,w,h,c){pen.fillStyle=c;pen.fillRect(Math.round(x),Math.round(y),w,h)}
function box(x,y,w,h,c){r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c)}
function shadow(x,y,w){r(x-w,y,w*2,3,'#839fce');r(x-w+3,y-1,w*2-6,5,'#839fce')}
function star(x,y,c){r(x-2,y,5,1,c);r(x,y-3,1,7,c);r(x-1,y-1,3,3,c)}
function tree(x,y,big=false){
 let k=big?1.55:1
 shadow(x,y-2,big?19:12);box(x-3,y-10,7,10,'#874037')
 for(let i=0;i<3;i++){
 let h=12+i*2,top=y-(32-i*7)*k
 for(let j=0;j<h;j++){
 let w=Math.round(j*.72*k),yy=top+j*k
 r(x-w,yy,w*2+1,2,ink);r(x-w+2,yy,Math.max(1,w*2-3),2,j<h*.42?'#f4ffff':j<h*.58?'#96cbdc':j<h-2?'#227168':pine)
 }
 if(big)for(let j=-1;j<=1;j++){let a=x+j*(7+i*2),b=top+14+i*2+3*(1-Math.abs(j));r(a-1,b,3,3,[yellow,'#ff5147','#ffe879'][(i+j+3)%3])}
 }
 if(big)star(x,y-51,yellow)
}
function house(x,y,i){
 let c=coats[i]
 shadow(x,y-2,34);box(x-29,y-33,58,34,'#aa5744')
 for(let j=0;j<6;j++)r(x-28,y-27+j*5,56,2,'#803c40')
 box(x+14,y-52,9,19,'#88424a');box(x+12,y-55,13,6,white)
 for(let j=0;j<19;j++){let w=24+Math.floor(j*.65)
 r(x-w,y-48+j,2*w,1,ink);r(x-w+2,y-48+j,2*w-4,1,j<2?ink:j<7?white:j===7?ice:j%4===0?'#602f53':c)}
 box(x-36,y-29,72,6,white);r(x-34,y-25,68,1,ice)
 for(let j=-30;j<=30;j+=6)r(x+j,y-23,3,3,j%12?yellow:'#ff735f')
 for(let dx of [-19,19]){box(x+dx-6,y-17,13,12,'#ffb144');r(x+dx-4,y-15,9,4,'#fff595');r(x+dx,y-16,1,10,ink);r(x+dx-5,y-12,11,1,ink);r(x+dx-7,y-5,15,2,white)}
 box(x-7,y-19,14,20,'#523146');r(x-4,y-16,8,6,yellow);r(x+2,y-7,2,2,yellow);box(x-9,y-1,18,4,'#c38569')
}
function person(x,y,i,leg=0,face=3){
 let c=coats[i],skin=['#ffbf89','#dc8e5d','#aa6046','#ffc59c','#ffbb82'][i],hair=['#9c4026','#542e29','#332238','#ebe4d2','#643a2b'][i]
 shadow(x,y-1,8)
 for(let d of [-1,1]){let a=x+d*4-2;box(a,y-5-(leg===d?2:0),5,6,ink);r(a+1,y-4,3,2,'#48517a')}
 box(x-7,y-12,15,10,c);box(x-9,y-10,4,6,skin);box(x+6,y-10,4,6,skin)
 r(x-1,y-9,2,6,ink);r(x-6,y-12,13,3,i===4?yellow:white)
 box(x-8,y-23,17,13,hair)
 if(face!==0){r(x-6,y-20,13,8,skin);r(x-5,y-12,11,1,skin)
 for(let a of [-3,3]){r(x+a+(face===1?-1:face===2?1:0),y-18,2,3,ink);r(x+a-1,y-14,2,1,'#d47259')}
 if(i===3)r(x-4,y-13,9,2,hair)
 r(x-7,y-20,3,4,hair);r(x+6,y-20,2,4,hair)}
 box(x-7,y-26,15,6,c);r(x-5,y-27,10,2,ink);r(x-4,y-26,8,2,c);box(x-9,y-22,19,4,i===4?white:c)
 if(i!==1)box(x-2,y-31,6,6,i===4?white:yellow)
}
const spots=[[3,5],[11,5],[3,14],[11,14],[7,11]]
const ground=document.createElement('canvas');ground.width=240;ground.height=304;pen=ground.getContext('2d')
r(0,0,240,304,'#d6eafa')
let seed=482
function rnd(){return (seed=seed*16807%2147483647)/2147483647}
for(let i=0;i<900;i++)r(rnd()*240,rnd()*304,1+i%3,1,i%2?white:'#bad7f4')
for(let x of [56,184])r(x-13,87,27,170,'#efd5ad')
r(96,166,48,84,'#efd5ad');for(let y of [104,168,248])r(43,y-11,155,23,'#efd5ad')
for(let i=0;i<1400;i++){let x=rnd()*240|0,y=rnd()*304|0
 if(pen.getImageData(x,y,1,1).data[0]===239)r(x,y,3,2,i%2?'#e2bc98':'#f8e1bf')}
for(let x=0;x<260;x+=21){tree(x,25);tree(x+7,290);tree(x,309)}
for(let y=41;y<285;y+=23){tree(7,y);tree(233,y)}
for(let [x,y] of [[120,53],[99,68],[141,68],[26,149],[214,149],[28,171],[212,171]])tree(x,y)
spots.slice(0,4).forEach(([x,y],i)=>house(x*16+8,y*16-4,i))
tree(120,152,true)
for(let x of [38,202])for(let y of [124,260]){
 box(x-2,y-19,5,20,'#445475');box(x-5,y-28,11,12,yellow);r(x-3,y-26,6,6,white);box(x-7,y-31,15,5,white)}
pen=ctx
function render(t){
 ctx.drawImage(ground,0,0)
 let pulse=reduce?0:Math.round(Math.sin(t/260)*2)
 spots.slice(0,4).forEach(([a,b],i)=>{
 let x=a*16+8,y=b*16+15
 person(x,y,i)
 box(x-8,y-48+pulse,17,16,seen.has(i)?'#6ae2ab':yellow)
 pen.fillStyle=ink;pen.font='bold 13px monospace';pen.textAlign='center';pen.fillText(seen.has(i)?'✓':'!',x,y-36+pulse)
 })
 if(seen.size===4){
 let dt=(t-unlockedAt)/1000
 if(!reduce&&dt<2)for(let i=0;i<55;i++){
 let dx=Math.sin(i*43)*(25+i%90),dy=-60-i%10*14
 r(120+dx*dt,180+dy*dt+95*dt*dt,3,3,[yellow,white,'#ee3050','#38c69b'][i%4])
 }
 let y=179+pulse
 shadow(120,190,12);box(109,y-7,23,18,'#cd2748');box(107,y-10,27,7,'#f44049')
 r(118,y-9,5,19,yellow);box(112,y-16,8,7,yellow);box(120,y-16,8,7,yellow)
 for(let i=0;i<6;i++){let a=i*1.047+(reduce?0:t/750);star(120+20*Math.cos(a),y+17*Math.sin(a),i%2?white:yellow)}
 }
 person(px,py,4,moving?Math.sign(Math.sin(t/65)):0,facing)
 if(!reduce)for(let i=0;i<74;i++)r((i*137+t*.009)%240,(i*43+t*(.012+i%4*.006))%304,2,2,'#ffffffcc')
}
