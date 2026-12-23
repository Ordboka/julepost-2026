import datetime,json,sys
from playwright.sync_api import sync_playwright
# The cover, the living room and the worlds remember what Dad has done. Needs a web server on port 8214.
root='http://127.0.0.1:8214/'
sys.stdout.reconfigure(encoding='utf-8')
A=[0,1,2,3,4,5]
def store(visits,page=None,choice='',**more):
 s={'villageLevels':json.dumps({'level':1,'found':[],'visits':visits,'choice':choice}),'storySound':'off',**more}
 if page is not None:s['storybookPage']=str(page)
 return s
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu']);errors=[]
 def open_(url,items=None,w=1366,h=820,wait=None,**kw):
  c=b.new_context(viewport={'width':w,'height':h},**kw)
  # Only the first page of a visit is seeded, so what the site saves later is left alone.
  if items:c.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;const s=%s;for(const k in s)localStorage[k]=s[k]}"%json.dumps(items))
  a=c.new_page();a.set_default_timeout(90000);a.on('pageerror',lambda e:errors.append(f'{url}: {e}'));a.goto(root+url)
  if wait:a.wait_for_function(wait)
  return a
 def close(a):a.context.close()
 cover=lambda date,items=None,**k:open_('index.html?date='+date,items,wait="document.querySelector('.coverart.scene')",**k)
 line=lambda a:a.inner_text('.frame .sub')
 n=lambda a,s:a.locator(s).count()

 # ---------- the cover ----------
 a=cover('2026-12-10');assert 'Three little worlds' in line(a) and n(a,'.cont')==0 and n(a,'.scene rect.on')==0 and n(a,'.snowfall')==0;close(a)
 for bad in ['nonsense','null','[]','{"visits":7}','{"visits":[3,null,{"a":1}],"found":4,"choice":9}']:
  a=cover('2026-12-10',{'villageLevels':bad,'storybookPage':'x','passportGuesses':bad});assert 'Three little worlds' in line(a),bad;assert n(a,'.cont')==0;close(a)
 a=cover('2026-12-15',store([[0,1,4],[],[]],3));assert n(a,'.scene rect.on')==3 and a.inner_text('.cont')=='Carry on in the snow globe →';a.click('.cont');a.wait_for_timeout(1500);assert a.evaluate('localStorage.storybookPage') in '34';close(a)
 # A finished chapter hands over to the next one.
 a=cover('2026-12-15',store([A,[],[]],3));assert a.inner_text('.cont')=='Carry on with the toy railway →' and n(a,'.fall')>0 and n(a,'.puff')==0;close(a)
 a=cover('2026-12-15',store([A,A,A],3));assert 'present' in a.inner_text('.cont') and n(a,'.waiting')==1 and n(a,'.beam')==1 and n(a,'.flies')==1;close(a)
 for date,words in [('2026-12-23','Tomorrow'),('2026-12-24','Christmas Eve'),('2026-12-25','Christmas Day'),('2026-12-27','day three'),('2026-12-31','last evening'),('2027-01-01','New Year'),('2027-01-05','day twelve'),('2027-01-20','packed away'),('2027-04-10','Good to see you')]:
  a=cover(date,store([A,[0],[]],5));t=line(a);assert words in t,(date,t);assert '—' not in t and '–' not in t
  day=(datetime.date.fromisoformat(date)-datetime.date(2026,12,25)).days
  assert not n(a,'.frame .sub a')
  assert (n(a,'.snowfall')>0)==(date=='2026-12-24' or 0<=day<12);close(a)
 # Everything stays inside the frame, and still means still.
 for w,h in [(1366,820),(390,844),(820,1180),(844,390)]:
  a=cover('2026-12-25',store([A,A,[0]],7),w=w,h=h,reduced_motion='reduce');a.wait_for_timeout(900)
  out=a.evaluate("""()=>{const f=document.querySelector('.frame').getBoundingClientRect();return [...document.querySelectorAll('.frame>*')].filter(e=>getComputedStyle(e).display!=='none').filter(e=>{const r=e.getBoundingClientRect();return r.top<f.top-1||r.bottom>f.bottom+1||r.left<f.left-1||r.right>f.right+1}).map(e=>e.className)}""")
  assert not out,(w,h,out);assert a.evaluate("document.querySelector('.cont').offsetHeight")>=44
  assert a.evaluate("document.getAnimations().filter(x=>x.playState==='running'&&/^cover/.test(x.animationName||'')).length")==0;close(a)
 print('the cover keeps up with the story and the calendar')

 # ---------- the living room ----------
 room="window.homeRoom?.debug"
 # Broken storage: the room as it always was, and a panel that only counts.
 for items in [None,{'villageLevels':'{"visits":{"0":1},"found":3,"choice":[]}','homeRoom':'3'}]:
  a=open_('home.html',items,wait=room);a.wait_for_timeout(1800);assert a.inner_text('#score')=='0 / 18' and n(a,'#progress li')==6;close(a)
 print('the living room remembers')

 # ---------- things that wander between the worlds ----------
 seeds=[([A,[],[]],1,False),([A,[5],[]],1,True),([A,[0],[]],2,True),([A,A,[]],3,True)]
 for visits,ch,there in seeds:
  a=open_(f'globe.html?chapter={ch}',store(visits),wait='window.snowGlobe?.debug');a.wait_for_timeout(3500)
  if not there:assert not a.evaluate('!!snowGlobe.debug.trace')
  else:
   a.wait_for_function('snowGlobe.debug.trace');before=a.evaluate("['globeSecrets','railSecrets','skySecrets'].map(k=>localStorage[k]||'')");a.evaluate('snowGlobe.debug.trace.tap.length?0:snowGlobe.debug.trace.tap()')
   if ch==1:assert 'goat' in a.inner_text('#hint')
   assert before==a.evaluate("['globeSecrets','railSecrets','skySecrets'].map(k=>localStorage[k]||'')")
  close(a)
 # Guides pass on a word from a neighbour, but only from somebody Dad has met.
 for visits,want in [([[0],[],[]],0),([[0],[0,1,2],[]],1)]:
  a=open_('globe.html?chapter=1',store(visits),wait='window.snowGlobe');a.wait_for_timeout(800);a.evaluate('talk(0);talk(1)');assert n(a,'.aside')==want;a.evaluate('talk(3)');assert n(a,'.aside')==0;close(a)
 a=open_('globe.html?chapter=2',store([A,A,[]]),wait='window.snowGlobe?.debug?.trace');a.evaluate('talk(2)');assert 'Cora' in a.inner_text('.aside')
 lines=a.evaluate("(async()=>[...await (await fetch('memory.js')).text(),...await (await fetch('cover.js')).text(),...await (await fetch('traces.js')).text()].join(''))()");assert '—' not in lines and '–' not in lines;close(a)
 print('the worlds know about each other')
 assert not errors,errors
 b.close()
print('Living checks passed.')
