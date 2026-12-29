import bpy, bmesh, math, random
from mathutils import Vector, noise
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n,c,r=.8,m=0):
    x=bpy.data.materials.new(n); x.use_nodes=True
    b=x.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value=(*c,1); b.inputs["Roughness"].default_value=r; b.inputs["Metallic"].default_value=m
    return x
def obj(name,bm,m,smooth=True):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=smooth
    me.materials.append(m); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
def rock(loc,s,seed):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=6,radius=1)
    col=bm.loops.layers.float_color.new("Color")
    for v in bm.verts:
        p=v.co.copy(); q=p*1.6+Vector((seed,0,0))
        d=1+.45*noise.fractal(q,1,2,4)+.12*noise.fractal(Vector((p.x,p.y,p.z*9)),1,2,3)
        v.co=Vector((p.x*s[0]*d,p.y*s[1]*d,p.z*s[2]*d))
    for f in bm.faces:
        for l in f.loops:
            z=l.vert.co.z; k=.75+.35*noise.noise(Vector((0,z*2.3,seed)))+.12*noise.noise(l.vert.co*3)
            l[col]=(.30*k,.13*k,.065*k,1)
    o=obj("rocha",bm,mat("rocha",(1,1,1),.92),False); o.location=loc
    a=o.data.materials[0].node_tree; vc=a.nodes.new("ShaderNodeVertexColor"); vc.layer_name="Color"
    a.links.new(vc.outputs[0],a.nodes["Principled BSDF"].inputs["Base Color"])
rock((-13,-22,1),(5,4,9),1); rock((-8,-25,0),(3,3,4),2); rock((19,-38,2),(7,5,13),3); rock((13,-34,0),(4,3,4),4)
rock((3.6,-2.5,-.1),(1.2,1,.6),5); rock((-3.2,-.5,-.1),(.5,.4,.3),6)
# viajante com capuz e manto
manto=mat("manto",(.11,.065,.038),.95); tecido=mat("lenco",(.42,.09,.025),.9); couro=mat("couro",(.05,.028,.016),.6); metal=mat("metal",(.35,.27,.16),.35,1); escuro=mat("rosto",(.008,.006,.005),1)
def lathe(name,perfil,m,fold=0,seg=72,abre=0):
    bm=bmesh.new(); rows=[]
    for i,(r,z) in enumerate(perfil):
        row=[]
        for j in range(seg):
            a=2*math.pi*j/seg; k=1+fold*(1-i/len(perfil))*(math.sin(a*11+z*2)+.6*math.sin(a*5-z*3))
            wind=max(0,1.4-z)**2*.16
            row.append(bm.verts.new((r*k*math.cos(a)+wind,r*k*math.sin(a)*.72,z)))
        rows.append(row)
    for a,b in zip(rows,rows[1:]):
        for j in range(seg): bm.faces.new((a[j],a[(j+1)%seg],b[(j+1)%seg],b[j]))
    return obj(name,bm,m)
lathe("manto",[(.62,.05),(.52,.4),(.4,.8),(.34,1.1),(.38,1.38),(.36,1.55),(.16,1.66),(.1,1.7)],manto,.09)
lathe("lenco",[(.2,1.56),(.27,1.62),(.21,1.69),(.15,1.74)],tecido,.07)
lathe("capuz",[(.17,1.68),(.23,1.82),(.215,1.95),(.14,2.04),(.01,2.08)],manto,.025)
def prim(op,m,**kw):
    op(**kw); o=bpy.context.object; o.data.materials.append(m); return o
o=prim(bpy.ops.mesh.primitive_uv_sphere_add,escuro,radius=.13,location=(0,-.085,1.84)); o.scale=(1,.8,1.15)
for x in (-.045,.045): prim(bpy.ops.mesh.primitive_uv_sphere_add,metal,radius=.02,location=(x,-.19,1.87))
prim(bpy.ops.mesh.primitive_torus_add,couro,major_radius=.352,minor_radius=.035,location=(0,0,1.1)).scale=(1,.73,1.4)
prim(bpy.ops.mesh.primitive_cylinder_add,metal,radius=.07,depth=.05,location=(0,-.27,1.1),rotation=(math.pi/2,0,0))
prim(bpy.ops.mesh.primitive_cylinder_add,couro,radius=.028,depth=2.3,location=(-.52,-.08,1.12),rotation=(0,.04,0))
prim(bpy.ops.mesh.primitive_cone_add,metal,radius1=.075,depth=.3,location=(-.475,-.08,2.4))
def membro(pts,raios,m):
    cu=bpy.data.curves.new("m",'CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=6; cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for bp,co,r in zip(sp.bezier_points,pts,raios): bp.co=co; bp.radius=r; bp.handle_left_type=bp.handle_right_type='AUTO'
    o=bpy.data.objects.new("m",cu); bpy.context.collection.objects.link(o); cu.materials.append(m)
membro([(-.27,0,1.5),(-.46,-.02,1.24),(-.52,-.09,1.3)],[.12,.085,.055],manto)
membro([(.27,0,1.5),(.41,0,1.18),(.43,-.04,.86)],[.12,.085,.055],manto)
for x,z in ((-.52,1.31),(.43,.82)): prim(bpy.ops.mesh.primitive_uv_sphere_add,couro,radius=.06,location=(x,-.09 if x<0 else -.04,z))
membro([(.05,.2,1.66),(.2,.34,1.45),(.55,.4,1.3),(1.05,.42,1.36)],[.07,.06,.045,.008],tecido)
bpy.ops.export_scene.gltf(filepath="public/deserto.glb",export_format="GLB",export_apply=True)
