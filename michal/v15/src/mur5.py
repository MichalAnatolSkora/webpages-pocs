"""grafiki do v11-v13: blender -b --python mur3.py -- <wieza|pan|panm|fas|linie> <out> <szerokosc px> <probki> [modul]"""
import sys,os,math
A_=sys.argv[sys.argv.index('--')+1:]; TR,OUT,PX,SPP=A_[0],A_[1],int(A_[2]),int(A_[3]); MODUL=A_[4] if len(A_)>4 else None
i_=sys.argv.index('--'); RZ=4.25+.16
import random as rd
def plain(p,x1,r,x0=0):           # zwykly rzad cegiel z przesunieciem p
    o=[]; x=x0
    if p: o.append((x,p,r,None)); x+=p+1
    while x<x1-.1:
        w=min(5.5,x1-x); o.append((x,w,r,None)); x+=w+1
    return o
if TR=='wieza':                   # waski, wysoki mur; urzadzenia co cztery rzedy
    U=[]; X=18.5                  # trzy cegly szerokosci, urzadzenie zajmuje cale pietro (dwa rzedy)
    dev={2:'glos',7:'teren',12:'sklep',17:'kamera'}; zajete=[q for r in dev for q in(r,r+1)]
    for r in range(20):
        if r in zajete: continue
        U+=plain(2.25 if r%2 else 0,X,r)
    U+=[(0,9,r,k) for r,k in dev.items()]+[(0,2.25,20,None),(3.25,5.5,20,None),(9.75,5.5,20,None),(0,5.5,21,None),(6.5,5.5,21,'szkic')]
    DX=9.25; H=22*RZ
elif TR in('pan','panm'):         # od szkicu (lewo) do gotowego muru (prawo)
    U=[]; rd.seed(4); X=66 if TR=='pan' else 25.0
    dev={(1,'pan'):('sklep',32.5),(2,'pan'):('kamera',52),(3,'pan'):('glos',39),(0,'pan'):('teren',45.5),(1,'panm'):('sklep',13),(3,'panm'):('kamera',16)}
    R=5 if TR=='pan' else 6
    for r in range(R):
        d=dev.get((r,TR)); row=[]
        if d:
            k,x=d; o=x%6.5; y=o-6.5 if o else 0
            while y<x-.1:
                a=max(0,y); w=y+5.5-a
                if w>.6: row.append((a,w,r,None))
                y+=6.5
            row.append((x,9,r,k)); y=x+10
            while y<X-.5: row.append((y,min(5.5,X-y),r,None)); y+=6.5
        else: row=plain(2.25 if r%2 else 0,X,r)
        G=(17+r*4.2) if TR=='pan' else (5.5+r*1.9)
        for (x,w,rr,m) in row:
            c=x+w/2
            if m is None and c<G+rd.uniform(-2.5,2.5): m='szkic'
            U.append((x,w,rr,m))
    DX=X/2; H=R*RZ
elif TR in('kon','konm'):         # koniec strony: mur gotowy, zostalo jedno puste miejsce
    X=71.5 if TR=='kon' else 32.5; R=3 if TR=='kon' else 4; sr,sx=(1,42.25) if TR=='kon' else (2,14.5); U=[]
    for r in range(R):
        if r!=sr: U+=plain(2.25 if r%2 else 0,X,r); continue
        y=sx%6.5-6.5
        while y<sx-.1: a=max(0,y); U+=[(a,y+5.5-a,r,None)] if y+5.5-a>.6 else []; y+=6.5
        U.append((sx,9,r,'szkic')); y=sx+10
        while y<X-.5: U.append((y,min(5.5,X-y),r,None)); y+=6.5
    DX=X/2; H=R*RZ
elif TR in('rzad','rzadm'):       # v14: urzadzenia w jednym rzedzie na dole, mur wspina sie schodkami w prawo
    U=[]; X=66 if TR=='rzad' else 39.0; P0=float(os.environ.get('P0',6.5)); KT=('kamera','sklep','teren','glos')
    if TR=='rzad': dev={0:[(k,P0+13.25*n) for n,k in enumerate(KT)]}; OD={0:(-1,-1),1:(-1,13),2:(33,38.5),3:(39,50)}
    else: dev={2:[('kamera',P0),('sklep',P0+13.25)],0:[('teren',P0),('glos',P0+13.25)]}; OD={0:(-1,-1),1:(-1,-1),2:(-1,-1),3:(-1,14.5),4:(12,24)}
    for r,(od,G) in OD.items():
        row=[]
        if r in dev:
            y=0
            for k,x in dev[r]:
                if x-y>1.4: row.append((y,x-y-1,r,None))
                row.append((x,9,r,k)); y=x+10
            while y<X-.5: row.append((y,min(5.5,X-y),r,None)); y+=6.5
        else: row=plain(2.25 if r%2 else 0,X,r)
        for x,w,rr,m in row:
            c_=x+w/2
            if c_<od: continue
            U.append((x,w,rr,'szkic' if m is None and c_<G else m))
    DX=X/2; H=len(OD)*RZ
elif TR in('kon3','kon3m'):       # v14: na koncu trzy puste miejsca
    U=[]; X=71.5 if TR=='kon3' else 32.5; P0=float(os.environ.get('P0',16.25)); R=3 if TR=='kon3' else 6
    sl={1:[P0,P0+13.25,P0+26.5]} if TR=='kon3' else {4:[P0],3:[P0+4.5],2:[P0]}
    for r in range(R):
        if r not in sl: U+=plain(2.25 if r%2 else 0,X,r); continue
        y=0; x0=sl[r][0]; o=x0%6.5; y=o-6.5 if o else 0
        while y<x0-.1: a=max(0,y); U+=[(a,y+5.5-a,r,None)] if y+5.5-a>.6 else []; y+=6.5
        for n,x in enumerate(sl[r]):
            if n: U.append((x-3.25,2.25,r,None))
            U.append((x,9,r,'szkic'))
        y=sl[r][-1]+10
        while y<X-.5: U.append((y,min(5.5,X-y),r,None)); y+=6.5
    DX=X/2; H=R*RZ
elif TR=='fas':                   # fasada na wprost, urzadzenia dwa razy wieksze, wneki na tekst
    U=[]; X=39; CZ={}; WN=[]
    # rzedy od dolu; kazde pietro ma 5 rzedow: urzadzenie 3 cegly x 2 rzedy, wneka 2 cegly x 3 rzedy
    dev={'glos':(1,16.25,0),'teren':(6,3.25,26),'sklep':(11,16.25,0),'kamera':(16,3.25,26)}
    zaj=lambda r,a,b:any((r in(q,q+1) and a<x+19.4 and b>x) for q,x,_ in dev.values()) or any(q<=r<q+3 and a<x+u and b>x for q,x,u in WN)
    for k,(q,x,h) in dev.items(): WN.append((q-0,h+(0 if h else 0),13.0 if h else 13.0))
    WN=[(1,0,13),(6,26,14),(11,0,13),(16,26,14)]
    WN.append((-5,6.5,26))
    for r in range(-7,24):
        o=0 if r%2 else -3.25; x=o
        while x<X:
            a,b=x,x+6.5
            if r>=20:
                if a<{20:0,21:22.75,22:29.25,23:99}[r]-.1 and r>20: x+=6.5; continue
            # przytnij do wolnych przedzialow
            seg=[(a,b)]
            for q,dx,_ in dev.values():
                if r in(q,q+1): seg=[s for y in seg for s in ((y[0],min(y[1],dx)),(max(y[0],dx+19.5),y[1])) if s[1]-s[0]>.9]
            for q,dx,u in WN:
                if q<=r<q+3: seg=[s for y in seg for s in ((y[0],min(y[1],dx)),(max(y[0],dx+u),y[1])) if s[1]-s[0]>.9]
            for s in seg: U.append((s[0],s[1]-s[0]-1,r,None))
            x+=6.5
    U.append((22.75,5.5,22,'szkic'))
    for k,(q,x,_) in dev.items(): U.append((x,9,q,k))
    DX=X/2; H=25*RZ
exec(open('it.py').read().split('#### BLOKI')[0])
if TR!='linie': U+=[(400+20*n,9,0,k) for n,k in enumerate(('kamera','sklep','teren','glos')) if not any(u[3]==k for u in U)]
if TR=='wieza': os.environ['ALL']='1'
sys.argv=sys.argv[:i_]+['--','front' if TR!='linie' else MODUL,OUT,'0','0','1600','1000','8']
s=open('mur.py').read(); s=s[:s.index("if __name__=='__main__':")]
if TR!='linie':
    a=s.index('LOGO=['); b=s.index('\n',a); s=s[:a]+'LOGO=U'+s[b:]; s=s.replace('(x+w0/2-14,0,','(x+w0/2-DX,0,')
KZ_=float(os.environ.get('KZ',8)); zc=1.2*KZ_/8
# rysunek techniczny: krawedzie z tylu jasniejsze niz z przodu
a="    for z in(-.05,-T+.05): wire([(x,y,z) for x,y in p+p[:3]],r,m,g)"; assert a in s; s=s.replace(a,"    for z in(-.05,-T+.05): wire([(x,y,z) for x,y in p+p[:3]],r if z>-1 else r*.8,m if z>-1 else 'szkt',g)")
a="(sx*(w/2-.17),sy*(d/2-.17),-T+.05)],r,m,g)"; assert a in s; s=s.replace(a,a.replace('r,m,g)',"r*.8,'szkt',g)")).replace("M['szk']=mat(","M['szkt']=mat('szkt',0xcf9a82,.6); M['szk']=mat(",1)
b_="    if m is None: cegla(w,g)\n"; assert b_ in s; s=s.replace(b_,"    if m is None or m in BLOK: (BLOK[m or 'srv'])(w,g)\n")
b_="root=empty('root')"; assert b_ in s; s=s.replace(b_,"exec(open('it.py').read().split('#### BLOKI')[1])\n"+b_,1)
b_="rama(w,D,'szk',g,.05)"; assert b_ in s; s=s.replace(b_,"(rama(w,D,'szk',g,.05), szkic_wn(w,g))",1)
exec(compile(s,'mur.py','exec'))
def orto(az,el,cel,szer,wys):     # kamera rownolegla: rzedy nie zbiegaja sie, obraz mozna ciac
    ustaw(az,el,300,cel,50,0,0); c.type='ORTHO'; c.ortho_scale=max(szer,wys); c.sensor_fit='AUTO'; c.clip_end=2000
def swiatla(h,x=0,sila=1):               # dlugie softboxy na cala wysokosc
    for o in [o for o in sc.objects if o.type=='LIGHT']: bpy.data.objects.remove(o)
    n=h/22; R=Matrix.Rotation(AZ*.6,3,'Z')
    for p,sx,e,col in(((-20,-24,14),16,15500,(1,.985,.96)),((19,-6,6),9,9500,(.93,.96,1)),((7,-32,0),18,6500,(1,1,1))): area(R@Vector(p)*kk_+Vector((x,0,h/2)),(x,0,h/2),sx*kk_,e*kk_*kk_*n*sila,col,h*1.5)
def slonce(k,czysc=True):          # rowne swiatlo na dowolnie dlugim murze
    for o in [o for o in sc.objects if o.type=='LIGHT' and czysc]: bpy.data.objects.remove(o)
    for d,e,a in(((-.75,-1,1.0),2.5,16),((1,-.8,.5),.75,30)):
        l=bpy.data.lights.new('s','SUN'); l.energy=e*k; l.angle=math.radians(a); o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler()
lab=None
if TR=='wieza':
    AZ=math.radians(27); EL=math.radians(9); hh=H+9; orto(AZ,EL,(.6,-3.5,H/2-1.2),28,hh); swiatla(H,sila=.5); size=(PX,round(PX*hh/28))
    for r_,k in dev.items():
        e,g=MOD[k]; e.scale=(1.985,)*3; e.location=(0,-1.2,r_*RZ+RZ-.08); q=float(os.environ.get('ROZ',.11)); kz_=mix(*ZZ[k]['korpus'][:2],q)
        for nm,(a_,b_,_) in ZZ[k].items(): L[k][nm].location.z=mix(a_,b_,q)-kz_
        if k=='kamera' and 'fl' in bpy.data.objects: bpy.data.objects['fl'].hide_render=True
        if k=='teren': [ukryj(L[k][nm],True) for nm in('siatka','punkty')]
    pod.scale=(8,8,1)
elif TR in('pan','panm'):
    AZ=math.radians(16 if TR=='pan' else 18); EL=math.radians(9); sz=60 if TR=='pan' else 27; hh=30 if TR=='pan' else 33
    orto(AZ,EL,(1.0 if TR=='pan' else .3,-2.5,H/2-.6),sz,hh); swiatla(H*1.1); size=(PX,round(PX*hh/sz)); [setattr(e.location,'y',-1.5) for e,g in MOD.values()]
    slonce(1.55)
    pod.scale=(8,8,1)
elif TR in('kon','konm'):
    AZ=math.radians(16 if TR=='kon' else 18); EL=math.radians(9); sz,hh=(44,19.4) if TR=='kon' else (20,24)
    orto(AZ,EL,(1.0,-2.5,H/2-.4),sz,hh); size=(PX,round(PX*hh/sz)); slonce(1.6); pod.scale=(8,8,1)
elif TR in('rzad','rzadm'):
    AZ=math.radians(16 if TR=='rzad' else 18); EL=math.radians(9); sz,hh=(float(os.environ.get('SZ',53.5)),23.5) if TR=='rzad' else (float(os.environ.get('SZ',26.8)),27.5)
    orto(AZ,EL,(float(os.environ.get('CX0',0)),-2.5,H/2-.6),sz,hh); swiatla(H*1.1); size=(PX,round(PX*hh/sz)); [setattr(e.location,'y',-1.5) for e,g in MOD.values()]
    slonce(1.55); pod.scale=(8,8,1)
elif TR in('kon3','kon3m'):
    AZ=math.radians(16 if TR=='kon3' else 18); EL=math.radians(9); sz,hh=(44,19.4) if TR=='kon3' else (24,31)
    orto(AZ,EL,(float(os.environ.get('CX0',1)),-2.5,H/2-.4),sz,hh); size=(PX,round(PX*hh/sz)); slonce(1.6); pod.scale=(8,8,1)
elif TR=='fas':
    AZ=0; EL=math.radians(9); q=math.cos(EL); lo,hi=-7.0*RZ,25.5*RZ; hh=(hi-lo)*q; orto(0,EL,(0,0,(lo+hi)/2),36,hh); c.ortho_scale=max(36,hh); size=(PX,round(PX*hh/36)); AZ=math.radians(-6); slonce(1.45); area((-42,-60,(lo+hi)/2),(0,0,(lo+hi)/2),26,26000*hh/22,(1,.99,.97),hh*1.4)
    for k,(e,g) in MOD.items():
        r,x,_=dev[k]; e.scale=(1.985,1.985 if k=='kamera' else .66,1.985); e.location=(x+9.25-DX,-1.0,r*RZ+RZ-.08)
    cyl(1.75,.06,'dark',L['kamera']['czolo'],(XL,0,-1.05),b=0); [setattr(o,'visible_shadow',False) for o in sc.objects if o.name.startswith('w') and o.type=='CURVE']
    pod.rotation_euler=(math.pi/2,0,0); pod.location=(0,2.6,H/2); pod.scale=(8,8,1)
if TR=='linie':                   # ta sama kamera co w v10, ale tylko kierunki scian i glebia: z tego powstaje rysunek
    os.environ['STOI']='1'; an=anim_modul(MODUL); KL={'kamera':18,'sklep':20,'teren':19,'glos':18}[MODUL]; an(KL); an(KL); pod.hide_render=True
    if MODUL=='teren': [ukryj(L['teren'][q],True) for q in('siatka','punkty')]
    size=(PX,round(PX*.625)); r=sc.render
# duze plaskie scianki z wycieciami: normalne wazone powierzchnia, inaczej wychodza smugi
for o in sc.objects:
    if o.type=='MESH' and any(q.type=='BOOLEAN' for q in o.modifiers) and any(q.type=='BEVEL' for q in o.modifiers): w_=o.modifiers.new('wn','WEIGHTED_NORMAL'); w_.mode='FACE_AREA'; w_.weight=100
B0=os.environ.get('BORDER')
sc.render.engine='CYCLES'
J={k:(e,(0,-T*0,0)) for k,(e,g) in MOD.items()}; J.update({f'slot{n}':(e,(dx,0,dz)) for e,g,w,q,m in CEGLY if m=='szkic' and TR[:3]=='kon' for n,dx,dz in((0,0,0),(1,-w/2,D/2),(2,w/2,-D/2))})
if TR=='linie':
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices(); [setattr(d,'use',d.type!='CPU') for d in p.devices]
    sc.cycles.device='GPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=False; sc.cycles.max_bounces=0; r.resolution_x,r.resolution_y=size; r.film_transparent=True; sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'
    x0,y0,x1,y1=map(float,B0.split(',')); r.use_border=r.use_crop_to_border=True; r.border_min_x=x0; r.border_max_x=x1; r.border_min_y=1-y1; r.border_max_y=1-y0; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='8'
    def nad(typ):
        m=bpy.data.materials.new(typ); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); e=n.new('ShaderNodeEmission'); o=n.new('ShaderNodeOutputMaterial'); l.new(e.outputs[0],o.inputs[0])
        if typ=='N': g=n.new('ShaderNodeNewGeometry'); q=n.new('ShaderNodeVectorMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=(.5,)*3; q.inputs[2].default_value=(.5,)*3; l.new(g.outputs['Normal'],q.inputs[0]); l.new(q.outputs[0],e.inputs[0])
        elif typ=='I': g=n.new('ShaderNodeObjectInfo'); q=n.new('ShaderNodeTexWhiteNoise'); q.noise_dimensions='1D'; l.new(g.outputs['Random'],q.inputs['W']); l.new(q.outputs['Color'],e.inputs[0])
        elif typ=='Z': g=n.new('ShaderNodeCameraData'); q=n.new('ShaderNodeMapRange'); q.inputs[1].default_value=40; q.inputs[2].default_value=90; l.new(g.outputs['View Z Depth'],q.inputs[0]); l.new(q.outputs[0],e.inputs[0])
        return m
    for t in ('NIZ' if MODUL=='teren' else 'NI'): r.image_settings.color_depth='16' if t=='Z' else '8'; sc.view_layers[0].material_override=nad(t); r.filepath=f'{OUT}_{t}.png'; bpy.ops.render.render(write_still=True)
    r.image_settings.color_depth='8'
    if MODUL=='teren': iz=bpy.data.images.load(os.path.abspath(f'{OUT}_Z.png')); iz.colorspace_settings.name='Non-Color'; q=np.empty(iz.size[0]*iz.size[1]*4,np.float32); iz.pixels.foreach_get(q); np.save(f'{OUT}_Z.npy',q.reshape(iz.size[1],iz.size[0],4)[::-1,:,0]); bpy.data.images.remove(iz)
    # A: czerwony = pismo (ekrany i napisy), zielony = drobnica rysowana samym obrysem
    sc.view_layers[0].material_override=None; pis=set()
    for o in sc.objects:
        if o.type=='FONT': o.data.materials.clear(); m=bpy.data.materials.new('pismo'); m.use_nodes=True; o.data.materials.append(m)
    for m in list(bpy.data.materials):
        if not m.use_nodes: continue
        n=m.node_tree.nodes; l=m.node_tree.links; tx=[q for q in n if q.type=='TEX_IMAGE' and q.image and '/m_' in q.image.filepath.replace(chr(92),'/')]
        ou=[q for q in n if q.type=='OUTPUT_MATERIAL']; [n.remove(q) for q in ou[1:]]; ou=ou[0] if ou else n.new('ShaderNodeOutputMaterial'); e=n.new('ShaderNodeEmission'); [l.remove(q) for i in ou.inputs for q in list(i.links)]; l.new(e.outputs[0],ou.inputs['Surface']); e.inputs[0].default_value=(0,0,0,1)
        if m.name.startswith('pismo'): e.inputs[0].default_value=(1,0,0,1)
        elif m.name.split('.')[0] in('cap','res','solder'): e.inputs[0].default_value=(0,1,0,1)
        elif m.name.split('.')[0] in('flex','copper') or m in [M.get('flex'),M.get('copper')]: e.inputs[0].default_value=(0,0,1,1)
        elif tx: im=bpy.data.images.load(os.path.abspath(tx[0].image.filepath.replace('/m_','/p_'))); im.colorspace_settings.name='Non-Color'; q=n.new('ShaderNodeTexImage'); q.image=im; c_=n.new('ShaderNodeCombineColor'); l.new(q.outputs[0],c_.inputs[0]); l.new(c_.outputs[0],e.inputs[0])
    r.filepath=f'{OUT}_A.png'; bpy.ops.render.render(write_still=True)
    if MODUL=='teren':            # T: sam zamek ze zdjec, z niego okna i mury na rysunku
        for m in list(bpy.data.materials):
            if not m.use_nodes: continue
            n=m.node_tree.nodes; l=m.node_tree.links; e=[q for q in n if q.type=='EMISSION']; z=[q for q in n if q.type=='TEX_IMAGE' and q.image and 'zamek2' in q.image.filepath]
            if not e: continue
            [l.remove(q) for i in e[-1].inputs for q in list(i.links)]; e[-1].inputs[0].default_value=(0,0,0,1)
            if m.name.startswith('zdj') and z: mx=n.new('ShaderNodeVectorMath'); mx.operation='MULTIPLY_ADD'; mx.inputs[1].default_value=(.8,)*3; mx.inputs[2].default_value=(.2,)*3; z[0].image.colorspace_settings.name='Non-Color'; l.new(z[0].outputs[0],mx.inputs[0]); l.new(mx.outputs[0],e[-1].inputs[0])
        r.filepath=f'{OUT}_T.png'; bpy.ops.render.render(write_still=True)
else: render(lambda f:None,OUT,0,0,size,SPP,1,J,cam)
sys.stdout.flush(); os._exit(0)
