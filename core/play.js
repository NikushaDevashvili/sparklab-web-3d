// The small effects every experiment in the new look needs, made once: bursts, rings, light dust, and the wooden and glass things that stand on the table.
import * as T from 'three';
import { mesh, box } from './kit.js';
import { bursts, rings, motes, flesh, clear, heroTime, heroSize, heroRoom } from './hero.js';
export function playSet(c, K, { dust = 14, at = [0, 3.4, 1], N = 380 } = {}) {
  heroRoom(c.stage.room); const bu = bursts(N), rg = rings(6), air = motes(dust, [14, 6, 4], '#fff0c8', [.02, .05], 9, .3), rnd = () => Math.random() - .5; air.position.set(...at); K.B.add(bu.m, rg.g, air);
  return { bu, rg, pop: (x, y, z, n, hex, v = 2, s = .06, l = .7, g = 2) => bu.fire(n, () => { const a = Math.random() * 6.283, q = .4 + Math.random() * .8; return { p: [x, y, z], v: [Math.cos(a) * v * q, Math.sin(a) * v * q, rnd()], s: s * (.5 + Math.random()), l: l * (.6 + Math.random() * .7), c: Array.isArray(hex) ? hex[Math.random() * hex.length | 0] : hex, g }; }),
    good(x, y, z, r = 2, hex = '#ffe39a') { rg.hit(x, y, z, r, hex, .7); this.pop(x, y, z, 20, [hex, '#ffffff', '#ffd98a'], 2.4); }, tick(f, t) { heroTime(t); heroSize(c.stage); rg.tick(f); K.fx.tick(f, .02); } };
}
export const lathe = (p, n = 48) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n);
export const wood = (o = {}) => flesh('#c99a62', { grain: ['#a8763e', [.35, 5.5, .2]], gloss: .3, sss: .2, ...o });
export const matte = (hex, o = {}) => flesh(hex, { gloss: .2, sss: .35, ...o });
export function bench(w, h, d = 1.2, parent) { // low wooden stand, its top is at height h
  const g = new T.Group(), m = wood(); mesh(box(w, .16, d, .06), m, 0, h - .08, 0, g); for (const k of [-1, 1]) mesh(box(.16, h - .12, d * .8, .05), m, k * (w / 2 - .3), (h - .16) / 2, 0, g); parent?.add(g); return g; }
export function glassPot(r, h, parent, o) { const m = mesh(lathe([[0, .02], [r * .92, .02], [r, .1], [r, h], [r + .04, h + .03], [r + .02, h + .05], [r - .04, h + .02], [r - .05, .14], [r * .88, .07], [0, .07]], 56), clear('#e6f6fb', o), 0, 0, 0, parent); m.castShadow = false; m.renderOrder = 9; return m; }
