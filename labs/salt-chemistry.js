// Sodium, chlorine and salt in numbers. Energies in kilojoules for each mole, radii in picometres.
export const PULL = 496, GAIN = 349, PAIR = 552, CRYSTAL = 787; // tear the outer electron off sodium; what chlorine gives back for it; one pair coming together; the whole crystal coming together
export const EL = { // inner shells, outer electrons, radius of the atom, radius of the ion
  Li: { name: 'Lithium', inner: [2], out: 1, r: 152, ri: 76, hex: '#ff5a6e', metal: 1 }, Na: { name: 'Sodium', inner: [2, 8], out: 1, r: 186, ri: 102, hex: '#9a6bff', metal: 1 }, K: { name: 'Potassium', inner: [2, 8, 8], out: 1, r: 227, ri: 138, hex: '#7a4be0', metal: 1 }, Mg: { name: 'Magnesium', inner: [2, 8], out: 2, r: 160, ri: 72, hex: '#ff9a2e', metal: 1 }, Ca: { name: 'Calcium', inner: [2, 8, 8], out: 2, r: 197, ri: 100, hex: '#ff7a3c', metal: 1 },
  F: { name: 'Fluorine', inner: [2], out: 7, r: 147, ri: 133, hex: '#8fd94a' }, Cl: { name: 'Chlorine', inner: [2, 8], out: 7, r: 175, ri: 181, hex: '#35c46a' }, O: { name: 'Oxygen', inner: [2], out: 6, r: 152, ri: 140, hex: '#ff4a4a' } };
export const need = k => EL[k].metal ? EL[k].out : 8 - EL[k].out; // electrons to give away, or free seats
export const gcd = (a, b) => b ? gcd(b, a % b) : a, ratio = (m, x) => { const a = need(m), b = need(x), g = gcd(a, b); return [b / g, a / g]; }; // how many of each
export const SUB = ['', '', '₂', '₃'], formula = (m, x) => { const [a, b] = ratio(m, x); return m + SUB[a] + x + SUB[b]; };
export const PAIRS = [{ m: 'Na', x: 'Cl', use: 'table salt' }, { m: 'Mg', x: 'O', use: 'stones for hot ovens' }, { m: 'Mg', x: 'Cl', use: 'a salt from sea water' }, { m: 'Na', x: 'O', use: 'one part of window glass' }, { m: 'Ca', x: 'F', use: 'a crystal called fluorite' }, { m: 'K', x: 'Cl', use: 'food for plants' }, { m: 'Li', x: 'O', use: 'used in glass for ovens' }];
export const MELT = 801, STEP = .282, GRAIN = .3; // degrees; nanometres from ion to ion; millimetres: one small grain of salt
export const ions = edge => edge ** 3, EDGE = Math.round(GRAIN * 1e6 / STEP), GRAIN_IONS = ions(EDGE); // about a million along the edge, more than 10^18 in the grain
export const energy = { torn: d => PULL * d, handed: PULL - GAIN, pair: PULL - GAIN - PAIR, crystal: PULL - GAIN - CRYSTAL };
