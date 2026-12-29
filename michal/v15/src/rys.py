# rysunek techniczny z kierunkow scian (N) i numerow czesci (I): python3 rys.py <wejscie> -> maska linii (float 0..1)
import numpy as np
from PIL import Image, ImageFilter
def linie(p,gr=1.0):
    N=np.asarray(Image.open(p+'_N.png').convert('RGBA')).astype(np.float32)/255; I=np.asarray(Image.open(p+'_I.png').convert('RGBA')).astype(np.float32)/255
    al=N[...,3:]; n=np.concatenate([N[...,:3]*al,al],2); i=np.concatenate([I[...,:3]*al,al],2)
    def kr(a,d): return np.sqrt(((np.roll(a,-d,0)-np.roll(a,d,0))**2).sum(2)+((np.roll(a,-d,1)-np.roll(a,d,1))**2).sum(2))
    e=np.clip((kr(n,1)-.16)/.22,0,1)*.9; f=np.clip((kr(i,1)-.10)/.12,0,1); return np.maximum(e,f),al[...,0]
def rysunek(p,napis=False):
    """rysunek z warstw w podwojnej rozdzielczosci (N kierunki, I numery czesci, A pismo i drobnica); grubosc maleje tam, gdzie jest gesto"""
    q=[np.asarray(Image.open(f'{p}_{t}.png').convert('RGBA')).astype(np.float32)/255 for t in 'NIA']; al=q[0][...,3:]; n,i=[np.concatenate([v[...,:3]*al,al],2) for v in q[:2]]; pis,dro,tas=[q[2][...,j]*q[2][...,3] for j in range(3)]
    def kr(a,d=1): return np.sqrt(((np.roll(a,-d,0)-np.roll(a,d,0))**2).sum(2)+((np.roll(a,-d,1)-np.roll(a,d,1))**2).sum(2))
    def f(a,k,g=0):
        m=Image.fromarray((a.clip(0,1)*255).astype('uint8')); m=m.filter(ImageFilter.MaxFilter(k)) if k>1 else m; m=m.filter(ImageFilter.GaussianBlur(g)) if g else m; return np.asarray(m).astype(np.float32)/255
    en=np.clip((kr(n)-.16)/.2,0,1); ei=np.clip((kr(i)-.10)/.12,0,1); wd=f(dro,5)>.3; wt=f(tas,5)>.3
    e=np.where(wt,0,np.where(wd,ei,np.maximum(en,ei)))                       # drobnica bez wewnetrznych zalaman, tasma tylko obrysem
    tt=f(np.where(f(tas,11)>.5,1,0).astype(np.float32),1,1.2); e=np.maximum(e,np.clip((kr(tt[...,None],2)-.25)/.3,0,1))
    if napis: e=np.where(f(pis,9)>.3,0,e)
    # odlamki kresek (pojedyncze kropki przy zaokragleniach) wypadaja, drobnica zostaje
    from scipy import ndimage as nd
    lb,k=nd.label(e>.12,np.ones((3,3))); bo=nd.find_objects(lb); mal=np.array([False]+[max(b[0].stop-b[0].start,b[1].stop-b[1].start)<44 for b in bo]); e=np.where((mal[lb]&~wd)|(e<.12),0,e)
    gr=f(e,7,.8); ci=f(e,3,.7); ge=f(gr,1,16); t=np.clip((ge-.34)/.22,0,1); L=gr*(1-t)+ci*t*.92
    return Image.fromarray((np.maximum(L,pis).clip(0,1)*255).astype('uint8'))
if __name__=='__main__':
    import sys
    for p in sys.argv[1:]:
        m,a=linie(p); o=Image.new('RGB',(m.shape[1],m.shape[0]),(245,244,239)); o.paste((143,60,32),(0,0),Image.fromarray((m*255).astype('uint8'))); o.save(p+'_rys.png'); print(p,o.size)
