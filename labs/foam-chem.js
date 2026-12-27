// The chemistry, kept apart from the drawing. 2 H2O2 -> 2 H2O + O2
const STRONG = [[3, .89, 4.2], [6, 1.8, 3], [12, 3.68, 2.2], [30, 9.79, 1.55]]; // per cent, mol per litre, seconds
export const molar = pc => STRONG.find(s => s[0] === pc)[1];
const between = (m, k) => { let i = 0; while (i < 2 && STRONG[i + 1][1] < m) i++; const a = STRONG[i], b = STRONG[i + 1], t = Math.max(0, Math.min(1, (m - a[1]) / (b[1] - a[1]))); return a[k] + (b[k] - a[k]) * t; };
export function plan({ ml, mol, cat, soap }) {
  const m = ml ? mol / (ml / 1000) : 0, pc = Math.round(between(m, 0)); let tau = between(m, 2), done = 1;
  if (cat === 'yeast') { tau *= 1.35; done = pc <= 7 ? 1 : pc <= 14 ? .8 : .45; } // strong peroxide damages the enzyme in yeast
  const o2 = mol * done / 2 * 24;
  return { pc, tau, o2, foam: soap ? o2 * .95 : 0, hot: Math.min(100, 20 + mol * done * 98200 * .85 / (4.4 * Math.max(ml, 1))) };
}
export const gone = x => 1 - (1 + x) * Math.exp(-x); // share that has reacted after x time constants
