// Exact titration: a base of known concentration runs into an acid of unknown concentration. pH comes from the balance of charges, for strong and for weak acids alike.
export const KW = 1e-14, CB = .1, VA = 20, VW = 30, DROP = .05, SHOW = 8.3; // mol/L base, mL acid, mL water, mL per drop, pH at which phenolphthalein starts to show
export const ACIDS = { hcl: { name: 'Hydrochloric acid', short: 'HCl', ka: 1e7 }, vin: { name: 'Vinegar', short: 'vinegar', ka: 1.8e-5 } };
export function pH(V, ca, ka) { // V mL of base added to VA mL of acid (ca mol/L) and VW mL of water
  const T = VA + VW + V, a = ca * VA / T, b = CB * V / T; let lo = -1, hi = 15; for (let i = 0; i < 46; i++) { const p = (lo + hi) / 2, h = 10 ** -p; (h + b - KW / h - a * ka / (ka + h) > 0) ? lo = p : hi = p; } return (lo + hi) / 2;
}
export const equal = ca => ca * VA / CB; // mL at which acid and base are exactly equal
export function first(ca, ka) { let n = Math.max(0, Math.floor(equal(ca) / DROP) - 12); while (pH(n * DROP, ca, ka) < SHOW) n++; return n; } // the first whole drop after which the pink stays
export const pink = p => 1 / (1 + 10 ** (9.7 - p)); // how pink the indicator is
export const newAcid = () => .062 + Math.random() * .05;
// salts in water with universal indicator, about 0.1 mol/L
export const SALTS = { nacl: { name: 'Sodium chloride', sym: 'NaCl', ph: 7, ink: '#3f9d46', from: ['strong acid', 'strong base'] }, ace: { name: 'Sodium acetate', sym: 'CH₃COONa', ph: 8.9, ink: '#1f7fae', from: ['weak acid', 'strong base'] }, amm: { name: 'Ammonium chloride', sym: 'NH₄Cl', ph: 5.1, ink: '#e0b423', from: ['strong acid', 'weak base'] } };
