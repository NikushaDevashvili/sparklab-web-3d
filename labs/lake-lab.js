// app/labs/lake-lab.js
import * as T2 from "three";
import { clamp as clamp2, damp, ease as ease2, mix as mix2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { label } from "../core/rice.js";
import { playSet } from "../core/play.js";
import { pillar, arrow as arrow2 } from "../core/parade.js";

// app/core/lake.js
import * as T from "three";
import { V, clamp, mix, ease } from "../core/util.js";
import { mesh, box } from "../core/kit.js";
import { crowd } from "../core/jelly.js";
import { makeStory } from "../core/story.js";
import { flesh, clear, syrup } from "../core/hero.js";
import { matte, wood } from "../core/play.js";
import { sweep, lump } from "../core/torso.js";
import { eye, makeSnail, makeTadpole, makeFish, makeSchool } from "../core/animals.js";
import { makePike } from "../core/island.js";
import { arrow } from "../core/parade.js";
var Q = new T.Quaternion();
var E = new T.Euler();
var S3 = V();
var M = (hex, o) => flesh(hex, { gloss: 0.35, sss: 0.6, ...o });
function makeAlgae({ s = 1 } = {}) {
  const g = new T.Group(), P = [[0, 0.55, 0, 0.34], [-0.48, 0.34, 0.1, 0.22], [0.46, 0.38, 0.05, 0.24], [0.22, 0.92, -0.05, 0.18], [-0.28, 0.86, 0, 0.15]], B = P.map(([x, y, z, r]) => {
    const b = new T.Group();
    b.position.set(x, y, z);
    const o = mesh(new T.SphereGeometry(r, 30, 22), clear("#a8e07a", { a: 0.22, edge: 0.7 }), 0, 0, 0, b);
    o.castShadow = false;
    o.renderOrder = 8;
    const c = crowd(16, new T.SphereGeometry(1, 10, 8), flesh("#fff", { inst: true, glow: 0.15 }), b);
    for (let i = 0; i < 16; i++) {
      const y1 = 1 - 2 * (i + 0.5) / 16, q = Math.sqrt(1 - y1 * y1), a = i * 2.4;
      c.set(i, Math.cos(a) * q * r * 0.68, y1 * r * 0.68, Math.sin(a) * q * r * 0.68, r * 0.2, i % 3 ? "#3f9a2e" : "#6cc83a");
    }
    c.done?.();
    g.add(b);
    return b;
  });
  g.scale.setScalar(s);
  return { g, tick(t) {
    B.forEach((b, i) => {
      b.rotation.y = t * (0.3 + i * 0.08);
      b.position.y = P[i][1] + Math.sin(t * 1.4 + i * 2) * 0.03;
    });
  } };
}
function makeWeed({ s = 1, n = 5, h = 1.25 } = {}) {
  const g = new T.Group(), W = Array.from({ length: n }, (_, i) => {
    const w = new T.Group(), x = (i - (n - 1) / 2) * 0.19, H = h * (0.72 + 0.28 * Math.sin(i * 2.3 + 1));
    mesh(sweep([[0, 0, 0], [0.05, H * 0.4, 0], [-0.04, H * 0.75, 0], [0.04, H, 0]], (u) => 0.032 * (1.1 - u), { seg: 24, round: 8 }), M("#3f8f3a"), 0, 0, 0, w);
    const c = crowd(20, new T.PlaneGeometry(0.075, 0.3, 1, 3).translate(0, 0.14, 0), flesh("#fff", { inst: true, side: T.DoubleSide, sss: 0.9 }), w);
    for (let k = 0; k < 20; k++) c.set(k, Math.sin(k * 0.5) * 0.03, H * (0.12 + k / 20 * 0.86), 0, 0.9 - k * 0.015, k % 2 ? "#58ae3e" : "#7cc94c", Q.setFromEuler(E.set(0.1, k * 1.3, (k % 2 ? 1 : -1) * 0.95)));
    c.done?.();
    w.position.x = x;
    g.add(w);
    return w;
  });
  mesh(lump(0.55, 0.1, 0.28), matte("#8a6a42", { bump: 1.2 }), 0, 0.02, 0, g);
  g.scale.setScalar(s);
  return { g, tick(t) {
    W.forEach((w, i) => {
      w.rotation.z = Math.sin(t * 1.1 + i * 0.9) * 0.07;
    });
  } };
}
function makeFlea({ s = 1 } = {}) {
  const g = new T.Group(), b = new T.Group();
  g.add(b);
  const sh = mesh(lump(0.34, 0.42, 0.2, (x, y, z) => [x * (1 - 0.16 * y), y, z]), clear("#f0c890", { a: 0.2, edge: 0.75 }), 0, 0, 0, b);
  sh.castShadow = false;
  sh.renderOrder = 8;
  mesh(lump(0.24, 0.32, 0.12, (x, y, z) => [x * (1 - 0.16 * y), y, z]), M("#f3b27a", { sss: 1.3 }), -0.01, -0.02, 0, b);
  mesh(sweep([[0.05, 0.22, 0.02], [0.12, 0, 0.06], [-0.02, -0.2, 0.04]], 0.045, { seg: 24, round: 10 }), M("#5fa03a"), 0, 0, 0.06, b);
  const ht = mesh(new T.SphereGeometry(0.05, 14, 10), M("#e2404a"), -0.12, 0.14, 0.1, b);
  mesh(lump(0.18, 0.16, 0.15), M("#f6cf9a", { sss: 1.3 }), 0.1, 0.46, 0, b);
  eye(b, 0.19, 0.48, 0.1, 0.062);
  mesh(sweep([[-0.14, -0.36, 0], [-0.22, -0.6, 0]], (u) => 0.035 * (1 - u) + 5e-3, { seg: 10, round: 8 }), M("#e8b070"), 0, 0, 0, b);
  const A = [-1, 1].map((k) => {
    const a = new T.Group();
    a.position.set(0.1, 0.44, k * 0.12);
    for (const q of [-0.3, 0, 0.3]) mesh(sweep([[0, 0, 0], [-0.06, 0.24, k * 0.2], [-0.2 + q * 0.5, 0.42 + q * 0.2, k * 0.34]], 0.016, { seg: 14, round: 6 }), M("#e8b070"), 0, 0, 0, a);
    b.add(a);
    return a;
  });
  for (let i = 0; i < 4; i++) mesh(new T.SphereGeometry(0.042, 12, 9), M("#9ac04a"), -0.2 + i % 2 * 0.07, 0.02 - (i >> 1) * 0.08, 0.08, b);
  g.scale.setScalar(s);
  return { g, tick(t) {
    const h = Math.max(0, Math.sin(t * 3.4));
    b.position.y = 0.78 + h * 0.08;
    A.forEach((a, i) => {
      a.rotation.x = (i ? -1 : 1) * h * 0.55;
    });
    ht.scale.setScalar(1 + 0.25 * Math.abs(Math.sin(t * 9)));
  } };
}
function makeLarva({ s = 1 } = {}) {
  const g = new T.Group(), b = new T.Group(), sk = M("#8a7a4a", { bump: 0.9, grain: ["#6a5a30", [6, 2, 2]] });
  b.position.y = 0.34;
  g.add(b);
  for (let i = 0; i < 8; i++) mesh(lump(0.11, 0.115 - i * 6e-3, 0.135 - i * 9e-3), sk, -0.1 - i * 0.105, 0, 0, b);
  for (const k of [-1, 0, 1]) mesh(new T.ConeGeometry(0.03, 0.22, 8).rotateZ(Math.PI / 2), sk, -1, 0.01, k * 0.05, b).rotation.y = -k * 0.3;
  mesh(lump(0.2, 0.15, 0.15), sk, 0.1, 0.03, 0, b);
  mesh(lump(0.17, 0.13, 0.2), sk, 0.34, 0.03, 0, b);
  for (const k of [-1, 1]) {
    eye(b, 0.4, 0.08, k * 0.16, 0.075);
    mesh(lump(0.16, 0.035, 0.06), M("#6a5a30"), -0.05, 0.15, k * 0.06, b);
    for (const x of [0.22, 0.1, -0.02]) mesh(sweep([[x, -0.02, k * 0.1], [x + 0.06, 0.1, k * 0.32], [x + 0.1, -0.32, k * 0.44]], 0.022, { seg: 16, round: 7 }), M("#6a5a30"), 0, 0, 0, b);
  }
  const j = mesh(lump(0.12, 0.035, 0.07), M("#b89a5a"), 0.5, -0.07, 0, b);
  g.scale.setScalar(s);
  return { g, tick(t) {
    j.position.x = 0.5 + Math.max(0, Math.sin(t * 1.5)) ** 8 * 0.16;
    b.rotation.y = Math.sin(t * 0.8) * 0.12;
  } };
}
function makeHeron({ s = 1 } = {}) {
  const g = new T.Group(), gr = M("#93a7b8", { bump: 0.3 }), wh = M("#f2f5f7"), dk = M("#34424e"), or = M("#e8a03a");
  const b = new T.Group();
  g.add(b);
  mesh(lump(0.36, 0.2, 0.2, (x, y, z) => [x, y + 0.12 * x, z * (1 - 0.2 * Math.abs(x))]), gr, -0.05, 0.92, 0, b);
  for (const k of [-1, 1]) {
    mesh(lump(0.32, 0.15, 0.05), M("#6f8598"), -0.14, 0.95, k * 0.19, b);
    mesh(sweep([[-0.02, 0.8, k * 0.08], [0.03, 0.42, k * 0.08], [-0.02, 0.03, k * 0.08]], 0.022, { seg: 16, round: 8 }), or, 0, 0, 0, g);
    for (const q of [-0.35, 0, 0.35]) mesh(new T.CapsuleGeometry(0.014, 0.14, 4, 8).rotateZ(Math.PI / 2), or, 0.05, 0.02, k * 0.08 + q * 0.16, g).rotation.y = -q;
  }
  const n = new T.Group();
  n.position.set(0.2, 0.98, 0);
  b.add(n);
  mesh(sweep([[0, 0, 0], [0.2, 0.14, 0], [0.08, 0.36, 0], [0.18, 0.58, 0]], (u) => 0.085 - 0.035 * u, { seg: 40, round: 14 }), wh, 0, 0, 0, n);
  mesh(lump(0.15, 0.095, 0.09), wh, 0.24, 0.61, 0, n);
  mesh(lump(0.13, 0.045, 0.075), dk, 0.17, 0.68, 0, n);
  mesh(sweep([[0.12, 0.7, 0], [-0.1, 0.66, 0], [-0.24, 0.58, 0]], (u) => 0.022 * (1 - u) + 4e-3, { seg: 14, round: 6 }), dk, 0, 0, 0, n);
  mesh(new T.ConeGeometry(0.042, 0.44, 14).rotateZ(-Math.PI / 2), or, 0.55, 0.59, 0, n);
  for (const k of [-1, 1]) eye(n, 0.28, 0.635, k * 0.068, 0.03, { ring: "#f6d23a" });
  g.scale.setScalar(s);
  return { g, tick(t) {
    n.rotation.z = Math.sin(t * 0.9) * 0.06 - Math.max(0, Math.sin(t * 0.45)) ** 14 * 0.5;
  } };
}
var MAKE = { algae: () => makeAlgae({}), weed: () => makeWeed({ s: 1.05 }), flea: () => makeFlea({ s: 0.98 }), snail: () => makeSnail({ s: 1 }), tad: () => {
  const q = makeTadpole({ s: 1.05 });
  return q;
}, small: () => makeFish({ s: 0.95, hex: "#d8a03a", fin: "#e8c070" }), larva: () => {
  const q = makeLarva({ s: 1.12 });
  return q;
}, pike: () => {
  const q = makePike(0.8), g = new T.Group();
  q.g.position.y = 0.52;
  g.add(q.g);
  return { g, tick: q.tick };
}, heron: () => makeHeron({ s: 0.95 }) };
var TREAD = [[-1.55, 7.2, 0.32], [-1.55, 6.3, 1.72], [-1.55, 4.7, 3.12], [-1.55, 3.4, 4.52]];
function makeStairs(parent) {
  const g = new T.Group(), H = ["#4f9a3a", "#3f8fc8", "#e0922a", "#c8503a"], T_ = TREAD.map(([x, w, y], i) => {
    mesh(box(w, 0.2, 1.3, 0.06), wood(), x, y - 0.1, 0, g);
    const p = mesh(box(w - 0.16, 0.03, 1.16, 0.01), matte(H[i], { deep: H[i] }), x, y + 0.01, 0, g);
    return p;
  });
  for (let i = 1; i < 4; i++) for (const k of [-1, 1]) mesh(box(0.14, 1.22, 1, 0.04), wood(), TREAD[i][0] + k * (TREAD[i][1] / 2 - 0.12), TREAD[i][2] - 0.81, 0, g);
  mesh(box(7.4, 0.14, 1.4, 0.05), wood(), -1.55, 0.07, 0, g);
  parent?.add(g);
  return { g, T: T_ };
}
var PX = [-4.25, -1.75, 0.55, 2.75];
function makePortions(parent, { x = PX, y = 1, s = 0.155 } = {}) {
  const N = 1e3, NN = 1111, c = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), flesh("#fff", { inst: true, gloss: 0.2, glow: 0.1 }), NN), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = V(), col = new T.Color(), G = new T.Color("#5fb63a"), O = new T.Color("#ff7a1e"), SP = ["#5fb63a", "#f0a45a", "#e0b03a", "#8fae4a"].map((h) => new T.Color(h));
  c.frustumCulled = false;
  c.castShadow = true;
  for (let i = 0; i < NN; i++) c.setColorAt(i, G);
  parent?.add(c);
  c.userData.fit = false;
  const spot = (i, k) => {
    const n = [1e3, 100, 10, 1][k], j = Math.floor(i / [1, 10, 100, 1e3][k]), w = [10, 5, 5, 1][k], d = [10, 5, 2, 1][k];
    void n;
    return [x[k] + (j % w - (w - 1) / 2) * s * 1.04, y + (Math.floor(j / (w * d)) + 0.5) * s * 1.04, 0.55 + (Math.floor(j / w) % d - (d - 1) / 2) * s * 1.04];
  };
  return { c, draw(k, u, all = false) {
    q.identity();
    for (let i = N; i < NN; i++) {
      const n = i - N, l = n < 100 ? 1 : n < 110 ? 2 : 3, a = spot(l === 1 ? n * 10 : l === 2 ? (n - 100) * 100 : 0, l), z = all ? s * (1 + (l > 1 ? 0.6 * (l - 1) : 0)) : 0;
      m.compose(p.set(a[0], a[1], a[2]), q, S3.set(z, z, z));
      c.setMatrixAt(i, m);
      c.setColorAt(i, SP[l]);
    }
    const step = [1, 10, 100, 1e3];
    for (let i = 0; i < N; i++) {
      let vis = 1, P = null;
      const live = i % step[k] === 0;
      if (!live) {
        m.makeScale(0, 0, 0);
        c.setMatrixAt(i, m);
        continue;
      }
      const a = spot(i, k);
      col.copy(SP[k]);
      if (u > 0 && k < 3) {
        const go = i % step[k + 1] === 0, del = i / N * 0.35 + i * 7919 % 97 / 97 * 0.15, v = clamp((u - del) / 0.5, 0, 1);
        if (go) {
          const b = spot(i, k + 1), w = ease(v);
          P = [mix(a[0], b[0], w), mix(a[1], b[1], w) + Math.sin(w * 3.14) * 1.1, mix(a[2], b[2], w) + Math.sin(w * 3.14) * 0.6];
          col.lerp(SP[k + 1], w);
        } else {
          const h = i * 31 % 100 / 100;
          P = [mix(a[0], mix(x[k], x[k + 1], 0.5) + (h - 0.5) * 1.2, Math.min(1, v * 1.6)), a[1] + v * v * (2.6 + h * 1.4) + v * 0.5, a[2] + Math.sin(v * 5 + i) * 0.15];
          vis = 1 - clamp((v - 0.55) / 0.45, 0, 1);
          col.lerp(O, clamp(v * 2.4, 0, 1));
        }
        q.setFromEuler(e.set(v * 5, v * 4 + i, 0));
        if (v <= 0) {
          P = a;
          q.identity();
        }
      } else {
        P = a;
        q.identity();
      }
      const z = s * (1 + (k > 1 ? 0.6 * (k - 1) : 0)) * vis;
      m.compose(p.set(P[0], P[1], P[2]), q, S3.set(z, z, z));
      c.setMatrixAt(i, m);
      c.setColorAt(i, col);
    }
    c.instanceMatrix.needsUpdate = true;
    c.instanceColor.needsUpdate = true;
  } };
}
var PLACE = { air: [-1.6, 5], weed: [-4.2, 2.1], tad: [-1.9, 1.75], mud: [-2.7, 0.62], coal: [1.5, 0.42], town: [3.1, 2.4] };
function makeLand(parent) {
  const g = new T.Group();
  parent?.add(g);
  mesh(box(9.2, 0.42, 1.7, 0.08), matte("#5a4a3a", { bump: 1 }), -0.95, 0.21, 0, g);
  const co = mesh(box(3.6, 0.34, 1.74, 0.05), matte("#26262a", { bump: 1.6, gloss: 0.7 }), 1.75, 0.43, 0.01, g);
  void co;
  mesh(box(5.6, 0.34, 1.72, 0.08), matte("#7a5a3a", { bump: 1.3 }), -2.72, 0.56, 0, g);
  mesh(box(3.6, 1, 1.72, 0.08), matte("#a8794a", { bump: 1, grain: ["#8f6438", [1, 5, 1]] }), 1.75, 1.08, 0, g);
  mesh(box(3.6, 0.12, 1.74, 0.05), matte("#6fb23a", { bump: 1.2 }), 1.75, 1.62, 0, g);
  const w = mesh(new T.BoxGeometry(5.5, 2, 1.55), syrup("#9fdcf6", "#3f94cc", { a: 0.3, glow: 0.1 }), -2.72, 1.72, 0, g);
  w.castShadow = false;
  w.renderOrder = 5;
  const gl = mesh(new T.BoxGeometry(5.6, 2.3, 1.66), clear("#e6f6fb", { a: 0.03, edge: 0.5 }), -2.72, 1.86, 0, g);
  gl.castShadow = false;
  gl.renderOrder = 9;
  const we = makeWeed({ s: 1.35, n: 6 }), ta = makeTadpole({ s: 0.95 });
  we.g.position.set(-4.25, 0.7, 0);
  g.add(we.g);
  ta.g.children[1].visible = false;
  ta.g.position.set(-1.9, 1.3, 0.2);
  ta.g.rotation.y = -0.4;
  g.add(ta.g);
  const dead = [0, 1, 2, 3, 4].map((i) => {
    const m = mesh(lump(0.16, 0.035, 0.07), matte(i % 2 ? "#8a6a32" : "#6f5528"), -3.5 + i * 0.42, 0.76, 0.35 + i % 2 * 0.2, g);
    m.rotation.y = i;
    return m;
  });
  void dead;
  const br = matte("#b5583f", { bump: 0.5 }), st = new T.Group();
  mesh(box(1.1, 0.75, 0.8, 0.04), matte("#e8dcc4"), 0, 0.37, 0, st);
  mesh(box(1.2, 0.1, 0.9, 0.03), br, 0, 0.78, 0, st);
  for (const x of [-0.26, 0.24]) {
    mesh(new T.CylinderGeometry(0.11, 0.15, 1.1, 22), br, x, 1.35, 0, st);
    mesh(new T.CylinderGeometry(0.115, 0.12, 0.14, 22), matte("#f2efe8"), x, 1.8, 0, st);
  }
  for (const x of [-0.32, 0, 0.32]) mesh(box(0.18, 0.22, 0.02, 0.01), flesh("#ffd98a", { glow: 0.7 }), x, 0.42, 0.41, st);
  st.position.set(3, 1.66, 0);
  st.scale.setScalar(0.92);
  g.add(st);
  const cl = [[-1.6, 5.25, 0.55], [-2.15, 5.1, 0.4], [-1.05, 5.08, 0.42], [-1.6, 5, 0.46]].map(([x, y, r]) => mesh(lump(r * 1.25, r * 0.8, r * 0.7), M("#ffffff", { gloss: 0.1, deep: "#c4d8e6" }), x, y, -0.5, g)), sm = crowd(16, new T.SphereGeometry(1, 12, 9), flesh("#fff", { inst: true, gloss: 0.05 }), g);
  return { g, tick(t, burn = 0) {
    we.tick(t);
    ta.tick(t);
    cl.forEach((m, i) => {
      m.position.x += Math.sin(t * 0.4 + i) * 6e-4;
    });
    for (let i = 0; i < 16; i++) {
      const q = (t * 0.25 + i / 16) % 1;
      burn > 0.05 ? sm.set(i, 3 + (i % 2 ? 0.24 : -0.26) * 0.92 - q * q * 1.4, 3.42 + q * 1.8, 0, (0.06 + q * 0.2) * burn * Math.min(1, (1 - q) * 3), "#c9ced2") : sm.off(i);
    }
    sm.done?.();
  } };
}
function makeAtom(parent, r = 0.22) {
  const g = new T.Group(), m = mesh(new T.SphereGeometry(r, 36, 26), M("#33383f", { gloss: 1 }), 0, 0, 0, g);
  for (const k of [-1, 1]) {
    const w = mesh(new T.SphereGeometry(r * 0.26, 16, 12), M("#ffffff", { gloss: 1 }), k * r * 0.36, r * 0.2, r * 0.84, g), p = mesh(new T.SphereGeometry(r * 0.13, 12, 10), M("#14100e", { gloss: 1.5 }), k * r * 0.34, r * 0.2, r * 1.06, g);
    void w;
    void p;
  }
  const O = [-1, 1].map((k) => mesh(new T.SphereGeometry(r * 0.82, 30, 22), M("#e2483a", { gloss: 1 }), k * r * 1.45, 0, 0, g));
  parent?.add(g);
  g.traverse((o) => {
    if (o.isMesh) o.renderOrder = 11;
  });
  void m;
  return { g, gas(k) {
    O.forEach((o) => {
      o.scale.setScalar(Math.max(1e-3, k));
      o.visible = k > 0.02;
    });
  } };
}
function makeFarm(parent) {
  const g = new T.Group();
  parent?.add(g);
  const W = 5.9, H = 3.3, cx = 0.55;
  mesh(box(W + 0.4, 0.3, 1.9, 0.1), wood(), cx, 0.15, 0, g);
  mesh(box(W, 0.22, 1.6, 0.1), matte("#a08458", { bump: 1.1 }), cx, 0.4, 0, g);
  const bk = mesh(box(W, H, 0.06, 0.04), flesh("#8fd0ee", { deep: "#2f7fb0", gloss: 0.1, glow: 0.1 }), cx, 0.4 + H / 2, -0.84, g), w = mesh(new T.BoxGeometry(W, H - 0.15, 1.5), syrup("#a4def6", "#3f9ad0", { a: 0.18, glow: 0.1 }), cx, 0.4 + H / 2, 0, g), gl = mesh(new T.BoxGeometry(W + 0.1, H + 0.1, 1.62), clear("#e6f6fb", { a: 0.03, edge: 0.5 }), cx, 0.4 + H / 2, 0, g);
  w.castShadow = gl.castShadow = false;
  w.renderOrder = 5;
  gl.renderOrder = 9;
  mesh(box(2.9, 3.55, 1.7, 0.1), matte("#8a5f3a", { bump: 1.2, grain: ["#6f4a2a", [1, 5, 1]] }), -4.05, 1.78, 0, g);
  mesh(box(2.94, 0.14, 1.74, 0.05), matte("#9a7446", { bump: 1.3 }), -4.05, 3.6, 0, g);
  const wh = crowd(110, new T.CylinderGeometry(0.012, 0.018, 1, 5).translate(0, 0.5, 0), flesh("#fff", { inst: true }), g), er = crowd(110, lump(1, 2.6, 1, null, 10), flesh("#fff", { inst: true, bump: 1 }), g), al = crowd(130, new T.SphereGeometry(1, 9, 7), flesh("#fff", { inst: true, sss: 1 }), g), rn = crowd(90, new T.CylinderGeometry(0.012, 0.012, 0.26, 5), new T.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: 0.8 }), g), pe = crowd(46, new T.SphereGeometry(1, 8, 6), flesh("#fff", { inst: true, gloss: 0.4 }), g), cl = [[-3.9, 6, 0.55], [-3.2, 5.9, 0.42], [-4.6, 5.88, 0.4], [0.2, 6, 0.55], [0.95, 5.88, 0.42], [-0.5, 5.88, 0.42]].map(([x, y, r]) => mesh(lump(r * 1.35, r * 0.75, r * 0.7), M("#ffffff", { gloss: 0.1 }), x, y, -0.6, g)), fi = makeSchool(12, g), A = new T.Color("#3f9ad0"), B = new T.Color("#4f8a1c"), A2 = new T.Color("#8fd0ee"), B2 = new T.Color("#7faa3a"), cc = new T.Color(), weed = [makeWeed({ s: 1.2 }), makeWeed({ s: 1 })];
  weed.forEach((q, i) => {
    q.g.position.set(cx + (i ? 2.3 : -2.2), 0.5, -0.3);
    g.add(q.g);
  });
  let gr = 0.5, dk = 0;
  const sink = [];
  return { g, set(p, t, f = 0.016, crop = 0) {
    const a = clamp(p.A / 1.2, 0, 1), k = clamp((a - 0.12) * 1.25, 0, 1);
    w.material.uniforms.b_.value.copy(A).lerp(B, k);
    w.material.uniforms.a_.value.copy(A2).lerp(B2, k);
    w.material.uniforms.a && (w.material.uniforms.a.value = 0.18 + k * 0.5);
    bk.material.uniforms.c.value.copy(A2).lerp(B2, k);
    gr += (0.3 + p.f * 0.11 - gr) * 0.04;
    dk += ((p.rain ? 1 : 0) - dk) * 0.06;
    for (let i = 0; i < 110; i++) {
      const x = -5.35 + i % 14 * 0.2 + i % 3 * 0.03, z = -0.68 + Math.floor(i / 14) * 0.19, h = gr * (0.8 + i * 0.37 % 1 * 0.4), sw = Math.sin(t * 1.6 + x * 2) * 0.07;
      wh.set(i, x, 3.66, z, S3.set(1, h, 1), crop > 25 ? "#d8b04a" : "#8fb84a", Q.setFromEuler(E.set(0, 0, sw)));
      er.set(i, x - sw * h, 3.66 + h, z, 0.038, crop > 25 ? "#e8bc4a" : "#a8c85a", Q);
    }
    wh.done?.();
    er.done?.();
    const na = Math.round(k * 130);
    for (let i = 0; i < 130; i++) i < na ? al.set(i, cx + Math.sin(i * 12.9 + t * 0.1) * (W / 2 - 0.2), 3.55 - (i * 0.617 % 1) ** 2 * 2.6 + Math.sin(t + i) * 0.03, 0.72 - i % 7 * 0.1, 0.05 + i % 4 * 0.014, i % 3 ? "#5f9a22" : "#86bc34") : al.off(i);
    al.done?.();
    for (let i = 0; i < 90; i++) {
      const q = (t * 1.5 + i * 0.618) % 1;
      dk > 0.1 ? rn.set(i, -5.4 + i * 0.731 % 1 * 8.8, 5.8 - q * 2.2, (i % 5 - 2) * 0.25, Math.min(1, dk * 1.4), "#5fa8e0") : rn.off(i);
    }
    rn.done?.();
    cl.forEach((m) => {
      m.material.uniforms.c.value.set("#ffffff").lerp(cc.set("#7f8c98"), dk);
      m.scale.setScalar(0.75 + 0.35 * dk);
    });
    const np = Math.round(p.f * 9);
    for (let i = 0; i < 46; i++) {
      const flow = dk > 0.2 && i % 2;
      if (i >= np) {
        pe.off(i);
        continue;
      }
      if (flow) {
        const q = (t * 0.5 + i * 0.21) % 1;
        pe.set(i, mix(-3.4, -1.9 + i % 5 * 0.3, q), 3.75 - q * q * 1.6, 0.55, 0.045, "#ffffff");
      } else pe.set(i, -5.3 + i * 0.43 % 1 * 2.5, 3.72, 0.1 + i * 0.29 % 1 * 0.7, 0.045, "#ffffff");
    }
    pe.done?.();
    for (let i = 0; i < 12; i++) {
      if (i < p.fish) {
        sink[i] = 0;
        const gasp = clamp((5.5 - p.O) / 3, 0, 1), s = t * (0.5 - gasp * 0.25) + i * 2.1, x = cx + Math.sin(s + i) * (2 + i % 3 * 0.3), y = mix(1.1 + i % 5 * 0.45, 3.25, gasp) + Math.sin(s * 1.7) * 0.12, d = Math.cos(s + i) > 0 ? 0 : Math.PI;
        fi.set(i, x, y, -0.2 + i % 4 * 0.15, 0.72, d, gasp * 0.5);
      } else {
        sink[i] = (sink[i] || 0) + f;
        const x = cx + Math.sin(i * 3.1) * 2.3;
        sink[i] < 6 ? fi.set(i, x, Math.min(3.5, 2.2 + sink[i] * 0.8), 0.3, 0.72 * clamp((6 - sink[i]) / 1.5, 0, 1), 0, Math.PI) : fi.off(i);
      }
    }
    fi.done();
    weed.forEach((q) => q.tick(t));
  } };
}
var createLakeFilm = makeStory([
  (k) => {
    k.title("Who eats whom");
    const g = k.add(new T.Group()), K4 = ["algae", "flea", "small", "heron"], A = K4.map((n) => MAKE[n]()), P = [[-3.7, 0], [-1.25, 0], [1.2, 0], [3.6, 0]], ph = [[-1.3, 0.7], [1.2, 0.7], [1.2, -2.3], [-1.3, -2.3]], ar = [0, 1, 2].map((i) => arrow([[-2.95 + i * 2.45, -0.2, 0.2], [-2.5 + i * 2.45, 0, 0.2], [-2.05 + i * 2.45, -0.2, 0.2]], "#e0922a", g, 0.05)), pa = [[[-0.55, 1.5, 0.3], [0, 1.65, 0.3], [0.4, 1.5, 0.3]], [[1.3, 0.35, 0.3], [1.4, 0, 0.3], [1.3, -0.4, 0.3]], [[0.5, -1.4, 0.3], [0, -1.25, 0.3], [-0.4, -1.4, 0.3]]].map((q) => arrow(q, "#e0922a", g, 0.05));
    A.forEach((a) => {
      a.g.rotation.y = -0.5;
      g.add(a.g);
    });
    ["Makes food from light", "Eats plants", "Hunts plant eaters", "Hunts the hunters"].forEach((n, i) => {
      const l = k.note(g, n, P[i][0], -2.05, i * 1.8 + 0.6, 0.72, ["#4f9a3a", "#3f8fc8", "#e0922a", "#c8503a"][i]);
      l.tallTo = [ph[i][0] * 0.85, ph[i][1] - 0.32 - i % 2 * 0.42];
    });
    return (u, t) => {
      const w = k.tall;
      ar.forEach((a, i) => {
        a.visible = !w && u > i * 1.8 + 1.6;
      });
      pa.forEach((a, i) => {
        a.visible = w && u > i * 1.8 + 1.6;
      });
      A.forEach((a, i) => {
        const e = ease(clamp((u - i * 1.8) / 0.7, 0, 1)), [x, y] = w ? ph[i] : P[i];
        a.g.position.set(x, y - (w ? 0 : 1.55), 0);
        a.g.scale.setScalar(Math.max(1e-3, e) * (w ? 0.92 : 1.25) * (i === 3 ? 1.15 : 1));
        a.tick(t);
      });
    };
  },
  (k) => {
    k.title("Only a tenth is passed on");
    const g = k.add(new T.Group()), wx = [-3.3, -0.5, 2, 3.9], p = makePortions(g, { x: wx, y: -1.6, s: 0.17 }), A = ["algae", "flea", "small", "pike"].map((n) => {
      const a = MAKE[n]();
      a.g.rotation.y = -0.5;
      g.add(a.g);
      return a;
    });
    const l = ["1,000", "100", "10", "1"].map((n, i) => {
      const q = k.note(g, n, wx[i], -2.1, i * 2.2 + 0.3, 0.95, "#4f9a3a");
      q.tallTo = [wx[i] * 0.62, -2.1];
      return q;
    });
    void l;
    k.tag(g, "Heat", "from moving and living", () => [k.tall ? -0.9 : -1.6, 1.1], [1.6, 1.9], 1.6, "#e8622a", { tallTo: [0.6, 2.5] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.62 : 1);
      g.position.y = k.tall ? -0.4 : 0;
      const c = Math.min(2, Math.floor(u / 2.4)), v = clamp((u - c * 2.4 - 0.5) / 1.7, 0, 1);
      u < 7.3 ? p.draw(c, v) : p.draw(0, 0, true);
      A.forEach((a, i) => {
        const e = ease(clamp((u - (i ? i * 2.4 - 0.9 : 0)) / 0.6, 0, 1));
        a.g.position.set(wx[i], [0.45, -0.75, -0.95, -1][i], 0);
        a.g.scale.setScalar(Math.max(1e-3, e));
        a.tick(t);
      });
    };
  },
  (k) => {
    k.title("Carbon goes round and round");
    const g = k.add(new T.Group()), L = makeLand(g), at = makeAtom(g, 0.2), P = [PLACE.air, PLACE.weed, PLACE.tad, PLACE.air, PLACE.weed, PLACE.mud, PLACE.coal, PLACE.town, PLACE.air];
    k.note(g, "Air", -0.1, 5.35, 0.3, 1.1, "#2f86de").tallTo = [-0.1, 5.35];
    k.note(g, "Plants", -4.7, 3.9, 1.5, 1, "#4f9a3a").tallTo = [-4.2, 4.35];
    k.note(g, "Animals", -1.7, 3.35, 2.6, 1, "#e0922a").tallTo = [-1, 3.3];
    k.note(g, "Coal and oil", 1.6, 0.42, 5.5, 1, "#8a949e").tallTo = [1, -0.45];
    k.note(g, "Burning", 3.1, 4.6, 6.8, 1, "#e8622a").tallTo = [3.3, 4.9];
    return (u, t) => {
      const w = k.tall, s = w ? 0.52 : 0.88;
      g.scale.setScalar(s);
      g.position.set(w ? 0.4 : 0.6, w ? -1.3 : -2.55, 0);
      const q = u * 0.85 % 8.6, i = Math.min(7, Math.floor(q)), v = ease(clamp((q - i) * 1.25, 0, 1)), a = P[i], b = P[i + 1];
      L.tick(t, i >= 6 ? 1 : 0);
      at.g.position.set(mix(a[0], b[0], v), mix(a[1], b[1], v) + Math.sin(v * 3.14) * (i === 5 ? 0 : 0.5), 1.1);
      at.gas(i === 0 || i === 3 ? 1 - v : i === 2 || i === 7 ? v : 0);
    };
  }
]);

// app/labs/lake-biology.js
var LIFE = { algae: ["Green algae", 0], weed: ["Waterweed", 0], flea: ["Water flea", 1], snail: ["Pond snail", 1], tad: ["Tadpole", 1], small: ["Small fish", 2], larva: ["Dragonfly larva", 2], pike: ["Pike", 3], heron: ["Heron", 3] };
var LEVEL = ["Makes food from light", "Eats plants", "Hunts plant eaters", "Hunts the hunters"];
var EATS = [["algae", "flea"], ["algae", "snail"], ["algae", "tad"], ["weed", "snail"], ["flea", "small"], ["tad", "larva"], ["flea", "larva"], ["small", "pike"], ["small", "heron"], ["tad", "small"], ["pike", "heron"]];
var HOW = { light: "The plant builds sugar with light", eat: "It is eaten", breathe: "It is breathed out", rot: "The plant dies and rots", press: "Pressed for millions of years", burn: "It is burned" };
var ROAD = [["air", "weed", "light"], ["weed", "tad", "eat"], ["tad", "air", "breathe"], ["air", "weed", "light"], ["weed", "mud", "rot"], ["mud", "coal", "press"], ["coal", "air", "burn"]];
var LONG = 45;
var FISH0 = 12;
var RAINS = [[9, 12], [21, 24], [33, 37]];
var newPond = () => ({ N: 0.12, A: 0.15, O: 9, f: 1, crop: 0, fish: FISH0, t: 0, die: 0 });
function pondStep(p, dt) {
  p.t += dt;
  const rain = RAINS.some(([a, b]) => p.t > a && p.t < b);
  p.rain = rain;
  p.N += (p.f * (rain ? 0.085 : 0.016) - p.N * 0.11 - 0.1 * p.A * p.N) * dt;
  p.A += (p.A * (1.9 * p.N / (p.N + 0.35) - 0.42 - 0.35 * p.A) + 4e-3) * dt * 0.55;
  p.A = Math.max(0.04, Math.min(1.3, p.A));
  const aim = 9.6 - 9.2 * Math.max(0, p.A - 0.28);
  p.O += (aim - p.O) * dt * 0.45;
  p.O = Math.max(0, p.O);
  p.crop += dt * [0, 0.75, 1.3, 1.7, 1.95, 2.05][p.f];
  if (p.O < 3.5 && p.fish > 0) {
    p.die += dt * (3.5 - p.O) * 0.7;
    if (p.die > 1) {
      p.die = 0;
      p.fish--;
      p.lost = 1;
    }
  }
  return p;
}
var score = (p) => Math.max(0, Math.round(p.crop) - 5 * (FISH0 - p.fish));

// app/labs/lake-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>In a pond everything is connected: food, energy, carbon and even the fertiliser from the field next door.</p></div>
<div><h3>How the rounds work</h3><p><b>Who eats whom?</b> Put nine living things on four levels.</p><p><b>A thousand portions:</b> three guesses about how much energy arrives at the top.</p><p><b>Follow the atom:</b> say how a carbon atom gets from place to place.</p><p><b>Pond keeper:</b> 45 seconds. Fertiliser helps the wheat, but rain washes it into the pond.</p></div>
<div><h3>Three things to try</h3><ul><li><b>A web of string:</b> every pupil is a living thing. A string goes from food to eater. Who feels it when one lets go?</li><li><b>Look at pond water</b> with a magnifying glass and draw what moves.</li><li><b>Pond keeper with zero</b> fertiliser, then with five. What happens to wheat and fish?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why are there so few herons and so many algae?</li><li>Where does the energy go that is not passed on?</li><li>Why do the fish die, although it is the algae that grow?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Children go to a pond only with an adult. Put all animals back into the water they came from and wash your hands.</p></div>
<div><h3>Where it fits</h3><p>Grade 5: food webs and matter (NGSS 5-LS2-1, 5-PS3-1). Middle school: energy and matter in ecosystems, changes in ecosystems (MS-LS2-3, MS-LS2-4). High school: energy pyramid, carbon cycle, human influence (HS-LS2-4, HS-LS2-5, HS-LS2-7). In Georgia: food chains, cycles and protection of nature in basic school and in the exam programme.</p></div>
<div><h3>What is real and what is simplified</h3><p>Real animals often eat on more than one level: a pike also eats tadpoles, a heron also eats frogs. Bacteria and fungi, which break down everything dead, belong to every level. About a tenth of the energy reaches the next level; measured values lie between about 5 and 20 percent. The road of the atom is one of very many. Coal comes mostly from ancient swamps. In the pond game algae take food out of the water, dead algae are eaten by bacteria, and these use up the oxygen. All of this takes weeks in real life. The numbers are chosen for the game, the order of events is real.</p></div>`;
var LEARNED = ["Plants make food from light, and all others live on them.", "Only about a tenth of the energy reaches the next level.", "Too much fertiliser makes algae grow, and the fish lose their oxygen."];
var ASK = [{ q: "Who makes the food for the whole pond?", right: "Algae and plants", wrong: ["The heron", "The mud"], why: "They build sugar from light, water and carbon dioxide." }, { q: "Where does most of the energy go?", right: "It leaves as heat", wrong: ["Into the next animal", "It stays in the plant"], why: "Moving, breathing and keeping alive turn food into heat." }, { q: "What is in the bubble you breathe out?", right: "Carbon from your food", wrong: ["Only oxygen", "Nothing"], why: "Your body burns food slowly. The carbon leaves as carbon dioxide." }, { q: "Why do fish die when too many algae grow?", right: "The oxygen is used up", wrong: ["Algae are poisonous", "The water gets cold"], why: "Bacteria eat the dead algae and use up the oxygen." }];
var NAMES = Object.keys(LIFE);
var SLOT = { 0: [-3.2, 0.1], 1: [-3.9, -1.55, 0.8], 2: [-2.7, -0.4], 3: [-2.45, -0.55] };
var WAY = Object.keys(HOW);
var WHERE = { air: "the air", weed: "the plant", tad: "the tadpole", mud: "the mud", coal: "the coal", town: "the power station" };
var lake_lab_default = kitLab({
  id: "lake",
  sunny: true,
  title: "Build a pond",
  blurb: "Everything here is connected.",
  topic: "Food webs, energy, carbon cycle, fertiliser",
  subject: "Biology",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createLakeFilm, at: [10, 19], end: 31, captions: [[0, "Algae catch the light and make food. Animals eat algae, other animals eat these. Every arrow points from the food to the eater."], [10, "Of 1,000 portions only about 100 end up in the next body. The rest was used for moving and living, and leaves as heat."], [19, "Plants take carbon from the air. Animals eat it and breathe it out again. Some is buried and becomes coal. When we burn it, it returns to the air."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["web", "energy", "atom", "farm"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.7, lift: 3.1, bounds: [11, 6, 3.1], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K, X = playSet(c, K);
    const sr = makeStairs(G.web), it = NAMES.map((k) => {
      const m = MAKE[k](), g = new T2.Group();
      m.g.rotation.y = -0.5;
      g.add(m.g);
      g.userData = { mouth: 0.5, hit: [0.95, 1.45] };
      const q = H.add("l_" + k, g, { kind: "drop", name: LIFE[k][0], contact: false, quiet: true });
      q.k = k;
      q.m = m;
      q.box = g;
      q.lv = LIFE[k][1];
      const same = NAMES.filter((n) => LIFE[n][1] === q.lv), i = same.indexOf(k);
      q.at = [SLOT[q.lv][i], TREAD[q.lv][2] + 0.02];
      const sp = new T2.Group();
      G.web.add(sp);
      q.sp = sp;
      return q;
    }), lb = LEVEL.map((n, i) => {
      const l = label(0.33, 900, 86);
      l.say(n);
      l.position.set(TREAD[i][0], TREAD[i][2] - 0.11, 0.72);
      G.web.add(l);
      return l;
    }), nl = [0, 1].map(() => {
      const l = label(0.32, 620, 88);
      G.web.add(l);
      return l;
    }), many = Array.from({ length: 7 }, () => {
      const q = makeFlea({ s: 0.5 });
      G.web.add(q.g);
      return q;
    }), by = (k) => it.find((q) => q.k === k), ln = EATS.map(([a, b]) => {
      const p = by(a).at, q = by(b).at, x0 = p[0] + (q[0] - p[0]) * 0.18, y0 = p[1] + 1.05, x1 = q[0] + (p[0] - q[0]) * 0.1, y1 = q[1] - 0.02, eq = LIFE[a][1] === LIFE[b][1];
      const m = arrow2(eq ? [[p[0] + 0.62, p[1] + 0.45, 0.8], [(p[0] + q[0]) / 2 + 0.1, p[1] + 0.52, 0.8], [q[0] - 0.5, p[1] + 0.45, 0.8]] : [[x0, y0, 0.75], [(x0 + x1) / 2 + (q[0] > p[0] ? -0.12 : 0.12), (y0 + y1) / 2, 0.95], [x1, y1, 0.85]], ["#7ed04a", "#5fc0f0", "#ffb04a", "#ff7a5a"][LIFE[a][1]], G.web, 0.04);
      m.visible = false;
      return m;
    });
    const po = makePortions(G.energy, { y: 1.02 }), an = ["algae", "flea", "small", "pike"].map((k, i) => {
      const p = pillar(1, [1.05, 0.72, 0.66, 0.66][i], G.energy);
      p.position.set(PX[i], 0, 0.55);
      const m = MAKE[k]();
      m.g.rotation.y = -0.5;
      m.g.position.set(PX[i], [3, 2.1, 1.85, 1.75][i], 0.5);
      m.g.scale.multiplyScalar(1.05);
      G.energy.add(m.g);
      return m;
    }), en = PX.map((x, i) => {
      const l = label(0.5, 520, 90);
      l.position.set(x, 0.55, 1.5);
      G.energy.add(l);
      return l;
    });
    const ld = makeLand(G.atom), at = makeAtom(G.atom, 0.25), pl = [["Air", -1.6, 5.3], ["Coal", 1.4, 0.3], ["Mud", -0.75, 0.56], ["Power station", 3, 1.35]].map(([n, x, y]) => {
      const l = label(0.36, 620, 88);
      l.say(n);
      l.position.set(x, y, 1);
      G.atom.add(l);
      return l;
    });
    void pl;
    const fa = makeFarm(G.farm), o2 = label(0.46, 760, 88), sc = label(0.55, 760, 90), rl = label(0.46, 760, 88), wl = label(0.4, 560, 88);
    o2.position.set(1.7, 4.3, 0.8);
    sc.position.set(-0.9, 5, 0.6);
    rl.position.set(-3.95, 5.1, 0.7);
    wl.position.set(-4.05, 2.3, 0.95);
    G.farm.add(o2, sc, rl, wl);
    let left = [], put = {}, bad = {}, good = 0, end = 0, gone = 0, stage_ = 0, fu = 0, ri = 0, ok = 0, mv = 0, opt = [], P = newPond(), blink = 0;
    const place = (k, l) => {
      if (S.phase !== "sort" || put[k]) return;
      if (LIFE[k][1] === l) {
        put[k] = 1;
        if (!bad[k]) good++;
        const q = by(k);
        X.good(q.at[0], q.at[1] + 0.6, 0.8, 1.4, ["#a8f08a", "#8fd4ff", "#ffd08a", "#ffa08a"][l]);
        c.sound.note(392 * 2 ** (Object.keys(put).length * 2 / 12), 0.09, 1);
        left = left.filter((n) => n !== k);
        if (!left.length) {
          end = 0.01;
          c.chord(true, 523);
        }
      } else {
        bad[k] = 1;
        c.sound.pop(170, 0.15, 0.7);
        c.note(["It cannot make food from light.", "It does not eat plants.", "It is not on this level. What does it eat?", "Other animals hunt it. It is not at the top."][l], 2.6);
      }
      c.refresh();
      c.relay();
    }, options = () => {
      const r = ROAD[ri][2];
      opt = shuffle([r, ...shuffle(WAY.filter((w) => w !== r)).slice(0, 2)]);
    }, say = (h) => {
      if (S.phase !== "road" || mv) return;
      const y = h === ROAD[ri][2];
      if (y && !S.miss) ok++;
      if (!y) {
        S.miss = 1;
        c.sound.pop(170, 0.15, 0.7);
        c.note("Not this way. Try again!", 2);
        opt = opt.filter((o) => o !== h);
        c.refresh();
        return;
      }
      mv = 0.01;
      c.chord(true, 440 + ri * 40);
      c.refresh();
    }, give = (d) => {
      if (S.phase !== "keep") return;
      P.f = clamp2(P.f + d, 0, 5);
      c.sound.pop(300 + P.f * 70, 0.08, 1);
      c.refresh();
    }, soon = () => RAINS.some(([a]) => P.t > a - 3 && P.t < a);
    return {
      first: "web",
      views: (m) => m,
      modes: { web() {
        K.show("web");
        left = shuffle(NAMES);
        put = {};
        bad = {};
        good = 0;
        end = 0;
        gone = 0;
        c.go("sort");
      }, energy() {
        K.show("energy");
        stage_ = 0;
        fu = 0;
        c.go("e1");
      }, atom() {
        K.show("atom");
        ri = 0;
        ok = 0;
        mv = 0;
        S.miss = 0;
        options();
        c.go("road");
      }, farm() {
        K.show("farm");
        P = newPond();
        P.f = 1;
        c.go(c.runs.some((r) => r.k === "farm") ? "kready" : "k1");
      } },
      phases: {
        sort: { step: 1, items: () => left.slice(0, 2).map((k) => "l_" + k), next: () => left[0] ? { key: "l_" + left[0], to: K.target(by(left[0]).at[0], by(left[0]).at[1] + 0.7) } : null, hint: () => end ? "Every arrow points from the food to the eater. All of them start with green." : "Who eats what? Drag every living thing to its level.", buttons: [], stuck: "Is it green? Does it eat plants? Or does it hunt?" },
        w2: { step: 2, hint: "Now all small fish and larvae disappear. What happens to the green algae?", buttons: [["They become fewer", c.bet("q1", 1, "show")], ["They become more", c.bet("q1", 0, "show")], ["Nothing", c.bet("q1", 0, "show")]] },
        show: { step: 3, quiet: true, enter: () => {
          gone = 0.01;
        }, hint: "Nobody hunts the water fleas any more. They multiply and eat up the algae." },
        e1: { step: 1, enter: () => {
          stage_ = 0;
          fu = 0;
        }, hint: "Water fleas eat 1,000 portions of algae. How many portions end up in their bodies?", buttons: [["About 900", c.bet("q1", 0, "f1")], ["About 500", c.bet("q1", 0, "f1")], ["About 100", c.bet("q1", 1, "f1")]] },
        f1: { step: 1, quiet: true, enter: () => {
          fu = 0;
        }, hint: "Only about 100! The rest was needed for swimming and living. It leaves as heat." },
        e2: { step: 2, enter: () => {
          stage_ = 1;
          fu = 0;
        }, hint: "A pike gains 1 kilogram. How many kilograms of algae were needed for it?", buttons: [["3 kilograms", c.bet("q2", 0, "f2")], ["About 30", c.bet("q2", 0, "f2")], ["About 1,000", c.bet("q2", 1, "f2")]] },
        f2: { step: 2, quiet: true, enter: () => {
          fu = 0;
        }, hint: "100, then 10, then 1. That is why there are so few big hunters." },
        e3: { step: 3, enter: () => {
          stage_ = 3;
        }, hint: "One field of beans. When can it feed more people?", buttons: [["We eat the beans", c.bet("q3", 1, "f3")], ["Animals eat them, we eat the animals", c.bet("q3", 0, "f3")], ["It is the same", c.bet("q3", 0, "f3")]] },
        f3: { step: 3, quiet: true, hint: "When we eat the plants ourselves! Every step between loses about nine tenths." },
        road: { items: () => [], next: () => null, hint: () => mv ? `${HOW[ROAD[ri][2]]}.` : `${ri + 1} of ${ROAD.length}. A carbon atom goes from ${WHERE[ROAD[ri][0]]} to ${WHERE[ROAD[ri][1] === "air" && ROAD[ri][0] === "coal" ? "air" : ROAD[ri][1]]}. How?`, buttons: () => mv ? [] : opt.map((o) => [HOW[o], () => say(o)]), stuck: "Who takes carbon from the air? Who gives it back?" },
        k1: { hint: "Fertiliser helps the wheat to grow. When too much of it gets into the pond, what grows there?", buttons: [["Fish", c.bet("q1", 0, "kready")], ["Algae", c.bet("q1", 1, "kready")], ["Nothing", c.bet("q1", 0, "kready")]] },
        kready: { hint: "Algae! When they die, bacteria eat them and use up the oxygen. Grow much wheat, but keep the 12 fish alive for 45 seconds.", buttons: [["Start", "keep", true]] },
        keep: { hint: () => P.O < 4.5 ? "The fish gasp for air! Less fertiliser!" : P.rain ? "Rain washes the fertiliser into the pond!" : soon() ? "Dark clouds! Rain is coming …" : "Dry weather. The fertiliser stays on the field.", buttons: () => [["Less fertiliser", () => give(-1)], ["More fertiliser", () => give(1), true]], stuck: "Take the fertiliser away before the rain." },
        done: {}
      },
      targets: (i) => i.lv === void 0 ? [] : TREAD.map(([x, w, y], l) => K.target(x, y + 0.6, { near: true, r: w / 2 + 0.1, k: l, label: LEVEL[l], ry: 0.7 })),
      onDrop(i, tg) {
        place(i.k, tg.k);
      },
      onTap() {
      },
      layout: (q) => K.layout(q),
      tick(f, t, p) {
        X.tick(f, t);
        let lk = K.look(-1, 3);
        const hold = (q) => H.held === q || H.busy === q;
        blink += f;
        if (K.now === "web") {
          if (end) {
            end += f;
            if (end > 6 && p === "sort") c.go("w2");
          }
          if (gone) {
            gone += f;
            if (gone > 7.5 && p === "show") {
              const n = good + (S.q1 || 0);
              c.addRun({ k: "web", n });
              c.win({ web: 1, n });
            }
          }
          const lost = (k) => (k === "small" || k === "larva") && gone;
          it.forEach((q) => {
            q.m.tick(t);
            const to = put[q.k] ? q.sp : q.box;
            if (q.m.g.parent !== to) to.add(q.m.g);
            q.sp.visible = !!put[q.k];
            if (put[q.k]) {
              let s = 1;
              if (lost(q.k)) s = 1 - ease2(clamp2(gone / 1.2, 0, 1));
              if (q.k === "algae" && gone) s = 1 - 0.72 * ease2(clamp2((gone - 3) / 3, 0, 1));
              q.sp.position.set(q.at[0], q.at[1] + (end > 0 && end < 6 ? Math.max(0, Math.sin(end * 3 - q.lv * 1.1)) * 0.12 : 0), 0.05);
              q.sp.scale.setScalar(Math.max(1e-3, s));
            } else {
              const i = left.indexOf(q.k);
              if (!hold(q) && i < 2) K.at(q, i ? 4 : 2.5, 0.05, 1.5);
            }
          });
          ln.forEach((m, i) => {
            const [a, b] = EATS[i];
            m.visible = end > 0.6 + LIFE[a][1] * 1 && !lost(a) && !lost(b);
          });
          lb.forEach((l, i) => {
            l.visible = true;
            void i;
          });
          nl.forEach((l, i) => {
            const k = left[i];
            l.visible = p === "sort" && !!k;
            if (k) {
              l.say(LIFE[k][0]);
              l.position.set(i ? 4 : 2.5, 0.02, 2.35);
            }
          });
          many.forEach((q, i) => {
            const e = ease2(clamp2((gone - 1.4 - i * 0.25) / 0.5, 0, 1));
            q.g.visible = e > 0.01;
            q.g.position.set(-4.7 + i * 0.95, TREAD[1][2] + 0.02, 0.55);
            q.g.scale.setScalar(Math.max(1e-3, e) * 0.55);
            q.tick(t + i);
          });
          lk = K.look(-1.6, 3);
        }
        if (K.now === "energy") {
          an.forEach((q) => q.tick(t));
          if (p === "f1") {
            fu = Math.min(1, fu + f / 2.8);
            if (S.t > 5.2) c.go("e2");
          }
          if (p === "f2") {
            fu += f / 2.6;
            if (stage_ === 1 && fu > 1.15) {
              stage_ = 2;
              fu = 0;
            }
            if (S.t > 7.6) c.go("e3");
          }
          if (p === "f3" && S.t > 5) {
            const n = (S.q1 || 0) + (S.q2 || 0) + (S.q3 || 0);
            c.addRun({ k: "energy", n });
            c.win({ energy: 1, n });
          }
          const k = stage_, u = p === "f1" || p === "f2" ? clamp2(fu, 0, 1) : 0;
          po.draw(k, u);
          const reach = p === "e1" ? 0 : p === "f1" ? fu > 0.8 ? 1 : 0 : p === "e2" ? 1 : p === "f2" ? stage_ === 2 && fu > 0.8 ? 3 : stage_ === 2 || fu > 0.8 ? 2 : 1 : 3;
          en.forEach((l, i) => {
            l.visible = i <= reach;
            l.say(["1,000", "100", "10", "1"][i]);
          });
          lk = K.look(PX[Math.min(3, k + 1)], 2);
        }
        if (K.now === "atom") {
          const [a, b] = ROAD[Math.min(ri, ROAD.length - 1)];
          let q = PLACE[a], w = PLACE[b];
          if (mv) {
            mv += f;
            if (mv > 2.6) {
              mv = 0;
              ri++;
              S.miss = 0;
              if (ri >= ROAD.length) {
                ri = ROAD.length - 1;
                S.end = 1;
                c.addRun({ k: "atom", n: ok });
                c.win({ atom: 1, n: ok });
              } else {
                options();
                c.refresh();
              }
            }
          }
          const v = S.end ? 1 : ease2(clamp2(mv / 2, 0, 1)), via = a === "coal" ? PLACE.town : null;
          let x, y;
          if (via) {
            v < 0.5 ? (x = mix2(q[0], via[0], v * 2), y = mix2(q[1], via[1], v * 2)) : (x = mix2(via[0], w[0], v * 2 - 1), y = mix2(via[1], w[1], v * 2 - 1) + Math.sin((v * 2 - 1) * 3.14) * 0.4);
          } else {
            x = mix2(q[0], w[0], v);
            y = mix2(q[1], w[1], v) + Math.sin(v * 3.14) * (b === "coal" ? 0 : 0.5);
          }
          at.g.position.set(x, y + Math.sin(t * 2) * 0.05, 1.15);
          at.g.rotation.z = Math.sin(t * 1.6) * 0.15;
          at.gas(a === "air" ? 1 - v : b === "air" ? clamp2(v * 2 - (via ? 1 : 0.3), 0, 1) : 0);
          ld.tick(t, a === "coal" ? clamp2(v * 2 - 0.6, 0, 1) : 0);
          lk = K.look(x, y);
        }
        if (K.now === "farm") {
          if (p === "keep") {
            const h = P.fish;
            pondStep(P, f);
            if (P.fish < h) {
              c.sound.pop(140, 0.16, 0.7);
              c.refresh();
            }
            const m = [P.rain, soon(), P.O < 4.5].join();
            if (m !== S.m_) {
              S.m_ = m;
              c.refresh();
            }
            if (P.t >= LONG) {
              const n = score(P);
              c.addRun({ k: "farm", n });
              c.win({ farm: 1, n, crop: Math.round(P.crop), fish: P.fish });
            }
          }
          fa.set(P, t, f, P.crop);
          o2.say(`Oxygen: ${P.O.toFixed(1)}`);
          sc.visible = p === "keep" || p === "done";
          sc.say(`Points: ${score(P)}`);
          rl.visible = p === "keep";
          rl.say(P.rain ? "Rain!" : soon() ? "Rain is coming" : `${Math.max(0, Math.ceil(LONG - P.t))} s`);
          wl.say(`Fertiliser: ${P.f}`);
          lk = K.look(P.O < 5 ? 0.5 : -3, 2.5);
        }
        K.dim(f, 0.05);
        void damp;
        void FISH0;
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.web ? r.n === 10 ? "Ten out of ten!" : `${r.n} of 10 right.` : r.energy ? r.n === 3 ? "Three right guesses out of three!" : `${r.n} of 3 guesses were right.` : r.atom ? `Round trip done: ${r.n} of ${ROAD.length} at the first try!` : `${r.n} points for field and pond!`,
      after: (r) => r.web ? [["A thousand portions", "energy"], ["Pond keeper", "farm"]] : r.energy ? [["Follow the atom", "atom"], ["Pond keeper", "farm"]] : r.atom ? [["Pond keeper", "farm"], ["Again", "atom"]] : [["Again", "farm"], ["Follow the atom", "atom"]],
      next: [["Follow the atom", "Air, plant, animal, coal", "atom", "atom"], ["Pond keeper", "Much wheat and living fish", "farm", "farm"], ["How does it work?", "Food, energy, carbon", "film"]],
      card: (r) => r.web ? { n: r.n, unit: "", label: "of 10 right", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("web")), bars: [["Right", r.n, "#4fa62a"], ["Wrong", 10 - r.n, "#d8232f"]].map(([name, v, fill], i) => ({ name, v, text: String(v), fill, main: !i })), ask: ASK[0] } : r.energy ? { n: 10, unit: "%", label: "reach the next level", say: `Your class guessed ${r.n} of 3 right.`, bars: [["Next body", 10, "#4fa62a"], ["Heat and waste", 90, "#e8622a"]].map(([name, v, fill], i) => ({ name, v, text: `about ${v}%`, fill, main: !i })), ask: ASK[1] } : r.atom ? { n: r.n, unit: "", label: `of ${ROAD.length} at the first try`, say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("atom")), bars: [["Plant to animal to air", 1, "#4fa62a"], ["Plant to coal to air", 100, "#3a3a40"]].map(([name, v, fill], i) => ({ name, v, text: ["weeks to years", "millions of years"][i], fill, main: !i })), ask: ASK[2] } : { n: r.n, unit: "", label: "points", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("farm")), bars: [["Wheat", r.crop, "#e0b03a"], ["Dead fish, five points each", (FISH0 - r.fish) * 5, "#d8232f"]].map(([name, v, fill], i) => ({ name, v, text: String(v), fill, main: !i })), ask: ASK[3] },
      stats: () => K.now === "web" ? [[`${Object.keys(put).length} / 9`, "in place"], [String(good), "right"], [String(Object.keys(bad).length), "mistakes"]] : K.now === "energy" ? [["1,000", "algae"], ["10%", "passed on"], ["90%", "heat"]] : K.now === "atom" ? [[`${ri + 1} / ${ROAD.length}`, "way"], [String(ok), "right"], [ROAD[ri][0] === "air" ? "CO₂" : "C", "atom"]] : [[String(Math.round(P.crop)), "wheat"], [String(P.fish), "fish alive"], [P.O.toFixed(1), "oxygen"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "web" ? ["Who eats whom?", `${r.n} / 10`, r.n * 10, "#4fa62a"] : r.k === "energy" ? ["A thousand portions", `${r.n} / 3`, r.n * 33, "#e8622a"] : r.k === "atom" ? ["Follow the atom", `${r.n} / ${ROAD.length}`, r.n * 14, "#3a3a40"] : ["Pond keeper", String(r.n), clamp2(r.n * 1.5, 3, 100), "#2f86de"],
      debug: { put: (k, l) => place(k, l), right: () => left[0] && place(left[0], LIFE[left[0]][1]), way: () => say(ROAD[ri][2]), wrong: () => say(opt.find((o) => o !== ROAD[ri][2])), give, bot() {
        const w = P.rain || RAINS.some(([a]) => P.t > a - 1.8 && P.t < a) ? 0 : 4;
        if (P.f !== w) give(Math.sign(w - P.f));
      }, info: () => [S.phase, left, good, stage_, fu, ri, ok, mv, P] }
    };
  }
});
export {
  lake_lab_default as default
};
