/*
  The sitter. Nobody modelled for this head: it is a formula.
  Run `node sculpt.mjs` to carve it again; it writes head.bin.gz next to this file.

  1. head(p) is a signed distance field built from ellipsoids and cones.
  2. Surface nets turn the field into a mesh.
  3. Gold is let loose from both eyes and spreads over the mesh, downhill first.
     Each vertex remembers when the gold reaches it.
*/
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const TILT = 5 * Math.PI / 180;                       // head thrown back by this much
const DOWN = [0, -Math.cos(TILT), -Math.sin(TILT)];    // world "down" seen from the head
const STEP = 0.0155, CLOSED = process.argv.includes('closed');   // `node sculpt.mjs closed` shuts her eyes

// ── Distance helpers ─────────────────────────────────────────────────
const { abs, max, min, sqrt, hypot, sin, cos, exp } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => {
  x -= cx; y -= cy; z -= cz;
  const k0 = hypot(x / rx, y / ry, z / rz), k1 = hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return k1 < 1e-6 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
};
const cap = (x, y, z, a, b, r1, r2) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  const px = x - a[0], py = y - a[1], pz = z - a[2];
  const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
  return hypot(px - bx * h, py - by * h, pz - bz * h) - (r1 + (r2 - r1) * h);
};
const along = (o, d, t) => [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];

// ── Anatomy (right half; x is mirrored) ──────────────────────────────
const EYE = [0.27, 0.03, 0.605], EYE_R = 0.172;
const FWD = [0, -Math.sin(TILT), Math.cos(TILT)];
const NECK0 = [0, -0.42, -0.20];
const NECK1 = along(NECK0, DOWN, 1.15);
const NOTCH = along(along(NECK0, DOWN, 1.08), FWD, 0.25);
const SHOULDER = (() => { const s = along(along(NECK0, DOWN, 1.50), FWD, 0.0); s[0] = 1.10; return s; })();
const CHEST = along(along(NECK0, DOWN, 2.05), FWD, 0.02);
const TRAP = along(NECK0, DOWN, 0.75);

export function almond(x, y) {                          // heavy, calm lids; outer corner a little higher
  const u = (x - EYE[0]) / 0.150, v = y - EYE[1] - (x - EYE[0]) * 0.13;
  return max(v - 0.066 * (1 - u * u), -0.056 * (1 - u * u) - v) * 0.8;
}
export function eyeball(x, y, z) { return hypot(abs(x) - EYE[0], y - EYE[1], z - EYE[2]) - EYE_R; }

export function hair(px, y, z) {                        // combed back wet, tied low
  const x = abs(px);
  const line = 0.05 + (y > 0 ? 0.80 * y - 0.18 * max(y - 0.45, 0) : 0.9 * y) - 0.10 * exp(-(((x - 0.50) / 0.12) ** 2)) * clamp(y * 3, 0, 1);
  const lineF = min(line, 0.60) + 3 * max(y - 0.50, 0);
  let d = ell(x, y, z, 0, 0.42, -0.14, 0.755, 0.845, 0.93);
  d = smax(d, max((z - lineF) * 0.6, (0.60 + 0.25 * x * x - y) * 0.75 + min(0, z - 0.42) * 2.2), 0.07);
  d = smin(d, ell(x, y, z, 0, -0.16, -1.06, 0.27, 0.25, 0.20), 0.07);
  return d;
}
export function suit(px, y, z) {
  const x = abs(px);
  let n = cap(x, y, z, NECK0, NECK1, 0.285, 0.315);
  n = smin(n, cap(x, y, z, [0, TRAP[1], TRAP[2] - 0.05], SHOULDER, 0.17, 0.21), 0.30);
  n = smin(n, cap(x, y, z, [0, CHEST[1], CHEST[2]], [0.62, CHEST[1], CHEST[2]], 0.50, 0.44), 0.35);
  const t = (y - NECK0[1]) * DOWN[1] + (z - NECK0[2]) * DOWN[2], f = (y - NECK0[1]) * FWD[1] + (z - NECK0[2]) * FWD[2];
  return smax(n - 0.022, 0.60 + f * 0.30 - t, 0.02);    // high collar, lower at the front
}
export function skin(px, y, z) {
  const x = abs(px);
  let d = ell(x, y, z, 0, 0.40, -0.12, 0.72, 0.80, 0.90);                       // cranium
  d = smin(d, ell(x, y, z, 0, 0.40, 0.32, 0.52, 0.46, 0.47), 0.25);             // forehead
  d = smin(d, ell(x, y, z, 0, -0.20, 0.27, 0.50, 0.70, 0.50), 0.22);            // face
  d = smin(d, cap(x, y, z, [0.40, -0.44, -0.02], [0.08, -0.83, 0.52], 0.10, 0.10), 0.28);  // jaw
  d = smin(d, ell(x, y, z, 0, -0.845, 0.600, 0.115, 0.09, 0.10), 0.20);         // chin
  d = smin(d, ell(x, y, z, 0.345, -0.17, 0.50, 0.19, 0.15, 0.185), 0.24);       // cheek
  d = smax(d, -ell(x, y, z, 0.68, -0.58, 0.60, 0.14, 0.24, 0.24), 0.34);
  d = smin(d, cap(x, y, z, [0.10, 0.20, 0.735], [0.42, 0.225, 0.56], 0.05, 0.05), 0.15);    // brow
  d = smax(d, -ell(x, y, z, 0.27, 0.05, 0.87, 0.17, 0.10, 0.125), 0.13);        // socket
  d = smax(d, -ell(x, y, z, 0.115, 0.05, 0.86, 0.035, 0.08, 0.07), 0.09);
  // Nose
  d = smin(d, cap(x, y, z, [0, 0.16, 0.735], [0, -0.165, 0.872], 0.034, 0.042), 0.12);
  d = smin(d, ell(x, y, z, 0, -0.188, 0.912, 0.047, 0.045, 0.054), 0.07);
  d = smin(d, ell(x, y, z, 0.057, -0.222, 0.848, 0.034, 0.034, 0.056), 0.05);
  d = smax(d, -ell(x, y, z, 0.034, -0.258, 0.862, 0.016, 0.020, 0.032), 0.02);
  // Mouth, closed, giving nothing away
  d = smin(d, ell(x, y, z, 0, -0.51, 0.60, 0.23, 0.23, 0.185), 0.16);
  d = smax(d, -cap(x, y, z, [0, -0.32, 0.86], [0, -0.41, 0.845], 0.008, 0.014), 0.045);
  d = smin(d, cap(x, y, z, [0.036, -0.468, 0.778], [0.185, -0.505, 0.672], 0.042, 0.012), 0.035);
  d = smin(d, cap(x, y, z, [0, -0.563, 0.772], [0.170, -0.518, 0.680], 0.054, 0.013), 0.035);
  d = smax(d, -cap(x, y, z, [0, -0.514, 0.835], [0.198, -0.508, 0.700], 0.004, 0.003), 0.022);
  d = smax(d, -ell(x, y, z, 0, -0.665, 0.84, 0.13, 0.04, 0.06), 0.09);
  // Eyelids
  const e = hypot(x - EYE[0], y - EYE[1], z - EYE[2]), front = z - EYE[2];
  if (front > -0.05) {
    d = smin(d, e - (EYE_R + 0.022), 0.05);
    const fold = abs(almond(x, y) - 0.038);
    if (y > EYE[1]) d += 0.006 * exp(-(fold * fold) / 0.00022) * clamp(front * 8, 0, 1);
    if (!CLOSED) d = smax(d, -max(almond(x, y), 0.02 - front), 0.026);
    else { const u = (x - EYE[0]) / 0.155, l = y - EYE[1] + 0.045 * (1 - u * u) - (x - EYE[0]) * 0.10; d += 0.012 * exp(-(l * l) / 0.00009) * clamp(1.15 - u * u, 0, 1) * clamp(front * 8, 0, 1); }
  }
  // Ear
  {
    const S = 0.86, ex = (x - 0.635) / S, ey = (y + 0.03) / S, ez = (z + 0.06) / S;
    const a = 0.26, yy = ey * cos(a) + ez * sin(a), zz = -ey * sin(a) + ez * cos(a), xx = ex - 0.045 + zz * 0.45;
    const rim = hypot(yy / 0.235, zz / (0.135 + yy * 0.12));
    let ear = max((rim - 1) * 0.135, abs(xx) - 0.020);
    ear = smin(ear, hypot((rim - 0.93) * 0.135, xx - 0.022) - 0.021, 0.03);
    ear = smin(ear, hypot((rim - 0.56) * 0.135, xx - 0.012) - 0.016, 0.03);
    ear = smax(ear, -ell(xx, yy, zz, 0.05, -0.03, 0.03, 0.055, 0.085, 0.06), 0.03);
    ear = smin(ear, ell(xx, yy, zz, 0.012, -0.03, 0.105, 0.022, 0.04, 0.03), 0.03);
    d = smin(d, ear * S, 0.04);
  }
  let n = cap(x, y, z, NECK0, NECK1, 0.285, 0.315);
  n = smin(n, cap(x, y, z, [0.46, -0.36, -0.20], [0.07, NOTCH[1], NOTCH[2]], 0.05, 0.035), 0.14);
  d = smin(d, n, 0.13);
  return d + 0.003 * sin(px * 5.1 + 1.3) * sin(y * 4.3 + 0.4) * sin(z * 4.7);
}
const head = (x, y, z) => min(skin(x, y, z), eyeball(x, y, z), hair(x, y, z), suit(x, y, z));

// ── Surface nets ─────────────────────────────────────────────────────
const LO = [-1.45, -2.55, -1.40], HI = [1.45, 1.34, 1.10];
const N = LO.map((l, i) => Math.ceil((HI[i] - l) / STEP) + 1);
console.time('field');
const F = new Float32Array(N[0] * N[1] * N[2]).fill(1);
const id = (i, j, k) => i + N[0] * (j + N[1] * k);
const B = 8;
for (let k = 0; k < N[2]; k += B) for (let j = 0; j < N[1]; j += B) for (let i = 0; i < N[0]; i += B) {
  const c = head(LO[0] + (i + B / 2) * STEP, LO[1] + (j + B / 2) * STEP, LO[2] + (k + B / 2) * STEP);
  const far = abs(c) > STEP * B * 1.1 + 0.05;
  for (let kk = k; kk < min(k + B, N[2]); kk++) for (let jj = j; jj < min(j + B, N[1]); jj++) for (let ii = i; ii < min(i + B, N[0]); ii++) {
    F[id(ii, jj, kk)] = far ? c : head(LO[0] + ii * STEP, LO[1] + jj * STEP, LO[2] + kk * STEP);
  }
}
console.timeEnd('field');
const vid = new Int32Array(F.length).fill(-1), P = [], I = [];
const corner = [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
const edges = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
for (let k = 0; k < N[2] - 1; k++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) {
  const v = corner.map(c => F[id(i + c[0], j + c[1], k + c[2])]);
  let s = 0; for (const q of v) if (q < 0) s++;
  if (s === 0 || s === 8) continue;
  let x = 0, y = 0, z = 0, n = 0;
  for (const [a, b] of edges) if ((v[a] < 0) !== (v[b] < 0)) {
    const t = v[a] / (v[a] - v[b]), A = corner[a], C = corner[b];
    x += A[0] + (C[0] - A[0]) * t; y += A[1] + (C[1] - A[1]) * t; z += A[2] + (C[2] - A[2]) * t; n++;
  }
  vid[id(i, j, k)] = P.length;
  P.push([LO[0] + (i + x / n) * STEP, LO[1] + (j + y / n) * STEP, LO[2] + (k + z / n) * STEP]);
}
const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
for (let k = 1; k < N[2] - 1; k++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) {
  const s = F[id(i, j, k)] < 0;
  if (s !== F[id(i + 1, j, k)] < 0) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], !s);
  if (s !== F[id(i, j + 1, k)] < 0) quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], !s);
  if (s !== F[id(i, j, k + 1)] < 0) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], !s);
}
const V = P.length;
const grad = (f, p, e = 0.004) => {
  const g = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)];
  const l = hypot(...g) || 1; return g.map(q => q / l);
};
const NR = P.map(p => {                                    // pull onto the true surface, then take its normal
  for (let q = 0; q < 2; q++) { const g = grad(head, p), d = clamp(head(...p), -STEP, STEP) * 0.7; for (let a = 0; a < 3; a++) p[a] -= g[a] * d; }
  return grad(head, p);
});
// Occlusion: how quickly the field opens up along the normal
const AO = P.map((p, i) => {
  const n = NR[i]; let o = 0, w = 0;
  for (const h of [0.03, 0.07, 0.14, 0.26, 0.42]) { const k = 1 / (1 + h * 5); o += k * clamp(head(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h) / h, 0, 1); w += k; }
  return o / w;
});
const HAIR = P.map(p => clamp(0.5 + (min(skin(...p), suit(...p)) - hair(...p)) / 0.05, 0, 1)), SUIT = P.map(p => clamp(0.5 + (min(skin(...p), hair(...p)) - suit(...p)) / 0.05, 0, 1));
const WET = P.map(p => eyeball(...p) < 0.006 ? 1 : 0);      // 1 on the eyeballs

// ── Let the gold go ──────────────────────────────────────────────────
console.time('gold');
const nb = Array.from({ length: V }, () => new Set());
for (let t = 0; t < I.length; t += 3) for (let a = 0; a < 3; a++) { nb[I[t + a]].add(I[t + (a + 1) % 3]); nb[I[t + (a + 1) % 3]].add(I[t + a]); }
const NB = nb.map(s => [...s]);
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lips = [];
for (let i = 0; i < V; i++) if (CLOSED ? eyeball(...P[i]) < 0.04 && abs(P[i][1] - EYE[1] + 0.04) < 0.02 && P[i][2] > EYE[2] : !WET[i] && NB[i].some(j => WET[j])) lips.push(i);
function pourGold(G, lying) {
const river = new Float32Array(V);
for (let w = 0; w < (lying ? 26 : 14); w++) {                             // rivulets: walkers that prefer downhill
  const side = w % 2 ? 1 : -1, across = -0.10 + ((w >> 1) % 7) * 0.034;
  const spill = lips.filter(i => P[i][0] * side > 0 && (lying ? abs(P[i][0]) > EYE[0] + 0.05 || abs(P[i][0]) < EYE[0] - 0.10 : P[i][1] < EYE[1] && abs(abs(P[i][0]) - EYE[0] - across) < 0.02));
  let at = spill[(rnd() * spill.length) | 0] ?? lips[(rnd() * lips.length) | 0], drift = [rnd() - .5, rnd() - .5, rnd() - .5], width = 0.022 + rnd() * 0.03;
  for (let s = 0; s < 260; s++) {
    for (const j of NB[at]) river[j] = max(river[j], width > 0.036 ? 0.7 : 0.3);
    river[at] = 1;
    let best = -1, bs = -1e9;
    for (const j of NB[at]) {
      const d = [P[j][0] - P[at][0], P[j][1] - P[at][1], P[j][2] - P[at][2]], l = hypot(...d) || 1;
      const sc = dot(d, G) / l + dot(d, drift) / l * 1.1 + (rnd() - .5) * 0.7 - (WET[j] ? 3 : 0) - river[j] * 0.10;
      if (sc > bs) { bs = sc; best = j; }
    }
    if (best < 0) break;
    drift = drift.map(q => q * 0.97 + (rnd() - .5) * 0.16);
    at = best;
  }
}
for (let r = 0; r < 2; r++) { const c = river.slice(); for (let i = 0; i < V; i++) { let s = c[i] * 2, n = 2; for (const j of NB[i]) { s += c[j]; n++; } river[i] = max(s / n, c[i] * .92); } }
const T = new Float64Array(V).fill(1e9), heap = [];
const push = (t, i) => { heap.push([t, i]); let c = heap.length - 1; while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let c = 0; for (;;) { let m = c; for (const q of [2 * c + 1, 2 * c + 2]) if (q < heap.length && heap[q][0] < heap[m][0]) m = q; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return r; };
for (let i = 0; i < V; i++) if ((CLOSED ? eyeball(...P[i]) < 0.045 && P[i][1] < EYE[1] - 0.03 && P[i][2] > EYE[2] : WET[i] && (lying || P[i][1] < EYE[1]))) { T[i] = 0; push(0, i); }
while (heap.length) {
  const [t, i] = pop(); if (t > T[i]) continue;
  for (const j of NB[i]) {
    const d = [P[j][0] - P[i][0], P[j][1] - P[i][1], P[j][2] - P[i][2]], l = hypot(...d);
    const slope = dot(d, G) / (l || 1);
    const cost = (slope > 0 ? 1.5 - slope * 0.8 : 1.5 - slope * 3.2) * (river[j] > 0.45 ? 0.15 : 3.2);
    const nt = t + l * cost;
    if (nt < T[j]) { T[j] = nt; push(nt, j); }
  }
}
let tm = 0; for (const t of T) if (t < 1e8) tm = max(tm, t);
return { T, tm, river };
}
const A = pourGold(DOWN, false), Z = pourGold([0, 0, -1], true);
console.timeEnd('gold');

// ── Write: vertices reordered for compression, positions as 16-bit ints ──
const order = new Int32Array(V).fill(-1), back = []; for (const i of I) if (order[i] < 0) { order[i] = back.length; back.push(i); }
const U = back.length, q16 = new Uint16Array(U * 3), oct = new Int8Array(U * 4), at8 = new Uint8Array(U * 4), bt8 = new Uint8Array(U * 4), idx = new Int32Array(I.length);
back.forEach((o, i) => {
  for (let a = 0; a < 3; a++) { q16[i * 3 + a] = Math.round((P[o][a] - LO[a]) / (HI[a] - LO[a]) * 65535); oct[i * 4 + a] = Math.round(NR[o][a] * 127); }
  const enc = (R) => clamp(sqrt(min(R.T[o], R.tm) / R.tm), 0, 1) * 255;
  at8.set([AO[o] * 255, enc(A), WET[o] * 255, clamp(A.river[o], 0, 1) * 255], i * 4);
  bt8.set([HAIR[o] * 255, SUIT[o] * 255, enc(Z), clamp(Z.river[o], 0, 1) * 255], i * 4);
});
let prev = 0; I.forEach((v, i) => { idx[i] = order[v] - prev; prev = order[v]; });
const hd = Buffer.alloc(32); hd.writeUInt32LE(U, 0); hd.writeUInt32LE(I.length, 4); [...LO, ...HI].forEach((v, i) => hd.writeFloatLE(v, 8 + i * 4));
const pad = b => Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]);
const buf = Buffer.concat([hd, ...[q16, oct, at8, bt8, idx].map(a => pad(Buffer.from(a.buffer)))]);
const gz = gzipSync(buf, { level: 9 });
writeFileSync(new URL(CLOSED ? './her-closed.bin.gz' : './her.bin.gz', import.meta.url), gz);
console.log({ grid: N, vertices: U, triangles: I.length / 3, kb: (gz.length / 1024) | 0, reach: [A.tm, Z.tm] });
