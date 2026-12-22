from playwright.sync_api import sync_playwright
# The camera in all three worlds, the album in the book, and the passport that never gives a place away by itself.
URL='http://127.0.0.1:8214/'
PLACES='/Bergen|G.vle|Lalibela|San Fernando|Sydney|Oaxaca|Oslo|Trondheim|Seattle|Portland|Madrid|Santiago/i.test(document.documentElement.outerHTML)'
# How much light and colour a stored photograph holds, so that a black frame can never pass.
LOOK='''async()=>{const q=(await Prints.list()).at(-1),b=await createImageBitmap(await Prints.photo(q.id)),c=new OffscreenCanvas(60,60),g=c.getContext('2d');g.drawImage(b,0,0,60,60)
 const d=g.getImageData(0,0,60,60).data,seen=new Set();for(let i=0;i<d.length;i+=4)seen.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));return [b.width,b.height,seen.size,q.world]}'''
def go(a,where,ready):
 a.goto(URL+where,wait_until='domcontentloaded');a.wait_for_selector(ready,timeout=90000)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 for w,h,motion in [(1280,820,'no-preference'),(390,844,'no-preference'),(844,390,'reduce')]:
  c=b.new_context(viewport={'width':w,'height':h},reduced_motion=motion,has_touch=w<900,accept_downloads=True);a=c.new_page();a.set_default_timeout(30000);errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)))
  # On the first day everything but the album is locked. It opens from the contents and leads back there.
  go(a,'index.html?page=2','.slot .toc')
  a.locator('.slot .tocart').first.click();a.wait_for_selector('.slot .albumpage.invite');a.wait_for_selector('.leaf',state='detached')
  assert a.evaluate('storybook.at')==11 and not a.locator('.slot .snap').count()
  a.keyboard.press('ArrowLeft');a.wait_for_selector('.leaf',state='attached');a.wait_for_selector('.leaf',state='detached');assert a.evaluate('storybook.at')==2
  a.evaluate("localStorage.villageLevels=JSON.stringify({visits:[[0,1,2,3,4,5],[0,1,2,3,4,5],[1,4]],found:[],level:3})")
  n=0
  def shoot():
   global n
   a.wait_for_function('!dadsCamera.busy');a.keyboard.press('Space');n+=1
   a.wait_for_function('n=>Prints.count()===n',arg=n);a.wait_for_function('!dadsCamera.busy')
   W,H,colours,world=a.evaluate(LOOK);assert W==H and W>=600 and colours>25,(w,n,W,H,colours);return world
  for chapter in (1,2,3):
   go(a,f'globe.html?chapter={chapter}','#camera:visible');a.wait_for_timeout(1500)
   a.keyboard.press('c');a.wait_for_selector('#finder:visible')
   assert a.locator('main').is_hidden() and a.locator('#next').is_hidden()
   box=a.evaluate('dadsCamera.box');assert box['left']>=0 and box['top']>=0 and box['left']+box['width']<=w and box['top']+box['width']<=h
   for s in ['.shutter','#finder .close','#finder .album','[data-film="3"]']:
    r=a.locator(s).bounding_box();assert r['y']>=0 and r['y']+r['height']<=h and r['height']>=44,(w,s,r)
   assert shoot()==chapter-1
   # Turning and zooming still reach the scene while framing.
   if chapter>1:
    pos='snowGlobe.debug.camera.position.toArray().map(v=>+v.toFixed(2)).join()'
    was=a.evaluate(pos);a.keyboard.press('ArrowRight');a.keyboard.press('+');a.wait_for_function(f'w=>{pos}!==w',arg=was)
   else:
    # The opening flight has to land first, since it moves the same camera.
    a.wait_for_function('snowGlobe.debug.cam.dist<=snowGlobe.debug.fit+.001');a.wait_for_timeout(500)
    was=a.evaluate('snowGlobe.debug.cam.dist');x=box['left']+box['width']/2;y=box['top']+box['width']/2
    a.mouse.move(x,y);a.mouse.wheel(0,-300);a.wait_for_function('w=>snowGlobe.debug.cam.dist<w',arg=was)
    zoomed=a.evaluate('snowGlobe.debug.cam.dist');shoot();a.wait_for_timeout(300)
    assert abs(a.evaluate('snowGlobe.debug.cam.dist')-zoomed)<.01
   a.keyboard.press('Escape');a.wait_for_selector('#finder',state='hidden');assert a.locator('#next').is_visible()
   if chapter>1:
    # At a stop, with a film in the camera.
    a.evaluate('snowGlobe.debug.enter(1)');a.wait_for_timeout(700);a.click('#camera');a.click('[data-film="2"]');shoot();a.click('#finder .close')
    assert not a.evaluate(PLACES)
    if motion=='no-preference':
     # Driving and steering go on behind the viewfinder.
     a.evaluate('snowGlobe.debug.turn(29,7)' if chapter==3 else 'snowGlobe.debug.turn(0,.5)')
     a.click('#reins' if chapter==3 else '#shake');a.wait_for_timeout(1300);a.keyboard.press('c');was=a.evaluate(pos)
     if chapter==2:a.keyboard.down('ArrowUp')
     shoot();a.wait_for_function(f'w=>{pos}!==w',arg=was)
     if chapter==2:a.keyboard.up('ArrowUp')
     a.keyboard.press('Escape');assert a.locator('#compass' if chapter==3 else '#cab').is_visible()
  # The album: a caption that stays, a framed copy, and a print that can be put back.
  go(a,'index.html?page=album','.slot .snap');a.locator('.slot .snap').first.click()
  a.fill('.caption','Our village');a.keyboard.press('ArrowLeft');assert a.evaluate('storybook.at')==11
  with a.expect_download() as d:a.click('[data-do=save]')
  assert d.value.suggested_filename.startswith('christmas-snow-globe-')
  a.click('[data-do=close]');a.reload();a.wait_for_selector('.slot .snap');assert a.locator('.slot .cap').first.inner_text()=='Our village'
  a.locator('.slot .snap').first.click();a.click('[data-do=out]');a.wait_for_function('n=>Prints.count()===n-1',arg=n)
  a.click('#undo button');a.wait_for_function('n=>Prints.count()===n',arg=n);assert a.locator('.slot .cap').first.inner_text()=='Our village'
  # The passport: eight stamps, a guess in his own hand, and the name only after lifting the fold.
  go(a,'index.html?page=passport','.slot .passport');here=a.evaluate('storybook.at')
  assert a.locator('.slot [data-page],.slot .k-passport .visa button').count()==(8 if a.evaluate('storybook.mode')=='spread' else 6)
  line=a.locator('.slot [data-guess="2-2"]');line.click();line.press_sequentially('Is it home');line.press('ArrowLeft');assert a.evaluate('storybook.at')==here
  a.locator('.slot [data-stamp="2-2"]').click();assert a.input_value('#closeup [data-guess]')=='Is it home'
  assert not a.evaluate(PLACES);a.click('.flap');a.wait_for_selector('.under b');assert a.evaluate(PLACES)
  a.click('.under button');assert not a.evaluate(PLACES);a.keyboard.press('Escape')
  a.reload();a.wait_for_selector('.slot .passport');assert a.locator('.slot [data-guess="2-2"]').input_value()=='Is it home'
  # A full album says so and keeps what it has.
  if w==1280:
   a.evaluate('''async()=>{const l=await Prints.list(),q=l[0],b=await Prints.photo(q.id);while(Prints.count()<Prints.MAX)await Prints.add({photo:b,small:new Blob([q.small]),world:1})}''')
   go(a,'globe.html?chapter=1','#camera:visible');a.click('#camera');a.click('.shutter');assert 'full' in a.inner_text('.said') and a.evaluate('Prints.count()')==40
   go(a,'index.html?page=newest','.slot .snap');assert a.evaluate('storybook.pages.length')==25 and a.evaluate('storybook.at')==20
  assert not errors,errors
  print(w,h,'Camera, album and passport passed',flush=True);c.close()
