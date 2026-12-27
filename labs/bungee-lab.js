// app/labs/bungee-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";
import { makeDisplay } from "../core/circuit.js";
import { makeGraph } from "../core/graph.js";
import { makePool } from "../core/tank.js";
import { makeSuspect } from "../core/detective.js";
import { label } from "../core/rice.js";

// app/core/bungee.js
import * as T from "three";
import { V, clamp, mix } from "../core/util.js";
import { mesh, paint, box, turned, print, write, FONT } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { makeFilm } from "../core/filmkit.js";
var steel = () => new T.MeshStandardMaterial({ color: "#eef3f7", metalness: 1, roughness: 0.16 });
function makeSpring(turns = 11, R = 0.34, r = 0.05) {
  const N = turns * 22, M = 9, geo = new T.BufferGeometry(), P = new Float32Array((N + 1) * M * 3), Q = new Float32Array((N + 1) * M * 3), id = [], m = steel();
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + (j + 1) % M;
    id.push(a, b, a + M, b, b + M, a + M);
  }
  geo.setAttribute("position", new T.BufferAttribute(P, 3));
  geo.setAttribute("normal", new T.BufferAttribute(Q, 3));
  geo.setIndex(id);
  geo.userData.fit = false;
  const g = new T.Group(), o = mesh(geo, m, 0, 0, 0, g);
  o.frustumCulled = false;
  o.userData.fit = false;
  let was = -1;
  const s = { g, m, l: 1, len(l) {
    s.l = l;
    if (Math.abs(l - was) < 1e-4) return;
    was = l;
    const h0 = 0.16, c = (l - 2 * h0) / N;
    for (let i = 0; i <= N; i++) {
      const a = i / 22 * 6.2832, e = Math.min(1, i / 9, (N - i) / 9), rr = R * e, cx = Math.cos(a) * rr, cz = Math.sin(a) * rr, y = -h0 - i * c;
      for (let j = 0; j < M; j++) {
        const b = j / M * 6.2832, u = Math.cos(b), v = Math.sin(b), k = (i * M + j) * 3, nx = Math.cos(a) * u, nz = Math.sin(a) * u;
        P[k] = cx + nx * r;
        P[k + 1] = y + v * r;
        P[k + 2] = cz + nz * r;
        Q[k] = nx;
        Q[k + 1] = v;
        Q[k + 2] = nz;
      }
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
    hook.position.y = -l + 0.16;
    top.position.y = -0.08;
  } }, top = mesh(new T.CylinderGeometry(r * 0.8, r * 0.8, 0.18, 10), m, 0, 0, 0, g), hook = mesh(new T.TorusGeometry(0.1, r * 0.7, 10, 24, 4.6).rotateZ(-0.7).translate(0, -0.1, 0), m, 0, 0, 0, g);
  s.len(1);
  return s;
}
function makeStand(H = 6.5, u = 0.75) {
  const g = new T.Group(), s = new T.Group(), d = paint("#2b333c", { roughness: 0.35, clearcoat: 0.6 });
  mesh(box(2.6, 0.22, 1.7, 0.08), d, 0.35, 0.11, 0, s);
  mesh(new T.CylinderGeometry(0.09, 0.09, H, 18), d, 1.3, H / 2, 0, s);
  mesh(new T.CylinderGeometry(0.07, 0.07, 1.5, 14).rotateZ(Math.PI / 2), d, 0.62, H, 0, s);
  mesh(new T.SphereGeometry(0.14, 18, 14), paint("#e2333f"), 1.3, H + 0.02, 0, s);
  g.add(fuse(s, { roughness: 0.35, clearcoat: 0.6 }));
  const L = 5.7 * u, w = mesh(box(0.62, L + 0.3, 0.06, 0.02), new T.MeshStandardMaterial({ color: "#ffffff" }), -0.95, 0, -0.25, g), f = mesh(new T.PlaneGeometry(0.62, L + 0.3), new T.MeshBasicMaterial({ map: print(124, Math.round((L + 0.3) * 200), (q, W, h) => {
    q.fillStyle = "#fffdf6";
    q.fillRect(0, 0, W, h);
    q.fillStyle = "#20262e";
    q.textBaseline = "middle";
    for (let i = 0; i <= 55; i++) {
      const y = 30 + i * u * 20;
      q.fillRect(W - (i % 10 ? i % 5 ? 22 : 34 : 46), y - 1.5, 46, i % 10 ? 3 : 5);
      if (i % 10 === 0) {
        q.font = `800 40px ${FONT}`;
        q.textAlign = "right";
        q.fillText(String(i), W - 54, y);
      }
    }
  }) }), 0, 0, 0.035, w);
  f.castShadow = false;
  return { g, H, zero(y) {
    w.position.y = y - L / 2;
  } };
}
function makeHookWeight(k) {
  const g = new T.Group(), s = new T.Group(), z = k === "box" ? 1.15 : { ".5": 0.62, 1: 0.78, 2: 0.98 }[k], h = k === "box" ? 0.95 : z * 0.95;
  if (k === "box") mesh(box(1, 0.95, 0.8, 0.07).translate(0, -0.75, 0), paint("#8a5cc4", { clearcoat: 0.8 }), 0, 0, 0, s);
  else mesh(turned([[0, 0], [z / 2, 0, 0.05], [z / 2, h, 0.06], [0.14, h + 0.05, 0.03], [0, h + 0.06]], 40), new T.MeshStandardMaterial({ color: "#e0a83c", metalness: 0.9, roughness: 0.28 }), 0, -0.28 - h, 0, s);
  mesh(new T.TorusGeometry(0.11, 0.035, 10, 26), steel(), 0, -0.16, 0, s);
  g.add(s);
  const t = mesh(new T.PlaneGeometry(0.62, 0.34), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: print(248, 136, (q, W, H) => {
    q.clearRect(0, 0, W, H);
    q.textAlign = "center";
    q.textBaseline = "middle";
    write(q, k === "box" ? "?" : `${k === ".5" ? "0.5" : k}`, W / 2, H / 2 + 4, 116, k === "box" ? "#ffffff" : "#3a2408", W, 900);
  }) }), 0, k === "box" ? -0.75 : -0.28 - h / 2, k === "box" ? 0.415 : z / 2 + 0.015, g);
  t.castShadow = false;
  g.userData.low = k === "box" ? 1.23 : 0.28 + h;
  return g;
}
function makeTower(u = 0.125, y0 = 0.9) {
  const g = new T.Group(), c = "#e2473f", M = 9, seg = Array.from({ length: M }, (_, i) => {
    const s = new T.Group(), p = paint(i % 2 ? "#fdf8ee" : c, { roughness: 0.45 });
    for (const x of [-0.42, 0.42]) for (const z of [-0.42, 0.42]) mesh(box(0.11, 0.7, 0.11, 0.02), p, x, 0.35, z, s);
    for (const z of [-0.42, 0.42]) {
      const d = mesh(box(0.07, 1.02, 0.05, 0.01), p, 0, 0.35, z, s);
      d.rotation.z = (i % 2 ? 1 : -1) * 0.88;
    }
    mesh(box(0.95, 0.07, 0.95, 0.02), p, 0, 0.69, 0, s);
    const q = fuse(s, { roughness: 0.45 });
    q.position.y = i * 0.7;
    g.add(q);
    return q;
  }), top = new T.Group();
  mesh(box(1.5, 0.14, 1.3, 0.04), paint("#8a5a34"), 0, 0.07, 0, top);
  mesh(box(2, 0.1, 0.6, 0.03), paint("#c98f52"), 1.35, 0.05, 0, top);
  for (const z of [-0.6, 0.6]) mesh(box(1.4, 0.05, 0.05, 0.01), paint("#ffd23f"), 0, 0.68, z, top), mesh(box(0.05, 0.6, 0.05, 0.01), paint("#ffd23f"), -0.68, 0.38, z, top), mesh(box(0.05, 0.6, 0.05, 0.01), paint("#ffd23f"), 0.68, 0.38, z, top);
  g.add(top);
  const rule = mesh(new T.PlaneGeometry(0.5, 45 * u), new T.MeshBasicMaterial({ map: print(110, 45 * 28, (q, w, h) => {
    q.fillStyle = "#fffdf6";
    q.fillRect(0, 0, w, h);
    q.fillStyle = "#20262e";
    q.textBaseline = "middle";
    q.textAlign = "right";
    for (let i = 0; i <= 44; i++) {
      const y = h - 4 - i * 28;
      q.fillRect(w - (i % 5 ? 16 : 30), y - 2, 30, i % 5 ? 3 : 5);
      if (i % 10 === 0 && i) {
        q.font = `800 44px ${FONT}`;
        q.fillText(String(i), w - 34, y);
      }
    }
  }) }), 1.02, y0 + 45 * u / 2, 0.1, g);
  rule.castShadow = false;
  const cl = new T.Plane(V(0, -1, 0), 10);
  void cl;
  return { g, top, tip: V(2.25, 0, 0), height(H) {
    const y = y0 + H * u;
    top.position.y = y;
    seg.forEach((q, i) => {
      q.visible = i * 0.7 < y - 0.02;
      q.scale.y = clamp((y - i * 0.7) / 0.7, 0.02, 1);
    });
    this.tip.y = y;
  } };
}
function makeCord() {
  const m = new T.MeshStandardMaterial({ color: "#ffd23f", roughness: 0.6 }), g = mesh(new T.CylinderGeometry(0.045, 0.045, 1, 10).translate(0, -0.5, 0), m);
  g.userData.fit = false;
  const a = new T.Color("#ffd23f"), b = new T.Color("#ff2f2f");
  return { g, set(x, y, l, k) {
    g.visible = l > 0.01;
    g.position.set(x, y, 0);
    g.scale.set(1.2 - k * 0.5, l, 1.2 - k * 0.5);
    m.color.copy(a).lerp(b, k);
  } };
}
var createBungeeFilm = makeFilm([0.12, 0.1, 0.18], (d) => {
  const { put, say, fade, step, u, t, tall, mix: mix3, clamp: clamp3 } = d, K = tall ? 0.72 : 1, coil = (x, y0, l, n = 40, c = "#dfe8ee") => {
    for (let i = 0; i <= n; i++) put((x + Math.sin(i * 0.9) * 0.2) * K, y0 - l * i / n, Math.cos(i * 0.9) * 0.2, 0.05, c, "Spring");
  };
  if (step === 0) {
    for (let i = 0; i < 4; i++) {
      const x = -2.4 + i * 1.6, l = 0.7 + i * 0.62;
      coil(x, 1.55, l);
      for (let j = 0; j < i; j++) put(x * K, 1.55 - l - 0.22 - j * 0.3, 0, 0.17, "#ffb84a", "One weight");
      put((x + 0.55) * K, 1.55 - l, 0, 0.06, "#ff5a4a", "The end of the spring");
    }
    say(0, "Every weight pulls it the same bit further", 0, -1.95);
  }
  if (step === 1) {
    [[-1.5, 0.28, 1], [1.5, 0.75, 1]].forEach(([x, A]) => {
      const y = Math.cos(t * 3) * A;
      coil(x, 1.7, 1.6 + y, 40);
      put(x * K, 1.7 - 1.85 - y, 0, 0.24, "#ffb84a", "Weight");
    });
    say(0, "a little pull", -1.5, -1.45);
    say(1, "a big pull", 1.5, -1.45);
    say(2, "both need the same time", 0, -1.95);
  }
  if (step === 2) {
    for (let i = 0; i < 60; i++) {
      const x = -2.9 + i * 0.1, w = clamp3(u * 0.8 - i * 0.035, 0, 1);
      if (w > 0) put(x * K, Math.sin((x + 2.9) * 2.6) * 0.7, 0, 0.06, "#6fd6ff", "The pen’s line");
    }
    const h = Math.min(59, u * 0.8 / 0.035);
    put((-2.9 + h * 0.1) * K, Math.sin(h * 0.26) * 0.7, 0.1, 0.16, "#ffb84a", "Weight");
    say(0, "Up and down, drawn over time: a sine curve", 0, -1.6);
  }
  if (step === 3) {
    const y = 1 - 2 * Math.abs(u * 0.22 % 2 - 1), h = (1 - y) / 2, st = clamp3((h - 0.5) / 0.5, 0, 1), kin = Math.max(0, h * 1 - st * st);
    [[h > 0 ? 1 - h : 1, "#6fd6a0", "Height"], [kin, "#6fb6ff", "Speed"], [st * st, "#ff7a5a", "Stretch"]].forEach(([v, c, n], i) => {
      for (let j = 0; j < 10; j++) put((-0.5 + i * 1.45) * K, -1.2 + j * 0.24, 0, j / 10 < v ? 0.11 : 0.03, j / 10 < v ? c : "#66707c", n);
      say(i, n, -0.5 + i * 1.45, i === 1 ? -1.88 : -1.52);
    });
    for (let i = 0; i < 12; i++) put(-2.3 * K, 1.5 - i / 11 * (h * 2.6), 0, 0.04, "#ffd23f", "Cord");
    put(-2.3 * K, 1.35 - h * 2.6, 0, 0.2, "#ff9a5c", "Jumper");
    say(3, "Height becomes speed, speed becomes stretch", 0, 1.95);
  }
}, { zoom: 1.3 });

// app/labs/bungee-physics.js
var G = 9.81;
var stretch = (m, k) => m * G / k;
var period = (m, k) => 2 * Math.PI * Math.sqrt(m / k);
var swing = (t, m, k, A) => A * Math.cos(2 * Math.PI * t / period(m, k));
var MASS = [0.5, 1, 2];
var SPRING = [50, 100];
var PULL = [4, 8, 12];
function waves(n) {
  const L = [];
  let g = 0;
  while (L.length < n && g++ < 400) {
    const q = { m: MASS[Math.floor(Math.random() * 3)], k: SPRING[Math.floor(Math.random() * 2)], A: PULL[Math.floor(Math.random() * 3)] }, l = L.at(-1);
    if (l && Math.abs(period(l.m, l.k) - period(q.m, q.k)) < 0.02) continue;
    L.push(q);
  }
  return L;
}
var same = (a, b) => Math.abs(period(a.m, a.k) - period(b.m, b.k)) < 0.01 && a.A === b.A;
var KC = 120;
var deep = (m, L, k = KC) => {
  const a = m * G / k;
  return L + a + Math.sqrt(a * a + 2 * a * L);
};
var best = (m, H, k = KC) => {
  let L = 0;
  for (let l = 1; l <= H; l++) if (deep(m, l, k) <= H) L = l;
  return L;
};
function jumpStep(s, m, L, dt, k = KC, c = 14) {
  const n = Math.max(1, Math.ceil(dt / 2e-3)), h = dt / n;
  for (let i = 0; i < n; i++) {
    const x = Math.max(0, s.y - L), damp2 = s.turned && x > 0 ? c : 0, a = G - k * x / m - damp2 * s.v / m;
    s.v += a * h;
    s.y += s.v * h;
    if (!s.turned && s.v <= 0 && s.y > 1) {
      s.turned = true;
      s.low = s.y;
    }
  }
}
var FOLK = { mouse: 40, rabbit: 50, fox: 60, bear: 110 };
function trip(last) {
  const who = Object.keys(FOLK).filter((k) => k !== last?.who);
  for (let i = 0; i < 300; i++) {
    const w = who[Math.floor(Math.random() * who.length)], H = 28 + Math.floor(Math.random() * 15), m = FOLK[w], L = best(m, H), low = H - deep(m, L);
    if (L >= 5 && low >= 0 && low <= 1.6) return { who: w, m, H };
  }
  return { who: "fox", m: 60, H: 40 };
}

// app/labs/bungee-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>A spring pulls back harder the further you stretch it. That makes things swing, and it stops a jumper.</p></div>
<div><h3>How the rounds work</h3><p><b>Weigh with a spring:</b> hang on weights, compare, and find out how heavy the purple box is. Then let it swing.</p><p><b>Draw the same wave:</b> choose weight, spring and pull, so that the pen follows the dashed line.</p><p><b>The jump:</b> make the cord longer or shorter. The jumper should stop less than 2 metres above the water. Four jumpers, as few jumps as possible.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Double weight and double spring:</b> the wave stays the same.</li><li><b>Work the jump out first:</b> weight × depth = half × stiffness × stretch squared.</li><li><b>Take the bear last.</b> Why does he need such a short cord?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does a pull twice as long not take twice the time?</li><li>Where in the jump is the speed greatest? Where is the force greatest?</li><li>How does a scale in the bathroom know your weight?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>A spring, a ruler and some screw nuts are enough. Wear safety glasses, because a stretched spring can fly off. The jump works at home with rubber bands and a doll, never with people.</p></div>
<div><h3>Where it fits</h3><p>High school: forces and energy (NGSS HS-PS3-1). AP Physics 1, units 2, 3 and 7: springs, energy, oscillations. In Georgia: grades 9 and 10, elastic force, energy, oscillations, and exam sections 2, 3 and 9.</p></div>
<div><h3>What is real and what is simplified</h3><p>Stretch, swing time and depth follow exactly from the laws. The spring weighs nothing and does not get tired. For the jump the cord obeys the same law, 120 newtons for each metre, and air is left out until the lowest point. The jumpers are drawn much too big, and we measure at their ears.</p></div>`;
var LEARNED = ["Twice the weight, twice the stretch.", "The time of a swing depends on weight and spring, not on the pull.", "Height turns into stretch: that is why the cord must be shorter than the tower."];
var ASK = [
  { q: "A spring gets 6 cm longer with 300 g. How much longer with 500 g?", right: "10 cm", wrong: ["8 cm", "15 cm"], why: "2 cm for each 100 g. Five times 2 cm is 10 cm." },
  { q: "You swing on a spring with a friend, so the weight is four times as big. How long does one swing take?", right: "Twice as long", wrong: ["Four times as long", "Just as long"], why: "The time grows with the root of the weight. The root of four is two." },
  { q: "Where in the jump is the jumper fastest?", right: "A little after the cord gets tight", wrong: ["At the lowest point", "When the cord just gets tight"], why: "He speeds up until the cord pulls as hard as his weight. Only then does it slow him down." }
];
var U = 0.075;
var REST = 1.7;
var YP = 0.9;
var UM = 0.125;
var NAME = { mouse: "Mouse", rabbit: "Rabbit", fox: "Fox", bear: "Bear" };
var HUE = { mouse: "#aab4be", rabbit: "#f4ead8", fox: "#f08a3c", bear: "#9a6a44" };
var cm = (x) => (Math.round(x * 1e3) / 10).toFixed(1).replace(".0", "");
var bungee_lab_default = kitLab({
  id: "bungee",
  title: "Bungee jump",
  blurb: "Stop one metre above the water.",
  topic: "Springs, swings, energy",
  subject: "Physics",
  steps: 5,
  notes,
  learned: LEARNED,
  film: { create: createBungeeFilm, at: [8, 17, 26], end: 38, captions: [[0, "Each weight pulls the spring by the same extra bit. That is why it can weigh things."], [8, "Pull a little or pull a lot: the big swing is longer, but also faster. The time is the same."], [17, "A pen on the weight, paper that runs past: up and down turns into a sine curve."], [26, "In the jump nothing is lost: height becomes speed, and speed becomes stretch."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 130, puffs: 30, drops: 110 }), W = V2(), L0 = V2(), GS = new T2.Group(), GJ = new T2.Group(), CX = -3.55;
    group.add(B);
    B.add(GS, GJ);
    const st = makeStand(6.5, U * 10), sp = makeSpring(), hung = Object.fromEntries([".5", "1", "2", "box"].map((k) => {
      const w = makeHookWeight(k);
      w.visible = false;
      GS.add(w);
      return [k, w];
    })), gr = makeGraph({ w: 5.3, h: 3.7, x: [0, 3], y: [-15, 15], nx: 3, ny: 6, xl: "time, s", yl: "height, cm" }), mark = mesh2(box2(1.15, 0.035, 0.05, 0.01), new T2.MeshBasicMaterial({ color: "#ff3b4a" }), CX - 0.5, 0, 0.1, GS), rd = label(0.55, 320, 88);
    mark.castShadow = false;
    GS.add(st.g, sp.g, gr.g, rd);
    st.g.position.x = CX;
    sp.g.position.set(CX, 6.42, 0);
    st.zero(6.42 - REST);
    gr.g.position.set(1.75, 0, -0.9);
    const foot = (k) => {
      const g = new T2.Group(), w = makeHookWeight(k);
      w.position.y = w.userData.low;
      g.add(w);
      g.userData = { mouth: w.userData.low, hit: [1, 1.5] };
      return g;
    }, IT = { w1: "1", w2: "2", wb: "box" };
    for (const k in IT) H.add(k, foot(IT[k]), { kind: "drop", name: "Hang me on", mouth: 0.4 });
    const tw = makeTower(UM, YP), cord = makeCord(), pool = makePool(5.2, 1.15, 3, { hex: "#5fd0e0" }), folk = Object.fromEntries(Object.keys(NAME).map((k) => {
      const a = makeSuspect(k), g = new T2.Group();
      a.g.scale.setScalar(0.46);
      g.add(a.g);
      g.visible = false;
      GJ.add(g);
      return [k, { g, a }];
    })), hd = makeDisplay(2.1, 0.62), wl = label(0.55, 420, 88), good = mesh2(box2(2.6, 2 * UM, 0.04, 0.01), new T2.MeshBasicMaterial({ color: "#4dff9a", transparent: true, opacity: 0.32, depthWrite: false }), 0, YP + UM, -0.3, GJ);
    good.castShadow = false;
    GJ.add(tw.g, cord.g, pool.g, hd.g, wl);
    tw.g.position.set(-3.8, 0, -0.3);
    const JX = -3.8 + 2.15;
    pool.g.position.set(JX + 0.75, 0, 0);
    pool.level = YP;
    good.position.x = JX + 0.3;
    hd.g.position.set(3.1, 4.7, -0.6);
    const lg = new T2.Group();
    lg.userData = { mouth: 0.4, hit: [1, 1.1] };
    mesh2(new T2.TorusGeometry(0.2, 0.055, 12, 32), paint2("#ff8a3c", { clearcoat: 1 }), 0, 0.1, 0, lg);
    const loop = H.add("loop", lg, { kind: "aim", name: "Pull the cord", contact: false });
    loop.off = V2();
    const ghost = mesh2(box2(9.6, 6.5, 0.5), new T2.MeshBasicMaterial({ visible: false }), 0, 3.25, 0, B);
    ghost.castShadow = false;
    let k0 = 50, load = null, x = 0, v = 0, swinging = null, tq = 0, sc = 1, q = { m: 1, k: 50, A: 8 }, list = [], lvl = 0, tries = 0, tot = 0, J = null, L = 15, s = { y: 0, v: 0 }, jumps = 0, res = "", wet = 0, ghosts = 0;
    const lab_ = () => S.k === "lab", mass = () => load ? { ".5": 0.5, 1: 1, 2: 2, box: 1.5 }[load] : 0, wx = (a) => B.position.x + a * sc, mw = (a, b, z = 0.4) => B.localToWorld(W.set(a, b, z)), show = (k) => {
      S.k = k;
      GS.visible = k === "lab";
      GJ.visible = k === "jump";
    }, hang = (k) => {
      load = k;
      for (const w in hung) hung[w].visible = w === k;
    }, stiff = (k) => {
      k0 = k;
      sp.m.color.set(k > 60 ? "#8fb8ff" : "#eef3f7");
    };
    const T_ = () => ({ x: wx(CX), z: 0, top: (6.42 - REST - x * 100 * U) * sc, r: 0.8, bottom: () => (6.42 - REST - x * 100 * U - 0.3) * sc, place: true, label: "the hook" }), hangStep = (n, key, hint, after) => ({ step: n, items: [key], enter: () => {
      hang(null);
    }, next: () => ({ key, to: T_() }), hint, stuck: "Hang the weight on the hook.", after }), rest = (n, hint, to, sec = 4.2) => ({ step: n, quiet: true, hint, to, sec }), P = {};
    const restart = () => {
      swinging = null;
      gr.clear();
      gr.path(Array.from({ length: 91 }, (_, i) => [i / 30, swingY(list[lvl], i / 30)]), "#8a8478", 9, true);
      hangQ();
    }, swingY = (o, t) => -swing(t, o.m, o.k, o.A), hangQ = () => {
      stiff(q.k);
      hang(String(q.m).replace("0.", "."));
      x = stretch(q.m, q.k);
      v = 0;
    }, cyc = (key, A) => () => {
      if (S.phase !== "set") return;
      q[key] = A[(A.indexOf(q[key]) + 1) % A.length];
      hangQ();
      if (key === "A") x += 0;
      c.sound.pop(440, 0.07, 1.2);
      c.refresh();
    }, letgo = (o, line) => {
      swinging = { ...o, line };
      tq = 0;
    }, tryIt = () => {
      tries++;
      gr.clear(false);
      letgo({ ...q }, 1);
      c.go("draw");
    };
    const newJ = () => {
      J = trip(J);
      tw.height(J.H);
      jumps = 0;
      s = { y: 0, v: 0 };
      res = "";
      for (const k in folk) folk[k].g.visible = k === J.who;
      L = clamp2(Math.round(J.H * 0.3), 5, 30);
      hd.say(`${J.H} m`);
    }, set = (d) => {
      L = clamp2(L + d, 3, 40);
      c.sound.pop(620 - L * 9, 0.06, 1.1);
      c.refresh();
    }, jump = () => {
      if (S.phase !== "cord") return;
      jumps++;
      s = { y: 0, v: 0, turned: false };
      wet = 0;
      res = "";
      c.go("fall");
    }, low = () => J.H - s.low, tipY = () => YP + J.H * UM;
    return {
      first: "weigh",
      views: (m) => m === "jump" ? "jump" : "lab",
      modes: { weigh() {
        show("lab");
        stiff(50);
        hang(null);
        x = 0;
        v = 0;
        swinging = null;
        gr.clear();
        c.go("h1");
      }, wave() {
        show("lab");
        list = waves(4);
        lvl = 0;
        tot = 0;
        tries = 0;
        q = { m: 1, k: 50, A: 8 };
        restart();
        c.go("set");
      }, jump() {
        show("jump");
        lvl = 0;
        tot = 0;
        J = null;
        newJ();
        c.go("cord");
      } },
      phases: {
        h1: hangStep(1, "w1", "Hang the 1 kg weight on the spring."),
        r1: { step: 1, quiet: true, hint: "19.6 cm longer." },
        b2: { step: 2, enter: () => hang(null), hint: "Now 2 kg, twice the weight. How much longer will the spring get?", buttons: [["30 cm", c.bet("a1", 0, "h2")], ["39 cm", c.bet("a1", 1, "h2")], ["78 cm", c.bet("a1", 0, "h2")]] },
        h2: hangStep(2, "w2", "Hang the 2 kg weight on and see."),
        r2: { step: 2, quiet: true, hint: "Twice the weight, twice the stretch: 39.2 cm." },
        h3: hangStep(3, "wb", "The spring is a scale now. Hang the purple box on it."),
        r3: { step: 3, quiet: true, hint: "It settles …" },
        b3: { step: 3, hint: "29.4 cm longer. How heavy is the box?", buttons: [["1.5 kg", c.bet("a2", 1, "ok3")], ["1.2 kg", c.bet("a2", 0, "ok3")], ["3 kg", c.bet("a2", 0, "ok3")]] },
        ok3: { step: 3, quiet: true, hint: "1.5 kg: exactly in the middle between 19.6 cm and 39.2 cm." },
        b4: { step: 4, enter: () => {
          hang("1");
          x = stretch(1, 50);
          v = 0;
        }, hint: "We pull 1 kg down 4 cm and let go. Then 12 cm. Which swing takes longer?", buttons: [["The big one", c.bet("a3", 0, "two")], ["The small one", c.bet("a3", 0, "two")], ["Both the same", c.bet("a3", 1, "two")]] },
        two: { step: 4, quiet: true, enter: () => {
          gr.clear();
          ghosts = 0;
          letgo({ m: 1, k: 50, A: 4 }, 1);
        }, hint: () => ghosts ? "The big one is faster on its way: 0.89 s, both of them." : "First 4 cm …" },
        b5: { step: 5, hint: "Now 2 kg in place of half a kilogram: four times the weight. One swing takes …", buttons: [["Twice as long", c.bet("a4", 1, "four")], ["Four times as long", c.bet("a4", 0, "four")], ["Just as long", c.bet("a4", 0, "four")]] },
        four: { step: 5, quiet: true, enter: () => {
          gr.clear();
          ghosts = 0;
          hang(".5");
          x = stretch(0.5, 50);
          letgo({ m: 0.5, k: 50, A: 8 }, 1);
        }, hint: () => ghosts ? "2 kg: 1.26 s. Twice as long, because two times two is four." : "Half a kilogram: 0.63 s …" },
        set: { enter: () => {
          swinging = null;
          hangQ();
        }, next: () => null, hint: () => `Wave ${lvl + 1} of 4. Choose weight, spring and pull, so that the pen follows the dashed line.`, buttons: () => [[`${q.m} kg`, cyc("m", MASS)], [q.k > 60 ? "Hard spring" : "Soft spring", cyc("k", SPRING)], [`Pull ${q.A} cm`, cyc("A", PULL)], ["Let go!", tryIt, true]], stuck: "Change something, then press Let go." },
        draw: { quiet: true, hint: "The pen draws …" },
        off: { quiet: true, hint: () => {
          const a = period(q.m, q.k), z = period(list[lvl].m, list[lvl].k);
          return Math.abs(a - z) > 0.01 ? a > z ? "Too slow. A lighter weight or a harder spring swings faster." : "Too fast. A heavier weight or a softer spring swings slower." : "The time is right! Only the pull is not.";
        } },
        hit: { quiet: true, hint: () => tries === 1 ? "Exactly the same, at the first try!" : "Exactly the same!" },
        cord: { items: ["loop"], enter: () => {
          s = { y: 0, v: 0 };
          res = "";
        }, next: () => ({ key: "loop", to: { x: wx(JX), z: 0, top: (tipY() - best(J.m, J.H) * UM) * sc, r: 0.5, bottom: () => 0, label: `${best(J.m, J.H)} m` }, go: () => {
          L = best(J.m, J.H);
          jump();
        } }), hint: () => jumps ? `The cord was ${S.L0} m. Change it and jump again.` : `${NAME[J.who]}, ${J.m} kg, ${J.H} m above the water. How long should the cord be?`, buttons: () => [["− 1 m", () => set(-1)], ["+ 1 m", () => set(1)], ["Jump!", () => {
          S.L0 = L;
          jump();
        }, true]], stuck: "Choose the cord, then press Jump." },
        fall: { quiet: true, hint: "3, 2, 1 …" },
        high: { hint: () => res === "wet" ? `Splash! The cord was ${f1(-low())} m too long.` : `Safe, but still ${f1(low())} m above the water. A little braver!`, buttons: [["Once more", "cord", true]], stuck: "Press Once more." },
        star: { hint: () => `Perfect! Only ${f1(low())} m above the water.`, buttons: () => [[lvl < 3 ? "Next jumper" : "To the result", () => {
          tot += jumps;
          if (lvl < 3) {
            lvl++;
            newJ();
            c.go("cord");
          } else {
            c.addRun({ k: "jump", n: tot });
            c.win({ jump: 1, n: tot });
          }
        }, true]], stuck: "Press Next jumper." },
        done: { items: [] }
      },
      targets: (i) => IT[i.key] ? [T_()] : [],
      onDrop(i) {
        hang(IT[i.key]);
        v = 0.1;
        c.sound.pop(240, 0.12, 0.8);
        c.go({ w1: "r1", w2: "r2", wb: "r3" }[i.key]);
      },
      onAim(i, p) {
        if (S.phase === "cord") {
          const n = clamp2(Math.round((tipY() - p.y / sc) / UM), 3, 40);
          if (n !== L) {
            L = n;
            c.refresh();
          }
        }
      },
      onShoot() {
      },
      onTap() {
        set(1);
      },
      layout(n) {
        sc = n ? 0.62 : 1;
        B.scale.setScalar(sc);
        B.position.set(n ? 0 : S.mode === "jump" ? -0.5 : -0.7, 0, 0);
        for (const k of [...Object.keys(IT), "loop"]) {
          H.items[k].model.scale.setScalar(sc);
          H.items[k].hit.scale.setScalar(sc * (n ? 1.2 : 1));
        }
        return { items: { w1: [wx(-1.2), 1.1], w2: [wx(-1.2), 1.1], wb: [wx(-1.2), 1.1], loop: [wx(JX), 0, 3 * sc] }, elephant: n ? [0.32, 2.3, 6.2, -0.45] : [S.mode === "jump" ? 0.95 : 1, 6.9, 0.1, -0.62], frame: { tall: n ? 5.8 : 6.9, wide: n ? 6.4 : 14.8, lift: n ? 2.3 : 3, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        let lk = L0.set(B.position.x, 3 * sc, 0.5);
        if (lab_()) {
          if (swinging) {
            tq += f;
            const o = swinging, y = swing(tq, o.m, o.k, o.A / 100);
            x = stretch(o.m, o.k) + y;
            if (o.line && tq <= 3) gr.add(tq, -y * 100, ghosts ? 1 : 0);
            if (Math.floor(tq / period(o.m, o.k)) !== S.bt) {
              S.bt = Math.floor(tq / period(o.m, o.k));
              c.sound.pop(330 + o.k * 2, 0.05, 0.8);
            }
          } else {
            const m = Math.max(mass(), 0.05), g = load ? stretch(mass(), k0) : 0, n = 6;
            for (let i = 0; i < n; i++) {
              v += (-(x - g) * k0 / m - v * (load ? 2.6 : 9)) * f / n;
              x += v * f / n;
            }
            if (p === "set") {
              const A = q.A / 100, aim = g + A;
              x += (aim - x) * damp(8, f);
              v = 0;
            }
          }
          const yb = 6.42 - REST - x * 100 * U;
          sp.len(REST + x * 100 * U);
          if (load) hung[load].position.set(CX, yb + 0.1, 0);
          mark.position.y = yb;
          rd.position.set(CX + 2, yb, 0.3);
          const quiet_ = !swinging && Math.abs(v) < 0.02;
          rd.visible = p !== "done" && !swinging && p !== "set";
          rd.say(p === "b3" || quiet_ || p[0] === "b" ? `${cm(load ? stretch(mass(), k0) : 0)} cm` : `${cm(Math.max(0, x))} cm`);
          gr.g.visible = !["h1", "r1", "b2", "h2", "r2", "h3", "r3", "b3", "ok3"].includes(p);
          gr.tick?.();
          if (p === "r1" && S.t > 4.4) c.go("b2");
          if (p === "r2" && S.t > 4.8) c.go("h3");
          if (p === "r3" && S.t > 4) c.go("b3");
          if (p === "ok3" && S.t > 4) c.go("b4");
          if (p === "two" || p === "four") {
            if (tq > 3.1 && !ghosts) {
              ghosts = 1;
              if (p === "four") {
                hang("2");
                letgo({ m: 2, k: 50, A: 8 }, 1);
              } else letgo({ m: 1, k: 50, A: 12 }, 1);
              c.refresh();
            }
            if (ghosts && tq > 5.2) {
              swinging = null;
              if (p === "two") c.go("b5");
              else {
                c.addRun({ k: "weigh", n: 1 });
                c.win({ weigh: 1 });
              }
            }
          }
          if (p === "draw" && tq > 3.1) {
            swinging = null;
            if (same(q, list[lvl])) {
              c.chord(true, 523 + lvl * 50);
              gr.g.getWorldPosition(W);
              fx.spark(W.x, W.y + 3 * sc, W.z + 0.4, 80, 3.6, "#ffd34d");
              c.go("hit");
            } else {
              c.sound.pop(200, 0.14, 0.7);
              c.go("off");
            }
          }
          if (p === "off" && S.t > 3.2) c.go("set");
          if (p === "hit" && S.t > 2.4) {
            tot += tries;
            tries = 0;
            if (lvl < 3) {
              lvl++;
              restart();
              c.go("set");
            } else {
              c.addRun({ k: "wave", n: tot });
              c.win({ wave: 1, n: tot });
            }
          }
        }
        if (S.k === "jump" && J) {
          const F = folk[J.who], ty = tipY(), falling = p === "fall" && S.t > 0.5;
          if (falling || p === "high" || p === "star") {
            if (res !== "wet" || p !== "fall") jumpStep(s, J.m, L, f, KC, res === "wet" ? 60 : 26);
            if (p === "fall") c.sound.hiss?.(Math.min(0.05, Math.abs(s.v) * 2e-3), 500 + Math.abs(s.v) * 60);
            if (p === "fall" && !wet && s.y > J.H) {
              wet = 1;
              res = "wet";
              s.low = deep(J.m, L);
              pool.splash(-0.75, 2.4, 0.5);
              mw(JX, YP + 0.1);
              fx.splash(W.x, W.y, W.z, 70, 4.4);
              c.sound.pop(110, 0.35, 0.8);
              S.tw = S.t;
            }
            if (p === "fall" && (res === "wet" ? S.t > S.tw + 1.6 : s.turned && s.v <= 0)) {
              c.sound.hiss?.(0, 500);
              if (res !== "wet") {
                const l = low();
                res = l <= 2.05 ? "star" : "high";
                if (res === "star") {
                  c.chord(true, 587);
                  mw(JX, YP + l * UM + 0.4);
                  fx.spark(W.x, W.y, W.z, 90, 4, "#ffd34d");
                } else c.sound.pop(330, 0.12, 0.8);
              }
              c.go(res === "star" ? "star" : "high");
            }
          }
          const out = falling || p === "high" || p === "star", yy = Math.min(s.y, J.H + (res === "wet" ? 6.5 : 0)), headY = ty - yy * UM, hgt = 1.25;
          F.g.position.set(JX, out ? headY + hgt + 0.05 : ty + 0.12, 0);
          const flip = out ? clamp2(p === "fall" ? (S.t - 0.5) * 3 : 1, 0, 1) : 0;
          F.g.position.y = out ? mix2(ty + 0.12, headY, flip) : ty + 0.12;
          F.a.g.position.y = 0;
          F.g.rotation.z = 0;
          F.a.g.rotation.set(0, 0.35, flip * Math.PI);
          F.a.g.position.y = flip * hgt;
          F.a.head.rotation.z = Math.sin(t * 9) * 0.06 * (p === "cord" ? 1 : 2.4);
          const feet = out ? F.g.position.y + hgt : 0, Lu = L * UM;
          if (!out) cord.set(JX, ty, Lu, 0);
          else cord.set(JX, ty, Math.max(0.02, ty - feet), clamp2((s.y - L) / 26, 0, 1));
          loop.home.set(wx(JX), (ty - Lu - 0.1) * sc, 0.1);
          loop.pos?.copy(loop.home);
          wl.visible = p === "cord";
          wl.position.set(JX + 1, ty - Lu + 0.1, 0.4);
          wl.say(`${L} m`);
          good.material.opacity = 0.22 + 0.12 * Math.sin(t * 3);
          pool.tick(f, t);
          lk = p === "fall" ? mw(JX, headY) : L0.set(wx(JX), ty * sc * 0.8, 0.5);
        }
        stage.dim += (0.05 - stage.dim) * damp(4, f);
        return { look: p === "done" ? null : lk, wow: p === "fall" ? 0.5 : p === "star" || p === "hit" ? 0.7 : 0 };
      },
      over: (r) => r.weigh ? "You can read springs now!" : r.wave ? `Four waves with ${r.n} tries!` : `Four jumpers, ${r.n} jumps, all dry!`,
      after: (r) => r.weigh ? [["Draw the same wave", "wave"], ["The jump", "jump"]] : r.wave ? [["Four new waves", "wave"], ["The jump", "jump"]] : [["Four new jumpers", "jump"], ["Draw the same wave", "wave"]],
      next: [["The jump", "Just above the water", "jump", "jump"], ["Draw the same wave", "Weight, spring, pull", "wave", "wave"], ["Why does it bounce?", "Height becomes stretch", "film"]],
      card: (r) => r.weigh ? { big: "1.5 kg", n: 1.5, unit: "kg", label: "was in the purple box", say: S.a1 && S.a3 ? "You have a feeling for springs." : "Same steps for the weight, same steps for the stretch.", bars: [["1 kg", 0.1962], ["Purple box", 0.2943], ["2 kg", 0.3924]].map(([n, y], i) => ({ name: n, v: y, text: `${cm(y)} cm`, fill: i === 1 ? "#8a5cc4" : "#e0a83c", main: i === 1 })), ask: ASK[0] } : r.wave ? { n: r.n, unit: "", label: "tries for four waves", say: r.n <= 5 ? "You see the weight in the wave!" : "Look at the time first, then at the height.", bars: [["0.5 kg", 0.5, 50], ["1 kg", 1, 50], ["2 kg", 2, 50]].map(([n, m, k], i) => ({ name: n, v: period(m, k), text: `${period(m, k).toFixed(2)} s`, fill: "#5fb0ff", main: i === 2 })), ask: ASK[1] } : { n: r.n, unit: "", label: "jumps for four jumpers", say: ((b) => b && r.n <= b ? "The best round in this class!" : `The best round in this class: ${b} jumps.`)(c.best("jump", true)), bars: [["Mouse", 40], ["Fox", 60], ["Bear", 110]].map(([n, m], i) => ({ name: `${n}, 40 m`, v: best(m, 40), text: `${best(m, 40)} m`, fill: Object.values(HUE)[[0, 2, 3][i]], main: i === 1 })), ask: ASK[2] },
      stats: () => lab_() ? ["set", "draw", "off", "hit"].includes(S.phase) || S.mode === "wave" ? [[`${q.m} kg`, "weight"], [`${q.k} N/m`, "spring"], [`${period(q.m, q.k).toFixed(2)} s`, "one swing"]] : [[load === "box" && !["ok3", "b4"].includes(S.phase) ? "? kg" : `${mass()} kg`, "weight"], [`${cm(load ? stretch(mass(), k0) : 0)} cm`, "longer"], [`${k0} N/m`, "spring"]] : [[`${J.m} kg`, "weight"], [`${J.H} m`, "height"], [`${L} m`, "cord"]],
      chartEmpty: "Every dry jump lands here.",
      row: (r) => r.k === "jump" ? ["Four jumpers", `${r.n}`, 400 / Math.max(4, r.n), "#f08a3c"] : r.k === "wave" ? ["Four waves", `${r.n}`, 400 / Math.max(4, r.n), "#5fb0ff"] : ["Weigh with a spring", "✓", 100, "#e0a83c"],
      leave() {
        c.sound.hiss?.(0, 500);
      },
      debug: { hangOn: (k) => {
        hang(k);
        v = 0.1;
        c.go({ 1: "r1", 2: "r2", box: "r3" }[k]);
      }, solve: () => {
        q = { ...list[lvl] };
        tryIt();
      }, bad: () => {
        q = { m: 2, k: 50, A: 4 };
        if (same(q, list[lvl])) q.A = 12;
        tryIt();
      }, cord: (l) => {
        L = l ?? best(J.m, J.H);
        S.L0 = L;
        jump();
      } }
    };
  }
});
var f1 = (z) => z.toFixed(1);
export {
  bungee_lab_default as default
};
