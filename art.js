const $=s=>document.querySelector(s),world=$('#world'),ctx=world.getContext('2d')
let pen=ctx
const ink='#20213e',white='#fff8df',ice='#aac6ed',yellow='#ffce52',pine='#154550',coats=['#eb614e','#7657c4','#168374','#3670be','#bf407d','#19708e','#b72844']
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
 let c=coats[i],skin=['#ffbf89','#dc8e5d','#aa6046','#ffc59c','#cf855c','#fac295','#ffbb82'][i],hair=['#9c4026','#542e29','#332238','#ebe4d2','#382445','#964328','#643a2b'][i]
 shadow(x,y-1,8)
 for(let d of [-1,1]){let a=x+d*4-2;box(a,y-5-(leg===d?2:0),5,6,ink);r(a+1,y-4,3,2,'#48517a')}
 box(x-7,y-12,15,10,c);box(x-9,y-10,4,6,skin);box(x+6,y-10,4,6,skin)
 r(x-1,y-9,2,6,ink);r(x-6,y-12,13,3,i===6?yellow:white)
 box(x-8,y-23,17,13,hair)
 if(face!==0){r(x-6,y-20,13,8,skin);r(x-5,y-12,11,1,skin)
 for(let a of [-3,3]){r(x+a+(face===1?-1:face===2?1:0),y-18,2,3,ink);r(x+a-1,y-14,2,1,'#d47259')}
 if(i===3)r(x-4,y-13,9,2,hair)
 r(x-7,y-20,3,4,hair);r(x+6,y-20,2,4,hair)}
 box(x-7,y-26,15,6,c);r(x-5,y-27,10,2,ink);r(x-4,y-26,8,2,c);box(x-9,y-22,19,4,i===6?white:c)
 if(i!==1)box(x-2,y-31,6,6,i===6?white:yellow)
}
const spots=[[7,15],[19,15],[7,6],[19,6],[7,24],[19,24],[13,16]]
let cameraX=0,cameraY=0
const ground=document.createElement('canvas')
const margin=32
ground.width=432+2*margin;ground.height=496
function landscape(){
 pen=ground.getContext('2d')
 pen.setTransform(1,0,0,1,margin,0)
 let seed=482+level
 function rnd(){return (seed=seed*16807%2147483647)/2147483647}
 r(-margin,0,ground.width,496,['#d6eafa','#f9e1d5','#c3d0ef'][level-1])
 for(let i=0;i<2600;i++)r(rnd()*ground.width-margin,rnd()*496,1+i%3,1,i%2?white:'#bad7f4')
 const road=level===1?'#efd5ad':'#c7abb0'
 for(let x of [168,264])r(x-9,120,19,288,road)
 for(let y of [120,264,408])r(107,y-12,218,25,road)
 for(let i=0;i<3200;i++){
 let x=rnd()*ground.width-margin|0,y=rnd()*496|0
 if(pen.getImageData(x+margin,y,1,1).data[0]===parseInt(road.slice(1,3),16))r(x,y,3,2,i%2?'#bd967c55':'#fffceb60')
 }
 for(let x=-margin;x<450+margin;x+=20)for(let y of [20,40,466,490,504])tree(x+rnd()*7,y+rnd()*6)
 for(let y=55;y<465;y+=22)for(let x of [-24,-1,22,410,433,456])tree(x+rnd()*6,y+rnd()*8)
 for(let y of [66,177,335,442])for(let x of [183,206,228,250])tree(x,y+rnd()*14)
 spots.slice(0,6).forEach(([x,y],i)=>house(x*16+8,y*16-4,(i+level-1)%6))
 tree(216,233,true)
 for(let x of [148,284])for(let y of [103,247,391]){
 box(x-2,y-19,5,20,'#445475');box(x-5,y-28,11,12,yellow);r(x-3,y-26,6,6,white);box(x-7,y-31,15,5,white)}
 pen=ctx
}
function render(t){
 cameraX=Math.round(Math.max(-margin,Math.min(192+margin,px-120)))
 cameraY=Math.round(Math.max(0,Math.min(192,py-152)))
 ctx.save()
 ctx.translate(-cameraX,-cameraY)
 ctx.drawImage(ground,-margin,0)
 if(level===3){
 r(-margin,0,ground.width,496,"#17296355")
 for(let x of [148,284])for(let y of [103,247,391]){
 const glow=ctx.createRadialGradient(x,y-22,1,x,y-22,31)
 glow.addColorStop(0,"#ffed99ee");glow.addColorStop(1,"#ffbd4200")
 r(x-31,y-53,62,62,glow)
 }
 }
 let pulse=reduce?0:Math.round(Math.sin(t/260)*2)
 spots.slice(0,6).forEach(([a,b],i)=>{
 let x=a*16+8,y=b*16+15
 // Light each roof as its conversation is discovered.
 if(seen.has(i)){
 for(let k=-6;k<=6;k++){
 let u=x+k*5,v=y-53+Math.round(3*Math.cos(k*.54))
 r(u-2,v,5,1,ink)
 r(u-1,v+1,3,3,[yellow,'#ff7365','#6ae2ab'][(k+6)%3])
 if(!reduce&&Math.sin(t/340+k+i)>.8)star(u,v+2,white)
 }
 }
 if(!reduce)for(let k=0;k<4;k++){
 let phase=(t/1200+k+i*.7)%4
 r(x+17+Math.sin(phase*2)*2+phase,y-76-phase*4,3+Math.floor(phase),3,'#ffffff88')
 }
 person(x,y,i)
 box(x-8,y-48+pulse,17,16,seen.has(i)?'#6ae2ab':yellow)
 pen.fillStyle=ink;pen.font='bold 13px monospace';pen.textAlign='center';pen.fillText(seen.has(i)?'✓':'!',x,y-36+pulse)
 })
 if(seen.size===6){ctx.save();ctx.translate(96,89)
 let dt=(t-unlockedAt)/1000
 if(!reduce&&dt<2)for(let i=0;i<55;i++){
 let dx=Math.sin(i*43)*(25+i%90),dy=-60-i%10*14
 r(120+dx*dt,180+dy*dt+95*dt*dt,3,3,[yellow,white,'#ee3050','#38c69b'][i%4])
 }
 if(level<3){box(104,166,33,21,yellow);pen.fillStyle=ink;pen.font="bold 13px monospace";pen.textAlign="center";pen.fillText("L"+(level+1),120,181)}else{let y=179+pulse
 shadow(120,190,12);box(109,y-7,23,18,'#cd2748');box(107,y-10,27,7,'#f44049')
 r(118,y-9,5,19,yellow);box(112,y-16,8,7,yellow);box(120,y-16,8,7,yellow)
 for(let i=0;i<6;i++){let a=i*1.047+(reduce?0:t/750);star(120+20*Math.cos(a),y+17*Math.sin(a),i%2?white:yellow)}
 }
 ctx.restore()}
 vouchers.forEach(([a,b],i)=>{
  if(!earned(i))return
 let x=a*16+8,y=b*16+7
 shadow(x,y+6,7)
 box(x-7,y-5,15,11,white)
 for(let j=0;j<5;j++){
 r(x-6+j,y-4+j,2,1,'#b58759')
 r(x+5-j,y-4+j,2,1,'#b58759')
 }
 r(x-2,y-1,5,4,found.has(i)?'#168374':'#cd2748')
 if(!found.has(i))star(x+6,y-10+pulse,yellow)
 })
 person(px,py,6,moving?Math.sign(Math.sin(t/65)):0,facing)
 ctx.restore(); if(!reduce)for(let i=0;i<74;i++)r((i*137+t*.009)%240,(i*43+t*(.012+i%4*.006))%304,2,2,'#ffffffcc')
}
