// shape + subdivide
export const mix = (M, P) => { const v = Float32Array.from(M.v); for (let [k, w] of Object.entries(P)) { const names = k.startsWith('l-') ? [k, 'r' + k.slice(1)] : k.includes('-left-') ? [k, k.replace('-left-', '-right-')] : [k];
  for (const n of names) { const t = M.targets[n]; if (!t) { console.error('no target', n); continue; } for (let a = 0; a < t.i.length; a++) for (let c = 0; c < 3; c++) v[t.i[a] * 3 + c] += t.x[a * 3 + c] * w; } } return v; };
// Catmull-Clark on quads (tris repeated last index are fine), with boundary rule. attr = extra per-vertex channels
export function cc(pos, faces) { const n = pos.length / 3, P = Array.from(pos), E = new Map(), fp = []; const add = (x, y, z) => { P.push(x, y, z); return P.length / 3 - 1; };
  for (const f of faces) { let x = 0, y = 0, z = 0; for (const i of f) { x += pos[i * 3]; y += pos[i * 3 + 1]; z += pos[i * 3 + 2]; } fp.push(add(x / f.length, y / f.length, z / f.length)); }
  faces.forEach((f, k) => { for (let a = 0; a < f.length; a++) { const i = f[a], j = f[(a + 1) % f.length], key = i < j ? i * 1e6 + j : j * 1e6 + i; let e = E.get(key); if (!e) E.set(key, e = { i, j, f: [], id: 0 }); e.f.push(fp[k]); } });
  const Q = new Float64Array(n * 3), Rr = new Float64Array(n * 3), nf = new Uint16Array(n), ne = new Uint16Array(n), bd = new Float64Array(n * 3), nb = new Uint8Array(n);
  faces.forEach((f, k) => { for (const i of f) { nf[i]++; for (let c = 0; c < 3; c++) Q[i * 3 + c] += P[fp[k] * 3 + c]; } });
  for (const e of E.values()) { const m = [0, 1, 2].map(c => (pos[e.i * 3 + c] + pos[e.j * 3 + c]) / 2); let q = m; if (e.f.length === 2) q = m.map((v, c) => v / 2 + (P[e.f[0] * 3 + c] + P[e.f[1] * 3 + c]) / 4); else for (const i of [e.i, e.j]) { nb[i]++; for (let c = 0; c < 3; c++) bd[i * 3 + c] += m[c]; }
    e.id = add(...q); for (const i of [e.i, e.j]) { ne[i]++; for (let c = 0; c < 3; c++) Rr[i * 3 + c] += m[c]; } }
  for (let i = 0; i < n; i++) { const k = nf[i]; if (!k) continue; for (let c = 0; c < 3; c++) P[i * 3 + c] = nb[i] ? (nb[i] === 2 ? bd[i * 3 + c] / 4 + pos[i * 3 + c] / 2 : pos[i * 3 + c]) : (Q[i * 3 + c] / k + 2 * Rr[i * 3 + c] / ne[i] + (k - 3) * pos[i * 3 + c]) / k; }
  const out = []; faces.forEach((f, k) => { const L = f.length; for (let a = 0; a < L; a++) { const i = f[a], j = f[(a + 1) % L], h = f[(a + L - 1) % L], K = (p, q) => E.get(p < q ? p * 1e6 + q : q * 1e6 + p).id; out.push([i, K(i, j), fp[k], K(h, i)]); } });
  return [Float32Array.from(P), out]; }
export function compact(pos, faces) { const m = new Map(), P = []; const F = faces.map(f => f.map(i => { let j = m.get(i); if (j === undefined) { j = m.size; m.set(i, j); P.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); } return j; })); return [Float32Array.from(P), F, m]; }
export const tris = F => { const o = []; for (const f of F) { o.push(f[0], f[1], f[2]); if (f.length > 3 && f[3] !== f[2]) o.push(f[0], f[2], f[3]); } return o; };
