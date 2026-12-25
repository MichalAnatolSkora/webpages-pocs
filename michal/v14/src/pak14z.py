# nowy zamek w v14: python3 pak14z.py  -> teren.webp, teren-s.webp, mur.webp, mur-m.webp, teren-min.webp i wymiary w index.html
import sys,re; sys.argv=['x','nic']; exec(open('pak12.py').read()); I_=I_.replace('v12','v14'); Image.MAX_IMAGE_PIXELS=None
CIECIE=.527
P=Image.open('w5/teren_019.png').convert('RGBA'); W,H=P.size; p=np.asarray(P).astype(np.float32)/255
O=np.asarray(Image.open('w5/L_N.png').convert('RGBA').getchannel('A').resize((W,H),Image.BOX)).astype(np.float32)/255
ys=np.where((O>.5).any(1))[0]; xs=np.where((O>.5).any(0))[0]; x0,x1,y0,y1=xs[0]/W,xs[-1]/W,ys[0]/H,ys[-1]/H; cut=round(CIECIE*W)
X0,X1,Y0,Y1=max(0,x0-.012),min(1,x1+.13),max(0,y0-.025),min(1,y1+.15); xx=np.arange(W)/W; yy=np.arange(H)/H
wy=S((X1-xx)/.14)[None]*S((Y1-yy)/.16)[:,None]*S((yy-Y0)/.03)[:,None]*.62; cz=np.clip((p[...,3]-O)/np.maximum(1-O,.004),0,1); al=O+(1-O)*np.clip(cz-.02,0,1)*wy; al=np.where(O>.985,p[...,3],al)
c=np.dstack([np.clip(p[...,:3]*(p[...,3]/np.maximum(al,1e-3))[...,None],0,1),al]); c[al<.004,:3]=.35
L=np.asarray(Image.open('w5/L_rys.png').resize((W,H),Image.LANCZOS)).astype(np.float32)/255; c[:,:cut,:3]=ACC/255; c[:,:cut,3]=L[:,:cut]
o=Image.fromarray((c*255+.5).astype('uint8')).crop((round(X0*W),round(Y0*H),round(X1*W),round(Y1*H))); w,h=o.size
for a,b in((2200,''),(1100,'-s')): enc(o.resize((a,round(a*h/w)),Image.LANCZOS),'teren'+b,84)
C,s,hh=round((cut-round(X0*W))/w,4),round(w/4800,4),round(2200*h/w); print(C,s,hh)
for n,out,pion in(q for q in(('rzad','mur',0),('rzadm','mur-m',1)) if os.path.exists(f'w5/{q[0]}_000.png')):
    m=np.asarray(cien(Image.open(f'w5/{n}_000.png').convert('RGBA'),d=.12,moc=.62)).copy(); h,w=m.shape[:2]
    druc=(m[...,0].astype(int)-m[...,2]>40)|(m[...,3]>250); g=S((np.arange(h)/h-(.62 if not pion else .5))/.1)[:,None]; m[...,3]=np.where(druc,m[...,3],m[...,3]*g).astype('uint8'); enc(Image.fromarray(m),out,82)
import json
Pz=json.load(open('w5/rzad.json'))['0']; im=Image.open('w5/rzad_000.png').convert('RGBA'); w,h=im.size; cx,cy=Pz['teren'][0]*w,Pz['teren'][1]*h
im.transform((640,360),Image.AFFINE,(1,0,cx-320,.0435,1,cy-180-.0435*320),Image.BICUBIC).crop((72,71,569,289)).convert('RGB').resize((320,140),Image.LANCZOS).save('out/m.png'); subprocess.run(['cwebp','-quiet','-sharp_yuv','-q','84','out/m.png','-o',I_+'teren-min.webp'],check=True)
f='../michal/v14/index.html'; t=open(f).read(); t,n=re.subn(r'(data-modul="teren" style=")--c:[\d.]+;--s:[\d.]+(" src="img/teren\.webp[^"]*" srcset="[^"]*" sizes="[^"]*" width="2200" height=")\d+',rf'\g<1>--c:{C};--s:{s}\g<2>{hh}',t); assert n==1
t=re.sub(r'img/(teren(?:-s|-min)?)\.webp(?:\?\d+)?',r'img/\1.webp?2',t); t=re.sub(r'img/(mur(?:-m)?)\.webp\?\d+',r'img/\1.webp?10',t); open(f,'w').write(t)
