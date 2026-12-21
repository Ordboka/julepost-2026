import * as T from './vendor/three.module.min.js'

// Reuse the active WebGL context to photograph each miniature once, without
// the passing train, labels, or other stops obscuring the view.
export function preparePostcards(renderer,models,rail){
 const pictures=new Map()
 window.stopPicture=i=>{
  if(pictures.has(i))return pictures.get(i)
  const scene=new T.Scene(),model=models[i].clone()
  model.position.set(0,0,0);model.quaternion.identity();model.scale.setScalar(1);model.visible=true
  model.traverse(o=>{
   if(o.isSprite&&o.renderOrder>=5)o.visible=false
  })
  scene.add(model,new T.HemisphereLight(0xffedd2,0xb4d4ff,1.8))
  const sun=new T.DirectionalLight(0xffecd9,2.45);sun.position.set(-4,6,5);scene.add(sun)
  const rim=new T.DirectionalLight(0xffbe73,1.2);rim.position.set(3,5,-6);scene.add(rim)
  const a=rail?3.46:1.56,y=rail?1.34:.64
  const camera=new T.OrthographicCamera(-a,a,a*.8,-a*.8,.01,64)
  camera.position.set(3.6,y+5.6,14);camera.lookAt(0,y,0)
  const old=renderer.getRenderTarget(),target=new T.WebGLRenderTarget(460,368,{samples:4})
  target.texture.colorSpace=T.SRGBColorSpace
  const pixels=new Uint8Array(460*368*4)
  try{
   renderer.setRenderTarget(target);renderer.render(scene,camera)
   renderer.readRenderTargetPixels(target,0,0,460,368,pixels)
  }finally{renderer.setRenderTarget(old);target.dispose()}
  const canvas=document.createElement('canvas');canvas.width=460;canvas.height=368
  const ctx=canvas.getContext('2d'),data=ctx.createImageData(460,368)
  for(let row=0;row<368;row++)data.data.set(pixels.subarray(row*1840,(row+1)*1840),(367-row)*1840)
  ctx.putImageData(data,0,0)
  const url=canvas.toDataURL()
  pictures.set(i,url)
  return url
 }
}
