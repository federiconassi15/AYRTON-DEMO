"""Blender lighting scene for the standalone model, after check_model.py --save."""
import os,sys,math,bpy
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
size=int(args[1]) if len(args)>1 else 1920
samples=int(args[2]) if len(args)>2 else 32
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=samples
s.cycles.use_denoising=False
s.cycles.max_bounces=5
s.cycles.diffuse_bounces=3
s.cycles.glossy_bounces=3
s.cycles.transparent_max_bounces=12
s.render.resolution_x=size
s.render.resolution_y=size*9//16
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
s.render.filepath='//FED-002-Studio.png'
s.world=bpy.data.worlds.new('Cyclorama')
s.world.use_nodes=True
s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.38,.42,.49,1)
s.world.node_tree.nodes.get('Background').inputs[1].default_value=.56
s.view_settings.view_transform='Khronos PBR Neutral'
s.view_settings.exposure=-1.05
s.cycles.sample_clamp_indirect=3.0
s.cycles.adaptive_threshold=.026
for m in bpy.data.materials:
 if m.name.startswith('Markings') and m.use_nodes:
  b=m.node_tree.nodes.get('Principled BSDF')
  if b:b.inputs['Specular IOR Level'].default_value=.109
s.unit_settings.system='METRIC'
studio=bpy.data.collections.new('Studio • Lights and sweep')
s.collection.children.link(studio)
def place(name,data,at,focus):
 obj=bpy.data.objects.new(name,data)
 studio.objects.link(obj)
 obj.location=at
 obj.rotation_euler=(Vector(focus)-Vector(at)).to_track_quat('-Z','Y').to_euler()
 return obj
def area(name,at,power,w,h,color,focus=(0,0,.2)):
 data=bpy.data.lights.new(name,'AREA')
 data.energy=power
 data.shape='RECTANGLE'
 data.size=w
 data.size_y=h
 data.color=color
 return place(name,data,at,focus)
area('01  •  Long key',(-2.2,-2.4,4.35),420,5.8,1.56,(1,.96,.93))
area('02  •  Horizon',(1,2.2,2.55),555,5.6,.64,(.83,.91,1))
area('03  •  Nose strip',(-4.3,.52,1.74),140,2.96,.79,(1,.982,.92))
area('04  •  Tail kicker',(3.7,-1.03,2.82),290,3,.942,(1,.892,.79))
area('05  •  Ceiling',(0,.43,5.38),360,5.98,3.8,(1,1,1))
camera=bpy.data.cameras.new('Studio · 68 mm')
camera.lens=68
s.camera=place('01  •  Front three-quarter',camera,(-5.84,-6.9,2.68),(-.20,0,.35))
for name,at,target,lens in [('02  •  Side',(-.06,-10.15,1.17),(0,0,.39),72),('03  •  Overhead',(.01,-.01,8.52),(0,0,.2),58),('04  •  Cockpit',(.935,-.49,1.21),(-.324,0,.39),60),('05  •  Rear',(5.6,-7.21,2.5),(.152,0,.37),65)]:
 cam=bpy.data.cameras.new(name);cam.lens=lens
 place(name,cam,at,target)
mesh=bpy.data.meshes.new('Studio floor')
mesh.from_pydata([(-60,-60,-.002),(60,-60,-.002),(60,60,-.002),(-60,60,-.002)],[],[(0,1,2,3)])
obj=bpy.data.objects.new('Floor',mesh);studio.objects.link(obj)
floor=bpy.data.materials.new('Warm white • satin')
floor.use_nodes=True
bs=floor.node_tree.nodes.get('Principled BSDF')
bs.inputs['Base Color'].default_value=(.79,.786,.769,1)
bs.inputs['Roughness'].default_value=.39
floor.diffuse_color=(.79,.786,.769,1)
obj.data.materials.append(floor)
for o in bpy.context.selected_objects:o.select_set(False)
for screen in bpy.data.screens:
 for a in screen.areas:
  if a.type=='VIEW_3D':
   sp=a.spaces.active
   sp.region_3d.view_perspective='CAMERA'
   sp.overlay.show_overlays=False
   sp.shading.color_type='VERTEX'
   sp.region_3d.view_camera_zoom=8
   sp.clip_start=.004
bpy.ops.file.pack_all()
if '--write' in args:
 s.render.resolution_x=2560;s.render.resolution_y=1440;s.cycles.samples=128
 bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath,compress=True)
s.render.resolution_x=size;s.render.resolution_y=size*9//16;s.cycles.samples=samples
s.render.filepath=os.path.abspath(args[0])
bpy.ops.render.render(write_still=True)
