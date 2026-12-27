// Biology of the bug hunt. Every beetle has two copies of each colour gene, one from each parent. Nothing here ever changes the colour of a living beetle.
//   colour = lightness, green to red, blue to yellow (OKLab). Each of the three has LOCI genes, and all their copies count equally.
export const N = 20, MEAL = 14, LEFT = N - MEAL, HUNTS = 3, LOCI = 2, HIDDEN = .062, MUTATE = .12, STEP = .055;
const TAU = Math.PI * 2, pal = (list) => list.map(([L, C, h]) => [L, C * Math.cos(h * TAU / 360), C * Math.sin(h * TAU / 360)]);
export const BUSHES = {
  green: pal([[.50, .115, 142], [.57, .135, 138], [.64, .15, 132], [.70, .155, 126], [.60, .12, 146]]),
  red: pal([[.47, .15, 27], [.54, .17, 31], [.60, .17, 38], [.66, .155, 50], [.56, .165, 24]]),
  purple: pal([[.40, .11, 318], [.46, .13, 322], [.52, .14, 316], [.58, .13, 326], [.48, .14, 310]])
};
export const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(TAU * R());
// genes: [copy from one parent, copy from the other], each LOCI × 3 numbers
export const colour = g => [0, 1, 2].map(k => { let s = 0; for (const copy of g) for (let i = 0; i < LOCI; i++) s += copy[i * 3 + k]; return s / (2 * LOCI); });
const born = (g, gen) => ({ g, c: colour(g), gen });
export function founders(R) { const o = R() * 18; return Array.from({ length: N }, (_, i) => { const h = (i * 360 / N + o + (R() - .5) * 10) * TAU / 360, C = .125 + R() * .045, m = [.5 + R() * .2, C * Math.cos(h), C * Math.sin(h)], copy = () => Array.from({ length: LOCI * 3 }, (_, j) => m[j % 3] + gauss(R) * .016); return born([copy(), copy()], 1); }); }
// an egg or sperm cell carries one copy of each gene, picked by chance; now and then a copy changes a little
const cell = (p, R) => Array.from({ length: LOCI }, (_, i) => { const from = p.g[R() < .5 ? 0 : 1], hit = R() < MUTATE; return [0, 1, 2].map(k => from[i * 3 + k] + (hit ? gauss(R) * STEP * (k ? 1 : .8) : 0)); }).flat();
export const child = (a, b, R, gen = 0) => born([cell(a, R), cell(b, R)], gen);
export function breed(alive, R, gen, want = N - alive.length) { const out = []; if (alive.length < 2) return out; let deck = []; while (out.length < want) { if (deck.length < 2) deck = [...alive].map(b => [R(), b]).sort((x, y) => x[0] - y[0]).map(x => x[1]); const a = deck.pop(), b = deck.pop(), kid = child(a, b, R, gen); kid.of = [a, b]; out.push(kid); } return out; } // pairs are made by chance
export const seen = (c, home) => Math.min(...BUSHES[home].map(p => Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]))); // how far is it from the nearest leaf colour
export const hidden = (list, home) => list.filter(b => seen(b.c, home) < HIDDEN).length;
export const spot = (list, home, R, blind) => { if (blind) return list[Math.floor(R() * list.length)]; const w = list.map(b => Math.exp(seen(b.c, home) / .035)), s = w.reduce((a, b) => a + b, 0); let x = R() * s; for (let i = 0; i < list.length; i++) if ((x -= w[i]) <= 0) return list[i]; return list.at(-1); }; // what a bird would find next: the easier to see, the likelier
const f = x => { x = Math.max(0, Math.min(1, x)); return x <= .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055; };
export const css = ([L, a, b]) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return '#' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => Math.round(f(v) * 255).toString(16).padStart(2, '0')).join(''); };

// a few beetles fly over from other bushes nearby, one of which looks like the new home. They bring other colour genes with them
export const GUESTS = 6; const HUE = { green: 135, red: 33, purple: 318 };
export function guests(R, home, n = GUESTS) { return Array.from({ length: n }, (_, i) => { const h = (HUE[home] + i * 360 / n + (R() - .5) * 16) * TAU / 360, C = .13 + R() * .03, m = [home === 'purple' && !i ? .5 : .54 + R() * .1, C * Math.cos(h), C * Math.sin(h)], copy = () => Array.from({ length: LOCI * 3 }, (_, j) => m[j % 3] + gauss(R) * .014); return born([copy(), copy()], 1); }); }
export const MATCH = .97; // the bird goes on hunting until this share of the beetles has the colour of the bush
export const match = (list, home) => hidden(list, home) / list.length, matched = (list, home) => match(list, home) >= MATCH && list.reduce((s, b) => s + seen(b.c, home), 0) / list.length < .036;
export function nextYear(list, home, R, gen) { const P = [...list], out = []; for (let i = 0; i < MEAL; i++) { const b = spot(P, home, R); P.splice(P.indexOf(b), 1); out.push(b); } const kids = breed(P, R, gen); return { left: P, eaten: out, kids }; } // one more hunt and one more generation, by the same rules
