// app/labs/silver-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";
import { makeReagentBottle } from "../core/kit.js";

// app/core/silver.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, FONT } from "../core/kit.js";
import { label } from "../core/rice.js";
import { tr, onLang } from "../core/i18n.js";
import { METAL, ORDER, SALTS, pushes } from "./silver-chem.js";
var W = 5.6;
var H = 4.1;
var D = 0.9;
var BASE = 0.32;
var WIRE = 26;
var NX = 44;
var NY = 32;
var CX = W / NX;
var CY = H / NY;
var OX = 112;
var OY = 82;
var STEP = 0.062;
var MAX = 4300;
var USE = 0.27;
var IDEAS = [
  // each is a list of lines, from 0 to 1 sideways and upwards
  [[[0.5, 0], [0.5, 0.95]], [[0.5, 0.25], [0.26, 0.5], [0.16, 0.72]], [[0.5, 0.25], [0.74, 0.5], [0.84, 0.72]], [[0.5, 0.5], [0.36, 0.72]], [[0.5, 0.5], [0.64, 0.72]]],
  [[...Array(11)].map((_, i) => {
    const a = i / 10 * 6.2832 + Math.PI / 2, r = i % 2 ? 0.2 : 0.48;
    return [0.5 + Math.cos(a) * r, 0.48 + Math.sin(a) * r];
  })],
  [[...Array(41)].map((_, i) => {
    const t = i / 40 * 6.2832;
    return [0.5 + Math.sin(t) ** 3 * 0.47, 0.53 + (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 33];
  })],
  [[...Array(64)].map((_, i) => {
    const t = i / 63, a = t * 17, r = 0.04 + t * 0.44;
    return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r];
  })],
  [[[0.02, 0.12], [0, 0.3], [0.06, 0.52], [0.1, 0.62], [0.2, 0.74], [0.36, 0.78], [0.52, 0.76], [0.68, 0.72], [0.84, 0.66], [0.94, 0.5], [0.96, 0.3], [0.95, 0.02], [0.8, 0.02], [0.8, 0.26], [0.68, 0.3], [0.56, 0.28], [0.5, 0.24], [0.5, 0.02], [0.35, 0.02], [0.34, 0.3], [0.24, 0.34], [0.14, 0.34], [0.12, 0.18], [0.02, 0.12]], [[0.3, 0.68], [0.44, 0.7], [0.5, 0.56], [0.42, 0.42], [0.32, 0.46], [0.3, 0.68]], [[0.2, 0.56], [0.22, 0.58]]]
];
var M4 = new T.Matrix4();
var Q = new T.Quaternion();
var Q2 = new T.Quaternion();
var P = V();
var S3 = V();
var UP = V(0, 1, 0);
var AX = V();
var Zz = V(0, 0, 1);
function makeTank() {
  const g = new T.Group(), inside = new T.Group();
  inside.position.y = BASE;
  g.add(inside);
  mesh(box(W + 0.5, 0.26, D + 0.5, 0.06), paint("#2f3b52", { roughness: 0.45 }), 0, 0.13, 0, g);
  const back = mesh(box(W + 0.16, H + 0.5, 0.08, 0.03), paint("#121a2d", { roughness: 0.7, clearcoat: 0.2 }), 0, BASE + H / 2 + 0.16, -D / 2 - 0.05, g);
  void back;
  const rim = paint("#e4f3f7", { roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.62 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) mesh(box(0.08, H + 0.5, 0.08, 0.03), rim, x * (W / 2 + 0.05), BASE + H / 2 + 0.16, z * D / 2, g).castShadow = false;
  for (const z of [-1, 1]) mesh(box(W + 0.18, 0.09, 0.09, 0.03), rim, 0, BASE + H + 0.42, z * D / 2, g).castShadow = false;
  for (const x of [-1, 1]) mesh(box(0.09, 0.09, D, 0.03), rim, x * (W / 2 + 0.05), BASE + H + 0.42, 0, g).castShadow = false;
  const bar = mesh(new T.CylinderGeometry(0.06, 0.06, W + 0.5, 12).rotateZ(Math.PI / 2), paint("#ffc23a", { roughness: 0.35 }), 0, BASE + H + 0.55, 0, g);
  bar.castShadow = false;
  const here = label(0.62, 700, 60).say("Draw here");
  here.position.set(0, BASE + H / 2, 0.3);
  here.userData.fit = false;
  g.add(here);
  const wm = new T.MeshBasicMaterial({ color: "#cfe6f2", transparent: true, opacity: 0.1, depthWrite: false, toneMapped: false }), wat = new T.Mesh(new T.BoxGeometry(W, 1, D * 0.98), wm), top = new T.Mesh(new T.PlaneGeometry(W, D * 0.98).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#e8f7ff", transparent: true, opacity: 0.4, depthWrite: false }));
  wat.renderOrder = 6;
  top.renderOrder = 7;
  inside.add(wat, top);
  const bm = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), behind = new T.Mesh(new T.PlaneGeometry(W, 1), bm);
  behind.position.z = -D / 2 + 0.02;
  behind.renderOrder = 2;
  inside.add(behind);
  const glow = new T.Mesh(new T.PlaneGeometry(4.6, 4.6), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, opacity: 0, map: print(128, 128, (c, w) => {
    const q = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    q.addColorStop(0, "rgba(255,236,196,.62)");
    q.addColorStop(0.35, "rgba(255,226,170,.26)");
    q.addColorStop(1, "rgba(255,220,160,0)");
    c.fillStyle = q;
    c.fillRect(0, 0, w, w);
  }) }));
  glow.position.z = -D / 2 + 0.04;
  glow.renderOrder = 3;
  glow.visible = false;
  g.add(glow);
  const wireMat = new T.MeshStandardMaterial({ metalness: 0.85, roughness: 0.3 }), wires = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 7), wireMat, 420), threads = new T.InstancedMesh(new T.CylinderGeometry(9e-3, 9e-3, 1, 5), new T.MeshBasicMaterial({ color: "#8ea2bd" }), 12);
  for (const m of [wires, threads]) {
    m.frustumCulled = false;
    m.count = 0;
    inside.add(m);
  }
  threads.castShadow = false;
  let lines = [], pen = null, used = 0, thin = 1, tint = new T.Color("#d9793f"), idea = -1;
  function lay() {
    let n2 = 0, k = 0;
    const r = 0.042 * thin;
    for (const L of lines) {
      for (let i = 1; i < L.length && n2 < 420; i++) {
        const [ax, ay] = L[i - 1], [bx, by] = L[i], l = Math.hypot(bx - ax, by - ay);
        wires.setMatrixAt(n2++, M4.compose(P.set((ax + bx) / 2, (ay + by) / 2, 0), Q.setFromUnitVectors(UP, AX.set((bx - ax) / l, (by - ay) / l, 0)), S3.set(r, l + r * 0.9, r)));
      }
      if (L.length > 1 && k < 12) {
        let t = L[0];
        for (const p of L) if (p[1] > t[1]) t = p;
        const h = H + 0.55 - t[1];
        threads.setMatrixAt(k++, M4.compose(P.set(t[0], t[1] + h / 2, 0), Q.identity(), S3.set(1, h, 1)));
      }
    }
    wires.count = n2;
    threads.count = k;
    wires.instanceMatrix.needsUpdate = threads.instanceMatrix.needsUpdate = true;
  }
  const wire = {
    get lines() {
      return lines;
    },
    get used() {
      return used;
    },
    get left() {
      return Math.max(0, WIRE - used);
    },
    get drawing() {
      return !!pen;
    },
    metal(k) {
      tint.set(METAL[k].wire);
      wireMat.color.copy(tint);
    },
    clear() {
      lines = [];
      pen = null;
      used = 0;
      thin = 1;
      lay();
    },
    down(x, y) {
      if (used >= WIRE || lines.length > 11) return false;
      pen = [[x, y]];
      lines.push(pen);
      return true;
    },
    move(x, y) {
      if (!pen) return 0;
      const a = pen[pen.length - 1], nx = mix(a[0], clamp(x, -W / 2 + 0.3, W / 2 - 0.3), 0.7), ny = mix(a[1], clamp(y, 0.3, H - 0.35), 0.7), d = Math.hypot(nx - a[0], ny - a[1]);
      if (d < 0.1) return 0;
      const n2 = Math.ceil(d / 0.16);
      let added = 0;
      for (let i = 1; i <= n2 && used < WIRE; i++) {
        pen.push([mix(a[0], nx, i / n2), mix(a[1], ny, i / n2)]);
        used += d / n2;
        added += d / n2;
      }
      lay();
      return added;
    },
    up() {
      if (pen && pen.length < 2) {
        const [x, y] = pen[0];
        pen.push([x + 0.12, y + 0.05]);
        used += 0.13;
      }
      pen = null;
      lay();
    },
    idea() {
      idea = (idea + 1) % IDEAS.length;
      this.clear();
      const kx = 3.6, ky = 3.2;
      for (const L of IDEAS[idea]) {
        const out = [];
        for (let i = 0; i < L.length; i++) {
          const b = [(L[i][0] - 0.5) * kx, 0.42 + L[i][1] * ky];
          if (i) {
            const a = out[out.length - 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n2 = Math.max(1, Math.round(d / 0.16));
            for (let j = 1; j <= n2; j++) out.push([mix(a[0], b[0], j / n2), mix(a[1], b[1], j / n2)]);
            used += d;
          } else out.push(b);
        }
        lines.push(out);
      }
      lay();
    },
    set(L) {
      this.clear();
      lines = L.map((l) => l.map((p) => [...p]));
      used = 8;
      lay();
    },
    eat(u) {
      const t = 1 - 0.5 * u;
      if (Math.abs(t - thin) > 0.02 || t === 1 && thin !== 1) {
        thin = t;
        lay();
      }
    }
  };
  const cg = new T.OctahedronGeometry(1, 0), born = new Float32Array(MAX).fill(-9), cm = new T.MeshStandardMaterial({ metalness: 0.9, roughness: 0.24, envMapIntensity: 1.5 }), U = { now: { value: 0 }, night: { value: 0 }, lampp: { value: V(0, 2, 2) }, glint: { value: 1 } };
  cg.setAttribute("born", new T.InstancedBufferAttribute(born, 1));
  cm.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float born;uniform float now;varying float vS;varying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed*=smoothstep(0.,.45,now-born);vS=fract(sin(float(gl_InstanceID)*12.9898)*43758.5453);vP=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float now,night,glint;uniform vec3 lampp;varying float vS;varying vec3 vP;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{float w=pow(max(0.,sin(vS*640.+now*(.7+vS*1.6))),38.);float near=1./(1.+dot(vP.xy-lampp.xy,vP.xy-lampp.xy)*1.6);float day=.16+w*1.1*glint;float dark=.04+near*(.85+w*5.+pow(max(0.,sin(vS*91.+lampp.x*5.+lampp.y*4.)),12.)*4.);totalEmissiveRadiance+=diffuse*mix(day,dark,night);}");
  };
  const cry = new T.InstancedMesh(cg, cm, MAX);
  cry.frustumCulled = false;
  cry.castShadow = false;
  cry.receiveShadow = false;
  cry.count = 0;
  inside.add(cry);
  let field = new Float32Array(NX * NY), next = new Float32Array(NX * NY), occ = new Uint8Array(OX * OY), tips = [], seeds = [], n = 0, level = 0, total = 0, usedUp = 0, type = null, seed = 1, limit = MAX, newN = 0;
  const rnd = () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }, cell = (x, y) => clamp(Math.floor((x + W / 2) / CX), 0, NX - 1) + NX * clamp(Math.floor(y / CY), 0, NY - 1), spot = (x, y) => clamp(Math.floor((x + W / 2) / W * OX), 0, OX - 1) + OX * clamp(Math.floor(y / H * OY), 0, OY - 1);
  const put = (x, y, z, a, k) => {
    const L = type.kind === "fern" ? 0.092 - k * 0.02 : type.kind === "needle" ? 0.06 : 0.042 + rnd() * 0.03, w = type.kind === "moss" ? L * (0.75 + rnd() * 0.4) : L * 0.34;
    Q.setFromAxisAngle(Zz, a - Math.PI / 2);
    Q2.setFromAxisAngle(UP, rnd() * 3.14);
    cry.setMatrixAt(n, M4.compose(P.set(x, y, z), Q.multiply(Q2), S3.set(w, L, w * (type.kind === "moss" ? 1 : 0.5))));
    born[n] = U.now.value;
    n++;
  };
  const grow = {
    get n() {
      return n;
    },
    get used() {
      return 1 - Math.exp(-n / 700);
    },
    get busy() {
      return !!type && (tips.length > 0 || seeds.length > 0);
    },
    get level() {
      return level;
    },
    U,
    cry,
    clear() {
      n = 0;
      cry.count = 0;
      tips = [];
      seeds = [];
      type = null;
      usedUp = 0;
      total = 0;
      level = 0;
      field.fill(0);
      occ.fill(0);
      wire.eat(0);
    },
    begin(t, s, max) {
      type = t;
      seed = s;
      limit = Math.min(MAX, max || MAX);
      cm.color.set(t ? t.colour : "#fff");
      U.glint.value = t?.kind === "fern" ? 1 : t?.kind === "needle" ? 0.5 : 0.28;
      seeds = [];
      if (!t) return;
      for (const L of lines) for (let i = 0; i < L.length; i++) {
        const [x, y] = L[i], q = L[Math.min(i + 1, L.length - 1)], p = L[Math.max(0, i - 1)], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
        occ[spot(x, y)] = 1;
        const many = t.kind === "moss" ? 3 : 2;
        for (let j = 0; j < many; j++) if (rnd() < (t.kind === "fern" ? 0.74 : 0.95)) seeds.push([x, y, a + (j % 2 ? -1 : 1) * (1.2 + rnd() * 0.75), 0.05 + rnd() * (t.kind === "fern" ? 1.6 : 2.4)]);
      }
    },
    stop() {
      tips = [];
      seeds = [];
    },
    fill(l) {
      const a = Math.floor(level / CY), b = Math.floor(l / CY);
      for (let y = a; y < b && y < NY; y++) for (let x = 0; x < NX; x++) {
        field[y * NX + x] = 1;
        total++;
      }
      level = l;
    },
    step(f, fast = 1) {
      U.now.value += f;
      if (!type) return 0;
      const n0 = n, dt = f * fast;
      const rows = Math.min(NY, Math.floor(level / CY));
      if (rows > 1) for (let q = 0; q < 2; q++) {
        const k = 0.2 * Math.min(1.2, dt * 60);
        for (let y = 0; y < rows; y++) for (let x = 0; x < NX; x++) {
          const i = y * NX + x, v = field[i];
          next[i] = v + k * ((x ? field[i - 1] : v) + (x < NX - 1 ? field[i + 1] : v) + (y ? field[i - NX] : v) + (y < rows - 1 ? field[i + NX] : v) - 4 * v);
        }
        const h = field;
        field = next;
        next = h;
      }
      for (let i = seeds.length - 1; i >= 0; i--) {
        const s = seeds[i];
        if (s[1] > level - 0.05) continue;
        if ((s[3] -= dt) > 0) continue;
        seeds.splice(i, 1);
        if (tips.length < 760) tips.push({ x: s[0] + Math.cos(s[2]) * 0.05, y: s[1] + Math.sin(s[2]) * 0.05, z: (rnd() - 0.5) * 0.16, vz: (rnd() - 0.5) * 0.5, a: s[2], k: 0, w: 0, c: 0, side: rnd() < 0.5 ? 1 : -1, far: type.far * (0.35 + rnd() * rnd() * 1.1) });
      }
      for (let i = tips.length - 1; i >= 0; i--) {
        const t = tips[i], ci = cell(t.x, t.y), c = field[ci];
        if (c < 0.035 || n >= limit || t.c > t.far) {
          tips.splice(i, 1);
          continue;
        }
        t.w += dt * type.speed * [1, 0.62, 0.4][t.k] * c * 1.25;
        let alive = true;
        while (t.w > STEP && alive) {
          t.w -= STEP;
          const gx = field[cell(t.x + CX, t.y)] - field[cell(t.x - CX, t.y)], gy = field[cell(t.x, Math.min(level, t.y + CY))] - field[cell(t.x, t.y - CY)];
          if (type.kind === "fern" && t.k === 0) t.a += 0.22 * Math.sin(Math.atan2(gy, gx) - t.a) * Math.min(1, Math.hypot(gx, gy) * 5) + (rnd() - 0.5) * 0.1;
          else t.a += (rnd() - 0.5) * (type.kind === "moss" ? 1.5 : 0.12);
          t.x += Math.cos(t.a) * STEP;
          t.y += Math.sin(t.a) * STEP;
          t.z = clamp(t.z + t.vz * STEP, -D / 2 + 0.1, D / 2 - 0.1);
          const o = spot(t.x, t.y);
          if (Math.abs(t.x) > W / 2 - 0.06 || t.y < 0.06 || t.y > level - 0.04 || t.c > 1 && occ[o] && o !== t.o) {
            alive = false;
            break;
          }
          occ[o] = 1;
          t.o = o;
          t.c++;
          if (n < limit) {
            put(t.x, t.y, t.z, t.a, t.k);
            const e = cell(t.x, t.y), take = Math.min(field[e], USE);
            field[e] -= take;
            usedUp += take;
          }
          const far = type.kind === "moss" ? 2 : 1;
          if (type.kind === "fern" && t.k < 2 && t.c % (t.k ? 3 : 2) === 0 && tips.length < 760) {
            t.side = -t.side;
            tips.push({ x: t.x, y: t.y, z: t.z, vz: t.vz + (rnd() - 0.5) * 0.6, a: t.a + t.side * (1.047 + (rnd() - 0.5) * 0.08), k: t.k + 1, w: 0, c: 0, side: 1, o, far: Math.max(1, (t.far - t.c) * (t.k ? 0.45 : 0.5) * (0.75 + rnd() * 0.4)) });
          } else if (type.kind === "moss" && rnd() < 0.3 && tips.length < 760) tips.push({ x: t.x, y: t.y, z: t.z, vz: (rnd() - 0.5) * 1.6, a: t.a + (rnd() - 0.5) * 2.4, k: Math.min(2, t.k + (rnd() < 0.5 ? 1 : 0)), w: 0, c: 0, side: 1, o, far: t.far - t.c });
          void far;
        }
        if (!alive) tips.splice(i, 1);
      }
      if (n > n0) {
        cry.count = n;
        cry.instanceMatrix.addUpdateRange(n0 * 16, (n - n0) * 16);
        cry.instanceMatrix.needsUpdate = true;
        cg.attributes.born.addUpdateRange(n0, n - n0);
        cg.attributes.born.needsUpdate = true;
      }
      return n - n0;
    },
    sketch(max = 260) {
      const o = [], e = Math.max(1, Math.floor(n / max));
      for (let i = 0; i < n; i += e) {
        cry.getMatrixAt(i, M4);
        const m = M4.elements, L = Math.hypot(m[4], m[5], m[6]);
        o.push([m[12], m[13], m[4] / L, m[5] / L].map((v) => Math.round(v * 100) / 100));
      }
      return o;
    }
  };
  let mood = { a: 0, b: 0 }, ca = new T.Color(), cb = new T.Color(), cc = new T.Color(), cb2 = new T.Color();
  const clearC = new T.Color("#bcdcec");
  return { g, wire, grow, here, colour(w) {
    if (w.from) ca.set(w.from);
    if (w.to) cb.set(w.to);
    mood = w;
  }, tick(dt) {
    const s = Math.min(1, mood.a + mood.b), dark = 1 - 0.82 * U.night.value;
    cc.copy(clearC);
    if (s > 1e-3) {
      cc.setRGB(0, 0, 0);
      const k = 1 / (mood.a + mood.b);
      cc.r = (mood.a * ca.r + mood.b * cb.r) * k;
      cc.g = (mood.a * ca.g + mood.b * cb.g) * k;
      cc.b = (mood.a * ca.b + mood.b * cb.b) * k;
      cc.lerp(clearC, 1 - s);
    }
    cc.multiplyScalar(dark);
    wm.color.copy(cc);
    wm.opacity = 0.05 + 0.07 * s;
    bm.color.copy(cc).multiplyScalar(0.9);
    bm.opacity = 0.16 + 0.5 * s;
    glow.visible = U.night.value > 0.02;
    glow.material.opacity = U.night.value;
    glow.position.x = clamp((U.lampp.value.x - g.position.x) / g.scale.x, -W / 2, W / 2);
    glow.position.y = (U.lampp.value.y - g.position.y) / g.scale.x;
    const l = grow.level;
    wat.visible = top.visible = behind.visible = l > 0.02;
    behind.scale.y = Math.max(0.01, l);
    behind.position.y = l / 2;
    wat.scale.y = Math.max(0.01, l);
    wat.position.y = l / 2;
    top.position.y = l;
    top.material.color.copy(cc).lerp(cb2.copy(clearC).multiplyScalar(dark), 0.4);
  } };
}
function makeSpool(k) {
  const g = new T.Group(), end = paint("#8a5a34", { roughness: 0.6 }), m = new T.MeshStandardMaterial({ color: METAL[k].wire, metalness: 0.85, roughness: 0.3 });
  for (const y of [0.05, 0.85]) mesh(new T.CylinderGeometry(0.42, 0.42, 0.1, 28), end, 0, y, 0, g);
  mesh(new T.CylinderGeometry(0.24, 0.24, 0.72, 20), end, 0, 0.45, 0, g);
  for (let i = 0; i < 6; i++) mesh(new T.TorusGeometry(0.32, 0.062, 7, 28).rotateX(Math.PI / 2), m, 0, 0.16 + i * 0.116, 0, g).castShadow = false;
  const tag = new T.Mesh(new T.PlaneGeometry(0.62, 0.4), new T.MeshBasicMaterial({ toneMapped: false, map: print(248, 160, (c, w, h) => {
    c.fillStyle = "#1b2236";
    c.beginPath();
    c.roundRect(0, 0, w, h, 34);
    c.fill();
    c.fillStyle = "#fff";
    c.font = `800 104px ${FONT}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(k, w / 2, h / 2 + 6);
  }), transparent: true }));
  tag.position.set(0, 0.45, 0.44);
  g.add(tag);
  g.userData = { mouth: 1, hit: [0.55, 1.15] };
  return g;
}
function makePairs() {
  const g = new T.Group(), c = document.createElement("canvas");
  c.width = 1e3;
  c.height = 900;
  const x = c.getContext("2d"), t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  mesh(box(4.5, 4.06, 0.14, 0.06), paint("#7a5232", { roughness: 0.6 }), 0, 2.03, -0.08, g);
  const face = new T.Mesh(new T.PlaneGeometry(4.24, 3.816), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
  face.position.set(0, 2.03, 5e-3);
  g.add(face);
  const legs = [-1.6, 1.6].map((px) => mesh(new T.CylinderGeometry(0.06, 0.06, 1, 10), paint("#7a5232"), px, 0, -0.1, g));
  let last = [{}, "", "", 0], brief = false;
  const word = (s, px, py, size, max, align = "center", col = "#fff") => {
    s = tr(s);
    x.font = `700 ${size}px ${FONT}`;
    const w = x.measureText(s).width;
    if (w > max) x.font = `700 ${size * max / w}px ${FONT}`;
    x.textAlign = align;
    x.fillStyle = col;
    x.fillText(s, px, py);
  };
  const draw = () => {
    const [cells, wire, salt, all] = last;
    x.fillStyle = "#13201f";
    x.fillRect(0, 0, 1e3, 900);
    x.textBaseline = "middle";
    word("Wire", 130, 100, brief ? 66 : 50, 220, "center", "#c6d6d3");
    word("Metal in the water", 618, 38, brief ? 58 : 50, 700, "center", "#c6d6d3");
    const X0 = 262, Y0 = 150, CW = 178, CH = 144;
    SALTS.forEach((s, i) => word(brief ? s : METAL[s].big, X0 + CW * (i + 0.5), 112, brief ? 86 : 56, CW - 12));
    ORDER.forEach((m, j) => {
      const py = Y0 + CH * (j + 0.5);
      word(brief ? m : METAL[m].big, brief ? 215 : 250, py, brief ? 96 : 56, 240, "right", m === wire ? "#ffe14d" : "#fff");
      SALTS.forEach((s, i) => {
        const px = X0 + CW * (i + 0.5), v = cells[m + s], on = m === wire && s === salt;
        x.fillStyle = v === void 0 ? "#22312f" : pushes(m, s) ? "#1d4b57" : "#2b2f33";
        x.beginPath();
        x.roundRect(px - CW / 2 + 6, py - CH / 2 + 6, CW - 12, CH - 12, 20);
        x.fill();
        if (on) {
          x.strokeStyle = "#ffe14d";
          x.lineWidth = 7;
          x.stroke();
        }
        if (v === void 0) word("?", px, py + 3, 58, 80, "center", "#8fa5a1");
        else if (pushes(m, s)) {
          x.save();
          x.translate(px, py);
          x.strokeStyle = METAL[s].grows.colour === "#565b66" ? "#b9c0cc" : METAL[s].grows.colour;
          x.lineCap = "round";
          for (let k = 0; k < 6; k++) {
            x.rotate(Math.PI / 3);
            x.lineWidth = 6;
            x.beginPath();
            x.moveTo(0, 0);
            x.lineTo(0, -44);
            x.moveTo(0, -22);
            x.lineTo(-13, -34);
            x.moveTo(0, -22);
            x.lineTo(13, -34);
            x.stroke();
          }
          x.restore();
        } else {
          x.strokeStyle = "#a9b0b6";
          x.lineWidth = 8;
          x.lineCap = "round";
          x.beginPath();
          x.moveTo(px - 24, py);
          x.lineTo(px + 24, py);
          x.stroke();
        }
      });
    });
    if (all) {
      x.strokeStyle = "#ffe14d";
      x.lineWidth = 9;
      x.lineJoin = "round";
      x.beginPath();
      x.moveTo(X0, Y0 + CH);
      ORDER.slice(1, 1 + all).forEach((_, j) => {
        const px = X0 + CW * j;
        x.lineTo(px, Y0 + CH * (j + 1));
        x.lineTo(px + CW, Y0 + CH * (j + 1));
      });
      x.stroke();
    }
    t.needsUpdate = true;
  };
  onLang(draw);
  draw();
  return { g, short(v) {
    brief = v;
    draw();
  }, show(cells, wire = "", salt = "", all = 0) {
    last = [{ ...cells }, wire, salt, all];
    draw();
  }, legs(h) {
    for (const l of legs) {
      l.scale.y = Math.max(0.01, h);
      l.position.y = -h / 2;
    }
  } };
}
function createPushFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.9;
  s.add(stage.makeSky([0.1, 0.15, 0.3], 5));
  const sun = new T.DirectionalLight("#fff4de", 2.4);
  sun.position.set(-4, 8, 9);
  s.add(sun);
  const root = new T.Group();
  s.add(root);
  const ball = new T.SphereGeometry(1, 20, 14), CU = [], cu = new T.InstancedMesh(ball, new T.MeshStandardMaterial({ roughness: 0.38, metalness: 0.1 }), 36), ag = new T.InstancedMesh(ball, new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.15 }), 24), el = new T.InstancedMesh(ball, new T.MeshBasicMaterial({ color: "#ffe14d", toneMapped: false }), 24);
  for (const m of [cu, ag, el]) {
    m.frustumCulled = false;
    root.add(m);
  }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) CU.push([-4.95 + i * 0.9 + (r % 2 ? 0.45 : 0), -2.6 - r * 0.78]);
  const N = 24, rnd = (i) => {
    const v = Math.sin(i * 91.7 + 3.3) * 4375.85;
    return v - Math.floor(v);
  }, col = new T.Color(), ion = new T.Color("#8fa9d8"), met = new T.Color("#eef3fb"), blue = new T.Color("#2f9bff"), orange = new T.Color("#d9793f");
  for (let i = 0; i < 36; i++) cu.setColorAt(i, orange);
  for (let i = 0; i < 24; i++) ag.setColorAt(i, ion);
  const LEAVE = [3, 8, 4, 7, 2, 9], seat = [[0, -1.8], [-4.05, -1.8], [4.05, -1.8], [0, -1], [-4.05, -1], [4.05, -1], [-0.7, -0.6], [0.7, -0.6], [0, -0.2], [-1.4, -0.2], [1.4, -0.2], [0, 0.6], [-4.05, -0.2], [4.05, -0.2], [-3.35, -0.6], [3.35, -0.6], [-2.1, 0.2], [2.1, 0.2], [-0.7, 1], [0.7, 1], [0, 1.4], [-1.4, 1.4], [1.4, 1.4], [0, 2.2]];
  const plus = [...Array(N)].map(() => {
    const m = new T.Sprite(new T.SpriteMaterial({ map: signs(), depthTest: false, depthWrite: false, transparent: true, toneMapped: false }));
    m.scale.setScalar(0.5);
    m.renderOrder = 9;
    root.add(m);
    return m;
  }), row = new T.Group();
  s.add(row);
  const names = ["Copper", "Silver ion", "Electron", "Silver", "Copper ion"].map((w) => {
    const l = label(0.62, 560, 62).say(w);
    s.add(l);
    l.base = l.scale.clone();
    l.visible = false;
    return l;
  }), ladder = ORDER.map((k, i) => {
    const m = new T.Mesh(ball, new T.MeshStandardMaterial({ color: METAL[k].wire, roughness: 0.3, metalness: 0.6 }));
    m.scale.setScalar(0.62);
    const l = label(0.6, 520, 64).say(METAL[k].big);
    l.base = l.scale.clone();
    row.add(m, l);
    return { m, l, i };
  }), ends = ["Gives electrons easily", "Keeps its electrons"].map((w) => {
    const l = label(0.66, 900, 58).say(w);
    l.base = l.scale.clone();
    row.add(l);
    return l;
  });
  const matrix = (I, i, x, y, z, r) => I.setMatrixAt(i, M4.compose(P.set(x, y, z), Q.identity(), S3.setScalar(r)));
  let mt = 0;
  const fade = (v, d) => ease(clamp(v / d, 0, 1));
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
      const v = V(), look = (m, i, w) => {
        m.getMatrixAt(i, M4);
        v.setFromMatrixPosition(M4).add(root.position);
        if (M4.elements[0] < 0.05) return;
        const q = px(v), d = Math.hypot(q[0] - x, q[1] - y);
        if (d < d0) {
          d0 = d;
          best = { name: w, x: q[0], y: q[1] };
        }
      };
      if (!root.visible) return null;
      for (let i = 0; i < 36; i++) look(cu, i, cu.gone?.[i] ? "Copper ion" : "Copper");
      for (let i = 0; i < N; i++) look(ag, i, ag.sits?.[i] ? "Silver" : "Silver ion");
      return best;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt;
      const tall = stage.vw / stage.vh < 0.85;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const Dz = 5.3 / Math.tan(Math.PI / 12) * Math.max(1, (tall ? 1.09 : 1.5) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0, Dz);
      cam.lookAt(0, 0, 0);
      root.position.y = tall ? 0.6 : 0.45;
      const [a1, a2, a3, a4, a5] = film2.at, last = mt >= a5;
      root.visible = !last;
      row.visible = last;
      const swim = fade(mt - a1, 1.4);
      cu.gone = [];
      ag.sits = [];
      const start = (j) => a2 + 0.6 + j * (j < 2 ? 1.7 : 0.55), go = (j) => clamp((mt - start(j)) / 1.8, 0, 1);
      for (let i = 0; i < 36; i++) {
        const j = LEAVE.indexOf(i);
        let [x, y] = CU[i];
        let r = 0.43;
        if (j >= 0) {
          const u = go(j);
          if (u > 0) {
            cu.gone[i] = true;
            const e = ease(u);
            x += Math.sin(j * 2.1) * 1.6 * e + Math.sin(t * 0.8 + j) * 0.12 * e;
            y += (4.1 + j % 3 * 0.75) * e + Math.sin(t * 1.1 + j) * 0.1 * e;
            r = mix(0.43, 0.33, e);
            cu.setColorAt(i, col.lerpColors(orange, blue, e));
          } else cu.setColorAt(i, orange);
        }
        matrix(cu, i, x, y, 0, r);
      }
      for (let i = 0; i < N; i++) {
        const j = i >> 1, late = i >= 12, s0 = late ? a4 + 0.4 + (i - 12) * 0.38 : start(j) + 0.9, u = clamp((mt - s0) / 1.7, 0, 1), e = ease(u), [sx, sy] = seat[i], hx = (rnd(i) - 0.5) * 10.4, hy = 1.1 + rnd(i + 0.4) * 2.1 + (late ? 0.4 : 0), wob = (1 - e) * 0.16, x = mix(hx, sx, e) + Math.sin(t * 0.9 + i) * wob, y = mix(hy, sy, e) + Math.cos(t * 1.1 + i * 2) * wob, r = 0.4 * swim;
        ag.sits[i] = u >= 0.85;
        matrix(ag, i, x, y, 0.1, Math.max(1e-3, r));
        ag.setColorAt(i, col.lerpColors(ion, met, clamp((u - 0.7) / 0.3, 0, 1)));
        plus[i].position.set(x, y, 0.6);
        plus[i].visible = swim > 0.6 && u < 0.8;
        const v = clamp((mt - (s0 - 0.75)) / 1.75, 0, 1), from = late ? [sx, sy - 0.8] : CU[LEAVE[j]];
        matrix(el, i, mix(from[0] + (i % 2 ? 0.28 : -0.28), x, ease(v)), mix(from[1] + 0.4, y, ease(v)) + Math.sin(v * Math.PI) * 0.5, 0.7, v > 0 && v < 1 ? 0.15 : 1e-3);
      }
      for (const m of [cu, ag, el]) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
      const big = tall ? 1.6 : 1.4;
      for (const { l } of ladder) l.scale.copy(l.base).multiplyScalar(tall ? 1.6 : 1.3);
      for (const l of ends) l.scale.copy(l.base).multiplyScalar(tall ? 1.7 : 1.35);
      const at = (l, x, y, on) => {
        l.visible = on;
        l.scale.copy(l.base).multiplyScalar(big);
        l.position.set(x, y + root.position.y, 1);
      };
      at(names[0], tall ? 0 : -6.7, tall ? -4.95 : -2.6, !last);
      at(names[1], tall ? 2.8 : 7, tall ? 4.5 : 2.4, mt > a1 + 1 && mt < a4 + 1);
      at(names[2], tall ? 3 : -6.7, tall ? -0.5 : -0.4, mt > a2 + 0.4 && mt < a2 + 3);
      at(names[3], tall ? 3.4 : 6.2, tall ? 1 : -1.4, mt > a3 && !last);
      at(names[4], tall ? -2.8 : -7, tall ? 4.5 : 2.4, mt > a2 + 2.6 && !last);
      if (last) {
        ladder.forEach(({ m, l, i }) => {
          const u = fade(mt - a5 - i * 0.35, 0.5), x = tall ? -1.6 : (i - 2) * 2.35, y = tall ? 2.6 - i * 1.25 : 0.6;
          m.scale.setScalar(0.62 * u + 1e-3);
          m.position.set(x, y, 0);
          l.visible = u > 0.5;
          l.position.set(tall ? x + 3 : x, tall ? y : y - 1.05, 0.5);
        });
        ends.forEach((l, i) => {
          l.visible = mt > a5 + 2;
          l.position.set(tall ? 0 : i ? 3.4 : -3.4, tall ? i ? -3.4 : 3.7 : 2, 0.5);
        });
      }
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}
var sign = null;
var signs = () => sign ||= print(96, 96, (c, w) => {
  c.clearRect(0, 0, w, w);
  c.strokeStyle = "#10203f";
  c.lineWidth = 15;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(w / 2, 22);
  c.lineTo(w / 2, w - 22);
  c.moveTo(22, w / 2);
  c.lineTo(w - 22, w / 2);
  c.stroke();
});

// app/labs/silver-lab.js
import { METAL as METAL2, ORDER as ORDER2, SALTS as SALTS2, PAIRS, pushes as pushes2, grown, water } from "./silver-chem.js";
import { sound } from "../core/sound.js";
var film = { create: createPushFilm, at: [3.5, 8, 14, 20, 27], end: 34, captions: [[0, "This is the wire from very near. It is made of copper atoms."], [3.5, "Silver swims in the water. You cannot see it. Every silver ion is missing one electron."], [8, "Copper gives two electrons away and swims off. That is what makes the water blue."], [14, "Every silver ion takes one electron. Now it is silver metal, and it stays on the wire."], [20, "New silver comes from outside and meets the tips first. So the tips grow fastest, and a tree appears."], [27, "Some metals give their electrons away easily, others hold on to them. The one that gives easily pushes the other one out of the water."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>A metal that gives its electrons away easily pushes a metal that holds on to them out of its salt, and the pushed-out metal grows as crystals.</p></div>
<div><h3>How the round works</h3><p>The class draws any shape in the empty tank, and a copper wire takes that shape. They guess, pour in silver nitrate, and silver grows on the drawing while the water turns blue. After that they choose a wire and a salt themselves. Every pair fills one square of the table on the wall. When the table is full, it shows stairs: the order of the metals.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Your own tree.</b> Draw a letter, a flower or a face. No two trees are the same. They are kept in the class chart.</li><li><b>Lights off.</b> When the crystals have grown, switch the light off and move the lamp over them.</li><li><b>Find the stairs early.</b> After a few squares, can the class say all the others before trying them?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Where did the silver come from? Where did the copper go?</li><li>Why does the blue copper sulfate lose its colour when zinc is in it?</li><li>Why does nothing grow on a silver wire?</li><li>Which metal would you never use for a pot that holds copper sulfate?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Silver nitrate stains skin and clothes and irritates, and copper sulfate can hurt the eyes: wear goggles and gloves, use weak solutions and collect the waste, do not pour it away. The Royal Society of Chemistry has the <a href="https://edu.rsc.org/experiments/purifying-by-recrystallisation/2020046.article">silver crystals on copper</a> and a <a href="https://edu.rsc.org/resources/displacement-reactions-between-metals-and-their-salts/720.article">class practical with four metals</a>.</p></div>
<div><h3>Where it fits</h3><p>Middle and high school: types of reactions, redox, and the activity series of metals (NGSS HS-PS1-2, AP Chemistry 4.7 and 4.9). In the Georgian exam programme it belongs to 2.1 (types of reactions) and 4.3 (the row of metals).</p></div>
<div><h3>What is real and what is simplified</h3><p>Which pairs react is real, and so is the amount: 10 grams of copper give 34 grams of silver. The crystals grow by the real cause: silver wanders in from outside, and the tips meet it first. Real trees take from minutes to an hour. Our crystals are drawn much larger than they are. In real life iron on zinc and zinc on magnesium grow slowly, as a dull dark layer, and magnesium also makes bubbles, which we leave out.</p></div>`;
var LEARNED = ["The metal in the wire gives electrons away and goes into the water.", "The metal from the water takes the electrons and becomes solid.", "Magnesium, zinc, iron, copper, silver: every metal pushes out the ones after it."];
var ASK = [
  { q: "Why did the water turn blue?", right: "Copper from the wire went into it", wrong: ["Silver is blue when it is wet", "The light of the sky fell in"], why: "Copper atoms gave electrons away and became copper ions. In water they are blue." },
  { q: "Where was the silver before it grew on the wire?", right: "In the clear water, as ions", wrong: ["Inside the copper wire", "In the air above the tank"], why: "Silver nitrate is full of silver ions. You cannot see them until they become metal." },
  { q: "What happens to an iron nail in blue copper sulfate?", right: "Copper grows on it", wrong: ["It turns into silver", "Nothing, iron is too hard"], why: "Iron stands before copper in the row, so it pushes the copper out." }
];
var IRON = { big: "Fe", small: "IRON", color: "#3f8f5a", tint: "#a9dcb2" };
var BOTTLE = { Zn: { big: "Zn", small: "ZINC", color: "#5b7390", tint: "#eef6fa" }, Fe: IRON, Cu: { big: "Cu", small: "COPPER", color: "#1f6fc4", tint: "#3fa0f0" }, Ag: { big: "Ag", small: "SILVER", color: "#5d6472", tint: "#f3f8fb" } };
var FULL = 3.86;
var silver_lab_default = {
  id: "silver",
  title: "Silver tree",
  blurb: "Draw with copper wire, and watch real silver grow on it.",
  topic: "Metals and electrons",
  thumb: "assets/silver.jpg",
  mood: true,
  lamp: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "draw", t: 0, wire: "Cu", salt: "Ag", bet: null, joy: 0, night: false, streak: 0, first: true, over: false, poured: 0, told: false, quiet: 0 };
    let data = store.get("silver", {}), res = null, cleared = null, times = 0, narrow = false, table = "", stroke = null;
    if (!data || typeof data !== "object" || Array.isArray(data)) data = {};
    data.cells = data.cells && typeof data.cells === "object" ? data.cells : {};
    data.art = Array.isArray(data.art) ? data.art.filter((a) => a && Array.isArray(a.l) && Array.isArray(a.c)).slice(-12) : [];
    const tank = makeTank(), board = makePairs(), party = createParty(group), Z = -0.5, look = V2(0, 3, 0), P3 = V2(), ray = new T2.Raycaster(), m2 = new T2.Vector2(), plane = new T2.Plane(new T2.Vector3(0, 0, 1), 0), { wire, grow } = tank;
    group.add(tank.g, board.g);
    wire.metal("Cu");
    const roof = new T2.Mesh(new T2.BoxGeometry(0.1, 0.1, 0.1), new T2.MeshBasicMaterial({ visible: false }));
    group.add(roof);
    const mouth = { x: 0, z: 0, top: 5, r: 2.6, ring: 1.1, bottom: () => tank.g.position.y + (BASE + Math.max(0.05, grow.level)) * tank.g.scale.y, label: "the tank" };
    const go = (p) => {
      S.phase = p;
      S.t = 0;
      lay();
      refresh();
    }, known = (m, s) => data.cells[m + s] !== void 0, count = () => Object.keys(data.cells).filter((k) => PAIRS.includes(k)).length, full = () => count() === PAIRS.length, save = () => store.set("silver", data), wall = () => board.show(data.cells, ["draw", "metal"].includes(S.phase) && !S.first ? "" : S.wire, S.phase === "metal" || S.phase === "salt" ? "" : S.salt, full() ? S.stairs ?? 4 : 0);
    const hands = createHands({ stage, elephant, group, rules: {
      depth: Z,
      reach: 3,
      say: (s) => ui.note(s, 4),
      refuse: () => "",
      loud: () => false,
      targets: (i) => i.kind === "pour" ? [mouth] : [],
      can: (i) => i.kind === "pour" ? S.phase === "pour" && i.key === "p" + S.salt : i.key[0] === "w" ? S.phase === "metal" : S.phase === "salt",
      flow(i, t, dt) {
        S.poured = Math.min(FULL, S.poured + dt * 1.75);
        grow.fill(S.poured);
        if (S.poured < FULL) return false;
        go("grow");
        return true;
      },
      onTap(i) {
        const k = i.key.slice(1);
        sound.pop(i.key[0] === "w" ? 620 : 420, 0.1, 1.4);
        if (i.key[0] === "w") {
          S.wire = k;
          wire.metal(k);
          go("salt");
        } else {
          S.salt = k;
          go("bet");
        }
        wall();
      },
      next: (more) => {
        const p = S.phase;
        if (p === "metal") {
          const m = ORDER2.find((m3) => SALTS2.some((s) => !known(m3, s))) || "Zn";
          return more ? { key: "w" + m, to: mouth } : null;
        }
        if (p === "salt") {
          const s = SALTS2.find((s2) => !known(S.wire, s2)) || "Ag";
          return more ? { key: "b" + s, to: mouth } : null;
        }
        return p === "pour" ? { key: "p" + S.salt, to: mouth } : null;
      }
    } }), items = hands.items;
    for (const k of ORDER2) hands.add("w" + k, makeSpool(k), { kind: "tap", name: METAL2[k].big });
    for (const k of SALTS2) {
      hands.add("b" + k, makeReagentBottle({ ...BOTTLE[k], turn: -0.18 }), { kind: "tap", name: METAL2[k].big + " salt" });
      hands.add("p" + k, makeReagentBottle({ ...BOTTLE[k], turn: -0.18 }), { kind: "pour", name: METAL2[k].big + " salt", tilt: 1.8, stream: { r: 0.1, color: METAL2[k].ion || "#e6f3f7", dense: 0.16 } });
    }
    const cv = stage.gl.domElement, at = (e) => {
      const r = cv.getBoundingClientRect();
      m2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
      ray.setFromCamera(m2, stage.camera);
      plane.constant = -tank.g.position.z;
      if (!ray.ray.intersectPlane(plane, P3)) return null;
      const k = tank.g.scale.x;
      return [(P3.x - tank.g.position.x) / k, (P3.y - tank.g.position.y) / k - BASE];
    };
    cv.addEventListener("pointerdown", (e) => {
      if (!hands.active || S.phase !== "draw" || stroke !== null || e.button) return;
      const p = at(e);
      if (!p || Math.abs(p[0]) > W / 2 + 0.2 || p[1] < -0.2 || p[1] > H + 0.3) return;
      if (S.idea) {
        wire.clear();
        S.idea = false;
      }
      if (!wire.down(clamp2(p[0], -W / 2 + 0.3, W / 2 - 0.3), clamp2(p[1], 0.3, H - 0.35))) {
        ui.note("The wire is used up. Press Ready, or clear it and draw again.", 4);
        return;
      }
      stroke = e.pointerId;
      sound.wake();
      refresh();
    });
    cv.addEventListener("pointermove", (e) => {
      const p = hands.active && (e.pointerId === stroke || S.night) && at(e);
      if (!p) return;
      if (S.night) {
        S.lx = p[0];
        S.ly = p[1];
        S.moved = 1;
      }
      if (e.pointerId === stroke && wire.drawing) {
        const d = wire.move(...p);
        if (d) {
          S.ink = (S.ink || 0) + d;
          if (S.ink > 0.5) {
            S.ink = 0;
            sound.pop(300 + p[1] * 130, 0.03, 1.5);
          }
        }
        if (wire.left <= 0) {
          wire.up();
          stroke = null;
          ui.note("That is all the wire. Press Ready!", 4);
          refresh();
        }
      }
    });
    const lift = (e) => {
      if (e.pointerId !== stroke) return;
      stroke = null;
      wire.up();
      refresh();
    };
    cv.addEventListener("pointerup", lift);
    cv.addEventListener("pointercancel", lift);
    const PENTA = [1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637];
    let ring = 0;
    function idea() {
      wire.idea();
      S.idea = true;
      sound.pop(520, 0.08, 1.3);
      refresh();
    }
    const wager = (k) => () => {
      S.bet = k;
      sound.pop(520, 0.08, 1.3);
      go("pour");
    };
    function verdict() {
      grow.stop();
      const y = pushes2(S.wire, S.salt), right = S.first ? S.bet === 0 : S.bet === (y ? 1 : 0), name = METAL2[S.wire].big, other = METAL2[S.salt].name, fresh = !known(S.wire, S.salt);
      data.cells[S.wire + S.salt] = y ? 1 : 0;
      if (fresh && right) data.right = (+data.right || 0) + 1;
      S.streak = right ? S.streak + 1 : 0;
      cleared = null;
      if (y) {
        data.art = [...data.art, { w: S.wire, s: S.salt, l: wire.lines.map((l) => l.filter((_, i) => i % 3 === 0 || i === l.length - 1).map((p) => p.map((v) => Math.round(v * 100) / 100))), c: grow.sketch() }].slice(-12);
        S.joy = 2.4;
        party.burst(tank.g.position.x, 5.2, 0.6, S.first ? 130 : 60, [METAL2[S.salt].grows.colour, "#ffffff", "#ffd34d", "#5fb8ff"]);
        [0, 4, 7, 12].forEach((d, i) => setTimeout(() => sound.note(784 * 2 ** (d / 12), 0.1, 1.2), i * 110));
      } else sound.pop(230, 0.1, 0.8);
      save();
      if (S.first) {
        S.first = false;
        res = { id: ++times, n: grow.n, kind: "tree", say: right ? "You guessed it! Silver grew, and the copper made the water blue." : "Surprise! Silver grew, and the copper made the water blue." };
        go("done");
      } else {
        go(full() && fresh ? "done" : "grown");
        if (S.phase === "done") {
          S.show = false;
          S.stairs = 0;
          res = { id: ++times, n: +data.right || 0, kind: "table", say: "The table is full, and it has stairs! That is the order of the metals." };
          lay(true);
        } else ui.note((right ? S.streak > 2 ? `Right, ${S.streak} in a row! ` : "Right! " : "Surprise! ") + (y ? `${name} pushes the ${other} out of the water.` : S.wire === S.salt ? "The same metal cannot push itself out." : `${name} cannot push the ${other} out.`), 9);
      }
      wall();
    }
    function again(p) {
      grow.clear();
      S.poured = 0;
      S.night = false;
      S.told = false;
      res = null;
      party.clear();
      ui.note("");
      go(p);
      wall();
    }
    function begin() {
      wire.clear();
      wire.metal("Cu");
      Object.assign(S, { wire: "Cu", salt: "Ag", bet: null, first: true, streak: 0, idea: false });
      again("draw");
    }
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: [...ORDER2.map((k) => "w" + k), ...SALTS2.map((k) => "b" + k), ...SALTS2.map((k) => "p" + k)],
      extraKeys: [],
      keyName: (i) => i.kind === "pour" ? "Pour it into the tank" : i.name,
      layout(n) {
        narrow = n;
        const k = n ? 1.08 : 1.12;
        tank.g.scale.setScalar(k);
        tank.g.position.set(n ? 0 : -1.9, n ? 0.3 : 0, n ? -1.4 : Z);
        board.g.position.set(n ? 0 : 4.95, n ? 0.75 : 2, n ? -1.4 : -1.3);
        board.g.scale.setScalar(n ? 1.3 : 1.2);
        board.short(n);
        board.legs(n ? 0.6 : 1.7);
        mouth.x = tank.g.position.x;
        mouth.z = tank.g.position.z;
        mouth.top = tank.g.position.y + (BASE + H + 0.7) * k;
        roof.position.set(mouth.x, n ? 7.5 : 7.4, -0.6);
        elephant.group.scale.setScalar(n ? 0.42 : 0.62);
        elephant.place(...n ? [-2.75, 4.3, 0.4] : [-6.95, 0.6, 0.45]);
        elephant.brush.visible = false;
        const L = {}, five = (i, c) => n ? [(i - (c - 1) / 2) * (c === 5 ? 1.18 : 1.3) + (c === 5 ? 0.95 : 1.05), 4.4] : [5 + (i - (c - 1) / 2) * (c === 5 ? 1.12 : 1.36), 0.9];
        ORDER2.forEach((m, i) => {
          L["w" + m] = five(i, 5);
        });
        SALTS2.forEach((s, i) => {
          L["b" + s] = five(i, 4);
          L["p" + s] = n ? [2.3, 4.2] : [3.6, 1.2];
        });
        hands.layout(L);
        for (const i of Object.values(items)) i.model.scale.setScalar(i.key[0] === "w" ? n ? 1.1 : 1.05 : n ? 0.85 : 0.84);
        lay(true);
        wall();
      },
      leave() {
        elephant.brush.visible = true;
        elephant.group.scale.setScalar(1);
        stage.dim = 0;
        stage.lampPower = 0;
        stroke = null;
        S.night = false;
        S.over = true;
      },
      frame: (n) => ({ tall: n ? 8 : 7.2, wide: n ? 6.9 : 15.4, lift: n ? 3.4 : 3, z: n ? 0 : -0.4, ph: n ? 0.16 : 0.15 }),
      tick(dt, t) {
        if (S.over) {
          S.over = false;
          begin();
        }
        const f = Math.min(dt, 0.05), p = S.phase;
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        tank.here.visible = p === "draw" && !wire.lines.length;
        const y = pushes2(S.wire, S.salt);
        if (p === "pour" && S.poured > 0 && !S.told) {
          S.told = true;
          tank.colour(water(S.wire, S.salt, 0));
          grow.begin(y ? METAL2[S.salt].grows : null, 1 + Math.floor(Math.random() * 2e9), stage.quality > 2 ? 2700 : 4300);
        }
        if (p === "pour" || p === "grow" || p === "grown" || p === "done") {
          const made = grow.step(f, S.first ? 1 : 1.7);
          if (made && (ring -= f) <= 0) {
            ring = 0.1 + Math.random() * 0.12;
            sound.note(PENTA[Math.random() * 8 | 0] * (y && S.salt !== "Ag" ? 0.5 : 1), 0.018, 0.7);
          }
          if (y && S.poured > 0) {
            const u = clamp2(grow.used * 1.05, 0, 1);
            S.u = Math.max(S.u || 0, u);
            tank.colour(water(S.wire, S.salt, S.u));
            wire.eat(S.u * 0.8);
          }
        }
        if (p === "draw" || p === "metal" || p === "salt" || p === "bet") S.u = 0;
        tank.tick(f);
        if (p === "grow" && (y ? S.t > (S.first ? 13 : 7.5) || !grow.busy && S.t > 3 : S.t > 2.6)) verdict();
        if (p === "done" && res?.kind === "table" && S.stairs < 4 && S.t > 0.8 + S.stairs * 0.55) {
          S.stairs++;
          wall();
          sound.note(523 * 2 ** ([0, 4, 7, 12][S.stairs - 1] / 12), 0.14, 1.4);
          if (S.stairs === 4) {
            S.joy = 4;
            party.burst(board.g.position.x, narrow ? 5.5 : 6.5, 0.6, 140, ["#ffe14d", "#ffffff", "#5fb8ff"]);
          }
        }
        stage.dim = S.night ? 0.96 : 0;
        grow.U.night.value += ((S.night ? 1 : 0) - grow.U.night.value) * damp2(5, f);
        const k = tank.g.scale.x;
        S.moved = Math.max(0, (S.moved || 0) - f * 0.4);
        if (S.night) {
          if (!S.moved) {
            S.lx = mix2(S.lx ?? 0, Math.sin(t * 0.7) * 2, damp2(2, f));
            S.ly = mix2(S.ly ?? 2, 2 + Math.sin(t * 1.1) * 1.2, damp2(2, f));
          }
          const X = tank.g.position.x + clamp2(S.lx, -3, 3) * k, Y = tank.g.position.y + (BASE + clamp2(S.ly, 0, 4.4)) * k;
          grow.U.lampp.value.set(X, Y, 1.4);
          stage.lamp.color.set("#fff1d6");
          stage.lampAt(X, Y, tank.g.position.z + 1.5);
        }
        stage.lampPower = grow.U.night.value * 0.09;
        const Hh = hands.held || hands.busy;
        if (Hh) look.copy(Hh.pos).setY(Hh.pos.y + 1.4);
        else if (p === "metal" || p === "salt") look.set(narrow ? 0 : 5, 1.5, 1.5);
        else if (p === "bet") look.copy(stage.camera.position);
        else look.set(tank.g.position.x + (S.lx || 0) * 0.4, 2.6, 0.4);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : p === "grow" && y ? 0.55 : S.night ? 0.5 : 0, look, quiet: p === "grow" || p === "draw" || p === "bet" || p === "grown" };
      },
      hint() {
        const p = S.phase;
        if (p === "done") return S.night ? "Move the lamp over the crystals." : res.say;
        if (p === "grown") return S.night ? "Move the lamp over the crystals." : full() ? "The table is full. Try any pair again!" : "Which pair is next?";
        return { draw: wire.lines.length ? S.idea ? "Take this one, or draw your own with your finger." : "Nice! Draw more, or press Ready." : "Draw a shape in the tank with your finger. The copper wire will follow.", bet: S.first ? "The clear liquid holds silver. What will happen to the copper?" : `${METAL2[S.wire].big} wire in ${METAL2[S.salt].salt}. Will something grow?`, pour: "Pour it in and watch closely!", grow: pushes2(S.wire, S.salt) ? S.first ? "Silver is growing out of clear water!" : "Something is growing!" : "Wait… is something happening?", metal: "Choose a wire.", salt: "Now choose the metal in the water." }[p];
      },
      buttons() {
        const p = S.phase, b = (label2, go2, main) => ({ label: label2, go: go2, main }), light = { hide: narrow && !tank.g.visible, label: "Lights off", on: S.night, go: () => {
          S.night = !S.night;
          S.moved = 0;
          sound.pop(S.night ? 200 : 520, 0.1, 1);
          refresh();
        } };
        if (p === "draw") return [b("Give me an idea", idea), ...wire.lines.length ? [b("Clear it", () => {
          wire.clear();
          S.idea = false;
          sound.pop(240, 0.08, 0.9);
          refresh();
        }), b("Ready", () => {
          sound.pop(640, 0.1, 1.3);
          if (S.first) go("bet");
          else again("metal");
        }, true)] : []];
        if (p === "bet") return S.first ? [b("Something grows on it", wager(0)), b("It disappears", wager(1)), b("Nothing happens", wager(2))] : [b("Yes, it grows", wager(1)), b("No, nothing", wager(0))];
        if (p === "grown") return [b("New drawing", () => {
          wire.clear();
          S.idea = false;
          again("draw");
        }), ...grow.n ? [light] : [], b("Next pair", () => again("metal"), true)];
        if (p === "done") return [b("New drawing", () => {
          wire.clear();
          S.idea = false;
          again("draw");
        }), ...light.hide ? [] : [light], b("Next pair", () => again("metal")), b("Show the result", () => {
          if (res.kind === "table" && !S.show) {
            S.show = true;
            refresh();
          } else ui.ending.reopen();
        }, true)];
        return [];
      },
      step() {
        const p = S.phase;
        if (p === "done" || p === "grown") return null;
        return S.first ? [{ draw: 1, bet: 2, pour: 3, grow: 4 }[p], 4] : p === "draw" ? null : [{ metal: 1, salt: 2, bet: 3, pour: 4, grow: 4 }[p], 4];
      },
      restart: () => ["bet", "metal", "salt", "pour"].includes(S.phase) && !hands.busy && !hands.held ? begin : null,
      done: () => S.phase === "draw" ? wire.lines.length ? "Press Ready when you like your shape." : "Draw with your finger, or press Give me an idea." : S.phase === "bet" ? "What do you think? Press one of the answers." : S.phase === "grown" ? "Press Next pair." : "Nothing to do yet. Just watch.",
      finish() {
        if (S.phase !== "done" || !res || S.night || res.kind === "table" && !S.show) return S.phase === "done" && res && (res.kind !== "table" || S.show) ? lab.card : null;
        const bar = (name, v, text, fill, main) => ({ name, v, text, fill, main }), next = [{ title: "Which metal pushes which?", blurb: "Five wires, four salts, one secret order", thumb: "assets/silver-pairs.jpg", go: () => again("metal") }, { title: "Why does it look like a tree?", blurb: "Go to the wire and count the electrons", thumb: "assets/silver-film.jpg", go: () => ui.film() }, { title: "Hot ice", blurb: "Crystals that grow in a second, and get warm", thumb: "assets/ice.jpg", go: () => {
          location.hash = "ice";
        } }];
        return lab.card = res.kind === "table" ? { id: res.id, n: Math.min(res.n, 20), unit: "", label: "right guesses while filling the table", say: res.say, bars: [bar("Pairs that grow", 10, "10", "#5fb8ff", true), bar("Pairs where nothing happens", 10, "10", "#8b939c")], ask: ASK[2], learned: LEARNED, next: [{ title: "Draw a new tree", blurb: "A name, a flower, a face. What will grow?", thumb: "assets/silver.jpg", go: () => {
          wire.clear();
          again("draw");
        } }, ...next.slice(1)] } : { id: res.id, n: res.n, unit: "", label: "silver crystals grew on your drawing", say: res.say, bars: [bar("Copper that left the wire", 10, "10 g", "#d9793f"), bar("Silver that grew", Math.round(grown("Cu", "Ag")), Math.round(grown("Cu", "Ag")) + " g", "#e6ebf2", true)], ask: ASK[(res.id - 1) % 2], learned: LEARNED, next };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(tank.g.position.x, 5, 1, 50);
      },
      stats: () => [[S.phase === "draw" ? `${Math.round(wire.left * 10)} cm` : String(grow.n), S.phase === "draw" ? "wire left" : "crystals"], [`${count()} / 20`, "pairs tried"], [String(S.streak), "right in a row"]],
      chart: {
        empty: "Every tree of the class is kept here.",
        count: () => data.art.length + count(),
        canUndo: () => !!cleared,
        clear() {
          if (cleared) {
            data = cleared;
            cleared = null;
          } else {
            cleared = data;
            data = { cells: {}, art: [] };
          }
          save();
          wall();
        },
        html: () => [...data.art].reverse().map((a) => {
          const w = METAL2[a.w] || METAL2.Cu, s = METAL2[a.s] || METAL2.Ag, X = (v) => ((+v + W / 2) * 50).toFixed(0), Y = (v) => ((H - +v) * 50).toFixed(0), col = s.grows?.colour || "#fff";
          return `<li><div class="t"><span>${w.big} and ${s.salt}</span></div><svg viewBox="0 0 280 205" style="background:#121a2d;border-radius:18px;margin-top:6px" aria-hidden="true">${a.l.slice(0, 12).map((l) => `<polyline points="${l.map((p) => X(p[0]) + "," + Y(p[1])).join(" ")}" fill="none" stroke="${w.wire}" stroke-width="3.500"/>`).join("")}<path d="${a.c.slice(0, 300).map((c) => {
            const [x, y, dx, dy] = c.map(Number), L = 0.13;
            return `M${((x + W / 2 - dx * L) * 50).toFixed(1)} ${((H - y + dy * L) * 50).toFixed(1)}l${(dx * L * 100).toFixed(1)} ${(-dy * L * 100).toFixed(1)}`;
          }).join("")}" stroke="${col === "#565b66" ? "#9aa3b2" : col}" stroke-width="2.200" stroke-linecap="round"/></svg></li>`;
        }).join("")
      },
      debug: { S, begin, go, again, tank, board, data: () => data, idea, verdict, wall }
    };
    function lay(now) {
      const p = S.phase, tab = p === "metal" || p === "salt" || p === "done" && res?.kind === "table";
      tank.g.visible = !narrow || !tab;
      board.g.visible = !narrow || tab;
      const k = p === "metal" ? ORDER2.map((m) => "w" + m) : p === "salt" ? SALTS2.map((s) => "b" + s) : p === "pour" ? ["p" + S.salt] : [], id = k.join();
      if (id === table && !now) return;
      table = id;
      hands.only(k, now);
      refresh();
    }
    return lab;
  }
};
export {
  silver_lab_default as default
};
