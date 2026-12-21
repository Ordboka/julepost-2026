from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_default_timeout(7500)
 page.goto('http://127.0.0.1:8214/',wait_until='domcontentloaded')
 page.evaluate('localStorage.villageLevels=JSON.stringify({level:2,visits:[[0,1,2,3,4,5],[],[]],found:[]})')
 page.goto('http://127.0.0.1:8214/globe.html?chapter=2')
 page.wait_for_function('!!window.snowGlobe')
 page.tap('#people button')
 page.wait_for_selector('#arrival')
 page.wait_for_timeout(1300)
 for x in (237,150):
  page.touchscreen.tap(x,488)
  page.wait_for_selector('dialog[open] .sample')
  assert not page.locator('[data-topic]').count()
  page.tap('.bar button')
  page.wait_for_selector('#arrival')
 page.tap('#shake')
 page.wait_for_selector('#arrival',state='hidden')
 assert page.locator('#shake').inner_text()=='Ride'
 assert not errors,errors
 print('Guide, gift, conversation and map passed')
