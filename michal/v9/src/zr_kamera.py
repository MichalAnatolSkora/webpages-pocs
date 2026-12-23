import sys; sys.path.insert(0,'.'); from lib import *
tilt,cam=studio(H=29,elev=.50); spin=empty('spin',tilt)
L={k:empty(k,spin) for k in('sruby','dol','rpi','radiator','hat','matryca','lens1','lens2','lens3','tubus','gora','pierscien')}
HX=[(-3.9,-2.45),(-3.9,2.45),(1.9,-2.45),(1.9,2.45)]; W,D=10.2,7.4
# ---- dol obudowy
g=L['dol']; o=obj('dol',prism(outline(W,D,1.0,16),2.5,0),'shell',g,bevel=.10); c=[obj('c',prism(outline(W-.5,D-.5,.8,16),3,.28),None,g)]
for y,w,h in((-1.75,1.55,1.5),(.05,1.45,1.55),(1.85,1.6,1.4)): c.append(rbox(1.2,w,h,None,g,(W/2,y,1.35),.05,0))
for x,w in((-3.1,1.0),(-1.5,.75),(-.1,.75)): c.append(rbox(w,1.2,.42,None,g,(x,-D/2,.85),.12,0))
for i in range(11): c.append(rbox(.16,3.4,1,None,g,(-2.6+i*.42,0,0),.07,0))
cut(o,c)
for x,y in HX: ring(.34,.13,.55,'shell2',g,(x,y,.5),b=.02,n=40); ring(.2,.12,.5,'brass',g,(x,y,.56),b=.01,n=32)
for x,y in((-4.55,-3.15),(-4.55,3.15),(4.55,-3.15),(4.55,3.15)): ring(.30,.12,2.0,'shell2',g,(x,y,1.3),b=.02,n=40)
for s in(-1,1):
    for i in range(6): rbox(.07,.28,1.7,'shell2',g,(-3.4+i*1.35,s*(D/2-.36),1.1),.02,.01)
# ---- Raspberry Pi 5
g=L['rpi']; pcb('rpi',8.5,5.6,g,'pi',.3,HX,.14); z=.08
ic(g,(-1.4,.1,z),1.7,1.7,.16,m='alu',label=None); text('BCM2712',.2,g,(-1.4,.1,z+.195),'dark'); ic(g,(.75,.35,z),1.15,1.45,.13,label='LPDDR4X|8 GB',ls=.17); ic(g,(2.0,-.55,z),1.1,1.1,.1,label='RP1',ls=.24); ic(g,(-3.3,-.6,z),.6,.6,.1,5,sides=4); ic(g,(.55,-1.35,z),.5,.8,.1,6)
rbox(5.1,.5,.25,'rubber',g,(-1.0,2.42,z+.125),.02,.01)
for i in range(20):
    for j in(0,1): 
        def pn(): q=empty('g'); rbox(.064,.064,1.0,'gold',q,(0,0,.5),.006,.01); return q
        inst('hp',pn,g,(-3.41+i*.254,2.29+j*.254,z))
def port(w,h,y,n):
    q=empty('port',g,(3.75,y,z)); b=rbox(1.75,w,h,'steel',q,(0,0,h/2),.04,.03); cu=[]
    for k in range(n): cu.append(rbox(1.5,w-.16,(h-.1)/n-.12,None,q,(.3,0,.08+(k+.5)*(h-.1)/n),.03,0))
    cut(b,cu)
    for k in range(n): rbox(1.2,w-.45,.14,'chip' if n>1 else 'dark',q,(.1,0,.08+(k+.5)*(h-.1)/n+.1),.02,.01)
port(1.32,1.55,-.35,2); port(1.32,1.55,1.5,2) ; port(1.55,1.35,-2.0,1)
for x,w in((-3.1,.9),(-1.65,.7),(-.35,.7)):
    b=rbox(w,.75,.33,'steel',g,(x,-2.55,z+.17),.1,.02); cut(b,[rbox(w-.12,.7,.22,None,g,(x,-2.75,z+.17),.08,0)]); rbox(w-.3,.5,.05,'chip',g,(x,-2.6,z+.17),.02,.005)
for x in(.75,1.2): rbox(.3,1.25,.42,'white',g,(x,-1.95,z+.2),.02,.02); rbox(.12,1.2,.1,'chip',g,(x,-1.95,z+.4),.02,.01)
for x,y in((-3.5,.7),(-2.7,-1.6),(1.9,.75)): rbox(.55,.55,.3,'dalu',g,(x,y,z+.15),.08,.05)
smd(g,8.3,5.3,z,210,3,[(-1.4,.1,1.8,1.8),(.75,.35,1.2,1.5),(2,-.55,1.2,1.2),(-3.3,-.6,.85,.85),(.55,-1.35,.8,.9),(-1,2.42,5.2,.6),(3.75,-.1,1.9,5.5),(-1.7,-2.5,4,.8),(1,-1.95,.9,1.4),(-3.5,.7,.7,.7),(-2.7,-1.6,.7,.7),(1.9,.75,.7,.7)]+[(x,y,.7,.7) for x,y in HX])
# ---- aktywne chlodzenie
g=L['radiator']; b=rbox(6.0,3.5,.16,'alu',g,(-1,0,0),.25,.03); 
for i in range(15): rbox(3.0,.07,.62,'alu',g,(-2.4,-1.55+i*.221,.36),.02,.015)
ring(1.32,1.2,.62,'shell2',g,(.65,0,.38),b=.03); cyl(.52,.6,'shell2',g,(.65,0,.40),b=.05); cyl(.36,.01,'ink',g,(.65,0,.705),b=0); cyl(.33,.012,'shell2',g,(.65,0,.706),b=0)
for i in range(17):
    a=i/17*2*math.pi; o=rbox(.62,.035,.5,'shell2',g,(.65+math.cos(a)*.84,math.sin(a)*.84,.38),.01,.008); o.rotation_euler=(0,0,a+.55)
# ---- nakladka z ukladem AI
g=L['hat']; pcb('hat',6.5,5.6,g,'hat',.3,[(x+1.0,y) for x,y in HX],.14)
for x,y in HX: o=cyl(.24,1.25,'brass',g,(x+1.0,y,-.72),b=.02,n=6)
rbox(5.1,.5,.85,'rubber',g,(0,2.42,-.5),.02,.01); rbox(.65,2.3,.42,'rubber',g,(-2.55,-.25,.27),.03,.02)
q=empty('m2',g,(-.35,-.25,.36)); q.rotation_euler=(0,0,math.pi/2); pcb('m2',2.2,4.2,q,'m2',.06,h=.1); ic(q,(0,-.15,.05),1.55,1.55,.17,m='chip'); 
for t,s,y in(('HAILO',.30,.03),('10H',.26,-.33)): text(t,s,q,(0,y,.255),rot=(0,0,-math.pi/2) if 0 else (0,0,0))
ic(q,(-.45,1.3,.05),.8,.9,.1); ic(q,(.5,1.3,.05),.7,.9,.1); smd(q,2.1,4.0,.05,44,8,[(0,-.15,1.65,1.65),(-.45,1.3,.9,1),(.5,1.3,.8,1)])
cyl(.05,.08,'green',g,(2.6,-1.9,.12),b=.02,n=20); ic(g,(2.45,.7,.08),.6,.8,.1,6); smd(g,6.3,5.3,.08,90,9,[(-.35,-.25,5,2.5),(0,2.42,5.2,.6),(2.45,.7,.9,1),(2.6,-1.9,.4,.4)]+[(x+1,y,.7,.7) for x,y in HX])
# ---- matryca
g=L['matryca']; pcb('sens',3.8,3.8,g,'sens',.25,[(-1.55,-1.55),(1.55,1.55),(-1.55,1.55),(1.55,-1.55)],.11); rbox(2.0,1.8,.16,'chip',g,(0,0,.16),.05,.02)
sm=mat('cmos',0x1c1030,.12,.9,coat=1); n=sm.node_tree.nodes; l=sm.node_tree.links; lw=n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.55; cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=srgb(0x4a2a7a); cr.color_ramp.elements[1].color=srgb(0x1e6a6a); e=cr.color_ramp.elements.new(.5); e.color=srgb(0x7a3a52); l.new(lw.outputs['Facing'],cr.inputs[0]); l.new(cr.outputs[0],n['Principled BSDF'].inputs['Base Color'])
rbox(1.35,1.02,.02,sm,g,(0,0,.25),.01,0); smd(g,3.7,3.7,.08,60,21,[(0,0,2.1,1.9)]+[(a*1.55,b*1.55,.55,.55) for a in(-1,1) for b in(-1,1)])
wv=[(-.55,-1.7,.12),(-.55,-2.3,.1),(-.55,-2.9,-.25),(-.55,-3.1,-1.0),(-.55,-2.75,-1.7)]; V=[];F=[]
from mathutils import geometry
P=[Vector((p[0]-.0,p[1],p[2])) for p in wv]; S=[]
for i in range(41): t=i/40; pts=P[:]; 
S=geometry.interpolate_bezier(P[0],P[1]+Vector((0,-.4,0)),P[3]+Vector((0,-.2,.7)),P[4],40)
for p in S: V+=[(p.x,-p.y,p.z),(p.x+1.1,-p.y,p.z)]
F=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(S)-1)]; me=bpy.data.meshes.new('fl'); me.from_pydata(V,[],F); me.update(); me.shade_smooth(); o=obj('fl',me,'flex',g,smooth=False); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.03
for i in range(9): wire([(p.x+.12+i*.11,-p.y,p.z+.018) for p in S[::5]],.012,'copper',g)
# ---- obiektyw
def lensm(parent,R,t1,t2,e=.12):
    pr=[(0,t1)]; N=14
    for i in range(1,N+1): r=R*i/N; pr.append((r,e/2+(t1-e/2)*(1-(r/R)**2)))
    pr.append((R,-e/2))
    for i in range(N-1,-1,-1): r=R*i/N; pr.append((r,-e/2-(t2-e/2)*(1-(r/R)**2)))
    lathe(pr,'glass',parent,n=96); ring(R+.10,R-.005,e+.10,'dalu',parent,b=.02)
lensm(L['lens1'],1.02,.32,.10); lensm(L['lens2'],1.18,-.02,.26); lensm(L['lens3'],1.38,.46,.12)
g=L['tubus']; lathe([(1.25,-1.3),(1.62,-1.3),(1.66,-1.25),(1.66,-.55),(1.78,-.5),(1.78,.45),(1.70,.52),(1.70,.95),(1.62,1.02),(1.42,1.02),(1.40,.95),(1.40,.3),(1.22,.25),(1.22,-1.25)],'dalu',g,close=True,auto=50)
for i in range(72): a=i/72*2*math.pi; rbox(.07,.075,.78,'dalu',g,(math.cos(a)*1.79,math.sin(a)*1.79,-.02),.01,.012,rot=(0,0,a))
for i in range(5): ring(1.665,1.60,.03,'shell2',g,(0,0,-.65-i*.12),b=.005)
# ---- gora obudowy
g=L['gora']; o=obj('gora',prism(outline(W,D,1.0,16),1.7,0),'shell',g,bevel=.16,seg=5); c=[obj('c',prism(outline(W-.5,D-.5,.8,16),2,-.6),None,g),cyl(1.92,6,None,g,(-.6,0,0),b=0,n=96)]
for i in range(9): c.append(rbox(.17,3.6,3,None,g,(2.3+i*.30,0,1),.08,0))
cut(o,c); ring(2.12,1.86,.36,'dalu',g,(-.6,0,1.75),b=.05); cyl(.09,.06,'green',g,(-4.25,-2.75,1.71),b=.02,n=24); text('StableTech',.42,g,(1.7,2.75,1.704),'ink',align='LEFT')
for x,y in((-4.55,-3.15),(-4.55,3.15),(4.55,-3.15),(4.55,3.15)): ring(.30,.12,1.0,'shell2',g,(x,y,.55),b=.02,n=40)
g=L['pierscien']; lathe([(1.42,-.25),(1.86,-.25),(1.9,-.2),(1.9,.30),(1.82,.36),(1.70,.36),(1.45,-.05)],'dalu',g,close=True,auto=40); 
for i in range(4): screw(L['sruby'],[(-4.55,-3.15,0),(-4.55,3.15,0),(4.55,-3.15,0),(4.55,3.15,0)][i],1.3,.14).rotation_euler=(math.pi,0,0)
for k in('matryca','lens1','lens2','lens3','tubus','pierscien'): pass
#       zamkniete z, rozlozone z, opoznienie
Z={'sruby':(.05,-13.6,.0),'dol':(0,-11.9,.0),'rpi':(.95,-7.2,.05),'radiator':(1.28,-4.4,.10),'hat':(2.45,-1.6,.14),'matryca':(3.05,1.5,.18),'lens1':(3.55,3.1,.22),'lens2':(3.85,4.2,.22),'lens3':(4.3,5.4,.22),'tubus':(4.1,7.4,.20),'gora':(2.5,9.7,.10),'pierscien':(4.95,13.2,.04)}
XO={'matryca':-.6,'lens1':-.6,'lens2':-.6,'lens3':-.6,'tubus':-.6,'pierscien':-.6}
N=int(os.environ.get('N',48))
def anim(f):
    t=f/N
    for k,(a,b,d) in Z.items(): u=smooth((t-d*.9)/(1-.22)); L[k].location=(XO.get(k,0),0,(a-2.4)*(1-u)+b*u-.2*u); 
    s=1.75-.75*smooth(t/.8); tilt.scale=(s,s,s)
    spin.rotation_euler=(0,0,math.radians(-52+30*smooth(t)))
    tilt.rotation_euler=(.10*(1-t),.10+.20*smooth(t),0)
LB={'Obudowa':(L['gora'],(3.5,-3.2,1.2)),'Obiektyw':(L['tubus'],(1.7,0,0)),'Matryca':(L['matryca'],(1.8,0,0)),'Hailo-10H':(L['hat'],(3.1,-1,0)),'Chłodzenie':(L['radiator'],(1.9,0,.3)),'Raspberry Pi 5':(L['rpi'],(4.4,0,.6))}
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:]; render(anim,a[0],int(a[1]),int(a[2]),(int(a[3]),int(a[4])),int(a[5]),int(a[6]) if len(a)>6 else 1,LB,cam); sys.stdout.flush(); os._exit(0)
