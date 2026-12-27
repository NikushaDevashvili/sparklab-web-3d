// app/labs/radio-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";
import { makeDisplay } from "../core/circuit.js";
import { label } from "../core/rice.js";

// app/core/radio.js
import * as T from "three";
import { V, clamp, mix } from "../core/util.js";
import { mesh, paint, box, turned, print, write, FONT } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { makeFilm } from "../core/filmkit.js";
import { gauss } from "./radio-physics.js";
var dark = () => paint("#2b333c", { roughness: 0.35, clearcoat: 0.6 });
var M4 = new T.Matrix4();
var D_ = null;
var disc = () => {
  if (D_) return D_;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const q = c.getContext("2d"), g = q.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,.4)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  q.fillStyle = g;
  q.fillRect(0, 0, 128, 128);
  return D_ = new T.CanvasTexture(c);
};
var DRAW = {
  // simple pictures, drawn round (0,0) in a square of ±1
  sun(q) {
    q.fillStyle = "#ffb52e";
    q.beginPath();
    q.arc(0, 0, 0.5, 0, 7);
    q.fill();
    q.strokeStyle = "#ffb52e";
    q.lineWidth = 0.15;
    q.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785;
      q.beginPath();
      q.moveTo(Math.cos(a) * 0.7, Math.sin(a) * 0.7);
      q.lineTo(Math.cos(a) * 0.95, Math.sin(a) * 0.95);
      q.stroke();
    }
  },
  moon(q) {
    q.fillStyle = "#6f7fe0";
    q.beginPath();
    q.arc(0, 0, 0.82, 0.9, 5.4);
    q.arc(0.42, -0.12, 0.62, 4.9, 1.35, true);
    q.fill();
  },
  star(q) {
    q.fillStyle = "#f7c51e";
    q.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = i * 0.6283 - 1.5708, r = i % 2 ? 0.4 : 0.95;
      q.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    q.fill();
  },
  heart(q) {
    q.fillStyle = "#ef3f5e";
    q.beginPath();
    q.moveTo(0, 0.85);
    q.bezierCurveTo(-1.5, -0.2, -0.75, -1.1, 0, -0.35);
    q.bezierCurveTo(0.75, -1.1, 1.5, -0.2, 0, 0.85);
    q.fill();
  },
  fish(q) {
    q.fillStyle = "#ff8a3c";
    q.beginPath();
    q.ellipse(-0.15, 0, 0.7, 0.45, 0, 0, 7);
    q.fill();
    q.beginPath();
    q.moveTo(0.4, 0);
    q.lineTo(0.95, -0.45);
    q.lineTo(0.95, 0.45);
    q.fill();
    q.fillStyle = "#20262e";
    q.beginPath();
    q.arc(-0.5, -0.1, 0.09, 0, 7);
    q.fill();
  },
  house(q) {
    q.fillStyle = "#c4704a";
    q.fillRect(-0.6, -0.1, 1.2, 0.9);
    q.fillStyle = "#8a3a2a";
    q.beginPath();
    q.moveTo(-0.85, -0.08);
    q.lineTo(0, -0.9);
    q.lineTo(0.85, -0.08);
    q.fill();
    q.fillStyle = "#ffe08a";
    q.fillRect(-0.15, 0.25, 0.32, 0.55);
  },
  tree(q) {
    q.fillStyle = "#7a4a24";
    q.fillRect(-0.12, 0.3, 0.24, 0.6);
    q.fillStyle = "#2f9a4a";
    q.beginPath();
    q.arc(0, -0.25, 0.62, 0, 7);
    q.fill();
  },
  boat(q) {
    q.fillStyle = "#2f7be0";
    q.beginPath();
    q.moveTo(-0.9, 0.3);
    q.lineTo(0.9, 0.3);
    q.lineTo(0.55, 0.8);
    q.lineTo(-0.55, 0.8);
    q.fill();
    q.fillStyle = "#8a93a0";
    q.fillRect(-0.05, -0.9, 0.09, 1.2);
    q.fillStyle = "#ef3f5e";
    q.beginPath();
    q.moveTo(0.1, -0.85);
    q.lineTo(0.8, 0.15);
    q.lineTo(0.1, 0.15);
    q.fill();
  },
  radio(q) {
    q.strokeStyle = "#8a4a2a";
    q.lineWidth = 0.1;
    q.beginPath();
    q.moveTo(-0.35, 0.9);
    q.lineTo(0, -0.45);
    q.lineTo(0.35, 0.9);
    q.moveTo(-0.2, 0.3);
    q.lineTo(0.2, 0.3);
    q.stroke();
    q.strokeStyle = "#ef3f5e";
    for (const r of [0.35, 0.6]) for (const s of [0, Math.PI]) {
      q.beginPath();
      q.arc(0, -0.5, r, s - 0.6, s + 0.6);
      q.stroke();
    }
  },
  micro(q) {
    q.fillStyle = "#5b6672";
    q.beginPath();
    q.roundRect(-0.95, -0.55, 1.9, 1.1, 0.12);
    q.fill();
    q.fillStyle = "#ffe08a";
    q.fillRect(-0.8, -0.4, 1.15, 0.8);
    q.fillStyle = "#c4704a";
    q.beginPath();
    q.arc(-0.22, 0.1, 0.28, Math.PI, 0);
    q.fill();
    q.fillStyle = "#dfe5ea";
    for (const y of [-0.25, 0, 0.25]) {
      q.beginPath();
      q.arc(0.65, y, 0.08, 0, 7);
      q.fill();
    }
  },
  fire(q) {
    q.fillStyle = "#ff6a1a";
    q.beginPath();
    q.moveTo(0, -0.95);
    q.bezierCurveTo(0.9, -0.1, 0.7, 0.8, 0, 0.85);
    q.bezierCurveTo(-0.7, 0.8, -0.9, -0.1, 0, -0.95);
    q.fill();
    q.fillStyle = "#ffd23f";
    q.beginPath();
    q.moveTo(0, -0.25);
    q.bezierCurveTo(0.45, 0.2, 0.35, 0.75, 0, 0.78);
    q.bezierCurveTo(-0.35, 0.75, -0.45, 0.2, 0, -0.25);
    q.fill();
  },
  rainbow(q) {
    ["#ef3f3f", "#ff9a2e", "#ffe03f", "#3fb95a", "#3f8cff", "#8a5cf0"].forEach((c, i) => {
      q.strokeStyle = c;
      q.lineWidth = 0.13;
      q.beginPath();
      q.arc(0, 0.6, 0.92 - i * 0.125, Math.PI, 0);
      q.stroke();
    });
  },
  glasses(q) {
    q.fillStyle = "#20262e";
    for (const s of [-1, 1]) {
      q.beginPath();
      q.roundRect(s * 0.5 - 0.38, -0.3, 0.76, 0.6, 0.22);
      q.fill();
    }
    q.fillRect(-0.2, -0.22, 0.4, 0.11);
    q.fillStyle = "rgba(255,255,255,.35)";
    for (const s of [-1, 1]) q.fillRect(s * 0.5 - 0.25, -0.2, 0.16, 0.3);
  },
  bone(q) {
    q.fillStyle = "#10202c";
    q.beginPath();
    q.roundRect(-0.9, -0.9, 1.8, 1.8, 0.15);
    q.fill();
    q.fillStyle = "#e8f6ff";
    q.save();
    q.rotate(0.6);
    q.fillRect(-0.5, -0.11, 1, 0.22);
    for (const x of [-0.52, 0.52]) for (const y of [-0.13, 0.13]) {
      q.beginPath();
      q.arc(x, y, 0.18, 0, 7);
      q.fill();
    }
    q.restore();
  }
};
var face = (k, w, h, more) => print(w, h, (q, W, H) => {
  q.fillStyle = "#fffaf0";
  q.fillRect(0, 0, W, H);
  q.save();
  q.translate(W / 2, more ? H * 0.38 : H / 2);
  q.scale(W * 0.34, W * 0.34);
  DRAW[k](q);
  q.restore();
  more?.(q, W, H);
});
function makeTile(k, code2) {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ map: face(k, 256, 300, (q, W, H) => {
    q.fillStyle = "#20262e";
    const w = code2.map((c) => c ? 60 : 24), s = 18;
    let x = W / 2 - (w[0] + w[1] + w[2] + 2 * s) / 2;
    code2.forEach((c, i) => {
      q.beginPath();
      q.roundRect(x, H * 0.84 - 12, w[i], 24, 12);
      q.fill();
      x += w[i] + s;
    });
  }), roughness: 0.5, emissive: "#ffffff", emissiveIntensity: 0 });
  m.emissiveMap = m.map;
  mesh(box(1.16, 1.36, 0.14, 0.06), paint("#a8673a", { roughness: 0.4, clearcoat: 0.5 }), 0, 0, 0, g);
  const f = mesh(new T.PlaneGeometry(1.02, 1.2), m, 0, 0, 0.075, g);
  f.castShadow = false;
  g.userData = { mouth: 0.4, hit: [1.2, 1.4] };
  return { g, m };
}
function makeCardW(k) {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ map: face(k, 256, 256), roughness: 0.5, emissive: "#ffffff", emissiveIntensity: 0.1 });
  m.emissiveMap = m.map;
  mesh(box(1.3, 1.3, 0.16, 0.08), paint("#3d6fd0", { roughness: 0.35, clearcoat: 0.7 }), 0, 0.72, 0, g);
  const f = mesh(new T.PlaneGeometry(1.14, 1.14), m, 0, 0.72, 0.085, g);
  f.castShadow = false;
  mesh(box(1, 0.1, 0.6, 0.03), dark(), 0, 0.05, 0, g);
  g.userData = { mouth: 0.8, hit: [1.35, 1.5] };
  return g;
}
function makeLighthouse() {
  const g = new T.Group(), s = new T.Group();
  mesh(turned([[0, 0], [1.25, 0, 0.1], [1.05, 0.35, 0.1], [0.8, 0.42], [0, 0.42]], 9), paint("#6b6f78", { flatShading: true }), 0, 0, 0, s);
  for (let i = 0; i < 5; i++) mesh(new T.CylinderGeometry(0.62 - (i + 1) * 0.055, 0.62 - i * 0.055, 0.66, 40), paint(i % 2 ? "#e2473f" : "#fdf8ee", { clearcoat: 0.6 }), 0, 0.75 + i * 0.66, 0, s);
  mesh(new T.CylinderGeometry(0.62, 0.55, 0.14, 40), dark(), 0, 3.76, 0, s);
  mesh(new T.ConeGeometry(0.52, 0.55, 40), paint("#e2473f", { clearcoat: 1 }), 0, 4.85, 0, s);
  for (let i = 0; i < 8; i++) mesh(new T.CylinderGeometry(0.022, 0.022, 0.75, 8), dark(), Math.cos(i * 0.785) * 0.42, 4.2, Math.sin(i * 0.785) * 0.42, s);
  mesh(box(0.26, 0.5, 0.05, 0.02), dark(), 0, 0.72, 0.6, s);
  g.add(fuse(s, { roughness: 0.4, clearcoat: 0.5 }));
  const m = new T.MeshBasicMaterial({ color: "#5a5340", toneMapped: false }), l = mesh(new T.SphereGeometry(0.26, 26, 18), m, 0, 4.2, 0, g), h = mesh(new T.PlaneGeometry(7, 7), new T.MeshBasicMaterial({ color: "#ffe9a0", map: disc(), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }), 0, 4.2, 0.5, g), beam = mesh(new T.PlaneGeometry(5.6, 1.7).translate(2.8, 0, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;uniform float k;void main(){float w=.08+u.x*.9;float y=abs(u.y-.5)*2./w;gl_FragColor=vec4(vec3(1.,.9,.6)*smoothstep(1.,.1,y)*(1.-u.x)*k*.6,1.);}" }), 0.2, 4.2, 0.4, g);
  l.castShadow = h.castShadow = beam.castShadow = false;
  h.userData.fit = beam.userData.fit = false;
  const a = new T.Color("#5a5340"), b = new T.Color("#fff3c0");
  return { g, lit(k) {
    m.color.copy(a).lerp(b, k);
    h.visible = beam.visible = k > 0.01;
    h.material.opacity = k * 0.85;
    beam.material.uniforms.k.value = k;
  } };
}
function makeSigns(n = 3) {
  const g = new T.Group();
  mesh(box(3.4, 0.8, 0.12, 0.1), dark(), 0, 0, -0.08, g);
  const m = new T.MeshBasicMaterial({ color: "#ffe08a", toneMapped: false }), o = new T.MeshBasicMaterial({ color: "#4a5563" }), L = Array.from({ length: n }, (_, i) => {
    const b = mesh(box(1, 0.26, 0.06, 0.1), o, (i - (n - 1) / 2) * 1.02, 0, 0.02, g);
    b.castShadow = false;
    b.userData.fit = false;
    return b;
  });
  return { g, set(a) {
    L.forEach((b, i) => {
      const on = a[i] !== void 0;
      b.material = on ? m : o;
      b.scale.x = on ? a[i] ? 0.84 : 0.28 : 0.12;
    });
  } };
}
function makeRadio() {
  const g = new T.Group(), s = new T.Group();
  mesh(box(5.4, 3, 1.5, 0.28), paint("#9a5a30", { roughness: 0.3, clearcoat: 1 }), 0, 1.6, 0, s);
  for (const x of [-2.1, 2.1]) mesh(box(0.5, 0.16, 1.2, 0.05), dark(), x, 0.06, 0, s);
  g.add(fuse(s, { roughness: 0.3, clearcoat: 1 }));
  const cl = mesh(new T.PlaneGeometry(2, 1.45), new T.MeshStandardMaterial({ roughness: 1, map: print(400, 290, (q, w, h) => {
    q.fillStyle = "#d9bd8a";
    q.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) {
      q.fillStyle = (x + y) % 16 ? "rgba(90,50,20,.35)" : "rgba(255,240,200,.3)";
      q.fillRect(x, y, 4, 4);
    }
  }) }), -1.45, 1.05, 0.76, g);
  cl.castShadow = false;
  const m = new T.MeshBasicMaterial({ color: "#8a7a58", toneMapped: false, map: print(1e3, 200, (q, w, h) => {
    q.fillStyle = "#fff1c4";
    q.fillRect(0, 0, w, h);
    q.fillStyle = "#3a2408";
    q.textAlign = "center";
    q.textBaseline = "middle";
    for (let i = 0; i <= 40; i++) {
      const x = 55 + i * 22.2;
      q.fillRect(x - 1.5, 0, i % 4 ? 3 : 5, i % 4 ? i % 2 ? 26 : 40 : 62);
      if (i % 8 === 0) {
        q.font = `800 58px ${FONT}`;
        q.fillText(String(88 + i / 2), x, 112);
      }
    }
    q.font = `700 36px ${FONT}`;
    q.fillText("MHz", w / 2, 172);
  }) }), sc = mesh(new T.PlaneGeometry(4.6, 0.92), m, 0, 2.42, 0.76, g), nd = mesh(box(0.05, 0.92, 0.05, 0.01), new T.MeshBasicMaterial({ color: "#ff2f2f" }), 0, 2.42, 0.8, g);
  sc.castShadow = nd.castShadow = false;
  const a = new T.Color("#8a7a58"), b = new T.Color("#ffffff");
  return { g, cloth: cl, set(f, k) {
    nd.position.x = (-0.5 + (55 + (f - 88) * 44.4) / 1e3) * 4.6;
    m.color.copy(a).lerp(b, k);
    cl.scale.setScalar(1 + k * 0.02 * Math.sin(performance.now() * 0.05));
  } };
}
function makeWheelR() {
  const g = new T.Group(), w = new T.Group();
  w.position.y = 0.72;
  g.add(w);
  mesh(new T.CylinderGeometry(0.62, 0.66, 0.3, 48).rotateX(Math.PI / 2), paint("#fdf8ee", { roughness: 0.25, clearcoat: 1 }), 0, 0, 0, w);
  mesh(new T.TorusGeometry(0.62, 0.06, 10, 48), new T.MeshStandardMaterial({ color: "#d9a441", metalness: 0.9, roughness: 0.25 }), 0, 0, 0.15, w);
  mesh(new T.SphereGeometry(0.11, 18, 12), paint("#e2333f", { clearcoat: 1 }), 0, 0.4, 0.15, w);
  g.userData = { mouth: 0.72, hit: [1.5, 1.5], wheel: w };
  return g;
}
function makeTowerR() {
  const g = new T.Group(), s = new T.Group(), r = paint("#e2473f"), w = paint("#fdf8ee"), H = 5;
  for (let i = 0; i < 6; i++) {
    const y = i * H / 6, a = 0.85 * (1 - i / 6.4), b = 0.85 * (1 - (i + 1) / 6.4), c = i % 2 ? w : r;
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const l2 = mesh(new T.CylinderGeometry(0.045, 0.05, H / 6 * 1.02, 8), c, x * (a + b) / 2, y + H / 12, z * (a + b) / 2, s);
      l2.rotation.z = x * Math.atan((a - b) / (H / 6));
      l2.rotation.x = -z * Math.atan((a - b) / (H / 6));
    }
    mesh(box(a * 2, 0.05, 0.05, 0.01), c, 0, y + 0.02, a, s);
    mesh(box(a * 2, 0.05, 0.05, 0.01), c, 0, y + 0.02, -a, s);
    const d = mesh(box(Math.hypot(a * 2, H / 6), 0.04, 0.04, 0.01), c, 0, y + H / 12, (a + b) / 2, s);
    d.rotation.z = Math.atan2(H / 6, a * 1.8) * (i % 2 ? 1 : -1);
  }
  mesh(new T.CylinderGeometry(0.03, 0.05, 0.9, 10), r, 0, H + 0.4, 0, s);
  g.add(fuse(s, { roughness: 0.45 }));
  const l = mesh(new T.SphereGeometry(0.12, 16, 12), new T.MeshBasicMaterial({ color: "#ff3b3b", toneMapped: false }), 0, H + 0.9, 0, g);
  l.castShadow = false;
  return { g, lamp: l, top: H + 0.7 };
}
function makeWaveLine(n = 150, hex = "#6fd6ff") {
  const im = new T.InstancedMesh(new T.SphereGeometry(0.05, 8, 6), new T.MeshBasicMaterial({ color: hex, toneMapped: false }), n);
  im.castShadow = false;
  im.frustumCulled = false;
  im.userData.fit = false;
  return { im, set(x0, x1, z, fn, s = 1) {
    for (let i = 0; i < n; i++) {
      const x = mix(x0, x1, i / (n - 1)), y = fn(x);
      im.setMatrixAt(i, M4.makeScale(s, s, s).setPosition(x, y, z));
    }
    im.instanceMatrix.needsUpdate = true;
  } };
}
var PAL = { ".": [0, 0, 1], w: [1, 1, 1], r: [1, 0, 0], y: [1, 1, 0], k: [0, 0, 0], g: [0, 1, 0], c: [0, 1, 1], m: [1, 0, 1] };
var ART = [".......ww.......", "......wwww......", "......wrrw......", ".....wwrrww.....", ".....wwwwww.....", ".....wccccw.....", ".....wccccw.....", ".....wwwwww.....", "....rwwwwwwr....", "...rrwwwwwwrr...", "..rrrwwwwwwrrr..", "..rr.wwwwww.rr..", "......yyyy......", "......yyyy......", ".......yy.......", "gggggggggggggggg"];
function makeCopies() {
  const g = new T.Group(), src = ART.flatMap((r) => [...r].flatMap((c) => PAL[c])), N = src.length, A = new Float32Array(N), D = new Float32Array(N), mk = (x) => {
    const c = document.createElement("canvas");
    c.width = c.height = 16;
    const q = c.getContext("2d"), im = q.createImageData(16, 16), t = new T.CanvasTexture(c);
    t.magFilter = T.NearestFilter;
    t.minFilter = T.LinearFilter;
    t.colorSpace = T.SRGBColorSpace;
    mesh(box(3.5, 3.5, 0.2, 0.12), dark(), x, 0, -0.12, g);
    const p = mesh(new T.PlaneGeometry(3.1, 3.1), new T.MeshBasicMaterial({ map: t, toneMapped: false }), x, 0, 0, g);
    p.castShadow = false;
    return { put(V_) {
      for (let i = 0; i < 256; i++) {
        for (let j = 0; j < 3; j++) im.data[i * 4 + j] = 30 + 225 * clamp(V_[i * 3 + j], 0, 1);
        im.data[i * 4 + 3] = 255;
      }
      q.putImageData(im, 0, 0);
      t.needsUpdate = true;
    } };
  }, a = mk(-2.05), b = mk(2.05), wires = [-1, 1].map((s) => {
    const c = document.createElement("canvas");
    c.width = 620;
    c.height = 150;
    const q = c.getContext("2d"), t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    const p = mesh(new T.PlaneGeometry(3.5, 0.85), new T.MeshBasicMaterial({ map: t, toneMapped: false }), s * 2.05, -2.32, 0, g);
    p.castShadow = false;
    return { q, t };
  });
  let last = new Float32Array(N);
  const S = { g, wrong: 0, fresh() {
    A.set(src);
    D.set(src);
    last.set(src);
    S.wrong = 0;
    S.show();
  }, copy(s, vote = false) {
    for (let i = 0; i < N; i++) {
      A[i] = clamp(A[i] + gauss() * s, -0.4, 1.4);
      const h = () => D[i] + gauss() * s, v = h();
      last[i] = v;
      D[i] = vote ? (v > 0.5) + (h() > 0.5) + (h() > 0.5) > 1 ? 1 : 0 : v > 0.5 ? 1 : 0;
    }
    S.wrong = 0;
    for (let i = 0; i < N; i++) if (D[i] !== src[i]) S.wrong++;
    S.show();
  }, show() {
    a.put(A);
    b.put(D);
    const n = 40, o = 16 * 3 * 4 + 6;
    wires.forEach(({ q, t }, k) => {
      q.fillStyle = "#0c1622";
      q.fillRect(0, 0, 620, 150);
      const y = (v) => 118 - clamp(v, -0.35, 1.35) * 78;
      q.strokeStyle = "rgba(255,255,255,.35)";
      q.setLineDash([10, 8]);
      if (k) {
        q.lineWidth = 3;
        q.beginPath();
        q.moveTo(0, y(0.5));
        q.lineTo(620, y(0.5));
        q.stroke();
      }
      q.setLineDash([]);
      if (k) {
        q.strokeStyle = "rgba(125,255,180,.45)";
        q.lineWidth = 10;
        q.beginPath();
        for (let i = 0; i < n; i++) {
          q.lineTo(i * 15.5, y(D[o + i]));
          q.lineTo((i + 1) * 15.5, y(D[o + i]));
        }
        q.stroke();
      }
      q.strokeStyle = k ? "#d9ffe8" : "#ffb27a";
      q.lineWidth = 4;
      q.beginPath();
      for (let i = 0; i < n; i++) q.lineTo(i * 15.5 + 8, y(k ? last[o + i] : A[o + i]));
      q.stroke();
      t.needsUpdate = true;
    });
  } };
  S.fresh();
  return S;
}
var createRadioFilm = makeFilm([0.06, 0.09, 0.19], (d) => {
  const { put, say, fade, step, u, t, tall, mix: mix3, clamp: clamp3, seed } = d, K = tall ? 0.72 : 1;
  if (step === 0) {
    for (let i = 0; i < 8; i++) {
      const x = -2.6 + i % 4 * 1.7, y = 0.85 - Math.floor(i / 4) * 1.3;
      [i >> 2 & 1, i >> 1 & 1, i & 1].forEach((b, j) => {
        for (let k = 0; k < (b ? 4 : 1); k++) put((x - 0.45 + j * 0.48 + k * 0.09) * K, y, 0, 0.075, b ? "#ffd23f" : "#6fd6ff", b ? "Long" : "Short");
      });
    }
    say(0, ["Three signs, two choices each", "2 times 2 times 2 makes 8"], 0, -1.6);
  }
  if (step === 1) {
    const hot = u * 0.5 % 1;
    for (let i = 0; i < 50; i++) {
      const x = -3 + i * 0.122, on = Math.exp(-(((x - 0.2) * 1.4) ** 2));
      put(x * K, 0.9 + Math.sin(x * 7 - t * 5) * 0.32, 0, 0.055, "#6fd6ff", "Wave from the station");
      put(x * K, -0.7 + Math.sin(x * 7 - t * 5) * (0.06 + 0.5 * on), 0, 0.055, "#ffb52e", "Answer of the radio");
    }
    void hot;
    say(0, "it answers strongly only to one rhythm", 0, -1.65);
  }
  if (step === 2) {
    for (let i = 0; i < 24; i++) {
      const x = -2.9 + i * 0.11, v = [1, 0, 1, 1, 0, 0, 1, 0][Math.floor(i / 3)], n = (seed(i + Math.floor(t * 3)) - 0.5) * 0.5;
      put(x * K, 0.2 + v * 0.9 + n, 0, 0.055, "#ffb27a", "Heard, with noise");
      put((x + 3.1) * K, 0.2 + v * 0.9, 0, 0.065, "#6fe0a0", "Decided: 0 or 1");
    }
    for (let i = 0; i < 20; i++) put((-2.95 + i * 0.135) * K, 0.65, -0.1, 0.02, "#ffffff", "The middle");
    say(0, "above the middle: 1. Below: 0", 0, -0.8);
    say(1, "So every copy is as good as new", 0, -1.6);
  }
  if (step === 3) {
    [[1.3, 1.1, "#ff6a5a", "Radio"], [0.45, 2.6, "#ffd23f", "Heat"], [-0.4, 6, "#6fe0a0", "Light"], [-1.25, 14, "#b07aff", "X-rays"]].forEach(([y, k, c, n]) => {
      for (let i = 0; i < 70; i++) {
        const x = -1.9 + i * 0.072;
        put(x * K, y + Math.sin(k * (x - t * 0.7)) * 0.24, 0, 0.042, c, n);
      }
      say(n === "Radio" ? 0 : n === "Heat" ? 1 : n === "Light" ? 2 : 3, n, -2.7, y);
    });
    say(4, "All of them equally fast: 300 000 km in a second", 0, -1.95);
  }
}, { zoom: 1.3 });

// app/labs/radio-lab.js
import { PICS, code, wave, STATIONS, strength, ORDER, LEN, flip } from "./radio-physics.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>A few signs that are either short or long are enough to send anything. Radio, light and X-rays carry them, and all are the same kind of wave.</p></div>
<div><h3>How the rounds work</h3><p><b>Secret flashes:</b> the lighthouse sends three flashes. Find the picture with the same signs. At the end you send one yourself.</p><p><b>Find the station:</b> turn the wheel until the radio answers. You only get the length of the wave. Then put six kinds of waves in order.</p><p><b>Copy of the copy:</b> one picture is sent as a wave, the other as 0 and 1. Which one survives, and how much noise can it take?</p></div>
<div><h3>Three things to try</h3><ul><li><b>Work out the station:</b> 300 divided by the wave length in metres gives the megahertz.</li><li><b>Count the pictures:</b> three signs make 8, four signs make 16.</li><li><b>Send it three times.</b> The majority decides, and much more noise is allowed.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>How many signs does your alphabet need?</li><li>Why does a digital picture break up all at once, and an old radio slowly?</li><li>Why can X-rays be harmful, but radio waves not in the same way?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Two torches and two dark corners of the classroom are enough for the flashes. Do not flash quickly: fast flicker can cause a fit in some people. Never shine into eyes.</p></div>
<div><h3>Where it fits</h3><p>Middle school: digital signals (NGSS MS-PS4-3). High school: HS-PS4-2, HS-PS4-5. AP Physics 2, unit 14: electromagnetic waves. In Georgia: grade 10, electromagnetic oscillations and waves, and exam section 9.</p></div>
<div><h3>What is real and what is simplified</h3><p>Wave length and megahertz belong together exactly, with 299 792 km/s. The answer of the radio follows a real tuning curve. The stations and their tunes are invented. Both pictures get the same calculated noise, 768 numbers each time. A real picture has millions.</p></div>`;
var LEARNED = ["Each extra sign doubles the number of pictures.", "Wave length times frequency is always the speed of light.", "0 or 1 can be repaired, so a copy stays perfect."];
var ASK = [
  { q: "How many different pictures can you send with five signs, short or long?", right: "32", wrong: ["10", "25"], why: "Each sign doubles the number: 2, 4, 8, 16, 32." },
  { q: "A station sends on 150 MHz. How long is its wave?", right: "2 metres", wrong: ["150 metres", "45 kilometres"], why: "300 divided by 150 is 2. The faster the rhythm, the shorter the wave." },
  { q: "Why does the hundredth copy of a computer file look like the first?", right: "Every 0 and 1 is decided anew", wrong: ["Computers have no noise", "The file is locked"], why: "Small mistakes are cut away each time, before they can add up." }
];
var TUNE = [0, 4, 7, 12, 7, 4];
var NICE = { radio: "Radio", micro: "Microwave", fire: "Warmth", rainbow: "Visible light", glasses: "Ultraviolet", bone: "X-rays" };
var f1 = (x) => x.toFixed(1);
var f2 = (x) => x.toFixed(2);
var shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
var radio_lab_default = kitLab({
  id: "radio",
  title: "Tune the radio",
  blurb: "Secret flashes and stations in the noise.",
  topic: "Signals, electromagnetic waves",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createRadioFilm, at: [8, 17, 27], end: 37, captions: [[0, "Short or long: two choices. Three signs one after the other make eight different pictures."], [8, "All stations arrive at the same time. The radio swings along strongly with one rhythm only."], [17, "Noise makes every signal fuzzy. With 0 and 1 the receiver simply decides again."], [27, "Radio, warmth, light and X-rays are the same kind of wave. Only their length is different."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 130, puffs: 8, drops: 4 }), W = V2(), L0 = V2(), GL = new T2.Group(), GR = new T2.Group(), GS = new T2.Group(), GC = new T2.Group();
    group.add(B);
    B.add(GL, GR, GS, GC);
    const ghost = mesh2(box2(9.8, 5.7, 0.5), new T2.MeshBasicMaterial({ visible: false }), 0, 2.95, 0, B);
    ghost.castShadow = false;
    const lh = makeLighthouse(), sg = makeSigns(), tiles = PICS.map((k, i) => {
      const t = makeTile(k, code(i));
      H.add("t" + i, t.g, { kind: "tap", name: "This picture", contact: false, quiet: i > 0 });
      return t;
    });
    GL.add(lh.g, sg.g);
    lh.g.position.set(-3.6, 0, -0.3);
    sg.g.position.set(1.6, 5, -0.3);
    const rack = new T2.Group();
    GL.add(rack);
    for (const y of [1.55, 3.15]) mesh2(box2(5.3, 0.12, 0.7, 0.03), paint2("#8a5a34"), 1.6, y - 0.78, -0.12, rack);
    for (const x of [-1, 4.2]) mesh2(box2(0.14, 3.9, 0.6, 0.03), paint2("#8a5a34"), x, 1.95, -0.2, rack);
    const rad = makeRadio(), tow = makeTowerR(), wl = makeWaveLine(170), md = makeDisplay(2, 0.6, "#ffd97a", "#2a1c08"), bar = [...Array(9)].map((_, i) => {
      const m = mesh2(box2(0.18, 0.16 + i * 0.05, 0.1, 0.02), new T2.MeshBasicMaterial({ color: "#3a4450" }), 3.5 + i * 0.23 - 0.9, 4.55 + i * 0.025, -0.4, GR);
      m.castShadow = false;
      return m;
    });
    GR.add(rad.g, tow.g, wl.im, md.g);
    rad.g.position.set(1.6, 0, 0);
    tow.g.position.set(-3.7, 0, -0.8);
    tow.g.scale.setScalar(0.92);
    md.g.position.set(1, 4.65, -0.4);
    const kn = H.add("knob", makeWheelR(), { kind: "turn", name: "Turn me", contact: false });
    kn.cy = 0.72;
    ORDER.forEach((k) => H.add("c" + k, makeCardW(k), { kind: "drop", name: NICE[k], mouth: 0.8 }));
    const shelf = mesh2(box2(9.6, 0.16, 1.2, 0.05), paint2("#a8673a", { roughness: 0.4, clearcoat: 0.5 }), 0, 2.5, -0.3, GS), sl = ORDER.map((_, i) => {
      const m = mesh2(new T2.RingGeometry(0.42, 0.5, 40).rotateX(-Math.PI / 2), new T2.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: 0.8 }), (i - 2.5) * 1.56, 2.6, -0.2, GS);
      m.castShadow = false;
      return m;
    }), nl = ORDER.map((k, i) => {
      const l = label(0.42, 440, 72);
      l.position.set((i - 2.5) * 1.56, 4.45, 0);
      GS.add(l);
      return l;
    });
    for (const x of [-4.6, 4.6]) mesh2(box2(0.2, 2.45, 1, 0.04), paint2("#8a5a34"), x, 1.2, -0.35, GS);
    void shelf;
    const sw = makeWaveLine(210, "#6fd6ff");
    GS.add(sw.im);
    const cp = makeCopies(), cd = makeDisplay(2.4, 0.62), cl = [-1, 1].map((s) => {
      const l = label(0.5, 420, 84);
      l.position.set(s * 2.05, 5.72, 0.1);
      GC.add(l);
      return l;
    });
    GC.add(cp.g, cd.g);
    cp.g.position.set(0, 3.7, 0);
    cd.g.position.set(0, 0.55, 0.6);
    for (const x of [-2.05, 2.05]) mesh2(box2(0.3, 1.2, 0.3, 0.04), paint2("#2b333c"), x, 0.55, -0.2, GC);
    let msg = 0, seen = [], ft = -1, lvl = 0, bad = 0, sp = 1, mine = [], f = 96, want = 100, hold = 0, time = 0, sc = 1, ang = 0, pos = {}, put = {}, wrong = 0, noise = 0.2, copies = 0, maxN = 0, vote = false, goF = null;
    const wx = (x) => B.position.x + x * sc, mw = (x, y, z = 0.4) => B.localToWorld(W.set(x, y, z)), show = (k) => {
      S.k = k;
      GL.visible = k === "light";
      GR.visible = k === "dial";
      GS.visible = k === "sort";
      GC.visible = k === "copy";
    }, SX = (i) => (i - 2.5) * 1.56;
    const row = () => {
      const o = {};
      tiles.forEach((_, i) => {
        o["t" + i] = [wx(1.6 + (i % 4 - 1.5) * 1.28), 0, (3.15 - Math.floor(i / 4) * 1.6) * sc];
      });
      o.knob = [wx(1.6 + 1.45), 0.9 * sc, 0.36 * sc];
      ORDER.forEach((k) => {
        const j = Object.keys(put).find((i) => put[i] === k);
        o["c" + k] = j !== void 0 ? [wx(SX(+j)), -0.2 * sc, 2.6 * sc] : [wx(SX(pos[k] ?? 0)), 1 * sc, 0];
      });
      return o;
    }, lay = (snap) => {
      H.layout(row());
      if (snap) for (const k in H.items) H.items[k].pos.copy(H.items[k].home);
    }, send = (i) => {
      msg = i;
      seen = [];
      ft = 0;
    }, newMsg = () => {
      let i;
      do
        i = Math.floor(Math.random() * 8);
      while (i === msg);
      send(i);
    }, slot = () => ORDER.map((_, i) => ({ x: wx(SX(i)), z: -0.2 * sc, top: 3.4 * sc, r: 0.7, bottom: () => 2.6 * sc, place: true, i, label: `${i + 1}` }));
    const LEN_ = (b) => (b ? 0.85 : 0.28) / sp, GAP = () => 0.42 / sp, near = () => strength(f), tuneTo = (d) => {
      f = clamp2(f + d, 88, 108);
      ang -= d * 1.4;
      goF = null;
    }, newWant = () => {
      let q;
      do
        q = STATIONS[Math.floor(Math.random() * STATIONS.length)];
      while (q === want);
      want = q;
      hold = 0;
    }, check = () => {
      const n = Object.keys(put).length;
      if (n < 6) return;
      const w = ORDER.filter((k, i) => put[i] !== k);
      if (!w.length) {
        c.chord(true, 587);
        mw(0, 3.6);
        fx.spark(W.x, W.y, W.z, 90, 4, "#ffd34d");
        c.go("sorted");
      } else {
        wrong += w.length;
        for (const i in put) if (put[i] !== ORDER[i]) delete put[i];
        c.sound.pop(200, 0.16, 0.7);
        lay();
        c.relay();
        c.note(`${w.length} are in the wrong place.`, 3);
      }
    };
    const tapS = (b) => () => {
      if (S.phase !== "mine") return;
      mine.push(b);
      S.fl = LEN_(b);
      c.sound.note?.(b ? 660 : 880, 0.1, b ? 0.7 : 0.25);
      if (mine.length === 3) {
        const ok = mine.every((q, i) => q === code(msg)[i]);
        S.ok = ok;
        c.go("sent");
      } else c.refresh();
    };
    return {
      first: "code",
      views: (m) => m === "code" ? "light" : m === "dial" ? "dial" : "copy",
      modes: { code() {
        show("light");
        lvl = 0;
        bad = 0;
        sp = 1;
        seen = [];
        ft = -1;
        mine = [];
        c.go("b1");
      }, dial() {
        show("dial");
        f = 96;
        lvl = 0;
        time = 0;
        want = 0;
        newWant();
        c.go("find");
      }, copy() {
        show("copy");
        cp.fresh();
        copies = 0;
        noise = 0.2;
        vote = false;
        maxN = 0;
        c.go("b2");
      } },
      phases: {
        b1: { step: 1, items: () => tiles.map((_, i) => "t" + i), hint: "The lighthouse can flash short or long. How many different pictures can it send with three flashes?", buttons: [["3", c.bet("a1", 0, "count")], ["6", c.bet("a1", 0, "count")], ["8", c.bet("a1", 1, "count")]] },
        count: { step: 1, quiet: true, items: () => tiles.map((_, i) => "t" + i), hint: "2 times 2 times 2 makes 8. Look at the signs under the pictures." },
        read: { step: () => lvl < 2 ? 2 : 3, items: () => tiles.map((_, i) => "t" + i), enter: () => {
          if (S.fresh !== 0) newMsg();
          S.fresh = 1;
        }, next: () => ({ key: "t" + msg, to: { x: tiles[msg] ? H.items["t" + msg].home.x : 0, z: 0, top: H.items["t" + msg].home.y + 0.8, r: 0.5, bottom: () => 0, label: "this one" }, go: () => pickT(msg) }), hint: () => `Message ${lvl + 1} of 4. Which picture is it?`, buttons: [["Flash again", () => send(msg)]], stuck: "Tap the picture with the same signs." },
        yes: { quiet: true, step: () => lvl < 2 ? 2 : 3, items: () => tiles.map((_, i) => "t" + i), hint: "Yes, that is it!" },
        mine: { step: 4, items: () => tiles.map((_, i) => "t" + i), enter: () => {
          mine = [];
          msg = [5, 2, 6, 1, 3, 4][Math.floor(Math.random() * 6)];
          seen = [];
          ft = -1;
        }, hint: "Now you send! Flash the shining picture.", buttons: [["Short", tapS(0)], ["Long", tapS(1), true]], stuck: "Press Short or Long." },
        sent: { step: 4, quiet: true, items: () => tiles.map((_, i) => "t" + i), hint: () => S.ok ? "Perfectly sent!" : "That was a different picture. Once more!" },
        find: { items: ["knob"], enter: () => {
          hold = 0;
        }, next: () => ({ key: "knob", to: { x: kn.home.x + 1, z: 0, top: 2, r: 0.5, bottom: () => 0, label: "" }, go: () => {
          goF = want;
        } }), hint: () => `Station ${lvl + 1} of 4 sends waves ${f2(wave(want))} m long. Find it! (300 : metres = MHz)`, buttons: [["◀", () => tuneTo(-0.1), "aid"], ["▶", () => tuneTo(0.1), "aid"]], stuck: "Turn the wheel." },
        tuned: { quiet: true, items: ["knob"], hint: () => `${f1(want)} MHz. There is the music!` },
        sort: { items: () => ORDER.map((k) => "c" + k), next: () => {
          const i = ORDER.findIndex((k, i2) => put[i2] !== k);
          return i < 0 ? null : { key: "c" + ORDER[i], to: slot()[i] };
        }, hint: "Six kinds of the same wave. Put them in order: the longest wave on the left.", buttons: [], stuck: "Put a card on the shelf." },
        sorted: { quiet: true, items: () => ORDER.map((k) => "c" + k), hint: "From 3 metres down to a ten-millionth of a millimetre. All travel at the speed of light." },
        b2: { hint: "A copy of a copy of a copy, and each one gets some noise. Left as a wave, right as 0 and 1. Which picture looks better after 10 copies?", buttons: [["The wave", c.bet("a2", 0, "ten")], ["0 and 1", c.bet("a2", 1, "ten")], ["Both the same", c.bet("a2", 0, "ten")]] },
        ten: { quiet: true, enter: () => {
          cp.fresh();
          copies = 0;
          S.nx = 0.8;
        }, hint: () => copies < 10 ? `Copy ${copies} …` : "The noise adds up on the left. On the right it is cut away each time." },
        push: { enter: () => {
          cp.fresh();
          copies = 0;
          S.out = 0;
        }, hint: () => `${vote ? "Now each sign is sent three times, and the majority wins. " : ""}How much noise can the right picture take? At most 5 wrong signs.`, buttons: () => [["− 5 %", () => {
          noise = clamp2(noise - 0.05, 0.1, 0.5);
          c.refresh();
        }], ["+ 5 %", () => {
          noise = clamp2(noise + 0.05, 0.1, 0.5);
          c.refresh();
        }], ["Send!", () => {
          copies = 1;
          cp.copy(noise, vote);
          c.go("got");
        }, true]], stuck: "Choose the noise, then press Send." },
        got: { quiet: true, hint: () => cp.wrong <= 5 ? `Only ${cp.wrong} of 768 signs wrong. A bit more noise!` : `${cp.wrong} signs wrong. That is too much.` },
        done: { items: () => S.k === "light" ? tiles.map((_, i) => "t" + i) : S.k === "dial" ? ["knob"] : S.k === "sort" ? ORDER.map((k) => "c" + k) : [] }
      },
      targets: (i) => i.key[0] === "c" && S.phase === "sort" ? slot() : [],
      bestTarget: (i) => {
        const j = ORDER.findIndex((_, q) => !put[q]);
        void i;
        return slot()[Math.max(0, j)];
      },
      onDrop(i, t) {
        const k = i.key.slice(1), old = put[t.i];
        for (const j in put) if (put[j] === k) delete put[j];
        if (old) delete put[t.i];
        put[t.i] = k;
        lay();
        c.relay();
        c.sound.pop(320 + t.i * 60, 0.1, 0.9);
        c.refresh();
        check();
      },
      onTurn(i, d, auto) {
        if (S.phase !== "find") return;
        goF = null;
        if (auto) tuneTo(0.1);
        else {
          f = clamp2(f - d * 0.7, 88, 108);
          ang += d;
        }
      },
      onTap(i) {
        if (i.key[0] === "t") pickT(+i.key.slice(1));
      },
      layout(q) {
        sc = q ? 0.6 : 1;
        B.scale.setScalar(sc);
        B.position.set(q ? 0 : S.mode === "copy" ? -1.2 : -1.3, 0, 0);
        for (const k in H.items) {
          const it = H.items[k];
          it.model.scale.setScalar(sc * (k[0] === "t" ? 0.98 : 1));
          it.hit.scale.setScalar(sc * (q && k === "knob" ? 1.2 : 1));
        }
        return { items: row(), elephant: q ? [0.28, 2.4, 8.2, -0.45] : [1, 6.7, 0.1, -0.62], frame: { tall: q ? 5.8 : 6.4, wide: q ? 6.4 : 14.8, lift: q ? 2.3 : 2.9, z: 0 } };
      },
      tick(dt, t, p) {
        fx.tick(dt, 0.02);
        let lk = L0.set(B.position.x, 3 * sc, 0.5), dim = 0.06;
        if (S.k === "light") {
          dim = 0.52;
          let on = 0;
          const cd_ = code(msg);
          if (ft >= 0) {
            ft += dt;
            let q = ft - 0.5;
            for (let i = 0; i < 3; i++) {
              const L = LEN_(cd_[i]);
              if (q >= 0 && q < L) {
                on = 1;
                if (S.fi !== i) {
                  S.fi = i;
                  c.sound.note?.(cd_[i] ? 660 : 880, 0.08, cd_[i] ? 0.7 : 0.2);
                }
              }
              if (q >= L && seen.length <= i) {
                seen = cd_.slice(0, i + 1);
              }
              q -= L + GAP();
            }
            if (q > 0) {
              ft = -1;
              S.fi = -1;
            }
          }
          if (S.fl > 0) {
            S.fl -= dt;
            on = 1;
          }
          S.on = (S.on || 0) + (on - (S.on || 0)) * damp(on ? 26 : 14, dt);
          lh.lit(S.on);
          sg.set(p === "mine" || p === "sent" ? mine : p === "b1" || p === "count" ? p === "count" ? code(Math.floor(S.t * 1.6) % 8) : [] : seen);
          tiles.forEach((q, i) => {
            const hot = p === "mine" && i === msg || p === "yes" && i === msg || p === "count" && Math.floor(S.t * 1.6) % 8 === i || S.miss === i && S.mt > 0;
            q.m.emissiveIntensity += ((hot ? 0.75 : 0.22) - q.m.emissiveIntensity) * damp(10, dt);
          });
          S.mt = Math.max(0, (S.mt || 0) - dt);
          if (p === "count" && S.t > 6) c.go("read");
          if (p === "yes" && S.t > 1.5) {
            if (lvl < 3) {
              lvl++;
              sp = [1, 1, 1.2, 1.4][lvl];
              c.go("read");
            } else c.go("mine");
          }
          if (p === "sent" && S.t > 2.2) {
            if (S.ok) {
              c.addRun({ k: "code", n: bad });
              c.win({ code: 1, n: bad });
            } else {
              bad++;
              c.go("mine");
            }
          }
          if (p === "sent" && S.ok && !S.sk) {
            S.sk = 1;
            c.chord(true, 587);
            const h = H.items["t" + msg].home;
            fx.spark(h.x, h.y, 0.6, 60, 3, "#ffd34d");
          }
          if (p !== "sent") S.sk = 0;
          lk = mw(-3.6, 4.2);
        }
        if (S.k === "dial") {
          if (goF !== null && p === "find") {
            const d = goF - f, st = Math.sign(d) * Math.min(Math.abs(d), dt * 3);
            f += st;
            ang -= st * 1.4;
            if (Math.abs(d) < 5e-3) goF = null;
          }
          const [k, s] = near(), ok = k > 0.72 && Math.abs(s - want) < 0.01;
          if (p === "find") {
            time += dt;
            if (!H.held && goF === null && k > 0.3) f += (s - f) * damp(4, dt);
            hold = ok ? hold + dt : 0;
            if (hold > 0.7) {
              c.chord(true, 523 + lvl * 50);
              mw(1.6, 3.4, 0.8);
              fx.spark(W.x, W.y, W.z, 60, 3.2, "#ffd34d");
              c.go("tuned");
            }
          }
          kn.model.userData.wheel ? kn.model.userData.wheel.rotation.z = ang : 0;
          rad.set(f, p === "done" ? 1 : k);
          md.say(`${f1(f)} MHz`);
          bar.forEach((m, i) => m.material.color.set(i / 9 < k ? i > 6 ? "#4dff9a" : "#ffd23f" : "#3a4450"));
          const n = TUNE[Math.floor(t * 4) % 6] + s * 10 % 5;
          if (p !== "done") {
            c.sound.tone?.(262 * 2 ** (n / 12), k > 0.25 ? 0.05 * k : 0);
            c.sound.hiss?.((1 - k) * 0.012, 2400);
          }
          const L = wave(f) * 0.42;
          wl.set(-3.6, 0.6, 0.3, (x) => 4.05 + Math.sin(x * 6.2832 / L - t * 5) * (0.18 + 0.34 * k) * Math.min(1, (x + 3.7) * 2), 0.8 + k * 0.5);
          tow.lamp.material.color.set(Math.sin(t * 3) > 0 ? "#ff4b4b" : "#5a1f1f");
          if (p === "tuned" && S.t > 2.6) {
            if (lvl < 3) {
              lvl++;
              newWant();
              c.go("find");
            } else {
              c.sound.tone?.(0, 0);
              c.sound.hiss?.(0, 2400);
              show("sort");
              put = {};
              wrong = 0;
              shuffle([0, 1, 2, 3, 4, 5]).forEach((q, i) => {
                pos[ORDER[i]] = q;
              });
              lay(true);
              c.go("sort");
            }
          }
          lk = mw(1.6, 2.4);
        }
        if (S.k === "sort") {
          const all = p !== "sort";
          ORDER.forEach((k, i) => {
            nl[i].visible = all;
            nl[i].say(LEN[k]);
            sl[i].visible = !put[i];
          });
          sw.im.visible = true;
          sw.set(-4.6, 4.6, 0.1, (x) => {
            const u = (x + 4.6) / 9.2, k = 2.2 * Math.exp(u * 2.9), ph = 2.2 / 2.9 * 9.2 * (Math.exp(u * 2.9) - 1);
            void k;
            return 5.25 + Math.sin(ph - t * 4) * 0.34;
          }, 1);
          if (p === "sorted" && S.t > 6) {
            const s = Math.round(time);
            c.addRun({ k: "dial", n: s });
            c.win({ dial: 1, s, w: wrong });
          }
        }
        if (S.k === "copy") {
          cl[0].say("As a wave");
          cl[1].say("As 0 and 1");
          cd.say(p === "b2" ? "– / 768" : `${cp.wrong} / 768`);
          if (p === "ten") {
            S.nx -= dt;
            if (S.nx < 0 && copies < 10) {
              copies++;
              cp.copy(0.13);
              c.sound.pop(300 + copies * 40, 0.06, 1);
              S.nx = 0.55;
              c.refresh();
            }
            if (copies >= 10 && S.nx < -4) {
              noise = 0.2;
              vote = false;
              c.go("push");
            }
          }
          if (p === "got" && S.t > 2.6) {
            const ok = cp.wrong <= 5;
            if (ok) {
              maxN = Math.max(maxN, noise);
              noise = Math.min(0.5, noise + 0.05);
              c.go("push");
            } else if (!vote) {
              S.m1 = maxN;
              vote = true;
              c.go("push");
            } else {
              const n = Math.round(maxN * 100);
              c.addRun({ k: "copy", n });
              c.win({ copy: 1, n });
            }
          }
        }
        stage.dim += (dim - stage.dim) * damp(3, dt);
        return { look: p === "done" ? null : lk, wow: p === "yes" || p === "tuned" ? 0.5 : 0 };
      },
      over: (r) => r.code ? "You can talk with light!" : r.dial ? `Four stations in ${r.s} seconds!` : `Up to ${r.n} % noise, and still readable!`,
      after: (r) => r.code ? [["New messages", "code"], ["Find the station", "dial"]] : r.dial ? [["Four new stations", "dial"], ["Copy of the copy", "copy"]] : [["Copy again", "copy"], ["Find the station", "dial"]],
      next: [["Find the station", "One wave among many", "dial", "dial"], ["Copy of the copy", "Wave against 0 and 1", "copy", "copy"], ["How does it work?", "One rhythm among many", "film"]],
      card: (r) => r.code ? { n: r.n, unit: "", label: "mistakes with five messages", say: S.a1 ? "You knew the 8 at once." : "Each extra sign doubles the number.", bars: [[1, 2], [2, 4], [3, 8], [4, 16]].map(([a, b]) => ({ name: a === 1 ? "1 sign" : `${a} signs`, v: b, text: `${b}`, fill: "#ffd23f", main: a === 3 })), ask: ASK[0] } : r.dial ? { n: r.s, unit: "s", label: "for four stations", say: ((b) => b && r.s <= b ? "The best time in this class!" : `The best time in this class: ${b} s.`)(c.best("dial", true)), bars: [[90, "#ff8a5a"], [100, "#ffb52e"], [107.3, "#ffe08a"]].map(([q, h], i) => ({ name: `${q} MHz`, v: wave(q), text: `${f2(wave(q))} m`, fill: h, main: i === 1 })), ask: ASK[1] } : { n: r.n, unit: "%", label: "noise is still all right", say: S.a2 ? "And you knew what survives." : "0 and 1 stay perfect, until suddenly they do not.", bars: [0.15, 0.2, 0.25, 0.3].map((q, i) => ({ name: `${Math.round(q * 100)} % noise`, v: Math.max(0.5, flip(q) * 768), text: `${Math.round(flip(q) * 768)}`, fill: "#ff7a5a", main: i === 1 })), ask: ASK[2] },
      stats: () => S.k === "light" ? [[S.phase === "read" || S.phase === "yes" ? `${lvl + 1} / 4` : "–", "message"], [`${bad}`, "mistakes"], ["8", "pictures"]] : S.k === "dial" ? [[`${f1(f)} MHz`, "frequency"], [`${f2(wave(f))} m`, "wave length"], [`${Math.round(time)} s`, "time"]] : S.k === "sort" ? [[`${Object.keys(put).length} / 6`, "on the shelf"], [`${wrong}`, "wrong"], ["300 000 km/s", "all of them"]] : [[S.phase === "ten" || S.phase === "b2" ? `${copies}` : `${Math.round(noise * 100)} %`, S.phase === "ten" || S.phase === "b2" ? "copies" : "noise"], [`${cp.wrong}`, "wrong signs"], [`${Math.round(maxN * 100)} %`, "best so far"]],
      chartEmpty: "Every message lands here.",
      row: (r) => r.k === "dial" ? ["Four stations", `${r.n} s`, 6e3 / Math.max(60, r.n), "#ffb52e"] : r.k === "copy" ? ["Copy of the copy", `${r.n} %`, r.n * 2, "#3fd98a"] : ["Secret flashes", `${r.n}`, 100 - Math.min(90, r.n * 15), "#6f7fe0"],
      leave() {
        c.sound.tone?.(0, 0);
        c.sound.hiss?.(0, 2400);
      },
      debug: { right: () => pickT(msg), bad: () => pickT((msg + 1) % 8), mySend: () => code(msg).forEach((b) => tapS(b)()), tune: () => {
        goF = want;
      }, sort: () => {
        ORDER.forEach((k, i) => {
          put[i] = k;
        });
        lay();
        c.relay();
        check();
      }, sort2: () => {
        ORDER.forEach((k, i) => {
          put[i] = ORDER[[1, 0, 2, 3, 4, 5][i]];
        });
        lay();
        c.relay();
        check();
      }, noise: (n) => {
        noise = n;
      } }
    };
    function pickT(i) {
      if (S.phase !== "read") return;
      if (i === msg) {
        c.chord(true, 523 + lvl * 50);
        const h = H.items["t" + i].home;
        fx.spark(h.x, h.y, 0.6, 40, 2.6, "#ffd34d");
        seen = code(msg);
        c.go("yes");
      } else {
        bad++;
        S.miss = i;
        S.mt = 0.5;
        c.sound.pop(200, 0.14, 0.7);
        c.note("Not this one. Compare the signs.", 3);
        send(msg);
        c.refresh();
      }
    }
  }
});
export {
  radio_lab_default as default
};
