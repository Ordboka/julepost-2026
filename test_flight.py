from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':390,'height':844})
 errors=[]
 a.on('pageerror',lambda e:errors.append(str(e)))
 url='http://127.0.0.1:8214/'
 a.goto(url,wait_until='domcontentloaded')
 a.evaluate("localStorage.villageLevels=JSON.stringify({visits:[[0,1,2,3,4,5],[0,1,2,3,4,5],[]],found:[],level:3})")
 # Shorten the test flight and dwell time without changing the route.
 def speed(route):
  res=route.fetch()
  route.fulfill(response=res,body=res.text().replace('ms+5200','ms+1200').replace('(ms-travel.start)/duration','(ms-travel.start)*9/duration'))
 a.route('**/sleigh.js',speed)
 a.goto(url+'globe.html?chapter=3')
 a.wait_for_function('!!window.snowGlobe')
 a.click('#shake')
 for i,tool in enumerate(a.evaluate('people.map(s=>s.product)')):
  a.locator('#arrival').filter(has_text=tool).wait_for(timeout=7500)
  print(tool.encode(),flush=True)
  if i==5:
   a.click('#arrival')
   assert a.evaluate("stops[5].story") in a.locator('.postcard').inner_text()
 assert not errors,errors
