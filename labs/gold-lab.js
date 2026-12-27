// app/labs/gold-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, store } from "../core/util.js";
import { liquid, column, makeReagentBottle, makeHotPlate, makeIceBath, makeGoggles } from "../core/kit.js";
import { createHands } from "../core/hands.js";

// app/core/gold.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, vessel, glass, INK, CREAM } from "../core/kit.js";
import { onLang } from "../core/i18n.js";
var BIG = vessel({ name: "Flask", top: 3.6, out: [[0, 0.1], [1.2, 0.1, 0.14]], inn: [[1.08, 0.2], [1.15, 0.38], [1.1, 0.64], [0.46, 2.6], [0.38, 2.84], [0.38, 3.42], [0.46, 3.6]] });
var TOTAL = 0.28;
var CLEARS = 81;
var melts = (T0) => 0.0756 * Math.exp(0.02144 * (T0 - 20));
var wood = () => paint("#b9814c", { roughness: 0.5, clearcoat: 0.2 });
function makeBigFlask() {
  const g = BIG.model(), m = glass().userData.lite;
  m.userData.full = null;
  g.traverse((o) => {
    if (o.isMesh) {
      o.material = m;
      o.renderOrder = 4;
    }
  });
  return g;
}
function makeCork() {
  const g = new T.Group();
  mesh(turned([[0, 0.01], [1.45, 0.01, 0.04], [1.47, 0.2, 0.05], [0, 0.2]], 64), new T.MeshStandardMaterial({ roughness: 1, map: print(256, 256, (q, w, h) => {
    q.fillStyle = "#c99a63";
    q.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      q.fillStyle = ["#a87642", "#ddb684", "#8f6235"][i % 3] + "88";
      q.fillRect(i * 97 % w, i * 53 % h, 2 + i % 5, 2 + i % 3);
    }
  }) }), 0, 0, 0, g);
  g.userData = { top: 0.2 };
  return g;
}
function createFlakes(parent, max = 520) {
  const geo = new T.CylinderGeometry(1, 1, 0.07, 6), m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: "#ffffff" }), max), F = Array.from({ length: max }, () => ({ x: 0, y: 1, z: 0, a: 0, b: 0, s: 0, u: 0 })), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), P = V(), S = V(), base = new T.Color("#f0a800"), hi = new T.Color("#ffdc6a"), c = new T.Color();
  m.frustumCulled = false;
  m.castShadow = false;
  for (let i = 0; i < max; i++) m.setColorAt(i, c.set("#fff"));
  parent.add(m);
  m.visible = false;
  let n = 0, grow = 0, E = 0, size = 0.1;
  const H = V(-0.38, 0.5, 0.78).normalize();
  return {
    mesh: m,
    get n() {
      return n;
    },
    get energy() {
      return E;
    },
    set grow(v) {
      grow = v;
    },
    get grow() {
      return grow;
    },
    seed(kind, top) {
      const slow = kind === "slow";
      n = slow ? 230 : max;
      size = slow ? 0.145 : 0.05;
      grow = 0;
      F.forEach((f, i) => {
        const y = mix(0.3, top, Math.random() ** 0.8), r = Math.sqrt(Math.random()) * (BIG.rIn(y) - 0.1), a = Math.random() * 6.283;
        Object.assign(f, { x: Math.cos(a) * r, z: Math.sin(a) * r, y, a: Math.random() * 6.28, b: Math.random() * 6.28, wa: (Math.random() - 0.5) * 3.4, wb: (Math.random() - 0.5) * 2.2, s: 0.55 + Math.random() * 0.75, u: i / max * (slow ? 0.82 : 0.3), k: Math.random() });
      });
      m.visible = true;
    },
    clear() {
      n = 0;
      grow = 0;
      m.visible = false;
    },
    stir(k) {
      E = Math.min(1.3, E + k);
    },
    tick(dt, t, top, dark) {
      if (!n || grow <= 2e-3) {
        m.visible = false;
        return;
      }
      m.visible = true;
      m.count = n;
      E *= Math.exp(-dt * 0.42);
      const D = calm ? 0.35 : 1;
      for (let i = 0; i < n; i++) {
        const f = F[i], g = clamp((grow - f.u) / (1 - f.u), 0, 1), s = size * f.s * Math.cbrt(g), floor = 0.24 + f.k * 0.1 * (n > 300 ? 1.5 : 1.1), rest = f.y <= floor + 4e-3 && E < 0.16;
        if (!rest) {
          const w = E * 3.4 * D, r = Math.hypot(f.x, f.z) || 1e-3, vx = -f.z * w + Math.sin(t * 0.7 + i) * 0.1 * D, vz = f.x * w + Math.cos(t * 0.6 + i * 1.7) * 0.1 * D;
          f.x += vx * dt;
          f.z += vz * dt;
          f.y += (-(0.07 + s * 1.5) + E * 2.1 * (0.35 + 0.9 * Math.sin(i * 2.4 + t * 1.3) * (1 - r)) + (E > 0.16 && f.y < floor + 0.1 ? E * 1.6 : 0)) * dt * (calm ? 0.6 : 1);
          f.a += f.wa * dt * (1 + E * 2) * D;
          f.b += f.wb * dt * D;
          f.y = clamp(f.y, floor, top - s);
          const R = Math.max(0.1, BIG.rIn(f.y) - s - 0.03), k = Math.hypot(f.x, f.z);
          if (k > R) {
            f.x *= R / k;
            f.z *= R / k;
          }
        } else {
          f.a += (Math.round(f.a / Math.PI) * Math.PI + (f.k - 0.5) * 0.7 - f.a) * damp(4, dt);
        }
        const sa = Math.sin(f.a), nx = sa * Math.sin(f.b), ny = Math.cos(f.a), nz = sa * Math.cos(f.b), d = Math.abs(nx * H.x + ny * H.y + nz * H.z), sp = d ** 22;
        e.set(f.a, f.b, 0, "YXZ");
        M.compose(P.set(f.x, f.y, f.z), q.setFromEuler(e), S.set(s, s, s));
        m.setMatrixAt(i, M);
        c.copy(base).multiplyScalar((dark ? 0.42 : 0.62) + 0.42 * d).lerp(hi, sp * 0.8).multiplyScalar(1 + sp * (dark ? 2.4 : 1.1));
        m.setColorAt(i, c);
      }
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor.needsUpdate = true;
    }
  };
}
function makeLensBoard() {
  const W = 3.7, H = 4.5, g = new T.Group(), c = document.createElement("canvas");
  c.width = 740;
  c.height = 900;
  const q = c.getContext("2d"), t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  mesh(box(W + 0.16, H + 0.16, 0.16, 0.08), wood(), 0, 0, -0.1, g);
  const f = mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 0, 0, g);
  f.castShadow = f.receiveShadow = false;
  const legs = [-1.2, 1.2].map((x) => mesh(new T.CylinderGeometry(0.09, 0.09, 1, 18), wood(), x, 0, -0.2, g));
  let last = null, now = null;
  onLang(() => {
    last = null;
    if (now) g.userData.show(...now);
  });
  const hex = (x, y, r, a) => {
    const s = q.createLinearGradient(x - r, y - r, x + r, y + r);
    s.addColorStop(0, "#fff3b8");
    s.addColorStop(0.45, "#ffc21f");
    s.addColorStop(1, "#c98200");
    q.fillStyle = s;
    q.beginPath();
    for (let i = 0; i < 6; i++) q.lineTo(x + Math.cos(a + i * 1.0472) * r, y + Math.sin(a + i * 1.0472) * r);
    q.closePath();
    q.fill();
    if (r > 14) {
      q.strokeStyle = "#8a5a00";
      q.lineWidth = 3;
      q.stroke();
    }
  }, rnd = (i) => {
    const v = Math.sin(i * 91.7) * 43758.5;
    return v - Math.floor(v);
  };
  const big = [[0, 0, 92], [-150, -80, 66], [128, -120, 74], [150, 74, 70], [-104, 128, 80], [40, 168, 50], [-30, -178, 50], [-190, 60, 40]];
  g.userData = { mouth: H / 2, W, H, legs(h) {
    for (const l of legs) {
      l.visible = h > 0;
      l.scale.y = h || 1;
      l.position.y = -h / 2;
    }
  }, show(kind, k, T0, text) {
    const id = [kind, Math.round(k * 16), Math.round(T0), text].join();
    if (id === last) return;
    last = id;
    now = [kind, k, T0, text];
    q.fillStyle = "#16232b";
    q.fillRect(0, 0, 740, 900);
    q.textBaseline = "middle";
    q.textAlign = "left";
    write(q, "Under the lens", 36, 60, 56, "#d5e6ee", 520);
    const X = 280, Y = 390, R = 246;
    q.save();
    q.beginPath();
    q.arc(X, Y, R, 0, 7);
    q.fillStyle = kind === "dust" ? "#fbe48a" : "#e9f4f6";
    q.fill();
    q.clip();
    if (kind === "dust") for (let i = 0; i < 700 * k; i++) {
      q.fillStyle = ["#f0b400", "#d99a00", "#ffd23a"][i % 3];
      q.beginPath();
      q.arc(X + (rnd(i) - 0.5) * 2 * R, Y + (rnd(i + 999) - 0.5) * 2 * R, 4 + rnd(i + 5) * 5, 0, 7);
      q.fill();
    }
    if (kind === "slow") big.forEach(([x, y, r], i) => {
      const s = r * Math.cbrt(clamp((k - i * 0.05) / (1 - i * 0.05), 0, 1));
      if (s > 2) hex(X + x, Y + y, s, i * 0.7);
    });
    if (kind === "fast") for (let i = 0; i < 230; i++) {
      const s = (8 + rnd(i + 7) * 7) * Math.cbrt(k);
      hex(X + (rnd(i) - 0.5) * 2 * R, Y + (rnd(i + 999) - 0.5) * 2 * R, s, rnd(i) * 3);
    }
    q.restore();
    q.strokeStyle = "#c9d6dc";
    q.lineWidth = 16;
    q.beginPath();
    q.arc(X, Y, R + 4, 0, 7);
    q.stroke();
    q.fillStyle = CREAM;
    q.beginPath();
    q.roundRect(36, 706, 668, 158, 34);
    q.fill();
    q.textAlign = "center";
    write(q, text, 370, 788, 64, INK, 630);
    const y0 = 620, y1 = 170, py = (v) => mix(y0, y1, clamp(v / 100, 0, 1));
    q.fillStyle = "#e3e7e8";
    q.beginPath();
    q.roundRect(592, y1 - 26, 44, y0 - y1 + 56, 22);
    q.fill();
    q.beginPath();
    q.arc(614, y0 + 26, 40, 0, 7);
    q.fill();
    q.fillStyle = "#e0342b";
    q.beginPath();
    q.arc(614, y0 + 26, 29, 0, 7);
    q.fill();
    q.fillRect(602, py(T0), 24, y0 + 26 - py(T0));
    q.textAlign = "left";
    for (const n of [0, 50, 100]) {
      q.fillStyle = "#d5e6ee";
      q.fillRect(644, py(n) - 3, 16, 6);
      write(q, n + "", 666, py(n) + 2, 38, "#d5e6ee", 72);
    }
    t.needsUpdate = true;
  } };
  g.userData.show("none", 0, 20, "Clear water");
  return g;
}
function createGoldFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 160);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 1.05;
  s.add(stage.makeSky([0.18, 0.32, 0.5], 5));
  const d = new T.DirectionalLight("#ffe9c8", 2.8);
  d.position.set(-5, 8, 7);
  s.add(d);
  const world = new T.Group();
  s.add(world);
  const NP = 19, NI = 38, NO = 16, f = (i, k) => {
    const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5;
    return v - Math.floor(v);
  };
  const ball = (r, c) => mesh(new T.SphereGeometry(r, 30, 22), paint(c, { roughness: 0.28, clearcoat: 0.8 }), 0, 0, 0, world), Pb = Array.from({ length: NP }, () => ball(0.36, "#8c99a3")), I = Array.from({ length: NI }, () => ball(0.27, "#9b4fd0")), O = Array.from({ length: NO }, (_, i) => ball(0.17, i % 2 ? "#e8efef" : "#7cc7a0")), all = [...Pb, ...I, ...O];
  const hexes = [], L = 0.78;
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a + b) <= 2) hexes.push([(a + b / 2) * L, b * L * 0.866, 0]);
  const iod = (h) => [[h[0] + L / 2, h[1] + L * 0.289, 0.3], [h[0] + L / 2, h[1] - L * 0.289, -0.3]];
  const free = (k, w, h) => all.map((_, i) => [(f(i, k) - 0.5) * w, (f(i, k + 1) - 0.5) * h, (f(i, k + 2) - 0.5) * 2.6]), group = (cs, spin) => {
    const o = [];
    for (let i = 0; i < NP; i++) {
      const [cx, cy, a] = cs(i);
      o.push([cx, cy, 0, a]);
    }
    return o;
  };
  const sides = free(1, 9, 5.4).map((p, i) => {
    const left = i >= NP && i < NP + NI || i >= NP + NI && i % 2 === 0;
    return [(left ? -1 : 1) * (1.1 + Math.abs(p[0]) * 0.8), p[1], p[2]];
  });
  const build = (place, tight) => {
    const o = [];
    for (let i = 0; i < NP; i++) o.push(place(i));
    for (let i = 0; i < NP; i++) {
      const p = o[i], a = f(i, 31) * 6.28;
      if (tight) {
        const h = tight(i);
        o[NP + i * 2] = h[0];
        o[NP + i * 2 + 1] = h[1];
      } else for (const q of [0, 1]) o[NP + i * 2 + q] = [p[0] + Math.cos(a + q * Math.PI) * 0.5, p[1] + Math.sin(a + q * Math.PI) * 0.5, p[2] + 0.05];
    }
    const w = free(5, 10.5, 6);
    for (let i = NP + NI; i < all.length; i++) {
      const p = w[i], k = Math.max(1, 2.7 / Math.max(0.4, Math.hypot(p[0], p[1])));
      o[i] = [p[0] * (tight ? k : 1), p[1] * (tight ? Math.min(k, 1.3) : 1), -1];
    }
    return o;
  };
  const pairs = build((i) => [(f(i, 11) - 0.5) * 9.4, (f(i, 12) - 0.5) * 5.4, (f(i, 13) - 0.5) * 1.4]), C = [[-3.4, 1.3], [-0.4, -1.6], [2.9, 1.2], [3.6, -1.5], [-3, -1.5], [0.2, 1.5]], clump = build((i) => {
    const c = C[i % 6];
    return [c[0] + (f(i, 21) - 0.5) * 1.5, c[1] + (f(i, 22) - 0.5) * 1.3, (f(i, 23) - 0.5) * 0.9];
  }), hot = free(8, 10.4, 6), G = 0.98, plate = build((i) => hexes[i].map((v) => v * G), (i) => iod(hexes[i]).map((p) => p.map((v) => v * G)));
  const T3 = [[0, 0], [L, 0], [L / 2, L * 0.866]], tiny = build((i) => {
    const c = [[-3.9, 1.5], [-1.4, 1.9], [1.3, 1.6], [3.8, 1.7], [-2.7, -1.3], [0.3, -1.2], [3.2, -1.4]][i / 3 | 0], q = T3[i % 3];
    return [c[0] + q[0], c[1] + q[1], 0];
  }, (i) => {
    const c = [[-3.9, 1.5], [-1.4, 1.9], [1.3, 1.6], [3.8, 1.7], [-2.7, -1.3], [0.3, -1.2], [3.2, -1.4]][i / 3 | 0], q = T3[i % 3];
    return iod([c[0] + q[0], c[1] + q[1]]);
  });
  const keys = [[0, sides, 0.5], [film2.at[0], sides, 0.5], [film2.at[0] + 2.6, pairs, 0.3], [film2.at[1], pairs, 0.3], [film2.at[1] + 2.4, clump, 0.1], [film2.at[2], clump, 0.1], [film2.at[2] + 2.4, hot, 1.15], [film2.at[3], hot, 1.1], [film2.at[3] + 4.4, plate, 0.03], [film2.at[4], plate, 0.03], [film2.at[4] + 1.5, hot, 1], [film2.at[4] + 3.6, tiny, 0.05], [99, tiny, 0.05]];
  let mt = 0;
  return {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    camera: cam,
    tip: "Press a ball to see its name.",
    things() {
      return [...Pb.map((m) => ({ mesh: m, name: "Lead" })), ...I.map((m) => ({ mesh: m, name: "Iodide" })), ...O.map((m, i) => ({ mesh: m, name: i % 2 ? "Nitrate" : "Potassium" }))];
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt;
      let i = 0;
      while (i < keys.length - 2 && mt >= keys[i + 1][0]) i++;
      const [t0, A, wa] = keys[i], [t1, B, wb] = keys[i + 1], k = clamp((mt - t0) / (t1 - t0), 0, 1), D = calm ? 0.2 : 1;
      all.forEach((m, j) => {
        const lag = A === B ? 1 : ease(clamp(k * 1.5 - f(j < NP ? j : j < NP + NI ? j - NP >> 1 : j, 40) * 0.5, 0, 1)), w = mix(wa, wb, lag) * D, a = A[j], b = B[j];
        m.position.set(mix(a[0], b[0], lag) + Math.sin(t * 1.3 + j * 2.1) * w * 0.5, mix(a[1], b[1], lag) + Math.cos(t * 1.1 + j * 1.3) * w * 0.5, mix(a[2], b[2], lag) + Math.sin(t + j) * w * 0.3);
      });
      const n = stage.narrow;
      world.scale.setScalar(n ? 0.74 : 0.86);
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const r = 3.7 / Math.tan(0.262) * Math.max(1, 1.45 / cam.aspect), th = stage.view.th;
      cam.position.set(Math.sin(th) * r, 0, Math.cos(th) * r);
      cam.lookAt(0, 0, 0);
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/gold-lab.js
import { flecks, puffs } from "../core/fx.js";
import { sound } from "../core/sound.js";
var film = { create: createGoldFilm, at: [4.5, 9.5, 14, 19, 26], end: 32, captions: [[0, "Two clear liquids. In one swims iodide, in the other lead. You cannot see them."], [4.5, "When they meet, each lead grabs two iodides. Together they are lead iodide, and it is yellow."], [9.5, "Cold water cannot carry it. So it clumps into yellow powder everywhere at once."], [14, "Hot water moves faster and pulls the pieces apart again. The water is clear."], [19, "Cooling slowly, only a few crystals begin. They have time to grow large, flat and six-sided."], [26, "Cooling fast, many crystals begin at the same moment. So each one stays tiny."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>Hot water can hold more of a dissolved substance than cold water, so when it cools the extra comes out as crystals, and slow cooling makes them big.</p></div>
<div><h3>How the round works</h3><p>Pour both clear liquids into the big flask: a bright yellow cloud appears. Heat the flask on the hot plate until the yellow is gone. Then let it cool on the cork mat and watch the golden rain. Heat the same flask again and cool it in ice water to compare. The class finds <b>four things</b>: the yellow cloud, the vanishing, the golden rain and the fine glitter. The board shows what a lens would see.</p></div>
<div><h3>For the best show</h3><p>Close the blinds when the flakes fall, and swirl the flask to make them rise and glitter again, like a snow globe.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Too early.</b> Take the flask off the hot plate before it is quite clear. What comes back?</li><li><b>Change of mind.</b> Start on the cork mat and move to the ice water after a few seconds. Which size wins?</li><li><b>Again and again.</b> Heat the same flask five times. Does it wear out?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Two clear liquids turned yellow. How do you know that something new was made?</li><li>Where was the yellow when the hot water was clear? How could you prove it was still there?</li><li>Why do slow crystals grow bigger? Think of a few builders with time, or many builders in a hurry.</li><li>Where else do crystals grow slowly? Think of snow, salt and caves.</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p><b>Lead salts are poisonous</b> and harm the environment, so this is a demonstration for a trained teacher only, not a pupil experiment. It needs gloves, goggles, a well-aired room and very small amounts, and nothing goes down the sink: all of it is collected as hazardous waste. The hot flask is close to boiling. On the screen everybody can do it safely.</p></div>
<div><h3>Where it fits</h3><p>Middle school: signs of a chemical reaction (NGSS MS-PS1-2), and particles and heat (MS-PS1-4). High school: precipitation and solubility. The Royal Society of Chemistry has the <a href="https://edu.rsc.org/exhibition-chemistry/golden-rain/2000048.article">golden rain demonstration</a> with amounts and hazards, and <a href="https://www.compoundchem.com/2015/04/23/golden-rain/">Compound Interest</a> explains it on one page.</p></div>
<div><h3>What is real and what is simplified</h3><p>How much dissolves at each temperature follows measured values: about six times more at 100 °C than at 20 °C. With our amounts everything is dissolved above 81 °C. Heating and cooling are sped up a lot: slow cooling takes half an hour or more in real life. The flakes are drawn much bigger than real ones, which are a few millimetres at most.</p></div>`;
var CLEARCOL = new T2.Color("#e8f4f6");
var YELLOW = new T2.Color("#f6c412");
var START = 72;
var K = 1.2;
var gold_lab_default = {
  id: "gold",
  title: "Golden rain",
  blurb: "Two clear liquids turn yellow, and then it rains gold.",
  topic: "Dissolving and crystals",
  thumb: "assets/gold.jpg",
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { at: "mat", ki: false, pb: false, vol: 0, T: 21, dust: 0, solid: 0, mode: "", bet: null, joy: 0, dark: false, bloom: 0, told: "", was: null, half: 0, mixed: 0 }, stars = /* @__PURE__ */ new Set();
    let cleared = null, runs = store.get("gold", {});
    if (!runs || typeof runs !== "object" || Array.isArray(runs)) runs = {};
    let FULL = 0;
    for (let L = 0; L < BIG.cap; L += 0.02) if (BIG.level(L) < 2.35) FULL = L;
    const PART = FULL / 2;
    const body = new T2.Group(), plate = makeHotPlate(), bath = makeIceBath(), cork = makeCork(), board = makeLensBoard(), star = flecks(group, 110), steam = puffs(group, stage, { count: 60 });
    plate.scale.setScalar(1.22 * K);
    bath.scale.setScalar(1.36 * K);
    cork.scale.setScalar(K);
    body.scale.setScalar(K);
    group.add(plate, bath, cork, board);
    const wet = liquid("#e8f4f6", 0.03), liq = column(wet, () => BIG, body);
    body.add(makeBigFlask());
    const whole = new T2.Group();
    whole.add(body);
    whole.userData = { mouth: 3.6 * K, hit: [1.15 * K, 3.6 * K] };
    const flakes = createFlakes(body);
    liq.renderOrder = 1;
    const spots = { mat: [0, 0.2, 0], plate: [0, 0, 0], bath: [0, 0, 0] }, spot = (id, label, ring = 1.2) => ({ place: true, z: 0, x: 0, top: 0.6, arrow: 1.3, r: 1.7, ring, bottom: () => 0.4, id, label }), tM = spot("mat", "the cork mat: cools slowly"), tP = spot("plate", "the hot plate"), tB = spot("bath", "the ice water: cools fast"), mouth = { x: 0, z: 0, top: 4, r: 1.3, ring: 0.6, bottom: () => flask.pos.y + BIG.level(Math.max(0.05, S.vol)) * K, label: "the flask" };
    const both = () => S.ki && S.pb, gone = () => S.dust < 4e-3 && S.solid < 4e-3, hot = () => S.at === "plate", clear = () => both() && S.mixed >= 1 && gone(), grown = () => clamp2(S.solid / (TOTAL - melts(21)), 0, 1);
    const hands = createHands({ stage, elephant, group, rules: {
      depth: 0.4,
      reach: 6,
      say: (s) => ui.note(s, 5),
      can: (i) => i.key === "goggles" || !hands.busy,
      targets: (i) => i.key === "flask" ? [tM, tP, tB].filter((t) => t.id !== S.at) : i.kind === "pour" ? [mouth] : [],
      refuse(i, t) {
        if (!elephant.goggles) return "Goggles first! One of these liquids is poisonous.";
        if (i.key === "flask") {
          if (!both()) return "Pour both liquids in first.";
          if (S.mixed < 1) return "Wait a moment, it is still mixing.";
          if (t === tM && !hot()) return S.at === "bath" ? "It is cold already. Heat it first." : "";
          if (t === tB && !hot()) return S.T > 40 ? "" : "It is cold already. Heat it first.";
          return "";
        }
        if (S[i.key]) return "This one is already in the flask.";
        if (S.at !== "mat") return true;
        return "";
      },
      onDrop(i, t) {
        const from = S.at;
        S.at = t.id;
        flask.home.set(...spots[t.id]);
        sound.pop(210, 0.12, 0.8);
        flakes.stir(0.5);
        S.told = "";
        if (t === tP) ui.note(stars.has("clear") ? "Heating it up again…" : "Now it gets hot. Watch the yellow!", 5);
        else if (from === "plate" && !clear()) ui.note("Not everything was dissolved yet. Now only powder comes back.", 7);
        else ui.note(t === tM ? "It cools slowly now. Watch closely…" : "Quick cooling! Watch closely…", 6);
        refresh();
      },
      flow(i, t, dt) {
        i.time += dt;
        const v = Math.min(PART * dt / 1.5, PART - S.half);
        S.half += v;
        S.vol += v;
        if (S.pb && i.key === "ki" || S.ki && i.key === "pb") {
          if (!S.bloom) {
            S.bloom = 1;
            wet.bloom("#f6c412");
            sound.pop(660, 0.1, 1.5);
          }
        }
        if (S.half >= PART - 1e-4) {
          S.half = 0;
          S[i.key] = true;
          if (!both()) ui.note("Clear as water. What happens when the other one goes in?", 8);
          refresh();
          return true;
        }
        return false;
      },
      onGoggles() {
        sound.pop(640, 0.1);
        refresh();
      },
      next(more) {
        if (!elephant.goggles) return { key: "goggles", to: mouth };
        if (!S.ki) return { key: "ki", to: mouth };
        if (!S.pb) return S.bet !== null || more || hands.idle > 8 ? { key: "pb", to: mouth } : null;
        if (S.mixed < 1 || stars.size === 4) return null;
        if (hot()) {
          if (!clear() || S.T < CLEARS + 2) return null;
          const t = !stars.has("rain") ? tM : tB;
          return S.bet !== null || more || stars.has("rain") || stars.has("fast") || hands.idle > 8 ? { key: "flask", to: t } : null;
        }
        if (!stars.has("clear") || S.mode && grown() > 0.8 && S.T < 36) return { key: "flask", to: tP };
        return S.dust > 0.01 && S.T < 60 ? { key: "flask", to: tP } : null;
      }
    } }), items = hands.items;
    hands.add("goggles", makeGoggles(), { kind: "goggles", name: "Safety goggles" }).hit.scale.z = 0.5;
    hands.add("ki", makeReagentBottle({ big: "KI", small: "IODIDE", color: "#7a3fc0", tint: "#f1f8fa" }), { kind: "pour", name: "Potassium iodide", tilt: 1.8, stream: { r: 0.07, color: "#e6f3f7", dense: 0.1 } });
    hands.add("pb", makeReagentBottle({ big: "Pb", small: "LEAD", color: "#c8501e", tint: "#f1f8fa", turn: -0.2 }), { kind: "pour", name: "Lead nitrate", tilt: 1.8, stream: { r: 0.07, color: "#e6f3f7", dense: 0.1 } });
    const flask = hands.add("flask", whole, { kind: "place", name: "Big flask", out: 1 });
    const count = (k) => {
      runs = { ...runs, [k]: (+runs[k] || 0) + 1 };
      cleared = null;
      store.set("gold", runs);
    }, guess = (right) => {
      const b = S.bet;
      S.bet = null;
      if (b === null) return "";
      count("bets");
      if (b === right) count("right");
      return b === right ? "You guessed it! " : "Surprise! ";
    };
    const win = (k) => {
      count(k);
      if (stars.has(k)) return;
      stars.add(k);
      S.joy = 2.4;
      [0, 4, 7, 12].forEach((n, i) => setTimeout(() => sound.note(523 * 2 ** (n / 12), 0.12, 0.9), i * 110));
      star.tick(0.05, 420, 4, ["#ffc93d", "#ff6b4a", "#4fd8ff", "#ffffff"], flask.pos.x, 4.2, 1);
      if (stars.size === 4) {
        S.joy = 4;
        star.tick(0.05, 900, 6, ["#ffc93d", "#ffe07a", "#ffb000", "#ffffff"], 0, 4.6, 1);
      }
    };
    function fresh() {
      stars.clear();
      Object.assign(S, { at: "mat", ki: false, pb: false, vol: 0, half: 0, T: 21, dust: 0, solid: 0, mode: "", bet: null, bloom: 0, told: "", mixed: 0, dark: false });
      flakes.clear();
      steam.clear();
      wet.uniforms.swirl.value = 0;
      wet.color.copy(CLEARCOL);
      wet.uniforms.next.value.copy(CLEARCOL);
      flask.home.set(...spots.mat);
      ui.note("");
      refresh();
    }
    const swirl = () => {
      flakes.stir(1.1);
      S.spin = 1;
      sound.pop(320, 0.08, 1.8);
      [0, 90, 180, 270].forEach((d, i) => setTimeout(() => sound.note([1047, 1319, 1568, 2093][i], 0.03, 0.8), d));
    };
    const wager = (k) => () => {
      S.bet = k;
      sound.pop(520, 0.08, 1.3);
      ui.note(S.ask === "colour" ? "Good. Now pour in the second liquid!" : "Good. Now put the flask on the cork mat!", 5);
      refresh();
    }, asking = () => S.bet !== null || hands.held || hands.busy ? "" : S.ki !== S.pb && !stars.has("cloud") ? "colour" : hot() && clear() && S.T > CLEARS + 1 && !stars.has("rain") && !stars.has("fast") ? "cool" : "";
    const lab = {
      hands,
      state: S,
      keys: ["goggles", "ki", "pb", "flask"],
      extraKeys: [],
      keyName: (i) => ({ goggles: "Put on the goggles", ki: "Pour in the potassium iodide", pb: "Pour in the lead nitrate", flask: "Move the flask" })[i.key],
      layout(n) {
        const L = n ? { e: [2.7, -4.4, -0.3], x: [-3.3, 0, 3.4], z: 0, b: [-1.9, -3.4, 7.7, 1.05], gog: [-3.7, 5.6], ki: [0.2, 5], pb: [1.8, 5.2] } : { e: [-6.5, -2.9, 0.34], x: [-2.9, 0.75, 4.7], z: 0, b: [8.1, -2.9, 4.4, 1.2], gog: [-5.2, 4], ki: [-0.6, 4.1], pb: [1, 4.2] };
        elephant.place(...L.e);
        elephant.brush.visible = false;
        [[cork, tM, "mat", 0.2 * K], [plate, tP, "plate", plate.userData.top * 1.22 * K - 0.08], [bath, tB, "bath", bath.userData.floor * 1.36 * K - 0.06]].forEach(([g, t, id, y], i) => {
          g.position.set(L.x[i], 0, L.z);
          const z = id === "plate" ? L.z - 0.18 * 1.22 * K : L.z;
          spots[id] = [L.x[i], y, z];
          t.x = L.x[i];
          t.z = z;
          t.top = y + 0.3;
        });
        board.position.set(L.b[0], L.b[2], L.b[1]);
        board.scale.setScalar(L.b[3]);
        board.userData.legs(L.b[2] / L.b[3]);
        board.rotation.y = n ? 0 : -0.16;
        hands.layout({ goggles: L.gog, ki: L.ki, pb: L.pb });
        flask.home.set(...spots[S.at]);
        flask.pos.copy(flask.home);
        paint2();
      },
      leave() {
        elephant.brush.visible = true;
        sound.hiss(0, 900);
      },
      debug: { S, stars, items, flakes, swirl, spots, wet, clear, grown },
      frame: (n) => ({ tall: n ? 9.2 : 6.6, wide: n ? 10.4 : 16, lift: n ? 3.9 : 2.7, z: n ? 1 : 0.3, pitch: n ? 0.14 : 0.05 }),
      tick(dt, t) {
        const f = Math.min(dt, 0.05);
        S.joy = Math.max(0, S.joy - dt);
        S.spin = Math.max(0, (S.spin || 0) - dt * 0.9);
        star.tick(dt);
        stage.dim = S.dark ? 0.82 : 0;
        const carried = hands.held === flask || hands.busy === flask, on = !carried;
        if (both()) {
          if (S.mixed < 1) {
            S.mixed = Math.min(1, S.mixed + f / 2.6);
            S.dust = ease2(S.mixed) * (TOTAL - melts(21));
            if (S.mixed >= 1) {
              S.dust = TOTAL - melts(S.T);
              const g = guess(1);
              win("cloud");
              ui.note(g + "Two clear liquids made something new: lead iodide. It is bright yellow.", 8);
              refresh();
            }
          }
        }
        if (on) {
          const [to, tau] = hot() ? [96, 6] : S.at === "bath" ? [3, 3.6] : [21, 11];
          S.T += (to - S.T) * damp2(1 / tau, f);
        }
        plate.userData.glow(mix2(plate.g0 || 0, hot() && on ? 1 : 0, 1));
        steam.tick(f, both() && S.T > 70 ? (S.T - 66) * 0.5 : 0, flask.pos.x, flask.pos.y + 3.6 * K, flask.pos.z, 0.22);
        if (S.mixed >= 1) {
          const cap = Math.max(0, TOTAL - melts(S.T));
          if (S.dust > 0) {
            S.dust = S.mode ? Math.min(S.dust, cap) : cap < S.dust || !hot() ? cap : S.dust;
            if (S.dust < 4e-3) S.dust = 0;
          } else if (!S.mode && !hot() && S.T < START) {
            S.mode = S.at === "bath" ? "fast" : "slow";
            flakes.seed(S.mode, surface() - 0.1);
            S.shown = false;
            S.solid = 1e-4;
            sound.note(1568, 0.05, 1.2);
          }
          if (S.mode) {
            S.solid += (cap - S.solid) * damp2(cap < S.solid ? 6 : S.mode === "slow" ? 0.75 : 2.6, f);
            if (hot() && cap <= 0 && S.solid < 4e-3) {
              S.solid = 0;
              S.mode = "";
              flakes.clear();
            }
          }
          if (hot() && clear() && S.told !== "clear" && S.T > CLEARS) {
            S.told = "clear";
            const first = !stars.has("clear");
            win("clear");
            ui.note(first ? "The yellow is gone! It is still there, dissolved in the hot water." : "All clear again. How will you cool it this time?", 8);
            refresh();
          }
          if (S.mode && !hot() && !S.shown && grown() > (S.mode === "slow" ? 0.5 : 0.62)) {
            S.shown = true;
            const g = guess(2), k = S.mode === "slow" ? "rain" : "fast";
            win(k);
            ui.note(g + (k === "rain" ? "Golden rain! The crystals had time to grow big." : "Golden glitter! So many crystals at once that each one stays tiny."), 9);
            refresh();
          }
        }
        items.ki.g.visible = items.pb.g.visible = !both() || S.mixed < 0.2;
        if (S.mode && !hot() && on && S.T > 26 && flakes.energy < 0.24) flakes.stir(f * 0.4);
        flakes.grow = grown();
        const sway = S.spin ? Math.sin(t * 13) * 0.05 * S.spin : 0;
        if (S.last !== void 0 && carried) flakes.stir(Math.min(0.5, Math.abs(flask.pos.x - S.last) * 0.5));
        S.last = flask.pos.x;
        const m0 = S.phase;
        S.phase = [S.mode, hot(), S.dust > 0, Math.round(S.T / 3)].join();
        if (m0 !== S.phase) refresh();
        hands.tick(dt, t);
        mouth.x = flask.pos.x;
        mouth.z = flask.pos.z;
        mouth.top = flask.pos.y + 3.6 * K;
        flask.g.rotation.z += sway;
        paint2();
        flakes.tick(f, t, surface(), S.dark);
        wet.tick(f, 0.4);
        board.userData.show(S.dust > 0.01 || S.mixed < 1 && S.mixed > 0.3 ? "dust" : S.mode ? S.mode : "none", S.dust > 0.01 || S.mixed < 1 ? clamp2(S.dust / (TOTAL - melts(21)), 0.1, 1) : grown(), S.T, S.dust > 0.01 || S.mixed < 1 && S.mixed > 0.3 ? "Yellow powder" : S.mode === "slow" ? "Big flakes" : S.mode === "fast" ? "Tiny flakes" : "Clear water");
        const act = hands.held || hands.busy;
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : S.mode ? 0.4 : 0, look: act?.pos || (both() ? V2(flask.pos.x, 2, 1) : stage.camera.position), quiet: S.mixed > 0 && S.mixed < 1 };
      },
      done: () => stars.size === 4 && "You found all four! Heat it again for more golden rain.",
      hint() {
        if (!elephant.goggles) return "Safety first! Put the goggles on the elephant.";
        if (!S.ki && !S.pb) return "Pour one of the clear liquids into the flask.";
        if (!both()) return S.bet === null && !stars.has("cloud") ? "Two clear liquids. What colour will they make?" : "Pour in the other liquid.";
        if (S.mixed < 1) return "Look what is happening in the flask…";
        if (hot()) return clear() && S.T > CLEARS ? stars.has("rain") ? stars.has("fast") ? "All clear. Cool it slowly or fast, as you like." : "All clear. Now cool it in the ice water." : S.bet === null && !stars.has("fast") ? "What will come back when it cools slowly?" : "All clear. Now let it cool on the cork mat." : "It is getting hot. Wait until all the yellow is gone.";
        if (stars.size === 4) return "You found all four! Heat it again for more golden rain.";
        if (S.mode) return grown() < 0.5 ? "It is cooling. Watch closely…" : !stars.has("fast") ? "Heat it again, then cool it in the ice water. What will change?" : !stars.has("rain") ? "Heat it again, then let it cool slowly on the cork mat." : "Heat it again and compare.";
        if (S.T > 60 && !S.dust) return "It is cooling. Watch closely…";
        return "Put the flask on the hot plate.";
      },
      step: () => stars.has("rain") || stars.has("fast") ? null : [!elephant.goggles ? 1 : !S.ki && !S.pb ? 2 : !both() ? 3 : hot() && clear() || S.mode || S.T > 60 && !hot() ? 5 : 4, 5],
      restart: () => (S.ki || S.pb) && !asking() && !hands.busy && S.mixed !== 0.5 && !S.mode ? fresh : null,
      buttons() {
        const k = asking();
        S.ask = k || S.ask;
        if (k === "colour") return [{ label: "Stay clear", go: wager(0) }, { label: "Turn yellow", go: wager(1) }, { label: "Turn red", go: wager(2) }];
        if (k === "cool") return [{ label: "Nothing at all", go: wager(0) }, { label: "Yellow cloud", go: wager(1) }, { label: "Golden flakes", go: wager(2) }];
        const out = [];
        if (S.mode && grown() > 0.3) out.push({ label: "Swirl it", main: stars.size === 4 || !hot() && S.T < 40, go: swirl });
        if (S.mode) out.push({ label: S.dark ? "Open the blinds" : "Close the blinds", go: () => {
          S.dark = !S.dark;
          refresh();
        } });
        else if (S.dark) out.push({ label: "Open the blinds", go: () => {
          S.dark = false;
          refresh();
        } });
        return out;
      },
      targetsFor: (i) => i.key === "flask" ? [tM, tP, tB].filter((t) => t.id !== S.at).map((target) => ({ label: target.label, target })) : i.kind === "pour" ? [{ label: "the flask", target: mouth }] : null,
      stats: () => [[Math.round(S.T) + " °C", "in the flask"], [(both() ? Math.round(100 * (1 - (S.dust + S.solid) / TOTAL)) : 100) + " %", "dissolved"], [`${stars.size} of 4`, "things found"]],
      chart: {
        empty: "Everything the class makes is counted here.",
        count: () => Object.values(runs).reduce((a, b) => a + +b, 0),
        canUndo: () => !!cleared,
        clear() {
          if (cleared) {
            runs = cleared;
            cleared = null;
          } else {
            cleared = runs;
            runs = {};
          }
          store.set("gold", runs);
        },
        html: () => [["cloud", "Yellow clouds"], ["clear", "Made clear again"], ["rain", "Golden rains"], ["fast", "Golden glitter"]].filter(([k]) => runs[k]).map(([k, n]) => `<li><div class="t"><span>${n}</span><b>${runs[k]}</b></div></li>`).join("") + (runs.bets ? `<li><div class="t"><span>Right guesses</span><b>${+runs.right || 0} / ${runs.bets}</b></div></li>` : "")
      }
    };
    function surface() {
      return BIG.level(Math.max(0.02, S.vol));
    }
    function paint2() {
      const k = clamp2(S.dust / (TOTAL - melts(21)), 0, 1), u = wet.uniforms;
      if (S.vol > 0.02) liq.set(0.2, surface(), 0.02);
      else liq.set(0, 0);
      if (S.bloom && S.mixed < 1) {
        u.dense.value = mix2(0.03, 0.97, ease2(clamp2(S.mixed * 1.3 + (both() ? 0.15 : S.half / PART * 0.4), 0, 1)));
      } else if (both()) {
        if (u.swirl.value > 0) {
          u.swirl.value = 0;
        }
        const fine = S.mode === "fast" ? grown() * 0.3 : 0;
        wet.color.lerpColors(CLEARCOL, YELLOW, Math.min(1, k * 4 + fine * 2));
        u.next.value.copy(wet.color);
        u.dense.value = mix2(0.03, 0.97, Math.min(1, Math.sqrt(k) * 1.15 + fine));
      } else u.dense.value = 0.03;
      u.boil.value = hot() && S.T > 78 ? 0.35 : 0;
      wet.side = k > 0.3 || S.bloom && S.mixed < 1 ? T2.FrontSide : T2.BackSide;
    }
    return lab;
  }
};
export {
  gold_lab_default as default
};
