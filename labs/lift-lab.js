// app/labs/lift-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp, ease } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";
import { makeArrow } from "../core/worlds.js";
import { makeDisplay } from "../core/circuit.js";

// app/core/machines.js
import * as T from "three";
import { V, clamp, mix } from "../core/util.js";
import { mesh, paint, box, print, write } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { makeFilm } from "../core/filmkit.js";
var steel = () => new T.MeshStandardMaterial({ color: "#dfe5ea", metalness: 1, roughness: 0.2, envMapIntensity: 1.2 });
var TAU = Math.PI * 2;
var Y = V(0, 1, 0);
var D = V();
var wood = (w = 512, h = 128, base = "#d89c5c") => new T.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.3, map: print(w, h, (q, W2, Hh) => {
  q.fillStyle = base;
  q.fillRect(0, 0, W2, Hh);
  for (let i = 0; i < 18; i++) {
    q.strokeStyle = i % 3 ? "rgba(120,66,20,.22)" : "rgba(90,46,12,.30)";
    q.lineWidth = 1 + i % 4;
    q.beginPath();
    for (let x = 0; x <= W2; x += 16) q.lineTo(x, i * Hh / 17 + Math.sin(x * 0.012 + i) * 5);
    q.stroke();
  }
}) });
function makeLever({ L = 7.84, hf = 0.45 } = {}) {
  const g = new T.Group(), plank = new T.Group(), piv = new T.Group();
  g.add(plank, piv);
  mesh(box(L + 1.5, 0.18, 1.7, 0.06), wood(), -0.1, 0.09, 0, plank);
  for (let i = 1; i < 8; i++) mesh(new T.BoxGeometry(0.03, 0.01, 1.5), paint("#7a4a20"), -L / 2 + i * 0.98, 0.185, 0, plank).castShadow = false;
  const s = new T.Shape();
  s.moveTo(-0.5, 0);
  s.lineTo(0.5, 0);
  s.lineTo(0.08, 1);
  s.lineTo(-0.08, 1);
  s.lineTo(-0.5, 0);
  mesh(new T.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).translate(0, 0, -0.75).scale(1, hf, 1), paint("#e2333f", { clearcoat: 1, roughness: 0.3 }), 0, 0, 0, piv);
  const knob = mesh(new T.SphereGeometry(0.24, 24, 18), paint("#e2333f", { clearcoat: 1 }), L / 2 - 0.1, 0.4, 0, plank);
  void knob;
  return { g, plank, piv, L, hf, set(a, u) {
    const b = L - a, s0 = Math.min(hf / a, 0.95), s1 = -Math.min(hf / b, 0.95), ang = Math.asin(mix(s0, s1, u)), px = -L / 2 + a;
    piv.position.x = px;
    const c = Math.cos(ang), n = Math.sin(ang);
    plank.rotation.z = ang;
    plank.position.set(px + (L / 2 - a) * c, hf + 0.02 + (L / 2 - a) * n, 0);
    return { x: px - a * c - 0.18 * n, y: hf - a * n + 0.2 * c, ang, hx: px + b * c, hy: hf + b * n + 0.4, rise: a * (s0 - Math.sin(ang)), way: b * (s0 - Math.sin(ang)) };
  } };
}
function makeRamp({ h = 1.6 } = {}) {
  const g = new T.Group(), P = new T.Group(), pl = mesh(new T.BoxGeometry(1, 0.16, 1.9).translate(-0.5, -0.08, 0), wood(), 0, h, 0, g), X = 4;
  mesh(box(2.6, h, 2.2, 0.06).translate(0, h / 2, 0), wood(256, 256, "#c98f52"), X + 1.3, 0, 0, P);
  g.add(P);
  const roll = [...Array(9)].map(() => mesh(new T.CylinderGeometry(0.07, 0.07, 1.7, 12).rotateX(Math.PI / 2), steel(), 0, 0, 0, g));
  mesh(new T.CylinderGeometry(0.09, 0.09, 1.4, 14), steel(), X + 2.1, h + 0.7, 0, P);
  const wheel = mesh(new T.CylinderGeometry(0.34, 0.34, 0.3, 28).rotateX(Math.PI / 2), paint("#e2333f", { clearcoat: 1 }), X + 2.1, h + 1.35, 0, P);
  let L = 6, a = 0;
  return { g, X, h, wheel, get ang() {
    return a;
  }, set(l) {
    L = l;
    a = Math.asin(h / l);
    pl.scale.x = l;
    pl.position.x = X;
    pl.rotation.z = a;
    roll.forEach((r, i) => {
      const d = (i + 0.5) / 9 * l;
      r.position.set(X - Math.cos(a) * d, h - Math.sin(a) * d, 0);
    });
  }, at(u, o = D) {
    const d = (1 - u) * (L - 0.9) - (u > 1 ? 0 : 0);
    return o.set(X - Math.cos(a) * d, h - Math.sin(a) * d + 0.07, 0);
  } };
}
function makeHoist({ H = 6.3, X = 2.9 } = {}) {
  const g = new T.Group(), s = new T.Group(), blue = paint("#2f5f9a", { clearcoat: 0.6 }), red = paint("#e2333f", { clearcoat: 1 });
  for (const x of [-X, X]) {
    mesh(box(0.3, H, 0.3, 0.05), blue, x, H / 2, -0.9, s);
    mesh(box(0.5, 0.16, 2.6, 0.05), blue, x, 0.08, -0.2, s);
  }
  mesh(box(X * 2 + 0.9, 0.36, 0.4, 0.06), blue, 0, H, -0.9, s);
  mesh(box(1.6, 0.3, 1.3, 0.05), blue, 0, H, -0.4, s);
  g.add(fuse(s, { roughness: 0.35, clearcoat: 0.8 }));
  const plat = new T.Group();
  g.add(plat);
  mesh(box(3, 0.16, 2, 0.05), wood(), 0, 0.08, 0, plat);
  for (const x of [-1.42, 1.42]) mesh(box(0.1, 3.3, 0.1, 0.03), steel(), x, 1.7, 0, plat);
  mesh(box(3, 0.16, 0.5, 0.05), steel(), 0, 3.4, 0, plat);
  const wm = new T.CylinderGeometry(0.3, 0.3, 0.16, 28).rotateX(Math.PI / 2), up = [0, 1, 2].map((i) => mesh(wm, red, 0, H - 0.55, 0, g)), dn = [0, 1, 2].map((i) => mesh(wm, red, 0, 3.95, 0, plat)), rm = new T.MeshStandardMaterial({ color: "#f1d9a6", roughness: 0.7 }), rope = [...Array(8)].map(() => mesh(new T.CylinderGeometry(0.045, 0.045, 1, 10).translate(0, 0.5, 0), rm, 0, 0, 0, g)), hand = mesh(new T.SphereGeometry(0.24, 24, 18), red, 0, 0, 0, g), line = (r, x0, y0, x1, y1) => {
    r.visible = true;
    r.position.set(x0, y0, 0.02);
    D.set(x1 - x0, y1 - y0, 0);
    r.scale.set(1, D.length(), 1);
    r.quaternion.setFromUnitVectors(Y, D.normalize());
  };
  let spin = 0;
  return { g, plat, hand, X, set(n, y, pulled = 0, hx = 4.5, hy = 2.2) {
    const k = n / 2;
    plat.position.y = y;
    const uy = H - 0.55, dy = y + 3.95;
    rope.forEach((r) => {
      r.visible = false;
    });
    const xs = (i) => (i - (k - 1) / 2) * 0.82;
    for (let i = 0; i < 3; i++) {
      up[i].visible = dn[i].visible = i < k;
      if (i < k) {
        up[i].position.x = xs(i) + 0.3;
        dn[i].position.x = xs(i);
      }
    }
    for (let i = 0; i < k; i++) {
      line(rope[i * 2], xs(i) - 0.3, dy, xs(i) - 0.3, i ? uy : uy + 0.4);
      line(rope[i * 2 + 1], xs(i) + 0.3, dy, xs(i) + 0 + 0.3 - 0, uy);
    }
    const ex = xs(k - 1) + 0.6;
    line(rope[7], ex, uy, hx, hy);
    hand.position.set(hx, hy, 0);
    spin = pulled * 3;
    up.forEach((w) => {
      w.rotation.z = -spin;
    });
    dn.forEach((w) => {
      w.rotation.z = -spin * 0.7;
    });
  } };
}
var BL = 2.2;
var BH = 0.46;
function makeBlock(i) {
  const c = ["#e2473f", "#ff9a2e", "#ffd23f", "#3fb06c", "#2f86de"][i], g = new T.Group();
  mesh(box(BL, BH - 0.02, 1.3, 0.06).translate(0, BH / 2, 0), paint(c, { roughness: 0.35, clearcoat: 0.8 }), 0, 0, 0, g);
  const t = mesh(new T.PlaneGeometry(BL * 0.92, 0.3), new T.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.5, map: print(640, 96, (q, w, h) => {
    q.clearRect(0, 0, w, h);
    q.strokeStyle = "rgba(20,24,32,.65)";
    q.lineWidth = 4;
    for (let k = 0; k <= 22; k++) {
      const x = 6 + k / 22 * (w - 12);
      q.beginPath();
      q.moveTo(x, h);
      q.lineTo(x, h - (k % 11 ? k % 5 ? 14 : 22 : 40));
      q.stroke();
    }
  }) }), 0, BH * 0.34, 0.655, g);
  t.castShadow = false;
  g.userData = { mouth: BH, hit: [BL * 0.45, BH] };
  return g;
}
var createLiftFilm = makeFilm([0.12, 0.1, 0.24], (d) => {
  const { put, say, fade, step, u, t, tall, seed, mix: mix3, clamp: clamp3 } = d, K = tall ? 0.72 : 1, bar = (x0, x1, y0, y1, c, n, r = 0.15) => {
    for (let x = x0; x <= x1 + 1e-3; x += 0.3) for (let y = y0; y <= y1 + 1e-3; y += 0.3) put(x * K, y, 0, r * K, c, n);
  }, W2 = "#ff9a5c", S = "#5fb0ff";
  if (step === 0) {
    const k = 0.5 + 0.5 * Math.sin(u * 1.4 - 1.5), an = mix3(0.3, -0.06, k), px = -2;
    for (let i = 0; i <= 20; i++) {
      const x = px - 0.9 + i * 0.3, dx = x - px;
      put(x * K, -0.2 - dx * -Math.sin(an) * 1, 0, 0.12 * K, "#d9a566", "Plank");
    }
    put(px * K, -0.6, 0, 0.28 * K, "#ff5a5a", "Pivot");
    const ey = -0.2 - 0.9 * Math.sin(an);
    for (let i = 0; i < 9; i++) put((px - 0.9 + (i % 3 - 1) * 0.3) * K, ey + 0.3 + Math.floor(i / 3) * 0.3, 0, 0.16 * K, W2, "Load, 6 parts");
    put((px + 5.1) * K, -0.2 + 5.1 * Math.sin(an) + 0.34, 0, 0.18 * K, S, "Your push, 1 part");
    say(0, ["Six times as far from the pivot", "six times less force"], 0, -1.9);
    say(1, "but your hand moves six times as far", 0, 2, u > 4);
  }
  if (step === 1) {
    const k = fade(u - 2, 3), a = 6, w0 = 1, w = mix3(1, 6, k), n = 36;
    for (let i = 0; i < n; i++) {
      const cols = 6, x0 = i % 6 * 0.16 - 0.4, y0 = Math.floor(i / 6) * 0.42 - 1.1, x1 = (i % 18 - 8.5) * 0.36, y1 = Math.floor(i / 18) * 0.42 - 0.3;
      void cols;
      put(mix3(x0 * 1.9, x1, k) * K, mix3(y0, y1, k), 0, 0.16 * K, i % 2 ? S : "#7cc4ff", "One part of the work");
    }
    void a;
    void w0;
    void w;
    say(0, k < 0.5 ? ["Much force, short way", "straight up"] : ["Little force, long way", "with a machine"], 0, -1.9);
    say(1, "Always the same number of parts: the work", 0, 2, u > 5);
  }
  if (step === 2) {
    const f = [0.55, 1.6];
    for (let q = 0; q < 2; q++) {
      const y = q ? -0.8 : 1, p = clamp3(u * f[q] / 5, 0, 1);
      for (let i = 0; i < 14; i++) {
        const on = i / 14 < p;
        put((-3 + i * 0.45) * K, y, 0, 0.17 * K, on ? q ? "#ffd34d" : "#6fd6a0" : "#3a4560", "One part of the work");
      }
    }
    say(0, "Slow: little power", 0, 1.7);
    say(1, ["Same work in less time", "that is more power"], 0, -1.9);
  }
  if (step === 3) {
    const o = Math.sin(clamp3(u - 1, 0, 3) / 3 * 1.57) * 0.9;
    bar(-3.3, -0.3, -1.2, -0.6, "#8a6a4a", "Table");
    const xs = [-1.2 + 0.1, -0.9 + o * 0.35, -0.75 + o * 1];
    xs.forEach((x, i) => bar(x - 0.75, x + 0.76, -0.2 + i * 0.45 - 0.06, -0.2 + i * 0.45, ["#e2473f", "#ffd23f", "#2f86de"][i], "Block", 0.14));
    const m = (xs[0] + xs[1] + xs[2]) / 3;
    for (let i = 0; i < 9; i++) put(m * K, 1.6 - i * 0.32, 0.4, 0.07, "#7dffb4", "Balance point");
    say(0, ["As long as the balance point is over the table", "nothing falls"], 0, -1.9);
  }
}, { zoom: 1.3 });

// app/labs/lift-physics.js
var W = 1200;
var MAX = 200;
var M = 0.625;
var lever = (a, L = 7.84) => W * a / (L - a);
var ramp = (L, h = 1.6) => W * h / L;
var hoist = (n) => W / n;
var RAMPS = [3.2, 6.4, 9.6];
var ROPES = [2, 4, 6];
var LEN = 22;
var N = 5;
var HARM = Array.from({ length: N }, (_, i) => LEN / 2 / (N - i));
var FAR = HARM.reduce((a, b) => a + b, 0);
function check(x, half = 1.1) {
  for (let i = 0; i < x.length; i++) {
    const up = x.slice(i), c = up.reduce((a, b) => a + b, 0) / up.length, l = i ? x[i - 1] - half : -99, r = i ? x[i - 1] + half : 0;
    if (c > r + 1e-6 || c < l - 1e-6) return { i, c, edge: c > r ? r : l, dir: c > r ? 1 : -1 };
  }
  return null;
}
var PULL = 0.25;
var ROPE = 6;

// app/labs/lift-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>A machine lets you use less force, but you pay with a longer way. Force times way, the work, stays the same.</p></div>
<div><h3>How the rounds work</h3><p><b>Three machines:</b> the elephant weighs 1200 newtons, and you have 200. Find the setting for the lever, the ramp and the hoist.</p><p><b>The power race:</b> pull the elephant one metre up as fast as you can. The faster, the more watts.</p><p><b>Over the edge:</b> push five blocks over the edge of the table without a fall. The top one can hang completely in the air.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Multiply force and way</b> after each machine. What do you notice?</li><li><b>In the block game, start with the top block</b> and work your way down.</li><li><b>Watch the green line.</b> It is the balance point of everything above.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Which machines are in a pair of scissors, a wheelbarrow, a crane?</li><li>Two pupils climb the same stairs, one runs. Who does more work? Who has more power?</li><li>Why does a road up a mountain have so many bends?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>A ruler, an eraser as pivot and coins make a good lever. For the blocks take books or dominoes of the same size. Never lift people with a home-made hoist. Keep fingers away from under the plank.</p></div>
<div><h3>Where it fits</h3><p>AP Physics 1, unit 3: work, energy and power, and unit 5: torque and balance. In Georgia: grade 8, simple machines, work and power, and exam section 4.</p></div>
<div><h3>What is real and what is simplified</h3><p>The rules are exact, but our machines have no friction, and plank, rope and platform weigh nothing. A real hoist with six ropes needs perhaps a third more force. In the race every pull is 200 N over 25 cm. That gives 50 joules.</p></div>`;
var LEARNED = ["Less force always costs more way.", "Power is work divided by time.", "A thing stays up as long as its balance point is above its support."];
var ASK = [
  { q: "A ramp is six times as long as it is high. What do you save?", right: "Force, but not work", wrong: ["Work, but not force", "Force and work"], why: "You need a sixth of the force, over six times the way. The product is the same." },
  { q: "Two pupils climb the same stairs. One is twice as fast. What is different?", right: "The power", wrong: ["The work", "The height"], why: "The same weight goes up the same height, so the work is the same. Half the time means twice the power." },
  { q: "When does a stack of blocks fall?", right: "When the balance point passes the edge", wrong: ["When a block sticks out", "When it gets too high"], why: "Blocks may stick out a lot. Only the middle of all the weight above an edge must stay on the safe side." }
];
var EB = 1.9;
var lift_lab_default = kitLab({
  id: "lift",
  title: "Lift the elephant",
  blurb: "She weighs 1200 newtons. You have 200.",
  topic: "Machines, work and power",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createLiftFilm, at: [9, 19, 28], end: 38, captions: [[0, "A lever trades force for way. Six times as far from the pivot means a sixth of the force."], [9, "Every machine only spreads the same work out. Little force needs a long way."], [19, "Work is the whole job. Power tells how quickly it gets done."], [28, "Everything above an edge has one balance point. While it is over the table, the stack stays."]] },
  build(c) {
    const { S, group, stage, elephant } = c, H = c.hands, B = new T2.Group(), gs = {}, fx = createBlaze(group, stage, { flames: 1, sparks: 120, puffs: 30, drops: 4 }), lv = makeLever(), rp = makeRamp(), ho = makeHoist(), ar = makeArrow("#e2333f"), ds = makeDisplay(1.9, 0.62, "#7dffb4"), W2 = V2(), P = V2(), L0 = V2();
    group.add(B);
    for (const k of ["lev", "ramp", "hoist", "tower"]) {
      gs[k] = new T2.Group();
      B.add(gs[k]);
    }
    const ghost = new T2.Mesh(new T2.BoxGeometry(11.4, 6.5, 1.6).translate(0.6, 3.25, 0), new T2.MeshBasicMaterial({ visible: false }));
    B.add(ghost);
    gs.lev.add(lv.g);
    gs.ramp.add(rp.g);
    gs.hoist.add(ho.g);
    B.add(ar.g, ds.g);
    const ropeR = mesh2(new T2.CylinderGeometry(0.045, 0.045, 1, 10).translate(0, 0.5, 0), new T2.MeshStandardMaterial({ color: "#f1d9a6", roughness: 0.7 }), 0, 0, 0, gs.ramp), hangR = mesh2(new T2.CylinderGeometry(0.045, 0.045, 1, 10).translate(0, -0.5, 0), ropeR.material, 0, 0, 0, gs.ramp), ball = mesh2(new T2.SphereGeometry(0.24, 24, 18), paint2("#e2333f", { clearcoat: 1 }), 0, 0, 0, gs.ramp);
    mesh2(box2(4.6, 0.26, 2.4, 0.06), paint2("#d89c5c", { roughness: 0.5, clearcoat: 0.3 }), -2.3, EB - 0.13, 0, gs.tower);
    mesh2(box2(3.9, EB - 0.26, 1.8, 0.06), paint2("#2f5f9a", { roughness: 0.4 }), -2.5, (EB - 0.26) / 2, 0, gs.tower);
    const line = mesh2(new T2.CylinderGeometry(0.03, 0.03, 1, 8).translate(0, 0.5, 0), new T2.MeshBasicMaterial({ color: "#19c37d" }), 0, 0, 0.75, gs.tower), dot = mesh2(new T2.SphereGeometry(0.12, 16, 12), line.material, 0, 0, 0.75, gs.tower);
    line.castShadow = dot.castShadow = false;
    const blocks = [...Array(N)].map((_, i) => {
      const it = H.add("k" + i, makeBlock(i), { kind: "aim", name: i === N - 1 ? "Top block" : "Block", quiet: true, contact: false });
      it.off = V2();
      return { it, x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0 };
    }), pv = new T2.Group();
    pv.userData = { mouth: 0.7, hit: [0.8, 1] };
    const PV = H.add("pivot", pv, { kind: "aim", name: "Pivot", contact: false });
    PV.off = V2();
    const pullI = new T2.Group();
    pullI.userData = { mouth: 0.5, hit: [0.7, 1.6] };
    H.add("rope", pullI, { kind: "tap", name: "Pull", contact: false });
    let a = 3.4, u = 0, go = 0, F = 0, way = 0, ri = -1, ni = -1, tries = 0, sc = 1, xs = [], safe = [], falls = 0, fall = 0, best = 0, grabX = null, pulled = 0, shown = 0, t0 = 0, clock = 0, power = 0, scr = 0, gl = null, hit = 0, vibr = 0;
    const mach = () => S.mode === "mach", race = () => S.mode === "race", tower = () => S.mode === "tower", out = () => Math.max(0, (xs[N - 1] + 1.1) * 10), wx = (x) => B.position.x + x * sc;
    const show = (k) => {
      ghost.visible = k !== "tower";
      for (const q in gs) gs[q].visible = q === k;
      ar.g.visible = ds.g.visible = k !== "tower";
      S.gs = k;
    }, push = () => {
      if (go) return;
      tries++;
      F = lever(a);
      if (F > MAX + 0.5) {
        vibr = 0.7;
        c.sound.pop(110, 0.16, 0.6);
        c.note(`You would need ${Math.round(F)} N.`, 3);
        return;
      }
      go = 1;
      c.note("");
      c.go("levUp");
    }, tryIt = (kind, i) => () => {
      tries++;
      if (kind === "ramp") {
        ri = i;
        rp.set(RAMPS[i]);
        F = ramp(RAMPS[i]);
      } else {
        ni = i;
        F = hoist(ROPES[i]);
      }
      u = 0;
      if (F > MAX + 0.5) {
        vibr = 0.7;
        c.sound.pop(110, 0.16, 0.6);
        c.note(`You would need ${Math.round(F)} N.`, 3);
        c.refresh();
      } else {
        go = 1;
        c.note("");
        c.go(kind + "Up");
      }
    }, pull = () => {
      if (S.phase === "ready") {
        t0 = 0;
        clock = 0;
        c.go("race");
      }
      if (S.phase !== "race") return;
      pulled = Math.min(ROPE, pulled + PULL);
      c.sound.pop(240 + pulled * 70, 0.09, 0.8);
      vibr = 0.1;
    };
    const restack = () => {
      xs = Array(N).fill(-1.25);
      safe = [...xs];
      fall = 0;
      blocks.forEach((b) => {
        b.a = 0;
      });
    }, balance = (i) => {
      const up = xs.slice(i);
      return up.reduce((p, q) => p + q, 0) / up.length;
    }, tip = (f) => {
      fall = 1e-3;
      falls++;
      grabX = null;
      c.sound.pop(140, 0.2, 0.7);
      blocks.forEach((b, i) => {
        b.x = xs[i];
        b.y = EB + BH * (i + 0.5);
        b.a = 0;
        b.vx = b.vy = b.w = 0;
        b.f = i >= f.i;
        if (b.f) {
          b.w = -f.dir * 1.2;
          b.ex = f.edge;
          b.ey = EB + BH * f.i;
          b.dir = f.dir;
        }
      });
    }, move = (i, x) => {
      if (fall) return;
      const lo = i ? xs[i - 1] - 1 : -3.2, dx = clamp2(x, lo, 3) - xs[i];
      if (Math.abs(dx) < 1e-5) return;
      const s = clamp2(dx, -0.16, 0.16);
      for (let k = i; k < N; k++) xs[k] += s;
      const f = check(xs);
      if (f) tip(f);
    }, settle = () => {
      if (fall) return;
      safe = [...xs];
      const o = out();
      if (o > best + 0.05) {
        best = o;
        c.sound.pop(420 + o * 14, 0.12, 1);
        if (o >= LEN && !hit) {
          hit = 1;
          c.chord(true, 587);
          B.localToWorld(W2.set(xs[N - 1], EB + BH * 5, 0.8));
          fx.spark(W2.x, W2.y, W2.z, 80, 3, "#ffd34d");
          c.note("The top block hangs completely in the air!", 4);
        }
      }
      c.refresh();
    };
    const target = () => ({ x: wx(0), z: 0.9, top: 3, r: 0.8, bottom: () => 2, label: "the edge" });
    return {
      first: "mach",
      views: (q) => q,
      modes: { mach() {
        a = 3.4;
        u = 0;
        go = 0;
        tries = 0;
        ri = ni = -1;
        show("lev");
        c.go("lev");
      }, race() {
        pulled = shown = 0;
        clock = 0;
        u = 0;
        show("hoist");
        c.go("ready");
      }, tower() {
        restack();
        falls = 0;
        best = 0;
        hit = 0;
        show("tower");
        c.go("stack");
      } },
      phases: {
        lev: { step: 1, enter: () => {
          show("lev");
          u = 0;
          go = 0;
        }, items: ["pivot"], next: () => ({ key: "pivot", to: { x: wx(-2.8), z: 0.8, top: 1.4, r: 0.5, bottom: () => 0, label: "near the elephant" }, go: () => {
          if (lever(a) <= MAX + 0.5) push();
          else S.slide = 1;
        } }), hint: () => lever(a) > MAX + 0.5 ? "You can push with 200 N. Slide the red pivot until that is enough." : "That will do. Push down!", buttons: () => [["Pivot ◀", () => {
          a = Math.max(1.12, a - 0.4);
          c.refresh();
        }, "aid"], ["Pivot ▶", () => {
          a = Math.min(5.5, a + 0.4);
          c.refresh();
        }, "aid"], ["Push down!", push, true]], stuck: "Slide the red pivot." },
        levUp: { step: 1, quiet: true, hint: () => `${Math.round(F)} N, but your hand goes six times as far as the elephant.` },
        ramp: { step: 2, enter: () => {
          show("ramp");
          u = 0;
          go = 0;
          ri = 0;
          rp.set(RAMPS[0]);
          F = ramp(RAMPS[0]);
        }, hint: "Now one metre up on a ramp. How long must it be for 200 N?", buttons: RAMPS.map((l, i) => [`${l * M} metres`, tryIt("ramp", i)]) },
        rampUp: { step: 2, quiet: true, hint: "Six metres long, one metre high: a sixth of the force." },
        hoist: { step: 3, enter: () => {
          show("hoist");
          u = 0;
          go = 0;
          ni = 0;
          F = hoist(ROPES[0]);
        }, hint: "And with a hoist. How many ropes must share the weight?", buttons: ROPES.map((n, i) => [`${n} ropes`, tryIt("hoist", i)]) },
        hoistUp: { step: 3, quiet: true, hint: "Six ropes, each carries a sixth. You pull six metres of rope." },
        betM: { step: 4, hint: "Lever, ramp, hoist. Which one saves work?", buttons: [["The hoist", c.bet("right", 0, "tell")], ["The ramp", c.bet("right", 0, "tell")], ["None of them", c.bet("right", 1, "tell")]] },
        tell: { step: 4, quiet: true, hint: "None! 200 N times 6 m is the same as 1200 N times 1 m: 1200 joules." },
        ready: { items: ["rope"], next: () => ({ key: "rope", to: { x: H.items.rope.home.x, z: 0, top: 2.6, r: 0.5, bottom: () => 1, label: "the rope" }, go: pull }), hint: "One metre up. Pull as fast as you can! The clock starts with the first pull.", buttons: [["Pull!", pull, true]], stuck: "Press Pull." },
        race: { items: ["rope"], next: () => ({ key: "rope", to: { x: H.items.rope.home.x, z: 0, top: 2.6, r: 0.5, bottom: () => 1, label: "the rope" }, go: pull }), hint: "Pull! Pull! Pull!", buttons: [["Pull!", pull, true]], stuck: "Press Pull." },
        up: { quiet: true, hint: () => `${clock.toFixed(1)} seconds: ${power} watts!` },
        stack: { items: () => fall ? blocks.map((_, i) => "k" + i) : blocks.map((_, i) => "k" + i), next: () => {
          for (let i = N - 1; i >= 0; i--) {
            const d = i ? xs[i] - xs[i - 1] : xs[0] + 1.1, w = HARM[i] / 10 - 0.035;
            if (d < w - 0.02) return { key: "k" + i, to: target(), go: () => {
              gl = { i, x: xs[i] + w - d };
            } };
          }
          return null;
        }, hint: () => out() >= LEN ? `${out().toFixed(1)} cm! Is there more?` : hit ? "Push the blocks out. How far do you get?" : "Slide the blocks over the edge, until the top one hangs completely in the air.", buttons: () => best > 0.5 ? [["Start again", () => {
          restack();
          c.refresh();
        }], ["Count it", () => {
          c.addRun({ k: "tower", n: best, f: falls });
          c.win({ tower: 1, best, falls });
        }, true]] : [], stuck: "Drag a block to the right." },
        done: { items: () => tower() ? blocks.map((_, i) => "k" + i) : [] }
      },
      onAim(i, p) {
        P.copy(p);
        const x = (P.x - B.position.x) / sc;
        if (i.key === "pivot") {
          a = clamp2(x + lv.L / 2, 1.12, 5.5);
          if (a < 1.2) a = 1.12;
          c.refresh();
          return;
        }
        if (S.phase !== "stack" || fall) return;
        const k = +i.key[1];
        if (grabX === null || grabX.k !== k) grabX = { k, d: xs[k] - x };
        move(k, x + grabX.d);
      },
      onShoot(i) {
        grabX = null;
        if (i.key[0] === "k") settle();
      },
      onTap(i) {
        if (i.key === "pivot") {
          a = Math.max(1.12, a - 0.4);
          c.refresh();
        } else if (i.key === "rope") pull();
        else if (S.phase === "stack" && !fall) {
          const k = +i.key[1];
          move(k, xs[k] + 0.1);
          settle();
        }
      },
      layout(q) {
        const v = S.mode || "mach";
        sc = q ? 0.6 : v === "tower" ? 1.25 : 1;
        B.scale.setScalar(sc);
        B.position.set(v === "tower" ? q ? 0.2 : -0.8 : q ? -0.3 : -0.6, 0, 0);
        const items = { pivot: [B.position.x, 0.8 * sc], rope: [wx(4.5), 0.2 * sc, 1.4 * sc] };
        blocks.forEach((b, i) => {
          items["k" + i] = [wx(-1.25), 0, (EB + BH * i) * sc];
        });
        Object.values(H.items).forEach((i) => {
          i.model.scale.setScalar(sc);
          i.hit.scale.setScalar(sc);
        });
        return { items, elephant: v === "tower" ? q ? [0.5, 1.9, -2, -0.4] : [1, 5.4, 0.1, -0.6] : [0.45 * sc, 0, 0, -0.2], frame: { tall: q ? 5.4 : v === "tower" ? 6.6 : 7.4, wide: q ? 6.4 : v === "tower" ? 14.6 : 14.4, lift: q ? 2 : v === "tower" ? 2.8 : 3, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        vibr = Math.max(0, vibr - f);
        const sh = vibr ? Math.sin(t * 70) * 0.02 * vibr : 0, E = elephant.group;
        if (S.slide && p === "lev") {
          a += (1.12 - a) * damp(4, f);
          if (a < 1.13) {
            a = 1.12;
            S.slide = 0;
            c.refresh();
          }
        } else S.slide = 0;
        if (!tower()) {
          if (go) {
            u = Math.min(1, u + f / (S.gs === "lev" ? 2.2 : 3.4));
            if (u >= 1) {
              go = 0;
              c.chord(true, 523 + ["lev", "ramp", "hoist"].indexOf(S.gs) * 70);
              E.getWorldPosition(W2);
              fx.spark(W2.x, W2.y + 1.4, W2.z + 0.6, 50, 2.8, "#ffd34d");
              c.refresh();
            }
          }
          const e = ease(u);
          let ang = 0;
          if (S.gs === "lev") {
            const q = lv.set(a, clamp2(e + sh, 0, 1));
            F = lever(a);
            P.set(q.x, q.y, 0);
            ang = q.ang;
            ar.set(q.hx, q.hy + 0.4 + F / 700, 0.2 + F / 700, -Math.PI / 2);
            ds.g.position.set(q.hx - 0.3, q.hy + 1.35 + F / 480, 0.1);
            way = q.way * M;
            PV.home.set(wx(-lv.L / 2 + a), 0, 0.8 * sc);
          } else if (S.gs === "ramp") {
            rp.at(clamp2(e * 0.86 + sh, 0, 1.2), P);
            if (e > 0.86) {
              rp.at(1, W2);
            }
            ang = rp.ang;
            const wh = [rp.X + 2.1, rp.h + 1.35 + 0.34];
            ropeR.position.set(P.x + 0.5, P.y + 1.1, 0);
            W2.set(wh[0] - P.x - 0.5, wh[1] - P.y - 1.1, 0);
            ropeR.scale.y = W2.length();
            ropeR.quaternion.setFromUnitVectors(new T2.Vector3(0, 1, 0), W2.normalize());
            const hy = 2.2 - e * 0.9;
            hangR.position.set(rp.X + 2.44, rp.h + 1.35, 0);
            hangR.scale.y = rp.h + 1.35 - hy;
            ball.position.set(rp.X + 2.44, hy, 0);
            rp.wheel.rotation.z = -e * 14;
            ar.set(rp.X + 2.44, hy - 0.2, 0.2 + F / 700, -Math.PI / 2);
            ds.g.position.set(rp.X + 1, 5.3, 0.1);
            way = e * RAMPS[Math.max(ri, 0)] * M;
          } else {
            const n = race() ? ROPE : ROPES[Math.max(ni, 0)];
            if (race()) {
              F = hoist(ROPE);
              shown += (pulled - shown) * damp(16, f);
              if (p === "race") {
                clock += f;
                if (pulled >= ROPE) {
                  power = Math.round(W / clock);
                  c.addRun({ k: "race", n: power, t: clock });
                  c.chord(true, 660);
                  c.go("up");
                }
              }
            }
            const y = race() ? shown / ROPE / M : e / M, hy = 2.2 - (race() ? shown * 3 % 1 * 0.9 : go ? u * n * 1.5 % 1 * 0.9 : 0);
            ho.set(n, y, race() ? shown : e * n, 4.5, hy);
            P.set(0, y + 0.16, 0);
            ar.set(4.5, hy - 0.2, 0.2 + F / 700, -Math.PI / 2);
            ds.g.position.set(4.5, 4.1, 0.1);
            way = race() ? shown : e * n;
          }
          ds.say(race() && p !== "ready" ? `${p === "race" ? Math.round(200 * shown / Math.max(clock, 0.2)) : power} W` : `${Math.round(F)} N`, race() || F <= MAX + 0.5 ? "#7dffb4" : "#ff7a5a");
          B.localToWorld(E.position.copy(P));
          E.rotation.z = ang;
          E.updateMatrixWorld(true);
          if (p === "levUp" && u >= 1 && S.t > 5) c.go("ramp");
          if (p === "rampUp" && u >= 1 && S.t > 5.4) c.go("hoist");
          if (p === "hoistUp" && u >= 1 && S.t > 5.6) c.go("betM");
          if (p === "tell" && S.t > 4.6) {
            c.addRun({ k: "mach", n: tries });
            c.win({ mach: 1, tries });
          }
          if (p === "up" && S.t > 2) c.win({ race: 1, power, clock });
        } else {
          E.rotation.z = 0;
          if (gl) {
            const d = gl.x - xs[gl.i];
            if (Math.abs(d) < 6e-3 || fall) {
              move(gl.i, gl.x);
              gl = null;
              settle();
            } else move(gl.i, xs[gl.i] + d * damp(6, f) + Math.sign(d) * 2e-3);
          }
          const m = grabX ? grabX.k : xs.reduce((q, _, i) => {
            const g = (i ? xs[i - 1] + 1.1 : 0) - balance(i);
            return g < q[1] ? [i, g] : q;
          }, [0, 9])[0], bx = balance(m), lim = m ? xs[m - 1] + 1.1 : 0, room = lim - bx;
          line.visible = dot.visible = !fall;
          line.position.x = dot.position.x = bx;
          line.position.y = EB + BH * m;
          line.scale.y = BH * (N - m) + 0.5;
          dot.position.y = EB + BH * N + 0.5;
          line.material.color.set(room < 0.06 ? "#ff5a4a" : room < 0.2 ? "#ffb52e" : "#19c37d");
          if (fall) {
            fall += f;
            blocks.forEach((b, i) => {
              if (!b.f) return;
              if (fall < 0.34) {
                b.w += -b.dir * 9 * f;
                const da = b.w * f, cx = b.x - b.ex, cy = b.y - b.ey, cs = Math.cos(da), sn = Math.sin(da);
                const nx = b.ex + cx * cs - cy * sn, ny = b.ey + cx * sn + cy * cs;
                b.vx = (nx - b.x) / f;
                b.vy = (ny - b.y) / f;
                b.x = nx;
                b.y = ny;
                b.a += da;
              } else {
                b.vy -= 16 * f;
                b.x += (b.vx + b.dir * i * 0.3) * f;
                b.y += b.vy * f;
                b.a += b.w * f;
                const lo = BH / 2 + Math.abs(Math.sin(b.a)) * 0.9;
                if (b.y < lo) {
                  if (b.vy < -2.2) {
                    c.sound.pop(150 + i * 40, 0.2, 0.6);
                    B.localToWorld(W2.set(b.x, 0.1, 0.3));
                    fx.steam(W2.x, W2.y, W2.z, 2, 0.4, 0.6, "#e8d2ae", 0.5);
                  }
                  b.y = lo;
                  b.vy *= -0.28;
                  b.vx *= 0.7;
                  b.w *= 0.5;
                  if (Math.abs(b.vy) < 0.6) {
                    const r = Math.round(b.a / Math.PI) * Math.PI;
                    b.a += (r - b.a) * damp(9, f);
                    b.w = 0;
                  }
                }
              }
            });
            if (fall > 2.3) {
              fall = 0;
              xs = [...safe];
              if (check(xs)) restack();
              blocks.forEach((b) => {
                b.a = 0;
              });
              c.refresh();
            }
          }
          blocks.forEach((b, i) => {
            const it = b.it;
            if (fall && b.f) {
              it.home.set(wx(b.x), (b.y - BH / 2) * sc, 0);
              it.model.position.set(0, 0, 0);
              it.model.rotation.z = b.a;
              it.model.position.set(Math.sin(b.a) * BH / 2 * sc, (1 - Math.cos(b.a)) * BH / 2 * sc, 0);
            } else {
              it.home.set(wx(xs[i]), (EB + BH * i) * sc, 0);
              it.model.rotation.z = 0;
              it.model.position.set(0, 0, 0);
            }
          });
        }
        stage.dim += (0.05 - stage.dim) * damp(5, f);
        if (tower()) L0.set(wx(xs[N - 1]), 3, 0);
        else L0.set(wx(3), 2.5, 2);
        return { look: p === "done" ? null : L0, wow: go && u < 1 || p === "race" || fall && fall < 1 ? 0.7 : 0 };
      },
      leave() {
        elephant.group.rotation.z = 0;
        elephant.group.position.y = 0;
      },
      over: (r) => r.mach ? "Up she goes, three times!" : r.race ? `${r.power} watts!` : r.best >= LEN ? `${r.best.toFixed(1)} cm. The top block floats in the air!` : `${r.best.toFixed(1)} cm over the edge.`,
      after: (r) => r.mach ? [["The power race", "race"], ["Over the edge", "tower"]] : r.race ? [["Faster!", "race"], ["Over the edge", "tower"]] : [["Further!", "tower"], ["The power race", "race"]],
      next: [["The power race", "How many watts are you?", "race", "race"], ["Over the edge", "Five blocks and nerves", "tower", "tower"], ["Why does it work?", "Force, way and balance", "film"]],
      card: (r) => r.mach ? { n: 1200, unit: "J", label: "of work, with every machine", say: S.right ? "You were not fooled: no machine saves work." : "No machine saves work. It only saves force.", bars: [{ name: "Straight up, 1 m", v: 1200, text: "1200 N", fill: "#ff7a3a" }, { name: "With a machine, 6 m", v: 200, text: "200 N", fill: "#6fd6a0", main: true }], ask: ASK[0] } : r.race ? { n: r.power, unit: "W", label: `in ${r.clock.toFixed(1)} seconds`, say: r.power >= 735 ? "More than one horsepower!" : r.power >= 250 ? "As strong as a racing cyclist." : "A good steady pull.", bars: [{ name: "Lamp", v: 10, text: "10 W", fill: "#ffd34d" }, { name: "You", v: r.power, text: `${r.power} W`, fill: "#ff7a3a", main: true }, { name: "One horsepower", v: 735, text: "735 W", fill: "#a98c6a" }], ask: ASK[1] } : { big: `${r.best.toFixed(1)} cm`, n: r.best, unit: "cm", label: "over the edge", say: `${r.falls} falls. With five blocks 25.1 cm is the limit.`, bars: [{ name: "You", v: r.best, text: `${r.best.toFixed(1)} cm`, fill: "#2f86de", main: true }, { name: "One block long", v: 22, text: "22 cm", fill: "#b9b4a4" }, { name: "The limit", v: FAR, text: "25.1 cm", fill: "#6fd6a0" }], ask: ASK[2] },
      stats: () => mach() ? [[`${Math.round(F)} N`, "you need, you have 200"], [`${way.toFixed(1)} m`, "your way"], [`${Math.round(F * way)} J`, "work"]] : race() ? [[`${clock.toFixed(1)} s`, "time"], [`${(shown / ROPE).toFixed(2)} m`, "height"], [`${Math.round(200 * shown)} J`, "work"]] : [[`${out().toFixed(1)} cm`, "over the edge"], [`${best.toFixed(1)} cm`, "your best"], [`${falls}`, "falls"]],
      chartEmpty: "Every race and every tower lands here.",
      row: (r) => r.k === "race" ? ["The power race", `${r.n} W`, r.n / 10, "#ff7a3a"] : r.k === "tower" ? ["Over the edge", `${r.n.toFixed(1)} cm`, r.n / FAR * 100, "#2f86de"] : ["Three machines", "1200 J", 100, "#6fd6a0"],
      debug: { piv: (v) => {
        a = v;
        c.refresh();
      }, push, pull, xs: () => xs, setx: (q) => {
        xs = [...q];
        const g = check(xs);
        if (g) tip(g);
        else settle();
      }, move: (i, x) => {
        for (let k = 0; k < 40; k++) move(i, x);
        settle();
      } }
    };
  }
});
export {
  lift_lab_default as default
};
