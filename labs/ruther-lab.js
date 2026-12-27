// app/labs/ruther-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, damp as damp2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";
import { makeDisplay, makeCity } from "../core/circuit.js";
import { makeGraph } from "../core/graph.js";
import { label } from "../core/rice.js";

// app/core/ruther.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, INK } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { FBM } from "../core/blaze.js";
import { makeGlow } from "../core/solar.js";
import { makeFilm } from "../core/filmkit.js";
import { R, RN, ORDER } from "./ruther-physics.js";
var steel = () => new T.MeshStandardMaterial({ color: "#dfe5ea", metalness: 1, roughness: 0.2 });
var dark = () => paint("#2b333c", { roughness: 0.35, clearcoat: 0.6 });
var M4 = new T.Matrix4();
var M0 = new T.Matrix4().makeScale(0, 0, 0);
var Q0 = new T.Quaternion();
var QA = new T.Quaternion();
var P3 = V();
var S3 = V();
var AX = V();
var C = new T.Color();
var spots = (n, r, hex, seg = 10) => {
  const im = new T.InstancedMesh(new T.CircleGeometry(r, seg), new T.MeshBasicMaterial({ color: hex, toneMapped: false, transparent: true, depthWrite: false }), n);
  im.castShadow = false;
  im.frustumCulled = false;
  im.userData.fit = false;
  for (let i = 0; i < n; i++) im.setMatrixAt(i, M0);
  return im;
};
var FULL = 16;
var PER = 64;
function makeField(y = 3.2) {
  const K = 1.12, g = new T.Group(), s = new T.Group(), f = new T.Group();
  mesh(box(8.8, 5.7, 0.22, 0.2), dark(), 0, y - 0.05, -0.34, s);
  for (const x of [-1, 1]) mesh(box(0.5, 0.4, 1.7, 0.06), paint("#8a5a34"), x * 3.4, 0.2, -0.2, s);
  g.add(fuse(s, { roughness: 0.4, clearcoat: 0.6 }));
  f.position.set(0.55, y, 0);
  f.scale.setScalar(K);
  g.add(f);
  const pl = mesh(new T.CircleGeometry(R, 80), new T.MeshBasicMaterial({ color: "#0d1524", toneMapped: false }), 0, 0, -0.18, f);
  pl.castShadow = false;
  const rm = new T.MeshStandardMaterial({ color: "#7fe3b0", emissive: "#2fe08a", emissiveIntensity: 0.35, roughness: 0.5 });
  mesh(new T.TorusGeometry(R + 0.06, 0.075, 12, 110), rm, 0, 0, -0.05, f);
  const src = new T.Group(), ss = new T.Group();
  mesh(box(0.95, 0.72, 0.7, 0.09), paint("#59636e", { roughness: 0.45, metalness: 0.5 }), -0.55, 0, 0.1, ss);
  mesh(new T.CylinderGeometry(0.11, 0.11, 0.3, 22).rotateZ(Math.PI / 2), steel(), 0, 0, 0.1, ss);
  mesh(new T.CircleGeometry(0.24, 26), paint("#ffd23f"), -0.55, 0, 0.462, ss);
  src.add(fuse(ss, { roughness: 0.4, clearcoat: 0.5 }));
  const tri = mesh(new T.PlaneGeometry(0.44, 0.44), new T.MeshBasicMaterial({ transparent: true, map: print(96, 96, (q) => {
    q.fillStyle = INK;
    for (let i = 0; i < 3; i++) {
      q.beginPath();
      q.moveTo(48, 48);
      q.arc(48, 48, 40, i * 2.094 + 0.52, i * 2.094 + 1.57);
      q.fill();
    }
    q.fillStyle = "#ffd23f";
    q.beginPath();
    q.arc(48, 48, 12, 0, 7);
    q.fill();
    q.fillStyle = INK;
    q.beginPath();
    q.arc(48, 48, 7, 0, 7);
    q.fill();
  }) }), -0.55, 0, 0.47, src);
  tri.castShadow = false;
  src.userData = { mouth: 0.4, hit: [1.5, 1.4] };
  const rail = mesh(box(0.08, 4.3, 0.08, 0.02), steel(), -R - 0.62, 0, -0.1, f);
  void rail;
  const foil = mesh(box(0.035, 3.3, 0.8, 0.01), new T.MeshStandardMaterial({ color: "#ffcf4a", metalness: 1, roughness: 0.22, emissive: "#a06a00", emissiveIntensity: 0.25 }), 0, 0, 0.05, f), fr = mesh(new T.TorusGeometry(1, 0.04, 8, 4).rotateZ(Math.PI / 4).scale(0.03, 2.4, 1), steel(), 0, 0, 0.05, f);
  fr.visible = false;
  const cov = new T.Group(), cm = new T.MeshPhysicalMaterial({ color: "#35507e", roughness: 0.3, clearcoat: 1, transparent: true });
  mesh(new T.CylinderGeometry(1.36, 1.36, 0.1, 70).rotateX(Math.PI / 2), cm, 0, 0, 0.22, cov).castShadow = false;
  const qm = mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: print(256, 256, (q) => write(q, "?", 128, 140, 210, "rgba(255,255,255,.22)", 240, 800)) }), 0, 0, 0.28, cov);
  qm.castShadow = false;
  f.add(cov);
  const nuc = new T.Group(), nn = 34, nb = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.8 }), nn);
  for (let i = 0; i < nn; i++) {
    const a = i * 2.39996, z = 1 - 2 * (i + 0.5) / nn, r = Math.sqrt(1 - z * z);
    nb.setMatrixAt(i, M4.compose(P3.set(Math.cos(a) * r * RN * 0.72, Math.sin(a) * r * RN * 0.72, z * RN * 0.72), Q0, S3.setScalar(RN * 0.3)));
    nb.setColorAt(i, C.set(i % 5 < 2 ? "#ff4a3a" : "#c9d6e6"));
  }
  nb.userData.fit = false;
  nuc.add(nb);
  const ng = makeGlow(1.6, "#ffb03a");
  ng.position.z = 0.1;
  nuc.add(ng);
  nuc.position.z = 0.05;
  f.add(nuc);
  const dots = spots(FULL * PER, 0.036, "#ffd86a"), heads = spots(40, 0.055, "#fff2b0", 14), marks = spots(FULL, 0.11, "#9dffcf", 18);
  dots.position.z = 0.06;
  heads.position.z = 0.1;
  marks.position.z = 0.12;
  heads.renderOrder = 3;
  f.add(dots, heads, marks);
  const TR = [];
  let shown = 0, fl = 0;
  const star = new T.Group(), sh = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? 0.13 : 0.3;
    sh[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  sh.closePath();
  mesh(new T.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), new T.MeshStandardMaterial({ color: "#ff5a8a", emissive: "#ff2a6a", emissiveIntensity: 0.5, roughness: 0.3 }), 0, 0, 0, star);
  star.userData = { mouth: 0.4, hit: [1, 1] };
  const drawT = (k, T_, u, hide) => {
    const n = T_.length, m = Math.min(PER, n);
    for (let j = 0; j < PER; j++) {
      const q = T_[Math.floor(j / (PER - 1) * (n - 1))], on = j < m && j / (PER - 1) <= u && !(hide > 0.5 && Math.hypot(q[0], q[1]) < 1.36);
      dots.setMatrixAt(k * PER + j, on ? M4.makeTranslation(q[0], q[1], 0) : M0);
    }
    dots.instanceMatrix.needsUpdate = true;
  };
  return {
    g,
    f,
    K,
    y,
    src,
    star,
    foil,
    nuc,
    at: (x, v) => [f.position.x + x * K, y + v * K],
    from: (X, Y) => [(X - f.position.x) / K, (Y - y) / K],
    tracks: TR,
    hide: 1,
    clear() {
      TR.length = 0;
      shown = 0;
      for (let i = 0; i < FULL * PER; i++) dots.setMatrixAt(i, M0);
      dots.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < FULL; i++) marks.setMatrixAt(i, M0);
      marks.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < 40; i++) heads.setMatrixAt(i, M0);
      heads.instanceMatrix.needsUpdate = true;
    },
    fire(p) {
      if (TR.length >= FULL) TR.shift();
      TR.push({ p, u: 0, hit: false });
      shown = -1;
    },
    flash() {
      fl = 1;
    },
    mode(k) {
      foil.visible = k === "foil";
      cov.visible = nuc.visible = star.visible = k === "box";
    },
    // the many particles of the first step: list of [y, angle, u]
    beam(L) {
      for (let i = 0; i < 40; i++) {
        const b = L[i];
        if (!b) {
          heads.setMatrixAt(i, M0);
          continue;
        }
        const [y0, a, u] = b, x0 = -Math.sqrt(R * R - y0 * y0), d = -x0;
        let x, v;
        const w = u * (d + 2.35);
        if (w < d) {
          x = x0 + w;
          v = y0;
        } else {
          x = Math.cos(a) * (w - d);
          v = y0 + Math.sin(a) * (w - d);
        }
        heads.setMatrixAt(i, Math.hypot(x, v) > R ? M0 : M4.makeTranslation(x, v, 0));
      }
      heads.instanceMatrix.needsUpdate = true;
    },
    tick(dt, open) {
      this.hide += ((open ? 0 : 1) - this.hide) * damp(4, dt);
      cm.opacity = this.hide;
      qm.material.opacity = this.hide;
      cov.visible = foil.visible ? false : this.hide > 0.02;
      fl = Math.max(0, fl - dt * 1.6);
      rm.emissiveIntensity = 0.35 + fl * 2.4;
      let hit = null;
      TR.forEach((q, i) => {
        const w = q.u;
        if (q.u < 1) {
          q.u = Math.min(1, q.u + dt * (calm ? 3 : 0.95));
          const e = q.p[Math.floor(q.u * (q.p.length - 1))];
          if (!foil.visible) heads.setMatrixAt(i, this.hide > 0.5 && Math.hypot(e[0], e[1]) < 1.36 ? M0 : M4.makeTranslation(e[0], e[1], 0));
          if (q.u >= 1) {
            heads.setMatrixAt(i, M0);
            hit = e;
            fl = 1;
          }
          heads.instanceMatrix.needsUpdate = true;
        }
        if (w < 1 || shown === -1 || Math.abs(this.hide - (this.was ?? -1)) > 0.01) {
          drawT(i, q.p, q.u, this.hide);
          const e = q.p.at(-1), l = Math.hypot(e[0], e[1]) / (R + 0.02);
          marks.setMatrixAt(i, q.u >= 1 ? M4.makeTranslation(e[0] / l, e[1] / l, 0) : M0);
          marks.instanceMatrix.needsUpdate = true;
        }
      });
      if (Math.abs(this.hide - (this.was ?? -1)) > 0.01) this.was = this.hide;
      if (shown === -1) shown = 0;
      return hit;
    }
  };
}
var FACE = [[0, 1, 0, -Math.PI / 2], [0, 1, 0, Math.PI / 2], [1, 0, 0, Math.PI / 2], [1, 0, 0, -Math.PI / 2], [0, 1, 0, 0], [0, 1, 0, Math.PI]].map(([x, y, z, a]) => new T.Quaternion().setFromAxisAngle(V(x, y, z), a));
function makeDice() {
  const g = new T.Group(), s = new T.Group();
  mesh(box(5.3, 5.3, 0.22, 0.12), paint("#1f6a4c", { roughness: 0.85 }), 0, 0, -0.32, s);
  for (const [w, h, x, y] of [[5.7, 0.24, 0, 2.72], [5.7, 0.24, 0, -2.72], [0.24, 5.5, 2.74, 0], [0.24, 5.5, -2.74, 0]]) mesh(box(w, h, 0.62, 0.07), paint("#8a5a34", { roughness: 0.5 }), x, y, -0.12, s);
  g.add(fuse(s, { roughness: 0.7, clearcoat: 0.2 }));
  const geo = box(0.4, 0.4, 0.4, 0.07), uv = geo.attributes.uv, gr = geo.groups;
  {
    const PIP = [[[0.5, 0.5]], [[0.27, 0.27], [0.73, 0.73]], [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]], [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]], [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]], [[0.28, 0.22], [0.28, 0.5], [0.28, 0.78], [0.72, 0.22], [0.72, 0.5], [0.72, 0.78]]], tex = print(384, 256, (q) => {
      q.fillStyle = "#fff";
      q.fillRect(0, 0, 384, 256);
      PIP.forEach((L, i) => {
        const X = i % 3 * 128, Y = Math.floor(i / 3) * 128;
        q.fillStyle = i === 5 ? "#e2333f" : "#22303c";
        for (const [a, b] of L) {
          q.beginPath();
          q.arc(X + a * 128, Y + b * 128, 14, 0, 7);
          q.fill();
        }
      });
    });
    const n = uv.count, per = n / 6;
    for (let i = 0; i < n; i++) {
      const f = gr.length === 6 ? gr.findIndex((k) => i >= k.start && i < k.start + k.count) : Math.floor(i / per);
      uv.setXY(i, (f % 3 + clamp(uv.getX(i), 0.02, 0.98)) / 3, 1 - (Math.floor(f / 3) + 1 - clamp(uv.getY(i), 0.02, 0.98)) / 2);
    }
    geo.clearGroups();
    var im = new T.InstancedMesh(geo, new T.MeshPhysicalMaterial({ map: tex, roughness: 0.3, clearcoat: 0.7 }), 100);
  }
  im.castShadow = true;
  im.frustumCulled = false;
  const D = [...Array(100)].map((_, i) => ({ x: (i % 10 - 4.5) * 0.5, y: (4.5 - Math.floor(i / 10)) * 0.5, v: 1, alive: true, go: 0, q0: new T.Quaternion(), ax: V(1, 0, 0), t: 9, out: 0 }));
  for (let i = 0; i < 100; i++) im.setColorAt(i, C.set("#ffffff"));
  g.add(im);
  g.rotation.x = -0.42;
  let T_ = 9;
  const W_ = C.clone().set("#ffffff"), Y_ = new T.Color("#ffd23f");
  return {
    g,
    D,
    reset() {
      for (const d of D) Object.assign(d, { alive: true, out: 0, v: 1 + Math.floor(Math.random() * 5) });
      T_ = 9;
    },
    count: () => D.filter((d) => d.alive).length,
    roll() {
      T_ = 0;
      for (const d of D) {
        if (!d.alive) continue;
        d.q0.copy(FACE[d.v - 1]);
        d.v = 1 + Math.floor(Math.random() * 6);
        d.go = Math.random() * 0.22 + (d.x + 2.5) * 0.05;
        d.ax.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
        d.t = 0.55 + Math.random() * 0.25;
      }
      let k = 0;
      for (const d of D) if (d.alive && d.v === 6) k++;
      return k;
    },
    busy: () => T_ < 2.3,
    tick(dt, spark) {
      const was = T_;
      T_ += dt * (calm ? 2 : 1);
      let landed = false;
      D.forEach((d, i) => {
        const u = clamp((T_ - d.go) / d.t, 0, 1), z = Math.sin(u * Math.PI) * 1.1, six = d.alive && d.v === 6 && T_ < 5;
        QA.copy(FACE[d.v - 1]);
        if (u < 1) {
          const e = 1 - ease(u);
          QA.premultiply(new T.Quaternion().setFromAxisAngle(d.ax, e * 14));
        }
        let sc = 1, zz = z, yy = 0;
        if (six && T_ > 1.35) {
          const k = clamp((T_ - 1.35) / 0.7, 0, 1);
          zz = k * 1.6;
          yy = k * k * 1.2;
          sc = 1 - ease(clamp((k - 0.35) / 0.65, 0, 1));
          if (was < 1.7 && T_ >= 1.7) spark?.(d.x, d.y + yy, zz);
          if (T_ > 2.1) {
            d.alive = false;
            landed = true;
          }
        }
        im.setMatrixAt(i, d.alive ? M4.compose(P3.set(d.x, d.y + yy, zz), QA, S3.setScalar(Math.max(1e-3, sc))) : M0);
        im.setColorAt(i, C.copy(W_).lerp(Y_, six && u >= 1 ? clamp((T_ - 0.95) * 4, 0, 1) : 0));
      });
      if (T_ < 5 || was < 0) {
        im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true;
      }
      return landed;
    },
    dirty() {
      T_ = 4.8;
    }
  };
}
function makeFind(k) {
  const g = new T.Group();
  if (k === "jar") {
    mesh(turned([[0, 0], [0.42, 0, 0.1], [0.78, 0.8, 0.4], [0.72, 1.55, 0.35], [0.4, 1.95, 0.12], [0.46, 2.15, 0.05], [0.36, 2.15], [0.3, 1.95], [0, 1.6]], 52), paint("#b9683a", { roughness: 0.85 }), 0, 0, 0, g);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * 6.283;
      for (let j = 0; j < 3; j++) mesh(new T.SphereGeometry(0.075, 12, 8), paint("#a4562c", { roughness: 0.9 }), Math.cos(a) * (0.78 - j * 0.03) + (j - 1) * 0.09 * -Math.sin(a), 1.42 - j * 0.11, Math.sin(a) * (0.78 - j * 0.03) + (j - 1) * 0.09 * Math.cos(a), g);
    }
  }
  if (k === "tusk") {
    const c = new T.CatmullRomCurve3([V(-1, 0.2, 0), V(-0.4, 0.28, 0.2), V(0.35, 0.55, 0.2), V(0.9, 1.15, 0), V(0.95, 1.8, -0.1)]), t = new T.TubeGeometry(c, 60, 0.24, 18), p = t.attributes.position;
    for (let i = 0; i <= 60; i++) {
      const o = c.getPoint(i / 60), f2 = 1 - 0.86 * (i / 60) ** 1.6;
      for (let j = 0; j <= 18; j++) {
        const n = i * 19 + j;
        p.setXYZ(n, o.x + (p.getX(n) - o.x) * f2, o.y + (p.getY(n) - o.y) * f2, o.z + (p.getZ(n) - o.z) * f2);
      }
    }
    t.computeVertexNormals();
    mesh(t, paint("#ead9b4", { roughness: 0.45, clearcoat: 0.5 }), 0, 0.1, 0, g);
    mesh(new T.SphereGeometry(0.24, 18, 12).scale(0.4, 1, 1), paint("#c8b084"), -1, 0.3, 0, g);
  }
  if (k === "linen") {
    mesh(new T.CylinderGeometry(0.52, 0.52, 1.5, 44).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ roughness: 0.95, map: print(256, 256, (q, w, h) => {
      q.fillStyle = "#e6d8b6";
      q.fillRect(0, 0, w, h);
      for (let i = 0; i < 64; i++) {
        q.fillStyle = i % 2 ? "rgba(120,95,55,.16)" : "rgba(255,255,255,.18)";
        q.fillRect(0, i * 4, w, 2);
        q.fillRect(i * 4, 0, 2, h);
      }
    }) }), 0, 0.55, 0, g);
    for (const x of [-0.76, 0.76]) for (let i = 0; i < 4; i++) mesh(new T.TorusGeometry(0.1 + i * 0.11, 0.022, 6, 34).rotateY(Math.PI / 2), paint("#bda676", { roughness: 1 }), x, 0.55, 0, g);
    mesh(box(1.45, 0.05, 0.9, 0.02), paint("#e6d8b6", { roughness: 1 }), 0, 0.05, 0.55, g);
  }
  if (k === "coal") for (let i = 0; i < 9; i++) {
    const o = mesh(new T.IcosahedronGeometry(0.34, 0).scale(1, 0.75, 0.85), new T.MeshStandardMaterial({ color: "#1d1b1c", roughness: 0.55, flatShading: true }), [-0.6, 0, 0.6, -0.3, 0.3, 0.05, -0.7, 0.75, 0][i], [0.24, 0.24, 0.24, 0.62, 0.62, 0.95, 0.22, 0.22, 0.24][i], [0, 0.1, 0, 0, 0.05, 0, 0.5, 0.45, 0.6][i], g);
    o.rotation.set(i, i * 2, i * 3);
  }
  const f = g;
  f.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  return f;
}
function makeReactor() {
  const g = new T.Group(), s = new T.Group();
  mesh(box(4.5, 0.4, 2, 0.1), dark(), 0, 0.2, 0, s);
  for (const x of [-1, 1]) {
    mesh(box(0.16, 3.5, 0.16, 0.04), steel(), x * 2.08, 2, -0.85, s);
    mesh(box(0.1, 5.5, 0.1, 0.03), steel(), x * 2.35, 2.95, -0.3, s);
  }
  g.add(fuse(s, { roughness: 0.3, metalness: 0.4, clearcoat: 0.6 }));
  const U = { t: { value: 0 }, p: { value: 0.6 }, rod: { value: 0.5 } };
  const w = mesh(new T.PlaneGeometry(4.16, 3.2), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;uniform float t,p,rod;${FBM}
void main(){vec2 q=vec2(u.x*4.16-2.08,u.y*3.2);float e=max(abs(q.x)-1.45,abs(q.y-1.05)-.72),g=exp(-max(0.,e)*2.1),n=fb(q*2.2+vec2(0.,-t*.5));vec3 c=mix(vec3(.02,.09,.20),vec3(.04,.18,.34),u.y);float k=p*p*1.15+.04;c+=vec3(.05,.42,1.)*g*k*(.75+.6*n);c+=vec3(.35,.75,1.)*pow(g,3.)*k*.35;float ca=pow(1.-abs(sin(q.x*3.+n*5.+t*.6)),6.)*smoothstep(.55,1.,u.y);c+=vec3(.2,.5,.7)*ca*.22;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }), 0, 2, -0.8, g);
  w.castShadow = false;
  const fr = new T.Group(), hot = new T.MeshStandardMaterial({ color: "#9fb4c4", metalness: 0.7, roughness: 0.3, emissive: "#3aa0ff", emissiveIntensity: 0.3 });
  const FX = [-1.3, -0.78, -0.26, 0.26, 0.78, 1.3];
  for (const x of FX) mesh(new T.CylinderGeometry(0.11, 0.11, 1.5, 18), hot, x, 1.45, -0.35, fr);
  mesh(box(3.3, 0.12, 0.5, 0.03), steel(), 0, 0.64, -0.35, fr);
  g.add(fr);
  const rods = new T.Group(), rs = new T.Group(), RX = [-1.04, -0.52, 0, 0.52, 1.04];
  for (const x of RX) mesh(new T.CylinderGeometry(0.095, 0.095, 2.5, 18), paint("#15191e", { clearcoat: 1, roughness: 0.25 }), x, 0, -0.3, rs);
  mesh(box(4.7, 0.2, 0.4, 0.05), steel(), 0, 1.3, -0.3, rs);
  rods.add(fuse(rs, { roughness: 0.3, clearcoat: 0.8 }));
  mesh(box(1.5, 0.3, 0.5, 0.1), paint("#ffd23f", { clearcoat: 1 }), 0, 1.55, -0.1, rods);
  g.add(rods);
  const gl = mesh(box(4.3, 3.3, 1.75, 0.06), new T.MeshPhysicalMaterial({ color: "#dff2ff", transparent: true, opacity: 0.13, roughness: 0.03, clearcoat: 1, depthWrite: false }), 0, 2.03, 0, g);
  gl.castShadow = false;
  gl.renderOrder = 6;
  const N = 90, ne = spots(N, 0.055, "#fff7c2", 12), L = [...Array(N)].map(() => ({ x: 0, y: 1.4, a: 0, l: 0 }));
  ne.position.z = 0.1;
  ne.renderOrder = 5;
  g.add(ne);
  const top = makeGlow(5.5, "#2f8cff");
  top.position.set(0, 1.6, 0.3);
  g.add(top);
  return { g, rodY: (h) => 1.95 + h * 1.45, tick(dt, t, P, h) {
    U.t.value = calm ? t * 0.3 : t;
    U.p.value += (clamp(P / 100, 0, 1.4) - U.p.value) * damp(6, dt);
    U.rod.value = h;
    rods.position.y = this.rodY(h);
    hot.emissiveIntensity = 0.15 + U.p.value * 1.1;
    top.material.opacity = U.p.value * 0.42;
    const n = Math.round(clamp(P / 110, 0, 1) * N);
    L.forEach((q, i) => {
      q.l -= dt;
      if (q.l <= 0) {
        if (i < n) {
          q.x = FX[Math.floor(Math.random() * 6)];
          q.y = 0.8 + Math.random() * 1.3;
          q.a = Math.random() * 6.283;
          q.l = 0.35 + Math.random() * 0.7;
        } else q.l = 0;
      } else {
        q.x += Math.cos(q.a) * 1.7 * dt;
        q.y += Math.sin(q.a) * 1.7 * dt;
        const tip = rods.position.y - 1.25;
        if (Math.abs(q.x) > 1.98 || q.y < 0.5 || q.y > 3.5) q.l = 0;
        if (q.y > tip && RX.some((r) => Math.abs(q.x - r) < 0.1)) q.l = 0;
      }
      ne.setMatrixAt(i, q.l > 0 ? M4.makeTranslation(q.x, q.y, 0) : M0);
    });
    ne.instanceMatrix.needsUpdate = true;
  } };
}
function makeChart(W = 4.6, H = 3.3) {
  const g = new T.Group(), U = { t: { value: 0 }, o: { value: ORDER.map((q) => new T.Vector2(q[0], q[1])) } };
  mesh(box(W + 0.24, H + 0.24, 0.16, 0.08), dark(), 0, 0, -0.09, g);
  const m = mesh(new T.PlaneGeometry(W, H), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;uniform float t;uniform vec2 o[${ORDER.length}];
float w(float s){float v=o[0].y;for(int i=1;i<${ORDER.length};i++){if(s>=o[i].x)v=mix(o[i-1].y,o[i].y,min(1.,(s-o[i].x)/3.));}return v;}
void main(){float s=t+(u.x-.4)*14.,p=u.y*130.,d=abs(p-w(max(0.,s)));vec3 c=vec3(.035,.055,.09);vec2 q=vec2(fract(s*.5),fract(p/20.));c+=vec3(.05,.07,.10)*(step(q.x,.02)+step(q.y,.03));float b=smoothstep(8.6,7.6,d);c=mix(c,vec3(.08,.50,.30),b*(u.x<.4?.55:.95));c=mix(c,vec3(.25,.95,.55),smoothstep(1.1,.5,abs(d-8.)));if(p>115.)c=mix(c,vec3(.55,.08,.08),.75);c=mix(c,vec3(1.),smoothstep(.004,.001,abs(u.x-.4))*.55);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }), 0, 0, 0, g);
  m.castShadow = false;
  const N = 90, d = spots(N, 0.035, "#ffffff"), h = [];
  d.position.z = 0.02;
  g.add(d);
  const dot = mesh(new T.SphereGeometry(0.12, 22, 16), new T.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false }), 0, 0, 0.06, g);
  dot.castShadow = false;
  const X = (s) => (s / 14 + 0.4 - 0.5) * W, Y = (p) => (clamp(p, 0, 130) / 130 - 0.5) * H;
  return { g, reset() {
    h.length = 0;
  }, dot, tick(t, P, on, good) {
    U.t.value = t;
    dot.position.set(X(0), Y(P), 0.06);
    dot.material.color.set(good ? "#5dffa0" : "#ffd23f");
    if (on && (!h.length || t - h.at(-1)[0] > 0.07)) {
      h.push([t, P]);
      if (h.length > N) h.shift();
    }
    for (let i = 0; i < N; i++) {
      const q = h[i], x = q ? X(q[0] - t) : -9;
      d.setMatrixAt(i, q && x > -W / 2 ? M4.makeTranslation(x, Y(q[1]), 0) : M0);
    }
    d.instanceMatrix.needsUpdate = true;
  } };
}
function makeSwarm(n = 512) {
  const g = new T.Group(), im = spots(n, 0.05, "#fff2a8", 10), D = [...Array(n)].map((_, i) => {
    const a = i * 2.39996, r = Math.sqrt(i / n);
    return [Math.cos(a) * r, Math.sin(a) * r, Math.random() * 6.28];
  });
  g.add(im);
  return { g, tick(t, k) {
    for (let i = 0; i < n; i++) {
      const d = D[i], q = i < k ? 1 : 0;
      im.setMatrixAt(i, q ? M4.compose(P3.set(d[0] * 2.4 + Math.sin(t * 6 + d[2]) * 0.05, d[1] * 1.9 + Math.cos(t * 7 + d[2]) * 0.05, 0), Q0, S3.setScalar(k < 40 ? 2 : k < 200 ? 1.4 : 1)) : M0);
    }
    im.instanceMatrix.needsUpdate = true;
  } };
}
var createRutherFilm = makeFilm([0.07, 0.09, 0.2], (d) => {
  const { put, say, step, u, t, tall, mix: mix2, seed, clamp: clamp3 } = d, K = tall ? 0.72 : 1;
  if (step === 0) {
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * 6.283;
      put(Math.cos(a) * 1.75 * K, 0.1 + Math.sin(a) * 1.75, -0.2, 0.035, "#6f86b8", "Edge of the atom");
    }
    put(0, 0.1, 0, 0.13, "#ff5a3a", "Nucleus");
    for (let i = 0; i < 7; i++) {
      const y = 0.1 + (i - 3) * 0.42, w = (t * 0.28 + i * 0.13) % 1 * 6 - 3;
      let x = w, v = y;
      if (i === 3) {
        x = w < -0.35 ? w : -0.7 - w;
        v = 0.1 + (w < -0.35 ? 0 : 0.1);
      } else if (w > 0) v = y + Math.sign(i - 3) * w * 0.9 / Math.abs(i - 3) ** 2.2;
      put(x * K, v, 0.1, 0.075, "#ffd23f", "Alpha particle");
    }
    say(0, "Almost everything is empty", 0, 2.05);
    say(1, "Only the tiny middle throws them back", 0, -1.95);
  }
  if (step === 1) {
    const n = Math.floor(clamp3(u / 1.8, 0, 4));
    for (let i = 0; i < 64; i++) {
      const x = (i % 8 - 3.5) * 0.42, y = (3.5 - Math.floor(i / 8)) * 0.36 + 0.1, life = -Math.log(1 - seed(i + 3) * 0.999) / 0.693;
      const gone = life < u / 1.8;
      put(x * K, y, 0, gone ? 0.07 : 0.13, gone ? "#5a6478" : "#5fd0ff", gone ? "Already changed" : "Not yet");
    }
    say(0, ["all", "half", "a quarter", "an eighth", "a sixteenth"][n], 0, 1.95);
    say(1, "Nobody knows which one is next", 0, -1.75);
  }
  if (step === 2) {
    const k = Math.min(4, Math.floor(u % 7 / 1.3)), f = u % 7 / 1.3 % 1;
    for (let L = 0; L <= k; L++) for (let i = 0; i < 2 ** L; i++) {
      const x = -2.6 + L * 1.3, y = 0.1 + (i + 0.5 - 2 ** (L - 1)) * 3.2 / 2 ** L * (L ? 1 : 0);
      put(x * K, L ? y : 0.1, 0, L < k || f > 0.4 ? 0.16 : 0.2, L < k || f > 0.4 ? "#ff7a4a" : "#7fd06a", "Uranium nucleus");
      if (L === k && k < 4) for (const s of [-1, 1]) put(mix2(x, x + 1.3, f) * K, mix2(L ? y : 0.1, 0.1 + (i * 2 + (s + 1) / 2 + 0.5 - 2 ** L) * 3.2 / 2 ** (L + 1), f), 0.1, 0.06, "#fff2a8", "Neutron");
    }
    say(0, "1, 2, 4, 8, 16 …", 0, 2);
  }
  if (step === 3) {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 12; j++) put((i - 1) * 1.5 * K, 1.3 - j * 0.2, 0, 0.11, "#2a3038", "Control rod");
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) put((i - 1.5) * 1.5 * K, 0.9 - j * 0.8, 0, 0.17, "#7fd06a", "Uranium nucleus");
    for (let i = 0; i < 12; i++) {
      const a = (t * 0.5 + i / 12) % 1, c = i % 4, x = (c - 1.5) * 1.5, eat = i % 3 !== 0, s = i % 2 ? 1 : -1;
      const X = x + s * a * (eat ? 0.75 : 1.5);
      if (eat && a > 0.8) continue;
      put(X * K, 0.9 - i % 3 * 0.8 + a * 0.15, 0.15, 0.06, eat ? "#ffb04a" : "#fff2a8", eat ? "Will be swallowed" : "Splits the next one");
    }
    say(0, "The rods swallow the spare neutrons", 0, 1.95);
    say(1, "Exactly one goes on: steady power", 0, -1.7);
  }
}, { zoom: 1.3 });

// app/labs/ruther-lab.js
import { R as R2, track, nucleus, BACK, left, FINDS, part, C14, start, react, wanted, calmH, GOAL } from "./ruther-physics.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>An atom is almost empty. Its tiny nucleus throws particles back, some nuclei change by pure chance, and some can be split.</p></div>
<div><h3>How the rounds work</h3><p><b>The hidden nucleus:</b> gold nuclei hide behind a cover. Send alpha particles past them, read the tracks and put the star where the nucleus must be. Few particles is the art.</p><p><b>A hundred dice:</b> every six is an atom that changes. Then use the curve to find out how old three things are.</p><p><b>Calm power station:</b> give the town exactly as much as it wants, with control rods. Gentle hands win.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Aim at the middle first.</b> If the particle comes straight back, you know the height.</li><li><b>Throw the dice twice.</b> Each die surprises you, the curve hardly does.</li><li><b>Pull the rods out a little too far and wait.</b> The power keeps climbing.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why did hardly anyone expect particles to come back?</li><li>Can you say of one atom when it will change?</li><li>Why do the rods fall in by themselves in an emergency?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>The dice are the real experiment: 100 dice, a box, a table on the board. Hidden shapes work with marbles and a board on top. Radioactive sources belong only in the hands of trained teachers.</p></div>
<div><h3>Where it fits</h3><p>High school: nuclei, decay and fission (NGSS HS-PS1-8). AP Physics 2, unit 15: atoms, half-life, nuclear reactions. In Georgia: grades 9 and 12, structure of the atom, radioactivity, power stations, and exam section 8.</p></div>
<div><h3>What is real and what is simplified</h3><p>The tracks are calculated with the real repulsion between a gold nucleus and alpha particles of 5 MeV. The round window is 190 millionths of a millionth of a millimetre wide. At this scale the whole atom would reach out 360 metres. About one in 8000 came back in 1909. Carbon-14 halves in 5730 years. Real daters also correct for how much there was in the air. The reactor follows the real equations with one group of delayed neutrons, faster than real. A real one changes its power much more slowly.</p></div>`;
var LEARNED = ["An atom is almost empty. Nearly all its mass sits in a tiny nucleus.", "Nobody can say when one atom changes, but half of many always need the same time.", "In a power station, exactly one neutron of each split may split the next nucleus."];
var ASK = [
  { q: "Most alpha particles fly straight through the gold foil. What does that show?", right: "Atoms are almost empty", wrong: ["Gold is soft", "The particles make holes"], why: "If the mass were spread out evenly, all would be slowed a little and none would come back." },
  { q: "Of 80 radioactive atoms, how many are left after three half-lives?", right: "10", wrong: ["0", "27"], why: "80, 40, 20, 10. Each half-life takes half of what is still there." },
  { q: "What do control rods do in a reactor?", right: "They swallow neutrons", wrong: ["They cool the water", "They make neutrons"], why: "Fewer neutrons means fewer splits. Pushed all the way in, they stop the chain." }
];
var f1 = (x) => (Math.round(x * 10) / 10).toString();
var TX = -2.35;
var TY = 3.25;
var GXP = 2.75;
var OK_ = 0.29;
var ruther_lab_default = kitLab({
  id: "ruther",
  title: "Rutherford’s surprise",
  blurb: "Find what nobody can see.",
  topic: "Nucleus, half-life, reactor",
  subject: "Physics",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createRutherFilm, at: [8, 17, 25], end: 35, captions: [[0, "Alpha particles fly through gold as if nothing were there. Only the few that come very close to a nucleus are thrown back."], [8, "Radioactive atoms change by pure chance. After one half-life, half of them are left, then a quarter, then an eighth."], [17, "A neutron splits a uranium nucleus. New neutrons fly out and split the next ones: a chain."], [25, "Control rods swallow the spare neutrons. If exactly one of each split goes on, the power stays the same."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 140, puffs: 20, drops: 10 }), W = V2(), L0 = V2(), GF = new T2.Group(), GD = new T2.Group(), GA = new T2.Group(), GP = new T2.Group(), GS = new T2.Group();
    group.add(B);
    B.add(GF, GD, GA, GP, GS);
    const ghost = mesh2(box2(9.8, 5.7, 0.5), new T2.MeshBasicMaterial({ visible: false }), 0, 2.95, 0, B);
    ghost.castShadow = false;
    const fd = makeField(3.2), cnt = makeDisplay(2.6, 0.66, "#ffe08a", "#1c1606");
    GF.add(fd.g, cnt.g);
    cnt.g.position.set(-2.9, 5.45, 0.1);
    const src = H.add("src", fd.src, { kind: "aim", name: "Move me up or down", contact: false }), star = H.add("star", fd.star, { kind: "aim", name: "Put me on the nucleus", contact: false, quiet: true });
    src.off = V2();
    star.off = V2();
    const dc = makeDice(), gr = makeGraph({ w: 4.3, h: 3.9, x: [0, 14], y: [0, 100], nx: 7, ny: 5, xl: "throws", yl: "dice left" }), dd = makeDisplay(1.9, 0.6, "#9dffcf", "#0c2a1c");
    GD.add(dc.g);
    dc.g.position.set(TX, TY, 0);
    B.add(gr.g, dd.g);
    gr.g.position.set(GXP, 0.55, -0.2);
    dd.g.position.set(GXP + 0.9, 5.65, -0.2);
    const tt = new T2.Group();
    tt.userData = { mouth: 0.5, hit: [5, 5] };
    const tray = H.add("tray", tt, { kind: "tap", name: "Press: throw!", contact: false });
    const kg = new T2.Group();
    mesh2(new T2.ConeGeometry(0.24, 0.4, 24), paint2("#2f7be0", { clearcoat: 1 }), 0, 0.1, 0, kg);
    kg.userData = { mouth: 0.5, hit: [1.2, 1.4] };
    const mark = H.add("mark", kg, { kind: "aim", name: "Move me", contact: false });
    mark.off = V2();
    const guide = mesh2(box2(0.05, 1, 0.03, 0.01), new T2.MeshBasicMaterial({ color: "#2f7be0" }), 0, 0, 0, GA);
    guide.castShadow = false;
    const finds = Object.fromEntries(FINDS.map(([k]) => {
      const g = makeFind(k);
      GA.add(g);
      g.position.set(TX, 1.15, 0);
      g.scale.setScalar(1.55);
      return [k, g];
    }));
    mesh2(box2(4, 0.5, 2.2, 0.12), paint2("#f7f3ea", { roughness: 0.5 }), TX, 0.9, 0, GA);
    mesh2(box2(3.2, 0.66, 1.7, 0.08), paint2("#8a5a34", { roughness: 0.6 }), TX, 0.33, 0, GA);
    const fl = label(0.86, 760, 96), pd = makeDisplay(2.3, 0.66, "#ff9a8a", "#2a0c08");
    GA.add(fl, pd.g);
    fl.position.set(TX, 5.75, 0.3);
    pd.g.position.set(TX, 0.9, 1.13);
    const re = makeReactor(), ch = makeChart(), town = makeCity(8), pw = makeDisplay(1.9, 0.6, "#ffe08a", "#1c1606");
    GP.add(re.g, ch.g, town.g, pw.g);
    re.g.position.set(-2.45, 0, 0);
    ch.g.position.set(2.45, 3.55, -0.2);
    town.g.position.set(2.45, 0, 0.1);
    town.g.scale.set(1, 0.72, 1);
    pw.g.position.set(2.45, 5.72, -0.2);
    const hg = new T2.Group();
    hg.userData = { mouth: 0.4, hit: [2.4, 1.2] };
    const rod = H.add("rod", hg, { kind: "aim", name: "Pull me gently", contact: false });
    rod.off = V2();
    const sw = makeSwarm(), sd = makeDisplay(2.6, 0.8, "#fff2a8", "#1c1606");
    mesh2(box2(7.4, 5.2, 0.22, 0.2), paint2("#101826", { roughness: 0.4, clearcoat: 0.6 }), 0, 3.05, -0.3, GS);
    for (const x of [-1, 1]) mesh2(box2(0.5, 0.5, 1.6, 0.06), paint2("#8a5a34"), x * 2.8, 0.25, -0.2, GS);
    GS.add(sw.g, sd.g);
    sw.g.position.set(0, 3.05, 0);
    sd.g.position.set(0, 5.75, -0.1);
    let sc = 1, aim = 0, sx = 0, sy = -1.7, n = nucleus(), lvl = 0, shots = 0, tries = 0, open = false, off = 0, put = false, beams = [], sent = 0, throws = 0, P100 = [], picks = [], gs = 8e3, errs = [], pr = start(60), h = calmH(60), hT = h, clock = 0, good = 0, all = 0, scram = 0, falls = 0, top = 0, gen = 0;
    const wx = (v) => B.position.x + v * sc, mw = (a, b, z = 0.4) => B.localToWorld(W.set(a, b, z)), show = (k) => {
      S.k = k;
      GF.visible = k === "field";
      GD.visible = k === "dice";
      GA.visible = k === "date";
      gr.g.visible = k === "dice" || k === "date";
      dd.g.visible = k === "dice" || k === "date";
      GP.visible = k === "plant";
      GS.visible = k === "swarm";
    };
    const fire = () => {
      if (S.phase !== "hunt" || fd.tracks.some((q) => q.u < 1)) return;
      fd.fire(track(aim, n));
      shots++;
      put = false;
      c.sound.pop(760, 0.12, 1.4);
      c.refresh();
    }, up = (d) => () => {
      aim = clamp2(Math.round((aim + d) * 10) / 10, -1.9, 1.9);
      c.sound.pop(420 + aim * 80, 0.05, 1);
    }, step = (a, b) => () => {
      sx = clamp2(sx + a, -1.25, 1.25);
      sy = clamp2(sy + b, -1.25, 1.25);
      c.sound.pop(520, 0.04, 1);
    }, check = () => {
      off = Math.hypot(sx - n.x, sy - n.y);
      if (off < OK_) {
        open = true;
        c.go("found");
      } else {
        shots += 3;
        tries++;
        c.sound.pop(180, 0.16, 0.7);
        c.note("Not there. That costs three particles. Send another one and look again!", 4);
        put = false;
        c.refresh();
      }
    }, fresh = () => {
      n = nucleus();
      fd.clear();
      open = false;
      aim = 0;
      sx = 0;
      sy = -1.75;
      put = false;
    }, axes = (k) => {
      gr.clear();
      if (k === "dice") {
        gr.axes([0, 14], [0, 100], ["throws", "dice left"], 5);
        gr.path([...Array(57)].map((_, i) => [i / 4, left(i / 4)]), "#8f8878", 8, true);
      } else {
        gr.axes([0, 28], [0, 100], ["age, thousand years", "carbon-14 left, %"], 5);
        gr.path([...Array(57)].map((_, i) => [i / 2, part(i * 500)]), "#2f7be0", 9, false);
      }
    }, toss = () => {
      if (S.phase !== "throw" || dc.busy()) return;
      dc.roll();
      throws++;
      c.sound.hiss?.(0.1, 1500);
      S.hs = 0.8;
      c.refresh();
    }, move = (d) => () => {
      gs = clamp2(gs + d, 0, 27e3);
      c.sound.pop(500, 0.04, 1);
    }, turnR = (d) => () => {
      hT = clamp2(hT + d, 0, 1);
      c.sound.pop(340, 0.04, 1);
    };
    return {
      first: "foil",
      views: (m) => m === "clock" ? "clock" : m === "plant" ? "plant" : "foil",
      modes: { foil() {
        show("field");
        lvl = 0;
        shots = 0;
        tries = 0;
        fresh();
        fd.mode("foil");
        beams = [];
        sent = 0;
        c.go(c.runs.some((r) => r.k === "foil") ? "hunt0" : "b1");
      }, clock() {
        show("dice");
        dc.reset();
        dc.dirty();
        throws = 0;
        axes("dice");
        gr.add(0, 100);
        errs = [];
        picks = [FINDS[0], ...FINDS.slice(1).sort(() => Math.random() - 0.5).slice(0, 2)];
        lvl = 0;
        c.go("b2");
      }, plant() {
        show("swarm");
        gen = 0;
        pr = start(60);
        h = hT = calmH(60);
        clock = good = all = scram = falls = top = 0;
        ch.reset();
        c.go(c.runs.some((r) => r.k === "plant") ? "ready" : "b3");
      } },
      phases: {
        b1: { step: 1, hint: "We send 8000 heavy alpha particles through a very thin gold foil. What will they do?", buttons: [["All fly through", c.bet("a1", 0, "many")], ["All get stuck", c.bet("a1", 0, "many")], ["One comes back", c.bet("a1", 1, "many")]] },
        many: { step: 1, quiet: true, enter: () => {
          sent = 0;
          beams = [];
          S.back = 0;
        }, hint: () => sent < BACK ? "Almost all go straight through …" : "One came back! Rutherford could hardly believe it. What did it hit?" },
        hunt0: { step: 2, quiet: true, enter: () => {
          fd.mode("box");
          fresh();
        }, hint: "Now very close up. Somewhere behind the cover hides a gold nucleus." },
        hunt: { step: 2, items: ["src", "star"], enter: () => {
          fd.mode("box");
        }, next: () => shots ? null : { key: "src", to: { x: wx(fd.at(0, 0)[0]), z: 1, top: 3 * sc } }, hint: () => put ? `Nucleus ${lvl + 1} of 3. Put the star where it must be, then press Check.` : `Nucleus ${lvl + 1} of 3. Send particles at different heights. The tracks show who pushed them away.`, buttons: () => put ? [["←", step(-0.1, 0), "aid"], ["↑", step(0, 0.1), "aid"], ["↓", step(0, -0.1), "aid"], ["→", step(0.1, 0), "aid"], ["Check", check, true]] : [["Up", up(0.2), "aid"], ["Down", up(-0.2), "aid"], ["Send one!", fire, !shots], ...shots > lvl ? [["I know it", () => {
          put = true;
          if (sy < -1.4) {
            sx = 0;
            sy = 0;
          }
          c.refresh();
        }, true]] : []], stuck: "Press Send one." },
        found: { step: 3, quiet: true, items: ["src"], enter: () => {
          open = true;
          c.chord(true, 523 + lvl * 60);
          mw(...fd.at(n.x, n.y), 0.6);
          fx.spark(W.x, W.y, W.z, 80, 3.2, "#ffd34d");
        }, hint: "There it is! And the space around it is empty for another 360 metres." },
        b2: { step: 1, hint: "A hundred dice are a hundred atoms. Every six changes and is gone. After how many throws is half of them gone?", buttons: [["About 2", c.bet("a2", 0, "throw")], ["About 4", c.bet("a2", 1, "throw")], ["About 8", c.bet("a2", 0, "throw")]] },
        throw: { step: 1, items: ["tray"], next: () => ({ key: "tray", to: { x: wx(TX), z: 1, top: 4 * sc } }), hint: () => dc.busy() ? "They roll …" : `${dc.count()} are left after ${throws} throws.`, buttons: [["Throw!", toss, true]], stuck: "Press Throw." },
        half: { step: 2, quiet: true, hint: () => `Down to a quarter after ${throws} throws. Every half takes about 3.8 throws, big or small.` },
        b2b: { step: 2, hint: "Some dice are still there. Which of them goes next?", buttons: [["The oldest", c.bet("a3", 0, "nobody")], ["The one in the corner", c.bet("a3", 0, "nobody")], ["Nobody can know", c.bet("a3", 1, "nobody")]] },
        nobody: { step: 2, quiet: true, hint: "Nobody can know! One atom is pure chance. Many together make a clock." },
        date: { step: 3, items: ["mark"], enter: () => {
          show("date");
          if (lvl === 0) axes("date");
          gs = 8e3 + 4e3 * (Math.random() < 0.5 ? 1 : -1);
        }, next: () => ({ key: "mark", to: { x: mark.pos.x + 1.4, z: 1, top: 1.4 } }), hint: () => `Find ${lvl + 1} of 3: ${f1(part(picks[lvl][2]))} % of its carbon-14 is left. How old is it?`, buttons: [["Younger", move(-500), "aid"], ["Older", move(500), "aid"], ["That is it!", () => {
          errs.push(Math.abs(gs - picks[lvl][2]));
          c.go("told");
        }, true]], stuck: "Move the blue pointer." },
        told: { step: 3, quiet: true, enter: () => {
          const e = errs.at(-1);
          c.sound.pop(e < 700 ? 900 : 300, 0.16, 1.2);
          if (e < 700) {
            c.chord(true, 587);
            mw(TX, 3, 1);
            fx.spark(W.x, W.y, W.z, 60, 3, "#ffd34d");
          }
        }, hint: () => `It is ${picks[lvl][2]} years old. You said ${gs}.` },
        b3: { step: 1, enter: () => {
          show("swarm");
          gen = 0;
        }, hint: "One neutron splits a uranium nucleus, and two new neutrons split the next ones. How many are there after ten rounds?", buttons: [["20", c.bet("a4", 0, "chain")], ["100", c.bet("a4", 0, "chain")], ["More than 1000", c.bet("a4", 1, "chain")]] },
        chain: { step: 1, quiet: true, enter: () => {
          gen = 0;
        }, hint: () => gen < 10 ? "Doubling again and again …" : "1024! A power station must stop that. Control rods swallow the spare neutrons." },
        ready: { step: 2, enter: () => {
          show("plant");
          pr = start(60);
          h = hT = calmH(60);
          clock = good = all = scram = falls = top = 0;
          ch.reset();
        }, hint: "The green band shows what the town will need. Pull the rods out: more power. Push them in: less. Be gentle!", buttons: [["Start!", "run", true]], stuck: "Press Start." },
        run: { step: 3, items: ["rod"], next: () => null, hint: () => scram > 0 ? "Too much! The rods fall in by themselves." : pr.P > wanted(clock) + 8 ? "Too much power: rods down a little." : pr.P < wanted(clock) - 8 ? "Too little power: rods up a little." : "Just right. Hold it!", buttons: [["Rods down", turnR(-0.04), "aid"], ["Rods up", turnR(0.04), "aid"]], stuck: "Move the yellow handle a little." },
        done: { items: () => S.k === "field" ? ["src"] : S.k === "date" ? ["mark"] : S.k === "plant" ? ["rod"] : [] }
      },
      targets: () => [],
      onTap(i, at) {
        if (i.key === "src") fire();
        else if (i.key === "tray") toss();
        else if (i.key === "mark") move(gs < picks[lvl][2] ? 500 : -500)();
        else if (i.key === "rod") turnR(pr.P < wanted(clock) ? 0.04 : -0.04)();
      },
      onAim(i, p) {
        const X = (p.x - B.position.x) / sc, Y = (p.y - B.position.y) / sc;
        if (i.key === "src" && S.phase === "hunt") aim = clamp2(fd.from(X, Y)[1], -1.9, 1.9);
        if (i.key === "star" && S.phase === "hunt") {
          [sx, sy] = fd.from(X, Y).map((v) => clamp2(v, -1.75, 1.75));
          if (!put && shots) {
            put = true;
            c.refresh();
          }
        }
        if (i.key === "mark" && S.phase === "date") gs = clamp2(Math.round(gr.val(X - GXP, 2)[0] * 2) * 500, 0, 27e3);
        if (i.key === "rod" && S.phase === "run") hT = clamp2((Y - 3.5) / 1.45, 0, 1);
      },
      layout(n_) {
        sc = n_ ? 0.6 : 1;
        B.scale.setScalar(sc);
        B.position.set(n_ ? 0 : -1.2, 0, 0);
        for (const k in H.items) {
          const it = H.items[k];
          it.model.scale.setScalar(sc * (k === "src" ? fd.K : 1));
          it.hit.scale.setScalar(sc);
        }
        const O = {};
        for (const k in H.items) O[k] = [0, 0.3, 0];
        return { items: O, elephant: n_ ? [0.28, 2.4, 8.2, -0.45] : [1, 6.7, 0.1, -0.62], frame: { tall: n_ ? 6.1 : 6.6, wide: n_ ? 6.4 : 14.9, lift: n_ ? 2.45 : 3, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        let lk = L0.set(B.position.x, 3 * sc, 0.5), dim = 0.05, wow = 0;
        const at = (it, x, y, z) => {
          it.home.set(wx(x), y * sc, z * sc);
          it.pos.copy(it.home);
        };
        if (S.hs > 0) {
          S.hs -= f;
          if (S.hs <= 0) c.sound.hiss?.(0, 900);
        }
        if (S.k === "field") {
          dim = 0.28;
          const foil = p === "b1" || p === "many";
          cnt.g.visible = p !== "b1";
          if (p === "many") {
            const u = clamp2(S.t / 7.5, 0, 1);
            sent = Math.min(BACK, Math.round(BACK * u ** 1.6));
            for (let i = 0; i < 40; i++) {
              const b = beams[i];
              if (!b) {
                if (sent < BACK && S.t > i * 0.07) beams[i] = [(Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * (Math.random() < 0.12 ? 0.8 : 0.06), 0];
              } else {
                b[2] += f * 0.9;
                if (b[2] > 1.05) beams[i] = sent < BACK - 5 ? [(Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * (Math.random() < 0.12 ? 0.8 : 0.06), 0] : null;
              }
            }
            if (sent >= BACK && !S.back) {
              S.back = 0.01;
            }
            if (S.back) {
              S.back += f;
              const u2 = clamp2(S.back * 0.55, 0, 1);
              beams[39] = u2 < 1 ? [0.05, 2.72, u2] : null;
              if (S.back > 0.75 && S.back - f <= 0.75) {
                mw(...fd.at(0, 0.05), 0.6);
                fx.spark(W.x, W.y, W.z, 60, 3, "#ffd34d");
                c.sound.pop(1200, 0.3, 1.6);
              }
              if (u2 >= 1 && S.back - f < 1.82) {
                fd.flash();
                c.refresh();
              }
              wow = 1;
            }
            fd.beam(beams);
            if (S.back > 5.5) {
              S.back = 0;
              fd.clear();
              c.go("hunt0");
            }
            cnt.say(String(sent));
          } else cnt.say(String(shots));
          if (p === "hunt0" && S.t > 3) c.go("hunt");
          const hit = fd.tick(f, open);
          if (hit) {
            c.sound.pop(980, 0.16, 1.5);
            c.refresh();
          }
          if (!foil) fd.nuc.position.set(n.x, n.y, 0.05);
          const S0 = fd.at(-R2 - 0.3, foil ? 0 : aim), Z = fd.at(sx, sy);
          at(src, S0[0], S0[1], 0.05);
          at(star, Z[0], Z[1], 0.42);
          src.model.visible = true;
          if (foil) {
            src.g.visible = true;
            src.g.scale.setScalar(1);
            src.g.position.copy(src.pos);
          }
          if (p === "found" && S.t > 4.2) {
            if (lvl < 2) {
              lvl++;
              fresh();
              c.go("hunt");
            } else {
              c.addRun({ k: "foil", n: shots });
              c.win({ foil: 1, n: shots });
            }
          }
          lk = mw(...fd.at(0, 0));
        }
        if (S.k === "dice") {
          const got = dc.tick(f, (x, y, z) => {
            W.set(x, y, z);
            dc.g.localToWorld(W);
            fx.spark(W.x, W.y, W.z + 0.2, 6, 2.2, "#ffd34d");
            c.sound.pop(900 + Math.random() * 500, 0.05, 1.4);
          });
          const k = dc.count();
          if (p === "throw" && throws && !dc.busy() && P100[0] !== throws) {
            P100[0] = throws;
            gr.add(throws, k);
            c.refresh();
            if (k <= 25 || throws >= 14) c.go("half");
          }
          if (!throws) P100[0] = 0;
          void got;
          dd.say(`${k} / 100`);
          at(tray, TX, TY - 0.3, 0.5);
          if (p === "half" && S.t > 5) c.go("b2b");
          if (p === "nobody" && S.t > 4) c.go("date");
          lk = mw(TX, TY);
        }
        if (S.k === "date") {
          const w = picks[lvl], told = p === "told" || p === "done";
          for (const [k] of FINDS) {
            finds[k].visible = k === w[0];
            finds[k].rotation.y = Math.sin(t * 0.5) * 0.5;
          }
          fl.say(w[1]);
          pd.say(`${f1(part(w[2]))} %`);
          const [x, y0] = gr.at(gs / 1e3, 0), [, y1] = gr.at(0, part(gs));
          at(mark, GXP + x, 0.55 + y0 - 0.12, 0.1);
          guide.position.set(GXP + x, 0.55 + (y0 + y1) / 2, -0.12);
          guide.scale.y = Math.max(0.01, y1 - y0);
          dd.say(told ? `${w[2]}` : `${gs}`, told ? "#ffd86a" : "#9dffcf");
          if (told) {
            const q = gr.at(w[2] / 1e3, part(w[2]));
            gr.dot.visible = true;
            gr.dot.position.set(q[0], q[1], 0.06);
          } else gr.dot.visible = false;
          if (p === "told" && S.t > 3.4) {
            if (lvl < 2) {
              lvl++;
              c.go("date");
            } else {
              const e = errs.reduce((a, b) => a + b, 0);
              c.addRun({ k: "clock", n: e });
              c.win({ clock: 1, n: e });
            }
          }
          lk = told ? mw(TX, 2.5) : mw(GXP, 2.5);
        }
        gr.tick();
        if (S.k === "swarm") {
          dim = 0.22;
          if (p === "chain") {
            const g_ = Math.min(10, Math.floor(S.t / 0.75));
            if (g_ !== gen) {
              gen = g_;
              c.sound.pop(300 + gen * 90, 0.1 + gen * 0.01, 1.2);
              c.refresh();
            }
            if (S.t > 13) c.go("ready");
          }
          sw.tick(t, 2 ** gen);
          sd.say(String(2 ** gen));
          lk = mw(0, 3);
        }
        if (S.k === "plant") {
          dim = 0.16;
          const on = p === "run";
          if (on) {
            clock += f;
            if (scram > 0) {
              scram -= f;
              hT = 0;
              h = Math.max(0, h - f * 2.2);
              if (scram <= 0) {
                hT = h = calmH(wanted(clock)) - 0.04;
                c.refresh();
              }
            } else h += clamp2(hT - h, -f, f);
            react(pr, h, f * 4);
            const ok = Math.abs(pr.P - wanted(clock)) < 8, st_ = scram > 0 ? 3 : ok ? 0 : pr.P > wanted(clock) ? 1 : 2;
            all += f;
            if (ok) good += f;
            top = Math.max(top, pr.P);
            if (st_ !== S.st) {
              S.st = st_;
              c.refresh();
              if (st_ === 0) c.sound.pop(880, 0.08, 1.3);
            }
            if (pr.P > 115 && scram <= 0) {
              scram = 2.6;
              falls++;
              c.sound.pop(140, 0.3, 0.6);
              mw(-2.45, 4.6, 0.8);
              fx.spark(W.x, W.y, W.z, 50, 3, "#ff7a5a");
              c.refresh();
            }
            if (clock >= GOAL) {
              const s = Math.round(100 * good / all);
              c.addRun({ k: "plant", n: s });
              c.win({ plant: 1, n: s, falls });
            }
          }
          re.tick(f, t, pr.P, h);
          ch.tick(clock, pr.P, on, Math.abs(pr.P - wanted(clock)) < 8);
          town.light(clamp2(pr.P / 100, 0, 1));
          pw.say(`${Math.round(pr.P)} %`, pr.P > 108 ? "#ff7a6a" : "#ffe08a");
          at(rod, -2.45, re.rodY(h) + 1.55, 0.1);
          lk = mw(-1, 3);
        }
        stage.dim += (dim - stage.dim) * damp2(3, f);
        return { look: p === "done" ? null : lk, wow };
      },
      over: (r) => r.foil ? `Three nuclei found with ${r.n} particles!` : r.clock ? r.n === 0 ? "All three exactly right!" : `Only ${r.n} years off, all three together.` : r.falls ? "The safety system had to help." : `${r.n} % of the time just right!`,
      after: (r) => r.foil ? [["Three new nuclei", "foil"], ["A hundred dice", "clock"], ["Power station", "plant"]] : r.clock ? [["Throw again", "clock"], ["Power station", "plant"]] : [["Once more", "plant"], ["The hidden nucleus", "foil"]],
      next: [["A hundred dice", "The clock inside atoms", "clock", "clock"], ["Power station", "Gentle hands wanted", "plant", "plant"], ["What came back?", "Inside the atom", "film"]],
      card: (r) => r.foil ? { n: r.n, unit: "", label: "particles for three nuclei", say: ((b) => b && r.n <= b ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("foil", true)), bars: [["fly through", 7999, "#8fd6f0"], ["come back", 1, "#ff6a3c"]].map(([a, v, q], i) => ({ name: a, v: Math.max(v, 60), text: String(v), fill: q, main: i === 1 })), ask: ASK[0] } : r.clock ? { n: r.n, unit: "years", label: "off, all together", say: r.n <= 1500 ? "A museum should hire you." : "Follow the height of the curve to the right number.", bars: [[0, "#1f7bd8"], [1, "#4b9be6"], [2, "#86bdf0"], [3, "#b9d9f6"]].map(([a, q], i) => ({ name: `${a * C14} years`, v: 100 / 2 ** a, text: `${100 / 2 ** a} %`, fill: q, main: i === 1 })), ask: ASK[1] } : { n: r.n, unit: "%", label: "of the time just right", say: r.falls ? "Pull a little, then wait and look." : r.n >= 75 ? "The town never noticed anything. Perfect!" : "Look ahead at the green band and move early.", bars: [["Rods in", 10, "#5a6a7a"], ["Just right", 60, "#34c96a"], ["Rods out", 115, "#ff5a3c"]].map(([a, v, q], i) => ({ name: a, v, text: ["stops", "steady", "climbs"][i], fill: q, main: i === 1 })), ask: ASK[2] },
      stats: () => S.k === "field" ? [["b1", "many"].includes(S.phase) ? ["8000 : 1", "through : back"] : [String(shots), "particles sent"], ["190 fm", "wide window"], ["360 m", "the whole atom"]] : S.k === "dice" ? [[String(dc.count()), "dice left"], [String(throws), "throws"], ["1 / 6", "chance each time"]] : S.k === "date" ? [[`${C14}`, "years, half-life"], ["100 %", "when it was alive"], [`${lvl + 1} / 3`, "find"]] : S.k === "swarm" ? [[String(gen), "round"], [String(2 ** gen), "neutrons"], ["× 2", "each round"]] : [[`${Math.round(pr.P)} %`, "power"], [`${Math.round(wanted(clock))} %`, "wanted"], [`${all > 0.5 ? Math.round(100 * good / all) : 0} %`, "just right"]],
      chartEmpty: "Every discovery ends up here.",
      row: (r) => r.k === "foil" ? ["The hidden nucleus", String(r.n), 1200 / Math.max(12, r.n), "#ffb52e"] : r.k === "clock" ? ["A hundred dice", `${r.n} years`, Math.max(5, 100 - r.n / 100), "#2f7be0"] : ["Power station", `${r.n} %`, r.n, "#34c96a"],
      leave() {
        c.sound.hiss?.(0, 900);
      },
      debug: { fire: (y) => {
        aim = y ?? n.y;
        fire();
      }, star: () => {
        sx = n.x + 0.05;
        sy = n.y;
        put = true;
        c.refresh();
      }, right: () => {
        gs = Math.round(picks[lvl][2] / 500) * 500;
      }, auto: () => {
        if (scram <= 0) hT = clamp2(calmH(wanted(clock)) + (wanted(clock) - pr.P) * 0.012, 0, 1);
      }, info: () => [n, shots, throws, good / Math.max(1, all), top, falls] }
    };
  }
});
export {
  ruther_lab_default as default
};
