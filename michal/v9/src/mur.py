"""v9: sciana w ukladzie logo StableTech. Uzycie: blender -b --python mur.py -- <tryb> <out> <start> <koniec> <w> <h> <probki> [krok]
tryb: kamera|sklep|teren|glos (sekwencje modulu), hole:<modul> (sciana bez modulu), proces, kontakt.  env: M=1 uklad pionowy na telefon, N=liczba klatek"""
import sys; sys.path.insert(0,'.'); from lib import *
import numpy as np
ARG=sys.argv[sys.argv.index('--')+1:]; TRYB=ARG[0]; MOB=os.environ.get('M')=='1'; N=int(os.environ.get('N',32)); W,D,T=9.75,4.25,5.0
src=lambda f,a,b: (lambda s: s[s.index(a):s.index(b)])(open(HERE+'/'+f).read())
M['acc']=acc=mat('acc',0xab4a2b,.42,coat=.2); M['szk']=mat('szk',0x8a3a20,.5)
def glina():                   # wypalana glina: plamy koloru, drobne ziarno i pory
    m=mat('glina',0x7d3a22,.93); n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Specular IOR Level'].default_value=.25
    co=n.new('ShaderNodeTexCoord'); oi=n.new('ShaderNodeObjectInfo'); ad=n.new('ShaderNodeVectorMath'); ad.operation='ADD'; sk=n.new('ShaderNodeVectorMath'); sk.operation='SCALE'; sk.inputs[3].default_value=37; cb=n.new('ShaderNodeCombineXYZ'); [l.new(oi.outputs['Random'],cb.inputs[q]) for q in range(3)]; l.new(cb.outputs[0],sk.inputs[0]); l.new(co.outputs['Object'],ad.inputs[0]); l.new(sk.outputs[0],ad.inputs[1])
    def noi(sc,det,rg=.6): t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=sc; t.inputs['Detail'].default_value=det; t.inputs['Roughness'].default_value=rg; l.new(ad.outputs[0],t.inputs['Vector']); return t
    a=noi(3.2,9,.72); cr=n.new('ShaderNodeValToRGB'); e=cr.color_ramp; e.elements[0].position=.30; e.elements[0].color=srgb(0x733322); e.elements[1].position=.72; e.elements[1].color=srgb(0x93482f); l.new(a.outputs['Fac'],cr.inputs[0])
    hv=n.new('ShaderNodeHueSaturation'); mr=n.new('ShaderNodeMapRange'); mr.inputs[3].default_value=.76; mr.inputs[4].default_value=1.02; l.new(oi.outputs['Random'],mr.inputs[0]); l.new(mr.outputs[0],hv.inputs['Value']); l.new(cr.outputs[0],hv.inputs['Color'])
    v=n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=3.4; l.new(ad.outputs[0],v.inputs['Vector']); pr=n.new('ShaderNodeMapRange'); pr.inputs[1].default_value=.03; pr.inputs[2].default_value=.13; l.new(v.outputs['Distance'],pr.inputs[0])
    mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=srgb(0x4a1f12); l.new(pr.outputs[0],mx.inputs[0]); l.new(hv.outputs[0],mx.inputs[7]); l.new(mx.outputs[2],b.inputs['Base Color'])
    g=noi(24,8,.8); mt=n.new('ShaderNodeMath'); mt.operation='MULTIPLY_ADD'; mt.inputs[1].default_value=.55; l.new(g.outputs['Fac'],mt.inputs[0]); l.new(pr.outputs[0],mt.inputs[2]); u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.8; u.inputs['Distance'].default_value=.06; l.new(mt.outputs[0],u.inputs['Height']); l.new(u.outputs[0],b.inputs['Normal']); return m
clay=glina()
def TX(name,e=2.3,r=.45):
    m=imgmat(name,f'{HERE}/tex/{name}.png',rough=r,emit=e,coat=0); b=m.node_tree.nodes['Principled BSDF']; k=m.node_tree.links; k.remove(b.inputs['Base Color'].links[0]); b.inputs['Base Color'].default_value=(.015,.015,.015,1); b.inputs['Specular IOR Level'].default_value=.12
    q=m.node_tree.nodes; z=b.inputs['Emission Color'].links[0].from_socket; h=q.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=1.35; g=q.new('ShaderNodeGamma'); g.inputs[1].default_value=1.22; k.new(z,h.inputs['Color']); k.new(h.outputs[0],g.inputs[0]); k.new(g.outputs[0],b.inputs['Emission Color']); return m
# ------------------------------------------------ uklad z logo: (x, szerokosc, rzad, modul)
LOGO=[(3,5.5,0,None),(9.5,9,0,'teren'),(19.5,5.5,0,None),(3,9,1,'sklep'),(13,5.5,1,None),(19.5,5.5,1,None),(3,5.5,2,None),(9.5,5.5,2,None),(16,9,2,'kamera'),(3,9,3,'glos'),(13,5.5,3,None),(3,5.5,4,'szkic')]
root=empty('root'); CEGLY=[]; MOD={}; L={}
def rama(w,d,m,g,r=.04):      # szkic cegly: same krawedzie
    p=outline(w-.1,d-.1,.4,6)
    for z in(-.05,-T+.05): wire([(x,y,z) for x,y in p+p[:3]],r,m,g)
    for sx in(-1,1):
        for sy in(-1,1): wire([(sx*(w/2-.17),sy*(d/2-.17),-.05),(sx*(w/2-.17),sy*(d/2-.17),-T/2),(sx*(w/2-.17),sy*(d/2-.17),-T+.05)],r,m,g)
def cegla(w,g): return obj('cegla',prism(outline(w,D,.16,8),T,-T),clay,g,bevel=.075,seg=3)
for i,(x,w,r,m) in enumerate(LOGO):
    w0=w; w+=.75 if m in('kamera','sklep','teren','glos') else .88; e=empty(f'c{i}',root,(x+w0/2-14,0,D/2+r*(D+.16))); g=empty('os',e); g.rotation_euler=(math.pi/2,0,0); CEGLY.append((e,g,w,r,m))
    if m is None: cegla(w,g)
    elif m=='szkic': 
        if TRYB not in('proces','kontakt'): rama(w,D,'szk',g,.05)
        else: cegla(w,g)
    else: MOD[m]=(e,g); L[m]={}
def warstwy(k,*nm):
    for q in nm: L[k][q]=empty(q,MOD[k][1])
    return L[k]
def korpus(g,hole=None):       # tyl modulu
    o=obj('korpus',prism(outline(W,D,.42,12),T-1.02,-T),'shell',g,bevel=.10,seg=3); cut(o,[rbox(W-.5,D-.5,2*(T-1.02)-.7,None,g,(0,0,-1.02),.25,0)])
    for i in range(7): rbox(.09,.9,.03,'dark',g,(-3+i*.3,-D/2-.0,-3.6),.03,0,rot=(math.pi/2,0,0))
    for x in(-W/2+.45,W/2-.45):
        for y in(-D/2+.45,D/2-.45): ring(.17,.07,.7,'brass',g,(x,y,-1.4),b=.015,n=32)
def czolo(g,cs): o=obj('czolo',prism(outline(W,D,.42,12),1.0,-1.0),'shell',g,bevel=.13,seg=4); cut(o,cs); return o
def skala(k,nm,s,x=0,y=0,z=0,rz=0): e=empty('s',L[k][nm],(x,y,z)); e.scale=(s,s,s); e.rotation_euler=(0,0,rz); return e
# ------------------------------------------------ modul 1: kamera
k='kamera'; warstwy(k,'pierscien','czolo','tubus','s3','s2','s1','matryca','hat','chlod','rpi','korpus'); g=L[k]['czolo']; XL=-2.35
czolo(g,[cyl(1.62,8,None,g,(XL,0,0),b=0,n=96)]+[rbox(.15,2.1,3,None,g,(1.2+i*.32,.35,0),.07,0) for i in range(9)])
text('StableTech',.36,g,(4.2,-1.45,.004),'ink',align='RIGHT'); cyl(.09,.05,'green',g,(4.15,1.5,0),b=.015,n=24); ring(1.80,1.60,.22,'dalu',g,(XL,0,.02),b=.05); korpus(L[k]['korpus'])
if TRYB in('kamera',) or os.environ.get('ALL'):
    _L=L; 
    LL={q:skala(k,b,s,x,y,z) for q,b,s,x,y,z in(('rpi','rpi',.64,.55,0,0),('radiator','chlod',.64,.55,0,0),('hat','hat',.64,.2,0,0),('matryca','matryca',.80,XL,0,0),('lens1','s1',.80,XL,0,0),('lens2','s2',.80,XL,0,0),('lens3','s3',.80,XL,0,0),('tubus','tubus',.80,XL,0,0))}
    ns=dict(globals()); ns['L']=LL; ns['HX']=[(-3.9,-2.45),(-3.9,2.45),(1.9,-2.45),(1.9,2.45)]; exec(src('zr_kamera.py','# ---- Raspberry Pi 5','# ---- gora obudowy'),ns)
else:                          # zlozony modul: wystarczy obiektyw
    e=skala(k,'tubus',.8,XL); ns=dict(globals()); LL={q:e for q in('tubus',)}; s=src('zr_kamera.py','g=L[\'tubus\']','# ---- gora obudowy'); ns['L']=LL; exec(s,ns); cyl(1.38,.1,'dark',e,(0,0,.1),b=.0,n=64)
e=skala(k,'pierscien',.80,XL); lathe([(1.42,-.25),(1.86,-.25),(1.9,-.2),(1.9,.30),(1.82,.36),(1.70,.36),(1.45,-.05)],'dalu',e,close=True,auto=40); fr=skala(k,'tubus',.8,XL); lathe([(0,.95),(.5,.90),(1.0,.72),(1.36,.42),(1.36,.36),(0,.36)],'glass',fr,n=96)
# ------------------------------------------------ modul 2: strona z platnoscia
k='sklep'; warstwy(k,'czolo','forma','strona','kod','operator','lista','korpus'); g=L[k]['czolo']
czolo(g,[rbox(9.0,3.02,6,None,g,(0,-.36,0),.18,0)])
for i,m in enumerate((acc,'brass','alu')): cyl(.13,.06,m,g,(-4.2+i*.42,1.62,.0),b=.02,n=32)
rbox(5.0,.5,.04,TX('m_adres',1.2),g,(.1,1.62,.0),.2,.01,uv=True); [rbox(.32,.04,.03,'alu',g,(4.2,1.62+j*.12,.0),.015,.005) for j in(-1,0,1)]
g=L[k]['strona']; rbox(9.3,3.3,.16,'dalu',g,(0,-.56,-.05),.15,.03); rbox(9.2,3.23,.05,TX('m_strona'),g,(0,-.56,.05),.12,.01,uv=True)
g=L[k]['forma']; rbox(3.5,2.8,.18,'dalu',g,(2.6,-.52,-.03),.18,.04); rbox(3.4,2.72,.05,TX('m_forma'),g,(2.6,-.52,.07),.14,.01,uv=True); rbox(2.96,.56,.14,TX('m_przycisk',1.5),g,(2.6,-1.43,.14),.1,.03,uv=True)
g=L[k]['kod']; rbox(9.1,3.7,.18,'dalu',g,(0,0,-.05),.22,.04); rbox(8.95,3.58,.05,TX('m_kod',1.35),g,(0,0,.05),.18,.01,uv=True)
g=L[k]['operator']; o=rbox(9.1,3.7,.3,'shell2',g,(0,0,0),.25,.04); cut(o,[rbox(2.8,3.2,1,None,g,(x,0,.55),.18,0) for x in(-2.95,0,2.95)])
for x,nn in((-2.95,'Stripe'),(0,'PayU'),(2.95,'Przelewy24')):
    rbox(2.65,3.05,.36,'alu',g,(x,0,.25),.16,.05); rbox(2.3,1.05,.02,'dark',g,(x,-.7,.436),.1,.004); text(nn,.40 if len(nn)>8 else .5,g,(x,-.7,.45),'white')
    [rbox(1.9,.055,.03,'dalu',g,(x,.95-j*.2,.43),.02,.006) for j in range(4)]; [rbox(.13,.22,.05,'gold',g,(x-.9+j*.257,1.3,.42),.02,.006) for j in range(8)]
g=L[k]['lista']; rbox(9.1,3.65,.16,'dalu',g,(0,0,-.05),.2,.03); rbox(8.95,3.5,.05,TX('m_lista'),g,(0,0,.05),.16,.01,uv=True); korpus(L[k]['korpus'])
# ------------------------------------------------ modul 3: gablota ze skanem zamku
k='teren'; warstwy(k,'czolo','tekstura','siatka','punkty','korpus'); g=L[k]['czolo']; czolo(g,[rbox(8.95,3.4,6,None,g,(0,0,0),.22,0)]); rbox(9.1,3.55,.07,'glass',g,(0,0,-.5),.2,.0) if 0 else None; M['led']=mat('led',0xffffff,.4,emit=0xfff4e2,es=float(os.environ.get('LED',16))); rbox(8.2,.10,.34,'led',g,(0,1.74,-.75),.03,.01); korpus(L[k]['korpus'])
bpy.ops.import_scene.gltf(filepath=HERE+'/zamek.glb'); ms=[o for o in bpy.context.selected_objects if o.type=='MESH']; [bpy.data.objects.remove(o) for o in ms if not o.data.uv_layers]; ms=[o for o in sc.objects if o.type=='MESH' and o.parent is None]
bpy.context.view_layer.update(); A=np.array([o.matrix_world@Vector(v.co) for o in ms for v in o.data.vertices]); lo,hi=A.min(0),A.max(0); c=(lo+hi)/2; KZ=float(os.environ.get('KZ',8.0)); kz=KZ/max((hi-lo)[:2]); CX,CY=float(os.environ.get('CX',.35)),float(os.environ.get('CY',-1.55)); BX,BY=4.42,1.95
TT=Matrix.Scale(kz,4)@Matrix.Translation(-Vector((c[0],c[1],lo[2]))); PIV=(0,-1.72,-2.9)
def teren_os(nm): e=empty('t',L['teren'][nm],PIV); e.rotation_euler=(-math.pi/2,0,0); return e
def przytnij(me):
    bm=bmesh.new(); bm.from_mesh(me)
    for co,no in(((BX,0,0),(1,0,0)),((-BX,0,0),(-1,0,0)),((0,BY,0),(0,1,0)),((0,-BY,0),(0,-1,0)),((0,0,1.2),(0,0,-1))): bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no,clear_outer=True)
    bm.to_mesh(me); bm.free(); me.update()
te=teren_os('tekstura'); zm=mat('zdj',0xffffff,.92); zn=zm.node_tree.nodes; zt=zn.new('ShaderNodeTexImage'); zt.image=bpy.data.images.load(HERE+'/tex/zamek.png'); gm=zn.new('ShaderNodeGamma'); gm.inputs[1].default_value=1.12; zm.node_tree.links.new(zt.outputs[0],gm.inputs[0]); zm.node_tree.links.new(gm.outputs[0],zn['Principled BSDF'].inputs['Base Color'])
for o in ms:
    o.data.transform(Matrix.Translation((CX,CY,0))@TT@o.matrix_world); przytnij(o.data); o.parent=te; o.matrix_basis=Matrix(); o.matrix_parent_inverse=Matrix(); o.data.materials.clear(); o.data.materials.append(zm)
Zmin=1.2; Zmax=max(v.co.z for o in ms for v in o.data.vertices); print('LOG teren z',round(Zmin,2),round(Zmax,2))
for o in ms: o.location.z=-Zmin
def cokol(e,m='shell2'): rbox(2*BX,2*BY,.12,m,e,(0,0,-.03),.02,.01)
cokol(te)
if TRYB=='teren' or os.environ.get('ALL'):
    bm=bmesh.new()
    for o in ms: bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); base=bpy.data.meshes.new('base'); bm.to_mesh(base); bm.free(); s=teren_os('siatka'); cokol(s)
    wo=obj('drut',base.copy(),mat('drut',0xe2e5e8,.4,.5),s,loc=(0,0,-Zmin+.02),smooth=False); d=wo.modifiers.new('d','DECIMATE'); d.ratio=min(1,5200/len(base.polygons)); q=wo.modifiers.new('w','WIREFRAME'); q.thickness=.016; q.use_even_offset=False
    fo=obj('wyp',base.copy(),mat('wyp',0x2b2e33,.75),s,loc=(0,0,-Zmin),smooth=False); d2=fo.modifiers.new('d','DECIMATE'); d2.ratio=d.ratio
    rn=np.random.default_rng(4); P=[];C=[]; img=zt.image; IW,IH=img.size; px=np.empty(IW*IH*4,np.float32); img.pixels.foreach_get(px); px=px.reshape(IH,IW,4)
    for o in ms:
        me=o.data; me.calc_loop_triangles(); tv=np.array([t.vertices[:] for t in me.loop_triangles]); tl=np.array([t.loops[:] for t in me.loop_triangles]); V=np.array([v.co[:] for v in me.vertices]); uv=np.empty(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',uv); uv=uv.reshape(-1,2)
        a,b,c3=(V[tv[:,i]] for i in range(3)); ar=np.linalg.norm(np.cross(b-a,c3-a),axis=1); m=int(230000/len(ms)); t=rn.choice(len(tv),m,p=ar/ar.sum()); r1=np.sqrt(rn.random(m)); r2=rn.random(m); bc=np.stack([1-r1,r1*(1-r2),r1*r2],1); P.append((V[tv[t]]*bc[...,None]).sum(1)); q=(uv[tl[t]]*bc[...,None]).sum(1); C.append(px[(q[:,1]%1*(IH-1)).astype(int),(q[:,0]%1*(IW-1)).astype(int),:3])
    P=np.concatenate(P); C=np.concatenate(C); pc=bpy.data.meshes.new('pc'); pc.vertices.add(len(P)); pc.vertices.foreach_set('co',P.astype(np.float32).ravel()); at=pc.attributes.new('kol','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype(np.float32).ravel()); pc.update()
    pe=teren_os('punkty'); cokol(pe); po=bpy.data.objects.new('pc',pc); sc.collection.objects.link(po); po.parent=pe; po.location=(0,0,-Zmin+.02); pm=mat('pkt',0xffffff,.8); n=pm.node_tree.nodes; aa=n.new('ShaderNodeAttribute'); aa.attribute_name='kol'; hs=n.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value=.5; hs.inputs['Saturation'].default_value=1.25; l=pm.node_tree.links; l.new(aa.outputs['Color'],hs.inputs['Color']); l.new(hs.outputs[0],n['Principled BSDF'].inputs['Base Color'])
    ng=bpy.data.node_groups.new('g','GeometryNodeTree'); ng.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry'); ng.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry'); i=ng.nodes.new('NodeGroupInput'); o=ng.nodes.new('NodeGroupOutput'); mp=ng.nodes.new('GeometryNodeMeshToPoints'); mp.inputs['Radius'].default_value=.0135; sm=ng.nodes.new('GeometryNodeSetMaterial'); sm.inputs['Material'].default_value=pm; ng.links.new(i.outputs[0],mp.inputs['Mesh']); ng.links.new(mp.outputs[0],sm.inputs[0]); ng.links.new(sm.outputs[0],o.inputs[0]); po.modifiers.new('g','NODES').node_group=ng
# ------------------------------------------------ modul 4: glos
k='glos'; warstwy(k,'czolo','mikrofony','membrana','kosz','plyta','korpus'); g=L[k]['czolo']; czolo(g,[rbox(8.95,3.4,6,None,g,(0,0,0),.22,0)]); korpus(L[k]['korpus'])
im=bpy.data.images.load(HERE+'/tex/perf.png'); im.colorspace_settings.name='Non-Color'; pf=mat('perf',0x74787e,.42,1); n=pf.node_tree.nodes; l=pf.node_tree.links; t=n.new('ShaderNodeTexImage'); t.image=im; l.new(t.outputs['Color'],n['Principled BSDF'].inputs['Alpha'])
for z in(-.22,-.28):
    me=bpy.data.meshes.new('siatka'); me.from_pydata([(-4.6,-1.8,0),(4.6,-1.8,0),(4.6,1.8,0),(-4.6,1.8,0)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); [setattr(uv.data[i],'uv',q) for i,q in enumerate(((0,0),(.56,0),(.56,.876),(0,.876)))]; obj('perf',me,pf,g,(0,0,z),smooth=False)
rbox(9.0,3.45,.03,'rubber',g,(0,0,-.42),.2,0); dif=mat('dyf',0x9a9da2,.4,emit=0xf4f7ff,es=2.6); rbox(2.6,.09,.06,dif,g,(0,-1.9,.0),.04,.01)
g=L[k]['mikrofony']; pcb('mic',9.0,3.6,g,'mic',.25,[(a*4.15,b*1.45) for a in(-1,1) for b in(-1,1)],.11) if 0 else None
o=pcb('hat',9.0,3.6,g,'hat',.25,[(a*4.2,b*1.5) for a in(-1,1) for b in(-1,1)],.10); cut(o,[cyl(1.5,2,None,g,(x,0,0),b=0,n=80) for x in(-2.35,2.35)])
for x in(-4.0,-.45,.45,4.0): q=empty('mic',g,(x,0,.08)); rbox(.42,.55,.18,'gold',q,(0,0,.09),.04,.025); cyl(.06,.01,'dark',q,(0,.1,.186),b=0,n=20)
ic(g,(0,1.15,.08),.8,.8,.12,6,sides=4)
for i in range(13): q=empty('led',g,(-1.2+i*.2,-1.62,.08)); rbox(.13,.13,.08,'white',q,(0,0,.04),.02,.01)
smd(g,8.8,3.4,.08,60,17,[(x,0,3.5,3.5) for x in(-2.35,2.35)]+[(0,0,1.6,.9),(0,1.15,1.1,1.1),(0,-1.62,2.9,.4),(-4,0,.7,.8),(4,0,.7,.8)]+[(a*4.2,b*1.5,.5,.5) for a in(-1,1) for b in(-1,1)])
for x in(-2.35,2.35):
    ns=dict(globals()); ns['L']={'kosz':skala(k,'kosz',.56,x),'membrana':skala(k,'membrana',.56,x)}; exec(src('zr_glosnik.py',"g=L['kosz']",'# oslona z perforacja'),ns)
g=L[k]['kosz']; o=rbox(9.0,3.6,.14,'dalu',g,(0,0,.25),.22,.03); cut(o,[cyl(1.62,2,None,g,(x,0,0.25),b=0,n=80) for x in(-2.35,2.35)])
g=L[k]['plyta']; pcb('main',8.8,3.6,g,'main',.25,[(a*4.05,b*1.45) for a in(-1,1) for b in(-1,1)],.11); ic(g,(-.6,.1,.08),1.7,1.7,.15,11,'LLM',sides=4,ls=.42); ic(g,(1.4,.5,.08),1.0,1.3,.12); ic(g,(2.8,-.4,.08),.9,.9,.12,6,sides=4); rbox(1.0,.7,.34,'steel',g,(-3.2,-1.1,.25),.07,.02)
for x,y in((-3.1,.3),(-2.3,.7)): cyl(.3,.66,'dalu',g,(x,y,.41),b=.05,n=40); cyl(.26,.01,'steel',g,(x,y,.745),b=0,n=40)
smd(g,8.6,3.4,.08,110,31,[(-.6,.1,2.2,2.2),(1.4,.5,1.2,1.5),(2.8,-.4,1.3,1.3),(-3.2,-1.1,1.2,.9),(-3.1,.3,.8,.8),(-2.3,.7,.8,.8)]+[(a*4.05,b*1.45,.5,.5) for a in(-1,1) for b in(-1,1)])
# ------------------------------------------------ polozenia: zlozone, rozlozone, opoznienie
ZZ={'kamera':{'pierscien':(.12,16.2,0),'czolo':(0,12.6,.03),'tubus':(-.75,8.9,.06),'s3':(-1.05,7.0,.08),'s2':(-1.35,5.9,.08),'s1':(-1.6,4.8,.08),'matryca':(-2.45,2.0,.08),'hat':(-3.1,-1.3,.07),'chlod':(-3.85,-4.1,.05),'rpi':(-4.2,-6.8,.03),'korpus':(0,-9.4,0)},
 'sklep':{'czolo':(0,13.4,0),'forma':(-.62,9.0,.05),'strona':(-.85,5.4,.07),'kod':(-1.4,.8,.08),'operator':(-2.2,-3.8,.06),'lista':(-2.9,-8.2,.03),'korpus':(0,-10.2,0)},
 'teren':{'czolo':(0,13.6,0),'tekstura':(0,9.3,.05),'siatka':(0,2.6,.07),'punkty':(0,-4.1,.05),'korpus':(0,-10.0,0)},
 'glos':{'czolo':(0,13.4,0),'mikrofony':(-.75,8.6,.05),'membrana':(-1.0,4.9,.07),'kosz':(-1.1,1.3,.07),'plyta':(-3.4,-4.6,.04),'korpus':(0,-8.4,0)}}
for kk,z in ZZ.items():
    for q,(a,b,d) in z.items(): L[kk][q].location.z=a
# ------------------------------------------------ kamera, swiatlo, podloga
WID=1.0; w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.60,.57,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42
c=bpy.data.cameras.new('c'); c.sensor_width=36; c.sensor_fit='HORIZONTAL'; cam=bpy.data.objects.new('c',c); sc.collection.objects.link(cam); sc.camera=cam; ASP=float(ARG[5])/float(ARG[4])
def ustaw(az,el,dist,tgt,lens,sx,sy):
    c.lens=lens; c.shift_x=sx; c.shift_y=sy; d=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el))); cam.location=Vector(tgt)+d*dist; cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); return d
def punkt(u,v,z):              # punkt swiata w miejscu kadru (u,v od lewej/gory) w odleglosci z
    m=cam.matrix_world.to_3x3() if 0 else cam.rotation_euler.to_matrix(); x=(u-.5+c.shift_x)*36/c.lens*z; y=((.5-v)*ASP+c.shift_y)*36/c.lens*z; return cam.location+m@Vector((x,y,-z))
AZ,EL=math.radians(24),math.radians(12)
if MOB: AZ=math.radians(20); ustaw(AZ,EL,92,(.4,-2.5,10.9),112,0,-.02)
else: ustaw(AZ,EL,84,(0,-2.5,10.6),62,-.185,.0)
kk_=31/22; Rz=Matrix.Rotation(AZ*.6,3,'Z')
def sw(p,s,e,col,sy=None): area(Rz@Vector(p)*kk_+Vector((0,-2,10)),(0,-2,10),s*kk_,e*kk_*kk_,col,sy)
sw((-13,-15,17),15,11000,(1,.985,.96)); sw((12,9,19),9,9000,(.93,.96,1)); sw((-15,5,14),6,4200,(1,.96,.92)); sw((6,-22,10),16,3800,(1,1,1))
f_=prism([(-120,-120),(120,-120),(120,120),(-120,120)],.01,-.02); pod=obj('podloga',f_,mat('pod',0xf5f4ef,.9),smooth=False); pod.is_shadow_catcher=True
def widok(o,v):
    for q in [o]+list(o.children_recursive): q.visible_camera=v
def ukryj(o,v):
    for q in [o]+list(o.children_recursive):
        if q.display_type!='WIRE': q.hide_render=v
mix=lambda a,b,t:a+(b-a)*t
# kat rozlozenia wzgledem widza, pochylenie, miejsce w kadrze (u,v), odleglosc
POZ=dict(kamera=(57,9,.545,.565,62),sklep=(50,9,.55,.565,64),teren=(50,6,.55,.57,64),glos=(54,9,.55,.565,64))
POM=dict(kamera=(12,-64,.36,.52,86),sklep=(12,-62,.37,.52,86),teren=(26,20,.37,.50,88),glos=(12,-62,.37,.52,86))
KF=9                           # do tej klatki (z 32) sciana jest w kadrze razem z modulem
def anim_modul(k):
    e,g=MOD[k]; base=e.location.copy(); kat,poch,u,v,dist=(POM if MOB else POZ)[k]; cel=punkt(u,v,dist); phi=AZ-math.radians(kat); inni=[q[0] for q in CEGLY if q[4]!=k]; srod=T/2
    piv=empty('piv',root,base+Vector((0,srod,0))); g.parent=piv; g.location=(0,0,0); g.rotation_euler=(0,0,0); os_=empty('os2',piv); g.parent=os_; g.location=(0,0,srod); bpy.data.objects.remove(e)
    stan={'w':None}
    def anim(f):
        t=f/N; a=smooth(t/.30); m=smooth((t-.17)/.55); x=smooth((t-.36)/.64) if 0 else None
        p0=base+Vector((0,srod-9.5*a,0)); piv.location=p0.lerp(cel,m); piv.rotation_euler=(0,0,phi*m); os_.rotation_euler=(math.pi/2+math.radians(poch)*m,0,0)
        for q,(z0,z1,d) in ZZ[k].items():
            s=max(0,smooth((t-.34-d)/(1-.34-.08))); L[k][q].location.z=mix(z0,z1,s)
            if MOB and k=='teren': L[k][q].location=(0,mix(0,dict(czolo=11.4,tekstura=6.0,siatka=.9,punkty=-4.1,korpus=-9.6)[q],s),z0)
        if k=='kamera' and 'fl' in bpy.data.objects: bpy.data.objects['fl'].scale.y=mix(.2,1,smooth((t-.44)/.3))
        g.location.z=srod if MOB and k=='teren' else srod*(1-smooth((t-.34)/.6))
        if k=='teren':
            for q in('siatka','punkty'): ukryj(L[k][q],t<=.36 or os.environ.get('SAM')=='1')
        pod.location.z=-(8 if MOB else 4)*smooth((t-.30)/.5); vis=f<=KF*N/32
        if os.environ.get('STOI')=='1':   # do nieruchomych grafik: urzadzenie stoi na podlodze
            bpy.context.view_layer.update(); pod.location.z=min((o.matrix_world@Vector(v)).z for o in piv.children_recursive if o.type in('MESH','CURVE','FONT') and not o.hide_render for v in o.bound_box)-.01
        if stan['w']!=vis: [ukryj(o,not vis) for o in inni]; stan['w']=vis
    return anim
LB=dict(kamera={'Obiektyw':('tubus',(XL,-1.4,.3)),'Matryca':('matryca',(XL,-1.5,0)),'Hailo-10H':('hat',(.2,-1.8,0)),'Chłodzenie':('chlod',(.2,-1.1,.2)),'Raspberry Pi 5':('rpi',(.55,-1.8,0)),'Obudowa':('korpus',(0,-2.1,-3))},
 sklep={'Okno przeglądarki':('czolo',(0,-2.1,-.5)),'Płatność':('forma',(2.6,-1.75,0)),'Zamówienie':('strona',(0,-2.0,0)),'Kod integracji':('kod',(0,-1.85,0)),'Operator':('operator',(0,-1.85,0)),'Lista zamówień':('lista',(0,-1.8,0))},
 teren={'Tekstura':('tekstura',(0,-1.8,-2.9)),'Siatka 3D':('siatka',(0,-1.8,-2.9)),'Chmura punktów':('punkty',(0,-1.8,-2.9))},
 glos={'Osłona':('czolo',(0,-2.1,-.5)),'Mikrofony':('mikrofony',(0,-1.8,0)),'Głośniki':('membrana',(0,-1.4,0)),'Układ AI':('plyta',(-.6,-1.8,0))})
if __name__=='__main__':
    lab=None
    if TRYB in MOD:
        inne=[q for q in MOD if q!=TRYB]; anim=anim_modul(TRYB); m={k:v for k,v in LB[TRYB].items()}
        if MOB: m={k:(q,(4.42,0,-2.9) if TRYB=='teren' else (W/2-.2 if q in('korpus','czolo') else 4.3 if TRYB!='kamera' else (XL+1.4 if q in('tubus','matryca') else 3.0),0,p[2])) for k,(q,p) in m.items()}
        lab={k:(L[TRYB][q],p) for k,(q,p) in m.items()}
    elif TRYB=='proces':
        import random as rd; rd.seed(5); st=[]; nr={}
        for i,(e,g,wd,rz,m) in enumerate(CEGLY):
            a=e.location.copy(); nr[rz]=nr.get(rz,-1)+1; ro=Vector((rd.uniform(-.10,.10),rd.uniform(-.16,.16),rd.uniform(-.22,.22)))
            h=empty('szk',root,a); g2=empty('szk2',h); g2.rotation_euler=(math.pi/2,0,0); rama(wd,D,'szk',g2,.045); st.append((a,ro,h,rz*.17+nr[rz]*.035))
        def anim(f):
            t=f/N; w=smooth(t); ustaw(math.radians(mix(26,0,w)),math.radians(mix(13,5,w)),92,(0,-2.5,10.9),72,0,0)
            for (e,g,wd,rz,m),(a,ro,h,t0) in zip(CEGLY,st):
                q=min(1,max(0,(t-t0)/.16)); k=1-(1-q)**2.4; e.location=a+Vector((0,0,(27-a.z)*(1-k))); e.rotation_euler=ro*(1-k)**1.5; ukryj(e,q<=0); ukryj(h,k>.985)
    elif TRYB=='front':          # sciana na wprost, jak w logo; podpisy = srodki rzedow
        lab={str(rz):(root,(0,0,D/2+rz*(D+.16))) for rz in range(5)}; lab['lewo']=(root,(-14,-T/2,0)); lab['prawo']=(root,(14,-T/2,0)); lab['gora']=(root,(-14,-T/2,5*(D+.16)))
        anim=lambda f:ustaw(0,math.radians(4),92,(0,-2.5,10.9),78,0,0)
    elif TRYB=='kontakt':
        h=empty('szk',root,(9.5+6.25/2-.375-14,0,D/2+4*(D+.16))); g2=empty('szk2',h); g2.rotation_euler=(math.pi/2,0,0); rama(6.25,D,'szk',g2,.05); anim=lambda f:None; lab={'szkic':(h,(0,0,0))}
    elif TRYB.startswith('hole:'):
        k=TRYB[5:]; an=anim_modul(k); anim=lambda f:(an(KF*N//32),widok([o for o in sc.objects if o.name=='piv'][0],False))
    a=ARG; render(anim,a[1],int(a[2]),int(a[3]),(int(a[4]),int(a[5])),int(a[6]),int(a[7]) if len(a)>7 else 1,lab,cam); sys.stdout.flush(); os._exit(0)
