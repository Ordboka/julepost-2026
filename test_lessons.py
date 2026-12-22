from playwright.sync_api import sync_playwright
import re
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
 errors=[]
 a.on('pageerror',lambda e:errors.append(str(e)))
 url='http://127.0.0.1:8214/'
 full='{"level":%d,"found":[],"visits":[[0,1,2,3,4,5],[0,1,2,3,4,5],[0,1,2,3,4,5]],"choice":"ChatGPT Plus"}'
 a.goto(url+'index.html',wait_until='domcontentloaded')
 a.evaluate('s=>localStorage.villageLevels=s',full%1)
 read='JSON.stringify([instructors,workshop,people,verdicts,lineups,offers])'
 book=a.evaluate(read)
 # The gift is saved by its name, and answers by their index.
 assert a.evaluate('offers')==['ChatGPT Go','ChatGPT Plus','Claude Pro','Google AI Plus','Google AI Pro','Microsoft 365 Personal']
 assert a.evaluate('[instructors,workshop,people].map(r=>r.map(v=>v.topics.length))')==[[4,2,4,2,2,3],[3,2,2,2,2,2],[7,5,5,5,4,4]]
 assert a.evaluate('people.slice(0,4).every((v,i)=>v.topics[4][0]===lineups[i][0])')
 for bad in ['\ufffd','â€','Â','—','undefined']:assert bad not in book,bad
 # Every letter opens in the book and fits a phone.
 for c in range(3):
  for i in range(6):
   for n in range(a.evaluate('([c,i])=>[instructors,workshop,people][c][i].topics.length',[c,i])):
    a.evaluate('''([c,i,n])=>{const b=document.createElement('button');b.dataset.act='q';b.dataset.c=c;b.dataset.i=i;b.dataset.n=n;document.body.append(b);b.click();b.remove()}''',[c,i,n])
    assert a.locator('#card .letter h2').inner_text().strip()==a.evaluate('([c,i,n])=>[instructors,workshop,people][c][i].topics[n][0]',[c,i,n])
    assert a.evaluate("(l=>l.scrollWidth<=l.clientWidth)(document.querySelector('#card .letter'))"),(c,i,n)
 # The worlds and the book must tell the same story.
 for level in (1,2,3):
  a.evaluate('s=>localStorage.villageLevels=s',full%level)
  a.goto(url+f'globe.html?chapter={level}',wait_until='domcontentloaded')
  a.wait_for_function("typeof talk==='function'&&typeof offers!=='undefined'")
  assert a.evaluate(read)==book
  assert a.evaluate('workshop.every((v,i)=>v.topics.length===headings[i].length)')
  for i in range(6):
   a.evaluate('i=>talk(i)',i)
   t=a.locator('dialog').inner_text()
   assert not re.search('undefined|\ufffd',t)
   if level!=2:
    count=a.locator('dialog [data-topic]').count()
    assert count==a.evaluate('i=>roster()[i].topics.length',i)
    a.evaluate("document.querySelectorAll('dialog details').forEach(d=>d.open=true)")
    a.locator('dialog [data-topic]').last.click()
    assert a.locator('dialog h2').count()==1
   assert a.evaluate("(d=>d.scrollWidth<=d.clientWidth)(document.querySelector('dialog'))")
 assert not errors,errors
 b.close()
 print('lessons ok')
