// app/labs/heart-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";

// app/core/heart.js
import * as T from "three";
import { V, clamp, mix, ease, damp } from "../core/util.js";
import { paint, mesh, box, print, write, turned } from "../core/kit.js";
import { tag } from "../core/squares.js";
var RED = "#e0242f";
var c1 = new T.Color();
var c2 = new T.Color();
var M4 = new T.Matrix4();
var Q = new T.Quaternion();
var E = new T.Euler();
var P = V();
var S3 = V();
var smooth = (pts, n = 90) => new T.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], 0)), true, "catmullrom", 0.5).getPoints(n).slice(0, -1).map((p) => new T.Vector2(p.x, p.y));
var OUT = [[-1.55, 1.32], [-2.02, 0.75], [-1.9, 0], [-1.55, -0.85], [-0.8, -1.75], [0.45, -2.45], [1.1, -2.35], [1.85, -1.35], [2.08, -0.2], [1.85, 0.75], [1.45, 1.35], [0.8, 1.5], [0.1, 1.3], [-0.75, 1.45]];
var RIGHT = [[-1.2, 1.08], [-0.76, 0.9], [-0.66, 0.5], [-0.7, 0.16], [-0.4, -0.1], [-0.08, -0.55], [0.12, -1.15], [0.16, -1.62], [-0.2, -1.52], [-0.75, -1.08], [-1.2, -0.5], [-1.34, -0.12], [-1.22, 0.16], [-1.6, 0.42], [-1.62, 0.85]];
var LEFT = [[1.02, 1.15], [1.44, 0.98], [1.54, 0.62], [1.3, 0.3], [1.42, -0.12], [1.42, -0.75], [1.2, -1.35], [0.94, -1.72], [0.72, -1.35], [0.56, -0.7], [0.54, -0.12], [0.74, 0.3], [0.5, 0.6], [0.56, 0.98]];
var pull = (x, y, cx, cy, rx, ry, k) => {
  const dx = x - cx, dy = y - cy, d = (dx / rx) ** 2 + (dy / ry) ** 2, w = Math.exp(-(d ** 1.5) * 0.55) * k;
  return [-dx * w, -dy * w];
};
var add = (...a) => a.reduce((s, q) => [s[0] + q[0], s[1] + q[1]], [0, 0]);
var moveV = (x, y) => add(pull(x, y, -0.5, -0.75, 0.85, 1, 0.34), pull(x, y, 0.98, -0.7, 0.6, 1.05, 0.4));
var moveA = (x, y) => add(pull(x, y, -1.15, 0.65, 0.6, 0.55, 0.26), pull(x, y, 1.02, 0.75, 0.6, 0.5, 0.26));
var road = (s) => [
  [0, -3.28, 0.5, 0.24, 4],
  [-1.5, -3.26, 0.5, 0.2, 0],
  [-2.55, -2.95, 0.45, 0.07, 0.3],
  [-2.98, -2.1, 0.45, 0.07, 0.5],
  [-2.98, -0.8, 0.45, 0.07, 0.6],
  [-2.7, 0.25, 0.5, 0.07, 0.7],
  [-2.1, 0.68, 0.7, 0.08, 0.85],
  [-1.2, 0.68, 0.86, 0.26, 1],
  [-0.97, 0.14, 0.86, 0.1, 1],
  [-0.85, -0.45, 0.86, 0.22, 1],
  [-0.35, -1.1, 0.86, 0.2, 1.5],
  [-0.16, -0.5, 0.9, 0.08, 2],
  [-0.05, 0.3, 1.12, 0.07, 2],
  [0.02, 1.2, 1.1, 0.07, 2.2],
  ...s < 0 ? [[-0.55, 1.95, 0.9, 0.07, 2.6], [-1.6, 2.6, 0.6, 0.07, 3.2], [-2.45, 3.15, 0.55, 0.34, 4], [-2.5, 2.5, 0.5, 0.22, 0], [-1.5, 1.86, 0.3, 0.06, 0.4], [-0.5, 1.72, 0.3, 0.06, 0.6], [0.45, 1.45, 0.4, 0.06, 0.85]] : [[0.6, 1.95, 0.9, 0.07, 2.6], [1.6, 2.65, 0.6, 0.07, 3.2], [2.45, 3.2, 0.55, 0.34, 4], [2.6, 2.5, 0.5, 0.22, 0], [2.1, 1.75, 0.3, 0.06, 0.5], [1.6, 1.2, 0.4, 0.06, 0.85]],
  [1.02, 0.8, 0.86, 0.22, 1],
  [1.02, 0.28, 0.86, 0.1, 1],
  [1.06, -0.4, 0.86, 0.18, 1],
  [0.96, -1.1, 0.86, 0.15, 1.5],
  [0.72, -0.35, 0.9, 0.07, 2],
  [0.55, 0.5, 1.06, 0.07, 2],
  [0.55, 1.5, 1, 0.07, 2.2],
  [0.95, 2.12, 0.9, 0.07, 2.4],
  [1.75, 2, 0.95, 0.07, 2.6],
  [2.6, 1.25, 0.75, 0.07, 2.8],
  [2.98, 0.1, 0.5, 0.07, 3],
  [2.98, -1.6, 0.45, 0.07, 3.3],
  [2.62, -2.85, 0.45, 0.07, 3.7],
  [1.6, -3.26, 0.5, 0.2, 4]
];
var PARTS = [["Right atrium", -1.15, 0.65, "It collects the blood that comes back from the body."], ["Right ventricle", -0.55, -0.75, "It pumps the blood to the lungs."], ["Left atrium", 1.02, 0.78, "It collects the blood that comes from the lungs."], ["Left ventricle", 1, -0.7, "It pumps the blood to the whole body, so its wall is the thickest."], ["Lungs", -2.45, 2.95, "Here the blood picks up oxygen from the air."], ["Lungs", 2.45, 2.95, "Here the blood picks up oxygen from the air."], ["Body", 0, -3.28, "Muscles, brain and skin take the oxygen out of the blood."], ["Main artery", 2.95, -0.6, "It is called the aorta. It takes blood to the whole body."], ["Big vein", -2.95, -1, "It brings the used blood back to the heart."], ["Lung artery", 0, 1.6, "It takes the used blood to the lungs."], ["Valve", -0.97, 0.14, "A door that opens one way. When it shuts, you hear “lub”."], ["Valve", 1.02, 0.28, "A door that opens one way. When it shuts, you hear “lub”."]];
function makeHeart({ cells = 150, board = true } = {}) {
  const group = new T.Group(), body = new T.Group();
  group.add(body);
  const mats = [], dye = (c, o) => {
    const m = paint(c, o);
    m.userData.c = new T.Color(c);
    mats.push(m);
    return m;
  };
  if (board) {
    mesh(box(7.5, 8.1, 0.22, 0.16), paint("#a86f3d", { roughness: 0.5, clearcoat: 0.25 }), 0, 0, -0.3, group);
    mesh(box(7.14, 7.74, 0.1, 0.08), paint("#14222b", { roughness: 0.85 }), 0, 0, -0.2, group);
  }
  const morph = (g, m) => {
    const p = g.attributes.position, n = p.count, mv = new Float32Array(n * 3), ma = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), y = p.getY(i), v = moveV(x, y), a = moveA(x, y);
      mv.set([v[0], v[1], 0], i * 3);
      ma.set([a[0], a[1], 0], i * 3);
    }
    g.morphTargetsRelative = true;
    g.morphAttributes.position = [new T.BufferAttribute(mv, 3), new T.BufferAttribute(ma, 3)];
    const o = new T.Mesh(g, m);
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    o.updateMorphTargets();
    body.add(o);
    return o;
  };
  const wall = new T.Shape(smooth(OUT));
  wall.holes.push(new T.Path(smooth(RIGHT).reverse()), new T.Path(smooth(LEFT).reverse()));
  const muscle = morph(new T.ExtrudeGeometry(wall, { depth: 0.72, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.09, bevelSegments: 4, curveSegments: 4 }), dye("#e8707c", { roughness: 0.42, clearcoat: 0.35 })), fill = (pts, c) => morph(new T.ExtrudeGeometry(new T.Shape(smooth(pts)), { depth: 0.42, bevelEnabled: false }).translate(0, 0, 0.02), dye(c, { roughness: 0.35, clearcoat: 0.3 })), pool = [fill(RIGHT, "#2148a8"), fill(LEFT, "#b3131f")], soft = [muscle, ...pool];
  const ways = [-1, 1].map((s) => {
    const R = road(s), c = new T.CatmullRomCurve3(R.map((p) => V(p[0], p[1], p[2])), true, "catmullrom", 0.5);
    return { R, c };
  }), tube = (s, a, b, r, m, dz = -0.2) => {
    const pts = ways[s < 0 ? 0 : 1].R.slice(a, b + 1).map((p) => V(p[0], p[1], p[2] + dz)), g = new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, "catmullrom", 0.5), 40, r, 14);
    const o = mesh(g, m, 0, 0, 0, body);
    return o;
  };
  const blue = dye("#3b6ae0", { roughness: 0.35, clearcoat: 0.4 }), red = dye("#e23a42", { roughness: 0.35, clearcoat: 0.4 }), n1 = ways[0].R.length, n2 = ways[1].R.length;
  tube(1, 1, 7, 0.2, blue);
  tube(1, 11, 15, 0.19, blue);
  tube(-1, 13, 15, 0.17, blue);
  tube(-1, 17, 21, 0.13, red, -0.12);
  tube(1, 17, 20, 0.13, red, -0.12);
  tube(1, n2 - 10, n2 - 1, 0.2, red);
  const lungs = [-1, 1].map((s) => {
    const g = new T.Group();
    g.position.set(s * 2.45, 2.95, 0.1);
    body.add(g);
    const m = dye("#f3a3b4", { roughness: 0.6 });
    for (const [x, y, r] of [[0, 0.22, 0.62], [0.12 * s, -0.28, 0.72], [-0.22 * s, -0.02, 0.55], [0.2 * s, 0.05, 0.62]]) {
      const b = mesh(new T.SphereGeometry(r, 26, 18), m, x, y, 0, g);
      b.scale.z = 0.42;
    }
    return g;
  });
  const muscles = mesh(box(5, 0.78, 0.5, 0.24), dye("#d98a6c", { roughness: 0.6 }), 0, -3.28, 0.1, body);
  for (let i = 0; i < 9; i++) mesh(box(0.05, 0.62, 0.03, 0.01), dye("#b96a50", { roughness: 0.7 }), -2 + i * 0.5, -3.28, 0.355, body);
  const white = dye("#fff4dc", { roughness: 0.4, clearcoat: 0.3 }), flap = (x, y, len, side, z = 0.62) => {
    const h = new T.Group();
    h.position.set(x, y, z);
    body.add(h);
    const m = mesh(box(len, 0.075, 0.34, 0.03), white, side * len / 2, 0, 0, h);
    m.castShadow = false;
    h.userData = { side, x, y };
    return h;
  }, inlet = [flap(-1.27, 0.16, 0.31, 1), flap(-0.66, 0.16, 0.31, -1), flap(0.71, 0.3, 0.32, 1), flap(1.33, 0.3, 0.32, -1)], outlet = [flap(-0.31, -0.02, 0.2, 1, 1.12), flap(0.13, -0.02, 0.2, -1, 1.12), flap(0.44, 0.14, 0.19, 1, 1.12), flap(0.84, 0.14, 0.19, -1, 1.12)];
  const N = 420, table = ways.map(({ R, c }) => {
    const L = [0];
    let q = c.getPoint(0), k = R.length, pos = [], w = [], g = [], len = 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = c.getPoint(u % 1), f = u % 1 * k, a = Math.floor(f) % k, b = (a + 1) % k, t = f - Math.floor(f);
      len += p.distanceTo(q);
      q = p;
      L[i] = len;
      pos.push(p);
      w.push(mix(R[a][3], R[b][3], t));
      g.push(R[a][4] === 4 && R[b][4] === 0 ? 4 : mix(R[a][4], R[b][4], t));
    }
    const find = (f) => {
      let i = 0;
      const want = f / k * N;
      return L[Math.min(N, Math.round(want))] / len;
    };
    return { L, len, pos, w, g, doors: [find(8), find(11.6), find(k - 13), find(k - 9.4)], lung: find(16.6), mid: find(k - 0.4), k };
  });
  const rnd = (i) => {
    const x = Math.sin(i * 127.1 + 3.7) * 43758.5453;
    return x - Math.floor(x);
  }, disc = new T.TorusGeometry(0.062, 0.042, 8, 14);
  disc.scale(1, 1, 0.8);
  const cell = new T.InstancedMesh(disc, new T.MeshPhysicalMaterial({ color: "#fff", roughness: 0.35, clearcoat: 0.4 }), cells);
  cell.frustumCulled = false;
  cell.castShadow = false;
  cell.userData.fit = false;
  body.add(cell);
  const list = Array.from({ length: cells }, (_, i) => ({ way: i % 2, s: 0, u: (i + 0.5) / cells, a: rnd(i) * 6.283, r: Math.sqrt(rnd(i + 500)), spin: rnd(i + 900) * 6 }));
  for (let i = 0; i < cells; i++) cell.setColorAt(i, c1.set(RED));
  const LAP = 12, H = {
    group,
    body,
    list,
    table,
    at: 0.7,
    light: 1,
    beats: 0,
    squeeze: 0,
    lit: null,
    focus(name) {
      H.lit = name;
    },
    // the explanation shows one half brighter
    part(x, y) {
      let b = null, d0 = 1.15;
      for (const p of PARTS) {
        const d = Math.hypot(p[1] - x, p[2] - y) * (p[0] === "Valve" ? 2.4 : 1);
        if (d < d0) {
          d0 = d;
          b = p;
        }
      }
      return b;
    },
    tick(dt, rate, t, slow = 1) {
      const beat = 60 / Math.max(10, rate), sys = clamp(0.3 + 9e-4 * rate, 0.3, 0.48), A0 = 0, A1 = 0.13, S0 = 0.14, S1 = S0 + sys;
      let ev = null;
      const was = H.at, step = rate ? Math.min(0.12, dt / beat * slow) : 0;
      H.at += step;
      if (was < S0 && H.at >= S0) {
        ev = "lub";
        H.beats++;
      }
      if (was < S1 && H.at >= S1) ev = "dub";
      if (H.at >= 1) H.at -= 1;
      const p = H.at;
      const bump = (x, a2, b) => x < a2 || x > b ? 0 : Math.sin((x - a2) / (b - a2) * Math.PI), v = p < S0 ? 0 : p < S1 ? ease(clamp((p - S0) / (sys * 0.55), 0, 1)) : 1 - ease(clamp((p - S1) / 0.16, 0, 1)), a = bump(p, A0, A1 + 0.06), on = rate ? 1 : 0;
      H.squeeze = v;
      for (const m of soft) {
        m.morphTargetInfluences[0] = v * on;
        m.morphTargetInfluences[1] = a * on;
      }
      const inOpen = p > S1 + 0.02 || p < S0 ? 1 : 0, outOpen = p > S0 + 0.02 && p < S1 ? 1 : 0;
      H.i = (H.i ?? 1) + (inOpen - (H.i ?? 1)) * damp(34, dt * slow);
      H.o = (H.o ?? 0) + (outOpen - (H.o ?? 0)) * damp(34, dt * slow);
      for (const h of inlet) {
        const d = add(moveV(h.userData.x, h.userData.y).map((q) => q * v * on), moveA(h.userData.x, h.userData.y).map((q) => q * a * on));
        h.position.x = h.userData.x + d[0];
        h.position.y = h.userData.y + d[1];
        h.rotation.z = -h.userData.side * mix(0.12, 1.25, H.i);
      }
      for (const h of outlet) h.rotation.z = h.userData.side * mix(-0.15, 1.2, H.o);
      const br = 1 + 0.05 * Math.sin(t * (rate > 45 ? 2.6 : 1.5));
      for (const l of lungs) l.scale.set(br, br, br);
      const dia = 1 - sys, I1 = p < S0 ? p / dia : p < S1 ? S0 / dia : (S0 + p - S1) / dia, I2 = p < S0 ? 0 : p < S1 ? (1 - Math.cos((p - S0) / sys * Math.PI)) / 2 : 1, D = [0, I1 - p, I2 - p, (I2 - p) * 0.4, 0];
      list.forEach((q, i) => {
        q.u += step / LAP;
        if (q.u >= 1) {
          q.u -= 1;
          q.way = 1 - q.way;
        }
        const W = table[q.way], along = (g0) => {
          let x2 = q.u;
          for (let n = 0; n < 6; n++) {
            let g = W.g[idx(W, x2)];
            if (g0 === 1 ? g > 1 : g < 2 && g > 0.999) g = g0;
            const gi = Math.min(3, Math.floor(g));
            x2 = (q.u + mix(D[gi], D[gi + 1], g - gi) / LAP + 1) % 1;
          }
          return x2;
        };
        let x = null;
        for (const [din, dout] of [[W.doors[0], W.doors[1]], [W.doors[2], W.doors[3]]]) {
          const a2 = q.u + D[1] / LAP - din, b = dout - q.u - D[2] / LAP;
          if (a2 >= 0 && b >= 0) x = din + (dout - din) * a2 / (a2 + b || 1);
          else if (a2 < 0 && q.u > din - 0.1 && b > 0) x = Math.min(along(1), din);
          else if (b < 0 && q.u < dout + 0.1 && a2 > 0) x = Math.max(along(2), dout);
        }
        q.s = x ?? along(q.u < W.doors[0] || q.u > W.doors[1] + 0.1 && q.u < W.doors[2] ? 1 : 2);
      });
      list.forEach((q, i) => {
        const j = idx(table[q.way], q.s), X = table[q.way].pos[j], w = table[q.way].w[j], an = q.a + t * 0.25, x0 = X.x + Math.cos(an) * w * q.r, y0 = X.y + Math.sin(an) * w * q.r;
        let dx = 0, dy = 0;
        if (X.z > 0.8 && X.z < 0.95) {
          const d = add(moveV(x0, y0).map((z) => z * v * on), moveA(x0, y0).map((z) => z * a * on));
          dx = d[0];
          dy = d[1];
        }
        M4.compose(P.set(x0 + dx, y0 + dy, X.z + 0.1 + 0.04 * Math.sin(q.a * 3)), Q.setFromEuler(E.set(0.5 * Math.sin(t + q.spin), 0.5 * Math.cos(t * 0.8 + q.spin), 0)), S3.setScalar(1));
        cell.setMatrixAt(i, M4);
        const lung = table[q.way].lung, f = clamp((q.s - lung + 0.03) / 0.06, 0, 1), back = clamp((q.s - 0.97) / 0.03, 0, 1) + clamp((0.045 - q.s) / 0.045, 0, 1) * 0.5, ox = clamp(f - back, 0, 1);
        c1.set("#5f93ff").lerp(c2.set("#ff5a5a"), ox);
        cell.setColorAt(i, c1.multiplyScalar((0.15 + 0.85 * H.light) * (H.lit === "right" && q.s > lung + 0.02 || H.lit === "left" && q.s < lung - 0.02 ? 0.25 : 1)));
      });
      cell.instanceMatrix.needsUpdate = cell.instanceColor.needsUpdate = true;
      for (const m of mats) m.color.copy(m.userData.c).multiplyScalar(0.14 + 0.86 * H.light);
      if (H.lit) {
        const dim = (m) => m.color.multiplyScalar(0.3);
        if (H.lit === "right") {
          dim(red);
          dim(pool[1].material);
        }
        if (H.lit === "left") {
          dim(blue);
          dim(pool[0].material);
        }
        if (H.lit === "lungs") {
          dim(muscle.material);
          dim(pool[0].material);
          dim(pool[1].material);
          dim(muscles.material);
        }
        if (H.lit === "body") {
          dim(muscle.material);
          lungs.forEach((l) => 0);
          dim(lungs[0].children[0].material);
          dim(lungs[1].children[0].material);
        }
      }
      return ev;
    }
  };
  const idx = (W, s) => {
    const want = s * W.len;
    let a = 0, b = N;
    while (a < b) {
      const m = a + b >> 1;
      if (W.L[m] < want) a = m + 1;
      else b = m;
    }
    return a;
  };
  return H;
}
function makeSteth() {
  const g = new T.Group(), steel = paint("#d5dade", { metalness: 1, roughness: 0.22 }), black = paint("#232a30", { roughness: 0.4, clearcoat: 0.5 }), d = new T.Group();
  d.position.y = 0.55;
  g.add(d);
  mesh(new T.CylinderGeometry(0.5, 0.5, 0.14, 44).rotateX(Math.PI / 2), steel, 0, 0, 0, d);
  mesh(new T.CylinderGeometry(0.42, 0.42, 0.16, 44).rotateX(Math.PI / 2), paint("#eef2f4", { roughness: 0.4 }), 0, 0, 0.01, d);
  mesh(new T.TorusGeometry(0.47, 0.05, 12, 44), black, 0, 0, 0.07, d);
  mesh(new T.CylinderGeometry(0.14, 0.2, 0.3, 24).rotateX(Math.PI / 2), steel, 0, 0, 0.2, d);
  mesh(new T.TorusGeometry(0.36, 0.1, 14, 34), paint("#d8232f", { roughness: 0.3, clearcoat: 0.8 }), 0, 0, 0.1, d).scale.z = 0.7;
  g.userData = { mouth: 1.1, hit: [0.75, 1.3], disc: d };
  return g;
}
function makeCable(parent) {
  const m = new T.Mesh(new T.BufferGeometry(), paint("#232a30", { roughness: 0.45, clearcoat: 0.5 }));
  m.castShadow = true;
  m.frustumCulled = false;
  m.userData.fit = false;
  parent.add(m);
  let key = "";
  return { between(a, b, sag = 0.1) {
    const id = [a.x, a.y, a.z, b.x, b.y, b.z].map((v) => v.toFixed(2)).join();
    if (id === key) return;
    key = id;
    const d = a.distanceTo(b), y = Math.max(0.09, Math.min(a.y, b.y) - 0.4 - sag), c = new T.CatmullRomCurve3([a.clone(), V(mix(a.x, b.x, 0.12), mix(a.y, y, 0.75), a.z + 0.25), V(mix(a.x, b.x, 0.5), y, mix(a.z, b.z, 0.5) + 0.5), V(mix(a.x, b.x, 0.85), mix(b.y, y, 0.6), b.z + 0.45), b.clone().add(V(0, 0, 0.3)), b.clone()]);
    m.geometry.dispose();
    m.geometry = new T.TubeGeometry(c, 36, 0.07, 8);
  } };
}
function makeBall() {
  const g = new T.Group(), b = new T.Group();
  g.add(b);
  const m = mesh(new T.SphereGeometry(1, 44, 32), paint("#ffb01f", { roughness: 0.35, clearcoat: 0.7 }), 0, 1, 0, b);
  for (const y of [-0.45, 0, 0.45]) {
    const r = Math.sqrt(1 - y * y);
    const t = mesh(new T.TorusGeometry(r, 0.035, 10, 60).rotateX(Math.PI / 2), paint("#ff7a1a", { roughness: 0.4, clearcoat: 0.6 }), 0, 1 + y, 0, b);
    t.castShadow = false;
  }
  g.userData.press = (k) => b.scale.set(1.32 * (1 + k * 0.2), 1 - k * 0.32, 1.2 * (1 + k * 0.2));
  g.userData.press(0);
  return g;
}
function makeMouse() {
  const g = new T.Group(), fur = paint("#b9a08c", { roughness: 0.75 }), pale = paint("#f4e3d3", { roughness: 0.8 }), pink = paint("#f2a0a8", { roughness: 0.6 }), dark = paint("#1c1a1a", { roughness: 0.3 });
  const b = mesh(new T.SphereGeometry(0.46, 32, 24), fur, 0, 0.46, 0, g);
  b.scale.set(0.92, 1, 0.95);
  const t = mesh(new T.SphereGeometry(0.38, 28, 20), pale, 0, 0.42, 0.14, g);
  t.scale.set(0.85, 0.95, 0.9);
  const h = new T.Group();
  h.position.set(0, 1, 0.1);
  g.add(h);
  const k = mesh(new T.SphereGeometry(0.33, 30, 22), fur, 0, 0, 0, h);
  k.scale.set(1, 0.92, 1.1);
  mesh(new T.SphereGeometry(0.17, 20, 16), pale, 0, -0.07, 0.27, h).scale.z = 1.1;
  mesh(new T.SphereGeometry(0.05, 14, 10), pink, 0, -0.03, 0.46, h);
  for (const s of [-1, 1]) {
    const e = mesh(new T.SphereGeometry(0.24, 26, 18), fur, s * 0.28, 0.27, -0.05, h);
    e.scale.z = 0.3;
    const i = mesh(new T.SphereGeometry(0.17, 22, 16), pink, s * 0.28, 0.27, 0, h);
    i.scale.z = 0.3;
    mesh(new T.SphereGeometry(0.05, 16, 12), dark, s * 0.13, 0.05, 0.3, h);
    mesh(new T.SphereGeometry(0.09, 14, 10), pink, s * 0.2, 0.06, 0.34, g).scale.set(1, 0.6, 1.5);
    mesh(new T.SphereGeometry(0.075, 14, 10), pink, s * 0.24, 0.52, 0.38, g);
    for (const q of [-0.1, 0.05]) {
      const w = mesh(new T.CylinderGeometry(6e-3, 4e-3, 0.34, 4), dark, s * 0.24, -0.06 + q * 0.4, 0.36, h);
      w.rotation.z = Math.PI / 2 + q * s;
      w.castShadow = false;
    }
  }
  const tail = new T.CatmullRomCurve3([V(0, 0.15, -0.35), V(0.5, 0.06, -0.4), V(0.85, 0.06, 0), V(0.75, 0.06, 0.4)]);
  mesh(new T.TubeGeometry(tail, 24, 0.035, 8), pink, 0, 0, 0, g);
  g.userData = { head: h, body: b };
  return g;
}
function makeMonitor() {
  const g = new T.Group();
  mesh(box(3.3, 3.9, 0.3, 0.16), paint("#2a3138", { roughness: 0.4, clearcoat: 0.5 }), 0, 3.2, 0, g);
  mesh(box(0.4, 1.3, 0.3, 0.08), paint("#c9ced2", { metalness: 1, roughness: 0.3 }), 0, 0.75, -0.05, g);
  mesh(turned([[0, 0], [1, 0, 0.05], [1, 0.14, 0.06], [0, 0.14]], 50), paint("#c9ced2", { metalness: 1, roughness: 0.3 }), 0, 0, 0, g);
  const face = mesh(new T.PlaneGeometry(3.02, 3.62), new T.MeshBasicMaterial({ toneMapped: false }), 0, 3.2, 0.16, g);
  face.castShadow = face.receiveShadow = false;
  const w = 420, h = 503, cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const tx = new T.CanvasTexture(cv), c = cv.getContext("2d");
  tx.colorSpace = T.SRGBColorSpace;
  tx.anisotropy = 4;
  face.material.map = tx;
  let last = -1, key = "";
  g.userData = { mouth: 5.2, hit: [1.6, 5.2], show(o, t) {
    if (t - last < 0.09 && t >= last) return;
    last = t;
    c.fillStyle = "#0e1a20";
    c.fillRect(0, 0, w, h);
    const heart = (x, y, s, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x, y + s * 0.9);
      c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.1, x, y - s * 0.35);
      c.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
      c.fill();
    };
    if (o.clock !== void 0) {
      c.lineWidth = 12;
      c.strokeStyle = "#ffffff30";
      c.beginPath();
      c.arc(74, 88, 44, 0, 7);
      c.stroke();
      c.strokeStyle = "#ffc93d";
      c.beginPath();
      c.arc(74, 88, 44, -Math.PI / 2, -Math.PI / 2 + 6.283 * o.clock);
      c.stroke();
    } else heart(74, 90, 34 + 11 * (o.pulse || 0), o.num === "–" ? "#50606a" : "#ff4a57");
    c.fillStyle = "#fff";
    c.textBaseline = "middle";
    c.textAlign = "right";
    c.font = `800 ${o.num.length > 2 ? 122 : 146}px Rubik,sans-serif`;
    c.fillText(o.num, w - 22, 98);
    const x0 = 26, y0 = h - 28, W = w - 46, H = 280;
    c.strokeStyle = "#ffffff22";
    c.lineWidth = 2;
    for (let i = 0; i <= 4; i++) {
      const y = y0 - H * i / 4;
      c.beginPath();
      c.moveTo(x0, y);
      c.lineTo(x0 + W, y);
      c.stroke();
    }
    const L = o.log || [];
    if (L.length > 1) {
      const T1 = Math.max(24, L.at(-1)[0]), X = (q) => x0 + q / T1 * W, Y = (q) => y0 - clamp(q / o.top, 0, 1) * H;
      c.fillStyle = "#ffb01f3a";
      for (let i = 1; i < L.length; i++) if (L[i][2]) c.fillRect(X(L[i - 1][0]), y0 - H, X(L[i][0]) - X(L[i - 1][0]) + 1, H);
      c.strokeStyle = "#ff5b66";
      c.lineWidth = 7;
      c.lineJoin = c.lineCap = "round";
      c.beginPath();
      L.forEach((q, i) => i ? c.lineTo(X(q[0]), Y(q[1])) : c.moveTo(X(q[0]), Y(q[1])));
      c.stroke();
    }
    tx.needsUpdate = true;
  } };
  return g;
}
function createHeartFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.9;
  s.add(stage.makeSky([0.16, 0.3, 0.32], 5));
  const sun = new T.DirectionalLight("#fff0dc", 2);
  sun.position.set(-4, 6, 10);
  s.add(sun);
  const H = makeHeart({ cells: 170, board: true });
  s.add(H.group);
  let mt = 0;
  const lit = [null, "right", "lungs", "left", null, null];
  const names = [["Right side", -1.15, -2.62, 1], ["Lungs", 0, 3.3, 2], ["Left side", 1.75, -2.62, 3], ["Body", 0, -3.28, 3]].map(([x, X, Y, k]) => {
    const q = tag({ size: 0.72, round: true, w: 420, h: 128, px: 74 }).set(x);
    q.position.set(X, Y, 1.6);
    s.add(q);
    q.userData.k = k;
    return q;
  });
  return {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    end: film2.end,
    camera: cam,
    tip: "Press a part to see its name.",
    things: () => [],
    pick(x, y, px) {
      let best = null, d0 = 70;
      for (const q of PARTS) {
        const [X, Y] = px(P.set(q[1], q[2], 0.8)), d = Math.hypot(X - x, Y - y) * (q[0] === "Valve" ? 1.6 : 1);
        if (d < d0) {
          d0 = d;
          best = { name: q[0], x: X, y: Y };
        }
      }
      return best;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt * 0.9;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const tall = cam.aspect < 0.85, D = 4.35 / Math.tan(Math.PI / 12) * Math.max(tall ? 1 : 1.17, (tall ? 0.98 : 0.9) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0.3, D);
      cam.lookAt(0, 0, 0);
      let k = 0;
      film2.at.forEach((a, i) => {
        if (mt >= a) k = i + 1;
      });
      H.focus(lit[k]);
      for (const q of names) q.visible = q.userData.k === k;
      H.tick(dt, k === 5 ? mix(34, 95, ease(clamp((mt - film2.at[4]) / 3, 0, 1))) : k === 4 ? 24 : 34, t);
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/heart-lab.js
import { sound } from "../core/sound.js";
var film = { create: createHeartFilm, at: [6, 13, 19, 26, 33], end: 40, captions: [[0, "The heart is a muscle with four rooms. It is really two pumps side by side."], [6, "The right side gets the used blood from the body and pumps it to the lungs."], [13, "In the lungs the blood picks up new oxygen from the air you breathe in."], [19, "The left side pumps this fresh blood to the whole body. That is hard work, so its wall is thicker."], [26, "Small doors, the valves, let the blood go only one way. When they shut, you hear lub and dub."], [33, "When you jump, your muscles need more oxygen. So the heart beats faster and sends more blood."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>The heart is a pump that never stops: it sends blood to the lungs for oxygen and then to the whole body, and it beats faster when the muscles need more.</p></div>
<div><h3>How the round works</h3><p>The class guesses whether an elephant’s heart beats faster or slower than a child’s. A pupil puts the stethoscope on the elephant’s chest, and the big model shows what happens inside. Everybody counts the beats for 15 seconds and multiplies by four. Then the pupils press the elephant to make it bounce 20 times and watch its heart speed up, and slow down again when it rests.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Your own pulse.</b> Choose it at the end of a round. Pupils count their own beats, sitting and after jumping, and the big heart beats like theirs.</li><li><b>The mouse.</b> Its heart is so fast that we show it ten times slower.</li><li><b>Press the parts.</b> Press any room, valve or blood vessel of the big heart to hear its name and its job.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Follow one blood cell with your finger. How many times does it pass the heart in one round?</li><li>Why is the wall of the left side thicker?</li><li>Why do you also breathe faster when you run?</li><li>We count for 15 seconds and multiply by four. What if we count for 30 seconds?</li></ul></div>
<div class="warn"><h3>If pupils measure their own pulse</h3><p>Two fingers on the wrist, below the thumb. Do not use the thumb, it has a pulse of its own. Jumping is voluntary: a pupil who is ill, has a heart problem or asthma, or feels dizzy sits down and counts for the class. Pulse numbers differ from child to child, so do not compare them as better or worse.</p></div>
<div><h3>Where it fits</h3><p>Grade 4: parts of an animal that work together (NGSS 4-LS1-1). Grades 6 to 8: the body is a system of parts that work together (MS-LS1-3). Counting the pulse before and after exercise is a classic school experiment, for example at <a href="https://bioedonline.org/lessons-and-more/lessons-by-topic/human-organism/heart-and-circulation/heart-rate-and-exercise/">BioEd Online</a> and <a href="https://www.vernier.com/experiment/msv-26_heart-rate-and-exercise">Vernier</a>. The way of the blood follows the <a href="https://www.nhlbi.nih.gov/health/heart/blood-flow">National Heart, Lung, and Blood Institute</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>The rooms squeeze in the right order, first the small ones, then the big ones. Each valve opens and shuts at the right moment, and blood cells pass a valve only while it is open. A calm standing elephant has about 30 beats a minute (<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10867636/">measured in China</a>), and about twice as many have been measured after exercise. A mouse has about 600. Simplified: the elephant’s heart rests after seconds instead of minutes, the upper big vein is left out, and one round of a blood cell takes twelve beats. Blood without oxygen is dark red, not blue. We paint it blue so that you can follow it, as all school books do. You see the heart as if its owner looked at you, so its right side is on your left. Real elephants cannot jump, so ours sits on a bouncy ball.</p></div>`;
var JUMPS = 20;
var WINDOW = 15;
var CHILD = 85;
var MOUSE = 600;
var LEARNED = ["The heart is a pump with two sides: one for the lungs, one for the body.", "When the muscles work, the heart beats faster to bring them more oxygen.", "Big animals have slow hearts, small animals have fast ones."];
var ASK = {
  elephant: [
    { q: "Why does the heart beat faster when the elephant bounces?", right: "Its muscles need more oxygen", wrong: ["Its blood gets too cold", "The heart is shaken by the jumps"], why: "Working muscles use up more oxygen. The blood brings it, so the heart has to pump more blood in a minute." },
    { q: "Which side of the heart has the thickest wall?", right: "The left side, it pumps to the whole body", wrong: ["The right side, it pumps to the lungs", "Both walls are the same"], why: "The lungs are close to the heart, but the body is big. To reach every part of it takes a strong push." },
    { q: "You count 20 beats in 15 seconds. How many is that in one minute?", right: "80", wrong: ["35", "300"], why: "One minute has four times 15 seconds. 4 times 20 is 80." }
  ],
  you: [{ q: "Why do you also breathe faster after jumping?", right: "To bring more oxygen into the blood", wrong: ["To cool the heart with air", "To make the heart slow down"], why: "The lungs bring oxygen into the blood and the heart carries it around. When muscles work, both have more to do." }],
  mouse: [{ q: "Why does a small animal have such a fast heart?", right: "Its small body loses heat quickly and needs more energy", wrong: ["Its heart is afraid", "Its blood is thinner"], why: "A small body cools down fast. To stay warm, every gram of a mouse needs much more energy and oxygen than a gram of an elephant." }]
};
var FASTER = ["Faster", "The same", "Slower"];
var heart_lab_default = {
  id: "heart",
  title: "Beating heart",
  blurb: "Listen to an elephant’s heart, then make it work.",
  topic: "Heart and blood",
  subject: "Biology",
  thumb: "assets/heart.jpg",
  mood: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { who: "elephant", phase: "guess", bet: null, rest: 32, rate: 32, effort: 0, jumps: 0, t: 0, count: 0, mine: 0, first: 0, after: 0, top: 0, on: 0, slow: false, joy: 0, auto: false, over: false, y: 0, vy: 0, squash: 0, buffer: false, log: [], clock: 0, tick: 0 };
    let runs = store.get("heart", []), cleared = null, res = null, count = 0, round = 0;
    if (!Array.isArray(runs)) runs = [];
    const heart = makeHeart(), steth = makeSteth(), worn = makeSteth(), cable = makeCable(group), ball = makeBall(), mouse = makeMouse(), monitor = makeMonitor(), party = createParty(group), port = V2(), end = V2(), chest = V2(), v1 = V2(), v2 = V2();
    group.add(heart.group, worn, ball, mouse, monitor);
    worn.visible = mouse.visible = false;
    let narrow = false, k = 1, SEAT = 1.5;
    const plain = (mouth, r, h) => {
      const g = new T2.Group();
      g.userData = { mouth, hit: [r, h] };
      return g;
    }, target = { x: 0, z: 0, top: 2, r: 1.7, ring: 0.8, place: true, bottom: () => 2, label: "Chest" }, listening = () => S.phase !== "guess" && S.phase !== "listen" && S.who !== "you" || S.who === "you" && ["enter1", "move", "enter2", "done"].includes(S.phase);
    const hands = createHands({ stage, elephant, group, rules: {
      depth: 2.4,
      say: (s) => ui.note(s, 4),
      targets: (i) => i.key === "steth" ? [target] : [],
      refuse: () => "",
      can: (i) => i.key === "steth" ? S.phase === "listen" : i.key === "jump" ? S.phase === "jump" && !S.auto : true,
      onDrop() {
        hear();
      },
      onTap(i, p) {
        if (i.key === "jump") hop();
        else if (i.key === "heart") {
          if (S.phase === "count") {
            S.mine++;
            S.tick = 1;
            sound.note(880, 0.05, 0.12);
          } else name(p);
        }
      },
      next(more) {
        if (S.phase === "listen") return { key: "steth", to: target };
        if (S.phase === "guess") return more ? { key: "heart", to: target, go: () => bet(null)() } : null;
        if (S.phase === "jump" && !S.auto) return { key: "jump", to: { x: target.x, z: target.z, top: 2 }, ...more ? { go: () => {
          S.auto = true;
          refresh();
        } } : {} };
        return null;
      }
    } }), items = hands.items;
    hands.add("steth", steth, { kind: "place", name: "Stethoscope", grip: 1.2 });
    hands.add("jump", plain(4.6, 1.7, 5), { kind: "tap", name: "Make me bounce!", quiet: true, grip: 4.4 });
    hands.add("heart", plain(6, 3.4, 7.6), { kind: "tap", name: "Heart", quiet: true });
    function name(p) {
      if (!p) {
        round = (round + 1) % PARTS.length;
        ui.note(`${PARTS[round][0]}. ${PARTS[round][3]}`, 7);
        return;
      }
      let b = null, d0 = 1e9;
      for (const q of PARTS) {
        v1.set(q[1], q[2], 0.8);
        heart.group.localToWorld(v1);
        const s = stage.toPixels(v1), d = Math.hypot(s[0] - p[0], s[1] - p[1]) * (q[0] === "Valve" ? 1.8 : 1);
        if (d < d0) {
          d0 = d;
          b = q;
        }
      }
      sound.pop(420, 0.06, 1.3);
      ui.note(`${b[0]}. ${b[3]}`, 7);
    }
    const go = (p) => {
      S.phase = p;
      S.t = 0;
      ui.note("");
      lay();
      refresh();
    }, bet = (k2) => () => {
      S.bet = k2;
      sound.pop(520, 0.08, 1.3);
      go("listen");
    };
    function hear() {
      items.steth.pos.copy(items.steth.home);
      worn.visible = true;
      heart.at = 0.7;
      heart.beats = 0;
      sound.note(330, 0.08, 0.9);
      setTimeout(() => sound.note(494, 0.08, 1), 140);
      S.log = [];
      S.clock = 0;
      S.rate = S.rest;
      go(S.who === "mouse" ? "mouse" : "beat");
    }
    function hop() {
      if (S.jumps >= JUMPS) return;
      if (S.y > 0.02 || S.vy > 0) {
        S.buffer = true;
        return;
      }
      S.vy = 6.4;
      S.jumps++;
      S.effort += (1 - S.effort) * 0.1;
      sound.pop(150 + S.jumps * 6, 0.12, 2.1);
      refresh();
    }
    function begin(who = "elephant") {
      Object.assign(S, { who, bet: null, rest: who === "mouse" ? MOUSE : who === "you" ? CHILD : [28, 32, 32, 36][Math.floor(Math.random() * 4)], effort: 0, jumps: 0, t: 0, count: 0, mine: 0, first: 0, after: 0, top: 0, slow: false, auto: false, log: [], clock: 0, y: 0, vy: 0, buffer: false });
      S.rate = S.rest;
      worn.visible = false;
      res = null;
      party.clear();
      sound.hiss(0, 900);
      go(who === "you" ? "start1" : "guess");
    }
    function finish() {
      S.phase = "done";
      S.joy = 3;
      const w = S.who, up = Math.round(S.top), hit = S.bet === null ? null : S.bet === (w === "mouse" ? 0 : 2), pre = hit === null ? "" : hit ? "You guessed it! " : "Surprise! ";
      const say = w === "mouse" ? pre + "Ten beats every second! Small animals have fast hearts." : w === "you" ? S.after > S.first ? "Your heart worked harder, because your muscles needed more oxygen." : "Your heart did not speed up this time. Did you jump enough, or wait too long before counting?" : pre + "The elephant’s heart is slow and huge. After bouncing it beats much faster.";
      res = { id: ++count, w, say, a: w === "you" ? S.first : S.rest, b: w === "you" ? S.after : up };
      runs = [...runs, { w, a: res.a, b: res.b, h: hit === null ? -1 : +hit }].slice(-40);
      cleared = null;
      store.set("heart", runs);
      party.burst(heart.group.position.x, 6, 1.6, 130, ["#ff5a5a", "#5f93ff", "#ffc93d", "#ffffff"]);
      [0, 4, 7, 12].forEach((n, i) => setTimeout(() => sound.note(523 * 2 ** (n / 12), 0.12, 1.1), i * 120));
      lay();
      refresh();
    }
    const beatsWord = (n) => `${n} beats in ${WINDOW} seconds.`, live = () => Math.round(S.rate), look = V2(0, 4, 0), WHO = { elephant: "Elephant", you: "Our pulse", mouse: "Mouse" };
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["steth", "jump", "heart"],
      extraKeys: [],
      keyName: (i) => ({ steth: "Put the stethoscope on the chest", jump: "Make the elephant bounce", heart: S.phase === "count" ? "I felt a beat" : "Name the next part of the heart" })[i.key],
      layout(n) {
        narrow = n;
        k = n ? 0.43 : 0.78;
        SEAT = n ? 0.84 : 1.62;
        elephant.group.scale.setScalar(k);
        elephant.place(...n ? [-2.3, 2.6, 0.12] : [-6.3, -0.9, 0.12]);
        elephant.brush.visible = false;
        const e = elephant.group.position;
        ball.position.set(e.x, 0, e.z - 0.1 * k);
        ball.scale.setScalar(n ? 0.52 : 1);
        heart.group.position.set(n ? 0 : 0.9, n ? 6.6 : 4.35, n ? -1.8 : -1.3);
        heart.group.scale.setScalar(n ? 1 : 0.96);
        monitor.position.set(6.95, 0, -0.9);
        monitor.rotation.y = -0.14;
        monitor.visible = !n;
        monitor.scale.setScalar(1.02);
        const m = n ? [1.7, 3, 0.72] : [-3.7, 1.7, 1.45];
        mouse.position.set(m[0], 0, m[1]);
        mouse.scale.setScalar(m[2]);
        mouse.rotation.y = n ? -0.2 : -0.1;
        elephant.group.position.y = SEAT;
        const g = heart.group.position, w = heart.group.scale.x;
        port.set(g.x - 3.5 * w, g.y - 3.6 * w, g.z + 0.1);
        S.spot = n ? [[2.2, 3.4], [2.9, 3.9]] : [[-2.6, 2.6], [-1.3, 2.7]];
        hands.layout({ steth: S.spot[+(S.who === "mouse")], jump: [e.x, e.z + 0.3, 0], heart: [g.x, g.z + 0.3, g.y - 3.9 * w] });
        {
          const it = items.heart, G = new T2.BoxGeometry(7.4 * w, 7.9 * w, 1);
          Object.assign(G.parameters, { radiusTop: 3.7 * w, height: 7.9 * w });
          it.hit.geometry = G;
          it.hit.position.y = 3.95 * w;
          it.hit.userData.fit = false;
        }
        items.jump.hit.scale.set(n ? 0.62 : 1, n ? 0.72 : 1.1, 0.5);
        items.jump.grip = n ? 2.5 : 5.2;
        steth.scale.setScalar(n ? 0.8 : 1);
        worn.scale.setScalar(n ? 0.62 : 0.82);
        lay(true);
      },
      leave() {
        elephant.brush.visible = true;
        elephant.group.scale.setScalar(1);
        elephant.group.position.y = 0;
        sound.hiss(0, 900);
        S.over = true;
      },
      frame: (n) => ({ tall: n ? 11.5 : 8.9, wide: n ? 8.3 : 18.6, lift: n ? 5.4 : 4.2, z: n ? 0 : -0.6, ph: n ? 0.15 : 0.11 }),
      tick(dt, t) {
        const f = Math.min(dt, 0.05);
        if (S.over) {
          S.over = false;
          begin();
        }
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        S.tick = Math.max(0, S.tick - f * 3);
        if (S.auto && S.phase === "jump" && S.y <= 1e-3 && S.vy <= 0 && (S.wait = (S.wait || 0) - f) < 0) {
          S.wait = 0.1;
          hop();
        }
        if (S.phase === "move" && S.y <= 1e-3 && S.vy <= 0 && (S.wait = (S.wait || 0) - f) < 0) {
          S.wait = 0.12;
          S.vy = 6.4;
        }
        if (S.vy || S.y > 0) {
          S.y += S.vy * f;
          S.vy -= 25 * f;
          if (S.y <= 0) {
            S.y = 0;
            S.vy = 0;
            S.squash = 1;
            S.air = 0;
            sound.pop(95, 0.1, 0.8);
            if (S.buffer && S.phase === "jump") {
              S.buffer = false;
              S.next = 0.07;
            }
          }
        }
        if (S.next > 0 && (S.next -= f) <= 0) hop();
        S.squash = Math.max(0, S.squash - f * 5);
        const sq = S.squash * Math.sin(S.squash * Math.PI) * 1.2, y = SEAT + S.y - sq * 0.22 * (narrow ? 0.6 : 1);
        elephant.group.position.y = y;
        ball.position.y = S.y;
        ball.userData.press(clamp2(sq - S.y * 0.15, -0.2, 1));
        if (S.who === "elephant") {
          const busy = S.phase === "jump";
          if (!busy || S.y <= 0 && !S.buffer) S.effort *= Math.exp(-f / (S.phase === "calm" ? 6.5 : 26));
          S.rate += (S.rest * (1 + 1.2 * S.effort) - S.rate) * damp2(0.9, f);
          S.top = Math.max(S.top, S.phase === "jump" || S.phase === "calm" ? S.rate : 0);
        }
        const L = listening();
        S.on += ((L ? 1 : 0) - S.on) * damp2(4, f);
        heart.light = 0.3 + 0.7 * S.on;
        const slow = S.who === "mouse" ? 0.1 : S.slow ? 0.3 : 1, shown = L ? S.rate : 0, ev = heart.tick(f, shown, t, slow);
        if (ev && S.on > 0.5) {
          const q = S.who === "mouse" ? 0.5 : 1;
          if (ev === "lub") {
            sound.pop(62, 0.34 * q, 0.8);
            if (S.phase === "count") {
              S.count++;
              refresh();
            }
            if (S.phase === "beat" && heart.beats >= 3 && S.ready) {
              S.ready = false;
              S.count = 0;
              S.mine = 0;
              go("count");
            }
          } else sound.pop(88, 0.24 * q, 0.85);
        }
        if (S.who === "mouse" && S.phase === "mouse" && S.t > 0.4) {
          S.buzz = (S.buzz || 0) - f;
          if (S.t < 3.2 && S.buzz <= 0) {
            S.buzz = 0.1;
            sound.pop(120, 0.13, 0.8);
          }
        }
        if (L) {
          S.clock += f;
          if (!S.log.length || S.clock - S.log.at(-1)[0] > 0.4) {
            S.log.push([S.clock, S.rate, S.phase === "jump" && S.jumps > 0 || S.phase === "move"]);
            if (S.log.length > 400) S.log.shift();
          }
        }
        if (S.phase === "count" && S.t >= WINDOW + 0.3) {
          go("sum");
          sound.note(988, 0.1, 0.4);
        }
        if (S.phase === "jump" && S.jumps >= JUMPS && S.y <= 0 && S.vy <= 0) {
          S.auto = false;
          go("calm");
        }
        if (S.phase === "calm" && S.t > 7 && S.rate < S.rest * 1.16) finish();
        if ((S.phase === "time1" || S.phase === "time2") && S.t >= WINDOW) {
          sound.note(988, 0.12, 0.5);
          setTimeout(() => sound.note(1319, 0.12, 0.7), 160);
          S.mine = S.phase === "time1" ? 20 : Math.max(20, Math.round(S.first / 4 * 1.4));
          S.rate = S.mine * 4;
          go(S.phase === "time1" ? "enter1" : "enter2");
        }
        if ((S.phase === "time1" || S.phase === "time2") && Math.floor(S.t) !== S.sec) {
          S.sec = Math.floor(S.t);
          refresh();
        }
        if (S.phase === "count" && Math.floor(S.t) !== S.sec) {
          S.sec = Math.floor(S.t);
          refresh();
        }
        if (S.phase === "mouse" && S.t > 9) finish();
        if ((S.phase === "calm" || S.phase === "jump") && live() !== S.told) {
          S.told = live();
          refresh();
        }
        elephant.group.updateMatrixWorld(true);
        if (S.who === "mouse") chest.set(mouse.position.x, 0.1 * mouse.scale.x, mouse.position.z + 0.42 * mouse.scale.x);
        else elephant.group.localToWorld(chest.set(-0.02, 1.05, 1.08));
        target.x = chest.x;
        target.z = chest.z + 0.1;
        target.top = S.who === "mouse" ? 0.3 : SEAT + 0.75 * k;
        worn.position.copy(chest);
        worn.rotation.set(S.who === "mouse" ? -0.1 : -0.15, 0, 0);
        if (S.who === "mouse") worn.scale.setScalar(0.45 * mouse.scale.x);
        else worn.scale.setScalar(narrow ? 0.62 : 0.82);
        const show = worn.visible ? worn : items.steth.want ? items.steth.g : null;
        if (show) {
          end.copy(show.position);
          end.y += 0.55 * show.scale.y * (show === worn ? 1 : steth.scale.y);
          end.z += 0.22;
        } else end.copy(port).add(v2.set(-0.2, -0.2, 0.3));
        cable.between(port, end);
        if (S.who === "mouse") {
          mouse.userData.body.scale.y = 1 + 0.02 * Math.sin(t * 22);
          mouse.userData.head.rotation.y = 0.35 * Math.sin(t * 0.8);
          mouse.userData.head.rotation.x = 0.05 * Math.sin(t * 9);
        }
        const timing = S.phase === "count" || S.phase === "time1" || S.phase === "time2";
        if (monitor.visible) monitor.userData.show({ num: S.phase === "count" ? String(S.count) : timing ? String(Math.max(0, Math.ceil(WINDOW - S.t))) : L && !(S.phase === "beat") ? String(live()) : S.phase === "beat" ? "?" : "–", pulse: heart.squeeze, clock: timing ? clamp2(S.t / WINDOW, 0, 1) : void 0, log: S.log, top: S.who === "mouse" ? 800 : S.who === "you" ? 220 : 90 }, t);
        const wow = S.joy > 0 ? Math.min(1, S.joy) : S.phase === "jump" && S.jumps ? 0.35 : S.phase === "calm" ? 0.5 * S.effort : 0;
        if (hands.held || hands.busy) look.copy((hands.held || hands.busy).pos).setY((hands.held || hands.busy).pos.y + 1);
        else if (["jump", "move", "guess", "start1", "listen"].includes(S.phase)) look.copy(stage.camera.position);
        else look.set(heart.group.position.x - 1, heart.group.position.y, 2);
        return { wow, look, quiet: timing || S.auto || ["beat", "calm", "mouse"].includes(S.phase) };
      },
      hint() {
        const p = S.phase;
        if (p === "done") return res.say;
        if (p === "guess") return S.who === "mouse" ? "Does the heart of a little mouse beat faster or slower than yours?" : "Does the heart of a big elephant beat faster or slower than yours?";
        if (p === "listen") return S.who === "mouse" ? "Put the stethoscope on the mouse." : "Put the stethoscope on the elephant’s chest.";
        if (p === "beat") return S.ready ? "Get ready to count…" : "Listen: lub-dub! The big heart shows what happens inside.";
        if (p === "count") return `Count the beats! ${Math.max(0, WINDOW - Math.floor(S.t))} seconds left.`;
        if (p === "sum") return `${beatsWord(S.count)} That is 4 × ${S.count} = ${S.count * 4} beats in one minute.` + (S.mine ? ` You pressed ${S.mine} times.` : "");
        if (p === "jump") return S.jumps ? `Keep bouncing! ${JUMPS - S.jumps} to go.` : `Press the elephant ${JUMPS} times to make it bounce.`;
        if (p === "calm") return S.t < 5 ? "Look how fast it beats! The muscles need more oxygen." : "Now it rests, and the heart slows down.";
        if (p === "mouse") return S.t < 3.2 ? "What a buzz! That is the real speed." : "We show it ten times slower, or you could not see it.";
        if (p === "start1") return "Sit still. Put two fingers on your wrist, below the thumb, and feel your pulse.";
        if (p === "time1" || p === "time2") return `Count your own beats! ${Math.max(0, WINDOW - Math.floor(S.t))} seconds left.`;
        if (p === "enter1" || p === "enter2") return `How many did you count? ${S.mine} beats make 4 × ${S.mine} = ${S.mine * 4} in one minute.`;
        if (p === "move") return "Stand up and jump 20 times with the elephant. If you feel unwell, sit down.";
        return "";
      },
      buttons() {
        const p = S.phase, B = (label, go2, main) => ({ label, go: go2, main }), step = (d) => () => {
          S.mine = clamp2(S.mine + d, 8, 60);
          S.rate = S.mine * 4;
          sound.pop(400 + S.mine * 6, 0.05, 1.1);
          refresh();
        };
        if (p === "done") return [B("Play again", () => begin()), B("Show the result", () => ui.ending.reopen(), true)];
        if (p === "guess") return FASTER.map((l, i) => B(l, bet(i)));
        if (p === "beat" && !S.ready) return [...S.t > 0 ? [] : [], B("Start counting", () => {
          S.ready = true;
          refresh();
        }, true)];
        if (p === "sum") return [B("Now make it bounce", () => {
          S.top = 0;
          go("jump");
        }, true)];
        if (p === "jump" && !S.auto && S.jumps > 4) return [B("Let it bounce", () => {
          S.auto = true;
          refresh();
        })];
        if (p === "calm") return [B(S.slow ? "Normal speed" : "Slow motion", () => {
          S.slow = !S.slow;
          refresh();
        })];
        if (p === "start1") return [B("Start counting", () => go("time1"), true)];
        if (p === "enter1") return [B("−1", step(-1)), B("+1", step(1)), B("+5", step(5)), B("That is right", () => {
          S.first = S.mine * 4;
          go("move");
        }, true)];
        if (p === "move") return [B("Now count again", () => go("time2"), true)];
        if (p === "enter2") return [B("−1", step(-1)), B("+1", step(1)), B("+5", step(5)), B("That is right", () => {
          S.after = S.mine * 4;
          finish();
        }, true)];
        return [];
      },
      step() {
        const p = S.phase;
        if (p === "done") return null;
        if (S.who === "you") return [{ start1: 1, time1: 1, enter1: 1, move: 2, time2: 3, enter2: 3 }[p], 3];
        if (S.who === "mouse") return [{ guess: 1, listen: 2, mouse: 3 }[p], 3];
        return [{ guess: 1, listen: 2, beat: 3, count: 3, sum: 3, jump: 4, calm: 5 }[p], 5];
      },
      restart: () => ["jump", "enter1", "move", "enter2"].includes(S.phase) && !S.auto && !narrow && S.y <= 0 ? () => begin(S.who) : null,
      finish() {
        if (S.phase !== "done" || !res) return null;
        const w = res.w, L = ASK[w], n = (v) => String(v), E2 = { name: "Elephant at rest", v: 30, text: "30", fill: "#8fa3b5" }, C = { name: "Child at rest, about", v: CHILD, text: "85", fill: "#ffc93d" }, N = { elephant: { title: "Bounce again", blurb: "Listen to the elephant once more", thumb: "assets/heart.jpg", go: () => begin() }, you: { title: "Your own pulse", blurb: "The big heart will beat like yours", thumb: "assets/heart-you.jpg", go: () => begin("you") }, mouse: { title: "Listen to a mouse", blurb: "Is a small heart faster or slower?", thumb: "assets/heart-mouse.jpg", go: () => begin("mouse") }, film: { title: "How does it work?", blurb: "Follow the blood, step by step", thumb: "assets/heart-film.jpg", go: () => ui.film() }, inside: { title: "Inside the heart", blurb: "Travel through a living heart", thumb: "assets/pulse.jpg", go: () => {
          location.hash = "pulse";
        } } };
        return { id: res.id, n: res.b, big: w === "mouse" ? n(MOUSE) : `${res.a} → ${res.b}`, unit: "beats", label: "beats in one minute", say: res.say, bars: w === "mouse" ? [{ name: "Mouse at rest", v: MOUSE, text: "600", main: true, fill: "#ff5a5a" }, C, E2] : w === "you" ? [{ name: "You at rest", v: res.a, text: n(res.a), fill: "#ffc93d" }, { name: "You after jumping", v: res.b, text: n(res.b), main: true, fill: "#ff5a5a" }, E2] : [{ name: "Elephant at rest", v: res.a, text: n(res.a), fill: "#8fa3b5" }, { name: "Elephant after bouncing", v: res.b, text: n(res.b), main: true, fill: "#ff5a5a" }, C], ask: L[(res.id - 1) % L.length], learned: LEARNED, next: w === "elephant" ? [N.inside, N.you, N.mouse] : w === "you" ? [N.inside, N.mouse, N.film] : [N.inside, N.you, N.film] };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(-3, 5, 1, 50);
      },
      stats: () => {
        const p = S.phase, T1 = p === "count" || p === "time1" || p === "time2", a = T1 ? [String(Math.max(0, WINDOW - Math.floor(S.t))), "seconds left"] : [listening() && p !== "beat" ? String(live()) : "?", "beats in a minute"];
        return S.who === "you" ? [a, [S.first ? String(S.first) : "?", "you at rest"], [S.after ? String(S.after) : "?", "after jumping"]] : S.who === "mouse" ? [a, ["30", "elephant at rest"], ["85", "child at rest"]] : [a, [S.count ? String(S.count) : "?", "beats in 15 seconds"], [`${S.jumps} of ${JUMPS}`, "bounces"]];
      },
      chart: {
        empty: "Every heart you measure is listed here.",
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
          store.set("heart", runs);
        },
        html() {
          const g = runs.filter((r) => +r.h >= 0);
          return [...runs].reverse().map((r) => {
            const top = r.w === "mouse" ? 700 : 200, a = +r.a, b = r.w === "mouse" ? a : +r.b;
            return `<li><div class="t"><span>${WHO[r.w] || WHO.elephant}</span><b>${r.w === "mouse" ? a : a + " → " + b}</b></div><div class="bar"><i style="width:${Math.min(100, b / top * 100)}%;background:#ff5a5a"></i><u style="left:${Math.min(99, a / top * 100)}%" title="At rest"></u></div></li>`;
          }).join("") + (g.length ? `<li><div class="t"><span>Right guesses</span><b>${g.filter((r) => +r.h).length} / ${g.length}</b></div></li>` : "");
        }
      },
      debug: { S, heart, begin, hop, hear, go, name, target }
    };
    let table = "";
    function lay(now) {
      const k2 = ["heart", ...S.phase === "listen" ? ["steth"] : [], ...S.who === "elephant" ? ["jump"] : []], id = k2.join();
      mouse.visible = S.who === "mouse";
      if (S.spot) hands.layout({ steth: S.spot[+(S.who === "mouse")] });
      if (id === table && !now) return;
      table = id;
      hands.only(k2, now);
      refresh();
    }
    begin();
    return lab;
  }
};
export {
  heart_lab_default as default
};
