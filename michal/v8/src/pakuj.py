import json,glob,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
OUT='/Users/michal/sc/webpages-pocs/michal/v8/f'; N=dict(kamera=40,sklep=32,zamek=32,glosnik=32); K={}; jobs=[]
for k,n in N.items():
    J=json.load(open(f'lab/{k}.json')); fr=[i for i in range(n+1) if i/n>.85]
    K[k]={'n':n,'podpisy':{t:{'p':{i:[round(v,3) for v in J[str(i)][t]] for i in fr}} for t in J[str(n)]}}
    for d in('','m/'): os.makedirs(f'{OUT}/{d}{k}',exist_ok=True)
    for i in range(n+1):
        s=f'fin/{k}_{i:03d}.png'
        if not os.path.exists(s) and '--probne' in sys.argv: s=f'out/{k}_{0 if i==0 else (48 if k=="kamera" else 36):03d}.png' if i in(0,n) else None
        if s and os.path.exists(s): jobs.append((s,f'{OUT}/{k}/{i:02d}.webp',f'{OUT}/m/{k}/{i:02d}.webp',i==0 and k))
def do(j):
    s,a,m,z=j
    if '--probne' in sys.argv or not os.path.exists(a) or os.path.getmtime(a)<os.path.getmtime(s):
        subprocess.run(['cwebp','-quiet','-q','70' if 'zamek' in s else '78','-alpha_q','85','-m','5',s,'-o',a],check=True); subprocess.run(['cwebp','-quiet','-q','66' if 'zamek' in s else '76','-alpha_q','80','-m','5','-resize','760','950',s,'-o',m],check=True)
    if z: im=Image.open(s); im.crop(im.getbbox()).resize((640,round(640*(im.getbbox()[3]-im.getbbox()[1])/(im.getbbox()[2]-im.getbbox()[0]))),Image.LANCZOS).save(f'{OUT}/z-{z}.webp',quality=82)
with ThreadPoolExecutor(4) as e: list(e.map(do,jobs))
open(OUT+'/../klatki.js','w').write('const KLATKI='+json.dumps(K,ensure_ascii=False,separators=(',',':'))+';\n'); print(len(jobs),'klatek'); subprocess.run(['du','-sh',OUT,OUT+'/m'])
