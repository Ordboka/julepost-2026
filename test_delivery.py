from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 url='http://127.0.0.1:8214/'
 # Small levers for the test: jump to a stop, read the sky, and note what a tap found.
 def inject(route):
  res=route.fetch()
  route.fulfill(response=res,body=res.text().replace('local.play(ray','window.played=local.play(ray')+'''
window.over=i=>{position=nodes[i].clone().applyAxisAngle(vec(0,1,0),.05).normalize();heading=vec(0,1,0).cross(position).normalize();reins.view.copy(heading)}
window.sky=()=>({delivered:[...air.delivered],boost:reins?.boost,near:reins?.near})
window.away=()=>{position=geo(-20,-20);heading=geo(-20,70)}
window.middleX=()=>middle
window.hoop=()=>{const p=arc(nodes[0],nodes[1],.37),to=nodes[1].clone();heading=to.addScaledVector(p,-to.dot(p)).normalize();position=p.clone().addScaledVector(heading,-.2).normalize()}''')
 for w,h in [(1280,820),(390,844)]:
  a=b.new_page(viewport={'width':w,'height':h},has_touch=w<500);errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)))
  a.route('**/sleigh.js',inject)
  a.goto(url,wait_until='domcontentloaded')
  a.evaluate("localStorage.villageLevels=JSON.stringify({visits:[[0,1,2,3,4,5],[0,1,2,3,4,5],[]],found:[],level:3})")
  a.goto(url+'globe.html?chapter=3');a.wait_for_selector('#reins')
  assert a.locator('#gift').is_hidden()
  a.click('#reins');a.wait_for_selector('#gift');a.wait_for_timeout(1300)
  # A hoop gives a push that fades again.
  a.evaluate('hoop()');a.wait_for_function('sky().boost>.5',timeout=5000);a.wait_for_function('sky().boost===0',timeout=8000)
  # A stray present is welcome too, but never counts as a delivery.
  a.evaluate('away()');a.wait_for_function('sky().near<0')
  a.keyboard.press('Space');a.wait_for_timeout(2300);assert not a.evaluate('sky().delivered.length')
  for i in range(6):
   a.evaluate('i=>over(i)',i);a.wait_for_function('i=>sky().near===i',arg=i)
   # The space bar, the mouse and a tap all work.
   if i%2:a.keyboard.press('Space')
   elif w<500:a.tap('#gift')
   else:a.click('#gift')
   a.wait_for_function('i=>sky().delivered.includes(i)',arg=i,timeout=6000)
   assert a.locator('#gift span').inner_text()==f'{i+1} / 6'
  assert 'All six presents' in a.locator('#hint').inner_text()
  # Dropping presents is play. Only meeting a guide completes a delivery in the list.
  assert a.evaluate('seen.size')==0
  a.keyboard.press('Escape');a.wait_for_selector('#gift',state='hidden')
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
  print(w,'Presents, hoops and landings passed',flush=True)
  a.close()
