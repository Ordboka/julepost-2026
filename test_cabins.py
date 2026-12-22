from playwright.sync_api import sync_playwright
# Step inside all six cabins, touch everything in them and come back out, on a laptop, phones and with reduced motion.
NAMES=['Ada','Theo','Cora','Olive','Penny','Hal']
STATE='({on:snowGlobe.debug.rooms.on,at:snowGlobe.debug.rooms.at,built:[...snowGlobe.debug.rooms.rooms.keys()]})'
# Where a real finger reaches this thing: on the canvas, with nothing on top.
SPOT="""id=>{const c=snowGlobe.debug.rooms,a=c.room.acts.find(x=>x.id===id)
 for(const [x,y,z,r] of a.at)for(const [u,v] of [[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){const q=c.screen(x+u*r,y+v*r,z);if(document.elementFromPoint(...q)?.id==='globe'&&c.pick(...q)?.id===id)return q}}"""
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 for w,h,motion in [(1366,820,'no-preference'),(390,844,'no-preference'),(844,390,'reduce'),(390,844,'reduce')]:
  a=b.new_page(viewport={'width':w,'height':h},reduced_motion=motion)
  a.set_default_timeout(40000)
  errors=[];asked=[]
  a.on('pageerror',lambda e:errors.append(str(e)))
  a.on('console',lambda m:errors.append(m.text) if m.type in('error','warning') and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None)
  a.on('request',lambda r:asked.append(r.url))
  a.goto('http://127.0.0.1:8214/globe.html?chapter=1')
  a.wait_for_function('!!window.snowGlobe')
  # Nothing is fetched or built before the first visit.
  assert not [u for u in asked if any(u.endswith('/rooms/'+n.lower()+'.js') for n in NAMES)]
  assert a.evaluate(STATE)=={'on':False,'at':-1,'built':[]}
  for i,name in enumerate(NAMES):
   a.click(f'#people button:nth-child({i+1})')
   a.wait_for_function(f'snowGlobe.debug.rooms.at==={i}')
   assert f'Meet {name} ' in a.inner_text('#arrival') and not a.locator('dialog').is_visible()
   assert name in a.get_attribute('#globe','aria-label') and 'The globe button takes you back out' in a.inner_text('#hint')
   if motion!='reduce':a.wait_for_timeout(1700)
   acts=a.evaluate('snowGlobe.debug.rooms.room.acts.map(x=>[x.id,[].concat(x.say)])')
   assert 2<=len(acts)<=4
   for id,lines in acts:
    at=a.evaluate(SPOT,id)
    assert at,(name,id,'cannot be reached')
    a.mouse.click(*at)
    assert a.evaluate('id=>snowGlobe.debug.rooms.room.acts.find(x=>x.id===id).on',id),(name,id)
    said=a.inner_text('#remark')
    assert said==name+' '+lines[0],(said,lines)
    assert not any('\u2014' in l for l in lines)
    r=a.locator('#remark').bounding_box()
    assert r['x']>=0 and r['x']+r['width']<=w and r['y']>=0
    assert not a.locator('dialog').is_visible()
   # The sparkles work from the keyboard too, at a size a thumb can hit.
   mark=a.locator('#marks button').first;box=mark.bounding_box()
   assert min(box['width'],box['height'])>43.9 and mark.get_attribute('aria-label'),box
   mark.focus();a.keyboard.press('Enter')
   assert a.evaluate('snowGlobe.debug.rooms.room.acts[0].on') or motion!='reduce'
   # Drag to look around, scroll to step closer. Neither is mistaken for a tap.
   x,y=(w*.66,h*.5) if w>h else (w*.5,h*.42)
   a.mouse.move(x,y);a.mouse.down();a.mouse.move(x-60,y+10,steps=4);a.mouse.up();a.mouse.wheel(0,-200)
   assert a.evaluate('snowGlobe.debug.rooms.room.yaw>.1&&snowGlobe.debug.rooms.room.zoom>1')
   # Talk: every other time by tapping the guide in person.
   if i%2:
    a.mouse.move(x,y);a.mouse.wheel(0,200);a.mouse.move(x-60,y);a.mouse.down();a.mouse.move(x,y,steps=4);a.mouse.up();a.wait_for_timeout(300)
    a.mouse.click(*a.evaluate('(()=>{const c=snowGlobe.debug.rooms,s=c.room.spot.position;return c.screen(s.x,1.0,s.z)})()'))
   else:a.click('#arrival')
   a.wait_for_selector('dialog[open]')
   assert name in a.inner_text('dialog')
   assert a.locator('.bar button').first.inner_text()=='Look around'
   a.click('.bar button')
   assert a.evaluate('snowGlobe.debug.rooms.at')==i
   # Out again: by the Globe button, by Escape, or straight on to the next cabin.
   if i==0:a.click('#home')
   elif i==1:a.locator('#globe').focus();a.keyboard.press('Escape')
   if i<2:
    a.wait_for_function('!snowGlobe.debug.rooms.on')
    assert not a.locator('#arrival').is_visible() and not a.locator('#remark').is_visible() and not a.locator('#marks button').count()
    assert a.evaluate("document.activeElement!==null&&!document.body.classList.contains('indoors')")
   if i==2:
    a.click('#shake');assert a.locator('#remark').is_visible()
  # The rooms hold no secrets and change no saved progress.
  assert '0 / 9' in a.inner_text('#secrets')
  assert not a.evaluate("['globeSecrets','railSecrets','skySecrets'].some(k=>JSON.parse(localStorage[k]||'[]').length)")
  assert not [u for u in asked if not u.startswith(('http://127.0.0.1:','data:','blob:'))]
  # A cabin that cannot be fetched still has someone at the door to talk to.
  a.route('**/rooms/ada.js*',lambda r:r.abort());a.reload();a.wait_for_function('!!window.snowGlobe')
  before=list(errors)
  a.click('#people button');a.wait_for_selector('dialog[open]')
  assert 'Ada' in a.inner_text('dialog') and not a.evaluate('snowGlobe.debug.rooms.on')
  print(w,h,motion,before)
  assert not before
  a.close()
