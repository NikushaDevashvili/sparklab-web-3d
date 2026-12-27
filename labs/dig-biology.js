// Fossils in layers, the same bones in four limbs, and the letters of one protein.
export const COLS = 8, STROKES = 24;
// from the top to the bottom: [fossil, name, age in million years, cells wide]
export const LAYERS = [['tusk', 'Mammoth tooth', .02, 2, 'about 20,000 years'], ['skull', 'Dinosaur skull', 68, 3, 'about 68 million years'], ['ammo', 'Ammonite', 180, 2, 'about 180 million years'], ['fern', 'Fern leaf', 310, 3, 'about 310 million years'], ['trilo', 'Trilobite', 450, 2, 'about 450 million years']];
export const hide = (rnd = Math.random) => LAYERS.map(l => Math.floor(rnd() * (COLS - l[3] + 1))); // first column of every fossil
export const near = (at, w, col) => col >= at && col < at + w ? 0 : col < at ? at - col : col - at - w + 1; // cells to the fossil
export const LIMBS = [['man', 'Human arm'], ['bat', 'Bat wing'], ['whale', 'Whale flipper'], ['horse', 'Horse leg']];
export const PART = { upper: ['Upper bone', 'upper arm bones', '#e8553a'], lower: ['Two lower bones', 'two lower arm bones', '#2f86de'], wrist: ['Wrist bones', 'wrist bones', '#e8b02a'], hand: ['Finger bones', 'finger bones', '#4fa62a'] };
// cytochrome c, 104 building blocks, one letter each
export const CYT = { man: 'GDVEKGKKIFIMKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGYSYTAANKNKGIIWGEDTLMEYLENPKKYIPGTKMIFVGIKKKEERADLIAYLKKATNE', monkey: 'GDVEKGKKIFIMKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGYSYTAANKNKGITWGEDTLMEYLENPKKYIPGTKMIFVGIKKKEERADLIAYLKKATNE', chicken: 'GDIEKGKKIFVQKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAEGFSYTDANKNKGITWGEDTLMEYLENPKKYIPGTKMIFAGIKKKSERVDLIAYLKDATSK', tuna: 'GDVAKGKKTFVQKCAQCHTVENGGKHKVGPNLWGLFGRKTGQAEGYSYTDANKSKGIVWNENTLMEYLENPKKYIPGTKMIFAGIKKKGERQDLVAYLKSATS-' };
export const WHO = [['monkey', 'Rhesus monkey'], ['chicken', 'Chicken'], ['tuna', 'Tuna']], FROM = 42, LEN = 24;
export const diff = (k, a = 0, b = 104) => { const r = []; for (let i = a; i < b; i++) if (CYT.man[i] !== CYT[k][i]) r.push(i); return r; };
