// app/labs/coaster-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, calm as calm2, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";
import { label as label2 } from "../core/rice.js";

// app/core/coaster.js
import * as T from "three";
import { V, clamp, mix, ease, damp, calm } from "../core/util.js";
import { mesh, paint, box, turned, print } from "../core/kit.js";
import { label } from "../core/rice.js";
import { BALL, path, ride } from "./coaster-physics.js";
var HEIGHT = "#3d8bff";
var MOTION = "#ff8a2b";
var WARM = "#aeb4bd";
var speedColour = (v, out = new T.Color()) => {
  const k = clamp(v / 21, 0, 1);
  return out.setHSL(0.6 * (1 - k ** 1.25), 0.95, 0.5 - 0.04 * k);
};
function makeTrack() {
  const g = new T.Group(), SEG = 300, POST = 26, HOOP = 64, SIDE = 4, W = 0.3, HI = -BALL + 0.1, LO = -BALL - 0.2, TOPR = BALL + 0.07, plainC = new T.Color("#3a4a78");
  const bg = new T.BufferGeometry(), F = [[-W, LO, W, LO, 0, -1, 0], [-W, HI, -W, LO, 0, 0, -1], [W, LO, W, HI, 0, 0, 1], [W, HI, -W, HI, 0, 1, 0]], bn = (SEG + 1) * 8, bp = new Float32Array(bn * 3), bN = new Float32Array(bn * 3), bc = new Float32Array(bn * 3), bi = [];
  for (let i = 0; i < SEG; i++) for (let f = 0; f < 4; f++) {
    const a2 = i * 8 + f * 2;
    bi.push(a2, a2 + 8, a2 + 1, a2 + 1, a2 + 8, a2 + 9);
  }
  bg.setIndex(bi);
  bg.setAttribute("position", new T.BufferAttribute(bp, 3));
  bg.setAttribute("normal", new T.BufferAttribute(bN, 3));
  bg.setAttribute("color", new T.BufferAttribute(bc, 3));
  const bm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38 });
  bm.onBeforeCompile = (s2) => {
    s2.fragmentShader = s2.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance+=vColor*.42*smoothstep(.3,.6,max(vColor.r,max(vColor.g,vColor.b)));\n#endif\n");
  };
  const band = mesh(bg, bm, 0, 0, 0, g);
  band.frustumCulled = false;
  const geo = new T.BufferGeometry(), n = 3 * (SEG + 1) * SIDE, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ix = [];
  for (let r = 0; r < 3; r++) for (let i = 0; i < SEG; i++) for (let k = 0; k < SIDE; k++) {
    const a2 = (r * (SEG + 1) + i) * SIDE + k, b = (r * (SEG + 1) + i) * SIDE + (k + 1) % SIDE;
    ix.push(a2, a2 + SIDE, b, b, a2 + SIDE, b + SIDE);
  }
  geo.setIndex(ix);
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new T.BufferAttribute(nor, 3));
  const rails = mesh(geo, paint("#ffffff", { roughness: 0.3 }), 0, 0, 0, g);
  rails.frustumCulled = false;
  rails.castShadow = false;
  const posts = new T.InstancedMesh(new T.CylinderGeometry(0.075, 0.085, 1, 10), paint("#ffffff", { roughness: 0.45 }), POST), feet = new T.InstancedMesh(new T.CylinderGeometry(0.19, 0.22, 0.1, 16), paint("#2f3b52", { roughness: 0.5 }), POST), hoops = new T.InstancedMesh(new T.TorusGeometry(W, 0.022, 4, 9, Math.PI).rotateY(Math.PI / 2), paint("#ffffff", { roughness: 0.35 }), HOOP);
  for (const m of [posts, feet, hoops]) {
    m.frustumCulled = false;
    m.castShadow = m !== hoops;
    m.receiveShadow = true;
    g.add(m);
  }
  for (let i = 0; i < POST; i++) posts.setColorAt(i, new T.Color(["#e2543f", "#ffc23a", "#2fb3a6"][i % 3]));
  const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = V(), s = V(1, 1, 1), a = {}, one = V(1, 1, 1), c = new T.Color();
  let way = null;
  const tint = (i, k) => {
    for (let v = 0; v < 8; v++) {
      const j = (i * 8 + v) * 3;
      bc[j] = k.r;
      bc[j + 1] = k.g;
      bc[j + 2] = k.b;
    }
  };
  const K = {
    g,
    band,
    get way() {
      return way;
    },
    shape(w) {
      way = w;
      const held = (d) => !a.loop && a.bend < -0.12 && d > w.begin + 0.55 && d < w.long - 0.7;
      for (let i = 0; i <= SEG; i++) {
        const d = i / SEG * w.long;
        w.at(d, a);
        const nx = -a.ty, ny = a.tx, on = held(d);
        for (let f = 0; f < 4; f++) {
          const [z0, y0, z1, y1, , fy, fz] = F[f];
          for (let v = 0; v < 2; v++) {
            const j = (i * 8 + f * 2 + v) * 3, y = v ? y1 : y0;
            bp[j] = a.x + nx * y;
            bp[j + 1] = a.y + ny * y;
            bp[j + 2] = a.z + (v ? z1 : z0);
            bN[j] = nx * fy;
            bN[j + 1] = ny * fy;
            bN[j + 2] = fz;
          }
        }
        for (let r = 0; r < 3; r++) for (let k2 = 0; k2 < SIDE; k2++) {
          const t = k2 / SIDE * 6.283, u = Math.cos(t), v = Math.sin(t), j = ((r * (SEG + 1) + i) * SIDE + k2) * 3, f = r < 2 ? 0.042 : on ? 0.032 : 0, h2 = r < 2 ? HI : on ? TOPR : HI;
          pos[j] = a.x + nx * (h2 + u * f);
          pos[j + 1] = a.y + ny * (h2 + u * f);
          pos[j + 2] = a.z + (r > 1 ? on ? 0 : -W : r ? W : -W) + v * f;
          nor[j] = nx * u;
          nor[j + 1] = ny * u;
          nor[j + 2] = v;
        }
      }
      bg.attributes.position.needsUpdate = bg.attributes.normal.needsUpdate = geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
      let h = 0;
      for (let d = 0.2; d < w.long && h < HOOP; d += 0.34) {
        w.at(d, a);
        if (held(d)) hoops.setMatrixAt(h++, M.compose(p.set(a.x - a.ty * HI, a.y + a.tx * HI, a.z), q.setFromEuler(e.set(0, 0, Math.atan2(a.ty, a.tx))), s.set(1, (TOPR - HI) / W, 1)));
      }
      hoops.count = h;
      hoops.instanceMatrix.needsUpdate = true;
      let k = 0;
      const last = { x: -99 }, foot = w.R > 0.05 ? w.P.find((z) => z[3])[0] : 99;
      for (let i = 0; i < 400 && k < POST - 2; i++) {
        w.at(i / 399 * w.long, a);
        if (a.loop || a.x - last.x < 0.8 || Math.abs(a.ty) > 0.72 || Math.abs(a.x - foot) < 0.3) continue;
        last.x = a.x;
        const top = a.y + LO + 0.1;
        if (top < 0.14) continue;
        posts.setMatrixAt(k, M.compose(p.set(a.x, top / 2, a.z), q.identity(), s.set(1, top, 1)));
        feet.setMatrixAt(k++, M.compose(p.set(a.x, 0.05, a.z), q.identity(), one));
      }
      if (w.R > 0.3) for (const sg of [-1, 1]) {
        const y = w.low + w.R, x = foot + sg * (w.R + BALL + 0.16);
        posts.setMatrixAt(k, M.compose(p.set(x, y / 2, -0.55), q.identity(), s.set(1, y, 1)));
        feet.setMatrixAt(k++, M.compose(p.set(x, 0.05, -0.55), q.identity(), one));
      }
      posts.count = feet.count = k;
      posts.instanceMatrix.needsUpdate = feet.instanceMatrix.needsUpdate = true;
    },
    paint(d0, d1, v) {
      const L = way.long / SEG, lo = Math.max(0, Math.floor(Math.min(d0, d1) / L)), hi = Math.min(SEG, Math.ceil(Math.max(d0, d1) / L));
      speedColour(v, c);
      for (let i = lo; i <= hi; i++) tint(i, c);
      bg.attributes.color.needsUpdate = true;
    },
    wipe() {
      for (let i = 0; i <= SEG; i++) tint(i, plainC);
      bg.attributes.color.needsUpdate = true;
    }
  };
  K.wipe();
  return K;
}
function makeMarble() {
  const g = new T.Group(), m = mesh(new T.SphereGeometry(BALL, 28, 20), new T.MeshPhysicalMaterial({ roughness: 0.06, clearcoat: 1, envMapIntensity: 1.5, map: print(256, 128, (c, w, h) => {
    c.fillStyle = "#e0195e";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) {
      c.strokeStyle = ["#ffffff", "#ffb3cf", "#8f0b45"][i % 3];
      c.lineWidth = 7 + i % 3 * 4;
      c.beginPath();
      for (let x = -8; x <= w + 8; x += 8) {
        const y = h / 2 + Math.sin(x / w * 6.283 + i * 0.9) * h * 0.3 + (i - 2) * 15;
        x < 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
  }) }), 0, 0, 0, g);
  const glassM = m.material, steelM = new T.MeshStandardMaterial({ color: "#c9d1da", metalness: 1, roughness: 0.16, envMapIntensity: 1.6 }), stripe = mesh(new T.TorusGeometry(BALL * 0.985, 0.018, 6, 32), paint("#2f3b52"), 0, 0, 0, m);
  stripe.visible = false;
  g.userData = { ball: m, mouth: BALL * 2 + 0.1, hit: [0.55, 0.9], steel(on) {
    m.material = on ? steelM : glassM;
    stripe.visible = on;
    stripe.rotation.y = 1.1;
  } };
  return g;
}
function makeBell() {
  const g = new T.Group(), gold = paint("#f0b429", { metalness: 0.75, roughness: 0.25 }), arm = new T.Group();
  mesh(new T.CylinderGeometry(0.07, 0.08, 2.5, 12), paint("#2f3b52"), 0, 1.25, 0, g);
  mesh(box(0.9, 0.1, 0.1, 0.03), paint("#2f3b52"), -0.35, 2.5, 0, g);
  mesh(new T.CylinderGeometry(0.3, 0.34, 0.1, 20), paint("#2f3b52"), 0, 0.05, 0, g);
  arm.position.set(-0.62, 2.46, 0);
  g.add(arm);
  mesh(turned([[0, 0], [0.12, 0, 0.04], [0.26, -0.22, 0.1], [0.34, -0.58, 0.08], [0.44, -0.72, 0.03], [0.4, -0.74], [0.28, -0.56, 0.06], [0, -0.16]], 32), gold, 0, 0, 0, arm);
  mesh(new T.SphereGeometry(0.1, 12, 8), gold, 0, -0.74, 0, arm);
  let swing = 0, tt = 9;
  g.userData = { ring() {
    tt = 0;
  }, tick(dt) {
    tt += dt;
    swing = calm ? 0 : Math.exp(-tt * 1.5) * Math.sin(tt * 13) * 0.7;
    arm.rotation.z = swing;
  } };
  return g;
}
function makeHandle(colour = "#0b63d8") {
  const g = new T.Group(), m = new T.Mesh(new T.CircleGeometry(0.44, 36), new T.MeshBasicMaterial({ toneMapped: false, map: print(160, 160, (c, w) => {
    c.fillStyle = colour;
    c.fillRect(0, 0, w, w);
    c.strokeStyle = "#fff";
    c.lineWidth = 9;
    c.beginPath();
    c.arc(w / 2, w / 2, w / 2 - 6, 0, 7);
    c.stroke();
    c.fillStyle = "#fff";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(w / 2, w / 2 + s * 56);
      c.lineTo(w / 2 - 28, w / 2 + s * 22);
      c.lineTo(w / 2 + 28, w / 2 + s * 22);
      c.fill();
    }
    c.fillRect(w / 2 - 9, w / 2 - 24, 18, 48);
  }) }));
  m.position.z = 0.05;
  g.add(m);
  mesh(new T.CylinderGeometry(0.46, 0.46, 0.09, 32).rotateX(Math.PI / 2), paint(colour, { roughness: 0.3 }), 0, 0, 0, g);
  g.userData = { mouth: 0.5, hit: [0.7, 1.2] };
  return g;
}
function makeTube(tall = 4.4, flat = false) {
  const g = new T.Group(), W = flat ? 0.86 : 1.7, dark = paint("#2f3b52", { roughness: 0.5 });
  if (flat) for (const y of [0.7, tall - 0.3]) {
    const c = mesh(new T.CylinderGeometry(0.018, 0.018, 3, 6), dark, -W / 2 - 1.5, y, 0, g);
    c.rotation.z = Math.PI / 2;
    c.userData.fit = false;
  }
  else mesh(box(W + 0.5, 0.2, 1.1, 0.05), dark, 0, 0.1, 0, g);
  for (const x of [-1, 1]) mesh(box(0.09, tall + 0.24, 0.5, 0.02), paint("#ffffff", { roughness: 0.3 }), x * (W / 2 + 0.07), 0.2 + tall / 2 + 0.06, 0, g);
  mesh(box(W + 0.34, 0.12, 0.56, 0.03), dark, 0, tall + 0.36, 0, g);
  if (flat) mesh(box(W + 0.34, 0.12, 0.56, 0.03), dark, 0, 0.12, 0, g);
  mesh(box(W + 0.1, tall + 0.1, 0.04, 0.01), paint("#1a2130", { roughness: 0.8 }), 0, 0.22 + tall / 2, -0.22, g);
  const bars = [[WARM, "Warmth"], [MOTION, "Motion"], [HEIGHT, "Height"]].map(([c, w]) => {
    const m = mesh(new T.BoxGeometry(W, 1, 0.38), new T.MeshStandardMaterial({ color: c, roughness: 0.3, emissive: c, emissiveIntensity: 0.3 }), 0, 0, 0, g), l = label(0.66, 420, 74).say(w);
    m.castShadow = false;
    l.position.set(0, 0, 0.3);
    g.add(l);
    return { m, l, v: 0 };
  }), title = label(0.8, 420, 62).say("Energy"), need = flat ? 1.5 : 0.5;
  title.position.set(0, tall + 0.9, 0.2);
  if (!flat) g.add(title);
  else g.rotation.z = -Math.PI / 2;
  return { g, bars, set(high, move, heat, dt = 1) {
    const all = Math.max(1e-3, high + move + heat);
    let y = 0.22;
    [heat, move, high].forEach((v, i) => {
      const b = bars[i];
      b.v += (v / all - b.v) * (dt >= 1 ? 1 : damp(22, dt));
      const h = Math.max(1e-3, b.v * tall);
      b.m.scale.y = h;
      b.m.position.y = y + h / 2;
      b.m.visible = h > 0.01;
      b.l.visible = h > need;
      b.l.position.y = y + h / 2;
      y += h;
    });
  } };
}
function makeLine() {
  const t = print(256, 16, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#ffe14d";
    c.fillRect(0, 0, w * 0.62, h);
  });
  t.wrapS = T.RepeatWrapping;
  const m = new T.Mesh(new T.PlaneGeometry(1, 0.055), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }));
  m.userData.fit = false;
  m.renderOrder = 5;
  return { m, set(x0, x1, y, z) {
    m.position.set((x0 + x1) / 2, y, z);
    m.scale.x = x1 - x0;
    t.repeat.x = (x1 - x0) / 0.42;
  } };
}
function createEnergyFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 1;
  s.add(stage.makeSky([0.15, 0.19, 0.36], 5));
  const sun = new T.DirectionalLight("#ffe9c8", 2.6);
  sun.position.set(-5, 8, 9);
  s.add(sun);
  const track = makeTrack(), marble = makeMarble(), root = new T.Group();
  root.add(track.g, marble);
  s.add(root);
  const X = [-5.2, -3.4, -1.4, 1, 3.2, 4.4, 5.4], hills = path({ x: X, h0: 4.2, h1: 3.1, h2: 2.2, R: 0 }), loopy = path({ x: X, h0: 4.6, h1: 1.5, h2: 1.6, R: 1.15 });
  let shown = null, mt = 0, was = 0;
  const N = 10, cubes = new T.InstancedMesh(box(0.9, 0.9, 0.9, 0.12), new T.MeshStandardMaterial({ roughness: 0.35 }), N), M = new T.Matrix4(), q = new T.Quaternion(), p = V(), z = V(), c = new T.Color(), C = { h: new T.Color(HEIGHT), m: new T.Color(MOTION), w: new T.Color(WARM) };
  cubes.frustumCulled = false;
  s.add(cubes);
  for (let i = 0; i < N; i++) cubes.setColorAt(i, C.h);
  const arrow = (col) => {
    const g = new T.Group(), m = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.4 });
    const b = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1, 10), m), t = new T.Mesh(new T.ConeGeometry(0.2, 0.42, 16), m);
    b.position.y = 0.5;
    t.position.y = 1.16;
    g.add(b, t);
    root.add(g);
    return g;
  }, go = arrow("#ffd23d"), pull = arrow("#ff5a6e"), tags = ["Height", "Motion", "Warmth"].map((w, i) => {
    const l = label(0.7, 420, 74).say(w);
    s.add(l);
    l.word = w;
    return l;
  }), note = label(0.95, 768, 64);
  s.add(note);
  const line = makeLine();
  root.add(line.m);
  const tape = (w) => {
    const r = ride(w), L = [];
    while (L.length < 900) {
      L.push({ d: r.d, x: r.x, y: r.y, z: r.z, tx: r.tx, ty: r.ty, v: r.speed, a: r.high / r.E0, b: r.move / r.E0, h: r.heat / r.E0, spin: r.spin, loop: r.loop });
      if (r.state === "end") break;
      r.step(4e-3);
    }
    return L;
  }, T1 = tape(hills), T22 = tape(loopy), find = (L, f) => {
    const i = L.findIndex(f);
    return i < 0 ? L.length - 1 : i;
  }, V1 = find(T1, (k) => k.x > X[1]), H1 = find(T1, (k) => k.x > X[2]), E1 = T1.length - 1, TOP = T22.reduce((b, k, i) => k.loop && k.y > T22[b].y ? i : b, find(T22, (k) => k.loop)), E2 = T22.length - 1;
  const fade = (v, d) => clamp(v / d, 0, 1);
  const F = {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    end: film2.end,
    camera: cam,
    tip: "The blocks show what the energy is doing.",
    pick(x, y, px) {
      let best = null, d0 = 120;
      for (const l of tags) if (l.visible) {
        const a = px(l.position), d = Math.hypot(a[0] - x, a[1] - y);
        if (d < d0) {
          d0 = d;
          best = { name: l.word, x: a[0], y: a[1] };
        }
      }
      return best;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt * 0.9;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const tall = cam.aspect < 0.85, D = 4.4 / Math.tan(Math.PI / 12) * Math.max(1, (tall ? 1.62 : 1.55) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0.6, D);
      cam.lookAt(0, 0, 0);
      root.position.set(0, tall ? -1.6 : -3.4, 0);
      const [a1, a2, a3, a4, a5] = film2.at, second = mt >= a4, w = second ? loopy : hills, L = second ? T22 : T1;
      if (shown !== w) {
        shown = w;
        track.shape(w);
        track.wipe();
        was = 0;
      }
      const run = (from, to, a, d) => from + (to - from) * fade(mt - a, d), i = Math.round(mt < a1 ? 0 : mt < a2 ? run(0, V1, a1 + 0.6, 3.6) : mt < a3 ? run(V1, H1, a2 + 0.5, 3.4) : mt < a4 ? run(H1, E1, a3 + 0.3, 4) : mt < a5 ? run(0, TOP, a4 + 0.6, 5) : run(TOP, E2, a5 + 2.6, 4)), k = L[clamp(i, 0, L.length - 1)];
      marble.position.set(k.x, k.y, k.z);
      marble.userData.ball.rotation.z = -k.spin;
      if (i !== was) {
        if (i < was) {
          track.wipe();
          was = 0;
        }
        for (let j = was; j < i; j += 4) {
          const e = L[Math.min(i, j + 4)];
          track.paint(L[j].d, e.d, e.v);
        }
        was = i;
      }
      const nh = Math.round(k.a * N), nw = Math.min(N - nh, Math.round(k.h * N)), y0 = tall ? 3.9 : 2.75, x0 = -(N - 1) / 2 * 0.56;
      for (let j = 0; j < N; j++) {
        cubes.setMatrixAt(j, M.compose(p.set(x0 + j * 0.56, y0, 0), q.identity(), z.setScalar(0.54)));
        const want = j < nh ? C.h : j < N - nw ? C.m : C.w;
        cubes.getColorAt(j, c);
        c.lerp(want, dt ? damp(9, dt) : 1);
        cubes.setColorAt(j, c);
      }
      cubes.instanceMatrix.needsUpdate = cubes.instanceColor.needsUpdate = true;
      const place = (l, n, a, b) => {
        l.visible = b > a;
        if (l.visible) l.position.set(x0 + (a + b - 1) / 2 * 0.56, y0 - 0.72, 0.5);
      };
      place(tags[0], 0, 0, nh);
      place(tags[1], 1, nh, N - nw);
      place(tags[2], 2, N - nw, N);
      if (tags[1].visible) {
        const m = tags[1].position.x, d = 1.72;
        tags[0].position.x = Math.min(tags[0].position.x, m - d);
        tags[2].position.x = Math.max(tags[2].position.x, m + d);
      }
      const top = second && mt > a5 && mt < a5 + 2.6 || second && i === TOP;
      go.visible = pull.visible = top;
      if (top) {
        go.position.set(k.x, k.y, k.z + 0.3);
        go.rotation.z = Math.PI / 2;
        go.scale.setScalar(1.1);
        pull.position.set(k.x, k.y, k.z + 0.3);
        pull.rotation.z = Math.PI;
        pull.scale.setScalar(0.8);
      }
      line.m.visible = mt > a3 || second;
      line.set(X[0] - 0.6, X[6] + 0.4, w.h0, -0.7);
      note.visible = second && mt > a5 + 3;
      note.position.set(tall ? 2.3 : 3, root.position.y + w.h0 - 0.55, 0.8);
      if (note.visible) note.say("Start: 2.7 × loop radius");
    },
    draw() {
      stage.draw(s, cam);
    }
  };
  return F;
}

// app/labs/coaster-lab.js
import { path as path2, ride as ride2, test, up, cm, mps, BALL as BALL2, LOW } from "./coaster-physics.js";
import { sound } from "../core/sound.js";
var film = { create: createEnergyFilm, at: [5.5, 12, 18, 25, 33.5], end: 43, captions: [[0, "The marble waits at the top. All ten blocks are height energy. The higher the start, the more there is."], [5.5, "Downhill it gets lower and faster. Height energy turns into motion energy."], [12, "Uphill it goes the other way. The marble gets slower, and motion turns back into height."], [18, "The track rubs a little and gets a tiny bit warm. So the marble never gets quite as high as its start again."], [25, "In the loop the marble has to be fast at the very top."], [33.5, "Gravity pulls it down, but it also flies forward. If it is fast enough, it follows the loop. If it is too slow, it falls out."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>High up the marble has height energy (potential energy); rolling down turns it into motion energy (kinetic energy) and rolling up turns it back, and only a little is lost to rubbing.</p></div>
<div><h3>How the round works</h3><p>First the hill is exactly as high as the start. The class guesses and lets the marble go: it stops just below the top. Then they pull the hill down until the bell rings. Next comes a loop. A start a little higher than the loop is not enough, and the class finds out how high it has to be. At the end they can build a track of their own.</p></div>
<div><h3>Three things to try</h3><ul><li><b>The lowest start.</b> Which start is just high enough for the loop? Go down one step at a time.</li><li><b>A steel marble.</b> In “Build your own”, press Steel. It is three times heavier. Will it be faster?</li><li><b>Real speed.</b> The ride is shown in slow motion. Switch to real speed and count the time.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Where is the marble fastest, and where is it slowest?</li><li>Why is the first hill of every roller coaster the highest one?</li><li>Where does the energy go that is missing at the end? (Mostly into warmth, a little into sound.)</li><li>Why does the heavy marble not win? (It has more energy, but it also needs more to get moving.)</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Cut foam pipe insulation in half along its length, tape the pieces together and hold them with chairs and books. Pick up marbles from the floor at once, so that nobody slips, and keep them away from children under three. TeachEngineering has a full lesson: <a href="https://www.teachengineering.org/activities/view/duk_rollercoaster_music_act">Building Roller Coasters</a>.</p></div>
<div><h3>Where it fits</h3><p>Grades 6 to 8: when the motion energy of a thing changes, energy goes to it or away from it (NGSS MS-PS3-5), and energy is stored in the position of things (MS-PS3-2). From grade 4: the faster something moves, the more energy it has (4-PS3-1). Older classes can work out the height for the loop. Without rubbing it is <a href="https://www.physics.uci.edu/~demos/entries/1M40.20.html">2.7 times the radius of the loop</a>, here 27 cm.</p></div>
<div><h3>What is real and what is simplified</h3><p>The marble moves by the real forces: weight, rolling and rubbing. All heights are measured at the middle of the marble, from the lowest point of the track. The ball is 6.4 cm wide and weighs about 340 grams, in steel about 1 kilogram. A real marble would jump off some of the hills, so a thin rail above holds it there, as the lower wheels do on a real roller coaster. The loop has no such rail. The marble never slips here. On a real, very steep track it slips a little. Real tracks also shake, so you need to start higher than here.</p></div>`;
var LEARNED = ["High things have height energy. Rolling down turns it into motion energy.", "The marble never gets higher than its start, because a little energy turns into warmth.", "A loop needs a start much higher than the loop, because the marble must still be fast at the top."];
var ASK = [
  { q: "Where is the marble fastest?", right: "At the lowest point of the track", wrong: ["At the start", "At the top of the loop"], why: "There all of its height energy has turned into motion energy." },
  { q: "Why must the start be much higher than the loop?", right: "The marble must still be fast at the top", wrong: ["The loop makes the marble heavier", "A high start makes the track smoother"], why: "If it only just reached the top, it would stand still there for a moment, and fall." },
  { q: "A little energy is missing at the end. Where is it?", right: "It turned into warmth and sound", wrong: ["It is gone forever", "It is still in the start hill"], why: "Energy never disappears. The track and the marble got a tiny bit warmer, and you could hear it roll." }
];
var START = { hill: { h0: 35, h1: 35, h2: 14, R: 0 }, loop: { h0: 23, h1: 8, h2: 10, R: 1 }, free: { h0: 38, h1: 15, h2: 12, R: 1 } };
var RANGE = { h0: [22, 42], h1: [5, 40], loop: [12, 26] };
var SLOW = 0.4;
var coaster_lab_default = {
  id: "coaster",
  title: "Marble coaster",
  blurb: "Bend the track. Can the marble make it round the loop?",
  topic: "Energy",
  subject: "Physics",
  thumb: "assets/coaster.jpg",
  mood: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "guess", t: 0, joy: 0, h0: 35, h1: 35, h2: 14, R: 0, tries: 0, moved: false, ride: null, end: "", bet: null, sel: "h0", steel: false, real: false, over: false, wait: 0, rung: false };
    let runs = store.get("coaster", []), res = null, cleared = null, times = 0, narrow = false, table = "", X = [], shown = "", least = 30, morph = null, way = null, now = { x: 0, y: 0, z: 0 };
    if (!Array.isArray(runs)) runs = [];
    const track = makeTrack(), marble = makeMarble(), bell = makeBell(), tubeW = makeTube(4), tubeN = makeTube(6, true), line = makeLine(), party = createParty(group), look = V2(0, 3, 0), Z = -1.1, signs = { h0: label2(0.66, 420, 74), h1: label2(0.66, 420, 74), loop: label2(0.66, 420, 74) }, root = new T2.Group();
    root.position.z = Z;
    root.add(track.g, bell, tubeW.g, tubeN.g, line.m, ...Object.values(signs));
    group.add(root);
    let tube = tubeW;
    const roof = new T2.Mesh(new T2.BoxGeometry(0.1, 0.1, 0.1), new T2.MeshBasicMaterial({ visible: false }));
    group.add(roof);
    const grips = { h0: makeHandle("#0b63d8"), h1: makeHandle("#0b63d8"), loop: makeHandle("#0b63d8") }, G = ["h0", "h1", "loop"], NAME = { h0: "Start", h1: "Hill", loop: "Loop" };
    const riding = () => !!S.ride, free = () => S.phase === "free", canBend = (k) => !riding() && !morph && (S.phase === "hill" ? k === "h1" : S.phase === "loop" ? k === "h0" : free()), canGo = () => !riding() && !morph && ["go", "go2", "hill", "loop", "free"].includes(S.phase), size = (k) => k === "loop" ? Math.round(S.R * 20) : S[k], gripY = (k) => k === "loop" ? LOW + S.R - 0.1 : up(S[k]) - 1.05;
    const hands = createHands({ stage, elephant, group, rules: {
      depth: 1,
      say: (s) => ui.note(s, 4),
      refuse: () => "",
      loud: () => riding(),
      targets: () => [],
      can: (i) => i.key === "marble" ? canGo() : canBend(i.key),
      placeSlide(i) {
        const k = i.key;
        i.pos.set(k === "h0" ? X[0] - 0.1 : k === "h1" ? X[2] : X[3] + S.R + 0.62, gripY(k), Z + 0.62);
      },
      onSlide(i, y) {
        const k = i.key;
        S.sel = k;
        if (k === "loop") setTo(k, Math.round((y - LOW + 0.1) * 20));
        else setTo(k, cm(y + 1.05));
      },
      onTap() {
        go();
      },
      next: (more) => {
        if (S.phase === "hill" && !S.moved) return { key: "h1", down: true, go: () => nudge("h1", -2) };
        if (S.phase === "loop" && !S.moved) return { key: "h0", go: () => nudge("h0", 4) };
        return canGo() && (more || !free()) ? { key: "marble", to: { x: X[0], z: Z, top: up(S.h0) } } : null;
      }
    } }), items = hands.items;
    hands.add("marble", marble, { kind: "tap", name: "Let the marble go" });
    for (const k of G) {
      const i = hands.add(k, grips[k], { kind: "slide", name: { h0: "Pull the start up or down", h1: "Pull the hill up or down", loop: "Make the loop bigger or smaller" }[k] });
      i.onAuto = () => {
        S.sel = k;
        sound.pop(480, 0.06, 1.2);
        refresh();
      };
    }
    function setTo(k, v) {
      const [a, b] = RANGE[k];
      v = clamp2(v, a, b);
      if (v === size(k)) return;
      if (k === "loop") S.R = v / 20;
      else S[k] = v;
      S.moved = true;
      sound.pop(360 + v * 14, 0.045, 1.2);
      shape();
      refresh();
    }
    const nudge = (k, d) => {
      S.sel = k;
      const was = size(k);
      setTo(k, was + d);
      if (size(k) === was) ui.note(d > 0 ? "It cannot go any higher." : "It cannot go any lower.", 2.5);
    };
    function shape(force) {
      const id = [S.h0, S.h1, S.h2, S.R].join();
      if (id === shown && !force) return;
      shown = id;
      way = path2({ x: X, h0: up(S.h0), h1: up(S.h1), h2: up(S.h2), R: S.R });
      track.shape(way);
      track.wipe();
      const a = way.at(way.begin);
      Object.assign(now, { x: a.x, y: a.y, z: a.z });
      items.marble.home.set(a.x, a.y - BALL2, a.z + Z);
      marble.position.set(0, BALL2, 0);
      line.set(X[0] - 0.7, X[6] + 0.3, up(S.h0), -0.55);
      tubeW.set(1, 0, 0);
      tubeN.set(1, 0, 0);
      S.last = null;
    }
    function go() {
      if (!canGo()) return;
      ui.note("");
      track.wipe();
      S.ride = ride2(way);
      S.t = 0;
      S.end = "";
      S.rung = false;
      S.last = null;
      S.tries++;
      sound.pop(300, 0.12, 0.9);
      hands.cancel();
      lay();
      refresh();
    }
    const say = (w) => ui.note(w, 7), phase = (p) => {
      S.phase = p;
      S.t = 0;
      S.moved = false;
      S.end = "";
      S.tries = 0;
      ui.note("");
      S.sel = p === "hill" ? "h1" : "h0";
      lay();
      refresh();
    };
    function toLoop(keep) {
      if (!keep) S.h0 = 23;
      if (S.R > 0.9 && S.h1 === 8 && S.h2 === 10) {
        S.R = 1;
        shape();
        phase("loop");
        return;
      }
      bendTo({ ...START.loop, h0: S.h0 }, keep ? "loop" : "guess2");
    }
    function bendTo(o, next) {
      const from = { h0: S.h0, h1: S.h1, h2: S.h2, R: S.R };
      S.phase = "bend";
      S.t = 0;
      ui.note("");
      morph = { from, to: o, next, t: 0 };
      if (calm2) morph.t = 0.999;
      lay();
      refresh();
    }
    function begin() {
      Object.assign(S, { h0: 35, h1: 35, h2: 14, R: 0, bet: null, steel: false, real: false, ride: null });
      morph = null;
      marble.userData.steel(false);
      res = null;
      party.clear();
      shape(true);
      phase("guess");
    }
    function back() {
      S.ride = null;
      S.last = null;
      marble.userData.ball.rotation.z = 0;
      shape(true);
      lay();
      refresh();
    }
    function verdict() {
      const e = S.end, p = S.phase, peak = S.peak;
      back();
      if (e !== "bell") S.moved = false;
      if (p === "go") {
        phase("hill");
        say((S.bet === 1 ? "You guessed it! " : "Surprise! ") + `It got up to ${peak} cm and stopped just below the top.`);
        return;
      }
      if (p === "go2") {
        phase("loop");
        say((S.bet === 1 ? "You guessed it! " : "Surprise! ") + "It got to the loop, but at the top it was too slow and fell.");
        return;
      }
      if (p === "hill") {
        if (e === "bell") {
          S.phase = "over1";
          S.joy = 2;
          lay();
          refresh();
        } else say(`Only up to ${peak} cm. Pull the hill lower.`);
        return;
      }
      if (p === "loop") {
        if (e === "bell") finish();
        else say(e === "fell" ? "Too slow at the top of the loop. Start higher!" : "It did not even get to the top. Start higher!");
        return;
      }
      say(e === "bell" ? "It works! The bell rang." : e === "fell" ? "Too slow in the loop. Start higher or make the loop smaller." : `It only got up to ${peak} cm. Make the hill lower or the start higher.`);
      if (e === "bell") {
        S.joy = 2;
        party.burst(0, 5, 1, 70);
      }
    }
    function finish() {
      S.phase = "done";
      S.joy = 3;
      const n = S.h0, best = Math.min(...runs.map((r) => +r.n || 99), 99);
      res = { id: ++times, n, best: Math.min(best, n), say: n <= least ? "That is the lowest start that works!" : n <= least + 3 ? "Very close! A little lower may still work." : "All the way round! Would a lower start work too?" };
      runs = [...runs, { n, v: +mps(S.fast), t: S.took }].slice(-30);
      cleared = null;
      store.set("coaster", runs);
      party.burst(narrow ? 0 : 1, 5.5, 2, 150, ["#3d8bff", "#ffd23d", "#ff8a2b", "#ffffff", "#2fa39a"]);
      [0, 4, 7, 12].forEach((d, i) => setTimeout(() => sound.note(523 * 2 ** (d / 12), 0.12, 1.2), i * 120));
      lay();
      refresh();
    }
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["marble"],
      keyName: () => "Let the marble go",
      get extraKeys() {
        return G.filter((k) => items[k].want && canBend(k)).flatMap((k) => [[`${NAME[k]} higher`, () => nudge(k, k === "loop" ? 2 : 1)], [`${NAME[k]} lower`, () => nudge(k, k === "loop" ? -2 : -1)]].map(([l, f]) => k === "loop" ? [l.replace("higher", "bigger").replace("lower", "smaller"), f] : [l, f]));
      },
      layout(n) {
        narrow = n;
        X = n ? [-3.4, -2.35, -1.35, 0, 1.6, 2.5, 3.1] : [-5.9, -4.2, -2.5, -0.6, 1.5, 2.7, 3.5];
        tube = n ? tubeN : tubeW;
        tubeW.g.visible = !n;
        tubeN.g.visible = n;
        tubeW.g.position.set(8, 0, 0);
        tubeN.g.position.set(-3, 6.75, -0.2);
        bell.position.set(X[6] + 0.3 + 0.38, 0, 0);
        bell.scale.setScalar(0.66);
        bell.position.x = X[6] + BALL2 + 0.62 * 0.66 + 0.2;
        for (const k in signs) signs[k].scale.set((n ? 0.9 : 0.72) * 420 / 176, n ? 0.9 : 0.72, 1);
        elephant.group.scale.setScalar(n ? 0.4 : 0.44);
        elephant.place(...n ? [2.5, 4.1, -0.4] : [5.5, 0.4, -0.5]);
        elephant.brush.visible = false;
        roof.position.set(X[0], n ? 7.8 : up(42) + 0.9, Z);
        least = 22;
        while (least < 42 && !test({ x: X, h0: up(least), h1: up(8), h2: up(10), R: 1 }).end) least++;
        shape(true);
        lay(true);
      },
      leave() {
        elephant.brush.visible = true;
        elephant.group.scale.setScalar(1);
        sound.hiss(0, 900);
        S.over = S.phase !== "guess";
        S.ride = null;
      },
      frame: (n) => ({ tall: n ? 10.2 : 7, wide: n ? 8.4 : 15.8, lift: n ? 4 : 2.9, z: n ? 0 : -0.8, ph: n ? 0.16 : 0.14 }),
      tick(dt, t) {
        const f = Math.min(dt, 0.05);
        if (S.over) {
          S.over = false;
          begin();
        }
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        bell.userData.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        if (morph) {
          morph.t = Math.min(1, morph.t + f / 1.6);
          const u = ease2(morph.t), { from: a, to: b } = morph;
          for (const k of ["h0", "h1", "h2", "R"]) S[k] = mix2(a[k], b[k], u);
          if (S.R < 0.03) S.R = 0;
          if (morph.t >= 1) {
            Object.assign(S, morph.to);
            const n = morph.next;
            morph = null;
            shape(true);
            phase(n);
          } else shape();
        }
        const r = S.ride;
        if (r) {
          if (!S.wait) {
            const from = r.d, step = f * (S.real ? 1 : SLOW);
            r.step(step);
            if (r.state !== "fly") track.paint(from, r.d, r.speed);
            Object.assign(now, { x: r.x, y: r.y, z: r.z });
            marble.userData.ball.rotation.z = -r.spin;
            if (!S.end) {
              if (r.state === "end") {
                S.end = "bell";
                S.wait = 1.3;
                S.took = +r.time.toFixed(1);
                bell.userData.ring();
                sound.note(1568, 0.2, 1.6);
                sound.note(2093, 0.1, 1.4);
                S.joy = 2;
              } else if (r.state === "fly") {
                S.end = "fell";
                S.stop = S.t + 1.7;
                sound.pop(200, 0.12, 0.7);
              } else if (r.turned) {
                S.end = "back";
                S.peak = cm(r.peak);
                S.stop = S.t + 1.9;
              }
            } else if (S.t > S.stop) S.wait = 0.01;
            S.fast = r.fast;
          } else {
            S.wait -= f;
            if (S.wait <= 0) {
              S.wait = 0;
              sound.hiss(0, 900);
              verdict();
            }
          }
          if (S.ride) {
            tube.set(r.high, r.move, r.heat, dt);
            marble.position.set(now.x - items.marble.home.x, now.y - items.marble.home.y, now.z + Z - items.marble.home.z);
            const v = S.wait ? 0 : r.speed;
            sound.hiss(r.state === "roll" ? 0.012 + 0.05 * clamp2(v / 24, 0, 1) : 0, 500 + v * 55);
            if (Math.floor(S.t * 6) !== S.beat) {
              S.beat = Math.floor(S.t * 6);
              refresh();
            }
          }
        }
        for (const k of G) {
          const w = (narrow ? 1.15 : 1) * (free() ? S.sel === k ? 1.2 : 0.85 : 1), g = grips[k].scale;
          g.setScalar(g.x + (w - g.x) * damp2(12, f));
        }
        const lift = narrow ? 0.95 : 0.78, put = (k, x, y, on) => {
          const s = signs[k];
          s.visible = on;
          if (on) {
            s.position.set(x, y, 0.7);
            s.say(`${Math.round(size(k))} cm`);
          }
        }, calmTop = !r;
        put("h0", X[0] + 0.1, up(S.h0) + lift, calmTop);
        put("h1", X[2], up(S.h1) + lift, calmTop && (S.R < 0.1 || free()));
        put("loop", X[3], LOW + S.R * 2 + lift, S.R > 0.3 && calmTop);
        line.m.visible = S.phase !== "done";
        if (r) look.set(now.x, now.y, 1);
        else if (hands.held) look.copy(hands.held.pos);
        else if (["guess", "guess2"].includes(S.phase)) look.copy(stage.camera.position);
        else look.set(X[0] + 1, up(S.h0) - 0.5, 1);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : r ? clamp2(r.speed / 40, 0, 0.5) : 0, look, quiet: !!r || !!morph };
      },
      hint() {
        const p = S.phase;
        if (S.ride) return S.wait && S.end === "bell" ? "Ding! It made it." : S.end === "fell" ? "It falls out of the loop!" : S.end === "back" ? "It rolls back." : S.phase === "go" ? "Watch the energy: height turns into motion." : ["go2", "loop"].includes(S.phase) ? "Is it fast enough at the top of the loop?" : "On the track blue is slow and red is fast.";
        if (p === "done") return res.say;
        return { guess: "The hill is exactly as high as the start. How far will the marble get?", go: "Let the marble go and find out!", hill: S.moved ? "Now let the marble go." : "Pull the hill down so that the marble gets over it.", over1: "It works! The hill has to be lower than the start.", bend: "The track gets a loop…", guess2: "The start is a little higher than the loop. Will the marble get round?", go2: "Let the marble go and find out!", loop: S.moved ? "Now let the marble go." : "Pull the start up. The marble needs more speed for the loop.", free: "Your own coaster! Pull the round handles." }[p];
      },
      buttons() {
        const p = S.phase, b = (label3, go2, main) => ({ label: label3, go: go2, main }), bet = (k, n) => () => {
          S.bet = k;
          sound.pop(520, 0.08, 1.3);
          phase(n);
        };
        if (S.ride || morph) return [];
        if (p === "done") return [b("Try a lower start", () => {
          toLoop(true);
        }), b("Build your own", build), b("Show the result", () => ui.ending.reopen(), true)];
        if (p === "guess") return [b("Over the hill", bet(0, "go")), b("Almost to the top", bet(1, "go")), b("Halfway up", bet(2, "go"))];
        if (p === "guess2") return [b("Yes, all the way round", bet(0, "go2")), b("No, it falls out", bet(1, "go2"))];
        if (p === "over1") return [b("Add a loop", () => toLoop(), true)];
        if (p === "hill" || p === "loop" || p === "free") {
          const k = S.sel, st = k === "loop" ? 2 : 1, w = k === "loop" ? ["Smaller", "Bigger"] : ["Lower", "Higher"], n = (k2) => () => nudge(S.sel, k2 * st);
          return [b(w[0], n(-1)), b(w[1], n(1)), ...p === "free" ? [{ label: "Steel", on: S.steel, go: () => {
            S.steel = !S.steel;
            marble.userData.steel(S.steel);
            sound.pop(S.steel ? 160 : 520, 0.12, S.steel ? 0.7 : 1.3);
            say(S.steel ? "Steel is three times heavier. Will it be faster?" : "The glass marble again.");
            refresh();
          } }, { label: "Real speed", on: S.real, go: () => {
            S.real = !S.real;
            refresh();
          } }] : []];
        }
        return [];
      },
      step() {
        const n = { guess: 1, go: 1, hill: 2, over1: 2, bend: 3, guess2: 3, go2: 3, loop: 4 }[S.phase];
        return n ? [n, 4] : null;
      },
      restart: () => !riding() && !morph && (["hill", "loop"].includes(S.phase) && (S.moved || S.tries) || free()) ? begin : null,
      done: () => ["guess", "guess2"].includes(S.phase) ? "What do you think? Press one of the answers." : "Nothing to do yet. Just watch.",
      finish() {
        if (S.phase !== "done" || !res) return null;
        const bar = (name, v, fill, main) => ({ name, v, text: `${v} cm`, fill, main });
        return { id: res.id, n: res.n, unit: "cm", label: "start height", say: res.say, bars: [bar("Top of the loop", 20, "#8fc7ff"), bar("Your start", res.n, "#ffd23d", true), ...res.best < res.n ? [bar("Best of the class", res.best, "#7be0a8")] : []], ask: ASK[(res.id - 1) % ASK.length], learned: LEARNED, next: [{ title: "Build your own coaster", blurb: "Bend every part, and try a steel marble", thumb: "assets/coaster-build.jpg", go: build }, { title: "Why does it not fall?", blurb: "Follow the energy, block by block", thumb: "assets/coaster-film.jpg", go: () => ui.film() }, { title: "Pendulum dance", blurb: "Here height turns into motion and back, again and again", thumb: "assets/dance.jpg", go: () => {
          location.hash = "dance";
        } }] };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(0, 5, 1, 50);
      },
      stats: () => [[`${Math.round(S.h0)} cm`, "start height"], [S.R > 0.1 ? `${Math.round(S.R * 20)} cm` : `${Math.round(S.h1)} cm`, S.R > 0.1 ? "loop height" : "hill height"], [S.ride ? `${mps(S.wait ? 0 : S.ride.speed)} m/s` : "0.0 m/s", "speed"]],
      chart: {
        empty: "Every marble that makes the loop is listed here.",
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
          store.set("coaster", runs);
        },
        html: () => [...runs].reverse().map((r) => {
          const n = clamp2(+r.n || 0, 0, 60);
          return `<li><div class="t"><span>Fastest: ${(+r.v || 0).toFixed(1)} m/s</span><b>${n} cm</b></div><div class="bar"><i style="width:${n / 42 * 100}%;background:#ffd23d"></i></div></li>`;
        }).join("")
      },
      debug: { S, begin, go, phase, bendTo, build, shape, least: () => least, track, marble, START }
    };
    function build() {
      bendTo({ ...START.free }, "free");
    }
    function lay(now2) {
      const p = S.phase, k = ["marble", ...S.ride || morph ? [] : p === "hill" ? ["h1"] : p === "loop" ? ["h0"] : p === "free" ? G : []], id = k.join();
      if (id === table && !now2) return;
      table = id;
      hands.only(k, now2);
      refresh();
    }
    return lab;
  }
};
export {
  coaster_lab_default as default
};
