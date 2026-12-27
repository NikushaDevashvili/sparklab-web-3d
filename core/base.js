// Small helpers used everywhere, also by the start screen: nothing here needs the 3D engine.
export const $ = id => document.getElementById(id);
export let calm = false; // less motion: follows the computer's setting until someone chooses in the menu
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = t => t * t * (3 - 2 * t);
export const damp = (k, dt) => 1 - Math.exp(-k * dt);
export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('etp2-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('etp2-' + k, JSON.stringify(v)); } catch { } }
};
export const setCalm = (v, keep = true) => { calm = v; if (keep) store.set('calm', v); document.documentElement.classList.toggle('calm', v); };
setCalm(store.get('calm', matchMedia('(prefers-reduced-motion:reduce)').matches), false);
