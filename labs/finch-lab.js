// app/labs/finch-lab.js
import * as T2 from "three";
import { clamp as clamp2, damp, ease as ease2, mix as mix2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { label } from "../core/rice.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { playSet, wood as wood2, matte as matte2 } from "../core/play.js";
import { crowd as crowd2 } from "../core/jelly.js";
import { flesh as flesh2, halo } from "../core/hero.js";
import { lump as lump2 } from "../core/torso.js";
import { pillar } from "../core/parade.js";

// app/core/finch.js
import * as T from "three";
import { V, clamp, mix, ease, calm } from "../core/util.js";
import { mesh, box } from "../core/kit.js";
import { crowd } from "../core/jelly.js";
import { makeStory } from "../core/story.js";
import { flesh, syrup } from "../core/hero.js";
import { matte, wood, lathe } from "../core/play.js";
import { sweep, lump } from "../core/torso.js";
import { eye } from "../core/animals.js";
import { bin, BINS, flock, year, seeds, WILD } from "./finch-biology.js";
var Q = new T.Quaternion();
var E = new T.Euler();
var S3 = V();
var M = (h, o) => flesh(h, { gloss: 0.3, sss: 0.55, ...o });
var join = (...a) => {
  const p = [], n = [], ix = [];
  let o = 0;
  for (const g2 of a) {
    const P = g2.attributes.position, N = g2.attributes.normal, q = g2.index;
    for (let i = 0; i < P.count; i++) {
      p.push(P.getX(i), P.getY(i), P.getZ(i));
      n.push(N.getX(i), N.getY(i), N.getZ(i));
    }
    if (q) for (let i = 0; i < q.count; i++) ix.push(q.getX(i) + o);
    else for (let i = 0; i < P.count; i++) ix.push(i + o);
    o += P.count;
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(n, 3));
  g.setIndex(ix);
  return g;
};
function makeFinch(kind = "thick", { s = 1 } = {}) {
  const g = new T.Group(), b = new T.Group(), C = { thick: ["#4a3a30", "#8a7258"], thin: ["#7a8a4a", "#d8d08a"], long: ["#2f2a2c", "#5a4a48"] }[kind], bk = M(C[0], { bump: 0.5 }), be = M(C[1], { bump: 0.4 });
  g.add(b);
  mesh(lump(0.36, 0.29, 0.27, (x, y, z) => [x, y + 0.16 * x, z]), bk, -0.04, 0.44, 0, b);
  mesh(lump(0.3, 0.22, 0.23), be, 0.05, 0.37, 0, b);
  const h = new T.Group();
  h.position.set(0.24, 0.72, 0);
  b.add(h);
  mesh(lump(0.225, 0.21, 0.205), bk, 0, 0, 0, h);
  for (const k of [-1, 1]) eye(h, 0.1, 0.05, k * 0.165, 0.045, { ring: C[1] });
  const bm = M({ thick: "#c8a878", thin: "#d8a04a", long: "#3a3234" }[kind], { gloss: 0.8 }), up = new T.Group(), lo = new T.Group();
  up.position.set(0.17, -0.01, 0);
  lo.position.set(0.17, -0.05, 0);
  h.add(up, lo);
  const D = { thick: [0.13, 0.3], thin: [0.05, 0.3], long: [0.055, 0.52] }[kind], cone = (r, l, k) => {
    const q = new T.ConeGeometry(r, l, 20, 6, false, k > 0 ? 0 : Math.PI, Math.PI).rotateY(0).rotateZ(-Math.PI / 2).translate(l / 2, 0, 0), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / l;
      p.setY(i, p.getY(i) - (kind === "thick" ? 0.1 : 0.05) * u * u * l * (k > 0 ? 1 : -0.2));
    }
    q.computeVertexNormals();
    return q;
  };
  const cu = new T.ConeGeometry(D[0], D[1], 20, 6).rotateZ(-Math.PI / 2).translate(D[1] / 2 - 0.02, 0, 0), sq = (q, k) => {
    const p = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), u = Math.max(0, p.getX(i) / D[1]);
      p.setY(i, (k > 0 ? Math.max(y, -4e-3) : Math.min(y, 4e-3) * 0.75) - (kind === "thick" ? 0.055 : 0.035) * u * u);
    }
    q.computeVertexNormals();
    return q;
  };
  void cone;
  mesh(sq(cu.clone(), 1), bm, 0, 0, 0, up);
  mesh(sq(cu.clone(), -1), bm, 0, 0.02, 0, lo);
  const wg = [-1, 1].map((k) => {
    const w = new T.Group();
    w.position.set(0.02, 0.56, k * 0.2);
    mesh(lump(0.3, 0.16, 0.05, (x, y, z) => [x, y * (1 + 0.3 * x) - 0.15 * x * x, z]), bk, -0.14, -0.06, 0, w);
    mesh(lump(0.2, 0.06, 0.055), be, -0.1, -0.02, 0, w);
    b.add(w);
    return w;
  });
  const tl = mesh(lump(0.24, 0.035, 0.1), bk, -0.48, 0.38, 0, b);
  tl.rotation.z = -0.22;
  for (const k of [-1, 1]) {
    mesh(new T.CylinderGeometry(0.018, 0.018, 0.2, 8), bm, 0.02, 0.1, k * 0.09, g);
    for (const q of [-0.4, 0, 0.4]) mesh(new T.CapsuleGeometry(0.013, 0.1, 4, 8).rotateZ(Math.PI / 2), bm, 0.08, 0.015, k * 0.09 + q * 0.1, g).rotation.y = -q;
  }
  g.scale.setScalar(s);
  return { g, h, tick(t, fly = 0, peck = 0) {
    wg.forEach((w, i) => {
      w.rotation.x = (i ? -1 : 1) * fly * (0.9 + 0.8 * Math.sin(t * 34));
    });
    const o = Math.max(0, Math.sin(t * 5.2)) ** 6 * 0.12 + peck * 0.25 * Math.abs(Math.sin(t * 18));
    up.rotation.z = o;
    lo.rotation.z = -o;
    h.rotation.y = calm ? 0 : Math.sin(t * 0.9) * 0.25 * (1 - peck);
    h.rotation.z = -peck * 0.45;
    b.position.y = Math.abs(Math.sin(t * 2.2)) * 0.012;
  } };
}
function makeFood(kind, { s = 1 } = {}) {
  const g = new T.Group();
  if (kind === "seed") {
    const m = M("#a8763e", { bump: 1.2, gloss: 0.4 });
    mesh(lump(0.34, 0.28, 0.3), m, 0, 0.3, 0, g);
    for (const [x, y, z] of [[0.8, 0.5, 0.3], [-0.8, 0.5, 0.3], [0.3, 1, 0.2], [-0.4, 0.9, 0.5], [0.9, -0.1, 0.4], [-0.9, -0.1, 0.4], [0, 0.4, 1]]) {
      const c = mesh(new T.ConeGeometry(0.055, 0.22, 12), m, x * 0.36, 0.3 + y * 0.3, z * 0.33, g);
      c.quaternion.setFromUnitVectors(V(0, 1, 0), V(x, y, z).normalize());
    }
  }
  if (kind === "grub") {
    const m = matte("#6f4c30", { bump: 1.6, grain: ["#4a3020", [6, 1, 6]] });
    mesh(new T.CylinderGeometry(0.42, 0.48, 1, 30).translate(0, 0.5, 0), m, 0, 0, 0, g);
    mesh(new T.CylinderGeometry(0.4, 0.42, 0.04, 30), matte("#d8b080", { grain: ["#a87a4a", [9, 1, 9]] }), 0, 1.01, 0, g);
    mesh(lump(0.075, 0.26, 0.04), flesh("#1c1008", { gloss: 0.05 }), -0.3, 0.55, 0.33, g).rotation.y = -0.75;
    for (let i = 0; i < 5; i++) mesh(lump(0.052, 0.05, 0.05), M(i === 4 ? "#c8803a" : "#f2e0b0", { gloss: 0.9 }), -0.325, 0.42 + i * 0.068, 0.355, g);
  }
  if (kind === "flower") {
    const m = matte("#5a9a4a", { grain: ["#3f7a34", [4, 4, 4]] });
    mesh(lump(0.42, 0.56, 0.2), m, 0, 0.52, 0, g);
    const c = crowd(26, new T.CylinderGeometry(6e-3, 0.01, 0.13, 5), flesh("#fff", { inst: true }), g);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, r = Math.sqrt(i / 26) * 0.85;
      c.set(i, Math.cos(a) * r * 0.4, 0.52 + Math.sin(a) * r * 0.52, 0.2, 1, "#f4ecc8", Q.setFromEuler(E.set(1.2, 0, i)));
    }
    c.done?.();
    const f = new T.Group();
    f.position.set(-0.18, 1.08, 0.06);
    f.rotation.z = 0.55;
    mesh(lathe([[0.05, 0], [0.075, 0.12], [0.11, 0.3], [0.2, 0.42], [0.17, 0.42], [0.08, 0.28], [0.045, 0.1]], 26), M("#e8453a", { side: T.DoubleSide, sss: 1.1 }), 0, 0, 0, f);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.283, p = mesh(lump(0.075, 0.15, 0.02), M("#f2604a", { sss: 1.1 }), Math.cos(a) * 0.22, 0.48, Math.sin(a) * 0.22, f);
      p.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
    }
    mesh(new T.SphereGeometry(0.05, 14, 10), M("#ffd23f", { glow: 0.4 }), 0, 0.3, 0, f);
    g.add(f);
  }
  g.scale.setScalar(s);
  return g;
}
function makeFlock(N, parent, { dx = 0.8, dy = 0.46, s = 0.4, per = 2 } = {}) {
  const g = new T.Group();
  parent?.add(g);
  const L = (a, b, c2, x, y, z, f) => lump(a, b, c2, f, 11).translate(x, y, z), P = [[join(L(0.38, 0.3, 0.28, -0.04, 0.4, 0, (x, y, z) => [x, y + 0.16 * x, z]), L(0.24, 0.22, 0.21, 0.24, 0.72, 0), L(0.26, 0.04, 0.1, -0.5, 0.34, 0)), "#54443a"], [join(L(0.3, 0.21, 0.235, 0.06, 0.33, 0), L(0.05, 0.05, 0.05, 0.1, 0.6, 0)), "#a88c6a"], [join(L(0.045, 0.045, 0.03, 0.34, 0.78, 0.175), L(0.045, 0.045, 0.03, 0.34, 0.78, -0.175)), "#120d0c"]], c = P.map(([geo, hex]) => {
    const m = crowd(N, geo, flesh("#fff", { inst: true, gloss: 0.3 }), g);
    m.hex = hex;
    return m;
  }), bk = crowd(N, new T.ConeGeometry(1, 1, 12).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), flesh("#fff", { inst: true, gloss: 0.8 }), g), hues = ["#7fb0e8", "#6fb8c8", "#7fc08a", "#a8c45a", "#d8c24a", "#e8a83a", "#ee8a3a", "#e86a3a", "#d8483a", "#b8323a"];
  return { g, hues, at: (b) => (b - (BINS - 1) / 2) * dx, set(list, t, dir = 0) {
    const n = Array(BINS).fill(0), ord = list;
    for (let i = 0; i < N; i++) {
      const b = ord[i];
      if (!b || b.k < 0.02) {
        c.forEach((q2) => q2.off(i));
        bk.off(i);
        if (b) {
          b.px = b.px ?? this.at(bin(b.x));
        }
        continue;
      }
      const q = bin(b.x), j = n[q]++;
      const tx = this.at(q) + (j % per - (per - 1) / 2) * dx * 0.47, ty = Math.floor(j / per) * dy;
      b.px = b.px === void 0 ? tx : b.px + (tx - b.px) * 0.14;
      b.py = b.py === void 0 ? ty + 1.2 : b.py + (ty - b.py) * 0.14;
      const z = s * b.k, hop = Math.max(0, Math.sin(t * 2.4 + i * 1.7)) ** 8 * 0.06;
      Q.setFromEuler(E.set(0, dir - 0.35, 0));
      c.forEach((m) => m.set(i, b.px, b.py + hop, 0, z, b.dead ? "#b8b2aa" : m.hex, Q));
      const d = clamp((b.x - 7.4) / 4.2, 0, 1), r = mix(0.055, 0.185, d);
      S3.set(0.42, 0.73, 0).applyQuaternion(Q).multiplyScalar(z);
      bk.set(i, b.px + S3.x, b.py + hop + S3.y, S3.z, new T.Vector3(z * mix(0.26, 0.34, d), z * r, z * r * 0.85), b.dead ? "#b8b2aa" : hues[q], Q);
    }
    c.forEach((m) => m.done?.());
    bk.done?.();
  } };
}
var LEAF = (() => {
  const g = new T.PlaneGeometry(1, 1, 10, 12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getY(i) + 0.5, x = p.getX(i), k = u < 0.28 ? 0.1 + u * 0.5 : Math.sin(Math.PI * Math.min(1, (u - 0.28) / 0.72 * 0.86 + 0.14)) ** 0.55;
    p.setXYZ(i, x * k, u, -0.32 * u * u + 0.12 * Math.cos(x * 6) * k);
  }
  g.computeVertexNormals();
  return g;
})();
var CURL = (() => {
  const g = LEAF.clone(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getY(i), x = p.getX(i), e = Math.min(1, Math.abs(x) * 2.6) * u;
    p.setZ(i, p.getZ(i) + Math.sin(u * 26 + (x > 0 ? 1 : 0)) * 0.13 * e + Math.sin(x * 30) * 0.05 * u);
  }
  g.computeVertexNormals();
  return g;
})();
function makeCabbage(parent) {
  const g = new T.Group();
  parent?.add(g);
  const m = { inst: true, side: T.DoubleSide, gloss: 0.35, sss: 0.9, bump: 0.3 }, pot = new T.Group();
  mesh(lathe([[0, 0], [0.34, 0], [0.42, 0.34], [0.46, 0.36], [0.46, 0.44], [0.4, 0.44], [0.36, 0.36], [0, 0.36]], 40), matte("#c8703f", { bump: 0.3 }), 0, 0, 0, pot);
  mesh(new T.CylinderGeometry(0.37, 0.37, 0.04, 30), matte("#4a3020", { bump: 1.2 }), 0, 0.37, 0, pot);
  g.add(pot);
  const top = new T.Group();
  top.position.y = 0.38;
  g.add(top);
  const st = mesh(new T.CylinderGeometry(1, 1, 1, 24, 14).translate(0, 0.5, 0), M("#a8c878", { gloss: 0.6 }), 0, 0, 0, top), P0 = st.geometry.attributes.position.array.slice(), lf = crowd(16, LEAF, flesh("#fff", m), top), cu = crowd(16, CURL, flesh("#fff", m), top), sd = crowd(26, lump(1, 1, 1), flesh("#fff", { inst: true, bump: 0.6, gloss: 0.4 }), top), hd = crowd(9, lump(1, 1, 1, null, 20), flesh("#fff", { inst: true, bump: 0.5, gloss: 0.4, sss: 0.8 }), top), fl = crowd(110, new T.IcosahedronGeometry(1, 1), flesh("#fff", { inst: true, bump: 0.8, gloss: 0.15 }), top), fs = crowd(9, new T.CylinderGeometry(0.6, 1, 1, 10).translate(0, 0.5, 0), flesh("#fff", { inst: true, gloss: 0.4 }), top);
  let v = { leaf: 0, stem: 0, side: 0, top: 0, flower: 0 }, last = "";
  const draw = (t) => {
    const H = 0.95 + v.side * 0.55 - v.stem * 0.22 - v.top * 0.45 - v.flower * 0.15, bulge = v.stem * 0.4, p = st.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = P0[i * 3 + 1], r = 0.055 + 0.03 * v.flower + 0.05 * v.side + bulge * Math.sin(Math.PI * clamp((y - 0.12) / 0.82, 0, 1)) ** 0.8;
      p.setXYZ(i, P0[i * 3] * r, y * H, P0[i * 3 + 2] * r);
    }
    p.needsUpdate = true;
    st.geometry.computeVertexNormals();
    const LN = 0.58 + v.leaf * 0.5 - v.side * 0.12, W = 0.4 + v.leaf * 0.34;
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, h = v.side > 0.4 ? H * (0.8 + i % 4 * 0.06) : v.stem > 0.4 ? H * (0.55 + 0.45 * (i / 15)) : H * (0.18 + 0.8 * (i / 15)), sm = 1 - 0.45 * (i / 15) * (1 - v.top * 0.6) - (v.stem > 0.4 ? 0.25 : 0), up = v.top > 0.35 ? 1.35 - 0.85 * (i / 15) * v.top : 1.18 - 0.62 * i / 15 - v.stem * 0.35, col = v.top > 0.4 ? "#8fbf7a" : v.leaf > 0.5 ? "#3f7a3a" : i % 2 ? "#6a9a5a" : "#5a8a50", r = (v.stem > 0.3 ? bulge * 0.72 : 0.05) + 0.02;
      Q.setFromEuler(E.set(up + Math.sin(t * 1.2 + i) * 0.02, a, 0, "YXZ"));
      const X = Math.sin(a) * r, Z = Math.cos(a) * r;
      S3.set(W * sm, LN * sm, LN * sm);
      const k = v.leaf > 0.45;
      if (v.stem > 0.4 && i % 2) {
        lf.off(i);
        cu.off(i);
        continue;
      }
      (k ? cu : lf).set(i, X, h, Z, S3, col, Q);
      (k ? lf : cu).off(i);
    }
    lf.done?.();
    cu.done?.();
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, h = H * (0.1 + 0.72 * i / 25), r = 0.035 + v.side * 0.105, R = 0.05 + v.side * 0.05 + r * 0.75 + bulge * 0.8;
      v.side > 0.02 ? sd.set(i, Math.sin(a) * R, h, Math.cos(a) * R, r * (1 - 0.25 * i / 25), i % 3 ? "#8fc05a" : "#a4cc6a") : sd.off(i);
    }
    sd.done?.();
    const T_ = v.top;
    for (let i = 0; i < 9; i++) {
      if (T_ < 0.03) {
        hd.off(i);
        continue;
      }
      const a = i / 8 * 6.283, R = i ? 0.1 * T_ : 0;
      hd.set(i, Math.sin(a) * R, H + T_ * 0.26 - (i ? 0.03 : 0), Math.cos(a) * R, S3.set(0.1 + T_ * 0.36, 0.08 + T_ * 0.3, 0.1 + T_ * 0.36).multiplyScalar(i ? 0.9 : 1), i % 2 ? "#cfe6b0" : "#dcefc4", Q.setFromEuler(E.set(0.35 * Math.cos(a), 0, -0.35 * Math.sin(a))));
    }
    hd.done?.();
    const F = v.flower;
    for (let i = 0; i < 110; i++) {
      if (F < 0.03) {
        fl.off(i);
        continue;
      }
      const u = (i + 0.5) / 110, e = Math.acos(1 - u * 0.92), a = i * 2.4, R = 0.06 + F * 0.42;
      fl.set(i, Math.sin(a) * Math.sin(e) * R, H + 0.1 + F * 0.2 + Math.cos(e) * R * 0.62, Math.cos(a) * Math.sin(e) * R, (0.03 + F * 0.075) * (0.8 + i % 5 * 0.08), F > 0.3 ? i % 3 ? "#3f8a3a" : "#5aa84a" : "#d8d04a");
    }
    fl.done?.();
    for (let i = 0; i < 9; i++) {
      if (F < 0.15) {
        fs.off(i);
        continue;
      }
      const a = i * 2.4, r = i / 9 * 0.55;
      fs.set(i, 0, H - 0.06, 0, S3.set(0.045 + F * 0.03, 0.12 + F * 0.34, 0.045 + F * 0.03), "#a4cc7a", Q.setFromEuler(E.set(Math.cos(a) * r, 0, -Math.sin(a) * r)));
    }
    fs.done?.();
  };
  return { g, get: () => v, set(q) {
    v = { ...v, ...q };
    const k = Object.values(v).map((x) => x.toFixed(2)).join();
    if (k !== last) {
      last = k;
      draw(0);
    }
  }, tick(t) {
    top.rotation.y = Math.sin(t * 0.7) * 0.1;
  } };
}
var createFinchFilm = makeStory([
  (k) => {
    k.title("Every beak is a tool");
    const g = k.add(new T.Group()), F = ["thick", "thin", "long"].map((n) => makeFinch(n, { s: 1.6 })), D = ["seed", "grub", "flower"].map((n) => makeFood(n, { s: 1.05 })), X = [-3.4, 0, 3.4];
    F.forEach((f) => g.add(f.g));
    D.forEach((f) => g.add(f));
    ["cracks hard seeds", "picks insects out of cracks", "reaches nectar deep in flowers"].forEach((n, i) => {
      k.note(g, n, X[i], -2.3, 0.6 + i * 2.6, 0.66, ["#c8703f", "#4f9a3a", "#e8453a"][i]).tallTo = [0, 1.05 - i * 1.95];
    });
    return (u, t) => {
      const w = k.tall;
      F.forEach((f, i) => {
        const e = ease(clamp((u - i * 2.6) / 0.8, 0, 1)), y = w ? 1.42 - i * 1.95 : -1.5, x = w ? 0 : X[i], pk = clamp((u - i * 2.6 - 1) / 0.4, 0, 1) * (i === 0 ? 1 : 0.6);
        f.g.position.set(x - 1, y + (i ? 0.25 : 0), 0);
        f.g.scale.setScalar(Math.max(1e-3, e) * (w ? 1.15 : 1.55));
        f.tick(t, 0, pk);
        D[i].position.set(x + (i === 0 ? 0.55 : i === 1 ? 0.75 : 0.85), y + (i === 0 ? 0.3 : 0), 0);
        D[i].scale.setScalar(Math.max(1e-3, e) * (w ? 0.75 : 1.05));
      });
    };
  },
  (k) => {
    k.title("A dry year changes the flock");
    const g = k.add(new T.Group()), fk = makeFlock(60, g, { dx: 0.8, dy: 0.44, s: 0.38 }), sd = /* @__PURE__ */ (() => {
      let s = 7;
      return () => {
        s = s * 16807 % 2147483647;
        return s / 2147483647;
      };
    })(), A = flock(sd), Y = year(A, true, sd), L = A.map((x) => ({ x, k: 1, live: Y.left.includes(x) })), nw = year(year(Y.left, false, sd).left.length ? Y.left : A, false, sd).young.map((x) => ({ x, k: 0, live: true, young: true })), all = L.concat(nw).slice(0, 60 + nw.length), sun = mesh(new T.SphereGeometry(0.42, 36, 26), flesh("#ffb01a", { glow: 0.5, gloss: 0.2 }), 0, 0, 0, g);
    mesh(box(8.4, 0.1, 0.6, 0.04), wood(), 0, -0.06, 0, g);
    const fk2 = makeFlock(40, g, { dx: 0.8, dy: 0.44, s: 0.38 });
    k.note(g, "thin beaks", -3, -2.45, 0.4, 0.85, "#6fb8c8").tallTo = [-1.5, -2.5];
    k.note(g, "thick beaks", 3, -2.45, 0.4, 0.85, "#d8483a").tallTo = [1.5, -2.5];
    k.note(g, "Only big hard seeds are left", 0, 1.75, 2, 0.85, "#e0922a").tallTo = [0, 2.5];
    k.note(g, "The young have thick beaks too", 0, 1.15, 6, 0.85, "#4fa62a").tallTo = [0, 1.75];
    void all;
    return (u, t) => {
      const w = k.tall, q = w ? 0.6 : 1;
      g.children.slice(0, 4).forEach(() => {
      });
      const base = w ? -1.9 : -1.95;
      for (const o of [fk.g, fk2.g]) {
        o.position.set(0, base, 0);
        o.scale.setScalar(q);
      }
      g.children[2].position.set(0, base - 0.06, 0);
      g.children[2].scale.setScalar(q);
      sun.position.set(w ? 1.7 : 4.2, w ? 1 : 1.5, -0.3);
      sun.scale.setScalar(u > 1.6 ? 1 + 0.06 * Math.sin(t * 3) : 1e-3);
      L.forEach((b, i) => {
        const at = 2.4 + i % 12 * 0.16;
        if (!b.live) {
          b.dead = u > at;
          b.k = 1 - ease(clamp((u - at - 0.3) / 0.7, 0, 1));
        }
      });
      fk.set(L, t);
      nw.forEach((b, i) => {
        b.k = ease(clamp((u - 5.8 - i * 0.04) / 0.5, 0, 1));
      });
      fk2.set(u > 5.6 ? nw.slice(0, 40) : [], t);
      fk2.g.position.z = 0.35;
    };
  },
  (k) => {
    k.title("One wild plant, many vegetables");
    const g = k.add(new T.Group()), N = [{}, { flower: 1 }, { stem: 1 }, { side: 1 }, { top: 1 }, { leaf: 1 }], P = N.map((q) => {
      const p = makeCabbage(g);
      p.set({ ...WILD, ...q });
      return p;
    }), nm = ["Wild cabbage", "Broccoli", "Kohlrabi", "Brussels sprouts", "White cabbage", "Kale"], X = (i) => -4.35 + i * 1.74, ph = (i) => [i % 2 ? 1.3 : -1.3, 1.2 - (i >> 1) * 2.05];
    nm.forEach((n, i) => {
      k.note(g, n, X(i), -2.1 - i % 2 * 0.48, 0.4 + (i ? 1.2 + i * 0.9 : 0), 0.72, i ? "#4fa62a" : "#8a6238").tallTo = [ph(i)[0], ph(i)[1] - 0.26 - i % 2 * 0.3];
    });
    return (u, t) => {
      const w = k.tall;
      P.forEach((p, i) => {
        const e = i ? ease(clamp((u - 1.2 - i * 0.9) / 0.7, 0, 1)) : ease(clamp(u / 0.6, 0, 1)), [x, y] = w ? ph(i) : [X(i), -1.55];
        p.g.position.set(x, y, 0);
        p.g.scale.setScalar(Math.max(1e-3, e) * (w ? 0.82 : 1.36));
        p.tick(t + i);
      });
    };
  }
]);

// app/labs/finch-lab.js
import { BEAKS, FOODS, ROOM, MEAN0, GOAL, flock as flock2, mean, year as year2, VEG, WILD as WILD2, seeds as seeds2, READY } from "./finch-biology.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>Young ones are like their parents, but never quite the same. Who fits best has the most young: chosen by nature, or by people.</p></div>
<div><h3>How the rounds work</h3><p><b>Hungry finches:</b> 30 seconds. Send the finch whose beak fits the food.</p><p><b>Make the weather:</b> every bird is one measurement. Choose dry or wet years until the average beak is 10.2 millimetres deep. Do not let the birds die out!</p><p><b>Cabbage breeder:</b> choose the best of five plants again and again until a wild cabbage has become a vegetable.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Beaks from the drawer:</b> pliers, tweezers and a straw. Who gets the most nuts, rice grains or juice in 30 seconds?</li><li><b>Measure the class:</b> stand in columns by shoe size. What does the shape look like?</li><li><b>At the market:</b> find as many kinds of cabbage as you can. They are all one species.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Did a single beak grow in the dry year? What changed then?</li><li>What would happen without any differences between the birds?</li><li>What do nature and the breeder have in common, and what not?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Ask about nut allergies first. Use clean tools and do not eat what others have touched.</p></div>
<div><h3>Where it fits</h3><p>Grade 3 and 4: differences help to survive (NGSS 3-LS4-2, 3-LS3-1). Middle school: natural selection, breeding by people (MS-LS4-4, MS-LS4-5, MS-LS4-6). High school: evidence and numbers (HS-LS4-2, HS-LS4-3, HS-LS4-4). In Georgia: natural and artificial selection in the exam programme.</p></div>
<div><h3>What is real and what is simplified</h3><p>Peter and Rosemary Grant measured the medium ground finches on the island Daphne Major. In the drought of 1977 about 85 percent of them died. The average beak before was 9.2 millimetres deep, that of the survivors 9.9. Our birds follow a simple rule: in a dry year a deep beak helps, in a wet year young ones hatch that are like both parents, with small differences. About a third survive a dry year here. Real beaks also changed in the other direction when other seeds were plentiful. Broccoli, kohlrabi, Brussels sprouts, white cabbage and kale are all the same species, Brassica oleracea. Real breeders needed centuries, not a few generations.</p></div>`;
var LEARNED = ["A beak that fits the food helps to survive.", "The birds do not change, the flock does: who survives has the young.", "People do the same when they breed plants and animals."];
var ASK = [{ q: "Which beak cracks a hard, thorny seed?", right: "A thick one", wrong: ["A thin one", "A long one"], why: "A deep beak works like strong pliers." }, { q: "What happened to one single beak in the dry year?", right: "It stayed the same", wrong: ["It grew thicker", "It got sharper"], why: "No beak grew. Birds with thin beaks died, so the average went up." }, { q: "What are broccoli and kohlrabi?", right: "The same species", wrong: ["Cousins of the carrot", "Made in a laboratory"], why: "Both come from the wild cabbage. People always chose the plants they liked best." }];
var SEC = 30;
var FX = [-4.7, -2.75, -0.8];
var FY = 1.5;
var FOOD = [2.55, 1.35];
var CX = [-4.75, -2.85, -0.95, 0.95, 2.85];
var X0 = -0.95;
var finch_lab_default = kitLab({
  id: "finch",
  sunny: true,
  title: "Finch island",
  blurb: "Beaks, dry years and a magic cabbage.",
  topic: "Natural selection, adaptation, breeding",
  subject: "Biology",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createFinchFilm, at: [11, 22], end: 32, captions: [[0, "On one group of islands live finches with very different beaks. Each beak fits the food of its island, like a tool."], [11, "In a dry year most birds with thin beaks die, because only hard seeds are left. The survivors have the young, and these have thick beaks too."], [22, "People chose too: always the plant with the thickest stem, or the biggest buds. After many generations one wild plant had become many vegetables."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["beak", "dry", "breed"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.6, lift: 3.05, bounds: [11, 5.9, 3.05], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K, X = playSet(c, K);
    const fi = BEAKS.map(([k], i) => {
      const f = makeFinch(k, { s: 1.75 });
      G.beak.add(f.g);
      const p = pillar(FY, 0.78, G.beak);
      p.position.set(FX[i], 0, 0.1);
      return f;
    }), fh = BEAKS.map(([k, n2], i) => {
      const g = new T2.Group();
      g.userData = { mouth: 0.5, hit: [0.95, 2] };
      const q = H.add("k_" + k, g, { kind: "tap", name: n2, contact: false, quiet: true });
      q.k = k;
      q.i = i;
      return q;
    }), fl = BEAKS.map(([, n2], i) => {
      const l = label(0.38, 620, 88);
      l.say(n2);
      l.position.set(FX[i], 0.62, 1.2);
      G.beak.add(l);
      return l;
    }), pf = pillar(FOOD[1], 1, G.beak), fd = Object.fromEntries(Object.keys(FOODS).map((k) => {
      const m = makeFood(k, { s: 1.45 });
      m.position.set(FOOD[0], FOOD[1], 0.1);
      G.beak.add(m);
      return [k, m];
    })), tm = label(0.55, 420, 90), sc = label(0.5, 900, 90);
    pf.position.set(FOOD[0], 0, 0.1);
    tm.position.set(FOOD[0], 5.6, 0.3);
    sc.position.set(-2.75, 5.6, 0.3);
    G.beak.add(tm, sc);
    void fl;
    const FL = makeFlock(ROOM + 70, G.dry, { dx: 0.86, dy: 0.5, s: 0.46 });
    FL.g.position.set(X0, 0.62, 0.1);
    const st = [mesh2(box2(8.9, 0.5, 1.5, 0.08), wood2(), X0, 0.27, 0, G.dry), mesh2(box2(8.8, 0.04, 1.4, 0.01), matte2("#c9a86a", { bump: 0.8 }), X0, 0.54, 0, G.dry)], ml = label(0.46, 900, 88), nl = label(0.42, 700, 88), mk = new T2.Group(), gk = mesh2(box2(0.05, 3.6, 0.05, 0.01), new T2.MeshBasicMaterial({ color: "#4fdc6a", toneMapped: false, transparent: true, opacity: 0.8 }), 0, 0, -0.4, G.dry), sun = mesh2(new T2.SphereGeometry(0.45, 40, 30), flesh2("#ffb01a", { glow: 0.55, gloss: 0.2 }), 2.6, 5.2, -0.8, G.dry), sh = halo("#ffc46a", 3.6, 0.8, 2), cl = [[-3.6, 5.4, 0.55], [-2.9, 5.28, 0.42], [-4.3, 5.26, 0.42]].map(([x, y, r]) => mesh2(lump2(r * 1.35, r * 0.75, r * 0.7), flesh2("#ffffff", { gloss: 0.1 }), x, y, -0.8, G.dry)), rn = crowd2(110, new T2.CylinderGeometry(0.012, 0.012, 0.28, 5), new T2.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: 0.85 }), G.dry), sd = crowd2(80, new T2.IcosahedronGeometry(1, 0), flesh2("#fff", { inst: true, bump: 0.6 }), G.dry);
    void st;
    {
      const m = matte2("#ffd23f", { glow: 0.5 });
      mesh2(new T2.ConeGeometry(0.15, 0.3, 4).rotateX(Math.PI), m, 0, 0.02, 0, mk);
      mesh2(box2(0.05, 3.4, 0.04, 0.01), new T2.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false, transparent: true, opacity: 0.75 }), 0, -1.65, 0, mk);
    }
    mk.position.set(X0, 4.35, -0.35);
    G.dry.add(ml, nl, mk, sh);
    sh.position.copy(sun.position);
    nl.position.set(-4.1, 4.65, 0.5);
    const bx = (v) => X0 + FL.at((v - 7.6) / 0.4 - 0.5);
    const cb = CX.map(() => makeCabbage(G.breed)), ch = CX.map((x, i) => {
      const g = new T2.Group();
      g.userData = { mouth: 0.5, hit: [0.9, 2.6] };
      const q = H.add("c_" + i, g, { kind: "tap", name: `Plant ${i + 1}`, contact: false, quiet: true });
      q.i = i;
      return q;
    }), bn = mesh2(box2(9.8, 0.3, 1.6, 0.08), wood2(), X0, 0.15, 0.1, G.breed), gl = label(0.5, 1200, 90), pr = mesh2(box2(1, 0.16, 0.08, 0.03), new T2.MeshBasicMaterial({ color: "#7fdc6a", toneMapped: false }), 0, 4.95, 0.2, G.breed), pb = mesh2(box2(6.1, 0.26, 0.06, 0.05), flesh2("#1d4b5c", { gloss: 0.1 }), X0, 4.95, 0.12, G.breed), gf = mesh2(box2(0.05, 0.4, 0.1, 0.01), new T2.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false }), X0 - 3 + 6 * READY, 4.95, 0.22, G.breed);
    void bn;
    void pb;
    void gf;
    gl.position.set(X0, 5.55, 0.3);
    G.breed.add(gl);
    let left = SEC, n = 0, miss = 0, food = "seed", go = null, birds = [], yr = 0, act = 0, busy = 0, dry = 0, m_ = MEAN0, tgt = "flower", gen = 0, kids = [], pick = -1, pt = 0, grow = 1;
    const next = () => {
      const o = Object.keys(FOODS).filter((k) => k !== food);
      food = o[Math.random() * o.length | 0];
      if (Math.random() < 0.25) food = Object.keys(FOODS)[Math.random() * 3 | 0];
      for (const k in fd) fd[k].userData.k = k === food ? 0.01 : 0;
    }, send = (i) => {
      if (S.phase !== "feed" || go) return;
      go = { i, u: 0, ok: BEAKS[i][2] === food };
      c.sound.pop(go.ok ? 560 : 260, 0.09, 1.2);
      c.refresh();
      c.relay();
    }, live = () => birds.filter((b) => !b.dead).map((b) => b.x), weather = (d) => {
      if (S.phase !== "rule" || busy) return;
      dry = d;
      busy = 0.01;
      yr++;
      const r = year2(live(), d), keep = [...r.left];
      birds = birds.filter((b) => !b.dead);
      birds.forEach((b) => {
        const j = keep.indexOf(b.x);
        if (j >= 0) keep.splice(j, 1);
        else {
          b.out = 1;
          b.at = 0.5 + Math.random() * 1;
        }
      });
      r.young.forEach((x) => birds.push({ x, k: 0, born: 1.4 + Math.random() * 0.6 }));
      c.sound.pop(d ? 240 : 480, 0.13, 1);
      c.refresh();
    }, sow = (p0) => {
      const p = Object.fromEntries(Object.entries(p0).map(([k, v]) => [k, k === tgt ? v : v + (WILD2[k] - v) * 0.45]));
      kids = shuffle(seeds2(p));
      cb.forEach((q, i) => q.set(kids[i]));
      grow = 0;
      pick = -1;
    }, choose = (i) => {
      if (S.phase !== "breeding" || pick >= 0 || grow < 0.9) return;
      pick = i;
      pt = 0.01;
      gen++;
      X.good(CX[i], 1.8, 1, 1.6, "#bff08a");
      c.sound.note(392 * 2 ** (gen * 2 / 12), 0.1, 1.1);
      c.refresh();
      c.relay();
    }, best = () => kids.reduce((b, q, i) => q[tgt] > kids[b][tgt] ? i : b, 0);
    return {
      first: "beak",
      views: (m) => m,
      modes: { beak() {
        K.show("beak");
        left = SEC;
        n = miss = 0;
        go = null;
        food = "grub";
        next();
        food = "seed";
        for (const k in fd) fd[k].userData.k = k === food ? 1 : 0;
        c.go(c.runs.some((r) => r.k === "beak") ? "fready" : "b1");
      }, dry() {
        K.show("dry");
        birds = flock2().map((x) => ({ x, k: 1 }));
        yr = 0;
        busy = 0;
        act = 0;
        dry = 0;
        m_ = mean(live());
        c.go(c.runs.some((r) => r.k === "dry") ? "rule" : "d1");
      }, breed() {
        K.show("breed");
        gen = 0;
        pt = 0;
        kids = Array.from({ length: 5 }, () => ({ ...WILD2 }));
        cb.forEach((q) => q.set({ ...WILD2 }));
        grow = 1;
        pick = -1;
        c.go("want");
      } },
      phases: {
        b1: { step: 1, hint: "A hard, thorny seed! Which beak can crack it?", buttons: [["The thick one", c.bet("q1", 1, "fready")], ["The thin one", c.bet("q1", 0, "fready")], ["The long one", c.bet("q1", 0, "fready")]] },
        fready: { step: 2, hint: "Thick beaks crack seeds, thin beaks pick insects out of cracks, long beaks reach nectar. Feed as many as you can in 30 seconds!", buttons: [["Start", "feed", true]] },
        feed: { step: 3, items: () => go ? [] : BEAKS.map((b) => "k_" + b[0]), next: () => null, hint: () => `${FOODS[food]}! Who gets it?`, buttons: () => BEAKS.map(([, nm], i) => [nm, () => send(i)]), stuck: "Hard: thick. In a crack: thin. Deep inside: long." },
        d1: { step: 1, hint: "Every bird stands above the depth of its beak. A dry year comes, only big hard seeds are left. What happens?", buttons: [["The beaks grow", c.bet("q1", 0, "rule")], ["Birds with thin beaks die", c.bet("q1", 1, "rule")], ["Nothing", c.bet("q1", 0, "rule")]] },
        rule: { step: 2, hint: () => busy ? dry ? "Dry! Only birds with a strong beak find enough food." : "Rain! Many young ones hatch. They are like their parents." : yr === 0 ? "You make the weather. Move the yellow line to the green one, 10.2 millimetres!" : live().length < 16 ? "Only a few birds are left. They need a wet year!" : `Year ${yr}. The average beak is ${mean(live()).toFixed(1)} millimetres deep.`, buttons: () => busy ? [] : [["Dry year", () => weather(1)], ["Wet year", () => weather(0)]], stuck: "After a dry year the birds need a wet one to have young." },
        want: { step: 1, hint: "This is wild cabbage. People made many vegetables out of it. Which one do you want to breed?", buttons: () => Object.entries(VEG).filter(([k]) => k !== "leaf").map(([k, [nm]]) => [nm, () => {
          tgt = k;
          sow(WILD2);
          c.go("breeding");
        }]) },
        breeding: { step: 2, items: () => pick >= 0 || grow < 0.9 ? [] : ch.map((q) => q.key), next: () => null, hint: () => pick >= 0 ? "Its seeds grow into the next five plants …" : `Generation ${gen + 1}. Choose the plant with ${VEG[tgt][1]}.`, buttons: () => pick >= 0 || grow < 0.9 ? [] : [["Show me the best one", () => choose(best())]], stuck: "Always the one with the most of it." },
        done: {}
      },
      targets: () => [],
      onDrop() {
      },
      onTap(i) {
        i.k ? send(i.i) : choose(i.i);
      },
      layout: (q) => K.layout(q),
      tick(f, t, p) {
        X.tick(f, t);
        let lk = K.look(-1, 3);
        if (K.now === "beak") {
          if (p === "feed") {
            left -= f;
            if (left <= 0 && !go) {
              c.addRun({ k: "beak", n });
              c.win({ beak: 1, n, miss });
            }
          }
          if (go) {
            go.u += f / (go.ok ? 0.85 : 1.1);
            const hit = go.u > 0.42;
            if (hit && !go.hit) {
              go.hit = 1;
              if (go.ok) {
                n++;
                X.pop(FOOD[0], FOOD[1] + 0.8, 1, 22, { seed: ["#a8763e", "#e8c890"], grub: ["#f2e0b0", "#c8803a"], flower: ["#ffd23f", "#f2604a"] }[food], 2, 0.07, 0.6);
                c.sound.note(523 * 2 ** (n % 8 / 12), 0.09, 1);
                fd[food].userData.k = -0.01;
              } else {
                miss++;
                c.sound.pop(160, 0.15, 0.7);
              }
            }
            if (go.u >= 1) {
              if (go.ok) next();
              go = null;
              if (p === "feed") {
                c.refresh();
                c.relay();
              }
            }
          }
          fi.forEach((q, i) => {
            const on = go && go.i === i, u = on ? go.u : 0, e = u < 0.42 ? ease2(u / 0.42) : u < 0.62 ? 1 : 1 - ease2((u - 0.62) / 0.38), x = mix2(FX[i], FOOD[0] - 1.25, e), y = mix2(FY, FOOD[1] + (food === "flower" ? 0.85 : food === "grub" ? 0.45 : 0.25), e) + Math.sin(e * 3.14) * 0.8;
            q.g.position.set(x, y, 0.15 + (on ? 0.5 : 0));
            q.g.rotation.y = on && u > 0.62 ? Math.PI * (1 - Math.max(0, (u - 0.9) / 0.1)) : -0.25;
            q.tick(t, on && (u < 0.4 || u > 0.62) ? 1 : 0, on && u >= 0.38 && u <= 0.64 ? 1 : 0);
            K.at(fh[i], FX[i], FY - 0.1, 0.3);
          });
          for (const k in fd) {
            const m = fd[k];
            let q = m.userData.k || 0;
            q = q > 0 ? Math.min(1, q + f * 6) : q < 0 ? Math.max(-1, q - f * 5) : 0;
            m.userData.k = q;
            const z = q > 0 ? ease2(q) : q < 0 ? 1 + q : 0;
            m.visible = z > 0.02;
            m.scale.setScalar(1.45 * Math.max(1e-3, z));
            m.rotation.y = Math.sin(t * 0.8) * 0.12;
          }
          tm.visible = p === "feed";
          tm.say(`${Math.max(0, Math.ceil(left))} s`);
          sc.visible = p === "feed" || p === "done";
          sc.say(`Fed: ${n}`);
          lk = K.look(FOOD[0], 2);
        }
        if (K.now === "dry") {
          if (busy) {
            busy += f;
            birds.forEach((b) => {
              if (b.out && busy > b.at) {
                b.dead = 1;
                b.k = Math.max(0, b.k - f * 1.6);
              }
              if (b.born && busy > b.born) {
                b.k = Math.min(1, b.k + f * 2.2);
              }
            });
            if (busy > 3) {
              birds = birds.filter((b) => !b.dead);
              birds.forEach((b) => {
                b.k = 1;
                b.born = 0;
              });
              busy = 0;
              const l2 = live(), m2 = mean(l2);
              if (l2.length < 4) {
                c.note("Too dry! The birds died out. A new flock arrives.", 4);
                c.sound.pop(140, 0.2, 0.5);
                birds = flock2().map((x) => ({ x, k: 1 }));
                yr += 2;
              } else if (m2 >= GOAL) {
                const y = yr;
                X.good(bx(m2), 3.4, 1, 3, "#8ff08a");
                c.addRun({ k: "dry", n: y });
                c.win({ dry: 1, n: y, m: m2.toFixed(1), birds: l2.length });
              }
              c.refresh();
            }
          }
          const l = birds.filter((b) => !b.dead && b.k > 0.5).map((b) => b.x), m = mean(l);
          m_ += (m - m_) * damp(4, f);
          act += ((busy ? dry ? 1 : -1 : 0) - act) * damp(5, f);
          FL.set(birds, t);
          mk.position.x = bx(m_);
          gk.position.set(bx(GOAL), 2.4, -0.4);
          ml.position.set(bx(m_), 4.78, 0.3);
          ml.say(`Average ${m_.toFixed(1)} mm`);
          nl.say(`${l.length} birds`);
          sun.scale.setScalar(1 + 0.35 * Math.max(0, act));
          sh.power(0.5 + 0.9 * Math.max(0, act));
          const r = Math.max(0, -act);
          cl.forEach((q, i) => {
            q.scale.setScalar(0.8 + 0.5 * r);
            q.material.uniforms.c.value.set("#ffffff").lerp(new T2.Color("#8896a2"), r);
            q.position.x = [-3.6, -2.9, -4.3][i] + Math.sin(t * 0.3 + i) * 0.08;
          });
          for (let i = 0; i < 110; i++) {
            const q = (t * 1.6 + i * 0.618) % 1;
            r > 0.15 ? rn.set(i, X0 - 4.2 + i * 0.731 % 1 * 8.4, 5.6 - q * 4.8, 0.6 - i % 5 * 0.25, Math.min(1, r * 1.3), "#6fb4ea") : rn.off(i);
          }
          rn.done?.();
          for (let i = 0; i < 80; i++) {
            const big = i % 4 === 0, dr = Math.max(0, act), sz = big ? 0.055 + 0.035 * dr : 0.03 * (1 - 0.95 * dr);
            sd.set(i, X0 - 4.2 + i * 0.618 % 1 * 8.4, 0.58, 0.45 + i * 0.37 % 1 * 0.22, sz, big ? "#8a5a2a" : "#d8b86a");
          }
          sd.done?.();
          lk = K.look(bx(m_), 2);
        }
        if (K.now === "breed") {
          if (pt) {
            pt += f;
            if (pt > 1.5) {
              pt = 0;
              const par2 = kids[pick];
              if (par2[tgt] >= READY) {
                c.addRun({ k: "breed", n: gen, v: VEG[tgt][0] });
                c.win({ breed: 1, n: gen, v: VEG[tgt][0] });
              } else {
                sow(par2);
                c.refresh();
                c.relay();
              }
            }
          }
          if (grow < 1) {
            const g0 = grow;
            grow = Math.min(1, grow + f * 1.4);
            if (g0 < 0.9 && grow >= 0.9) {
              c.refresh();
              c.relay();
            }
          }
          const win = p === "done", par = kids[pick >= 0 ? pick : 0];
          cb.forEach((q, i) => {
            const on = i === pick, z = pick >= 0 ? on ? 1 : 1 - ease2(clamp2(pt * 2, 0, 1)) : ease2(clamp2(grow * 1.4 - i * 0.08, 0, 1)), zz = win ? on ? 1 : 0 : z;
            q.g.position.set(win && on ? mix2(CX[i], X0, 1) : CX[i], 0.3, 0.1);
            q.g.scale.setScalar(Math.max(1e-3, zz) * (win && on ? 1.75 : on ? 1.35 + 0.05 * Math.sin(t * 6) : 1.3));
            q.tick(t + i);
            K.at(ch[i], CX[i], 0.3, 0.1);
          });
          const v = p === "want" ? 0 : pick >= 0 ? par[tgt] : Math.max(...kids.map((k) => k[tgt]));
          S.v = (S.v || 0) + (v - (S.v || 0)) * damp(5, f);
          pr.scale.x = Math.max(0.01, 6 * S.v);
          pr.position.x = X0 - 3 + 3 * S.v;
          pr.visible = pb.visible = gf.visible = p !== "want";
          gl.say(p === "want" ? "Wild cabbage" : win ? VEG[tgt][0] : `From wild cabbage to ${VEG[tgt][0].toLowerCase()}`);
          lk = K.look(pick >= 0 ? CX[pick] : X0, 1.6);
        }
        K.dim(f, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.beak ? `${r.n} meals in ${SEC} seconds!` : r.dry ? `Goal reached after ${r.n} years!` : `${r.v} after ${r.n} generations!`,
      after: (r) => r.beak ? [["Again", "beak"], ["Make the weather", "dry"], ["Cabbage breeder", "breed"]] : r.dry ? [["Again", "dry"], ["Cabbage breeder", "breed"]] : [["Another vegetable", "breed"], ["Hungry finches", "beak"]],
      next: [["Make the weather", "Dry and wet years for a flock", "dry", "dry"], ["Cabbage breeder", "Five vegetables from one wild plant", "breed", "breed"], ["How does it work?", "Beaks, dry years, breeding", "film"]],
      card: (r) => r.beak ? { n: r.n, unit: "", label: "meals", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("beak")), bars: [["Right beak", r.n, "#4fa62a"], ["Wrong beak", r.miss, "#d8232f"]].map(([name, v, fill], i) => ({ name, v, text: String(v), fill, main: !i })), ask: ASK[0] } : r.dry ? { n: r.n, unit: "years", label: `until ${GOAL} millimetres`, say: ((b) => r.n <= (b ?? 999) ? "The fastest in this class!" : `The fastest in this class: ${b} years.`)(c.best("dry", true)), bars: [["Real birds before 1977", 9.2, "#6fb8c8"], ["Survivors of the drought", 9.9, "#e8a83a"]].map(([name, v, fill], i) => ({ name, v, text: `${v} mm`, fill, main: !!i })), ask: ASK[1] } : { n: r.n, unit: "", label: "generations", say: ((b) => r.n <= (b ?? 999) ? "The fastest in this class!" : `The fastest in this class: ${b}.`)(c.best("breed", true)), bars: [["In the game", r.n, "#4fa62a"], ["Real breeders", 60, "#8a6238"]].map(([name, v, fill], i) => ({ name, v, text: [`${r.n} generations`, "many centuries"][i], fill, main: !i })), ask: ASK[2] },
      stats: () => K.now === "beak" ? [[String(n), "meals"], [String(miss), "wrong"], [`${Math.max(0, Math.ceil(left))} s`, "time"]] : K.now === "dry" ? [[String(yr), "years"], [String(live().length), "birds"], [`${mean(live()).toFixed(1)} mm`, "average beak"]] : [[String(gen), "generations"], [`${Math.round((S.v || 0) * 100)}%`, "of the goal"], ["5", "plants"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "beak" ? ["Hungry finches", String(r.n), clamp2(r.n * 4, 3, 100), "#c8703f"] : r.k === "dry" ? ["Make the weather", `${r.n} years`, clamp2(300 / r.n, 8, 100), "#e8a83a"] : [r.v || "Cabbage breeder", String(r.n), clamp2(400 / r.n, 8, 100), "#4fa62a"],
      debug: { send, bot: () => send(BEAKS.findIndex((b) => b[2] === food)), bad: () => send(BEAKS.findIndex((b) => b[2] !== food)), weather, wise: () => weather(live().length > 26 ? 1 : 0), choose, best: () => choose(best()), info: () => [S.phase, n, miss, yr, live().length, mean(live()), gen, pick, grow] }
    };
  }
});
export {
  finch_lab_default as default
};
