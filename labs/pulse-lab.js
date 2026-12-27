// app/labs/pulse-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { playSet } from "../core/play.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { label } from "../core/rice.js";
import { halo as halo2, flesh as flesh2 } from "../core/hero.js";
import { crowd as crowd2 } from "../core/jelly.js";
import { sweep as sweep2 } from "../core/torso.js";
import { makePass, makeRunner } from "../core/breathplay.js";

// app/core/pulse.js
import * as T from "three";
import { V, clamp, mix, ease, damp } from "../core/util.js";
import { mesh, box, print, FONT } from "../core/kit.js";
import { flesh, metal, clear, halo, fibres } from "../core/hero.js";
import { crowd } from "../core/jelly.js";
import { sweep, lump } from "../core/torso.js";
import { lathe } from "../core/play.js";
import { sign } from "../core/salt.js";
import { makeStory } from "../core/story.js";
var DARK = "#7d1a3a";
var BRIGHT = "#ff3b34";
var BOOK = "#4a6be8";
var TAU = 6.28318;
var E = new T.Euler();
var Q = new T.Quaternion();
var C = new T.Color();
var C2 = new T.Color();
var discG = (() => {
  const g = new T.SphereGeometry(1, 26, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, y);
    p.setXYZ(i, x, y, z * (0.2 + 0.26 * Math.min(1, r * 1.15) ** 2));
  }
  g.computeVertexNormals();
  return g;
})();
var gridG = (W, H) => {
  const b = new T.BufferGeometry(), n = (W + 1) * (H + 1), ix = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const a = j * (W + 1) + i, c = a + W + 1;
    ix.push(a, c, a + 1, a + 1, c, c + 1);
  }
  b.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3));
  b.setAttribute("normal", new T.BufferAttribute(new Float32Array(n * 3), 3));
  b.setIndex(ix);
  return b;
};
var put = (b, W, H, f, wrap) => {
  const p = b.attributes.position;
  let q = 0;
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
    const v = f(i / W, j / H);
    p.setXYZ(q++, v[0], v[1], v[2]);
  }
  p.needsUpdate = true;
  b.computeVertexNormals();
  if (wrap) {
    const n = b.attributes.normal;
    for (let j = 0; j <= H; j++) {
      const a = j * (W + 1), c = a + W;
      const x = n.getX(a) + n.getX(c), y = n.getY(a) + n.getY(c), z = n.getZ(a) + n.getZ(c), l = Math.hypot(x, y, z) || 1;
      n.setXYZ(a, x / l, y / l, z / l);
      n.setXYZ(c, x / l, y / l, z / l);
    }
  }
};
function makeRoom(parent) {
  const g = new T.Group(), D = 2.5, RM = 2.45, RV = 1.12;
  parent.add(g);
  const inM = flesh("#d84a50", { deep: "#6e0f1c", grain: ["#f08a80", [0.55, 1.5, 0.8]], bump: 0.3, gloss: 0.9, sss: 0.7, side: T.DoubleSide }), rimM = flesh("#c23a40", { deep: "#5d0d17", grain: ["#ea8078", [2.2, 2.2, 1.2]], bump: 0.4, gloss: 0.8, sss: 0.9, side: T.DoubleSide }), W = 84, H = 26, inner = gridG(W, H), rim = gridG(W, 8), shell = gridG(W, 14);
  for (const [b, m] of [[inner, inM], [rim, rimM], [shell, rimM]]) {
    const o = mesh(b, m, 0, 0, 0, g);
    o.frustumCulled = false;
    o.userData.fit = false;
  }
  const ring = mesh(new T.TorusGeometry(RV + 0.02, 0.1, 16, 72), flesh("#ffe3d3", { gloss: 1.1, sss: 1.2 }), 0, 0, -D + 0.06, g), leafM = flesh("#fff0df", { deep: "#d99a86", gloss: 1.2, sss: 1.4, side: T.DoubleSide }), LW = 12, LH = 10, leaves = [0, 1, 2].map(() => {
    const b = gridG(LW, LH), m = mesh(b, leafM, 0, 0, 0, g);
    m.frustumCulled = false;
    m.userData.fit = false;
    return b;
  }), leafO = g.children.slice(-3);
  ring.userData.fit = false;
  const next = mesh(new T.CylinderGeometry(RV, RV * 1.25, 2.2, 48, 1, true).rotateX(Math.PI / 2), flesh("#b32f3a", { deep: "#4d0a14", side: T.DoubleSide, grain: ["#e27a72", [2, 2, 0.6]] }), 0, 0, -D - 1.1, g), glowD = mesh(new T.CircleGeometry(RV * 1.3, 40), new T.MeshBasicMaterial({ color: "#5c0d18" }), 0, 0, -D - 2.15, g);
  next.castShadow = glowD.castShadow = false;
  next.userData.fit = glowD.userData.fit = false;
  const N = 78, cells = crowd(N, discG, flesh("#fff", { inst: true, gloss: 0.8, sss: 1.1, rim: "#ffd9d0" }), g), P2 = [...Array(N)].map((_, i) => ({ a: i * 2.39996, r: 0.35 + 0.65 * Math.sqrt(i * 37 % N / N), z: i * 53 % N / N, s: 0.15 + i % 4 * 0.025, q: 0, w: i * 1.7 }));
  let wall = 0.2, n = 3, bright = 0, last = "";
  const R = {
    g,
    D,
    RV,
    squeeze: 0,
    open: 0,
    flow: 0,
    bulge: 0,
    use(w, doors, br) {
      wall = w;
      n = doors;
      bright = br ? 1 : 0;
      inM.uniforms.c.value.set(br ? "#cf2f36" : "#a02c52");
      inM.uniforms.d.value.set(br ? "#5c0912" : "#3e0a26");
      inM.uniforms.g2.value.set(br ? "#f0665c" : "#cc5b78");
      rimM.uniforms.c.value.set(br ? "#c4343a" : "#b0385a");
      leafO.forEach((m, i) => {
        m.visible = i < doors;
      });
      P2.forEach((q) => {
        q.q = 0;
      });
      last = "";
    },
    tick(f, t) {
      const s = R.squeeze, key = [s.toFixed(3), wall, n].join(), beat = 1 - 0.34 * s, th = wall * (1 + 0.45 * s);
      if (key !== last || Math.random() < 0.2) {
        last = key;
        const rad = (u, a) => {
          const b = RV + (RM * beat - RV) * Math.cos(Math.min(1, u) * Math.PI / 2) ** 0.75;
          return Math.max(RV, b - (0.075 + 0.1 * s) * Math.sin(u * Math.PI) ** 0.6 * (0.5 + 0.5 * Math.sin(a * 11 + u * 5 + Math.sin(a * 3) * 1.6 + s * 2)) - 0.05 * Math.sin(a * 5 - u * 9));
        }, tw = (u) => 0.55 * s * u;
        put(inner, W, H, (i, j) => {
          const a = i * TAU, r = rad(j, a + 0), z = -D * Math.sin(j * Math.PI / 2) ** 1.1;
          return [Math.cos(a + tw(j)) * r, Math.sin(a + tw(j)) * r, z];
        }, true);
        put(rim, W, 8, (i, j) => {
          const a = i * TAU, r0 = rad(0, a), v = j;
          return [Math.cos(a) * (r0 + th * v), Math.sin(a) * (r0 + th * v), 0.09 * Math.sin(v * Math.PI) ** 0.5];
        }, true);
        put(shell, W, 14, (i, j) => {
          const a = i * TAU, r = RV + 0.2 + (RM * beat + th - RV - 0.2) * Math.cos(j * Math.PI / 2) ** 0.6;
          return [Math.cos(a) * r, Math.sin(a) * r, -(D + 0.1) * Math.sin(j * Math.PI / 2)];
        }, true);
      }
      const o = clamp(R.open, 0, 1), an = o * 1.36, seg = TAU / n;
      for (let k = 0; k < n; k++) put(leaves[k], LW, LH, (i, j) => {
        const e = (i - 0.5) * 2, a = k * seg + seg / 2 + e * seg * 0.5 * (1 - 0.06 * o) + Math.PI / 2, u = j, len = RV * (1 - 0.02), bl = (0.34 * (1 - o) + R.bulge * 0.18) * Math.sin(u * Math.PI * 0.8) * (1 - e * e * 0.7), fl = o * 0.05 * Math.sin(t * 16 + k * 2 + u * 3), r = RV - len * u * Math.cos(an + fl) + o * 0.02;
        const w = n === 2 && !o ? 0 : 0;
        void w;
        return [Math.cos(a) * Math.max(0.015, r), Math.sin(a) * Math.max(0.015, r), -D + 0.04 - len * u * Math.sin(an + fl) + bl];
      });
      const ce = bright ? BRIGHT : DARK;
      for (let i = 0; i < N; i++) {
        const q = P2[i];
        q.w += f * (0.8 + q.r);
        if (R.flow > 0) {
          q.q += f * R.flow * (0.5 + 0.9 * (1 - q.z * 0.4) + i % 5 * 0.12);
        } else if (q.q >= 1.6) q.q = 0;
        const u = clamp(q.q, 0, 1), a = q.a + t * 0.22 * (1 + s) + u * 1.4, R0 = (RM * beat - 0.4) * q.r * (1 - 0.45 * q.z), r = mix(R0, 0.55 * q.r, ease(u)), z = mix(-0.35 - q.z * (D - 1), -D - 1.9, ease(u));
        if (q.q >= 1.25) {
          cells.off(i);
          continue;
        }
        cells.set(i, Math.cos(a) * r, Math.sin(a) * r, z, q.s * (1 - 0.3 * clamp(q.q - 0.9, 0, 1)), ce, Q.setFromEuler(E.set(Math.sin(q.w) * 0.9, Math.cos(q.w * 0.8) * 0.9, q.w * 0.3)));
      }
      cells.done();
    }
  };
  return R;
}
function makeSacs(parent) {
  const g = new T.Group();
  parent.add(g);
  const N = 26, m = crowd(N, new T.SphereGeometry(1, 34, 26), flesh("#fff", { inst: true, gloss: 1.3, sss: 1.3, rim: "#ffffff", bump: 0.1 }), g), L = [...Array(N)].map((_, i) => {
    const a = i * 2.39996, r = 2.15 + i % 3 * 0.42;
    return [Math.cos(a) * r * 1.12, Math.sin(a) * r * 0.86, -0.7 - i % 4 * 0.28, 0.62 + i * 7 % 5 * 0.07];
  }), v = [...Array(5)].map((_, k) => mesh(sweep([...Array(9)].map((_2, i) => {
    const a = k * 1.26 + i * 0.33, r = 1.72 + 0.22 * Math.sin(i * 1.9 + k);
    return [Math.cos(a) * r * 1.1, Math.sin(a) * r * 0.86, 0.02];
  }), 0.085, { seg: 60, round: 12 }), flesh(k % 2 ? "#e8403f" : "#8f2346", { gloss: 1, sss: 1 }), 0, 0, 0, g));
  v.forEach((o) => {
    o.castShadow = false;
  });
  return { g, tick(t) {
    L.forEach(([x, y, z, r], i) => {
      const b = 1 + 0.07 * Math.sin(t * 1.5 + i * 0.1);
      m.set(i, x * (1 + 0.02 * Math.sin(t * 1.5)), y, z, r * b, ["#ffc9bd", "#ffb3a8", "#ffdccf"][i % 3]);
    });
    m.done();
  } };
}
function makeAir(parent) {
  const g = new T.Group(), r = 0.24, m = flesh("#27a3ff", { gloss: 1.4, sss: 1, rim: "#ffffff", glow: 0.15 }), h = halo("#6cc4ff", 1.5, 0.5, 8);
  for (const s of [-1, 1]) mesh(new T.SphereGeometry(r, 28, 20), m, s * r * 0.72, r, 0, g);
  h.position.y = r;
  g.add(h);
  g.userData = { mouth: r * 2, hit: [0.55, 0.8] };
  parent?.add(g);
  return g;
}
var catm = (p, n = 96) => new T.CatmullRomCurve3(p.map((q) => V(q[0], q[1], 0)), true, "catmullrom", 0.5).getPoints(n).slice(0, -1).map((q) => [q.x, q.y]);
var OUT = catm([[-1.62, 1.35], [-2, 0.85], [-1.92, 0.15], [-1.66, -0.7], [-1, -1.7], [0.35, -2.55], [1.05, -2.5], [1.85, -1.5], [2.14, -0.3], [1.92, 0.75], [1.5, 1.42], [0.8, 1.55], [0.1, 1.36], [-0.75, 1.52]], 110);
var RIGHT = catm([[-1.2, 1.16], [-0.7, 0.98], [-0.6, 0.55], [-0.68, 0.18], [-0.4, -0.1], [-0.1, -0.55], [0.08, -1.15], [0.1, -1.62], [-0.22, -1.56], [-0.8, -1.12], [-1.28, -0.52], [-1.46, -0.12], [-1.32, 0.18], [-1.7, 0.44], [-1.72, 0.92]], 100);
var LEFT = catm([[1.02, 1.24], [1.48, 1.02], [1.58, 0.62], [1.3, 0.3], [1.4, -0.12], [1.4, -0.75], [1.18, -1.35], [0.94, -1.78], [0.72, -1.35], [0.56, -0.7], [0.54, -0.12], [0.74, 0.3], [0.46, 0.6], [0.52, 1.02]], 100);
var pull = (x, y, cx, cy, rx, ry, k) => {
  const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, w = Math.exp(-(d ** 1.5) * 0.55) * k;
  return [-(x - cx) * w, -(y - cy) * w];
};
var mv = (x, y, v, a) => {
  const p = pull(x, y, -0.58, -0.72, 0.85, 1, 0.36 * v), q = pull(x, y, 0.98, -0.72, 0.62, 1.08, 0.44 * v), r = pull(x, y, -1.16, 0.7, 0.6, 0.55, 0.28 * a), s = pull(x, y, 1.02, 0.8, 0.6, 0.5, 0.28 * a);
  return [x + p[0] + q[0] + r[0] + s[0], y + p[1] + q[1] + r[1] + s[1]];
};
var dist = (L, x, y) => {
  let d = 1e9, ins = false;
  for (let i = 0, j = L.length - 1; i < L.length; j = i++) {
    const [ax, ay] = L[j], [bx, by] = L[i], ex = bx - ax, ey = by - ay, u = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1);
    d = Math.min(d, Math.hypot(x - ax - ex * u, y - ay - ey * u));
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) ins = !ins;
  }
  return ins ? d : -d;
};
var ROUTE = { r: [[-1.42, 2.55], [-1.4, 1.95], [-1.3, 1.2], [-1.12, 0.72], [-1, 0.14], [-0.92, -0.45], [-0.42, -1.05], [-0.28, -0.55], [-0.22, 0.1], [-0.1, 1], [-0.02, 1.75], [-0.45, 2.15], [-0.95, 2.5]], l: [[2.9, 1.35], [2.2, 1.22], [1.55, 1], [1.04, 0.82], [1.02, 0.28], [1.06, -0.4], [0.94, -1.15], [0.72, -0.5], [0.58, 0.25], [0.52, 1.2], [0.68, 2], [1.35, 2.42], [2.15, 2.15], [2.6, 1.55]] };
var DOOR = [4 / 12, 8 / 12];
var DOORL = [4 / 13, 8 / 13];
function makeCutHeart(parent, { cells = 124 } = {}) {
  const g = new T.Group();
  parent.add(g);
  const wallM = flesh("#f0938c", { deep: "#b04a4a", grain: ["#e67b78", [1.6, 4.4, 1]], bump: 0.3, gloss: 0.7, sss: 0.8 }), backM = flesh("#b92f3a", { deep: "#520a16", grain: ["#e0706a", [1.2, 2.2, 0.8]], bump: 0.35, gloss: 0.9, sss: 0.9 });
  const sh = new T.Shape(OUT.map((p2) => new T.Vector2(...p2)));
  sh.holes.push(new T.Path(RIGHT.map((p2) => new T.Vector2(...p2)).reverse()), new T.Path(LEFT.map((p2) => new T.Vector2(...p2)).reverse()));
  const face = new T.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 1 });
  const fo = mesh(face, wallM, 0, 0, 0, g), f0 = face.attributes.position.array.slice();
  fo.frustumCulled = false;
  mesh(lump(2.02, 2.05, 1.05, (x, y, z) => {
    const k = y < 0 ? 1 - 0.42 * y * y : 1;
    return [x * k + 0.38 * Math.max(0, -y) ** 1.4, y * 1, z > -0.02 ? -0.98 : z];
  }), backM, 0.02, -0.48, 0, g);
  const caves = [[RIGHT, "#3547a8", "#141a52", "#5468cc"], [LEFT, "#a81622", "#3c040c", "#d03a40"]].map(([L2, a, b, d]) => {
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const [x, y] of L2) {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    x0 -= 0.1;
    x1 += 0.1;
    y0 -= 0.1;
    y1 += 0.1;
    const W = 30, H = 52, B = gridG(W, H), pts = [], keep = [];
    for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
      const x = mix(x0, x1, i / W), y = mix(y0, y1, j / H), e = dist(L2, x, y);
      pts.push([x, y, e > 0 ? -0.12 - 0.82 * Math.sqrt(Math.min(1, e / 0.52)) + 0.05 * Math.sin(x * 13 + y * 5) * Math.min(1, e * 5) + 0.04 * Math.sin(y * 17 - x * 6) * Math.min(1, e * 5) : 0.06]);
      keep.push(e > -0.11);
    }
    const ix = [];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const p2 = j * (W + 1) + i, q = p2 + W + 1;
      if (keep[p2] && keep[p2 + 1] && keep[q]) ix.push(p2, p2 + 1, q);
      if (keep[p2 + 1] && keep[q + 1] && keep[q]) ix.push(p2 + 1, q + 1, q);
    }
    B.setIndex(ix);
    const m = mesh(B, flesh(a, { deep: b, grain: [d, [1.6, 2.6, 1]], bump: 0.35, gloss: 1.2, sss: 1, side: T.DoubleSide }), 0, 0, 0.1, g);
    m.frustumCulled = false;
    m.castShadow = false;
    return { B, pts };
  });
  const tubes = [[ROUTE.r.slice(0, 3), 0.27, "#4a63e0"], [ROUTE.r.slice(8), 0.25, "#4a63e0"], [[[0, 1.75], [0.45, 2.2], [0.9, 2.5]], 0.2, "#4a63e0"], [ROUTE.l.slice(0, 3), 0.19, "#ff4d42"], [ROUTE.l.slice(8), 0.27, "#ff4d42"]].map(([p2, r, c], i) => {
    const b = flesh(c, { gloss: 1.1, sss: 1.1, fade: true });
    b.uniforms.op_.value = 0.6;
    b.depthWrite = false;
    const m = mesh(sweep(p2.map((q) => [q[0], q[1], 0.3 + (i === 1 || i === 2 ? 0.16 : i === 4 ? 0.02 : 0)]), r, { seg: 70, round: 22, caps: false }), b, 0, 0, 0, g);
    m.renderOrder = 8;
    m.castShadow = false;
    return m;
  });
  const lm = flesh("#fff2e0", { deep: "#e0a890", gloss: 1.1, sss: 1.3 }), flap = (x, y, len, s, z) => {
    const h = new T.Group();
    h.position.set(x, y, z);
    g.add(h);
    const m = mesh(lump(len / 2, 0.07, 0.2), lm, s * len / 2, 0, 0, h);
    m.castShadow = false;
    h.userData = { s, x, y };
    return h;
  }, IN = [flap(-1.34, 0.17, 0.36, 1, 0.16), flap(-0.68, 0.17, 0.36, -1, 0.16), flap(0.7, 0.3, 0.32, 1, 0.16), flap(1.32, 0.3, 0.32, -1, 0.16)], ON = [flap(-0.42, 0.02, 0.2, 1, 0.34), flap(-0.02, 0.02, 0.2, -1, 0.34), flap(0.34, 0.3, 0.2, 1, 0.34), flap(0.76, 0.3, 0.2, -1, 0.34)];
  const CO = [[0.95, 1.55], [1.62, 1.22], [2.02, 0.55], [2.12, -0.3], [1.8, -1.35], [1.1, -2.35]], co = flesh("#ff4b40", { gloss: 1.1, sss: 1 }), coro = mesh(new T.BufferGeometry(), co, 0, 0, 0, g), plug = mesh(lump(0.13, 0.17, 0.12, (x, y, z) => {
    const k = 1 + 0.2 * Math.sin(x * 7 + y * 5);
    return [x * k, y * k, z * k];
  }), flesh("#ffd766", { bump: 0.5, gloss: 0.7 }), 2.12, -0.1, 0.32, g), pale = mesh(lump(0.34, 0.78, 0.06), flesh("#8d8a98", { fade: true, gloss: 0.3, sss: 0.3 }), 1.74, -0.92, 0.235, g);
  let nar = -1;
  pale.castShadow = false;
  const drawCo = (n) => {
    if (Math.abs(n - nar) < 0.02) return;
    nar = n;
    coro.geometry.dispose();
    coro.geometry = sweep(CO.map((p2) => [p2[0], p2[1], 0.27]), (u) => 0.085 * (1 - 0.72 * n * Math.exp(-(((u - 0.52) / 0.07) ** 2))) * (1 - 0.35 * u), { seg: 90, round: 14 });
  };
  const hole = mesh(lump(0.24, 0.2, 0.05), new T.MeshBasicMaterial({ color: "#3a0812" }), 0.3, -0.62, 0.24, g), holeR = mesh(new T.TorusGeometry(0.22, 0.045, 12, 34), flesh("#ffb0a0", { gloss: 1 }), 0.3, -0.62, 0.27, g);
  hole.castShadow = false;
  const bl = crowd(cells, discG, flesh("#fff", { inst: true, gloss: 0.9, sss: 1.1, rim: "#ffe5dd", glow: 0.1 }), g), way = { r: new T.CatmullRomCurve3(ROUTE.r.map((p2) => V(p2[0], p2[1], 0)), false, "catmullrom", 0.5), l: new T.CatmullRomCurve3(ROUTE.l.map((p2) => V(p2[0], p2[1], 0)), false, "catmullrom", 0.5) }, L = [...Array(cells)].map((_, i) => ({ s: i % 2 ? "l" : "r", u: ((i >> 1) + 0.5) / (cells / 2), a: i * 2.4, r: Math.sqrt(i * 29 % cells / cells), w: i, x: 0, back: 0, cross: 0, h: i * 47 % 61 / 61 })), p = V();
  const Hh = {
    g,
    at: 1,
    v: 0,
    a: 0,
    leak: 0,
    hole: 0,
    stop: 0,
    beats: 0,
    IN,
    ON,
    tubes,
    book: 1,
    flowed: 0,
    dead: 0,
    fire() {
      Hh.at = 0;
      Hh.beats++;
    },
    tick(f, t, rate = 70) {
      const beat = 60 / Math.max(8, rate), T0 = clamp(beat, 0.42, 1.1), was = Hh.at, ps = Hh.auto === false ? f / (Hh.dur || 0.62) : f / beat;
      Hh.at += ps;
      if (Hh.auto !== false && Hh.at >= 1) {
        Hh.at -= 1;
        Hh.beats++;
      }
      void T0;
      const q = Hh.auto === false ? Hh.at : Hh.at, bump = (a2, b) => q < a2 || q > b ? 0 : Math.sin((q - a2) / (b - a2) * Math.PI), S0 = 0.24, S1 = Hh.auto === false ? 0.8 : clamp(0.24 + 0.32 * Math.max(1, rate / 90), 0.5, 0.72), v = q < S0 ? 0 : q < S1 ? ease(clamp((q - S0) / 0.2, 0, 1)) : q < 1 ? 1 - ease(clamp((q - S1) / 0.18, 0, 1)) : 0;
      Hh.v = v;
      Hh.a = bump(0, 0.24);
      const inn = q < S0 || q > S1 + 0.06, out = q > S0 + 0.04 && q < S1;
      Hh.i = (Hh.i ?? 1) + ((inn ? 1 : 0) - (Hh.i ?? 1)) * damp(26, f);
      Hh.o = (Hh.o ?? 0) + ((out ? 1 : 0) - (Hh.o ?? 0)) * damp(26, f);
      let ev = null;
      if (was < S0 && q >= S0) ev = "lub";
      if (was < S1 && q >= S1) ev = "dub";
      const w = v * (1 - 0.25 * Hh.stop), a = Hh.a, P0 = face.attributes.position, A = P0.array;
      for (let i = 0; i < A.length; i += 3) {
        const m = mv(f0[i], f0[i + 1], w, a);
        A[i] = m[0];
        A[i + 1] = m[1];
      }
      P0.needsUpdate = true;
      for (const { B, pts } of caves) {
        const b = B.attributes.position;
        pts.forEach((e, i) => {
          const m = mv(e[0], e[1], w, a);
          b.setXYZ(i, m[0], m[1], e[2]);
        });
        b.needsUpdate = true;
        B.computeVertexNormals();
      }
      IN.forEach((h, i) => {
        const u = h.userData, m = mv(u.x, u.y, w, a), sick = i > 1 ? Hh.leak : 0;
        h.position.x = m[0];
        h.position.y = m[1];
        h.rotation.z = -u.s * mix(mix(0.06, 1.2, Hh.i), -0.85 + 0.25 * Math.sin(t * 22 + i), sick * (1 - Hh.i));
      });
      ON.forEach((h) => {
        h.rotation.z = h.userData.s * mix(-0.1, 1.25, Hh.o);
      });
      drawCo(Hh.stop);
      plug.visible = Hh.stop > 0.05;
      plug.scale.setScalar(Math.max(0.01, Hh.stop));
      pale.material.uniforms.op_.value = 0.85 * Hh.dead;
      pale.visible = Hh.dead > 0.02;
      hole.visible = holeR.visible = Hh.hole > 0.02;
      hole.scale.set(Hh.hole, Hh.hole, 1);
      holeR.scale.setScalar(Math.max(0.01, Hh.hole));
      const go = f * (rate / 70);
      L.forEach((c, i) => {
        const D = c.s === "r" ? DOOR : DOORL, W = way[c.s];
        let sp = 0;
        if (c.u < D[0]) {
          const st = mix(0.15, D[0] - 0.02, c.h);
          sp = inn ? c.u < 0.14 ? 0.3 : 0.42 : Math.min(0.3, Math.max(0, st - c.u) * 5);
        } else if (c.u < D[1]) {
          const st = mix(D[0] + 0.06, D[1] - 0.1, c.h);
          sp = out ? c.h > 0.22 || c.u > D[1] - 0.1 ? 0.75 + 0.5 * c.h : 0.05 : Math.min(0.5, Math.max(0, st - c.u) * 5);
        } else sp = (out ? 0.7 : 0.2) * (0.8 + 0.4 * c.h);
        if (Hh.auto === false && q >= 1) sp *= 0.15;
        if (c.s === "l" && Hh.leak && out && c.u > D[0] && c.u < D[0] + 0.16 && i % 3 === 0) c.back = 1;
        if (c.back) {
          sp = -0.75 * Hh.leak;
          if (c.u < D[0] - 0.13 || !out) c.back = 0;
        }
        if (c.s === "l" && Hh.hole > 0.4 && out && !c.cross && c.u > D[0] + 0.06 && c.u < D[1] - 0.04 && i % 4 === 1) c.cross = 1e-3;
        if (c.cross) {
          c.cross += f * 1.7;
          if (c.cross >= 1) {
            c.cross = 0;
            c.s = "r";
            c.red = 1;
            c.u = DOOR[0] + 0.22;
          }
        }
        c.u += sp * go;
        if (c.u > 1) {
          c.u = 0;
          c.red = 0;
          c.s = L.filter((e) => e.s === "l").length > cells / 2 ? "r" : c.s;
          if (c.s === "l") Hh.flowed++;
        }
        if (c.u < 0) c.u = 0;
        W.getPoint(clamp(c.u, 0, 1), p);
        const room = c.u > 0.12 && c.u < D[1] - 0.03, sprd = c.u < 0.12 ? 0.15 : c.u < D[0] - 0.02 ? 0.4 : c.u < D[0] + 0.04 ? 0.14 : c.u < D[1] - 0.04 ? 0.3 : 0.15, an = c.a + t * (0.5 + c.r * 0.5);
        let x = p.x + Math.cos(an) * sprd * c.r, y = p.y + Math.sin(an) * sprd * c.r;
        if (c.cross) {
          const k = ease(c.cross);
          x = mix(x, -0.35, k);
          y = mix(y, -0.75, k) + Math.sin(k * Math.PI) * 0.12;
        }
        if (room) {
          const m = mv(x, y, w, a);
          x = m[0];
          y = m[1];
        }
        const z = c.u > D[1] - 0.02 ? c.s === "r" ? 0.46 : 0.32 : c.u < 0.16 ? 0.3 : 0.04 + 0.1 * Math.sin(c.a * 3), red = c.s === "l" || c.red;
        bl.set(i, x, y, z, 0.088, red ? BRIGHT : Hh.book ? BOOK : DARK, Q.setFromEuler(E.set(Math.sin(t + c.w) * 0.8, Math.cos(t * 0.8 + c.w) * 0.8, c.w)));
      });
      bl.done();
      return ev;
    }
  };
  drawCo(0);
  return Hh;
}
function makeWholeHeart(parent) {
  const g = new T.Group(), b = new T.Group(), hinge = new T.Group(), lid = new T.Group(), ves = new T.Group(), HG = -1.55;
  parent.add(g);
  g.add(b);
  b.add(ves, hinge);
  hinge.position.x = HG;
  lid.position.x = -HG;
  hinge.add(lid);
  const m = flesh("#c32c38", { deep: "#560a16", grain: ["#e4795f", [0.9, 1.5, 0.7]], bump: 0.32, gloss: 1.2, sss: 1.1 });
  mesh(lump(1.42, 1.75, 1.12, (x, y, z) => {
    const k = y < 0 ? 1 - 0.5 * y * y : 1 - 0.1 * y, gr = z > 0 ? 0.07 * Math.exp(-(((x - 0.16 + y * 0.3) / 0.1) ** 2)) : 0;
    return [x * k * (1 - gr) + 0.46 * Math.max(0, -y) ** 1.5, y, Math.max(-0.1, z * k * (1 - gr))];
  }), m, 0, 0, 0, lid);
  mesh(lump(0.66, 0.58, 0.6, (x, y, z) => {
    const k = 1 + 0.06 * Math.sin(x * 9 + y * 7);
    return [x * k, y * k, z * k];
  }), flesh("#b5304a", { deep: "#550c22", bump: 0.4, gloss: 1.1 }), -1.02, 0.98, 0.12, lid);
  mesh(lump(0.52, 0.46, 0.5, (x, y, z) => {
    const k = 1 + 0.07 * Math.sin(x * 8 - y * 9);
    return [x * k, y * k, z * k];
  }), flesh("#d8434a", { bump: 0.4, gloss: 1.1 }), 1.02, 1.02, 0.05, lid);
  const red = flesh("#ff5148", { deep: "#a01620", gloss: 1.2, sss: 1.1 }), blue = flesh("#5a74e6", { deep: "#27338f", gloss: 1.2, sss: 1.1 }), v = (p, r, q, to = ves) => mesh(sweep(p, r, { seg: 80, round: 22 }), q, 0, 0, 0, to);
  v([[0.12, 1.1, -0.05], [0.1, 2, 0], [0.38, 2.72, -0.1], [1.05, 2.86, -0.35], [1.52, 2.35, -0.6], [1.58, 1.2, -0.85]], 0.33, red);
  for (const [x, y] of [[0.36, 2.8], [0.74, 2.95], [1.1, 2.88]]) v([[x, y - 0.1, -0.2], [x + 0.04, y + 0.75, -0.25]], 0.11, red);
  v([[-0.1, 0.95, 0.45], [0.02, 1.75, 0.42], [0.42, 2.2, 0.12], [1.2, 2.25, -0.05], [1.95, 2.3, -0.1]], 0.3, blue);
  v([[0.2, 2.05, 0.1], [-0.7, 2.18, -0.15], [-1.75, 2.2, -0.2]], 0.21, blue);
  v([[-1.05, 1, -0.05], [-1.06, 2, -0.08], [-1.08, 3.1, -0.1]], 0.28, blue);
  const co = flesh("#ff6a55", { gloss: 1.2, sss: 1.1 }), cv = (p, r) => v(p.map((q) => [q[0], q[1], q[2]]), (u) => r * (1 - 0.6 * u), co, lid);
  cv([[0.05, 1.05, 0.82], [0.02, 0.4, 1.1], [0.22, -0.4, 1.06], [0.52, -1.15, 0.78], [0.66, -1.62, 0.42]], 0.075);
  cv([[0.05, 0.75, 1], [0.62, 0.45, 0.98], [1.12, -0.1, 0.62], [1.24, -0.7, 0.3]], 0.06);
  cv([[-0.35, 0.92, 0.92], [-0.95, 0.45, 0.82], [-1.2, -0.15, 0.5], [-0.85, -0.85, 0.55]], 0.065);
  cv([[0.12, -0.1, 1.1], [-0.32, -0.55, 0.98], [-0.45, -1, 0.7]], 0.045);
  return { g, b, open(k) {
    hinge.rotation.y = -2.5 * k;
    hinge.position.z = 0.55 * Math.min(1, k * 5);
    const s = 1 - ease(clamp((k - 0.72) / 0.28, 0, 1));
    hinge.scale.setScalar(Math.max(1e-3, s));
    hinge.visible = s > 0.01;
    ves.visible = k < 0.04;
  }, beat(k, a = 0) {
    b.scale.set(1 - 0.075 * k + 0.02 * a, 1 - 0.05 * k, 1 - 0.075 * k);
    b.rotation.z = -0.05 * k;
    m.uniforms.flash.value = 0.06 * k;
  } };
}
var WAYS = { ra: [[-1.42, 2.95], [-1.4, 1.95], [-1.3, 1.2], [-1.1, 0.72]], rv: [[-1.1, 0.72], [-1, 0.14], [-0.85, -0.45], [-0.5, -0.85]], lung: [[-0.5, -0.85], [-0.28, -0.45], [-0.22, 0.1], [-0.1, 1], [0, 1.75], [0.45, 2.2], [1, 2.55], [2.1, 2.92], [3.2, 2.72], [3.9, 2.05]], la: [[3.9, 2.05], [3.6, 1.5], [2.9, 1.32], [2.2, 1.22], [1.55, 1], [1.04, 0.82]], lv: [[1.04, 0.82], [1.02, 0.28], [1.04, -0.3], [1, -0.75]], body: [[1, -0.75], [0.72, -0.5], [0.58, 0.25], [0.52, 1.2], [0.68, 2], [1.35, 2.42], [2.15, 2.15], [2.6, 1.55], [2.66, 0.4], [2.6, -1.15]] };
var PLACE = Object.fromEntries(Object.entries(WAYS).map(([k, w]) => [k, w[w.length - 1]]));
function makeStand(parent) {
  const g = new T.Group(), m = metal("#d5dce5", { rough: 0.3 }), base = mesh(lathe([[0, 0], [0.92, 0], [0.98, 0.05], [0.96, 0.12], [0.3, 0.2], [0.12, 0.3], [0, 0.3]]), flesh("#fbf7ef", { gloss: 0.8 }), 0, 0, 0, g), rod = mesh(new T.CylinderGeometry(0.075, 0.075, 1, 24).translate(0, 0.5, 0), m, 0, 0.2, 0, g);
  parent.add(g);
  void base;
  return { g, set(x, top, z = -0.45) {
    g.position.set(x, 0, z);
    rod.scale.y = Math.max(0.1, top - 0.2);
  } };
}
function makeTrip(heart) {
  const g = new T.Group();
  heart.add(g);
  const tube = (p, r, c, z) => {
    const b = flesh(c, { gloss: 1.1, sss: 1.1, fade: true });
    b.uniforms.op_.value = 0.62;
    b.depthWrite = false;
    const m = mesh(sweep(p.map((q) => [q[0], q[1], z]), r, { seg: 60, round: 20, caps: false }), b, 0, 0, 0, g);
    m.renderOrder = 8;
    m.castShadow = false;
  };
  tube([...WAYS.lung.slice(4, 8), [3.1, 2.72], [3.5, 2.4]], 0.2, "#4a63e0", 0.46);
  tube([[3.55, 1.62], ...WAYS.la.slice(2, 5)], 0.19, "#ff4d42", 0.3);
  tube([...ROUTE.l.slice(8), [2.7, 0.5], [2.7, -0.4], [2.66, -1.2]], 0.27, "#ff4d42", 0.32);
  const N = 17, sac = crowd(N, new T.SphereGeometry(1, 22, 16), flesh("#fff", { inst: true, gloss: 1.2, sss: 1.3, rim: "#ffffff" }), g), dots = crowd(16, new T.SphereGeometry(1, 14, 10), new T.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false }), g), ring = mesh(new T.TorusGeometry(0.56, 0.055, 12, 56), new T.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false, transparent: true, depthTest: false }), 0, 0, 1.1, g), v = V(), cv = Object.fromEntries(Object.entries(WAYS).map(([k, w]) => [k, new T.CatmullRomCurve3(w.map((p) => V(p[0], p[1], 0)), false, "catmullrom", 0.5)]));
  ring.renderOrder = 14;
  ring.castShadow = false;
  return { g, ring, way(k, u, o) {
    return cv[k].getPointAt(clamp(u, 0, 1), o);
  }, tick(t, to, u, spot, big) {
    const b = 1 + 0.05 * Math.sin(t * 1.6);
    for (let i = 0; i < N; i++) {
      const a = i * 2.39996, r = 0.82 * Math.sqrt((i + 0.4) / N);
      sac.set(i, 3.95 + Math.cos(a) * r, 2 + Math.sin(a) * r * 0.95, 0.62 + 0.12 * (1 - r), 0.27 * b, ["#ffc9bd", "#ffb3a8", "#ffdccf"][i % 3]);
    }
    sac.done();
    for (let i = 0; i < 16; i++) {
      const q = (i + 0.5) / 16;
      if (!to || q < u + 0.05) {
        dots.off(i);
        continue;
      }
      cv[to].getPointAt(q, v);
      dots.set(i, v.x, v.y, 0.78, 0.052 + 0.022 * Math.max(0, Math.sin(t * 7 - i * 0.8)), "#ffd23f");
    }
    dots.done();
    ring.visible = !!spot;
    if (spot) {
      ring.position.set(spot[0], spot[1], 1);
      ring.scale.setScalar((big ? 1 : 1.25) * (1 + 0.09 * Math.sin(t * 5)));
    }
  } };
}
function makeMap(parent) {
  const g = new T.Group();
  parent.add(g);
  const card = mesh(box(1, 1, 0.06, 0.02), flesh("#fff8ec", { gloss: 0.3 }), 0, 0, 0, g), beamG = new T.BufferGeometry();
  beamG.setAttribute("position", new T.BufferAttribute(new Float32Array(9), 3));
  beamG.setIndex([0, 1, 2]);
  const bm = new T.MeshBasicMaterial({ color: "#ffe27a", transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide, toneMapped: false }), beam = new T.Mesh(beamG, bm);
  beam.frustumCulled = false;
  beam.userData.fit = false;
  parent.add(beam);
  card.castShadow = false;
  return { g, beam, set(k, x, y, w, h, z) {
    g.visible = k > 0.02;
    g.position.set(x, y, z);
    card.scale.set(Math.max(0.01, w * k), Math.max(0.01, h * k), 1);
  }, shine(k, a, c, r) {
    beam.visible = k > 0.02;
    if (!beam.visible) return;
    const dx = a.x - c.x, dy = a.y - c.y, d = Math.hypot(dx, dy), q = Math.acos(clamp(r / d, -1, 1)), b = Math.atan2(dy, dx), P2 = beamG.attributes.position;
    P2.setXYZ(0, a.x, a.y, -0.95);
    P2.setXYZ(1, c.x + Math.cos(b + q) * r, c.y + Math.sin(b + q) * r, -0.95);
    P2.setXYZ(2, c.x + Math.cos(b - q) * r, c.y + Math.sin(b - q) * r, -0.95);
    P2.needsUpdate = true;
    bm.opacity = 0.34 * k;
  } };
}
function makeTool(k) {
  const g = new T.Group(), s = metal("#dfe6ee", { rough: 0.25 }), w = flesh("#fff7ea", { gloss: 1, sss: 1.2 });
  if (k === "leak") {
    mesh(new T.TorusGeometry(0.38, 0.085, 16, 50), flesh("#3aa6a0", { gloss: 1.1 }), 0, 0.47, 0, g);
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3, l = mesh(lump(0.19, 0.16, 0.05), w, Math.cos(a) * 0.17, 0.47 + Math.sin(a) * 0.17, 0.02, g);
      l.rotation.z = a;
    }
  } else if (k === "hole") {
    mesh(lump(0.42, 0.4, 0.06, (x, y, z) => {
      const n = 4, q = (Math.abs(x) ** n + Math.abs(y) ** n) ** (-1 / n) * Math.min(1, Math.hypot(x, y) * 1.15);
      return [x * q, y * q, z];
    }), flesh("#ffd9a8", { grain: ["#f0b97a", [9, 9, 1]], gloss: 0.4 }), 0, 0.44, 0, g);
    for (const [x, y] of [[-0.28, 0.16], [0.28, 0.16], [-0.28, 0.72], [0.28, 0.72]]) mesh(new T.SphereGeometry(0.045, 14, 10), flesh("#3a7bd5"), x, y, 0.07, g);
  } else if (k === "stop") {
    mesh(new T.CapsuleGeometry(0.17, 0.42, 10, 26).rotateZ(Math.PI / 2), flesh("#4fb8ff", { gloss: 1.5, sss: 1.2, rim: "#ffffff" }), 0.06, 0.3, 0, g);
    mesh(sweep([[-0.35, 0.3, 0], [-0.62, 0.34, 0], [-0.72, 0.7, 0], [-0.45, 0.95, 0]], 0.035, { seg: 40, round: 10 }), flesh("#ffd23f"), 0, 0, 0, g);
    for (let i = -2; i < 3; i++) mesh(new T.TorusGeometry(0.18, 0.014, 8, 30).rotateY(Math.PI / 2), s, 0.06 + i * 0.12, 0.3, 0, g);
  } else {
    mesh(box(0.72, 0.56, 0.2, 0.14), s, 0, 0.36, 0, g);
    const h = halo("#8dff9a", 0.9, 0.8, 9);
    h.position.set(0.16, 0.44, 0.15);
    g.add(h);
    mesh(new T.SphereGeometry(0.05, 14, 10), flesh("#46d868", { glow: 0.6 }), 0.16, 0.44, 0.11, g);
    mesh(sweep([[-0.2, 0.62, 0], [-0.22, 0.85, 0], [0.05, 0.95, 0], [0.3, 0.82, 0]], 0.032, { seg: 34, round: 10 }), flesh("#33404f"), 0, 0, 0, g);
  }
  g.userData = { mouth: 0.95, hit: [0.6, 1.05] };
  return g;
}
function makeScreen(w = 3.3, h = 1.75) {
  const g = new T.Group();
  mesh(box(w + 0.22, h + 0.22, 0.18, 0.14), flesh("#f7f9fc", { gloss: 0.9 }), 0, 0, -0.1, g);
  const cv = document.createElement("canvas");
  cv.width = 660;
  cv.height = 350;
  const x = cv.getContext("2d"), tx = new T.CanvasTexture(cv);
  tx.colorSpace = T.SRGBColorSpace;
  const m = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, toneMapped: false }), 0, 0, 0, g);
  m.castShadow = false;
  const D = [];
  let t0 = 0;
  return { g, push(v, t) {
    D.push([t, v]);
    while (D.length && D[0][0] < t - 4.2) D.shift();
    if (t - t0 < 0.045 && t >= t0) return;
    t0 = t;
    x.fillStyle = "#0d2b2a";
    x.fillRect(0, 0, 660, 350);
    x.strokeStyle = "#ffffff1c";
    x.lineWidth = 2;
    for (let i = 1; i < 12; i++) {
      x.beginPath();
      x.moveTo(i * 55, 0);
      x.lineTo(i * 55, 350);
      x.stroke();
    }
    for (let i = 1; i < 6; i++) {
      x.beginPath();
      x.moveTo(0, i * 58);
      x.lineTo(660, i * 58);
      x.stroke();
    }
    x.strokeStyle = "#6dffb0";
    x.lineWidth = 7;
    x.lineJoin = "round";
    x.shadowColor = "#6dffb0";
    x.shadowBlur = 12;
    x.beginPath();
    D.forEach(([a, b], i) => {
      const X = 640 - (t - a) / 4 * 640, Y = 215 - b * 150;
      i ? x.lineTo(X, Y) : x.moveTo(X, Y);
    });
    x.stroke();
    x.shadowBlur = 0;
    tx.needsUpdate = true;
  } };
}
var ecg = (q) => {
  const b = (c, w, h) => h * Math.exp(-(((q - c) / w) ** 2));
  return q >= 1 || q < 0 ? 0 : b(0.08, 0.03, 0.16) - b(0.225, 0.012, 0.14) + b(0.255, 0.014, 1) - b(0.29, 0.015, 0.3) + b(0.55, 0.055, 0.27);
};
var PATHS = { small: [[[-1.52, 1.22], [-1.2, 1], [-0.8, 0.7], [-0.42, 0.42]], [[-1.52, 1.22], [-0.7, 1.38], [0.3, 1.3], [1.1, 1.38], [1.62, 0.95]], [[-1.52, 1.22], [-1.82, 0.8], [-1.72, 0.35], [-1.45, 0.22]]], down: [[[-0.42, 0.42], [0.05, 0.05], [0.26, -0.55], [0.3, -1.2], [0.45, -1.95]]], big: [[[0.45, -1.95], [-0.35, -1.85], [-1, -1.35], [-1.48, -0.55]], [[0.45, -1.95], [1.1, -2.1], [1.6, -1.35], [1.78, -0.4], [1.6, 0.2]]] };
var cut = (k, o = {}) => {
  const g = k.add(new T.Group()), H = makeCutHeart(g, { cells: 60, ...o });
  return [g, H];
};
var fitH = (k, g, s = 0.92, y = -0.35) => {
  g.scale.setScalar(k.tall ? s * 0.82 : s);
  g.position.y = k.tall ? -0.2 : y;
};
var createPulseFilm = makeStory([
  (k) => {
    k.title("Two pumps, side by side");
    const [g, H] = cut(k);
    k.tag(g, "Right pump", "sends used blood to the lungs", [-1.5, -0.6], [-4.2, 0.6], 0.8, "#4a6be8", { tallTo: [-1.5, -3.6] });
    k.tag(g, "Left pump", "sends fresh blood to the whole body", [1.6, -0.8], [4.3, 0.2], 3, "#ff3b34", { tallTo: [1.3, 4] });
    let l = 0;
    return (u, t) => {
      fitH(k, g);
      H.tick(clamp(t - l, 0, 0.05), t, 46);
      l = t;
    };
  },
  (k) => {
    k.title("Doors that open one way");
    const [g, H] = cut(k);
    k.tag(g, "Way in", "opens while the big room rests", [1.02, 0.28], [4.3, 1.5], 0.8, "#e0901e", { tallTo: [1.3, 4] });
    k.tag(g, "Way out", "opens while it squeezes", [0.55, 0.3], [-4.2, 1.5], 3, "#e0901e", { tallTo: [-1.4, -3.6] });
    let l = 0;
    return (u, t) => {
      fitH(k, g);
      H.tick(clamp(t - l, 0, 0.05), t, 26);
      l = t;
    };
  },
  (k) => {
    k.title("A spark starts every beat");
    const [g, H] = cut(k), sp = makeSpark(g), sc = makeScreen(2.6, 1.4);
    sc.g.scale.setScalar(0.95);
    g.add(sc.g);
    k.tag(g, "Here it starts", "about 70 times a minute", [-1.55, 1.25], [-4.3, 1.9], 0.8, "#f0b400", { tallTo: [-1.2, 4.1] });
    let l = 0;
    return (u, t) => {
      const f = clamp(t - l, 0, 0.05);
      l = t;
      fitH(k, g);
      sc.g.position.set(k.tall ? 0 : 3.9, k.tall ? -3.6 : 0.2, 0.2);
      H.tick(f, t, 30);
      sp.set(H.at);
      sc.push(ecg(H.at), t);
    };
  },
  (k) => {
    k.title("The left wall is thicker");
    const [g, H] = cut(k);
    k.tag(g, "Left: thick", "it pushes blood up to your brain and down to your toes", [1.78, -0.7], [4.4, 0.4], 0.8, "#ff3b34", { tallTo: [1.2, 4] });
    k.tag(g, "Right: thin", "the lungs are next door", [-1.52, -0.5], [-4.2, -0.2], 3, "#4a6be8", { tallTo: [-1.3, -3.6] });
    let l = 0;
    return (u, t) => {
      fitH(k, g);
      H.tick(clamp(t - l, 0, 0.05), t, 50);
      l = t;
    };
  }
]);
function makeSpark(parent) {
  const mk = (L) => L.map((p) => new T.CatmullRomCurve3(p.map((q) => V(q[0], q[1], 0.42)))), S = { small: mk(PATHS.small), down: mk(PATHS.down), big: mk(PATHS.big) }, h = [...Array(3)].map(() => halo("#ffd23f", 1, 1, 13)), fb = fibres(60, 11), v = V(), w = V();
  h.forEach((o) => parent.add(o));
  parent.add(fb.im);
  return { set(q) {
    let n = 0;
    h.forEach((o) => o.power(0));
    const run = (L, a, b, fade) => {
      if (q < a || q > fade) return;
      const u = clamp((q - a) / (b - a), 0, 1), k = 1 - clamp((q - b) / (fade - b), 0, 1);
      L.forEach((c, i) => {
        for (let j = 0; j < 10; j++) {
          const s0 = u * j / 10, s1 = u * (j + 1) / 10;
          c.getPoint(s0, v);
          c.getPoint(s1, w);
          fb.set(n++, v.x, v.y, w.x, w.y, { r: 0.035, k: 1.2, on: k * (0.35 + 0.65 * j / 10), z: 0.42, bow: 0, hex: "#ffd23f" });
        }
        c.getPoint(u, v);
        if (q < b + 0.02) {
          h[i].position.copy(v);
          h[i].power(1);
        }
      });
    };
    if (q < 1) {
      run(S.small, 0, 0.11, 0.26);
      run(S.down, 0.15, 0.22, 0.42);
      run(S.big, 0.22, 0.32, 0.55);
    }
    for (; n < 60; n++) fb.off(n);
    fb.done();
  } };
}

// app/labs/pulse-biology.js
var ROOMS = { ra: { name: "Right small room", opens: 4, top: 6, wall: 0.13, drag: 1.3, doors: 3, side: "dark" }, rv: { name: "Right big room", opens: 10, top: 25, wall: 0.26, drag: 2.3, doors: 3, side: "dark" }, la: { name: "Left small room", opens: 8, top: 10, wall: 0.15, drag: 1.3, doors: 2, side: "bright" }, lv: { name: "Left big room", opens: 80, top: 120, wall: 0.72, drag: 4.6, doors: 3, side: "bright" } };
var pressure = (r, k) => Math.round(r.top * (0.12 + 0.88 * Math.min(1, k) ** 1.3));
var RATE = 70;
var LIFE = RATE * 60 * 24 * 365.25 * 70;
var CARE = { leak: { litres: 3.1, rate: 88 }, hole: { litres: 3.4, rate: 92 }, stop: { litres: 3.8, rate: 84 }, slow: { litres: 2.6, rate: 34 } };
var WELL = { litres: 5, rate: 70 };
var DAYS = [["Standing", 70], ["Walking", 95], ["Running", 150]];
var near = (rate, need) => Math.abs(rate - need) / need < 0.24;

// app/labs/pulse-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>The heart is two pumps side by side, and its doors open only one way, so every squeeze sends the blood forward: first to the lungs, then to the whole body.</p></div>
<div><h3>How the rounds work</h3><p><b>Through the heart:</b> pupils are one red blood cell. They squeeze each room by hand until the pressure opens the door, fetch oxygen in the lung and shoot out into the body.</p><p><b>Heart workshop:</b> four sick hearts, four tools. Watch where the blood goes wrong, choose the tool, mend it.</p><p><b>Be the spark:</b> press the spark of the heart in the right rhythm while its owner stands, walks and runs.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Compare the pull:</b> which of the four rooms is the hardest to squeeze? Look at its wall.</li><li><b>Let go too early.</b> Why does the door stay shut?</li><li><b>Press the spark as fast as you can.</b> Why does the heart not follow?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why is one pump not enough? Why does the blood come back to the heart after the lungs?</li><li>What makes the sound “lub-dub”?</li><li>Which of the four repairs would a person need after a heart attack?</li></ul></div>
<div class="warn"><h3>Please note</h3><p>Some pupils know heart disease from their own family. The sick hearts here are models and tell nothing about a real person. Anyone with chest pain or who faints needs a doctor at once.</p></div>
<div><h3>Where it fits</h3><p>Middle school: the body is made of systems that work together (NGSS MS-LS1-3). High school: organs, feedback, and exercise (HS-LS1-2, HS-LS1-3). In Georgia: grade 8 and 9, blood, heart and vessels, first aid and a healthy life.</p></div>
<div><h3>What is real and what is simplified</h3><p>The pressures are textbook values for a grown-up at rest: the door to the lungs opens at about 10 mmHg and that room reaches 25; the door to the body opens at about 80 and that room reaches 120. The left wall is about three times as thick as the right one. Both sides really squeeze at the same time; the journey shows them one after the other. Most of the blood runs into the big rooms by itself, the small rooms only give the last push. The litres of the sick hearts are examples. In real operations a leaking door is mended or replaced, a hole is closed with a patch, a blocked vessel is opened with a tiny balloon and a wire mesh, and a slow heart gets a pacemaker. Used blood is painted blue only in books, on the cut-open heart too. Really it is dark red.</p></div>`;
var LEARNED = ["The heart has four rooms: two small ones that collect, two big ones that pump.", "Pressure opens the doors, and they open only one way.", "The right pump sends blood to the lungs, the left pump sends it to the whole body."];
var ASK = [{ q: "Why is the wall of the left big room so thick?", right: "It pumps blood through the whole body", wrong: ["It has to keep the blood warm", "It stores the oxygen"], why: "It needs about five times the pressure of the right one, because the way through the body is long." }, { q: "What does a door in the heart do?", right: "It lets blood through in one direction only", wrong: ["It pumps the blood", "It cleans the blood"], why: "The walls pump. The doors only stop the blood from running back. When they shut, you hear lub-dub." }, { q: "You run. Why does your heart beat faster?", right: "The muscles need more oxygen", wrong: ["The legs shake it", "The blood gets thinner"], why: "More beats bring more blood, and more blood brings more oxygen." }];
var MID = -1.05;
var RY = 3.5;
var RS = 0.86;
var LS = 0.76;
var JX = -1.4;
var JY = 3.42;
var JS = 0.96;
var WS = 0.9;
var WY = 2.62;
var HX = -1.35;
var HY = 3.52;
var HS = 1.06;
var GX = 2.95;
var GY = 1;
var GH = 3.9;
var CASES = ["leak", "hole", "stop", "slow"];
var at = (x, y) => [HX + x * HS, HY + y * HS];
var SPOT = { leak: at(1.02, 0.3), hole: at(0.3, -0.62), stop: at(2.12, -0.1), slow: at(-1.95, 1.72) };
var TOOL = { leak: "New door", hole: "Patch", stop: "Tiny balloon", slow: "Pacemaker" };
var P = V2();
var nice = (n) => {
  if (n < 1.5) return "1";
  if (n < 100) return String(Math.round(n));
  const z = Math.floor(Math.log10(n)) - 1, d = String(Math.round(n / 10 ** z));
  return (d + "0".repeat(z)).replace(/\B(?=(\d{3})+$)/g, " ");
};
var span = (n) => {
  if (n < 70) return n < 2 ? "about one second" : `${Math.round(n / 70 * 60)} seconds`;
  const m = n / 70, L = [["minute", m], ["hour", m / 60], ["day", m / 1440], ["year", m / 525960]].filter((x) => x[1] >= 0.97).pop(), v = Math.max(1, Math.round(L[1]));
  return v === 1 ? `one ${L[0]}` : `${v} ${L[0]}s`;
};
var GO = { ra: "You ride in on the blue river. First stop: the right small room!", rv: "Down into the right big room!", lung: "Up through the blue vessel, all the way to the lung!", la: "From the lung back to the heart, into the left small room!", lv: "Down into the left big room!", body: "Up and out through the big red vessel, into the body!" };
var NAMES = { lung: "The lung", body: "To the body" };
var NEXT = { ra: "rv", rv: "lung", la: "lv", lv: "body" };
var SEE = { leak: "Blood runs back through a door that does not close.", hole: "Red blood slips through the wall to the blue side.", stop: "A yellow plug blocks the vessel. A part of the muscle turns grey.", slow: "Every door works, but it beats far too slowly." };
var NO = { leak: "All its doors close well. Look again!", hole: "There is no hole in this wall. Look again!", stop: "This vessel is not blocked. Look again!", slow: "This heart does not beat too slowly. Look again!" };
var pulse_lab_default = kitLab({
  id: "pulse",
  sunny: true,
  title: "Inside the heart",
  blurb: "Travel through a living heart and squeeze it with your own hands.",
  topic: "Heart, blood and oxygen",
  subject: "Biology",
  steps: 6,
  notes,
  learned: LEARNED,
  film: { create: createPulseFilm, at: [9, 18, 28], end: 38, captions: [[0, "The heart is two pumps side by side. The right one sends blood to the lungs, the left one to the whole body."], [9, "Its doors open only one way. When the big room squeezes, the way in shuts and the way out opens."], [18, "A small spark starts every beat. It runs over the small rooms, waits a moment, and then reaches the big ones."], [28, "The left wall is much thicker, because it has to push the blood through the whole body."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["whole", "room", "lung", "cut", "spark"], { wide: 11.4, shift: -0.5, big: [0.52, 5.35, 0.9, -0.62], tall: 6.5, lift: 3.1, bounds: [9, 6, 3.1], ptall: 7.2, plift: 3, small: 0.56, phone: [0.25, 2.5, 7.9, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop } = X;
    const whole = makeWholeHeart(G.whole), room = makeRoom(G.room), sacs = makeSacs(G.lung), cut2 = makeCutHeart(G.cut), spark = makeSpark(cut2.g), me = makePass(discG.clone().scale(0.44, 0.44, 0.44)), seats = ["", "", "", ""];
    K.B.add(me.g);
    cut2.g.position.set(HX, HY, 0);
    cut2.g.scale.setScalar(HS);
    sacs.g.position.set(MID, RY, 0);
    const stand = makeStand(K.B), trip = makeTrip(cut2.g), map = makeMap(K.B), you = label(0.4, 700, 92), JV = V2(), JW = V2(), JC = V2(), track = new T2.Group();
    K.B.add(you);
    G.whole.add(track);
    mesh2(box2(5.6, 0.22, 0.14, 0.1), flesh2("#ffffff", { gloss: 0.8 }), 0, 0, 0, track);
    const run0 = mesh2(box2(1, 0.14, 0.08, 0.03).translate(0.5, 0, 0), flesh2("#ffd23f", { glow: 0.3 }), -2.7, 0, 0.07, track);
    run0.castShadow = false;
    track.position.set(MID, 0.3, 2.5);
    const big = label(0.6, 1500, 92), sub = label(0.44, 1100, 88), name = label(0.42, 1100, 88), flash = halo2("#ff8a7a", 26, 1, 13);
    K.B.add(big, sub, name, flash);
    flash.position.set(MID, RY, 2.4);
    flash.power(0);
    const tube = new T2.Group();
    K.B.add(tube);
    mesh2(box2(0.62, GH + 0.4, 0.2, 0.2), flesh2("#ffffff", { gloss: 0.9 }), 0, 0, 0, tube);
    mesh2(box2(0.36, GH, 0.06, 0.12), flesh2("#16283f", { gloss: 0.3 }), 0, 0, 0.1, tube);
    const fill = mesh2(box2(0.28, 1, 0.06, 0.04).translate(0, 0.5, 0), flesh2("#ff4a3d", { glow: 0.3 }), 0, -GH / 2 + 0.05, 0.14, tube), mark = mesh2(box2(0.78, 0.07, 0.1, 0.03), flesh2("#ffd23f", { glow: 0.5 }), 0, 0, 0.16, tube), pl = label(0.42, 700, 90), ml = label(0.32, 900, 88);
    fill.castShadow = mark.castShadow = false;
    tube.position.set(GX, GY + GH / 2, 0.1);
    K.B.add(pl, ml);
    const AIR = [[-3.75, 5.2], [1.45, 5.3], [1.65, 1.75], [-3.8, 1.7]], air = AIR.map((_, i) => H.add("a" + i, makeAir(), { kind: "drop", name: "Oxygen" }));
    const tools = CASES.map((k) => H.add("t-" + k, makeTool(k), { kind: "drop", name: TOOL[k], again: true })), inHeart = Object.fromEntries(CASES.map((k) => {
      const m = makeTool(k);
      m.scale.setScalar(k === "slow" ? 0.95 : k === "stop" ? 0.62 : 0.62);
      m.visible = false;
      G.cut.add(m);
      return [k, m];
    })), wire = mesh2(new T2.BufferGeometry(), flesh2("#33404f", { gloss: 1 }), 0, 0, 0, G.cut), stitch = crowd2(14, new T2.SphereGeometry(1, 10, 8), flesh2("#fff", { inst: true }), G.cut), ring = mesh2(new T2.TorusGeometry(0.62, 0.05, 12, 50), new T2.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false, transparent: true, depthTest: false }), 0, 0, 1, G.cut);
    ring.renderOrder = 13;
    ring.castShadow = false;
    wire.frustumCulled = false;
    wire.userData.fit = false;
    const node = H.add("node", (() => {
      const w = new T2.Group();
      w.userData = { mouth: 1.2, hit: [0.75, 1.4] };
      return w;
    })(), { kind: "tap", name: "Press the spark", contact: false, quiet: true }), nb = mesh2(new T2.SphereGeometry(0.19, 26, 20), flesh2("#ffd23f", { glow: 0.5, gloss: 1.2 }), 0, 0, 0, G.spark), nh = halo2("#ffd23f", 1.7, 1, 12), screen = makeScreen(2.9, 1.5), run = makeRunner(), bar = new T2.Group();
    G.spark.add(nh, screen.g, run.g, bar);
    {
      const [x, y] = at(-1.52, 1.22);
      nb.position.set(x, y, 0.62);
      nh.position.set(x, y, 0.7);
    }
    screen.g.position.set(3.62, 4.75, 0);
    run.g.position.set(2.75, 0, 0.4);
    run.g.scale.setScalar(0.86);
    const BW = 4.6;
    mesh2(box2(BW + 0.2, 0.36, 0.12, 0.1), flesh2("#ffffff", { gloss: 0.8 }), 0, 0, 0, bar);
    const zone = mesh2(box2(1, 0.26, 0.06, 0.03), flesh2("#38c878", { glow: 0.25 }), 0, 0, 0.07, bar), ptr = mesh2(new T2.ConeGeometry(0.24, 0.46, 28), flesh2("#ff4a3d", { glow: 0.3 }), 0, 0.44, 0.12, bar);
    ptr.rotation.z = Math.PI;
    bar.position.set(HX, 0.1, 2.7);
    zone.castShadow = ptr.castShadow = false;
    let id = "ra", from = "", to = "", at3 = 0, kk = 0, lt = 0, zoom = 0, press = 0, fly = 0, list = [], ci = 0, kase = "", wrong = 0, time = 0, mend = 0, put2 = 0, last = -9, gaps = [], rate = 0, day = 0, clock = 0, good = 0, extra = 0, inn = 0, tries = 0, lead = 0;
    const isRoom = (p) => p in ROOMS, meT = () => K.target(MID, RY + 0.4, { r: 1.6, z: 0.2, label: "you, the blood cell" }), heartT = () => K.target(HX + 0.1, HY + 0.4, { r: 3.4, z: 0.4, label: "the heart" }), got = () => seats.filter(Boolean).length;
    const fit = (r) => {
      if (r === "lung" || r === "body") return;
      const q = ROOMS[r];
      room.use(q.wall, q.doors, q.side === "bright");
      room.squeeze = room.open = room.flow = 0;
    }, enter = (r) => {
      id = r;
      S.sq = 0;
      kk = 1;
      fit(r);
      K.show("cut", r === "lung" ? "lung" : "room");
      c.go(r);
    }, ride = (a, b) => {
      if (S.mode !== "in") return;
      from = a;
      to = b;
      at3 = 0;
      K.show("cut", a === "lung" ? "lung" : "room");
      cut2.auto = false;
      cut2.at = 1;
      c.go("go-" + b);
    }, LEG = () => {
      const d = isRoom(from) ? 1.15 : 0, o = d + (from ? 0.95 : 0), w = o + (to === "lung" || to === "body" ? 2.6 : 1.9), h = w + 0.35;
      return [d, o, w, h, to === "body" ? h : h + 0.95];
    }, clean = () => {
      zoom = press = fly = mend = put2 = 0;
      seats.fill("");
      kk = 0;
      from = to = "";
      id = "ra";
      cut2.leak = cut2.hole = cut2.stop = cut2.dead = 0;
      cut2.auto = true;
      for (const k of CASES) inHeart[k].visible = false;
      lead = 0;
      S.sq = 0;
    };
    const sick = () => {
      kase = list[ci];
      clean();
      cut2.leak = kase === "leak" ? 1 : 0;
      cut2.hole = kase === "hole" ? 1 : 0;
      cut2.stop = cut2.dead = kase === "stop" ? 1 : 0;
      tries = 0;
      c.go("look");
    }, beat = () => {
      if (!["learn", "live"].includes(S.phase)) return;
      if (cut2.at < 0.5) {
        extra++;
        c.sound.pop(150, 0.1, 0.6);
        c.note("Too early! After every beat the heart needs a short rest.", 2.5);
        return;
      }
      const now = S.now, g = now - last;
      if (last > 0 && g < 3) {
        gaps.push(g);
        if (gaps.length > 3) gaps.shift();
      }
      last = now;
      cut2.dur = clamp2(g * 0.8 || 0.62, 0.32, 0.62);
      cut2.fire();
      S.n = (S.n || 0) + 1;
      if (S.phase === "learn" && S.n >= 3) {
        S.go = 1.3;
      }
      c.refresh();
    };
    const sq = (r, step, first, more) => ({ step, hint: () => S.sq > 0.25 ? press >= ROOMS[r].opens ? "The door opens!" : `${press} mmHg. The door opens at ${ROOMS[r].opens}.` : S.t < 7 && first ? first : more, hand: { name: "Squeeze the room", a: [MID + (2.35 + ROOMS[r].wall) * RS, RY - 0.1], b: [MID + 0.8, RY - 0.1], z: 0.9, drag: ROOMS[r].drag, need: 0.93, size: 0.84, move: (k) => {
      S.sq = k;
    }, release: () => {
      c.note("Too soft! The door stays shut.", 2.5);
    }, run: () => {
      S.sq = 1;
      ride(r, NEXT[r]);
    } }, buttons: [["Squeeze", () => c.hand().auto(), true]], stuck: "Drag the round handle to the middle of the room." });
    return {
      first: "in",
      views: (m) => m,
      modes: { in() {
        clean();
        K.show("whole");
        c.go("b1");
      }, fix() {
        list = shuffle(CASES);
        ci = wrong = time = 0;
        K.show("cut");
        sick();
      }, spark() {
        clean();
        K.show("cut", "spark");
        cut2.auto = false;
        cut2.at = 1;
        last = -9;
        gaps = [];
        rate = day = clock = good = extra = 0;
        S.n = 0;
        S.go = 0;
        c.go("learn");
      } },
      phases: {
        b1: { step: 1, hint: "This is a living heart. How many rooms does it have inside?", buttons: [["One room", c.bet("q1", 0, "open")], ["Two rooms", c.bet("q1", 0, "open")], ["Four rooms", c.bet("q1", 1, "open")]] },
        open: { step: 1, hint: "Let us look inside and count! Open the heart like a door.", enter: () => {
          K.show("whole", "cut");
          cut2.auto = true;
        }, hand: { name: "Open the heart", a: [JX + 1.35, 2.9], b: [JX - 2.5, 2.9], z: 2, stay: true, drag: 3, size: 0.84, move: (k) => {
          zoom = k;
        }, run: () => {
          zoom = 1;
          ride("", "ra");
        } }, buttons: [["Open it", () => c.hand().auto(), true]], stuck: "Drag the round handle on the heart to the left." },
        ra: sq("ra", 2, "You are the red blood cell! This is the first room, a small one. Squeeze its wall and look at the door.", "Squeeze the wall until the door opens!"),
        rv: sq("rv", 3, "The second room is a big one. The door behind you has slammed shut: lub! Squeeze harder!", "Squeeze harder! The next door leads to the lungs."),
        ...Object.fromEntries([["ra", 2], ["rv", 3], ["lung", 4], ["la", 5], ["lv", 5], ["body", 6]].map(([k, step]) => ["go-" + k, { step, quiet: true, hint: () => at3 === 0 && isRoom(from) ? "The door is open. Through with you!" : GO[k] }])),
        lung: { step: 4, items: () => air.map((_, i) => "a" + i).filter((_, i) => !S["g" + i]), next: () => {
          const i = [0, 1, 2, 3].find((j) => !S["g" + j]);
          return i === void 0 ? null : { key: "a" + i, to: meT() };
        }, enter: () => {
          for (let i = 0; i < 4; i++) S["g" + i] = 0;
        }, hint: () => got() >= 4 ? "All four seats are full. See how bright red you are now!" : got() ? `${got()} of 4 seats are full. More oxygen!` : "You are in the lung. Every bubble around you is full of air. Fill your four seats with oxygen!", buttons: () => got() >= 4 ? [] : [["Take one", () => {
          const i = [0, 1, 2, 3].find((j) => !S["g" + j]);
          if (i !== void 0) H.auto("a" + i, meT());
        }, "aid"]], stuck: "Drag the blue oxygen to the red blood cell." },
        la: sq("la", 5, "Back in the heart, on the left side! This is room three, small again.", "Squeeze the wall until the door opens!"),
        lv: sq("lv", 5, "Room four, the strongest of all. Look how thick its wall is! It needs a lot of force.", "Pull with all your strength! The door opens only at 80."),
        fly: { step: 6, hint: () => fly > 0.8 ? "And it never takes a day off." : fly > 0.3 ? "Beat after beat after beat …" : "You are on your way through the body! That was one single beat. Turn the time forward and count the others.", enter: () => {
          K.show("whole", "cut");
          fly = 0;
          cut2.auto = true;
        }, hand: { name: "Turn the time forward", a: [MID - 2.7, 0.34], b: [MID + 2.7, 0.34], z: 2.75, stay: true, drag: 3.6, size: 0.84, move: (k) => {
          fly = Math.max(fly, k);
        }, run: () => {
          fly = 1;
          c.go("home");
        } }, buttons: [["Turn the time forward", () => c.hand().auto(), true]], stuck: "Drag the round handle along the white bar to the right." },
        home: { step: 6, quiet: true, hint: "More than two billion beats in a long life, and nobody has to think of it." },
        look: { items: () => CASES.map((k) => "t-" + k), next: () => ({ key: "t-" + kase, to: heartT() }), hint: () => tries > 1 || S.t > 14 ? `Patient ${ci + 1} of 4. ${SEE[kase]} Which tool helps?` : `Patient ${ci + 1} of 4. Watch the blood. What is wrong here? Bring the right tool!`, buttons: () => CASES.map((k) => [TOOL[k], () => H.auto("t-" + k, heartT()), "aid"]), stuck: "Watch the balls of blood and the doors, then drag a tool to the heart." },
        mend: { hint: () => ({ leak: "Sew the new door in. Rub to and fro!", hole: "Press the patch on the hole and keep pressing!", stop: "Blow the tiny balloon up. Pull!", slow: "Lead the wire into the big room." })[kase], hand: [{ kind: "rub", name: "Sew it in", when: () => kase === "leak", at: SPOT.leak, z: 1.3, hit: 1, len: 6.5, span: 0.6, move: (k) => {
          mend = k;
        }, run: () => fixed() }, { kind: "hold", name: "Press and keep pressing", when: () => kase === "hole", at: SPOT.hole, z: 1.3, hit: 0.9, r: 0.62, secs: 2.4, move: (k) => {
          mend = k;
        }, run: () => fixed() }, { name: "Blow it up", when: () => kase === "stop", a: [SPOT.stop[0] + 0.3, SPOT.stop[1]], b: [SPOT.stop[0] + 2, SPOT.stop[1]], z: 1.3, stay: true, drag: 3.2, move: (k) => {
          mend = k;
        }, run: () => fixed() }, { name: "Lead the wire", when: () => kase === "slow", a: [SPOT.slow[0] + 0.3, SPOT.slow[1] - 0.2], b: at(-0.36, -1.15), z: 1.3, stay: true, drag: 2, size: 0.62, move: (k) => {
          mend = lead = k;
        }, run: () => fixed() }], buttons: [["Do it", () => c.hand(CASES.indexOf(kase)).auto(), true]], stuck: "Use the round handle on the heart." },
        well: { quiet: true, hint: () => ({ leak: "The door closes again. No blood runs back!", hole: "The wall is whole. Red and blue stay apart.", stop: "The blood is back, and the muscle turns red again.", slow: "Tick, tick, tick: the little box now gives the beat." })[kase] },
        learn: { items: ["node"], next: () => ({ key: "node", to: K.target(nb.position.x, nb.position.y - 0.6) }), hint: () => S.n ? `${S.n} of 3. Watch the spark: first the small rooms, a short wait, then the big ones.` : "A small spark starts every beat of your heart. Now you are the spark! Press the yellow point.", buttons: [["Beat", beat, "aid"]], stuck: "Press the yellow point at the top left of the heart." },
        live: { items: ["node"], hint: () => {
          const [n, q] = DAYS[day], d = rate ? near(rate, q) ? "Perfect!" : rate < q ? "Faster!" : "Slower!" : "Press the yellow point!";
          return `${n}: he needs ${q} beats a minute. ${d}`;
        }, buttons: [["Beat", beat, "aid"]], stuck: "Press the yellow point again and again. The arrow must stay in the green." },
        done: {}
      },
      targets: (i) => /^a\d/.test(i.key) ? S.phase === "lung" ? [meT()] : [] : i.key.startsWith("t-") ? S.phase === "look" ? [heartT()] : [] : [],
      onDrop(i) {
        if (/^a\d/.test(i.key)) {
          S["g" + i.key[1]] = 1;
          const n = seats.findIndex((v) => !v);
          seats[n] = "o";
          rg.hit(MID, RY, 0.6, 1.7, "#8fd0ff", 0.6);
          pop(MID, RY, 0.8, 16, ["#27a3ff", "#ffffff"], 2.6, 0.1, 0.7);
          c.sound.note(392 * 2 ** ([0, 4, 7, 12][n] / 12), 0.12, 1.3);
          if (n >= 3) S.go = 2.4;
          c.relay();
          c.refresh();
        } else if (i.key.startsWith("t-")) {
          const k = i.key.slice(2);
          if (k !== kase) {
            wrong++;
            tries++;
            c.sound.pop(140, 0.2, 0.7);
            c.note(NO[k], 3.5);
            c.refresh();
            return;
          }
          put2 = 1e-3;
          mend = 0;
          c.chord(true, 440);
          c.go("mend");
        }
      },
      onTap(i) {
        if (i.key === "node") beat();
      },
      layout: (q) => K.layout(q),
      tick(f, t, p) {
        X.tick(f, t);
        S.now = (S.now || 0) + f;
        const z = c.narrow ? 1.6 : 1;
        if (S.z !== z) {
          S.z = z;
          for (const l of [big, sub, pl, ml, name, you]) {
            const q = l === big || l === sub ? z > 1 ? 1.2 : 1 : z;
            l.scale.multiplyScalar(q / (l.zz || 1));
            l.zz = q;
          }
        }
        let lk = K.look(MID, 3), wow = 0;
        const travel = S.mode === "in";
        S.fl = Math.max(0, (S.fl || 0) - f * 1.5);
        flash.power(S.fl * 0.45);
        if (S.go) {
          S.go -= f;
          if (S.go <= 0) {
            S.go = 0;
            if (p === "lung") ride("lung", "la");
            else if (p === "learn") {
              day = clock = good = 0;
              gaps = [];
              c.go("live");
            }
          }
        }
        const on = p.startsWith("go-"), out = p === "fly" || p === "home" || p === "done", L = on ? LEG() : null, q3 = !on ? 0 : S.t < L[0] ? 0 : S.t < L[1] ? 1 : S.t < L[3] ? 2 : 3, inRoom = travel && isRoom(p), inLung = travel && p === "lung";
        let u = 0;
        if (on) {
          u = q3 === 2 ? ease2(clamp2((S.t - L[1]) / (L[2] - L[1]), 0, 1)) : q3 > 2 ? 1 : 0;
          kk = q3 === 0 ? 1 : q3 === 1 ? 1 - (S.t - L[0]) / 0.95 : q3 === 2 ? 0 : (S.t - L[3]) / 0.95;
          if (q3 !== at3) {
            at3 = q3;
            if (q3 === 2) {
              cut2.dur = 1.9;
              cut2.fire();
              c.sound.pop(62, 0.3, 0.7);
            }
            if (q3 === 3 && to !== "body") {
              id = to;
              fit(to);
              c.sound.note(523, 0.1, 0.8);
            }
            if (q3 === 1) c.sound.pop(74, 0.3, 0.8);
            c.refresh();
          }
        }
        const here = on && q3 < 2 ? from : on ? to : id, ks = ease2(clamp2(kk, 0, 1)), lung = here === "lung", trav = travel && p !== "b1";
        const cl = !travel ? 1 : p === "b1" ? 0 : p === "open" ? zoom : out ? p === "fly" ? 1 - ease2(clamp2(S.t / 1.5, 0, 1)) : 0 : 1;
        if (travel) {
          const M = c.narrow ? [1.95, 6.78, 0.3] : [4.62, 5.12, 0.325];
          G.whole.visible = cl < 1;
          G.cut.visible = cl > 0.03;
          const o = ease2(clamp2(cl, 0, 1)), s0 = mix2(0.7 * WS / 0.95, JS, o), y0 = mix2(WY + 0.22, JY, o);
          cut2.g.scale.setScalar(mix2(s0, M[2], ks));
          cut2.g.position.set(mix2(JX, M[0], ks), mix2(y0, M[1], ks), mix2(mix2(-0.75, 0, o), -0.45, ks));
          trip.g.visible = o > 0.9;
          for (const i of [2, 3, 4]) cut2.tubes[i].visible = !trip.g.visible;
          map.set(ease2(clamp2((ks - 0.6) / 0.4, 0, 1)), M[0] + 1.42 * M[2], M[1] + 0.22 * M[2], 7.3 * M[2], 6.3 * M[2], -0.75);
          stand.g.visible = ks < 0.98;
          const e = 1 - ease2(clamp2(ks * 2.2, 0, 1)), sw = mix2(WS, JS, o);
          stand.set(JX + mix2(0.52, 0.55, o) * sw, mix2(WY - 1.35 * WS, JY - 1.9 * JS, o));
          stand.g.scale.setScalar(Math.max(0.01, e));
          if (kk > 0.98) {
            S.cf = (S.cf || 0) + f;
            if (S.cf > 0.1) {
              cut2.tick(S.cf, t, 60);
              S.cf = 0;
            }
          } else if (G.cut.visible) cut2.tick(f, t, 50);
          spark.set(2);
          if (G.whole.visible) {
            const k = out ? fly : 0, hz = out ? mix2(1.1, 2.6, k) : 1.1;
            S.ph = ((S.ph || 0) + f * hz) % 1;
            const b = Math.exp(-(((S.ph - 0.25) / 0.13) ** 2)) - 0.5 * Math.exp(-(((S.ph - 0.06) / 0.06) ** 2));
            whole.beat(b, -b);
            if (S.ph < 0.12 && (S.wh || 0) > 0.8) {
              c.sound.pop(62, 0.3, 0.7);
            }
            if (S.ph >= 0.42 && S.wp < 0.42) c.sound.pop(84, 0.16, 0.6);
            S.wh = S.ph;
            S.wp = S.ph;
            whole.open(cl);
            whole.g.scale.setScalar(WS);
            whole.g.position.set(JX, WY, 0);
            track.visible = p === "fly" || p === "home";
            run0.scale.x = Math.max(1e-3, k * 5.4);
            wow = 0.3;
          }
          big.visible = sub.visible = out;
          if (out) {
            const n = LIFE ** fly;
            if (c.narrow) {
              big.position.set(MID, 6.95, 0.6);
              sub.position.set(MID, 6.36, 0.6);
            } else {
              big.position.set(3, 5.1, 0.6);
              sub.position.set(3, 4.5, 0.6);
            }
            big.say(`${nice(n)} ${n < 1.5 ? "beat" : "beats"}`);
            sub.say(span(n));
            if (p === "home" && S.t > 3.4) {
              c.addRun({ k: "in", n: 1 });
              c.win({ in: 1, n: 1 });
            }
          }
        } else {
          map.set(0, 0, 0, 1, 1, 0);
          trip.g.visible = false;
          for (const i of [2, 3, 4]) cut2.tubes[i].visible = true;
          cut2.g.position.set(HX, HY, 0);
          cut2.g.scale.setScalar(HS);
          stand.g.visible = true;
          stand.g.scale.setScalar(1);
          stand.set(HX + 0.55 * HS, HY - 1.9 * HS);
        }
        const hp = (x, y, z2, o) => o.set(cut2.g.position.x + x * cut2.g.scale.x, cut2.g.position.y + y * cut2.g.scale.x, z2);
        you.visible = me.g.visible = false;
        map.shine(0);
        if (trav && !out && p !== "open") {
          const A = PLACE[here] || PLACE.ra;
          hp(A[0], A[1], 0.9, JV);
          JC.set(mix2(JV.x, MID, ks), mix2(JV.y, RY, ks), mix2(0.9, 0, ks));
          const gs = Math.exp(mix2(Math.log(0.05), 0, ks)), shut = kk < 0.02 || here === "body";
          G.room.visible = !shut && isRoom(here);
          G.lung.visible = !shut && lung;
          if (kk > 0.5) map.shine((ks - 0.5) * 2, hp(A[0], A[1], 0, JW), JC, (lung ? 2.6 * LS : (2.45 * (1 - 0.34 * room.squeeze) + (ROOMS[here]?.wall || 0)) * RS) * gs);
          const th = on && q3 === 0, dr = th ? ease2(clamp2(S.t / 1, 0, 1)) : on && q3 === 1 ? 1 : 0;
          let mx = 0, my = 0, mz = 0, ms = 1;
          if (G.room.visible) {
            const R = ROOMS[here];
            if (inRoom) {
              const h = c.hand();
              if (!h.held && !h.done) S.sq *= Math.exp(-6 * f);
            } else S.sq = th ? 1 : Math.max(0, S.sq - f * 1.2);
            room.squeeze += (S.sq - room.squeeze) * damp2(14, f);
            press = pressure(R, room.squeeze);
            const op = inRoom ? press >= R.opens ? 1 : 0 : dr > 0 && q3 < 2 ? 1 : 0;
            if (op && !S.op) {
              c.sound.pop(120, 0.22, 0.8);
              rg.hit(MID, RY, -2, 2.2, "#ffe0d0", 0.6);
              c.refresh();
            }
            if (!op && S.op) c.sound.pop(70, 0.3, 0.7);
            S.op = op;
            if (Math.abs(press - (S.pp || 0)) >= 1) {
              S.pp = press;
              c.refresh();
            }
            room.open += (op - room.open) * damp2(11, f);
            room.bulge = op ? 0 : room.squeeze * 1.6;
            room.flow = th || on && q3 === 1 ? 1.15 : op ? 0.5 : 0;
            room.g.position.copy(JC);
            room.g.scale.setScalar(RS * gs);
            room.tick(f, t);
            const d = dr || room.squeeze * 0.16;
            mx = Math.sin(t * 1.1) * 0.07 * (1 - d);
            my = Math.sin(t * 1.5) * 0.08 * (1 - d) - 1.25 * (1 - d) * (1 - 0.3 * room.squeeze);
            mz = mix2(0.3, -1.7, d);
            ms = mix2(0.66, 0.74, d);
            wow = th ? 0.7 : room.squeeze * 0.5;
          } else if (G.lung.visible) {
            sacs.g.position.copy(JC);
            sacs.g.scale.setScalar(LS * gs);
            sacs.tick(t);
            mx = Math.sin(t * 0.9) * 0.06;
            my = Math.sin(t * 1.4) * 0.08;
            mz = 0.35;
            ms = 1.04;
            if (inLung) AIR.forEach(([x, y], i) => {
              air[i].pos && K.at(air[i], x + Math.sin(t * 0.9 + i) * 0.08, y - 0.24 + Math.cos(t * 1.1 + i * 2) * 0.08, 0.8, H.held !== air[i] && H.busy !== air[i]);
            });
          }
          const way = on ? to : "";
          if (on && q3 === 2 || !on && kk < 0.02) trip.way(to || "ra", u, JW);
          else JW.set(A[0], A[1], 0);
          hp(JW.x, JW.y, 1.15, JW);
          const kz = shut ? 0 : ks;
          me.g.visible = true;
          me.g.position.set(mix2(JW.x, JC.x + mx * RS, kz), mix2(JW.y, JC.y + my * RS, kz), mix2(1.15, mz, kz));
          me.g.scale.setScalar(mix2(0.4, ms * (lung ? 1 : RS + 0.06), kz));
          you.visible = on && kk < 0.25;
          you.position.set(me.g.position.x - (c.narrow ? 1.5 : 1.25), Math.min(c.narrow ? 9 : 5.45, me.g.position.y + 0.4), 1.6);
          you.say("This is you");
          trip.tick(t, way && q3 >= 1 && q3 < 3 ? way : "", u, on && q3 >= 1 && to !== "body" ? PLACE[to] : !on || q3 === 0 ? A : null, kk < 0.5);
          lk = on && kk < 0.5 ? K.look(me.g.position.x, me.g.position.y) : K.look(MID, RY);
        } else {
          G.room.visible = G.lung.visible = false;
          if (travel) trip.tick(t, "", 0, null, true);
        }
        if (on && S.t >= L[4]) {
          if (to === "body") c.go("fly");
          else {
            S.sq = 0;
            kk = 1;
            c.go(to);
          }
        }
        if (travel) {
          ring.visible = wire.visible = false;
          if (!S.st0) {
            S.st0 = 1;
            for (let i = 0; i < 14; i++) stitch.off(i);
            stitch.done();
          }
        }
        me.tick(f, t, seats, 0);
        const show = inRoom && isRoom(id);
        tube.visible = pl.visible = ml.visible = show;
        if (show) {
          const r = ROOMS[id], k = clamp2(press / r.top, 0, 1);
          fill.scale.y = Math.max(0.01, k * (GH - 0.1));
          const ym = GY + 0.05 + r.opens / r.top * (GH - 0.1);
          mark.position.y = ym - GY - GH / 2;
          pl.position.set(GX, GY + GH + 0.55, 0.4);
          pl.say(`${press} mmHg`);
          ml.position.set(GX + (c.narrow ? -0.25 : 1.12), ym + (c.narrow ? 0.32 : 0), 0.5);
          ml.say("door opens");
          name.position.set(MID, 0.12, 2.9);
          name.say(r.name);
        } else if (inLung) {
          name.position.set(MID, 0.12, 2.9);
          name.say("In the lung");
        } else if (on) {
          name.position.set(MID, 0.12, 2.9);
          const n = q3 === 0 ? id : to;
          name.say(ROOMS[n]?.name || NAMES[n]);
        }
        name.visible = inRoom || inLung || on;
        if (G.cut.visible && !travel) {
          const shop = S.mode === "fix";
          if (shop) {
            if (p === "look" || p === "mend") time += f;
            const m = p === "mend" || p === "well" || p === "done" ? p === "mend" ? mend : 1 : 0;
            cut2.leak = kase === "leak" ? 1 - m : 0;
            cut2.hole = kase === "hole" ? 1 - m : 0;
            cut2.stop = kase === "stop" ? 1 - m : 0;
            cut2.dead += ((kase === "stop" ? 1 - (p === "well" || p === "done" ? 1 : m * 0.3) : 0) - cut2.dead) * damp2(1.6, f);
            const rt = kase === "slow" && (p === "look" || p === "mend") ? CARE.slow.rate : p === "well" || p === "done" ? WELL.rate : CARE[kase]?.rate || 70, ev = cut2.tick(f, t, rt * 0.62);
            spark.set(2);
            if (ev) c.sound.pop(ev === "lub" ? 62 : 84, ev === "lub" ? 0.26 : 0.16, 0.6);
            if (put2) put2 = Math.min(1, put2 + f * 2.4);
            tools.forEach((it, i) => {
              K.at(it, c.narrow ? [-3.4, -2.2, 1, 2.2][i] : [-4.45, -3.2, 0.95, 2.25][i], 0.02, 2, false);
            });
            for (const k of CASES) {
              const o = inHeart[k], on2 = put2 > 0 && k === kase;
              o.visible = on2;
              if (!on2) continue;
              const [x, y] = SPOT[k], e = ease2(put2);
              o.position.set(x, y - (k === "stop" ? 0.19 : k === "slow" ? 0.34 : 0.29) + (1 - e) * 0.8, k === "slow" ? 0.5 : 0.55 + (1 - e));
              if (k === "stop") {
                o.rotation.z = 1.45;
                o.position.set(x + 0.2, y - 0.06, 0.52);
                o.scale.set(0.62, 0.62 * mix2(0.55, 1.15, m), 0.62 * mix2(0.55, 1.15, m));
              }
            }
            const L2 = kase === "slow" && put2 ? Math.max(0.02, p === "mend" ? lead : 1) : 0;
            wire.visible = L2 > 0.015;
            if (wire.visible && Math.abs(L2 - (S.wl || 0)) > 0.015) {
              S.wl = L2;
              const a = SPOT.slow, b = at(-1.36, 1.3), d = at(-1.05, 0.3), e = at(-0.36, -1.15), cv = new T2.CatmullRomCurve3([V2(a[0] + 0.1, a[1], 0.5), V2(b[0], b[1], 0.55), V2(d[0], d[1], 0.5), V2(e[0], e[1], 0.45)]), pts = [...Array(14)].map((_, i) => {
                const q = cv.getPoint(L2 * i / 13);
                return [q.x, q.y, q.z];
              });
              wire.geometry.dispose();
              wire.geometry = sweep2(pts, 0.045, { seg: 60, round: 10 });
            }
            for (let i = 0; i < 14; i++) {
              const on2 = kase === "leak" && put2 && m > i / 14, a = i / 14 * 6.283, [x, y] = SPOT.leak;
              on2 ? stitch.set(i, x + Math.cos(a) * 0.26, y + Math.sin(a) * 0.26, 0.68, 0.032, "#2f62d9") : stitch.off(i);
            }
            stitch.done();
            ring.visible = p === "look" && (tries > 1 || S.t > 14);
            if (ring.visible) {
              const [x, y] = kase === "slow" ? at(-1.52, 1.22) : SPOT[kase];
              ring.position.set(x, y, 1);
              ring.scale.setScalar(1 + 0.1 * Math.sin(t * 5));
            }
            big.visible = sub.visible = true;
            const li = p === "well" || p === "done" ? WELL.litres : mix2(CARE[kase]?.litres || 5, WELL.litres, m);
            big.position.set(3.35, 5.75, 0.4);
            sub.position.set(3.35, 5.18, 0.4);
            big.say(`${li.toFixed(1)} litres`);
            sub.say("to the body each minute");
            if (p === "well" && S.t > 3.2) {
              ci++;
              if (ci >= 4) {
                ci = 3;
                const s = Math.max(1, Math.round(time));
                c.addRun({ k: "fix", n: s });
                c.win({ fix: 1, n: s, wrong });
              } else {
                S.fl = 0.5;
                sick();
              }
            }
            wow = p === "well" ? 0.8 : 0;
          } else {
            const live = p === "live";
            cut2.leak = cut2.hole = cut2.stop = cut2.dead = 0;
            ring.visible = wire.visible = false;
            for (const k of CASES) inHeart[k].visible = false;
            for (let i = 0; i < 14; i++) stitch.off(i);
            stitch.done();
            const g = S.now - last, est = gaps.length ? 60 / (gaps.reduce((a, b) => a + b, 0) / gaps.length) : 0;
            rate = gaps.length ? Math.min(est, 60 / Math.max(0.01, g) * 1.15) : 0;
            if (g > 2.6) gaps = [];
            const ev = cut2.tick(f, t, p === "done" ? 70 : 70);
            if (p === "done" && cut2.at >= 1.35) cut2.fire();
            if (ev) c.sound.pop(ev === "lub" ? 62 : 84, ev === "lub" ? 0.3 : 0.18, 0.6);
            spark.set(cut2.at);
            screen.push(ecg(cut2.at), t);
            const need = DAYS[day][1], ok = live && rate && near(rate, need);
            if (live) {
              clock += f;
              if (ok) good += f;
              const d = Math.min(2, Math.floor(clock / 14));
              if (d !== day) {
                day = d;
                c.sound.note(660, 0.12, 1.3);
                c.refresh();
              }
              const s = Math.floor(clock * 2);
              if (s !== S.ts) {
                S.ts = s;
                c.refresh();
              }
              if (clock >= 42) {
                const n = Math.round(good);
                c.addRun({ k: "spark", n });
                c.win({ spark: 1, n });
              }
            }
            bar.visible = live;
            run.g.visible = true;
            const X0 = (v) => clamp2((v - 30) / 170, 0, 1) * BW - BW / 2;
            zone.scale.x = X0(need * 1.24) - X0(need * 0.76);
            zone.position.x = (X0(need * 1.24) + X0(need * 0.76)) / 2;
            ptr.position.x += (X0(rate || 30) - ptr.position.x) * damp2(9, f);
            run.set?.(live ? [0, 0.35, 1][day] : 0, live && rate < need * 0.76 ? 0.8 : 0);
            run.tick?.(f, t);
            K.at(node, nb.position.x, nb.position.y - 0.6, 0.9);
            const q = cut2.at < 0.1 ? 1.5 : 1 + 0.1 * Math.sin(t * 5);
            nb.scale.setScalar(q);
            nh.power(cut2.at < 0.12 ? 1.4 : 0.5 + 0.2 * Math.sin(t * 5));
            big.visible = live;
            sub.visible = false;
            big.position.set(3.62, 6, 0.4);
            big.say(`${Math.round(rate)} a minute`);
            wow = ok ? 0.6 : 0.1;
          }
          lk = K.look(HX, HY);
        }
        K.dim(f, 0.04);
        void P;
        void lead;
        void WAYS;
        void lt;
        void inn;
        return { look: p === "done" ? null : lk, wow };
      },
      over: (r) => r.in ? "You travelled through all four rooms!" : r.fix ? r.wrong ? `All four hearts are well again. Wrong tools: ${r.wrong}.` : "All four hearts are well again, without one mistake!" : r.n >= 34 ? "What a rhythm! He never ran out of breath." : r.n >= 18 ? "Well done! His heart kept up most of the time." : "Not so easy to be a heart, is it?",
      after: (r) => r.in ? [["Heart workshop", "fix"], ["Be the spark", "spark"], ["Again", "in"]] : r.fix ? [["Again", "fix"], ["Be the spark", "spark"]] : [["Again", "spark"], ["Heart workshop", "fix"]],
      next: [["Heart workshop", "Four sick hearts, four tools", "fix", "fix"], ["Be the spark", "Standing, walking, running", "spark", "spark"], ["How does it work?", "Rooms, doors and a spark", "film"]],
      card: (r) => r.in ? { big: "4 rooms", n: 4, unit: "", label: "and you squeezed each one", say: S.q1 ? "You knew that there are four." : "Two small ones collect the blood, two big ones pump it.", bars: [["Left big room", 120, "#ff3b34"], ["Right big room", 25, "#4a6be8"], ["Left small room", 10, "#ff8a7a"], ["Right small room", 6, "#8fa6ff"]].map(([name2, v, fill2], i) => ({ name: name2, v, text: `${v} mmHg`, fill: fill2, main: !i })), ask: ASK[0] } : r.fix ? { n: r.n, unit: "s", label: "for four operations", say: ((b) => r.n <= (b ?? 1e9) ? "The best time in this class!" : `The best time in this class: ${b} s.`)(c.best("fix", true)), bars: list.map((k, i) => ({ name: TOOL[k], v: CARE[k].litres, text: `${CARE[k].litres.toFixed(1)} → 5.0 L`, fill: ["#3aa6a0", "#f0b97a", "#4fb8ff", "#8a949e"][CASES.indexOf(k)], main: !i })), ask: ASK[1] } : { n: r.n, unit: "s", label: "in the right rhythm, of 42", say: ((b) => r.n >= (b ?? 0) ? "The best rhythm in this class!" : `The best in this class: ${b} s.`)(c.best("spark")), bars: DAYS.map(([name2, v], i) => ({ name: name2, v, text: String(v), fill: ["#4a6be8", "#38c878", "#ff4a3d"][i], main: i === 2 })), ask: ASK[2] },
      stats: () => S.mode === "fix" ? [[`${Math.round(time)} s`, "time"], [`${Math.min(4, ci + 1)} / 4`, "patient"], [String(wrong), "wrong tools"]] : S.mode === "spark" ? [[S.phase === "live" ? String(DAYS[day][1]) : "–", "beats needed"], [rate ? String(Math.round(rate)) : "–", "your beats"], [`${Math.round(good)} s`, "in the green"]] : [[`${["fly", "home", "done"].includes(S.phase) ? 4 : ["b1", "open"].includes(S.phase) ? 0 : { ra: 1, rv: 2, lung: 2, la: 3, lv: 4 }[id] || 0} / 4`, "rooms"], [`${got()} / 4`, "seats with oxygen"], [isRoom(S.phase) ? `${press}` : "–", "pressure, mmHg"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "in" ? ["Through the heart", "✓", 60, "#ff3b34"] : r.k === "fix" ? ["Heart workshop", `${r.n} s`, 3e3 / Math.max(30, r.n), "#3aa6a0"] : ["Be the spark", `${r.n} s`, r.n / 0.42, "#f0b400"],
      leave() {
        K.dim(1, 0);
      },
      debug: { auto: (i = 0) => c.hand(i).auto(), beat, fetch: () => {
        const i = [0, 1, 2, 3].find((j) => !S["g" + j]);
        H.auto("a" + i, meT());
      }, tool: (k) => H.auto("t-" + k, heartT()), sickness: (k) => {
        list[ci] = k;
        sick();
      }, enter, info: () => [S.phase, id, press, +room.open.toFixed(2), kase, +mend.toFixed(2), wrong, Math.round(rate), +good.toFixed(1), day] }
    };
    function fixed() {
      mend = 1;
      const [x, y] = SPOT[kase];
      X.good(x, y, 1, 3);
      c.go("well");
    }
  }
});
export {
  pulse_lab_default as default
};
