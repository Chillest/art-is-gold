import { readFileSync as R, readdirSync as D, writeFileSync as W, statSync as S } from 'fs';
const B = '../makehuman/makehuman/data/', v = [], groups = {}; let g;
for (const l of R(B + '3dobjs/base.obj', 'utf8').split('\n')) { const p = l.trim().split(/\s+/);
  if (p[0] === 'v') v.push(+p[1], +p[2], +p[3]); else if (p[0] === 'g') g = p[1]; else if (p[0] === 'f' && !g.startsWith('joint')) (groups[g] ||= []).push(p.slice(1, 5).map(s => parseInt(s) - 1)); }
const targets = {}; const walk = d => { for (const f of D(d)) { const p = d + '/' + f; if (S(p).isDirectory()) walk(p); else if (f.endsWith('.target')) { const i = [], x = []; for (const l of R(p, 'utf8').split('\n')) { if (!l || l[0] === '#') continue; const q = l.trim().split(/\s+/).map(Number); if (q.length < 4) continue; i.push(q[0]); x.push(q[1], q[2], q[3]); } targets[f.replace('.target', '')] = { i, x }; } } }; walk(B + 'targets');
for (const k of ['helper-skirt', 'helper-tights', 'helper-genital', 'helper-tongue']) delete groups[k];
W('mh.json', JSON.stringify({ v, groups, targets })); console.log(v.length / 3, Object.keys(targets).length, Object.fromEntries(Object.entries(groups).map(([k, a]) => [k, a.length])));
