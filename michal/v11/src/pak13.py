# grafiki do v11, v12, v13 z folderu w/ (ostre) albo h/ (proby)
import os,sys,subprocess
import numpy as np
from PIL import Image, ImageFilter
from rys import linie
Image.MAX_IMAGE_PIXELS=None
M='../michal/'; TLO=(245,244,239); ALT=(232,230,220)
def enc(m,o,q=82):
    os.makedirs(os.path.dirname(o),exist_ok=True); t='out/_'+o.replace('/','_')+'.png'; m.save(t); subprocess.run(['cwebp','-quiet','-q',str(q),'-alpha_q','90','-m','5','-sharp_yuv',t,'-o',o],check=True); os.remove(t); print(o[10:],m.size,round(os.path.getsize(o)/1024),'KB')
def sz(m,w): return m if m.width<=w else m.resize((w,round(m.height*w/m.width)),Image.LANCZOS)
def zanik(m,l=0,r=0,d=0,g=0,moc=1):     # miekkie krawedzie cienia
    a=np.asarray(m).copy(); h,w=a.shape[:2]; x=np.arange(w)/w; y=np.arange(h)/h; s=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1)); k=np.ones((h,w))
    if l: k*=s(x/l)
    if r: k*=s((1-x)/r)
    if d: k*=s((1-y)/d)[:,None]
    if g: k*=s(y/g)[:,None]
    pel=np.asarray(Image.fromarray(((a[...,3]>252)*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0; al=a[...,3].astype(np.float32); a[...,3]=np.where(pel,al,np.clip(al-7,0,255)*k*moc); return Image.fromarray(a)
def lata(m,p,x,y):     # poprawiony wycinek z kamera
    q=Image.open(p).convert('RGBA'); m.paste(q,(round(x*m.width),round(y*m.height))); return m
co=sys.argv[1:] or ['11','12','13']
if '11' in co:
    m=zanik(lata(Image.open('w/wieza_000.png').convert('RGBA'),'w/lw_000.png',0,.12),l=.34,r=.10,d=.05,moc=.6); w,h=m.size; enc(m,M+'v11/img/wieza.webp',80)
    C=[.1986,.4040,.6094,.8148]; p=.2054/2; t=lambda a,b:m.crop((0,round(a*h),w,round(b*h)))
    for n,a,b in(('m-kamera',0,C[0]+p),('m-sklep',C[1]-p,C[1]+p),('m-teren',C[2]-p,C[2]+p),('m-glos',C[3]-p,1)): enc(sz(t(a,b),1000),M+f'v11/img/{n}.webp',80)
    enc(sz(t(0,.142),1200),M+'v11/img/szczyt.webp',80)
if '12' in co:
    enc(zanik(lata(Image.open('w/pan_000.png').convert('RGBA'),'w/lp_000.png',.77,.40),d=.1),M+'v12/img/mur.webp',80); enc(zanik(lata(Image.open('w/panm_000.png').convert('RGBA'),'w/lm_000.png',.58,.32),d=.1,l=.03),M+'v12/img/mur-m.webp',80)
    for k,n,x in(('kamera','018',.545),('sklep','020',.50),('teren','019',.445),('glos','018',.50)):
        P=Image.open(f'g/{k}_{n}.png').convert('RGBA'); L,al=linie('w/'+k); W,H=P.size; L=np.asarray(Image.fromarray((L*255).astype('uint8')).resize((W,H),Image.LANCZOS).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7))).astype(np.float32)/255
        cut=round(x*W); r=Image.new('RGB',P.size,ALT); r.paste(P,(0,0),P); o=np.dstack([np.asarray(r),np.full((H,W),255,'uint8')]).copy(); o[:,:cut,:3]=(143,60,32); o[:,:cut,3]=(L[:,:cut]*255).clip(0,255).astype('uint8'); o=Image.fromarray(o); enc(o.resize((1960,round(1960*H/W)),Image.LANCZOS),M+f'v12/img/{k}.webp',84); enc(o.resize((900,round(900*H/W)),Image.LANCZOS),M+f'v12/img/{k}-s.webp',82)
if '13' in co:
    cz=[Image.open(f'w/fas{i}_000.png').convert('RGBA') for i in range(4)]; W=cz[0].width; H=sum(c.height for c in cz); m=Image.new('RGBA',(W,H)); y=0
    for c in cz: m.paste(c,(0,y)); y+=c.height
    lata(m,'w/lf_000.png',0,.17)
    Y=lambda r:round((25.5-r)/32.5*H); X=lambda x:round((x-1.5)/36*W)     # Y(r+1) = gora rzedu r
    a=np.asarray(m).copy(); al=a[...,3].astype(np.float32); pel=al>251
    # obrys cegly: 4 kreski tylnej ramki znikaja (piksele z boku), potem fugi do konca ciemne
    for x0,x1,y0,y1,t in((1508,1522,770,799,0),(1942,1960,770,799,0),(1511,1522,1036,1086,1),(1944,1955,1040,1087,-1)):
        n=x1-x0; L_=a[y0:y1,x0-2].astype(float)[:,None]; P_=a[y0:y1,x1+1].astype(float)[:,None]; k=np.linspace(0,1,n)[None,:,None] if t==0 else np.full((1,n,1),1. if t>0 else 0.); a[y0:y1,x0:x1]=(L_*(1-k)+P_*k).round().astype('uint8')
    al=a[...,3].astype(np.float32); pel=al>251
    zam=np.asarray(Image.fromarray((pel*255).astype('uint8')).filter(ImageFilter.MaxFilter(19)).filter(ImageFilter.MinFilter(19)))>0
    a[...,3]=np.where(pel,al,al*.62).astype('uint8'); f=zam&~pel; f[740:1110,1480:1970]=False; f=np.asarray(Image.fromarray((f*255).astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(7)))>0; f&=~pel
    t=a[f]; q=t[:,3:]/255.; a[f]=np.concatenate([t[:,:3]*q*.25+np.array([22,14,11])*(1-q*.25),np.full((len(t),1),255)],1).astype('uint8'); m=Image.fromarray(a); m.crop((1400,700,2100,1200)).save('out/r.png'); print('fasada',m.size,'fugi',int(f.sum()))
    enc(m.crop((0,Y(24),W,Y(-1))),M+'v13/img/fasada.webp',76); enc(m.crop((0,Y(-1),W,Y(-6))),M+'v13/img/dol.webp',76)
    enc(sz(m.crop((X(15),Y(24.2),X(37.5),Y(19))),1000),M+'v13/img/m-szczyt.webp',78)
    for k,r,x in(('kamera',16,2),('sklep',11,15),('teren',6,2),('glos',1,15)): enc(sz(m.crop((X(x),Y(r+3),X(x+22),Y(r-1))),1000),M+f'v13/img/m-{k}.webp',78)
    enc(sz(m.crop((X(2),Y(-5)+4,X(24),H)),1000),M+'v13/img/m-pas.webp',78)
