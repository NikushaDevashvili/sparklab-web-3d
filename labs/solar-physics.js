// Light comes in portions: E = 1240 / wavelength. Metals, LEDs and a car that runs on sunlight.
export const eV = nm => 1239.84 / nm;
export const METALS = { cesium: ['Caesium', 2.14, '#e2c65a'], potassium: ['Potassium', 2.29, '#cfd6dc'], calcium: ['Calcium', 2.87, '#e8e4d8'] }; // work needed to get out, eV
export const kick = (nm, W) => Math.max(0, eV(nm) - W), edge = W => 1239.84 / W; // energy left over (eV); longest wave that still works (nm)
export const speed = e => Math.sqrt(2 * e * 1.602e-19 / 9.109e-31) / 1000; // km/s
export function rgb(nm) { let r = 0, g = 0, b = 0; if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1; const c = x => Math.round(255 * Math.min(1, Math.max(0, x)) ** .8), h = x => c(x).toString(16).padStart(2, '0'); return '#' + h(r) + h(g) + h(b); }
export const LEDS = [['Red', 1.9, 630, '#ff3b30'], ['Green', 2.4, 530, '#34e06a'], ['Blue', 2.8, 465, '#3f7bff']]; // volts it needs, nm
export const glow = (U, V) => U <= V - .15 ? 0 : Math.min(1, ((U - V + .15) / .45) ** 1.6); // brightness, forwards
export const CAR = { P: 1000 * 6 * .22, m: 260, k: .5 * 1.2 * .12 }, LEN = 2000, QUICK = 4; // W with the sun straight above the panel; kg; drag; m; four times as fast
export function drive(s, cos, f) { const h = f * QUICK, P = CAR.P * Math.max(0, cos), F = Math.min(500, P / Math.max(1, s.v)) - CAR.k * s.v * s.v - 9; s.v = Math.max(0, s.v + F / CAR.m * h); s.x += s.v * h; }
export const sun = u => (-68 + 136 * u) * Math.PI / 180; // angle from straight up, during the race 0…1
// four one-way streets between battery (A, B) and fan (P, N): o = [AP, BP, NA, NB], 1 or −1. s = 1: A pushes. Gives where the current goes.
export function bridge(o, s) { const up = [], [AP, BP, NA, NB] = o, hi = s > 0 ? [AP > 0, NA < 0] : [BP > 0, NB < 0], lo = s > 0 ? [BP < 0, NB > 0] : [AP < 0, NA > 0]; // high end to P / to N, from P / from N to the low end
  const short = (hi[0] && lo[0]) || (hi[1] && lo[1]), fan = short ? 0 : hi[0] && lo[1] ? 1 : hi[1] && lo[0] ? -1 : 0; const h = s > 0 ? [0, 2] : [1, 3], l = s > 0 ? [1, 3] : [0, 2], on = [0, 0, 0, 0]; if (fan === 1) on[h[0]] = on[l[1]] = 1; if (fan === -1) on[h[1]] = on[l[0]] = 1; if (short) { if (hi[0] && lo[0]) on[h[0]] = on[l[0]] = 1; if (hi[1] && lo[1]) on[h[1]] = on[l[1]] = 1; } return { fan, short, on, up }; }
export const solved = o => { const a = bridge(o, 1), b = bridge(o, -1); return a.fan !== 0 && a.fan === b.fan; };
