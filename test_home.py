import json
from playwright.sync_api import sync_playwright

# The living room: it reads the old progress without touching it, fills up, and everything in it can be used.
U='http://127.0.0.1:8214/'
ALL=[[0,1,2,3,4,5]]*3
def store(visits,choice='',found=(),secrets=(0,0,0),**more):
 d={'villageLevels':json.dumps({'level':3,'found':list(found),'visits':visits,'choice':choice}),'storySound':'off'}
 for k,n in zip(('globeSecrets','railSecrets','skySecrets'),secrets):d[k]=json.dumps(['s%d'%i for i in range(n)])
 return {**d,**more}
READY='!!window.homeRoom?.debug&&document.querySelector("#veil").classList.contains("gone")'

with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu']);errors=[]
 def room(data,ready=READY,init='',**kw):
  c=b.new_context(**{'viewport':{'width':1280,'height':820},**kw});c.set_default_timeout(60000)
  c.add_init_script(init+'{const s=%s;for(const k in s)localStorage[k]??=s[k]}'%json.dumps(data))
  a=c.new_page();a.on('pageerror',lambda e:errors.append(str(e)));a.goto(U+'home.html');a.wait_for_function(ready);return a
 has=lambda a,s:a.locator(s).count()
 # The list is for the keyboard: focus an entry and press Enter.
 def key(a,k):a.locator(f'[data-key={k}]').press('Enter')
 rows=lambda a:a.locator('#progress li,#progress p').all_inner_texts()
 closed=lambda a:a.keyboard.press('Escape')

 # A first visit: nothing saved at all, and still something to do.
 a=room({'storySound':'off'})
 assert a.inner_text('#score')=='0 / 18' and a.inner_text('#next').startswith('Meet the next guide') and not a.locator('#people').evaluate('e=>e.offsetWidth>1')
 assert not has(a,'#progress button,#progress a,#progress [tabindex]') and '0 of 12' in ' '.join(rows(a))
 assert a.evaluate('!localStorage.villageLevels')
 x,y,_=a.evaluate('homeRoom.debug.where("fire")[0]');a.mouse.click(x,y);a.wait_for_function('homeRoom.debug&&JSON.parse(localStorage.homeRoom).fire')
 assert a.inner_text('#next').startswith('Meet the next guide')
 a.evaluate('homeRoom.act.parcel()');assert '18 to go' in a.inner_text('dialog');closed(a)
 a.evaluate('homeRoom.act.train()');assert 'The Snow Globe first' in a.inner_text('dialog');closed(a)
 key(a,'tree');assert has(a,'#people .bead.none')==18
 key(a,'o0');assert 'Ada' in a.inner_text('dialog');closed(a)
 a.keyboard.press('Escape');assert a.evaluate('homeRoom.view')=='room';a.context.close();print('first visit ok')

 # Halfway: only what was visited is there, and it arrives once.
 a=room(store([[0,1,2,3,4,5],[0,2,3],[]],secrets=(3,0,0)))
 assert a.inner_text('#score')=='9 / 18'
 a.wait_for_function('document.querySelector("#hint").textContent.startsWith("New in the room: 9 ornaments and 3 keepsakes")')
 assert a.evaluate('JSON.parse(localStorage.homeRoom).seen.length')==12
 key(a,'shelf');assert has(a,'#people .quiet')==9
 key(a,'k1');assert 'empty nook' in a.inner_text('dialog');closed(a)
 key(a,'k2');assert 'gingerbread' in a.inner_text('dialog');closed(a);a.context.close();print('halfway ok')

 # Complete: every ornament, keepsake and letter opens, and old progress is left exactly as it was.
 data=store(ALL,'ChatGPT Plus',[0,2],(9,11,15));a=room(data);seen=''
 for i in range(18):a.evaluate(f'homeRoom.act.ornament({i})');seen+=a.inner_text('dialog');assert has(a,'dialog .idea')==1;closed(a)
 for i in range(12):a.evaluate(f'homeRoom.act.keepsake({i})');seen+=a.inner_text('dialog');closed(a)
 for i in range(3):a.evaluate(f'homeRoom.act.letter({i})');seen+=a.inner_text('dialog');closed(a)
 a.evaluate('homeRoom.act.parcel()');seen+=a.inner_text('dialog');closed(a)
 assert seen.count('30 minutes of consulting')==2 and '11 of 15' in seen and 'ChatGPT Plus' in seen
 for place in ['Oslo','Trondheim','Bergen','Stavanger','Seattle','Gävle','Madrid','Lalibela','San Fernando','Sydney','Oaxaca','Norway','Sweden','Spain','Ethiopia','Australia','Mexico','\u2014']:assert place not in seen,place
 for k,v in data.items():assert a.evaluate('k=>localStorage[k]',k)==v,k
 # The doors lead back into the right worlds.
 for name,c in [('globe',1),('train',2)]:
  a.evaluate(f'homeRoom.act.{name}()');a.click('dialog .go');a.wait_for_url(f'**/globe.html?chapter={c}');a.goto(U+'home.html');a.wait_for_function(READY)
 # Things to play with, and habits that are still there tomorrow.
 a.evaluate('homeRoom.time(22,"2026-12-24")')
 for k in ['fire','radio','candle','cat','plate','bulbs']:
  key(a,k);assert a.inner_text('#hint')
 a.keyboard.press('Escape');x,y,_=a.evaluate('homeRoom.debug.where("lamp")[0]');a.mouse.click(x,y);a.evaluate('homeRoom.act.sky()');h=json.loads(a.evaluate('localStorage.homeRoom'))
 assert h['fire'] and h['dim'] and h['radio']==0 and h['weather']=='aurora' and h['candles'] is False,h
 a.reload();a.wait_for_function(READY);assert 'Dimmed' in a.locator('[data-key=lamp]').text_content() and 'Silent Night' in a.locator('[data-key=radio]').text_content()
 # Pointing in the room itself.
 a.evaluate('homeRoom.debug.clock.hold();homeRoom.debug.clock.advance(1,.1)')
 for id,want in [('parcel','ChatGPT Plus'),('globe','The Snow Globe')]:
  x,y,_=a.evaluate('id=>homeRoom.debug.where(id)[0]',id);a.mouse.click(x,y);assert want in a.inner_text('dialog'),id;closed(a)
 a.click('#next');assert a.is_visible('#rise') and not a.is_visible('#progress');a.keyboard.press('Escape');assert a.is_visible('#progress')
 a.context.close();print('complete ok')

 # A phone: nothing sticks out, targets are large enough, and a small ornament leans in first.
 for w,h in [(390,844),(820,1180),(844,390)]:
  a=room(store(ALL,'',[0,1,2],(9,15,15)),viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2)
  assert a.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
  small=a.evaluate('[...document.querySelectorAll(".dock button")].filter(e=>e.offsetHeight&&e.offsetHeight<44).map(e=>e.textContent)');assert not small,small
  assert a.evaluate('document.querySelector("#next").getBoundingClientRect().bottom<=innerHeight'),w
  if w==390:
   a.evaluate('homeRoom.debug.clock.hold();homeRoom.debug.clock.advance(2,.1)')
   x,y,_=a.evaluate('homeRoom.debug.where("o8")[0]');a.touchscreen.tap(x,y);assert a.evaluate('homeRoom.view')=='tree'
   a.evaluate('homeRoom.debug.clock.advance(3,.1)');x,y,_=a.evaluate('homeRoom.debug.where("o8")[0]');a.touchscreen.tap(x,y);assert 'Files & images' in a.inner_text('dialog')
  a.context.close()
 print('small screens ok')

 # Less motion, a two-chapter save from last year, and a browser without WebGL.
 a=room(store(ALL),reduced_motion='reduce');key(a,'fire');key(a,'cat');a.wait_for_timeout(500);assert 'Awake' in a.locator('[data-key=cat]').text_content();a.context.close()
 a=room(store([[0,1],[2]]));assert a.inner_text('#score')=='3 / 18';a.context.close()
 a=room({**store(ALL,'Claude Pro',[0])},'window.homeRoom&&!homeRoom.debug',"HTMLCanvasElement.prototype.getContext=(g=>function(k,...r){return /webgl/.test(k)?null:g.call(this,k,...r)})(HTMLCanvasElement.prototype.getContext);")
 assert a.is_visible('#nogl');key(a,'parcel');assert 'Claude Pro' in a.inner_text('dialog');closed(a);key(a,'tree');key(a,'o3');assert has(a,'dialog .idea');closed(a)
 key(a,'back')
 for k in ['fire','candle','cat','plate','radio','train','window']:key(a,k);closed(a)
 a.context.close();print('fallbacks ok')

 # The book: an open door on the contents page from the start, and a spread of its own after the gift.
 c=b.new_context(viewport={'width':1280,'height':820});a=c.new_page();a.on('pageerror',lambda e:errors.append(str(e)));a.goto(U+'index.html?page=2')
 a.click('.toc [data-act=home]');a.wait_for_url('**/home.html');a.context.close()
 c=b.new_context(viewport={'width':1280,'height':820});c.add_init_script('{const s=%s;for(const k in s)localStorage[k]??=s[k]}'%json.dumps(store(ALL,'Claude Pro')))
 a=c.new_page();a.goto(U+'index.html?page=11');assert a.evaluate('document.querySelector(".pic.portal img").decode().then(()=>true)')
 a.click('.cta[data-act=home]');a.wait_for_url('**/home.html');a.wait_for_function(READY);a.click('#map');a.wait_for_url('**/index.html?page=11')
 a.wait_for_timeout(500);a.click('#notes');a.wait_for_function('storybook.pages[storybook.at].k==="colophon"||storybook.pages[storybook.at+1]?.k==="colophon"');print('book ok')
 b.close()
assert not errors,errors
print('all good')
