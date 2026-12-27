// app/labs/baby-lab.js
import { clamp as clamp2, mix as mix2, damp, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { label } from "../core/rice.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { playSet, bench, wood as wood2, matte as matte2 } from "../core/play.js";
import { plinth } from "../core/hero.js";
import { makeGauge } from "../core/yeast.js";

// app/core/baby.js
import * as T from "three";
import { V, clamp, mix, ease, calm } from "../core/util.js";
import { mesh, box } from "../core/kit.js";
import { crowd } from "../core/jelly.js";
import { makeStory } from "../core/story.js";
import { flesh, clear, heroCell, halo } from "../core/hero.js";
import { lathe, matte, wood } from "../core/play.js";
import { sweep, lump } from "../core/torso.js";
import { size } from "./baby-biology.js";
var M = (hex, o = {}) => flesh(hex, { sss: 1.2, gloss: 0.5, bump: 0.2, rim: "#fff0e4", ...o });
var S3 = V();
var TEAM = [["#e8433a", "Heart"], ["#ffd23f", "Nerves"], ["#f0b48c", "Skin"], ["#f4efe2", "Bones"], ["#c8553a", "Muscles"], ["#5aa9e0", "Lungs"]];
var relax = (n) => {
  let s = 7;
  const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, r = 1 / Math.cbrt(n), P = Array.from({ length: n }, () => V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(1.2));
  for (let k = 0; k < 260; k++) {
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      S3.copy(P[i]).sub(P[j]);
      const d = Math.max(1e-3, S3.length()), o = 1.72 * r - d;
      if (o > 0) {
        S3.multiplyScalar(o / d * 0.5);
        P[i].add(S3);
        P[j].sub(S3);
      }
    }
    for (const p of P) {
      p.multiplyScalar(0.985);
      const l = p.length(), m = 1 - r * 0.92;
      if (l > m) p.multiplyScalar(Math.max(0, m) / l);
    }
  }
  return P;
};
function makeBall(R = 1.7, parent) {
  const N = 64, g = new T.Group(), L = [0, 1, 2, 3, 4, 5, 6].map((k) => relax(2 ** k));
  L[0][0].set(0, 0, 0);
  L[1][0].set(-0.44, 0, 0);
  L[1][1].set(0.44, 0, 0);
  const PA = L.map((P, k) => {
    if (!k) return [0];
    const Q = L[k - 1].map((q, i) => [q, i, 0]), U = P.map((p2, i) => i).sort((a, b) => P[b].length() - P[a].length()), out = [];
    for (const i of U) {
      let b = null, d = 1e9;
      for (const q of Q) if (q[2] < 2) {
        const e = q[0].distanceTo(P[i]);
        if (e < d) {
          d = e;
          b = q;
        }
      }
      b[2]++;
      out[i] = b[1];
    }
    return out;
  });
  const ce = crowd(N, new T.SphereGeometry(1, 34, 24), flesh("#fff", { inst: true, sss: 1.5, gloss: 0.9, bump: 0.25, rim: "#fff4ea" }), g), nu = crowd(N, new T.SphereGeometry(1, 20, 14), flesh("#fff", { inst: true, gloss: 0.6, sss: 1 }), g), sh = mesh(new T.SphereGeometry(R * 1.16, 60, 44), clear("#d6f0ff", { a: 0.03, edge: 0.55 }), 0, 0, 0, g);
  sh.castShadow = false;
  sh.renderOrder = 8;
  const A = new T.Color("#f7a98a"), C = new T.Color(), p = V();
  parent?.add(g);
  return { g, sh, set(k, { team = 0, apart = 0, t = 0, shell = 1 } = {}) {
    k = clamp(k, 0, 6);
    const a = Math.ceil(k), u = a === k ? 1 : ease(k - Math.floor(k)), P = L[a], n = 2 ** a, r = R / Math.cbrt(n) * 0.97, r0 = R / Math.cbrt(n / 2) * 0.97;
    sh.visible = shell > 0.05;
    sh.scale.setScalar(0.9 + 0.1 * shell);
    for (let i = 0; i < N; i++) {
      if (i >= n) {
        ce.off(i);
        nu.off(i);
        continue;
      }
      p.copy(P[i]);
      if (a && u < 1) p.lerp(L[a - 1][PA[a][i]], 1 - u);
      p.multiplyScalar(R);
      if (apart) p.x += (P[i].x < 0 ? -1 : 1) * apart * R * 0.72;
      const rr = (a && u < 1 ? mix(r0 * 0.86, r, u) : r) * (1 + (calm ? 0 : 0.012 * Math.sin(t * 2 + i * 1.7)));
      C.copy(A).lerp(C2.set(TEAM[Math.floor((Math.atan2(P[i].y, P[i].x) / 6.2832 + 0.5) * 5.999)][0]), team);
      ce.set(i, p.x, p.y, p.z, rr, C);
      nu.set(i, p.x * 1, p.y, p.z + rr * 0.72, rr * 0.34, team > 0.5 ? "#5a3a6a" : "#8f5bd0");
    }
    ce.done?.();
    nu.done?.();
  } };
}
var C2 = new T.Color();
function makeLittle(parent) {
  const g = new T.Group(), s = M("#f2b79c", { deep: "#c97a62" }), hd = new T.Group(), bo = new T.Group(), P = {};
  g.add(bo, hd);
  P.body = mesh(lump(0.62, 0.92, 0.52, (x, y, z) => [x + 0.3 * (1 - y * y) * 0.55 - 0.12 * y * y, y, z]), s, 0, 0, 0, bo);
  P.head = mesh(lump(0.62, 0.66, 0.54, (x, y, z) => [x * (x < 0 && y < -0.1 ? 0.88 : 1), y, z]), s, 0, 0, 0, hd);
  P.eye = mesh(lump(0.075, 0.075, 0.05), matte("#3a2a30", { gloss: 0.8 }), -0.34, 0.02, 0.42, hd);
  P.lid = mesh(sweep([[-0.44, 0, 0.4], [-0.34, -0.045, 0.47], [-0.22, -0.01, 0.48]], 0.016, { seg: 14, round: 8 }), matte("#a8604a"), 0, 0, 0, hd);
  P.nose = mesh(lump(0.07, 0.06, 0.07), s, -0.615, -0.08, 0.06, hd);
  P.mouth = mesh(sweep([[-0.55, -0.26, 0.18], [-0.47, -0.3, 0.28], [-0.38, -0.28, 0.34]], 0.018, { seg: 12, round: 8 }), matte("#b8524a"), 0, 0, 0, hd);
  P.ear = mesh(lump(0.09, 0.13, 0.06), s, 0.14, -0.04, 0.52, hd);
  P.hair = mesh(lump(0.6, 0.54, 0.53, (x, y, z) => [x, Math.max(y, -0.05 - 0.5 * Math.max(0, -x)), z]), flesh("#7a5236", { bump: 1.2, gloss: 0.1, fade: true }), 0.05, 0.14, -0.01, hd);
  P.hair.material.uniforms.op_.value = 0;
  const limb = (pts, r) => mesh(sweep(pts, (u) => r * (1 - 0.25 * u), { seg: 30, round: 16 }), s, 0, 0, 0);
  const arm = new T.Group(), leg = new T.Group(), arm2 = new T.Group(), leg2 = new T.Group();
  for (const [o, z] of [[arm, 0.4], [arm2, -0.34]]) {
    o.add(limb([[0, 0, 0], [-0.05, -0.36, 0.08], [-0.42, -0.3, 0.1]], 0.135), mesh(lump(0.12, 0.11, 0.1), s, -0.5, -0.26, 0.1));
    for (let i = 0; i < 4; i++) o.add(mesh(new T.CapsuleGeometry(0.028, 0.09, 5, 10), s, -0.61, -0.2 - i * 0.045, 0.13 - i * 0.02).rotateZ(1.4));
    o.position.set(-0.1, 0.46, z);
    bo.add(o);
  }
  for (const [o, z] of [[leg, 0.3], [leg2, -0.26]]) {
    o.add(limb([[0, 0, 0], [-0.52, 0.16, 0.06], [-0.6, -0.02, 0.08]], 0.19), limb([[-0.58, 0.02, 0.08], [-0.36, -0.36, 0.1], [-0.3, -0.44, 0.1]], 0.135), mesh(lump(0.2, 0.09, 0.11), s, -0.4, -0.5, 0.12));
    o.position.set(0.05, -0.62, z);
    bo.add(o);
  }
  P.tail = mesh(sweep([[0.1, -0.75, 0], [-0.1, -1.05, 0], [-0.42, -1.05, 0]], (u) => 0.2 * (1 - 0.8 * u), { seg: 24 }), s, 0, 0, 0, bo);
  P.heart = mesh(lump(0.13, 0.13, 0.1), flesh("#e8323a", { glow: 0.5, gloss: 0.8 }), -0.42, 0.3, 0.42, bo);
  P.heart.renderOrder = 5;
  const cord = mesh(sweep([...Array(26)].map((_, i) => {
    const u = i / 25;
    return [-0.52 - u * 1.25 + Math.sin(u * 9) * 0.1, -0.12 - u * 0.75 + Math.cos(u * 12) * 0.1, 0.22 + Math.sin(u * 11) * 0.08];
  }), 0.055, { seg: 120, round: 10 }), M("#e8b8b0", { grain: ["#a85a78", [4, 4, 4]], gloss: 0.9 }), 0, 0, 0, g);
  parent?.add(g);
  return { g, set(w, t = 0) {
    const e = clamp((w - 4) / 36, 0, 1), l = ease(clamp((w - 5) / 6, 0, 1)), hs = mix(1.06, 0.8, clamp((w - 8) / 26, 0, 1)), br = calm ? 0 : Math.sin(t * 1.3) * 0.012;
    hd.scale.setScalar(hs);
    hd.position.set(mix(-0.42, -0.3, e), mix(0.72, 1.18, clamp((w - 5) / 14, 0, 1)), 0);
    hd.rotation.z = mix(0.62, 0.22, clamp((w - 5) / 16, 0, 1)) + br;
    bo.scale.set(mix(0.62, 1.06, clamp((w - 5) / 25, 0, 1)), mix(0.8, 1, l), mix(0.7, 1, l));
    for (const o of [arm, arm2]) {
      o.scale.setScalar(Math.max(1e-3, mix(0.12, 1, l)));
      o.rotation.z = Math.sin(t * 0.9 + (o === arm ? 0 : 2)) * 0.1 * l * (calm ? 0 : 1);
    }
    for (const o of [leg, leg2]) {
      o.scale.setScalar(Math.max(1e-3, mix(0.12, 1, l)));
      o.rotation.z = Math.max(0, Math.sin(t * 0.8 + (o === leg ? 1 : 3))) * 0.16 * l * (calm ? 0 : 1) * (w > 14 ? 1 : 0.3);
    }
    P.tail.visible = w < 9;
    P.tail.scale.setScalar(clamp((9 - w) / 3, 1e-3, 1));
    P.eye.visible = w < 11;
    P.lid.visible = w >= 11;
    P.nose.scale.setScalar(clamp((w - 7) / 6, 0.01, 1));
    P.ear.scale.setScalar(clamp((w - 8) / 8, 0.01, 1));
    P.mouth.visible = w > 9;
    const b = Math.max(0, Math.sin(t * (w < 8 ? 11 : 14))) ** 3;
    P.heart.visible = w >= 5.5;
    P.heart.scale.setScalar(Math.max(1e-3, (1 + 0.3 * b) * clamp((22 - w) / 6, 0, 1)));
    P.heart.material.uniforms.glow.value = 0.3 + 0.7 * b;
    P.hair.visible = w > 26;
    P.hair.material.uniforms.op_.value = clamp((w - 26) / 10, 0, 0.85);
    cord.scale.setScalar(mix(0.8, 1, l));
    s.uniforms.op_ && s.uniforms.c.value.set("#f6c4b0").lerp(C2.set("#efb091"), e);
  } };
}
function makeFruit(k) {
  const g = new T.Group();
  if (k === "poppy") mesh(lump(0.012, 0.012, 0.012), matte("#2b2f3a"), 0, 0.012, 0, g);
  else if (k === "berry") {
    const c = crowd(40, new T.SphereGeometry(1, 12, 9), flesh("#fff", { inst: true, gloss: 1, sss: 1.4 }), g);
    for (let i = 0; i < 40; i++) {
      const u = i / 40, a = i * 2.4, r = 0.072 * Math.sin(0.5 + u * 2.4);
      c.set(i, Math.cos(a) * r, 0.02 + u * 0.13, Math.sin(a) * r, 0.021, "#e0305a");
    }
    c.done?.();
  } else if (k === "lentil") mesh(lump(0.028, 0.012, 0.028), flesh("#c8863a", { gloss: 0.6 }), 0, 0.012, 0, g);
  else if (k === "straw") {
    const m = mesh(lump(0.14, 0.17, 0.14, (x, y, z) => {
      const q = y < 0 ? 1 - 0.45 * y * y : 1;
      return [x * q, y, z * q];
    }), flesh("#e0282f", { gloss: 1, bump: 0.6 }), 0, 0.15, 0, g);
    m.rotation.z = 1.5;
    const c = crowd(5, lump(0.06, 0.012, 0.025), flesh("#fff", { inst: true }), g), Q = new T.Quaternion(), E = new T.Euler();
    for (let i = 0; i < 5; i++) c.set(i, -0.165, 0.15 + Math.sin(i * 1.257) * 0.05, Math.cos(i * 1.257) * 0.05, 1, "#4f9a3a", Q.setFromEuler(E.set(i * 1.257, 0, 1.3)));
    c.done?.();
  } else if (k === "corn") {
    mesh(sweep([[-1.05, 0.24, 0], [0, 0.24, 0], [1.05, 0.24, 0]], (u) => 0.22 * Math.sin(Math.PI * clamp(0.12 + u * 0.84, 0, 1)) ** 0.5, { seg: 60, round: 24 }), flesh("#ffcf3a", { grain: ["#d99a1a", [9, 9, 9]], bump: 1.6, gloss: 0.6 }), 0, 0, 0, g);
    for (const z of [-1, 1]) mesh(sweep([[-1.12, 0.22, 0], [-0.7, 0.16, z * 0.22], [-0.1, 0.12, z * 0.26]], (u) => 0.1 * (1 - u * 0.7), { seg: 20 }), flesh("#6fae3c", { gloss: 0.3 }), 0, 0, 0, g);
  } else if (k === "lime") mesh(lump(0.24, 0.24, 0.27).rotateY(1.57), flesh("#7fbf2f", { bump: 0.8, gloss: 0.8 }), 0, 0.24, 0, g);
  else if (k === "avocado") {
    const m = mesh(lump(0.34, 0.58, 0.34, (x, y, z) => {
      const q = y > 0 ? 1 - 0.42 * y * y : 1;
      return [x * q, y, z * q];
    }), flesh("#3f5a26", { bump: 1.6, gloss: 0.5 }), 0, 0.34, 0, g);
    m.rotation.z = 1.2;
  } else if (k === "banana") mesh(sweep([[-0.78, 0.42, 0], [-0.45, 0.2, 0], [0, 0.16, 0], [0.45, 0.22, 0], [0.8, 0.5, 0]], (u) => 0.17 * Math.sin(Math.PI * clamp(u * 0.92 + 0.05, 0, 1)) ** 0.5, { seg: 50, round: 6 }), flesh("#ffd43a", { gloss: 0.5 }), 0, 0.02, 0, g);
  else if (k === "egg") {
    const m = mesh(lump(0.46, 1.15, 0.46, (x, y, z) => {
      const q = 1 - 0.3 * y;
      return [x * q, y, z * q];
    }), flesh("#4a2560", { gloss: 1.4, sss: 0.4 }), 0, 0.52, 0, g);
    m.rotation.z = 1.45;
    const c = mesh(lathe([[0, 0], [0.3, 0.02], [0.34, 0.1], [0.12, 0.16], [0.07, 0.42], [0, 0.43]], 20), flesh("#5f9a3a"), -1, 0.55, 0, g);
    c.rotation.z = 1.5;
  } else mesh(lump(1.75, 1.32, 1.35), flesh("#3f8a34", { grain: ["#1f4a1c", [2.6, 0.35, 0.4]], gloss: 0.8 }), 0, 1.3, 0, g);
  return g;
}
function makeWomb(parent, r = 2.35) {
  const g = new T.Group(), c = heroCell(new T.SphereGeometry(r, 72, 52), { a: "#ffd0c0", b: "#d86a78", c: "#ff9a9a", wob: 6e-3 });
  g.add(c.g);
  parent?.add(g);
  return { g, c };
}
function makeMonth(parent) {
  const g = new T.Group(), R = 2.55, N = 28, hx = (d) => d <= 5 ? "#d8434f" : d >= 12 && d <= 15 ? "#ffc23a" : d < 12 ? "#8fc9a0" : "#8fb0dc", T_ = [...Array(N)].map((_, i) => {
    const a = Math.PI / 2 - (i + 0.5) / N * 6.28318, m = mesh(new T.CapsuleGeometry(0.155, 0.17, 8, 18), flesh(hx(i + 1), { gloss: 0.6 }), Math.cos(a) * R, Math.sin(a) * R, 0, g);
    m.rotation.z = a - Math.PI / 2;
    return { m, a };
  });
  mesh(new T.TorusGeometry(R, 0.34, 18, 110).scale(1, 1, 0.35), wood(), 0, 0, -0.12, g);
  const w = M("#e8a0a4", { deep: "#b8606a" });
  const out = new T.Shape();
  out.moveTo(-0.95, 0.78);
  out.bezierCurveTo(-0.55, 1.12, 0.55, 1.12, 0.95, 0.78);
  out.bezierCurveTo(1.02, 0.3, 0.62, -0.25, 0.4, -0.85);
  out.lineTo(0.34, -1.42);
  out.lineTo(-0.34, -1.42);
  out.lineTo(-0.4, -0.85);
  out.bezierCurveTo(-0.62, -0.25, -1.02, 0.3, -0.95, 0.78);
  const inn = (k) => {
    const s = new T.Shape(), f = mix(0.86, 0.3, k);
    s.moveTo(-0.64 * f - 0.06, 0.58 * mix(1.05, 0.8, k));
    s.quadraticCurveTo(0, 0.72 * mix(1.05, 0.72, k), 0.64 * f + 0.06, 0.58 * mix(1.05, 0.8, k));
    s.bezierCurveTo(0.52 * f, 0.1, 0.22 * f, -0.4, 0.1, -0.95);
    s.lineTo(0.08, -1.42);
    s.lineTo(-0.08, -1.42);
    s.lineTo(-0.1, -0.95);
    s.bezierCurveTo(-0.22 * f, -0.4, -0.52 * f, 0.1, -0.64 * f - 0.06, 0.58 * mix(1.05, 0.8, k));
    return s;
  };
  mesh(new T.ExtrudeGeometry(out, { depth: 0.3, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 20 }), w, 0, 0, -0.2, g);
  const li = mesh(new T.ShapeGeometry(inn(0), 24), flesh("#c8303f", { gloss: 0.8, bump: 0.7 }), 0, 0, 0.19, g), ho = mesh(new T.ShapeGeometry(inn(1), 24), matte("#5a1622"), 0, 0, 0.21, g);
  li.castShadow = ho.castShadow = false;
  const tu = [-1, 1].map((k) => [[k * 0.92, 0.76, 0.05], [k * 1.35, 1, 0.1], [k * 1.62, 0.7, 0.12], [k * 1.55, 0.34, 0.14]]);
  tu.forEach((p) => mesh(sweep(p, (u) => 0.085 + 0.06 * u, { seg: 40 }), w, 0, 0, 0, g));
  const ov = [-1, 1].map((k) => mesh(lump(0.24, 0.17, 0.16), M("#f2dcc0"), k * 1.34, 0.2, 0.12, g));
  void ov;
  const eg = mesh(new T.SphereGeometry(0.095, 26, 20), flesh("#ffe04a", { glow: 0.5, gloss: 1 }), 0, 0, 0, g), ha = halo("#ffe04a", 0.9, 0.8, 13), pt = mesh(new T.ConeGeometry(0.15, 0.34, 24).rotateX(0), matte("#2b3138"), 0, 0, 0.3, g), way = new T.CatmullRomCurve3([[1.34, 0.24, 0.3], [1.62, 0.55, 0.3], [1.45, 0.95, 0.28], [1, 0.78, 0.26], [0.4, 0.4, 0.26], [0.05, -0.1, 0.26]].map((p) => V(...p)));
  g.add(ha);
  parent?.add(g);
  let last = -1;
  return { g, set(day, l, egg, t = 0) {
    const a = Math.PI / 2 - (day - 0.5) / N * 6.28318;
    pt.position.set(Math.cos(a) * (R - 0.52), Math.sin(a) * (R - 0.52), 0.25);
    pt.rotation.z = a - Math.PI / 2;
    T_.forEach((q, i) => {
      const on = i + 1 === Math.round(day);
      q.m.scale.setScalar(on ? 1.28 : 1);
      q.m.material.uniforms.glow.value = on ? 0.35 : 0;
    });
    if (Math.abs(l - last) > 0.015) {
      last = l;
      ho.geometry.dispose();
      ho.geometry = new T.ShapeGeometry(inn(l), 20);
    }
    eg.visible = ha.visible = egg >= 0;
    if (egg >= 0) {
      way.getPointAt(clamp(egg, 0, 1), S3);
      eg.position.copy(S3);
      ha.position.copy(S3);
      eg.scale.setScalar(1 + 0.06 * Math.sin(t * 4));
    }
  } };
}
var createBabyFilm = makeStory([
  (k) => {
    k.title("One cell becomes many");
    const g = k.add(new T.Group()), b = makeBall(1.75, g), n = k.note(g, "1 cell", 0, 0, 0.3, 1.1, "#e07a5a");
    k.tag(g, "Same size", "only the cells get smaller", [1.5, 0.9], [4.4, 1.6], 4.5, "#2f86de", { tallTo: [0.4, 2.7] });
    return (u, t) => {
      const w = k.tall, q = clamp((u - 0.8) / 1.35, 0, 6), v = Math.floor(q) + ease(clamp(q % 1 * 2.2, 0, 1));
      g.position.set(w ? 0 : -1, w ? -0.2 : 0.1, 0);
      b.set(Math.min(6, v), { t });
      b.g.rotation.y = Math.sin(t * 0.4) * 0.3;
      n.l.say(Math.round(2 ** Math.floor(Math.min(6, v + 0.4))) + (v < 0.6 ? " cell" : " cells"));
      n.to = [0, -2.45];
    };
  },
  (k) => {
    k.title("Same plan, other jobs");
    const g = k.add(new T.Group()), b = makeBall(1.75, g), N = TEAM.slice(0, 5).map(([h, n], i) => k.note(g, n, 0, 0, 3 + i * 0.7, 0.88, h));
    return (u, t) => {
      const w = k.tall;
      b.set(6, { team: ease(clamp((u - 1.4) / 1.6, 0, 1)), t, shell: 1 - clamp((u - 1) / 1, 0, 1) });
      g.position.set(0, 0.1, 0);
      b.g.rotation.y = 0;
      N.forEach((q, i) => {
        const a = ((i + 0.5) / 6 - 0.5) * 6.2832;
        q.to = [Math.cos(a) * (w ? 2.1 : 3.4), Math.sin(a) * (w ? 2.5 : 1.95)];
      });
    };
  },
  (k) => {
    k.title("Nine months in a warm place");
    const g = k.add(new T.Group()), w = makeWomb(g, 2.15), l = makeLittle(g), n = k.note(g, "Week 4", 0, 0, 0.2, 1.05, "#d8607a");
    k.tag(g, "Navel cord", "brings food and oxygen from the mother", [-1.1, -0.6], [-3.75, -1.4], 2.5, "#a85a78", { tallTo: [-0.6, -3.6] });
    k.tag(g, "Warm water", "protects from bumps", [1.5, 1.2], [4.3, 1.9], 4.5, "#d8607a", { tallTo: [1.1, 2.8] });
    w.c.U.see.value = 0.62;
    return (u, t) => {
      const q = mix(5, 40, ease(clamp((u - 0.8) / 7, 0, 1)));
      l.set(q, t);
      l.g.scale.setScalar(mix(0.72, 1.02, ease(clamp((q - 5) / 30, 0, 1))));
      l.g.position.set(0.12, -0.15, 0);
      n.l.say(`Week ${Math.round(q)}`);
      n.to = k.tall ? [0, -2.65] : [3.9, -1.8];
      g.position.set(k.tall ? 0 : 0, k.tall ? 0.1 : 0.1, 0);
      g.scale.setScalar(k.tall ? 0.98 : 1.05);
    };
  }
]);

// app/labs/baby-lab.js
import { size as size2, FRUIT, STEPS, DAYS, lining, oest, prog, TURN } from "./baby-biology.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>One single cell divides again and again, its cells take on different jobs, and after about forty weeks a baby is born.</p></div>
<div><h3>How the rounds work</h3><p><b>One, two, four, eight:</b> divide the first cell and find out how twins start.</p><p><b>Nine months:</b> five guesses. When does the heart beat, when does the baby hear? The fruit beside it has the same size.</p><p><b>The ring of 28 days:</b> for older classes, about grade 7 and up. What happens in a woman’s body each month, and why.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Bring the real fruits</b> and put them in a row on the table.</li><li><b>Stretch a string</b> of 50 cm: as long as a newborn baby.</li><li><b>Collect questions on paper,</b> without names, before the lesson about the monthly cycle.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does the ball not get bigger at first?</li><li>What does the baby need the cord for?</li><li>Why is a period not an illness?</li></ul></div>
<div class="warn"><h3>Good to know before the lesson</h3><p>Some pupils have lost a brother or sister, were adopted, or live in many different kinds of families. Say so kindly: every family is a family. Agree on respectful words, and let nobody tell private things in front of the class. Follow the rules of your school and tell parents beforehand if that is usual.</p></div>
<div><h3>Where it fits</h3><p>Grade 3: life cycles (NGSS 3-LS1-1). Middle school: growth and inheritance (MS-LS1-4, MS-LS3-2). High school: cell division and different kinds of cells (HS-LS1-1, HS-LS1-4). In Georgia: human reproduction and development in the exam programme.</p></div>
<div><h3>What is real and what is simplified</h3><p>The first cell starts when an egg cell and a sperm cell join. The numbers of cells are rounded: real divisions soon run out of step. Weeks are counted as doctors do, from the first day of the last period, which is about two weeks before the first cell. The sizes are averages from head to bottom, every baby is a little different, and the drawing is much enlarged. The fruits have the real size. A cycle of ${DAYS} days is a school-book example. In adults 21 to 35 days are normal, and in the first years it is often irregular.</p></div>`;
var LEARNED = ["One cell becomes two, four, eight. At first the ball stays the same size.", "All cells have the same plan, but each kind reads other pages of it.", "After about 40 weeks a baby is ready to be born."];
var ASK = [{ q: "How do identical twins start?", right: "One ball of cells falls into two", wrong: ["Two babies grow together", "The mother eats for two"], why: "Both halves have the same plan. So identical twins look so much alike." }, { q: "What is the cord good for?", right: "It brings food and oxygen", wrong: ["It holds the baby up", "The baby breathes air through it"], why: "The baby swims in water and cannot breathe or eat. Everything comes from the mother’s blood." }, { q: "What is a period?", right: "The soft lining leaves the body", wrong: ["A wound", "An illness"], why: "It is a normal, healthy part of the month. Next month a new lining grows." }];
var BX = -1.5;
var BY = 3.15;
var WX = -2;
var WY = 3.15;
var FX = 2.65;
var MX = -1.75;
var MY = 3.08;
var DAY = [0, 1, 2, 3, 4, 5, 5];
var baby_lab_default = kitLab({
  id: "baby",
  sunny: true,
  title: "From one cell to a baby",
  blurb: "You were one single cell once.",
  topic: "Development, nine months, monthly cycle",
  subject: "Biology",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createBabyFilm, at: [10, 19], end: 30, captions: [[0, "An egg cell and a sperm cell join: one new cell. It divides into two, four, eight. The ball stays the same size, the cells get smaller."], [10, "Every cell has the same building plan. But each kind reads only its own pages. So one becomes a heart cell and another a nerve cell."], [19, "The baby floats in warm water, safe from bumps. Through the cord it gets food and oxygen. After about forty weeks it is born."]] },
  build(c) {
    const { S } = c, K = makeSet(c, ["split", "months", "ring"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.5, lift: 3, bounds: [11, 5.9, 3.05], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K, X = playSet(c, K);
    const A = makeBall(1.75, G.split), B = makeBall(1.75, G.split), pl = plinth(1.5, "#ffc9a0"), nl = label(0.66, 900, 92), dl = label(0.46, 700, 88), tl = TEAM.map(() => {
      const l = label(0.4, 420, 86);
      G.split.add(l);
      return l;
    });
    A.g.position.set(BX, BY, 0);
    pl.g.position.set(BX, 0, 0);
    pl.power(0.35);
    nl.position.set(BX, 5.75, 0.4);
    dl.position.set(2.4, 3.9, 0.3);
    G.split.add(pl.g, nl, dl);
    const womb = makeWomb(G.months, 2.3), wsee = womb.c.U.see, kid = makeLittle(G.months), fr = Object.fromEntries(FRUIT.map(([, k2]) => {
      const f = makeFruit(k2);
      f.position.set(FX, 0.86, 0.4);
      G.months.add(f);
      return [k2, f];
    })), fb = bench(3.9, 0.86, 1.7, G.months), wl = label(0.66, 700, 92), fl = label(0.44, 1e3, 86), sl = label(0.44, 800, 86), ruler = mesh2(box2(3.6, 0.05, 0.16, 0.02), matte2("#ffd65a"), FX, 0.885, 1.28, G.months);
    fb.position.set(FX, 0, 0.4);
    for (let i = 0; i <= 36; i++) mesh2(box2(0.014, 0.012, i % 5 ? 0.07 : 0.15, 3e-3), matte2("#3a2410"), FX - 1.8 + i * 0.1, 0.916, 1.28 + (i % 5 ? 0.045 : 0), G.months);
    void ruler;
    womb.g.position.set(WX, WY, 0);
    wl.position.set(WX, 5.85, 0.3);
    fl.position.set(FX, 4.55, 0.5);
    sl.position.set(FX, 4, 0.5);
    G.months.add(wl, fl, sl);
    const ws = mesh2(box2(0.22, 0.9, 0.22, 0.05), wood2(), WX, 0.42, -0.2, G.months);
    mesh2(box2(2, 0.12, 1.2, 0.05), wood2(), WX, 0.06, -0.1, G.months);
    void ws;
    wsee.value = 0.62;
    const mo = makeMonth(G.ring), q1 = makeGauge("#ff9ab0", "#c23a5e", G.ring, { h: 3 }), q2 = makeGauge("#9ac0ff", "#3557b0", G.ring, { h: 3 }), g1 = label(0.38, 620, 84), g2 = label(0.38, 620, 84), md = label(0.6, 700, 92);
    mo.g.position.set(MX, MY, 0.1);
    q1.g.position.set(2.25, 0, 0.4);
    q2.g.position.set(3.75, 0, 0.4);
    g1.position.set(2.25, 3.72, 0.8);
    g2.position.set(3.75, 4.22, 0.8);
    md.position.set(3, 5.3, 0.3);
    G.ring.add(g1, g2, md);
    let k = 0, kv = 0, apart = 0, av = 0, team = 0, tv = 0, tw = 0, ok = 0, qi = 0, wk = 4, wv = 4, ansT = 0, pick = 0, day = 1, dv = 1, spin = 0, seen = 0;
    const divide = () => {
      if (S.phase !== "div" || k >= 6 || kv < k - 0.3) return;
      k++;
      c.sound.note(330 * 2 ** (k * 2 / 12), 0.09, 1.2);
      X.good(BX, BY, 1.6, 2.6, "#ffc9a0");
      c.refresh();
    }, answer = (i) => {
      if (S.phase !== "guess" || ansT) return;
      const q = STEPS[qi];
      pick = q[1][i];
      S.good_ = pick === q[2];
      if (S.good_) ok++;
      ansT = 0.01;
      wk = pick;
      c.chord(S.good_, 523 + qi * 40);
      c.refresh();
    }, reply = (i) => {
      if (S.phase !== "turn" || ansT) return;
      const q = TURN[qi];
      S.good_ = i === q[2];
      if (S.good_) ok++;
      ansT = 0.01;
      day = q[3];
      c.chord(S.good_, 523 + qi * 40);
      c.refresh();
    }, move = (v) => {
      wk = clamp2(Math.round(wk) + v, 5, 40);
      c.sound.pop(360 + wk * 9, 0.06, 1);
      c.refresh();
    };
    const fruit = (w) => FRUIT.reduce((a, b) => Math.abs(b[0] - w) < Math.abs(a[0] - w) ? b : a), cm = (w) => {
      const v = size2(w);
      return v < 1 ? `${Math.round(v * 10)} mm` : `${v < 10 ? v.toFixed(1) : Math.round(v)} cm`;
    }, opts = (q) => q[1].map((w) => `Week ${w}`);
    return {
      first: "split",
      views: (m) => m,
      modes: { split() {
        K.show("split");
        k = kv = apart = av = team = tv = tw = 0;
        S.q1 = S.q2 = S.q3 = 0;
        c.go("s1");
      }, months() {
        K.show("months");
        qi = ok = 0;
        ansT = 0;
        wk = wv = 5;
        c.go("guess");
      }, ring() {
        K.show("ring");
        qi = ok = 0;
        ansT = 0;
        day = dv = 1;
        spin = 1;
        seen = 0;
        c.go("watch");
      } },
      phases: {
        s1: { step: 1, hint: "This is how everybody starts: one single cell. Soon it divides, again and again. What happens to the ball?", buttons: [["It gets bigger each time", c.bet("q1", 0, "div")], ["It stays the same size", c.bet("q1", 1, "div")], ["It gets smaller", c.bet("q1", 0, "div")]] },
        div: { step: 1, hint: () => k < 6 ? k ? `${2 ** k} cells, and the ball is still the same size. Go on!` : "Take the handle and pull the cell in two!" : "64 cells after about five days, and the ball has not grown. The cells have only become smaller.", buttons: () => k < 6 ? [["Divide", divide, "aid"]] : [["Go on", "s2", true]], stuck: "Drag the round handle to the side.", hand: { name: "Pull apart", a: [BX + 1, BY], b: [BX + 2.5, BY], z: 1.4, drag: 1.8, again: true, when: () => k < 6 && kv > k - 0.35, move: (v) => {
          S.pl = v * 0.8;
        }, run: () => {
          S.pl = 0;
          divide();
        } } },
        s2: { step: 2, enter: () => {
          k = 1;
        }, hint: "Back to two cells. Sometimes the two fall apart. What happens then?", buttons: [["Identical twins", c.bet("q2", 1, "twin")], ["Two half babies", c.bet("q2", 0, "twin")], ["Nothing grows", c.bet("q2", 0, "twin")]] },
        twin: { step: 2, quiet: true, enter: () => {
          apart = 1;
          tw = 0;
        }, hint: "Each half has the whole building plan. So two children grow, with the same genes: identical twins!" },
        s3: { step: 3, enter: () => {
          apart = 0;
          tw = 0;
          k = 6;
          kv = 5.2;
        }, hint: "All 64 cells have the same plan. How can one become a heart cell and another a bone cell?", buttons: [["They read different pages", c.bet("q3", 1, "team")], ["They get different plans", c.bet("q3", 0, "team")], ["Pure chance", c.bet("q3", 0, "team")]] },
        team: { step: 3, quiet: true, enter: () => {
          team = 1;
        }, hint: "The plan is the same, but each kind reads its own pages. So they become heart, nerves, skin, bones …" },
        guess: { step: 1, hint: () => ansT ? `${S.good_ ? "Right!" : "Not quite."} ${STEPS[qi][3]}` : `${qi + 1} of 5. ${STEPS[qi][0]}`, buttons: () => ansT ? [[qi < 4 ? "Next" : "Go on", () => {
          if (ansT < 1.2) return;
          ansT = 0;
          if (qi < 4) {
            qi++;
            c.refresh();
          } else c.go("free");
        }, true]] : opts(STEPS[qi]).map((t, i) => [t, () => answer(i)]) },
        free: { step: 2, hint: "Now travel through the weeks yourself. The fruit has the same size as the baby.", buttons: () => [["Earlier", () => move(-3)], ["Later", () => move(3)], ["Finish", () => {
          c.addRun({ k: "months", n: ok });
          c.win({ months: 1, n: ok });
        }, true]] },
        watch: { step: 1, hint: () => dv < 5.5 ? "Day 1: the soft lining from last month leaves the body. That is the period." : dv < 12.5 ? "A new lining grows, and an egg cell gets ripe." : dv < 16 ? "About day 14 the egg cell sets off." : "The lining waits. If no baby starts, the next round begins.", buttons: () => seen ? [["Go on", "turn", true]] : [] },
        turn: { step: 2, enter: () => {
          spin = 0;
        }, hint: () => ansT ? `${S.good_ ? "Right!" : "Not quite."} ${TURN[qi][4]}` : `${qi + 1} of 4. ${TURN[qi][0]}`, buttons: () => ansT ? [[qi < 3 ? "Next" : "Finish", () => {
          if (ansT < 0.8) return;
          ansT = 0;
          if (qi < 3) {
            qi++;
            c.refresh();
          } else {
            c.addRun({ k: "ring", n: ok });
            c.win({ ring: 1, n: ok });
          }
        }, true]] : TURN[qi][1].map((t, i) => [t, () => reply(i)]) },
        done: {}
      },
      targets: () => [],
      onDrop() {
      },
      onTap() {
      },
      layout: (q) => K.layout(q),
      tick(f, t, p) {
        X.tick(f, t);
        let lk = K.look(-1.5, 3);
        if (K.now === "split") {
          {
            const g = k + (p === "div" ? S.pl || 0 : 0) - kv;
            kv += clamp2(g, -f * 3, f * (S.pl ? 5 : 1.5));
          }
          if (kv > k) kv = Math.max(k, kv - f * 4);
          av += (apart - av) * damp(1.6, f);
          tv += (team - tv) * damp(1.4, f);
          if (p === "twin") {
            tw = Math.min(4, tw + f * (S.t > 2 ? 0.75 : 0));
            if (S.t > 8.5) c.go("s3");
          }
          if (p === "team" && S.t > 6) {
            const n2 = (S.q1 || 0) + (S.q2 || 0) + (S.q3 || 0);
            c.addRun({ k: "split", n: n2 });
            c.win({ split: 1, n: n2 });
          }
          const two = p === "twin" && av > 0.93, s = Math.min(1, mix2(1, 0.8, av));
          B.g.visible = two;
          if (two) {
            const g = tw;
            A.set(g, { t });
            B.set(g, { t: t + 1 });
            const e = 0.8;
            A.g.scale.setScalar(e);
            B.g.scale.setScalar(e);
            A.g.position.set(BX - 1.55, BY, 0);
            B.g.position.set(BX + 1.85, BY, 0);
          } else {
            A.set(p === "s2" || p === "twin" ? 1 : kv, { t, team: tv, apart: av * 1.1, shell: 1 - Math.max(av, tv) });
            A.g.scale.setScalar(s);
            A.g.position.set(BX, BY, 0);
          }
          A.g.rotation.y = tv > 0.02 ? A.g.rotation.y * (1 - damp(4, f)) : Math.sin(t * 0.5) * 0.25 * (1 - av);
          const n = 2 ** Math.round(two ? tw : p === "s2" || p === "twin" ? 1 : kv);
          nl.say(two ? "Identical twins" : n === 1 ? "1 cell" : `${n} cells`);
          dl.visible = p === "div";
          dl.say(`Day ${DAY[k]}`);
          tl.forEach((l, i) => {
            const a = ((i + 0.5) / 6 - 0.5) * 6.2832;
            l.visible = tv > 0.5;
            l.position.set(BX + Math.cos(a) * 2.75, BY + Math.sin(a) * 2.15, 1);
            l.say(TEAM[i][1]);
          });
          lk = K.look(BX, BY);
        }
        if (K.now === "months") {
          if (ansT) {
            ansT += f;
            if (ansT > 2.6 && wk !== STEPS[qi][2]) wk = Math.min(40, STEPS[qi][2]);
          }
          const to = clamp2(wk, 4.2, 40);
          wv += (to - wv) * damp(1.9, f);
          kid.set(wv, t);
          kid.g.position.set(WX + 0.12, WY - 0.12, 0.1);
          kid.g.scale.setScalar(mix2(0.78, 1.1, ease2(clamp2((wv - 5) / 32, 0, 1))));
          womb.g.position.y = WY + Math.sin(t * 0.8) * 0.02;
          const q = fruit(wv);
          for (const [, id] of FRUIT) fr[id].visible = id === q[1];
          const v = Math.round(wv);
          wl.say(`Week ${v}`);
          fl.say(q[2]);
          sl.say(`Baby: ${cm(v)}`);
          lk = K.look(WX, WY);
        }
        if (K.now === "ring") {
          if (ansT) ansT += f;
          if (spin) {
            const was = dv;
            dv += f * 2.1;
            if (Math.floor(was) !== Math.floor(dv)) {
              c.refresh();
              if (Math.floor(dv) === 14) {
                c.sound.note(784, 0.08, 1.2);
                X.good(MX + 1.34, MY + 0.3, 0.8, 1.2);
              }
            }
            if (dv >= 28.9) {
              dv = 1;
              if (!seen) {
                seen = 1;
                c.refresh();
              }
            }
          } else {
            const d = day - dv;
            dv += d * damp(2.6, f);
          }
          const e = dv >= 14 && dv < 19 ? (dv - 14) / 5 : dv >= 8 && dv < 14 ? 0 : -1;
          mo.set(dv, lining(dv), e, t);
          q1.set(oest(dv));
          q2.set(prog(dv));
          g1.say("Oestrogen");
          g2.say("Progesterone");
          md.say(`Day ${Math.min(28, Math.floor(dv + 0.02))}`);
          lk = K.look(MX, MY);
        }
        K.dim(f, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.split ? r.n === 3 ? "Three right guesses out of three!" : `${r.n} of 3 guesses were right.` : r.months ? r.n === 5 ? "Five out of five!" : `${r.n} of 5 guesses were right.` : r.n === 4 ? "Four out of four!" : `${r.n} of 4 guesses were right.`,
      after: (r) => r.split ? [["Nine months", "months"], ["The ring of 28 days", "ring"], ["Again", "split"]] : r.months ? [["Again", "months"], ["The ring of 28 days", "ring"]] : [["Again", "ring"], ["Nine months", "months"]],
      next: [["Nine months", "From a poppy seed to a melon", "months", "months"], ["The ring of 28 days", "For older classes", "ring", "ring"], ["How does it work?", "Cells that choose a job", "film"]],
      card: (r) => r.split ? { n: 64, unit: "", label: "cells after about five days", say: `Your class guessed ${r.n} of 3 right.`, bars: [["Day 1", 2], ["Day 2", 4], ["Day 3", 8], ["Day 5", 64]].map(([name, v], i) => ({ name, v, text: `${v} cells`, fill: ["#f3c4b0", "#f0a88a", "#e88a66", "#e07a5a"][i], main: i === 3 })), ask: ASK[0] } : r.months ? { n: 40, unit: "weeks", label: "until the baby is born", say: `Your class guessed ${r.n} of 5 right.`, bars: [["Heart beats", 6], ["Fingers and toes", 10], ["First kicks", 20], ["Hears voices", 25], ["Birth", 40]].map(([name, v], i) => ({ name, v, text: `week ${v}`, fill: ["#e8433a", "#f0a01e", "#4fa62a", "#2f86de", "#8e3fc0"][i], main: i === 4 })), ask: ASK[1] } : { n: 28, unit: "days", label: "in the school book", say: "In real life 21 to 35 days are normal, and more when you are young.", bars: [["Shortest", 21, "#8fc9a0"], ["School book", 28, "#e0457c"], ["Longest", 35, "#8fb0dc"]].map(([name, v, fill], i) => ({ name, v, text: `${v} days`, fill, main: i === 1 })), ask: ASK[2] },
      stats: () => K.now === "split" ? [[String(2 ** (["s2", "twin"].includes(S.phase) ? 1 : k)), "cells"], [S.phase === "div" ? `Day ${DAY[k]}` : "–", "time"], ["0.1 mm", "size"]] : K.now === "months" ? [[`Week ${Math.round(wv)}`, "time"], [cm(Math.round(wv)), "size"], [`${ok} / 5`, "right"]] : [[`Day ${Math.min(28, Math.floor(dv + 0.02))}`, "time"], [`${Math.round(lining(dv) * 100)}%`, "lining"], [`${ok} / 4`, "right"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "split" ? ["One, two, four, eight", `${r.n} / 3`, r.n * 33, "#e07a5a"] : r.k === "months" ? ["Nine months", `${r.n} / 5`, r.n * 20, "#d8607a"] : ["The ring of 28 days", `${r.n} / 4`, r.n * 25, "#8e3fc0"],
      debug: { divide, right: () => S.phase === "guess" ? answer(STEPS[qi][1].indexOf(STEPS[qi][2])) : reply(TURN[qi][2]), wrong: () => S.phase === "guess" ? answer((STEPS[qi][1].indexOf(STEPS[qi][2]) + 1) % 3) : reply((TURN[qi][2] + 1) % TURN[qi][1].length), info: () => [S.phase, k, wk, day, ok] }
    };
    void shuffle;
  }
});
export {
  baby_lab_default as default
};
