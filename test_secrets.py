from playwright.sync_api import sync_playwright
# Find all nine surprises in the snow globe with real taps, on a laptop, a phone and with reduced motion.
FIND="""id=>{
 const d=snowGlobe.debug,s=d.secrets,free=p=>{const q=d.screen(...p),el=document.elementFromPoint(...q);return el?.id==='globe'?q:null}
 const spots=id==='plaque'?[[0,-5.5,11]]:id==='santa'?[[0,6.8,0]]:id==='fox'?s.pines.map(([x,z,k])=>[x,-3+k*1.3,z]):s.spots.filter(n=>n.pick.id===id).map(n=>n.p.toArray())
 for(const p of spots)for(const turn of [0,.3,-.3,.8,-.8,Math.PI]){
  d.cam.theta=(id==='santa'?0:Math.atan2(p[0],p[2]))+turn;d.place()
  const q=free(p),hit=q&&d.pickAt(...q);if(hit?.id===(id==='fox'?'pine':id==='santa'?'knock':id))return q
 }}"""
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 for w,h,motion in [(1366,820,'no-preference'),(390,844,'no-preference'),(390,844,'reduce')]:
  a=b.new_page(viewport={'width':w,'height':h},reduced_motion=motion)
  errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)))
  a.goto('http://127.0.0.1:8214/globe.html?chapter=1')
  a.wait_for_function('!!window.snowGlobe');a.wait_for_timeout(4500)
  chip=lambda:a.locator('#secrets').inner_text()
  assert '0 / 9' in chip()
  a.click('#secrets')
  assert 'top heavy' in a.inner_text('#hint')
  assert not a.evaluate('earned()') and not a.locator('#letter').count()
  # The villagers keep their taps from every side.
  assert a.evaluate("""()=>{const d=snowGlobe.debug;for(let i=0;i<6;i++){d.cam.theta=(30+i*60)*Math.PI/180+Math.PI;d.place();if(d.pickAt(...d.project(i))?.i!==i)return false}return true}""")
  order=['snowman','skater','sled','chimney','fox','plaque','lamps','santa']
  for n,id in enumerate(order,1):
   # Let the scene and the camera settle before the next tap.
   a.wait_for_function('Object.values(snowGlobe.debug.secrets.acts).every(x=>!x.on)&&snowGlobe.debug.secrets.gaze.k<.01')
   at=a.evaluate(FIND,id)
   assert at,id
   for _ in range({'fox':2,'santa':3}.get(id,1)):a.mouse.click(*at)
   a.wait_for_timeout(150)
   assert f'{n} / 9' in chip(),(id,chip())
   assert not a.locator('dialog').is_visible()
  a.wait_for_function('Object.values(snowGlobe.debug.secrets.acts).every(x=>!x.on)')
  for _ in range(4):a.click('#shake')
  a.wait_for_function("document.querySelector('#secrets').textContent.includes('9 / 9')")
  a.wait_for_function('snowGlobe.debug.secrets.acts.finale.on')
  assert 'gold' in a.inner_text('#hint')
  assert not a.locator('#letter').count()
  a.wait_for_function('!snowGlobe.debug.secrets.acts.finale.on')
  # Only now does the letter arrive.
  # It flies in from above, so wait until it has landed.
  a.wait_for_selector('#letter');a.wait_for_timeout(2500)
  a.click('#letter',force=True);a.wait_for_selector('dialog[open]')
  assert '30 minutes' in a.inner_text('dialog') and '2,000 NOK' in a.inner_text('dialog')
  a.click('.bar button')
  assert 'globeSecrets' not in a.evaluate('localStorage.villageLevels') and len(a.evaluate('JSON.parse(localStorage.globeSecrets)'))==9
  a.reload();a.wait_for_function('!!window.snowGlobe')
  assert '9 / 9' in chip()
  # Cabins still lead to their conversations.
  a.click('#people button');a.click('#arrival');a.wait_for_selector('dialog[open]')
  print(w,h,motion,errors)
  assert not errors
  a.close()
