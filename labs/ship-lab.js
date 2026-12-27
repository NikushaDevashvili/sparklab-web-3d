// app/labs/ship-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { makePool } from "../core/tank.js";
import { makePour } from "../core/pour.js";
import { label } from "../core/rice.js";

// app/core/harbour.js
import * as T from "three";
import { V, clamp, mix, damp } from "../core/util.js";
import { mesh, paint, box, turned, print, write, clearGlass, FONT } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { makeDisplay } from "../core/circuit.js";
import { makeFilm } from "../core/filmkit.js";
var TAU = Math.PI * 2;
var P = V();
var glassy = () => new T.MeshPhysicalMaterial({ color: "#bfeaf6", roughness: 0.12, transparent: true, opacity: 0.62, clearcoat: 1, envMapIntensity: 1.6 });
function makeCube(kind, s = 1) {
  const g = new T.Group(), b = box(s, s, s, kind === "ice" ? 0.12 : 0.04).translate(0, s / 2, 0);
  if (kind === "wood") mesh(b, new T.MeshPhysicalMaterial({ roughness: 0.6, map: print(256, 256, (q, w, h) => {
    q.fillStyle = "#e2b074";
    q.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      q.strokeStyle = i % 3 ? "#c98f52" : "#b87c42";
      q.lineWidth = 1.5 + i * 7 % 5 * 0.7;
      q.beginPath();
      for (let x = 0; x <= w; x += 16) q.lineTo(x, i * 10 + Math.sin(x * 0.018 + i * 0.6) * 5);
      q.stroke();
    }
  }) }), 0, 0, 0, g);
  else if (kind === "ice") {
    mesh(b, glassy(), 0, 0, 0, g);
    for (let i = 0; i < 9; i++) mesh(new T.IcosahedronGeometry(0.03 + i % 3 * 0.015, 1), new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.7 }), Math.sin(i * 2.4) * 0.3, 0.5 + Math.cos(i * 3.7) * 0.3, Math.sin(i * 5.1) * 0.3, g).castShadow = false;
  } else mesh(b, new T.MeshPhysicalMaterial({ color: "#8b939c", metalness: 0.85, roughness: 0.32, clearcoat: 0.3 }), 0, 0, 0, g);
  g.userData = { mouth: s, hit: [s * 0.75, s * 1.25] };
  return g;
}
var SHADES = { 1: "#ffd23f", 2: "#3fb06c", 3: "#2f86de", 4: "#e2473f" };
function makeContainer(m) {
  const g = new T.Group(), s = new T.Group(), c = paint(SHADES[m]);
  mesh(box(0.84, 0.46, 1.15, 0.03).translate(0, 0.24, 0), c, 0, 0, 0, s);
  const d = paint("#" + new T.Color(SHADES[m]).multiplyScalar(0.62).getHexString());
  for (let i = 0; i < 9; i++) mesh(new T.BoxGeometry(0.028, 0.36, 0.02).translate(0, 0.24, 0), d, -0.36 + i * 0.09, 0, 0.578, s);
  g.add(fuse(s, { roughness: 0.4, clearcoat: 0.5 }));
  const t = mesh(new T.PlaneGeometry(0.4, 0.34), new T.MeshStandardMaterial({ roughness: 0.5, map: print(160, 136, (q, w, h) => {
    q.fillStyle = "#fff";
    q.fillRect(0, 0, w, h);
    q.textAlign = "center";
    q.textBaseline = "middle";
    write(q, `${m} kg`, w / 2, h / 2 + 4, 74, "#1c2430", w - 12, 800);
  }) }), 0, 0.24, 0.592, g);
  t.castShadow = false;
  g.userData = { mouth: 0.5, hit: [0.5, 0.7] };
  return g;
}
function makeShip({ L = 4, B = 2, H = 1.9, line = 1.5 } = {}) {
  const g = new T.Group(), s = new T.Group(), red = paint("#b8352c"), navy = paint("#1f3f66"), white = paint("#f6f3ea"), t = 0.08;
  for (const [y0, y1, m] of [[0, line - 0.04, red], [line + 0.04, H, navy], [line - 0.04, line + 0.04, white]]) {
    const h = y1 - y0, y = (y0 + y1) / 2;
    mesh(new T.BoxGeometry(L, h, t), m, 0, y, -B / 2 + t / 2, s);
    for (const x of [-1, 1]) mesh(new T.BoxGeometry(t, h, B), m, x * (L / 2 - t / 2), y, 0, s);
  }
  mesh(new T.BoxGeometry(L, 0.14, B), red, 0, 0.07, 0, s);
  for (const z of [-1, 1]) mesh(box(L + 0.1, 0.09, 0.1, 0.03), white, 0, H, z * (B / 2 - 0.04), s);
  for (const x of [-1, 1]) mesh(box(0.1, 0.09, B, 0.03), white, x * (L / 2 - 0.04), H, 0, s);
  mesh(new T.CylinderGeometry(0.03, 0.03, 1.1, 10), white, -L / 2 + 0.06, H + 0.55, -0.6, s);
  g.add(fuse(s, { roughness: 0.4, clearcoat: 0.6 }));
  const flag = mesh(new T.PlaneGeometry(0.62, 0.38, 8, 1).translate(0.31, 0, 0), new T.MeshStandardMaterial({ side: T.DoubleSide, map: print(155, 95, (q, w, h) => {
    q.fillStyle = "#ffd23f";
    q.fillRect(0, 0, w, h);
    q.fillStyle = "#7f8fb0";
    q.beginPath();
    q.ellipse(w * 0.5, h * 0.45, 24, 26, 0, 0, TAU);
    q.ellipse(w * 0.32, h * 0.42, 15, 21, 0, 0, TAU);
    q.ellipse(w * 0.68, h * 0.42, 15, 21, 0, 0, TAU);
    q.fill();
    q.fillRect(w * 0.5 - 7, h * 0.5, 14, 32);
  }) }), -L / 2 + 0.07, H + 0.88, -0.6, g);
  const side = new T.MeshPhysicalMaterial({ transparent: true, depthWrite: false, roughness: 0.2, clearcoat: 1, map: print(1024, 486, (q, w, h) => {
    q.clearRect(0, 0, w, h);
    const Y = (y) => h - y / H * h;
    q.fillStyle = "rgba(196,48,38,.15)";
    q.fillRect(0, Y(line), w, h);
    q.fillStyle = "rgba(31,63,102,.22)";
    q.fillRect(0, 0, w, Y(line));
    q.fillStyle = "#ffffff";
    q.fillRect(0, Y(line) - 5, w, 10);
    q.textBaseline = "middle";
    q.font = `800 34px ${FONT}`;
    for (let i = 2; i <= 18; i++) {
      const big = i % 5 === 0;
      q.fillStyle = "#ffffff";
      q.fillRect(0, Y(i / 10) - 2, big ? 52 : 26, 4);
      if (big && i !== 15) q.fillText(String(i), 60, Y(i / 10));
    }
    q.beginPath();
    q.lineWidth = 7;
    q.strokeStyle = "#fff";
    q.arc(w * 0.5, Y(line), 34, 0, TAU);
    q.stroke();
  }) });
  const f = mesh(new T.PlaneGeometry(L, H).translate(0, H / 2, 0), side, 0, 0, B / 2 - 0.02, g);
  f.castShadow = false;
  f.renderOrder = 4;
  g.userData = { flag, side: f };
  let ft = 0;
  return { g, tick(dt) {
    ft += dt;
    const p = flag.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(ft * 5 - p.getX(i) * 7) * 0.08 * p.getX(i) / 0.62);
    p.needsUpdate = true;
  } };
}
function makeJug() {
  const g = new T.Group(), d = makeDisplay(1.5, 0.46, "#7dffb4");
  mesh(box(1.9, 0.5, 1.5, 0.1), paint("#2c3640", { roughness: 0.4 }), 0, 0.25, 0, g);
  d.g.position.set(0, 0.27, 0.76);
  g.add(d.g);
  mesh(new T.CylinderGeometry(0.85, 0.85, 0.06, 40), new T.MeshStandardMaterial({ color: "#dfe5ea", metalness: 1, roughness: 0.2 }), 0, 0.53, 0, g);
  const R = 0.8, w = mesh(new T.CylinderGeometry(R - 0.05, R - 0.05, 1, 40).translate(0, 0.5, 0), new T.MeshPhysicalMaterial({ color: "#4fc3dc", roughness: 0.06, transparent: true, opacity: 0.72, depthWrite: false, clearcoat: 1 }), 0, 0.58, 0, g);
  w.castShadow = false;
  w.renderOrder = 3;
  const c = mesh(new T.CylinderGeometry(R, R, 2.4, 40, 1, true).translate(0, 1.2, 0), clearGlass(), 0, 0.57, 0, g);
  c.castShadow = false;
  c.renderOrder = 5;
  const rim = mesh(new T.TorusGeometry(R, 0.03, 8, 40).rotateX(Math.PI / 2), paint("#f4f8fa"), 0, 2.97, 0, g);
  let v = 0;
  return { g, R, mouth: 2.97, rim, get v() {
    return v;
  }, set(l) {
    v = l;
    const h = l / (Math.PI * R * R);
    w.scale.y = Math.max(h, 1e-3);
    w.visible = l > 4e-3;
    d.say(`${l.toFixed(2)} kg`);
  } };
}
var steel = () => new T.MeshStandardMaterial({ color: "#dfe5ea", metalness: 1, roughness: 0.18, envMapIntensity: 1.2 });
function makePress(areas = [100, 400, 800], oil = "#ff9d2e") {
  const g = new T.Group(), R = (a) => Math.sqrt(a / Math.PI) / 10, om = new T.MeshPhysicalMaterial({ color: oil, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.85, emissive: oil, emissiveIntensity: 0.12, depthWrite: false }), st = steel(), cg = clearGlass(), dark = paint("#2c3640", { roughness: 0.4 }), X0 = -3.3, pipeY = 0.28;
  mesh(box(8.4, 0.14, 3.6, 0.06), dark, 0.2, 0.07, 0, g);
  const pipe = mesh(new T.CylinderGeometry(0.1, 0.1, 1, 16).rotateZ(Math.PI / 2), om, 0, pipeY, 0, g), oilS = mesh(new T.CylinderGeometry(R(10), R(10), 1, 24).translate(0, 0.5, 0), om, X0, 0.16, 0, g), tube = mesh(new T.CylinderGeometry(R(10) + 0.05, R(10) + 0.05, 3, 28, 1, true).translate(0, 1.5, 0), cg, X0, 0.14, 0, g), rod = mesh(new T.CylinderGeometry(R(10) - 0.015, R(10) - 0.015, 2.6, 24).translate(0, 1.3, 0), st, X0, 1, 0, g), knob = mesh(new T.SphereGeometry(0.26, 24, 18), paint("#e2333f", { clearcoat: 1 }), 0, 2.7, 0, rod), rings = [...Array(7)].map(() => {
    const m = mesh(new T.SphereGeometry(0.075, 10, 8), new T.MeshBasicMaterial({ color: "#fff3cf" }), 0, pipeY, 0.02, g);
    m.castShadow = false;
    m.renderOrder = 8;
    return m;
  });
  tube.castShadow = false;
  tube.renderOrder = 6;
  const wide = areas.map((a) => {
    const q = new T.Group(), r = R(a), H = 2.1;
    q.position.set(1.5, 0, 0);
    const o = mesh(new T.CylinderGeometry(r, r, 1, 48).translate(0, 0.5, 0), om, 0, 0.16, 0, q), t = mesh(new T.CylinderGeometry(r + 0.05, r + 0.05, H, 48, 1, true).translate(0, H / 2, 0), cg, 0, 0.14, 0, q), p = new T.Group();
    mesh(new T.CylinderGeometry(r - 0.015, r - 0.015, 0.16, 48).translate(0, 0.08, 0), st, 0, 0, 0, p);
    mesh(new T.CylinderGeometry(Math.min(r, 0.3), Math.min(r, 0.3), 1.55, 28).translate(0, 0.85, 0), st, 0, 0, 0, p);
    mesh(box(4, 0.16, 1.9, 0.05), paint("#ffd23f", { clearcoat: 0.6 }), 0, 1.7, 0, p);
    t.castShadow = o.castShadow = false;
    t.renderOrder = 6;
    o.renderOrder = 3;
    q.add(p);
    g.add(q);
    return { a, r, q, o, p };
  });
  let cur = 0, y = 0, sy = 0, flow = 0;
  return { g, X0, x: 1.5, rod, knobAt: (o) => knob.getWorldPosition(o), deck: () => 0.56 + y + 1.78, pick(i) {
    cur = i;
    wide.forEach((w, k) => {
      w.q.visible = k === i;
    });
  }, tick(dt, up, stroke, run) {
    y = up / 10;
    sy = 2 * (1 - stroke) + 0.3;
    oilS.scale.y = sy;
    rod.position.y = 0.16 + sy;
    const w = wide[cur];
    w.o.scale.y = 0.4 + y;
    w.p.position.y = 0.56 + y;
    const x1 = 1.5 - w.r, x0 = X0 + 0.18;
    pipe.position.x = (x0 + x1) / 2;
    pipe.scale.x = x1 - x0;
    if (run) flow += dt * 1.6;
    rings.forEach((m, i) => {
      m.position.x = mix(x0, x1, (i / 7 + flow) % 1);
      m.visible = run;
    });
  } };
}
function makeCar(kind) {
  const g = new T.Group(), s = new T.Group(), tyre = paint("#23282e"), rim = paint("#dfe5ea"), win = paint("#bfe3f2"), wheel = (x, r, z) => {
    for (const q of z ? [-z, z] : [0]) {
      mesh(new T.CylinderGeometry(r, r, 0.2, 28).rotateX(Math.PI / 2), tyre, x, r, q, s);
      mesh(new T.CylinderGeometry(r * 0.55, r * 0.55, 0.22, 20).rotateX(Math.PI / 2), rim, x, r, q, s);
    }
  };
  if (kind === "bike") {
    const c = paint("#e2473f"), d = paint("#3a444f");
    wheel(-0.75, 0.42, 0);
    wheel(0.75, 0.42, 0);
    mesh(box(0.75, 0.3, 0.26, 0.1), c, 0.02, 0.92, 0, s);
    mesh(box(0.55, 0.36, 0.3, 0.08), d, 0, 0.55, 0, s);
    mesh(box(0.62, 0.12, 0.24, 0.05), d, -0.55, 1, 0, s);
    const f = mesh(new T.CylinderGeometry(0.04, 0.04, 1, 10), rim, 0.62, 0.85, 0, s);
    f.rotation.z = 0.35;
    mesh(new T.CylinderGeometry(0.03, 0.03, 0.7, 10).rotateX(Math.PI / 2), d, 0.43, 1.32, 0, s);
    mesh(new T.SphereGeometry(0.12, 16, 12), paint("#fff2b0"), 0.6, 1.14, 0, s);
    mesh(new T.CylinderGeometry(0.05, 0.06, 0.9, 12).rotateZ(Math.PI / 2), rim, -0.5, 0.42, 0.2, s);
  } else if (kind === "car") {
    const c = paint("#2f86de");
    wheel(-0.95, 0.36, 0.62);
    wheel(0.95, 0.36, 0.62);
    mesh(box(3, 0.62, 1.3, 0.2), c, 0, 0.68, 0, s);
    mesh(box(1.7, 0.62, 1.15, 0.22), c, -0.1, 1.18, 0, s);
    mesh(box(0.66, 0.38, 1.18, 0.08), win, -0.5, 1.18, 0, s);
    mesh(box(0.66, 0.38, 1.18, 0.08), win, 0.28, 1.18, 0, s);
    mesh(box(0.1, 0.16, 0.9, 0.04), paint("#fff2b0"), 1.48, 0.74, 0, s);
    mesh(box(0.1, 0.14, 1, 0.04), paint("#c4302b"), -1.48, 0.76, 0, s);
  } else {
    const c = paint("#fdf8ee"), o = paint("#ff8a2a");
    wheel(-1.1, 0.4, 0.66);
    wheel(1.1, 0.4, 0.66);
    mesh(box(3.5, 1.35, 1.4, 0.16), c, 0, 1.12, 0, s);
    mesh(box(3.52, 0.22, 1.42, 0.05), o, 0, 0.92, 0, s);
    mesh(box(0.7, 0.46, 1.44, 0.08), win, 1.18, 1.42, 0, s);
    mesh(box(0.1, 0.18, 1, 0.04), paint("#fff2b0"), 1.75, 0.72, 0, s);
  }
  g.add(fuse(s, { roughness: 0.32, clearcoat: 0.9 }));
  return g;
}
var createShipFilm = makeFilm([0.05, 0.13, 0.22], (d) => {
  const { say, fade, step, u, t, tall, seed, mix: mix3, clamp: clamp3 } = d, put = (x, y, ...a) => d.put(x, y + (step < 3 ? 0.42 : 0), ...a), K = tall ? 0.74 : 1, W = "#4fb8ff", IR = "#aeb6be", WD = "#e2b074", grid = (hole, up = 0) => {
    for (let i = 0; i < 15; i++) for (let j = 0; j < 7; j++) {
      const x = (i - 7) * 0.44, y = 1 - j * 0.44;
      if (hole(x, y)) continue;
      put((x + Math.sin(t * 2 + i * 3 + j) * 0.03) * K, y + up + Math.cos(t * 2.3 + i + j * 2) * 0.03, 0, 0.17 * K, W, "Water");
    }
  }, body = (x0, x1, y0, y1, c, n, gap = 0.36) => {
    for (let x = x0; x <= x1 + 0.01; x += gap) for (let y = y0; y <= y1 + 0.01; y += gap) put(x * K, y, 0.1, 0.165 * K, c, n);
  };
  if (step === 0) {
    const s = Math.sin(t * 1.6) * 0.03;
    grid((x, y) => Math.abs(x) < 0.8 && y > -0.75);
    body(-0.54, 0.54, -0.55 + s, 1.6 + s, WD, "Wood");
    const k = fade(u - 2);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) put((-0.5 + i * 0.25) * K, -1.15 + (t * 0.5 + j * 0.5) % 1 * 0.45, 0.6, 0.06 * k, "#ffe27a", "Push of the water");
    say(0, ["Deep water pushes harder", "so the push from below wins"], 0, -2.05);
  }
  if (step === 1) {
    grid((x, y) => Math.abs(x) < 0.8 && y > -0.75);
    body(-0.54, 0.54, -0.55, 1.6, WD, "Wood");
    const k = fade(u - 1.5, 2);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) put(mix3((i - 1.5) * 0.44, 4.1 + (i - 1.5) * 0.42, k) * K, mix3(0.9 - j * 0.44, 0.7 - j * 0.44, k), 0.3, 0.17 * K, "#8fe0ff", "Water that had to go");
    say(0, "The water that had to go weighs as much as the wood", 0, -2.05);
  }
  if (step === 2) {
    const k = fade(u - 2, 2.5), lvl = 1;
    if (k < 0.02) {
      grid((x, y) => Math.abs(x) < 0.5 && y < -0.8);
      body(-0.27, 0.27, -1.75, -1.1, IR, "Iron", 0.27);
    } else {
      const w = mix3(0.4, 2.1, k);
      grid((x, y) => Math.abs(x) < w + 0.15 && y > -0.35 * k - 0.2);
      for (let i = 0; i <= 18; i++) {
        const x = mix3(-w, w, i / 18);
        put(x * K, mix3(-1.2, -0.3, k), 0.1, 0.13 * K, IR, "Iron");
      }
      for (const q of [-1, 1]) for (let j = 1; j < 7; j++) put(q * w * K, mix3(-1.2, -0.3, k) + j * 0.25 * k, 0.1, 0.13 * K, IR, "Iron");
    }
    say(0, k < 0.02 ? "A lump of iron makes little room" : ["The same iron as a ship makes much room", "so much water pushes back"], 0, -2.05);
  }
  if (step === 3) {
    const a = u * 0.8 % 1, s = Math.sin(clamp3(a * 1.2, 0, 1) * 3.14), O = "#ffb03a";
    for (let i = 0; i < 15; i++) put((-3 + i * 0.3) * K, -1.2, 0, 0.13 * K, O, "Oil");
    for (let j = 0; j < 6; j++) if (j < 5 - s * 3) put(-3 * K, -0.9 + j * 0.3, 0, 0.13 * K, O, "Oil");
    for (let x = 0; x < 7; x++) for (let j = 0; j < 2; j++) put((1 + x * 0.3) * K, -0.9 + j * 0.3 + s * 0.06, 0, 0.13 * K, O, "Oil");
    for (let x = 0; x < 7; x++) put((1 + x * 0.3) * K, -0.25 + s * 0.08, 0, 0.16 * K, IR, "Piston");
    put(-3 * K, 0.72 - s * 0.9, 0, 0.18 * K, IR, "Piston");
    for (let i = 0; i < 7; i++) put((1 + i * 0.3) * K, 0.15 + s * 0.08 + (t * 0.7 + i * 0.13) % 1 * 0.5, 0.3, 0.06, "#ffe27a", "Push of the oil");
    put(-3 * K, 1.35 - s * 0.9, 0.3, 0.06, "#ffe27a", "Your push");
    say(0, "The same squeeze everywhere in the oil", 0, 1.95);
    say(1, ["Seven times the area, seven times the force", "but only a seventh of the way"], 0, -2.05);
  }
}, { zoom: 1.3 });

// app/labs/ship-physics.js
var WATER = { fresh: 1, sea: 1.025, dead: 1.24 };
var HULL = { L: 4, B: 2, H: 1.9, m: 4, kg: 0.55, line: 1.5 };
var BAYS = [-1.35, -0.45, 0.45, 1.35];
var CH = 0.5;
var FLOOR = 0.16;
var draught = (m, rho = 1) => m / (rho * HULL.L * HULL.B);
function trim(loads, rho = 1) {
  let m = HULL.m, mx = 0, mz = HULL.m * HULL.kg;
  for (const c of loads) {
    m += c.m;
    mx += c.m * BAYS[c.bay];
    mz += c.m * (FLOOR + CH * (c.row + 0.5));
  }
  const d = draught(m, rho), KG2 = mz / m, GM = d / 2 + HULL.L ** 2 / (12 * d) - KG2, a = Math.atan(mx / (m * GM));
  return { m, d, a, GM, sunk: GM <= 0 || d + HULL.L / 2 * Math.abs(Math.tan(a)) > HULL.H, line: Math.abs(d * rho - HULL.line) < 1e-6 && Math.abs(mx) < 1e-6 };
}
var NEED = HULL.line * HULL.L * HULL.B - HULL.m;
function solve(ms) {
  let best = null;
  const n = ms.length, w = Array(n).fill(-1), go = (i, sum, mx, k, c) => {
    if (sum > NEED || best && k >= best.k) return;
    if (sum === NEED && Math.abs(mx) < 1e-6) {
      best = { k, w: [...w] };
      return;
    }
    if (i === n) return;
    for (let b = 0; b < 4; b++) if (c[b] < 3) {
      w[i] = b;
      c[b]++;
      go(i + 1, sum + ms[i], mx + ms[i] * BAYS[b], k + 1, c);
      c[b]--;
      w[i] = -1;
    }
    go(i + 1, sum, mx, k, c);
  };
  go(0, 0, 0, 0, [0, 0, 0, 0]);
  return best;
}
var SETS = [[4, 3, 2, 2, 1, 1], [3, 3, 2, 2, 1, 1], [4, 3, 3, 1, 1, 2], [3, 3, 3, 2, 1, 1], [4, 2, 2, 1, 1, 1], [3, 2, 2, 2, 1, 1], [4, 4, 3, 2, 1, 1]].map((s) => ({ s, best: solve(s) })).filter((q) => q.best);
var CUBES = { wood: { name: "Pine wood", m: 0.5, v: 1 }, ice: { name: "Ice", m: 0.92, v: 1 }, iron: { name: "Iron", m: 4, v: 4 / 7.87 } };
var PUSH = 200;
var A1 = 10;
var STROKE = 20;
var UP = 10;
var G = 9.81;
var PISTONS = [100, 400, 800];
var JOBS = [{ key: "bike", name: "Motorbike", m: 200, best: 100 }, { key: "car", name: "Small car", m: 800, best: 400 }, { key: "van", name: "Van", m: 1600, best: 800 }];
var need = (m, A2) => m * G * A1 / A2;
var strokes = (A2) => Math.ceil(UP * A2 / (A1 * STROKE) - 1e-9);
var PERFECT = JOBS.reduce((a, j) => a + strokes(j.best), 0);

// app/labs/ship-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Water pushes up exactly as hard as the water weighs that had to make room. If that is enough to carry the thing, it floats.</p></div>
<div><h3>How the rounds work</h3><p><b>Sink or float:</b> put wood, ice and iron in the full tank. The jug weighs the water that runs out. Then the same iron becomes a ship.</p><p><b>Load the ship:</b> put containers in so that the ship lies level and exactly at its white line. Load one side too much and it turns over.</p><p><b>Lift a van:</b> the elephant pushes with 200 newtons, not more. Choose the wide piston. Too small does not move, too big needs many pushes.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Sink the ship on purpose.</b> A 4 kg container far out is enough.</li><li><b>Find the way with the fewest containers.</b></li><li><b>Read the scale on the side</b> in the river, the sea and the Dead Sea.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does a steel ship float and a steel nail sink?</li><li>Ice floats with 92 % under water. What does that mean for an iceberg?</li><li>Do we get work for free from the lift? Compare force and way on both sides.</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>All of this is safe: a bowl, a kitchen scale, modelling clay as a ball and as a boat, coins as cargo. Two syringes of different width and a tube make the lift. Dry the floor, wet floors are slippery.</p></div>
<div><h3>Where it fits</h3><p>Grade 5: matter and its properties (NGSS 5-PS1-3). AP Physics 1, unit 8: fluids. In Georgia: grade 8, pressure and Archimedes’ force, and exam section 5.</p></div>
<div><h3>What is real and what is simplified</h3><p>Depth, tilt and the moment when the ship turns over are calculated with the formulas shipbuilders use for small angles. The ship is a simple box. In the lift nothing gets lost by rubbing. The van, 1600 kg, is a small model that carries its real weight.</p></div>`;
var LEARNED = ["The push of the water equals the weight of the water pushed away.", "A ship floats higher in salt water, because salt water is heavier.", "In a hydraulic lift you push less, but further."];
var ASK = [
  { q: "Why does a steel ship float?", right: "It makes room for a lot of water", wrong: ["Steel is lighter in water", "The engine holds it up"], why: "The hollow ship pushes away as much water as it weighs, long before the water reaches the rim." },
  { q: "A ship sails from the river into the sea. What changes?", right: "It rises a little", wrong: ["It goes deeper", "Nothing"], why: "One litre of sea water weighs 1.025 kg. Less of it is enough to carry the ship." },
  { q: "The wide piston has 40 times the area. What do you pay?", right: "40 times the way", wrong: ["40 times the force", "Nothing at all"], why: "Force times way stays the same on both sides. The lift does not give work for free." }
];
var LV = 2.6;
var KG = (i) => `${i.toFixed(2)} kg`;
var ship_lab_default = kitLab({
  id: "ship",
  title: "Load the ship",
  blurb: "Iron sinks. So why does an iron ship float?",
  topic: "Floating, pressure, lift",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createShipFilm, at: [8, 17, 27], end: 37, captions: [[0, "Water presses from all sides. Deeper down it presses harder, so the push from below is stronger than the one from above."], [8, "The block took the place of some water. That water weighs exactly as much as the floating block."], [17, "A lump of iron makes room for little water and sinks. Beaten into a ship, the same iron makes room for much more."], [27, "Oil passes the squeeze on to every spot. A wide piston gets a big force, but moves only a little."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T2.Group(), GW = new T2.Group(), GL = new T2.Group(), pool = makePool(7.6, 3.1, 2.6), jug = makeJug(), spout = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 110, puffs: 40, drops: 160 }), pour = makePour(GW, "#5fd0ea"), ship = makeShip(HULL), W = V2(), L0 = V2(), P1 = V2(), P2 = V2();
    pour.m.material.emissiveIntensity = 0.55;
    group.add(B);
    B.add(GW, GL);
    GW.add(pool.g, jug.g, spout, ship.g);
    jug.g.position.set(5, 0, 0);
    {
      const m = new T2.Mesh(new T2.CylinderGeometry(0.16, 0.16, 0.9, 20, 1, true, 0, Math.PI).rotateZ(-Math.PI / 2 - 0.12).translate(0.42, 0, 0), new T2.MeshStandardMaterial({ color: "#cfd8de", metalness: 1, roughness: 0.2, side: T2.DoubleSide }));
      m.rotation.x = Math.PI / 2;
      m.position.set(3.75, LV + 0.02, 0);
      spout.add(m);
    }
    const cubes = {}, show = {}, tags = {};
    for (const k in CUBES) {
      const s = Math.cbrt(CUBES[k].v), g = makeCube(k, s), t = label(0.55, 460, 88);
      t.position.y = s + 0.42;
      g.add(t);
      t.say(KG(CUBES[k].m));
      H.add("b-" + k, g, { kind: "drop", name: CUBES[k].name, mouth: s });
      const q = makeCube(k, s);
      q.visible = false;
      GW.add(q);
      cubes[k] = { s, q };
    }
    const press = makePress(PISTONS), cars = {}, big = label(0.72, 900, 92), lev = new T2.Group();
    GL.add(press.g);
    JOBS.forEach((j) => {
      cars[j.key] = makeCar(j.key);
      GL.add(cars[j.key]);
    });
    GL.add(big);
    lev.userData = { mouth: 1, hit: [0.55, 2.2] };
    H.add("lever", lev, { kind: "tap", name: "Push here", contact: false });
    const cargo = [...Array(7)].map((_, i) => {
      const by = {}, g = new T2.Group();
      for (const m of [1, 2, 3, 4]) {
        by[m] = makeContainer(m);
        by[m].visible = false;
        g.add(by[m]);
      }
      g.userData = { mouth: 0.5, hit: [0.5, 0.6] };
      const it = H.add("c" + i, g, { kind: "drop", name: "Container", mouth: 0.5 });
      return { i, it, by, m: 1, loc: null };
    });
    let now = null, y = 0, vy = 0, wet = false, out = 0, goal = 0, morph = 0, water = "fresh", set = null, d = 0.5, a = 0, moves = 0, sinks = 0, okT = 0, sunk = 0, ji = 0, ai = 0, up = 0, st = 0, run = 0, total = 0, bad = 0, sc = 1, quay = [], shipIn = 0;
    const sink = () => S.mode === "sink", load = () => S.mode === "load", lift = () => S.mode === "lift", loads = () => cargo.filter((q) => q.loc).map((q) => ({ m: q.m, bay: q.loc.bay, row: q.loc.row })), T0 = () => trim(loads(), WATER[water]), job = () => JOBS[ji], F = () => need(job().m, PISTONS[ai]);
    const vis = () => {
      GW.visible = !lift();
      GL.visible = lift();
      jug.g.visible = spout.visible = sink();
      JOBS.forEach((j, i) => {
        cars[j.key].visible = i === ji;
      });
      ship.g.visible = load() || morph > 0.5;
      if (load()) {
        morph = 1;
        shipIn = 1;
      }
    }, seaTint = () => pool.tint(...{ fresh: ["#5fd0e0", "#0e5f8c"], sea: ["#3fb3dc", "#0a3f86"], dead: ["#7fe0cf", "#1b7f7c"] }[water]);
    const reset = () => {
      for (const k in cubes) cubes[k].q.visible = false;
      now = null;
      out = goal = 0;
      jug.set(0);
      pool.level = LV;
      wet = false;
    }, dip = (k) => {
      reset();
      now = k;
      y = LV + 0.15;
      vy = 0;
      cubes[k].q.visible = true;
    }, rows = () => {
      for (let b = 0; b < 4; b++) cargo.filter((q) => q.loc?.bay === b).sort((p, q) => p.loc.row - q.loc.row).forEach((q, r) => {
        q.loc.row = r;
      });
    }, home = () => {
      cargo.forEach((q, i) => {
        q.loc = null;
      });
    }, tapPump = () => {
      if (S.phase !== "pump") return;
      if (F() > PUSH + 0.5) {
        bad++;
        S.shake = 0.6;
        c.sound.pop(110, 0.16, 0.6);
        c.note(`You would need ${Math.round(F())} N.`, 3);
        return;
      }
      run = Math.min(run + 4, 8);
    };
    const mw = (x, yy, z = 0) => GW.localToWorld(W.set(x, yy, z)), deckY = (q) => FLOOR + CH * q.loc.row;
    return {
      first: "sink",
      views: (q) => q,
      modes: { sink() {
        water = "fresh";
        morph = 0;
        shipIn = 0;
        d = 0;
        a = 0;
        reset();
        seaTint();
        vis();
        c.go("wood");
      }, load() {
        water = "fresh";
        seaTint();
        set = SETS[Math.random() * SETS.length | 0];
        if (!c.runs.some((r) => r.k === "load")) set = SETS[0];
        cargo.forEach((q, i) => {
          q.m = set.s[i] || 0;
          for (const m in q.by) q.by[m].visible = +m === q.m;
          q.loc = null;
        });
        moves = 0;
        sinks = 0;
        sunk = 0;
        okT = 0;
        d = 0.5;
        a = 0;
        pool.level = 2.2;
        now = null;
        for (const k in cubes) cubes[k].q.visible = false;
        vis();
        c.go("load");
      }, lift() {
        ji = 0;
        ai = 0;
        up = 0;
        total = 0;
        bad = 0;
        st = 0;
        run = 0;
        press.pick(0);
        vis();
        c.go("betL");
      } },
      phases: {
        wood: { step: 1, enter: () => {
          reset();
          vis();
        }, items: ["b-wood"], next: () => ({ key: "b-wood", to: tank() }), hint: "The tank is full to the brim. Put the wood in.", stuck: "Drag the wood into the water." },
        woodIn: { step: 1, quiet: true, hint: () => S.t < 3 ? "Look at the jug." : "The water that ran out weighs as much as the wood!" },
        ice: { step: 2, enter: () => reset(), items: ["b-ice"], next: () => ({ key: "b-ice", to: tank() }), hint: "Now the ice. It weighs 0.92 kg.", stuck: "Drag the ice into the water." },
        iceIn: { step: 2, quiet: true, hint: () => S.t < 3 ? "Look at the jug." : "0.92 kg again. And 92 % of the ice is under water." },
        betI: { step: 3, enter: () => reset(), items: ["b-iron"], hint: "A lump of iron, 4 kg. How much water will it push out?", buttons: [["4 kg", c.bet("a1", 0, "iron")], ["About half a kilogram", c.bet("a1", 1, "iron")], ["Nothing", c.bet("a1", 0, "iron")]] },
        iron: { step: 3, items: ["b-iron"], next: () => ({ key: "b-iron", to: tank() }), hint: "Drop it in!", stuck: "Drag the iron into the water." },
        ironIn: { step: 3, quiet: true, hint: () => S.t < 2.6 ? "Whoa!" : "It makes room for only 0.51 kg of water. That cannot carry 4 kg." },
        betS: { step: 4, enter: () => reset(), hint: "We beat the same 4 kg of iron into a ship. What happens?", buttons: [["It sinks again", c.bet("right", 0, "beat")], ["It floats on top", c.bet("right", 1, "beat")]] },
        beat: { step: 4, quiet: true, enter: () => {
          morph = 1e-3;
          S.hit = 0;
        }, hint: () => shipIn < 1 ? "Clang, clang, clang!" : "It floats. 4 kg of ship, 4 kg of water pushed away." },
        load: { enter: vis, items: () => cargo.filter((q) => q.m).map((q) => "c" + q.i), next: () => {
          const w = set.best.w, q = cargo.find((q2, i) => q2.m && (w[i] ?? -1) >= 0 && !(q2.loc?.bay === w[i]));
          if (!q || loads().length && cargo.some((q2, i) => q2.loc && q2.loc.bay !== w[i])) {
            const e = cargo.find((q2, i) => q2.loc && q2.loc.bay !== w[i]);
            if (e) return { key: "c" + e.i, to: tgt(e).find((t) => t.bay === -1) };
          }
          if (!q) return null;
          const order = cargo.filter((q2, i) => q2.m && w[i] >= 0 && !q2.loc).sort((p, q2) => {
            const f = (r) => {
              const z = trim([...loads(), { m: r.m, bay: w[r.i], row: 0 }]);
              return z.sunk ? 9 : Math.abs(z.a);
            };
            return f(p) - f(q2);
          })[0];
          return { key: "c" + order.i, to: tgt(order).find((t) => t.bay === w[order.i]) };
        }, hint: () => {
          const z = T0(), left = NEED - (z.m - HULL.m);
          return Math.abs(z.a) > 0.1 ? "Careful, it leans! Put weight on the other side." : left > 0 ? `Down to the white line: ${left} kg to go. Keep it level.` : left < 0 ? "Too deep! Take something off." : "The weight is right. Now make it level.";
        }, stuck: "Drag a container into the ship." },
        over: { quiet: true, items: [], hint: "Too much on one side!" },
        betW: { items: [], hint: "Loaded! Now it sails from the river into the sea. Does it lie …", buttons: [["higher", c.bet("right", 1, "sea")], ["as before", c.bet("right", 0, "sea")], ["deeper", c.bet("right", 0, "sea")]] },
        sea: { quiet: true, items: [], enter: () => {
          water = "sea";
          seaTint();
          pool.splash(-2, 1);
        }, hint: "1.46 instead of 1.50. Sea water is heavier, so less of it is enough." },
        dead: { quiet: true, items: [], enter: () => {
          water = "dead";
          seaTint();
          pool.splash(2, 1);
        }, hint: "And in the very salty Dead Sea: 1.21. That is why people float there with a newspaper." },
        betL: { enter: vis, hint: "The elephant pushes with 200 N. The small car weighs almost 8000 N. Can it lift the car?", buttons: [["Yes, with oil and a trick", c.bet("right", 1, "pick")], ["Never", c.bet("right", 0, "pick")]] },
        pick: { hint: () => `${job().name}, ${job().m} kg. Which piston lifts it with 200 N, and with few pushes?`, buttons: PISTONS.map((p, i) => [`${p} cm²`, () => {
          ai = i;
          press.pick(i);
          up = 0;
          c.sound.pop(420, 0.08, 0.8);
          vis();
          c.go("pump");
        }]) },
        pump: { items: ["lever"], next: () => ({ key: "lever", to: { x: H.items.lever.home.x, z: H.items.lever.home.z, top: 3, r: 0.6, bottom: () => 2, label: "the lever" }, go: tapPump }), hint: () => F() > PUSH + 0.5 ? "It does not move. Take a wider piston." : `Push, push, push! ${up.toFixed(1)} of 10 cm.`, buttons: () => [["Other piston", () => {
          run = 0;
          c.go("pick");
        }], ["Push!", tapPump, true]], stuck: "Press the red knob." },
        high: { quiet: true, hint: () => `10 cm! ${Math.round(F())} N lifted ${Math.round(job().m * G)} N.` },
        done: { items: () => load() ? cargo.filter((q) => q.m && q.loc).map((q) => "c" + q.i) : [] }
      },
      targets: (i) => i.key[0] === "b" ? [tank()] : i.key[0] === "c" ? tgt(cargo[+i.key.slice(1)]) : [],
      refuse(i, t) {
        if (i.key[0] !== "c") return "";
        const q = cargo[+i.key.slice(1)];
        if (q.loc && cargo.some((p) => p.loc?.bay === q.loc.bay && p.loc.row > q.loc.row)) return "Take the upper one first.";
        if (t?.bay >= 0 && cargo.filter((p) => p !== q && p.loc?.bay === t.bay).length > 2) return "No more room there.";
        return "";
      },
      onDrop(i, t) {
        if (i.key[0] === "b") {
          const k = i.key.slice(2);
          dip(k);
          c.go(k === "wood" ? "woodIn" : k === "ice" ? "iceIn" : "ironIn");
          return;
        }
        const q = cargo[+i.key.slice(1)];
        q.loc = t.bay >= 0 ? { bay: t.bay, row: 9 } : null;
        rows();
        moves++;
        if (t.bay >= 0) {
          c.sound.pop(150 + 30 * (5 - q.m), 0.2, 0.7);
          pool.splash(BAYS[t.bay], 0.35 * q.m, 0.9);
          mw(BAYS[t.bay], pool.level, 1.1);
          fx.splash(W.x, W.y, W.z, 8 + 5 * q.m, 1.6);
        }
        okT = 0;
        c.refresh();
      },
      onTap: () => tapPump(),
      layout(q) {
        const v = S.mode || "sink", s = sc = q ? v === "lift" ? 0.56 : v === "sink" ? 0.56 : 0.62 : 1;
        B.scale.setScalar(s);
        B.position.set(0, 0, 0);
        const items = {};
        if (v === "lift") {
          GL.position.set(q ? -0.1 : 0.9, 0, 0);
          const x = GL.position.x;
          items.lever = [(x + press.X0) * s, 0.02, 0.4 * s];
        } else if (v === "load") {
          GW.position.set(q ? 0 : -3.1, 0, q ? -0.6 : 0);
          quay = cargo.map((_, i) => q ? [(i % 7 - 2.5) * 0.8 * s * 1.45, 2.3, 0] : [1.35 + i % 3 * 0.98, i < 3 ? 0.1 : 1.7, 0]);
          quay.forEach((p, i) => {
            items["c" + i] = p;
          });
        } else {
          GW.position.set(q ? -1 : -3.3, 0, 0);
          for (const k in CUBES) items["b-" + k] = q ? [0.4, 2.5] : [3.75, 1.3];
        }
        Object.values(H.items).forEach((i) => {
          i.model.scale.setScalar(s * (i.key[0] === "c" ? 1 : 1));
          i.hit.scale.setScalar(s);
        });
        return { items, elephant: q ? v === "lift" ? [0.5, -2.3, 1.9, 0.5] : [0.46, 2.3, v === "sink" ? -1.9 : -2.2, -0.4] : v === "lift" ? [1, -5.2, 0.7, 0.55] : [1, 7, 0.1, -0.62], frame: { tall: q ? 5.6 : 6.6, wide: q ? 6.6 : 15.2, lift: q ? 1.9 : 2.7, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        if (!lift()) {
          ship.tick(f);
          if (now) {
            const { s, q } = cubes[now], m = CUBES[now].m, sub = clamp2(LV + pool.at(0) * 0.3 - y, 0, s) * s * s;
            for (let k = 0; k < 3; k++) {
              const h = f / 3;
              vy += (-11 + 11 * sub / m - vy * (sub > 0 ? 5.5 : 0)) * h;
              y += vy * h;
            }
            if (!wet && y < LV) {
              wet = true;
              const big2 = m > 1 ? 2.6 : 1;
              pool.splash(0, 1.5 * big2, 0.6);
              mw(0, LV, 0.5);
              fx.splash(W.x, W.y, W.z, 26 * big2, 2.4 + big2 * 0.5);
              c.sound.pop(260 / big2, 0.25, 0.8);
              c.sound.hiss(0.05, 900);
            }
            if (y < 0.03) {
              if (vy < -0.4) {
                c.sound.pop(70, 0.4, 0.5);
                S.shake = 0.5;
                mw(0, 0.2, 0.6);
                fx.steam(W.x, W.y, W.z, 8, 0.5, 1.2, "#dff6ff", 0.6);
              }
              y = 0.03;
              vy = 0;
            }
            q.position.set(0, y, 0);
            q.rotation.z = Math.sin(t * 1.3) * 0.03 * (y > 0.1 ? 1 : 0) - pool.slope(0) * 0.5;
            goal = Math.max(goal, Math.min(s ** 3, Math.min(m, sub)));
            if (now === "iron" && y > 0.04 && y < LV - 0.8 && Math.random() < f * 30) {
              mw((Math.random() - 0.5) * 0.6, y + s, 0.4);
              fx.steam(W.x, W.y, W.z, 1, 0.22, 1.6, "#e6fbff", 0.2);
            }
          }
          if (morph > 0 && sink()) {
            if (morph < 1) {
              morph = Math.min(1, morph + f / 2.4);
              const n = Math.floor(morph * 4);
              if (n > S.hit) {
                S.hit = n;
                c.sound.pop(900 - n * 120, 0.3, 1.6);
                mw(0, 4, 0.6);
                fx.spark(W.x, W.y, W.z, 46, 3, "#ffd98a");
              }
              ship.g.visible = morph > 0.5;
              cubes.iron.q.visible = morph <= 0.5;
              cubes.iron.q.position.set(0, 3.7, 0);
              cubes.iron.q.scale.set(1 + morph * 3, 1 - morph * 1.5, 1 + morph * 2);
              d = -0.8;
            } else {
              shipIn = Math.min(1, shipIn + f / 2.2);
              const e = ease(shipIn);
              d = mix2(-0.8, 0.5, e);
              if (d > 0) {
                goal = d * 8;
                if (!wet) {
                  wet = true;
                  pool.splash(0, 1.4, 1.6);
                  mw(0, LV, 1);
                  fx.splash(W.x, W.y, W.z, 50, 2.4);
                  c.sound.pop(150, 0.25, 0.7);
                }
              }
            }
          }
          if (morph >= 0.5) {
            cubes.iron.q.scale.setScalar(1);
          }
          if (sink()) {
            out = Math.min(goal, out + Math.max((goal - out) * damp2(1.5, f), (goal - out > 1e-3 ? 0.1 : 0) * f));
            if (goal - out < 6e-3) out = goal;
            jug.set(out);
            const fl = goal - out;
            if (fl > 0.01) {
              P1.set(4.62, LV - 0.05, 0);
              P2.set(5, 0.62 + out / 2.01, 0);
              pour.show(P1, P2, clamp2(0.03 + fl * 0.1, 0.03, 0.17), "#8fe3f4");
              c.sound.hiss(0.03, 1400);
            } else {
              pour.hide();
              c.sound.hiss(0, 900);
            }
          } else pour.hide();
          if (load()) {
            const z = T0();
            if (p === "over") {
              sunk += f;
              a += (Math.sign(S.lean) * 0.95 - a) * damp2(1.6, f);
              d += (sunk > 0.8 ? 2.1 : 1.2 - d * 0.2 - d) * damp2(1.3, f) * (sunk > 0.8 ? 1 : 1);
              if (Math.random() < f * 26) {
                mw(-Math.sign(S.lean) * -1.2 + Math.random() - 0.5, 0.8 + Math.random(), 0.8);
                fx.steam(W.x, W.y, W.z, 1, 0.3, 1.8, "#e6fbff", 0.3);
              }
              if (sunk > 3.6) {
                home();
                sunk = 0;
                a = 0;
                d = -0.6;
                pool.splash(0, 2, 1);
                c.go("load");
              }
            } else {
              d += (z.d - d) * damp2(2.6, f);
              a += (z.a - a) * damp2(2.2, f);
              if (p === "load" && z.sunk && S.t > 0.3 && !H.busy) {
                S.lean = -z.a || 0.01;
                sinks++;
                pool.splash(-Math.sign(S.lean) * 1.6, 3, 0.7);
                mw(-Math.sign(S.lean) * 1.6, pool.level, 1);
                fx.splash(W.x, W.y, W.z, 80, 3.4);
                c.sound.pop(90, 0.4, 0.5);
                c.chord(false);
                S.lean = -z.a;
                c.go("over");
              } else if (p === "load" && z.line && !H.busy && !H.held) {
                okT += f;
                if (okT > 1.1) {
                  c.chord(true, 587);
                  mw(0, 3.6, 0.6);
                  fx.spark(W.x, W.y, W.z, 70, 3, "#ffd34d");
                  c.go("betW");
                }
              }
            }
            if (p === "sea" && S.t > 4.6) c.go("dead");
            if (p === "dead" && S.t > 5) {
              const n = loads().length;
              c.addRun({ k: "load", n: moves, s: sinks });
              c.win({ load: 1, moves, sinks, n, best: set.best.k });
            }
          }
          const by = pool.level - d + pool.at(0) * 0.5;
          ship.g.position.set(0, by, 0);
          ship.g.rotation.z = p === "over" ? a : -a - pool.slope(0) * 0.25 + Math.sin(t * 1.1) * 6e-3;
          ship.g.updateMatrixWorld();
          pool.hole(0, ship.g.visible && p !== "over" && d > 0.02 ? 1.96 * Math.cos(a) : 0, 0.96);
          cargo.forEach((q, i) => {
            const it = q.it;
            if (q.loc) {
              ship.g.localToWorld(W.set(BAYS[q.loc.bay], deckY(q), 0.28));
              it.home.copy(W);
              if (H.held !== it && H.busy !== it) it.pos.copy(W);
              it.model.rotation.z = H.held === it ? 0 : ship.g.rotation.z;
            } else if (quay[i]) {
              it.home.set(quay[i][0], quay[i][2] || 0, quay[i][1]);
              it.model.rotation.z = 0;
            }
          });
          if (Math.random() < f * 0.5) pool.splash((Math.random() - 0.5) * 6, 0.1, 0.6);
          pool.tick(f, t);
        } else {
          const ok = F() <= PUSH + 0.5;
          if (p === "pump" && run > 0 && ok) {
            st += f * 6.5;
            if (st >= 1) {
              st -= 1;
              run--;
              total++;
              up = Math.min(UP, up + STROKE * A1 / PISTONS[ai]);
              c.sound.pop(180 + up * 26, 0.1, 0.7);
              c.refresh();
              if (up >= UP - 1e-6) {
                run = 0;
                st = 0;
                c.chord(true, 560 + ji * 70);
                GL.localToWorld(W.set(press.x, press.deck() + 1, 0.8));
                fx.spark(W.x, W.y, W.z, 60, 3, "#ffd34d");
                c.go("high");
              }
            }
          } else if (p === "pump") st = Math.max(0, st - f * 2);
          S.up = (S.up ?? 0) + (up - (S.up ?? 0)) * damp2(12, f);
          const push = run > 0 && ok ? Math.sin(st * Math.PI) : S.shake > 0 ? 0.02 + Math.sin(t * 60) * 0.012 : 0;
          press.tick(f, S.up, push, run > 0 && ok);
          const dk = press.deck();
          JOBS.forEach((j) => cars[j.key].position.set(press.x, dk, 0));
          big.position.set(press.x, dk + 2.25, 0.2);
          big.say(p === "high" ? `${Math.round(job().m * G)} N` : `${job().m} kg`);
          if (p === "high" && S.t > 2.4) {
            if (ji < 2) {
              ji++;
              up = 0;
              S.up = 0;
              vis();
              c.go("pick");
            } else {
              c.addRun({ k: "lift", n: total });
              c.win({ lift: 1, total, bad });
            }
          }
        }
        S.shake = Math.max(0, (S.shake || 0) - f);
        if (p === "woodIn" && S.t > 6.5) c.go("ice");
        if (p === "iceIn" && S.t > 6.5) c.go("betI");
        if (p === "ironIn" && S.t > 6.4) c.go("betS");
        if (["woodIn", "iceIn", "ironIn"].includes(p) && S.t > 2.5 && !S["n" + p]) {
          S["n" + p] = 1;
          c.refresh();
        }
        if (S.t < 0.1) S["n" + p] = 0;
        if (p === "beat" && shipIn >= 1 && !S.fl) {
          S.fl = S.t;
          c.refresh();
        }
        if (p === "beat" && S.fl && S.t > S.fl + 4) {
          c.addRun({ k: "sink", n: 4 });
          c.win({ sink: 1 });
        }
        if (p !== "beat") S.fl = 0;
        stage.dim += (0.06 - stage.dim) * damp2(5, f);
        L0.set(lift() ? 2 : B.position.x + GW.position.x * sc, lift() ? 3 : 2, 0);
        return { look: p === "done" ? null : L0, wow: p === "ironIn" && S.t < 1.4 || p === "over" ? 0.8 : 0 };
      },
      over: (r) => r.sink ? "The same iron, and it floats!" : r.load ? r.moves <= r.best ? "Perfect loading. Not one move too many!" : `Loaded with ${r.moves} moves.` : r.total <= PERFECT ? `${r.total} pushes. Nobody can do it with fewer!` : `All three are up, with ${r.total} pushes.`,
      after: (r) => r.sink ? [["Load the ship", "load"], ["Lift a van", "lift"]] : r.load ? [["New cargo", "load"], ["Lift a van", "lift"]] : [["Fewer pushes", "lift"], ["Load the ship", "load"]],
      next: [["Load the ship", "Level, and to the line", "load", "load"], ["Lift a van", "With 200 newtons", "lift", "lift"], ["Why does it float?", "Inside the water", "film"]],
      card: (r) => r.sink ? { n: 4, unit: "kg", label: "of water pushed away by the ship", say: S.right ? "You knew that it floats." : "The shape decides how much water has to go.", bars: [{ name: "Lump of iron, 4 kg", v: 0.51, text: "0.51 kg", fill: "#9aa4ad" }, { name: "Ship of iron, 4 kg", v: 4, text: "4 kg", fill: "#4fb8ff", main: true }], ask: ASK[0] } : r.load ? { n: r.moves, unit: "", label: "moves until it lay level at the line", say: r.sinks ? "And the harbour divers had work to do." : "And it never turned over.", bars: [{ name: "River", v: 1.5, text: "1.50 dm", fill: "#5fd0e0", main: true }, { name: "Sea", v: 1.463, text: "1.46 dm", fill: "#3f9be0" }, { name: "Dead Sea", v: 1.21, text: "1.21 dm", fill: "#37b3a0" }], ask: ASK[1] } : { n: r.total, unit: "", label: "pushes for motorbike, car and van", say: r.total <= PERFECT ? "You always took the right piston." : `${PERFECT} is the fewest possible.`, bars: [{ name: "Your push", v: 200, text: "200 N", fill: "#ffb03a" }, { name: "The van", v: 15696, text: "15 696 N", fill: "#ff7a3a", main: true }], ask: ASK[2] },
      stats: () => sink() ? [[now ? KG(CUBES[now].m) : morph > 0 ? "4.00 kg" : "–", "weight"], [KG(out), "water that ran out"], [now ? S.t > 3 ? `${Math.round(Math.min(1, CUBES[now].m / CUBES[now].v) * 100)} %` : `${Math.round(clamp2(LV - y, 0, cubes[now].s) / cubes[now].s * 100)} %` : morph ? `${Math.round(clamp2(d, 0, 2) / 1.9 * 100)} %` : "–", "under water"]] : load() ? ((z) => [[`${z.m} kg`, "ship and cargo"], [`${z.d.toFixed(2)} dm`, "depth, line at 1.50"], [`${Math.abs(Math.round(z.a * 57.3))}°`, "lean"]])(T0()) : [[`${Math.round(F())} N`, "needed, you have 200"], [`${up.toFixed(1)} cm`, "up"], [`${total}`, "pushes"]],
      chartEmpty: "Every ship and every van lands here.",
      row: (r) => r.k === "load" ? ["Load the ship", `${r.n}`, 300 / r.n, "#3f9be0"] : r.k === "lift" ? ["Lift a van", `${r.n}`, 6500 / r.n, "#ff9d2e"] : ["Sink or float", "4 kg", 100, "#5fd0e0"],
      debug: { loads, trim: () => T0(), pump: tapPump, best: () => set.best, put(i, b) {
        const q = cargo[i];
        q.loc = b < 0 ? null : { bay: b, row: 9 };
        rows();
        moves++;
        c.refresh();
      } }
    };
    function tank() {
      return { x: B.position.x + GW.position.x * sc, z: GW.position.z * sc + B.position.z, top: 3.1 * sc, bottom: () => LV * sc, r: 2.6 * sc, label: "the tank" };
    }
    function tgt(q) {
      const n = (b) => cargo.filter((p) => p !== q && p.loc?.bay === b).length, L = BAYS.map((x, b) => {
        ship.g.localToWorld(P1.set(x, FLOOR + CH * n(b), 0.28));
        const X = P1.x, Y = P1.y, Z = P1.z;
        return { bay: b, x: X, z: Z, top: Y + 0.2, bottom: () => Y, r: 0.45 * sc, place: true, label: ["far left", "left side", "right side", "far right"][b] };
      });
      if (q.loc) {
        const h = quay[q.i];
        L.push({ bay: -1, x: h[0], z: h[1], top: 0.5, bottom: () => 0, r: 0.5, place: true, label: "the quay" });
      }
      return L.filter((t) => t.bay < 0 || t.bay !== q.loc?.bay);
    }
  }
});
export {
  ship_lab_default as default
};
