# dwie strony z jednego zrodla: python3 strony.py -> ../index.html (polska) i ../en/index.html (angielska)
# teksty angielskie sa w strona.html w data-en (tresc), data-en-alt (alt) i data-en-content (meta)
import html, json, os, re
BASE = 'https://michalanatolskora.github.io/webpages-pocs/michal/v15/'   # po przeniesieniu na wlasna domene zmienic tutaj
K = os.path.dirname(os.path.abspath(__file__)); Z = open(K + '/strona.html').read()
A = {'pl': BASE, 'en': BASE + 'en/'}
def strona(l):
    t = Z
    if l == 'en':
        t = re.sub(r'(<(\w+)[^>]*?) data-en="([^"]*)"([^>]*>).*?(</\2>)', r'\1\4\3\5', t, flags=re.S)
        t = re.sub(r'content="[^"]*" data-en-content="([^"]*)"', r'content="\1"', t); t = re.sub(r'alt="[^"]*" data-en-alt="([^"]*)"', r'alt="\1"', t)
        t = t.replace('<html lang="pl">', '<html lang="en">').replace('Wrocław. NIP', 'Wrocław, Poland. NIP'); t = re.sub(r'(?<=[" ])(img/|styles\.css|app\.js)', r'../\1', t)
    t = re.sub(r' data-en(-alt|-content)?="[^"]*"', '', t)
    opis = re.search(r'name="description" content="([^"]*)"', t)[1]
    uslugi = [(html.unescape(n), html.unescape(d).replace('\u00a0', ' ')) for n, d in re.findall(r'<article id="\w+">\s*<h[23]>(.*?)</h[23]>\s*<p>(.*?)</p>', t, re.S)]
    dane = {'@context': 'https://schema.org', '@type': 'ProfessionalService', 'name': 'StableTech Michał Skóra', 'url': A[l], 'description': opis, 'telephone': '+48505533851',
            'address': {'@type': 'PostalAddress', 'addressLocality': 'Wrocław', 'addressCountry': 'PL'}, 'founder': {'@type': 'Person', 'name': 'Michał Skóra'},
            'areaServed': 'PL', 'makesOffer': [{'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': n, 'description': d}} for n, d in uslugi],
            'sameAs': ['https://github.com/MichalAnatolSkora', 'https://www.instagram.com/stabletech4b/']}
    g = [f'<link rel="canonical" href="{A[l]}">'] + [f'<link rel="alternate" hreflang="{k}" href="{v}">' for k, v in (*A.items(), ('x-default', A['en']))] + ['<script type="application/ld+json">' + json.dumps(dane, ensure_ascii=False) + '</script>']
    t = t.replace('<!-- ADRESY -->', '\n'.join(g))
    return t.replace('<!-- JEZYK -->', '<a class="lang" href="en/index.html" hreflang="en" lang="en" aria-label="English version">EN</a>' if l == 'pl' else '<a class="lang" href="../index.html" hreflang="pl" lang="pl" aria-label="Wersja polska">PL</a>')
os.makedirs(K + '/../en', exist_ok=True)
for l, f in (('pl', '/../index.html'), ('en', '/../en/index.html')): open(K + f, 'w').write(strona(l))
