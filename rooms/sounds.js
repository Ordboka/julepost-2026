// The small noises of six cabins. Same instruments as the carols: struck bars, hiss and glides.
const tock=[[1,1,.09],[2.4,.4,.05]],brassy=[[1,1,.9],[2.76,.4,.5],[5.4,.2,.25]],thud=[[1,1,.16],[1.7,.4,.1]]
const range=(n,f)=>{for(let k=0;k<n;k++)f(k)}
export const sounds={
 rattle:(t,{strike,hiss,bell})=>{range(9,k=>{strike(900+Math.random()*1600,t+k*.07,.03*(1-k/11),tock);hiss(t+k*.07,{f:2200,q:1,vol:.05*(1-k/10),dur:.06})});bell(t+.1,.04);bell(t+.35,.03)},
 // Ada
 engine:(t,{strike,hiss,glide})=>{glide(t,60,190,1.4,.1,'triangle');range(16,k=>{const s=t+.2+k*(.36-.012*k);hiss(s,{f:760,to:240,q:.8,vol:.1,dur:.15});strike(k%2?147:196,s,.05,thud)});hiss(t+3.6,{f:2600,to:900,q:.6,vol:.08,dur:.9,attack:.1})},
 keys:(t,{strike,hiss})=>{range(5,j=>{range(3+j%2,k=>{const s=t+.25+j*.8+k*.12;strike(1300+Math.random()*500,s,.045,tock);hiss(s,{f:3400,q:1.4,vol:.05,dur:.03})})});strike(2093,t+4.4,.06,brassy)},
 horn:(t,{strike,hz})=>[60,64,67,72,71,67].forEach((n,i)=>strike(hz(n),t+.1+i*.24,.07,[[1,1,.5],[2,.5,.35],[3,.35,.3],[4,.12,.2]])),
 loom:(t,{strike,hiss})=>range(10,k=>{strike(k%2?620:470,t+k*.3,.05,tock);hiss(t+k*.3+.08,{f:1800,to:900,q:.8,vol:.05,dur:.12})}),
 // Theo
 cut:(t,{strike,hiss})=>{hiss(t,{f:500,to:900,q:.7,vol:.09,dur:.9,attack:.3});range(4,k=>{strike(230,t+1.15+k*.2,.12,thud);strike(1568*(1+k*.12),t+1.17+k*.2,.03,'GLASS')});[784,880,988,1175,1319].forEach((f,i)=>strike(f,t+2.3+i*.12,.05,'BOX'))},
 oven:(t,{strike,hiss})=>{strike(190,t,.1,thud);hiss(t+.2,{f:400,to:1400,q:.6,vol:.1,dur:1.1,attack:.3});range(5,i=>strike([659,784,880,1047,1319][i],t+1.1+i*.16,.05,'BOX'))},
 crumble:(t,{strike,hiss})=>range(5,k=>{hiss(t+.2+k*.18,{f:2600,q:.8,vol:.08,dur:.07});strike(520+k*70,t+.2+k*.18,.05,'WOOD')}),
 // Cora
 paper:(t,{hiss})=>{hiss(t,{f:3800,to:2200,q:.8,vol:.09,dur:.4,attack:.12});hiss(t+.75,{f:2600,to:1500,q:.8,vol:.08,dur:.35,attack:.05});hiss(t+1.5,{f:4200,to:1600,q:.9,vol:.06,dur:.7,attack:.2})},
 folder:(t,{hiss,strike})=>{hiss(t,{f:1400,to:3000,q:.8,vol:.08,dur:.5,attack:.2});strike(180,t+1.35,.1,thud);[659,988,1319].forEach((f,i)=>strike(f,t+1.5+i*.1,.045,'GLASS'))},
 meow:(t,{glide,hiss})=>{glide(t+.15,520,760,.16,.05,'triangle');glide(t+.32,760,430,.34,.05,'triangle');range(12,k=>hiss(t+1.9+k*.14,{f:180,q:1.4,vol:k%2?.09:.13,dur:.12,attack:.05}))},
 // Olive
 works:(t,{strike})=>{range(9,k=>strike(k%2?1500:1150,t+k*.16,.035,tock));[784,988,1175,1568].forEach((f,i)=>strike(f,t+2.1+i*.1,.045,'GLASS'));range(8,k=>strike(k%2?1500:1150,t+3.6+k*.14,.035,tock))},
 phone:(t,{strike})=>{range(14,k=>strike(k%2?1480:1760,t+k*.055,.03,brassy));strike(880,t+2.65,.06,'WOOD');strike(698,t+2.95,.07,'WOOD');strike(880,t+3.45,.06,'WOOD');strike(698,t+3.75,.07,'WOOD')},
 plug:(t,{strike,glide})=>{strike(260,t,.12,thud);glide(t+.15,420,90,1.1,.06,'triangle');range(9,k=>strike(k%2?1500:1150,t+1.4+k*.4,.045,tock));glide(t+5,110,440,.5,.05,'triangle')},
 // Penny
 till:(t,{strike,hiss})=>{strike(2093,t,.07,brassy);strike(2637,t+.07,.06,brassy);strike(170,t+.1,.12,thud);range(12,k=>hiss(t+.7+k*.13,{f:2900,q:2,vol:.05,dur:.05}));strike(1568,t+2.4,.05,'GLASS')},
 coins:(t,{strike,bell})=>range(6,k=>{strike(1900+k*110,t+.55+k*.42,.05,brassy);bell(t+.57+k*.42,.012);strike(700,t+.75+k*.42,.04,tock)}),
 stamp:(t,{strike,hiss})=>{hiss(t,{f:900,to:2000,q:.7,vol:.05,dur:.3,attack:.1});strike(140,t+.75,.2,thud);range(8,k=>strike(k%2?659:784,t+1.4+k*.2,.035,'BOX'))},
 // Hal
 clop:(t,{strike,bell})=>{for(const s of [1.1,1.35,1.6,3.6,5.1,5.35,5.6])strike(420+Math.random()*60,t+s,.08,'WOOD');bell(t+1.2,.03);bell(t+5.2,.03);strike(150,t+2.95,.12,thud);strike(330,t+3.7,.05,'WOOD');strike(262,t+3.95,.05,'WOOD');[784,988,1175,1568].forEach((f,i)=>strike(f,t+7.6+i*.1,.06,'GLASS'))},
 droop:(t,{glide,bell,strike})=>{bell(t,.05);glide(t+.5,480,120,1,.06,'triangle');glide(t+4.1,140,520,.6,.05,'triangle');bell(t+4.4,.06);strike(1319,t+4.8,.05,'GLASS')},
 latch:(t,{strike})=>{for(const s of [.15,.4,.65])strike(210,t+s,.13,thud);strike(880,t+1.35,.05,brassy);strike(1175,t+2.3,.05,'GLASS');strike(1568,t+2.42,.05,'GLASS')}
}
