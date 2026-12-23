# rysunek techniczny z kierunkow scian (N) i numerow czesci (I): python3 rys.py <wejscie> -> maska linii (float 0..1)
import numpy as np
from PIL import Image, ImageFilter
def linie(p,gr=1.0):
    N=np.asarray(Image.open(p+'_N.png').convert('RGBA')).astype(np.float32)/255; I=np.asarray(Image.open(p+'_I.png').convert('RGBA')).astype(np.float32)/255
    al=N[...,3:]; n=np.concatenate([N[...,:3]*al,al],2); i=np.concatenate([I[...,:3]*al,al],2)
    def kr(a,d): return np.sqrt(((np.roll(a,-d,0)-np.roll(a,d,0))**2).sum(2)+((np.roll(a,-d,1)-np.roll(a,d,1))**2).sum(2))
    e=np.clip((kr(n,1)-.16)/.22,0,1)*.9; f=np.clip((kr(i,1)-.10)/.12,0,1); return np.maximum(e,f),al[...,0]
if __name__=='__main__':
    import sys
    for p in sys.argv[1:]:
        m,a=linie(p); o=Image.new('RGB',(m.shape[1],m.shape[0]),(245,244,239)); o.paste((143,60,32),(0,0),Image.fromarray((m*255).astype('uint8'))); o.save(p+'_rys.png'); print(p,o.size)
