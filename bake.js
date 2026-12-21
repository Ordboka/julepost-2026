import * as T from './vendor/three.module.min.js'

// Melt every still piece of a scene into a few meshes, so a crowded street costs a phone
// no more than a handful of draws. Mark anything that moves with userData.live.
const paint=new T.MeshStandardMaterial({vertexColors:true}),shine=new T.MeshBasicMaterial({vertexColors:true})
export function bake(parent){
 parent.updateMatrixWorld(true)
 const home=parent.matrixWorld.clone().invert(),groups=new Map()
 const still=o=>{
  if(o.userData.live)return
  if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent&&!o.userData.flat&&o.visible){
   const m=o.material,plain=!m.map&&(m.isMeshStandardMaterial?m.metalness===0&&m.roughness===1&&!m.emissive.getHex():m.isMeshBasicMaterial&&m.fog)&&m.side===T.FrontSide
   const target=plain?m.isMeshStandardMaterial?paint:shine:m
   if(!m.isShaderMaterial){if(!groups.has(target))groups.set(target,[]);groups.get(target).push(o)}
  }
  o.children.forEach(still)
 }
 parent.children.forEach(still)
 const v=new T.Vector3(),n=new T.Matrix3(),at=new T.Matrix4()
 for(const [material,list] of groups){
  let count=0,length=0
  for(const o of list){count+=o.geometry.attributes.position.count;length+=o.geometry.index?.count??o.geometry.attributes.position.count}
  const pos=new Float32Array(count*3),nor=new Float32Array(count*3),col=material.vertexColors?new Float32Array(count*3):null,index=new Uint32Array(length)
  let p=0,k=0
  for(const o of list){
   const g=o.geometry,a=g.attributes.position,b=g.attributes.normal,c=o.material.color
   at.multiplyMatrices(home,o.matrixWorld);n.getNormalMatrix(at)
   for(let j=0;j<a.count;j++){
    v.fromBufferAttribute(a,j).applyMatrix4(at).toArray(pos,(p+j)*3)
    v.fromBufferAttribute(b,j).applyMatrix3(n).normalize().toArray(nor,(p+j)*3)
    if(col)c.toArray(col,(p+j)*3)
   }
   const total=g.index?.count??a.count
   for(let j=0;j<total;j++)index[k++]=p+(g.index?g.index.getX(j):j)
   p+=a.count
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3))
  if(col)g.setAttribute('color',new T.BufferAttribute(col,3))
  g.setIndex(new T.BufferAttribute(index,1));parent.add(new T.Mesh(g,material))
 }
 // Children first, so live pieces hanging inside a baked one keep their place.
 for(const list of groups.values())for(const o of list){
  if(o.children.some(c=>c.userData.live||c.isSprite))o.visible=true,o.geometry=empty
  else o.removeFromParent()
 }
 return parent
}
const empty=new T.BufferGeometry()
