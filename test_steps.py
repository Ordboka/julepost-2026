from playwright.sync_api import sync_playwright
# The way through: from an empty browser to the second chapter with only the button that is named, plus the way back in.
U='http://127.0.0.1:8214/'
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 for w,h in [(1366,768),(390,844)]:
  phone=w<500;c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',has_touch=phone,is_mobile=phone);a=c.new_page();errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)));a.set_default_timeout(30000)
  text=lambda q:a.locator(q).first.inner_text()
  def click(q):a.wait_for_selector('.leaf',state='detached');a.locator(q).first.click()
  def world():a.wait_for_function('!!window.snowGlobe',timeout=120000)
  a.goto(U);click('[data-act=open]')
  if phone:click('#next')
  a.wait_for_selector('.slot .toc');a.wait_for_selector('.leaf',state='detached')
  assert a.locator('.toc .now').count()==1 and 'Start here' in text('.toc .now')
  assert a.evaluate("(e=>e.scrollHeight<=e.clientHeight+1)(document.querySelector('.slot .toc-page'))"),('contents scroll',w)
  click('.toc .now')
  if phone:click('[data-act=intro]')
  click('[data-act=enter]');world()
  assert text('#next')=='Visit the first cabin →' and 'gold button' in text('#hint')
  # He may start anywhere: the guide he has walked up to always comes first.
  a.locator('#people button').nth(2).click();a.wait_for_function("document.querySelector('#next').textContent==='Meet Cora →'")
  click('#next');a.wait_for_selector('dialog[open]');assert 'Context'==text('.person').split('\n')[0] and text('.ask')=='Ask Cora something, if you like'
  assert '✓' in a.locator('#people button').nth(2).inner_text()
  click('.toy-card');assert '2 of 6 pages' in text('.cora-room');a.wait_for_function("document.querySelector('dialog').classList.contains('more')",timeout=5000)
  a.evaluate("document.querySelector('dialog').scrollTop=9999");a.wait_for_function("!document.querySelector('dialog').classList.contains('more')")
  if phone:assert a.evaluate("parseFloat(getComputedStyle(document.querySelector('.t1-note')).fontSize)")>=15
  click('.bar button');click('[data-topic]');assert text('.bar button')=='Back to Cora';click('.bar button')
  click('.bar button >> text=Look around');a.wait_for_function("document.querySelector('#arrival').textContent==='Talk to Cora again →'");assert text('#next')=='Next cabin →'
  for name in ['Ada','Theo','Olive','Penny','Hal']:
   click('#next');a.wait_for_function(f"document.querySelector('#next').textContent==='Meet {name} →'");click('#next');a.wait_for_selector('dialog[open]')
   if phone:assert a.evaluate("(r=>r.left>=0&&r.right<=innerWidth+1)([...document.querySelectorAll('#people button')].find(b=>b.textContent.includes('%s')).getBoundingClientRect())"%name),name
   if name!='Hal':click('.bar button >> text=Look around')
  assert text('.bar .go')=='Next chapter →';click('.bar .go')
  a.wait_for_url('**/index.html?page=5');a.wait_for_selector('#toast.on');assert 'Chapter One complete' in text('#toast')
  # Closing the browser, twice on the cover, keeps the place.
  for _ in range(2):a.goto(U);a.wait_for_selector('[data-act=continue]')
  click('[data-act=continue]');a.wait_for_selector('.leaf',state='detached')
  assert 'Chapter II' in text('#where')
  # The room and the parcels can be opened before the gift. Back from there leads to the contents, not to the cover.
  a.goto(U+'index.html?page=13');a.wait_for_selector('.slot .toc');assert 'Carry on here' in text('.toc .now') and 'Railway' in text('.toc .now')
  # Dad may also step off at a station of his own choice.
  a.goto(U+'globe.html?chapter=2');world();assert text('#next')=='Ride to the first stop →'
  a.locator('#people button').nth(3).click();a.wait_for_function("document.querySelector('#next').textContent==='Meet Max →'");click('#next')
  order=a.evaluate("['.toy-card','.sample','.ask','details'].map(q=>document.querySelector('dialog '+q).getBoundingClientRect().top)");assert order==sorted(order),order
  assert not errors,errors
  print(w,h,'one clear step at a time',flush=True);c.close()
