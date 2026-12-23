"""Pakuje klatki v9: sciana to jeden nieprzezroczysty obraz, pierwsze klatki to tylko zmieniony wycinek,
dalsze to samo urzadzenie przyciete do krawedzi. Zapisuje f/ i klatki.js. Uruchomiony ponownie robi tylko nowe."""
import json, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter
V = '/Users/michal/sc/webpages-pocs/michal/v9'; F = V + '/f'; MOD = ['kamera', 'sklep', 'teren', 'glos']; TLO = (245, 244, 239)
Q = dict(kamera=80, sklep=82, teren=70, glos=80)
KL = sorted({float(v) for v in [*range(33), *[v / 2 for v in range(21, 46)]]}); KL = [int(v) if v == int(v) else v for v in KL]
STARE = json.loads(open('stare/klatki.js').read()[len('const KLATKI='):].rstrip().rstrip(';'))
R = json.load(open('ramki.json')) if os.path.exists('ramki.json') else {}
braki = []


def zrodlo(z, k, f, n):                          # nowy render ma pierwszenstwo przed klatkami ocalonymi sprzed restartu
    if f != int(f): p = [f'{z}2/{k}-h_{int(f * 2):03d}.png']
    else: p = [f'{z}2/{k}_{int(f):03d}.png', f'{z}/{k}_{int(f):03d}.png', f'zapas/{k}_{int(f):03d}.png' if z == 'd' else '', 'stare/' + ('m/' if z == 'm' else '') + (f'{k}/{n:02d}.webp' if n else 'sciana.webp')]
    for q in p:
        if os.path.exists(q) and time.time() - os.path.getmtime(q) > 4:
            w = Image.open(q).size[0]
            if w >= 860 and (z == 'm' or w >= 1600): return q
    braki.append(f'{z}:{k}:{f}')


def enc(im, o, q):
    os.makedirs(os.path.dirname(o), exist_ok=True); t = 'tmp/' + o[len(F) + 1:].replace('/', '_') + '.png'; os.makedirs('tmp', exist_ok=True); im.save(t, compress_level=1)
    subprocess.run(['cwebp', '-quiet', '-q', str(q), '-alpha_q', '85', '-m', '5', t, '-o', o], check=True); os.remove(t)


def plasko(p, boki=.07):                         # na tle strony, z cieniem wygaszonym przy krawedziach
    m = Image.open(p).convert('RGBA'); a = np.asarray(m).astype(float); h, w = a.shape[:2]; al = a[..., 3] / 255; cialo = np.asarray(m.getchannel('A').filter(ImageFilter.MaxFilter(5))) > 215
    s = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1)); x = np.arange(w) / w; y = np.arange(h) / h
    maska = np.minimum(s(x / boki), s((1 - x) / boki))[None, :] * (s((1 - y) / boki) * s((y - .05) / .3))[:, None]; al = np.where(cialo, al, al * maska)
    return Image.fromarray((a[..., :3] * al[..., None] + np.array(TLO) * (1 - al[..., None]) + .5).clip(0, 255).astype('uint8'))


def rama(b, w, h, n=8):                          # parzyste krawedzie z zapasem
    x0, y0, x1, y1 = max(0, b[0] - n) // 2 * 2, max(0, b[1] - n) // 2 * 2, min(w, b[2] + n + 1) // 2 * 2, min(h, b[3] + n + 1) // 2 * 2; return x0, y0, x1, y1


def bbox(m): ys, xs = np.where(m); return (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)


def klatka(z, k, n, f):
    d = 'm/' if z == 'm' else ''; o = f'{F}/{d}{k}/{n:02d}.webp'; key = f'{z}/{k}/{n}'; p = zrodlo(z, k, f, n)
    if not p: return
    sc = zrodlo(z, 'kamera', 0, 0); wer = [4 if z == 'm' and f > 13 else 3, p, os.path.getmtime(p)] + ([os.path.getmtime(sc)] if f <= 9 and sc else [])
    if key in R and R[key]['z'] == wer and os.path.exists(o): return
    if f <= 9:                                   # wycinek sciany, w ktorym cos sie zmienilo
        im = plasko(p); w, h = im.size
        s0 = SC[z]; r = np.abs(np.asarray(im).astype(int) - np.asarray(s0).astype(int)).max(-1); r = np.asarray(Image.fromarray(r.clip(0, 90).astype('uint8')).filter(ImageFilter.GaussianBlur(w / 200))) > 7
        b = rama(bbox(r), w, h, 14) if r.any() else (0, 0, 16, 16); wy = im.crop(b)
        # miekka krawedz wycinka, zeby reszta cienia nie zostawiala sladu
        ma = np.ones((b[3] - b[1], b[2] - b[0])); e = 12; x = np.minimum(np.arange(ma.shape[1]), np.arange(ma.shape[1])[::-1]) / e; y = np.minimum(np.arange(ma.shape[0]), np.arange(ma.shape[0])[::-1]) / e
        if b[0] > 0 or b[2] < w: ma *= np.clip(x, 0, 1)[None, :]
        ma *= np.clip(y, 0, 1)[:, None]; wy.putalpha(Image.fromarray((ma * 255).astype('uint8')))
    else:
        m = Image.open(p).convert('RGBA'); w, h = m.size; A = m.getchannel('A'); a = np.asarray(A).astype(float); cialo = np.asarray(A.filter(ImageFilter.MaxFilter(5))) > 215
        t = min(1, max(0, (f - 13) / 13)) if z == 'm' else 0; t = t * t * (3 - 2 * t); a = np.where(cialo, a, a * t)
        if t:
            x = np.arange(w) / w; y = np.arange(h) / h; g = np.minimum(np.clip(x / .08, 0, 1), np.clip((1 - x) / .08, 0, 1))[None, :] * np.clip((1 - y) / .1, 0, 1)[:, None]; a = np.where(cialo, a, a * g)
        a = a.astype('uint8'); m.putalpha(Image.fromarray(a)); b = rama(bbox(a > (1 if t else 10)), w, h, 2); wy = m.crop(b)
    enc(wy, o, Q[k] - (2 if d else 0)); R[key] = {'z': wer, 'r': [round(b[0] / w, 5), round(b[1] / h, 5), round((b[2] - b[0]) / w, 5), round((b[3] - b[1]) / h, 5)]}


def calosc(p, o, q, plaski=True):
    if os.path.exists(p) and (not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(p) or o not in R):
        enc(plasko(p) if plaski else Image.open(p), o, q); R[o] = 1
    elif not os.path.exists(p): braki.append(p)


SC = {z: plasko(zrodlo(z, 'kamera', 0, 0)) for z in 'dm'}; os.makedirs(F + '/hi', exist_ok=True)
with ThreadPoolExecutor(3) as e:
    J = []
    for z in 'dm':
        for k in MOD: J += [e.submit(klatka, z, k, n, f) for n, f in enumerate(KL) if n]
    bl = [j.exception() for j in J if j.exception()]; print('bledy', bl[:3]) if bl else None; json.dump(R, open('ramki.json', 'w'))
    J = []
    for z, d in (('d', ''), ('m', 'm/')):
        s0 = zrodlo(z, 'kamera', 0, 0)
        if s0: J.append(e.submit(calosc, s0, f'{F}/{d}sciana.webp', 84))
        for k in MOD: J.append(e.submit(calosc, f'{z}/hole-{k}_000.png', f'{F}/{d}hole-{k}.webp', 80))
    J += [e.submit(calosc, 'p2/kontakt_000.png', F + '/kontakt.webp', 84), e.submit(calosc, 'p2/kontakt-m_000.png', F + '/m/kontakt.webp', 84), e.submit(calosc, 'hi/sciana_000.png', F + '/hi/sciana.webp', 84)]
    [j.result() for j in J]

    def hi(k):
        p = f'hi/{k}_032.png'; o = f'{F}/hi/{k}.webp'
        if not os.path.exists(p): braki.append(p); return
        if R.get('hi/' + k, {}).get('z') == os.path.getmtime(p): return
        m = Image.open(p).convert('RGBA'); w, h = m.size; A = m.getchannel('A'); a = np.asarray(A); a = np.where(np.asarray(A.filter(ImageFilter.MaxFilter(5))) > 215, a, 0).astype('uint8'); m.putalpha(Image.fromarray(a)); b = rama(bbox(a > 10), w, h, 2)
        enc(m.crop(b), o, Q[k] + 2); R['hi/' + k] = {'z': os.path.getmtime(p), 'r': [round(b[0] / w, 5), round(b[1] / h, 5), round((b[2] - b[0]) / w, 5), round((b[3] - b[1]) / h, 5)]}

    def pro(i):
        p = f'p2/proces_{i:03d}.png'
        if not os.path.exists(p): braki.append(p); return
        if R.get(f'p/{i}', {}).get('z') == os.path.getmtime(p): return
        m = Image.open(p).convert('RGBA'); w, h = m.size; a = np.asarray(m.getchannel('A')); b = rama(bbox(a > 6), w, h, 2); enc(m.crop(b), f'{F}/proces/{i:02d}.webp', 80)
        R[f'p/{i}'] = {'z': os.path.getmtime(p), 'r': [round(b[0] / w, 5), round(b[1] / h, 5), round((b[2] - b[0]) / w, 5), round((b[3] - b[1]) / h, 5)]}
    list(e.map(hi, MOD)); list(e.map(pro, range(73)))
json.dump(R, open('ramki.json', 'w'))
K = {k: {'d': STARE[k]['d'], 'm': STARE[k]['m'], 'rd': [R.get(f'd/{k}/{n}', {}).get('r', 0) for n in range(len(KL))], 'rm': [R.get(f'm/{k}/{n}', {}).get('r', 0) for n in range(len(KL))], 'rh': R.get('hi/' + k, {}).get('r', 0)} for k in MOD}
K['klatki'] = KL; K['droga'] = STARE['droga']; K['proces'] = {'n': 72, 'b': [.22, .05, .82, .82], 'a': 1216 / 1088, 'r': [R.get(f'p/{i}', {}).get('r', 0) for i in range(73)]}
open(V + '/klatki.js', 'w').write('const KLATKI=' + json.dumps(K, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('brakuje', len(braki), braki[:6]); subprocess.run(['du', '-sh', F, F + '/m', F + '/proces'])
