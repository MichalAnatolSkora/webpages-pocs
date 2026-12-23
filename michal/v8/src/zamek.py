import sys; sys.path.insert(0,'.'); from lib import *
import numpy as np
tilt,cam=studio(H=30,elev=.52); spin=empty('spin',tilt); L={k:empty(k,spin) for k in('punkty','siatka','tekstura')}
bpy.ops.import_scene.gltf(filepath=HERE+'/zamek.glb'); ms=[o for o in sc.objects if o.type=='MESH' and o.data.name not in()]; ms=[o for o in bpy.context.selected_objects if o.type=='MESH']
[bpy.data.objects.remove(o) for o in ms if not o.data.uv_layers]; ms=[o for o in sc.objects if o.type=='MESH']
bpy.context.view_layer.update(); A=np.array([o.matrix_world@Vector(v.co) for o in ms for v in o.data.vertices]); lo,hi=A.min(0),A.max(0); print('LOG bbox',lo.round(2),hi.round(2),len(A),[len(o.data.polygons) for o in ms]); c=(lo+hi)/2; k=10.4/max((hi-lo)[:2]); T=Matrix.Scale(k,4)@Matrix.Translation(-Vector((c[0],c[1],lo[2])))
tex=None
for o in ms:
    o.data.transform(T@o.matrix_world); o.parent=L['tekstura']; o.matrix_basis=Matrix(); o.matrix_parent_inverse=Matrix()
    zm=mat('zdj',0xffffff,.92); zn=zm.node_tree.nodes; zt=zn.new('ShaderNodeTexImage'); zt.image=bpy.data.images.load(HERE+'/tex/zamek.png'); gm=zn.new('ShaderNodeGamma'); gm.inputs[1].default_value=1.12; zm.node_tree.links.new(zt.outputs[0],gm.inputs[0]); zm.node_tree.links.new(gm.outputs[0],zn['Principled BSDF'].inputs['Base Color']); o.data.materials.clear(); o.data.materials.append(zm)
# jedna siatka zbiorcza do warstw
bm=bmesh.new()
for o in ms: bm.from_mesh(o.data)
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); base=bpy.data.meshes.new('base'); bm.to_mesh(base); bm.free()
wm=mat('drut',0xd6dade,.4,.6); wo=obj('drut',base.copy(),wm,L['siatka'],smooth=False); dz=wo.modifiers.new('d','DECIMATE'); dz.ratio=min(1,float(os.environ.get('TRI',9000))/len(base.polygons)); w=wo.modifiers.new('w','WIREFRAME'); w.thickness=.02; w.use_even_offset=False
fill=mat('wyp',0x2b2e33,.75); fo=obj('wyp',base.copy(),fill,L['siatka'],loc=(0,0,-.03),smooth=False); d2=fo.modifiers.new('d','DECIMATE'); d2.ratio=dz.ratio
# chmura punktow z kolorem ze zdjec
rn=np.random.default_rng(4); P=[];C=[]
for o in ms:
    me=o.data; me.calc_loop_triangles(); tv=np.array([t.vertices[:] for t in me.loop_triangles]); tl=np.array([t.loops[:] for t in me.loop_triangles]); V=np.array([v.co[:] for v in me.vertices]); uv=np.empty(len(me.loops)*2); me.uv_layers.active.data.foreach_get('uv',uv); uv=uv.reshape(-1,2)
    img=next(n.image for m in me.materials for n in m.node_tree.nodes if n.type=='TEX_IMAGE'); W,H=img.size; px=np.empty(W*H*4,np.float32); img.pixels.foreach_get(px); px=px.reshape(H,W,4)
    a,b,c3=(V[tv[:,i]] for i in range(3)); ar=np.linalg.norm(np.cross(b-a,c3-a),axis=1); n=int(420000/len(ms)); t=rn.choice(len(tv),n,p=ar/ar.sum()); r1=np.sqrt(rn.random(n)); r2=rn.random(n); bc=np.stack([1-r1,r1*(1-r2),r1*r2],1); P.append((V[tv[t]]*bc[...,None]).sum(1)); q=(uv[tl[t]]*bc[...,None]).sum(1); C.append(px[(q[:,1]%1*(H-1)).astype(int),(q[:,0]%1*(W-1)).astype(int),:3])
P=np.concatenate(P); C=np.concatenate(C)
pc=bpy.data.meshes.new('pc'); pc.vertices.add(len(P)); pc.vertices.foreach_set('co',P.astype(np.float32).ravel()); at=pc.attributes.new('kol','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype(np.float32).ravel()); pc.update()
po=bpy.data.objects.new('pc',pc); sc.collection.objects.link(po); po.parent=L['punkty']; pm=mat('pkt',0xffffff,.8); n=pm.node_tree.nodes; aa=n.new('ShaderNodeAttribute'); aa.attribute_name='kol'; hs=n.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value=.42; hs.inputs['Saturation'].default_value=1.25; l=pm.node_tree.links; l.new(aa.outputs['Color'],hs.inputs['Color']); l.new(hs.outputs[0],n['Principled BSDF'].inputs['Base Color']); l.new(hs.outputs[0],n['Principled BSDF'].inputs['Emission Color']); n['Principled BSDF'].inputs['Emission Strength'].default_value=.05
ng=bpy.data.node_groups.new('g','GeometryNodeTree'); ng.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry'); ng.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry'); i=ng.nodes.new('NodeGroupInput'); o=ng.nodes.new('NodeGroupOutput'); mp=ng.nodes.new('GeometryNodeMeshToPoints'); mp.inputs['Radius'].default_value=.0135; sm=ng.nodes.new('GeometryNodeSetMaterial'); sm.inputs['Material'].default_value=pm; ng.links.new(i.outputs[0],mp.inputs['Mesh']); ng.links.new(mp.outputs[0],sm.inputs[0]); ng.links.new(sm.outputs[0],o.inputs[0]); g=po.modifiers.new('g','NODES'); g.node_group=ng
N=int(os.environ.get('N',36))
Z={'punkty':(-.25,-11.6,0),'siatka':(-.12,-2.0,.06),'tekstura':(0,7.6,.1)}
def anim(f):
    t=f/N
    for k,(a,b,d) in Z.items(): u=smooth((t-d*.9)/(1-.22)); L[k].location=(0,0,(a-1.6)*(1-u)+b*u); 
    for k in('punkty','siatka'):
        for ch in L[k].children: ch.hide_render=(t<=.04)
    s=1.45-.45*smooth(t/.8); tilt.scale=(s,s,s); spin.rotation_euler=(0,0,math.radians(-35+35*smooth(t))); tilt.rotation_euler=(.08*(1-t),.04+.12*smooth(t),0)
LB={'Tekstura':(L['tekstura'],(4.9,-2,.8)),'Siatka 3D':(L['siatka'],(4.9,-2,.8)),'Chmura punktów':(L['punkty'],(4.9,-2,.8))}
if __name__=="__main__":
    a=sys.argv[sys.argv.index("--")+1:]; render(anim,a[0],int(a[1]),int(a[2]),(int(a[3]),int(a[4])),int(a[5]),int(a[6]) if len(a)>6 else 1,LB,cam); sys.stdout.flush(); os._exit(0)
