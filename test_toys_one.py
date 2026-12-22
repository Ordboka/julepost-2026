from playwright.sync_api import sync_playwright
# Play the six toys of chapter one with real taps, and check the little mechanisms behind them.
SEED="""localStorage.villageLevels??='{"level":3,"found":[],"visits":[[0,1,2,3,4,5],[0,1,2,3,4,5],[0,1,2,3,4,5]],"choice":""}'"""
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 for w,h,motion in [(1366,820,'no-preference'),(820,1180,'no-preference'),(844,390,'reduce'),(390,844,'no-preference'),(360,740,'reduce')]:
  a=b.new_page(viewport={'width':w,'height':h},reduced_motion=motion)
  a.set_default_timeout(20000);errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)));a.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  a.add_init_script(SEED)
  a.goto('http://127.0.0.1:8214/globe.html?chapter=1');a.wait_for_function('!!window.snowGlobe',timeout=90000)
  text=lambda s:a.locator('.t1 '+s).inner_text()
  def fits(name):
   m=a.evaluate("""()=>{const d=document.querySelector('dialog'),r=d.getBoundingClientRect(),all=[...d.querySelectorAll('.t1 *')].filter(e=>!e.closest('svg')&&!e.classList.contains('gone')&&e.getClientRects().length)
    return {side:d.scrollWidth-d.clientWidth,out:all.filter(e=>e.getBoundingClientRect().right>r.right-8).length,small:all.filter(e=>e.matches('button:not([data-drop]),input,textarea')&&e.offsetHeight<44).map(e=>e.outerHTML.slice(0,60))}}""")
   assert m['side']<=0 and not m['out'] and not m['small'],(w,name,m)
  def toy(i):
   a.evaluate('i=>{closeBox();talk(i)}',i);a.click('.toy-card');a.wait_for_selector('.t1');fits(i)

  # Ada: chances add up, the dial moves them, a taught line shows up in the guesses.
  toy(0)
  assert a.evaluate("""()=>{const {STORY,train,predict}=One.ada,m=train(STORY),sum=l=>l.reduce((s,x)=>s+x.p,0)
   for(const said of [[],['the'],['the','fox'],['the','old','pine'],['nowhere']])for(const heat of [.25,1,2.5])if(Math.abs(sum(predict(m,said,heat))-1)>1e-9)return false
   return predict(m,[],1).every(x=>x.w!=='.')&&predict(m,['the','fox'],.3)[0].p>predict(m,['the','fox'],2)[0].p}""")
  assert a.evaluate("""()=>{const {STORY,train,copied,sources}=One.ada,m=train(STORY),s=t=>t.split(' ')
   const parts=sources(m,s('the baker sleeps under the old pine'));return copied(m,s('the fox sleeps under the old pine'))===1&&copied(m,s('the baker sleeps under the old pine'))<0&&parts.length===2&&parts.every(x=>x.line>=0)}""")
  a.click('.ada-word >> nth=0');assert len(text('.ada-paper').split())>=2
  a.click('[data-a=new]');calm=a.locator('.ada-word em').first.inner_text()
  a.fill('.ada-dial input','0');assert int(a.locator('.ada-word em').first.inner_text()[:-1])>int(calm[:-1])
  a.click('[data-a=all]');a.wait_for_selector('.stamp',timeout=30000);fits('verdict')
  a.fill('.t1 form input','Dad plays <b>chess</b> in July');a.click('.t1 form button')
  assert text('.ada-book li.mine span')=='Dad plays <b>chess</b> in July.' and not a.locator('.ada-book li b').count()
  assert 'Dad' in a.locator('.ada-next').inner_text();fits('taught')
  toy(0);assert a.locator('li.mine').count()==1
  a.click('[data-drop]');assert not a.locator('li.mine').count()

  # Theo: nothing is lost when a text is cut, whatever it is written in.
  toy(1)
  assert a.evaluate("""()=>['Merry Christmas, Dad!','Pepperkakehusbakeren på låven','  two  spaces\\nand a line 1234567','strawberry','God jul! Ærlig, Øystein?'].every(t=>One.theo.cut(t).map(x=>x.t).join('')===t)
   &&One.theo.cut('Snø ⛄').some(x=>x.t===null)&&One.theo.cut('').length===0&&One.theo.cut(' Christmas').length===1&&One.theo.cut('strawberry').length>1""")
  a.click('.theo-try button >> nth=2');n=a.locator('.cookie').count();assert text('.theo-count .big b')==str(n)
  a.click('.theo-count button');assert 'straw' not in a.locator('.theo-tray').inner_text() and 'How many' in text('.theo-say')
  a.fill('.t1 textarea','<i>x</i> '+'juletrefotprodusent'*12);assert not a.locator('.cookie i i').count();fits('long word')
  for g in (2,2):a.click(f'[data-g="{g}"]')
  assert 'don’t fit' in text('.theo-sum');a.click('[data-g="-1"]');assert 'A crumb' in text('.theo-sum')

  # Cora: the answer follows the desk, the oldest paper falls, clutter hides the note.
  toy(2);shelf=lambda id:a.click(f'.cora-shelf [data-id={id}]')
  assert 'can’t see how many' in text('.cora-a');shelf('note');assert '10,500' in text('.cora-a')
  shelf('chat');assert '10,500' in text('.cora-a');shelf('chat');shelf('manual');assert 'got lost' in text('.cora-why')
  shelf('chat');assert 'Frost & Son' in text('.cora-fell') and a.locator('.cora-top .lie').count()==4;fits('full desk')
  a.click('.t1-pick button >> nth=1');assert '27th' in text('.cora-a');shelf('chat');assert 'don’t have' in text('.cora-a')
  a.focus('.cora-top .lie');a.keyboard.press('Enter');assert a.locator('.cora-top .lie').count()==2
  if w>=820:
   a.locator('.cora-desk').scroll_into_view_if_needed();s=a.locator('.cora-shelf [data-id=frost]').bounding_box();d=a.locator('.cora-desk').bounding_box()
   if s['y']+20<h-80:
    a.mouse.move(s['x']+20,s['y']+20);a.mouse.down();a.mouse.move(d['x']+80,d['y']+40,steps=6);a.mouse.up();assert a.locator('.cora-top [data-id=frost]').count()

  # Olive: open and private are separate answers.
  toy(3);tags=lambda:text('.olive-tags')
  assert 'Closed' in tags() and 'Leaves home' in tags()
  a.click('.t1-pick button >> nth=1');assert 'Open weights' in tags() and 'Leaves home' in tags()
  a.click('[data-s=wifi]');assert 'No answer' in text('ul')
  a.click('.t1-pick button >> nth=2');assert 'Stays home' in tags() and 'You get an answer' in text('ul')
  a.click('[data-s=search]');assert 'cut off' in text('ul');a.click('[data-s=wifi]');assert 'search words' in text('ul') and 'Fresh facts' in text('ul');fits('map')

  # Penny: the sum from her lesson, checked against a plain calculation.
  toy(4)
  for q,pages,words,agent in [(1,0,50,False),(20,80,500,False),(100,100,2000,True),(7,13,650,True)]:
   first=50+pages*650;out=int(words*4/3+.5);read=sum(first+1000*k for k in range(10)) if agent else first;out+=1800 if agent else 0
   each=read*2/1e6+out*8/1e6;got=a.evaluate('s=>One.penny.bill(s)',{'jobs':q,'pages':pages,'words':words,'agent':agent})
   assert got['read']==read and got['write']==out and abs(got['month']-each*q*52/12)<1e-9
   assert each*got['even']*52/12>20>=each*(got['even']-1)*52/12
  a.click('.t1-pick button >> nth=2');assert 'ticket is cheaper' in text('.penny-sum');a.click('[role=switch]');assert 'per use is cheaper' in text('.penny-sum')
  a.fill('.t1 input >> nth=0','100');a.fill('.t1 input >> nth=1','100');a.fill('.t1 input >> nth=2','2000');assert '$65.62' in text('.penny-bill'),text('.penny-bill');fits('till')

  # Hal: every combination of permissions ends, and only the useful ones ring the bell.
  assert a.evaluate("""()=>{const {play}=One.hal,all=()=>true,no=(...k)=>t=>!k.includes(t)
   const good=play(0,no('tidy')),wide=play(2,all),blind=play(0,no('test','tidy')),guess=play(0,no('log')),none=play(0,()=>false)
   for(let m=0;m<128;m++){const keys=['log','box','fuse','test','clock','tidy','restart'],r=play(0,k=>m>>keys.indexOf(k)&1);if(r.did.length>7)return false}
   return good.rings&&good.w.table&&wide.rings&&!wide.w.table&&!blind.rings&&/^Fixed/.test(blind.report)&&!guess.rings&&!guess.w.table&&!none.rings&&none.w.table&&!none.did.length}""")
  toy(5);a.click('.t1-pick button >> nth=1');a.click('[data-a=go]')
  for want,say in [('Change the fuse','yes'),('Ring the bell','yes'),('Set the clock','yes'),('Clear old times','no')]:
   a.wait_for_selector(f'.hal-card:has([data-a=yes]):has-text("{want}")',timeout=30000);fits(want);a.click(f'[data-a={say}]')
  a.wait_for_selector('[data-a=again]',timeout=30000);assert 'The bell rang' in text('.hal-card') and 'baker' not in text('.hal-card');fits('six')
  if w==1366:
   # Pulling the rule back while a request is on its way brings the question back.
   a.click('[data-a=again]');a.click('.t1-pick button >> nth=2');a.click('[data-a=go]');a.wait_for_selector('.hal-card:has-text("It asks for a tool")',timeout=30000)
   a.evaluate("document.querySelectorAll('.t1-pick button')[0].click()");a.wait_for_selector('[data-a=yes]');a.click('[data-a=no]')
   a.wait_for_selector('.hal-card:has([data-a=yes]):has-text("Restart")',timeout=30000);a.click('[data-a=no]');a.wait_for_selector('[data-a=again]',timeout=30000);assert 'Silence.' in text('.hal-card')
   a.click('[data-a=again]');a.click('[data-a=go]');a.click('.t1-pick button >> nth=2');a.wait_for_selector('[data-a=again]',timeout=60000);assert 'baker oversleeps' in text('.hal-card')
  # Leaving in the middle stops everything, and what was tried is ticked off.
  a.click('.t1 [data-a=again]');a.click('[data-a=go]');a.click('.bar button');assert 'Tried it' in a.inner_text('.toy-card');a.wait_for_timeout(1800)
  print(w,h,motion,errors);assert not errors
  a.close()
