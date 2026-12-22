from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
 def inject(route):
  res=route.fetch()
  s=res.text()
  if 'globe3d.js' in route.request.url:s=s.replace('function frame(ms){','function frame(ms){window.locate=()=>envelopes[0].body.getWorldPosition(new THREE.Vector3()).project(camera);')
  else:s+='\nwindow.locate=()=>mail.getWorldPosition(new T.Vector3()).project(camera)'
  route.fulfill(response=res,body=s)
 a.route('**/globe3d.js',inject)
 a.route('**/worlds.js',inject)
 a.route('**/sleigh.js',inject)
 url='http://127.0.0.1:8214/'
 a.goto(url,wait_until='domcontentloaded')
 a.evaluate("localStorage.villageLevels=JSON.stringify({visits:[[0,1,2,3,4,5],[0,1,2,3,4,5],[]],found:[],level:1});for(const k of ['globeSecrets','railSecrets','skySecrets'])localStorage[k]=JSON.stringify(Array(15).fill(0).map((_,i)=>k+i))")
 for i in range(3):
  a.goto(url+'globe.html?chapter='+str(i+1))
  a.wait_for_function('!!window.locate')
  if not i:
   for _ in range(2):a.mouse.move(55,400);a.mouse.down();a.mouse.move(302,400,steps=16);a.mouse.up()
  a.wait_for_timeout(700)
  v=a.evaluate('locate()')
  x,y=(v['x']+1)*195,(1-v['y'])*422
  print(i,x,y)
  a.mouse.click(x,y)
  a.wait_for_timeout(450)
  print(a.locator('dialog').inner_text()[:60].encode())
 print(a.evaluate('JSON.parse(localStorage.villageLevels).found'))

 assert a.evaluate('JSON.parse(localStorage.villageLevels).found')==[0,1,2]
