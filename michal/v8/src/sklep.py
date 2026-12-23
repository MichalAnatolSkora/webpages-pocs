import sys; sys.path.insert(0,'.'); from lib import *
tilt,cam=studio(H=33,elev=.72); spin=empty('spin',tilt)
L={k:empty(k,spin) for k in('baza','operator','kod','strona','forma','okno')}
W,D=12.6,9.6; 
def T(n,e=2.3,r=.45,c=0):                      # jak ekran: kolor swieci sam, swiatlo studia go nie przepala
    m=imgmat(n,f'{HERE}/tex/{n}.png',rough=r,emit=e,coat=c); b=m.node_tree.nodes['Principled BSDF']; m.node_tree.links.remove(b.inputs['Base Color'].links[0]); b.inputs['Base Color'].default_value=(.015,.015,.015,1); b.inputs['Specular IOR Level'].default_value=.12
    n=m.node_tree.nodes; k=m.node_tree.links; z=b.inputs['Emission Color'].links[0].from_socket; h=n.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=1.35; q=n.new('ShaderNodeGamma'); q.inputs[1].default_value=1.22
    k.new(z,h.inputs['Color']); k.new(h.outputs[0],q.inputs[0]); k.new(q.outputs[0],b.inputs['Emission Color']); return m
# tyl okna: taca z lista zamowien
g=L['baza']; o=obj('tyl',prism(outline(W,D,.75,16),1.7,0),'shell',g,bevel=.10,seg=4); cut(o,[rbox(W-.6,D-.6,6,None,g,(0,0,0),.5,0)]); rbox(W-.5,D-.5,.3,'shell2',g,(0,0,.2),.5,.02)
rbox(11.0,7.4,.16,T('s_lista'),g,(0,0,.44),.16,.03,uv=True); [cyl(.13,.10,'brass',g,(x,y,.42),b=.02,n=32) for x in(-5.75,5.75) for y in(-4.2,4.2)]
# operatorzy: trzy wymienne moduly w jednej ramce
g=L['operator']; o=rbox(11.2,7.2,.34,'shell2',g,(0,0,0),.4,.05); cut(o,[rbox(3.3,5.9,1,None,g,(x,0,.55),.25,0) for x in(-3.55,0,3.55)])
acc=mat('acc',0xab4a2b,.42,coat=.2)
for i,(x,n) in enumerate(((-3.55,'Stripe'),(0,'PayU'),(3.55,'Przelewy24'))):
    rbox(3.1,5.7,.42,'alu',g,(x,0,.30),.22,.06); rbox(2.6,1.5,.02,'dark',g,(x,-1.75,.512),.12,.004); text(n,.46 if len(n)>8 else .6,g,(x,-1.75,.525),'white')
    [rbox(2.2,.07,.03,'dalu',g,(x,.95-j*.3,.51),.03,.008) for j in range(6)]; [rbox(.16,.6,.05,'gold',g,(x-1.05+j*.3,2.3,.51),.02,.008) for j in range(8)]
# kod integracji
g=L['kod']; rbox(11.2,7.3,.22,'dalu',g,(0,0,-.06),.32,.05); rbox(10.8,6.9,.06,T('s_kod',1.35),g,(0,0,.06),.22,.012,uv=True)
# strona zamowienia
g=L['strona']; rbox(11.4,7.5,.20,'dalu',g,(0,-.62,-.06),.2,.04); rbox(11.22,7.32,.06,T('s_strona'),g,(0,-.62,.06),.14,.012,uv=True)
# formularz platnosci z wypuklym przyciskiem
g=L['forma']; rbox(4.8,5.3,.24,'dalu',g,(2.75,-1.27,-.04),.24,.05); rbox(4.66,5.16,.06,T('s_forma'),g,(2.75,-1.27,.09),.19,.012,uv=True); rbox(4.0,.78,.20,T('s_przycisk',1.5),g,(2.75,-3.32,.19),.12,.04,uv=True)
# ramka przegladarki
g=L['okno']; o=obj('ramka',prism(outline(W,D,.75,16),.72,0),'shell',g,bevel=.16,seg=5); cut(o,[rbox(11.5,7.6,4,None,g,(0,-.62,0),.22,0)])
for i,m in enumerate((acc,'brass','alu')): cyl(.17,.08,m,g,(-5.55+i*.55,3.98,.73),b=.03,n=40)
rbox(6.6,.62,.05,T('s_adres',1.2),g,(.2,3.98,.735),.26,.012,uv=True); [rbox(.42,.05,.03,'alu',g,(5.35,3.98+k*.15,.735),.02,.006) for k in(-1,0,1)]
#           zlozone, rozlozone, opoznienie
Z={'baza':(0,-12.0,0),'operator':(.72,-7.7,.05),'kod':(1.32,-3.3,.09),'strona':(1.78,1.3,.13),'forma':(2.02,5.6,.17),'okno':(1.72,10.6,.08)}
MID=1.2; N=int(os.environ.get('N',32))
def anim(f):
    t=f/N; v=smooth(t/.85)
    for k,(a,b,d) in Z.items(): u=smooth((t-d*.9)/(1-.18)); L[k].location=(0,0,(a-MID)*(1-u)+b*u)
    s=1.46-.44*v; tilt.scale=(s,s,s); spin.rotation_euler=(0,0,math.radians(-24+13*v)); tilt.rotation_euler=(.36-.54*v,.12+.13*v,0)
LB={'Okno przeglądarki':(L['okno'],(6.3,0,.4)),'Płatność':(L['forma'],(5.15,-1.2,0)),'Zamówienie':(L['strona'],(5.7,.4,0)),'Kod integracji':(L['kod'],(5.6,0,0)),'Operator':(L['operator'],(5.6,0,0)),'Lista zamówień':(L['baza'],(6.3,0,.9))}
if __name__=="__main__":
    a=sys.argv[sys.argv.index("--")+1:]; render(anim,a[0],int(a[1]),int(a[2]),(int(a[3]),int(a[4])),int(a[5]),int(a[6]) if len(a)>6 else 1,LB,cam); sys.stdout.flush(); os._exit(0)
