// The history of the universe (time ↔ temperature), charges of the smallest particles, lives of stars.
export const GYR = 3.156e16, NOW = 13.8, OM = .311, OL = .689, H0 = 67.7 / 977.8, AEQ = 1 / 3400; // H0 per billion years
export const scale = g => { // size of the universe compared with now, at g billion years after the beginning
  if (g > .4) return (OM / OL) ** (1 / 3) * Math.sinh(1.5 * Math.sqrt(OL) * H0 * g) ** (2 / 3); let a = 0, b = .2; for (let i = 0; i < 90; i++) { const m = (a + b) / 2, t = 2 / (3 * Math.sqrt(OM) * H0) * ((m - 2 * AEQ) * Math.sqrt(m + AEQ) + 2 * AEQ ** 1.5); if (t < g) a = m; else b = m; } return g < 1e-12 ? AEQ * Math.sqrt(g / 5e-5) : (a + b) / 2; };
export const temp = g => 2.725 / scaleS(g); // kelvin
const EARLY = 1.3e10; export function scaleS(g) { const s = g * GYR; return s < 1e10 ? 2.725 * Math.sqrt(s) / EARLY : scale(g); } // before 300 years light rules: T = 1.3e10 K / √(seconds)
const LIN = .36, G1 = .5, S1 = G1 * GYR; // the handle: u = 1 now, 0 at the first second. The last 13.3 billion years take 36 % of the way, evenly; before that every step is ten times shorter
export const when = u => u >= 1 - LIN ? G1 + (NOW - G1) * (u - 1 + LIN) / LIN : S1 ** (u / (1 - LIN)) / GYR; export const place = g => g >= G1 ? 1 - LIN + LIN * (g - G1) / (NOW - G1) : (1 - LIN) * Math.log(g * GYR) / Math.log(S1);
export const EVENTS = [['sun', 9.2, .055], ['stars', .2, .035], ['atoms', 3.8e-4, .04], ['nuclei', 180 / GYR, .045]];
export function say(g) { const s = g * GYR, r = v => v >= 100 ? Math.round(v / 10) * 10 : v >= 10 ? Math.round(v) : Math.round(v * 10) / 10; return g >= 1 ? [Math.round(g * 10) / 10, 'billion years'] : g >= 1e-3 ? [r(g * 1e3), 'million years'] : g >= 1e-6 ? [r(g * 1e6), 'thousand years'] : s >= 3.156e7 ? [r(s / 3.156e7), 'years'] : s >= 86400 ? [r(s / 86400), 'days'] : s >= 3600 ? [r(s / 3600), 'hours'] : s >= 60 ? [r(s / 60), 'minutes'] : [r(s), 'seconds']; }
export const deg = T => T >= 1e9 ? [Math.round(T / 1e8) / 10, 'billion K'] : T >= 1e6 ? [Math.round(T / 1e5) / 10, 'million K'] : T >= 1e4 ? [Math.round(T / 1e3) * 1000, 'K'] : T >= 100 ? [Math.round(T / 10) * 10, 'K'] : [Math.round(T * 10) / 10, 'K'];
// [symbol, name, charge in thirds, family 0 quark 1 lepton 2 force carrier]
export const ZOO = [['u', 'Up quark', 2, 0], ['d', 'Down quark', -1, 0], ['s', 'Strange quark', -1, 0], ['c', 'Charm quark', 2, 0], ['b', 'Bottom quark', -1, 0], ['t', 'Top quark', 2, 0], ['e', 'Electron', -3, 1], ['μ', 'Muon', -3, 1], ['τ', 'Tau', -3, 1], ['ν', 'Neutrino', 0, 1], ['γ', 'Photon: light', 0, 2], ['g', 'Gluon: holds quarks', 0, 2], ['W', 'W: decay', 3, 2], ['Z', 'Z: decay', 0, 2]];
export const third = q => { const s = q < 0 ? '−' : q > 0 ? '+' : '', a = Math.abs(q); return a % 3 ? `${s}${a}/3` : `${s}${a / 3}`; };
export const BUILD = [['Proton', 3], ['Neutron', 0], ['Delta minus', -3], ['Delta plus plus', 6]];
// stars: mass in suns
export const M0 = .2, M1 = 40, massAt = u => { const m = M0 * (M1 / M0) ** u; return m < 10 ? Math.round(m * 10) / 10 : Math.round(m); }, massU = m => Math.log(m / M0) / Math.log(M1 / M0);
export const life = m => 10 * m ** -2.5 + .003, heat = m => Math.min(42000, 5770 * m ** .54), fate = m => m < .5 ? 'dwarf' : m < 8 ? 'white' : m < 25 ? 'neutron' : 'hole';
export const TASKS = [['hole', m => m >= 25], ['neutron', m => m >= 8 && m < 25], ['life', m => m >= .5 && life(m) >= 4]];
export const tint = T => { const t = T / 100, c = v => Math.max(0, Math.min(1, v / 255)); return [t <= 66 ? 1 : c(329.7 * (t - 60) ** -.1332), t <= 66 ? c(99.47 * Math.log(t) - 161.1) : c(288.1 * (t - 60) ** -.0755), t >= 66 ? 1 : t <= 19 ? 0 : c(138.5 * Math.log(t - 10) - 305)]; };
