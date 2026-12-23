import bpy, bmesh, math, random, os, sys, json
from mathutils import Vector, Matrix, Euler
HERE=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def srgb(h):
    c=[(h>>s&255)/255 for s in(16,8,0)]; return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def mat(name,col=0x151617,rough=.45,metal=0,coat=0,trans=0,ior=1.45,emit=None,es=0,grain=0,gs=900,sheen=0,alpha=1):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=srgb(col); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.08
    I['Transmission Weight'].default_value=trans; I['IOR'].default_value=ior; I['Sheen Weight'].default_value=sheen; I['Alpha'].default_value=alpha
    if emit is not None: I['Emission Color'].default_value=srgb(emit); I['Emission Strength'].default_value=es
    if grain:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=gs/100; t.inputs['Detail'].default_value=3; c=n.new('ShaderNodeTexCoord'); l.new(c.outputs['Object'],t.inputs['Vector'])
        u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=grain; u.inputs['Distance'].default_value=.01; l.new(t.outputs['Fac'],u.inputs['Height']); l.new(u.outputs['Normal'],I['Normal'])
    return m
def imgmat(name,path,mask=None,rough=.38,emit=0,coat=.3):
    m=mat(name,rough=rough,coat=coat); n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path); l.new(t.outputs['Color'],b.inputs['Base Color'])
    if emit: l.new(t.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emit
    else:
        u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.35; u.inputs['Distance'].default_value=.006; l.new(t.outputs['Color'],u.inputs['Height']); l.new(u.outputs['Normal'],b.inputs['Normal'])
    if mask:
        k=n.new('ShaderNodeTexImage'); k.image=bpy.data.images.load(mask); k.image.colorspace_settings.name='Non-Color'; l.new(k.outputs['Color'],b.inputs['Metallic'])
    return m
M=dict(shell=mat('shell',0x202225,.46,grain=.35,gs=5000), shell2=mat('shell2',0x2a2c30,.5,grain=.3,gs=5000), alu=mat('alu',0xb9bcc0,.3,1,grain=.12,gs=6000), dalu=mat('dalu',0x55585d,.32,1,grain=.12,gs=6000), steel=mat('steel',0xd4d6d8,.2,1), brass=mat('brass',0xd9b063,.26,1),
  gold=mat('gold',0xe8bd6a,.22,1), chip=mat('chip',0x0b0b0c,.5,grain=.15,gs=6000), rubber=mat('rubber',0x0c0c0d,.8), ink=mat('ink',0xb9bcbb,.6), solder=mat('solder',0xc6c9cb,.28,1), cap=mat('cap',0xa9825c,.5), res=mat('res',0x101011,.4), white=mat('white',0xdcdcd8,.5),
  glass=mat('glass',0xffffff,.0,trans=1,ior=1.5), dark=mat('dark',0x020203,.08,coat=1), tape=mat('tape',0xd69a2c,.35,coat=.4), foil=mat('foil',0xb4b7bb,.32,1,grain=.5,gs=300), flex=mat('flex',0x8a5a1d,.35,coat=.6), green=mat('green',0x0a2a18,.4,emit=0xf4f7ff,es=9), copper=mat('copper',0xc77b4b,.28,1), sili=mat('sili',0xcfd3d6,.35,trans=.55,ior=1.4), wred=mat('wred',0x8c1a14,.45), wblk=mat('wblk',0x0b0b0c,.45))
def obj(name,me,m,parent=None,loc=(0,0,0),rot=(0,0,0),smooth=True,bevel=0,seg=3):
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.parent=parent
    if m: 
        me.materials.clear(); me.materials.append(M[m] if isinstance(m,str) else m)
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(40); b.harden_normals=False
    if smooth: me.shade_smooth() if bevel else me.shade_auto_smooth(angle=math.radians(35)) if hasattr(me,'shade_auto_smooth') else me.shade_smooth()
    return o
def empty(name,parent=None,loc=(0,0,0)):
    o=bpy.data.objects.new(name,None); sc.collection.objects.link(o); o.location=loc; o.parent=parent; return o
def outline(w,d,r,n=10):
    p=[]; r=min(r,w/2-1e-4,d/2-1e-4)
    for k,(cx,cy) in enumerate([(w/2-r,d/2-r),(-w/2+r,d/2-r),(-w/2+r,-d/2+r),(w/2-r,-d/2+r)]):
        for i in range(n+1): a=(k+i/n)*math.pi/2; p.append((cx+math.cos(a)*r,cy+math.sin(a)*r))
    return p
def circ(r,n=64): return [(math.cos(i/n*2*math.pi)*r,math.sin(i/n*2*math.pi)*r) for i in range(n)]
def prism(pts,h,z=0,uvsize=None,name='p'):
    n=len(pts); V=[(x,y,z) for x,y in pts]+[(x,y,z+h) for x,y in pts]; F=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.update()
    if uvsize:
        u=me.uv_layers.new(); w,d=uvsize
        for L in me.loops: v=me.vertices[L.vertex_index].co; u.data[L.index].uv=(v.x/w+.5,v.y/d+.5)
    return me
def rbox(w,d,h,m,parent,loc=(0,0,0),r=.05,b=.03,rot=(0,0,0),uv=False,name='box',seg=3): return obj(name,prism(outline(w,d,r),h,-h/2,(w,d) if uv else None),m,parent,loc,rot,bevel=b,seg=seg)
def cyl(r,h,m,parent,loc=(0,0,0),b=.02,rot=(0,0,0),n=64,name='cyl',uv=False): return obj(name,prism(circ(r,n),h,-h/2,(2*r,2*r) if uv else None),m,parent,loc,rot,bevel=b)
def lathe(prof,m,parent,loc=(0,0,0),n=96,name='lathe',close=False,rot=(0,0,0),auto=35):
    V=[];F=[];k=len(prof)
    for i in range(n):
        a=i/n*2*math.pi
        for r,z in prof: V.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        for j in range(k if close else k-1): a=i*k+j; b=i*k+(j+1)%k; c=((i+1)%n)*k+(j+1)%k; d=((i+1)%n)*k+j; F.append((a,d,c,b))
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=obj(name,me,m,parent,loc,rot,smooth=False); me.shade_smooth()
    for e in me.edges: pass
    s=o.modifiers.new('es','EDGE_SPLIT'); s.split_angle=math.radians(auto); return o
def ring(R,r,h,m,parent,loc=(0,0,0),b=.03,n=96,rot=(0,0,0)): return lathe([(r+b,-h/2),(R-b,-h/2),(R,-h/2+b),(R,h/2-b),(R-b,h/2),(r+b,h/2),(r,h/2-b),(r,-h/2+b)],m,parent,loc,n,'ring',True,rot,60)
def cut(o,cutters):
    for c in cutters:
        c.hide_render=True; c.display_type='WIRE'; m=o.modifiers.new('c','BOOLEAN'); m.object=c; m.operation='DIFFERENCE'; m.solver='EXACT'
    bs=[m.name for m in o.modifiers if m.type=='BEVEL']
    for b in bs: o.modifiers.move(o.modifiers.find(b),len(o.modifiers)-1)
def screw(parent,loc,L=1.0,R=.13,m='steel'):
    g=empty('screw',parent,loc); lathe([(0,.02),(.09,.02),(.09,.10),(.2,.17),(.255,.13),(.255,.02),(.13,0)],m,g,n=6 if 0 else 48)
    cyl(.095,.12,'dark',g,(0,0,.12),b=0,n=6); V=[];F=[];N=28;K=int(L/.012); p=.085
    for i in range(K+1):
        z=-i*L/K; tp=min(1,(K-i)/(K*.18)+.15)
        for j in range(N): f=((z/p)-j/N)%1; r=(R-.035+.045*(1-abs(2*f-1)))*tp; a=j/N*2*math.pi; V.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(K):
        for j in range(N): F.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j))
    me=bpy.data.meshes.new('thr'); me.from_pydata(V,[],F); me.update(); o=obj('thr',me,m,g,smooth=False); me.shade_smooth(); return g
FONT=None
def text(s,size,parent,loc,m='ink',rot=(0,0,0),align='CENTER'):
    global FONT
    if FONT is None: FONT=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial.ttf')
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=size; c.font=FONT; c.align_x=align; c.align_y='CENTER'; c.extrude=.002; o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); o.parent=parent; o.location=loc; o.rotation_euler=rot; c.materials.append(M[m]); return o
_ic={}
def inst(key,make,parent,loc,rz=0):   # ta sama siatka w wielu kopiach
    if key not in _ic:
        g=make(); _ic[key]=[(o.data,o.location.copy(),o.rotation_euler.copy(),[(m.width,m.segments) for m in o.modifiers if m.type=='BEVEL']) for o in g.children]; [bpy.data.objects.remove(o) for o in list(g.children)]; bpy.data.objects.remove(g)
    e=empty('i',parent,loc); e.rotation_euler=(0,0,rz)
    for d,l,r,bv in _ic[key]:
        o=bpy.data.objects.new('i',d); sc.collection.objects.link(o); o.parent=e; o.location=l; o.rotation_euler=r
        for w,s in bv: b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=2; b.limit_method='ANGLE'
def mk_cap(m,w,d,h):
    def f():
        g=empty('g'); rbox(w*.56,d,h,m,g,(0,0,h/2),.01,.008); 
        for s in(-1,1): rbox(w*.24,d*1.02,h*1.03,'solder',g,(s*w*.38,0,h/2),.01,.008)
        return g
    return f
def ic(parent,loc,w,d,h=.12,pins=0,label=None,m='chip',rz=0,sides=2,ls=.16):
    g=empty('ic',parent,loc); g.rotation_euler=(0,0,rz); rbox(w,d,h,m,g,(0,0,h/2+.03),.02,.018)
    if pins:
        def pin():
            q=empty('g'); rbox(.10,.035,.02,'solder',q,(.03,0,.02),.004,.003); rbox(.03,.035,.07,'solder',q,(-.01,0,.05),.004,.003); return q
        for s in(0,1):
            for i in range(pins): y=(i-(pins-1)/2)*(d*.9/pins); inst('pin',pin,g,((w/2+.02)*(1 if s==0 else -1),y,0),0 if s==0 else math.pi)
        if sides==4:
            for s in(0,1):
                for i in range(int(pins*w/d)): k=int(pins*w/d); x=(i-(k-1)/2)*(w*.9/k); inst('pin',pin,g,(x,(d/2+.02)*(1 if s==0 else -1),0),math.pi/2*(1 if s==0 else -1))
    if label:
        L=label.split('|')
        for i,t in enumerate(L): text(t,ls*(1 if i==0 else .62),g,(0,(.0 if len(L)==1 else .12)-i*ls*1.05,h+.034))
    cyl(.025,.004,'ink',g,(-w/2+.09,d/2-.09,h+.031),b=0,n=16); return g
def smd(parent,w,d,z,n,seed,avoid=(),round_=0):
    rn=random.Random(seed); busy=[(x-a/2-.04,x+a/2+.04,y-b/2-.04,y+b/2+.04) for x,y,a,b in avoid]; k=t=0
    kinds=[('c1',mk_cap('cap',.17,.09,.09),.17,.09),('c2',mk_cap('cap',.27,.15,.14),.27,.15),('r1',mk_cap('res',.17,.09,.05),.17,.09),('r2',mk_cap('res',.26,.14,.06),.26,.14)]
    while k<n and t<n*30:
        t+=1; key,mk,a,b=rn.choice(kinds); cnt=rn.choice([1,1,2,3,4]); r=rn.random()<.5; x,y=rn.uniform(-w/2+.2,w/2-.2),rn.uniform(-d/2+.2,d/2-.2)
        A,B=(b,a) if r else (a,b); st=(A if r else B)+.06
        for i in range(cnt):
            px,py=(x+i*st,y) if r else (x,y+i*st); q=(px-A/2-.015,px+A/2+.015,py-B/2-.015,py+B/2+.015)
            if q[0]<-w/2+.08 or q[1]>w/2-.08 or q[2]<-d/2+.08 or q[3]>d/2-.08 or (round_ and math.hypot(px,py)>round_-.2) or any(q[0]<c[1] and q[1]>c[0] and q[2]<c[3] and q[3]>c[2] for c in busy): break
            busy.append(q); inst(key,mk,parent,(px,py,z),math.pi/2 if r else 0); k+=1
def pcb(name,w,d,parent,tex,r=.3,holes=(),hr=.14,round_=False,h=.16):
    m=imgmat('pcb_'+tex,f'{HERE}/tex/{tex}.png',f'{HERE}/tex/{tex}_m.png'); o=(cyl(w/2,h,m,parent,b=.012,n=128,uv=True,name=name) if round_ else rbox(w,d,h,m,parent,(0,0,0),r,.012,uv=True,name=name))
    cs=[]
    for x,y in holes:
        ring(hr+.11,hr,h+.012,'gold',parent,(x,y,0),b=.004,n=40); cs.append(cyl(hr+.01,1,None,parent,(x,y,0),b=0,n=32))
    if cs: cut(o,cs)
    return o
def wire(pts,r,m,parent,cyc=False):
    c=bpy.data.curves.new('w','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=4
    for p,q in zip(s.points,pts): p.co=(*q,1)
    o=bpy.data.objects.new('w',c); sc.collection.objects.link(o); o.parent=parent; c.materials.append(M[m]); return o
def area(loc,target,size,power,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=col
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def studio(H=22,elev=.42,lens=85,shift=(0,0),lean=.30,W=None):
    """wspolna scena: os urzadzenia lekko pochylona, swiatlo zza plecow, ciemny front"""
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.52,.56,1); w.node_tree.nodes['Background'].inputs[1].default_value=.32
    c=bpy.data.cameras.new('c'); c.lens=lens; c.sensor_width=36; c.sensor_fit='VERTICAL'; c.sensor_height=36; co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co
    D=H/36*lens; co.location=(0,-D*math.cos(elev),D*math.sin(elev)); co.rotation_euler=(math.pi/2-elev,0,0); c.shift_x,c.shift_y=shift
    k=H/22
    area((-13*k,10*k,17*k),(0,0,0),11*k,12500*k*k,(1,.98,.95)); area((16*k,7*k,5*k),(0,0,0),5*k,7500*k*k,(.86,.92,1),16*k); area((-15*k,-8*k,3*k),(0,0,0),4*k,3000*k*k,(.9,.95,1),15*k); area((3*k,-16*k,15*k),(0,0,0),12*k,5200*k*k)
    rootT=empty('tilt'); rootT.rotation_euler=(0,lean,0); return rootT,co
def smooth(t): t=max(0,min(1,t)); return t*t*t*(t*(6*t-15)+10)
def render(anim,out,a,b,size,samples,step=1,labels=None,cam=None):
    sc.render.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
    for d in p.devices: d.use=d.type!='CPU'
    y=sc.cycles; y.device='GPU'; y.samples=samples; y.use_adaptive_sampling=True; y.adaptive_threshold=.03; y.use_denoising=True; y.denoiser='OPENIMAGEDENOISE'; y.max_bounces=8; y.transmission_bounces=8; y.glossy_bounces=4; y.diffuse_bounces=2; y.caustics_reflective=y.caustics_refractive=False
    r=sc.render; r.film_transparent=True; r.resolution_x,r.resolution_y=size; r.resolution_percentage=100; r.use_persistent_data=True; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
    b_=os.environ.get('BORDER')
    if b_:                     # wycinek kadru w pelnej rozdzielczosci: x0,y0,x1,y1 od lewej/gory
        x0,y0,x1,y1=map(float,b_.split(',')); r.use_border=r.use_crop_to_border=True; r.border_min_x=x0; r.border_max_x=x1; r.border_min_y=1-y1; r.border_max_y=1-y0
    from bpy_extras.object_utils import world_to_camera_view
    import time; J={}
    for f in range(a,b+1,step):
        anim(f); bpy.context.view_layer.update(); t=time.time(); r.filepath=f'{out}_{f:03d}.png'
        if labels: J[f]={k:[round(v,4) for v in (lambda q:(q.x,1-q.y))(world_to_camera_view(sc,cam,o.matrix_world@Vector(p)))] for k,(o,p) in labels.items()}
        if not os.environ.get('DRY'): bpy.ops.render.render(write_still=True); print('LOG',f,round(time.time()-t,1),flush=True)
    if labels: json.dump(J,open(out+'.json','w'))
