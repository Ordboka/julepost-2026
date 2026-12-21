from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':1220,'height':1080},reduced_motion='reduce')
 a.on('pageerror',lambda e:print(str(e).encode()))
 a.on('console',lambda m:print(m.text[:160].encode()) if m.type=='error' else None)
 url='http://127.0.0.1:8214/'
 a.goto(url,wait_until='domcontentloaded')
 a.evaluate("localStorage.villageLevels=JSON.stringify({visits:[[0,1,2,3,4,5],[0,1,2,3,4,5],[]],found:[],level:1})")
 for i in range(3):
  a.evaluate('i=>localStorage.villageLevels=JSON.stringify({visits:[0,1,2].map(k=>k<i?[0,1,2,3,4,5]:[]),found:[],level:i+1})',i)
  a.goto(url+'globe.html?chapter='+str(i+1))
  a.wait_for_timeout(1000)
  print(a.locator('h1').inner_text(),a.evaluate('!!window.snowGlobe'))
  a.screenshot(path='plate%d.png'%i,clip={'x':420,'y':0,'width':800,'height':1080})
