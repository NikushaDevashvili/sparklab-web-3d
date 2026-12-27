// Protons, neutrons, electrons. Stable neutron numbers of the first twenty elements (IUPAC tables), shells, ions and a few famous nuclei that do not last.
export const E = [null, ['H', 'Hydrogen', [0, 1]], ['He', 'Helium', [2, 1]], ['Li', 'Lithium', [4, 3]], ['Be', 'Beryllium', [5]], ['B', 'Boron', [6, 5]], ['C', 'Carbon', [6, 7]], ['N', 'Nitrogen', [7, 8]], ['O', 'Oxygen', [8, 9, 10]], ['F', 'Fluorine', [10]], ['Ne', 'Neon', [10, 11, 12]], ['Na', 'Sodium', [12]], ['Mg', 'Magnesium', [12, 13, 14]], ['Al', 'Aluminium', [14]], ['Si', 'Silicon', [14, 15, 16]], ['P', 'Phosphorus', [16]], ['S', 'Sulfur', [16, 17, 18, 20]], ['Cl', 'Chlorine', [18, 20]], ['Ar', 'Argon', [22, 18, 20]], ['K', 'Potassium', [20, 22]], ['Ca', 'Calcium', [20, 22, 23, 24, 26, 28]]]; // the first number is the most common one
export const el = p => p === 78 ? ['Pt', 'Platinum', [117, 116, 118]] : p === 79 ? ['Au', 'Gold', [118]] : E[p] || null;
export const stable = (p, n) => !!el(p)?.[2].includes(n), common = p => el(p)[2][0];
export const LAST = { '1,2': '12 years', '6,8': '5700 years', '19,21': 'a billion years', '4,3': '53 days', '11,11': '2.6 years', '15,17': '14 days' }; // half-lives
export const holds = (p, n) => { const s = el(p)?.[2]; return !s ? 0 : n < Math.min(...s) - 2 ? -1 : n > Math.max(...s) + 3 ? 1 : 0; }; // −1: far too few neutrons, 1: no more neutron stays
export const shells = e => { if (e > 20) return e === 78 ? [2, 8, 18, 32, 17, 1] : [2, 8, 18, 32, 18, 1]; const o = []; for (const c of [2, 8, 8, 2]) { if (e <= 0) break; o.push(Math.min(e, c)); e -= c; } return o; };
export const sup = q => !q ? '' : (Math.abs(q) > 1 ? '²³⁴⁵⁶⁷⁸⁹'[Math.abs(q) - 2] || '' : '') + (q > 0 ? '⁺' : '⁻');
const ION = { 3: 1, 8: -2, 9: -1, 11: 1, 12: 2, 13: 3, 16: -2, 17: -1, 19: 1, 20: 2 };
export function order(prev) { // turn one atom into another with 2 to 6 moves
  for (;;) { const p = 2 + (Math.random() * 18 | 0), L = [...el(p)[2]], n = L[Math.random() * L.length | 0], q = Math.random() < .55 && ION[p] ? ION[p] : 0, e = p - q; const d = () => (Math.random() * 5 | 0) - 2, a = { p: p + (Math.random() * 3 | 0) - 1, n: n + d(), e: e + d() }; if (a.p < 1 || a.p > 20 || a.n < 0 || a.e < 0 || a.e > 20 || holds(a.p, a.n)) continue; const m = Math.abs(a.p - p) + Math.abs(a.n - n) + Math.abs(a.e - e); if (m >= 2 && m <= 6 && p !== prev) return { p, n, e, q, from: a, m }; }
}
