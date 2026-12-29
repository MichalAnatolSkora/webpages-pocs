# grafiki v15 (mur IT): python3 pak15.py [mur mur-m koniec koniec-m]
import sys; chce=sys.argv[1:]; sys.argv=['x','nic']; exec(open('pak12.py').read())
for n,o,pion in(('rzad','mur',0),('rzadm','mur-m',1)):
    if chce and o not in chce: continue
    m=np.asarray(cien(Image.open(f'w8/{n}_000.png').convert('RGBA'),d=.12,moc=.62)).copy(); h,w=m.shape[:2]
    druc=(m[...,0].astype(int)-m[...,2]>40)|(np.asarray(Image.fromarray(((m[...,3]>250)*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0); g=S((np.arange(h)/h-(.62 if not pion else .5))/.1)[:,None]; m[...,3]=np.where(druc,m[...,3],m[...,3]*g).astype('uint8')
    enc(Image.fromarray(m),o,84)
for n,o in(('kon3','koniec'),('kon3m','koniec-m')):
    if chce and o not in chce: continue
    enc(cien(Image.open(f'w8/{n}_000.png').convert('RGBA'),d=.14,moc=.8),o,82)
