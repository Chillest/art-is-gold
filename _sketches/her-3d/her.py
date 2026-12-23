# Blender: her, in clay.  blender -b --factory-startup -P her.py -- views=hero,front res=900 spp=64 out=clay
import bpy, json, math, sys, numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
A = dict(a.split('=', 1) for a in sys.argv[sys.argv.index('--') + 1:]) if '--' in sys.argv else {}
rng = np.random.default_rng(7); D = __import__('os').path.dirname(__import__('os').path.abspath(__file__)).replace('\\', '/') + '/'
M = json.load(open(D + 'mh.json')); P = json.load(open(D + 'shape.json')); P.update(json.loads(A.get('P', '{}')))
v = np.array(M['v'], float).reshape(-1, 3)
for k, w in P.items():
    for n in ([k, 'r' + k[1:]] if k.startswith('l-') else [k, k.replace('-left-', '-right-')] if '-left-' in k else [k]):
        t = M['targets'][n]; np.add.at(v, np.array(t['i'], int), np.array(t['x'], float).reshape(-1, 3) * w)
le = np.unique(np.array(M['groups']['helper-l-eye'])); re = np.unique(np.array(M['groups']['helper-r-eye']))
EY = v[le][:, 1].mean(); v[:, 1] -= EY; v = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)          # eyes at z = 0, face to -y
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
# ── pose: the turn is spread through the neck
YAW, PITCH, ROLL = [math.radians(float(a)) for a in A.get('head', '-24,-11,5').split(',')]; TORSO = math.radians(float(A.get('torso', '-24')))
PIV = np.array([0, -.25, -1.25])
def pose(p):
    p = np.asarray(p, float); one = p.ndim == 1; p = p.reshape(-1, 3).copy(); w = sm(-2.15, -.85, p[:, 2])
    def rot(p, ax, ang, c):
        q = p - c; s, co = np.sin(ang), np.cos(ang); i, j = [(1, 2), (2, 0), (0, 1)][ax]; a, b = q[:, i].copy(), q[:, j].copy(); q[:, i] = a * co - b * s; q[:, j] = a * s + b * co; return q + c
    p = rot(p, 0, PITCH * w, PIV); p = rot(p, 1, ROLL * w, PIV); p = rot(p, 2, YAW * w + TORSO, np.array([0, -.30, 0])); return p[0] if one else p
def obj(name, pts, faces, mat, sub=2):
    ids = np.unique(np.concatenate([np.array(f) for f in faces])); r = {int(i): n for n, i in enumerate(ids)}
    m = bpy.data.meshes.new(name); m.from_pydata(pts[ids].tolist(), [], [[r[i] for i in dict.fromkeys(f)] for f in faces]); m.validate(); o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o)
    for p in m.polygons: p.use_smooth = True
    m.materials.append(mat)
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def mat(name, col, rough, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    for k, x in kw.items(): b.inputs[k.replace('_', ' ')].default_value = x
    return m
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
SKIN = mat('skin', (.52, .43, .37), .55, Subsurface_Weight=.12, Subsurface_Scale=.12); EYE = mat('eye', (.60, .54, .49), .18); HAIR = mat('hair', (.13, .105, .09), .42); CLOTH = mat('cloth', (.17, .15, .14), .75)
body = [f for f in M['groups']['body'] if v[f][:, 2].min() > -3.6 and abs(v[f][:, 0]).max() < 2.6]
bodyO = obj('body', pose(v), body, SKIN, 3)
for g in ('helper-l-eye', 'helper-r-eye'): obj(g, pose(v), M['groups'][g], EYE, 3)
exec(open(D + 'hair.py').read())
exec(open(D + 'cloth.py').read())
# ── light: one big unseen screen, high on the left; a thin cool edge from behind
S = bpy.context.scene; S.render.engine = 'CYCLES'
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.055, .050, .052, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .55
def area(loc, to, sx, sy, e, col):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = e; l.color = col; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); o.visible_camera = False; return o
area((-6.6, -1.3, 4.0), (0, -.4, -.2), 3.2, 2.2, 1300, (1, .90, .78)); area((5.5, 6.5, 3.5), (0, 0, -.3), 1.2, 6, 900, (.72, .82, 1)); area((3, -9, -4), (0, 0, -1), 6, 3, 90, (1, .8, .65))
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
cp = bpy.context.preferences.addons['cycles'].preferences; S.cycles.device = 'CPU'
for t in ('OPTIX', 'CUDA'):
    try:
        cp.compute_device_type = t; cp.get_devices(); on = [d for d in cp.devices if d.type == t]
        if on:
            for d in cp.devices: d.use = d.type == t
            S.cycles.device = 'GPU'; print('GPU', t); break
    except Exception as e: print('no', t, e)
S.cycles.samples = int(A.get('spp', 48)); S.cycles.use_denoising = True; S.cycles.max_bounces = 5
try: S.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(cam); S.camera = cam; cd.sensor_fit = 'VERTICAL'
# yaw (0 = camera in front of the world), elevation, look-at x, z, frame height, aspect
VIEWS = {'hero': (7, -1, -.60, -.36, 2.75, 16 / 9), 'front': (-46, 0, 0, -.35, 3.6, .8), 'q': (0, 0, 0, -.35, 3.6, .8), 'side': (44, 0, 0, -.35, 3.6, .8), 'back': (150, 5, 0, -.35, 3.6, .8), 'face': (-20, -2, 0, -.15, 2.1, 1.1)}
VIEWS.update({k: tuple(x) for k, x in json.loads(A.get('V', '{}')).items()})
R = int(A.get('res', 720))
for n in A.get('views', 'hero').split(','):
    yaw, el, cx, cz, H, asp = VIEWS[n]; yaw, el = math.radians(yaw), math.radians(el); fl = math.radians(18); d = H / 2 / math.tan(fl / 2); cd.angle = fl
    right = Vector((math.cos(yaw), math.sin(yaw), 0)); tgt = right * cx + Vector((0, 0, cz)); cam.location = tgt + Vector((math.sin(yaw) * math.cos(el), -math.cos(yaw) * math.cos(el), math.sin(el))) * d; cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
    S.render.resolution_y = R; S.render.resolution_x = int(R * asp); S.render.filepath = D + 'out/' + A.get('out', 'clay') + '-' + n + '.png'; bpy.ops.render.render(write_still=True)
if 'save' in A: bpy.ops.wm.save_as_mainfile(filepath=D + A['save'])
