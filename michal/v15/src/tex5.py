# tekstury muru IT (v15): ekrany z prawdziwym kodem z repozytoriow Michala, front kieszeni dysku
from PIL import Image, ImageDraw, ImageFont
import math
P=200; BG=(27,28,30); TX=(232,229,220); DIM=(139,137,130); ACC=(240,140,96); STR=(214,190,132); ZIE=(140,208,150)
M=lambda s,w=0: ImageFont.truetype('/System/Library/Fonts/Menlo.ttc',int(s*P),index=w)
def ekran(plik,nag,linie,w=12.3,h=3.62,s=.40,nr=1):
    im=Image.new('RGB',(int(w*P),int(h*P)),BG); d=ImageDraw.Draw(im); f=M(s); cw=f.getlength('m')
    d.rectangle([0,0,w*P,.56*P],fill=(43,44,47)); d.rectangle([.0,.0,(.5+len(nag)*.19)*P,.56*P],fill=BG); d.rectangle([0,0,(.5+len(nag)*.19)*P,.05*P],fill=ACC); d.text((.28*P,.30*P),nag,font=M(.27),fill=TX,anchor='lm')
    y=.88
    for i,l in enumerate(linie):
        x=.28*P
        if nr: d.text((.78*P,y*P),str(nr+i),font=f,fill=(98,97,92),anchor='rm'); x=1.1*P
        for t,c in l: d.text((x,y*P),t,font=f,fill=c,anchor='lm'); x+=cw*len(t)
        y+=.525
    im.save('tex/'+plik)
T=lambda *a:list(a)
ekran('m5_cs.png','payments-library',[
 T(('var',ACC),(' result = ',TX),('await',ACC),(' provider.CreatePaymentAsync(',TX)),
 T(('    new',ACC),(' CreatePaymentRequest',TX)),T(('{',TX)),
 T(('    SessionId = ',TX),('"order-42"',STR),(',',TX)),T(('    Amount    = ',TX),('9900',STR),(',  ',TX),('// in groszy',DIM))],nr=1)
ekran('m5_py.png','person_line_alert_v2.py',[
 T(('s_prev = ',TX),('self',ACC),('._cross(p1, p2, prev)',TX)),T(('s_curr = ',TX),('self',ACC),('._cross(p1, p2, curr)',TX)),T(('crossed = ',TX),('False',ACC)),
 T(('if',ACC),(' s_prev * s_curr < ',TX),('0',STR),(':',TX)),T(('    crossed = ',TX),('True',ACC))],nr=1)
o=lambda a,b:T((' ✓ ',ZIE),(a.ljust(18),TX),('✓ ',ZIE),(b,TX))
ekran('m5_ci.png','Deploy API',[T(('$ ',ACC),('git push origin main',TX)),o('Checkout','Build'),o('Setup .NET','Publish'),o('Restore','Deploy to Azure'),T((' $ ',ACC),('_',TX))],nr=0)
# front kieszeni dysku: otwory jak plaster miodu
def plaster(plik,w,h,r=.052):
    im=Image.new('RGB',(int(w*P*2),int(h*P*2)),(58,60,64)); d=ImageDraw.Draw(im); q=P*2; dx=r*2.15; dy=dx*.866; j=0; y=.1
    while y<h-.07:
        x=.1+(dx/2 if j%2 else 0)
        while x<w-.07: d.regular_polygon((x*q,y*q,r*q),6,rotation=0,fill=(8,8,9)); x+=dx
        y+=dy; j+=1
    im.save('tex/'+plik)
plaster('m5_dysk.png',2.0,.44); plaster('m5_went.png',2.4,3.0,.075)
