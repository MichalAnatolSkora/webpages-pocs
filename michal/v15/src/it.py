# uklad: kazdy blok = (x, szerokosc, rzad, rodzaj)
DV=('kamera','sklep','teren','glos')
if TR=='rzad':            # tylko cztery urzadzenia, na nich jeden serwer i jeden ekran
    U=[u for u in U if u[3] in DV]+[(25,12,1,'srv'),(38,12,1,'py')]
elif TR=='rzadm':         # telefon: dwa na dwa i ekran na gorze
    U=[(x,w,{2:1}.get(r,r),m) for x,w,r,m in U if m in DV]+[(11.6,12,2,'py')]; H=3*RZ
elif TR in('kon3','kon3m'):
    U=[(x,w,r,m or ('port' if w<2.5 else 'sw' if (r,round(x)) in((1,53),(3,22)) else 'srv')) for x,w,r,m in U if r in sl]
    U+=[(0,12,2,'srv'),(13,12,2,'py'),(26,5.5,2,'sw'),(32.5,12,2,'srv'),(45.5,5.5,2,'sw'),(52,12,2,'ci'),(65,6.5,2,'srv'),
        (0,12,0,'srv'),(13,5.5,0,'sw'),(19.5,12,0,'cs'),(32.5,12,0,'srv'),(45.5,12,0,'srv'),(58.5,13,0,'srv')] if TR=='kon3' else \
       [(0,12,5,'srv'),(13,12,5,'cs'),(26,6.5,5,'srv'),(0,8.75,1,'srv'),(9.75,12,1,'ci'),(22.75,9.75,1,'srv'),(0,12,0,'srv'),(13,5.5,0,'sw'),(19.5,13,0,'srv')]
#### BLOKI
M['obud']=mat('obud',0x9c4124,.42,coat=.12,grain=.22,gs=5000); M['front']=mat('front',0x1b1c1f,.5,grain=.3,gs=5000); M['kiesz']=mat('kiesz',0x34363a,.42,grain=.25,gs=5000); M['zatrz']=mat('zatrz',0xc1532f,.4)
M['zie']=mat('zie',0x123018,.4,emit=0x74e08c,es=5); M['bur']=mat('bur',0x301c08,.4,emit=0xffb050,es=4); M['gniazdo']=mat('gniazdo',0x050506,.6)
M['k1']=mat('k1',0xc65a35,.42,coat=.2); M['k2']=mat('k2',0xe6dfcd,.45,coat=.2); M['k3']=mat('k3',0x6e7278,.45,coat=.2)
m5=imgmat('m5_dysk',HERE+'/tex/m5_dysk.png',rough=.5,coat=0); m5w=imgmat('m5_went',HERE+'/tex/m5_went.png',rough=.5,coat=0)
_los=random.Random(7)
def pudlo(w,h,g,y=0): return obj('obud',prism(outline(w,h,.13,8),T,-T),'obud',g,(0,y,0),bevel=.055,seg=3)
def panel(w,h,g,y=0): return rbox(w,h,.06,'front',g,(0,y,.0),.08,.02)
def dioda(g,x,y,m='zie',s=.085): return rbox(s,s,.03,m,g,(x,y,.045),.02,.006)
def dysk(w,h,g,x,y):          # kieszen dysku: perforacja, uchwyt, dwie diody
    rbox(w,h,.12,'kiesz',g,(x,y,.05),.05,.02); rbox(w-.74,h-.12,.02,m5,g,(x-.24,y,.115),.03,.004,uv=True)
    rbox(.2,h-.14,.1,'zatrz',g,(x+w/2-.18,y,.13),.04,.02); [rbox(.075,.075,.02,'zie' if j or _los.random()<.7 else 'bur',g,(x+w/2-.42,y-.09+j*.18,.115),.015,.004) for j in(0,1)]
def srv(w,g):                 # spokojny serwer: dwie polki, po cztery gladkie kieszenie
    for y in(-1.045,1.045):
        pudlo(w,2.02,g,y); panel(w-.26,1.76,g,y); bok=.75; x0=-w/2+.13+bok; sz=w-.26-bok-.14; n=max(1,round(sz/2.9)); dw=sz/n
        cyl(.15,.05,'alu',g,(-w/2+.5,y+.2,.05),b=.015,n=28); dioda(g,-w/2+.5,y-.3,s=.11)
        for i in range(n): x=x0+dw*(i+.5); rbox(dw-.12,1.5,.12,'kiesz',g,(x,y,.05),.07,.025); rbox(.16,1.1,.08,'zatrz',g,(x+dw/2-.27,y,.12),.05,.02)
def gniazda(w,g,y,rz=2,dol=False):    # rzedy gniazd RJ45; zwraca srodki
    n=int((w-.6)/.56); o=[]
    for j in range(rz):
        for i in range(n):
            x=(i-(n-1)/2)*.56; yy=y+(j-(rz-1)/2)*.62; rbox(.46,.46,.06,'dalu',g,(x,yy,.035),.03,.01); rbox(.36,.33,.03,'gniazdo',g,(x,yy-.02,.062),.02,0); rbox(.16,.06,.03,'gniazdo',g,(x,yy+.165,.062),.01,0)
            if _los.random()<.8: rbox(.07,.05,.02,'zie',g,(x-.14,yy+.27,.04),.01,0)
            o.append((x,yy))
    return o
def kabel(g,a,b,m,op,wy):
    z=.10
    for x,y in(a,b): rbox(.3,.27,.5,m if m!='k3' else 'k3',g,(x,y-.02,.24),.05,.03)
    xm=(a[0]+b[0])/2; yd=min(a[1],b[1])-op; wire([(a[0],a[1]-.02,.48),(a[0],a[1]-.05,.85),(a[0]+(xm-a[0])*.1,a[1]-.35,wy),(a[0]+(xm-a[0])*.35,yd,wy+.1),(b[0]+(xm-b[0])*.35,yd,wy+.1),(b[0]+(xm-b[0])*.1,b[1]-.35,wy),(b[0],b[1]-.05,.85),(b[0],b[1]-.02,.48)],.085,m,g)
def sw(w,g):                  # switch na gorze, panel krosowy na dole, miedzy nimi kable
    A=[]
    for y in(1.045,-1.045): pudlo(w,2.02,g,y); panel(w-.26,1.76,g,y); A.append(gniazda(w-.3,g,y))
    n=len(A[0])//2; gor=A[0][:n]; dol=A[1][n:]; wolne=list(range(n)); pary=[(i,i+d) for i,d in((0,1),(1,2),(2,0),(4,1),(5,-1),(7,1),(8,0)) if 0<=i<n and 0<=i+d<n]; uz=set()
    for q,(i,k) in enumerate(pary):
        if k in uz: continue
        uz.add(k); kabel(g,gor[i],dol[k],('k1','k2','k1','k3','k2')[q%5],.32+.12*(q%3),1.05+.16*(q%4))
def port(w,g): pudlo(w,4.11,g); panel(w-.26,3.85,g); gniazda(w-.3,g,0,6)
def went(w,g): pudlo(w,4.11,g); panel(w-.26,3.85,g); rbox(w-.62,3.0,.03,m5w,g,(0,.28,.04),.08,.005,uv=True); cyl(.14,.05,'alu',g,(-w/2+.5,-1.58,.05),b=.015,n=28); dioda(g,-w/2+.9,-1.58); dioda(g,-w/2+1.12,-1.58,'bur'); rbox(.5,.2,.03,'gniazdo',g,(w/2-.62,-1.58,.04),.03,0)
def ekr(tex):
    def f(w,g): o=pudlo(w,4.11,g); cut(o,[rbox(w-.4,3.72,.5,None,g,(0,0,0),.12,0)]); rbox(w-.42,3.70,.05,'dark',g,(0,0,-.2),.1,0); rbox(w-.52,3.6,.04,TX(tex,2.0),g,(0,0,-.17),.08,0,uv=True)
    return f
BLOK=dict(srv=srv,sw=sw,port=port,went=went,cs=ekr('m6_zam'),py=ekr('m6_roz'),ci=ekr('m6_wdr'))
def szkic_wn(w,g):            # w szkicu widac, co tu stanie: dwa serwery z kieszeniami
    if TR[:3]=='kon' or w<4: return
    r=.026; k=lambda x0,y0,x1,y1:[wire([a,a,b,b],r,'szk',g) for a,b in(((x0,y0,-.05),(x1,y0,-.05)),((x1,y0,-.05),(x1,y1,-.05)),((x1,y1,-.05),(x0,y1,-.05)),((x0,y1,-.05),(x0,y0,-.05)))]
    a=(-w/2+.05,0,-.05); b=(w/2-.05,0,-.05); wire([a,a,b,b],.04,'szk',g)
    for y in(-1.0,1.0):
        for i in range(2):
            for j in range(3): x0=-w/2+.95+i*(w-1.3)/2; q=y+(j-1)*.55; k(x0,q-.2,x0+(w-1.3)/2-.16,q+.2)
