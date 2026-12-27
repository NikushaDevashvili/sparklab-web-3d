// How strong is a solution? Copper sulfate by weight and volume, and three food dyes by the drop. The colour follows the law of Beer and Lambert: every bit of dye takes away the same share of light.
export const SPOON = 2.5, MOL = 249.7, STEP = 25, FULL = 250; // grams in a spoon (copper sulfate with its crystal water), g/mol, mL in a splash, mL that fit
export const conc = (spoons, ml) => ml ? spoons * SPOON / MOL / ml * 1000 : 0; // mol per litre
export const percent = (spoons, ml) => ml ? spoons * SPOON / (ml + spoons * SPOON) * 100 : 0; // grams in 100 g
export const BLUE = [6.4, 2.5, .20]; // how much red, green and blue light 1 mol/L takes away in this glass
export const DYES = { c: { name: 'Blue dye', hex: '#1296d8', eps: [.30, .055, .015] }, m: { name: 'Red dye', hex: '#e0287d', eps: [.03, .29, .075] }, y: { name: 'Yellow dye', hex: '#f5c400', eps: [.004, .03, .34] } };
export const absorb = d => [0, 1, 2].map(i => d.c * DYES.c.eps[i] + d.m * DYES.m.eps[i] + d.y * DYES.y.eps[i]);
export const close1 = (a, b) => a && b ? Math.round(100 * Math.min(a / b, b / a)) : 0;
export const close3 = (d, e) => { const S = e.c + e.m + e.y, D = Math.abs(d.c - e.c) + Math.abs(d.m - e.m) + Math.abs(d.y - e.y); return Math.max(0, Math.round(100 * (1 - D / S))); };
export const secret = () => { const L = [[2, 6], [3, 6], [3, 8], [4, 6], [4, 10], [5, 6], [5, 8], [2, 8], [6, 8], [3, 10]]; const [s, k] = L[Math.random() * L.length | 0]; return { spoons: s, ml: k * STEP }; };
export const order = () => { for (;;) { const r = () => Math.random() * 7 | 0, e = { c: r(), m: r(), y: r() }, n = e.c + e.m + e.y; if (n >= 5 && n <= 13 && [e.c, e.m, e.y].filter(v => v > 0).length >= 2) return e; } };
