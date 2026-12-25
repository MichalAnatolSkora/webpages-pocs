# szkic modulu "teren": obudowa z rysunek(), a zamek z krawedzi scian (N) i okien ze zdjec (T)
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from rys import rysunek
Image.MAX_IMAGE_PIXELS=None
S=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
def szkic(p):
    if not os.path.exists(p+'_baza.png') or os.path.getmtime(p+'_baza.png')<os.path.getmtime(p+'_A.png'): rysunek(p).save(p+'_baza.png')
    L=np.asarray(Image.open(p+'_baza.png')).astype(np.float32)/255; T=np.asarray(Image.open(p+'_T.png').convert('RGBA')).astype(np.float32)/255; N=np.asarray(Image.open(p+'_N.png').convert('RGB')).astype(np.float32)/255
    Y=T[...,:3].mean(2)*T[...,3]; M=nd.binary_opening(Y>.13,np.ones((5,5))); ys,xs=np.where(M); a,b,c,d=ys.min()-40,ys.max()+40,xs.min()-40,xs.max()+40; Y,M,N=Y[a:b,c:d],M[a:b,c:d],N[a:b,c:d]
    sr=nd.binary_erosion(M,iterations=9); w=nd.gaussian_filter(M.astype(np.float32),5)+1e-3; n=np.stack([nd.gaussian_filter(N[...,k]*M,5)/w for k in range(3)],2)
    g=np.sqrt(sum(nd.sobel(n[...,k],0)**2+nd.sobel(n[...,k],1)**2 for k in range(3)))/8
    Z=np.load(p+'_Z.npy',mmap_mode='r')[a:b,c:d]*50     # odleglosc od kamery w jednostkach sceny
    zl=nd.minimum_filter(Z,3); zd=(nd.maximum_filter(Z,3)-zl>.16)&nd.binary_erosion(M,iterations=4); zd=nd.binary_dilation(zd,iterations=2)
    mx=nd.maximum_filter(g,7); gr_=g>=mx*.9; lb,k=nd.label(nd.binary_dilation((g>.017)&gr_,iterations=1),np.ones((3,3))); mocne=np.zeros(k+1,bool); mocne[np.unique(lb[(g>.030)&gr_])]=True; mocne[0]=False; kr=mocne[lb]                                  # grzbiet krawedzi = srodek kreski
    lb,k=nd.label(nd.binary_dilation(kr,iterations=3),np.ones((3,3))); bo=nd.find_objects(lb); dl=np.array([0]+[max(q[0].stop-q[0].start,q[1].stop-q[1].start) for q in bo]); kr=(dl[lb]>110)&nd.binary_dilation(kr,iterations=1)&~nd.binary_dilation(zd,iterations=9)
    lb,k=nd.label(zd,np.ones((3,3))); bo=nd.find_objects(lb); dl=np.array([0]+[max(q[0].stop-q[0].start,q[1].stop-q[1].start) for q in bo]); zd=dl[lb]>40
    # okna: male ciemne prostokaty na jasnym tynku
    y=nd.gaussian_filter(Y,1.6); jas=nd.uniform_filter(y,91); wn=(nd.grey_closing(y,(41,31))-y>.17)&(jas>.56); wn=nd.binary_opening(wn,np.ones((7,5))); lb,k=nd.label(wn); bo=nd.find_objects(lb); ok=[False]
    for i,q in enumerate(bo): h_,w_=q[0].stop-q[0].start,q[1].stop-q[1].start; ok.append(14<=h_<=46 and 9<=w_<=36 and (lb[q]==i+1).mean()>.5)
    wn=np.array(ok)[lb]; ob=nd.binary_dilation(M,iterations=3)&~nd.binary_erosion(M,iterations=3)
    z=np.maximum(np.maximum(np.maximum(kr*.8*sr,zd*.95),wn*.95),ob); z=nd.gaussian_filter(z.astype(np.float32),1.1)
    s=nd.binary_erosion(M,iterations=3); L[a:b,c:d]=np.where(s,z,np.maximum(L[a:b,c:d]*~s,z)); return L
if __name__=='__main__':
    # tylko lewa czesc kadru (prawa i tak jest renderem): trzy razy mniej pamieci
    K=(0,700,3700,3300); W,H=Image.open('w5/L_N.png').size
    for t in 'NIAT': Image.open(f'w5/L_{t}.png').crop(K).save(f'w5/Lc_{t}.png',compress_level=1)
    np.save('w5/Lc_Z.npy',np.load('w5/L_Z.npy',mmap_mode='r')[K[1]:K[3],K[0]:K[2]]); m=szkic('w5/Lc'); L=np.zeros((H,W),np.float32); L[K[1]:K[3],K[0]:K[2]]=m
    for t in 'NIAT': os.remove(f'w5/Lc_{t}.png')
    os.remove('w5/Lc_Z.npy'); os.remove('w5/Lc_baza.png'); Image.fromarray((L.clip(0,1)*255).astype('uint8')).save('w5/L_rys.png'); h,w=L.shape
    o=Image.new('RGB',(w,h),(245,244,239)); o.paste((143,60,32),(0,0),Image.fromarray((L.clip(0,1)*255).astype('uint8'))); o.crop((2400,1200,4400,2500)).resize((1300,845),Image.LANCZOS).save('out/a.png')
