const screenArt=$('canvas'),ctx=screenArt.getContext('2d'),speed=$('input')
let w,h,track,clockTime=0,distance=0,last=0,steam=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function size(){
 h=Math.round(Math.max(215,Math.min(330,innerHeight/innerWidth*400)))
 w=Math.round(innerWidth/innerHeight*h)
 screenArt.width=w;screenArt.height=h;track=Math.floor(h*.79)
}
size();addEventListener('resize',size)
const ink='#17162f',snow='#ffe4cd',gold='#ffbd55';let red='#ae2431'
function r(x,y,a,b,k){ctx.fillStyle=k;ctx.fillRect(Math.floor(x),Math.floor(y),a,b)}
function circle(x,y,a,k){for(let i=-a;i<=a;i++){let b=Math.floor(Math.sqrt(a*a-i*i));r(x-b,y+i,2*b+1,1,k)}}
function rand(n){let v=Math.sin(n*786.22+3)*43758;return v-Math.floor(v)}
function pine(x,y,a,k){
 r(x-1,y-a,2,a,k)
 for(let i=0;i<a;i++){
 let b=Math.floor(i*.23*(.55+(i%Math.ceil(a/4))/a*2))
 r(x-b,y-a+i,b*2+1,1,k)
 if(i%5===0)r(x-b,y-a+i,b,1,'#b8add877')
 }}
function village(x,y){
 r(x,y-23,39,23,'#663046');r(x+29,y-37,5,18,ink)
 for(let i=0;i<13;i++){r(x-4+i,y-23-i,47-i*2,1,'#32203c');r(x-4+i,y-26-i,47-i*2,2,snow)}
 for(let j=3;j<37;j+=9){r(x+j,y-16,6,9,ink);r(x+j+1,y-15,4,7,gold);r(x+j,y-12,6,1,'#994337')}
}
function wheel(x,a){
 circle(x,-a,a,ink);circle(x,-a,a-1,'#b18a80');circle(x,-a,a-2,'#492639')
 for(let j=0;j<6;j++){let t=distance/a+j*Math.PI/3;for(let i=1;i<a-1;i++)r(x+Math.cos(t)*i,-a+Math.sin(t)*i,1,1,'#da7255')}
 circle(x,-a,2,gold)}
function train(x){
 ctx.save();ctx.translate(x,track)
 for(let p=-139;p<-40;p+=66){
 r(p,-13,69,7,ink);r(p,-34,62,23,red);r(p,-36,62,4,ink);r(p+2,-38,58,2,snow)
 r(p,-16,62,1,gold);r(p,-31,62,1,gold)
 for(let j=3;j<60;j+=9){r(p+j,-29,7,11,ink);r(p+j+1,-28,5,9,gold);r(p+j+1,-28,5,3,'#fff8b2');circle(p+j+3,-20,2,'#6f3740')}
 wheel(p+10,5);wheel(p+50,5)}
 r(-9,-16,85,10,ink);r(-8,-41,31,28,'#761932');r(-6,-39,27,24,red)
 r(-11,-44,37,5,ink);r(-9,-46,33,2,snow)
 r(-3,-36,21,15,ink);r(-1,-34,17,11,gold);r(7,-35,2,13,ink)
 circle(3,-28,3,ink);r(0,-32,7,2,ink);r(-2,-25,9,4,ink)
 r(23,-31,46,20,ink);r(24,-29,43,4,'#515168');r(24,-25,43,2,'#343348')
 for(let i of [26,42,63])r(i,-31,2,17,'#bf7142')
 r(54,-46,9,16,ink);r(51,-48,15,5,ink);r(52,-45,13,2,gold)
 circle(35,-33,5,'#d98a39');r(30,-34,11,4,gold)
 r(69,-27,4,9,red);r(71,-26,4,6,'#fff7ae')
 for(let i=0;i<45;i++)r(75+i,-26-i*.23,1,6+Math.floor(i*.46),'#ffda7738')
 r(-8,-15,85,3,'#e64632');r(-8,-16,85,1,'#ffaf58')
 for(let i=0;i<8;i++)r(72,-10+i,6+i,1,red)
 for(let i of [4,24,44])wheel(i,9)
 wheel(64,5)
 r(4+4*Math.cos(distance/9),-10+4*Math.sin(distance/9),41,3,'#e9be90')
 for(let i=0;i<15;i++){
 let t=(clockTime*.45+i/15)%1
 ctx.globalAlpha=(1-t)*.85
 circle(58-t*(60+Number(speed.value)),-54-t*35+Math.sin(t*12)*3,3+Math.floor(t*10)+steam,'#ffe7d6')}
 ctx.globalAlpha=1;ctx.restore()}
let frameId
function draw(ms){
 let dt=Math.min(.05,(ms-last)/1000);last=ms
 if(!paused){clockTime+=dt;distance+=dt*Number(speed.value)}
 steam=Math.max(0,steam-dt*5)
 let sky=ctx.createLinearGradient(0,0,0,track)
 ;['#141331','#382656','#874467','#ed7864','#ffd08a'].forEach((k,i)=>sky.addColorStop(i/4,k));r(0,0,w,h,sky)
 for(let i=0;i<95;i++){let x=rand(i)*w,y=rand(i+171)*h*.48;r(x,y,1,1,snow);if(i%13===0){r(x-1,y,3,1,snow);r(x,y-2,1,5,snow)}}
 circle(w*.82,h*.39,16,'#ffe2a5')
 for(let j=0;j<3;j++)for(let x=0;x<w;x++){
 let t=x+distance*(.04+j*.09)+j*117
 let y=Math.floor(h*(.52+j*.075)+Math.sin(t*.031)*13+Math.sin(t*.065)*6+Math.sin(t*.23)*2+rand(Math.floor(t))*2)
 r(x,y,1,track-y,['#92516b','#593b60','#34294d'][j]);if(!j)r(x,y,1,3+Math.floor(3*Math.sin(t*.12)),'#ffc0a0')}
 for(let i=0;i<w+20;i+=6){let n=i/6+Math.floor(distance*.35/6);pine(i-distance*.35%6,track-7,12+rand(n)*24,'#302444')}
 r(0,track-10,w,30,'#c8b5cd')
 for(let i=-1;i<w/118+2;i++){let x=i*118-distance*.55%118;village(x,track-10);pine(x+51,track-7,53,ink);pine(x+72,track-7,32,ink)}
 r(0,track,w,h,ink);r(0,track,w,2,snow)
 for(let x=-12-distance%12;x<w;x+=12)r(x,track+2,8,3,'#865963')
 train(Math.floor(Math.min(w*.52,w-91)))
 for(let i=0;i<150;i++)r((rand(i+72)*w+2*w-(distance*.6+clockTime*4)%w)%w,(rand(i+212)*h+clockTime*(5+i%10))%h,i%9?1:2,1,snow)
 if(!paused)frameId=requestAnimationFrame(draw)
}
function sync(){ $('#pause').textContent=paused?'Kjør':'Stopp'}
$('#pause').onclick=()=>{cancelAnimationFrame(frameId);paused=!paused;sync();if(!paused)frameId=requestAnimationFrame(draw)}
speed.oninput=()=>{if(paused)$('#pause').click()}
addEventListener('resize',()=>{if(paused)draw(last)})
let audio
$('#horn').onclick=()=>{
 steam=5;if(paused)draw(last)
 audio??=new AudioContext()
 for(let hz of [392,493,587]){
 let osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.frequency.setValueAtTime(hz*.9,t);osc.frequency.linearRampToValueAtTime(hz,t+.12);osc.frequency.linearRampToValueAtTime(hz*.94,t+.85)
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.055,t+.1);gain.gain.linearRampToValueAtTime(0,t+.9)
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+1)}}
sync();draw(0)



