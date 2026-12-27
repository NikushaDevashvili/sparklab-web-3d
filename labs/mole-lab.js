// app/labs/mole-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet } from "../core/scene.js";
import { playSet } from "../core/play.js";
import { label as label2 } from "../core/rice.js";
import { halo as halo2 } from "../core/hero.js";

// app/core/heaps.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, box, write, FONT } from "../core/kit.js";
import { tr, onLang } from "../core/i18n.js";
import { flesh, metal, clear, halo, syrup } from "../core/hero.js";
import { crowd } from "../core/jelly.js";
import { FBM } from "../core/blaze.js";
import { sweep, lump } from "../core/torso.js";
import { lathe, glassPot, wood } from "../core/play.js";
import { label } from "../core/rice.js";
import { makeStory } from "../core/story.js";
import { AT } from "./mole-chem.js";
var Z3 = 1.728;
var TAU = 6.28318;
var C = new T.Color();
var Q = new T.Quaternion();
var EU = new T.Euler();
var side = (v) => Math.cbrt(v * Z3);
var rnd = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
var canvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d"), t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return { x, t, w, h };
};
var STEEP = 0.72;
var KV = 0.649 * STEEP / 0.62;
function makeHeap(n = 460, size = 0.05) {
  const g = new T.Group(), mats = [0, 1].map((m) => m ? metal("#8a949e", { rough: 0.3 }) : flesh("#fff", { gloss: 0.35, sss: 1.2, bump: 0.5 })), core = mesh(lathe([[1, 0], [0.8, 0.2], [0.55, 0.46], [0.3, 0.73], [0.12, 0.93], [0, 1]], 56), mats[0], 0, 0, 0, g), im = crowd(n, box(1, 1, 1, 0.14), flesh("#fff", { inst: true, gloss: 1.1, sss: 1.1 }), g);
  let was = -1, hex = "#fff";
  return { g, r: 0, h: 0, show(v, col, met = 0) {
    if (col && col !== hex) {
      hex = col;
      was = -1;
      core.material = mats[met ? 1 : 0];
      (core.material.uniforms.c || core.material.uniforms.a_ || {}).value?.set?.(C.set(hex).multiplyScalar(0.94));
    }
    const r = Math.cbrt(Math.max(1e-6, v) / KV);
    this.r = r;
    this.h = r * STEEP;
    if (Math.abs(r - was) < 3e-3) return;
    was = r;
    core.scale.set(r, r * STEEP, r);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, q = Math.sqrt((i + 0.5) / n), j = 1 + 0.05 * Math.sin(i * 7.7), y = (1 - q) * (1 - 0.22 * Math.sin(q * 3.14));
      C.set(hex).multiplyScalar(0.8 + 0.32 * rnd(i));
      im.set(i, Math.cos(a) * q * r * j, y * r * STEEP + size * 0.25, Math.sin(a) * q * r * j, size * (0.7 + 0.7 * rnd(i + 0.5)) * Math.min(1, r * 3), "#" + C.getHexString(), Q.setFromEuler(EU.set(i * 1.7, i * 2.9, i)));
    }
    im.done();
  } };
}
var silver = () => metal("#a3afbc", { rough: 0.04 });
var gold = () => metal("#ffcf52", { rough: 0.22 });
function makeDome() {
  const g = new T.Group();
  mesh(lathe([[1.05, 0], [1.08, 0.03], [1.06, 0.09], [1, 0.11], [0.985, 0.3], [0.95, 0.52], [0.86, 0.76], [0.7, 0.95], [0.46, 1.09], [0.2, 1.155], [0, 1.165]], 84), silver(), 0, 0, 0, g);
  for (const [r, y, w] of [[1.045, 0.06, 0.03], [0.985, 0.3, 0.016]]) mesh(new T.TorusGeometry(r, w, 12, 90).rotateX(1.571), gold(), 0, y, 0, g);
  mesh(lathe([[0.2, 1.15], [0.19, 1.19], [0.08, 1.22], [0.065, 1.3], [0, 1.3]], 34), gold(), 0, 0, 0, g);
  mesh(new T.SphereGeometry(0.145, 32, 24), gold(), 0, 1.4, 0, g);
  g.userData = { mouth: 1.5, hit: [1.08, 1.55] };
  return g;
}
function makePlate(parent) {
  const g = new T.Group();
  parent?.add(g);
  mesh(lathe([[0, 0], [0.72, 0], [0.8, 0.03], [1.14, 0.09], [1.24, 0.14], [1.22, 0.165], [1.1, 0.13], [0.84, 0.085], [0, 0.085]], 84), flesh("#ffffff", { gloss: 1.1 }), 0, 0, 0, g);
  mesh(new T.TorusGeometry(1.225, 0.02, 10, 90).rotateX(1.571), gold(), 0, 0.152, 0, g);
  mesh(new T.TorusGeometry(0.9, 0.01, 8, 80).rotateX(1.571), gold(), 0, 0.098, 0, g);
  return g;
}
var cube = (h, s = side(h.L)) => mesh(box(s, s, s, s * 0.07), h.id === "au" ? metal("#ffc531", { rough: 0.12 }) : metal("#aab4bf", { rough: 0.26 }), 0, s / 2, 0);
function makeMole(h, parent) {
  const g = new T.Group(), b = new T.Group();
  parent?.add(g);
  g.add(b);
  let k = 0, H = h.L ? side(h.L) : 0.3, tilt = 0;
  if (h.kind === "cube") b.add(cube(h)), b.children[0].rotation.y = 0.55;
  if (h.kind === "water") {
    const r = 0.245, d = h.L * Z3 / (Math.PI * r * r);
    glassPot(r + 0.035, 0.62, b);
    const w = mesh(new T.CylinderGeometry(r, r, d, 48), syrup("#8fd6ff", "#1f86d4", { a: 0.82 }), 0, 0.075 + d / 2, 0, b);
    w.castShadow = false;
    w.renderOrder = 5;
    H = 0.62;
  }
  if (h.kind === "heap") {
    const q = makeHeap(620, 0.04);
    q.show(h.L * Z3, "#ffffff");
    b.add(q.g);
    H = q.h;
  }
  let ball2 = null;
  if (h.kind === "balloon") {
    const R = side(h.L * 3 / (4 * Math.PI));
    ball2 = new T.Group();
    b.add(ball2);
    const pts = [...Array(40)].map((_, i) => {
      const a = i / 39 * Math.PI, y = -Math.cos(a), x = Math.sin(a) * (y < 0 ? 1 + 0.1 * y * y * -1 : 1);
      return [Math.max(0, x) * 0.985, y < 0 ? y * 1.13 : y * 0.97];
    });
    const m = flesh("#ff3f8e", { deep: "#b4004c", gloss: 1.5, sss: 1.7, rim: "#ffd6e8" });
    mesh(lathe(pts.map(([x, y]) => [x * R, (y + 1.13) * R]), 90), m, 0, 0.14, 0, ball2);
    mesh(new T.ConeGeometry(0.1, 0.14, 20), m, 0, 0.1, 0, ball2);
    H = R * 2.1 + 0.14;
    g.userData.R = R;
  }
  g.visible = false;
  return { g, h, H, get k() {
    return k;
  }, show(on) {
    g.visible = on;
    k = 0;
  }, tick(f, t) {
    if (!g.visible) return;
    k = Math.min(1, k + f / (ball2 ? 3 : 0.55));
    if (ball2) {
      const e = 1 - (1 - k) ** 2.2, w = calm ? 0 : (1 - k) * 0.1 * Math.sin(t * 17) + 0.01 * Math.sin(t * 2.1);
      ball2.scale.set(e * (1 + w) + 0.02, e * (1 - w) + 0.02, e * (1 + w) + 0.02);
      tilt = Math.sin(t * 0.8) * 0.018;
      ball2.rotation.z = calm ? 0 : tilt;
    } else b.scale.setScalar(k < 1 ? 1 + 0.25 * Math.sin(k * 3.14) : 1);
  } };
}
function makeSign(h, parent, { post = 1.9 } = {}) {
  const g = new T.Group(), c = canvas(520, 400), x = c.x;
  parent?.add(g);
  if (post) {
    mesh(new T.CylinderGeometry(0.035, 0.035, post, 14), gold(), 0, post / 2, -0.06, g);
    mesh(lathe([[0, 0], [0.24, 0], [0.24, 0.04], [0.06, 0.08], [0, 0.08]], 34), gold(), 0, 0, -0.06, g);
  }
  const f = new T.Group();
  f.position.y = post;
  g.add(f);
  const rim = flesh("#2f6fd8", { gloss: 1 });
  mesh(box(1.36, 1.06, 0.1, 0.1), rim, 0, 0, -0.045, f);
  mesh(new T.PlaneGeometry(1.24, 0.954), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), 0, 0, 0.012, f).castShadow = false;
  let ok = false;
  const fit = (s, y, z, col, w = 800) => {
    x.font = `${w} ${z}px ${FONT}`;
    while (x.measureText(s).width > 480) x.font = `${w} ${--z}px ${FONT}`;
    x.fillStyle = col;
    x.fillText(s, 260, y);
  };
  const draw = () => {
    x.fillStyle = ok ? "#e4ffe9" : "#ffffff";
    x.fillRect(0, 0, 520, 400);
    x.textAlign = "center";
    x.textBaseline = "middle";
    fit(h.f, 100, 150, "#14253d");
    fit(h.g.toFixed(1), 226, 116, ok ? "#12843a" : "#1b63c4");
    fit(tr(h.name), 340, 82, "#33404f", 800);
    c.t.needsUpdate = true;
  };
  onLang(draw);
  draw();
  return { g, f, ok(v) {
    if (v === ok) return;
    ok = v;
    rim.uniforms && [...Object.values(rim.uniforms)].forEach((u) => {
      if (u.value?.isColor && u.value.getHex() === C.set(v ? "#2f6fd8" : "#25b255").getHex()) u.value.set(v ? "#25b255" : "#2f6fd8");
    });
    draw();
  } };
}
function makeWeight(n) {
  const g = new T.Group(), r = 0.26 + 0.034 * Math.cbrt(n), m = gold();
  mesh(lathe([[0, 0], [r * 0.96, 0], [r, 0.03], [r, r * 1.15], [r * 0.94, r * 1.21], [r * 0.42, r * 1.27], [r * 0.3, r * 1.4], [r * 0.3, r * 1.5], [r * 0.5, r * 1.62], [r * 0.54, r * 1.78], [r * 0.42, r * 1.94], [0, r * 2]], 56), m, 0, 0, 0, g);
  const c = canvas(256, 112), x = c.x;
  const draw = () => {
    x.clearRect(0, 0, 256, 112);
    x.fillStyle = "#3a2404";
    x.font = `800 74px ${FONT}`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(`${n} ${tr("g")}`, 128, 60);
    c.t.needsUpdate = true;
  };
  onLang(draw);
  draw();
  const a = 1.5, pl = mesh(new T.CylinderGeometry(r * 1.012, r * 1.012, r * a * 0.4375, 30, 1, true, -a / 2, a), new T.MeshBasicMaterial({ map: c.t, transparent: true, toneMapped: false }), 0, r * 0.6, 0, g);
  pl.castShadow = false;
  pl.renderOrder = 4;
  g.userData = { mouth: r * 2, hit: [r + 0.14, r * 2 + 0.1] };
  return g;
}
function makeCrown() {
  const g = new T.Group(), b = new T.Group(), p = [];
  g.add(b);
  for (let i = 0; i <= 90; i++) {
    const a = i / 90 * TAU;
    p.push([Math.cos(a), Math.sin(a), Math.abs(Math.cos(a * 2.5))]);
  }
  const G = new T.BufferGeometry(), v = [], ix = [];
  p.forEach(([c, s, k], i) => {
    const y = 0.2 + 0.3 * (1 - k) ** 1;
    for (const [r, yy] of [[0.4, 0], [0.46, y], [0.42, y], [0.36, 0]]) v.push(c * r, yy, s * r);
    if (i < 90) for (let q = 0; q < 4; q++) {
      const a = i * 4 + q, d = i * 4 + (q + 1) % 4;
      ix.push(a, d, a + 4, d, d + 4, a + 4);
    }
  });
  G.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  G.setIndex(ix);
  const G2 = G.toNonIndexed();
  G2.computeVertexNormals();
  const m = gold();
  m.side = T.DoubleSide;
  mesh(G2, m, 0, 0, 0, b);
  mesh(new T.TorusGeometry(0.41, 0.035, 12, 60).rotateX(1.571), gold(), 0, 0.03, 0, b);
  for (let i = 0; i < 5; i++) {
    const a = (i + 0.5) / 5 * TAU;
    mesh(new T.SphereGeometry(0.055, 18, 14), flesh(["#ff3f6e", "#2f9bff", "#35c46a", "#ff9a24", "#9a6bff"][i], { gloss: 1.6 }), Math.cos(a) * 0.455, 0.53, Math.sin(a) * 0.455, b);
  }
  const h = halo("#ffe08a", 1.7, 0.45, 3);
  h.position.y = 0.3;
  b.add(h);
  g.userData = { mouth: 0.6, hit: [0.62, 0.85] };
  return g;
}
function makeScale(parent) {
  const g = new T.Group();
  parent?.add(g);
  mesh(box(3.3, 0.6, 2.7, 0.2), flesh("#ffffff", { gloss: 1 }), 0, 0.34, 0, g);
  mesh(box(3.34, 0.07, 2.74, 0.03), gold(), 0, 0.1, 0, g);
  mesh(new T.CylinderGeometry(0.42, 0.5, 0.16, 40), flesh("#33404f"), 0, 0.72, -0.1, g);
  mesh(lathe([[0, 0.8], [1.24, 0.8], [1.38, 0.86], [1.4, 0.92], [1.35, 0.92], [1.22, 0.85], [0, 0.85]], 90), silver(), 0, 0, -0.1, g);
  const c = canvas(640, 150), x = c.x;
  mesh(box(2.42, 0.48, 0.08, 0.1), flesh("#14242e", { gloss: 0.8 }), 0, 0.37, 1.335, g).rotation.x = -0.1;
  const m = mesh(new T.PlaneGeometry(2.12, 0.42), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), 0, 0.37, 1.385, g);
  m.rotation.x = -0.1;
  m.castShadow = false;
  let was = "";
  return { g, top: 0.855, show(v, hue = "#7dffb0") {
    const s = v.toFixed(1) + " " + tr("g"), id = s + hue;
    if (id === was) return;
    was = id;
    x.fillStyle = "#071a14";
    x.fillRect(0, 0, 640, 150);
    x.fillStyle = hue;
    x.shadowColor = hue;
    x.shadowBlur = 20;
    x.font = `700 118px ${FONT}`;
    x.textAlign = "right";
    x.textBaseline = "middle";
    x.fillText(s, 612, 82);
    x.shadowBlur = 0;
    c.t.needsUpdate = true;
  } };
}
function makeHopper(parent) {
  const g = new T.Group();
  parent?.add(g);
  const f = mesh(lathe([[0.13, 0], [0.13, 0.55], [0.96, 1.42], [1.02, 2.05], [0.97, 2.05], [0.91, 1.46], [0.08, 0.58], [0.08, 0]], 72), clear("#cfeaf8", { a: 0.1, edge: 0.8 }), 0, 0, 0, g);
  f.renderOrder = 9;
  f.castShadow = false;
  const m = [flesh("#fff", { gloss: 0.3, sss: 1.1, bump: 0.7 }), metal("#8a949e", { rough: 0.32 })], body = mesh(new T.CylinderGeometry(1, 0.09, 1, 60), m[0], 0, 0, 0, g);
  body.castShadow = false;
  mesh(new T.TorusGeometry(1.03, 0.055, 16, 80).rotateX(1.571), gold(), 0, 2.05, 0, g);
  mesh(new T.TorusGeometry(0.99, 0.045, 14, 80).rotateX(1.571), gold(), 0, 1.5, 0, g);
  mesh(sweep([[0, 1.5, -1], [0, 1.5, -1.5], [0, 0.8, -1.62], [0, -3.4, -1.62]], 0.075, { seg: 60, round: 16 }), metal("#d3dbe3", { rough: 0.25 }), 0, 0, 0, g);
  mesh(box(0.4, 0.24, 0.4, 0.07), flesh("#e5402f", { gloss: 1.1 }), 0, 0.3, 0, g);
  const bar = new T.Group();
  g.add(bar);
  mesh(new T.CylinderGeometry(0.04, 0.04, 1, 16).rotateZ(1.571), metal("#d3dbe3", { rough: 0.25 }), 0.55, 0.3, 0, bar);
  mesh(new T.SphereGeometry(0.13, 24, 18), flesh("#e5402f", { gloss: 1.2 }), 1.08, 0.3, 0, bar);
  return { g, fill(hex, met = 0) {
    body.material = m[met ? 1 : 0];
    const U = body.material.uniforms, k = Object.keys(U).find((q) => U[q].value?.isColor);
    if (k) U[k].value.set(hex);
  }, level(k) {
    const H = mix(0.28, 1.3, k), R = clamp(0.09 + H / 0.9 * 0.84, 0.12, 0.9);
    body.scale.set(R, H, R);
    body.position.y = 0.56 + H / 2;
    body.visible = k > 0.01;
  }, open(k) {
    bar.position.x = k * 0.85;
  } };
}
function makeRain(parent, n = 130) {
  const im = crowd(n, box(1, 1, 1, 0.14), flesh("#fff", { inst: true, gloss: 1.1, sss: 1.1 }), parent), L = Array.from({ length: n }, () => ({ l: 0 }));
  let j = 0, acc = 0, hex = "#fff";
  return { im, colour(h) {
    hex = h;
  }, tick(f, on, x, y0, z, y1, r) {
    acc += on * f * 110;
    while (acc > 1) {
      acc--;
      Object.assign(L[j++ % n], { l: 1, x: x + (Math.random() - 0.5) * 0.1, y: y0, z: z + (Math.random() - 0.5) * 0.1, vx: 0, vy: -1.5 - Math.random(), vz: 0, b: 0, a: Math.random() * 6 });
    }
    L.forEach((q, i) => {
      if (q.l <= 0) {
        im.off(i);
        return;
      }
      q.vy -= 14 * f;
      q.x += q.vx * f;
      q.y += q.vy * f;
      q.z += q.vz * f;
      const g = y1 - Math.hypot(q.x - x, q.z - z) * STEEP;
      if (q.y < g && q.vy < 0) {
        if (q.b++ > 1) q.l = 0;
        else {
          const a = Math.random() * 6.28, v = 0.5 + Math.random() * 0.8;
          q.y = g;
          q.vy = 1.2 + Math.random();
          q.vx = Math.cos(a) * v;
          q.vz = Math.sin(a) * v;
        }
      }
      if (Math.hypot(q.x - x, q.z - z) > r + 0.25) q.l = 0;
      im.set(i, q.x, q.y, q.z, 0.055, hex, Q.setFromEuler(EU.set(q.a, q.a * 2, 0)));
    });
    im.done();
  } };
}
function makeSpoon(parent) {
  const g = new T.Group();
  parent?.add(g);
  const m = silver();
  mesh(lump(0.3, 0.13, 0.24, (x, y, z) => [x, y > 0 ? y * -0.35 : y, z]), m, 0, 0, 0, g);
  mesh(sweep([[0.24, 0.02, 0], [0.6, 0.14, 0], [1.05, 0.3, 0], [1.35, 0.36, 0]], 0.042, { seg: 40, round: 14 }), m, 0, 0, 0, g);
  const q = makeHeap(60, 0.05);
  q.show(0.012, "#ffffff");
  q.g.position.y = -0.01;
  g.add(q.g);
  return { g, load(k, hex) {
    q.g.visible = k > 0.02;
    q.show(0.01 * k + 5e-4, hex);
  } };
}
function makeSlip(parent) {
  const c = canvas(760, 900), x = c.x, g = new T.Group();
  parent?.add(g);
  mesh(box(3.42, 4.02, 0.16, 0.2), wood({ gloss: 0.6 }), 0, 0, -0.1, g);
  mesh(new T.PlaneGeometry(3.18, 3.766), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), 0, 0, 0, g).castShadow = false;
  for (const s of [-1, 1]) mesh(box(0.12, 0.5, 0.5, 0.05), wood(), s * 1.2, -2.12, -0.12, g);
  let was = "", o = null, sum = false;
  const draw = () => {
    if (!o) return;
    const W = 760, H = 900;
    x.fillStyle = "#fffaf0";
    x.fillRect(0, 0, W, H);
    x.fillStyle = "#1b63c4";
    x.fillRect(0, 0, W, 118);
    x.textAlign = "center";
    x.textBaseline = "middle";
    const fit = (s, y, z, col, w2 = 800, m = W - 50, X = W / 2) => {
      x.font = `${w2} ${z}px ${FONT}`;
      while (x.measureText(s).width > m) x.font = `${w2} ${--z}px ${FONT}`;
      x.fillStyle = col;
      x.fillText(s, X, y);
    };
    fit(tr("Weigh out"), 62, 70, "#fff");
    fit(`${o.n} ${tr("mol")}`, 212, 140, "#c2261c");
    fit(o.s.f, 344, 112, "#14253d");
    fit(tr(o.s.name), 432, 58, "#4a5668", 700);
    const P = o.s.p, w = Math.min(168, (W - 40) / P.length - 14);
    P.forEach(([e, k], i) => {
      const X = W / 2 + (i - (P.length - 1) / 2) * (w + 14);
      x.fillStyle = "#e6eefa";
      x.beginPath();
      x.roundRect(X - w / 2, 500, w, 224, 24);
      x.fill();
      fit(e, 566, 92, "#14253d", 800, w - 16, X);
      fit(`${+AT[e].toFixed(1)}`, 652, 58, "#1b63c4", 800, w - 16, X);
      fit(`× ${k}`, 698, 38, "#c2261c", 800, w - 16, X);
    });
    const M = P.reduce((s, [e, k]) => s + AT[e] * k, 0);
    fit(sum ? `1 ${tr("mol")} = ${M.toFixed(1)} ${tr("g")}` : `1 ${tr("mol")} = ? ${tr("g")}`, 812, 78, sum ? "#12843a" : "#8a93a0");
    c.t.needsUpdate = true;
  };
  onLang(draw);
  return { g, show(q) {
    o = q;
    sum = false;
    was = "";
    void was;
    draw();
  }, sum(v) {
    if (sum !== v) {
      sum = v;
      draw();
    }
  } };
}
var DEEP = 7.2;
var LENS = 2.55;
var A0 = LENS * 0.25;
var HALF = 0.016;
var MARKS = [["Iron cube", 0.02], ["A hair", 8e-5], ["A bacterium", 2e-6], ["A virus", 1e-7], ["An atom", 25e-11]].map(([name, m]) => ({ name, m, z: Math.min(DEEP, Math.max(0, Math.log10(HALF / m))) }));
function makeLens(parent, { stand = true } = {}) {
  const g = new T.Group(), U = { z: { value: 0 }, t: { value: 0 }, k: { value: 1 } };
  parent?.add(g);
  const pl = mesh(new T.CircleGeometry(LENS, 96), new T.ShaderMaterial({ uniforms: U, vertexShader: `varying vec2 p;void main(){p=position.xy/${LENS.toFixed(2)};gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 p;uniform float z,t,k;${FBM}
float vis(float n){return smoothstep(.10,.55,n)*smoothstep(70.,18.,n);}
vec2 h22(vec2 q){return vec2(h2(q+3.1),h2(q+17.7));}
vec3 cel(vec2 q){vec2 i=floor(q),f=fract(q);float d1=9.,d2=9.,id=0.;for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 o=vec2(float(a),float(b));vec2 r=o+.15+.7*h22(i+o)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=h2(i+o+9.);}else if(d<d2)d2=d;}return vec3(sqrt(d1),sqrt(d2),id);}
float hexd(vec2 q,out vec2 c){float r=q.y/.8660;float j=floor(r+.5);float b=1e9;c=vec2(0.);for(int n=-1;n<=1;n++){float jj=j+float(n);float ox=mod(jj,2.)*.5;vec2 o=vec2(floor(q.x-ox+.5)+ox,jj*.8660);float d=distance(q,o);if(d<b){b=d;c=o;}}return b;}
void main(){float r=length(p);float H=${HALF.toFixed(3)};float ps=pow(10.,-z);
vec3 st=mix(vec3(.40,.46,.54),vec3(.80,.85,.91),smoothstep(-.9,.9,p.y+.35*p.x));
float nA=160.*ps;if(nA>.08){vec2 q=p*nA;float s=fb(vec2(q.x*.35,q.y*7.))*.6+fb(vec2(q.x*.12+4.,q.y*19.))*.4;st*=1.+(s-.5)*.75*vis(nA);}
float nB=530.*ps;if(nB<120.&&nB>.04){vec2 q=p*nB+vec2(.4,.25);vec3 c=cel(q);float v=smoothstep(110.,30.,nB)*smoothstep(.05,.3,nB);float lam=.5+.5*sin(dot(q,vec2(cos(c.z*6.28),sin(c.z*6.28)))*26.);st*=mix(1.,.62+.62*c.z,v);st+=v*(lam-.5)*.10*smoothstep(12.,4.,nB);st=mix(st,vec3(.12,.15,.20),v*(1.-smoothstep(.02,.09,c.y-c.x))*.85);}
float nC=5.3e4*ps;if(nC<90.&&nC>.05){vec2 q=p*nC;float w=q.y*.9+q.x*.25+fb(q*.6)*1.6;float f=fract(w),v=vis(nC);st*=1.+v*(.34*(f-.5));st=mix(st,vec3(.95,.98,1.),v*smoothstep(.90,.99,f)*.55);float pit=length(fract(q*.45+.5)-.5);st*=1.-v*.45*smoothstep(.16,.04,pit);}
float nD=1.6e6*ps;if(nD<90.&&nD>.05){vec2 q=p*nD;float w=q.x*.8-q.y*.45+fb(q*.5+7.)*1.2;float f=fract(w),v=vis(nD);st*=1.+v*(.42*(f-.45));st=mix(st,vec3(.80,.92,1.),v*smoothstep(.86,.98,f)*.6);}
float nE=6.34e7*ps;if(nE<150.){vec2 q=p*nE,c;float d=hexd(q,c);float v=smoothstep(140.,24.,nE);float R=.5;float h=sqrt(max(0.,1.-pow(d/R,2.)));vec3 N=normalize(vec3((q-c)/R,h+.02));float df=max(dot(N,normalize(vec3(-.45,.65,.65))),0.);vec3 a=mix(vec3(.20,.30,.46),vec3(.66,.78,.92),df)+pow(max(dot(N,normalize(vec3(-.35,.55,.95))),0.),40.)*.9;a*=smoothstep(.0,.25,h)*.85+.15;a*=.88+.24*h2(c*3.+1.);st=mix(st,a,v);}
float sq=.0096/H/ps;vec2 b=abs(p)/sq;float e=max(b.x,b.y);float gr=fb(vec2(p.x*1.6,p.y*14.));vec3 bg=mix(vec3(.60,.38,.20),vec3(.84,.62,.38),gr*.8+p.y*.18+.12);bg*=1.-.35*smoothstep(1.35,1.0,length(max(b-vec2(.92,.80),0.))+.75)*step(p.y,.0);float ed=smoothstep(1.0,.93,e);st=mix(st+.22,st,ed);vec3 c=mix(bg,st,smoothstep(1.012,1.,e));
float sh=8e-5/H/ps;if(sh>.004&&sh<5.){float y=(p.y+.62*sh*1.6+p.x*.18)/sh*2.;float m=smoothstep(1.03,.97,abs(y));float cy=sqrt(max(0.,1.-y*y));vec3 hc=mix(vec3(.20,.09,.03),vec3(.62,.34,.15),cy)*(.8+.35*fb(vec2(p.x/sh*3.,y*2.)));hc+=pow(cy,14.)*.20;c=mix(c*(1.-.35*smoothstep(1.7,1.,abs(y-.35))),hc,m*smoothstep(5.,3.,sh));}
float sb=2e-6/H/ps;if(sb>.02&&sb<6.){vec2 q=(p-vec2(-.40,.30)*sb)/sb;q=mat2(.9,.43,-.43,.9)*q;float d=length(q-vec2(clamp(q.x,-.32,.32),0.))-.20;float m=smoothstep(.015,-.015,d);float in_=smoothstep(.0,-.2,d);vec3 bc=mix(vec3(.10,.45,.18),vec3(.62,.92,.40),in_)+.15*fb(q*9.+t*.1);float hr=smoothstep(.10,.0,abs(d-.06))*step(.62,sin(atan(q.y,q.x)*34.+sin(t*3.+q.x*8.)))*.6;c=mix(c*(1.-.4*smoothstep(.12,.0,d)),bc,m);c=mix(c,vec3(.22,.62,.28),hr*(1.-m));}
float sv=1e-7/H/ps;if(sv>.03&&sv<6.){vec2 q=(p-vec2(.42,.30)*sv)/sv;float d=length(q),a=atan(q.y,q.x)+t*.15;float sp=.5+.07*smoothstep(.55,.95,cos(a*14.));float m=smoothstep(sp+.012,sp-.012,d);vec3 vc=mix(vec3(.62,.10,.22),vec3(1.,.55,.42),sqrt(max(0.,1.-d*d*3.4)))+.10*fb(q*12.);c=mix(c*(1.-.35*smoothstep(.75,.45,d)),vc,m);}
c*=1.-.55*smoothstep(.72,1.02,r);c+=vec3(.75,.88,1.)*.18*smoothstep(.985,.93,r)*smoothstep(.80,.96,r)*smoothstep(-.2,.9,p.y-p.x);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }), 0, 0, 0, g);
  pl.castShadow = false;
  mesh(new T.TorusGeometry(LENS + 0.1, 0.17, 22, 120), metal("#e8bd5a", { rough: 0.22 }), 0, 0, 0.06, g);
  mesh(new T.TorusGeometry(LENS + 0.27, 0.06, 14, 120), flesh("#33404f", { gloss: 1 }), 0, 0, 0, g);
  const gl = mesh(new T.SphereGeometry(LENS * 2.4, 60, 30, 0, TAU, 0, Math.asin(1 / 2.4)).rotateX(1.571), clear("#e8f6ff", { a: 0.02, edge: 0.4 }), 0, 0, -LENS * 2.4 * Math.cos(Math.asin(1 / 2.4)) + 0.14, g);
  gl.renderOrder = 12;
  gl.castShadow = false;
  if (stand) {
    mesh(new T.CylinderGeometry(0.16, 0.22, 0.36, 24), metal("#e8bd5a", { rough: 0.22 }), 0, -LENS - 0.42, 0, g);
    mesh(lathe([[0, 0], [1.45, 0], [1.5, 0.05], [1.3, 0.13], [0.34, 0.2], [0, 0.2]], 64), flesh("#33404f", { gloss: 1 }), 0, -LENS - 0.66, 0, g);
  }
  const P = [];
  for (let j = -5; j <= 5; j++) for (let i = -6; i <= 6; i++) {
    const x = (i + Math.abs(j) % 2 * 0.5) * A0, y = j * 0.866 * A0;
    if (Math.hypot(x, y) < LENS - 0.3) P.push({ x, y, on: 0, k: 0 });
  }
  const at = crowd(P.length, new T.SphereGeometry(1, 34, 26), flesh("#fff", { inst: true, gloss: 1.5, sss: 0.8 }), g), hs = crowd(P.length, new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, map: canvas(64, 64).t }), g);
  {
    const i = hs.im.material.map, q = i.image.getContext("2d"), r = q.createRadialGradient(32, 32, 1, 32, 32, 32);
    r.addColorStop(0, "#fff");
    r.addColorStop(0.35, "rgba(255,190,80,.5)");
    r.addColorStop(1, "rgba(255,150,40,0)");
    q.fillStyle = r;
    q.fillRect(0, 0, 64, 64);
    i.needsUpdate = true;
    hs.im.renderOrder = 10;
  }
  let ak = 0, slide = 0, field = 0;
  return { g, U, P, N: P.length, set(z) {
    U.z.value = clamp(z, 0, DEEP);
  }, get z() {
    return U.z.value;
  }, clearAtoms() {
    P.forEach((p) => {
      p.on = 0;
      p.k = 0;
    });
    field = 0;
    slide = 0;
  }, touch(x, y, r = 0.4) {
    let n = 0;
    if (slide > 0) return 0;
    for (const p of P) if (!p.on && Math.hypot(p.x - x, p.y - y) < r) {
      p.on = 1;
      n++;
    }
    if (P.every((p) => p.on)) slide = 1e-3;
    return n;
  }, tick(f, t, want = 0) {
    U.t.value = calm ? t * 0.3 : t;
    ak += (want - ak) * damp(6, f);
    if (slide) {
      slide += f * 2.4;
      if (slide >= 1) {
        slide = 0;
        field++;
        P.forEach((p) => {
          p.on = 0;
          p.k = 0;
        });
      }
    }
    const dy = slide ? -slide * LENS * 2 : 0;
    if (ak > 0.02 || at.live) {
      at.live = ak > 0.02;
      P.forEach((p, i) => {
        p.k += (p.on - p.k) * damp(12, f);
        const vis = Math.hypot(p.x, p.y + dy) < LENS - 0.22;
        if (!at.live || !vis) {
          at.off(i);
          hs.off(i);
          return;
        }
        const b = 0.012 * Math.sin(t * 6 + i * 1.7);
        C.set("#8fa9c8").lerp(new T.Color("#ffb52e"), p.k);
        at.set(i, p.x + b, p.y + dy + b * 0.7, 0.1 + 0.16 * p.k, A0 * 0.492 * ak * (1 + 0.1 * p.k), "#" + C.getHexString());
        p.k > 0.05 ? hs.set(i, p.x, p.y + dy, 0.75, A0 * 1.9 * p.k, "#8a5a18") : hs.off(i);
      });
      at.done();
      hs.done();
    }
  } };
}
function makeRuler(parent, h = 4.6) {
  const g = new T.Group();
  parent?.add(g);
  mesh(box(0.34, h + 0.5, 0.16, 0.1), flesh("#ffffff", { gloss: 0.9 }), 0, h / 2, -0.12, g);
  const n = DEEP * 5 | 0;
  for (let i = 0; i <= n; i++) mesh(box(i % 5 ? 0.12 : 0.22, 0.022, 0.02, 5e-3), flesh("#33404f"), -0.04, h - i / n * h, -0.03, g).castShadow = false;
  const ic = MARKS.map((m) => {
    const q = new T.Group();
    q.position.set(0.62, h - m.z / DEEP * h, 0.05);
    g.add(q);
    mesh(new T.CylinderGeometry(0.36, 0.36, 0.1, 40).rotateX(1.571), flesh("#ffffff", { gloss: 0.8 }), 0, 0, -0.12, q);
    return q;
  });
  mesh(box(0.3, 0.3, 0.3, 0.03), metal("#aab4bf", { rough: 0.25 }), 0, 0, 0.06, ic[0]).rotation.set(0.4, 0.6, 0);
  mesh(sweep([[-0.24, -0.12, 0], [-0.08, 0.1, 0], [0.08, -0.08, 0], [0.24, 0.14, 0]], 0.035, { seg: 40, round: 12 }), flesh("#7a431c", { gloss: 1.2 }), 0, 0, 0.04, ic[1]);
  mesh(lump(0.24, 0.12, 0.12), flesh("#5cc955", { gloss: 1.1 }), 0, 0, 0.06, ic[2]).rotation.z = 0.5;
  mesh(new T.SphereGeometry(0.15, 26, 20), flesh("#f0506e", { gloss: 1 }), 0, 0, 0.06, ic[3]);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    mesh(new T.SphereGeometry(0.028, 10, 8), flesh("#ff9a8a"), Math.cos(a) * 0.185, Math.sin(a) * 0.185, 0.06, ic[3]);
  }
  mesh(new T.SphereGeometry(0.19, 30, 22), flesh("#8fa9c8", { gloss: 1.6 }), 0, 0, 0.06, ic[4]);
  return { g, h, ic, y: (z) => h - z / DEEP * h, hot(z) {
    ic.forEach((q, i) => {
      const d = Math.abs(MARKS[i].z - z);
      q.scale.setScalar(1 + 0.28 * clamp(1 - d / 0.7, 0, 1));
    });
  } };
}
var cherry = () => {
  const g = new T.Group();
  mesh(lump(0.17, 0.16, 0.17), flesh("#e0202e", { deep: "#8a0014", gloss: 1.6 }), 0, 0, 0, g);
  mesh(sweep([[0, 0.14, 0], [0.03, 0.26, 0], [0.1, 0.36, 0]], 0.012, { seg: 16, round: 8 }), flesh("#4f8a2a"), 0, 0, 0, g);
  return g;
};
var egg = () => {
  const g = new T.Group();
  mesh(lathe([...Array(24)].map((_, i) => {
    const a = i / 23 * Math.PI;
    return [Math.sin(a) * 0.24 * (1 - 0.13 * -Math.cos(a)), -Math.cos(a) * 0.31];
  }), 40), flesh("#f0cfa2", { gloss: 0.7, sss: 1.2 }), 0, 0, 0, g);
  return g;
};
var ball = (hex, r, s, parent, x, y) => {
  mesh(new T.SphereGeometry(r, 40, 30), flesh(hex, { gloss: 1.4 }), x, y, 0, parent);
  const l = label(r * 1.25, 420, 110);
  l.material.depthTest = false;
  l.say(s);
  l.position.set(x, y, r + 0.3);
  parent.add(l);
  return l;
};
var H5 = { fe: { id: "fe", f: "Fe", name: "Iron", g: 55.845, kind: "cube", L: 709e-5 }, au: { id: "au", f: "Au", name: "Gold", g: 196.967, kind: "cube", L: 0.0102 }, w: { id: "w", f: "H₂O", name: "Water", g: 18.015, kind: "water", L: 0.01805 } };
var createMoleFilm = makeStory([
  (k) => {
    k.title("Far too many to count");
    const g = k.add(new T.Group()), l = makeLens(g, { stand: false });
    k.tag(g, "Iron cube", "2 centimetres wide", [-0.6, 0.5], [-5, 1.2], 0.5, "#8b949e", { tallTo: [-1.6, -3] });
    k.tag(g, "Atoms", "too small, and too many", [0.9, -0.5], [5, -0.6], 4.6, "#5b8fd0", { tallTo: [1.4, -3.6] });
    return (u, t) => {
      g.position.y = k.tall ? 0.3 : -0.45;
      g.scale.setScalar(k.tall ? 1 : 0.96);
      l.set(ease(clamp((u - 0.6) / 4.6, 0, 1)) * DEEP);
      l.tick(0.016, t, 0);
    };
  },
  (k) => {
    k.title("A dozen is always twelve");
    const a = new T.Group(), b = new T.Group();
    for (let i = 0; i < 12; i++) {
      const c = cherry(), e = egg();
      c.position.set((i % 4 - 1.5) * 0.52, 0.75 - Math.floor(i / 4) * 0.52, 0);
      e.position.set((i % 4 - 1.5) * 0.62, 0.85 - Math.floor(i / 4) * 0.74, 0);
      a.add(c);
      b.add(e);
    }
    k.two(a, b, { up: 1.7, sc: 1.18 });
    k.note(a, "12 cherries", 0, -1.35, 0.4);
    k.note(a, "60 g", 0, -2.15, 1.6, 0.92, "#e0202e");
    k.note(b, "12 eggs", 0, -1.35, 0.8);
    k.note(b, "700 g", 0, -2.15, 2.2, 0.92, "#d9a25a");
  },
  (k) => {
    k.title("A mole is a much bigger dozen");
    const a = new T.Group(), b = new T.Group(), w = makeMole(H5.w, a), u_ = makeMole(H5.au, b);
    for (const [q, s] of [[w, 3.6], [u_, 6.2]]) {
      q.show(true);
      q.g.scale.setScalar(s);
      q.g.position.y = -0.75;
    }
    k.two(a, b, { up: 1.6 });
    k.note(a, "1 mole of water", 0, -1.35, 0.4);
    k.note(b, "1 mole of gold", 0, -1.35, 0.8);
    k.note(a, "6.02 × 10²³", 0, -2.15, 1.6, 0.92, "#2f9bff");
    k.note(b, "6.02 × 10²³", 0, -2.15, 2.2, 0.92, "#ffc21a");
    return (u, t) => {
      w.tick(0.016, t);
      u_.tick(0.016, t);
      u_.g.rotation.y = t * 0.5;
    };
  },
  (k) => {
    k.title("Read the number, write grams behind it");
    const a = new T.Group(), b = new T.Group(), s = makeSign(H5.fe, a, { post: 0 }), w = makeWeight(56);
    s.g.scale.setScalar(2.2);
    w.scale.setScalar(2.6);
    w.position.y = -1;
    b.add(w);
    k.two(a, b, { up: 1.7 });
    k.note(a, "The number in the table", 0, -1.75, 0.4);
    k.note(b, "The weight of one mole", 0, -1.75, 1.6);
    return (u) => {
      w.scale.setScalar(2.6 * ease(clamp((u - 1) * 2, 0.01, 1)));
    };
  },
  (k) => {
    k.title("For a molecule: add up the atoms");
    const g = k.add(new T.Group(), 0, 0, 0, 1), H = [], o = new T.Group();
    g.add(o);
    ball("#e8392f", 0.85, "16", o, 0, 0);
    for (const s of [-1, 1]) {
      const q = new T.Group();
      g.add(q);
      ball("#f4f6fa", 0.5, "1", q, 0, 0);
      H.push([q, s]);
    }
    const w = makeWeight(18);
    g.add(w);
    w.position.set(0, -2.45, 0.4);
    k.note(g, "1 + 16 + 1 = 18", 0, 1.75, 2.2, 1.05);
    k.note(g, "one mole of water: 18 g", 0, -3, 3.4);
    return (u) => {
      g.position.y = k.tall ? 0.3 : 0.1;
      const e = ease(clamp((u - 0.6) / 1.6, 0, 1));
      H.forEach(([q, s]) => q.position.set(s * mix(3, 0.98, e), -0.62 * e, 0));
      w.scale.setScalar(1.7 * ease(clamp((u - 3) * 2, 0.01, 1)));
    };
  },
  (k) => {
    k.title("One mole of rice");
    const g = k.add(new T.Group()), y0 = -2.7;
    mesh(box(4.6, 0.3, 1.6, 0.06), flesh("#6aa845", { bump: 0.6 }), 0, y0, 0, g);
    mesh(box(4.6, 0.34, 1.58, 0.05), flesh("#8a5a34", { bump: 0.6 }), 0, y0 - 0.28, 0, g);
    const r = mesh(box(4, 1, 1.4, 0.02).translate(0, 0.5, 0), flesh("#f6e6bd", { deep: "#c9a35e", bump: 0.6, gloss: 0.3 }), 0, y0 + 0.15, 0, g);
    const N = 420, cr = crowd(N, lump(1, 0.42, 0.42), flesh("#fff", { inst: true, gloss: 0.7, sss: 1.3 }), g);
    mesh(new T.ConeGeometry(0.12, 0.15, 5), flesh("#8b96a3"), 2.16, y0 + 0.22, 0.2, g);
    k.tag(g, "Mount Everest", "9 km high", [2.16, y0 + 0.22], [4.7, -1.6], 0.6, "#8b96a3", { tallTo: [2.4, -3.9] });
    k.tag(g, "Here space begins", "100 km", [1.95, y0 + 0.15 + 1.5], [4.8, -0.1], 2.6, "#2f6fd8", { tallTo: [2.2, 2.9] });
    k.tag(g, "Rice", "270 km deep, over all of Georgia", [-1, 0.4], [-4.9, 0.7], 4.2, "#d9a24a", { tallTo: [-1.3, 3] });
    return (u) => {
      g.position.y = k.tall ? -0.1 : 0.15;
      g.scale.setScalar(k.tall ? 0.86 : 0.95);
      const e = ease(clamp((u - 0.8) / 3.8, 0, 1));
      r.scale.y = Math.max(0.02, 4.05 * e);
      for (let i = 0; i < N; i++) {
        const y = rnd(i) * 4.05;
        if (y > 4.05 * e) {
          cr.off(i);
          continue;
        }
        cr.set(i, (rnd(i + 0.3) - 0.5) * 3.9, y0 + 0.15 + y, 0.72, 0.15, i % 3 ? "#fffdf4" : "#fbeecb", Q.setFromEuler(EU.set(0, 0, i * 2.1)));
      }
      cr.done();
    };
  }
]);

// app/labs/mole-lab.js
import { HEAPS as H52, order, score, mass, NA } from "./mole-chem.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>A mole is a number, like a dozen, only much bigger: 6.02 × 10²³ particles. You count them by weighing.</p></div>
<div><h3>How the rounds work</h3><p><b>Five domes:</b> under every dome is one mole. Pupils put the crown on the dome with the biggest heap, pull the domes up, and then find the right weight for every heap. Everything is drawn at the same scale, 1.2 times as long as in real life.</p><p><b>The scale:</b> an order asks for some moles. The board shows what the atoms weigh. Work out the grams, pull the red handle and let go in time.</p><p><b>Dive into the iron:</b> pupils pull themselves down from a cube of iron to its atoms, and then count as many as they can in ten seconds. The result shows how long the whole cube would take.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Molar mass by hand.</b> Sugar: 12 × 12 + 22 × 1 + 11 × 16.</li><li><b>Back again.</b> How many moles are in a glass of water, 180 g?</li><li><b>Count again.</b> Does it help if the whole class counts at once?</li><li><b>Any gas.</b> One mole of any gas fills the same balloon at the same temperature. Why?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why is one mole of gold heavier than one mole of iron?</li><li>Why does helium need so much room and weigh so little?</li><li>Is there a mole of people on the Earth?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>It is worth it: put one mole of water, salt, sugar, iron nails and copper side by side on the desk with cards. Kitchen scales are enough. Do not taste anything in the laboratory, not even the sugar.</p></div>
<div><h3>Where it fits</h3><p>Grades 8 to 11: amount of substance, molar mass, Avogadro’s number (NGSS HS-PS1-7, AP Chemistry 1.1). In Georgia: grade 9, the mole and molar mass.</p></div>
<div><h3>What is real and what is simplified</h3><p>Masses and volumes are real values. Helium is shown at 20 °C and normal pressure: 24 litres. The heap on the scale is drawn a little bigger than it would be. The rice layer over Georgia is an estimate with 0.025 g for one grain. In the dive the sizes on the ruler are real, but no single microscope can do it: a light microscope ends at the bacteria. The pictures on the way are drawn, not photographed, and atoms have no colour and no sharp edge. The iron cube is taken as one mole, a bit less than 2 centimetres wide.</p></div>`;
var LEARNED = ["A mole is always the same number of particles.", "The number in the periodic table is the weight in grams.", "Molecules: just add up the atoms."];
var ASK = [
  { q: "How much does one mole of carbon dioxide, CO₂, weigh? C is 12, O is 16.", right: "44 g", wrong: ["28 g", "192 g"], why: "12 + 16 + 16 = 44. You add the atoms, you do not multiply them." },
  { q: "Two glasses: 1 mole of iron and 1 mole of gold. Where are more atoms?", right: "The same in both", wrong: ["In the gold glass", "In the iron glass"], why: "One mole is always 6.02 × 10²³. Gold atoms are only heavier." },
  { q: "You have 36 g of water. How many moles is that?", right: "2 moles", wrong: ["18 moles", "36 moles"], why: "One mole of water weighs 18 g. 36 divided by 18 is 2." }
];
var FORM = { fe: "Fe", au: "Au", w: "H₂O", su: "C₁₂H₂₂O₁₁", he: "He" };
var HEAPS = H52.map((h) => ({ ...h, f: FORM[h.id] }));
var GR = HEAPS.map((h) => Math.round(h.g));
var POS = [[-4.25, -0.25], [-2.55, 1.55], [-0.85, -0.25], [0.85, 1.55], [3, -0.95]];
var MET = { Fe: 1, Cu: 1 };
var FALL = 3;
var PS = 0.86;
var SX = 0.3;
var SZ = 0.55;
var HY = 3.15;
var LX = -1.35;
var LY = 3.24;
var RUX = 2.05;
var RY = 0.86;
var HUE = ["#dfe6ee", "#ffd23a", "#8fd0ff", "#ffffff", "#ff8ab8"];
var YEAR = 3156e4;
var UNI = 138e8;
var mole_lab_default = kitLab({
  id: "mole",
  sunny: true,
  title: "The mole scale",
  blurb: "The same number under every dome. Which heap is the biggest?",
  topic: "The mole and molar mass",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createMoleFilm, at: [7, 14, 21, 29, 37], end: 46, captions: [[0, "Nobody can count atoms one by one. There are far too many, and nobody can see them."], [7, "A dozen is always twelve. But twelve cherries and twelve eggs do not weigh the same."], [14, "Chemists use a much bigger dozen: the mole. 6.02 × 10²³ particles, always."], [21, "The number was chosen cleverly. Read the number in the periodic table, write grams behind it, and you have one mole."], [29, "For a molecule you add up its atoms. Water: 1 and 1 and 16 make 18 grams."], [37, "And how much is a mole really? With one mole of rice grains you could bury all of Georgia about 270 kilometres deep."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["five", "pour", "dive"], { wide: 10.6, shift: -0.3, big: [0.44, 5.95, 1.5, -0.62], tall: 5.8, lift: 2.8, bounds: [10, 5.4, 2.85], ptall: 7, plift: 2.9, small: 0.66, phone: [0.25, 2.7, 7.9, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop } = X;
    const plates = HEAPS.map(() => makePlate(G.five)), things = HEAPS.map((h) => makeMole(h, G.five)), lids = HEAPS.map(() => {
      const d = makeDome();
      d.visible = false;
      G.five.add(d);
      return d;
    }), signs = HEAPS.map((h, i) => makeSign(h, G.five, { post: i === 4 ? 0.7 : i % 2 ? 1.6 : 1.92 })), wDone = HEAPS.map((h, i) => {
      const w = makeWeight(GR[i]);
      w.visible = false;
      G.five.add(w);
      return w;
    }), crown = makeCrown(), big = label2(0.66, 1100, 96);
    G.five.add(crown, big);
    POS.forEach(([x, z], i) => {
      plates[i].position.set(x, 0, z);
      plates[i].scale.setScalar(PS);
      things[i].g.position.set(x, 0.1 * PS, z);
      signs[i].g.scale.setScalar(1.02);
      signs[i].g.position.set(i === 4 ? 4.05 : x, 0, i === 4 ? 0.95 : z - 1);
    });
    HEAPS.forEach((h) => H.add(h.id, makeDome(), { kind: "tap", name: "Pull up the dome" }));
    {
      const m = new T2.Group();
      m.userData = { mouth: 0.6, hit: [0.72, 0.95] };
      H.add("crown", m, { kind: "drop", name: "Crown" });
    }
    HEAPS.forEach((h, i) => H.add("w" + i, makeWeight(GR[i]), { kind: "drop", name: `${GR[i]} g` }));
    let open = {}, peek = {}, lift = {}, from = {}, count = 0, onDome = -1, cr = { x: -0.85, y: 0.02, z: 3.1, s: 1 }, put = {}, tries = 0, row = [0, 1, 2, 3, 4];
    const pulled = HEAPS.map(() => V2()), back = HEAPS.map(() => 0), GUESS = "First put the crown on a dome.", dome = (i) => K.target(POS[i][0], 1.25, { r: 0.95, z: POS[i][1], near: true, label: "the dome", i }), heap = (i) => K.target(POS[i][0], 0.85, { r: 1.05, z: POS[i][1], near: true, label: "the heap", i });
    HEAPS.forEach((h, i) => {
      const it = H.items[h.id];
      it.off = pulled[i];
      it.tug = (dx, dy) => {
        const s = K.sc;
        back[i] = 0;
        if (dx === null) {
          back[i] = 1;
          if (S.phase === "bet") c.note(GUESS, 3);
          else if (S.phase === "lift" && !open[i]) c.note("Pull it higher!", 2.5);
          return true;
        }
        if (S.phase !== "lift" || open[i]) {
          pulled[i].set(clamp2(dx, -0.12, 0.12), clamp2(dy, 0, 0.16), 0);
          return false;
        }
        pulled[i].set(clamp2(dx, -1.4, 1.4), Math.max(0, dy), 0.15 * clamp2(dy, 0, 1));
        if (dy > 0.1 * s && !peek[i] && h.kind !== "balloon") {
          peek[i] = 1;
          things[i].show(true);
        }
        if (dy > (h.kind === "balloon" ? 0.55 : 1.35) * s) {
          raise(i);
          return true;
        }
        return false;
      };
    });
    const raise = (i) => {
      if (open[i] || S.phase !== "lift") return;
      open[i] = 1;
      lift[i] = 1e-3;
      count++;
      from[i] = pulled[i].clone().multiplyScalar(1 / K.sc);
      pulled[i].set(0, 0, 0);
      back[i] = 0;
      const it = H.items[HEAPS[i].id];
      it.grown = 0;
      it.g.visible = false;
      if (!peek[i]) things[i].show(true);
      c.note("", 0.1);
      c.sound.note([392, 494, 587, 698, 784][count - 1] || 784, 0.13, 1.5);
      const [x, z] = POS[i];
      pop(x, 0.5, z + 0.5, i === 1 ? 34 : 20, [HUE[i], "#ffffff"], 2.8, 0.1, 0.9);
      rg.hit(x, 0.3, z + 0.4, 1.5, "#ffe27a", 0.6);
      if (i === 4) c.sound.hiss(0.05, 900);
      if (count === 5) {
        S.w5 = 1e-3;
      }
      c.relay();
      c.refresh();
    };
    const scale = makeScale(G.pour), hop = makeHopper(G.pour), rain = makeRain(G.pour), hp = makeHeap(620, 0.055), slip = makeSlip(G.pour), spoon = makeSpoon(G.pour), dish = makePlate(G.pour);
    G.pour.add(hp.g);
    scale.g.position.set(SX, 0, SZ);
    hop.g.position.set(SX, HY, SZ - 0.1);
    hp.g.position.set(SX, scale.top, SZ - 0.1);
    slip.g.position.set(-3.65, 2.55, -0.3);
    slip.g.rotation.y = 0.16;
    dish.position.set(3.35, 0, 1.7);
    dish.scale.setScalar(0.62);
    let g = 0, showG = 0, flow = 0, o = order(), hk = 0, sk = 0, spt = 0, known = false, asks = 0;
    const close = () => score(g, o.g), weigh = () => {
      hk = 0;
      c.addRun({ k: "pour", n: score(g, o.g), f: o.s.f, m: o.n });
      c.go("read");
    };
    const lens = makeLens(G.dive), ruler = makeRuler(G.dive, 4.55), ml = MARKS.map(() => {
      const l = label2(0.34, 900, 88);
      G.dive.add(l);
      return l;
    }), secs = label2(0.8, 640, 96), kh = halo2("#ffd86a", 1.2, 0.7, 13);
    G.dive.add(secs, kh);
    kh.power(0);
    lens.g.position.set(LX, LY, 0);
    lens.g.children.length;
    ruler.g.position.set(RUX, RY, 0.9);
    let zz = 0, n = 0, left = 10, going = false, lastP = null, me = 0;
    const touch = (x, y) => {
      const L = lastP || [x, y], d = Math.hypot(x - L[0], y - L[1]), q = Math.max(1, Math.ceil(d / 0.22));
      let a = 0;
      for (let i = 1; i <= q; i++) a += lens.touch(mix2(L[0], x, i / q), mix2(L[1], y, i / q), 0.36);
      lastP = [x, y];
      if (a) {
        n += a;
        c.sound.note(392 * 2 ** ([0, 2, 4, 7, 9][n % 5] / 12 + Math.floor(n % 25 / 5) / 2.5), 0.05, 0.6);
        S.nn = 1;
      }
    }, times = (q) => {
      const t = NA / Math.max(0.1, q / 10) / YEAR / UNI;
      const r = 10 ** Math.floor(Math.log10(t) - 1);
      return Math.round(t / r) * r;
    }, big_ = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return {
      first: "five",
      views: (m) => m,
      modes: {
        five() {
          K.show("five");
          open = {};
          peek = {};
          lift = {};
          put = {};
          count = 0;
          onDome = -1;
          tries = 0;
          S.w5 = 0;
          pulled.forEach((q) => q.set(0, 0, 0));
          things.forEach((q) => q.show(false));
          wDone.forEach((w) => {
            w.visible = false;
          });
          signs.forEach((s) => s.ok(false));
          row = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
          Object.assign(cr, { x: -0.85, y: 0.02, z: 3.1, s: 1 });
          c.go("bet");
        },
        pour() {
          K.show("pour");
          o = order(o.s.f);
          g = showG = hk = flow = 0;
          known = false;
          slip.show(o);
          hop.fill(o.s.col, MET[o.s.f] || 0);
          hop.level(1);
          hp.show(1e-5, o.s.col, MET[o.s.f] || 0);
          rain.colour(o.s.col);
          spoon.load(0, o.s.col);
          c.go("weigh");
        },
        dive() {
          K.show("dive");
          zz = 0;
          n = 0;
          left = 10;
          going = false;
          me = 0;
          lastP = null;
          lens.set(0);
          lens.clearAtoms();
          c.go("zoom");
        }
      },
      phases: {
        bet: { step: 1, items: () => ["crown", ...HEAPS.map((h) => h.id)], next: () => ({ key: "crown", to: dome(2) }), hint: "One mole under every dome: the same number of particles. Which heap is the biggest? Put the crown on that dome!", stuck: "Drag the crown to one of the five domes." },
        lift: { step: 2, items: () => HEAPS.filter((h, i) => !open[i]).map((h) => h.id), next: () => {
          const i = [0, 1, 2, 3, 4].find((i2) => !open[i2]);
          return i === void 0 ? null : { key: HEAPS[i].id, to: dome(i), go: () => raise(i) };
        }, hint: () => count === 5 ? "The lightest gas needs the most room!" : count ? `${count} of 5. Lift the next dome.` : "Now pull the domes up, one by one.", stuck: "Grab a dome and pull it up." },
        tags: { step: 3, items: () => row.filter((i) => !put[i]).map((i) => "w" + i), next: () => {
          const i = [0, 1, 2, 3, 4].find((i2) => !put[i2]);
          return i === void 0 ? null : { key: "w" + i, to: heap(i) };
        }, hint: () => Object.keys(put).length ? `${Object.keys(put).length} of 5. Look at the blue numbers!` : "How heavy is each heap? Drag every weight to its heap. The blue number on the sign helps!", buttons: [["Help me", () => {
          const i = [0, 1, 2, 3, 4].find((i2) => !put[i2]);
          H.auto("w" + i, heap(i));
        }, "aid"]], stuck: "Drag a brass weight to the heap with the same number." },
        all: { step: 3, quiet: true, hint: "Five heaps, and in every one the same number of particles." },
        weigh: { hint: () => flow > 0.05 ? g > o.g * 0.85 ? "Slowly now! Let go in time!" : "It pours. Watch the scale!" : g > o.g * 1.02 ? "Too much. Hold the spoon to take some away." : g > o.g * 0.98 ? "Looks exact! Hand it over." : g ? "More is missing. Pull the red handle again." : known ? "Now pull the red handle to the right. Let go when it is enough." : "How many grams is that? Work it out with the board, then pull the red handle to the right.", hand: [{ name: "Open the hopper", a: [SX + 1.1, HY + 0.3], b: [SX + 2.15, HY + 0.3], z: 1.5, need: 9, move: (k) => {
          if (S.phase === "weigh") hk = k;
        } }, { kind: "hold", name: "Take some away", at: [3.35, 0.62], z: 2.2, r: 0.42, hit: 0.62, secs: 3, again: true, when: () => g > 0 && flow < 0.05, run() {
        }, move: (k, h) => {
          if (S.phase === "weigh") sk = h ? 1 : 0;
        } }], buttons: () => [...known ? [] : [["Show me the sum", () => {
          known = true;
          slip.sum(true);
          c.sound.pop(520, 0.08, 1.2);
          c.refresh();
        }]], ...g > 0 ? [["Hand it over", weigh]] : [["Open the hopper", () => c.hand(0).auto(), true]]], stuck: "Drag the round handle to the right. The further you pull, the faster it pours." },
        read: { quiet: true, hint: () => `${g.toFixed(1)} g. It should be ${o.g.toFixed(1)} g.` },
        zoom: { hint: () => zz < 0.7 ? "This is our cube of iron, not even 2 centimetres wide. Pull the slider down and dive in!" : zz < 3 ? "A hair lies on it. It looks like a tree trunk now. Go deeper!" : zz < 4.5 ? "A bacterium! And the iron is a patchwork of tiny crystals." : zz < 6.3 ? "A virus. No light microscope can show you this." : "There they are: atoms, row after row!", hand: { name: "Dive", a: [RUX, RY + 4.55], b: [RUX, RY], z: 1.7, stay: true, drag: 3, need: 0.985, move: (k) => {
          if (S.phase === "zoom") zz = k * DEEP;
        }, run: () => {
          zz = DEEP;
          c.chord(true, 494);
          rg.hit(LX, LY, 0.8, 3, "#8fd0ff", 0.8);
          c.go("count");
        } }, buttons: [["Dive in", () => c.hand().auto(), true]], stuck: "Drag the round handle slowly downwards." },
        count: { enter: () => {
          left = 10;
          going = false;
          n = 0;
          lastP = null;
        }, hint: () => going ? "Quick! Wipe over the atoms!" : "Now count them! Wipe over as many atoms as you can. You have 10 seconds.", hand: { kind: "rub", name: "Count the atoms", at: [LX, LY], z: 1.3, hit: 2, span: 2.4, len: 1e6, again: true, move: (k, sp, x, y) => {
          if (S.phase !== "count" || !c.hand()?.held) {
            lastP = null;
            return;
          }
          going = true;
          touch(x, y);
        }, run() {
        } }, buttons: [["Count", () => {
          going = true;
          me = 1;
          c.refresh();
        }, true]], stuck: "Press on the atoms and move over them." },
        counted: { quiet: true, hint: () => `Time is up! You counted ${n} atoms.` },
        done: { items: [] }
      },
      targets: (i) => i.key === "crown" ? [0, 1, 2, 3, 4].map(dome) : [0, 1, 2, 3, 4].filter((j) => !put[j]).map(heap),
      bestTarget: (i) => i.key === "crown" ? dome(2) : heap(+i.key.slice(1)),
      onTap: (i) => {
        if (S.phase === "bet") c.note(GUESS, 3);
        else raise(HEAPS.findIndex((h) => h.id === i.key));
      },
      onDrop(i, t) {
        if (i.key === "crown") {
          onDome = t.i;
          S.right = t.i === 4 ? 1 : 0;
          c.sound.note(784, 0.12, 1.4);
          rg.hit(POS[t.i][0], 1.5, POS[t.i][1] + 0.6, 1.2, "#ffe27a", 0.5);
          c.go("lift");
          return;
        }
        const k = +i.key.slice(1);
        tries++;
        if (k !== t.i) {
          c.chord(false, 330);
          c.note("Not this one. Read the blue number on its sign.", 5);
          c.relay();
          c.refresh();
          return;
        }
        put[k] = 1;
        wDone[k].visible = true;
        signs[k].ok(true);
        const [x, z] = POS[k];
        rg.hit(x, 0.5, z + 0.9, 1.5, "#8dffb0", 0.6);
        pop(x, 0.6, z + 1, 20, ["#8dffb0", "#ffe07a", "#ffffff"], 2.6, 0.1, 0.9);
        c.sound.note(440 * 2 ** ([0, 2, 4, 7, 9][Object.keys(put).length - 1] / 12), 0.14, 1.5);
        if (Object.keys(put).length === 5) {
          c.chord(true, 523);
          c.go("all");
        } else {
          c.relay();
          c.refresh();
        }
      },
      layout: (k) => K.layout(k),
      tick(f, t, p) {
        X.tick(f, t);
        const z1 = c.narrow ? 1.5 : 1;
        if (S.z !== z1) {
          S.z = z1;
          for (const l of [big, ...ml]) {
            l.scale.multiplyScalar(z1 / (l.zz || 1));
            l.zz = z1;
          }
        }
        let lk, wow = 0;
        if (K.now === "five") {
          things.forEach((q) => q.tick(f, t));
          pulled.forEach((q, i) => {
            if (back[i]) {
              q.multiplyScalar(Math.exp(-9 * f));
              if (q.lengthSq() < 1e-4) {
                q.set(0, 0, 0);
                back[i] = 0;
                if (peek[i] && !open[i]) {
                  delete peek[i];
                  things[i].show(false);
                }
                c.sound.pop(520, 0.05, 1.6);
              }
            }
          });
          HEAPS.forEach((h, i) => {
            const it = H.items[h.id], [x, z] = POS[i], sh = !open[i];
            it.home.set(K.wx(x), 0.11 * K.sc, z * K.sc);
            if (sh && ["bet", "lift"].includes(p)) it.model.scale.setScalar(K.sc * 0.92);
          });
          lids.forEach((q, i) => {
            const w = lift[i] > 0 && lift[i] < 1;
            if (w) {
              lift[i] = Math.min(1, lift[i] + f * 1.1);
              const e = ease2(lift[i]), o_ = from[i], [x, z] = POS[i];
              q.visible = lift[i] < 1;
              q.position.set(x + (o_?.x || 0) * (1 + e), 0.11 + mix2(o_?.y || 0, 5.2, e), z + (o_?.z || 0));
              q.rotation.z = e * 0.5;
              q.scale.setScalar(0.92 * (1 - 0.8 * e * e));
            } else q.visible = false;
          });
          const ci = H.items.crown, held = H.held === ci || H.busy === ci;
          let cx = -0.85, cy = 0.02, cz = 3.1, cs = 1, v = 9;
          K.at(ci, -0.85, 0.02, 3.1, !held);
          if (p === "bet" && held) {
            const [ux, uy] = K.un(ci.pos);
            cx = ux;
            cy = uy;
            cz = ci.pos.z / K.sc;
            v = 30;
          } else if (p !== "bet") {
            const w = count >= 5 ? 4 : onDome, [x, z] = POS[w];
            cx = x;
            cz = z;
            if (!open[w]) {
              cy = 1.32 + pulled[w].y / K.sc;
              cx += pulled[w].x / K.sc;
              cs = 0.95;
              v = 26;
            } else if (w === 4) {
              cy = 0.1 + things[4].H * Math.min(1, things[4].k * 1.05) * 0.98;
              cs = 1.35;
              v = 7;
            } else {
              cx = x;
              cy = 2.9 + 0.1 * Math.sin(t * 2);
              cs = 0.8;
              v = 5;
            }
          }
          cr.x += (cx - cr.x) * damp2(v, f);
          cr.y += (cy - cr.y) * damp2(v, f);
          cr.z += (cz - cr.z) * damp2(v, f);
          cr.s += (cs - cr.s) * damp2(6, f);
          crown.position.set(cr.x, cr.y, cr.z);
          crown.scale.setScalar(cr.s);
          crown.rotation.y = t * 0.5;
          if (open[4] && things[4].k >= 1) c.sound.hiss(0, 900);
          if (S.w5 && p === "lift") {
            S.w5 += f;
            if (S.w5 > 3.6) {
              S.w5 = 0;
              c.go("tags");
            }
          }
          wDone.forEach((w, i) => {
            if (!w.visible) return;
            const [x, z] = POS[i];
            w.position.set(x + (i === 4 ? -1 : 0.72), 0.1, z + (i === 4 ? 1.7 : 0.82));
            w.scale.setScalar(0.9);
          });
          row.forEach((i, j) => {
            const it = H.items["w" + i];
            K.at(it, -4.1 + j * 1.62, 0.02, 3.2, H.held !== it && H.busy !== it);
          });
          big.visible = p === "all" || p === "done";
          big.position.set(-1.9, 4.55, 1);
          big.say("6.02 × 10²³");
          if (p === "all") {
            const q = Math.floor(S.t * 2.2);
            if (q !== S.q && q < 5) {
              const [x, z] = POS[q];
              pop(x, 0.9, z + 0.4, 22, [HUE[q], "#ffe07a", "#ffffff"], 3, 0.11, 1);
              rg.hit(x, 0.5, z + 0.4, 1.6, "#ffe27a", 0.6);
              c.sound.note(523 * 2 ** ([0, 4, 7, 12, 16][q] / 12), 0.12, 1.4);
            }
            S.q = q;
            if (S.t > 4.6) {
              c.addRun({ k: "five", n: Math.round(500 / Math.max(5, tries)), f: "5", m: 1 });
              c.win({ five: 1, tries }, HUE);
            }
          }
          K.dim(f, 0.03);
          lk = K.look(p === "bet" ? -0.8 : 0, 1.4);
          wow = p === "all" ? 0.7 : 0;
        } else if (K.now === "pour") {
          const rate = clamp2(o.g / 4.5, 3, 70);
          if (p !== "weigh") hk = sk = 0;
          flow += (hk ** 1.5 - flow) * damp2(14, f);
          if (flow < 4e-3) flow = 0;
          hop.open(hk);
          if (flow > 0 && g < o.g * 1.8) g += rate * flow * f;
          const h0 = c.hand(0);
          if (p === "weigh" && h0 && !h0.held && hk > 0.9 && g >= o.g * 0.996) {
            h0.set(0);
            hk = 0;
          }
          if (sk && g > 0) {
            g = Math.max(0, g - o.g * 0.055 * f);
            spt += f;
          }
          hp.show(Math.max(1e-5, g / o.s.rho / 1e3 * FALL));
          hop.level(clamp2(1 - g / (o.g * 2.1), 0.04, 1));
          rain.tick(f, flow > 0.02 ? 0.15 + flow : 0, SX, HY, SZ - 0.1, scale.top + hp.h, hp.r + 0.4);
          showG += (g - showG) * damp2(16, f);
          if (Math.abs(g - showG) < 0.04) showG = g;
          c.sound.hiss(flow * 0.05, 2600);
          const exact = Math.abs(g - o.g) < o.g * 0.02;
          scale.show(p === "weigh" ? showG : g, p === "weigh" ? "#7dffb0" : close() > 97 ? "#7dffb0" : "#ffc45e");
          const u = sk ? 0.5 - 0.5 * Math.cos(spt * 4.2) : 0;
          S.su = (S.su || 0) + (u - (S.su || 0)) * damp2(12, f);
          const e = S.su;
          spoon.g.position.set(mix2(3, SX + hp.r * 0.55, e), mix2(0.22, scale.top + hp.h * 0.75, e) + 1 * Math.sin(e * 3.14), mix2(1.75, SZ + hp.r * 0.55, e));
          spoon.g.rotation.set(0, mix2(-0.35, 0.15, e), 0.1);
          S.ld = sk && e > 0.8 ? 1 : (S.ld || 0) * (e < 0.12 ? Math.exp(-5 * f) : 1);
          spoon.load(S.ld, o.s.col);
          const id = `${flow > 0.05}${g > o.g * 0.85}${g > o.g * 1.02}${g > o.g * 0.98}${g > 0}`;
          if (id !== S.id) {
            S.id = id;
            c.refresh();
          }
          if (p === "read" && S.t > 2.4) {
            if (close() > 97) {
              pop(SX, 2, 1.6, 40, ["#ffe07a", "#7dffb0", "#ffffff"], 4, 0.12, 1.1);
            }
            c.win({ n: close(), g, want: o.g, f: o.s.f, mol: o.n, M: mass(o.s.p) }, close() < 90 ? false : void 0);
          }
          void exact;
          K.dim(f, 0.03);
          lk = K.look(SX, 1.6);
        } else {
          if (p !== "zoom") zz = DEEP;
          lens.set(lens.z + (zz - lens.z) * damp2(9, f));
          lens.tick(f, t, lens.z > DEEP - 0.12 && p !== "zoom" ? 1 : 0);
          ruler.hot(lens.z);
          ml.forEach((l, i) => {
            l.position.set(RUX + (c.narrow ? 1.85 : 1.95), RY + ruler.y(MARKS[i].z), 1.1);
            l.say(MARKS[i].name);
          });
          const zi = zz < 0.7 ? 0 : zz < 3 ? 1 : zz < 4.5 ? 2 : zz < 6.3 ? 3 : 4;
          if (zi !== S.zi) {
            S.zi = zi;
            c.refresh();
            if (p === "zoom") c.sound.note(262 * 2 ** (zi * 4 / 12), 0.1, 1.3);
          }
          if (p === "count" && going) {
            left = Math.max(0, left - f);
            if (me && Math.random() < f * 4) {
              const q = lens.P.filter((a) => !a.on);
              q.length && touch(q[0].x, q[0].y);
              lastP = null;
            }
            const s = Math.ceil(left);
            if (s !== S.sec) {
              S.sec = s;
              if (s < 4 && s) c.sound.pop(880, 0.08, 1);
              c.refresh();
            }
            if (!left) {
              going = false;
              me = 0;
              c.go("counted");
              c.chord(true, 440);
            }
          }
          if (p === "counted" && S.t > 2.6) {
            c.addRun({ k: "count", n });
            c.win({ count: n });
          }
          secs.visible = p === "count" || p === "counted";
          secs.position.set(LX, 0.5, 1.6);
          secs.say(p === "counted" ? `${n}` : `${Math.ceil(left)} s · ${n}`);
          K.dim(f, 0.06);
          lk = K.look(LX, LY);
          wow = p === "count" && going ? 0.4 : 0;
        }
        return { look: p === "done" ? null : lk, wow };
      },
      over: (r) => r.count !== void 0 ? "Nobody can count a mole. So we weigh it!" : r.five ? "The lightest one is the biggest!" : r.n > 99 ? "Exact to the gram!" : r.n > 95 ? "Very close!" : "The next one will be better.",
      after: (r) => r.count !== void 0 ? [["To the scale", "pour"], ["Count again", "dive"]] : r.five ? [["Dive into the iron", "dive"], ["To the scale", "pour"]] : [["Dive into the iron", "dive"], ["Next order", "pour"]],
      next: [["To the scale", "Pour out exact moles", "pour", "pour"], ["Dive into the iron", "From a cube down to its atoms, and then: count!", "dive", "dive"], ["The five domes", "Same number, other heaps", "five", "five"], ["What is a mole?", "From a dozen to a mountain of rice", "film"]],
      card: (r) => r.count !== void 0 ? { big: r.count ? big_(times(r.count)) + " ×" : "∞", n: 0, unit: "", label: "the age of the universe: so long you would count one small cube", say: "That is why chemists do not count atoms. They weigh them.", bars: [{ name: "Your atoms in 10 seconds", v: r.count, text: `${r.count}`, fill: "#ffb52e", main: true }, { name: "Best of the class", v: Math.max(r.count, c.best("count") || 0), text: `${Math.max(r.count, c.best("count") || 0)}`, fill: "#7fe08a" }], ask: ASK[1] } : r.five ? { big: "6.02 × 10²³", n: 0, unit: "", label: "particles in every heap", say: S.right ? "You guessed right: helium." : "Helium is the lightest and the biggest.", bars: HEAPS.map((h) => ({ name: h.name, v: h.g, text: `${h.g < 10 ? h.g.toFixed(0) : Math.round(h.g)} g`, fill: h.id === "he" ? "#e5327a" : "#5fb0ff", main: h.id === "he" })), ask: ASK[1] } : { n: r.n, unit: "%", label: "exact", say: `${r.mol} mol × ${r.M.toFixed(1)} g = ${r.want.toFixed(1)} g`, bars: [{ name: "Order", v: r.want, text: r.want.toFixed(1) + " g", fill: "#5fb0ff" }, { name: "Yours", v: r.g, text: r.g.toFixed(1) + " g", fill: "#5cc95a", main: true }], ask: ASK[asks++ % 2 * 2] },
      stats: () => K.now === "five" ? [["1 mol", "under every dome"], ["6.02 × 10²³", "particles"], S.phase === "tags" || S.phase === "all" ? [`${Object.keys(put).length} / 5`, "weights"] : [`${count} / 5`, "lifted"]] : K.now === "pour" ? [[`${showG.toFixed(1)} g`, "on the scale"], [`${o.n} mol`, "ordered"], [c.best("pour") === null ? "–" : c.best("pour") + " %", "best"]] : [[`× ${big_(10 ** Math.floor(zz + 0.02))}`, "bigger"], [`${n}`, "atoms counted"], [c.best("count") === null ? "–" : c.best("count") + "", "best"]],
      chartEmpty: "Every order that you weigh lands here.",
      row: (r) => r.k === "count" ? ["Dive into the iron", `${r.n}`, r.n / 1.5, "#ffb52e"] : r.k === "five" ? ["The five domes", "1 mol", 100, "#e5327a"] : [`${r.m} mol ${r.f}`, `${r.n} %`, r.n, r.n > 97 ? "#7fe08a" : "#5fb0ff"],
      leave() {
        c.sound.hiss(0, 900);
        K.dim(1, 0);
      },
      debug: { raise, crown: (i) => H.auto("crown", dome(i)), w: (i, j) => H.auto("w" + i, heap(j ?? i)), auto: (i) => c.hand(i || 0).auto(), weigh, o: () => o, g: (v) => {
        g = v;
        c.refresh();
      }, z(v) {
        zz = v;
        lens.set(v);
      }, n: () => n, info: () => ({ g, want: o.g, n, left, zz, put: Object.keys(put).length, count }) }
    };
  }
});
export {
  mole_lab_default as default
};
