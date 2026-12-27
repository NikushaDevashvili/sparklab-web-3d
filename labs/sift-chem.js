// Separating mixtures: what each tool does to a bucket of dirt. A state is { bowl: [solids], salt: 'bowl' | 'glass' | 'jar', wet, jars: [names] }.
export const STUFF = { salt: { name: 'Salt', hue: '#ffffff' }, sand: { name: 'Sand', hue: '#e3b566' }, iron: { name: 'Iron', hue: '#59616b' }, stone: { name: 'Pebbles', hue: '#9a8f86' }, wood: { name: 'Sawdust', hue: '#c98a4b' } };
export const TOOLS = { magnet: 'Magnet', sieve: 'Sieve', water: 'Water', filter: 'Filter', flame: 'Flame' };
export const start = kinds => ({ bowl: kinds.filter(k => k !== 'salt'), salt: 'bowl', wet: false, jars: [] });
const tidy = s => { // one pure, dry thing alone in the bowl is saved
  if (!s.wet && s.bowl.length === 1 && s.salt !== 'bowl') { s.jars.push(s.bowl[0]); s.bowl = []; } if (!s.wet && !s.bowl.length && s.salt === 'bowl') { s.salt = 'jar'; s.jars.push('salt'); } return s; };
export function use(tool, s0) { // → { s, note, ok, took }
  const s = { ...s0, bowl: [...s0.bowl], jars: [...s0.jars] }, take = k => { s.bowl = s.bowl.filter(x => x !== k); s.jars.push(k); return { s: tidy(s), ok: true, took: k }; };
  if (tool === 'magnet') return s.bowl.includes('iron') ? { ...take('iron'), note: 'Only iron jumps to the magnet.' } : { s, note: 'There is no iron left. The magnet finds nothing.' };
  if (tool === 'sieve') return s.bowl.includes('stone') ? { ...take('stone'), note: 'The pebbles are too big for the holes.' } : s.bowl.includes('wood') && s.wet ? { ...take('wood'), note: 'Sawdust floats. The sieve lifts it off.' } : { s, note: s.bowl.includes('wood') ? 'Dry sawdust falls through with the sand. What if it floated?' : 'Everything falls through the holes.' };
  if (tool === 'water') return s.wet ? { s, note: 'It is wet enough.' } : s.salt !== 'bowl' && !s.bowl.length ? { s, note: 'The bowl is empty.' } : { s: { ...s, wet: true }, ok: true, note: s.salt === 'bowl' ? 'The salt is gone! It has dissolved. The rest has not.' : 'Nothing dissolves now.' };
  if (tool === 'filter') { if (!s.wet) return { s, note: 'Dry dirt does not run through paper.' }; s.wet = false; const had = s.salt === 'bowl'; if (had) s.salt = 'glass'; return { s: tidy(s), ok: true, poured: had, note: had ? 'Salt water runs through. Grains stay in the paper.' : 'Only water runs through.' }; }
  if (s.salt === 'glass' && !s.wet) { s.salt = 'jar'; s.jars.push('salt'); return { s, ok: true, took: 'salt', still: 'glass', note: 'The water flies off as steam and turns back into clean water. The salt stays!' }; }
  if (s.wet) { s.wet = false; const only = !s.bowl.length && s.salt === 'bowl'; return { s: tidy(s), ok: true, took: only ? 'salt' : null, still: 'bowl', note: only ? 'The water is gone. The salt is back!' : 'The water is gone. Now everything is mixed again.' }; } return { s, note: 'It gets hot, but nothing changes.' };
}
export const won = (s, kinds) => kinds.every(k => s.jars.includes(k)), id = s => [[...s.bowl].sort(), s.salt, s.wet, [...s.jars].sort()].join('|');
export function shortest(kinds, from = start(kinds)) { let Q = [[from, []]]; const seen = new Set([id(from)]); while (Q.length) { const N = []; for (const [s, p] of Q) { if (won(s, kinds)) return p; for (const t in TOOLS) { const r = use(t, s).s, k = id(r); if (!seen.has(k)) { seen.add(k); N.push([r, [...p, t]]); } } } Q = N; } return []; }
export function bucket() { const L = ['sand', 'iron', 'stone', 'wood'].sort(() => Math.random() - .5).slice(0, 3); return ['salt', ...L]; }
