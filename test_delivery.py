from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 url='http://127.0.0.1:8214/'
 # Small levers for the test: note what a tap found.
 def inject(route):
  res=route.fetch()
  route.fulfill(response=res,body=res.text().replace('local.play(ray','window.played=local.play(ray')+'''
window.middleX=()=>innerWidth-width/2''')
 for w,h in [(1280,820),(390,844)]:
  a=b.new_page(viewport={'width':w,'height':h},has_touch=w<500);errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)))
  a.route('**/sleigh.js',inject)
  a.goto(url,wait_until='domcontentloaded')
  a.evaluate("localStorage.villageLevels=JSON.stringify({visits:[[0,1,2,3,4,5],[0,1,2,3,4,5],[]],found:[],level:3})")
  a.goto(url+'globe.html?chapter=3');a.wait_for_function('!!window.snowGlobe')
  assert not a.locator('#gift,#compass').count() and a.locator('#shake').is_hidden()
  # Every landing answers a tap on its own landmark without opening a conversation.
  for i in range(6):
   a.evaluate('i=>window.snowGlobe.focus(i,()=>0)',i);a.locator('#arrival').filter(has_text='Meet').wait_for(timeout=20000)
   a.wait_for_timeout(1100)
   assert not a.evaluate('/Madrid|Lalibela|San Fernando|Sydney|Santiago|Oaxaca/i.test(document.body.innerText)')
   x=a.evaluate('middleX()')+(-.2*min(w*.6,h) if i==3 and w>500 else -95 if i==3 else 8)
   y=(.6 if i==5 else .57 if i==3 else .16 if i==4 else .4)*h if w>500 else (.5 if i==5 else .47 if i==3 else .3 if i==4 else .37)*h
   a.mouse.click(x,y);assert a.evaluate('window.played')=='scene',(w,i,x,y)
   a.wait_for_timeout(500);assert not a.locator('dialog[open]').count()
   a.click('#shake');a.wait_for_selector('#arrival',state='hidden')
  assert not errors,errors
  print(w,'Landings passed',flush=True)
  a.close()
