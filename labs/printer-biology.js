// The real genetic code: pairs, codons, three small changes, sticky ends.
export const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' }, PAIRR = { A: 'U', U: 'A', C: 'G', G: 'C' };
export const HUE = { A: '#e2473f', T: '#f2b01e', U: '#ef7f1a', C: '#2f7be0', G: '#2f9d55' };
const B = 'TCAG', AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
export const code = c => { const q = c.replace(/U/g, 'T'); return AA[B.indexOf(q[0]) * 16 + B.indexOf(q[1]) * 4 + B.indexOf(q[2])]; };
export const AMINO = { F: ['Phe', '#b07be0'], L: ['Leu', '#5fae3c'], S: ['Ser', '#ff9ec0'], Y: ['Tyr', '#e0a020'], C: ['Cys', '#e8d23a'], W: ['Trp', '#8a5ad0'], P: ['Pro', '#ff8a4a'], H: ['His', '#4a8ae0'], Q: ['Gln', '#3fc0b0'], R: ['Arg', '#2f5fd0'], I: ['Ile', '#7ac84a'], M: ['Met', '#ffd23f'], T: ['Thr', '#f58ab0'], N: ['Asn', '#5fd0e0'], K: ['Lys', '#3f6fe0'], V: ['Val', '#8fd05a'], A: ['Ala', '#c0c8d0'], D: ['Asp', '#e25a4a'], E: ['Glu', '#ff5a5a'], G: ['Gly', '#d8dee6'], '*': ['Stop', '#30363e'] };
export const DNA_LEN = 14, randomDna = n => [...Array(n)].map((_, i, a) => { let q; do q = 'ATCG'[Math.floor(Math.random() * 4)]; while (i > 1 && a.x === q && a.y === q); a.y = a.x; a.x = q; return q; });
export const GENES = [['Insulin', 'AUGUUUGUGAACCAACAC', 'It tells your body to take sugar out of the blood.'], ['Glow protein', 'AUGACCUUCUCUUAUGGU', 'It makes a jellyfish shine green.'], ['Collagen', 'AUGGGUCCACCUGGAGCU', 'It holds your skin and bones together.']]; // real codons: start of the insulin B chain, the glowing middle of GFP, a collagen repeat
export const anti = c => [...c].map(x => PAIRR[x]).join('');
export const others = c => { const L = []; while (L.length < 2) { const q = [...'xxx'].map(() => 'AUCG'[Math.floor(Math.random() * 4)]).join(''); if (q !== c && code(q) !== '*' && code(q) !== code(c) && !L.some(o => code(o) === code(q))) L.push(q); } return L; };
export const HBB = ['CTG', 'ACT', 'CCT', 'GAG', 'GAG']; // part of the gene for the red blood colour, letters 3 to 7
export const read = L => L.map(code);
export const same = (L, M) => L.join('') !== M.join('') && read(L).join('') === read(M).join('');
export const stop = L => read(L).includes('*'), sickle = L => code(L[3]) === 'V' && [0, 1, 2, 4].every(i => L[i] === HBB[i]);
export const ENDS = [['TTAA', 1], ['GGCC', 0], ['CATG', 0]]; // the ring has open ends AATT
