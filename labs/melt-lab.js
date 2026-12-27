// app/labs/melt-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, damp as damp2, mix as mix2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, paint as paint2 } from "../core/kit.js";
import { label } from "../core/rice.js";
import { makeSuspect } from "../core/detective.js";
import { makeFalling } from "../core/drops.js";

// app/core/kitchen.js
import * as T from "three";
import { V, clamp, mix, damp, calm } from "../core/util.js";
import { mesh, paint, box, turned, print } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { makeFilm } from "../core/filmkit.js";
var TAU = Math.PI * 2;
var M4 = new T.Matrix4();
var D3 = new T.Object3D();
var C = new T.Color();
var C2 = new T.Color();
var rnd = (i) => {
  const v = Math.sin(i * 91.7 + 3.1) * 43758.5453;
  return v - Math.floor(v);
};
var sm = (a, b, x) => {
  x = clamp((x - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
var chrome = new T.MeshStandardMaterial({ color: "#e3e8ec", metalness: 1, roughness: 0.14, envMapIntensity: 1.2 });
var rect = (a, b, n = 9) => (q) => (Math.abs(Math.cos(q) / a) ** n + Math.abs(Math.sin(q) / b) ** n) ** (-1 / n);
var round = (r) => () => r;
var star = (r) => (q) => r * (1 + 0.2 * Math.cos(5 * (q - Math.PI / 2 * 3)) + 0.03 * Math.cos(10 * (q - Math.PI / 2 * 3)));
var wavy = (r, s = 0) => (q) => r * (1 + 0.06 * Math.sin(3 * q + s) + 0.05 * Math.sin(5 * q + 1 + s));
var SHAPE = { choc: { a: { rho: rect(0.92, 0.6), H: 0.26, dome: 0, g: 1 }, b: { rho: wavy(1), H: 0.1, dome: 0.55 }, c: { rho: star(0.8), H: 0.3, dome: 0.06 }, col: "#5a2d16", rough: 0.22 }, ice: { a: { rho: rect(0.52, 0.52, 7), H: 0.92, dome: 0.04 }, b: { rho: wavy(1.02, 2), H: 0.07, dome: 0.5 }, c: { rho: star(0.8), H: 0.32, dome: 0.06 }, col: "#bfe9ff", rough: 0.04, clear: 0.62 }, butter: { a: { rho: rect(0.82, 0.46), H: 0.46, dome: 0 }, b: { rho: wavy(0.98, 4), H: 0.09, dome: 0.5 }, c: { rho: star(0.8), H: 0.3, dome: 0.06 }, col: "#ffd95c", rough: 0.3 }, wax: { a: { rho: round(0.34), H: 1.25, dome: 0.1 }, b: { rho: wavy(0.96, 1), H: 0.1, dome: 0.5 }, c: { rho: star(0.8), H: 0.32, dome: 0.06 }, col: "#ff6f91", rough: 0.26 }, egg: { a: { rho: wavy(0.92, 5), H: 0.13, dome: 0.7 }, b: { rho: wavy(1, 5), H: 0.13, dome: 0.45 }, c: null, col: "#f3efd9", rough: 0.12, clear: 0.5 }, dough: { a: { rho: round(0.62), H: 0.55, dome: 0.85, ball: 1 }, b: { rho: round(0.9), H: 0.95, dome: 0.8, ball: 1 }, c: null, col: "#f3dfb4", rough: 0.75 } };
function makeThing(kind, stage) {
  const g = new T.Group(), lo = stage.quality > 1;
  g.userData = { mouth: 1.5, hit: [1, 1.4] };
  if (kind === "corn") {
    const N = 22, k = new T.InstancedMesh(new T.SphereGeometry(1, 12, 9).scale(0.1, 0.085, 0.075), new T.MeshPhysicalMaterial({ color: "#f5b324", roughness: 0.25, clearcoat: 0.8 }), N), pf = new T.Group();
    for (let i = 0; i < 6; i++) mesh(new T.SphereGeometry(0.105 + rnd(i) * 0.03, 9, 7), paint(i === 5 ? "#f0c869" : "#fffaf0", { roughness: 0.8 }), Math.cos(i * 1.25) * 0.1, 0.02 + i % 2 * 0.08, Math.sin(i * 1.25) * 0.1, pf);
    const f = fuse(pf, { roughness: 0.75, clearcoat: 0 }).children[0], p = new T.InstancedMesh(f.geometry, f.material, N);
    [k, p].forEach((m2) => {
      m2.castShadow = true;
      m2.frustumCulled = false;
      g.add(m2);
    });
    const Lk = Array.from({ length: N }, (_, i) => ({ a: i * 2.4, r: Math.sqrt((i + 0.5) / N) * 0.78, t: 0.28 + rnd(i) * 0.62, j: 0, ty: 0.05 + i % 3 * 0.1 }));
    let was2 = [-1, -1];
    return { g, kind, N, get popped() {
      return Lk.filter((q) => q.t < was2[0]).length;
    }, set(h, c) {
      void c;
      was2 = [h, 0];
      Lk.forEach((q, i) => {
        const pop = h > q.t, d = pop ? clamp((h - q.t) / 0.1, 0, 1) : 0, x = Math.cos(q.a) * q.r, z = Math.sin(q.a) * q.r;
        D3.position.set(x + Math.sin(h * 90 + i) * (pop ? 0 : 0.012 * h), 0.08, z);
        D3.rotation.set(q.a, q.a * 2, 0);
        D3.scale.setScalar(pop ? 0 : 1);
        D3.updateMatrix();
        k.setMatrixAt(i, D3.matrix);
        D3.position.set(x * 1.05, q.ty + 0.12 + Math.sin(d * Math.PI) * (1 + rnd(i + 5) * 1.1), z * 1.05);
        D3.rotation.set(d * 6 + i, d * 5, i);
        D3.scale.setScalar(pop ? 0.55 + 0.75 * Math.min(1, d * 3) : 0);
        D3.updateMatrix();
        p.setMatrixAt(i, D3.matrix);
      });
      k.instanceMatrix.needsUpdate = p.instanceMatrix.needsUpdate = true;
    } };
  }
  const s = SHAPE[kind], A = lo ? 44 : 72, R = lo ? 14 : 20, n = (A + 1) * (R + 1), geo = new T.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3).fill(1), idx = [];
  for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) {
    const a = i * (A + 1) + j, b = a + A + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.BufferAttribute(col, 3));
  geo.setIndex(idx);
  const m = new T.MeshPhysicalMaterial({ color: s.col, roughness: s.rough, clearcoat: kind === "dough" ? 0 : 1, clearcoatRoughness: 0.12, vertexColors: true, envMapIntensity: 1.2, transparent: !!s.clear, opacity: s.clear || 1 }), o = new T.Mesh(geo, m);
  o.castShadow = o.receiveShadow = true;
  o.renderOrder = s.clear ? 4 : 0;
  g.add(o);
  const at = (q, j, i) => {
    const v = i / R, a = j / A * TAU, r = q.rho(a), T0 = 0.62;
    let k, y;
    if (v < T0) {
      k = v / T0 * 0.94;
      y = q.ball ? q.H * Math.sqrt(1 - q.dome * k * k) : q.H * (1 - q.dome * k * k);
    } else {
      const u = (v - T0) / (1 - T0), b = Math.sin(u * Math.PI / 2);
      k = 0.94 + 0.06 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2);
      y = q.H * (q.ball ? Math.sqrt(1 - q.dome * 0.8836) : 1 - q.dome * 0.8836) * (1 - b * b * (3 - 2 * b));
    }
    const x = Math.cos(a) * r * k, z = Math.sin(a) * r * k;
    if (q.g && v < T0) {
      const c = (t, w) => Math.min(1, Math.abs(t) / w), gx = Math.min(c(x - 0.3, 0.05), c(x + 0.3, 0.05), c(z, 0.05));
      y -= 0.09 * (1 - gx * gx);
    }
    return [x, y, z];
  };
  let yolk = null, wick = null;
  if (kind === "egg") {
    yolk = mesh(new T.SphereGeometry(0.36, 28, 18), new T.MeshPhysicalMaterial({ color: "#ffa514", roughness: 0.1, clearcoat: 1 }), 0, 0.12, 0, g);
    yolk.scale.y = 0.62;
  }
  if (kind === "wax") wick = mesh(new T.CylinderGeometry(0.025, 0.025, 0.22, 8), paint("#3a2d24"), 0, 1.3, 0, g);
  let was = [-1, -1];
  const brown = new T.Color("#c07a32"), crust = new T.Color("#c9832f");
  return { g, kind, set(h, c = 0) {
    if (Math.abs(h - was[0]) < 2e-3 && Math.abs(c - was[1]) < 2e-3) return;
    was = [h, c];
    const k = sm(0.08, 0.95, h), e = s.c ? sm(0.05, 0.9, c) : 0;
    let q = 0;
    for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++, q++) {
      const a = at(s.a, j, i), b = at(s.b, j, i);
      let [x, y, z] = [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
      if (e) {
        const d = at(s.c, j, i);
        x = mix(x, d[0], e);
        y = mix(y, d[1], e);
        z = mix(z, d[2], e);
      }
      if (kind === "egg") y += 0.03 * k * Math.sin(j * 0.9 + i) * (i / R);
      pos[q * 3] = x;
      pos[q * 3 + 1] = Math.max(0, y);
      pos[q * 3 + 2] = z;
      if (kind === "egg") {
        C.set("#ffffff").lerp(brown, k * sm(0.8, 1, i / R) * (0.55 + 0.45 * Math.sin(j * 0.7)));
        col[q * 3] = C.r;
        col[q * 3 + 1] = C.g;
        col[q * 3 + 2] = C.b;
      }
      if (kind === "dough") {
        C.set("#ffffff").lerp(C2.copy(crust).multiplyScalar(0.95 + 0.1 * rnd(q)), sm(0.45, 1, h) * (1 - 0.55 * sm(0.62, 1, i / R)));
        col[q * 3] = C.r;
        col[q * 3 + 1] = C.g;
        col[q * 3 + 2] = C.b;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    geo.computeVertexNormals();
    const N = geo.attributes.normal;
    for (let i = 0; i <= R; i++) {
      const u = i * (A + 1), w = u + A, nx = N.getX(u) + N.getX(w), ny = N.getY(u) + N.getY(w), nz = N.getZ(u) + N.getZ(w), l = Math.hypot(nx, ny, nz) || 1;
      N.setXYZ(u, nx / l, ny / l, nz / l);
      N.setXYZ(w, nx / l, ny / l, nz / l);
    }
    for (let j = 0; j <= A; j++) N.setXYZ(j, 0, 1, 0);
    geo.computeBoundingSphere();
    if (kind === "egg") {
      m.opacity = mix(0.5, 1, sm(0.2, 0.8, h));
      m.color.set("#e8edd8").lerp(C.set("#fffdf6"), sm(0.2, 0.8, h));
      m.roughness = mix(0.06, 0.5, k);
      yolk.material.roughness = mix(0.08, 0.35, k);
      yolk.material.color.set("#ffa514").lerp(C.set("#ffc23a"), k);
    }
    if (kind === "choc" || kind === "butter" || kind === "wax") m.roughness = mix(s.rough, 0.06, k * (1 - e));
    if (wick) wick.visible = h < 0.12;
  } };
}
function makePan() {
  const g = new T.Group(), ring = new T.MeshStandardMaterial({ color: "#2a1a16", roughness: 0.5, emissive: "#ff4a10", emissiveIntensity: 0 }), metal = new T.MeshPhysicalMaterial({ color: "#3a4048", metalness: 0.55, roughness: 0.32, clearcoat: 0.6 }), frost = new T.MeshStandardMaterial({ color: "#eaf7ff", roughness: 0.85, transparent: true, opacity: 0 });
  mesh(turned([[0, 0.02], [1.95, 0.02, 0.08], [1.95, 0.34, 0.1], [0, 0.36]], 64), paint("#f4f1ea", { roughness: 0.35, clearcoat: 0.8 }), 0, 0, 0, g);
  mesh(new T.TorusGeometry(1.28, 0.11, 12, 60).rotateX(Math.PI / 2), ring, 0, 0.38, 0, g);
  mesh(turned([[0, 0.46], [1.3, 0.46, 0.1], [1.55, 0.98, 0.04], [1.6, 1, 0.02], [1.53, 1, 0.03], [1.27, 0.6, 0.12], [0, 0.6]], 72), metal, 0, 0, 0, g);
  const h = new T.CatmullRomCurve3([V(-1.5, 0.92, 0), V(-2, 1.02, 0), V(-3.1, 1.12, 0)]);
  mesh(new T.TubeGeometry(h, 20, 0.13, 14), paint("#c8643a", { roughness: 0.5 }), 0, 0, 0, g);
  mesh(new T.SphereGeometry(0.15, 16, 12), paint("#c8643a"), -3.12, 1.12, 0, g);
  const f = mesh(new T.CylinderGeometry(1.25, 1.25, 0.012, 60), frost, 0, 0.606, 0, g), r = mesh(turned([[1.3, 0.54], [1.58, 1], [1.6, 1.03, 0.02], [1.52, 1.03], [1.3, 0.66]], 72), frost, 0, 0, 0, g);
  f.castShadow = r.castShadow = false;
  let H = 0, K = 0;
  return { g, floor: 0.615, tick(dt, hot, cold) {
    H += (hot - H) * damp(3, dt);
    K += (cold - K) * damp(3, dt);
    ring.emissiveIntensity = H * 1.6;
    frost.opacity = K * 0.75;
    f.visible = r.visible = K > 0.02;
  } };
}
function makeShelf() {
  const g = new T.Group(), w = paint("#b07a45", { roughness: 0.55 }), s = new T.Group();
  mesh(box(7.2, 0.14, 1.35, 0.05), w, 0, 2.72, 0, s);
  for (const x of [-3.5, 0, 3.5]) mesh(box(0.14, x ? 2.7 : 1, 1.2, 0.04), w, x, x ? 1.36 : 3.24, 0, s);
  g.add(fuse(s, { roughness: 0.55 }));
  return g;
}
function makeHouse() {
  const g = new T.Group(), p = new T.Group(), w = paint("#c9925a");
  for (const x of [-1.45, 1.45]) for (const z of [-1, 1]) mesh(new T.CylinderGeometry(0.08, 0.09, 2.75, 14), w, x, 1.38, z, p);
  for (const x of [-1.45, 1.45]) mesh(box(0.14, 0.12, 2.2, 0.03), w, x, 2.78, 0, p);
  mesh(box(3.6, 0.16, 2.8, 0.06), paint("#7fae5a"), 0, 0.08, 0, p);
  g.add(fuse(p, { roughness: 0.6 }));
  const nx = 28, nz = 12, geo = new T.BoxGeometry(3.4, 0.1, 2.4, nx, 1, nz), base = geo.attributes.position.array.slice(), tex = { paper: "#fbf6e8", wood: null };
  void tex;
  const wood = print(512, 360, (c, W, H) => {
    c.fillStyle = "#b97d45";
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) {
      c.strokeStyle = `rgba(90,50,20,${0.1 + rnd(i) * 0.22})`;
      c.lineWidth = 1 + rnd(i + 3) * 3;
      c.beginPath();
      const y = i * 8;
      c.moveTo(0, y);
      c.bezierCurveTo(W * 0.3, y + 8 * rnd(i), W * 0.6, y - 9 * rnd(i + 1), W, y + 4);
      c.stroke();
    }
  }), wool = print(512, 360, (c, W, H) => {
    c.fillStyle = "#8f7bd8";
    c.fillRect(0, 0, W, H);
    for (let y = 0; y < 18; y++) for (let x = 0; x < 26; x++) {
      c.strokeStyle = (x + y) % 2 ? "#a493ea" : "#7a66c4";
      c.lineWidth = 6;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(x * 20 + 4, y * 20 + 4);
      c.lineTo(x * 20 + 10, y * 20 + 15);
      c.lineTo(x * 20 + 16, y * 20 + 4);
      c.stroke();
    }
  });
  const MAT = { glass: new T.MeshPhysicalMaterial({ color: "#cfeff7", roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.3, envMapIntensity: 2.2 }), rubber: new T.MeshPhysicalMaterial({ color: "#e2453b", roughness: 0.35, clearcoat: 0.5 }), wood: new T.MeshStandardMaterial({ map: wood, roughness: 0.6 }), paper: new T.MeshStandardMaterial({ color: "#fbf6e8", roughness: 0.95 }), wool: new T.MeshStandardMaterial({ map: wool, roughness: 1 }) }, o = mesh(geo, MAT.glass, 0, 2.89, 0, g);
  let was = -1;
  return { g, o, MAT, wear(k) {
    o.visible = !!k;
    if (k) o.material = MAT[k];
  }, wet(k, d) {
    const m = MAT[k];
    if (k === "paper") m.color.set("#fbf6e8").lerp(C.set("#b9ad92"), d);
    if (k === "wool") m.color.set("#ffffff").lerp(C.set("#8a86a8"), d);
  }, bend(b) {
    if (Math.abs(b - was) < 2e-3) return;
    was = b;
    const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1];
      P.setY(i, y - b * 0.95 * (1 - (x / 1.7) ** 2));
      P.setX(i, x * (1 - b * 0.07));
    }
    P.needsUpdate = true;
    geo.computeVertexNormals();
  } };
}
function makeSample(k, MAT) {
  const g = new T.Group(), roll = k === "wool" || k === "rubber" || k === "paper";
  if (roll) {
    mesh(new T.CylinderGeometry(0.26, 0.26, 1.15, 30).rotateZ(Math.PI / 2), MAT[k], 0, 0.27, 0, g);
    mesh(box(1.15, 0.05, 0.62, 0.02), MAT[k], 0, 0.03, 0.3, g);
  } else {
    for (let i = 0; i < 2; i++) mesh(box(1.15, 0.09, 0.85, 0.02), MAT[k], i * 0.05, 0.06 + i * 0.12, i * 0.04, g);
  }
  g.userData = { mouth: 0.9, hit: [0.75, 0.9] };
  return g;
}
function makeWateringCan() {
  const g = new T.Group(), s = new T.Group(), c = paint("#3f9a8a", { roughness: 0.35, clearcoat: 0.8 });
  mesh(turned([[0, 0], [0.52, 0, 0.05], [0.46, 0.95, 0.05], [0.38, 0.95], [0, 0.92]], 40), c, 0, 0, 0, s);
  const q = new T.CatmullRomCurve3([V(0.45, 0.22, 0), V(0.95, 0.55, 0), V(1.35, 1, 0)]);
  mesh(new T.TubeGeometry(q, 18, 0.09, 12), c, 0, 0, 0, s);
  mesh(new T.CylinderGeometry(0.25, 0.1, 0.16, 24).rotateZ(-0.75), c, 1.42, 1.07, 0, s);
  const h = new T.CatmullRomCurve3([V(-0.42, 0.85, 0), V(-0.95, 0.9, 0), V(-0.9, 0.35, 0), V(-0.48, 0.15, 0)]);
  mesh(new T.TubeGeometry(h, 24, 0.06, 10), c, 0, 0, 0, s);
  g.add(fuse(s, { roughness: 0.35 }));
  return g;
}
var createMeltFilm = makeFilm([0.13, 0.16, 0.24], (d) => {
  const { put, say, fade, step, u, t, tall, seed, mix: mix3, clamp: clamp3 } = d, K = tall ? 0.74 : 1, CH = "#8a4a22", at = (i) => [(i % 6 - 2.5) * 0.66 * K, (-1 + Math.floor(i / 6) * 0.62) * K];
  const blob = (k, name) => {
    for (let i = 0; i < 24; i++) {
      const [x, y] = at(i), a = seed(i) * 6.28 + t * (0.5 + seed(i + 3)), r = seed(i + 8);
      put(mix3(x + Math.sin(t * 9 + i) * 0.02 * (1 + 3 * k), Math.cos(a) * r * 2.4 * K, k), mix3(y, -1 * K + Math.abs(Math.sin(a * 0.7)) * 0.8 * K, k), 0, 0.27 * K, CH, name);
    }
  };
  if (step === 0) {
    const k = fade(u - 1.5, 3);
    blob(k, "Chocolate");
    say(0, k > 0.6 ? ["Warm: they slide past each other", "the same parts, only loose"] : ["Cold: every part has its place", "chocolate is hard"], 0, -2.2);
  }
  if (step === 1) {
    const k = 1 - fade(u - 1, 3.5);
    blob(k, "Chocolate");
    say(0, k < 0.3 ? ["Cold again: back in place", "nothing new was made"] : "It gets cold", 0, -2.2);
  }
  if (step === 2) {
    const k = fade(u - 1.2, 3.2);
    for (let c = 0; c < 6; c++) for (let j = 0; j < 9; j++) {
      const a = j / 9 * 6.28 + c, r = 0.3 + 0.1 * Math.sin(j * 2 + c), cx = (c % 3 - 1) * 1.8 * K, cy = (c < 3 ? 0.75 : -0.75) * K, nx = (j - 4) * 0.62 * K, ny = (c - 2.5) * 0.5 * K + Math.sin(j * 1.4 + c * 1.7) * 0.16;
      put(mix3(cx + Math.cos(a + t * 0.3) * r * 1.4 * K, nx, k), mix3(cy + Math.sin(a + t * 0.3) * r * 1.4 * K, ny, k), Math.sin(j + c) * 0.1, 0.15 * K, c % 2 ? "#ffd98a" : "#fff2cf", "Egg white");
    }
    if (k > 0.7) for (let i = 0; i < 12; i++) put((i % 6 - 2.5) * 1 * K, (i % 5 - 2) * 0.5 * K, 0.15, 0.12 * K, "#ff7a5c", "New knot");
    say(0, k > 0.7 ? ["The threads open and tie knots", "a net: the egg is firm"] : ["Egg white: small balls of thread", "they swim in water"], 0, -2.35);
  }
  if (step === 3) {
    for (let c = 0; c < 6; c++) for (let j = 0; j < 9; j++) put((j - 4) * 0.62 * K, (c - 2.5) * 0.5 * K + Math.sin(j * 1.4 + c * 1.7) * 0.16, 0, 0.15 * K, c % 2 ? "#ffd98a" : "#fff2cf", "Egg white");
    for (let i = 0; i < 12; i++) put((i % 6 - 2.5) * 1 * K, (i % 5 - 2) * 0.5 * K, 0.15, 0.12 * K, "#ff7a5c", "New knot");
    for (let i = 0; i < 14; i++) {
      const c = (t * 0.2 + seed(i)) % 1;
      put((seed(i + 5) - 0.5) * 6 * K, 2.8 - c * 5, 0.4, 0.08, "#dff3ff", "Snow");
    }
    say(0, ["Cold does not untie the knots", "the egg stays an egg to eat"], 0, -2.35);
  }
  void clamp3;
});

// app/labs/melt-chem.js
var THINGS = {
  choc: { name: "Chocolate", back: 1, hot: "It melts at about 34 °C.", why: "Same chocolate, only soft for a while." },
  ice: { name: "Ice", back: 1, hot: "It melts at 0 °C.", why: "Water and ice are the same stuff." },
  butter: { name: "Butter", back: 1, hot: "It melts at about 35 °C.", why: "Melted butter gets hard again in the fridge." },
  wax: { name: "Candle wax", back: 1, hot: "It melts at about 60 °C.", why: "Wax gets hard again. So you can pour new candles." },
  egg: { name: "Egg", back: 0, hot: "It turns white and firm at about 70 °C.", why: "The heat ties the egg white together. Cold cannot untie it." },
  dough: { name: "Dough", back: 0, hot: "It rises and gets brown.", why: "It has become bread: a new thing with a new taste." },
  corn: { name: "Popcorn", back: 0, hot: "It pops at about 180 °C.", why: "The steam has blown it up. It cannot go back in." }
};
var REV = Object.keys(THINGS).filter((k) => THINGS[k].back);
var NEW = Object.keys(THINGS).filter((k) => !THINGS[k].back);
var mix5 = () => {
  const s = (a) => [...a].sort(() => Math.random() - 0.5), n = Math.random() < 0.5 ? 2 : 3;
  return s([...s(REV).slice(0, n), ...s(NEW).slice(0, 5 - n)]);
};
var STUFF = { glass: { name: "Window glass", dry: 1, light: 1, bend: 0, c: "#bfe8f2" }, rubber: { name: "Rubber", dry: 1, light: 0, bend: 1, c: "#e2453b" }, wood: { name: "Wood", dry: 1, light: 0, bend: 0, c: "#a8703c" }, paper: { name: "Paper", dry: 0, light: 0, bend: 1, c: "#fbf6e8" }, wool: { name: "Wool", dry: 0, light: 0, bend: 1, c: "#8f7bd8" } };
var WISH = [{ say: "I want to stay dry and still see the sun.", dry: 1, light: 1, key: "glass" }, { say: "I want to stay dry and roll up the roof in summer.", dry: 1, bend: 1, key: "rubber" }, { say: "I want to stay dry, sleep in the dark, and dance on the roof.", dry: 1, bend: 0, light: 0, key: "wood" }];
var fits = (w, k) => ["dry", "light", "bend"].every((q) => w[q] === void 0 || w[q] === STUFF[k][q]);
var fault = (w, k) => w.dry !== void 0 && w.dry !== STUFF[k].dry ? "The mouse gets wet!" : w.light !== void 0 && w.light !== STUFF[k].light ? w.light ? "Dry, but it is dark in there." : "Too bright for sleeping." : w.bend !== void 0 && w.bend !== STUFF[k].bend ? w.bend ? "Dry, but it does not roll up." : "It bends. Nobody can dance on it." : "It fits!";

// app/labs/melt-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Melting can be undone by cold. Baking and frying make something new, and that cannot be undone.</p></div>
<div><h3>How the rounds work</h3><p><b>Melt or bake:</b> put five things into the pan, one after the other. The class says before the cold comes: will it turn back? The shelf shows who was right.</p><p><b>Trick film:</b> short films, some run backwards. Can this really happen? Stand up for yes, sit down for no.</p><p><b>A roof for the mouse:</b> five materials, three wishes. Water, light and a heavy ball test every roof.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Say what you see, not what you know.</b> Hard, soft, runny, shiny, brown.</li><li><b>Ask for the taste.</b> Melted chocolate tastes like chocolate. Does bread taste like dough?</li><li><b>Look for more at home.</b> Butter, toast, jelly, a burnt match, wet socks.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Which things at home melt in summer?</li><li>Can you make an egg out of a boiled egg?</li><li>Why are windows not made of wood?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Melt chocolate and butter in a bowl over warm water, not on the stove. Only an adult works with the hot pan, with wax and with popcorn. Ask about egg, milk and nut allergies before anybody tastes anything.</p></div>
<div><h3>Where it fits</h3><p>Grades 1 to 5: materials and their properties, changes by heating and cooling (NGSS 2-PS1-1, 2-PS1-2 and 2-PS1-4, and 5-PS1-4). In Georgia: natural science in the primary school, materials and their changes.</p></div>
<div><h3>What is real and what is simplified</h3><p>The temperatures are typical. Butter that has melted sets a little grainier than before, and chocolate can get a pale film, but both stay the same substance. A star needs a star mould: in real life melted things take the shape of their dish. Real popcorn always has a few kernels that do not pop.</p></div>`;
var LEARNED = ["Melted things get hard again in the cold.", "Fried, baked and popped things are something new.", "Every material is good at something else."];
var ASK = [
  { q: "Your chocolate melted in the sun. How do you save it?", right: "Put it in the fridge", wrong: ["It is lost for ever", "Put it in the oven"], why: "It is still chocolate, only soft. In the cold it gets hard again." },
  { q: "Which of these is something new?", right: "Toast", wrong: ["Melted ice cream", "Broken glass"], why: "Toast has a new colour, a new smell and a new taste. Nobody can turn it back into bread." },
  { q: "Why does nobody make a teapot out of chocolate?", right: "Hot tea would melt it", wrong: ["It is too heavy", "It is too brown"], why: "Every material has its jobs. A teapot must stay hard when it is hot." }
];
var KS = Object.keys(THINGS);
var SK = Object.keys(STUFF);
var VIEW = { kitchen: "pan", trick: "pan", roof: "roof" };
var melt_lab_default = kitLab({
  id: "melt",
  title: "Melt or bake?",
  blurb: "Chocolate comes back from the pan. Does the egg come back, too?",
  topic: "Changes by heat and cold",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createMeltFilm, at: [8, 16, 24], end: 32, captions: [[0, "In hard chocolate every part has its place. When it gets warm, the parts slide past each other."], [8, "When it gets cold, they go back into place. It was chocolate all the time."], [16, "Egg white is full of tiny balls of thread. Heat opens them, and they tie new knots."], [24, "Cold cannot untie these knots. That is why a fried egg stays a fried egg."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, pan = makePan(), shelf = makeShelf(), house = makeHouse(), mouse = makeSuspect("mouse"), can = makeWateringCan(), drops = makeFalling(14), fx = createBlaze(group, stage, { flames: 1, sparks: 60, puffs: 60, drops: 50 }), show = {}, signs = [label(0.56, 760, 80), label(0.56, 760, 80)], sun = mesh2(new T2.SphereGeometry(0.5, 30, 20), new T2.MeshBasicMaterial({ color: "#fff0a8" }), 0, 5, 0, group), ray = mesh2(new T2.CylinderGeometry(1.15, 1.35, 2.7, 40, 1, true), new T2.MeshBasicMaterial({ color: "#ffeb9a", transparent: true, opacity: 0, depthWrite: false, side: T2.DoubleSide, blending: T2.AdditiveBlending }), 0, 1.45, 0, group), pool = mesh2(new T2.CircleGeometry(1.35, 40).rotateX(-Math.PI / 2), new T2.MeshBasicMaterial({ color: "#ffe27a", transparent: true, opacity: 0, depthWrite: false }), 0, 0.18, 0, group), ball = mesh2(new T2.SphereGeometry(0.42, 30, 20), paint2("#2f6fd8", { roughness: 0.25, clearcoat: 1 }), 0, 5, 0, group), L0 = V2();
    [sun, ray, pool].forEach((o) => {
      o.castShadow = false;
      o.receiveShadow = false;
    });
    ray.renderOrder = 12;
    signs[0].say("Turns back");
    signs[1].say("New thing");
    group.add(pan.g, shelf, house.g, mouse.g, can, drops.im, ...signs);
    KS.forEach((k) => {
      const w = new T2.Group(), a = makeThing(k, stage), b = makeThing(k, stage);
      a.set(0, 0);
      a.g.scale.setScalar(0.66);
      w.add(a.g);
      w.userData = { mouth: 1.1, hit: [0.72, 1] };
      H.add(k, w, { kind: "drop", name: THINGS[k].name });
      show[k] = { ...b, h: 0, c: 0, on: 0, slot: null, p: V2(), s: 1 };
      group.add(b.g);
    });
    SK.forEach((k) => H.add("m-" + k, makeSample(k, house.MAT), { kind: "drop", name: STUFF[k].name }));
    let list = mix5(), now = null, right = 0, done = [], last = 0, asks = 0, clips = [], ci = 0, streak = 0, wish = 0, order = [0, 1, 2], roof = null, tries = 0, wet = 0, solved = 0, tm = 0;
    const spot = { x: 0, z: 0, top: 1.2, r: 1.7, bottom: () => 0.7, label: "the pan" }, frame = { x: 0, z: 0, top: 3.2, r: 2, bottom: () => 2.9, label: "the roof" }, panish = () => VIEW[S.mode] === "pan", kit = () => S.mode === "kitchen";
    const set = () => {
      const a = panish(), k = kit();
      pan.g.visible = a;
      shelf.visible = k;
      signs.forEach((s) => {
        s.visible = k;
      });
      house.g.visible = mouse.g.visible = can.visible = drops.im.visible = !a;
      ball.visible = sun.visible = false;
      KS.forEach((q) => {
        show[q].g.visible = a && show[q].on > 0;
      });
    }, clear = () => {
      KS.forEach((q) => Object.assign(show[q], { h: 0, c: 0, on: 0, slot: null, s: 1 }));
    };
    const answer = (v) => {
      const ok = v === THINGS[now].back;
      last = ok;
      right += ok ? 1 : 0;
      c.sound.pop(ok ? 520 : 260, 0.12, ok ? 1.4 : 0.7);
      c.go("cold");
    }, clip = () => {
      const q = clips[ci], o = show[q.k];
      clear();
      o.on = 1;
      now = q.k;
      void o;
      set();
      c.go("film");
    }, judge = (v) => {
      const ok = v === clips[ci].real;
      last = ok;
      if (ok) {
        right++;
        streak++;
        c.chord(true, 660);
      } else {
        streak = 0;
        c.sound.pop(220, 0.12, 0.7);
      }
      c.go("tell");
    };
    const row = (n) => Object.fromEntries(KS.map((k) => {
      const i = Math.max(0, list.indexOf(k));
      return [k, n ? i < 3 ? [(i - 1) * 1.75, 2.35] : [(i - 3.5) * 1.75, 3.6] : [-1.4 + (i - 2) * 1.72, 2.95]];
    }));
    const W = () => WISH[order[Math.min(2, wish)]];
    return {
      first: "kitchen",
      views: (m) => VIEW[m],
      modes: { kitchen() {
        list = mix5();
        H.layout(row(c.narrow));
        done = [];
        right = 0;
        now = null;
        clear();
        set();
        c.go("take");
      }, trick() {
        const t = [...NEW].sort(() => Math.random() - 0.5), r = [...REV].sort(() => Math.random() - 0.5);
        clips = [{ k: t[0], real: 0 }, { k: t[1], real: 0 }, { k: t[2], real: 1 }, { k: r[0], real: 1, set: 1 }, { k: r[1], real: 1, set: 1 }, { k: r[2], real: 1 }].sort(() => Math.random() - 0.5);
        ci = 0;
        right = 0;
        clip();
      }, roof() {
        order = [0, 1, 2].sort(() => Math.random() - 0.5);
        wish = 0;
        tries = 0;
        solved = 0;
        roof = null;
        wet = 0;
        clear();
        house.wear(null);
        house.bend(0);
        set();
        c.go("pick");
      } },
      phases: {
        take: { step: 1, enter: set, items: () => list.filter((k) => !done.includes(k)), next: () => {
          const k = list.find((q) => !done.includes(q));
          return k ? { key: k, to: spot } : null;
        }, hint: () => done.length ? `${5 - done.length} more. Put the next thing into the pan.` : "Put one thing into the pan.", stuck: "Take a thing to the pan." },
        heat: { step: 2, quiet: true, items: () => list.filter((k) => !done.includes(k) && k !== now), hint: () => S.t < 1 ? "It gets hot…" : THINGS[now].hot },
        ask: { step: 2, items: () => list.filter((k) => !done.includes(k) && k !== now), hint: () => `Now the pan gets ice cold. What will happen to it?`, buttons: [["It turns back", () => answer(1)], ["It stays like this", () => answer(0)]] },
        cold: { step: 3, quiet: true, items: () => list.filter((k) => !done.includes(k) && k !== now), hint: () => S.t < 2.6 ? "Brrr…" : THINGS[now].why },
        film: { hint: () => "Watch the film. Can this really happen?", buttons: [["Yes, really", () => judge(1)], ["No, a trick", () => judge(0)]] },
        tell: { quiet: true, hint: () => clips[ci].real ? last ? "Right, that is real." : "It is real. Cold makes melted things hard, and heat cooks." : last ? "Right! The film ran backwards." : "A trick! The film ran backwards." },
        pick: { items: SK.map((k) => "m-" + k), next: () => ({ key: "m-" + W().key, to: frame }), hint: () => W().say, stuck: "Take a material to the roof." },
        test: { quiet: true, items: () => SK.filter((k) => k !== roof).map((k) => "m-" + k), hint: () => tm < 2.4 ? "First test: water." : tm < 4.4 ? "Second test: sun." : tm < 6.6 ? "Third test: a heavy ball." : roof ? fault(W(), roof) : "" },
        done: { enter: set, items: [] }
      },
      targets: (i) => i.key.startsWith("m-") ? [frame] : [spot],
      bestTarget: (i) => i.key.startsWith("m-") ? frame : spot,
      onDrop(i) {
        if (i.key.startsWith("m-")) {
          roof = i.key.slice(2);
          tries++;
          tm = 0;
          wet = 0;
          house.wet(roof, 0);
          house.wear(roof);
          house.bend(0);
          c.sound.pop(300, 0.1, 0.7);
          c.go("test");
        } else {
          now = i.key;
          Object.assign(show[now], { h: 0, c: 0, on: 1, s: 1, slot: null });
          set();
          c.sound.pop(380, 0.1, 0.9);
          c.go("heat");
        }
      },
      layout(n) {
        const x = n ? 0 : -1.4, sc = n ? 0.74 : 0.9;
        pan.g.position.set(x, 0, n ? -0.2 : 0);
        Object.assign(spot, { x, z: pan.g.position.z });
        shelf.position.set(x - (n ? 0 : 0.35), 0, -2.5);
        shelf.scale.set(sc, 1, 1);
        signs.forEach((s, i) => {
          s.position.set(shelf.position.x + (i ? 1 : -1) * 1.75 * sc, 2.46, -1.6);
          s.scale.set(0.56 * 760 / 176, 0.56, 1).multiplyScalar(n ? 0.8 : 1);
        });
        const hx = n ? 0 : -1.5;
        house.g.position.set(hx, 0, 0);
        Object.assign(frame, { x: hx, z: 0 });
        mouse.g.position.set(hx, 0.16, 0.1);
        mouse.g.scale.setScalar(0.82);
        [ray, pool].forEach((o) => {
          o.position.x = hx;
        });
        const items = {};
        if (panish()) Object.assign(items, row(n));
        else SK.forEach((k, i) => {
          items["m-" + k] = n ? i < 3 ? [(i - 1) * 1.75, 2.5] : [(i - 3.5) * 1.75, 3.7] : [hx + (i - 2) * 1.75, 2.95];
        });
        return { items, elephant: panish() ? n ? [0.5, 2.5, -4.2, -0.2] : [1, 4.9, -0.7, -0.45] : n ? [0.55, 2.7, -3, -0.3] : [1, 3.9, -1, -0.45], frame: panish() ? { tall: n ? 7.6 : 6.3, wide: n ? 7.2 : 13.8, lift: n ? 2.4 : 2.3, z: 0 } : { tall: n ? 8.4 : 6.9, wide: n ? 7 : 13.4, lift: n ? 2.9 : 2.7, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        const P = pan.g.position;
        if (panish()) {
          const o = now && show[now];
          let hot = 0, cold = 0;
          if (kit()) {
            if (p === "heat") {
              hot = 1;
              o.h = clamp2((S.t - 0.5) / 3, 0, 1);
              if (S.t > 5.4) c.go("ask");
            }
            if (p === "ask") hot = 0.25;
            if (p === "cold") {
              cold = 1;
              o.c = clamp2((S.t - 0.5) / 2.2, 0, 1);
              if (S.t > 5.2) {
                o.slot = [THINGS[now].back ? -1 : 1, done.filter((k) => THINGS[k].back === THINGS[now].back).length];
                done.push(now);
                now = null;
                if (done.length < 5) c.go("take");
                else {
                  c.addRun({ k: "kitchen", n: right });
                  c.win({ kitchen: 1, right });
                }
              }
            }
          } else if (o && (p === "film" || p === "tell")) {
            const q = clips[ci], u = p === "tell" ? 1 : clamp2((S.t % 3.4 - 0.5) / 2.2, 0, 1);
            if (q.set) {
              o.h = 1;
              o.c = u;
              cold = 1;
            } else {
              o.h = q.real ? u : 1 - u;
              o.c = 0;
              hot = q.real ? 1 : 0.5;
            }
            if (p === "tell" && S.t > 2.8) {
              if (++ci < 6) clip();
              else {
                c.addRun({ k: "trick", n: right });
                c.win({ trick: 1, right }, right > 3 ? void 0 : false);
              }
            }
          }
          pan.tick(f, hot, cold);
          KS.forEach((k) => {
            const w = show[k];
            w.g.visible = w.on > 0;
            if (!w.on) return;
            w.set(w.h, w.c);
            if (w.slot) {
              const sx = shelf.scale.x;
              w.s += (0.6 - w.s) * damp2(4, f);
              w.p.lerp(L0.set(shelf.position.x + (w.slot[0] * 1.75 + (w.slot[1] - 1) * 1.08) * sx, 2.8, -2.45), damp2(4, f));
              w.g.scale.setScalar(w.s * (sx < 1 ? 0.8 : 1));
              w.g.rotation.x += (0.55 - w.g.rotation.x) * damp2(3, f);
            } else {
              w.p.set(P.x, P.y + pan.floor, P.z);
              w.g.scale.setScalar(1.08);
              w.g.rotation.x = 0;
              w.s = 1.08;
            }
            w.g.position.copy(w.p);
          });
          if (hot > 0.6 && Math.random() < f * 9) fx.steam(P.x + (Math.random() - 0.5) * 1.4, 1.2, P.z, 1, 0.7, 1.1, "#ffffff", 0.4);
          if (cold && Math.random() < f * 14) fx.steam(P.x + (Math.random() - 0.5) * 2.6, 1.05, P.z + 0.8, 1, 0.6, -0.5, "#dff3ff", 0.4);
          if (now === "corn" && hot && o.h > 0.28 && o.h < 0.95 && Math.random() < f * 12) c.sound.pop(500 + Math.random() * 500, 0.08, 0.5);
          c.sound.hiss(hot > 0.6 ? 0.03 : cold ? 0.012 : 0, hot > 0.6 ? 4200 : 1800);
        } else {
          const hx = house.g.position.x;
          let b = 0, lightOn = 0;
          const Q = roof && STUFF[roof];
          if (p === "test") {
            tm += f;
            can.position.set(hx - 2.6, 4.6, 0);
            const pour = tm > 0.3 && tm < 2.3;
            can.rotation.z = pour ? -0.55 : 0;
            if (pour && Math.random() < f * 26) {
              const x = hx - 0.9 + Math.random() * 1.8;
              drops.add(x, 5, (Math.random() - 0.5) * 1.4, 2.98, () => {
                if (Q.dry) {
                  fx.splash(x, 3, 0.3, 2, 1.5);
                } else {
                  wet = Math.min(1, wet + 0.035);
                  if (Math.random() < 0.5) drops.add(x * 0.9 + hx * 0.1, 2.75, 0.1, 1.7, () => {
                    fx.splash(hx, 1.7, 0.4, 3, 1.1);
                  });
                }
                if (Math.random() < 0.4) c.sound.pop(700 + Math.random() * 200, 0.02, 0.5);
              });
            }
            house.wet(roof, wet);
            if (Q.dry && pour && Math.random() < f * 12) for (const s of [-1, 1]) drops.add(hx + s * 1.72, 2.8, (Math.random() - 0.5) * 1.6, 0.06, () => fx.splash(hx + s * 1.72, 0.08, 0.4, 1, 1));
            lightOn = tm > 2.5 && tm < 4.5 ? 1 : 0;
            sun.visible = lightOn > 0;
            sun.position.set(hx + mix2(-1.2, 0.6, clamp2((tm - 2.5) / 2, 0, 1)), 5.3, -0.4);
            const u = tm - 4.7;
            ball.visible = u > 0;
            if (u > 0) {
              const land = clamp2(u / 0.45, 0, 1), sag = Q.bend ? 1 : 0.03;
              b = u > 0.45 ? sag * (1 - Math.exp(-(u - 0.45) * 9) * Math.cos((u - 0.45) * 16)) : 0;
              ball.position.set(hx, mix2(5.6, 3.36, land * land) - b * 0.95, 0);
              if (u > 0.45 && u < 0.45 + f * 1.5) c.sound.pop(Q.bend ? 160 : 320, 0.16, 0.6);
            }
            house.bend(b);
            if (tm > 8.8) {
              ball.visible = false;
              house.bend(0);
              if (fits(W(), roof)) {
                solved++;
                c.chord();
                fx.spark(hx, 3.4, 0.4, 60, 3, "#ffd34d");
                if (++wish >= 3) {
                  c.addRun({ k: "roof", n: tries });
                  c.win({ roof: 1, tries });
                } else {
                  house.wear(null);
                  roof = null;
                  c.go("pick");
                }
              } else {
                house.wear(null);
                roof = null;
                c.go("pick");
              }
            }
          } else {
            can.position.set(hx - (c.narrow ? 2.4 : 3.4), 0, 0.4);
            can.rotation.z = 0;
            wet = Math.max(0, wet - f * 0.5);
          }
          drops.tick(f);
          const g = lightOn && Q?.light ? 1 : !roof ? 0.35 : 0;
          ray.material.opacity += (g * 0.3 - ray.material.opacity) * damp2(5, f);
          pool.material.opacity += (g * 0.55 - pool.material.opacity) * damp2(5, f);
          mouse.head.rotation.z = wet > 0.1 && p === "test" ? Math.sin(t * 30) * 0.08 : Math.sin(t * 1.4) * 0.05;
          mouse.head.rotation.y = Math.sin(t * 0.7) * 0.25;
          mouse.g.position.y = 0.16 + (p === "test" && tm > 6.8 && roof && fits(W(), roof) || p === "done" ? Math.abs(Math.sin(t * 7)) * 0.22 : 0);
          c.sound.hiss(0, 900);
        }
        L0.set(panish() ? P.x : house.g.position.x, 2, 0);
        return { look: p === "done" ? null : L0, wow: now === "corn" && p === "heat" && S.t > 1.4 ? 0.6 : 0 };
      },
      over: (r) => r.kitchen ? "Left: turned back. Right: something new." : r.trick ? `${r.right} of 6 films right.` : "The mouse is happy with every roof!",
      after: (r) => r.kitchen ? [["Trick film", "trick"], ["Five other things", "kitchen"]] : r.trick ? [["Six new films", "trick"], ["A roof for the mouse", "roof"]] : [["New wishes", "roof"], ["Trick film", "trick"]],
      next: [["Trick film", "Is time running backwards?", "trick", "trick"], ["A roof for the mouse", "Water, sun and a heavy ball", "roof", "roof"], ["Why does an egg stay hard?", "Threads that tie knots", "film"]],
      card: (r) => r.kitchen ? { n: r.right, unit: "/ 5", label: "guesses were right", say: "Look at the shelf: what is the same stuff, what is new?", bars: list.map((k) => ({ name: THINGS[k].name, v: THINGS[k].back ? 1 : 0.5, text: THINGS[k].back ? "turns back" : "new", fill: THINGS[k].back ? "#5fb8ff" : "#ff9a3c" })), ask: ASK[asks++ % 2] } : r.trick ? { n: r.right, unit: "/ 6", label: "films judged right", say: r.right > 4 ? "Nobody can trick this class." : "Look for the direction: what happened first?", bars: [{ name: "Right", v: r.right, text: `${r.right}`, fill: "#6fd6a0", main: true }, { name: "Wrong", v: 6 - r.right, text: `${6 - r.right}`, fill: "#ff9a3c" }], ask: ASK[asks++ % 2] } : { n: r.tries, unit: "", label: "roofs tested for three wishes", say: r.tries < 5 ? "You knew your materials." : "Testing is how builders learn, too.", bars: SK.map((k) => ({ name: STUFF[k].name, v: STUFF[k].dry + STUFF[k].light + STUFF[k].bend + 0.3, text: [STUFF[k].dry ? "dry" : "wet", STUFF[k].light ? "light" : "dark", STUFF[k].bend ? "bends" : "stiff"].join(", "), fill: STUFF[k].c })), ask: ASK[2] },
      stats: () => kit() ? [[`${done.length} / 5`, "tested"], [`${right}`, "guessed right"], [c.best("kitchen") == null ? "–" : `${c.best("kitchen")} / 5`, "class record"]] : S.mode === "trick" ? [[`${Math.min(6, ci + 1)} / 6`, "film"], [`${right}`, "right"], [`${streak}`, "right in a row"]] : [[`${solved} / 3`, "wishes"], [`${tries}`, "roofs tested"], [roof && tm > 2.4 ? STUFF[roof].dry ? "dry" : "wet" : "–", "mouse"]],
      chartEmpty: "Every round of the class lands here.",
      row: (r) => r.k === "kitchen" ? ["Melt or bake?", `${r.n} / 5`, r.n * 20, "#5fb8ff"] : r.k === "trick" ? ["Trick film", `${r.n} / 6`, r.n / 0.06, "#ff9a3c"] : ["A roof for the mouse", `${r.n}`, 300 / r.n, "#6fd6a0"],
      debug: { answer, judge, list: () => list, clip: () => clips[ci], wish: () => W().key, deal: (L) => {
        list = L;
        H.layout(row(c.narrow));
        done = [];
        c.relay();
      }, show }
    };
  }
});
export {
  melt_lab_default as default
};
