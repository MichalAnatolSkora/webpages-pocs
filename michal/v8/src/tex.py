# tekstury plytek: kolor + maska metalu (pola, przelotki)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random, math
F=lambda s: ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', s)
def pcb(name,w,h,base,trace,seed,round_=False,ppc=190,texts=()):
    rnd=random.Random(seed); W,H=int(w*ppc),int(h*ppc); S=2
    c=Image.new('RGB',(W*S,H*S),base); m=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(c); e=ImageDraw.Draw(m)
    D=[(1,0),(.7071,.7071),(0,1),(-.7071,.7071),(-1,0),(-.7071,-.7071),(0,-1),(.7071,-.7071)]
    for _ in range(int(w*h*2.6)):
        x,y=rnd.random()*W*S,rnd.random()*H*S; k=rnd.randrange(8); n=rnd.choice([1,2,3,4,6,8]); p=rnd.choice([9,11,14])*S/2*1.3; lw=max(2,int(rnd.choice([3,3,4,7])*S/2)); pts=[(x,y,k)]
        for s in range(rnd.randint(2,5)):
            L=rnd.uniform(.25,1.5)*ppc*S; x+=D[k][0]*L; y+=D[k][1]*L; k=(k+rnd.choice([-1,1]))%8; pts.append((x,y,k))
        for i in range(n):
            q=[]
            for j,(px,py,kk) in enumerate(pts):
                a=D[pts[max(0,j-1)][2]] if j else D[pts[0][2]]; q.append((px-a[1]*i*p,py+a[0]*i*p))
            t=tuple(int(v+rnd.randint(-2,2)) for v in trace); d.line(q,fill=t,width=lw,joint='curve')
            for (px,py) in (q[0],q[-1]):
                r=5*S; d.ellipse([px-r,py-r,px+r,py+r],fill=(196,160,92)); e.ellipse([px-r,py-r,px+r,py+r],fill=255); r=2*S; d.ellipse([px-r,py-r,px+r,py+r],fill=(8,8,8)); e.ellipse([px-r,py-r,px+r,py+r],fill=0)
    for _ in range(int(w*h*7)):
        x,y=rnd.random()*W*S,rnd.random()*H*S; r=4*S; d.ellipse([x-r,y-r,x+r,y+r],fill=(190,154,88)); e.ellipse([x-r,y-r,x+r,y+r],fill=255); r=2*S; d.ellipse([x-r,y-r,x+r,y+r],fill=(6,6,6)); e.ellipse([x-r,y-r,x+r,y+r],fill=0)
    sil=(205,208,204)
    for _ in range(int(w*h*2.2)):
        x,y=rnd.random()*W*S,rnd.random()*H*S; d.text((x,y),rnd.choice('RCLUQDJ')+str(rnd.randint(1,240)),font=F(13*S),fill=tuple(int(v*.7) for v in sil))
    for (tx,x,y,s) in texts: d.text((x*ppc*S,y*ppc*S),tx,font=F(int(s*ppc*S)),fill=sil)
    b=int(.05*ppc*S); d.rectangle([b,b,W*S-b,H*S-b],outline=trace,width=3*S) if not round_ else d.ellipse([b,b,W*S-b,H*S-b],outline=trace,width=3*S)
    c.resize((W,H),Image.LANCZOS).save(f'tex/{name}.png'); m.resize((W,H),Image.LANCZOS).save(f'tex/{name}_m.png')
G,GT=(9,46,32),(15,64,45); K,KT=(13,14,15),(27,29,31)
pcb('pi',8.5,5.6,G,GT,3,texts=[('Raspberry Pi 5',3.0,4.95,.3)]); pcb('hat',6.5,5.6,K,KT,5,texts=[('AI HAT+',.5,4.95,.3)]); pcb('m2',2.2,4.2,K,KT,6); pcb('sens',3.8,3.8,K,KT,8)
pcb('term',6.8,12.6,K,KT,9); pcb('mic',6.8,6.8,K,KT,12,True); pcb('main',6.4,6.4,G,GT,14,True)
# ekran terminala, etykiety
im=Image.new('RGB',(1100,860),(238,241,240)); d=ImageDraw.Draw(im); d.line([(400,330),(515,445),(720,215)],fill=(18,20,20),width=44,joint='curve')
for p in((400,330),(720,215)): d.ellipse([p[0]-22,p[1]-22,p[0]+22,p[1]+22],fill=(18,20,20))
t='Zapłacono'; f=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',118); d.text((550-d.textlength(t,font=f)/2,560),t,font=f,fill=(18,20,20)); im.save('tex/ekran.png')

# perforacja oslony glosnika
W,H=4096,1024; im=Image.new('L',(W,H),255); d=ImageDraw.Draw(im); nx,ny=88,22; cx,cy=W/nx,H/ny; r=.33*cx
for j in range(ny):
    for i in range(nx+1):
        x=(i+.5*(j%2))*cx; y=(j+.5)*cy
        for xx in (x,x-W): d.ellipse([xx-r,y-r,xx+r,y+r],fill=0)
im.save('tex/perf.png')
# tekstura zamku z v7
import shutil
Image.open('/Users/michal/sc/webpages-pocs/michal/v7/zamek.webp').convert('RGB').save('tex/zamek.png'); shutil.copy('/Users/michal/sc/webpages-pocs/michal/v7/zamek.glb','zamek.glb')
