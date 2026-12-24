# miniatury urzadzen do przelacznika w "Jak pracuje": front z rendera muru, wyprostowany
import json, subprocess
from PIL import Image
P=json.load(open('w4/rzad.json'))['0']; im=Image.open('w4/rzad_000.png').convert('RGBA'); w,h=im.size
for k in ('kamera','sklep','teren','glos'):
    cx,cy=P[k][0]*w,P[k][1]*h; W,H=640,360
    c=im.transform((W,H),Image.AFFINE,(1,0,cx-W/2,.0435,1,cy-H/2-.0435*W/2),Image.BICUBIC).crop((72,71,569,289)).convert('RGB').resize((320,140),Image.LANCZOS)
    c.save('out/m.png'); subprocess.run(['cwebp','-quiet','-sharp_yuv','-q','84','out/m.png','-o',f'../michal/v14/img/{k}-min.webp'],check=True)
