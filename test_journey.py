from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for w,h in [(1280,820),(390,844)]:
  a=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce')
  errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)))
  a.set_default_timeout(12000)
  url='http://127.0.0.1:8214/'
  a.goto(url,wait_until='domcontentloaded')
  def click(s):
   try:
    a.wait_for_selector(".leaf",state="detached")
    a.locator(s).first.click()
   except:
    print(a.url,errors,a.locator('body').inner_text()[:450].encode());raise
  click('[data-act=open]')
  if w<500:click('#next')
  click('[data-act=toc][data-to="3"]')
  for i in range(3):
   if w<500:click('[data-act=intro]')
   click('[data-act=enter]')
   a.wait_for_function('!!window.snowGlobe')
   print(w,a.locator('h1').inner_text(),flush=True)
   if i==0:click('#shake')
   else:assert a.locator('#shake').is_hidden()
   for k in range(6):
    click('#people button:nth-child('+str(k+1)+')')
    # Every guide waits inside a scene first: a cabin, a station or a landing.
    a.wait_for_selector('#arrival')
    assert not a.locator('dialog').is_visible()
    if k==0:
     a.mouse.move(w*.64,h*.5)
     a.mouse.down()
     a.mouse.move(w*.72,h*.48,steps=3)
     a.mouse.up()
     a.mouse.wheel(0,-100)
     click('#home')
     if i==0:click('#people button')
    click('#arrival')
    if i>0:
     a.wait_for_function("document.querySelector('.postcard img')?.naturalWidth>0")
     assert a.evaluate("! /Bergen|G.vle|Lalibela|San Fernando|Sydney|Oaxaca|Qu?bec|Oslo|Trondheim|Seattle|Portland|Madrid|Santiago/i.test(document.body.innerText)")
    if i==1:
     click('dialog summary')
     assert not a.locator('dialog [data-topic],dialog .wide').count()
     click('.bar button')
     a.wait_for_selector('#arrival')
     continue
    if k==0 and i==2:
     click('dialog .read')
     a.wait_for_selector('.pair')
     click('.bar button')
    click('[data-topic]')
    # From an answer, Back leads to the guide, and Look around closes the conversation.
    click('.bar button')
    click('.bar button >> text=Look around')
    a.wait_for_selector('#arrival')
   click('#next')
   a.wait_for_url('**/index.html?page=*',wait_until='domcontentloaded')
  for _ in range(2):click('[data-act=gift]')
  if w<500:click('#next')
  click('[data-act=choose]')
  print(a.evaluate('JSON.parse(localStorage.villageLevels)'),errors,flush=True)
  assert not errors
  a.close()
