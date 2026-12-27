// app/app.js
import * as T4 from "three";

// app/core/nametags.js
import { $, V, store } from "./core/util.js";
import { tr } from "./core/i18n.js";

// app/core/names.js
var NONE = ["pack", "perf"];
var SAY = {
  slope: { "½ kg": "", "1 kg": "", "2 kg": "", "Lift the ramp": "", Carpet: "Carpet" },
  rainbow: { "Press to rinse and refill": "" },
  flame: { "All six salts": "", "Jar A": "", "Jar B": "", "Jar C": "", "Jar D": "", "Jar E": "", "Jar F": "", Strontium: "", Lithium: "", Calcium: "", Sodium: "", Copper: "", Potassium: "" },
  rocket: { "Turn the crank": "Crank", Launch: "" },
  ink: { "Match!": "" },
  clock: { "Press to empty": "" },
  town: { "Pull the rods down": "Two test rods" },
  drop: { Tap: "" },
  fizz: { Tap: "" },
  fruit: { "Take it out": "" },
  can: { "Syringe, closed": "Syringe" },
  mole: { "Lift the dome": "", Hopper: "" },
  oil: { Gas: "", Petrol: "", Kerosene: "", Diesel: "", "Heavy oil": "" },
  nylon: { "Turn the crank": "Winding wheel" },
  mirror: { "Choose this one": "" },
  food: { Mouse: "", Rabbit: "", Bear: "", Fox: "" },
  hard: { "Water 1": "", "Water 2": "", "Water 3": "", "Water 4": "", "Water 5": "", "Boil it": "Burner" },
  throw: { "Pull back and let go": "Ball" },
  circ: { "House A": "", "House B": "", "House C": "" },
  ship: { "Push here": "Small piston", Container: "" },
  lift: { Block: "", "Top block": "", Pull: "Rope" },
  crank: { "Turn me": "Crank" },
  maze: { Mirror: "", "Turn the lamp": "Laser" },
  shad: { "Slide me": "Cart", "Move me round": "Moon", "Turn the Earth": "Earth", "Turn the year": "" },
  walk: { "Drag me": "Fox", "Point the boat": "Boat" },
  bump: { "Pull me back": "" },
  golf: { "Tap: plus or minus": "", "Pull me closer": "Charged ball" },
  ripple: { "Pull me": "Duck", "Move the net": "Net" },
  bungee: { "Hang me on": "Weight", "Pull the cord": "Cord" },
  aurora: { "Pull or press me": "Magnet", "Pull the compass": "Compass", "Tap to change": "Magnet coil" },
  spin: { "Weights in or out": "" },
  radio: { "This picture": "", "Turn me": "Tuning knob" },
  balloon: { "Drag me": "Metal ball", "Tap: fire!": "" },
  bottle: { "Pull me up": "Piston", "Move me": "Your guess" },
  solar: { "Move me": "", "Turn me round": "", "Turn me to the sun": "Solar panel", "Change lane": "" },
  ruther: { "Move me up or down": "Particle source", "Put me on the nucleus": "Your guess", "Press: throw!": "", "Move me": "", "Pull me gently": "Control rods" },
  cosmos: { "Pull me": "", "Sort me": "", "Up quark": "", "Down quark": "" },
  city: { "Put me in": "", "Move me": "", "Sort me": "", "Press me": "" },
  dna: { "Squash the strawberries": "Strawberries in a bag", "Turn the stick": "" },
  germs: { "Touch the apple": "Apple", "Touch the door handle": "Door handle", "Touch the phone": "Phone", "Switch on the UV lamp": "UV lamp" },
  heart: { "Make me bounce!": "", Heart: "" },
  pond: { "Switch on the lamp": "" },
  bugs: { Bush: "", Beetle: "", "Hungry bird": "" },
  lunch: { "Feed the sandwich": "", Amylase: "", Protease: "", Lipase: "" },
  kin: { "Carry the pollen": "Brush with pollen", "This one": "", "Take me home": "", "Drip on the blood": "" },
  yeast: { "Add the yeast": "Spoon of yeast", "Feed one sugar": "Sugar", "Grow to this food": "" },
  spark: { "Turn the crank": "Crank" },
  sand: { "Turn the dial": "Tone generator" },
  light: { "Turn the wheel": "" },
  jar: { "Turn the pump": "Air pump", "Let the air in": "" },
  laws: { "Change the duck’s push": "", "Change the frog’s push": "", "Red button": "", "Keeps going": "", "Push and weight": "", "Push back": "" },
  train: { "Red button": "" },
  dance: { "Red button": "", "String switch": "String lengths", Ball: "" },
  coaster: { "Let the marble go": "Glass marble", "Pull the start up or down": "", "Pull the hill up or down": "", "Make the loop bigger or smaller": "" },
  squares: { "Turn the wheel": "" },
  rice: { "1 grain": "" }
};
var LOUD = ["fruit", "lift", "maze", "aurora", "radio", "solar", "circ", "dna", "kin", "yeast", "lunch", "move", "meadow", "golf", "ruther"];
var LOUD_NOT = { move: /^(Hinge|Ball and cup|Turning ring)$/, meadow: /^Fly/, lunch: /ase$/ };
var PLACE = {};
var nameOf = (id, it) => {
  if (NONE.includes(id) || it.gesture || it.quiet && !LOUD.includes(id) || LOUD_NOT[id]?.test(it.name) || /^\d/.test(it.name) && id !== "foam") return "";
  return SAY[id]?.[it.name] ?? it.name;
};

// app/core/nametags.js
var box = () => $("names");
var pool = [];
var on = store.get("names", true) !== false;
var n = 0;
var was = -1;
var P = V();
var sizes = /* @__PURE__ */ new Map();
var names = {
  get on() {
    return on;
  },
  set(v) {
    on = v;
    store.set("names", v);
    if (!v) names.hide();
  },
  hide() {
    if (was !== 0) {
      for (const e of pool) e.hidden = true;
      was = 0;
    }
  },
  fresh() {
    sizes.clear();
  },
  show(id, mode, items, stage2, skip, group) {
    if (!on) return;
    if (n++ % 2) return;
    const L = [], seen = {}, put = (text, x, y, own2) => {
      if (text) L.push({ text, x, y, own: own2 });
    };
    for (const k in items) {
      const it = items[k];
      if (!it.g.visible || it === skip.held) continue;
      const t = nameOf(id, it);
      if (!t) continue;
      seen[t] = (seen[t] || 0) + 1;
      const h = it.hit, g = h.geometry.parameters, r = (g.radiusTop || 0.5) * h.scale.x, hh = (g.height || 1) * h.scale.y;
      P.set(it.pos.x + h.position.x, it.pos.y + h.position.y - hh / 2, it.pos.z + h.position.z + r * 0.7);
      const [x, y] = stage2.toPixels(P);
      put(t, x, y + 13, it);
    }
    const M = L.filter((q) => seen[q.text] < 2 && !(skip.tip && skip.tip === tr(q.text)));
    for (const [t, x, y, z] of PLACE[id]?.[mode] || PLACE[id]?.all || []) {
      P.set(x, y, z);
      group?.localToWorld(P);
      const [a, b] = stage2.toPixels(P);
      M.push({ text: t, x: a, y: b });
    }
    const E = M.slice(0, 18);
    E.forEach((q, i) => {
      let e = pool[i];
      if (!e) {
        e = document.createElement("span");
        box().append(e);
        pool.push(e);
      }
      const s = tr(q.text);
      if (e.s !== s) {
        e.s = s;
        e.textContent = s;
      }
      e.hidden = false;
      const key = s + stage2.vw;
      let w = sizes.get(key);
      if (!w) {
        w = [e.offsetWidth, e.offsetHeight];
        if (w[0]) sizes.set(key, w);
      }
      q.e = e;
      [q.w, q.h] = w;
      q.x = Math.max(q.w / 2 + 4, Math.min(stage2.vw - q.w / 2 - 4, q.x));
    });
    for (let i = E.length; i < pool.length; i++) pool[i].hidden = true;
    E.sort((a, b) => a.x - b.x);
    const done = [];
    for (const q of E) {
      for (let k = 0; k < 4; k++) {
        const hit = done.find((o) => Math.abs(o.x - q.x) < (o.w + q.w) / 2 + 4 && Math.abs(o.y - q.y) < q.h + 2);
        if (!hit) break;
        q.y = hit.y + q.h + 3;
      }
      done.push(q);
      const e = q.e, X = Math.round(q.x - q.w / 2), Y = Math.round(q.y - q.h / 2);
      if (e.X !== X || e.Y !== Y) {
        e.X = X;
        e.Y = Y;
        e.style.transform = `translate(${X}px,${Y}px)`;
      }
    }
    was = E.length;
  }
};

// app/app.js
import { $ as $3, V as V4, calm as calm5, clamp as clamp3, setCalm, store as store3 } from "./core/util.js";
import { loadAssets, createStage } from "./core/stage.js";
import { useRoom, makeBeaker, makeDropper, makeCabbage, liquid as liquid2, vessel as vessel2, column as column2 } from "./core/kit.js";

// app/core/elephant.js
import * as T from "three";
import { unpack } from "./core/stage.js";
import { V as V2, clamp, mix, damp, calm } from "./core/util.js";
import { mesh, paint, box as box2, makeGoggles } from "./core/kit.js";
import { sound } from "./core/sound.js";
var NV = 20024;
var NT = 39999;
var HEAD = V2(0, 2.75, 0);
var TRUNK = [[0, 3.05, 1.35], [0, 2.86, 1.75], [0, 2.58, 2.05], [0, 2.24, 2.22], [0, 1.88, 2.3], [0, 1.52, 2.34], [0, 1.18, 2.4], [0, 0.9, 2.55], [0, 0.74, 2.8], [0, 0.78, 3.06]];
async function createElephant(blob, scene, small, stage2) {
  const group = new T.Group(), bones = [], eyes = [];
  scene.add(group);
  const buf = await unpack(blob);
  let o = 0;
  const u16 = new Uint16Array(buf, 0, NV * 3);
  o = NV * 6;
  const n8 = new Int8Array(buf, o, NV * 3);
  o += NV * 3;
  const c8 = new Uint8Array(buf, o, NV * 4);
  o += NV * 4;
  const si = new Uint8Array(buf, o, NV * 4);
  o += NV * 4;
  const sw = new Uint8Array(buf, o, NV * 4);
  o += NV * 4;
  o = Math.ceil(o / 4) * 4;
  const ix = new Uint32Array(buf, o, NT * 3);
  const p = new Float32Array(NV * 3), n2 = new Float32Array(NV * 3), c = new Float32Array(NV * 3);
  for (let i = 0; i < NV * 3; i++) {
    p[i] = u16[i] / 65535 * 12 - 4;
    n2[i] = n8[i] / 127;
  }
  for (let i = 0; i < NV; i++) {
    const a2 = Math.pow(c8[i * 4 + 3] / 255, 0.8);
    for (let k = 0; k < 3; k++) c[i * 3 + k] = Math.pow(c8[i * 4 + k] / 255, 1.7) * mix(0.45, 1, a2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(p, 3));
  g.setAttribute("normal", new T.BufferAttribute(n2, 3));
  g.setAttribute("color", new T.BufferAttribute(c, 3));
  g.setAttribute("skinIndex", new T.BufferAttribute(si, 4));
  g.setAttribute("skinWeight", new T.BufferAttribute(sw, 4, true));
  const full2 = new T.BufferAttribute(ix, 1), few = new T.BufferAttribute(new Uint16Array(await unpack(small)), 1);
  stage2.onLevel = (q2) => g.setIndex(q2 > 1 ? few : full2);
  stage2.onLevel(stage2.quality);
  const bone = (par, x, y, z) => {
    const b = new T.Bone();
    b.userData.r = V2(x, y, z);
    b.position.copy(b.userData.r);
    if (par) {
      b.position.sub(par.userData.r);
      par.add(b);
    }
    bones.push(b);
    return b;
  };
  const root = bone(null, 0, 0, 0), head = bone(root, HEAD.x, HEAD.y, HEAD.z), earL = bone(head, -1.22, 3.75, -0.15), earR = bone(head, 1.22, 3.75, -0.15);
  let q = head;
  for (const t of TRUNK) q = bone(q, ...t);
  const skin = new T.SkinnedMesh(g, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.86, sheen: 0.35, sheenRoughness: 0.5, sheenColor: "#c9d6f2", clearcoat: 0 }));
  skin.castShadow = skin.receiveShadow = true;
  skin.frustumCulled = false;
  group.add(skin);
  skin.add(root);
  skin.bind(new T.Skeleton(bones));
  const lidM = paint(new T.Color(0.135, 0.185, 0.29), { roughness: 0.62 });
  for (const s of [-1, 1]) {
    const e = new T.Group();
    e.scale.setScalar(1.16);
    e.position.set(s * 0.6, 3.5, 1.13).sub(HEAD);
    head.add(e);
    mesh(new T.SphereGeometry(0.31, 40, 28), paint("#fffaf0", { roughness: 0.12, clearcoat: 1 }), 0, 0, 0, e);
    const pu = new T.Group();
    e.add(pu);
    mesh(new T.SphereGeometry(0.235, 40, 28), paint("#1c0f0a", { roughness: 0.05, clearcoat: 1 }), 0, 0, 0.105, pu);
    mesh(new T.SphereGeometry(0.05, 12, 10), new T.MeshBasicMaterial({ color: "#fff" }), -0.08, 0.1, 0.3, pu).castShadow = false;
    eyes.push({ e, pu, lid: mesh(new T.SphereGeometry(0.345, 40, 20, 0, 6.2832, 0, 1.45), lidM, 0, 0, -0.015, e) });
  }
  const brush = new T.Group(), red = paint("#c81a28", { roughness: 0.25, clearcoat: 1 });
  bones[13].add(brush);
  brush.position.set(0, 0.1, 0.02);
  mesh(new T.CapsuleGeometry(0.13, 2.5, 10, 24), red, 0, 0.7, 0, brush);
  mesh(box2(0.42, 1.15, 0.24, 0.1), red, 0, 2.35, 0, brush);
  for (let i = 0; i < 5; i++) mesh(box2(0.34, 0.17, 0.34, 0.05), paint(i % 2 ? "#ffffff" : "#2f86c9", { roughness: 0.8 }), 0, 1.98 + i * 0.195, 0.26, brush);
  const gog = makeGoggles();
  gog.userData.strap.scale.z = 1;
  gog.scale.setScalar(1.04);
  gog.position.set(0, 3.55, 1.52).sub(HEAD);
  gog.visible = false;
  head.add(gog);
  let mood = 0, blink = 2, boop = 0;
  const a = V2(), b2 = V2();
  return {
    group,
    skin,
    head,
    brush,
    HEAD,
    reach: 0,
    /* 0…1 holds the trunk up and still, to touch something */
    get goggles() {
      return gog.visible;
    },
    place(x, z, turn2) {
      group.position.set(x, 0, z);
      group.rotation.y = turn2;
      group.updateMatrixWorld(true);
    },
    wearGoggles() {
      gog.visible = true;
      boop = 1;
      sound.pop(660);
      setTimeout(() => sound.pop(880), 110);
    },
    wear(on2) {
      gog.visible = on2;
    },
    // without the little show
    poke() {
      boop = 1;
      sound.pop(180, 0.12, 2.2);
    },
    face(out) {
      return group.localToWorld(out.set(0, 3.5, 1.2));
    },
    tick(t, dt, wow, look) {
      mood += (wow - mood) * damp(5, dt);
      boop = Math.max(0, boop - dt * 1.4);
      const s = calm ? 0 : 1, m = Math.max(mood, Math.sin(boop * Math.PI) * 0.6), up = Math.max(m, this.reach), calmer = 1 - 0.85 * this.reach;
      root.scale.set(1 + Math.sin(t * 1.9) * 6e-3 * s, 1 - Math.sin(t * 1.9) * 6e-3 * s, 1);
      head.rotation.set(-up * 0.13 + Math.sin(t * 0.9) * 0.02 * s * calmer, 0, Math.sin(t * 0.7) * 0.035 * s * calmer);
      a.copy(look);
      group.worldToLocal(a);
      head.userData.y = mix(head.userData.y || 0, clamp(Math.atan2(a.x, Math.max(0.5, a.z)), -0.45, 0.45), damp(4, dt));
      head.rotation.y = head.userData.y;
      earL.rotation.y = 0.25 - m * 0.45 + Math.sin(t * (1.6 + m * 14)) * (0.06 + m * 0.16) * s;
      earR.rotation.y = -earL.rotation.y;
      for (let i = 0; i < 10; i++) {
        const u = i / 9, b = bones[4 + i];
        b.rotation.x = i ? mix(-0.012 * i + Math.sin(t * 1.3 - i * 0.5) * 0.02 * s, -0.3 + 0.012 * i, up) : -up * 0.25;
        b.rotation.z = Math.sin(t * (1.1 + m * 6) - i * 0.45) * (0.012 + m * 0.03) * s * (1 + u) * calmer;
      }
      brush.rotation.set(mix(1.45, 2.3, m), 0, mix(-0.35, 0.1, m) + Math.sin(t * 7) * 0.2 * m * s);
      blink -= dt;
      if (blink < -0.15) blink = 2 + Math.random() * 3;
      const shut2 = blink < 0 && !calm;
      for (const k of eyes) {
        k.lid.rotation.x = shut2 ? 0.95 : mix(-0.98, -1.3, m);
        k.e.updateWorldMatrix(true, false);
        b2.copy(look);
        k.e.worldToLocal(b2);
        k.pu.rotation.set(clamp(-Math.atan2(b2.y, Math.max(0.2, b2.z)), -0.45, 0.4), clamp(Math.atan2(b2.x, Math.max(0.2, b2.z)), -0.5, 0.5), 0);
      }
    }
  };
}

// app/app.js
import { createFilm } from "./core/molecules.js";

// app/core/steps.js
import * as T2 from "three";
var PACE = 0.85;
var ray = new T2.Raycaster();
var at = new T2.Vector2();
var v3 = new T2.Vector3();
function createSteps(film2, engine) {
  const C = engine.captions || film2.captions, n2 = C.length, from = (i2) => C[i2][0], to = (i2) => (C[i2][2] ?? (i2 < n2 - 1 ? C[i2 + 1][0] : film2.stop ?? film2.end ?? engine.end)) - 0.02;
  let i = 0, held = false;
  const P3 = {
    n: n2,
    engine,
    get i() {
      return i;
    },
    get part() {
      return Math.min(1, Math.max(0, (engine.at - from(i)) / (to(i) - from(i))));
    },
    get waiting() {
      return !held && engine.at >= to(i) - 1e-3;
    },
    text: (k = i) => C[k][1],
    go(k) {
      i = Math.min(n2 - 1, Math.max(0, k));
      held = false;
      engine.focus = C[i][3] || [];
      seek(from(i) + (i ? 1e-3 : 0));
    },
    next() {
      P3.go(i + 1);
    },
    back() {
      P3.go(i - 1);
    },
    again() {
      P3.go(i);
    },
    drag(k, part) {
      i = k;
      held = true;
      engine.focus = C[i][3] || [];
      seek(from(k) + (to(k) - from(k)) * part);
    },
    let() {
      held = false;
    },
    // moved by hand along the step bar
    tick(dt, t) {
      const hold = held || engine.at >= to(i);
      engine.tick(dt * PACE, t, hold);
      if (!hold && engine.at > to(i)) engine.at = to(i);
      const m = engine.camera.projectionMatrix, [top, low] = P3.room, s = engine.camera.aspect < 0.85 ? 1.05 : Math.min(1, (low - top) / 0.78);
      m.elements[0] *= s;
      m.elements[5] *= s;
      m.elements[9] = -(1 - top - low);
      engine.camera.projectionMatrixInverse.copy(m).invert();
    },
    // the picture sits in the clear space between the bars
    room: [0, 1],
    draw: () => engine.draw(),
    name(x, y, w, h) {
      const cam = engine.camera, px = (p) => {
        v3.copy(p).project(cam);
        return [(v3.x + 1) / 2 * w, (1 - v3.y) / 2 * h];
      };
      if (engine.pick) return engine.pick(x, y, px);
      const list2 = engine.things?.().filter((q2) => q2.mesh.visible && q2.mesh.parent.visible) || [];
      at.set(x / w * 2 - 1, 1 - y / h * 2);
      ray.setFromCamera(at, cam);
      const hit = ray.intersectObjects(list2.map((q2) => q2.mesh), false)[0], mid = (q2) => px(q2.mesh.getWorldPosition(new T2.Vector3()));
      let q = hit && list2.find((q2) => q2.mesh === hit.object);
      if (!q) {
        let d0 = 30;
        for (const k of list2) {
          const [a2, b2] = mid(k), d = Math.hypot(a2 - x, b2 - y);
          if (d < d0) {
            d0 = d;
            q = k;
          }
        }
      }
      if (!q) return null;
      const [a, b] = q.flat ? [x, y] : mid(q);
      return { name: q.name, x: a, y: b, flat: !!q.flat };
    }
  };
  const seek = (v) => {
    if (engine.seek) engine.seek(v);
    else engine.at = v;
  };
  P3.go(0);
  return P3;
}

// app/app.js
import { sound as sound4 } from "./core/sound.js";

// app/core/glass.js
var NS = "http://www.w3.org/2000/svg";
var RIM = 20;
var BEND = 26;
var chromium = !!navigator.userAgentData?.brands?.some((b) => /Chromium/.test(b.brand));
var calm2 = matchMedia("(prefers-reduced-transparency:reduce)").matches;
function lens(w, h, r) {
  const k = w * h > 2e5 ? 0.5 : 1, W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)), c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d"), im = g.createImageData(W, H), d = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const px = (x + 0.5) / k - w / 2, py = (y + 0.5) / k - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r, ax = Math.max(qx, 0), ay = Math.max(qy, 0), l = Math.hypot(ax, ay), inside = r - l - Math.min(Math.max(qx, qy), 0);
    let nx = 0, ny = 0;
    if (l > 1e-3) {
      nx = ax / l;
      ny = ay / l;
    } else if (qx > qy) nx = 1;
    else ny = 1;
    const m = inside < RIM ? (1 - Math.max(0, inside) / RIM) ** 2 : 0, i = (y * W + x) * 4;
    d[i] = 128 - 127 * nx * Math.sign(px) * m;
    d[i + 1] = 128 - 127 * ny * Math.sign(py) * m;
    d[i + 2] = 128;
    d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return c.toDataURL();
}
function createGlass(root) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", 0);
  svg.setAttribute("height", 0);
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  root.append(svg);
  let on2 = false, n2 = 0;
  const made = /* @__PURE__ */ new Map();
  const shape = (e) => {
    if (!chromium || calm2 || !on2) {
      e.style.removeProperty("backdrop-filter");
      return;
    }
    const w = Math.round(e.offsetWidth), h = Math.round(e.offsetHeight);
    if (w < 4 || h < 4) return;
    const r = Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, h / 2, w / 2);
    let o = made.get(e);
    if (!o) {
      made.set(e, o = { id: "glass" + n2++ });
      o.f = document.createElementNS(NS, "filter");
      o.f.id = o.id;
      svg.append(o.f);
    }
    const key = w + "." + h + "." + r;
    if (o.key !== key) {
      o.key = key;
      for (const [a, v] of [["x", 0], ["y", 0], ["width", w], ["height", h], ["filterUnits", "userSpaceOnUse"], ["primitiveUnits", "userSpaceOnUse"], ["color-interpolation-filters", "sRGB"]]) o.f.setAttribute(a, v);
      o.f.innerHTML = `<feGaussianBlur in="SourceGraphic" stdDeviation="${h > 160 ? 14 : 7}" result="b"/><feImage href="${lens(w, h, r)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="b" in2="m" scale="${BEND}" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="d" type="saturate" values="1.5" result="s"/><feComponentTransfer in="s"><feFuncR type="linear" slope=".72"/><feFuncG type="linear" slope=".72"/><feFuncB type="linear" slope=".72"/></feComponentTransfer>`;
    }
    e.style.setProperty("backdrop-filter", `url(#${o.id})`);
  };
  const all = [...root.querySelectorAll(".glass")].filter((e) => e.id !== "bubble"), seen = new ResizeObserver((l) => {
    if (on2) for (const x of l) shape(x.target);
  });
  all.forEach((e) => seen.observe(e));
  return (q, best) => {
    const was2 = on2;
    on2 = best && !q;
    document.documentElement.dataset.level = q;
    if (on2 || was2) all.forEach(shape);
  };
}

// app/core/voice.js
import { store as store2 } from "./core/base.js";
var S = self.speechSynthesis;
var list = [];
var auto = store2.get("read", false) === true;
var heard = [];
var load = () => {
  try {
    list = S?.getVoices() || [];
  } catch {
    list = [];
  }
  heard.forEach((f) => f());
};
if (S) {
  load();
  S.addEventListener?.("voiceschanged", load);
}
var pick = (id) => {
  const v = list.filter((v2) => v2.lang.toLowerCase().replace("_", "-").split("-")[0] === id);
  return v.find((v2) => v2.localService && v2.default) || v.find((v2) => /natural|google|samantha/i.test(v2.name)) || v[0];
};
var voice = {
  can: (id) => !!pick(id),
  onChange: (f) => heard.push(f),
  get auto() {
    return auto;
  },
  setAuto(v) {
    auto = v;
    store2.set("read", v);
    if (!v) voice.stop();
  },
  stop() {
    try {
      S?.cancel();
    } catch {
    }
  },
  say(text, id) {
    const v = pick(id);
    if (!v || !text) return;
    try {
      S.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[→–…]/g, " "));
      u.voice = v;
      u.lang = v.lang;
      u.rate = 0.92;
      S.speak(u);
    } catch {
    }
  }
};

// app/core/ending.js
import { $ as $2, calm as calm3 } from "./core/util.js";
import { tr as tr2 } from "./core/i18n.js";
import { sound as sound2 } from "./core/sound.js";
import { setPic } from "./core/pics.js";
function createEnding({ onFilm, onAnswer, onChange }) {
  const box3 = $2("end");
  let f = null, page2 = 0, picked = -1, order = [], shut2 = false, wait2 = 0, timer = 0;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== void 0) e.textContent = text;
    return e;
  };
  const btn = (text, go3, cls) => {
    const b = el("button", cls, tr2(text));
    b.addEventListener("click", go3);
    return b;
  };
  const go2 = (n2) => {
    page2 = n2;
    draw(true);
  };
  function draw(focus) {
    clearTimeout(timer);
    box3.hidden = !f || shut2 || wait2 > 0;
    if (box3.hidden) {
      box3.replaceChildren();
      onChange();
      return;
    }
    const x = btn("", () => {
      shut2 = true;
      draw();
      onChange(true);
    }, "x");
    x.ariaLabel = tr2("Close the result");
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    const top = el("div", "top"), dots = el("p", "dots");
    dots.ariaHidden = "true";
    for (let i = 0; i < 3; i++) dots.append(el("i", i === page2 ? "on" : ""));
    const h = el("h2", "", tr2(["Result", "One question", "What next?"][page2]));
    h.tabIndex = -1;
    top.append(h, dots, x);
    const main = el("div", "mid"), foot = el("div", "foot");
    if (page2 === 0) {
      const big2 = el("p", "num"), num = el("b", "", f.big ? tr2(f.big) : String(f.n)), u = el("span", "", tr2(f.unit));
      if (f.big) {
        big2.classList.add("sum");
        big2.append(num);
      } else big2.append(num, " ", u);
      main.append(big2, el("p", "what", tr2(f.label)));
      const max = Math.max(1, ...f.bars.map((b) => b.v)), ul = el("ul", "bars");
      for (const b of f.bars) {
        const li = el("li", b.main ? "main" : ""), t = el("p"), bar = el("div", "bar"), i = el("i");
        t.append(el("span", "", tr2(b.name)), el("strong", "", tr2(b.text || b.v + " " + f.unit)));
        i.style.width = Math.max(1.5, b.v / max * 100) + "%";
        if (b.fill) i.style.background = b.fill;
        bar.append(i);
        li.append(t, bar);
        ul.append(li);
      }
      main.append(ul, el("p", "say", tr2(f.say)));
      foot.append(btn("Why did it happen?", () => go2(1), "go"));
      if (focus !== "words" && !calm3 && f.n > 0 && !f.big) {
        const t0 = performance.now();
        (function up() {
          if (!f || !num.isConnected && num.parentElement?.isConnected === false && performance.now() - t0 > 60) return;
          const k = Math.min(1, (performance.now() - t0) / 900);
          num.textContent = Math.round(f.n * (1 - (1 - k) ** 3));
          if (k < 1) timer = setTimeout(up, 30);
        })();
      }
    }
    if (page2 === 1) {
      const a = f.ask;
      main.append(el("p", "q", tr2(a.q)));
      const list2 = el("div", "opts");
      order.forEach((t, i) => {
        const b = btn(t, () => {
          if (picked >= 0) return;
          picked = i;
          const ok = t === a.right;
          sound2.note(ok ? 659 : 262, 0.12);
          if (ok) setTimeout(() => sound2.note(988, 0.12), 130);
          onAnswer(ok);
          draw("words");
          box3.querySelector(".why").focus({ preventScroll: true });
        });
        if (picked >= 0) {
          const ok = t === a.right;
          b.classList.add(ok ? "yes" : i === picked ? "no" : "off");
          b.disabled = true;
          if (ok || i === picked) {
            b.prepend(el("span", "tick", ok ? "✓" : "✗"));
          }
        }
        list2.append(b);
      });
      main.append(list2);
      if (picked >= 0) {
        const w = el("div", "why");
        w.tabIndex = -1;
        w.append(el("p", "", tr2(order[picked] === a.right ? "Yes!" : "Not quite.") + " " + tr2(a.why)));
        main.append(w);
        const l = el("div", "learned");
        l.append(el("h3", "", tr2("What we learned")));
        const ul = el("ul");
        for (const s of f.learned) ul.append(el("li", "", tr2(s)));
        l.append(ul);
        main.append(l);
      }
      foot.append(...document.getElementById("views").hidden ? [] : [btn("See it step by step", onFilm)], btn("What next?", () => go2(2), picked >= 0 ? "go" : ""));
    }
    if (page2 === 2) {
      const ul = el("div", "nexts");
      for (const n2 of f.next) {
        const b = el("button");
        const im = el("img");
        setPic(im, n2.thumb);
        im.alt = "";
        im.width = 800;
        im.height = 500;
        const w = el("span");
        w.append(el("b", "", tr2(n2.title)), el("em", "", tr2(n2.blurb)));
        b.append(im, w);
        b.addEventListener("click", n2.go);
        ul.append(b);
      }
      main.append(ul);
      foot.append(btn("Back to the result", () => go2(0)));
    }
    box3.replaceChildren(top, main, foot);
    main.scrollTop = 0;
    if (focus === true) h.focus({ preventScroll: true });
    onChange();
  }
  return {
    get open() {
      return !box3.hidden;
    },
    get shut() {
      return !!f && shut2;
    },
    reopen() {
      shut2 = false;
      draw(true);
    },
    close() {
      if (!box3.hidden) {
        shut2 = true;
        draw();
      }
    },
    words() {
      if (!box3.hidden) draw("words");
    },
    set(v) {
      if ((v?.id ?? null) === (f?.id ?? null)) return;
      f = v;
      page2 = 0;
      picked = -1;
      shut2 = false;
      wait2 = v ? 1.1 : 0;
      if (v) {
        order = [v.ask.right, ...v.ask.wrong].map((t) => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map((t) => t[1]);
      }
      draw();
    },
    hide(v) {
      box3.classList.toggle("away", v);
    },
    page: (n2) => go2(n2),
    tick(dt) {
      if (wait2 > 0 && (wait2 -= dt) <= 0) draw();
    }
  };
}

// app/core/hello.js
import * as T3 from "three";
import { V as V3, clamp as clamp2, mix as mix2, calm as calm4 } from "./core/util.js";
import { paint as paint2, vessel, column, liquid, makeTray } from "./core/kit.js";
import { foamSkin, puffs, flecks } from "./core/fx.js";
import { Foam } from "./core/foam.js";
import { sound as sound3 } from "./core/sound.js";
var back = (x) => {
  x = clamp2(x, 0, 1);
  const c = 1.5;
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2;
};
var some = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5;
  return v - Math.floor(v);
};
function createWall(stage2) {
  const N = 330, m = paint2("#ffffff", { roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3 }), M4 = new T3.Matrix4(), c = new T3.Color(), q = new T3.Quaternion(), P3 = V3(), S2 = V3();
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vQ;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvQ=position*2.2+vec3(float(gl_InstanceID)*3.7,0.,0.);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
    varying vec3 vQ; float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`).replace("#include <color_fragment>", "#include <color_fragment>\nfloat bb=nn(vQ*3.)*.5+nn(vQ*7.5)*.5; diffuseColor.rgb*=.86+.2*bb;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nfloat fc=clamp(dot(normal,normalize(vViewPosition)),0.,1.); diffuseColor.rgb*=mix(.62,1.,smoothstep(.0,.6,fc)); totalEmissiveRadiance+=diffuseColor.rgb*.2;");
  };
  const I = new T3.InstancedMesh(new T3.IcosahedronGeometry(1, stage2.quality > 1 ? 2 : 4), m, N);
  I.frustumCulled = false;
  I.visible = false;
  I.castShadow = I.receiveShadow = false;
  I.userData.fit = false;
  I.renderOrder = 3;
  stage2.scene.add(I);
  for (let i = 0; i < N; i++) I.setColorAt(i, c.set("#fff"));
  stage2.dress(I);
  const B = [];
  let t = 0, mode = "", W = 1, H = 1;
  function place2() {
    const cam = stage2.camera, d = Math.max(3, stage2.view.r * 0.3), h = 2 * d * Math.tan(cam.fov * Math.PI / 360), w = h * cam.aspect, back2 = 190, s = Math.sqrt(w * h / back2) * 1.02, rows = Math.ceil(h / (s * 0.87)) + 2, cols = Math.ceil(w / s) + 2;
    W = w;
    H = h;
    B.length = 0;
    const at2 = (x, y, z) => {
      P3.set(x / w * 2, y / h * 2, 0.5).unproject(cam).sub(cam.position);
      const f = V3(0, 0, -1).transformDirection(cam.matrixWorld);
      return P3.multiplyScalar((d + z) / P3.dot(f)).add(cam.position).clone();
    };
    const add = (x, y, z, r) => {
      if (B.length >= N) return;
      const i = B.length, band = Math.floor((x * 0.9 + y * 0.55 + Math.sin(y * 1.1 / s) * s * 0.5) / (s * 1.35)), k = (band % 6 + 6) % 6, mid = (x / (w * 0.43)) ** 2 + (y / (h * 0.27)) ** 2 < 1;
      B.push({ i, p: at2(x, y, z), x, y, r, up: y / h + 0.5, t0: (y / h + 0.5) * 0.8 + some(i, 1) * 0.28 + Math.abs(x / w) * 0.12, t1: (y / h + 0.5) * 0.32 + some(i, 2) * 0.12 + Math.sin(x / w * 9) * 0.06 });
      I.setColorAt(i, c.set(mid ? "#ffffff" : ["#ffffff", "#e01327", "#ffffff", "#0f4fe0", "#ffffff", "#ffb300"][k]));
    };
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const x = (k - (cols - 1) / 2 + (r % 2 ? 0.5 : 0)) * s + (some(r * 40 + k, 3) - 0.5) * s * 0.3, y = (r - (rows - 1) / 2) * s * 0.87 + (some(r * 40 + k, 4) - 0.5) * s * 0.3;
      add(x, y, some(r * 40 + k, 5) * s * 0.4, s * (0.74 + some(r * 40 + k, 6) * 0.2));
    }
    for (let i = 0; B.length < N && i < 400; i++) add((some(i, 7) - 0.5) * w * 1.05, (some(i, 8) - 0.5) * h * 1.05, -s * (0.35 + some(i, 9) * 0.25), s * (0.2 + some(i, 10) * 0.24));
    I.count = B.length;
    I.instanceColor.needsUpdate = true;
  }
  return {
    get mode() {
      return mode;
    },
    get full() {
      return mode === "up" && t > 1.4;
    },
    place: place2,
    fill(now = false) {
      place2();
      t = now ? 9 : 0;
      mode = "up";
      I.visible = true;
    },
    drop() {
      if (calm4) {
        this.off();
        return;
      }
      t = 0;
      mode = "down";
    },
    off() {
      mode = "";
      I.visible = false;
    },
    dispose() {
      stage2.scene.remove(I);
      I.geometry.dispose();
      I.dispose();
    },
    tick(dt) {
      if (!mode) return;
      t += dt;
      let left = 0;
      const up = V3(0, 1, 0);
      for (const b of B) {
        let y = 0, k = 1, sy = 1;
        if (mode === "up") {
          const e = back((t - b.t0) / 0.5);
          k = Math.max(0, e);
          y = -(1 - e) * H * 0.28;
        } else {
          const u = Math.max(0, t - b.t1);
          y = -u * u * H * 1.9;
          sy = 1 + Math.min(0.7, u * 1.1);
          if (b.y + y > -H * 0.75) left++;
        }
        S2.set(b.r * k, b.r * k * sy, b.r * k);
        I.setMatrixAt(b.i, M4.compose(P3.copy(b.p).addScaledVector(up, y), q, S2));
      }
      I.instanceMatrix.needsUpdate = true;
      if (mode === "down" && !left) this.off();
    }
  };
}
function createHello(stage2, elephant2) {
  const group = new T3.Group();
  stage2.scene.add(group);
  const TOP = 3.7, G = vessel({ name: "", top: TOP, out: [[0, 0.1], [1.3, 0.1, 0.16]], inn: [[1.19, 0.2], [1.26, 0.36], [1.22, 0.56], [0.44, 2.66], [0.36, 2.92], [0.36, 3.5], [0.43, TOP]] });
  group.add(makeTray());
  const glass = G.model();
  group.add(glass);
  const juice = liquid("#8a2be2", 0.82), liq = column(juice, () => G, glass);
  liq.set(G.y0, 2.25);
  const skin = foamSkin(), foam = Foam(T3), fm = new T3.Mesh(foam.geo, skin);
  fm.frustumCulled = false;
  fm.castShadow = fm.receiveShadow = true;
  fm.userData.fit = false;
  group.add(fm);
  foam.vessel(G);
  const inner = column(skin, () => G, glass);
  inner.set(0, 0);
  Object.assign(foam.tray, { x: 3.05, z: 2.35, floor: 0.05, rim: 0.4 });
  skin.stripes(["#e01327", "#0f4fe0"]);
  const steam = puffs(group, stage2), spray = flecks(group), wall = createWall(stage2);
  let t = -1, shown = 0;
  stage2.dress(group);
  const H = {
    group,
    wall,
    get pressed() {
      return t >= 0;
    },
    get wow() {
      return t < 0 ? 0.12 : t < 0.7 ? 0.4 : 1;
    },
    look: V3(0, 4, 0),
    title: false,
    covered: false,
    gone: false,
    layout(n2) {
      elephant2.place(...n2 ? [-1.3, -4.2, 0.3] : [-5.2, -0.6, 0.6]);
      elephant2.wear(true);
    },
    frame: (n2) => ({ tall: 5.4, wide: n2 ? 7 : 11, lift: 2.6, z: 0.3 }),
    press() {
      if (t >= 0) return;
      t = 0;
      sound3.wake();
      sound3.pop(240, 0.2, 2.4);
      if (calm4) {
        wall.fill(true);
        H.title = true;
      }
    },
    tick(dt, time) {
      if (!H.covered) {
        stage2.lamp.color.set("#c79bff");
        stage2.lampAt(0.4, 3.4, 2.6);
      }
      if (t < 0) {
        const k = calm4 ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.4);
        juice.uniforms.glow.value = 0.16 + 0.14 * k;
        juice.uniforms.boil.value = 0.45;
        juice.uniforms.time.value = time;
        stage2.lampPower = 0.34 + 0.1 * k;
        steam.tick(dt, calm4 ? 0 : 2, 0, TOP);
        return;
      }
      t += dt;
      foam.light = stage2.quality > 1;
      if (!calm4 && !H.covered) {
        juice.uniforms.time.value = time;
        juice.uniforms.boil.value = 1;
        juice.uniforms.glow.value = clamp2(0.3 + t, 0, 0.8) * (1 - clamp2((t - 0.7) * 3, 0, 1));
        stage2.lampPower = mix2(0.4, 1, clamp2(t / 0.7, 0, 1));
        if (t > 0.7) stage2.dim = 0;
        const u = t - 0.65, rate = u > 0 && u < 2.9 ? 4.3 * Math.min(1, u * 3) : 0, v = rate ? 13 + 6 * Math.min(1, u) : 0;
        if (u > 0) {
          foam.step(dt, rate * dt, v);
          foam.skin();
          skin.fizz.value += dt * 5;
          liq.set(G.y0, G.y0);
          inner.set(G.y0, TOP, 0, -u * 0.5);
        }
        spray.tick(dt, rate ? 26 : 0, v * 1.15, ["#ffffff", "#e01327", "#0f4fe0"], 0, TOP);
        steam.tick(dt, rate ? 34 : 6, 0, clamp2(foam.top(), TOP, 9));
        sound3.hiss(t < 0.65 ? t * 0.12 : clamp2(0.32 - Math.max(0, t - 3) * 0.3, 0, 0.32), 500 + 900 * Math.min(1, t));
        if (t > 2.35 && !wall.mode) wall.fill();
        if (wall.full && !H.title) H.title = true;
        if (H.title) shown += dt;
      } else if (H.title) shown += dt;
      if (H.title && !H.sung) {
        H.sung = true;
        sound3.hiss(0, 900);
        [0, 4, 7, 12].forEach((n2, i) => setTimeout(() => sound3.note(392 * 2 ** (n2 / 12), 0.13, 1.4), i * 120));
      }
      if (shown > (calm4 ? 1.6 : 1.9) && !H.covered) H.covered = true;
      wall.tick(dt);
      if (H.covered && !wall.mode) H.gone = true;
    },
    dispose() {
      stage2.scene.remove(group);
      elephant2.wear(false);
      wall.dispose();
      group.traverse((o) => o.geometry?.dispose());
    }
  };
  return H;
}

// app/app.js
import { LANGS, lang, setLang, repaint, tr as tr3, trDom, block } from "./core/i18n.js";
import { lessonsOf } from "./labs/lessons.js";
import { LABS } from "./labs/list.js";

// app/labs/scenes.js
var FIRST = { traffic: "Wire it", keep: "Build it", bot: "Build your robot", tug: "Hot and cold", town: "A pinch of salt", atom: "From atom to atom", aurora: "Iron dust", baby: "One cell divides", balloon: "The ball and the ring", battle: "Grow the germs", bottle: "Make a cloud", breath: "Blow out the candles", bump: "The crash", bungee: "Hang the weights", can: "Crush the can", circ: "Coils and batteries", city: "Repair the cell", cloud: "Catch the tracks", cosmos: "Rewind the universe", crank: "Coil and magnets", crazy: "The chain", dig: "Fossil dig", drops: "Drops on a coin", finch: "Hungry finches", food: "The three tests", golf: "Feel the push", hard: "Two showers", island: "How many fit?", kin: "The pea garden", lake: "Who eats what?", lift: "Lift her with 200 newtons", lunch: "A long way down", match: "The secret glass", maze: "Five mirrors", meadow: "Out of the box", melt: "Into the pan", mirror: "Make a mirror", mole: "The five domes", move: "Bone puzzle", nylon: "Pull the rope", oil: "Heat the oil", pack: "Two glasses", parade: "From egg to frog", peng: "A coat for the penguin", perf: "The first smell", printer: "Copy the DNA", radio: "Secret flashes", rain: "A hundred years", reflex: "Catch the ruler", ripple: "Make waves", ruther: "The hidden nucleus", salt: "Salt from fire", sense: "Build an eye", shad: "Shadows on the wall", ship: "Why does it float?", sift: "Rescue the salt", slope: "When does he slide?", solar: "Electron fountain", spin: "The bucket", split: "Cell dance", steady: "37 degrees", throw: "Drop them together", walk: "Walk the line", yeast: "Balloon race" };
var own = (id) => `assets/films-${id}.jpg`;
var P2 = (n2) => `assets/${n2}.jpg`;
var HOW = "How does it work?";
var STEPS = "Step by step";
var OLD = {
  // id: [name of the first scene, further scenes [name, line, picture, run, is it on? (S)]…, picture of the explanation]
  bugs: ["Hunt with open eyes", [["The red bush", "Can green beetles become red ones?", P2("bugs-red"), (d) => d.begin({ home: "red" }), (S2) => S2.home === "red" && !S2.blind], ["Hunt with closed eyes", "It catches by chance. Will the beetles still match the bush?", P2("bugs-blind"), (d) => d.begin({ blind: true }), (S2) => S2.blind]], P2("bugs-genes")],
  clock: ["The clock reaction", [], own("clock")],
  coaster: ["The first ride", [["Build your own coaster", "Bend every part, and try a steel marble", P2("coaster-build"), (d) => d.build()]], P2("coaster-film")],
  dance: ["Twelve balls", [], own("dance")],
  dna: ["With soap", [["Without soap", "Will the DNA still come out?", P2("dna-soap"), (d) => d.begin({ again: true, soap: false }), (S2) => !S2.soap]], P2("dna-cell")],
  drop: ["Drop by drop", [["Vinegar", "A weak acid draws a different curve", P2("drop-vinegar"), (d) => d.vinegar(), (S2) => S2.mode === "titr" && S2.acid === "vin"], ["The salt test", "Is every salt neutral?", P2("drop-salt"), (d) => d.salts(), (S2) => S2.mode === "salt"]], P2("drop-film")],
  fire: ["Air and pure oxygen", [["All five fires", "Collect every light, then start the great show", P2("fire-all"), (d) => d.free(), (S2) => !S2.story]], P2("fire-film")],
  fizz: ["The scale", [["The biggest balloon", "Find the mix with nothing left over", P2("fizz-rack"), (d) => d.mix(), (S2) => S2.mode === "mix"]], P2("fizz-film")],
  flame: ["Six secret salts", [], own("flame")],
  fruit: ["One lemon, one lamp", [["Ten lanterns", "Six metals, three fruits, one best mix", P2("fruit-lanterns"), (d) => d.lanterns(), (S2) => S2.mode === "lanterns"], ["The copper key", "Lemons work through the night", P2("fruit-key"), (d) => d.key(), (S2) => S2.mode === "key"]], P2("fruit-film")],
  garden: ["The first crystals", [["The cloud test", "One cloud vanishes. Which one?", P2("garden-cloud"), (d) => d.clouds(), (S2) => S2.mode === "clouds"], ["Your own garden", "Six metals, twelve places, and a photo", P2("garden"), (d) => d.gardenFree(), (S2) => S2.mode === "garden" && !S2.story]], P2("garden-film")],
  germs: ["Wash with soap", [["Try only water", "Rub as long as you like. Is it enough?", P2("germs-water"), (d) => d.begin({ again: true, soap: false }), (S2) => !S2.soap]], P2("germs-soap")],
  gold: ["Golden rain", [], own("gold")],
  heart: ["The big heart", [["Your own pulse", "The big heart will beat like yours", P2("heart-you"), (d) => d.begin("you"), (S2) => S2.who === "you"], ["Listen to a mouse", "Is a small heart faster or slower?", P2("heart-mouse"), (d) => d.begin("mouse"), (S2) => S2.who === "mouse"]], P2("heart-film")],
  ice: ["Hot ice", [], own("ice")],
  ink: ["Who wrote the note?", [], own("ink")],
  jar: ["Under the jar", [], own("jar")],
  laws: ["Law 1: things stay lazy", [["Law 2: push and mass", "Heavy or light, weak or strong", own("laws2"), (d) => d.goLaw(2), (S2) => S2.law === 2], ["Law 3: push and push back", "Drive with a balloon", own("laws3"), (d) => d.goLaw(3), (S2) => S2.law === 3]], own("laws")],
  light: ["Hidden colours", [], own("light")],
  mol: ["The first molecules", [["Fill the cabinet", "24 molecules, and a riddle for each one", P2("mol-cabinet"), (d) => d.free(true), (S2) => !S2.story]], P2("mol-film")],
  pond: ["Lamp and bubbles", [["Free lab", "Change everything. What gives the most bubbles?", P2("pond-free"), (d) => d.begin(true), (S2) => S2.free]], P2("pond-leaf")],
  race: ["Three metals", [["All seven metals", "Caesium is waiting. And paint with pink water", P2("race-all"), (d) => d.free(), (S2) => !S2.story]], P2("race-film")],
  rainbow: ["Cabbage rainbow", [], own("rainbow")],
  rice: ["Twice as much", [["Add 100 instead", "Another rule for the king. How much rice is it?", P2("rice-hundred"), (d) => d.begin("hundred"), (S2) => S2.rule === "hundred"]], P2("rice-film")],
  rocket: ["Fuel and launch", [], own("rocket")],
  sand: ["Dancing sand", [], own("sand")],
  silver: ["Draw a silver tree", [["Which metal pushes which?", "Five wires, four salts, one secret order", P2("silver-pairs"), (d) => d.again("metal")]], P2("silver-film")],
  spark: ["Crank and lightning", [], own("spark")],
  squares: ["Fill the squares", [], P2("proof")],
  train: ["The cold train", [], own("train")]
};
var FOAM = [{ title: "The real eruption", blurb: "How high can you get the foam?", pic: P2("foam"), lab: "foam", key: 0 }, { title: "Inside the foam", blurb: "Take the molecules apart by hand", pic: P2("inside"), lab: "inside", mode: "in" }, { title: "Turn the world", blurb: "Gravity and time in your hand", pic: P2("inside-world"), lab: "inside", mode: "world" }, { title: "Sink the hill", blurb: "Which helper is the fastest?", pic: P2("inside-race"), lab: "inside", mode: "race" }, { title: "On the Moon", blurb: "Everything weighs six times less", pic: P2("moon"), lab: "foam", place: "moon" }, { title: "As big as a house", blurb: "A thousand times more foam", pic: P2("giant"), lab: "foam", place: "giant" }];
var BEAT = [{ title: "The big heart", blurb: "Listen to an elephant’s heart, then make it work.", pic: P2("heart"), lab: "heart", key: 0 }, ...OLD.heart[1].map(([title, blurb, pic, run, is], i) => ({ title, blurb, pic, lab: "heart", key: i + 1, run, is })), { title: "Through the heart", blurb: "Squeeze the rooms and travel on", pic: P2("pulse"), lab: "pulse", mode: "in" }, { title: "Heart workshop", blurb: "Four sick hearts, four tools", pic: P2("pulse-fix"), lab: "pulse", mode: "fix" }, { title: "Be the spark", blurb: "Standing, walking, running", pic: P2("pulse-spark"), lab: "pulse", mode: "spark" }];
function scenesOf(def, lab) {
  const id = def.id, how = (pic, title = HOW, blurb = STEPS) => ({ title, blurb, pic, lab: id, film: true });
  if (id === "foam" || id === "inside") return [...FOAM, how(id === "foam" ? own("foam") : P2("inside-film"))];
  if (id === "heart" || id === "pulse") return [...BEAT, how(P2(`${id}-film`))];
  if (lab.scenes) {
    const { first, next } = lab.scenes(), more2 = next.filter((n2) => typeof n2[3] === "string" && n2[3] !== first), f = next.find((n2) => typeof n2[3] !== "string");
    return [{ title: FIRST[id] || def.title, blurb: def.blurb, pic: P2(id), lab: id, mode: first }, ...more2.map(([title, blurb, t, mode]) => ({ title, blurb, pic: P2(`${id}-${t}`), lab: id, mode })), ...def.film ? [f ? how(P2(`${id}-${f[2]}`), f[0], f[1]) : how(own(id))] : []];
  }
  const [name, more, film2] = OLD[id] || [def.title, [], P2(id)];
  return [{ title: name, blurb: def.blurb, pic: P2(id), lab: id, key: 0 }, ...more.map(([title, blurb, pic, run, is], i) => ({ title, blurb, pic, lab: id, key: i + 1, run, is })), how(film2)];
}

// app/app.js
import { setPic as setPic2 } from "./core/pics.js";
import { fetchLab, quiet, gName, said2, topicTab, scrolled, subject, showShelf, talk, cards, seatHome, hug } from "./start.js";
var rest = () => new Promise((r) => setTimeout(r));
await setLang().catch(() => {
});
var page = document.body;
trDom(page);
await rest();
var fail = (m) => {
  let l = $3("load");
  if (!l) {
    l = document.createElement("div");
    l.id = "load";
    $3("app").append(l);
  }
  l.innerHTML = `<b>${tr3(m)}</b>`;
};
var files;
try {
  files = await loadAssets(() => {
  });
} catch {
  fail("The lab didn’t load. Check the connection and reload.");
  throw Error("assets");
}
await rest();
await Promise.race([Promise.all(["700 40px Rubik", "500 40px Rubik"].map((f) => document.fonts.load(f))).catch(() => {
}), new Promise((r) => setTimeout(r, 2500))]);
var stage;
try {
  stage = await createStage($3("gl"), $3("view"), files);
} catch (e) {
  console.error(e);
  fail("This browser can’t show 3D. Try a recent Chrome, Edge, Safari or Firefox.");
  throw e;
}
useRoom(stage.room);
await rest();
var elephant = await createElephant(files.ele, stage.scene, files.small, stage);
{
  const glass = createGlass($3("app")), was2 = stage.onLevel;
  stage.onLevel = (q) => {
    was2?.(q);
    glass(q, stage.choice === "best");
  };
  glass(stage.quality, stage.choice === "best");
}
var ui = { text: "", raw: "", left: 0, note(s, secs = 2.6) {
  this.raw = s;
  this.text = tr3(s);
  this.left = s ? secs : 0;
} };
var current = null;
var film = null;
var showFilm = false;
var dirty = true;
var running = false;
var open = {};
var refresh = () => {
  dirty = true;
  if (!running) queueMicrotask(() => {
    if (dirty && !running) paintUi();
  });
};
var hello = null;
var world = null;
var sure = false;
var again = (go2) => () => {
  sure = false;
  go2();
  refresh();
};
function actions(lab) {
  const h = lab.hands, fresh = lab.restart?.();
  if (sure && !fresh) sure = false;
  if (sure) return [{ label: "Yes, start again", go: again(fresh) }, { label: "No, carry on", main: true, go: again(() => {
  }) }];
  if (h.chosen) return [{ label: "Put it back", go() {
    h.back();
    refresh();
  } }];
  return [...fresh ? [{ label: "Start again", go() {
    sure = true;
    h.cancel();
    refresh();
  } }] : [], ...lab.buttons()];
}
function helpMe() {
  const h = current.lab.hands;
  ui.note("");
  if (h.offer) h.perform();
  else if (!h.show()) ui.note(current.lab.done?.() || "Nothing to do yet. Just watch.", 3.5);
  refresh();
}
$3("bHelp").addEventListener("click", helpMe);
var seat = () => (matchMedia("(min-width:1281px) and (min-height:481px)").matches ? $3("app") : $3("acts")).append($3("bHelp"));
var place = (c) => c === 1 ? "Now press the arrow." : "Now press an arrow.";
function line(lab) {
  const h = lab.hands;
  if (sure) return tr3("Start this experiment again?");
  if (h.chosen) return ui.text || tr3(place((h.places(h.chosen) || []).length));
  if (h.offer) {
    const it = h.items[h.offer.key];
    if (/^(Press|Turn) /.test(it.name)) return tr3(it.name) + ".";
    return tr3(it.kind === "slide" ? "Press the button" : "Press this") + ": " + (it.kind === "slide" ? tr3("Do it for me") : tr3(it.name).replace(/!$/, "")) + "." + (it.ask !== false && (h.places(it)?.length || 0) > 1 ? " " + tr3("Then press the arrow.") : "");
  }
  return ui.text || tr3(lab.hint());
}
function paintUi() {
  dirty = false;
  const lab = current?.lab, d = current?.def;
  $3("home").hidden = !!lab || !!hello && !hello.covered;
  $3("seek").hidden = $3("home").hidden;
  {
    const c = document.documentElement.classList;
    c.toggle("start", !$3("home").hidden);
    c.toggle("still", !lab && !hello);
  }
  $3("hello").hidden = !hello;
  $3("live").classList.toggle("broad", !!d?.wide);
  $3("app").classList.toggle("open", !!hello);
  $3("app").classList.toggle("away", !!world);
  $3("dock").hidden = !lab || ending.open && !world && !showFilm;
  $3("end").classList.toggle("away", !!(showFilm || world || !lab));
  $3("views").hidden = !lab || !d.film;
  $3("bChart2").hidden = $3("bHome").hidden = $3("bScenes").hidden = !lab;
  $3("bLang").hidden = !!lab;
  $3("bHear").hidden = !lab || !voice.can(lang.id);
  $3("title").textContent = tr3(d ? d.title : "Elephant Lab");
  const bs = !lab ? [] : world ? awayButtons() : showFilm ? [{ label: "Back", off: !film.i, go: () => toStep(film.i - 1) }, { label: "Play again", go: () => toStep(film.i) }, film.i < film.n - 1 ? { label: "Next", main: true, go: () => toStep(film.i + 1) } : { label: "Finish", main: true, go: () => {
    if (performance.now() - landed > 700) setFilm(false);
  } }] : actions(lab);
  const had = document.activeElement?.parentElement === $3("row") ? document.activeElement.textContent : null;
  $3("row").replaceChildren(...bs.map((b) => {
    const e = document.createElement("button");
    e.textContent = tr3(b.label);
    if (b.main) e.className = "go";
    if (b.off) e.disabled = true;
    if ("on" in b) e.setAttribute("aria-pressed", b.on);
    e.addEventListener("click", b.go);
    return e;
  }));
  if (had !== null) ([...$3("row").children].find((e) => e.textContent === had) || $3("row").lastElementChild || $3("title")).focus({ preventScroll: true });
  snug();
  hug();
  {
    const h = lab?.hands, b = $3("bHelp"), was2 = b.hidden;
    b.hidden = !lab || showFilm || world || ending.open || sure || !!h.chosen || lab.buttons().some((x) => x.main);
    b.querySelector("span").textContent = tr3(h?.offer ? "Do it for me" : "Help me");
    if (was2 !== b.hidden) hug();
  }
  $3("dock").classList.toggle("film", !!lab && showFilm);
  $3("track").hidden = !showFilm;
  if (showFilm) [...$3("track").children].forEach((b, i) => {
    b.ariaLabel = tr3(`Step ${i + 1} of ${film.n}`) + ": " + tr3(film.text(i));
    i === film.i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current");
  });
  $3("bMol").textContent = tr3("How it works");
  $3("bMol").setAttribute("aria-pressed", showFilm);
  $3("bLab").setAttribute("aria-pressed", !showFilm);
  if (lab) {
    const c = lab.chart;
    $3("empty").textContent = tr3(c.empty);
    $3("empty").hidden = c.count() > 0;
    $3("clr").hidden = !c.count() && !c.canUndo();
    $3("clr").textContent = tr3(c.canUndo() ? "Undo clear" : "Clear");
    $3("runs").innerHTML = c.html();
    trDom($3("runs"));
    if (world) $3("keys").replaceChildren();
    else keys(lab);
  } else {
    panel(false);
    $3("keys").replaceChildren();
  }
}
function keys(lab) {
  const box3 = $3("keys"), at2 = document.activeElement?.dataset?.k, out = [], add = (id, label, go2, ok = true) => {
    const b = document.createElement("button");
    b.dataset.k = id;
    b.textContent = label;
    b.disabled = !ok;
    b.addEventListener("click", go2);
    out.push(b);
  };
  for (const k of lab.keys) {
    const it = lab.hands.items[k];
    if (!it.g.visible || it.want === false) continue;
    const ts = lab.targetsFor?.(it);
    if (ts) ts.forEach((t, i) => add(k + i, lang.id === "en" ? `${lab.keyName(it)} to ${t.label}` : `${tr3(lab.keyName(it))} → ${tr3(t.label)}`, () => lab.hands.auto(k, t.target)));
    else add(k, tr3(lab.keyName(it)), () => lab.hands.auto(k));
  }
  for (const [l, go2] of lab.extraKeys) add(l, tr3(l), go2);
  box3.replaceChildren(...out);
  if (at2) ([...box3.children].find((b) => b.dataset.k === at2) || box3.firstElementChild || $3("title")).focus({ preventScroll: true });
}
function snug() {
  const r = $3("row");
  r.classList.remove("tight", "pair");
  if (innerWidth > 620 || r.children.length < 2) return;
  const over = () => [...r.children].some((b) => b.scrollWidth > b.clientWidth + 1) || r.scrollWidth > r.clientWidth + 1;
  if (over()) {
    r.classList.add("tight");
    if (over()) r.classList.add("pair");
  }
}
var kept = null;
var naming = 0;
var landed = 0;
function setFilm(v) {
  if (v === showFilm || v && !current?.def.film) return;
  if (v && world) backToLab();
  showFilm = v;
  sure = false;
  $3("marks").hidden = v;
  naming = 0;
  voice.stop();
  const w = stage.view;
  if (v) {
    film = current.film ||= createSteps(current.def.film, (current.def.film.create || createFilm)(stage, current.def.film));
    film.go(0);
    kept = { ...w };
    turnView("reset");
    track();
    sound4.hiss(0, 900);
    sound4.tone(0, 0);
  } else if (kept) {
    Object.assign(w, kept);
    kept = null;
  }
  $3("how").hidden = !v;
  $3("bView").hidden = true;
  if (v) {
    $3("how").textContent = tr3(film.engine.tip);
    $3("how").classList.toggle("low", !!film.engine.low);
    $3("how").style.bottom = "";
  }
  $3("hand").style.opacity = $3("tip").style.opacity = 0;
  if (current) {
    current.lab.hands.active = !v;
    if (!v) {
      readings();
      fit(false);
    }
  }
  refresh();
}
$3("bMol").addEventListener("click", () => setFilm(true));
$3("bLab").addEventListener("click", () => {
  if (showFilm) setFilm(false);
});
$3("bHome").addEventListener("click", () => {
  location.hash = "";
});
var toStep = (k) => {
  film.go(k);
  landed = performance.now();
  naming = 0;
  $3("tip").style.opacity = 0;
  if (k) $3("how").hidden = true;
  sound4.pop(420 + k * 40, 0.06, 1.2);
  refresh();
};
function track() {
  $3("track").replaceChildren(...Array.from({ length: film.n }, (_, i) => {
    const b = document.createElement("button"), s = document.createElement("span");
    s.append(document.createElement("i"));
    b.append(s);
    b.addEventListener("click", (e) => {
      if (e.detail === 0) toStep(i);
    });
    return b;
  }));
}
{
  const T5 = $3("track");
  let id = null, x0 = 0, slid = false;
  const where = (e) => {
    const L = [...T5.children].map((b) => b.getBoundingClientRect());
    let i = L.findIndex((r) => e.clientX < r.right + 3);
    if (i < 0) i = L.length - 1;
    return [i, clamp3((e.clientX - L[i].left) / L[i].width, 0, 1)];
  };
  T5.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    id = e.pointerId;
    x0 = e.clientX;
    slid = false;
    try {
      T5.setPointerCapture(id);
    } catch {
    }
  });
  T5.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    if (!slid && Math.abs(e.clientX - x0) < 7) return;
    slid = true;
    const [i, p] = where(e), was2 = film.i;
    film.drag(i, p);
    naming = 0;
    $3("how").hidden = true;
    if (was2 !== i) refresh();
  });
  const end = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    if (slid) film.let();
    else if (e.type === "pointerup") toStep(where(e)[0]);
  };
  T5.addEventListener("pointerup", end);
  T5.addEventListener("pointercancel", end);
}
{
  const cv = $3("gl");
  let id = null, last2 = [0, 0], from = [0, 0], far = 0, onBall = false;
  const at2 = (e) => {
    const r = cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  cv.addEventListener("pointerdown", (e) => {
    if (!showFilm || id !== null) return;
    id = e.pointerId;
    last2 = from = at2(e);
    far = 0;
    const q = film.name(...last2, stage.vw, stage.vh);
    onBall = !!q && !q.flat;
    try {
      cv.setPointerCapture(id);
    } catch {
    }
  });
  cv.addEventListener("pointermove", (e) => {
    if (!showFilm || e.pointerId !== id) return;
    const p = at2(e);
    far = Math.max(far, Math.hypot(p[0] - from[0], p[1] - from[1]));
    if (far > 12 && !onBall) {
      const v = stage.view;
      v.th = clamp3(v.th - (p[0] - last2[0]) * 4e-3, -0.75, 0.75);
      v.moved = true;
      naming = 0;
    }
    last2 = p;
  });
  const end = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    if (!showFilm || e.type !== "pointerup" || far > 12) return;
    const q = film.name(...at2(e), stage.vw, stage.vh), tip = $3("tip");
    naming = q ? 3.5 : 0;
    tip.classList.remove("point");
    if (!q) {
      tip.style.opacity = 0;
      return;
    }
    $3("how").hidden = true;
    sound4.pop(560, 0.07, 1.3);
    tip.firstChild.textContent = tr3(q.name);
    tip.style.transform = `translate(${clamp3(q.x - tip.offsetWidth / 2, 6, stage.vw - tip.offsetWidth - 6) | 0}px,${Math.max(4, q.y - tip.offsetHeight - 26) | 0}px)`;
    tip.style.opacity = 1;
  };
  cv.addEventListener("pointerup", end);
  cv.addEventListener("pointercancel", end);
}
addEventListener("keydown", (e) => {
  if (!showFilm || e.ctrlKey || e.metaKey || e.altKey || !$3("menu").hidden || !e.target.closest("#dock,body") || e.target.closest("dialog,#side,#bar")) return;
  const k = e.key === "ArrowRight" ? film.i + 1 : e.key === "ArrowLeft" ? film.i - 1 : null;
  if (k === null || k < 0 || k >= film.n) return;
  e.preventDefault();
  toStep(k);
});
var panel = (on2) => {
  const was2 = !$3("side").hidden;
  if (on2) ending.close();
  $3("side").hidden = !on2;
  if (was2 !== on2 && current) fit(false);
  for (const k of ["bChart", "bChart2"]) $3(k).setAttribute("aria-pressed", on2);
};
for (const k of ["bChart", "bChart2"]) $3(k).addEventListener("click", () => panel($3("side").hidden));
$3("sx").addEventListener("click", () => {
  panel(false);
  (stage.narrow ? $3("bChart") : $3("bChart2")).focus();
});
$3("clr").addEventListener("click", () => {
  current.lab.chart.clear();
  refresh();
});
var read = () => {
  const ok = voice.can(lang.id);
  $3("bRead").disabled = !ok;
  $3("bRead").setAttribute("aria-pressed", ok && voice.auto);
  $3("noVoice").hidden = ok;
  refresh();
};
voice.onChange(read);
read();
$3("bRead").addEventListener("click", () => {
  voice.setAuto(!voice.auto);
  read();
});
$3("bHear").addEventListener("click", () => {
  sound4.wake();
  voice.say($3("say").textContent, lang.id);
});
{
  const b = $3("bNames"), f = () => b.setAttribute("aria-pressed", names.on);
  f();
  b.addEventListener("click", () => {
    names.set(!names.on);
    f();
  });
}
var big = (v) => {
  document.documentElement.classList.toggle("big", v);
  $3("bBig").setAttribute("aria-pressed", v);
  store3.set("big", v);
};
big(store3.get("big", false) === true);
$3("bBig").addEventListener("click", () => {
  big(!$3("bBig").matches("[aria-pressed=true]"));
  hug();
  fit(false);
});
var snd = () => {
  $3("bSnd").setAttribute("aria-pressed", sound4.on);
  $3("bCalm").setAttribute("aria-pressed", calm5);
};
snd();
$3("bSnd").addEventListener("click", () => {
  sound4.toggle();
  snd();
});
$3("bCalm").addEventListener("click", () => {
  setCalm(!calm5);
  snd();
});
$3("bFull").hidden = !document.fullscreenEnabled;
$3("bFull").addEventListener("click", () => {
  const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  p?.catch?.(() => {
    $3("bFull").hidden = true;
  });
});
var full = () => {
  $3("bFull").textContent = tr3(document.fullscreenElement ? "Exit full screen" : "Full screen");
};
full();
document.addEventListener("fullscreenchange", full);
var LOOK = { left: [-0.22, 0, 1], right: [0.22, 0, 1], up: [0, 0.12, 1], down: [0, -0.12, 1], near: [0, 0, 0.86], far: [0, 0, 1.16] };
function turnView(k) {
  const v = stage.view;
  if (k === "reset") {
    Object.assign(v, { th: 0, ph: stage.PH, zoom: 1, moved: false });
    return;
  }
  const [x, y, z] = LOOK[k];
  v.moved = true;
  v.th = clamp3(v.th + x, -0.75, 0.75);
  v.ph = clamp3(v.ph + y, 0.06, 0.85);
  v.zoom = clamp3(v.zoom * z, 0.45, 1.35);
}
$3("bView").addEventListener("click", () => {
  turnView("reset");
  $3("bView").hidden = true;
  $3("title").focus({ preventScroll: true });
});
for (const b of document.querySelectorAll("[data-look]")) b.addEventListener("click", () => turnView(b.dataset.look));
$3("gl").addEventListener("keydown", (e) => {
  if (showFilm && /^Arrow(Left|Right)$/.test(e.key)) return;
  const k = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", "+": "near", "=": "near", "-": "far", "0": "reset" }[e.key];
  if (k && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    turnView(k);
  }
});
var menu = (on2) => {
  $3("menu").hidden = !on2;
  $3("bSet").setAttribute("aria-expanded", on2);
  if (on2) $3("menu").querySelector("button").focus({ preventScroll: true });
};
$3("bSet").addEventListener("click", () => menu($3("menu").hidden));
addEventListener("pointerdown", (e) => {
  if (!$3("menu").hidden && !e.target.closest("#menu,#bSet")) menu(false);
});
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$3("menu").hidden) {
    menu(false);
    $3("bSet").focus();
  } else if (!$3("side").hidden) $3("sx").click();
});
$3("menu").addEventListener("focusout", (e) => {
  if (e.relatedTarget && !$3("menu").contains(e.relatedTarget) && e.relatedTarget !== $3("bSet")) menu(false);
});
var choices = (box3, list2, now, pick2) => $3(box3).replaceChildren(...list2.map(([k, n2]) => {
  const b = document.createElement("button");
  b.textContent = tr3(n2);
  b.dataset.v = k;
  b.setAttribute("aria-pressed", now === k);
  b.addEventListener("click", () => pick2(k));
  return b;
}));
var pics = () => choices("pics", [["auto", "Automatic"], ["best", "Best looking"], ["fast", "Fastest"]], stage.choice, (k) => {
  stage.pick(k);
  pics();
  $3("pics").querySelector("[aria-pressed=true]").focus();
});
pics();
var notes = () => {
  const d = current?.def;
  $3("nt").textContent = d ? tr3("For the teacher") + ": " + (lang.id === "en" ? d.title.toLowerCase() : tr3(d.title)) : tr3("For the teacher");
  $3("nb").innerHTML = block("how", `<div><h3>How it works</h3><ol><li><b>Press the thing with the name tag.</b> That is the next step. You can also drag it.</li><li><b>If arrows appear, press one</b> to choose where it goes.</li><li><b>Stuck? Press Help me.</b> It shows you what to do. Press it once more and it does the step for you.</li><li><b>You can’t break anything.</b> Start again clears the bench, and Class chart keeps the results.</li></ol><p>Bigger text, reading aloud, sound, language and turn and zoom buttons are in Settings. The Tab key reaches every move too.</p></div>`) + (d && lessonsOf(d.id).length ? `<div><h3>${tr3("Fits these lessons")}</h3><ul>${lessonsOf(d.id).map((l) => `<li>${gName(l.grade)}, ${tr3(l.subject).toLowerCase()}: ${said2(l)}</li>`).join("")}</ul></div>` : "") + (d ? block(d.id, d.notes) : LABS.filter((l) => !l.hidden).map((l) => `<div><h3>${tr3(l.title)}</h3><p>${tr3(l.blurb)} ${tr3("Topic")}: ${tr3(l.topic).toLowerCase()}. ${tr3("Open it to see its notes, questions and safety advice.")}</p></div>`).join(""));
  $3("note").showModal();
  $3("nb").parentElement.scrollTop = 0;
};
for (const k of ["bNote", "bNote2"]) $3(k).addEventListener("click", () => {
  menu(false);
  notes();
});
$3("nx").addEventListener("click", () => $3("note").close());
$3("note").addEventListener("click", (e) => {
  if (e.target === $3("note")) $3("note").close();
});
var turning = false;
var nameLang = () => {
  const o = LANGS.find((l) => l[0] !== lang.id);
  $3("bLang").textContent = o[1];
  $3("bLang").lang = o[0];
  choices("langs", LANGS, lang.id, (k) => {
    if (k !== lang.id) turn(k);
  });
  for (const b of $3("langs").children) b.lang = b.dataset.v;
};
nameLang();
async function turn(id) {
  if (turning) return;
  turning = true;
  try {
    await setLang(id, true);
    voice.stop();
    repaint();
    trDom(page);
    nameLang();
    pics();
    snd();
    full();
    cards();
    if (ui.text) ui.text = tr3(ui.raw);
    if (showFilm) $3("how").textContent = tr3(film.engine.tip);
    stats = stepNow = helpNow = null;
    read();
    document.title = (current ? tr3(current.def.title) + " · " : "") + tr3("Elephant Lab");
    ending.words();
    paintUi();
    hug();
    if (!current) fit(false);
    if (!$3("menu").hidden) $3("langs").querySelector("[aria-pressed=true]").focus();
  } catch (e) {
    console.error(e);
    ui.note("The language didn’t load. Check the connection and try again.", 4);
  }
  turning = false;
}
$3("bLang").addEventListener("click", () => turn($3("bLang").lang));
var home = new T4.Group();
stage.scene.add(home);
var shelf = [];
{
  const put = (m, x, z, r = 0) => {
    m.position.set(x, 0, z);
    m.rotation.y = r;
    home.add(m);
    shelf.push(m);
  }, G = vessel2({ top: 2.55, out: [[0, 0.02], [0.47, 0.02, 0.08]], inn: [[0.43, 0.2], [0.44, 2.35], [0.47, 2.55]] });
  [["#dc1430", 1.75], ["#e3c51d", 1.35], ["#1b78b8", 1.95], ["#7a22c9", 1.1]].forEach(([c, h], i) => {
    const g = G.model();
    column2(liquid2(c, 0.6), () => G, g).set(0.2, h);
    put(g, i * 1.25, i % 2 * 0.7);
  });
  ["#e01327", "#0c9a52", "#0f4fe0"].forEach((c, i) => put(makeDropper(c), i * 0.8, 2.4 + i % 2 * 0.3));
  put(makeCabbage(), 3.2, 2.5, -0.3);
}
var homeFrame = () => ({ tall: 5.9, wide: 5.6, lift: 0.9, x: 0.1, z: 0.5, ph: 0.255 });
function layoutHome() {
  elephant.place(-0.5, -1.4, 0.1);
  home.position.set(-1.1, 0, 0.9);
  home.scale.setScalar(0.82);
  shelf.forEach((m, i) => {
    m.visible = i > 3 && i < 7;
  });
}
var recent = [];
function free(now) {
  const i = recent.indexOf(now);
  if (i >= 0) recent.splice(i, 1);
  recent.push(now);
  while (recent.length > 3) {
    const f = recent.shift();
    (f.lab.scene || f.group).traverse((o) => {
      if (!o.geometry) return;
      o.geometry.dispose();
      for (const m of [o.material, o.material?.userData?.full, o.material?.userData?.cheap]) if (m) {
        for (const k of ["map", "emissiveMap", "bumpMap", "normalMap", "roughnessMap", "alphaMap"]) if (m[k]?.isTexture && !m[k].isRenderTargetTexture) {
          m[k].asleep = true;
          m[k].dispose();
          m[k].asleep = false;
        }
      }
    });
  }
}
function go(id) {
  const def = LABS.find((l) => l.id === id);
  if (def) showShelf(def);
  const away0 = !current && !hello;
  stage.settle(3);
  if (hello && (def || hello.covered)) {
    if (!hello.covered) endHello();
  }
  if (world) backToLab(true);
  if (current) {
    current.lab.hands.cancel();
    current.lab.hands.active = false;
    current.lab.leave?.();
    current.group.visible = false;
  }
  if (showFilm) setFilm(false);
  showFilm = sure = false;
  voice.stop();
  $3("marks").hidden = false;
  $3("bView").hidden = true;
  said = "";
  if (current) store3.get("played", false) || current.lab.chart.count() && (store3.set("played", true), cards());
  sound4.hiss(0, 900);
  stage.dim = def ? 0 : 0.44;
  stage.lampPower = 0;
  stage.sunny(!!def?.sunny);
  stage.mood(true);
  stage.lampAt(0, 3.6, 0);
  stage.darkGlow = 0.55;
  stage.lamp.visible = !!def?.lamp;
  ui.note("");
  $3("hand").style.opacity = $3("tip").style.opacity = 0;
  stage.gl.domElement.style.cursor = "";
  if (!def) {
    current = null;
    home.visible = !!hello?.covered;
    if (hello && !hello.covered) {
      stage.lamp.visible = true;
      stage.dim = 1;
      hello.layout(stage.narrow);
    } else layoutHome(stage.narrow);
  } else {
    home.visible = false;
    let o = open[id];
    if (!o) {
      const group = new T4.Group();
      stage.scene.add(group);
      o = open[id] = { def, group, lab: def.build({ stage, elephant, group, ui, refresh }) };
      stage.dress(group);
      {
        const l = o.lab;
        l.hands.choices = l.choices || ((it) => l.targetsFor?.(it) || null);
      }
    }
    current = o;
    o.group.visible = true;
    free(o);
    o.lab.layout(stage.narrow);
    wore = elephant.goggles;
    if (elephant.goggles) (o.lab.hands.items.goggles || { g: {} }).g.visible = false;
    o.lab.hands.active = true;
  }
  menu(false);
  $3("side").hidden = true;
  panel(false);
  paintUi();
  if (def) readings();
  else $3("live").hidden = true;
  fit();
  if (!def) {
    const [a, b] = scrolled;
    $3("cards").scrollTop = a;
    $3("home").scrollTop = b;
  }
  refresh();
  document.title = def ? tr3(def.title) + " · " + tr3("Elephant Lab") : tr3("Elephant Lab");
  if (after) {
    const a = after;
    after = null;
    if (a.id === id) a.f();
  }
  if (!def && !hello) {
    dark = true;
    document.documentElement.classList.remove("day");
  }
  if (def && away0 && !self.labStop) ready(id);
  else {
    document.documentElement.classList.remove("cover");
    wake();
  }
}
async function ready(id) {
  const c = document.documentElement.classList;
  c.add("cover");
  wait(true);
  await rest();
  try {
    await (current.lab.warm?.() || stage.warm());
  } catch (e) {
    console.warn(e);
  }
  if (current?.def.id !== id) return;
  frame(0.016, clock += 0.016);
  await rest();
  if (current?.def.id !== id) return;
  frame(0.016, clock += 0.016);
  wait(false);
  stage.settle(1);
  wake();
  c.remove("cover");
}
var lowRoom = () => {
  const c = getComputedStyle(document.documentElement);
  return parseFloat(c.getPropertyValue("--gap")) + parseFloat(c.getPropertyValue("--low")) * (document.documentElement.classList.contains("big") ? 1.18 : 1);
};
function fit(jump = true) {
  if (!current && !hello) {
    seatHome();
    return;
  }
  if (current?.lab.own && !world && !hello) {
    seatHome();
    if (jump) Object.assign(stage.view, { th: 0, ph: stage.PH, zoom: 1, moved: false });
    current.lab.fit(jump);
    return;
  }
  const n2 = stage.narrow, f = (current ? current.lab.frame : homeFrame)(n2), put = [], v = $3("view").getBoundingClientRect(), box3 = (q) => {
    const e = $3(q) || document.querySelector(q), b = e.getBoundingClientRect();
    return b.height ? b : null;
  }, X = (x) => (x - v.left) / v.width, Y = (y) => (y - v.top) / v.height;
  const bar = box3("bar"), side = box3("side"), low = box3("dock") && v.bottom - lowRoom(), read2 = box3("live"), strip = read2 && read2.width > v.width * 0.5;
  const shown = !current && !$3("home").hidden, { end, roomy } = seatHome();
  elephant.group.visible = !shown || roomy;
  if (shown) home.visible = roomy;
  if (shown && !hello) return;
  if (hello && !hello.covered) {
    stage.fitTo([hello.group, elephant.group], hello.frame(n2), [0, Y(bar.bottom), 1, n2 ? 0.66 : 0.7]);
    if (jump) {
      Object.assign(stage.view, { th: 0, ph: stage.PH, zoom: 1, moved: false });
      for (let i = 0; i < 60; i++) stage.frame(hello.frame(n2), 0.1);
    }
    const [x] = stage.toPixels(V4(0, 0, 0));
    $3("bGo").style.left = x + "px";
    return;
  }
  if (world) {
    const r = $3("live").getBoundingClientRect(), strip2 = r.width > v.width * 0.5, a = [r.height && !strip2 ? X(r.right) : 0, Y(strip2 && r.height ? r.bottom : bar.bottom), 1, Y(v.bottom - lowRoom())];
    if (world.own) {
      world.area = [a[1] + 0.01, a[3] - 0.01];
      world.side = a[0];
    } else {
      stage.fitTo([world.hold], world.frame(n2), a);
      Object.assign(stage.view, { th: 0, ph: stage.PH, zoom: 1, moved: false });
      for (let i = 0; i < 60; i++) stage.frame(world.frame(n2), 0.1);
    }
    return;
  }
  const area = shown ? roomy ? [0.3, Y(v.top + end + 16), 0.7, 1.02] : [0, 0.5, 1, 1] : [read2 && !strip ? X(read2.right) : 0, Y(strip ? read2.bottom : bar.bottom), side && side.width < v.width * 0.8 ? X(side.left) : 1, low ? Y(low) : 1];
  const key = [current?.lab.view?.() || "", stage.vw, stage.vh, side && 1, document.documentElement.className.includes("big")].join(), kept2 = current && ((current.fits ||= {})[wore] ||= {});
  if (kept2?.[key]) stage.fit = kept2[key];
  else {
    const gog = current && !wore && current.lab.hands.items.goggles, was2 = gog && gog.g.visible;
    if (gog) gog.g.visible = true;
    if (current) {
      for (const it of Object.values(current.lab.hands.items)) if (it.home && (it.g.visible || it.want !== void 0) && (!current.lab.counts || current.lab.counts(it.key))) {
        put.push([it.g, it.g.position.clone(), it.g.visible, it.g.scale.x]);
        it.g.position.copy(it.home);
        if (it.want !== void 0) {
          it.g.visible = true;
          it.g.scale.setScalar(1);
        }
      }
    }
    stage.fitTo([current ? current.group : home, elephant.group], f, area);
    for (const [g, p, v2, s] of put) {
      g.position.copy(p);
      g.visible = v2;
      g.scale.setScalar(s);
      g.updateMatrixWorld(true);
    }
    if (gog) gog.g.visible = was2;
    if (kept2) kept2[key] = stage.fit;
  }
  if (!jump) return;
  Object.assign(stage.view, { th: 0, ph: stage.PH, zoom: 1, moved: false });
  for (let i = 0; i < 60; i++) stage.frame(f, 0.1);
}
var asked = () => LABS.find((l) => "#" + l.id === location.hash);
var waiting = 0;
var wait = (on2) => {
  clearTimeout(waiting);
  $3("wait").hidden = true;
  if (on2) waiting = setTimeout(() => {
    $3("wait").hidden = false;
  }, 250);
};
var route = async () => {
  const l = asked();
  if (l && !l.build) {
    wait(true);
    try {
      await fetchLab(l);
    } catch {
      if (asked() === l) {
        wait(false);
        history.replaceState(null, "", "#");
        go("");
        talk("This experiment didn’t load. Check the connection and try again.");
      }
      return;
    }
    if (asked() !== l) return;
  }
  wait(false);
  go(location.hash.slice(1));
};
addEventListener("hashchange", async () => {
  await route();
  $3("title").focus({ preventScroll: true });
});
var wasNarrow = null;
stage.onSize.push((s) => {
  seat();
  if (s.narrow !== wasNarrow) {
    wasNarrow = s.narrow;
    current ? current.lab.layout(s.narrow) : hello && !hello.covered ? hello.layout(s.narrow) : layoutHome(s.narrow);
  }
  if (world) world.layout(s.narrow);
  hug();
  fit();
});
stage.resize();
function endHello() {
  hello?.dispose();
  hello = null;
  $3("word").className = "";
  $3("hello").classList.remove("go");
}
function skipHello() {
  endHello();
  store3.set("opened", true);
  sound4.hiss(0, 900);
  go("");
  $3("title").focus({ preventScroll: true });
}
$3("bGo").addEventListener("click", () => {
  if (!hello || hello.pressed) return;
  hello.press();
  $3("hello").classList.add("go");
});
$3("bSkip").addEventListener("click", skipHello);
$3("bOpen").addEventListener("click", () => {
  menu(false);
  if (location.hash.length > 1) history.replaceState(null, "", "#");
  if (hello) endHello();
  hello = createHello(stage, elephant);
  go("");
  $3("bGo").focus({ preventScroll: true });
});
function shut() {
  world.leave();
  if (world.group) {
    stage.scene.remove(world.group);
    world.group.traverse((o) => {
      o.geometry?.dispose();
    });
  }
  world = null;
  stage.classroom(true);
  current.group.visible = true;
  current.lab.layout(stage.narrow);
  elephant.wear(wasOn);
}
var wasOn = false;
function enter(id, now) {
  const go2 = () => {
    if (world) shut();
    {
      const l = current.lab;
      l.hands.cancel();
      l.hands.active = false;
      panel(false);
      for (const id2 of ["hand", "tip"]) $3(id2).style.opacity = 0;
      $3("marks").hidden = true;
      $3("bView").hidden = true;
    }
    wasOn = elephant.goggles;
    world = current.def.places.find((p) => p.id === id).make({ stage, elephant, best: current.lab.best?.() });
    if (world.group) {
      stage.scene.add(world.group);
      stage.dress(world.group);
    }
    current.group.visible = false;
    world.enter(stage.narrow);
    if (!world.own) world.layout(stage.narrow);
    stage.settle(3);
    paintUi();
    awayText();
    fit();
    if (world.own) world.enter(stage.narrow);
    for (let i = 0; i < 6; i++) frame(0.03, clock0 += 0.03, false);
    ($3("row").querySelector(".go") || $3("row").lastElementChild).focus({ preventScroll: true });
  };
  now ? go2() : veil(go2);
}
ui.places = () => scenes(true);
ui.ending = null;
var clock0 = 50;
function veil(f) {
  if (calm5 || self.labStop) return f();
  const v = $3("veil");
  v.className = "on";
  setTimeout(() => {
    try {
      f();
    } finally {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        v.className = "";
      }));
    }
  }, 260);
}
function backToLab(quick) {
  const was2 = !!world;
  if (world) shut();
  $3("marks").hidden = false;
  ui.note("");
  stage.lamp.visible = !!current.def.lamp;
  current.lab.hands.active = true;
  $3("live").hidden = false;
  readings();
  if (!quick) {
    fit(was2);
    refresh();
  }
}
var ending = createEnding({ onFilm: () => setFilm(true), onAnswer: (ok) => {
  if (ok) current?.lab.cheer?.();
}, onChange: (closed) => {
  dirty = true;
  if (current) paintUi();
  if (closed) $3("title").focus({ preventScroll: true });
} });
ui.ending = ending;
ui.film = (k) => {
  setFilm(true);
  if (k > 0 && film) toStep(k);
};
var awayButtons = () => {
  const m = world?.button(), back2 = { label: "Back to the lab", go: () => world ? veil(() => {
    backToLab();
    $3("title").focus({ preventScroll: true });
  }) : backToLab() };
  return !world ? [back2] : [back2, { label: "Another place", go: () => scenes(true) }, ...m ? [{ label: m.label, main: !m.quiet, go: () => {
    sound4.wake();
    m.go();
    refresh();
  } }] : []];
};
function awayText() {
  const st = world?.stats(), h = st ? st.map(([v, l]) => `<div><b>${tr3(v)}</b>${tr3(l)}</div>`).join("") : "";
  if (h !== stats) {
    stats = h;
    $3("live").innerHTML = h;
  }
  $3("live").hidden = !st;
  tell(tr3(world ? world.hint() : "Pick a place. What will be different there?"));
  {
    const s = world ? tr3("Pretend place, real science") : "";
    if (stepNow !== s || $3("step").hidden === !!s) {
      stepNow = s;
      $3("step").textContent = s;
      $3("step").hidden = !s;
    }
  }
}
var didWild = "";
function away(dt, t, render) {
  {
    const n2 = !!world?.night;
    if (n2 !== dark) document.documentElement.classList.toggle("day", !(dark = n2));
  }
  if (world) {
    const r = world.tick(dt, t);
    if (!world.own) {
      stage.frame(world.frame(stage.narrow), dt);
      elephant.tick(t, dt, r.wow, r.look);
    }
    const k = world.id + "|" + world.button()?.label;
    if (k !== didWild) {
      didWild = k;
      dirty = true;
    }
  } else {
    stage.frame(current.lab.frame(stage.narrow), dt);
    elephant.tick(t, dt, 0.3, stage.camera.position);
  }
  if (dirty) paintUi();
  awayText();
  aloud(dt);
  if (render) world?.own ? world.draw() : stage.draw();
}
{
  const cv = $3("gl"), at2 = (e) => {
    if (!world?.point || !e.isPrimary) return;
    const r = cv.getBoundingClientRect();
    world.point(e.clientX - r.left, e.clientY - r.top);
  };
  cv.addEventListener("pointerdown", at2);
  cv.addEventListener("pointermove", at2);
}
var sceneAt = {};
var after = null;
var scenesNow = () => {
  if (!current) return [];
  const L = scenesOf(current.def, current.lab), id = current.def.id, m = current.lab.state?.mode, here = showFilm ? L.find((s) => s.film) : world ? L.find((s) => s.place === world.id) : L.find((s) => s.lab === id && s.mode && s.mode === m) || L.find((s) => s.lab === id && s.is?.(current.lab.state)) || L.some((s) => s.lab === id && s.is) && L[0] || L.find((s) => s.lab === id && (s.mode || s.key === (sceneAt[id] || 0)));
  return L.map((s) => ({ ...s, on: s === here }));
};
function scenes(on2) {
  const D = $3("scenes"), box3 = $3("scL");
  if (!on2) {
    if (D.open) D.close();
    return;
  }
  if (!current || D.open) return;
  menu(false);
  panel(false);
  current.lab.hands.cancel();
  const L = scenesNow();
  box3.className = "n" + L.length;
  box3.replaceChildren(...L.map((s, i) => {
    const b = document.createElement("button"), im = document.createElement("img"), t = document.createElement("span"), n2 = document.createElement("span"), h = document.createElement("b"), e = document.createElement("em");
    b.className = "app";
    b.style.setProperty("--i", i);
    if (s.on) b.setAttribute("aria-current", "true");
    t.className = "tile";
    n2.className = "name";
    im.alt = "";
    im.width = 800;
    im.height = 500;
    setPic2(im, s.pic);
    h.textContent = tr3(s.title);
    e.textContent = tr3(s.blurb);
    n2.append(h, e);
    t.append(im, n2);
    if (s.on) {
      const y = document.createElement("span");
      y.className = "first";
      y.textContent = tr3("You are here");
      t.append(y);
    }
    b.append(t);
    b.addEventListener("click", () => {
      sound4.wake();
      if (s.on && !showFilm && !world) {
        scenes(false);
        return;
      }
      b.classList.add("go");
      box3.classList.add("gone");
      sound4.pop(520, 0.09, 1.6);
      setTimeout(() => {
        scenes(false);
        toScene(s);
      }, calm5 || self.labStop ? 0 : 240);
    });
    return b;
  }));
  D.showModal();
  {
    const c = $3("bScenes").getBoundingClientRect();
    for (const b of box3.children) {
      const q = b.getBoundingClientRect();
      b.style.setProperty("--dx", c.left + c.width / 2 - q.left - q.width / 2 + "px");
      b.style.setProperty("--dy", c.top + c.height / 2 - q.top - q.height / 2 + "px");
    }
  }
  box3.classList.add("fly");
  $3("bScenes").setAttribute("aria-expanded", "true");
  if (!calm5) L.slice(0, 7).forEach((_, i) => setTimeout(() => {
    if (D.open) sound4.note(392 * 2 ** ([0, 2, 4, 7, 9, 12, 14][i] / 12), 0.05, 0.5);
  }, 60 + i * 55));
  (box3.querySelector("[aria-current]") || box3.firstElementChild).focus({ preventScroll: true });
}
function drop(id) {
  const o = open[id];
  if (o) {
    if (current === o) {
      o.lab.hands.cancel();
      o.lab.hands.active = false;
      o.lab.leave?.();
      current = null;
    }
    stage.scene.remove(o.group);
    o.group.traverse((q) => {
      q.geometry?.dispose();
    });
    const i = recent.indexOf(o);
    if (i >= 0) recent.splice(i, 1);
    delete open[id];
  }
}
function toScene(s) {
  if (s.film && s.lab === current?.def.id) {
    setFilm(true);
    return;
  }
  const there = () => {
    if (s.place) {
      enter(s.place, true);
      return;
    }
    if (s.mode) {
      current.lab.toScene(s.mode);
    } else if (s.run) s.run(current.lab.debug);
    refresh();
  };
  if (s.lab !== current?.def.id) {
    after = { id: s.lab, f: there };
    if (!s.mode && !s.place) {
      sceneAt[s.lab] = s.key;
      drop(s.lab);
    }
    location.hash = s.lab;
    return;
  }
  veil(() => {
    if (showFilm) setFilm(false);
    if (world) backToLab(true);
    if (!s.mode && !s.place) {
      sceneAt[s.lab] = s.key;
      drop(s.lab);
      go(s.lab);
    }
    there();
    fit();
    $3("title").focus({ preventScroll: true });
  });
}
$3("bScenes").addEventListener("click", () => scenes(true));
$3("scX").addEventListener("click", () => scenes(false));
$3("scenes").addEventListener("close", () => {
  $3("bScenes").setAttribute("aria-expanded", "false");
  $3("scL").className = "";
});
$3("scenes").addEventListener("click", (e) => {
  if (!e.target.closest(".app,#scX")) scenes(false);
});
var eye = V4(0, 0, 0);
var stats = "";
var said = "";
var quietFor = 0;
var stepNow = "";
var helpNow = "";
var dark = false;
var reel = 0;
var wore = false;
function steps(lab) {
  const q = showFilm ? [film.i + 1, film.n] : sure ? null : lab.step?.(), less = !showFilm && wore && !lab.noGoggles && !q?.[2] ? 1 : 0, s = q ? tr3(`Step ${Math.max(1, q[0] - less)} of ${q[1] - less}`) : "";
  if (s !== stepNow || $3("step").hidden === !!s) {
    stepNow = s;
    $3("step").textContent = s;
    $3("step").hidden = !s;
  }
}
var tell = (s) => {
  const e = $3("say");
  if (e.textContent !== s) {
    e.textContent = s;
    e.className = s.length > (stage.narrow ? 90 : 120) ? "long" : "";
    hug();
  }
};
function aloud(dt) {
  const s = $3("say").textContent;
  if (s !== said) {
    said = s;
    quietFor = 0.55;
  } else if (quietFor > 0 && (quietFor -= dt) <= 0 && voice.auto && sound4.on) voice.say(s, lang.id);
}
function readings() {
  const lab = current.lab, st = lab.stats(), h = st ? st.map(([v, l]) => `<div><b${v.length > 7 || /[ა-ჰ]{6}/.test(tr3(v)) ? ' class="w"' : ""}>${tr3(v)}</b>${tr3(l)}</div>`).join("") : "";
  if (h !== stats) {
    stats = h;
    $3("live").innerHTML = h;
  }
  $3("live").hidden = !st;
}
function frame(dt, t, render = true) {
  if (ui.left > 0) {
    ui.left -= dt;
    if (ui.left <= 0) ui.text = "";
  }
  if (hello) {
    if (hello.covered && !hello.moved) {
      hello.moved = true;
      store3.set("opened", true);
      hello.group.visible = false;
      elephant.wear(false);
      go("");
      hello.wall.place();
      hello.wall.drop();
      $3("word").className = "off";
    }
    if (hello.title && !$3("word").className) $3("word").className = "on";
    hello.tick(dt, t);
    if (hello.gone) {
      endHello();
      refresh();
    }
  }
  if (hello && !hello.covered) {
    if (!dark) document.documentElement.classList.toggle("day", !(dark = true));
    stage.frame(hello.frame(stage.narrow), dt);
    elephant.tick(t, dt, hello.wow, hello.look);
    if (dirty) paintUi();
    if (render) stage.draw();
    return;
  }
  if (!current) {
    names.hide();
    if (!dark) document.documentElement.classList.toggle("day", !(dark = true));
    if (hello) {
      stage.frame(homeFrame(stage.narrow), dt);
      elephant.tick(t, dt, 0, eye.copy(stage.camera.position));
    }
    if (dirty) paintUi();
    if (render && hello) stage.draw();
    return;
  }
  const lab = current.lab;
  if (!world && !showFilm) {
    ending.set(lab.finish?.() || null);
    ending.tick(dt);
  }
  const night = !showFilm && stage.dimNow > 0.7;
  if (night !== dark) document.documentElement.classList.toggle("day", !(dark = night));
  if (showFilm) {
    names.hide();
    reel += dt;
    {
      const v2 = $3("view").getBoundingClientRect(), d = $3("dock").getBoundingClientRect(), b = $3(stage.narrow ? "views" : "bar").getBoundingClientRect();
      film.room = [(b.bottom - v2.top + 8) / v2.height, (d.top - v2.top - 6) / v2.height];
      if (film.engine.low && !$3("how").hidden) $3("how").style.bottom = `${v2.bottom - d.top + 10}px`;
    }
    film.tick(dt, reel);
    tell(tr3(film.text()));
    steps(lab);
    aloud(dt);
    $3("live").hidden = true;
    if (dirty) paintUi();
    {
      const c = $3("track").children;
      for (let i = 0; i < c.length; i++) {
        const w = i < film.i ? 100 : i > film.i ? 0 : film.part * 100 | 0;
        if (c[i].w !== w) {
          c[i].w = w;
          c[i].firstChild.firstChild.style.width = w + "%";
        }
      }
    }
    $3("row").lastElementChild?.classList.toggle("ready", film.waiting && !calm5);
    if (naming > 0 && (naming -= dt) <= 0) $3("tip").style.opacity = 0;
    if (render) film.draw();
    return;
  }
  if (world) {
    names.hide();
    away(dt, t, render);
    return;
  }
  if (lab.own) {
    names.hide();
    lab.tick(dt, t);
    if (dirty) paintUi();
  } else {
    const r = lab.tick(dt, t), f = lab.frame(stage.narrow);
    stage.frame(f, dt);
    elephant.tick(t, dt * (r.slow ?? 1), r.wow, r.look);
    lab.hands.helpers(dt, r.quiet);
    if (lab.state?.phase === "done" || !$3("end").hidden) names.hide();
    else {
      const H = lab.hands, tp = $3("tip");
      names.show(current.def.id, lab.state?.mode || "all", H.items, stage, { held: H.held || H.busy, tip: tp.style.opacity === "1" ? tp.firstChild.textContent : "" }, current.group);
    }
  }
  if (dirty) paintUi();
  {
    const h = lab.hands, k = (h.chosen?.key || "") + "|" + (h.offer?.key || "") + "|" + !!lab.restart?.() + "|" + lab.step?.()?.[0];
    if (k !== helpNow) {
      helpNow = k;
      paintUi();
    }
  }
  tell(line(lab));
  steps(lab);
  aloud(dt);
  const v = stage.view, off = v.moved && (Math.abs(v.th) + Math.abs(v.ph - stage.PH) > 0.16 || Math.abs(v.zoom - 1) > 0.1);
  if ($3("bView").hidden === off && !lab.hands.touching) $3("bView").hidden = !off;
  $3("bHelp").classList.toggle("nudge", lab.hands.idle > 14 && !lab.hands.offer && !calm5);
  readings();
  if (render) lab.own ? lab.draw() : stage.draw();
}
var idle = () => {
  if (navigator.connection?.saveData || self.labStop || stage.quality > 2) return;
  const next = () => {
    const l = !current && !hello && [...$3("cards").querySelectorAll(".app")].slice(0, 10).map((e) => LABS.find((l2) => "#" + l2.id === e.hash)).find((l2) => l2 && !l2.build && !l2.missed);
    if (l) fetchLab(l).catch(() => {
      l.missed = true;
    });
    setTimeout(() => quiet(1500, next), l ? 400 : 4e3);
  };
  quiet(2500, next);
};
ui.refit = () => {
  if (current && !world) fit(false);
};
self.lab = { T: T4, frame, stage, elephant, ui, ending, scenes, scenesNow, toScene, openWild: () => scenes(true), enter, backToLab, get world() {
  return world;
}, get hello() {
  return hello;
}, get cur() {
  return current?.lab;
}, setFilm, film: () => film, stop: !!self.labStop, V: V4 };
var last = 0;
var clock = 4;
var loop = (now) => {
  if (!current && !hello) {
    running = false;
    return;
  }
  requestAnimationFrame(loop);
  const raw = now - last;
  last = now;
  if (self.lab.stop || $3("scenes").open || $3("note").open || document.documentElement.classList.contains("cover")) return;
  const dt = Math.min(hello ? 0.09 : 0.034, raw / 1e3 || 0.016);
  clock += dt;
  stage.watch(raw);
  frame(dt, clock);
};
function wake() {
  if (running || !current && !hello || self.labStop) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(loop);
}
await route();
paintUi();
for (let i = 0; i < 10; i++) frame(0.1, i * 0.1, false);
if (current || hello) {
  if (!document.documentElement.classList.contains("cover")) frame(0.016, 4);
} else quiet(1200, () => {
  if (!current) stage.warm().catch(() => {
  });
});
idle();
wake();
