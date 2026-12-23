# hair: combed back off the face along the skull, gathered at the nape, then falling free
tmp = obj('tmp', v, body, SKIN, 2); dg = bpy.context.evaluated_depsgraph_get(); em = tmp.evaluated_get(dg).to_mesh(); ev = np.array([x.co[:] for x in em.vertices]); tri = [tuple(p.vertices) for p in em.polygons]
full = BVHTree.FromPolygons(ev.tolist(), tri); noear = [f for f in tri if not (abs(ev[f[0]][0]) > .78 and -.5 < ev[f[0]][2] < .25 and -.75 < ev[f[0]][1] < -.05)]; bvh = BVHTree.FromPolygons(ev.tolist(), noear); nr = np.array([x.normal[:] for x in em.vertices]); bpy.data.objects.remove(tmp)
C0 = np.array([0, -.44, .16]); AX = np.array([0, 1, -.30]); AX /= np.linalg.norm(AX)
def line(ph):   # hairline height by angle from the face (0) to the nape (pi)
    return np.interp(ph, np.radians([0, 14, 30, 46, 58, 68, 78, 88, 100, 116, 135, 180]), [.66, .665, .66, .57, .40, .20, .02, .22, .30, .16, -.40, -.66])
def edge(p): q = p - C0; return p[..., 2] - line(np.arctan2(np.abs(q[..., 0]), -q[..., 1]))
fa = np.array([f if len(f) == 4 else f + (f[-1],) for f in tri]); ctr = ev[fa].mean(1); a1 = np.linalg.norm(np.cross(ev[fa[:, 1]] - ev[fa[:, 0]], ev[fa[:, 2]] - ev[fa[:, 0]]), axis=1)
ok = (edge(ctr) > 0) & (ctr[:, 2] > -.8); wgt = a1 * ok * (1 + 2.2 * np.exp(-np.clip(edge(ctr), 0, 9) * 9)); wgt /= wgt.sum()
N = int(A.get('hair', 16000)); fi = rng.choice(len(fa), N, p=wgt); a, b = rng.random((2, N, 1)); q4 = ev[fa[fi]]; root = (q4[:, 0] * (1 - a) + q4[:, 1] * a) * (1 - b) + (q4[:, 3] * (1 - a) + q4[:, 2] * a) * b
KN = np.array([0, .30, -.42]); L1, L2 = 26, 34; K = L1 + L2
NC = 420; cent = root[rng.choice(N, NC, replace=False)]; cid = np.argmin(((root[:, None] - cent[None]) ** 2).sum(-1), 1) if N * NC < 2e7 else None
ch = rng.random((NC, 6)); R6 = rng.random((N, 6)); path = np.zeros((N, K, 3))
for i in range(N):
    p = root[i].copy(); c = cid[i]; lift = .012 + .030 * ch[c, 0] + .012 * R6[i, 0]; pts = [p]
    al = np.arccos(np.clip(np.dot((p - C0) / np.linalg.norm(p - C0), AX), -1, 1)); step = max(al - .42, .1) * .95 / (L1 - 9)
    for s in range(1, L1 - 8):
        d = p - C0; d /= np.linalg.norm(d); t = AX - np.dot(AX, d) * d; t /= np.linalg.norm(t) + 1e-6; side = np.cross(d, t)
        t = t + side * (.10 * math.sin(s * .45 + ch[c, 1] * 6.3) * (ch[c, 2] - .5) * 2)
        p = p + t * step; h = bvh.find_nearest(p.tolist()); w = min(1, s / 5)
        if h[0] is not None: n = np.array(h[1]); p = np.array(h[0]) + n * (lift * w + .055 * w * math.sin(math.pi * min(1, s / (L1 - 9))) * max(0, .4 + n[2]))
        pts.append(p)
    # gather at the nape
    rad = .10; an = math.atan2(p[0] - KN[0], p[2] - KN[2] + .15); g = KN + np.array([math.sin(an) * rad * (.35 + .65 * ch[c, 3]), (R6[i, 1] - .5) * .05 + .04 * ch[c, 4], math.cos(an) * rad * .7 * (.35 + .65 * ch[c, 3])])
    t0 = (pts[-1] - pts[-2]) * 6; p0 = pts[-1]; t1 = np.array([0, .35, -.25])
    for s in range(1, 9): u = s / 8; h0 = 2*u**3 - 3*u*u + 1; h1 = u**3 - 2*u*u + u; pts.append(h0 * p0 + h1 * t0 + (1 - h0) * g + (u**3 - u*u) * t1)
    path[i, :L1] = np.array(pts)[:L1]
P1 = pose(path[:, :L1].reshape(-1, 3)).reshape(N, L1, 3); knot = P1[:, -1].mean(0); fwd = pose(np.array([KN, KN + np.array([0, .3, 0])])); back = fwd[1] - fwd[0]; back[2] = 0; back /= np.linalg.norm(back); sidev = np.array([-back[1], back[0], 0])
# the fall: heavy, one slow S, opening towards the ends
LEN = 2.5; off = P1[:, -1] - knot; cl = cid; ln = LEN * (.72 + .28 * ch[cl, 5]) * (.9 + .1 * R6[:, 2])
for s in range(L2):
    u = (s + 1) / L2; z = -ln * u; ap = 1 + 2.0 * sm(.0, .9, u); env = sm(0, .35, u)
    x = back * (.30 * sm(0, .16, u) - .10 * sm(.2, .8, u))[..., None] if False else back * (.30 * float(sm(0, .16, u)) - .16 * float(sm(.25, .9, u))) + sidev * (.13 * math.sin(u * 4.2 + .4) * float(env))
    wav = np.stack([np.sin(u * 7 + ch[cl, 1] * 6.3 + R6[:, 3] * .5), np.sin(u * 8 + ch[cl, 2] * 6.3 + R6[:, 4] * .5), np.zeros(N)], 1) * (.055 * float(env) * (.4 + ch[cl, 3]))[:, None]
    path[:, L1 + s] = knot + off * ap + x + wav + np.stack([np.zeros(N), np.zeros(N), z], 1)
path[:, :L1] = P1
# a few single hairs that escaped at the nape and temple
NW = 22; wis = np.zeros((NW, K, 3)); cand = np.where((np.abs(edge(root)) < .04) & (np.abs(root[:, 0]) > .45) & (root[:, 1] > -.75))[0]
for i in range(NW):
    q = root[rng.choice(cand)]; p = pose(q); n = p - pose(C0); n[2] = 0; n /= np.linalg.norm(n); l_ = .5 + .9 * rng.random(); g_ = rng.random(4)
    for s in range(K): u = s / (K - 1); wis[i, s] = p + n * (.05 + .10 * g_[0]) * math.sin(min(1, u * 1.6) * 1.57) + back * .10 * u + np.array([.05 * math.sin(u * 5 + g_[1] * 6) - .05 * math.sin(g_[1] * 6), .05 * math.sin(u * 4 + g_[2] * 6) - .05 * math.sin(g_[2] * 6), -l_ * u])
allp = np.concatenate([path, wis]); r = np.interp(np.linspace(0, 1, K), [0, .08, .85, 1], [.55, 1, .8, .15]) * .0046
hc = bpy.data.hair_curves.new('hair'); hc.add_curves([K] * len(allp)); hc.attributes['position'].data.foreach_set('vector', allp.astype(np.float32).ravel())
ra = hc.attributes.get('radius') or hc.attributes.new('radius', 'FLOAT', 'POINT'); ra.data.foreach_set('value', np.tile(r, len(allp)).astype(np.float32)); hc.materials.append(HAIR); ho = bpy.data.objects.new('hair', hc); bpy.context.collection.objects.link(ho)

# brows and lashes
def strands(name, S_, rad):
    k = S_.shape[1]; h = bpy.data.hair_curves.new(name); h.add_curves([k] * len(S_)); h.attributes['position'].data.foreach_set('vector', S_.astype(np.float32).ravel()); ra = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT')
    ra.data.foreach_set('value', np.tile(np.linspace(1, .15, k) * rad, len(S_)).astype(np.float32)); h.materials.append(HAIR); o = bpy.data.objects.new(name, h); bpy.context.collection.objects.link(o)
BX, BZ = [.115, .20, .30, .39, .475], np.array(json.loads(A.get('brow', '[0.165,0.195,0.215,0.212,0.165]'))); br = []
for sd in (-1, 1):
    for i in range(300):
        u = rng.random() ** .85; x = .115 + .36 * u; th = np.interp(u, [0, .15, .6, 1], [.006, .019, .014, .002]); z = np.interp(x, BX, BZ) + (rng.random() - .5) * 2 * th
        dr = np.array([.55 + u * .6, 0, .75 * (1 - u) - .25 * u + (rng.random() - .5) * .25]); dr /= np.linalg.norm(dr); ln_ = .066 * (1 - .35 * u) * (.55 + .45 * min(1, u * 5)); st = []
        for k in range(5):
            q = np.array([x, 0, z]) + dr * ln_ * k / 4; h = full.ray_cast((sd * q[0], -4, q[2]), (0, 1, 0)); st.append(np.array(h[0]) + np.array(h[1]) * (.004 + .008 * math.sin(k / 4 * 3.1)))
        br.append(st)
strands('brow', pose(np.array(br).reshape(-1, 3)).reshape(-1, 5, 3), .0021)
la = []
for g_ in ('helper-l-eyelashes-1', 'helper-r-eyelashes-1', 'helper-l-eyelashes-2', 'helper-r-eyelashes-2'):
    ids = np.unique(np.concatenate([np.array(f) for f in M['groups'][g_]])); q = v[ids]; ds = np.array([full.find_nearest(p.tolist())[3] for p in q]); up = q[:, 2].mean() > (.02)
    nb_ = 14; lo_, hi_ = np.abs(q[:, 0]).min(), np.abs(q[:, 0]).max(); near_ = q[ds <= np.quantile(ds, .34)]; farv = q[ds >= np.quantile(ds, .72)]; near_ = near_[np.argsort(near_[:, 0])]; farv = farv[np.argsort(farv[:, 0])]
    print('lash', g_, len(q), len(near_), len(farv), round(q[:, 2].mean(), 3), ds.min().round(3), ds.max().round(3)); I_ = lambda A_, t: np.array([np.interp(t, np.linspace(0, 1, len(A_)), A_[:, c]) for c in range(3)])
    for i in range(110 if up else 34):
        u = rng.random(); a_ = I_(near_, u); b_ = I_(farv, np.clip(u + (rng.random() - .5) * .07, 0, 1)); f_ = (1.0 if up else .28) * (.75 + .25 * rng.random()); d_ = (b_ - a_) * f_
        la.append([a_ + d_ * t + np.array([0, 0, (.020 if up else -.008) * t * t]) for t in (0, .3, .6, .8, 1)])
strands('lash', pose(np.array(la).reshape(-1, 3)).reshape(-1, 5, 3), .0030)
