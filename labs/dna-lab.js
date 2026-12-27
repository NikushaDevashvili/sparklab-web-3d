// app/labs/dna-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, calm as calm2, store } from "../core/util.js";
import { liquid, column, mesh as mesh2, paint as paint2, makeJug, makeReagentBottle, makeIceBath, makeBeaker } from "../core/kit.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";
import { label as label2 } from "../core/rice.js";

// app/core/dna.js
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { V, clamp, mix, ease, damp, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, vessel, FONT } from "../core/kit.js";
import { label } from "../core/rice.js";
import { ORDER, PAIR, GAPS } from "./dna-bio.js";
var rnd = (i) => {
  const v = Math.sin(i * 91.7 + 4.3) * 43758.5453;
  return v - Math.floor(v);
};
var dye = (g, f) => {
  g = g.index ? g.toNonIndexed() : g;
  const P = g.attributes.position, a = new Float32Array(P.count * 3), c = new T.Color();
  for (let i = 0; i < P.count; i++) {
    f(c, P.getX(i), P.getY(i), P.getZ(i));
    c.toArray(a, i * 3);
  }
  g.setAttribute("color", new T.BufferAttribute(a, 3));
  g.deleteAttribute("uv");
  return g;
};
var HUE = { A: "#ff5a4f", T: "#ffc52e", C: "#2f86ff", G: "#22b573" };
var TALL = vessel({ top: 4.7, out: [[0, 0.02], [1.12, 0.02, 0.1]], inn: [[0.94, 0.2], [0.98, 4.4], [1.03, 4.7]] });
var berryG = null;
var berry = () => berryG ||= (() => {
  const R = (y) => 0.5 * Math.sin(Math.PI * Math.pow(clamp(y, 0, 1), 0.62)) ** 0.8 * (1 - 0.05 * y), pts = [];
  for (let i = 0; i <= 14; i++) {
    const y = i / 14;
    pts.push(new T.Vector2(Math.max(1e-3, R(y)), (y - 0.5) * 1.25));
  }
  const a = new T.Color("#c4041c"), b = new T.Color("#f0263a"), w = new T.Color("#ffb9a0"), L = [dye(new T.LatheGeometry(pts, 22), (c, x, y) => c.lerpColors(a, b, clamp(y + 0.5, 0, 1)).lerp(w, clamp((y - 0.5) * 5, 0, 0.55)))];
  for (let r = 0; r < 6; r++) for (let k = 0, n = [5, 8, 10, 11, 10, 7][r]; k < n; k++) {
    const y = 0.14 + r * 0.14, t = (k + r * 0.5) / n * 6.283, q = R(y), s = new T.OctahedronGeometry(0.036, 0).scale(0.75, 1.25, 0.5).rotateY(-t + Math.PI / 2).translate(Math.cos(t) * q, (y - 0.5) * 1.25, Math.sin(t) * q);
    L.push(dye(s, (c) => c.set("#ffd76a")));
  }
  const g = mergeGeometries(L);
  g.computeVertexNormals();
  return g;
})();
var makeBerry = (s = 1) => {
  const m = mesh(berry(), new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, clearcoat: 0.7 }));
  m.scale.setScalar(s);
  return m;
};
var W = 3.3;
var H = 3.5;
function makeBag() {
  const g = new T.Group(), back = mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ color: "#dfe9ee", roughness: 0.5 }), 0, 0, -0.02, g);
  back.castShadow = false;
  const A = 44, N = 11, pos = [0, 0, 0], ix = [], col = [], c = new T.Color(), deep = new T.Color("#8f0716"), red = new T.Color("#e01832"), base = [[0, 0, 1]];
  for (let r = 1; r <= N; r++) for (let a = 0; a < A; a++) {
    const t = a / A * 6.283, q = r / N, k = (Math.abs(Math.cos(t)) ** 3.2 + Math.abs(Math.sin(t)) ** 3.2) ** (-1 / 3.2) * (1 + 0.05 * Math.sin(t * 5 + 1) + 0.03 * Math.sin(t * 9));
    base.push([Math.cos(t) * q * k * 1.42, Math.sin(t) * q * k * 1.22 - 0.22, 1 - q ** 5]);
    pos.push(0, 0, 0);
  }
  for (let a = 0; a < A; a++) ix.push(0, 1 + a, 1 + (a + 1) % A);
  for (let r = 1; r < N; r++) for (let a = 0; a < A; a++) {
    const i = 1 + (r - 1) * A + a, j = 1 + (r - 1) * A + (a + 1) % A;
    ix.push(i, i + A, j, j, i + A, j + A);
  }
  base.forEach(([x, y], i) => {
    c.lerpColors(deep, red, clamp(0.62 + 0.2 * Math.sin(x * 4.3 + y * 2.1 + 2 * Math.sin(y * 3)) + (rnd(i) - 0.5) * 0.8, 0, 1));
    col.push(c.r, c.g, c.b);
  });
  const G = new T.BufferGeometry();
  G.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  G.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  G.setIndex(ix);
  const jelly = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.1 }), pulp = mesh(G, jelly, 0, 0, 0, g);
  pulp.frustumCulled = false;
  const berries = [[-0.74, 0.42, 0.3], [0.76, 0.46, -0.3], [0.04, -0.72, 1.9]].map(([x, y, r], i) => {
    const m2 = makeBerry(1.22);
    m2.position.set(x, y, 0.46);
    m2.rotation.z = r;
    g.add(m2);
    return { m: m2, x, y, k: 0, to: 0, i };
  });
  const foam = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshPhysicalMaterial({ color: "#ffd3da", roughness: 0.15, clearcoat: 1 }), 46), M = new T.Matrix4(), q0 = new T.Quaternion(), p = V(), s = V();
  foam.frustumCulled = false;
  foam.visible = false;
  g.add(foam);
  const film2 = mesh(new T.PlaneGeometry(W, H, 8, 8), new T.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.12, envMapIntensity: 1.2, map: print(512, 544, (q, w, h) => {
    q.clearRect(0, 0, w, h);
    q.fillStyle = "rgba(235,248,255,.10)";
    q.fillRect(0, 0, w, h);
    q.strokeStyle = "rgba(255,255,255,.75)";
    q.lineWidth = 9;
    q.strokeRect(8, 8, w - 16, h - 16);
    q.fillStyle = "rgba(38,132,214,.92)";
    q.fillRect(8, 40, w - 16, 20);
    q.fillStyle = "rgba(255,255,255,.55)";
    q.fillRect(8, 44, w - 16, 4);
    q.lineCap = "round";
    for (const [x, y, X, Y, W2] of [[60, 130, 40, 330, 12], [92, 150, 80, 260, 6], [440, 120, 470, 270, 9], [400, 470, 470, 420, 8]]) {
      q.strokeStyle = "rgba(255,255,255,.5)";
      q.lineWidth = W2;
      q.beginPath();
      q.moveTo(x, y);
      q.quadraticCurveTo((x + X) / 2 + 14, (y + Y) / 2, X, Y);
      q.stroke();
    }
  }) }), 0, 0, 0.02, g);
  {
    const P2 = film2.geometry.attributes.position;
    for (let i = 0; i < P2.count; i++) {
      const x = P2.getX(i) / W * 2, y = P2.getY(i) / H * 2;
      P2.setZ(i, 0.04 + 1 * (1 - x ** 4) * (1 - (y + 0.12) ** 4 > 0 ? 1 - (y + 0.12) ** 4 : 0));
    }
    film2.geometry.computeVertexNormals();
  }
  film2.castShadow = false;
  film2.renderOrder = 3;
  let m = 0, live = 1, soap = 0, dents = [], flat = 1;
  const pink = new T.Color("#ffb3bd"), plain = new T.Color("#ffffff"), P = G.attributes.position;
  const B = {
    g,
    berries,
    get mash() {
      return m;
    },
    soap: 0,
    press(b, x = b.x, y = b.y) {
      b.to = Math.min(1, b.to + 1 / 3);
      dents.push({ x, y, t: 0 });
      if (dents.length > 5) dents.shift();
      live = 1.4;
    },
    shake() {
      dents.push({ x: (Math.random() - 0.5) * 1.6, y: -0.3 + (Math.random() - 0.5), t: 0 });
      live = 1.4;
    },
    reset(full) {
      for (const b of berries) {
        b.k = b.to = full ? 1 : 0;
      }
      m = full ? 1 : 0;
      soap = B.soap = 0;
      dents = [];
      live = 0.2;
      film2.scale.z = 1;
    },
    tick(dt) {
      let sum = 0;
      for (const b of berries) {
        b.k += (b.to - b.k) * damp(11, dt);
        if (Math.abs(b.to - b.k) < 2e-3) b.k = b.to;
        sum += b.k;
        const k = b.k, z = 1 - 0.93 * k;
        b.m.visible = k < 0.985;
        b.m.scale.set(1.22 * (1 + 0.55 * k), 1.22 * (1 + 0.3 * k), 1.22 * z);
        b.m.position.z = 0.56 * z + 0.02;
      }
      const was = m, ws = soap;
      m = sum / 3;
      soap += (B.soap - soap) * damp(1.6, dt);
      live = Math.max(0, live - dt);
      if (!live && Math.abs(was - m) < 1e-5 && Math.abs(ws - soap) < 1e-4) return;
      for (const d of dents) d.t += dt;
      dents = dents.filter((d) => d.t < 1.3);
      const grow = 0.42 + 0.58 * Math.sqrt(m), h = 0.46 * Math.sqrt(m);
      pulp.visible = m > 0.02;
      for (let i = 0; i < base.length; i++) {
        const [x, y, e] = base[i], X = x * grow, Y = y * grow;
        let z = h * e * (1 + 0.12 * Math.sin(x * 5.1 + y * 2.7) + 0.09 * Math.sin(y * 7.9 - x * 3.3));
        for (const d of dents) {
          const u = (X - d.x) ** 2 + (Y - d.y) ** 2;
          z -= e * 0.34 * Math.exp(-u * 3.2) * Math.cos(d.t * 15 - Math.sqrt(u) * 4) * Math.exp(-d.t * 4) * (calm ? 0.3 : 1);
        }
        P.setXYZ(i, X, Y, Math.max(0.01, z));
      }
      P.needsUpdate = true;
      G.computeVertexNormals();
      jelly.color.lerpColors(plain, pink, soap * 0.8);
      foam.visible = soap > 0.02;
      if (foam.visible) {
        for (let i = 0; i < 46; i++) {
          const a = rnd(i) * 2.7 - 1.35, r = 0.03 + rnd(i + 0.4) * 0.09;
          foam.setMatrixAt(i, M.compose(p.set(a, 0.62 + rnd(i + 0.7) * 0.42 - Math.abs(a) * 0.12, 0.3 + rnd(i + 0.2) * 0.24), q0, s.setScalar(r * clamp(soap * 2.4 - rnd(i + 0.9), 0, 1) || 1e-4)));
        }
        foam.instanceMatrix.needsUpdate = true;
      }
    }
  };
  B.reset(false);
  B.tick(0.01);
  return B;
}
function makeEasel() {
  const g = new T.Group(), wood = paint("#a9713d", { roughness: 0.5 });
  mesh(box(W + 0.7, H + 0.7, 0.22, 0.06), wood, 0, 0, -0.16, g);
  mesh(box(W + 0.7, 0.22, 0.8, 0.05), wood, 0, -H / 2 - 0.24, 0.2, g);
  const leg = mesh(box(0.3, 3.2, 0.2, 0.05), wood, 0, -0.5, -1.1, g);
  leg.rotation.x = 0.62;
  return g;
}
function makeCard() {
  const g = new T.Group();
  mesh(box(3.5, 5.3, 0.1, 0.03), paint("#15181d", { roughness: 0.85 }), 0, 2.65, 0, g);
  mesh(box(1.6, 0.14, 0.9, 0.04), paint("#8a5a30"), 0, 0.07, 0.1, g);
  return g;
}
function makeFunnel() {
  const g = new T.Group(), m = new T.MeshPhysicalMaterial({ color: "#f7f2e6", roughness: 0.9, side: T.DoubleSide }), P = [[0.12, 0.05], [1.35, 1.35], [1.4, 1.38]];
  mesh(new T.LatheGeometry(P.map((p) => new T.Vector2(...p)), 28), m, 0, 0, 0, g);
  const rim = mesh(new T.TorusGeometry(1.4, 0.06, 10, 44), paint("#2684d6", { roughness: 0.35 }), 0, 1.38, 0, g);
  rim.rotation.x = Math.PI / 2;
  const mush = mesh(new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), paint("#a80f22", { roughness: 0.3, clearcoat: 0.8 }), 0, 0.5, 0, g);
  g.userData.fill = (k) => {
    mush.visible = k > 0.02;
    const y = 0.12 + k * 0.85;
    mush.position.y = y;
    mush.scale.setScalar(0.12 + (y - 0.05) * 0.93);
  };
  g.userData.fill(0);
  return g;
}
function makeStick() {
  const g = new T.Group(), w = paint("#d9b27c", { roughness: 0.75 });
  mesh(new T.CylinderGeometry(0.06, 0.05, 5, 10), w, 0, 2.5, 0, g);
  const t = mesh(box(1, 0.16, 0.12, 0.04), paint("#d8232f", { roughness: 0.4 }), 0, 4.95, 0, g);
  void t;
  g.userData = { mouth: 0.1, hit: [0.6, 5] };
  return g;
}
function makeThreads(count = 84) {
  const S = 22, R = 4, n = count * (S + 1) * R, a = new Float32Array(n * 3), b = new Float32Array(n * 3), ix = [];
  let i = 0;
  for (let k = 0; k < count; k++) for (let s = 0; s <= S; s++) for (let r = 0; r < R; r++, i++) {
    a.set([s / S, r / R * 6.283, k], i * 3);
    b.set([rnd(k + 0.1), rnd(k + 0.4), rnd(k + 0.8)], i * 3);
    if (s < S) {
      const o2 = k * (S + 1) * R + s * R, q = (r + 1) % R;
      ix.push(o2 + r, o2 + q, o2 + R + r, o2 + q, o2 + R + q, o2 + R + r);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(a, 3));
  g.setAttribute("normal", new T.BufferAttribute(new Float32Array(n * 3).fill(0.577), 3));
  g.setAttribute("seed", new T.BufferAttribute(b, 3));
  g.setIndex(ix);
  const U = { grow: { value: 0 }, wind: { value: 0 }, spin: { value: 0 }, tt: { value: 0 }, low: { value: 1.5 }, len: { value: 1.6 }, fat: { value: 1 } }, m = new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.35, emissive: "#dfeaff", emissiveIntensity: 0.32 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
attribute vec3 seed;uniform float grow,wind,spin,tt,low,len,fat;
vec3 path(float u,vec3 s){float g=clamp(grow*1.6-s.z*.6,0.,1.),a=s.x*6.2832,r=.10+.68*sqrt(s.y);
 vec3 f=vec3(cos(a)*r,low-.12+u*len*(.45+.75*s.z)*g,sin(a)*r);f.x+=(.17*sin(u*6.+s.y*40.+tt*.7)+.09*sin(u*13.+s.x*50.-tt*.5))*g;f.z+=(.17*cos(u*5.+s.z*40.+tt*.6)+.08*cos(u*12.+s.y*30.))*g;f.xz*=min(1.,.86/max(length(f.xz),.001));
 float w=smoothstep(0.,1.,clamp(wind*1.7-s.z*.7,0.,1.)),q=a+u*(9.+7.*s.y)+spin,R=.09+.20*s.y+.05*sin(u*9.+s.x*30.);vec3 h=vec3(cos(q)*R,low+.02+(s.z*.55+u*.55)*len*.75,sin(q)*R);
 float ang=(1.-w)*w*3.;vec3 o=mix(f,h,w);o.xz=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*o.xz;return o;}`).replace("#include <beginnormal_vertex>", `vec3 c0=path(position.x,seed),c1=path(position.x+.02,seed),tg=normalize(c1-c0+vec3(0.,.0001,0.)),n1=normalize(cross(tg,vec3(.31,.1,.94))),n2=cross(tg,n1);vec3 objectNormal=n1*cos(position.y)+n2*sin(position.y);`).replace("#include <begin_vertex>", `float th=(.014+.012*seed.y)*fat*min(1.,grow*3.)*(1.-.75*pow(position.x,4.));vec3 transformed=c0+objectNormal*th;`);
  };
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.userData.fit = false;
  o.visible = false;
  o.userData.u = U;
  o.userData.few = (f) => g.setDrawRange(0, f ? ix.length * 0.55 | 0 : Infinity);
  return o;
}
function makeHelix() {
  const g = new T.Group(), N = ORDER.length, STEP = 0.5, RAD = 1.15, bead = new T.InstancedMesh(new T.IcosahedronGeometry(0.17, 2), paint("#e9eef6", { roughness: 0.3, clearcoat: 0.6 }), N * 4 + 4), half = new T.InstancedMesh(new T.CylinderGeometry(0.115, 0.115, 1, 10).rotateZ(Math.PI / 2), paint("#ffffff", { roughness: 0.35, clearcoat: 0.5 }), N * 2), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = V(), s = V(1, 1, 1), one = V(1, 1, 1), c = new T.Color();
  for (const m of [bead, half]) {
    m.frustumCulled = false;
    m.castShadow = true;
    g.add(m);
  }
  const disc = {};
  for (const l of "ATCG?") {
    const m = new T.InstancedMesh(new T.CircleGeometry(0.25, 26), new T.MeshBasicMaterial({ toneMapped: false, map: print(128, 128, (x, w) => {
      x.fillStyle = l === "?" ? "#ffffff" : "#1d1a24";
      x.fillRect(0, 0, w, w);
      x.fillStyle = l === "?" ? "#c8102e" : HUE[l];
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.font = `800 92px ${FONT}`;
      x.fillText(l, w / 2, w / 2 + 7);
    }) }), N * 2);
    m.frustumCulled = false;
    g.add(m);
    disc[l] = m;
  }
  const right = ORDER.map((l, i) => GAPS.includes(i) ? null : PAIR[l]), pop = ORDER.map(() => 0);
  let tw = 0, turn = 0, up = 0;
  const E = {
    g,
    right,
    twist: 0,
    want: 0,
    at: -1,
    up: 0,
    reset(full) {
      right.forEach((_, i) => {
        right[i] = !full && GAPS.includes(i) ? null : PAIR[ORDER[i]];
        pop[i] = 0;
      });
      E.at = -1;
    },
    fill(i) {
      right[i] = PAIR[ORDER[i]];
      pop[i] = 1;
    },
    spot: (i, out) => g.localToWorld(out.set(0.62, (N / 2 - 0.5 - i) * STEP, 0.2)),
    now(t, u) {
      tw = E.twist = t;
      up = E.up = u;
    },
    tick(dt, t) {
      tw += (E.twist - tw) * damp(2.4, dt);
      up += (E.up - up) * damp(3.2, dt);
      g.visible = up > 0.01;
      if (!g.visible) return;
      g.scale.setScalar((E.size || 1) * up);
      if (E.twist > 0.5) {
        if (!calm) turn += dt * 0.75 * tw;
      } else turn += (Math.round(turn / Math.PI / 2) * Math.PI * 2 - turn) * damp(3, dt);
      const flat = 1 - clamp((tw - 0.05) * 5, 0, 1);
      let b = 0;
      const cnt = { A: 0, T: 0, C: 0, G: 0, "?": 0 };
      const place = (y, sg, ang) => p.set(Math.cos(ang) * RAD * sg, y, -Math.sin(ang) * RAD * sg);
      for (let k = 0; k < N * 2 + 2; k++) {
        const i = (k - 0.5) / 2, y = (N / 2 - 0.5 - i) * STEP, ang = turn + i * 0.56 * tw;
        for (const sg of [-1, 1]) if (b < bead.count) {
          place(y, sg, ang);
          bead.setMatrixAt(b++, M.compose(p, q.identity(), one));
        }
      }
      for (let i = 0; i < N; i++) {
        const y = (N / 2 - 0.5 - i) * STEP, ang = turn + i * 0.56 * tw;
        pop[i] = Math.max(0, pop[i] - dt * 1.6);
        for (const sg of [-1, 1]) {
          const j = i * 2 + (sg > 0 ? 1 : 0), l = sg < 0 ? ORDER[i] : right[i], k = l ? 1 : 1e-4;
          p.set(Math.cos(ang) * RAD * 0.5 * sg, y, -Math.sin(ang) * RAD * 0.5 * sg);
          half.setMatrixAt(j, M.compose(p, q.setFromEuler(e.set(0, ang, 0)), s.set(RAD * 0.97 * k, k * (1 + pop[i] * 0.6), k * (1 + pop[i] * 0.6))));
          half.setColorAt(j, c.set(l ? HUE[l] : "#fff").multiplyScalar(1 + pop[i] * 0.8));
          if (flat > 0.02) {
            const L = l || "?", m = disc[L], a = (l ? 1 : E.at === i ? 1.12 + 0.14 * Math.sin(t * 5) : 0.8) * flat * (1 + pop[i] * 0.4);
            m.setMatrixAt(cnt[L]++, M.compose(p.set(p.x * 1.02, y, 0.22), q.identity(), s.setScalar(a)));
          }
        }
      }
      bead.instanceMatrix.needsUpdate = half.instanceMatrix.needsUpdate = half.instanceColor.needsUpdate = true;
      for (const L in disc) {
        disc[L].count = cnt[L];
        disc[L].visible = cnt[L] > 0;
        disc[L].instanceMatrix.needsUpdate = true;
      }
    }
  };
  E.reset(false);
  g.userData.fit = false;
  g.traverse((o) => {
    o.userData.fit = false;
  });
  return E;
}
function createCellFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.9;
  s.add(stage.makeSky([0.3, 0.13, 0.2], 5));
  const sun = new T.DirectionalLight("#ffe9c8", 2.5);
  sun.position.set(-5, 8, 9);
  s.add(sun);
  const MAX = 620, balls = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), new T.MeshStandardMaterial({ roughness: 0.38 }), MAX), tails = new T.InstancedMesh(new T.CylinderGeometry(0.4, 0.4, 1, 6), new T.MeshStandardMaterial({ roughness: 0.5 }), 360), wall = new T.InstancedMesh(box(1, 0.34, 0.5, 0.1), new T.MeshStandardMaterial({ color: "#7fae4c", roughness: 0.6 }), 26), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = V(), z = V(), c = new T.Color();
  for (const m of [balls, tails, wall]) {
    m.frustumCulled = false;
    s.add(m);
  }
  for (let i = 0; i < MAX; i++) balls.setColorAt(i, c.set("#fff"));
  for (let i = 0; i < 360; i++) tails.setColorAt(i, c.set("#fff"));
  const thr = makeThreads(60), U = thr.userData.u;
  thr.visible = true;
  const wool = new T.Group();
  wool.add(thr);
  s.add(wool);
  const hx = makeHelix();
  hx.reset(true);
  hx.now(1, 0);
  s.add(hx.g);
  hx.g.visible = false;
  const tags = ["Wall", "Skin of fat", "DNA", "Soap", "Salt", "Cold alcohol"].map((t) => {
    const l = label(0.95, 512, 60).say(t);
    s.add(l);
    l.visible = false;
    return l;
  }), tag = (i, on, x, y) => {
    tags[i].visible = on;
    tags[i].position.set(x, y, 2);
  };
  const coil = (i) => {
    const u = i / 150, a = i * 0.52, r = 0.95 * Math.sqrt(0.08 + 0.92 * Math.abs(Math.sin(i * 0.137 + 1)));
    return [Math.cos(a) * r, Math.sin(a * 1.13) * r, 0.3 * Math.sin(i * 0.31), u];
  };
  const F2 = (v, d) => clamp(v / d, 0, 1), LIP = 62, NUC = 32;
  let mt = 0, nb = 0, nl = 0;
  const ball = (x, y, zz, r, col) => {
    if (nb >= MAX || r < 2e-3) return;
    balls.setMatrixAt(nb, M.compose(p.set(x, y, zz), q.identity(), z.setScalar(r)));
    balls.setColorAt(nb++, c.set(col));
  }, tail = (x, y, X, Y, zz, r, col) => {
    if (nl >= 360) return;
    const dx = X - x, dy = Y - y;
    tails.setMatrixAt(nl, M.compose(p.set((x + X) / 2, (y + Y) / 2, zz), q.setFromEuler(e.set(0, 0, Math.atan2(dy, dx) - Math.PI / 2)), z.set(r, Math.hypot(dx, dy), r)));
    tails.setColorAt(nl++, c.set(col));
  };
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
      let best = null, d0 = 70;
      for (const l of tags) if (l.visible) {
        const a = px(l.position), d = Math.hypot(a[0] - x, a[1] - y);
        if (d < d0) {
          d0 = d;
          best = { name: l.word, x: a[0], y: a[1] };
        }
      }
      if (best) return best;
      const o = px(V(0, 0, 0));
      return Math.hypot(o[0] - x, o[1] - y) < 160 ? { name: "DNA", x: o[0], y: o[1] } : null;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt * 0.9;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const tall = cam.aspect < 0.85, D = 4.75 / Math.tan(Math.PI / 12) * Math.max(1, (tall ? 0.84 : 1) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0, D);
      cam.lookAt(0, 0, 0);
      nb = nl = 0;
      const [a1, a2, a3, a4, a5] = film2.at, near = mt >= a5, crack = ease(F2(mt - a1 - 0.6, 1.6)), wash = F2(mt - a2 - 1.6, 5), open = ease(F2(mt - a3 + 1, 2.4)), clump = ease(F2(mt - a4 - 1.2, 3.6)), cell = !near;
      wall.visible = cell && mt < a3 + 0.3;
      if (wall.visible) {
        const fade = 1 - F2(mt - a2, 1.5);
        for (let i = 0; i < 26; i++) {
          const a = i / 26 * 6.283, k = (Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5) ** -0.2, r = 3.25 * k * (1 + crack * (0.18 + 0.5 * rnd(i))), nx = Math.cos(a), ny = Math.sin(a);
          wall.setMatrixAt(i, M.compose(p.set(nx * r * 1.02, ny * r - crack * rnd(i + 0.3) * 0.6, 0), q.setFromEuler(e.set(0, 0, (Math.abs(nx) > Math.abs(ny) ? Math.PI / 2 : 0) + crack * (rnd(i + 0.6) - 0.5) * 2.4)), z.setScalar(Math.max(1e-3, 0.98 * fade))));
        }
        wall.instanceMatrix.needsUpdate = true;
      }
      if (cell && mt < a4 + 1) {
        const skin = (n, R, id, wob) => {
          for (let i = 0; i < n; i++) {
            const a = i / n * 6.283, w = clamp(wash * 1.7 - rnd(i + id) * 0.7, 0, 1), k = ease(w), dr = k * (1.2 + 1.8 * rnd(i + id + 0.5)), r = R * (1 + wob * Math.sin(a * 3 + t * 0.8)) + dr, x = Math.cos(a) * r, y = Math.sin(a) * r + k * 0.3 * Math.sin(t + i), gone = 1 - F2(mt - a3 - rnd(i) * 0.8, 1.2);
            if (gone <= 0) continue;
            const h = 0.115 * gone;
            ball(x, y, 0.1, h, "#ffd0a0");
            tail(x, y, x - Math.cos(a) * 0.34 * gone, y - Math.sin(a) * 0.34 * gone, 0.1, 0.09 * gone, "#e8a565");
            if (mt > a2 + 0.4 && i % 2 === 0) {
              const come = ease(F2(mt - a2 - 0.4 - rnd(i + 0.2) * 1.2, 1.4)), sx = x + Math.cos(a) * mix(3.2, 0.36, come), sy = y + Math.sin(a) * mix(3.2, 0.36, come), g2 = gone;
              ball(sx, sy, 0.25, 0.15 * g2, "#4aa3ff");
              tail(sx, sy, sx - Math.cos(a) * 0.3 * g2, sy - Math.sin(a) * 0.3 * g2, 0.25, 0.1 * g2, "#ffe58a");
            }
          }
        };
        skin(LIP, 2.55, 0, 0.012);
        skin(NUC, 1.35, 200, 0.02);
      }
      if (cell && clump < 1) for (let i = 0; i < 150; i++) {
        const [x, y, zz, u] = coil(i), k = open * (1 - clump * 0.2), X = mix(x, (u - 0.5) * 6.4, k), Y = mix(y, 1.1 * Math.sin(u * 11 + t * 0.5) + 0.25 * Math.sin(u * 31), k);
        ball(X, Y, zz + 0.3, 0.1 * (1 - clump), i % 2 ? "#ffffff" : "#cfe0ff");
      }
      if (cell && mt > a3 + 1.2 && clump < 0.9) for (let i = 0; i < 34; i++) {
        const u = (i + 0.5) / 34, j = F2(mt - a3 - 1.2 - rnd(i) * 1.4, 1.2), k = ease(j), sd = i % 2 ? 1 : -1;
        ball((u - 0.5) * 6.2, 1.1 * Math.sin(u * 11 + t * 0.5) + 0.25 * Math.sin(u * 31) + sd * mix(3.4, 0.27, k), 0.5, 0.1 * (1 - clump), "#b98cff");
      }
      wool.visible = cell && clump > 0.02;
      if (wool.visible) {
        U.tt.value = t;
        U.grow.value = clump;
        U.low.value = -2;
        U.len.value = 3.6;
        U.fat.value = 1.6;
        wool.scale.setScalar(1.15);
        wool.position.y = 0.2;
        for (let i = 0; i < 40; i++) {
          const y = -2.9 + (rnd(i) * 6 + t * 0.35) % 6;
          ball((rnd(i + 0.4) - 0.5) * 7, y, -1.2, 0.06 * clump, "#bfe6ff");
        }
      }
      hx.up = near ? 1 : 0;
      hx.size = 1.2;
      if (!near) {
        hx.now(1, 0);
        hx.g.visible = false;
      } else {
        hx.twist = mt - a5 > 4.2 && mt - a5 < 12.5 ? 0 : 1;
        hx.tick(dt, t);
      }
      tag(0, cell && mt < a1 + 0.5, tall ? -2 : -4.4, tall ? 3.8 : 1.6);
      tag(1, cell && mt < a2 + 1, tall ? 2.2 : 4.5, tall ? 3.8 : 1.2);
      tag(2, cell, 0, mt < a3 ? -1.9 : clump > 0.5 ? 3.3 : 2.1);
      tag(3, cell && mt > a2 + 1.4 && mt < a3, tall ? 1.9 : 3.9, -2.5);
      tag(4, cell && mt > a3 + 2 && mt < a4 + 0.5, tall ? 1.7 : 3.2, -2.3);
      tag(5, cell && mt > a4 + 0.5, tall ? 0 : 3.5, tall ? -3.3 : -2.4);
      balls.count = nb;
      tails.count = nl;
      balls.instanceMatrix.needsUpdate = tails.instanceMatrix.needsUpdate = true;
      balls.instanceColor.needsUpdate = tails.instanceColor.needsUpdate = true;
    },
    draw() {
      stage.draw(s, cam);
    }
  };
  ["Wall", "Skin of fat", "DNA", "Soap", "Salt", "Cold alcohol"].forEach((w, i) => {
    tags[i].word = w;
  });
  return F;
}

// app/labs/dna-lab.js
import { PAIR as PAIR2, ORDER as ORDER2, GAPS as GAPS2, threads, kind } from "./dna-bio.js";
import { sound } from "../core/sound.js";
var film = { create: createCellFilm, at: [6, 13, 23, 32, 41], end: 57, captions: [[0, "This is one tiny cell of the strawberry. The long thread in the middle is its DNA."], [6, "Squashing breaks the strong wall around the cell."], [13, "The skins inside are made of fat. Soap grabs fat, so they fall apart, just like grease on a plate."], [23, "Now the DNA floats free in the juice. Salt helps the threads to come close together."], [32, "DNA does not dissolve in cold alcohol. Millions of threads clump together, and now we can see them."], [41, "From very near, DNA is a twisted ladder. A always holds T, and C always holds G. The order of the letters is the recipe for the plant."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>Every living thing carries its building plan in its cells, as long threads of DNA, and with soap, salt and cold alcohol we can bring these threads out and see them.</p></div>
<div><h3>How the round works</h3><p>The class squashes strawberries in a bag, adds soap and salt, and filters the red juice into a glass. Then cold alcohol goes on top, very gently. White threads grow where the two liquids meet. A wooden stick winds them up. At the end the class looks closer and completes the letters of the twisted ladder.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Leave out the soap.</b> Choose it after the first round. How many threads are left?</li><li><b>Warm alcohol.</b> Does it really have to be cold?</li><li><b>Your own words.</b> Write a row of letters from A, T, C and G on the board. The class writes the partner row below.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>We eat strawberries. Do we eat DNA? (Yes, with every meal.)</li><li>What does soap do to a greasy plate, and what does it do to a cell?</li><li>If you know one side of the ladder, why do you also know the other side?</li><li>Strawberries have eight sets of chromosomes in each cell, people have two. Why is that good for our experiment?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>You need strawberries without leaves, a strong zip bag, 2 teaspoons of dish soap, 1 teaspoon of salt, half a cup of water, a coffee filter and ice-cold rubbing alcohol. Alcohol burns easily: no flames, open a window, wear eye protection, and only the teacher pours. Do not eat or drink anything from the experiment. The National Human Genome Research Institute has <a href="https://www.genome.gov/about-genomics/teaching-tools/Strawberry-DNA-Extraction">full instructions and a film</a>.</p></div>
<div><h3>Where it fits</h3><p>Grades 6 to 8: cells and their parts (NGSS MS-LS1-2) and genes on chromosomes (MS-LS3-1). Grades 9 to 12: the structure of DNA (HS-LS1-1). It is a well-known school experiment, with a lesson plan for grades 6 to 8 for example from <a href="https://ndsu.edu/agriculture/sites/default/files/2024-07/Lesson%20Plan%20Strawberry%20Extraction_0.pdf">North Dakota State University</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>The steps, the reasons and the pairs of letters are real. What you see in the glass is not one single thread but millions of them, clumped together with some protein. How many centimetres of threads appear is a simple model: without soap few cells open, and in warm alcohol more DNA stays dissolved. In a real lesson the amount depends on the berries and on how well they were squashed. The colours of the letters are only there to tell them apart, and the row of letters in the ladder is made up. In real life the threads need a minute or two to appear.</p></div>`;
var GO = 5;
var LEARNED = ["Every living thing has DNA in its cells. It is the building plan.", "Soap opens the cells, and cold alcohol makes the DNA visible.", "DNA is a twisted ladder. A pairs with T, and C pairs with G."];
var ASK = [
  { q: "Why did we need soap?", right: "It breaks up the fatty skin of the cells", wrong: ["It makes the DNA white", "It cleans the strawberry"], why: "The skins around the cell and its nucleus are made of fat. Soap takes fat apart, so the DNA can get out." },
  { q: "One side of the ladder says A C G. What does the other side say?", right: "T G C", wrong: ["A C G", "C A T"], why: "A pairs with T, C with G, and G with C." },
  { q: "Where in your body is DNA?", right: "In almost every cell", wrong: ["Only in the blood", "Only in the brain"], why: "Nearly every cell carries the whole building plan. Red blood cells are an exception: they have none." }
];
var NAME = { full: "Soap and cold alcohol", warm: "Warm alcohol", nosoap: "Without soap" };
var dna_lab_default = {
  id: "dna",
  title: "Strawberry DNA",
  blurb: "Squash a strawberry and pull out its building plan.",
  topic: "Cells and DNA",
  subject: "Biology",
  thumb: "assets/dna.jpg",
  mood: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "squish", t: 0, joy: 0, soap: true, cold: true, bet: null, turns: 0, gap: 0, hits: 0, miss: false, red: 0, clear: 0, grow: 0, wind: 0, lift: 0, over: false, again: false };
    let runs = store.get("dna", []), cleared = null, res = null, times = 0, narrow = false, table = "", best = {};
    if (!Array.isArray(runs)) runs = [];
    const easel = makeEasel(), bag = makeBag(), full = makeBag(), bench = new T2.Group(), lab3 = new T2.Group(), card = makeCard(), glass = TALL.model(), funnel = makeFunnel(), juice = liquid("#cf1230", 0.6), body = column(juice, () => TALL, lab3), wool = makeThreads(84), stick = makeStick(), helix = makeHelix(), party = createParty(group), sign = label2(0.95, 512, 64), U = wool.userData.u;
    full.reset(true);
    full.soap = 1;
    for (let i = 0; i < 40; i++) full.tick(0.1);
    bench.add(easel);
    easel.add(bag.g);
    bag.g.position.z = -0.02;
    lab3.add(card, glass, funnel, wool, stick);
    card.position.set(0, 0, -1.75);
    funnel.position.y = TALL.top - 0.55;
    stick.visible = false;
    group.add(bench, lab3, helix.g, sign);
    sign.visible = false;
    const ringM = new T2.MeshStandardMaterial({ color: "#d7f1ff", emissive: "#9fdcff", emissiveIntensity: 0.35, roughness: 0.2 }), ring = new T2.Mesh(new T2.TorusGeometry(0.95, 0.03, 8, 48).rotateX(Math.PI / 2), ringM);
    lab3.add(ring);
    ring.visible = false;
    const bub = new T2.InstancedMesh(new T2.SphereGeometry(1, 7, 5), ringM, 26);
    bub.frustumCulled = false;
    bub.visible = false;
    bub.userData.fit = false;
    lab3.add(bub);
    const M = new T2.Matrix4(), q0 = new T2.Quaternion(), P = V2(), s1 = V2(), look = V2(0, 3, 0), drop = new T2.InstancedMesh(new T2.SphereGeometry(1, 8, 6), paint2("#d3152f", { roughness: 0.1, clearcoat: 1 }), 14);
    drop.frustumCulled = false;
    drop.visible = false;
    drop.userData.fit = false;
    lab3.add(drop);
    const Y0 = TALL.y0, MID = Y0 + 1.55, HIGH = MID + 2.35, amount = () => threads(S), into = { x: 0, z: 0, top: 3.6, r: 1.7, ring: 0.8, bottom: () => 2.4, label: "Bag" }, over = { x: 0, z: 0, top: 5.4, r: 1.7, ring: 0.8, bottom: () => 5, label: "Filter" }, mouth = { x: 0, z: 0, top: 4.9, r: 1.6, ring: 0.6, bottom: () => Y0 + Math.max(1.6, S.clear), label: "Glass" };
    const go = (p) => {
      S.phase = p;
      S.t = 0;
      ui.note("");
      lay();
      refresh();
    };
    const hands = createHands({ stage, elephant, group, rules: {
      depth: 1.6,
      say: (s) => ui.note(s, 4),
      refuse: () => "",
      targets: (i) => i.key === "soap" || i.key === "water" ? [into] : i.key === "pour" ? [over] : ["alc", "warm", "stick"].includes(i.key) ? [mouth] : [],
      can: (i) => ({ bag: S.phase === "squish", soap: S.phase === "soap", water: S.phase === "soap", pour: S.phase === "filter", alc: S.phase === "alcohol", warm: S.phase === "alcohol", stick: S.phase === "stick", twist: S.phase === "twist" })[i.key],
      flow(i, t, dt) {
        i.time += dt;
        if (i.key === "soap" || i.key === "water") {
          if (i.time < 1.4) return false;
          if (S.soap) bag.soap = 1;
          go("mix");
          return true;
        }
        if (i.key === "pour") {
          funnel.userData.fill(Math.min(1, i.time / 1.1));
          if (i.time < 1.5) return false;
          go("drip");
          return true;
        }
        S.clear = Math.min(1, i.time / 2.2);
        if (i.time < 2.2) return false;
        S.clear = 1;
        go("grow");
        return true;
      },
      onDrop(i) {
        if (i.key === "stick") {
          stick.visible = true;
          sound.pop(300, 0.08, 1.3);
          go("twist");
        }
      },
      onTap(i, at) {
        if (i.key === "bag") squash(at);
        else if (i.key === "twist") wind();
      },
      next: () => {
        const k = { squish: "bag", soap: S.soap ? "soap" : "water", filter: "pour", alcohol: S.cold ? "alc" : "warm", stick: "stick", twist: "twist" }[S.phase];
        return k ? { key: k, to: { soap: into, water: into, pour: over }[k] || mouth } : null;
      }
    } }), items = hands.items;
    const plain = (m, r, h) => {
      const g = new T2.Group();
      g.userData = { mouth: m, hit: [r, h] };
      return g;
    }, cold = () => {
      const g = new T2.Group(), b = makeReagentBottle({ big: "ALCOHOL", small: "ice cold", color: "#2f86ff", tint: "#e6f4ff" }), i = makeIceBath();
      b.position.y = 0.12;
      g.add(b);
      void i;
      g.scale.setScalar(1.25);
      g.userData = { mouth: 2.18 * 1.25, hit: [0.8, 2.9] };
      return g;
    }, warmB = () => {
      const b = makeReagentBottle({ big: "ALCOHOL", small: "warm", color: "#e0701a", tint: "#fff0df" }), g = new T2.Group();
      g.add(b);
      g.scale.setScalar(1.25);
      g.userData = { mouth: 2.18 * 1.25, hit: [0.8, 2.9] };
      return g;
    };
    hands.add("bag", plain(4.2, 2.2, 4.4), { kind: "tap", name: "Squash the strawberries", grip: 4.6, quiet: true });
    hands.add("soap", makeJug({ fill: "#d9f0a8", label: "SOAP", sub: "and salt" }), { kind: "pour", name: "Soap and salt", stream: { r: 0.1, color: "#d9f0a8", dense: 0.7 } });
    hands.add("water", makeJug({ fill: "#e4f4fb", label: "WATER", sub: "and salt" }), { kind: "pour", name: "Water and salt", stream: { r: 0.1, color: "#dff1ff", dense: 0.3 } });
    {
      const g = new T2.Group();
      full.g.position.y = 1.35;
      full.g.scale.setScalar(0.8);
      g.add(full.g);
      g.userData = { mouth: 2.75, hit: [1.35, 2.8] };
      hands.add("pour", g, { kind: "pour", name: "Strawberry mash", tilt: 1.75, stream: { r: 0.17, color: "#d3152f", dense: 0.95 } });
    }
    hands.add("alc", cold(), { kind: "pour", name: "Ice-cold alcohol", stream: { r: 0.06, color: "#e6f4ff", dense: 0.25 } });
    hands.add("warm", warmB(), { kind: "pour", name: "Warm alcohol", stream: { r: 0.06, color: "#fff0df", dense: 0.25 } });
    hands.add("stick", makeStick(), { kind: "drop", name: "Wooden stick", grip: 5.2 });
    hands.add("twist", plain(5.2, 0.8, 5.3), { kind: "tap", name: "Turn the stick", grip: 5.5, quiet: true });
    const pt = V2(), squelch = () => {
      sound.pop(150 + Math.random() * 60, 0.16, 0.55);
      setTimeout(() => sound.pop(320 + Math.random() * 120, 0.06, 0.6), 60);
    };
    function squash(at) {
      let b = null, d0 = 1e9, X, Y;
      for (const k of bag.berries) {
        if (k.to >= 1) continue;
        let d = k.to * 10 + k.i;
        if (at) {
          bag.g.localToWorld(pt.set(k.x, k.y, 0.5));
          const [x, y] = stage.toPixels(pt);
          d = Math.hypot(x - at[0], y - at[1]);
        }
        if (d < d0) {
          d0 = d;
          b = k;
        }
      }
      if (!b) return;
      bag.press(b, X, Y);
      squelch();
      S.joy = 0.5;
      for (const k of bag.berries) if (k !== b) k.m.rotation.z += (Math.random() - 0.5) * 0.16;
      if (bag.berries.every((k) => k.to >= 1)) {
        S.t = 0;
        S.phase = "squashed";
      }
      refresh();
    }
    function wind() {
      if (S.turns >= GO) return;
      S.turns++;
      sound.note(330 * 2 ** ([0, 2, 4, 7, 9][S.turns - 1] / 12), 0.12, 0.7);
      if (S.turns >= GO) {
        S.phase = "lift";
        S.t = -0.7;
        lay();
      }
      refresh();
    }
    const bet = (k) => () => {
      S.bet = k;
      sound.pop(520, 0.08, 1.3);
      go("alcohol");
    };
    function letter(l) {
      const i = GAPS2[S.gap], ok = PAIR2[ORDER2[i]] === l;
      if (S.phase !== "ladder") return;
      if (!ok) {
        S.miss = true;
        sound.pop(200, 0.08, 0.7);
        ui.note(`${l} does not fit. ${ORDER2[i]} only holds ${PAIR2[ORDER2[i]]}.`, 5);
        refresh();
        return;
      }
      if (!S.miss) S.hits++;
      S.miss = false;
      helix.fill(i);
      sound.note(523 * 2 ** ([0, 4, 7, 12][S.gap] / 12), 0.14, 1.1);
      S.joy = 0.8;
      ui.note("");
      S.gap++;
      if (S.gap >= GAPS2.length) {
        S.phase = "spin";
        S.t = 0;
        helix.at = -1;
      } else helix.at = GAPS2[S.gap];
      refresh();
    }
    function begin(o = {}) {
      Object.assign(S, { phase: "squish", t: 0, soap: true, cold: true, bet: null, turns: 0, gap: 0, hits: 0, miss: false, red: 0, clear: 0, grow: 0, wind: 0, lift: 0, again: false }, o);
      S.asked = 0;
      bag.reset(false);
      funnel.userData.fill(0);
      stick.visible = false;
      helix.reset(false);
      helix.now(0, 0);
      helix.g.visible = false;
      U.wind.value = U.grow.value = 0;
      res = null;
      party.clear();
      ui.note("");
      lay();
      refresh();
    }
    function finish() {
      S.phase = "done";
      S.joy = 3;
      const k = kind(S), v = amount(), hit = S.bet === null ? null : S.again ? S.bet === (v >= 3 ? 1 : 0) : S.bet === 1;
      best = { ...best, [k]: v };
      const say = S.again ? k === "nosoap" ? "Without soap most cells stay closed, so there are only a few threads." : k === "warm" ? "In warm alcohol more of the DNA stays dissolved, so there are fewer threads." : "The same steps give the same result. Good science can be repeated." : "You pulled DNA out of a strawberry and read its letters!";
      res = { id: ++times, k, v, say: (hit === null || !S.again ? "" : hit ? "You guessed it! " : "Surprise! ") + say, hits: S.again ? null : S.hits };
      runs = [...runs, { k, v, r: S.again ? -1 : S.hits }].slice(-30);
      cleared = null;
      store.set("dna", runs);
      party.burst(narrow ? 0 : -1, 5.5, 2, 150, [HUE.A, HUE.T, HUE.C, HUE.G, "#ffffff"]);
      [0, 4, 7, 12].forEach((n, i) => setTimeout(() => sound.note(523 * 2 ** (n / 12), 0.12, 1.2), i * 120));
      lay();
      refresh();
    }
    const roof = new T2.Mesh(new T2.BoxGeometry(0.1, 0.1, 0.1), new T2.MeshBasicMaterial({ visible: false }));
    group.add(roof);
    const spot = { bench: V2(), glass: V2(), helix: V2() }, vis = { bench: 1, glass: 0 };
    let big = 1.3;
    const LETTERS = ["A", "T", "C", "G"], auto = (p) => ["squashed", "mix", "drip", "grow", "lift", "spin"].includes(p), lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["bag", "soap", "water", "pour", "alc", "warm", "stick", "twist"],
      extraKeys: [],
      keyName: (i) => ({ bag: "Squash the strawberries", soap: "Pour in the soap and salt", water: "Pour in the water and salt", pour: "Pour the mash into the filter", alc: "Pour the cold alcohol on top", warm: "Pour the warm alcohol on top", stick: "Put the stick into the glass", twist: "Turn the stick" })[i.key],
      layout(n) {
        narrow = n;
        spot.bench.set(n ? 0 : -0.6, n ? 3.2 : 2.65, n ? -1.4 : -0.6);
        spot.glass.set(n ? 0.9 : 1.9, n ? 0.5 : 0, n ? -1.4 : -0.9);
        spot.helix.set(n ? -1.4 : -1.45, n ? 5.3 : 2.95, n ? -0.6 : -0.2);
        big = n ? 1.12 : 1.3;
        bench.position.copy(spot.bench);
        bench.rotation.x = -0.5;
        bench.scale.setScalar(n ? 1 : 1);
        lab3.position.copy(spot.glass);
        lab3.scale.setScalar(n ? 0.98 : 1);
        helix.g.position.copy(spot.helix);
        helix.size = n ? 0.92 : 1.05;
        card.position.x = n ? 0 : 0.4;
        roof.position.set(0, n ? 7.6 : 6.5, -0.9);
        const G = spot.glass, B = spot.bench;
        into.x = B.x;
        into.z = B.z - 0.2;
        into.top = B.y + 2.1;
        into.bottom = () => B.y + 0.2;
        over.x = mouth.x = G.x;
        over.z = mouth.z = G.z;
        over.top = G.y + 5.55;
        over.bottom = () => G.y + 4.6;
        mouth.top = G.y + 4.8;
        mouth.bottom = () => G.y + TALL.level(0) + (S.clear > 0.05 ? mix2(MID, HIGH, S.clear) : MID) * lab3.scale.x;
        elephant.group.scale.setScalar(n ? 0.5 : 0.74);
        elephant.place(...n ? [-2.5, 4.4, 0.35] : [-5, 0.5, 0.45]);
        elephant.brush.visible = false;
        hands.layout({ bag: [B.x, B.z + 0.9, B.y - 2.2], soap: n ? [1.9, 4.2] : [4.1, 1.4], water: n ? [1.9, 4.2] : [4.1, 1.4], pour: n ? [0.1, 3.4] : [-1.2, 1], alc: n ? [2.2, 4.2] : [4.5, 1.2], warm: n ? [2.2, 4.2] : [4.5, 1.2], stick: n ? [-1, 2.6] : [-1.2, 0.8], twist: [G.x, G.z + 0.2, G.y] });
        vis.bench = +atBench();
        vis.glass = +atGlass();
        show();
        lay(true);
      },
      leave() {
        elephant.brush.visible = true;
        elephant.group.scale.setScalar(1);
        sound.hiss(0, 900);
        S.over = S.phase !== "squish" || bag.mash > 0;
      },
      frame: (n) => ({ tall: n ? 11 : 8, wide: n ? 8.6 : 14, lift: n ? 5 : 3.4, z: n ? 0 : -0.3, ph: n ? 0.2 : 0.16 }),
      tick(dt, t) {
        const f = Math.min(dt, 0.05);
        if (S.over) {
          S.over = false;
          begin();
        }
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        const p = S.phase;
        for (const [k, on] of [["bench", atBench()], ["glass", atGlass()]]) vis[k] = calm2 ? +on : clamp2(vis[k] + f * (on ? 3 : -4), 0, 1);
        show();
        if (vis.bench > 0) bag.tick(f);
        if (p === "squashed" && S.t > 0.7) go("soap");
        if (p === "mix") {
          if (Math.random() < f * 5) {
            bag.shake();
            squelch();
          }
          if (S.t > 2.2) go("filter");
        }
        if (p === "drip") {
          S.red = Math.min(1, S.t / 3.2);
          funnel.userData.fill(1 - 0.55 * S.red);
          if (S.t > 3.7) go(S.asked ? "alcohol" : "guess");
        }
        if (p === "grow") {
          S.grow = Math.min(1, S.t / 4.6);
          if (Math.random() < f * 9) sound.note(880 + Math.random() * 900, 0.018, 0.5);
          if (S.t > 5.2) go("stick");
        }
        body.set(Y0, Y0 + 1e-3 + 1.55 * S.red, 0, 0);
        juice.tick(f);
        drop.visible = p === "drip" && S.t < 3.4;
        if (drop.visible) {
          for (let i = 0; i < 14; i++) {
            const u = (i / 14 + S.t * 1.1) % 1;
            drop.setMatrixAt(i, M.compose(P.set(Math.sin(i * 7) * 0.05, mix2(funnel.position.y, Y0 + 1.5 * S.red, u * u), 0), q0, s1.set(0.05, 0.09 + u * 0.06, 0.05)));
          }
          drop.instanceMatrix.needsUpdate = true;
          if (Math.random() < f * 7) sound.pop(500 + Math.random() * 300, 0.03, 1.5);
        }
        const funnelOn = ["filter", "drip"].includes(p) || atBench();
        funnel.visible = funnelOn || (S.off = Math.min(1, (S.off || 0) + f * 2.4)) < 1;
        if (funnelOn) S.off = 0;
        funnel.position.y = TALL.top - 0.55 + ease2(S.off || 0) * 2.4;
        funnel.scale.setScalar(1 - 0.6 * ease2(S.off || 0));
        const surf = mix2(MID, HIGH, S.clear);
        ring.visible = S.clear > 0.02;
        ring.position.y = surf;
        bub.visible = S.clear > 0.1 && S.lift < 0.5;
        if (bub.visible) {
          for (let i = 0; i < 26; i++) {
            const a = i * 2.4, r = 0.25 + 0.6 * (i * 0.37 % 1), u = (t * (0.12 + 0.1 * (i * 0.61 % 1)) + i * 0.173) % 1;
            bub.setMatrixAt(i, M.compose(P.set(Math.cos(a) * r, mix2(MID, surf, u), Math.sin(a) * r), q0, s1.setScalar(0.018 + 0.02 * (i * 0.77 % 1))));
          }
          bub.instanceMatrix.needsUpdate = true;
        }
        const want = S.turns / GO;
        S.wind += (want - S.wind) * damp2(3.2, f);
        S.spin = (S.spin || 0) + (S.turns * 6.283 - (S.spin || 0)) * damp2(3.6, f);
        if (p === "lift") {
          S.lift = clamp2(S.t / 2.8, 0, 1);
          if (S.t > 3.8) S.again ? finish() : (helix.now(1, 0), helix.up = 1, go("zoom"));
        }
        wool.visible = S.grow > 0;
        wool.userData.few(stage.quality > 1);
        const L = amount() / 3;
        U.tt.value = calm2 ? 0 : t;
        U.grow.value = S.grow;
        U.wind.value = S.wind;
        U.spin.value = S.spin;
        U.low.value = MID - 0.02;
        U.len.value = 1.75 * (0.35 + 0.65 * L);
        U.fat.value = (stage.quality > 1 ? 1.35 : 1.1) * (0.55 + 0.45 * L);
        const u1 = ease2(clamp2(S.lift / 0.5, 0, 1)), u2 = ease2(clamp2((S.lift - 0.45) / 0.55, 0, 1)), upY = u1 * 3.2 - u2 * (S.again ? 1.2 : 1.5), upX = u2 * (spot.helix.x - spot.glass.x), upZ = u2 * (spot.helix.z - spot.glass.z + 0.8), gone = p === "zoom" ? 1 - ease2(clamp2(S.t / 0.9, 0, 1)) : ["ladder", "spin"].includes(p) || p === "done" && !S.again ? 0 : 1;
        wool.position.set(upX, upY + (1 - gone) * 2.2, upZ);
        wool.scale.setScalar(Math.max(1e-3, gone));
        stick.position.set(upX, Y0 + 0.1 + upY, upZ);
        stick.scale.setScalar(Math.max(1e-3, gone));
        stick.rotation.y = S.spin;
        if (p === "zoom") {
          helix.twist = S.t > 1.8 ? 0 : 1;
          if (S.t > 3.4) {
            go("ladder");
            helix.at = GAPS2[0];
          }
        }
        if (p === "spin") {
          helix.twist = 1;
          if (S.t > 2.8) finish();
        }
        if (atBench()) helix.up = 0;
        helix.tick(f, t);
        {
          const l = S.phase === "ladder";
          sign.visible = false;
          void l;
        }
        sound.hiss(p === "alcohol" && S.clear > 0 && S.clear < 1 ? 0.05 : 0, 900);
        const H2 = hands.held || hands.busy;
        if (H2) look.copy(H2.pos).setY(H2.pos.y + 1);
        else if (p === "guess" || p === "ladder") look.copy(stage.camera.position);
        else if (atBench()) look.set(spot.bench.x, 2.5, 1);
        else look.set(["zoom", "spin", "done"].includes(p) && !S.again ? spot.helix.x : spot.glass.x, 3 + upY, 0);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : p === "grow" ? 0.5 + 0.5 * S.grow : p === "lift" ? 0.9 : p === "spin" || p === "zoom" ? 0.8 : 0, look, quiet: auto(p) || p === "zoom" };
      },
      hint() {
        const p = S.phase;
        if (p === "done") return res.say;
        if (p === "squish") {
          const n = bag.berries.filter((b) => b.to >= 1).length;
          return n === 0 ? S.again ? "New strawberries. Squash them again!" : "Press the strawberries and squash them!" : n === 1 ? "Squish! Two more to go." : "One more! It must be all mash.";
        }
        return { squashed: "All mash. Now the cells must open.", soap: S.soap ? "Pour in soap and salt. Soap opens the cells." : "This time only water and salt, no soap.", mix: "Mixing gently…", filter: "Pour the mash into the filter.", drip: "Only the red juice comes through. The DNA is in it, but we can’t see it.", guess: S.again ? "Will there be as many threads as before?" : "Now we add ice-cold alcohol. What will happen?", alcohol: S.cold ? "Pour the cold alcohol on top, gently." : "This time the alcohol is warm. Pour it on top.", grow: S.t < 1.6 ? "Look where the two liquids meet!" : S.soap && S.cold ? "White threads! That is DNA." : "Only a few threads this time.", stick: "Catch the DNA. Put the stick into the glass.", twist: S.turns ? "Keep turning! The threads wind around the stick." : "Press the stick to turn it.", lift: "Up it comes!", zoom: "Now we look much, much closer: a twisted ladder.", ladder: S.gap ? `Which letter fits next to ${ORDER2[GAPS2[S.gap]]}?` : `Four letters are missing. A holds T, C holds G. What fits next to ${ORDER2[GAPS2[0]]}?`, spin: "Complete! Now it twists back into its real shape." }[p];
      },
      buttons() {
        const p = S.phase, b = (label3, go2, main) => ({ label: label3, go: go2, main });
        if (p === "done") return [b("Leave out the soap", () => begin({ again: true, soap: false })), b("Use warm alcohol", () => begin({ again: true, cold: false })), b("Show the result", () => ui.ending.reopen(), true)];
        if (p === "guess") return (S.again ? ["Fewer", "As many", "More"] : ["It turns blue", "White threads", "Nothing at all"]).map((l, i) => b(l, bet(i)));
        if (p === "ladder") return LETTERS.map((l) => b(l, () => letter(l)));
        return [];
      },
      step() {
        const p = S.phase, n = { squish: 1, squashed: 1, soap: 2, mix: 2, filter: 3, drip: 3, guess: 4, alcohol: 4, grow: 4, stick: 5, twist: 5, lift: 5, zoom: 6, ladder: 6, spin: 6 }[p];
        return p === "done" ? null : [n, S.again ? 5 : 6];
      },
      restart: () => ["soap", "filter", "alcohol", "stick"].includes(S.phase) && !hands.busy ? () => begin({ again: S.again, soap: S.soap, cold: S.cold }) : null,
      done: () => S.phase === "ladder" ? `${ORDER2[GAPS2[S.gap]]} only holds ${PAIR2[ORDER2[GAPS2[S.gap]]]}. Press that letter.` : S.phase === "guess" ? "What do you think? Press one of the answers." : "Nothing to do yet. Just watch.",
      finish() {
        if (S.phase !== "done" || !res) return null;
        const bar = (k) => ({ name: NAME[k], v: best[k], text: best[k] + " cm", main: k === res.k, fill: { full: "#ffffff", warm: "#ffb46a", nosoap: "#8fc7ff" }[k] });
        return { id: res.id, n: res.v, unit: "cm", label: "white threads of DNA in the glass", say: res.say, bars: ["full", "warm", "nosoap"].filter((k) => best[k] !== void 0).map(bar), ask: ASK[(res.id - 1) % ASK.length], learned: LEARNED, next: [{ title: "Without soap", blurb: "Will the DNA still come out?", thumb: "assets/dna-soap.jpg", go: () => begin({ again: true, soap: false }) }, { title: "Inside the cell", blurb: "See what soap and alcohol really do", thumb: "assets/dna-cell.jpg", go: () => ui.film() }, { title: "Bug hunt", blurb: "What happens when the building plan changes?", thumb: "assets/bugs.jpg", go: () => {
          location.hash = "bugs";
        } }] };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(-3, 5, 1, 50);
      },
      stats: () => [[Math.round(bag.berries.reduce((a, b) => a + b.to, 0) / 3 * 100) + " %", "squashed"], [S.grow ? (amount() * S.grow).toFixed(1) + " cm" : "0 cm", "DNA threads"], S.again ? [S.soap ? S.cold ? "Same" : "Warm" : "No soap", "this time"] : [`${S.gap} / 4`, "letters found"]],
      chart: {
        empty: "Every finished glass is listed here.",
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
          store.set("dna", runs);
        },
        html: () => [...runs].reverse().map((r) => {
          const k = NAME[r.k] ? r.k : "full", v = clamp2(+r.v || 0, 0, 3);
          return `<li><div class="t"><span>${NAME[k]}</span><b>${v} cm</b></div><div class="bar"><i style="width:${v / 3 * 100}%;background:${{ full: "#ffffff", warm: "#ffb46a", nosoap: "#8fc7ff" }[k]}"></i></div>${+r.r >= 0 ? `<div class="t"><span>Letters right at the first try</span><b>${clamp2(+r.r || 0, 0, 4)} / 4</b></div>` : ""}</li>`;
        }).join("")
      },
      debug: { S, begin, squash, wind, letter, finish, go, bag, helix, wool }
    };
    function atBench() {
      return ["squish", "squashed", "soap", "mix"].includes(S.phase);
    }
    function atGlass() {
      return !atBench();
    }
    function show() {
      const e = (k) => vis[k] <= 0 ? 0 : ease2(vis[k]);
      bench.visible = vis.bench > 0.01;
      bench.scale.setScalar(Math.max(1e-3, e("bench") * big));
      lab3.visible = vis.glass > 0.01;
      lab3.scale.setScalar(Math.max(1e-3, e("glass") * (narrow ? 0.98 : 1)));
    }
    function lay(now) {
      const p = S.phase, k = { squish: ["bag"], squashed: ["bag"], soap: [S.soap ? "soap" : "water"], filter: ["pour"], alcohol: [S.cold ? "alc" : "warm"], stick: ["stick"], twist: ["twist"] }[p] || [], id = k.join();
      if (id === table && !now) return;
      table = id;
      hands.only(k, now);
      refresh();
    }
    return lab;
  }
};
export {
  dna_lab_default as default
};
