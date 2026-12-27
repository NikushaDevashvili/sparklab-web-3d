// A short burst of paper confetti for a finished run. burst(x, y, z, how many, colours), tick(dt).
import * as T from 'three';
import { calm } from './util.js';
export function createParty(parent, max = 150) {
  const m = new T.InstancedMesh(new T.PlaneGeometry(.17, .11), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .6, emissive: '#fff', emissiveIntensity: .12 }), max), P = Array.from({ length: max }, () => ({ l: 0 })), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3(), c = new T.Color(); let on = false;
  m.frustumCulled = m.castShadow = false; m.userData.fit = false; m.visible = false; parent.add(m); for (let i = 0; i < max; i++) m.setColorAt(i, c.set('#fff'));
  return {
    burst(x, y, z, n = 90, colours = ['#ffc93d', '#e01327', '#0f4fe0', '#ffffff', '#19a974']) { if (calm) return; for (const k of P) { if (n-- <= 0) break; const a = Math.random() * 6.283, h = 1.2 + Math.random() * 3.4; Object.assign(k, { l: 1, x, y, z, vx: Math.cos(a) * h, vz: Math.sin(a) * h * .6, vy: 5 + Math.random() * 5.5, r: Math.random() * 6, w: 4 + Math.random() * 7, t: Math.random() * 6 }); m.setColorAt(P.indexOf(k), c.set(colours[Math.random() * colours.length | 0])); } m.instanceColor.needsUpdate = true; on = m.visible = true; },
    clear() { for (const k of P) k.l = 0; m.visible = on = false; },
    tick(dt) { if (!on) return; on = false; P.forEach((k, i) => { if (k.l > 0) { on = true; k.vx *= 1 - dt * 1.4; k.vz *= 1 - dt * 1.4; k.vy = Math.max(-1.7, k.vy - 11 * dt); k.t += dt; k.x += (k.vx + Math.sin(k.t * 3 + k.r) * .5) * dt; k.y += k.vy * dt; k.z += k.vz * dt; if (k.y < .04) { k.y = .04; k.vx = k.vz = 0; k.w = 0; k.l -= dt * .5; } else k.r += k.w * dt; } const g = k.l > 0 ? Math.min(1, k.l * 4) : 0; m.setMatrixAt(i, M.compose(p.set(k.x || 0, k.y || -9, k.z || 0), q.setFromEuler(k.y <= .05 ? e.set(Math.PI / 2, 0, k.r) : e.set(k.r, k.r * .7, k.r * .4)), s.setScalar(g))); }); m.instanceMatrix.needsUpdate = true; if (!on) m.visible = false; }
  };
}
