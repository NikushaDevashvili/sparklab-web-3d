// app/labs/dig-lab.js
import * as T2 from "three";
import { clamp as clamp2, damp, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { label as label2 } from "../core/rice.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { playSet, wood as wood2 } from "../core/play.js";
import { flesh as flesh2 } from "../core/hero.js";

// app/core/dig.js
import * as T from "three";
import { V, clamp, mix, ease } from "../core/util.js";
import { mesh, box } from "../core/kit.js";
import { crowd } from "../core/jelly.js";
import { makeStory } from "../core/story.js";
import { label } from "../core/rice.js";
import { flesh, clear } from "../core/hero.js";
import { matte, wood } from "../core/play.js";
import { sweep, lump } from "../core/torso.js";
import { makeHead, makeFish } from "../core/animals.js";
import { PART } from "./dig-biology.js";
var Q = new T.Quaternion();
var E = new T.Euler();
var S3 = V();
var bone = (o) => flesh("#ead9b4", { deep: "#a8875a", gloss: 0.35, bump: 0.5, sss: 0.5, ...o });
var FOSSIL = {
  tusk() {
    const g = new T.Group(), m = bone();
    for (let i = 0; i < 9; i++) mesh(lump(0.085, 0.3 - Math.abs(i - 4) * 0.018, 0.16), i % 2 ? flesh("#b08a5a", { gloss: 0.7 }) : m, (i - 4) * 0.155, 0.06, 0, g);
    mesh(lump(0.78, 0.14, 0.15), m, 0, -0.24, -0.02, g);
    for (const x of [-0.45, 0, 0.42]) mesh(lump(0.12, 0.22, 0.1, (a, y, z) => [a * (1 + 0.5 * y), y, z]), m, x, -0.36, -0.03, g);
    return g;
  },
  skull() {
    const g = new T.Group(), m = bone(), d = flesh("#3a2a1c", { gloss: 0.1 });
    mesh(lump(1.05, 0.3, 0.2, (x, y, z) => [x, y * (1 + 0.25 * -x) + 0.1 * -x + 0.06 * Math.sin(x * 4), z]), m, 0.05, 0.08, 0, g);
    mesh(lump(0.42, 0.36, 0.22), m, -0.72, 0.14, -0.01, g);
    mesh(lump(0.92, 0.1, 0.15, (x, y, z) => [x, y - 0.12 * x * x, z]), m, 0.1, -0.33, 0, g);
    mesh(lump(0.16, 0.22, 0.13), m, -0.82, -0.16, 0, g);
    for (const [x, y, a, b] of [[-0.62, 0.18, 0.13, 0.15], [-0.22, 0.14, 0.17, 0.1], [0.8, 0.1, 0.07, 0.05]]) mesh(lump(a, b, 0.04), d, x, y, 0.185, g);
    for (let i = 0; i < 11; i++) {
      const x = -0.28 + i * 0.125;
      mesh(new T.ConeGeometry(0.034, 0.17 - i % 3 * 0.03, 8).rotateX(Math.PI), flesh("#fff6df", { gloss: 0.9 }), x, -0.21, 0.1, g);
      if (i % 2) mesh(new T.ConeGeometry(0.028, 0.11, 8), flesh("#fff6df", { gloss: 0.9 }), x, -0.27, 0.11, g);
    }
    return g;
  },
  ammo() {
    const g = new T.Group(), P = [], n = 100;
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = u * 3.1 * 6.2832, r = 0.42 * Math.exp(-u * 2.6);
      P.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
    }
    mesh(sweep(P, (u) => 0.135 * Math.exp(-u * 2.5) * (1 + 0.1 * Math.sin(u * 230 * Math.exp(-u * 0.9))), { seg: 420, round: 16 }), flesh("#a8602a", { deep: "#4a2410", gloss: 1, grain: ["#d8945a", [5, 5, 2]] }), 0, 0, 0, g);
    g.scale.setScalar(0.92);
    return g;
  },
  fern() {
    const g = new T.Group(), m = flesh("#efe6cc", { gloss: 0.5, side: T.DoubleSide });
    mesh(sweep([[-1.25, -0.16, 0], [-0.4, 0.02, 0], [0.5, 0.06, 0], [1.25, -0.06, 0]], (u) => 0.035 * (1 - u) + 0.01, { seg: 30, round: 8 }), m, 0, 0, 0, g);
    const c = crowd(48, lump(0.05, 0.2, 0.02).translate(0, 0.18, 0), flesh("#fff", { inst: true, gloss: 0.5 }), g);
    for (let i = 0; i < 48; i++) {
      const u = (i >> 1) / 24, x = -1.1 + u * 2.3, y = -0.13 + 0.2 * Math.sin(u * 2.4), k = i % 2 ? 1 : -1;
      c.set(i, x, y, 0.01, 1 * Math.sin(Math.min(1, (1 - u) * 1.15 + 0.12) * 1.9), i % 4 < 2 ? "#f4ecd6" : "#dccfa8", Q.setFromEuler(E.set(0, 0, k > 0 ? -0.55 : Math.PI + 0.55)));
    }
    c.done?.();
    return g;
  },
  trilo() {
    const g = new T.Group(), m = flesh("#5f4636", { deep: "#2a1c14", gloss: 0.9, bump: 0.4 });
    mesh(lump(0.24, 0.36, 0.16, (x, y, z) => [x < 0 ? x : x * 0.7, y, Math.max(z, -0.1)]), m, -0.5, 0, 0, g);
    mesh(lump(0.13, 0.13, 0.1), m, -0.5, 0, 0.1, g);
    for (const k of [-1, 1]) mesh(lump(0.05, 0.065, 0.06), flesh("#4a3f36", { gloss: 1.2 }), -0.52, k * 0.19, 0.12, g);
    for (let i = 0; i < 9; i++) {
      const w = 0.33 - i * 0.017, x = -0.25 + i * 0.085;
      mesh(lump(0.052, w, 0.09), m, x, 0, 0, g);
      mesh(lump(0.056, 0.095, 0.13), m, x, 0, 0.02, g);
    }
    mesh(lump(0.14, 0.18, 0.08), m, 0.56, 0, 0, g);
    return g;
  }
};
var EARTH = [["#8a6238", "#6f4a26"], ["#c9854a", "#a8683a"], ["#d8c49a", "#bfa878"], ["#5a5a60", "#434348"], ["#7f8f8a", "#66756f"]];
var CW = 1.05;
var CH = 1;
function makeWall(parent, cols, rows) {
  const g = new T.Group();
  parent?.add(g);
  const W = cols * CW, H = rows * CH;
  mesh(box(W + 0.5, 0.26, 1.5, 0.08), wood(), 0, 0.13, 0, g);
  for (const k of [-1, 1]) mesh(box(0.18, H + 0.14, 1.2, 0.05), wood(), k * (W / 2 + 0.1), 0.26 + H / 2, 0, g);
  EARTH.forEach(([a, b], r) => mesh(box(W, CH, 0.3, 0.01), flesh(b, { deep: "#2a1c10", bump: 1.2, gloss: 0.05, grain: [a, [2, 7, 2]] }), 0, 0.26 + (rows - r - 0.5) * CH, -0.42, g));
  mesh(box(W + 0.1, 0.16, 1, 0.05), flesh("#6fb23a", { bump: 1.3, gloss: 0.1 }), 0, 0.26 + H + 0.06, 0, g);
  const T_ = EARTH.map(([a, b], r) => Array.from({ length: cols }, (_, c) => {
    const m = mesh(box(CW - 0.035, CH - 0.035, 0.62, 0.07), r === 3 ? flesh(a, { deep: "#26262a", bump: 1, gloss: 0.25, grain: [b, [1, 6, 1]] }) : flesh(a, { bump: 1.1, gloss: 0.06, grain: [b, [1, 6, 1]] }), ...cell(r, c, cols, rows), g);
    return m;
  }));
  const cr = crowd(cols * rows * 4, new T.IcosahedronGeometry(1, 0), flesh("#fff", { inst: true, gloss: 0.3 }), g);
  return { g, T: T_, cover(r, c, k) {
    const m = T_[r][c];
    m.visible = k > 0.02;
    m.scale.setScalar(Math.max(1e-3, k));
    m.position.z = (1 - k) * 0.5;
  }, chips(r, c, on) {
    const [x, y] = cell(r, c, cols, rows);
    for (let i = 0; i < 4; i++) {
      const id = (r * cols + c) * 4 + i;
      on ? cr.set(id, x + [-0.28, 0.12, 0.3, -0.06][i], y + [-0.22, 0.2, -0.16, -0.3][i], -0.2, 0.05 + i % 3 * 0.018, "#f4e6c4", Q.setFromEuler(E.set(i, i * 2, 0))) : cr.off(id);
    }
    cr.done?.();
  } };
}
var cell = (r, c, cols, rows) => [(c - (cols - 1) / 2) * CW, 0.26 + (rows - r - 0.5) * CH, 0.06];
function makeBrush(parent) {
  const g = new T.Group();
  mesh(new T.CapsuleGeometry(0.07, 0.8, 8, 18), wood(), 0, 0.95, 0, g);
  mesh(box(0.42, 0.16, 0.14, 0.03), flesh("#c0c6cc", { gloss: 1 }), 0, 0.47, 0, g);
  const c = crowd(60, new T.CylinderGeometry(0.012, 8e-3, 0.36, 5), flesh("#fff", { inst: true }), g);
  for (let i = 0; i < 60; i++) c.set(i, -0.18 + i % 15 * 0.026, 0.22, -0.045 + Math.floor(i / 15) * 0.03, 1, i % 2 ? "#e8d8b0" : "#d8c090");
  c.done?.();
  g.rotation.z = -0.5;
  parent?.add(g);
  return g;
}
var rod = (p, r, k = 1.55) => sweep(p, (u) => r * (1 + (k - 1) * (Math.exp(-u * 9) + Math.exp(-(1 - u) * 9))), { seg: 26, round: 12 });
function makeLimb(kind, parent) {
  const g = new T.Group(), P = { upper: [], lower: [], wrist: [], hand: [] }, add = (k, geo, x = 0, y = 0, z = 0) => {
    const m = mesh(geo, bone(), x, y, z, g);
    P[k].push(m);
    return m;
  };
  parent?.add(g);
  const fing = (pts, r) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], q = 0.06;
      add("hand", rod([[mix(a[0], b[0], q), mix(a[1], b[1], q), 0], [mix(a[0], b[0], 1 - q), mix(a[1], b[1], 1 - q), 0]], r * (1 - i * 0.12), 1.4));
    }
  };
  if (kind === "man") {
    add("upper", rod([[0, -0.05, 0], [0.03, -0.8, 0], [0, -1.55, 0]], 0.11));
    add("lower", rod([[-0.1, -1.72, 0], [-0.13, -2.4, 0], [-0.1, -3.05, 0]], 0.075));
    add("lower", rod([[0.11, -1.72, 0], [0.17, -2.4, 0], [0.12, -3.05, 0]], 0.085));
    for (let i = 0; i < 8; i++) add("wrist", lump(0.075, 0.065, 0.06), -0.2 + i % 4 * 0.13, -3.2 - (i >> 2) * 0.13);
    [[-0.62, -0.3], [-0.24, -0.05], [-0.06, 0.02], [0.12, -0.02], [0.29, -0.12]].forEach(([x, l], i) => {
      const b = [-0.26, -0.17, -0.04, 0.09, 0.21][i], L = 1.35 + l;
      i ? fing([[b, -3.44], [mix(b, x, 0.5), -3.44 - L * 0.42], [mix(b, x, 0.75), -3.44 - L * 0.68], [mix(b, x, 0.9), -3.44 - L * 0.86], [x, -3.44 - L]], 0.055) : fing([[b, -3.36], [-0.43, -3.66], [-0.56, -3.92], [x, -4.14]], 0.06);
    });
  }
  if (kind === "bat") {
    add("upper", rod([[-0.35, -0.05, 0], [-0.3, -0.5, 0], [-0.35, -0.95, 0]], 0.065));
    add("lower", rod([[-0.38, -1.05, 0], [-0.1, -0.75, 0], [0.35, -0.5, 0]], 0.035));
    add("lower", rod([[-0.33, -1.13, 0], [-0.05, -0.85, 0], [0.4, -0.58, 0]], 0.055));
    for (let i = 0; i < 5; i++) add("wrist", lump(0.055, 0.05, 0.05), 0.46 + i % 2 * 0.09, -0.44 - i % 3 * 0.08);
    fing([[0.52, -0.36], [0.62, -0.18], [0.72, -0.06]], 0.035);
    const F = [[1.02, -1.5, 0.98, -2.7, 0.7, -3.7], [0.8, -1.7, 0.62, -3, 0.28, -4.2], [0.52, -1.7, 0.2, -2.9, -0.22, -3.8], [0.28, -1.4, -0.16, -2.3, -0.62, -2.9]];
    F.forEach((f) => fing([[0.55, -0.62], [f[0], f[1]], [f[2], f[3]], [f[4], f[5]]], 0.032));
    const s = new T.Shape();
    s.moveTo(-0.38, -0.1);
    [[-0.38, -1.05], [0.4, -0.55], [0.58, -0.55], [1.06, -1.5], [1, -2.7], [0.7, -3.75], [0.44, -3.55], [0.28, -4.25], [0, -3.72], [-0.22, -3.85], [-0.42, -3], [-0.64, -2.95], [-0.72, -1.8]].forEach((p) => s.lineTo(...p));
    const m = mesh(new T.ShapeGeometry(s), clear("#b0705a", { a: 0.34, edge: 0.3, side: T.DoubleSide }), 0, 0, -0.06, g);
    m.castShadow = false;
    m.renderOrder = 2;
  }
  if (kind === "whale") {
    add("upper", rod([[0, -0.05, 0], [0, -0.45, 0], [0, -0.85, 0]], 0.2, 1.35));
    add("lower", rod([[-0.18, -1.02, 0], [-0.2, -1.5, 0], [-0.16, -1.95, 0]], 0.115, 1.35));
    add("lower", rod([[0.2, -1.02, 0], [0.24, -1.5, 0], [0.18, -1.95, 0]], 0.13, 1.35));
    for (let i = 0; i < 6; i++) add("wrist", lump(0.115, 0.09, 0.08), -0.23 + i % 3 * 0.23, -2.15 - (i > 2 ? 0.2 : 0));
    [[-0.42, 3], [-0.24, 6], [-0.02, 7], [0.2, 5], [0.36, 3]].forEach(([x, n], i) => {
      const p = [], b = -0.32 + i * 0.16;
      for (let k = 0; k <= n; k++) {
        const u = k / 7;
        p.push([mix(b, x, u) - u * u * 0.35, -2.48 - k * 0.27]);
      }
      fing(p, 0.062);
    });
    const s = new T.Shape();
    s.moveTo(-0.38, 0.1);
    s.bezierCurveTo(-0.55, -1.2, -0.75, -3.2, -0.62, -4.6);
    s.bezierCurveTo(-0.45, -4.9, 0.15, -4.4, 0.42, -3.4);
    s.bezierCurveTo(0.7, -2.2, 0.52, -0.9, 0.38, 0.1);
    const m = mesh(new T.ShapeGeometry(s, 24), clear("#4f86ac", { a: 0.32, edge: 0.3, side: T.DoubleSide }), 0, 0, -0.12, g);
    m.castShadow = false;
    m.renderOrder = 2;
  }
  if (kind === "horse") {
    add("upper", rod([[-0.2, -0.05, 0], [0, -0.45, 0], [-0.1, -0.95, 0]], 0.15, 1.4));
    add("lower", rod([[-0.08, -1.08, 0], [0, -1.8, 0], [0.02, -2.45, 0]], 0.11, 1.45));
    add("lower", rod([[-0.24, -0.98, 0], [-0.16, -1.5, 0], [-0.08, -2.1, 0]], 0.05, 1.3));
    for (let i = 0; i < 6; i++) add("wrist", lump(0.085, 0.07, 0.08), -0.12 + i % 3 * 0.13, -2.6 - (i > 2 ? 0.15 : 0));
    fing([[0.02, -2.86], [0.04, -3.85], [0.14, -4.18], [0.22, -4.38]], 0.095);
    add("hand", lump(0.22, 0.15, 0.17, (x, y, z) => [x * (1 - 0.3 * y), y, z]), 0.28, -4.55);
    mesh(lump(0.26, 0.13, 0.2, (x, y, z) => [x * (1 - 0.35 * y), Math.max(y, -0.6), z]), flesh("#4a3a30", { gloss: 0.7 }), 0.3, -4.6, -0.01, g);
  }
  const C = {};
  for (const k in P) {
    let y0 = 0, y1 = -9, x = 0;
    P[k].forEach((m) => {
      m.geometry.computeBoundingBox();
      const b = m.geometry.boundingBox;
      y0 = Math.min(y0, b.min.y + m.position.y);
      y1 = Math.max(y1, b.max.y + m.position.y);
      x += ((b.min.x + b.max.x) / 2 + m.position.x) / P[k].length;
    });
    C[k] = [x, (y0 + y1) / 2, y1 - y0];
  }
  const w = {};
  return { g, C, paint(k, hex, glow = 0) {
    const key = hex + glow.toFixed(2);
    if (w[k] === key) return;
    w[k] = key;
    P[k].forEach((m) => {
      m.material.uniforms.c.value.set(hex || "#ead9b4");
      m.material.uniforms.d.value.set(hex || "#a8875a").multiplyScalar(hex ? 0.45 : 1);
      m.material.uniforms.glow.value = glow;
    });
  } };
}
var TONE = { G: "#e8e2d4", A: "#f2c98a", V: "#f0a84a", L: "#e08a2e", I: "#d8742a", M: "#c85f3a", P: "#d8b8e8", F: "#b06ad0", Y: "#8f5ac0", W: "#6a3fa0", S: "#a8e0c8", T: "#6fd0a8", C: "#f0e04a", N: "#9ad8f0", Q: "#5fc0e8", D: "#f08a8a", E: "#e85a5a", K: "#6a9af0", R: "#3f74e0", H: "#86b0f5", "-": "#8a949e" };
var tone = (c) => TONE[c] || "#ccc";
var LT = {};
var letter = (ch) => LT[ch] ||= (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const x = c.getContext("2d");
  x.font = "700 66px system-ui, sans-serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = "#16202a";
  x.fillText(ch, 48, 52);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
})();
function makeBeads(n, parent, r = 0.29) {
  const g = new T.Group(), B = Array.from({ length: n }, () => {
    const q = new T.Group(), m = mesh(lump(r, r, r * 0.7), flesh("#ffffff", { gloss: 0.7, sss: 0.5 }), 0, 0, 0, q), l = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: false, toneMapped: false }));
    l.scale.setScalar(r * 1.75);
    l.position.z = r;
    l.renderOrder = 11;
    l.userData.fit = false;
    q.add(l);
    g.add(q);
    return { q, m, l };
  });
  parent?.add(g);
  return { g, B, set(i, ch, glow = 0) {
    const b = B[i];
    if (b.ch !== ch) {
      b.ch = ch;
      b.m.material.uniforms.c.value.set(tone(ch));
      b.m.material.uniforms.d.value.set(tone(ch)).multiplyScalar(0.5);
      b.l.material.map = letter(ch);
      b.l.material.needsUpdate = true;
    }
    b.m.material.uniforms.glow.value = glow;
  } };
}
var createDigFilm = makeStory([
  (k) => {
    k.title("The deeper, the older");
    const g = k.add(new T.Group()), F = ["trilo", "fern", "ammo", "skull", "tusk"], L = F.map((f, i) => {
      const q = new T.Group(), r = 4 - i;
      mesh(box(5, 0.84, 0.5, 0.05), flesh(EARTH[r][0], { bump: 1, gloss: 0.06, grain: [EARTH[r][1], [1.5, 7, 1]] }), 0, 0, -0.3, q);
      const m = FOSSIL[f]();
      m.scale.multiplyScalar(0.74);
      m.position.set(0, 0, 0.02);
      q.add(m);
      g.add(q);
      return q;
    }), W = ["about 450 million years", "about 310 million years", "about 180 million years", "about 68 million years", "about 20,000 years"];
    W.forEach((n, i) => {
      const l = k.note(g, n, 3.6, -2.05 + i * 0.86, i * 1.5 + 1.1, 0.8, i === 4 ? "#8a6238" : "#5b96ab");
      l.tallTo = [0, -3.55 + i * 1.32];
    });
    return (u) => {
      const w = k.tall;
      L.forEach((q, i) => {
        const e = ease(clamp((u - i * 1.5) / 0.8, 0, 1));
        q.visible = e > 0.01;
        q.position.set(w ? 0 : -1.5, (w ? -2.9 + i * 1.32 : -2.05 + i * 0.86) + (1 - e) * 1.6, 0);
        q.scale.set(w ? 0.92 : 1, 1, 1);
      });
    };
  },
  (k) => {
    k.title("Four limbs, one plan");
    const g = k.add(new T.Group()), N = ["man", "bat", "whale", "horse"], L = N.map((n) => makeLimb(n, g)), nm = ["Human arm", "Bat wing", "Whale flipper", "Horse leg"];
    nm.forEach((n, i) => {
      k.note(g, n, -4 + i * 2.6, -2.55, 0.3 + i * 0.3, 0.85, "#8a6238").tallTo = [i % 2 ? 1.35 : -1.35, (i > 1 ? -4 : -0.45) - i % 2 * 0.3];
    });
    return (u) => {
      const w = k.tall, K4 = Object.keys(PART), on = Math.floor(clamp((u - 1.5) / 1.6, 0, 3.99));
      L.forEach((l, i) => {
        l.g.scale.setScalar(w ? 0.56 : 0.82);
        l.g.position.set(w ? i % 2 ? 1.35 : -1.35 : -4 + i * 2.6, w ? i > 1 ? -1 : 2.5 : 1.95, 0);
        K4.forEach((p, j) => l.paint(p, u > 1.5 && j <= on ? PART[p][2] : null, u > 1.5 && j === on ? 0.25 + 0.2 * Math.sin(u * 6) : 0));
      });
    };
  },
  (k) => {
    k.title("The family tree in the letters");
    const g = k.add(new T.Group()), Y = [1.35, 0.13, -1.09, -2.31], D = [0, 1, 13, 21], N = ["You", "Rhesus monkey", "Chicken", "Tuna"], HX = ["#4fa62a", "#8fb84a", "#e0a01e", "#2f86de"], A = [makeHead("child"), makeHead("monkey"), makeHead("hen"), makeFish({ hex: "#4f7fa8", fin: "#e8c44a", stripe: "#cfe0ec" })], TY = (i) => 2.05 - i * 1.62, bar = N.map((n, i) => {
      g.add(A[i].g);
      const m = mesh(box(1, 0.36, 0.3, 0.08), flesh(HX[i], { gloss: 0.5 }), 0, 0, 0, g), a = k.note(g, n, -2.4, Y[i], 0.3 + i * 1.3, 0.85, HX[i]), b = k.note(g, D[i] ? `${D[i]} of 104 different` : "the same as you", 3.7, Y[i], 0.9 + i * 1.3, 0.8, "#5b96ab");
      a.tallTo = [0.5, TY(i) + 0.42];
      b.tallTo = [0.6, TY(i) - 0.55];
      return m;
    });
    return (u, t) => {
      const w = k.tall;
      bar.forEach((m, i) => {
        const e = ease(clamp((u - 0.5 - i * 1.3) / 1, 0, 1)), L = Math.max(0.12, D[i] / 21 * (w ? 2.9 : 3.3)) * e;
        m.visible = e > 0.02;
        m.scale.x = Math.max(0.01, L);
        m.position.set((w ? -0.75 : -1.2) + L / 2, w ? TY(i) - 0.05 : Y[i], 0);
        const q = ease(clamp((u - i * 1.3) / 0.6, 0, 1));
        A[i].tick(t);
        A[i].g.position.set(w ? -1.75 : -4.45, (w ? TY(i) : Y[i]) - (i === 3 ? 0.58 : i === 2 ? 0.12 : 0.05), 0);
        A[i].g.rotation.y = i === 3 ? -0.4 : 0.25;
        A[i].g.scale.setScalar(Math.max(1e-3, q) * (w ? 0.95 : 1.05));
      });
    };
  }
]);

// app/labs/dig-lab.js
import { COLS, STROKES, LAYERS, hide, near, LIMBS, PART as PART2, CYT, WHO, FROM, LEN, diff } from "./dig-biology.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>Stones, bones and the letters in our cells tell the same story: all living things are related.</p></div>
<div><h3>How the rounds work</h3><p><b>Fossil dig:</b> 24 strokes of the brush for five fossils in five layers. Bright chips mean: a fossil is right next to it.</p><p><b>Same bones:</b> find the bones of your arm in a bat, a whale and a horse.</p><p><b>Spot the letters:</b> press every letter that is different from yours, as fast as you can.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Layers in a glass:</b> pour sand, soil and gravel one after the other and hide shells in them. Which shell is the oldest?</li><li><b>Chicken wing:</b> look at the bones of a cooked wing and find upper arm, lower arm and fingers.</li><li><b>Make a print:</b> press a leaf or a shell into clay. That is how many fossils begin.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why is there never a rabbit in the layer of the trilobites?</li><li>Why would a wing and a flipper have the same bones?</li><li>Who is closer to you: the chicken or the tuna? How do you know?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Never dig at cliffs or in quarries without an adult who knows the place. Wash your hands after touching meat. Collecting fossils is forbidden in some places.</p></div>
<div><h3>Where it fits</h3><p>Grade 3 and 4: fossils and layers (NGSS 3-LS4-1, 4-ESS1-1). Middle school: fossil record and same body plan (MS-LS4-1, MS-LS4-2). High school: evidence for common ancestry, also from DNA and proteins (HS-LS4-1). In Georgia: evidence for evolution in the exam programme.</p></div>
<div><h3>What is real and what is simplified</h3><p>No single place has exactly these five layers above each other, and layers can be folded or missing. The order and the ages are real, but rounded. The bones have the right parts and the right order; some small bones are left out. The letters are the real building blocks of the protein cytochrome c, 104 in a row, one letter for each. The DNA holds the plan for this protein. We show 24 of the 104. Counted over all of them, 1 is different in the rhesus monkey, 13 in the chicken and 21 in the tuna.</p></div>`;
var LEARNED = ["Deeper layers are older, and so are their fossils.", "Arm, wing, flipper and leg have the same bones.", "The fewer letters differ, the closer the relatives."];
var ASK = [{ q: "Why is the trilobite at the bottom?", right: "Its layer was laid down first", wrong: ["It is heavier", "It dug itself in"], why: "New layers always settle on top of old ones." }, { q: "Why do bat wing and whale flipper have the same bones?", right: "They share an ancestor", wrong: ["Both can fly", "It is by chance"], why: "The plan comes from the same ancestor. The shape changed with the way of life." }, { q: "Which animal here is your closest relative?", right: "Rhesus monkey", wrong: ["Chicken", "Tuna"], why: "Only 1 of 104 letters in this protein is different." }];
var X0 = -0.95;
var ROWS = LAYERS.length;
var KP = Object.keys(PART2);
var LX = [-4.35, -2.15, 0.35, 2.75];
var LY = 5.75;
var LS = 1.08;
var BX = (i) => X0 + (i % 12 - 5.5) * 0.75;
var BY = (i, own) => (i < 12 ? 4.72 : 2.28) - (own ? 0 : 0.92);
var dig_lab_default = kitLab({
  id: "dig",
  sunny: true,
  title: "Fossil dig",
  blurb: "Stones, bones and letters tell one story.",
  topic: "Fossils, same body plan, DNA evidence",
  subject: "Biology",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createDigFilm, at: [10, 20], end: 31, captions: [[0, "Mud and sand settle layer on layer. What lies at the bottom was there first. So every layer keeps the animals and plants of its own time."], [10, "One upper bone, two lower bones, wrist, fingers: the plan is always the same. Only length and shape fit the way of life."], [20, "Living things carry the plan of their proteins in their DNA. The longer two families have been apart, the more letters are different."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["dig", "limb", "dna"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.6, lift: 3.05, bounds: [11, 5.9, 3.05], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K, X = playSet(c, K);
    const wl = makeWall(G.dig, COLS, ROWS), fo = LAYERS.map((l) => {
      const m = FOSSIL[l[0]](), g = new T2.Group();
      m.scale.multiplyScalar(l[3] === 3 ? 0.98 : 0.92);
      g.add(m);
      G.dig.add(g);
      return g;
    }), nm = LAYERS.map(() => {
      const l = label2(0.36, 1500, 88);
      G.dig.add(l);
      return l;
    }), br = makeBrush(G.dig), br2 = new T2.Group();
    wl.g.position.x = X0;
    const cp = (r, q) => {
      const [x, y, z] = cell(r, q, COLS, ROWS);
      return [X0 + x, y, z];
    }, ti = [];
    for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
      const g = new T2.Group();
      g.userData = { mouth: 0, hit: [0.5, 0.94] };
      const i = H.add(`d_${r}_${q}`, g, { kind: "tap", name: `Layer ${r + 1}, field ${q + 1}`, contact: false, quiet: true });
      i.r_ = r;
      i.q_ = q;
      ti.push(i);
    }
    void br2;
    const lm = LIMBS.map(([k], i) => {
      const l = makeLimb(k, G.limb);
      l.g.position.set(LX[i], LY, 0.1);
      l.g.scale.setScalar(LS);
      return l;
    }), bd = LIMBS.map((n, i) => {
      const g = new T2.Group();
      mesh2(box2(2.1, 5.7, 0.1, 0.1), flesh2("#1d4b5c", { deep: "#0d2a36", gloss: 0.1, sss: 0.1 }), 0, 0, 0, g);
      mesh2(box2(2.24, 5.84, 0.08, 0.12), wood2(), 0, 0, -0.06, g);
      g.position.set(LX[i] + (i === 2 ? -0.1 : i === 3 ? 0 : 0), 3.12, -0.45);
      G.limb.add(g);
      const l = label2(0.4, 640, 88);
      l.say(n[1]);
      l.position.set(LX[i], 0.42, 0.6);
      G.limb.add(l);
      return g;
    }), bi = LIMBS.slice(1).flatMap(([k], i) => KP.map((p) => {
      const C = lm[i + 1].C[p], g = new T2.Group();
      g.userData = { mouth: 0, hit: [0.72, Math.max(0.6, C[2] * LS)] };
      const q = H.add(`b_${k}_${p}`, g, { kind: "tap", name: `${LIMBS[i + 1][1]}: ${PART2[p][0]}`, contact: false, quiet: true });
      q.w = i + 1;
      q.p = p;
      q.xy = [LX[i + 1] + C[0] * LS * 0.5, LY + C[1] * LS - Math.max(0.6, C[2] * LS) / 2];
      return q;
    }));
    void bd;
    const b1 = mesh2(box2(9.5, 4.9, 0.12, 0.12), flesh2("#1d4b5c", { deep: "#0d2a36", gloss: 0.1, sss: 0.1 }), X0, 3.05, -0.45, G.dna), b2 = mesh2(box2(9.7, 5.1, 0.1, 0.14), wood2(), X0, 3.05, -0.52, G.dna), own = makeBeads(LEN, G.dna), oth = makeBeads(LEN, G.dna), wn = [0, 1, 2, 3].map((i) => {
      const l = label2(0.36, 700, 88);
      l.position.set(X0 - 3.55, [5.27, 3.33, 2.83, 0.89][i], 0.3);
      G.dna.add(l);
      return l;
    }), xi = Array.from({ length: LEN }, (_, i) => {
      const g = new T2.Group();
      g.userData = { mouth: 0, hit: [0.36, 0.8] };
      return H.add("x_" + i, g, { kind: "tap", name: `Letter ${i + 1}`, contact: false, quiet: true });
    }), rg = Array.from({ length: 8 }, () => {
      const m = mesh2(new T2.TorusGeometry(0.35, 0.035, 12, 44), new T2.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false, transparent: true, depthTest: false }), 0, 0, 0, G.dna);
      m.renderOrder = 12;
      m.castShadow = false;
      m.visible = false;
      return m;
    });
    void b1;
    void b2;
    own.B.forEach((b, i) => b.q.position.set(BX(i), BY(i, 1), 0.1));
    oth.B.forEach((b, i) => b.q.position.set(BX(i), BY(i, 0), 0.1));
    let at = [], open = {}, k_ = {}, left = STROKES, got = [], glow = [], bp = [3.9, 2.6], bt = 0, bto = null, Q2 = [], qi = 0, ok = 0, ans = 0, seen = {}, w = 0, hit = {}, time = 0, wrong = 0;
    const fresh = () => {
      at = hide();
      open = {};
      k_ = {};
      left = STROKES;
      got = LAYERS.map(() => 0);
      glow = LAYERS.map(() => 0);
      for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
        wl.cover(r, q, 1);
        wl.chips(r, q, false);
      }
      LAYERS.forEach((l, r) => {
        const [x, y] = cell(r, at[r], COLS, ROWS);
        fo[r].position.set(X0 + x + (l[3] - 1) / 2 * CW, y, -0.18);
        nm[r].position.set(X0 + x + (l[3] - 1) / 2 * CW, y - 0.42, 0.55);
      });
    }, dig = (r, q) => {
      const id = r + "_" + q;
      if (S.phase !== "dig" || open[id] || left < 1) return;
      open[id] = 1;
      left--;
      const [x, y] = cp(r, q);
      bto = [x, y];
      bt = 0.45;
      X.pop(x, y, 0.7, 18, wl.T[r][q].material.uniforms.c.value.getStyle ? ["#" + wl.T[r][q].material.uniforms.c.value.getHexString(), "#e8d8b8"] : "#c0a070", 1.6, 0.07, 0.7);
      const L = LAYERS[r], d = near(at[r], L[3], q);
      c.sound.pop(d ? 210 + 60 / d : 520, 0.09, 1.2);
      if (d === 1) wl.chips(r, q, true);
      if (!d && !got[r]) {
        let all = true;
        for (let i = 0; i < L[3]; i++) if (!open[r + "_" + (at[r] + i)]) all = false;
        if (all) {
          got[r] = 1;
          glow[r] = 1;
          X.good(X0 + cell(r, at[r], COLS, ROWS)[0] + (L[3] - 1) / 2 * CW, y, 1, 1.9);
          c.chord(true, 440 + r * 60);
        }
      }
      if (left < 1 || got.every(Boolean)) S.fin = 0.01;
      c.refresh();
      c.relay();
    }, points = () => got.filter(Boolean).length * 10 + (got.every(Boolean) ? left : 0), pick = () => {
      let b = null, v = 9;
      for (let r = 0; r < ROWS; r++) if (!got[r]) {
        for (let q = 0; q < COLS; q++) if (!open[r + "_" + q]) {
          const d = near(at[r], LAYERS[r][3], q);
          if (d < v) {
            v = d;
            b = [r, q];
          }
        }
      }
      return b;
    }, say = (wi, p) => {
      if (S.phase !== "find" || ans) return;
      const [a, b] = Q2[qi];
      if (wi === a && p === b) {
        if (!S.miss) ok++;
        seen[wi + p] = 1;
        const C = lm[wi].C[p];
        X.good(LX[wi] + C[0] * LS, LY + C[1] * LS, 0.8, 1.6, PART2[p][2]);
        c.chord(true, 440 + qi * 30);
        ans = 0.01;
      } else {
        S.miss = 1;
        c.sound.pop(170, 0.15, 0.7);
        c.note(wi === a ? `That is another part: ${PART2[p][1]}.` : "Look at the other animal!", 2.2);
      }
      c.refresh();
      c.relay();
    }, D = () => diff(WHO[w][0], FROM, FROM + LEN), press = (i) => {
      if (S.phase !== "spot" || hit[i]) return;
      if (D().includes(FROM + i)) {
        hit[i] = 1;
        X.good(BX(i), BY(i, 0), 0.9, 0.8, "#ffd23f");
        c.sound.note(523 * 2 ** (Object.keys(hit).length * 2 / 12), 0.09, 1);
        if (Object.keys(hit).length >= D().length) {
          c.chord(true, 523);
          c.go("told");
        }
      } else {
        wrong++;
        time += 3;
        c.sound.pop(170, 0.15, 0.7);
        c.note("The same letter! Three seconds lost.", 1.6);
      }
      c.refresh();
      c.relay();
    };
    return {
      first: "dig",
      views: (m) => m,
      modes: { dig() {
        K.show("dig");
        fresh();
        S.fin = 0;
        c.go("dig");
      }, limb() {
        K.show("limb");
        seen = {};
        qi = ok = ans = 0;
        S.miss = 0;
        Q2 = shuffle([1, 2, 3].flatMap((i) => KP.map((p) => [i, p]))).slice(0, 8);
        c.go("find");
      }, dna() {
        K.show("dna");
        w = 0;
        hit = {};
        time = 0;
        wrong = 0;
        c.go(c.runs.some((r) => r.k === "dna") ? "spot" : "n1");
      } },
      phases: {
        dig: { step: 1, items: () => S.fin ? [] : ti.filter((i) => !open[i.r_ + "_" + i.q_]).map((i) => i.key), next: () => null, hint: () => S.fin ? got.every(Boolean) ? "All five fossils!" : "The brush is worn out." : left === STROKES ? "Press the wall to brush a piece away. Five layers, five fossils, 24 strokes!" : `${left} strokes left. Bright chips: a fossil is right next to it.`, buttons: [], stuck: "Each layer hides one fossil. Follow the chips." },
        dq: { step: 2, hint: "Look at the five layers. Which living thing is the oldest?", buttons: [["The mammoth at the top", c.bet("q1", 0, "told_")], ["The dinosaur", c.bet("q1", 0, "told_")], ["The trilobite at the bottom", c.bet("q1", 1, "told_")]] },
        told_: { step: 3, quiet: true, hint: "The trilobite! Its layer was laid down first. Dinosaurs came about 200 million years later." },
        find: { items: () => ans ? [] : bi.map((q) => q.key), next: () => null, hint: () => {
          const [a, b] = Q2[Math.min(qi, 7)];
          return ans ? `Right! ${PART2[b][0]} in arm and ${LIMBS[a][1].toLowerCase()}: the same plan.` : `${qi + 1} of 8. Your ${PART2[b][1]} light up. Find the same part: ${LIMBS[a][1].toLowerCase()}!`;
        }, buttons: () => ans ? [] : KP.map((p) => [PART2[p][0], () => say(Q2[qi][0], p)]), stuck: "Count from the top: one bone, two bones, small bones, long bones." },
        n1: { hint: "These are 24 building blocks of a protein that you and many animals have. Which animal has the fewest different ones?", buttons: [["Tuna", c.bet("q1", 0, "spot")], ["Rhesus monkey", c.bet("q1", 1, "spot")], ["Chicken", c.bet("q1", 0, "spot")]] },
        spot: { step: () => w + 1, items: () => xi.filter((q, i) => !hit[i]).map((q) => q.key), next: () => null, hint: () => `${WHO[w][1]}: press every letter that differs from yours. ${Object.keys(hit).length} of ${D().length} found.`, buttons: [], stuck: "Compare the letter above with the letter below, one after the other." },
        told: { step: () => w + 1, hint: () => `${WHO[w][1]}: ${D().length} different here, ${diff(WHO[w][0]).length} of 104 in the whole protein.`, buttons: () => [["Go on", () => {
          if (w < 2) {
            w++;
            hit = {};
            c.go("spot");
          } else {
            const n = Math.max(1, Math.round(time));
            c.addRun({ k: "dna", n });
            c.win({ dna: 1, n, wrong });
          }
        }, true]] },
        done: {}
      },
      targets: () => [],
      onDrop() {
      },
      onTap(i) {
        i.key[0] === "d" ? dig(i.r_, i.q_) : i.key[0] === "b" ? say(i.w, i.p) : press(+i.key.slice(2));
      },
      layout: (q) => K.layout(q),
      tick(f, t, p) {
        X.tick(f, t);
        let lk = K.look(-1, 3);
        if (K.now === "dig") {
          if (S.fin && p === "dig") {
            S.fin += f;
            if (S.fin > 2.4) {
              S.fin = 0;
              c.go("dq");
            }
          }
          if (p === "told_" && S.t > 5) {
            const n = points();
            c.addRun({ k: "dig", n });
            c.win({ dig: 1, n, got: got.filter(Boolean).length });
          }
          const all = p !== "dig" && p !== "done" || p === "done";
          ti.forEach((i) => {
            const id = i.r_ + "_" + i.q_, L = LAYERS[i.r_], show = open[id] || all && !near(at[i.r_], L[3], i.q_);
            k_[id] = (k_[id] ?? 1) + ((show ? 0 : 1) - (k_[id] ?? 1)) * damp(7, f);
            wl.cover(i.r_, i.q_, k_[id]);
            const [x, y] = cp(i.r_, i.q_);
            K.at(i, x, y - 0.47, 0.35);
          });
          fo.forEach((g, r) => {
            glow[r] = Math.max(0, glow[r] - f * 0.5);
            g.scale.setScalar(1 + 0.12 * Math.sin(glow[r] * 3.14));
            g.position.z = -0.18 + (got[r] || all ? 0.16 : 0);
            nm[r].visible = !!(got[r] || all);
            nm[r].say(p === "dig" ? LAYERS[r][1] : `${LAYERS[r][1]}: ${LAYERS[r][4].slice(6)}`);
          });
          bt = Math.max(0, bt - f);
          const home = [4, 0.9], to = bt > 0 && bto ? [bto[0] + 0.3 + Math.sin(bt * 34) * 0.22, bto[1] - 0.1] : home;
          bp[0] += (to[0] - bp[0]) * damp(12, f);
          bp[1] += (to[1] - bp[1]) * damp(12, f);
          br.position.set(bp[0], bp[1], 1);
          br.visible = p === "dig";
          lk = K.look(bto && bt > 0 ? bto[0] : X0, bto && bt > 0 ? bto[1] : 3);
        }
        if (K.now === "limb") {
          if (ans) {
            ans += f;
            if (ans > 2.6) {
              ans = 0;
              S.miss = 0;
              qi++;
              if (qi > 7) {
                c.addRun({ k: "limb", n: ok });
                c.win({ limb: 1, n: ok });
              } else {
                c.refresh();
                c.relay();
              }
            }
          }
          const cur = p === "find" ? Q2[Math.min(qi, 7)] : null;
          lm.forEach((l, i) => KP.forEach((q) => {
            const on = p === "done" || i === 0 && (cur?.[1] === q || Object.keys(seen).some((s) => s.slice(1) === q)) || seen[i + q];
            l.paint(q, on ? PART2[q][2] : null, cur && cur[1] === q && (i === 0 || ans && cur[0] === i) ? Math.round((0.22 + 0.22 * Math.sin(t * 5)) * 20) / 20 : 0);
          }));
          bd.forEach((g, i) => {
            g.children[1].material.uniforms.glow.value = cur && i === cur[0] ? 0.35 + 0.25 * Math.sin(t * 4) : 0;
          });
          bi.forEach((q) => K.at(q, q.xy[0], q.xy[1], 0.15));
          lk = K.look(cur ? LX[cur[0]] : 0, 3.2);
        }
        if (K.now === "dna") {
          if (p === "spot") time += f;
          const who = CYT[WHO[w][0]], d = D();
          for (let i = 0; i < LEN; i++) {
            own.set(i, CYT.man[FROM + i]);
            const h = hit[i] || p === "told" && d.includes(FROM + i);
            oth.set(i, who[FROM + i], h ? 0.18 : 0);
            oth.B[i].q.position.y = BY(i, 0) + (h ? Math.abs(Math.sin(t * 3 + i)) * 0.07 : 0);
            K.at(xi[i], BX(i), BY(i, 0) - 0.4, 0.2);
          }
          rg.forEach((m, j) => {
            const i = d[j] - FROM, on = j < d.length && (hit[i] || p === "told" || p === "done");
            m.visible = !!on;
            if (on) m.position.set(BX(i), BY(i, 0), 0.35);
          });
          wn.forEach((l, i) => l.say(i % 2 ? WHO[w][1] : "You"));
          lk = K.look(X0, 3.4);
        }
        K.dim(f, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.dig ? `${r.got} of 5 fossils, ${r.n} points!` : r.limb ? r.n === 8 ? "Eight out of eight!" : `${r.n} of 8 right.` : `All differences found in ${r.n} seconds!`,
      after: (r) => r.dig ? [["Again", "dig"], ["Same bones", "limb"], ["Spot the letters", "dna"]] : r.limb ? [["Again", "limb"], ["Spot the letters", "dna"]] : [["Again", "dna"], ["Fossil dig", "dig"]],
      next: [["Same bones", "Your arm in a bat and a whale", "limb", "limb"], ["Spot the letters", "Who is your closest relative?", "dna", "dna"], ["How does it work?", "Layers, bones, letters", "film"]],
      card: (r) => r.dig ? { n: r.n, unit: "", label: "points", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("dig")), bars: [["Trilobite", 450, "#66756f"], ["Dinosaur", 68, "#c9854a"], ["Mammoth", 1, "#8a6238"]].map(([name, v, fill], i) => ({ name, v, text: ["about 450 million years", "about 68 million years", "about 20,000 years"][i], fill, main: !i })), ask: ASK[0] } : r.limb ? { n: r.n, unit: "", label: "of 8 right", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("limb")), bars: [["Right", r.n, "#4fa62a"], ["Wrong", 8 - r.n, "#d8232f"]].map(([name, v, fill], i) => ({ name, v, text: String(v), fill, main: !i })), ask: ASK[1] } : { n: r.n, unit: "s", label: "for all three animals", say: ((b) => r.n <= (b ?? 9999) ? "The fastest in this class!" : `The fastest in this class: ${b} seconds.`)(c.best("dna", true)), bars: WHO.map(([k, name], i) => ({ name, v: diff(k).length, text: `${diff(k).length} of 104 different`, fill: ["#8fb84a", "#e0a01e", "#2f86de"][i], main: !i })), ask: ASK[2] },
      stats: () => K.now === "dig" ? [[String(left), "strokes"], [`${got.filter(Boolean).length} / 5`, "fossils"], [String(points()), "points"]] : K.now === "limb" ? [[`${Math.min(8, qi + 1)} / 8`, "bones"], [String(ok), "right"], [String(qi + (ans ? 1 : 0) - ok), "mistakes"]] : [[`${Math.round(time)} s`, "time"], [`${Object.keys(hit).length} / ${D().length}`, "letters"], [String(wrong), "mistakes"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "dig" ? ["Fossil dig", String(r.n), clamp2(r.n * 1.6, 3, 100), "#c9854a"] : r.k === "limb" ? ["Same bones", `${r.n} / 8`, r.n * 12, "#e8553a"] : ["Spot the letters", `${r.n} s`, clamp2(2500 / r.n, 10, 100), "#2f86de"],
      debug: { stroke: dig, bot() {
        const b = pick();
        if (b) dig(...b);
      }, any: () => {
        const l = ti.filter((i2) => !open[i2.r_ + "_" + i2.q_]);
        const i = l[Math.random() * l.length | 0];
        dig(i.r_, i.q_);
      }, right: () => say(...Q2[qi]), wrongB: () => say(Q2[qi][0], KP.find((p) => p !== Q2[qi][1])), spot: () => {
        const i = D().find((i2) => !hit[i2 - FROM]);
        if (i !== void 0) press(i - FROM);
      }, missL: () => {
        for (let i = 0; i < LEN; i++) if (!D().includes(FROM + i)) return press(i);
      }, info: () => [S.phase, left, got, at, qi, ok, ans, w, hit, time] }
    };
    void ease2;
  }
});
export {
  dig_lab_default as default
};
