// Five elements that burn. Real: which are metals, what their oxide is called, its state, what it does to universal indicator, the colour of the light.
// ph: about what universal indicator shows after a little oxide is shaken with water. Iron oxide does not dissolve, so nothing changes.
export const FUEL = {
  fe: { sym: 'Fe', name: 'Iron wool', metal: 1, oxide: 'Fe₃O₄', oxName: 'iron oxide', ph: 7, ink: '#3f9d46', light: '#ffb052', core: '#fff2c8', edge: '#ff9a2e', flame: [0, 0], spark: [5, 300], glow: [.5, 2.2], smoke: [0, .05], note: 72 },
  mg: { sym: 'Mg', name: 'Magnesium', metal: 1, oxide: 'MgO', oxName: 'magnesium oxide', ph: 10, ink: '#2b5bd0', light: '#f2f7ff', core: '#ffffff', edge: '#cfe2ff', flame: [.52, .82], spark: [8, 46], glow: [2, 3.4], smoke: [.45, .8], note: 79 },
  c: { sym: 'C', name: 'Charcoal', metal: 0, oxide: 'CO₂', oxName: 'carbon dioxide', ph: 5, ink: '#f0a51c', light: '#ff8a3a', core: '#ffe2a8', edge: '#ff7a22', flame: [0, .34], spark: [2, 70], glow: [.45, 2.6], smoke: [0, .03], note: 67 },
  s: { sym: 'S', name: 'Sulfur', metal: 0, oxide: 'SO₂', oxName: 'sulfur dioxide', ph: 3, ink: '#e23b2e', light: '#5468ff', core: '#c3cfff', edge: '#3a4bff', flame: [.24, .80], spark: [0, 0], glow: [.05, .2], smoke: [.03, .16], note: 60 },
  p: { sym: 'P', name: 'Red phosphorus', metal: 0, oxide: 'P₄O₁₀', oxName: 'phosphorus oxide', ph: 2, ink: '#cf1836', light: '#ffe08a', core: '#fffbe0', edge: '#ffc83c', flame: [.46, .92], spark: [0, 14], glow: [.6, 2], smoke: [.7, 1], note: 64 }
};
export const KEYS = ['fe', 'mg', 'c', 's', 'p'], GREEN = '#3f9d46', AIR = 21;
