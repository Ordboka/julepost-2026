from playwright.sync_api import sync_playwright
# The hands-on toys of chapters two and three: play each one with real clicks, check the sums, and that nothing scrolls sideways.
URL='http://127.0.0.1:8214/'
SEED='''localStorage.villageLevels??='{"level":3,"found":[],"visits":[[0,1,2,3,4,5],[0,1,2,3,4,5],[0,1,2,3,4,5]],"choice":""}';'''
SLIDE="([q,v])=>{const e=document.querySelector(q);e.value=v;e.dispatchEvent(new Event('input'))}"
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 for w,h,motion in [(1280,820,'reduce'),(390,844,'reduce'),(390,844,'no-preference'),(820,1180,'reduce'),(844,390,'reduce')]:
  a=b.new_page(viewport={'width':w,'height':h},reduced_motion=motion);errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)));a.add_init_script(SEED);a.set_default_timeout(30000)
  click=lambda q:a.locator(q).first.click()
  text=lambda q:a.locator(q).first.inner_text()
  def chapter(n):
   a.goto(f'{URL}globe.html?chapter={n}');a.wait_for_function('!!window.snowGlobe',timeout=120000)
  def play(i):
   a.evaluate('i=>talk(i)',i);assert a.locator('.toy-card').count()==1;click('.toy-card');assert a.locator('dialog.toy .toy-box').count();fits()
  def fits():assert a.evaluate("(m=>m.scrollWidth<=m.clientWidth)(document.querySelector('dialog'))"),('sideways',w)
  def tried():
   a.wait_for_selector('.tb-take:not([hidden])');fits();click('.bar button');assert 'Tried it' in text('.toy-card')
  chapter(2)
  # Sam: a zero, a rounding that comes up short, the repair, and an undo.
  play(0);assert text('.sam output')=='200 kr'
  for _ in range(3):click('[aria-label="Less: People"]')
  assert text('.sam output')=='Infinity';click('text=Handle zero');assert text('.sam output')=='Who pays?' and a.locator('.sam pre .add').count()==1
  for _ in range(3):click('[aria-label="More: People"]')
  for _ in range(4):click('[aria-label="More: Bill"]')
  assert text('.sam output').startswith('333.33');click('text=Round to whole');assert '999 of 1,000' in text('.sam-dial small')
  click('[data-run]');a.wait_for_function("document.querySelectorAll('.sam .bad,.sam .ok').length===4");assert a.locator('.sam .bad').count()==1
  click('text=Never leave');assert text('.sam output')=='334 kr';click('text=skip the wine');click('text=10% tip')
  click('[data-run]');a.wait_for_function("document.querySelectorAll('.sam .ok').length===5")
  click('[data-undo]');click('[data-undo]');assert text('.sam output')=='334 kr';assert a.locator('.sam-saves button').count()==6;tried()
  # Liv: five papers become two sources.
  play(1);seen=[]
  for i in (1,0,2,3,4):click(f'.liv .c{i}');seen.append(text('.liv-n b'))
  assert seen==['4','4','4','3','2'],seen
  click('.liv-gather');tried()
  # Iris: a poor photo is misread by the real reader, a good one is not.
  play(2);assert a.locator('.iris-tape .doubt,.iris-tape .lost').count()>5
  a.evaluate(SLIDE,['[data-k=focus]',64]);a.evaluate(SLIDE,['[data-k=light]',55]);a.wait_for_function("document.querySelectorAll('.iris-tape .sure').length===12")
  assert 'It adds up' in text('.iris-sum') and '388' in text('.iris-sum')
  a.evaluate(SLIDE,['[data-k=light]',100]);a.wait_for_function("document.querySelectorAll('.iris-tape .lost').length>2")
  for n in ('Name','Phone','Card','Signature'):click(f'.iris-hide >> text={n}')
  assert a.locator('.iris-hide [aria-pressed=true]').count()==4;tried()
  # Max: the formula follows, the pasted total doesn't, and two stories give the same profit.
  play(3);a.evaluate(SLIDE,['.max input',140000]);assert '240,000' in text('[data-c=F]') and '220,000' in text('[data-c=P]') and '25.7%' in text('[data-c=C4]')
  click('text=A possible why')
  for s in (0,1):click(f'[data-s="{s}"]');assert text('.max-eq').endswith('= 36,000'),text('.max-eq')
  tried()
  # Alex: all AI loses 8,000 kr, a person at the last box catches it.
  play(4);ends=lambda:a.wait_for_function("document.querySelector('.alex-run').textContent.startsWith('Send')&&document.querySelectorAll('.alex-mail button').length===10")
  dials=lambda:[x.inner_text() for x in a.locator('.alex-out b').all()]
  click('.alex-run');ends();assert dials()==['0 min','0.80 kr','2'] and '8,000' in text('.alex-news li'),dials()
  for i,who in enumerate(['rule','ai','ai','you']):click(f'[data-i="{i}"][data-w={who}]')
  click('.alex-run');ends();a.wait_for_function("document.querySelectorAll('.alex-out b')[2].textContent==='0'");assert dials()==['6.5 min','0.58 kr','0'],dials();tried()
  # Eve: balanced at first, tipped by taste, and fair only with the same files.
  play(5);assert 'balanced' in text('.eve-word');click('[data-k=short]');assert 'B' in text('.eve-word')
  for _ in range(3):click('.eve-lift button')
  assert 'Go with Berg' in text('.eve article:nth-child(2)');tried()
  chapter(3)
  # The helper: same cards from every guide, reasons on show, result stored.
  play(0);assert not a.evaluate('localStorage.whichSuitsMe');click('.suit-cards button:nth-child(1)');assert 'Free is enough' in text('.suit-advice')
  for _ in range(3):click('.suit-cards button:nth-child(3)')
  got=a.evaluate('JSON.parse(localStorage.whichSuitsMe)');assert got['top']==['Microsoft Copilot'] and got['uses']=={'letters':1,'office':3} and got['start']=='free',got
  assert 'Microsoft 365 Personal' in text('.suit-gift') and a.locator('.suit-gift a').get_attribute('href')=='index.html?page=9';tried()
  for i in range(1,6):play(i);assert a.locator('.suit-cards [data-n="3"]').count()==1
  play(4)
  for _ in range(3):click('.suit-cards button:nth-child(3)') if a.locator('.suit-cards button:nth-child(3)').get_attribute('data-n')!='0' else None
  click('.suit-cards button:nth-child(1)');click('.suit-cards button:nth-child(1)');click('.suit-cards button:nth-child(1)');
  for _ in range(3):click('.suit-cards button:nth-child(7)')
  got=a.evaluate('JSON.parse(localStorage.whichSuitsMe)');assert got['top']==['Open models'] and got['start']=='local',got
  click('text=Will it fit?');assert '= 2 GB' in text('.fit-sum') and 'It fits' in text('.fit-say')
  a.evaluate(SLIDE,['.fit-dials label:nth-child(1) input',7]);assert '= 35 GB' in text('.fit-sum') and 'doesn’t fit' in text('.fit-say');fits()
  assert not errors,errors
  print(w,h,motion,'six toys and the helper, all sums right',flush=True);a.close()
