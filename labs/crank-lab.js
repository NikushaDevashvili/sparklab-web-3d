// app/labs/crank-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";
import { label } from "../core/rice.js";
import { makeDisplay, makeWire, makeCells, makeHouse, makeCity } from "../core/circuit.js";

// app/core/dynamo.js
import * as T from "three";
import { V, clamp, mix, damp, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, clearGlass, FONT } from "../core/kit.js";
import { LUM } from "../core/stage.js";
import { fuse } from "../core/fuse.js";
import { makeFilm } from "../core/filmkit.js";
var TAU = Math.PI * 2;
var copper = (o) => new T.MeshPhysicalMaterial({ color: "#d8783a", roughness: 0.24, metalness: 0.55, clearcoat: 1, envMapIntensity: 1.2, ...o });
var steel = () => new T.MeshStandardMaterial({ color: "#dfe5ea", metalness: 1, roughness: 0.2, envMapIntensity: 1.2 });
var letter = (s, c) => new T.MeshBasicMaterial({ transparent: true, map: print(128, 128, (q, w, h) => {
  q.clearRect(0, 0, w, h);
  q.textAlign = "center";
  q.textBaseline = "middle";
  q.font = `900 104px ${FONT}`;
  q.fillStyle = c;
  q.fillText(s, w / 2, h / 2 + 6);
}) });
function makeMotor() {
  const g = new T.Group(), s = new T.Group(), red = paint("#e2333f", { clearcoat: 1 }), blue = paint("#2f6fd8", { clearcoat: 1 }), dark = paint("#2b333c"), CY = 2.1;
  mesh(box(6.2, 0.3, 3.4, 0.08), paint("#8a5a34"), 0, 0.15, 0, s);
  for (const [x, m] of [[-2.35, red], [2.35, blue]]) {
    mesh(box(1.15, 2.7, 2.3, 0.1), m, x, CY - 0.1, 0, s);
    mesh(box(1.3, 0.5, 2.5, 0.06), dark, x, 0.52, 0, s);
  }
  mesh(box(0.3, CY - 0.2, 0.24, 0.04), dark, 0, CY / 2 + 0.1, 1.55, s);
  mesh(box(0.3, CY - 0.2, 0.24, 0.04), dark, 0, CY / 2 + 0.1, -1.55, s);
  g.add(fuse(s, { roughness: 0.35, clearcoat: 0.8 }));
  for (const [x, t] of [[-2.35, "N"], [2.35, "S"]]) {
    const p = mesh(new T.PlaneGeometry(0.9, 0.9), letter(t, "#fff"), x, CY, 1.16, g);
    p.castShadow = false;
  }
  const rot = new T.Group();
  rot.position.y = CY;
  g.add(rot);
  mesh(new T.CylinderGeometry(0.075, 0.075, 4.2, 16).rotateX(Math.PI / 2), steel(), 0, 0, 0.1, rot);
  const c = copper({ emissive: "#ff5a10", emissiveIntensity: 0 }), W = 1.38, D = 0.95, pts = [];
  for (let k = 0; k < 4; k++) {
    const o = (k - 1.5) * 0.1;
    const r = 0.22, ring = new T.CurvePath(), P = [V(-W + r, o, D), V(W - r, o, D), V(W, o, D - r), V(W, o, -D + r), V(W - r, o, -D), V(-W + r, o, -D), V(-W, o, -D + r), V(-W, o, D - r)];
    for (let i = 0; i < 8; i++) {
      const a = P[i], b = P[(i + 1) % 8];
      ring.add(i % 2 ? new T.QuadraticBezierCurve3(a, V(Math.sign(a.x + b.x) * W, o, Math.sign(a.z + b.z) * D), b) : new T.LineCurve3(a, b));
    }
    pts.push(ring);
    mesh(new T.TubeGeometry(ring, 90, 0.052, 8, true), c, 0, 0, 0, rot);
  }
  const N = 28, run = new T.InstancedMesh(new T.SphereGeometry(0.085, 12, 8), new T.MeshBasicMaterial({ color: "#2f7dff", toneMapped: false }), N), M = new T.Matrix4();
  run.castShadow = false;
  run.frustumCulled = false;
  run.userData.fit = false;
  rot.add(run);
  const lut = pts[3].getSpacedPoints(160);
  const halves = [0, 1].map((i) => mesh(new T.CylinderGeometry(0.24, 0.24, 0.34, 24, 1, false, i * Math.PI + 0.12, Math.PI - 0.24).rotateX(Math.PI / 2), copper(), 0, 0, 1.72, rot)), brush = [-1, 1].map((k) => mesh(box(0.16, 0.34, 0.26, 0.03), dark, k * 0.33, CY, 1.72, g)), wheel = new T.Group();
  wheel.position.z = 2.25;
  rot.add(wheel);
  mesh(new T.TorusGeometry(1, 0.09, 12, 48), paint("#ffb52e", { clearcoat: 1 }), 0, 0, 0, wheel);
  for (let i = 0; i < 3; i++) {
    const b = mesh(box(1.95, 0.11, 0.08, 0.03), paint("#ffb52e"), 0, 0, 0, wheel);
    b.rotation.z = i * Math.PI / 3;
  }
  mesh(new T.CylinderGeometry(0.12, 0.12, 0.5, 18).rotateX(Math.PI / 2), paint("#e2333f", { clearcoat: 1 }), 1, 0, 0.28, wheel);
  mesh(new T.SphereGeometry(0.17, 18, 12), paint("#e2333f", { clearcoat: 1 }), 1, 0, 0.55, wheel);
  const F = [0, 1].map(() => {
    const q = new T.Group(), m = new T.MeshBasicMaterial({ color: "#19c37d" });
    mesh(new T.CylinderGeometry(0.07, 0.07, 1, 12).translate(0, 0.5, 0), m, 0, 0, 0, q);
    mesh(new T.ConeGeometry(0.2, 0.42, 18).translate(0, 1.2, 0), m, 0, 0, 0, q);
    q.traverse((o) => {
      o.castShadow = false;
    });
    g.add(q);
    return q;
  }), U = { t: { value: 0 } }, field = mesh(new T.PlaneGeometry(3.5, 2.2), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;uniform float t;void main(){float y=fract(u.y*7.),l=smoothstep(.10,.03,abs(y-.5)),d=.55+.45*sin(u.x*26.-t*4.);gl_FragColor=vec4(.45,.80,1.,l*d*.40*smoothstep(0.,.08,u.x)*smoothstep(1.,.92,u.x));}" }), 0, CY, -1, g);
  field.castShadow = false;
  let ph = 0;
  return { g, rot, wheel, cy: CY, tick(f, { a = 0, I = 0, ring = true, crank = false, force = true }) {
    U.t.value += f;
    rot.rotation.z = a;
    wheel.visible = crank;
    halves.forEach((h) => {
      h.visible = ring;
    });
    brush.forEach((b) => {
      b.visible = ring;
    });
    ph = (ph + f * I * 0.55 + 10) % 1;
    for (let i = 0; i < N; i++) {
      const p = lut[Math.floor((i / N + ph) % 1 * 160)];
      M.makeTranslation(p.x, p.y, p.z);
      run.setMatrixAt(i, M);
    }
    run.instanceMatrix.needsUpdate = true;
    c.emissiveIntensity = Math.min(1, Math.abs(I)) * 0.25;
    F.forEach((q, i) => {
      const s2 = i ? 1 : -1, k = Math.abs(I);
      q.visible = force && k > 0.05;
      q.position.set(Math.cos(a) * W * s2, CY + Math.sin(a) * W * s2, 1.05);
      q.scale.set(1, Math.max(0.01, k * 0.75), 1);
      q.rotation.z = s2 * I > 0 ? 0 : Math.PI;
    });
  } };
}
function makeGauge({ lo = 0, hi = 350, good = [215, 245], unit = "V", R = 1.7 } = {}) {
  const g = new T.Group(), A = (v) => Math.PI * (1 - (clamp(v, lo, hi) - lo) / (hi - lo));
  mesh(new T.CylinderGeometry(R + 0.18, R + 0.18, 0.16, 60, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), paint("#20262e", { roughness: 0.35 }), 0, 0, -0.1, g);
  const f = mesh(new T.PlaneGeometry(2 * R, R), new T.MeshBasicMaterial({ transparent: true, map: print(1024, 512, (q, w, h) => {
    q.clearRect(0, 0, w, h);
    q.fillStyle = "#fdf9ef";
    q.beginPath();
    q.arc(512, 512, 506, Math.PI, TAU);
    q.fill();
    const seg = (a, b, c2, r = 440, l = 80) => {
      q.strokeStyle = c2;
      q.lineWidth = l;
      q.beginPath();
      q.arc(512, 512, r, -A(a), -A(b));
      q.stroke();
    };
    seg(lo, good[0], "#f3b03a");
    seg(good[0], good[1], "#1fae64");
    seg(good[1], hi, "#e2473f");
    q.textAlign = "center";
    q.textBaseline = "middle";
    for (let v = lo; v <= hi; v += 50) {
      const a = A(v);
      q.fillStyle = "#2a2620";
      q.font = `800 44px ${FONT}`;
      q.fillText(String(v), 512 + Math.cos(a) * 345, 512 - Math.sin(a) * 345);
    }
    q.font = `900 80px ${FONT}`;
    q.fillText(unit, 512, 400);
  }) }), 0, R / 2, 0, g);
  f.castShadow = false;
  const n = mesh(new T.ConeGeometry(0.06, R * 0.9, 10).translate(0, R * 0.45, 0), paint("#c4161f", { clearcoat: 1 }), 0, 0, 0.08, g);
  mesh(new T.CylinderGeometry(0.16, 0.16, 0.16, 24).rotateX(Math.PI / 2), paint("#20262e"), 0, 0, 0.1, g);
  let c = lo;
  return { g, set(v, f2 = 1) {
    c += (v - c) * (f2 >= 1 ? 1 : damp(14, f2));
    n.rotation.z = A(c) - Math.PI / 2;
  } };
}
function makePipes() {
  const g = new T.Group(), H = 4, L = [0, 1].map((i) => {
    const q = new T.Group(), m = i ? copper({ side: T.DoubleSide }) : new T.MeshPhysicalMaterial({ color: "#cfe6f2", transparent: true, opacity: 0.5, roughness: 0.1, side: T.DoubleSide });
    q.position.x = i ? 1.7 : -1.7;
    const p = mesh(new T.CylinderGeometry(0.62, 0.62, H, 40, 1, true, Math.PI * 0.3, Math.PI * 1.4), m, 0, 0.7 + H / 2, 0, q);
    if (!i) p.castShadow = false;
    for (const y of [0.7, 0.7 + H]) mesh(new T.TorusGeometry(0.62, 0.05, 10, 40, Math.PI * 1.4).rotateX(Math.PI / 2).rotateY(Math.PI * 0.8), m, 0, y, 0, q);
    mesh(new T.CylinderGeometry(0.9, 1, 0.16, 40), paint("#2b333c"), 0, 0.08, 0, q);
    mesh(box(0.14, 4.9, 0.14, 0.03), paint("#2b333c"), 0, 2.5, -0.75, q);
    const mag = new T.Group(), mk = (c, y) => mesh(new T.CylinderGeometry(0.44, 0.44, 0.36, 32), paint(c, { clearcoat: 1 }), 0, y, 0, mag);
    mk("#e2333f", 0.18);
    mk("#2f6fd8", -0.18);
    q.add(mag);
    const ed = [0, 1].map((k) => {
      const r = mesh(new T.TorusGeometry(0.6, 0.055, 10, 48).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: k ? "#5ad1ff" : "#ffd23f", transparent: true, opacity: 0 }), 0, 0, 0, q);
      r.castShadow = false;
      return r;
    });
    g.add(q);
    return { q, mag, ed };
  });
  return { g, H, L, set(i, u, sp, t) {
    const o = L[i], y = mix(0.7 + H + 0.5, 0.36, u);
    o.mag.position.y = y;
    o.ed.forEach((r, k) => {
      r.position.y = y + (k ? -0.42 : 0.42);
      r.material.opacity = i && sp > 0 && r.position.y > 0.7 && r.position.y < 0.7 + H ? 0.75 + 0.25 * Math.sin(t * 14 + k * 2) : 0;
    });
  } };
}
function makeTransformer() {
  const g = new T.Group(), s = new T.Shape(), hole = new T.Path(), X = 2.3, Y = 1.75;
  s.moveTo(-X, -Y);
  s.lineTo(X, -Y);
  s.lineTo(X, Y);
  s.lineTo(-X, Y);
  s.lineTo(-X, -Y);
  hole.moveTo(-X + 0.7, -Y + 0.7);
  hole.lineTo(-X + 0.7, Y - 0.7);
  hole.lineTo(X - 0.7, Y - 0.7);
  hole.lineTo(X - 0.7, -Y + 0.7);
  hole.lineTo(-X + 0.7, -Y + 0.7);
  s.holes.push(hole);
  const im = paint("#56606b", { roughness: 0.45, clearcoat: 0.4 });
  mesh(new T.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }).translate(0, 0, -0.4), im, 0, Y + 0.3, 0, g);
  mesh(box(5.4, 0.24, 1.8, 0.06), paint("#8a5a34"), 0, 0.12, 0, g);
  const show = (n) => n < 1 ? 0 : Math.round(clamp(1 + Math.log10(n) * 4.2, 1, 18)), geo = new T.TorusGeometry(1, 1, 10, 30), mk = (x, m) => [...Array(18)].map((_, i) => {
    const r = mesh(new T.TorusGeometry(0.7, 0.075, 8, 26).rotateX(Math.PI / 2), m, x, 0, 0, g);
    r.scale.z = 1.05;
    return r;
  }), A = mk(-X + 0.35, copper()), B = mk(X - 0.35, new T.MeshPhysicalMaterial({ color: "#3f8fe8", roughness: 0.2, metalness: 0.4, clearcoat: 1 }));
  void geo;
  const N = 34, fl = new T.InstancedMesh(new T.SphereGeometry(0.09, 10, 8), new T.MeshBasicMaterial({ color: "#8ff0ff", toneMapped: false }), N), M = new T.Matrix4();
  fl.castShadow = false;
  fl.frustumCulled = false;
  fl.userData.fit = false;
  g.add(fl);
  const w = X - 0.35, h = Y - 0.35, P = 4 * (w + h);
  let t = 0, k = 0;
  const at = (u) => {
    let d = u * P;
    if (d < 2 * w) return [-w + d, h];
    d -= 2 * w;
    if (d < 2 * h) return [w, h - d];
    d -= 2 * h;
    if (d < 2 * w) return [w - d, -h];
    return [-w, -h + d - 2 * w];
  };
  const lay = (L, n) => {
    const c = show(n), sp = Math.min(0.165, 2 / Math.max(1, c));
    L.forEach((r, i) => {
      r.visible = i < c;
      r.position.y = Y + 0.3 + (i - (c - 1) / 2) * sp;
    });
  };
  lay(A, 100);
  lay(B, 1);
  return { g, X, Y, set(n1, n2) {
    lay(A, n1);
    lay(B, n2);
  }, tick(f, on) {
    t += f;
    k += (on - k) * damp(5, f);
    const s2 = Math.sin(t * 5);
    for (let i = 0; i < N; i++) {
      const [x, y] = at(((i / N + Math.sin(t * 5 - 1.57) * 0.03) % 1 + 1) % 1);
      const r = k * (0.35 + 0.65 * Math.abs(s2));
      M.makeScale(r, r, r).setPosition(x, y + Y + 0.3, 0.46);
      fl.setMatrixAt(i, M);
    }
    fl.instanceMatrix.needsUpdate = true;
  } };
}
function makeLine(n = 4, gap = 2.6) {
  const g = new T.Group(), s = new T.Group(), st = paint("#8b97a4", { roughness: 0.4 }), bar = (x0, y0, x1, y1, r = 0.035) => {
    const m2 = mesh(new T.CylinderGeometry(r, r, Math.hypot(x1 - x0, y1 - y0), 6), st, (x0 + x1) / 2, (y0 + y1) / 2, 0, s);
    m2.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2;
  };
  const X = (i) => (i - (n - 1) / 2) * gap;
  for (let i = 0; i < n; i++) {
    const x = X(i);
    for (const k of [-1, 1]) {
      bar(x + k * 0.42, 0, x + k * 0.1, 3.7, 0.045);
      for (let j = 0; j < 4; j++) {
        const a = 0.42 - j * 0.085, b = a - 0.085;
        bar(x - k * a, j * 0.92, x + k * b, (j + 1) * 0.92, 0.022);
      }
    }
    for (const y of [2.7, 3.35]) bar(x - 0.62, y, x + 0.62, y, 0.04);
    bar(x, 3.7, x, 3.95, 0.03);
  }
  g.add(fuse(s, { roughness: 0.4 }));
  const m = new T.MeshPhysicalMaterial({ color: "#2b333c", roughness: 0.4, emissive: "#ff4a10", emissiveIntensity: 0 }), curves = [];
  for (const [dx, y] of [[-0.55, 2.62], [0.55, 2.62], [-0.55, 3.27]]) {
    const pts = [];
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 12; j++) {
      const u = j / 12;
      pts.push(V(X(i) + dx * 0.9 + gap * u, y - Math.sin(u * Math.PI) * 0.32, dx * 0.3));
    }
    pts.push(V(X(n - 1) + dx * 0.9, y, dx * 0.3));
    const c = new T.CatmullRomCurve3(pts);
    curves.push(c.getSpacedPoints(200));
    mesh(new T.TubeGeometry(c, 90, 0.035, 6), m, 0, 0, 0, g);
  }
  const N = 60, im = new T.InstancedMesh(new T.SphereGeometry(0.065, 10, 8), new T.MeshBasicMaterial({ color: "#2f7dff", toneMapped: false }), N), M = new T.Matrix4();
  im.castShadow = false;
  im.frustumCulled = false;
  im.userData.fit = false;
  g.add(im);
  let ph = 0, h = 0, cnt = 0;
  return { g, X, wire: curves, tick(f, t, I, heat) {
    h += (heat - h) * damp(3, f);
    m.emissiveIntensity = h * 2.2;
    cnt += (I - cnt) * damp(5, f);
    ph += f * 0.22;
    const k = Math.round(cnt);
    for (let i = 0; i < N; i++) {
      const on = i < k, c = curves[i % 3], u = ((i / Math.max(1, k) + Math.sin(t * 5) * 0.02 + ph * 0) % 1 + 1) % 1, p = c[Math.floor(u * 199)], r = on ? 1 : 0;
      M.makeScale(r, r, r).setPosition(p.x, p.y, p.z + 0.05);
      im.setMatrixAt(i, M);
    }
    im.instanceMatrix.needsUpdate = true;
  } };
}
function makeStation() {
  const g = new T.Group(), s = new T.Group(), con = paint("#cfcabd", { roughness: 0.85 });
  mesh(box(2.2, 2.2, 0.7, 0.08), con, 0, 1.1, -0.5, s);
  mesh(box(2.4, 0.16, 0.9, 0.04), paint("#b4ada0"), 0, 2.24, -0.5, s);
  mesh(box(1.1, 0.9, 0.9, 0.05), paint("#e2333f"), 0.45, 0.45, 0.45, s);
  mesh(box(1.2, 0.12, 1, 0.03), paint("#5b3a22"), 0.45, 0.95, 0.45, s);
  g.add(fuse(s, { roughness: 0.8, clearcoat: 0.1 }));
  const U = { t: { value: 0 }, lum: LUM }, w = mesh(new T.PlaneGeometry(0.62, 2), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;uniform float t;uniform vec3 lum;void main(){float s=sin(u.x*40.+sin(u.y*9.+t*7.)*.8)*.5+.5,b=fract(u.y*2.+t*1.6+s*.2);vec3 c=mix(vec3(.25,.68,.92),vec3(.92,.99,1.),smoothstep(.45,1.,b)*.7+s*.2);gl_FragColor=vec4(c*lum,1.);\n#include <colorspace_fragment>}" }), -0.6, 1.05, -0.13, g);
  w.castShadow = false;
  return { g, tick(f) {
    U.t.value += f * (calm ? 0.3 : 1);
  } };
}
var createCrankFilm = makeFilm([0.12, 0.08, 0.18], (d) => {
  const { put, say, fade, step, u, t, tall, seed, mix: mix3, clamp: clamp3 } = d, K = tall ? 0.72 : 1, EL = "#39b6ff", G = "#19d38a";
  if (step === 0) {
    for (let r = 0; r < 5; r++) for (let i = 0; i < 16; i++) {
      const f = (i / 16 + t * 0.06) % 1;
      put((-3 + f * 6) * K, -0.75 + r * 0.5, -0.4, 0.045, "#8fd0ff", "Magnetic field");
    }
    const up = Math.sin(clamp3((u - 1.5) * 0.5, 0, 1) * 1.57) * 0.9;
    for (let i = 0; i < 9; i++) put(Math.sin(i * 0.7) * 0.38 * K, 0.2 + up + Math.cos(i * 0.7) * 0.38, 0, 0.15 * K, "#e08a4a", "Wire, seen from its end");
    for (let i = 0; i < 3; i++) put((i - 1) * 0.14 * K, 0.2 + up + ((t * 1.5 + i * 0.3) % 1 - 0.5) * 0.3, 0.3, 0.12 * K, EL, "Electron coming towards you");
    for (let i = 0; i < 5; i++) put(0, 0.85 + up + i * 0.16, 0.2, 0.06, G, "Force");
    for (const s of [-1, 1]) for (let j = 0; j < 6; j++) put(s * 3.35 * K, -0.95 + j * 0.5, 0, 0.24 * K, s < 0 ? "#e2473f" : "#3f7be0", s < 0 ? "North pole" : "South pole");
    say(0, ["A current across a magnetic field", "is pushed to the side"], 0, -1.95);
  }
  if (step === 1) {
    const x = Math.sin(t * 1.5) * 1.5, v = Math.cos(t * 1.5);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) put((x - 0.6 + i * 0.3) * K, 1.35 + j * 0.28, 0, 0.15 * K, i < 2.5 ? "#e2473f" : "#3f7be0", "Magnet");
    for (let q = 0; q < 26; q++) {
      const a = q / 26 * 6.283;
      put(Math.cos(a) * 1.9 * K, -0.35 + Math.sin(a) * 0.7, 0, 0.11 * K, "#e08a4a", "Coil");
    }
    for (let q = 0; q < 12; q++) {
      const a = q / 12 * 6.283 + Math.sin(t * 1.5) * 1.8;
      put(Math.cos(a) * 1.9 * K, -0.35 + Math.sin(a) * 0.7, 0.25, 0.13 * K, EL, "Electron");
    }
    say(0, Math.abs(v) > 0.35 ? "The magnet moves: electrons run" : "The magnet stands still: nothing", 0, -1.95);
  }
  if (step === 2) {
    const s = Math.sin(t * 2.2);
    for (let i = 0; i < 40; i++) {
      const p = i / 40 * 4, q = Math.floor(p), f = p - q, W = 1.7, H = 0.95, [x, y] = q === 0 ? [mix3(-W, W, f), H] : q === 1 ? [W, mix3(H, -H, f)] : q === 2 ? [mix3(W, -W, f), -H] : [-W, mix3(-H, H, f)];
      put(x * K, y + 0.15, 0, 0.16 * K, "#6d7884", "Iron");
      put((x + s * 0.05) * K, y + 0.15, 0.25, 0.07 * Math.abs(s) + 0.01, "#9ff4ff", "Changing magnetism");
    }
    for (const [x, n, c] of [[-1.7, 3, "#e08a4a"], [1.7, 6, "#4a9cf0"]]) for (let k = 0; k < n; k++) for (let j = 0; j < 7; j++) {
      const a = j / 6 * Math.PI;
      put((x + Math.cos(a) * 0.42) * K, 0.15 + (k - (n - 1) / 2) * 0.27, Math.sin(a) * 0.42, 0.085 * K, c, "Turn of wire");
    }
    say(0, "Twice the turns, twice the voltage", 0, 2);
    say(1, "It works only while the current changes", 0, -1.95);
  }
  if (step === 3) {
    for (let q = 0; q < 2; q++) {
      const y = q ? -0.7 : 0.95, n = q ? 3 : 24, hot = q ? 0 : 1;
      for (let i = 0; i < 15; i++) for (const s of [-1, 1]) put((-3.2 + i * 0.457 + Math.sin(t * 24 + i * 3) * 0.05 * hot) * K, y + s * 0.42 + Math.cos(t * 27 + i) * 0.05 * hot, 0, 0.14 * K, hot ? "#ff5a2a" : "#c98f6a", "Copper atom");
      for (let i = 0; i < n; i++) put((-3.2 + (i / n + t * 0.12) % 1 * 6.4) * K, y + (seed(i) - 0.5) * 0.5, 0.2, 0.1 * K, EL, "Electron");
    }
    say(0, "Low voltage: many electrons, hot wire", 0, 2);
    say(1, "High voltage: few electrons bring the same power", 0, -1.95);
  }
}, { zoom: 1.3 });

// app/labs/crank-lab.js
var { GOOD, SECS, load, PUSH, decay, LINES, amp, loss, share, ORDERS, out, FALL } = /* @__PURE__ */ (() => {
  const GOOD2 = [215, 245], SECS2 = 30, SURGES = [[0, 1], [8, 1.7], [16, 2.5], [24, 1.3]];
  const load2 = (t) => SURGES.reduce((a, [s, l]) => t >= s ? l : a, 1), PUSH2 = 12, decay2 = (l) => 0.04 + 0.085 * l;
  const POWER = 1e5, R = 5, LINES2 = [1e3, 1e4, 1e5];
  const amp2 = (v) => POWER / v, loss2 = (v) => amp2(v) ** 2 * R, share2 = (v) => loss2(v) / POWER;
  const NP = 1e4, UP = 1e5, ORDERS2 = [{ id: "home", say: "The house", v: 230 }, { id: "train", say: "The train", v: 25e3 }, { id: "toy", say: "The doorbell", v: 10 }], out2 = (n) => UP * n / NP;
  const FALL2 = { air: 0.29, copper: 4.6 };
  return { GOOD: GOOD2, SECS: SECS2, load: load2, PUSH: PUSH2, decay: decay2, LINES: LINES2, amp: amp2, loss: loss2, share: share2, ORDERS: ORDERS2, out: out2, FALL: FALL2 };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>A current near a magnet makes motion, and motion near a magnet makes a current. Every motor is also a generator.</p></div>
<div><h3>How the rounds work</h3><p><b>Build a motor:</b> why does the coil stop after a quarter turn, and what helps? Then take the battery away and turn it by hand.</p><p><b>Crank the city:</b> keep the voltage in the green for 30 seconds while more and more machines are switched on.</p><p><b>To the doorbell:</b> send the power through the long line without wasting half of it. Then wind the coils so that house, train and doorbell get the right voltage.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Turn the crank with a finger or the mouse</b>, in circles. The button works, too.</li><li><b>Watch the wire at 1000 volts.</b> It glows, and half the power is gone.</li><li><b>Count:</b> every turn of wire is worth 10 volts here.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does the crank get heavier when more lamps are on?</li><li>An electric car gets some energy back when it brakes. How?</li><li>Why do power lines have such a dangerously high voltage?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>A battery, a magnet and a loop of varnished wire make a motor in ten minutes. A strong magnet and a copper pipe make the slow fall. Strong magnets pinch fingers and must never be swallowed. Never touch power lines, transformers or sockets.</p></div>
<div><h3>Where it fits</h3><p>Middle and high school: magnets and currents (NGSS MS-PS2-3, HS-PS2-5). AP Physics 2, unit 12. In Georgia: grade 11, electromagnetic induction and alternating current, and exam section 10.</p></div>
<div><h3>What is real and what is simplified</h3><p>Current, loss and turns follow the real formulas. A pupil cannot really light a city: a strong adult gives about 100 watts with a hand crank. The falling times are typical for a strong magnet and a thick copper pipe. Between the line and the doorbell there are in truth several transformers, not one.</p></div>`;
var LEARNED = ["A current across a magnetic field gets a push to the side.", "A magnet that moves makes a current in a coil.", "High voltage needs little current, so the wires stay cool."];
var ASK = [
  { q: "What does the split ring in a motor do?", right: "It turns the current round every half turn", wrong: ["It makes the magnet stronger", "It stops the coil"], why: "Without it the push would pull the coil back. With it the push always goes the same way round." },
  { q: "More lamps are switched on. Why does the crank get heavier?", right: "More current holds the coil back", wrong: ["The magnets get weaker", "The wheel gets rusty"], why: "The current in the coil feels the magnet, too, and pushes against your hand. Energy is not free." },
  { q: "A coil with 100 turns gets 50 V. The other coil has 200 turns. What comes out?", right: "100 V", wrong: ["25 V", "50 V"], why: "Twice the turns, twice the voltage. The current becomes half as large, so the power stays the same." }
];
var VN = (v) => v.toLocaleString("en-US").replace(/,/g, " ");
var crank_lab_default = kitLab({
  id: "crank",
  title: "Crank the city",
  blurb: "One crank, one city, thirty seconds.",
  topic: "Motors, generators, power lines",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createCrankFilm, at: [9, 18, 28], end: 38, captions: [[0, "Electrons that run across a magnetic field are pushed to the side, and they take the wire along. That is a motor."], [9, "Move the magnet, and the electrons in the coil start to run. That is a generator."], [18, "Two coils on one iron ring. The changing magnetism of the first makes a voltage in the second."], [28, "Many electrons shake the wire and heat it. High voltage gives the same power with few of them."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T2.Group(), G = {}, fx = createBlaze(group, stage, { flames: 1, sparks: 130, puffs: 30, drops: 4 }), W = V2(), L0 = V2();
    group.add(B);
    for (const k of ["motor", "pipe", "city", "line", "trafo"]) {
      G[k] = new T2.Group();
      B.add(G[k]);
    }
    const mo = makeMotor(), cells = makeCells(3), w1 = makeWire([[0, 0], [1.45, 0], [1.45, -0.52], [4.22, -0.52, 0.5], [4.22, 1.05, 0.5]], { r: 0.05, runners: 40 }), w2 = makeWire([[4.98, 1.05, 0.5], [4.98, -0.76, 0.5], [-1.35, -0.7, 0.4], [-1.35, 0], [0, 0]], { r: 0.05, runners: 50 }), lamp = new T2.Group(), lampM = new T2.MeshBasicMaterial({ color: "#4a4438", toneMapped: false }), glow = mesh2(new T2.PlaneGeometry(4.2, 4.2), new T2.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, blending: T2.AdditiveBlending, vertexShader: "varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;uniform float k;void main(){float d=length(u)*2.;gl_FragColor=vec4(vec3(1.,.78,.36)*k*pow(max(0.,1.-d),2.4),1.);}" }), 0, 1, 0.1, lamp);
    glow.castShadow = false;
    mesh2(new T2.CylinderGeometry(0.24, 0.3, 0.4, 24), paint2("#2b333c"), 0, 0.2, 0, lamp);
    mesh2(new T2.SphereGeometry(0.52, 28, 20), lampM, 0, 0.86, 0, lamp).castShadow = false;
    const src = new T2.Group();
    src.position.set(-4.6, 1, 1.3);
    src.add(w1.g, w2.g, cells.g, lamp);
    cells.g.scale.setScalar(0.86);
    mesh2(box2(3.2, 0.2, 1.4, 0.05), paint2("#8a5a34"), 0, -0.86, 0, src);
    G.motor.add(mo.g, src);
    const pp = makePipes(), pl = [0, 1].map((i) => {
      const l = label(0.6, 520, 84), d = makeDisplay(1.4, 0.46);
      l.position.set(i ? 1.7 : -1.7, 5.75, 0);
      d.g.position.set(i ? 1.7 : -1.7, 0.35, 1.15);
      G.pipe.add(l, d.g);
      l.say(i ? "Copper" : "Plastic");
      return d;
    });
    G.pipe.add(pp.g);
    const cm = makeMotor(), gauge = makeGauge(), city = makeCity(16), clock = makeDisplay(1.9, 0.56, "#ffd97a", "#2a1c08"), stand = mesh2(box2(0.16, 1.8, 0.16, 0.04), paint2("#2b333c"), 0, 0.9, 0);
    cm.g.scale.setScalar(0.86);
    cm.g.position.set(-3.2, 0, 0.3);
    gauge.g.position.set(1.75, 3, -0.4);
    city.g.position.set(1.75, 0, -0.6);
    city.g.scale.setScalar(0.8);
    clock.g.position.set(1.75, 2.58, -0.2);
    G.city.add(cm.g, gauge.g, city.g, clock.g);
    void stand;
    const li = makeLine(4, 2.2), stn = makeStation(), far = makeCity(12), ll = label(0.6, 900, 84), lv = label(0.6, 700, 84);
    li.g.position.set(-0.9, 0, 0);
    stn.g.position.set(-5.7, 0, 0.2);
    far.g.position.set(4.2, 0, -0.3);
    far.g.scale.setScalar(0.58);
    ll.position.set(-0.9, 0.55, 1.2);
    lv.position.set(-0.9, 4.75, 0.2);
    G.line.add(li.g, stn.g, far.g, ll, lv);
    const tr = makeTransformer(), d1 = makeDisplay(2.1, 0.56, "#ffd97a", "#2a1c08"), d2 = makeDisplay(2.1, 0.56), n1 = label(0.55, 700, 84), n2 = label(0.55, 700, 84), cons = {};
    tr.g.position.set(-1.7, 0, 0);
    d1.g.position.set(-5.7, 2.6, 0);
    d2.g.position.set(2.2, 2.6, 0);
    n1.position.set(-3.6, 4.35, 0.8);
    n2.position.set(0.25, 4.35, 0.8);
    const wa = makeWire([[-4.6, 2.6], [-3.95, 2.6]], { r: 0.06, runners: 0, gap: 9 }), wb = makeWire([[0.55, 2.6], [1.1, 2.6]], { r: 0.06, runners: 0, gap: 9 }), wc = makeWire([[3.25, 2.6], [4.3, 2.6], [4.3, 1.9]], { r: 0.06, runners: 0, gap: 9 });
    G.trafo.add(tr.g, d1.g, d2.g, n1, n2, wa.g, wb.g, wc.g);
    const posts = [-5.7, 2.2].map((x) => mesh2(box2(0.16, 2.4, 0.16, 0.04), paint2("#2b333c"), x, 1.2, -0.05, G.trafo));
    void posts;
    {
      const h = makeHouse("#e9b46a", "A");
      h.g.scale.setScalar(1.15);
      h.g.position.set(4.3, 0.72, 0.1);
      cons.home = h;
      G.trafo.add(h.g);
      const t = new T2.Group(), rd = paint2("#e2333f", { clearcoat: 1 });
      mesh2(box2(2.4, 1.1, 0.9, 0.22), rd, 0, 0.95, 0, t);
      mesh2(box2(2.42, 0.34, 0.92, 0.05), paint2("#fdf8ee"), 0, 1.12, 0, t);
      const wn = new T2.MeshBasicMaterial({ color: "#2a3038", toneMapped: false });
      for (let i = 0; i < 4; i++) {
        mesh2(box2(0.36, 0.3, 0.94, 0.04), wn, -0.8 + i * 0.53, 1.14, 0, t).castShadow = false;
        mesh2(new T2.CylinderGeometry(0.19, 0.19, 0.96, 20).rotateX(Math.PI / 2), paint2("#23282e"), -0.8 + i * 0.53, 0.3, 0, t);
      }
      mesh2(box2(3, 0.1, 1.1, 0.02), paint2("#6d6a62"), 0, 0.05, 0, t);
      t.position.set(4.3, 0, 0.1);
      G.trafo.add(t);
      cons.train = { g: t, tick(f, k) {
        wn.color.set(k > 0.5 ? "#ffe9a0" : "#2a3038");
        t.position.x = 4.3 + (k > 0.5 ? Math.sin(performance.now() / 90) * 0.02 : 0);
      } };
      const b = new T2.Group(), gold = new T2.MeshStandardMaterial({ color: "#ffc83a", metalness: 1, roughness: 0.2 });
      const bell = mesh2(new T2.SphereGeometry(0.7, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2), gold, 0, 0.7, 0, b);
      mesh2(new T2.CylinderGeometry(0.82, 0.9, 0.5, 32), paint2("#8a5a34"), 0, 0.42, 0, b);
      mesh2(new T2.SphereGeometry(0.12, 14, 10), gold, 0, 1.44, 0, b);
      b.position.set(4.3, 0, 0.1);
      G.trafo.add(b);
      cons.toy = { g: b, tick(f, k) {
        bell.rotation.z = k > 0.5 ? Math.sin(performance.now() / 28) * 0.06 : 0;
      } };
    }
    const mk = (key, name) => {
      const g = new T2.Group();
      g.userData = { mouth: 3.2, hit: [1.15, 3.4] };
      const it = H.add(key, g, { kind: "turn", name, contact: false });
      it.cy = 2.1;
      return it;
    }, wh = mk("wheel", "Turn me"), wh2 = mk("crank", "Turn me");
    let a = 0, wv = 0, U = 0, ring = false, sc = 1, lit = 0, lt = 0, vol = 0, t0 = -1, ok = 0, warm = 0, drop = -1, line = 0, tries = 0, n = 0, oi = 0, clicks = 0, zap = 0, done1 = 0, acOn = 1;
    const motor = () => S.mode === "motor", city_ = () => S.mode === "crank", lines = () => S.mode === "line", show = (k) => {
      for (const q in G) G[q].visible = q === k;
      S.g = k;
    }, src_ = (b) => {
      cells.g.visible = !b;
      lamp.visible = b;
    };
    const spin = (d, auto) => {
      const p = auto ? 1 : Math.abs(d) / 1.1;
      if (motor()) {
        wv = Math.min(14, wv + p * 2.6);
      } else if (["up", "run"].includes(S.phase)) vol = Math.min(345, vol + PUSH * p);
      if (auto) c.sound.pop(170 + (motor() ? wv * 14 : vol * 0.6), 0.07, 0.8);
    }, add = (k) => {
      if (S.phase !== "order") return;
      clicks++;
      n = k ? n + k : 0;
      const v = out(n), w = ORDERS[oi].v;
      c.sound.pop(k ? 380 + Math.log10(n + 1) * 120 : 220, 0.08, 1.1);
      if (v === w) c.go("fits");
      else if (v > w * 1.2) {
        zap = 0.6;
        c.sound.crack?.(0.5);
        G.trafo.localToWorld(W.set(4.3, 1.5, 1));
        fx.spark(W.x, W.y, W.z, 70, 3.6, "#bfe3ff");
        n = 0;
        c.note("Zap! Too much voltage. The coil is empty again.", 3);
      }
      c.refresh();
    }, near = (it) => ({ x: it.home.x, z: it.home.z, top: 3, r: 0.8, bottom: () => 0, label: "the crank" });
    return {
      first: "motor",
      views: (q) => q,
      modes: { motor() {
        a = 0;
        wv = 0;
        U = 0;
        ring = false;
        lt = 0;
        lit = 0;
        src_(false);
        show("motor");
        c.go("b1");
      }, crank() {
        vol = 0;
        t0 = -1;
        ok = 0;
        warm = 0;
        drop = -1;
        a = 0;
        const again = c.runs.some((r) => r.k === "crank");
        show(again ? "city" : "pipe");
        c.go(again ? "up" : "b5");
      }, line() {
        tries = 0;
        clicks = 0;
        oi = 0;
        n = 0;
        line = 0;
        show("line");
        c.go("send");
      } },
      phases: {
        b1: { step: 1, hint: "A coil between two magnets. We switch the current on. What does the coil do?", buttons: [["It spins on and on", c.bet("a1", 0, "quarter")], ["A quarter turn, then stop", c.bet("a1", 1, "quarter")], ["Nothing", c.bet("a1", 0, "quarter")]] },
        quarter: { step: 1, quiet: true, enter: () => {
          U = 1;
        }, hint: "Up on one side, down on the other. Upright, the two pushes only pull it apart." },
        b2: { step: 2, hint: "What does it need to keep turning?", buttons: [["A stronger battery", c.bet("a2", 0, "spin")], ["A ring that turns the current round", c.bet("a2", 1, "spin")], ["A third magnet", c.bet("a2", 0, "spin")]] },
        spin: { step: 2, quiet: true, enter: () => {
          ring = true;
          a += 0.06;
        }, hint: "The split ring swaps the ends every half turn. Now the push always goes the same way round: a motor!" },
        b3: { step: 3, hint: "We put the battery in the other way round. What now?", buttons: [["It turns backwards", c.bet("a3", 1, "back")], ["It stops", c.bet("a3", 0, "back")], ["It gets faster", c.bet("a3", 0, "back")]] },
        back: { step: 3, quiet: true, enter: () => {
          U = -1;
        }, hint: "Other current, other push, other direction." },
        b4: { step: 4, enter: () => {
          U = 0;
          src_(true);
        }, hint: "A lamp instead of the battery. What happens when we turn the wheel by hand?", buttons: [["The lamp lights up", c.bet("right", 1, "hand")], ["Nothing, the battery is gone", c.bet("right", 0, "hand")]] },
        hand: { step: 4, items: ["wheel"], next: () => ({ key: "wheel", to: near(wh), go: () => {
          S.auto = 3.4;
        } }), hint: "Turn the yellow wheel, in circles. Keep the lamp bright.", buttons: [["Turn", () => spin(0, true), "aid"]], stuck: "Turn the yellow wheel." },
        b5: { hint: "A strong magnet falls through two pipes. Copper does not stick to magnets. In which pipe is it faster?", buttons: [["In plastic", c.bet("a5", 1, "fall")], ["In copper", c.bet("a5", 0, "fall")], ["The same", c.bet("a5", 0, "fall")]] },
        fall: { quiet: true, enter: () => {
          drop = 0;
          c.sound.pop(420, 0.1, 1);
        }, hint: () => S.t < 5.2 ? "Look at the copper pipe!" : "The falling magnet makes currents in the copper, and they hold it back. Now you are the one who moves the magnet field." },
        up: { enter: () => show("city"), items: ["crank"], next: () => ({ key: "crank", to: near(wh2), go: () => {
          S.auto = 4;
        } }), hint: "Turn the wheel until the needle is in the green. Then hold it there for 30 seconds.", buttons: [["Push", () => spin(0, true), true]], stuck: "Turn the yellow wheel." },
        run: { items: ["crank"], next: () => ({ key: "crank", to: near(wh2), go: () => {
          S.auto = 3;
        } }), hint: () => S.say || "Hold it in the green!", buttons: [["Push", () => spin(0, true), true]], stuck: "Turn the yellow wheel." },
        send: { enter: () => show("line"), hint: () => tries ? "Another voltage?" : "The dam makes 100 000 watts. Which voltage do we choose for the 10 km to the city?", buttons: LINES.map((v, i) => [`${VN(v)} V`, () => {
          line = LINES[i];
          tries++;
          c.sound.pop(420 + i * 90, 0.08, 1);
          c.go("flow");
        }]) },
        flow: { quiet: true, hint: () => `${VN(amp(line))} ${amp(line) === 1 ? "ampere" : "amperes"}. ${share(line) >= 0.01 ? Math.round(share(line) * 100) : (share(line) * 100).toFixed(share(line) < 1e-3 ? 3 : 1)} % of the power only heats the wires.` },
        b6: { enter: () => {
          show("trafo");
          n = 23;
          acOn = 0;
        }, hint: "A house needs 230 V, not 100 000. Two coils on one iron ring change the voltage. Would that work with a battery, too?", buttons: [["Yes", c.bet("right", 0, "dc")], ["No, the current must keep changing", c.bet("right", 1, "dc")]] },
        dc: { quiet: true, enter: () => {
          acOn = 1e-3;
        }, hint: "A steady current makes a steady magnet, and nothing comes out. The current must swing to and fro, 50 times a second." },
        order: { enter: () => {
          acOn = 1;
          n = 0;
        }, hint: () => `${ORDERS[oi].say} needs ${VN(ORDERS[oi].v)} V. Every turn gives 10 V. Wind the blue coil.`, buttons: () => [...[1e3, 100, 10, 1].map((k) => [`+${VN(k)}`, () => add(k)]), ["Unwind", () => add(0)]], stuck: "Add turns with the buttons." },
        fits: { quiet: true, hint: () => `${VN(n)} ${n === 1 ? "turn" : "turns"}, ${VN(out(n))} V. It works!` }
      },
      onTurn: (i, d, auto) => spin(d, auto),
      layout(q) {
        const v = S.mode || "motor";
        sc = q ? v === "line" ? 0.5 : v === "crank" ? 0.52 : 0.56 : 1;
        B.scale.setScalar(sc);
        B.position.set(q ? v === "motor" ? 0.55 : v === "line" ? -0.15 : 0 : v === "motor" ? 0.4 : v === "crank" ? -1 : -1.5, 0, 0);
        G.pipe.position.x = 0.3;
        const X = B.position.x;
        for (const [i, x, k] of [[wh, 0, 1], [wh2, -3.2, 0.86]]) {
          i.cy = 2.1 * sc * k;
          i.hit.scale.setScalar(sc * k);
          i.hit.position.y = 1.9 * sc * k;
        }
        return { items: { wheel: [X, 2.3 * sc], crank: [X - 3.2 * sc, 2.3 * sc] }, elephant: q ? [0.42, 2.4, -2.5, -0.45] : v === "motor" ? [1, 6, 0.2, -0.6] : v === "crank" ? [0.9, 7.2, 0.6, -0.6] : [0.9, 6.9, 0.6, -0.6], frame: { tall: q ? 5.4 : 6.4, wide: q ? 6.6 : 15.2, lift: q ? 2 : 2.7, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        if (S.auto > 0) {
          S.auto -= f;
          S.ac = (S.ac || 0) + f;
          if (S.ac > 0.2) {
            S.ac = 0;
            if (city_() ? vol < 236 : wv < 10) spin(0, true);
          }
        }
        if (motor()) {
          let I = 0;
          if (p === "hand" || p === "b4") {
            wv *= Math.exp(-f * 1.1);
            a += wv * f;
            I = Math.min(1, wv / 9) * Math.cos(a);
            lit += (clamp2(wv / 8, 0, 1) - lit) * damp2(7, f);
            if (lit > 0.55) {
              lt += f;
              if (lt > 2.6) {
                c.addRun({ k: "motor", n: 1 });
                c.win({ motor: 1 });
              }
            }
          } else {
            const dir = ring ? Math.cos(a) >= 0 ? 1 : -1 : 1;
            I = U * dir;
            const go = p !== "b1";
            if (go) {
              wv += (I * Math.cos(a) * 30 - wv * (ring ? 2.2 : 3.4)) * f;
              a += wv * f;
            }
            lit += (0 - lit) * damp2(5, f);
            if (p === "done") {
              wv *= Math.exp(-f);
            }
          }
          mo.tick(f, { a, I: p === "b1" ? 0 : I, ring: ring || p === "hand" || p === "b4", crank: lamp.visible, force: p !== "hand" && p !== "b4" && p !== "done" });
          cells.set(3);
          cells.tick(f);
          const cur = lamp.visible ? lit : p === "b1" ? 0 : U;
          w1.tick(f, cur * 1.2);
          w2.tick(f, cur * 1.2);
          lampM.color.setRGB(0.29 + lit * 1.3, 0.27 + lit * 1.05, 0.22 + lit * 0.5);
          glow.material.uniforms.k.value = lit;
          c.sound.tone(lit > 0.05 || ring && p !== "b1" && Math.abs(wv) > 2 ? 60 + Math.abs(wv) * 9 : 0, lit > 0.05 || ring ? 0.02 : 0);
          if (p === "quarter" && S.t > 5.4) c.go("b2");
          if (p === "spin" && S.t > 5.8) c.go("b3");
          if (p === "back" && S.t > 4.6) c.go("b4");
        }
        if (city_()) {
          if (S.g === "pipe") {
            if (drop >= 0) drop += f;
            const d = Math.max(0, drop), ua = clamp2((d / FALL.air) ** 2, 0, 1), uc = clamp2((d - 0.12) / FALL.copper, 0, 1);
            pp.set(0, drop < 0 ? 0 : ua, 0, t);
            pp.set(1, drop < 0 ? 0 : uc, drop >= 0 && uc < 1 ? 1 : 0, t);
            pl[0].say(`${Math.min(d, FALL.air).toFixed(2)} s`);
            pl[1].say(`${Math.min(d, FALL.copper).toFixed(2)} s`);
            if (ua >= 1 && !S.t1) {
              S.t1 = 1;
              c.sound.pop(220, 0.25, 0.6);
            }
            if (uc >= 1 && !S.t2) {
              S.t2 = 1;
              c.sound.pop(260, 0.14, 0.7);
              c.refresh();
            }
            if (drop < 0) S.t1 = S.t2 = 0;
            if (p === "fall" && S.t > 10) c.go("up");
          } else {
            const T_ = t0 < 0 ? 0 : t0, l = load(T_);
            if (p === "up" || p === "run") vol *= Math.exp(-decay(l) * f);
            else vol *= Math.exp(-f * 0.5);
            a -= vol / 230 * 9 * f;
            const good = vol >= GOOD[0] && vol <= GOOD[1];
            if (p === "up" && good) {
              warm += f;
              if (warm > 0.8) {
                t0 = 0;
                ok = 0;
                S.say = "";
                c.chord(true, 523);
                c.go("run");
              }
            }
            if (p === "run") {
              t0 += f;
              if (good) ok += f;
              const say = t0 < 8 ? "Hold it in the green!" : t0 < 16 ? "Everybody cooks. The wheel gets heavier!" : t0 < 24 ? "Football night! All the screens are on." : "People go to bed. Careful, not too fast!";
              if (say !== S.say) {
                S.say = say;
                if (t0 > 1) c.sound.pop(700, 0.12, 1.3);
                c.refresh();
              }
              if (t0 >= SECS) {
                const r = Math.round(ok / SECS * 100);
                c.addRun({ k: "crank", n: r });
                c.win({ crank: 1, r });
              }
            }
            const k = vol < GOOD[0] ? clamp2((vol - 60) / 180, 0, 0.8) : vol > GOOD[1] ? Math.random() < 0.3 ? 0.3 : 1 : 1;
            lit += (k - lit) * damp2(9, f);
            city.light(lit);
            if (vol > GOOD[1] + 25 && Math.random() < f * 9 && p === "run") {
              G.city.localToWorld(W.set(2 + (Math.random() - 0.5) * 7, 1 + Math.random(), 0));
              fx.spark(W.x, W.y, W.z, 16, 2.2, "#ffd98a");
              c.sound.pop(900, 0.05, 1.8);
            }
            cm.tick(f, { a, I: Math.min(1, vol / 260) * Math.cos(a) * l / 1.6, ring: true, crank: true, force: false });
            gauge.set(vol, f);
            clock.say(p === "run" ? `${Math.max(0, SECS - t0).toFixed(1)} s` : p === "done" ? "0.0 s" : "30.0 s");
            c.sound.tone(vol > 20 ? 50 + vol * 0.55 : 0, vol > 20 ? 0.022 : 0);
          }
        }
        if (lines()) {
          stn.tick(f);
          if (S.g === "line") {
            const on = p === "flow";
            li.tick(f, t, on ? clamp2(amp(line) * 0.6, 3, 60) : 0, on ? Math.sqrt(share(line)) * 1.35 : 0);
            far.light(on ? clamp2(1 - share(line) * 1.1, 0, 1) : 0);
            lv.visible = ll.visible = on;
            if (on) {
              lv.say(`${VN(line)} V`);
              ll.say(`${VN(Math.round(loss(line)))} W lost as heat`);
              if (S.t > 4.6) {
                if (line === LINES[2]) c.go("b6");
                else c.go("send");
              }
              if (S.t < f * 1.5 && line === LINES[2]) c.chord(true, 587);
            }
          } else {
            tr.set(3e3, Math.max(n, 0));
            tr.tick(f, p === "dc" ? 0 : acOn >= 1 && p !== "b6" ? 1 : 0);
            d1.say(p === "dc" || p === "b6" ? "– V" : "100 000 V");
            d2.say(p === "dc" ? "0 V" : p === "b6" ? "? V" : `${VN(out(n))} V`, zap > 0 ? "#ff6a5a" : "#7dffb4");
            n1.say("10 000 turns");
            n2.say(`${VN(n)} ${n === 1 ? "turn" : "turns"}`);
            zap = Math.max(0, zap - f);
            const fit = p === "fits" || p === "done", cur = ORDERS[Math.min(oi, 2)].id;
            for (const k in cons) {
              cons[k].g.visible = k === cur;
            }
            cons.home.tick(f, cur === "home" ? fit ? 1 : p === "order" ? clamp2(out(n) / 230, 0, 1) * 0.5 : 0 : 0);
            cons.train.tick(f, fit ? 1 : 0);
            cons.toy.tick(f, fit && p !== "done" ? 1 : 0);
            if (p === "dc" && S.t > 6) c.go("order");
            if (p === "fits") {
              if (S.t < f * 1.5) {
                c.chord(true, 560 + oi * 70);
                G.trafo.localToWorld(W.set(4.3, 2, 0.8));
                fx.spark(W.x, W.y, W.z, 60, 3, "#ffd34d");
              }
              if (cur === "toy" && Math.floor(S.t * 9) !== S.rr) {
                S.rr = Math.floor(S.t * 9);
                c.sound.pop(1900, 0.05, 2.2);
              }
              if (S.t > 2.8) {
                if (oi < 2) {
                  oi++;
                  c.go("order");
                } else {
                  c.addRun({ k: "line", n: clicks });
                  c.win({ line: 1, clicks, tries });
                }
              }
            }
          }
          c.sound.tone(0, 0);
        }
        const dk = motor() ? lit * 0.42 + 0.06 : city_() ? S.g === "pipe" ? 0.1 : 0.42 : S.g === "line" ? 0.3 : 0.12;
        stage.dim += (dk - stage.dim) * damp2(4, f);
        L0.set(B.position.x + (city_() && S.g === "city" ? -2 : 1) * sc, 2.2 * sc, 1);
        return { look: p === "done" ? null : L0, wow: p === "run" && vol > GOOD[0] ? 0.4 : 0 };
      },
      over: (r) => r.motor ? "A motor turned round is a generator!" : r.crank ? r.r >= 90 ? `${r.r} % in the green. The city loves you!` : `${r.r} % of the time in the green.` : r.clicks <= 13 ? "Not one click too many!" : "House, train and doorbell run!",
      after: (r) => r.motor ? [["Crank the city", "crank"], ["To the doorbell", "line"]] : r.crank ? [["Again, steadier", "crank"], ["To the doorbell", "line"]] : [["Fewer clicks", "line"], ["Crank the city", "crank"]],
      next: [["Crank the city", "30 seconds in the green", "city", "crank"], ["To the doorbell", "From 100 000 volts to 10", "line", "line"], ["What pushes the wire?", "Magnets and electrons", "film"]],
      card: (r) => r.motor ? { big: "2 in 1", n: 2, unit: "", label: "motor and generator are the same machine", say: S.right ? "And you knew it before." : "Current makes motion. Motion makes current.", bars: [{ name: "Current in, motion out", v: 1, text: "motor", fill: "#e2473f" }, { name: "Motion in, current out", v: 1, text: "generator", fill: "#ffb52e", main: true }], ask: ASK[0] } : r.crank ? { n: r.r, unit: "%", label: "of 30 seconds in the green", say: r.r >= 90 ? "Power stations do this every second of the day." : "Push early when a new wave of machines comes.", bars: [{ name: "Magnet in the plastic pipe", v: 0.29, text: "0.29 s", fill: "#9fc6da" }, { name: "Magnet in the copper pipe", v: 4.6, text: "4.6 s", fill: "#d8783a", main: true }], ask: ASK[1] } : { n: r.clicks, unit: "", label: "clicks for three coils", say: r.clicks <= 13 ? "You calculated first. Perfect." : "13 clicks are enough: 23, 2500 and 1 turns.", bars: LINES.map((v, i) => ({ name: `Line with ${VN(v)} V`, v: Math.max(share(v), 4e-3), text: ["50 % lost", "0.5 % lost", "0.005 % lost"][i], fill: ["#ff5a2a", "#ffb52e", "#6fd6a0"][i], main: i === 2 })), ask: ASK[2] },
      stats: () => motor() ? [[lamp.visible ? "Generator" : "Motor", "this is a"], [`${Math.round(Math.abs(wv) * 9.55)}`, "turns per minute"], [lamp.visible ? `${Math.round(lit * 100)} %` : U < 0 ? "−4.5 V" : "4.5 V", lamp.visible ? "light" : "battery"]] : city_() ? S.g === "pipe" ? [["40 cm", "way"], ["0.29 s", "free fall"], [S.phase === "fall" ? `${Math.min(Math.max(0, drop), FALL.copper).toFixed(1)} s` : "? s", "in copper"]] : [[`${Math.round(vol)} V`, "needed: 230"], [`${Math.round(100 * ok / Math.max(0.1, t0))} %`, "in the green"], [`× ${load(Math.max(0, t0)).toFixed(1)}`, "load"]] : S.g === "line" ? [[line && S.phase === "flow" ? `${VN(line)} V` : "? V", "voltage"], [S.phase === "flow" ? `${VN(amp(line))} A` : "–", "current"], [S.phase === "flow" ? `${VN(Math.round(loss(line)))} W` : "–", "lost"]] : [[`${VN(n)}`, "turns"], [`${VN(out(n))} V`, "comes out"], [`${clicks}`, "clicks"]],
      chartEmpty: "Every city you keep alight lands here.",
      row: (r) => r.k === "crank" ? ["Crank the city", `${r.n} %`, r.n, "#1fae64"] : r.k === "line" ? ["To the doorbell", `${r.n}`, 1300 / r.n, "#3f8fe8"] : ["Build a motor", "✓", 100, "#e2473f"],
      debug: { spin: () => spin(0, true), add, vol: () => vol, auto: (s) => {
        S.auto = s;
      } }
    };
  }
});
export {
  crank_lab_default as default
};
