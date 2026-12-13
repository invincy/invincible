"""Original illustrative comet nucleus turntable. Run with Blender 4.x."""
import bpy, math, os, sys
from mathutils import Vector, noise
from math import sin,cos,pi,exp
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
out=args[0] if args else '/tmp/comet-frames'
os.makedirs(out,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
# One contiguous dark, irregular, ice/dust-rich nucleus; not a measured
# model of any named comet. Broad lobes and a shallow neck, not a snowball.
bpy.ops.mesh.primitive_uv_sphere_add(segments=120,ring_count=80,radius=1)
obj=bpy.context.object;obj.name='Illustrative comet nucleus'
for v in obj.data.vertices:
 x,y,z=v.co;neck=1-.27*exp(-(x/.32)**2)
 a=noise.noise_vector(Vector((x*3.4,y*3.4,z*3.4)),noise_basis='PERLIN_ORIGINAL')
 b=noise.fractal(Vector((x*7,y*7,z*7)),1.0,2.0,3)
 scale=1+.105*a.x+.037*b
 v.co=(x*1.40*scale,y*.88*neck*scale,z*.96*neck*scale)
for p in obj.data.polygons:p.use_smooth=True
mat=bpy.data.materials.new('Dark refractory dust, icy facets');mat.use_nodes=True;obj.data.materials.append(mat)
n=mat.node_tree.nodes;l=mat.node_tree.links;n.clear()
def node(t):return n.new(t)
outnode=node('ShaderNodeOutputMaterial');bs=node('ShaderNodeBsdfPrincipled');l.new(bs.outputs['BSDF'],outnode.inputs['Surface'])
bs.inputs['Roughness'].default_value=.84
tex=node('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=6.8;tex.inputs['Detail'].default_value=5.0;tex.inputs['Roughness'].default_value=.72
r=node('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.22;r.color_ramp.elements[0].color=(.012,.016,.021,1);r.color_ramp.elements[1].position=.8;r.color_ramp.elements[1].color=(.22,.26,.28,1)
for pos,col in [(0.43,(.038,.033,.029,1)),(.59,(.083,.088,.089,1)),(.72,(.14,.16,.18,1))]:r.color_ramp.elements.new(pos).color=col
l.new(tex.outputs['Fac'],r.inputs['Fac']);l.new(r.outputs['Color'],bs.inputs['Base Color'])
small=node('ShaderNodeTexNoise');small.inputs['Scale'].default_value=55;small.inputs['Detail'].default_value=4
bump=node('ShaderNodeBump');bump.inputs['Strength'].default_value=.72;bump.inputs['Distance'].default_value=.08;l.new(small.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],bs.inputs['Normal'])
bpy.ops.object.camera_add(location=(0,-5.4,2.55));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=3.45;bpy.context.scene.camera=cam
def light(name,loc,power,col,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=col;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
light('Sun',(-3,-4,2.8),1600,(1,.86,.66),2.8);light('Cool bounce',(3,-2,1.5),260,(.43,.67,1),3.4);light('Rim',(-1,3,2.2),550,(.74,.87,1),2.4)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False
s.render.resolution_x=s.render.resolution_y=384;s.render.resolution_percentage=100;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.world.color=(.06,.06,.06);s.view_settings.view_transform='AgX'
for i in range(12):
 obj.rotation_euler=(.12*sin(i*2*pi/12),i*2*pi/12,.22)
 s.render.filepath=os.path.join(out,f'{i:02d}.png');bpy.ops.render.render(write_still=True)
