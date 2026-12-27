// Two families of metals in water. Measured numbers only: first ionisation energy (kJ/mol), density (g/cm³), melting point (°C), the colour their flame has.
//   time: how long a small piece lasts here, in seconds. The order and the character are real, the slow ones are shortened.
export const METALS = {
  Li: { no: 3, name: 'Lithium', fam: 1, row: 0, ie: 520, d: .53, mp: 181, time: 15, speed: .16, fire: 0, core: '#ffd9d9', edge: '#ff2f55', shells: [2, 1], base: 'lithium hydroxide' },
  Na: { no: 11, name: 'Sodium', fam: 1, row: 1, ie: 496, d: .97, mp: 98, time: 9, speed: .55, fire: 0, core: '#fff3c4', edge: '#ffb01f', shells: [2, 8, 1], base: 'sodium hydroxide' },
  K: { no: 19, name: 'Potassium', fam: 1, row: 2, ie: 419, d: .86, mp: 64, time: 6, speed: .85, fire: 1, core: '#fff0ff', edge: '#b765ff', shells: [2, 8, 8, 1], base: 'potassium hydroxide' },
  Rb: { no: 37, name: 'Rubidium', fam: 1, row: 3, ie: 403, d: 1.53, mp: 39, time: .55, speed: .2, fire: 1, blast: 1, core: '#ffe4f2', edge: '#ef45ad', shells: [2, 8, 18, 8, 1], base: 'rubidium hydroxide' },
  Cs: { no: 55, name: 'Caesium', fam: 1, row: 4, ie: 376, d: 1.93, mp: 28, time: .16, speed: 0, fire: 1, blast: 1.7, core: '#eaf0ff', edge: '#6f7dff', shells: [2, 8, 18, 18, 8, 1], base: 'caesium hydroxide' },
  Mg: { no: 12, name: 'Magnesium', fam: 2, row: 1, ie: 738, d: 1.74, mp: 650, time: 1e9, speed: 0, fire: 0, core: '#ffffff', edge: '#dfe8ff', shells: [2, 8, 2], base: 'magnesium hydroxide' },
  Ca: { no: 20, name: 'Calcium', fam: 2, row: 2, ie: 590, d: 1.55, mp: 842, time: 11, speed: .05, fire: 0, milk: 1, core: '#ffe0c0', edge: '#ff7a3a', shells: [2, 8, 8, 2], base: 'calcium hydroxide' } };
export const KEYS = Object.keys(METALS), GROUP = ['Li', 'Na', 'K', 'Rb', 'Cs'];
