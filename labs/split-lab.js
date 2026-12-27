// app/labs/split-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle, pickOne } from "../core/scene.js";
import { jellyTime } from "../core/jelly.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";
import { label } from "../core/rice.js";

// app/core/cellsplit.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { crowd, tube } from "../core/jelly.js";
import { flesh, coil, coilAt, heroCell, halo, motes, fibres } from "../core/hero.js";
import { makeStory } from "../core/story.js";
var MUM = "#ff2f7e";
var DAD = "#1f6bff";
var C1 = new T.Color();
var C2 = new T.Color();
var D = V();
var QT = new T.Quaternion();
var SV = V();
var LIV = { fade: true, rim: "#fff2e0" };
function makeChromo(len = 1.1, hex = MUM, o = {}) {
  const g = new T.Group(), a = new T.Group(), b = new T.Group(), mk = () => flesh("#ffffff", { vc: true, gloss: 0.9, ...LIV }), A = new T.Mesh(coil(len, -1, hex, o), mk()), B = new T.Mesh(coil(len, 1, hex, o), mk()), dot = halo("#ffc86a", 0.55, 0.5, 6), tip = halo("#fff0c0", 0.9, 1, 9), n = B.geometry.index.count, step = (o.round || 7) * 6;
  a.add(A);
  b.add(B);
  g.add(a, b, dot, tip);
  dot.position.z = 0.22;
  tip.visible = false;
  for (const m of [A, B]) {
    m.renderOrder = 5;
    m.castShadow = false;
  }
  return { g, a, b, dot, tip, len, hex, set(k, apart = 0, bend = 0, flash = 0) {
    b.visible = k > 0.02;
    B.geometry.setDrawRange(0, Math.floor(n * k / step) * step);
    a.position.set((1 - k) * 0.1 - apart, 0, 0);
    b.position.set(-(1 - k) * 0.12 + apart, 0, 0);
    dot.visible = apart < 0.05;
    tip.visible = k > 0.02 && k < 0.985;
    if (tip.visible) tip.position.set(b.position.x + 0.16, coilAt(len, k), 0.2);
    A.material.uniforms.bend.value = bend;
    B.material.uniforms.bend.value = -bend;
    A.material.uniforms.flash.value = B.material.uniforms.flash.value = flash;
  }, swap(t, inner = 1) {
    A.geometry.dispose();
    B.geometry.dispose();
    A.geometry = coil(len, -1, hex, { ...o, hex2: inner < 0 ? t : null });
    B.geometry = coil(len, 1, hex, { ...o, hex2: inner > 0 ? t : null });
  } };
}
var MITO = [[-1.25, 1.55, 0.9], [1.3, 1.5, -0.7], [-1.35, -1.5, -0.6], [1.15, -1.65, 0.5], [-0.75, 1.95, 0.2], [0.65, -2.05, 2.9]];
function makeSplitCell(R = 2.4, look = {}) {
  const G = new T.SphereGeometry(1, 60, 40).rotateZ(Math.PI / 2), base = G.attributes.position.clone(), p = G.attributes.position, H = heroCell(G, { wob: 0.011 * R / 2.4, fine: 2.4 / R, ...look }), { g, U } = H;
  let last = -1;
  const lobe = (k) => k * R * 0.86, rad = (k) => R * (1 - 0.22 * k), F = R / 2.4;
  const mm = flesh("#ff7a3c", { bump: 0.35, sss: 1.2, ...LIV }), vm = flesh("#8fe8c8", { gloss: 1.4, ...LIV }), mg = new T.CapsuleGeometry(0.15 * F, 0.34 * F, 8, 20).rotateZ(1.57), parts = [...MITO.map(([x, y, r]) => {
    const o = new T.Mesh(mg, mm);
    o.rotation.set(0.4, 0.5, r);
    return [o, x * F, y * F, r];
  }), ...[...Array(14)].map((_, i) => {
    const a = i * 2.4, r = Math.sqrt((i + 3) / 17) * R * 0.84, o = new T.Mesh(new T.SphereGeometry((0.05 + i % 4 * 0.022) * F, 14, 10), vm);
    return [o, Math.cos(a) * r, Math.sin(a) * r, a];
  })];
  for (const [o] of parts) {
    o.renderOrder = 3;
    g.add(o);
  }
  const dust = motes(Math.round(60 * F), [R * 1.4, R * 1.35, 0.4], "#e6f8ff", [0.02, 0.055], 6, 0.9);
  g.add(dust);
  let kicked = 0, tt = 0;
  const api = { g, R, U, lobe, rad, kick(v = 1) {
    kicked = v;
  }, set(k, t = 0, see = 1) {
    const dt = clamp(t - tt, 0, 0.1);
    tt = t;
    kicked *= Math.exp(-2.6 * dt);
    U.kick.value = kicked;
    if (Math.abs(k - last) > 2e-3) {
      last = k;
      const d2 = lobe(k), r2 = rad(k), w = d2 + r2, neck = R * Math.sqrt(Math.max(0, 1 - k * 1.02));
      for (let i = 0; i < p.count; i++) {
        const x = base.getX(i), y = base.getY(i), z = base.getZ(i), h = Math.hypot(y, z), X = x * w, q = Math.max(0, r2 * r2 - (Math.abs(X) - d2) ** 2), f = Math.sqrt(q), n = neck * Math.sqrt(Math.max(0, 1 - (X / w) ** 2)), pr = Math.max(f, Math.min(n, r2)), s = h > 1e-5 ? pr / h : 0;
        p.setXYZ(i, X, y * s, z * s * 0.85);
      }
      p.needsUpdate = true;
      G.computeVertexNormals();
    }
    U.see.value = see;
    g.visible = see > 0.02;
    const d = lobe(k), r = rad(k);
    parts.forEach(([o, x, y, a], i) => {
      const s = Math.sign(x) || 1;
      o.position.set((k > 0.02 ? mix(x, s * d + (x - s * R * 0.42) * 0.95, ease(k)) : x) + Math.sin(t * 0.5 + i) * 0.06, mix(y, y * r / R * 0.95, k) + Math.cos(t * 0.4 + i * 2) * 0.06, -0.42);
      o.rotation.z = a + Math.sin(t * 0.3 + i) * 0.25;
    });
    dust.scale.set(1 + k * 0.75, 1 - 0.2 * k, 1);
  } };
  api.set(0);
  return api;
}
function makeNucleus(r = 1.3, look = {}) {
  const { g, U, back, front } = heroCell(new T.SphereGeometry(r, 48, 32).scale(1, 1, 0.6), { a: "#d9b8ff", b: "#6a2cf0", c: "#ff8ad8", wob: 0.01, fine: 1.6, ...look });
  back.renderOrder = 2;
  front.renderOrder = 7;
  return { g, U, see(k) {
    U.see.value = k * 0.86;
    g.scale.setScalar(1 + (1 - k) * 0.25);
    g.visible = k > 0.02;
  } };
}
function makeThreads(n) {
  const f = fibres(n);
  return { im: f.im, set(i, ax, ay, bx, by, k = 1, hex = "#ff9a10", r = 0.024, z = 0.02, on = 1) {
    if (k <= 0.01) return f.off(i);
    f.set(i, ax, ay, bx, by, { bow: Math.sign(bx - ax) * Math.sign(by - ay) * -0.22 * Math.min(1, Math.abs(by - ay)), z, r, k, on, hex });
  }, off: f.off, done: f.done };
}
function makeSpindle(R = 2.35) {
  const f = fibres(54, 4);
  return { im: f.im, set(px, k, pinch = 0) {
    for (let i = 0; i < 30; i++) {
      const s = i % 2 ? 1 : -1, u = (i / 29 - 0.5) * 2, y = u * R * 0.8;
      k > 0.02 ? f.set(i, s * px, 0, s * mix(-0.35, px - 0.5, pinch), y * mix(0.9, 0.6, pinch), { bow: s * -Math.sign(y) * (0.22 + 0.45 * Math.abs(u)) * k, z: -0.12, r: 9e-3, k, on: 0.2, hex: "#ffe2b4" }) : f.off(i);
    }
    for (let i = 0; i < 24; i++) {
      const s = i % 2 ? 1 : -1, a = i * 0.8;
      k > 0.02 ? f.set(30 + i, s * px, 0, s * px + Math.cos(a) * 0.5, Math.sin(a) * 0.66, { bow: 0.05, r: 0.01, k, on: 0.4, hex: "#ffc46a" }) : f.off(30 + i);
    }
    f.done();
  } };
}
var makePole = () => {
  const g = new T.Group(), o = new T.Mesh(new T.SphereGeometry(0.13, 24, 18), flesh("#ffd45a", { glow: 0.35, ...LIV })), h = halo("#ff9a2e", 1.5, 0.6, 6);
  o.renderOrder = 5;
  g.add(o, h);
  return g;
};
var MG = {};
var SPH = new T.SphereGeometry(1, 36, 26).scale(1, 1, 0.7);
function makeMini(r = 0.62, look = {}) {
  if (typeof look === "string") look = {};
  const H = heroCell(SPH, { wob: 0.012, fine: 1.8, ...look }), { g } = H, L = [...Array(4)].map(() => {
    const q = new T.Mesh(new T.BufferGeometry(), flesh("#ffffff", { vc: true, gloss: 0.8, ...LIV }));
    q.renderOrder = 5;
    q.castShadow = false;
    q.visible = false;
    g.add(q);
    return q;
  }), top = new T.Group();
  top.add(g);
  g.scale.setScalar(r);
  let key = "";
  return { g: top, U: H.U, show(list) {
    const k = JSON.stringify(list);
    if (k === key) return;
    key = k;
    const n = list.length;
    L.forEach((q, i) => {
      q.visible = !!list[i];
      if (!list[i]) return;
      const [h, tip, len = 1] = list[i], sd = i % 2 ? 1 : -1;
      q.geometry = MG[h + tip + len + sd] ||= coil(len, sd, h, { hex2: tip, turns: Math.round(15 * len + 4), r: 0.1, th: 0.062, seg: 10, round: 5 });
      const u = i - (n - 1) / 2;
      q.position.set(u * [1, 0.7, 0.62, 0.46, 0.33][n] - sd * 0.14, 0, 0.12);
      q.scale.setScalar(n > 3 ? 0.9 : 1.22);
      q.rotation.z = u * -0.08;
    });
  } };
}
var leaf = () => {
  const s = new T.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.16, 0.08, 0.18, 0.3, 0, 0.46);
  s.bezierCurveTo(-0.18, 0.3, -0.16, 0.08, 0, 0);
  const g = new T.ShapeGeometry(s, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, -Math.abs(p.getX(i)) * 0.5 + p.getY(i) ** 2 * 0.35);
  g.computeVertexNormals();
  return g;
};
var petal = () => {
  const s = new T.Shape();
  for (let i = 0; i <= 50; i++) {
    const a = i / 50 * 6.2832, r = 0.115 + 0.055 * Math.cos(a * 5);
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0);
  }
  return new T.ShapeGeometry(s);
};
var lump = () => {
  const g = new T.SphereGeometry(1, 20, 14), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.1 * Math.sin(x * 3 + y * 2) + 0.07 * Math.sin(y * 5 - z * 3);
    p.setXYZ(i, x * k * 1.25, y * k * 0.9, z * k);
  }
  g.computeVertexNormals();
  return g;
};
var FLOWERS = ["#b58cff", "#ff8cc0", "#7fb0ff", "#ffd23f", "#ff9a5c", "#d05cff"];
var TUBERS = ["#c23a5a", "#8a4fc0", "#e8c85a", "#d9743a", "#6a4a9a", "#e0a0a0"];
function makeField(n = 12) {
  const W0 = paint("#fff"), g = new T.Group(), s = new T.Group(), s2 = new T.Group(), wood = flesh("#e2b27a", { grain: ["#c98f55", [0.35, 5.5, 0.2]], gloss: 0.7, sss: 0.2, rim: "#fff0d8" }), soil = flesh("#6d4024", { grain: ["#3a2012", [1.7, 1.9, 1.1]], gloss: 0.1, sss: 0.3, bump: 0.55, rim: "#c98a5a" }), W = 9, X = (i) => (i % 6 - 2.5) * 1.48, Yb = (i) => i < 6 ? 1.18 : 3.35, Z = (i) => i < 6 ? 0.55 : -0.85;
  for (const [y, z] of [[0.62, 0.55], [2.79, -0.85]]) {
    mesh(box(W, 1.05, 1.05, 0.05), W0, 0, y, z, s2);
    mesh(box(W + 0.3, 0.14, 1.25, 0.05), W0, 0, y - 0.58, z, s);
    for (const k of [-1, 1]) mesh(box(0.16, 1.2, 1.25, 0.05), W0, k * (W / 2 + 0.07), y, z, s);
  }
  for (const k of [-1, 1]) mesh(box(0.3, 2.2, 0.5, 0.05), W0, k * 4, 1.1, -0.95, s);
  for (const [grp, m] of [[s, wood], [s2, soil]]) {
    const f = fuse(grp, {});
    f.traverse((o) => {
      if (o.isMesh) o.material = m;
    });
    g.add(f);
  }
  const pebble = crowd(70, new T.SphereGeometry(1, 8, 6), flesh("#fff", { inst: true, gloss: 0.3 }), g);
  for (let i = 0; i < 70; i++) {
    const f = i % 2;
    pebble.set(i, (i * 37 % 71 / 71 - 0.5) * 8.7, (f ? 2.38 : 0.2) + i * 53 % 29 / 29 * 0.85, (f ? -0.85 : 0.55) + 0.52, 0.025 + i % 4 * 0.012, ["#7a5238", "#8a6448", "#43291a"][i % 3]);
  }
  pebble.done();
  const NL = 11, lf = crowd(n * NL, leaf(), flesh("#fff", { inst: true, side: T.DoubleSide, gloss: 0.8, sss: 1.4, rim: "#eaffc0" }), g), st = crowd(n * 3, new T.CylinderGeometry(0.6, 1, 1, 8).translate(0, 0.5, 0), flesh("#fff", { inst: true, gloss: 0.5 }), g), fl = crowd(n * 3, petal(), flesh("#fff", { inst: true, side: T.DoubleSide, gloss: 0.5, glow: 0.12 }), g), ey = crowd(n * 3, new T.SphereGeometry(0.045, 10, 8), flesh("#fff", { inst: true, glow: 0.2 }), g), tb = crowd(n * 5, lump(), flesh("#fff", { inst: true, gloss: 0.9, sss: 0.9, bump: 0.22, rim: "#ffe8c0" }), g);
  lf.im.castShadow = true;
  const plants = [...Array(n)].map(() => ({ on: false, v: 0, grow: 0, ill: 0, dug: 0 })), E = new T.Euler(), Q = new T.Quaternion();
  return { g, plants, X, Y: Yb, Z, tick(t) {
    plants.forEach((p, i) => {
      const x = X(i), y = Yb(i), z = Z(i), a = p.on ? ease(clamp(p.grow, 0, 1)) : 0, wilt = p.ill, tall = a * (1 - 0.62 * wilt), sw = Math.sin(t * 1.2 + i) * 0.04 * (calm ? 0.3 : 1);
      C2.setHSL(0.31 + (p.v ? Math.sin(p.v * 9) * 0.045 : 0), 0.58, 0.33 + (p.v ? Math.sin(p.v * 5) * 0.05 : 0));
      C1.copy(C2).lerp(new T.Color("#4a3320"), wilt);
      const green = "#" + C1.getHexString();
      for (let j = 0; j < 3; j++) {
        E.set(0, 0, (j - 1) * 0.34 + sw + wilt * 0.5 * (j - 1));
        Q.setFromEuler(E);
        a > 0.02 ? st.set(i * 3 + j, x, y - 0.05, z, SV.set(0.045, 0.95 * tall, 0.045), green, Q) : st.off(i * 3 + j);
        const dx = -Math.sin(E.z), dy = Math.cos(E.z), fx = x + dx * 0.98 * tall, fy = y + dy * 0.98 * tall + 0.08, bloom = clamp((p.grow - 0.75) * 4, 0, 1) * (1 - wilt);
        E.set(-0.25, 0, t * 0.1 + j);
        Q.setFromEuler(E);
        if (a > 0.02 && bloom > 0.02) {
          fl.set(i * 3 + j, fx, fy, z + 0.16, bloom * 1.15, p.v ? FLOWERS[p.v % 6] : "#ffffff", Q);
          ey.set(i * 3 + j, fx, fy, z + 0.18, bloom, "#ffb000");
        } else {
          fl.off(i * 3 + j);
          ey.off(i * 3 + j);
        }
      }
      for (let j = 0; j < NL; j++) {
        const u = 0.25 + j / NL * 0.75, k = j % 3, an = (k - 1) * 0.34 + sw, sd = j % 2 ? 1 : -1;
        if (a <= 0.02) {
          lf.off(i * NL + j);
          continue;
        }
        E.set(0.35 + 0.3 * Math.sin(j), sd * 0.3, an + sd * (0.95 + 0.9 * wilt) + sw * 2);
        Q.setFromEuler(E);
        lf.set(i * NL + j, x - Math.sin(an) * u * 0.95 * tall, y + Math.cos(an) * u * 0.95 * tall, z + 0.05 + j % 4 * 0.04, a * (1 - 0.35 * wilt) * (0.85 + j % 3 * 0.12), green, Q);
      }
      const num = p.v ? 2 : 5, hop = Math.sin(clamp(p.dug, 0, 1) * Math.PI * 0.72);
      for (let j = 0; j < 5; j++) {
        const big = clamp((p.grow - 0.45) * 2, 0, 1) * (p.on ? 1 : 0) * (1 - 0.55 * wilt) * (p.dug > 0.82 ? (1 - p.dug) / 0.18 : 1);
        if (j >= num || big < 0.03) {
          tb.off(i * 5 + j);
          continue;
        }
        const q = j * 2.1 + i;
        tb.set(i * 5 + j, x + (p.v ? (j - 0.5) * 0.5 : [-0.46, 0, 0.46, -0.23, 0.23][j]), y - (p.v ? 0.5 + j % 2 * 0.1 : j < 3 ? 0.42 : 0.78) + hop * (1.5 + j % 3 * 0.25), z + 0.5 + hop * 0.25, SV.setScalar((0.15 + 0.025 * Math.sin(q)) * big), wilt > 0.5 ? "#3a2a24" : p.v ? TUBERS[p.v % 6] : "#e2b468", QT.setFromAxisAngle(V(0, 0, 1), q));
      }
    });
    for (const c of [lf, st, fl, ey, tb]) c.done();
  } };
}
function makePotato(hex = "#e2b468") {
  const g = new T.Group(), s = new T.Group();
  mesh(lump(), flesh(hex, { bump: 0.2, sss: 0.9 }), 0, 0, 0, g);
  for (const [x, y] of [[-0.6, 0.3], [0.1, -0.35], [0.7, 0.25], [0, 0.5]]) {
    mesh(new T.SphereGeometry(0.1, 14, 10).scale(1, 0.6, 0.5), paint("#9a6a34"), x, y, 0.82 - Math.abs(x) * 0.25, s);
    mesh(new T.CapsuleGeometry(0.045, 0.1, 6, 10), paint("#8fd06a"), x, y + 0.06, 0.92 - Math.abs(x) * 0.25, s);
  }
  g.add(fuse(s, { roughness: 0.45, clearcoat: 0.4 }));
  return g;
}
var LEN = [1.35, 0.95];
var four = (k, g, sc = 1) => [[LEN[0], MUM], [LEN[1], DAD], [LEN[0], DAD], [LEN[1], MUM]].map(([l, h]) => {
  const q = makeChromo(l, h);
  q.g.scale.setScalar(sc);
  g.add(q.g);
  return q;
});
var createSplitFilm = makeStory([
  (k) => {
    k.title("First the plan is copied");
    const g = k.add(new T.Group()), one = makeChromo(2.2, MUM), two = makeChromo(2.2, MUM);
    one.g.scale.setScalar(1.55);
    two.g.scale.setScalar(1.55);
    g.add(one.g, two.g);
    const ar = k.arrow(g, [-0.9, 0], [0.9, 0], "#2f86de", { from: 1.6 });
    k.tag(g, "Chromosome", "a long DNA, rolled up", () => [one.g.position.x + 0.15, 0.9], [-4.6, 1.75], 0.4, MUM, { tallTo: [-1.7, 3.1] });
    const T22 = k.tag(g, "Two exact copies", "held at the waist", () => [two.g.position.x + 0.12, two.g.position.y + 0.02], [4.9, 1.75], 3.4, MUM, { tallTo: [1.6, -3.7] });
    return (u, t) => {
      const X = k.tall ? 0 : 2.6, Y = k.tall ? 1.35 : -0.35;
      one.g.position.set(k.tall ? 0 : -X, Y, 0);
      two.g.position.set(X, k.tall ? -1.95 : Y, 0);
      one.set(0);
      two.set(ease(clamp((u - 2.2) / 1.6, 0, 1)));
      two.g.visible = u > 1.8;
      one.g.scale.setScalar(k.tall ? 1 : 1.5);
      two.g.scale.setScalar(k.tall ? 1 : 1.5);
      if (k.tall) {
        ar.a = [0, 0.1];
        ar.m.rotation.z = -Math.PI / 2;
        ar.m.scale.y = 0.8;
        ar.off = false;
        ar.a[1] = -0.05;
      } else {
        ar.a = [-0.9, Y];
        ar.m.rotation.z = 0;
      }
      one.g.rotation.y = Math.sin(t) * 0.2;
      two.g.rotation.y = Math.sin(t) * 0.2;
      void T22;
    };
  },
  (k) => {
    k.title("Threads pull the copies apart");
    const g = k.add(new T.Group()), c = makeSplitCell(2.2), q = four(k, g, 0.78), th = makeThreads(8), po = [makePole(), makePole()];
    g.add(c.g, th.im, ...po);
    k.place(() => {
      g.scale.setScalar(k.tall ? 0.74 : 1);
      g.position.y = k.tall ? -0.2 : -0.35;
    });
    k.tag(g, "Threads", "pull to both sides", [-1, 0.75], [-4.9, 1.7], 1.4, "#ffb52e", { tallTo: [-2, 3.9] });
    k.tag(g, "Middle line", "every pair of copies waits here", () => [0, c.g.scale.x ? -1.75 : 0], [4.4, -1.6], 0.6, "#2f86de", { tallTo: [0, -3.4] });
    const N = [k.note(g, "the same plan", -1.9, -2.4, 7.6), k.note(g, "the same plan", 1.9, -2.4, 7.6)];
    return (u, t) => {
      const e = ease(clamp((u - 3.4) / 2, 0, 1)), p = ease(clamp((u - 5.2) / 1.8, 0, 1));
      c.set(p, t);
      const px = Math.max(1.72, c.lobe(p) + 0.75);
      po[0].position.x = -px;
      po[1].position.x = px;
      q.forEach((o, i) => {
        const y = [1.3, 0.45, -0.45, -1.3][i] * mix(1, 0.85, p), x = e * mix(1.15, c.lobe(1), p);
        o.g.position.set(0, y, 0.1);
        o.set(1, x / 0.78);
        for (const s of [0, 1]) th.set(i * 2 + s, s ? px : -px, 0, (s ? 1 : -1) * (x + 0.08), y, clamp((u - 0.6) * 1.5, 0, 1) * (p < 0.7 ? 1 : 0), "#ffb52e", 0.026);
      });
      th.done();
      N[0].to[0] = -c.lobe(1);
      void N;
    };
  },
  (k) => {
    k.title("Egg and sperm carry only half");
    const g = k.add(new T.Group()), mk = (h, L, r) => {
      const m = makeMini(r, h);
      m.show(L);
      g.add(m.g);
      return m;
    }, egg = mk("#ffb3cb", [[MUM, null, 1], [MUM, null, 0.7]], 1.25), sp = mk("#a9cdfb", [[DAD, null, 1], [DAD, null, 0.7]], 0.72), all = mk("#cdb8ff", [[MUM, null, 1], [DAD, null, 1], [MUM, null, 0.7], [DAD, null, 0.7]], 1.55), tail = tube([[0, 0], [-0.35, 0.1], [-0.7, -0.1], [-1.05, 0.08], [-1.4, 0]], 0.06, "#5a94e8");
    sp.g.add(tail);
    tail.position.x = -0.68;
    const n = [k.note(g, "23 in the egg", 0, 0, 0.5, 0.92, MUM), k.note(g, "23 in the sperm", 0, 0, 1.4, 0.92, DAD), k.note(g, "46 in the child", 0, 0, 4.2, 0.92, "#8a5ae0")], ar = k.arrow(g, [0, 0], [1.3, 0], "#2f86de", { from: 3.2 });
    return (u, t) => {
      const w = Math.sin(t * 5) * 0.05, T_ = k.tall;
      egg.g.position.set(T_ ? 1.35 : -3, T_ ? 1.85 : 0.2, 0);
      sp.g.position.set(T_ ? -1.7 : -5.1 + Math.min(1, u * 0.3) * 0.15, (T_ ? 1.85 : 0.2) + w, 0);
      all.g.position.set(T_ ? 0 : 3.3, T_ ? -2 : 0.1, 0);
      const s = ease(clamp((u - 3.4) * 1.3, 0, 1));
      all.g.scale.setScalar(Math.max(1e-3, s));
      n[0].to = T_ ? [1.5, 0.2] : [-3, -1.6];
      n[1].to = T_ ? [-1.6, 0.8] : [-5.4, -1.15];
      if (!T_) n[1].to = [-4.9, 1.35];
      n[2].to = T_ ? [0, -4] : [3.3, -2];
      ar.a = T_ ? [0, 0.1] : [-0.9, 0.1];
      ar.m.rotation.z = T_ ? -1.57 : 0;
      ar.off = T_;
    };
  },
  (k) => {
    k.title("Shuffled anew every time");
    const g = k.add(new T.Group()), P = [[MUM, DAD, 1.5], [DAD, MUM, 1.1]].map(([a, b, l]) => {
      const A = makeChromo(l, a), B = makeChromo(l, b);
      g.add(A.g, B.g);
      A.set(1);
      B.set(1);
      return { A, B, l };
    });
    P[0].A.swap(DAD);
    P[0].B.swap(MUM, -1);
    const out = [...Array(4)].map((_, i) => {
      const m = makeMini(0.74, ["#cdb8ff", "#cdb8ff", "#bfe6f0", "#bfe6f0"][i]);
      m.show([[[MUM, null, 1], [MUM, DAD, 1], [DAD, MUM, 1], [DAD, null, 1]][i], [[DAD, null, 0.7], [DAD, null, 0.7], [MUM, null, 0.7], [MUM, null, 0.7]][i]]);
      g.add(m.g);
      return m;
    });
    k.tag(g, "A pair", "one from the mother, one from the father", () => [P[1].A.g.position.x + 0.2, P[1].A.g.position.y - 0.2], [-4.4, -2.55], 0.5, "#8a5ae0", { tallTo: [0, 0.15] });
    k.tag(g, "Swapped tips", "pieces change places", () => [P[0].A.g.position.x + 0.35, P[0].A.g.position.y + 0.72], [-3, 2], 2.2, "#f08a1f", { tallTo: [1.7, 2.95] });
    const n = k.note(g, "four different cells", 0, 0, 5.4), ar = k.arrow(g, [0, 0], [1.2, 0], "#2f86de", { from: 4 });
    return (u, t) => {
      const T_ = k.tall;
      P.forEach((p, i) => {
        const x = T_ ? [-1.7, 1.4][i] : [-4.6, -2.2][i], y = T_ ? 1.75 : -0.15;
        p.A.g.position.set(x - 0.48, y, 0);
        p.B.g.position.set(x + 0.48, y, 0);
      });
      out.forEach((m, i) => {
        const s = ease(clamp((u - 4.4 - i * 0.25) * 2, 0, 1));
        m.g.position.set((T_ ? 0 : 3.6) + (i % 2 ? 0.95 : -0.95), (T_ ? -2 : 0.15) + (i < 2 ? 0.85 : -0.85) + Math.sin(t + i) * 0.03, 0);
        m.g.scale.setScalar(Math.max(1e-3, s));
      });
      n.to = T_ ? [0, -4.05] : [3.6, -2.35];
      ar.a = [-0.4, 0];
      ar.off = T_;
    };
  },
  (k) => {
    k.title("Clones are all alike");
    const A = new T.Group(), B = new T.Group(), mk = (g, v) => [0, 1, 2].map((i) => {
      const q = new T.Group(), s = new T.Group();
      for (let j = 0; j < 9; j++) {
        const l = mesh(leaf(), flesh("#48b03c", { side: T.DoubleSide, sss: 1.4, rim: "#eaffc0" }), 0, 0.28 + j * 0.115, 0.05 + j % 3 * 0.03, s);
        l.rotation.z = (j % 2 ? 1 : -1) * (1.25 - j * 0.09);
        l.scale.setScalar(1.45 - j * 0.06);
        l.castShadow = false;
      }
      mesh(new T.CylinderGeometry(0.03, 0.05, 1.45, 10).translate(0, 0.72, 0), flesh("#5a9a3a"), 0, 0, 0, s);
      g.add(q);
      q.add(s);
      const f = mesh(petal(), new T.MeshBasicMaterial({ color: v ? FLOWERS[i * 2] : "#ffffff", side: T.DoubleSide, toneMapped: false }), 0, 1.45, 0.25, q);
      f.scale.setScalar(2.1);
      const eye = mesh(new T.SphereGeometry(0.1, 12, 10), new T.MeshBasicMaterial({ color: "#ffb000" }), 0, 0, 0.06, f);
      eye.scale.setScalar(0.5);
      const p = [0, 1].map((j) => {
        const o = makePotato(v ? TUBERS[i * 2] : "#e2b468");
        o.scale.setScalar(0.3);
        o.position.set((j - 0.5) * 0.75, -0.5 - j * 0.12, 0.2);
        q.add(o);
        return o;
      });
      void p;
      q.position.set((i - 1) * 1.55, 0, 0);
      return { q, s, f, mats: s.children.map((o) => o.material.uniforms.c), deep: s.children.map((o) => o.material.uniforms.d) };
    }), a = mk(A, 0), b = mk(B, 1);
    k.two(A, B, { sc: 1, tsc: 0.82, up: 1.85 });
    for (const g of [A, B]) {
      const e = mesh(box(4.9, 1.05, 0.5, 0.1), new T.MeshStandardMaterial({ color: "#6b4630", roughness: 0.9 }), 0, -0.55, -0.5, g);
      e.castShadow = false;
    }
    k.note(A, "from potatoes: clones", 0, -1.55, 0.3);
    k.note(B, "from seeds: all different", 0, -1.55, 0.9);
    const n1 = k.note(A, "one disease takes them all", 0, -2.25, 4.8, 0.92, "#c8442e"), n2 = k.note(B, "some survive", 0, -2.25, 5.6, 0.92, "#2f9d55");
    void n1;
    void n2;
    const brown = new T.Color("#5a4028"), gr = new T.Color("#3f9d3a");
    return (u, t) => {
      [a, b].forEach((S, w) => S.forEach((p, i) => {
        const ill = (w ? i !== 1 : true) ? ease(clamp((u - 3.6 - i * 0.3) / 1.2, 0, 1)) : 0;
        p.s.scale.set(1 + 0.2 * ill, 1 - 0.62 * ill, 1);
        p.s.rotation.z = Math.sin(t + i) * 0.03 * (1 - ill);
        p.f.visible = ill < 0.3;
        p.mats.forEach((m) => m.value.copy(gr).lerp(brown, ill));
        p.deep.forEach((m) => m.value.copy(gr).lerp(brown, ill).multiplyScalar(0.55));
      }));
    };
  }
]);

// app/labs/split-lab.js
import { heroRoom, heroTime, heroSize, bursts, rings, motes as motes2, halo as halo2, plinth, tray, fibres as fibres2, coilAt as coilAt2 } from "../core/hero.js";
import { makePull } from "../core/grips.js";
var { COMBOS, YEARS, FIELD, CROP, mixKey, opposite, bits, blightYears, harvest, strikes } = (() => {
  const COMBOS2 = 8, YEARS2 = 6, FIELD2 = 12, CROP2 = { clone: 10, seed: 4 }, SURVIVE = 1 / 3;
  const mixKey2 = (s) => s.reduce((a, v, i) => a + (v ? 1 << i : 0), 0), opposite2 = (k) => 7 - k;
  const bits2 = (k) => [0, 1, 2].map((i) => k >> i & 1);
  const blightYears2 = (rnd = Math.random) => {
    const a = 1 + Math.floor(rnd() * 2), b = a + 2 + Math.floor(rnd() * (YEARS2 - a - 2));
    return [a, b];
  };
  function harvest2(plants) {
    return plants.reduce((s, p) => s + (p.on && p.ill < 0.5 ? p.v ? CROP2.seed : CROP2.clone : 0), 0);
  }
  const strikes2 = (plants, rnd = Math.random) => {
    const S = plants.map((p, i) => i).filter((i) => plants[i].v).sort(() => rnd() - 0.5), live = Math.round(S.length * SURVIVE);
    return plants.map((p, i) => p.v ? S.indexOf(i) >= live : true);
  };
  return { COMBOS: COMBOS2, YEARS: YEARS2, FIELD: FIELD2, CROP: CROP2, mixKey: mixKey2, opposite: opposite2, bits: bits2, blightYears: blightYears2, harvest: harvest2, strikes: strikes2 };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>For growing, a cell copies its plan and shares it out exactly. For children, it halves the plan and shuffles it.</p></div>
<div><h3>How the rounds work</h3><p><b>Cell dance:</b> copy the chromosomes, bring them to the middle, and pull only when every one hangs on two threads. Three dances make eight cells.</p><p><b>The big shuffle:</b> turn the pairs around and find all eight kinds of egg cells. Four tries are enough, if you think ahead.</p><p><b>Potato farm:</b> clones bring more, but one disease can take them all. Six years, two of them with a disease.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Pull too early</b> on purpose, once. What do the two cells get?</li><li><b>Before the shuffle</b> ask the class: how many kinds are possible with three pairs? With 23?</li><li><b>Let two groups farm</b> with different plans and compare.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why must the plan be copied before a cell splits?</li><li>Why do brothers and sisters look different?</li><li>Why do farmers still plant clones?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Use socks: each pair in one colour, two sizes. Pupils line them up and pull them apart. A potato with eyes on the window sill shows the clone in two weeks.</p></div>
<div><h3>Where it fits</h3><p>High school: cell division and variation (NGSS HS-LS1-4, HS-LS3-2). Middle school: two kinds of reproduction (MS-LS3-2). In Georgia: exam sections 1.5 and 1.6.</p></div>
<div><h3>What is real and what is simplified</h3><p>The cell here has four or six chromosomes, people have 46. A real cell does wait until every chromosome hangs on threads from both sides. A real dance takes about an hour, copying takes several hours more. Real chromosomes swap pieces before the first split, almost always. The potato disease is real: in Ireland in 1845 nearly all potatoes were clones of a few kinds. The harvest numbers and the third that survives are made for this game.</p></div>`;
var LEARNED = ["Before a body cell splits, it copies its chromosomes. Both new cells get the same plan.", "Egg and sperm cells get only half, shuffled anew every time.", "Clones are quick and all alike. So one disease can hit them all."];
var ASK = [
  { q: "A skin cell with 46 chromosomes splits. How many has each new cell?", right: "46", wrong: ["23", "92"], why: "First all 46 are copied, then each cell gets one copy of each." },
  { q: "Why do brothers and sisters look different?", right: "Every egg and every sperm has another mix", wrong: ["They eat different food", "Their cells are of another kind"], why: "With 23 pairs there are more than 8 million mixes, for the egg and for the sperm." },
  { q: "All plants in a field are clones. A new disease comes. What can happen?", right: "All fall ill together", wrong: ["Clones never fall ill", "Only the small ones fall ill"], why: "They all have the same genes, so they all have the same weak point." }
];
var SY = [1.62, 0.56, -0.5, -1.52];
var LN = [1.15, 0.85, 1.15, 0.85];
var HX = [MUM, DAD, DAD, MUM];
var CX = -0.55;
var CY = 3.72;
var FROM = [[-1.35, 0.85], [1.25, 0.95], [-1.15, -0.95], [1.3, -0.75]];
var ML = [1.15, 0.92, 0.7];
var MY = [1.05, 0, -0.96];
var MX = -2.7;
var MYY = 3.55;
var AX = (i) => 0.99 + i % 4 * 1.12;
var AYY = (i) => i < 4 ? 4.3 : 2.82;
var PULL = 0.3;
var split_lab_default = kitLab({
  sunny: true,
  id: "split",
  title: "Cell split",
  blurb: "Dance, shuffle and clone with living cells.",
  topic: "Cell division, egg cells, clones",
  subject: "Biology",
  steps: 2,
  notes,
  learned: LEARNED,
  film: { create: createSplitFilm, at: [8, 18, 27, 37], end: 47, captions: [[0, "Your plan lies in long threads of DNA. Before a cell splits, it copies every one. The two copies stay together at the waist."], [8, "The copies line up in the middle. Threads pull one copy to each side. So both new cells have the same plan. That is how you grow."], [18, "Egg and sperm are different. Each carries only half of the plan, so that together they make a whole one again."], [27, "On the way, the pairs are shuffled and swap pieces. So no two egg cells are alike, and you look different from your brother."], [37, "Some plants skip all this. A piece of potato grows into a clone. Clones are quick to grow, but they share every weak point."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["dance", "mix", "farm"], { wide: 11.8, shift: -1.2, big: [0.74, 5, 0.3, -0.62], tall: 6.5, lift: 3.15, ptall: 7.2, plift: 2.9, phone: [0.26, 2.5, 2.2, -0.5] }), { G } = K;
    heroRoom(c.stage.room);
    const bu = bursts(420), rg = rings(6), air = motes2(40, [15, 7, 4], "#fff0c8", [0.03, 0.11], 9, 0.5);
    air.position.set(0, 3.6, 1);
    K.B.add(bu.m, rg.g, air);
    const rnd = () => Math.random() - 0.5, pop = (x, y, n, hex, v = 2, s = 0.08, l = 0.8, g = 1.2) => bu.fire(n, () => {
      const a = Math.random() * 6.283, q = 0.4 + Math.random() * 0.8;
      return { p: [x + Math.cos(a) * 0.1, y + Math.sin(a) * 0.1, 0.4], v: [Math.cos(a) * v * q, Math.sin(a) * v * q, rnd()], s: s * (0.5 + Math.random()), l: l * (0.6 + Math.random() * 0.7), c: Array.isArray(hex) ? hex[Math.random() * hex.length | 0] : hex, g };
    });
    const cell = makeSplitCell(2.35), nuc = makeNucleus(1.55), nu2 = [makeNucleus(0.95), makeNucleus(0.95)], th = makeThreads(8), spi = makeSpindle(2.35), st1 = plinth(1.4), beam = halo2("#ffffff", 1, 0.8, 4), poles = [makePole(), makePole()], CR = LN.map((l, i) => {
      const q = makeChromo(l, HX[i]), g = new T2.Group();
      G.dance.add(q.g);
      g.userData = { mouth: 0.6, hit: [0.55, 1.2] };
      q.it = H.add("k" + i, g, { kind: "drop", name: "Bring me to the middle", contact: false, quiet: true, mouth: 0.5 });
      return q;
    }), fam = [...Array(8)].map((_, i) => {
      const m = makeMini(0.47);
      m.show([[MUM, null, 0.9], [DAD, null, 0.9], [DAD, null, 0.7], [MUM, null, 0.7]]);
      G.dance.add(m.g);
      return m;
    }), wl = [label(0.72, 760, 92), label(0.72, 760, 92)];
    beam.scale.set(0.8, 6.4, 1);
    beam.position.set(CX, CY, 0.05);
    G.dance.add(cell.g, nuc.g, ...nu2.map((q) => q.g), th.im, spi.im, ...poles, beam, st1.g, ...wl);
    st1.g.position.set(CX, 0, 0);
    cell.g.position.set(CX, CY, 0);
    nuc.g.position.set(CX, CY, -0.1);
    const LOOK = { a: "#8fd0ff", b: "#6a35ff", c: "#ff7ad0" }, big = makeSplitCell(1.95, LOOK), two = [makeSplitCell(1.38, LOOK), makeSplitCell(1.38, LOOK)], st2 = plinth(1.25, "#b79bff"), arcs = fibres2(6, 9), arcT = [9, 9, 9], pairs = ML.map((l, i) => {
      const g = new T2.Group(), a = makeChromo(l, MUM), b = makeChromo(l, DAD), h = new T2.Group();
      g.add(a.g, b.g);
      G.mix.add(g);
      h.userData = { mouth: 0.5, hit: [1, 1] };
      a.set(1);
      b.set(1);
      const it = H.add("p" + i, h, { kind: "tap", name: "Turn me around", contact: false, quiet: true });
      return { g, a, b, it, s: 1, sh: 1, cut: false };
    }), album = [...Array(COMBOS)].map((_, i) => {
      const m = makeMini(0.52, LOOK), sl2 = tray(1.04, 1.04, { r: 0.52, tint: "#cfd8ea", a: 0.55 });
      sl2.position.set(AX(i), AYY(i), -0.12);
      sl2.renderOrder = 1;
      m.g.position.set(AX(i), AYY(i), 0.05);
      G.mix.add(sl2, m.g);
      m.p = 0;
      return m;
    }), out = [...Array(4)].map(() => {
      const m = makeMini(0.8, LOOK);
      G.mix.add(m.g);
      m.g.visible = false;
      return m;
    }), al = label(0.62, 760, 92), board = tray(4.75, 3.2);
    board.position.set(2.67, 3.56, -0.2);
    G.mix.add(board, st2.g, arcs.im);
    st2.g.position.set(MX, 0, 0);
    G.mix.add(big.g, ...two.map((q) => q.g), al);
    big.g.position.set(MX, MYY, 0);
    al.position.set(2.67, 5.72, 0.3);
    const field = makeField(FIELD), yl = label(0.66, 760, 92), sl = label(0.6, 760, 92);
    G.farm.add(field.g, yl, sl);
    field.g.position.set(-0.55, 0.25, 0);
    field.g.scale.setScalar(0.94);
    yl.position.set(-2.9, 6.15, 0.4);
    sl.position.set(2.5, 6.15, 0.4);
    let apt = 0, early = 0;
    const rest = 1.95, zip = makePull(c, K, G.dance, "zip", { name: "Pull up to copy", a: [CX + 2.75, CY - 1.9], b: [CX + 2.75, CY + 1.9], z: 0.6, need: 0.985, drag: 1.4, stay: true, onStart: () => {
      if (S.phase === "copy") c.refresh();
    }, onDone: () => {
      c.go("copying");
      S.t = 1.85;
    } });
    const pg = [-1, 1].map((s, i) => makePull(c, K, G.dance, "pole" + i, { name: i ? "Pull to the right" : "Pull to the left", a: [CX + s * rest, CY], b: [CX + s * 3.05, CY], z: 0.7, drag: 3.4, stay: true, need: 0.97, onMove: (k) => {
      if (S.phase === "hang" && k > 0.16) yank();
      if (S.phase === "apart" && !bad) {
        apt = Math.max(apt, PULL * clamp2(k / 0.28, 0, 1) + 2.42 * clamp2((k - 0.28) / 0.69, 0, 1));
        pg[1 - i].set(k);
      }
    }, onDone: () => {
      apt = Math.max(apt, PULL + 2.42);
      pg[1 - i].set(1, true);
    } }));
    const mg = [-1, 1].map((s, i) => makePull(c, K, G.mix, "half" + i, { name: i ? "Pull to the right" : "Pull to the left", a: [MX + s * 2, MYY], b: [MX + s * 3, MYY], z: 0.7, drag: 3, need: 0.95, onMove: (k) => {
      big.g.scale.set(1 + 0.13 * k, 1 - 0.06 * k, 1);
    }, onDone: () => {
      splitUp();
      mg.forEach((q) => q.set(0));
      big.g.scale.setScalar(1);
    } }));
    let round = 0, time = 0, wrong = 0, copied = 0, inn = [], hook = [], pull = 0, bad = null, cells = 1, tEnd = 0, flash = 0, seen = [], tries = 0, anim = 0, res = [], bonus = false, fresh = 0, year = 0, sick = [], store = 0, plan = 0, fall = [], hungry = false, news = 0, got = 0, extra = 0, arr = 1, hitP = 0;
    const deal = () => {
      copied = 0;
      inn = [];
      pull = 0;
      bad = null;
      hook = [];
      tEnd = 0;
      CR.forEach((q, i) => {
        q.set(0);
        q.g.visible = true;
        q.turn = i * 0.8 - 1;
      });
    }, slot = () => SY.findIndex((_, i) => !inn.includes(i)), toLine = (i) => {
      if (S.phase !== "line" || inn[slot()] != null && false) return;
      if (CR[i].slot != null) return;
      const used = CR.map((q) => q.slot);
      const s = [0, 1, 2, 3].find((v) => !used.includes(v));
      CR[i].slot = s;
      CR[i].hit = 1;
      c.sound.pop(480 + s * 60, 0.1, 1.2);
      rg.hit(CX, CY + SY[s], 0.4, 1.5, HX[i], 0.55);
      pop(CX, CY + SY[s], 14, HX[i], 2.2);
      if (CR.every((q) => q.slot != null)) {
        hook = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).map((v, k) => ({ v, at: 0.5 + k * (0.34 + Math.random() * 0.16) })).sort((a, b) => a.v - b.v).map((o) => ({ at: o.at, slip: 0 }));
        const z = pickOne(hook);
        z.slip = z.at + 0.5;
        c.go("hang");
      } else c.refresh();
    };
    const hold2 = (i) => {
      const h = hook[i], t = S.t;
      return h && t > h.at + 0.35 && !(h.slip && t > h.slip && t < h.slip + 1.3);
    }, ready = () => hook.length && hook.every((_, i) => hold2(i)) && S.t > Math.max(...hook.map((h) => h.slip ? h.slip + 1.3 : h.at)), yank = () => {
      if (S.phase !== "hang") return;
      if (ready()) {
        bad = null;
        c.go("apart");
        c.sound.pop(640, 0.2, 1.3);
      } else {
        bad = CR.map((q, i) => {
          const l = hold2(i * 2), r = hold2(i * 2 + 1);
          return l && r ? 0 : l ? -1 : r ? 1 : pickOne([-1, 1]);
        });
        if (bad.some((v) => v) && !bad.reduce((x, v) => x + v, 0)) bad[bad.findIndex((v) => v)] = 0;
        if (!bad.some((v) => v)) {
          bad = null;
          c.go("apart");
          return;
        }
        wrong++;
        time += 5;
        c.sound.pop(150, 0.2, 0.7);
        c.go("apart");
      }
    };
    const flip = (i) => {
      if (S.phase !== "mix") return;
      pairs[i].s = 1 - pairs[i].s;
      c.sound.pop(460 + i * 70, 0.1, 1.2);
      c.refresh();
    }, swapTip = (i) => {
      const p = pairs[i];
      if (S.phase !== "swap" || p.cut) return;
      p.cut = true;
      p.a.swap(DAD);
      p.b.swap(MUM, -1);
      c.sound.note(660 + i * 90, 0.12, 1.3);
      arcT[i] = 0;
      rg.hit(MX, MYY + MY[i] + 0.25, 0.6, 1.9, "#ffe08a", 0.6);
      pop(MX, MYY + MY[i] + 0.3, 30, [MUM, DAD, "#ffffff"], 2.8, 0.09, 0.9);
      c.relay();
      c.refresh();
    }, splitUp = () => {
      if (S.phase !== "mix" && !(S.phase === "swap" && pairs.every((p) => p.cut))) return;
      bonus = S.phase === "swap";
      const k = mixKey(pairs.map((p) => p.s));
      tries += bonus ? 0 : 1;
      res = bonus ? [] : [k, opposite(k)];
      fresh = res.filter((v) => !seen.includes(v)).length;
      anim = 0;
      const T_ = (m, f, list) => out[m].show(list);
      void T_;
      pairs.forEach((p) => {
        p.sh = p.s;
      });
      for (let j = 0; j < 4; j++) {
        const left = j % 2 === 0, inner = j < 2;
        out[j].show(pairs.map((p, i) => {
          const mum = left ? p.s : !p.s;
          const sw = bonus && (inner ? i !== 1 : i === 1);
          return [mum ? MUM : DAD, sw ? mum ? DAD : MUM : null, [0.95, 0.78, 0.62][i]];
        }));
      }
      c.go("split");
    };
    const plantIt = (k) => {
      if (S.phase !== "plant") return;
      plan = k;
      const n = [12, 6, 0][k];
      field.plants.forEach((p, i) => {
        p.on = true;
        p.v = (i % 2 ? i % 12 >= 0 && n === 12 : n >= 6) ? 0 : 1 + (i * 5 + year * 3) % 11;
        p.grow = 0;
        p.ill = 0;
        p.dug = 0;
      });
      const il = sick.includes(year);
      fall = il ? strikes(field.plants) : field.plants.map(() => false);
      got = 0;
      extra = 0;
      c.sound.pop(420, 0.12, 1.1);
      c.go("year");
    };
    const nextYear = () => {
      year++;
      if (year >= YEARS) {
        c.addRun({ k: "farm", n: store });
        c.win({ farm: 1, n: store });
      } else {
        if (hungry) {
          field.plants.forEach((p) => {
            p.on = false;
          });
          c.go("empty");
        } else {
          field.plants.forEach((p) => {
            p.on = false;
          });
          c.go("plant");
        }
      }
    };
    return {
      first: "dance",
      views: (m) => m,
      modes: { dance() {
        K.show("dance");
        round = 0;
        time = wrong = 0;
        cells = 1;
        CR.forEach((q) => {
          q.slot = null;
        });
        deal();
        c.go(c.runs.some((r) => r.k === "dance") ? "copy" : "b1");
      }, mix() {
        K.show("mix");
        seen = [];
        tries = 0;
        anim = 0;
        pairs.forEach((p) => {
          p.s = 1;
          p.sh = 1;
          if (p.cut) {
            p.cut = false;
            p.a.swap(null);
            p.b.swap(null);
          }
        });
        bonus = false;
        c.go(c.runs.some((r) => r.k === "mix") ? "mix" : "b2");
      }, farm() {
        K.show("farm");
        year = 0;
        store = 0;
        sick = blightYears();
        hungry = false;
        field.plants.forEach((p) => {
          p.on = false;
          p.grow = 0;
        });
        c.go(c.runs.some((r) => r.k === "farm") ? "plant" : "b3");
      } },
      phases: {
        b1: { step: 1, hint: "You grow because your cells split. A cell with 46 chromosomes becomes two. How many has each of them?", buttons: [["23", c.bet("a1", 0, "why1")], ["46", c.bet("a1", 1, "why1")], ["92", c.bet("a1", 0, "why1")]] },
        why1: { step: 1, quiet: true, hint: "46 again! Every cell of your body has the whole plan. The trick is to copy it first." },
        copy: { step: 1, items: ["zip"], next: () => zip.next(), enter: () => {
          zip.set(0);
        }, hint: () => zip.k > 0.05 ? "You can see the copy grow. Pull all the way up!" : `Dance ${round + 1} of 3. First every chromosome needs a copy. Pull the handle up!`, buttons: [["Copy!", () => zip.auto(), "aid"]], stuck: "Pull the round handle beside the cell upwards." },
        copying: { step: 1, quiet: true, hint: "One rod becomes two. They hold on to each other, so it looks like an X." },
        line: { step: 2, items: () => CR.map((q, i) => q.slot == null ? "k" + i : null).filter(Boolean), next: () => ({ key: "k" + CR.findIndex((q) => q.slot == null), to: K.target(CX, 5.2) }), hint: "Bring every X to the line of light in the middle.", buttons: () => [["Bring the next one", () => toLine(CR.findIndex((q) => q.slot == null)), "aid"]], stuck: "Drag an X onto the line of light." },
        hang: { step: 2, items: ["pole0", "pole1"], next: () => ready() ? pg[1].next() : null, enter: () => {
          c.note("");
          apt = 0;
          pg.forEach((q) => q.set(0));
        }, hint: () => ready() ? "All green! Take one of the round handles and pull it outwards!" : "Threads grab them from both sides. Wait until all eight are green.", buttons: [["Pull!", () => ready() ? pg[1].auto() : yank(), "aid"]], stuck: "Take a round handle at the side of the cell and pull it outwards." },
        apart: { step: 2, items: () => bad ? [] : ["pole0", "pole1"], next: () => null, buttons: () => bad || pg[0].done ? [] : [["Pull!", () => pg[1].auto(), "aid"]], stuck: "Pull the round handle further outwards.", hint: () => !bad && !pg[0].done ? "Pull on, until the cell pinches in two!" : bad ? "Too early! One cell gets too many, the other too few. Such cells mostly die. Again!" : "Each side gets one copy of each. The cell pinches in two." },
        b2: { hint: "Now an egg cell. It may only carry half of the plan. Why?", buttons: [["The sperm brings the other half", c.bet("a2", 1, "why2")], ["Egg cells are too small", c.bet("a2", 0, "why2")], ["Half is healthier", c.bet("a2", 0, "why2")]] },
        why2: { quiet: true, hint: "Yes: half and half make a whole. Pink comes from the mother, blue from the father. And now they are shuffled!" },
        mix: { items: ["p0", "p1", "p2", "half0", "half1"], next: () => null, hint: () => seen.length ? `${seen.length} of 8 kinds found. Turn pairs around to get a new mix.` : "Press a pair to turn it around. Then pull the cell apart at the side. How many kinds of egg cells can you find?", buttons: () => [["Long", () => flip(0), "aid"], ["Middle", () => flip(1), "aid"], ["Short", () => flip(2), "aid"], ["Split!", () => mg[1].auto(), "aid"]], stuck: "Press a pair, or pull the cell apart at the side." },
        split: { quiet: true, hint: () => bonus ? "Now all four are different! With swapping, there is no end to the mixes." : fresh ? "Two splits, one after the other: four cells with half of the plan." : "You had these already. Turn another pair next time." },
        swap: { items: () => pairs.every((p) => p.cut) ? ["half0", "half1"] : pairs.map((p, i) => p.cut ? null : "p" + i).filter(Boolean), next: () => pairs.every((p) => p.cut) ? mg[1].next() : { key: "p" + pairs.findIndex((p) => !p.cut), to: K.target(MX, 4) }, enter: () => {
          c.chord(true, 587);
        }, hint: () => pairs.every((p) => p.cut) ? "And now pull them apart!" : "All eight! And there is one more trick: pairs also swap pieces. Press each pair.", buttons: () => pairs.every((p) => p.cut) ? [["Split!", () => mg[1].auto(), "aid"]] : [["Swap pieces", () => swapTip(pairs.findIndex((p) => !p.cut)), "aid"]], stuck: "Press a pair." },
        b3: { hint: "A piece of potato with an eye grows into a new plant. How alike are the two?", buttons: [["A little", c.bet("a3", 0, "why3")], ["Exactly the same plan", c.bet("a3", 1, "why3")], ["Not at all", c.bet("a3", 0, "why3")]] },
        why3: { quiet: true, hint: "It is a clone! No shuffling, the same plan. Seeds from flowers are shuffled: each plant is different." },
        plant: { hint: () => `Year ${year + 1} of 6. What do you plant? ${year ? "In two of the years a disease comes." : "Clones bring 10 potatoes each, plants from seeds only 4. But in two years a disease comes."}`, buttons: [["12 clones", () => plantIt(0)], ["Half and half", () => plantIt(1)], ["12 from seeds", () => plantIt(2)]] },
        year: { quiet: true, hint: () => !fall.some(Boolean) || S.t < 2.2 ? S.t < 2.2 ? "They grow …" : got ? `A good year! ${got} potatoes.` : "A good year! Now the harvest." : hungry ? "The disease! All clones had the same weak point. Nothing is left to plant." : got ? `Some plants from seeds were different and survived. ${got} potatoes.` : "The disease! It jumps from plant to plant …" },
        empty: { quiet: true, hint: () => `Year ${year + 1} of 6. An empty field: there was nothing left to plant. You buy new ones for next year.` },
        done: {}
      },
      targets: (i) => i.key[0] === "k" && S.phase === "line" ? [K.target(CX, 5, { r: 1.25, k: "mid", label: "the line of light" })] : [],
      bestTarget: (i) => i.key[0] === "k" ? K.target(CX, 5) : null,
      onDrop(i) {
        if (i.key[0] === "k") toLine(+i.key[1]);
      },
      onTap(i) {
        const n = +i.key[1];
        if (S.phase === "mix") flip(n);
        else if (S.phase === "swap") swapTip(n);
      },
      layout: (n) => K.layout(n),
      tick(f, t, p) {
        jellyTime(t);
        heroTime(t);
        heroSize(c.stage);
        rg.tick(f);
        K.fx.tick(f, 0.02);
        let lk = K.look(0, 3.1), wow = 0;
        const free = (it) => H.held !== it && H.busy !== it;
        if (K.now === "dance") {
          if (["copy", "line", "hang"].includes(p)) time += f;
          const end = p === "done";
          if (p === "apart") {
            if (bad) apt = S.t;
            else if (pg[0].done) apt += f;
          }
          const rdy = p === "hang" && !!ready();
          if (rdy !== S.rdy) {
            S.rdy = rdy;
            c.refresh();
          }
          if (p === "apart" && pg[0].done !== S.pd) {
            S.pd = pg[0].done;
            c.relay();
            c.refresh();
          }
          const ap_ = p === "apart" || end, go = end ? 9 : ap_ ? apt : 0, nk = ["line", "hang"].includes(p) || ap_ ? 0 : 1;
          if (p === "copying") {
            const was = copied;
            copied = clamp2((S.t - 0.15) / 1.7, 0, 1);
            if (copied < 1) CR.forEach((q, i) => {
              if (Math.random() < f * 26) {
                const y = coilAt2(q.len, copied), a = q.g.rotation.z, x = q.g.position.x - Math.sin(a) * y + 0.15, yy = q.g.position.y + Math.cos(a) * y;
                bu.fire(1, () => ({ p: [x, yy, 0.5], v: [rnd() * 1.6, rnd() * 1.6 + 0.4, 0.3], s: 0.07, l: 0.7, c: i % 2 ? "#bcd8ff" : "#ffc0dc", g: 0.4 }));
              }
            });
            if (copied >= 1 && was < 1) {
              CR.forEach((q) => {
                q.hit = 1;
                rg.hit(q.g.position.x, q.g.position.y, 0.5, 1.1, HX[CR.indexOf(q)], 0.5);
              });
              c.sound.note(784, 0.08, 1.2);
            }
            if (S.t > 2.35) {
              cell.kick(0.7);
              rg.hit(CX, CY, 0.3, 3.2, "#c9a4ff", 0.8);
              pop(CX, CY, 40, ["#d9b8ff", "#ffffff", "#9f7bff"], 3.4, 0.07, 1.1, 0);
              c.go("line");
            }
          } else copied = p === "copy" ? zip.k * 0.99 : ["b1", "why1"].includes(p) ? 0 : 1;
          if (p === "copy") CR.forEach((q, i) => {
            if (zip.held && Math.random() < f * 12) {
              const y = coilAt2(q.len, copied), a = q.g.rotation.z;
              bu.fire(1, () => ({ p: [q.g.position.x - Math.sin(a) * y + 0.15, q.g.position.y + Math.cos(a) * y, 0.5], v: [rnd() * 1.6, rnd() * 1.6 + 0.4, 0.3], s: 0.07, l: 0.7, c: i % 2 ? "#bcd8ff" : "#ffc0dc", g: 0.4 }));
            }
          });
          nuc.k = (nuc.k ?? 1) + (nk - (nuc.k ?? 1)) * damp2(4, f);
          nuc.see(nuc.k);
          arr = Math.min(1, arr + f * 1.6);
          const pre = ap_ && !bad ? clamp2(go / PULL, 0, 1) : 0, g2 = Math.max(0, go - PULL), e = bad ? ease2(clamp2(go / 1.4, 0, 1)) : 1 - (1 - clamp2(g2 / 1.35, 0, 1)) ** 3, pin = bad ? 0 : ease2(clamp2((g2 - 0.95) / 1.45, 0, 1)), sq = pre < 1 ? Math.sin(pre * Math.PI * 0.5) : Math.max(0, 1 - g2 * 5);
          cell.set(pin, t);
          cell.U.belt.value = bad ? 0 : clamp2((g2 - 0.6) * 2, 0, 1) * (1 - ease2(clamp2((pin - 0.82) / 0.18, 0, 1)));
          cell.U.flash.value = Math.max(0, cell.U.flash.value - f * 5);
          const br = 1 + Math.sin(t * 1.5) * 6e-3, s0 = mix2(0.72, 1, 1 - (1 - arr) ** 3);
          cell.g.scale.set(s0 * br * (1 - 0.07 * sq), s0 * br * (1 + 0.05 * sq), s0);
          cell.g.position.set(CX, CY + Math.sin(t * 0.9) * 0.05, 0);
          const bob = cell.g.position.y - CY;
          if (ap_ && !bad && !end) {
            if (go < PULL && Math.random() < f * 90) bu.fire(2, () => {
              const s = Math.random() < 0.5 ? -1 : 1, y = rnd() * 3.6;
              return { p: [CX + s * (1.4 + Math.random()), CY + y, 0.5], v: [-s * 5.5, 0, 0], s: 0.07, l: 0.35, c: "#fff0b0" };
            });
            if (go >= PULL && !hitP) {
              hitP = 1;
              cell.kick(1);
              cell.U.flash.value = 1;
              rg.hit(CX, CY, -0.6, 4.6, "#ffe39a", 0.9);
              CR.forEach((q, i) => pop(CX, CY + SY[q.slot ?? 0] * 0.85, 16, [HX[i], "#fff2c0"], 4.2, 0.09, 0.9, 0.6));
              c.sound.pop(300, 0.22, 1.4);
            }
          }
          const lob = cell.lobe(pin), px = Math.max(1.95, lob + 0.85), on = p === "hang" || ap_;
          spi.k = (spi.k ?? 0) + ((nk ? 0 : end || pin > 0.9 ? 0 : 1) - (spi.k ?? 0)) * damp2(3.2, f);
          spi.im.position.set(CX, CY + bob, 0);
          spi.set(px, spi.k, pin);
          zip.tick(f);
          const strain = p === "apart" && !bad ? pg[0].k : 0;
          pg.forEach((q, i) => {
            q.on(p === "hang" || p === "apart" && !bad);
            q.move([CX + (i ? 1 : -1) * rest, CY + bob], [CX + (i ? 1 : -1) * 3.3, CY + bob]);
            q.tick(f);
          });
          if (strain > 0 && pg.some((q) => q.held)) {
            cell.kick(0.1 + 0.16 * strain);
          }
          poles.forEach((o, i) => {
            o.visible = spi.k > 0.03;
            o.position.set(CX + (i ? 1 : -1) * px, CY + bob, 0.05);
            o.scale.setScalar(spi.k * (1 + 0.08 * Math.sin(t * 6 + i)));
          });
          beam.power(p === "line" ? 0.55 + 0.25 * Math.sin(t * 4) : p === "hang" && ready() ? 0.5 + 0.4 * Math.sin(t * 9) : 0);
          nu2.forEach((q, i) => {
            const k = bad ? 0 : ease2(clamp2((g2 - 2.7) / 0.8, 0, 1));
            q.see(k * (ap_ ? 1 : 0));
            q.g.position.set(CX + (i ? 1 : -1) * lob, CY + bob, -0.05);
          });
          CR.forEach((q, i) => {
            const it = q.it;
            q.hit = Math.max(0, (q.hit || 0) - f * 2.6);
            let x = FROM[i][0] * (nk ? 0.72 : 1) + Math.sin(t * 0.6 + i * 2) * 0.06, y = FROM[i][1] * (nk ? 0.78 : 1) + Math.cos(t * 0.5 + i) * 0.06, rz = q.turn * 0.5 + Math.sin(t * 0.5 + i) * 0.1, ap = 0;
            if (q.slot != null) {
              x = Math.sin(t * 9 + i * 2) * 0.025 * (p === "hang" ? 1 : 0);
              y = SY[q.slot];
              rz = Math.sin(t * 1.3 + i) * 0.03;
            }
            if (ap_ && q.slot != null) {
              if (bad?.[i]) x = bad[i] * e * 1.25;
              else ap = e * mix2(1.3, lob, pin);
              y *= mix2(1, 0.78, e);
            }
            if (p === "line" && q.slot == null) y *= 0.9;
            it.home.set(K.wx(CX + x), (CY + bob + y) * K.sc, 0.22 * K.sc);
            if (free(it)) it.pos.lerp(it.home, ap_ || !q.go ? 1 : damp2(9, f));
            q.go = true;
            const [ux, uy] = K.un(it.pos);
            q.vx = ((q.vx || 0) + (ux - (q.lx ?? ux)) / Math.max(f, 1e-3)) * 0.5;
            q.lx = ux;
            q.g.position.set(ux, uy, H.held === it ? 0.8 : 0.22);
            q.g.rotation.z += (rz - clamp2(q.vx * 0.1, -0.7, 0.7) - q.g.rotation.z) * damp2(8, f);
            const sc = (ap_ ? mix2(1, 0.8, e) : 1) * s0 * (1 + 0.22 * Math.sin(q.hit * Math.PI) + (H.held === it ? 0.12 : 0));
            q.g.scale.setScalar(sc);
            q.set(copied, ap / sc, bad?.[i] ? 0 : 2.1 * Math.sin(Math.PI * clamp2(g2 / 1.9, 0, 1)) * (ap_ ? 1 : 0), Math.max(q.hit * 0.5, ap_ && !bad ? Math.max(0, 1 - g2 * 6) * pre * 0.8 : 0));
            for (const s of [0, 1]) {
              const k = i * 2 + s, h = hook[k], sx = CX + (s ? 1 : -1) * px, ok = p === "hang" ? hold2(k) : on && !(bad?.[i] && (s ? bad[i] < 0 : bad[i] > 0));
              let gr = 0;
              if (p === "hang" && h) {
                gr = clamp2((S.t - h.at) / 0.35, 0, 1);
                if (h.slip && S.t > h.slip && S.t < h.slip + 1.3) gr = S.t < h.slip + 0.5 ? 1 - (S.t - h.slip) * 1.2 : clamp2(0.4 + (S.t - h.slip - 0.5) * 0.75, 0, 1);
              } else if (ap_) gr = ok && !end ? 1 - clamp2((pin - 0.45) * 3, 0, 1) : 0;
              const yy = q.g.position.y;
              on && gr > 0.01 ? th.set(k, sx, CY + bob, q.g.position.x + (s ? 1 : -1) * (0.08 + ap), yy, gr, ok ? "#2fd873" : "#ff9a10", ok ? 0.034 : 0.022, 0.12, ok ? 1 : 0) : th.off(k);
              if (p === "hang" && h && ok && !h.rang) {
                h.rang = true;
                q.hit = Math.max(q.hit, 0.55);
                rg.hit(q.g.position.x + (s ? 0.14 : -0.14), yy, 0.5, 0.75, "#9dffbf", 0.45);
                pop(q.g.position.x + (s ? 0.2 : -0.2), yy, 7, "#b8ffd0", 1.6, 0.06, 0.6);
                c.sound.note(392 * 2 ** (k / 8), 0.05, 1.1);
              }
              if (h && !ok) h.rang = false;
            }
          });
          th.done();
          wl.forEach((l, i) => {
            l.visible = ap_ && !end && go > (bad ? 0.9 : 1.7);
            const n = bad ? 4 + bad.reduce((s, v) => s + (i ? v : -v), 0) : 4;
            l.say(`${n} chromosomes`);
            l.position.set(CX + (i ? 1 : -1) * (bad ? 1.75 : Math.max(1.85, lob) + (bad ? 0 : 0.35)), 1.22, 0.7);
          });
          st1.power(0.8 + 0.2 * Math.sin(t * 1.4) + cell.U.flash.value * 1.2, bad ? "#ff8a6a" : "#6fe0ff");
          if (p === "apart") {
            if (!bad && g2 > 2.4 && !flash) {
              flash = 1;
              cells = 2 ** (round + 1);
              cell.kick(0.9);
              rg.hit(CX, CY, 0.6, 2.6, "#ffd98a", 0.7);
              bu.fire(46, () => {
                const a = Math.random() * 6.283, v = 2 + Math.random() * 2.4;
                return { p: [CX, CY, 0.5], v: [Math.cos(a) * v * 0.6, Math.sin(a) * v, rnd()], s: 0.05 + Math.random() * 0.08, l: 0.9, c: ["#ffd98a", "#9fe8ff", "#ffffff"][Math.random() * 3 | 0], g: 2.4 };
              });
              c.chord(true, 523 + round * 60);
              for (let i = cells / 2; i < cells; i++) fam[i].pop = 0;
            }
            if (go > (bad ? 4.6 : 4.5)) {
              apt = 0;
              flash = 0;
              hitP = 0;
              if (bad) {
                bad = null;
                hook.forEach((h) => {
                  h.at = 0.5 + Math.random() * 2.6;
                  h.slip = 0;
                  h.rang = false;
                });
                const z = pickOne(hook);
                z.slip = z.at + 0.5;
                c.go("hang");
              } else {
                round++;
                if (round >= 3) {
                  const s = Math.round(time);
                  c.addRun({ k: "dance", n: s });
                  c.win({ dance: 1, n: s, wrong });
                } else {
                  CR.forEach((q) => {
                    q.slot = null;
                    q.go = false;
                  });
                  deal();
                  arr = 0;
                  cell.kick(0.5);
                  c.go("copy");
                }
              }
            }
          }
          const tall_ = K.sc < 1;
          fam.forEach((m, i) => {
            const on2 = i < cells, was = m.pop ?? 0;
            m.pop = clamp2(was + (on2 ? f * 2.2 : -f * 9), 0, 1);
            m.g.visible = m.pop > 0.02;
            const n = cells, cols = tall_ ? Math.min(8, n) : Math.min(4, n), rows = Math.ceil(n / cols), gap = tall_ ? 1.12 : 1.02;
            m.tx = (tall_ ? 0 : 5.3) + (i % cols - (cols - 1) / 2) * gap;
            m.ty = (tall_ ? 7.5 : 5.55) - Math.floor(i / cols) * 1.02 - (rows > 1 ? 0 : tall_ ? 0 : 0.3);
            m.x = (m.x ?? m.tx) + (m.tx - (m.x ?? m.tx)) * damp2(6, f);
            m.y = (m.y ?? m.ty) + (m.ty - (m.y ?? m.ty)) * damp2(6, f);
            if (on2 && was < 0.3 && m.pop >= 0.3) {
              m.U.kick.value = 1;
              rg.hit(m.tx, m.ty, 0.5, 1.1, "#9fe8ff", 0.6);
            }
            m.U.kick.value *= Math.exp(-3 * f);
            m.g.position.set(m.x + Math.sin(t + i) * 0.03, m.y + Math.cos(t * 0.9 + i) * 0.04, 0.1);
            m.g.scale.setScalar(Math.max(1e-3, m.pop * (1 + 0.35 * Math.sin(m.pop * Math.PI))));
          });
          if (p === "why1" && S.t > 5) c.go("copy");
          lk = K.look(-0.4, 3.6);
          wow = ap_ && !bad ? 0.3 : 0;
        }
        if (K.now === "mix") {
          mg.forEach((q) => {
            q.on(p === "mix" || p === "swap");
            q.tick(f);
          });
          al.say(bonus && p !== "mix" ? "No end of mixes" : `${seen.length} of 8 kinds`);
          const sp = p === "split";
          if (sp) {
            const was = anim;
            anim += f;
            if (was < 0.15 && anim >= 0.15) {
              big.kick(1);
              big.U.flash.value = 0.9;
              rg.hit(MX, MYY, 0.5, 3.6, "#d9b8ff", 0.8);
              pop(MX, MYY, 40, [MUM, DAD, "#ffffff"], 3.8);
            }
            if (was < 1.35 && anim >= 1.35) {
              two.forEach((q, i) => {
                q.kick(0.8);
                q.U.flash.value = 0.6;
                rg.hit(MX + (i ? 1 : -1) * big.lobe(1), MYY, 0.5, 2.2, "#ffc0e4", 0.7);
              });
              c.sound.pop(560, 0.14, 1.3);
            }
            if (was < 2.5 && anim >= 2.5) for (const x of [-1, 1]) for (const y of [-1, 1]) {
              rg.hit(MX + x * big.lobe(1), MYY + y * two[0].lobe(1), 0.6, 1.6, "#bfe6ff", 0.6);
              pop(MX + x * big.lobe(1), MYY + y * two[0].lobe(1), 12, "#ffffff", 2.2);
            }
          }
          for (const q of [big, ...two]) {
            q.U.flash.value = Math.max(0, q.U.flash.value - f * 4);
          }
          big.U.belt.value = sp ? clamp2(anim * 2, 0, 1) * (anim < 1.15 ? 1 : 0) : 0;
          two.forEach((q) => {
            q.U.belt.value = sp && anim > 1.4 && anim < 2.4 ? 1 : 0;
          });
          st2.power(0.8 + 0.2 * Math.sin(t * 1.4) + big.U.flash.value);
          arcT.forEach((v, i) => {
            arcT[i] = v + f;
            const k = clamp2(1 - v / 0.55, 0, 1), y = MYY + MY[i] + pairs[i].a.len * 0.36;
            for (const s of [0, 1]) k > 0.01 ? arcs.set(i * 2 + s, MX - 0.45, y, MX + 0.45, y - 0.05, { bow: (s ? -1 : 1) * 0.38, z: 0.7, r: 0.03 * k, k: clamp2(v * 9, 0, 1), on: 1, hex: s ? MUM : DAD }) : arcs.off(i * 2 + s);
          });
          arcs.done();
          const a1 = ease2(clamp2(anim / 1.2, 0, 1)), a2 = ease2(clamp2((anim - 1.3) / 1.2, 0, 1)), a3 = ease2(clamp2((anim - 2.9) / 0.9, 0, 1));
          const s1 = sp ? a1 : 0;
          big.set(s1, t, sp && anim > 1.25 ? 0 : 1);
          const lb = big.lobe(1);
          two.forEach((q, i) => {
            q.g.position.set(MX + (i ? 1 : -1) * lb, MYY, 0);
            q.g.rotation.z = Math.PI / 2;
            q.set(sp && anim > 1.25 ? a2 : 0, t, sp && anim > 1.25 && anim < 2.55 ? 1 : 0);
          });
          pairs.forEach((q, i) => {
            q.sh += (q.s - q.sh) * damp2(8, f);
            const an = (1 - q.sh) * Math.PI, x = 0.52 * Math.cos(an), z = Math.sin(an) * 0.5, hide = sp && anim > 2.5;
            q.g.visible = !hide;
            K.at(q.it, MX, MYY + MY[i], 0.15);
            q.g.position.set(MX, MYY + MY[i] * (sp ? mix2(1, 0.72, s1) : 1), 0.15);
            q.a.g.position.set(-x - (sp ? (q.s ? 1 : -1) * s1 * (lb - 0.52) : 0), 0, z);
            q.b.g.position.set(x + (sp ? (q.s ? 1 : -1) * s1 * (lb - 0.52) : 0), 0, -z);
            const v = sp ? a2 : 0;
            for (const h of [q.a, q.b]) {
              h.set(1);
              h.g.rotation.z = v * Math.PI / 2;
              if (v > 0) {
                h.a.position.x = -v * 0.85;
                h.b.position.x = v * 0.85;
                h.dot.visible = false;
              }
            }
          });
          out.forEach((m, j) => {
            const on2 = sp && anim > 2.5;
            m.g.visible = on2 && (bonus || a3 < 0.98);
            if (!on2) return;
            const left = j % 2 === 0, x0 = MX + (left ? -1 : 1) * lb, y0 = MYY + (j < 2 ? 1 : -1) * two[0].lobe(1);
            let x = x0, y = y0, s = 1;
            if (!bonus) {
              const k = left ? res[0] : res[1];
              x = mix2(x0, AX(k), a3);
              y = mix2(y0, AYY(k), a3) + Math.sin(a3 * Math.PI) * 0.5;
              s = mix2(1, 0.68, a3);
            }
            m.g.position.set(x, y, 0.5);
            m.g.scale.setScalar(s);
          });
          if (sp && !bonus && anim > 3.8 && S.t > 3) {
            for (const k of res) if (!seen.includes(k)) {
              seen.push(k);
              album[k].p = 0;
              rg.hit(AX(k), AYY(k), 0.6, 1.5, "#ffffff", 0.6);
              pop(AX(k), AYY(k), 20, ["#d9b8ff", "#ffffff", "#ff9ad8"], 2.4);
            }
            if (fresh) c.chord(true, 440 + seen.length * 40);
            else c.sound.pop(180, 0.12, 0.7);
            anim = 0;
            c.go(seen.length >= 8 ? "swap" : "mix");
          }
          if (sp && bonus && anim > 6.5) {
            c.addRun({ k: "mix", n: tries });
            c.win({ mix: 1, n: tries });
          }
          album.forEach((m, i) => {
            const h = seen.includes(i);
            m.p = clamp2(m.p + (h ? f * 3 : -f * 9), 0, 1);
            m.g.visible = m.p > 0.02;
            if (h) m.show(bits(i).map((b, j) => [b ? MUM : DAD, null, [0.95, 0.78, 0.62][j]]));
            m.g.scale.setScalar(Math.max(1e-3, m.p * (1 + 0.3 * Math.sin(m.p * Math.PI))));
          });
          if (p === "why2" && S.t > 6) c.go("mix");
          lk = K.look(sp ? MX : 0, 3.1);
          wow = bonus && sp ? 0.2 : 0;
        }
        if (K.now === "farm") {
          yl.say(`Year ${Math.min(YEARS, year + 1)} of 6`);
          sl.say(`${store} potatoes`);
          if (p === "b3" || p === "why3") field.plants.forEach((q, i) => {
            q.on = true;
            q.v = i < 6 ? 0 : i;
            q.grow = Math.min(1, q.grow + f * 0.5);
            q.ill = q.dug = 0;
          });
          if (p === "why3" && S.t > 6) {
            field.plants.forEach((q) => {
              q.on = false;
              q.grow = 0;
            });
            c.go("plant");
          }
          if (p === "year") {
            const il = fall.some(Boolean);
            field.plants.forEach((q, i) => {
              q.grow = clamp2((S.t - i % 6 * 0.05) / 1.9, 0, 1);
              const w = clamp2((S.t - 2.3 - i % 6 * 0.16) / 0.8, 0, 1);
              q.ill = fall[i] ? w : 0;
              if (fall[i] && w > 0.05 && w < 0.3 && Math.random() < f * 9) bu.fire(4, () => ({ p: [field.X(i) - 0.2 + rnd() * 0.6, field.Y(i) + 0.3 + Math.random() * 0.8, 1.1], v: [0.8 + Math.random(), 0.5 + rnd(), 0], s: 0.06 + Math.random() * 0.08, l: 1.2, c: ["#6a4a2a", "#8a7a4a", "#4a3a3a"][Math.random() * 3 | 0], g: -0.2 }));
              const d0 = il ? 3.9 : 2.5, d = clamp2((S.t - d0 - i % 6 * 0.1) / 0.5, 0, 1);
              if (d > 0 && !q.dug && q.ill < 0.5) {
                const n = q.v ? CROP.seed : CROP.clone;
                store += n;
                got += n;
                q.dug = 0.01;
                c.sound.note(523 * 2 ** (i % 12 / 12), 0.05, 1.2);
                bu.fire(12, () => ({ p: [field.X(i) - 0.2 + rnd() * 0.5, field.Y(i) + 0.2, 1.3], v: [rnd() * 2.2, 1.6 + Math.random() * 2.6, rnd()], s: 0.05 + Math.random() * 0.07, l: 0.9, c: q.v ? FLOWERS[q.v % 6] : ["#ffd98a", "#fff4c8"][Math.random() * 2 | 0], g: 4 }));
                rg.hit(field.X(i) - 0.2, field.Y(i) + 0.1, 1.2, 1, "#ffe39a", 0.5);
                c.refresh();
              }
              if (q.dug) q.dug = Math.min(1, q.dug + f * 2.2);
            });
            if (il && !extra && S.t > 2.3) {
              extra = 1;
              hungry = field.plants.every((_, i) => fall[i]);
              c.sound.pop(120, 0.4, 0.6);
              c.refresh();
            }
            if (!il && !extra && S.t > 2.3) {
              extra = 1;
              hungry = false;
              c.refresh();
            }
            if (S.t > (il ? 7.2 : 4.6)) nextYear();
          }
          if (p === "empty" && S.t > 3.6) {
            hungry = false;
            nextYear();
          }
          field.tick(t);
          lk = K.look(0, 2.9);
          K.dim(f, p === "year" && fall.some(Boolean) && S.t > 2 ? 0.26 : 0.06);
        } else K.dim(f, 0.06);
        return { look: p === "done" ? null : lk, wow };
      },
      over: (r) => r.dance ? r.wrong ? `Eight cells in ${r.n} seconds!` : `Eight cells in ${r.n} seconds, not one mistake!` : r.mix ? r.n === 4 ? "All eight with only 4 splits!" : `All eight kinds with ${r.n} splits!` : `${r.n} potatoes in six years!`,
      after: (r) => r.dance ? [["Dance again", "dance"], ["The big shuffle", "mix"], ["Potato farm", "farm"]] : r.mix ? [["Shuffle again", "mix"], ["Potato farm", "farm"]] : [["Farm again", "farm"], ["Cell dance", "dance"]],
      next: [["The big shuffle", "Find all eight egg cells", "mix", "mix"], ["Potato farm", "Clones or seeds?", "farm", "farm"], ["How does it work?", "Copies, halves and clones", "film"]],
      card: (r) => r.dance ? { n: r.n, unit: "s", label: "for three dances", say: ((b) => b && r.n <= b ? "The best time in this class!" : `The best time in this class: ${b} s.`)(c.best("dance", true)), bars: [["Fly embryo", 8, "#ffb52e"], ["Bacteria", 20, "#2f9d55"], ["Your skin cell", 1440, "#2f86de"]].map(([a, v, q], i) => ({ name: a, v: Math.log10(v), text: ["8 min", "20 min", "about a day"][i], fill: q, main: i === 2 })), ask: ASK[0] } : r.mix ? { n: r.n, unit: "", label: "splits for all eight", say: r.n === 4 ? "Fewer is not possible!" : "It can be done with 4. Each split gives a mix and its opposite.", bars: [["3 pairs", 3, "#a98bf0", "8 mixes"], ["4 pairs: fruit fly", 4, "#ffb52e", "16 mixes"], ["23 pairs: you", 23, "#f0457c", "8 388 608 mixes"]].map(([a, v, q, x]) => ({ name: a, v, text: x, fill: q, main: v === 23 })), ask: ASK[1] } : { n: r.n, unit: "", label: "potatoes in six years", say: ((b) => b && r.n >= b ? "The best harvest in this class!" : `The best harvest in this class: ${b}.`)(c.best("farm")), bars: [["You", r.n, "#2f86de"], ["Only clones", 240, "#e2b468"], ["Only seeds", 224, "#b58cff"]].map(([a, v, q], i) => ({ name: a, v, text: i ? `about ${v}` : String(v), fill: q, main: !i })), ask: ASK[2] },
      stats: () => K.now === "dance" ? [[`${Math.round(time)} s`, "time"], [`${Math.min(3, round + 1)} / 3`, "dance"], [String(cells), "cells"]] : K.now === "mix" ? [[String(tries), "splits"], [`${seen.length} / 8`, "kinds"], ["3", "pairs"]] : [[`${Math.min(6, year + 1)} / 6`, "year"], [String(store), "potatoes"], [String([12, 6, 0][plan]), "clones planted"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "dance" ? ["Cell dance", `${r.n} s`, 3500 / Math.max(35, r.n), "#2f86de"] : r.k === "mix" ? ["The big shuffle", String(r.n), 400 / Math.max(4, r.n), "#f0457c"] : ["Potato farm", String(r.n), r.n / 4.8, "#e2b468"],
      leave() {
        K.dim(1, 0);
      },
      debug: { zip: () => zip.auto(), line: () => toLine(CR.findIndex((q) => q.slot == null)), yank, isReady: () => !!ready(), flip: (i) => flip(i), cut: splitUp, swap: () => swapTip(pairs.findIndex((p) => !p.cut)), plant: (k) => plantIt(k), smart: () => {
        if (S.phase !== "mix") return;
        const k = [0, 1, 2, 3].map((v) => v).find((v) => !seen.includes(v));
        bits(k).forEach((b, i) => {
          pairs[i].s = b;
        });
        splitUp();
      }, info: () => [S.phase, round, seen.length, year, store, sick.join(",")] }
    };
  }
});
export {
  split_lab_default as default
};
