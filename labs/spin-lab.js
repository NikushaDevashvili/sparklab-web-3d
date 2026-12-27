// app/labs/spin-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";
import { makeSuspect } from "../core/detective.js";
import { makeDisplay } from "../core/circuit.js";
import { makeDots } from "../core/worlds.js";
import { makeForce } from "../core/slope.js";

// app/core/spin.js
import * as T from "three";
import { V, clamp, mix } from "../core/util.js";
import { mesh, paint, box, turned, print, write, FONT } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { makeFilm } from "../core/filmkit.js";
var steel = () => new T.MeshStandardMaterial({ color: "#dfe5ea", metalness: 1, roughness: 0.2 });
var M4 = new T.Matrix4();
var UB = 2.05;
var AX = 3.72;
function makeWheel() {
  const g = new T.Group(), s = new T.Group(), d = paint("#2b333c", { roughness: 0.35, clearcoat: 0.6 });
  mesh(box(0.42, AX, 0.42, 0.08), d, 0, AX / 2, -1, s);
  mesh(box(2.6, 0.24, 1.5, 0.08), d, 0, 0.12, -1, s);
  mesh(new T.CylinderGeometry(0.42, 0.42, 0.8, 34).rotateX(Math.PI / 2), paint("#e2473f", { clearcoat: 1 }), 0, AX, -0.75, s);
  g.add(fuse(s, { roughness: 0.35, clearcoat: 0.6 }));
  const r = new T.Group();
  r.position.set(0, AX, 0);
  g.add(r);
  mesh(new T.CylinderGeometry(0.16, 0.16, 0.5, 24).rotateX(Math.PI / 2), steel(), 0, 0, -0.22, r);
  const L = UB - 0.52;
  mesh(box(0.11, L, 0.08, 0.03).translate(0, -L / 2, 0), paint("#ffd23f"), 0, 0, 0, r);
  mesh(box(0.11, 0.7, 0.08, 0.03).translate(0, 0.35, 0), paint("#ffd23f"), 0, 0, 0, r);
  mesh(new T.CylinderGeometry(0.22, 0.22, 0.3, 22).rotateX(Math.PI / 2), d, 0, 0.75, 0, r);
  const b = new T.Group();
  b.position.y = -L;
  r.add(b);
  const pail = new T.MeshPhysicalMaterial({ color: "#cfe9f5", roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false }), body = mesh(new T.CylinderGeometry(0.52, 0.38, 0.86, 40, 1, true).translate(0, -0.55, 0), pail, 0, 0, 0, b);
  body.renderOrder = 5;
  body.castShadow = false;
  mesh(new T.CylinderGeometry(0.385, 0.385, 0.05, 36).translate(0, -0.98, 0), paint("#e2473f"), 0, 0, 0, b);
  mesh(new T.TorusGeometry(0.52, 0.035, 10, 44).rotateX(Math.PI / 2), paint("#e2473f"), 0, -0.12, 0, b);
  const h = mesh(new T.TorusGeometry(0.52, 0.03, 8, 34, Math.PI), steel(), 0, -0.12, 0, b);
  h.scale.y = 0.24;
  const w = mesh(new T.CylinderGeometry(0.485, 0.37, 0.62, 40).translate(0, -0.64, 0), new T.MeshPhysicalMaterial({ color: "#2fa8e8", roughness: 0.05, clearcoat: 1, emissive: "#0a5f9a", emissiveIntensity: 0.25 }), 0, 0, 0, b);
  w.castShadow = false;
  let a = 0;
  return { g, get a() {
    return a;
  }, arm(v) {
    a = v;
    r.rotation.z = v;
  }, water: w, fill(k) {
    w.visible = k > 0.02;
    w.scale.set(1, Math.max(0.02, k), 1);
    w.position.y = -0.95 * (1 - k);
  }, at(k = 1) {
    const R = UB * k;
    return [Math.sin(a) * R, AX - Math.cos(a) * R];
  } };
}
function makeBlobs(n = 90) {
  const im = new T.InstancedMesh(new T.SphereGeometry(0.085, 12, 9), new T.MeshPhysicalMaterial({ color: "#59c4f5", roughness: 0.05, clearcoat: 1, emissive: "#0a6aa8", emissiveIntensity: 0.3 }), n), L = Array.from({ length: n }, () => ({ l: 0, x: 0, y: 0, z: 0, u: 0, v: 0, s: 1 }));
  im.castShadow = false;
  im.frustumCulled = false;
  im.userData.fit = false;
  im.count = 0;
  let i0 = 0;
  return { im, add(x, y, z, u, v, s = 1) {
    const q = L[i0 = (i0 + 1) % n];
    Object.assign(q, { l: 1, x, y, z, u, v, s });
  }, tick(f, G2, floor = 0.1) {
    let c = 0;
    const out = [];
    for (const q of L) {
      if (!q.l) continue;
      q.v -= G2 * f;
      q.x += q.u * f;
      q.y += q.v * f;
      if (q.y < floor) {
        q.l = 0;
        out.push([q.x, floor, q.z]);
        continue;
      }
      im.setMatrixAt(c++, M4.makeScale(q.s, q.s, q.s).setPosition(q.x, q.y, q.z));
    }
    im.count = c;
    im.instanceMatrix.needsUpdate = true;
    return out;
  }, clear() {
    L.forEach((q) => {
      q.l = 0;
    });
    im.count = 0;
  } };
}
function makeRink([x0, x1, y0, y1], C2, R) {
  const g = new T.Group(), s = new T.Group(), w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, red = paint("#d8453c", { roughness: 0.4, clearcoat: 0.5 });
  for (const y of [y0 - 0.12, y1 + 0.12]) mesh(box(w + 0.5, 0.24, 0.5, 0.07), red, cx, y, 0.05, s);
  for (const x of [x0 - 0.12, x1 + 0.12]) mesh(box(0.24, h + 0.3, 0.5, 0.07), red, x, cy, 0.05, s);
  for (const x of [-1, 1]) {
    mesh(box(0.28, y0, 0.4, 0.05), red, cx + x * w * 0.34, y0 / 2 - 0.1, -0.05, s);
    mesh(box(0.5, 0.14, 1.5, 0.05), red, cx + x * w * 0.34, 0.07, 0, s);
  }
  g.add(fuse(s, { roughness: 0.4, clearcoat: 0.5 }));
  const px = 114;
  mesh(new T.PlaneGeometry(w, h), ((m) => {
    m.emissiveMap = m.map;
    return m;
  })(new T.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.5, color: "#c9d8e2", emissive: "#7fc4e8", emissiveIntensity: 0.5, map: print(Math.round(w * px), Math.round(h * px), (q, W, H) => {
    const gr = q.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, "#e9f7fd");
    gr.addColorStop(1, "#bfe3f4");
    q.fillStyle = gr;
    q.fillRect(0, 0, W, H);
    q.strokeStyle = "rgba(255,255,255,.8)";
    for (let i = 0; i < 70; i++) {
      q.lineWidth = 1 + i % 2;
      q.beginPath();
      const x = i * 197 % W, y = i * 131 % H;
      q.arc(x, y, 60 + i * 13 % 160, i, i + 0.7);
      q.stroke();
    }
    const X = (C2[0] - x0) * px, Y = (y1 - C2[1]) * px;
    q.strokeStyle = "#2f7be0";
    q.lineWidth = 6;
    q.setLineDash([20, 16]);
    q.beginPath();
    q.arc(X, Y, R * px, 0, 7);
    q.stroke();
    q.setLineDash([]);
    q.fillStyle = "#2f7be0";
    q.beginPath();
    q.arc(X, Y, 13, 0, 7);
    q.fill();
  }) })), cx, cy, -0.14, g).castShadow = false;
  return g;
}
function makeGate(half = 0.62) {
  const g = new T.Group(), y = paint("#ffb52e", { clearcoat: 1 }), m = new T.MeshBasicMaterial({ color: "#4dff9a", transparent: true, opacity: 0.35, depthWrite: false });
  for (const s of [-1, 1]) mesh(new T.SphereGeometry(0.15, 22, 16), y, 0, s * half, 0.08, g);
  const b = mesh(box(0.1, half * 2, 0.04, 0.01), m, 0, 0, 0, g);
  b.castShadow = false;
  const bell = mesh(turned([[0, 0.24], [0.06, 0.24, 0.03], [0.12, 0.1, 0.05], [0.22, -0.08, 0.02], [0.2, -0.1], [0, -0.04]], 28), new T.MeshStandardMaterial({ color: "#e8b33c", metalness: 1, roughness: 0.2 }), 0.34, 0, 0.14, g);
  return { g, m, bell };
}
function makeTurntable() {
  const g = new T.Group(), s = new T.Group();
  mesh(turned([[0, 0.02], [2, 0.02, 0.06], [1.9, 0.26, 0.06], [0, 0.27]], 60), paint("#2b333c", { roughness: 0.3, clearcoat: 0.7 }), 0, 0, 0, s);
  g.add(fuse(s, { roughness: 0.3, clearcoat: 0.7 }));
  const r = new T.Group();
  g.add(r);
  const top = mesh(new T.CylinderGeometry(1.72, 1.8, 0.16, 64), new T.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 1, map: print(512, 512, (q, w, h) => {
    q.fillStyle = "#fff6e2";
    q.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      q.fillStyle = i % 2 ? "#ff6f5e" : "#ffd23f";
      q.beginPath();
      q.moveTo(w / 2, h / 2);
      q.arc(w / 2, h / 2, w / 2, i * Math.PI / 6, (i + 1) * Math.PI / 6);
      q.fill();
    }
    q.fillStyle = "#fff6e2";
    q.beginPath();
    q.arc(w / 2, h / 2, w * 0.2, 0, 7);
    q.fill();
  }) }), 0, 0.34, 0, r);
  void top;
  const bar = mesh(new T.CylinderGeometry(0.055, 0.055, 5.8, 14).rotateZ(Math.PI / 2), steel(), 0, 1.92, 0.12, r), W = [-1, 1].map((x) => {
    const o = new T.Group(), y = paint("#5b3fd0", { clearcoat: 1 });
    for (const z of [-0.17, 0.17]) mesh(new T.CylinderGeometry(0.34, 0.34, 0.15, 34).rotateZ(Math.PI / 2), y, z, 0, 0, o);
    mesh(new T.CylinderGeometry(0.12, 0.12, 0.5, 18).rotateZ(Math.PI / 2), steel(), 0, 0, 0, o);
    o.position.set(x * 2.6, 1.92, 0.12);
    r.add(o);
    return o;
  }), post = [-1, 1].map((x) => mesh(new T.CylinderGeometry(0.05, 0.05, 1.55, 12), steel(), x * 1.25, 1.17, 0.12, r));
  void bar;
  void post;
  return { g, r, set(a, d) {
    r.rotation.y = a;
    W.forEach((o, i) => {
      o.position.x = (i ? 1 : -1) * (1.12 + (d - 0.18) * 2.35);
    });
  } };
}
var createSpinFilm = makeFilm([0.1, 0.08, 0.2], (d) => {
  const { put, say, fade, step, u, t, tall, mix: mix3, clamp: clamp3 } = d, K = tall ? 0.72 : 1, arr = (x0, y0, x1, y1, c, n) => {
    for (let i = 0; i <= 10; i++) put(mix3(x0, x1, i / 10) * K, mix3(y0, y1, i / 10), 0.3, i === 10 ? 0.12 : 0.06, c, n);
  }, ring = (cx, cy, R, c = "#66707c") => {
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * 6.283;
      put((cx + Math.cos(a) * R) * K, cy + Math.sin(a) * R, -0.1, 0.025, c, "The circle");
    }
  };
  if (step === 0) {
    ring(0, 0.1, 1.45);
    const a = t * 1.3, x = Math.cos(a) * 1.45, y = 0.1 + Math.sin(a) * 1.45;
    put(x * K, y, 0.1, 0.22, "#5fb0ff", "Ball");
    arr(x, y, x - Math.sin(a) * 1, y + Math.cos(a) * 1, "#ffffff", "Where it wants to go");
    arr(x, y, x * 0.42, 0.1 + (y - 0.1) * 0.42, "#ff6a5a", "Pull to the middle");
    say(0, "It wants to go straight. The pull bends its way", 0, -1.85);
  }
  if (step === 1) {
    ring(-0.9, 0, 1.2);
    const T0 = 2.1, w = 1.9, a0 = T0 * w;
    const q = u % 5, a = Math.min(q, T0) * w - Math.PI / 2;
    let x = -0.9 + Math.cos(a) * 1.2, y = Math.sin(a) * 1.2;
    if (q > T0) {
      const s = (q - T0) * w * 1.2;
      x -= Math.sin(a) * s;
      y += Math.cos(a) * s;
    }
    void a0;
    if (Math.abs(x) < 3.2 && Math.abs(y) < 2) put(x * K, y, 0.1, 0.2, "#5fb0ff", "Ball");
    if (q <= T0) for (let i = 1; i < 12; i++) put(mix3(-0.9, x, i / 12) * K, y * i / 12, 0, 0.035, "#f1d9a6", "String");
    say(0, "The string is gone: it flies straight on", 0, -1.85);
  }
  if (step === 2) {
    ring(0, 0, 1.3);
    arr(-0.45, 1.3, -0.45, 0.35, "#ffffff", "Weight");
    arr(0.45, 1.3, 0.45, -0.25, "#ff6a5a", "Pull that the circle needs");
    for (let i = 0; i < 9; i++) put((-0.25 + i % 3 * 0.25) * K, 1.32 + Math.floor(i / 3) * 0.17, 0.1, 0.1, "#3fb4f0", "Water");
    for (let i = 0; i < 5; i++) put((-0.42 + i * 0.21) * K, 1.86, 0.1, 0.06, "#e2473f", "The bottom of the bucket");
    say(0, ["Fast: the circle needs more than the weight", "so the water stays pressed in"], 0, -1.75);
  }
  if (step === 3) {
    const inn = 0.5 - 0.5 * Math.cos(u * 0.8), D = mix3(1.7, 0.55, inn);
    d.sp = d.sp || 0;
    const a = u * 1.1 + (u - Math.sin(u * 0.8) / 0.8) * 1.6;
    for (const s of [0, Math.PI]) {
      put(Math.cos(a + s) * D * K, 0.1 + Math.sin(a + s) * D * 0.42, Math.sin(a + s) * -0.4, 0.24, "#8a6cf0", "Weight");
      for (let i = 1; i < 6; i++) put(Math.cos(a + s) * D * i / 6 * K, 0.1 + Math.sin(a + s) * D * 0.42 * i / 6, 0, 0.045, "#dfe5ea", "Arm");
    }
    put(0, 0.1, 0, 0.34, "#ffb27a", "Skater");
    say(0, "arms in: fast", 1.9, 1.5, inn > 0.6);
    say(1, "arms out: slow", -1.9, 1.5, inn < 0.4);
    say(2, "Width and speed: one shrinks, the other grows", 0, -1.6);
  }
}, { zoom: 1.3 });

// app/labs/spin-physics.js
var G = 9.81;
var TAU = Math.PI * 2;
var least = (r) => Math.sqrt(G * r);
var RC = 1.6;
var cut = (a, dir = 1) => ({ x: RC * Math.cos(a), y: RC * Math.sin(a), vx: -Math.sin(a) * dir, vy: Math.cos(a) * dir });
var miss = (a, g, dir = 1) => {
  const c = cut(a, dir), dx = g[0] - c.x, dy = g[1] - c.y, u = dx * c.vx + dy * c.vy;
  return u > 0 ? Math.abs(dx * c.vy - dy * c.vx) : 9;
};
var bestCut = (g, dir = 1) => {
  let b = [9, 0];
  for (let i = 0; i < 3600; i++) {
    const a = i / 3600 * TAU, m = miss(a, g, dir);
    if (m < b[0]) b = [m, a];
  }
  return b[1];
};
var inertia = (d) => 1 + 2 * 2 * d * d;
var OUT = 0.85;
var IN = 0.18;
var speed = (w0, d, d0 = OUT) => w0 * inertia(d0) / inertia(d);

// app/labs/spin-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Things want to go straight on. To go round, something must pull them to the middle, all the time.</p></div>
<div><h3>How the rounds work</h3><p><b>Bucket overhead:</b> make the bucket slower and slower. At which speed does the fox get wet?</p><p><b>Cut the string:</b> press at the right moment, so that the ball rolls through the gate. The black arrow shows where the ball wants to go.</p><p><b>Exactly five turns:</b> the elephant turns for ten seconds. Weights in: fast. Weights out: slow. When the bell rings, it should look at the class again.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Work out the slowest speed:</b> the root of 9.81 times the radius.</li><li><b>Cut too early on purpose.</b> The ball never flies outwards.</li><li><b>Count along:</b> how many turns are already done after five seconds?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why do you slide to the side in a car that turns a corner?</li><li>What holds the Moon on its circle?</li><li>Why does a diver curl up in the air?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Go outside. Use a small plastic bucket with a strong handle, half full, and keep three metres around you free. For the turning: a chair that spins well, two water bottles, slowly at first, and somebody next to it. Whoever gets dizzy stops.</p></div>
<div><h3>Where it fits</h3><p>High school: forces and motion (NGSS HS-PS2-1). AP Physics 1, units 2, 5 and 6: circular motion, rotation, angular momentum. In Georgia: grade 9, motion in a circle, and exam sections 1 and 2.</p></div>
<div><h3>What is real and what is simplified</h3><p>The slowest speed, the flight of the ball and the speed of the turntable are exact. A motor keeps the bucket at the same speed all the way. Elephant and plate count as 1 kg m², the two weights as 2 kg each. A real elephant is a little more. There is no friction until the bell.</p></div>`;
var LEARNED = ["Without a pull to the middle, everything goes straight on.", "Upside down, the water stays if the circle needs more than its weight.", "Weights closer to the middle: faster turning. The product stays the same."];
var ASK = [
  { q: "A looping has a radius of 10 metres. How fast must the wagon at least be at the top?", right: "About 10 metres per second", wrong: ["About 100 metres per second", "About 3 metres per second"], why: "The root of 9.81 times 10 is 9.9. That is about 36 km/h." },
  { q: "Mud flies off a bicycle wheel. In which direction?", right: "Along the edge of the wheel", wrong: ["Straight away from the middle", "Round with the wheel"], why: "As soon as nothing holds it, it goes on the way it is moving at that moment." },
  { q: "A skater pulls her arms in. What stays the same?", right: "Width factor times turning speed", wrong: ["The turning speed", "The energy"], why: "This product is called angular momentum. The energy even grows, because pulling the arms in is work." }
];
var BOX = [-4.5, 4.5, 0.75, 5.65];
var C = [-0.9, 3.2];
var TT = 10;
var f1 = (x) => x.toFixed(1);
var HALF = 0.62;
function newGate(last) {
  for (let i = 0; i < 300; i++) {
    const s = Math.floor(Math.random() * 4), x = s === 0 ? 4 : s === 1 ? -4 : -3 + Math.random() * 6.2, y = s === 2 ? 4.95 : s === 3 ? 1.45 : 1.5 + Math.random() * 3.4, g = [x - C[0], y - C[1]];
    if (Math.hypot(...g) < 1.9 || s > 1 && Math.abs(g[0]) < 1.2) continue;
    if (last && Math.hypot(last[0] - g[0], last[1] - g[1]) < 2.5) continue;
    return g;
  }
  return [4.9, 0];
}
var spin_lab_default = kitLab({
  id: "spin",
  title: "Spin it",
  blurb: "Upside down, and nobody gets wet?",
  topic: "Motion in a circle, turning",
  subject: "Physics",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createSpinFilm, at: [8, 17, 26], end: 37, captions: [[0, "White: that is where the ball wants to go. Red: the string pulls it to the middle. Together: a circle."], [8, "When the string is cut, only the white arrow is left. The ball goes straight on."], [17, "At the top the weight helps to bend the way. If the circle needs even more, the bucket presses on the water."], [26, "Weights further in: the turntable turns faster. Width factor times speed stays the same."]] },
  build(c) {
    const { S, group, stage, elephant } = c, H = c.hands, B = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 130, puffs: 10, drops: 70 }), W = V2(), L0 = V2(), GB = new T2.Group(), GR_ = new T2.Group(), GT = new T2.Group(), BX = -0.9;
    group.add(B);
    B.add(GB, GR_, GT);
    const ghost = mesh2(box2(9.6, 5.9, 0.5), new T2.MeshBasicMaterial({ visible: false }), 0, 3.05, 0, B);
    ghost.castShadow = false;
    const wh = makeWheel(), blobs = makeBlobs(110), fox = makeSuspect("fox"), vd = makeDisplay(2.2, 0.66);
    GB.add(wh.g, blobs.im, fox.g, vd.g);
    wh.g.position.x = BX;
    fox.g.position.set(BX, 0, 1.35);
    fox.g.scale.setScalar(0.72);
    vd.g.position.set(3, 4.6, -0.6);
    const tub = mesh2(new T2.CylinderGeometry(0.9, 0.8, 0.26, 40), paint2("#e9e2d2"), BX, 0.05, 1.35, GB);
    tub.receiveShadow = true;
    fox.g.position.y = 0.14;
    const rink = makeRink(BOX, C, RC), gate = makeGate(HALF), ball = mesh2(new T2.SphereGeometry(0.21, 30, 22), new T2.MeshPhysicalMaterial({ color: "#2f7be0", roughness: 0.1, clearcoat: 1 }), 0, 0, 0.12, GR_), cord = mesh2(box2(0.05, 1, 0.05, 0.01).translate(0, 0.5, 0), paint2("#8a5a34"), 0, 0, 0.1, GR_), arrow = makeForce("#111820", 0.3), trail = makeDots(120, "#2f7be0", 0.05), oldT = makeDots(120, "#7fa8d8", 0.04);
    GR_.add(rink, gate.g, arrow.g, trail.im, oldT.im);
    const tt = makeTurntable(), cnt = makeDisplay(2.3, 0.82), clk = makeDisplay(1.7, 0.58, "#ffd97a", "#2a1c08");
    GT.add(tt.g, cnt.g, clk.g);
    tt.g.position.set(-0.6, 0, 0);
    cnt.g.position.set(3.2, 5, -0.8);
    clk.g.position.set(3.2, 4.1, -0.8);
    const tapG = new T2.Group();
    tapG.userData = { mouth: 2, hit: [2.6, 3] };
    H.add("arms", tapG, { kind: "tap", name: "Weights in or out", contact: false });
    const tp = H.items.arms;
    let v = 5, a = 0, full = 1, spill = false, wet = 0, tries = 0, sc = 1, g = [4, 0], an = 0, dir = 1, wv = 1.4, fly = null, lvl = 0, tot = 0, ok = false, d = OUT, inn = false, tn = 0, T0 = 0, goal = 5, errs = [], goals = [], spinV = 0, stop = 0;
    const wx = (x) => B.position.x + x * sc, mw = (x, y, z = 0.4) => B.localToWorld(W.set(x, y, z)), show = (k) => {
      S.k = k;
      GB.visible = k === "bucket";
      GR_.visible = k === "rink";
      GT.visible = k === "turn";
    }, om = () => v / 1, setV = (x) => {
      v = clamp2(Math.round((v + x) * 10) / 10, 2, 6);
      c.sound.pop(260 + v * 60, 0.06, 1);
      c.refresh();
    }, ride = () => {
      a = 0;
      full = 1;
      spill = false;
      wet = 0;
      blobs.clear();
      tries++;
      c.go("swing");
    }, W0 = 0.35, rate = () => speed(W0, d);
    const fresh = () => {
      g = newGate(lvl ? g : null);
      gate.g.position.set(C[0] + g[0], C[1] + g[1], 0);
      dir = lvl % 2 ? -1 : 1;
      wv = TAU / [4.6, 4.2, 3.9, 3.6, 3.3][lvl];
      const b = bestCut(g, dir), q = cut(b, dir);
      gate.g.rotation.z = Math.atan2(q.vy, q.vx);
      an = b + dir * -2.6;
      fly = null;
      trail.clear();
      oldT.clear();
    }, snip = () => {
      if (S.phase !== "ring") return;
      fly = { ...cut(an, dir), s: 0 };
      trail.clear();
      tries++;
      tot++;
      c.sound.pop(1300, 0.1, 0.5);
      c.go("roll");
    }, toggle = () => {
      if (S.phase !== "turn") return;
      inn = !inn;
      c.sound.pop(inn ? 760 : 380, 0.08, 1.1);
      c.refresh();
    }, begin3 = () => {
      goal = goals[lvl];
      tn = 0;
      d = OUT;
      inn = false;
      T0 = 0;
      stop = 0;
    };
    return {
      first: "bucket",
      views: (m) => m,
      modes: { bucket() {
        show("bucket");
        v = 5;
        a = 0;
        full = 1;
        tries = 0;
        blobs.clear();
        wet = 0;
        c.go("b1");
      }, cut() {
        show("rink");
        lvl = 0;
        tot = 0;
        tries = 0;
        fresh();
        c.go("b4");
      }, turn() {
        show("turn");
        lvl = 0;
        errs = [];
        goals = [5, ...[6, 7, 8].sort(() => Math.random() - 0.5).slice(0, 2)];
        begin3();
        c.go(c.runs.some((r) => r.k === "turn") ? "ready" : "b5");
      } },
      phases: {
        b1: { step: 1, hint: "The bucket will swing over the top at 5 m/s, upside down. What will the water do?", buttons: [["It falls on the fox", c.bet("a1", 0, "first")], ["It stays inside", c.bet("a1", 1, "first")], ["Half of it falls", c.bet("a1", 0, "first")]] },
        first: { step: 1, quiet: true, enter: () => {
          a = 0;
          full = 1;
        }, hint: "Upside down, and not one drop!" },
        set: { step: 2, enter: () => {
          a = 0;
          full = 1;
          wet = 0;
        }, hint: () => tries ? `${f1(v)} m/s. Find the slowest speed at which the fox stays dry.` : "Now find the slowest speed at which the fox stays dry.", buttons: () => [["− 0.5", () => setV(-0.5)], ["− 0.1", () => setV(-0.1)], ["+ 0.1", () => setV(0.1)], ["Swing!", ride, true]], stuck: "Choose a speed, then press Swing." },
        swing: { step: 2, quiet: true, hint: "Hold your breath …" },
        res: { step: 2, quiet: true, hint: () => wet ? `Splash! ${f1(v)} m/s is too slow.` : v > 3.25 ? `Dry at ${f1(v)} m/s. A bit slower still works!` : `${f1(v)} m/s: that is the edge! The root of 9.81 times 1 metre is 3.1.` },
        b3: { step: 3, hint: "A looping is four times as big as our circle. How fast must you be at the top now?", buttons: [["Four times as fast", c.bet("a2", 0, "end1")], ["Twice as fast", c.bet("a2", 1, "end1")], ["Just as fast", c.bet("a2", 0, "end1")]] },
        end1: { step: 3, quiet: true, enter: () => {
          v = 4;
          a = 0;
          full = 1;
        }, hint: "Twice as fast: 6.3 m/s. The speed grows with the root of the size." },
        b4: { hint: "We look from above: a ball on a string. The string is cut. Where does the ball go?", buttons: [["Outwards", c.bet("a3", 0, "show4")], ["Straight on, where it was going", c.bet("a3", 1, "show4")], ["In a curve", c.bet("a3", 0, "show4")]] },
        show4: { quiet: true, enter: () => {
          an = -Math.PI / 2 - 1.2;
          dir = 1;
          gate.g.visible = false;
        }, hint: "Straight on! The black arrow showed it all the time." },
        ring: { items: [], enter: () => {
          gate.g.visible = true;
        }, next: () => null, hint: () => `Gate ${lvl + 1} of 5. Cut the string at the right moment!`, buttons: [["Cut!", snip, true]], stuck: "Press Cut." },
        roll: { quiet: true, hint: "It rolls straight on …" },
        passed: { quiet: true, hint: () => tries === 1 ? "Ding! At the first cut!" : "Ding! Through the gate." },
        off: { quiet: true, hint: () => S.early ? "A little too early." : "A little too late." },
        b5: { hint: "The elephant turns slowly, the weights far out. Now it pulls them in. What happens?", buttons: [["It turns slower", c.bet("a4", 0, "show5")], ["It turns faster", c.bet("a4", 1, "show5")], ["Nothing", c.bet("a4", 0, "show5")]] },
        show5: { quiet: true, enter: () => {
          inn = true;
        }, hint: () => `Without any push: ${speed(1, IN).toFixed(1)} times as fast.` },
        ready: { enter: () => begin3(), hint: () => `Round ${lvl + 1} of 3. In 10 seconds: exactly ${goal} turns, then face the class!`, buttons: [["Start!", () => {
          T0 = 0;
          tn = 0;
          c.go("turn");
        }, true]], stuck: "Press Start." },
        turn: { items: ["arms"], hint: () => inn ? "Weights in: fast." : "Weights out: slow.", buttons: () => [[inn ? "Weights out" : "Weights in", toggle, true]], stuck: "Pull the weights in, or let them out." },
        halt: { hint: () => {
          const e = Math.abs(tn - goal);
          return e < 0.04 ? `${tn.toFixed(2)} turns. Perfect!` : `${tn.toFixed(2)} turns. ${Math.round(e * 360)} degrees ${tn > goal ? "too far" : "too little"}.`;
        }, buttons: () => [[lvl < 2 ? "Next round" : "To the result", () => {
          if (lvl < 2) {
            lvl++;
            c.go("ready");
          } else {
            const n = Math.round(errs.reduce((x, y) => x + y, 0) * 360);
            c.addRun({ k: "turn", n });
            c.win({ turn: 1, n });
          }
        }, true]], stuck: "Press Next round." }
      },
      onTap() {
        toggle();
      },
      layout(q) {
        sc = q ? 0.62 : 1;
        B.scale.setScalar(sc);
        const m = S.mode === "turn";
        B.position.set(q ? 0 : m ? -0.6 : -1.3, 0, 0);
        tp.model.scale.setScalar(sc);
        tp.hit.scale.setScalar(sc);
        return { items: { arms: [wx(-0.6), 0.6, 0.4] }, elephant: m ? [0.74 * sc, wx(-0.6), 0, 0] : q ? [0.32, 2.3, 6.2, -0.45] : [1, 6.6, 0.1, -0.62], frame: { tall: q ? 5.7 : 6.5, wide: q ? 6.5 : 14.4, lift: q ? 2.25 : 2.95, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        let lk = L0.set(B.position.x, 3 * sc, 0.5);
        if (S.k === "bucket") {
          const w = v / 1, moving = ["first", "swing", "end1"].includes(p) && S.t > 0.3, a0 = a;
          if (moving) a += w * f;
          else if (p === "b1" || p === "set") a = Math.sin(t * 1.4) * 0.12;
          else if (p === "res" || p === "b3" || p === "done") {
            const n = Math.round(a / TAU) * TAU;
            a += (n - a) * damp(3, f);
          }
          wh.arm(a);
          const up = -Math.cos(a), [bx, by] = wh.at(0.98), need = v * v - G * up;
          if (moving && need < 0 && full > 0) {
            spill = true;
            const k = Math.min(full, f * 3.2);
            full -= k;
            for (let i = 0; i < 8; i++) blobs.add(BX + bx + (Math.random() - 0.5) * 0.5, by + (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.5, Math.cos(a) * v * UB * 0.9 + (Math.random() - 0.5), Math.sin(a) * v * UB * 0.9 + (Math.random() - 0.5), 0.9 + Math.random() * 1.2);
          }
          wh.fill(full);
          const land = blobs.tick(f, G * UB);
          if (land.length && !wet) {
            wet = 1;
            c.sound.pop(140, 0.3, 0.7);
          }
          if (land.length) {
            mw(BX + (Math.random() - 0.5) * 1.4, 1.9, 1.5);
            fx.splash(W.x, W.y, W.z, 6, 2.2);
          }
          if (moving && Math.floor(a / TAU + 0.5) !== Math.floor(a0 / TAU + 0.5)) c.sound.pop(300, 0.07, 0.6);
          fox.g.rotation.y = wet ? Math.sin(t * 24) * 0.16 * Math.max(0, 1 - (p === "res" ? S.t * 0.5 : 0)) : 0;
          fox.head.rotation.x = -0.35;
          fox.head.rotation.z = Math.sin(a) * 0.1;
          vd.say(`${f1(v)} m/s`);
          if (p === "first" && S.t > 5) c.go("set");
          if (p === "swing" && S.t > 0.3 + 2.6 * TAU / w) {
            if (spill) wet = 1;
            c.go("res");
            if (!spill) {
              c.chord(true, v > 3.25 ? 440 : 587);
              if (v <= 3.25) {
                mw(BX, 3.6, 0.6);
                fx.spark(W.x, W.y, W.z, 80, 4, "#ffd34d");
              }
            }
          }
          if (p === "res" && S.t > 3) {
            if (!wet && v <= 3.25) c.go("b3");
            else c.go("set");
          }
          if (p === "end1" && S.t > 5) {
            c.addRun({ k: "bucket", n: tries });
            c.win({ bucket: 1, n: tries });
          }
          lk = mw(BX + bx, by);
        }
        if (S.k === "rink") {
          const free = !!fly;
          if (!free) {
            const w = p === "show4" ? 1.5 : wv;
            if (["ring", "show4", "b4", "done"].includes(p)) an += dir * w * f;
            if (p === "show4" && S.t > 2.6) {
              fly = { ...cut(an, dir), s: 0 };
              c.sound.pop(1300, 0.1, 0.5);
            }
          }
          let x, y, vx, vy;
          if (free) {
            fly.s += f * 3.6;
            x = fly.x + fly.vx * fly.s;
            y = fly.y + fly.vy * fly.s;
            vx = fly.vx;
            vy = fly.vy;
            const X = C[0] + x, Y = C[1] + y, out = X < BOX[0] + 0.2 || X > BOX[1] - 0.2 || Y < BOX[2] + 0.2 || Y > BOX[3] - 0.2;
            if ((fly.q = (fly.q || 0) + f) > 0.035 && !out) {
              fly.q = 0;
              trail.add(X, Y, 0, 1);
              (fly.L ||= []).push([X, Y]);
            }
            if (p === "roll") {
              const m = Math.hypot(x - g[0], y - g[1]);
              if (m < 0.3 || miss(an, g, dir) < HALF - 0.12 && (x - g[0]) * vx + (y - g[1]) * vy > -0.05) {
                ok = true;
                c.sound.note?.(1568, 0.2, 2);
                c.chord(true, 523 + lvl * 50);
                mw(C[0] + g[0], C[1] + g[1]);
                fx.spark(W.x, W.y, W.z, 60, 3.4, "#ffd34d");
                c.go("passed");
              } else if (out) {
                const e = Math.atan2(Math.sin(an - bestCut(g, dir)), Math.cos(an - bestCut(g, dir))) * dir;
                S.early = e < 0;
                c.sound.pop(170, 0.16, 0.7);
                c.go("off");
              }
            }
            if (out) {
              fly.s -= f * 3.6;
            }
            if (p === "show4" && S.t > 6.4) {
              fly = null;
              trail.clear();
              lvl = 0;
              fresh();
              tries = 0;
              c.go("ring");
            }
          } else {
            x = Math.cos(an) * RC;
            y = Math.sin(an) * RC;
            vx = -Math.sin(an) * dir;
            vy = Math.cos(an) * dir;
          }
          ball.position.set(C[0] + x, C[1] + y, 0.12);
          ball.rotation.z = an * 3;
          cord.visible = !free;
          cord.position.set(C[0], C[1], 0.1);
          cord.scale.y = RC;
          cord.rotation.z = Math.atan2(y, x) - Math.PI / 2;
          if (free) arrow.g.visible = false;
          else arrow.set(C[0] + x + vx * 0.24, C[1] + y + vy * 0.24, vx * 1.15, vy * 1.15);
          gate.m.opacity = 0.3 + 0.15 * Math.sin(t * 4);
          gate.bell.rotation.z = p === "passed" ? Math.sin(t * 26) * 0.5 * Math.max(0, 1 - S.t) : 0;
          if (p === "off" && S.t > 1.5) {
            oldT.clear();
            (fly?.L || []).forEach((q) => oldT.add(q[0], q[1], -0.05));
            fly = null;
            trail.clear();
            c.go("ring");
          }
          if (p === "passed" && S.t > 1.7) {
            fly = null;
            if (lvl < 4) {
              lvl++;
              tries = 0;
              fresh();
              c.go("ring");
            } else {
              c.addRun({ k: "cut", n: tot });
              c.win({ cut: 1, n: tot });
            }
          }
          lk = mw(ball.position.x, ball.position.y);
        }
        if (S.k === "turn") {
          d += ((inn ? IN : OUT) - d) * damp(7, f);
          const live = p === "turn" || p === "b5" || p === "show5";
          if (p === "turn") {
            T0 += f;
            const dt = Math.min(f, Math.max(0, TT - (T0 - f)));
            tn += rate() * dt;
            if (Math.floor(T0) !== S.sec) {
              S.sec = Math.floor(T0);
              c.sound.pop(S.sec >= 7 ? 880 : 520, 0.05, 0.7);
            }
            if (T0 >= TT) {
              const e = Math.abs(tn - goal);
              errs.push(e);
              c.sound.note?.(1568, 0.2, 2.4);
              if (e < 0.08) {
                c.chord(true, 587);
                mw(-0.6, 3.2, 1.6);
                fx.spark(W.x, W.y, W.z, 90, 4, "#ffd34d");
              }
              c.go("halt");
            }
          } else if (live) {
            tn += rate() * f;
            if (p === "show5" && S.t > 5) {
              c.go("ready");
            }
          }
          const th = tn * TAU;
          tt.set(th, d);
          elephant.group.rotation.y = th;
          elephant.group.position.y = 0.42 * sc;
          cnt.say(p === "b5" || p === "show5" ? `${rate().toFixed(2)} /s` : `${tn.toFixed(2)}`);
          clk.g.visible = p !== "b5" && p !== "show5";
          clk.say(p === "turn" ? `${Math.max(0, TT - T0).toFixed(1)} s` : p === "halt" ? "0.0 s" : "10.0 s");
          tp.home.x = wx(-0.6);
          W.set(wx(-0.6) + Math.sin(th) * 6, 2.4 * sc, Math.cos(th) * 6);
          lk = W;
        }
        stage.dim += (0.05 - stage.dim) * damp(4, f);
        return { look: p === "done" && S.k !== "turn" ? null : lk, wow: p === "passed" ? 0.6 : p === "swing" ? 0.4 : 0 };
      },
      over: (r) => r.bucket ? "You know the edge!" : r.cut ? `Five gates with ${r.n} cuts!` : r.n < 40 ? `Only ${r.n} degrees off, all three together!` : `${r.n} degrees off, all three together.`,
      after: (r) => r.bucket ? [["Cut the string", "cut"], ["Exactly five turns", "turn"]] : r.cut ? [["Five new gates", "cut"], ["Exactly five turns", "turn"]] : [["Three new rounds", "turn"], ["Cut the string", "cut"]],
      next: [["Cut the string", "At the right moment", "cut", "cut"], ["Exactly five turns", "The elephant on the turntable", "turn", "turn"], ["Why does it go round?", "Straight on, bent", "film"]],
      card: (r) => r.bucket ? { big: "3.1 m/s", n: 3.1, unit: "m/s", label: "is the edge for 1 metre", say: S.a1 && S.a2 ? "You knew both answers." : "Four times as big, only twice as fast.", bars: [["1 m", 1], ["4 m", 4], ["10 m", 10]].map(([n, q], i) => ({ name: `Radius ${n}`, v: least(q), text: `${f1(least(q))} m/s`, fill: "#3fb4f0", main: !i })), ask: ASK[0] } : r.cut ? { n: r.n, unit: "", label: "cuts for five gates", say: ((b) => b && r.n <= b ? "The best round in this class!" : `The best round in this class: ${b} cuts.`)(c.best("cut", true)), bars: [{ name: "This round", v: r.n, text: `${r.n}`, fill: "#2f7be0", main: true }, { name: "Best round", v: c.best("cut", true) || r.n, text: `${c.best("cut", true) || r.n}`, fill: "#ffd23f" }], ask: ASK[1] } : { big: `${r.n}°`, n: r.n, unit: "°", label: "off, all three together", say: r.n < 40 ? "Olympic gold!" : "Look at the clock and at the number of turns.", bars: goals.map((q, i) => ({ name: `${q} turns`, v: Math.max(3, errs[i] * 360), text: `${Math.round(errs[i] * 360)}°`, fill: "#8a6cf0", main: errs[i] === Math.min(...errs) })), ask: ASK[2] },
      stats: () => S.k === "bucket" ? [[`${f1(v)} m/s`, "speed"], ["1 m", "radius"], [`${tries}`, "tries"]] : S.k === "rink" ? [[`${lvl + 1} / 5`, "gate"], [`${tries}`, "cuts here"], [`${tot}`, "all cuts"]] : [[`${goal}`, "turns wanted"], [`${rate().toFixed(2)} /s`, "turns per second"], [`${inertia(d).toFixed(1)} kg m²`, "width factor"]],
      chartEmpty: "Every round ends up here.",
      row: (r) => r.k === "cut" ? ["Five gates", `${r.n}`, 500 / Math.max(5, r.n), "#2f7be0"] : r.k === "turn" ? ["Exactly five turns", `${r.n}°`, Math.max(6, 100 - r.n / 4), "#8a6cf0"] : ["Bucket overhead", `${r.n}`, 300 / Math.max(3, r.n), "#3fb4f0"],
      leave() {
        elephant.group.position.y = 0;
      },
      debug: { sw: (x) => {
        v = x;
        ride();
      }, snipAt: () => {
        an = bestCut(g, dir);
        snip();
      }, bad: () => {
        an = bestCut(g, dir) + 1;
        snip();
      }, arms: (x) => {
        inn = x;
      }, turns: () => [tn, T0, goal], win: () => {
        tn = goal + 0.02;
        T0 = TT;
      } }
    };
  }
});
export {
  spin_lab_default as default
};
