"""Builds the fold-in-half A4 cards. Page 1 = outside (back | front), page 2 = inside.

pip install segno playwright ; python build.py
All coordinates are millimetres on a 297 x 210 sheet, folded at x = 148.5.
"""
import math, random
from pathlib import Path
import segno
from playwright.sync_api import sync_playwright

HERE = Path(__file__).parent
URL = 'https://gavefra.sandraogbenjamin.no'
SHOWN = 'gavefra.sandraogbenjamin.no'
W, H, F, M = 297, 210, 148.5, 6      # sheet, fold, unprinted margin
LC, RC = (M + F) / 2, (F + W - M) / 2  # centres of the left and right panels
QR = [list(r) for r in segno.make(URL, error='m', micro=False).matrix]
N = len(QR)

TEXT = {
 'en': dict(
  dad='Dad', kick='A CHRISTMAS STORYBOOK · 2026', merry='Merry Christmas,', worlds=['Three little worlds', 'and one present under the tree'],
  exl='EX LIBRIS', belongs='This book belongs to', sign='Merry Christmas, from Benjamin', begins='The story begins here',
  scan='Point your phone’s camera at the square', type='or type this in on a computer', love=['With love,', 'Benjamin'],
  plaque='For Dad  ✦  Christmas 2026', merry2='Merry Christmas', shake=['Dad, a whole village', 'fits inside this', 'glass ball.'],
  step=['Point your phone’s camera at the snow', 'and step inside.'],
  rail='The Christmas Railway', railsub='Departs whenever you are ready, Dad', dep='Departures', onenight='CHRISTMAS 2026',
  stops=[('The Snow Globe', 'when you’re ready'), ('The Toy Railway', 'after coffee'), ('The Christmas Flight', 'after dark'), ('One last present', 'end of the line')],
  ticket='TICKET', fields=[('PASSENGER', 'Dad'), ('CLASS', 'First'), ('SEAT', 'By the window')], board='Point your phone’s camera here to board',
  knit=['MERRY', 'CHRISTMAS'], knitdad='DAD', knithead=['Knitted for you,', 'one stitch at a time'], knitscan='Your present is in the pattern'),
 'no': dict(
  dad='Pappa', cover_dad='pappa', kick='EN JULEFORTELLING · 2026', merry='God jul,', worlds=['Tre små verdener', 'og én gave under treet'],
  exl='EX LIBRIS', belongs='Denne boken tilhører', sign='God jul, fra Benjamin', begins='Fortellingen begynner her',
  scan='Pek mobilkameraet mot firkanten', type='eller skriv dette inn på en datamaskin', love=['Klem fra', 'Benjamin'],
  plaque='Til pappa  ✦  Julen 2026', merry2='God jul', shake=['Pappa, en hel landsby', 'får plass i denne', 'glasskulen.'],
  step=['Pek mobilkameraet mot snøen', 'og bli med inn.'],
  rail='Juletoget', railsub='Går når du er klar, pappa', dep='Avganger', onenight='JULEN 2026',
  stops=[('Snøkulen', 'når du er klar'), ('Leketoget', 'etter kaffen'), ('Juleferden', 'når det blir mørkt'), ('En siste gave', 'endestasjonen')],
  ticket='BILLETT', fields=[('PASSASJER', 'Pappa'), ('KLASSE', 'Første'), ('PLASS', 'Ved vinduet')], board='Pek mobilkameraet hit for å gå om bord',
  knit=['GOD', 'JUL'], knitdad='PAPPA', knithead=['Strikket til deg,', 'maske for maske'], knitscan='Gaven din er i mønsteret'),
}

# ---------- small drawing helpers ----------
def at(k): return ''.join(f' {a.replace("_", "-")}="{v}"' for a, v in k.items())
def rect(x, y, w, h, fill='none', **k): return f'<rect x="{x:.3f}" y="{y:.3f}" width="{w:.3f}" height="{h:.3f}" fill="{fill}"{at(k)}/>'
def circ(x, y, r, fill='none', **k): return f'<circle cx="{x:.3f}" cy="{y:.3f}" r="{r:.3f}" fill="{fill}"{at(k)}/>'
def path(d, fill='none', **k): return f'<path d="{d}" fill="{fill}"{at(k)}/>'
def text(x, y, s, size, fill, anchor='middle', font='Fraunces', weight=400, italic=False, track=0, **k):
    st = ' font-style="italic"' if italic else ''
    if track and anchor == 'middle': x += track / 2   # trailing letter-space would pull it off centre
    return f'<text x="{x:.3f}" y="{y:.3f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" font-family="{font}" font-weight="{weight}" letter-spacing="{track}"{st}{at(k)}>{s}</text>'
def star(x, y, r, fill, n=5, inner=.42, **k):
    p = [(x + (r if i % 2 == 0 else r * inner) * math.sin(i * math.pi / n), y - (r if i % 2 == 0 else r * inner) * math.cos(i * math.pi / n)) for i in range(2 * n)]
    return path('M' + 'L'.join(f'{a:.2f} {b:.2f}' for a, b in p) + 'Z', fill, **k)
def spark(x, y, r, fill, **k): return star(x, y, r, fill, 4, .22, **k)
def qr(x, y, m, ink):
    # Horizontal runs, so no hairline gaps appear between modules.
    d = ''
    for j, row in enumerate(QR):
        i = 0
        while i < N:
            n = i
            while n < N and row[n]: n += 1
            if n > i: d += f'M{x+i*m:.3f} {y+j*m:.3f}h{(n-i)*m:.3f}v{m+.02:.3f}h{-(n-i)*m:.3f}z'
            i = max(n, i + 1)
    return path(d, ink)
def tree(x, y, h, dark, snow='#fff', trunk='#5b3a29'):
    s = rect(x - h*.04, y - h*.12, h*.08, h*.12, trunk)
    for b, t, w in ((.1, .5, .3), (.32, .74, .24), (.55, 1, .17)):
        yb, yt, w = y - b*h, y - t*h, w*h
        s += path(f'M{x-w:.2f} {yb:.2f}Q{x:.2f} {yb+h*.05:.2f} {x+w:.2f} {yb:.2f}L{x:.2f} {yt:.2f}Z', dark)
        c = .42; yc = yt + (yb-yt)*c
        s += path(f'M{x:.2f} {yt:.2f}L{x+w*c:.2f} {yc:.2f}L{x+w*c*.4:.2f} {yc-h*.03:.2f}L{x:.2f} {yc+h*.03:.2f}L{x-w*c*.4:.2f} {yc-h*.03:.2f}L{x-w*c:.2f} {yc:.2f}Z', snow)
    return s
def house(x, y, w, wall, light='#ffd978', roof='#fff', edge='#cfdcec'):
    h = w*.62
    s = rect(x + w*.68, y - h - w*.42, w*.12, w*.32, '#7b3b33') + rect(x + w*.66, y - h - w*.45, w*.16, w*.05, roof)
    s += path(f'M{x} {y}V{y-h}L{x+w/2} {y-h-w*.42}L{x+w} {y-h}V{y}Z', wall)
    for i in range(1, 5): s += path(f'M{x} {y-h*i/5}H{x+w}', stroke='#000', stroke_opacity=.13, stroke_width=w*.012)
    s += path(f'M{x-w*.1} {y-h+w*.05}L{x+w/2} {y-h-w*.47}L{x+w*1.1} {y-h+w*.05}', stroke=edge, stroke_width=w*.13, stroke_linejoin='round', stroke_linecap='round')
    s += path(f'M{x-w*.1} {y-h+w*.03}L{x+w/2} {y-h-w*.49}L{x+w*1.1} {y-h+w*.03}', stroke=roof, stroke_width=w*.1, stroke_linejoin='round', stroke_linecap='round')
    for wx in (.14, .64): s += rect(x+w*wx, y-h*.72, w*.22, w*.2, light) + path(f'M{x+w*(wx+.11)} {y-h*.72}v{w*.2}M{x+w*wx} {y-h*.72+w*.1}h{w*.22}', stroke=wall, stroke_width=w*.025)
    return s + path(f'M{x+w*.42} {y}v{-w*.24}a{w*.08} {w*.08} 0 0 1 {w*.16} 0v{w*.24}Z', '#3d2320')

# ---------- 1. storybook ----------
def storybook(t):
    g = '#f0cd7c'
    o = f'''<defs><linearGradient id="cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a2a30"/><stop offset=".5" stop-color="#84202a"/><stop offset="1" stop-color="#66141b"/></linearGradient>
    <linearGradient id="spine"><stop offset="0" stop-color="#4e0d13" stop-opacity="0"/><stop offset=".3" stop-color="#4e0d13" stop-opacity=".75"/><stop offset=".5" stop-color="#4e0d13" stop-opacity=".25"/><stop offset=".7" stop-color="#4e0d13" stop-opacity=".75"/><stop offset="1" stop-color="#4e0d13" stop-opacity="0"/></linearGradient></defs>'''
    o += rect(M, M, W-2*M, H-2*M, 'url(#cloth)') + rect(F-9, M, 18, H-2*M, 'url(#spine)')
    for x0, x1 in ((M+8, F-12), (F+12, W-M-8)):
        o += rect(x0, 14, x1-x0, 182, stroke=g, stroke_width=.7, rx=2) + rect(x0+2, 16, x1-x0-4, 178, stroke=g, stroke_width=.25, rx=1.2)
        for cx in (x0+7, x1-7):
            for cy in (21, 189): o += spark(cx, cy, 3, g)
    c = (F+12 + W-M-8)/2
    o += text(c, 37, t['kick'], 3.5, g, weight=600, track=.8)
    o += text(c, 56, t['merry'], 13.5, g) + text(c, 82, t.get('cover_dad', t['dad']), 27, g, italic=True, weight=600)
    # The gilt village from the front of the online book.
    o += f'<g transform="translate({c-50} 84) scale(.25)"><path fill="none" stroke="{g}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" d="M40 250H360M90 250V200l35-30 35 30v50M80 208l45-40 45 40M110 250v-24h18v24M250 250V214l26-22 26 22v36M242 220l34-30 34 30M200 70l-46 70h20l-30 46h24l-34 52h132l-34-52h24l-30-46h20ZM196 238h8v12h-8z"/>{star(200,56,15,g)}'
    for x, y, r in ((60,90,6),(340,80,7),(110,60,4),(300,130,5),(350,180,4),(50,160,4.5)): o += star(x, y, r, g)
    o += '</g>'
    for i, l in enumerate(t['worlds']): o += text(c, 160+i*6.6, l, 5, g, italic=True)
    o += spark(c, 178, 3.4, g) + path(f'M{c-26} 178h19M{c+7} 178h19', stroke=g, stroke_width=.35)
    b = (M+8 + F-12)/2
    o += circ(b, 100, 15, stroke=g, stroke_width=.6) + circ(b, 100, 13.4, stroke=g, stroke_width=.25) + tree(b, 109, 17, g, g, g) + star(b, 91, 2.2, g)
    o += text(b, 185, '2026', 3.6, g, track=1.4, weight=600)

    ink, soft, rd = '#2d2230', '#6b5747', '#9a2a30'
    i = ''
    for a, bb in ((M+4, F-10), (F+10, W-M-4)):
        i += rect(a, 12, bb-a, 186, stroke='#c9a24a', stroke_width=.5, rx=1.5) + rect(a+1.8, 13.8, bb-a-3.6, 182.4, stroke='#c9a24a', stroke_width=.2, rx=1)
    l, r = (M+4+F-10)/2, (F+10+W-M-4)/2
    i += rect(l-41, 56, 82, 96, '#fbf3e0', stroke=rd, stroke_width=.6) + rect(l-38.5, 58.5, 77, 91, stroke=rd, stroke_width=.25)
    i += tree(l, 84, 17, '#2f6b45', '#fff') + star(l, 66.5, 2.4, '#c9a24a')
    i += text(l, 94, t['exl'], 3.6, soft, track=1.3, weight=600) + text(l, 104, t['belongs'], 4.8, ink, italic=True)
    i += text(l, 122, t['dad'], 19, rd, italic=True, weight=600) + path(f'M{l-26} 131h52', stroke='#c9a24a', stroke_width=.35)
    i += text(l, 141, t['sign'], 4.3, ink, italic=True)
    i += text(r, 40, t['begins'], 9, rd, weight=500) + spark(r, 48.5, 3, '#c9a24a') + path(f'M{r-28} 48.5h22M{r+6} 48.5h22', stroke='#c9a24a', stroke_width=.35)
    m = 2.2; s = N*m; y = 66
    i += rect(r-s/2-8.8, y-8.8, s+17.6, s+17.6, '#fff', stroke='#c9a24a', stroke_width=.8) + rect(r-s/2-10.6, y-10.6, s+21.2, s+21.2, stroke='#c9a24a', stroke_width=.25)
    i += qr(r-s/2, y, m, '#5a1117')
    i += text(r, 152, t['scan'], 4.9, ink) + text(r, 163, t['type'], 3.9, soft, italic=True) + text(r, 170, SHOWN, 4.9, rd, weight=600)
    i += text(r, 187, ' '.join(t['love']), 7.4, ink, font='Caveat', weight=700)
    return o, i

# ---------- 2. snow globe ----------
def globe_base(cx, cy, r, plaque):
    y = cy + r*.82; w = r*.72
    s = path(f'M{cx-w} {y}Q{cx} {y+r*.14} {cx+w} {y}L{cx+r*.98} {y+r*.42}Q{cx} {y+r*.62} {cx-r*.98} {y+r*.42}Z', 'url(#wood)')
    s += path(f'M{cx-w} {y}Q{cx} {y+r*.14} {cx+w} {y}', stroke='#e6b95c', stroke_width=r*.03, stroke_linecap='round')
    s += path(f'M{cx-r*.98} {y+r*.42}Q{cx} {y+r*.62} {cx+r*.98} {y+r*.42}', stroke='#e6b95c', stroke_width=r*.03, stroke_linecap='round')
    pw = r*1.12; py = y+r*.2
    return s + rect(cx-pw/2, py, pw, r*.19, '#e8bf66', rx=r*.02) + rect(cx-pw/2+.7, py+.7, pw-1.4, r*.19-1.4, stroke='#8a5b1c', stroke_width=.25, rx=r*.015) + text(cx, py+r*.123, plaque, r*.077, '#3b210f', weight=600)
def snowglobe(t):
    rnd = random.Random(24)
    night = '''<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1f45"/><stop offset=".6" stop-color="#1d3d6e"/><stop offset="1" stop-color="#34608f"/></linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e3a22"/><stop offset="1" stop-color="#3c1c10"/></linearGradient>
    <linearGradient id="inglobe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27508a"/><stop offset="1" stop-color="#8fb7dc"/></linearGradient>'''
    def sky(*clear):   # clear = boxes of text the snow should not land on
        s = rect(M, M, W-2*M, 182, 'url(#night)')
        for _ in range(230):
            x, y = rnd.uniform(M+2, W-M-2), rnd.uniform(M+2, H-M-2)
            if any(a < x < b and c < y < d for a, b, c, d in clear): continue
            s += circ(x, y, rnd.choice((.25, .35, .5, .75)), '#fff', opacity=round(rnd.uniform(.45, 1), 2))
        # one snowbank running across the fold
        s += path(f'M{M} 182Q60 168 118 180T{F+60} 176T{W-M} 180V{H-M}H{M}Z', '#d5e4f3') + path(f'M{M} 191Q70 180 140 189T{W-M} 188V{H-M}H{M}Z', '#f7fbff')
        return s
    def glass(cx, cy, r):
        return circ(cx, cy, r, stroke='#dff0ff', stroke_width=.9) + path(f'M{cx-r*.84:.2f} {cy-r*.2:.2f}A{r*.86:.2f} {r*.86:.2f} 0 0 1 {cx-r*.34:.2f} {cy-r*.79:.2f}', stroke='#fff', stroke_width=1.7, stroke_linecap='round', opacity=.75)
    r, cy = 47, 106
    o = f'<defs>{night}<clipPath id="g1"><circle cx="{RC}" cy="{cy}" r="{r}"/></clipPath></defs>' + sky((RC-66, RC+66, 22, 46), (LC-28, LC+28, 88, 132))
    o += text(RC, 38, t['merry2'], 14, '#fff6dc', weight=500)
    o += circ(RC, cy, r, 'url(#inglobe)') + '<g clip-path="url(#g1)">'
    o += path(f'M{RC-50} 122Q{RC-20} 108 {RC+8} 118T{RC+50} 116V160H{RC-50}Z', '#c4d9ec')
    for dx, y, h in ((-40,124,17),(-33,121,21),(35,121,22),(41,125,16),(16,117,15),(-15,117,14)): o += tree(RC+dx, y, h, '#1c5a48')
    o += house(RC-30, 128, 15, '#b3353a') + house(RC+15, 127, 15, '#c9762f')
    o += path(f'M{RC-50} 130Q{RC-15} 120 {RC+50} 130V160H{RC-50}Z', '#f7fbff')
    o += tree(RC, 135, 42, '#14614a') + star(RC, 92.5, 3.4, '#ffd55e')
    for dx, y, c in ((-4,108,'#e5484d'),(3,111,'#ffd55e'),(-6,118.5,'#ffd55e'),(5,120,'#e5484d'),(-1,121,'#fff'),(-8,129,'#e5484d'),(8,129,'#ffd55e'),(1,129,'#e5484d')): o += circ(RC+dx, y, .95, c)
    sx = RC + 23   # snowman
    o += circ(sx, 136, 4.3, '#fff', stroke='#b9cfe4', stroke_width=.3) + circ(sx, 130, 3, '#fff', stroke='#b9cfe4', stroke_width=.3) + path(f'M{sx-2.6} 131.9q2.6 1.6 5.2 0', stroke='#c8312f', stroke_width=1.1)
    o += circ(sx-1, 129.3, .35, '#222') + circ(sx+1, 129.3, .35, '#222') + path(f'M{sx} 129.9l-2.8 .7l2.8 .4z', '#ee7b2b') + rect(sx-2.8, 127, 5.6, .7, '#222') + rect(sx-1.8, 123.9, 3.6, 3.2, '#222')
    o += house(RC-26, 141, 12, '#2f7d78')
    for _ in range(75):
        a, d = rnd.uniform(0, 6.283), r*math.sqrt(rnd.random())*.95
        o += circ(RC+d*math.cos(a), cy+d*math.sin(a), rnd.choice((.35, .5, .7)), '#fff')
    o += '</g>' + glass(RC, cy, r) + globe_base(RC, cy, r, t['plaque'])
    o += spark(LC, 98, 6, '#ffe3a0') + text(LC, 116, t['love'][0], 9, '#fff6dc', font='Caveat', weight=700) + text(LC, 127, t['love'][1], 12, '#fff6dc', font='Caveat', weight=700)

    i = f'<defs>{night}</defs>' + sky((LC-58, LC+58, 38, 140))
    for k, l in enumerate(t['shake']): i += text(LC, 50+k*12, l, 10, '#fff6dc', weight=500, italic=k == 2)
    i += spark(LC, 86, 4, '#ffd978') + path(f'M{LC-26} 86h18M{LC+8} 86h18', stroke='#ffd978', stroke_width=.4)
    for k, l in enumerate(t['step']): i += text(LC, 101+k*8, l, 5.3, '#e6f1ff')
    i += text(LC, 127, t['type'], 4.1, '#cfe2f7', italic=True) + text(LC, 135, SHOWN, 5.2, '#ffd978', weight=600)
    for x, y, h in ((17,189,24),(29,192,32),(43,190,20),(122,191,22),(136,190,30)): i += tree(x, y, h, '#14513f')
    i += house(60, 195, 18, '#b3353a') + house(90, 194, 16, '#c9762f')
    r, cy, m = 57, 92, 2; s = N*m
    qy = cy - s/2 - 5; bank = qy + s + 8.2
    i += circ(RC, cy, r, '#fff') + f'<clipPath id="g2"><circle cx="{RC}" cy="{cy}" r="{r}"/></clipPath><g clip-path="url(#g2)">'
    i += path(f'M{RC-60} {bank+4}Q{RC-25} {bank-1} {RC} {bank+2}T{RC+60} {bank+3}V160H{RC-60}Z', '#d3e3f2')
    for dx, dy, h, c in ((-25,11,11,'#14614a'),(26,11,11,'#14614a'),(-19,13,9.5,'#1c7358'),(19,13,9.5,'#1c7358')): i += tree(RC+dx, bank+dy, h, c)
    i += house(RC-13, bank+13, 8, '#b3353a') + house(RC+5, bank+13, 8, '#c9762f')
    i += path(f'M{RC-60} {bank+16}Q{RC} {bank+10} {RC+60} {bank+16}V160H{RC-60}Z', '#f1f7fd') + '</g>'
    i += qr(RC-s/2, qy, m, '#0d1f45') + circ(RC, cy, r, stroke='#a9cbea', stroke_width=1.6) + globe_base(RC, cy, r, t['plaque'])
    return o, i

# ---------- 3. railway ----------
def train(x, y, s):
    """Heading right; x is the nose of the engine, y the top of the rail."""
    dark, brass, glow = '#2a2430', '#d9a441', '#ffe38f'
    def wheels(*w): return ''.join(circ(a, -r, r, dark) + circ(a, -r, r*.62, brass) + circ(a, -r, r*.24, dark) for a, r in w)
    o = f'<g transform="translate({x} {y}) scale({s})">'
    o += path('M-1 -1.4L4 -1.4L0 -6h-3z', dark) + rect(-21, -11, 19, 7.4, '#c8312f', rx=2.4) + rect(-22, -5, 21, 2, '#7f1920')
    o += rect(-6.8, -16.5, 3.2, 6, dark) + rect(-7.8, -17.8, 5.2, 1.8, brass, rx=.5) + path('M-13.5 -11a2 2.4 0 0 1 4 0z', brass)
    o += rect(-9, -11, .8, 7.4, brass) + rect(-15, -11, .8, 7.4, brass) + circ(-1.6, -8.6, 1.2, glow)
    o += rect(-29, -17, 9.5, 14, '#1f5b4c') + rect(-30.2, -18.6, 12, 1.9, '#fff', rx=.9) + rect(-27, -14.6, 5.4, 4.6, glow, rx=.4)
    o += wheels((-4.5, 1.9), (-10.5, 2.5), (-16.5, 2.5), (-25, 2.5))
    def coach(x0, c):
        q = rect(x0+.5, -15, 24, 11.8, c, rx=.8) + rect(x0-.6, -16.8, 26.2, 2.2, '#fff', rx=1.1) + rect(x0+.5, -6.4, 24, .7, '#f0cd7c')
        return q + ''.join(rect(x0+2.4+k*5.4, -12.8, 3.9, 4.6, glow, rx=.4) for k in range(4))
    def gifts(x0, c):
        q = ''
        for gx, w, h, col, rb in ((2, 6, 6, '#3f8f87', '#fff'), (9, 7, 8, '#f0cd7c', '#c8312f'), (17, 6, 5.4, '#c8312f', '#fff')):
            mx, ty = x0+gx+w/2, -8-h
            q += rect(x0+gx, ty, w, h+2, col) + rect(mx-.5, ty, 1, h, rb) + circ(mx-1.1, ty-.8, .9, stroke=rb, stroke_width=.6) + circ(mx+1.1, ty-.8, .9, stroke=rb, stroke_width=.6)
        return q + rect(x0+.5, -9, 24, 5.8, c, rx=.5) + rect(x0+.5, -9, 24, .8, '#f0cd7c')
    for x0, c, body in ((-57, '#7f1920', gifts), (-85, '#1f5b4c', coach), (-113, '#c8312f', coach), (-141, '#1f5b4c', coach)):
        o += rect(x0, -3.6, 25, 1.2, dark) + rect(x0+25, -3.6, 3, .8, dark) + body(x0, c) + wheels((x0+5, 1.9), (x0+20, 1.9))
    return o + '</g>'
def peak(x, y, w, h, c, shade):
    top, k = y-h, .34
    s = path(f'M{x-w/2} {y}L{x} {top}L{x+w/2} {y}Z', c) + path(f'M{x} {top}L{x+w/2} {y}H{x+w*.08}L{x-w*.03} {top+h*.5}Z', shade)
    return s + path(f'M{x} {top}L{x+w/2*k} {top+h*k}L{x+w*.09} {top+h*k*.82}L{x+w*.03} {top+h*k*1.2}L{x-w*.04} {top+h*k*.85}L{x-w*.1} {top+h*k*1.12}L{x-w/2*k} {top+h*k}Z', '#fffaf0')
def railway(t):
    ink, red, cream, grey = '#20304a', '#b3262e', '#fdf3df', '#5c6880'
    o = f'''<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f3b63"/><stop offset=".3" stop-color="#5d6791"/><stop offset=".55" stop-color="#eda98a"/><stop offset=".72" stop-color="#fbdca6"/></linearGradient><clipPath id="sheet"><rect x="{M}" y="{M}" width="{W-2*M}" height="{H-2*M}"/></clipPath></defs><g clip-path="url(#sheet)">'''
    o += rect(M, M, W-2*M, H-2*M, 'url(#dusk)') + circ(266, 84, 11, '#fff3cf')
    rnd = random.Random(7)
    for _ in range(90):
        x, y = rnd.uniform(M, W-M), M+70*rnd.random()**1.6
        if 18 < y < 60 and (abs(x-RC) < 68 or abs(x-LC) < 28): continue
        o += circ(x, y, rnd.choice((.25, .4, .55)), '#fff', opacity=.9)
    for a in ((30,150,90,62),(140,150,96,60),(252,150,100,50),(292,150,80,60)): o += peak(*a, '#6f86a8', '#5d7396')
    for a in ((85,150,110,82),(200,150,120,74)): o += peak(*a, '#7c93b3', '#687fa1')
    o += path(f'M{M} 146Q50 132 100 144T200 140T{W-M} 142V{H}H{M}Z', '#dbe6ef')
    for x in range(10, 296, 9): o += tree(x + rnd.uniform(-2, 2), 150 + rnd.uniform(-3, 3), rnd.uniform(13, 21), '#2b6a5b')
    # viaduct across both covers
    o += rect(M, 157, W-2*M, 8, '#8f4a3b') + rect(M, 155.6, W-2*M, 2.2, '#fff')
    d, rims = f'M{M} 164H{W-M}V{H}H{M}Z', ''
    for k in range(14):
        x = F - 8.5 + (k-6)*22
        d += f'M{x} {H}V181a8.5 9 0 0 1 17 0V{H}Z'
        rims += path(f'M{x} 181a8.5 9 0 0 1 17 0', stroke='#7c3d31', stroke_width=1.2)
    o += rect(M, 164, W-2*M, 40, '#c9d8e6') + path(d, '#a65a47', fill_rule='evenodd') + rims
    o += path(f'M{M} 198Q60 188 120 197T230 195T{W-M} 196V{H}H{M}Z', '#f7fbff')
    for x, y, h in ((18,203,24),(31,205,17),(120,203,19),(176,204,18),(273,204,28),(258,205,19)): o += tree(x, y, h, '#1f5b4c')
    for x, y, r in ((258,131,2.6),(253,127,3.8),(246,122.5,5),(237,119,6),(226,117,5.4)): o += circ(x, y, r, '#fffaf0', opacity=.93)
    o += train(266, 155.6, 1.12) + '</g>'
    size = 11 if len(t['rail']) > 14 else 20
    o += text(RC, 26, t['onenight'], 3.8, '#ffe3a0', track=1.6, weight=600) + text(RC, 42 if size < 20 else 46, t['rail'], size, cream, weight=600) + text(RC, 54 if size < 20 else 57, t['railsub'], 5.6, cream, italic=True)
    o += text(LC, 34, t['love'][0], 8, cream, font='Caveat', weight=700) + text(LC, 45, t['love'][1], 11, cream, font='Caveat', weight=700)

    x0, x1 = 15, F-10; l = (x0+x1)/2
    i = text(l, 38, t['dep'], 14, red, weight=600) + text(l, 47, t['onenight'], 3.6, ink, track=1.5, weight=600)
    i += path(f'M{x0} 55H{x1}M{x0} 56.4H{x1}', stroke=ink, stroke_width=.4)
    ys = [74, 98, 122, 146]
    i += path(f'M{x0+8} {ys[0]}V{ys[-1]}', stroke=ink, stroke_width=1.6) + path(f'M{x0+8} {ys[0]}V{ys[-1]}', stroke='#fff', stroke_width=.6, stroke_dasharray='2 2')
    for k, ((name, when), y) in enumerate(zip(t['stops'], ys)):
        last = k == 3
        i += circ(x0+8, y, 4.6, red if last else '#fff', stroke=ink, stroke_width=1)
        i += star(x0+8, y, 2.7, '#ffe3a0') if last else text(x0+8, y+1.7, str(k+1), 4.8, ink, weight=700)
        i += text(x0+18, y-.2, name, 7.2, red if last else ink, 'start', weight=600) + text(x0+18, y+6.6, when, 4.6, grey, 'start', italic=True)
    i += train(x1-14, 186, .66) + path(f'M{x0} 186.3H{x1}', stroke=ink, stroke_width=.6)
    # ticket with notched corners
    a, b, top, bot, n = F+12, W-15, 20, 190, 6; c = (a+b)/2
    i += path(f'M{a+n} {top}H{b-n}A{n} {n} 0 0 0 {b} {top+n}V{bot-n}A{n} {n} 0 0 0 {b-n} {bot}H{a+n}A{n} {n} 0 0 0 {a} {bot-n}V{top+n}A{n} {n} 0 0 0 {a+n} {top}Z', cream, stroke=red, stroke_width=.9)
    i += rect(a+8, 29, b-a-16, 17, red) + text(c, 41, t['ticket'], 10, cream, weight=700, track=3)
    for q, (k, v) in zip((0, .36, .6), t['fields']):
        x = a+8+(b-a-16)*q
        i += text(x, 55, k, 2.9, red, 'start', weight=700, track=.4) + text(x, 62.5, v, 6, ink, 'start', weight=600)
    i += path(f'M{a+3} 69H{b-3}', stroke=red, stroke_width=.6, stroke_dasharray='.1 2', stroke_linecap='round')
    m = 2.2; s = N*m; y = 84
    i += rect(c-s/2-8.8, y-8.8, s+17.6, s+17.6, '#fff', stroke=ink, stroke_width=.5) + qr(c-s/2, y, m, ink)
    i += text(c, 166, t['board'], 4.7, ink, weight=600) + text(c, 174.5, t['type'], 3.7, grey, italic=True) + text(c, 181.5, SHOWN, 4.7, red, weight=600)
    return o, i

# ---------- 4. knitted ----------
P = 2.5; COLS, ROWS = 114, 79; OX, OY = M, 6.25   # stitch size and grid, 57 stitches per panel
GLYPH = {'A':'.##.#..##..######..##..##..#','C':'.####...#...#...#...#....###','D':'###.#..##..##..##..##..####.','G':'.####...#...#.###..##..#.###','H':'#..##..##..######..##..##..#',
 'E':'#####...#...###.#...#...####','I':'#######','J':'...#...#...#...#...##..#.##.','L':'#...#...#...#...#...#...####','M':'#...###.###.#.##.#.##...##...##...#','O':'.##.#..##..##..##..##..#.##.','P':'###.#..##..####.#...#...#...',
 'R':'###.#..##..####.#.#.#..##..#','S':'.####...#....##....#...####.','T':'#####..#....#....#....#....#....#..','U':'#..##..##..##..##..##..#.##.','Y':'#...##...#.#.#...#....#....#....#..'}
DEER = '''
..........#.#...#.#
..........#.##.##.#
...........##...##.
............##.##..
.............###...
.............#####.
.#...........######
..#.........####...
..############.....
.#############.....
.#############.....
.############......
.###.....#.##......
.##......#..##.....
.#.#......#..#.....
.#..#.....#...#....
.#..#.....#...#....
'''.strip('\n').split('\n')
HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
def knit_word(cells, word, cx, y, k=1):
    ws = [len(GLYPH[c])//7 for c in word]; x = cx - (sum(ws)*k + (len(ws)-1)*k)//2
    for c, w in zip(word, ws):
        for p, v in enumerate(GLYPH[c]):
            if v == '#': cells |= {(x+p % w*k+a, y+p//w*k+b) for a in range(k) for b in range(k)}
        x += (w+1)*k
def rose(cells, cx, cy, a):   # the eight-petalled selburose
    for x in range(1, a+1):
        for y in range(x+1, x+a+1):
            for u, v in ((x, y), (y, x)): cells |= {(cx+p*u, cy+q*v) for p in (1, -1) for q in (1, -1)}
def pic(cells, art, x, y, flip=False):
    for j, r in enumerate(art):
        for i, c in enumerate(r):
            if c == '#': cells.add((x + (len(art[0])-1-i if flip else i), y+j))
def firtree(cells, cx, y):
    for j, w in enumerate((0, 1, 2, 1, 2, 3, 2, 3, 4, 5)): cells |= {(cx+i, y+j) for i in range(-w, w+1)}
    cells |= {(cx, y+10), (cx, y+11)}
def zig(cells, y, up=True):
    for x in range(COLS):
        p = abs(x % 6 - 3)
        cells |= {(x, y+j) for j in range(4) if ((p <= j) if up else (p <= 3-j))}
def dots(cells, y): cells |= {(x, y) for x in range(0, COLS, 2)}
def stitches(cells, fill, slant=.24):
    d, h, q = '', P/2, P*slant
    for x, y in sorted(cells):
        X, Y = OX+x*P, OY+y*P - q/2
        d += f'M{X:.2f} {Y:.2f}l{h:.2f} {q:.2f}v{P:.2f}l{-h:.2f} {-q:.2f}zM{X+P:.2f} {Y:.2f}l{-h:.2f} {q:.2f}v{P:.2f}l{h:.2f} {-q:.2f}z'
    return path(d, fill)
def yarn():
    h, q = P/2, P*.24; d = ''
    for y in range(ROWS+1): d += f'M{OX} {OY+y*P-q/2:.3f}' + f'l{h} {q}l{h} {-q}'*COLS
    for x in range(COLS*2+1): d += f'M{OX+x*h} {OY}v{ROWS*P}'
    return path(d, stroke='#4a0a10', stroke_width=.2, stroke_opacity=.38)
def knitted(t):
    red, half = '#b3222b', 57
    c = set()
    for y in (1, 8, 68, 75, 77): dots(c, y)
    zig(c, 3); zig(c, 70, False)
    fx = half + 28
    if len(''.join(t['knit'])) > 9: knit_word(c, t['knit'][0], fx, 11); knit_word(c, t['knit'][1], fx, 19)
    else: knit_word(c, t['knit'][0], fx-10, 15); knit_word(c, t['knit'][1], fx+9, 15)
    knit_word(c, t['knitdad'], fx, 29, 2)
    pic(c, DEER, fx-26, 48); pic(c, DEER, fx+8, 48, True); firtree(c, fx, 53)
    for y in (19, 57):
        for x in (10, 28, 46): rose(c, x, y, 4)
    rose(c, 28, 38, 4)
    for x in (10, 46): firtree(c, x, 32)
    box = rect(OX, OY, COLS*P, ROWS*P, red)
    o = f'<clipPath id="kn">{box}</clipPath>{box}<g clip-path="url(#kn)">' + stitches(c, '#fffaf0') + yarn() + '</g>'

    c = set()
    for y in (1, 8, 70, 77): dots(c, y)
    zig(c, 3); zig(c, 72, False)
    q0, qy = half + 14, 21
    for x in (q0-9, q0+N+8):   # side trim, clear of the four-stitch quiet zone
        for y in (22, 32, 43): pic(c, HEART, x-3, y)   # solid shapes: rings and diamonds look like QR corners to a scanner
    pic(c, DEER, 3, 50); pic(c, DEER, 35, 50, True); firtree(c, 28, 55)
    i = stitches(c, red) + qr(OX+q0*P, OY+qy*P, P, '#8f1620')   # plain squares: V-shaped stitches do not scan reliably
    qc, l = OX + (q0+N/2)*P, OX + 28.5*P
    i += text(qc, 43, t['knitscan'], 7, red, weight=600)
    i += text(qc, 148, t['scan'], 4.9, '#2d2230') + text(qc, 158, t['type'], 3.9, '#6b5747', italic=True) + text(qc, 165.5, SHOWN, 5, red, weight=600)
    for k, s in enumerate(t['knithead']): i += text(l, 43+k*10.5, s, 8.4, red, weight=500, italic=True)
    # A quiet space to write in by hand.
    for y in (76, 88, 100, 112): i += path(f'M{l-46} {y}h92', stroke='#cf8f8c', stroke_width=.35, stroke_dasharray='.1 1.3', stroke_linecap='round')
    return o, i

DESIGNS = [('1-storybook', storybook), ('2-snow-globe', snowglobe), ('3-railway', railway), ('4-knitted', knitted)]
def html(pages):
    body = ''.join(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{p}</svg>' for p in pages)
    return f'''<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..800&display=block">
    <style>@page{{size:297mm 210mm;margin:0}}*{{-webkit-print-color-adjust:exact;print-color-adjust:exact}}body{{margin:0}}svg{{display:block;width:297mm;height:209.9mm;break-after:page;break-inside:avoid}}svg:last-child{{break-after:auto}}</style>{body}'''
CROWDED = '''()=>[...document.querySelectorAll('svg')].flatMap(s=>[...s.querySelectorAll('text')].filter(e=>{
  const b=e.getBBox();return b.x<11||b.x+b.width>286||(b.x<153&&b.x+b.width>144)}).map(e=>e.textContent))'''
def main():
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome')
        for lang, t in TEXT.items():
            out = HERE / {'en': 'english', 'no': 'norsk'}[lang]; out.mkdir(exist_ok=True)
            for name, fn in DESIGNS:
                g = b.new_page(); g.set_content(html(fn(t)), wait_until='networkidle'); g.evaluate('document.fonts.ready')
                assert g.evaluate("[...document.fonts].some(f=>f.family.includes('Fraunces')&&f.status=='loaded')"), 'fonts missing'
                over = g.evaluate(CROWDED)
                if over: print('TEXT OUT OF PANEL', lang, name, ascii(over))
                g.pdf(path=str(out / f'{name}.pdf'), prefer_css_page_size=True, print_background=True); g.close()
        b.close()
if __name__ == '__main__': main()
