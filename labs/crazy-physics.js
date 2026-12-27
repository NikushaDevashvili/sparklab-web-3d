// Kinds of energy, machines that change one into another, and what a perfect heat engine can do.
export const KINDS = { height: '#3d8bff', motion: '#ff8a2b', electric: '#ffd21f', light: '#fff3b0', heat: '#ff3f33', chem: '#35c46a' };
export const MOD = { wheel: ['height', 'motion', .85], dynamo: ['motion', 'electric', .90], lamp: ['electric', 'light', .40], solar: ['light', 'electric', .20], motor: ['electric', 'motion', .90], steam: ['heat', 'motion', .10], burner: ['chem', 'heat', .90], heater: ['electric', 'heat', 1.0], cells: ['chem', 'electric', .90], lift: ['motion', 'height', .80] }; // typical values; the steam engine is a small one
export const START = { lake: 'height', sun: 'light', wood: 'chem' }, GOAL = { bell: 'motion', toast: 'heat', star: 'light', flag: 'height' };
export const fits = (s, L, g) => { let k = START[s]; for (const m of L) { if (!m || MOD[m][0] !== k) return false; k = MOD[m][1]; } return k === GOAL[g]; };
export const flow = L => { let e = 1000; return [1000, ...L.map(m => Math.round(e *= MOD[m][2]))]; }; // joules after every machine
export const wrongAt = (s, L, g) => { let k = START[s]; for (let i = 0; i < L.length; i++) { if (MOD[L[i]][0] !== k) return i; k = MOD[L[i]][1]; } return k === GOAL[g] ? -1 : L.length; };
export function ways(s, g, n, pool = Object.keys(MOD)) { const out = [], go = (k, L) => { if (L.length === n) { if (k === GOAL[g]) out.push(L); return; } for (const m of pool) if (!L.includes(m) && MOD[m][0] === k) go(MOD[m][1], [...L, m]); }; go(START[s], []); return out; }
const pick = a => a[Math.floor(Math.random() * a.length)], mix_ = a => [...a].sort(() => Math.random() - .5);
export function order(n, last) { for (let i = 0; i < 400; i++) { const s = pick(Object.keys(START)), g = pick(Object.keys(GOAL)); if (last && last.s === s && last.g === g) continue; const W = ways(s, g, n); if (!W.length || W.length > 4) continue; const w = pick(W), tray = mix_([...w, ...mix_(Object.keys(MOD).filter(m => !w.includes(m))).slice(0, 5 - w.length)]); return { s, g, n, sol: w, tray }; } return { s: 'lake', g: 'star', n: 3, sol: ['wheel', 'dynamo', 'lamp'], tray: ['lamp', 'wheel', 'motor', 'dynamo', 'solar'] }; }
export const lost = L => { const f = flow(L); return L.map((_, i) => f[i] - f[i + 1]); };
export function hunt(last) { for (let i = 0; i < 600; i++) { const o = order(3, last), l = lost(o.sol), m = Math.max(...l), b = [...l].sort((x, y) => y - x); if (b[0] - b[1] < 120) continue; return { ...o, worst: l.indexOf(m) }; } return { ...order(3), worst: 0 }; }
// a perfect engine between a hot and a cold place, °C
export const carnot = (h, c) => 1 - (c + 273.15) / (h + 273.15);
export function job(last) { for (let i = 0; i < 300; i++) { const h = 125 + 25 * Math.floor(Math.random() * 19), c = 10 * Math.floor(Math.random() * 9), e = Math.round(carnot(h, c) * 100); if (e < 20 || e > 62 || last && Math.abs(last - e) < 7) continue; return e; } return 40; }
