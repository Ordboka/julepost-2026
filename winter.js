const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
let seed=24,rand=()=> (seed=seed*16807%2147483647)/2147483647
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function poly(color,...p){c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
function glow(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(x,y,r,g)}
function tree(x,y,h,col,lit=false){
 c.save();c.translate(x,y);c.scale(h/100,h/100);rect(-2,-80,4,80,col)
 for(let j=0;j<9;j++){
 let b=-80+j*9,w=5+j*2.5
 for(let d of [-1,1]){
 let a=w*d*(.8+rand()*.3)
 poly(col,0,b-21,a*.55,b-7,a,b,a*.65,b-1,a*.82,b+2,0,b-2)
 poly('#a3d2ed55',0,b-20,a*.57,b-7,a*.89,b-2,a*.42,b-5,0,b-11)
 }
 if(lit)for(let k=0;k<=j/2;k++){let a=(rand()*2-1)*w*.78;glow(a,b-4,6,'#ffac3f');dot(a,b-4,.8,'#fff3aa')}
 }
 if(lit){glow(0,-101,13,'#ffbc48');poly('#ffe899',0,-108,1,-102,5,-101,1,-100,0,-94,-1,-100,-5,-101,-1,-102)}
 c.restore()
}
function paint(){
 seed=24
 let W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio,2)
 canvas.width=W*d;canvas.height=H*d;c.setTransform(d,0,0,d,0,0)
 let sky=c.createLinearGradient(0,0,0,H);['#061128','#102c50','#33738a','#eda89a'].forEach((v,i)=>sky.addColorStop(i/3,v));rect(0,0,W,H,sky)
 for(let i=0;i<700;i++){let x=rand()*W,y=rand()*H*.74;c.globalAlpha=rand()*.8;dot(x,y,rand()*1.2,'white');if(i%35===0){rect(x-3,y-.5,6,1,'white');rect(x-.5,y-4,1,8,'white')}}
 c.globalAlpha=1
 for(let i=0;i<W;i+=2){let u=i/W,y=H*(.38+.12*Math.sin(6*u)+.045*Math.sin(14*u)),g=c.createLinearGradient(i,y-H*.36,i,y)
 g.addColorStop(0,'#4effcd00');g.addColorStop(.88,'#4effcd33');g.addColorStop(1,'#4effcd00');c.globalAlpha=(.5+rand()*.5)*u;c.fillStyle=g;c.beginPath();c.moveTo(i,y);c.lineTo(i+W*.12,y-H*.38);c.lineTo(i+W*.12+3,y-H*.38);c.lineTo(i+3,y);c.fill()}
 c.globalAlpha=1
 let m=Math.min(W,H)*.047;glow(W*.787,H*.204,m*5,'#ffe7c055');dot(W*.787,H*.204,m,'#fff4d7')
 let small=W/H<1,base=H*(small?.89:.81),s=Math.min(W/(small?600:1220),H/(small?1060:730))
 c.save();c.translate(W*(small?.55:.735),base);c.scale(s,s)
 for(let i=-Math.ceil(W/s/160);i<W/s/160;i++){let x=i*160,y=-190-rand()*140
 poly('#355473',x-270,0,x,y,x+300,0);poly('#799ab1',x-205,y*.25,x,y,x+94,y*.68,x+41,y*.8,x+51,y*.72,x+4,y*.91,x-42,y*.64,x-36,y*.76)}
 for(let j=0;j<3;j++)for(let x=-W/s;x<W/s;x+=8+rand()*13)tree(x,15,55+rand()*95+35*Math.cos(x/98)-j*22,['#254969','#173553','#102943'][j])
 rect(-W/s,0,W/s*2,H/s,'#aac9e0')
 for(let i=0;i<80;i++){let x=rand()*W/s*2-W/s,y=rand()*H/s*.3;poly('#769dbe66',x,y,x+120,y-6,x+46,y+3)}
 poly('#fff0c8',10,-2,65,0,140,32,54,55,290,200,130,200,12,58,103,31)
 tree(208,12,260,'#0a2036');tree(276,25,345,'#081b31');tree(-209,-5,191,'#102338')
 rect(-116,-110,230,114,'#562d32');rect(-116,-110,118,114,'#352436')
 poly('#743e32',-4,-103,55,-178,118,-103)
 for(let y=-99;y<4;y+=9)rect(-115,y,229,2,'#20182b88')
 rect(-79,-187,24,60,'#422839');rect(-83,-191,32,7,'white')
 for(let i=0;i<19;i++)glow(-67+Math.sin(i*.25)*15+i*2,-200-i*6,12+i,'#edfaff35')
 poly('#152139',-148,-99,-76,-180,55,-180,1,-99)
 poly('#d7e9f5',-148,-107,-80,-186,57,-186,133,-105,121,-100,55,-168,0,-100)
 poly('#9ab5d3',-148,-107,-80,-186,57,-186,-3,-107)
 for(let x of [-97,-51,13,76,43]){
 let y=x===43?-130:-75
 glow(x+12,y+16,57,'#ff923699');rect(x-3,y-3,30,39,'#311e27');rect(x,y,24,33,'#ffcb62');rect(x+3,y+1,18,25,'#fff1ad');rect(x+11,y,2,33,'#663625');rect(x,y+15,24,2,'#663625')}
 rect(42,-57,27,60,'#2d2030');rect(46,-53,19,55,'#ffb34f');glow(55,1,60,'#ffc259aa')
 for(let x=-139;x<131;x+=9){let y=x<0?-98:-98-Math.min(x,130-x)*1.19;glow(x,y,9,'#ff9e23');dot(x,y,2,'#fff1a7')}
 tree(-148,23,212,'#082939',true)
 for(let side of [-1,1])for(let i=0;i<11;i++)tree((small?300:W/s*(side<0?.725:.27))*side-i*side*22,125+i*8,(small?230:380)-i*30+rand()*45,'#071b33')
 c.restore()
 let shade=c.createLinearGradient(0,0,small?0:W*.67,small?H*.72:0);shade.addColorStop(0,'#041028aa');shade.addColorStop(.6,'#06133188');shade.addColorStop(1,'#06133100');rect(0,0,W,H,shade)
}
paint();addEventListener('resize',paint)
for(let i=0;i<95;i++){let f=document.createElement('i');f.style.cssText='left:'+rand()*100+'%;animation-delay:-'+rand()*20+'s;animation-duration:'+(6+rand()*15)+'s;width:'+(1+rand()*3)+'px';document.querySelector('#snow').append(f)}
