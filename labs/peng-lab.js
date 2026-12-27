// app/labs/peng-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { makePool } from "../core/tank.js";
import { makePour } from "../core/pour.js";
import { makeGraph } from "../core/graph.js";
import { makeDisplay } from "../core/circuit.js";
import { label } from "../core/rice.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";

// app/core/penguin.js
import * as T from "three";
import { V, clamp, mix, damp, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, clearGlass, useRoomTexture } from "../core/kit.js";
import { LUM, ROOM } from "../core/stage.js";
import { FBM } from "../core/blaze.js";
import { RAMP } from "../core/heat.js";
import { fuse } from "../core/fuse.js";
import { makeFilm } from "../core/filmkit.js";
var TAU = Math.PI * 2;
var iceMat = () => new T.ShaderMaterial({ uniforms: { lum: LUM, room: useRoomTexture(), wet: { value: 0 } }, vertexShader: "varying vec3 o,n,w;void main(){o=position;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}", fragmentShader: `varying vec3 o,n,w;uniform float wet;${ROOM}${FBM}void main(){vec3 N=normalize(n),V=normalize(w-cameraPosition);float k=max(dot(-V,N),0.),f=pow(1.-k,2.);float s=n2(o.xy*3.+o.z*2.),c=smoothstep(.46,.5,n2(o.xy*5.+vec2(o.z*3.,7.)))*smoothstep(.56,.5,n2(o.xy*5.+vec2(o.z*3.,7.)));vec3 b=mix(vec3(.16,.52,.80),vec3(.62,.88,.98),.35+.5*s*k);b=mix(b,vec3(.97,1.,1.),f*.8);b+=vec3(.35)*c*.6;float up=.62+.38*N.y;vec3 r=roomAt(reflect(V,N),mix(2.4,.6,wet));vec3 col=b*lum*up+r*(.10+.45*f)*(1.+wet*.8);gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>}` });
function heatMat() {
  const U = { T: { value: 22 }, S: { value: 0 }, C: { value: V() }, r: { value: 1 }, lo: { value: 0 }, hi: { value: 80 } };
  return new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec3 o,n,w;void main(){o=(modelMatrix*vec4(position,1.)).xyz;w=o;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);}", fragmentShader: `varying vec3 o,n,w;uniform float T,S,r,lo,hi;uniform vec3 C;${RAMP}void main(){float d=length(o-C)/r,t=T+S*exp(-d*d);float k=max(dot(normalize(cameraPosition-w),normalize(n)),0.);gl_FragColor=vec4(heatc((t-lo)/(hi-lo))*(.72+.28*k),1.);
#include <colorspace_fragment>}` });
}
function heatView() {
  const L = [];
  let on = false;
  return { add(root) {
    const m = heatMat();
    root.traverse((o) => {
      if (o.isMesh && o.material.visible !== false) L.push([o, o.material, m]);
    });
    return m.uniforms;
  }, show(v) {
    if (v === on) return;
    on = v;
    for (const [o, a, b] of L) o.material = v ? b : a;
  }, get on() {
    return on;
  } };
}
function makePenguin() {
  const g = new T.Group(), b = new T.Group(), ice = iceMat(), hard = new T.Group(), dark = paint("#12161c", { clearcoat: 1 }), or = paint("#ff8a1f", { clearcoat: 0.8 });
  g.add(b);
  const body = mesh(turned([[0, 0.02], [0.55, 0.02, 0.2], [0.74, 0.45, 0.3], [0.68, 1, 0.3], [0.46, 1.42, 0.2], [0.48, 1.75, 0.25], [0.28, 2.12, 0.2], [0, 2.18]], 40), ice, 0, 0, 0, b);
  body.scale.z = 0.92;
  for (const s of [-1, 1]) {
    const w = mesh(new T.SphereGeometry(0.5, 24, 16).scale(0.24, 1, 0.55), ice, s * 0.74, 0.98, 0.02, b);
    w.rotation.z = s * 0.3;
    mesh(new T.SphereGeometry(0.26, 20, 12).scale(1, 0.32, 1.35), or, s * 0.3, 0.06, 0.42, hard);
    mesh(new T.SphereGeometry(0.075, 16, 12), dark, s * 0.17, 1.76, 0.39, hard);
    mesh(new T.SphereGeometry(0.024, 8, 6), new T.MeshBasicMaterial({ color: "#fff" }), s * 0.17 + 0.025, 1.79, 0.455, hard).castShadow = false;
  }
  const bk = mesh(new T.ConeGeometry(0.12, 0.34, 18).rotateX(Math.PI / 2), or, 0, 1.6, 0.56, hard);
  b.add(fuse(hard, { roughness: 0.3, clearcoat: 1 }));
  void bk;
  const coat = (m2, s = 1) => {
    const q = new T.Group();
    mesh(turned([[0.6 * s, 0.14], [0.8 * s, 0.46, 0.3], [0.745 * s, 1, 0.3], [0.56 * s, 1.36, 0.15], [0.5 * s, 1.4, 0.05]], 48), m2, 0, 0, 0, q).scale.z = 0.95;
    for (const k of [-1, 1]) {
      const w = mesh(new T.SphereGeometry(0.5, 24, 16).scale(0.3, 1.03, 0.62), m2, k * 0.765, 0.98, 0.02, q);
      w.rotation.z = k * 0.3;
    }
    q.visible = false;
    b.add(q);
    return q;
  };
  const knit = print(256, 256, (q, w, h) => {
    q.fillStyle = "#f7f1e4";
    q.fillRect(0, 0, w, h);
    q.strokeStyle = "rgba(150,128,96,.55)";
    q.lineWidth = 5;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      q.beginPath();
      q.moveTo(x * 32 + 2, y * 32);
      q.lineTo(x * 32 + 16, y * 32 + 24);
      q.lineTo(x * 32 + 30, y * 32);
      q.stroke();
    }
  });
  knit.wrapS = knit.wrapT = T.RepeatWrapping;
  knit.repeat.set(4, 1.4);
  const coats = { black: coat(paint("#17191d", { roughness: 0.95, clearcoat: 0 }), 1.02), wool: coat(new T.MeshPhysicalMaterial({ map: knit, roughness: 1, sheen: 1, sheenColor: "#fff" }), 1.1), foil: coat(new T.MeshStandardMaterial({ color: "#f2f5f8", metalness: 1, roughness: 0.16, envMapIntensity: 1.7, flatShading: true }), 1.05) };
  const pud = mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new T.MeshPhysicalMaterial({ color: "#9fd8ee", roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.55, depthWrite: false, envMapIntensity: 1.6 }), 0, 0.012, 0.1, g);
  pud.castShadow = false;
  pud.visible = false;
  let m = 1;
  return { g, b, body, ice, get left() {
    return m;
  }, melt(v, spread = 1) {
    m = clamp(v, 0, 1);
    const s = Math.cbrt(m), e = m < 1 ? 1 : 0;
    b.visible = m > 0.012;
    b.scale.set(mix(s, 1, 0.12) * (1 + 0.1 * (1 - m)), Math.max(0.02, s ** 1.25), mix(s, 1, 0.12));
    ice.uniforms.wet.value = e ? 0.3 + 0.7 * (1 - m) : 0;
    pud.visible = m < 0.995;
    const r = 0.5 + 1.15 * Math.sqrt(1 - m) * spread;
    pud.scale.set(r, 1, r * 0.8);
  }, wear(o) {
    for (const k in coats) coats[k].visible = !!o[k];
    coats.foil.scale.setScalar(o.wool ? 1.07 : 1);
  } };
}
function makeSlabs(kind) {
  const g = new T.Group();
  if (kind === "metal") mesh(box(2.6, 0.34, 2.2, 0.06).translate(0, 0.17, 0), new T.MeshStandardMaterial({ color: "#c9d1d8", metalness: 1, roughness: 0.28, envMapIntensity: 1.2 }), 0, 0, 0, g);
  else mesh(box(2.6, 0.34, 2.2, 0.06).translate(0, 0.17, 0), new T.MeshPhysicalMaterial({ roughness: 0.7, map: print(256, 128, (q, w, h) => {
    q.fillStyle = kind === "wood" ? "#d89c5c" : "#c79a62";
    q.fillRect(0, 0, w, h);
    for (let i = 0; i < (kind === "wood" ? 16 : 260); i++) {
      if (kind === "wood") {
        q.strokeStyle = "rgba(110,60,20,.28)";
        q.lineWidth = 1 + i % 3;
        q.beginPath();
        for (let x = 0; x <= w; x += 12) q.lineTo(x, i * 8 + Math.sin(x * 0.03 + i) * 3);
        q.stroke();
      } else {
        q.fillStyle = i % 2 ? "rgba(90,52,20,.5)" : "rgba(240,210,160,.5)";
        q.fillRect(i * 37 % w, i * 61 % h, 4 + i % 5, 3);
      }
    }
  }) }), 0, 0, 0, g);
  g.userData = { top: 0.34 };
  return g;
}
function makeStage3() {
  const g = new T.Group(), metal = paint("#2f5f9a", { clearcoat: 0.7 }), dark = paint("#2b333c"), s = new T.Group();
  mesh(new T.CylinderGeometry(0.5, 0.6, 0.12, 30), dark, -4, 0.06, -0.6, s);
  mesh(new T.CylinderGeometry(0.06, 0.06, 4.6, 12), dark, -4, 2.3, -0.6, s);
  mesh(new T.CylinderGeometry(0.5, 0.6, 0.12, 30), dark, 3.9, 0.06, -0.3, s);
  mesh(new T.CylinderGeometry(0.07, 0.07, 1.3, 12), dark, 3.9, 0.7, -0.3, s);
  g.add(fuse(s, { roughness: 0.4 }));
  const head = new T.Group();
  head.position.set(-3.75, 4.5, -0.4);
  head.rotation.z = -0.72 + Math.PI / 2;
  g.add(head);
  mesh(turned([[0, 0.55], [0.24, 0.5, 0.05], [0.3, 0.2], [0.62, -0.4], [0.56, -0.4], [0.24, 0.15], [0, 0.2]], 36), metal, 0, 0, 0, head);
  head.rotation.z = 0.72;
  const bulb = mesh(new T.SphereGeometry(0.25, 24, 16), new T.MeshBasicMaterial({ color: "#ffd9a0" }), 0, -0.18, 0, head);
  bulb.castShadow = false;
  const U = { k: { value: 0 }, t: { value: 0 } }, cone = mesh(new T.ConeGeometry(1.5, 4.6, 40, 1, true).translate(0, -2.3, 0), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: "varying float d;varying vec3 n,v;void main(){d=-position.y/4.6;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}", fragmentShader: "varying float d;varying vec3 n,v;uniform float k;void main(){float e=pow(abs(dot(n,v)),1.6);gl_FragColor=vec4(vec3(1.,.62,.24)*k*e*(1.-d)*.85,1.);}" }), 0, -0.1, 0, head);
  cone.castShadow = false;
  cone.renderOrder = 8;
  const fan = new T.Group();
  fan.position.set(3.75, 1.75, -0.1);
  fan.rotation.y = -Math.PI / 2 + 0.35;
  g.add(fan);
  mesh(new T.TorusGeometry(0.95, 0.06, 10, 40), metal, 0, 0, 0, fan);
  mesh(new T.TorusGeometry(0.5, 0.025, 8, 32), metal, 0, 0, 0.08, fan);
  for (let i = 0; i < 4; i++) {
    const r = mesh(new T.CylinderGeometry(0.02, 0.02, 1.9, 6), metal, 0, 0, 0.08, fan);
    r.rotation.z = i * TAU / 8;
  }
  mesh(new T.CylinderGeometry(0.22, 0.26, 0.4, 20).rotateX(Math.PI / 2), dark, 0, 0, -0.25, fan);
  const bl = new T.Group();
  fan.add(bl);
  for (let i = 0; i < 4; i++) {
    const p = mesh(new T.SphereGeometry(0.4, 16, 10).scale(1, 0.42, 0.1).translate(0.45, 0, 0), paint("#ffb35a", { clearcoat: 0.6 }), 0, 0, 0, bl);
    p.rotation.set(0, 0, i * TAU / 4);
  }
  const N = 26, wind = new T.InstancedMesh(new T.PlaneGeometry(0.9, 0.035), new T.MeshBasicMaterial({ color: "#ff9a4a", transparent: true, opacity: 0.75, depthWrite: false }), N);
  wind.frustumCulled = false;
  wind.renderOrder = 8;
  wind.userData.fit = false;
  g.add(wind);
  const plate = mesh(new T.CylinderGeometry(1.75, 1.85, 0.22, 56).translate(0, 0.11, 0), new T.MeshPhysicalMaterial({ color: "#8b939c", metalness: 0.8, roughness: 0.35, emissive: "#ff3a0a", emissiveIntensity: 0 }), 0, 0, 0.3, g), M2 = new T.Matrix4();
  let sp = 0;
  return { g, plate, top: 0.22, lampAt: [-3, 3.6], tick(f, t, L, C, F, wall) {
    U.k.value += (L - U.k.value) * damp(5, f);
    bulb.material.color.setRGB(1 + L * 1.2, 0.85 + L * 0.5, 0.62 + L * 0.1);
    plate.material.emissiveIntensity += (F * 0.85 - plate.material.emissiveIntensity) * damp(4, f);
    sp += f * C * 26;
    bl.rotation.z = sp;
    wind.visible = C > 0.02;
    for (let i = 0; i < N; i++) {
      const u = (t * (0.5 + C * 0.9) + i / N * 1 + i * 0.37) % 1, x0 = 3.3, x1 = wall ? 1.75 : -2.2, y = 1.75 + Math.sin(i * 2.4) * 0.75, k = Math.sin(u * Math.PI);
      let x = mix(x0, x1, u), yy = y + Math.sin(u * 9 + i) * 0.06;
      if (!wall) {
        const d = x / 1;
        yy += Math.sign(y - 1.3) * Math.exp(-d * d) * 0.35;
      } else yy += u * u * (i % 2 ? 1.2 : -0.5);
      M2.makeScale(k * (0.5 + C), k * (0.6 + C), 1).setPosition(x, Math.max(0.35, yy), 0.55 + Math.cos(i * 1.7) * 0.5);
      wind.setMatrixAt(i, M2);
    }
    wind.instanceMatrix.needsUpdate = true;
  } };
}
function makeKit(k) {
  const g = new T.Group();
  if (k === "wool" || k === "black") {
    const m = k === "wool" ? paint("#f4ecdc", { roughness: 1 }) : paint("#17191d", { roughness: 0.95 });
    for (let i = 0; i < 3; i++) mesh(box(1.15 - i * 0.08, 0.17, 0.8 - i * 0.05, 0.08), m, 0, 0.09 + i * 0.16, 0, g);
  } else if (k === "foil") {
    const r = mesh(new T.CylinderGeometry(0.26, 0.26, 1.2, 30).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ color: "#eef2f6", metalness: 1, roughness: 0.16, envMapIntensity: 1.7 }), 0, 0.27, 0, g);
    void r;
    mesh(box(1.1, 0.02, 0.5, 0.01), r.material, 0, 0.03, 0.3, g);
  } else if (k === "glass") {
    const p = mesh(box(0.95, 1.15, 0.06, 0.03), new T.MeshPhysicalMaterial({ color: "#c9eef6", transparent: true, opacity: 0.5, roughness: 0.03, clearcoat: 1, envMapIntensity: 2 }), 0, 0.66, 0, g);
    p.castShadow = false;
    mesh(box(1.1, 0.12, 0.4, 0.04), paint("#8a5a34"), 0, 0.06, 0, g);
  } else {
    const c = makeSlabs("cork");
    c.scale.set(0.44, 0.7, 0.42);
    g.add(c);
  }
  g.userData = { mouth: 0.7, hit: [0.62, 1.1] };
  return g;
}
function makePot() {
  const g = new T.Group(), s = new T.Group(), ring = new T.MeshPhysicalMaterial({ color: "#1b1d20", roughness: 0.28, clearcoat: 0.8, emissive: "#ff3a0a", emissiveIntensity: 0 });
  mesh(box(2.9, 0.4, 2.5, 0.1), paint("#eef0ee"), 0, 0.2, 0, s);
  g.add(fuse(s, { roughness: 0.35, clearcoat: 0.6 }));
  mesh(new T.CylinderGeometry(1.02, 1.02, 0.05, 56), ring, 0, 0.42, 0, g);
  const R = 1.05, w = mesh(new T.CylinderGeometry(R - 0.04, R - 0.04, 1, 48).translate(0, 0.5, 0), new T.MeshPhysicalMaterial({ color: "#7fd0e8", roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false, clearcoat: 1 }), 0, 0.47, 0, g);
  w.castShadow = false;
  w.renderOrder = 3;
  const c = mesh(new T.CylinderGeometry(R, R, 2.1, 48, 1, true).translate(0, 1.05, 0), clearGlass(), 0, 0.45, 0, g);
  c.castShadow = false;
  c.renderOrder = 6;
  mesh(new T.TorusGeometry(R, 0.035, 8, 48).rotateX(Math.PI / 2), paint("#f4f8fa"), 0, 2.55, 0, g);
  const im = iceMat(), P = [[-0.42, 0.1, 0.3], [0.4, 0.05, 0.25], [0, 0.1, -0.35], [-0.35, 0.62, -0.05], [0.38, 0.6, -0.1], [0.02, 0.58, 0.42]], cubes = P.map((p, i) => {
    const q = mesh(box(0.62, 0.62, 0.62, 0.09), im, p[0], 0.8 + p[1], p[2], g);
    q.rotation.set(i * 0.4, i * 1.1, i * 0.3);
    return q;
  }), n = 70, bub = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.75, roughness: 0.05, clearcoat: 1 }), n), M2 = new T.Matrix4();
  bub.frustumCulled = false;
  bub.castShadow = false;
  bub.userData.fit = false;
  bub.renderOrder = 4;
  g.add(bub);
  return { g, top: 2.55, cubes, tick(f, t, { ice, gas, T: K, power }) {
    ring.emissiveIntensity += (power * 1.1 - ring.emissiveIntensity) * damp(3, f);
    const h = Math.max(0.02, (1 - ice) * 1.05 * (1 - gas));
    w.scale.y = h;
    w.visible = ice < 0.995;
    const s2 = Math.cbrt(ice);
    cubes.forEach((q, i) => {
      q.visible = ice > 0.01;
      q.scale.setScalar(Math.max(0.01, s2));
      q.position.y = Math.max(0.47 + 0.31 * s2, Math.min(0.8 + P[i][1], 0.47 + h + 0.02 + (i > 2 ? 0.18 * s2 : -0.05)) + (ice < 0.9 ? Math.sin(t * 1.4 + i) * 0.015 : 0));
    });
    im.uniforms.wet.value = ice < 1 ? 1 : 0;
    const b = clamp((K - 88) / 12, 0, 1) * power;
    for (let i = 0; i < n; i++) {
      const u = (t * (0.7 + i % 5 * 0.16) + i * 0.618) % 1, on = i / n < b * 0.95, r = on ? (0.03 + 0.06 * u) * (0.7 + i % 3 * 0.3) : 0, a = i * 2.4;
      M2.makeScale(r, r, r).setPosition(Math.cos(a) * (0.15 + i % 7 * 0.115) + Math.sin(t * 5 + i) * 0.03, 0.5 + u * (h - 0.05), Math.sin(a) * (0.15 + i % 7 * 0.115));
      bub.setMatrixAt(i, M2);
    }
    bub.instanceMatrix.needsUpdate = true;
  } };
}
function makeThermometer(lo = -20, hi = 120, h = 3.6) {
  const g = new T.Group(), y = (v) => 0.75 + (v - lo) / (hi - lo) * h;
  mesh(box(1, h + 1.1, 0.12, 0.08), paint("#fbf7ee"), 0, h / 2 + 0.55, -0.06, g);
  const f = mesh(new T.PlaneGeometry(0.94, h + 1), new T.MeshStandardMaterial({ roughness: 0.6, map: print(188, Math.round(200 * (h + 1)), (q, w, H) => {
    q.fillStyle = "#fbf7ee";
    q.fillRect(0, 0, w, H);
    q.textBaseline = "middle";
    for (let v = lo; v <= hi; v += 10) {
      const yy = H - (y(v) - 0.05) / (h + 1) * H, big = v % 20 === 0;
      q.fillStyle = v === 0 || v === 100 ? "#c4302b" : "#3a3428";
      q.fillRect(w * 0.42, yy - 2, big ? 26 : 14, 4);
      if (big) write(q, String(v), w * 0.42 + 34, yy, 32, q.fillStyle, 80, 800);
    }
  }) }), 0, h / 2 + 0.55, 4e-3, g);
  f.castShadow = false;
  mesh(new T.CylinderGeometry(0.075, 0.075, h + 0.1, 16), clearGlass(), -0.24, 0.7 + h / 2, 0.1, g).castShadow = false;
  const red = new T.MeshPhysicalMaterial({ color: "#e2333f", roughness: 0.2, clearcoat: 1 }), c = mesh(new T.CylinderGeometry(0.052, 0.052, 1, 14).translate(0, 0.5, 0), red, -0.24, 0.42, 0.1, g);
  mesh(new T.SphereGeometry(0.17, 22, 16), red, -0.24, 0.4, 0.1, g);
  return { g, y, set(v) {
    c.scale.y = Math.max(0.01, y(clamp(v, lo, hi)) - 0.42);
  } };
}
function makeTub() {
  const g = new T.Group(), s = new T.Group(), white = paint("#fbf8f2"), W = 4.6, D = 2.6, H = 2.2;
  mesh(box(W, 0.16, D, 0.06), white, 0, 0.28, 0, s);
  mesh(box(W, H, 0.14, 0.06), white, 0, 0.2 + H / 2, -D / 2, s);
  for (const x of [-1, 1]) {
    mesh(box(0.14, H, D, 0.06), white, x * W / 2, 0.2 + H / 2, 0, s);
    for (const z of [-1, 1]) mesh(new T.SphereGeometry(0.2, 16, 12), paint("#d9a441"), x * (W / 2 - 0.4), 0.16, z * (D / 2 - 0.4), s);
  }
  mesh(box(W + 0.3, 0.14, 0.2, 0.06), white, 0, 0.2 + H, -D / 2, s);
  for (const x of [-1, 1]) mesh(box(0.2, 0.14, D + 0.2, 0.06), white, x * W / 2, 0.2 + H, 0, s);
  g.add(fuse(s, { roughness: 0.2, clearcoat: 1 }));
  const front = mesh(box(W, H, 0.07, 0.03).translate(0, H / 2, 0), clearGlass(), 0, 0.2, D / 2, g);
  front.castShadow = false;
  front.renderOrder = 7;
  const marks = mesh(new T.PlaneGeometry(0.9, H - 0.2), new T.MeshBasicMaterial({ transparent: true, map: print(180, 400, (q, w, h) => {
    q.clearRect(0, 0, w, h);
    q.textBaseline = "middle";
    for (let i = 1; i <= 8; i++) {
      const y = h - i / 8 * (h - 20) - 0;
      q.fillStyle = "#12324a";
      q.fillRect(0, y - 2, i % 2 ? 26 : 46, 5);
      if (i % 2 === 0) write(q, String(i * 5), 56, y, 40, "#12324a", 100, 800);
    }
  }) }), W / 2 - 0.6, 0.36 + (H - 0.2) / 2, D / 2 + 0.05, g);
  marks.castShadow = false;
  marks.renderOrder = 9;
  const st = new T.MeshStandardMaterial({ color: "#dfe5ea", metalness: 1, roughness: 0.16, envMapIntensity: 1.3 }), taps = {};
  for (const [k, x, c] of [["hot", -0.75, "#e2333f"], ["cold", 0.75, "#2f86de"]]) {
    mesh(new T.CylinderGeometry(0.1, 0.1, 1.5, 18), st, x, 0.2 + H + 0.75, -D / 2 - 0.05, g);
    const a = mesh(new T.TorusGeometry(0.42, 0.1, 12, 24, Math.PI).rotateY(Math.PI / 2), st, x, 0.2 + H + 1.5, -D / 2 + 0.37, g);
    void a;
    mesh(new T.CylinderGeometry(0.13, 0.11, 0.2, 18), st, x, 0.2 + H + 1.42, -D / 2 + 0.79, g);
    const w = new T.Group();
    w.position.set(x, 0.2 + H + 0.9, -D / 2 + 0.22);
    mesh(new T.CylinderGeometry(0.3, 0.3, 0.16, 24).rotateX(Math.PI / 2), paint(c, { clearcoat: 1 }), 0, 0, 0, w);
    for (let i = 0; i < 2; i++) {
      const b = mesh(box(0.86, 0.13, 0.12, 0.05), paint(c, { clearcoat: 1 }), 0, 0, 0.06, w);
      b.rotation.z = i * Math.PI / 2;
    }
    g.add(w);
    taps[k] = { w, x, y: 0.2 + H + 1.32, z: -D / 2 + 0.79 };
  }
  return { g, taps, W, D, H, floor: 0.36, yOf: (l) => 0.36 + l / 40 * (H - 0.2) };
}
var createPengFilm = makeFilm([0.05, 0.12, 0.22], (d) => {
  const { put, say, fade, step, u, t, tall, seed, mix: mix3, clamp: clamp3 } = d, K = tall ? 0.72 : 1, hue = (v) => v < 0.5 ? "#" + new T.Color("#4aa8ff").lerp(new T.Color("#ffd34d"), v * 2).getHexString() : "#" + new T.Color("#ffd34d").lerp(new T.Color("#ff4a2a"), v * 2 - 1).getHexString();
  if (step === 0) {
    for (let q = 0; q < 2; q++) {
      const sp = q ? 0.035 : 0.2, y0 = q ? -0.75 : 1.05, front = u * (q ? 0.5 : 2.6);
      for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) {
        const h = clamp3(1 - i / (1 + front * 1.2), 0, 1), a = 0.02 + h * 0.1;
        put((-3.3 + i * 0.44 + Math.sin(t * 23 + i * 3 + j * 5) * a) * K, y0 + (j - 1) * 0.4 + Math.cos(t * 26 + i * 5 + j) * a, 0, 0.15 * K, hue(h), q ? "Wood particle" : "Metal atom");
      }
      if (!q) for (let i = 0; i < 14; i++) put((-3.3 + (i / 14 + t * sp) % 1 * 6.8) * K, y0 + (seed(i) - 0.5) * 1, 0.3, 0.06, "#dff4ff", "Free electron");
    }
    say(0, "Metal: free electrons carry the shaking on", 0, 2);
    say(1, "Wood: it goes only from neighbour to neighbour", 0, -1.95);
  }
  if (step === 1) {
    for (let i = 0; i < 40; i++) {
      const u2 = (t * 0.11 + i / 40) % 1, a = u2 * 6.283, k = i % 3, rx = (1.1 + k * 0.34) * 1.5, ry = 0.55 + k * 0.28, x = Math.cos(a) * rx, y = 0.15 + Math.sin(a) * ry;
      const h = clamp3(0.5 + x / 3.2 * 0.5 + (y - 0.15) * 0.2, 0, 1);
      put(x * K, y, 0, 0.15 * K, hue(h), "Air particle");
    }
    for (let i = 0; i < 5; i++) put(2.9 * K, -0.9 + i * 0.3, 0.1, 0.15 * K, "#ff4a2a", "Something hot");
    say(0, ["Warm air rises and carries its heat along", "a coat stops the air, not the heat"], 0, -1.95);
  }
  if (step === 2) {
    for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) {
      const f = (i / 26 + t * 0.12) % 1;
      put((-3.2 + f * 4.9) * K, 0.15 + (r - 1.5) * 0.62 + Math.sin(f * 30 - t * 6 + r) * 0.1, 0, 0.055, "#ffb04a", "Heat radiation");
    }
    for (let j = 0; j < 9; j++) put(1.8 * K, -1.05 + j * 0.29, 0.1, 0.14 * K, j > 4 ? "#eef4fa" : "#22262c", j > 4 ? "Silver foil" : "Black cloth");
    for (let i = 0; i < 12; i++) {
      const f = (i / 12 + t * 0.12) % 1;
      put((1.6 - f * 3.4) * K, 1 + f * 0.9, 0.2, 0.05, "#ffe0b0", "Thrown back");
    }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) put((2.3 + i * 0.36 + Math.sin(t * 24 + i + j * 3) * 0.06) * K, -1 + j * 0.34, 0, 0.14 * K, "#ff5a2a", "Warm particle");
    say(0, "Light carries heat, even through empty space", 0, 2.05);
    say(1, "Silver throws it back, black swallows it", 0, -1.95);
  }
  if (step === 3) {
    const k = fade(u - 1.5, 6), n = 7, m = 5;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const gone = clamp3(k * 1.6 - j / m * 0.6 - seed(i * 9 + j) * 0.2, 0, 1), jit = 0.05;
      const x0 = (i - 3) * 0.5 + j % 2 * 0.25 - 0.12, y0 = -0.6 + j * 0.43, x1 = (seed(i + j * 7) - 0.5) * 5.4 + Math.sin(t * 0.9 + i + j) * 0.3, y1 = -0.75 + seed(i * 3 + j) * 0.8 + Math.cos(t * 1.1 + i * j) * 0.12;
      put((mix3(x0, x1, gone) + Math.sin(t * 25 + i * 4 + j) * jit) * K, mix3(y0, y1, gone) + Math.cos(t * 23 + j * 5 + i) * jit, 0, 0.19 * K, gone > 0.5 ? "#5fc8f0" : "#c9f0ff", gone > 0.5 ? "Water particle" : "Ice particle");
    }
    say(0, ["The heat breaks the grid apart", "nobody shakes harder, so 0 °C stays"], 0, -1.95);
  }
}, { zoom: 1.3 });

// app/labs/peng-physics.js
var FUSION = 334;
var CW = 4.186;
var CI = 2.05;
var STEAM = 2257;
var PLACES = [
  // watts that would reach the bare penguin: lamp (before some is reflected), warm wind, hot metal floor
  { id: "lamp", say: "A blazing lamp", L: 120, C: 30, F: 30 },
  { id: "wind", say: "A warm storm", L: 20, C: 150, F: 30 },
  { id: "floor", say: "A hot floor", L: 20, C: 40, F: 130 }
];
var KIT = ["wool", "foil", "black", "glass", "cork"];
var NAMES = { wool: "Thick white wool", foil: "Silver foil", black: "Black cloth", glass: "Glass wall", cork: "Cork mat" };
function watts(p, on) {
  const h = (k) => on.includes(k);
  const a = h("foil") ? 0.06 : h("black") ? 0.95 : h("wool") ? 0.4 : 0.5, w = (h("wool") ? 0.18 : 1) * (h("foil") ? 0.75 : 1) * (h("black") ? 0.45 : 1) * (h("glass") ? 0.15 : 1);
  return { L: p.L * a, C: p.C * w, F: p.F * (h("cork") ? 0.06 : 1), get sum() {
    return this.L + this.C + this.F;
  } };
}
var ICE = 300;
var TIME = 1200;
var left = (p, on) => Math.max(0, ICE - watts(p, on).sum * TIME / FUSION);
var pairs = KIT.flatMap((a, i) => KIT.slice(i + 1).map((b) => [a, b]));
var bestOf = (p) => pairs.reduce((m, q) => left(p, q) > left(p, m) ? q : m, pairs[0]);
var TOP = Math.floor(PLACES.reduce((s, p) => s + left(p, bestOf(p)), 0));
var TUB = 40;
var WARM = 37;
var mixT = (h, Th, c, Tc) => (h * Th + c * Tc) / (h + c);
var BATHS = [[60, 15], [70, 10], [55, 20], [65, 12], [80, 18]];
var hotNeed = (Th, Tc) => TUB * (WARM - Tc) / (Th - Tc);
var M = 0.3;
function pot(kJ) {
  const a = CI * 20 * M, b = FUSION * M, d = CW * 100 * M;
  if (kJ < a) return { T: -20 + kJ / (CI * M), ice: 1, gas: 0 };
  if (kJ < a + b) return { T: 0, ice: 1 - (kJ - a) / b, gas: 0 };
  if (kJ < a + b + d) return { T: (kJ - a - b) / (CW * M), ice: 0, gas: 0 };
  return { T: 100, ice: 0, gas: Math.min(1, (kJ - a - b - d) / (STEAM * M)) };
}
var STEP = { melt: CI * 20 * M, warm: CI * 20 * M + FUSION * M, boil: CI * 20 * M + FUSION * M + CW * 100 * M };

// app/labs/peng-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Heat always goes from warm to cold: by touch, with moving air, or as radiation. Stop all three, and even a penguin of ice survives.</p></div>
<div><h3>How the rounds work</h3><p><b>Metal or wood:</b> two penguins, two plates at the same 22 °C. Which one melts faster? Then ice in a pot: watch the thermometer wait.</p><p><b>Save the penguin:</b> a lamp, a storm, a hot floor. Only two things may help in each place.</p><p><b>The perfect bath:</b> 40 litres at exactly 37 °C. Calculate first, then open the taps.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Use the black cloth under the lamp.</b> Never again.</li><li><b>Compare the watts</b> of lamp, wind and floor before you choose.</li><li><b>Write the bath as an equation</b> and hit 37 to the decimal.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does a metal chair feel colder than a wooden one in the same room?</li><li>Would a woolly coat keep a snowman frozen for longer?</li><li>Why does sweating cool us?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Ice cubes on a pan and on a chopping board show the first round in minutes, without danger. For the pot use a hot plate, and only a teacher touches it. Steam burns worse than boiling water. Always test bath water with your elbow.</p></div>
<div><h3>Where it fits</h3><p>Grade 4 and middle school: heat moves (NGSS 4-PS3-2, MS-PS3-3, MS-PS3-4). AP Physics 2, unit 9. In Georgia: grade 8, thermal phenomena, and exam section 6.</p></div>
<div><h3>What is real and what is simplified</h3><p>Melting 300 g of ice really takes 100 kilojoules, and all temperatures in the pot follow the tables. The watts of lamp, wind and floor and what each cover stops are fair estimates. A real heat camera has trouble with shiny metal, one paints it matt first. Time runs faster than in a kitchen.</p></div>`;
var LEARNED = ["Metal feels cold because it takes heat away quickly.", "A coat does not warm. It only slows heat down.", "While ice melts or water boils, the temperature stands still."];
var ASK = [
  { q: "Why does metal feel colder than wood in the same room?", right: "It takes heat from the hand faster", wrong: ["It has a lower temperature", "It makes cold"], why: "Both have the temperature of the room. Metal just passes your heat on quickly, so your skin cools down." },
  { q: "What does a woolly coat do to a snowman?", right: "It keeps him frozen for longer", wrong: ["It melts him faster", "Nothing at all"], why: "A coat makes no heat. It slows down the heat that comes from outside." },
  { q: "20 litres at 60 °C and 20 litres at 20 °C. What comes out?", right: "40 °C", wrong: ["80 °C", "60 °C"], why: "Equal amounts meet in the middle: what the hot water loses, the cold water gains." }
];
var peng_lab_default = kitLab({
  id: "peng",
  title: "Save the ice penguin",
  blurb: "A coat for a penguin of ice. Good idea?",
  topic: "Heat and temperature",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createPengFilm, at: [9, 18, 27], end: 38, captions: [[0, "Heat is shaking. In metal, free electrons carry it on in no time. In wood it creeps from one particle to the next."], [9, "Warm air rises and takes its heat along. A woolly coat holds the air still, so the heat stays where it is."], [18, "Light brings heat even through empty space. Black swallows it, shiny silver throws it back."], [27, "While ice melts, all the heat goes into breaking its grid. So the thermometer waits at 0 °C."]] },
  build(c) {
    const { S, group, stage, elephant } = c, H = c.hands, B = new T2.Group(), G = { two: new T2.Group(), pot: new T2.Group(), save: new T2.Group(), bath: new T2.Group() }, fx = createBlaze(group, stage, { flames: 1, sparks: 100, puffs: 110, drops: 60 }), W = V2(), P1 = V2(), P2 = V2(), L0 = V2(), ghost = new T2.Mesh(new T2.BoxGeometry(10.4, 4.9, 1.6).translate(-1, 2.45, 0), new T2.MeshBasicMaterial({ visible: false }));
    group.add(B);
    B.add(ghost);
    for (const k in G) B.add(G[k]);
    const X2 = [-3.6, 0.6], pg = X2.map((x, i) => {
      const s = makeSlabs(i ? "wood" : "metal"), p = makePenguin(), l = label(0.55, 460, 84);
      s.scale.setScalar(1.25);
      s.position.x = x;
      p.g.position.set(x, 0.425, 0);
      l.position.set(x, 3.05, 0.3);
      G.two.add(s, p.g, l);
      l.say(i ? "Wood" : "Metal");
      return { s, p, l };
    }), hv = heatView(), hs = pg.map((q2) => ({ s: hv.add(q2.s), p: hv.add(q2.p.g) }));
    hs.forEach((q2, i) => {
      q2.p.T.value = 0;
      for (const u of [q2.p, q2.s]) {
        u.lo.value = -4;
        u.hi.value = 34;
      }
      q2.s.C.value.set(0, 0, 0);
    });
    const gr = makeGraph({ w: 6, h: 3.9, x: [0, 240], y: [-20, 120], nx: 6, ny: 7, xl: "time, s", yl: "temperature, °C" }), po = makePot(), th = makeThermometer(), dT = makeDisplay(1.8, 0.56, "#ffd97a", "#2a1c08");
    gr.g.position.set(-3.2, 0, -0.5);
    po.g.position.set(1.7, 0, 0.2);
    th.g.position.set(3.85, 0, -0.3);
    dT.g.position.set(1.7, 0.24, 1.5);
    dT.g.scale.setScalar(0.62);
    G.pot.add(gr.g, po.g, th.g, dT.g);
    const st = makeStage3(), pen = makePenguin(), wall = makeKit("glass"), cork = makeSlabs("cork"), tags = ["L", "C", "F"].map((k) => {
      const l = label(0.5, 460, 84);
      l.visible = false;
      G.save.add(l);
      return l;
    }), gram = makeDisplay(1.7, 0.5, "#8fe3ff", "#0c2432");
    wall.scale.set(1, 2.1, 1.6);
    wall.rotation.y = Math.PI / 2 - 0.35;
    wall.position.set(1.75, 0, 0.2);
    cork.scale.set(1, 0.75, 1);
    cork.position.set(0, 0.22, 0.3);
    gram.g.position.set(0, 3.45, 0.2);
    G.save.add(st.g, pen.g, wall, cork, gram.g);
    KIT.forEach((k) => {
      const it = H.add("k-" + k, makeKit(k), { kind: "tap", name: NAMES[k], contact: false });
      const ring = mesh2(new T2.TorusGeometry(0.72, 0.05, 10, 44).rotateX(Math.PI / 2), new T2.MeshBasicMaterial({ color: "#19c37d" }), 0, 0.03, 0, it.model);
      ring.castShadow = false;
      ring.visible = false;
      it.ring = ring;
    });
    const tub = makeTub(), pool = makePool(4.4, 2.2, 2.4, { glass: false, hex: "#7fdcf0", deep: "#2f9fcf" }), ps = { hot: makePour(G.bath, "#9fe8f8"), cold: makePour(G.bath, "#6fc8f0") }, tl = {}, big = makeDisplay(2.3, 0.8, "#ffd97a", "#2a1c08");
    pool.g.position.y = 0.36;
    for (const k in ps) {
      ps[k].m.material.emissiveIntensity = 0.7;
      ps[k].m.material.opacity = 0.9;
      ps[k].m.material.envMapIntensity = 0.8;
    }
    G.bath.add(tub.g, pool.g, big.g);
    big.g.position.set(-3.55, 3.4, 0);
    for (const k of ["hot", "cold"]) {
      const g = new T2.Group();
      g.userData = { mouth: 0.6, hit: [0.75, 1.6] };
      H.add(k, g, { kind: "tap", name: k === "hot" ? "Hot water" : "Cold water", contact: false });
      tl[k] = label(0.5, 340, 84);
      tl[k].position.set(tub.taps[k].x * 1.9, 4.35, -1);
      G.bath.add(tl[k]);
    }
    let sc = 1, q = 0, pw = 0, ts = 0, on = [], place = 0, order = PLACES, m = ICE, mins = 0, sum = 0, cut = null, L = { hot: 0, cold: 0 }, run = { hot: 0, cold: 0 }, round = 0, baths = BATHS, dev = 0, temp = null, jump = 0, worst = "", logs = [];
    const v = () => S.mode || "melt", melt = () => S.mode === "melt", save = () => S.mode === "save", bath = () => S.mode === "bath", f1 = (x) => x.toFixed(1), full = () => L.hot + L.cold;
    const show = () => {
      G.two.visible = melt() && !S.pot;
      G.pot.visible = melt() && !!S.pot;
      G.save.visible = save();
      G.bath.visible = bath();
      ghost.visible = melt();
    }, dress = () => {
      pen.wear(Object.fromEntries(["wool", "foil", "black"].map((k) => [k, on.includes(k)])));
      wall.visible = on.includes("glass");
      cork.visible = on.includes("cork");
      pen.g.position.set(0, cork.visible ? 0.47 : 0.22, 0.3);
      KIT.forEach((k) => {
        H.items["k-" + k].ring.visible = on.includes(k);
      });
    }, take = (k) => {
      if (S.phase !== "pick") return;
      if (on.includes(k)) on = on.filter((x) => x !== k);
      else on = [...on, k].slice(-2);
      c.sound.pop(on.includes(k) ? 520 : 300, 0.09, 1.1);
      dress();
      c.refresh();
    }, start = () => {
      if (on.length < 2) {
        c.note("Choose two things first.", 3);
        return;
      }
      cut = watts(order[place], on);
      mins = 0;
      m = ICE;
      c.go("run");
    }, B2 = () => baths[round], tap = (k) => {
      if (S.phase !== "fill") return;
      run[k] = run[k] ? 0 : 1;
      c.sound.pop(run[k] ? 460 : 260, 0.09, 1);
      c.refresh();
    }, drain = () => {
      L = { hot: 0, cold: 0 };
      run = { hot: 0, cold: 0 };
      temp = null;
      c.sound.pop(160, 0.16, 0.6);
      c.refresh();
    }, near = (k) => ({ x: H.items[k].home.x, z: H.items[k].home.z, top: H.items[k].home.y + 1, r: 0.6, bottom: () => 0, label: "here" });
    return {
      first: "melt",
      views: (s) => s,
      modes: { melt() {
        S.pot = 0;
        q = 0;
        ts = 0;
        pw = 0;
        gr.clear();
        pg.forEach((p) => p.p.melt(1));
        hv.show(false);
        show();
        c.go("bet1");
      }, save() {
        place = 0;
        sum = 0;
        on = [];
        logs = [];
        order = [...PLACES].sort(() => Math.random() - 0.5);
        m = ICE;
        pen.melt(1);
        dress();
        show();
        c.go("pick");
      }, bath() {
        round = 0;
        dev = 0;
        jump = 0;
        baths = [...BATHS].sort(() => Math.random() - 0.5).slice(0, 3);
        if (!c.runs.some((r) => r.k === "bath")) baths[0] = BATHS[0];
        drain();
        show();
        c.go("fill");
      } },
      phases: {
        bet1: { step: 1, hint: "Both plates have the same 22 °C. On which one does the penguin melt faster?", buttons: [["On wood", c.bet("a1", 0, "thaw")], ["On metal", c.bet("a1", 1, "thaw")], ["The same on both", c.bet("a1", 0, "thaw")]] },
        thaw: { step: 1, quiet: true, hint: () => S.t < 4 ? "Twenty minutes in ten seconds …" : "The metal penguin melts away!" },
        cam: { step: 2, quiet: true, enter: () => {
          hv.show(true);
          c.sound.pop(700, 0.12, 1.4);
        }, hint: () => S.t < 4.5 ? "The heat camera. Wood: a cold spot only under the feet." : "Metal brings heat from everywhere at once. That is why it feels cold to your hand." },
        bet2: { step: 3, enter: () => {
          hv.show(false);
          S.pot = 1;
          show();
        }, hint: "Ice at −20 °C on a hot stove. What does the thermometer do while the ice melts?", buttons: [["It climbs steadily", c.bet("a2", 0, "heat")], ["It stands still", c.bet("a2", 1, "heat")], ["It falls", c.bet("a2", 0, "heat")]] },
        heat: { step: 3, quiet: true, enter: () => {
          pw = 1;
        }, hint: () => {
          const s = pot(q);
          return s.T < 0 ? "The ice gets warmer, but stays ice." : s.ice > 0 ? "Zero, and still zero. All the heat goes into melting." : "Now it is all water, and the thermometer climbs again.";
        } },
        bet3: { step: 4, hint: "It boils at 100 °C. We turn the stove to double power. Does the water get hotter?", buttons: [["Yes, much hotter", c.bet("right", 0, "boil")], ["No, it only boils faster", c.bet("right", 1, "boil")]] },
        boil: { step: 4, quiet: true, enter: () => {
          pw = 2;
        }, hint: "100 °C and not a bit more. The extra heat flies away with the steam." },
        pick: { enter: () => {
          show();
          m = ICE;
          pen.melt(1);
          tags.forEach((l) => {
            l.visible = false;
          });
        }, items: () => KIT.map((k) => "k-" + k), next: () => {
          const w = bestOf(order[place]), k = w.find((x) => !on.includes(x));
          return k ? { key: "k-" + k, to: near("k-" + k), go: () => take(k) } : { key: "k-" + w[0], to: near("k-" + w[0]), go: start };
        }, hint: () => `${order[place].say}: ${order[place].L} W of light, ${order[place].C} W of warm air, ${order[place].F} W from the floor. Choose two things.`, buttons: () => on.length === 2 ? [["Start", start, true]] : [], stuck: "Press two of the things on the table." },
        run: { quiet: true, hint: () => `${Math.floor(mins)} minutes …` },
        res: { hint: () => m < 1 ? `Melted! Most of the heat came from the ${worst}.` : `${Math.round(m)} g of 300 g are left. Most of the heat came from the ${worst}.`, buttons: () => [[place < 2 ? "Next place" : "To the result", () => {
          if (place < 2) {
            place++;
            on = [];
            dress();
            c.go("pick");
          } else {
            const n = Math.round(sum);
            c.addRun({ k: "save", n });
            c.win({ save: 1, sum: n, logs });
          }
        }, true]], stuck: "Press Next." },
        fill: { enter: show, items: ["hot", "cold"], next: () => {
          const h = hotNeed(...B2());
          return L.hot < h - 0.1 ? { key: "hot", to: near("hot"), go: () => {
            S.auto = h;
            if (!run.hot) tap("hot");
          } } : { key: "cold", to: near("cold"), go: () => {
            if (!run.cold) tap("cold");
          } };
        }, hint: () => `Hot ${B2()[0]} °C, cold ${B2()[1]} °C, 40 litres in all. Make it exactly 37 °C.`, buttons: () => [[run.hot ? "Hot: stop" : "Hot: open", () => tap("hot")], [run.cold ? "Cold: stop" : "Cold: open", () => tap("cold")], ...full() > 0.5 ? [["Empty it", drain]] : []], stuck: "Open one of the taps." },
        stir: { quiet: true, hint: "Stirring …" },
        soak: { quiet: true, hint: () => {
          const d = temp - WARM;
          return Math.abs(d) < 0.25 ? `${f1(temp)} °C. Perfect!` : Math.abs(d) <= 1 ? `${f1(temp)} °C. Lovely!` : d > 0 ? `${f1(temp)} °C. Ouch, too hot!` : `${f1(temp)} °C. Brrr, too cold!`;
        } }
      },
      onTap: (i) => i.key[0] === "k" ? take(i.key.slice(2)) : tap(i.key),
      layout(n) {
        const w = v();
        sc = n ? w === "bath" ? 0.8 : 0.62 : 1;
        B.scale.setScalar(sc);
        B.position.set(n ? w === "melt" ? 0.5 : 0 : w === "melt" ? 0 : w === "save" ? -1.8 : -1.2, 0, n ? -0.3 : 0);
        const it = {}, X = B.position.x, Z = B.position.z;
        KIT.forEach((k, i) => {
          it["k-" + k] = [X + (i - 2) * (n ? 1.62 : 1.72) * sc, (n ? 4.2 : 3.3) * sc + Z, 0];
        });
        for (const k of ["hot", "cold"]) it[k] = [X + tub.taps[k].x * sc, -1 * sc + Z, 2.6 * sc];
        Object.values(H.items).forEach((i) => {
          i.model.scale.setScalar(sc);
          i.hit.scale.setScalar(sc);
        });
        big.g.position.set(n ? 0 : -4, n ? 5.9 : 3, n ? -1.2 : 0);
        return { items: it, elephant: n ? w === "melt" ? [0.42, 2.5, -2.2, -0.45] : w === "save" ? [0.42, 2.3, -2.3, -0.4] : [0.42, 2.4, 1.4, -0.5] : w === "melt" ? [1, 7.3, 0.1, -0.62] : w === "save" ? [1, 6, 0.2, -0.6] : [0.86, 4.6, 0.3, -0.5], frame: { tall: n ? 5.4 : 6.4, wide: n ? 6.4 : 14.8, lift: n ? 2 : 2.6, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        const E = elephant.group;
        if (melt()) {
          if (p === "thaw" || p === "cam") {
            const k = p === "cam" ? 1 : clamp2(S.t / 9, 0, 1);
            pg[0].p.melt(1 - 0.8 * k, 0.9);
            pg[1].p.melt(1 - 0.1 * k, 0.9);
            hs.forEach((h, i) => {
              B.localToWorld(h.s.C.value.set(X2[i], 0.42, 0.2));
              h.s.r.value = (i ? 0.85 : 4) * sc;
              h.s.T.value = i ? 22 : mix2(22, 12, k);
              h.s.S.value = (i ? -20 : -3) * k;
            });
          }
          if (p === "thaw" && S.t > 10.5) c.go("cam");
          if (p === "cam" && S.t > 9.5) c.go("bet2");
          if (S.pot) {
            const go = p === "heat" || p === "boil";
            if (go) {
              const d = f * 10;
              ts += d;
              q += d * 1.5 * pw;
            }
            const s = pot(q);
            gr.tick();
            th.set(s.T);
            dT.say(`${f1(s.T).replace("-", "−")} °C`);
            if (go) gr.add(ts, s.T);
            po.tick(f, t, { ...s, power: go ? pw / 2 : p === "bet3" ? 0.5 : 0 });
            if (s.T > 60 && Math.random() < f * (s.T >= 100 ? 14 * pw : 3)) {
              B.localToWorld(W.set(1.7 + (Math.random() - 0.5) * 1.2, 2.7, 0.2));
              fx.steam(W.x, W.y, W.z, 1, 0.8 * sc, 1.7, "#ffffff", 0.4);
            }
            c.sound.hiss(go && s.T > 90 ? 0.012 * pw : 0, 1500);
            const key = s.T < 0 ? 0 : s.ice > 0 ? 1 : 2;
            if (key !== S.k) {
              S.k = key;
              c.refresh();
            }
            if (p === "heat" && s.T >= 100) {
              c.chord(true, 523);
              c.go("bet3");
            }
            if (p === "boil" && S.t > 6.5) {
              c.sound.hiss(0, 900);
              c.addRun({ k: "melt", n: 1 });
              c.win({ melt: 1 });
            }
          }
          if (["thaw", "cam"].includes(p) && S.t > 4 && S.kk !== p) {
            S.kk = p;
            c.refresh();
          }
          if (p === "cam" && S.t > 4.5 && S.kc !== 1) {
            S.kc = 1;
            c.refresh();
          }
          if (p === "bet1") S.kc = 0;
        }
        if (save()) {
          const o = order[place], r = p === "run";
          st.tick(f, t, r || p === "res" ? o.L / 120 : 0, r ? o.C / 150 : 0, r || p === "res" ? o.F / 130 : 0, on.includes("glass"));
          if (r) {
            mins = Math.min(20, S.t / 8 * 20);
            m = Math.max(0, ICE - cut.sum * mins * 60 / FUSION);
            [[cut.L, -2.2, 5.1], [cut.C, 2.6, 3.4], [cut.F, -2.6, 0.75]].forEach(([w, x, y], i) => {
              tags[i].visible = true;
              tags[i].position.set(x, y, 1.6);
              tags[i].say(`${Math.round(w)} W`);
            });
            if (Math.random() < f * cut.sum / 14 && m > 0) {
              B.localToWorld(W.set((Math.random() - 0.5) * 1.2, 0.5 + Math.random() * 1.4, 0.9));
              fx.splash(W.x, W.y, W.z, 1, 0.4);
            }
            if (Math.floor(mins) !== S.mm) {
              S.mm = Math.floor(mins);
              c.refresh();
            }
            if (mins >= 20) {
              const a = [["lamp", cut.L], ["wind", cut.C], ["floor", cut.F]].sort((x, y) => y[1] - x[1])[0];
              worst = a[0];
              sum += m;
              logs.push(Math.round(m));
              if (m > 100) {
                c.chord(true, 560);
                B.localToWorld(W.set(0, 2, 1));
                fx.spark(W.x, W.y, W.z, 50, 2.8, "#8fe3ff");
              } else c.chord(false);
              c.go("res");
            }
          }
          pen.melt(m / ICE);
          gram.say(`${Math.round(m)} g`);
        }
        if (bath()) {
          const [Th, Tc] = B2();
          if (p === "fill") {
            for (const k of ["hot", "cold"]) if (run[k]) {
              L[k] += Math.min(f * 4, TUB - full());
              if (k === "hot" && S.auto && L.hot >= S.auto) {
                L.hot = S.auto;
                run.hot = 0;
                S.auto = 0;
                c.refresh();
              }
            }
            if (full() >= TUB - 1e-6 && p === "fill") {
              run = { hot: 0, cold: 0 };
              S.auto = 0;
              c.go("stir");
            }
            if (full() > 0.5 !== S.ff) {
              S.ff = full() > 0.5;
              c.refresh();
            }
          }
          const y = pool.level = Math.max(0.02, tub.yOf(full()) - 0.36);
          pool.g.visible = full() > 0.05;
          for (const k of ["hot", "cold"]) {
            const q0 = tub.taps[k];
            if (run[k]) {
              P1.set(q0.x, q0.y, q0.z);
              P2.set(q0.x, 0.36 + y, q0.z + 0.06);
              ps[k].show(P1, P2, 0.1, void 0);
              if (Math.random() < f * 14) pool.splash(q0.x, 0.7, 0.3);
              if (k === "hot" && Math.random() < f * 7) {
                B.localToWorld(W.set(q0.x, 0.5 + y, q0.z));
                fx.steam(W.x, W.y, W.z, 1, 0.6, 1.3, "#ffffff", 0.4);
              }
            } else ps[k].hide();
            q0.w.rotation.z += ((run[k] ? Math.PI * 0.75 : 0) - q0.w.rotation.z) * damp2(8, f);
            tl[k].say(`${k === "hot" ? Th : Tc} °C`);
          }
          c.sound.hiss(run.hot || run.cold ? 0.03 : 0, 900);
          if (p === "stir") {
            pool.splash(Math.sin(t * 5) * 1.5, 0.8, 0.5);
            if (S.t > 1.8) {
              temp = mixT(L.hot, Th, L.cold, Tc);
              dev += Math.abs(temp - WARM);
              c.go("soak");
            }
          }
          big.say(temp === null || p === "fill" || p === "stir" ? "? °C" : `${f1(temp)} °C`);
          pool.tick(f, t);
          if (p === "soak") {
            const u = clamp2((S.t - 0.4) / 0.8, 0, 1), d = Math.abs(temp - WARM), hot = temp > WARM;
            if (u >= 1 && !S.in) {
              S.in = 1;
              pool.splash(0, 3.4, 1.2);
              B.localToWorld(W.set(0, 2.6, 1));
              fx.splash(W.x, W.y, W.z, 70, 3.4);
              c.sound.pop(150, 0.3, 0.6);
              if (d <= 1) {
                c.chord(true, 587);
                fx.spark(W.x, W.y + 1, W.z, 40, 2.6, "#ffd34d");
              } else c.chord(false);
            }
            jump = u;
            if (u >= 1 && d > 1 && Math.random() < f * 22) {
              B.localToWorld(W.set((Math.random() - 0.5) * 3, 2.6, 0.6));
              fx.steam(W.x, W.y, W.z, 1, 0.8, hot ? 2 : 0.4, hot ? "#ffd9c8" : "#cfeaff", 0.5);
            }
            if (S.t > 5) {
              S.in = 0;
              jump = 0;
              round++;
              if (round >= 3) {
                round = 2;
                const n = Math.round(dev * 10) / 10;
                c.addRun({ k: "bath", n });
                jump = 1;
                c.win({ bath: 1, dev: n });
              } else {
                drain();
                c.go("fill");
              }
            }
          } else if (p !== "done") jump = 0;
          {
            const n = c.narrow, a = n ? [2.4, 1.4, 0.42] : [4.6, 0.3, 0.86], e = ease(jump), X = B.position.x, sh = p === "soak" && S.in && Math.abs(temp - WARM) > 1 ? Math.sin(t * 40) * 0.04 : 0;
            E.position.set(mix2(a[0], X, e) + sh, e * 0.36 * sc + Math.sin(e * Math.PI) * 2.6 * sc, mix2(a[1], B.position.z + 0.05, e));
            const s = mix2(a[2], 0.86 * sc, e);
            E.scale.setScalar(s);
            E.rotation.y = mix2(-0.5, 0, e);
            E.updateMatrixWorld(true);
          }
        } else if (!S.pot) c.sound.hiss(0, 900);
        stage.dim += ((p === "cam" ? 0.62 : save() && p === "run" ? 0.22 : 0.05) - stage.dim) * damp2(4, f);
        L0.set(B.position.x, 2, 1);
        return { look: p === "done" || jump > 0.5 ? null : L0, wow: p === "soak" && S.t > 1.2 && S.t < 3 ? 0.8 : 0 };
      },
      over: (r) => r.melt ? "Now you know how heat travels." : r.save ? r.sum >= TOP - 1 ? `${r.sum} g. Nobody can save more!` : `${r.sum} g of penguin saved.` : r.dev < 1 ? `Only ${f1(r.dev)} degrees off in three baths!` : `${f1(r.dev)} degrees off in three baths.`,
      after: (r) => r.melt ? [["Save the penguin", "save"], ["The perfect bath", "bath"]] : r.save ? [["Save more", "save"], ["The perfect bath", "bath"]] : [["More exact", "bath"], ["Save the penguin", "save"]],
      next: [["Save the penguin", "Only two things may help", "save", "save"], ["The perfect bath", "40 litres, 37 degrees", "bath", "bath"], ["How does heat travel?", "Touch, air and light", "film"]],
      card: (r) => r.melt ? { n: 100, unit: "kJ", label: "melt 300 g of ice at 0 °C", say: S.right ? "You knew that boiling water gets no hotter." : "Boiling water stays at 100 °C. More power only makes more steam.", bars: [{ name: "Warm the ice, 20 degrees", v: 12, text: "12 kJ", fill: "#8fd6f0" }, { name: "Melt it", v: 100, text: "100 kJ", fill: "#2f86de", main: true }, { name: "Water from 0 to 100 °C", v: 126, text: "126 kJ", fill: "#ff9a3c" }], ask: ASK[0] } : r.save ? { n: r.sum, unit: "g", label: "of 900 g ice saved", say: r.sum >= TOP - 1 ? "The best choice in every place!" : `The best choice in every place saves ${TOP} g.`, bars: order.map((o, i) => ({ name: o.say, v: Math.max(r.logs[i], 1), text: `${r.logs[i]} g`, fill: ["#ffb03a", "#ff7a4a", "#e2473f"][i] })), ask: ASK[1] } : { big: `${f1(r.dev)} °C`, n: r.dev, unit: "°C", label: "off, all three baths together", say: r.dev < 1 ? "The elephant wants you as bath master." : "Litres of hot = 40 × (37 − cold) ÷ (hot − cold).", bars: [{ name: "60 °C and 15 °C", v: 19.6, text: "19.6 L", fill: "#ff7a4a", main: true }, { name: "80 °C and 18 °C", v: 12.3, text: "12.3 L", fill: "#ff7a4a" }], ask: ASK[2] },
      stats: () => melt() ? S.pot ? ((s) => [[`${f1(s.T).replace("-", "−")} °C`, "temperature"], [`${Math.round(s.ice * 300)} g`, "ice"], [`${Math.round(q)} kJ`, "heat put in"]])(pot(q)) : [[`${Math.round(pg[0].p.left * 100)} %`, "left on metal"], [`${Math.round(pg[1].p.left * 100)} %`, "left on wood"], ["22 °C", "both plates"]] : save() ? [[`${Math.round(m)} g`, "ice left"], [cut && ["run", "res"].includes(S.phase) ? `${Math.round(cut.sum)} W` : "–", "heat coming in"], [`${place + 1} / 3`, "place"]] : [[`${f1(L.hot)} L`, "hot"], [`${f1(L.cold)} L`, "cold"], [`${round + 1} / 3`, "bath number"]],
      chartEmpty: "Every saved penguin and every bath lands here.",
      row: (r) => r.k === "save" ? ["Save the penguin", `${r.n} g`, r.n / TOP * 100, "#2f86de"] : r.k === "bath" ? ["The perfect bath", `${f1(r.n)} °C`, Math.max(4, 100 - r.n * 5), "#ff7a4a"] : ["Metal or wood", "✓", 100, "#8fd6f0"],
      leave() {
        hv.show(false);
        elephant.group.position.y = 0;
      },
      debug: { take, run: start, best: () => bestOf(order[place]), tap, hot: () => {
        S.auto = hotNeed(...B2());
        tap("hot");
      }, L: () => L }
    };
  }
});
export {
  peng_lab_default as default
};
