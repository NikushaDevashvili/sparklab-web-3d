// app/labs/train-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, store, calm as calm2 } from "../core/util.js";
import { makeButton, makeGoggles } from "../core/kit.js";
import { createHands } from "../core/hands.js";
import { bigger } from "../core/motion.js";

// app/core/float.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, CREAM, INK } from "../core/kit.js";
import { onLang } from "../core/i18n.js";
var NORTH = "#e0453b";
var SOUTH = "#2f7fd0";
var steel = () => paint("#c9ced2", { metalness: 1, roughness: 0.24 });
var navy = () => paint("#23456e", { roughness: 0.36, clearcoat: 0.7 });
var dark = () => paint("#1b2126", { roughness: 0.5, clearcoat: 0.3 });
function createLoop(a, R, cy) {
  const L = 4 * a + 2 * Math.PI * R, bend = Math.PI * R, wrap = (s) => (s % L + L) % L;
  const at = (s) => {
    s = wrap(s);
    if (s < 2 * a) return { x: s - a, y: cy - R, ang: 0 };
    s -= 2 * a;
    if (s < bend) {
      const q2 = s / R;
      return { x: a + Math.sin(q2) * R, y: cy - Math.cos(q2) * R, ang: q2 };
    }
    s -= bend;
    if (s < 2 * a) return { x: a - s, y: cy + R, ang: Math.PI };
    s -= 2 * a;
    const q = Math.PI + s / R;
    return { x: -a + Math.sin(q) * R, y: cy - Math.cos(q) * R, ang: q };
  };
  const near = (x, y) => {
    let b = 0, d0 = 1e9;
    for (let s = 0; s < L; s += 0.12) {
      const p = at(s), d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < d0) {
        d0 = d;
        b = s;
      }
    }
    return b;
  };
  const g = new T.Group(), ring = (r, h) => {
    const s = new T.Shape(), go = (c, k) => {
      c.moveTo(-a, -k);
      c.lineTo(a, -k);
      c.absarc(a, 0, k, -Math.PI / 2, Math.PI / 2);
      c.lineTo(-a, k);
      c.absarc(-a, 0, k, Math.PI / 2, Math.PI * 1.5);
    };
    go(s, r);
    const p = new T.Path();
    go(p, h);
    s.holes.push(p);
    return s;
  };
  const band = mesh(new T.ExtrudeGeometry(ring(R + 0.34, R + 0.17), { depth: 1.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 40 }), navy(), 0, cy, -0.75, g);
  band.receiveShadow = true;
  const n = Math.round(L / 0.4), geo = box(L / n * 0.9, 0.17, 0.42, 0.03), M4 = new T.Matrix4(), q4 = new T.Quaternion(), Z = V(0, 0, 1), one = V(1, 1, 1);
  for (const [col, zs] of [[NORTH, [-0.46, 0.46]], [SOUTH, [0]]]) {
    const m = new T.InstancedMesh(geo, paint(col, { roughness: 0.3, clearcoat: 0.8 }), n * zs.length);
    m.castShadow = m.receiveShadow = true;
    let i = 0;
    for (const z of zs) for (let k = 0; k < n; k++) {
      const p = at((k + 0.5) * L / n);
      m.setMatrixAt(i++, M4.compose(V(p.x + Math.sin(p.ang) * 0.085, p.y - Math.cos(p.ang) * 0.085, z), q4.setFromAxisAngle(Z, p.ang), one));
    }
    m.frustumCulled = false;
    g.add(m);
  }
  for (const x of [-a, a]) {
    mesh(box(0.2, cy - R - 0.3, 1.1, 0.04), steel(), x, (cy - R - 0.3) / 2, 0, g);
    mesh(box(0.9, 0.12, 1.7, 0.05), dark(), x, 0.06, 0, g);
  }
  return { L, a, R, cy, at, near, wrap, model: g, top: 2 * a + bend + a };
}
function makeTrain() {
  const g = new T.Group(), r = paint("#e23a2e", { roughness: 0.26, clearcoat: 1 }), y = paint("#ffc93d", { roughness: 0.35, clearcoat: 0.6 }), k = paint("#23292e", { roughness: 0.4, clearcoat: 0.5 });
  const puck = mesh(box(1.7, 0.17, 1.12, 0.05), new T.MeshPhysicalMaterial({ color: "#171b1f", roughness: 0.5, clearcoat: 0.4, emissive: "#49c8ff", emissiveIntensity: 0 }), 0, 0.085, 0, g);
  const tray = mesh(box(1.86, 0.2, 1.16, 0.07), paint("#f7f4ec", { roughness: 0.85 }), 0, 0.27, 0, g);
  const boiler = mesh(new T.CylinderGeometry(0.36, 0.36, 1.05, 40), r, 0.28, 0.72, 0, g);
  boiler.rotation.z = Math.PI / 2;
  for (const x of [0, 0.52]) {
    const b = mesh(new T.CylinderGeometry(0.375, 0.375, 0.07, 40), y, x, 0.72, 0, g);
    b.rotation.z = Math.PI / 2;
  }
  const nose = mesh(new T.CylinderGeometry(0.33, 0.36, 0.08, 40), k, 0.84, 0.72, 0, g);
  nose.rotation.z = -Math.PI / 2;
  const lamp = mesh(new T.SphereGeometry(0.12, 24, 18), new T.MeshPhysicalMaterial({ color: "#fff3c0", emissive: "#ffd25a", emissiveIntensity: 0.7, roughness: 0.2 }), 0.88, 0.78, 0, g);
  lamp.scale.x = 0.6;
  mesh(box(0.66, 0.78, 0.84, 0.06), r, -0.58, 0.76, 0, g);
  mesh(box(0.82, 0.1, 1, 0.05), k, -0.58, 1.2, 0, g);
  for (const z of [-1, 1]) mesh(box(0.36, 0.32, 0.02, 0.04), paint("#d8f1ff", { roughness: 0.1, clearcoat: 1 }), -0.58, 0.9, z * 0.425, g).castShadow = false;
  for (const [x, s] of [[-0.58, 0.15], [0, 0.15], [0.5, 0.15]]) for (const z of [-1, 1]) {
    const w = mesh(new T.CylinderGeometry(s, s, 0.05, 32), y, x, 0.42, z * 0.56, g);
    w.rotation.x = Math.PI / 2;
  }
  mesh(turned([[0, 0], [0.13, 0, 0.02], [0.13, 0.22, 0.04], [0.27, 0.42, 0.03], [0.22, 0.43, 0.02], [0.1, 0.3]], 36), k, 0.36, 1.04, 0, g);
  const pale = new T.Color("#bfe9ff"), black = new T.Color("#171b1f"), white = new T.Color("#f7f4ec"), ice = new T.Color("#cfeaf7");
  g.userData = { mouth: 1.5, hit: [0.9, 1.45], funnel: 0.36, frost(c) {
    puck.material.color.lerpColors(black, pale, c * 0.55);
    puck.material.emissiveIntensity = c * 0.35;
    tray.material.color.lerpColors(white, ice, c);
  } };
  return g;
}
function makeNitrogen() {
  const g = new T.Group();
  mesh(turned([[0, 0], [0.42, 0, 0.06], [0.42, 1.02, 0.16], [0.2, 1.3, 0.06], [0.2, 1.52, 0.02], [0.25, 1.56, 0.02], [0.16, 1.56, 0.02], [0.15, 1.2]], 48), steel(), 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.428, 0.428, 0.62, 48, 1, true, -1.25, 2.5), new T.MeshPhysicalMaterial({ roughness: 0.5, map: print(512, 256, (q, w, h2) => {
    q.fillStyle = "#0f5fa8";
    q.fillRect(0, 0, w, h2);
    q.textAlign = "center";
    q.textBaseline = "middle";
    write(q, "−196 °C", w / 2, 100, 112, "#ffffff", 470);
    write(q, "NITROGEN", w / 2, 202, 62, "#d6efff", 460);
  }) }), 0, 0.55, 0, g).castShadow = false;
  const h = mesh(new T.TorusGeometry(0.27, 0.05, 12, 30, Math.PI), dark(), -0.4, 0.62, 0, g);
  h.rotation.z = Math.PI / 2;
  g.userData = { mouth: 1.56, hit: [0.55, 1.55] };
  return g;
}
function makeBlock(h, colour, label) {
  const g = new T.Group();
  mesh(box(1.5, h, 1, 0.04), paint(colour, { roughness: 0.6 }), 0, h / 2, 0, g);
  const f = mesh(new T.PlaneGeometry(1, Math.min(0.3, h * 0.86)), new T.MeshStandardMaterial({ roughness: 0.7, transparent: true, map: print(400, Math.round(400 * Math.min(0.3, h * 0.86)), (q, w, t) => {
    q.textAlign = "center";
    q.textBaseline = "middle";
    write(q, label, w / 2, t * 0.55, t * 0.84, "#ffffff", w * 0.94, 800);
  }) }), 0, h / 2, 0.504, g);
  f.castShadow = false;
  for (const s of [-1, 1]) {
    const r = mesh(new T.TorusGeometry(0.1, 0.025, 10, 28), steel(), s * 0.62, h / 2, 0.56, g);
    r.castShadow = false;
  }
  g.userData = { mouth: h + 0.2, hit: [0.75, Math.max(0.45, h)], h };
  return g;
}
function makeThermo() {
  const W = 1.55, H = 4.5, g = new T.Group(), lo = 1.02, hi = 3.5, Y = (t) => mix(lo, hi, clamp((t + 200) / 220, 0, 1)), c = document.createElement("canvas");
  c.width = 372;
  c.height = 1080;
  const q = c.getContext("2d"), tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  mesh(box(W + 0.1, H + 0.1, 0.16, 0.07), paint("#b9814c", { roughness: 0.5 }), 0, H / 2 + 0.1, -0.09, g);
  mesh(box(1.5, 0.12, 1, 0.05), dark(), 0, 0.06, 0, g);
  const f = mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, H / 2 + 0.1, 0, g);
  f.castShadow = f.receiveShadow = false;
  let last = null, now = null;
  onLang(() => {
    last = null;
    if (now) g.userData.set(...now);
  });
  const py = (y) => (1 - (y - 0.1) / H) * 1080;
  g.userData = { mouth: H, hit: [0.8, H], set(t, cold) {
    const v = Math.round(t), id = v + "|" + cold;
    if (id === last) return;
    last = id;
    now = [t, cold];
    q.fillStyle = "#fffdf6";
    q.fillRect(0, 0, 372, 1080);
    q.fillStyle = cold ? "#0f5fa8" : "#22333b";
    q.beginPath();
    q.roundRect(16, 16, 340, 150, 26);
    q.fill();
    q.textAlign = "center";
    q.textBaseline = "middle";
    write(q, (v < 0 ? "−" + -v : v) + " °C", 186, 96, 84, "#ffffff", 320);
    const b = py(Y(-180)), e = py(Y(-200));
    q.fillStyle = "#bfe6fb";
    q.fillRect(16, b, 340, e - b + 60);
    q.fillStyle = "#0f5fa8";
    q.fillRect(16, b - 4, 340, 8);
    q.fillStyle = "#e3e7e8";
    q.beginPath();
    q.roundRect(62, py(hi) - 34, 56, e - py(hi) + 60, 28);
    q.fill();
    q.beginPath();
    q.arc(90, e + 58, 58, 0, 7);
    q.fill();
    const col = cold ? "#1f7fd6" : "#e0342b";
    q.fillStyle = col;
    q.beginPath();
    q.arc(90, e + 58, 44, 0, 7);
    q.fill();
    const y = py(Y(t));
    q.fillRect(74, y, 32, e + 40 - y);
    q.textAlign = "left";
    for (const n of [20, 0, -100, -180]) {
      const k = py(Y(n));
      q.fillStyle = INK;
      q.fillRect(124, k - 3, 26, 6);
      write(q, n < 0 ? "−" + -n : n + "", 160, k + (n === -180 ? 44 : n ? 2 : 26), 72, n === -180 ? "#0b4a86" : INK, 190);
    }
    tex.needsUpdate = true;
  } };
  g.userData.set(20, false);
  return g;
}
function makeHold() {
  const g = new T.Group(), t = print(256, 64, (q, w, h) => {
    q.clearRect(0, 0, w, h);
    for (let i = 0; i < 15; i++) {
      const x = 14 + i * 16.3, r = q.createLinearGradient(x - 6, 0, x + 6, 0);
      r.addColorStop(0, "#7fe0ff00");
      r.addColorStop(0.5, "#d8f8ff");
      r.addColorStop(1, "#7fe0ff00");
      q.fillStyle = r;
      q.fillRect(x - 6, 0, 12, h);
    }
  }), m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, color: "#58d0ff", side: T.DoubleSide }), p = [0.5, 0, -0.5].map((z) => {
    const o = new T.Mesh(new T.PlaneGeometry(1.6, 1), m);
    o.position.z = z;
    g.add(o);
    return o;
  });
  g.userData = { set(h, k) {
    g.visible = k > 0.02 && h > 0.03;
    m.opacity = k;
    for (const o of p) {
      o.scale.y = h;
      o.position.y = -h / 2;
    }
  } };
  return g;
}
function createPinFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 160);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 1.05;
  s.add(stage.makeSky([0.2, 0.3, 0.56], 5));
  const d = new T.DirectionalLight("#ffe9c8", 2.6);
  d.position.set(-5, 8, 7);
  s.add(d);
  const world = new T.Group();
  s.add(world);
  const rows = [], N = 7;
  for (let i = 0; i < N; i++) for (const z of [-1.1, 0, 1.1]) rows.push(mesh(box(0.98, 0.42, 1, 0.05), paint(z ? NORTH : SOUTH, { roughness: 0.3, clearcoat: 0.8 }), i - (N - 1) / 2, -0.21, z, world));
  mesh(box(N + 0.1, 0.2, 3.5, 0.05), navy(), 0, -0.52, 0, world);
  for (const z of [-1.1, 0, 1.1]) {
    const l = mesh(new T.PlaneGeometry(0.6, 0.6), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: print(96, 96, (q) => {
      q.textAlign = "center";
      q.textBaseline = "middle";
      q.fillStyle = "#ffffff";
      q.font = "800 84px sans-serif";
      q.fillText(z ? "N" : "S", 48, 54);
    }) }), -3, 0.012, z, world);
    l.rotation.x = -Math.PI / 2;
    l.castShadow = false;
    l.raycast = () => {
    };
  }
  const lines = [], dots = [];
  for (let i = -3; i <= 3; i++) for (const sd of [-1, 1]) for (const [w, h] of [[0.36, 0.85], [0, 1.55]]) {
    const x = i * 0.92, c = new T.CatmullRomCurve3([V(x, 0, sd * (1.1 + w * 0.2 - 0.1)), V(x, h * 0.55, sd * (1 - w * 0.2)), V(x, h, sd * 0.55), V(x, h * 0.55, sd * (0.1 + w * 0.2)), V(x, 0, sd * (0.1 + w * 0.3))]), m = new T.Mesh(new T.TubeGeometry(c, 34, 0.034, 7), new T.MeshBasicMaterial({ color: "#7fe3ff", transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
    m.userData = { x, far: Math.abs(x) };
    world.add(m);
    lines.push(m);
  }
  const puck = new T.Group();
  world.add(puck);
  const body = mesh(new T.CylinderGeometry(1.35, 1.35, 0.42, 64), new T.MeshPhysicalMaterial({ color: "#20262c", roughness: 0.5, clearcoat: 0.4, transparent: true, opacity: 1 }), 0, 0.21, 0, puck);
  const rings = [], sparks = [];
  for (const [x, z] of [[-0.6, -0.55], [0.6, -0.55], [-0.6, 0.55], [0.6, 0.55], [0, 0]]) {
    const r = new T.Mesh(new T.TorusGeometry(0.26, 0.028, 8, 40), new T.MeshBasicMaterial({ color: "#ffd23a", transparent: true, opacity: 0, toneMapped: false, depthTest: false }));
    r.rotation.x = Math.PI / 2;
    r.position.set(x, 0.43, z);
    r.renderOrder = 7;
    puck.add(r);
    rings.push(r);
    for (let k = 0; k < 2; k++) {
      const e = new T.Mesh(new T.SphereGeometry(0.062, 14, 10), new T.MeshBasicMaterial({ color: "#fff6c8", transparent: true, opacity: 0, toneMapped: false, depthTest: false }));
      e.renderOrder = 8;
      e.userData = { x, z, k };
      puck.add(e);
      sparks.push(e);
    }
  }
  const pins = [];
  for (const [x, z] of [[-0.6, -0.55], [0.6, -0.55], [-0.6, 0.55], [0.6, 0.55], [0, 0]]) {
    const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1, 14), new T.MeshBasicMaterial({ color: "#c8f6ff", transparent: true, opacity: 0, toneMapped: false, depthTest: false }));
    p.position.set(x, 0, z);
    p.renderOrder = 6;
    puck.add(p);
    pins.push(p);
  }
  const arrow = (c) => {
    const g = new T.Group(), m = new T.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, depthTest: false }), a = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.8, 16), m), b = new T.Mesh(new T.ConeGeometry(0.24, 0.42, 24), m);
    a.position.y = 0.4;
    b.position.y = 1;
    g.add(a, b);
    a.renderOrder = b.renderOrder = 9;
    g.visible = false;
    world.add(g);
    g.userData.m = m;
    return g;
  }, push = arrow("#ff7a1a");
  const black = new T.Color("#20262c"), ice = new T.Color("#8fcfee");
  let mt = 0, roll = 0, px = 0;
  return {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    camera: cam,
    tip: "Press a thing to see its name.",
    things() {
      const a = rows.map((m, i) => ({ mesh: m, name: i % 3 === 1 ? "Magnet, south pole up" : "Magnet, north pole up", flat: true }));
      a.push({ mesh: body, name: mt > film2.at[1] + 1 ? "Superconductor" : "Black plate, still warm", flat: true });
      for (const l of lines) if (l.material.opacity > 0.3) a.push({ mesh: l, name: "Magnetic field", flat: true });
      if (push.visible) for (const m of push.children) a.push({ mesh: m, name: "Push", flat: true });
      return a;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt;
      const [A, B, C, D, E] = film2.at, k = (p, q) => ease(clamp((mt - p) / (q - p), 0, 1)), cold = k(B, B + 1.6), lift = k(B + 0.4, B + 2), pin = k(C + 0.2, C + 1.6), warm = k(A, A + 0.8);
      const f = k(0.4, 1.8), pulse = 0.75 + 0.25 * Math.sin(t * 2.4);
      for (const l of lines) l.material.opacity = f * pulse * (0.5 + 0.3 * pin);
      puck.visible = mt >= A - 0.01;
      body.material.color.lerpColors(black, ice, cold);
      body.material.opacity = 1 - 0.45 * Math.max(cold, 0);
      let y = mix(3.4 * (1 - warm), 0, warm) + lift * 0.72, x = 0;
      push.visible = false;
      let turn = 0;
      if (mt >= D && mt < E) {
        const u = mt - D;
        const w = u < 1.5 ? -Math.sin(clamp(u / 1.5, 0, 1) * Math.PI) * 0.34 : u < 3 ? Math.sin(clamp((u - 1.5) / 1.5, 0, 1) * Math.PI) * 0.34 : 0;
        y += w;
        if (Math.abs(w) > 0.03) {
          push.visible = true;
          push.position.set(0, y + (w < 0 ? 2.05 : 0.55), 0);
          push.rotation.z = w < 0 ? Math.PI : 0;
          push.userData.m.opacity = Math.min(1, Math.abs(w) * 6);
        }
        turn = ease(clamp((u - 3.2) / 1.6, 0, 1));
      }
      if (mt >= E) {
        turn = 1 - ease(clamp((mt - E) / 1.2, 0, 1));
        const u = Math.max(0, mt - E - 1.2) + 0;
        x = calm ? 0 : Math.sin(u * 1.25) * 1.9;
        if (hold) {
          px += dt;
          x = calm ? 0 : Math.sin((film2.end - E - 1.2 + px) * 1.25) * 1.9;
        } else px = 0;
      }
      puck.position.set(x, y, 0);
      const e = cold;
      rings.forEach((r2) => {
        r2.material.opacity = e * 0.9;
      });
      sparks.forEach((o) => {
        const a = t * 3.4 + o.userData.k * Math.PI;
        o.position.set(o.userData.x + Math.cos(a) * 0.26, 0.44, o.userData.z + Math.sin(a) * 0.26);
        o.material.opacity = e;
      });
      pins.forEach((p) => {
        p.material.opacity = pin * pulse;
        const h = y + 0.42;
        p.scale.y = Math.max(0.01, h);
        p.position.y = 0.42 - h / 2;
      });
      roll = turn * Math.PI;
      world.rotation.x = roll;
      world.position.y = mix(-0.1, 1.5, turn);
      const n = stage.narrow;
      world.scale.setScalar(n ? 0.8 : 1);
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const r = 3.7 / Math.tan(0.262) * Math.max(1, 1.12 / cam.aspect), th = stage.view.th + 0.62, el = 0.34;
      cam.position.set(Math.sin(th) * Math.cos(el) * r, r * Math.sin(el), Math.cos(th) * Math.cos(el) * r);
      cam.lookAt(0, 0.3, 0);
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/train-lab.js
import { flecks, puffs } from "../core/fx.js";
import { sound } from "../core/sound.js";
var film = { create: createPinFilm, at: [4, 8, 12, 16, 21.4], end: 28, captions: [[0, "The track is made of strong magnets. The blue lines show their pull and push, the magnetic field."], [4, "A warm plate just lies there. The field goes straight through it and does not hold it."], [8, "When it is colder than −180 °C, electricity runs round inside it and never stops."], [12, "Now the field is caught in a few tiny spots. They work like pins you cannot see."], [16, "The pins let it go neither down nor up. So it floats, and it even hangs upside down!"], [21.4, "Along the track the field is the same everywhere, so nothing stops it from sliding."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>Some materials become superconductors when they are very cold, and then a magnet can hold them in the air without touching them.</p></div>
<div><h3>How the round works</h3><p>Someone puts a block on the track, stands the train on it and pours in liquid nitrogen. The class watches the thermometer: at −180 °C the black plate under the train becomes a superconductor and remembers its distance from the magnets. Then the block comes out, and the train stays in the air. There are <b>four things to find</b>: it floats, it goes round the loop, it stays on the ceiling, and it falls when it gets too warm. Let the class guess before each one.</p></div>
<div><h3>Moving the train</h3><p>Each press of the red button is a push. One push is too weak for the loop, so the train rolls back, just like on a swing. Push again while it moves. You can also drag the train along the track with a finger and let it go anywhere.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Low or high.</b> Use the other block. How does the train know how high to float?</li><li><b>No block.</b> Cool the train while it stands right on the track. Why doesn’t it float?</li><li><b>Best place to let go.</b> Drag the train to different places and let go. Where does it stay, and where does it roll?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>What holds the train up? What do you feel when you hold two magnets close together?</li><li>Why does the train go on for so long after one push?</li><li>On the ceiling the train doesn’t fall. Is gravity switched off there?</li><li>What would we need to build a real train like this? What would make it expensive?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>This is only for a trained adult. Liquid nitrogen is −196 °C and burns skin and eyes at once. It needs insulated gloves, goggles, long sleeves and a well-aired room, because the gas pushes the air away. Never close it in a bottle: it would burst. The magnets are very strong and can pinch fingers, and they must stay away from pacemakers. Many universities show it on open days.</p></div>
<div><h3>Where it fits</h3><p>Grade 3: magnets push and pull without touching (NGSS 3-PS2-3), and solving a problem with magnets (3-PS2-4). Middle school: fields that act at a distance (MS-PS2-5). Universities show the same experiment, for example <a href="https://demoweb.physics.ucla.edu/content/40-high-t-superconductor">UCLA</a>, the <a href="https://ugdemos.physics.utoronto.ca/db/demos/superconductivity">University of Toronto</a> and <a href="https://sites.dartmouth.edu/physastrodemos/?p=1354">Dartmouth College</a>, where the track is a twisted ring.</p></div>
<div><h3>What is real and what is simplified</h3><p>The temperatures are real for the material used in such shows, called YBCO. It is real that the plate keeps the height at which it was cooled, that it hangs upside down, and that it falls when it warms up. The gap is drawn bigger: in a real show it is about a centimetre or less. The train moves about four times slower than a real one would, so that you can follow it, and cooling takes a minute or two in real life, not three seconds.</p></div>`;
var K = 1.2;
var G = 6;
var TC = -180;
var COLD = -196;
var ROOM = 20;
var PUSH = 3.95;
var train_lab_default = {
  id: "train",
  title: "The floating train",
  blurb: "Make it colder than −180 °C, and the train floats, even upside down.",
  topic: "Magnets and cold",
  subject: "Physics",
  thumb: "assets/train.jpg",
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { on: false, under: null, T: ROOM, cold: false, gap: 0, lift: 0, s: 0, v: 0, float: false, fall: null, warming: false, bet: null, told: "", laps: 0, trip: 0, rest: 0, joy: 0, auto: null, press: 0, best: 0, kick: 0, drag: 0 }, stars = /* @__PURE__ */ new Set();
    let cleared = null, runs = store.get("train", {}), loop = null;
    if (!runs || typeof runs !== "object" || Array.isArray(runs)) runs = {};
    const track = new T2.Group(), hold = makeHold(), thermo = makeThermo(), star = flecks(group, 110), fog = puffs(group, stage, { count: 560, heavy: true }), smoke = puffs(group, stage, { count: 60 });
    group.add(track, hold, thermo);
    const tZ = { place: true, near: true, x: 0, z: 0, top: 1.5, arrow: 1.7, r: 2, ring: 1, bottom: () => 1.4, label: "the track" }, tF = { x: 0, z: 0, top: 3, r: 1.2, ring: 0.5, snug: true, bottom: () => tF.top - 0.3, label: "the train" }, tC = { place: true, near: true, x: 0, z: 0, top: 4, r: 2, ring: 1, bottom: () => 4, label: "the ceiling" };
    const place = () => loop.at(S.s), up = (p) => [-Math.sin(p.ang), Math.cos(p.ang)], low = () => Math.sin(place().ang) === 0 && place().ang < 1, still = () => Math.abs(S.v) < 0.02 && !S.auto && !S.fall, icy = () => S.T <= TC;
    const hands = createHands({ stage, elephant, group, rules: {
      depth: 0,
      say: (s) => ui.note(s, 5),
      can: (i) => i.key === "go" ? true : i.key === "train" ? !S.fall && !S.auto && !S.warming : !S.fall && !S.auto && !S.warming,
      targets: (i) => i.key === "flask" ? S.on ? [tF] : [] : i.key === "train" ? S.on ? [] : [tZ] : i.kind === "place" ? [tZ] : [],
      refuse(i, t) {
        if (i.key === "flask") {
          if (!elephant.goggles) return "Goggles first! This is colder than any freezer.";
          if (!S.on) return "Put the train on the track first.";
          if (!low() || !still()) return "Wait until the train stands still on the floor.";
          if (S.T <= COLD + 1) return "It is as cold as it can get.";
          return "";
        }
        if (i.h && S.float) return "The train is already floating.";
        if (i.h && icy()) return "The train is frozen in its place. Let it warm up first.";
        return "";
      },
      onDrop(i) {
        if (i.key === "train") {
          S.on = true;
          S.s = tZ.x - lab.x + loop.a;
          S.v = 0;
          S.lift = S.under ? S.under.h : 0;
          i.onAuto = tapTrain;
          sound.pop(170, 0.14, 0.7);
          ui.note(S.under ? "" : "It just stands on the magnets. Nothing special yet.", 5);
        } else {
          if (S.under && S.under !== i) out(S.under, true);
          S.under = i;
          S.bet = null;
          i.onAuto = () => pull(i);
          sound.pop(230, 0.12, 0.7);
          ui.note("");
        }
        refresh();
      },
      flow(i, t, dt) {
        S.T = Math.max(COLD, S.T - dt * (S.T > -150 ? 88 : 34));
        sound.hiss(0.13, 2600);
        if (S.T <= COLD) {
          sound.pop(880, 0.12, 1.4);
          ui.note(S.under ? "−196 °C! What will happen when the block comes out?" : "It froze right on the track, so it is stuck there. Let it warm up and use a block.", 8);
          refresh();
          return true;
        }
        return false;
      },
      loud: () => S.T > COLD && hands.items.flask.engaged && S.on,
      onTap(i) {
        if (i.key === "go") shove();
      },
      onGoggles() {
        sound.pop(640, 0.1);
        refresh();
      },
      next(more) {
        if (S.fall || S.auto || S.warming || stars.size === 4 && !more) return null;
        if (!elephant.goggles) return { key: "goggles", to: tZ };
        if (!S.float) {
          if (icy() && S.on) return S.under ? S.bet !== null || more || hands.idle > 8 ? { key: S.under.key, to: tZ } : null : more ? { key: "train", to: tZ, go: warm } : null;
          if (!S.under) return { key: "high", to: tZ };
          if (!S.on) return { key: "train", to: tZ };
          return { key: "flask", to: tF };
        }
        if (!stars.has("loop")) return { key: "go", to: tZ };
        if (!stars.has("hang")) return more ? { key: "train", to: tC, go: park } : null;
        return more && !stars.has("warm") ? { key: "train", to: tZ, go: warm } : null;
      }
    } }), items = hands.items;
    hands.add("goggles", makeGoggles(), { kind: "goggles", name: "Safety goggles" }).hit.scale.z = 0.5;
    const train = hands.add("train", bigger(makeTrain(), K), { kind: "place", name: "Train" }), flask = hands.add("flask", makeNitrogen(), { kind: "pour", name: "Liquid nitrogen", tilt: 1.75, out: 0.6, stream: { r: 0.06, color: "#eefaff", dense: 0.5 } });
    for (const [k, h, c, l] of [["low", 0.3, "#2c7f86", "LOW"], ["high", 0.58, "#c8501e", "HIGH"]]) hands.add(k, makeBlock(h, c, l), { kind: "place", name: k === "low" ? "Low block" : "High block" }).h = h;
    const btn = makeButton("PUSH");
    hands.add("go", btn, { kind: "tap", name: "Red button" });
    const bench = {}, count = (k) => {
      runs = { ...runs, [k]: (+runs[k] || 0) + 1 };
      cleared = null;
      store.set("train", runs);
    };
    const win = (k) => {
      count(k);
      if (stars.has(k)) return false;
      stars.add(k);
      S.joy = 2.4;
      [0, 4, 7, 12].forEach((n, i) => setTimeout(() => sound.note(523 * 2 ** (n / 12), 0.12, 0.9), i * 110));
      const p = train.pos;
      star.tick(0.05, 420, 4, ["#ffc93d", "#ff6b4a", "#4fd8ff", "#ffffff"], p.x, p.y, 0.8);
      if (stars.size === 4) {
        S.joy = 4;
        star.tick(0.05, 900, 6, ["#ffc93d", "#ff6b4a", "#4fd8ff", "#b06aff", "#ffffff"], 0, loop.cy, 1);
      }
      return true;
    };
    const guess = (right) => {
      const b = S.bet;
      S.bet = null;
      if (b === null) return "";
      count("bets");
      if (b === right) count("right");
      return b === right ? "You guessed it! " : "Surprise! ";
    };
    function out(i, quiet) {
      if (S.under === i) S.under = null;
      i.onAuto = null;
      const b = bench[i.key];
      i.home.set(b[0], 0, b[1]);
      if (!quiet) refresh();
    }
    function pull(i) {
      if (S.fall || S.auto || S.warming) return;
      const b = S.on && S.lift > 0.05;
      out(i);
      sound.pop(260, 0.1, 0.8);
      if (!b) {
        ui.note("");
        return;
      }
      if (icy()) {
        S.float = true;
        S.gap = i.h;
        const g = guess(1);
        win("float");
        if (i.key === "high") count("hi");
        else count("lo");
        ui.note(g + "It floats! Nothing touches it. The cold plate is held by the magnets.", 8);
        sound.note(392, 0.14, 1.6);
        S.kick = 0.6;
      } else {
        S.bet = null;
        ui.note(S.T < 0 ? "Not cold enough yet. It needs −180 °C." : "Too warm to float. Pour in the cold liquid first.", 6);
      }
      refresh();
    }
    function shove() {
      S.press = 1;
      if (!S.float) {
        sound.pop(150, 0.08, 0.8);
        ui.note(!S.on ? "Put the train on the track first." : icy() && S.under ? "Take the block out first." : "It rubs on the track and stays. It has to float first.", 5);
        return;
      }
      if (S.auto || S.fall || S.warming || hands.held === train) return;
      S.v = clamp2(S.v + (S.v < -0.25 ? -PUSH : PUSH), -11, 11);
      S.rest = 0;
      S.kick = 0.5;
      sound.pop(200, 0.14, 2.8);
      if (!stars.has("loop")) ui.note(S.v * S.v / 2 + G * (place().y - loop.cy + loop.R) < G * 2 * loop.R * 0.98 ? "Push again while it is moving!" : "Now it is fast enough!", 4);
      else ui.note("");
      refresh();
    }
    function tapTrain() {
      if (S.float) shove();
      else if (!icy()) {
        lift();
        ui.note("");
      } else ui.note(S.under ? "Take the block out from under the train." : "The train is frozen in its place. Let it warm up first.", 5);
    }
    function lift() {
      S.on = false;
      S.float = false;
      S.bet = null;
      train.onAuto = null;
      const b = bench.train;
      train.home.set(b[0], 0, b[1]);
      sound.pop(240, 0.08, 0.9);
      refresh();
    }
    function park() {
      if (!S.float) return;
      const to = loop.top, s0 = loop.wrap(S.s), d = to - s0;
      S.auto = { s0, d: d < -loop.L * 0.6 ? d + loop.L : d, t: 0 };
      S.v = 0;
      ui.note("Up it goes…", 3);
      refresh();
    }
    function warm() {
      S.warming = true;
      S.v = 0;
      ui.note("The cold liquid is boiling away. Watch the temperature!", 5);
      refresh();
    }
    function drop() {
      S.float = false;
      const p = place(), g = guess(0);
      S.told = "";
      const [nx, ny] = up(p), x = p.x + nx * S.gap, y = p.y + ny * S.gap;
      S.fall = { x, y, y0: y, v: 0, a: p.ang > Math.PI ? p.ang - 2 * Math.PI : p.ang, x1: clamp2(x, -loop.a, loop.a), t: 0 };
      S.high = y > loop.cy;
      S.pre = g;
      refresh();
    }
    function landed() {
      S.on = true;
      S.s = S.fall.x1 + loop.a;
      S.fall = null;
      S.gap = S.lift = 0;
      S.v = 0;
      sound.pop(100, 0.2, 0.6);
      win("warm");
      ui.note(S.pre + "At −180 °C the magnets let go. Too warm to float!", 8);
      refresh();
    }
    function fresh() {
      stars.clear();
      if (S.under) out(S.under, true);
      if (S.on) lift();
      Object.assign(S, { T: ROOM, float: false, fall: null, warming: false, auto: null, v: 0, gap: 0, lift: 0, laps: 0, trip: 0, bet: null, cold: false });
      fog.clear();
      ui.note("");
      refresh();
    }
    const wager = (k) => () => {
      S.bet = k;
      sound.pop(520, 0.08, 1.3);
      ui.note(!S.float ? "Good. Now take the block out!" : S.ask === "hang" ? "Good. Now drag the train to the top!" : "Good. Watch the temperature!", 5);
      if (S.ask === "warm" && S.float) warm();
      refresh();
    };
    const asking = () => {
      if (S.fall || S.auto || S.warming || S.bet !== null || hands.held) return "";
      if (!S.float) return icy() && S.on && S.under && !stars.has("float") ? "float" : "";
      return !stars.has("loop") ? "" : !stars.has("hang") ? "hang" : "";
    };
    const lab = {
      hands,
      state: S,
      keys: ["goggles", "low", "high", "train", "flask", "go"],
      extraKeys: [],
      keyName: (i) => i.key === "train" ? S.float ? "Push the train" : S.on ? "Take the train off" : "Put the train on the track" : i.key === "low" || i.key === "high" ? S.under === i ? "Take the block out" : i.key === "low" ? "Put the low block on the track" : "Put the high block on the track" : { goggles: "Put on the goggles", flask: "Pour liquid nitrogen into the train", go: "Press the red button" }[i.key],
      layout(n) {
        const L = n ? { e: [-3.5, -2.2, 0.3], a: 0.85, R: 2.4, cy: 4.05, x: 1.3, th: null, gog: [-3.7, 6], low: [-1.5, 6], high: [0.3, 6], train: [-0.9, 3.6], flask: [1.75, 4.7], go: [3.4, 5.9] } : { e: [6.1, -1.9, -0.3], a: 2.7, R: 2.2, cy: 3.85, x: -0.9, th: [-7.2, -0.6, 1.12], gog: [-6.8, 4], low: [-1.6, 4.1], high: [0.3, 4.1], train: [-4, 4.1], flask: [2.4, 4], go: [5.3, 4] };
        elephant.place(...L.e);
        elephant.brush.visible = false;
        const f = loop ? S.s / loop.L : 0;
        track.traverse((o) => o.geometry?.dispose());
        track.clear();
        loop = createLoop(L.a, L.R, L.cy);
        track.add(loop.model);
        stage.dress(track);
        lab.x = L.x;
        track.position.x = L.x;
        thermo.visible = !!L.th;
        if (L.th) {
          thermo.position.set(L.th[0], 0, L.th[1]);
          thermo.scale.setScalar(L.th[2]);
          thermo.rotation.y = 0.16;
        }
        Object.assign(tZ, { x: -L.a * 0.45, top: L.cy - L.R });
        S.s = f * loop.L;
        if (S.on && !S.float) S.s = clamp2(S.s, 0.2, 2 * loop.a - 0.2);
        hands.layout({ goggles: L.gog, flask: L.flask, go: L.go });
        for (const k of ["low", "high", "train"]) {
          bench[k] = L[k];
          const it = items[k], on = k === "train" ? S.on : S.under === it;
          if (!on) {
            it.home.set(L[k][0], 0, L[k][1]);
            it.pos.copy(it.home);
          }
        }
        S.auto = S.fall = null;
        aim();
      },
      leave() {
        elephant.brush.visible = true;
        sound.hiss(0, 900);
      },
      debug: { S, stars, items, warm, park, shove, get loop() {
        return loop;
      } },
      frame: (n) => ({ tall: n ? 9.4 : 7, wide: n ? 10 : 16.4, lift: n ? 3.4 : 2.9, z: n ? 1 : 0.3, pitch: n ? 0.12 : 0.03 }),
      tick(dt, t) {
        const f = Math.min(dt, 0.05), H = hands.held === train ? train : null;
        S.press = Math.max(0, S.press - dt * 3);
        btn.userData.press(S.press);
        btn.userData.glow(S.float && !S.warming ? 0.5 + 0.4 * Math.sin(t * 4) : 0);
        S.joy = Math.max(0, S.joy - dt);
        S.kick = Math.max(0, S.kick - dt);
        star.tick(dt);
        if (S.warming) {
          S.T += f * (S.T < TC - 4 ? 9 : S.T < TC ? 5 : 90);
          if (S.T > TC && S.float) drop();
          else if (S.T > TC && !S.float && !S.fall && S.under === null && S.T < TC + 12) {
            S.lift = 0;
          }
          if (S.T >= ROOM) {
            S.T = ROOM;
            S.warming = false;
            if (!S.fall) refresh();
          }
        }
        if (S.fall) {
          const F = S.fall, y1 = loop.cy - loop.R;
          F.t += f;
          F.v += 9 * f;
          F.y -= F.v * f;
          const k = clamp2((F.y0 - F.y) / Math.max(0.2, F.y0 - y1), 0, 1);
          F.k = k;
          if (F.y <= y1) landed();
        }
        if (S.float) {
          const L = loop.L;
          if (S.auto) {
            const A = S.auto;
            A.t += dt;
            const k = ease2(clamp2((A.t - (A.from || 0)) / (2 - (A.from || 0)), 0, 1));
            S.s = loop.wrap(A.s0 + A.d * k);
            if (A.t > 2) {
              S.auto = null;
              S.v = 0;
              S.rest = 0;
              refresh();
            }
          } else if (H) {
            const c2 = loop.near(H.to.x - lab.x, H.to.y + 0.5), d0 = loop.wrap(c2 - S.s + L / 2) - L / 2, d = clamp2(d0, -16 * f, 16 * f);
            S.s = loop.wrap(S.s + d);
            S.drag = mix2(S.drag, f ? d / f : 0, damp2(12, dt));
            S.v = 0;
            S.rest = 0;
            S.trip = 0;
            S.was = true;
          } else {
            if (S.was) {
              S.was = false;
              S.v = Math.abs(S.drag) < 2.2 ? 0 : clamp2(S.drag, -10, 10);
              S.drag = 0;
              const e = place().ang - Math.PI;
              if (!S.v && e && Math.abs(e) < 0.75) {
                const half = loop.a * 0.8, d = clamp2(loop.top - S.s, -99, 99);
                S.auto = { s0: S.s, d: d - Math.sign(d) * half, t: 1.2, from: 1.2 };
              }
              refresh();
            }
            const n = 4;
            for (let i = 0; i < n; i++) {
              const q2 = place(), h = f / n, a0 = -G * Math.sin(q2.ang);
              S.v += a0 * h;
              S.v *= 1 - 0.03 * h;
              if (Math.abs(S.v) < 0.12 && Math.abs(a0) < 0.05) S.v = 0;
              S.s = loop.wrap(S.s + S.v * h);
              S.trip += S.v * h;
            }
            if (Math.abs(S.trip) >= L) {
              S.trip -= Math.sign(S.trip) * L;
              S.laps++;
              if (S.laps > (+runs.laps || 0)) {
                runs = { ...runs, laps: S.laps };
                store.set("train", runs);
              }
              if (!stars.has("loop")) {
                win("loop");
                ui.note("All the way round! It was upside down at the top and did not fall.", 8);
              }
              sound.note(659, 0.1, 0.6);
              refresh();
            }
            const q = place();
            if (S.v === 0 && Math.abs(q.ang - Math.PI) < 0.01) {
              S.rest += dt;
              if (S.rest > 0.9 && !S.hung) {
                S.hung = true;
                const g2 = guess(1);
                win("hang");
                ui.note(g2 + "It stays up there! The magnets hold it as well from above.", 8);
                refresh();
              }
            } else {
              S.rest = 0;
              S.hung = false;
            }
            if (S.v !== 0) S.moving = true;
            else if (S.moving) {
              S.moving = false;
              refresh();
            }
            if (S.v && Math.sign(S.v) !== S.dir) {
              S.dir = Math.sign(S.v);
              if (Math.abs(S.trip) < L) S.trip = 0;
            }
          }
        }
        const under = S.under, want = S.float ? S.gap : under && S.on ? under.h : icy() && S.on ? S.lift : 0;
        S.lift += (want - S.lift) * damp2(S.float ? 14 : 9, dt);
        if (S.float && !under) S.gap = S.gap;
        else if (!icy() || under) S.gap = want;
        aim();
        for (const k of ["low", "high"]) {
          const b = items[k];
          if (S.under === b) {
            b.home.set(tZ.x0, tZ.top, 0);
            if (hands.held !== b) b.stay = false;
            else if (b.pos.distanceTo(b.home) > 0.7) {
              pull(b);
              b.stay = true;
            }
          } else if (hands.held !== b) b.stay = false;
        }
        if (S.on && !S.float && !S.fall) {
          const p = place();
          train.home.set(p.x + lab.x, p.y + S.lift, 0);
          if (hands.held !== train) train.stay = false;
          else if (icy()) {
            train.to.copy(train.home);
          } else if (train.pos.distanceTo(train.home) > 0.8) {
            lift();
            train.stay = true;
          }
        } else if (!S.on && hands.held !== train) train.stay = false;
        hands.tick(dt, t);
        const g = train.g;
        let ang = 0;
        if (S.fall) {
          const F = S.fall, k = F.k || 0;
          ang = F.a * (1 - ease2(k));
          const sag = Math.sin(clamp2(Math.abs(ang), 0, Math.PI)) * 0.3;
          train.pos.set(mix2(F.x, F.x1, k) + lab.x, F.y + sag + (1 - Math.cos(ang)) * 0, 0);
        } else if (S.on && (S.float || icy() || hands.held !== train)) {
          const p = place(), [nx, ny] = up(p), w = S.float ? S.gap + (calm2 ? 0 : Math.sin(t * 2.1) * 0.012) + S.kick * Math.sin(t * 22) * 0.03 : S.lift;
          ang = p.ang;
          const X = p.x + lab.x + nx * w, Y = p.y + ny * w;
          if (S.float || train.pos.distanceTo(train.home) < 0.5) train.pos.set(X, Y, 0);
        }
        g.position.copy(train.pos);
        if (S.on || S.fall) g.rotation.z = ang + (S.float && S.kick ? Math.sin(t * 18) * 0.02 * S.kick : 0);
        train.home.copy(S.on ? train.pos : train.home);
        const c = clamp2((ROOM - S.T) / (ROOM - COLD), 0, 1);
        train.model.userData.frost(ease2(c));
        thermo.userData.set(S.T, icy());
        hold.position.copy(train.pos);
        hold.rotation.z = ang;
        hold.userData.set(S.lift > 0.03 ? S.lift : 0, S.float ? 0.75 + 0.2 * Math.sin(t * 3) : icy() && S.on && S.under ? 0.25 : 0);
        const fx = train.model.userData.funnel * K, ox = -Math.sin(ang) * 1.42 * K + Math.cos(ang) * fx, oy = Math.cos(ang) * 1.42 * K + Math.sin(ang) * fx, pour = flask.engaged && flask.tiltNow && Math.abs(flask.tiltNow) > 1.3;
        fog.tick(f, c > 0.3 && !S.warming ? (pour ? 170 : 42 + Math.abs(S.v) * 6) * (calm2 ? 0.4 : 1) : 0, train.pos.x + ox, train.pos.y + oy, 0, 0.26);
        smoke.tick(f, S.warming && S.T < 0 ? 26 : 0, train.pos.x + ox, train.pos.y + oy, 0, 0.2);
        const act = hands.held || hands.busy, run = S.float && S.v !== 0;
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : S.fall ? 0.8 : run ? 0.35 : pour ? 0.4 : 0, look: act && act.kind !== "tap" ? act.pos : S.on && (run || S.float || S.auto || S.fall) ? train.pos : stage.camera.position, quiet: !!(S.fall || S.auto || S.warming) };
      },
      done: () => stars.size === 4 && !S.warming && !S.fall && "You found all four! Drag the train, or start again.",
      hint() {
        if (S.warming || S.fall) return "It is getting warmer. Keep watching the train…";
        if (S.auto) return "Up it goes…";
        if (!elephant.goggles) return "Safety first! Put the goggles on the elephant.";
        if (stars.size === 4) return "You found all four! Drag the train, or start again.";
        if (!S.float) {
          if (icy() && S.on) return S.under ? stars.has("float") || S.bet !== null ? "Take the block out from under the train." : "What will happen when the block comes out?" : "It is frozen right on the track. Let it warm up, then use a block.";
          if (!S.under) return "Put a block on the track.";
          if (!S.on) return "Put the train on the block.";
          return "Pour the liquid nitrogen into the train.";
        }
        if (!stars.has("loop")) return S.v ? "Push again while it is moving!" : "Press the red button to push the train.";
        if (!stars.has("hang")) return S.bet === null ? "If you leave the train at the top, what will it do?" : "Drag the train to the top and let go.";
        return "What happens when the train gets warm?";
      },
      step: () => S.float || S.warming || S.fall || stars.size === 4 || icy() && !S.under ? null : [!elephant.goggles ? 1 : icy() && S.on ? 5 : !S.under ? 2 : !S.on ? 3 : 4, 5],
      restart: () => !asking() && !S.fall && !S.auto && !S.warming && (stars.size || S.on || S.under) && !(S.float && stars.has("hang") && !stars.has("warm")) ? fresh : null,
      buttons() {
        const k = asking();
        S.ask = k || S.ask;
        if (k === "float") return [{ label: "It falls", go: wager(0) }, { label: "It floats", go: wager(1) }, { label: "It flies up", go: wager(2) }];
        if (k === "hang") return [{ label: "It falls", go: wager(0) }, { label: "It stays", go: wager(1) }];
        if (S.fall || S.auto || S.warming) return [];
        if (S.float && stars.has("loop") && !stars.has("hang")) return [{ label: "Take it to the top", main: true, go: park }];
        if (S.float && stars.has("hang")) return [{ label: "Take it to the top", go: park }, { label: "Let it warm up", main: !stars.has("warm"), go: warm }];
        if (icy() && S.on && !S.under && !S.float) return [{ label: "Let it warm up", main: true, go: warm }];
        return [];
      },
      targetsFor: (i) => i.key === "flask" ? [{ label: "the train", target: tF }] : i.kind === "place" && !(i.key === "train" ? S.on : S.under === i) ? [{ label: "the track", target: tZ }] : null,
      stats: () => [[(S.T < 0 ? "−" + Math.round(-S.T) : Math.round(S.T)) + " °C", "the black plate"], [S.laps + "", "times round"], [`${stars.size} of 4`, "things found"]],
      chart: {
        empty: "Everything the train does is counted here.",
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
          store.set("train", runs);
        },
        html: () => [["float", "It floated"], ["lo", "It floated low"], ["hi", "It floated high"], ["loop", "It went round the loop"], ["hang", "It stayed on the ceiling"], ["warm", "It fell when it got warm"], ["laps", "Most times round"]].filter(([k]) => runs[k]).map(([k, n]) => `<li><div class="t"><span>${n}</span><b>${runs[k]}</b></div></li>`).join("") + (runs.bets ? `<li><div class="t"><span>Right guesses</span><b>${+runs.right || 0} / ${runs.bets}</b></div></li>` : "")
      }
    };
    function aim() {
      const p = place(), z = S.on && !S.fall && low() ? p.x + lab.x : lab.x - loop.a * 0.45;
      tZ.x0 = S.on ? z : tZ.x;
      tZ.x = z;
      tZ.z = 0;
      tZ.top = loop.cy - loop.R;
      tF.x = train.pos.x + train.model.userData.funnel * K;
      tF.top = train.pos.y + 1.5 * K;
      tC.x = lab.x;
      tC.top = loop.cy + loop.R - 1;
      if (S.under && !S.on) tZ.x0 = z;
    }
    return lab;
  }
};
export {
  train_lab_default as default
};
