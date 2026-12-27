// app/labs/printer-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { jellyTime } from "../core/jelly.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";
import { label } from "../core/rice.js";

// app/core/printer.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, FONT } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { jelly, skin, crowd, tube } from "../core/jelly.js";
import { makeGlow } from "../core/solar.js";
import { makeStory } from "../core/story.js";
import { makeOneBlood } from "../core/cellcity.js";
import { HUE, AMINO, PAIR, code } from "./printer-biology.js";
var P = (hex, o) => paint(hex, { roughness: 0.28, clearcoat: 0.9, ...o });
var MT = {};
var BG = {};
var face = (s, hex, dark) => print(128, 128, (q) => {
  q.fillStyle = hex;
  q.fillRect(0, 0, 128, 128);
  q.fillStyle = dark || "#fff";
  q.textAlign = "center";
  q.textBaseline = "middle";
  q.font = `800 ${s.length > 1 ? 44 : 92}px ${FONT}`;
  q.fillText(s, 64, 70);
});
var mat = (l) => MT[l] ||= new T.MeshPhysicalMaterial({ map: face(l, HUE[l], l === "T" ? "#2b1b12" : "#fff"), roughness: 0.3, clearcoat: 0.8 });
function makeLetter(l, s = 0.6) {
  const g = new T.Group(), k = `b${s}`, m = mesh(BG[k] ||= box(s, s, s * 0.6, s * 0.12), mat(l), 0, 0, 0, g);
  return { g, m, l, set(q) {
    if (this.l !== q) {
      this.l = q;
      m.material = mat(q);
    }
  } };
}
var beadM = {};
var beadMat = (a) => beadM[a] ||= new T.MeshPhysicalMaterial({ map: print(256, 128, (q) => {
  q.fillStyle = AMINO[a][1];
  q.fillRect(0, 0, 256, 128);
  q.fillStyle = "Stop,His,Trp,Arg,Lys".includes(AMINO[a][0]) ? "#fff" : "#1c2430";
  q.textAlign = "center";
  q.textBaseline = "middle";
  q.font = `800 36px ${FONT}`;
  for (const x of [64, 192]) q.fillText(AMINO[a][0], x, 66);
}), roughness: 0.25, clearcoat: 1 });
var makeBead = (a, r = 0.42) => {
  const m = mesh(BG["s" + r] ||= new T.SphereGeometry(r, 30, 22), beadMat(a));
  m.rotation.y = -Math.PI;
  return m;
};
function makeHelix2(n, step = 0.66) {
  const g = new T.Group(), A = [], B = [], C1 = crowd(n * 2, new T.SphereGeometry(0.17, 18, 14), new T.MeshPhysicalMaterial({ roughness: 0.25, clearcoat: 1 }), g), rod = crowd(n * 2, new T.CylinderGeometry(0.07, 0.07, 1, 10).rotateZ(Math.PI / 2), new T.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.8 }), g);
  for (let i = 0; i < n; i++) {
    const a = makeLetter("A", 0.56), b = makeLetter("T", 0.56);
    g.add(a.g, b.g);
    A.push(a);
    B.push(b);
  }
  let f = 0;
  const E = new T.Euler(), Q = new T.Quaternion(), Pv = V(), D = V(), X = V(1, 0, 0), S = V();
  const pos = [[], []];
  return { g, A, B, load(seq) {
    seq.forEach((l, i) => {
      A[i].set(l);
      B[i].set(PAIR[l]);
    });
    f = 0;
  }, x: (i) => (i - (n - 1) / 2) * step, tick(dt, t, front, open = 0) {
    f += (front - f) * damp(5, dt);
    for (let i = 0; i < n; i++) {
      const d = Math.max(0, f - 1.2 - i), th = Math.min(d, 40) * 0.5, x = this.x(i), gap = 0.36 + open, y = Math.cos(th), z = Math.sin(th), in_ = i < front;
      E.set(-th, 0, 0);
      for (const [k, L, s] of [[0, A, 1], [1, B, -1]]) {
        const o = L[i];
        o.g.visible = k === 0 || in_;
        o.g.position.set(x, y * gap * s, z * gap * s);
        o.g.rotation.set(th * 1, 0, 0);
        const px = x, py = y * (gap + 0.52) * s, pz = z * (gap + 0.52) * s;
        pos[k][i] = [px, py, pz];
        const vis = k === 0 || in_;
        if (vis) C1.set(i + k * n, px, py, pz, 1, k ? "#8f6be8" : "#e86aa8");
        else C1.off(i + k * n);
        if (i && vis) {
          const [ax, ay, az] = pos[k][i - 1];
          D.set(px - ax, py - ay, pz - az);
          const Ln = D.length();
          Q.setFromUnitVectors(X, D.clone().multiplyScalar(1 / Ln));
          rod.set(i + k * n, (px + ax) / 2, (py + ay) / 2, (pz + az) / 2, S.set(Ln, 1, 1), k ? "#b79cf5" : "#f5a3cb", Q);
        } else rod.off(i + k * n);
      }
    }
    C1.done();
    rod.done();
    void Pv;
    void t;
  } };
}
function makeRibosome() {
  const g = new T.Group();
  const a = mesh(new T.SphereGeometry(1, 44, 32).scale(1.55, 1.18, 0.85), P("#6f8fe8", { roughness: 0.4 }), 0, 0.95, -0.55, g), b = mesh(new T.SphereGeometry(1, 40, 28).scale(1.35, 0.55, 0.8), P("#4a63c8", { roughness: 0.4 }), 0, -0.86, -0.5, g);
  const w = new T.Group(), s = new T.Group();
  for (let i = 0; i < 16; i++) {
    const t = i * 2.4, r = Math.sqrt(i / 16);
    mesh(new T.SphereGeometry(0.22, 14, 10), P("#8fabf5", { roughness: 0.45 }), Math.cos(t) * r * 1.2, 0.95 + Math.sin(t) * r * 0.9, 0.02 - r * 0.35, s);
  }
  w.add(fuse(s, { roughness: 0.45 }));
  g.add(w);
  return { g, squash(k) {
    a.scale.set(1 + k * 0.06, 1 - k * 0.05, 1);
    b.scale.set(1 + k * 0.06, 1 - k * 0.05, 1);
  } };
}
function makeCarrier() {
  const g = new T.Group(), s = new T.Group();
  s.add(tube([[-0.42, -0.3], [-0.42, 0], [-0.12, 0.25], [0, 0.75]], 0.1, "#e8a040"));
  s.add(tube([[0.42, -0.3], [0.42, 0], [0.12, 0.25], [0, 0.75]], 0.1, "#e8a040"));
  mesh(box(1.32, 0.14, 0.22, 0.05), P("#e8a040"), 0, -0.32, 0, s);
  g.add(fuse(s, { roughness: 0.3, clearcoat: 0.9 }));
  const L = [0, 1, 2].map((i) => {
    const l = makeLetter("A", 0.42);
    l.g.position.set((i - 1) * 0.45, -0.6, 0.04);
    g.add(l.g);
    return l;
  }), bead = makeBead("M", 0.44);
  bead.position.set(0, 1.14, 0);
  g.add(bead);
  g.userData = { mouth: 0.4, hit: [0.85, 2.4] };
  return { g, L, bead, set(an, am) {
    [...an].forEach((q, i) => L[i].set(q));
    bead.material = beadMat(am);
    bead.visible = true;
  } };
}
function makeStrip(n, s = 0.52, gap = 0.56) {
  const g = new T.Group(), L = [...Array(n)].map((_, i) => {
    const l = makeLetter("A", s);
    l.g.position.x = i * gap;
    g.add(l.g);
    return l;
  });
  const r = mesh(box(n * gap + 0.1, 0.1, 0.2, 0.04), P("#c98bd8"), (n - 1) * gap / 2, -s * 0.62, -0.02, g);
  return { g, L, gap, rail: r, load(q) {
    [...q].forEach((l, i) => L[i].set(l));
  } };
}
function makeChain(n = 8) {
  const g = new T.Group(), L = [...Array(n)].map(() => {
    const b = makeBead("M", 0.4);
    g.add(b);
    b.visible = false;
    return b;
  });
  return { g, L, tick(t, list, x, y, pop) {
    L.forEach((b, i) => {
      const on = i < list.length;
      b.visible = on;
      if (!on) return;
      b.material = beadMat(list[i]);
      const k = list.length - 1 - i, u = k + 1 - pop;
      b.position.set(x + Math.sin(u * 0.75 + 0.2) * 0.55 * Math.min(1, u) + u * 0.22, y + u * 0.6 + Math.sin(t * 1.4 + i) * 0.03, -0.1);
      b.scale.setScalar(k ? 1 : 0.6 + 0.4 * pop);
    });
  } };
}
function makeSickle() {
  const g = new T.Group(), a = makeOneBlood(), sh = new T.Shape();
  sh.moveTo(-1, -0.35);
  sh.bezierCurveTo(-0.55, 0.62, 0.55, 0.62, 1, -0.35);
  sh.bezierCurveTo(0.45, 0.1, -0.45, 0.1, -1, -0.35);
  const m = mesh(new T.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 5, curveSegments: 26 }).translate(0, 0, -0.08), P("#b01830"), 0, 0, 0, g);
  g.add(a.g);
  return { g, set(k, t) {
    a.g.visible = k < 0.5;
    m.visible = k >= 0.5;
    a.set(1, t);
    a.g.scale.setScalar(1 - k * 1.2 > 0 ? 1 - k * 0.8 : 0.2);
    m.scale.setScalar(0.6 + 0.4 * k);
    m.rotation.set(0.2, Math.sin(t * 0.6) * 0.5, 0.3 + Math.sin(t * 0.5) * 0.1);
  } };
}
function makeRing() {
  const g = new T.Group(), s = new T.Group(), R = 1.55, G = 0.52, arc = (a0, a1, r, c, w) => new T.Mesh(new T.TorusGeometry(r, w, 12, 90, a1 - a0).rotateZ(a0), P(c));
  for (const [r, c] of [[R - 0.13, "#8f6be8"], [R + 0.13, "#e86aa8"]]) s.add(arc(Math.PI / 2 + G, Math.PI / 2 - G + Math.PI * 2, r, c, 0.055));
  for (let i = 0; i < 44; i++) {
    const a = Math.PI / 2 + G + (i + 0.5) / 44 * (Math.PI * 2 - 2 * G), m = mesh(new T.CylinderGeometry(0.035, 0.035, 0.26, 8), P(Object.values(HUE)[[0, 1, 3, 4][i % 4]]), Math.cos(a) * R, Math.sin(a) * R, 0, s);
    m.rotation.z = a - Math.PI / 2;
  }
  g.add(fuse(s, { roughness: 0.3 }));
  const piece = (hex) => {
    const q = new T.Group(), z = new T.Group();
    for (const r of [R - 0.13, R + 0.13]) z.add(arc(Math.PI / 2 - G + 0.02, Math.PI / 2 + G - 0.02, r, hex, 0.075));
    for (let i = 0; i < 9; i++) {
      const a = Math.PI / 2 - G + (i + 0.5) / 9 * 2 * G, m = mesh(new T.CylinderGeometry(0.045, 0.045, 0.26, 8), P(hex), Math.cos(a) * R, Math.sin(a) * R, 0, z);
      m.rotation.z = a - Math.PI / 2;
    }
    z.position.y = -R;
    const zz = new T.Group();
    zz.add(z);
    q.add(fuse(zz, { roughness: 0.25, emissive: hex, emissiveIntensity: 0.25 }));
    return q;
  };
  return { g, R, piece };
}
function makeBacteria(n = 46) {
  const g = new T.Group();
  mesh(new T.CylinderGeometry(2.1, 2.1, 0.22, 80).rotateX(Math.PI / 2), P("#f0e4c8", { roughness: 0.5 }), 0, 0, -0.2, g);
  mesh(new T.TorusGeometry(2.12, 0.09, 12, 90), new T.MeshPhysicalMaterial({ color: "#dff0ff", transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1 }), 0, 0, -0.02, g);
  const m = new T.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 1, emissive: "#1fe84a", emissiveIntensity: 0 }), c = crowd(n, new T.SphereGeometry(1, 20, 14).scale(1, 1, 0.5), m, g), D = [...Array(n)].map((_, i) => {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 1.85;
    return [Math.cos(a) * r, Math.sin(a) * r, 0.1 + i * 53 % 17 / 17 * 0.11, i * 29 % 13 / 13];
  }), gl = makeGlow(7, "#3fff8a");
  gl.position.z = 0.4;
  g.add(gl);
  return { g, tick(t, grown, glow) {
    D.forEach(([x, y, r, d], i) => {
      const k = clamp(grown * 1.6 - d * 0.6, 0, 1);
      c.set(i, x, y, -0.06, r * ease(k) + 1e-4, glow > 0.02 ? "#4fd85a" : "#efe6c4");
    });
    c.done();
    m.emissiveIntensity = glow * (1.1 + Math.sin(t * 2.4) * 0.15);
    gl.material.opacity = glow * 0.28;
  } };
}
var createPrinterFilm = makeStory([
  (k) => {
    k.title("DNA is a ladder of four letters");
    const g = k.add(new T.Group()), h = makeHelix2(12, 0.78);
    h.load([..."ATGCCATGATCG"]);
    g.add(h.g);
    k.place(() => {
      g.position.set(0, k.tall ? 0.4 : -0.15, 0);
      g.scale.setScalar(k.tall ? 0.92 : 1.28);
    });
    const pr = new T.Group();
    k.add(pr);
    const L = [["A", -3.2], ["T", -2.4], ["C", 2.4], ["G", 3.2]].map(([l, x]) => {
      const o = makeLetter(l, 0.74);
      o.g.position.x = x;
      pr.add(o.g);
      return o;
    });
    void L;
    k.place(() => {
      pr.position.set(0, k.tall ? -2.3 : -1.85, 0.4);
      pr.scale.setScalar(k.tall ? 0.95 : 1);
    });
    k.note(pr, "A fits only T", -2.8, k.tall ? -0.95 : -0.85, 1.4, 0.86);
    k.note(pr, "C fits only G", 2.8, -0.85, 3, 0.86);
    k.tag(g, "Two strands", "like the sides of a ladder", [-2.2, 0.95], [-2.9, 1.95], 4.4, "#e86aa8", { tallTo: [-1.8, 2.45] });
    return (u, t, dt) => {
      h.tick(dt, t, 12, 0);
      h.g.rotation.x = calm ? 0 : t * 0.35;
    };
  },
  (k) => {
    k.title("Copying: open it, and fill both sides");
    const g = k.add(new T.Group()), a = makeHelix2(9, 0.74), b = makeHelix2(9, 0.74), Q = [..."ATGCCATGA"];
    a.load(Q);
    b.load(Q);
    g.add(a.g, b.g);
    k.place(() => {
      g.position.set(0, -0.35, 0);
      g.scale.setScalar(k.tall ? 1.1 : 1.15);
    });
    k.note(g, "old side", -3.3, 1.9, 0.6, 0.8, "#e86aa8");
    k.note(g, "new side", 3.3, 0.05, 3.2, 0.8, "#8f6be8");
    k.note(g, "Two ladders, exactly alike", 0, -2.5, 8, 0.92);
    return (u, t, dt) => {
      const n = clamp((u - 2) * 1.6, 0, 9), sp = ease(clamp((u - 0.4) / 1.6, 0, 1));
      a.g.position.y = 1.35 * sp;
      b.g.position.y = -1.35 * sp;
      a.tick(dt, t, Math.floor(n), 0);
      b.tick(dt, t, Math.floor(n), 0);
    };
  },
  (k) => {
    k.title("Three letters call one bead");
    const g = k.add(new T.Group()), r = makeRibosome(), st = makeStrip(18), Q = "AUGUUUGUGAACCAACAC", ch = makeChain(6), am = Q.match(/.../g).map(code), ca = makeCarrier();
    st.load(Q);
    g.add(r.g, st.g, ch.g, ca.g);
    r.g.position.set(0.6, -0.25, 0);
    k.place(() => {
      g.position.set(k.tall ? -0.4 : 0, k.tall ? -0.6 : -0.55, 0);
      g.scale.setScalar(k.tall ? 0.9 : 1);
    });
    k.tag(g, "Ribosome", "the printer", [1.7, 0.9], [4.4, 1.1], 0.5, "#6f8fe8", { tallTo: [3.2, 2.9] });
    k.tag(g, "Messenger RNA", "a copy of the gene", [-2.2, -0.85], [-3.9, -2.2], 2.2, "#c98bd8", { tallTo: [-2, -2.6] });
    k.tag(g, "Protein", "a chain of beads", [1.3, 2.4], [4.2, 2.75], 4.4, "#ffd23f", { tallTo: [2.9, 4.1] });
    k.tag(g, "Carrier", "brings the bead that fits", () => [ca.g.position.x, ca.g.position.y + 0.2], [-4.3, 1.9], 6.4, "#e8a040", { tallTo: [-2.4, 3.6] });
    return (u, t) => {
      const v = Math.min(5.99, u * 0.62), i = Math.floor(v), e = v - i, s = ease(clamp((e - 0.75) * 4, 0, 1));
      st.g.position.set(0.6 - 0.56 - (i + s) * 3 * 0.56, -0.95, 0.35);
      st.L.forEach((l, j) => {
        l.g.visible = Math.abs(st.g.position.x + j * 0.56) < 5.2;
      });
      st.rail.visible = false;
      r.squash(Math.sin(Math.min(1, e * 3) * Math.PI));
      const c = ease(clamp(e * 2.6, 0, 1));
      ca.set([...Q.slice(i * 3, i * 3 + 3)].map((x) => ({ A: "U", U: "A", C: "G", G: "C" })[x]).join(""), am[i]);
      ca.g.position.set(mix(-1.9, 0.6, c), mix(1.4, 0.35, c), 0.55);
      ca.g.scale.setScalar(0.8);
      ca.bead.visible = e < 0.55;
      ch.tick(t, am.slice(0, i + (e > 0.55 ? 1 : 0)), 0.6, 0.95, clamp((e - 0.55) * 4, 0, 1) || 1);
    };
  },
  (k) => {
    k.title("One wrong letter can change everything");
    const mk = (w, i) => {
      const g = new T.Group(), L = [...w].map((q, j) => {
        const l = makeLetter(q, 0.82);
        l.g.position.set((j - 1) * 0.92, 1.15, 0);
        g.add(l.g);
        return l;
      }), b2 = makeBead(code(w), 0.55);
      b2.position.set(-1.35, -0.95, 0);
      g.add(b2);
      const c = makeSickle();
      c.g.position.set(1.1, -0.95, 0);
      c.g.scale.setScalar(1.15);
      g.add(c.g);
      k.arrow(g, [0, 0.55], [0, -0.15], "#33404f", { from: 1.2, w: 0.2 });
      return { g, L, c, i };
    };
    const a = mk("GAG", 0), b = mk("GTG", 1);
    k.two(a.g, b.g, { sc: 1, tsc: 0.86, up: 1.95 });
    k.note(a.g, "Right letter: round blood cell", 0, -2.35, 1.8, 0.84);
    k.note(b.g, "A became T: sickle cell", 0, -2.35, 3.4, 0.84, "#e2473f");
    return (u, t) => {
      a.c.set(0, t);
      b.c.set(clamp((u - 2.6) * 1.2, 0, 1), t);
      b.L[1].g.scale.setScalar(1 + 0.12 * Math.sin(t * 4));
    };
  },
  (k) => {
    k.title("A new gene gives a new skill");
    const a = new T.Group(), b = new T.Group(), r = makeRing(), p = r.piece("#27c95f"), d = makeBacteria();
    a.add(r.g, p);
    b.add(d.g);
    k.two(a, b, { sc: 0.98, tsc: 0.82, up: 1.95 });
    k.note(a, "Glow gene from a jellyfish", 0, -2.35, 0.5, 0.84, "#27c95f");
    k.note(b, "Now the bacteria glow", 0, -2.6, 5.2, 0.84);
    return (u, t) => {
      const e = ease(clamp((u - 1) / 1.6, 0, 1));
      p.position.set(0, mix(3.2, r.R, e), 0.1);
      d.tick(t, clamp((u - 2.8) / 2.4, 0, 1), clamp((u - 4.6) / 1.2, 0, 1));
    };
  }
]);

// app/labs/printer-lab.js
import { PAIR as PAIR2, DNA_LEN, randomDna, GENES, anti, others, code as code2, AMINO as AMINO2, HBB, read, same, stop, sickle, ENDS } from "./printer-biology.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>DNA is a plan written with four letters, and the cell reads three letters at a time to build a protein.</p></div>
<div><h3>How the rounds work</h3><p><b>Copy the DNA:</b> A takes T, C takes G. Put in the right partner, letter by letter, against the clock.</p><p><b>Protein printer:</b> three carriers wait, only one has the matching three letters. Six right ones make the start of a real protein.</p><p><b>Change a letter:</b> one change that does nothing, one that stops the printer, and the one that causes sickle cells. Then a new gene makes bacteria glow.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Read the pairs aloud together.</b> The class soon copies as fast as it can speak.</li><li><b>Watch the ladder twist</b> as soon as both sides are in.</li><li><b>Change the third letter of a group.</b> Often nothing happens. Why?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why can each half of the DNA be a pattern for a new whole?</li><li>Why do three letters make one bead, and not two?</li><li>Bacteria can make human insulin. How is that possible?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Thread four colours of beads into a DNA chain and have the neighbour build the partner. Changing real bacteria is only allowed in approved laboratories.</p></div>
<div><h3>Where it fits</h3><p>High school: DNA and proteins (NGSS HS-LS1-1, HS-LS3-1, HS-LS3-2). Middle school: changes in genes (MS-LS3-1, MS-LS4-5). In Georgia: exam sections 1.4 and 4.4.</p></div>
<div><h3>What is real and what is simplified</h3><p>The code is the real one, and so are the genes: the start of a human insulin chain, the glowing middle of the jellyfish protein, a piece of collagen. For insulin the cell later cuts the first bead off again. The sickle change is the real one: GAG becomes GTG. Real copying is done by enzymes, about 50 letters a second in people and 1000 in bacteria. Parts are not to scale, and in the cell the RNA is trimmed before it is read.</p></div>`;
var LEARNED = ["A pairs with T, and C pairs with G. So one side is enough to rebuild the other.", "Three letters call one building block of a protein.", "One changed letter can do nothing, a little, or very much."];
var ASK = [
  { q: "One side of the DNA reads A C G. What stands on the other side?", right: "T G C", wrong: ["A C G", "G T A"], why: "A takes T, C takes G and G takes C." },
  { q: "A protein has 100 beads. How many letters does its message need at least?", right: "300", wrong: ["100", "33"], why: "Three letters call one bead. Start and stop signs come on top." },
  { q: "Why can one changed letter have no effect at all?", right: "Several groups call the same bead", wrong: ["The cell skips it", "Letters do not matter"], why: "There are 64 groups of three letters, but only 20 kinds of beads. So many beads have several groups." }
];
var PK = ["A", "T", "C", "G"];
var PKX = [-2.7, -0.9, 0.9, 2.7];
var CXS = [-4, -2.25, -0.5];
var RX = 2.35;
var TX = (i) => (i - 7) * 0.62;
var printer_lab_default = kitLab({
  id: "printer",
  title: "Protein printer",
  blurb: "Copy DNA and print a real protein.",
  topic: "DNA, genes, proteins, mutations",
  subject: "Biology",
  steps: 2,
  notes,
  learned: LEARNED,
  film: { create: createPrinterFilm, at: [8, 20, 31, 39], end: 49, captions: [[0, "DNA looks like a twisted ladder. Its steps are pairs of letters: A only with T, and C only with G."], [8, "To copy it, the cell opens the ladder. Each old side shows which letters the new side needs. So one becomes two."], [20, "The ribosome reads a copy of the gene, three letters at a time. A carrier brings the matching bead, and the chain grows."], [31, "If one letter is wrong, a wrong bead can come in. Here round blood cells turn into sickles."], [39, "Every living thing reads the same code. So bacteria can use a gene from a jellyfish and begin to glow."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["copy", "print", "edit", "glow"]), { G } = K;
    const hx = makeHelix2(DNA_LEN), fly = makeLetter("A", 0.56), arrow = mesh2(new T2.ConeGeometry(0.16, 0.34, 20).rotateX(Math.PI), paint2("#ffd23f", { emissive: "#ffb000", emissiveIntensity: 0.4 }), 0, 0, 0, G.copy), pick = PK.map((l, i) => {
      const o = makeLetter(l, 1.05), g = new T2.Group();
      o.g.position.y = 0.55;
      g.add(o.g);
      g.userData = { mouth: 0.5, hit: [0.85, 1.4] };
      return H.add("b" + l, g, { kind: "tap", name: "Press me", contact: false, quiet: true });
    });
    G.copy.add(hx.g, fly.g);
    hx.g.position.y = 3.5;
    const rib = makeRibosome(), st = makeStrip(18), ch = makeChain(7), gl = label(0.72, 640, 92), tr3 = [0, 1, 2].map((i) => {
      const q = makeCarrier();
      q.it = H.add("c" + i, q.g, { kind: "drop", name: "Bring me to the printer", contact: false, quiet: true, mouth: 0.6 });
      return q;
    });
    G.print.add(rib.g, st.g, ch.g, gl);
    rib.g.position.set(RX, 1.95, 0);
    gl.position.set(-2.6, 5.9, 0.3);
    const tiles = [...Array(15)].map((_, i) => {
      const l = makeLetter("A", 0.54);
      l.g.position.y = 0.3;
      const g = new T2.Group();
      g.add(l.g);
      g.userData = { mouth: 0.5, hit: [0.31, 0.9] };
      l.it = H.add("l" + i, g, { kind: "tap", name: "Change me", contact: false, quiet: true });
      return l;
    }), beads = HBB.map((w) => {
      const b = makeBead(code2(w), 0.52);
      G.edit.add(b);
      return b;
    }), pad = HBB.map((_, i) => mesh2(box2(1.78, 0.14, 0.8, 0.05), paint2("#c98bd8", { clearcoat: 0.7 }), TX(1 + i * 3), 1.42, 0, G.edit)), sk = makeSickle(), skl = label(0.6, 760, 92);
    G.edit.add(sk.g, skl);
    sk.g.position.set(0, 5, 0);
    skl.position.set(0, 6.15, 0.4);
    void pad;
    const ring = makeRing(), dish = makeBacteria(), dl = label(0.62, 760, 92), endL = [..."AA"].map((q, i) => {
      const l = makeLetter(q, 0.42);
      G.glow.add(l.g);
      return l;
    }), endR = [..."TT"].map((q) => {
      const l = makeLetter(q, 0.42);
      G.glow.add(l.g);
      return l;
    }), PH = ["#27c95f", "#d86a2a", "#4a7ae0"], pcs = ENDS.map(([e], i) => {
      const g = new T2.Group(), p = ring.piece(PH[i]);
      p.position.y = 0.4;
      g.add(p);
      [...e].forEach((q, j) => {
        const l = makeLetter(q, 0.42);
        l.g.position.set([-1.02, -0.6, 0.6, 1.02][j], 0.22, 0.1);
        g.add(l.g);
      });
      g.userData = { mouth: 0.5, hit: [1.3, 1.3] };
      return H.add("g" + i, g, { kind: "drop", name: "Put me into the ring", contact: false, quiet: true, mouth: 0.4 });
    });
    G.glow.add(ring.g, dish.g, dl);
    ring.g.position.set(1.7, 3.1, 0);
    dish.g.position.set(1.7, 3.3, 0);
    dish.g.visible = false;
    dl.position.set(1.7, 5.95, 0.4);
    let seq = [], front = 0, time = 0, wrong = 0, fl = null, scr = 0, gene = 0, pos = 0, picks = [], move = null, chain = [], pop = 1, feed = 0, L5 = [...HBB], task = 0, taps = 0, cur = 0, sick = 0, held3 = 0, order = [0, 1, 2], inn = null, grown = 0, glow = 0, badT = 0;
    const nextL = () => PAIR2[seq[front]], press = (l) => {
      if (S.phase !== "copy" || front >= DNA_LEN) return;
      if (l === nextL()) {
        if (fl) {
          front++;
          fl = null;
          if (front >= DNA_LEN) return;
          if (l !== nextL()) return miss();
        }
        fl = { l, t: 0, i: PK.indexOf(l) };
        c.sound.note(392 * 2 ** (PK.indexOf(l) / 5), 0.08, 1.2);
      } else miss();
    }, miss = () => {
      wrong++;
      time += 2;
      badT = 0.5;
      c.sound.pop(170, 0.15, 0.7);
      c.note(`${seq[front]} takes ${nextL()}. Two seconds lost.`, 3);
    };
    const codon = () => GENES[gene][1].slice(pos * 3, pos * 3 + 3), deal = () => {
      const w = codon();
      picks = shuffle([w, ...others(w)]);
      tr3.forEach((q, i) => q.set(anti(picks[i]), code2(picks[i])));
      move = null;
    }, bring = (i) => {
      if (S.phase !== "print" || move) return;
      if (picks[i] === codon()) {
        move = { i, t: 0, x: tr3[i].it.pos.x, y: tr3[i].it.pos.y };
        c.sound.pop(620 + pos * 40, 0.12, 1.2);
        c.note("");
      } else {
        wrong++;
        time += 3;
        tr3[i].it.shake = 0.5;
        c.sound.pop(170, 0.15, 0.7);
        c.note("The letters do not fit: A takes U, and C takes G. Three seconds lost.", 4);
      }
    };
    const letters = () => tiles.forEach((l, i) => l.set(L5[Math.floor(i / 3)][i % 3])), change = (i) => {
      if (S.phase !== "edit" || held3) return;
      const w = Math.floor(i / 3), j = i % 3, now = L5[w][j], base = [...HBB], q = "ATCG"[("ATCG".indexOf(now) + 1) % 4];
      L5 = base;
      const s = [...HBB[w]];
      s[j] = q;
      L5[w] = s.join("");
      cur = i;
      taps++;
      letters();
      c.sound.pop(520 + i * 20, 0.09, 1.2);
      const ok = [same(HBB, L5), stop(L5), sickle(L5)][task];
      if (ok) {
        held3 = 0.01;
        c.chord(true, 523 + task * 60);
        K.spark(TX(1 + w * 3), 2.6, 0.8, 50, 2.8);
      }
      c.refresh();
    }, put = (i) => {
      if (S.phase !== "cut" || inn) return;
      if (ENDS[order[i]][1]) {
        inn = { i: order[i], t: 0, x: pcs[order[i]].pos.x, y: pcs[order[i]].pos.y };
        c.sound.pop(700, 0.12, 1.2);
        c.note("");
      } else {
        taps += 2;
        wrong++;
        pcs[order[i]].shake = 0.5;
        c.sound.pop(170, 0.15, 0.7);
        c.note("These ends do not stick. The ring ends with AA and TT. Look for the partners.", 5);
      }
    };
    return {
      first: "copy",
      views: (m) => m === "print" ? "print" : m === "gene" ? "gene" : "copy",
      modes: { copy() {
        K.show("copy");
        seq = randomDna(DNA_LEN);
        hx.load(seq);
        front = 0;
        time = wrong = 0;
        fl = null;
        scr = 0;
        c.go(c.runs.some((r) => r.k === "copy") ? "copy" : "b1");
      }, print() {
        K.show("print");
        gene = c.runs.filter((r) => r.k === "print").length % 3;
        pos = 0;
        time = wrong = 0;
        chain = [];
        feed = 0;
        pop = 1;
        st.load(GENES[gene][1]);
        deal();
        c.go(c.runs.some((r) => r.k === "print") ? "print" : "b2");
      }, gene() {
        K.show("edit");
        L5 = [...HBB];
        task = 0;
        taps = 0;
        wrong = 0;
        cur = 9;
        sick = 0;
        held3 = 0;
        letters();
        inn = null;
        grown = glow = 0;
        order = shuffle([0, 1, 2]);
        c.go(c.runs.some((r) => r.k === "gene") ? "edit" : "b3");
      } },
      phases: {
        b1: { step: 1, hint: "DNA is written with four letters. A only holds on to T. What does C hold on to?", buttons: [["A", c.bet("a1", 0, "why1")], ["G", c.bet("a1", 1, "why1")], ["C", c.bet("a1", 0, "why1")]] },
        why1: { step: 1, quiet: true, hint: "C and G. So if you know one side of the ladder, you know the other one too." },
        copy: { step: 2, items: ["bA", "bT", "bC", "bG"], next: () => front < DNA_LEN && !fl ? { key: "b" + nextL(), to: K.target(0, 3) } : null, hint: () => front >= DNA_LEN ? "Copied! Watch how the ladder twists." : "Which letter fits under the arrow? A takes T, C takes G. Be quick!", buttons: PK.map((l) => [l, () => press(l)]), stuck: "Press the letter that fits." },
        b2: { hint: "The cell reads the plan in groups of three letters. What does each group call?", buttons: [["A whole cell", c.bet("a2", 0, "why2")], ["One bead of a protein", c.bet("a2", 1, "why2")], ["A new DNA", c.bet("a2", 0, "why2")]] },
        why2: { quiet: true, hint: "One bead! Carriers bring the beads. At their feet are three letters that must fit. In the message, U stands for T." },
        print: { items: ["c0", "c1", "c2"], next: () => move ? null : { key: "c" + picks.indexOf(codon()), to: K.target(RX, 3.2) }, hint: () => `Bead ${Math.min(6, pos + 1)} of 6. The printer reads ${[...codon() || "AUG"].join(" ")}. Which carrier fits?`, buttons: () => picks.map((w, i) => [[...anti(w)].join(" "), () => bring(i)]), stuck: "Drag the carrier that fits into the printer." },
        made: { quiet: true, enter: () => {
          c.chord(true, 587);
          K.spark(RX, 4.6, 0.8, 90, 3.6);
        }, hint: () => `${GENES[gene][0]}! ${GENES[gene][2]}` },
        b3: { hint: "Your plan has three billion letters. One of them is wrong. What can happen?", buttons: [["Always something bad", c.bet("a3", 0, "why3")], ["Nothing, a little or a lot", c.bet("a3", 1, "why3")], ["Never anything", c.bet("a3", 0, "why3")]] },
        why3: { quiet: true, hint: "All of it is possible! Everybody has dozens of new changes, and most do nothing. Try it yourself." },
        edit: { items: () => tiles.map((_, i) => "l" + i), next: () => ({ key: "l" + [2, 9, 10][task], to: K.target(0, 2) }), hint: () => held3 ? ["The bead is the same. Several groups call the same one!", "Stop! The printer breaks off, and the protein is too short.", "Glu became Val. The red cells turn into sickles and get stuck."][task] : `Change ${task + 1} of 3. ${["Press one letter until it is another one, but all beads stay the same.", "Now find a letter that makes the printer stop.", "And now the famous one: turn the first Glu into Val."][task]}`, buttons: () => held3 ? [] : [["←", () => {
          cur = (cur + 14) % 15;
          c.refresh();
        }], ["→", () => {
          cur = (cur + 1) % 15;
          c.refresh();
        }], ["Change letter", () => change(cur), true]], stuck: "Press a letter to change it." },
        cut: { items: ["g0", "g1", "g2"], enter: () => {
          K.show("glow");
          dish.g.visible = false;
          ring.g.visible = true;
        }, next: () => inn ? null : { key: "g" + ENDS.findIndex((e) => e[1]), to: K.target(1.7, 4.8) }, hint: "Last one: this ring of DNA belongs to a bacterium. Which gene sticks to its open ends?", buttons: () => inn ? [] : order.map((i) => [[...ENDS[i][0]].join(" "), () => put(order.indexOf(i))]), stuck: "Drag the gene that fits into the ring." },
        grow: { quiet: true, enter: () => {
          ring.g.visible = false;
          dish.g.visible = true;
          grown = glow = 0;
        }, hint: () => S.t < 3 ? "The bacteria take the ring in and multiply …" : "They glow! They read the gene of a jellyfish. Insulin for diabetics is made in the same way." },
        done: {}
      },
      targets: (i) => i.key[0] === "c" && S.phase === "print" && !move ? [K.target(RX, 3.2, { r: 1.6, k: "rib", label: "the printer" })] : i.key[0] === "g" && S.phase === "cut" && !inn ? [K.target(1.7, 4.8, { r: 1.6, k: "ring", label: "the ring" })] : [],
      bestTarget: (i) => i.key[0] === "c" ? K.target(RX, 3.2) : i.key[0] === "g" ? K.target(1.7, 4.8) : null,
      onDrop(i) {
        if (i.key[0] === "c") bring(+i.key[1]);
        else if (i.key[0] === "g") put(order.indexOf(+i.key[1]));
      },
      onTap(i) {
        if (i.key[0] === "b") press(i.key[1]);
        else if (i.key[0] === "l") change(+i.key.slice(1));
      },
      layout: (n) => K.layout(n),
      tick(f, t, p) {
        jellyTime(t);
        K.fx.tick(f, 0.02);
        badT = Math.max(0, badT - f);
        let lk = K.look(0, 3), dim = 0.06, wow = 0;
        const hold = (it) => H.held !== it && H.busy !== it;
        if (K.now === "copy") {
          if (p === "copy" && front < DNA_LEN) time += f;
          if (fl) {
            fl.t += f * 5;
            if (fl.t >= 1) {
              fl = null;
              front++;
              K.spark(hx.x(front - 1), 3, 0.5, 10, 1.8, "#fff0b0");
              if (front >= DNA_LEN) {
                c.chord(true, 659);
                K.spark(0, 3.5, 1, 100, 3.8);
                S.end = 0;
              }
              c.refresh();
            }
          }
          const show = p === "b1" || p === "why1" ? 0 : front;
          hx.tick(f, t, show, 0);
          if (front >= DNA_LEN) {
            S.end += f;
            hx.g.rotation.x = S.end * 0.5;
            if (S.end > 3.6 && p === "copy") {
              const s = Math.round(time);
              c.addRun({ k: "copy", n: s });
              c.win({ copy: 1, n: s, wrong });
            }
          } else hx.g.rotation.x = 0;
          fly.g.visible = !!fl;
          if (fl) {
            fly.set(fl.l);
            const e = ease2(clamp2(fl.t, 0, 1));
            fly.g.position.set(mix2(PKX[fl.i], hx.x(front), e), mix2(1, 3.14, e), mix2(1.4, 0.1, e));
          }
          arrow.visible = p === "copy" && front < DNA_LEN;
          arrow.position.set(hx.x(Math.min(front, DNA_LEN - 1)), 5.05 + Math.sin(t * 5) * 0.07, 0);
          pick.forEach((it, i) => K.at(it, PKX[i] + (badT ? Math.sin(t * 50 + i) * 0.05 : 0), 0.12, 1.4));
          if (p === "why1" && S.t > 5) c.go("copy");
          lk = K.look(0, 3.4);
        }
        if (K.now === "print") {
          if (p === "print" && !move) time += f;
          gl.say(GENES[gene][0]);
          if (move) {
            move.t += f * 1.5;
            const e = ease2(clamp2(move.t * 1.6, 0, 1)), q = tr3[move.i];
            q.it.pos.set(mix2(move.x, K.wx(RX), e), mix2(move.y, 1.95 * K.sc, e) + Math.sin(e * Math.PI) * 0.5 * K.sc, 0.6 * K.sc);
            rib.squash(Math.sin(clamp2(move.t, 0, 1) * Math.PI) * 1.4);
            if (move.t > 0.75 && q.bead.visible) {
              q.bead.visible = false;
              chain.push(code2(codon()));
              pop = 0;
              c.sound.note(523 * 2 ** (pos / 7), 0.1, 1.3);
              K.spark(RX, 3.4, 0.6, 26, 2.4, AMINO2[code2(codon())][1]);
            }
            if (move.t >= 1.25) {
              pos++;
              feed = 1;
              if (pos >= 6) {
                move = null;
                c.go("made");
              } else {
                deal();
                c.refresh();
              }
            }
          } else rib.squash(0);
          pop = Math.min(1, pop + f * 3.5);
          feed = Math.max(0, feed - f * 2.6);
          const at_ = Math.min(pos, 5);
          st.g.position.set(RX - 0.56 - (at_ - ease2(feed) * (pos < 6 && pos ? 1 : 0)) * 3 * 0.56, 1.28, 0.42);
          st.rail.visible = false;
          st.L.forEach((l, i) => {
            const x = st.g.position.x + i * 0.56;
            l.g.visible = x > -4.9 && x < 4.9;
            const on = Math.floor(i / 3) === pos && !feed;
            l.g.scale.setScalar(on ? 1.12 + Math.sin(t * 5) * 0.03 : 1);
          });
          ch.tick(t, chain, RX, 3.35, pop);
          tr3.forEach((q, i) => {
            const it = q.it;
            it.home.set(K.wx(CXS[i]), (3.15 + Math.sin(t * 1.5 + i) * 0.06) * K.sc, 0.5 * K.sc);
            if (hold(it) && move?.i !== i) it.pos.copy(it.home);
            q.g.scale.setScalar(K.sc * 0.95);
          });
          if (p === "why2" && S.t > 6) c.go("print");
          if (p === "made" && S.t > 4.5) {
            const s = Math.round(time);
            c.addRun({ k: "print", n: s, g: gene });
            c.win({ print: 1, n: s, g: gene });
          }
          lk = K.look(RX - 1, 3);
        }
        if (K.now === "edit") {
          const on = p === "edit";
          tiles.forEach((l, i) => {
            K.at(l.it, TX(i), 1.55 + (on && i === cur && !held3 ? 0.1 + Math.sin(t * 5) * 0.03 : 0), 0.1);
          });
          const A = read(L5), cutAt = A.indexOf("*");
          beads.forEach((b, i) => {
            b.material = beadMat(A[i]);
            b.visible = cutAt < 0 || i <= cutAt;
            b.position.set(TX(1 + i * 3), 3.15 + Math.sin(t * 1.4 + i) * 0.05, 0);
            const dif = A[i] !== read(HBB)[i];
            b.scale.setScalar(dif ? 1.15 + Math.sin(t * 6) * 0.04 : 1);
          });
          sick += ((sickle(L5) ? 1 : 0) - sick) * damp2(2.4, f);
          sk.set(sick, t);
          skl.say(sick > 0.5 ? "Sickle cell" : "Red blood cell");
          if (held3) {
            held3 += f;
            if (held3 > (task === 2 ? 5.2 : 3.6)) {
              held3 = 0;
              if (task < 2) {
                task++;
                L5 = [...HBB];
                letters();
                c.refresh();
              } else c.go("cut");
            }
          }
          if (p === "why3" && S.t > 5.5) c.go("edit");
          lk = K.look(0, 3.6);
        }
        if (K.now === "glow") {
          const v = p === "cut";
          for (const [i, l] of endL.entries()) {
            l.g.visible = v;
            l.g.position.set(1.7 - 1.02 + i * 0.02 - (1 - i) * 0.3, 4.42 - (1 - i) * 0.16, 0.1);
            l.g.rotation.z = 0.5;
          }
          for (const [i, l] of endR.entries()) {
            l.g.visible = v;
            l.g.position.set(1.7 + 1.02 + i * 0.3, 4.42 - i * 0.16, 0.1);
            l.g.rotation.z = -0.5;
          }
          dl.say(v ? "Ring of a bacterium" : "Bacteria in a dish");
          order.forEach((q, i) => {
            const it = pcs[q];
            it.home.set(K.wx(-3.1), [4.75, 3.05, 1.35][i] * K.sc, 0.5 * K.sc);
            if (inn?.i === q) {
              inn.t = Math.min(1.6, inn.t + f * 1.5);
              const e = ease2(clamp2(inn.t, 0, 1));
              it.pos.set(mix2(inn.x, K.wx(1.7), e), mix2(inn.y, 4.25 * K.sc, e), 0.3);
              if (inn.t >= 1.6 && p === "cut") {
                c.chord(true, 587);
                K.spark(1.7, 4.6, 0.8, 60, 3, "#7dffa8");
                c.go("grow");
              }
            } else if (hold(it)) it.pos.copy(it.home);
          });
          if (p === "grow" || p === "done") {
            grown = Math.min(1, grown + f / 2.6);
            if (S.t > 2.8 || p === "done") glow = Math.min(1, glow + f / 1.6);
            if (p === "grow" && S.t > 8) {
              c.addRun({ k: "gene", n: taps });
              c.win({ gene: 1, n: taps });
            }
          }
          dish.tick(t, grown, glow);
          dim = 0.06 + 0.42 * glow;
          wow = glow * 0.4;
          lk = K.look(1.4, 3.3);
        }
        K.dim(f, dim);
        return { look: p === "done" ? null : lk, wow };
      },
      over: (r) => r.copy ? r.wrong ? `${DNA_LEN} letters in ${r.n} seconds!` : `${DNA_LEN} letters, not one mistake!` : r.print ? `${GENES[r.g][0]} printed in ${r.n} seconds!` : "Three changes and a new gene!",
      after: (r) => r.copy ? [["Copy again", "copy"], ["Protein printer", "print"], ["Change a letter", "gene"]] : r.print ? [["Next protein", "print"], ["Change a letter", "gene"]] : [["Try again", "gene"], ["Copy the DNA", "copy"]],
      next: [["Protein printer", "Three letters, one bead", "print", "print"], ["Change a letter", "Until the bacteria glow", "gene", "gene"], ["How does it work?", "From letters to beads", "film"]],
      card: (r) => r.copy ? { n: r.n, unit: "s", label: `for ${DNA_LEN} letters`, say: ((b) => b && r.n <= b ? "The best time in this class!" : `The best time in this class: ${b} s.`)(c.best("copy", true)), bars: [["You", DNA_LEN / Math.max(1, r.n), "#2f86de"], ["Your cells", 5, "#e2473f"], ["Bacteria", 9.5, "#2f9d55"]].map(([a, v, q], i) => ({ name: a, v, text: [`${Math.round(DNA_LEN / Math.max(1, r.n) * 10) / 10} a second`, "50 a second", "1000 a second"][i], fill: q, main: i === 0 })), ask: ASK[0] } : r.print ? { n: r.n, unit: "s", label: "for six beads", say: GENES[r.g][2], bars: [["Insulin", 51, "#5fae3c"], ["Glow protein", 238, "#27c95f"], ["Collagen", 1464, "#ff8a4a"]].map(([a, v, q], i) => ({ name: a, v: Math.sqrt(v), text: `${v} beads`, fill: q, main: i === r.g })), ask: ASK[1] } : { n: r.n, unit: "", label: "tries for all changes", say: ((b) => b && r.n <= b ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("gene", true)), bars: [["Groups of letters", 64, "#2f86de"], ["Kinds of beads", 20, "#ffb52e"], ["Stop signs", 3, "#30363e"]].map(([a, v, q], i) => ({ name: a, v, text: String(v), fill: q, main: i === 0 })), ask: ASK[2] },
      stats: () => K.now === "copy" ? [[`${Math.round(time)} s`, "time"], [`${front} / ${DNA_LEN}`, "letters"], [String(wrong), "mistakes"]] : K.now === "print" ? [[`${Math.round(time)} s`, "time"], [`${Math.min(6, pos)} / 6`, "beads"], [String(wrong), "mistakes"]] : [[`${Math.min(3, task + 1)} / 3`, "change"], [String(taps), "tries"], [K.now === "glow" ? "AA TT" : "3", K.now === "glow" ? "open ends" : "letters, one bead"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "copy" ? ["Copy the DNA", `${r.n} s`, 2e3 / Math.max(20, r.n), "#2f86de"] : r.k === "print" ? ["Protein printer", `${r.n} s`, 3e3 / Math.max(30, r.n), "#ffb52e"] : ["Change a letter", String(r.n), 700 / Math.max(7, r.n), "#27c95f"],
      debug: { copy: () => press(nextL()), miss: () => press(seq[front]), bring: () => bring(picks.indexOf(codon())), edit: () => change([2, 9, 10][task]), put: () => put(order.indexOf(0)), info: () => [front, pos, task, taps, L5.join(" ")] }
    };
  }
});
export {
  printer_lab_default as default
};
