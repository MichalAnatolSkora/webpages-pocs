# grafiki v12: python3 pak12.py [mur] [uslugi]
import os,sys
import numpy as np
from PIL import Image, ImageFilter
from rys import linie
import subprocess
I_=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../michal/v12/img/'); ACC=np.array([143,60,32],np.float32)
def enc(m,n,q=82):
    t='out/_12_'+n+'.png'; m.save(t); subprocess.run(['cwebp','-quiet','-q',str(q),'-alpha_q','92','-m','5','-sharp_yuv',t,'-o',I_+n+'.webp'],check=True); os.remove(t); print(n,m.size,round(os.path.getsize(I_+n+'.webp')/1024),'KB',flush=True)
S=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
def cien(m,l=0,r=0,d=0,g=0,moc=1):    # cien slabszy i bez ucietych krawedzi, przedmioty nietkniete
    a=np.asarray(m).copy(); h,w=a.shape[:2]; x=np.arange(w)/w; y=np.arange(h)/h; k=np.ones((h,w),np.float32)
    if l: k*=S(x/l)
    if r: k*=S((1-x)/r)
    if d: k*=S((1-y)/d)[:,None]
    if g: k*=S(y/g)[:,None]
    pel=np.asarray(Image.fromarray(((a[...,3]>252)*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0; al=a[...,3].astype(np.float32)
    kolor=(a[...,0].astype(int)-a[...,2]>40)&(al>40)                       # cienkie druty tez zostaja
    a[...,3]=np.where(pel|kolor,al,np.clip(al-6,0,255)*k*moc); return Image.fromarray(a)
co=sys.argv[1:] or ['mur','uslugi']
if 'mur' in co:
    for n,o,sz in(('pan','mur',.24),('panm','mur-m',0)):
        m=np.asarray(cien(Image.open(f'w2/{n}_000.png').convert('RGBA'),d=.12,l=.16 if sz==0 else 0,moc=.8)).copy()
        if sz: x=np.arange(m.shape[1])/m.shape[1]; m[...,3]=(m[...,3]*(.30+.70*S(x/sz))).astype('uint8')       # pomysl wylania sie z tla
        enc(Image.fromarray(m),o,80)
    for n,o in(('kon','koniec'),('konm','koniec-m')): enc(cien(Image.open(f'w2/{n}_000.png').convert('RGBA'),d=.14,moc=.8),o,80)
if 'uslugi' in co:
    CUT={'kamera':.545,'sklep':.47,'teren':.365,'glos':.5}
    for k,n in(('kamera','018'),('sklep','020'),('teren','019'),('glos','018')):
        P=Image.open(f'g/{k}_{n}.png').convert('RGBA'); W,H=P.size; L,al=linie('w/'+k)
        L=np.asarray(Image.fromarray((L*255).astype('uint8')).resize((W,H),Image.LANCZOS).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7))).astype(np.float32)/255
        p=np.asarray(P).astype(np.float32); ob=(p[...,3]>252)
        # tresc ekranow i napisow: kontury z samego obrazu
        if k in('sklep','kamera'):
            G=P.convert('L'); g=np.asarray(G).astype(np.float32); f=lambda m,F:m.filter(F(17)) ; cz=np.asarray(f(f(G,ImageFilter.MaxFilter),ImageFilter.MinFilter)).astype(np.float32)-g; bi=g-np.asarray(f(f(G,ImageFilter.MinFilter),ImageFilter.MaxFilter)).astype(np.float32)
            wn=np.asarray(Image.fromarray((ob*255).astype('uint8')).filter(ImageFilter.MinFilter(9)))>0
            if k=='kamera':                      # napis StableTech: samo pismo zamiast konturow
                y0,y1,x0,x1=[round(v) for v in(.685*H,.742*H,.418*W,.462*W)]; L[y0:y1,x0:x1]=S((bi[y0:y1,x0:x1]-25)/60)
            else:
                bl=np.asarray(Image.fromarray((L*255).clip(0,255).astype('uint8')).filter(ImageFilter.MaxFilter(7))).astype(np.float32)/255
                poz=np.asarray(G.filter(ImageFilter.GaussianBlur(28))).astype(np.float32); t=np.where(poz>135,S((cz-34)/70),S((bi-55)/70)); L=np.maximum(L,t*wn*(1-bl))
        # geste miejsca (gwinty, tasmy, scalaki) rysowane lzej
        ge=np.asarray(Image.fromarray((L*255).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(9))).astype(np.float32)/255; L=L*np.clip(1.32-1.25*ge,.38,1)
        cut=round(CUT[k]*W); c=np.asarray(cien(P,r=.12,d=.16,g=.05,moc=.62)).copy(); c[:,:cut,:3]=ACC; c[:,:cut,3]=(L[:,:cut]*255).clip(0,255).astype('uint8'); o=Image.fromarray(c)
        enc(o.resize((1960,round(1960*H/W)),Image.LANCZOS),k,84); enc(o.resize((960,round(960*H/W)),Image.LANCZOS),k+'-s',82)
