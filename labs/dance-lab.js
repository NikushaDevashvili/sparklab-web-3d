// app/labs/dance-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, store } from "../core/util.js";
import { makeButton } from "../core/kit.js";
import { createHands } from "../core/hands.js";

// app/core/swing.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, makeStar, INK, CREAM } from "../core/kit.js";
import { onLang } from "../core/i18n.js";
var LOOP = 30;
var COUNT = 12;
var SWINGS = Array.from({ length: COUNT }, (_, i) => 21 + i);
var SAME = 26;
var length = (n) => 98.1 * (LOOP / (2 * Math.PI * n)) ** 2;
var HUES = Array.from({ length: COUNT }, (_, i) => "#" + new T.Color().setHSL([0, 0.055, 0.115, 0.15, 0.27, 0.38, 0.47, 0.54, 0.6, 0.69, 0.77, 0.88][i], 0.92, [0.42, 0.44, 0.42, 0.38, 0.32, 0.29, 0.32, 0.4, 0.46, 0.5, 0.44, 0.46][i]).getHexString());
var NOTES = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175];
var seen = (p) => {
  p = (p % 1 + 1) % 1;
  const d = (q) => Math.abs(p - q);
  if (p < 0.02 || p > 0.98) return "all";
  if (d(0.5) < 0.026) return "two";
  if (d(1 / 3) < 0.019 || d(2 / 3) < 0.019) return "three";
  if (d(0.25) < 0.014 || d(0.75) < 0.014) return "four";
  if (p > 0.035 && p < 0.15 || p > 0.85 && p < 0.965) return "snake";
  return "";
};
var CARDS = [["snake", "Snake", 0.09, 0.25], ["three", "Three lines", 1 / 3, 0.25], ["two", "Two lines", 0.5, 0], ["all", "All together", 0, 0]];
var steel = () => paint("#c9ced2", { metalness: 1, roughness: 0.24 });
var wood = () => paint("#b9814c", { roughness: 0.5, clearcoat: 0.2 });
var dark = () => paint("#1f262b", { roughness: 0.5, clearcoat: 0.3 });
function makeRig({ cx = 0, zf = 2.6, zb = -4.4, yf = 5.95, yb = 6.75, w = 3.15, R = 0.34 } = {}) {
  const g = new T.Group(), at = (i) => {
    const k = i / (COUNT - 1);
    return V(cx, mix(yf, yb, k), mix(zf, zb, k));
  }, tube = (a, b, r, m) => {
    const d = b.clone().sub(a), o = mesh(new T.CylinderGeometry(r, r, d.length(), 18), m, 0, 0, 0, g);
    o.position.copy(a).add(b).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    return o;
  };
  const s = (yb - yf) / (zf - zb), F = V(cx, yf + 0.1 - s * 0.5, zf + 0.5), B = V(cx, yb + 0.1 + s * 0.5, zb - 0.5);
  tube(F, B, 0.11, wood());
  for (const e of [F, B]) {
    tube(V(cx - w, e.y, e.z), V(cx + w, e.y, e.z), e === F ? 0.05 : 0.09, e === F ? steel() : wood());
    for (const x of [cx - w, cx + w]) {
      tube(V(x, 0.1, e.z), V(x, e.y + 0.1, e.z), 0.085, wood());
      mesh(turned([[0, 0], [0.42, 0, 0.04], [0.38, 0.12, 0.04], [0, 0.13]], 32), dark(), x, 0, e.z, g);
    }
  }
  const thread = new T.MeshBasicMaterial({ color: "#f6efe2" }), geo = new T.SphereGeometry(R, 40, 30), balls = [], strings = [], heavy = paint("#aeb6bb", { metalness: 1, roughness: 0.16 });
  for (let i = 0; i < COUNT; i++) {
    const m = paint(HUES[i], { roughness: 0.2, clearcoat: 1, emissive: HUES[i], emissiveIntensity: 0 }), b = mesh(geo, m, 0, 0, 0, null);
    b.userData.own = m;
    balls.push(b);
    const t = mesh(new T.CylinderGeometry(0.016, 0.016, 1, 6), thread, 0, 0, 0, g);
    t.castShadow = false;
    strings.push(t);
    const c = mesh(new T.SphereGeometry(0.05, 12, 10), steel(), 0, 0, 0, g);
    c.position.copy(at(i));
    c.position.y -= 0.1;
  }
  return { model: g, balls, at, R, w, cx, spot(i, a, L) {
    const p = at(i);
    return V(p.x + Math.sin(a) * L, p.y - Math.cos(a) * L, p.z);
  }, place(i, a, L) {
    const p = at(i), x = p.x + Math.sin(a) * L, y = p.y - Math.cos(a) * L;
    const t = strings[i], l = L - R * 0.8;
    t.scale.y = l;
    t.position.set(p.x + Math.sin(a) * l / 2, p.y - Math.cos(a) * l / 2, p.z);
    t.rotation.z = a;
    return V(x, y, p.z);
  }, heavy(i, on) {
    balls[i].material = on ? heavy : balls[i].userData.own;
  }, glow(i, k) {
    balls[i].userData.own.emissiveIntensity = k;
  } };
}
function makeKnob() {
  const g = new T.Group();
  mesh(box(0.5, 0.16, 0.5, 0.05), dark(), 0, 0.08, 0, g);
  mesh(new T.CylinderGeometry(0.09, 0.12, 0.36, 20), steel(), 0, 0.3, 0, g);
  mesh(new T.SphereGeometry(0.3, 36, 26), paint("#d8232f", { roughness: 0.22, clearcoat: 1 }), 0, 0.66, 0, g);
  const a = mesh(new T.PlaneGeometry(1, 0.5), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: print(256, 128, (q) => {
    q.fillStyle = "#d8232f";
    q.beginPath();
    q.moveTo(8, 64);
    q.lineTo(92, 10);
    q.lineTo(92, 42);
    q.lineTo(246, 42);
    q.lineTo(246, 86);
    q.lineTo(92, 86);
    q.lineTo(92, 118);
    q.closePath();
    q.fill();
    q.lineWidth = 9;
    q.strokeStyle = "#fffaf0";
    q.stroke();
  }) }), -0.95, 0.3, 0.26, g);
  a.castShadow = false;
  g.userData = { mouth: 1, hit: [0.55, 1.05], arrow: a };
  return g;
}
function makeRod() {
  const m = mesh(new T.CylinderGeometry(0.055, 0.055, 1, 16), paint("#d8232f", { roughness: 0.35, clearcoat: 0.7 })), y = V(0, 1, 0), d = V();
  m.userData.between = (a, b) => {
    d.copy(b).sub(a);
    m.scale.y = d.length();
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(y, d.normalize());
  };
  return m;
}
function makeSwitch() {
  const g = new T.Group();
  mesh(box(1.9, 1.35, 0.5, 0.1), paint("#23456e", { roughness: 0.36, clearcoat: 0.7 }), 0, 0.7, 0, g);
  const f = mesh(new T.PlaneGeometry(1.7, 1.16), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, map: print(544, 371, (q, w, h) => {
    q.fillStyle = CREAM;
    q.beginPath();
    q.roundRect(0, 0, w, h, 40);
    q.fill();
    q.strokeStyle = INK;
    q.lineWidth = 9;
    q.lineCap = "round";
    for (const [x, k2] of [[36, 1], [316, 0]]) {
      q.beginPath();
      q.moveTo(x, 36);
      q.lineTo(x + 190, 36);
      q.stroke();
      q.lineWidth = 5;
      for (let i = 0; i < 5; i++) {
        const X = x + 15 + i * 40, L = k2 ? 118 - i * 21 : 78;
        q.beginPath();
        q.moveTo(X, 36);
        q.lineTo(X, 36 + L);
        q.stroke();
        q.fillStyle = HUES[i * 2 + 1];
        q.beginPath();
        q.arc(X, 42 + L, 14, 0, 7);
        q.fill();
      }
      q.lineWidth = 9;
    }
  }) }), 0, 0.72, 0.255, g);
  f.castShadow = false;
  mesh(box(1.1, 0.13, 0.06, 0.03), dark(), 0, 0.36, 0.27, g);
  const k = mesh(new T.SphereGeometry(0.17, 28, 20), paint("#d8232f", { roughness: 0.22, clearcoat: 1 }), 0, 0.36, 0.38, g);
  g.userData = { mouth: 1.5, hit: [0.95, 1.4], set(v) {
    k.position.x = mix(-0.42, 0.42, v);
  } };
  g.userData.set(0);
  return g;
}
function makePhotoBoard() {
  const W = 5, H = 4.3, g = new T.Group(), c = document.createElement("canvas");
  c.width = 1e3;
  c.height = 860;
  const q = c.getContext("2d"), t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  mesh(box(W + 0.16, H + 0.16, 0.16, 0.08), wood(), 0, 0, -0.1, g);
  const f = mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 0, 0, g);
  f.castShadow = f.receiveShadow = false;
  const legs = [-1.7, 1.7].map((x) => {
    const l = mesh(new T.CylinderGeometry(0.09, 0.09, 1, 18), wood(), x, 0, -0.2, g);
    return l;
  });
  const dots = HUES.map((h, i) => {
    const m = new T.Mesh(new T.CircleGeometry(0.155, 30), new T.MeshBasicMaterial({ color: h, toneMapped: false }));
    m.position.set(mix(-2.05, 2.05, i / (COUNT - 1)), 1.05, 0.012);
    g.add(m);
    return m;
  }), stars = CARDS.map((_, i) => {
    const s = makeStar(0.27);
    s.position.set(-1.86 + i * 1.24 + 0.4, -0.62, 0.1);
    s.visible = false;
    g.add(s);
    return s;
  });
  let last = null, shown = null;
  onLang(() => {
    last = null;
    if (shown) g.userData.show(shown);
  });
  g.userData = { mouth: H / 2, W, H, legs(h) {
    for (const l of legs) {
      l.visible = h > 0;
      l.scale.y = h || 1;
      l.position.y = -h / 2;
    }
  }, live(v) {
    dots.forEach((d, i) => {
      d.position.y = 0.92 + v[i] * 0.62;
    });
  }, show({ found, now = "" }) {
    const id = [...found].join() + now;
    if (id === last) return;
    last = id;
    shown = { found, now };
    q.fillStyle = "#16232b";
    q.fillRect(0, 0, 1e3, 860);
    q.fillStyle = "#22343e";
    q.beginPath();
    q.roundRect(22, 22, 956, 410, 34);
    q.fill();
    q.strokeStyle = "#ffffff40";
    q.lineWidth = 3;
    q.setLineDash([12, 12]);
    q.beginPath();
    q.moveTo(50, 246);
    q.lineTo(950, 246);
    q.stroke();
    q.setLineDash([]);
    q.textBaseline = "middle";
    q.textAlign = "left";
    write(q, "Seen from above", 48, 62, 52, "#d5e6ee", 700);
    CARDS.forEach(([key, name, p, a], i) => {
      const x = 22 + i * 241, on = found.has(key), hot = now === key;
      q.fillStyle = on ? "#fffdf6" : hot ? "#fff1c2" : "#c9d6dc";
      q.beginPath();
      q.roundRect(x, 458, 232, 380, 30);
      q.fill();
      if (hot) {
        q.strokeStyle = "#ffb21e";
        q.lineWidth = 14;
        q.stroke();
      }
      for (let k = 0; k < COUNT; k++) {
        const y = 620 - Math.cos(6.2832 * (a + k * p)) * (key === "all" ? 0 : 74);
        q.fillStyle = on || hot ? HUES[k] : "#3d525d";
        q.beginPath();
        q.arc(x + 24 + k * 16.8, y, 11, 0, 7);
        q.fill();
      }
      q.textAlign = "center";
      write(q, name, x + 116, 786, name.length > 11 ? 38 : 41, INK, 216);
      stars[i].visible = on;
    });
    t.needsUpdate = true;
  } };
  g.userData.show({ found: /* @__PURE__ */ new Set() });
  return g;
}
function createSwingFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 160);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 1.05;
  s.add(stage.makeSky([0.22, 0.34, 0.6], 5));
  const d = new T.DirectionalLight("#ffe9c8", 2.8);
  d.position.set(-5, 8, 7);
  s.add(d);
  const world = new T.Group();
  s.add(world);
  const beam = mesh(box(9.6, 0.16, 0.2, 0.05), wood(), 0, 0, 0, world), one = (h, R) => {
    const b = mesh(new T.SphereGeometry(R, 40, 30), paint(h, { roughness: 0.2, clearcoat: 1 }), 0, 0, 0, world), t = mesh(new T.CylinderGeometry(0.02, 0.02, 1, 6), new T.MeshBasicMaterial({ color: "#f6efe2" }), 0, 0, 0, world);
    return { b, t, R, set(x, a, L, side) {
      const sn = Math.sin(a) * L, y = -Math.cos(a) * L;
      b.position.set(x + (side ? sn : 0), y, side ? 0 : sn);
      t.scale.y = L;
      t.position.set(x + (side ? sn / 2 : 0), y / 2, side ? 0 : sn / 2);
      t.rotation.set(side ? 0 : -a, 0, side ? a : 0);
    }, show(v) {
      b.visible = t.visible = v;
    } };
  };
  const pair = [one("#e0453b", 0.34), one("#2f7fd0", 0.34)], same = [one("#ffc93d", 0.26), one("#8f999f", 0.5)], row = HUES.map((h) => one(h, 0.27));
  let mt = 0, base = 0, view = 0;
  return {
    get at() {
      return mt;
    },
    set at(v) {
      if (v < mt - 0.4 || v - mt > 0.5) base = 0;
      mt = v;
    },
    camera: cam,
    tip: "Press a thing to see its name.",
    things() {
      const a = [];
      if (mt < film2.at[0]) a.push({ mesh: pair[0].b, name: "Long string: slow" }, { mesh: pair[1].b, name: "Short string: fast" });
      else if (mt < film2.at[1]) a.push({ mesh: same[0].b, name: "Light ball" }, { mesh: same[1].b, name: "Heavy ball" });
      else row.forEach((r, i) => a.push({ mesh: r.b, name: `${SWINGS[i]} swings in 30 seconds` }));
      return a;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt;
      const [A, B, C, D, E] = film2.at, f = Math.min(dt, 0.05);
      base += f;
      const two = mt < A, eq = mt >= A && mt < B, many = mt >= B;
      pair.forEach((p) => p.show(two));
      same.forEach((p) => p.show(eq));
      row.forEach((p) => p.show(many));
      const sw = (T0, x = base) => 0.42 * Math.cos(x / T0 * 6.2832);
      if (two) {
        pair[0].set(-2.2, sw(2), 4, true);
        pair[1].set(2.2, sw(1.1), 1.6, true);
      }
      if (eq) {
        same[0].set(-2.2, sw(1.7), 3.2, true);
        same[1].set(2.2, sw(1.7), 3.2, true);
      }
      if (many) {
        const p = mt < C ? 0 : mt < D ? mix(0, 0.1, ease(clamp((mt - C) / (D - C), 0, 1))) : mt < E ? mix(0.1, 0.5, ease(clamp((mt - D) / (E - D - 0.4), 0, 1))) : mix(0.5, 1, ease(clamp((mt - E) / (film2.end - E - 0.4), 0, 1)));
        row.forEach((r2, i) => {
          const L = mix(3.7, 1.75, i / 11) * 0.92;
          r2.set(-4.3 + i * 0.782, 0.46 * Math.cos(6.2832 * (base / 1.7 + i * p)), L, false);
        });
      }
      view += ((many && mt >= C ? 1 : 0) - view) * (mt < 0.1 || calm ? 1 : damp(3, dt));
      const n = stage.narrow;
      world.scale.setScalar(n ? 0.8 : 1);
      world.position.y = mix(2, 1.6, view);
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const r = 3.6 / Math.tan(0.262) * Math.max(1, 1.3 / cam.aspect), th = stage.view.th, el = mix(0.1, 0.56, view);
      cam.position.set(Math.sin(th) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(th) * Math.cos(el) * r);
      cam.lookAt(0, mix(0.3, -0.9, view), 0);
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/dance-lab.js
import { flecks } from "../core/fx.js";
import { sound } from "../core/sound.js";
var film = { create: createSwingFilm, at: [6, 11, 16, 22, 28], end: 35, captions: [[0, "A ball on a long string swings slowly. On a short string it swings faster."], [6, "A heavy ball swings just as fast as a light one. Only the length of the string matters."], [11, "Here every string is a little shorter than the one before, and all start together."], [16, "So each ball gets a little ahead of its neighbour, and the row bends like a snake."], [22, "After 15 seconds neighbours are exactly opposite. Now you see two lines."], [28, "After 30 seconds every ball has finished its last swing. They all meet again!"]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>How fast a pendulum swings depends on the length of its string, not on its weight, so balls on slightly different strings slowly drift apart and then meet again.</p></div>
<div><h3>How the round works</h3><p>The class guesses what the balls will do. One pupil pulls the red handle to the left and lets go. All balls start together, but soon the row bends and splits. When the class sees one of the four pictures on the board, someone presses <b>PHOTO</b>: a snake, three lines, two lines, and all together again. Then set all strings to the same length and look at the difference.</p></div>
<div><h3>Watching</h3><p>The board shows the row from above, where the patterns are easiest to see. Every ball rings its own note in the middle of its swing: long strings low, short strings high. When the notes come as one chord, the balls are together. Slow motion gives everybody time to look.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Eyes closed.</b> Listen only. Raise a hand when all balls are together again.</li><li><b>Heavy balls.</b> Before the start, press some balls to make them heavy. Does the dance change?</li><li><b>A small pull.</b> Pull the handle only a little. Do the patterns come earlier, later or at the same time?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Which ball swings fastest? How is its string different?</li><li>In 30 seconds the first ball swings 21 times and the next one 22 times. How far ahead is it after 15 seconds?</li><li>Why do we see two lines exactly in the middle of the dance?</li><li>How could you make a clock with a pendulum? What if it is slow?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>This is a safe experiment for a class: metal nuts on threads and a long stick. Measuring the strings carefully is the hard part, a few millimetres already spoil the pattern. Fix the stick firmly, use light weights and keep faces away from the swinging row.</p></div>
<div><h3>Where it fits</h3><p>Grade 3: patterns in motion that let us predict what comes next (NGSS 3-PS2-2). Grade 4: patterns of waves (4-PS4-1). Maths: common multiples and fractions. <a href="https://sciencedemonstrations.fas.harvard.edu/presentations/pendulum-waves">Harvard University</a> made the best known version, with fifteen balls that meet again after one minute. The <a href="https://lecdem.physics.umd.edu/component/tags/tag/87.html">University of Maryland</a> shows it too.</p></div>
<div><h3>What is real and what is simplified</h3><p>The string lengths and the times are calculated with the real rule for pendulums: the longest string is 51 cm, the shortest 22 cm. Our balls lose very little speed and never swing sideways, while real ones slow down after a few minutes. All balls start at the same angle, because then a bigger swing changes the time of all of them equally. The notes are added by us.</p></div>`;
var PULL = 0.46;
var NAMES = { snake: "A snake!", three: "Three lines!", two: "Two lines!", all: "All together again!", four: "Four lines!" };
var dance_lab_default = {
  id: "dance",
  title: "Pendulum dance",
  blurb: "Twelve balls start together, drift into patterns and meet again.",
  topic: "Swinging and patterns",
  subject: "Physics",
  thumb: "assets/dance.jpg",
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "ready", t: 0, amp: 0, pull: 0, auto: null, same: false, mix: 0, slow: false, bet: null, tempo: 1, press: 0, joy: 0, wait: null, arm: 0, met: false, flash: 0, sway: 0, swings: [0, 0], mute: false }, stars = /* @__PURE__ */ new Set(), heavy = /* @__PURE__ */ new Set();
    let cleared = null, runs = store.get("dance", {}), rig = null;
    if (!runs || typeof runs !== "object" || Array.isArray(runs)) runs = {};
    const frame = new T2.Group(), board = makePhotoBoard(), rod = makeRod(), star = flecks(group, 110), ring = new Array(COUNT).fill(0), ang = new Array(COUNT).fill(0), old = new Array(COUNT).fill(0), stand = new T2.Group();
    group.add(frame, board, rod, stand);
    const run = () => S.phase === "run", count = (k) => {
      runs = { ...runs, [k]: (+runs[k] || 0) + 1 };
      cleared = null;
      store.set("dance", runs);
    }, swings = (i) => S.same ? SAME : SWINGS[i], away = { x: 0, z: 3, top: 1, r: 1, bottom: () => 0, label: "" };
    const hands = createHands({ stage, elephant, group, rules: {
      depth: 3,
      say: (s) => ui.note(s, 5),
      can: (i) => i.key === "photo" || (i.key === "arm" ? !S.auto : i.ball !== void 0 ? S.phase === "ready" && !S.auto && S.pull < 0.02 : !S.auto && S.pull < 0.02),
      targets: () => [],
      refuse: () => true,
      onDrop() {
      },
      onTap(i) {
        if (i.key === "photo") photo();
        else if (i.key === "lever") lever();
        else {
          const b = i.ball;
          if (heavy.has(b)) heavy.delete(b);
          else heavy.add(b);
          rig.heavy(b, heavy.has(b));
          sound.pop(heavy.has(b) ? 130 : 420, 0.12, 0.8);
          ui.note(heavy.has(b) ? "Now this ball is heavy. Will it swing slower?" : "Now it is light again.", 4);
          refresh();
        }
      },
      next(more) {
        if (S.auto) return null;
        if (!run()) {
          if (stars.size === 5) return null;
          if (stars.size === 4 && !S.same) return more ? { key: "lever", to: away } : null;
          if (S.same && stars.has("same")) return null;
          return S.bet !== null || stars.size || more || hands.idle > 8 ? { key: "arm", to: { x: -2, z: 3.4, top: 0 } } : null;
        }
        if (S.same) return stars.has("same") || S.t < 6 ? null : { key: "photo", to: away };
        if (!left().length) return stars.has("same") ? null : { key: "lever", to: away };
        const now = seen(S.t / LOOP);
        if (CARDS.some((c) => c[0] === now) && !stars.has(now) && (now !== "all" || S.t > 20)) return { key: "photo", to: away };
        return more && left().length && !S.wait ? { key: "photo", to: away, go: soon } : null;
      }
    } }), items = hands.items;
    const arm = hands.add("arm", makeKnob(), { kind: "place", name: "Handle" });
    arm.onAuto = () => {
      if (S.auto || S.pull > 0.02) return;
      stop(true);
      S.auto = { t: 0 };
      refresh();
    };
    const btn = makeButton("PHOTO");
    hands.add("photo", btn, { kind: "tap", name: "Red button" });
    const sw = makeSwitch();
    hands.add("lever", sw, { kind: "tap", name: "String switch" });
    for (let i = 0; i < COUNT; i++) {
      const h = new T2.Group();
      h.userData = { mouth: 0.3, hit: [0.36, 0.72] };
      const it = hands.add("ball" + i, h, { kind: "tap", name: "Ball", grip: 0.42 });
      it.ball = i;
      it.hit.position.y = 0;
      it.box = h;
    }
    const left = () => CARDS.filter((c) => !stars.has(c[0]));
    const win = (k) => {
      count(k);
      if (stars.has(k)) return;
      stars.add(k);
      S.joy = 2.2;
      [0, 4, 7, 12].forEach((n, i) => setTimeout(() => sound.note(523 * 2 ** (n / 12), 0.12, 0.9), i * 110));
      const p = board.position;
      star.tick(0.05, 420, 4, ["#ffc93d", "#ff6b4a", "#4fd8ff", "#ffffff"], p.x, p.y - 1, p.z + 1);
      if (stars.size === 5) {
        S.joy = 4;
        star.tick(0.05, 900, 6, ["#ffc93d", "#ff6b4a", "#4fd8ff", "#b06aff", "#ffffff"], 0, 3.4, 3);
      }
      show();
    };
    const show = () => board.userData.show({ found: stars, now: S.wait && run() ? S.wait : "" });
    function stop(quiet) {
      if (run()) {
        S.phase = "ready";
        S.sway = 1;
      }
      S.wait = null;
      S.slow = false;
      if (!quiet) {
        S.amp0 = 0;
        ui.note("");
      }
      show();
      refresh();
    }
    function go(k) {
      S.phase = "run";
      S.t = 0;
      S.amp = -PULL * k;
      S.met = false;
      S.swings = [0, 0];
      S.start = heavy.size;
      sound.pop(190, 0.14, 2.4);
      for (let i = 0; i < COUNT; i++) old[i] = S.amp;
      ui.note(S.same ? "All strings are the same now. Will they dance?" : "", 5);
      refresh();
    }
    function photo() {
      S.press = 1;
      if (S.wait && !S.taking) {
        S.wait = null;
        show();
      }
      if (!run()) {
        sound.pop(150, 0.08, 0.8);
        ui.note("First pull the handle and let the balls go.", 5);
        return;
      }
      S.flash = 1;
      sound.pop(1400, 0.08, 0.5);
      setTimeout(() => sound.pop(700, 0.07, 0.6), 60);
      if (S.same) {
        if (S.t < 4) {
          ui.note("Watch a little longer.", 4);
          return;
        }
        win("same");
        ui.note("Same strings, same speed. They stay in one line and never make a pattern.", 8);
        refresh();
        return;
      }
      const k = seen(S.t / LOOP);
      if (k === "all" && S.t < 20) {
        ui.note("That is only the start. Wait until they meet again!", 5);
        return;
      }
      if (k === "four") {
        count("four");
        ui.note("Four lines! That one is not even on the board. Well spotted!", 6);
        return;
      }
      if (!k) {
        ui.note("No clear picture yet. Look at the board and wait for the moment.", 5);
        return;
      }
      const first = !stars.has(k);
      let pre = "";
      if (k === "all" && S.bet !== null) {
        count("bets");
        if (S.bet === 2) count("right");
        pre = S.bet === 2 ? "You guessed it! " : "Surprise! ";
        S.bet = null;
      }
      win(k);
      ui.note(pre + NAMES[k] + (k === "all" ? " Every ball has made a whole number of swings." : k === "two" ? " Every second ball is on the other side." : k === "three" ? " Every third ball swings together." : " Each ball is a little ahead of its neighbour.") + (first ? "" : " You have this one already."), 7);
      refresh();
    }
    function soon() {
      const now = S.t / LOOP, at = { snake: [0.09, 0.91], three: [1 / 3, 2 / 3], two: [0.5], all: [1] };
      let best = null, d0 = 9;
      for (const [k] of left()) for (const p of at[k]) {
        let d = (p - now % 1 + 1) % 1;
        if (k === "all" && S.t + d * LOOP < 20) d += 1;
        if (d < d0) {
          d0 = d;
          best = k;
        }
      }
      S.wait = best;
      S.when = S.t + d0 * LOOP;
      ui.note("Look at the yellow picture. I will press at the right moment.", 6);
      show();
      refresh();
    }
    function lever() {
      if (S.auto) return;
      stop(true);
      S.same = !S.same;
      S.bet = S.same ? null : S.bet;
      sound.pop(S.same ? 520 : 360, 0.12, 1.4);
      ui.note(S.same ? "Now all strings have the same length." : "Now every string is a little shorter than the one in front.", 5);
      refresh();
    }
    function fresh() {
      stop(true);
      stars.clear();
      heavy.clear();
      for (let i = 0; i < COUNT; i++) rig.heavy(i, false);
      Object.assign(S, { same: false, bet: null, t: 0, swings: [0, 0] });
      ui.note("");
      show();
      refresh();
    }
    const wager = (k) => () => {
      S.bet = k;
      sound.pop(520, 0.08, 1.3);
      ui.note("Good. Now pull the handle and let go!", 5);
      refresh();
    }, asking = () => !run() && !S.auto && S.pull < 0.02 && !S.same && S.bet === null && !stars.size;
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["arm", "photo", "lever", ...Array.from({ length: COUNT }, (_, i) => "ball" + i)],
      extraKeys: [],
      keyName: (i) => i.key === "arm" ? "Pull the handle and let go" : i.key === "photo" ? "Take a photo" : i.key === "lever" ? S.same ? "Make the strings like stairs" : "Make all strings the same" : heavy.has(i.ball) ? `Make ball ${i.ball + 1} light` : `Make ball ${i.ball + 1} heavy`,
      layout(n) {
        const L = n ? { cx: 0.9, e: [-3.4, -3.4, 0.3], b: [0.9, 3.1, 8.6, 1.04], arm: [2.9, 4.5], photo: [0.1, 6], lever: [-3.2, 5.8] } : { cx: -1.2, e: [-7, -2.6, 0.3], b: [6.3, -2.6, 4.3, 1.26], arm: [1.5, 4], photo: [5.3, 4.1], lever: [-6.2, 3.7] };
        elephant.place(...L.e);
        elephant.brush.visible = false;
        if (rig?.cx !== L.cx) {
          rig?.balls.forEach((b) => b.removeFromParent());
          rig?.model.traverse((o) => o.geometry?.dispose());
          frame.clear();
          rig = makeRig({ cx: L.cx, yb: n ? 5.35 : 6.75 });
          frame.add(rig.model);
          for (let i = 0; i < COUNT; i++) items["ball" + i].box.add(rig.balls[i]);
          stage.dress(group);
          for (const i of heavy) rig.heavy(i, true);
        }
        board.position.set(L.b[0], L.b[2], L.b[1]);
        board.scale.setScalar(L.b[3]);
        board.userData.legs(n ? 0 : L.b[2] / L.b[3]);
        board.rotation.y = n ? 0 : -0.12;
        stand.clear();
        hands.layout({ arm: L.arm, photo: L.photo, lever: L.lever });
        S.auto = null;
        S.pull = 0;
        stage.dress(board);
        pose();
        show();
      },
      leave() {
        elephant.brush.visible = true;
      },
      debug: { S, stars, items, photo, lever, soon, heavy, go, get rig() {
        return rig;
      } },
      frame: (n) => ({ tall: n ? 10.6 : 7.2, wide: n ? 9.6 : 16.6, lift: n ? 4.6 : 3.1, z: n ? 1 : 0.3, pitch: n ? 0.14 : 0.15 }),
      tick(dt, t) {
        const f = Math.min(dt, 0.05), H = hands.held === arm;
        S.press = Math.max(0, S.press - dt * 3);
        btn.userData.press(S.press);
        const hot = run() && hands.offer?.key !== "arm" && lab.now();
        btn.userData.glow(hot ? 0.5 + 0.4 * Math.sin(t * 6) : 0);
        S.joy = Math.max(0, S.joy - dt);
        S.flash = Math.max(0, S.flash - dt * 2.5);
        star.tick(dt);
        S.mix += ((S.same ? 1 : 0) - S.mix) * damp2(4, dt);
        sw.userData.set(S.mix);
        S.tempo += ((S.slow ? 0.3 : 1) - S.tempo) * damp2(6, dt);
        const far = 4.6, x0 = arm.home.x;
        if (H) {
          const k = clamp2((x0 - arm.to.x) / far, 0, 1);
          if (run() && k > 0.02) stop(true);
          S.pull = k;
        } else if (S.was) {
          if (S.pull > 0.34) go(clamp2(S.k, 0.25, 1));
          S.arm = 1;
          S.back = S.pull;
          S.pull = 0;
        }
        S.was = H;
        if (S.auto) {
          const A2 = S.auto;
          A2.t += dt;
          S.pull = ease2(clamp2((A2.t - 0.1) / 1, 0, 1));
          if (A2.t > 1.35) {
            S.auto = null;
            go(1);
            S.back = 1;
            S.arm = 1;
            S.pull = 0;
          }
        }
        S.k = clamp2((S.pull - 0.3) / 0.7, 0, 1);
        if (run()) {
          const h = f * S.tempo;
          S.t += h;
          const amp = S.amp * Math.exp(-S.t / 260);
          for (let i = 0; i < COUNT; i++) {
            const c = S.t / LOOP * swings(i), a = amp * Math.cos(6.28318 * c);
            if (old[i] < 0 && a >= 0) {
              ring[i] = 1;
              if (!S.mute) sound.note(S.same ? NOTES[4] : NOTES[i], S.same ? 0.012 : 0.032, 0.7);
            }
            old[i] = ang[i] = a;
          }
          S.swings = [Math.floor(S.t / LOOP * swings(0)), Math.floor(S.t / LOOP * swings(COUNT - 1))];
          if (S.wait && S.t >= S.when) {
            S.taking = true;
            photo();
            S.taking = false;
            S.wait = null;
            show();
            refresh();
          }
          if (S.t % LOOP < h && S.t > 5) refresh();
          const now = lab.now();
          if (now !== S.told) {
            S.told = now;
            refresh();
          }
        } else {
          const w = S.k > 0 || S.auto || H;
          for (let i = 0; i < COUNT; i++) ang[i] += ((w ? -PULL * S.k : 0) - ang[i]) * damp2(w ? 26 : 4, dt);
        }
        for (let i = 0; i < COUNT; i++) ring[i] = Math.max(0, ring[i] - dt * 3.2);
        pose();
        board.userData.live(ang.map((a) => clamp2(a / PULL, -1, 1)));
        S.arm = Math.max(0, S.arm - dt * 1.6);
        const p = S.pull, up = ease2(clamp2(p / 0.22, 0, 1)), bx = x0 - p * far + (S.arm ? -S.back * far * ease2(S.arm) : 0), A = V2(bx, 0.72, arm.home.z), q0 = spot(0), q1 = spot(COUNT - 1), gap = rig.R + 0.06;
        if (p > 1e-3) {
          const X = p < 0.3 ? mix2(x0, rig.cx + gap, p / 0.3) : null;
          const b = V2(X ?? q0.x + gap, mix2(0.3, q0.y, up), q0.z + 0.2), c = V2(X ?? q1.x + gap, mix2(0.3, q1.y, up), q1.z - 0.2);
          rod.userData.between(b, c);
          rodEnd.copy(b);
        } else {
          const b = V2(bx, 0.3, 2.8), c = V2(bx, 0.3, -4.2);
          rod.userData.between(b, c);
          rodEnd.copy(b);
        }
        arm.model.userData.arrow.visible = !run() && p < 0.02 && !S.arm;
        hands.tick(dt, t);
        arm.pos.set(bx, 0, arm.home.z);
        arm.g.position.copy(arm.pos);
        arm.g.rotation.z = 0;
        if (hands.held !== arm) arm.stay = true;
        link.userData.between(V2(bx, 0.66, arm.home.z), rodEnd);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : run() ? 0.3 : 0, look: H || S.auto ? arm.pos : run() ? V2(rig.cx + ang[3] * 3, 2.4, 1.5) : stage.camera.position, quiet: !!S.auto };
      },
      now() {
        if (!run()) return "";
        if (S.same) return S.t > 6 && !stars.has("same") ? "same" : "";
        const k = seen(S.t / LOOP);
        return CARDS.some((c) => c[0] === k) && !stars.has(k) && (k !== "all" || S.t > 20) ? k : "";
      },
      done: () => stars.size === 5 && "You found everything! Pull again and just enjoy the dance.",
      hint() {
        if (S.auto) return "Ready, steady…";
        if (stars.size === 5) return "You found everything! Pull again and just enjoy the dance.";
        if (!run()) {
          if (S.same) return stars.has("same") ? "Now make the strings like stairs again." : "Pull the handle and let go. What is different?";
          if (stars.size === 4) return "What happens when all strings are the same? Press the string switch.";
          return S.bet === null && !stars.size ? "All balls start together. What will they do then?" : "Pull the red handle to the left and let go.";
        }
        if (S.same) return stars.has("same") ? "Same strings, same speed. No dance!" : "Do you see a pattern? Take a photo.";
        const l = left();
        return S.wait ? "Watch the yellow picture on the board…" : l.length ? lab.now() ? "There! Press PHOTO now!" : "Wait for a picture from the board, then press PHOTO." : "You have all four pictures. Now try the string switch.";
      },
      step: () => stars.size < 5 && !asking() ? [stars.size + 1, 5] : null,
      restart: () => !S.auto && !run() && stars.size ? fresh : null,
      buttons: () => asking() ? [{ label: "Stay together", go: wager(0) }, { label: "Mix for ever", go: wager(1) }, { label: "Meet again", go: wager(2) }] : run() ? [{ label: "Slow motion", on: S.slow, go: () => {
        S.slow = !S.slow;
        refresh();
      } }, { label: "Stop", go: () => stop() }] : [],
      targetsFor: () => null,
      stats: () => [[Math.floor(S.t) + " s", "since the start"], [`${S.swings[0]} / ${S.swings[1]}`, "swings, longest / shortest"], [`${stars.size} of 5`, "things found"]],
      chart: {
        empty: "Every photo is counted here.",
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
          store.set("dance", runs);
        },
        html: () => [["snake", "Snake"], ["four", "Four lines"], ["three", "Three lines"], ["two", "Two lines"], ["all", "All together"], ["same", "Same strings, no dance"]].filter(([k]) => runs[k]).map(([k, n]) => `<li><div class="t"><span>${n}</span><b>${runs[k]}</b></div></li>`).join("") + (runs.bets ? `<li><div class="t"><span>Right guesses</span><b>${+runs.right || 0} / ${runs.bets}</b></div></li>` : "")
      }
    };
    const rodEnd = V2(), link = makeRod();
    group.add(link);
    const spot = (i) => rig.spot(i, -PULL * S.k, mix2(length(SWINGS[i]), length(SAME), S.mix));
    function ball(i, a) {
      return rig.place(i, a, mix2(length(SWINGS[i]), length(SAME), S.mix));
    }
    function pose() {
      for (let i = 0; i < COUNT; i++) {
        const p = ball(i, ang[i]), it = items["ball" + i];
        it.home.copy(p);
        it.pos.copy(p);
        it.g.position.copy(p);
        rig.glow(i, ring[i] * 0.55);
      }
    }
    return lab;
  }
};
export {
  dance_lab_default as default
};
