// app/labs/germs-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, calm as calm2, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";

// app/core/germs.js
import * as T from "three";
import { V, clamp, mix, ease, damp, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, glass, INK } from "../core/kit.js";
import { label } from "../core/rice.js";
var rnd = (i) => {
  const v = Math.sin(i * 78.2 + 9.1) * 43758.5453;
  return v - Math.floor(v);
};
var BONE = [[-0.72, 2.5, -1.02, 4.3, 0.29], [-0.24, 2.7, -0.32, 4.72, 0.31], [0.27, 2.65, 0.4, 4.46, 0.29], [0.74, 2.4, 1.06, 3.82, 0.25]];
var THUMB = [[-0.62, 1.25, -1.5, 1.95, 0.37], [-1.5, 1.95, -1.92, 2.75, 0.3]];
var seg = (x, y, z, [a, b, c, d, r], dz = 0) => {
  const px = x - a, py = y - b, ex = c - a, ey = d - b, h = clamp((px * ex + py * ey) / (ex * ex + ey * ey), 0, 1);
  return Math.hypot(px - ex * h, py - ey * h, z - dz) - r;
};
var melt = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
function skin(x, y, z) {
  let qx = Math.abs(x - 0.02) - 0.62, qy = Math.abs(y - 1.75) - 0.66, qz = Math.abs(z) - 0.08, d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - 0.36;
  for (const b of BONE) d = melt(d, seg(x, y, z, b), 0.16);
  for (const b of THUMB) d = melt(d, seg(x, y, z, b, 0.1), 0.26);
  d = melt(d, seg(x, y, z, [0, 1.1, 0, -0.2, 0.56]), 0.3);
  d = melt(d, Math.hypot((x + 0.55) * 0.8, (y - 1.45) * 0.75, z - 0.22) - 0.36, 0.3);
  return melt(d, Math.hypot((x - 0.5) * 0.9, (y - 1.35) * 0.7, z - 0.2) - 0.32, 0.3);
}
function shape() {
  const S = 0.1, X0 = -2.45, Y0 = -0.3, Z0 = -0.75, NX = 41, NY = 56, NZ = 17, F = new Float32Array(NX * NY * NZ), id = (i, j, k) => i + NX * (j + NY * k);
  for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) F[id(i, j, k)] = skin(X0 + i * S, Y0 + j * S, Z0 + k * S);
  const at = new Int32Array(F.length).fill(-1), P = [], N = [], ix = [];
  for (let k = 0; k < NZ - 1; k++) for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0;
    for (const [a, b] of EDGES) {
      const A = F[id(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2))], B = F[id(i + (b & 1), j + (b >> 1 & 1), k + (b >> 2))];
      if (A < 0 === B < 0) continue;
      const t = A / (A - B);
      n++;
      sx += mix(a & 1, b & 1, t);
      sy += mix(a >> 1 & 1, b >> 1 & 1, t);
      sz += mix(a >> 2, b >> 2, t);
    }
    if (!n) continue;
    at[id(i, j, k)] = P.length / 3;
    const x = X0 + (i + sx / n) * S, y = Y0 + (j + sy / n) * S, z = Z0 + (k + sz / n) * S, e = 0.02, gx = skin(x + e, y, z) - skin(x - e, y, z), gy = skin(x, y + e, z) - skin(x, y - e, z), gz = skin(x, y, z + e) - skin(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1;
    P.push(x, y, z);
    N.push(gx / l, gy / l, gz / l);
  }
  for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
    const o = F[id(i, j, k)] < 0;
    for (const [q, u, v] of [[id(i + 1, j, k), [0, 1, 0], [0, 0, 1]], [id(i, j + 1, k), [0, 0, 1], [1, 0, 0]], [id(i, j, k + 1), [1, 0, 0], [0, 1, 0]]]) {
      if (F[q] < 0 === o) continue;
      const c = (a2, b2) => at[id(i - u[0] * a2 - v[0] * b2, j - u[1] * a2 - v[1] * b2, k - u[2] * a2 - v[2] * b2)], a = c(1, 1), b = c(0, 1), d = c(0, 0), e = c(1, 0);
      if (a < 0 || b < 0 || d < 0 || e < 0) continue;
      o ? ix.push(a, b, d, a, d, e) : ix.push(a, d, b, a, e, d);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setIndex(ix);
  return g;
}
var EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
var handG = null;
var GX = 84;
var GY = 108;
var MX = -2.4;
var MY = 0.25;
var CELL = 0.05;
var GLOW = "#8dff4a";
function makeHand() {
  const g = new T.Group(), map = new Uint8Array(GX * GY * 4), germ = new Float32Array(GX * GY), foam = new Float32Array(GX * GY), kind = new Uint8Array(GX * GY), list = [], names = ["", "thumb", "tips", "gaps", "palm"];
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
    const x = MX + i * CELL, y = MY + j * CELL, d = skin(x, y, 0.05);
    if (d > 0.02 || y < 0.75) continue;
    const c = j * GX + i, thumb = Math.min(...THUMB.map((b) => seg(x, y, 0.1, b, 0.1))) < 0.06 && x < -0.95, tip = BONE.some((b) => Math.hypot(x - b[2], y - b[3]) < 0.36), gap = !tip && y > 2.35 && y < 3.35 && [0, 1, 2].some((k) => Math.abs(x - (BONE[k][0] + BONE[k + 1][0]) / 2) < 0.17);
    kind[c] = thumb ? 1 : tip ? 2 : gap ? 3 : 4;
    list.push(c);
  }
  const tex = new T.DataTexture(map, GX, GY);
  tex.magFilter = tex.minFilter = T.LinearFilter;
  const U = { hmap: { value: tex }, uvp: { value: 0 }, dust: { value: 0 } }, m = new T.MeshPhysicalMaterial({ color: "#d99b73", roughness: 0.5, clearcoat: 0.15 });
  m.onBeforeCompile = (s2) => {
    Object.assign(s2.uniforms, U);
    s2.vertexShader = s2.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vH;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvH=vec3(position.xy,normal.z);");
    s2.fragmentShader = s2.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vH;uniform sampler2D hmap;uniform float uvp,dust;").replace("#include <color_fragment>", `#include <color_fragment>
vec4 hm=texture2D(hmap,vec2((vH.x-(${(MX - CELL / 2).toFixed(3)}))/${(GX * CELL).toFixed(3)},(vH.y-${(MY - CELL / 2).toFixed(3)})/${(GY * CELL).toFixed(3)}))*smoothstep(-.35,.25,vH.z);diffuseColor.rgb*=1.-.75*hm.r*uvp;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),clamp(hm.g*.85+hm.r*dust*.55,0.,.92));`).replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.10,1.,.03)*pow(hm.r,1.6)*uvp*.95+vec3(.05,.03,.22)*uvp*.3;");
  };
  const flesh = mesh(handG ||= shape(), m, 0, 0, 0, g), blue = paint("#2684d6", { roughness: 0.7 });
  mesh(turned([[0, -0.95], [0.95, -0.95, 0.05], [0.86, 0.35, 0.06], [0, 0.35]], 36), blue, 0, 0, 0, g);
  mesh(turned([[0.6, 0.28], [0.92, 0.28, 0.05], [0.94, 0.62, 0.06], [0.62, 0.62, 0.04]], 36), paint("#fdf8ee", { roughness: 0.8 }), 0, 0, 0, g);
  mesh(turned([[0, -1.1], [1.5, -1.1, 0.05], [1.45, -0.93, 0.05], [0, -0.93]], 44), paint("#8a5a30", { roughness: 0.5 }), 0, 0, 0, g);
  const bub = new T.InstancedMesh(new T.SphereGeometry(1, 9, 7), new T.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.12, clearcoat: 1, envMapIntensity: 1.3 }), 110), M = new T.Matrix4(), q0 = new T.Quaternion(), p = V(), s = V(), own = Array.from({ length: 110 }, (_, i) => list[rnd(i) * list.length | 0]);
  bub.frustumCulled = false;
  bub.visible = false;
  bub.userData.fit = false;
  g.add(bub);
  let dirty = true, start = 1;
  const H = {
    g,
    flesh,
    U,
    sizeOf: list.length,
    dirt(k = 1) {
      start = 0;
      for (const c of list) {
        const x = c % GX, y = c / GX | 0, n = 0.5 + 0.5 * Math.sin(x * 0.31 + 2 * Math.sin(y * 0.13)) * Math.cos(y * 0.27 + Math.sin(x * 0.21));
        germ[c] = k * (0.62 + 0.38 * n) * (0.75 + 0.25 * rnd(c));
        start += germ[c];
      }
      start ||= 1;
      dirty = true;
    },
    clear() {
      germ.fill(0);
      foam.fill(0);
      dirty = true;
    },
    grow(k) {
      for (const c of list) {
        const y = c / GX | 0;
        germ[c] = Math.max(germ[c], k * 1.6 - (GY - y) / GY > 0 ? (0.62 + 0.38 * (0.5 + 0.5 * Math.sin(c % GX * 0.31 + 2 * Math.sin(y * 0.13)) * Math.cos(y * 0.27 + Math.sin(c % GX * 0.21)))) * (0.75 + 0.25 * rnd(c)) : 0);
      }
      start = list.reduce((a, c) => a + germ[c], 0) || 1;
      dirty = true;
    },
    // powder falls from the top down
    rub(x, y, dt, r = 0.5, floor = 0, suds = true) {
      let hit = 0;
      const R = Math.ceil(r / CELL), cx = Math.round((x - MX) / CELL), cy = Math.round((y - MY) / CELL);
      for (let j = Math.max(0, cy - R); j <= Math.min(GY - 1, cy + R); j++) for (let i = Math.max(0, cx - R); i <= Math.min(GX - 1, cx + R); i++) {
        const c = j * GX + i;
        if (!kind[c]) continue;
        const d = Math.hypot(i - cx, j - cy) * CELL / r;
        if (d > 1) continue;
        const w = 1 - d * d;
        hit++;
        const low = floor * 0.85;
        if (germ[c] > low) germ[c] = Math.max(low, germ[c] - dt * 1.9 * w);
        if (suds) foam[c] = Math.min(1, foam[c] + dt * 3.2 * w);
      }
      if (hit) dirty = true;
      return hit > 6;
    },
    rinse(k) {
      for (const c of list) {
        const y = (c / GX | 0) / GY;
        foam[c] = Math.min(foam[c], clamp((1 - k) * 1.5 - y * 0.5, 0, 1));
      }
      dirty = true;
    },
    get left() {
      let a = 0;
      for (const c of list) a += germ[c];
      return a / start;
    },
    missed() {
      const a = [0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0];
      for (const c of list) {
        a[kind[c]] += germ[c];
        n[kind[c]]++;
      }
      return names.map((k, i) => [k, n[i] ? a[i] / n[i] : 0]).filter((q) => q[0] && q[1] > 0.16).sort((x, y) => y[1] - x[1]).map((q) => q[0]);
    },
    tick(t) {
      if (dirty) {
        dirty = false;
        for (const c of list) {
          map[c * 4] = germ[c] * 255;
          map[c * 4 + 1] = foam[c] * 255;
        }
        spread();
        tex.needsUpdate = true;
        let any = false;
        for (let i = 0; i < own.length; i++) {
          const c = own[i], f = foam[c], r = f > 0.25 ? (0.05 + 0.13 * rnd(i + 0.3)) * Math.min(1, f * 1.3) : 0;
          any ||= r > 0;
          const x = MX + c % GX * CELL, y = MY + (c / GX | 0) * CELL;
          bub.setMatrixAt(i, M.compose(p.set(x, y, 0.26 + 0.12 * rnd(i + 0.6)), q0, s.setScalar(r || 1e-4)));
        }
        bub.visible = any;
        bub.instanceMatrix.needsUpdate = true;
      }
      void t;
    }
  };
  const edge = [];
  for (let j = 1; j < GY - 1; j++) for (let i = 1; i < GX - 1; i++) {
    const c = j * GX + i;
    if (kind[c]) continue;
    for (const o of [1, -1, GX, -GX, GX + 1, GX - 1, -GX + 1, -GX - 1]) if (kind[c + o]) {
      edge.push([c, c + o]);
      break;
    }
  }
  const spread = () => {
    for (const [c, o] of edge) {
      map[c * 4] = map[o * 4];
      map[c * 4 + 1] = map[o * 4 + 1];
    }
  };
  return H;
}
var printPic = null;
var hidden = (w, h) => {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: printPic ||= print(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const spot = (x, y, a, b, r) => {
      g.save();
      g.translate(x, y);
      g.rotate(r);
      for (let i = 4; i > 0; i--) {
        g.fillStyle = `rgba(141,255,74,${0.22 + 0.16 * (4 - i)})`;
        g.beginPath();
        g.ellipse(0, 0, a * i / 4, b * i / 4, 0, 0, 7);
        g.fill();
      }
      g.restore();
    };
    for (const [x, y, r] of [[50, 74, -0.35], [100, 44, -0.1], [156, 46, 0.08], [204, 82, 0.3]]) spot(x, y, 24, 36, r);
    spot(28, 168, 26, 34, -0.9);
    spot(128, 172, 70, 56, 0);
  }), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, color: "#ffffff" }));
  m.visible = false;
  m.userData.fit = false;
  m.renderOrder = 2;
  return m;
};
var show = (p) => (k) => {
  p.material.opacity = k;
  p.visible = k > 0.01;
};
function makeApple() {
  const g = new T.Group();
  mesh(turned([[0, 0.12], [0.34, 0.02, 0.2], [0.72, 0.34, 0.3], [0.8, 0.85, 0.4], [0.56, 1.28, 0.3], [0.2, 1.26, 0.2], [0, 1.08]], 36), paint("#d4202c", { roughness: 0.3, clearcoat: 0.7 }), 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.035, 0.05, 0.42, 8), paint("#5a3214"), 0.03, 1.32, 0, g).rotation.z = -0.2;
  const l = mesh(new T.SphereGeometry(0.22, 12, 8), paint("#3fae4b", { roughness: 0.5 }), 0.26, 1.42, 0, g);
  l.scale.set(1.2, 0.2, 0.6);
  l.rotation.z = 0.35;
  const p = hidden(1.15, 1.15);
  p.position.set(0, 0.72, 0.83);
  g.add(p);
  g.userData = { mouth: 1.5, hit: [0.85, 1.6], glow: show(p) };
  return g;
}
function makeKnob() {
  const g = new T.Group();
  mesh(box(1.5, 2.3, 0.22, 0.05), paint("#2f8f83", { roughness: 0.55 }), 0, 1.15, 0, g);
  mesh(box(0.5, 1.2, 0.08, 0.04), paint("#d8dde2", { metalness: 0.8, roughness: 0.3 }), -0.35, 1.25, 0.14, g);
  const h = mesh(new T.CapsuleGeometry(0.13, 0.8, 6, 14), paint("#eef1f4", { metalness: 0.85, roughness: 0.22 }), 0, 1.4, 0.42, g);
  h.rotation.z = Math.PI / 2;
  mesh(new T.CylinderGeometry(0.1, 0.1, 0.35, 14).rotateX(Math.PI / 2), paint("#d8dde2", { metalness: 0.8, roughness: 0.3 }), -0.38, 1.4, 0.3, g);
  mesh(box(1.7, 0.14, 0.9, 0.04), paint("#8a5a30"), 0, 0.07, 0, g);
  const p = hidden(1.2, 0.95);
  p.position.set(0.06, 1.4, 0.6);
  g.add(p);
  g.userData = { mouth: 2.3, hit: [0.9, 2.4], glow: show(p) };
  return g;
}
function makePhone() {
  const g = new T.Group(), b = new T.Group();
  mesh(box(1.15, 2.1, 0.14, 0.1), paint("#1d2026", { roughness: 0.3, clearcoat: 0.8 }), 0, 1.05, 0, b);
  const s = mesh(new T.PlaneGeometry(1, 1.86), new T.MeshStandardMaterial({ roughness: 0.2, map: print(256, 476, (c, w, h) => {
    const q = c.createLinearGradient(0, 0, w, h);
    q.addColorStop(0, "#2e6fd8");
    q.addColorStop(1, "#7a4fd0");
    c.fillStyle = q;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      c.fillStyle = ["#ffd34d", "#ff7a6b", "#6be3a0", "#ffffff"][i % 4];
      c.beginPath();
      c.roundRect(24 + i % 3 * 74, 90 + (i / 3 | 0) * 84, 58, 58, 16);
      c.fill();
    }
  }) }), 0, 1.05, 0.075, b);
  s.castShadow = false;
  b.rotation.x = -0.22;
  b.position.set(0, 0.06, 0.1);
  g.add(b);
  mesh(box(1.1, 0.14, 0.9, 0.05), paint("#8a5a30"), 0, 0.07, 0, g);
  const p = hidden(1, 1.15);
  p.position.set(0, 0.95, 0.09);
  b.add(p);
  g.userData = { mouth: 2.2, hit: [0.75, 2.3], glow: show(p) };
  return g;
}
function makeShaker() {
  const g = new T.Group();
  mesh(turned([[0, 0.02], [0.55, 0.02, 0.08], [0.52, 1.35, 0.06], [0.42, 1.45], [0, 1.45]], 32), paint("#fdf8ee", { roughness: 0.5 }), 0, 0, 0, g);
  mesh(turned([[0, 1.42], [0.47, 1.42, 0.03], [0.45, 1.72, 0.12], [0, 1.78]], 32), paint("#7a3fd0", { roughness: 0.35, clearcoat: 0.6 }), 0, 0, 0, g);
  const l = mesh(new T.CylinderGeometry(0.553, 0.565, 0.86, 40, 1, true, -1.2, 2.4), new T.MeshPhysicalMaterial({ roughness: 0.6, map: print(512, 300, (c, w, h) => {
    c.fillStyle = "#7a3fd0";
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    write(c, "GLOW", w / 2, 140, 118, "#d9ff9a", 460, 800);
    write(c, "powder", w / 2, 236, 78, "#ffffff", 440);
  }) }), 0, 0.7, 0, g);
  l.castShadow = false;
  g.scale.setScalar(1.15);
  g.userData = { mouth: 2, hit: [0.68, 2.1] };
  return g;
}
function makeSponge2(soap) {
  const g = new T.Group(), b = mesh(box(1.05, 0.68, 0.5, 0.14), paint(soap ? "#ffcf3d" : "#6fb7e8", { roughness: 0.95 }), 0, 0.36, 0, g);
  void b;
  mesh(box(1.05, 0.68, 0.16, 0.07), paint(soap ? "#2f9b57" : "#3a7fb8", { roughness: 1 }), 0, 0.36, -0.27, g);
  if (soap) {
    const w = new T.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.15, clearcoat: 1 });
    for (let i = 0; i < 9; i++) mesh(new T.SphereGeometry(0.07 + rnd(i) * 0.09, 9, 7), w, (rnd(i + 0.3) - 0.5) * 0.95, 0.62 + rnd(i + 0.6) * 0.16, 0.16 - rnd(i + 0.8) * 0.3, g).castShadow = false;
  }
  g.userData = { mouth: 0.8, hit: [0.8, 0.95] };
  return g;
}
function makeBasin() {
  const g = new T.Group(), w = paint("#f3f6f8", { roughness: 0.18, clearcoat: 0.9 });
  mesh(turned([[0, 0.02], [1.3, 0.02, 0.1], [2.35, 0.62, 0.3], [2.5, 0.95, 0.05], [2.62, 1, 0.03], [2.62, 1.08, 0.03], [2.44, 1.08, 0.04], [2.2, 0.7, 0.3], [1.2, 0.14, 0.1], [0, 0.12]], 56), w, 0, 0, 0, g);
  const p = mesh(new T.CircleGeometry(2.12, 44).rotateX(-Math.PI / 2), new T.MeshPhysicalMaterial({ color: "#9fd4ea", roughness: 0.06, clearcoat: 1 }), 0, 0.55, 0, g);
  p.castShadow = false;
  g.traverse((o) => {
    o.userData.fit = false;
  });
  return g;
}
function makeUV() {
  const g = new T.Group(), k = paint("#23262e", { roughness: 0.4, clearcoat: 0.6 }), tube = new T.MeshBasicMaterial({ color: "#3b2a6a", toneMapped: false });
  mesh(turned([[0, 0.02], [0.72, 0.02, 0.05], [0.66, 0.2, 0.06], [0, 0.24]], 36), k, 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.07, 0.07, 3.3, 12), k, 0, 1.8, 0, g);
  const h = new T.Group();
  h.position.set(-0.15, 3.5, 0.2);
  h.rotation.set(0.25, -0.55, 0.5);
  g.add(h);
  mesh(box(1.9, 0.42, 0.62, 0.1), k, -0.5, 0, 0, h);
  mesh(box(1.6, 0.1, 0.34, 0.04), tube, -0.5, -0.22, 0.06, h).castShadow = false;
  const b = mesh(turned([[0, 0], [0.2, 0, 0.04], [0.18, 0.14, 0.05], [0, 0.16]], 24), paint("#d8232f", { roughness: 0.35, emissive: "#ff2338", emissiveIntensity: 0 }), 0, 0.22, 0.42, g);
  g.userData = { mouth: 4.1, hit: [0.95, 4.2], btn: b, on(u) {
    tube.color.setRGB(mix(0.1, 1.5, u), mix(0.07, 0.55, u), mix(0.24, 4, u));
  } };
  return g;
}
var HUES = ["#fff3cf", "#ffd766", "#ff9f43", "#ff8fa3", "#fffdf5", "#c9e265", "#ffc9a3"];
function makeDishes() {
  const g = new T.Group(), R = 1.5, MAX = 100, D = [], M = new T.Matrix4(), q = new T.Quaternion(), p = V(), s = V(), c = new T.Color(), clear = glass({ body: 0.08 }), spotG = new T.SphereGeometry(1, 12, 6, 0, 6.2832, 0, 1.5708).rotateX(Math.PI / 2);
  for (let d = 0; d < 3; d++) {
    const o = new T.Group();
    g.add(o);
    const face = new T.Group();
    face.rotation.x = -0.42;
    face.position.y = 1.62;
    o.add(face);
    const agar = mesh(new T.CylinderGeometry(R * 0.94, R * 0.94, 0.16, 56).rotateX(Math.PI / 2), paint("#7a2418", { roughness: 0.28, clearcoat: 0.7 }), 0, 0, 0, face);
    void agar;
    const rim = mesh(new T.TorusGeometry(R, 0.07, 10, 64), paint("#dcebf0", { roughness: 0.12, clearcoat: 1 }), 0, 0, 0.06, face);
    rim.castShadow = false;
    mesh(box(0.5, 1.5, 0.16, 0.04), paint("#a9713d"), 0, 0.1, -0.62, o).position.y = 0.75;
    mesh(box(2.2, 0.2, 1.1, 0.05), paint("#a9713d"), 0, 0.1, 0, o);
    void clear;
    const n = new T.InstancedMesh(spotG, new T.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.6 }), MAX), at = [];
    n.frustumCulled = false;
    n.userData.fit = false;
    face.add(n);
    for (let i = 0; i < MAX; i++) {
      const r = Math.sqrt((i + 0.6) / MAX) * R * 0.84, a = i * 2.39996 + d, w = 0.9 + 0.5 * (rnd(i + d * 100) - 0.5), sh = i * 37 % MAX / MAX;
      at.push({ x: Math.cos(a) * r * w, y: Math.sin(a) * r * w, r: 0.06 + 0.11 * rnd(i + d * 31) ** 2, b: 0.15 + 0.5 * rnd(i * 3 + d), o: sh });
      n.setColorAt(i, c.set(HUES[rnd(i * 7 + d * 13) * HUES.length | 0]));
    }
    const order = at.map((_, i) => i).sort((a, b) => at[a].o - at[b].o), t = label(1, 640, 56);
    t.position.set(0, 3.65, 0);
    o.add(t);
    D.push({ o, n, at, order, t, now: -1 });
  }
  return { g, D, words(k) {
    for (const d of D) d.t.scale.set(1 * k * 640 / 176, 1 * k, 1);
  }, put(i, x, z, k) {
    D[i].o.position.set(x, 0, z);
    D[i].o.scale.setScalar(k);
  }, set(i, name, many, days) {
    const d = D[i];
    let seen = 0;
    for (let k = 0; k < MAX; k++) {
      const a = d.at[k], rank = d.order.indexOf(k), u = rank < many ? clamp((days / 3 - a.b * 0.7) / 0.45, 0, 1) : 0, r = a.r * ease(u);
      if (u > 0.08) seen++;
      d.n.setMatrixAt(k, M.compose(p.set(a.x, a.y, 0.08), q.identity(), s.set(r || 1e-4, r || 1e-4, (r || 1e-4) * 0.55)));
    }
    d.n.instanceMatrix.needsUpdate = true;
    d.t.say(name, String(seen));
    return seen;
  } };
}
function createSoapFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 1;
  s.add(stage.makeSky([0.14, 0.3, 0.36], 5));
  const sun = new T.DirectionalLight("#ffe9c8", 2.6);
  sun.position.set(-5, 8, 9);
  s.add(sun);
  const inst = (g, n, o = {}) => {
    const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: 0.35, ...o }), n), c = new T.Color("#fff");
    for (let i = 0; i < n; i++) m.setColorAt(i, c);
    m.frustumCulled = false;
    s.add(m);
    let k = 0;
    return { m, start() {
      k = 0;
    }, end() {
      m.count = k;
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    }, add(x, y, z, a, b, d, r, col) {
      if (k >= n || a < 3e-3) return;
      m.setMatrixAt(k, M.compose(p.set(x, y, z), q.setFromEuler(e.set(0, 0, r)), S.set(a, b, d)));
      m.setColorAt(k++, C.set(col));
    } };
  }, M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = V(), S = V(), C = new T.Color();
  const rods = inst(new T.CapsuleGeometry(0.5, 1, 5, 12), 140), balls = inst(new T.IcosahedronGeometry(1, 2), 420), tails = inst(new T.CylinderGeometry(1, 1, 1, 6), 130), skinG = new T.PlaneGeometry(22, 5, 90, 10).rotateX(-Math.PI / 2);
  {
    const P = skinG.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, 0.16 * Math.sin(P.getX(i) * 1.3) + 0.1 * Math.sin(P.getX(i) * 3.1 + P.getZ(i)));
    skinG.computeVertexNormals();
  }
  const flesh = new T.Mesh(skinG, new T.MeshStandardMaterial({ color: "#d99b73", roughness: 0.6 })), underG = new T.PlaneGeometry(22, 5, 90, 1), under = new T.Mesh(underG, new T.MeshStandardMaterial({ color: "#c07f58", roughness: 0.7 }));
  s.add(flesh, under);
  flesh.position.y = -1.9;
  under.position.set(0, -1.9, 2.5);
  {
    const P = underG.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) > 0 ? 0.16 * Math.sin(P.getX(i) * 1.3) + 0.1 * Math.sin(P.getX(i) * 3.1 + 2.5) : -5);
  }
  const words = ["Skin", "Grease", "Germ", "Water", "Soap"], tags = words.map((w) => {
    const l = label(0.85, 512, 60).say(w);
    s.add(l);
    l.visible = false;
    return l;
  }), sum = label(1.05, 640, 64);
  s.add(sum);
  const fade = (v, d) => clamp(v / d, 0, 1), ground = (x) => -1.9 + 0.16 * Math.sin(x * 1.3), GERM = Array.from({ length: 9 }, (_, i) => ({ x: (i - 4) * 1.32 + (rnd(i) - 0.5) * 0.5, r: (rnd(i + 0.4) - 0.5) * 1.1, c: ["#54c06a", "#3fa7a0", "#7bcf4f"][i % 3], z: (rnd(i + 0.7) - 0.5) * 1.2 }));
  let mt = 0;
  const F = {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    end: film2.end,
    camera: cam,
    tip: "Press a thing to see what it is.",
    pick(x, y, px) {
      let best = null, d0 = 90;
      tags.forEach((l, i) => {
        if (!l.visible) return;
        const a = px(l.position), d = Math.hypot(a[0] - x, a[1] - y);
        if (d < d0) {
          d0 = d;
          best = { name: words[i], x: a[0], y: a[1] };
        }
      });
      return best;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt * 0.9;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const tall = cam.aspect < 0.85, D = 4.7 / Math.tan(Math.PI / 12) * Math.max(1, (tall ? 0.82 : 1.35) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0.5, D);
      cam.lookAt(0, 0.1, 0);
      for (const k of [rods, balls, tails]) k.start();
      const [a1, a2, a3, a4, a5] = film2.at, near = mt < a5, lift = ease(fade(mt - a3 - 1.6, 4)), flow = fade(mt - a4 - 0.3, 4.5), W = tall ? 3.2 : 6;
      flesh.visible = under.visible = near;
      tags.forEach((l) => {
        l.visible = false;
      });
      sum.visible = false;
      const tag = (i, x, y) => {
        tags[i].visible = true;
        tags[i].position.set(x, y, 2.6);
      };
      if (near) {
        const away = (k) => k * k * 15;
        GERM.forEach((g, i) => {
          if (tall && Math.abs(g.x) > 3.6) return;
          const up = lift * (1.5 + 0.7 * rnd(i + 0.2)), off = away(clamp(flow * 1.35 - rnd(i) * 0.25, 0, 1)), lost = mt > a1 && mt < a2 && (i === 2 || i === 7) ? ease(fade(mt - a1 - 2.2 - i * 0.1, 2.4)) : 0, X = g.x + off + lost * 9, Y = ground(g.x) + 0.52 + up + lost * 0.8 + (lift > 0.3 ? 0.12 * Math.sin(t * 1.5 + i) : 0);
          if (X > 11) return;
          rods.add(X, Y, g.z * 0.4 + 0.5, 0.62, 0.55, 0.62, Math.PI / 2 + g.r * 0.5 + lift * Math.sin(t + i) * 0.4, g.c);
          for (let k = 0; k < 4; k++) balls.add(X + (k - 1.5) * 0.27, Y - 0.32 + 0.05 * Math.sin(k * 3 + i) + (lift > 0.1 ? 0.03 : 0), g.z * 0.4 + 0.75, 0.22, 0.15, 0.2, 0, "#ffcf66");
          if (mt > a2 + 1) for (let k = 0; k < 11; k++) {
            const an = k / 11 * 6.283 + i, come = ease(fade(mt - a3 - 0.2 - rnd(i * 11 + k) * 1.4, 1.6)), ring = 1 + 0.06 * Math.sin(t * 2 + k), fx = X + Math.cos(an) * ring, fy = Y - 0.05 + Math.sin(an) * ring * 0.85, sx = (rnd(i * 13 + k) - 0.5) * W * 2, sy = 1 + rnd(i * 17 + k) * 1.7 + 0.15 * Math.sin(t + k), n = mt < a3 ? fade(mt - a2 - 0.6 - rnd(k + i) * 2, 0.8) : 1, x = mix(sx, fx, come), y = mix(sy, fy, come), dr = mix(Math.sin(k * 2.1 + t * 0.3) * 3, an, come);
            if (y < ground(clamp(x, -9, 9)) + 0.1 && lift < 0.2) continue;
            balls.add(x, y, 0.9, 0.15 * n, 0.15 * n, 0.15 * n, 0, "#4aa3ff");
            const L = 0.3 * n;
            tails.add(x - Math.cos(dr) * (0.12 + L / 2), y - Math.sin(dr) * (0.12 + L / 2), 0.9, 0.045 * n, L, 0.045 * n, dr - Math.PI / 2, "#ffe58a");
          }
        });
        const wet = mt > a1 && mt < a2 ? fade(mt - a1 - 0.3, 0.6) * (1 - fade(mt - a2 + 0.7, 0.7)) : mt > a4 ? fade(mt - a4, 0.5) : 0;
        if (wet > 0) for (let i = 0; i < 150; i++) {
          const x = (rnd(i) * 22 + t * (3.2 + rnd(i + 0.3) * 1.5)) % 22 - 11, y = ground(x) + 0.95 + rnd(i + 0.5) * 3.2 + 0.12 * Math.sin(t * 2 + i);
          balls.add(x, y, -0.5 - rnd(i + 0.8) * 1.5, 0.16 * wet, 0.13 * wet, 0.16 * wet, 0, i % 3 ? "#9fdcff" : "#d9f2ff");
        }
        if (mt < a1 + 1) {
          tag(0, tall ? -1.6 : -4.4, -2.75);
          tag(1, tall ? 1.7 : 3.4, -2.35);
          tag(2, 0, 0.1);
        } else if (mt < a2 && mt > a1 + 0.8) tag(3, 0, 3);
        else if (mt > a2 + 2 && mt < a3 + 0.3) tag(4, 0, 3.05);
        else if (mt > a4 + 0.8) tag(3, 0, 3);
      } else {
        const u = mt - a5, n = Math.min(6, Math.floor(u / 1.35)), f = ease(clamp((u - n * 1.35) / 0.7, 0, 1)), N = 2 ** n, col = (i) => {
          const a = i * 2.39996, r = 0.62 * Math.sqrt(i);
          return [Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.95];
        }, z = 1;
        for (let i = 0; i < N; i++) {
          const from = n ? col(i >> 1) : [0, 0], to = col(i), x = mix(from[0], to[0], f), y = mix(from[1], to[1], f);
          rods.add(x * 0.95, y * 0.66 - 0.65, 0, 0.36 * z, 0.36 * z, 0.36 * z, Math.PI / 2 + (rnd(i) - 0.5) * 1.2, ["#54c06a", "#3fa7a0", "#7bcf4f"][i % 3]);
        }
        sum.visible = true;
        sum.position.set(0, 3, 1.5);
        const m = n * 20;
        sum.say(m ? `${m} minutes` : "Start", String(N));
      }
      for (const k of [rods, balls, tails]) k.end();
    },
    draw() {
      stage.draw(s, cam);
    }
  };
  return F;
}

// app/labs/germs-lab.js
import { sound } from "../core/sound.js";
var FOUND = { none: 44, water: 23, soap: 8 };
var DIRTY = FOUND.none * 2;
var WATER = FOUND.water * 2;
var spots = (left) => Math.round(DIRTY * Math.max(0, Math.min(1, left)));
var KEEPS = 0.43;
var PARTS = { thumb: "Your thumb", tips: "Your fingertips", gaps: "Between your fingers", palm: "Your palm" };
var film = { create: createSoapFilm, at: [7, 15, 22.5, 31.5, 39], end: 49, captions: [[0, "This is your skin from very near. Germs sit in a thin layer of grease."], [7, "Water alone runs over the grease. It takes a few germs along, but most of them stay."], [15, "Soap has two ends. The blue end likes water, the yellow end likes grease."], [22.5, "The yellow ends stick into the grease. Soap wraps grease and germs up and lifts them off the skin."], [31.5, "Now the water can carry everything away."], [39, "Germs are tiny living things made of one single cell. In a warm and wet place one of them can become two in 20 minutes."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>Germs are living things made of a single cell, far too small to see; they travel from hand to hand by touch, and soap with twenty seconds of rubbing takes them off.</p></div>
<div><h3>How the round works</h3><p>Glowing powder stands in for germs. The class puts it on the practice hand, touches three things and switches on the UV lamp: now everybody sees where the germs went. Then the class washes the hand, checks it under the lamp and finds the places it missed. At the end, what is left grows in a dish next to a hand that was not washed and a hand washed only with water.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Only water.</b> Choose it after the first round and rub as long as you like.</li><li><b>Beat your score.</b> Can the class get to 100 %? Watch the thumb, the fingertips and the places between the fingers.</li><li><b>Count to twenty.</b> Hum “Happy birthday” twice while one pupil washes. That is about 20 seconds.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Who touched the door handle before you today?</li><li>Are all germs bad? (No. Most are harmless, and some help us, for example in our gut and in yoghurt.)</li><li>Why does soap work better than water alone?</li><li>One germ becomes two in 20 minutes. How many are there after two hours? (64)</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Glowing powders and lotions for hand washing lessons are sold for schools. Use a UV lamp made for lessons, do not look into it and do not shine it at eyes. If you grow germs in dishes: close them with tape, <b>never open them again</b>, keep them at room temperature and let the teacher throw them away safely. The University of York has <a href="https://www.york.ac.uk/media/ciec/sustainability/monitoringmicrobes/Monitoring%20microbes%202%20Teachers%20notes.pdf">teacher notes for growing microbes in class</a>.</p></div>
<div><h3>Where it fits</h3><p>Health lessons from grade 1. Grades 6 to 8: living things are made of cells, either one cell or many (NGSS MS-LS1-1); TeachEngineering has <a href="https://www.teachengineering.org/activities/cub_cells_lesson01_activity1">a lesson with soaps and germ dishes</a> for this standard. How to wash, and why for 20 seconds: <a href="https://www.cdc.gov/clean-hands/faq">CDC</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>In <a href="https://pubmed.ncbi.nlm.nih.gov/21318017/">a study with 480 samples</a>, germs of the gut were found on 44 % of unwashed hands, on 23 % after washing with water and on 8 % after washing with soap. The first two dishes have the same ratio, 88 to 46 spots. The third one shows how much your class left on the hand. In a real dish the numbers jump up and down a lot, because harmless germs that always live on our skin grow there too. The powder is not alive, and it does not come off exactly as germs do. Only the inside of the hand is washed here. On your own hands, wash the backs too. The three days in the dish pass in seconds.</p></div>`;
var AIM = 20;
var LEARNED = ["Germs are living things made of one cell. We cannot see them.", "They travel by touch: from hands to things and to other hands.", "Soap and 20 seconds of rubbing take them off. Don’t forget thumbs, fingertips and between the fingers."];
var ASK = [
  { q: "Why does soap work better than water alone?", right: "Soap grabs the grease that germs stick to", wrong: ["Soap is colder than water", "Soap makes germs heavier"], why: "One end of soap likes grease, the other likes water. So it lifts grease and germs off, and the water takes them away." },
  { q: "What are germs such as bacteria made of?", right: "One single cell", wrong: ["Thousands of cells", "Dust"], why: "A bacterium is a complete living thing with just one cell. You are made of many billions of them." },
  { q: "Which places do people miss most often?", right: "Thumbs, fingertips and between the fingers", wrong: ["The middle of the palm", "Nothing, washing always works"], why: "We rub our palms together and forget the rest. Look at your own hands next time." }
];
var germs_lab_default = {
  id: "germs",
  title: "Glowing germs",
  blurb: "Find invisible germs with a UV lamp. Can you wash them all off?",
  topic: "Germs and cells",
  subject: "Biology",
  thumb: "assets/germs.jpg",
  mood: true,
  lamp: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "powder", t: 0, uv: 0, joy: 0, soap: true, bet: null, secs: 0, left: 1, tries: 0, touched: [], fly: null, auto: null, over: false, again: false, days: 0, tick: 0 };
    let runs = store.get("germs", []), cleared = null, res = null, times = 0, narrow = false, table = "", best = {};
    if (!Array.isArray(runs)) runs = [];
    const hand = makeHand(), stand = new T2.Group(), basin = makeBasin(), dishes = makeDishes(), party = createParty(group), P = V2(), Qv = V2(), look = V2(0, 3, 0), last = V2(0, 0, 0), M = new T2.Matrix4(), q0 = new T2.Quaternion(), s1 = V2(), ray = new T2.Raycaster(), m2 = new T2.Vector2(), plane = new T2.Plane(new T2.Vector3(0, 0, 1), 0);
    stand.add(hand.g);
    group.add(stand, basin, dishes.g);
    basin.scale.setScalar(1e-3);
    dishes.g.visible = false;
    const things = { apple: makeApple(), knob: makeKnob(), phone: makePhone() }, KEYS = Object.keys(things), uv = makeUV();
    const drops = new T2.InstancedMesh(new T2.SphereGeometry(1, 7, 5), new T2.MeshPhysicalMaterial({ color: "#c9ecff", roughness: 0.05, clearcoat: 1 }), 130), dust = new T2.InstancedMesh(new T2.IcosahedronGeometry(1, 0), new T2.MeshStandardMaterial({ color: "#e9ffd6", emissive: GLOW, emissiveIntensity: 0.25 }), 120);
    for (const m of [drops, dust]) {
      m.frustumCulled = false;
      m.visible = false;
      m.userData.fit = false;
      group.add(m);
    }
    const rnd2 = (i) => {
      const v = Math.sin(i * 45.1 + 2.2) * 9631.7;
      return v - Math.floor(v);
    };
    const roof = new T2.Mesh(new T2.BoxGeometry(0.1, 0.1, 0.1), new T2.MeshBasicMaterial({ visible: false }));
    group.add(roof);
    const top = { x: 0, z: 0, top: 6, r: 1.7, ring: 0.9, bottom: () => 5, label: "Hand" };
    const go = (p) => {
      S.phase = p;
      S.t = 0;
      ui.note("");
      lay();
      refresh();
    }, dark = () => ["reveal", "spread", "check", "judge"].includes(S.phase), clean = () => Math.round((1 - S.left) * 100);
    const hands = createHands({ stage, elephant, group, rules: {
      depth: 1.2,
      say: (s) => ui.note(s, 4),
      refuse: () => "",
      loud: () => S.phase === "wash" || S.phase === "powder",
      targets: (i) => i.key === "shaker" ? [top] : [],
      can: (i) => i.key === "shaker" ? S.phase === "powder" : i.key === "uv" ? S.phase === "lamp" || S.phase === "lamp2" : i.key === "sponge" ? S.phase === "wash" && !S.auto : S.phase === "touch" && !S.fly && !S.touched.includes(i.key),
      flow(i, t, dt) {
        i.time += dt;
        S.dusting = Math.min(1, i.time / 1.5);
        hand.grow(S.dusting);
        if (i.time < 1.7) return false;
        S.dusting = 0;
        go("touch");
        return true;
      },
      onTap(i) {
        if (i.key === "uv") {
          sound.pop(700, 0.1, 1.6);
          go(S.phase === "lamp" ? "reveal" : "check");
        } else if (things[i.key]) {
          S.fly = { k: i.key, t: 0 };
          sound.pop(420, 0.08, 1.3);
          refresh();
        }
      },
      next: (more) => {
        const p = S.phase, k = p === "powder" ? "shaker" : p === "touch" && !S.fly ? KEYS.find((k2) => !S.touched.includes(k2)) : p === "lamp" || p === "lamp2" ? "uv" : p === "wash" && !S.auto && (S.secs < 6 || more) ? "sponge" : null;
        return k ? { key: k, to: top } : null;
      }
    } }), items = hands.items;
    hands.add("shaker", makeShaker(), { kind: "pour", name: "Glowing powder", tilt: 2.3, stream: { off: true } });
    hands.add("apple", things.apple, { kind: "tap", name: "Touch the apple" });
    hands.add("knob", things.knob, { kind: "tap", name: "Touch the door handle" });
    hands.add("phone", things.phone, { kind: "tap", name: "Touch the phone" });
    hands.add("uv", uv, { kind: "tap", name: "Switch on the UV lamp", grip: 4.4 });
    const both = new T2.Group(), sudsy = makeSponge2(true), wet = makeSponge2(false);
    both.add(sudsy, wet);
    both.userData = sudsy.userData;
    const sponge = hands.add("sponge", both, { kind: "place", name: "Soapy sponge", grip: 1.2, depth: 1.2 });
    sponge.onAuto = () => {
      S.auto = { t: 0 };
      refresh();
    };
    const ghost = new T2.Group();
    ghost.add(makeSponge2(true));
    ghost.visible = false;
    ghost.userData.fit = false;
    group.add(ghost);
    ghost.traverse((o) => {
      o.userData.fit = false;
    });
    const PATH = [[0, 0.9], [-0.7, 1.2], [-1.45, 1.7], [-2.05, 2.7], [-1.85, 3.05], [-1.5, 2.3], [-1.75, 2.1], [-1.1, 1.9], [-0.7, 1.7], [0.7, 1.6], [0.6, 1.1], [-0.4, 1.2], [0.7, 2.2], [1.02, 3], [1.1, 4], [0.8, 2.6], [0.5, 2.9], [0.42, 4.6], [0.25, 3.2], [0, 2.75], [-0.34, 4.9], [-0.3, 3.6], [-0.5, 2.8], [-1.05, 4.5], [-0.9, 3.4], [-0.5, 2.4], [0.2, 2]];
    const STEPS = PATH.slice(1).map(([x, y], i) => Math.hypot(x - PATH[i][0], y - PATH[i][1])), LONG = STEPS.reduce((a, b) => a + b, 0);
    const bet = (k) => () => {
      S.bet = k;
      sound.pop(520, 0.08, 1.3);
      go("lamp");
    };
    function scrub(from, dt) {
      const k = stage.camera, [x, y] = stage.toPixels(P.copy(from).setY(from.y + 0.4));
      m2.set(x / stage.vw * 2 - 1, 1 - y / stage.vh * 2);
      ray.setFromCamera(m2, k);
      hand.g.getWorldPosition(Qv);
      plane.constant = -(Qv.z + 0.3);
      if (!ray.ray.intersectPlane(plane, P)) return;
      hand.g.worldToLocal(P);
      const d = P.distanceTo(last), n = Math.min(6, Math.max(1, Math.ceil(d / 0.3)));
      let hit = false;
      if (d > 3) last.copy(P);
      for (let i = 1; i <= n; i++) hit = hand.rub(mix2(last.x, P.x, i / n), mix2(last.y, P.y, i / n), dt / n * (1 + Math.min(1.2, d * 6)), 0.52, S.soap ? 0 : KEEPS, S.soap) || hit;
      last.copy(P);
      if (hit) {
        S.secs += dt;
        S.tick -= dt * (1 + d * 9);
        if (S.tick <= 0) {
          S.tick = 0.16;
          sound.pop(380 + Math.random() * 420, 0.035, 1.4 + Math.random() * 0.4);
        }
      }
      return hit;
    }
    function begin(o = {}) {
      Object.assign(S, { phase: "powder", t: 0, soap: true, bet: null, secs: 0, left: 1, tries: 0, touched: [], fly: null, auto: null, again: false, days: 0, dusting: 0 }, o);
      hand.clear();
      KEYS.forEach((k) => things[k].userData.glow(0));
      res = null;
      party.clear();
      ui.note("");
      tool();
      if (S.again) {
        hand.dirt(1);
        S.touched = [...KEYS];
        go("wash");
      }
      lay();
      refresh();
    }
    const tool = () => {
      sudsy.visible = S.soap;
      wet.visible = !S.soap;
      items.sponge.name = S.soap ? "Soapy sponge" : "Wet sponge";
      ghost.children[0].visible = true;
    };
    function finish() {
      S.phase = "done";
      S.joy = 3;
      const n = spots(S.left), k = S.soap ? "soap" : "water";
      if (S.soap) best.soap = Math.min(best.soap ?? 999, n);
      res = { id: ++times, n: clean(), spots: n, k, say: S.soap ? S.left < 0.04 ? "Wonderful! Almost nothing grows from your hand." : S.left < 0.2 ? "Well washed! Only the places you missed made spots." : "The germs that stayed on the hand grew into many spots." : "Without soap about half of the germs stay, however long you rub." };
      runs = [...runs, { c: res.n, n, s: Math.round(S.secs), k }].slice(-30);
      cleared = null;
      store.set("germs", runs);
      if (S.left < 0.2) party.burst(narrow ? 0 : 2, 5.5, 2, 150, [GLOW, "#ffffff", "#ffd34d", "#2684d6"]);
      [0, 4, 7, 12].forEach((d, i) => setTimeout(() => sound.note(523 * 2 ** (d / 12), 0.12, 1.2), i * 120));
      lay();
      refresh();
    }
    let basinK = 0, handK = 1, dishK = 0;
    const parts = () => hand.missed().map((k) => PARTS[k]), lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["shaker", ...KEYS, "uv", "sponge"],
      extraKeys: [],
      keyName: (i) => ({ shaker: "Shake glowing powder on the hand", apple: "Touch the apple", knob: "Touch the door handle", phone: "Touch the phone", uv: "Switch on the UV lamp", sponge: "Wash the whole hand" })[i.key],
      layout(n) {
        narrow = n;
        const h = n ? 0.92 : 1.05;
        stand.position.set(n ? -0.5 : -0.7, n ? 1.5 : 1.1 * h, n ? -1.6 : -0.9);
        hand.g.scale.setScalar(h);
        top.x = stand.position.x;
        top.z = stand.position.z + 0.4;
        top.top = stand.position.y + 5.2 * h;
        roof.position.set(0, n ? 8.4 : 7, -1);
        basin.position.set(stand.position.x, n ? 0.45 : 0, stand.position.z + 0.2);
        elephant.group.scale.setScalar(n ? 0.5 : 0.76);
        elephant.place(...n ? [-2.6, 4.3, 0.35] : [-5.2, 0.5, 0.45]);
        elephant.brush.visible = false;
        hands.layout(n ? { shaker: [2, 3.6], apple: [-0.4, 3.9], knob: [1.15, 3.9], phone: [2.75, 3.9], uv: [2.3, 0.8], sponge: [1.7, 4.2] } : { shaker: [3.6, 1.6], apple: [2.1, 1.7], knob: [3.9, 1.5], phone: [5.6, 1.7], uv: [3.6, 0.2], sponge: [3.2, 1.9] });
        for (const k of KEYS) things[k].scale.setScalar(n ? 0.8 : 1);
        uv.scale.setScalar(n ? 0.95 : 1.1);
        const D = n ? [[-1.7, 1.2, 0.62, 2.6], [1.7, 1.2, 0.62, 2.6], [0.3, 3.6, 0.72, 0]] : [[-1.9, -0.4, 0.95, 0], [1.6, -0.4, 0.95, 0], [5, -0.2, 1.05, 0]];
        D.forEach(([x, z, k, y], i) => {
          dishes.put(i, x, z, k);
          dishes.D[i].o.position.y = y;
        });
        dishes.words(n ? 1.7 : 1);
        tool();
        lay(true);
      },
      leave() {
        elephant.brush.visible = true;
        elephant.group.scale.setScalar(1);
        stage.dim = 0;
        stage.lampPower = 0;
        sound.hiss(0, 900);
        S.over = S.phase !== "powder";
      },
      frame: (n) => ({ tall: n ? 11 : 8.4, wide: n ? 8.6 : 15, lift: n ? 5 : 3.6, z: n ? 0 : -0.3, ph: n ? 0.2 : 0.16 }),
      tick(dt, t) {
        const f = Math.min(dt, 0.05), p = S.phase;
        if (S.over) {
          S.over = false;
          begin();
        }
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        dust.visible = S.dusting > 0;
        if (dust.visible) {
          for (let i = 0; i < 120; i++) {
            const u = (rnd2(i) + t * 1.5) % 1;
            dust.setMatrixAt(i, M.compose(P.set(top.x + (rnd2(i + 0.3) - 0.5) * mix2(0.5, 3.2, u), mix2(top.top + 0.5, stand.position.y + 0.5, u), top.z + 0.2 + (rnd2(i + 0.7) - 0.5) * 0.8), q0, s1.setScalar(0.022 + 0.025 * rnd2(i + 0.5))));
          }
          dust.instanceMatrix.needsUpdate = true;
          sound.hiss(0.05, 3200);
        } else if (p === "powder") sound.hiss(0, 900);
        if (S.fly) {
          const F = S.fly, it = items[F.k], m = things[F.k], a = F.t;
          F.t += f / 1.5;
          const u = F.t < 0.5 ? ease2(clamp2(F.t / 0.42, 0, 1)) : 1 - ease2(clamp2((F.t - 0.58) / 0.42, 0, 1));
          m.position.set((stand.position.x + 0.05 - it.home.x) * u, (stand.position.y + 1 - it.home.y) * u + Math.sin(u * Math.PI) * 0.5, (stand.position.z + 1.45 - it.home.z) * u);
          if (a < 0.5 && F.t >= 0.5) {
            sound.pop(180, 0.14, 0.7);
            S.touched.push(F.k);
          }
          if (F.t >= 1) {
            m.position.set(0, 0, 0);
            S.fly = null;
            if (S.touched.length === 3) go("guess");
            refresh();
          }
        }
        const on = dark();
        S.uv += ((on ? 1 : 0) - S.uv) * damp2(on ? 3 : 6, f);
        if (S.uv < 3e-3) S.uv = 0;
        stage.dim = on ? 0.92 : 0;
        hand.U.uvp.value = S.uv;
        hand.U.dust.value = p === "powder" || p === "touch" ? 0.12 : 0;
        uv.userData.on(S.uv);
        uv.userData.btn.material.emissiveIntensity = p === "lamp" || p === "lamp2" ? 0.6 + 0.5 * Math.sin(t * 5) : 0;
        for (const k of KEYS) things[k].userData.glow(S.touched.includes(k) ? S.uv : 0);
        stage.lamp.color.set("#5a35ff");
        stage.lampAt(items.uv.home.x - 1.4, 4.4, 2.6);
        stage.lampPower = S.uv * 0.55;
        if (on && Math.random() < f * 0.8) sound.pop(90, 0.015, 1.05);
        if (p === "wash") {
          let rubs = false;
          if (hands.held === sponge) rubs = scrub(sponge.pos, f);
          else last.set(9, 9, 9);
          if (S.auto) {
            const A = S.auto, N = PATH.length - 1;
            A.t += f / (S.soap ? 9 : 6);
            let way = Math.min(0.9999, A.t) * LONG, i = 0;
            while (i < N - 1 && way > STEPS[i]) way -= STEPS[i++];
            const u = Math.min(1, way / STEPS[i]);
            P.set(mix2(PATH[i][0], PATH[i + 1][0], u), mix2(PATH[i][1], PATH[i + 1][1], u), 0.3);
            if (A.last === void 0) {
              A.last = 1;
              last.copy(P);
            }
            const d = P.distanceTo(last), n = Math.max(1, Math.ceil(d / 0.2));
            for (let j = 1; j <= n; j++) hand.rub(mix2(last.x, P.x, j / n), mix2(last.y, P.y, j / n), f * 15 / n, 0.58, S.soap ? 0 : KEEPS, S.soap);
            last.copy(P);
            S.secs += f * AIM / (S.soap ? 9 : 6);
            S.tick -= f;
            if (S.tick <= 0) {
              S.tick = 0.12;
              sound.pop(400 + Math.random() * 400, 0.03, 1.5);
            }
            ghost.visible = true;
            hand.g.localToWorld(P);
            ghost.position.set(P.x + 0.1 * Math.sin(t * 22), P.y - 0.4, P.z + 0.55);
            if (A.t >= 1) {
              S.auto = null;
              ghost.visible = false;
              refresh();
            }
          }
          sponge.g.visible = !S.auto;
          const sec = Math.floor(S.secs);
          if (sec !== S.sec) {
            S.sec = sec;
            if (sec === AIM) {
              sound.note(784, 0.12, 0.8);
              S.joy = 0.8;
            }
            refresh();
          }
          void rubs;
        } else ghost.visible = false;
        if (p === "rinse") {
          const u = clamp2(S.t / 2.2, 0, 1);
          hand.rinse(u);
          sound.hiss(0.13 * (1 - ease2(clamp2(S.t - 2, 0, 1))), 1300);
          if (S.t > 2.9) {
            S.left = hand.left;
            S.tries++;
            go("lamp2");
          }
        } else if (!S.dusting && p !== "powder") sound.hiss(0, 900);
        drops.visible = p === "rinse" && S.t < 2.7;
        if (drops.visible) {
          for (let i = 0; i < 130; i++) {
            const u = (rnd2(i) + t * (1.5 + rnd2(i + 0.6) * 0.5)) % 1;
            drops.setMatrixAt(i, M.compose(P.set(stand.position.x - 0.3 + (rnd2(i + 0.2) - 0.5) * 3.4, mix2(7.4, 0.7, u), stand.position.z + 0.2 + (rnd2(i + 0.4) - 0.3) * 1.2), q0, s1.set(0.035, 0.13 + 0.1 * u, 0.035)));
          }
          drops.instanceMatrix.needsUpdate = true;
        }
        hand.tick(t);
        const wash = p === "wash" || p === "rinse" || p === "lamp2", gone = p === "grow" || p === "done";
        basinK = calm2 ? +wash : clamp2(basinK + f * (wash ? 2.6 : -3.4), 0, 1);
        basin.visible = basinK > 0.01;
        basin.scale.setScalar(Math.max(1e-3, ease2(basinK) * (narrow ? 0.8 : 1)));
        handK = calm2 ? +!gone : clamp2(handK + f * (gone ? -3 : 3), 0, 1);
        stand.visible = handK > 0.01;
        stand.scale.setScalar(Math.max(1e-3, ease2(handK)));
        dishK = calm2 ? +gone : clamp2(dishK + f * (gone ? 2 : -4), 0, 1);
        dishes.g.visible = dishK > 0.01;
        dishes.g.scale.setScalar(Math.max(1e-3, ease2(dishK)));
        if (p === "reveal" && S.t > 2.2) go("spread");
        if (p === "check" && S.t > 1.7) {
          go("judge");
          if (S.left < 0.03) {
            S.joy = 2;
            sound.note(1047, 0.12, 1.2);
          }
        }
        if (gone && dishK > 0.5) {
          if (p === "grow") S.days = Math.min(3, Math.max(0, S.t - 0.7) / 5 * 3);
          const d = Math.floor(S.days * 24);
          if (d !== S.day) {
            const mine = spots(S.left), a = dishes.set(0, "Not washed", DIRTY, S.days), b = dishes.set(1, "Only water", WATER, S.days), c = dishes.set(2, S.soap ? "Your washed hand" : "You, only water", mine, S.days);
            if (S.sum !== a + b + c) {
              S.sum = a + b + c;
              if (p === "grow") sound.pop(500 + S.days * 200 + Math.random() * 80, 0.025, 1.3);
            }
            S.day = d;
            refresh();
          }
          if (p === "grow" && S.t > 6.8) finish();
        }
        const H = hands.held || hands.busy;
        if (H) look.copy(H.pos).setY(H.pos.y + 1);
        else if (S.fly) look.copy(stand.position).setY(3);
        else if (p === "guess" || p === "judge") look.copy(stage.camera.position);
        else if (gone) look.set(2, 2, 1);
        else look.set(stand.position.x, 3.4, 1);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : p === "reveal" || p === "spread" ? 0.8 : p === "wash" && S.secs > 1 ? 0.3 : 0, look, quiet: !!S.fly || !!S.auto || p === "rinse" || p === "reveal" || p === "check" || p === "grow" };
      },
      hint() {
        const p = S.phase;
        if (p === "done") return res.say;
        if (p === "wash") return S.secs < 0.3 ? S.soap ? "Wash the hand! Rub the sponge over it, everywhere." : "This time without soap. Rub the hand with the wet sponge." : S.secs < AIM ? `Keep rubbing! ${Math.max(1, AIM - Math.floor(S.secs))} seconds to go.` : "Twenty seconds! Did you get every place?";
        if (p === "judge") {
          const m = parts();
          return clean() >= 97 ? `${clean()} % clean! Almost nothing glows any more.` : !S.soap ? `Only ${clean()} % clean. Water alone cannot take the rest.` : `${clean()} % clean.` + (m.length ? ` Still glowing: ${m.slice(0, 2).map((w) => w.toLowerCase()).join(", ")}.` : " A little is left here and there.");
        }
        return { powder: "Germs are too small to see. This powder will show us where they go.", touch: S.touched.length ? "And touch the next thing." : "Now the hand touches things. Press one of them.", guess: "You see nothing. Where are the germs now?", lamp: "Switch on the UV lamp and look!", reveal: "The room gets dark…", spread: S.bet === 1 ? "You guessed it! Everything the hand touched has germs now." : "Surprise! Everything the hand touched has germs now.", rinse: "The water takes the foam away, and the germs in it.", lamp2: "It looks clean. Is it? Check it with the UV lamp.", check: "The room gets dark…", grow: `Day ${Math.min(3, Math.floor(S.days) + 1)}. What was left on the hands grows in warm dishes.` }[p];
      },
      buttons() {
        const p = S.phase, b = (label2, go2, main) => ({ label: label2, go: go2, main });
        if (p === "done") return [b("Try only water", () => begin({ again: true, soap: false })), b("Wash once more", () => begin({ again: true })), b("Show the result", () => ui.ending.reopen(), true)];
        if (p === "guess") return ["Only on the hand", "On everything it touched", "They are gone"].map((l, i) => b(l, bet(i)));
        if (p === "spread") return [b("Wash the hand", () => go("wash"), true)];
        if (p === "wash" && !S.auto && S.secs >= 5) return [b("Rinse", () => go("rinse"), S.secs >= AIM)];
        if (p === "judge") return [...S.left > 0.03 && S.soap ? [b("Wash again", () => {
          S.secs = 0;
          go("wash");
        })] : [], b("Let the rest grow", () => go("grow"), true)];
        return [];
      },
      step() {
        const p = S.phase, n = { powder: 1, touch: 2, guess: 3, lamp: 3, reveal: 3, spread: 3, wash: 4, rinse: 4, lamp2: 5, check: 5, judge: 5, grow: 6 }[p];
        return p === "done" ? null : S.again ? [n - 3, 3] : [n, 6];
      },
      restart: () => ["touch", "lamp", "lamp2"].includes(S.phase) && !S.fly && !hands.busy ? () => begin({ again: S.again, soap: S.soap }) : null,
      done: () => S.phase === "guess" ? "What do you think? Press one of the answers." : S.phase === "wash" && !S.auto ? "Press Rinse when you are ready." : "Nothing to do yet. Just watch.",
      finish() {
        if (S.phase !== "done" || !res) return null;
        const bar = (name, v, fill, main) => ({ name, v, text: String(v), fill, main });
        return { id: res.id, n: res.n, unit: "%", label: "clean under the UV lamp", say: res.say, bars: [bar("Not washed", DIRTY, "#ff8f7a"), bar("Only water", WATER, "#8fc7ff"), ...S.soap ? [bar("Your hand", res.spots, GLOW, true)] : best.soap !== void 0 ? [bar("Your best with soap", best.soap, GLOW)] : []], ask: ASK[(res.id - 1) % ASK.length], learned: LEARNED, next: [{ title: "Try only water", blurb: "Rub as long as you like. Is it enough?", thumb: "assets/germs-water.jpg", go: () => begin({ again: true, soap: false }) }, { title: "How does soap do it?", blurb: "Look at your skin from very near", thumb: "assets/germs-soap.jpg", go: () => ui.film() }, { title: "Rice on a chessboard", blurb: "What happens when something doubles again and again?", thumb: "assets/rice.jpg", go: () => {
          location.hash = "rice";
        } }] };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(-3, 5, 1, 50);
      },
      stats: () => [[S.phase === "wash" || S.secs ? Math.floor(S.secs) + " s" : "–", "washed"], [["judge", "grow", "done"].includes(S.phase) ? clean() + " %" : "?", "clean"], [String(1 + S.touched.length), S.touched.length ? "things with germs" : "thing with germs"]],
      chart: {
        empty: "Every washed hand is listed here.",
        count: () => runs.length,
        canUndo: () => !!cleared,
        clear() {
          if (cleared) {
            runs = cleared;
            cleared = null;
          } else {
            cleared = runs;
            runs = [];
          }
          store.set("germs", runs);
        },
        html: () => [...runs].reverse().map((r) => {
          const c = clamp2(+r.c || 0, 0, 100);
          return `<li><div class="t"><span>${r.k === "water" ? "Only water" : "With soap"}, ${clamp2(+r.s || 0, 0, 999)} seconds</span><b>${c} %</b></div><div class="bar"><i style="width:${c}%;background:${r.k === "water" ? "#8fc7ff" : GLOW}"></i></div></li>`;
        }).join("")
      },
      debug: { S, begin, go, hand, dishes, finish }
    };
    function lay(now) {
      const p = S.phase, k = p === "powder" ? ["shaker"] : p === "touch" || p === "guess" ? KEYS : p === "lamp" || p === "reveal" || p === "spread" ? narrow ? [...KEYS, "uv"] : [...KEYS, "uv"] : p === "wash" ? ["sponge"] : ["lamp2", "check", "judge"].includes(p) ? ["uv"] : [], id = k.join();
      if (id === table && !now) return;
      table = id;
      hands.only(k, now);
      refresh();
    }
    return lab;
  }
};
export {
  germs_lab_default as default
};
