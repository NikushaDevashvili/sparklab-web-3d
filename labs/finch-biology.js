// Finches: beak and food, dry and wet years; and a cabbage that people have bred.
export const BEAKS = [['thick', 'Thick beak', 'seed'], ['thin', 'Thin beak', 'grub'], ['long', 'Long beak', 'flower']];
export const FOODS = { seed: 'A hard, thorny seed', grub: 'A grub in a narrow crack', flower: 'Nectar deep in a flower' };
export const ROOM = 60, MEAN0 = 9.2, SPREAD = .75, GOAL = 10.2, BINS = 10, B0 = 7.6, BW = .4; // beak depth in millimetres
const gauss = R => { let s = 0; for (let i = 0; i < 6; i++) s += R(); return (s - 3) * 1.41; };
export const flock = (R = Math.random, n = ROOM) => Array.from({ length: n }, () => MEAN0 + gauss(R) * SPREAD);
export const mean = b => b.length ? b.reduce((a, x) => a + x, 0) / b.length : 0;
// a dry year: only big hard seeds are left, few birds without a deep beak survive, no young ones. A wet year: soft small seeds, many young ones that are like their parents
export const alive = (x, dry) => dry ? .06 + .80 / (1 + Math.exp(-(x - 9.55) / .22)) : .86 - .05 * Math.max(0, x - 9.4);
export function year(b, dry, R = Math.random) { const left = b.filter(x => R() < alive(x, dry)); if (dry || left.length < 2) return { left, young: [] }; const n = Math.min(ROOM - left.length, Math.round(left.length * 1.1)), young = Array.from({ length: n }, () => { const p = left[R() * left.length | 0], q = left[R() * left.length | 0]; return Math.max(7.7, Math.min(11.5, (p + q) / 2 + gauss(R) * .52)); }); return { left, young }; }
export const bin = x => Math.max(0, Math.min(BINS - 1, Math.floor((x - B0) / BW)));
// cabbage: five features from 0 (wild) to 1
export const FEAT = ['leaf', 'stem', 'side', 'top', 'flower'];
export const VEG = { flower: ['Broccoli', 'the thickest flower buds'], stem: ['Kohlrabi', 'the thickest stem'], side: ['Brussels sprouts', 'the biggest side buds'], top: ['White cabbage', 'the biggest head'], leaf: ['Kale', 'the biggest curly leaves'] };
export const WILD = { leaf: .12, stem: .06, side: .06, top: .05, flower: .06 };
export const seeds = (p, R = Math.random, n = 5) => Array.from({ length: n }, (_, i) => Object.fromEntries(FEAT.map(k => [k, i === 0 ? p[k] : Math.max(0, Math.min(1, p[k] + gauss(R) * .115))])));
export const READY = .85;
