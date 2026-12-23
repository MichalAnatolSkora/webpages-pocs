# koduje ostre kadry spoczynkowe (hi/*.png -> f/hi) i sekwencje zamku oraz sklepu (fin3, fin4 -> f/, f/m/)
import os, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageChops, ImageStat
F = '/Users/michal/sc/webpages-pocs/michal/v8/f'
N = dict(kamera=40, sklep=32, zamek=32, glosnik=32)
os.makedirs(F + '/hi', exist_ok=True)


def enc(s, o, q, *extra):
    subprocess.run(['cwebp', '-quiet', '-q', str(q), '-alpha_q', '85', '-m', '5', *extra, s, '-o', o], check=True)


jobs = []
for k, n in N.items():
    for j, i in enumerate((0, n)):
        s = f'hi/{k}_{i:03d}.png'
        if os.path.exists(s):
            jobs.append((s, f'{F}/hi/{k}-{j}.webp', 74 if k == 'zamek' else 84))
for k, d in dict(zamek='fin3', sklep='fin4').items():
    fr = [f'{d}/{k}_{i:03d}.png' for i in range(N[k] + 1)]
    if not all(map(os.path.exists, fr)):
        print(k, 'niepelna sekwencja:', sum(map(os.path.exists, fr))); continue
    os.makedirs(f'{F}/{k}', exist_ok=True); os.makedirs(f'{F}/m/{k}', exist_ok=True); q = 70 if k == 'zamek' else 80
    for i, s in enumerate(fr):
        jobs += [(s, f'{F}/{k}/{i:02d}.webp', q), (s, f'{F}/m/{k}/{i:02d}.webp', q - 3, '-resize', '760', '950')]
    im = Image.open(fr[0]); im = im.crop(im.getbbox())
    im.resize((640, round(640 * im.height / im.width)), Image.LANCZOS).save(f'{F}/z-{k}.webp', quality=82)
with ThreadPoolExecutor(4) as e:
    list(e.map(lambda j: enc(*j), jobs))
for k, n in N.items():                       # zgodnosc ostrego kadru z klatka animacji
    for j, i in enumerate((0, n)):
        p = f'{F}/hi/{k}-{j}.webp'
        if os.path.exists(p):
            a = Image.open(p).convert('RGBA').resize((1120, 1400), Image.LANCZOS); b = Image.open(f'{F}/{k}/{i:02d}.webp').convert('RGBA')
            print(k, i, 'ksztalt', a.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox(), b.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox(), 'roznica alfa', round(ImageStat.Stat(ImageChops.difference(a.getchannel('A'), b.getchannel('A'))).mean[0], 2), round(os.path.getsize(p) / 1024), 'KB')
