// Which metal pushes which out of its salt? Without graphics. The order is the whole rule: a metal grows on every metal that stands before it.
export const ORDER = ['Mg', 'Zn', 'Fe', 'Cu', 'Ag'], SALTS = ['Zn', 'Fe', 'Cu', 'Ag'];
export const METAL = {
  Mg: { name: 'magnesium', big: 'Magnesium', wire: '#c9cdd3', mass: 24.3, give: 2, ion: null },
  Zn: { name: 'zinc', big: 'Zinc', wire: '#9fb0c4', mass: 65.4, give: 2, ion: null, salt: 'zinc sulfate', grows: { colour: '#aab6c6', speed: .42, kind: 'needle', far: 9 } },
  Fe: { name: 'iron', big: 'Iron', wire: '#6e737c', mass: 55.8, give: 2, ion: '#9fd6a8', salt: 'iron sulfate', grows: { colour: '#565b66', speed: .3, kind: 'moss', far: 8 } },
  Cu: { name: 'copper', big: 'Copper', wire: '#d9793f', mass: 63.5, give: 2, ion: '#1c7ccb', salt: 'copper sulfate', grows: { colour: '#d8643a', speed: .5, kind: 'moss', far: 13 } },
  Ag: { name: 'silver', big: 'Silver', wire: '#e6ebf2', mass: 107.9, give: 1, ion: null, salt: 'silver nitrate', grows: { colour: '#f3f7ff', speed: 1, kind: 'fern', far: 30 } } };
export const pushes = (wire, salt) => ORDER.indexOf(wire) < ORDER.indexOf(salt);
export const PAIRS = ORDER.flatMap(m => SALTS.map(s => m + s)), GROW = PAIRS.filter(p => pushes(p.slice(0, 2), p.slice(2)));
export const grown = (wire, salt, grams = 10) => grams / METAL[wire].mass * METAL[wire].give / METAL[salt].give * METAL[salt].mass; // grams of new metal for so many grams of wire: the electrons given are the electrons taken
// what the water looks like: u is how much of the salt has been used up, 0 to 1
export function water(wire, salt, u) { const a = METAL[salt].ion, b = u > 0 ? METAL[wire].ion : null; return { from: a, to: b, a: a ? 1 - u : 0, b: b ? u : 0 }; }
