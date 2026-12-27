// The mathematics of the water squares, kept apart from the drawing so that it can be checked on its own.
// Lengths are in units (the side of one little square), water is measured in little squares. Every tank is equally deep, so area stands for volume.
export const solve = (a, b, deg) => { // the triangle with short sides a and b and the corner between them. AB lies flat, C hangs below, squares stand outwards on all three sides
  const g = deg * Math.PI / 180, cc = deg === 90 ? a * a + b * b : a * a + b * b - 2 * a * b * Math.cos(g), c = Math.sqrt(cc), cosA = (b * b + cc - a * a) / (2 * b * c), A = [-c / 2, 0], B = [c / 2, 0], C = [-c / 2 + b * cosA, -b * Math.sqrt(Math.max(0, 1 - cosA * cosA))];
  const sq = (P, Q) => { const dx = Q[0] - P[0], dy = Q[1] - P[1]; return [P, Q, [Q[0] + dy, Q[1] - dx], [P[0] + dy, P[1] - dx]]; }; // outward, when the triangle is walked round anticlockwise
  const S = { a: sq(C, B), b: sq(A, C), c: sq(B, A) }, all = [...S.a, ...S.b, ...S.c]; let m = [0, 0]; for (let i = 1; i < 900; i++) { let far = all[0], d = 0; for (const p of all) { const e = Math.hypot(p[0] - m[0], p[1] - m[1]); if (e > d) { d = e; far = p; } } m = [m[0] + (far[0] - m[0]) / (i + 1), m[1] + (far[1] - m[1]) / (i + 1)]; }
  const mv = p => [p[0] - m[0], p[1] - m[1]]; for (const k in S) S[k] = S[k].map(mv);
  return { a, b, c, deg, A: mv(A), B: mv(B), C: mv(C), S, cap: { a: a * a, b: b * b, c: cc }, R: Math.max(...all.map(p => Math.hypot(...mv(p)))), hole: { a: mv(B), b: mv(A) } }; // hole: the opening from each small square into the third one
};
export const area = P => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
export function below(P, u, h) { // the part of a shape under the line p·u = h
  const out = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], dp = p[0] * u[0] + p[1] * u[1] - h, dq = q[0] * u[0] + q[1] * u[1] - h; if (dp <= 0) out.push(p); if (dp < 0 && dq > 0 || dp > 0 && dq < 0) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return out;
}
export function level(P, u, w) { // how high does this much water stand in this shape? u points up
  let lo = Infinity, hi = -Infinity; for (const p of P) { const d = p[0] * u[0] + p[1] * u[1]; lo = Math.min(lo, d); hi = Math.max(hi, d); } if (w <= 0) return lo; if (w >= area(P) - 1e-9) return hi;
  for (let i = 0; i < 34; i++) { const m = (lo + hi) / 2; if (area(below(P, u, m)) < w) lo = m; else hi = m; } return (lo + hi) / 2;
}
// Water: w holds how much is in each square, blue how much of that came from the blue one. Nothing is ever added or lost while it flows.
export const createWater = () => ({ w: { a: 0, b: 0, c: 0 }, blue: { a: 0, b: 0, c: 0 }, flow: { a: 0, b: 0 }, top: { a: 0, b: 0, c: 0 } });
export function flow(T, W, th, dt) { // one moment with the wheel turned by th
  const u = [Math.sin(th), Math.cos(th)], up = p => p[0] * u[0] + p[1] * u[1], move = (i, j, v) => { v = Math.min(v, W.w[i], T.cap[j] - W.w[j]); if (v <= 0) return 0; const f = W.blue[i] / W.w[i]; W.w[i] -= v; W.w[j] += v; W.blue[i] -= v * f; W.blue[j] += v * f; if (W.w[i] < 1e-7) { W.w[j] += W.w[i]; W.blue[j] += W.blue[i]; W.w[i] = W.blue[i] = 0; } return v; };
  for (const k of ['a', 'b', 'c']) W.top[k] = level(T.S[k], u, W.w[k]); const H = {}, c0 = W.top.c, has = k => W.w[k] > 1e-7;
  for (const k of ['a', 'b']) { const y = up(T.hole[k]), i = has(k) ? Math.max(W.top[k], y) : y, j = has('c') ? Math.max(c0, y) : y, d = i - j; H[k] = i; let v = 0; if (d > 1e-6) v = move(k, 'c', dt * (1.5 * Math.sqrt(d) + .3)); else if (d < -1e-6) v = -move('c', k, dt * (1.5 * Math.sqrt(-d) + .3)); W.flow[k] += (v / dt - W.flow[k]) * Math.min(1, dt * 14); }
  if (T.cap.c - W.w.c < 1e-6) { const d = H.a - H.b; if (Math.abs(d) > .01) { const [i, j] = d > 0 ? ['a', 'b'] : ['b', 'a'], y = up(T.hole[i]); if (W.top[i] > y) move(i, j, Math.min(dt * Math.sqrt(Math.abs(d)) * .8, Math.abs(d) * .4)); } } // the third square is full: it passes the pressure on, and the two rests come to the same height
}
