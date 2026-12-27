// app/labs/bugs-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, calm, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";

// app/core/bugs.js
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { V, clamp, mix, ease, damp } from "../core/util.js";
import { paint, mesh, box, print, INK, CREAM } from "../core/kit.js";
import { BUSHES, css, seeded, founders, child, colour, seen, HIDDEN, guests } from "./bugs-bio.js";
var M4 = new T.Matrix4();
var Q = new T.Quaternion();
var E = new T.Euler();
var P = V();
var S3 = V();
var C1 = new T.Color();
var C2 = new T.Color();
var ZERO = new T.Matrix4().makeScale(0, 0, 0);
var shade = (g, k) => {
  const n = g.attributes.position.count, a = new Float32Array(n * 3).fill(k);
  g.setAttribute("color", new T.BufferAttribute(a, 3));
  g.deleteAttribute("uv");
  return g.index ? g.toNonIndexed() : g;
};
var many = (g, m, n, parent, cast = true) => {
  const o = new T.InstancedMesh(g, m, n);
  o.frustumCulled = false;
  o.castShadow = cast;
  o.receiveShadow = true;
  o.userData.fit = false;
  for (let i = 0; i < n; i++) {
    o.setMatrixAt(i, ZERO);
    o.setColorAt(i, C1.set("#fff"));
  }
  parent.add(o);
  return o;
};
function leafShape() {
  const pos = [], col = [], idx = [], n = 5, W = (t) => 0.36 * Math.sin(Math.PI * t ** 0.8) ** 0.85;
  for (let i = 0; i <= n; i++) {
    const t = i / n, w = W(t), y = t - 0.5, b = -0.1 * (t - 0.4) ** 2 * 2;
    for (const [x, z, k] of [[-w, 0.07 * w / 0.36, 0.97], [-0.018, b * 0.2, 1], [0, b * 0.2, 1.16], [0.018, b * 0.2, 1], [w, 0.07 * w / 0.36, 0.9]]) {
      pos.push(x, y, z + b);
      col.push(k, k, k);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
    const a = i * 5 + j;
    idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function makeBush() {
  const group = new T.Group(), R = seeded(11), wood = paint("#a86f3d", { roughness: 0.5, clearcoat: 0.2 }), mat = paint("#ffffff", { roughness: 0.56, clearcoat: 0.12, vertexColors: true, side: T.DoubleSide }), back = paint("#26452a", { roughness: 0.9 }), frame = new T.Group();
  group.add(frame);
  let leaves = null, L = [], W = 0, H = 0, home = "green", wave = 9, was = "green";
  const FOOT = 0.95, live = /* @__PURE__ */ new Map();
  const z = (x, y) => {
    const u = clamp(x / (W / 2), -1, 1), v = clamp((y - FOOT) / H * 2 - 1, -1, 1);
    return 0.62 * Math.sqrt(Math.max(0, 1 - 0.75 * u ** 4)) * Math.sqrt(Math.max(0, 1 - 0.7 * v ** 4));
  };
  const set = (q, i, k = 0) => leaves.setMatrixAt(i, M4.compose(P.set(q.x, q.y, q.z), Q.setFromEuler(E.set(q.rx + k * 0.5, q.ry + k * 0.35, q.rz + k * 0.12)), S3.setScalar(q.s)));
  const tint = (q, h, out) => {
    const c = BUSHES[h][q.i];
    return out.set(css([c[0] + q.d, c[1], c[2]]));
  };
  const api = {
    group,
    FOOT,
    z,
    get W() {
      return W;
    },
    get H() {
      return H;
    },
    get home() {
      return home;
    },
    build(w, h) {
      if (w === W && h === H) return;
      W = w;
      H = h;
      L = [];
      frame.clear();
      leaves?.removeFromParent();
      leaves?.dispose();
      const sx = 0.5, sy = 0.44;
      let row = 0;
      for (let y = FOOT + H + 0.1; y > FOOT - 0.05; y -= sy, row++) for (let x = -W / 2 + row % 2 * sx / 2; x <= W / 2 + 0.01; x += sx) {
        const X = x + (R() - 0.5) * 0.3, Y = y + (R() - 0.5) * 0.26, edge = Math.max(Math.abs(X) / (W / 2), Math.abs((Y - FOOT) / H * 2 - 1));
        if (edge > 0.93 && R() < 0.25) continue;
        L.push({ x: X, y: Y, z: z(X, Y) - 0.1 + R() * 0.14, rx: -0.12 - R() * 0.28, ry: (R() - 0.5) * 0.7, rz: (R() - 0.5) * 2.4 + (R() < 0.5 ? Math.PI : 0), s: 0.92 + R() * 0.42, i: Math.floor(R() * 5), d: (R() - 0.5) * 0.03 });
      }
      leaves = many(leafShape(), mat, L.length, group, false);
      L.forEach((q, i) => {
        set(q, i);
        leaves.setColorAt(i, tint(q, home, C1));
      });
      leaves.instanceMatrix.needsUpdate = leaves.instanceColor.needsUpdate = true;
      const b = mesh(box(W - 0.5, H - 0.3, 0.5, 0.2), back, 0, FOOT + H / 2 - 0.05, -0.05, frame);
      b.castShadow = true;
      mesh(box(W + 0.3, FOOT, 1.7, 0.1), wood, 0, FOOT / 2, 0.1, frame);
      mesh(box(W + 0.5, 0.16, 1.9, 0.06), wood, 0, FOOT - 0.06, 0.1, frame);
      api.leaves = L.length;
    },
    paint(h, now) {
      was = home;
      home = h;
      wave = now ? 9 : 0;
      if (now && leaves) {
        L.forEach((q, i) => leaves.setColorAt(i, tint(q, h, C1)));
        leaves.instanceColor.needsUpdate = true;
      }
      back.color.set({ green: "#26452a", red: "#54201a", purple: "#33203c" }[h]);
    },
    get turning() {
      return wave < 1.6;
    },
    rustle(x, y, r = 0.9, k = 1) {
      L.forEach((q, i) => {
        const d = Math.hypot(q.x - x, q.y - y);
        if (d < r) live.set(i, { t: 0, k: k * (1 - d / r) });
      });
    },
    tick(dt) {
      if (wave < 1.7) {
        wave += dt * 0.75;
        L.forEach((q, i) => {
          const k = clamp((wave - (q.x / W + 0.5) - q.y * 0.02) * 3, 0, 1);
          tint(q, was, C1);
          leaves.setColorAt(i, C1.lerp(tint(q, home, C2), k));
          if (k > 0.1 && k < 0.5 && !live.has(i)) live.set(i, { t: 0, k: 0.6 });
        });
        leaves.instanceColor.needsUpdate = true;
      }
      if (live.size) {
        for (const [i, a] of live) {
          a.t += dt;
          if (a.t > 0.9) {
            live.delete(i);
            set(L[i], i);
          } else set(L[i], i, a.k * Math.sin(a.t * 26) * Math.exp(-a.t * 5));
        }
        leaves.instanceMatrix.needsUpdate = true;
      }
    }
  };
  return api;
}
var parts;
var beetleParts = () => {
  if (parts) return parts;
  const half = (s) => {
    const g = new T.SphereGeometry(1, 14, 10, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI, 0, Math.PI / 2).rotateX(Math.PI / 2);
    g.scale(0.335, 0.44, 0.19);
    {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i);
        if (y < 0) p.setX(i, p.getX(i) * (1 - 0.5 * (y / 0.44) ** 2));
      }
      g.computeVertexNormals();
    }
    g.translate(s * 6e-3, -0.42, 0);
    const q = shade(g, 1), P2 = q.attributes.position, C = q.attributes.color;
    for (let i = 0; i < P2.count; i++) {
      const x = Math.abs(P2.getX(i)), y = P2.getY(i), k = (x < 0.035 ? 1.14 : 1) * (1 - 0.1 * (0.5 + 0.5 * Math.sin(y * 30 + x * 26))) * (1 - 0.12 * x / 0.335);
      C.setXYZ(i, k, k, k);
    }
    return q;
  };
  const wing = (s) => {
    const h = new T.Shape();
    h.moveTo(0, 0);
    h.bezierCurveTo(s * 0.5, 0.12, s * 1, -0.12, s * 0.95, -0.42);
    h.bezierCurveTo(s * 0.8, -0.62, s * 0.25, -0.4, 0, 0);
    return shade(new T.ShapeGeometry(h, 10), 1);
  };
  const bits = [shade(new T.SphereGeometry(1, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(0.27, 0.15, 0.2).translate(0, 0.33, 0), 0.86), shade(new T.SphereGeometry(0.13, 12, 8).scale(1.1, 0.85, 0.8).translate(0, 0.47, 0.05), 0.4), shade(new T.SphereGeometry(1, 12, 6).scale(0.3, 0.4, 0.1).translate(0, -0.08, 0.03), 0.35)];
  for (const s of [-1, 1]) {
    bits.push(shade(new T.SphereGeometry(0.035, 8, 6).translate(s * 0.1, 0.5, 0.1), 0.02));
    bits.push(shade(new T.CylinderGeometry(0.012, 9e-3, 0.24, 5).rotateZ(-s * 0.6).translate(s * 0.12, 0.63, 0.05), 0.3));
    [[0.2, 1.05], [-0.02, 1.6], [-0.26, 2.1]].forEach(([y, a]) => bits.push(shade(new T.CylinderGeometry(0.02, 0.014, 0.3, 5).rotateZ(-s * a).translate(s * 0.37, y + Math.cos(a) * 0.12, 0.03), 0.3)));
  }
  return parts = { L: half(-1), R: half(1), body: mergeGeometries(bits), wl: wing(-1), wr: wing(1) };
};
function makeBeetles(parent, n) {
  const g = beetleParts(), shell = paint("#ffffff", { roughness: 0.56, clearcoat: 0.12, vertexColors: true }), film2 = new T.MeshBasicMaterial({ color: "#fff6e0", transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false, toneMapped: false }), o = { L: many(g.L, shell, n, parent), R: many(g.R, shell, n, parent), body: many(g.body, shell, n, parent), wl: many(g.wl, film2, n, parent, false), wr: many(g.wr, film2, n, parent, false) }, root = new T.Matrix4(), part = new T.Matrix4();
  o.wl.receiveShadow = o.wr.receiveShadow = false;
  const list = Object.values(o);
  let dirty = true;
  return {
    n,
    meshes: o,
    color(i, c) {
      C1.set(typeof c === "string" ? c : css(c));
      for (const k of ["L", "R", "body"]) {
        o[k].setColorAt(i, C1);
        o[k].instanceColor.needsUpdate = true;
      }
    },
    hide(i) {
      for (const m of list) m.setMatrixAt(i, ZERO);
      dirty = true;
    },
    put(i, { x, y, z, yaw = 0, size = 1, open = 0, beat = 0, tip = 0 }) {
      root.compose(P.set(x, y, z), Q.setFromEuler(E.set(tip, 0, yaw, "XYZ")), S3.setScalar(Math.max(1e-4, size)));
      o.body.setMatrixAt(i, root);
      for (const [k, s] of [["L", -1], ["R", 1]]) {
        part.compose(P.set(0, 0.26, 0.02), Q.setFromEuler(E.set(-open * 0.35, s * open * 0.7, s * open * 1.05)), S3.setScalar(1));
        o[k].setMatrixAt(i, part.premultiply(root));
      }
      for (const [k, s] of [["wl", -1], ["wr", 1]]) {
        if (open < 0.1) {
          o[k].setMatrixAt(i, ZERO);
          continue;
        }
        part.compose(P.set(s * 0.06, 0.2, 0.08), Q.setFromEuler(E.set(0, -s * beat * 0.8, 0)), S3.setScalar(open));
        o[k].setMatrixAt(i, part.premultiply(root));
      }
      dirty = true;
    },
    done() {
      if (dirty) for (const m of list) m.instanceMatrix.needsUpdate = true;
      dirty = false;
    }
  };
}
function makeYoung(parent, n) {
  const egg = many(new T.SphereGeometry(0.085, 12, 9).scale(0.8, 1.15, 0.8), paint("#ffd75a", { roughness: 0.35, clearcoat: 0.5 }), n * 3, parent), seg = many(new T.SphereGeometry(0.13, 14, 10), paint("#fff1d2", { roughness: 0.5 }), n * 6, parent), pupa = many(mergeGeometries([new T.SphereGeometry(0.2, 18, 12).scale(1, 1.65, 0.9), new T.SphereGeometry(0.15, 14, 10).translate(0, 0.27, 0.04)]), paint("#f6dca6", { roughness: 0.45, clearcoat: 0.3 }), n, parent);
  const all = [egg, seg, pupa], put = (m, i, x, y, z, r, sx, sy = sx, sz = sx) => m.setMatrixAt(i, M4.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, 0, r)), S3.set(sx, sy, sz)));
  return {
    // k: 0…1 egg, 1…2 larva on its way from A to B, 2…3 pupa at B
    show(i, k, A, B, t) {
      const e = k < 1.12 ? clamp(k * 5, 0, 1) * clamp((1.12 - k) * 8, 0, 1) : 0;
      for (let j = 0; j < 3; j++) put(egg, i * 3 + j, A.x + (j - 1) * 0.17, A.y + j % 2 * 0.12, A.z + 0.06, (j - 1) * 0.3, e);
      const l = k > 1 && k < 2.15 ? clamp((k - 1) * 6, 0, 1) * clamp((2.15 - k) * 7, 0, 1) : 0, u = ease(clamp((k - 1.1) / 0.85, 0, 1)), dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, x = mix(A.x, B.x, u), y = mix(A.y, B.y, u), z = mix(A.z, B.z, u), big = 0.55 + 0.75 * clamp(k - 1, 0, 1);
      for (let j = 0; j < 6; j++) {
        const s = (j - 2.5) * 0.15 * big * (1 + 0.16 * Math.sin(t * 14)), w = Math.sin(t * 9 - j * 1.1) * 0.035;
        put(seg, i * 6 + j, x - dx / d * s - dy / d * w, y - dy / d * s + dx / d * w, z + 0.08 + 0.03 * Math.sin(t * 14 - j), 0, l * big * (j ? 1 - 0.07 * Math.abs(j - 2.5) : 0.82));
      }
      const p = k > 2 ? clamp((k - 2) * 7, 0, 1) * clamp((3.05 - k) * 9, 0, 1) : 0;
      put(pupa, i, B.x, B.y, B.z + 0.08, (B.yaw || 0) + (k > 2.6 ? Math.sin(t * 38) * 0.1 : 0), p);
      for (const m of all) m.instanceMatrix.needsUpdate = true;
    },
    move(p) {
      for (const m of all) m.position.copy(p);
    },
    clear() {
      for (const m of all) {
        for (let i = 0; i < m.count; i++) m.setMatrixAt(i, ZERO);
        m.instanceMatrix.needsUpdate = true;
      }
    }
  };
}
function makeBird() {
  const group = new T.Group(), body = new T.Group();
  group.add(body);
  const blue = paint("#2f7fd0", { roughness: 0.6 }), pale = paint("#fff3dc", { roughness: 0.7 }), dark = paint("#1b2a3a", { roughness: 0.5 }), gold = paint("#ff9d1f", { roughness: 0.4, clearcoat: 0.4 });
  const b = mesh(new T.SphereGeometry(0.5, 34, 26), blue, 0, 0.62, 0, body);
  b.scale.set(0.92, 0.95, 1.05);
  const c = mesh(new T.SphereGeometry(0.45, 30, 22), pale, 0, 0.54, 0.12, body);
  c.scale.set(0.9, 0.92, 1.03);
  const head = new T.Group();
  head.position.set(0, 1.12, 0.16);
  body.add(head);
  mesh(new T.SphereGeometry(0.38, 32, 24), blue, 0, 0, 0, head);
  const f = mesh(new T.SphereGeometry(0.33, 28, 20), pale, 0, -0.07, 0.1, head);
  f.scale.set(1.02, 0.8, 0.92);
  for (const s of [-1, 1]) {
    const e = mesh(new T.SphereGeometry(0.068, 18, 14), dark, s * 0.19, 0.04, 0.325, head);
    e.castShadow = false;
    mesh(new T.SphereGeometry(0.02, 10, 8), new T.MeshBasicMaterial({ color: "#fff" }), s * 0.19 + 0.025, 0.07, 0.385, head).castShadow = false;
  }
  const beak = mesh(new T.ConeGeometry(0.085, 0.3, 14).rotateX(Math.PI / 2), gold, 0, -0.04, 0.5, head);
  for (let i = 0; i < 3; i++) {
    const q = mesh(new T.ConeGeometry(0.05, 0.26, 8), blue, (i - 1) * 0.06, 0.42 - Math.abs(i - 1) * 0.04, -0.02, head);
    q.rotation.z = -(i - 1) * 0.4;
    q.rotation.x = -0.25;
  }
  const wings = [-1, 1].map((s) => {
    const w = new T.Group();
    w.position.set(s * 0.4, 0.84, 0);
    body.add(w);
    const m = mesh(new T.SphereGeometry(0.4, 24, 16), dark, s * 0.06, -0.22, -0.12, w);
    m.scale.set(0.24, 0.8, 1.1);
    const m2 = mesh(new T.SphereGeometry(0.34, 22, 14), blue, s * 0.1, -0.18, -0.06, w);
    m2.scale.set(0.22, 0.72, 1);
    return w;
  });
  const tail = mesh(box(0.3, 0.07, 0.62, 0.03), dark, 0, 0.52, -0.66, body);
  tail.rotation.x = 0.35;
  const legs = [-1, 1].map((s) => mesh(new T.CylinderGeometry(0.025, 0.025, 0.26, 8), gold, s * 0.16, 0.1, 0.06, body));
  const band = mesh(new T.CylinderGeometry(0.392, 0.392, 0.19, 34, 1, true), paint("#f4f1ea", { roughness: 0.8, side: T.DoubleSide }), 0, 0.04, 0, head), knot = mesh(box(0.3, 0.12, 0.06, 0.03), paint("#f4f1ea", { roughness: 0.8 }), 0, 0.04, -0.41, head);
  band.visible = knot.visible = false;
  const prey = new T.Group();
  prey.position.set(0, -0.05, 0.66);
  head.add(prey);
  return { group, body, head, beak, prey, blind(v) {
    band.visible = knot.visible = v;
  }, flap(k, t) {
    wings.forEach((w, i) => {
      const s = i ? 1 : -1;
      w.rotation.z = s * k * (1.25 + 0.85 * Math.sin(t * 46));
      w.rotation.x = -k * 0.35;
    });
    legs.forEach((l) => {
      l.rotation.x = k * 1.1;
    });
    tail.rotation.x = 0.35 - k * 0.25;
  } };
}
function makeFamily() {
  const g = new T.Group(), wood = paint("#a86f3d", { roughness: 0.5, clearcoat: 0.25 });
  mesh(box(3.5, 4.5, 0.16, 0.08), wood, 0, 3, 0, g);
  const face = mesh(new T.PlaneGeometry(3.24, 4.24), new T.MeshBasicMaterial({ toneMapped: false }), 0, 3, 0.09, g);
  face.castShadow = face.receiveShadow = false;
  for (const s of [-1, 1]) mesh(box(0.2, 2.2, 0.2, 0.05), wood, s * 1.2, 1, -0.16, g);
  mesh(box(3.1, 0.16, 1, 0.05), wood, 0, 0.08, -0.05, g);
  let was = "";
  g.userData = { mouth: 5, hit: [1.6, 5], show(rows, now) {
    const id = JSON.stringify([rows, now]);
    if (id === was) return;
    was = id;
    face.material.map?.dispose();
    face.material.map = print(648, 848, (c, w, h) => {
      c.fillStyle = "#16232b";
      c.fillRect(0, 0, w, h);
      const H = h / 5;
      for (let r = 0; r < 5; r++) {
        const y = r * H;
        if (r === now) {
          c.fillStyle = "#ffffff1c";
          c.beginPath();
          c.roundRect(10, y + 8, w - 20, H - 16, 22);
          c.fill();
        }
        c.fillStyle = rows[r] ? "#fff" : "#8fa3ad";
        c.font = "800 64px Rubik,sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(String(rows[r]?.[0] ?? (r < 4 ? r + 1 : "…")), 60, y + H / 2 + 4);
        for (let i = 0; i < 20; i++) {
          const x = 146 + i % 10 * 51, Y = y + H / 2 + (i < 10 ? -30 : 30), q = rows[r]?.[1][i];
          c.beginPath();
          c.ellipse(x, Y, 21, 23, 0, 0, 7);
          if (q) {
            c.fillStyle = q;
            c.fill();
            c.lineWidth = 3;
            c.strokeStyle = "#ffffff90";
            c.stroke();
          } else {
            c.lineWidth = 3;
            c.strokeStyle = "#ffffff30";
            c.stroke();
          }
        }
      }
    });
    face.material.needsUpdate = true;
  } };
  return g;
}
function createBugFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.8;
  s.add(stage.makeSky([0.16, 0.3, 0.32], 5));
  const sun = new T.DirectionalLight("#ffe9c8", 1.7);
  sun.position.set(-4, 8, 9);
  s.add(sun);
  const root = new T.Group();
  root.position.y = -3.2;
  s.add(root);
  const bush = makeBush();
  bush.build(9.4, 4.7);
  bush.paint("green", true);
  root.add(bush.group);
  const bugs = makeBeetles(root, 24), young = makeYoung(root, 1), bird = makeBird();
  root.add(bird.group);
  const R = seeded(5), F = founders(R), genes = new T.InstancedMesh(box(0.74, 0.44, 0.16, 0.06), paint("#fff", { roughness: 0.4 }), 12);
  genes.frustumCulled = false;
  root.add(genes);
  for (let i = 0; i < 12; i++) {
    genes.setMatrixAt(i, ZERO);
    genes.setColorAt(i, C1.set("#fff"));
  }
  const slate = new T.Group();
  root.add(slate);
  mesh(box(9.8, 6, 0.2, 0.12), paint("#a86f3d", { roughness: 0.5 }), 0, 3.05, 1, slate);
  mesh(box(9.4, 5.6, 0.1, 0.06), paint("#16232b", { roughness: 0.8 }), 0, 3.05, 1.08, slate);
  const tone = (L, C, h) => [L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)], who = (...q) => {
    const g = q.map((m) => m.flat());
    return { g, c: colour(g) };
  };
  const order = [...F].sort((a, b) => seen(a.c, "green") - seen(b.c, "green")), good = order.slice(0, 3), bad = [order[19], order[16], order[13]], cast = [good[0], bad[0], good[1], bad[1], good[2], bad[2]], AT = cast.map((_, i) => ({ x: -3.6 + i * 1.44, y: 3.9 + (i % 2 ? -0.75 : 0.6), yaw: [0.4, -0.5, 2.6, 0.2, -0.9, 0.7][i] })), reds = guests(R, "red", 6), redKids = Array.from({ length: 18 }, () => child(reds[0], reds[0], R)), kids = Array.from({ length: 24 }, () => child(good[Math.floor(R() * 3)], good[Math.floor(R() * 3)], R)), pair = [who([tone(0.62, 0.13, 165), tone(0.56, 0.12, 152)], [tone(0.66, 0.12, 176), tone(0.6, 0.14, 160)]), who([tone(0.76, 0.15, 100), tone(0.68, 0.14, 108)], [tone(0.8, 0.15, 92), tone(0.7, 0.15, 116)])], cells = [0, 1].map((i) => pair[i].g[i ? 1 : 0]), baby = { c: colour(cells) }, grid = Array.from({ length: 18 }, (_, i) => ({ x: -3.7 + i % 6 * 1.48 + (R() - 0.5) * 0.5, y: 2 + Math.floor(i / 6) * 1.6 + (R() - 0.5) * 0.4, yaw: R() * 6 }));
  const lab = (c) => css(c), bar = (i, x, y, c, k) => {
    genes.setMatrixAt(i, k > 0.01 ? M4.compose(P.set(x, y, 1.75), Q.identity(), S3.setScalar(k)) : ZERO);
    genes.setColorAt(i, C1.set(lab(c)));
  };
  let mt = 0, fade = (a, d) => clamp((mt - a) / d, 0, 1), homeNow = "green";
  let list = [];
  return {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    end: film2.end,
    camera: cam,
    tip: "Press a beetle to see what it is.",
    things: () => [],
    pick(x, y, px) {
      let best = null, d0 = 60;
      for (const q of list) {
        const [X, Y] = px(P1.set(q.x, q.y - 3.2, q.z)), d = Math.hypot(X - x, Y - y);
        if (d < d0) {
          d0 = d;
          best = { name: q.name, x: X, y: Y };
        }
      }
      return best;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt * 0.9;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const tall = cam.aspect < 0.85, D = 4.3 / Math.tan(Math.PI / 12) * Math.max(1, (tall ? 1.08 : 1.35) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0.6, D);
      cam.lookAt(0, 0.4, 0);
      const [A1, A2, A3, A4, A5] = film2.at, z = (x, y) => bush.z(x, y) + 0.16, home = mt >= A5 + 0.4 ? "red" : "green";
      if (home !== homeNow) {
        homeNow = home;
        bush.paint(home, home === "green");
      }
      bush.tick(dt);
      for (let i = 0; i < 24; i++) bugs.hide(i);
      list = [];
      const see = (c, h) => seen(c, h) < HIDDEN ? "This one is hard to see" : "This one stands out";
      let fly = 0, bx = 3.7, by = 5.8, bz = 0.2, turn = -0.35, dip = 0, prey = -1;
      const parents = mt >= A2 && mt < A3;
      slate.visible = mt >= A2 && mt < A4;
      bush.group.visible = !slate.visible;
      if (mt < A2) cast.forEach((b, i) => {
        const q = AT[i], j = [1, 3, 5].indexOf(i), eaten = j >= 0 && mt > A1 + 1.1 + j * 1.35;
        bugs.color(i, b.c);
        if (!eaten) list.push({ x: q.x, y: q.y, z: 0.6, name: see(b.c, "green") });
        if (!eaten) bugs.put(i, { ...q, z: z(q.x, q.y), size: 1.25 * ease(fade(0.2 + i * 0.18, 0.4)) });
      });
      if (mt >= A1 && mt < A2) for (let j = 0; j < 3; j++) {
        const u = clamp((mt - A1 - 0.5 - j * 1.35) / 1.2, 0, 1);
        if (u <= 0 || u >= 1) continue;
        const q = AT[[1, 3, 5][j]], k = ease(u < 0.5 ? u * 2 : 2 - u * 2);
        bx = mix(bx, q.x + 0.5, k);
        by = mix(by, q.y - 0.35, k) + Math.sin(k * Math.PI) * 0.4;
        bz = mix(bz, 1.55, k);
        turn = mix(-0.35, -2.3, k);
        fly = Math.min(1, k * 4);
        dip = k > 0.85 ? 0.4 : 0;
        if (u > 0.5) prey = j;
      }
      if (parents || mt >= A3 && mt < A4) {
        const k = ease(fade(A2, 0.8));
        pair.forEach((b, i) => {
          const x = i ? 3 : -3;
          list.push({ x, y: 4.7, z: 1.5, name: "Parent" }, { x, y: 2.9, z: 1.7, name: "Colour genes" });
          bugs.color(i, b.c);
          bugs.put(i, { x, y: 4.7, z: 1.3, yaw: i ? 0.3 : -0.3, size: 1.75 * k });
        });
        const g = ease(fade(A2 + 1.6, 1)), c = ease(fade(A2 + 3, 0.7));
        for (let i = 0; i < 2; i++) for (let l = 0; l < 2; l++) {
          const from = i ? 1 : 0;
          for (let p = 0; p < 2; p++) {
            const mine = p === from, x0 = (i ? 3 : -3) + (p - 0.5) * 0.9, y0 = 3.2 - l * 0.54, col = pair[i].g[p].slice(l * 3, l * 3 + 3);
            bar(i * 4 + l * 2 + p, x0, y0, col, fade(A2 + 0.6, 0.5));
            if (mine) bar(8 + i * 2 + l, mix(x0, (i - 0.5) * 0.9, g), mix(y0, 1.6 - l * 0.54, g), col, fade(A2 + 1.4, 0.3));
          }
        }
        young.show(0, c * 2.999 * +(mt < A3), { x: 0, y: 3, z: 1.2 }, { x: 0, y: 3.2, z: 1.3, yaw: 0 }, t);
        const e = ease(fade(A3 - 0.9, 0.6));
        bugs.color(2, baby.c);
        if (e > 0) list.push({ x: 0, y: 3.15, z: 1.5, name: "Baby" });
        if (e > 0) bugs.put(2, { x: 0, y: 3.15, z: 1.3, yaw: 0, size: 1.6 * e });
      } else {
        young.show(0, 0, { x: 0, y: 0, z: -9 }, { x: 0, y: 0, z: -9 }, t);
        for (let i = 0; i < 12; i++) genes.setMatrixAt(i, ZERO);
      }
      if (mt >= A4) grid.forEach((q, i) => {
        list.push({ x: q.x, y: q.y, z: 0.6, name: see((mt > A5 + 2.9 + i * 7 % 18 * 0.16 ? redKids : kids)[i].c, home) });
        const turn2 = A5 + 2.6 + i * 7 % 18 * 0.16, red = mt > turn2 + 0.3;
        bugs.color(i, (red ? redKids : kids)[i].c);
        bugs.put(i, { ...q, z: z(q.x, q.y), size: 1.1 * ease(fade(A4 + i * 0.05, 0.4)) * Math.max(1e-3, red ? ease(fade(turn2 + 0.3, 0.3)) : 1 - ease(fade(turn2, 0.3))) });
      });
      genes.instanceMatrix.needsUpdate = genes.instanceColor.needsUpdate = true;
      bird.group.position.set(bx, by, bz);
      bird.group.rotation.set(dip, turn, 0);
      bird.group.visible = mt < A2;
      bird.flap(fly, t);
      if (prey >= 0) {
        const v = bird.prey.getWorldPosition(P1);
        root.worldToLocal(v);
        bugs.color(20, bad[prey].c);
        bugs.put(20, { x: v.x, y: v.y, z: v.z, yaw: 1.4, size: 0.9 });
      }
      bugs.done();
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}
var P1 = V();

// app/labs/bugs-lab.js
import { N, MEAL, LEFT, HUNTS, seeded as seeded2, founders as founders2, breed, guests as guests2, GUESTS, nextYear, match, matched, seen as seen2, hidden, spot, css as css2 } from "./bugs-bio.js";
import { sound } from "../core/sound.js";
var film = { create: createBugFilm, at: [5, 11, 17.5, 22, 27.5], end: 36, captions: [[0, "No two beetles are exactly alike. Their genes give them different colours."], [5, "The bird finds the beetles that stand out. The ones that are hard to see stay alive."], [11, "They have the babies. A baby gets one half of its genes from each parent."], [17.5, "So it looks like its parents. No beetle ever changes its own colour."], [22, "After a few rounds most beetles are hard to see. This is called natural selection."], [27.5, "On a red bush the green ones stand out. If a few red beetles fly in, soon most of them are red."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>Animals that are hard to see are eaten less often, so they have more babies, and after some generations the whole group looks like the place where it lives. This is natural selection.</p></div>
<div><h3>How the round works</h3><p>Twenty beetles of all colours sit on a green bush. The class is a hungry bird: pupils take turns and press one beetle each, until ${MEAL} are caught. The ${LEFT} that are left have ${MEAL} babies, and the hunt starts again. After three hunts time runs faster: the bird goes on alone, with the same rules, until the beetles match the bush. Then everybody looks for them, and they show themselves. The board keeps one row of colours for each generation.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Turn the bush red.</b> The old beetles stand out now, and six visitors fly in from other bushes. Whose babies will be left?</li><li><b>Close the bird’s eyes.</b> For three hunts it catches by chance. This is the control: without looking there is no direction. Then it opens its eyes.</li><li><b>Hunt the wrong way.</b> Catch only the green ones. What colour will the babies be?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Did any single beetle change its colour? Then what changed?</li><li>Why do the babies not all look the same?</li><li>The bush turns red and all beetles are green. What would happen if no visitors came?</li><li>Which animals near your home are hard to see? What eats them?</li></ul></div>
<div><h3>Words that help</h3><p>Say “the green ones were left”, not “the beetles turned green”. Animals do not change because they want or need to. The differences are there by chance, and the hunt decides which of them stay.</p></div>
<div class="warn"><h3>If you do it for real</h3><p>Spread paper dots in many colours on a piece of cloth with a pattern. Pupils pick up dots one at a time, and every dot that is left gets new dots of the same colour. <a href="https://www.scientificamerican.com/article/color-changing-dots-bring-science-home/">Scientific American</a> and the <a href="https://www.uen.org/lessonplan/view/33090">Utah lesson plans</a> describe it. Keep small dots away from very young children.</p></div>
<div><h3>Where it fits</h3><p>Grade 3: differences between animals of one kind can help them survive (NGSS <a href="https://www2.cde.ca.gov/cacs/id/web/29010">3-LS4-2</a>). Grades 6 to 8: natural selection (<a href="https://www2.cde.ca.gov/cacs/id/web/29093">MS-LS4-4</a>). In nature it was measured with the peppered moth in England: birds ate more of the moths that did not match the tree bark (<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3391436">Cook and others, 2012</a>).</p></div>
<div><h3>What is real and what is simplified</h3><p>Every beetle has two copies of each colour gene. A baby gets one copy from each parent, picked by chance, and sometimes a copy changes a little. The program never moves the colours towards the bush: only the hunt does that, so every class needs another number of generations. When all beetles are green, there are no red genes to choose from. In nature new genes come with visitors from other places, or very slowly by small changes, so six visitors fly in when the bush changes its colour. Simplified: only the colour counts, only six colour genes work, changes in genes are more common than in nature, and a whole life from egg to beetle takes a few seconds. Real beetles need weeks or months. “Match the bush” means that the colour is very close to one of the leaves. Pupils who see colours differently will hunt differently, just like real animals.</p></div>`;
var HOMES = ["green", "red", "purple"];
var LEARNED = ["Beetles of one kind are not all alike, and babies get their colour from their parents.", "The ones that are hard to see stay alive more often and have more babies.", "No beetle changes its own colour. The whole group changes."];
var ASK = {
  up: [
    { q: "Why does the whole group look like the bush now?", right: "The hidden ones had the babies", wrong: ["The beetles changed their own colour", "The leaves coloured the beetles"], why: "Every beetle keeps its colour for life. The ones that were hard to see were left, and their babies look like them." },
    { q: "Where do the babies get their colour from?", right: "From both parents", wrong: ["From the leaves they eat", "From the bird"], why: "A baby gets one half of its colour genes from each parent. So it looks a little like both." },
    { q: "What would happen on a red bush, starting with all colours?", right: "Red beetles would be left", wrong: ["Green beetles would be left", "All colours would be left"], why: "On red leaves the red ones are hard to see. Which colour is good depends on the place." }
  ],
  moved: [
    { q: "Where did the new colour come from?", right: "From visitors and their babies", wrong: ["The old beetles changed their colour", "The leaves coloured the beetles"], why: "Some visitors already had genes for the right colour. They were hard to see, so they had most of the babies." },
    { q: "What would happen if no visitors had come?", right: "It would take much longer", wrong: ["The old beetles would change their colour", "The bush would turn green again"], why: "Selection can only choose from what is there. Without visitors, only small changes in the genes bring new colours, and that is very slow." }
  ],
  blind: [{ q: "The bird’s eyes were closed. Why did a good hiding colour not help?", right: "Every colour was caught equally often", wrong: ["The bird was too slow", "The beetles were asleep"], why: "When it is only luck, nobody has an advantage. The change needs a hunter that looks." }]
};
var bugs_lab_default = {
  id: "bugs",
  title: "Bug hunt",
  blurb: "You are the hungry bird. Can the beetles disappear?",
  topic: "Natural selection",
  subject: "Biology",
  thumb: "assets/bugs.jpg",
  mood: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "hunt", gen: 1, hunt: 1, caught: 0, home: "green", blind: false, moved: false, bet: null, t: 0, joy: 0, auto: false, wait: 0, over: false, miss: 0, start: 0, mid: 0, years: 0 };
    let R = seeded2((Date.now() ^ performance.now() * 1e3) >>> 0), runs = store.get("bugs", []), cleared = null, res = null, count = 0;
    if (!Array.isArray(runs)) runs = [];
    const bush = makeBush(), bugs = makeBeetles(group, N + 2), young = makeYoung(group, MEAL), bird = makeBird(), family = makeFamily(), party = createParty(group), queue = [];
    group.add(bush.group, bird.group, family);
    const perch = V2(), B = { pos: V2(), from: V2(), to: V2(), t: 0, d: 1, job: null, prey: null, fly: 0, turn: -0.4, dip: 0, full: 0 };
    let P2 = [], rows = [], first = [], narrow = false;
    const slots = Array(N).fill(null), alive = () => P2.filter((b) => !b.gone), free = () => slots.findIndex((s) => !s), zAt = (x, y) => bush.z(x, y) + 0.13;
    const seat = (b) => {
      const i = free();
      slots[i] = b;
      b.i = i;
      bugs.color(i, b.c);
    }, sort = (L) => [...L].sort((a, b) => Math.atan2(b.c[2], b.c[1]) - Math.atan2(a.c[2], a.c[1])).map((b) => css2(b.c));
    function places(n) {
      const w = bush.W / 2 - 0.75, y0 = bush.FOOT + 0.65, y1 = bush.FOOT + bush.H - 0.6, out = [];
      let gap = Math.sqrt(w * 2 * (y1 - y0) / n) * 0.92;
      for (let k = 0; out.length < n; k++) {
        if (k > 160) {
          k = 0;
          gap *= 0.94;
        }
        const x = mix2(-w, w, R()), y = mix2(y0, y1, R());
        if (out.every((q) => Math.hypot(q.x - x, q.y - y) > gap)) {
          out.push({ x, y, yaw: R() * 6.283 });
          k = 0;
        }
      }
      return out.sort(() => R() - 0.5);
    }
    const settle = () => {
      const L = places(P2.length);
      P2.forEach((b, i) => {
        Object.assign(b, L[i]);
        b.z = zAt(b.x, b.y);
      });
    };
    const board = () => {
      const at = S.gen - 1;
      rows[at] = sort(P2);
      const L = rows.map((q, i) => [i + 1, q]);
      family.userData.show(at < 5 ? L : [...L.slice(0, 4), L[at]], Math.min(at, 4));
    };
    function begin({ keep = false, home = S.home, blind = false } = {}) {
      const old = keep && P2.length === N ? P2 : null, fresh = old && home !== S.home ? guests2(R, home) : [];
      Object.assign(S, { phase: "hunt", gen: 1, hunt: 1, caught: 0, blind, bet: null, t: 0, auto: false, wait: 0, moved: fresh.length > 0, home, years: 0, mid: 0 });
      Y = null;
      queue.length = 0;
      B.job = B.prey = null;
      B.t = 1;
      B.d = 1;
      B.from.copy(perch);
      B.to.copy(perch);
      B.full = 0;
      slots.fill(null);
      for (let i = 0; i < N + 2; i++) bugs.hide(i);
      young.clear();
      party.clear();
      P2 = old ? [...old.slice(fresh.length), ...fresh] : founders2(R);
      for (const b of P2) {
        b.gone = b.sure = b.kid = false;
        b.grow = old ? 1 : 0;
        b.pop = R() * 0.5;
        b.fly = 0;
        seat(b);
      }
      fresh.forEach((b, i) => {
        b.fly = 1;
        b.wait = 1.5 + i * 0.28;
        b.way = [R() - 0.2, 0.5 + R() * 0.5];
      });
      if (bush.W) settle();
      if (bush.home !== home) bush.paint(home, calm);
      bird.blind(blind);
      rows = [];
      first = sort(P2);
      S.start = hidden(P2, home);
      board();
      ui.note("");
      refresh();
    }
    const best = () => {
      let b = null, d = -1;
      for (const q of alive()) if (!q.sure && q.i !== void 0) {
        const v = seen2(q.c, S.home);
        if (v > d) {
          d = v;
          b = q;
        }
      }
      return b;
    };
    function order(b) {
      if (S.phase !== "hunt" || S.caught + queue.length + (B.job ? 1 : 0) >= MEAL) return;
      if (S.blind) {
        const L = alive().filter((q) => !q.sure);
        b = L[Math.floor(R() * L.length)];
      }
      if (!b || b.sure || b.gone) return;
      b.sure = true;
      queue.push(b);
      sound.pop(760 + R() * 160, 0.05, 0.7);
    }
    function press(p) {
      if (S.phase !== "hunt") return;
      if (!p || S.blind) {
        order(best());
        return;
      }
      let b = null, d0 = 1e9;
      for (const q2 of alive()) {
        if (q2.sure) continue;
        const s = stage.toPixels(v1.set(q2.x, q2.y, q2.z)), e = stage.toPixels(v2.set(q2.x + 0.62, q2.y, q2.z)), r = Math.max(24, Math.abs(e[0] - s[0])), d = Math.hypot(s[0] - p[0], s[1] - p[1]);
        if (d < r && d < d0) {
          d0 = d;
          b = q2;
        }
      }
      if (b) {
        order(b);
        return;
      }
      let q = null, dq = 1e9;
      for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) {
        const x = (i / 7 - 0.5) * (bush.W - 0.6), y = bush.FOOT + 0.3 + j / 6 * (bush.H - 0.5), s = stage.toPixels(v1.set(x, y, zAt(x, y))), d = Math.hypot(s[0] - p[0], s[1] - p[1]);
        if (d < dq) {
          dq = d;
          q = [x, y];
        }
      }
      bush.rustle(...q, 1.2, 1);
      sound.hiss(0.06, 2600);
      setTimeout(() => sound.hiss(0, 2600), 90);
      S.miss++;
      ui.note("Only a leaf! Look closely.", 2);
    }
    const hands = createHands({ stage, elephant, group, rules: {
      depth: 2,
      say: (s) => ui.note(s, 4),
      targets: () => [],
      refuse: () => true,
      can: (i) => i.key === "bird" || S.phase === "hunt",
      onDrop() {
      },
      onTap(i, p) {
        if (i.key === "bird") {
          B.hop = 1;
          sound.note(1568, 0.06, 0.15);
          setTimeout(() => sound.note(2093, 0.06, 0.2), 110);
          return;
        }
        if (i.key === "beetle" && !p) order(best());
        else press(p);
      },
      next(more) {
        if (S.phase === "guess") return more ? { key: "bird", to: { x: 3, z: 2, top: 6 }, go: () => grow() } : null;
        return S.phase === "hunt" && !S.auto && best() && S.caught + queue.length < MEAL && (more || hands.idle > 9) ? { key: "beetle", to: { x: 0, z: 2, top: 3 }, go: () => {
          S.auto = true;
          S.wait = 0;
          refresh();
        } } : null;
      }
    } }), items = hands.items;
    const plain = (mouth, w, h, d) => {
      const g = new T2.Group();
      g.userData = { mouth, hit: [w / 2, h] };
      return g;
    }, flat = (it, w, h, d) => {
      const G = new T2.BoxGeometry(w, h, d);
      Object.assign(G.parameters, { radiusTop: w / 2, height: h });
      it.hit.geometry = G;
      it.hit.userData.fit = false;
    };
    hands.add("bush", plain(4, 8, 6), { kind: "tap", name: "Bush", quiet: true });
    hands.add("beetle", plain(0.3, 0.9, 0.9), { kind: "tap", name: "Beetle", quiet: true, grip: 0.5 });
    hands.add("bird", plain(1.5, 1.3, 1.6), { kind: "tap", name: "Hungry bird", grip: 1.7 });
    const bet = (k) => () => {
      S.bet = k;
      sound.pop(520, 0.08, 1.3);
      grow();
    };
    function grow() {
      ui.note("");
      S.phase = "grow";
      S.t = 0;
      const old = alive(), kids = breed(old, R, S.gen + 1, N - old.length), L = places(N);
      old.forEach((b, i) => {
        b.from = { x: b.x, y: b.y, yaw: b.yaw };
        b.go = L[i];
      });
      kids.forEach((k, i) => {
        const a = k.of[i % 2], s = i * 2.4;
        k.A = V2(clamp2(a.x + Math.cos(s) * 0.62, -bush.W / 2 + 0.5, bush.W / 2 - 0.5), clamp2(a.y + Math.sin(s) * 0.6, bush.FOOT + 0.4, bush.FOOT + bush.H - 0.4), 0);
        k.A.z = zAt(k.A.x, k.A.y) + 0.05;
        Object.assign(k, L[old.length + i]);
        k.z = zAt(k.x, k.y);
        k.late = i * 0.07;
        k.grow = 0;
        k.kid = true;
        k.j = i;
        k.of = null;
      });
      P2 = [...old, ...kids];
      slots.fill(null);
      for (let i = 0; i < N + 2; i++) bugs.hide(i);
      for (const b of P2) seat(b);
      sound.note(523, 0.07, 0.8);
      refresh();
    }
    const GROW = 6.4, TALK = [[0, "The beetles that are left lay eggs."], [1.75, "The young larvae eat and grow."], [3.6, "Now they are pupae. Something is changing inside…"], [5, "Here they are: young beetles!"]];
    function grown() {
      ui.note("");
      S.gen++;
      for (const b of P2) {
        b.kid = false;
        b.grow = 1;
        b.from = b.go = null;
      }
      young.clear();
      board();
      B.full = 0;
      S.t = 0;
      S.caught = 0;
      if (S.hunt >= HUNTS) {
        S.mid = hidden(P2, S.home);
        bird.blind(false);
        Y = null;
        S.phase = matched(P2, S.home) ? "reveal" : "fast";
      } else {
        S.hunt++;
        S.phase = "hunt";
      }
      refresh();
    }
    let Y = null;
    const D = () => Math.max(0.2, 0.95 - S.years * 0.07);
    function year(f, t) {
      if (S.t < (S.blind ? 2.2 : 1.6)) return;
      if (!Y) {
        S.years++;
        const y = nextYear(P2, S.home, R, S.gen + 1);
        if (S.years % 6 === 5 && match(P2, S.home) < 0.9) {
          const g = guests2(R, S.home, 3);
          y.kids[0] = g[0];
        }
        y.eaten.forEach((b2, i) => Object.assign(y.kids[i], { x: b2.x, y: b2.y, z: b2.z, yaw: R() * 6.283, i: b2.i, grow: 0 }));
        Y = { ...y, k: 0, half: false };
        const b = y.eaten[0];
        B.home = false;
        B.from.copy(B.pos);
        B.to.set(b.x + 0.4, b.y - 0.5, b.z + 1);
        B.t = 0;
        B.d = D() * 0.7;
        bush.rustle(b.x, b.y, 1.4, 0.5);
        sound.pop(240 + Math.min(20, S.years) * 18, 0.05, 0.8);
      }
      Y.k += f / D();
      if (Y.k < 0.5) for (const b of Y.eaten) b.grow = Math.max(0, 1 - Y.k * 2);
      else {
        if (!Y.half) {
          Y.half = true;
          P2 = [...Y.left, ...Y.kids];
          for (const b of Y.kids) {
            slots[b.i] = b;
            bugs.color(b.i, b.c);
          }
          S.gen++;
          board();
          refresh();
        }
        for (const b of Y.kids) b.grow = Math.min(1, Y.k * 2 - 1);
      }
      if (Y.k >= 1) {
        for (const b of Y.kids) b.grow = 1;
        Y = null;
        if (matched(P2, S.home)) {
          S.phase = "reveal";
          S.t = 0;
          refresh();
        }
      }
    }
    function finish() {
      const pc = (k) => Math.round(k / N * 100), end = hidden(P2, S.home), d = S.mid - S.start, kind = S.blind ? "blind" : S.moved ? "moved" : "up", way = d >= 4 ? 2 : d <= -2 ? 0 : 1, hit = S.bet === null ? null : S.bet === way;
      S.phase = "done";
      S.joy = 3;
      const say = (hit === null ? "" : hit ? "You guessed it! " : "Surprise! ") + (S.blind ? "With closed eyes it was only luck. When the bird looked, the beetles soon matched the bush." : S.moved ? "The visitors brought new colours. The hidden ones were left, and their babies look like them." : "The hidden ones were left, and their babies look like them.");
      res = { id: ++count, kind, say, a: pc(S.start), m: pc(S.mid), b: pc(end), n: S.gen, third: rows[3] || sort(P2), last: sort(P2) };
      runs = [...runs, { h: S.home, b: +S.blind, s: S.start, m: S.mid, e: end, n: S.gen, g: hit === null ? -1 : +hit }].slice(-40);
      cleared = null;
      store.set("bugs", runs);
      {
        party.burst(bush.group.position.x, 6, 1.6, 150, [...first.filter((_, i) => i % 4 === 0), "#ffffff"]);
        [0, 4, 7, 12].forEach((n, i) => setTimeout(() => sound.note(523 * 2 ** (n / 12), 0.12, 1.1), i * 120));
      }
      refresh();
    }
    const grad = (L) => `linear-gradient(90deg,${L.map((c, i) => `${c} ${i / L.length * 100}% ${(i + 1) / L.length * 100}%`).join(",")})`, v1 = V2(), v2 = V2(), look = V2(0, 4, 0), BUSH = { green: "On the green bush", red: "On the red bush", purple: "On the purple bush" }, TURN = { green: "Turn the bush green", red: "Turn the bush red", purple: "Turn the bush purple" };
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["beetle"],
      extraKeys: [],
      keyName: () => "Catch the beetle that is easiest to see",
      layout(n) {
        narrow = n;
        const w = n ? 7.4 : 10.2, h = n ? 7.8 : 6.3;
        bush.build(w, h);
        bush.group.position.set(n ? 0 : 0.15, 0, n ? -1.6 : -1.4);
        for (const o of [...Object.values(bugs.meshes)]) o.position.copy(bush.group.position);
        perch.set(n ? 2.2 : 3.6, bush.FOOT + h + 0.2, 0.25);
        family.position.set(n ? 0 : 7.55, 0, -1.3);
        family.visible = !n;
        family.rotation.y = -0.12;
        elephant.group.scale.setScalar(n ? 0.42 : 0.84);
        elephant.place(...n ? [-2.7, 4.2, 0.35] : [-7.95, -1.4, 0.55]);
        elephant.brush.visible = false;
        const g = bush.group.position;
        hands.layout({ bush: [g.x, g.z + 0.3, bush.FOOT - 0.2], beetle: [g.x, g.z + 0.8, 4], bird: [g.x + perch.x, g.z + perch.z, perch.y] });
        items.bush.hit.position.y = h / 2 + 0.1;
        flat(items.bush, w, h + 0.3, 1.2);
        if (!P2.length) begin();
        else {
          settle();
          for (const b of P2) b.from = b.go = null;
        }
        B.pos.copy(perch);
        B.from.copy(perch);
        B.to.copy(perch);
        lay();
      },
      leave() {
        elephant.brush.visible = true;
        elephant.group.scale.setScalar(1);
        sound.hiss(0, 900);
        S.over = S.phase !== "hunt" || S.gen > 1 || S.home !== "green" || S.blind;
      },
      frame: (n) => ({ tall: n ? 10.4 : 8.7, wide: n ? 8.4 : 19.2, lift: n ? 5 : 4.2, z: n ? 0 : -0.6, ph: n ? 0.16 : 0.13 }),
      tick(dt, t) {
        const f = Math.min(dt, 0.05), g = bush.group.position;
        if (S.over) {
          S.over = false;
          begin({ home: "green" });
        }
        hands.tick(dt, t);
        party.tick(dt);
        bush.tick(f);
        S.t += f;
        S.joy = Math.max(0, S.joy - dt);
        if (S.phase === "hunt" && S.auto && !bush.turning && (S.wait -= f) < 0) {
          S.wait = 0.2;
          const L = alive().filter((b) => !b.sure);
          order(S.blind ? L[0] : spot(L, S.home, R));
        }
        B.t += f / B.d;
        if (B.t >= 1) {
          if (B.job) {
            const b = B.job;
            b.gone = true;
            slots[b.i] = null;
            bugs.hide(b.i);
            B.job = null;
            B.prey = b;
            S.caught++;
            B.full = S.caught / MEAL;
            bush.rustle(b.x, b.y, 0.9, 0.7);
            sound.pop(300 + S.caught * 22, 0.11, 1);
            B.home = false;
            refresh();
          }
          if (queue.length) {
            const b = queue.shift();
            B.job = b;
            B.from.copy(B.pos);
            B.to.set(b.x + (b.x > perch.x - 0.5 ? -0.35 : 0.42), b.y - 0.55, b.z + 0.85);
            B.t = 0;
            B.d = clamp2(B.from.distanceTo(B.to) / 26, 0.13, 0.3);
            B.home = false;
          } else if (!B.home) {
            B.home = true;
            B.from.copy(B.pos);
            B.to.copy(perch);
            B.t = 0;
            B.d = 0.5;
          } else {
            if (B.prey) {
              B.prey = null;
              bugs.hide(N);
            }
            if (S.phase === "hunt" && S.caught >= MEAL) {
              sound.note(1568, 0.05, 0.15);
              setTimeout(() => sound.note(1319, 0.05, 0.25), 130);
              S.auto = false;
              if (S.bet === null && S.hunt === 1) {
                S.phase = "guess";
                ui.note("");
                refresh();
              } else grow();
            }
          }
        }
        const u = ease2(clamp2(B.t, 0, 1)), away = B.to.distanceTo(perch) > 0.1 || B.from.distanceTo(perch) > 0.1, air = away && !(B.home && B.t >= 1);
        B.pos.lerpVectors(B.from, B.to, u);
        if (air) {
          B.pos.y += Math.sin(u * Math.PI) * 0.35;
          B.pos.z += Math.sin(u * Math.PI) * 0.5;
        }
        B.fly += ((air ? 1 : 0) - B.fly) * damp2(16, f);
        B.turn += ((air ? B.job ? -2.5 : -0.6 : -0.35 + (S.phase === "hunt" ? -0.5 * Math.max(0, Math.sin(t * 0.7)) : 0.2)) - B.turn) * damp2(12, f);
        B.dip += ((B.job && B.t > 0.6 ? 0.45 : 0) - B.dip) * damp2(18, f);
        B.hop = Math.max(0, (B.hop || 0) - f * 2.4);
        bird.group.position.copy(g).add(B.pos);
        bird.group.position.y += 0.22 * Math.sin((B.hop || 0) * Math.PI);
        bird.group.rotation.set(B.dip, B.turn, 0);
        bird.flap(Math.max(B.fly, B.hop ? 0.5 : 0), t);
        bird.body.scale.setScalar(1 + 0.12 * B.full);
        bird.head.rotation.z = S.blind ? 0.15 * Math.sin(t * 2) : 0;
        const rv = S.phase === "reveal" ? clamp2((S.t - 3.4) / 0.7, 0, 1) * (1 - clamp2((S.t - 6.6) / 0.8, 0, 1)) : 0;
        for (const b of P2) {
          if (b.gone) continue;
          let x = b.x, y = b.y, z = b.z, yaw = b.yaw, size = 1.08, open = 0, sway = 0;
          if (b.pop !== void 0 && b.grow < 1 && !b.kid) {
            b.pop -= f;
            if (b.pop < 0) b.grow = Math.min(1, b.grow + f * 3);
            size *= ease2(b.grow);
          } else if (S.phase === "fast") size *= ease2(b.grow ?? 1);
          if (b.fly) {
            b.wait -= f;
            if (b.wait < 0) b.fly = Math.max(0, b.fly - f / 1.5);
            if (b.wait > 0) size = 0;
            const k = b.fly, e = k * k;
            x += (bush.W * 0.75 + 3) * e * (b.way[0] < 0.3 ? -1 : 1) * 0.9;
            y += 2.4 * b.way[1] * e + Math.sin(k * 9) * 0.35 * k;
            z += 2.6 * Math.min(1, k * 2);
            open = Math.min(1, k * 4);
            yaw += k * 1.5 * Math.sin(k * 7);
          }
          if (S.phase === "grow") {
            if (b.kid) {
              const k = clamp2((S.t - b.late) / 1.75, 0, 3.2);
              young.show(b.j, k, b.A, b, t);
              size *= ease2(clamp2((k - 3) * 6, 0, 1));
              if (k > 3 && !b.told) {
                b.told = true;
                sound.pop(500 + b.j * 40, 0.05, 0.8);
                bush.rustle(b.x, b.y, 0.6, 0.4);
              }
            } else if (b.go) {
              const w = ease2(clamp2((S.t - 1.2) / 3.4, 0, 1)), dx = b.go.x - b.from.x, dy = b.go.y - b.from.y, head = Math.atan2(-dx, dy);
              x = mix2(b.from.x, b.go.x, w);
              y = mix2(b.from.y, b.go.y, w);
              z = zAt(x, y);
              const m = clamp2(Math.min(w, 1 - w) * 10, 0, 1);
              let d = (head - b.from.yaw) % 6.283;
              if (d > Math.PI) d -= 6.283;
              if (d < -Math.PI) d += 6.283;
              yaw = w < 0.5 ? b.from.yaw + d * clamp2(w * 10, 0, 1) : head;
              sway = Math.sin(t * 15 + b.i) * 0.06 * m;
              if (S.t > GROW - 0.1) {
                b.x = b.go.x;
                b.y = b.go.y;
                b.z = z;
                b.yaw = yaw;
              }
            }
          }
          if (rv > 0) {
            const k = ease2(clamp2(rv * 1.6 - b.i % 7 * 0.09, 0, 1));
            open = k;
            z += k * (0.75 + 0.18 * Math.sin(t * 5 + b.i));
            y += k * 0.12 * Math.sin(t * 3.4 + b.i * 2);
            size *= 1 + 0.22 * k;
            yaw += Math.sin(t * 4 + b.i) * 0.15 * k;
          }
          bugs.put(b.i, { x, y, z, yaw: yaw + sway, size, open, beat: Math.sin(t * 60 + b.i) });
        }
        if (B.prey) {
          bird.prey.getWorldPosition(v1).sub(g);
          bugs.color(N, B.prey.c);
          bugs.put(N, { x: v1.x, y: v1.y, z: v1.z, yaw: 1.5, size: 0.8 * (B.home ? clamp2(1.6 - B.t * 1.6, 0, 1) : 1) });
        }
        bugs.done();
        if (S.phase === "grow") {
          const k = TALK.findLast((a) => S.t >= a[0])[1];
          if (k !== S.talk) {
            S.talk = k;
            refresh();
          }
          if (S.t > GROW) grown();
        }
        if (S.phase === "fast") year(f, t);
        if (S.phase === "reveal") {
          if (rv > 0.1 && !S.up) {
            S.up = true;
            sound.hiss(0.05, 1500);
            [0, 3, 7, 10].forEach((n, i) => setTimeout(() => sound.note(440 * 2 ** (n / 12), 0.06, 0.5), i * 90));
            refresh();
          }
          if (S.t > 7.4) {
            sound.hiss(0, 900);
            S.up = false;
            finish();
          }
        }
        const q = best();
        if (q) {
          items.beetle.home.set(g.x + q.x, q.y - 0.45, g.z + q.z + 0.1);
        }
        if (B.job || air) look.copy(bird.group.position);
        else if (S.phase === "reveal" || S.phase === "grow") look.set(g.x, 4, 2);
        else look.copy(stage.camera.position);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : rv * 0.6, look, quiet: S.auto || S.phase === "grow" || S.phase === "fast" || S.phase === "reveal" };
      },
      hint() {
        if (S.phase === "done") return res.say;
        if (S.phase === "guess") return `${LEFT} beetles are left to have babies. Will the next ones be easier or harder to find?`;
        if (S.phase === "grow") return S.talk || TALK[0][1];
        if (S.phase === "fast") return S.blind && !S.years ? "That was only luck. Now the bird opens its eyes!" : "Now time runs faster. The bird hunts again and again…";
        if (S.phase === "reveal") return S.up ? "Here they are!" : "How many beetles can you find now?";
        if (S.auto) return S.blind ? "It catches without looking…" : "The bird takes the ones it sees first…";
        if (S.blind && !S.caught) return `Now the bird’s eyes are closed. Press ${MEAL} times.`;
        if (S.moved && S.hunt === 1 && !S.caught) return P2.some((b) => b.fly) ? "Look! Beetles from other bushes are flying in." : `The old beetles stand out now. Catch ${MEAL} beetles.`;
        if (S.hunt > 1 && !S.caught) return `The bird is hungry again. Catch ${MEAL} beetles.`;
        return S.caught ? `Catch ${MEAL - S.caught} more.` : `You are the hungry bird. Press ${MEAL} beetles.`;
      },
      buttons: () => S.phase === "done" ? [{ label: "Play again", go: () => begin({ home: "green" }) }, { label: "Show the result", main: true, go: () => ui.ending.reopen() }] : S.phase === "guess" ? [{ label: "Easier", go: bet(0) }, { label: "The same", go: bet(1) }, { label: "Harder", go: bet(2) }] : S.phase === "hunt" && !S.auto && (S.hunt > 1 || S.blind || S.moved || runs.length) && !(S.moved && !S.caught && S.hunt === 1) ? [{ label: "Let the bird hunt", go: () => {
        S.auto = true;
        S.wait = 0;
        refresh();
      } }] : S.phase === "hunt" && S.moved && !S.caught && S.hunt === 1 ? [{ label: "New beetles in all colours", go: () => begin() }] : [],
      step: () => S.phase === "done" ? null : [S.phase === "reveal" || S.phase === "fast" ? 5 : S.phase === "guess" ? 2 : S.phase === "grow" ? S.hunt === 1 ? 2 : S.hunt + 1 : S.hunt === 1 ? 1 : S.hunt + 1, 5],
      restart: () => S.phase === "hunt" && (S.caught || S.gen > 1) && !S.auto && !B.job && !queue.length ? () => begin({ home: "green" }) : null,
      finish() {
        if (S.phase !== "done" || !res) return null;
        const L = ASK[res.kind], nx = HOMES[(HOMES.indexOf(S.home) + 1) % 3];
        return {
          id: res.id,
          n: res.b,
          big: `${res.a}% → ${res.b}%`,
          unit: "beetles",
          label: "of the beetles match the bush",
          say: res.say,
          bars: [{ name: "At the start", v: res.a, text: `${res.a}%`, fill: grad(first) }, { name: S.blind ? "Three hunts with closed eyes" : "After three hunts", v: res.m, text: `${res.m}%`, fill: grad(res.third) }, { name: `Generation ${res.n}`, v: res.b, text: `${res.b}%`, main: true, fill: grad(res.last) }],
          ask: L[(res.id - 1) % L.length],
          learned: LEARNED,
          next: [{ title: TURN[nx], blurb: "Can green beetles become red ones?".replace("green", S.home).replace("red", nx), thumb: "assets/bugs-red.jpg", go: () => begin({ keep: true, home: nx }) }, S.blind ? { title: "Open the bird’s eyes", blurb: "Hunt again and look closely", thumb: "assets/bugs.jpg", go: () => begin() } : { title: "Close the bird’s eyes", blurb: "It catches by chance. Will the beetles still match the bush?", thumb: "assets/bugs-blind.jpg", go: () => begin({ blind: true }) }, { title: "How does it work?", blurb: "Parents, genes and babies, step by step", thumb: "assets/bugs-genes.jpg", go: () => ui.film() }]
        };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(-3, 5, 1, 50);
      },
      stats: () => {
        const L = alive().filter((b) => !b.kid);
        return [[`${Math.round(match(L, S.home) * 100)}%`, "match the bush"], [`${S.caught} of ${MEAL}`, "caught"], [String(S.gen), "generation"]];
      },
      chart: {
        empty: "Every group of beetles is listed here after three hunts.",
        count: () => runs.length,
        canUndo: () => !!cleared,
        clear() {
          if (cleared) {
            runs = cleared;
            cleared = null;
          } else {
            cleared = runs;
            runs = [];
          }
          store.set("bugs", runs);
        },
        html() {
          const g = runs.filter((r) => +r.g >= 0), C = { green: "#5fae3c", red: "#d6502f", purple: "#9a5cb0" };
          return [...runs].reverse().map((r) => `<li><div class="t"><span>${BUSH[r.h] || BUSH.green}${r.b ? ", eyes closed" : ""}</span><b>${+r.s * 5}% → ${+r.e * 5}%</b></div><div class="bar"><i style="width:${+r.e * 5}%;background:${C[r.h] || C.green}"></i><u style="left:${+r.s * 5}%" title="At the start"></u></div></li>`).join("") + (g.length ? `<li><div class="t"><span>Right guesses</span><b>${g.filter((r) => +r.g).length} / ${g.length}</b></div></li>` : "");
        }
      },
      debug: { S, B, begin, order, best, get P() {
        return P2;
      }, alive, bush, seed(s) {
        R = seeded2(s);
      } }
    };
    function lay() {
      const p = bush.group.position;
      young.move?.(p);
    }
    return lab;
  }
};
export {
  bugs_lab_default as default
};
