import * as T from './vendor/three.module.min.js'

// The numbers behind the painted Earth: noise, coasts, mountains, deserts and weather.
// Everything is worked out once at modest resolution; the shaders add the fine grain.
const tau=Math.PI*2,rad=Math.PI/180,{clamp}=T.MathUtils,step=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
// A real range is [height, half-width in degrees, lon, lat, lon, lat…] along its crest.
const ranges=[
 [1,4.2,-134,60,-125,54,-117,49,-111,43,-106,37,-105,32],[.9,3,-153,62,-143,61.5,-134,59],[.7,1.8,-121.5,49,-121.5,42,-118.5,36],[.6,2.4,-107,28,-101,20,-96,16.5],[.42,2.4,-84,35,-77,41,-70,45.5],
 [.8,2.6,-74,8,-77.5,0],[1.05,2.9,-77.5,0,-77,-9,-70,-16,-67,-22,-69.5,-32,-72,-42,-73,-51],[.32,5,-46,-17,-42,-12],[.8,9,-44,63,-40,70,-38,77],
 [.85,2.7,7,60,12,64.5,18,68.5],[.95,1.9,6.2,44.7,9.5,46.6,14,47.2],[.5,1.3,-1.5,42.8,2.5,42.4],[.5,1.6,19,49,25,47.5,24.5,45.5],[.7,2,-8,31.5,-2,33.5,6,35.5],[.8,1.7,40,43.5,48,41.3],[.5,2.4,59,52,59,60,65,67],
 [.7,3,42,38,50,32.5,57,28.5],[1.35,3.4,67,35,74,35.8,80,31,87,28.6,95,28.6],[.75,6.5,80,34.5,96,35],[.9,2.4,69,40.5,78,42,88,43.6],[.75,3.4,86,49.5,95,50.5,104,52],[.6,4.5,120,58,132,66,146,65,158,64],[.7,1.8,157,53,162,58],
 [.75,1.5,132,34,137.6,36,141,40],[.45,1.5,142,43.3,143.5,43.5],[.7,3.4,38,13,39,7],[.6,2.6,36,1,34,-9],[.55,2.2,30,-28.5,27,-32],[.5,2.4,145,-17,151,-26,149,-36],[.85,1.3,168.6,-45,172.3,-42.5],[.8,1.7,136,-4,146,-7],
 [.5,1.7,114,1,117,5],[.5,2.4,98,25,101,18],[.45,1.6,47.5,-16,46.5,-22],[.6,1.8,-19,64.8,-17,64.8],[.5,9,-80,-79,-20,-80],[.6,9,30,-78,120,-78],[.8,3,165,-73,175,-83],[.7,2.5,-66,-67,-70,-75],[.8,5,-90,80,-75,78]]
// Painted patches of climate, [lon, lat, half-width, half-height, strength].
const dry=[[-4,22,16,9,1.1],[17,23,16,9,1.1],[30,22,7,8,1],[47,22,10,9,1.1],[58,32,9,6,.8],[62,41,9,5,.8],[84,39.5,9,3.5,1],[104,42.5,11,4.5,.9],[71,27,4,4,.8],[127,-25,13,8,1.05],[139,-27,7,7,.9],[20,-23,7,7,.9],[-69.5,-23,2.5,8,1],[-112,34,7,6,.9],[-103,28,4,5,.7],[-68,-42,3,7,.7],[46,7,5,5,.8],[-41,-9,4,4,.5]]
const mild=[[0,49,13,8,.9],[-126,51,5,7,.8],[12,43,20,5,.6],[135,34,7,4,.7]],lush=[[-62,-4,13,9,1],[21,0,10,6,1],[110,1,19,9,1],[143,-6,8,5,.9],[100,16,7,8,.7],[-85,13,7,6,.8],[-48,-24,5,6,.6]]
const lakes=[[-87.5,47.6,3,1],[-87,44,.9,2.3],[-82.3,44.8,1.6,1.2],[-81,42.2,1.9,.6],[-77.8,43.6,1.6,.5],[33,-1.2,1.5,1.5],[107.5,53.4,.8,1.6],[-114,61.8,1.9,.7],[-121,66,1.6,.8]]
// Slow storms turn over the oceans, [lon, lat, radius in degrees, turns].
const storms=[[-38,47,17,1.5],[-152,42,19,1.6],[170,-49,20,-1.6],[-25,-46,18,-1.5],[84,-41,20,-1.6],[-58,24,10,1.3],[140,21,10,1.4],[72,-14,10,-1.3],[-105,-44,18,-1.5],[-3,70,13,1.3]]

const N=64
function noiseBox(random){
 // Four tiling layers in one box: two cloudy ones, a finer one, and loose glitter.
 const data=new Uint8Array(N**3*4),sum=new Float32Array(N**3)
 for(const [ch,octaves] of [[0,[4,8,16]],[1,[8,16,32]],[2,[4,8,16]]]){
  sum.fill(0);let gain=.56
  for(const k of octaves){
   const lattice=Float32Array.from({length:k**3},random),i0=[],i1=[],f=[]
   for(let i=0;i<N;i++){const u=i*k/N,a=Math.floor(u),x=u-a;i0.push(a);i1.push((a+1)%k);f.push(x*x*(3-2*x))}
   const row=new Float32Array(k)
   for(let z=0,o=0;z<N;z++)for(let y=0;y<N;y++){
    const a=(i0[z]*k+i0[y])*k,b=(i0[z]*k+i1[y])*k,c=(i1[z]*k+i0[y])*k,d=(i1[z]*k+i1[y])*k,v=f[y],w=f[z]
    for(let x=0;x<k;x++){const p=lattice[a+x]+(lattice[b+x]-lattice[a+x])*v;row[x]=p+(lattice[c+x]+(lattice[d+x]-lattice[c+x])*v-p)*w}
    for(let x=0;x<N;x++,o++){const p=row[i0[x]];sum[o]+=gain*(p+(row[i1[x]]-p)*f[x])}
   }
   gain*=.5
  }
  for(let o=0;o<sum.length;o++)data[o*4+ch]=255*clamp((sum[o]/.98-.5)*1.7+.5,0,1)
 }
 for(let o=0;o<sum.length;o++)data[o*4+3]=255*random()
 const map=new T.Data3DTexture(data,N,N,N);map.format=T.RGBAFormat
 map.wrapS=map.wrapT=map.wrapR=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 const read=(ch,x,y,z)=>{
  x=x*N-.5;y=y*N-.5;z=z*N-.5
  const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=x-a,v=y-b,w=z-c,x0=a&63,x1=a+1&63,y0=(b&63)*N,y1=(b+1&63)*N,z0=(c&63)*4096,z1=(c+1&63)*4096
  let i=z0+y0,j=data[(i+x0)*4+ch];const p=j+(data[(i+x1)*4+ch]-j)*u
  i=z0+y1;j=data[(i+x0)*4+ch];const q=p+(j+(data[(i+x1)*4+ch]-j)*u-p)*v
  i=z1+y0;j=data[(i+x0)*4+ch];const r=j+(data[(i+x1)*4+ch]-j)*u
  i=z1+y1;j=data[(i+x0)*4+ch];return (q+(r+(j+(data[(i+x1)*4+ch]-j)*u-r)*v-q)*w)/255
 }
 return {map,read}
}
function blur(a,b,w,h,r){
 const k=1/(2*r+1)
 for(let y=0;y<h;y++){const o=y*w;let s=0;for(let i=-r;i<=r;i++)s+=a[o+(i+w)%w];for(let x=0;x<w;x++){b[o+x]=s*k;s+=a[o+(x+r+1<w?x+r+1:x+r+1-w)]-a[o+(x<r?x-r+w:x-r)]}}
 // Whole rows at a time: far kinder to the memory cache than walking down columns.
 const s=new Float32Array(w);for(let i=-r;i<=r;i++){const o=Math.max(0,i)*w;for(let x=0;x<w;x++)s[x]+=b[o+x]}
 for(let y=0;y<h;y++){const o=y*w,p=Math.min(h-1,y+r+1)*w,q=Math.max(0,y-r)*w;for(let x=0;x<w;x++){a[o+x]=s[x]*k;s[x]+=b[p+x]-b[q+x]}}
}
const texture=(data,w,h,format)=>{
 const t=new T.DataTexture(data,w,h,format);t.wrapS=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t
}
// Shape the land outline into a canvas path. Shared by the coasts and the city lights.
export function trace(c,land,w,h){
 c.beginPath();for(const p of land){p.forEach(([lon,lat],i)=>c[i?'lineTo':'moveTo']((180+lon)*w/360,(90-lat)*h/180));c.closePath()}
}
export function terrain(land,R,calm){
 let seed=20241;const random=()=>(seed=seed*16807%2147483647)/2147483647
 const noise=noiseBox(random)
 // Coast: land fades into sea over a few pixels, so the shader can find a crisp shoreline at any zoom.
 const W=1024,H=512,a=document.createElement('canvas');a.width=W;a.height=H;const c=a.getContext('2d',{willReadFrequently:true})
 c.fillRect(0,0,W,H);trace(c,land,W,H);c.fillStyle='#fff';c.fill()
 c.fillStyle='#000';for(const [x,y,rx,ry] of lakes){c.beginPath();c.ellipse((180+x)*W/360,(90-y)*H/180,rx*W/360,ry*H/180,0,0,7);c.fill()}
 const pixels=c.getImageData(0,0,W,H).data,[near,peak,high,work]=Array.from({length:4},()=>new Float32Array(W*H))
 // Rows run south to north, the way textures are read.
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)near[i]=pixels[((H-1-y)*W+x)*4]/255
 blur(near,work,W,H,1);blur(near,work,W,H,1)
 const wide=near.slice();for(const r of [4,9,14])blur(wide,work,W,H,r)
 for(const [tall,girth,...p] of ranges)for(let k=0;k<p.length-2;k+=2){
  const [x0,y0,x1,y1]=p.slice(k,k+4),squash=Math.cos((y0+y1)/2*rad),reach=girth*2.1,dx=(x1-x0)*squash,dy=y1-y0,d2=dx*dx+dy*dy||1
  for(let y=Math.max(0,(Math.min(y0,y1)-reach+90)*H/180|0);y<Math.min(H,(Math.max(y0,y1)+reach+90)*H/180);y++)for(let x=(Math.min(x0,x1)-reach/squash+180)*W/360|0;x<(Math.max(x0,x1)+reach/squash+180)*W/360;x++){
   const u=(x*360/W-180-x0)*squash,v=y*180/H-90-y0,f=clamp((u*dx+v*dy)/d2,0,1),q=((u-f*dx)**2+(v-f*dy)**2)/girth**2,o=y*W+(x+W)%W
   if(q<4.4)peak[o]=Math.max(peak[o],tall*Math.exp(-q*1.15))
  }
 }
 const cosine=Float32Array.from({length:W},(_,x)=>Math.cos((x/W-.5)*tau)),sine=Float32Array.from({length:W},(_,x)=>Math.sin((x/W-.5)*tau))
 for(let y=0;y<H;y++){
  const lat=((y+.5)/H-.5)*Math.PI,cos=Math.cos(lat),sy=Math.sin(lat)
  for(let x=0;x<W;x++){
   const i=y*W+x;if(near[i]<.12)continue
   const px=cos*sine[x],pz=cos*cosine[x],n=noise.read(0,px*1.3+.3,sy*1.3,pz*1.3),g=noise.read(1,px*1.45,sy*1.45+.2,pz*1.45),m=peak[i]*(.72+.56*n)
   // Folded noise makes sharp crests with valleys between them.
   const fold=1-Math.abs(g*2-1),fine=m>.12?1-Math.abs(noise.read(1,px*3.7+.1,sy*3.7,pz*3.7)*2-1):.5,crest=fold*fold*(.55+.75*fine)
   high[i]=step(.3,.72,near[i])*(.17+.16*n+m*(.16+.98*crest)+.12*crest*(1-m)*n)
  }
 }
 const ground=new Uint8Array(W*H*4),pack=v=>255*clamp(v*.25+.5,0,1)
 for(let y=0;y<H;y++){
  const cos=Math.max(.12,Math.cos(((y+.5)/H-.5)*Math.PI)),up=Math.min(H-1,y+1)*W,down=Math.max(0,y-1)*W
  for(let x=0;x<W;x++){
   const i=y*W+x,o=i*4;ground[o]=pack((high[y*W+(x+1)%W]-high[y*W+(x+W-1)%W])*3.4/cos);ground[o+1]=pack((high[up+x]-high[down+x])*3.4);ground[o+2]=255*clamp(high[i]/1.3,0,1);ground[o+3]=255*wide[i]
  }
 }
 const bw=256,bh=128,climate=new Uint8Array(bw*bh*4),patch=(list,lon,lat)=>{let s=0;for(let i=0;i<list.length;i++){const p=list[i],u=(lon-p[0])/p[2],v=(lat-p[1])/p[3],q=u*u+v*v;if(q<4)s=Math.max(s,p[4]*Math.exp(-q*.9))}return Math.min(1,s)}
 for(let y=0,o=0;y<bh;y++)for(let x=0;x<bw;x++,o+=4){const lon=(x+.5)*360/bw-180,lat=(y+.5)*180/bh-90;climate[o]=255*patch(dry,lon,lat);climate[o+1]=255*patch(mild,lon,lat);climate[o+2]=255*patch(lush,lon,lat)}
 // Weather: warped noise in bands, wound up round each storm.
 const cw=512,ch=256,sky=new Uint8Array(cw*ch),p=new T.Vector3(),axes=storms.map(([lon,lat,r,turn])=>({v:direction(lat,lon),r:r*rad,edge:Math.cos(r*rad),turn}))
 for(let y=0,o=0;y<ch;y++){
  const lat=(y+.5)*180/ch-90
  for(let x=0;x<cw;x++,o++){
   direction(lat,(x+.5)*360/cw-180,p);let extra=0
   for(const s of axes){const near=p.dot(s.v);if(near>s.edge){const d=Math.acos(Math.min(1,near))/s.r,k=(1-d)**2;p.applyAxisAngle(s.v,s.turn*tau*k*.62);extra=Math.max(extra,step(0,.45,1-d)*step(.02,.16,d)*.21)}}
   const a=noise.read(2,p.x*.7,p.y*.9,p.z*.7),b=noise.read(0,p.x*.9+a*.3,p.y*1.7+a*.22,p.z*.9+.4)
   sky[o]=255*clamp(b*.72+a*.28+extra-.1*step(12,24,Math.abs(lat))*step(40,28,Math.abs(lat)),0,1)
  }
 }
 const red=new Uint8Array(W*H);for(let i=0;i<red.length;i++)red[i]=near[i]*255
 // Terrain stays low around the six stops, and never rises to meet the sleigh.
 const spot=new T.Vector3()
 const cell=(lat,lon)=>Math.min(H-1,(lat+90)*H/180|0)*W+((lon+180)*W/360|0)%W
 const heightAt=(lat,lon)=>{
  let x=(lon+180)*W/360-.5,y=clamp((lat+90)*H/180-.5,0,H-1.01);const a=Math.floor(x),b=Math.floor(y);x-=a;y-=b
  const at=(i,j)=>high[(b+j)*W+(a+i+W)%W],v=(at(0,0)*(1-x)+at(1,0)*x)*(1-y)+(at(0,1)*(1-x)+at(1,1)*x)*y
  direction(lat,lon,spot);let near=1;for(const n of calm)near=Math.min(near,step(.03,.34,n.angleTo(spot)))
  return Math.min(.26,v*(.13+.07*near))
 }
 return {
  coast:texture(red,W,H,T.RedFormat),ground:texture(ground,W,H,T.RGBAFormat),climate:texture(climate,bw,bh,T.RGBAFormat),cover:texture(sky,cw,ch,T.RedFormat),noise:noise.map,random,
  // How far the land rises above the sea at a place.
  height:heightAt,
  land:(lat,lon)=>near[cell(lat,lon)],mountain:(lat,lon)=>peak[cell(lat,lon)],
  dry:(lat,lon)=>patch(dry,lon,lat),lush:(lat,lon)=>patch(lush,lon,lat),
  grove:v=>noise.read(0,v.x*2.3,v.y*2.3,v.z*2.3)
 }
}
export function direction(lat,lon,v=new T.Vector3()){const c=Math.cos(lat*rad);return v.set(c*Math.sin(lon*rad),Math.sin(lat*rad),c*Math.cos(lon*rad))}
