// app/labs/spark-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, store } from "../core/util.js";
import { mesh as mesh2, paint as paint2, box as box2, makeCrank } from "../core/kit.js";
import { createHands } from "../core/hands.js";

// app/core/spark.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, glass, print, write } from "../core/kit.js";
function lightning(parent, stage) {
  const MAX2 = 900, pos = new Float32Array(MAX2 * 3), uv = new Float32Array(MAX2 * 2), ix = new Uint16Array(MAX2 * 3), g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.BufferAttribute(uv, 2));
  g.setIndex(new T.BufferAttribute(ix, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { day: { value: 1 } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 v;uniform float day;void main(){float d=abs(v.x),core=smoothstep(.34,.16,d),halo=pow(max(0.,1.-d),2.2);gl_FragColor=vec4((mix(vec3(.30,.16,.95),vec3(1.),core)*(halo*1.05+core*1.15))*v.y,clamp(halo*1.25+core,0.,1.)*v.y*mix(.35,1.,day));\n#include <colorspace_fragment>\n}" });
  const M = new T.Mesh(g, m);
  M.frustumCulled = false;
  M.renderOrder = 10;
  M.castShadow = false;
  M.userData.fit = false;
  parent.add(M);
  let n = 0, k = 0;
  const d = V(0, 0, 0), side = V(0, 0, 0), eye = V(0, 0, 0), q = V(0, 0, 0);
  const path = (a, b, rough, steps) => {
    let p = [a.clone(), b.clone()];
    for (let s = 0; s < steps; s++) {
      const o = [p[0]];
      for (let i = 1; i < p.length; i++) {
        const l = p[i].distanceTo(p[i - 1]) * rough;
        o.push(p[i].clone().add(p[i - 1]).multiplyScalar(0.5).add(V((Math.random() - 0.5) * l, (Math.random() - 0.5) * l, (Math.random() - 0.5) * l)), p[i]);
      }
      p = o;
    }
    return p;
  };
  const ribbon = (p, w0, w1, power) => {
    const first = n;
    for (let i = 0; i < p.length && n < MAX2 - 2; i++) {
      d.copy(p[Math.min(i + 1, p.length - 1)]).sub(p[Math.max(0, i - 1)]);
      eye.copy(stage.camera.position).sub(p[i]);
      side.crossVectors(d, eye).normalize();
      const u = i / (p.length - 1), w = mix(w0, w1, u) * Math.min(1, 0.25 + Math.min(u, 1 - u) * 4), e = power * (w1 < w0 * 0.4 ? 1 - u * 0.8 : 1);
      for (const s of [-1, 1]) {
        q.copy(p[i]).addScaledVector(side, s * w).addScaledVector(eye, 0.04 / eye.length());
        q.toArray(pos, n * 3);
        uv[n * 2] = s;
        uv[n * 2 + 1] = e;
        n++;
      }
      if (i) {
        const c = n - 4;
        for (const j of [c, c + 1, c + 2, c + 1, c + 3, c + 2]) ix[k++] = j;
      }
    }
    return first;
  };
  let life = 0, long = 0.34, A = V(0, 0, 0), B = V(0, 0, 0), P = 1, redo = 0, crown = null, buzz = 0;
  let ball = null;
  const glow = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, toneMapped: false, map: print(128, 128, (c) => {
    const r = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.18, "rgba(200,185,255,.75)");
    r.addColorStop(0.5, "rgba(110,80,255,.22)");
    r.addColorStop(1, "rgba(60,30,255,0)");
    c.fillStyle = r;
    c.fillRect(0, 0, 128, 128);
  }) }));
  glow.visible = false;
  glow.renderOrder = 9;
  glow.userData.fit = false;
  parent.add(glow);
  const bolt = (f) => {
    const main = path(A, B, 0.62, 3), L2 = A.distanceTo(B), wide = Math.min(0.24, 0.1 + L2 * 0.14);
    ribbon(main, wide, wide, f);
    ribbon(path(A, B, 0.8, 3), wide * 0.4, wide * 0.4, f * 0.7);
    for (let i = 0; i < 2 + P * 4; i++) {
      const s = main[1 + Math.random() * (main.length - 2) | 0], e = B.clone().sub(A).multiplyScalar(0.2 + Math.random() * 0.4).add(s).add(V((Math.random() - 0.5) * L2 * 1.5, (Math.random() - 0.5) * L2 * 1.6, (Math.random() - 0.5) * L2 * 0.5));
      ribbon(path(s, e, 0.5, 2), wide * 0.5, 0.02, f * 0.75);
    }
    if (ball) for (let i = 0; i < 2 + P * 6; i++) {
      let o = A.clone().sub(ball.c).normalize(), p = [A.clone()];
      const w = V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.3).normalize();
      for (let s = 1; s < 8; s++) {
        o.addScaledVector(w, 0.2 + P * 0.12).add(V((Math.random() - 0.5) * 0.28, (Math.random() - 0.5) * 0.28, (Math.random() - 0.5) * 0.28)).normalize();
        p.push(o.clone().multiplyScalar(ball.r + 0.05).add(ball.c));
      }
      ribbon(p, wide * 0.55, 0.02, f * 0.8);
    }
  };
  const L = {
    flash: 0,
    strike(a, b, power = 1, on = null) {
      ball = on;
      A.copy(a);
      B.copy(b);
      P = clamp(power, 0.15, 1);
      life = long;
      redo = 0;
      L.flash = calm ? 0.25 : 0.5 + 0.5 * P;
    },
    crackle(c, r, level) {
      crown = level > 0 ? { c, r, level } : null;
    },
    // short violet threads around a ball that is nearly full
    tick(dt) {
      m.uniforms.day.value = 1 - stage.dimNow;
      L.flash = Math.max(0, L.flash - dt * 2.6);
      life = Math.max(0, life - dt);
      redo -= dt;
      buzz -= dt;
      glow.visible = L.flash > 0.02;
      if (glow.visible) {
        glow.position.copy(A).add(B).multiplyScalar(0.5);
        glow.scale.setScalar((1.6 + 3.4 * P) * (0.6 + 0.4 * L.flash));
        glow.material.opacity = L.flash * (stage.quality ? 0.95 : 0.6);
      }
      const fresh = life > 0 && redo <= 0, crackles = crown && !calm && buzz <= 0;
      if (fresh || crackles || !life && !crown && n) {
        n = k = 0;
        if (life > 0) {
          bolt(Math.min(1, life / long * 1.6));
          redo = calm ? 9 : 0.05;
        }
        if (crown && !calm) {
          for (let i = 0; i < 1 + crown.level * 5; i++) {
            const a = Math.random() * 6.283, y = Math.random() * 1.5 - 0.5, h = Math.sqrt(Math.max(0, 1 - Math.min(1, y * y))), o = V(Math.cos(a) * h, Math.min(1, y), Math.abs(Math.sin(a)) * h).normalize(), s = o.clone().multiplyScalar(crown.r * 0.99).add(crown.c), e = o.clone().multiplyScalar(crown.r + 0.15 + Math.random() * 0.45 * crown.level).add(crown.c).add(V((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0));
            ribbon(path(s, e, 0.4, 3), 0.07, 0.015, 0.5 * crown.level);
          }
          buzz = 0.08;
        }
        g.setDrawRange(0, k);
        g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = g.index.needsUpdate = true;
      }
      M.visible = n > 0;
    }
  };
  return L;
}
function charges(parent, stage, max = 46) {
  const pos = new Float32Array(max * 3).fill(-50), g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(pos, 3));
  const m = new T.PointsMaterial({ size: 1.5, transparent: true, alphaTest: 0.3, toneMapped: false, map: print(96, 96, (c) => {
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(48, 48, 46, 0, 7);
    c.fill();
    c.fillStyle = "#d3101f";
    c.beginPath();
    c.arc(48, 48, 39, 0, 7);
    c.fill();
    c.fillStyle = "#fff";
    c.fillRect(24, 42, 48, 12);
    c.fillRect(42, 24, 12, 48);
  }) });
  const pts = new T.Points(g, m);
  pts.frustumCulled = false;
  pts.renderOrder = 6;
  pts.userData.fit = false;
  parent.add(pts);
  const P = Array.from({ length: max }, () => ({ on: 0, v: V(0, -1, 0.01) })), to = V(0, 0, 0);
  return { tick(dt, c, r, share) {
    const n = Math.round(clamp(share, 0, 1) * max);
    P.forEach((p, i) => {
      if (i >= n) {
        p.on = Math.max(0, p.on - dt * 7);
        if (!p.on) p.v.set(Math.sin(i * 9) * 0.12, -1, Math.cos(i * 9) * 0.12).normalize();
      } else {
        p.on = Math.min(1, p.on + dt * 5);
        const y = 1 - (i + 0.5) / n * 1.86, h = Math.sqrt(1 - y * y), a = i * 2.39996;
        to.set(Math.cos(a) * h, y, Math.sin(a) * h);
        p.v.lerp(to, damp(3.2, dt)).normalize();
      }
      const k = p.on > 0.02 ? r + 0.07 : -99;
      pos[i * 3] = c.x + p.v.x * k;
      pos[i * 3 + 1] = p.on > 0.02 ? c.y + p.v.y * k : -50;
      pos[i * 3 + 2] = c.z + p.v.z * k;
    });
    g.attributes.position.needsUpdate = true;
  } };
}
function makeHair({ centre = [0, 1.15, 0], floor = 0.04, count = 210 } = {}) {
  const G = new T.Group(), SEG = 8, SIDE = 3, N = count, R = 1.05, C = V(...centre), pos = new Float32Array(N * (SEG + 1) * SIDE * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length), ix = [];
  const h = (i, k) => {
    const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5;
    return v - Math.floor(v);
  };
  const S = Array.from({ length: N }, (_, i) => {
    const y = 1 - (i + 0.5) / N * 0.82, a2 = i * 2.39996, r = Math.sqrt(1 - y * y), n = V(Math.cos(a2) * r, y, Math.sin(a2) * r);
    if (n.z > 0.55 && y < 0.62) {
      n.z = -n.z;
    }
    const part = Math.sign(n.x || 1) * clamp((n.z + 0.5) * 0.9, 0, 1);
    return { n, L: 1.5 + h(i, 1) * 0.5, late: h(i, 2) * 0.35, w: h(i, 3) * 6.28, fall: V(part * 0.9 + n.x * 0.7, -1, n.z * 0.5 - 0.25).normalize(), aim: V(n.x + (h(i, 4) - 0.5) * 0.25, n.y + 0.18, n.z + (h(i, 5) - 0.5) * 0.25).normalize(), u: 0 };
  });
  const c0 = new T.Color("#e0430a"), c1 = new T.Color("#ffc21c"), c = new T.Color();
  for (let i = 0; i < N; i++) for (let s = 0; s <= SEG; s++) {
    c.copy(c0).lerp(c1, clamp(s / SEG * 0.9 + (h(i, 6) - 0.5) * 0.35, 0, 1));
    for (let k = 0; k < SIDE; k++) c.toArray(col, (i * (SEG + 1) * SIDE + s * SIDE + k) * 3);
    if (s < SEG) for (let k = 0; k < SIDE; k++) {
      const p = i * (SEG + 1) * SIDE + s * SIDE, a2 = p + k, b2 = p + (k + 1) % SIDE;
      ix.push(a2, b2, a2 + SIDE, b2, b2 + SIDE, a2 + SIDE);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(pos, 3));
  g.setAttribute("normal", new T.BufferAttribute(nor, 3));
  g.setAttribute("color", new T.BufferAttribute(col, 3));
  g.setIndex(ix);
  const m = mesh(g, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, sheen: 0.4, sheenColor: "#ffd9a0" }), 0, 0, 0, G);
  m.frustumCulled = false;
  m.userData.fit = false;
  mesh(new T.SphereGeometry(R * 0.985, 40, 20, 0, 6.2832, 0, 1.38), paint("#b8390a", { roughness: 0.8 }), ...centre, G);
  const a = V(0, 0, 0), b = V(0, 0, 0), e1 = V(0, 0, 0), e2 = V(0, 0, 0), dir = V(0, 0, 0), pts = Array.from({ length: SEG + 1 }, () => V(0, 0, 0));
  let was = -1;
  G.userData = { mouth: centre[1] + 1.1, hit: [1.25, centre[1] + 1.2], lift(up, t) {
    const still = up < 0.01;
    if (still && was === 0) return;
    was = still ? 0 : up;
    S.forEach((q, i) => {
      const u = ease(clamp(up * 1.35 - q.late, 0, 1)), shake = calm ? 0 : u * 0.05;
      for (let s = 0; s <= SEG; s++) {
        const k = s / SEG, p = pts[s];
        b.copy(q.n).multiplyScalar(R + 0.22 * Math.sin(Math.min(1, k * 2.2) * 1.57)).addScaledVector(q.fall, q.L * Math.pow(k, 1.35) * 0.95);
        if (b.length() < R + 0.05) b.setLength(R + 0.05);
        a.copy(q.n).multiplyScalar(R).addScaledVector(q.aim, q.L * k);
        a.x += Math.sin(t * 9 + q.w + k * 2) * shake * k;
        a.y += Math.cos(t * 8 + q.w * 2) * shake * k;
        p.copy(b).lerp(a, u).add(C);
        if (p.y < floor) p.y = floor;
      }
      for (let s = 0; s <= SEG; s++) {
        dir.copy(pts[Math.min(SEG, s + 1)]).sub(pts[Math.max(0, s - 1)]).normalize();
        e1.set(dir.y, -dir.x, 0.01).normalize();
        e2.crossVectors(dir, e1);
        const r = mix(0.085, 0.024, s / SEG);
        for (let f = 0; f < SIDE; f++) {
          const w = f / SIDE * 6.2832, o = (i * (SEG + 1) * SIDE + s * SIDE + f) * 3, x = e1.x * Math.cos(w) + e2.x * Math.sin(w), y = e1.y * Math.cos(w) + e2.y * Math.sin(w), z = e1.z * Math.cos(w) + e2.z * Math.sin(w);
          pos[o] = pts[s].x + x * r;
          pos[o + 1] = pts[s].y + y * r;
          pos[o + 2] = pts[s].z + z * r;
          nor[o] = x;
          nor[o + 1] = y;
          nor[o + 2] = z;
        }
      }
    });
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  } };
  G.userData.lift(0, 0);
  return G;
}
function makeWig() {
  const g = makeHair({ centre: [0, 2.15, 0] }), dark = paint("#23292e", { roughness: 0.45, clearcoat: 0.4 });
  mesh(turned([[0, 0], [0.75, 0, 0.05], [0.7, 0.12, 0.05], [0.14, 0.2, 0.06], [0.12, 2], [0, 2]], 36), dark, 0, 0, 0, g);
  return g;
}
function makeGenerator() {
  const g = new T.Group(), R = 1.35, Y = 4.35, teal = paint("#17606c", { roughness: 0.35, clearcoat: 0.7 }), dark = paint("#23292e", { roughness: 0.45, clearcoat: 0.4 }), steel = paint("#eef3f7", { metalness: 1, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.04 });
  mesh(box(2.3, 1, 1.9, 0.14), teal, 0, 0.52, 0, g);
  mesh(box(1.5, 0.5, 0.06, 0.03), dark, 0, 0.55, 0.96, g);
  const lampM = new T.MeshPhysicalMaterial({ color: "#7a5a16", roughness: 0.3, clearcoat: 1, emissive: "#ffb52e", emissiveIntensity: 0 });
  mesh(new T.SphereGeometry(0.1, 20, 14), lampM, 0.55, 0.55, 1, g).scale.z = 0.5;
  const tube = mesh(new T.CylinderGeometry(0.5, 0.5, Y - R - 0.55, 48, 1, true), glass({ body: 0.05 }), 0, (Y - R + 1) / 2 + 0.1, 0, g);
  tube.renderOrder = 4;
  tube.castShadow = false;
  for (const y of [1.06, Y - R + 0.02]) mesh(new T.CylinderGeometry(0.58, 0.62, 0.16, 48), dark, 0, y, 0, g);
  const map = print(64, 512, (c, w, h) => {
    c.fillStyle = "#ecd9ae";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#dcc48f";
    for (let i = 0; i < 16; i++) c.fillRect(0, i * 32, w, 3);
  }), plus = print(64, 512, (c, w, h) => {
    for (let i = 0; i < 4; i++) {
      const y = i * 128 + 64;
      c.fillStyle = "#d3101f";
      c.beginPath();
      c.arc(32, y, 26, 0, 7);
      c.fill();
      c.fillStyle = "#fff";
      c.fillRect(17, y - 4, 30, 8);
      c.fillRect(28, y - 15, 8, 30);
    }
  });
  for (const t of [map, plus]) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
  }
  const H = Y - R - 0.9, belt = new T.MeshPhysicalMaterial({ map, roughness: 0.8 }), load = new T.MeshBasicMaterial({ map: plus, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), sheet = new T.PlaneGeometry(0.56, H);
  const f = mesh(sheet, belt, 0, 1.05 + H / 2, 0.17, g), back = mesh(sheet, belt, 0, 1.05 + H / 2, -0.17, g), pl = new T.Mesh(sheet, load);
  pl.position.set(0, 1.05 + H / 2, 0.19);
  g.add(pl);
  back.rotation.y = Math.PI;
  pl.renderOrder = 3;
  mesh(new T.SphereGeometry(R, 72, 48), steel, 0, Y, 0, g);
  mesh(new T.TorusGeometry(0.62, 0.1, 16, 48), steel, 0, Y - R + 0.16, 0, g).rotation.x = Math.PI / 2;
  mesh(new T.TorusGeometry(R * 0.999, 0.018, 8, 72), paint("#9aa5ad", { metalness: 1, roughness: 0.3 }), 0, Y, 0, g).rotation.x = Math.PI / 2;
  g.userData = { ball: V(0, Y, 0), R, top: Y + R, run(dt, w) {
    map.offset.y -= dt * w * 0.06;
    plus.offset.y -= dt * w * 0.06;
    const k = clamp(w / 5, 0, 1);
    load.opacity += (k - load.opacity) * damp(5, dt);
    lampM.emissiveIntensity = load.opacity * 2.4;
  } };
  return g;
}
function makeWand() {
  const g = new T.Group(), brass = paint("#e0a83a", { metalness: 1, roughness: 0.16 }), red = paint("#c81a28", { roughness: 0.3, clearcoat: 1 }), h = 2.85, r = 0.4;
  mesh(turned([[0, 0], [0.42, 0, 0.05], [0.4, 0.12, 0.05], [0.16, 0.2, 0.05], [0.17, 1.3, 0.06], [0.1, 1.42, 0.03], [0, 1.42]], 36), red, 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.06, 0.06, 1.3, 16), brass, 0, 1.95, 0, g);
  mesh(new T.SphereGeometry(r, 40, 28), brass, 0, h, 0, g);
  g.userData = { mouth: h + r, h, r, hit: [0.55, h + r + 0.1] };
  return g;
}
function makeTube() {
  const g = new T.Group(), m = new T.MeshPhysicalMaterial({ color: "#f4f8fb", roughness: 0.25, clearcoat: 1, emissive: "#bfe9ff", emissiveIntensity: 0 }), cap = paint("#c9ced2", { metalness: 1, roughness: 0.28 });
  mesh(turned([[0, 0], [0.4, 0, 0.05], [0.38, 0.12, 0.05], [0.2, 0.2], [0, 0.2]], 36), paint("#17606c", { roughness: 0.35, clearcoat: 0.7 }), 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.15, 0.15, 2.5, 28), m, 0, 1.55, 0, g);
  for (const y of [0.3, 2.85]) mesh(new T.CylinderGeometry(0.165, 0.165, 0.22, 28), cap, 0, y, 0, g);
  g.userData = { mouth: 2.95, h: 2.8, hit: [0.45, 3.05], glow(k) {
    m.emissiveIntensity = k * 4.5;
  } };
  return g;
}
var foil = () => paint("#ffc23d", { metalness: 0.85, roughness: 0.24, clearcoat: 0.6 });
var pie = turned([[0, 0.17], [0.55, 0.17, 0.02], [0.74, 0.02, 0.02], [0.88, 0.02, 0.01], [0.88, 0, 0.01], [0.72, 0, 0.02], [0.53, 0.15, 0.02], [0, 0.15]], 40);
function makePlates(n = 6) {
  const g = new T.Group(), M = foil();
  for (let i = 0; i < n; i++) mesh(pie, M, 0, i * 0.075, 0, g);
  g.userData = { mouth: 0.7, hit: [0.95, 0.8] };
  return g;
}

// app/labs/spark-lab.js
import { flecks } from "../core/fx.js";
import { sound } from "../core/sound.js";
var PER_CM = 25;
var MAX = 330;
var reachOf = (kv) => kv / PER_CM;
var LONG = 8;
var volts = (kv) => (Math.round(kv / 5) * 5e3).toLocaleString("en-US");
var tidy = (v) => Math.round(v * 10) / 10;
var film = (() => {
  const N = 8, ring = (r, x = 0, y = 1) => Array.from({ length: N }, (_, i) => {
    const a = i / N * 6.2832 + 0.3;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r, 0];
  }), grid = Array.from({ length: N }, (_, i) => [(i % 4 - 1.5) * 2.3, (i / 4 | 0) * 2.6 - 0.2, 0]);
  const by = (p, dx = 0.72, dy = 0.62) => p.map((q) => [q[0] + dx, q[1] + dy, 0.35]), away = grid.map((q, i) => [-9 - i * 0.7, -5 - i % 3, 0]), tip = Array.from({ length: N }, (_, i) => [5 + i % 3 * 0.72, 2 - (i / 3 | 0) * 0.8, 0]), far = tip.map((q) => [q[0] + 8, q[1], 0]);
  return {
    atoms: [...Array(N).fill("P"), ...Array(N).fill("E")],
    extras: "none",
    bonds: [],
    keys: [[0, [...grid, ...by(grid)]], [3, [...grid, ...by(grid)]], [5.4, [...grid, ...away]], [8, [...ring(2.8), ...away]], [11, [...ring(4.1), ...away]], [11.4, [...ring(4.1), ...far]], [13.4, [...ring(2.9, -2.6), ...tip]], [15.6, [...ring(2.9, -2.6), ...tip]], [16.1, [...ring(2.9, -2.6), ...by(ring(2.9, -2.6))]], [19.5, [...ring(2.9, -2.6), ...by(ring(2.9, -2.6))]]],
    captions: [[0, "Everything is full of tiny charges, plus and minus. Here they balance."], [3, "The moving belt carries the minus charges away."], [5.4, "Only plus charges are left on the ball. They push each other apart."], [8.2, "Hairs and foil plates get plus charges too. That is why they jump away from each other.", 10.8], [11.4, "Hold metal close, and minus charges crowd into its tip.", void 0, Array.from({ length: N }, (_, i) => N + i)], [15.5, "They leap through the air. That is the spark!", void 0, Array.from({ length: N }, (_, i) => N + i)], [17.4, "Plus and minus balance again, so the ball is empty.", 18.6]]
  };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>Charges of the same kind push each other away, and when enough of them are packed onto the ball, they jump through the air as a spark.</p></div>
<div><h3>How the round works</h3><p>Turn the crank to charge the ball. Bring the metal wand close and a spark empties it. Then the foil plates go on top of the ball, and the wig goes on the elephant, who holds the ball with its trunk. The last job is a spark of 8 cm or longer. <b>Every spark becomes a dot on the class chart</b>, and the dots line up: twice the volts, twice the spark.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Predict, then measure.</b> Read how far a spark can jump, then bring the wand in slowly. Were you right?</li><li><b>One by one.</b> Why do the plates leave one at a time, and why does the top one go first?</li><li><b>Hair down.</b> With the hair standing up, bring in the wand. What happens to the hair, and why?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does every hair try to get away from its neighbours?</li><li>Where have you felt a small spark like this at home?</li><li>The elephant sits on a plastic block. What would happen without it?</li><li>How is a thundercloud like our metal ball?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Use a school generator and follow its instructions and your school’s rules. Nobody with a pacemaker, insulin pump, cochlear implant or other medical device should be near it, nor anyone who is or may be pregnant. Keep phones and computers well away. For the hair, the person stands on a plastic stool and touches the ball before it is switched on. Switch off and empty the ball with the earthed wand after every run, because you can’t tell by looking whether it is charged. Never copy this with mains electricity.</p></div>
<div><h3>Where it fits</h3><p>Grade 3: electric forces between things that don’t touch (NGSS 3-PS2-3). Middle school: what makes electric forces stronger (MS-PS2-3), and evidence that fields exist (MS-PS2-5). See the demonstration notes from the <a href="https://www2.physics.ox.ac.uk/node/3572">University of Oxford</a>, the <a href="https://physicslabs.colorado.edu/demos/electricity-and-magnetism/electrostatics/electrostatic-machines/van-de-graaff/">University of Colorado</a> and <a href="https://www.sfu.ca/physics/demos/demos-experiments/van-de-graaff-surrey.html">Simon Fraser University</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>The machine is a Van de Graaff generator, and all four effects are real classroom demonstrations. We use 25,000 volts for each centimetre of spark, from an 11 cm spark at about 275,000 volts on a dry day. Real sparks vary with the shape of the metal and the dampness of the air, so real dots would scatter more. Each plus sign stands for a huge number of charges. Some machines charge the ball with minus instead, and everything looks the same.</p></div>`;
var spark_lab_default = {
  id: "spark",
  title: "Lightning ball",
  blurb: "Crank up a giant spark, and stand an elephant’s hair on end.",
  topic: "Static electricity",
  subject: "Physics",
  thumb: "assets/spark.jpg",
  lamp: true,
  filmName: "Charges",
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { V: 0, w: 0, push: 0, auto: 0, angle: 0, dir: -1, dark: false, worn: false, zap: false, plates: false, hair: false, long: false, glowed: false, on: 0, wand: 0, tube: 0, best: 0, cool: 0, verdict: "" };
    let runs = store.get("sparks", []), cleared = null, joy = 0, wire = V2(99, 0, 0);
    if (!Array.isArray(runs)) runs = [];
    const gen = makeGenerator(), G = gen.userData;
    group.add(gen);
    const C = V2(0, 0, 0), block = mesh2(box2(4.7, 0.36, 4.9, 0.1), paint2("#1f7fd0", { roughness: 0.45, clearcoat: 0.4 }), 0, 0.18, 0, group), hairOn = makeHair({ centre: [0, 0, 0], floor: -9 });
    hairOn.scale.setScalar(1.12);
    hairOn.position.set(0, 1.27, 0.05);
    hairOn.visible = false;
    const cables = ["#d8232f", "#20262b", "#2c9a4b"].map((c) => {
      const m = new T2.Mesh(new T2.BufferGeometry(), paint2(c, { roughness: 0.45, clearcoat: 0.4 }));
      m.castShadow = true;
      m.userData.fit = false;
      group.add(m);
      return m;
    }), lay = (m, pts, r = 0.055, n = 44) => {
      m.geometry.dispose();
      m.geometry = new T2.TubeGeometry(new T2.CatmullRomCurve3(pts), n, r, 8);
    };
    const bolt = lightning(group, stage), plus = charges(group, stage), confetti = flecks(group, 70), fleet = makePlates(6);
    fleet.visible = false;
    group.add(fleet);
    const F = fleet.children.map((m, i) => ({ m, i, mode: "home", v: V2(0, 0, 0), s: V2(0, 0, 0), t: 0 }));
    const room = mesh2(new T2.BoxGeometry(0.02, 0.02, 0.02), paint2("#fff"), 0, 0, 0, group);
    room.castShadow = false;
    const top = { place: true, x: 0, z: 0, top: G.top, r: 1.5, ring: 1, bottom: () => G.top, label: "the ball" }, head = { place: true, x: 0, z: 0, top: 5.2, r: 1.6, ring: 1, bottom: () => 5, label: "the elephant" };
    const enough = () => S.V >= 60, big = () => S.V >= LONG * PER_CM + 14, done = () => S.long;
    const hands = createHands({ stage, elephant, group, rules: {
      say: (s) => ui.note(s, 4),
      loud: () => S.w > 0.5 || S.V > 200,
      reach: 5,
      can: (i) => !(i.key === "plates" && S.on),
      targets: (i) => i?.key === "plates" ? [top] : i?.key === "wig" ? [head] : [],
      refuse: () => "",
      onDrop(i) {
        sound.pop(300, 0.1, 0.8);
        i.g.visible = false;
        if (i.key === "wig") {
          S.worn = hairOn.visible = true;
          joy = 0.8;
          ui.note(S.V > 60 ? "" : "The elephant holds on to the ball. Now charge them both!", 4);
        } else {
          S.on = 6;
          fleet.visible = true;
          F.forEach((p) => {
            p.mode = "on";
            p.m.rotation.set(0, p.i, 0);
          });
          ui.note("");
        }
        refresh();
      },
      onTurn(i, d, auto) {
        if (auto) S.auto = 4.5;
        else {
          S.push += Math.abs(d);
          if (Math.abs(d) > 2e-3) S.dir = Math.sign(d);
        }
      },
      next(all) {
        const crank2 = { key: "crank", to: top }, wand2 = { key: "wand", to: { x: C.x + 2.2, z: C.z, top: C.y - 1 } };
        if (S.wand || S.tube || S.on && S.V > 45 && S.w > 0.5) return null;
        if (!S.zap) return enough() ? wand2 : S.auto ? null : crank2;
        if (!S.plates) return !S.on ? { key: "plates", to: top } : S.auto ? null : crank2;
        if (!S.hair) return !S.worn ? { key: "wig", to: head } : S.auto ? null : crank2;
        if (!S.long) return big() ? wand2 : S.auto ? null : crank2;
        return all || hands.idle > 9 ? S.auto ? null : enough() ? { key: "tube", to: { x: C.x + 2.2, z: C.z, top: C.y - 1 } } : crank2 : null;
      }
    } }), items = hands.items;
    const crank = makeCrank(), wandM = makeWand(), tubeM = makeTube(), Wd = wandM.userData;
    hands.add("crank", crank, { kind: "turn", name: "Turn the crank", cy: crank.userData.cy, hit: [1, 2.3] });
    const near = (k) => () => {
      if (S.V < 30) {
        ui.note("The ball is empty. Turn the crank to charge it first.", 4);
        items[k].shake = 0.4;
        return;
      }
      S[k] = 1e-3;
      ui.note("");
    };
    const wand = hands.add("wand", wandM, { kind: "pour", name: "Metal wand", stay: true, depth: 0.5, tilt: 0, onAuto: near("wand") }), tube = hands.add("tube", tubeM, { kind: "pour", name: "Lamp with no wires", stay: true, depth: 0.9, tilt: 0, onAuto: near("tube") });
    hands.add("plates", makePlates(6), { kind: "place", name: "Foil plates" });
    const wigM = makeWig();
    hands.add("wig", wigM, { kind: "place", name: "Wig" });
    const tip = V2(0, 0, 0), dir = V2(0, 0, 0), a = V2(0, 0, 0), b = V2(0, 0, 0), look = V2(0, 0, 0), side = V2(1, 0.05, 0.42).normalize();
    const place = () => {
      const l = wandM.rotation.z;
      return tip.set(wand.pos.x - Math.sin(l) * Wd.h, wand.pos.y + Math.cos(l) * Wd.h, wand.pos.z);
    };
    function zap(gap) {
      const kv = S.V, cm = Math.max(0.2, tidy(gap * 10));
      dir.copy(tip).sub(C).normalize();
      a.copy(C).addScaledVector(dir, G.R);
      b.copy(tip).addScaledVector(dir, -Wd.r);
      bolt.strike(a, b, cm / 9, { c: C, r: G.R });
      sound.crack(clamp2(cm / 11, 0.1, 1));
      S.V = kv * 0.03;
      S.cool = 0.65;
      joy = Math.max(joy, clamp2(cm / 7, 0.3, 1));
      confetti.tick(0.05, 160, 3, ["#d9d4ff", "#ffffff", "#a99bff"], b.x, b.y, b.z);
      if (cm >= 0.8) {
        S.best = Math.max(S.best, cm);
        runs = [...runs, { v: Math.round(kv), cm }].slice(-80);
        cleared = null;
        store.set("sparks", runs);
      }
      if (S.wand) S.wand = Math.max(S.wand, 90);
      const first = !S.zap;
      S.zap = true;
      if (S.plates && S.hair && !S.long && cm >= LONG) {
        S.long = true;
        joy = 3;
        S.verdict = `${cm} cm! That spark took about ${volts(kv)} volts.`;
        [520, 660, 780, 1040].forEach((f, k) => setTimeout(() => sound.pop(f), 260 + k * 110));
        ui.note(S.verdict, 7);
      } else if (S.plates && S.hair && !S.long) ui.note(`Zap! ${cm} cm. Charge it longer for a bigger spark.`, 5);
      else ui.note(S.worn && kv > 100 ? "Zap! The charge is gone, so the hair falls down." : `Zap! ${cm} cm, from about ${volts(kv)} volts.${first ? " Now the ball is empty." : ""}`, 5);
      refresh();
    }
    function fly(dt) {
      const on = F.filter((p) => p.mode === "on"), t0 = on.at(-1);
      on.forEach((p) => {
        const lift = t0 === p ? clamp2((S.V - 30) / 30, 0, 1) * 0.16 : 0;
        p.m.position.set(C.x + Math.sin(S.V * 0.3 + p.i) * lift * 0.1, C.y + G.R - 0.15 + p.i * 0.075 + lift, C.z);
      });
      if (t0 && S.V > 62 && (S.gap = (S.gap || 0) - dt) <= 0) {
        const q = t0.i * 2.4 + 1, x = Math.cos(q);
        t0.mode = "fly";
        t0.t = 0;
        t0.v.set(x * 2.4 + Math.sign(x) * 0.8, 2.6 + Math.random() * 0.8, 0.9 + Math.sin(q) * 1.1);
        t0.s.set(Math.random() * 4 + 2, 1, (Math.random() - 0.5) * 7);
        S.on--;
        S.V -= 5;
        S.gap = 0.42;
        sound.pop(520 + t0.i * 60, 0.12, 1.7);
        joy = Math.max(joy, 0.7);
        if (!S.on) {
          S.plates = true;
          ui.note("Same charge, same push: the plates throw each other off, one by one!", 6);
        }
        refresh();
      }
      for (const p of F) {
        if (p.mode === "fly") {
          p.t += dt;
          p.v.y -= 6.2 * dt;
          p.v.multiplyScalar(1 - 0.35 * dt);
          p.m.position.addScaledVector(p.v, dt);
          p.m.rotation.x += p.s.x * dt;
          p.m.rotation.z += p.s.z * dt;
          if (p.m.position.y < 0.1 && p.v.y < 0) {
            p.mode = "land";
            p.t = 0;
            p.m.position.y = 0.03;
            p.m.rotation.set(0, p.i, 0);
            sound.pop(900, 0.05, 1.5);
          }
        } else if (p.mode === "land") {
          p.t += dt;
          p.m.position.y = 0.03 + Math.abs(Math.sin(p.t * 9)) * 0.16 * Math.exp(-p.t * 5);
        }
      }
      if (fleet.visible && F.every((p) => p.mode === "land" || p.mode === "back") && (S.rest = (S.rest || 0) + dt) > 2.4) {
        let left = 0;
        F.forEach((p) => {
          p.mode = "back";
          a.copy(items.plates.home);
          a.y += p.i * 0.075;
          p.m.position.lerp(a, damp2(5, dt));
          p.m.rotation.set(0, 0, 0);
          left = Math.max(left, p.m.position.distanceTo(a));
        });
        if (left < 0.05) {
          fleet.visible = false;
          S.rest = 0;
          F.forEach((p) => {
            p.mode = "home";
          });
          items.plates.g.visible = true;
          items.plates.pos.copy(items.plates.home);
          refresh();
        }
      }
    }
    function fresh() {
      Object.assign(S, { V: 0, auto: 0, dark: false, worn: false, zap: false, plates: false, hair: false, long: false, glowed: false, on: 0, wand: 0, tube: 0, verdict: "", rest: 0, told: false, seen: 0 });
      fleet.visible = hairOn.visible = false;
      F.forEach((p) => {
        p.mode = "home";
      });
      items.plates.g.visible = items.wig.g.visible = true;
      ui.note("");
      refresh();
    }
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["crank", "wand", "plates", "wig", "tube"],
      extraKeys: [],
      keyName: (i) => ({ crank: "Turn the crank", wand: "Bring the metal wand close", plates: "Put the foil plates on the ball", wig: "Put the wig on the elephant", tube: "Hold the lamp near the ball" })[i.key],
      layout(n) {
        const P = n ? { e: [-2.5, -4.6, 0.75], crank: [-2.9, 4], wand: [2.4, 4.4], plates: [-0.2, 5.4], wig: [4, -4.4], tube: [4.4, 2.6] } : { e: [-4.9, -2.7, 1.15], crank: [4.4, 2.5], wand: [2.1, 2.5], plates: [-1.3, 3.3], wig: [6.3, -0.6], tube: [7.4, 2.4] }, [ex, ez, th] = P.e, f = V2(Math.sin(th), 0, Math.cos(th));
        elephant.place(ex, ez, th);
        elephant.group.position.y = 0.36;
        elephant.group.updateMatrixWorld(true);
        block.position.set(ex + f.x * 0.8, 0.18, ez + f.z * 0.8);
        block.rotation.y = th;
        gen.position.set(ex + f.x * 4.92 - 0.22 * f.z, 0, ez + f.z * 4.92 + 0.22 * f.x);
        C.copy(G.ball).add(gen.position);
        Object.assign(top, { x: C.x, z: C.z });
        a.copy(elephant.group.localToWorld(V2(0, 5.1, 0.1)));
        Object.assign(head, { x: a.x, z: a.z, top: a.y });
        room.position.set(a.x, 7.5, a.z);
        wand.depth = C.z + 0.7;
        tube.depth = C.z + 1;
        hands.layout({ crank: P.crank, wand: P.wand, plates: P.plates, wig: P.wig, tube: P.tube });
        const e = V2(gen.position.x + 1.1, 0.3, gen.position.z + 0.3);
        [0, 1].forEach((i) => {
          const s = i ? 0.25 : -0.25;
          lay(cables[i], n ? [V2(P.crank[0] + s, 0.3, P.crank[1] - 0.7), V2(P.crank[0] + s, 0.07, P.crank[1] - 1.8), V2(gen.position.x - 0.6 + s, 0.07, gen.position.z + 2.2), V2(gen.position.x + s, 0.3, gen.position.z + 0.95)] : [V2(P.crank[0] - 1, 0.3, P.crank[1] - 0.1 + s), V2(P.crank[0] - 1.5, 0.07, P.crank[1] - 0.5 + s), V2(e.x + 0.7, 0.07, e.z + 0.6 + s), V2(e.x, 0.3, e.z + s)]);
        });
        wire.set(99, 0, 0);
        elephant.brush.visible = false;
        elephant.head.add(hairOn);
        hairOn.visible = S.worn;
      },
      leave() {
        elephant.brush.visible = true;
        elephant.reach = 0;
        elephant.head.remove(hairOn);
      },
      // hand the elephant back as it was
      frame: (n) => ({ tall: n ? 9.6 : 7.6, wide: n ? 10.4 : 17, lift: n ? 3.4 : 2.9, z: n ? 1 : 0.3, pitch: n ? 0.12 : 0 }),
      tick(dt, t) {
        if (S.hair && !S.long && !S.told && (S.seen = (S.seen || 0) + dt) > 4 && S.w > 0.5) {
          S.told = S.dark = true;
          refresh();
        }
        stage.dim = S.dark ? 0.86 : 0;
        joy = Math.max(0, joy - dt);
        S.cool = Math.max(0, S.cool - dt);
        const rate = S.auto > 0 ? 9 : S.push / Math.max(dt, 1e-3);
        S.auto = Math.max(0, S.auto - dt);
        S.push = 0;
        S.w += ((rate > S.w ? Math.min(rate, 16) : 0) - S.w) * damp2(rate > S.w ? 7 : hands.held === items.crank ? 2.5 : 1.3, dt);
        S.angle += S.dir * S.w * dt;
        crank.userData.turn(S.angle);
        const amps = clamp2(S.w / 8, 0, 1) * (S.w > 0.4 ? 1 : 0);
        crank.userData.glow(amps * (0.85 + 0.15 * Math.sin(t * 40)));
        G.run(dt, S.w);
        const was = S.V;
        S.V = clamp2(S.V + amps * 46 * (1 - S.V / MAX) * dt - S.V * 6e-3 * dt - (S.tube ? S.V * 0.05 * dt : 0), 0, MAX);
        if (was < 60 !== S.V < 60 || was < 214 !== S.V < 214) refresh();
        hands.tick(dt, t);
        fly(dt);
        confetti.tick(dt);
        for (const [k, it, h, r2, goal] of [["wand", wand, Wd.h, Wd.r, 0.12], ["tube", tube, 1.6, 0.15, 0.75]]) if (S[k]) {
          if (S[k] < 90) {
            S[k] += dt;
            const out = Math.max(goal, 2.9 - S[k] * (S[k] < 1 ? 1.1 : 0.85));
            a.copy(C).addScaledVector(side, G.R + r2 + out);
            a.y -= h;
            (S[k + "At"] ||= it.pos.clone()).lerp(a, damp2(S[k] < 1.2 ? 4 : 12, dt));
            if (S[k] > (k === "tube" ? 7 : 5)) S[k] = 90;
          } else S[k] += dt;
          if (S[k] > 90.9) {
            S[k] = 0;
            S[k + "At"] = null;
            refresh();
          } else if (S[k + "At"]) {
            it.pos.copy(S[k + "At"]);
            it.g.position.copy(it.pos);
          }
        }
        const active = S.wand || hands.held === wand, lean = active ? clamp2(1.25 - Math.abs(wand.pos.x - C.x) / 5, 0, 1) * 0.42 * (Math.sign(wand.pos.x - C.x) || 1) : 0;
        wandM.rotation.z += (lean - wandM.rotation.z) * damp2(8, dt);
        if (S.wand) {
          const l = wandM.rotation.z;
          wand.pos.x += Math.sin(l) * Wd.h;
          wand.pos.y += (1 - Math.cos(l)) * Wd.h;
          wand.g.position.copy(wand.pos);
        }
        place();
        let d = tip.distanceTo(C) - G.R - Wd.r;
        if (d < 0.03) {
          dir.copy(tip).sub(C).normalize();
          wand.pos.addScaledVector(dir, 0.03 - d);
          wand.g.position.copy(wand.pos);
          d = 0.03;
          place();
        }
        if (S.V > 18 && !S.cool && d * 10 <= reachOf(S.V)) zap(d);
        b.copy(tube.pos).setY(clamp2(C.y, tube.pos.y + 0.4, tube.pos.y + 2.7));
        const far = b.distanceTo(C) - G.R - 0.15, r = reachOf(S.V) / 10 * 2.4, lit = r > 0.1 ? clamp2((r - far) / r * 1.8, 0, 1) : 0, glow = lit * (0.8 + 0.2 * Math.sin(t * 37) * Math.sin(t * 23));
        tubeM.userData.glow(glow + (bolt.flash > 0.3 && far < 4 ? 0.5 : 0));
        if (lit > 0.5 && !S.glowed) {
          S.glowed = true;
          ui.note("It glows with no wires! The charge pushes a tiny current through the gas inside.", 6);
          refresh();
        }
        const up = S.worn ? clamp2((S.V - 22) / 130, 0, 1) : 0;
        S.up = mix2(S.up || 0, up, damp2(up > (S.up || 0) ? 2.6 : 9, dt));
        if (hairOn.visible) hairOn.userData.lift(S.up, t);
        if (S.up > 0.85 && !S.hair) {
          S.hair = true;
          joy = 1.6;
          ui.note("Every hair has the same charge, so they all push each other away!", 6);
          refresh();
        }
        elephant.reach += ((S.worn ? 1 : 0) - elephant.reach) * damp2(3, dt);
        plus.tick(dt, C, G.R, S.V / MAX);
        const full = clamp2((S.V - 175) / 130, 0, 1);
        bolt.crackle(C, G.R, full);
        bolt.tick(dt);
        stage.lamp.color.set("#c3b6ff");
        a.copy(C).addScaledVector(side, 1.9);
        stage.lampAt(a.x, a.y, a.z + 0.8);
        stage.lampPower = bolt.flash * 1.5 + full * 0.22 + glow * 0.9;
        sound.hiss(S.w > 0.5 ? 0.03 + 0.04 * amps : full * 0.03, S.w > 0.5 ? 500 + 300 * amps : 3200);
        const x = Math.hypot(wand.pos.x - wire.x, wand.pos.y - wire.y, wand.pos.z - wire.z);
        if (x > 0.03) {
          wire.copy(wand.pos);
          const s = V2(gen.position.x + 1.12, 0.55, gen.position.z - 0.2), w = wand.pos;
          lay(cables[2], [s, V2(s.x + 0.5, 0.12, s.z + 0.2), V2(mix2(s.x, w.x, 0.6), 0.07, mix2(s.z, w.z, 0.75) - 0.3), V2(w.x, Math.max(0.07, w.y - 0.35), w.z - 0.12), V2(w.x, w.y + 0.06, w.z)], 0.045, 36);
        }
        const act = hands.held || hands.busy;
        if (S.worn) look.copy(C);
        else if (act) look.copy(act.pos).setY(act.pos.y + 1.5);
        else if (S.wand) look.copy(tip);
        else if (amps > 0.2 || S.on) look.copy(C);
        else look.copy(stage.camera.position);
        return { wow: joy > 0 ? Math.min(1, joy) : S.up > 0.6 ? 0.5 : amps > 0.4 ? 0.25 : 0, look, quiet: !!S.wand || !!S.tube || F.some((p) => p.mode === "fly") };
      },
      hint() {
        if (!S.zap) return enough() ? "It’s charged! Bring the metal wand close to the ball." : S.w > 0.5 ? "Keep going. The belt carries charge up to the ball." : "Turn the crank to charge the metal ball.";
        if (!S.plates) return !S.on ? "Put the foil plates on top of the ball." : S.w > 0.5 ? "Watch the plates…" : "Turn the crank. What will the plates do?";
        if (!S.hair) return !S.worn ? "Now put the wig on the elephant." : S.w > 0.5 ? "Watch the hair…" : "Turn the crank and watch the hair!";
        if (!S.long) return big() ? "That’s a lot of charge! Bring the wand in slowly." : "Last job: a spark of 8 cm or longer. Charge it right up!";
        return S.glowed ? "Can anyone beat your longest spark?" : "You did it! Now charge the ball and hold the lamp near it.";
      },
      step: () => done() ? null : [!S.zap ? enough() ? 2 : 1 : !S.plates ? 3 : !S.hair ? 4 : 5, 5],
      restart: () => S.zap || S.V > 20 || S.on || S.worn ? fresh : null,
      buttons: () => S.zap ? [{ label: S.dark ? "Open the blinds" : "Close the blinds", go: () => {
        S.dark = !S.dark;
        refresh();
      } }] : [],
      stats: () => [[volts(S.V) + " V", "on the ball"], [Math.floor(reachOf(S.V)) + " cm", "a spark can jump"], [tidy(S.best) + " cm", "longest spark"]],
      chart: {
        empty: "Every spark lands here as a dot. Do the dots make a pattern?",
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
          store.set("sparks", runs);
        },
        html() {
          const X = (v) => 34 + Math.min(300, v) / 300 * 226, Y = (c) => 150 - Math.min(12, c) / 12 * 138, best = Math.max(0, ...runs.map((r) => +r.cm));
          return `<li><div class="t"><span>Spark length in centimetres</span></div><svg viewBox="0 0 268 186" role="img" aria-label="Graph of spark length against volts" style="width:100%;display:block;font-size:12px;font-weight:500">${[0, 3, 6, 9, 12].map((c) => `<line x1="32" x2="264" y1="${Y(c)}" y2="${Y(c)}" stroke="currentColor" stroke-opacity=".3"/><text x="26" y="${Y(c) + 4}" text-anchor="end" fill="currentColor">${c}</text>`).join("")}${[0, 100, 200, 300].map((v) => `<text x="${X(v)}" y="167" text-anchor="middle" fill="currentColor" font-weight="700">${v}</text>`).join("")}<text x="148" y="183" text-anchor="middle" fill="currentColor">thousand volts</text>${runs.map((r) => `<circle cx="${X(+r.v)}" cy="${Y(+r.cm)}" r="${+r.cm === best ? 7 : 5.5}" fill="${+r.cm === best ? "#ff4350" : "#8f7bff"}" fill-opacity=".8" stroke="#fffdf8"/>`).join("")}</svg><ul class="sr">${runs.slice(-25).map((r) => `<li>${volts(+r.v)} volts: ${+r.cm} cm</li>`).join("")}</ul></li>${runs.length ? `<li><div class="t"><span>Longest spark so far</span><b>${best} cm</b></div></li>` : ""}`;
        }
      },
      debug: { S, fresh, C, F }
    };
    return lab;
  }
};
export {
  MAX,
  PER_CM,
  spark_lab_default as default,
  reachOf
};
