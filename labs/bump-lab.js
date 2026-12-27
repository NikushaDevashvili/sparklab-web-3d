// app/labs/bump-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { makeGraph } from "../core/graph.js";
import { label } from "../core/rice.js";
import { makeSuspect } from "../core/detective.js";

// app/core/bumper.js
import * as T from "three";
import { V, clamp, mix, damp, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, FONT } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { makeFilm } from "../core/filmkit.js";
var TAU = Math.PI * 2;
var M = new T.Matrix4();
var C = new T.Color();
function makeArena(L = 11.6, D = 3.2) {
  const g = new T.Group(), s = new T.Group();
  mesh(box(L + 0.5, 0.3, D + 0.5, 0.12), paint("#7a2f8f", { clearcoat: 1 }), 0, 0.15, 0, s);
  g.add(fuse(s, { roughness: 0.3, clearcoat: 1 }));
  const f = mesh(new T.PlaneGeometry(L, D).rotateX(-Math.PI / 2), new T.MeshPhysicalMaterial({ roughness: 0.22, metalness: 0.2, clearcoat: 0.6, envMapIntensity: 0.45, map: print(1740, 480, (q, w, h) => {
    q.fillStyle = "#39424e";
    q.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) {
      q.fillStyle = "#444f5d";
      q.fillRect(i * w / 12, j * h / 4, w / 12, h / 4);
    }
  }) }), 0, 0.305, 0, g);
  f.castShadow = false;
  const n = 64, im = new T.InstancedMesh(new T.SphereGeometry(0.075, 12, 8), new T.MeshBasicMaterial({ toneMapped: false }), n), P = [];
  for (let i = 0; i < n; i++) {
    const p = i / n * 2 * (L + D);
    P.push(p < L ? [-L / 2 + p, D / 2 + 0.14] : p < L + D ? [L / 2 + 0.14, D / 2 - (p - L)] : p < 2 * L + D ? [L / 2 - (p - L - D), -D / 2 - 0.14] : [-L / 2 - 0.14, -D / 2 + (p - 2 * L - D)]);
    im.setMatrixAt(i, M.makeTranslation(P[i][0], 0.33, P[i][1]));
    im.setColorAt(i, C.set("#fff"));
  }
  im.castShadow = false;
  g.add(im);
  const bay = new T.Group();
  mesh(new T.PlaneGeometry(1.9, 2.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: print(380, 500, (q, w, h) => {
    q.clearRect(0, 0, w, h);
    q.strokeStyle = "#ffd23f";
    q.lineWidth = 18;
    q.setLineDash([40, 24]);
    q.strokeRect(14, 14, w - 28, h - 28);
    q.setLineDash([]);
    q.fillStyle = "rgba(255,210,63,.20)";
    q.fillRect(14, 14, w - 28, h - 28);
    q.fillStyle = "#ffd23f";
    q.font = `900 230px ${FONT}`;
    q.textAlign = "center";
    q.textBaseline = "middle";
    q.fillText("P", w / 2, h / 2 + 10);
  }) }), 0, 0.315, 0, bay).castShadow = false;
  bay.visible = false;
  g.add(bay);
  return { g, bay, top: 0.305, tick(t, wild) {
    for (let i = 0; i < n; i++) {
      const on = calm ? i % 2 : ((i / 2 - t * (wild ? 14 : 4)) % 4 + 4) % 4 < 2;
      im.setColorAt(i, C.set(on ? ["#ffd23f", "#ff5a8a", "#5ad1ff"][i % 3] : "#5a4a3a"));
    }
    im.instanceColor.needsUpdate = true;
  } };
}
function makeBump(hex, kg) {
  const g = new T.Group(), s = new T.Group(), k = 1.12 + kg / 100 * 0.07, ring = mesh(new T.TorusGeometry(0.6, 0.16, 14, 48).rotateX(Math.PI / 2).scale(1, 1, 0.92), paint("#23282e", { roughness: 0.7, clearcoat: 0.2 }), 0, 0.3, 0, s);
  void ring;
  mesh(turned([[0, 0.14], [0.6, 0.14, 0.05], [0.7, 0.5, 0.14], [0.62, 0.88, 0.12], [0.5, 0.9, 0.04], [0.44, 0.56], [0, 0.54]], 44), paint(hex, { clearcoat: 1 }), 0, 0, 0, s);
  mesh(box(0.2, 0.46, 0.74, 0.08), paint("#fdf8ee"), -0.46, 1.02, 0, s);
  const w = mesh(new T.TorusGeometry(0.14, 0.03, 8, 22), paint("#23282e"), 0.34, 1.04, 0, s);
  w.rotation.y = Math.PI / 2;
  w.rotation.z = 0.5;
  mesh(new T.CylinderGeometry(0.022, 0.022, 2, 8), paint("#dfe5ea"), -0.54, 1.55, 0, s);
  mesh(new T.SphereGeometry(0.07, 12, 8), paint("#ffd23f"), -0.54, 2.56, 0, s);
  g.add(fuse(s, { roughness: 0.25, clearcoat: 1 }));
  const t = mesh(new T.PlaneGeometry(0.78, 0.3), new T.MeshBasicMaterial({ transparent: true, map: print(312, 120, (q, W, h) => {
    q.clearRect(0, 0, W, h);
    q.fillStyle = "#fffdf6";
    q.beginPath();
    q.roundRect(2, 2, W - 4, h - 4, 40);
    q.fill();
    q.textAlign = "center";
    q.textBaseline = "middle";
    write(q, `${kg} kg`, W / 2, h / 2 + 5, 74, "#1c2430", W - 24, 800);
  }) }), 0, 0.6, 0.72, g);
  t.castShadow = false;
  const seat = new T.Group();
  seat.position.set(-0.04, 0.56, 0);
  g.add(seat);
  g.scale.setScalar(k);
  g.userData = { mouth: 1.2, hit: [0.8, 2.1] };
  return { g, seat, k };
}
function makePush(hex) {
  const g = new T.Group(), m = new T.MeshBasicMaterial({ color: hex, toneMapped: false }), b = mesh(box(1, 0.16, 0.06, 0.02).translate(0.5, 0, 0), m, 0, 0, 0, g), h = mesh(new T.ConeGeometry(0.22, 0.36, 3).rotateZ(-Math.PI / 2).scale(1, 1, 0.2).translate(0.18, 0, 0), m, 0, 0, 0, g);
  b.castShadow = h.castShadow = false;
  return { g, m, set(x, y, l, z = 1) {
    const a = Math.abs(l);
    g.visible = a > 0.06;
    g.position.set(x, y, z);
    g.scale.x = Math.sign(l) || 1;
    b.scale.x = Math.max(0.01, a - 0.34);
    h.position.x = Math.max(0, a - 0.36);
  } };
}
function makeEgg() {
  const g = new T.Group(), pts = Array.from({ length: 21 }, (_, i) => {
    const a = i / 20 * Math.PI;
    return new T.Vector2(Math.sin(a) * 0.34 * (1 - 0.13 * Math.cos(a) * -1 * -1), -Math.cos(a) * 0.44 + 0.44);
  }), sh = paint("#fbe9d3", { roughness: 0.55, clearcoat: 0.3 }), e = mesh(new T.LatheGeometry(pts, 34), sh, 0, 0, 0, g);
  for (const s of [-1, 1]) {
    mesh(new T.SphereGeometry(0.036, 10, 8), paint("#1c1c22"), s * 0.11, 0.5, 0.31, e);
  }
  const mo = mesh(new T.TorusGeometry(0.06, 0.012, 6, 16, Math.PI).rotateZ(Math.PI), paint("#1c1c22"), 0, 0.42, 0.33, e);
  void mo;
  const br = new T.Group();
  mesh(new T.CircleGeometry(0.95, 40).rotateX(-Math.PI / 2).scale(1, 1, 0.7), new T.MeshPhysicalMaterial({ color: "#fdfdf6", roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.9 }), 0, 0.015, 0, br);
  mesh(new T.SphereGeometry(0.3, 28, 14, 0, TAU, 0, Math.PI / 2).scale(1, 0.55, 1), paint("#ffb01f", { roughness: 0.1, clearcoat: 1 }), 0.05, 0.02, 0.1, br);
  for (let i = 0; i < 6; i++) {
    const q = mesh(new T.SphereGeometry(0.24, 12, 6, 0, 1.6, 0.5, 1), paint("#fbe9d3", { side: T.DoubleSide }), Math.cos(i * 1.2) * 0.62, 0.02, Math.sin(i * 1.2) * 0.42, br);
    q.rotation.set(i, i * 2, i * 0.7);
  }
  br.visible = false;
  g.add(br);
  return { g, e, whole() {
    e.visible = true;
    br.visible = false;
  }, crack() {
    e.visible = false;
    br.visible = true;
  } };
}
function makeFoam(max = 16) {
  const g = new T.Group(), H = 0.15, L = Array.from({ length: max }, (_, i) => mesh(box(2.4, H - 0.012, 1.7, 0.05).translate(0, H / 2, 0), paint(["#ff8fb0", "#ffd98a", "#8fd6f0"][i % 3], { roughness: 0.95 }), 0, 0, 0, g));
  return { g, H, set(n, squash = 0) {
    L.forEach((o, i) => {
      o.visible = i < n;
      const k = 1 - squash;
      o.position.y = i * H * k;
      o.scale.set(1 + squash * 0.06, k, 1 + squash * 0.06);
    });
    return n * H * (1 - squash);
  } };
}
function makeTower(H = 4.6) {
  const g = new T.Group(), s = new T.Group();
  mesh(box(0.18, H + 0.5, 0.18, 0.04), paint("#2b333c"), -1.75, (H + 0.5) / 2, -0.5, s);
  mesh(box(2.1, 0.16, 0.18, 0.04), paint("#2b333c"), -0.8, H + 0.44, -0.5, s);
  mesh(box(4.2, 0.16, 2.4, 0.06), paint("#8b939c"), 0, 0.08, 0, s);
  g.add(fuse(s, { roughness: 0.4 }));
  const claw = new T.Group();
  for (const k of [-1, 1]) {
    const a = mesh(box(0.06, 0.5, 0.1, 0.02), paint("#ffb52e"), k * 0.22, -0.16, 0, claw);
    a.rotation.z = k * 0.35;
  }
  mesh(box(0.5, 0.1, 0.16, 0.03), paint("#ffb52e"), 0, 0.08, 0, claw);
  claw.position.set(0, H + 0.1, -0.2);
  g.add(claw);
  return { g, H, claw, open(k) {
    claw.children[0].rotation.z = -0.35 - k * 0.7;
    claw.children[1].rotation.z = 0.35 + k * 0.7;
  } };
}
var createBumpFilm = makeFilm([0.14, 0.07, 0.18], (d) => {
  const { put, say, fade, step, u, t, tall, seed, mix: mix3, clamp: clamp3 } = d, K = tall ? 0.72 : 1, car = (x, y, n, c, name) => {
    for (let i = 0; i < n; i++) put((x + (i % 3 - 1) * 0.3) * K, y + Math.floor(i / 3) * 0.3, 0, 0.15 * K, c, name);
  }, arr = (x, y, l, c, name) => {
    const n = Math.max(2, Math.round(Math.abs(l) / 0.12));
    for (let i = 0; i < n; i++) put((x + l * i / (n - 1)) * K, y, 0.2, i === n - 1 ? 0.12 : 0.06, c, name);
  }, R2 = "#ff6a5a", B = "#5fb0ff";
  if (step === 0) {
    const c = u % 5, hit = 2.2, x1 = c < hit ? -3 + c * 1.1 : -0.58, x2 = c < hit ? 0.35 : 0.35 + (c - hit) * 1.1;
    car(x1, -0.4, 6, R2, "Red car");
    car(x2, -0.4, 6, B, "Blue car");
    arr(c < hit ? x1 : x2, 1, 1.4, c < hit ? R2 : B, "Momentum");
    say(0, c < hit ? "All the momentum is in the red car" : "Now the blue car has it, not a bit is lost", 0, -1.95);
  }
  if (step === 1) {
    const c = u % 6, hit = 2, m1 = 9, m2 = 3, v = 1, w1 = 0.5, w2 = 1.5, x1 = c < hit ? -2.9 + c * v : -0.9 + (c - hit) * w1, x2 = c < hit ? 0.05 : 0.05 + (c - hit) * w2;
    car(x1, -0.6, m1, R2, "Heavy car");
    car(x2, -0.6, m2, B, "Light car");
    const k = c < hit ? 1 : 0;
    arr(-1.8, 1.4, k ? 2.7 : 1.35, R2, "Momentum of the heavy car");
    if (!k) arr(-0.45, 1.4, 1.35, B, "Momentum of the light car");
    say(0, ["Heavy hits light: the light one flies", "the two arrows together stay as long"], 0, -1.95);
  }
  if (step === 2) {
    const c = u % 6, hit = 2, x = c < hit ? -3 + c * 1.1 : -0.8;
    car(x, -0.4, 6, R2, "Red car");
    car(-x, -0.4, 6, B, "Blue car");
    if (c < hit) {
      arr(x, 1, 1.3, R2, "To the right");
      arr(-x, 1, -1.3, B, "To the left");
    } else for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = (c - hit) * 0.5 + 0.3;
      put(Math.cos(a) * r * K, 0.1 + Math.sin(a) * r * 0.7, 0.3, 0.07 * Math.max(0, 1 - (c - hit) / 3), "#ffd23f", "Heat and noise");
    }
    say(0, c < hit ? "One arrow to the right, one to the left" : ["Together they are zero, before and after", "the energy became heat and noise"], 0, -1.95);
  }
  if (step === 3) {
    for (let q = 0; q < 2; q++) {
      const cx = q ? 1.7 : -1.9, n = q ? 13 : 3, h = q ? 0.55 : 2.4;
      for (let i = 0; i < n; i++) {
        const b = Math.round(h * 1 / 0.22 * (q ? Math.sin((i + 0.5) / n * 3.14) * 1.3 : [0.7, 1.1, 0.7][i]));
        for (let j = 0; j < b; j++) put((cx + (i - (n - 1) / 2) * 0.22) * K, -1 + j * 0.22, 0, 0.1 * K, q ? "#6fd6a0" : R2, "One piece of the push");
      }
    }
    for (let i = 0; i < 40; i++) put((-3.4 + i * 0.175) * K, 0.35, 0.1, 0.03, "#ffd23f", "What the shell can take");
    say(0, "Hard floor", -1.9 * K, 1.95, true, 0.8);
    say(1, "Foam", 1.7 * K, 1.95, true, 0.8);
    say(2, "Same push, but over a longer time", 0, -1.95);
  }
}, { zoom: 1.3 });

// app/labs/bump-lab.js
var { crash, ROLL, PARK, X1, X2, GAP, need, HEIGHTS, MAX, force, fewest, speed, time, EGG } = /* @__PURE__ */ (() => {
  const crash2 = (m1, v1, m2, v2, e) => {
    const p = m1 * v1 + m2 * v2, M2 = m1 + m2;
    return [(p - m2 * e * (v1 - v2)) / M2, (p + m1 * e * (v1 - v2)) / M2];
  };
  const ROLL2 = 0.55;
  const PARK2 = [[200, 100, 1], [100, 300, 1], [200, 200, 0], [300, 100, 1], [100, 100, 1], [300, 200, 0]];
  const X12 = -4.5, X22 = -1, GAP2 = 2.02;
  function need2(m1, m2, e, stop) {
    const v2 = Math.sqrt(2 * ROLL2 * (stop - X22)), hit = v2 / crash2(m1, 1, m2, 0, e)[1];
    return Math.sqrt(hit * hit + 2 * ROLL2 * (X22 - X12 - GAP2));
  }
  const EGG2 = 0.06, G = 9.81, MAX2 = 30, LAYER = 0.02;
  const force2 = (h, n) => EGG2 * G * h / (n ? n * LAYER : 2e-3) + EGG2 * G, fewest2 = (h) => Math.ceil(EGG2 * G * h / (MAX2 - EGG2 * G) / LAYER - 1e-9), speed2 = (h) => Math.sqrt(2 * G * h), time2 = (h, n) => 2 * (n ? n * LAYER : 2e-3) / speed2(h);
  const HEIGHTS2 = [[1, 1.5, 1.8], [2.5, 3, 3.6], [5, 6, 7.5]];
  return { crash: crash2, ROLL: ROLL2, PARK: PARK2, X1: X12, X2: X22, GAP: GAP2, need: need2, HEIGHTS: HEIGHTS2, MAX: MAX2, force: force2, fewest: fewest2, speed: speed2, time: time2, EGG: EGG2 };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>Mass times speed is momentum. In a crash it can change owners, but together it always stays the same.</p></div>
<div><h3>How the rounds work</h3><p><b>Crash!</b> Four crashes. Say first what will happen, then look at the arrows.</p><p><b>Park the car:</b> push the red car so that the blue one rolls exactly into the parking place. Masses and place are new every time.</p><p><b>Save the egg:</b> the shell takes 30 newtons, not more. How many layers of foam does it need, and not one too many?</p></div>
<div><h3>Three things to try</h3><ul><li><b>Look at the white arrow.</b> It has the same length before and after every crash.</li><li><b>Let a heavy car park a light one</b>, then a light one a heavy one.</li><li><b>Double the height</b> of the egg: how many more layers?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why do you bend your knees when you jump down?</li><li>Where does the momentum go when a car hits a wall?</li><li>Why has a car a soft front and a hard cabin?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Marbles on a ruler with a groove show the first crash perfectly. For the egg use sponges and a bowl, and wash your hands afterwards. Never try crashes with people on wheels.</p></div>
<div><h3>Where it fits</h3><p>Middle school: collisions (NGSS MS-PS2-1), high school: momentum, softer landing (HS-PS2-2, HS-PS2-3). AP Physics 1, unit 4. In Georgia: grade 9, momentum, and exam section 3.</p></div>
<div><h3>What is real and what is simplified</h3><p>Speeds after a crash are calculated exactly, for perfect springs or perfect sticking. Real bumper cars are somewhere in between. The foam brakes evenly, 2 centimetres for each layer. 30 newtons is a typical limit for a hen’s egg that falls on its end. The tower is drawn much too small.</p></div>`;
var LEARNED = ["Momentum is mass times speed, and it has a direction.", "In every crash the sum of all momentum stays the same.", "A longer stopping time means a smaller force."];
var ASK = [
  { q: "A 300 kg car at 2 m/s hits a resting car of 300 kg and sticks to it. How fast do they go?", right: "1 m/s", wrong: ["2 m/s", "4 m/s"], why: "The same momentum now has to move twice the mass, so the speed is halved." },
  { q: "Which has more momentum: 100 kg at 6 m/s or 300 kg at 2 m/s?", right: "Both have the same", wrong: ["The fast one", "The heavy one"], why: "100 times 6 and 300 times 2 are both 600. Slow and heavy can equal fast and light." },
  { q: "What does an airbag do?", right: "It makes the stop last longer", wrong: ["It takes the momentum away", "It makes you lighter"], why: "The momentum has to go in any case. Spread over a longer time, the force is much smaller." }
];
var DEMO = [[100, 2.6, 100, 0, 1], [300, 2.2, 100, 0, 1], [200, 2.8, 200, 0, 0], [200, 2.6, 200, -2.6, 0]];
var PS = 44e-4;
var R = "#e2473f";
var BL = "#2f86de";
var FY = 0.305;
var f1 = (x) => x.toFixed(1).replace("-", "−");
var bump_lab_default = kitLab({
  id: "bump",
  title: "Bumper cars",
  blurb: "The bear hits the mouse. Who flies?",
  topic: "Momentum and collisions",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createBumpFilm, at: [10, 22, 34], end: 44, captions: [[0, "Momentum is mass times speed. Here all of it moves from the red car to the blue one."], [10, "After the crash the two arrows are different, but together they are exactly as long as before."], [22, "Momentum has a direction. To the right and to the left cancel each other out."], [34, "To stop the egg, the same push is needed. Foam spreads it over a longer time, so it never gets too strong."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T2.Group(), GA = new T2.Group(), GE = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 180, puffs: 40, drops: 40 }), W = V2(), L0 = V2(), arena = makeArena(), cars = { a: {}, b: {} }, ar = [makePush("#ff5a4a"), makePush("#4aa8ff"), makePush("#ffffff")], la = [0, 1, 2].map(() => label(0.46, 560, 84));
    group.add(B);
    B.add(GA, GE);
    GA.add(arena.g, ...ar.map((q) => q.g), ...la);
    for (const [k, h2] of [["a", R], ["b", BL]]) for (const m of [100, 200, 300]) {
      const q = makeBump(h2, m), r = makeSuspect({ 100: "mouse", 200: "fox", 300: "bear" }[m]);
      r.g.scale.setScalar(0.6 + m * 4e-4);
      r.g.rotation.y = k === "a" ? Math.PI / 2 - 0.5 : Math.PI / 2 - 0.7;
      q.seat.add(r.g);
      q.rider = r;
      q.g.visible = false;
      q.m = m;
      GA.add(q.g);
      cars[k][m] = q;
    }
    const gr = makeGraph({ w: 5.4, h: 3.7, x: [0, 40], y: [0, 100], nx: 8, ny: 5, xl: "time, ms", yl: "force on the egg, N" }), tw = makeTower(), egg = makeEgg(), foam = makeFoam(), hl = label(0.62, 560, 90), stone = foam.g;
    gr.g.position.set(-3.6, 0, -0.6);
    tw.g.position.set(2.1, 0, 0);
    hl.position.set(3.55, 3.2, 0);
    foam.g.position.set(2.1, 0.16, 0);
    GE.add(gr.g, tw.g, foam.g, egg.g, hl);
    void stone;
    const pull = new T2.Group();
    pull.userData = { mouth: 1.2, hit: [1, 2.2] };
    const pc = H.add("car", pull, { kind: "aim", name: "Pull me back", contact: false });
    pc.off = V2();
    let A = null, D = null, x = [X1, X2], v = [0, 0], e = 1, hit = false, i = 0, sc = 1, v0 = 2.5, stop = 3, lvl = 0, off = [], rounds = [], aim = 0, h = 1, hs = [], n = 0, broken = 0, extra = 0, ey = 4.6, ev = 0, sq = 0, dead = false, ok = 0;
    const cr = () => S.mode === "crash", park = () => S.mode === "park", eggs = () => S.mode === "egg", half = (q) => 0.78 * q.k, set = (m1, m2) => {
      for (const k of ["a", "b"]) for (const m in cars[k]) cars[k][m].g.visible = false;
      A = cars.a[m1];
      D = cars.b[m2];
      A.g.visible = D.g.visible = true;
    }, demo = (k) => {
      i = k;
      const [m1, , m2, w, q] = DEMO[k];
      set(m1, m2);
      e = q;
      x = [X1, w ? 3 : 0.1];
      v = [0, 0];
      hit = false;
      D.g.rotation.y = w ? Math.PI : 0;
    }, run = () => {
      v = [DEMO[i][1], DEMO[i][3]];
      c.sound.pop(240, 0.12, 0.8);
    }, show = () => {
      GA.visible = !eggs();
      GE.visible = eggs();
      arena.bay.visible = park();
    };
    const newPark = () => {
      const [m1, m2, q] = rounds[lvl];
      set(m1, m2);
      e = q;
      x = [X1, X2];
      v = [0, 0];
      hit = false;
      D.g.rotation.y = 0;
      stop = 1.8 + Math.random() * 2.5;
      arena.bay.position.x = stop;
      v0 = 1.5;
    }, go = () => {
      if (S.phase !== "push") return;
      v = [v0, 0];
      aim = 0;
      c.sound.pop(300 + v0 * 40, 0.16, 0.8);
      c.go("roll");
    }, bang = (k) => {
      hit = true;
      const w = crash(A.m, v[0], D.m, v[1], e);
      v = w;
      B.localToWorld(W.set((x[0] + x[1]) / 2, 0.9, 0.7));
      fx.spark(W.x, W.y, W.z, 60 + k * 40, 3.4, e ? "#ffe38a" : "#ff9a5c");
      if (!e) fx.steam(W.x, W.y, W.z, 6, 0.4, 1, "#d8c8e8", 0.5);
      c.sound.pop(110, 0.4, 0.5);
      c.sound.crack?.(0.3);
      S.bang = 0.5;
    }, layer = (d) => {
      if (S.phase !== "lay") return;
      n = clamp2(n + d, 0, 16);
      c.sound.pop(300 + n * 24, 0.08, 1);
      c.refresh();
    }, drop = () => {
      if (S.phase !== "lay") return;
      ev = 0;
      dead = false;
      c.sound.pop(700, 0.08, 1.4);
      gr.clear(false);
      c.go("fall");
    }, resetEgg = () => {
      ey = 4.05;
      ev = 0;
      sq = 0;
      egg.whole();
      dead = false;
    };
    return {
      first: "crash",
      views: (q) => q === "egg" ? "egg" : "cars",
      modes: { crash() {
        show();
        demo(0);
        c.go("b0");
      }, park() {
        lvl = 0;
        off = [];
        rounds = [PARK[0], ...PARK.slice(1).sort(() => Math.random() - 0.5).slice(0, 2)];
        show();
        newPark();
        c.go("push");
      }, egg() {
        lvl = 0;
        broken = extra = 0;
        hs = HEIGHTS.map((q) => q[Math.random() * q.length | 0]);
        h = hs[0];
        n = 0;
        show();
        resetEgg();
        gr.clear();
        gr.path([[0, MAX], [40, MAX]], "#e2333f", 7);
        c.go(c.runs.some((r) => r.k === "egg") ? "lay" : "be");
      } },
      phases: {
        b0: { step: 1, enter: () => demo(0), hint: "Two equal mice on springy cars. Red runs into blue. What happens?", buttons: [["Only blue goes on", c.bet("a0", 1, "s0")], ["Both go on", c.bet("a0", 0, "s0")], ["Red bounces back", c.bet("a0", 0, "s0")]] },
        s0: { step: 1, quiet: true, enter: run, hint: () => hit ? "Blue took over the whole momentum!" : "Here he comes …" },
        b1: { step: 2, enter: () => demo(1), hint: "Now the bear, 300 kg, runs into the mouse, 100 kg. How fast does the mouse go?", buttons: [["Slower than the bear came", c.bet("a1", 0, "s1")], ["As fast as the bear came", c.bet("a1", 0, "s1")], ["Faster than the bear came", c.bet("a1", 1, "s1")]] },
        s1: { step: 2, quiet: true, enter: run, hint: () => hit ? "One and a half times as fast! And the bear just rolls on, slower." : "Hold on, mouse!" },
        b2: { step: 3, enter: () => demo(2), hint: "No springs any more: these two cars stick together. How fast do they go on?", buttons: [["Just as fast", c.bet("a2", 0, "s2")], ["Half as fast", c.bet("a2", 1, "s2")], ["They stop", c.bet("a2", 0, "s2")]] },
        s2: { step: 3, quiet: true, enter: run, hint: () => hit ? "Twice the mass, half the speed. The momentum is the same." : "Foxes with glue …" },
        b3: { step: 4, enter: () => demo(3), hint: "Head-on, equally heavy, equally fast, and they stick. What is left?", buttons: [["They stop dead", c.bet("right", 1, "s3")], ["They roll to the right", c.bet("right", 0, "s3")], ["They bounce apart", c.bet("right", 0, "s3")]] },
        s3: { step: 4, quiet: true, enter: run, hint: () => hit ? "One arrow right, one arrow left: together zero, before and after." : "Oh no …" },
        push: { items: ["car"], next: () => ({ key: "car", to: { x: pc.home.x - 1, z: 0, top: 2, r: 0.5, bottom: () => 0, label: "back" }, go: () => {
          S.to = need(A.m, D.m, e, stop);
        } }), hint: () => `${A.m} kg pushes ${D.m} kg, ${e ? "with springs" : "and they stick together"}. Blue must stop in the parking place. Pull the red car back and let go.`, buttons: () => [["−", () => {
          v0 = clamp2(v0 - 0.1, 0.5, 6.5);
          c.refresh();
        }, "aid"], ["+", () => {
          v0 = clamp2(v0 + 0.1, 0.5, 6.5);
          c.refresh();
        }, "aid"], [`Go, ${f1(v0)} m/s`, go, true]], stuck: "Pull the red car back." },
        roll: { quiet: true, hint: "Rolling …" },
        parked: { quiet: true, hint: () => {
          const m = off.at(-1);
          return m < 15 ? "Parked like a master!" : m < 60 ? `Good! ${Math.round(m)} cm from the middle.` : `${Math.round(m)} cm off. ${f1(need(A.m, D.m, e, stop))} m/s would have been perfect.`;
        } },
        be: { hint: "An egg falls on stone and breaks. On foam it survives, though it is just as fast. Why?", buttons: [["Foam has to stop less momentum", c.bet("ae", 0, "lay")], ["Foam takes longer to stop it", c.bet("ae", 1, "lay")], ["Foam makes it lighter", c.bet("ae", 0, "lay")]] },
        lay: { enter: () => {
          resetEgg();
        }, hint: () => `${S.ae !== void 0 && !lvl && !broken ? "The same push, spread over a longer time. " : ""}From ${h} m the egg lands with ${f1(speed(h))} m/s. The shell takes 30 N. How many layers of foam?`, buttons: () => [["− Layer", () => layer(-1)], ["+ Layer", () => layer(1)], ["Drop it", drop, true]], stuck: "Add layers, then drop the egg." },
        fall: { quiet: true, hint: "Down it goes …" },
        res: { hint: () => {
          const F = force(h, n);
          return dead ? `Splat! ${n ? Math.round(F) + " N" : "Hundreds of newtons"} on the shell. It needs more time to stop.` : n === fewest(h) ? `${f1(F)} N. Alive, and not one layer too many!` : `${f1(F)} N. Alive! But ${n - fewest(h)} fewer would do.`;
        }, buttons: () => dead ? [["A new egg", () => c.go("lay"), true]] : [[lvl < 2 ? "Higher!" : "To the result", () => {
          if (lvl < 2) {
            lvl++;
            h = hs[lvl];
            n = 0;
            c.go("lay");
          } else {
            const s = extra + broken * 3;
            c.addRun({ k: "egg", n: s });
            c.win({ egg: 1, broken, extra });
          }
        }, true]], stuck: "Press the button." },
        done: { items: [] }
      },
      onAim(q, p) {
        if (S.phase !== "push") return;
        const d = X1 + 0.5 - (p.x - B.position.x) / sc;
        v0 = clamp2(Math.round(d * 1.9 * 10) / 10, 0.5, 6.5);
        aim = 1;
        S.to = void 0;
        if (f1(v0) !== S.lv) {
          S.lv = f1(v0);
          c.refresh();
        }
      },
      onShoot() {
        if (aim) go();
      },
      onTap() {
        go();
      },
      layout(q) {
        sc = q ? 0.52 : 1;
        B.scale.setScalar(sc);
        B.position.set(q ? 0 : eggs() ? -1.3 : -1.7, 0, q ? -0.2 : 0);
        pc.model.scale.setScalar(sc);
        pc.hit.scale.setScalar(sc);
        gr.g.scale.setScalar(q ? 0.84 : 1);
        gr.g.position.x = q ? -3.1 : -3.6;
        return { items: { car: [B.position.x + X1 * sc, 0.1, 0.3 * sc] }, elephant: q ? [0.34, 2.2, 6.4, -0.4] : [1, eggs() ? 5.9 : 7.3, eggs() ? 0.2 : 0.1, -0.62], frame: { tall: q ? 5.6 : 6.2, wide: q ? 6.6 : 15, lift: q ? 2 : 2.6, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        S.bang = Math.max(0, (S.bang || 0) - f);
        if (!eggs() && A) {
          if (S.to !== void 0 && p === "push") {
            v0 += clamp2(S.to - v0, -f * 2.5, f * 2.5);
            if (Math.abs(S.to - v0) < 0.01) {
              v0 = S.to;
              S.to = void 0;
              go();
            }
          }
          const run2 = p[0] === "s" || p === "roll", roll = p === "roll" ? ROLL : 0;
          if (run2) for (let q = 0; q < 4; q++) {
            const dt = f / 4, was = [...v];
            if (roll) v = v.map((w) => Math.sign(w) * Math.max(0, Math.abs(w) - roll * dt));
            x[0] += (v[0] + was[0]) / 2 * dt;
            x[1] += (v[1] + was[1]) / 2 * dt;
            if (!hit && x[1] - x[0] <= GAP) {
              x[0] = x[1] - GAP;
              bang(0);
              if (!roll) c.refresh();
            }
            if (!roll) {
              for (const [j, s] of [[0, 1], [1, 1]]) if (s * x[j] > 4.7 && v[j] > 0) {
                v[j] = 0;
                x[j] = 4.7;
                if (j && !e) {
                  x[0] = Math.min(x[0], x[1] - GAP);
                  v[0] = 0;
                }
              }
            }
            if (j2()) {
              x[0] = Math.min(x[0], x[1] - GAP);
            }
          }
          if (p[0] === "s" && S.t > (i === 3 ? 6 : 6.4)) {
            if (i < 3) c.go("b" + (i + 1));
            else {
              c.addRun({ k: "crash", n: ["a0", "a1", "a2", "right"].reduce((s, k) => s + (S[k] || 0), 0) });
              c.win({ crash: 1, k: ["a0", "a1", "a2", "right"].reduce((s, k) => s + (S[k] || 0), 0) });
            }
          }
          if (p === "roll" && S.t > 0.5 && Math.abs(v[0]) < 1e-3 && Math.abs(v[1]) < 1e-3) {
            const m = Math.min(999, Math.abs(x[1] - stop) * 100);
            off.push(m);
            B.localToWorld(W.set(x[1], 2.4, 0.5));
            if (m < 60) {
              c.chord(true, m < 15 ? 587 : 523);
              fx.spark(W.x, W.y, W.z, m < 15 ? 90 : 40, 3, "#ffd34d");
            } else c.sound.pop(220, 0.14, 0.7);
            c.go("parked");
          }
          if (p === "parked" && S.t > 3.2) {
            if (lvl < 2) {
              lvl++;
              newPark();
              c.go("push");
            } else {
              const m = off.reduce((a, b) => a + b, 0) / 3;
              c.addRun({ k: "park", n: Math.round(m) });
              c.win({ park: 1, m: Math.round(m) });
            }
          }
          const back = p === "push" ? -Math.min(1, v0 * 0.14) + (aim ? Math.sin(t * 50) * 0.012 : 0) : 0;
          A.g.position.set(clamp2(x[0] + back, -5.3, 7.4), FY, 0);
          D.g.position.set(Math.min(x[1], 5), FY, 0);
          [A, D].forEach((q, j) => {
            const w = v[j];
            q.rider.head.rotation.x = 0;
            q.rider.head.rotation.z = -clamp2(w * 0.06, -0.25, 0.25) + (S.bang > 0 ? Math.sin(t * 45) * 0.18 * S.bang : 0);
            if (Math.abs(w) > 0.1 && Math.random() < f * 14) {
              B.localToWorld(W.set(q.g.position.x - 0.54 * q.k * (j && DEMO[i][3] && cr() ? -1 : 1), FY + 2.6 * q.k, 0));
              fx.spark(W.x, W.y, W.z, 2, 1, "#bfe6ff");
            }
          });
          arena.tick(t, run2 && !hit);
          pc.home.set(B.position.x + A.g.position.x * sc, 0.1, 0.3 * sc);
          const p1 = A.m * (p === "push" ? v0 : v[0]) * PS, p2 = D.m * v[1] * PS, Y = 4.35, sx = -1.5, sum = p1 + p2, both = Math.abs(p1) > 0.02 && Math.abs(p2) > 0.02, sh = p !== "done" && p[0] !== "b";
          if (cr()) {
            ar[0].set(sx, Y, sh ? p1 : 0);
            ar[1].set(both && p1 * p2 > 0 ? sx + p1 : p1 * p2 < 0 ? sx : sx + p1, Y - (p1 * p2 < 0 ? 0 : 0), sh ? p2 : 0);
            if (p1 * p2 < 0 && sh) {
              ar[0].set(sx, Y, p1);
              ar[1].set(sx + p1, Y - 0.42, p2);
            }
            ar[2].set(sx, Y + 0.62, sh ? sum : 0);
            la[0].position.set(-3.6, Y, 1);
            la[2].position.set(-3.6, Y + 0.62, 1);
            la[0].visible = la[2].visible = sh;
            la[0].say("Single momentum");
            la[2].say("All together");
            la[1].visible = false;
          } else {
            ar.forEach((q) => {
              q.g.visible = false;
            });
            la.forEach((l) => {
              l.visible = false;
            });
          }
          if (p === "push") {
            la[1].visible = true;
            la[1].position.set(A.g.position.x, 4.35, 0.3);
            la[1].say(`${f1(v0)} m/s`);
          }
        }
        if (eggs()) {
          const top = 0.16 + n * foam.H;
          if (p === "lay" || p === "be") {
            ey = 4.05;
            tw.open(0);
            egg.g.rotation.z = Math.sin(t * 2) * 0.05;
          }
          if (p === "fall") {
            tw.open(1);
            if (sq <= 0 && !S.land) {
              ev += (5 + h * 1.6) * f * 2.4;
              ey -= ev * f * 3;
              if (ey <= top) {
                ey = top;
                S.land = 1e-4;
                dead = force(h, n) > MAX;
                S.vis = n ? 0.72 : 0.04;
                const F = Math.min(98, force(h, n)), q = time(h, n) * 1e3;
                gr.path([[1, 0], [1, F], [1 + q, F], [1 + q, 0]], dead ? "#e2333f" : "#1f9d61", 9, false);
                c.sound.pop(dead ? 90 : 160, 0.3, 0.5);
              }
            }
            if (S.land) {
              S.land += f;
              const u = clamp2(S.land / S.vis, 0, 1);
              sq = Math.sin(Math.min(1, u * 1) * Math.PI / 2) * (n ? 0.62 : 0);
              if (dead && u > (n ? 0.35 : 0) && egg.e.visible) {
                egg.crack();
                GE.localToWorld(W.set(2.1, top + 0.3, 0.5));
                fx.splash(W.x, W.y, W.z, 26, 2.2);
                c.sound.crack?.(0.5);
              }
              ey = 0.16 + n * foam.H * (1 - sq);
              if (u >= 1 && S.land > S.vis + 0.35) {
                S.land = 0;
                if (dead) broken++;
                else {
                  extra += n - fewest(h);
                  GE.localToWorld(W.set(2.1, top + 0.8, 0.5));
                  c.chord(true, 523 + lvl * 60);
                  if (n === fewest(h)) fx.spark(W.x, W.y, W.z, 70, 3, "#ffd34d");
                }
                c.go("res");
              }
            }
            egg.g.rotation.z = 0;
          } else S.land = 0;
          if (p !== "fall") sq += (0 - sq) * damp2(4, f);
          foam.set(n, sq);
          if (p === "res" || p === "done") ey = 0.16 + n * foam.H * (1 - sq);
          egg.g.position.set(2.1, ey, 0.1);
          hl.say(`${h} m`);
          gr.tick();
        }
        stage.dim += ((eggs() ? 0.04 : 0.2) - stage.dim) * damp2(4, f);
        L0.set(eggs() ? B.position.x + 2.1 * sc : B.position.x + (x[0] + x[1]) / 2 * sc, eggs() ? ey * sc : 1.4 * sc, 0.5);
        return { look: p === "done" ? null : L0, wow: S.bang > 0 ? 0.8 : 0 };
        function j2() {
          return !e && hit;
        }
      },
      over: (r) => r.crash ? `${r.k} of 4 crashes predicted!` : r.park ? r.m < 20 ? `${r.m} cm on average. Parking king!` : `${r.m} cm from the middle on average.` : !r.broken && !r.extra ? "Three eggs, no layer too many. Perfect!" : `${r.broken} broken, ${r.extra} layers too many.`,
      after: (r) => r.crash ? [["Park the car", "park"], ["Save the egg", "egg"]] : r.park ? [["New places", "park"], ["Save the egg", "egg"]] : [["Three new eggs", "egg"], ["Park the car", "park"]],
      next: [["Park the car", "Push one with the other", "park", "park"], ["Save the egg", "30 newtons, not more", "egg", "egg"], ["Where does momentum go?", "Arrows that add up", "film"]],
      card: (r) => r.crash ? { n: r.k, unit: "/ 4", label: "crashes predicted", say: r.k === 4 ? "You see the arrows before the crash." : "Think of the white arrow. It never changes.", bars: [{ name: "The bear before", v: 660, text: "660", fill: R }, { name: "The bear after", v: 330, text: "330", fill: R }, { name: "The mouse after", v: 330, text: "330", fill: BL, main: true }], ask: ASK[0] } : r.park ? { n: r.m, unit: "cm", label: "from the middle, on average", say: r.m < 20 ? "Every fairground wants you." : "Heavy cars need more push, heavy pushers less.", bars: off.map((q, k) => ({ name: `${rounds[k][0]} kg → ${rounds[k][1]} kg`, v: Math.max(q, 2), text: `${Math.round(q)} cm`, fill: ["#ff9a3c", "#8a5cc4", "#1f9d61"][k], main: !k })), ask: ASK[1] } : { n: 3, unit: "", label: "eggs saved", say: `${r.broken} broken, ${r.extra} layers too many.`, bars: hs.map((q, k) => ({ name: `${q} m`, v: fewest(q), text: `${fewest(q)} layers`, fill: ["#8fd6f0", "#ffd98a", "#ff8fb0"][k], main: k === 2 })), ask: ASK[2] },
      stats: () => eggs() ? [[`${h} m`, "height"], [`${n}`, "layers"], [S.phase === "res" ? n ? `${f1(force(h, n))} N` : "> 100 N" : "≤ 30 N", S.phase === "res" ? "force" : "the shell takes"]] : [[`${f1(S.phase === "push" ? v0 : v[0])} m/s`, "red"], [`${f1(v[1])} m/s`, "blue"], [`${Math.round(A.m * v[0] + D.m * v[1]).toString().replace("-", "−")}`, "kg·m/s together"]],
      chartEmpty: "Every crash, every parking place and every egg lands here.",
      row: (r) => r.k === "park" ? ["Park the car", `${r.n} cm`, Math.max(5, 100 - r.n), "#8a5cc4"] : r.k === "egg" ? ["Save the egg", r.n ? `+${r.n}` : "✓", Math.max(5, 100 - r.n * 10), "#ffb01f"] : ["Crash!", `${r.n} / 4`, r.n * 25, R],
      debug: { best: () => {
        v0 = need(A.m, D.m, e, stop);
        go();
      }, layers: (q) => {
        n = q;
        c.refresh();
      }, few: () => fewest(h), drop }
    };
  }
});
export {
  bump_lab_default as default
};
