// Metal salts in water glass (sodium silicate), and what their hydroxides do. Colours as they really are; speed is relative: iron(III) and calcium shoot up, copper and nickel take their time.
export const SALTS = {
  fe: { sym: 'Fe', name: 'Iron salt', crystal: '#d98a1e', low: '#a8430e', tip: '#f0a23a', time: 6.5, shoots: 4, len: 3.83, r: 0.106, wig: .42, fork: .16, note: 62 },
  cu: { sym: 'Cu', name: 'Copper salt', crystal: '#1f6fe0', low: '#1c63b8', tip: '#8fdcff', time: 10, shoots: 5, len: 2.20, r: 0.121, wig: .85, fork: .20, note: 69 },
  co: { sym: 'Co', name: 'Cobalt salt', crystal: '#b3164f', low: '#2a1d7a', tip: '#7a6cf2', time: 8, shoots: 4, len: 3.13, r: 0.142, wig: .30, fork: .13, note: 57 },
  ni: { sym: 'Ni', name: 'Nickel salt', crystal: '#1fa45a', low: '#1c7a45', tip: '#a6ef9a', time: 10, shoots: 6, len: 1.74, r: 0.142, wig: .55, fork: .22, note: 64 },
  mn: { sym: 'Mn', name: 'Manganese salt', crystal: '#f08fb0', low: '#c95f86', tip: '#ffd3dd', time: 8.5, shoots: 6, len: 2.55, r: 0.088, wig: .60, fork: .20, note: 74 },
  ca: { sym: 'Ca', name: 'Calcium salt', crystal: '#f4f7fb', low: '#a9bdd6', tip: '#ffffff', time: 6, shoots: 5, len: 3.48, r: 0.135, wig: .16, fork: .07, note: 76 }
};
export const KEYS = Object.keys(SALTS);
// solution, cloud, does the cloud dissolve in more base too?
export const IONS = {
  cu: { name: 'Copper', sym: 'Cu²⁺', sol: '#7cc6ee', dense: .34, cloud: '#4f9bea', hyd: 'Cu(OH)₂' },
  fe3: { name: 'Iron(III)', sym: 'Fe³⁺', sol: '#eec05a', dense: .36, cloud: '#b0521d', hyd: 'Fe(OH)₃' },
  fe2: { name: 'Iron(II)', sym: 'Fe²⁺', sol: '#cfe6b8', dense: .26, cloud: '#5d8a63', hyd: 'Fe(OH)₂' },
  ni: { name: 'Nickel', sym: 'Ni²⁺', sol: '#8fdcA6', dense: .34, cloud: '#8fe0a0', hyd: 'Ni(OH)₂' },
  mg: { name: 'Magnesium', sym: 'Mg²⁺', sol: '#dcebf5', dense: .10, cloud: '#eef3f8', hyd: 'Mg(OH)₂' },
  zn: { name: 'Zinc', sym: 'Zn²⁺', sol: '#dcebf5', dense: .10, cloud: '#f2f4f8', hyd: 'Zn(OH)₂', both: 1 },
  al: { name: 'Aluminium', sym: 'Al³⁺', sol: '#dcebf5', dense: .10, cloud: '#f2f4f8', hyd: 'Al(OH)₃', both: 1 }
};
export const SETS = [['cu', 'fe3', 'zn'], ['mg', 'al', 'ni'], ['fe2', 'zn', 'mg'], ['al', 'cu', 'fe2']];
