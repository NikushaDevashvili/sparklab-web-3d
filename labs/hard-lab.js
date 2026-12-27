// app/labs/hard-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, damp as damp2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { makePour } from "../core/pour.js";
import { mesh as mesh2, paint as paint2, makeBeaker } from "../core/kit.js";
import { label } from "../core/rice.js";
import { makeSuspect } from "../core/detective.js";
import { makeRack } from "../core/mirror.js";
import { makeBubbler } from "../core/refinery.js";

// app/core/suds.js
import * as T from "three";
import { V, clamp, mix, damp, calm } from "../core/util.js";
import { mesh, paint, box, turned, clearGlass, print, write, useRoomTexture } from "../core/kit.js";
import { LUM, ROOM } from "../core/stage.js";
import { FBM } from "../core/blaze.js";
import { makeFilm } from "../core/filmkit.js";
var OUT = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
var M4 = new T.Matrix4();
var Q = new T.Quaternion();
var S = V();
var P = V();
var rnd = (i) => {
  const v = Math.sin(i * 127.1 + 9.3) * 43758.5453;
  return v - Math.floor(v);
};
var chrome = new T.MeshStandardMaterial({ color: "#e3e8ec", metalness: 1, roughness: 0.12, envMapIntensity: 1.3 });
var bubbleMat = () => new T.ShaderMaterial({ uniforms: { lum: LUM, room: useRoomTexture() }, vertexShader: "varying vec3 n,w;varying float s;void main(){vec4 q=instanceMatrix*vec4(position,1.);vec4 p=modelMatrix*q;w=p.xyz;n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);s=fract(instanceMatrix[3].x*7.3+instanceMatrix[3].y*3.1);gl_Position=projectionMatrix*viewMatrix*p;}", fragmentShader: `varying vec3 n,w;varying float s;${ROOM}void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);float f=1.-max(dot(-v,N),0.);vec3 L=normalize(vec3(-.75,.62,.35));float d=.5+.5*dot(N,L);vec3 ir=.5+.5*cos(6.283*(f*1.5+s+vec3(0.,.33,.67)));vec3 c=mix(vec3(.70,.80,.92),vec3(1.),d*d);c=mix(c,ir*.65+.45,.20+.42*f*f);c*=.80+.22*d;vec3 r=reflect(v,N);c+=panes(r,.04)*lum*.75;c-=.20*smoothstep(.55,1.,f)*(1.-d);gl_FragColor=vec4(c*mix(vec3(1.),lum,.75),1.);${OUT}}` });
var bm;
function makeSuds(stage, n = 230, shape = "hill") {
  const low = stage.quality > 1, N = low ? n * 0.62 | 0 : n, im = new T.InstancedMesh(shape === "tube" ? new T.SphereGeometry(1, 9, 6) : new T.SphereGeometry(1, low ? 9 : 12, low ? 6 : 9), bm ||= bubbleMat(), N);
  im.frustumCulled = false;
  im.castShadow = true;
  im.userData.fit = false;
  const L = Array.from({ length: N }, (_, i) => {
    if (shape === "tube") {
      const h = (i + 0.5) / N, a2 = i * 2.39996, r = Math.sqrt(rnd(i)) * 0.3;
      return { x: Math.cos(a2) * r, y: h, z: Math.sin(a2) * r, r: 0.085 + rnd(i + 0.3) * 0.06, t: h, p: rnd(i) * 6 };
    }
    const u = (i + 0.5) / N, a = i * 2.39996, el = Math.acos(1 - u * 0.98), R = 0.92 + rnd(i + 0.7) * 0.2;
    return { x: Math.sin(el) * Math.cos(a) * R, y: Math.cos(el) * R, z: Math.sin(el) * Math.sin(a) * R, r: 0.1 + rnd(i + 0.2) ** 2 * 0.2, t: clamp(Math.cos(el) * 0.75 + rnd(i + 0.4) * 0.25, 0, 1), p: rnd(i) * 6 };
  });
  let k = 0, t = 0;
  return { im, get k() {
    return k;
  }, snap(v) {
    k = v;
  }, tick(dt, want, o = {}) {
    const { x = 0, y = 0, z = 0, R = 1.25, H = 2.4 } = o;
    k += (want - k) * damp(o.speed || 1.3, dt);
    t += dt * (calm ? 0.2 : 1);
    im.visible = k > 0.01;
    if (!im.visible) return;
    L.forEach((q, i) => {
      let s, px, py, pz;
      if (shape === "tube") {
        s = clamp((k - q.t * 0.98) * 12 + 0.4, 0, 1) * (q.t < k + 0.04 ? 1 : 0);
        px = q.x;
        py = y + q.y * H;
        pz = q.z;
      } else {
        const g = clamp(k * 1.35 - q.t * 0.35, 0, 1);
        s = g;
        px = q.x * R * (0.55 + 0.45 * g);
        py = y + q.y * H * g;
        pz = q.z * R * (0.55 + 0.45 * g);
      }
      const b = 1 + 0.07 * Math.sin(t * 2.4 + q.p);
      im.setMatrixAt(i, M4.compose(P.set(x + px, py, z + pz), Q.identity(), S.setScalar(Math.max(1e-4, s * q.r * b * (shape === "tube" ? o.scale || 1 : 1.28)))));
    });
    im.instanceMatrix.needsUpdate = true;
  } };
}
function makeFlakes(n = 70) {
  const im = new T.InstancedMesh(new T.CircleGeometry(0.09, 6), new T.MeshStandardMaterial({ color: "#b9b4a4", roughness: 0.95, side: T.DoubleSide, flatShading: true }), n), L = Array.from({ length: n }, (_, i) => ({ a: rnd(i) * 6.283, r: Math.sqrt(rnd(i + 0.4)), h: rnd(i + 0.8), s: 0.5 + rnd(i + 0.2) })), E = new T.Euler();
  im.frustumCulled = false;
  im.userData.fit = false;
  im.castShadow = false;
  im.renderOrder = 9;
  let t = 0;
  return { im, tick(dt, k, { x = 0, y = 0, z = 0, R = 1, H = 1 }) {
    t += dt * (calm ? 0.2 : 1);
    im.visible = k > 0.01;
    if (!im.visible) return;
    L.forEach((q, i) => {
      const on = i / n < k ? 1 : 0, a = q.a + t * 0.15, h = ((q.h - t * 0.03 * q.s) % 1 + 1) % 1;
      E.set(t * q.s + i, t * 0.6 + i * 2, i);
      im.setMatrixAt(i, M4.compose(P.set(x + Math.cos(a) * q.r * R, y + h * H, z + Math.sin(a) * q.r * R), Q.setFromEuler(E), S.setScalar(on * q.s * (R < 0.6 ? 0.8 : 1.25))));
    });
    im.instanceMatrix.needsUpdate = true;
  } };
}
function makeShower(stage, hue) {
  const g = new T.Group(), seg = stage.quality > 1 ? 40 : 64;
  mesh(turned([[0, 0.02], [1.42, 0.02, 0.08], [1.52, 0.6, 0.08], [1.62, 0.64, 0.03], [1.6, 0.7, 0.03], [1.44, 0.62, 0.06], [1.34, 0.14, 0.08], [0, 0.12]], seg), paint(hue, { roughness: 0.25, clearcoat: 1 }), 0, 0, 0, g);
  const w = mesh(new T.CylinderGeometry(1.36, 1.32, 0.3, seg), new T.MeshPhysicalMaterial({ color: "#8fd0ee", roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.72, envMapIntensity: 1.4 }), 0, 0.3, 0, g);
  w.castShadow = false;
  const c = new T.CatmullRomCurve3([V(0, 0.2, -1.62), V(0, 4.6, -1.62), V(0, 5.25, -1.35), V(0, 5.3, -0.55), V(0, 5.05, -0.1), V(0, 4.92, 0)]);
  mesh(new T.TubeGeometry(c, 60, 0.09, 14), chrome, 0, 0, 0, g);
  mesh(turned([[0, 0.24], [0.12, 0.22, 0.04], [0.62, 0.02, 0.04], [0.62, -0.04, 0.02], [0, -0.05]], 48), chrome, 0, 4.72, 0, g);
  mesh(new T.CylinderGeometry(0.16, 0.16, 0.26, 24).rotateX(Math.PI / 2), paint("#e5332a", { roughness: 0.3 }), 0, 2.2, -1.45, g);
  const NR = seg > 50 ? 100 : 60, im = new T.InstancedMesh(new T.CylinderGeometry(0.013, 0.017, 0.52, 5), new T.MeshBasicMaterial({ color: "#d6f0ff", transparent: true, opacity: 0.62, depthWrite: false }), NR);
  im.frustumCulled = false;
  im.renderOrder = 13;
  im.userData.fit = false;
  g.add(im);
  const D = Array.from({ length: NR }, (_, i) => [rnd(i) * 6.283, Math.sqrt(rnd(i + 0.4)) * 0.52, rnd(i + 0.8) * 4.2]);
  return { g, tick(dt, on) {
    im.visible = on;
    if (!on) return;
    D.forEach((d, i) => {
      d[2] -= dt * (calm ? 3 : 8.5);
      if (d[2] < 0) d[2] += 4.2;
      const k = 1 + (4.2 - d[2]) * 0.14;
      im.setMatrixAt(i, M4.makeTranslation(Math.cos(d[0]) * d[1] * k, 0.45 + d[2], Math.sin(d[0]) * d[1] * k));
    });
    im.instanceMatrix.needsUpdate = true;
  } };
}
function makeShake(stage, no) {
  const g = new T.Group(), b = new T.Group();
  g.add(b);
  const gl = new T.Mesh(turned([[0, 0.01], [0.46, 0.01, 0.16], [0.46, 2.65, 0.06], [0.34, 2.8], [0.34, 2.98], [0.4, 3.02], [0.31, 3.02], [0.3, 2.78], [0.41, 2.62], [0.41, 0.12, 0.12], [0, 0.07]], 44), clearGlass());
  gl.renderOrder = 22;
  gl.castShadow = true;
  gl.material.fragmentShader = gl.material.fragmentShader.replace("panes(r,.035)*lum*(.55+.6*f)", "panes(r,.035)*lum*(.18+.25*f)");
  b.add(gl);
  mesh(turned([[0, 2.86], [0.28, 2.86, 0.03], [0.33, 3.22, 0.05], [0, 3.24]], 26), paint("#c08a50", { roughness: 0.8 }), 0, 0, 0, b);
  const l = mesh(new T.CylinderGeometry(0.4, 0.4, 0.95, 40), new T.MeshPhysicalMaterial({ color: "#a9dcf2", roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.55, envMapIntensity: 1.5 }), 0, 0.58, 0, b);
  l.castShadow = false;
  l.renderOrder = 7;
  l.material.depthWrite = false;
  const suds = makeSuds(stage, 120, "tube"), fl = makeFlakes(26);
  b.add(suds.im, fl.im);
  let sh = 0, t = 0;
  void no;
  g.userData = { mouth: 3.2, hit: [0.62, 3.3] };
  return { g, l, shake() {
    sh = 1.1;
  }, get busy() {
    return sh > 0;
  }, tick(dt, foam2, scum2) {
    t += dt;
    sh = Math.max(0, sh - dt);
    const a = sh > 0 && !calm ? sh : 0;
    b.rotation.z = Math.sin(t * 34) * 0.22 * a;
    b.position.y = Math.abs(Math.sin(t * 30)) * 0.28 * a;
    l.material.color.set("#a9dcf2").lerp(new T.Color("#d8d6cc"), scum2 * 0.85);
    l.material.opacity = 0.55 + scum2 * 0.3;
    suds.tick(dt, sh > 0.2 ? suds.k : foam2, { y: 1.06, H: 1.62, scale: 1, speed: 3 });
    fl.tick(dt, sh > 0 ? 0 : scum2, { y: 0.15, R: 0.33, H: 0.85 });
  } };
}
function makeKettle(stage) {
  const g = new T.Group(), seg = stage.quality > 1 ? 44 : 68;
  mesh(turned([[0, 0.02], [1.35, 0.02, 0.05], [1.35, 0.26, 0.06], [0, 0.28]], seg), paint("#20262e", { roughness: 0.35, clearcoat: 0.7 }), 0, 0, 0, g);
  const s = new T.Mesh(turned([[0, 0.3], [1.22, 0.3, 0.16], [1.3, 1.4, 0.3], [0.98, 2.5, 0.2], [0.88, 2.72], [0.82, 2.72], [0.92, 2.48, 0.2], [1.23, 1.4, 0.3], [1.14, 0.4, 0.12], [0, 0.38]], seg), clearGlass());
  s.renderOrder = 22;
  s.castShadow = true;
  s.material.fragmentShader = s.material.fragmentShader.replace("panes(r,.035)*lum*(.55+.6*f)", "panes(r,.035)*lum*(.18+.25*f)");
  g.add(s);
  mesh(turned([[0, 2.72], [0.92, 2.72, 0.03], [0.88, 2.88, 0.05], [0.2, 2.98, 0.04], [0.2, 3.14, 0.05], [0, 3.18]], seg), paint("#20262e", { roughness: 0.35, clearcoat: 0.7 }), 0, 0, 0, g);
  const h = new T.CatmullRomCurve3([V(-0.95, 2.55, 0), V(-1.85, 2.45, 0), V(-2, 1.6, 0), V(-1.75, 0.8, 0), V(-1.28, 0.62, 0)]);
  mesh(new T.TubeGeometry(h, 40, 0.13, 14), paint("#20262e", { roughness: 0.4, clearcoat: 0.6 }), 0, 0, 0, g);
  const w = mesh(turned([[0, 0.42], [1.12, 0.42, 0.1], [1.21, 1.4, 0.3], [1.1, 1.9], [0, 1.9]], seg), new T.MeshPhysicalMaterial({ color: "#a9dcf2", roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.42, envMapIntensity: 1.5 }), 0, 0, 0, g);
  w.castShadow = false;
  w.renderOrder = 6;
  w.material.depthWrite = false;
  const U = { k: { value: 1 }, lum: LUM }, crust = mesh(turned([[0, 0.43], [1.1, 0.43, 0.1], [1.195, 1.4, 0.3], [1.12, 1.82]], seg), new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, transparent: true, vertexShader: "varying vec3 o,n;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 o,n;uniform float k;uniform vec3 lum;${FBM}void main(){float a=atan(o.z,o.x);vec2 p=vec2(a*2.6,o.y*2.8);float f=fb(p)*.62+fb(p*3.1)*.38;float h=clamp((o.y-.43)/1.4,0.,1.);float c=smoothstep(.0,.13,k*1.25-f*.72-h*.42);if(c<.02)discard;float g=fb(p*7.);vec3 col=mix(vec3(.86,.80,.70),vec3(1.,.98,.94),g);col*=.44+.42*max(dot(normalize(n),normalize(vec3(-.6,.6,.6))),0.)+.14*f;gl_FragColor=vec4(col*lum,c*.95);${OUT}}` }), 0, 0, 0, g);
  crust.castShadow = false;
  crust.renderOrder = 8;
  g.userData = { mouth: 3.2, hit: [1.4, 3.1] };
  return { g, U, w };
}
function makeFixer(k) {
  const g = new T.Group();
  if (k === "boil") {
    mesh(turned([[0, 0.02], [0.62, 0.02, 0.06], [0.66, 0.16, 0.05], [0.3, 0.3], [0, 0.32]], 36), paint("#3b444e", { roughness: 0.4 }), 0, 0, 0, g);
    mesh(turned([[0, 0.3], [0.26, 0.42, 0.12], [0.34, 0.74, 0.18], [0.14, 1.22, 0.12], [0, 1.55]], 30), new T.MeshPhysicalMaterial({ color: "#ff9a2e", emissive: "#ff5a0a", emissiveIntensity: 0.9, roughness: 0.3 }), 0, 0, 0, g);
  }
  if (k === "soda") {
    const o = mesh(box(1.05, 1.35, 0.55, 0.06), paint("#2f7fd0", { roughness: 0.5 }), 0, 0.68, 0, g);
    void o;
    const l = mesh(new T.PlaneGeometry(0.92, 1.12), new T.MeshStandardMaterial({ roughness: 0.6, map: print(460, 560, (c, w, h) => {
      c.fillStyle = "#fffaf0";
      c.fillRect(0, 0, w, h);
      c.textAlign = "center";
      c.textBaseline = "middle";
      write(c, "SODA", w / 2, 170, 130, "#1b5fa8", w - 30, 800);
      write(c, "Na₂CO₃", w / 2, 370, 96, "#132a4a", w - 30, 800);
    }) }), 0, 0.68, 0.282, g);
    l.castShadow = false;
  }
  if (k === "beads") {
    const s = new T.Mesh(turned([[0, 0.02], [0.5, 0.02, 0.06], [0.5, 1.4, 0.06], [0.44, 1.4], [0.44, 0.08], [0, 0.08]], 40), clearGlass());
    s.renderOrder = 22;
    g.add(s);
    const N = 90, im = new T.InstancedMesh(new T.SphereGeometry(0.085, 12, 8), new T.MeshPhysicalMaterial({ color: "#f0a020", roughness: 0.15, clearcoat: 1 }), N);
    for (let i = 0; i < N; i++) {
      const a = i * 2.4, r = Math.sqrt(rnd(i)) * 0.36;
      im.setMatrixAt(i, M4.makeTranslation(Math.cos(a) * r, 0.16 + i / N * 0.98, Math.sin(a) * r));
    }
    im.castShadow = true;
    g.add(im);
    mesh(new T.CylinderGeometry(0.53, 0.53, 0.14, 40), chrome, 0, 1.45, 0, g);
  }
  g.userData = { mouth: 1.5, hit: [0.7, 1.6] };
  return g;
}
function makeSoapBottle() {
  const g = new T.Group();
  mesh(turned([[0, 0.02], [0.46, 0.02, 0.1], [0.5, 0.5, 0.3], [0.42, 1.05, 0.14], [0.16, 1.24, 0.05], [0.16, 1.34], [0, 1.34]], 40), new T.MeshPhysicalMaterial({ color: "#3fc06a", roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.9, envMapIntensity: 1.5 }), 0, 0, 0, g);
  mesh(turned([[0, 1.3], [0.2, 1.3, 0.02], [0.2, 1.48, 0.03], [0.08, 1.54, 0.04], [0.08, 1.8], [0, 1.82]], 24), paint("#ffffff", { roughness: 0.4 }), 0, 0, 0, g);
  const l = new T.Mesh(new T.CylinderGeometry(0.505, 0.505, 0.44, 40, 1, true, -0.7, 1.4), new T.MeshStandardMaterial({ roughness: 0.5, map: print(420, 260, (c, w, h) => {
    c.fillStyle = "#fffaf0";
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.textBaseline = "middle";
    write(c, "SOAP", w / 2, h / 2 + 4, 120, "#1f7a40", w - 30, 800);
  }) }));
  l.position.y = 0.52;
  g.add(l);
  g.userData = { mouth: 1.7, hit: [0.55, 1.8] };
  return g;
}
var createHardFilm = makeFilm([0.1, 0.18, 0.24], (d) => {
  const { put, say, fade, step, u, t, tall, seed, mix: mix2, clamp: clamp3 } = d, S1 = tall ? 0.8 : 1, CA = "#ff9a3c", HC = "#9aa7b5", NA = "#b48cff", C = "#59616e", soap = (x, y, a, r = 1) => {
    put(x, y, 0, 0.2 * r, "#4aa3ff", "Head: likes water");
    for (let i = 1; i < 6; i++) put(x + Math.cos(a) * i * 0.22 * r + Math.sin(i * 1.6 + t * 2) * 0.03, y + Math.sin(a) * i * 0.22 * r, 0, 0.1 * r, C, "Tail: likes fat");
  };
  if (step === 0) {
    const k = fade(u - 0.5, 4);
    for (let i = 0; i < 60; i++) {
      const x = (i % 12 - 5.5) * 0.42 * S1, y = -1.7 + Math.floor(i / 12) * 0.36;
      if (seed(i) > k * 0.8 || i < 12) put(x, y, 0, 0.19 * S1, i % 2 ? CA : HC, i % 2 ? "Calcium" : "Carbonate");
    }
    for (let i = 0; i < 18; i++) {
      const c = (t * 0.3 + seed(i)) % 1;
      put((seed(i + 9) - 0.5) * 5 * S1, 2.8 - c * 3, 0.1, 0.1, "#6fc0ee", "Water");
      if (i < 8 * k) put((seed(i + 30) - 0.5) * 5 * S1 + c, 0.2 + seed(i + 40) * 1.6, 0.1, 0.18 * S1, CA, "Calcium");
    }
    say(0, ["Rain runs through limestone", "and takes calcium along"], 0, -2.7);
  }
  if (step === 1) {
    const k = fade(u - 1, 2.5);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * (tall ? 1.05 : 1.7);
      put(x, 0.4, 0, 0.27 * S1, CA, "Calcium");
      for (const s of [-1, 1]) soap(x + s * mix2(1.4, 0.42, k) * S1, 0.4 + s * 0.1, s > 0 ? 0.5 : 2.6, 0.8 * S1);
    }
    say(0, k > 0.8 ? ["Two soaps on one calcium", "grey flakes, no foam"] : "Calcium grabs the soap", 0, -1.7);
  }
  if (step === 2) {
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * 6.283;
      put(Math.cos(a) * 1.6 * S1, 0.3 + Math.sin(a) * 1.6 * S1, 0, 0.13 * S1, "#4aa3ff", "Head: likes water");
      for (let j = 1; j < 4; j++) put(Math.cos(a) * (1.6 + j * 0.2) * S1, 0.3 + Math.sin(a) * (1.6 + j * 0.2) * S1, 0, 0.075 * S1, C, "Tail: likes fat");
    }
    say(0, ["Soft water: the soap is free", "it makes a skin around air"], 0, -2.4);
  }
  if (step === 3) {
    const k = fade(u - 1, 3);
    for (let i = 0; i < 40; i++) {
      const c = i % 10, w = Math.floor(i / 10), x = (c - 4.5) * 0.46 * S1, y = -1.5 + w * 0.38;
      put(mix2((seed(i) - 0.5) * 6 * S1, x, k), mix2(1 + seed(i + 5) * 2, y, k), 0, 0.19 * S1, i % 2 ? CA : HC, i % 2 ? "Calcium" : "Carbonate");
    }
    for (let i = 0; i < 10; i++) {
      const c = (t * 0.5 + seed(i + 7)) % 1;
      put((seed(i + 20) - 0.5) * 4 * S1, 0.2 + c * 2.6, 0, 0.14, "#ffffff", "Carbon dioxide");
    }
    say(0, ["Hot water lets the lime go", "stone in the kettle"], 0, -2.7);
  }
  if (step === 4) {
    const k = fade(u - 1, 4);
    for (let i = 0; i < 24; i++) {
      const x = (i % 8 - 3.5) * 0.56 * S1, y = -0.9 + Math.floor(i / 8) * 0.42, gone = seed(i) < k;
      if (!gone) put(x, y, 0, 0.21 * S1, i % 2 ? CA : HC, i % 2 ? "Calcium" : "Carbonate");
      else {
        const c = (t * 0.5 + seed(i + 3)) % 1;
        put(x, y + c * 3, 0.1, 0.15, "#ffffff", "Carbon dioxide");
      }
    }
    for (let i = 0; i < 10; i++) {
      const c = (t * 0.4 + seed(i + 50)) % 1;
      put((seed(i + 60) - 0.5) * 5 * S1, 2.6 - c * 2.6, 0.2, 0.12, "#e2362f", "Acid");
    }
    say(0, ["Vinegar on the stone", "it fizzes and is gone"], 0, -2.2);
  }
  if (step === 5) {
    put(0, 0.3, -0.2, 1.15 * S1, "#f0a020", "Bead");
    const k = u * 0.35 % 1;
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * 6.283, on = i / 10 < clamp3(u * 0.22, 0, 1);
      put(Math.cos(a) * 1.28 * S1, 0.3 + Math.sin(a) * 1.28 * S1, 0.3, on ? 0.24 * S1 : 0.17 * S1, on ? CA : NA, on ? "Calcium" : "Sodium");
      if (on) put(Math.cos(a) * (1.7 + (t * 0.3 + i * 0.1) % 1 * 1.6) * S1, 0.3 + Math.sin(a) * (1.7 + (t * 0.3 + i * 0.1) % 1 * 1.6) * S1, 0.3, 0.15 * S1, NA, "Sodium");
    }
    void k;
    say(0, ["The bead takes calcium", "and gives sodium: soft water"], 0, -2.3);
  }
});

// app/labs/hard-lab.js
var { TAPS, FIX, foam, scum, word, deal } = /* @__PURE__ */ (() => {
  const TAPS2 = [{ name: "Rain", h: 5 }, { name: "Lake", h: 60 }, { name: "River", h: 140 }, { name: "Well", h: 260 }, { name: "Cave spring", h: 420 }];
  const soapFor = (h) => h / 100;
  const foam2 = (h, drops) => Math.max(0, Math.min(1, (drops - soapFor(h)) / 3));
  const scum2 = (h, drops) => Math.min(1, Math.min(drops, soapFor(h)) / 4);
  const FIX2 = { boil: { name: "Boil it", left: (h) => Math.max(30, h * 0.35), why: "Heat throws the lime out as white stone." }, soda: { name: "Washing soda", left: (h) => h * 0.08, why: "Soda catches the calcium: a white cloud sinks." }, beads: { name: "Bead filter", left: (h) => h * 0.02, why: "The beads take calcium and give sodium." } };
  const word2 = (h) => h < 75 ? "soft" : h < 200 ? "medium" : "hard";
  const deal2 = () => {
    const p = [1, 2, 3, 4, 5].map((_, i) => TAPS2[i]).sort(() => Math.random() - 0.5);
    return p;
  };
  return { TAPS: TAPS2, FIX: FIX2, foam: foam2, scum: scum2, word: word2, deal: deal2 };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>Hard water carries calcium. The calcium catches the soap before it can make foam.</p></div>
<div><h3>How the rounds work</h3><p><b>Two showers:</b> same soap, same time, different water. One bather disappears in foam, the other gets grey flakes.</p><p><b>The hardest water:</b> five bottles without names. Add soap drop by drop and shake. The one that foams last is the hardest. Try to need few drops.</p><p><b>The kettle:</b> vinegar takes the stone away. Then the class chooses how to make the water soft, and tests it with soap.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Count the drops.</b> How many does each water swallow before it foams? That number is its hardness.</li><li><b>Find your own water.</b> The water company writes the hardness on its page.</li><li><b>Compare the three ways.</b> Which one takes out nearly everything?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why is rain water soft and spring water often hard?</li><li>Is hard water bad for you? (No. It even gives you calcium.)</li><li>How do dripstone caves grow?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>This is a safe experiment for everybody: bottles with rain water, tap water and mineral water, real soap, not washing-up liquid. Shake the same number of times. Descale with vinegar, never mix it with bleach.</p></div>
<div><h3>Where it fits</h3><p>Grades 8 to 11: calcium and magnesium compounds, carbonates, hard water (NGSS HS-PS1-2 and HS-ESS2-5, AP Chemistry 4.7 and 7.11). In Georgia: grade 11, compounds of the metals of groups 1 and 2, hardness of water.</p></div>
<div><h3>What is real and what is simplified</h3><p>The hardness of the five waters is typical, in milligrams of lime per litre. One drop of soap is set equal to 100 of them, so that counting is easy. Boiling removes only the part of the hardness that comes with hydrogen carbonate. Here that is two thirds. Modern shower gel foams in hard water, too, because it is not made of real soap.</p></div>`;
var LEARNED = ["Hard water has calcium in it, soft water does not.", "Calcium turns soap into grey flakes.", "Heat, soda or a filter take the calcium out."];
var ASK = [
  { q: "Your soap makes no foam. What can you do?", right: "Take more soap", wrong: ["Take colder water", "Wait for an hour"], why: "First the calcium swallows soap. When all of it is caught, the rest can foam. In hard water you need more soap." },
  { q: "Where does the white stone in the kettle come from?", right: "It was dissolved in the water", wrong: ["It comes from the hot metal", "It is old soap"], why: "The calcium came with the clear water. Heat turns it into lime, and that does not dissolve any more." },
  { q: "Why does vinegar remove the stone?", right: "Acid turns lime into gas", wrong: ["Vinegar is very hot", "Vinegar scratches it off"], why: "Lime is a carbonate. Acid makes carbon dioxide out of it, you see it bubble, and the calcium dissolves again." }
];
var F = Object.keys(FIX);
var MID = { x: 0, z: 0, top: 3.6, r: 1, bottom: () => 2, label: "the bottle" };
var hard_lab_default = kitLab({
  id: "hard",
  title: "Hard water, no foam",
  blurb: "Same soap, two showers. Why does only one of them foam?",
  topic: "Hard and soft water",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createHardFilm, at: [7, 14, 21, 28, 35], end: 43, captions: [[0, "Rain water is soft. On its way through limestone it picks up calcium and becomes hard."], [7, "One calcium holds two soaps. They become grey flakes and cannot do anything else."], [14, "In soft water nobody disturbs the soap. It can build thin skins around air: bubbles."], [21, "When hard water gets hot, the lime falls out and sits on the kettle as stone."], [28, "Vinegar turns the stone back into something that dissolves. Carbon dioxide bubbles away."], [35, "Little beads hold sodium. They swap it for calcium, and the water leaves them soft."]] },
  build(c) {
    const { S: S2, group, stage } = c, H = c.hands, sh = [makeShower(stage, "#3fa7d6"), makeShower(stage, "#f2994a")], folk = [makeSuspect("bear"), makeSuspect("fox")], suds = [makeSuds(stage), makeSuds(stage)], flakes = [makeFlakes(60), makeFlakes(60)], tubes = [0, 1, 2, 3, 4].map((i) => makeShake(stage, i + 1)), rack = makeRack(9.2), kettle = makeKettle(stage), bub = makeBubbler(stage, 60), pour = makePour(group), fx = createBlaze(group, stage, { flames: 1, sparks: 50, puffs: 50, drops: 60 }), names = [0, 1, 2, 3, 4].map(() => {
      const l = label(0.74, 520, 84);
      group.add(l);
      return l;
    }), L0 = V2(), A = V2(), B = V2(), tp = V2();
    group.add(...sh.map((q) => q.g), ...folk.map((q) => q.g), ...suds.map((q) => q.im), ...flakes.map((q) => q.im), rack, ...tubes.map((q) => q.g), kettle.g, bub.im);
    H.add("soap0", makeSoapBottle(), { kind: "drop", name: "Soap" });
    [0, 1, 2, 3, 4].forEach((i) => H.add("t" + i, (() => {
      const g = new group.constructor();
      g.userData = { mouth: 3.4, hit: [0.75, 3.5] };
      return g;
    })(), { kind: "tap", name: `Water ${i + 1}` }));
    H.add("vin", makeBeaker({ label: "VINEGAR", color: "#4aa35a", fill: "#f2f3d2", dense: 0.2, scale: 1.35, turn: 0 }), { kind: "drop", name: "Vinegar", ask: false });
    F.forEach((k) => H.add(k, makeFixer(k), { kind: "drop", name: FIX[k].name, ask: false }));
    let soaped = [0, 0], fk = [0, 0], sk = [0, 0], waters = TAPS, drops = [0, 0, 0, 0, 0], used = 0, stone = 1, h = 420, chosen = null, asks = 0, streak = 0, acc = -1;
    const HARD = [5, 420], spots = [0, 1].map((i) => ({ x: 0, z: 0, top: 4.4, r: 1.5, bottom: () => 2, label: `shower ${i + 1}`, i })), pot = { x: 0, z: 0, top: 3.7, r: 1.5, bottom: () => 3, label: "the kettle" }, showers = () => S2.mode === "showers", five = () => S2.mode === "taps", kett = () => S2.mode === "kettle";
    const set = () => {
      const a = showers(), b = five(), k = kett();
      sh.forEach((q) => {
        q.g.visible = a;
      });
      folk.forEach((q) => {
        q.g.visible = a;
      });
      if (!a) {
        suds.forEach((q) => {
          q.im.visible = false;
        });
        flakes.forEach((q) => {
          q.im.visible = false;
        });
      }
      rack.visible = b;
      tubes.forEach((t, i) => {
        t.g.visible = b || k && i === 0 && !!chosen;
      });
      kettle.g.visible = k;
      if (!k) bub.im.visible = false;
      names.forEach((l, i) => {
        l.visible = a ? i < 2 : b;
      });
      if (a) names.forEach((l, i) => {
        if (i < 2) l.say(["Soft water", "Hard water"][i]);
        if (S2.phase === "bet" || S2.phase === "wash" && !soaped[i]) l.visible = false;
      });
      if (b) names.forEach((l, i) => l.say(S2.phase === "done" ? waters[i].name : `${i + 1} ${"•".repeat(drops[i])}`));
    };
    const drip = (i) => {
      if (S2.phase !== "try" || tubes[i].busy) return;
      if (used >= 20) {
        c.note("The soap is used up. Decide!");
        return;
      }
      drops[i]++;
      used++;
      tubes[i].shake();
      c.sound.pop(620, 0.07, 0.8);
      set();
      c.refresh();
    }, say = (i) => {
      acc = i;
      S2.ok = waters[i].h === 420;
      c.sound.pop(S2.ok ? 520 : 220, 0.12, S2.ok ? 1.4 : 0.7);
      c.go("tell");
    };
    return {
      first: "showers",
      views: (m) => m,
      modes: { showers() {
        soaped = [0, 0];
        fk = [0, 0];
        sk = [0, 0];
        suds.forEach((q) => q.snap(0));
        set();
        c.go("bet");
      }, taps() {
        waters = deal();
        drops = [0, 0, 0, 0, 0];
        used = 0;
        acc = -1;
        set();
        c.go("try");
      }, kettle() {
        stone = 1;
        chosen = null;
        h = 420;
        drops[0] = 0;
        tubes[0].g.visible = false;
        set();
        c.go("guess");
      } },
      phases: {
        bet: { step: 1, enter: set, items: ["soap0"], hint: "Two showers, the same soap. Bear has rain water, Fox has water from a cave. Who gets more foam?", buttons: [["Bear", c.bet("right", 1, "wash")], ["Fox", c.bet("right", 0, "wash")], ["Both the same", c.bet("right", 0, "wash")]] },
        wash: { step: 2, enter: set, items: ["soap0"], next: () => {
          const i = soaped.indexOf(0);
          return i < 0 ? null : { key: "soap0", to: spots[i] };
        }, hint: () => soaped[0] || soaped[1] ? "And now the other one." : "Give soap to both.", stuck: "Take the soap to a shower." },
        foam: { step: 3, quiet: true, enter: set, hint: () => S2.t < 3.5 ? "Rub, rub, rub…" : "Soft water: a mountain of foam. Hard water: only grey flakes." },
        try: { enter: set, items: [0, 1, 2, 3, 4].map((i) => "t" + i), next: () => {
          const dry = [0, 1, 2, 3, 4].filter((i2) => foam(waters[i2].h, drops[i2]) < 0.05);
          if (dry.length <= 1) return null;
          const i = dry.sort((a, b) => drops[a] - drops[b])[0];
          return { key: "t" + i, to: MID, go: () => drip(i) };
        }, hint: () => used ? `${used} drops used. Which one still does not foam?` : "One is from the cave and very hard. Press a bottle: one drop of soap, then shake. The dots count the drops.", buttons: () => used > 4 ? [["I know it!", () => c.go("who"), true]] : [], stuck: "Press a bottle." },
        who: { hint: "Which water is the hardest?", buttons: [0, 1, 2, 3, 4].map((i) => [`${i + 1}`, () => say(i)]) },
        tell: { quiet: true, enter: set, hint: () => S2.ok ? "Right! It swallows more than four drops." : `It was number ${waters.findIndex((w) => w.h === 420) + 1}.` },
        guess: { enter: set, hint: "This kettle is full of stone. What takes it away?", buttons: [["Soap", c.bet("right", 0, "acid")], ["Vinegar", c.bet("right", 1, "acid")], ["Hot water", c.bet("right", 0, "acid")]] },
        acid: { items: ["vin"], next: () => ({ key: "vin", to: pot }), hint: "Pour vinegar into the kettle.", stuck: "Take the vinegar to the kettle." },
        fizz: { quiet: true, hint: () => stone > 0.35 ? "It fizzes! The stone turns into gas." : "Clean as new." },
        fix: { items: F, next: () => ({ key: "beads", to: pot }), hint: "New hard water. How shall we make it soft?", stuck: "Choose one way." },
        soft: { quiet: true, enter: set, hint: () => S2.t < 2.2 ? FIX[chosen].why : S2.t < 4 ? "Four drops of soap, and shake!" : `${Math.round(FIX[chosen].left(420))} of 420 are left: ${word(FIX[chosen].left(420))} water.` },
        done: { enter: set, items: [] }
      },
      targets: (i) => i.key === "soap0" ? spots : [pot],
      refuse: (i, t) => i.key === "soap0" && soaped[t.i] ? "There is soap already." : "",
      bestTarget: (i) => i.key === "soap0" ? spots[soaped.indexOf(0)] || spots[0] : pot,
      onTap: (i) => drip(+i.key[1]),
      onDrop(i, t) {
        if (i.key === "soap0") {
          soaped[t.i] = 1;
          c.sound.pop(480, 0.1, 0.9);
          fx.splash(t.x, 2.6, t.z + 0.4, 14, 2);
          set();
          if (soaped[0] && soaped[1]) c.go("foam");
          else c.refresh();
        } else if (i.key === "vin") c.go("fizz");
        else {
          chosen = i.key;
          h = FIX[chosen].left(420);
          drops[0] = 0;
          S2.dr = 0;
          c.sound.pop(420, 0.1, 0.8);
          c.go("soft");
        }
      },
      layout(n) {
        const sx = n ? [-1.95, 1.95] : [-4.3, -0.3], k = n ? 0.92 : 1;
        sh.forEach((q, i) => {
          q.g.position.set(sx[i], 0, n ? -0.4 : 0);
          q.g.scale.setScalar(k);
          folk[i].g.position.set(sx[i], 0.32 * k, n ? -0.4 : 0);
          folk[i].g.scale.setScalar(1.12 * k);
          Object.assign(spots[i], { x: sx[i], z: n ? -0.4 : 0 });
        });
        const g = n ? 1.46 : 1.72, tx = n ? 0 : -1.5;
        rack.position.set(tx, 0, 0);
        rack.scale.x = n ? 0.82 : 1;
        if (five()) tubes.forEach((t, i) => {
          t.g.position.set(tx + (i - 2) * g, 0.2, 0);
        });
        else tubes[0].g.position.set(n ? 2.1 : 2.3, 0, n ? 1 : 0.6);
        names.forEach((l, i) => {
          if (showers()) l.position.set(sx[i] || 0, 0.02, (n ? -0.4 : 0) + 1.75);
          else l.position.set(tx + (i - 2) * g, 0.02, 1.5);
        });
        kettle.g.position.set(n ? -0.6 : -1.6, 0, n ? -0.4 : 0);
        pot.x = kettle.g.position.x;
        pot.z = kettle.g.position.z;
        const items = {};
        if (showers()) items.soap0 = n ? [0, 2.9] : [-2.3, 2.5];
        if (five()) tubes.forEach((t, i) => {
          items["t" + i] = [t.g.position.x, 0.1, 0.2];
        });
        if (kett()) {
          items.vin = n ? [-2.3, 2.6] : [-5, 1.8];
          F.forEach((q, i) => {
            items[q] = n ? [(i - 1) * 2, 3] : [-4.6 + i * 1.9 - 0.4, 2.6];
          });
        }
        return { items, elephant: showers() ? n ? [0.52, 0, -3.4, 0] : [0.98, 5, -0.7, -0.5] : five() ? n ? [0.5, 2.8, -2.6, -0.4] : [0.98, 5.9, -0.8, -0.45] : n ? [0.5, 2.8, -2.6, -0.4] : [0.98, 5.6, -0.8, -0.45], frame: showers() ? { tall: n ? 7.6 : 6.6, wide: n ? 7.8 : 15.4, lift: n ? 3.2 : 2.9, z: 0 } : { tall: n ? 7.2 : 5.9, wide: n ? 7.8 : 14.8, lift: n ? 3 : 2.6, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        if (showers()) {
          const on = p !== "done";
          sh.forEach((q, i) => {
            q.tick(f, on);
            const T0 = p === "foam" || p === "done";
            const want = T0 ? foam(HARD[i], 4) * clamp2((p === "done" ? 9 : S2.t - 0.8) / 3.2, 0, 1) : soaped[i] && i === 0 ? 0.12 : 0;
            fk[i] = want;
            const s = q.g.position, sc = q.g.scale.x;
            suds[i].tick(f, want, { x: s.x, y: 0.55 * sc, z: s.z, R: 1.42 * sc, H: 3 * sc, speed: 1.6 });
            sk[i] += ((T0 && i ? 0.95 : 0) - sk[i]) * damp2(1, f);
            flakes[i].tick(f, sk[i], { x: s.x, y: 0.48 * sc, z: s.z, R: 1.25 * sc, H: 0.12 });
            folk[i].head.rotation.y = Math.sin(t * 0.8 + i * 2) * 0.25;
            folk[i].head.rotation.z = p === "foam" && S2.t < 5 ? Math.sin(t * 9 + i) * 0.1 : Math.sin(t + i) * 0.04;
            folk[i].g.position.y = 0.32 * sc + (p === "foam" && S2.t < 5 ? Math.abs(Math.sin(t * 6 + i)) * 0.08 : 0);
            if (on && Math.random() < f * 7) fx.splash(s.x + (Math.random() - 0.5) * 1.4, 0.6, s.z + 0.6, 1, 0.8);
            if (on && Math.random() < f * 2.5) fx.steam(s.x + (Math.random() - 0.5), 2.6, s.z + 0.9, 1, 0.8, 0.8, "#ffffff", 0.4);
          });
          c.sound.hiss(on ? 0.018 : 0, 3200);
          if (p === "foam" && S2.t > 7.5) {
            c.addRun({ k: "showers", n: 100, w: "Two showers" });
            c.win({ first: 1 }, ["#ffffff", "#cfe8ff", "#ffd34d"]);
          }
        }
        if (five()) {
          tubes.forEach((q, i) => q.tick(f, foam(waters[i].h, drops[i]), scum(waters[i].h, drops[i])));
          if (p === "tell") {
            const j = waters.findIndex((w) => w.h === 420);
            tubes[j].g.position.y = 0.2 + Math.abs(Math.sin(S2.t * 5)) * 0.35 * Math.max(0, 1 - S2.t / 3);
            if (S2.t > 3.2) {
              tubes[j].g.position.y = 0.2;
              streak = S2.ok ? streak + 1 : 0;
              c.addRun({ k: "taps", n: used, ok: S2.ok ? 1 : 0, w: "The hardest water" });
              c.win({ taps: 1, ok: S2.ok, used }, S2.ok ? void 0 : false);
            }
          }
        }
        if (kett()) {
          const K = kettle.g.position;
          if (p === "fizz") {
            if (S2.t < 1.3) {
              A.set(K.x + 1.5, 4.4, K.z + 0.3);
              B.set(K.x + 0.2, 1.9, K.z);
              pour.show(A, B, 0.1, "#eef0c4");
            } else pour.hide();
            stone = clamp2(1 - (S2.t - 0.9) / 3.6, 0, 1);
            c.sound.hiss(stone > 0 ? 0.05 : 0, 3600);
            if (stone > 0 && Math.random() < f * 8) fx.steam(K.x, 3, K.z + 0.2, 1, 0.6, 1, "#ffffff", 0.5);
            if (S2.t > 6) {
              c.sound.hiss(0, 900);
              c.go("fix");
            }
          } else pour.hide();
          kettle.U.k.value += (stone - kettle.U.k.value) * damp2(5, f);
          bub.im.visible = true;
          bub.tick(f, p === "fizz" && stone > 0.02 ? 3 : 0, K.x + (Math.random() - 0.5) * 1.8, 0.5, 1.85, K.z + (Math.random() - 0.5) * 1.2);
          if (p === "soft") {
            if (S2.t > 2.2 && !S2.dr) {
              S2.dr = 1;
              tubes[0].shake();
              drops[0] = 4;
              c.sound.pop(620, 0.08, 0.8);
            }
            if (chosen === "boil" && S2.t < 2.2) {
              fx.steam(K.x + (Math.random() - 0.5), 3.1, K.z, Math.random() < f * 20 ? 1 : 0, 0.9, 1.6, "#ffffff", 0.4);
            }
            if (S2.t > 6.4) {
              c.addRun({ k: "kettle", n: Math.round(420 - h), w: FIX[chosen].name });
              c.win({ kettle: 1, left: Math.round(h), k: chosen });
            }
          }
          if (chosen) tubes[0].tick(f, foam(h, drops[0]), scum(h, drops[0]));
        }
        L0.set(showers() ? -2 : five() ? -1 : pot.x, 2.4, 0);
        return { look: p === "foam" || p === "fizz" || p === "soft" || p === "tell" ? L0 : null, wow: p === "foam" && S2.t > 2.5 ? 0.7 : 0 };
      },
      over: (r) => r.first ? "A mountain of foam against grey flakes!" : r.taps ? r.ok ? "You found the hardest water!" : "Not this time. Watch who foams last." : r.left < 75 ? "Now it is soft water!" : "Softer, but not soft yet.",
      after: (r) => r.first ? [["The hardest water", "taps"], ["The kettle", "kettle"]] : r.taps ? [["Five new bottles", "taps"], ["The kettle", "kettle"]] : [["Another way", "kettle"], ["The hardest water", "taps"]],
      next: [["The hardest water", "Five bottles, one soap", "taps", "taps"], ["The kettle", "Stone, vinegar and soft water", "kettle", "kettle"], ["Who eats the soap?", "Calcium against soap", "film"]],
      card: (r) => r.first ? { big: "Bear", n: 0, unit: "", label: "had soft water", say: S2.right ? "You guessed right: Bear gets the foam." : "Fox had the hard water from the cave.", bars: [{ name: "Rain", v: 5, text: "5 mg/L", fill: "#5fb0ff" }, { name: "Cave spring", v: 420, text: "420 mg/L", fill: "#ff9a3c", main: true }], ask: ASK[0] } : r.taps ? { n: r.used, unit: "", label: "drops of soap used", say: r.ok ? "The hardest one foams last." : "The hardest one is the last to foam.", bars: waters.map((w, i) => ({ name: `${i + 1}: ${w.name}`, v: w.h, text: `${w.h} mg/L`, fill: w.h === 420 ? "#ff9a3c" : "#5fb0ff", main: w.h === 420 })), ask: ASK[0] } : { n: r.left, unit: "mg/L", label: "lime left in the water", say: FIX[r.k].why, bars: [{ name: "Before", v: 420, text: "420", fill: "#ff9a3c" }, ...F.map((k) => ({ name: FIX[k].name, v: FIX[k].left(420), text: `${Math.round(FIX[k].left(420))}`, fill: "#5fb0ff", main: k === r.k }))], ask: ASK[1 + asks++ % 2] },
      stats: () => showers() ? [["5 mg/L", "lime, Bear"], ["420 mg/L", "lime, Fox"], [soaped[0] + soaped[1] + " / 2", "soaped"]] : five() ? [[`${used}`, "drops used"], [`${20 - used}`, "drops left"], [streak + "", "right in a row"]] : [[`${Math.round(stone * 100)} %`, "stone"], [`${Math.round(h)} mg/L`, "lime in the water"], [word(h), "water"]],
      chartEmpty: "Every test of the class lands here.",
      row: (r) => [r.w, r.k === "taps" ? r.ok ? `${r.n}` : "–" : r.k === "kettle" ? `−${r.n} mg/L` : "100 %", r.k === "taps" ? r.ok ? 100 - r.n * 3 : 5 : r.k === "kettle" ? r.n / 4.2 : 100, r.k === "taps" ? "#ff9a3c" : "#5fb0ff"],
      debug: { drip, say, waters: () => waters, hardest: () => waters.findIndex((w) => w.h === 420), tubes }
    };
  }
});
export {
  hard_lab_default as default
};
