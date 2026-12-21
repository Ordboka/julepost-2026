from playwright.sync_api import sync_playwright
# Drive the train with the real button and keys: six presents, six stations, no way to lose.
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 url='http://127.0.0.1:8214/'
 for w,h in [(1366,820),(390,844)]:
  a=b.new_page(viewport={'width':w,'height':h},has_touch=w<500);errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)))
  def inject(route):
   res=route.fetch()
   route.fulfill(response=res,body=res.text()+'\nwindow.trainState=()=>({at:train,speed:line.speed,docked:line.docked})')
  a.route('**/worlds.js',inject)
  a.goto(url+'globe.css')
  a.evaluate("localStorage.villageLevels=JSON.stringify({visits:[[0,1,2,3,4,5],[],[]],found:[],level:2})")
  a.goto(url+'globe.html?chapter=2');a.wait_for_function('!!window.trainState')
  assert not a.locator('#go').is_visible()
  a.click('#shake');a.wait_for_selector('#go')
  assert a.locator('#shake').inner_text()=='Map'
  # Every control sits inside the free part of the screen and is big enough for a thumb.
  top,bottom=(a.locator('section').bounding_box(),a.locator('.tray').bounding_box())
  for s in ('#go','#whistle'):
   r=a.locator(s).bounding_box();assert min(r['width'],r['height'])>=44
   if w<500:assert r['y']>top['y']+top['height'] and r['y']+r['height']<=bottom['y'],r
  g=a.locator('#go').bounding_box();x,y=g['x']+g['width']/2,g['y']+g['height']/2
  stops=0
  for i in range(6):
   # Alternate between the button and the up arrow.
   if i%2:a.keyboard.down('ArrowUp')
   else:a.mouse.move(x,y);a.mouse.down()
   for _ in range(500):
    s=a.evaluate("({coach:document.querySelector('#coach').hidden?'':document.querySelector('#coach').textContent,ready:document.querySelector('#go').classList.contains('ease')})")
    if 'Sheep' in s['coach']:
     if i%2:a.keyboard.press('Space')
     else:a.evaluate("document.querySelector('#whistle').click()")
     a.wait_for_timeout(300)
    if s['ready']:break
    a.wait_for_timeout(30)
   if i%2:a.keyboard.up('ArrowUp')
   else:a.mouse.up()
   a.wait_for_function('trainState().docked>=0',timeout=15000);stops+=1
   a.wait_for_function(f"document.querySelectorAll('#cargo .done').length>={stops}",timeout=6000);a.wait_for_timeout(1500)
  assert a.locator('#cargo .done').count()==6
  assert 'Every present' in a.locator('#hint').inner_text()
  # Step off, look around, and come straight back to the cab.
  a.click('#arrival');a.locator('#arrival').filter(has_text='Meet').wait_for(timeout=9000)
  assert not a.locator('#go').is_visible() and not a.locator('dialog[open]').count()
  a.click('#arrival');a.wait_for_selector('dialog[open]');a.click('.bar button');a.wait_for_selector('#arrival')
  assert a.locator('#shake').inner_text()=='Ride'
  a.click('#shake');a.wait_for_selector('#go')
  # Nothing pressed: the train rolls to a stop by itself and stays put.
  a.wait_for_timeout(3500);one=a.evaluate('trainState()');a.wait_for_timeout(500);assert one['speed']==0 and a.evaluate('trainState().at')==one['at']
  a.keyboard.press('Escape');assert a.locator('#shake').inner_text()=='Ride' and not a.locator('#go').is_visible()
  assert not errors,errors
  print(w,'Delivered six presents and stepped off');a.close()
 # Calm mode keeps the ride, without the driving.
 a=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
 a.goto(url+'globe.css');a.evaluate("localStorage.villageLevels=JSON.stringify({visits:[[0,1,2,3,4,5],[],[]],found:[],level:2})")
 a.goto(url+'globe.html?chapter=2');a.wait_for_function('!!window.snowGlobe');a.click('#shake')
 assert not a.locator('#go').is_visible() and a.locator('#shake').inner_text()=='Map'
 a.click('#people button');a.wait_for_selector('#arrival');print('Reduced motion passed')
