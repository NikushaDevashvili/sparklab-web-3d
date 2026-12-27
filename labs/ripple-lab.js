// app/labs/ripple-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, box as box2, paint as paint2, print, FONT } from "../core/kit.js";
import { makeDisplay } from "../core/circuit.js";
import { makeFrog } from "../core/motion.js";
import { makeDuck } from "../core/worlds.js";
import { makeLaser } from "../core/optics.js";
import { label } from "../core/rice.js";

// app/core/ripple.js
import * as T from "three";
import { V, clamp, mix } from "../core/util.js";
import { mesh, paint, box, turned } from "../core/kit.js";
import { LUM } from "../core/stage.js";
import { fuse } from "../core/fuse.js";
import { makeFilm } from "../core/filmkit.js";
var NEAR = `uniform vec4 s0,s1;uniform vec2 kw0,kw1,fr;uniform float t,amp;float one(vec2 p,vec4 s,vec2 kw,float f,out vec2 g){vec2 d=p-s.xy;float r=max(length(d),.02),e=smoothstep(f,f-.7,r)*smoothstep(.0,.35,r)/sqrt(1.+.18*r)*s.z,a=kw.x*r-kw.y;g=d/r*cos(a)*kw.x*e;return sin(a)*e;}float H(vec2 p,out vec2 g){vec2 a,b;float h=one(p,s0,kw0,fr.x,a)+one(p,s1,kw1,fr.y,b);g=(a+b)*amp;return h*amp;}`;
function makeTray(W = 9, D = 5.2, tilt = 0.74, cy = 2.95) {
  const P = new T.Group(), s = new T.Group(), wood = paint("#e9e2d2", { roughness: 0.35, clearcoat: 0.6 });
  P.position.set(0, cy, 0);
  P.rotation.x = -tilt;
  for (const y of [-1, 1]) mesh(box(W + 0.5, 0.25, 0.6, 0.08), wood, 0, y * (D / 2 + 0.12), 0, s);
  for (const x of [-1, 1]) mesh(box(0.25, D + 0.4, 0.6, 0.08), wood, x * (W / 2 + 0.12), 0, 0, s);
  mesh(box(W + 0.3, D + 0.3, 0.12, 0.04), wood, 0, 0, -0.33, s);
  P.add(fuse(s, { roughness: 0.35, clearcoat: 0.6 }));
  const U = { s0: { value: new T.Vector4(0, 0, 0, 0) }, s1: { value: new T.Vector4(0, 0, 0, 0) }, kw0: { value: new T.Vector2(1, 0) }, kw1: { value: new T.Vector2(1, 0) }, fr: { value: new T.Vector2(0, 0) }, t: { value: 0 }, amp: { value: 0.13 }, lum: LUM, a: { value: new T.Color("#7fe6ee") }, b: { value: new T.Color("#0f78a8") } };
  const m = new T.Mesh(new T.PlaneGeometry(W, D, 120, 70), new T.ShaderMaterial({ uniforms: U, vertexShader: `varying vec2 o;${NEAR}void main(){o=position.xy;vec2 g;vec3 p=position;p.z+=H(o,g);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec2 o;uniform vec3 a,b,lum;${NEAR}float grid(vec2 q){vec2 w=abs(fract(q)-.5);float e=min(.5-w.x,.5-w.y);return smoothstep(.0,.045,e);}void main(){vec2 g;float h=H(o,g);vec2 q=o*.9-g*.38;float c=clamp(1.-(g.x*0.)-0.,0.,1.);vec3 tile=mix(vec3(.80,.97,.98),vec3(.93,1.,.99),step(.5,fract((floor(q.x)+floor(q.y))*.5)))*mix(.72,1.,grid(q));float k=clamp(.5+h*3.4,0.,1.);vec3 col=tile*mix(b,a,.30+.70*k);col+=vec3(.75,.95,1.)*pow(k,5.)*.42;vec3 n=normalize(vec3(-g*.85,1.));vec3 l=normalize(vec3(-.35,.62,.70));float sp=pow(max(dot(reflect(-l,n),normalize(vec3(0.,-.32,.95))),0.),46.);col+=vec3(1.,.97,.85)*sp*.8;float ed=min(4.5-abs(o.x),2.6-abs(o.y));col*=mix(.72,1.,smoothstep(0.,.35,ed));gl_FragColor=vec4(col*c*mix(lum,vec3(1.),.10),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>}` }));
  m.frustumCulled = false;
  m.userData.fit = false;
  P.add(m);
  const S = [{ x: 0, y: 0, k: 1, ph: 0, on: 0, fr: 0 }, { x: 0, y: 0, k: 1, ph: 0, on: 0, fr: 0 }], out = V();
  return { P, U, S, sync() {
    S.forEach((q, i) => {
      U["s" + i].value.set(q.x, q.y, q.on, 0);
      U["kw" + i].value.set(q.k, q.ph);
      i ? U.fr.value.y = q.fr : U.fr.value.x = q.fr;
    });
  }, at(x, y) {
    let h = 0;
    for (const q of S) {
      if (!q.on) continue;
      const r = Math.max(0.02, Math.hypot(x - q.x, y - q.y)), e = clamp((q.fr - r) / 0.7, 0, 1);
      h += Math.sin(q.k * r - q.ph) * e / Math.sqrt(1 + 0.18 * r) * q.on;
    }
    return h * 0.13;
  }, spot(x, y, z = 0) {
    return out.set(x, cy + y * Math.cos(tilt) + z * Math.sin(tilt), -y * Math.sin(tilt) + z * Math.cos(tilt));
  }, back: (wy) => (wy - cy) / Math.cos(tilt) };
}
function makeSpan(hex = "#ffffff") {
  const g = new T.Group(), m = new T.MeshBasicMaterial({ color: hex, toneMapped: false }), b = mesh(box(1, 0.07, 0.05, 0.01), m, 0, 0, 0, g), e = [0, 1].map(() => mesh(box(0.07, 0.42, 0.05, 0.01), m, 0, 0, 0, g));
  for (const q of [b, ...e]) {
    q.castShadow = false;
    q.userData.fit = false;
  }
  return { g, set(a, z) {
    b.position.x = (a + z) / 2;
    b.scale.x = Math.max(0.01, z - a);
    e[0].position.x = a;
    e[1].position.x = z;
  } };
}
function makeStripes(W = 8, hex = "#ff3b3b") {
  const U = { s: { value: 1 }, k: { value: 0 }, c: { value: new T.Color(hex) }, w: { value: W } }, m = mesh(new T.PlaneGeometry(W, 0.95), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: U, vertexShader: "varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;uniform float s,k,w;uniform vec3 c;void main(){float x=u.x*w,a=x/s*3.14159,e=x*.42+1e-4,q=pow(cos(a),2.)*pow(sin(e)/e,2.);float y=exp(-u.y*u.y*34.);gl_FragColor=vec4((c*1.5+vec3(.35)*q*q)*q*y*k,1.);}" }));
  m.castShadow = false;
  return { m, U };
}
function makeBat() {
  const g = new T.Group(), s = new T.Group(), c = paint("#9a74d0", { roughness: 0.7 }), d = paint("#6b4a9c", { roughness: 0.8, side: T.DoubleSide });
  mesh(new T.SphereGeometry(0.42, 30, 22).scale(1, 1.1, 0.95), c, 0, 0, 0, s);
  mesh(new T.SphereGeometry(0.34, 28, 20), c, 0.26, 0.5, 0, s);
  for (const z of [-1, 1]) {
    const e = mesh(new T.ConeGeometry(0.15, 0.5, 14).scale(1, 1, 0.5), c, 0.18, 0.92, z * 0.19, s);
    e.rotation.x = z * 0.25;
    mesh(new T.SphereGeometry(0.05, 12, 10), paint("#15101c"), 0.54, 0.58, z * 0.14, s);
  }
  mesh(new T.SphereGeometry(0.12, 16, 12).scale(1, 0.7, 1.1), paint("#f0a9b8"), 0.56, 0.42, 0, s);
  g.add(fuse(s, { roughness: 0.7 }));
  const sh = new T.Shape();
  sh.moveTo(0, 0.25);
  sh.quadraticCurveTo(0.7, 0.75, 1.45, 0.45);
  sh.quadraticCurveTo(1.25, 0.1, 1.3, -0.25);
  sh.quadraticCurveTo(1, 0, 0.85, -0.35);
  sh.quadraticCurveTo(0.6, -0.05, 0.4, -0.4);
  sh.quadraticCurveTo(0.2, -0.1, 0, -0.3);
  const geo = new T.ShapeGeometry(sh, 10).rotateX(-Math.PI / 2), w = [-1, 1].map((z) => {
    const p = new T.Group(), q = mesh(geo, d, 0, 0, 0, p);
    q.rotation.y = z > 0 ? -Math.PI / 2 : Math.PI / 2;
    p.position.set(-0.02, 0.15, z * 0.3);
    g.add(p);
    return p;
  });
  return { g, tick(t) {
    w.forEach((p, i) => {
      p.rotation.x = (i ? -1 : 1) * (0.25 + Math.sin(t * 11) * 0.75);
    });
  } };
}
function makeDolphin() {
  const g = new T.Group(), s = new T.Group(), c = paint("#5f8fb8", { roughness: 0.25, clearcoat: 1 }), l = paint("#e6f1f7", { roughness: 0.3 });
  mesh(new T.SphereGeometry(0.5, 36, 24).scale(1.9, 0.82, 0.8), c, -0.25, 0, 0, s);
  mesh(new T.SphereGeometry(0.42, 30, 20).scale(1.75, 0.62, 0.74), l, -0.15, -0.15, 0, s);
  mesh(new T.SphereGeometry(0.2, 24, 16).scale(1.9, 0.6, 0.8), c, 0.75, -0.06, 0, s);
  const f = mesh(new T.ConeGeometry(0.22, 0.55, 14).scale(1, 1, 0.3), c, -0.42, 0.55, 0, s);
  f.rotation.z = 0.5;
  for (const z of [-1, 1]) {
    mesh(new T.SphereGeometry(0.045, 12, 10), paint("#10161c"), 0.46, 0.08, z * 0.3, s);
    const p = mesh(new T.SphereGeometry(0.2, 16, 12).scale(1.4, 0.25, 0.7), c, 0.02, -0.34, z * 0.36, s);
    p.rotation.x = z * 0.6;
  }
  g.add(fuse(s, { roughness: 0.25, clearcoat: 1 }));
  const t = new T.Group();
  mesh(new T.SphereGeometry(0.2, 18, 12).scale(2, 0.55, 0.5), c, -0.25, 0, 0, t);
  mesh(new T.SphereGeometry(0.24, 18, 12).scale(0.75, 0.2, 2), c, -0.62, 0, 0, t);
  t.position.set(-1.08, 0, 0);
  g.add(t);
  return { g, tick(q) {
    t.rotation.z = Math.sin(q * 5) * 0.35;
    g.rotation.z = Math.sin(q * 5 + 1) * 0.05;
  } };
}
function makeMoth() {
  const g = new T.Group(), b = mesh(new T.CapsuleGeometry(0.08, 0.32, 6, 14), paint("#8a6a3c"), 0, 0, 0, g);
  void b;
  const m = paint("#ffd98a", { side: T.DoubleSide, roughness: 0.7, emissive: "#a86a10", emissiveIntensity: 0.35 }), w = [-1, 1].map((s) => {
    const p = new T.Group();
    mesh(new T.CircleGeometry(0.3, 24).scale(1, 1.15, 1).translate(0.3, 0.14, 0), m, 0, 0, 0, p);
    mesh(new T.CircleGeometry(0.2, 20).translate(0.22, -0.2, 0), m, 0, 0, 0, p);
    p.scale.x = s;
    g.add(p);
    return p;
  });
  return { g, tick(t) {
    w.forEach((p, i) => {
      p.rotation.y = (i ? 1 : -1) * Math.sin(t * 16) * 0.9;
    });
  } };
}
function makeFish() {
  const g = new T.Group(), s = new T.Group(), c = paint("#ff8a3c", { roughness: 0.25, clearcoat: 1, emissive: "#7a2a00", emissiveIntensity: 0.3 });
  mesh(new T.SphereGeometry(0.28, 26, 18).scale(1.35, 0.9, 0.55), c, 0, 0, 0, s);
  mesh(box(0.1, 0.46, 0.33, 0.04), paint("#fffaf0"), 0.02, 0, 0, s);
  for (const z of [-1, 1]) mesh(new T.SphereGeometry(0.045, 12, 8), paint("#15101c"), -0.24, 0.06, z * 0.12, s);
  g.add(fuse(s, { roughness: 0.25, clearcoat: 1 }));
  const t = mesh(new T.ConeGeometry(0.22, 0.34, 4).rotateZ(Math.PI / 2).scale(1, 1, 0.25), c, 0.46, 0, 0, g);
  return { g, tick(q) {
    t.rotation.y = Math.sin(q * 9) * 0.5;
  } };
}
function makeNet() {
  const g = new T.Group(), s = new T.Group();
  mesh(new T.CylinderGeometry(0.05, 0.06, 2.1, 12), paint("#a8673a"), 0, 1.05, 0, s);
  mesh(new T.CylinderGeometry(0.34, 0.4, 0.14, 26), paint("#2b333c"), 0, 0.07, 0, s);
  g.add(fuse(s, {}));
  mesh(new T.TorusGeometry(0.62, 0.055, 12, 48), paint("#ff5a4a", { clearcoat: 1, emissive: "#ff3a20", emissiveIntensity: 0.35 }), 0, 2.72, 0, g);
  const p = [];
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.13, l = Math.sqrt(Math.max(0, 0.36 - a * a));
    p.push(a, 2.72 - l, 0, a, 2.72 + l, 0, -l, 2.72 + a, 0, l, 2.72 + a, 0);
  }
  const q = new T.BufferGeometry();
  q.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.add(new T.LineSegments(q, new T.LineBasicMaterial({ color: "#fff3d0", transparent: true, opacity: 0.6 })));
  g.userData = { mouth: 2.72, hit: [1.3, 3.5] };
  return g;
}
function makeArcs(n = 4) {
  const L = Array.from({ length: n }, () => {
    const m = mesh(new T.RingGeometry(0.965, 1, 40, 1, -0.42, 0.84), new T.MeshBasicMaterial({ color: "#8fe3ff", transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
    m.castShadow = false;
    m.userData.fit = false;
    m.renderOrder = 6;
    return m;
  });
  return { L, set(i, x, y, r, back, k, hex = "#8fe3ff") {
    const m = L[i];
    m.visible = k > 0.01 && r > 0.05;
    m.position.set(x, y, 0.1);
    m.scale.setScalar(Math.max(0.05, r));
    m.rotation.z = back ? Math.PI : 0;
    m.material.opacity = k;
    m.material.color.set(hex);
  } };
}
var createRippleFilm = makeFilm([0.05, 0.13, 0.19], (d) => {
  const { put, say, fade, step, u, t, tall, mix: mix3, clamp: clamp3 } = d, K = tall ? 0.72 : 1;
  if (step === 0) {
    for (let i = 0; i < 44; i++) {
      const x2 = -3.2 + i * 0.149, y = Math.sin(x2 * 2.6 - t * 2.4) * 0.55, me = i === 24;
      put(x2 * K, y, me ? 0.3 : 0, me ? 0.22 : 0.085, me ? "#ffd23f" : "#5fc9ec", me ? "One bit of water" : "Water");
    }
    const x = -3.2 + 24 * 0.149;
    for (let i = 0; i < 9; i++) put(x * K, -0.75 + i * 0.19, 0.1, 0.025, "#ffe9a8", "Its path");
    for (let i = 0; i < 10; i++) put((-1.2 + (t * 0.92 + i * 0.05) % 3) * K, 1.3, 0, 0.05, "#ffffff", "The wave");
    say(0, ["The wave travels on", "the water only goes up and down"], 0, -1.75);
  }
  if (step === 1) {
    [[1.5, 0.85], [3, -0.75]].forEach(([k, y0], q) => {
      for (let i = 0; i < 46; i++) {
        const x = -3.2 + i * 0.143;
        put(x * K, y0 + Math.sin(k * (x - t * 0.9)) * 0.38, 0, 0.075, q ? "#ffb27a" : "#5fc9ec", q ? "Fast drum" : "Slow drum");
      }
    });
    say(0, "slow drum: long waves", 0, 1.75);
    say(1, "fast drum: short waves", 0, -1.65);
  }
  if (step === 2) {
    const f = (x, y) => [Math.sin(5 * Math.hypot(x + 2.6, y - 0.8) - t * 4), Math.sin(5 * Math.hypot(x + 2.6, y + 0.8) - t * 4)];
    for (let i = 0; i < 24; i++) for (let j = 0; j < 13; j++) {
      const x = -2.4 + i * 0.235, y = -1.35 + j * 0.225, [a, b] = f(x, y), h = (a + b) / 2;
      put(x * K, y, 0, 0.035 + 0.065 * Math.abs(h), h > 0 ? "#e8fbff" : "#2f86de", "Water");
    }
    for (const y of [0.8, -0.8]) put(-2.75 * K, y, 0.2, 0.2, "#57c947", "Drummer");
    say(0, "High meets high: higher. High meets low: calm", 0, -1.85);
  }
  if (step === 3) {
    const p = u * 0.42 % 2, x = p < 1 ? mix3(-2.2, 2.3, p) : mix3(2.3, -2.2, p - 1);
    for (let i = 0; i < 11; i++) {
      const a = (i / 10 - 0.5) * 1.3 + (p < 1 ? 0 : Math.PI);
      put((x + Math.cos(a) * 0.7 - (p < 1 ? 0.7 : -0.7)) * K, Math.sin(a) * 0.9, 0, 0.06, p < 1 ? "#8fe3ff" : "#ffd23f", p < 1 ? "The call" : "The echo");
    }
    put(-2.7 * K, 0, 0.1, 0.32, "#8a62b8", "Bat");
    for (const s of [-1, 1]) put(-2.7 * K, 0.35 * s, 0.05, 0.2, "#6a4a8c", "Bat");
    put(2.6 * K, 0, 0.1, 0.17, "#ffd98a", "Moth");
    for (let i = 0; i < 24; i++) put((-2.5 + i * 0.213) * K, -1.2, 0, 0.025, "#ffffff", "The way");
    say(0, ["There and back", "so only half of the time counts"], 0, -1.75);
  }
}, { zoom: 1.3 });

// app/labs/ripple-physics.js
var TAU = Math.PI * 2;
var G = 9.81;
var SIG = 0.0728;
var RHO = 1e3;
var H = 0.01;
var CM = 5;
var omega = (k) => Math.sqrt((G * k + SIG / RHO * k ** 3) * Math.tanh(k * H));
function wave(f) {
  let a = 5, b = 900;
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2;
    omega(m) < TAU * f ? a = m : b = m;
  }
  const k = (a + b) / 2, l = TAU / k;
  return { f, k, l: l * 100, v: l * f * 100 };
}
var meet = (x, y, S, l) => {
  const d = Math.hypot(x - S[0][0], y - S[0][1]) - Math.hypot(x - S[1][0], y - S[1][1]);
  return { d: Math.abs(d) * CM, k: Math.abs(Math.cos(Math.PI * d * CM / l)) };
};
var okay = (kind, S, l) => {
  let n = 0;
  for (let x = 0; x <= 3.6; x += 0.3) for (let y = -1.9; y <= 1.9; y += 0.1) {
    const m = meet(x, y, S, l);
    if (kind === "sleep" ? m.k < 0.12 : m.k > 0.98 && m.d > l * 0.6) n++;
  }
  return n >= 8;
};
function pond(kind, last) {
  for (let i = 0; i < 900; i++) {
    const f = [3, 3.5, 4][Math.floor(Math.random() * 3)], g = [1, 1.3, 1.6, 1.9][Math.floor(Math.random() * 4)], S = [[-3.6, g], [-3.6, -g]], l = wave(f).l;
    if (last && last.f === f && last.g === g) continue;
    const x = 0.8 + Math.random() * 2.4, y = -1.8 + Math.random() * 3.6, k = meet(x, y, S, l).k;
    if ((kind === "sleep" ? k > 0.85 : k < 0.25) && okay(kind, S, l)) return { kind, f, g, S, l, duck: [x, y] };
  }
  return { kind, f: 4, g: 1.6, S: [[-3.6, 1.6], [-3.6, -1.6]], l: wave(4).l, duck: [2, 0] };
}
var stripe = (nm, d = 0.1, L = 2) => nm * 1e-9 * L / (d * 1e-3) * 1e3;
var SOUND = { air: 343, water: 1480 };
var echo = (d, m) => 2 * d / SOUND[m] * 1e3;

// app/labs/ripple-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>A wave carries energy, not water. Two waves can add up or wipe each other out, and an echo tells how far away something is.</p></div>
<div><h3>How the rounds work</h3><p><b>Drumming frogs:</b> guess where the duck goes, then drum until the waves have the right length.</p><p><b>Sleepy duck:</b> two frogs drum together. Pull the duck to a calm spot, or to a place where it can surf. Five ponds, against the clock. At the end light does the same.</p><p><b>Hunting by echo:</b> the bat calls in the dark. Work out the distance from the time, and put the net there.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Count the calm lines.</b> Faster drumming or frogs further apart make more of them.</li><li><b>Multiply length and beats.</b> The speed stays close to 30 cm/s.</li><li><b>Forget to halve once:</b> the net lands exactly twice as far.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>How can headphones make noise quiet by adding sound?</li><li>Why do you see lightning before you hear thunder?</li><li>Why do doctors use very short sound waves to look into the body?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>A flat glass dish with 1 cm of water over white paper, a lamp above, and two fingertips are enough. Wipe up spilled water at once. Never look into a laser, and never point it at people or at shiny things.</p></div>
<div><h3>Where it fits</h3><p>Middle school: waves (NGSS MS-PS4-1). High school: HS-PS4-1. AP Physics 2, unit 14: waves, interference, double slit. In Georgia: grade 9, waves and sound, and exam sections 9 and 11.</p></div>
<div><h3>What is real and what is simplified</h3><p>The length of each wave follows from the full rule for water 1 cm deep, so short waves are a little slower. You see them five times slowed down and higher than they are. Waves do not come back from the rim here. The laser stripes are calculated for two slits 0.1 mm apart and a wall 2 m away. Sound: 343 m/s in air, 1480 m/s in water. The calls are slowed down more than a hundred times.</p></div>`;
var LEARNED = ["Speed is length times beats per second.", "High meets low: calm. That works with water and with light.", "An echo travels there and back, so only half of the time counts."];
var ASK = [
  { q: "A cork floats on a pond. A wave passes. Where is the cork afterwards?", right: "Nearly where it was", wrong: ["At the shore", "In the middle of the pond"], why: "The water only moves up and down, and a little to and fro. The wave carries energy, not water." },
  { q: "Two loudspeakers play the same tone. At one place it is quiet. Why?", right: "High and low meet there", wrong: ["The sound does not reach it", "The speakers are broken"], why: "One way is half a wave longer. There the two always push in opposite directions." },
  { q: "You shout at a rock face and hear the echo after 2 seconds. How far is it?", right: "About 343 metres", wrong: ["About 686 metres", "About 170 metres"], why: "In 2 seconds sound travels 686 metres, but that is there and back." }
];
var SLOW = 5;
var X0 = -4;
var LAS = [["Red", 650, "#ff3328"], ["Green", 532, "#2fff62"], ["Blue", 450, "#3f62ff"]];
var f1 = (x) => x.toFixed(1);
var ripple_lab_default = kitLab({
  id: "ripple",
  title: "Ripple pool",
  blurb: "Put the duck to sleep between two waves.",
  topic: "Waves, interference, echo",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createRippleFilm, at: [9, 18, 28], end: 38, captions: [[0, "Follow the yellow bit of water: it only goes up and down. The wave runs on."], [9, "Both waves run equally fast. Whoever drums faster makes shorter waves."], [18, "Two drummers: where high always meets low, the water stays calm."], [28, "The echo makes the way twice, there and back. Half of the time gives the distance."]] },
  build(c) {
    const { S, group, stage } = c, H2 = c.hands, B = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 120, puffs: 10, drops: 60 }), W = V2(), L0 = V2(), GP = new T2.Group(), GL = new T2.Group(), GB = new T2.Group();
    group.add(B);
    B.add(GP, GL, GB);
    const ghost = mesh2(box2(9.6, 5.8, 0.5), new T2.MeshBasicMaterial({ visible: false }), 0, 3, 0, B);
    ghost.castShadow = false;
    const tr = makeTray(), frogs = [0, 1].map(() => {
      const f2 = makeFrog();
      f2.scale.setScalar(1.15);
      GP.add(f2);
      return f2;
    }), pads = [0, 1, 2].map((i) => {
      const p = mesh2(new T2.CircleGeometry(0.34, 30, 0.35, 5.6), paint2(["#3fa34a", "#57b947", "#2f8f45"][i], { roughness: 0.6, side: T2.DoubleSide }), -1.4 + i * 1.9, 0, 0.1, tr.P);
      p.castShadow = false;
      return p;
    }), span = makeSpan(), sl = label(0.55, 340, 88), dg = new T2.Group(), duckM = makeDuck();
    GP.add(tr.P, sl);
    tr.P.add(span.g);
    for (const x of [-1, 1]) mesh2(box2(0.3, 1.15, 0.3, 0.05), paint2("#8a5a34"), x * 3.4, 0.55, 0.9, GP), mesh2(box2(0.3, 4.2, 0.3, 0.05), paint2("#8a5a34"), x * 3.4, 2.1, -1.35, GP);
    dg.add(duckM);
    dg.userData = { mouth: 1.1, hit: [1.1, 1.3] };
    const duck = H2.add("duck", dg, { kind: "aim", name: "Pull me", contact: false });
    duck.off = V2();
    const zz = [0, 1, 2].map(() => {
      const l = label(0.42, 90, 90);
      l.say("z");
      GP.add(l);
      return l;
    });
    const wall = mesh2(box2(9.2, 4.7, 0.2, 0.1), paint2("#e8e4da", { roughness: 0.9 }), 0, 3.05, -0.7, GL);
    void wall;
    const bands = LAS.map(([, nm, hex], i) => {
      const b = makeStripes(8.4, hex);
      b.m.position.set(0, 4.55 - i * 1.4, -0.57);
      b.U.s.value = stripe(nm) / 13 * 1.35;
      GL.add(b.m);
      const l = label(0.5, 340, 88);
      l.position.set(3.3, 5.05 - i * 1.4, -0.4);
      GL.add(l);
      return { ...b, l };
    }), las = makeLaser(), slit = mesh2(box2(0.9, 0.9, 0.05, 0.02), paint2("#20262e"), 0, 1.6, 1, GL), beam = mesh2(new T2.CylinderGeometry(0.035, 0.035, 1, 8).translate(0, 0.5, 0), new T2.MeshBasicMaterial({ color: "#ff3328", transparent: true, opacity: 0.8, blending: T2.AdditiveBlending, depthWrite: false }), 0, 0, 0, GL);
    beam.castShadow = false;
    for (const x of [-0.05, 0.05]) mesh2(box2(0.025, 0.4, 0.06, 5e-3), new T2.MeshBasicMaterial({ color: "#ffffff" }), x, 1.6, 1, GL).castShadow = false;
    mesh2(new T2.CylinderGeometry(0.04, 0.04, 1.2, 10), slit.material, 0, 0.6, 1, GL);
    GL.add(las);
    las.rotation.y = Math.PI / 2;
    las.position.set(0, 0.7, 2.6);
    const bat = makeBat(), dol = makeDolphin(), moth = makeMoth(), fish = makeFish(), arcs = makeArcs(6), ms = makeDisplay(2.3, 0.72), nd = label(0.5, 340, 88), aqua = mesh2(new T2.PlaneGeometry(13.6, 4.7), new T2.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;uniform float t,k;void main(){float r=pow(max(0.,sin(u.x*9.+u.y*3.+sin(u.x*5.+t*.4)*1.4+t*.3)),4.)*u.y;vec2 e=smoothstep(vec2(0.),vec2(.08),u)*smoothstep(vec2(0.),vec2(.08),1.-u);gl_FragColor=vec4(mix(vec3(.02,.16,.32),vec3(.10,.52,.70),u.y*u.y)+r*.12,k*.72*e.x*e.y);}" }), -1.7, 2.45, -0.9, GB);
    aqua.castShadow = false;
    aqua.userData.fit = false;
    const tilted = new T2.Group();
    const rl = mesh2(new T2.PlaneGeometry(8.9, 0.75), new T2.MeshBasicMaterial({ map: print(1780, 150, (q, w2, h) => {
      q.fillStyle = "#ffd98a";
      q.fillRect(0, 0, w2, h);
      q.fillStyle = "#2a1c08";
      q.textAlign = "center";
      q.textBaseline = "middle";
      for (let i = 0; i <= 80; i++) {
        const x = 90 + i * 20;
        q.fillRect(x - 2, 0, i % 10 ? 3 : 7, i % 10 ? i % 5 ? 26 : 40 : 54);
        if (i % 10 === 0) {
          q.font = `800 74px ${FONT}`;
          q.fillText(String(i / 10), x, 104);
        }
      }
    }) }), 0, 0, 0.06, tilted);
    rl.castShadow = false;
    mesh2(box2(9, 0.85, 0.1, 0.03), paint2("#8a5a34"), 0, 0, 0, tilted);
    tilted.position.set(0, 0.34, 1.5);
    tilted.rotation.x = -0.62;
    GB.add(tilted);
    GB.add(bat.g, dol.g, moth.g, fish.g, nd, ms.g, ...arcs.L);
    ms.g.position.set(-3.2, 4.65, 0);
    const net = H2.add("net", makeNet(), { kind: "aim", name: "Move the net", contact: false });
    net.off = V2();
    let f = 2, ph = 0, kk = 1, go = false, sc = 1, dk = [1.4, 0.9], Pn = null, lvl = 0, time = 0, calm = 0, w = wave(2), lit = 0, md = 3.43, nx = 4, med = "air", got = 0, errs = [], ping = 0, heard = false, reveal = 0, plan = [];
    const wv = () => S.k === "pond", wx = (x) => B.position.x + x * sc, mw = (x, y, z = 0.4) => B.localToWorld(W.set(x, y, z)), tar = () => S.phase === "ten" ? 10 : 5, frogAt = (i, x, y, hop) => {
      const q = tr.spot(x, y, 0.02 + hop);
      frogs[i].position.copy(q);
      frogs[i].rotation.y = -0.35;
    };
    const show = (k) => {
      S.k = k;
      GP.visible = k === "pond";
      GL.visible = k === "laser";
      GB.visible = k === "bat";
    }, setf = (q) => {
      f = clamp2(q, 1, 6);
      w = wave(f);
      c.sound.pop(200 + f * 60, 0.07, 1);
      c.refresh();
    }, one = () => {
      tr.S[0].x = -3.6;
      tr.S[0].y = 0;
      tr.S[1].on = 0;
    }, start2 = () => {
      Pn = pond(plan[lvl], Pn);
      f = Pn.f;
      w = wave(f);
      dk = [...Pn.duck];
      calm = 0;
      [0, 1].forEach((i) => {
        Object.assign(tr.S[i], { x: Pn.S[i][0], y: Pn.S[i][1], on: 1, fr: 12 });
      });
    }, here = () => meet(dk[0], dk[1], Pn.S, w.l), fine = () => {
      const m = here();
      return Pn.kind === "sleep" ? m.k < 0.2 : m.k > 0.96 && m.d > w.l * 0.5;
    };
    const newPing = () => {
      med = lvl < 3 ? "air" : "water";
      md = lvl === 0 ? 3.43 : Math.round((1.6 + Math.random() * 6) * 10) / 10;
      heard = false;
      ping = 0;
      reveal = 0;
      nx = 4;
    }, T1 = () => md * 0.36, snap = () => {
      const e = Math.abs(nx - md);
      S.e = e;
      S.twice = Math.abs(nx - 2 * md) < 0.45 || 2 * md > 8 && nx > 7.9;
      errs.push(e);
      if (e <= 0.35) {
        got++;
        c.chord(true, 587);
      } else c.sound.pop(170, 0.25, 0.6);
      mw(X0 + nx, 2.72);
      fx.spark(W.x, W.y, W.z, e <= 0.35 ? 70 : 12, 3, e <= 0.35 ? "#ffd34d" : "#cfe3ff");
      c.go("snap");
    };
    return {
      first: "waves",
      views: (q) => q === "bat" ? "bat" : "pond",
      modes: { waves() {
        show("pond");
        one();
        f = 2;
        w = wave(2);
        tr.S[0].on = 0;
        tr.S[0].fr = 0;
        go = false;
        dk = [1.4, 0.9];
        S.ok = 0;
        c.go("b1");
      }, duck() {
        show("pond");
        lvl = 0;
        time = 0;
        Pn = null;
        plan = ["sleep", "sleep", "surf", "sleep", "surf"];
        start2();
        c.go("find");
      }, bat() {
        show("bat");
        lvl = 0;
        got = 0;
        errs = [];
        newPing();
        c.go("call");
      } },
      phases: {
        b1: { step: 1, items: ["duck"], hint: "A frog will drum on the water. Where do the waves take the duck?", buttons: [["To the shore", c.bet("a1", 0, "drum")], ["Only up and down", c.bet("a1", 1, "drum")], ["To the frog", c.bet("a1", 0, "drum")]] },
        drum: { step: 1, quiet: true, items: ["duck"], enter: () => {
          tr.S[0].on = 1;
          tr.S[0].fr = 0.3;
          ph = 0;
        }, hint: () => S.t < 6.5 ? "Look at the duck …" : "It bobs on the spot. The wave runs on, the water stays here." },
        b2: { step: 2, items: ["duck"], hint: "Now the frog drums twice as fast. What happens to the waves?", buttons: [["They run twice as fast", c.bet("a2", 0, "fast")], ["They get half as long", c.bet("a2", 1, "fast")], ["They get twice as high", c.bet("a2", 0, "fast")]] },
        fast: { step: 2, quiet: true, items: ["duck"], enter: () => setf(4), hint: "Half as long, and nearly the same speed: 29 cm in each second." },
        ten: { step: 3, items: ["duck"], enter: () => {
          S.ok = 0;
        }, hint: "Your turn: make waves that are 10 cm long.", buttons: [["Slower", () => setf(f - 0.5)], ["Faster", () => setf(f + 0.5)]], next: () => ({ key: "duck", to: { x: 0, z: 0, top: 3, r: 0.5, bottom: () => 0, label: "" }, go: () => setf(3) }), stuck: "Drum slower or faster." },
        five: { step: 4, items: ["duck"], enter: () => {
          S.ok = 0;
        }, hint: "And now 5 cm. Slower or faster?", buttons: [["Slower", () => setf(f - 0.5)], ["Faster", () => setf(f + 0.5)]], next: () => ({ key: "duck", to: { x: 0, z: 0, top: 3, r: 0.5, bottom: () => 0, label: "" }, go: () => setf(5.5) }), stuck: "Drum slower or faster." },
        find: { items: ["duck"], next: () => {
          let b = null;
          for (let x = 0; x < 4; x += 0.1) for (let y = -2.2; y < 2.2; y += 0.05) {
            const m = meet(x, y, Pn.S, w.l), g = Pn.kind === "sleep" ? m.k : m.d > w.l * 0.6 ? 1 - m.k : 1, e = g * 6 + Math.hypot(x - dk[0], y - dk[1]) * 0.2;
            if (!b || e < b.e) b = { e, x, y };
          }
          const q = tr.spot(b.x, b.y);
          return { key: "duck", to: { x: wx(q.x), z: q.z * sc, top: q.y * sc + 0.8, r: 0.5, bottom: () => 0, label: "here" }, go: () => {
            S.goto = [b.x, b.y];
          } };
        }, hint: () => `Pond ${lvl + 1} of 5. ${Pn.kind === "sleep" ? "The duck is tired. Pull it to a spot where the water is calm." : "The duck wants to surf! Pull it to the highest waves, but not in the middle."}`, buttons: [["◀", () => {
          S.goto = [dk[0] - 0.25, dk[1]];
        }, "aid"], ["▲", () => {
          S.goto = [dk[0], dk[1] + 0.12];
        }, "aid"], ["▼", () => {
          S.goto = [dk[0], dk[1] - 0.12];
        }, "aid"], ["▶", () => {
          S.goto = [dk[0] + 0.25, dk[1]];
        }, "aid"]], stuck: "Pull the duck." },
        nap: { quiet: true, items: ["duck"], hint: () => Pn.kind === "sleep" ? "Shh … High meets low here, all the time." : "Wheee! High meets high here." },
        b3: { hint: "Light is a wave too. Three lasers shine through two tiny slits. Which colour makes the widest stripes?", enter: () => show("laser"), buttons: [["Red", c.bet("a3", 1, "laser")], ["Green", c.bet("a3", 0, "laser")], ["Blue", c.bet("a3", 0, "laser")]] },
        laser: { quiet: true, enter: () => {
          lit = 0;
        }, hint: () => S.t < 5.4 ? "Dark lines where light meets light!" : "Red has the longest waves, so its stripes are the widest." },
        call: { hint: () => lvl === 0 ? "It is dark, and somewhere a moth is flying. The bat calls and listens for the echo." : med === "air" ? `Moth ${lvl + 1} of 5. Call!` : lvl === 3 ? "Now a dolphin hunts a fish. In water sound is faster: 1.5 m in each millisecond." : "Fish number 5. Call!", items: ["net"], buttons: [["Call!", () => {
          ping = 0;
          heard = false;
          c.go("ping");
        }, true]], stuck: "Press Call." },
        ping: { quiet: true, items: ["net"], hint: "Listen …" },
        b4: { items: ["net"], hint: "The echo is back after 20 ms. Sound flies 34 cm in each millisecond. How far is the moth?", buttons: [["6.8 m", () => {
          S.a4 = 0;
          nx = 6.8;
          snap();
        }], ["3.4 m", () => {
          S.a4 = 1;
          nx = 3.4;
          snap();
        }], ["1.7 m", () => {
          S.a4 = 0;
          nx = 1.7;
          snap();
        }]] },
        place: { items: ["net"], next: () => ({ key: "net", to: { x: wx(X0 + md), z: 0, top: 3, r: 0.6, bottom: () => 0, label: `${f1(md)} m` }, go: () => {
          S.nt = md;
        } }), hint: () => `Echo after ${f1(echo(md, med))} ms, there and back. Sound flies ${med === "air" ? "0.34" : "1.48"} m in each millisecond. Put the net there!`, buttons: [["◀", () => {
          nx = clamp2(nx - 0.1, 0.8, 8);
        }, "aid"], ["▶", () => {
          nx = clamp2(nx + 0.1, 0.8, 8);
        }, "aid"], ["Snap!", snap, true]], stuck: "Move the net, then press Snap." },
        snap: { quiet: true, items: ["net"], hint: () => S.e <= 0.35 ? `Caught! ${f1(md)} m, exactly there.` : S.twice ? `Missed. You forgot to halve: there and back! It was at ${f1(md)} m.` : `Missed. It was at ${f1(md)} m.` },
        done: { items: () => S.k === "bat" ? ["net"] : S.k === "pond" ? ["duck"] : [] }
      },
      onAim(i, p) {
        if (i.key === "duck" && S.phase === "find") {
          dk = [clamp2((p.x - B.position.x) / sc, -2.4, 4.2), clamp2(tr.back(p.y / sc - 0.3), -2.3, 2.3)];
          S.goto = null;
          calm = 0;
        }
        if (i.key === "net" && S.phase === "place") {
          nx = clamp2((p.x - B.position.x) / sc - X0, 0.8, 8);
          S.nt = void 0;
        }
      },
      onShoot() {
      },
      onTap(i) {
        if (i.key === "net") {
          nx = clamp2(nx + 0.5, 0.8, 8);
          if (nx >= 8) nx = 1;
        } else if (S.phase === "find") S.goto = [dk[0], dk[1] > 1.9 ? -2 : dk[1] + 0.3];
      },
      layout(q) {
        sc = q ? 0.62 : 1;
        B.scale.setScalar(sc);
        B.position.set(q ? 0 : -1.25, 0, 0);
        for (const it of [duck, net]) {
          it.model.scale.setScalar(sc * (it === duck ? 0.82 : 1));
          it.hit.scale.setScalar(sc * (q ? 1.2 : 1));
        }
        return { items: { duck: [wx(1.4), 0.3, 3 * sc], net: [wx(0), 0, 0] }, elephant: q ? S.mode === "bat" ? [0.3, 2.2, 7.6, -0.45] : [0.32, 2.3, 6.2, -0.45] : [S.mode === "bat" ? 0.92 : 1, 6.5, S.mode === "bat" ? -0.4 : 0.1, -0.62], frame: { tall: q ? 5.6 : 6.3, wide: q ? 6.4 : 14.6, lift: q ? 2.2 : 2.85, z: 0 } };
      },
      tick(dt, t, p) {
        fx.tick(dt, 0.02);
        let lk = L0.set(B.position.x, 3 * sc, 0.5), dim = 0.04;
        if (wv()) {
          if (p === "find" || p === "nap") {
            if (p === "find") time += dt;
          }
          ph += Math.PI * 2 * f / SLOW * dt;
          const k = 2 * Math.PI / (w.l / CM);
          kk += (k - kk) * damp(5, dt);
          tr.S.forEach((q2) => {
            q2.k = kk;
            q2.ph = ph;
            if (q2.on) q2.fr = Math.min(12, q2.fr + w.v / CM / SLOW * dt * (p === "drum" ? 1.35 : 1));
          });
          tr.sync();
          if (S.goto) {
            const d = Math.hypot(S.goto[0] - dk[0], S.goto[1] - dk[1]), m = Math.min(1, dt * 5 / Math.max(d, 1e-4));
            dk = [clamp2(mix2(dk[0], S.goto[0], m), -2.4, 4.2), clamp2(mix2(dk[1], S.goto[1], m), -2.3, 2.3)];
            if (d < 0.02) S.goto = null;
            else calm = 0;
          }
          const two = tr.S[1].on, h = tr.at(dk[0], dk[1]) * 2.2, q = tr.spot(dk[0], dk[1], h + 0.02).clone();
          duck.home.set(wx(q.x), q.y * sc, q.z * sc);
          if (duck.pos) duck.pos.copy(duck.home);
          duck.model.rotation.z = (tr.at(dk[0] - 0.2, dk[1]) - tr.at(dk[0] + 0.2, dk[1])) * 1.4;
          duck.model.rotation.y = 0.25;
          const beat = Math.abs(Math.sin(ph / 2));
          for (let i = 0; i < 2; i++) {
            frogs[i].visible = i === 0 || !!two;
            frogAt(i, tr.S[i].x, tr.S[i].y, p === "b1" ? 0 : beat * 0.34);
          }
          if (p !== "b1" && Math.floor(ph / Math.PI / 2) !== S.bt) {
            S.bt = Math.floor(ph / Math.PI / 2);
            for (let i = 0; i < (two ? 2 : 1); i++) {
              mw(frogs[i].position.x, frogs[i].position.y, frogs[i].position.z + 0.1);
              fx.splash(W.x, W.y, W.z, 3, 1.1);
            }
            if (!two) c.sound.pop(170 + f * 25, 0.05, 0.5);
          }
          const su = Pn && two && Pn.kind === "surf";
          pads.forEach((q2, i) => {
            q2.visible = !!su;
            q2.position.z = 0.16 + tr.at(q2.position.x, 0);
            q2.rotation.x = 0;
            void i;
          });
          const ruler_ = !two && p !== "b1" && p !== "drum";
          span.g.visible = sl.visible = ruler_;
          if (ruler_) {
            const l = w.l / CM;
            let r = (Math.PI / 2 + ph) / kk;
            r = 2.4 + ((r - 2.4) % l + l) % l;
            span.g.position.set(-3.6, -1.15, 0.32);
            span.set(r, r + l);
            const z = tr.spot(-3.6 + r + l / 2, -1.75, 0.4);
            sl.position.copy(z);
            sl.say(`${f1(w.l)} cm`);
          }
          if (p === "drum" && S.t > 10) c.go("b2");
          if (p === "fast" && S.t > 5.5) c.go("ten");
          if (p === "ten" || p === "five") {
            if (Math.abs(w.l - tar()) < 0.15) {
              S.ok += dt;
              if (S.ok > 1.2) {
                c.chord(true, 523);
                mw(0, 3);
                fx.spark(W.x, W.y, W.z, 50, 3, "#ffe08a");
                if (p === "ten") c.go("five");
                else {
                  c.addRun({ k: "waves", n: 1 });
                  c.win({ waves: 1 });
                }
              }
            } else S.ok = 0;
          }
          if (p === "find" && !H2.held && !S.goto) {
            if (fine()) {
              calm += dt;
              if (calm > 0.7) {
                c.chord(true, 523 + lvl * 40);
                mw(q.x, q.y + 0.4, q.z + 0.3);
                fx.spark(W.x, W.y, W.z, Pn.kind === "surf" ? 60 : 20, 2.6, "#ffe08a");
                c.go("nap");
              }
            } else calm = 0;
          }
          zz.forEach((l, i) => {
            const on = p === "nap" && Pn.kind === "sleep";
            l.visible = on;
            const u = (S.t * 0.5 + i / 3) % 1;
            l.position.set(q.x + 0.4 + u * 0.5, q.y + 1 + u * 1.1, q.z + 0.4);
          });
          if (p === "nap" && S.t > 2.4) {
            if (lvl < 4) {
              lvl++;
              start2();
              c.go("find");
            } else c.go("b3");
          }
        }
        if (S.k === "laser") {
          dim = p === "b3" ? 0.35 : 0.78;
          lit = p === "laser" ? S.t : p === "done" ? 9 : 0;
          let cur = 0;
          bands.forEach((b, i) => {
            const on = clamp2(lit * 1.6 - i * 2.4, 0, 1);
            if (on > 0) cur = i;
            b.U.k.value = on;
            b.l.visible = on > 0.5;
            b.l.say(`${f1(stripe(LAS[i][1]))} mm`);
            if (p === "laser" && on > 0 && S.bd !== i && on < 0.3) {
              S.bd = i;
              c.sound.pop(520 + i * 160, 0.1, 1.2);
            }
          });
          beam.visible = lit > 0;
          beam.material.color.set(LAS[cur][2]);
          beam.position.set(0, 0.7, 2.5);
          W.set(0, 4.55 - cur * 1.4 - 0.7, -0.57 - 2.5);
          beam.scale.y = W.length();
          beam.quaternion.setFromUnitVectors(new T2.Vector3(0, 1, 0), W.normalize());
          if (p === "laser" && S.t > 9) {
            const s = Math.round(time);
            c.addRun({ k: "duck", n: s });
            c.win({ duck: 1, s });
          }
        }
        if (S.k === "bat") {
          const air = med === "air";
          dim = p === "snap" || p === "done" ? 0.25 : 0.7;
          reveal += ((p === "snap" || p === "done" ? 1 : 0) - reveal) * damp(7, dt);
          bat.g.visible = air;
          dol.g.visible = !air;
          bat.g.scale.setScalar(1.25);
          bat.g.position.set(X0 - 0.75, 2.2 + Math.sin(t * 2.2) * 0.06, 0);
          bat.tick(t);
          dol.g.position.set(X0 - 0.95, 2.72 + Math.sin(t * 1.6) * 0.06, 0);
          dol.tick(t);
          aqua.material.uniforms.t.value = t;
          const ak = aqua.material.uniforms.k;
          ak.value += ((air ? 0 : 1) - ak.value) * damp(3, dt);
          const m = air ? moth : fish;
          moth.g.visible = air && reveal > 0.03;
          fish.g.visible = !air && reveal > 0.03;
          const won = p === "snap" && S.e <= 0.35;
          m.g.position.set(X0 + md + (won ? Math.sin(t * 9) * 0.08 : 0), 2.72 + Math.sin(t * 3) * 0.05, 0);
          m.g.scale.setScalar(Math.max(0.01, reveal));
          m.tick(t);
          if (S.nt !== void 0 && p === "place") {
            const d = S.nt - nx;
            nx += Math.sign(d) * Math.min(Math.abs(d), dt * 5);
            if (Math.abs(d) < 0.01) {
              S.nt = void 0;
              snap();
            }
          }
          net.home.set(wx(X0 + nx), 0, 0);
          net.pos?.copy(net.home);
          nd.position.set(X0 + nx, 3.75, 0.2);
          nd.visible = p === "place" || p === "snap";
          nd.say(`${f1(nx)} m`);
          if (p === "ping") {
            ping += dt;
            const D = T1();
            for (let i = 0; i < 3; i++) {
              const u = ping - i * 0.16, r = u / D * md, hx = clamp2(1 - (r - 0.9) / 1.1, 0, 1);
              arcs.set(i, X0, 2.72, r, false, u > 0 ? hx * 0.9 : 0, air ? "#8fe3ff" : "#9dffe6");
              const v = ping - D - i * 0.16, rr = v / D * md, near = clamp2(1 - (md - rr - 0.9) / 1.1, 0, 1);
              arcs.set(3 + i, X0 + md, 2.72, rr, true, v > 0 && rr < md ? near * 0.9 : 0, "#ffd23f");
            }
            ms.say(`${f1(Math.min(echo(md, med), ping / D / 2 * echo(md, med)))} ms`);
            if (!S.chirp) {
              S.chirp = 1;
              c.sound.note?.(1500, 0.12, 1);
            }
            if (ping > D * 2 && !heard) {
              heard = true;
              c.sound.note?.(1500, 0.05, 1);
            }
            if (ping > D * 2 + 0.5) {
              S.chirp = 0;
              c.go(lvl === 0 ? "b4" : "place");
            }
          } else {
            for (let i = 0; i < 6; i++) arcs.set(i, 0, 0, 1, false, 0);
            ms.say(p === "call" ? "– ms" : `${f1(echo(md, med))} ms`);
          }
          if (p === "snap" && S.t > 3) {
            if (lvl < 4) {
              lvl++;
              newPing();
              c.go("call");
            } else {
              c.addRun({ k: "bat", n: got });
              c.win({ bat: 1, n: got });
            }
          }
          lk = L0.set(wx(X0 + (p === "place" || p === "snap" ? nx : 0)), 2.7 * sc, 0.4);
        }
        stage.dim += (dim - stage.dim) * damp(3.4, dt);
        return { look: p === "done" ? null : lk, wow: p === "nap" ? 0.4 : p === "snap" && S.e <= 0.35 ? 0.7 : 0 };
      },
      over: (r) => r.waves ? "You drum like a professional!" : r.duck ? `Five ponds in ${r.s} seconds!` : `${r.n} of 5 caught in the dark.`,
      after: (r) => r.waves ? [["Sleepy duck", "duck"], ["Hunting by echo", "bat"]] : r.duck ? [["Five new ponds", "duck"], ["Hunting by echo", "bat"]] : [["Hunt again", "bat"], ["Sleepy duck", "duck"]],
      next: [["Sleepy duck", "Find the calm spots", "duck", "duck"], ["Hunting by echo", "A bat and a dolphin", "bat", "bat"], ["What is a wave?", "The water stays here", "film"]],
      card: (r) => r.waves ? { big: "30 cm/s", n: 30, unit: "", label: "however fast you drum", say: S.a1 && S.a2 ? "You knew both answers." : "Length times beats gives the speed.", bars: [[2, "#8fd6f0"], [3, "#3f9be0"], [5.5, "#1f5fc4"]].map(([q, h], i) => ({ name: `${q} beats per second`, v: wave(q).l, text: `${f1(wave(q).l)} cm`, fill: h, main: !i })), ask: ASK[0] } : r.duck ? { n: r.s, unit: "s", label: "for five ponds", say: ((b) => b && r.s <= b ? "The best time in this class!" : `The best time in this class: ${b} s.`)(c.best("duck", true)), bars: LAS.map(([n, nm, h], i) => ({ name: `Laser: ${n.toLowerCase()}`, v: stripe(nm), text: `${f1(stripe(nm))} mm`, fill: h, main: !i })), ask: ASK[1] } : { n: r.n, unit: "", label: "of 5 caught", say: r.n === 5 ? "You hunt like a bat!" : "There and back: always halve the time.", bars: errs.map((e, i) => ({ name: `${i < 3 ? "Moth" : "Fish"} ${i + 1}`, v: Math.max(0.1, e), text: `${f1(e)} m`, fill: e <= 0.35 ? "#3fd98a" : "#ff7a5a", main: i === 0 })), ask: ASK[2] },
      stats: () => wv() ? tr.S[1].on ? [[`${lvl + 1} / 5`, "pond"], [`${Math.round(here().k * 100)} %`, "waves here"], [`${Math.round(time)} s`, "time"]] : [[`${f} Hz`, "beats per second"], [`${f1(w.l)} cm`, "wave length"], [`${Math.round(w.v)} cm/s`, "speed"]] : S.k === "laser" ? [["0.1 mm", "between the slits"], ["2 m", "to the wall"], [`${Math.round(time)} s`, "time"]] : [[`${got} / 5`, "caught"], [S.phase === "call" || S.phase === "ping" ? "–" : `${f1(echo(md, med))} ms`, "echo after"], [`${SOUND[med]} m/s`, "speed of sound"]],
      chartEmpty: "Every sleepy duck lands here.",
      row: (r) => r.k === "duck" ? ["Five ponds", `${r.n} s`, 5e3 / Math.max(50, r.n), "#ffd23f"] : r.k === "bat" ? ["Hunting by echo", `${r.n} / 5`, r.n * 20, "#8a62b8"] : ["Drumming frogs", "✓", 100, "#5fc9ec"],
      debug: { hz: setf, spot: () => {
        const n = 40;
        let b = null;
        for (let i = 0; i < n; i++) for (let j = 0; j < 90; j++) {
          const x = i * 0.1, y = -2.2 + j * 0.05, m = meet(x, y, Pn.S, w.l), e = Pn.kind === "sleep" ? m.k : m.d > w.l * 0.6 ? 1 - m.k : 1;
          if (!b || e < b[0]) b = [e, x, y];
        }
        dk = [b[1], b[2]];
        S.goto = null;
      }, net: (v) => {
        nx = v === void 0 ? md : v;
        snap();
      }, md: () => md }
    };
  }
});
export {
  ripple_lab_default as default
};
