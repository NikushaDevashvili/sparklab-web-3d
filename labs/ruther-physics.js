// Alpha particles near a gold nucleus (scale 1 unit = 40 femtometres), decay, dating, and a reactor with control rods.
export const FM = 40, D0 = 45.5 / FM, RN = 7 / FM, R = 2.35; // closest approach head-on for 5 MeV on gold; nucleus; radius of the screen
export function track(b, n) { // a particle enters at the left edge of the screen at height b; n = {x, y}. Points until it leaves the circle
  let x = -Math.sqrt(Math.max(0, R * R - b * b)), y = b; const r0 = Math.hypot(x - n.x, y - n.y); let vx = Math.sqrt(Math.max(.02, 1 - D0 / r0)), vy = 0; const P = [[x, y]], h = .004; for (let i = 0; i < 9000; i++) { const dx = x - n.x, dy = y - n.y, r = Math.hypot(dx, dy), a = D0 / 2 / (r * r * r); vx += a * dx * h; vy += a * dy * h; x += vx * h; y += vy * h; if (i % 8 === 0) P.push([x, y]); if (i > 50 && x * x + y * y > R * R) break; } P.push([x, y]); return P; }
export const nucleus = () => { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * .92; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; };
export const BACK = 8000; // about one in 8000 came back in 1909
export const HALF = Math.log(.5) / Math.log(5 / 6), left = n => 100 * (5 / 6) ** n; // throws until half of the dice are gone
export const C14 = 5730, part = y => 100 * .5 ** (y / C14), age = p => -C14 * Math.log2(p / 100);
export const FINDS = [['jar', 'Wine jar from Georgia', 8000], ['tusk', 'Mammoth tusk', 19000], ['linen', 'Linen from a pyramid', 4500], ['coal', 'Charcoal from a cave', 14000]];
// reactor: P power in %, C stored delayed neutrons, h rods pulled out 0…1. Prompt jump, one delayed group, warm water slows it down
export const BETA = .0065, LAM = .08; export const rho = (h, P) => (h - .5) * .009 - (P - 60) * 2.2e-5; export const calmH = P => .5 + (P - 60) * 2.2e-5 / .009;
export const start = P => ({ P, C: BETA * P / LAM }); export function react(s, h, dt) { const q = Math.min(.0042, rho(h, s.P)), P = LAM * s.C / (BETA - q); s.P += (P - s.P) * Math.min(1, dt * 6); s.C += (BETA * s.P - LAM * s.C) * dt; }
export const ORDER = [[0, 60], [9, 85], [20, 45], [32, 95], [44, 70]], GOAL = 54; export const wanted = t => { let i = 0; while (i < ORDER.length - 1 && t >= ORDER[i + 1][0]) i++; const a = ORDER[i], b = ORDER[i - 1]; return b && t < a[0] + 3 ? b[1] + (a[1] - b[1]) * (t - a[0]) / 3 : a[1]; };
