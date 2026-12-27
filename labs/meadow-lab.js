// app/labs/meadow-lab.js
import * as T2 from "three";
import { clamp as clamp2, mix as mix2, damp, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { label } from "../core/rice.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { playSet, lathe as lathe2, matte as matte2, wood as wood2 } from "../core/play.js";
import { flesh as flesh2, clear as clear2, halo as halo2 } from "../core/hero.js";
import { lump as lump2 } from "../core/torso.js";

// app/core/meadow.js
import * as T from "three";
import { V, clamp, mix, ease, calm } from "../core/util.js";
import { mesh, box } from "../core/kit.js";
import { crowd } from "../core/jelly.js";
import { makeStory } from "../core/story.js";
import { flesh, clear, syrup, halo } from "../core/hero.js";
import { lathe, matte, wood, glassPot } from "../core/play.js";
import { sweep, lump } from "../core/torso.js";
import { BOX, WINDOW } from "./meadow-biology.js";
var Q = new T.Quaternion();
var Q2 = new T.Quaternion();
var E = new T.Euler();
var S3 = V();
var C1 = new T.Color();
var C2 = new T.Color();
var leafM = (o) => flesh("#fff", { inst: true, side: T.DoubleSide, gloss: 0.35, sss: 0.6, bump: 0.2, ...o });
var blade = (w, l, cup = 0.25, n = 10) => {
  const g = new T.PlaneGeometry(1, 1, 6, n), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getY(i) + 0.5, x = p.getX(i), k = Math.sin(Math.PI * Math.min(1, u * 0.94 + 0.06)) ** 0.6;
    p.setXYZ(i, x * w * k, u * l, -cup * l * (x * x * 1.6 + u * u * 0.5));
  }
  g.computeVertexNormals();
  return g;
};
function makeShoot(parent, N = 150) {
  const R = 10, g = new T.Group(), P = new Float32Array((N + 1) * (R + 1) * 3), n = new Float32Array(P.length), ix = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) {
    const a = i * (R + 1) + j, b = a + R + 1;
    ix.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const G = new T.BufferGeometry();
  G.setAttribute("position", new T.BufferAttribute(P, 3));
  G.setAttribute("normal", new T.BufferAttribute(n, 3));
  G.setIndex(ix);
  const m = mesh(G, flesh("#8fc84a", { deep: "#4f7a22", gloss: 0.5, sss: 1.1 }), 0, 0, 0, g);
  m.frustumCulled = false;
  const lf = crowd(40, blade(0.42, 0.62), leafM(), g), tip = new T.Group();
  g.add(tip);
  for (const k of [-1, 1]) {
    const q = mesh(blade(0.34, 0.48), flesh("#a8d85a", { side: T.DoubleSide, gloss: 0.4, sss: 1 }), 0, 0, 0, tip);
    q.rotation.set(-0.3, 0, -k * 0.75);
  }
  mesh(lump(0.1, 0.12, 0.09), flesh("#b8e06a", { sss: 1.2 }), 0, 0, 0, tip);
  parent?.add(g);
  return { g, tip, draw(path, a = 0, t = 0) {
    const L = path.length;
    for (let i = 0; i <= N; i++) {
      const u = i / N * (L - 1), k = Math.min(L - 2, Math.floor(u)), f = u - k, p = path[Math.max(0, k)], q = path[Math.min(L - 1, k + 1)], x = mix(p[0], q[0], f), y = mix(p[1], q[1], f), k0 = path[Math.max(0, k - 2)], k1 = path[Math.min(L - 1, k + 3)], dx = k1[0] - k0[0], dy = k1[1] - k0[1], d = Math.hypot(dx, dy) || 1, nx = dy / d, ny = -dx / d, r = mix(0.085, 0.05, i / N);
      for (let j = 0; j <= R; j++) {
        const w = j / R * 6.28318, c = Math.cos(w), s = Math.sin(w), o = (i * (R + 1) + j) * 3;
        P[o] = x + nx * c * r;
        P[o + 1] = y + ny * c * r;
        P[o + 2] = s * r;
        n[o] = nx * c;
        n[o + 1] = ny * c;
        n[o + 2] = s;
      }
    }
    G.attributes.position.needsUpdate = G.attributes.normal.needsUpdate = true;
    for (let i = 0; i < 40; i++) {
      const at = 14 + i * 11;
      if (at >= L - 6) {
        lf.off(i);
        continue;
      }
      const p = path[at], q = path[at + 3], an = Math.atan2(q[0] - p[0], q[1] - p[1]), k = i % 2 ? 1 : -1, e2 = ease(clamp((L - at - 6) / 26, 0, 1));
      lf.set(i, p[0], p[1], 0.05, e2, i % 3 ? "#6fb23a" : "#83c24a", Q.setFromEuler(E.set(-0.35, 0.2 * k, -an - k * (1.25 + Math.sin(t * 1.2 + i) * 0.05))));
    }
    lf.done?.();
    const e = path[L - 1];
    tip.position.set(e[0], e[1], 0.02);
    tip.rotation.z = -a;
  } };
}
function makeLightBox(parent) {
  const g = new T.Group(), w = wood(), W = BOX.x1 - BOX.x0, H = BOX.y1 - BOX.y0, cx = 0, bk = mesh(box(W, H, 0.08, 0.02), flesh("#3b4a52", { deep: "#1d272d", gloss: 0.05, sss: 0.1 }), cx, H / 2, -0.62, g);
  void bk;
  const wall = (x, y, a, b) => mesh(box(a, b, 1.3, 0.03), w, x, y, 0, g);
  wall(BOX.x0 - 0.08, 0.92, 0.16, 1.85);
  wall(BOX.x0 - 0.08, 4.12, 0.16, 1.95);
  wall(BOX.x1 + 0.08, 0.92, 0.16, 1.85);
  wall(BOX.x1 + 0.08, 4.12, 0.16, 1.95);
  wall((BOX.x0 + WINDOW.top[0] - 0.55) / 2 - 0.05, H + 0.08, WINDOW.top[0] - 0.55 - BOX.x0 + 0.1, 0.16);
  wall((WINDOW.top[0] + 0.55 + BOX.x1) / 2 + 0.05, H + 0.08, BOX.x1 - WINDOW.top[0] - 0.55 + 0.1, 0.16);
  wall(0, -0.02, W + 0.3, 0.14);
  for (const [a, b, h] of BOX.shelves) mesh(box(b - a, 0.13, 1.2, 0.03), w, (a + b) / 2, h, 0, g);
  const beam = (x, y, a, b, rz) => {
    const m = mesh(new T.PlaneGeometry(a, b), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;uniform float k;void main(){float w=mix(.16,.46,u.y),d=abs(u.x-.5);float a=smoothstep(w,w*.35,d)*(1.-u.y)*.62*k;gl_FragColor=vec4(vec3(1.,.86,.52)*a,1.);}" }), x, y, 0.35, g);
    m.rotation.z = rz;
    m.castShadow = false;
    m.renderOrder = 9;
    return m;
  }, B = { left: beam(BOX.x0 + 1.75, 2.5, 3, 3.6, -Math.PI / 2), right: beam(BOX.x1 - 1.75, 2.5, 3, 3.6, Math.PI / 2), top: beam(WINDOW.top[0], H - 1.75, 3, 3.6, Math.PI) }, L = Object.fromEntries(Object.entries(WINDOW).map(([k, [x, y]]) => {
    const s = new T.Group(), sx = k === "left" ? -0.28 : k === "right" ? 0.28 : 0;
    s.position.set(x + sx, y + (k === "top" ? 0.15 : 0), 0.1);
    mesh(lathe([[0, 0.34], [0.16, 0.33], [0.2, 0.2], [0.5, -0.1], [0.46, -0.12], [0.16, 0.16], [0, 0.2]], 40), matte("#2f8f83", { gloss: 0.6, side: T.DoubleSide }), 0, 0, 0, s);
    const bu = mesh(lump(0.19, 0.19, 0.19), flesh("#fff2c0", { glow: 0 }), 0, 0.02, 0, s), h = halo("#ffd88a", 2.6, 0.9, 12);
    s.add(h);
    s.rotation.z = k === "left" ? Math.PI / 2 : k === "right" ? -Math.PI / 2 : 0;
    g.add(s);
    return [k, { s, bu, h }];
  }));
  parent?.add(g);
  return { g, L, light(w_, f = 1) {
    for (const k in B) {
      const u = B[k].material.uniforms.k;
      u.value += ((k === w_ ? 1 : 0) - u.value) * f;
      L[k].h.power(u.value);
      L[k].bu.material.uniforms.glow.value = u.value * 1.2;
    }
  } };
}
function makeBean(parent) {
  const g = new T.Group();
  mesh(box(1.9, 1, 0.06, 0.02), flesh("#4a3020", { deep: "#22140b", bump: 1.3, gloss: 0.04, grain: ["#6b4a30", [1.4, 1.8, 1]] }), 0, -0.5, -0.25, g);
  const b = mesh(lump(0.26, 0.16, 0.15, (x, y, z) => [x, y + 0.28 * x * x - 0.1, z]), flesh("#c8503a", { grain: ["#f2dcc0", [4, 5, 3]], gloss: 1 }), 0, -0.24, 0, g);
  const R = [0, 1, 2, 3, 4].map((i) => {
    const k = i - 2, m = mesh(sweep(i === 2 ? [[0, -0.28, 0], [0.03, -0.55, 0], [-0.03, -0.92, 0]] : [[k * 0.02, -0.42 - Math.abs(k) * 0.08, 0], [k * 0.2, -0.58 - Math.abs(k) * 0.06, 0], [k * 0.34, -0.86, 0]], (u) => (i === 2 ? 0.045 : 0.025) * (1 - 0.6 * u), { seg: 20, round: 8 }), flesh("#f4ead2", { gloss: 0.3 }), 0, 0, 0.02, g);
    return m;
  });
  parent?.add(g);
  return { g, b, root(k) {
    R.forEach((m, i) => {
      const e = clamp(i === 2 ? k * 1.6 : k * 2 - 0.9, 0, 1);
      m.visible = e > 0.02;
      m.geometry.setDrawRange(0, Math.floor(20 * e) * 8 * 6);
    });
  } };
}
var PET = [[16, 0.13, 0.52, 0.1], [18, 0.16, 0.46, 0.55], [5, 0.46, 0.5, 0.55]];
function makeFlowers(N, parent) {
  const g = new T.Group(), P = PET.map(([n, w, l, c]) => crowd(N * n, blade(w, l, c, 8), leafM({ gloss: 0.3, sss: 0.9 }), g)), st = crowd(N, new T.CylinderGeometry(1, 1.15, 1, 10).translate(0, 0.5, 0), flesh("#fff", { inst: true, gloss: 0.3 }), g), ce = crowd(N, lump(1, 0.55, 1), flesh("#fff", { inst: true, bump: 1.6, gloss: 0.15 }), g), lf = crowd(N * 2, blade(0.2, 0.8, 0.35), leafM(), g);
  parent?.add(g);
  const F = Array.from({ length: N }, (_, i) => ({ x: i, y: 0, z: 0, h: 1.6, s: 1, k: 0, col: "#fff", mid: "#ffc21a", c1: null, c2: null, t1: 0, t2: 0, on: true, face: 0.55, a: i * 1.7 }));
  return { g, F, tick(t) {
    F.forEach((f, i) => {
      const sw = calm ? 0 : Math.sin(t * 1.3 + f.a) * 0.04, hx = f.x + Math.sin(sw) * f.h, hy = f.y + f.h;
      f.hx = hx;
      f.hy = hy;
      for (let k = 0; k < 3; k++) {
        const [n] = PET[k];
        for (let j = 0; j < n; j++) {
          const id = i * n + j;
          if (!f.on || k !== f.k) {
            P[k].off(id);
            continue;
          }
          const a = j / n * 6.28318 + (k === 1 && j % 2 ? 0.1 : 0), layer = k === 1 && j % 2 ? 0.75 : 1;
          Q.setFromEuler(E.set(f.face - 1.57, 0, 0)).multiply(Q2.setFromEuler(E.set(0, 0, a))).multiply(Q2.setFromEuler(E.set(k === 1 ? 0.62 : k === 2 ? 0.38 : 0.16, 0, 0)));
          C1.set(f.col);
          const left = Math.sin(a) > 0;
          const cc = left ? f.c1 : f.c2 || f.c1, tt = left ? f.t1 : f.c2 ? f.t2 : f.t1;
          if (cc) C1.lerp(C2.set(cc), tt * 0.85);
          P[k].set(id, hx, hy, f.z, f.s * layer, C1, Q);
        }
      }
      if (!f.on) {
        st.off(i);
        ce.off(i);
        lf.off(i * 2);
        lf.off(i * 2 + 1);
        return;
      }
      st.set(i, f.x, f.y, f.z - 0.02, S3.set(0.035 * f.s, f.h, 0.035 * f.s), "#5f9a3a", Q.setFromEuler(E.set(0, 0, -sw)));
      const r = [0.17, 0.13, 0.1][f.k] * f.s;
      S3.set(0, 0.03, 0).applyQuaternion(Q.setFromEuler(E.set(f.face, 0, 0)));
      ce.set(i, hx + S3.x, hy + S3.y, f.z + S3.z + 0.02, r, f.mid, Q);
      for (const q of [0, 1]) lf.set(i * 2 + q, f.x, f.y + f.h * (0.12 + q * 0.14), f.z, f.s * 0.9, q ? "#6fae3c" : "#5f9a34", Q.setFromEuler(E.set(-0.2, 0, (q ? 1 : -1) * (0.75 + sw))));
    });
    for (const p of P) p.done?.();
    st.done?.();
    ce.done?.();
    lf.done?.();
  } };
}
function makeVase(hexes, parent) {
  const g = new T.Group(), n = hexes.length;
  hexes.forEach((h, i) => {
    const o = new T.Group();
    o.position.x = (i - (n - 1) / 2) * 0.92;
    const w = mesh(new T.CylinderGeometry(0.4, 0.37, 0.95, 40).translate(0, 0.53, 0), syrup(h, "#" + new T.Color(h).multiplyScalar(0.35).getHexString(), { a: 0.92, glow: 0.3 }), 0, 0, 0, o);
    w.castShadow = false;
    w.renderOrder = 2;
    glassPot(0.45, 1.25, o);
    g.add(o);
  });
  parent?.add(g);
  return g;
}
function makeBee(parent, s = 1) {
  const g = new T.Group(), b = new T.Group(), y = flesh("#f2b41e", { bump: 1.6, gloss: 0.1, sss: 0.5 }), k = flesh("#33241a", { bump: 1.2, gloss: 0.15 });
  g.add(b);
  mesh(lump(0.2, 0.19, 0.19), y, 0.16, 0, 0, b);
  for (let i = 0; i < 4; i++) mesh(lump(0.1, [0.18, 0.175, 0.145, 0.1][i], [0.18, 0.175, 0.145, 0.1][i]), i % 2 ? y : k, -0.04 - i * 0.1, -0.01 - i * 0.015, 0, b);
  mesh(lump(0.12, 0.125, 0.13), k, 0.37, 0, 0, b);
  for (const z of [-1, 1]) {
    mesh(lump(0.05, 0.07, 0.04), flesh("#0c0a0a", { gloss: 1.6 }), 0.42, 0.03, z * 0.09, b);
    const a = mesh(sweep([[0.42, 0.08, z * 0.04], [0.5, 0.2, z * 0.07], [0.6, 0.2, z * 0.09]], 0.012, { seg: 12, round: 6 }), k, 0, 0, 0, b);
    void a;
  }
  const W = [-1, 1].map((z) => {
    const w = new T.Group();
    w.position.set(0.1, 0.15, z * 0.06);
    const m = mesh(new T.CircleGeometry(0.24, 26).scale(1.25, 0.62, 1).translate(-0.12, 0.15, 0), clear("#dff2fb", { a: 0.3, edge: 0.5, side: T.DoubleSide }), 0, 0, 0, w);
    m.castShadow = false;
    m.renderOrder = 9;
    b.add(w);
    return w;
  }), pk = [-1, 1].map((z) => mesh(lump(0.075, 0.06, 0.05), flesh("#ffe04a", { bump: 1.4 }), -0.02, -0.17, z * 0.13, b));
  parent?.add(g);
  g.scale.setScalar(s);
  return { g, b, set(p, hex, dir = 1, t = 0, fly = 1) {
    W.forEach((w, i) => {
      w.rotation.x = (i ? 1 : -1) * (0.5 + (calm ? 0.3 : Math.sin(t * 70) * 0.75) * fly);
    });
    pk.forEach((m) => {
      m.scale.setScalar(Math.max(1e-3, p * 1.4));
      if (hex) m.material.uniforms.c.value.set(hex);
    });
    g.scale.x = s * dir;
    b.rotation.z = Math.sin(t * 5) * 0.06;
  } };
}
function makeLawn(W = 9.4, D = 2.6, parent) {
  const g = new T.Group();
  mesh(box(W, 0.5, D, 0.12), flesh("#5a3a22", { bump: 1.2, gloss: 0.04 }), 0, 0.25, 0, g);
  mesh(box(W, 0.16, D, 0.08), flesh("#5f9a38", { bump: 1.4, gloss: 0.08, grain: ["#7fb84a", [3, 3, 3]] }), 0, 0.54, 0, g);
  const n = 260, c = crowd(n, blade(0.05, 0.34, 0.3, 4), leafM(), g);
  for (let i = 0; i < n; i++) c.set(i, (Math.random() - 0.5) * (W - 0.2), 0.6, (Math.random() - 0.5) * (D - 0.1), 0.6 + Math.random() * 0.8, ["#6fae3c", "#5f9a34", "#86c24e"][i % 3], Q.setFromEuler(E.set((Math.random() - 0.5) * 0.6, Math.random() * 6, (Math.random() - 0.5) * 0.5)));
  c.done?.();
  parent?.add(g);
  return g;
}
var createMeadowFilm = makeStory([
  (k) => {
    k.title("Down with the root, up to the light");
    const g = k.add(new T.Group()), be = makeBean(g), sh = makeShoot(g), hl = halo("#ffc43a", 3.4, 0.5, 1), sun = mesh(new T.SphereGeometry(0.55, 40, 30), flesh("#ffc21a", { glow: 0.7, gloss: 0.3 }), 0, 0, 0, g);
    g.add(hl);
    k.tag(g, "Root", "always grows down", [0, -1.75], [-3.9, -1.5], 1.2, "#a8763e", { tallTo: [-1.7, -2.5] });
    k.tag(g, "Shoot", "the dark side grows faster", [-0.3, 0.4], [-3.9, 1.4], 4, "#4fa62a", { tallTo: [-1.3, 3] });
    return (u, t) => {
      const w = k.tall;
      be.g.position.set(-0.8, -0.85, 0);
      be.root(clamp((u - 0.4) / 2.5, 0, 1));
      const n = Math.floor(clamp((u - 1.8) / 6, 0.02, 1) * 150) + 3, P = [];
      let a = 0, x = -0.8, y = -0.95;
      for (let i = 0; i < n; i++) {
        P.push([x, y]);
        const want = i > 40 ? 1 : 0;
        a += (want - a) * 0.03;
        x += Math.sin(a) * 0.021;
        y += Math.cos(a) * 0.021;
      }
      sh.draw(P, a, t);
      sun.position.set(w ? 2 : 3.4, w ? 2.2 : 1.7, -0.4);
      hl.visible = false;
    };
  },
  (k) => {
    k.title("Leaves pull the water up");
    const g = k.add(new T.Group()), v = makeVase(["#2f6ff0"], g), f = makeFlowers(1, g), d = crowd(12, new T.SphereGeometry(1, 14, 10), flesh("#fff", { inst: true, gloss: 1.2, sss: 1 }), g), up = crowd(10, new T.SphereGeometry(1, 14, 10), flesh("#fff", { inst: true, glow: 0.3 }), g), F = f.F[0];
    Object.assign(F, { x: 0, y: -2, h: 3.6, s: 1.7, k: 0, face: 1.15, c1: "#3f7ff5" });
    v.position.set(0, -2.45, 0);
    v.scale.setScalar(1.1);
    k.tag(g, "Petals and leaves", "water dries off here", [0.55, 1.75], [3.9, 1.9], 3.6, "#2f86de", { tallTo: [1.6, 3.1] });
    k.tag(g, "Fine tubes", "hang full of water, like a straw", [0.02, 0.1], [-3.9, 0.5], 1, "#4fa62a", { tallTo: [-1.6, -0.2] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.95 : 1);
      F.t1 = ease(clamp((u - 3) / 5, 0, 1));
      f.tick(t);
      for (let i = 0; i < 10; i++) {
        const q = (t * 0.22 + i / 10) % 1;
        up.set(i, Math.sin(q * 2) * 0.02, mix(-1.8, 1.3, q), 0.1, 0.045, "#3f9df5");
      }
      up.done?.();
      for (let i = 0; i < 12; i++) {
        const q = (t * 0.25 + i / 12) % 1, a = i * 2.4;
        u > 2 ? d.set(i, Math.cos(a) * (0.7 + q * 0.4), 1.6 + Math.sin(a) * 0.5 + q * 1, 0.5, 0.06 * Math.sin(q * 3.14), "#a8dcf8") : d.off(i);
      }
      d.done?.();
    };
  },
  (k) => {
    k.title("The bee and the flower");
    const g = k.add(new T.Group()), f = makeFlowers(2, g), b = makeBee(g, 1.9), dst = crowd(14, new T.IcosahedronGeometry(1, 1), flesh("#fff", { inst: true, gloss: 0.1 }), g);
    f.F.forEach((q, i) => Object.assign(q, { y: -2.5, h: 3, s: 2, k: 2, col: "#ff7fb0", mid: "#ffd23f", face: 1, a: i }));
    k.tag(g, "Pollen", "sticks to the fur of the bee", () => [b.g.position.x - 0.05, b.g.position.y - 0.3], [0, -1.35], 2, "#e0a01e", { tallTo: [0, -3.4] });
    k.note(g, "nectar for the bee, seeds for the flower", 0, -2.75, 5, 0.92, "#4fa62a").tallTo = [0, 2.75];
    return (u, t) => {
      const w = k.tall, X = w ? 1.55 : 3.2;
      f.F[0].x = -X;
      f.F[1].x = X;
      f.F.forEach((q2) => {
        q2.s = w ? 1.5 : 2;
      });
      f.tick(t);
      const c = u * 0.22 % 2, q = c < 1 ? ease(clamp(c * 1.7 - 0.3, 0, 1)) : 1 - ease(clamp((c - 1) * 1.7 - 0.3, 0, 1));
      b.g.position.set(mix(-X, X, q), 1.05 + Math.sin(q * 3.14) * 0.9, 0.9);
      b.set(u > 1 ? 1 : 0, "#ffd23f", c < 1 ? 1 : -1, t, 1);
      for (let i = 0; i < 14; i++) {
        const h = (t * 0.8 + i / 14) % 1, m = Math.sin(q * 3.14);
        m > 0.1 ? dst.set(i, b.g.position.x - (c < 1 ? 0.3 : -0.3) * (1 + h), b.g.position.y - 0.2 - h * 0.8, 0.8, 0.035 * (1 - h), "#f0b81e") : dst.off(i);
      }
      dst.done?.();
    };
  }
]);

// app/labs/meadow-lab.js
import { grow, WINDOW as WINDOW2, BOX as BOX2, CLIMB, KINDS, LOAD } from "./meadow-biology.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>Plants cannot walk, but they find light, lift water without a pump and let bees carry their pollen.</p></div>
<div><h3>How the rounds work</h3><p><b>Out of the box:</b> open one of three windows at a time and lead the shoot through the box in as few days as you can.</p><p><b>Blue flowers:</b> three guesses about coloured water that climbs up a stem.</p><p><b>Be the bee:</b> 45 seconds. Pollen only helps a flower of the same kind.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Build the box:</b> a shoe box, two pieces of cardboard, a bean in a small pot and one hole. It takes about ten days.</li><li><b>Put a white flower</b> into water with ink or food colour in the first lesson and look again in the last one.</li><li><b>Follow one bee</b> outside for a minute. Does it stay with one kind of flower?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>How does the root know where down is?</li><li>Who does the work when water climbs up a tree?</li><li>What would we no longer eat without bees and other insects?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>An adult cuts the stem. Food colour stains clothes. Watch bees from a little distance and do not touch them: some people are allergic to stings. Do not eat raw beans, they are poisonous.</p></div>
<div><h3>Where it fits</h3><p>Grade 2 and 4: what plants need, seeds and pollen, plant parts (NGSS 2-LS2-1, 2-LS2-2, 4-LS1-1). Middle school: growth and helpers of plants (MS-LS1-4, MS-LS1-5). High school: keeping the inside steady (HS-LS1-3). In Georgia: plant organs, transport and reproduction in the exam programme.</p></div>
<div><h3>What is real and what is simplified</h3><p>A real shoot also bends to the light because the side in the dark grows faster. We let it grow about 2.5 centimetres a day and show several days in one second. Light does not really stop at a window that is closed by a lamp switch, so treat the lamps as holes. The coloured water needs several hours to a day in real life. Water climbs mostly because leaves and petals dry off and pull it up through very fine tubes. The tallest trees lift it more than 100 metres. Bees do stay with one kind of flower for a while, but not always. Three visits per load is a game rule.</p></div>`;
var LEARNED = ["Roots grow down, shoots bend towards the light.", "Water climbs through fine tubes because it dries off at the top.", "A bee gets nectar, and the flower gets pollen of its own kind."];
var ASK = [{ q: "Why does a shoot bend towards the light?", right: "The dark side grows faster", wrong: ["The light pulls it", "It has muscles"], why: "When one side gets longer than the other, the stem bends." }, { q: "What lifts the water up into a tree?", right: "Leaves that dry off", wrong: ["A pump in the root", "The wind blows it up"], why: "Water hangs together like a chain. When some dries off at the top, the rest is pulled up." }, { q: "Why does pollen of a daisy not help a rose?", right: "It is another kind", wrong: ["It is too heavy", "It is the wrong colour"], why: "Only pollen of the same kind can make seeds." }];
var OX = -0.9;
var OY = 0.72;
var FX3 = [-4.2, -1.25, 1.7];
var SEC = 45;
var NAMES = ["Sun and wind", "Shade", "Under a bag"];
var meadow_lab_default = kitLab({
  id: "meadow",
  sunny: true,
  title: "Grow a meadow",
  blurb: "Light, water and one busy bee.",
  topic: "Plant growth, water transport, pollination",
  subject: "Biology",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createMeadowFilm, at: [11, 21], end: 32, captions: [[0, "The root feels which way is down. The shoot looks for light: its dark side grows faster than the bright side, and so it bends."], [11, "Fine tubes lead from the root to the petals. Water dries off at the top and pulls more water after it, without any pump."], [21, "The bee comes for the sweet nectar. Pollen sticks to its fur and travels to the next flower of the same kind. There seeds can grow."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["light", "water", "bee"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.9, lift: 3.15, bounds: [11, 6.2, 3.15], ptall: 7.2, plift: 2.9, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop } = X;
    void rg;
    const bx = new T2.Group(), lb = makeLightBox(bx), be = makeBean(bx), sh = makeShoot(bx), dl = label(0.55, 700, 90), wh = Object.keys(WINDOW2).map((k) => {
      const g = new T2.Group();
      g.userData = { mouth: 0.4, hit: [1.2, 1.4] };
      const it = H.add("w_" + k, g, { kind: "tap", name: { left: "Left window", right: "Right window", top: "Top window" }[k], contact: false, quiet: true });
      it.k = k;
      return it;
    }), bloom = makeFlowers(1, bx);
    bx.position.set(OX, OY, 0);
    be.g.position.set(0, 0.98, 0.1);
    be.g.visible = true;
    G.light.add(bx, dl);
    dl.position.set(OX + 2.1, OY + 5.75, 0.4);
    const po = mesh2(box2(2.1, 0.78, 0.9, 0.06), clear2("#d8c0a0", { a: 0.1, edge: 0.4 }), 0, 0.46, 0.3, bx);
    po.castShadow = false;
    bloom.F[0].on = false;
    be.g.scale.setScalar(0.9);
    const fl = makeFlowers(4, G.water), va = FX3.map((x) => {
      const v = makeVase(["#2f6ff0"], G.water);
      v.position.set(x, 0, 0.3);
      return v;
    }), vb = makeVase(["#e8283a", "#2f6ff0"], G.water), nl = NAMES.map((n2, i) => {
      const l = label(0.42, 760, 88);
      l.position.set(FX3[i], 0.55, 1.4);
      G.water.add(l);
      return l;
    }), hl = label(0.55, 700, 90), sun = mesh2(new T2.SphereGeometry(0.42, 36, 26), flesh2("#ffb01a", { glow: 0.5, gloss: 0.2 }), FX3[0] - 0.9, 5.7, -0.4, G.water), sh_ = halo2("#ffd88a", 3.4, 0.8, 2), um = new T2.Group(), bag = mesh2(lathe2([[0.1, 1.55], [0.42, 1.45], [0.82, 1], [0.9, 0.2], [0.8, -0.75], [0.35, -1.2], [0.12, -1.35]], 40), clear2("#e6f4fb", { a: 0.1, edge: 0.55, side: T2.DoubleSide }), FX3[2], 3.55, 0.3, G.water);
    sh_.position.copy(sun.position);
    G.water.add(sh_, hl, um);
    {
      mesh2(lathe2([[0.03, 0.52], [0.55, 0.38], [1.05, 0], [1.02, -0.02], [0.52, 0.32], [0.02, 0.46]], 40), flesh2("#e0563a", { side: T2.DoubleSide, gloss: 0.4, sss: 0.6 }), 0, 0, 0, um);
      mesh2(new T2.CylinderGeometry(0.012, 0.012, 2.4, 8), matte2("#7a5a3a"), 0, 1.6, 0, um);
      um.position.set(FX3[1], 5.2, 0.1);
    }
    bag.castShadow = false;
    bag.renderOrder = 9;
    hl.position.set(2, 6.1, 0.3);
    const la = makeLawn(9.8, 2.8, G.bee), fb = makeFlowers(9, G.bee), bee = makeBee(G.bee, 1.35), tm = label(0.55, 420, 90), pt = label(0.42, 800, 88), fh = fb.F.map((f, i) => {
      const g = new T2.Group();
      g.userData = { mouth: 0.3, hit: [0.95, 1.3] };
      return H.add("f" + i, g, { kind: "tap", name: "Fly to this flower", contact: false, quiet: true });
    }), seed = Array.from({ length: 9 }, () => {
      const m = mesh2(new T2.TorusGeometry(0.3, 0.045, 12, 36), new T2.MeshBasicMaterial({ color: "#6fe06a", toneMapped: false, transparent: true, depthTest: false }), 0, 0, 0, G.bee);
      m.renderOrder = 12;
      m.castShadow = false;
      return m;
    });
    la.position.set(-0.7, 0, 0.1);
    tm.position.set(3, 6, 0.3);
    pt.position.set(-0.7, 6, 0.3);
    G.bee.add(tm, pt);
    let path = [], tipP = [0, 0.44], a = 0, len = 0, days = 0, win = "", root = 0, out = 0, hr = 0, run = 0, part = 0, left = SEC, n = 0, trips = 0, cy = { k: -1, n: 0 }, at = -1, to = -1, u = 0, bpos = [-5, 4.6], from = [0, 0], st = [], dir = 1;
    const open = (k) => {
      if (S.phase !== "steer" || out) return;
      win = k;
      c.sound.pop(520, 0.09, 1.1);
      c.refresh();
    }, resetShoot = () => {
      path = [[0, 0.35], [0, 0.38], [0, 0.41], [0, 0.44]];
      a = 0;
      len = 0;
      days = 0;
      out = 0;
      win = "";
      tipP = [0, 0.44];
      bloom.F[0].on = false;
    }, step = (f) => {
      for (let i = 0; i < 2; i++) {
        const r = grow(tipP, a, f / 2 * 0.92, WINDOW2[win]);
        a = r.a;
        len += r.len;
        tipP = r.p;
        const l = path.at(-1);
        if (Math.hypot(r.p[0] - l[0], r.p[1] - l[1]) > 0.024) path.push(r.p);
        if (r.out && !out) {
          out = 0.01;
          X.good(OX + WINDOW2.top[0], OY + 5.1, 0.6, 2.2);
          c.chord(true, 523);
          c.refresh();
        }
      }
      days += f * 0.92 * 2.48;
    };
    const newF = (i, k) => {
      st[i] = { k, seed: 0, rest: 0, grow: 0 };
      Object.assign(fb.F[i], { k, col: KINDS[k][1], mid: KINDS[k][2], on: true });
    }, fly = (i) => {
      if (S.phase !== "buzz" || to >= 0 || i === at || st[i].seed) return;
      to = i;
      from = [...bpos];
      u = 0;
      trips++;
      dir = fb.F[i].x >= bpos[0] ? 1 : -1;
      c.sound.pop(300, 0.06, 1.5);
      c.refresh();
    }, land = (i) => {
      const q = st[i], f = fb.F[i];
      at = i;
      if (cy.n > 0 && cy.k === q.k) {
        q.seed = 0.01;
        n++;
        cy.n--;
        X.good(f.x, f.y + f.h, 1.2, 1.5, "#bff0a0");
        c.sound.note(523 * 2 ** (n % 8 / 12), 0.09, 1);
      } else if (cy.n > 0) c.note("Another kind! The pollen does not help here.", 2.2);
      if (!q.seed || cy.n === 0) {
        if (cy.k !== q.k || cy.n < LOAD) {
          cy = { k: q.k, n: LOAD };
          pop(f.x, f.y + f.h, 1.3, 14, ["#ffe04a", KINDS[q.k][2]], 1.3, 0.05, 0.7);
        }
      }
      c.refresh();
    };
    const best = () => {
      let b = -1, d = 1e9;
      st.forEach((q, i) => {
        if (q.seed || i === at) return;
        const e = Math.hypot(fb.F[i].x - bpos[0], fb.F[i].h - bpos[1]) + (cy.n > 0 && q.k !== cy.k ? 50 : 0);
        if (e < d) {
          d = e;
          b = i;
        }
      });
      return b;
    };
    return {
      first: "light",
      views: (m) => m,
      modes: { light() {
        K.show("light");
        resetShoot();
        root = 0;
        c.go(c.runs.some((r) => r.k === "light") ? "root" : "b1");
      }, water() {
        K.show("water");
        hr = 0;
        run = 0;
        part = 0;
        fl.F.forEach((f, i) => {
          Object.assign(f, { on: i < 3, x: FX3[i] ?? -1.25, y: 0.4, z: 0.3, h: 3.1, s: 1.55, k: 0, face: 1.05, c1: "#3f7ff5", c2: null, t1: 0, t2: 0 });
        });
        c.go("w1");
      }, bee() {
        K.show("bee");
        left = SEC;
        n = trips = 0;
        cy = { k: -1, n: 0 };
        at = to = -1;
        bpos = [-5, 4.9];
        const ks = shuffle([0, 0, 0, 1, 1, 1, 2, 2, 2]);
        fb.F.forEach((f, i) => {
          Object.assign(f, { x: -4.7 + i % 5 * 2 + (i > 4 ? 1 : 0), y: 0.55, z: i > 4 ? -0.6 : 0.55, h: i > 4 ? 3.3 + i % 2 * 0.35 : 1.65 + i % 2 * 0.45, s: 1.12, face: 1 });
          newF(i, ks[i]);
          st[i].grow = 1;
        });
        c.go(c.runs.some((r) => r.k === "bee") ? "ready" : "z1");
      } },
      phases: {
        b1: { step: 1, hint: "A bean lies in the soil, upside down. Which way does its root grow?", buttons: [["Up", c.bet("q1", 0, "root")], ["Down", c.bet("q1", 1, "root")], ["To the light", c.bet("q1", 0, "root")]] },
        root: { step: 1, quiet: true, enter: () => {
          root = 0;
        }, hint: "Down, always! The root feels where down is. And now the shoot …" },
        steer: { step: 2, items: () => out ? [] : Object.keys(WINDOW2).map((k) => "w_" + k), next: () => win ? null : { key: "w_right", to: K.target(OX + 2.7, 3) }, hint: () => out ? `Out of the box after ${Math.round(days)} days!` : win ? "The shoot turns to the open window. When must you change it?" : "The shoot follows the light. Open one window at a time and lead it out at the top.", buttons: () => out ? [] : [["Left", () => open("left"), "aid"], ["Top", () => open("top"), "aid"], ["Right", () => open("right"), "aid"]], stuck: "Lead it round the end of each shelf, then open the top." },
        w1: { step: 1, hint: "Three white flowers stand in blue water. Which one turns blue first?", buttons: [["In sun and wind", c.bet("q1", 1, "wr1")], ["In the shade", c.bet("q1", 0, "wr1")], ["Under the bag", c.bet("q1", 0, "wr1")]] },
        wr1: { step: 1, quiet: true, enter: () => {
          run = 1;
          hr = 0;
        }, hint: "We wait eight hours …" },
        wt1: { step: 1, hint: "Sun and wind win! Where water dries off quickly, new water is pulled up quickly. Under the bag the air is wet, and nothing moves.", buttons: [["Go on", "w2", true]] },
        w2: { step: 2, enter: () => {
          part = 1;
          hr = 0;
          run = 0;
          fl.F.forEach((f, i) => {
            f.on = i === 3;
            f.t1 = f.t2 = 0;
          });
          Object.assign(fl.F[3], { x: -1.25, c1: "#e8283a", c2: "#3f7ff5", s: 1.9, h: 3.3 });
        }, hint: "One stem, cut in two at the bottom: half in red water, half in blue. What will the flower look like?", buttons: [["Purple all over", c.bet("q2", 0, "wr2")], ["Half red, half blue", c.bet("q2", 1, "wr2")], ["It stays white", c.bet("q2", 0, "wr2")]] },
        wr2: { step: 2, quiet: true, enter: () => {
          run = 1;
          hr = 0;
        }, hint: "Eight hours again …" },
        wt2: { step: 2, hint: "Half and half! Each fine tube leads to its own petals, like separate drinking straws.", buttons: [["Go on", "w3", true]] },
        w3: { step: 3, hint: "How high can the tallest trees lift water like that, without a pump?", buttons: [["10 metres", c.bet("q3", 0, "wt3")], ["50 metres", c.bet("q3", 0, "wt3")], ["More than 100 metres", c.bet("q3", 1, "wt3")]] },
        wt3: { step: 3, quiet: true, hint: "More than 100 metres! The tallest tree on Earth is about 116 metres high, as tall as a house with 35 floors." },
        z1: { hint: "Why does a flower make sweet nectar?", buttons: [["To feed itself", c.bet("q1", 0, "ready")], ["To invite bees", c.bet("q1", 1, "ready")], ["To clean its petals", c.bet("q1", 0, "ready")]] },
        ready: { hint: "Nectar is the invitation. You are the bee now! Fly from flower to flower. Seeds grow only when you bring pollen of the same kind.", buttons: [["Fly!", "buzz", true]] },
        buzz: { items: () => to >= 0 ? [] : st.map((q, i) => q.seed || i === at ? null : "f" + i).filter(Boolean), next: () => null, hint: () => cy.n ? `${KINDS[cy.k][0]} pollen on your legs. Find the next ${KINDS[cy.k][0].toLowerCase()}!` : "Press a flower to fly there.", buttons: () => [["Fly to the best one", () => fly(best())]], stuck: "Stay with one kind of flower." },
        done: {}
      },
      targets: () => [],
      onDrop() {
      },
      onTap(i) {
        i.k ? open(i.k) : fly(+i.key.slice(1));
      },
      layout: (q) => K.layout(q),
      tick(f, t, p) {
        X.tick(f, t);
        let lk = K.look(-1, 3);
        if (K.now === "light") {
          if (p === "root") {
            root = Math.min(1, root + f / 2.6);
            if (S.t > 3.6) c.go("steer");
          } else if (p !== "b1") root = 1;
          be.root(p === "b1" ? 0 : root);
          if (p === "steer") {
            if (win && !out) step(f);
            if (out) {
              out += f;
              if (path.length < 900) {
                const q = path.at(-1);
                if (q[1] < 5.42) path.push([q[0] + Math.sin(a) * 0.02, q[1] + f * 0.5]);
              }
              if (out > 3.2) {
                const d = Math.round(days);
                c.addRun({ k: "light", n: d });
                c.win({ light: 1, n: d });
              }
            }
          }
          sh.g.visible = p !== "b1" && root > 0.55;
          sh.draw(path, a, t);
          const e = path.at(-1);
          if (out || p === "done") {
            const F = bloom.F[0];
            F.on = true;
            F.x = e[0];
            F.y = e[1] - 0.25;
            F.h = 0.3;
            F.z = 0.1;
            F.k = 1;
            F.col = "#ff6fa0";
            F.mid = "#ffe27a";
            F.s = Math.max(1e-3, ease2(clamp2((out - 0.5) / 1.2, 0, 1))) * 0.95;
            F.face = 1.1;
            bloom.tick(t);
            sh.tip.visible = false;
          } else {
            sh.tip.visible = true;
            bloom.F[0].on = false;
            bloom.tick(t);
          }
          lb.light(p === "steer" || p === "done" ? win || "" : "", damp(6, f));
          dl.visible = days > 0;
          dl.say(`${Math.round(days)} days`);
          wh.forEach((i) => {
            const [x, y] = WINDOW2[i.k];
            K.at(i, OX + x + (i.k === "left" ? -0.3 : i.k === "right" ? 0.3 : 0), OY + y - 0.55, 0.5);
          });
          lk = K.look(OX + e[0], OY + e[1]);
        }
        if (K.now === "water") {
          if (run) {
            hr = Math.min(8, hr + f * 0.85);
            if (hr >= 8 && S.t > 10.5) {
              run = 0;
              c.chord(true, 523);
              c.go(p === "wr1" ? "wt1" : "wt2");
            }
          }
          if (p === "wt3" && S.t > 5) {
            const k = (S.q1 || 0) + (S.q2 || 0) + (S.q3 || 0);
            c.addRun({ k: "water", n: k });
            c.win({ water: 1, n: k });
          }
          if (p === "wr1") Object.values(CLIMB).forEach((v, i) => {
            fl.F[i].t1 = ease2(clamp2(v * hr / 6.4, 0, 1));
          });
          if (p === "wr2") fl.F[3].t1 = fl.F[3].t2 = ease2(clamp2((hr - 0.6) / 6.2, 0, 1));
          fl.tick(t);
          va.forEach((v, i) => {
            v.visible = !part;
            nl[i].visible = !part;
            nl[i].say(NAMES[i]);
          });
          vb.visible = !!part;
          vb.position.set(-1.25, 0, 0.3);
          sun.visible = sh_.visible = um.visible = bag.visible = !part;
          sh_.power(0.8 + 0.15 * Math.sin(t * 2));
          hl.visible = !!run;
          hl.say(`${Math.floor(hr)} hours`);
          if (!part && Math.random() < f * 1.2) pop(FX3[0] + (Math.random() - 0.5), 4, 0.8, 1, "#cfeaff", 0.5, 0.05, 1.2, -0.6);
          lk = K.look(-1.25, 3.2);
        }
        if (K.now === "bee") {
          if (p === "buzz") {
            left -= f;
            if (Math.ceil(left) !== S.sec) {
              S.sec = Math.ceil(left);
              if (left <= 0) {
                c.addRun({ k: "bee", n });
                c.win({ bee: 1, n, trips });
              }
            }
            if (to >= 0) {
              const q = fb.F[to], tx = q.x, ty = q.y + q.h + 0.42, d = Math.hypot(tx - from[0], ty - from[1]);
              u = Math.min(1, u + f * 4.6 / Math.max(1.2, d));
              const e = ease2(u);
              bpos = [mix2(from[0], tx, e), mix2(from[1], ty, e) + Math.sin(e * 3.14) * 0.55];
              if (u >= 1) {
                const i = to;
                to = -1;
                land(i);
                c.relay();
              }
            }
          }
          st.forEach((q, i) => {
            const F = fb.F[i];
            q.grow = Math.min(1, (q.grow || 0) + f * 0.9);
            if (q.seed) {
              q.seed += f;
              if (q.seed > 5.5 && p === "buzz") {
                const k = [0, 1, 2].sort(() => Math.random() - 0.5)[0];
                newF(i, k);
                c.relay();
              }
            }
            F.s = 1.12 * ease2(q.grow) * (q.seed ? 0.82 : 1);
            if (q.seed) F.col = "#e8e2d0";
            seed[i].visible = q.seed > 0;
            seed[i].position.set(F.x, F.y + F.h, F.z + 0.5);
            seed[i].scale.setScalar(1 + 0.08 * Math.sin(t * 4 + i));
            K.at(fh[i], F.x, F.y + F.h - 0.55, F.z + 0.3);
          });
          fb.tick(t);
          const hov = to < 0 ? Math.sin(t * 3) * 0.05 : 0;
          bee.g.position.set(bpos[0], bpos[1] + hov, 1.35);
          bee.set(cy.n / LOAD, cy.k >= 0 ? KINDS[cy.k][2] : "#ffe04a", dir, t, 1);
          tm.visible = p === "buzz";
          tm.say(`${Math.max(0, Math.ceil(left))} s`);
          pt.visible = p === "buzz" || p === "done";
          pt.say(`Flowers with seeds: ${n}`);
          lk = K.look(bpos[0], bpos[1]);
        }
        K.dim(f, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.light ? `Out of the box after ${r.n} days!` : r.water ? r.n === 3 ? "Three right guesses out of three!" : `${r.n} of 3 guesses were right.` : `${r.n} flowers can make seeds!`,
      after: (r) => r.light ? [["Again", "light"], ["Blue flowers", "water"], ["Be the bee", "bee"]] : r.water ? [["Be the bee", "bee"], ["Out of the box", "light"]] : [["Again", "bee"], ["Out of the box", "light"]],
      next: [["Blue flowers", "Water climbs without a pump", "water", "water"], ["Be the bee", "45 seconds in the meadow", "bee", "bee"], ["How does it work?", "Light, water, pollen", "film"]],
      card: (r) => r.light ? { n: r.n, unit: "days", label: "from the soil to the sun", say: ((b) => r.n <= (b ?? 999) ? "The fastest in this class!" : `The fastest in this class: ${b} days.`)(c.best("light", true)), bars: [["You", r.n, "#4fa62a"], ["The shortest way", 26, "#e0a01e"]].map(([name, v, fill], i) => ({ name, v, text: `${v} days`, fill, main: !i })), ask: ASK[0] } : r.water ? { n: 116, unit: "m", label: "the tallest tree on Earth", say: `Your class guessed ${r.n} of 3 right.`, bars: [["Sun and wind", 100, "#2f86de"], ["Shade", 42, "#7fb0e8"], ["Under a bag", 8, "#c3d6ea"]].map(([name, v, fill], i) => ({ name, v, text: ["fast", "slow", "almost nothing"][i], fill, main: !i })), ask: ASK[1] } : { n: r.n, unit: "", label: "flowers with seeds", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("bee")), bars: [["Flights", r.trips, "#8a949e"], ["With the right pollen", r.n, "#e0a01e"]].map(([name, v, fill], i) => ({ name, v, text: String(v), fill, main: !!i })), ask: ASK[2] },
      stats: () => K.now === "light" ? [[String(Math.round(days)), "days"], [`${Math.round(len * 10)} cm`, "length"], [win ? { left: "Left", right: "Right", top: "Top" }[win] : "–", "window"]] : K.now === "water" ? [[`${Math.floor(hr)} h`, "time"], [`${Math.round((part ? fl.F[3].t1 : fl.F[0].t1) * 100)}%`, "coloured"], [part ? "2" : "3", "vases"]] : [[String(n), "with seeds"], [String(trips), "flights"], [S.phase === "buzz" ? `${Math.max(0, Math.ceil(left))} s` : "–", "time"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "light" ? ["Out of the box", `${r.n} days`, clamp2(2600 / r.n, 10, 100), "#4fa62a"] : r.k === "water" ? ["Blue flowers", `${r.n} / 3`, r.n * 33, "#2f86de"] : ["Be the bee", String(r.n), r.n * 6, "#e0a01e"],
      debug: { open, auto() {
        const q = path.at(-1);
        const w = q[1] < 1.6 ? q[0] < 0.85 ? "right" : "top" : q[1] < 3.1 ? q[0] > -0.9 ? "left" : "top" : "top";
        if (w !== win) open(w);
      }, fly: () => fly(best()), info: () => [S.phase, days, n, cy, path.at(-1), to] }
    };
    void BOX2;
    void wood2;
  }
});
export {
  meadow_lab_default as default
};
