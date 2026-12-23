import bmesh
# ── eyes: carved iris and pupil, looking up into the light
def commit(o):
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    for m_ in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m_.name)
for sd, g_ in ((1, 'helper-l-eye'), (-1, 'helper-r-eye')):
    o = bpy.data.objects[g_]; commit(o); ids = np.unique(np.array(M['groups'][g_])); c_ = pose(v[ids].mean(0)); X = np.array([p.co[:] for p in o.data.vertices]); rr = np.linalg.norm(X - c_, axis=1).max()
    gz = pose(np.array([[0, 0, 0], [sd * GAZE[0] * 0 + GAZE[0], -1, GAZE[1]]], float)); gz = gz[1] - gz[0]; gz /= np.linalg.norm(gz); d_ = X - c_; ln_ = np.linalg.norm(d_, axis=1, keepdims=True); ca = np.arccos(np.clip((d_ / ln_) @ gz, -1, 1)); IR, PU = .62, .27
    dep = .05 * sm(IR + .02, IR - .05, ca) + .07 * sm(PU + .03, PU - .03, ca); X2 = X - d_ * dep[:, None]; o.data.vertices.foreach_set('co', X2.astype(np.float32).ravel())
    col = np.ones((len(X), 4)); tone = .66 - .60 * sm(IR + .03, IR - .02, ca) +   .10 * (.4 + .6 * sm(.1, -.25, d_[:, 2] / ln_[:, 0])) * sm(IR - .10, PU + .05, ca) * sm(PU, PU + .05, ca) - .20 * sm(PU + .03, PU - .02, ca) - .05 * (sm(IR + .03, IR, ca) - sm(IR - .02, IR - .07, ca)); col[:, :3] = np.clip(tone, .012, 1)[:, None]
    at = o.data.attributes.new('tone', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', col.astype(np.float32).ravel()); o.data.update()
nt = EYE.node_tree; an_ = nt.nodes.new('ShaderNodeAttribute'); an_.attribute_name = 'tone'; nt.links.new(an_.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = .08
# neutral surface to lay things on
tmp = obj('tmp', v, body, SKIN, 2); dg = bpy.context.evaluated_depsgraph_get(); em = tmp.evaluated_get(dg).to_mesh(); ev = np.array([x.co[:] for x in em.vertices]); tri = [tuple(p.vertices) for p in em.polygons]
full = BVHTree.FromPolygons(ev.tolist(), tri); noear = [f for f in tri if not (abs(ev[f[0]][0]) > .78 and -.5 < ev[f[0]][2] < .25 and -.75 < ev[f[0]][1] < -.05)]; bvh = BVHTree.FromPolygons(ev.tolist(), noear); bpy.data.objects.remove(tmp)
C0 = np.array([0, -.44, .16])
def cat(pts, n):   # smooth curve through points
    pts = np.asarray(pts, float); k = len(pts); q = np.concatenate([2 * pts[:1] - pts[1:2], pts, 2 * pts[-1:] - pts[-2:-1]]); out = []
    dl = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; tt = np.linspace(0, dl[-1], n)
    for t in tt: i = min(int(np.searchsorted(dl, t, 'right')) - 1, k - 2); u = (t - dl[i]) / (dl[i + 1] - dl[i]); a, b, c, d = q[i:i + 4]; out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out)
def sweep(name, cv, up, wd, th, m_, groove=0, seed=0, n=56, posed=True):   # a ribbon with a domed, combed top
    k = len(cv); T_ = np.gradient(cv, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True) + 1e-9; U_ = up - (up * T_).sum(1, keepdims=True) * T_; U_ /= np.linalg.norm(U_, axis=1, keepdims=True) + 1e-9; S_ = np.cross(T_, U_)
    g = np.random.default_rng(seed); ang = np.linspace(0, 2 * np.pi, n, endpoint=False); cx = np.cos(ang); cy = np.sin(ang); V_ = []; ph = g.random(4) * 6.3; tl = np.linspace(0, 1, k); f1, f2, f3 = 1.6 + g.random() * .9, 4.0 + g.random() * 1.6, 9 + g.random() * 3
    for i in range(k):
        x = np.sign(cx) * np.abs(cx) ** .85; dr = 1.2 * math.sin(tl[i] * 3 + ph[3]); gr = groove * (np.cos(x * math.pi * f1 + ph[0] + dr * .5) * .55 - np.abs(np.cos(x * math.pi * f2 * .5 + ph[1] - dr)) ** .6 * .55 + np.cos(x * math.pi * f3 + ph[2] + dr * 1.5) * .16) * (cy > -.2) * (1 - x * x) ** .5
        y = np.where(cy > 0, cy, cy * .55) * (1 + gr) - .35 * (x * x) * 1.0; V_.append(cv[i] + S_[i] * (x * wd[i])[:, None] + U_[i] * (y * th[i])[:, None])
    V_ = np.array(V_).reshape(-1, 3); F_ = [(i * n + a, i * n + (a + 1) % n, (i + 1) * n + (a + 1) % n, (i + 1) * n + a) for i in range(k - 1) for a in range(n)] + [tuple(range(n))[::-1], tuple((k - 1) * n + a for a in range(n))]
    V_ = pose(V_) if posed else V_; ms = bpy.data.meshes.new(name); ms.from_pydata(V_.tolist(), [], F_); o = bpy.data.objects.new(name, ms); bpy.context.collection.objects.link(o); ms.materials.append(m_)
    for p in ms.polygons: p.use_smooth = True
    s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1; return o
# ── brows: one solid sculpted stroke each
bx = np.linspace(0, 1, 26)
for sd in (-1, 1):
    x = np.interp(bx, [0, 1], BROW['x']); z = np.interp(bx, np.linspace(0, 1, len(BROW['z'])), BROW['z']); z = np.convolve(np.pad(z, 3, 'edge'), np.ones(7) / 7, 'valid'); C_, N_ = [], []
    for a, b in zip(x, z): h = full.ray_cast((sd * a, -4, b), (0, 1, 0)); C_.append(np.array(h[0])); N_.append(np.array(h[1]))
    wd = np.interp(bx, [0, .06, .22, .45, .75, 1], [.008, .020, .032, .034, .023, .002]) * BROW['w']; sweep('brow', np.array(C_), np.array(N_), wd, np.interp(bx, [0, .1, .6, 1], [.004, .016, .015, .003]), BROWM, .10, 3)
# ── lash lines: a graphic edge with a wing
for g_ in ('helper-l-eyelashes-2', 'helper-r-eyelashes-2', 'helper-l-eyelashes-1', 'helper-r-eyelashes-1'):
    ids = np.unique(np.concatenate([np.array(f) for f in M['groups'][g_]])); q = v[ids]; ds = np.array([full.find_nearest(p.tolist())[3] for p in q]); up_ = g_.endswith('2'); sl_ = ds <= np.quantile(ds, .34); nr_ = q[sl_]; dw_ = ds[sl_]
    sd = np.sign(nr_[0, 0]); ec = v[np.unique(np.array(M['groups']['helper-%s-eye' % g_[7]]))].mean(0)
    th_ = np.arctan2((nr_[:, 2] - ec[2]) * (1 if up_ else -1), -(nr_[:, 0] - ec[0]) * sd); keep = (th_ > -.6) & (th_ < 3.6); nr_, th_, dw_ = nr_[keep], th_[keep], dw_[keep]; o_ = np.argsort(th_); nr_, th_, dw_ = nr_[o_], th_[o_], np.exp(-dw_[o_] / .006)
    ts = np.linspace(th_[0], th_[-1], 13); A_ = np.array([(nr_ * (dw_ * np.exp(-((th_ - t) / .24) ** 2))[:, None]).sum(0) / (dw_ * np.exp(-((th_ - t) / .24) ** 2)).sum() for t in ts])
    if up_: e_ = A_[-1]; A_ = np.vstack([A_[:-1], e_ + np.array([sd * .035, .012, .024]), e_ + np.array([sd * .080, .040, .058]), e_ + np.array([sd * .125, .080, .094])])
    cv = cat(A_, 48); u_ = np.linspace(0, 1, 48); U0 = np.tile(np.array([0, -1, .5 if up_ else -.4]), (48, 1))
    if up_:
        for i_ in range(6, 48):
            h_ = full.ray_cast((cv[i_, 0], -4, cv[i_, 2]), (0, 1, 0)); k_ = min(1, max(0, (i_ - 34) / 5))
            if h_[0]: cv[i_, 1] = min(cv[i_, 1], h_[0][1]) * (1 - k_) + h_[0][1] * k_
        for _ in range(14): cv[1:-1] = (cv[:-2] + cv[1:-1] * 2 + cv[2:]) / 4
    cv = cv + np.array([0, -.020 if up_ else -.008, .006 if up_ else -.002])
    wd = np.interp(u_, [0, .15, .55, .75, 1], [.006, .015, .025, .023, .001]) if up_ else np.interp(u_, [0, .5, 1], [.002, .005, .004]); sweep('lash', cv, U0, wd, wd * (1.0 if up_ else .8), LASHM)
# ── hair: big combed locks
def lift(p, h_): q = bvh.find_nearest(list(p)); return np.array(q[0]) + np.array(q[1]) * h_
def outward(cv): d = cv - C0; return d / np.linalg.norm(d, axis=1, keepdims=True)
BUN = np.array(HAIRP['bun']); 
def line(ph): return np.interp(ph, np.radians([0, 14, 30, 46, 58, 68, 78, 88, 100, 116, 135, 180]), [.70, .70, .68, .60, .44, .24, .04, .09, .12, -.06, -.42, -.62])
def onhead(ph, z): d = np.array([math.sin(ph), -math.cos(ph), 0]); o_ = C0.copy(); o_[2] = z; h = bvh.ray_cast((o_ + d * 3).tolist(), (-d).tolist()); return np.array(h[0]) if h[0] is not None else o_ + d * .8
def comb(root, puff, seed, wd, th, wave=.05, end=None):   # from the hairline, over the skull, into the knot
    g = np.random.default_rng(seed); ax = BUN - C0; ax /= np.linalg.norm(ax); a = (root - C0) / np.linalg.norm(root - C0); al = math.acos(np.clip(a @ ax, -1, 1)); sd = np.cross(a, ax); sd /= np.linalg.norm(sd) + 1e-9; pts = []
    for s in range(12):
        u = s / 11; t = al * u * .93; w1 = math.sin(al - t) / math.sin(al); w2 = math.sin(t) / math.sin(al); d = a * w1 + ax * w2 + sd * wave * math.sin(u * 5 + g.random() * .2 + seed) * math.sin(u * 3.14); d /= np.linalg.norm(d); h = bvh.ray_cast((C0 + d * 4).tolist(), (-d).tolist()); r_ = np.linalg.norm(np.array(h[0]) - C0) if h[0] is not None else .9
        pts.append(C0 + d * (r_ + puff * math.sin(min(1, u * 1.5 + .12) * 1.57) * (1 - .35 * u) + .02 * min(1, u * 9) - .012 * (u == 0)))
    cv = cat(pts, 44); u = np.linspace(0, 1, 44); return sweep('lock', cv, outward(cv), wd * np.interp(u, [0, .12, .45, 1], [.30, .80, 1, .6]), th * np.interp(u, [0, .12, .5, 1], [.10, .7, 1, .9]), HAIR, .34, seed)
g0 = np.random.default_rng(int(A.get('hs', 5)))
# the scalp layer: swells out of the skin at the hairline, combed toward the knot
bax = BUN - C0; bax /= np.linalg.norm(bax); f1_ = np.cross(bax, [1, 0, 0]); f1_ /= np.linalg.norm(f1_); f2_ = np.cross(bax, f1_)
cs = obj('cap', v, body, HAIR, 4); commit(cs); X = np.array([p.co[:] for p in cs.data.vertices]); N0 = np.array([p.normal[:] for p in cs.data.vertices]); q_ = X - C0; ed = X[:, 2] - line(np.arctan2(np.abs(q_[:, 0]), -q_[:, 1])); az = np.arctan2(q_ @ f2_, q_ @ f1_); pol = np.arccos(np.clip((q_ / np.linalg.norm(q_, axis=1, keepdims=True)) @ bax, -1, 1)); sw = az + .10 * np.sin(pol * 4)
ear_ = (np.abs(X[:, 0]) > .78) & (X[:, 2] > -.5) & (X[:, 2] < .10) & (X[:, 1] > -.75) & (X[:, 1] < -.05)
rg = .5 * np.sin(sw * 17 + 1.5 * np.sin(sw * 5)) + .3 * np.sin(sw * 41 + 2 * np.sin(sw * 7)) + .2 * np.sin(sw * 83); hgt = .055 * sm(-.02, .22, ed) * (1 + .30 * rg) - .004; X2 = X + N0 * hgt[:, None]
bm = bmesh.new(); bm.from_mesh(cs.data); bm.verts.ensure_lookup_table(); kill = [bm.verts[i] for i in np.where((ed < -.035) | ear_ | (X[:, 2] < -.75))[0]]
for i, x in enumerate(bm.verts): x.co = X2[i]
bmesh.ops.delete(bm, geom=kill, context='VERTS'); PX = pose(np.array([x.co[:] for x in bm.verts]))
for x, p in zip(bm.verts, PX): x.co = p
bm.to_mesh(cs.data); bm.free(); cs.data.update()
PRF = ([0, .10, .35, .75, 1], [.25, .75, 1, .85, .45])
for i, ph in enumerate(np.radians(np.r_[np.arange(-160, 161, 20)] + 4.)):
    z = line(abs(ph)) + .05 + .16 * g0.random(); comb(onhead(ph, min(z, .92)), .055 + .05 * g0.random(), 200 + i, .15 + .06 * g0.random(), .040, .07)
for i in range(30): ph = math.radians(-165 + 330 * g0.random()); z = line(abs(ph)) + .02 + .25 * g0.random(); comb(onhead(ph, min(z, .95)), .10 + .05 * g0.random(), 300 + i, .030 + .03 * g0.random(), .022, .10)
def lock(pts, wd, th, seed, prof=None, up=None, kids=3):
    cv = cat(pts, 56); u = np.linspace(0, 1, 56); pr = prof or ([0, .15, .5, .8, 1], [.35, .8, 1, .7, .02]); U0 = outward(cv) if up is None else np.tile(np.array(up, float), (56, 1)); w_ = np.interp(u, *pr)
    w_ = np.convolve(np.pad(w_, 3, 'edge'), np.ones(7) / 7, 'valid'); w_[-1] = pr[1][-1]; sweep('lock', cv, U0, wd * w_, th * w_ ** .8, HAIR, .36, seed); g = np.random.default_rng(900 + seed); T_ = np.gradient(cv, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); S_ = np.cross(T_, U0); S_ /= np.linalg.norm(S_, axis=1, keepdims=True)
    for k in range(kids):   # thinner locks travel with it and part from it near the end
        o_ = (g.random() * 2 - 1) * .95; a_ = g.random() * 6; e_ = g.random() - .3; c2 = cv + S_ * (wd * w_ * (o_ + .25 * np.sin(u * 4 + a_)))[:, None] + U0 * (th * w_ * (.55 + .5 * np.sin(u * 3 + a_)))[:, None] + S_ * (np.sign(o_) * .025 * u ** 4 * e_ * 2)[:, None]
        sweep('fine', c2, U0, wd * (.16 + .16 * g.random()) * w_, th * .55 * w_ ** .8, HAIR, .25, seed * 7 + k, 24)
exec(open(D + 'locks.py').read())
