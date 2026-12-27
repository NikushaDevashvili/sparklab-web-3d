// The numbers of the rice experiment: exact counts (BigInt), and what that much rice weighs, fills and looks like. No graphics here, so it can be checked alone.
export const MG = 25, ML = .03125; // one grain: 25 milligrams. A litre of rice weighs 800 grams, so one grain takes up 0.03125 millilitres
export const ROOM = { floor: 56, high: 3 }; // a classroom of 7 by 8 metres, 3 metres high
export const SLOPE = .7; // poured rice makes a cone of about 35 degrees: height = 0.7 × radius
export const YEAR = 563.4e6; // tonnes of rice grown in the world in a year (FAO, 2025/26, milled)
export const RULES = { double: n => 1n << BigInt(n - 1), one: n => BigInt(n), hundred: n => 1n + 100n * BigInt(n - 1) };
export const grains = (n, rule = 'double') => n < 1 ? 0n : RULES[rule](n); // grains on square n, 1 to 64
export function total(n, rule = 'double') { const N = BigInt(Math.max(0, n)); return rule === 'double' ? (1n << N) - 1n : rule === 'one' ? N * (N + 1n) / 2n : N + 100n * N * (N - 1n) / 2n; }
export const litres = g => Number(g) * ML / 1000, kilos = g => Number(g) * MG / 1e6;
export const coneR = l => Math.cbrt(3 * l / Math.PI / SLOPE); // radius of a poured cone in decimetres, for l litres (1 unit on the bench is 1 decimetre)
export const pileM = n => coneR(litres(total(n))) * SLOPE / 10; // height in metres of one pile with all the rice so far
export const roomCm = n => litres(total(n)) / 1000 / ROOM.floor * 100; // how deep the rice lies in the classroom
const near = (v, d) => { const p = 10 ** d, r = Math.round(v * p) / p; return r; }, comma = s => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const UNITS = [[1e18, 'quintillion'], [1e15, 'quadrillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']];
export const exact = g => comma(g); // every digit
export function count(g) { const v = Number(g); if (v < 1e6) return comma(g); const [u, w] = UNITS.find(q => v >= q[0] * .9995); return near(v / u, v / u < 10 ? 1 : 0) + ' ' + w; } // short enough for the panel
export const short = g => { const v = Number(g); if (v < 1000) return String(v); for (const [u, w] of [[1024 ** 6, 'E'], [1024 ** 5, 'P'], [1024 ** 4, 'T'], [1024 ** 3, 'G'], [1024 ** 2, 'M'], [1024, 'K']]) if (v >= u) return Math.round(v / u) + ' ' + w; return String(v); }; // as on a computer: 1 K = 1,024
export function weight(g) { const k = kilos(g); if (k < .001) return Math.max(1, Math.round(k * 1e6)) + ' mg'; if (k < 1) return near(k * 1000, k < .01 ? 1 : 0) + ' g'; if (k < 1000) return near(k, k < 10 ? 1 : 0) + ' kg'; const t = k / 1000; if (t < 1e6) return comma(near(t, t < 10 ? 1 : 0)) + ' tonnes'; const [u, w] = UNITS.find(q => t >= q[0] * .9995); return near(t / u, t / u < 10 ? 1 : 0) + ` ${w} tonnes`; }
export const metres = m => m < 1 ? Math.round(m * 100) + ' cm' : m < 10 ? near(m, 1) + ' m' : comma(Math.round(m)) + ' m';
export const years = () => kilos(total(64)) / 1000 / YEAR; // how long all the rice farmers of the world would need
