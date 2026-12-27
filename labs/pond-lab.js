// app/labs/pond-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, store } from "../core/util.js";
import { makeSplint } from "../core/kit.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";
import { makeBeam } from "../core/light.js";
import { createFlame, embers } from "../core/flame.js";

// app/core/pond.js
import * as T from "three";
import { V, clamp, mix, ease, damp } from "../core/util.js";
import { paint, mesh, box, print, write, glass, turned, makeBeaker } from "../core/kit.js";
import { tag } from "../core/squares.js";
var TINT = { white: "#fff3cf", red: "#ff4a3a", green: "#46e060", blue: "#4a86ff" };
var c1 = new T.Color();
var M4 = new T.Matrix4();
var Q = new T.Quaternion();
var E = new T.Euler();
var P = V();
var S3 = V();
var rnd = (i) => {
  const x = Math.sin(i * 91.7 + 1.3) * 47453.5453;
  return x - Math.floor(x);
};
var TANK = { w: 5.4, d: 2.5, y0: 0.42, water: 5.95, top: 6.35 };
var JAR = { r: 0.66, y0: 4.55, y1: 7.15 };
var CONE = { y0: 3.6, y1: 4.65, r0: 2.1, r1: 0.36 };
function makePond() {
  const group = new T.Group(), inside = new T.Group();
  group.add(inside);
  const wood = paint("#a86f3d", { roughness: 0.5, clearcoat: 0.25 }), { w, d, y0, water, top } = TANK;
  mesh(box(w + 0.4, 0.34, d + 0.4, 0.1), wood, 0, 0.17, 0, group);
  const U = { time: { value: 0 }, power: { value: 0 }, tint: { value: new T.Color("#fff") }, day: { value: 1 }, milk: { value: 0 }, front: { value: 0 } }, shader = (front2) => new T.ShaderMaterial({
    transparent: front2,
    depthWrite: !front2,
    uniforms: { ...U, front: { value: front2 ? 1 : 0 } },
    vertexShader: "varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 q;uniform float time,power,day,milk,front;uniform vec3 tint;
    float w(vec2 p){float a=0.;for(int i=0;i<3;i++){float f=float(i);p+=vec2(sin(p.y*1.7+time*(.5+f*.2)+f*2.),cos(p.x*1.5-time*(.4+f*.15)+f));a+=.5-abs(sin(p.x+p.y*.6));}return a;}
    void main(){vec3 deep=mix(vec3(.015,.10,.13),vec3(.06,.33,.38),q.y)*mix(.75,1.15,day);
      float side=exp(-q.x*1.5),band=smoothstep(.02,.35,q.y)*smoothstep(1.02,.55,q.y),ca=pow(max(w(q*vec2(7.,6.)),0.),2.);
      vec3 c=deep+tint*power*side*(.20*band+.06)+tint*(power*side*.14+.03*day)*ca+vec3(.8,.9,.9)*milk*.12;
      if(front>.5){float s=smoothstep(.985,1.,q.y);gl_FragColor=vec4(mix(c*1.1,vec3(.7,.95,1.)*(.35+.65*day+power*.3),s*.5),.10+.10*milk+.35*s);}else gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  });
  const back = new T.Mesh(new T.PlaneGeometry(w - 0.06, water - y0), shader(false));
  back.position.set(0, (water + y0) / 2, -d / 2 + 0.06);
  inside.add(back);
  const front = new T.Mesh(new T.PlaneGeometry(w - 0.06, water - y0), shader(true));
  front.position.set(0, (water + y0) / 2, d / 2 - 0.02);
  front.renderOrder = 8;
  inside.add(front);
  const sand = mesh(box(w - 0.1, 0.5, d - 0.1, 0.12), paint("#e2c38a", { roughness: 0.9 }), 0, y0 + 0.22, 0, inside);
  sand.receiveShadow = true;
  for (let i = 0; i < 13; i++) {
    const s = mesh(new T.SphereGeometry(0.12 + rnd(i) * 0.16, 16, 12), paint(["#8d99a2", "#b7a48c", "#6f7d86"][i % 3], { roughness: 0.6 }), (rnd(i + 20) - 0.5) * (w - 0.7), y0 + 0.5, (rnd(i + 40) - 0.3) * (d - 0.8), inside);
    s.scale.y = 0.6;
  }
  const G = glass({ body: 0.02, shade: "#cfeef2" }).userData.lite, rim = paint("#dff3f5", { roughness: 0.2, clearcoat: 0.8, transparent: true, opacity: 0.55 });
  G.userData.full = null;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(box(0.09, top - 0.34, 0.09, 0.03), rim, x * w / 2, (top + 0.34) / 2, z * d / 2, group).castShadow = false;
  for (const z of [-1, 1]) mesh(box(w + 0.1, 0.1, 0.1, 0.03), rim, 0, top, z * d / 2, group).castShadow = false;
  for (const x of [-1, 1]) mesh(box(0.1, 0.1, d + 0.1, 0.03), rim, x * w / 2, top, 0, group).castShadow = false;
  for (const x of [-1, 1]) {
    const m = mesh(new T.PlaneGeometry(d, top - 0.4), G, x * w / 2, (top + 0.4) / 2, 0, group);
    m.rotation.y = x * Math.PI / 2;
    m.castShadow = m.receiveShadow = false;
  }
  const leaf = new T.BufferGeometry();
  {
    const v = [], n = 4;
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n, W = (t) => 0.075 * Math.sin(Math.PI * clamp(t * 0.9 + 0.08, 0, 1)), y = (t) => 0.1 * t - 0.22 * t * t, p = (t, s) => [s * W(t), y(t), t * 0.5];
      v.push(...p(a, -1), ...p(b, -1), ...p(b, 1), ...p(a, -1), ...p(b, 1), ...p(a, 1));
    }
    leaf.setAttribute("position", new T.Float32BufferAttribute(v, 3));
    leaf.computeVertexNormals();
  }
  const green = paint("#ffffff", { roughness: 0.5, clearcoat: 0.2, side: T.DoubleSide, emissive: "#2f9a2a", emissiveIntensity: 0 }), stemM = paint("#4f8a2c", { roughness: 0.6, emissive: "#2f7a1a", emissiveIntensity: 0 }), stems = Array.from({ length: 11 }, (_, i) => {
    const g = new T.Group(), a = i * 2.4, r = 0.18 + Math.sqrt(i / 11) * 1.25, h = 1.75 + rnd(i + 7) * 1.05 - r * 0.25;
    g.position.set(Math.cos(a) * r, y0 + 0.4, Math.sin(a) * r * 0.55);
    inside.add(g);
    mesh(new T.CylinderGeometry(0.03, 0.045, h, 7), stemM, 0, h / 2, 0, g).castShadow = false;
    const L = Math.round(h / 0.15), I = new T.InstancedMesh(leaf, green, L * 5);
    I.frustumCulled = false;
    for (let k = 0, n = 0; k < L; k++) for (let j = 0; j < 5; j++) {
      const u = k / L, s = (1.15 - 0.5 * u) * (0.85 + rnd(n + i * 50) * 0.3);
      I.setMatrixAt(n, M4.compose(P.set(0, 0.12 + u * h, 0), Q.setFromEuler(E.set(-0.35 - 0.5 * u, j / 5 * 6.283 + k * 0.63, 0, "YXZ")), S3.setScalar(s)));
      I.setColorAt(n++, c1.setHSL(0.27 + rnd(n + i) * 0.05, 0.62, 0.27 + 0.16 * u + rnd(n * 3) * 0.06));
    }
    I.castShadow = true;
    g.add(I);
    return { g, h, a };
  });
  const clear = glass({ body: 0.05, shade: "#dff6fa" }).userData.lite;
  clear.userData.full = null;
  const J = JAR, C = CONE, cone = mesh(new T.LatheGeometry([[C.r0, C.y0], [C.r0 - 0.04, C.y0 + 0.06], [C.r1, C.y1], [C.r1 - 0.06, C.y1 + 0.55]].map((p) => new T.Vector2(...p)), 60), clear, 0, 0, 0, inside), ring = mesh(new T.TorusGeometry(C.r0, 0.035, 8, 60).rotateX(Math.PI / 2), rim, 0, C.y0, 0, inside);
  cone.castShadow = ring.castShadow = false;
  const jar = mesh(new T.LatheGeometry([[J.r, J.y0], [J.r, J.y1 - 0.22], [J.r - 0.12, J.y1 - 0.05], [0.2, J.y1], [0.17, J.y1 + 0.22]].map((p) => new T.Vector2(...p)), 50), clear, 0, 0, 0, group);
  jar.castShadow = false;
  jar.renderOrder = 9;
  const lip = mesh(new T.TorusGeometry(J.r, 0.035, 8, 50).rotateX(Math.PI / 2), rim, 0, J.y0, 0, group);
  lip.castShadow = false;
  const cap = new T.Group();
  cap.position.y = J.y1 + 0.22;
  group.add(cap);
  mesh(new T.CylinderGeometry(0.2, 0.22, 0.2, 26), paint("#d8232f", { roughness: 0.3, clearcoat: 0.8 }), 0, 0.1, 0, cap);
  const stand = mesh(box(0.12, 4.4, 0.12, 0.03), paint("#9aa4aa", { metalness: 1, roughness: 0.35 }), 1.35, top - 0.4, -0.9, group);
  stand.scale.y = 0.5;
  const arm = mesh(box(1.4, 0.1, 0.1, 0.03), paint("#9aa4aa", { metalness: 1, roughness: 0.35 }), 0.72, 6.62, -0.62, group);
  arm.castShadow = false;
  const waterM = new T.MeshBasicMaterial({ color: "#3fa9bd", transparent: true, opacity: 0.5, depthWrite: false }), column = new T.Mesh(new T.CylinderGeometry(J.r - 0.05, J.r - 0.05, 1, 40), waterM), face = new T.Mesh(new T.CylinderGeometry(J.r - 0.05, J.r - 0.05, 0.03, 40), new T.MeshBasicMaterial({ color: "#b9f2ff", transparent: true, opacity: 0.8, depthWrite: false }));
  column.renderOrder = 6;
  face.renderOrder = 7;
  column.userData.fit = face.userData.fit = false;
  group.add(column, face);
  const glow = new T.Mesh(new T.CylinderGeometry(J.r - 0.06, J.r - 0.06, 1, 40), new T.MeshBasicMaterial({ color: "#fff7d0", transparent: true, opacity: 0, depthWrite: false }));
  glow.renderOrder = 6;
  group.add(glow);
  for (let i = 1; i < 6; i++) {
    const m = mesh(box(0.32, 0.025, 0.02, 8e-3), new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85 }), -0.2, J.y1 - 0.3 - i * 0.38, J.r - 0.02, group);
    m.castShadow = false;
  }
  const N = 190, ball = new T.InstancedMesh(new T.SphereGeometry(1, 16, 12), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tint: U.tint, power: U.power, day: U.day }, vertexShader: "varying vec3 n,v;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}", fragmentShader: "varying vec3 n,v;uniform vec3 tint;uniform float power,day;void main(){float f=1.-max(dot(normalize(n),v),0.);vec3 N=normalize(n);float s=smoothstep(.86,.95,dot(N,normalize(vec3(-.5,.6,.6)))),s2=smoothstep(.9,.97,dot(N,normalize(vec3(.45,-.55,.6))))*.5;vec3 c=mix(vec3(.75,.97,1.),tint,.25)*(.55+.45*day+.5*power);gl_FragColor=vec4(c*(.75+.5*f)+vec3(s+s2),clamp(.13+pow(f,2.)*.8+s+s2,0.,1.));\n#include <colorspace_fragment>\n}" }), N);
  ball.frustumCulled = false;
  ball.renderOrder = 7;
  ball.userData.fit = false;
  ball.castShadow = false;
  group.add(ball);
  const pool = Array.from({ length: N }, () => ({ l: 0 }));
  for (let i = 0; i < N; i++) ball.setMatrixAt(i, M4.makeScale(0, 0, 0));
  const soda = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: "#ffffff", size: 0.07, transparent: true, opacity: 0, depthWrite: false }));
  {
    const a = new Float32Array(240 * 3);
    for (let i = 0; i < 240; i++) {
      a[i * 3] = (rnd(i) - 0.5) * (w - 0.4);
      a[i * 3 + 1] = y0 + 0.6 + rnd(i + 300) * (water - y0 - 0.8);
      a[i * 3 + 2] = (rnd(i + 600) - 0.5) * (d - 0.5);
    }
    soda.geometry.setAttribute("position", new T.BufferAttribute(a, 3));
    soda.renderOrder = 6;
    inside.add(soda);
  }
  const spawn = (big) => {
    const q = pool.find((q2) => q2.l <= 0);
    if (!q) return;
    const s = stems[Math.floor(Math.random() * stems.length)], u = big ? 1 : 0.25 + Math.random() * 0.7;
    Object.assign(q, { l: 1, big, r: big ? 0.15 + Math.random() * 0.03 : 0.028 + Math.random() * 0.03, x: s.g.position.x + (big ? 0 : (Math.random() - 0.5) * 0.5), y: s.g.position.y + s.h * u + 0.05, z: s.g.position.z + (big ? 0.05 : (Math.random() - 0.5) * 0.4), w: Math.random() * 6, grow: 0, v: big ? 1.75 : 0.8 + Math.random() * 0.5 });
  };
  let owed = 0.5, small = 0;
  const A = {
    group,
    gas: 0,
    TOP: J.y1 + 0.22,
    cap,
    open: 0,
    onPlop: null,
    inn: 0,
    clear() {
      for (const q of pool) q.l = 0;
      owed = 0.5;
    },
    spawn,
    tick(dt, t, o) {
      U.time.value = t;
      U.power.value += (o.light - U.power.value) * damp(5, dt);
      U.tint.value.lerp(c1.set(TINT[o.colour]), damp(6, dt));
      U.day.value = 1 - o.dim * 0.8;
      U.milk.value += ((o.soda ? 1 : 0) - U.milk.value) * damp(o.soda ? 0.7 : 6, dt);
      soda.material.opacity = 0.5 * U.milk.value;
      soda.position.y = 0.12 * Math.sin(t * 0.5);
      const k = clamp(o.rate / 80, 0, 1);
      green.emissiveIntensity = 0.06 + 0.5 * k;
      stemM.emissiveIntensity = 0.1 + 0.3 * k;
      stems.forEach((s, i) => {
        s.g.rotation.z = 0.05 * Math.sin(t * 0.8 + s.a) + 0.02 * Math.sin(t * 1.9 + i);
        s.g.rotation.x = 0.03 * Math.cos(t * 0.7 + s.a);
      });
      if (o.rate > 0) {
        owed += dt * o.rate / 60;
        if (owed >= 1) {
          owed -= 1;
          spawn(true);
        }
        small += dt * o.rate / 60 * 5;
        if (small >= 1) {
          small -= 1;
          spawn(false);
        }
      }
      const level = mix(J.y1 - 0.12, J.y0 + 0.25, A.gas), y = Math.max(water + 0, level);
      pool.forEach((q, i) => {
        if (q.l <= 0) {
          ball.setMatrixAt(i, M4.makeScale(0, 0, 0));
          return;
        }
        q.grow = Math.min(1, q.grow + dt * (q.big ? 2.2 : 3));
        if (q.grow > 0.75) q.y += q.v * dt * (q.big ? 1 : 1);
        const wob = Math.sin(t * 6 + q.w) * (q.big ? 0.05 : 0.03), lim = q.y < C.y0 ? 9 : q.y < C.y1 ? mix(C.r0 - 0.15, 0.2, (q.y - C.y0) / (C.y1 - C.y0)) : q.y < C.y1 + 0.55 ? 0.16 : 0.42, h2 = Math.hypot(q.x, q.z) || 1e-3;
        if (h2 > lim) {
          q.x *= lim / h2;
          q.z *= lim / h2;
        }
        if (q.y > level - 0.08) {
          q.l = 0;
          if (q.big) {
            A.onPlop?.();
          }
          return;
        }
        ball.setMatrixAt(i, M4.compose(P.set(q.x + wob, q.y, q.z), Q.identity(), S3.set(q.r * q.grow * (1 + 0.06 * Math.sin(t * 9 + q.w)), q.r * q.grow * (q.big ? 0.9 : 1), q.r * q.grow)));
      });
      ball.instanceMatrix.needsUpdate = true;
      const h = Math.max(0.01, level - J.y0);
      column.scale.y = h;
      column.position.y = J.y0 + h / 2;
      face.position.y = level;
      const gh = J.y1 - 0.1 - level;
      glow.visible = gh > 0.05;
      glow.scale.y = Math.max(0.01, gh);
      glow.position.y = level + gh / 2;
      waterM.color.set("#3fa9bd").multiplyScalar(mix(0.55, 1, U.day.value));
      cap.position.x += ((A.open ? 0.5 : 0) - cap.position.x) * damp(8, dt);
      cap.rotation.z = -cap.position.x * 1.2;
      A.glow = glow;
      void y;
    }
  };
  return A;
}
function makeLampRail(len) {
  const g = new T.Group(), wood = paint("#a86f3d", { roughness: 0.5, clearcoat: 0.25 }), metal = paint("#cfd5d9", { metalness: 1, roughness: 0.28 }), dark = paint("#2c353c", { roughness: 0.4, clearcoat: 0.6 }), rail = mesh(box(len + 1.5, 0.2, 0.9, 0.06), wood, len / 2, 0.1, 0, g);
  void rail;
  mesh(box(len + 1.3, 0.08, 0.16, 0.03), metal, len / 2, 0.22, 0, g);
  for (let i = 0; i <= 12; i++) mesh(box(0.035, 0.02, i % 2 ? 0.16 : 0.3, 8e-3), paint("#fff6e0", { roughness: 0.6 }), i / 12 * len, 0.205, 0.28, g).castShadow = false;
  const car = new T.Group();
  g.add(car);
  mesh(box(0.95, 0.24, 0.8, 0.07), dark, 0, 0.34, 0, car);
  mesh(new T.CylinderGeometry(0.075, 0.075, 2.4, 20), metal, 0, 1.6, 0, car);
  const head = new T.Group();
  head.position.set(0, 2.85, 0);
  car.add(head);
  mesh(turned([[0, -0.62], [0.3, -0.6, 0.1], [0.42, -0.35, 0.2], [0.72, 0.42, 0.06], [0.68, 0.44], [0.4, -0.3], [0, -0.4]], 50).rotateZ(-Math.PI / 2), paint("#ffb01f", { roughness: 0.3, clearcoat: 0.9, side: T.DoubleSide }), 0, 0, 0, head);
  const bulbM = new T.MeshBasicMaterial({ color: "#8d8a80", toneMapped: false }), bulb = mesh(new T.SphereGeometry(0.3, 26, 20), bulbM, 0.12, 0, 0, head);
  bulb.castShadow = false;
  const lens = mesh(new T.CircleGeometry(0.66, 44).rotateY(Math.PI / 2), new T.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, toneMapped: false }), 0.43, 0, 0, head);
  lens.castShadow = false;
  const btn = mesh(new T.CylinderGeometry(0.15, 0.15, 0.12, 26), paint("#d8232f", { roughness: 0.3, clearcoat: 0.8, emissive: "#ff2a1a", emissiveIntensity: 0 }), 0, 0.5, 0.3, car);
  btn.rotation.x = 0.5;
  const cm = tag({ size: 0.72, round: true, w: 300, h: 128, px: 84 });
  cm.position.set(0, 4, 0);
  car.add(cm);
  g.userData = { car, head, len, face: V(), cm, btn, on(k, col) {
    bulbM.color.set("#6d6a62").lerp(c1.set(col), k);
    lens.material.color.set(col);
    lens.material.opacity = 0.85 * k;
  } };
  return g;
}
function makeSheet(colour) {
  const g = new T.Group(), f = paint("#2c353c", { roughness: 0.4, clearcoat: 0.5 }), col = TINT[colour];
  mesh(turned([[0, 0], [0.42, 0, 0.04], [0.42, 0.1, 0.04], [0, 0.1]], 40), f, 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.05, 0.05, 0.4, 14), f, 0, 0.25, 0, g);
  const d = new T.Group();
  d.position.y = 1.1;
  g.add(d);
  mesh(new T.TorusGeometry(0.66, 0.07, 14, 50), f, 0, 0, 0, d);
  const m = mesh(new T.CircleGeometry(0.65, 50), new T.MeshPhysicalMaterial({ color: col, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.78, side: T.DoubleSide, emissive: col, emissiveIntensity: 0.22 }), 0, 0, 0, d);
  m.castShadow = false;
  g.userData = { mouth: 1.8, hit: [0.75, 1.9], disc: d };
  return g;
}
var makeSoda = () => makeBeaker({ label: "NaHCO₃", sub: "baking soda", color: "#1c7fe6", fill: "#ffffff", dense: 1 });
function createLeafFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.85;
  s.add(stage.makeSky([0.1, 0.26, 0.2], 5));
  const sun = new T.DirectionalLight("#fff3dc", 2.2);
  sun.position.set(-4, 7, 9);
  s.add(sun);
  const cell = new T.Group();
  s.add(cell);
  const wall = new T.Shape(), hole = new T.Path(), RR = (p, w, h, r) => {
    p.moveTo(-w + r, -h);
    p.lineTo(w - r, -h);
    p.quadraticCurveTo(w, -h, w, -h + r);
    p.lineTo(w, h - r);
    p.quadraticCurveTo(w, h, w - r, h);
    p.lineTo(-w + r, h);
    p.quadraticCurveTo(-w, h, -w, h - r);
    p.lineTo(-w, -h + r);
    p.quadraticCurveTo(-w, -h, -w + r, -h);
  };
  RR(wall, 5.3, 3.45, 1.2);
  RR(hole, 4.95, 3.1, 1);
  wall.holes.push(hole);
  mesh(new T.ExtrudeGeometry(wall, { depth: 0.8, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 18 }), paint("#69b83a", { roughness: 0.4, clearcoat: 0.5 }), 0, 0, -0.4, cell);
  const floor = new T.Shape();
  RR(floor, 5.1, 3.25, 1.1);
  mesh(new T.ShapeGeometry(floor, 18), paint("#123524", { roughness: 0.8 }), 0, 0, -0.45, cell);
  const grain = paint("#3fa63a", { roughness: 0.4, clearcoat: 0.5, emissive: "#1f6a1a", emissiveIntensity: 0.3 }), grains = Array.from({ length: 13 }, (_, i) => {
    const g = mesh(new T.SphereGeometry(0.5, 26, 18), grain, 0, 0, 0, cell), a = i / 13 * 6.283;
    g.scale.set(1.15, 0.72, 0.45);
    g.userData = { x: Math.cos(a) * 4.15, y: Math.sin(a) * 2.45, a };
    return g;
  }), shop = new T.Group();
  cell.add(shop);
  const shell = mesh(new T.SphereGeometry(2.5, 50, 34), paint("#58c44a", { roughness: 0.35, clearcoat: 0.6, transparent: true, opacity: 0.34, depthWrite: false, emissive: "#2f9a2a", emissiveIntensity: 0.35 }), 0, 0, -1, shop);
  shell.scale.set(1.12, 0.82, 0.4);
  shell.renderOrder = 4;
  for (const [x, y] of [[-1.55, -0.2], [-1.2, 0.75], [1.45, -0.45], [1.3, 0.7], [0.1, -1.35]]) for (let i = 0; i < 4; i++) mesh(turned([[0, -0.05], [0.36, -0.05, 0.04], [0.36, 0.05, 0.04], [0, 0.05]], 26), paint("#2f8f35", { roughness: 0.4, clearcoat: 0.4 }), x, y - 0.2 + i * 0.13, -0.35, shop);
  const rays = Array.from({ length: 6 }, (_, i) => {
    const p = Array.from({ length: 40 }, (_2, k) => V(Math.sin(k * 0.62) * 0.13, k * 0.058, 0)), m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 80, 0.045, 7), new T.MeshBasicMaterial({ color: "#ffd84a", transparent: true, toneMapped: false }));
    m.rotation.z = 0.5;
    s.add(m);
    return m;
  });
  const kind = { C: ["#3b4248", 0.3], O: ["#e8313a", 0.28], H: ["#f4f6f7", 0.19] }, atoms = [], push = (el, A, n) => atoms.push({ el, A, n, B: null, C: null });
  for (let i = 0; i < 6; i++) {
    const x = 3.55 + i % 2 * 1.35, y = 1.5 - Math.floor(i / 2) * 1.35;
    push("C", [x, y], i);
    push("O", [x - 0.42, y + 0.06], i);
    push("O", [x + 0.42, y - 0.06], i);
  }
  for (let i = 0; i < 6; i++) {
    const x = -3.45 - i % 2 * 1.25, y = 1.5 - Math.floor(i / 2) * 1.35;
    push("O", [x, y], i);
    push("H", [x - 0.27, y - 0.2], i);
    push("H", [x + 0.27, y - 0.2], i);
  }
  const of = (e) => atoms.filter((a) => a.el === e), C = of("C"), O = of("O"), H = of("H"), R = 0.78, hex = (i) => [Math.cos(i / 6 * 6.283 + 0.52) * R, Math.sin(i / 6 * 6.283 + 0.52) * R], out = (i, r, d = 0) => [Math.cos(i / 6 * 6.283 + 0.52 + d) * r, Math.sin(i / 6 * 6.283 + 0.52 + d) * r];
  O[0].C = hex(0);
  for (let i = 1; i < 6; i++) C[i].C = hex(i);
  C[0].C = out(1, 1.4);
  O[1].C = out(1, 1.92, -0.12);
  H[0].C = out(1, 2.3, -0.02);
  H[1].C = out(1, 1.6, 0.24);
  H[2].C = out(1, 1.5, -0.27);
  H[3].C = out(1, 0.62, 0.55);
  for (let i = 2; i < 6; i++) {
    O[i].C = out(i, 1.32);
    H[2 + i].C = out(i, 1.68, 0.13);
    H[6 + i].C = out(i, 0.86, 0.42);
  }
  O.slice(6).forEach((a, i) => {
    const m = Math.floor(i / 2), x = -2.6 + m * 1.04, y = 0;
    a.C = [x + (i % 2 ? 0.22 : -0.22), y, m];
  });
  atoms.forEach((a, i) => {
    const w = i * 2.4, r = 0.35 + 1.55 * Math.sqrt(i / atoms.length);
    a.B = [Math.cos(w) * r * 1.15, Math.sin(w) * r * 0.8];
  });
  const sets = Object.fromEntries(Object.keys(kind).map((e) => {
    const L = of(e), m = new T.InstancedMesh(new T.SphereGeometry(kind[e][1], 24, 18), paint(kind[e][0], { roughness: 0.25, clearcoat: 0.8 }), L.length);
    m.frustumCulled = false;
    s.add(m);
    return [e, { L, m }];
  }));
  const tags = [["CO₂", 4.2, 2.5], ["H₂O", -4.1, 2.5], ["O₂", 0, 3], ["Sugar", 0, -2.55], ["Light", -1.2, 3.1]].map(([x, X, Y]) => {
    const q = tag({ size: 0.8, round: true, w: 300, h: 128, px: 80 }).set(x);
    q.position.set(X, Y, 1.6);
    s.add(q);
    return q;
  });
  let mt = 0;
  const f = (a, d) => ease(clamp((mt - a) / d, 0, 1));
  let where = [];
  return {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    end: film2.end,
    camera: cam,
    tip: "Press a ball to see its name.",
    things: () => [],
    pick(x, y, px) {
      let best = null, d0 = 46;
      for (const q of where) {
        const [X, Y] = px(P.set(q[1], q[2], 0.5)), d = Math.hypot(X - x, Y - y);
        if (d < d0) {
          d0 = d;
          best = { name: { C: "Carbon", O: "Oxygen", H: "Hydrogen", G: "Green grain" }[q[0]], x: X, y: Y };
        }
      }
      return best;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt * 0.9;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const tall = cam.aspect < 0.85, D = 4.1 / Math.tan(Math.PI / 12) * Math.max(tall ? 1 : 1.2, (tall ? 1.38 : 1.5) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0.3, D);
      cam.lookAt(0, 0.1, 0);
      const [A1, A2, A3, A4, A5] = film2.at, big = f(A1 - 0.1, 1), k1 = mt >= A5;
      where = [];
      grains.forEach((g, i) => {
        const u = g.userData;
        g.position.set(u.x + 0.12 * Math.sin(t * 0.6 + i), u.y + 0.12 * Math.cos(t * 0.5 + i * 2), 0);
        g.rotation.z = u.a + 1.57 + 0.1 * Math.sin(t * 0.4 + i);
        g.visible = true;
        g.scale.setScalar(1).multiply(S3.set(1.15, 0.72, 0.45)).multiplyScalar(k1 ? 1 : 1 - 0.35 * big);
        where.push(["G", g.position.x, g.position.y]);
      });
      const sz = Math.max(1e-3, big);
      shop.scale.setScalar(sz);
      shop.visible = sz > 0.01;
      const cook = f(A2, 1.6), done = f(A3, 1.8), leave = f(A4, 3.2);
      shell.material.emissiveIntensity = 0.3 + 0.5 * cook * (1 - done) * (0.6 + 0.4 * Math.sin(t * 7));
      const show = mt >= A1 - 0.05 && !k1;
      for (const e in sets) {
        const { L, m } = sets[e];
        m.visible = show;
        if (!show) continue;
        L.forEach((a, i) => {
          const inn = f(A1 + 0.3 + a.n * 0.22, 0.9), x0 = a.A[0] + Math.sign(a.A[0]) * 5 * (1 - inn), y0 = a.A[1] + 0.06 * Math.sin(t * 1.4 + a.n * 1.7);
          let x = mix(x0, a.B[0] + 0.12 * Math.sin(t * 3 + i), cook), y = mix(y0, a.B[1] + 0.12 * Math.cos(t * 2.6 + i * 2), cook);
          const isO2 = a.C[2] !== void 0, cx = isO2 ? a.C[0] : a.C[0], cy = isO2 ? 1.75 : a.C[1] - 0.25;
          x = mix(x, cx, done);
          y = mix(y, cy, done);
          if (isO2) {
            y += leave * (1.9 + 0.1 * (a.C[2] % 2)) + (done > 0.98 ? 0.08 * Math.sin(t * 2 + a.C[2]) : 0);
            x += leave * (a.C[2] - 2.5) * 0.25;
          } else if (done > 0.9) {
            const r = 0.12 * Math.sin(t * 0.8), X = x, Y = y + 0.25;
            x = X * Math.cos(r) - Y * Math.sin(r);
            y = X * Math.sin(r) + Y * Math.cos(r) - 0.25;
          }
          where.push([e, x, y]);
          m.setMatrixAt(i, M4.compose(P.set(x, y, 0.45 + (e === "H" ? 0.08 : 0)), Q.identity(), S3.setScalar(1)));
        });
        m.instanceMatrix.needsUpdate = true;
      }
      const lit = mt >= A1 && mt < A4;
      rays.forEach((r, i) => {
        r.visible = lit || k1;
        const u = (t * 0.55 + i / 6) % 1;
        if (k1) {
          const c = ["#ff3b30", "#3a78ff", "#35d04a"][i % 3], g = i % 3 === 2, col = Math.floor(i / 3);
          r.material.color.set(c);
          const x = -1.9 + i * 0.76, hit = 0.55, y0 = 1.25 - 0.1 * (i - 2.5) ** 2 * 0.4;
          if (g && u > hit) {
            const v = (u - hit) / (1 - hit);
            r.rotation.z = -0.7;
            r.position.set(x + 0.1 + v * 1.9, y0 + v * 2.2, 1.4);
            r.scale.y = clamp(v * 3, 0.05, 1);
            r.material.opacity = 1 - v ** 3;
          } else {
            const v = Math.min(1, u / hit), in_ = clamp((v - 0.7) / 0.3, 0, 1);
            r.rotation.z = 0.5;
            r.position.set(x - 1.3 * (1 - Math.min(1, v / 0.7)), y0 + 2.3 * (1 - Math.min(1, v / 0.7)), 1.4);
            r.scale.y = Math.max(0.02, 1 - in_);
            r.material.opacity = Math.min(1, v * 5);
          }
          void col;
        } else {
          r.scale.y = 1;
          r.material.color.set("#ffd84a");
          r.rotation.z = 0.42;
          r.position.set(-2.6 + i * 0.75 + u * 0.9, 4.3 - u * 3.2, 0.9);
          r.material.opacity = Math.sin(u * Math.PI) * (1 - done);
        }
        if (r.material.opacity < 0.03) r.visible = false;
      });
      const [co, wa, o2, su, li] = tags;
      co.visible = wa.visible = mt >= A1 + 0.8 && mt < A2 + 0.4;
      li.visible = mt >= A1 + 0.8 && mt < A3;
      su.visible = mt >= A3 + 1.6 && !k1;
      o2.visible = mt >= A4 + 0.2 && !k1;
      o2.position.y = 3.72;
      o2.position.x = tall ? 0 : 4.5;
      if (tall) o2.position.y = 5;
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/pond-lab.js
import { sound } from "../core/sound.js";
var { FAR, NEAR, rate, short } = /* @__PURE__ */ (() => {
  const FAR2 = 80, NEAR2 = 30, BREATH = 6;
  const USE = { white: 1, red: 0.8, blue: 0.5, green: 0.24 };
  const light = (cm, colour = "white") => 180 * (NEAR2 / cm) ** 2 * USE[colour];
  const supply = (soda) => soda ? 270 : 132;
  function rate2({ on = true, cm = FAR2, colour = "white", soda = false }) {
    if (!on) return 0;
    const L = light(cm, colour), C = supply(soda), k = 0.9, s = L + C, gross = (s - Math.sqrt(s * s - 4 * k * L * C)) / (2 * k);
    return Math.max(0, gross - BREATH);
  }
  const short2 = (o) => !o.on ? "dark" : light(o.cm, o.colour) < supply(o.soda) * 0.8 ? "light" : "gas";
  return { FAR: FAR2, NEAR: NEAR2, rate: rate2, short: short2 };
})();
var film = { create: createLeafFilm, at: [6, 13.5, 20, 27, 34], end: 42, captions: [[0, "A leaf is built from tiny cells. The green grains inside are little sugar factories."], [6, "Three things go in: light, water and carbon dioxide."], [13.5, "The power of the light takes them apart, piece by piece."], [20, "The plant builds sugar from the pieces. That is its food."], [27, "Some oxygen is left over. It leaves the plant, and we breathe it in."], [34, "Red and blue light are used up. Much of the green light bounces off, so leaves look green."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>With the energy of light, green plants build sugar from water and carbon dioxide, and oxygen is left over. This is photosynthesis.</p></div>
<div><h3>How the round works</h3><p>A water plant stands under a glass funnel. Its oxygen bubbles rise into a jar full of water. The class switches on the lamp, waits, and counts the bubbles for ten seconds. Then it changes one thing at a time: the lamp comes closer, coloured glass goes in front of it, baking soda goes into the water. At the end the jar is full of gas, and a glowing stick shows what it is.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Lights out.</b> Choose “Free lab” at the end and switch the lamp off. What happens to the bubbles?</li><li><b>What is scarce?</b> In the free lab, move the lamp close and then add soda. When does each of them help, and when not?</li><li><b>The record.</b> Which mix gives the most bubbles?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>The lamp was the same. Why did the distance change so much?</li><li>Why do we change only one thing each time?</li><li>Where does the wood of a big tree come from, if not from the soil?</li><li>What would the air be like without plants?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Use fresh pondweed, a bright LED lamp and half a spoon of baking soda in the water. Let the plant rest for a few minutes after every change before you count. Keep the lamp and its cable away from the water. The test with the glowing stick is for the teacher only: eye protection, hair tied back, and nothing that burns nearby. Practical Biology has <a href="https://practicalbiology.org/energy/photosynthesis/investigating-factors-affecting-the-rate-of-photosynthesis">full instructions</a>.</p></div>
<div><h3>Where it fits</h3><p>Grade 5: plants get what they need to grow mainly from air and water (NGSS <a href="https://www2.cde.ca.gov/cacs/science?c1=5&c3=3">5-LS1-1</a>). Grades 6 to 8: photosynthesis (<a href="https://www2.cde.ca.gov/cacs/id/web/29080">MS-LS1-6</a>). Counting the bubbles of pondweed is a standard school experiment, for example at <a href="https://eduqas.co.uk/media/0lnpwtm2/factors-affecting-photosynthesis.pdf">Eduqas</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>The number of bubbles is calculated from the light that arrives, which falls with the square of the distance, from its colour, and from the carbon dioxide in the water. The scarcest thing sets the limit. Red works best, then blue, then green, as it was <a href="https://csef.usc.edu/History/2006/Projects/J1610.pdf">measured with pondweed</a>. In a real lesson the colours can come out differently, because every filter lets through another amount of light. Simplified: the plant answers at once, not after minutes, and the jar fills in seconds instead of hours. Real bubbles are not pure oxygen. The explanation shows the sum of many small steps: six water and six carbon dioxide become one sugar and six oxygen, and no atom is lost.</p></div>`;
var WINDOW = 10;
var WAIT = 3.6;
var NAME = { white: "White light", red: "Red light", green: "Green light", blue: "Blue light" };
var SHEETS = ["red", "green", "blue"];
var LEARNED = ["Plants need light, water and carbon dioxide to make sugar. Oxygen is left over.", "More light means more oxygen, until something else is scarce.", "Red and blue light work well, green light works badly."];
var ASK = [
  { q: "What gas is in the bubbles?", right: "Oxygen", wrong: ["Carbon dioxide", "Steam"], why: "A glowing stick bursts into flame in it. Only oxygen does that so well. It is the gas we need to breathe." },
  { q: "Why did green light give so few bubbles?", right: "Leaves throw much of the green light back", wrong: ["Green light is too cold", "Green light cannot go through water"], why: "The light that comes back to our eyes is the light the plant did not use. That is why leaves look green." },
  { q: "Why did baking soda help?", right: "It gives the plant more carbon dioxide", wrong: ["It makes the water warmer", "It makes the lamp brighter"], why: "The lamp was already strong, and carbon dioxide had become scarce. With more of it the plant could work faster." }
];
var pond_lab_default = {
  id: "pond",
  title: "Bubble plant",
  blurb: "Give a water plant light, and it blows bubbles of oxygen.",
  topic: "Photosynthesis",
  subject: "Biology",
  thumb: "assets/pond.jpg",
  mood: true,
  lamp: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "off", on: false, k: 0, colour: "white", soda: false, t: 0, count: 0, bet: null, bet2: null, got: {}, joy: 0, dim: 0, over: false, slide: null, fast: 0, free: false, burn: 0, sec: -1, told: 0 };
    let runs = store.get("pond", []), cleared = null, res = null, count = 0;
    if (!Array.isArray(runs)) runs = [];
    const pond = makePond(), rail = makeLampRail(6), party = createParty(group), beam = makeBeam(group, stage, 5), beam2 = makeBeam(group, stage, 5), fire = createFlame(group, stage), spark = embers(group, stage, 70), stick = makeSplint(1, 0), glowM = new T2.MeshBasicMaterial({ color: "#ff7a2a", toneMapped: false }), tipG = new T2.Mesh(new T2.BoxGeometry(0.2, 0.16, 0.09), glowM), tip2 = tipG.clone(), worn = Object.fromEntries(SHEETS.map((c) => {
      const m = makeSheet(c), d = m.userData.disc;
      d.removeFromParent();
      d.position.set(0.62, 2.85, 0);
      d.rotation.y = Math.PI / 2;
      d.visible = false;
      rail.userData.car.add(d);
      return [c, d];
    }));
    group.add(pond.group, rail, stick);
    stick.add(tip2);
    tip2.position.y = 0.04;
    stick.visible = false;
    fire.tint?.("#ff9422", "#ffe08a");
    let narrow = false, px = 1.6, far = 0, near = 1;
    const lampAt = V2(), look = V2(0, 4, 0), v1 = V2();
    const cm = () => mix2(FAR, NEAR, S.k), now = () => ({ on: S.on, cm: cm(), colour: S.colour, soda: S.soda }), speed = () => rate(now()) * (S.fast ? 1 : 1), counting = () => S.phase.endsWith("!"), put = { x: 0, z: 0, top: 3, r: 1.3, ring: 0.8, place: true, bottom: () => 3, label: "Lamp" }, pour = { x: 0, z: 0, top: TANK.top + 0.1, r: 1.5, ring: 0.7, bottom: () => TANK.water, label: "Water" }, mouth = { x: 0, z: 0, top: 7.6, r: 1.4, ring: 0.5, bottom: () => 8, label: "Jar" };
    const go = (p) => {
      S.phase = p;
      S.t = 0;
      S.sec = -1;
      S.count = 0;
      ui.note("");
      lay();
      refresh();
    }, test = (p) => {
      S.key = p;
      go(p + "?");
    };
    const hands = createHands({ stage, elephant, group, rules: {
      depth: 1.5,
      say: (s) => ui.note(s, 4),
      refuse: () => "",
      loud: () => S.phase === "flame",
      targets: (i) => i.sheet ? [put] : i.key === "soda" ? [pour] : i.key === "splint" ? [mouth] : [],
      can: (i) => i.key === "lamp" ? (S.phase === "move" || S.phase === "guess" || S.free) && !S.slide : i.key === "switch" ? S.phase === "off" || S.free : i.sheet ? (S.phase === "colour" || S.phase === "guess2" || S.free) && S.colour !== i.sheet : i.key === "soda" ? S.phase === "soda" || S.free && !S.soda : S.phase === "splint",
      flow(i, t, dt) {
        i.time += dt;
        if (i.time < 1.3) return false;
        S.soda = true;
        sound.pop(420);
        if (!S.free) test("soda");
        else {
          S.t = 0;
          lay();
          refresh();
        }
        return true;
      },
      onDrop(i) {
        if (i.sheet) {
          S.colour = i.sheet;
          i.pos.copy(i.home);
          sound.pop(520, 0.08, 1.3);
          if (S.free) {
            lay();
            refresh();
          } else test(i.sheet);
        } else if (i.key === "splint") light();
      },
      onTap(i) {
        if (i.key === "switch") {
          if (S.phase === "off") {
            S.on = true;
            sound.pop(900, 0.1, 1.4);
            test("far");
          } else {
            S.on = !S.on;
            sound.pop(S.on ? 900 : 400, 0.1, 1.2);
            refresh();
          }
        }
      },
      next(more) {
        const p = S.phase, n = (key, to) => ({ key, to });
        if (p === "off") return n("switch", put);
        if (p === "move" && !S.slide) return n("lamp", { x: near, z: 1, top: 1 });
        if (p === "colour") {
          const c = SHEETS.find((c2) => S.got[c2] === void 0);
          return c ? n(c, put) : null;
        }
        if (p === "soda") return n("soda", pour);
        if (p === "splint") return n("splint", mouth);
        if (more && p === "guess") return n("lamp", { x: near, z: 1, top: 1 });
        if (more && p === "guess2") return n("red", put);
        return null;
      }
    } }), items = hands.items;
    const plain = (m, r, h) => {
      const g = new T2.Group();
      g.userData = { mouth: m, hit: [r, h] };
      return g;
    };
    const lamp = hands.add("lamp", plain(3.6, 0.8, 3.9), { kind: "place", name: "Lamp", grip: 4.2 });
    lamp.onAuto = () => {
      S.slide = { from: S.k, to: S.k > 0.6 ? 0 : 1, t: 0 };
      refresh();
    };
    hands.add("switch", plain(3.6, 0.8, 3.9), { kind: "tap", name: "Switch on the lamp", grip: 4.2 });
    for (const c of SHEETS) {
      const it = hands.add(c, makeSheet(c), { kind: "place", name: NAME[c], grip: 1.9 });
      it.sheet = c;
    }
    hands.add("soda", makeSoda(), { kind: "pour", name: "Baking soda", stream: { r: 0.1, color: "#ffffff", dense: 0.95 } });
    const sp = makeSplint(1, 0.2);
    sp.add(tipG);
    tipG.position.y = 0.04;
    hands.add("splint", sp, { kind: "drop", name: "Glowing stick", grip: 2.5 });
    const bet = (k) => () => {
      S.bet = k;
      sound.pop(520, 0.08, 1.3);
      go("move");
    }, bet2 = (k) => () => {
      S.bet2 = k;
      sound.pop(520, 0.08, 1.3);
      go("colour");
    };
    function light() {
      S.burn = 5.2;
      pond.open = 1;
      stick.visible = true;
      go("flame");
      sound.crack(0.5);
      setTimeout(() => sound.pop(130, 0.3, 0.5), 60);
      [0, 4, 7, 12].forEach((n, i) => setTimeout(() => sound.note(523 * 2 ** (n / 12), 0.12, 1.1), 300 + i * 130));
    }
    function measured() {
      const key = S.key, v = S.count;
      S.got[key] = v;
      sound.note(988, 0.1, 0.5);
      if (key === "far") go("guess");
      else if (key === "near") {
        if (S.bet !== null) {
          count_("b", S.bet === 2);
        }
        go("guess2");
        if (S.bet !== null) ui.note(S.bet === 2 ? "You guessed it! Much more light, many more bubbles." : "Surprise! Much more light, many more bubbles.", 5);
      } else if (SHEETS.includes(key)) go(SHEETS.every((c) => S.got[c] !== void 0) ? "soda" : "colour");
      else if (key === "soda") {
        go("fill");
      }
      if (S.phase === "soda") {
        S.colour = "white";
        if (S.bet2 !== null) count_("b", S.bet2 === 1);
        lay();
      }
    }
    const hits = [0, 0], count_ = (_, ok) => {
      hits[1]++;
      if (ok) hits[0]++;
    };
    function begin(free) {
      Object.assign(S, { phase: "off", on: !!free, k: free ? 0.5 : 0, colour: "white", soda: false, t: 0, count: 0, bet: null, bet2: null, got: {}, slide: null, fast: 0, free: !!free, burn: 0 });
      hits[0] = hits[1] = 0;
      pond.gas = free ? 0.1 : 0;
      pond.clear();
      pond.open = 0;
      stick.visible = false;
      res = null;
      party.clear();
      go(free ? "free" : "off");
    }
    function finish() {
      const g = S.got;
      S.phase = "done";
      S.joy = 3;
      stick.visible = false;
      const say = (S.bet2 === null ? "" : S.bet2 === 1 ? "You guessed it: green light is the weakest! " : "Surprise: green light is the weakest! ") + "The stick bursts into flame, so the bubbles are oxygen.";
      res = { id: ++count, say, ...g };
      runs = [...runs, { ...g, r: hits[0], n: hits[1] }].slice(-30);
      cleared = null;
      store.set("pond", runs);
      party.burst(px, 6.5, 1.5, 150, ["#7fe3ff", "#ffffff", "#6fd04a", "#ffc93d"]);
      lay();
      refresh();
    }
    pond.onPlop = () => {
      if (counting()) {
        S.count++;
        refresh();
      }
      if (S.fast) sound.pop(500 + pond.gas * 700, 0.03, 1.5);
      else sound.pop(620 + Math.random() * 90, 0.07, 1.7);
      pond.gas = clamp2(pond.gas + (S.free ? 2e-3 : 16e-4), 0, 1);
    };
    const bar = (name, v, fill, main) => ({ name, v, text: String(v), fill, main }), lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["switch", "lamp", ...SHEETS, "soda", "splint"],
      extraKeys: [],
      keyName: (i) => ({ switch: S.on ? "Switch off the lamp" : "Switch on the lamp", lamp: S.k > 0.6 ? "Move the lamp away" : "Move the lamp closer", red: "Red glass in front of the lamp", green: "Green glass in front of the lamp", blue: "Blue glass in front of the lamp", soda: "Put baking soda into the water", splint: "Hold the glowing stick into the jar" })[i.key],
      layout(n) {
        narrow = n;
        const s = n ? 0.86 : 1;
        px = n ? 1.75 : 1.7;
        pond.group.position.set(px, n ? 1.2 : 0, n ? -1.2 : -0.9);
        pond.group.scale.setScalar(s);
        rail.scale.setScalar(s);
        const len = n ? 3.2 : 6;
        if (rail.userData.len !== len) {
          const old = rail.userData.car;
          void old;
        }
        rail.position.set(n ? -4.1 : -7.6, n ? 1.2 : 0, n ? -1.2 : -0.9);
        far = 0;
        near = n ? 2.5 : 5.3;
        S.len = near;
        elephant.group.scale.setScalar(n ? 0.42 : 0.7);
        elephant.place(...n ? [-3.1, 4.6, 0.3] : [7.35, -1.2, -0.35]);
        elephant.brush.visible = false;
        const L = (v) => [rail.position.x + v * s, rail.position.z + 0.3, rail.position.y];
        hands.layout({ lamp: L(0), switch: L(0), red: n ? [-0.9, 4.2] : [-5.6, 2.6], green: n ? [0.9, 4.2] : [-3.9, 2.6], blue: n ? [2.7, 4.2] : [-2.2, 2.6], soda: n ? [2.2, 3.8] : [5.4, 2], splint: n ? [2.4, 3.8] : [5.4, 2.2] });
        for (const c of SHEETS) items[c].model.scale.setScalar(n ? 0.72 : 0.9);
        const g = pond.group.position;
        pour.x = g.x + 1.75 * s;
        pour.z = g.z + 0.3;
        pour.top = g.y + (TANK.top + 0.1) * s;
        pour.bottom = () => g.y + TANK.water * s;
        mouth.x = g.x;
        mouth.z = g.z;
        mouth.top = g.y + 7.45 * s;
        stick.position.set(g.x, g.y + 7.1 * s, g.z);
        fire.group.position.set(g.x, g.y + 7.1 * s, g.z + 0.1);
        fire.group.scale.setScalar(0.62 * s);
        lay(true);
      },
      leave() {
        elephant.brush.visible = true;
        elephant.group.scale.setScalar(1);
        stage.dim = 0;
        stage.lampPower = 0;
        sound.hiss(0, 900);
        S.over = S.phase !== "off";
      },
      frame: (n) => ({ tall: n ? 11.4 : 9.3, wide: n ? 9 : 18.6, lift: n ? 5.4 : 4.5, z: n ? 0 : -0.5, ph: n ? 0.13 : 0.1 }),
      tick(dt, t) {
        const f = Math.min(dt, 0.05), P2 = S.phase;
        if (S.over) {
          S.over = false;
          begin();
        }
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        const s = rail.scale.x, held = hands.held === lamp;
        if (held && hands.can !== false) {
          const k = clamp2((lamp.to.x - rail.position.x) / s / S.len, 0, 1);
          S.k = k;
          S.was = true;
        } else if (S.was) {
          S.was = false;
          if (S.phase === "move" || S.phase === "guess") {
            if (S.k > 0.86) {
              S.k = 1;
              test("near");
            } else ui.note("Closer! Push the lamp up to the water.", 4);
          } else refresh();
        }
        if (S.slide) {
          const q2 = S.slide;
          q2.t += f / 1.1;
          S.k = mix2(q2.from, q2.to, ease2(clamp2(q2.t, 0, 1)));
          if (q2.t >= 1) {
            S.slide = null;
            if (S.phase === "move" || S.phase === "guess") test("near");
            else refresh();
          }
        }
        const x = rail.position.x + S.k * S.len * s, U = rail.userData;
        U.car.position.x = S.k * S.len;
        lamp.home.x = items.switch.home.x = x;
        lamp.pos.copy(lamp.home);
        lamp.g.position.copy(lamp.pos);
        lamp.g.rotation.z = 0;
        put.x = x + 0.6 * s;
        put.z = rail.position.z + 0.4;
        put.top = rail.position.y + 2 * s;
        U.cm.set(Math.round(cm()) + " cm");
        U.on(S.lit = (S.lit || 0) + ((S.on ? 1 : 0) - (S.lit || 0)) * damp2(9, f), TINT[S.colour]);
        U.btn.material.emissiveIntensity = S.phase === "off" ? 0.6 + 0.5 * Math.sin(t * 5) : 0;
        for (const c of SHEETS) worn[c].visible = S.colour === c;
        stage.dim = S.on || S.free ? 0.58 : 0;
        const near2 = (NEAR / cm()) ** 2, pw = S.lit * (0.35 + 0.65 * Math.sqrt(near2)), y = rail.position.y + 2.85 * s, col = c12.set(TINT[S.colour]), full = S.colour === "white" ? 1 : 0.8;
        stage.lamp.color.copy(col);
        stage.lampAt(x + 1.2 * s, y + 0.2, rail.position.z + 1.2);
        stage.lampPower = S.lit * 0.05 + (S.burn > 0 ? 1.2 : 0);
        const wall = pond.group.position.x - TANK.w / 2 * s, end = pond.group.position.x + TANK.w / 2 * s - 0.1, rgb = [col.r * full, col.g * full, col.b * full], q = (wall - x) / (end - x), h0 = 0.6 * s, h1 = 1.75 * s, hm = mix2(h0, h1, q), a0 = { from: [x + 0.5 * s, y - h0, y + h0, 0.5 * s], to: [wall, y - hm, y + hm, 0.8 * s], z: rail.position.z, colour: rgb, power: S.lit * (S.colour === "white" ? 0.06 : 0.1), t };
        beam.set(S.lit > 0.02 ? a0 : null);
        beam2.set(S.lit > 0.02 ? { ...a0, from: a0.to, to: [end, y - h1, y + h1, 0.2], z: pond.group.position.z - 0.85 * s, power: S.lit * (0.012 + 0.03 * Math.sqrt(near2)) * (S.colour === "white" ? 1 : 1.9), fade: 0.5 } : null);
        if (P2 === "fill") {
          S.fast = 1;
          pond.gas = Math.min(1, pond.gas + f * 0.24);
          for (let i = 0; i < 2; i++) if (Math.random() < f * 16) pond.spawn(true);
          if (S.t > 5.2) {
            S.fast = 0;
            go("splint");
          }
        } else S.fast = 0;
        pond.tick(f, t, { rate: speed(), light: pw, colour: S.colour, soda: S.soda, dim: stage.dimNow });
        if (P2.endsWith("?") && S.t > WAIT) {
          S.phase = S.key + "!";
          S.t = 0;
          S.sec = -1;
          S.count = 0;
          sound.note(660, 0.08, 0.3);
          refresh();
        } else if (P2.endsWith("!")) {
          if (S.t >= WINDOW) measured();
          else if (Math.floor(S.t) !== S.sec) {
            S.sec = Math.floor(S.t);
            refresh();
          }
        }
        glowM.color.setRGB(2 + 0.5 * Math.sin(t * 9), 0.55 + 0.2 * Math.sin(t * 7), 0.12);
        if (S.burn > 0) {
          S.burn -= f;
          const k = clamp2(S.burn / 1.2, 0, 1) * clamp2((5.2 - S.burn) * 6, 0, 1);
          fire.tick(dt, t, { on: k * 0.55, salt: k, many: k * 0.35, tip: [0, 0.35] });
          spark.tick(dt, k * 40, ["#ffd36a", "#ff8a2a", "#fff2c0"], mouth.x, mouth.top + 0.4, mouth.z, 3);
          pond.gas = Math.max(0.08, pond.gas - f * 0.2);
          if (S.phase === "flame" && S.burn <= 0) {
            pond.open = 0;
            finish();
          }
        } else {
          fire.tick(dt, t, { on: 0, salt: 0, many: 0 });
          spark.tick(dt, 0, ["#fff"]);
        }
        if (S.free && Math.abs((S.told || 0) - speed()) > 1) {
          S.told = speed();
          refresh();
        }
        const H = hands.held || hands.busy;
        if (H) look.copy(H.pos).setY(H.pos.y + 1);
        else if (P2 === "off" || P2.startsWith("guess")) look.copy(stage.camera.position);
        else look.set(px, P2 === "flame" ? 8 : 5, 0);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : P2 === "flame" ? 0.8 : P2 === "fill" ? 0.5 : 0, look, quiet: P2.endsWith("?") || P2.endsWith("!") || P2 === "fill" || P2 === "flame" || !!S.slide };
      },
      hint() {
        const p = S.phase, g = S.got;
        if (p === "done") return res.say;
        if (p === "off") return "The plant sits in the dark water. Switch on the lamp.";
        if (p.endsWith("?")) return S.key === "far" ? "Wait for it. Can you see the first bubble?" : "Wait a moment. The plant needs time to change.";
        if (p.endsWith("!")) return `Count the bubbles in the jar! ${WINDOW - Math.max(0, S.sec)} seconds left.`;
        if (p === "guess") return `${g.far} bubbles in ten seconds. What if the lamp comes closer?`;
        if (p === "move") return "Push the lamp close to the water.";
        if (p === "guess2") return `${g.near} bubbles now! Next we colour the light. Which colour will the plant like least?`;
        if (p === "colour") {
          const last = SHEETS.filter((c) => g[c] !== void 0);
          return last.length ? `${NAME[S.key]}: ${g[S.key]} bubbles. Now try the next colour.` : "Put a coloured glass in front of the lamp.";
        }
        if (p === "soda") return "White light again. Baking soda gives the plant more carbon dioxide. Pour it in!";
        if (p === "fill") return `${g.soda} bubbles! Now time runs faster and the jar fills up…`;
        if (p === "splint") return "What gas is it? Hold the glowing stick into the jar.";
        if (p === "flame") return "Fire! Only oxygen can do that.";
        const w = short(now());
        return w === "dark" ? "No light, no oxygen. In the dark a plant even uses up a little oxygen, as we do." : w === "light" ? "Light is scarce now. More of it would help most." : "There is plenty of light. Now carbon dioxide is scarce.";
      },
      buttons() {
        const p = S.phase, B = (label, go2, main) => ({ label, go: go2, main });
        if (p === "done") return [B("Play again", () => begin()), B("Show the result", () => ui.ending.reopen(), true)];
        if (p === "guess") return ["Fewer bubbles", "The same", "More bubbles"].map((l, i) => B(l, bet(i)));
        if (p === "guess2") return ["Red", "Green", "Blue"].map((l, i) => B(l, bet2(i)));
        if (S.free) return [...S.colour !== "white" ? [B("White light", () => {
          S.colour = "white";
          lay();
          refresh();
        })] : [], ...S.soda ? [B("Fresh water", () => {
          S.soda = false;
          lay();
          refresh();
        })] : [], B(S.on ? "Lamp off" : "Lamp on", () => {
          S.on = !S.on;
          sound.pop(S.on ? 900 : 400, 0.1, 1.2);
          refresh();
        })];
        return [];
      },
      step() {
        const p = S.phase.replace(/[?!]/, "");
        return p === "done" || S.free ? null : [{ off: 1, far: 1, guess: 2, move: 2, near: 2, guess2: 3, colour: 3, red: 3, green: 3, blue: 3, soda: 4, fill: 4, splint: 5, flame: 5 }[p], 5];
      },
      restart: () => S.free && S.colour === "white" && !S.soda || ["move", "colour", "soda", "splint"].includes(S.phase) && !S.slide ? () => begin() : null,
      finish() {
        if (S.phase !== "done" || !res) return null;
        const g = res;
        return { id: g.id, n: g.soda, big: `${g.far} → ${g.soda}`, unit: "bubbles", label: "bubbles in ten seconds", say: g.say, bars: [bar("Lamp far away", g.far, "#b9b18c"), bar("Lamp close", g.near, "#fff0b0"), bar("Red light", g.red, TINT.red), bar("Blue light", g.blue, TINT.blue), bar("Green light", g.green, TINT.green), bar("Close, with soda", g.soda, "#7fe3ff", true)], ask: ASK[(g.id - 1) % ASK.length], learned: LEARNED, next: [{ title: "Free lab", blurb: "Change everything. What gives the most bubbles?", thumb: "assets/pond-free.jpg", go: () => begin(true) }, { title: "How does it work?", blurb: "Look inside a leaf and count the atoms", thumb: "assets/pond-leaf.jpg", go: () => ui.film() }, { title: "Beating heart", blurb: "Where does the oxygen go in your body?", thumb: "assets/heart.jpg", go: () => {
          location.hash = "heart";
        } }] };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(4, 5, 1, 50);
      },
      stats: () => {
        const c = S.phase.endsWith("!");
        return [c ? [String(S.count), "bubbles so far"] : S.free ? [String(Math.round(speed() / 6)), "bubbles in ten seconds"] : [S.key && S.got[S.key] !== void 0 ? String(S.got[S.key]) : "?", "bubbles in ten seconds"], [Math.round(cm()) + " cm", "lamp to plant"], [S.on ? "" + { white: "White", red: "Red", green: "Green", blue: "Blue" }[S.colour] : "Dark", "light"]];
      },
      chart: {
        empty: "Every finished test is listed here.",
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
          store.set("pond", runs);
        },
        html() {
          const r = runs.at(-1);
          if (!r) return "";
          const L = [["Lamp far away", r.far, "#b9b18c"], ["Lamp close", r.near, "#ffe58a"], ["Red light", r.red, TINT.red], ["Blue light", r.blue, TINT.blue], ["Green light", r.green, TINT.green], ["Close, with soda", r.soda, "#7fe3ff"]], hit = runs.reduce((a, q) => [a[0] + (+q.r || 0), a[1] + (+q.n || 0)], [0, 0]);
          return L.map(([n, v, c]) => `<li><div class="t"><span>${n}</span><b>${+v}</b></div><div class="bar"><i style="width:${Math.min(100, +v / 30 * 100)}%;background:${c}"></i></div></li>`).join("") + (hit[1] ? `<li><div class="t"><span>Right guesses</span><b>${hit[0]} / ${hit[1]}</b></div></li>` : "");
        }
      },
      debug: { S, pond, targets: (k) => items[k].sheet ? put : k === "soda" ? pour : mouth, begin, go, test, now, speed, light }
    };
    const c12 = new T2.Color();
    let table = "";
    function lay(q) {
      const p = S.phase, k = [p === "off" ? "switch" : "lamp", ...p === "colour" || p === "guess2" || S.free ? SHEETS.filter((c) => c !== S.colour && (S.free || S.got[c] === void 0)) : [], ...p === "soda" || S.free && !S.soda ? ["soda"] : [], ...p === "splint" ? ["splint"] : []], id = k.join();
      if (id === table && !q) return;
      table = id;
      hands.only(k, q);
      refresh();
    }
    begin();
    return lab;
  }
};
export {
  pond_lab_default as default
};
