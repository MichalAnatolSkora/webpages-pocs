# grafiki v12: python3 pak12.py [mur] [uslugi]
import os,sys
import numpy as np
from PIL import Image, ImageFilter
from rys import linie
import subprocess
I_=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../michal/v15/img/'); ACC=np.array([143,60,32],np.float32)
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
        m=np.asarray(cien(Image.open(f'w3/{n}_000.png').convert('RGBA'),d=.12,l=.16 if sz==0 else 0,moc=.8)).copy()
        xx=np.arange(m.shape[1])/m.shape[1]; druc=(m[...,0].astype(int)-m[...,2]>40)|(m[...,3]>250); g=S((xx-(.17 if sz else .08))/(.13 if sz else .3)); m[...,3]=np.where(druc,m[...,3],m[...,3]*g[None]).astype('uint8')   # pod samym szkicem prawie bez cienia
        if sz: x=np.arange(m.shape[1])/m.shape[1]; m[...,3]=(m[...,3]*(.30+.70*S(x/sz))).astype('uint8')       # pomysl wylania sie z tla
        enc(Image.fromarray(m),o,80)
    for n,o in(('kon','koniec'),('konm','koniec-m')): enc(cien(Image.open(f'w2/{n}_000.png').convert('RGBA'),d=.14,moc=.8),o,80)
if 'uslugi' in co:
    from json import dump
    from rys import rysunek
    CUT={'kamera':.545,'sklep':.47,'teren':.365,'glos':.5}; WY={}
    for k,n in[q for q in(('kamera','018'),('sklep','020'),('teren','019'),('glos','018')) if len(co)<2 or q[0] in co]:
        P=Image.open(f'g/{k}_{n}.png').convert('RGBA'); W,H=P.size; p=np.asarray(P).astype(np.float32)/255; O=np.asarray(Image.open(f'w/{k}_N.png').convert('RGBA'))[...,3].astype(np.float32)/255
        ys=np.where((O>.5).any(1))[0]; xs=np.where((O>.5).any(0))[0]; x0,x1,y0,y1=xs[0]/W,xs[-1]/W,ys[0]/H,ys[-1]/H; cut=round(CUT[k]*W)
        # cien slabnie ku brzegom kadru; przedmiot i jego krawedzie bez zmian (O = samo pokrycie przedmiotem)
        X0,X1,Y0,Y1=max(0,x0-.012),min(1,x1+.13),max(0,y0-.025),min(1,y1+.15); xx=np.arange(W)/W; yy=np.arange(H)/H
        wy=S((X1-xx)/.14)[None]*S((Y1-yy)/.16)[:,None]*S((yy-Y0)/.03)[:,None]*.62; cz=np.clip((p[...,3]-O)/np.maximum(1-O,.004),0,1); al=O+(1-O)*np.clip(cz-.02,0,1)*wy; al=np.where(O>.985,p[...,3],al)
        c=np.dstack([np.clip(p[...,:3]*(p[...,3]/np.maximum(al,1e-3))[...,None],0,1),al]); c[al<.004,:3]=.35
        L=rysunek('r2/'+k,k=='kamera'); w2=round(L.width*H/L.height); L=np.asarray(L.resize((w2,H),Image.LANCZOS)).astype(np.float32)/255
        c[:,:cut,:3]=ACC/255; c[:,:cut,3]=L[:,:cut]
        o=Image.fromarray((c*255+.5).astype('uint8')).crop((round(X0*W),round(Y0*H),round(X1*W),round(Y1*H))); w,h=o.size
        for a,b in((2200,''),(1100,'-s')): enc(o.resize((a,round(a*h/w)),Image.LANCZOS),k+b,84)
        WY[k]=dict(c=round((cut-round(X0*W))/w,4),h=round(2200*h/w),s=round(w/4800,4)); print(WY[k])   # s: szerokosc kadru wzgledem calej sceny, zeby wszystkie urzadzenia mialy ten sam rozmiar
    dump({**(__import__('json').load(open('w12.json')) if os.path.exists('w12.json') else {}),**WY},open('w12.json','w'))
