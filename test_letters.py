import sys
from playwright.sync_api import sync_playwright
# Find all fifteen secrets of the railway or the flight with real clicks, and see the letter arrive only then.
# Usage: test_letters.py [2|3] [desktop|phone|calm]. The page's own clock is stepped by hand, so slow machines agree.
SIZES={'desktop':(1366,820,'no-preference'),'phone':(390,844,'no-preference'),'calm':(390,844,'reduce')}
VIEWS={2:['0,.5','.6,.5','-.6,.5'],3:['29,7','60,7','62,-30','0,-140','0,-160','15,-150','-10,-120','30,-35']}
chapters=[int(sys.argv[1])] if len(sys.argv)>1 else [2,3]
kinds=[sys.argv[2]] if len(sys.argv)>2 else list(SIZES)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 for chapter in chapters:
  for kind in kinds:
   w,h,motion=SIZES[kind];a=b.new_page(viewport={'width':w,'height':h},reduced_motion=motion);errors=[]
   a.on('pageerror',lambda e:errors.append(str(e)))
   a.goto('http://127.0.0.1:8214/globe.css')
   a.evaluate("l=>localStorage.villageLevels=JSON.stringify({visits:[[0,1,2,3,4,5],[0,1,2,3,4,5],[]],found:[],level:l})",chapter)
   a.goto(f'http://127.0.0.1:8214/globe.html?chapter={chapter}');a.wait_for_function('!!window.snowGlobe?.debug',timeout=60000)
   a.evaluate('snowGlobe.debug.clock.hold()')
   step=lambda sec:a.evaluate('s=>snowGlobe.debug.clock.advance(s,.4)',sec)
   def tap(act):
    for x,y in a.evaluate(f'snowGlobe.debug.where({act})'):
     if a.evaluate('([x,y])=>document.elementFromPoint(x,y)?.id',[x,y])=='globe':
      a.mouse.click(x,y);step(.2);return True
   def play(act):
    name=a.evaluate(act+'.id')
    for _ in range(a.evaluate(act+'.taps||1')):
     if not tap(act):return False
    return a.evaluate('id=>snowGlobe.debug.secrets.had.has(id)',name)
   assert not a.evaluate('earned()')
   # The landmark is tapped where the finger can reach it: not under the guide, the panel or the other secret.
   def landmark(i):
    name=a.evaluate('snowGlobe.debug.local.moment.id')
    assert not a.evaluate('id=>snowGlobe.debug.secrets.had.has(id)',name)
    for x,y in a.evaluate('snowGlobe.debug.where({spots:snowGlobe.debug.local.marks()})'):
     for dx,dy in [(0,0),(0,-25),(-30,0),(30,0),(0,25),(-60,-20),(60,-20)]:
      if a.evaluate("([x,y])=>document.elementFromPoint(x,y)?.id==='globe'&&!snowGlobe.debug.local.secret(new snowGlobe.debug.T.Raycaster(),x/innerWidth*2-1,1-y/innerHeight*2,true)",[x+dx,y+dy]):
       a.mouse.click(x+dx,y+dy);step(.2)
       if a.locator('dialog[open]').count():a.click('.bar button');continue
       if a.evaluate('id=>snowGlobe.debug.secrets.had.has(id)',name):return True
   for i in range(6):
    a.evaluate('i=>snowGlobe.debug.enter(i)',i);step(1)
    assert landmark(i),(chapter,kind,'landmark',i)
    step(13)
    assert play('snowGlobe.debug.local.act'),(chapter,kind,'stop',i)
    assert not a.locator('dialog[open]').count()
    step(13)
    assert not a.evaluate('!!snowGlobe.debug.local.hidden.on'),('still running',i)
   for k in range(3):
    act=f'snowGlobe.debug.map.acts[{k}]';ok=False
    assert not a.locator('#letter').count()
    for view in VIEWS[chapter]:
     a.evaluate(f'snowGlobe.debug.turn({view})');step(1.6)
     if play(act):ok=True;break
    assert ok,(chapter,kind,'map',a.evaluate(act+'.id'))
    if k<2:step(14)
   assert '15 / 15' in a.inner_text('#secrets') and not a.locator('#letter').count()
   step(14)
   # It floats in from outside the picture.
   a.wait_for_function("(r=>r&&r.top>0&&r.bottom<innerHeight)(document.querySelector('#letter')?.getBoundingClientRect())",timeout=30000)
   a.click('#letter',force=True,timeout=9000);a.wait_for_selector('dialog[open]')
   text=a.inner_text('dialog');assert '30 minutes' in text and '2,000 NOK' in text
   assert a.evaluate('JSON.parse(localStorage.villageLevels).found')==[chapter-1]
   a.click('.bar button');assert not errors,errors
   print(chapter,kind,'fifteen secrets, one letter',flush=True);a.close()
