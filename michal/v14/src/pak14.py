# grafiki v14: mur z oferta i mur na koniec -> ../michal/v14/img
import sys; sys.argv=['x','nic']; exec(open('pak12.py').read()); I_=I_.replace('v12','v14')
for n,o,pion in(('rzad','mur',0),('rzadm','mur-m',1)):
    m=np.asarray(cien(Image.open(f'w4/{n}_000.png').convert('RGBA'),d=.12,moc=.62)).copy(); h,w=m.shape[:2]; xx=np.arange(w)/w
    druc=(m[...,0].astype(int)-m[...,2]>40)|(m[...,3]>250); g=S((np.arange(h)/h-(.62 if not pion else .5))/.1)[:,None]; m[...,3]=np.where(druc,m[...,3],m[...,3]*g).astype('uint8')     # cien tylko na podlodze, nie za szkicem
    enc(Image.fromarray(m),o,82)
for n,o in(('kon3','koniec'),('kon3m','koniec-m')): enc(cien(Image.open(f'w4/{n}_000.png').convert('RGBA'),d=.14,moc=.8),o,80)
