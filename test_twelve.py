import json,re
from playwright.sync_api import sync_playwright
full='{"level":3,"found":[],"visits":[[0,1,2,3,4,5],[0,1,2,3,4,5],[0,1,2,3,4,5]],"choice":""}'
url='http://127.0.0.1:8214/'
def ready(a):a.wait_for_function('!!window.twelveDays')
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w,h in [(1280,820),(390,844)]:
  c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',permissions=['clipboard-read','clipboard-write'],accept_downloads=True)
  a=c.new_page();errors=[];a.on('pageerror',lambda e:errors.append(str(e)));a.set_default_timeout(15000)
  a.clock.set_fixed_time('2026-12-28T10:00:00')
  # From the contents, before anyone has been met, and back to the same page.
  a.goto(url+'?page=2',wait_until='domcontentloaded')
  a.locator('.toc [data-act=twelve]').click();a.wait_for_url('**/twelve.html');ready(a)
  assert a.locator('#shelf .parcel').count()==12
  assert a.locator('.today').get_attribute('data-day')=='3'
  assert 'page=2' in a.locator('#back').get_attribute('href')
  assert a.evaluate('document.documentElement.scrollWidth<=innerWidth')
  # Every quoted guide line really is in the book, and every day is complete.
  said=a.evaluate("fetch('academy.js').then(r=>r.text())")
  days=a.evaluate('TWELVE')
  assert len(days)==12 and all(d['book'][1] in said for d in days)
  for d in days:
   for k in ('title','habit','why','prompt','look','check','next','task'):assert d[k] and '—' not in d[k]
   assert '[' in d['prompt'] and 5<=d['mins']<=15
  # Open a parcel, fill in a bracket, copy, write a note, mark it as done.
  a.locator('#shelf [data-day="3"]').click()
  g=a.locator('[data-part=prompt] .gap').first
  assert g.inner_text()=='[the manual for our heat pump]'
  g.click();a.wait_for_timeout(80);a.keyboard.type('the <b>oven</b> manual');a.keyboard.press('Enter')
  a.locator('[data-copy=prompt]').click()
  a.wait_for_function("document.querySelector('.slip.prompt .said').textContent.startsWith('Copied')")
  text=a.evaluate('navigator.clipboard.readText()').replace('\r\n','\n')
  assert text==days[3]['prompt'].replace('[the manual for our heat pump]','the <b>oven</b> manual'),text
  # An emptied bracket gets its example back.
  g.click();a.wait_for_timeout(80);a.keyboard.press('Backspace');a.keyboard.press('Enter')
  assert g.inner_text()=='[the manual for our heat pump]'
  # Without the clipboard permission the old way still works.
  a.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined});window.old=[];const x=document.execCommand.bind(document);document.execCommand=k=>{if(k==='copy')old.push(getSelection().toString()||document.activeElement.value);return x(k)}")
  a.locator('[data-copy=next]').click()
  a.wait_for_function("document.querySelector('.slip.next .said').textContent.startsWith('Copied')")
  a.locator('#note').fill('It found the filter "page" & the quote');a.locator('[data-do=done]').click()
  assert a.evaluate('document.querySelector("#card").scrollWidth<=document.querySelector("#card").clientWidth')
  small=a.evaluate("[...document.querySelectorAll('#card button:not(:disabled),#card a,#note')].filter(e=>e.getBoundingClientRect().height<43.5).length")
  assert not small
  a.keyboard.press('Escape');a.wait_for_selector('#card',state='hidden')
  assert a.evaluate("document.activeElement.dataset.day")=='3'
  assert a.locator('[data-day="3"] .parcel.done').count()==1
  assert a.evaluate('JSON.parse(localStorage.twelveDays)')=={'opened':[3],'done':[3],'notes':{'3':'It found the filter "page" & the quote'}}
  # It all survives a reload, a calendar link opens its day, and day twelve can borrow the notes.
  a.goto(url+'twelve.html#day-12');a.reload();ready(a)
  assert a.locator('#cardtitle').inner_text()=='How I like to be helped'
  a.locator('[data-do=notes]').click();assert 'It found the filter' in a.locator('[data-part=next]').inner_text()
  for _ in range(8):a.locator('[data-do=go]').first.click()
  assert a.locator('#note').input_value()=='It found the filter "page" & the quote'
  a.locator('[data-do=close]').click();a.wait_for_selector('#card',state='hidden')
  # The calendar file.
  with a.expect_download() as d:a.locator('#ics').click()
  raw=open(d.value.path(),'rb').read()
  assert d.value.suggested_filename.endswith('.ics')
  assert raw.count(b'\n')==raw.count(b'\r\n') and raw.endswith(b'END:VCALENDAR\r\n')
  assert all(len(l)<=75 for l in raw.split(b'\r\n'))
  ics=raw.decode('utf-8').replace('\r\n ','');rows=ics.split('\r\n')
  starts=[r[-8:] for r in rows if r.startswith('DTSTART;VALUE=DATE:')];ends=[r[-8:] for r in rows if r.startswith('DTEND;VALUE=DATE:')]
  assert starts==['20261225','20261226','20261227','20261228','20261229','20261230','20261231','20270101','20270102','20270103','20270104','20270105']
  assert ends==starts[1:]+['20270106']
  assert len(set(r for r in rows if r.startswith('UID:')))==12 and 'VALARM' not in ics
  assert 'SUMMARY:Day 10: One trip\\, two assistants' in rows and url+'twelve.html#day-10' in ics
  assert all(not re.search(r'(?<!\\)[,;]',r.split(':',1)[1]) for r in rows if r.startswith(('SUMMARY','DESCRIPTION')))
  assert a.evaluate("twelveDays.fold('å'.repeat(200)).split('\\r\\n').every(l=>new TextEncoder().encode(l).length<=75)")
  # Two whole A4 pages, nothing cut off.
  a.set_viewport_size({'width':710,'height':1040});a.emulate_media(media='print')
  assert a.evaluate("[...document.querySelectorAll('#sheet section,#sheet article,#sheet .six')].every(e=>e.scrollHeight<=e.clientHeight+1)")
  assert a.evaluate("document.querySelector('#sheet').innerText").count('Then:')==12
  assert len(re.findall(rb'/Type\s*/Page\b',a.pdf(prefer_css_page_size=True)))==2
  a.emulate_media(media='screen');a.set_viewport_size({'width':w,'height':h})
  # Before and after the days nothing is locked and nothing is marked as today. Old or odd data is survived.
  for when,day in [('2026-12-24T23:00:00',-1),('2027-01-05T12:00:00',11),('2027-01-06T08:00:00',-1),('2027-12-25T08:00:00',0)]:
   a.clock.set_fixed_time(when);a.goto(url+'twelve.html');ready(a)
   assert a.evaluate('twelveDays.dayOf(new Date())')==day and a.locator('.today').count()==(day>=0)
   assert a.locator('#ics').is_visible()==(when<'2027-01-06')
  a.evaluate('localStorage.twelveDays=\'{"opened":[99,"x",2],"done":null,"notes":[]}\'');a.reload();ready(a)
  assert a.evaluate('twelveDays.state.opened')==[2]
  # In the book the spread comes after the gift and before the last page.
  a.goto(url);a.evaluate('v=>localStorage.villageLevels=v',full);a.goto(url+'?page=13')
  assert a.locator('.slot .twelveart .parcel.open').count()==1
  assert a.evaluate("storybook.pages.map(p=>p.k).slice(9,15).join()")=='gift-art,gift-text,home-art,home-text,twelve-art,twelve-text'
  a.click('#notes');a.wait_for_function('storybook.pages[storybook.at].k==="colophon"&&!storybook.busy');end=a.evaluate('storybook.at')
  a.locator('.colophon [data-act=twelve]').click();a.wait_for_url('**/twelve.html');ready(a)
  assert f'page={end}' in a.locator('#back').get_attribute('href')
  assert not errors,errors
  print(w,'Twelve days passed',flush=True)
  c.close()
 b.close()
