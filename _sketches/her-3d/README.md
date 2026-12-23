# Her, in 3D (work in progress for No. 001)

Clay study: anatomy from the MakeHuman base mesh and targets (CC0), shaped by `shape.json` into a face
that is nobody's likeness, then haired, dressed, posed and lit in Blender 5.2.

1. Put the MakeHuman `data` folder at `../makehuman/makehuman/data/` and run `node pack.mjs` (writes `mh.json`, not committed).
2. `blender -b --factory-startup -P her2.py -- views=hero,front,q,side res=900 spp=96`

`her2.py` is the current, stylised version (big sculpted locks in `locks.py`); `her.py` is the first, realistic study.
