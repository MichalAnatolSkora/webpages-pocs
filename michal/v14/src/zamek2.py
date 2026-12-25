# makieta zamku: prostokatny wycinek terenu z przekrojem ziemi; wszystko w jednostkach modelu ze zdjec
import bmesh as _b
WYC=[float(v) for v in os.environ.get('WYC','-1.70,1.36,-.37,1.22').split(',')]; ZF=float(os.environ.get('ZF',.50)); kz=float(os.environ.get('SK',1.84)); KRZ=float(os.environ.get('KR',0))
te=teren_os('tekstura'); zm=mat('zdj',0xffffff,.92); zn=zm.node_tree.nodes; zt=zn.new('ShaderNodeTexImage'); zt.image=bpy.data.images.load(HERE+'/tex/zamek2.png'); zm.node_tree.links.new(zt.outputs[0],zn['Principled BSDF'].inputs['Base Color'])
ziem=mat('ziemia',int(os.environ.get('ZIEMIA','6b2a14'),16),.95); Zmin=0
MK=Matrix.Rotation(math.radians(KRZ),4,'Z')@Matrix.Scale(kz,4)@Matrix.Translation((-(WYC[0]+WYC[1])/2,-(WYC[2]+WYC[3])/2,-ZF))
for o in ms:
    me=o.data; me.transform(o.matrix_world); bm=_b.new(); bm.from_mesh(me)
    pl=[((WYC[0],0,0),(-1,0,0)),((WYC[1],0,0),(1,0,0)),((0,WYC[2],0),(0,-1,0)),((0,WYC[3],0),(0,1,0))]
    for co,no in pl: _b.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no,clear_outer=True)
    for v in bm.verts: v.co.z=max(v.co.z,ZF+.035)          # najnizszy kawalek zbocza oparty na podstawie
    BOKI=((0,WYC[0]),(0,WYC[1]),(1,WYC[2]),(1,WYC[3])); PR={}
    for ax,val in BOKI:             # profil terenu wzdluz boku: najwyzszy punkt, waskie wciecia zasypane
        u0,u1=(WYC[2],WYC[3]) if ax==0 else (WYC[0],WYC[1]); us=np.linspace(u0,u1,420); z=np.full(420,np.nan)
        for e in bm.edges:
            if len(e.link_faces)==1 and all(abs(v.co[ax]-val)<2e-4 for v in e.verts):
                p,q=sorted((v.co[1-ax],v.co.z) for v in e.verts)
                if q[0]-p[0]>1e-7: i=(us>=p[0]-1e-6)&(us<=q[0]+1e-6); z[i]=np.fmax(z[i],p[1]+(q[1]-p[1])*(us[i]-p[0])/(q[0]-p[0]))
        ok=~np.isnan(z); z=np.interp(us,us[ok],z[ok]); K=lambda z,f,m:np.array([f(z[max(0,i-m):i+m+1]) for i in range(420)]); m=int(.13/(u1-u0)*420)
        z=K(K(z,np.max,m),np.min,m); z=K(K(z,np.min,m//2),np.max,m//2); z=K(z,np.mean,m//3); PR[ax,val]=(us,z)
    for v in bm.verts:              # brzeg siatki dochodzi rowno do profilu
        for (ax,val),(us,z) in PR.items():
            d=abs(v.co[ax]-val)
            if d<.16: h=float(np.interp(v.co[1-ax],us,z)); t=1-d/.16; v.co.z=h if d<2e-4 else max(v.co.z,h-d*.35) if v.co.z<h else v.co.z+(min(v.co.z,h+d*1.6)-v.co.z)*t
    bm.to_mesh(me); bm.free(); me.transform(MK); me.update(); o.parent=te; o.matrix_basis=Matrix(); o.matrix_parent_inverse=Matrix(); me.materials.clear(); me.materials.append(zm)
    V=[];F=[]
    for (ax,val),(us,z) in PR.items():
        n=len(V); P_=lambda u,h:Vector((val,u,h)) if ax==0 else Vector((u,val,h))
        V+=[P_(u,h) for u,h in zip(us,z)]+[P_(u,ZF) for u in us]; F+=[(n+i,n+i+1,n+421+i,n+420+i) for i in range(419)]
    x0,x1,y0,y1=WYC; n=len(V); V+=[Vector(t) for t in((x0,y0,ZF),(x1,y0,ZF),(x1,y1,ZF),(x0,y1,ZF))]; F.append((n,n+1,n+2,n+3))
    zb=bpy.data.meshes.new('przekroj'); zb.from_pydata([(MK@v)[:] for v in V],[],F); obj('przekroj',zb,ziem,te,smooth=False)
Zmax=max(v.co.z for o in ms for v in o.data.vertices); print('LOG makieta',round((x1-x0)*kz,2),'x',round((y1-y0)*kz,2),'x',round(Zmax,2))
def cokol(e,m='shell2'): rbox((WYC[1]-WYC[0])*kz+.5,(WYC[3]-WYC[2])*kz+.3,.12,m,e,(0,0,-.06),.03,.012)
cokol(te)
