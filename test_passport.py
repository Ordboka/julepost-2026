import json,re
from playwright.sync_api import sync_playwright
# The passport: a stamp per stop, no place name before the fold is lifted, and a reason for every hidden thing.
URL='http://127.0.0.1:8214/'
NAMES='/Bergen|G.vle|Lalibela|San Fernando|Sydney|Oaxaca|Oslo|Trondheim|Seattle|Portland|Madrid|Santiago/i.test(document.body.innerText)'
A=[0,1,2,3,4,5]
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu'])
 for w,h in [(1280,820),(390,844),(844,390)]:
  c=b.new_context(viewport={'width':w,'height':h},has_touch=w<900);a=c.new_page();a.set_default_timeout(20000);errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)))
  # On the first day it opens from the contents, leads back there and has nothing in it.
  a.goto(URL+'index.html?page=2');a.locator('.slot .more [data-act=toc]').click();a.wait_for_selector('.slot .passport');a.wait_for_selector('.leaf',state='detached')
  here=a.evaluate('storybook.at');assert here==13 and not a.locator('.slot [data-stamp]').count()
  a.locator('.slot [data-act=tales]').first.click();assert 'Nine things are hiding here' in a.inner_text('#closeup') and not a.locator('.tale').count();a.keyboard.press('Escape')
  a.keyboard.press('ArrowLeft');a.wait_for_function('storybook.at===2')
  # Every hidden thing that a world can store has its own story here.
  ids=a.evaluate('''async()=>{const t=async f=>(await fetch(f)).text(),out={globeSecrets:[],railSecrets:[],skySecrets:[]}
   const g=await t('globe-secrets.js'),l=g.slice(g.indexOf('const LIST={'),g.indexOf('const IDS'));out.globeSecrets=[...l.matchAll(/^ (\\w+):\\[/gm)].map(m=>m[1])
   for(const [k,f] of [['railSecrets','rail-secrets.js'],['skySecrets','sky-secrets.js']]){const s=await t(f),q=s.slice(s.indexOf('export const found={'));out[k]=[...q.slice(0,q.indexOf('\\n}')).matchAll(/^ (\\w+):\\[/gm)].map(m=>m[1])}
   for(const [n,f] of 'oslo trondheim bergen portland seattle gavle madrid lalibela sanfernando sydney santiago oaxaca'.split(' ').entries())for(const m of (await t('stops/'+f+'.js')).matchAll(/export const (?:landmark|secret)={id:'(\\w+)'/g))out[n<6?'railSecrets':'skySecrets'].push(m[1])
   return out}''')
  assert [len(v) for v in ids.values()]==[9,15,15],ids
  known=a.evaluate("[...Object.values(Passport.PLACES).flatMap(q=>Object.keys(q[2])),...Passport.WIDE.flatMap(q=>Object.keys(q.tales))].sort().join()")
  assert known==','.join(sorted(sum(ids.values(),[]))),known
  # Halfway through a stop: one story told, one thing still hiding, and nothing given away.
  a.evaluate("v=>{localStorage.villageLevels=v;localStorage.railSecrets='[\"gingerbread\"]'}",json.dumps({'visits':[A,A,[1,4]],'found':[],'level':3}))
  a.goto(URL+'index.html?page=passport');line=a.locator('.slot [data-guess="2-2"]');line.click();line.press_sequentially('Is it home');line.press('ArrowLeft');assert a.evaluate('storybook.at')==here
  a.locator('.slot [data-stamp="2-2"]').click();assert a.input_value('#closeup [data-guess]')=='Is it home' and not a.evaluate(NAMES)
  a.click('.flap');a.wait_for_selector('.tale');assert a.evaluate(NAMES) and a.locator('.tale').count()==1 and 'One more thing is still hiding' in a.inner_text('.yet') and 'rain' not in a.inner_text('.under')
  a.click('.under button');assert not a.evaluate(NAMES);a.keyboard.press('Escape')
  a.reload();assert a.locator('.slot [data-guess="2-2"]').input_value()=='Is it home'
  # Everything found: both stories at each of the twelve stops, and all fifteen on the wide cards.
  a.evaluate("([v,s])=>{localStorage.villageLevels=v;for(const k in s)localStorage[k]=JSON.stringify(s[k])}",[json.dumps({'visits':[A,A,A],'found':[],'level':3}),ids])
  seen=''
  for page in (13,14):
   a.goto(URL+f'index.html?page={page}');a.wait_for_selector('.slot .passport')
   assert a.evaluate('document.documentElement.scrollWidth<=innerWidth')
   box=a.locator('.slot .hid').first.bounding_box();assert box['height']>=44
   for i in range(6):
    a.locator(f'.slot [data-stamp="{page-11}-{i}"]').click();a.click('.flap');a.wait_for_selector('.tale');assert a.locator('.tale').count()==2 and not a.locator('.yet').count();seen+=a.inner_text('#closeup');a.keyboard.press('Escape')
  for page,k,n in [(13,0,9),(13,1,3),(14,2,3)]:
   a.goto(URL+f'index.html?page={page}');a.locator(f'.slot [data-w="{k}"]').click();assert a.locator('.tale').count()==n;assert not a.evaluate(NAMES);seen+=a.inner_text('#closeup');a.keyboard.press('Escape')
  assert '\u2014' not in seen and '\u2013' not in seen
  assert not errors,errors
  print(w,h,'Passport passed',flush=True);c.close()
