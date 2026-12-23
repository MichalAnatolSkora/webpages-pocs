import sys; sys.path.insert(0,'.'); from lib import *
tilt,cam=studio(H=29,elev=.50); spin=empty('spin',tilt)
L={k:empty(k,spin) for k in('spod','plyta','kosz','membrana','oslona','mikrofony','gora')}
g=L['spod']; lathe([(0,-.1),(3.4,-.1),(3.55,0),(3.75,.25),(3.75,.75),(3.65,.85),(3.45,.85),(3.42,.45),(0,.45)],'shell',g,auto=40); ring(3.3,2.9,.16,'rubber',g,(0,0,-.16),b=.05)
for i in range(3): a=i*2*math.pi/3+.5; ring(.34,.12,.9,'shell2',g,(math.cos(a)*2.7,math.sin(a)*2.7,.85),b=.02,n=40)
g=L['plyta']; H3=[(math.cos(i*2*math.pi/3+.5)*2.7,math.sin(i*2*math.pi/3+.5)*2.7) for i in range(3)]; pcb('main',6.4,6.4,g,'main',holes=H3,round_=True)
ic(g,(-.7,.5,.08),1.6,1.6,.15,11,'LLM',sides=4,ls=.36); ic(g,(1.3,.9,.08),1.0,1.3,.12); ic(g,(1.1,-1.0,.08),.9,.9,.12,6,sides=4); rbox(1.1,.8,.36,'steel',g,(-.2,-2.7,.25),.08,.02)
for x,y in((-1.7,-1.1),(-.7,-1.5)): cyl(.34,.75,'dalu',g,(x,y,.45),b=.05,n=40); cyl(.30,.01,'steel',g,(x,y,.83),b=0,n=40)
rbox(.7,.7,.35,'dalu',g,(.1,2.1,.25),.1,.05); smd(g,6.2,6.2,.08,150,31,[(-.7,.5,2.1,2.1),(1.3,.9,1.2,1.5),(1.1,-1,1.3,1.3),(-.2,-2.7,1.3,1),(-1.7,-1.1,.8,.8),(-.7,-1.5,.8,.8),(.1,2.1,.9,.9)]+[(x,y,.7,.7) for x,y in H3],round_=3.1)
g=L['kosz']; lathe([(0,-1.9),(1.55,-1.9),(1.62,-1.83),(1.62,-1.0),(1.55,-.93),(0,-.93)],'dalu',g,auto=40); lathe([(0,-1.98),(1.2,-1.98),(1.25,-1.9)],'steel',g); lathe([(1.35,-.95),(1.75,-.95),(1.8,-.85),(1.8,-.75),(1.35,-.75)],'steel',g,close=True)
lathe([(2.55,.35),(3.15,.35),(3.2,.40),(3.2,.55),(3.15,.6),(2.55,.6)],'dalu',g,close=True,auto=40)
for i in range(6):
    a=i*math.pi/3; o=rbox(1.75,.42,.10,'dalu',g,(math.cos(a)*2.15,math.sin(a)*2.15,-.2),.05,.03); o.rotation_euler=Euler((0,-.80,a),'XYZ')
ring(.85,.80,1.0,'copper',g,(0,0,-.45),b=.005)
g=L['membrana']; pol=mat('stozek',0x26282b,.62,grain=.5,gs=1500); lathe([(.78,-.75),(2.2,.10),(2.25,.12)],pol,g,auto=60); lathe([(2.22,.12),(2.32,.26),(2.45,.32),(2.58,.26),(2.68,.12),(3.1,.12),(3.1,.05),(2.66,.05)],'rubber',g,auto=60); lathe([(0,-.28),(.3,-.31),(.6,-.42),(.82,-.62),(.86,-.72)],'dalu',g,auto=60); ring(.88,.82,1.05,'copper',g,(0,0,-1.2),b=.01)
for i in range(10): ring(.905,.87,.055,'copper',g,(0,0,-.95-i*.07),b=.01,n=64)
# oslona z perforacja
g=L['oslona']; import numpy as np
R,HH=3.62,5.6; im=bpy.data.images.load(HERE+'/tex/perf.png'); im.colorspace_settings.name='Non-Color'
pm=mat('perf',0x3a3d42,.38,1); n=pm.node_tree.nodes; l=pm.node_tree.links; t=n.new('ShaderNodeTexImage'); t.image=im; l.new(t.outputs['Color'],n['Principled BSDF'].inputs['Alpha'])
V=[];F=[];K=160
for r in(R,R-.08):
    for z in(-HH/2,HH/2): V+=[(r*math.cos(i/K*2*math.pi),r*math.sin(i/K*2*math.pi),z) for i in range(K+1)]
for s in(0,1):
    b=s*2*(K+1); F+=[(b+i,b+i+1,b+K+1+i+1,b+K+1+i) for i in range(K)]
me=bpy.data.meshes.new('osl'); me.from_pydata(V,[],F); me.update(); uv=me.uv_layers.new()
for lp in me.loops: j=lp.vertex_index; uv.data[lp.index].uv=((j%(K+1))/K,(j//(K+1))%2)
me.shade_smooth(); obj('osl',me,pm,g,smooth=False); ring(3.7,3.5,.18,'dalu',g,(0,0,HH/2),b=.04,n=160); ring(3.7,3.5,.18,'dalu',g,(0,0,-HH/2),b=.04,n=160)
g=L['mikrofony']; H3=[(math.cos(i*2*math.pi/3+.2)*2.75,math.sin(i*2*math.pi/3+.2)*2.75) for i in range(3)]; pcb('mic',6.8,6.8,g,'mic',holes=H3,round_=True); ic(g,(0,0,.08),1.2,1.2,.14,9,'DSP',sides=4,ls=.3)
for i in range(6): a=i*math.pi/3+.7; q=empty('mic',g,(math.cos(a)*2.2,math.sin(a)*2.2,.08)); q.rotation_euler=(0,0,a); rbox(.42,.55,.18,'gold',q,(0,0,.09),.04,.025); cyl(.06,.01,'dark',q,(0,.1,.186),b=0,n=20)
for i in range(24): a=i/24*2*math.pi; q=empty('led',g,(math.cos(a)*3.12,math.sin(a)*3.12,.08)); q.rotation_euler=(0,0,a); rbox(.2,.2,.09,'white',q,(0,0,.045),.02,.015); cyl(.07,.02,'green',q,(0,0,.095),b=0,n=16)
smd(g,6.4,6.4,.08,90,17,[(0,0,1.7,1.7)]+[(math.cos(i*math.pi/3+.7)*2.2,math.sin(i*math.pi/3+.7)*2.2,.8,.8) for i in range(6)]+[(x,y,.7,.7) for x,y in H3],round_=2.95)
g=L['gora']; lathe([(3.0,.5),(3.02,.55),(3.4,.55),(3.62,.45),(3.75,.25),(3.75,-.25),(3.65,-.3),(3.45,-.3),(3.42,.2),(3.0,.3)],'shell',g,close=True,auto=40); dif=mat('dyf',0x9a9da2,.4,emit=0xf4f7ff,es=2.6); ring(3.02,2.86,.10,dif,g,(0,0,.47),b=.02,n=128); cyl(2.87,.16,'shell2',g,(0,0,.42),b=.02,n=128)
for i in range(6): a=i*math.pi/3+.7; cyl(.055,.02,'dark',g,(math.cos(a)*2.2,math.sin(a)*2.2,.5),b=0,n=20)
Z={'spod':(0,-10.6,0),'plyta':(1.0,-7.6,.06),'kosz':(3.6,-4.0,.10),'membrana':(3.75,-1.2,.14),'oslona':(3.65,4.1,.10),'mikrofony':(6.6,8.0,.08),'gora':(6.85,10.6,.02)}
XO={};YO={}; MID=3.6; SC=1.62; A0,A1=-10,40

N=int(os.environ.get("N",36))
def anim(f):
    t=f/N
    for k,(a,b,d) in Z.items(): u=smooth((t-d*.9)/(1-.22)); L[k].location=(XO.get(k,0)*u,YO.get(k,0)*u,(a-MID)*(1-u)+b*u)
    s=SC-(SC-1)*smooth(t/.8); tilt.scale=(s,s,s); spin.rotation_euler=(0,0,math.radians(A0+(A1-A0)*smooth(t))); tilt.rotation_euler=(.10*(1-t),.10+.20*smooth(t),0)
LB={'Pierścień LED':(L['gora'],(2.4,-2.6,.4)),'Mikrofony':(L['mikrofony'],(2.5,-2.4,0)),'Osłona':(L['oslona'],(2.7,-2.5,0)),'Głośnik':(L['membrana'],(2.3,-2.1,0)),'Układ AI':(L['plyta'],(2.4,-2.1,0))}
if __name__=="__main__":
    a=sys.argv[sys.argv.index("--")+1:]; render(anim,a[0],int(a[1]),int(a[2]),(int(a[3]),int(a[4])),int(a[5]),int(a[6]) if len(a)>6 else 1,LB,cam); sys.stdout.flush(); os._exit(0)
