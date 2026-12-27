// app/labs/crazy-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";
import { makeDisplay } from "../core/circuit.js";
import { makeDots } from "../core/worlds.js";
import { label } from "../core/rice.js";

// app/core/crazy.js
import * as T from "three";
import { V, clamp, mix } from "../core/util.js";
import { mesh, paint, box, turned } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { makeFilm } from "../core/filmkit.js";
import { KINDS, MOD, START, GOAL } from "./crazy-physics.js";
var steel = () => new T.MeshStandardMaterial({ color: "#dfe5ea", metalness: 1, roughness: 0.22 });
var brass = () => new T.MeshStandardMaterial({ color: "#d9a441", metalness: 0.9, roughness: 0.28 });
var copper = () => new T.MeshStandardMaterial({ color: "#d98a4a", metalness: 0.85, roughness: 0.3 });
var dark = () => paint("#2b333c", { roughness: 0.35, clearcoat: 0.6 });
var glow = (c, k = 0.1) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.3 });
var socket = (g, kind, x) => {
  const m = new T.MeshBasicMaterial({ color: KINDS[kind], toneMapped: false }), o = mesh(new T.TorusGeometry(0.2, 0.075, 12, 32).rotateY(Math.PI / 2), m, x, 0.42, 0, g), i = mesh(new T.CylinderGeometry(0.14, 0.14, 0.12, 24).rotateZ(Math.PI / 2), dark(), x, 0.42, 0, g);
  o.castShadow = i.castShadow = false;
  return o;
};
var base = (g, w = 1.5) => {
  const s = new T.Group();
  mesh(box(w, 0.74, 1.3, 0.12), paint("#fbf6ea", { roughness: 0.4, clearcoat: 0.6 }), 0, 0.4, 0, s);
  mesh(box(w + 0.08, 0.1, 1.38, 0.04), dark(), 0, 0.06, 0, s);
  g.add(fuse(s, { roughness: 0.4, clearcoat: 0.6 }));
};
var flameOf = (g, x, y, z, s = 1) => {
  const L = [["#ff7a1a", 0.24, 0.62], ["#ffc53a", 0.15, 0.4], ["#fff3c0", 0.08, 0.22]].map(([c, r, h], i) => {
    const m = mesh(new T.ConeGeometry(r * s, h * s, 16).translate(0, h * s / 2, 0), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), x, y, z + i * 0.02, g);
    m.castShadow = false;
    return m;
  });
  return { tick(t, k) {
    L.forEach((m, i) => {
      m.visible = k > 0.02;
      m.scale.set(k * (1 + 0.1 * Math.sin(t * 13 + i)), k * (1 + 0.18 * Math.sin(t * 17 + i * 2)), k);
    });
  } };
};
var B = {
  // the machine on each plinth; returns tick(dt, t, on 0…1)
  wheel(g) {
    const r = new T.Group();
    r.position.set(0, 1.45, 0);
    g.add(r);
    const w = paint("#a8673a", { roughness: 0.5 });
    for (const z of [-0.22, 0.22]) mesh(new T.TorusGeometry(0.52, 0.05, 10, 40), w, 0, 0, z, r);
    for (let i = 0; i < 8; i++) {
      const p = mesh(box(0.3, 0.05, 0.5, 0.02), w, Math.cos(i * 0.785) * 0.56, Math.sin(i * 0.785) * 0.56, 0, r);
      p.rotation.z = i * 0.785;
    }
    mesh(new T.CylinderGeometry(0.07, 0.07, 0.8, 14).rotateX(Math.PI / 2), steel(), 0, 0, 0, r);
    for (const z of [-0.45, 0.45]) mesh(box(0.14, 0.75, 0.08, 0.02), w, 0, 1.1, z, g);
    const s = mesh(new T.CylinderGeometry(0.09, 0.13, 1, 14, 1, true).translate(0, -0.5, 0), new T.MeshStandardMaterial({ color: "#59c4f5", transparent: true, opacity: 0.75, emissive: "#1a8ac8", emissiveIntensity: 0.4 }), -0.48, 2.35, 0, g);
    s.castShadow = false;
    return (f, t, k) => {
      r.rotation.z += f * 5 * k;
      s.visible = k > 0.05;
      s.scale.x = s.scale.z = 0.8 + 0.15 * Math.sin(t * 20);
    };
  },
  dynamo(g) {
    mesh(new T.CylinderGeometry(0.42, 0.42, 0.75, 34).rotateZ(Math.PI / 2), paint("#3b6f8f", { roughness: 0.3, clearcoat: 0.8 }), 0.08, 1.22, 0, g);
    for (let i = 0; i < 4; i++) mesh(new T.TorusGeometry(0.43, 0.045, 8, 34).rotateY(Math.PI / 2), copper(), -0.16 + i * 0.16, 1.22, 0, g);
    const r = new T.Group();
    r.position.set(-0.52, 1.22, 0);
    g.add(r);
    mesh(new T.CylinderGeometry(0.34, 0.34, 0.1, 30).rotateZ(Math.PI / 2), brass(), 0, 0, 0, r);
    mesh(new T.SphereGeometry(0.07, 14, 10), paint("#e2473f"), -0.08, 0.22, 0, r);
    const b = mesh(new T.SphereGeometry(0.1, 18, 12), glow("#ffd21f"), 0.5, 1.74, 0, g);
    return (f, t, k) => {
      r.rotation.x += f * 11 * k;
      b.material.emissiveIntensity = 0.1 + k * (1.4 + 0.3 * Math.sin(t * 30));
    };
  },
  lamp(g) {
    mesh(new T.CylinderGeometry(0.18, 0.22, 0.3, 24), steel(), 0, 0.92, 0, g);
    const m = new T.MeshPhysicalMaterial({ color: "#fff6d8", emissive: "#ffe9a0", emissiveIntensity: 0.05, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.94 });
    mesh(new T.SphereGeometry(0.46, 34, 24), m, 0, 1.46, 0, g);
    const h = mesh(new T.PlaneGeometry(3.2, 3.2), new T.MeshBasicMaterial({ color: "#ffe08a", transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, map: disc() }), 0, 1.46, 0.1, g);
    h.castShadow = false;
    h.userData.fit = false;
    return (f, t, k) => {
      m.emissiveIntensity = 0.05 + k * 1.5;
      h.visible = k > 0.01;
      h.material.opacity = k * 0.75;
    };
  },
  solar(g) {
    const p = new T.Group();
    p.position.set(0, 1.35, 0);
    p.rotation.x = -0.62;
    g.add(p);
    mesh(box(1.35, 1.15, 0.08, 0.03), steel(), 0, 0, 0, p);
    const m = new T.MeshPhysicalMaterial({ color: "#16357e", roughness: 0.15, clearcoat: 1, emissive: "#2f62ff", emissiveIntensity: 0 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) mesh(box(0.29, 0.32, 0.03, 0.02), m, -0.48 + i * 0.32, -0.36 + j * 0.36, 0.05, p);
    mesh(new T.CylinderGeometry(0.06, 0.08, 0.7, 12), dark(), 0, 1, -0.1, g);
    return (f, t, k) => {
      m.emissiveIntensity = k * (0.55 + 0.15 * Math.sin(t * 6));
    };
  },
  motor(g) {
    mesh(new T.CylinderGeometry(0.38, 0.38, 0.8, 32).rotateX(Math.PI / 2), paint("#e2473f", { clearcoat: 1 }), 0, 1.25, -0.05, g);
    mesh(box(0.6, 0.2, 0.6, 0.04), dark(), 0, 0.86, -0.05, g);
    const r = new T.Group();
    r.position.set(0, 1.25, 0.5);
    g.add(r);
    mesh(new T.CylinderGeometry(0.09, 0.09, 0.3, 14).rotateX(Math.PI / 2), steel(), 0, 0, -0.1, r);
    for (let i = 0; i < 3; i++) {
      const b = mesh(box(0.62, 0.19, 0.05, 0.02).translate(0.36, 0, 0), paint("#ffd23f"), 0, 0, 0, r);
      b.rotation.set(0.35, 0, i * 2.094);
    }
    return (f, t, k) => {
      r.rotation.z -= f * 12 * k;
    };
  },
  steam(g) {
    mesh(new T.CylinderGeometry(0.36, 0.36, 0.95, 34).rotateZ(Math.PI / 2), brass(), -0.12, 1.18, -0.15, g);
    for (const x of [-0.6, 0.36]) mesh(new T.TorusGeometry(0.36, 0.04, 8, 32).rotateY(Math.PI / 2), paint("#e2473f"), x, 1.18, -0.15, g);
    mesh(new T.CylinderGeometry(0.1, 0.13, 0.55, 18), dark(), -0.42, 1.75, -0.15, g);
    const r = new T.Group();
    r.position.set(0.42, 1.25, 0.45);
    g.add(r);
    mesh(new T.TorusGeometry(0.4, 0.055, 10, 40), paint("#e2473f"), 0, 0, 0, r);
    for (let i = 0; i < 3; i++) mesh(box(0.78, 0.05, 0.04, 0.01), steel(), 0, 0, 0, r).rotation.z = i * 1.047;
    const p = mesh(new T.CylinderGeometry(0.05, 0.05, 0.6, 12).rotateZ(Math.PI / 2), steel(), -0.2, 1.25, 0.5, g);
    return (f, t, k) => {
      r.rotation.z += f * 7 * k;
      p.position.x = -0.2 + Math.sin(r.rotation.z) * 0.16;
    };
  },
  burner(g) {
    mesh(turned([[0, 0.78], [0.5, 0.78, 0.04], [0.42, 1.05, 0.05], [0.34, 1.05], [0.3, 0.9], [0, 0.9]], 34), dark(), 0, 0, 0, g);
    for (let i = 0; i < 4; i++) {
      const l = mesh(new T.CylinderGeometry(0.07, 0.07, 0.62, 12).rotateZ(Math.PI / 2), paint("#8a5a34"), 0, 1.02 + (i > 1 ? 0.1 : 0), (i % 2 - 0.5) * 0.2, g);
      l.rotation.y = i * 0.8;
    }
    const F = flameOf(g, 0, 1.02, 0.05, 1.35);
    return (f, t, k) => F.tick(t, k);
  },
  heater(g) {
    mesh(box(1, 0.12, 0.7, 0.04), dark(), 0, 0.84, 0, g);
    const m = new T.MeshStandardMaterial({ color: "#8f8a86", metalness: 0.7, roughness: 0.4, emissive: "#ff4a12", emissiveIntensity: 0 }), c = new T.CatmullRomCurve3(Array.from({ length: 57 }, (_, i) => V(-0.42 + i * 0.015, 1.35 + Math.sin(i * 0.9) * 0.26, Math.cos(i * 0.9) * 0.26)));
    mesh(new T.TubeGeometry(c, 150, 0.045, 7), m, 0, 0, 0, g);
    for (const x of [-0.46, 0.46]) mesh(new T.CylinderGeometry(0.05, 0.05, 0.6, 10), paint("#fdf8ee"), x, 1.15, 0, g);
    return (f, t, k) => {
      m.emissiveIntensity = k * 2.4;
    };
  },
  cells(g) {
    for (const [x, c] of [[-0.3, "#1f9d61"], [0.3, "#1f9d61"]]) {
      mesh(new T.CylinderGeometry(0.25, 0.25, 0.95, 30), paint(c, { clearcoat: 1 }), x, 1.28, 0, g);
      mesh(new T.CylinderGeometry(0.255, 0.255, 0.25, 30), brass(), x, 1.66, 0, g);
      mesh(new T.CylinderGeometry(0.09, 0.09, 0.12, 18), steel(), x, 1.84, 0, g);
    }
    const b = mesh(new T.SphereGeometry(0.09, 16, 12), glow("#ffd21f"), 0, 1.98, 0.12, g);
    return (f, t, k) => {
      b.material.emissiveIntensity = 0.1 + k * 1.6;
    };
  },
  lift(g) {
    for (const x of [-0.45, 0.45]) mesh(box(0.1, 1.75, 0.1, 0.02), dark(), x, 1.6, -0.1, g);
    mesh(box(1.05, 0.12, 0.14, 0.03), dark(), 0, 2.48, -0.1, g);
    const w = mesh(new T.CylinderGeometry(0.16, 0.16, 0.14, 24).rotateX(Math.PI / 2), paint("#ffd23f"), 0, 2.38, 0.02, g), p = new T.Group();
    g.add(p);
    mesh(box(0.78, 0.08, 0.6, 0.02), brass(), 0, 0, 0.1, p);
    mesh(box(0.44, 0.36, 0.4, 0.04), paint("#3d8bff", { clearcoat: 0.8 }), 0, 0.22, 0.1, p);
    let y = 0;
    return (f, t, k) => {
      y += ((k > 0.3 ? 1 : 0) - y) * Math.min(1, f * 1.6);
      p.position.y = 0.85 + y * 1;
      w.rotation.z -= f * 5 * k;
    };
  }
};
var E = {
  // where it starts and what it is for
  lake(g) {
    mesh(turned([[0, 1.55], [0.62, 1.55, 0.04], [0.7, 2.25, 0.03], [0.64, 2.25], [0.57, 1.63], [0, 1.63]], 40), paint("#3d8bff", { clearcoat: 0.8 }), 0, 0, 0, g);
    const w = mesh(new T.CylinderGeometry(0.62, 0.6, 0.45, 40), new T.MeshPhysicalMaterial({ color: "#49bdf2", roughness: 0.05, clearcoat: 1 }), 0, 1.9, 0, g);
    for (let i = 0; i < 3; i++) mesh(box(0.1, 0.85, 0.1, 0.02), dark(), Math.cos(i * 2.094) * 0.42, 1.15, Math.sin(i * 2.094) * 0.42, g);
    return (f, t, k) => {
      w.position.y = 1.9 - k * 0.02 * Math.sin(t * 9);
    };
  },
  sun(g) {
    const m = new T.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false });
    mesh(new T.CylinderGeometry(0.06, 0.08, 0.7, 12), dark(), 0, 1, 0, g);
    const s = new T.Group();
    s.position.set(0, 1.75, 0);
    g.add(s);
    mesh(new T.SphereGeometry(0.42, 32, 22), m, 0, 0, 0, s);
    const y = new T.MeshBasicMaterial({ color: "#ffb52e", toneMapped: false });
    for (let i = 0; i < 10; i++) {
      const c = mesh(new T.ConeGeometry(0.09, 0.26, 8).translate(0, 0.64, 0), y, 0, 0, 0, s);
      c.rotation.z = i * 0.628;
    }
    return (f, t, k) => {
      s.rotation.z += f * (0.3 + k);
      s.scale.setScalar(1 + k * 0.06 * Math.sin(t * 6));
    };
  },
  wood(g) {
    const b = paint("#8a5a34", { roughness: 0.8 }), e = paint("#e0b37a");
    [[-0.3, 1], [0.3, 1], [0, 1], [-0.15, 1.28], [0.15, 1.28], [0, 1.56]].forEach(([x, y]) => {
      mesh(new T.CylinderGeometry(0.16, 0.16, 1, 20).rotateX(Math.PI / 2), b, x, y, 0, g);
      mesh(new T.CylinderGeometry(0.135, 0.135, 0.02, 20).rotateX(Math.PI / 2), e, x, y, 0.51, g);
    });
    return () => {
    };
  },
  bell(g) {
    mesh(new T.CylinderGeometry(0.05, 0.06, 1.5, 12), dark(), -0.42, 1.5, 0, g);
    mesh(box(0.75, 0.08, 0.08, 0.02), dark(), -0.08, 2.25, 0, g);
    const p = new T.Group();
    p.position.set(0.15, 2.2, 0);
    g.add(p);
    mesh(turned([[0, 0.02], [0.14, 0, 0.06], [0.24, -0.36, 0.1], [0.44, -0.68, 0.03], [0.4, -0.7], [0, -0.6]], 34), brass(), 0, 0, 0, p);
    mesh(new T.SphereGeometry(0.09, 14, 10), dark(), 0, -0.72, 0, p);
    return (f, t, k) => {
      p.rotation.z = Math.sin(t * 13) * 0.42 * k;
    };
  },
  toast(g) {
    mesh(box(1.05, 0.72, 0.68, 0.16), paint("#ffb1c1", { clearcoat: 1, roughness: 0.2 }), 0, 1.15, 0, g);
    const T_ = [-0.13, 0.13].map((z) => {
      const o = new T.Group();
      mesh(box(0.6, 0.6, 0.11, 0.08), paint("#f3d9a4"), 0, 0, 0, o);
      mesh(box(0.5, 0.5, 0.12, 0.06), paint("#d59a52"), 0, 0, 0, o);
      o.position.set(0, 1.35, z);
      g.add(o);
      return o;
    }), s = mesh(box(0.62, 0.02, 0.36, 0.01), glow("#ff5a1a", 0), 0, 1.51, 0, g);
    let y = 0;
    return (f, t, k) => {
      y += ((k > 0.6 ? 1 : 0) - y) * Math.min(1, f * 6);
      T_.forEach((o, i) => {
        o.position.y = 1.35 + y * (0.42 + i * 0.05);
      });
      s.material.emissiveIntensity = k * 2;
    };
  },
  star(g) {
    const m = new T.MeshBasicMaterial({ color: "#6b6a5a" }), s = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a2 = i * 0.6283 + 1.5708, r = i % 2 ? 0.24 : 0.56;
      s[i ? "lineTo" : "moveTo"](Math.cos(a2) * r, Math.sin(a2) * r);
    }
    mesh(new T.CylinderGeometry(0.05, 0.06, 0.8, 12), dark(), 0, 1.1, 0, g);
    const o = mesh(new T.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }), m, 0, 1.95, -0.07, g), h = mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({ color: "#ffe08a", transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, map: disc() }), 0, 1.95, 0.2, g);
    h.castShadow = false;
    h.userData.fit = false;
    const a = new T.Color("#6b6a5a"), b = new T.Color("#ffe98a");
    return (f, t, k) => {
      m.color.copy(a).lerp(b, k);
      h.visible = k > 0.01;
      h.material.opacity = k * 0.9;
      o.scale.setScalar(1 + k * 0.08 * Math.sin(t * 7));
    };
  },
  flag(g) {
    mesh(new T.CylinderGeometry(0.04, 0.05, 2, 12), paint("#fffdf6"), -0.2, 1.75, 0, g);
    mesh(new T.SphereGeometry(0.08, 14, 10), brass(), -0.2, 2.78, 0, g);
    const p = mesh(new T.PlaneGeometry(0.78, 0.5, 14, 4).translate(0.39, 0, 0), new T.MeshStandardMaterial({ color: "#3d8bff", side: T.DoubleSide }), -0.18, 1.1, 0, g), o = p.geometry.attributes.position.array.slice();
    let y = 0;
    return (f, t, k) => {
      y += ((k > 0.3 ? 1 : 0) - y) * Math.min(1, f * 1.5);
      p.position.y = 1.12 + y * 1.35;
      const q = p.geometry.attributes.position;
      for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin(o[i * 3] * 8 - t * 7) * 0.07 * o[i * 3] * 1.6);
      q.needsUpdate = true;
    };
  }
};
var state = (o) => {
  const m = o.material;
  return [...o.position.toArray(), o.rotation.x, o.rotation.y, o.rotation.z, ...o.scale.toArray(), o.visible, m && m.emissiveIntensity, m && m.opacity, m && m.color && m.color.getHex(), o.geometry && o.geometry.attributes.position.version].join();
};
function pack(g, run) {
  const all = [];
  g.traverse((o) => {
    if (o !== g) all.push([o, state(o)]);
  });
  const moves = /* @__PURE__ */ new Set();
  for (const [t, k] of [[0.31, 1], [0.77, 1], [1.4, 0.5], [2.2, 0]]) {
    run(0.21, t, k);
    for (const [o, a] of all) if (state(o) !== a) moves.add(o);
  }
  run(0.5, 0, 0);
  run(2, 0, 0);
  run(2, 0, 0);
  for (const p of [g, ...all.map((q) => q[0]).filter((o) => o.isGroup)]) {
    const L = p.children.filter((o) => o.isMesh && !moves.has(o) && !o.material.transparent && !o.material.isMeshBasicMaterial && !o.material.map);
    for (const metal of [true, false]) {
      const M = L.filter((o) => o.material.metalness > 0.5 === metal);
      if (M.length < 2) continue;
      const s = new T.Group();
      M.forEach((o) => s.add(o));
      p.add(fuse(s, metal ? { roughness: 0.25, clearcoat: 0.2, metalness: 0.85 } : { roughness: 0.35, clearcoat: 0.7 }));
    }
  }
}
var D_ = null;
function disc() {
  if (D_) return D_;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const q = c.getContext("2d"), g = q.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,.35)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  q.fillStyle = g;
  q.fillRect(0, 0, 128, 128);
  return D_ = new T.CanvasTexture(c);
}
function makeMachine(k) {
  const g = new T.Group();
  base(g);
  const run = (B[k] || E[k])(g);
  const i = MOD[k]?.[0] || GOAL[k], o = MOD[k]?.[1] || START[k];
  if (i) socket(g, i, -0.8);
  if (o) socket(g, o, 0.8);
  pack(g, run);
  const h = mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ color: "#ff3a10", transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, map: disc() }), 0, 1, 0.72, g);
  h.castShadow = false;
  h.userData.fit = false;
  g.userData = { mouth: 1.2, hit: [1.55, 2.4] };
  return { g, k, tick: run, heat(v) {
    h.visible = v > 0.01;
    h.material.opacity = v;
    h.scale.setScalar(0.6 + v * 0.7);
  } };
}
function makeSlot() {
  const g = new T.Group(), m = new T.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: 0.8 }), a = mesh(new T.RingGeometry(0.62, 0.72, 44).rotateX(-Math.PI / 2), m, 0, 0.03, 0, g);
  a.castShadow = false;
  return { g, m };
}
function makeEngine() {
  const g = new T.Group(), s = new T.Group(), d = dark(), red = paint("#e2473f", { clearcoat: 1 });
  mesh(box(9.2, 0.24, 2, 0.08), paint("#8a5a34", { roughness: 0.5 }), 0, 0.12, 0, s);
  mesh(new T.CylinderGeometry(0.85, 0.85, 1.7, 44).rotateZ(Math.PI / 2), brass(), -3.2, 1.95, -0.1, s);
  for (const x of [-4.05, -2.35]) mesh(new T.TorusGeometry(0.85, 0.06, 10, 44).rotateY(Math.PI / 2), red, x, 1.95, -0.1, s);
  for (const x of [-3.8, -2.6]) mesh(box(0.16, 1, 1.2, 0.03), d, x, 0.72, -0.1, s);
  mesh(new T.CylinderGeometry(0.1, 0.1, 0.6, 16), copper(), -2.8, 3, -0.1, s);
  mesh(new T.CylinderGeometry(0.1, 0.1, 1.75, 16).rotateZ(Math.PI / 2), copper(), -1.95, 3.25, -0.1, s);
  mesh(new T.CylinderGeometry(0.1, 0.1, 0.8, 16), copper(), -1.1, 2.9, -0.1, s);
  mesh(box(0.3, 1.4, 0.8, 0.05), d, -1.35, 0.9, -0.1, s);
  mesh(box(0.3, 1.4, 0.8, 0.05), d, 0.35, 0.9, -0.1, s);
  mesh(box(0.34, 1.9, 0.5, 0.05), d, 2.55, 1.1, -0.75, s);
  g.add(fuse(s, { roughness: 0.4, clearcoat: 0.5 }));
  const cyl = mesh(new T.CylinderGeometry(0.55, 0.55, 2, 44, 1, true).rotateZ(Math.PI / 2), new T.MeshPhysicalMaterial({ color: "#dff2fb", transparent: true, opacity: 0.24, roughness: 0.04, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), -0.5, 2.05, -0.1, g);
  cyl.castShadow = false;
  cyl.renderOrder = 6;
  for (const x of [-1.5, 0.5]) mesh(new T.TorusGeometry(0.55, 0.06, 10, 40).rotateY(Math.PI / 2), brass(), x, 2.05, -0.1, g);
  mesh(new T.CylinderGeometry(0.55, 0.55, 0.08, 40).rotateZ(Math.PI / 2), brass(), -1.5, 2.05, -0.1, g);
  const gm = new T.MeshBasicMaterial({ color: "#ff7a3a", transparent: true, opacity: 0.45, depthWrite: false }), gas = mesh(new T.CylinderGeometry(0.5, 0.5, 1, 36).rotateZ(Math.PI / 2).translate(0.5, 0, 0), gm, -1.45, 2.05, -0.1, g);
  gas.castShadow = false;
  const pis = new T.Group();
  g.add(pis);
  mesh(new T.CylinderGeometry(0.52, 0.52, 0.24, 40).rotateZ(Math.PI / 2), steel(), 0, 0, 0, pis);
  mesh(new T.CylinderGeometry(0.08, 0.08, 1.5, 14).rotateZ(Math.PI / 2), steel(), 0.8, 0, 0, pis);
  const w = new T.Group();
  w.position.set(2.55, 2.05, -0.35);
  g.add(w);
  mesh(new T.TorusGeometry(1.25, 0.14, 14, 60), red, 0, 0, 0, w);
  for (let i = 0; i < 3; i++) mesh(box(2.4, 0.13, 0.1, 0.03), red, 0, 0, 0, w).rotation.z = i * 1.047;
  mesh(new T.CylinderGeometry(0.16, 0.16, 0.9, 20).rotateX(Math.PI / 2), steel(), 0, 0, 0, w);
  const pin = mesh(new T.CylinderGeometry(0.09, 0.09, 0.4, 16).rotateX(Math.PI / 2), brass(), 0, 0, 0.25, g), rod = mesh(box(1, 0.14, 0.08, 0.03).translate(0.5, 0, 0), brass(), 0, 0, 0.3, g), F = [-3.6, -3.2, -2.8].map((x) => flameOf(g, x, 0.26, 0.1, 1.5));
  const tub = mesh(new T.CylinderGeometry(0.62, 0.55, 0.95, 40, 1, true), new T.MeshPhysicalMaterial({ color: "#dff2fb", transparent: true, opacity: 0.3, roughness: 0.04, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), 0.95, 0.75, 0.85, g), wm = new T.MeshPhysicalMaterial({ color: "#3fb4f0", roughness: 0.05, clearcoat: 1 }), wat = mesh(new T.CylinderGeometry(0.58, 0.53, 0.72, 40), wm, 0.95, 0.66, 0.85, g);
  tub.castShadow = false;
  tub.renderOrder = 6;
  void wat;
  mesh(new T.TorusGeometry(0.42, 0.06, 10, 40).rotateX(Math.PI / 2), copper(), 0.95, 0.95, 0.85, g);
  const ice = [0, 1, 2, 3].map((i) => mesh(box(0.24, 0.24, 0.24, 0.05), new T.MeshPhysicalMaterial({ color: "#e8fbff", roughness: 0.1, transparent: true, opacity: 0.8 }), 0.95 + Math.cos(i * 1.6) * 0.28, 1.05, 0.85 + Math.sin(i * 1.6) * 0.28, g));
  let a = 0;
  const c0 = new T.Color("#3fb4f0"), c1 = new T.Color("#ff8a6a"), h0 = new T.Color("#ffb27a"), h1 = new T.Color("#ff2f10"), cc = new T.Color("#7fc4ff");
  return { g, tick(f, t, hot, cold, sp) {
    a += f * sp;
    w.rotation.z = -a;
    const r = 0.62, px = 2.55 + Math.sin(a) * r, py = 2.05 + Math.cos(a) * r, L = 1.75, bx = px - Math.sqrt(L * L - (py - 2.05) ** 2), x = bx - 1.55;
    pin.position.set(px, py, 0.12);
    rod.position.set(bx, 2.05, 0.28);
    rod.rotation.z = Math.atan2(py - 2.05, px - bx);
    rod.scale.x = L;
    pis.position.set(x, 2.05, -0.1);
    const len = Math.max(0.05, x - 0.12 + 1.45);
    gas.scale.x = len;
    const out = Math.cos(a) > 0;
    gm.color.copy(h0).lerp(h1, hot);
    if (!out) gm.color.lerp(cc, 0.75);
    gm.opacity = 0.3 + 0.25 * (1.6 - len);
    F.forEach((q, i) => q.tick(t + i, 0.35 + hot * 0.9));
    wm.color.copy(c0).lerp(c1, cold);
    ice.forEach((m, i) => {
      m.visible = cold < 0.15;
      m.position.y = 1.04 + Math.sin(t * 2 + i) * 0.02;
    });
    return out;
  } };
}
function makeBands() {
  const g = new T.Group(), mk = (c2, x) => {
    const m = mesh(box(1, 1, 0.12, 0.02), new T.MeshBasicMaterial({ color: c2, toneMapped: false }), x, 0, 0, g);
    m.castShadow = false;
    m.userData.fit = false;
    return m;
  }, a = mk(KINDS.heat, 0), b = mk(KINDS.motion, 0), c = mk("#7fa9d8", 0), H = 1.2, W2 = 1.6;
  const bk = mesh(box(3.7, 1.5, 0.08, 0.06), dark(), 0, 0, -0.12, g);
  bk.castShadow = false;
  return { g, set(k) {
    a.position.set(-0.9, 0, 0);
    a.scale.set(W2, H, 1);
    b.position.set(0.85, H / 2 - k * H / 2, 0);
    b.scale.set(W2 + 0.1, Math.max(0.01, k * H), 1);
    c.position.set(0.85, -H / 2 + (1 - k) * H / 2, 0);
    c.scale.set(W2 + 0.1, Math.max(0.01, (1 - k) * H - 0.03), 1);
  } };
}
var createCrazyFilm = makeFilm([0.13, 0.1, 0.16], (d) => {
  const { put, say, fade, step, u, t, tall, mix: mix3, clamp: clamp3, seed } = d, K = tall ? 0.72 : 1;
  if (step === 0) {
    const c = [KINDS.height, KINDS.motion, KINDS.electric, KINDS.light], n = ["Height", "Motion", "Electricity", "Light"];
    c.forEach((q, i) => {
      const x = -2.4 + i * 1.6;
      for (let j = 0; j < 10; j++) {
        const a = j / 10 * 6.283 + t * 0.6;
        put((x + Math.cos(a) * 0.42) * K, 0.2 + Math.sin(a) * 0.42, 0, 0.09, q, n[i]);
      }
      if (i < 3) for (let j = 0; j < 4; j++) {
        const f = (t * 0.7 + j / 4) % 1;
        put((x + 0.55 + f * 0.5) * K, 0.2, 0, 0.05, "#ffffff", "It changes");
      }
      say(i, n[i], x, i % 2 ? -0.9 : 1.05);
    });
    say(4, "Energy changes its form, but never its amount", 0, -1.75);
  }
  if (step === 1) {
    const S = [40, 34, 31, 12];
    S.forEach((n, i) => {
      for (let j = 0; j < 40; j++) {
        const x = -2.6 + i * 1.75 + j % 5 * 0.17, y = -0.6 + Math.floor(j / 5) * 0.22;
        put(x * K, y, 0, j < n ? 0.085 : 0.05, j < n ? [KINDS.height, KINDS.motion, KINDS.electric, KINDS.light][i] : "#ff5a3c", j < n ? "Still useful" : "Lost as heat");
      }
    });
    say(0, ["Nothing disappears", "but a part becomes heat each time"], 0, -1.55);
  }
  if (step === 2) {
    const h = 0.5 + 0.5 * Math.sin(t * 1.6), x = mix3(-0.6, 1, h);
    for (let i = 0; i < 46; i++) {
      const f = seed(i), g = seed(i + 60), w = 0.1 * Math.sin(t * 9 + i);
      put(mix3(-1.9, x - 0.2, f) * K + w * 0.3, (g - 0.5) * 1.3 + w * 0.4, 0, 0.07, h > 0.5 ? "#ff7a3a" : "#7fc4ff", "Gas");
    }
    for (let i = 0; i < 9; i++) put(x * K, -0.75 + i * 0.19, 0.05, 0.1, "#dfe5ea", "Piston");
    for (const s of [-1, 1]) for (let i = 0; i < 20; i++) put((-2.1 + i * 0.18) * K, s * 0.92, 0, 0.05, "#cfd8e0", "Cylinder");
    say(0, "hot gas pushes", -1.2, 1.5, h > 0.5);
    say(1, "then it must cool down", 1.2, 1.5, h <= 0.5);
    say(2, "Without a cold side it does not work", 0, -1.6);
  }
  if (step === 3) {
    [[-1.9, 100, 0.27], [0, 300, 0.52], [1.9, 600, 0.69]].forEach(([x, T_, e], i) => {
      for (let j = 0; j < 20; j++) put((x + (j % 4 - 1.5) * 0.22) * K, -0.8 + Math.floor(j / 4) * 0.3, 0, 0.11, j / 20 < e ? KINDS.motion : "#6f8fb8", j / 20 < e ? "Motion, at best" : "Heat for the cold side");
      say(i, [`${T_} °C`, `${Math.round(e * 100)} %`], x, 1.35);
    });
    say(3, "The hotter, the more can become motion", 0, -1.6);
  }
}, { zoom: 1.3 });

// app/labs/crazy-lab.js
import { KINDS as KINDS2, MOD as MOD2, START as START2, GOAL as GOAL2, flow, wrongAt, order, hunt, lost, carnot, job } from "./crazy-physics.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>Energy changes from one form into another. Nothing is lost, but each time a part becomes heat.</p></div>
<div><h3>How the rounds work</h3><p><b>The chain:</b> put the machines into the gaps so that the colours of the sockets match. Each task is new.</p><p><b>Hunt for the heat:</b> 1000 joules run through three machines. Which one wastes the most? Five chains.</p><p><b>The engine:</b> set fire and cooling so that exactly the wanted share can become motion.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Look at the joules:</b> it is not the worst machine that always loses most. It also matters how much still reaches it.</li><li><b>Make the water warmer.</b> The engine gets worse, although the fire is the same.</li><li><b>Build a circle in your head:</b> motor, dynamo, motor. Why does it stop?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Where does the energy of a braking bicycle go?</li><li>Why does a power station stand at a river?</li><li>Why can nobody build a machine that runs for ever?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Build a chain with a hand dynamo, a lamp, a solar cell and a small motor. Steam engines get very hot and are under pressure: only a tested model, only with the teacher, and with glasses.</p></div>
<div><h3>Where it fits</h3><p>Middle school: energy (NGSS MS-PS3-5). High school: HS-PS3-1, HS-PS3-3. AP Physics 2, unit 9: heat engines. In Georgia: grades 8 and 10, kinds of energy, efficiency, heat engines, and exam sections 3 and 5.</p></div>
<div><h3>What is real and what is simplified</h3><p>Each machine has one typical efficiency: water wheel 85 %, dynamo and motor 90 %, lamp 40 %, solar cell 20 %, small steam engine 10 %. Real machines differ. For the engine we show the highest share that nature allows, one minus cold divided by hot, both in kelvin. Real engines reach about half to two thirds of it.</p></div>`;
var LEARNED = ["Energy changes its form, but never its amount.", "With every change a part becomes heat.", "A heat engine needs a hot side and a cold side."];
var ASK = [
  { q: "A ball bounces lower each time. Where did the energy go?", right: "It became heat and sound", wrong: ["It disappeared", "It is still in the height"], why: "The ball and the floor get a tiny bit warmer. The amount of energy stays the same." },
  { q: "Three machines each pass on half. How much arrives at the end?", right: "One eighth", wrong: ["One third", "One half"], why: "Half of half of half: 0.5 times 0.5 times 0.5 is 0.125." },
  { q: "Why can a steam engine never turn all the heat into motion?", right: "It has to give heat to the cold side", wrong: ["It is built too badly", "The steam escapes"], why: "Without a cold side the piston cannot come back. That is a law of nature, not a mistake." }
];
var NAME = { wheel: "Water wheel", dynamo: "Dynamo", lamp: "Lamp", solar: "Solar cell", motor: "Motor", steam: "Steam engine", burner: "Burner", heater: "Heating coil", cells: "Battery", lift: "Hoist", lake: "Water, high up", sun: "Sun", wood: "Wood", bell: "Bell", toast: "Toaster", star: "Star", flag: "Flag" };
var KN = { height: "height", motion: "motion", electric: "electricity", light: "light", heat: "heat", chem: "fuel" };
var GN = { bell: "the bell rings", toast: "the toast is ready", star: "the star shines", flag: "the flag goes up" };
var W = 1.95;
var SH = 2.55;
var KEYS = Object.keys(MOD2);
var crazy_lab_default = kitLab({
  id: "crazy",
  title: "Crazy energy machine",
  blurb: "Build a chain until the bell rings.",
  topic: "Kinds of energy, heat engines",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createCrazyFilm, at: [8, 17, 26], end: 36, captions: [[0, "Height becomes motion, motion becomes electricity, electricity becomes light."], [8, "At every step a part turns into heat. It is not gone, but it is no longer useful."], [17, "A heat engine: hot gas pushes the piston out. To come back, it has to give heat away."], [26, "The bigger the gap between hot and cold, the more can become motion. Never all of it."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B2 = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 140, puffs: 50, drops: 10 }), P = V2(), L0 = V2(), GC = new T2.Group(), GE = new T2.Group();
    group.add(B2);
    B2.add(GC, GE);
    const ghost = mesh2(box2(9.8, 5, 0.5), new T2.MeshBasicMaterial({ visible: false }), 0, 2.6, 0, B2);
    ghost.castShadow = false;
    const shelf = new T2.Group();
    GC.add(shelf);
    mesh2(box2(10.2, 0.2, 1.7, 0.06), paint2("#a8673a", { roughness: 0.45, clearcoat: 0.5 }), 0, SH - 0.1, -0.2, shelf);
    for (const x of [-4.8, 4.8]) mesh2(box2(0.24, SH - 0.15, 1.4, 0.05), paint2("#8a5a34"), x, SH / 2 - 0.1, -0.3, shelf);
    mesh2(box2(9.4, 1.5, 0.1, 0.03), paint2("#c98f52", { roughness: 0.6 }), 0, 1.6, -0.95, shelf);
    const ends = Object.fromEntries([...Object.keys(START2), ...Object.keys(GOAL2)].map((k) => {
      const m = makeMachine(k);
      m.g.visible = false;
      GC.add(m.g);
      return [k, m];
    })), mods = Object.fromEntries(KEYS.map((k) => {
      const m = makeMachine(k), h = new T2.Group();
      h.add(m.g);
      h.userData = { mouth: 1.2, hit: [1.6, 2.2] };
      H.add(k, h, { kind: "drop", name: NAME[k], mouth: 1.2 });
      return [k, m];
    })), slots = [0, 1, 2].map(() => {
      const s = makeSlot();
      GC.add(s.g);
      return s;
    }), dots = Object.fromEntries(Object.entries(KINDS2).map(([k, h]) => {
      const d = makeDots(40, h, 0.075);
      GC.add(d.im);
      return [k, d];
    })), num = [0, 1, 2, 3, 4].map(() => {
      const l = label(0.5, 340, 84);
      GC.add(l);
      return l;
    });
    const eng = makeEngine(), bands = makeBands(), hd = makeDisplay(1.9, 0.56, "#ff9a7a", "#2a0c08"), cd = makeDisplay(1.9, 0.56, "#8fd6ff", "#081c2a"), ed = makeDisplay(2.1, 0.8);
    GE.add(eng.g, bands.g, hd.g, cd.g, ed.g);
    hd.g.position.set(-3.2, 3.9, 0);
    cd.g.position.set(0.95, 0.55, 1.75);
    ed.g.position.set(3.5, 4.7, -0.4);
    bands.g.position.set(0.3, 4.55, -0.5);
    let o = null, slot = [null, null, null], lvl = 0, plan = [1, 2, 3], tries = 0, tot = 0, run = -1, rt = 0, J = [], sc = 1, on = {}, guess = -1, got = 0, th = 300, tc = 20, goal = 40, time = 0, ok = 0, spin = 0, narrow = false;
    const wx = (x) => B2.position.x + x * sc, mw = (x, y, z = 0.4) => B2.localToWorld(P.set(x, y, z)), n = () => o ? o.n : 3, sx = (i) => (i - (n() + 1) / 2) * W, show = (k) => {
      S.k = k;
      GC.visible = k === "chain";
      GE.visible = k === "engine";
    }, ordered = () => [o.s, ...slot.slice(0, n()), o.g], all = () => ({ ...ends, ...mods });
    const row = () => {
      const r = {};
      KEYS.forEach((k) => {
        r[k] = [wx(0), 9, 0];
      });
      if (!o) return r;
      const T_ = S.mode === "heat" ? [] : o.tray;
      T_.forEach((k, i) => {
        const j = slot.indexOf(k);
        if (j < 0) {
          r[k] = [wx((i - (T_.length - 1) / 2) * W), 0.9 * sc, 0];
        }
      });
      slot.forEach((k, j) => {
        if (k) r[k] = [wx(sx(j + 1)), -0.2 * sc, SH * sc];
      });
      return r;
    }, lay = (snap_) => {
      H.layout(row());
      if (snap_) for (const k of KEYS) {
        const it = H.items[k];
        it.pos.copy(it.home);
      }
    }, put = (k, j) => {
      const w = slot.indexOf(k);
      if (w >= 0) slot[w] = null;
      if (slot[j] && w >= 0) slot[w] = slot[j];
      slot[j] = k;
      lay();
      c.relay();
      c.refresh();
    };
    const fresh = (q) => {
      o = q;
      slot = [null, null, null];
      tries = 0;
      run = -1;
      J = [];
      for (const k in ends) ends[k].g.visible = k === o.s || k === o.g;
      ends[o.s].g.position.set(sx(0), SH, -0.2);
      ends[o.g].g.position.set(sx(n() + 1), SH, -0.2);
      slots.forEach((s, i) => {
        s.g.visible = i < n();
        s.g.position.set(sx(i + 1), SH, -0.2);
      });
      lay(true);
    }, start = () => {
      if (S.phase !== "build" || slot.slice(0, n()).some((k) => !k)) return;
      tries++;
      run = 0;
      rt = 0;
      J = flow(slot.slice(0, n()));
      c.go("run");
    }, tgt = () => Array.from({ length: n() }, (_, j) => ({ x: wx(sx(j + 1)), z: -0.2 * sc, top: (SH + 0.9) * sc, r: 0.9, bottom: () => SH * sc, place: true, j, label: `gap ${j + 1}` })), listed = () => o ? S.mode === "heat" ? o.sol : o.tray : [];
    const e = () => carnot(th, tc), setT = (a, b) => {
      th = clamp2(th + a, 100, 600);
      tc = clamp2(tc + b, 0, 90);
      c.sound.pop(a ? 300 + th : 700 - tc * 3, 0.06, 1);
      c.refresh();
    }, tap = (i) => {
      if (S.phase !== "ask") return;
      guess = i;
      const w = i === o.worst;
      if (w) got++;
      S.right = w;
      c.chord(w, w ? 587 : 300);
      mw(sx(o.worst + 1), SH + 1.4, 0.8);
      fx.steam(P.x, P.y, P.z, 16, 0.6, 1.4, "#ff8a6a", 0.8);
      c.go("tell");
    };
    return {
      first: "chain",
      views: (q) => q === "steam" ? "engine" : "chain",
      modes: { chain() {
        show("chain");
        lvl = 0;
        tot = 0;
        plan = [1, 2, 3];
        const q = { s: "lake", g: "star", n: 3, sol: ["wheel", "dynamo", "lamp"], tray: ["wheel", "dynamo", "lamp"] };
        fresh(q);
        slot = [...q.sol];
        lay(true);
        c.go("b1");
      }, heat() {
        show("chain");
        lvl = 0;
        got = 0;
        fresh(hunt());
        slot = [...o.sol];
        lay(true);
        c.go("ask0");
      }, steam() {
        show("engine");
        th = 100;
        tc = 0;
        time = 0;
        lvl = 0;
        c.go("b2");
      } },
      phases: {
        b1: { step: 1, items: listed, hint: "1000 joules start at the top. How many arrive as light?", buttons: [["All 1000", c.bet("a1", 0, "demo")], ["About 300", c.bet("a1", 1, "demo")], ["Nothing", c.bet("a1", 0, "demo")]] },
        demo: { step: 1, quiet: true, items: listed, enter: () => {
          run = 0;
          rt = 0;
          J = flow(slot);
        }, hint: "306 joules of light. The rest is not gone: it became heat, most of it in the lamp." },
        build: { step: () => S.mode === "chain" ? lvl + 2 : null, items: listed, next: () => {
          const j = o.sol.findIndex((k, i) => slot[i] !== k);
          return j < 0 ? null : { key: o.sol[j], to: tgt()[j] };
        }, hint: () => slot.slice(0, n()).every(Boolean) ? "All gaps are full. Start the machine!" : `Put machines into the gaps until ${GN[o.g]}. Equal colours fit together.`, buttons: () => [["Empty it", () => {
          slot = [null, null, null];
          lay();
          c.relay();
          c.refresh();
        }], ["Start!", start, true]], stuck: "Put a machine into each gap, then press Start." },
        run: { quiet: true, items: listed, step: () => S.mode === "chain" ? lvl + 2 : null, hint: () => run < 1 ? "It starts …" : `Now it is ${KN[run <= n() ? MOD2[slot[run - 1]][1] : GOAL2[o.g]]}.` },
        bad: { quiet: true, items: listed, hint: () => S.w >= n() ? `${NAME[o.g]} needs ${KN[GOAL2[o.g]]}. This gives ${KN[S.has]}.` : `${NAME[slot[S.w]]} needs ${KN[MOD2[slot[S.w]][0]]}. This gives ${KN[S.has]}.` },
        good: { quiet: true, items: listed, hint: () => `It works! ${J.at(-1)} of 1000 joules arrive.` },
        ask0: { items: listed, hint: "Now we hunt for the lost heat. 1000 joules go in on the left.", buttons: [["Go!", () => {
          run = 0;
          rt = 0;
          J = flow(o.sol);
          c.go("pass");
        }, true]], stuck: "Press Go." },
        pass: { quiet: true, items: listed, hint: "Watch the numbers …" },
        ask: { items: listed, hint: () => `Chain ${lvl + 1} of 5. Which machine lost the most joules?`, buttons: () => o.sol.map((k, i) => [NAME[k], () => tap(i)]) },
        tell: { items: listed, hint: () => {
          const l = lost(o.sol), k = NAME[o.sol[o.worst]];
          return `${S.right ? "Yes!" : "No."} ${k}: ${l[o.worst]} J became heat.`;
        }, buttons: () => [[lvl < 4 ? "Next chain" : "To the result", () => {
          if (lvl < 4) {
            lvl++;
            fresh(hunt(o));
            slot = [...o.sol];
            lay(true);
            guess = -1;
            run = 0;
            rt = 0;
            J = flow(o.sol);
            c.relay();
            c.go("pass");
          } else {
            c.addRun({ k: "heat", n: got });
            c.win({ heat: 1, n: got });
          }
        }, true]], stuck: "Press Next chain." },
        b2: { hint: "Fire at 100 °C, ice water at 0 °C. Which share of the heat can become motion, at the very best?", buttons: [["All of it", c.bet("a2", 0, "why")], ["Half", c.bet("a2", 0, "why")], ["About a quarter", c.bet("a2", 1, "why")]] },
        why: { quiet: true, hint: "27 %. In kelvin: 1 minus 273 divided by 373. The rest must go into the cold water." },
        tune: { enter: () => {
          ok = 0;
        }, next: () => null, hint: () => `Order ${lvl + 1} of 4: exactly ${goal} % motion. Set the fire and the water.`, buttons: [["Fire −", () => setT(-25, 0)], ["Fire +", () => setT(25, 0)], ["Water −", () => setT(0, -10)], ["Water +", () => setT(0, 10)]], stuck: "Change the fire or the water." },
        tuned: { quiet: true, hint: () => `Exactly! ${th} °C against ${tc} °C.` },
        done: { items: () => S.k === "chain" ? listed() : [] }
      },
      targets: (i) => MOD2[i.key] && S.phase === "build" ? tgt() : [],
      bestTarget: (i) => {
        const T_ = tgt(), j = slot.slice(0, n()).findIndex((k) => !k);
        return T_[j < 0 ? 0 : j];
      },
      onDrop(i, t) {
        put(i.key, t.j);
        c.sound.pop(330 + t.j * 90, 0.12, 0.8);
      },
      onTap() {
      },
      layout(q) {
        narrow = q;
        sc = q ? 0.56 : 1;
        B2.scale.setScalar(sc);
        B2.position.set(q ? 0 : -1.35, 0, q ? -0.4 : 0);
        for (const k of KEYS) {
          const it = H.items[k];
          it.model.scale.setScalar(sc * (q ? 0.92 : 0.9));
          it.hit.scale.setScalar(sc);
        }
        for (const k in ends) ends[k].g.scale.setScalar(0.9);
        return { items: row(), elephant: q ? [0.3, 2.5, 7.6, -0.45] : [1, 6.9, -0.1, -0.62], frame: { tall: q ? 5.6 : 6.2, wide: q ? 6.6 : 14.8, lift: q ? 2.1 : 2.75, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        let lk = L0.set(B2.position.x, 3 * sc, 0.5), dim = 0.06;
        if (S.k === "chain" && o) {
          const seq = ordered(), M_ = all(), moving = p === "run" || p === "demo" || p === "pass";
          if (moving && run >= 0) {
            rt += f;
            const bad = p === "run" ? wrongAt(o.s, slot.slice(0, n()), o.g) : -1;
            if (rt > 1.15) {
              rt = 0;
              run++;
              if (p === "run" && bad >= 0 && run === bad + 1) {
                S.w = bad;
                S.has = bad === 0 ? START2[o.s] : MOD2[slot[bad - 1]][1];
                mw(sx(bad + 1), SH + 1.8, 0.5);
                fx.steam(P.x, P.y, P.z, 26, 0.7, 1.2, "#8a8f98", 0.8);
                c.sound.pop(140, 0.3, 0.6);
                run = -1;
                c.go("bad");
              } else {
                c.sound.pop(420 + run * 90, 0.1, 1.1);
                if (run > n() + 1) {
                  run = 99;
                  if (p === "run") {
                    tot += tries;
                    c.chord(true, 523 + lvl * 50);
                    if (o.g === "bell") c.sound.note?.(1318, 0.25, 2.4);
                    mw(sx(n() + 1), SH + 2.2, 0.5);
                    fx.spark(P.x, P.y, P.z, 90, 4, "#ffd34d");
                    c.go("good");
                  } else if (p === "pass") c.go("ask");
                } else c.refresh();
              }
            }
          }
          for (const k in M_) {
            const i = seq.indexOf(k), want = i >= 0 && (run === 99 || run > i || run === i && rt > 0.3) && !["build", "b1", "ask0", "bad"].includes(p) ? 1 : 0;
            on[k] = (on[k] || 0) + (want - (on[k] || 0)) * damp(5, f);
            M_[k].tick(f, t, on[k]);
            let h = 0;
            if ((p === "tell" || p === "done" && S.mode === "heat") && i > 0 && i <= n()) h = lost(o.sol)[i - 1] / 1e3 * 1;
            if (p === "demo" && run === 99 && i > 0 && i <= n()) h = lost(slot)[i - 1] / 1e3 * 1.1;
            M_[k].h = (M_[k].h || 0) + (h - (M_[k].h || 0)) * damp(3, f);
            M_[k].heat(M_[k].h * (0.85 + 0.15 * Math.sin(t * 5)));
          }
          for (const k in dots) dots[k].clear();
          if (run >= 0 && p !== "build") for (let i = 0; i < seq.length - 1; i++) {
            if (run <= i && run !== 99) continue;
            const kind = i === 0 ? START2[o.s] : MOD2[seq[i]]?.[1];
            if (!kind || !J[i]) continue;
            const m = Math.max(2, Math.round(J[i] / 1e3 * 9));
            for (let j = 0; j < m; j++) {
              const q = (t * 0.9 + j / m) % 1, x = mix2(sx(i) + 0.72, sx(i + 1) - 0.72, q);
              dots[kind].add(x, SH + 0.4 + Math.sin(q * Math.PI) * 0.3, 0.1, 1);
            }
          }
          num.forEach((l, i) => {
            const vis = J.length && i <= n() && (run === 99 || run > i) && p !== "build" && p !== "bad" && p !== "b1" && p !== "ask0";
            l.visible = !!vis;
            if (vis) {
              l.position.set(sx(i) + W / 2, SH + 1.1, 0.75);
              l.say(`${J[i]} J`);
            }
          });
          slots.forEach((s, i) => {
            s.g.visible = i < n() && !slot[i];
            s.m.opacity = 0.5 + 0.35 * Math.sin(t * 4 + i);
          });
          if (p === "demo" && run === 99 && (S.dd = (S.dd || 0) + f) > 4.6) {
            S.dd = 0;
            lvl = 0;
            fresh(order(plan[0]));
            c.relay();
            c.go("build");
          }
          if (p === "bad" && S.t > 3.2) c.go("build");
          if (p === "good" && S.t > 3) {
            if (lvl < plan.length - 1) {
              lvl++;
              fresh(order(plan[lvl], o));
              c.relay();
              c.go("build");
            } else {
              c.addRun({ k: "chain", n: tot });
              c.win({ chain: 1, n: tot });
            }
          }
          if (run >= 0 && run < 90) lk = mw(sx(Math.min(run, n() + 1)), SH + 1.4);
        }
        if (S.k === "engine") {
          const k = e();
          spin += (1.2 + k * 7 - spin) * damp(3, f);
          const out = eng.tick(f, t, (th - 100) / 500, tc / 90, spin);
          if (out !== S.out) {
            S.out = out;
            c.sound.pop(out ? 150 : 110, 0.06, 0.6);
            if (out && Math.random() < 0.8) {
              mw(-1.1, 3.35, -0.1);
              fx.steam(P.x, P.y, P.z, 3, 0.3, 1.4, "#ffffff", 0.25);
            }
          }
          S.kb = (S.kb ?? k) + (k - (S.kb ?? k)) * damp(5, f);
          bands.set(S.kb);
          hd.say(`${th} °C`);
          cd.say(`${tc} °C`);
          ed.say(`${Math.round(k * 100)} %`);
          if (p === "why" && S.t > 5.5) {
            th = 300;
            tc = 50;
            goal = job();
            lvl = 0;
            c.go("tune");
          }
          if (p === "tune") {
            time += f;
            if (Math.round(k * 100) === goal) {
              ok += f;
              if (ok > 0.9) {
                c.chord(true, 523 + lvl * 50);
                mw(2.6, 2.6, 0.8);
                fx.spark(P.x, P.y, P.z, 60, 3.6, "#ffd34d");
                c.go("tuned");
              }
            } else ok = 0;
          }
          if (p === "tuned" && S.t > 2) {
            if (lvl < 3) {
              lvl++;
              goal = job(goal);
              c.go("tune");
            } else {
              const s = Math.round(time);
              c.addRun({ k: "steam", n: s });
              c.win({ steam: 1, s });
            }
          }
          lk = L0.set(wx(2.5), 2 * sc, 0);
        }
        stage.dim += (dim - stage.dim) * damp(3, f);
        return { look: p === "done" ? null : lk, wow: p === "good" ? 0.7 : 0 };
      },
      over: (r) => r.chain ? "Every colour in its place!" : r.heat ? `You found the heat ${r.n} times out of 5.` : `Four orders in ${r.s} seconds!`,
      after: (r) => r.chain ? [["Three new chains", () => {
        S.mode = "chain";
        c.start("chain");
      }], ["Hunt for the heat", "heat"]] : r.heat ? [["Five new chains", "heat"], ["The engine", "steam"]] : [["Four new orders", "steam"], ["The chain", "chain"]],
      next: [["Hunt for the heat", "Which machine wastes most?", "heat", "heat"], ["The engine", "Fire against ice", "steam", "steam"], ["Where does it go?", "Energy never disappears", "film"]],
      card: (r) => r.chain ? { n: r.n, unit: "", label: "tries for three chains", say: S.a1 ? "And you knew the 300 joules." : "Each machine takes its share as heat.", bars: [["Water wheel", 85, "#ff8a2b"], ["Dynamo", 90, "#ffd21f"], ["Lamp", 40, "#fff0a0"]].map(([a, v, h], i) => ({ name: a, v, text: `${v} %`, fill: h, main: i === 2 })), ask: ASK[0] } : r.heat ? { n: r.n, unit: "", label: "of 5 found", say: r.n === 5 ? "You see heat like a camera!" : "Look at the joules, not only at the percent.", bars: [["Heating coil", 0], ["Dynamo", 10], ["Lamp", 60], ["Solar cell", 80], ["Steam engine", 90]].map(([a, v], i) => ({ name: a, v: Math.max(1, v), text: `${v} %`, fill: "#ff5a3c", main: i === 4 })), ask: ASK[1] } : { n: r.s, unit: "s", label: "for four orders", say: ((b) => b && r.s <= b ? "The best time in this class!" : `The best time in this class: ${b} s.`)(c.best("steam", true)), bars: [[100, 20], [300, 20], [600, 20]].map(([a, b], i) => ({ name: `${a} °C and ${b} °C`, v: carnot(a, b) * 100, text: `${Math.round(carnot(a, b) * 100)} %`, fill: "#ff8a2b", main: i === 2 })), ask: ASK[2] },
      stats: () => S.k === "engine" ? [[`${th} °C`, "fire"], [`${tc} °C`, "water"], [`${Math.round(e() * 100)} %`, "motion at best"]] : S.mode === "heat" ? [[`${lvl + 1} / 5`, "chain"], [`${got}`, "found"], ["1000 J", "go in"]] : [[S.phase === "b1" || S.phase === "demo" ? "–" : `${lvl + 1} / 3`, "chain"], [`${tries}`, "tries"], [run === 99 && J.length ? `${J.at(-1)} J` : "–", "arrive"]],
      chartEmpty: "Every machine lands here.",
      row: (r) => r.k === "heat" ? ["Hunt for the heat", `${r.n} / 5`, Math.max(6, r.n * 20), "#ff5a3c"] : r.k === "steam" ? ["The engine", `${r.n} s`, 5e3 / Math.max(50, r.n), "#ff8a2b"] : ["Three chains", `${r.n}`, 300 / Math.max(3, r.n), "#ffd21f"],
      debug: { solve: () => {
        slot = [...o.sol, null, null].slice(0, 3);
        lay();
        c.relay();
        start();
      }, wrong: () => {
        const r = o.tray.filter((k) => k !== o.sol[0]);
        slot = [r[0], n() > 1 ? r[1] : null, n() > 2 ? r[2] : null];
        lay();
        c.relay();
        start();
      }, tapWorst: () => tap(o.worst), tapBad: () => tap((o.worst + 1) % 3), tune: () => {
        for (let h = 100; h <= 600; h += 25) for (let q = 0; q <= 90; q += 10) if (Math.round(carnot(h, q) * 100) === goal) {
          th = h;
          tc = q;
        }
        c.refresh();
      }, info: () => [o.s, o.sol, o.g] }
    };
  }
});
export {
  crazy_lab_default as default
};
