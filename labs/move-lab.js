// app/labs/move-lab.js
import * as T2 from "three";
import { clamp as clamp2, mix as mix2, damp } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { label } from "../core/rice.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { playSet, matte as matte2, wood as wood2 } from "../core/play.js";
import { flesh as flesh2, metal } from "../core/hero.js";
import { lump as lump2 } from "../core/torso.js";

// app/core/bones.js
import * as T from "three";
import { V, clamp, mix, ease, calm } from "../core/util.js";
import { mesh, box } from "../core/kit.js";
import { makeStory } from "../core/story.js";
import { flesh } from "../core/hero.js";
import { lathe, wood, matte } from "../core/play.js";
import { sweep, lump } from "../core/torso.js";
var B = (hex = "#f1e6cc") => flesh(hex, { deep: "#a8916a", gloss: 0.45, sss: 0.7, bump: 0.25, rim: "#ffffff" });
var long = (a, b, r, m, g, k = 0.9) => mesh(sweep([a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5), mix(a[2] || 0, b[2] || 0, 0.5) + 0.02], b], (u) => r * (1 + k * (Math.exp(-((u / 0.11) ** 2)) + Math.exp(-(((1 - u) / 0.11) ** 2)))), { seg: 40, round: 16 }), m, 0, 0, 0, g);
var SLOT = { skull: [0, 5.05], ribs: [0, 3.86], spine: [0, 3.3], hips: [0, 2.62], upper: [-0.86, 3.75], fore: [-1.05, 2.62], thigh: [-0.36, 1.85], shin: [-0.38, 0.75] };
var PIECE = {
  // each returns a group in the coordinates of the whole skeleton (feet at y = 0). sides: which of the two sides
  skull(m) {
    const g = new T.Group(), d = matte("#2b2320", { gloss: 0 });
    mesh(lump(0.46, 0.5, 0.5, (x, y, z) => [x * (y < -0.3 ? 1 - (-0.3 - y) * 0.5 : 1), y, z]), m, 0, 5.18, 0, g);
    mesh(lump(0.28, 0.24, 0.28), m, 0, 4.76, 0.12, g);
    mesh(lump(0.3, 0.13, 0.27), m, 0, 4.6, 0.1, g);
    for (const k of [-1, 1]) mesh(lump(0.125, 0.12, 0.08), d, k * 0.175, 5.02, 0.42, g);
    mesh(new T.ConeGeometry(0.06, 0.13, 3), d, 0, 4.86, 0.4, g);
    mesh(box(0.3, 0.015, 0.03, 5e-3), d, 0, 4.665, 0.375, g);
    for (let i = -3; i < 4; i++) mesh(box(0.01, 0.09, 0.02, 3e-3), d, i * 0.042, 4.668, 0.375, g);
    return g;
  },
  ribs(m) {
    const g = new T.Group();
    for (let i = 0; i < 8; i++) {
      const y = 4.32 - i * 0.155, w = [0.36, 0.5, 0.58, 0.63, 0.65, 0.64, 0.6, 0.52][i], d = 0.34;
      for (const k of [-1, 1]) mesh(sweep([[k * 0.08, y + 0.1, -0.2], [k * w * 0.8, y + 0.06, -0.22], [k * w, y - 0.06, 0.04], [k * w * 0.72, y - 0.2, d * 0.9], [k * (i < 6 ? 0.08 : 0.3), y - 0.22 + i * 0.045, d]], 0.036, { seg: 34, round: 10 }), m, 0, 0, 0, g);
    }
    mesh(lump(0.085, 0.46, 0.05), m, 0, 3.92, 0.35, g);
    for (const k of [-1, 1]) mesh(sweep([[k * 0.06, 4.36, 0.3], [k * 0.36, 4.44, 0.18], [k * 0.72, 4.36, 0.02]], 0.042, { seg: 24, round: 10 }), m, 0, 0, 0, g);
    return g;
  },
  spine(m) {
    const g = new T.Group();
    for (let i = 0; i < 15; i++) {
      const y = 2.7 + i * 0.128, z = -0.24 + 0.05 * Math.sin(i * 0.55);
      mesh(box(0.2 - i * 4e-3, 0.1, 0.2, 0.03), m, 0, y, z, g);
      for (const k of [-1, 1]) mesh(lump(0.09, 0.028, 0.04), m, k * 0.13, y, z - 0.05, g);
    }
    return g;
  },
  hips(m) {
    const g = new T.Group();
    for (const k of [-1, 1]) {
      const q = mesh(lump(0.3, 0.36, 0.12, (x, y, z) => [x, y, z + 0.5 * x * x * k * 0]), m, k * 0.3, 2.66, -0.04, g);
      q.rotation.z = -k * 0.55;
      q.rotation.y = -k * 0.5;
      mesh(new T.TorusGeometry(0.135, 0.055, 12, 30), m, k * 0.19, 2.3, 0.08, g);
      mesh(lump(0.13, 0.13, 0.12), m, k * 0.4, 2.42, 0.02, g);
    }
    mesh(lump(0.17, 0.28, 0.1), m, 0, 2.62, -0.18, g);
    return g;
  },
  upper(m, s = [-1, 1]) {
    const g = new T.Group();
    for (const k of s) {
      long([k * 0.8, 4.28, 0], [k * 0.92, 3.18, 0], 0.062, m, g);
      mesh(lump(0.12, 0.12, 0.12), m, k * 0.77, 4.28, 0, g);
    }
    return g;
  },
  fore(m, s = [-1, 1]) {
    const g = new T.Group();
    for (const k of s) {
      long([k * 0.89, 3.1, 0.02], [k * 1.02, 2.22, 0.05], 0.04, m, g);
      long([k * 0.98, 3.1, -0.04], [k * 1.14, 2.22, 0.02], 0.036, m, g);
      mesh(lump(0.12, 0.07, 0.06), m, k * 1.09, 2.12, 0.04, g);
      for (let i = 0; i < 4; i++) {
        const x = k * (1.01 + i * 0.058);
        long([x, 2.05, 0.05], [x + k * 0.012 * (i - 1), 1.85, 0.06], 0.017, m, g);
        long([x + k * 0.012 * (i - 1), 1.83, 0.06], [x + k * 0.02 * (i - 1), 1.68, 0.07], 0.014, m, g);
        long([x + k * 0.02 * (i - 1), 1.665, 0.07], [x + k * 0.026 * (i - 1), 1.56, 0.07], 0.012, m, g);
      }
      long([k * 0.98, 2.1, 0.08], [k * 0.86, 1.93, 0.12], 0.018, m, g);
      long([k * 0.855, 1.92, 0.12], [k * 0.82, 1.8, 0.13], 0.015, m, g);
    }
    return g;
  },
  thigh(m, s = [-1, 1]) {
    const g = new T.Group();
    for (const k of s) {
      long([k * 0.5, 2.38, 0], [k * 0.36, 1.3, 0.02], 0.078, m, g);
      mesh(lump(0.115, 0.115, 0.115), m, k * 0.39, 2.44, 0.03, g);
    }
    return g;
  },
  shin(m, s = [-1, 1]) {
    const g = new T.Group();
    for (const k of s) {
      mesh(lump(0.09, 0.1, 0.05), m, k * 0.36, 1.24, 0.15, g);
      long([k * 0.35, 1.16, 0], [k * 0.37, 0.22, 0], 0.066, m, g);
      long([k * 0.47, 1.1, -0.05], [k * 0.46, 0.24, -0.03], 0.032, m, g);
      mesh(lump(0.11, 0.09, 0.17), m, k * 0.4, 0.12, 0.02, g);
      for (let i = 0; i < 5; i++) long([k * (0.31 + i * 0.045), 0.1, 0.16], [k * (0.29 + i * 0.062), 0.05, 0.52 - i * 0.03], 0.02, m, g);
    }
    return g;
  }
};
function makeSkeleton(parent, hex) {
  const m = B(hex), g = new T.Group(), P = {};
  for (const k in PIECE) {
    if (["upper", "fore", "thigh", "shin"].includes(k)) {
      P[k] = PIECE[k](m, [-1]);
      P[k + "R"] = PIECE[k](m, [1]);
      g.add(P[k], P[k + "R"]);
    } else g.add(P[k] = PIECE[k](m));
  }
  parent?.add(g);
  return { g, P, m, on(k, v) {
    P[k].visible = v;
    if (P[k + "R"]) P[k + "R"].visible = v;
  }, turn(k, py, ax, a, px = 0, pz = 0) {
    const o = P[k];
    o.rotation.set(0, 0, 0);
    o.rotation[ax] = a;
    const v = V(px, py, pz).applyEuler(o.rotation);
    o.position.set(px - v.x, py - v.y, pz - v.z);
  }, rest() {
    for (const k in P) {
      P[k].rotation.set(0, 0, 0);
      P[k].position.set(0, 0, 0);
    }
  } };
}
function makeBoardB(parent, w = 3.9, h = 6, hex = "#1d4b5c") {
  const g = new T.Group();
  mesh(box(w, h, 0.14, 0.12), flesh(hex, { gloss: 0.1, sss: 0.1 }), 0, h / 2 + 0.12, -0.62, g);
  mesh(box(w + 0.22, h + 0.22, 0.1, 0.14), wood(), 0, h / 2 + 0.12, -0.7, g);
  mesh(box(1.8, 0.12, 1.3, 0.05), wood(), 0, 0.06, -0.3, g);
  parent?.add(g);
  return g;
}
function makeGhost(parent) {
  const m = new T.MeshBasicMaterial({ color: "#4f9bb5", transparent: true, opacity: 0.42, toneMapped: false, depthWrite: false }), P = {};
  for (const k in PIECE) {
    P[k] = PIECE[k](m);
    P[k].traverse((o) => {
      o.castShadow = false;
      o.material = m;
    });
    parent.add(P[k]);
  }
  return P;
}
function makeJoint(kind, parent) {
  const g = new T.Group(), m = B(), st = matte("#2f86de", { gloss: 0.6 }), up = new T.Group();
  mesh(lathe([[0, 0], [0.72, 0], [0.74, 0.08], [0.4, 0.16], [0, 0.16]]), wood(), 0, 0, 0, g);
  g.add(up);
  if (kind === "hinge") {
    long([0, 0.14, 0], [0, 1, 0], 0.13, m, g, 0.5);
    for (const z of [-0.2, 0.2]) mesh(new T.CylinderGeometry(0.2, 0.2, 0.1, 32).rotateX(Math.PI / 2), m, 0, 1.12, z, g);
    mesh(new T.CylinderGeometry(0.075, 0.075, 0.62, 24).rotateX(Math.PI / 2), st, 0, 1.12, 0, g);
    up.position.y = 1.12;
    mesh(new T.CylinderGeometry(0.21, 0.21, 0.24, 32).rotateX(Math.PI / 2), m, 0, 0, 0, up);
    long([0, 0.1, 0], [0, 1.15, 0], 0.11, m, up, 0.5);
  } else if (kind === "ball") {
    long([0, 0.14, 0], [0, 0.8, 0], 0.13, m, g, 0.4);
    mesh(lathe([[0, 0.72], [0.2, 0.74], [0.37, 0.9], [0.42, 1.1], [0.37, 1.1], [0.31, 0.95], [0.15, 0.84], [0, 0.83]], 48), st, 0, 0, 0, g);
    up.position.y = 1.14;
    mesh(lump(0.29, 0.29, 0.29), m, 0, 0, 0, up);
    long([0, 0.2, 0], [0, 1.25, 0], 0.1, m, up, 0.4);
  } else {
    long([0, 0.14, 0], [0, 1.65, 0], 0.11, m, g, 0.3);
    up.position.y = 1.12;
    mesh(new T.TorusGeometry(0.24, 0.1, 18, 44).rotateX(Math.PI / 2), st, 0, 0, 0, up);
    long([0.3, 0, 0], [1.05, 0.28, 0], 0.085, m, up, 0.5);
    mesh(lump(0.14, 0.14, 0.14), m, 1.08, 0.3, 0, up);
  }
  parent?.add(g);
  return { g, set(a, t = 0) {
    up.rotation.set(0, 0, 0);
    if (kind === "hinge") up.rotation.z = -a * 0.9;
    else if (kind === "ball") {
      up.rotation.z = Math.sin(t * 1.7) * 0.62 * Math.abs(a);
      up.rotation.x = Math.cos(t * 1.7) * 0.62 * Math.abs(a);
    } else up.rotation.y = a * 1.3;
  } };
}
function makeBigArm(parent) {
  const g = new T.Group(), m = B(), fo = new T.Group(), mk = (hex) => {
    const q = new T.Group(), me = flesh(hex, { deep: "#7a1c18", grain: ["#e8877a", [1.2, 8, 1]], gloss: 0.5, sss: 1, bump: 0.4 }), a = mesh(sweep([...Array(9)].map((_, i) => [0, i / 8, 0]), (u) => 0.055 + 0.27 * Math.sin(clamp((u - 0.1) / 0.8, 0, 1) * Math.PI) ** 1.1, { seg: 60, round: 26 }), me, 0, 0, 0, q);
    g.add(q);
    return { q, a, me };
  }, bi = mk("#c8403c"), tr = mk("#d4604a"), S = V(), D = V(0, 1, 0);
  g.add(fo);
  long([0, 0, 0], [0, 2.55, 0], 0.155, m, g, 0.7);
  mesh(lump(0.32, 0.32, 0.3), m, 0.08, 2.62, 0, g);
  mesh(lump(0.55, 0.24, 0.3), m, -0.38, 2.86, 0, g);
  long([0, 0, 0.07], [2.35, 0.02, 0.08], 0.1, m, fo, 0.7);
  long([-0.26, -0.04, -0.08], [2.35, -0.02, -0.1], 0.09, m, fo, 0.7);
  mesh(lump(0.17, 0.15, 0.16), m, -0.24, -0.02, -0.04, fo);
  mesh(lump(0.2, 0.2, 0.14), m, 2.55, 0, 0, fo);
  for (let i = 0; i < 4; i++) {
    const y = 0.15 - i * 0.1;
    long([2.7, y, 0.02], [3.02, y * 1.15, 0.03], 0.042, m, fo);
    long([3.05, y * 1.15, 0.03], [3.27, y * 1.1, 0.08], 0.036, m, fo);
  }
  long([2.6, 0.2, 0.06], [2.82, 0.42, 0.12], 0.045, m, fo);
  parent?.add(g);
  const put = (o, ax, ay, bx, by, p) => {
    S.set(bx - ax, by - ay, 0);
    const L = S.length();
    o.q.position.set(ax, ay, 0.12);
    o.q.quaternion.setFromUnitVectors(D, S.normalize());
    const th = clamp(1.65 / L, 0.7, 1.5) * (1 + 0.08 * p);
    o.a.scale.set(th, L, th);
    o.me.uniforms.glow.value = p * 0.28;
  };
  return { g, fo, set(deg, b, t_) {
    const a = (deg - 90) * Math.PI / 180;
    fo.rotation.z = a;
    const c = Math.cos(a), s = Math.sin(a);
    put(bi, 0.44 * c, 0.44 * s + 0.05, 0.24, 2.55, b);
    put(tr, -0.3 * c, -0.3 * s, -0.22, 2.45, t_);
  }, hand(deg) {
    const a = (deg - 90) * Math.PI / 180;
    return [2.95 * Math.cos(a), 2.95 * Math.sin(a)];
  } };
}
var createBonesFilm = makeStory([
  (k) => {
    k.title("206 bones hold you up");
    const g = k.add(new T.Group()), bd = makeBoardB(g, 3.9, 6, "#5b96ab"), s = makeSkeleton(g);
    k.tag(g, "Skull", "protects the brain", [0.3, 5.2], [3.6, 5.2], 0.6, "#2f86de", { tallTo: [2, 5.4] });
    k.tag(g, "Ribs", "protect heart and lungs", [-0.5, 3.9], [-3.7, 4.2], 2, "#e0705e", { tallTo: [-2, 4.1] });
    k.tag(g, "Backbone", "keeps you upright", [0.08, 3], [3.8, 3], 3.4, "#e0a01e", { tallTo: [2, 2.9] });
    k.tag(g, "Thigh bone", "the longest and strongest", [-0.42, 1.7], [-3.8, 1.6], 4.8, "#4fa62a", { tallTo: [-1.9, 1.5] });
    return (u, t) => {
      const c = k.tall ? 0.98 : 0.92;
      g.scale.setScalar(c);
      g.position.set(0, k.tall ? -3.2 : -2.95, 0);
      s.g.rotation.y = Math.sin(t * 0.7) * 0.25;
      bd.visible = true;
    };
  },
  (k) => {
    k.title("Three kinds of joints");
    const g = k.add(new T.Group()), J = ["hinge", "ball", "pivot"].map((n, i) => {
      const j = makeJoint(n, g);
      return { j, n: k.note(g, ["Hinge: knee", "Ball: shoulder", "Pivot: neck"][i], 0, 0, 0.4 + i, 1, ["#e0705e", "#2f86de", "#4fa62a"][i]) };
    }), bd = mesh(box(13.2, 4, 0.1, 0.2), flesh("#5b96ab", { gloss: 0.1, sss: 0.1 }), 0, 0.35, -1.2, g);
    bd.castShadow = false;
    return (u, t) => {
      const w = k.tall;
      bd.scale.set(w ? 0.72 : 1, w ? 1.9 : 1, 1);
      bd.position.y = w ? 0 : 0.35;
      J.forEach((q, i) => {
        const x = w ? -0.6 : (i - 1) * 4.1, y = w ? 1.55 - i * 2.35 : -1.35;
        q.j.g.position.set(x, y, 0);
        q.j.g.scale.setScalar(w ? 0.78 : 1.2);
        q.j.set(Math.sin(t * 1.7), t);
        q.n.to = w ? [x + 1.9, y + 0.5] : [x, -2.15];
      });
    };
  },
  (k) => {
    k.title("Muscles can only pull");
    const g = k.add(new T.Group()), a = makeBigArm(g), bd = mesh(box(8.6, 5.3, 0.1, 0.2), flesh("#5b96ab", { gloss: 0.1, sss: 0.1 }), 0, 0, -1.2, g);
    bd.castShadow = false;
    k.tag(g, "Biceps", "pulls: the arm bends", [-0.75, 0.7], [3.9, 1.6], 0.8, "#c8403c", { tallTo: [1.7, 2.6] });
    k.tag(g, "Triceps", "pulls: the arm gets straight", [-1.55, 0.3], [-4.1, 0.2], 3, "#d4604a", { tallTo: [-1.5, -2.6] });
    return (u, t) => {
      const w = k.tall;
      g.scale.setScalar(w ? 0.86 : 0.9);
      g.position.y = w ? 0 : -0.32;
      bd.scale.x = w ? 0.82 : 1;
      const v = Math.sin(u * 1);
      a.g.position.set(-1.2, -0.55, 0);
      a.set(85 + 48 * v, clamp(Math.cos(u) * 1.6, 0, 1), clamp(-Math.cos(u) * 1.6, 0, 1));
      void t;
    };
  }
]);

// app/labs/move-lab.js
var { BONES, BABY, PIECES, KIND, JOINTS, NEAR, FAR, pull } = /* @__PURE__ */ (() => {
  const BONES2 = 206, BABY2 = 270;
  const PIECES2 = [["skull", "Skull"], ["ribs", "Ribs"], ["spine", "Backbone"], ["hips", "Hip bone"], ["upper", "Upper arm"], ["fore", "Forearm and hand"], ["thigh", "Thigh bone"], ["shin", "Shin and foot"]];
  const KIND2 = { hinge: ["Hinge", "opens and closes like a door"], ball: ["Ball and cup", "turns in every direction"], pivot: ["Turning ring", "turns round like a key"] };
  const JOINTS2 = [["Knee", "hinge", "You kick a ball."], ["Elbow", "hinge", "You lift a cup."], ["Shoulder", "ball", "You wave to a friend."], ["Hip", "ball", "You do the splits."], ["Neck", "pivot", "You shake your head: no!"], ["Forearm", "pivot", "You turn a key."], ["Finger", "hinge", "You press a button."], ["Ankle", "hinge", "You stand on tiptoe."]];
  const NEAR2 = 4, FAR2 = 32, pull2 = (kg) => kg * FAR2 / NEAR2;
  return { BONES: BONES2, BABY: BABY2, PIECES: PIECES2, KIND: KIND2, JOINTS: JOINTS2, NEAR: NEAR2, FAR: FAR2, pull: pull2 };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>Bones hold, joints let them move, and muscles pull, always in pairs.</p></div>
<div><h3>How the rounds work</h3><p><b>Bone puzzle:</b> eight pieces, one skeleton. The clock runs, and every wrong place costs five seconds.</p><p><b>Hinge, ball or pivot?</b> Eight movements and three machines.</p><p><b>Two muscles, one arm:</b> pick as many apples as you can in 40 seconds. To go back, you need the other muscle.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Feel your own arm:</b> put a hand on the upper arm, bend, then press down on the table. Which side gets hard?</li><li><b>Hold a pencil in your fist</b> without using the thumb. Now write your name.</li><li><b>Walk without bending</b> your knees for one minute.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does a baby have more bones than a grown-up?</li><li>What would you be without joints?</li><li>Why does the biceps have to pull much harder than the bag weighs?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Use a skeleton model or chicken bones that were boiled well. Wash your hands afterwards. Lift only light things, and keep the back straight. Some pupils cannot make every movement: let them choose the joint that they show.</p></div>
<div><h3>Where it fits</h3><p>Grade 4: inner parts of animals and what they are for (NGSS 4-LS1-1). Middle school: organ systems work together (MS-LS1-3). High school: systems (HS-LS1-2). In Georgia: skeleton and muscles in the exam programme. It also fits levers in physics.</p></div>
<div><h3>What is real and what is simplified</h3><p>A grown-up has about ${BONES} bones, a newborn baby about ${BABY} to 300: many grow together. Our puzzle joins them into eight pieces and leaves many out, such as the shoulder blades. There are more kinds of joints than three. The thumb has a saddle joint, and the neck turns with a pivot but also bends. In a real arm several muscles bend the elbow, not only the biceps. The lever is ${NEAR} centimetres against about ${FAR}, so the muscles pull about ${FAR / NEAR} times harder than the weight in the hand; the weight of the arm itself is left out.</p></div>`;
var LEARNED = ["The skeleton holds you up and protects brain, heart and lungs.", "Hinge, ball and pivot joints allow different movements.", "A muscle can only pull. So every joint needs at least two of them."];
var ASK = [{ q: "What do the ribs do?", right: "They protect heart and lungs", wrong: ["They hold the head", "They digest food"], why: "They form a cage around the softest and most important parts." }, { q: "Why can the shoulder move more than the knee?", right: "It is a ball joint", wrong: ["It has more muscles", "It is higher up"], why: "A ball in a cup turns in every direction. A hinge moves only one way." }, { q: "The biceps bent your arm. How does it get straight again?", right: "The triceps pulls on the other side", wrong: ["The biceps pushes it back", "The bone springs back"], why: "Muscles cannot push. That is why they work in pairs." }];
var X0 = -0.75;
var SKS = 0.985;
var HOME = { skull: [-5.2, 0.9], ribs: [-4, 0.95], spine: [-3.15, 1.05], hips: [-5, 0.55], upper: [1.75, 0.6], fore: [2.55, 0.82], thigh: [3.4, 0.6], shin: [4.2, 0.62] };
var SEC = 40;
var AX = -2.5;
var AY = 3.35;
var AS = 0.9;
var JX = [0.85, 2.1, 3.35];
var JK = ["hinge", "ball", "pivot"];
var RING = { Knee: [0.36, 1.24], Elbow: [0.93, 3.14], Shoulder: [0.77, 4.28], Hip: [0.4, 2.42], Neck: [0, 4.48], Forearm: [1, 2.7], Finger: [1.1, 1.8], Ankle: [0.4, 0.22] };
var move_lab_default = kitLab({
  id: "move",
  sunny: true,
  title: "Move it",
  blurb: "Build a skeleton, then make it move.",
  topic: "Bones, joints, muscles",
  subject: "Biology",
  steps: 2,
  notes,
  learned: LEARNED,
  film: { create: createBonesFilm, at: [10, 20], end: 31, captions: [[0, "Your skeleton holds you up. The skull protects the brain, the ribs protect heart and lungs. The thigh bone is the longest and strongest."], [10, "Bones meet in joints. The knee is a hinge, the shoulder is a ball in a cup, and in the neck one bone turns around another."], [20, "A muscle can pull, but never push. So there are always two: the biceps bends the arm, and the triceps pulls it straight again."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["puzzle", "joint", "arm"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.6, lift: 3.05, bounds: [11, 5.9, 3.05], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K, X = playSet(c, K), { rg } = X;
    void rg;
    const body = new T2.Group(), bd = makeBoardB(body), gh = makeGhost(body), sk = makeSkeleton(body), bone = sk.m;
    body.position.set(X0, 0.1, -0.1);
    body.scale.setScalar(SKS);
    void bd;
    const it = PIECES.map(([k, name]) => {
      const g = new T2.Group(), m = PIECE[k](bone, [-1]), [sx, sy] = SLOT[k];
      m.position.set(-sx, -sy, 0);
      g.add(m);
      g.userData = { mouth: 0, hit: [k === "ribs" ? 1.2 : 0.8, { spine: 2, fore: 1.6, upper: 1.3, thigh: 1.3, shin: 1.3 }[k] || 1] };
      const q = H.add("b_" + k, g, { kind: "drop", name, contact: false, quiet: true, mouth: 0 });
      q.k = k;
      return q;
    });
    const J = JK.map((k, i) => {
      const j = makeJoint(k, G.joint), l = label(0.42, 460, 88);
      j.g.position.set(JX[i], 1.55, 0.4);
      j.g.scale.setScalar(1.05);
      l.position.set(JX[i], 1.12, 1.2);
      l.say(KIND[k][0]);
      G.joint.add(l);
      return j;
    }), jb = mesh2(box2(4.1, 0.16, 1.3, 0.06), wood2(), 2.1, 1.46, 0.4, G.joint), back = mesh2(box2(4.1, 2.9, 0.1, 0.12), flesh2("#1d4b5c", { deep: "#0d2a36", gloss: 0.1, sss: 0.1 }), 2.1, 2.95, -0.4, G.joint), jl = [0.3, 3.9].map((x) => mesh2(box2(0.18, 1.4, 0.9, 0.05), wood2(), x, 0.7, 0.4, G.joint)), ring = mesh2(new T2.TorusGeometry(0.27, 0.05, 12, 44), new T2.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false, depthTest: false, transparent: true }), 0, 0, 0.7, G.joint), jh = JK.map((k, i) => {
      const g = new T2.Group();
      g.userData = { mouth: 0.5, hit: [1.2, 2.4] };
      const q = H.add("j_" + k, g, { kind: "tap", name: KIND[k][0], contact: false, quiet: true });
      q.x_ = JX[i];
      return q;
    });
    ring.renderOrder = 12;
    ring.castShadow = false;
    void jb;
    void back;
    void jl;
    const arm = makeBigArm(G.arm), ab = mesh2(box2(8.4, 6, 0.14, 0.12), flesh2("#1d4b5c", { deep: "#0d2a36", gloss: 0.1, sss: 0.1 }), -0.75, 3.15, -1.1, G.arm), af = mesh2(box2(8.7, 6.2, 0.1, 0.14), wood2(), -0.75, 3.15, -1.2, G.arm), ap = new T2.Group(), wt = new T2.Group(), tm = label(0.55, 420, 90), fl = [label(0.46, 1e3, 88), label(0.46, 1e3, 88)];
    arm.g.position.set(AX, AY, 0);
    arm.g.scale.setScalar(AS);
    void ab;
    void af;
    {
      mesh2(lump2(0.3, 0.28, 0.3, (x, y, z) => [x, y - 0.18 * Math.exp(-(x * x + z * z) * 9) * Math.sign(y), z]), flesh2("#d8322f", { gloss: 1, grain: ["#e8a13a", [1.5, 0.6, 1]] }), 0, 0, 0, ap);
      mesh2(new T2.CylinderGeometry(0.022, 0.03, 0.2, 10), matte2("#5a3a1c"), 0.02, 0.34, 0, ap);
      const lf = mesh2(lump2(0.14, 0.03, 0.07), flesh2("#5fae3c"), 0.14, 0.38, 0, ap);
      lf.rotation.z = 0.4;
      mesh2(lump2(0.34, 0.3, 0.34), metal("#5a636e", { rough: 0.7 }), 0, 0, 0, wt);
      mesh2(new T2.TorusGeometry(0.13, 0.04, 12, 28), metal("#5a636e", { rough: 0.7 }), 0, 0.36, 0, wt);
    }
    tm.position.set(2.7, 5.7, 0.3);
    fl[0].position.set(1.7, 5.2, 0.4);
    fl[1].position.set(1.7, 4.55, 0.4);
    G.arm.add(ap, wt, tm, ...fl);
    let have = {}, time = 0, go = false, wrong = 0, qi = 0, Q = [], ok = 0, ansT = 0, deg = 20, vel = 0, act = 0, left = SEC, n = 0, at = 90, fly = 0, blink = 0;
    const done_ = () => PIECES.every((q) => have[q[0]]), put = (k, slot) => {
      if (S.phase !== "puz" || have[k]) return;
      go = true;
      if (k === slot) {
        have[k] = 1;
        const [x, y] = SLOT[k];
        X.good(X0 + x * SKS, 0.1 + y * SKS, 0.6, 1.4);
        c.sound.note(440 * 2 ** (Object.keys(have).length * 2 / 12), 0.09, 1);
        c.refresh();
        c.relay();
        if (done_()) {
          S.end = 0.01;
          c.chord(true, 523);
        }
      } else {
        wrong++;
        time += 5;
        it.find((q) => q.k === k).shake = 0.5;
        c.sound.pop(170, 0.15, 0.7);
        c.note("It does not fit there. Five seconds lost.", 2.5);
      }
    }, answer = (k) => {
      if (S.phase !== "jq" || ansT) return;
      S.good_ = k === Q[qi][1];
      if (S.good_) {
        ok++;
        const i = JK.indexOf(k);
        X.good(JX[i], 2.9, 1, 1.6);
      }
      S.pick = k;
      c.chord(S.good_, 523 + qi * 25);
      ansT = 0.01;
      c.refresh();
    }, flex = (v) => {
      if (!["play", "try"].includes(S.phase)) return;
      act = act === v ? 0 : v;
      c.sound.pop(act ? 520 : 360, 0.08, 1);
      c.refresh();
    }, newApple = () => {
      let a;
      do {
        a = 25 + Math.random() * 105;
      } while (Math.abs(a - deg) < 28);
      at = a;
    };
    return {
      first: "puzzle",
      views: (m) => m,
      modes: { puzzle() {
        K.show("puzzle");
        G.puzzle.add(body);
        sk.rest();
        have = {};
        time = 0;
        go = false;
        wrong = 0;
        S.end = 0;
        c.go(c.runs.some((r) => r.k === "puzzle") ? "puz" : "b1");
      }, joint() {
        K.show("joint");
        body.position.x = -2.9;
        G.joint.add(body);
        sk.rest();
        Q = shuffle(JOINTS);
        qi = ok = 0;
        ansT = 0;
        c.go("jq");
      }, arm() {
        K.show("arm");
        deg = 20;
        vel = 0;
        act = 0;
        left = SEC;
        n = 0;
        c.go(c.runs.some((r) => r.k === "arm") ? "try" : "a1");
      } },
      phases: {
        b1: { step: 1, hint: "How many bones hold you up?", buttons: [["About 50", c.bet("q1", 0, "puz")], [`About ${BONES}`, c.bet("q1", 1, "puz")], ["About 1,000", c.bet("q1", 0, "puz")]] },
        puz: { step: 2, items: () => PIECES.filter((q) => !have[q[0]]).map((q) => "b_" + q[0]), next: () => {
          const k = PIECES.find((q) => !have[q[0]])?.[0];
          return k ? { key: "b_" + k, to: K.target(X0 + SLOT[k][0] * SKS, 0.1 + SLOT[k][1] * SKS) } : null;
        }, hint: () => done_() ? "The skeleton is complete!" : go ? `${Object.keys(have).length} of 8 pieces. Where does the next one belong?` : "Drag every bone to its place on the board. The clock starts with your first move.", buttons: [], stuck: "Look for the same shape in light blue." },
        jq: { items: () => ansT ? [] : JK.map((k) => "j_" + k), next: () => null, hint: () => ansT ? `${S.good_ ? "Right!" : "Not this time."} ${Q[qi][0]}: ${KIND[Q[qi][1]][0].toLowerCase()}, ${KIND[Q[qi][1]][1]}.` : `${qi + 1} of 8. ${Q[qi][2]} Which joint does that?`, buttons: () => ansT ? [] : JK.map((k) => [KIND[k][0], () => answer(k)]), stuck: "Make the movement yourself. How many directions are there?" },
        a1: { step: 1, hint: "You hold 1 kilogram in your hand. How strongly must the biceps pull?", buttons: [["Like for 1 kilogram", c.bet("q1", 0, "a2")], ["Like for 8 kilograms", c.bet("q1", 1, "a2")], ["Like for half a kilogram", c.bet("q1", 0, "a2")]] },
        a2: { step: 1, enter: () => {
          deg = 90;
        }, hint: `Eight times harder! The hand is ${FAR} cm away from the elbow, but the muscle holds on at only ${NEAR} cm. A short lever costs strength, but it makes the hand fast.`, buttons: [["Go on", "try", true]] },
        try: { step: 2, enter: () => {
          act = 0;
          newApple();
        }, hint: "The biceps bends the arm, the triceps makes it straight. Muscles only pull! Pick the apples with the hand.", buttons: () => [["Start", () => {
          left = SEC;
          n = 0;
          act = 0;
          c.go("play");
        }, true]] },
        play: { step: 2, hint: () => `${Math.ceil(left)} seconds. Apples: ${n}.`, buttons: () => [["Biceps", () => flex(1), act === 1], ["Triceps", () => flex(-1), act === -1]], stuck: "Apple higher up: biceps. Apple lower down: triceps." },
        done: {}
      },
      targets: (i) => i.k ? PIECES.filter((q) => !have[q[0]]).map(([k, nm]) => K.target(X0 + SLOT[k][0] * SKS, 0.1 + SLOT[k][1] * SKS, { near: true, r: 0.95, k, label: nm })) : [],
      bestTarget: (i) => PIECES.filter((q) => !have[q[0]]).length && i.k ? null : null,
      onDrop(i, tg) {
        put(i.k, tg.k);
      },
      onTap(i) {
        answer(i.key.slice(2));
      },
      layout: (q) => K.layout(q),
      tick(f, t, p) {
        X.tick(f, t);
        let lk = K.look(0, 3);
        const hold = (q) => H.held === q || H.busy === q;
        if (K.now === "puzzle") {
          if (go && p === "puz" && !done_()) time += f;
          if (S.end) {
            S.end += f;
            if (S.end > 2.6) {
              S.end = 0;
              const s = Math.max(1, Math.round(time));
              c.addRun({ k: "puzzle", n: s });
              c.win({ puzzle: 1, n: s, wrong });
            }
          }
          for (const [k] of PIECES) {
            const on = have[k] || p === "done";
            sk.on(k, on);
            gh[k].visible = !on;
          }
          body.position.x = X0;
          it.forEach((q) => {
            const [x, y] = HOME[q.k];
            if (!hold(q)) K.at(q, x, y, 1.1);
            q.model.scale.setScalar(K.sc * (hold(q) ? 1 : 0.92));
          });
          const dance = p === "done" || S.end ? Math.sin(t * 5) : 0;
          if (dance || S.dn) {
            S.dn = !!dance;
            sk.turn("upperR", 4.28, "z", dance * 0.25 + (dance ? 0.5 : 0), 0.78);
            sk.turn("foreR", 4.28, "z", dance * 0.25 + (dance ? 0.5 : 0), 0.78);
            sk.turn("skull", 4.6, "z", dance * 0.12);
          }
          lk = K.look(X0, 3);
        }
        if (K.now === "joint") {
          for (const [k] of PIECES) {
            sk.on(k, true);
            gh[k].visible = false;
          }
          const q = Q[qi];
          if (ansT) {
            ansT += f;
            if (ansT > 3) {
              ansT = 0;
              if (qi < 7) {
                qi++;
                c.refresh();
                c.relay();
              } else {
                c.addRun({ k: "joint", n: ok });
                c.win({ joint: 1, n: ok });
              }
            }
          }
          const w = Math.sin(t * 2.6), u = 0.5 + 0.5 * w, nm = q?.[0];
          sk.rest();
          if (nm && p !== "done") {
            if (nm === "Knee") sk.turn("shinR", 1.24, "x", u * 1, 0.36, 0.05);
            if (nm === "Elbow") sk.turn("foreR", 3.14, "x", -u * 1.7, 0.93);
            if (nm === "Shoulder") {
              const a = 0.5 + u * 1.6;
              sk.turn("upperR", 4.28, "z", a, 0.78);
              sk.turn("foreR", 4.28, "z", a, 0.78);
            }
            if (nm === "Hip") {
              sk.turn("thighR", 2.42, "z", u * 0.55, 0.4);
              sk.turn("shinR", 2.42, "z", u * 0.55, 0.4);
            }
            if (nm === "Neck") sk.turn("skull", 4.6, "y", w * 0.8);
            if (nm === "Forearm") sk.turn("foreR", 2.6, "y", w * 1.2, 1);
            if (nm === "Finger") sk.turn("foreR", 3.14, "x", -1.3 - 0.12 * w, 0.93);
            if (nm === "Ankle") sk.turn("shinR", 0.1, "x", 0.16 * u, 0.4, 0.5);
            const [x, y] = RING[nm];
            ring.position.set(body.position.x + x * SKS, 0.1 + y * SKS, 0.9);
          }
          ring.visible = !!nm && p !== "done" && !["Finger"].includes(nm) || nm === "Finger" && p !== "done";
          ring.scale.setScalar(1 + 0.12 * Math.sin(t * 5));
          J.forEach((j, i) => {
            const k = JK[i], on = ansT && k === q[1];
            j.v = (j.v || 0) + ((on || !ansT ? 1 : 0) - (j.v || 0)) * damp(5, f);
            j.set(Math.sin(t * (on ? 3.4 : 1.4) + i) * j.v, t * (on ? 1.8 : 0.8));
            j.g.scale.setScalar(1 * (on ? 1.12 + 0.04 * Math.sin(t * 8) : 1));
            K.at(jh[i], JX[i], 1.6, 0.8);
          });
          lk = K.look(-1, 3.2);
        }
        if (K.now === "arm") {
          if (p === "play") {
            left -= f;
            if (Math.ceil(left) !== S.sec) {
              S.sec = Math.ceil(left);
              c.refresh();
            }
            if (left <= 0) {
              act = 0;
              c.addRun({ k: "arm", n });
              c.win({ arm: 1, n });
            }
          }
          if (p === "try") {
            const s = Math.sin(t * 1.1);
            deg = 80 + 45 * s;
            S.b = clamp2(Math.cos(t * 1.1) * 1.5, 0, 1);
            S.t_ = clamp2(-Math.cos(t * 1.1) * 1.5, 0, 1);
            vel = 0;
          } else if (p === "a2" || p === "a1") {
            deg = 90 + Math.sin(t * 1.2) * 1.5;
            S.b = 0.9;
            S.t_ = 0.1;
          } else {
            vel += (act * 88 - vel) * damp(3.6, f);
            deg = clamp2(deg + vel * f, 12, 142);
            if (deg <= 12 || deg >= 142) vel = 0;
            S.b = (S.b || 0) + ((act === 1 ? 1 : 0.08) - (S.b || 0)) * damp(9, f);
            S.t_ = (S.t_ || 0) + ((act === -1 ? 1 : 0.08) - (S.t_ || 0)) * damp(9, f);
          }
          arm.set(deg, S.b, S.t_);
          const [hx, hy] = arm.hand(deg).map((v) => v * AS), [tx, ty] = arm.hand(at).map((v) => v * AS);
          wt.visible = p === "a1" || p === "a2";
          wt.position.set(AX + hx, AY + hy - 0.48, 0.15);
          ap.visible = p === "play" || p === "try";
          if (fly) {
            fly += f * 2;
            ap.position.set(mix2(AX + hx, 3.2, clamp2(fly - 0.1, 0, 1)), mix2(AY + hy, 5, clamp2(fly - 0.1, 0, 1)), 0.5);
            ap.scale.setScalar(1 - 0.6 * clamp2(fly - 0.1, 0, 1));
            if (fly > 1.1) {
              fly = 0;
              newApple();
            }
          } else {
            const rx = tx * 1.1, ry = ty * 1.1;
            ap.position.set(AX + rx, AY + ry, 0.15);
            ap.scale.setScalar(1.05 + 0.05 * Math.sin(t * 4));
            if (p === "play" && Math.abs(deg - at) < 7) {
              n++;
              fly = 0.01;
              X.good(AX + rx, AY + ry, 0.6, 1.5, "#ff8a70");
              c.sound.note(523 * 2 ** (n % 8 / 12), 0.09, 1);
              c.refresh();
            }
          }
          tm.visible = p === "play";
          tm.say(`${Math.max(0, Math.ceil(left))} s`);
          fl.forEach((l, i) => {
            l.visible = p === "a2" || p === "a1" && !i;
          });
          fl[0].say("In the hand: 1 kg");
          fl[1].say(`Biceps: like ${pull(1)} kg`);
          lk = K.look(AX + 2, 3);
        }
        blink += f;
        void blink;
        K.dim(f, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.puzzle ? `The skeleton is ready in ${r.n} seconds!` : r.joint ? r.n === 8 ? "Eight out of eight!" : `${r.n} of 8 right.` : `${r.n} apples in ${SEC} seconds!`,
      after: (r) => r.puzzle ? [["Again", "puzzle"], ["Hinge, ball or pivot?", "joint"], ["Two muscles, one arm", "arm"]] : r.joint ? [["Again", "joint"], ["Two muscles, one arm", "arm"]] : [["Again", "arm"], ["Bone puzzle", "puzzle"]],
      next: [["Hinge, ball or pivot?", "Three machines inside you", "joint", "joint"], ["Two muscles, one arm", "Pick apples with biceps and triceps", "arm", "arm"], ["How does it work?", "Bones, joints and muscles", "film"]],
      card: (r) => r.puzzle ? { n: r.n, unit: "s", label: "for eight pieces", say: ((b) => r.n <= (b ?? 9999) ? "The fastest in this class!" : `The fastest in this class: ${b} seconds.`)(c.best("puzzle", true)), bars: [["A baby", BABY, "#e0a01e"], ["A grown-up", BONES, "#2f86de"]].map(([name, v, fill], i) => ({ name, v, text: `about ${v} bones`, fill, main: !!i })), ask: ASK[0] } : r.joint ? { n: r.n, unit: "", label: "of 8 right", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("joint")), bars: [["Right", r.n, "#4fa62a"], ["Wrong", 8 - r.n, "#d8232f"]].map(([name, v, fill], i) => ({ name, v, text: String(v), fill, main: !i })), ask: ASK[1] } : { n: r.n, unit: "", label: "apples", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("arm")), bars: [["Weight in the hand", 1, "#8a949e"], ["Pull of the biceps", 8, "#c8403c"]].map(([name, v, fill], i) => ({ name, v, text: `${v} kg`, fill, main: !!i })), ask: ASK[2] },
      stats: () => K.now === "puzzle" ? [[`${Math.round(time)} s`, "time"], [`${Object.keys(have).length} / 8`, "pieces"], [String(wrong), "mistakes"]] : K.now === "joint" ? [[`${Math.min(8, qi + 1)} / 8`, "movement"], [String(ok), "right"], [String(qi + (ansT ? 1 : 0) - ok), "mistakes"]] : [[String(n), "apples"], [`${Math.round(deg)}°`, "elbow"], [act === 1 ? "Biceps" : act === -1 ? "Triceps" : "–", "pulls"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "puzzle" ? ["Bone puzzle", `${r.n} s`, clamp2(2500 / r.n, 10, 100), "#e0a01e"] : r.k === "joint" ? ["Hinge, ball or pivot?", `${r.n} / 8`, r.n * 12, "#2f86de"] : ["Two muscles, one arm", String(r.n), r.n * 4, "#c8403c"],
      debug: { put: (k) => put(k, k), miss: () => put("skull", "ribs"), right: () => answer(Q[qi][1]), wrongJ: () => answer(JK.find((k) => k !== Q[qi][1])), flex, bot() {
        const w = Math.abs(at - deg) < 7 ? 0 : Math.sign(at - deg);
        if (w !== act) flex(w || act);
      }, info: () => [S.phase, have, qi, ok, deg, at, n] }
    };
  }
});
export {
  move_lab_default as default
};
