// app/labs/perf-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, ease as ease2, damp, store } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { playSet } from "../core/play.js";
import { makeJet } from "../core/sift.js";
import { crowd as crowd2 } from "../core/jelly.js";
import { flesh as flesh2 } from "../core/hero.js";
import { FOLK, CALL, makeWitness as makeWitness2, makeDrips, makeCard } from "../core/detective.js";

// app/core/perfume.js
import * as T from "three";
import { V, clamp, mix, ease, calm } from "../core/util.js";
import { mesh, box, print, write } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { FBM } from "../core/blaze.js";
import { LUM } from "../core/stage.js";
import { flesh, metal, halo, heroPRE } from "../core/hero.js";
import { lump, sweep } from "../core/torso.js";
import { crowd, squircle } from "../core/jelly.js";
import { lathe as spin, wood } from "../core/play.js";
import { makeStory } from "../core/story.js";
import { makeBrew, pane, makeWitness } from "../core/detective.js";
import { ACIDS, ALCS, ester } from "./perf-chem.js";
var TAU = 6.28318;
var END = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
var brass = () => metal("#e8bd5a", { rough: 0.24 });
var ball = (r, s = 22) => new T.SphereGeometry(r, s, s * 0.7 | 0);
var inst = (o = {}) => flesh("#fff", { inst: true, gloss: 1.3, sss: 1.1, ...o });
var C1 = new T.Color();
var C2 = new T.Color();
var blend = (a, b, k) => C1.set(a).lerp(C2.set(b), clamp(k, 0, 1)).getStyle();
var rn = (i) => {
  const v = Math.sin(i * 127.1 + 3.7) * 43758.5453;
  return v - Math.floor(v);
};
var cc = new T.Color();
function weld(make, o = {}) {
  const P = [], N = [], C = [], root = new T.Group(), add = (geo, col, x = 0, y = 0, z = 0, rot = null, sc = null, parent = root) => {
    const m = new T.Mesh(geo);
    m.position.set(x, y, z);
    if (rot) m.rotation.set(...rot);
    if (sc) typeof sc === "number" ? m.scale.setScalar(sc) : m.scale.set(...sc);
    m.userData.col = col;
    parent.add(m);
    return m;
  };
  make(add, root);
  root.updateMatrixWorld(true);
  root.traverse((m) => {
    if (!m.isMesh) return;
    const col = m.userData.col, src = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p0 = src.attributes.position, g2 = src.clone().applyMatrix4(m.matrixWorld), p = g2.attributes.position, n = g2.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      P.push(p.getX(i), p.getY(i), p.getZ(i));
      N.push(n.getX(i), n.getY(i), n.getZ(i));
      cc.set(typeof col === "function" ? col(p0.getX(i), p0.getY(i), p0.getZ(i)) : col);
      C.push(cc.r, cc.g, cc.b);
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  g.setAttribute("ao", new T.Float32BufferAttribute(new Float32Array(P.length / 3).fill(1), 1));
  return { geo: g, mat: flesh("#fff", { vc: true, gloss: 0.9, sss: 1.15, ...o }) };
}
var leaf = (w = 0.5, l = 1.1) => {
  const s = lump(w, 0.05, l, (x, y, z) => {
    const k = 1 - Math.abs(z / l) ** 1.7;
    return [x * k, y + (0.14 * z * z * l - 0.16 * Math.abs(x) * w) / 0.05, z];
  }, 26);
  return s;
};
var mintLeaf = (a, x, y, z, q, k, c, vein) => {
  const g = lump(0.3 * k, 0.5 * k, 0.07, (u, v, w) => {
    const e = (1 - Math.abs(v) ** 2.2 * 0.55) * (1 + 0.05 * Math.sin(v * 24));
    return [u * e, v, w + 1.6 * Math.abs(u) - 1.4 * v * v];
  }, 34);
  a(g, (u, v) => Math.abs(u) < 0.018 * k || Math.abs(Math.sin((v / k + Math.abs(u / k) * 0.8) * 26)) < 0.1 ? vein : c, x, y, z, [0, 0, q]);
};
var GREEN = "#4c9c36";
var STEM = "#6b4a26";
var SHAPE = {
  banana(a, r) {
    for (const [q, z, s] of [[0.34, -0.26, 0.92], [0.02, -0.02, 1], [-0.3, 0.22, 0.98]]) {
      const g = new T.Group();
      r.add(g);
      g.rotation.set(-q * 0.9, q * 0.25, q * 0.32);
      g.position.set(0, q * 0.62, z);
      g.scale.setScalar(s);
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, an = -2.62 + u * 2.05;
        pts.push([Math.cos(an) * 1.02 + 0.1, Math.sin(an) * 1 + 0.62, 0]);
      }
      a(sweep(pts, (u) => {
        const k = Math.min(1, 0.3 + 3.6 * Math.min(u, 1 - u));
        return [0.235 * k, 0.215 * k];
      }, { seg: 60, round: 9 }), (x, y) => {
        const e = x > 0.72 ? (x - 0.72) * 2.4 : x < -0.8 ? (-0.8 - x) * 3 : 0;
        return blend("#ffcf1a", x > 0 ? "#9fb52a" : "#7a5a22", e);
      }, 0, 0, 0, null, null, g);
      a(lump(0.085, 0.13, 0.08), "#6e7a24", pts[14][0] + 0.02, pts[14][1] + 0.05, 0, [0, 0, -0.5], null, g);
      a(ball(0.062, 12), "#4a3418", pts[0][0], pts[0][1], 0, null, null, g);
    }
  },
  orange(a) {
    a(lump(0.7, 0.67, 0.7, (x, y, z) => {
      const k = 1 + 0.012 * Math.sin(x * 34) * Math.sin(y * 31) * Math.sin(z * 33);
      return [x * k, y * k, z * k];
    }, 60), "#ff8a14", -0.16, 0, -0.1);
    a(ball(0.07, 12), "#5a7a2a", -0.16, 0.67, -0.1);
    a(leaf(0.2, 0.4), GREEN, 0.12, 0.74, -0.05, [0, 1.3, 0.2]);
    a(new T.CylinderGeometry(0.56, 0.56, 0.16, 50).rotateX(1.571), "#ff9a24", 0.44, -0.18, 0.48, [-0.12, 0.34, 0]);
    a(new T.CylinderGeometry(0.51, 0.51, 0.17, 50).rotateX(1.571), "#fff0cf", 0.44, -0.18, 0.485, [-0.12, 0.34, 0]);
    for (let i = 0; i < 9; i++) {
      const g = new T.Group();
      a.group(g, 0.44, -0.18, 0.49, [-0.12, 0.34, 0]);
      a(lump(0.145, 0.2, 0.05, (x, y, z) => [x * (0.55 + 0.55 * (y * 0.5 + 0.5)), y, z]), "#ffa62e", Math.sin(i * TAU / 9) * 0.27, Math.cos(i * TAU / 9) * 0.27, 0.075, [0, 0, -i * TAU / 9], null, g);
    }
  },
  apple(a) {
    a(lump(0.76, 0.7, 0.76, (x, y, z) => {
      const r = Math.hypot(x, z), d = Math.exp(-r * r * 9);
      return [x * (1 - 0.1 * Math.max(0, -y)), y - (y > 0 ? 0.26 : -0.12) * d, z * (1 - 0.1 * Math.max(0, -y))];
    }, 60), (x, y, z) => blend("#d61f26", "#e9b23a", Math.max(0, y * 1.1 - 0.32) + 0.22 * Math.max(0, Math.sin(Math.atan2(z, x) * 9)) * Math.max(0, y)), 0, 0, 0);
    a(sweep([[0, 0.36, 0], [0.02, 0.66, 0], [0.1, 0.92, 0.02]], 0.038, { seg: 14, round: 8 }), STEM);
    a(leaf(0.21, 0.42), GREEN, 0.4, 0.86, 0.05, [0.1, 1.5, 0.25]);
  },
  pine(a) {
    a(lump(0.6, 0.76, 0.6, null, 40), "#c9780f", 0, -0.22, 0);
    const c = new T.ConeGeometry(0.125, 0.13, 6);
    for (let i = 0; i < 96; i++) {
      const y = 1 - 2 * (i + 0.5) / 96, r = Math.sqrt(1 - y * y), n = i * 2.39996, m = a(c, i % 2 ? "#f0a81c" : "#e2920f", Math.cos(n) * r * 0.6, -0.22 + y * 0.76, Math.sin(n) * r * 0.6);
      m.lookAt(Math.cos(n) * r * 3, -0.22 + y * 2.4, Math.sin(n) * r * 3);
      m.rotateX(1.571);
      a(ball(0.028, 6), "#6b3d08", Math.cos(n) * r * 0.69, -0.22 + y * 0.86, Math.sin(n) * r * 0.69);
    }
    for (let i = 0; i < 22; i++) {
      const n = i * 2.4, k = i / 22, m = new T.Group();
      a.group(m, 0, 0.48 + k * 0.2, 0, [0, -n, 0]);
      a(lump(0.4, 0.035, 0.075, (x, y, z) => [x + 0.9, y - (x + 1) * (x + 1) * 0.9, z * (1 - 0.9 * Math.max(0, x))], 16), i % 2 ? "#3f8f3a" : "#62b14a", 0.02, 0, 0, [0, 0, 0.35 + k * 0.95], null, m);
    }
  },
  pear(a) {
    a(lump(0.66, 0.92, 0.66, (x, y, z) => {
      const k = y > -0.35 ? 1 - 0.42 * ease(clamp((y + 0.35) / 0.75, 0, 1)) : 1;
      return [x * k + 0.06 * Math.max(0, y), y, z * k];
    }, 60), (x, y, z) => blend("#c3cf3a", "#e8b53c", 0.5 + 0.6 * Math.sin(x * 2 - y) + 0.12 * Math.sin(x * 40) * Math.sin(y * 37 + z * 30)), 0, -0.05, 0);
    a(sweep([[0.05, 0.82, 0], [0.08, 1, 0], [0.18, 1.2, 0.02]], 0.038, { seg: 12, round: 8 }), STEM);
    a(leaf(0.2, 0.4), GREEN, 0.46, 1.05, 0.02, [0.1, 1.5, 0.15]);
  },
  snip(a, r) {
    const g = new T.Group();
    r.add(g);
    g.rotation.z = 0.38;
    a(spin([[0, -1.16], [0.025, -1.1], [0.1, -0.55], [0.24, 0.05], [0.36, 0.42], [0.36, 0.56], [0.2, 0.66], [0, 0.68]], 40), (x, y) => blend("#f0deae", "#c6a469", 0.55 * Math.max(0, Math.sin(y * 34)) ** 6), 0, 0, 0, null, null, g);
    for (let i = 0; i < 9; i++) {
      const n = i * 2.4;
      a(sweep([[0, 0.6, 0], [Math.cos(n) * 0.16, 0.92, Math.sin(n) * 0.14], [Math.cos(n) * 0.4, 1.2 + i % 3 * 0.08, Math.sin(n) * 0.3]], (u) => 0.028 * (1 - 0.5 * u), { seg: 10, round: 6 }), "#6fae4a", 0, 0, 0, null, null, g);
      a(leaf(0.13, 0.26), i % 2 ? GREEN : "#6fb84c", Math.cos(n) * 0.44, 1.24 + i % 3 * 0.08, Math.sin(n) * 0.33, [0.4, -n + 1.57, 0], null, g);
    }
  },
  mint(a) {
    a(squircle(0.5, 0.19, 0.34, 4, 30), "#f4fffb", -0.34, -0.5, 0.34, [0.45, 0.25, 0.1]);
    a(squircle(0.5, 0.19, 0.34, 4, 30), "#c9f7e8", 0.4, -0.56, 0.3, [0.45, -0.3, -0.12]);
    for (const [x, y, z, q, k, c] of [[-0.46, 0.34, -0.1, 0.75, 1.05, 0], [0.48, 0.36, -0.12, -0.75, 1.05, 0], [0, 0.62, -0.06, 0, 1.2, 1], [-0.3, 0.02, 0.08, 1.2, 0.8, 1], [0.3, 0.02, 0.08, -1.2, 0.8, 1]]) mintLeaf(a, x, y, z, q, k, c ? "#3fbf78" : "#2a9c58", "#a8eec6");
  },
  mint2(a) {
    a(sweep([[0, -1, 0], [0.04, -0.3, 0], [0, 0.6, 0]], 0.045, { seg: 14, round: 8 }), "#6fb488");
    for (let l = 0; l < 3; l++) for (const q of [-1, 1]) mintLeaf(a, q * (0.44 - l * 0.1), -0.52 + l * 0.5, 0.04 * l, -q * (1.05 - l * 0.22), 0.98 - l * 0.16, ["#86d3a4", "#9fe0b6", "#bdeecb"][l], "#e6fbe9");
    mintLeaf(a, 0, 0.84, 0.08, 0, 0.62, "#cdf4d6", "#ffffff");
  },
  clover(a) {
    a(sweep([[0, -1, 0], [0.05, -0.4, 0], [0, 0.2, 0]], 0.05, { seg: 14, round: 8 }), "#4a8f3a");
    a(ball(0.3, 18), "#c85fb6", 0, 0.42, 0);
    for (let i = 0; i < 90; i++) {
      const y = 1 - 1.62 * (i + 0.5) / 90, q = Math.sqrt(Math.max(0, 1 - y * y)), n = i * 2.39996, m = a(lump(0.065, 0.19, 0.05, null, 10), blend("#ffd3f1", "#d453b6", 0.5 - 0.55 * y + 0.2 * rn(i)), Math.cos(n) * q * 0.4, 0.42 + y * 0.42, Math.sin(n) * q * 0.4);
      m.lookAt(Math.cos(n) * q * 3, 0.42 + y * 3, Math.sin(n) * q * 3);
      m.rotateX(1.571);
    }
    for (const n of [0.4, 2.5, 4.6]) {
      a(lump(0.3, 0.045, 0.26, null, 20), GREEN, Math.cos(n) * 0.3, -0.5, Math.sin(n) * 0.3, [Math.sin(n) * 0.3, 0, -Math.cos(n) * 0.3]);
      a(lump(0.18, 0.05, 0.07, null, 14), "#9fd27a", Math.cos(n) * 0.3, -0.475, Math.sin(n) * 0.3, [Math.sin(n) * 0.3, 0, -Math.cos(n) * 0.3]);
    }
  },
  sun(a) {
    a(squircle(0.46, 0.74, 0.28, 5, 36), "#ff9f2e", 0, -0.12, 0);
    a(squircle(0.4, 0.3, 0.02, 5, 26), "#fff4d2", 0, -0.16, 0.285);
    a(new T.CylinderGeometry(0.27, 0.29, 0.3, 30), "#ffffff", 0, 0.72, 0);
    a(new T.CylinderGeometry(0.31, 0.31, 0.05, 30), "#f3d9a8", 0, 0.57, 0);
    a(lump(0.135, 0.135, 0.02), "#ffb21c", 0, -0.14, 0.31);
    for (let i = 0; i < 10; i++) {
      const n = i * TAU / 10;
      a(squircle(0.022, 0.055, 0.012, 4, 10), "#ffb21c", Math.sin(n) * 0.215, -0.14 + Math.cos(n) * 0.215, 0.31, [0, 0, -n]);
    }
    a(lump(0.3, 0.07, 0.24, (x, y, z) => [x * (1 + 0.1 * Math.sin(z * 14)), y, z]), "#fffdf4", 0.55, -0.82, 0.25);
  },
  glue(a) {
    a(squircle(0.44, 0.62, 0.3, 5, 34), "#fffaf0", 0, -0.22, 0);
    a(squircle(0.38, 0.24, 0.02, 5, 26), "#2f86d8", 0, -0.26, 0.305);
    a(new T.CylinderGeometry(0.21, 0.3, 0.2, 28), "#e5442e", 0, 0.49, 0);
    a(new T.ConeGeometry(0.17, 0.55, 26), "#e5442e", 0, 0.84, 0);
    a(sweep([[0, 1.1, 0.02], [0.1, 0.98, 0.06], [0.3, 0.55, 0.2], [0.52, -0.1, 0.3], [0.6, -0.72, 0.34]], (u) => 0.035 + 0.05 * u, { seg: 26, round: 9 }), "#ffe9a6");
    a(lump(0.28, 0.06, 0.22), "#ffe9a6", 0.62, -0.83, 0.34);
  },
  nail(a) {
    a(squircle(0.46, 0.46, 0.34, 5, 34), "#ff5a9c", 0, -0.4, 0);
    a(squircle(0.47, 0.1, 0.35, 5, 28), "#ffd9e8", 0, 0.02, 0);
    a(new T.CylinderGeometry(0.15, 0.15, 0.1, 24), "#e8bd5a", 0, 0.12, 0);
    a(spin([[0, 0], [0.17, 0], [0.18, 0.04], [0.12, 0.84], [0.09, 0.9], [0, 0.91]], 34), "#22262e", 0, 0.16, 0);
    a(lump(0.24, 0.13, 0.2, (x, y, z) => {
      const k = 1 + 0.15 * Math.sin(x * 14 + z * 9);
      return [x * k, y * k, z * k];
    }), "#ffffff", 0.6, -0.74, 0.3);
  },
  sock(a) {
    const s = sweep([[-0.28, 0.95, 0], [-0.3, 0.45, 0], [-0.27, -0.1, 0], [-0.1, -0.52, 0.02], [0.35, -0.66, 0.04], [0.78, -0.6, 0.04], [0.98, -0.52, 0.04]], (u) => u > 0.9 ? [0.32 * Math.sqrt(Math.max(0.04, 1 - ((u - 0.9) / 0.1) ** 2)), 0.24 * Math.sqrt(Math.max(0.04, 1 - ((u - 0.9) / 0.1) ** 2))] : [0.3 + 0.05 * Math.sin(u * 9), 0.24], { seg: 90, round: 20 });
    a(s, (x, y) => y > 0.72 ? "#d9503c" : x > 0.62 ? "#d9503c" : Math.sin(y * 17 - x * 3) > 0.35 && x < 0.1 ? "#7d8f4e" : "#cfc79a");
    a(new T.TorusGeometry(0.3, 0.055, 10, 34).rotateX(1.571), "#b83e2c", -0.28, 0.96, 0, null, [1, 1, 0.82]);
    a(lump(0.11, 0.09, 0.05), "#8a8560", 0.55, -0.52, 0.24);
    a(lump(0.09, 0.11, 0.05), "#8a8560", -0.24, 0.1, 0.235);
  },
  pickle(a, r) {
    const g = new T.Group();
    r.add(g);
    g.rotation.z = -0.5;
    a(lump(0.36, 0.92, 0.36, (x, y, z) => {
      const k = 1 + 0.07 * Math.sin(y * 17 + x * 5) * Math.sin(Math.atan2(z, x) * 5) + 0.02 * Math.sin(y * 40);
      return [x * k + 0.1 * y * y, y, z * k];
    }, 60), (x, y, z) => blend("#5d8a24", "#a5bf3f", 0.45 + 0.5 * Math.sin(Math.atan2(z, x) * 6)), 0, 0, 0, null, null, g);
    for (const [x, y] of [[-0.62, -0.1], [0.75, 0.35], [0.55, -0.72]]) a(lump(0.1, 0.13, 0.1, (p, q, z) => [p * (1 - 0.7 * Math.max(0, q)), q, z * (1 - 0.7 * Math.max(0, q))], 14), "#dff3b0", x, y, 0.25);
  }
};
var made = {};
function makeSmell(k) {
  const w = made[k] ||= weld((a0, r) => {
    const a = Object.assign((...q) => a0(...q), { group(g2, x, y, z, rot) {
      g2.position.set(x, y, z);
      if (rot) g2.rotation.set(...rot);
      r.add(g2);
    } });
    SHAPE[k](a, r);
  });
  const g = new T.Group(), m = mesh(w.geo, w.mat, 0, 0, 0, g);
  g.userData.fit = false;
  m.userData.fit = false;
  return g;
}
var label2 = (F, acid, w, h) => print(w, h, (c, W, H) => {
  c.clearRect(0, 0, W, H);
  c.fillStyle = "#fffaf0";
  c.beginPath();
  c.roundRect(4, 4, W - 8, H - 8, 30);
  c.fill();
  c.strokeStyle = F.cap;
  c.lineWidth = 10;
  c.beginPath();
  c.roundRect(14, 14, W - 28, H - 28, 22);
  c.stroke();
  c.textAlign = "center";
  c.textBaseline = "middle";
  const two = F.name.split(" ");
  if (acid || !F.n) {
    write(c, F.name, W / 2, H * 0.4, two.length > 1 ? 72 : 96, "#14253d", W - (F.n ? 56 : 116), 800);
    write(c, F.job, W / 2, H * 0.72, 50, F.cap, W - 90, 700);
  } else {
    write(c, F.name, W / 2, H * 0.36, 92, "#14253d", W - 50, 800);
    const s = Math.min(56, (W - 90) / F.n), r = s * 0.4;
    for (let i = 0; i < F.n; i++) {
      c.fillStyle = F.cap;
      c.beginPath();
      c.arc(W / 2 + (i - (F.n - 1) / 2) * s, H * 0.7 + (i % 2 ? -9 : 9), r, 0, 7);
      c.fill();
    }
  }
});
function makeBottle(F, kind) {
  const g = new T.Group(), b = new T.Group(), sq = kind === "alc", pr = sq ? [[0, 0], [0.36, 0], [0.42, 0.06], [0.42, 1.02], [0.34, 1.18], [0.17, 1.28], [0.155, 1.52], [0.21, 1.55], [0.21, 1.61], [0.13, 1.61]] : [[0, 0], [0.48, 0], [0.56, 0.08], [0.57, 0.6], [0.46, 0.96], [0.22, 1.14], [0.18, 1.34], [0.25, 1.37], [0.25, 1.44], [0.15, 1.44]], H = sq ? 1.61 : 1.44, shape = (geo) => {
    if (!sq) return geo;
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), k = clamp((1.12 - y) / 0.22, 0, 1), x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), s = 1 / (Math.abs(Math.cos(a)) ** 6 + Math.abs(Math.sin(a)) ** 6) ** (1 / 6);
      p.setX(i, x * mix(1, s, k));
      p.setZ(i, z * mix(1, s, k));
      void r;
    }
    geo.computeVertexNormals();
    return geo;
  };
  g.add(b);
  const inn = pr.slice(0, 5).map(([r, y]) => [Math.max(0, r - 0.05), Math.max(0.05, y - 0)]);
  const top = sq ? 0.98 : 0.8, liq = mesh(shape(spin(sq ? [[0, 0.05], [0.35, 0.05], [0.37, 0.08], [0.37, top], [0, top]] : [[0, 0.05], [0.45, 0.05], [0.51, 0.1], [0.52, 0.58], [0.47, top], [0, top]], 48)), flesh(F.hex, { deep: F.dark, gloss: 0.9, sss: 0.9, glow: 0 }), 0, 0, 0, b);
  void inn;
  mesh(shape(spin(pr, 56)), pane(), 0, 0, 0, b).renderOrder = 10;
  const lw = sq ? 0.74 : 1.02, lh = sq ? 0.62 : 0.5, tx = label2(F, !sq, 520, Math.round(520 * lh / lw)), lm = new T.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false }), l = sq ? mesh(new T.PlaneGeometry(lw, lh), lm, 0, 0.52, 0.432, b) : mesh(new T.CylinderGeometry(0.578, 0.578, lh, 40, 1, true, -0.95, 1.9), lm, 0, 0.37, 0, b);
  l.castShadow = false;
  l.renderOrder = 11;
  const st = new T.Group();
  st.position.y = H;
  b.add(st);
  const cm = flesh(F.cap, { gloss: 1.5, sss: 0.8 });
  mesh(new T.CylinderGeometry(sq ? 0.125 : 0.145, sq ? 0.1 : 0.12, 0.22, 24), pane(), 0, -0.06, 0, st).castShadow = false;
  mesh(sq ? squircle(0.19, 0.15, 0.19, 4, 26) : lump(0.22, 0.19, 0.22), cm, 0, 0.2, 0, st);
  mesh(new T.CylinderGeometry(0.2, 0.2, 0.045, 30), brass(), 0, 0.045, 0, st);
  g.userData = { mouth: H + 0.1, hit: [0.62, H + 0.45] };
  let off = 0;
  return { g, b, F, H, st, liq, level(v) {
    liq.scale.y = Math.max(0.12, v);
  }, open(v) {
    off = v;
    st.visible = off < 0.98;
    st.position.y = H + off * 0.9;
    st.scale.setScalar(Math.max(0.01, 1 - Math.max(0, off - 0.5) * 2));
  }, mouth: (o) => o.set(0, H - 0.02, sq ? 0 : 0).applyMatrix4(b.matrixWorld) };
}
var FL = { y: 2.02, r: 1.02 };
function makeStill(parent) {
  const g = new T.Group();
  parent.add(g);
  const white = flesh("#f4ede0", { deep: "#b9a58c", gloss: 1, sss: 0.3 });
  mesh(squircle(1.62, 0.34, 1.3, 6, 60), white, 0, 0.34, 0, g);
  mesh(new T.CylinderGeometry(1.16, 1.18, 0.06, 70), metal("#4a5058", { rough: 0.5 }), 0, 0.69, 0, g);
  const ring = mesh(new T.TorusGeometry(1.06, 0.045, 10, 90).rotateX(1.571), new T.MeshBasicMaterial({ color: "#4b4f58" }), 0, 0.73, 0, g);
  ring.castShadow = false;
  const knob = new T.Group();
  knob.position.set(1.02, 0.34, 1.17);
  g.add(knob);
  mesh(new T.CylinderGeometry(0.15, 0.165, 0.12, 30).rotateX(1.571), brass(), 0, 0, 0, knob);
  mesh(box(0.035, 0.16, 0.03, 0.01), flesh("#c8412c"), 0, 0.05, 0.07, knob);
  const lamp = mesh(ball(0.055, 14), new T.MeshBasicMaterial({ color: "#5a3a30" }), 0.68, 0.34, 1.26, g);
  lamp.castShadow = false;
  const bath = new T.Group();
  bath.position.y = 0.72;
  g.add(bath);
  mesh(spin([[0, 0], [1.02, 0], [1.14, 0.09], [1.2, 0.88], [1.27, 0.94], [1.17, 0.95], [1.14, 0.88], [1.08, 0.12], [0, 0.06]], 90), pane(), 0, 0, 0, bath).renderOrder = 12;
  const water = makeBrew(spin([[0, 0.065], [1.05, 0.07], [1.075, 0.13], [1.13, 0.88]], 64), bath, { from: "#a9dcf0", at: [0, 0, 0], size: 1.1 });
  water.U.den.value = 0.22;
  water.U.cloud.value = 0.06;
  water.m.renderOrder = 11;
  const post = [-1.52, -0.72];
  mesh(new T.CylinderGeometry(0.055, 0.055, 3.7, 18), brass(), post[0], 2.2, post[1], g);
  mesh(ball(0.12), brass(), post[0], 4.08, post[1], g);
  mesh(sweep([[post[0], 3.24, post[1]], [-0.8, 3.24, -0.42], [-0.36, 3.24, -0.1]], 0.045, { seg: 20, round: 10 }), brass(), 0, 0, 0, g);
  mesh(new T.TorusGeometry(0.34, 0.05, 12, 50).rotateX(1.571), brass(), 0, 3.24, 0, g);
  mesh(ball(0.1), flesh("#c8412c", { gloss: 1.2 }), post[0], 3.24, post[1] + 0.12, g);
  const f = new T.Group();
  f.position.y = 3.24;
  g.add(f);
  const up = new T.Group();
  up.position.y = FL.y - 3.24;
  f.add(up);
  const R = FL.r, prof = (r, neck, top) => {
    const p = [];
    for (let i = 0; i <= 26; i++) {
      const a = -1.571 + i / 26 * 2.86, x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (a > 0 && x < neck) break;
      p.push([Math.max(0, x), y]);
    }
    p.push([neck, Math.sqrt(r * r - neck * neck) + 0.1], [neck, top]);
    return p;
  };
  mesh(spin([...prof(R, 0.29, 1.42), [0.38, 1.48], [0.38, 1.54], [0.26, 1.54]], 90), pane(), 0, 0, 0, up).renderOrder = 10;
  const brew = makeBrew(spin(prof(R - 0.055, 0.24, 1.35), 72), up, { from: "#cfe88a", at: [0, 1, 0], size: 1 });
  brew.U.den.value = 0.62;
  const mark = mesh(new T.TorusGeometry(1, 0.016, 8, 90).rotateX(1.571), new T.MeshBasicMaterial({ color: "#e0322c", toneMapped: false }), 0, 0, 0, up);
  mark.castShadow = false;
  mark.renderOrder = 13;
  const flag = mesh(new T.ConeGeometry(0.1, 0.2, 3).rotateZ(1.571), new T.MeshBasicMaterial({ color: "#e0322c", toneMapped: false }), 0, 0, 0, up);
  flag.castShadow = false;
  flag.renderOrder = 13;
  const glow = halo("#ffd98a", 3.4, 0.8, 5);
  glow.position.y = 0;
  up.add(glow);
  glow.power(0);
  const n = 26, A = crowd(n, ball(1, 16), inst(), up), B = crowd(n, ball(1, 16), inst(), up), W = crowd(n, ball(1, 14), inst(), up);
  for (const q of [A, B, W]) q.im.renderOrder = 7;
  let lev = -1.02;
  return {
    g,
    f,
    up,
    brew,
    water,
    ring,
    knob,
    lamp,
    glow,
    bath,
    get lev() {
      return lev;
    },
    line(y) {
      const on = y !== null;
      mark.visible = flag.visible = on;
      if (!on) return;
      const r = Math.sqrt(Math.max(0.01, R * R - y * y)) + 0.012;
      mark.position.y = y;
      mark.scale.setScalar(r);
      flag.position.set(r + 0.2, y, 0);
    },
    level(y) {
      lev = y;
      up.updateWorldMatrix(true, false);
      brew.level(y);
      brew.m.visible = y > -0.98;
    },
    // height above the middle of the flask
    beads(t, na, nb, k, ca, cb, ce, spinA = 0) {
      const h = Math.max(0.04, lev + 0.97), rr = (i) => 0.16 + 0.74 * Math.sqrt(rn(i));
      for (let i = 0; i < n; i++) {
        const an = i * 2.4 + t * (0.22 + 0.2 * rn(i + 7)) + spinA * (1.15 - 0.3 * rn(i)), y = -0.9 + h * (0.08 + 0.84 * rn(i + 40)) + 0.035 * Math.sin(t * 1.7 + i), m = Math.sqrt(Math.max(0.02, 0.82 - y * y)), r = rr(i) * m, x = Math.cos(an) * r, z = Math.sin(an) * r, on = clamp(na * n - i, 0, 1), ob = clamp(nb * n - i, 0, 1), j = ease(clamp(k * (n + 4) - i, 0, 1)), an2 = an + 1.9 * (1 - j), x2 = mix(Math.cos(an2) * rr(i + 90) * m, x + 0.135, j), z2 = mix(Math.sin(an2) * rr(i + 90) * m, z, j), y2 = mix(-0.9 + h * (0.08 + 0.84 * rn(i + 61)), y + 0.035, j);
        on > 0 ? A.set(i, x, y, z, 0.102 * on, blend(ca, ce, j)) : A.off(i);
        ob > 0 ? B.set(i, x2, y2, z2, 0.102 * ob, blend(cb, ce, j)) : B.off(i);
        j > 0.5 ? W.set(i, x - 0.22 * j - 0.08 * Math.sin(t + i), y - 0.13, z + 0.06, 0.056 * (j * 2 - 1), "#49a8ff") : W.off(i);
      }
      A.done();
      B.done();
      W.done();
    },
    hot(k, t) {
      ring.material.color.setRGB(0.1 + 1.1 * k, 0.11 + 0.25 * k, 0.13 + 0.02 * k);
      lamp.material.color.set(k > 0.1 ? "#ff5a2a" : "#5a3a30");
      knob.rotation.z = -1.9 * k;
      water.U.boil.value = 0.55 * k;
      water.level(0.8);
      water.tick(t);
      brew.tick(t);
    }
  };
}
function makeWaft(parent, n = 3) {
  const S = 44, L = Array.from({ length: n }, (_, q) => {
    const g = new T.BufferGeometry(), p = new Float32Array((S + 1) * 6), u = [], ix = [];
    for (let i = 0; i <= S; i++) {
      u.push(i / S, -1, i / S, 1);
      if (i < S) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    g.setAttribute("position", new T.BufferAttribute(p, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(u, 2));
    g.setIndex(ix);
    const U = { t: { value: 0 }, k: { value: 0 }, front: { value: 1 }, tail: { value: 0 }, a: { value: new T.Color("#ffe11f") }, b: { value: new T.Color("#fff3a8") }, s: { value: q * 7.3 } }, m = mesh(g, new T.ShaderMaterial({ ...heroPRE, side: T.DoubleSide, uniforms: U, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;uniform float t,k,front,tail,s;uniform vec3 a,b;${FBM}void main(){float x=u.x,y=u.y;vec2 q=vec2(x*3.2-t*.55+s,y*1.25+s);vec2 w=vec2(fb(q*1.3+3.),fb(q*1.3+11.));float f=fb(q*1.2+w*2.0);float v=pow(1.-abs(f-.5)*2.,2.4),v2=pow(1.-abs(fb(q*2.3-w*1.8+7.)-.5)*2.,6.);float e=smoothstep(1.,.35,abs(y+.35*(w.x-.5)))*smoothstep(0.,.07,x)*smoothstep(1.,.86,x)*smoothstep(front+.02,front-.14,x)*smoothstep(tail-.02,tail+.16,x);float al=clamp((v*.72+v2*.55)*e*k,0.,.94);vec3 c=mix(a,b,clamp(f*1.7-.45,0.,1.));c=c*(.62+.40*v)+v2*.22;gl_FragColor=vec4(c,1.);${END}gl_FragColor=vec4(gl_FragColor.rgb*al,al*.86);}` }), 0, 0, 0, parent);
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = false;
    m.renderOrder = 16 + q;
    m.userData.fit = false;
    return { m, U, p };
  }), A = V(), B = V();
  return { L, colour(a, b) {
    for (const l of L) {
      l.U.a.value.set(a);
      l.U.b.value.set(b || a);
    }
  }, show(a, b, { k = 1, front = 1.1, tail = -0.2, t = 0, lift = 1.2, w = 0.42 } = {}) {
    L.forEach((l, q) => {
      l.m.visible = k > 0.01;
      if (!l.m.visible) return;
      l.U.k.value = k;
      l.U.front.value = front;
      l.U.tail.value = tail;
      l.U.t.value = calm ? t * 0.4 : t;
      const P = (u, o) => o.set(mix(a[0], b[0], u), mix(a[1], b[1], u) + Math.sin(u * Math.PI) * lift + 0.13 * Math.sin(u * 7 - t * 1.6 + q * 2.1) * u, mix(a[2], b[2], u) + 0.1 * q);
      for (let i = 0; i <= S; i++) {
        const u = i / S;
        P(u, A);
        P(Math.min(1, u + 0.02), B);
        let dx = B.x - A.x, dy = B.y - A.y;
        if (i === S) {
          dx = l.dx;
          dy = l.dy;
        }
        l.dx = dx;
        l.dy = dy;
        const d = Math.hypot(dx, dy) || 1, h = w * (0.45 + 0.75 * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.7) * (1 + 0.3 * q), nx = -dy / d * h, ny = dx / d * h;
        l.p.set([A.x - nx, A.y - ny, A.z, A.x + nx, A.y + ny, A.z], i * 6);
      }
      l.m.geometry.attributes.position.needsUpdate = true;
    });
  }, off() {
    L.forEach((l) => {
      l.m.visible = false;
    });
  } };
}
function makeFan(parent) {
  const g = new T.Group(), s = new T.Group();
  parent.add(g);
  g.add(s);
  const n = 15, p = [], c = [], ix = [], ao = [], nn = [];
  for (let i = 0; i <= n * 2; i++) {
    const a = -1.15 + i / (n * 2) * 2.3, z = i % 2 ? 0.045 : -0.045;
    for (const [r, h] of [[0.46, 0], [1.18, 1]]) {
      p.push(Math.sin(a) * r, Math.cos(a) * r, z * (0.4 + 0.6 * h));
      nn.push(0, 0, 1);
      ao.push(1);
      cc.set(h ? "#ff9fb8" : "#fff4e6");
      if (i % 6 > 3 && h) cc.set("#ffd98a");
      c.push(cc.r, cc.g, cc.b);
    }
    if (i < n * 2) {
      const A = i * 2;
      ix.push(A, A + 2, A + 1, A + 1, A + 2, A + 3);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  geo.setAttribute("ao", new T.Float32BufferAttribute(ao, 1));
  geo.setIndex(ix);
  const ng = geo.toNonIndexed();
  ng.computeVertexNormals();
  mesh(ng, flesh("#fff", { vc: true, side: T.DoubleSide, gloss: 0.3, sss: 0.8 }), 0, 0, 0, s);
  for (let i = 0; i <= n; i += 1) {
    const a = -1.15 + i / n * 2.3;
    const m = mesh(box(0.035, 0.62, 0.02, 8e-3), wood({ gloss: 0.5 }), Math.sin(a) * 0.28, Math.cos(a) * 0.28, -0.05, s);
    m.rotation.z = -a;
  }
  mesh(ball(0.06, 14), brass(), 0, 0, 0.03, s);
  s.position.y = -0.55;
  s.scale.setScalar(0.92);
  let v = 0, lean = 0;
  g.traverse((o) => {
    o.userData.fit = false;
  });
  return { g, place(x, y, z, l, on, f) {
    v += ((on ? 1 : 0) - v) * (1 - Math.exp(-9 * f));
    g.visible = v > 0.02;
    if (!g.visible) return;
    if (on) {
      g.position.set(x, y, z);
      lean += (clamp(l * 1.1, -0.7, 0.7) - lean) * (1 - Math.exp(-14 * f));
    }
    g.rotation.set(0, 0.55, -lean);
    g.scale.setScalar(v);
  } };
}
function makeFlacon(k, a, b) {
  const g = new T.Group(), key = "fl" + k, w = made[key] ||= weld((add) => {
    const s = made[k] || (makeSmell(k), made[k]), q = s.geo;
    void q;
    add(new T.CylinderGeometry(0.155, 0.155, 0.13, 30), "#eac06a", 0, 0.98, 0);
    add(new T.CylinderGeometry(0.2, 0.2, 0.045, 30), "#f3d48c", 0, 0.93, 0);
  }, { gloss: 1.6 }), liq = mesh(squircle(0.4, 0.345, 0.23, 4, 34).translate(0, 0.345, 0), flesh(a, { deep: blend(a, "#7a3a10", 0.35), gloss: 1.4, sss: 1.8, glow: 0.22 }), 0, 0.09, 0, g), gl = mesh(squircle(0.5, 0.46, 0.31, 4, 40), pane(), 0, 0.47, 0, g);
  gl.renderOrder = 10;
  mesh(w.geo, w.mat, 0, 0, 0, g);
  const top = makeSmell(k);
  top.position.y = 1.36;
  top.scale.setScalar(0.4);
  g.add(top);
  void b;
  g.traverse((o) => {
    o.userData.fit = false;
  });
  return { g, top, fill(v) {
    liq.visible = v > 0.02;
    liq.scale.y = Math.max(0.02, v);
  }, tick(t) {
    top.rotation.y = 0.5 * Math.sin(t * 0.9);
  } };
}
function makeCabinet(parent) {
  const g = new T.Group();
  parent.add(g);
  const W = 5.5, H = 5, cream = flesh("#f6ecd9", { deep: "#c8ab86", gloss: 0.6, sss: 0.3 }), w = wood({ gloss: 0.5 });
  mesh(box(W, H, 0.12, 0.1), new T.MeshBasicMaterial({ map: print(1100, 1e3, (c, w_, h) => {
    const q = c.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, "#2f5a55");
    q.addColorStop(1, "#1d3d3c");
    c.fillStyle = q;
    c.fillRect(0, 0, w_, h);
    c.textAlign = "center";
    c.textBaseline = "middle";
    const X = (b) => 236 + b * 232, Y = (r) => 250 + r * 262;
    ALCS.forEach((f, b) => {
      c.fillStyle = f.cap;
      c.beginPath();
      c.roundRect(X(b) - 108, 92, 216, 70, 35);
      c.fill();
      write(c, f.name, X(b), 129, 42, "#ffffff", 196, 800);
    });
    ACIDS.forEach((f, r) => {
      c.save();
      c.translate(56, Y(r) + 22);
      c.rotate(-Math.PI / 2);
      c.fillStyle = f.cap;
      c.beginPath();
      c.roundRect(-98, -32, 196, 64, 32);
      c.fill();
      write(c, f.name, 0, 2, 31, "#ffffff", 180, 800);
      c.restore();
      for (let b = 0; b < 4; b++) {
        c.strokeStyle = "#ffffff40";
        c.lineWidth = 4;
        c.setLineDash([12, 10]);
        c.beginPath();
        c.roundRect(X(b) - 62, Y(r) - 28, 124, 138, 30);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = "#ffffff66";
        c.font = "800 76px sans-serif";
        c.fillText("?", X(b), Y(r) + 45);
      }
    });
  }) }), 0, H / 2 + 0.1, 0, g).castShadow = false;
  const frame = [[W + 0.34, 0.2, 0, 0.1], [W + 0.34, 0.2, 0, H + 0.12]];
  for (const [a, b, x, y] of frame) mesh(box(a, b, 1, 0.07), cream, x, y, 0.32, g);
  for (const s of [-1, 1]) mesh(box(0.2, H + 0.2, 1, 0.07), cream, s * (W / 2 + 0.08), H / 2 + 0.1, 0.32, g);
  mesh(sweep([[-W / 2 - 0.1, H + 0.26, 0.4], [-W * 0.28, H + 0.34, 0.4], [0, H + 0.66, 0.4], [W * 0.28, H + 0.34, 0.4], [W / 2 + 0.1, H + 0.26, 0.4]], 0.09, { seg: 60, round: 12 }), cream, 0, 0, 0, g);
  mesh(ball(0.16), brass(), 0, H + 0.78, 0.4, g);
  const at = (i) => [-W / 2 + (236 + i % 4 * 232) / 1100 * W, H + 0.1 - (250 + (i / 4 | 0) * 262 + 122) / 1e3 * H, 0.42];
  for (let r = 0; r < 3; r++) {
    const y = at(r * 4)[1];
    mesh(box(W - 0.1, 0.09, 0.82, 0.03), w, 0, y - 0.05, 0.4, g);
    mesh(new T.CylinderGeometry(0.022, 0.022, W - 0.1, 10).rotateZ(1.571), brass(), 0, y + 0.14, 0.8, g);
  }
  const F = ACIDS.flatMap((_, a) => ALCS.map((__, b) => ester(a, b))), L = F.map(() => null);
  return { g, at, show(have) {
    have.forEach((i) => {
      if (!L[i]) {
        L[i] = makeFlacon(F[i][1], F[i][2], F[i][3]);
        L[i].g.scale.setScalar(0.66);
        L[i].g.position.set(...at(i));
        g.add(L[i].g);
      }
    });
    L.forEach((q, i) => {
      if (q) q.g.visible = have.includes(i);
    });
  }, tick(t) {
    L.forEach((q, i) => {
      if (q?.g.visible) q.top.rotation.y = 0.5 * Math.sin(t * 0.8 + i);
    });
  }, item: (i) => L[i] };
}
function makeBubble(parent) {
  const g = new T.Group();
  parent.add(g);
  const s = new T.Shape(), w = 1.02, h = 1.12, r = 0.42;
  s.moveTo(-w + r, -h);
  s.lineTo(-0.62, -h);
  s.lineTo(-0.3, -h - 0.46);
  s.lineTo(-0.1, -h);
  s.lineTo(w - r, -h);
  s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r);
  s.quadraticCurveTo(-w, -h, -w + r, -h);
  mesh(new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 14 }), flesh("#ffffff", { deep: "#d8e2ec", gloss: 0.4, sss: 0.2, glow: 0.12 }), 0, 0, -0.1, g);
  const cv = document.createElement("canvas");
  void cv;
  let cur = null;
  const items = {};
  g.traverse((o) => {
    o.userData.fit = false;
  });
  return { g, show(k) {
    if (cur) cur.visible = false;
    cur = items[k] ||= (() => {
      const q = makeSmell(k);
      q.scale.setScalar(0.62);
      q.position.set(0, 0.26, 0.42);
      g.add(q);
      return q;
    })();
    cur.visible = true;
  }, tick(t) {
    if (cur) cur.rotation.y = Math.sin(t * 0.9) * 0.5;
  } };
}
function makeKettlePot(parent) {
  const g = new T.Group();
  parent.add(g);
  mesh(squircle(1.55, 0.26, 1.25, 6, 50), flesh("#f4ede0", { deep: "#b9a58c", gloss: 1, sss: 0.3 }), 0, 0.26, 0, g);
  const ring = mesh(new T.TorusGeometry(1, 0.05, 10, 80).rotateX(1.571), new T.MeshBasicMaterial({ color: "#ff5a22", toneMapped: false }), 0, 0.545, 0, g);
  ring.castShadow = false;
  const p = new T.Group();
  p.position.y = 0.56;
  g.add(p);
  const cop = metal("#e08a58", { rough: 0.22 });
  mesh(spin([[0, 0], [1.1, 0], [1.26, 0.12], [1.36, 1.22], [1.46, 1.29], [1.36, 1.33], [1.27, 1.24], [1.18, 0.16], [0, 0.1]], 90), cop, 0, 0, 0, p);
  for (const s of [-1, 1]) mesh(sweep([[s * 1.32, 0.98, -0.28], [s * 1.74, 1.04, -0.2], [s * 1.74, 1.04, 0.2], [s * 1.32, 0.98, 0.28]], 0.065, { seg: 34, round: 12 }), brass(), 0, 0, 0, p);
  const U = { thick: { value: 0 }, time: { value: 0 }, spin: { value: 0 }, lum: LUM, soda: { value: 0 } }, m = mesh(new T.CircleGeometry(1, 80).rotateX(-1.571), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 p;uniform float thick,time,spin,soda;uniform vec3 lum;${FBM}void main(){float r=length(p),a=atan(p.y,p.x);float w=a+spin*(1.3-r)+r*3.;vec2 q=vec2(cos(w),sin(w))*r*2.4;float f=fb(q*1.6+fb(q*2.+time*.1)*1.4);float st=pow(1.-abs(fb(q*3.+f)-.5)*2.,4.);vec3 oil=mix(vec3(.90,.58,.06),vec3(1.,.80,.24),f),soap=mix(vec3(.96,.86,.70),vec3(1.,.97,.90),f);vec3 c=mix(oil,mix(oil,vec3(.98,.96,.88),st),soda);c=mix(c,soap,smoothstep(.15,.9,thick+(f-.5)*.3));float rid=sin(w*2.+r*16.)*thick;c*=.84+.20*rid;c+=(1.-thick)*pow(max(0.,1.-length(p-vec2(-.4,-.3))),6.)*.6;c*=1.-.35*smoothstep(.86,1.,r);gl_FragColor=vec4(c*lum,1.);${END}}` }), 0, 0.2, 0, p);
  m.castShadow = false;
  const sp = new T.Group();
  p.add(sp);
  mesh(sweep([[0.1, 0.3, 0], [0.45, 1.2, 0], [1.02, 2.65, 0]], 0.07, { seg: 24, round: 12 }), wood({ gloss: 0.6 }), 0, 0, 0, sp);
  mesh(lump(0.26, 0.36, 0.09), wood({ gloss: 0.6 }), 0.02, 0.16, 0, sp).rotation.z = -0.36;
  let lv = 0;
  return { g, p, U, spoon: sp, get lev() {
    return lv;
  }, level(y) {
    lv = y;
    m.visible = y > 0.12;
    const v = clamp(y, 0.12, 1.18);
    m.position.y = v;
    m.scale.setScalar(1.17 + 0.085 * v);
  }, tick(f, turn) {
    U.time.value += f;
    U.spin.value -= turn * f * 3;
  } };
}
function makeMould(parent) {
  const g = new T.Group();
  parent.add(g);
  mesh(box(2.5, 0.56, 1.5, 0.1), wood({ gloss: 0.5 }), 0, 0.28, 0, g);
  const w = mesh(box(2.2, 0.06, 1.2, 0.03), flesh("#8a5f36", { gloss: 0.2 }), 0, 0.545, 0, g);
  w.castShadow = false;
  const s = mesh(squircle(1.05, 0.16, 0.56, 6, 40), flesh("#fff1d2", { deep: "#d8b98c", gloss: 0.8, sss: 1.4 }), 0, 0.5, 0, g);
  return { g, fill(v) {
    s.visible = v > 0.02;
    s.scale.set(0.5 + 0.5 * Math.min(1, v * 2), Math.max(0.05, v), 0.5 + 0.5 * Math.min(1, v * 2));
  } };
}
function makeBar(parent) {
  const g = new T.Group();
  parent?.add(g);
  mesh(squircle(0.72, 0.24, 0.46, 5, 44), flesh("#ffcf86", { deep: "#c07a34", gloss: 1, sss: 1.5 }), 0, 0, 0, g);
  const l = mesh(new T.PlaneGeometry(1, 0.46).rotateX(-1.571), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: print(500, 230, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.textAlign = "center";
    c.textBaseline = "middle";
    write(c, "SOAP", w / 2, h / 2, 160, "#8a4a12", w - 20, 800);
  }) }), 0, 0.245, 0, g);
  l.castShadow = false;
  l.renderOrder = 7;
  return g;
}
function makeDirty(parent) {
  const g = new T.Group();
  parent.add(g);
  const R = 1.55, N = 64, d = new Uint8Array(N * N * 4).fill(0), t = new T.DataTexture(d, N, N);
  t.minFilter = t.magFilter = T.LinearFilter;
  const U = { m: { value: t }, lum: LUM, t: { value: 0 } }, pl = new T.Group();
  pl.position.set(0, 1.62, 0);
  pl.rotation.x = -0.3;
  g.add(pl);
  mesh(spin([[0, -0.1], [1, -0.1], [1.58, 0.1], [1.66, 0.16], [1.58, 0.17], [1.06, 0], [0, -0.02]], 90).rotateX(1.571), flesh("#f7fbff", { deep: "#b8c9d8", gloss: 1.5, sss: 0.3 }), 0, 0, 0, pl);
  mesh(new T.TorusGeometry(1.44, 0.035, 10, 90), flesh("#2f86d8", { gloss: 1 }), 0, 0, 0.135, pl);
  mesh(sweep([[-1, 0.05, 0.3], [-0.8, 0.1, -0.6], [0.8, 0.1, -0.6], [1, 0.05, 0.3]], 0.06, { seg: 30, round: 10 }), wood(), 0, 0, 0, g);
  for (const s of [-1, 1]) mesh(sweep([[s * 0.7, 0.06, 0.55], [s * 0.7, 0.55, 0.12], [s * 0.7, 1.6, -0.5]], 0.06, { seg: 20, round: 10 }), wood(), 0, 0, 0, g);
  const f = mesh(new T.CircleGeometry(1.34, 80), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;uniform sampler2D m;uniform vec3 lum;uniform float t;${FBM}void main(){float w=texture2D(m,u).r;vec2 p=u*2.-1.;float f=fb(p*2.6+4.),g=fb(p*6.+f*2.),a=smoothstep(.30,.52,f+.30-.22*length(p))*smoothstep(.62,.38,w+.25*(g-.5));vec3 c=mix(vec3(.62,.34,.05),vec3(.93,.68,.18),g);c+=pow(smoothstep(.45,.75,fb(p*5.+9.)),2.)*.35;float ed=smoothstep(.0,.5,a)*smoothstep(1.,.5,a);c*=1.-.25*ed;gl_FragColor=vec4(c*lum,a*.96);${END}}` }), 0, 0, 0.06, pl);
  f.castShadow = false;
  f.renderOrder = 5;
  let sum = 0;
  return { g, pl, R, reset() {
    d.fill(0);
    sum = 0;
    t.needsUpdate = true;
  }, wipe(x, y, r = 0.42, s = 0.5) {
    let n = 0, q = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = (i + 0.5) / N * 2 - 1, b = (j + 0.5) / N * 2 - 1;
      if (a * a + b * b > 1) continue;
      const k = Math.max(0, 1 - Math.hypot(a * 1.34 - x, b * 1.34 - y) / r), o = (j * N + i) * 4;
      if (k > 0) d[o] = Math.min(255, d[o] + 255 * k * s);
      n++;
      q += d[o] > 128;
    }
    t.needsUpdate = true;
    return sum = q / n;
  }, get clean() {
    return sum;
  }, shine() {
    d.fill(255);
    sum = 1;
    t.needsUpdate = true;
  }, at: (o, x, y, z = 0.3) => o.set(x, y, z).applyEuler(pl.rotation).add(pl.position).add(g.position) };
}
var LYE_C = "#7a3fc0";
var CA = "#4c5563";
var OX = "#e2362f";
var HY = "#f4f6fa";
var WB = "#49a8ff";
var zig = (n, x0, dx, y = 0, h = 0.16) => Array.from({ length: n }, (_, i) => [x0 + i * dx, y + (i % 2 ? h : -h), 0]);
var balls = (g, n) => crowd(n, ball(1, 24), inst({ gloss: 1.4 }), g);
var qc = (a, b, c, u) => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * c[1]];
var createPerfFilm = makeStory([
  (k) => {
    k.title("An acid meets an alcohol");
    const L = [0, 1].map((i) => {
      const g = k.add(new T.Group()), b = i ? makeBottle(ALCS[2], "alc") : makeBottle(ACIDS[0], "acid");
      g.add(b.g);
      b.g.position.set(0, -2.45, 0);
      b.g.scale.setScalar(1.15);
      return { g, b, c: balls(g, 12) };
    });
    k.tag(L[0].g, "Acid", "ends with O and OH", [0.75, 1], [0.1, 2.45], 0.5, ACIDS[0].cap);
    k.tag(L[1].g, "Alcohol", "begins with OH", [-1.45, 1], [0.1, 2.45], 1.3, ALCS[2].cap);
    return (u, t) => {
      L.forEach(({ g, b, c }, i) => {
        g.position.set(k.tall ? 0 : i ? 3.1 : -3.3, k.tall ? i ? -2.35 : 2.35 : -0.1, 0);
        g.scale.setScalar(k.tall ? 0.7 : 1);
        b.open(ease(clamp(u - 0.2, 0, 1)));
        const e = ease(clamp((u - 0.3 - i * 0.8) * 1.1, 0, 1)), y = 0.75 + 0.06 * Math.sin(t * 1.5 + i), put = (n, x, yy, z, r, col) => c.set(n, x * e, mix(-1, y + yy, e), z, r * Math.max(1e-3, e), col);
        if (!i) {
          put(0, -1.15, -0.14, 0, 0.36, CA);
          put(1, -0.55, 0.14, 0, 0.36, CA);
          put(2, -0.3, 0.72, 0, 0.34, OX);
          put(3, 0.1, -0.12, 0, 0.34, OX);
          put(4, 0.5, 0.1, 0.1, 0.21, HY);
          [[-1.45, 0.16], [-1.4, -0.42], [-1.05, -0.52]].forEach(([p, q], j) => put(5 + j, p, q, 0.16, 0.2, HY));
          for (let j = 8; j < 12; j++) c.off(j);
        } else {
          put(0, -1.35, 0.1, 0, 0.34, OX);
          put(1, -1.7, 0.32, 0.1, 0.21, HY);
          zig(5, -0.8, 0.54).forEach(([p, q], j) => put(2 + j, p, q, 0, 0.36, CA));
          for (let j = 7; j < 12; j++) c.off(j);
        }
        c.done();
      });
    };
  },
  (k) => {
    k.title("Water is left over");
    const g = k.add(new T.Group()), c = balls(g, 16), h = halo("#ffe07a", 3.4, 0.9, 4);
    g.add(h);
    k.tag(g, "Ester", "one oxygen holds both", () => [0, 0.45], [2.6, 1.85], 3.4, "#e0b400");
    k.tag(g, "Water", "O and two H", () => [1.55, -1.55], [3.5, -2.1], 4.2, WB, { tallTo: [1.2, -3.2] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.56 : 1.12);
      g.position.y = 0.1;
      const e = ease(clamp((u - 0.6) / 1.8, 0, 1)), w = ease(clamp((u - 2.5) / 1.6, 0, 1)), ax = mix(-1.7, -0.35, e), bx = mix(1.9, 0.1, e), y = 0.15 + 0.04 * Math.sin(t * 1.4);
      c.set(0, ax - 1.15, y - 0.14, 0, 0.36, CA);
      c.set(1, ax - 0.55, y + 0.14, 0, 0.36, CA);
      c.set(2, ax - 0.3, y + 0.74, 0, 0.34, OX);
      c.set(3, bx - 0.05, y - 0.04, 0, 0.34, OX);
      zig(5, bx + 0.52, 0.54).forEach(([p, q], j) => c.set(4 + j, p, y + q, 0, 0.36, CA));
      const ox = ax + 0.1, hx = bx - 0.42, W = [mix(ox, 1.55, w), mix(y - 0.2, -1.75, w)];
      c.set(9, W[0], W[1], 0.1, 0.34, blend(OX, WB, w * 0.35));
      c.set(10, mix(ox + 0.42, W[0] + 0.3, w), mix(y, W[1] + 0.26, w), 0.2, 0.21, HY);
      c.set(11, mix(hx, W[0] - 0.3, w), mix(y + 0.22, W[1] + 0.26, w), 0.2, 0.21, HY);
      for (let j = 12; j < 16; j++) c.off(j);
      c.done();
      h.position.set(-0.05, 0.2, -0.5);
      h.power(Math.exp(-(((u - 2.7) / 0.8) ** 2)));
    };
  },
  (k) => {
    k.title("A longer chain, another smell");
    const L = [["glue", 1, "Glue", "#ffcf4a"], ["banana", 5, "Banana", "#ffe11f"], ["orange", 8, "Oranges", "#ff8a1c"]].map(([s, n, w, col], i) => {
      const g = k.add(new T.Group()), m = makeSmell(s);
      g.add(m);
      m.position.set(0, 0.75, 0);
      k.note(g, w, 0, -2, 0.5 + i * 0.8, 0.86, i === 1 ? "#c79a00" : col);
      return { g, m, n, col, c: balls(g, n + 3) };
    });
    return (u, t) => L.forEach(({ g, m, n, col, c }, i) => {
      g.position.set(k.tall ? 0 : (i - 1) * 4.35, k.tall ? 2.65 - i * 2.8 : 0.2, 0);
      g.scale.setScalar(k.tall ? 0.56 : 1);
      const e = clamp((u - 0.4 - i * 0.8) * 1.6, 0, 1), s = e <= 0 ? 1e-3 : 1 - Math.cos(e * 7.5) * Math.exp(-e * 4.6);
      m.scale.setScalar(Math.max(1e-3, s) * 1.25);
      m.rotation.y = Math.sin(t * 0.8 + i) * 0.5;
      const N = n + 3, d = 0.37;
      for (let j = 0; j < N; j++) {
        const q = ease(clamp((u - 0.2 - i * 0.8 - j * 0.06) * 3, 0, 1));
        c.set(j, (j - (N - 1) / 2) * d, -0.95 + (j % 2 ? 0.1 : -0.1) + 0.03 * Math.sin(t * 2 + j), 0.2, 0.235 * Math.max(1e-3, q), j < 2 ? "#8b95a5" : j === 2 ? OX : blend(col, "#7a4a10", 0.12));
      }
      c.done();
    });
  },
  (k) => {
    k.title("Why you can smell it");
    const g = k.add(new T.Group()), f = makeFlacon("banana", "#ffe11f", "#fff08a"), b = makeWitness("bear"), w = makeWaft(g), c = balls(g, 26);
    g.add(f.g, b.g);
    f.fill(1);
    f.top.visible = false;
    w.colour("#ffe11f", "#fff3a8");
    k.tag(g, "Ester", "small and light: it flies", [-1.35, 0.75], [-3.5, 1.7], 1, "#e0b400", { tallTo: [-0.6, 3.6] });
    return (u, t, dt) => {
      g.scale.setScalar(k.tall ? 0.62 : 1.05);
      g.position.y = k.tall ? 0 : -0.1;
      f.g.position.set(-3.1, -2.1, 0);
      f.g.scale.setScalar(1.9);
      b.g.position.set(2.7, -2.3, 0.2);
      b.g.scale.setScalar(1.35);
      b.g.rotation.y = -0.5;
      b.tick(Math.min(0.05, dt || 0.016), t);
      b.feel(u > 3 ? "happy" : "");
      const A = [-3.1, -0.05, 0.3], B = [2, 0.55, 1.1], M = [-0.6, 3, 0.6];
      w.show(A, B, { k: clamp(u - 0.3, 0, 0.8), front: u * 0.45, t, lift: 1.35, w: 0.5 });
      for (let i = 0; i < 26; i++) {
        const p = (t * 0.16 + rn(i)) % 1, [x, y] = qc(A, M, B, p), on = clamp((u * 0.45 - p) * 6, 0, 1) * Math.sin(Math.PI * Math.min(1, p * 1.05));
        c.set(i, x + (rn(i + 5) - 0.5) * 0.9 * p, y + (rn(i + 9) - 0.5) * 0.9 * p + 0.05 * Math.sin(t * 3 + i), 0.8 + rn(i + 2) * 0.5, 0.105 * Math.max(1e-3, on), i % 3 ? "#ffd21f" : "#f0b400");
      }
      c.done();
    };
  },
  (k) => {
    k.title("Lye cuts fat into soap");
    const g = k.add(new T.Group()), n = 9, c = balls(g, 3 + 3 * (n + 1) + 3);
    k.tag(g, "Fat", "one head, three long tails", [-2.9, 1.15], [-3.7, 2.15], 0.4, "#d99a00", { tallTo: [-1.2, 3.9] });
    k.tag(g, "Lye", "cuts", () => [-2.1, 0], [-3.4, -2.3], 1.4, LYE_C, { tallTo: [-1.6, -3.6] });
    k.tag(g, "Soap", "a tail with a head that likes water", [1.7, -1.25], [2.3, -2.4], 4, WB, { tallTo: [0.6, -4.4] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.52 : 1.08);
      g.position.y = k.tall ? 0 : 0.1;
      for (let j = 0; j < 3; j++) {
        c.set(j, -3.1, 0.95 - j * 0.95, 0, 0.4, "#8b95a5");
        const cut = clamp((u - 1.6 - j * 0.8) / 0.5, 0, 1), go = ease(clamp((u - 2 - j * 0.8) / 1.2, 0, 1)), y = 0.95 - j * 0.95, dx = go * 1.15, dy = go * (j - 1) * -0.18 + 0.05 * go * Math.sin(t * 1.5 + j), at = 3 + j * (n + 1);
        c.set(at, -2.35 + dx, y + dy, 0, 0.33 + 0.05 * go, blend(OX, WB, go));
        for (let i = 0; i < n; i++) c.set(at + 1 + i, -1.8 + i * 0.52 + dx, y + dy + (i % 2 ? 0.12 : -0.12) + 0.05 * go * Math.sin(t * 2 + i * 0.7 + j), 0, 0.285, "#ffc93a");
        const q = 3 + 3 * (n + 1) + j, near = ease(clamp((u - 0.8 - j * 0.8) / 0.8, 0, 1));
        c.set(q, mix(-4.6, -2.72, near), mix(y - 1.8 + j, y - 0.02, near), 0.45, 0.25, LYE_C);
        void cut;
      }
      c.done();
    };
  },
  (k) => {
    k.title("Soap carries the dirt away");
    const g = k.add(new T.Group()), n = 34, dr = mesh(lump(1.05, 1, 1, (x, y, z) => {
      const q = 1 + 0.03 * Math.sin(x * 5 + y * 4);
      return [x * q, y * q, z * q];
    }, 48), flesh("#e2981a", { deep: "#9a5a06", gloss: 1.3, sss: 1.5 }), 0, 0, 0, g), hd = balls(g, n), tl = balls(g, n * 3), pl = mesh(spin([[0, 0], [2.6, 0], [3.2, 0.16], [3.3, 0.26], [3.2, 0.28], [2.6, 0.12], [0, 0.1]], 90), flesh("#f7fbff", { deep: "#a9bccd", gloss: 1.4, sss: 0.3 }), 0, -2.55, -0.2, k.root);
    k.tag(g, "Grease", "does not mix with water", [0.3, 0.2], [-3.6, 1.7], 0.4, "#c98010", { tallTo: [-1.6, 3.1] });
    k.tag(g, "Soap", "tail in the grease, head in the water", [1.45, 0.75], [3.5, 1.9], 1.6, WB, { tallTo: [1.2, 4] });
    return (u, t) => {
      const up = ease(clamp((u - 3.6) / 2.4, 0, 1));
      g.position.set(0, mix(-1.35, 0.15, up) + (k.tall ? -0.2 : 0), 0);
      g.scale.setScalar(k.tall ? 0.72 : 1);
      pl.scale.setScalar(k.tall ? 0.75 : 1);
      dr.scale.set(mix(1.25, 1, up), mix(0.8, 1, up), mix(1.25, 1, up));
      g.rotation.z = 0.12 * Math.sin(t * 0.8) * up;
      for (let i = 0; i < n; i++) {
        const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996 + 0.25 * Math.sin(t * 0.5), e = ease(clamp((u - 1 - i % 9 * 0.22) / 1.1, 0, 1)), dx = Math.cos(a) * r, dz = Math.sin(a) * r, D = mix(3.6, 1.62, e), on = Math.max(1e-3, clamp(e * 3, 0, 1)) * (dz > -0.55 ? 1 : 0.8), sx = mix(1.2, 1, up);
        hd.set(i, dx * D * sx, y * D * mix(0.9, 1, up), dz * D, 0.2 * on, WB);
        for (let j = 0; j < 3; j++) {
          const q = D - 0.27 - j * 0.2;
          tl.set(i * 3 + j, dx * q * sx, y * q * mix(0.9, 1, up), dz * q, 0.105 * on, "#ffd45a");
        }
      }
      hd.done();
      tl.done();
    };
  }
]);

// app/labs/perf-lab.js
import { ACIDS as ACIDS2, ALCS as ALCS2, HELPER, FAT, LYE, SMELLS, ester as ester2, mass } from "./perf-chem.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>An acid and an alcohol join, water is left over, and the new substance, an ester, often smells of fruit.</p></div>
<div><h3>How the rounds work</h3><p><b>The first perfume:</b> smell two bottles, pour both into the flask, add three drops of the helper, warm and swirl. The new perfume goes on the shelf.</p><p><b>The perfume shop:</b> a customer wants a smell. Three acids and four alcohols give twelve perfumes. After a wrong mix the customer says which half was right. The shelf remembers what the class has found: rows are acids, columns are alcohols.</p><p><b>Soap:</b> fat is an ester, too. Lye takes it apart: soap and glycerol. At the end the soap washes a greasy plate.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Stay in one row.</b> Same acid, longer and longer alcohol. How does the smell change?</li><li><b>Guess the name.</b> Methanol and butter acid give methyl butyrate. How do you name the others?</li><li><b>Go backwards.</b> Which two would you take for pineapple?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does warm perfume smell stronger?</li><li>Is a banana smell from the laboratory different from the one in a banana? (The molecule is the same, but a real banana has many more.)</li><li>Why does soap make bubbles and fat does not?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Methanol is poisonous, sulfuric acid burns: only small amounts, only the teacher adds the acid. Warm in a water bath, never over a flame. Smell by waving the air towards you. Lye burns the skin and the eyes: goggles and gloves, and let the soap rest for four weeks before anyone uses it.</p></div>
<div><h3>Where it fits</h3><p>Grades 10 to 12: carboxylic acids, esters, fats and soap (NGSS HS-PS1-2 and HS-PS1-6, AP Chemistry 4.2 and 7). In Georgia: the national exam, carboxylic acids, esters and fats.</p></div>
<div><h3>What is real and what is simplified</h3><p>The smells are those described for these esters. Some smell a little different to everybody. The reaction needs a few drops of sulfuric acid and about ten minutes of warmth, and never uses up everything. Here it takes seconds. The real liquids are almost all clear like water: the colours only help to tell them apart, and the balls in the flask stand for molecules far too small to see. Willow acid is salicylic acid, butter acid is butyric acid. For sun cream a close relative of the last ester is used.</p></div>`;
var LEARNED = ["Acid and alcohol give an ester and water.", "Many fruit smells are esters.", "Fat and lye give soap and glycerol."];
var ASK = [
  { q: "An acid and an alcohol become an ester. What else is made?", right: "Water", wrong: ["Hydrogen gas", "Table salt"], why: "OH from the acid and H from the alcohol go away together. That is water." },
  { q: "Banana ester comes from vinegar acid and pentanol. Is it still sour?", right: "No, it is a new substance", wrong: ["Yes, just as sour as before", "Yes, but only half as sour"], why: "The part that makes an acid sour was used up in the reaction." },
  { q: "Why does soap remove grease?", right: "One end likes fat, one likes water", wrong: ["It is stickier than all the fat", "It burns the fat with a small flame"], why: "The long tail goes into the grease, the head stays in the water. So the water can carry the grease away." }
];
var FRUIT = [2, 3, 4, 5, 6, 8, 10];
var EMPTY = -1.02;
var L1 = -0.26;
var L2 = 0.26;
var OK = "#178a45";
var NO = "#b3362a";
var BAD = { a0: ["pickle", "#b9d65a", "#e6f2a8"], b2: ["sock", "#a7a25a", "#dcd8a4"] };
var FS = 0.94;
var FLU = 2.02;
var FLY = 3.3;
var wk_ = 0;
var mixc = (() => {
  const a = new T2.Color(), b = new T2.Color();
  return (p, q, k) => a.set(p).lerp(b.set(q), clamp2(k, 0, 1)).getStyle();
})();
var perf_lab_default = kitLab({
  id: "perf",
  sunny: true,
  title: "Fruit perfume",
  blurb: "Two bad smells go in, a banana comes out. Collect all twelve!",
  topic: "Acids, esters and soap",
  steps: 7,
  notes,
  learned: LEARNED,
  film: { create: createPerfFilm, at: [7, 15, 22, 29, 37], end: 45, captions: [[0, "On the left an organic acid, on the right an alcohol. Look at the red oxygen atoms."], [7, "They join. OH and H leave together as water, and one oxygen holds both parts. That is an ester."], [15, "Change the length of the chain, and the smell changes: glue, banana, orange."], [22, "Esters are small and hold on to each other only weakly. So they fly off easily, right into your nose."], [29, "Fat is an ester with three long tails. Lye cuts them off. Each tail is now a piece of soap."], [37, "One end of soap likes fat, the other likes water. Together they carry the dirt away."]] },
  build(c) {
    const { S, elephant } = c, H = c.hands, K = makeSet(c, ["still", "shelf", "shop", "soap"], { shift: -0.2, bounds: [11.8, 4.9, 2.45], small: 0.8 }), { G } = K, X = playSet(c, K), { rg, pop } = X, all = K.B, A0 = V2(), A1 = V2(), W0 = V2(), R0 = V2();
    const st = makeStill(G.still), cab = makeCabinet(G.shelf), waft = makeWaft(all), jet = makeJet(all), drips = makeDrips(all, 8), fan = makeFan(all), bub = makeBubble(G.shop), cards = [0, 1].map(() => {
      const q = makeCard(2, 0.46);
      all.add(q.g);
      q.g.visible = false;
      return q;
    }), folk = FOLK.map((k) => {
      const w = makeWitness2(k);
      w.g.visible = false;
      G.shop.add(w.g);
      return w;
    });
    const pot = makeKettlePot(G.soap), mould = makeMould(G.soap), bar = makeBar(G.soap), dish = makeDirty(G.soap), foam = crowd2(70, new T2.SphereGeometry(1, 16, 12), flesh2("#fff", { inst: true, gloss: 1.4, sss: 0.4, glow: 0.12 }), G.soap), FO = Array.from({ length: 70 }, () => ({ l: 0 }));
    const bot = {}, add = (k, m, kind) => {
      m.g.userData.hit && void 0;
      all.add(m.g);
      const g = new T2.Group();
      g.userData = { mouth: 1.35, hit: [0.6, 1.9] };
      H.add(k, g, { kind: "drop", name: m.F?.name || kind });
      return bot[k] = Object.assign(m, { at: V2(), rz: 0, op: 0, vol: 1 });
    };
    ACIDS2.forEach((a2, i) => add("a" + i, makeBottle(a2, "acid")));
    ALCS2.forEach((a2, i) => add("b" + i, makeBottle(a2, "alc")));
    add("cat", makeBottle(HELPER, "acid"));
    add("fat", makeBottle(FAT, "acid"));
    add("lye", makeBottle(LYE, "alc"));
    const fl = { g: new T2.Group(), at: V2(), cur: null, fill: 0, k: 0 };
    all.add(fl.g);
    {
      const g = new T2.Group();
      g.userData = { mouth: 1.2, hit: [0.6, 1.9] };
      H.add("fl", g, { kind: "drop", name: "Your perfume" });
    }
    const smell = {}, model = (k) => smell[k] ||= (() => {
      const m = makeSmell(k);
      m.visible = false;
      all.add(m);
      return m;
    })(), flac = {}, setFl = (i) => {
      const e = ester2(i / 4 | 0, i % 4);
      if (fl.cur) fl.cur.g.visible = false;
      fl.cur = flac[i] ||= (() => {
        const f = makeFlacon(e[1], e[2], e[3]);
        fl.g.add(f.g);
        return f;
      })();
      fl.cur.g.visible = true;
    };
    let N = false, a = -1, b = -1, act = null, lev = EMPTY, amt = [0, 0], mk = 0, sa = 0, spin2 = 0, vel = 0, hot = 0, heat = 0, tries = 0, order = -1, who = 0, out = [], have = store.get("perf-set", []), bag = [], line = [], asks = 0, fx = 0, fanX = 0, fv = 0, dn = 0, got = {}, thick = 0, stir = 0, plv = 0.1, mlv = 0, tilt = 0, rest = 0, wp = [0, 0], was = null, wk = 0, sniff = 0, hero = null, hk = 0, smelt = {}, isNew = false;
    if (!Array.isArray(have)) have = [];
    have = have.filter((v) => v >= 0 && v < 12);
    const soapy = () => S.mode === "soap", first = () => S.mode === "first", idx = () => a * 4 + b, cur = () => ester2(a, b), save = () => {
      store.set("perf-set", have);
      cab.show(have);
    };
    const P = { still: [0.35, 0, -0.15], cab: [-4.05, 0, -1.35], sn: [2.72, 0, 1.75], nose: [4.05, 1.62, 0.9], cust: [3.45, 0, -0.95], fl: [2.95, 0, 2.15], pot: [-2.1, 0, 0], mould: [1.35, 0, 1], dish: [1.45, 0, 0.3] }, HM = {}, SS = 1, neck = () => [P.still[0], P.still[1] + 3.56 * SS, P.still[2]], BS = () => soapy() || first() ? N ? 1 : 1.1 : N ? 0.8 : 0.92;
    const clean = () => {
      a = b = -1;
      act = null;
      lev = EMPTY;
      amt = [0, 0];
      mk = spin2 = vel = 0;
      hero = null;
      hk = 0;
      dn = 0;
      was = null;
      fl.k = 0;
      fl.fill = 0;
      st.brew.set("#e8f3d8", 0.55);
      st.brew.U.cloud.value = 0.1;
      waft.off();
      jet.hide();
      drips.clear();
      cards.forEach((q) => {
        q.g.visible = false;
      });
      for (const k in bot) {
        bot[k].vol = 1;
      }
      for (const k in smell) smell[k].visible = false;
    };
    const set = () => {
      const s = soapy();
      G.still.visible = G.shelf.visible = !s;
      G.soap.visible = s;
      G.shop.visible = S.mode === "order";
      const on = s ? ["fat", "lye"] : first() ? ["a0", "b2", "cat"] : [...ACIDS2.map((q, i) => "a" + i), ...ALCS2.map((q, i) => "b" + i)];
      for (const k in bot) {
        bot[k].on = on.includes(k);
        bot[k].g.visible = bot[k].on;
      }
      cab.show(have);
    };
    const wanted = () => ester2(order / 4 | 0, order % 4), busyP = () => ["pour", "drop", "swirl", "waft", "bloom", "fan", "ugh", "react", "greet", "stir", "cast", "rest", "wash"].includes(S.phase);
    const lip = () => {
      const s = act && soapy() ? [P.pot[0], P.pot[1] + 2.15, P.pot[2] + 0.1] : neck(), right = act && act[0] === "b" || act === "lye";
      return { x: s[0] + (right ? 0.16 : -0.16) * (soapy() ? 2.4 : 1), y: s[1] + 0.34, z: s[2] + 0.06, d: right ? 1 : -1 };
    }, foot = (k, o = R0) => {
      const l = lip(), t = mix2(0.3, 2.02, k), h = (bot[act]?.H || 1.5) * BS();
      return o.set(l.x + Math.sin(t) * h * l.d, l.y - Math.cos(t) * h, l.z);
    }, grip = (k) => {
      const l = lip(), f = foot(k);
      return [f.x + (l.x - f.x) * 0.12 + l.d * 0.3, f.y + (l.y - f.y) * 0.12];
    };
    const pourTo = (k) => {
      act = k;
      mk = 0;
      c.sound.pop(420, 0.09, 1.4);
      if (soapy()) {
        c.go("pour");
        return;
      }
      if (k === "cat") {
        dn = 0;
        c.go("drop");
        return;
      }
      if (k[0] === "a") {
        a = +k[1];
        if (b < 0) st.brew.set(ACIDS2[a].hex, 0.78);
      } else {
        b = +k[1];
        if (a < 0) st.brew.set(ALCS2[b].hex, 0.78);
      }
      if (a >= 0 && b >= 0) {
        const B = st.brew.U;
        B.at.value.set(0, 1, 0);
        B.c1.value.set(mixc(ACIDS2[a].hex, ALCS2[b].hex, 0.5));
        B.k.value = 0.01;
      }
      c.go("pour");
    };
    const doneMix = () => {
      const k = act;
      act = null;
      void k;
      if (a < 0 || b < 0) {
        c.go("mix");
        return;
      }
      st.brew.set(mixc(ACIDS2[a].hex, ALCS2[b].hex, 0.5), 0.8);
      c.go(first() ? "help" : "swirl");
      mk = 0;
    };
    const nose = () => K.target(P.nose[0] - 0.9, 1.7, { r: 1.5, z: P.sn[2] * K.sc, label: "the elephant", o: "nose" }), intoFlask = () => K.target(P.still[0], neck()[1] - 0.3, { r: 1.5, z: P.still[2] * K.sc, label: "the flask", o: "flask" }), intoPot = () => K.target(P.pot[0], 2.1, { r: 1.7, z: 0, label: "the pot", o: "pot" }), slot = () => {
      const q = cab.at(idx()), s = cab.g.scale.x;
      return K.target(P.cab[0] + q[0] * s, P.cab[1] + q[1] * s + 0.9, { r: 1.1, z: (P.cab[2] + q[2] * s) * K.sc, label: "the shelf", o: "shelf", bottom: () => (P.cab[1] + q[1] * s) * K.sc });
    }, hand = () => K.target(P.cust[0], 1.75, { r: 1.3, z: P.cust[2] * K.sc, label: "the customer", o: "hand" });
    const need = () => first() ? ["a0", "b2"] : ["a" + (order / 4 | 0), "b" + order % 4], air = (x, y, t = 1) => {
      fanX = x;
      fv = Math.min(1, fv + 0.1);
      void y;
      void t;
    };
    return {
      first: "first",
      views: (m) => m,
      modes: {
        first() {
          K.show("still");
          clean();
          smelt = {};
          tries = 0;
          order = -1;
          out = [];
          set();
          c.go("smell");
        },
        order() {
          K.show("still");
          clean();
          tries = 0;
          out = [];
          if (!bag.length) bag = shuffle(FRUIT);
          const fresh = bag.filter((v) => !have.includes(v));
          order = fresh.length ? fresh[0] : bag[0];
          bag = bag.filter((v) => v !== order);
          if (!line.length) line = shuffle([0, 1, 2, 3]);
          who = line.pop();
          folk.forEach((w, i) => {
            w.g.visible = i === who;
            w.feel("");
          });
          bub.show(wanted()[1]);
          set();
          c.go("greet");
        },
        soap() {
          K.show("soap");
          clean();
          got = {};
          thick = stir = mlv = tilt = rest = wk = 0;
          plv = 0.1;
          pot.U.soda.value = pot.U.thick.value = 0;
          dish.reset();
          FO.forEach((q) => {
            q.l = 0;
          });
          set();
          c.go("guess");
        }
      },
      phases: {
        smell: { step: 1, items: () => [smelt.a0 ? "b2" : "a0"], next: () => ({ key: smelt.a0 ? "b2" : "a0", to: nose() }), hint: () => smelt.a0 ? "Now the pentanol. Hold it to the elephant’s nose." : "Take the vinegar acid and hold it to the elephant’s nose.", stuck: "Drag the bottle to the elephant." },
        fan: { step: 1, hint: () => mk < 0.1 ? "Never sniff at a bottle! Wave the fan to and fro." : "The smell is on its way …", hand: { kind: "rub", name: "Wave the fan", at: () => [P.sn[0] - 0.55, 2.25], z: 2.3, hit: 1.1, span: 0.9, len: 5.5, move: (k, sp, x) => {
          if (S.phase !== "fan") return;
          mk = k;
          air(c.hand()?.held ? x : 0.5 * Math.sin(k * 26));
        }, run: () => {
          mk = 1;
          c.go("ugh");
        } }, buttons: [["Wave the fan", () => c.hand().auto(), true]], stuck: "Hold the fan and move it to and fro." },
        ugh: { step: 1, quiet: true, hint: () => act === "a0" ? "Ugh, sour! Like pickles." : "Phew! Like old socks!" },
        bet: { step: 2, hint: "Sour pickles and old socks. What will they smell of together?", buttons: [["Even worse", c.bet("right", 0, "mix")], ["Banana", c.bet("right", 1, "mix")], ["Nothing", c.bet("right", 0, "mix")]] },
        mix: { step: 3, items: () => first() ? ["a0", "b2"] : [...ACIDS2.map((q, i) => "a" + i), ...ALCS2.map((q, i) => "b" + i)], next: (more) => {
          const [x, y] = need();
          if (!first() && !more) return null;
          return { key: a < 0 ? x : y, to: intoFlask() };
        }, hint: () => first() ? a < 0 && b < 0 ? "Now mix them! Take a bottle to the flask." : "And now the other one." : a < 0 && b < 0 ? "Which two make it? Take one acid and one alcohol." : a < 0 ? "Now a round bottle: an acid." : "Now a square bottle: an alcohol.", stuck: "Drag a bottle to the flask." },
        pour: { step: 3, hint: () => soapy() ? tilt > 0.5 ? "It flows! Go on …" : "Lift the bottle and pour." : mk < 0.3 ? "Lift the bottle until it flows. Fill the flask up to the red line." : "It flows! Up to the red line …", hand: { kind: "pull", name: "Lift the bottle and pour", a: () => grip(0), b: () => grip(1), z: 1.4, hit: 0.95, size: 0.84, need: 9, drag: 1.3, move: (k) => {
          if (S.phase !== "pour") return;
          mk = k;
        } }, buttons: [["Pour", () => c.hand().auto(), true]], stuck: "Pull the round handle up." },
        help: { step: 4, items: ["cat"], next: () => ({ key: "cat", to: intoFlask() }), hint: "They need a helper: sulfuric acid. Only the teacher may do this in real life!", stuck: "Drag the red bottle to the flask." },
        drop: { step: 4, hint: () => dn < 1 ? "Hold the bottle. Three drops are enough." : `${dn} of 3 drops`, hand: { kind: "hold", name: "Hold for three drops", at: () => {
          const l = lip();
          return [l.x - 0.62, l.y + 0.1];
        }, z: 1.5, hit: 1, r: 0.6, secs: 2.6, fall: false, move: (k, h) => {
          if (S.phase !== "drop") return;
          mk = k;
          tilt = h ? 1 : 0.4;
        }, run: () => {
          mk = 1;
        } }, buttons: [["Three drops", () => c.hand().auto(), true]], stuck: "Press on the ring and hold it." },
        swirl: { step: 5, hint: () => mk < 0.06 ? "Swirl the flask in the hot water. Round and round!" : mk < 0.5 ? "Look: the pairs hold hands, and a drop of water is left over." : mk < 0.95 ? "More and more pairs! Go on." : "All together!", hand: { kind: "stir", name: "Swirl the flask", at: () => [P.still[0], P.still[1] + FLY], z: 1.2, r: 0.88, flat: 0.45, turns: 5, hit: 1.5, move: (k, sp, an) => {
          if (S.phase !== "swirl") return;
          mk = k;
          sa = an;
          vel = Math.min(1, vel + 0.07);
        }, run: () => {
          mk = 1;
          c.go(first() ? "waft" : "bloom");
        } }, buttons: [["Swirl", () => c.hand().auto(), true]], stuck: "Hold the flask and go round and round." },
        waft: { step: 6, enter() {
          mk = 0;
        }, hint: () => mk < 0.1 ? "What does it smell of now? Wave it to the elephant!" : "Here it comes …", hand: { kind: "rub", name: "Wave the fan", at: () => [P.still[0] - 0.9, neck()[1] + 0.55], z: 1.2, hit: 1.2, span: 0.9, len: 6, move: (k, sp, x) => {
          if (S.phase !== "waft") return;
          mk = k;
          air(c.hand()?.held ? x : 0.5 * Math.sin(k * 26));
        }, run: () => {
          mk = 1;
          c.go("bloom");
        } }, buttons: [["Wave the fan", () => c.hand().auto(), true]], stuck: "Hold the fan and move it to and fro." },
        bloom: { step: 6, quiet: true, enter() {
          hero = model(cur()[1]);
          hk = 0;
          const e = cur();
          waft.colour(e[2], e[3]);
          setFl(idx());
          fl.fill = 0;
          fl.k = 0;
          fl.at.set(...P.fl);
          isNew = !have.includes(idx());
        }, hint: () => S.t < 0.8 ? "What could it be?" : `${cur()[0]}!` },
        shelf: { step: 7, items: ["fl"], next: () => ({ key: "fl", to: slot() }), hint: "Your first perfume! Put it in its place on the shelf.", stuck: "Drag the little bottle to the shelf." },
        placed: { step: 7, quiet: true, hint: "There it stands. Eleven more to find!" },
        greet: { quiet: true, hint: () => `The ${CALL[FOLK[who]].toLowerCase()} would like a perfume.` },
        give: { items: ["fl"], next: () => ({ key: "fl", to: hand() }), hint: () => `${cur()[0]}! Give it to the ${CALL[FOLK[who]].toLowerCase()}.`, stuck: "Drag the little bottle to the customer." },
        react: { quiet: true, hint: () => idx() === order ? "That is it! Thank you!" : "Not this one. But look: one more for our shelf." },
        guess: { hint: "Warm fat and lye. What do we get when we stir long enough?", buttons: [["Butter", c.bet("right", 0, "load")], ["Soap", c.bet("right", 1, "load")], ["Perfume", c.bet("right", 0, "load")]] },
        load: { items: () => ["fat", "lye"].filter((k) => !got[k]), next: () => ({ key: got.fat ? "lye" : "fat", to: intoPot() }), hint: () => got.fat ? "Now the lye. Careful, it bites!" : "First the warm fat.", stuck: "Drag the bottle to the pot." },
        stir: { hint: () => thick < 0.35 ? "Stir! It looks like salad dressing." : thick < 0.75 ? "It gets thicker. Go on!" : "Like pudding! Nearly there.", hand: { kind: "stir", name: "Stir round and round", at: () => [P.pot[0], P.pot[1] + 2], z: 1.5, r: 1, flat: 0.42, turns: 6, hit: 1.3, move: (k, sp, an) => {
          if (S.phase !== "stir") return;
          thick = k;
          sa = an;
          vel = Math.min(1, vel + 0.07);
        }, run: () => {
          thick = 1;
          c.go("cast");
          mk = 0;
        } }, buttons: [["Stir", () => c.hand().auto(), true]], stuck: "Go round and round with the spoon." },
        cast: { hint: () => mlv < 0.05 ? "Thick as pudding! Tip the pot and fill the mould." : "Fill it up …", hand: { kind: "pull", name: "Tip the pot", a: () => [P.pot[0] - 1.75, 1.35], b: () => [P.pot[0] - 0.9, 3.5], z: 1.5, hit: 0.9, size: 0.84, need: 9, drag: 1.6, move: (k) => {
          if (S.phase !== "cast") return;
          mk = k;
        } }, buttons: [["Fill the mould", () => c.hand().auto(), true]], stuck: "Pull the round handle up." },
        rest: { quiet: true, hint: () => wk < 1 ? "Now it has to rest …" : wk < 4 ? wk === 1 ? "1 week …" : `${wk} weeks …` : "Four weeks! The soap is ready." },
        wash: { hint: () => dish.clean < 0.05 ? "Does it work? Rub the soap over the greasy plate!" : dish.clean < 0.85 ? "The grease goes into the foam. Rub everywhere!" : "Clean!", hand: { kind: "rub", name: "Rub with the soap", when: () => !S.cl, at: () => [P.dish[0], P.dish[1] + 1.62], z: 2, hit: 1.75, span: 1.5, len: 60, move: (k, sp, x, y) => {
          if (S.phase !== "wash") return;
          mk = k;
          const h = c.hand();
          wp = h?.held ? [x, y] : [1.05 * Math.sin(k * 90), 1.15 * Math.cos(k * 17)];
          scrub();
        }, run: () => {
          mk = 1;
        }, again: true }, buttons: [["Wash the plate", () => c.hand().auto(), true]], stuck: "Hold the soap and rub over the plate." }
      },
      targets: (i) => i.key === "fl" ? [S.phase === "give" ? hand() : slot()] : soapy() ? [intoPot()] : S.phase === "smell" ? [nose()] : [intoFlask()],
      bestTarget: (i) => i.key === "fl" ? S.phase === "give" ? hand() : slot() : soapy() ? intoPot() : S.phase === "smell" ? nose() : intoFlask(),
      refuse(i) {
        const k = i.key;
        if (soapy() && k === "lye" && !got.fat) return "First the fat.";
        if (S.phase === "mix") {
          if (k[0] === "a" && a >= 0) return "There is an acid in it already. Now an alcohol.";
          if (k[0] === "b" && b >= 0) return "There is an alcohol in it already. Now an acid.";
          if (out.includes(k)) return "We tried this one. It was not right.";
        }
        return "";
      },
      onDrop(i) {
        c.note("");
        const k = i.key;
        if (S.phase === "smell") {
          act = k;
          mk = 0;
          waft.colour(BAD[k][1], BAD[k][2]);
          c.go("fan");
        } else if (k === "fl") {
          if (S.phase === "give") {
            tries++;
            c.go("react");
          } else {
            have = have.includes(idx()) ? have : [...have, idx()];
            c.go("placed");
          }
        } else pourTo(k);
      },
      layout(n) {
        N = n;
        const s = soapy(), sh = S.mode === "order", L = K.layout(n);
        K.B.position.x = n ? 0 : s ? 0.2 : 0.55;
        if (n) {
          Object.assign(P, { still: [sh ? -0.25 : -0.55, 0, 0], cab: [0, 4.75, -1.6], sn: [1.35, 0, 1.9], nose: [2.35, 1.35, 1.2], cust: [2.25, 0, 0.3], fl: [2.45, 0, 2.3], pot: [-1.2, 0, 0.3], mould: [1.6, 0, 2.6], dish: [0.95, 0, 1] });
        } else Object.assign(P, { still: [0.45, 0, -0.15], cab: [-3.7, 0, -1.35], sn: [2.62, 0, 1.95], nose: [3.95, 1.75, 1.1], cust: [3.25, 0, -0.95], fl: sh ? [3.95, 0, 2.1] : [2.45, 0, 2.05], pot: [-2.1, 0, 0], mould: [1.35, 0, 1], dish: [1.45, 0, 0.3] });
        {
          const g0 = all.children.find((o) => o.isMesh && o.material.visible === false);
          if (g0) {
            g0.scale.x = n ? 0.6 : 1;
            g0.scale.y = n && s ? 0.7 : 1;
            g0.position.y = n && s ? 1.75 : 2.45;
          }
        }
        st.g.position.set(...P.still);
        st.g.scale.setScalar(SS);
        cab.g.position.set(...P.cab);
        cab.g.scale.setScalar(n ? 0.92 : 0.8);
        pot.g.position.set(...P.pot);
        dish.g.position.set(...P.dish);
        folk.forEach((w) => {
          w.g.position.set(...P.cust);
          w.g.scale.setScalar(n ? 0.82 : 0.98);
          w.g.rotation.y = -0.12;
        });
        bub.g.position.set(P.cust[0] + (n ? -0.2 : 1.42), n ? 4.15 : 3.72, P.cust[2] + (n ? 0.1 : 0.5));
        bub.g.scale.setScalar(n ? 0.7 : 0.74);
        const Z = n ? 2.9 : 2.75;
        if (sh) {
          ACIDS2.forEach((q, i) => {
            HM["a" + i] = n ? [-3.15 + i * 1.04, 3.2] : [-5.2 + i * 1.18, 2.45];
          });
          ALCS2.forEach((q, i) => {
            HM["b" + i] = n ? [0.02 + i * 1.04, 3.2] : [-1.3 + i * 1.1, 2.5];
          });
        } else {
          HM.a0 = n ? [-2.15, Z] : [-2.75, Z];
          HM.b2 = n ? [-1.05, Z] : [-1.25, Z];
          HM.cat = n ? [-3.25, 3.1] : [-4.25, Z];
        }
        HM.fat = n ? [-2.5, 3.4] : [-5.35, 2.3];
        HM.lye = n ? [-1.2, 3.4] : [-4.05, 2.6];
        L.elephant = n ? sh ? [0.3, -2.35, 0.2, 0.45] : s ? [0.36, 2.65, -0.5, -0.5] : [0.42, 2.35, 1.4, -0.55] : s ? [0.72, 5.35, -0.3, -0.5] : sh ? [0.44, 5.75, 0.9, -0.55] : [0.7, 5.2, 0.1, -0.52];
        L.frame = n ? s ? { tall: 6, wide: 6.2, lift: 2.2, z: 0 } : { tall: 9, wide: 6.2, lift: 4.4, z: 0 } : s ? { tall: 5.4, wide: 12.6, lift: 2.55, z: 0 } : { tall: 6.05, wide: 13.6, lift: 2.95, z: 0 };
        return L;
      },
      tick(f, t, p) {
        X.tick(f, t);
        drips.tick(f);
        fx = Math.max(0, fx - f);
        let lk = null, wow = 0;
        const held = (k) => H.held === H.items[k] || H.busy === H.items[k], sc = BS();
        for (const k in bot) {
          const q = bot[k], it = H.items[k];
          if (!q.on) continue;
          const h = HM[k] || [0, 2];
          let x = h[0], y = 0, z = h[1], v = 9, rz = 0, op = 0;
          const me = act === k;
          if (held(k) && !me) {
            const [ux, uy] = K.un(it.pos);
            x = ux;
            y = uy + 0.1;
            z = it.pos.z / K.sc;
            v = 26;
            op = 0.5;
          }
          if (me) {
            if (p === "fan" || p === "ugh") {
              [x, y, z] = P.sn;
              op = 1;
            } else if (p === "pour") {
              const l = lip();
              foot(mk);
              x = R0.x;
              y = R0.y;
              z = R0.z;
              rz = mix2(0.3, 2.02, mk) * l.d;
              v = 20;
              op = 1;
            } else if (p === "drop") {
              const l = lip();
              tilt += ((c.hand()?.held || H.busy || c.hand()?.k > 0 && mk < 1 ? 1 : 0) - tilt) * damp(7, f);
              const k_ = mix2(0.32, 0.6, tilt);
              foot(k_);
              x = R0.x;
              y = R0.y;
              z = R0.z;
              rz = mix2(0.3, 2.02, k_) * l.d;
              v = 14;
              op = 1;
            }
          }
          const far = Math.hypot(x - q.at.x, z - q.at.z) > 0.45, home = y === 0;
          if (home && (far || q.at.y > 1.4 && Math.hypot(x - q.at.x, z - q.at.z) > 0.12)) y = Math.max(1.5, Math.min(q.at.y, 2.6));
          q.at.x += (x - q.at.x) * damp(v, f);
          q.at.y += (y - q.at.y) * damp(v, f);
          q.at.z += (z - q.at.z) * damp(v, f);
          q.rz += (rz - q.rz) * damp(p === "pour" && me ? 20 : 8, f);
          q.op += (op - q.op) * damp(6, f);
          q.g.position.copy(q.at);
          q.g.rotation.z = q.rz;
          q.g.scale.setScalar(sc);
          q.open(q.op);
          q.level(q.vol);
          K.at(it, h[0], 0.02, h[1], !held(k));
        }
        let flow = 0;
        if (p === "pour" && act) {
          const q = bot[act];
          flow = clamp2((mk - 0.34) / 0.5, 0, 1);
          q.g.updateWorldMatrix(true, true);
          q.mouth(A0);
          all.worldToLocal(A0);
          if (flow > 0.02) {
            const pot_ = soapy();
            A1.set(pot_ ? P.pot[0] : P.still[0], pot_ ? P.pot[1] + 0.56 + plv : P.still[1] + (FLU + lev) * SS, pot_ ? P.pot[2] + 0.1 : P.still[2]);
            jet.show(A0, A1, 0.035 + 0.055 * flow, q.F.hex);
            c.sound.hiss(0.02 + 0.03 * flow, 1e3 + 500 * flow);
            if (Math.random() < f * 14) pop(A1.x, A1.y + 0.05, A1.z + 0.2, 1, [q.F.hex, "#ffffff"], 0.7, 0.05, 0.35, 4);
            q.vol = Math.max(0.45, q.vol - f * flow * 0.22);
          } else {
            jet.hide();
            c.sound.hiss(0, 900);
          }
          if (soapy()) {
            tilt = mk;
            const goal = got.fat ? 1.02 : 0.72;
            plv = Math.min(goal, plv + f * flow * 0.42);
            if (act === "lye") pot.U.soda.value = clamp2(pot.U.soda.value + f * flow * 0.6, 0, 1);
            if (plv >= goal - 1e-3) {
              got[act] = 1;
              act = null;
              jet.hide();
              c.sound.hiss(0, 900);
              c.sound.note(587, 0.12, 1.3);
              c.go(got.fat && got.lye ? "stir" : "load");
              mk = 0;
            }
          } else {
            const second = a >= 0 && b >= 0, goal = second ? L2 : L1, from = second ? L1 : EMPTY;
            st.line(goal);
            lev = Math.min(goal, lev + f * flow * (lev < -0.8 ? 0.75 : 0.4));
            const u = clamp2((lev - from) / (goal - from), 0, 1);
            amt[act[0] === "a" ? 0 : 1] = u;
            if (second) st.brew.U.k.value = clamp2(u * 0.98, 0.01, 0.99);
            st.brew.U.ang.value += f * flow * 1.4;
            if (lev >= goal - 2e-3) {
              lev = goal;
              jet.hide();
              c.sound.hiss(0, 900);
              c.sound.note(second ? 784 : 587, 0.13, 1.4);
              rg.hit(P.still[0], P.still[1] + (FLU + goal) * SS, 0.9, 1.5, bot[act].F.hex, 0.6);
              doneMix();
            }
          }
        } else if (p !== "cast") {
          jet.hide();
          if (p !== "swirl" && p !== "wash") c.sound.hiss(0, 900);
        }
        if (!soapy()) {
          if (p !== "pour") st.line(p === "mix" && a >= 0 !== b >= 0 ? L2 : p === "mix" && a < 0 && b < 0 ? L1 : null);
          if (p === "drop") {
            const w = Math.floor(mk * 3.3);
            if (dn < Math.min(3, w) && !drips.any) {
              dn++;
              const q = bot.cat;
              q.g.updateWorldMatrix(true, true);
              q.mouth(A0);
              all.worldToLocal(A0);
              const y1 = P.still[1] + (FLU + lev) * SS;
              drips.fire([A0.x, A0.y, A0.z + 0.02], [P.still[0], y1, P.still[2]], "#ff8d7a", () => {
                rg.hit(P.still[0], y1, 0.9, 1.3, "#ffb7a8", 0.7);
                pop(P.still[0], y1, 0.8, 12, ["#ff8d7a", "#ffffff", "#ffd34d"], 1.6, 0.06, 0.6);
                fx = 0.5;
                vel = Math.min(1, vel + 0.25);
              }, 0.085);
              c.sound.pop(760 + dn * 120, 0.07, 0.7);
              c.refresh();
            }
            if (mk >= 1 && dn >= 3 && !drips.any) {
              act = null;
              c.go("swirl");
              mk = 0;
            }
          }
          const on = ["swirl", "waft", "bloom"].includes(p);
          hot += ((on ? 1 : p === "done" ? 0.3 : 0) - hot) * damp(1.6, f);
          st.hot(hot, t);
          vel *= Math.exp(-1.5 * f);
          if (p !== "swirl") vel *= Math.exp(-1 * f);
          spin2 += vel * f * 5;
          st.f.rotation.set(Math.sin(p === "swirl" ? sa : spin2) * 0.07 * vel, 0, -Math.cos(p === "swirl" ? sa : spin2) * 0.07 * vel);
          if (p === "swirl") {
            const e = cur(), B = st.brew.U;
            if (B.k.value <= 0 || !S.sw) {
              S.sw = 1;
              B.at.value.set(0, -0.9, 0);
              B.c1.value.set(mixc(e[2], "#ffffff", 0.05));
            }
            B.k.value = clamp2(mk, 4e-3, 0.995);
            heat = mk;
            if (mk > 0.15 && Math.random() < f * 7 * vel) K.puff(P.still[0], neck()[1] + 0.1, P.still[2], 1, 0.3, 0.9, mixc("#ffffff", e[2], mk * 0.7), 0.08);
            if (mk > 0.1 && Math.random() < f * 5) K.puff(P.still[0] + (Math.random() - 0.5) * 2, 1.6, 0.5, 1, 0.34, 0.6, "#ffffff", 0.2);
            c.sound.hiss(0.012 * vel, 600);
          } else S.sw = 0;
          st.brew.U.ang.value -= vel * f * 3.4;
          st.brew.U.boil.value = hot * 0.3;
          st.glow.power(fx * 0.9 + (p === "swirl" ? mk * 0.25 : p === "bloom" ? 0.3 : 0));
          if (p !== "swirl" && (p === "waft" || p === "bloom") && S.t < 0.1 && a >= 0 && b >= 0) st.brew.set(mixc(cur()[2], "#ffffff", 0.05), 0.84);
          st.level(lev);
          const ca = a >= 0 ? ACIDS2[a].cap : "#fff", cb = b >= 0 ? ALCS2[b].cap : "#fff", jn = p === "swirl" ? mk : ["waft", "bloom", "shelf", "placed", "give", "react", "done"].includes(p) ? 1 : 0;
          st.beads(t, a >= 0 ? amt[0] : 0, b >= 0 ? amt[1] : 0, jn, ca, cb, a >= 0 && b >= 0 ? cur()[2] : "#fff", spin2);
          const fw = p === "fan" || p === "waft";
          fv *= Math.exp(-3 * f);
          sniff += ((p === "fan" ? mk : p === "waft" ? mk : p === "ugh" || p === "bloom" && first() ? 1 : 0) - sniff) * damp(4, f);
          if (p === "fan" || p === "ugh") {
            fan.place(P.sn[0] - 0.95 + clamp2(fanX, -0.6, 0.6) * 0.75, 1.55, P.sn[2] + 0.25, fanX, fw, f);
            waft.show([P.sn[0], 1.36, P.sn[2]], P.nose, { k: p === "ugh" ? clamp2(2.4 - S.t * 1.1, 0, 1) : clamp2(mk * 3, 0, 1), front: 0.1 + mk * 1.05, t, lift: 0.75, w: 0.3 });
          } else if (p === "waft" || p === "bloom") {
            const o = neck();
            if (first()) {
              fan.place(o[0] - 1.25 + clamp2(fanX, -0.6, 0.6) * 0.8, o[1] - 0.1, o[2] + 0.5, fanX, fw, f);
              waft.show([o[0], o[1] - 0.05, o[2]], P.nose, { k: p === "bloom" ? clamp2(3.2 - S.t, 0, 1) : clamp2(0.25 + mk * 2, 0, 1), front: 0.12 + mk * 1 + (p === "bloom" ? 1 : 0), t, lift: 0.85, w: 0.44 });
            } else {
              fan.place(0, 0, 0, 0, false, f);
              waft.show([o[0], o[1] - 0.05, o[2]], [o[0] + 0.5, o[1] + 1.9, o[2] + 0.3], { k: clamp2(3.4 - S.t, 0, 1) * clamp2(S.t * 2, 0, 1), front: S.t * 0.9, t, lift: 0, w: 0.52 });
            }
          } else {
            fan.place(0, 0, 0, 0, false, f);
            waft.off();
          }
          const bad = p === "ugh" && act ? model(BAD[act][0]) : null;
          for (const k in smell) if (smell[k] !== bad && smell[k] !== hero) smell[k].visible = false;
          if (bad) {
            const k = clamp2((S.t - 0.1) * 2.2, 0, 1), s = (1 - Math.cos(k * 7.5) * Math.exp(-k * 4.6)) * clamp2((2.6 - S.t) * 4, 0, 1);
            bad.visible = s > 0.01;
            bad.scale.setScalar(Math.max(0.01, s) * 0.8);
            bad.position.set(P.nose[0] - (N ? 1.3 : 0.75), P.nose[1] + (N ? 2 : 2.15) + 0.06 * Math.sin(t * 3), P.nose[2] + 0.3);
            bad.rotation.y = 0.35 * Math.sin(t * 2.2);
            elephant.group.rotation.z = -0.1 * Math.exp(-S.t * 1.2) * Math.cos(S.t * 13) - 0.05 * clamp2(S.t * 3, 0, 1) * clamp2((2.4 - S.t) * 2, 0, 1);
            if (S.t < f * 1.5) {
              c.sound.pop(210, 0.16, 0.55);
              pop(bad.position.x, bad.position.y, bad.position.z, 16, [BAD[act][1], "#ffffff"], 1.8, 0.09, 0.8);
            }
            if (S.t > 2.7) {
              smelt[act] = 1;
              act = null;
              c.go(smelt.a0 && smelt.b2 ? "bet" : "smell");
            }
          } else elephant.group.rotation.z *= Math.exp(-6 * f);
          if (p === "bloom" && hero) {
            const o = neck(), up = clamp2((S.t - 0.7) * 1.5, 0, 1), s = up <= 0 ? 0 : 1 - Math.cos(up * 7.5) * Math.exp(-up * 4.4), go = ease2(clamp2((S.t - 2.9) / 0.8, 0, 1));
            hk = s;
            const hx = first() && !N ? mix2(o[0], P.nose[0], 0.34) : o[0] + (N ? 0.2 : 0.1), hy = first() && !N ? o[1] + 0.1 : o[1] + 0.28, top = fl.cur.g.localToWorld(W0.set(0, 1.36, 0));
            all.worldToLocal(top);
            hero.visible = s > 0.01 && go < 1;
            hero.scale.setScalar(Math.max(0.01, s) * mix2(N ? 0.95 : first() ? 1.28 : 0.92, 0.4 * FS, go));
            hero.position.set(mix2(hx, top.x, go), mix2(hy, top.y, go) + Math.sin(go * Math.PI) * 0.5 + 0.05 * Math.sin(t * 2), mix2(o[2] + 1.1, top.z, go));
            hero.rotation.y = mix2(0.5 * Math.sin(t * 1.4), 0, go);
            if (S.t > 0.7 && !S.bl) {
              S.bl = 1;
              c.chord();
              const e = cur();
              rg.hit(hx, hy, 1.3, 3, e[2], 0.9);
              pop(hx, hy, 1.4, 46, [e[2], e[3], "#ffffff"], 3.6, 0.11, 1.1);
              S.joy = 1.8;
            }
            fl.k = ease2(clamp2((S.t - 1.8) / 0.5, 0, 1));
            fl.fill = clamp2((S.t - 2.3) / 1, 0, 1);
            if (go >= 1) {
              hero.visible = false;
              hero = null;
              rg.hit(top.x, top.y, top.z + 0.2, 1.2, "#ffe39a", 0.5);
              c.sound.note(988, 0.12, 1.2);
              c.go(first() ? "shelf" : "give");
            }
            wow = 0.8;
          } else S.bl = 0;
          if (fl.cur) {
            const it = H.items.fl;
            let [x, y, z] = P.fl, v = 9, s = FS;
            if (held("fl") && (p === "shelf" || p === "give")) {
              const [ux, uy] = K.un(it.pos);
              x = ux;
              y = uy + 0.1;
              z = it.pos.z / K.sc;
              v = 26;
            }
            if (p === "placed" || p === "done" && first() || p === "react" && S.t > 1.2 && idx() !== order) {
              const q = cab.at(idx()), k = cab.g.scale.x;
              x = P.cab[0] + q[0] * k;
              y = P.cab[1] + q[1] * k;
              z = P.cab[2] + q[2] * k;
              s = 0.66 * k;
              v = 8;
            } else if (p === "react" || p === "done") {
              x = P.cust[0] + 0.05;
              y = 1;
              z = P.cust[2] + 1.05;
              s = 0.74;
              v = 8;
            }
            fl.at.x += (x - fl.at.x) * damp(v, f);
            fl.at.y += (y - fl.at.y) * damp(v, f);
            fl.at.z += (z - fl.at.z) * damp(v, f);
            S.fs = S.fs ? S.fs + (s - S.fs) * damp(7, f) : s;
            fl.g.visible = fl.k > 0.01 && ["bloom", "shelf", "placed", "give", "react", "done"].includes(p) && !(cab.item(idx())?.g.visible && s < 0.6 && Math.hypot(x - fl.at.x, y - fl.at.y) < 0.06);
            fl.g.position.copy(fl.at);
            fl.g.scale.setScalar(Math.max(0.01, fl.k) * S.fs);
            fl.cur.fill(fl.fill);
            fl.cur.top.visible = p !== "bloom";
            fl.cur.top.rotation.y = 0.4 * Math.sin(t);
            K.at(it, P.fl[0], 0.02, P.fl[2], !held("fl"));
          }
          if (p === "placed") {
            if (S.t > 0.75 && !S.pl) {
              S.pl = 1;
              save();
              const q = fl.at;
              rg.hit(q.x, q.y + 0.4, q.z + 0.3, 1.6, cur()[2], 0.7);
              pop(q.x, q.y + 0.5, q.z + 0.4, 26, [cur()[2], "#ffffff", "#ffe39a"], 2.4, 0.09, 0.9);
              c.sound.note(1175, 0.12, 1.4);
            }
            if (S.t > 1.7) {
              c.addRun({ k: "first", n: 1, w: cur()[0] });
              c.win({ i: idx(), isNew, tries: 1, a, b }, [cur()[2], cur()[3], "#ffffff"]);
            }
          } else S.pl = 0;
          if (S.mode === "order") {
            const w = folk[who];
            bub.tick(t);
            const g = p === "greet" ? S.t : 9, r = 1 - Math.cos(clamp2(g * 1.6, 0, 1) * 7.5) * Math.exp(-clamp2(g * 1.6, 0, 1) * 4.6);
            w.g.position.y = P.cust[1] - 1.6 * (1 - ease2(clamp2(g * 1.6, 0, 1)));
            bub.g.scale.setScalar((N ? 0.7 : 0.74) * Math.max(0.01, g > 0.7 ? 1 - Math.cos(clamp2((g - 0.7) * 1.6, 0, 1) * 7.5) * Math.exp(-clamp2((g - 0.7) * 1.6, 0, 1) * 4.6) : 0.01));
            void r;
            w.tick(f, t);
            if (p === "greet" && S.t > 2.2) c.go("mix");
            if (p === "greet") lk = K.look(P.cust[0], 2, P.cust[2]);
            if (p === "react") {
              const ok = idx() === order;
              if (S.t > 0.55 && !S.re) {
                S.re = 1;
                if (ok) {
                  w.feel("happy");
                  c.chord();
                  pop(P.cust[0], 3, 0.4, 50, [cur()[2], "#ff8fb0", "#ffd34d", "#ffffff"], 3.6, 0.11, 1.2);
                  rg.hit(P.cust[0], 2.2, 0.3, 3, "#ffe39a", 0.9);
                } else {
                  w.feel("no");
                  c.sound.pop(200, 0.14, 0.7);
                  const ra = a === (order / 4 | 0), rb = b === order % 4;
                  cards[0].say(ra ? "Right acid" : "Wrong acid", ra ? "✓" : "✗", ra ? OK : NO);
                  cards[1].say(rb ? "Right alcohol" : "Wrong alcohol", rb ? "✓" : "✗", rb ? OK : NO);
                  if (!ra && !out.includes("a" + a)) out.push("a" + a);
                  if (!rb && !out.includes("b" + b)) out.push("b" + b);
                }
              }
              cards.forEach((q, i) => {
                q.g.visible = !ok && S.t > 0.7 + i * 0.35;
              });
              if (ok && S.t > 2.4) {
                if (!have.includes(idx())) {
                  have = [...have, idx()];
                  save();
                }
                c.addRun({ k: "order", n: tries, w: cur()[0] });
                c.win({ i: idx(), isNew, tries, a, b, g: who }, [cur()[2], cur()[3], "#ffffff"]);
              }
              if (!ok && S.t > 2 && !S.sv) {
                S.sv = 1;
                if (!have.includes(idx())) {
                  have = [...have, idx()];
                  save();
                }
              }
              if (!ok && S.t > 4) {
                const keepA = a === (order / 4 | 0), keepB = b === order % 4, ob = [...out];
                w.feel("");
                clean();
                void keepA;
                void keepB;
                out = ob;
                cards.forEach((q) => {
                  q.g.visible = true;
                });
                c.go("mix");
              }
              lk = K.look(P.cust[0], 2, P.cust[2]);
            } else {
              S.re = S.sv = 0;
              if (p !== "mix") cards.forEach((q) => {
                q.g.visible = false;
              });
            }
            cards.forEach((q, i) => {
              q.g.position.set(P.still[0] + (N ? -0.6 : 0), neck()[1] + 0.85 - i * 0.56, 0.9);
              q.tick(f);
            });
            for (const k in bot) if (bot[k].on) {
              const o = out.includes(k) && S.mode === "order";
              bot[k].b.position.y = 0;
              bot[k].g.scale.setScalar(sc * (o ? 0.8 : 1));
            }
          }
          cab.tick(t);
          if (p === "waft" || p === "swirl") lk = K.look(P.still[0], 2.6);
          if (p === "fan") lk = K.look(P.sn[0], 1.4, 1.8);
          if (p === "shelf" || p === "placed") lk = K.look(P.cab[0], 2.8, -1);
          K.dim(f, 0.03);
        } else soapTick(f, t, p);
        const q3 = `${p}${mk > 0.06}${mk > 0.1}${mk > 0.3}${mk > 0.5}${mk > 0.95}${dn}${thick > 0.35}${thick > 0.75}${wk}${dish.clean > 0.05}${dish.clean > 0.85}${tilt > 0.5}${S.t > 0.8}`;
        if (q3 !== S.q3) {
          S.q3 = q3;
          c.refresh();
        }
        if (soapy() && ["stir", "cast", "wash"].includes(p)) lk = K.look(p === "wash" ? P.dish[0] : P.pot[0], 1.8);
        void busyP;
        return { look: p === "done" ? null : lk, wow };
      },
      over: (r) => r.soap ? "You made soap, and it works!" : r.tries > 1 ? `${ester2(r.a, r.b)[0]}! Found with ${r.tries} tries.` : `${ester2(r.a, r.b)[0]}! Mmm.`,
      after: (r) => r.soap ? [["Open the shop", "order"]] : [[r.g === void 0 ? "Open the shop" : "Next customer", "order"], ["Make soap", "soap"]],
      next: [["The perfume shop", "Which two make pineapple?", "order", "order"], ["Make soap", "Stir it, cast it, wash with it", "soap", "soap"], ["Why does it smell?", "Look at the molecules", "film"]],
      card: (r) => r.soap ? { big: "Soap", n: 0, unit: "", label: "from fat and lye", say: S.right ? "You guessed right: soap." : "Fat comes apart: soap and glycerol.", bars: [{ name: "Soap", v: 90, text: "90 %", fill: "#fff4dc", main: true }, { name: "Glycerol", v: 10, text: "10 %", fill: "#ffb52e" }], ask: ASK[2] } : { big: ester2(r.a, r.b)[0], n: 0, unit: "", label: `${have.length} of 12 on the shelf`, say: first() ? S.right ? "You guessed right: banana!" : "Two bad smells make a banana." : r.isNew ? "A new one for the shelf!" : "You have this one already.", bars: [{ name: ACIDS2[r.a].name, v: ACIDS2[r.a].M, text: `${ACIDS2[r.a].M} g`, fill: ACIDS2[r.a].cap }, { name: ALCS2[r.b].name, v: ALCS2[r.b].M, text: `${ALCS2[r.b].M} g`, fill: ALCS2[r.b].cap }, { name: "Ester", v: mass(r.a, r.b), text: `${mass(r.a, r.b)} g`, fill: cur()[2], main: true }, { name: "Water", v: 18, text: "18 g", fill: "#4aa3ff" }], ask: ASK[asks++ % 2] },
      stats: () => soapy() ? [[`${Math.round(thick * 100)} %`, "soap"], ["80 °C", "pot"], [`${wk} / 4`, "weeks of rest"]] : [[a < 0 ? "–" : ACIDS2[a].name, "acid"], [b < 0 ? "–" : ALCS2[b].name, "alcohol"], [`${have.length} / 12`, "smells found"]],
      chartEmpty: "Every perfume of the class lands here.",
      row: (r) => [r.w, r.k === "soap" ? "" : r.n === 1 ? "first try" : `${r.n} tries`, r.k === "soap" ? 100 : 100 / r.n, (Object.values(SMELLS).find((q) => q[0] === r.w) || [0, 0, "#fff4dc"])[2]],
      leave() {
        elephant.group.rotation.z = 0;
      },
      debug: { need, have: (v) => {
        have = v;
        store.set("perf-set", have);
        cab.show(have);
      }, order: () => order, set: (v) => {
        order = v;
        bub.show(wanted()[1]);
      }, act: () => act, mix: (x, y) => {
        a = x;
        b = y;
        amt = [1, 1];
        lev = L2;
        st.brew.set(mixc(ACIDS2[a].hex, ALCS2[b].hex, 0.5), 0.62);
      }, clean: () => dish.clean }
    };
    function scrub() {
      const q = Math.hypot(...wp);
      if (q > 1.3) {
        wp[0] *= 1.3 / q;
        wp[1] *= 1.3 / q;
      }
      const o = was || wp, v = Math.hypot(wp[0] - o[0], wp[1] - o[1]), n = Math.min(6, Math.ceil(v / 0.22));
      for (let i = 1; i <= n; i++) dish.wipe(mix2(o[0], wp[0], i / n), mix2(o[1], wp[1], i / n) / Math.cos(0.3), 0.5, 0.45);
      was = [...wp];
      if (v > 0.01) {
        c.sound.hiss(0.02, 1700);
        if (Math.random() < 0.7) {
          const e = FO.reduce((m, b2) => b2.l < m.l ? b2 : m);
          Object.assign(e, { l: 1, x: wp[0] + (Math.random() - 0.5) * 0.7, y: wp[1] + (Math.random() - 0.5) * 0.55, r: 0.06 + Math.random() * 0.15, z: 0.12 + Math.random() * 0.2 });
        }
      }
    }
    function soapTick(f, t, p) {
      fl.g.visible = false;
      vel *= Math.exp(-1.6 * f);
      fan.place(0, 0, 0, 0, false, f);
      waft.off();
      pot.level(plv);
      pot.U.thick.value = thick;
      pot.tick(f, p === "stir" ? vel : 0);
      const sr = 0.62;
      pot.spoon.visible = p === "stir" || p === "load" && got.fat || p === "pour";
      pot.spoon.position.set(p === "stir" ? Math.cos(sa) * sr : 0.5, plv * 0.55 - 0.1, p === "stir" ? Math.sin(sa) * sr * 0.8 : -0.3);
      pot.spoon.rotation.y = 0.25 * Math.sin(sa);
      if (p === "stir" && Math.random() < f * 5) K.puff(P.pot[0] + (Math.random() - 0.5), P.pot[1] + 2.1, 0.3, 1, 0.4, 0.7, "#ffffff", 0.3);
      const k = p === "cast" ? ease2(mk) : 0;
      tilt = p === "pour" ? tilt : mix2(tilt, k, damp(10, f));
      if (p !== "pour") {
        const u = tilt, dx = P.mould[0] - 0.35 - P.pot[0] - 1.8;
        pot.p.position.set(dx * u, 0.56 + 1.75 * u, (P.mould[2] - P.pot[2]) * u);
        pot.p.rotation.z = -1.1 * u;
      } else {
        pot.p.position.set(0, 0.56, 0);
        pot.p.rotation.z = 0;
      }
      if (p === "cast") {
        const fl_ = clamp2((mk - 0.55) / 0.35, 0, 1);
        if (fl_ > 0.02) {
          pot.p.updateWorldMatrix(true, false);
          A0.set(1.42, 1.26, 0);
          pot.p.localToWorld(A0);
          all.worldToLocal(A0);
          A1.set(P.mould[0], 0.42 + 0.25 * mlv, P.mould[2]);
          jet.show(A0, A1, 0.12 + 0.05 * fl_, "#fff1d2");
          mlv = Math.min(1, mlv + f * fl_ * 0.42);
          plv = Math.max(0.14, 1.02 - mlv * 0.88);
          c.sound.hiss(0.02, 500);
        } else {
          jet.hide();
          c.sound.hiss(0, 900);
        }
        if (mlv >= 1) {
          jet.hide();
          c.sound.hiss(0, 900);
          c.sound.note(659, 0.13, 1.4);
          wk = 0;
          c.go("rest");
        }
      }
      mould.fill(p === "wash" || p === "done" || p === "rest" && S.t > 3.4 ? 0 : mlv);
      if (p === "rest") {
        const w = clamp2(Math.floor((S.t - 0.5) / 0.65) + 1, 0, 4);
        if (w > wk) {
          wk = w;
          c.sound.note(392 * 2 ** (w * 2 / 12), 0.1, 0.8);
          rg.hit(P.mould[0], 0.7, P.mould[2] + 0.4, 1.4, "#fff1d2", 0.5);
        }
        cards[0].g.visible = wk > 0 && S.t < 4.6;
        if (wk > (S.wk || 0)) cards[0].say(wk === 1 ? "1 week" : `${wk} weeks`, wk === 4 ? "✓" : "", wk === 4 ? OK : "#7a4a1c");
        S.wk = wk;
        cards[0].g.position.set(P.mould[0], P.mould[1] + 1.35, P.mould[2] + 0.3);
        cards[0].tick(f);
        if (S.t > 4.9) {
          cards[0].g.visible = false;
          S.wk = 0;
          dish.reset();
          c.go("wash");
          mk = 0;
        }
      }
      const out_ = p === "rest" && S.t > 3.4 ? ease2(clamp2((S.t - 3.4) / 0.9, 0, 1)) : p === "wash" || p === "done" ? 1 : 0, wash = p === "wash" || p === "done";
      if (p === "rest" && out_ > 0 && !S.by) {
        S.by = 1;
        pop(P.mould[0], 1, P.mould[2] + 0.3, 30, ["#ffffff", "#ffe39a", "#cfe8ff"], 2.6, 0.09, 0.9);
        c.sound.note(988, 0.12, 1.4);
      }
      if (p !== "rest") S.by = 0;
      const away = ease2(clamp2(wash ? S.t * 1.4 + (p === "done" ? 9 : 0) : 0, 0, 1));
      mould.g.position.set(mix2(P.mould[0], P.pot[0] + (N ? 0.2 : -0.1), away), P.mould[1], mix2(P.mould[2], N ? 4.6 : 2.6, away));
      dish.g.visible = wash;
      dish.g.position.set(P.dish[0], P.dish[1] - 3.2 * (1 - away), P.dish[2]);
      bar.visible = out_ > 0;
      if (bar.visible) {
        const h = c.hand(), on = p === "wash" && (h?.held || H.busy || mk > 0 && S.t - wk_ < 0.4);
        if (p === "wash") {
          dish.at(W0, wp[0], wp[1] / Math.cos(0.3), 0.42);
          const go = on ? 1 : 0.55;
          void go;
        } else W0.set(P.mould[0], 0.5 + 1.1 * out_, P.mould[2] + 0.2);
        if (p === "done") W0.set(P.dish[0] + 1.7, 0.32, P.dish[2] + 1.5);
        if (S.t < f * 1.5 && p === "rest") bar.position.copy(W0);
        bar.position.x += (W0.x - bar.position.x) * damp(p === "wash" && S.t > 0.8 ? 24 : 6, f);
        bar.position.y += (W0.y - bar.position.y) * damp(p === "wash" && S.t > 0.8 ? 24 : 6, f);
        bar.position.z += (W0.z - bar.position.z) * damp(p === "wash" && S.t > 0.8 ? 24 : 6, f);
        bar.rotation.x += ((p === "wash" ? 1.25 : p === "rest" ? 0.75 : 0.25) - bar.rotation.x) * damp(6, f);
        bar.scale.setScalar(p === "wash" ? 0.8 : 0.95);
      }
      FO.forEach((q, i) => {
        if (q.l > 0 && wash) {
          q.l -= f * (dish.clean > 0.9 ? 0.9 : 0.24);
          q.y -= f * 0.06;
          dish.at(A1, q.x, q.y / Math.cos(0.3), q.z);
          foam.set(i, A1.x, A1.y, A1.z, q.r * clamp2(q.l * 5, 0, 1), i % 5 ? "#ffffff" : "#dff1ff");
        } else foam.off(i);
      });
      foam.done();
      if (p === "wash") {
        if (dish.clean > 0.9 && !S.cl) {
          S.cl = S.t;
          dish.shine();
          c.chord();
          pop(P.dish[0], 1.9, 1.6, 40, ["#ffffff", "#cfe8ff", "#ffe39a"], 3.2, 0.11, 1.1);
          rg.hit(P.dish[0], 1.8, 1.4, 3.2, "#ffffff", 0.9);
        }
        if (S.cl && S.t - S.cl > 1.7) {
          S.cl = 0;
          c.addRun({ k: "soap", n: 1, w: "Soap" });
          c.win({ soap: 1 }, ["#ffffff", "#cfe8ff", "#fff4dc"]);
        }
      } else S.cl = 0;
      K.dim(f, 0.03);
    }
  }
});
export {
  perf_lab_default as default
};
