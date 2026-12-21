from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 a=b.new_page(viewport={'width':1280,'height':820});errors=[]
 a.on('pageerror',lambda e:errors.append(str(e)))
 url='http://127.0.0.1:8214/'
 # A small autopilot steers with the real arrow keys toward the closest star.
 def inject(route):
  res=route.fetch()
  route.fulfill(response=res,body=res.text()+'''
window.pilot=()=>{
 if(!reins)return null
 const s=catchable.filter(s=>!s.got).sort((a,b)=>a.p.angleTo(position)-b.p.angleTo(position))[0]
 if(!s)return {left:0,turn:0}
 const to=s.p.clone().addScaledVector(position,-s.p.dot(position)).normalize(),side=heading.clone().cross(position)
 return {left:catchable.filter(s=>!s.got).length,turn:Math.atan2(to.dot(side),to.dot(heading))}
}
setInterval(()=>{const v=window.auto&&pilot();if(!v)return
 for(const [k,on] of [['ArrowLeft',v.turn<-.09],['ArrowRight',v.turn>.09]])dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k}))
},40)''')
 a.route('**/sleigh.js',inject)
 a.goto(url,wait_until='domcontentloaded')
 a.evaluate("localStorage.villageLevels=JSON.stringify({visits:[[0,1,2,3,4,5],[0,1,2,3,4,5],[]],found:[],level:3})")
 a.goto(url+'globe.html?chapter=3');a.wait_for_selector('#reins')
 a.click('#reins');a.wait_for_selector('#reins',state='hidden')
 a.evaluate('window.auto=true')
 a.wait_for_function("document.querySelector('#hint').textContent.includes('Every star')",timeout=180000)
 print('Caught all eighteen stars')
 # Fly until a stop is close, then land there.
 a.evaluate("window.auto=false");a.wait_for_timeout(300)
 a.locator('#arrival').filter(has_text='Land here').wait_for(timeout=60000)
 a.click('#arrival');a.locator('#arrival').filter(has_text='Meet').wait_for(timeout=20000)
 # In the scene: drop a present, light a firework, and neither opens a conversation.
 a.mouse.click(1120,640);a.mouse.click(820,60);a.wait_for_timeout(600)
 assert not a.locator('dialog[open]').count()
 a.click('#arrival');a.wait_for_selector('dialog[open]')
 assert a.evaluate('seen.size')==1
 assert not errors,errors
 print('Landing and scene play passed')
