// The program: a list of steps, each says which lamps are on and for how long. The same list drives the lamps on the screen and is written out as real Arduino code.
export const PINS = { red: 11, yellow: 10, green: 9 }, LAMPS = ['red', 'yellow', 'green'];
export const total = P => P.reduce((a, s) => a + s.sec, 0);
export function at(P, t) { const T = total(P); if (!P.length || !T) return { i: -1, on: {}, k: 0 }; t = ((t % T) + T) % T; for (let i = 0; i < P.length; i++) { if (t < P[i].sec) return { i, on: P[i].on, k: t / P[i].sec, left: P[i].sec - t }; t -= P[i].sec; } return { i: 0, on: P[0].on, k: 0, left: P[0].sec }; }
const ms = s => Math.round(s * 1000);
// lines: { s: text, i: which step it belongs to, k: kind }
export function code(P, w) { const L = [], add = (s, i = -1, k = '') => L.push({ s, i, k }); const up = c => c.toUpperCase();
  add('// ' + w.title); for (const c of LAMPS) add(`const int ${up(c)} = ${PINS[c]};`.padEnd(24) + `// ${w[c]}`); add(''); add('void setup() {'); for (const c of LAMPS) add(`  pinMode(${up(c)}, OUTPUT);`); add('}'); add(''); add('void loop() {');
  P.forEach((s, i) => { const on = LAMPS.filter(c => s.on[c]); add(`  // ${i + 1}. ${on.length ? on.map(c => w[c]).join(' + ') : w.none}`, i, 'c'); for (const c of LAMPS) add(`  digitalWrite(${up(c)}, ${s.on[c] ? 'HIGH' : 'LOW'});`, i); add(`  delay(${ms(s.sec)});`.padEnd(24) + `// ${s.sec} ${w.sec}`, i, 'd'); }); add('}'); return L; }
