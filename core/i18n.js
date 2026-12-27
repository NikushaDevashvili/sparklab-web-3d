// Languages. English is written in the code itself. Every other language is one file in lang/ (see PARTS.md).
// All text on screen passes through tr(): messages, buttons, labels on bottles, film captions, charts.
import { store } from './base.js';
export const LANGS = [['en', 'English'], ['ka', 'ქართული']];
export const lang = { id: 'en', missed: new Set() }; let D = null, low = null, seen = new Map();
const first = () => { const s = store.get('lang', null); return LANGS.some(l => l[0] === s) ? s : (navigator.language || '').toLowerCase().startsWith('ka') ? 'ka' : 'en'; };
export const words1 = () => lang.id !== 'en' && !!D?.few; // only the words of the start screen are here so far
export async function setLang(id = first(), keep = false, few = false) { // few: just the start screen, so that it opens at once
  let d = null; if (id !== 'en') d = (await import(`../lang/${id}${few ? '-home' : ''}.js`)).default;
  if (d && !few) await Promise.race([Promise.all([500, 700, 800].map(w => document.fonts.load(`${w} 40px "Noto Sans Georgian"`, 'აბგ'))).catch(() => { }), new Promise(r => setTimeout(r, 2500))]);
  D = d; low = d && Object.fromEntries(Object.entries(d.words).map(([k, v]) => [k.toLowerCase(), v])); seen = new Map(); if (!few) lang.missed.clear(); lang.id = id; document.documentElement.lang = id; if (keep) store.set('lang', id);
}
function find(s) {
  if (!/[A-Za-z]/.test(s)) return s; const w = D.words[s] ?? low[s.toLowerCase()]; if (w !== undefined) return w;
  for (const [re, f] of D.rules) { const m = s.match(re); if (m) return typeof f === 'string' ? f.replace(/\$(\d)/g, (_, i) => m[i] ?? '') : f(...m.slice(1)); }
}
const parts = (s, split, join) => { const p = s.split(split); if (p.length < 2) return; const o = p.map(find); return o.includes(undefined) ? undefined : o.join(join); };
export function tr(s) { // whole text first, then sentence by sentence, then item by item in a list
  if (!D || typeof s !== 'string' || !s) return s; if (seen.has(s)) return seen.get(s);
  const t = s.trim(); let o = find(t) ?? parts(t, /(?<=[.!?…]) +/, ' ') ?? parts(t, /, /, ', '); if (o === undefined) { lang.missed.add(t); o = t; }
  o = s.slice(0, s.indexOf(t)) + o + s.slice(s.indexOf(t) + t.length); if (seen.size > 3000) seen.clear(); seen.set(s, o); return o;
}
// Words painted on bottles, boards and signs. A language switch paints them again in place, so nothing on the bench restarts.
const painted = new Set(); let words = false;
export const hasWords = () => { words = true; }; // write() in kit.js says so while a picture is drawn
export const watchWords = f => { const was = words; words = false; f(); const has = words; words = was || has; return has; };
export const onLang = f => { painted.add(f); return () => painted.delete(f); }; // f() paints one picture again
export const repaint = () => { for (const f of [...painted]) f(); };
export const block = (id, html) => D?.blocks[id] ?? html; // longer pieces with links and lists, such as the teacher notes
export function trDom(root) { // translates finished HTML in place; keeps the English so that it can switch back
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (n.parentElement.closest('script,style,[data-raw]')) continue; n.en ??= n.data; const t = tr(n.en); if (n.data !== t) n.data = t; }
  for (const e of root.querySelectorAll('[aria-label],[title]')) for (const a of ['aria-label', 'title']) if (e.hasAttribute(a)) { const k = 'en_' + a; e[k] ??= e.getAttribute(a); e.setAttribute(a, tr(e[k])); }
  return root;
}
