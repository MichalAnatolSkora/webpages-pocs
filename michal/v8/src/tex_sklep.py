# tekstury sceny "sklep internetowy z platnoscia": strona zamowienia, formularz, kod, lista zamowien
from PIL import Image, ImageDraw, ImageFont
P = 170                                       # pikseli na jednostke modelu
INK, DIM, HAIR, BG, PAP, ACC = (24, 24, 23), (58, 56, 50), (178, 172, 156), (247, 245, 239), (255, 254, 250), (171, 74, 43)


def F(s, w=0): return ImageFont.truetype('/System/Library/Fonts/HelveticaNeue.ttc', int(s * P * (1.13 if s < .3 else 1)), index=w)   # 0 zwykly, 1 gruby, 10 sredni
def S(s): return ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia Bold.ttf', int(s * P))
def M(s): return ImageFont.truetype('/System/Library/Fonts/Menlo.ttc', int(s * P))


def karta(w, h, bg):
    im = Image.new('RGB', (int(w * P), int(h * P)), bg); return im, ImageDraw.Draw(im)


def t(d, x, y, s, f, c=INK, a='lm'): d.text((x * P, y * P), s, font=f, fill=c, anchor=a)
def box(d, x, y, w, h, r=.1, **k): d.rounded_rectangle([x * P, y * P, (x + w) * P, (y + h) * P], r * P, **k)
def lin(d, x, y, w, c=HAIR): d.line([x * P, y * P, (x + w) * P, y * P], fill=c, width=3)


# strona zamowienia 11.4 x 7.5
im, d = karta(11.4, 7.5, BG)
t(d, .55, .72, 'Twój sklep', S(.42)); [t(d, 7.2 + i * 1.35, .72, s, F(.24), DIM) for i, s in enumerate(('Kawa', 'Kubki', 'Koszyk'))]; lin(d, 0, 1.3, 11.4)
t(d, .55, 2.0, 'Zamówienie', S(.5))
for i, (n, q, c) in enumerate((('Kawa ziarnista', '1 kg', '89,00 zł'), ('Kubek', '2 szt.', '98,00 zł'))):
    y = 2.6 + i * 1.35; box(d, .55, y, 1.1, 1.1, .1, fill=(232, 228, 215))
    if i == 0:
        d.polygon([(x * P, z * P) for x, z in ((.82, y + .2), (1.38, y + .2), (1.44, y + .95), (.76, y + .95))], fill=(74, 52, 40)); box(d, .9, y + .42, .4, .3, .03, fill=(240, 232, 214))
    else:
        d.arc([1.15 * P, (y + .36) * P, 1.5 * P, (y + .76) * P], -90, 90, fill=ACC, width=int(.075 * P)); box(d, .76, y + .25, .56, .64, .08, fill=ACC)
    t(d, 1.9, y + .38, n, F(.27, 10)); t(d, 1.9, y + .76, q, F(.22), DIM); t(d, 5.35, y + .55, c, F(.26), INK, 'rm')
lin(d, .55, 5.4, 4.8); t(d, .55, 5.78, 'Dostawa', F(.25), DIM); t(d, 5.35, 5.78, '12,00 zł', F(.25), INK, 'rm')
t(d, .55, 6.5, 'Razem', F(.32, 1)); t(d, 5.35, 6.5, '199,00 zł', F(.36, 1), INK, 'rm')
box(d, 6.05, 1.75, 4.8, 5.3, .22, outline=HAIR, width=4)
im.save('tex/s_strona.png')

# formularz platnosci 4.8 x 5.3 (przycisk jest osobna bryla)
im, d = karta(4.8, 5.3, PAP)
t(d, .4, .62, 'Płatność', S(.42))
for i, (n, o) in enumerate((('Karta', 'Visa, Mastercard'), ('BLIK', 'kod z aplikacji banku'), ('Przelew', 'z wybranego banku'))):
    y = 1.12 + i * .97; on = i == 0; box(d, .4, y, 4.0, .82, .1, outline=ACC if on else HAIR, width=7 if on else 4)
    d.ellipse([.62 * P, (y + .27) * P, .90 * P, (y + .55) * P], outline=ACC if on else (170, 166, 155), width=6)
    if on: d.ellipse([.69 * P, (y + .34) * P, .83 * P, (y + .48) * P], fill=ACC)
    t(d, 1.1, y + .28, n, F(.25, 10)); t(d, 1.1, y + .57, o, F(.18), DIM)
im.save('tex/s_forma.png')

# przycisk 4.0 x .78
im, d = karta(4.0, .78, ACC); t(d, 2.0, .39, 'Zapłać 199,00 zł', F(.29, 10), (255, 252, 246), 'mm'); im.save('tex/s_przycisk.png')

# pasek adresu 6.6 x .62
im, d = karta(6.6, .62, (62, 64, 68)); box(d, .32, .28, .2, .17, .03, fill=(225, 224, 218)); d.arc([.35 * P, .14 * P, .49 * P, .40 * P], 180, 360, fill=(225, 224, 218), width=6)
t(d, .72, .32, 'Twój sklep / zamówienie', F(.27), (228, 227, 221)); im.save('tex/s_adres.png')

# kod integracji 10.8 x 6.9
K, W, O, G, C = (214, 122, 86), (226, 223, 212), (222, 184, 120), (120, 118, 110), (158, 186, 160)
im, d = karta(10.8, 6.9, (21, 22, 24)); d.rectangle([0, 0, 1.05 * P, 6.9 * P], fill=(27, 28, 30)); f = M(.29)
kod = [[('// klient klika „Zapłać”', G)], [('var ', K), ('platnosc = ', W), ('await ', K), ('operator', W), ('.Utworz(', O), ('new', K), ('() {', W)],
       [('    Kwota = ', W), ('zamowienie', O), ('.Razem,', W)], [('    Waluta = ', W), ('"PLN"', C), (',', W)], [('    Powrot = ', W), ('"/dziekujemy"', C)], [('});', W)], [],
       [('// operator potwierdza wpłatę', G)], [('if ', K), ('(podpis', W), ('.Poprawny(', O), ('dane))', W)], [('    zamowienie', O), ('.Status = ', W), ('"opłacone"', C), (';', W)]]
for i, l in enumerate(kod):
    y = .78 + i * .595; t(d, .78, y, str(i + 1), M(.23), (92, 91, 86), 'rm'); x = 1.4
    for s, c in l: t(d, x, y, s, f, c); x += d.textlength(s, font=f) / P
im.save('tex/s_kod.png')

# lista zamowien 11.0 x 7.4
im, d = karta(11.0, 7.4, BG); t(d, .6, .85, 'Zamówienia', S(.5)); x = (.6, 3.2, 6.0, 8.0)
[t(d, a, 1.62, s, F(.23), DIM) for a, s in zip(x, ('Numer', 'Sposób', 'Kwota', 'Status'))]
for i, r in enumerate((('1046', 'karta', '199,00 zł', 1), ('1045', 'BLIK', '54,00 zł', 1), ('1044', 'przelew', '320,00 zł', 0), ('1043', 'BLIK', '89,00 zł', 1), ('1042', 'karta', '147,00 zł', 1))):
    y = 2.0 + i * 1.02; lin(d, .6, y, 9.8); [t(d, a, y + .5, s, F(.3, 10 if a == .6 else 0)) for a, s in zip(x, r[:3])]
    k = (22, 96, 56) if r[3] else (150, 146, 134); box(d, 8.0, y + .2, 1.75 if r[3] else 1.25, .62, .1, fill=(186, 220, 194) if r[3] else (229, 226, 216)); t(d, 8.22, y + .51, 'opłacone' if r[3] else 'czeka', F(.29, 10), k)
im.save('tex/s_lista.png')
