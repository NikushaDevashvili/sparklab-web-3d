// app/labs/mol-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, calm as calm2, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";

// app/core/mol.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, FONT } from "../core/kit.js";
import { label } from "../core/rice.js";
import { tr, onLang } from "../core/i18n.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { EL, KEYS, BOOK, ready, face, near, rings, blank, add, copy, shape, settle, build } from "./mol-chem.js";
var M4 = new T.Matrix4();
var Q0 = new T.Quaternion();
var QB = new T.Quaternion();
var P = V();
var S3 = V();
var UP = V(0, 1, 0);
var D = V();
var A = V();
var B = V();
var N3 = V();
var C = new T.Color();
var FRONT = V(0, 0, 1);
var R = 2.62;
var GOLD = "#ffb52e";
var letters = null;
var letter = () => letters ||= Object.fromEntries(KEYS.map((k) => [k, print(128, 128, (c, w) => {
  c.clearRect(0, 0, w, w);
  c.font = `800 ${k.length > 1 ? 74 : 92}px ${FONT}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = EL[k].ink;
  c.fillText(k, w / 2, w / 2 + 6);
})]));
function createModel(parent, max = 64) {
  const g = new T.Group();
  parent.add(g);
  const inst = (geo, mat, n) => {
    const m = new T.InstancedMesh(geo, mat, n);
    m.frustumCulled = false;
    m.castShadow = false;
    m.count = 0;
    g.add(m);
    return m;
  };
  const balls = inst(new T.SphereGeometry(1, 28, 20), new T.MeshPhysicalMaterial({ roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.2 }), max), stick = inst(new T.CylinderGeometry(1, 1, 1, 12), new T.MeshStandardMaterial({ roughness: 0.35 }), max * 3), knob = inst(new T.SphereGeometry(1, 16, 12), new T.MeshStandardMaterial({ roughness: 0.3, emissive: "#ffffff", emissiveIntensity: 0.1 }), max), halo = new T.Mesh(new T.RingGeometry(0.2, 0.27, 40), new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthTest: false, toneMapped: false }));
  halo.renderOrder = 6;
  halo.visible = false;
  g.add(halo);
  for (const m of [balls, stick, knob]) for (let i = 0; i < m.instanceMatrix.count; i++) m.setColorAt(i, C.set("#ffffff"));
  const text = {};
  for (const k of KEYS) {
    text[k] = inst(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: letter()[k], transparent: true, depthWrite: false, toneMapped: false }), max);
    text[k].renderOrder = 4;
  }
  const ring = [0, 1, 2, 3].map(() => {
    const m = new T.Mesh(new T.TorusGeometry(0.82, 0.055, 10, 48), new T.MeshBasicMaterial({ color: "#d9a8ff", toneMapped: false }));
    m.visible = false;
    g.add(m);
    return m;
  });
  const rod = (a, b, r, col, n) => {
    D.subVectors(b, a);
    const l = D.length() || 1e-3;
    stick.setMatrixAt(n, M4.compose(P.addVectors(a, b).multiplyScalar(0.5), QB.setFromUnitVectors(UP, D.multiplyScalar(1 / l)), S3.set(r, l, r)));
    stick.setColorAt(n, C.set(col));
    return n + 1;
  };
  return { g, balls, halo, draw(list, t = 0) {
    let nb = 0, ns = 0, nk = 0, nr = 0;
    const nt = Object.fromEntries(KEYS.map((k) => [k, 0]));
    halo.visible = false;
    for (const { m, q = Q0, x = 0, y = 0, z = 0, k = 1, sel = -1, hot = -1, glow = false, out, fade = 1, to } of list) {
      const W = m.a.map((a, i) => {
        const v = out && out[i] || V();
        v.set(...a.p).applyQuaternion(q).multiplyScalar(k);
        v.x += x;
        v.y += y;
        v.z += z;
        if (out) out[i] = v;
        return v;
      });
      for (const [i, j, n] of m.b) {
        const free2 = m.a[i].e === "*" || m.a[j].e === "*";
        A.copy(W[i]);
        B.copy(W[j]);
        if (free2) {
          ns = rod(A, B, 0.05 * k * fade, GOLD, ns);
          continue;
        }
        if (n === 1) {
          ns = rod(A, B, 0.075 * k * fade, "#dfe5ee", ns);
          continue;
        }
        D.subVectors(B, A);
        N3.crossVectors(D, FRONT);
        if (N3.lengthSq() < 0.01) N3.set(1, 0, 0);
        N3.normalize();
        for (let s = 0; s < n; s++) {
          const o = (s - (n - 1) / 2) * 0.17 * k;
          ns = rod(A.copy(W[i]).addScaledVector(N3, o), B.copy(W[j]).addScaledVector(N3, o), 0.056 * k * fade, "#dfe5ee", ns);
        }
      }
      m.a.forEach((a, i) => {
        const p = W[i];
        if (a.e === "*") {
          const on = i === sel || i === hot, r2 = (on ? 0.15 + Math.sin(t * 5) * 0.015 : 0.115) * k * fade;
          knob.setMatrixAt(nk, M4.compose(p, Q0, S3.setScalar(r2)));
          knob.setColorAt(nk++, C.set(on ? "#fff07a" : GOLD));
          if (on) {
            halo.visible = true;
            halo.position.copy(p);
            halo.position.z += 0.3;
            halo.scale.setScalar(k * (1.05 + Math.sin(t * 5) * 0.08));
          }
          return;
        }
        const r = EL[a.e].ball * k * fade;
        balls.setMatrixAt(nb, M4.compose(p, Q0, S3.setScalar(r)));
        balls.setColorAt(nb++, C.set(EL[a.e].col));
        const T1 = text[a.e];
        T1.setMatrixAt(nt[a.e]++, M4.compose(P.copy(p).setZ(p.z + r * 1.01), Q0, S3.setScalar(r * 1.45)));
      });
      if (to) ns = rod(A.copy(W[to.h]), B.copy(to.p), 0.05 * k, "#fff07a", ns);
      if (glow) {
        for (const w of rings(m)) if (w.length === 6 && nr < 4) {
          const o = ring[nr++];
          o.visible = true;
          A.set(0, 0, 0);
          for (const i of w) A.addScaledVector(W[i], 1 / 6);
          D.subVectors(W[w[0]], A);
          B.subVectors(W[w[1]], A);
          N3.crossVectors(D, B).normalize();
          o.position.copy(A);
          o.quaternion.setFromUnitVectors(FRONT, N3);
          o.scale.setScalar(k * fade);
        }
      }
    }
    for (let i = nr; i < 4; i++) ring[i].visible = false;
    balls.count = nb;
    stick.count = ns;
    knob.count = nk;
    for (const k of KEYS) {
      text[k].count = nt[k];
      text[k].visible = nt[k] > 0;
      text[k].instanceMatrix.needsUpdate = true;
    }
    for (const m of [balls, stick, knob]) {
      m.visible = m.count > 0;
      m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    }
  } };
}
function makeLens() {
  const g = new T.Group(), brass = paint("#d9a441", { metalness: 0.85, roughness: 0.28 }), wood = paint("#6e4527", { roughness: 0.5 }), disc = new T.Mesh(new T.CircleGeometry(R, 72), new T.MeshBasicMaterial({ toneMapped: false, map: print(512, 512, (c, w) => {
    const q = c.createRadialGradient(w / 2, w * 0.42, 20, w / 2, w / 2, w / 2);
    q.addColorStop(0, "#2c4584");
    q.addColorStop(0.62, "#1a2a5c");
    q.addColorStop(1, "#0d1738");
    c.fillStyle = q;
    c.fillRect(0, 0, w, w);
    c.fillStyle = "rgba(170,200,255,.13)";
    for (let y = 26; y < w; y += 42) for (let x = 26; x < w; x += 42) {
      c.beginPath();
      c.arc(x, y, 2.6, 0, 7);
      c.fill();
    }
  }) }));
  disc.position.z = -0.95;
  g.add(disc);
  const rim = mesh(new T.TorusGeometry(R + 0.1, 0.16, 18, 84), brass, 0, 0, -0.75, g);
  void rim;
  mesh(new T.TorusGeometry(R - 0.02, 0.05, 10, 84), paint("#8a6420", { metalness: 0.8, roughness: 0.4 }), 0, 0, -0.62, g).castShadow = false;
  const post = mesh(new T.CylinderGeometry(0.13, 0.17, 1, 18), brass, 0, 0, -0.8, g), foot = mesh(turned([[0, 0], [1.25, 0, 0.06], [1.2, 0.16, 0.08], [0.35, 0.3, 0.12], [0.22, 0.5], [0, 0.5]], 44), wood, 0, 0, -0.8, g);
  const n = 46, dots = new T.InstancedMesh(new T.CircleGeometry(1, 14), new T.MeshBasicMaterial({ transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }), n), L = Array.from({ length: n }, (_, i) => ({ x: 0, y: 9, v: 1, s: 1, p: i * 1.7 }));
  dots.frustumCulled = false;
  dots.castShadow = false;
  dots.visible = false;
  dots.renderOrder = 1;
  g.add(dots);
  let mode = "", time = 0, power = 0;
  return {
    g,
    legs(h) {
      post.scale.y = Math.max(0.1, h - R - 0.2);
      post.position.y = -R - 0.15 - post.scale.y / 2;
      foot.position.y = -h;
    },
    show(kind, colour) {
      mode = kind;
      power = 1;
      time = 0;
      for (let i = 0; i < n; i++) {
        const q = L[i];
        q.x = (Math.random() - 0.5) * 2 * R;
        q.y = (Math.random() - 0.5) * 2 * R;
        q.v = 0.5 + Math.random() * 0.9;
        q.s = 0.035 + Math.random() * 0.07;
        dots.setColorAt(i, C.set(colour).lerp(D2.set("#ffffff"), Math.random() * 0.5));
      }
      dots.instanceColor.needsUpdate = true;
    },
    hush() {
      mode = "";
    },
    tick(dt) {
      power += ((mode ? 1 : 0) - power) * damp(3, dt);
      dots.visible = power > 0.02;
      if (!dots.visible) return;
      time += dt;
      const up = mode === "rain" ? -2.6 : mode === "snow" ? -0.55 : mode === "fire" ? 2.4 : 0.9;
      for (let i = 0; i < n; i++) {
        const q = L[i];
        if (!calm) q.y += up * q.v * dt;
        q.x += Math.sin(time * 1.6 + q.p) * dt * (mode === "rain" ? 0 : 0.35);
        const lim = Math.sqrt(Math.max(0, R * R - q.x * q.x));
        if (q.y > lim) {
          q.y = -lim;
          q.x = (Math.random() - 0.5) * (mode === "fire" ? 1.6 : 1.9 * R);
        }
        if (q.y < -lim) {
          q.y = lim;
          q.x = (Math.random() - 0.5) * 1.9 * R;
        }
        const e = clamp((R - Math.hypot(q.x, q.y)) * 3, 0, 1), s = Math.max(1e-3, q.s * power * e * (mode === "fire" ? 1.5 - (q.y / R + 1) * 0.55 : 1));
        dots.setMatrixAt(i, M4.compose(P.set(q.x, q.y, -0.9), Q0, S3.set(mode === "rain" ? s * 0.45 : s, mode === "rain" ? s * 2.1 : s, 1)));
      }
      dots.instanceMatrix.needsUpdate = true;
    }
  };
}
var D2 = new T.Color();
function makeBowl(k) {
  const g = new T.Group(), e = EL[k], r = 0.27, geo = [];
  mesh(turned([[0, 0.02], [0.3, 0.02, 0.04], [0.36, 0.1, 0.03], [0.66, 0.56, 0.1], [0.68, 0.6, 0.02], [0.6, 0.6, 0.02], [0.32, 0.14, 0.06], [0, 0.12]], 40), paint("#fbf6ec", { roughness: 0.3, clearcoat: 0.6 }), 0, 0, 0, g);
  for (const [x, y, z] of [[-0.27, 0.44, -0.12], [0.27, 0.44, -0.12], [0, 0.42, 0.27], [-0.02, 0.5, -0.32], [0.3, 0.52, 0.22], [-0.32, 0.52, 0.2]]) {
    const s = new T.SphereGeometry(r * 0.92, 16, 11);
    s.translate(x, y, z);
    geo.push(s);
  }
  const top = new T.SphereGeometry(r * 1.12, 22, 16);
  top.translate(0, 0.86, 0.08);
  geo.push(top);
  mesh(mergeGeometries(geo), paint(e.col, { roughness: 0.24, clearcoat: 0.7 }), 0, 0, 0, g);
  const t = new T.Mesh(new T.PlaneGeometry(0.5, 0.5), new T.MeshBasicMaterial({ map: letter()[k], transparent: true, depthWrite: false, toneMapped: false }));
  t.position.set(0, 0.86, 0.08 + r * 1.14);
  g.add(t);
  const n = e.hands, arms = [];
  for (let i = 0; i < n; i++) {
    const a = n === 1 ? Math.PI / 2 : n === 2 ? Math.PI / 2 + (i ? 1 : -1) * 0.9 : n === 3 ? Math.PI / 2 + (i - 1) * 1.15 : Math.PI / 2 + (i - 1.5) * 0.85, c = new T.CylinderGeometry(0.03, 0.03, 0.26, 8);
    c.translate(0, r * 1.12 + 0.1, 0);
    c.rotateZ(a - Math.PI / 2);
    c.translate(0, 0.86, 0.08);
    const s = new T.SphereGeometry(0.07, 12, 9);
    s.translate(Math.cos(a) * (r * 1.12 + 0.26), 0.86 + Math.sin(a) * (r * 1.12 + 0.26), 0.08);
    arms.push(c, s);
  }
  mesh(mergeGeometries(arms), paint(GOLD, { roughness: 0.35 }), 0, 0, 0, g).castShadow = false;
  const l = label(0.42, 460, 66).say(e.name);
  l.position.set(0, 0.1, 0.85);
  l.userData.fit = true;
  g.add(l);
  g.userData = { mouth: 1.45, hit: [0.7, 1.5] };
  return g;
}
var plane = (q) => {
  ready(q);
  if (q.flat) return q.flat;
  const F = face(q.m), X = F.map((p) => p[0]), Y = F.map((p) => p[1]);
  return q.flat = { F, w: Math.max(...X.map(Math.abs)) + 0.55, h: Math.max(...Y.map(Math.abs)) + 0.55 };
};
function mini(c, q, x, y, w, h, known, dark = "#4d66ab") {
  const { F, w: a, h: b } = plane(q), k = Math.min(w / 2 / a, h / 2 / b, 34), at = (i) => [x + F[i][0] * k, y - F[i][1] * k];
  c.lineCap = "round";
  for (const [i, j, n] of q.m.b) {
    const [ax, ay] = at(i), [bx, by2] = at(j), l = Math.hypot(bx - ax, by2 - ay) || 1, nx = -(by2 - ay) / l, ny = (bx - ax) / l;
    for (let s = 0; s < n; s++) {
      const o = (s - (n - 1) / 2) * 6.5;
      c.strokeStyle = known ? "#dfe5ee" : dark;
      c.lineWidth = n > 1 ? 4 : 6;
      c.beginPath();
      c.moveTo(ax + nx * o, ay + ny * o);
      c.lineTo(bx + nx * o, by2 + ny * o);
      c.stroke();
    }
  }
  F.map((p, i) => i).sort((i, j) => F[i][2] - F[j][2]).forEach((i) => {
    const e = EL[q.m.a[i].e], [px, py] = at(i);
    c.fillStyle = known ? e.col : dark;
    c.beginPath();
    c.arc(px, py, Math.max(5, e.ball * k * 1.15), 0, 7);
    c.fill();
    if (known) {
      c.fillStyle = "rgba(255,255,255,.35)";
      c.beginPath();
      c.arc(px - e.ball * k * 0.35, py - e.ball * k * 0.4, e.ball * k * 0.32, 0, 7);
      c.fill();
    }
  });
}
var miniSvg = (q) => {
  const { F, w: a, h: b } = plane(q), k = Math.min(130 / a, 62 / b, 34), f = (v) => v.toFixed(1), at = (i) => [140 + F[i][0] * k, 70 - F[i][1] * k];
  return `<svg viewBox="0 0 280 140" style="background:#1a2a5c;border-radius:18px;margin-top:6px" aria-hidden="true">${q.m.b.map(([i, j, n]) => {
    const [ax, ay] = at(i), [bx, by2] = at(j), l = Math.hypot(bx - ax, by2 - ay) || 1;
    return [...Array(n)].map((_, s) => {
      const o = (s - (n - 1) / 2) * 6, nx = -(by2 - ay) / l * o, ny = (bx - ax) / l * o;
      return `<line x1="${f(ax + nx)}" y1="${f(ay + ny)}" x2="${f(bx + nx)}" y2="${f(by2 + ny)}" stroke="#dfe5ee" stroke-width="${n > 1 ? 3 : 5}"/>`;
    }).join("");
  }).join("")}${F.map((p, i) => i).sort((i, j) => F[i][2] - F[j][2]).map((i) => {
    const e = EL[q.m.a[i].e], [x, y] = at(i);
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(e.ball * k * 1.15)}" fill="${e.col}"/>`;
  }).join("")}</svg>`;
};
function makeCabinet() {
  const g = new T.Group(), W = 5.3, H = 5.72, c = document.createElement("canvas");
  c.width = 1060;
  c.height = 1144;
  const x = c.getContext("2d"), t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  mesh(box(W + 0.3, H + 0.3, 0.3, 0.08), paint("#7a5232", { roughness: 0.55 }), 0, H / 2 + 0.1, -0.17, g);
  const f = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
  f.position.set(0, H / 2 + 0.1, 0);
  g.add(f);
  const legs = [-2, 2].map((px) => mesh(box(0.22, 1, 0.3, 0.04), paint("#7a5232", { roughness: 0.55 }), px, 0, -0.17, g));
  let last = [{}, ""];
  const word = (s, px, py, size, max, col, align = "center") => {
    x.font = `700 ${size}px ${FONT}`;
    const w = x.measureText(s).width;
    if (w > max) x.font = `700 ${size * max / w}px ${FONT}`;
    x.textAlign = align;
    x.textBaseline = "middle";
    x.fillStyle = col;
    x.fillText(s, px, py);
  };
  const draw = () => {
    const [got, hot] = last, n = BOOK.filter((q) => got[q.id]).length;
    x.fillStyle = "#101b3d";
    x.fillRect(0, 0, 1060, 1144);
    word(tr("Molecule cabinet"), 34, 46, 50, 700, "#ffffff", "left");
    word(`${n} / ${BOOK.length}`, 1026, 46, 54, 260, "#ffd34d", "right");
    BOOK.forEach((q, i) => {
      ready(q);
      const px = 10 + i % 4 * 260, py = 88 + (i / 4 | 0) * 175, on = !!got[q.id];
      x.fillStyle = on ? "#24407f" : "#192750";
      x.beginPath();
      x.roundRect(px + 5, py + 4, 250, 166, 20);
      x.fill();
      if (q.id === hot) {
        x.strokeStyle = "#ffe14d";
        x.lineWidth = 7;
        x.stroke();
      }
      mini(x, q, px + 130, py + (on ? 68 : 86), 226, on ? 112 : 140, on);
      if (on) word(q.formula, px + 130, py + 144, 42, 226, "#ffffff");
    });
    t.needsUpdate = true;
  };
  onLang(draw);
  draw();
  return { g, show(got, hot = "") {
    last = [{ ...got }, hot];
    draw();
  }, legs(h) {
    for (const l of legs) {
      l.scale.y = Math.max(0.01, h);
      l.position.y = -h / 2 + 0.05;
    }
  } };
}
function createHandsFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.9;
  s.add(stage.makeSky([0.1, 0.15, 0.3], 5));
  const sun = new T.DirectionalLight("#fff4de", 2.6);
  sun.position.set(-4, 8, 9);
  s.add(sun);
  const root = new T.Group();
  s.add(root);
  const model = createModel(root, 70);
  let mt = 0;
  const calmDown = (m, n = 500) => {
    const h = shape(m);
    for (let k = 0; k < 8; k++) settle(m, h, 40, 0.1 * (1 - k / 8));
    settle(m, h, n);
    const F = face(m);
    m.a.forEach((a, i) => {
      a.p = F[i];
    });
    return m;
  }, one = (e) => {
    const m = blank();
    add(m, e);
    return calmDown(m, 300);
  }, get = (id) => {
    const m = copy(ready(BOOK.find((q) => q.id === id)).m), F = face(m);
    m.a.forEach((a, i) => {
      a.p = [...F[i]];
    });
    return m;
  };
  const alone = ["H", "O", "N", "C"].map(one), H1 = one("H"), H2 = get("h2"), O1 = one("O"), W = get("h2o"), O2 = get("o2"), N2 = get("n2"), ET = get("etoh"), DM = get("dme"), BZ = get("c6h6"), flip = (m) => {
    m.a.forEach((a) => {
      a.p[1] *= -1;
    });
    return m;
  };
  {
    const o = W.a.find((a) => a.e === "O"), h = W.a.find((a) => a.e === "H");
    if (o.p[1] < h.p[1]) flip(W);
  }
  const L = [...Array(6)].map(() => {
    const l = label(0.95, 640, 62);
    l.base = l.scale.clone();
    l.visible = false;
    s.add(l);
    return l;
  }), qs = [...Array(6)].map(() => new T.Quaternion()), E = V(), fade = (v, d) => ease(clamp(v / d, 0, 1));
  let shown = [];
  return {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    end: film2.end,
    camera: cam,
    tip: "Press a ball to see what it is.",
    pick(x, y, px) {
      let best = null, d0 = 90;
      const v = V();
      for (const it of shown) for (let i = 0; i < it.m.a.length; i++) {
        const p = it.out[i];
        if (!p || it.m.a[i].e === "*" && false) continue;
        const q = px(v.copy(p).add(root.position)), d = Math.hypot(q[0] - x, q[1] - y);
        if (d < d0) {
          d0 = d;
          best = { name: it.m.a[i].e === "*" ? "A free hand" : EL[it.m.a[i].e].name, x: q[0], y: q[1] };
        }
      }
      return best;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt;
      const tall = stage.vw / stage.vh < 0.85;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const Dz = 4.6 / Math.tan(Math.PI / 12) * Math.max(1, (tall ? 0.98 : 1.5) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0, Dz);
      cam.lookAt(0, 0, 0);
      root.position.y = tall ? 0.5 : 0.55;
      const [a1, a2, a3, a4, a5] = film2.at, list = [], say = (i, w, x, y, on, size = 1) => {
        const l = L[i];
        l.visible = on;
        if (!on) return;
        l.say(...Array.isArray(w) ? w : [w]);
        l.scale.copy(l.base).multiplyScalar((tall ? 1.05 : 0.8) * size);
        l.position.set(x, y + root.position.y, 1.5);
      }, turn = (i, a, b = 0) => qs[i].setFromEuler(new T.Euler(b, a, 0));
      for (const l of L) l.visible = false;
      const put = (m, x, y, k, q, more = {}) => {
        const it = { m, x, y, k, q, out: [], ...more };
        list.push(it);
        return it;
      }, sway = calm ? 0 : Math.sin(t * 0.8) * 0.35;
      if (mt < a1) alone.forEach((m, i) => {
        const u = fade(mt - i * 0.7, 0.7), x = tall ? i % 2 ? 2 : -2 : (i - 1.5) * 3.5, y = tall ? i < 2 ? 2 : -1.8 : 0.3;
        put(m, x, y, 1.15 * u, turn(i, sway + i));
        say(i, [EL[["H", "O", "N", "C"][i]].name, ["1 hand", "2 hands", "3 hands", "4 hands"][i]], x, y - 2.05, u > 0.6);
      });
      else if (mt < a2) {
        const u = fade(mt - a1 - 1, 1.6), v = mt - a1 > 2.6;
        if (!v) {
          const d = mix(3, 0.75, u);
          put(H1, -d, 0.2, 1.7, qs[0].setFromAxisAngle(FRONT, -Math.atan2(H1.a[1].p[1] - H1.a[0].p[1], H1.a[1].p[0] - H1.a[0].p[0])));
          put(H1, d, 0.2, 1.7, qs[1].setFromAxisAngle(FRONT, Math.PI - Math.atan2(H1.a[1].p[1] - H1.a[0].p[1], H1.a[1].p[0] - H1.a[0].p[0])));
        } else put(H2, 0, 0.2, 2.1 + 0.3 * Math.exp(-(mt - a1 - 2.6) * 3), turn(0, sway * 0.4));
        say(0, v ? "Hydrogen H₂" : "Hydrogen", 0, -2, true);
      } else if (mt < a3) {
        const v = fade(mt - a2 - 0.6, 1.8), done = mt - a2 > 2.5;
        if (!done) {
          put(O1, 0, 0.7, 1.7, turn(0, 0));
          for (const k of [-1, 1]) put(H1, k * mix(4.2, 1.5, v), mix(-1.6, -0.5, v), 1.7, qs[k > 0 ? 1 : 2].setFromAxisAngle(FRONT, (k > 0 ? Math.PI * 0.8 : Math.PI * 0.2) - Math.atan2(H1.a[1].p[1] - H1.a[0].p[1], H1.a[1].p[0] - H1.a[0].p[0])));
        } else put(W, 0, 0.3, 2 + 0.3 * Math.exp(-(mt - a2 - 2.5) * 3), turn(0, sway * 0.5));
        say(0, done ? "Water H₂O" : ["Oxygen", "2 hands"], 0, -2.1, true);
      } else if (mt < a4) {
        const x = tall ? 0 : 3;
        put(O2, tall ? 0 : -x, tall ? 1.9 : 0.3, 1.75 * fade(mt - a3, 0.6), turn(0, sway * 0.5));
        put(N2, x, tall ? -1.5 : 0.3, 1.75 * fade(mt - a3 - 1.4, 0.6), turn(1, sway * 0.5));
        say(0, ["Oxygen O₂", "two hands each"], tall ? 0 : -x, tall ? 0.35 : -1.7, true);
        say(1, ["Nitrogen N₂", "three hands each"], x, tall ? -3.05 : -1.7, mt > a3 + 1.7);
      } else if (mt < a5) {
        const x = tall ? 0 : 3.4, k = tall ? 1.05 : 1.2;
        put(ET, tall ? 0 : -x, tall ? 2.1 : 0.4, k * fade(mt - a4, 0.7), turn(0, sway * 0.6));
        put(DM, x, tall ? -1.6 : 0.4, k * fade(mt - a4 - 1.6, 0.7), turn(1, sway * 0.6));
        say(0, ["Ethanol C₂H₆O", "a liquid"], tall ? 0 : -x, tall ? 0.3 : -2, true);
        say(1, ["Dimethyl ether C₂H₆O", "a gas"], x, tall ? -3.4 : -2, mt > a4 + 2, 1);
      } else {
        put(BZ, 0, -0.05, 1.02 * fade(mt - a5, 0.8), turn(0, sway * 0.7), { glow: mt > a5 + 2.4 });
        say(0, "Benzene C₆H₆", 0, tall ? -3.4 : -2.75, true);
      }
      shown = list;
      model.draw(list, t);
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/mol-lab.js
import { EL as EL2, KEYS as KEYS2, BOOK as BOOK2, blank as blank2, copy as copy2, add as add2, join, free, hands as handsOf, owner, real, single, ends, fill, path, near as near2, rings as rings2, shape as shape2, settle as settle2, strain, know, ready as ready2, formula, guide } from "./mol-chem.js";
import { sound } from "../core/sound.js";
var film = { create: createHandsFilm, at: [7, 13, 19, 25, 32], end: 38, captions: [[0, "Every atom has its own number of hands. Hydrogen has one, oxygen two, nitrogen three and carbon four."], [7, "A hand is an electron that looks for a partner. Two atoms share a pair of electrons, and that holds them together."], [13, "Oxygen has two hands, so it holds two hydrogens. Now no hand is free. This is water."], [19, "Two atoms can also hold with two hands, or even with three. The more hands, the harder it is to pull them apart."], [25, "Count the atoms: both have the same ones. Only the order is different, and one is a liquid, the other a gas."], [32, "In benzene six carbons make a ring. The extra electrons run around the whole ring, so all six bonds are equal."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>Every atom can hold a certain number of others, and the order in which they hold makes the substance.</p></div>
<div><h3>How the round works</h3><p>The class guesses how many hydrogens one oxygen can hold, and builds water. After that every pupil can build freely or solve a riddle. When all hands hold, the molecule is checked. If it is one of the 24 in the book, it moves into the cabinet. The dark shapes in the cabinet show what is still hidden.</p></div>
<div><h3>Three things to try</h3><ul><li><b>The twins.</b> Build two different substances from two carbons, six hydrogens and one oxygen.</li><li><b>Two hands, three hands.</b> Oxygen gas needs two hands between the atoms, nitrogen gas three. Can hydrogen do that?</li><li><b>The ring.</b> Put six carbons in a chain, close the ring, let every second pair hold with two hands, and fill the rest with hydrogen.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why is there no H₃O among the finished molecules?</li><li>What does the small number in H₂O say? What would H₂O₂ be?</li><li>The same atoms, but one is a liquid and one a gas. What is different?</li><li>Why can carbon build so many more molecules than hydrogen?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Use a molecule kit, or modelling clay and toothpicks. Small balls are not for children under three. The Royal Society of Chemistry has a <a href="https://edu.rsc.org/outreach/bonding-workshop-chemistry-for-all-project-14-16-years/4015957.article">workshop with models of simple molecules and hydrocarbons</a>. Some molecules in our cabinet are poisonous or burn easily: here we build only models.</p></div>
<div><h3>Where it fits</h3><p>Middle and high school: atoms and molecules, formulas and valence, isomers, the benzene ring (NGSS MS-PS1-1, AP Chemistry 2.5 and 2.7). In the Georgian exam programme it belongs to 1.2 (formulas and valence), 6.1 (organic molecules and isomers) and 6.4 (benzene).</p></div>
<div><h3>What is real and what is simplified</h3><p>The bond lengths come from measured covalent radii, and the angles from the usual rules: 109.5° around carbon, 104.5° in water, 120° beside a double bond. Atoms have no colours and no letters, and their hands are pairs of shared electrons. We use the usual number of hands only. Carbon monoxide, ozone, sulfuric acid and charged ions do not follow it, so they cannot be built here. In real benzene all six bonds are equal, and the violet ring shows that. A finished molecule that is not in our book can still be a real one.</p></div>`;
var LEARNED = ["Every atom has its own number of hands: H 1, O 2, N 3, C 4.", "A molecule is finished when no hand is free.", "The same atoms in another order make another substance."];
var ASK = [
  { q: "Carbon has four hands. How many hydrogens can one carbon hold?", right: "Four", wrong: ["Two", "As many as you like"], why: "Each hydrogen takes one hand. Four hands hold four hydrogens. That is methane, the gas in the kitchen." },
  { q: "What does the small 2 in H₂O mean?", right: "There are two hydrogen atoms", wrong: ["There are two oxygen atoms", "There are two molecules"], why: "The small number belongs to the letter before it. H₂O has two hydrogens and one oxygen." },
  { q: "Ethanol and dimethyl ether have the same atoms. Why are they different?", right: "The atoms hold each other in another order", wrong: ["One of them is heavier", "One has more oxygen"], why: "In ethanol the oxygen sits at the end, in the ether between two carbons. That changes everything about them." }
];
var TWINS = { etoh: "dme", dme: "etoh", c4a: "c4b", c4b: "c4a" };
var by = (id) => BOOK2.find((q) => q.id === id);
var mol_lab_default = {
  id: "mol",
  title: "Molecule builder",
  blurb: "Atoms have hands. Click them together and fill the cabinet.",
  topic: "Atoms and formulas",
  thumb: "assets/mol.jpg",
  mood: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "guess", t: 0, bet: null, m: blank2(), sel: -1, hot: -1, back: [], heat: 0, spin: 0, q: new T2.Quaternion(), k: 1, joy: 0, riddle: "h2o", solved: 0, found: null, over: false, story: true, pop: 0, last: null };
    let data = store.get("mol", {}), res = null, cleared = null, times = 0, narrow = false, table = "", plan = null, ghost = null, grab = null, twin = false;
    if (!data || typeof data !== "object" || Array.isArray(data)) data = {};
    data.got = data.got && typeof data.got === "object" ? data.got : {};
    data.riddles = +data.riddles || 0;
    const lens = makeLens(), model = createModel(lens.g), cab = makeCabinet(), party = createParty(group), look = V2(0, 3, 0), out = [], ray = new T2.Raycaster(), m2 = new T2.Vector2(), flat = new T2.Plane(new T2.Vector3(0, 0, 1), 0), P1 = V2(), QX = new T2.Quaternion(), AX = V2(), ghostM = blank2(), GQ = new T2.Quaternion();
    group.add(lens.g, cab.g);
    const roof = new T2.Mesh(new T2.BoxGeometry(0.1, 0.1, 0.1), new T2.MeshBasicMaterial({ visible: false }));
    group.add(roof);
    const mouth = { x: 0, z: 0, top: 5, bottom: () => 3, label: "the lens" }, count = () => BOOK2.filter((q) => data.got[q.id]).length, save = () => store.set("mol", data), go = (p) => {
      S.phase = p;
      S.t = 0;
      lay();
      refresh();
    }, building = () => S.phase === "story" || S.phase === "free", bowls = () => S.phase === "story" ? ["H", "O"] : KEYS2;
    const hands = createHands({ stage, elephant, group, rules: {
      depth: 0,
      reach: 2.6,
      say: (s) => ui.note(s, 4),
      refuse: () => "",
      targets: () => [],
      can: (i) => building() && bowls().includes(i.key.slice(1)) && (!S.m.a.length || free(S.m).length > 0),
      onTap(i) {
        put(i.key.slice(1));
      },
      next: (more2) => {
        if (!building()) return null;
        const q = by(S.riddle);
        if (!q || !more2 && S.m.a.length) return null;
        const s = guide(S.m, q);
        return { key: "b" + (s.add || "H"), to: mouth, go: () => follow(s) };
      }
    } }), items = hands.items;
    for (const k of KEYS2) hands.add("b" + k, makeBowl(k), { kind: "tap", name: EL2[k].name });
    function follow(s) {
      if (s.clear) {
        S.back.push(copy2(S.m));
        S.m = blank2();
        changed(-1);
        ui.note("Let us start this one again.", 3);
        sound.pop(240, 0.1, 0.9);
        return;
      }
      if (s.join) {
        hold(...s.join);
        return;
      }
      if (S.m.a.length) S.sel = s.h;
      put(s.add);
    }
    function changed(prefer, warm = 0.1) {
      const F = free(S.m);
      plan = S.m.a.length ? shape2(S.m) : null;
      S.heat = warm;
      S.hot = -1;
      S.sel = F.includes(prefer) ? prefer : F.length ? F[0] : -1;
      out.length = 0;
      S.wait = 0;
      refresh();
    }
    const snap = () => {
      S.back.push(copy2(S.m));
      if (S.back.length > 40) S.back.shift();
    };
    function put(e, h = S.sel) {
      if (!building()) return;
      const F = free(S.m);
      if (S.m.a.length && !F.length) return;
      if (real(S.m).length >= 24) {
        ui.note("The lens is full.", 3);
        return;
      }
      snap();
      ui.note("");
      const from = S.m.a.length ? owner(S.m, F.includes(h) ? h : F[0]) : -1, me = add2(S.m, e, F.includes(h) ? h : F[0]), mine = handsOf(S.m, me), rest = from >= 0 ? handsOf(S.m, from) : [];
      S.pop = 1;
      S.lastBond = [from, me];
      sound.pop(420 + KEYS2.indexOf(e) * 60, 0.12, 1.4);
      if (from >= 0) setTimeout(() => sound.note(659 + KEYS2.indexOf(e) * 90, 0.08, 0.7), 50);
      changed(mine.length ? mine[mine.length - 1] : rest.length ? rest[0] : -1);
    }
    function hold(i, j) {
      const t = copy2(S.m), d = path(S.m, i, j);
      if (d > 1 && d < 4) {
        ui.note("These two are too close to make a ring.", 3);
        return false;
      }
      if (!join(t, i, j)) return false;
      snap();
      S.m = t;
      const ring = d > 1;
      [0, 4, ring ? 7 : 4].forEach((k, n) => setTimeout(() => sound.note(587 * 2 ** (k / 12), 0.09, 0.8), n * 70));
      S.pop = 1;
      changed(-1, ring ? 0.5 : 0.12);
      return true;
    }
    const more = () => {
      const w = new Set(rings2(S.m).flatMap((r) => r)), dbl = (i) => near2(S.m, i).some((q) => q[1] > 1), ok = single(S.m).filter(([i, j, n]) => !(w.has(i) && w.has(j)) || n === 1 && !dbl(i) && !dbl(j));
      const L = S.lastBond || [];
      return ok.sort((p, q) => p[2] - q[2] || (q.includes(L[0]) && q.includes(L[1])) - (p.includes(L[0]) && p.includes(L[1])))[0];
    };
    function undo() {
      if (!S.back.length) return;
      S.m = S.back.pop();
      sound.pop(250, 0.1, 0.9);
      changed(-1, 0.05);
    }
    function finish_() {
      const q = know(S.m), fresh = q && !data.got[q.id], hit = q && q.id === S.riddle;
      S.found = q;
      S.sel = -1;
      if (S.story && (!q || q.id !== "h2o")) {
        ui.note(q ? `That is ${q.name}. Take it back and start with oxygen.` : "Take it back and start with oxygen.", 7);
        go("odd");
        return;
      }
      if (!q) {
        sound.note(440, 0.08, 1);
        go("odd");
        return;
      }
      data.got[q.id] = 1;
      cleared = null;
      if (hit && !S.story) {
        data.riddles++;
        S.solved++;
      }
      save();
      cab.show(data.got, q.id);
      lens.show(q.show, q.tint);
      S.joy = fresh ? 3 : 1.4;
      if (fresh) party.burst(lens.g.position.x, lens.g.position.y + 1.5, 0.8, hit ? 130 : 80, [q.tint, "#ffffff", "#ffd34d", "#5fb8ff"]);
      (fresh ? [0, 4, 7, 12, 16] : [0, 7]).forEach((d, i) => setTimeout(() => sound.note(523 * 2 ** (d / 12), 0.1, 1.2), i * 95));
      S.fresh = fresh;
      S.hit = hit;
      const tw = TWINS[q.id], both = tw && data.got[tw];
      if (S.story) {
        S.story = false;
        res = { id: ++times, kind: "water" };
        go("done");
      } else if (both && fresh) {
        res = { id: ++times, kind: q.id[0] === "c" ? "butane" : "twins" };
        go("done");
      } else if (count() === BOOK2.length && fresh) {
        res = { id: ++times, kind: "all" };
        go("done");
      } else go("found");
      if (tw && !both) S.riddle = tw;
    }
    function riddle(other) {
      const L = BOOK2.filter((q) => !data.got[q.id] && (!other || q.id !== S.riddle));
      S.riddle = (L.length ? L[Math.floor(Math.random() * Math.min(5, L.length))] : BOOK2[Math.floor(Math.random() * BOOK2.length)]).id;
      refresh();
    }
    function free_(keep) {
      S.m = blank2();
      S.back = [];
      S.found = null;
      S.q.identity();
      S.spin = 0;
      lens.hush();
      party.clear();
      res = null;
      ui.note("");
      S.story = false;
      const was = by(S.riddle);
      if (!keep || !was || data.got[S.riddle]) riddle();
      changed(-1);
      cab.show(data.got, "");
      go("free");
    }
    function begin() {
      S.m = blank2();
      S.back = [];
      Object.assign(S, { bet: null, story: true, riddle: "h2o", found: null, spin: 0 });
      S.q.identity();
      lens.hush();
      party.clear();
      res = null;
      ui.note("");
      changed(-1);
      cab.show(data.got, "");
      go("guess");
    }
    const cv = stage.gl.domElement, at = (e) => {
      const r = cv.getBoundingClientRect();
      m2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
      ray.setFromCamera(m2, stage.camera);
      flat.constant = -lens.g.position.z;
      return ray.ray.intersectPlane(flat, P1) ? [(P1.x - lens.g.position.x) / lens.g.scale.x, (P1.y - lens.g.position.y) / lens.g.scale.x] : null;
    }, size = () => {
      const a = stage.toPixels(P1.set(0, 0, 0).add(lens.g.position)), b = stage.toPixels(P1.set(1, 0, 0).add(lens.g.position));
      return Math.abs(b[0] - a[0]) * 1;
    };
    const nearest = (p, ok, r) => {
      let best = -1, d0 = r;
      S.m.a.forEach((a, i) => {
        if (!ok(i) || !out[i]) return;
        const d = Math.hypot(out[i].x - p[0], out[i].y - p[1]);
        if (d < d0) {
          d0 = d;
          best = i;
        }
      });
      return best;
    }, isHand = (i) => S.m.a[i].e === "*", reach = () => Math.max(0.42, 26 / size());
    cv.addEventListener("pointerdown", (e) => {
      if (!hands.active || grab || e.button || hands.held) return;
      const p = at(e);
      if (!p || Math.hypot(...p) > R + 0.1 || !S.m.a.length) return;
      const h = building() ? nearest(p, isHand, reach()) : -1;
      let bond = null;
      if (h < 0 && building()) {
        let d0 = reach() * 0.8;
        for (const [i, j] of single(S.m)) if (out[i] && out[j]) {
          const d = Math.hypot((out[i].x + out[j].x) / 2 - p[0], (out[i].y + out[j].y) / 2 - p[1]);
          if (d < d0) {
            d0 = d;
            bond = [i, j];
          }
        }
      }
      grab = { id: e.pointerId, x: e.clientX, y: e.clientY, h, bond, far: 0, p, sx: e.clientX, sy: e.clientY };
      sound.wake();
    });
    cv.addEventListener("pointermove", (e) => {
      if (!grab && hands.held?.key[0] === "b" && hands.active) {
        const p2 = at(e);
        if (p2 && Math.hypot(p2[0] - (hands.held.pos.x - lens.g.position.x), p2[1] - (hands.held.pos.y + 0.8 - lens.g.position.y)) > 0.5) {
          ghost = { e: hands.held.key.slice(1), p: p2, id: e.pointerId };
          S.hot = S.m.a.length ? nearest(p2, isHand, 1.3) : -1;
        }
        return;
      }
      if (!grab || e.pointerId !== grab.id) return;
      const p = at(e), dx = e.clientX - grab.x, dy = e.clientY - grab.y;
      grab.x = e.clientX;
      grab.y = e.clientY;
      grab.far = Math.max(grab.far, Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy));
      if (grab.far < 9) return;
      if (grab.h >= 0) {
        grab.p = p || grab.p;
        const o = owner(S.m, grab.h), j = nearest(grab.p, (i) => isHand(i) && owner(S.m, i) !== o, reach() * 1.5);
        S.hot = j;
        grab.drag = true;
      } else {
        AX.set(dy, dx, 0);
        const l = AX.length();
        if (l) S.q.premultiply(QX.setFromAxisAngle(AX.multiplyScalar(1 / l), l * 0.011));
        S.turned = 2;
      }
    });
    const lift = (e) => {
      if (ghost && e.pointerId === ghost.id) {
        const g2 = ghost, inside = Math.hypot(...g2.p) < R + 0.3;
        ghost = null;
        const h = S.hot;
        S.hot = -1;
        if (inside && e.type === "pointerup" && items["b" + g2.e] && building() && (!S.m.a.length || free(S.m).length)) put(g2.e, h >= 0 ? h : S.sel);
        return;
      }
      if (!grab || e.pointerId !== grab.id) return;
      const g = grab;
      grab = null;
      const j = S.hot;
      S.hot = -1;
      if (e.type !== "pointerup") return;
      if (g.drag) {
        if (j >= 0) hold(owner(S.m, g.h), owner(S.m, j));
        return;
      }
      if (g.far < 9) {
        if (g.h >= 0) {
          S.sel = g.h;
          sound.pop(560, 0.08, 1.4);
          refresh();
        } else if (g.bond) hold(...g.bond);
      }
    };
    cv.addEventListener("pointerup", lift);
    cv.addEventListener("pointercancel", lift);
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: KEYS2.map((k) => "b" + k),
      get extraKeys() {
        return building() && free(S.m).length > 1 ? [["Choose another hand", () => {
          const F = free(S.m);
          S.sel = F[(F.indexOf(S.sel) + 1) % F.length];
          sound.pop(560, 0.08, 1.4);
          refresh();
        }]] : [];
      },
      keyName: (i) => i.name,
      layout(n) {
        narrow = n;
        lens.g.scale.setScalar(n ? 1.12 : 1);
        lens.g.position.set(n ? 0 : -1.8, n ? 4.5 : 4, n ? -0.4 : -0.4);
        lens.legs(lens.g.position.y / lens.g.scale.x);
        mouth.x = lens.g.position.x;
        mouth.top = 4;
        cab.g.visible = !n;
        cab.g.position.set(4.95, 1, -1.1);
        cab.g.scale.setScalar(1.06);
        cab.legs(1);
        roof.position.set(mouth.x, n ? 7.7 : 7.1, 0);
        elephant.group.scale.setScalar(n ? 0.42 : 0.58);
        elephant.place(...n ? [-2.9, 1.7, 0.5] : [-6.5, 0.3, 0.55]);
        elephant.brush.visible = false;
        const L = {};
        KEYS2.forEach((k, i) => {
          L["b" + k] = n ? [(i - 2) * 1.42, 3] : [-4.65 + i * 1.5, 2.1];
        });
        hands.layout(L);
        for (const i of Object.values(items)) i.model.scale.setScalar(n ? 0.86 : 0.92);
        lay(true);
      },
      leave() {
        elephant.brush.visible = true;
        elephant.group.scale.setScalar(1);
        S.over = true;
        ghost = grab = null;
      },
      frame: (n) => ({ tall: n ? 8.2 : 7.2, wide: n ? 7.2 : 15.4, lift: n ? 3.6 : 3.1, z: n ? 0 : -0.4, ph: n ? 0.16 : 0.15 }),
      tick(dt, t) {
        if (S.over) {
          S.over = false;
          begin();
        }
        const f = Math.min(dt, 0.05), p = S.phase;
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        lens.tick(f);
        S.joy = Math.max(0, S.joy - dt);
        S.pop = Math.max(0, S.pop - f * 4);
        S.turned = Math.max(0, (S.turned || 0) - f);
        if (plan) {
          S.heat *= Math.exp(-f * 3.2);
          settle2(S.m, plan, 8, S.heat > 4e-3 ? S.heat * 0.4 : 0);
          if (building() && !free(S.m).length && S.m.a.length > 1) {
            S.wait += f;
            if (S.wait > 0.75 && S.heat < 0.06) finish_();
          }
        }
        if ((p === "found" || p === "done" || p === "odd") && !grab && !calm2 && !S.turned) S.q.premultiply(QX.setFromAxisAngle(AX.set(0, 1, 0), f * 0.55));
        let far = 0.5;
        for (const a of S.m.a) far = Math.max(far, Math.hypot(...a.p) + (a.e === "*" ? 0.15 : EL2[a.e].ball));
        const goal = Math.min(1.25, (R - 0.22) / far);
        S.k += (goal - S.k) * damp2(6, f);
        const list = [];
        if (S.m.a.length) list.push({ m: S.m, q: S.q, k: S.k * (1 + S.pop * 0.06), z: 0, sel: building() ? S.sel : -1, hot: S.hot, out, glow: !free(S.m).length && ["c6h6", "tol"].includes(S.found?.id), to: grab?.drag ? { h: grab.h, p: P1.set(grab.p[0], grab.p[1], 0.5) } : null });
        if (ghost) {
          if (ghostM.a[0]?.e !== ghost.e) {
            ghostM.a = [];
            ghostM.b = [];
            ghostM.a.push({ e: ghost.e, p: [0, 0, 0] });
          }
          list.push({ m: ghostM, q: GQ, k: Math.max(0.8, S.k), x: ghost.p[0], y: ghost.p[1], z: 1 });
        }
        model.draw(list, t);
        const Hh = hands.held;
        if (ghost) look.set(lens.g.position.x + ghost.p[0], lens.g.position.y + ghost.p[1], 1);
        else if (Hh) look.copy(Hh.pos).setY(1.4);
        else if (p === "guess") look.copy(stage.camera.position);
        else look.set(lens.g.position.x + Math.sin(t * 0.5) * 0.6, lens.g.position.y, 0.2);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : 0, look, quiet: !building() };
      },
      hint() {
        const p = S.phase, n = free(S.m).length, q = by(S.riddle);
        if (p === "done") return { water: "You built water! No hand is free.", twins: "Same atoms, two different substances! That is the secret of order.", butane: "Twins again! The same atoms in another order.", all: "The cabinet is full! You know 24 molecules." }[res.kind];
        if (p === "found") return `${S.found.name}! ${S.found.fact}`;
        if (p === "odd") return S.story ? "Take it back and start with oxygen." : `All hands hold: ${formula(S.m)}. This one is not in our cabinet.`;
        return { guess: "Oxygen has two hands, hydrogen has one. How many hydrogens can one oxygen hold?", story: !S.m.a.length ? "Put oxygen into the lens." : n ? "Give hydrogen to every free hand." : "All hands hold!", free: n || !S.m.a.length ? `Riddle: ${q.clue}` : "All hands hold!" }[p];
      },
      buttons() {
        const p = S.phase, b = (label2, go2, main) => ({ label: label2, go: go2, main }), bet = (k) => () => {
          S.bet = k;
          sound.pop(520, 0.08, 1.3);
          go("story");
        };
        if (p === "guess") return [b("One", bet(1)), b("Two", bet(2)), b("Three", bet(3))];
        if (p === "odd") return [b("Take back", () => {
          const was = S.story ? "story" : "free";
          S.found = null;
          S.phase = was;
          undo();
          go(was);
        }, S.story), ...S.story ? [] : [b("Build the next one", () => free_(true), true)]];
        if (p === "found") return [b("Build the next one", () => free_(true), true)];
        if (p === "done") return [b("Build more", () => free_(true)), b("Show the result", () => ui.ending.reopen(), true)];
        if (!building()) return [];
        if (!S.m.a.length) return p === "free" ? [b("Another riddle", () => {
          riddle(true);
          sound.pop(480, 0.08, 1.3);
        })] : [];
        const w = more(), R2 = p === "free" && real(S.m).filter((i) => S.m.a[i].e === "C").length > 4 && !rings2(S.m).length && ends(S.m), n = free(S.m).length;
        return [b("Take back", undo), ...p === "free" && w ? [b(w[2] === 1 ? "Two hands" : "Three hands", () => hold(w[0], w[1]))] : [], ...R2 ? [b("Make a ring", () => hold(R2[0], R2[1]))] : [], ...p === "free" && n > 1 ? [b("Fill with H", () => {
          snap();
          fill(S.m);
          sound.pop(700, 0.1, 1.4);
          [0, 1, 2, 3].slice(0, n).forEach((i) => setTimeout(() => sound.note(784 + i * 90, 0.05, 0.5), i * 60));
          S.pop = 1;
          changed(-1, 0.14);
        })] : []];
      },
      step() {
        return S.story && S.phase !== "odd" ? [{ guess: 1, story: S.m.a.length ? 3 : 2 }[S.phase], 3] : null;
      },
      restart: () => S.phase === "story" && !hands.busy && !hands.held ? begin : null,
      done: () => ({ guess: "What do you think? Press one of the answers.", found: "Press Build the next one.", odd: "Press Take back." })[S.phase] || "Press a bowl to take an atom.",
      finish() {
        if (S.phase !== "done" || !res) return null;
        const bar = (name, v, text, fill2, main) => ({ name, v, text, fill: fill2, main }), next = [{ title: "Fill the cabinet", blurb: "24 molecules, and a riddle for each one", thumb: "assets/mol-cabinet.jpg", go: () => free_(true) }, { title: "What are the hands?", blurb: "Look how two atoms share their electrons", thumb: "assets/mol-film.jpg", go: () => ui.film() }, { title: "Light the town", blurb: "One pinch of salt, and sixty windows light up.", thumb: "assets/town.jpg", go: () => {
          location.hash = "town";
        } }], base = { id: res.id, unit: "", learned: LEARNED, next };
        if (res.kind === "water") return { ...base, n: 3, label: "atoms in one water molecule", say: S.bet === 2 ? "You guessed it! Two hands hold two hydrogens." : "Surprise! Two hands hold exactly two hydrogens.", bars: [bar("Hands of oxygen", 2, "2", "#e2362f", true), bar("Hands of hydrogen", 1, "1", "#e6ebf2")], ask: ASK[(res.id - 1) % 2] };
        if (res.kind === "twins") return { ...base, n: 2, label: "substances from the same nine atoms", say: "One is a liquid that boils at 78 °C, the other is a gas.", bars: [bar("Ethanol boils at", 78, "78 °C", "#5fb8ff", true), bar("Dimethyl ether boils at", 0, "−24 °C", "#d9a8ff")], ask: ASK[2] };
        if (res.kind === "butane") return { ...base, n: 2, label: "substances from the same 14 atoms", say: "The longer chain holds together a little better.", bars: [bar("Butane boils at", 12, "−0.5 °C", "#ffb52e", true), bar("Isobutane boils at", 1, "−12 °C", "#9fd8ff")], ask: ASK[0] };
        return { ...base, n: 24, label: "molecules in the cabinet", say: "The cabinet is full! You know 24 molecules.", bars: [bar("Molecules found", 24, "24", "#ffd34d", true), bar("Riddles solved", Math.min(24, data.riddles), String(data.riddles), "#7fe0ff")], ask: ASK[2] };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(lens.g.position.x, lens.g.position.y + 1.5, 0.8, 50);
      },
      stats: () => [[formula(S.m) || "–", "formula"], [String(free(S.m).length), "free hands"], [`${count()} / ${BOOK2.length}`, "in the cabinet"]],
      chart: { empty: "Every molecule that the class finds is kept here.", count, canUndo: () => !!cleared, clear() {
        if (cleared) {
          data = cleared;
          cleared = null;
        } else {
          cleared = data;
          data = { got: {}, riddles: 0 };
        }
        save();
        cab.show(data.got, "");
      }, html: () => BOOK2.filter((q) => data.got[q.id]).map((q) => `<li><div class="t"><span>${q.name}</span><strong>${ready2(q).formula}</strong></div>${miniSvg(q)}<p style="margin:6px 0 0">${q.fact}</p></li>`).join("") },
      debug: { S, begin, go, put, hold, free: free_, follow, guide: (id) => guide(S.m, by(id)), lens, cab, data: () => data, strain: () => plan ? strain(S.m, plan) : 0, out: () => out }
    };
    function lay(now) {
      const p = S.phase, k = p === "story" ? ["bH", "bO"] : p === "guess" ? ["bH", "bO"] : p === "done" && res?.kind === "water" ? ["bH", "bO"] : KEYS2.map((q) => "b" + q), id = k.join();
      if (id === table && !now) return;
      table = id;
      hands.only(k, now);
      refresh();
    }
    return lab;
  }
};
export {
  mol_lab_default as default
};
