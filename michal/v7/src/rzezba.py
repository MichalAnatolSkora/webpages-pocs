# Uruchomienie: blender -b --python rzezba.py -- ../glowa.glb glowa   (tak samo: ../wlosy.glb wlosy, ../cialo.glb cialo)
# Postac rzezbiona polami odleglosci. Uklad jak w three: x prawo, y gora, z przod.
import bpy, bmesh, sys, os, math, time
import numpy as np, openvdb as vdb
from concurrent.futures import ThreadPoolExecutor; POOL=ThreadPoolExecutor(6)
OUT, WHAT = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; T0=time.time()
A=lambda *v: np.array(v,np.float32)
def rot(x=0,y=0,z=0):
    cx,sx,cy,sy,cz,sz=*[f(a) for a in(x,)for f in(math.cos,math.sin)],*[f(a) for a in(y,)for f in(math.cos,math.sin)],*[f(a) for a in(z,)for f in(math.cos,math.sin)]
    return (np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])).astype(np.float32)
def ell(p,c,r,R=None):
    q=p-A(*c)
    if R is not None: q=q@R
    r=A(*r); a=np.linalg.norm(q/r,axis=-1); b=np.linalg.norm(q/(r*r),axis=-1)+1e-6; return a*(a-1)/b
def cap(p,a,b,r1,r2=None):
    a,b=A(*a),A(*b); r2=r1 if r2 is None else r2; ba=b-a; pa=p-a
    h=np.clip((pa@ba)/(ba@ba),0,1); return np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(r1+(r2-r1)*h)
def line(p,pts,rs,k=0):
    d=None
    for i in range(len(pts)-1):
        e=cap(p,pts[i],pts[i+1],rs[i],rs[i+1]); d=e if d is None else smin(d,e,k) if k else np.minimum(d,e)
    return d
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def sub(a,b,k): return smax(a,-b,k)
def ss(e0,e1,x): t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
RNG=np.random.default_rng(7); LAT=RNG.random((64,64,64)).astype(np.float32)*2-1
def noise(p):
    i=np.floor(p).astype(np.int32); f=p-i; f=f*f*(3-2*f); o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                w=(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
                o=o+w*LAT[(i[...,0]+a)&63,(i[...,1]+b)&63,(i[...,2]+c)&63]
    return o
mir=lambda p: np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)

def mesh(name,fn,lo,hi,vox,tris,masks):
    lo,hi=A(*lo),A(*hi); n=np.ceil((hi-lo)/vox).astype(int)
    g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i],dtype=np.float32)*vox for i in range(3)],indexing='ij'),-1)
    K=4; c=fn(g[::K,::K,::K]); near=np.abs(c)<vox*K*1.9+.03      # najpierw rzadko, potem gesto tylko przy powierzchni
    up=lambda a: np.repeat(np.repeat(np.repeat(a,K,0),K,1),K,2)[:n[0],:n[1],:n[2]]
    m=near.copy()
    for ax in range(3):
        for sh in(1,): m=m|np.roll(m,sh,ax)|np.roll(m,-sh,ax)
    d=up(c).astype(np.float32); m=up(m); pts=g[m]; d[m]=np.concatenate(list(POOL.map(fn,np.array_split(pts,max(1,len(pts)//40000))))); print('LOG punkty',len(pts),'z',g.size//3,round(time.time()-T0,1),flush=True)
    gr=vdb.FloatGrid(1.0); gr.copyFromArray(d); v,t,q=gr.convertToPolygons(0.0,0.0); v=np.asarray(v)*vox+lo
    me=bpy.data.meshes.new(name); me.from_pydata([(x,-z,y) for x,y,z in v.tolist()],[],[list(map(int,f)) for f in list(t)+list(q)]); me.update()
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o)
    r=tris/len(me.polygons)
    if r<1:
        m=o.modifiers.new('d','DECIMATE'); m.ratio=r; nm=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=nm; me=nm
    me.shade_smooth()
    N=len(me.vertices); co=np.empty(N*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); p=np.stack([co[:,0],co[:,2],-co[:,1]],-1)
    e=.012; nr=np.stack([fn(p+A(*[e*(j==i) for j in range(3)]))-fn(p-A(*[e*(j==i) for j in range(3)])) for i in range(3)],-1); nr/=np.linalg.norm(nr,axis=-1,keepdims=True)+1e-9
    ao=1
    for h,w in((.05,.3),(.12,.35),(.26,.35)): ao=ao-w*np.clip(1-fn(p+nr*h)/h,0,1)
    uvs(me,[*masks(p),np.clip(ao,0,1)]); print('LOG',name,len(me.polygons),round(time.time()-T0,1),flush=True); return o
def uvs(me,ch):   # maski leca w kanalach UV
    idx=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',idx); ch=ch+[np.zeros(len(me.vertices))]*(4-len(ch))
    for k in(0,1):
        l=me.uv_layers.new(name=f'm{k}'); l.data.foreach_set('uv',np.stack([ch[2*k][idx],1-ch[2*k+1][idx]],-1).astype(np.float32).ravel())

# ---------- glowa, srodek twarzy = 0
SM=lambda x: -.565+1.65*x*x+.055*x           # linia usmiechu
LX=[-.29,-.20,-.10,0,.10,.20,.29]; LZ=None
def lips(p):   # wargi leza dokladnie na powierzchni twarzy
    global LZ
    if LZ is None:
        zz=np.arange(.3,1.1,.004,dtype=np.float32); LZ=[]
        for x in LX: q=np.stack([0*zz+x,0*zz+SM(x),zz],-1); d=head(q,True); LZ.append(float(zz[np.where(d<0)[0].max()]))
        print('LOG usta',[round(z,2) for z in LZ],flush=True)
    e=lambda x:1-(x/.30)**2
    up=[(x,SM(x)+.024*e(x)-(.007 if x==0 else 0),z-.006) for x,z in zip(LX,LZ)]; lo=[(x,SM(x)-.034*e(x),z-.012) for x,z in zip(LX,LZ)]; mid=[(x,SM(x),z+.028*e(x)+.004) for x,z in zip(LX,LZ)]
    return line(p,up,[.010,.020,.027,.024,.027,.020,.010],.02),line(p,lo,[.010,.027,.036,.039,.036,.027,.010],.02),line(p,mid,[.007,.010,.011,.011,.011,.010,.007])
def almond(q,s=1):   # szpara powiek: przeciecie dwoch lukow, dolna powieka uniesiona usmiechem
    x=q[...,0]-.3; y=q[...,1]-.03-.05*x
    return np.maximum(np.hypot(x,y+.1885)-.2505*s,np.hypot(x,y-.303)-.345*s)
def head(p,bare=False):
    q=mir(p)
    d=ell(p,(0,.30,-.12),(.77,.78,.90)); d=smin(d,ell(p,(0,-.12,.06),(.69,.80,.70)),.25)
    d=smin(d,ell(p,(0,-.55,.10),(.57,.42,.60)),.2); d=smin(d,ell(q,(.42,-.55,.0),(.16,.21,.32)),.22)   # zuchwa
    d=smin(d,ell(p,(0,-.86,.42),(.27,.155,.25)),.22)
    d=smin(d,ell(q,(.38,-.185,.505),(.25,.19,.23)),.30)                                                  # policzki
    d=smin(d,cap(q,(.10,.215,.70),(.46,.235,.53),.075,.06),.14)                                        # luk brwiowy
    d=sub(d,ell(q,(.30,.05,.83),(.20,.12,.14)),.12)
    d=smin(d,cap(p,(0,.17,.68),(0,-.17,.86),.062,.095),.13); d=smin(d,ell(p,(0,-.225,.905),(.128,.108,.118)),.09)
    d=smin(d,ell(q,(.115,-.265,.80),(.07,.062,.09)),.05); d=sub(d,ell(q,(.058,-.338,.86),(.034,.03,.05),rot(x=-.3)),.03)
    # powieki
    eye=np.linalg.norm(q-A(.3,.03,.485),axis=-1); d=smin(d,eye-.245,.05)
    d=np.maximum(d,-np.maximum(np.maximum(almond(q)*.8,.4-q[...,2]),-(eye-.10)))
    # usta i bruzdy
    d=smin(d,ell(p,(0,-.52,.60),(.30,.20,.19)),.14)
    d=smin(d,ell(q,(.36,-.40,.60),(.09,.09,.08)),.12)
    if bare: return d
    u,l,m=lips(p); d=smin(d,np.minimum(u,l),.028); d=sub(d,m,.018)
    d=sub(d,ell(p,(0,-.665,.80),(.14,.03,.05)),.06)
    # uszy
    R=rot(y=.38,z=-.10); e=ell(q,(.80,-.03,-.10),(.062,.235,.155),R); e=smin(e,ell(q,(.775,-.22,-.05),(.045,.085,.075),R),.06)
    e=sub(e,ell(q,(.888,.0,-.055),(.07,.165,.095),R),.03); e=smin(e,cap(q,(.80,.09,-.09),(.83,-.10,-.14),.022,.026),.03); e=smin(e,ell(q,(.765,-.06,.015),(.03,.05,.03)),.03)
    d=smin(d,e,.05)
    n=cap(p,(0,-.55,-.18),(0,-1.75,-.20),.37,.375); n=smin(n,cap(q,(.38,-.45,-.25),(.10,-1.5,.08),.06,.07),.12); d=smin(d,n,.13)
    return np.maximum(d,-1.5-p[...,1])
HL=lambda x: .665+.085*ss(.20,.46,x)-.62*ss(.54,.74,x)    # linia wlosow z zakolami
def headmask(p):
    q=mir(p); x,y,z=q[...,0],q[...,1],q[...,2]; w=noise(p*14)*.03+noise(p*31)*.018
    ln=-.46-.03*ss(.1,.3,x)+.08*ss(.36,.58,x)+.34*ss(.58,.70,x); up=-.350-.62*x*x; t=ss(.33,.43,x); ln=up*(1-t)+ln*t   # wasy przechodza w brode
    b=ss(.022,-.035,y+w-ln)*ss(-1.10,-.93,y+w)*ss(-.12,.02,z+w+.10*ss(-.5,-.9,y))
    u,l,_=lips(p); lp=ss(.012,-.004,np.minimum(u,l)); near=ss(.004,.022,np.minimum(u,l))
    soul=ss(.10,.17,x)*1.0+(1-ss(.10,.17,x))*np.maximum(ss(-.70,-.745,y),.65*ss(.075,.04,x)); b=np.where((y<-.57)&(z>.4)&(x<.2),b*soul,b)
    er=ell(q,(.81,-.03,-.10),(.10,.27,.19)); b=b*near*ss(-.005,.035,er)
    hl=np.where(z>.12,HL(x),-.0)+w
    side=ss(-.03,.03,y-hl)*ss(.33,.2,z-.5*ss(.3,.75,y)*1.6)*(1-ss(.13,.05,np.linalg.norm((q-A(.8,-.03,-.1))/A(.6,1.55,1.25),axis=-1)-.10))
    back=ss(-.62,-.45,y)*ss(-.22,-.34,z); s=np.maximum(side,back)*ss(-.02,.02,er)*ss(-.12,.22,y+.45*ss(0,-.5,z))
    s=np.maximum(s,ss(-.02,.05,y-hl)*(y>.4))
    cx=x-.30; br=ss(.032,.012,np.abs(y-(.250-.035*cx-.75*cx*cx+.018*(p[...,0]<0))+w*.25)-.018*(1-ss(.02,.22,cx)))*ss(.075,.19,x+w)*ss(.54,.45,x+w)*(z>.3)
    return [b,np.maximum(s,br),lp]

# ---------- cialo
Z0=-1.78
SH,EL,WR=(1.0,1.20,Z0),(1.49,.0,Z0+.08),(1.955,-.135,-.83)
def fold(p,f,sx=1): 
    a=noise(p*f+A(3,9,1)); return 1-np.abs(a)*2
def body(p):
    q=mir(p); x,y,z=q[...,0],q[...,1],q[...,2]
    t=ell(p,(0,.95,Z0),(1.02,.80,.56)); t=smin(t,ell(p,(0,.1,Z0+.04),(.93,1.05,.60)),.35); t=smin(t,ell(p,(0,-.45,Z0+.03),(.92,.62,.60)),.25)
    t=smin(t,ell(p,(0,1.50,Z0-.05),(.66,.32,.59)),.26); t=smin(t,cap(q,(.34,1.50,Z0-.02),(.92,1.28,Z0),.22,.31),.22)
    hem=ss(-.62,-.70,y); t=t+hem*.045-ss(.2,.0,np.abs(y+.50))*.03
    a=line(q,[SH,EL,WR],[.33,.275,.195],.10)
    # faldy: lokiec, pacha, dol
    el=np.linalg.norm(q-A(*EL),axis=-1); ax=A(*EL)-A(*SH); ax/=np.linalg.norm(ax); s=(q-A(*SH))@ax
    a=a-.034*np.exp(-(el/.42)**2)*np.sin(s*24+noise(q*2.2)*5)-.02*fold(q*A(1,2.4,1),1.5)*ss(1.5,.4,el)
    fa=A(*WR)-A(*EL); fa/=np.linalg.norm(fa); s2=(q-A(*EL))@fa; cl=np.linalg.norm(A(*WR)-A(*EL)); a=a-.026*np.sin(s2*21+noise(q*3)*3)*ss(cl-.75,cl-.35,s2)*ss(cl-.10,cl-.22,s2)
    cuff=ss(cl-.2,cl-.17,s2); a=a+.028*cuff
    pit=np.linalg.norm((q-A(.95,.72,Z0+.4))/A(1,1,1.2),axis=-1); dg=(q[...,0]*.75+q[...,1]*.65)
    t=t-.018*np.exp(-(pit/.55)**2)*np.sin(dg*17+noise(q*2)*4)-.013*fold(p*A(1,2.2,1)+A(0,.4*1,0),1.25)*ss(.9,.1,y)*ss(-.68,-.5,y)
    d=smin(t,a,.09)
    # kolnierzyk
    n=p-A(0,1.72,Z0+.03); n=n@rot(x=.16); r=np.hypot(n[...,0],n[...,2]*1.04); d=np.maximum(d,-(np.maximum(r-.47,-.35-n[...,1])))
    c=np.hypot((r-.505),np.maximum(np.abs(n[...,1]+.01)-.055,0))-.042; d=smin(d,c,.02)
    d=np.maximum(d,-.86-y+0*x); return np.maximum(d,(q-A(*WR))@fa-.02)
def bodymask(p):
    q=mir(p); fa=A(*WR)-A(*EL); fa/=np.linalg.norm(fa); s2=(q-A(*EL))@fa; cl=np.linalg.norm(A(*WR)-A(*EL))
    n=(p-A(0,1.72,Z0+.03))@rot(x=.16); r=np.hypot(n[...,0],n[...,2]*1.04)
    col=ss(.60,.565,r)*ss(-.10,-.07,n[...,1]); hem=ss(-.66,-.69,p[...,1])*(q[...,0]<1.2); cuff=ss(cl-.20,cl-.18,s2)
    rib=np.maximum(np.maximum(col,hem),cuff)
    f1=np.cross(fa,A(0,1,0)); f1/=np.linalg.norm(f1); f2=np.cross(fa,f1); w=q-A(*WR)
    ang=np.where(cuff>.1,np.arctan2(w@f1,w@f2),np.arctan2(p[...,0],p[...,2]-Z0)); return [rib,ang/(2*math.pi)+.5,cuff]
def hands(p):
    q=mir(p); d=cap(q,(1.88,-.13,-1.0),(2.17,-.135,-.42),.125,.145)
    d=smin(d,ell(q,(2.245,-.10,-.26),(.082,.135,.29),rot(z=.12)),.10)
    for k in range(4):
        z=.045-k*.142; r=[.066,.072,.071,.062][k]; o=[.05,0,0,.04][k]
        f=line(q,[(2.262,-.055,z-.03),(2.268,-.185,z),(2.165,-.272,z+.006),(1.98+o,-.262,z+.012),(1.84+o,-.195,z+.015)],[r*1.05,r*1.08,r*1.05,r*.98,r*.86],.03); d=smin(d,f,.022)
    t=line(q,[(2.225,-.06,-.46),(2.225,.055,-.29),(2.085,.092,-.15),(1.955,.062,-.07)],[.105,.088,.076,.066],.05); d=smin(d,t,.06)
    d=sub(d,ell(q,(1.975,.146,-.08),(.07,.03,.055),rot(y=.55,z=.20)),.012)   # paznokiec kciuka
    return d
def handmask(p):
    q=mir(p); return [ss(.012,.0,ell(q,(1.975,.132,-.08),(.07,.036,.055),rot(y=.55,z=.20))),0*p[...,0],0*p[...,0]]
def pants(p):
    q=mir(p); d=ell(p,(0,-.95,Z0+.03),(.87,.48,.56)); y=p[...,1]
    l=line(q,[(.44,-1.1,Z0+.03),(.47,-2.3,Z0+.07),(.50,-3.62,Z0-.02)],[.44,.335,.27],.12); d=smin(d,l,.10)
    d=d-.008*fold(q*A(1,1.4,1),1.5)*ss(-1.0,-1.6,y)-.022*np.sin(y*19+noise(q*2.4)*3)*ss(-3.15,-3.55,y)-.007*np.sin(y*13+noise(q*3)*3)*np.exp(-((y+2.35)/.3)**2)
    return np.maximum(d,-3.74-y)
def shoes(p):
    q=mir(p)@rot(y=-.0); a=cap(q,(.50,-3.70,Z0-.12),(.60,-3.80,Z0+.55),.25,.20); a=smin(a,cap(q,(.50,-3.5,Z0-.05),(.50,-3.7,Z0-.05),.235),.1)
    s=np.maximum(cap(q,(.50,-3.84,Z0-.12),(.61,-3.84,Z0+.56),.285,.255),np.abs(p[...,1]+3.90)-.075); return smin(np.maximum(a,-3.9-p[...,1]),s,.02)
z3=lambda p:[0*p[...,0]]*3

# ---------- kosmyki na gorze glowy
def locks():
    V,F,U=[],[],[]; rng=np.random.default_rng(11); n=0
    skull=lambda p: head(p)
    pts=[]
    for _ in range(9000):
        if len(pts)>=720: break
        x,z=rng.uniform(-.72,.72),rng.uniform(-.95,.80); 
        if (x/.76)**2+((z+.12)/.89)**2>.97: continue
        y=.30+.78*math.sqrt(1-(x/.77)**2-((z+.12)/.90)**2)
        ax=abs(x); hl=float(HL(np.float32(ax)))
        if z>.1 and y<hl+.035: continue
        if y<.60: continue
        if any((x-a)**2+(y-b)**2+(z-c)**2<.036**2 for a,b,c in pts): continue
        pts.append((x,y,z))
    for x,y,z in pts:
        nrm=A(x/.77**2,(y-.30)/.78**2,(z+.12)/.90**2); nrm/=np.linalg.norm(nrm)
        front=float(ss(-.55,.55,np.float32(z))); fl=noise(np.array([[x*3.1+5,y*3+2,z*3.1+9],[x*3.1+15,y*3+7,z*3.1+3]],np.float32)); edge=float(ss(.60,.86,np.float32(y)))
        L=(.17+.25*front)*(.42+.58*edge)*rng.uniform(.75,1.3)*(1+.25*fl[1])
        dr=nrm*.50+A(.30+.18*x+.55*fl[0],.62*front+.08,.30*front-.55*(1-front)+.35*fl[1])+A(*rng.normal(0,.10,3)); dr/=np.linalg.norm(dr)
        bend=A(.55+.4*fl[0]+rng.normal(0,.15),-.25-.30*(1-front),-.18*front-.35*(1-front)+rng.normal(0,.15))
        sd=np.cross(dr,nrm+A(.01,.02,.3)); sd/=np.linalg.norm(sd)+1e-6; w=rng.uniform(.026,.050)*(.75+.25*edge); th=w*.6; S,K=6,5; tone=rng.uniform(0,1)
        base=A(x,y,z)-nrm*.05
        for i in range(S+1):
            t=i/S; c=base+dr*L*t+bend*L*.42*t*t; tg=dr+bend*.84*t; tg/=np.linalg.norm(tg); s1=sd-tg*(sd@tg); s1/=np.linalg.norm(s1); s2=np.cross(tg,s1); g=(1-t**1.7)*(1+.5*t)
            for k in range(K):
                a=k/K*2*math.pi; v=c+s1*math.cos(a)*w*g+s2*math.sin(a)*th*g; V.append((v[0],-v[2],v[1])); U.append((t,tone,k/K,.35+.65*t))
        for i in range(S):
            for k in range(K): a=n+i*K+k; b=n+i*K+(k+1)%K; F+= [(a,b,b+K),(a,b+K,a+K)]
        n+=(S+1)*K
    me=bpy.data.meshes.new('wlosy'); me.from_pydata([tuple(map(float,v)) for v in V],[],F); me.update(); me.shade_smooth()
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('wlosy',me); sc.collection.objects.link(o); U=np.array(U); uvs(me,[U[:,i] for i in range(4)]); print('LOG wlosy',len(F),round(time.time()-T0,1))
if WHAT=='glowa': lips(A(0,0,0)); mesh('glowa',head,(-1.0,-1.80,-1.12),(1.0,1.16,1.12),.0135,46000,headmask)
elif WHAT=='wlosy': locks()
else:
    mesh('sweter',body,(-2.45,-.95,-2.55),(2.45,1.95,-.45),.024,34000,bodymask); mesh('dlonie',hands,(-2.45,-.42,-1.05),(2.45,.28,.20),.0125,13000,handmask)
    mesh('spodnie',pants,(-1.05,-3.80,-2.5),(1.05,-.40,-1.0),.035,7000,z3); mesh('buty',shoes,(-1.0,-4.05,-2.4),(1.0,-3.2,-.8),.028,4000,z3)
for o in sc.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT,use_selection=True,export_materials='NONE',export_texcoords=True,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=8,export_draco_position_quantization=14,export_draco_normal_quantization=9,export_draco_texcoord_quantization=9,export_yup=True)
print('LOG zapis',round(time.time()-T0,1)); sys.stdout.flush(); os._exit(0)
