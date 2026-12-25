# tekstura zamku: snieg w cieniu bez blekitu, jasniejsze cienie, bez czarnych szwow -> tex/zamek2.png
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
a=np.asarray(Image.open('tex/zamek.png').convert('RGB')).astype(np.float32)/255
tlo=nd.binary_opening(a.max(2)<.03,np.ones((3,3))); i=nd.distance_transform_edt(nd.binary_dilation(tlo,iterations=2),return_distances=False,return_indices=True); a=a[i[0],i[1]]
Y=(a*[.3,.59,.11]).sum(2,keepdims=True); r,g,b=[a[...,k:k+1] for k in range(3)]
S=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
nieb=S((b-r)/(.02+a.max(2,keepdims=True))/.30)                       # ile blekitu
ziel=S((g-np.maximum(r,b*.97))/(.02+a.max(2,keepdims=True))/.22)
szar=Y*np.array([1.03,1.0,.95],np.float32); c=a*(1-nieb*.93)+szar*nieb*.93; c=c*(1-ziel*.55)+szar*ziel*.55
Y=(c*[.3,.59,.11]).sum(2,keepdims=True); c=Y+(c-Y)*.86                # zolc tynku spokojniejsza
Y2=np.clip(Y,1e-3,1); cel=Y2**.92; cel=cel+nieb*.10*(1-cel); c=np.clip(c*(cel/Y2),0,1)   # cienie w gore
o=Image.fromarray((c*255+.5).astype('uint8')).filter(ImageFilter.UnsharpMask(1.2,60,2)); o.save('tex/zamek2.png')
