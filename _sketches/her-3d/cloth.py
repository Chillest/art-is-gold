# a plain high collar, so the neck reads as a column
nv = np.zeros_like(v)
for f in body: 
    q = v[f]; n = np.cross(q[1] - q[0], q[2] - q[0]); nv[f] += n
nv /= np.linalg.norm(nv, axis=1, keepdims=True) + 1e-9
cf = [f for f in body if v[f][:, 2].mean() < -1.2]
cl_ = obj('cloth', v + nv * .03, cf, CLOTH, 0); import bmesh
bpy.context.view_layer.objects.active = cl_; ms = cl_.modifiers.new('s', 'SUBSURF'); ms.levels = 2; bpy.ops.object.modifier_apply(modifier='s')
bm = bmesh.new(); bm.from_mesh(cl_.data); NK = Vector((0, -.32, 1)).normalized(); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, -.25, -1.66), plane_no=NK, clear_outer=True)
for x in bm.verts: x.co = pose(np.array(x.co))
bm.to_mesh(cl_.data); bm.free()
s_ = cl_.modifiers.new('t', 'SOLIDIFY'); s_.thickness = .05; s_.offset = 1; s_ = cl_.modifiers.new('b', 'BEVEL'); s_.width = .015; s_.segments = 3; s_.limit_method = 'ANGLE'
