// Cloud chamber: three kinds of tracks. The chamber is round, 20 cm wide (6 units, 1 unit = 3.3 cm).
export const KIND = {
  alpha: { name: 'Alpha particle', look: 'Thick and short', c: '#ff9a3c', why: 'Heavy and slow. It hits so many molecules that it stops after 4 cm.' },
  beta: { name: 'Electron', look: 'Thin and wiggly', c: '#4fb0ff', why: 'Very light. Every push throws it off its way.' },
  muon: { name: 'Muon from the sky', look: 'Thin and straight', c: '#7fe0a0', why: 'Born high above us, nearly as fast as light. Nothing here can stop it.' } };
export const KS = Object.keys(KIND), RAD = 3, H = .55, CM = 20 / 6; // floor of the chamber
// tracks per second in the box: background (muons and electrons, a little radon), and what the stone adds. Real boxes show about this many.
export const RATE = { muon: .85, beta: .75, alpha: .30 }, STONE = { alpha: 1.7, beta: 1.3 };
export const SHIELD = { none: { alpha: 1, beta: 1 }, paper: { alpha: 0, beta: .97 }, alu: { alpha: 0, beta: .03 }, lead: { alpha: 0, beta: 0 } }; // paper 0.1 mm, aluminium 3 mm, lead 5 cm
const R = Math.random, r = (a, b) => a + R() * (b - a);
const inside = p => Math.hypot(p[0], p[2]) < RAD - .12;
export function track(kind, o = {}) { // list of points [x, y, z]; o.from, o.dir, o.max (longest way), o.wall (x where a sheet stops it)
  const n = 120, P = []; let a = o.dir ?? r(0, 6.283), x, z, y = r(.06, H - .1), len, st;
  if (kind === 'muon') { a = o.dir ?? r(0, 6.283); const c = o.through || [r(-1.6, 1.6), r(-1.6, 1.6)], L = 3.2; for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * 2 * L, p = [c[0] + Math.cos(a) * u, y + u * .03, c[1] + Math.sin(a) * u]; if (inside(p)) P.push(p); } return P; }
  [x, z] = o.from || (() => { const q = r(0, 6.283), m = 2.1 * Math.sqrt(R()); return [Math.cos(q) * m, Math.sin(q) * m]; })(); len = kind === 'alpha' ? r(1.0, 1.35) : r(1.6, 4.2); st = len / n; let k = 0;
  for (let i = 0; i < n; i++) { P.push([x, y, z]); if (kind === 'alpha') a += i > n * .9 ? r(-.06, .06) : 0; else { k += r(-.05, .05); k *= .94; a += k + (R() < .02 ? r(-.7, .7) : 0) * (.4 + i / n); } x += Math.cos(a) * st; z += Math.sin(a) * st; if (!inside([x, y, z]) || o.wall !== undefined && x > o.wall) break; } return P;
}
