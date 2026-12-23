# grafiki do v10: g/*.png -> michal/v10/img/*.webp
import os, subprocess
from PIL import Image
O='../michal/v10/img/'; os.makedirs(O,exist_ok=True)
def enc(m,n,q=84):
    t=f'out/{n}.png'; m.save(t); subprocess.run(['cwebp','-quiet','-q',str(q),'-alpha_q','90','-m','6','-sharp_yuv',t,'-o',O+n+'.webp'],check=True)
def nowe(p,w): return os.path.exists(p) and Image.open(p).size[0]>=w
TLO=(232,230,220)
for k,p in (('kamera','g/kamera_018.png'),('sklep','g/sklep_020.png'),('teren','g/teren_019.png'),('glos','g/glos_018.png')):
    m=Image.open(p).convert('RGBA'); t=Image.new('RGB',m.size,TLO); t.paste(m,(0,0),m)
    for n,w in ((k,1900),(k+'-s',900)): enc(t.resize((w,round(w*m.height/m.width)),Image.LANCZOS),n)
    print(k,m.size,t.getpixel((3,3)),m.getchannel('A').point(lambda v:255*(v>215)).getbbox())
m=Image.open('g/front_000.png').convert('RGBA'); w,h=m.size; b=(round(.13*w),round(.17*h),round(.87*w),round(.86*h)); enc(m.crop(b).resize((1500,round(1500*(b[3]-b[1])/(b[2]-b[0]))),Image.LANCZOS),'front'); print('front',m.size,b)
if os.path.exists('g/glina_000.png'):
    m=Image.open('g/glina_000.png').convert('RGB'); print('glina',m.size); enc(m,'glina',80)
s='hi/sciana_000.png' if os.path.exists('hi/sciana_000.png') else 'd2/kamera_000.png'
m=Image.open(s).convert('RGBA'); enc(m,'sciana'); print(s,m.size)
m=Image.open('m3/sciana_000.png' if os.path.exists('m3/sciana_000.png') else '../michal/v9/f/m/sciana.webp').convert('RGBA'); t=Image.new('RGB',m.size,(245,244,239)); t.paste(m,(0,0),m); enc(t,'sciana-m'); print('m',m.size)
