// What lets electricity through, and how well. Without graphics. All numbers are measured ones.
export const WINDOWS = 60, PER = 6; // one window lights for every 1/6 millisiemens per centimetre: 10 mS/cm lights the whole town
const SALT = 58.44, LAM = [[0, 126.4], [.001, 123.7], [.005, 120.6], [.01, 118.5], [.02, 115.7], [.05, 111.0], [.1, 106.7], [.5, 93.6], [1, 85.8]]; // molar conductivity of table salt in water at 25 °C, S·cm²/mol
const lam = c => { let i = 1; while (i < LAM.length - 1 && LAM[i][0] < c) i++; const [a, x] = LAM[i - 1], [b, y] = LAM[i], u = (Math.sqrt(c) - Math.sqrt(a)) / (Math.sqrt(b) - Math.sqrt(a)); return x + (y - x) * Math.min(1, u); }; // it falls in a straight line with the root of the concentration
export const kappa = (grams, ml) => { const c = grams / SALT / (ml / 1000); return c * lam(c); }; // mS/cm of salt water
export const windows = k => Math.min(WINDOWS, Math.round(k * PER)), lit = (g, ml) => windows(kappa(g, ml));
export const gramsFor = (n, ml) => { let a = 0, b = 6; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (kappa(m, ml) * PER < n) a = m; else b = m; } return b; };
// kind: what moves in it. k in mS/cm; metals and melted salt are far above what the town needs
export const THINGS = {
  copper: { name: 'Copper', kind: 'electrons', k: 6e8 }, nail: { name: 'Iron nail', tag: 'Nail', kind: 'electrons', k: 1e8 }, foil: { name: 'Aluminium foil', tag: 'Foil', kind: 'electrons', k: 3.8e8 }, pencil: { name: 'Pencil core', tag: 'Pencil', kind: 'electrons', k: 1e5 },
  salty: { name: 'Salt water', kind: 'ions', k: 16 }, melt: { name: 'Melted salt', kind: 'ions', k: 3600 }, vinegar: { name: 'Vinegar', kind: 'ions', k: 1.4 }, tap: { name: 'Tap water', kind: 'ions', k: .5 },
  dry: { name: 'Dry salt', kind: 'none', k: 0 }, sugar: { name: 'Sugar water', kind: 'none', k: 0 }, alcohol: { name: 'Alcohol', kind: 'none', k: 0 }, duck: { name: 'Plastic duck', tag: 'Duck', kind: 'none', k: 0 } };
export const ORDER = Object.keys(THINGS), STREETS = ['electrons', 'ions', 'none'];
export const stars = (n, goal) => { const d = Math.abs(n - goal); return d <= 1 ? 3 : d <= 3 ? 2 : d <= 6 ? 1 : 0; };
