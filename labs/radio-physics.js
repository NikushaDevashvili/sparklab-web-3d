// Three signs that are short or long, radio waves, and copies with noise.
export const PICS = ['sun', 'moon', 'star', 'heart', 'fish', 'house', 'tree', 'boat'], code = i => [i >> 2 & 1, i >> 1 & 1, i & 1]; // 0 short, 1 long
export const C = 299.792458, wave = f => C / f; // m for MHz
export const STATIONS = [89.1, 91.7, 94.3, 97.9, 100.0, 102.4, 105.6, 107.3], strength = f => { let b = [0, 0]; for (const s of STATIONS) { const k = 1 / (1 + ((f - s) / .16) ** 2); if (k > b[0]) b = [k, s]; } return b; }; // how well the circuit answers
export const ORDER = ['radio', 'micro', 'fire', 'rainbow', 'glasses', 'bone'], LEN = { radio: '3 m', micro: '12 cm', fire: '0.01 mm', rainbow: '0.5 µm', glasses: '0.3 µm', bone: '0.1 nm' };
const erfc = x => { const t = 1 / (1 + .3275911 * x); return (.254829592 * t - .284496736 * t ** 2 + 1.421413741 * t ** 3 - 1.453152027 * t ** 4 + 1.061405429 * t ** 5) * Math.exp(-x * x); };
export const flip = s => s <= 0 ? 0 : .5 * erfc(.5 / s / Math.SQRT2), vote = p => 3 * p * p - 2 * p ** 3; // chance that noise of size s turns one bit over; the same if three copies vote
export const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
