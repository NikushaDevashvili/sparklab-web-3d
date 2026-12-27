// app/labs/jar-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, store } from "../core/util.js";
import { createHands } from "../core/hands.js";

// app/core/vacuum.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, glass, liquid, vessel, column, CREAM, INK } from "../core/kit.js";
var navy = () => paint("#23456e", { roughness: 0.36, clearcoat: 0.7 });
var dark = () => paint("#20262b", { roughness: 0.5, clearcoat: 0.2 });
var steel = () => paint("#c9ced2", { metalness: 1, roughness: 0.26 });
var red = () => paint("#d8232f", { roughness: 0.3, clearcoat: 1 });
var yellow = () => paint("#f0a512", { roughness: 0.3, clearcoat: 0.8 });
var JAR = { r: 1.78, h: 3.75, top: 0.44 };
function makeBase() {
  const g = new T.Group(), n = navy();
  mesh(turned([[0, 0.02], [2.15, 0.02, 0.05], [2.18, 0.3, 0.06], [2.05, JAR.top, 0.05], [0, JAR.top]], 72), n, 0, 0, 0, g);
  const ring = mesh(new T.TorusGeometry(JAR.r + 0.06, 0.06, 10, 72), dark(), 0, JAR.top, 0, g);
  ring.rotation.x = Math.PI / 2;
  mesh(new T.CylinderGeometry(0.16, 0.16, 0.03, 24), dark(), 0.9, JAR.top + 0.015, -0.6, g);
  const post = mesh(new T.CylinderGeometry(0.11, 0.11, 6.7, 20), steel(), -2.42, 3.35, -0.5, g);
  post.userData.fit = 6.5;
  const arm = new T.Group();
  g.add(arm);
  mesh(box(0.42, 0.42, 0.42, 0.08), n, -2.42, 0, -0.5, arm);
  const bar = mesh(box(2.5, 0.2, 0.2, 0.06), n, -1.2, 0, -0.25, arm);
  bar.rotation.y = -0.2;
  mesh(turned([[0, 0.02], [0.5, 0.02, 0.04], [0.52, 0.13, 0.05], [0.2, 0.2, 0.04], [0, 0.2]], 40), n, -2.42, 0, -0.5, g);
  mesh(new T.CylinderGeometry(0.2, 0.26, 0.24, 24), steel(), 0, -0.12, 0, arm);
  g.userData = { lift(y) {
    arm.position.y = JAR.top + JAR.h + 0.42 + y;
  } };
  g.userData.lift(0);
  return g;
}
function makeJar() {
  const clear = glass({ body: 0.05, shade: "#d3ebf2" }).userData.lite;
  clear.userData.full = null;
  const g = new T.Group(), r = JAR.r, h = JAR.h, o = [[r + 0.16, 0], [r + 0.16, 0.1, 0.04], [r + 0.05, 0.14, 0.04], [r + 0.05, h - 1.5, 0.5], [r - 0.2, h - 0.5, 0.9], [0.7, h - 0.02, 0.5], [0.16, h, 0.04], [0.14, h + 0.16, 0.05], [0.24, h + 0.3, 0.1], [0, h + 0.34]], i = [[0, h - 0.07], [0.68, h - 0.09, 0.5], [r - 0.27, h - 0.55, 0.9], [r - 0.03, h - 1.52, 0.5], [r - 0.03, 0]];
  const m = mesh(turned([...o, ...i], 72), clear, 0, 0, 0, g);
  m.castShadow = false;
  m.renderOrder = 6;
  return g;
}
function makePump() {
  const g = new T.Group(), n = navy(), cy = 1.1;
  mesh(box(2, 0.2, 1.5, 0.08), dark(), 0, 0.1, 0, g);
  mesh(box(1.7, 2.1, 1, 0.14), n, 0, 1.2, -0.1, g);
  mesh(new T.CylinderGeometry(0.13, 0.13, 0.4, 24), steel(), 0, cy, 0.5, g).rotation.x = Math.PI / 2;
  const w = new T.Group();
  w.position.set(0, cy, 0.72);
  g.add(w);
  const y = yellow();
  mesh(new T.TorusGeometry(0.7, 0.08, 14, 56), y, 0, 0, 0, w);
  for (let i = 0; i < 3; i++) mesh(box(1.36, 0.1, 0.06, 0.03), y, 0, 0, 0, w).rotation.z = i * Math.PI / 3;
  mesh(new T.CylinderGeometry(0.15, 0.15, 0.14, 28), steel(), 0, 0, 0.02, w).rotation.x = Math.PI / 2;
  mesh(new T.CylinderGeometry(0.07, 0.07, 0.36, 18), steel(), 0.7, 0, 0.2, w).rotation.x = Math.PI / 2;
  mesh(new T.CapsuleGeometry(0.13, 0.2, 8, 18), red(), 0.7, 0, 0.42, w).rotation.x = Math.PI / 2;
  const d = new T.Group();
  d.position.set(0, 3.28, -0.05);
  d.scale.setScalar(1.2);
  g.add(d);
  mesh(new T.CylinderGeometry(0.92, 0.92, 0.26, 56), steel(), 0, 0, 0, d).rotation.x = Math.PI / 2;
  const A = (a) => (225 - a * 270) * Math.PI / 180;
  const face = mesh(new T.CircleGeometry(0.84, 56), new T.MeshBasicMaterial({ toneMapped: false, map: print(512, 512, (q) => {
    q.fillStyle = "#fffdf6";
    q.fillRect(0, 0, 512, 512);
    q.textAlign = "center";
    q.textBaseline = "middle";
    q.lineWidth = 34;
    for (let i = 0; i < 27; i++) {
      q.strokeStyle = `hsl(${200 - i * 1.2} ${20 + i * 2.6}% ${88 - i * 1.7}%)`;
      q.beginPath();
      q.arc(256, 256, 214, -A(i / 27) - 0.01, -A((i + 1) / 27) + 0.01);
      q.stroke();
    }
    for (let i = 0; i <= 4; i++) {
      const a = A(i / 4);
      q.strokeStyle = INK;
      q.lineWidth = 8;
      q.beginPath();
      q.moveTo(256 + Math.cos(a) * 196, 256 - Math.sin(a) * 196);
      q.lineTo(256 + Math.cos(a) * 172, 256 - Math.sin(a) * 172);
      q.stroke();
      write(q, i * 25 + "", 256 + Math.cos(a) * 134, 256 - Math.sin(a) * 134, 46, INK);
    }
    write(q, "AIR %", 256, 432, 50, INK, 190);
  }) }), 0, 0, 0.14, d);
  face.castShadow = false;
  const needle = new T.Group();
  needle.position.z = 0.19;
  d.add(needle);
  mesh(box(0.68, 0.07, 0.04, 0.015), red(), 0.25, 0, 0, needle);
  mesh(new T.CylinderGeometry(0.1, 0.1, 0.08, 24), dark(), 0, 0, 0, needle).rotation.x = Math.PI / 2;
  mesh(new T.CylinderGeometry(0.16, 0.2, 0.3, 24), steel(), 0, 2.2, -0.05, g).visible = true;
  g.userData = { cy, mouth: 4.35, hit: [1, 2.2], turn(a) {
    w.rotation.z = a;
  }, show(p) {
    needle.rotation.z = A(clamp(p, 0, 1));
  } };
  g.userData.show(1);
  return g;
}
function makeValve() {
  const g = new T.Group();
  mesh(turned([[0, 0.02], [0.42, 0.02, 0.03], [0.44, 0.14, 0.04], [0.2, 0.22, 0.05], [0, 0.22]], 40), navy(), 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.13, 0.13, 0.62, 24), steel(), 0, 0.48, 0, g);
  const t = new T.Group();
  t.position.y = 0.86;
  g.add(t);
  mesh(new T.CylinderGeometry(0.11, 0.11, 0.2, 20), steel(), 0, 0, 0, t);
  mesh(box(1, 0.2, 0.22, 0.09), red(), 0, 0.14, 0, t);
  const l = mesh(new T.PlaneGeometry(0.98, 0.34), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, map: print(288, 100, (q) => {
    q.fillStyle = CREAM;
    q.beginPath();
    q.roundRect(3, 3, 282, 94, 26);
    q.fill();
    q.textAlign = "center";
    q.textBaseline = "middle";
    write(q, "AIR IN", 144, 54, 62, INK, 250);
  }) }), 0, 0.42, 0.46, g);
  l.castShadow = false;
  l.rotation.x = -0.25;
  g.userData = { mouth: 1.15, hit: [0.6, 1.2], open(k) {
    t.rotation.y = k * Math.PI / 2;
  } };
  return g;
}
function makeHose(pts) {
  return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.1, 12), paint("#2b3238", { roughness: 0.55, clearcoat: 0.2 }));
}
var eyes = (q, x, y, d, r) => {
  q.fillStyle = "#2a1a18";
  for (const s of [-1, 1]) {
    q.beginPath();
    q.ellipse(x + s * d, y, r, r * 1.25, 0, 0, 7);
    q.fill();
  }
  q.fillStyle = "#fff";
  for (const s of [-1, 1]) {
    q.beginPath();
    q.arc(x + s * d - r * 0.3, y - r * 0.45, r * 0.36, 0, 7);
    q.fill();
  }
};
var smile = (q, x, y, w) => {
  q.strokeStyle = "#2a1a18";
  q.lineWidth = w * 0.16;
  q.lineCap = "round";
  q.beginPath();
  q.arc(x, y - w * 0.5, w, 0.5, Math.PI - 0.5);
  q.stroke();
};
function makeBalloon() {
  const g = new T.Group(), b = new T.Group(), R = 0.5;
  g.add(b);
  const m = mesh(new T.SphereGeometry(R, 56, 40), new T.MeshPhysicalMaterial({ roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.2, map: print(1024, 512, (q, w, h) => {
    q.fillStyle = "#e02f4e";
    q.fillRect(0, 0, w, h);
    eyes(q, w * 0.75, h * 0.46, 44, 17);
    smile(q, w * 0.75, h * 0.56, 40);
    q.fillStyle = "#ff8aa0";
    for (const s2 of [-1, 1]) {
      q.beginPath();
      q.ellipse(w * 0.75 + s2 * 86, h * 0.56, 20, 14, 0, 0, 7);
      q.fill();
    }
  }) }), 0, R, 0, b);
  m.rotation.y = -Math.PI;
  mesh(new T.ConeGeometry(0.09, 0.13, 20), paint("#c01f3c", { roughness: 0.4 }), 0, 2 * R + 0.03, 0, b).rotation.x = Math.PI;
  const k = mesh(new T.TorusGeometry(0.055, 0.025, 8, 20), paint("#c01f3c", { roughness: 0.4 }), 0, 2 * R + 0.09, 0, b);
  k.rotation.x = Math.PI / 2;
  let s = 1;
  g.userData = { mouth: 1.15, hit: [0.58, 1.15], get size() {
    return s ** 3;
  }, fresh() {
    s = 1;
    b.scale.setScalar(1);
  }, air(p, dt, t) {
    s += (Math.min(p ** -0.333, 2.3) - s) * damp(5, dt);
    b.scale.set(s, s * (1 + (calm ? 0 : Math.sin(t * 9) * 0.012 * clamp(s - 1, 0, 1))), s);
  } };
  return g;
}
function makeMallow() {
  const g = new T.Group(), b = new T.Group(), soft = (o) => paint("#fff6f1", { roughness: 0.85, sheen: 0.6, sheenColor: "#ffe3da", ...o });
  g.add(b);
  const lump = (r, h, y, c) => mesh(turned([[0, 0], [r * 0.92, 0, 0.1], [r, h * 0.5, 0.3], [r * 0.92, h, 0.1], [0, h]], 48), soft({ color: c }), 0, y, 0, b);
  lump(0.46, 0.5, 0, "#ffd9df");
  lump(0.39, 0.44, 0.47, "#fff8f3");
  const f = mesh(new T.CylinderGeometry(0.395, 0.395, 0.4, 40, 1, true, -0.9, 1.8), new T.MeshStandardMaterial({ transparent: true, roughness: 0.8, map: print(360, 200, (q) => {
    eyes(q, 180, 88, 44, 15);
    smile(q, 180, 124, 30);
    q.fillStyle = "#ff9fae";
    for (const s2 of [-1, 1]) {
      q.beginPath();
      q.ellipse(180 + s2 * 84, 118, 18, 12, 0, 0, 7);
      q.fill();
    }
  }) }), 0, 0.69, 0, b);
  f.castShadow = false;
  let s = 1, tired = 0;
  g.userData = { mouth: 1, hit: [0.52, 1], get size() {
    return s ** 3;
  }, fresh() {
    s = 1;
    tired = 0;
    b.scale.setScalar(1);
    b.rotation.z = 0;
  }, air(p, dt, t) {
    if (p < 0.06) tired = 1;
    s += (Math.min(p ** -0.25, 2.2) * (tired ? mix(1, 0.74, clamp(p * 1.4, 0, 1)) : 1) - s) * damp(4.5, dt);
    const flat = tired * clamp((p - 0.5) * 2, 0, 1);
    b.scale.set(s * (1 + 0.12 * flat), s * (1 - 0.26 * flat), s * (1 + 0.12 * flat));
    b.rotation.z = flat * 0.07 + (calm ? 0 : Math.sin(t * 5) * 0.02 * clamp(s - 1, 0, 1));
  } };
  return g;
}
function makeClock() {
  const g = new T.Group(), b = new T.Group(), y = yellow();
  g.add(b);
  const c = mesh(new T.CylinderGeometry(0.46, 0.46, 0.36, 48), paint("#17808f", { roughness: 0.3, clearcoat: 0.8 }), 0, 0.58, 0, b);
  c.rotation.x = Math.PI / 2;
  const f = mesh(new T.CircleGeometry(0.39, 48), new T.MeshBasicMaterial({ toneMapped: false, map: print(256, 256, (q) => {
    q.fillStyle = "#fffdf6";
    q.fillRect(0, 0, 256, 256);
    q.strokeStyle = INK;
    q.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      q.lineWidth = i % 3 ? 5 : 11;
      q.beginPath();
      q.moveTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
      q.lineTo(128 + Math.cos(a) * 94, 128 + Math.sin(a) * 94);
      q.stroke();
    }
    q.lineWidth = 12;
    q.beginPath();
    q.moveTo(128, 128);
    q.lineTo(82, 96);
    q.stroke();
    q.lineWidth = 8;
    q.beginPath();
    q.moveTo(128, 128);
    q.lineTo(170, 66);
    q.stroke();
    q.beginPath();
    q.arc(128, 128, 10, 0, 7);
    q.fillStyle = INK;
    q.fill();
  }) }), 0, 0.58, 0.185, b);
  f.castShadow = false;
  for (const s of [-1, 1]) {
    const k = mesh(new T.SphereGeometry(0.22, 32, 18, 0, 6.3, 0, 1.6), y, s * 0.27, 1.02, 0, b);
    k.rotation.z = -s * 0.5;
    mesh(new T.CylinderGeometry(0.05, 0.07, 0.24, 14), y, s * 0.28, 0.1, 0, b).rotation.z = s * 0.4;
  }
  const ham = new T.Group();
  ham.position.set(0, 1, 0);
  b.add(ham);
  mesh(new T.CylinderGeometry(0.025, 0.025, 0.24, 10), steel(), 0, 0.1, 0, ham);
  mesh(new T.SphereGeometry(0.065, 18, 14), steel(), 0, 0.23, 0, ham);
  const R = Array.from({ length: 4 }, () => {
    const m = new T.Mesh(new T.RingGeometry(0.94, 1, 56), new T.MeshBasicMaterial({ color: "#ffe27a", transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
    m.position.set(0, 0.8, 0.1);
    m.userData.fit = false;
    m.renderOrder = 5;
    g.add(m);
    return m;
  });
  let loud = 0, on = false;
  g.userData = { mouth: 1.35, hit: [0.55, 1.35], get loud() {
    return loud;
  }, set ring(v) {
    on = v;
  }, get ring() {
    return on;
  }, fresh() {
    on = true;
    loud = 1;
  }, air(p, dt, t) {
    loud = clamp((p - 0.013) / 0.98, 0, 1) ** 0.62;
    const k = on && !calm ? 1 : 0;
    ham.rotation.z = on ? Math.sin(t * 46) * 0.5 : 0;
    b.rotation.z = Math.sin(t * 52) * 0.025 * k;
    R.forEach((m, i) => {
      const u = (t * 0.85 + i / 4) % 1;
      m.scale.setScalar(0.6 + u * 1.7);
      m.material.opacity = on ? (1 - u) * 0.85 * loud * (u > 0.05 ? 1 : 0) : 0;
    });
  } };
  return g;
}
function makeWater() {
  const g = new T.Group(), G2 = vessel({ top: 1.12, out: [[0, 0], [0.46, 0, 0.05]], inn: [[0.4, 0.07, 0.04], [0.43, 1], [0.45, 1.12]] }), mat = liquid("#4aa7d8", 0.42), col = column(mat, () => G2, g);
  g.add(G2.model());
  col.set(0.07, 0.74);
  const N = 46, B = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshPhysicalMaterial({ color: "#eefaff", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.75 }), N), M = new T.Matrix4(), P = Array.from({ length: N }, (_, i) => ({ a: i * 2.4, r: Math.sqrt((i + 0.5) / N) * 0.36, u: i * 0.618 % 1, s: 0.035 + i * 0.37 % 1 * 0.06 }));
  B.frustumCulled = false;
  B.renderOrder = 4;
  g.add(B);
  let boil = 0, warm = 21;
  g.userData = { mouth: 1.12, hit: [0.54, 1.2], get boil() {
    return boil;
  }, get warm() {
    return warm;
  }, fresh() {
    boil = 0;
    warm = 21;
  }, air(p, dt, t) {
    boil += (clamp((0.055 - p) / 0.03, 0, 1) - boil) * damp(3, dt);
    if (boil > 0.4) warm += (13 - warm) * damp(0.22, dt);
    mat.uniforms.boil.value = boil;
    mat.tick(dt);
    col.set(0.07, 0.74 + 0.035 * boil * Math.sin(t * 13));
    P.forEach((b, i) => {
      b.u = (b.u + dt * (0.7 + b.s * 9) * (0.3 + boil)) % 1;
      const k = boil > 0.03 ? b.s * (0.5 + b.u) * boil * 1.25 : 0;
      M.makeScale(k, k, k).setPosition(Math.cos(b.a + b.u * 2) * b.r, 0.1 + b.u * (0.7 + 0.14 * boil), Math.sin(b.a + b.u * 2) * b.r);
      B.setMatrixAt(i, M);
    });
    B.instanceMatrix.needsUpdate = true;
  } };
  g.userData.air(1, 0, 0);
  return g;
}
function makeCup() {
  const g = new T.Group(), n = navy(), Y = 1.52;
  mesh(box(1.35, 0.1, 0.9, 0.04), n, 0, 0.05, 0, g);
  for (const s of [-1, 1]) mesh(box(0.1, Y, 0.5, 0.03), n, s * 0.6, Y / 2, 0, g);
  const sh = mesh(box(1.32, 0.07, 0.8, 0.03), glass({ body: 0.16, shade: "#bfe2f5" }), 0, Y, 0, g);
  sh.castShadow = false;
  const c = new T.Group();
  g.add(c);
  mesh(turned([[0, -0.26], [0.06, -0.26, 0.01], [0.08, -0.15, 0.03], [0.27, -0.05, 0.03], [0.3, 0, 0.01], [0, 0]], 40), red(), 0, 0, 0, c);
  const k = mesh(new T.TorusGeometry(0.05, 0.017, 8, 20), steel(), 0, -0.29, 0, c);
  const w = mesh(turned([[0, -0.72], [0.24, -0.72, 0.04], [0.24, -0.4, 0.05], [0.07, -0.36, 0.03], [0, -0.33]], 40), paint("#f0b33a", { metalness: 0.55, roughness: 0.32 }), 0, 0, 0, c);
  const f = mesh(new T.CylinderGeometry(0.243, 0.243, 0.26, 32, 1, true, -0.9, 1.8), new T.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: print(256, 128, (q) => {
    eyes(q, 128, 50, 30, 11);
    smile(q, 128, 76, 22);
  }) }), 0, -0.57, 0, c);
  f.castShadow = false;
  let y = Y - 0.035, v = 0, off = false;
  const put = () => {
    c.position.y = y;
  };
  put();
  g.userData = { mouth: 1.65, hit: [0.66, 1.65], get off() {
    return off;
  }, fresh() {
    y = Y - 0.035;
    v = 0;
    off = false;
    c.rotation.z = 0;
    put();
  }, air(p, dt, t, info) {
    if (!off && p < 0.3) {
      off = true;
      info?.drop?.();
    }
    if (off) {
      const low = 0.1 + 0.74;
      v -= 14 * dt;
      y += v * dt;
      if (y < low) {
        y = low;
        if (v < -1) info?.clonk?.();
        v = v < -1.2 ? -v * 0.28 : 0;
      }
      c.rotation.z = mix(c.rotation.z, 0.16, damp(4, dt));
    } else c.rotation.z = calm ? 0 : Math.sin(t * 34) * 0.012 * clamp((0.6 - p) * 4, 0, 1);
    put();
  } };
  return g;
}
function createAir(parent, stage, N = 100) {
  const pos = new Float32Array(N * 3).fill(-90), g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(pos, 3));
  const map = print(48, 48, (q) => {
    const r = q.createRadialGradient(18, 17, 2, 24, 24, 21);
    r.addColorStop(0, "#ffffff");
    r.addColorStop(0.35, "#9bdcff");
    r.addColorStop(1, "#1c7fc4");
    q.fillStyle = r;
    q.beginPath();
    q.arc(24, 24, 21, 0, 7);
    q.fill();
  }), m = new T.Points(g, new T.PointsMaterial({ size: 0.5, map, transparent: true, depthWrite: false, toneMapped: false }));
  m.frustumCulled = false;
  m.renderOrder = 5;
  m.userData.fit = false;
  parent.add(m);
  const at = V(0, 0, 0), P = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0.2, z: 0, vx: 0, vy: 0, vz: 0, on: false })), R = JAR.r - 0.14, H = JAR.h - 0.3, kick = (b, s) => {
    const a = Math.random() * 6.283, u = Math.random() * 2 - 1, q = Math.sqrt(1 - u * u);
    b.vx = Math.cos(a) * q * s;
    b.vy = u * s;
    b.vz = Math.sin(a) * q * s;
  };
  return { place(x, y, z) {
    at.set(x, y, z);
  }, tick(dt, p, shown, body = 0) {
    m.visible = shown > 0.02;
    m.material.opacity = shown * 0.95;
    if (!m.visible) {
      for (const b of P) b.on = false;
      return;
    }
    const n = Math.round(p * N), f = Math.min(dt, 0.04), full = !P.some((b) => b.on);
    P.forEach((b, i) => {
      const want = i < n;
      if (want && !b.on) {
        b.on = true;
        if (full) {
          do {
            b.x = (Math.random() * 2 - 1) * R;
            b.z = (Math.random() * 2 - 1) * R;
          } while (Math.hypot(b.x, b.z) > R);
          b.y = Math.random() * (H - 0.8) + 0.1;
          kick(b, 0.9);
        } else {
          b.x = 0.9;
          b.y = 0.08;
          b.z = -0.6;
          kick(b, 3.4);
          b.vy = Math.abs(b.vy) + 1;
        }
      }
      if (!b.on) {
        pos[i * 3 + 1] = -90;
        return;
      }
      if (!want) {
        const dx = 0.9 - b.x, dy = 0.04 - b.y, dz = -0.6 - b.z, l = Math.hypot(dx, dy, dz);
        if (l < 0.22) {
          b.on = false;
          pos[i * 3 + 1] = -90;
          return;
        }
        const s = 5.5 * f / l;
        b.x += dx * Math.min(1, s);
        b.y += dy * Math.min(1, s);
        b.z += dz * Math.min(1, s);
      } else {
        const sp = Math.hypot(b.vx, b.vy, b.vz), sl = sp > 1 ? 1 - 0.8 * f : 1;
        b.vx *= sl;
        b.vy *= sl;
        b.vz *= sl;
        const k = calm ? 0.15 : 1;
        b.x += b.vx * f * k;
        b.y += b.vy * f * k;
        b.z += b.vz * f * k;
        const q = Math.hypot(b.x, b.z), top = H - Math.max(0, q - 0.6) * 0.75;
        if (q > R) {
          const nx = b.x / q, nz = b.z / q, d = b.vx * nx + b.vz * nz;
          if (d > 0) {
            b.vx -= 2 * d * nx;
            b.vz -= 2 * d * nz;
          }
          b.x = nx * R;
          b.z = nz * R;
        }
        if (b.y > top) {
          b.y = top;
          b.vy = -Math.abs(b.vy);
        }
        if (b.y < 0.06) {
          b.y = 0.06;
          b.vy = Math.abs(b.vy);
        }
        if (body) {
          const d = Math.hypot(b.x, b.y - body, b.z);
          if (d < body + 0.05 && d > 0.01) {
            const nx = b.x / d, ny = (b.y - body) / d, nz = b.z / d, e = b.vx * nx + b.vy * ny + b.vz * nz;
            if (e < 0) {
              b.vx -= 2 * e * nx;
              b.vy -= 2 * e * ny;
              b.vz -= 2 * e * nz;
            }
            b.x = nx * (body + 0.06);
            b.y = body + ny * (body + 0.06);
            b.z = nz * (body + 0.06);
          }
        }
      }
      pos[i * 3] = at.x + b.x;
      pos[i * 3 + 1] = at.y + b.y;
      pos[i * 3 + 2] = at.z + b.z;
    });
    g.attributes.position.needsUpdate = true;
  } };
}
function createAirFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 160);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 1.1;
  s.add(stage.makeSky([0.2, 0.42, 0.72], 5));
  const d = new T.DirectionalLight("#ffe9c8", 2.8);
  d.position.set(-6, 7, 8);
  s.add(d);
  const OUT = 54, IN = 17, X = 5.6, Y = 3.1, ball = new T.SphereGeometry(0.15, 20, 14), inst = (n, c) => {
    const m = new T.InstancedMesh(ball, paint(c, { roughness: 0.2, clearcoat: 1 }), n);
    m.frustumCulled = false;
    s.add(m);
    return m;
  }, mo = inst(OUT, "#8fd8ff"), mi = inst(IN, "#ffd873"), skin = new T.Mesh(new T.SphereGeometry(1, 64, 44), new T.MeshPhysicalMaterial({ color: "#ff4d6b", roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.34, depthWrite: false }));
  skin.renderOrder = 3;
  s.add(skin);
  const hits = Array.from({ length: 14 }, () => {
    const m = new T.Mesh(new T.ConeGeometry(0.12, 0.34, 16), new T.MeshBasicMaterial({ color: "#fff", transparent: true, toneMapped: false }));
    m.visible = false;
    m.renderOrder = 5;
    s.add(m);
    return { m, l: 0 };
  });
  let hn = 0;
  const M = new T.Matrix4(), rnd = /* @__PURE__ */ (() => {
    let r = 7;
    return () => (r = r * 16807 % 2147483647) / 2147483647;
  })();
  const mk = (n, inside) => Array.from({ length: n }, () => {
    const a = rnd() * 6.283;
    let x, y;
    do {
      x = (rnd() * 2 - 1) * (inside ? 1 : X);
      y = (rnd() * 2 - 1) * (inside ? 1 : Y);
    } while (inside ? Math.hypot(x, y) > 0.9 : Math.hypot(x, y) < 1.8);
    return { x, y, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, k: 1 };
  }), O = mk(OUT, false), I = mk(IN, true), S = 1.38, L = 2.55;
  let mt = 0, R = S;
  const seg = (a, b) => ease(clamp((mt - a) / (b - a), 0, 1)), F = {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    camera: cam,
    tip: "Press a ball to see its name.",
    things: () => [{ mesh: mo, name: "Air outside", flat: true }, { mesh: mi, name: "Air inside", flat: true }, { mesh: skin, name: "Balloon", flat: true }],
    tick(dt, t, hold) {
      if (!hold) mt += dt * 0.9;
      const T0 = film2.at, away = seg(T0[2], T0[2] + 3) * (1 - seg(T0[4], T0[4] + 2)), big = seg(T0[3], T0[3] + 2.6) * (1 - seg(T0[4] + 0.4, T0[4] + 2.8)), show = seg(T0[0] - 1, T0[0]);
      R = mix(S, L, big);
      skin.scale.setScalar(Math.max(1e-3, R * show));
      skin.visible = show > 0.01;
      const f = calm ? 0 : Math.min(dt, 0.04), left = Math.round(mix(OUT, 4, away));
      const hit = (x, y, out) => {
        const show2 = out ? mt > T0[0] : mt > T0[1];
        if (!show2) return;
        const h = hits[hn++ % hits.length], l = Math.hypot(x, y);
        h.l = 1;
        h.x = x / l;
        h.y = y / l;
        h.out = out;
        h.m.material.color.set(out ? "#cfeeff" : "#ffe9a8");
      };
      O.forEach((b, i) => {
        b.k += ((i < left ? 1 : 0) - b.k) * damp(3, dt);
        b.x += b.vx * f;
        b.y += b.vy * f;
        if (Math.abs(b.x) > X) {
          b.x = Math.sign(b.x) * X;
          b.vx = -Math.sign(b.x) * Math.abs(b.vx);
        }
        if (Math.abs(b.y) > Y) {
          b.y = Math.sign(b.y) * Y;
          b.vy = -Math.sign(b.y) * Math.abs(b.vy);
        }
        const l = Math.hypot(b.x, b.y) || 0.01, r2 = R + 0.17;
        if (show > 0.5 && l < r2) {
          const nx = b.x / l, ny = b.y / l, e = b.vx * nx + b.vy * ny;
          if (e < 0) {
            b.vx -= 2 * e * nx;
            b.vy -= 2 * e * ny;
            if (i < left && b.k > 0.6) hit(b.x, b.y, true);
          }
          b.x = nx * r2;
          b.y = ny * r2;
        }
        const k = b.k > 0.02 ? b.k : 0;
        M.makeScale(k, k, k).setPosition(b.x, b.y, 0.1);
        mo.setMatrixAt(i, M);
      });
      mo.instanceMatrix.needsUpdate = true;
      I.forEach((b, i) => {
        b.x += b.vx * f;
        b.y += b.vy * f;
        const l = Math.hypot(b.x, b.y) || 0.01, r2 = R - 0.17;
        if (l > r2) {
          const nx = b.x / l, ny = b.y / l, e = b.vx * nx + b.vy * ny;
          if (e > 0) {
            b.vx -= 2 * e * nx;
            b.vy -= 2 * e * ny;
            hit(b.x, b.y, false);
          }
          b.x = nx * r2;
          b.y = ny * r2;
        }
        M.makeScale(show || 1e-3, show || 1e-3, show || 1e-3).setPosition(b.x, b.y, 0.1);
        mi.setMatrixAt(i, M);
      });
      mi.instanceMatrix.needsUpdate = true;
      mo.boundingSphere = mi.boundingSphere = null;
      for (const h of hits) {
        h.l = Math.max(0, h.l - dt * 2.4);
        h.m.visible = h.l > 0.02;
        if (!h.m.visible) continue;
        const q = h.out ? R + 0.42 - (1 - h.l) * 0.3 : R - 0.42 + (1 - h.l) * 0.3;
        h.m.position.set(h.x * q, h.y * q, 0.5);
        h.m.rotation.z = Math.atan2(h.y, h.x) + (h.out ? Math.PI / 2 : -Math.PI / 2);
        h.m.material.opacity = h.l;
      }
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const r = 3.7 / Math.tan(0.262) * Math.max(1, 1.72 / cam.aspect), th = stage.view.th;
      cam.position.set(Math.sin(th) * r, 0, Math.cos(th) * r);
      cam.lookAt(0, 0, 0);
    },
    draw() {
      stage.draw(s, cam);
    }
  };
  return F;
}

// app/labs/jar-lab.js
import { flecks } from "../core/fx.js";
import { sound } from "../core/sound.js";
var film = { create: createAirFilm, at: [3.6, 7.6, 11.6, 15.6, 19.6], end: 23.2, captions: [[0, "Air is made of tiny particles that never stop moving. They are far too small to see."], [3.8, "They bump into the balloon from outside. Every bump is a tiny push inwards."], [7.6, "The air inside the balloon bumps too, and pushes outwards. Both pushes are equal."], [11.6, "The pump takes away the air outside. Now there are hardly any bumps from there."], [15.6, "The push from inside wins, so the balloon grows."], [19.6, "The air comes back and pushes the balloon small again."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>The air around us pushes on everything from all sides, all the time, and we only notice it when it is gone.</p></div>
<div><h3>How the round works</h3><p>A pupil puts one of five things on the plate, and the glass jar comes down over it. The class says what will happen and presses that answer. Then someone turns the wheel and pumps the air out: the dial and the floating dots show how much is left. At the end the red tap lets the air back in. <b>There are five surprises</b>: a balloon, a marshmallow, a ringing clock, a glass of water and a suction cup.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Stop halfway.</b> Pump out half of the air and wait. What has changed so far, and what has not?</li><li><b>Watch the bell.</b> Turn the sound up, then look closely when it goes quiet. Is the little hammer still moving?</li><li><b>Twice in a row.</b> Pump the same marshmallow again. Does it grow as big as the first time?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Nobody blew into the balloon. Where did the push come from?</li><li>Why don’t we feel the air pushing on us?</li><li>Would you hear a bell on the Moon?</li><li>On a high mountain there is less air. What happens to a bag of crisps up there?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Use only a jar made for vacuum, never an ordinary glass or bottle: the air outside pushes hard, and weak glass can break inwards. Check it for scratches and chips, wear eye protection, and keep the class behind a screen or a few steps back. Never put anything living in the jar. Keep water away from the pump, and don’t eat the marshmallows afterwards.</p></div>
<div><h3>Where it fits</h3><p>Grade 5: matter is made of particles too small to be seen, such as air (NGSS 5-PS1-1). Grade 1: sound and shaking things (1-PS4-1). Middle school: how the movement of particles explains gases (MS-PS1-4). See the demonstrations from <a href="https://ucscphysicsdemo.sites.ucsc.edu/?p=5308">UC Santa Cruz</a> and the <a href="https://lecdem.physics.umd.edu/i/i3/i3-42.html">University of Maryland</a>, and boiling without heat from <a href="https://interactivetextbooks.tudelft.nl/showthephysics/demos/demo54/demo54.html">TU Delft</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>All five things really behave like this. The dots only stand for the air: a real jar this size holds more particles than there are grains of sand on Earth. A real pump needs a minute or more, and the bell usually stays faintly audible, because some sound travels through the plate. A real balloon’s rubber also pulls back, so how much it grows depends on the balloon. We made the marshmallow a little livelier than it is.</p></div>`;
var G = {
  // the class guess for each thing: three answers, and which one is right
  balloon: { ask: "What will the balloon do without air around it?", say: ["Get bigger", "Get smaller", "Nothing"], right: 0, gone: "The balloon grew! No air pushes on it from outside now, so the air inside spreads out.", back: "The air came back and squeezed the balloon small again.", out: "Got bigger" },
  mallow: { ask: "What will the marshmallow do without air around it?", say: ["Get bigger", "Get smaller", "Nothing"], right: 0, gone: "It swelled up! A marshmallow is full of tiny air bubbles, and all of them grew.", back: "Squashed! Some of its own air got away, so now it is smaller than before.", out: "Got bigger" },
  clock: { ask: "What will happen to the sound of the bell?", say: ["Get louder", "Get quieter", "Nothing"], right: 1, gone: "Silence! The bell is still ringing, but sound needs air to travel to you.", back: "Ring, ring! The air carries the sound again.", out: "Went quiet" },
  water: { ask: "What will cool water do without air above it?", say: ["Freeze", "Boil", "Nothing"], right: 1, gone: "The water is boiling, and it is not even warm! Air normally holds it down.", back: "The boiling stopped. The water is even a little colder now.", out: "Boiled" },
  cup: { ask: "What will the suction cup do without air?", say: ["Hold tighter", "Fall off", "Nothing"], right: 1, gone: "It fell off! It was never sticky. The air was pressing it on.", back: "The air is back, but now someone must press the cup on again.", out: "Fell off" }
};
var KEYS = Object.keys(G);
var LOW = 0.015;
var GAP = 2.2;
var jar_lab_default = {
  id: "jar",
  title: "The no-air jar",
  blurb: "Pump the air away, and watch a marshmallow grow and a bell go silent.",
  topic: "Air pressure",
  subject: "Physics",
  thumb: "assets/jar.jpg",
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { on: null, p: 1, lift: 1, shut: 0, auto: false, angle: 0, spin: 0, fill: false, guess: null, told: "", full: true, done: false, wait: 0, joy: 0, ring: 0, open: 0, air: 0 }, tested = /* @__PURE__ */ new Set();
    let cleared = null, runs = store.get("jar", {});
    if (!runs || typeof runs !== "object" || Array.isArray(runs)) runs = {};
    const base = makeBase(), jar = makeJar(), pumpM = makePump(), valveM = makeValve(), air = createAir(group, stage), star = flecks(group, 90), mid = V2(0, 0, 0);
    group.add(base, jar);
    let hose = null;
    const plate = { place: true, x: 0, z: 0, top: JAR.top, arrow: 2.6, r: 2, ring: 1.4, bottom: () => JAR.top, label: "the plate" }, thing = () => S.on && items[S.on], empty = () => S.p <= LOW + 4e-3, stuck = () => S.p < 0.97;
    const hands = createHands({ stage, elephant, group, rules: {
      say: (s) => ui.note(s, 5),
      loud: () => S.auto || S.fill || S.spin > 0.5,
      can: (i) => !(i.on && stuck()),
      targets: (i) => i?.kind === "place" ? [plate] : [],
      refuse: () => stuck() ? "You can’t lift the jar now: the air outside presses it down. Let the air in first." : "",
      onDrop(i) {
        const o = thing();
        if (o && o !== i) put(o, false);
        put(i, true);
        S.on = i.key;
        S.guess = null;
        S.told = "";
        S.done = false;
        S.full = true;
        i.model.userData.fresh();
        if (i.key === "clock") S.ring = 1e9;
        sound.pop(360, 0.1, 1.3);
        ui.note("");
        refresh();
      },
      onTap() {
        if (!stuck()) {
          ui.note(S.on ? "The jar is full of air. Pump it out first." : "Put something on the plate first.", 4);
          valve.shake = 0.4;
          return;
        }
        S.auto = false;
        S.fill = true;
        sound.pop(200, 0.12, 2);
        ui.note("");
        refresh();
      },
      onTurn(i, d, auto) {
        if (!S.on) {
          ui.note("Put something on the plate first.", 4);
          return;
        }
        if (S.fill) return;
        if (S.done) {
          S.done = false;
          S.told = "";
          S.full = true;
        }
        if (auto) {
          S.auto = !empty();
          if (empty()) ui.note("The jar is empty. Now let the air back in.", 4);
          refresh();
          return;
        }
        if (Math.abs(d) < 5e-4) return;
        S.auto = false;
        S.angle += d;
        S.spin = Math.max(S.spin, Math.abs(d) * 20);
        S.p = Math.max(LOW, S.p * Math.exp(-Math.abs(d) * 0.13));
      },
      next(more) {
        const left = KEYS.find((k) => !tested.has(k));
        if (!S.on || S.done) return left ? { key: left, to: plate } : null;
        if (S.fill || S.auto || S.told === "back") return null;
        if (S.told === "gone") return { key: "valve", to: plate };
        if (!empty()) return S.guess !== null || more || hands.idle > 9 || stuck() ? { key: "pump", to: plate } : null;
        return null;
      }
    } }), items = hands.items;
    const grow = (m, k) => {
      m.scale.setScalar(k);
      m.userData.mouth *= k;
      m.userData.hit = m.userData.hit.map((v) => v * k);
      return m;
    };
    hands.add("balloon", grow(makeBalloon(), 1.3), { kind: "place", name: "Balloon" });
    hands.add("mallow", grow(makeMallow(), 1.35), { kind: "place", name: "Marshmallow" });
    hands.add("clock", grow(makeClock(), 1.3), { kind: "place", name: "Alarm clock" });
    hands.add("water", grow(makeWater(), 1.3), { kind: "place", name: "Cool water" });
    hands.add("cup", grow(makeCup(), 1.28), { kind: "place", name: "Suction cup" });
    hands.add("pump", pumpM, { kind: "turn", name: "Turn the pump", cy: pumpM.userData.cy, grip: 4.3 });
    const valve = hands.add("valve", valveM, { kind: "tap", name: "Let the air in" });
    const bench = {}, seat = (it) => {
      const b = bench[it.key];
      if (it.on) it.home.set(mid.x, JAR.top, mid.z);
      else it.home.set(b[0], 0, b[1]);
    };
    function put(it, on) {
      it.on = on;
      it.onAuto = on ? () => {
        if (stuck()) {
          ui.note("You can’t lift the jar now: the air outside presses it down. Let the air in first.", 5);
          return;
        }
        away();
      } : null;
      seat(it);
      if (!on) {
        it.model.userData.fresh();
        if (it.key === "clock") {
          it.model.userData.ring = false;
          S.ring = 0;
        }
      }
    }
    function away() {
      const o = thing();
      if (!o) return;
      put(o, false);
      S.on = null;
      S.guess = null;
      S.told = "";
      S.done = false;
      sound.pop(240, 0.06, 0.9);
      ui.note("");
      refresh();
    }
    function result() {
      const g = G[S.on], hit = S.guess !== null && S.guess === g.right, r = runs[S.on] || [0, 0, 0];
      S.told = "gone";
      tested.add(S.on);
      runs = { ...runs, [S.on]: [r[0] + 1, r[1] + (S.guess !== null ? 1 : 0), r[2] + (hit ? 1 : 0)] };
      cleared = null;
      store.set("jar", runs);
      S.joy = hit ? 2 : 1.3;
      if (S.on !== "clock") [0, 4, 7].forEach((k, i) => setTimeout(() => sound.note(523 * 2 ** (k / 12), 0.1, 0.8), i * 100));
      if (hit) star.tick(0.05, 260, 5, ["#ffc93d", "#ff6b4a", "#4fd8ff", "#ffffff"], mid.x + 2.2, 3, mid.z + 1.6);
      ui.note((S.guess === null ? "" : hit ? "You guessed it! " : "Surprise! ") + g.gone, 9);
      refresh();
    }
    function fresh() {
      if (S.on) {
        const o = thing();
        put(o, false);
      }
      for (const k of KEYS) items[k].model.userData.fresh();
      items.clock.model.userData.ring = false;
      tested.clear();
      Object.assign(S, { on: null, p: 1, auto: false, fill: false, guess: null, told: "", done: false, full: true, ring: 0 });
      ui.note("");
      refresh();
    }
    const pick = (k) => () => {
      S.guess = k;
      sound.pop(520, 0.08, 1.3);
      ui.note("Good. Now pump the air out and find out!", 6);
      refresh();
    }, asking = () => S.on && !S.done && S.guess === null && !stuck() && !S.told && !S.auto;
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: [...KEYS, "pump", "valve"],
      extraKeys: [],
      keyName: (i) => i.on ? "Take it off the plate" : { balloon: "Put the balloon under the jar", mallow: "Put the marshmallow under the jar", clock: "Put the alarm clock under the jar", water: "Put the glass of water under the jar", cup: "Put the suction cup under the jar", pump: "Pump the air out", valve: "Let the air back in" }[i.key],
      layout(n) {
        const L = n ? { e: [-3, -4.6, 0.3], base: [0.9, -1.6], pump: [3.6, 3.3], valve: [1.3, 4.9], balloon: [-4.1, 4.9], mallow: [-2.5, 5.1], clock: [-0.8, 5.2], water: [-3.9, 1.5], cup: [-1.9, 1.3] } : { e: [-7.2, -2.2, 0.4], base: [-0.6, -0.1], pump: [4.5, 0.5], valve: [2.4, 2.2], balloon: [-7.2, 2.5], mallow: [-5.5, 3.1], clock: [-3.7, 3.2], water: [6.5, 3.6], cup: [7.7, -0.9] };
        elephant.place(...L.e);
        jar.position.set(L.base[0], JAR.top + GAP, L.base[1]);
        base.userData.lift(GAP);
        elephant.brush.visible = false;
        mid.set(L.base[0], 0, L.base[1]);
        base.position.copy(mid);
        plate.x = mid.x;
        plate.z = mid.z;
        air.place(mid.x, JAR.top, mid.z);
        for (const k of KEYS) bench[k] = L[k];
        if (hose) {
          group.remove(hose);
          hose.geometry.dispose();
        }
        const v = L.valve, q = L.pump;
        hose = makeHose([V2(mid.x + 1.9, 0.2, mid.z + 0.5), V2(mix2(mid.x + 2, v[0], 0.5), 0.12, mix2(mid.z + 0.6, v[1], 0.6)), V2(v[0], 0.12, v[1]), V2(mix2(v[0], q[0], 0.5), 0.12, mix2(v[1], q[1], 0.6) + 0.3), V2(q[0] - 0.9, 0.3, q[1])]);
        group.add(hose);
        stage.dress(hose);
        hands.layout({ pump: q, valve: v, ...Object.fromEntries(KEYS.map((k) => [k, L[k]])) });
        for (const k of KEYS) {
          seat(items[k]);
          items[k].pos.copy(items[k].home);
        }
      },
      leave() {
        elephant.brush.visible = true;
        S.auto = false;
        sound.hiss(0, 900);
      },
      frame: (n) => ({ tall: n ? 9.6 : 7.4, wide: n ? 10 : 17, lift: n ? 3.4 : 2.9, z: n ? 1 : 0.3, pitch: n ? 0.14 : 0 }),
      tick(dt, t) {
        const o = thing(), coming = KEYS.some((k) => (hands.held === items[k] || hands.busy === items[k] || hands.chosen === items[k]) && !stuck()), up = !o || S.done || coming ? 1 : 0;
        S.lift += (up - S.lift) * damp2(up ? 5 : 3.4, dt);
        if (up < 0.5 && S.lift < 0.012 && S.lift > 0) {
          S.lift = 0;
          sound.pop(150, 0.1, 0.7);
        }
        const y = JAR.top + S.lift * GAP;
        jar.position.set(mid.x, y, mid.z);
        base.userData.lift(S.lift * GAP);
        if (S.auto) {
          if (S.lift < 0.02) {
            S.p = Math.max(LOW, S.p * Math.exp(-dt * 0.95));
            S.angle -= dt * 7.5;
            S.spin = 7.5;
          }
          if (empty()) {
            S.auto = false;
            refresh();
          }
        }
        S.spin *= 1 - damp2(6, dt);
        pumpM.userData.turn(S.angle);
        if (S.fill) {
          S.p += (1.06 - S.p) * damp2(1.7, dt);
          if (S.p >= 0.985) {
            S.p = 1;
            S.fill = false;
            S.told = "back";
            S.wait = 2.6;
            ui.note(G[S.on].back, 8);
            refresh();
          }
        }
        S.open += ((S.fill ? 1 : 0) - S.open) * damp2(9, dt);
        valveM.userData.open(S.open);
        pumpM.userData.show(S.p);
        if (S.told === "back" && !S.done && (S.wait -= dt) <= 0) {
          S.done = true;
          if (S.on === "clock") S.ring = t + 3;
          refresh();
          if (tested.size === 5 && !S.party) {
            S.party = true;
            S.joy = 3;
            star.tick(0.05, 800, 6, ["#ffc93d", "#ff6b4a", "#4fd8ff", "#b06aff", "#ffffff"], mid.x, 5, mid.z + 1.6);
          }
        }
        if (tested.size < 5) S.party = false;
        hands.tick(dt, t);
        star.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        for (const k of KEYS) {
          const it = items[k];
          if (hands.held !== it) it.stay = false;
          else if (it.on && it.pos.distanceTo(it.home) > 1.3) {
            put(it, false);
            S.on = null;
            S.guess = null;
            S.told = "";
            S.done = false;
            it.stay = true;
            refresh();
          }
          const u = it.model.userData;
          u.air(it.on ? S.p : 1, dt, t, k === "cup" ? { drop: () => sound.pop(700, 0.12, 0.5), clonk: () => sound.pop(170, 0.16, 0.6) } : null);
        }
        const c = items.clock, cu = c.model.userData;
        if (S.ring > 1e8 && !c.on) S.ring = 0;
        cu.ring = !!c.on && S.ring > t;
        if (cu.ring && (S.beat = (S.beat || 0) - dt) <= 0) {
          S.beat = 0.085;
          S.tock = !S.tock;
          if (cu.loud > 0.02) sound.note(S.tock ? 1480 : 1320, 0.05 * cu.loud, 0.22);
        }
        const seen = S.lift < 0.03 || S.air > 0.5 ? 1 : 0;
        S.air = S.lift < 0.05 ? Math.min(1, S.air + dt * 1.6) : Math.max(0, S.air - dt * 3);
        const size = S.on === "balloon" ? 0.65 * items.balloon.model.userData.size ** (1 / 3) : 0;
        air.tick(dt, S.p, S.air, size * 1);
        if (S.auto || S.spin > 0.5) sound.hiss(0.05 * clamp2(S.spin / 7, 0, 1), 260);
        else if (S.fill) sound.hiss(0.11, 2400);
        else if (S.hissed) sound.hiss(0, 900);
        S.hissed = S.auto || S.fill || S.spin > 0.5;
        if (S.on && !S.fill && S.told !== "gone" && S.p < 0.035) {
          S.settle = (S.settle || 0) + dt;
          if (S.settle > 1.3) {
            S.settle = 0;
            result();
          }
        } else S.settle = 0;
        const act = hands.held || hands.busy;
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : 0, look: act?.kind === "place" ? act.pos : S.on ? V2(mid.x, 1.8, mid.z + 1) : stage.camera.position, quiet: S.auto || S.fill || S.settle > 0 };
      },
      done: () => tested.size === 5 && "You have tried all five things! Which one surprised you most?",
      hint() {
        const n = tested.size;
        if (!S.on || S.done) return n === 5 ? "You have tried all five things! Which one surprised you most?" : n ? `${n} of 5 things tested. Put the next one on the plate.` : "Put something on the plate. The jar comes down by itself.";
        if (S.fill) return "The air rushes back in…";
        if (S.told === "gone") return "Now press the red tap to let the air back in.";
        if (S.told === "back") return G[S.on].back;
        if (S.auto) return "The air is going out. Watch closely…";
        if (S.guess === null && !stuck()) return G[S.on].ask;
        return "Turn the pump until the jar is empty.";
      },
      step: () => tested.size === 5 && (S.done || !S.on) ? null : [!S.on || S.done ? 1 : S.told || S.fill ? 4 : S.guess === null && !stuck() && !S.auto ? 2 : 3, 4],
      restart: () => !asking() && (tested.size || S.on) ? fresh : null,
      buttons: () => asking() ? G[S.on].say.map((label, k) => ({ label, go: pick(k) })) : [],
      targetsFor: (i) => i.kind === "place" && !i.on ? [{ label: "the plate", target: plate }] : null,
      stats() {
        const o = thing(), u = o?.model.userData, r = !o ? ["–", "what changes"] : S.on === "balloon" || S.on === "mallow" ? [(u.size < 9.95 ? u.size.toFixed(1) : Math.round(u.size)) + " ×", S.on === "balloon" ? "size of the balloon" : "its size"] : S.on === "clock" ? [Math.round(u.loud * 100) + " %", "how loud it is"] : S.on === "water" ? [Math.round(u.warm) + " °C", "water temperature"] : [u.off ? "No" : "Yes", "holding on"];
        return [[Math.max(1, Math.round(S.p * 100)) + " %", "air in the jar"], r, [`${tested.size} of 5`, "things tested"]];
      },
      chart: {
        empty: "Everything you test lands here, with the guesses of the class.",
        count: () => Object.values(runs).reduce((a, b) => a + b[0], 0),
        canUndo: () => !!cleared,
        clear() {
          if (cleared) {
            runs = cleared;
            cleared = null;
          } else {
            cleared = runs;
            runs = {};
          }
          store.set("jar", runs);
        },
        html: () => KEYS.filter((k) => runs[k]?.[0]).map((k) => `<li><div class="t"><span>${items[k].name}</span><b>${G[k].out}</b></div>${runs[k][1] ? `<p style="margin:2px 0 0">${`Right guesses: ${runs[k][2]} of ${runs[k][1]}`}</p>` : ""}</li>`).join("")
      },
      debug: { S, tested, items }
    };
    return lab;
  }
};
export {
  jar_lab_default as default
};
