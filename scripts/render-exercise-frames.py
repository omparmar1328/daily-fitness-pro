import bpy, glob, json, math, os, sys
from mathutils import Vector, Quaternion, Matrix
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
path=os.environ.get('FITNESS_FBX')
if not path: raise RuntimeError('Set FITNESS_FBX to your licensed local FBX path.')
bpy.ops.import_scene.fbx(filepath=path, use_image_search=True)
rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
mesh=next(o for o in bpy.context.scene.objects if o.type=='MESH')
rig.animation_data_clear()
for p in rig.pose.bones:
 p.matrix_basis.identity()
 p.rotation_mode='QUATERNION'
bpy.context.view_layer.update()
bones={b.name.split('_walking_',1)[-1]:b for b in rig.pose.bones}
def head(key):return rig.matrix_world @ bones[key].head
def align(key, child, direction):
 b=bones[key]
 cur=head(child)-head(key)
 target=Vector(direction)
 if cur.length<1e-6 or target.length<1e-6:return
 q=cur.rotation_difference(target)
 world=(rig.matrix_world @ b.matrix).to_quaternion()
 correction=world.inverted() @ q @ world
 b.rotation_quaternion=b.rotation_quaternion @ correction
 bpy.context.view_layer.update()
def vec(a,b):
 # Motion coordinates are forward, up, lateral. Blender is right, back, up.
 d=[a[i]-b[i] for i in range(3)]
 return (d[2],-d[0],d[1])
def pose(p,name,phase):
 for b in rig.pose.bones:b.matrix_basis.identity()
 bpy.context.view_layer.update()
 align('hip','spine_01',vec(p['shoulder'],p['hip']))
 for l in p['limbs']:
  side='l' if l['s']>0 else 'r'
  for bone,child,a,c in [
   ('upperleg','lowerleg','knee','hip'),('lowerleg','foot','ankle','knee'),
   ('foot','ball','toe','ankle'),('upperarm','lowerarm','elbow','shoulder'),
   ('lowerarm','hand','wrist','elbow')]:
   direction=Vector(vec(l[a],l[c]))
   # Slight outward stance for standing barbell lifts.
   if bone in ['upperleg','lowerleg'] and ('Squat' in name or 'Deadlift' in name):
    direction.x += (1 if side=='l' else -1)*(.045 if bone=='upperleg' else .035)
   align(bone+'_'+side,child+'_'+side,direction)
 if 'Bench Press' in name:
  lateral=(head('upperarm_l')-head('upperarm_r')).normalized()
  up=(head('neck')-head('hip')).normalized()
  front=lateral.cross(up).normalized()
  shoulder=(head('upperarm_l')+head('upperarm_r'))/2
  width=.29 if 'Barbell' in name else .36*(1-phase)+.20*phase
  center=shoulder-up*(.12*(1-phase)+.02*phase)+front*(.24*(1-phase)+.56*phase)
  for side,sign in [('l',1),('r',-1)]:
   start=head('upperarm_'+side)
   wrist=center+lateral*(sign*width)-front*.045
   direction=wrist-start;dist=direction.length;direction.normalize()
   upper=(head('lowerarm_'+side)-start).length
   lower=(head('hand_'+side)-head('lowerarm_'+side)).length
   along=max(-upper,min(upper,(upper*upper-lower*lower+dist*dist)/(2*dist)))
   pole=lateral*(sign*.8)-up*.4-front*.5
   pole=(pole-direction*pole.dot(direction)).normalized()
   elbow=start+direction*along+pole*max(0,upper*upper-along*along)**.5
   align('upperarm_'+side,'lowerarm_'+side,elbow-start)
   align('lowerarm_'+side,'hand_'+side,wrist-head('lowerarm_'+side))
   align('hand_'+side,'index_01_'+side,front)

 if 'Squat' in name:
  shoulders=(head('upperarm_l')+head('upperarm_r'))/2
  up=(head('neck')-head('hip')).normalized()
  back=Vector((0,1,0));back=(back-up*back.dot(up)).normalized()
  barcenter=shoulders+back*.09+up*.025
  for side,sign in [('l',1),('r',-1)]:
   shoulder=head('upperarm_'+side)
   wrist=barcenter+Vector((sign*.38,0,-.06))
   direction=wrist-shoulder;dist=direction.length;direction.normalize()
   upper=(head('lowerarm_'+side)-shoulder).length
   lower=(head('hand_'+side)-head('lowerarm_'+side)).length
   along=(upper*upper-lower*lower+dist*dist)/(2*dist)
   height=max(0,upper*upper-along*along)**.5
   pole=Vector((sign*.3,.7,-1));pole=(pole-direction*pole.dot(direction)).normalized()
   elbow=shoulder+direction*along+pole*height
   align('upperarm_'+side,'lowerarm_'+side,elbow-shoulder)
   align('lowerarm_'+side,'hand_'+side,wrist-head('lowerarm_'+side))
   align('hand_'+side,'index_01_'+side,barcenter+Vector((sign*.38,0,0))-head('hand_'+side))
 if any(k in name for k in ['Squat','Barbell','Deadlift','Dumbbell','Pulldown','Pull-Ups','Knee Raises']) or name in ['Hammer Curl','Shoulder Press']:
  for side,sign in [('l',1),('r',-1)]:
   for finger in ['index','middle','ring','pinky']:
    for joint,angle in [(1,55),(2,55),(3,25)]:
     b=bones[f'{finger}_{joint:02d}_{side}']
     # Bend toward the palm in the rest coordinate system.
     axis=Vector((sign,0,0)).cross(Vector((0,0,-1))).normalized()
     restworld=(rig.matrix_world @ b.bone.matrix_local).to_quaternion()
     localaxis=restworld.inverted() @ axis
     b.rotation_quaternion=Quaternion(localaxis,math.radians(angle))
  bpy.context.view_layer.update()

def bounds():
 dep=bpy.context.evaluated_depsgraph_get();ob=mesh.evaluated_get(dep)
 # Evaluated bounding box is local to mesh; use actual vertices for floor contact.
 mat=ob.matrix_world
 pts=[mat @ v.co for v in ob.data.vertices]
 return min(v.z for v in pts),max(v.z for v in pts)
scene=bpy.context.scene
scene.render.engine='BLENDER_WORKBENCH'
scene.display.shading.light='STUDIO'
scene.display.shading.color_type='TEXTURE'
scene.display.shading.show_shadows=True
scene.display.shading.show_cavity=False
scene.display.shading.show_specular_highlight=True
scene.display.shading.background_type='WORLD'
scene.world.color=(0.18,0.22,0.23)
scene.render.resolution_x=320;scene.render.resolution_y=400;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
bpy.ops.object.camera_add()
cam=bpy.context.object;scene.camera=cam
cam.data.type='ORTHO';cam.data.ortho_scale=2.25
poses=json.load(open(os.environ['FITNESS_POSES']))
names=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(poses)
out=os.environ.get('FITNESS_RENDER_DIR','/tmp/fitness-renders');os.makedirs(out,exist_ok=True)

def worldhead(key):return rig.matrix_world @ bones[key].head
def cylinder(a,b,r,material):
 d=b-a
 bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=d.length,location=(a+b)/2)
 o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 o.data.materials.append(material);return o
def mat(name,color):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);return m
metal=mat('Steel',(.36,.40,.42));rubber=mat('Rubber',(.075,.085,.09))
props=[]
def clearprops():
 for o in props:bpy.data.objects.remove(o,do_unlink=True)
 props.clear()
def bar(center,axis,length,plate):
 axis=axis.normalized()
 props.append(cylinder(center-axis*length/2,center+axis*length/2,.015,metal))
 for s in [-1,1]:
  c=center+axis*(s*(length/2-.12 if plate>.1 else length/2-.035))
  props.append(cylinder(c-axis*.035,c+axis*.035,plate,rubber))
def grip(side):
 hand=head('hand_'+side)
 along=(head('index_01_'+side)-hand).normalized()
 b=bones['hand_'+side]
 rot=(rig.matrix_world @ b.matrix).to_quaternion() @ (rig.matrix_world @ b.bone.matrix_local).to_quaternion().inverted()
 down=rot @ Vector((0,0,-1))
 return hand+along*.065+down*.025
def worldpoint(v,p):
 return head('hip')+Vector(vec(v,p['hip']))
def oriented_pad(center, length, width, thickness, along, across=Vector((1,0,0))):
 z=along.normalized()
 x=(across-z*across.dot(z)).normalized()
 y=z.cross(x).normalized()
 bpy.ops.mesh.primitive_cube_add(size=1,location=center)
 o=bpy.context.object
 o.rotation_euler=Matrix((x,y,z)).transposed().to_quaternion().to_euler()
 o.scale=(width,thickness,length);o.data.materials.append(rubber);props.append(o)
def seat():
 hip=head('hip');up=(head('neck')-hip).normalized()
 lateral=(head('upperarm_l')-head('upperarm_r')).normalized()
 front=lateral.cross(up).normalized()
 horizontal=Vector((front.x,front.y,0)).normalized()
 oriented_pad(hip+horizontal*.01-Vector((0,0,.15)),.48,.48,.10,horizontal,lateral)
 oriented_pad(hip-front*.15+up*.27,.61,.47,.10,up,lateral)
 base=hip-Vector((0,0,.20))
 props.append(cylinder(base,base-Vector((0,0,.38)),.045,metal))
 props.append(cylinder(base-Vector((0,0,.38))-lateral*.23,base-Vector((0,0,.38))+lateral*.23,.035,metal))
def bench():
 hip=head('hip');neck=head('neck')
 up=(neck-hip).normalized()
 lateral=(head('upperarm_l')-head('upperarm_r')).normalized()
 front=lateral.cross(up).normalized()
 a=hip+up*.04-front*.16
 b=neck-up*.035-front*.16
 oriented_pad((a+b)/2,(b-a).length+.08,.44,.09,b-a,lateral)
 # A separate seat supports the pelvis on an inclined backrest.
 horizontal=Vector((0,-1,0))
 oriented_pad(hip-front*.10-Vector((0,0,.15)),.32,.43,.09,horizontal,lateral)
 floor=min(head('foot_l').z,head('foot_r').z)-.09
 for pt in [a,b]:
  base=Vector((pt.x,pt.y,floor))
  if (pt-base).length>.06:
   props.append(cylinder(pt,base,.035,metal))
   props.append(cylinder(base-lateral*.22,base+lateral*.22,.03,metal))
def legmachine(name):
 seat()
 lateral=(head('upperleg_l')-head('upperleg_r')).normalized()
 ankles=(head('foot_l')+head('foot_r'))/2
 if name=='Leg Press':
  toes=(head('ball_l')+head('ball_r'))/2
  along=(toes-ankles).normalized()
  normal=along.cross(lateral).normalized()
  hip=head('hip')
  if normal.dot(hip-ankles)<0:normal=-normal
  center=(ankles+toes)/2-normal*.075
  oriented_pad(center,.34,.62,.07,along,lateral)
  base=hip-Vector((0,0,.50))
  props.append(cylinder(base,center-normal*.06,.045,metal))
 else:
  knees=(head('lowerleg_l')+head('lowerleg_r'))/2
  shin=(knees-ankles).normalized()
  front=lateral.cross(shin).normalized()
  sign=1 if name=='Leg Extensions' else -1
  center=ankles+shin*.075+front*(sign*.065)
  props.append(cylinder(center-lateral*.23,center+lateral*.23,.065,rubber))
  props.append(cylinder(knees,center,.025,metal))
def scenery(name,p,fi):
 for shape in poses[name]['equipment'][fi]:
  if shape['type']!='line':continue
  color=shape['color']
  if poses[name]['guide']['kind']=='bench' and color=='#304e4b':continue
  a,b=[worldpoint(v,p) for v in shape['points']]
  if (b-a).length<.005:continue
  if color=='#435b59':
   bpy.ops.mesh.primitive_cube_add(size=1,location=(a+b)/2)
   o=bpy.context.object;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
   o.scale=(.32,.09,(b-a).length+.06);o.data.materials.append(rubber);props.append(o)
  else:
   radius={'#647b78':.026,'#849894':.009,'#304e4b':.035}[color]
   props.append(cylinder(a,b,radius,metal if color!='#304e4b' else rubber))
def pullbar(name):
 left=grip('l');right=grip('r')
 axis=(left-right).normalized()
 center=(left+right)/2
 extent=(left-right).length/2+.14
 props.append(cylinder(center-axis*extent,center+axis*extent,.018,metal))
 if name in ['Pull-Ups','Hanging Knee Raises']:
  for sign in [-1,1]:
   end=center+axis*(sign*(extent-.025))
   props.append(cylinder(end,end-Vector((0,0,2.3)),.03,metal))
 else:
  hip=head('hip')
  oriented_pad(hip-Vector((0,0,.15)),.43,.45,.09,Vector((0,-1,0)))
  props.append(cylinder(hip-Vector((0,0,.20)),hip-Vector((0,0,.60)),.045,metal))
  knees=(head('lowerleg_l')+head('lowerleg_r'))/2
  padcenter=knees+Vector((0,.06,.13))
  props.append(cylinder(padcenter-axis*.21,padcenter+axis*.21,.055,rubber))
  props.append(cylinder(center,Vector((center.x,center.y,2.22)),.009,metal))
def equipment(name,p,fi):
 clearprops()
 if poses[name]['guide']['kind'] in ['pulldown','pullup','kneeraise']:
  pullbar(name);return
 if poses[name]['guide']['kind'] in ['legpress','extension','legcurl']:
  legmachine(name);return
 if poses[name]['guide']['kind']=='bench':bench()
 if 'Squat' in name:
  shoulders=(worldhead('upperarm_l')+worldhead('upperarm_r'))/2
  up=(worldhead('neck')-worldhead('hip')).normalized()
  back=Vector((0,1,0));back=(back-up*back.dot(up)).normalized()
  bar(shoulders+back*.09+up*.025,Vector((1,0,0)),2.0,.19)
 elif 'Barbell' in name or 'Deadlift' in name:
  center=(grip('l')+grip('r'))/2
  bar(center,Vector((1,0,0)),2.0,.19)
 elif 'Dumbbell' in name or name=='Hammer Curl' or name=='Shoulder Press':
  sides=['l'] if 'Single-' in name else ['l','r']
  for side in sides:
   center=grip(side)
   axis=worldhead('index_01_'+side)-worldhead('pinky_01_'+side)
   bar(center,axis,.29,.075)
 elif poses[name]['guide']['kind'] in ['bench','fly','triceps','row','pulldown','pullup','kneeraise','legpress','extension','legcurl','crunch','reversecrunch','deadbug','sidecrunch','calf','raise','curl']:
  scenery(name,p,fi)
def getbounds():
 dep=bpy.context.evaluated_depsgraph_get();ob=mesh.evaluated_get(dep);matr=ob.matrix_world
 pts=[matr @ v.co for v in ob.data.vertices]
 return Vector(tuple(min(v[i] for v in pts) for i in range(3))),Vector(tuple(max(v[i] for v in pts) for i in range(3)))
for name in names:
 folder=os.path.join(out,name);os.makedirs(folder,exist_ok=True)
 frames=poses[name]['frames']
 anchors=[];lowers=[];uppers=[]
 for fi,p in enumerate(frames):
  pose(p,name,fi/8);lo,hi=getbounds()
  # Keep the feet in place for standing movements; the hip anchors floor work.
  if poses[name]['guide']['kind'] in ['bench','crunch','reversecrunch','deadbug','sidecrunch','legpress','extension','legcurl','pulldown','pullup','kneeraise','row']:
   anchor=worldhead('hip').copy()
  else:anchor=(worldhead('foot_l')+worldhead('foot_r'))/2
  anchor.z=lo.z
  if poses[name]['guide']['kind'] in ['pullup','kneeraise']:
   anchor=(head('hand_l')+head('hand_r'))/2
  anchors.append(anchor)
  lowers.append(lo-anchor);uppers.append(hi-anchor)
 low=Vector(tuple(min(v[i] for v in lowers) for i in range(3)))
 high=Vector(tuple(max(v[i] for v in uppers) for i in range(3)))
 middle=(low+high)/2
 # A fixed orthographic scale for every frame and angle.
 span=max(high.z-low.z, high.x-low.x, high.y-low.y)
 cam.data.ortho_scale=max(1.75,span*1.28)
 if 'Squat' in name or 'Barbell' in name or 'Deadlift' in name:
  cam.data.ortho_scale=max(cam.data.ortho_scale,2.85)
 for fi,p in enumerate(frames):
  pose(p,name,fi/8);equipment(name,p,fi)
  center=anchors[fi]+middle
  for ai in range(8):
   ang=2*math.pi*ai/8
   cam.location=center+Vector((4*math.sin(ang),-4*math.cos(ang),.30))
   cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
   scene.render.filepath=os.path.join(folder,'%02d-%02d.png'%(ai,fi))
   bpy.ops.render.render(write_still=True)
 print('FINISHED',name,flush=True)
 clearprops()
