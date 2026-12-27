// app/labs/sand-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, store } from "../core/util.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";
import { createHands } from "../core/hands.js";

// app/core/plate.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, plate, slab, glass } from "../core/kit.js";
import { onLang } from "../core/i18n.js";
var C = (m, x) => Math.cos(m * Math.PI * x);
var M = (m, n, u, v) => (C(m, u) * C(n, v) + C(n, u) * C(m, v)) / 2;
var GRID = 96;
var PATTERNS = {
  square: [["ring", "Ring", 128, (u, v) => M(2, 0, u, v) + 0.4 * M(2, 2, u, v)], ["window", "Window", 256, (u, v) => M(2, 2, u, v)], ["diamonds", "Diamonds", 512, (u, v) => M(4, 0, u, v)], ["target", "Target", 640, (u, v) => M(4, 2, u, v) + 0.4 * M(4, 0, u, v)], ["flower", "Flower", 1024, (u, v) => M(4, 4, u, v) - 0.5 * M(6, 0, u, v)], ["snow", "Snowflake", 1664, (u, v) => M(6, 4, u, v)]],
  round: [["one", "One ring", 160, (u, v) => Math.cos(Math.hypot(u, v) * 5)], ["two", "Two rings", 640, (u, v) => Math.cos(Math.hypot(u, v) * 11.2)], ["three", "Three rings", 1440, (u, v) => Math.cos(Math.hypot(u, v) * 17.4)]]
};
for (const k in PATTERNS) PATTERNS[k] = PATTERNS[k].map(([id, name, hz, w]) => {
  const W = new Float32Array(GRID * GRID), X = new Float32Array(GRID * GRID), Y = new Float32Array(GRID * GRID), e = 1 / GRID;
  let top = 0;
  for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
    const u = (i + 0.5) / GRID - 0.5, v = (j + 0.5) / GRID - 0.5, a = w(u, v), dx = w(u + e, v) - w(u - e, v), dy = w(u, v + e) - w(u, v - e), l = Math.hypot(dx, dy) || 1, s = a > 0 ? -1 : 1, o = j * GRID + i;
    W[o] = a;
    X[o] = s * dx / l;
    Y[o] = s * dy / l;
    top = Math.max(top, Math.abs(a));
  }
  for (let i = 0; i < W.length; i++) W[i] /= top;
  return { id, name, hz, w: (u, v) => w(u, v) / top, W, X, Y, kind: k };
});
var shakes = (kind, hz) => {
  let best = null, much = 0;
  for (const m of PATTERNS[kind]) {
    const d = Math.log2(hz / m.hz) / 0.034, a = 1 / (1 + d * d);
    if (a > much) {
      much = a;
      best = m;
    }
  }
  return { mode: best, much };
};
function pictureOf(m, size = 128, on = "#ffc93d", off = "#12161a") {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const q = c.getContext("2d"), im = q.createImageData(size, size), A = new T.Color(on), B = new T.Color(off), e = 1 / size, f = (a, b) => Math.round(255 * Math.pow(mix(b, a, 1), 1));
  const ca = [A, B].map((k) => {
    const h = k.getHex();
    return [h >> 16, h >> 8 & 255, h & 255];
  });
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const u = (i + 0.5) * e - 0.5, v = (j + 0.5) * e - 0.5, w = m.w(u, v), g = Math.hypot(m.w(u + e, v) - w, m.w(u, v + e) - w) + 4e-3, k = clamp(size / 60 + 0.5 - Math.abs(w) / g, 0, 1), o = (j * size + i) * 4, out = m.kind === "round" && Math.hypot(u, v) > 0.5;
    for (let n = 0; n < 3; n++) im.data[o + n] = mix(ca[1][n], ca[0][n], k);
    im.data[o + 3] = out ? 0 : 255;
  }
  q.putImageData(im, 0, 0);
  return c;
}
var dot = () => print(32, 32, (c) => {
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(16, 16, 14, 0, 7);
  c.fill();
});
function createSand(parent, stage, max = 4200) {
  const N = max, x = new Float32Array(N), z = new Float32Array(N), h = new Float32Array(N), vh = new Float32Array(N), fall = new Float32Array(N), fx = new Float32Array(N), fy = new Float32Array(N), fz = new Float32Array(N), hx = new Float32Array(N), hz = new Float32Array(N), pos = new Float32Array(N * 3).fill(-90), flat = new Float32Array(N * 3).fill(-90), col = new Float32Array(N * 3), map = dot();
  const make = (p, size2, order) => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(p, 3));
    g.setAttribute("color", new T.BufferAttribute(col, 3));
    const o = new T.Points(g, new T.PointsMaterial({ size: size2, map, alphaTest: 0.4, vertexColors: true, toneMapped: false }));
    o.frustumCulled = false;
    o.renderOrder = order;
    o.userData.fit = false;
    parent.add(o);
    return o;
  };
  const real = make(pos, 0.2, 3), view = make(flat, 0.2, 4), at = V(0, 0, 0), scr = V(0, 0, 0);
  let n = 0, size = 4, wide = 4, busy = 0, was = null, wild = 0;
  const c = new T.Color();
  const S = {
    get n() {
      return n;
    },
    get landed() {
      let k = 0;
      for (let i = 0; i < n; i++) if (!fall[i]) k++;
      return k;
    },
    room: () => N - n,
    busy: () => busy,
    place(centre, s) {
      at.copy(centre);
      size = s;
    },
    screen(centre, s) {
      scr.copy(centre);
      wide = s;
    },
    again() {
      was = null;
    },
    clear() {
      n = 0;
      was = null;
      pos.fill(-90);
      flat.fill(-90);
      real.geometry.attributes.position.needsUpdate = view.geometry.attributes.position.needsUpdate = true;
    },
    pour(k, from, colour, round) {
      for (let i = 0; i < k && n < N; i++, n++) {
        let u, v;
        do {
          u = Math.random() - 0.5;
          v = Math.random() - 0.5;
        } while (round && Math.hypot(u, v) > 0.48);
        x[n] = u * 0.97;
        z[n] = v * 0.97;
        h[n] = vh[n] = 0;
        fall[n] = 1 + Math.random() * 0.15;
        fx[n] = from.x + (Math.random() - 0.5) * 0.3;
        fy[n] = from.y;
        fz[n] = from.z + (Math.random() - 0.5) * 0.3;
        c.set(colour).offsetHSL((Math.random() - 0.5) * 0.025, 0, (Math.random() - 0.5) * 0.16);
        c.toArray(col, n * 3);
      }
      real.geometry.attributes.color.needsUpdate = view.geometry.attributes.color.needsUpdate = true;
    },
    still: (m, i) => Math.abs(m.W[clamp((z[i] + 0.5) * GRID | 0, 0, GRID - 1) * GRID + clamp((x[i] + 0.5) * GRID | 0, 0, GRID - 1)]),
    share(m) {
      let k = 0;
      for (let i = 0; i < n; i++) if (!fall[i] && S.still(m, i) < 0.16) k++;
      return n ? k / n : 0;
    },
    // how much of the sand has found a still line
    step(dt, m, much, round) {
      const go = much > 0.02 && m, f = Math.min(dt, 0.04), q = Math.sqrt(f * 60);
      busy = 0;
      if (go && m !== was && much > 0.3) {
        was = m;
        wild = 1.1;
        for (let i = 0; i < n; i++) {
          do {
            hx[i] = (Math.random() - 0.5) * 0.97;
            hz[i] = (Math.random() - 0.5) * 0.97;
          } while (round && Math.hypot(hx[i], hz[i]) > 0.48);
        }
      }
      wild = Math.max(0, wild - f);
      const toss = wild > 0 ? damp(4.2, f) * much : 0;
      for (let i = 0; i < n; i++) {
        if (fall[i]) {
          fall[i] = Math.max(0, fall[i] - f * 2.1);
          const k = clamp(1 - fall[i], 0, 1), X = at.x + x[i] * size, Z = at.z + z[i] * size;
          pos[i * 3] = mix(fx[i], X, ease(k));
          pos[i * 3 + 1] = mix(fy[i], at.y + 0.03, k * k);
          pos[i * 3 + 2] = mix(fz[i], Z, ease(k));
          if (fall[i]) continue;
        }
        if (go) {
          if (toss) {
            x[i] += (hx[i] - x[i]) * toss;
            z[i] += (hz[i] - z[i]) * toss;
            if (h[i] <= 0 && Math.random() < f * 7) vh[i] = (0.6 + Math.random()) * 2.8;
          }
          const o = clamp((z[i] + 0.5) * GRID | 0, 0, GRID - 1) * GRID + clamp((x[i] + 0.5) * GRID | 0, 0, GRID - 1), w = Math.abs(m.W[o]), a = w * much, sp = 0.24 * much * Math.min(1, w * 2.6 + 0.02) * f, r = (34e-4 * much + 75e-4 * a) * q;
          x[i] += m.X[o] * sp + (Math.random() - 0.5) * 2 * r;
          z[i] += m.Y[o] * sp + (Math.random() - 0.5) * 2 * r;
          if (round) {
            const l = Math.hypot(x[i], z[i]);
            if (l > 0.485) {
              x[i] *= 0.485 / l;
              z[i] *= 0.485 / l;
            }
          } else {
            x[i] = clamp(x[i], -0.485, 0.485);
            z[i] = clamp(z[i], -0.485, 0.485);
          }
          if (h[i] <= 0 && a > 0.06 && Math.random() < a * f * 22) vh[i] = (0.5 + Math.random()) * 2.6 * Math.sqrt(a);
          busy = Math.max(busy, a);
        }
        if (vh[i] || h[i] > 0) {
          h[i] += vh[i] * f;
          vh[i] -= 13 * f;
          if (h[i] <= 0) h[i] = vh[i] = 0;
        }
        pos[i * 3] = at.x + x[i] * size;
        pos[i * 3 + 1] = at.y + 0.03 + h[i] + i % 7 * 4e-3;
        pos[i * 3 + 2] = at.z + z[i] * size;
        flat[i * 3] = scr.x + x[i] * wide;
        flat[i * 3 + 1] = scr.y - z[i] * wide;
        flat[i * 3 + 2] = scr.z;
      }
      if (n) real.geometry.attributes.position.needsUpdate = view.geometry.attributes.position.needsUpdate = true;
    }
  };
  return S;
}
var black = () => paint("#181c21", { roughness: 0.32, metalness: 0.35, clearcoat: 0.5 });
var silver = () => paint("#d5dbe0", { metalness: 1, roughness: 0.2 });
var teal = () => paint("#17606c", { roughness: 0.35, clearcoat: 0.7 });
var dark = () => paint("#23292e", { roughness: 0.45, clearcoat: 0.4 });
function makePlate(size = 4) {
  const g = new T.Group(), m = black(), a = mesh(slab(plate(size, size, 0.12), 0.05, 0.015), m, 0, -0.08, 0, g), b = mesh(new T.CylinderGeometry(size / 2, size / 2, 0.08, 96), m, 0, -0.04, 0, g), rim = silver(), r1 = mesh(new T.TorusGeometry(size / 2, 0.03, 10, 120), rim, 0, -0.04, 0, g);
  r1.rotation.x = Math.PI / 2;
  g.userData = { show(k) {
    a.visible = k === "square";
    b.visible = r1.visible = k === "round";
  } };
  g.userData.show("square");
  return g;
}
function makeDriver() {
  const g = new T.Group();
  mesh(turned([[0, 0], [1.05, 0, 0.08], [1, 0.16, 0.06], [0.82, 0.24, 0.05], [0.82, 0.92, 0.06], [0.7, 1.02, 0.05], [0, 1.02]], 64), teal(), 0, 0, 0, g);
  mesh(new T.TorusGeometry(0.6, 0.07, 14, 60), dark(), 0, 1.03, 0, g).rotation.x = Math.PI / 2;
  mesh(turned([[0, 0], [0.52, 0], [0.2, 0.08], [0, 0.1]], 40), paint("#c9ced2", { roughness: 0.5 }), 0, 1, 0, g);
  mesh(new T.CylinderGeometry(0.09, 0.09, 0.62, 24), silver(), 0, 1.35, 0, g);
  g.userData = { top: 1.7 };
  return g;
}
function makeAmp() {
  const g = new T.Group(), W = 2.5, H = 2.35, cy = 0.92;
  mesh(box(W, H, 1.2, 0.14), teal(), 0, H / 2 + 0.06, 0, g);
  for (const s of [-1, 1]) mesh(new T.CylinderGeometry(0.12, 0.14, 0.1, 20), dark(), s * 0.95, 0.05, 0.3, g);
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 208;
  const q = c.getContext("2d"), tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  const face = mesh(new T.PlaneGeometry(2.1, 0.68), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 1.93, 0.612, g);
  face.castShadow = false;
  const ticks = print(512, 512, (k, w) => {
    k.clearRect(0, 0, w, w);
    k.translate(w / 2, w / 2);
    for (let i = 0; i < 24; i++) {
      k.save();
      k.rotate(i / 24 * 6.2832);
      k.fillStyle = i % 6 ? "#ffffffb0" : "#ffd34d";
      k.fillRect(-4, -w / 2 + 6, i % 6 ? 6 : 10, i % 6 ? 22 : 34);
      k.restore();
    }
  }), ring = mesh(new T.PlaneGeometry(1.62, 1.62), new T.MeshBasicMaterial({ map: ticks, transparent: true, toneMapped: false }), 0, cy, 0.612, g);
  ring.castShadow = false;
  const knob = new T.Group();
  knob.position.set(0, cy, 0.6);
  g.add(knob);
  const k1 = mesh(turned([[0, 0], [0.6, 0, 0.02], [0.57, 0.16, 0.05], [0.5, 0.34, 0.06], [0, 0.36]], 56), paint("#f3ead6", { roughness: 0.4, clearcoat: 0.5 }), 0, 0, 0, knob);
  k1.rotation.x = Math.PI / 2;
  mesh(box(0.1, 0.42, 0.07, 0.03), paint("#d3101f", { roughness: 0.3 }), 0, 0.29, 0.37, knob);
  mesh(new T.SphereGeometry(0.12, 24, 16), paint("#d3101f", { roughness: 0.25, clearcoat: 1 }), 0.27, -0.24, 0.36, knob).scale.z = 0.6;
  let was = "", now = [100, 0];
  onLang(() => {
    was = "";
    g.userData.show(...now);
  });
  g.userData = { mouth: H + 0.15, cy, hit: [1.3, H + 0.1], turn(a) {
    knob.rotation.z = a;
  }, show(hz, much) {
    const bars = Math.round(clamp(much, 0, 1) * 12), s = hz + "|" + bars;
    if (s === was) return;
    was = s;
    now = [hz, much];
    q.fillStyle = "#0b1114";
    q.fillRect(0, 0, 640, 208);
    q.textBaseline = "middle";
    q.textAlign = "right";
    write(q, hz + " Hz", 604, 74, 104, "#ffd34d", 560);
    for (let i = 0; i < 12; i++) {
      q.fillStyle = i < bars ? i < 7 ? "#46d17a" : i < 10 ? "#ffd34d" : "#ff5a4d" : "#26323a";
      q.beginPath();
      q.roundRect(34 + i * 48, 150, 40, 34, 7);
      q.fill();
    }
    tex.needsUpdate = true;
  } };
  g.userData.show(100, 0);
  return g;
}
function makeShaker(colour, label = "SAND") {
  const g = new T.Group(), sand = paint(colour, { roughness: 0.95 });
  mesh(turned([[0, 0.06], [0.4, 0.06, 0.06], [0.4, 0.82, 0.03], [0, 0.86]], 40), sand, 0, 0, 0, g);
  const jar = mesh(turned([[0, 0], [0.47, 0, 0.08], [0.47, 1.02, 0.05], [0.43, 1.1], [0.42, 1.1], [0.42, 0.06, 0.04], [0, 0.06]], 44), glass({ body: 0.06 }), 0, 0, 0, g);
  jar.castShadow = false;
  mesh(turned([[0, 1.05], [0.5, 1.05, 0.02], [0.49, 1.3, 0.06], [0.36, 1.42, 0.05], [0, 1.45]], 44), silver(), 0, 0, 0, g);
  const hole = dark();
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = i ? 0.1 + i % 3 * 0.09 : 0;
    mesh(new T.CylinderGeometry(0.03, 0.03, 0.03, 10), hole, Math.cos(a) * r, 1.445 - r * r * 0.3, Math.sin(a) * r, g);
  }
  const tag = mesh(new T.CylinderGeometry(0.478, 0.478, 0.42, 40, 1, true, -0.62, 1.24), new T.MeshPhysicalMaterial({ map: print(320, 220, (q, w, h) => {
    q.fillStyle = "#fdf8ee";
    q.fillRect(0, 0, w, h);
    q.fillStyle = colour;
    q.fillRect(0, 0, w, 26);
    q.textAlign = "center";
    q.textBaseline = "middle";
    write(q, label, w / 2, 128, 92, "#2b1b12", 290);
  }), roughness: 0.6, side: T.DoubleSide }), 0, 0.5, 0, g);
  tag.castShadow = false;
  g.userData = { mouth: 1.45, hit: [0.55, 1.55] };
  return g;
}
function makeMuffs() {
  const g = new T.Group(), b = new T.Group(), R = 1.12, red = paint("#d8232f", { roughness: 0.3, clearcoat: 1 }), soft = paint("#22272c", { roughness: 0.8 });
  b.position.y = 0.52;
  g.add(b);
  mesh(new T.TorusGeometry(R, 0.1, 14, 64, Math.PI), soft, 0, 0, 0, b);
  mesh(new T.TorusGeometry(R + 0.02, 0.06, 12, 40, 1.5), red, 0, 0.06, 0, b).rotation.z = 0.82;
  for (const s of [-1, 1]) {
    const c = mesh(turned([[0, 0], [0.42, 0, 0.1], [0.5, 0.2, 0.06], [0.46, 0.3, 0.04], [0, 0.3]], 44), red, s * (R + 0.22), -0.02, 0, b);
    c.rotation.z = s * Math.PI / 2;
    const d = mesh(new T.TorusGeometry(0.36, 0.13, 14, 40), soft, s * (R - 0.12), -0.02, 0, b);
    d.rotation.y = Math.PI / 2;
  }
  g.userData = { cy: 0.52, body: b, mouth: 1.75, hit: [1.5, 1.85] };
  return g;
}
function makeScreen() {
  const W = 7.1, H = 4.7, CW = 1420, CH = 940, L = 4.2, g = new T.Group(), c = document.createElement("canvas");
  c.width = CW;
  c.height = CH;
  const q = c.getContext("2d"), tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  const frame = paint("#b9814c", { roughness: 0.5 }), Y = 4.6;
  mesh(box(W + 0.3, H + 0.3, 0.16, 0.08), frame, 0, Y, 0, g);
  const face = mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, Y, 0.09, g);
  face.castShadow = face.receiveShadow = false;
  for (const s of [-1, 1]) mesh(new T.CylinderGeometry(0.1, 0.1, Y + 3, 20), frame, s * W * 0.42, Y / 2 - 1.9, -0.12, g).userData.fit = false;
  const pics2 = {};
  let now = null;
  onLang(() => now && g.userData.draw(...now));
  g.userData = { face, live: V(-W / 2 + 0.22 + L / 2, Y, 0.13), size: L, draw(kind, found) {
    now = [kind, found];
    q.fillStyle = "#10181c";
    q.fillRect(0, 0, CW, CH);
    q.fillStyle = "#000";
    const s = L / W * CW, x0 = 0.22 / W * CW, y0 = (CH - s) / 2;
    if (kind === "round") {
      q.beginPath();
      q.arc(x0 + s / 2, y0 + s / 2, s / 2, 0, 7);
      q.fill();
    } else {
      q.beginPath();
      q.roundRect(x0, y0, s, s, 14);
      q.fill();
    }
    q.strokeStyle = "#46565e";
    q.lineWidth = 4;
    q.stroke();
    const P = PATTERNS[kind], cw = 206, gapX = 26, X0 = x0 + s + 40, rows = 3, ch = CH / rows;
    q.textAlign = "center";
    q.textBaseline = "middle";
    P.forEach((m, i) => {
      const col = P.length > 3 ? i % 2 : 0.5, r = P.length > 3 ? i / 2 | 0 : i, x = X0 + col * (cw + gapX), y = 22 + r * ch, on = found.has(m.id), k = m.id + on;
      pics2[k] ||= pictureOf(m, cw, on ? "#ffc93d" : "#9db0b9", on ? "#050607" : "#1b282e");
      q.drawImage(pics2[k], x, y, cw, cw);
      q.lineWidth = on ? 6 : 3;
      q.strokeStyle = on ? "#ffc93d" : "#46565e";
      q.beginPath();
      if (kind === "round") q.arc(x + cw / 2, y + cw / 2, cw / 2, 0, 7);
      else q.roundRect(x, y, cw, cw, 10);
      q.stroke();
      write(q, on ? m.name : "?", x + cw / 2, y + cw + 46, on ? 54 : 58, on ? "#ffd873" : "#c3d0d6", cw + 4);
    });
    tex.needsUpdate = true;
  } };
  return g;
}
function makeEye(from, to) {
  const g = new T.Group(), m = dark();
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3([from, V(mix(from.x, to.x, 0.4), Math.max(from.y, to.y) + 0.35, mix(from.z, to.z, 0.4)), V(to.x, to.y + 0.3, to.z)]), 40, 0.06, 10), m, 0, 0, 0, g);
  mesh(box(0.62, 0.34, 0.46, 0.08), m, to.x, to.y + 0.12, to.z, g);
  mesh(new T.CylinderGeometry(0.14, 0.17, 0.2, 28), silver(), to.x, to.y - 0.13, to.z, g);
  const l = mesh(new T.SphereGeometry(0.045, 14, 10), new T.MeshBasicMaterial({ color: "#ff3b30" }), to.x + 0.2, to.y + 0.17, to.z + 0.24, g);
  l.castShadow = false;
  return g;
}
function createPlateFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 160);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 1;
  s.add(stage.makeSky([0.1, 0.14, 0.3], 5));
  const d = new T.DirectionalLight("#ffe9c8", 2.4);
  d.position.set(-5, 8, 5);
  s.add(d);
  const K = 96, SZ = 7.4, g = new T.PlaneGeometry(SZ, SZ, K, K).rotateX(-Math.PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3);
  g.setAttribute("color", new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.4, side: T.DoubleSide }));
  s.add(m);
  const up = new T.Color("#ff6b4a"), down = new T.Color("#2f7fe0"), rest = new T.Color("#20272c"), line = new T.Color("#ffffff"), c = new T.Color();
  const sand = createSand(s, stage, 1500);
  sand.place(V(0, 0.02, 0), SZ);
  sand.screen(V(0, -80, 0), 0.1);
  const P = PATTERNS.square, at = [P[0], P[3]].map((m2) => Float32Array.from({ length: p.count }, (_, i) => m2.w(p.getX(i) / SZ, p.getZ(i) / SZ)));
  let mt = 0, poured = false, toss = 0;
  const F = {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    camera: cam,
    tip: "Drag to look around it.",
    things: () => [{ mesh: m, name: "Metal plate", flat: true }],
    seek(v) {
      const on = v > mt && v - mt < 0.6 && poured === v > 10;
      if (on) {
        sand.step(v - mt, v < film2.swap + 0.6 ? P[0] : P[3], 0.8, false);
        mt = v;
        return;
      }
      mt = v;
      sand.clear();
      poured = v > 10;
      if (!poured) return;
      sand.pour(1500, V(0, 0.1, 0), "#ffc93d", false);
      const k = v < film2.swap + 0.6 ? 0 : 3, long = v - (k ? film2.swap + 0.6 : 10);
      for (let i = 0; i < Math.min(130, long / 0.04 + 14); i++) sand.step(0.04, P[k], 0.8, false);
      if (!k && v > 13.9) for (let i = 0; i < 40; i++) sand.step(0.04, P[0], 0.8, false);
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt * 0.9;
      const n = stage.narrow, bend = ease(clamp((mt - 3.4) / 1.2, 0, 1)), swap = clamp((mt - film2.swap) / 1.2, 0, 1), mode = swap < 0.5 ? P[0] : P[3], amp = 1.05 * bend * Math.abs(1 - swap * 2) ** 0.8 * (swap > 0.5 ? 0.8 : 1), wave = Math.sin(t * (swap < 0.5 ? 4.2 : 6.6)), show = ease(clamp((mt - 6.8) / 0.8, 0, 1)) * bend * (1 - 0.9 * clamp((mt - 10.4) / 1.5, 0, 1)), W = at[swap < 0.5 ? 0 : 1];
      for (let i = 0; i < p.count; i++) {
        const w = W[i], y = w * amp * wave;
        p.setY(i, y);
        const k = clamp(1 - Math.abs(w) / 0.09, 0, 1) * show;
        c.copy(rest).lerp(y > 0 ? up : down, clamp(Math.abs(y) / 0.6, 0, 1)).lerp(line, k);
        c.toArray(col, i * 3);
      }
      p.needsUpdate = g.attributes.color.needsUpdate = true;
      g.computeVertexNormals();
      if (mt > 10 && !poured) {
        poured = true;
        sand.pour(1500, V(0, 6, 0), "#ffc93d", false);
      }
      if (mt > 10 && mt < film2.captions[4][0] - 1e-3) {
        if ((toss -= dt) < 0) {
          toss = 1;
          sand.again();
        }
      }
      sand.step(dt, mode, bend * (swap && swap < 1 ? 0.2 : 0.8), false);
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const r = 10.6 / Math.tan(0.262) * 0.5 * Math.max(1, 1.12 / cam.aspect), th = stage.view.th + 0.5;
      cam.position.set(Math.sin(th) * r * 0.88, r * 0.43, Math.cos(th) * r * 0.88);
      cam.lookAt(0, n ? 0.4 : -0.2, 0);
    },
    draw() {
      stage.draw(s, cam);
    }
  };
  return F;
}

// app/labs/sand-lab.js
import { flecks } from "../core/fx.js";
import { sound } from "../core/sound.js";
var LOW = Math.log2(100);
var HIGH = Math.log2(1900);
var TURN = 0.28;
var SIZE = 4;
var ENOUGH = 1e3;
var film = { create: createPlateFilm, swap: 18, end: 25, captions: [[0, "This is the plate, slowed down hundreds of times."], [3.2, "The note makes it bend up and down, again and again."], [6.8, "Some lines never move. They are white here."], [10, "Sand on the moving parts gets thrown about."], [14, "When it lands on a still line, it can rest.", 17.8], [18, "A higher note bends the plate into smaller waves, so there are more still lines."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>Sound is shaking: at certain notes a metal plate shakes strongly in some places and not at all in others, and sand gathers where it stays still.</p></div>
<div><h3>How the round works</h3><p>Shake sand onto the plate and turn the dial. At most notes little happens. At a few special notes the plate suddenly shakes hard, the sound gets louder, and the sand jumps into a pattern. A small camera shows the plate from above on the big screen. <b>The class looks for six hidden patterns</b>, and each one is saved with its note. The round plate has three more.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Predict.</b> After two patterns, ask: will a higher note give more lines or fewer? Then test it.</li><li><b>Between the notes.</b> Stop the dial halfway between two patterns. Why does the sand hardly move?</li><li><b>Two colours.</b> Put gold sand on first and blue sand later. Do both colours go to the same lines?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Where does the plate move most: under the sand lines or between them?</li><li>Hum with a hand on your throat. What do you feel?</li><li>Why do guitars and violins have a thin wooden plate?</li><li>Why does a round plate make rings?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>The plate can get very loud at its special notes. Everyone near it wears ear protection, you start quietly, and each note is kept short. Metal plates can have sharp edges. Sweep up spilled sand at once, because it makes floors slippery, and keep it out of eyes.</p></div>
<div><h3>Where it fits</h3><p>Grade 1: shaking things make sound, and sound can make things shake (NGSS 1-PS4-1). Grade 4: patterns in waves (4-PS4-1). Middle school: what the pitch and strength of a wave mean (MS-PS4-1). See the demonstration notes from <a href="https://www.sfu.ca/physics/demos/demos-experiments/chladniplate-surrey.html">Simon Fraser University</a>, <a href="https://web.physics.ucsb.edu/~lecturedemonstrations/Composer/Pages/44.45.html">UC Santa Barbara</a> and <a href="https://sciencedemonstrations.fas.harvard.edu/presentations/big-chladni-plate">Harvard</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>The patterns are called Chladni figures, after Ernst Chladni, who made them famous more than 200 years ago. Real plates have many more of them, and the notes depend on the size, thickness and metal of the plate. We chose six clear ones, worked them out from simple waves, and gave them tidy notes. As with a real plate, higher notes give more lines. The sand also settles faster here than it often does in class.</p></div>`;
var sand_lab_default = {
  id: "sand",
  title: "Singing sand",
  blurb: "Play the right note, and sand jumps into a hidden pattern.",
  topic: "Sound and waves",
  subject: "Physics",
  thumb: "assets/sand.jpg",
  filmName: "Slow motion",
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { lf: Math.log2(105), angle: 0, play: 0, kind: "square", muffs: false, good: 0, told: 0, sweep: 0, first: true, much: 0, joy: 0, settle: 0, won: false }, found = { square: /* @__PURE__ */ new Set(), round: /* @__PURE__ */ new Set() };
    let times = store.get("sand", {}), cleared = null;
    if (!times || typeof times !== "object" || Array.isArray(times)) times = {};
    const driver = makeDriver(), top = driver.userData.top, deck = new T2.Group(), board = makePlate(SIZE), screen = makeScreen(), U = screen.userData, sand = createSand(group, stage), star = flecks(group, 80);
    group.add(driver, deck, screen);
    deck.add(board);
    let eye = null;
    const mid = V2(0, 0, 0);
    const wear = makeMuffs();
    wear.visible = false;
    wear.userData.body.position.y = 0;
    wear.position.set(0, 1.42, 0.34);
    wear.scale.setScalar(1.02);
    const onPlate = { x: 0, z: 0, top: top + 0.1, r: 2.1, ring: 1.2, bottom: () => top + 0.05, label: "the plate" }, head = { place: true, x: 0, z: 0, top: 5, r: 1.7, ring: 1, bottom: () => 5, label: "the elephant" }, spot = { place: true, x: 0, z: 0, top: top + 0.1, r: 2, ring: 1.2, bottom: () => top, label: "the shaker" };
    const F = () => found[S.kind], P = () => PATTERNS[S.kind], ready = () => sand.n >= ENOUGH, hz = () => Math.round(2 ** S.lf), nextOne = () => P().filter((m) => !F().has(m.id)).sort((a, b) => a.hz - b.hz).find((m, i, l) => Math.log2(m.hz) > S.lf + 0.05) || P().find((m) => !F().has(m.id));
    const hands = createHands({ stage, elephant, group, rules: {
      say: (s) => ui.note(s, 4),
      loud: () => S.play > 0,
      can: () => true,
      targets: (i) => i?.key === "muffs" ? [head] : i?.key === "other" ? [spot] : i?.kind === "pour" ? [onPlate] : [],
      refuse: (i) => i.kind === "pour" && !sand.room() ? "That’s plenty of sand. Now turn the dial!" : "",
      flow(i, t, dt) {
        const was = i.time;
        i.time += dt;
        const k = Math.min(sand.room(), Math.round(dt * 1150));
        const m = i.g.localToWorld(V2(0, i.mouth, 0));
        sand.pour(k, m, i.colour, S.kind === "round");
        if ((i.time * 9 | 0) !== (was * 9 | 0)) sound.pop(1500 + Math.random() * 900, 0.015, 1.1);
        if (was < 1.45 && i.time >= 1.45) refresh();
        return !sand.room() || i.time > 1.5 && hands.held !== i;
      },
      onDrop(i) {
        if (i.key === "muffs") {
          i.g.visible = false;
          S.muffs = wear.visible = true;
          S.joy = 0.8;
          sound.pop(420, 0.1, 1.5);
          ui.note("");
        } else {
          S.kind = S.kind === "square" ? "round" : "square";
          dress();
          sand.clear();
          S.play = S.sweep = S.good = 0;
          sound.pop(200, 0.14, 0.7);
          ui.note("A fresh plate! Shake some sand on it.", 4);
        }
        refresh();
      },
      onTurn(i, d, auto) {
        if (bare()) return;
        if (auto) {
          climb();
          return;
        }
        if (Math.abs(d) < 5e-4) return;
        S.sweep = 0;
        S.angle += d;
        S.lf = clamp2(S.lf - d * TURN, LOW, HIGH);
        S.play = Math.max(S.play, 5);
      },
      next(all) {
        if (!S.muffs) return { key: "muffs", to: head };
        if (!ready()) return { key: "gold", to: onPlate };
        if (S.sweep || S.play > 0 && S.much > 0.5 && !F().has(S.mode?.id)) return null;
        if (F().size < P().length) return !F().size && S.kind === "square" || all || hands.idle > 11 ? { key: "dial", to: onPlate } : null;
        return found.round.size < 3 && S.kind === "square" && (all || hands.idle > 9) ? { key: "other", to: spot } : null;
      }
    } }), items = hands.items;
    const amp = makeAmp(), A = amp.userData;
    hands.add("dial", amp, { kind: "turn", name: "Turn the dial", cy: A.cy, hit: A.hit });
    hands.add("gold", makeShaker("#e8a31c"), { kind: "pour", name: "Gold sand", tilt: 2.45, stream: { off: true }, colour: "#ffc02e" });
    hands.add("blue", makeShaker("#1f9fc4"), { kind: "pour", name: "Blue sand", tilt: 2.45, stream: { off: true }, colour: "#4fd8ff" });
    hands.add("muffs", makeMuffs(), { kind: "place", name: "Ear protectors" });
    const spare = makePlate(SIZE), rest = new T2.Group(), lean = new T2.Group();
    lean.add(spare);
    lean.scale.setScalar(0.46);
    lean.rotation.x = 1.22;
    lean.position.set(0, 0.98, 0);
    rest.add(lean);
    {
      const wood = paint2("#b9814c", { roughness: 0.5 });
      mesh2(box2(1.5, 0.12, 0.7, 0.05), wood, 0, 0.06, 0, rest);
      mesh2(box2(1.5, 0.2, 0.1, 0.04), wood, 0, 0.18, 0.32, rest);
      for (const s of [-1, 1]) mesh2(box2(0.1, 1.5, 0.1, 0.04), wood, s * 0.45, 0.8, -0.34, rest).rotation.x = -0.18;
    }
    rest.userData = { mouth: 1.95, hit: [1, 2] };
    const other = hands.add("other", rest, { kind: "place", name: "Round plate" });
    const dress = () => {
      board.userData.show(S.kind);
      spare.userData.show(S.kind === "square" ? "round" : "square");
      other.name = S.kind === "square" ? "Round plate" : "Square plate";
      U.draw(S.kind, F());
    };
    dress();
    const bare = () => {
      if (S.muffs) return false;
      if (S.told <= 0) {
        ui.note("Ear protectors first! This gets loud.", 4);
        S.told = 1;
      }
      items.muffs.shake = 0.4;
      return true;
    };
    function climb() {
      if (!ready()) {
        ui.note("Put some sand on the plate first.", 4);
        items.gold.shake = 0.4;
        return;
      }
      const m = nextOne() || P()[(P().findIndex((m2) => Math.log2(m2.hz) > S.lf + 0.05) + P().length) % P().length];
      S.sweep = Math.log2(m.hz);
      S.play = 6;
      ui.note("");
    }
    const step = (d) => () => {
      if (bare()) return;
      sound.wake();
      S.sweep = 0;
      const to = clamp2(S.lf + d / 12, LOW, HIGH);
      S.angle -= (to - S.lf) / TURN;
      S.lf = to;
      S.play = Math.max(S.play, 5);
    };
    function win(m) {
      const new1 = !F().has(m.id);
      F().add(m.id);
      S.good = 0;
      if (!new1) return;
      times = { ...times, [m.id]: (+times[m.id] || 0) + 1 };
      cleared = null;
      store.set("sand", times);
      U.draw(S.kind, F());
      S.joy = 1.6;
      S.play = Math.min(S.play, 1.6);
      [0, 4, 7].forEach((k2, i) => setTimeout(() => sound.note(523 * 2 ** (k2 / 12), 0.12, 0.9), 1700 + i * 110));
      const k = found.square.size + found.round.size, all = F().size === P().length;
      if (all) {
        S.joy = 3.5;
        star.tick(0.05, 700, 5, ["#ffc93d", "#ff6b4a", "#4fd8ff", "#ffffff"], mid.x, top + 2.4, mid.z);
      }
      ui.note(all && S.kind === "square" ? "All six patterns! Higher notes made more and more lines." : all ? "All three rings! You have found every pattern." : `${m.name}, at ${m.hz} Hz! ` + (k === 1 ? "The sand rests where the plate stays still." : k === 2 ? "Will a higher note make more lines, or fewer?" : k === 4 ? "More lines again! The waves are getting smaller." : "Another hidden pattern found."), 7);
      refresh();
    }
    function fresh() {
      sand.clear();
      found.square.clear();
      found.round.clear();
      Object.assign(S, { play: 0, sweep: 0, good: 0, kind: "square", lf: Math.log2(105) });
      dress();
      ui.note("");
      refresh();
    }
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["muffs", "gold", "blue", "dial", "other"],
      extraKeys: [["Lower note", step(-1), "aid"], ["Higher note", step(1), "aid"]],
      keyName: (i) => ({ muffs: "Put the ear protectors on the elephant", gold: "Add gold sand", blue: "Add blue sand", dial: "Turn the dial to the next pattern", other: "Change the plate" })[i.key],
      layout(n) {
        const L = n ? { e: [-2.9, -3, 0.35], plate: [0.1, 0.9], screen: [0.2, -3.4, 2.7], dial: [2.9, 4.3], gold: [-3.9, 2.5], blue: [-2.7, 2.9], muffs: [-2.7, 6.9], other: [0.2, 5.3] } : { e: [-6.3, -1.9, 0.35], plate: [-1.7, 0.9], screen: [3.9, -2], dial: [3.3, 2.3], gold: [-5.4, 3], blue: [-4.2, 3.4], muffs: [-7.5, 3.1], other: [6.6, 1.7] };
        elephant.place(...L.e);
        elephant.group.updateMatrixWorld(true);
        const h = elephant.group.localToWorld(V2(0, 5, 0.3));
        Object.assign(head, { x: h.x, z: h.z, top: h.y - 0.4 });
        mid.set(L.plate[0], top, L.plate[1]);
        driver.position.set(mid.x, 0, mid.z);
        deck.position.copy(mid);
        for (const t of [onPlate, spot]) {
          t.x = mid.x;
          t.z = mid.z;
        }
        const up = L.screen[2] || 0;
        screen.position.set(L.screen[0], up, L.screen[1]);
        sand.place(V2(mid.x, top, mid.z), SIZE);
        sand.screen(V2(L.screen[0] + U.live.x, U.live.y + up, L.screen[1] + U.live.z), U.size);
        if (eye) {
          group.remove(eye);
          eye.traverse((o) => o.geometry?.dispose());
        }
        eye = n ? makeEye(V2(L.screen[0] + 0.9, up + 2.3, L.screen[1]), V2(mid.x + 0.2, 4.5, mid.z)) : makeEye(V2(L.screen[0] - 3.2, 6.2, L.screen[1]), V2(mid.x, 5.9, mid.z));
        group.add(eye);
        stage.dress(eye);
        hands.layout({ dial: L.dial, gold: L.gold, blue: L.blue, muffs: L.muffs, other: L.other });
        elephant.head.add(wear);
        wear.visible = S.muffs;
        elephant.brush.visible = false;
      },
      leave() {
        elephant.head.remove(wear);
        elephant.brush.visible = true;
        sound.tone(0, 0);
        S.play = 0;
        S.sweep = 0;
      },
      frame: (n) => ({ tall: n ? 9.6 : 7.4, wide: n ? 10 : 17, lift: n ? 3.4 : 2.9, z: n ? 1 : 0.3, pitch: n ? 0.14 : 0 }),
      tick(dt, t) {
        if (S.sweep) {
          const d = S.sweep - S.lf, v = Math.sign(d) * Math.min(Math.abs(d), dt * (Math.abs(d) > 1.2 ? 1.5 : 0.75));
          S.lf += v;
          S.angle -= v / TURN;
          S.play = 6;
          if (Math.abs(S.sweep - S.lf) < 2e-3) {
            S.lf = S.sweep;
            S.sweep = 0;
          }
        }
        S.play = Math.max(0, S.play - dt);
        S.told -= dt;
        const r = shakes(S.kind, 2 ** S.lf), near = r.mode && Math.log2(r.mode.hz) - S.lf;
        if (!S.sweep && S.play && Math.abs(near) < 0.055 && hands.held !== items.dial) S.lf += near * damp2(6, dt);
        S.mode = r.mode;
        const on = clamp2(S.play / 0.6, 0, 1), much = r.much * on;
        S.much = mix2(S.much, much, damp2(9, dt));
        sound.tone(2 ** S.lf, on ? 0.3 * on + 0.7 * S.much : 0);
        A.turn(S.angle);
        A.show(hz(), S.much);
        const loose = S.much > 0.03 ? S.mode : null;
        deck.position.y = top + (loose ? Math.sin(t * 70) * 0.018 * S.much : 0);
        hands.tick(dt, t);
        sand.step(dt, loose, S.much, S.kind === "round");
        star.tick(dt);
        if (S.much > 0.7 && ready() && !F().has(S.mode.id)) {
          S.good += dt;
          S.play = Math.max(S.play, 1);
          if (S.good > 2.2 && sand.share(S.mode) > 0.86) win(S.mode);
          if (S.good > 6) win(S.mode);
        } else S.good = Math.max(0, S.good - dt * 2);
        S.joy = Math.max(0, S.joy - dt);
        U.face.material.color.setScalar(0.94);
        const act = hands.held || hands.busy;
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : S.much > 0.5 ? 0.45 : 0, look: act && act !== items.dial ? act.pos : S.play || S.joy ? V2(mid.x, 2.4, mid.z + 1) : stage.camera.position, quiet: S.sweep > 0 || S.good > 0 };
      },
      done: () => found.square.size === 6 && found.round.size === 3 && "You found them all! Which one is your favourite?",
      hint() {
        if (!S.muffs) return "Safety first! Put the ear protectors on the elephant.";
        if (!ready()) return "Shake some sand onto the metal plate.";
        const n = F().size, all = P().length;
        if (S.play && S.much > 0.5 && !F().has(S.mode.id)) return "The sand is jumping! Watch the pattern grow.";
        if (S.sweep) return "The note is climbing…";
        if (!n && S.kind === "square") return S.play ? "Keep turning slowly. Listen for the note that makes the sand jump." : "Turn the dial to play a note.";
        if (n < all) return S.kind === "square" ? `${n} of 6 patterns found. Turn the dial to find the next one.` : `${n} of 3 rings found. Turn the dial to find the next one.`;
        return S.kind === "square" && found.round.size < 3 ? "You found all six! Now try the round plate." : "You found them all! Which one is your favourite?";
      },
      step: () => S.kind === "round" || found.square.size === 6 ? null : [!S.muffs ? 1 : !ready() ? 2 : !found.square.size ? 3 : 4, 4],
      restart: () => sand.n || found.square.size || found.round.size ? fresh : null,
      buttons: () => ready() ? [{ label: "Lower note", go: step(-1) }, { label: "Higher note", go: step(1) }] : [],
      targetsFor: (i) => i.kind === "pour" ? [{ label: "the plate", target: onPlate }] : null,
      stats: () => [[hz() + " Hz", "the note"], [Math.round(S.much * 100) + " %", "shaking"], [`${F().size} of ${P().length}`, "patterns found"]],
      chart: {
        empty: "Every pattern you find lands here, from the lowest note to the highest.",
        count: () => Object.values(times).reduce((a, b) => a + +b, 0),
        canUndo: () => !!cleared,
        clear() {
          if (cleared) {
            times = cleared;
            cleared = null;
          } else {
            cleared = times;
            times = {};
          }
          store.set("sand", times);
        },
        html: () => ["square", "round"].map((k) => PATTERNS[k].filter((m) => times[m.id] > 0).map((m) => `<li style="display:flex;gap:14px;align-items:center"><img src="${pics[m.id] ||= pictureOf(m, 128, "#ffc93d", "#0b0d10").toDataURL()}" alt="" width="64" height="64" style="border-radius:${k === "round" ? "50%" : "8px"};flex:none"><div class="t" style="flex:1;margin:0"><span>${m.name}</span><b>${m.hz} Hz</b></div></li>`).join("")).join("")
      },
      debug: { S, sand, found, fresh, win }
    };
    return lab;
  }
};
var pics = {};
export {
  sand_lab_default as default
};
