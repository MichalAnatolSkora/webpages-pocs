# tekstury szerokiego modulu platnosci (proporcja cegly z logo)
from PIL import Image, ImageDraw, ImageFont
P = 220
INK, DIM, HAIR, BG, PAP, ACC = (24, 24, 23), (62, 60, 54), (180, 174, 158), (247, 245, 239), (255, 254, 250), (171, 74, 43)
def F(s, w=0): return ImageFont.truetype('/System/Library/Fonts/HelveticaNeue.ttc', int(s * P), index=w)
def S(s): return F(s * .96, 10)      # naglowki bez szeryfow, jak na stronie (dawniej Georgia Bold)
def M(s): return ImageFont.truetype('/System/Library/Fonts/Menlo.ttc', int(s * P))
def karta(w, h, bg): im = Image.new('RGB', (int(w * P), int(h * P)), bg); return im, ImageDraw.Draw(im)
def t(d, x, y, s, f, c=INK, a='lm'): d.text((x * P, y * P), s, font=f, fill=c, anchor=a)
def box(d, x, y, w, h, r=.08, **k): d.rounded_rectangle([x * P, y * P, (x + w) * P, (y + h) * P], r * P, **k)
def lin(d, x, y, w, c=HAIR): d.line([x * P, y * P, (x + w) * P, y * P], fill=c, width=4)

im, d = karta(9.4, 3.3, BG); t(d, .42, .44, 'Order', S(.4))
for i, (n, c) in enumerate((('Coffee beans, 1 kg', '89.00 PLN'), ('Mug, 2 pcs', '98.00 PLN'))):
    y = .78 + i * .73; box(d, .42, y, .64, .64, .07, fill=(232, 228, 215))
    if i == 0: d.polygon([(x * P, z * P) for x, z in ((.58, y + .11), (.90, y + .11), (.94, y + .55), (.54, y + .55))], fill=(74, 52, 40)); box(d, .63, y + .24, .22, .17, .02, fill=(240, 232, 214))
    else: d.arc([.78 * P, (y + .2) * P, .99 * P, (y + .44) * P], -90, 90, fill=ACC, width=int(.05 * P)); box(d, .54, y + .14, .34, .38, .05, fill=ACC)
    t(d, 1.24, y + .32, n, F(.25, 10)); t(d, 5.0, y + .32, c, F(.25), INK, 'rm')
lin(d, .42, 2.26, 4.58); t(d, .42, 2.53, 'Total', F(.3, 1)); t(d, 5.0, 2.53, '187.00 PLN', F(.34, 1), INK, 'rm'); box(d, 5.5, .22, 3.6, 2.86, .16, outline=HAIR, width=5); im.save('tex/m_strona.png')

im, d = karta(3.5, 2.8, PAP); t(d, .26, .4, 'Payment', S(.31))
for i, n in enumerate(('Card', 'BLIK', 'Transfer')):
    on = i == 0; box(d, .26 + i * 1.01, .74, .94, .46, .07, outline=ACC if on else HAIR, width=8 if on else 5); t(d, .73 + i * 1.01, .98, n, F(.2, 10), ACC if on else INK, 'mm')
box(d, .26, 1.34, 2.96, .44, .07, outline=HAIR, width=5); t(d, .4, 1.57, 'Card number', F(.19), DIM); im.save('tex/m_forma.png')
im, d = karta(2.96, .56, ACC); t(d, 1.48, .28, 'Pay 187.00 PLN', F(.235, 10), (255, 252, 246), 'mm'); im.save('tex/m_przycisk.png')
im, d = karta(5.0, .5, (62, 64, 68)); box(d, .24, .23, .16, .13, .02, fill=(225, 224, 218)); d.arc([.265 * P, .12 * P, .375 * P, .34 * P], 180, 360, fill=(225, 224, 218), width=6); t(d, .55, .26, 'Your shop / checkout', F(.24), (228, 227, 221)); im.save('tex/m_adres.png')

K, W, O, G, C = (214, 122, 86), (226, 223, 212), (222, 184, 120), (125, 122, 114), (158, 186, 160)
im, d = karta(9.0, 3.6, (21, 22, 24)); d.rectangle([0, 0, .8 * P, 3.6 * P], fill=(27, 28, 30)); f = M(.25)
kod = [[('var ', K), ('payment = ', W), ('await ', K), ('provider', W), ('.Create(', O), ('order', W), (');', W)], [('return ', K), ('Redirect', O), ('(payment.Url);', W)], [], [('// provider confirms the payment', G)], [('if ', K), ('(signature', W), ('.IsValid(', O), ('data))', W)], [('    order.Status = ', W), ('"paid"', C), (';', W)]]
for i, l in enumerate(kod):
    y = .5 + i * .52; t(d, .56, y, str(i + 1), M(.2), (100, 98, 92), 'rm'); x = 1.1
    for s, c in l: t(d, x, y, s, f, c); x += d.textlength(s, font=f) / P
im.save('tex/m_kod.png')

im, d = karta(8.9, 3.45, BG); X = (.4, 2.4, 4.6, 6.6)
for i, r in enumerate((('1046', 'card', '187.00 PLN', 1), ('1045', 'BLIK', '54.00 PLN', 1), ('1044', 'transfer', '320.00 PLN', 0), ('1043', 'card', '89.00 PLN', 1))):
    y = .1 + i * .82
    if i: lin(d, .4, y, 8.1)
    [t(d, a, y + .42, s, F(.27, 10 if a == .4 else 0)) for a, s in zip(X, r[:3])]
    box(d, 6.6, y + .15, 0.9 if r[3] else 1.34, .54, .08, fill=(186, 220, 194) if r[3] else (226, 222, 210)); t(d, 6.78, y + .43, 'paid' if r[3] else 'pending', F(.27, 10), (22, 96, 56) if r[3] else (120, 116, 104))
im.save('tex/m_lista.png')

# maski pisma do rysunku technicznego (p_*): odleglosc od koloru tla
import numpy as np
for n in ('strona', 'forma', 'przycisk', 'adres', 'kod', 'lista'):
    a = np.asarray(Image.open(f'tex/m_{n}.png')).astype(int); d = np.abs(a - a[a.shape[0]//2, 3]).max(2)
    if n == 'kod': d = np.abs(a - np.array([21, 22, 24])).max(2)
    Image.fromarray((np.clip((d - 37) / 32, 0, 1) * 255).astype('uint8')).save(f'tex/p_{n}.png')
