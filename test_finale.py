from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 url='http://127.0.0.1:8214/'
 full="localStorage.villageLevels=JSON.stringify({visits:[[0,1,2,3,4,5],[0,1,2,3,4,5],[0,1,2,3,4,5]],found:[],level:3})"
 for w,h in [(1280,820),(390,844)]:
  a=b.new_page(viewport={'width':w,'height':h});errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)))
  a.goto(url,wait_until='domcontentloaded')
  # Every melody must be as long as its harmony, apart from a shortened last bar.
  assert all(0<=bars-tune<=1 for _,tune,bars in a.evaluate('Carols.audit()'))
  a.evaluate(full);a.goto(url+'?page=9')
  gift=a.locator('.slot .giftart [data-act=gift]')
  for leave in ('button','Escape'):
   if leave=='button':
    gift.click();a.wait_for_timeout(900);gift.click()
   else:
    if w<500:a.click('#prev');a.wait_for_selector('.leaf',state='detached')
    a.locator('.slot .giftart .box .ribbonV rect').first.click()
   a.wait_for_selector('#finale.on',timeout=20000)
   if leave=='button':
    a.locator('#finale button.ready').wait_for(timeout=60000)
    assert a.evaluate('Carols.state.theme')=='finale'
    a.click('#finale button')
   else:a.keyboard.press('Escape')
   a.wait_for_selector('#finale',state='detached');a.wait_for_timeout(900)
   assert a.evaluate('Carols.state.theme')=='book'
  if w<500 and not a.locator('[data-act=choose]').count():a.click('#next')
  a.locator('[data-act=choose]').first.click()
  assert a.evaluate('JSON.parse(localStorage.villageLevels).choice')
  assert not errors,errors
  print(w,'Finale, music and gift choice passed',flush=True)
  a.close()
