// app/labs/nylon-lab.js
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { makePour } from "../core/pour.js";
import { makeBeaker } from "../core/kit.js";
import { label } from "../core/rice.js";

// app/core/polymer.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, clearGlass, print, write, FONT } from "../core/kit.js";
import { LUM } from "../core/stage.js";
import { FBM } from "../core/blaze.js";
import { makeFilm } from "../core/filmkit.js";
import { fuse } from "../core/fuse.js";
var OUT = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
var M4 = new T.Matrix4();
var BR = 1.55;
var Y0 = 0.14;
var SKIN = 1.55;
var TOPL = 2.75;
var steel = new T.MeshStandardMaterial({ color: "#cfd6dc", metalness: 0.95, roughness: 0.24, envMapIntensity: 1.2 });
function makeVat(stage) {
  const g = new T.Group(), low = stage.quality > 1, seg = low ? 44 : 68, gl = new T.Mesh(turned([[0, 0.01], [BR + 0.06, 0.01, 0.16], [BR + 0.06, 3.3], [BR + 0.12, 3.38], [BR, 3.38], [BR, 0.16, 0.12], [0, 0.12]], seg), clearGlass());
  gl.renderOrder = 24;
  g.add(gl);
  const U = { time: { value: 0 }, lum: LUM, a: { value: 0 }, k: { value: 0 }, pull: { value: 0 }, left: { value: 1 } };
  const liq = (r, col, op) => {
    const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, seg).translate(0, 0.5, 0), new T.MeshPhysicalMaterial({ color: col, roughness: 0.03, clearcoat: 1, transparent: true, opacity: op, envMapIntensity: 1.5, emissive: col, emissiveIntensity: 0.1 }));
    m.castShadow = false;
    m.position.y = Y0;
    g.add(m);
    return m;
  }, low1 = liq(BR - 0.03, "#ff4fa0", 0.74), top1 = liq(BR - 0.035, "#e6f3f0", 0.26);
  low1.renderOrder = 8;
  top1.renderOrder = 12;
  const skin = new T.Mesh(new T.RingGeometry(1e-3, BR - 0.04, seg, low ? 14 : 26).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: U, transparent: true, side: T.DoubleSide, depthWrite: false, vertexShader: `uniform float pull,time;varying vec3 o,w;varying float t;void main(){vec3 p=position;float r=length(p.xz);float h=pull*1.45*exp(-r*7.)+pull*.10*exp(-r*2.2);p.y+=h+.012*sin(r*9.-time*3.)*(1.-pull*.5);t=h;o=position;vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`, fragmentShader: `varying vec3 o,w;varying float t;uniform float time,k,pull;uniform vec3 lum;${FBM}void main(){float r=length(o.xz),a=atan(o.z,o.x);vec2 q=o.xz*1.7;float f=fb(q+vec2(fb(q*1.3-time*.10),fb(q+7.+time*.08))*1.7);float fold=pow(1.-abs(fb(vec2(a*2.4,r*2.6+time*pull*1.6)+f)-.5)*2.,5.);float iri=f*5.+r*1.8+time*.15;vec3 rb=.5+.5*cos(6.283*(iri*.42+vec3(0.,.33,.67)));vec3 c=mix(vec3(.96,.95,.98),rb,.42)*(.66+.46*f)+fold*.55;float al=clamp((.42+.45*f+fold*.4+t*1.4)*k,0.,.98);gl_FragColor=vec4(c*mix(vec3(1.),lum,.6),al);${OUT}}` }));
  skin.position.y = SKIN;
  skin.renderOrder = 10;
  skin.castShadow = false;
  g.add(skin);
  return { g, U, set(l, t) {
    low1.scale.y = Math.max(0.01, (SKIN - Y0) * l);
    low1.visible = l > 0.01;
    top1.position.y = Y0 + low1.scale.y;
    top1.scale.y = Math.max(0.01, (TOPL - SKIN) * t);
    top1.visible = t > 0.01;
  }, tone(left) {
    low1.material.color.set("#ff4fa0").lerp(new T.Color("#ffd9ea"), 1 - left);
  }, tick(dt) {
    U.time.value += dt * (calm ? 0.3 : 1);
  } };
}
function makeRope() {
  const U = { time: { value: 0 }, run: { value: 0 }, lum: LUM, thin: { value: 1 } }, N = 90, R = 9, geo = new T.BufferGeometry(), p = new Float32Array((N + 1) * (R + 1) * 3), nn = new Float32Array(p.length), uv = new Float32Array((N + 1) * (R + 1) * 2), id = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= R; j++) {
    const a = i * (R + 1) + j;
    uv[a * 2] = i / N;
    uv[a * 2 + 1] = j / R;
    if (i < N && j < R) {
      const b = a + R + 1;
      id.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  geo.setAttribute("position", new T.BufferAttribute(p, 3));
  geo.setAttribute("normal", new T.BufferAttribute(nn, 3));
  geo.setAttribute("uv", new T.BufferAttribute(uv, 2));
  geo.setIndex(id);
  const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: "varying vec2 u;varying vec3 n,w;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `varying vec2 u;varying vec3 n,w;uniform float run,thin;uniform vec3 lum;${FBM}void main(){vec3 v=normalize(cameraPosition-w),N=normalize(n);if(dot(N,v)<0.)N=-N;float s=u.x*46.-run*7.;float tw=sin(s+u.y*6.283*1.)*.5+.5;float f=fb(vec2(s*.6,u.y*7.));float l=.50+.60*max(dot(N,normalize(vec3(-.6,.7,.5))),0.);vec3 c=mix(vec3(.86,.88,.93),vec3(1.),tw)*(.70+.35*f)*l;c+=pow(max(dot(reflect(-v,N),normalize(vec3(-.6,.7,.5))),0.),26.)*.8;c=mix(c,vec3(1.,.45,.35),(1.-thin)*.45);gl_FragColor=vec4(c*lum,1.);${OUT}}` }));
  m.frustumCulled = false;
  m.castShadow = true;
  m.userData.fit = false;
  const A = V(), B = V(), D = V(), X = V(), Y = V(), Z = V(0, 0, 1);
  return { m, U, draw(at, rad) {
    const n = geo.attributes;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      at(u, A);
      at(Math.min(1, u + 8e-3), B);
      if (u > 0.99) {
        at(u - 8e-3, X);
        D.subVectors(A, X);
      } else D.subVectors(B, A);
      D.normalize();
      X.crossVectors(D, Z).normalize();
      Y.crossVectors(D, X);
      const r = rad(u);
      for (let j = 0; j <= R; j++) {
        const a = j / R * 6.28319, e = (i * (R + 1) + j) * 3, c = Math.cos(a), s = Math.sin(a);
        nn[e] = X.x * c + Y.x * s;
        nn[e + 1] = X.y * c + Y.y * s;
        nn[e + 2] = X.z * c + Y.z * s;
        p[e] = A.x + nn[e] * r;
        p[e + 1] = A.y + nn[e + 1] * r;
        p[e + 2] = A.z + nn[e + 2] * r;
      }
    }
    n.position.needsUpdate = n.normal.needsUpdate = true;
  } };
}
function makeSpool() {
  const g = new T.Group(), CY = 3.2;
  for (const s of [-1, 1]) {
    const b = mesh(box(0.2, CY + 0.1, 0.5, 0.06), paint("#8a5a32", { roughness: 0.45, clearcoat: 0.4 }), 0, CY / 2, s * 0.98, g);
    void b;
  }
  mesh(box(1.9, 0.24, 2.7, 0.08), paint("#8a5a32", { roughness: 0.45, clearcoat: 0.4 }), 0, 0.12, 0, g);
  const w = new T.Group();
  w.position.y = CY;
  g.add(w);
  const rot = (o) => {
    o.rotation.x = Math.PI / 2;
    return o;
  }, side = () => {
    const s = new T.Shape();
    s.absarc(0, 0, 1.28, 0, Math.PI * 2);
    for (let i = 0; i < 6; i++) {
      const h = new T.Path(), a = i / 6 * 6.2832;
      h.absarc(Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0.25, 0, Math.PI * 2, true);
      s.holes.push(h);
    }
    return new T.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 40 });
  }, sg = side(), sm = paint("#1b5fa8", { roughness: 0.3, clearcoat: 0.9 });
  for (const z of [-0.72, 0.62]) mesh(sg, sm, 0, 0, z, w);
  rot(mesh(new T.CylinderGeometry(0.46, 0.46, 1.3, 40), paint("#f2c14e", { roughness: 0.35, clearcoat: 0.6 }), 0, 0, 0, w));
  const U = { map: null }, rope = rot(mesh(new T.CylinderGeometry(1, 1, 1.24, 64, 1), new T.MeshPhysicalMaterial({ color: "#f4f5f9", roughness: 0.32, clearcoat: 0.7, bumpScale: 3, map: print(64, 512, (c, W, H) => {
    for (let i = 0; i < 26; i++) {
      const y = i / 26 * H, q = c.createLinearGradient(0, y, 0, y + H / 26);
      q.addColorStop(0, "#aeb6c6");
      q.addColorStop(0.35, "#ffffff");
      q.addColorStop(0.7, "#e8ebf2");
      q.addColorStop(1, "#9aa3b6");
      c.fillStyle = q;
      c.fillRect(0, y, W, H / 26 + 1);
    }
  }) }), 0, 0, 0, w));
  void U;
  const cr = new T.Group();
  w.add(cr);
  rot(mesh(new T.CylinderGeometry(0.12, 0.12, 0.8, 20), steel, 0, 0, 1.2, cr));
  mesh(box(1.12, 0.2, 0.12, 0.05), steel, 0.48, 0, 1.55, cr);
  rot(mesh(new T.CylinderGeometry(0.15, 0.15, 0.62, 24), paint("#e5332a", { roughness: 0.3, clearcoat: 1 }), 0.95, 0, 1.92, cr));
  g.userData = { mouth: CY, hit: [1.5, 5], cy: CY };
  let r = 0.47;
  return { g, CY, get r() {
    return r;
  }, turn(a) {
    w.rotation.z = a;
  }, wind(m) {
    r = Math.sqrt(0.47 * 0.47 + m * 0.0125);
    rope.scale.set(r, 1, r);
    rope.visible = m > 0.02;
  } };
}
function makeGuide() {
  const g = new T.Group(), w = new T.Group();
  mesh(turned([[0, 0], [0.62, 0, 0.05], [0.62, 0.12, 0.05], [0.12, 0.2], [0.09, 0.3], [0, 0.3]], 40), paint("#3b444e", { roughness: 0.4, clearcoat: 0.4 }), 0, 0, -2, g);
  mesh(new T.CylinderGeometry(0.07, 0.07, 5.5, 16), steel, 0, 2.75, -2, g);
  mesh(new T.CylinderGeometry(0.06, 0.06, 2.1, 14).rotateX(Math.PI / 2), steel, 0, 5.35, -0.98, g);
  g.add(w);
  w.position.set(0, 5.35, 0);
  mesh(turned([[0.1, -0.14], [0.42, -0.14, 0.03], [0.42, -0.09], [0.3, -0.03], [0.3, 0.03], [0.42, 0.09], [0.42, 0.14, 0.03], [0.1, 0.14]], 48), paint("#f2c14e", { roughness: 0.3, clearcoat: 0.8 }), 0, 0, 0, w).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) mesh(new T.SphereGeometry(0.05, 12, 8), steel, Math.cos(i * 2.09) * 0.2, Math.sin(i * 2.09) * 0.2, 0.16, w);
  return { g, w };
}
function makeEye() {
  const g = new T.Group(), U = { h: { value: 1 }, run: { value: 0 }, torn: { value: 0 } };
  mesh(new T.TorusGeometry(1.16, 0.11, 16, 72), new T.MeshStandardMaterial({ color: "#d9a441", metalness: 0.95, roughness: 0.2 }), 0, 0, 0, g);
  const f = mesh(new T.CircleGeometry(1.1, 64), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 p;uniform float h,run,torn;${FBM}void main(){float R=.13+.42*h;vec2 q=p;float s=q.y*3.-run*3.;float ed=(fb(vec2(s*1.3,3.))-.5)*.14+(fb(vec2(s*5.,9.))-.5)*.05;float x=(q.x+ed)/R;float gap=torn*smoothstep(.55,.0,abs(q.y));vec3 bg=mix(vec3(.06,.13,.24),vec3(.02,.05,.12),length(p));vec3 c=bg;float in_=smoothstep(1.,.94,abs(x))*(1.-smoothstep(.3,.5,gap+fb(vec2(q.x*16.,q.y*3.))*.5*torn));float th=0.;for(int i=0;i<5;i++){float k=float(i);float cx=sin(s*2.1+k*1.257)*.72;float d=abs(x-cx)/.34;th=max(th,(1.-d*d)*(.62+.38*cos(s*2.1+k*1.257)));}vec3 rp=mix(vec3(.50,.56,.70),vec3(1.),clamp(th,0.,1.));rp*=.62+.38*sqrt(max(0.,1.-x*x));rp=mix(rp,rp*vec3(1.,.42,.34),smoothstep(.52,.26,h));c=mix(c,rp,in_);c+=vec3(1.)*smoothstep(.10,.0,abs(length(p-vec2(-.35,.4))-.35))*0.;gl_FragColor=vec4(c,1.);${OUT}}` }), 0, 0, 0, g);
  f.castShadow = false;
  mesh(new T.CircleGeometry(1.2, 48).rotateY(Math.PI), paint("#8a5a32"), 0, 0, -0.06, g);
  return { g, U };
}
var HANDS = { a: ["#2f62e0", "#2f62e0"], b: ["#e2362f", "#e2362f"], s: ["#2f62e0", ""], z: ["#e2362f", ""] };
function makeLink(k) {
  const g = new T.Group(), D = HANDS[k], body = paint(k === "a" ? "#5c6672" : k === "b" ? "#3e4650" : "#8d6b52", { roughness: 0.3, clearcoat: 0.8 }), n = k === "a" ? 5 : 4, sp = new T.SphereGeometry(1, 18, 12);
  for (let i = 0; i < n; i++) mesh(sp, body, (i - (n - 1) / 2) * 0.22, i % 2 ? 0.06 : -0.06, 0, g).scale.setScalar(0.165);
  [-1, 1].forEach((s, i) => {
    if (D[i]) mesh(sp, new T.MeshPhysicalMaterial({ color: D[i], roughness: 0.2, clearcoat: 1, emissive: D[i], emissiveIntensity: 0.25 }), s * ((n - 1) / 2 * 0.22 + 0.24), 0, 0, g).scale.setScalar(0.2);
    else mesh(box(0.1, 0.34, 0.34, 0.03), paint("#20262e"), s * ((n - 1) / 2 * 0.22 + 0.17), 0, 0, g);
  });
  g.userData = { mouth: 0.5, hit: [0.75, 1] };
  return fuse(g);
}
var createNylonFilm = makeFilm([0.1, 0.12, 0.26], (d) => {
  const { put, say, fade, step, u, t, tall, seed, mix: mix3, clamp: clamp3 } = d, S = tall ? 0.8 : 1, N = "#2f62e0", O = "#e2362f", C = "#6a7280", H = "#ffffff", L = "#3fc46a", link = (x, y, k, r = 0.15, w = 0) => {
    const n = k ? 4 : 5, D0 = r * 1.5;
    for (let i = 0; i < n; i++) put(x + (i - (n - 1) / 2) * D0, y + (i % 2 ? 1 : -1) * r * 0.45 + Math.sin(t * 2 + w + i) * r * 0.2, 0, r, C, "Carbon");
    for (const s of [-1, 1]) put(x + s * ((n - 1) / 2 * D0 + r * 1.7), y, 0, r * 1.2, k ? O : N, k ? "Red hand" : "Blue hand");
  };
  if (step === 0) {
    const X = tall ? 0 : 2, Y = tall ? 1.1 : 0.3;
    link(-X, Y, 0, 0.22);
    link(X, tall ? -1.1 : Y, 1, 0.22, 2);
    say(0, ["Two hands", "blue on both ends"], -X, Y - 1 + (tall ? 0.1 : -0.6), true, S * 0.9);
    say(1, ["Two hands", "red on both ends"], X, (tall ? -1.1 : Y) - 1 + (tall ? 0.1 : -0.6), true, S * 0.9);
  }
  if (step === 1) {
    const k = fade(u - 1, 1.6), r = tall ? 0.13 : 0.2, W = r * 5.9;
    link(mix3(-W * 1.3, -W * 0.78, k), 0.3, 0, r);
    link(mix3(W * 1.25, W * 0.7, k), 0.3, 1, r, 2);
    if (k > 0.9) {
      const q = fade(u - 2.7, 2);
      put(q * 1.2, 0.3 + q * 2, 0.2, 0.14, H, "Hydrogen");
      put(q * 1.2 + 0.26, 0.3 + q * 2.1, 0.2, 0.22, L, "Chlorine");
    }
    say(0, k > 0.9 ? ["They hold on", "HCl is left over"] : "Blue likes red", 0, -1.9);
  }
  if (step === 2) {
    const n = Math.min(tall ? 4 : 6, 1 + Math.floor(u * 1.2)), r = tall ? 0.085 : 0.125, W = r * 9;
    for (let i = 0; i < n; i++) link((i - (tall ? 1.5 : 2.5)) * W * 0.93, 0.3 + Math.sin(t * 1.4 + i) * 0.1, i % 2, r, i);
    say(0, ["Blue, red, blue, red", "thousands in one chain"], 0, -1.6);
  }
  if (step === 3) {
    for (let i = 0; i < 130; i++) {
      const y = i < 65, a = seed(i) - 0.5;
      put(a * 5 * S, (y ? 1.4 : -1.4) + (seed(i + 9) - 0.5) * 2 + Math.sin(t + i) * 0.06, 0, 0.11, y ? "#dfe8ee" : "#ff6fb0", y ? "Oil" : "Water");
    }
    for (let i = 0; i < 34; i++) put((i / 33 - 0.5) * 5.4 * S, 0.02 + Math.sin(i * 1.3 + t) * 0.05, 0.4, 0.1, H, "Nylon");
    say(0, "red hands in the oil", 0, 2.9, true, S);
    say(1, "blue hands in the water", 0, -3.1, true, S);
  }
  if (step === 4) {
    const k = fade(u - 1.5, 3);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 26; i++) {
      const x = (i / 25 - 0.5) * mix3(3.2, tall ? 4.4 : 7.2, k), y0 = (j - 2) * mix3(0.62, 0.42, k);
      put(x + (1 - k) * Math.sin(i * 1.9 + j * 5) * 0.35, y0 + 0.2 + (1 - k) * Math.sin(i * 1.1 + j * 3) * 0.75, (1 - k) * Math.cos(i * 1.7 + j) * 0.4, 0.1, i % 5 === 0 ? N : i % 5 === 1 ? O : C, "Nylon");
    }
    say(0, k > 0.8 ? ["Pulled", "side by side, very strong"] : ["A tangle", "weak"], 0, -2.5);
  }
  if (step === 5) {
    const W = ["Stockings", "Climbing ropes", "Tooth brushes", "Parachutes"];
    const i = Math.floor(u / 1.7) % 4;
    for (let k = 0; k < 90; k++) {
      const a = k / 90 * 6.283 * 6 + t * 0.5, x = (k / 90 - 0.5) * (tall ? 4.4 : 7);
      for (const s of [0, 2.09, 4.19]) if (k % 3 === Math.round(s / 2.09)) put(x, 0.4 + Math.sin(a + s) * 0.5, Math.cos(a + s) * 0.5, 0.24, ["#f4f5f9", "#ffd34d", "#5fb0ff"][Math.round(s / 2.09)], "Rope");
    }
    say(0, W[i], 0, -1.8, true, 1.2);
  }
});

// app/labs/nylon-lab.js
var { start, pull, best, MARKS, RACE } = /* @__PURE__ */ (() => {
  const LONG = 40, RACE2 = 30, TEAR = 0.2;
  const start2 = () => ({ h: 1, left: 1, m: 0, thick: 1 });
  function pull2(s, v, dt) {
    const grow = 0.95 * Math.sqrt(Math.max(0, s.left));
    s.h = Math.min(1.25, s.h + (grow * (1.25 - s.h) - 1.15 * v * s.h) * dt);
    const dm = v * dt * Math.min(1, s.left * 30);
    s.m += dm;
    s.left = Math.max(0, s.left - dm * (0.35 + 0.65 * s.h) / LONG);
    s.thick += (s.h - s.thick) * Math.min(1, dt * 3);
    s.torn = s.h < TEAR || s.left < 2e-3;
    return s;
  }
  const best2 = (s) => {
    const g = 0.95 * Math.sqrt(s.left);
    return Math.max(0, g * (1.25 - 0.34) / (1.15 * 0.34));
  };
  const MARKS2 = [[2, "one door high"], [5, "one giraffe high"], [9, "one classroom long"], [15, "one basketball court wide"], [28, "one basketball court long"], [50, "one Olympic pool long"]];
  return { start: start2, pull: pull2, best: best2, MARKS: MARKS2, RACE: RACE2 };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>Small molecules with two hands can hold on to each other in a row. Thousands in a row are a plastic.</p></div>
<div><h3>How the rounds work</h3><p><b>The skin:</b> pour the second liquid gently on top. Where they meet, nylon forms. Pull it up and wind it on.</p><p><b>The long rope:</b> ${RACE} seconds. The skin grows back only so fast, and slower and slower, because the liquids are used up. Watch the round window: a red rope is about to tear.</p><p><b>The chain:</b> put link after link together. Blue holds only red. A link with one hand ends the chain.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Slow and fast.</b> Compare the thickness of the rope at both speeds.</li><li><b>Stop for a moment.</b> What happens to the skin?</li><li><b>Think of a link with three hands.</b> What would grow then? (A net: a plastic that does not melt.)</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does nylon form only between the liquids?</li><li>Why does a link need two hands?</li><li>Which things around you are made of long chains? (Paper, wool, hair and wood too.)</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Only the teacher, with gloves, goggles and a fume hood: the acid chloride burns the skin and gives off hydrogen chloride. The fresh rope is hollow and full of liquid. Do not touch it before it has been washed well. Collect the leftovers.</p></div>
<div><h3>Where it fits</h3><p>Grades 9 to 11: polymers and plastics (NGSS HS-PS2-6). In Georgia: grade 9 and the national exam, high-molecular compounds.</p></div>
<div><h3>What is real and what is simplified</h3><p>This is the real “nylon rope trick” with a diamine in pink water and an acid chloride in a light solvent. The pink comes from an indicator. The speed of the skin is a simple model. In class one glass gives several metres. Here everything is bigger, so it gives more.</p></div>`;
var LEARNED = ["Long chains are made of small links with two hands.", "Nylon forms only where the two liquids meet.", "Pulling lines the chains up and makes them strong."];
var ASK = [
  { q: "Why does the rope grow again when you pull it away?", right: "The two liquids meet again", wrong: ["The rope grows like a plant", "The glass gives more nylon"], why: "The skin kept them apart. Take it away, and they touch and react again." },
  { q: "A molecule has only one hand. What happens when it joins the chain?", right: "The chain ends there", wrong: ["The chain grows faster", "The chain becomes a ring"], why: "It holds on with its only hand. There is none left for the next one." },
  { q: "Which of these is made of long chains, too?", right: "Your hair", wrong: ["Table salt", "A glass of water"], why: "Hair is protein: long chains of amino acids. Salt is made of ions, water of single small molecules." }
];
var TURN = 2;
var MID = { x: 0, z: 0, top: 4.2, r: 1.3, bottom: () => 2, label: "the crank" };
var SLOT = [0, 1, 2];
var LINKS = ["a", "b", "s", "z"];
var nylon_lab_default = kitLab({
  id: "nylon",
  title: "Nylon rope",
  blurb: "Two clear liquids. Pull an endless rope out of the middle!",
  topic: "Polymers and plastics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createNylonFilm, at: [7, 14, 21, 28, 36], end: 44, captions: [[0, "Two kinds of small molecules. Each one has two hands, one at every end."], [7, "Blue holds red. When they join, a little hydrogen chloride is left over."], [14, "Both still have a free hand. So it goes on and on: thousands of links in one chain. That is a polymer."], [21, "One kind swims in the water, the other in the oily liquid above. They can only meet in the middle. There the skin grows."], [28, "Pull, and the tangled chains line up. Side by side they hold on to each other, and the thread becomes strong."], [36, "Nylon is in stockings, ropes, brushes and parachutes. All of them are chains of small links."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, vat = makeVat(stage), rope = makeRope(), spool = makeSpool(), eye = makeEye(), guide = makeGuide(), pour = makePour(group), fx = createBlaze(group, stage, { flames: 1, sparks: 60, puffs: 24, drops: 60 }), meter = label(0.95, 520, 84), tag = label(0.74, 760, 92), L0 = V2(), A = V2(), B = V2(), P = [V2(), V2(), V2(), V2(), V2(), V2()];
    group.add(vat.g, rope.m, eye.g, guide.g, meter, tag);
    spool.g.rotation.y = -0.55;
    H.add("crank", spool.g, { kind: "turn", name: "Turn the crank", cy: spool.CY });
    H.add("jug", makeBeaker({ label: "2", color: "#1f9d61", fill: "#e6f3f0", dense: 0.12, scale: 1.35, turn: 0 }), { kind: "drop", name: "Second liquid", ask: false });
    for (const i of SLOT) for (const k of LINKS) H.add(k + i, (() => {
      const q = new vat.g.constructor(), m = makeLink(k);
      m.scale.setScalar(1.35);
      m.position.y = 0.5;
      q.add(m);
      q.userData = { mouth: 1.1, hit: [1, 1.2] };
      return q;
    })(), { kind: "tap", name: k === "a" ? "Two blue hands" : k === "b" ? "Two red hands" : "Only one hand" });
    const chain = Array.from({ length: 60 }, () => {
      const q = { a: makeLink("a"), b: makeLink("b") };
      for (const k in q) {
        q[k].visible = false;
        q[k].userData.fit = false;
        group.add(q[k]);
      }
      return q;
    });
    let s = start(), fill = 0, up = 0, ang = 0, v = 0, turned0 = 0, clock = 0, torn = 0, auto = 0, asks = 0, tray = ["a", "b", "a"], links = [], ctime = 0, stop = 0, mark = -1, scroll = 0;
    const game = () => S.mode === "chain", free = () => S.mode === "rope", spot = { x: 0, z: 0, top: 3.6, r: 1.5, bottom: () => 2, label: "the glass" }, set = () => {
      const g = game();
      vat.g.visible = eye.g.visible = guide.g.visible = !g;
      rope.m.visible = !g && up > 0.01;
      tag.visible = meter.visible = !g && up >= 1;
      if (!g) chain.forEach((q) => {
        q.a.visible = q.b.visible = false;
      });
    };
    const fresh = () => {
      s = start();
      fill = up = v = torn = clock = auto = 0;
      mark = -1;
      vat.tone(1);
      spool.wind(0);
    }, spin = (d) => {
      if (S.phase !== "pull") return;
      ang -= d;
      const m = Math.abs(d) / 6.2832 * TURN;
      turned0 += m;
    }, push = () => {
      auto = 2.6;
      c.sound.pop(360, 0.06, 0.8);
    };
    const deal = () => {
      const need2 = !links.length ? null : links.length % 2 ? links[0] === "a" ? "b" : "a" : links[0];
      const L = [need2 || "a", need2 ? need2 === "a" ? "b" : "a" : "b", Math.random() < 0.5 ? "s" : "z"].sort(() => Math.random() - 0.5);
      tray = L;
    }, put = (k) => {
      if (S.phase !== "link") return;
      const need2 = !links.length ? null : links.length % 2 ? links[0] === "a" ? "b" : "a" : links[0];
      if (k === "s" || k === "z") {
        const hand = k === "s" ? "a" : "b";
        if (links.length && hand !== need2) {
          c.note("Blue does not hold blue, red does not hold red.");
          ctime += 1;
          c.sound.pop(180, 0.1, 0.7);
          return;
        }
        stop = 1;
        c.sound.pop(140, 0.2, 0.6);
        end();
        return;
      }
      if (need2 && k !== need2) {
        c.note("Blue does not hold blue, red does not hold red.");
        ctime += 1;
        c.sound.pop(180, 0.1, 0.7);
        return;
      }
      links.push(k);
      c.sound.note(330 * 2 ** (links.length % 13 / 12), 0.11, 0.8);
      fx.steam(c.narrow ? 1.4 : 2.2, 4.6, 0.6, 3, 0.3, 1.2, "#d8ffe4", 0.15);
      deal();
      c.relay();
      c.refresh();
    }, end = () => {
      c.addRun({ k: "chain", n: links.length });
      c.win({ n: links.length, chain: 1, stop }, links.length > 9 ? void 0 : false);
    };
    const finish = () => {
      c.addRun({ k: S.mode, n: Math.round(s.m * 10) / 10, t: torn ? 1 : 0 });
      c.win({ n: Math.round(s.m * 10) / 10, torn, rope: 1 }, s.m > 4 ? void 0 : false);
    }, need = () => !links.length ? tray.find((k) => k < "c") : links.length % 2 ? links[0] === "a" ? "b" : "a" : links[0];
    return {
      first: "rope",
      views: (m) => m === "chain" ? "chain" : "rope",
      modes: { rope() {
        fresh();
        set();
        c.go("bet");
      }, race() {
        fresh();
        fill = 1;
        set();
        c.go("grab");
      }, chain() {
        links = [];
        ctime = 0;
        stop = 0;
        deal();
        set();
        c.go("link");
      } },
      phases: {
        bet: { step: 1, enter: set, items: ["crank"], hint: "Pink water, and a clear liquid that floats on it. What happens where they meet?", buttons: [["A skin grows", c.bet("right", 1, "pour")], ["Foam rises", c.bet("right", 0, "pour")], ["Nothing", c.bet("right", 0, "pour")]] },
        pour: { step: 2, items: ["jug", "crank"], next: () => ({ key: "jug", to: spot }), hint: "Pour the second liquid on top, gently.", stuck: "Take the second liquid to the glass." },
        meet: { step: 2, quiet: true, items: ["crank"], hint: "Look at the middle: a skin!" },
        grab: { step: 3, items: ["crank"], enter: set, hint: "Take the skin with the round handle and pull it up.", stuck: "Drag the round handle upwards.", hand: { name: "Pull the skin up", a: () => [vat.g.position.x, 1.75], b: () => [vat.g.position.x, 4.7], z: 1.5, drag: 3, stay: true, move: (k) => {
          up = k;
        }, run: () => {
          up = 1;
          c.go("pull");
        } }, buttons: [["Pull it up", () => {
          c.sound.pop(520, 0.1, 1.2);
          c.go("lift");
        }, true]] },
        lift: { step: 3, items: ["crank"], quiet: true, enter: set, hint: "It does not end!" },
        pull: { step: 4, items: ["crank"], enter() {
          turned0 = 0;
          clock = 0;
          set();
        }, next: () => ({ key: "crank", to: MID, go: push }), hint: () => s.h < 0.42 ? "It gets thin. Slower!" : free() ? "Turn the crank. Not too fast!" : "As long as you can. Watch the rope!", buttons: () => [["Turn", push, "aid"], ...free() && s.m > 4 ? [["Cut it off", finish, true]] : []], stuck: "Turn the crank round and round." },
        tear: { quiet: true, items: ["crank"], hint: "Torn! It was too thin." },
        done: { items: () => game() ? [] : ["crank"] },
        link: { enter: set, items: () => SLOT.map((i) => tray[i] + i), next: () => {
          const k = need(), i = tray.indexOf(k);
          return { key: k + i, to: MID, go: () => put(k) };
        }, hint: () => links.length ? "Which link holds on? Quick!" : "Press a link with two hands to start.", stuck: "Press a link." }
      },
      targets: () => [spot],
      onDrop: () => {
        c.go("meet");
      },
      onTap: (i) => put(i.key[0]),
      onTurn: (i, d, au) => {
        if (au) push();
        else spin(d);
      },
      layout(n) {
        const x = n ? -1.35 : -2.7;
        vat.g.position.set(x, 0, n ? -0.4 : 0);
        vat.g.scale.setScalar(n ? 0.84 : 1);
        spot.x = x;
        spot.z = vat.g.position.z;
        const k = vat.g.scale.x, sx = n ? 1.75 : 1.9, sz = n ? 0.3 : 0;
        eye.g.position.set(n ? -1.4 : -6.4, n ? 7.3 : 3.6, n ? -1 : -0.2);
        eye.g.scale.setScalar(n ? 1 : 1.35);
        meter.position.set(sx, n ? 5.75 : 5.6, sz + 0.4);
        tag.position.set(sx, n ? 5.05 : 4.85, sz + 0.5);
        MID.x = sx;
        MID.z = sz;
        const top = 5.78;
        guide.g.position.set(x + 0.36, 0, vat.g.position.z);
        P[0].set(x, SKIN * k + 0.02, vat.g.position.z);
        P[1].set(x, (TOPL + 0.2) * k, vat.g.position.z);
        P[2].set(x + 0.02, top - 0.42, vat.g.position.z);
        P[3].set(x + 0.42, top + 0.02, vat.g.position.z);
        P[4].set(mix2(x, sx, 0.55), top - 0.75, mix2(vat.g.position.z, sz, 0.6));
        P[5].set(sx - 0.2, spool.CY + 0.6, sz);
        const items = {};
        if (game()) SLOT.forEach((i) => LINKS.forEach((q) => {
          items[q + i] = [(i - 1) * (n ? 2.4 : 3.1) - (n ? 0 : 1), n ? 2.6 : 2, 0.05];
        }));
        else {
          items.crank = [sx, sz];
          items.jug = n ? [2, 3.4] : [-5, 2.2];
        }
        return { items, elephant: game() ? n ? [0.55, 2.6, -2.8, -0.4] : [0.95, 6, -1, -0.45] : n ? [0.5, 3, -3, -0.4] : [0.98, 6, -0.9, -0.45], frame: game() ? { tall: n ? 8.6 : 6.4, wide: n ? 7.6 : 15.6, lift: n ? 3.6 : 2.8, z: 0 } : { tall: n ? 9.6 : 6.9, wide: n ? 7.4 : 16, lift: n ? 4.3 : 3, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        vat.tick(f);
        if (game()) {
          if (p === "link") {
            if (links.length) ctime += f;
            if (ctime >= RACE) end();
          }
          const W = c.narrow ? 1.35 : 1.62, x0 = c.narrow ? 1.2 : 1.9;
          scroll += (links.length - scroll) * damp2(7, f);
          chain.forEach((q, i) => {
            const j = links.length - 1 - i, k = links[j];
            q.a.visible = k === "a";
            q.b.visible = k === "b";
            if (!k) return;
            const m = q[k], u = scroll - 1 - j, X = x0 - u * W;
            m.position.set(X, 4.3 + Math.sin(t * 1.8 + j * 0.7) * 0.16 - 0.012 * u * u, 0.2 - Math.abs(u) * 0.05);
            m.rotation.z = Math.cos(t * 1.8 + j * 0.7) * 0.1 + 0.02 * u;
            m.scale.setScalar(clamp2(1.12 - u * 0.02, 0.4, 1.12) * (i ? 1 : 1 + 0.25 * Math.max(0, 1 - Math.abs(links.length - scroll) * 3)));
            m.visible = X > (c.narrow ? -4 : -9);
          });
          L0.set(2, 4.3, 0);
          return { look: L0 };
        }
        if (p === "bet" || p === "pour") {
          fill = 0;
          up = 0;
        }
        if (p === "meet") {
          fill = Math.min(1, fill + f / 2);
          if (fill < 1) {
            A.set(P[0].x + 1.5, 4.6, P[0].z + 0.3);
            B.set(P[0].x + 0.5, SKIN + (TOPL - SKIN) * fill, P[0].z + 0.2);
            pour.show(A, B, 0.1, "#dfeeea");
            c.sound.hiss(0.03, 1200);
          } else {
            pour.hide();
            c.sound.hiss(0, 900);
          }
          if (S.t > 4.4) c.go("grab");
        } else pour.hide();
        vat.set(1, fill);
        vat.U.k.value += ((fill > 0.25 ? clamp2(torn ? 0.8 : s.h, 0, 1) : 0) - vat.U.k.value) * damp2(1.4, f);
        if (p === "lift") {
          up = Math.min(1, up + f / 2.4);
          if (up >= 1) c.go("pull");
        }
        if (p === "pull") {
          if (auto > 0) {
            auto -= f;
            spin(-Math.min(best(s) * 0.8, 2) / TURN * 6.2832 * f);
          }
          const w = Math.min(5, turned0 / Math.max(f, 1e-3));
          turned0 = 0;
          v += (w - v) * damp2(w > v ? 7 : 4, f);
          if (v < 0.01) v = 0;
          pull(s, v, f);
          if (!free() && s.m > 0.05) clock += f;
          const mk = MARKS.filter((q) => s.m >= q[0]).length - 1;
          if (mk > mark) {
            mark = mk;
            c.sound.note(440 * 2 ** (mk / 6), 0.1, 1.2);
            fx.spark(spool.g.parent.position.x, 4.4, 1.2, 18, 3, "#ffd34d");
          }
          c.sound.hiss(Math.min(0.03, v * 0.012), 1800);
          const low = s.h < 0.42;
          if (low !== S.low) {
            S.low = low;
            c.refresh();
          }
          if (free() !== S.cut && s.m > 4 && free()) {
            S.cut = true;
            c.refresh();
          }
          if (s.torn) {
            torn = 1;
            v = 0;
            c.sound.crack?.(0.4);
            c.sound.pop(160, 0.2, 0.5);
            c.go("tear");
          } else if (!free() && clock >= RACE) finish();
          else if (free() && s.m > 12) finish();
        }
        if (p === "bet") S.cut = false;
        if (p === "tear" && S.t > 1.8) finish();
        if (p !== "pull") v = Math.max(0, v - f * 6);
        rope.U.run.value += v * f;
        eye.U.run.value += v * f * 0.9;
        eye.U.h.value += ((up > 0.5 ? clamp2(s.thick, 0.05, 1.1) : 1) - eye.U.h.value) * damp2(6, f);
        eye.U.torn.value += (torn - eye.U.torn.value) * damp2(9, f);
        rope.U.thin.value = clamp2((s.thick - 0.2) / 0.4, 0, 1);
        vat.U.pull.value = up * (torn ? Math.max(0, 1 - S.t * 3) : 1);
        spool.turn(ang);
        guide.w.rotation.z = -s.m * 2.2;
        spool.wind(s.m);
        vat.tone(s.left);
        rope.m.visible = up > 0.01 && !(torn && p === "done");
        const drop = torn ? clamp2(S.t * 1.4, 0, 1) : 0, hang = up, r0 = 0.055 + 0.075 * clamp2(s.thick, 0, 1.2);
        if (rope.m.visible) rope.draw((u, o) => {
          const w = (torn ? mix2(u, 0.55 + u * 0.45, 1) : u) * hang * 5, i = Math.min(4, w | 0), k = w - i, a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(5, i + 2)];
          const q = (A1, A2, A3, A4) => 0.5 * (2 * A2 + (A3 - A1) * k + (2 * A1 - 5 * A2 + 4 * A3 - A4) * k * k + (3 * A2 - A1 - 3 * A3 + A4) * k * k * k);
          o.set(q(a.x, b.x, d.x, e.x), q(a.y, b.y, d.y, e.y) - drop * (1 - u) * 2.2 + Math.sin(u * 9 - t * 5) * 0.02 * (1 + v), q(a.z, b.z, d.z, e.z));
        }, (u) => r0 * (1 + 1.6 * Math.exp(-u * 26)) * (torn && u < 0.08 ? u / 0.08 * 0.7 + 0.05 : 1));
        meter.say(`${s.m.toFixed(1)} m`);
        tag.say(mark >= 0 ? MARKS[mark][1] : "no rope yet");
        L0.set(spool.g.parent.position.x, 3.6, 0);
        return { look: p === "pull" ? L0 : p === "meet" ? P[0] : null, wow: p === "meet" && S.t > 2 || p === "lift" ? 0.6 : 0 };
      },
      over: (r) => r.chain ? r.stop ? `One hand only: the chain ends at ${r.n} links.` : `Time! ${r.n} links in one chain.` : r.torn ? `Torn after ${r.n} m.` : `${r.n} m of nylon!`,
      after: (r) => r.chain ? [["A new chain", "chain"], ["The long rope", "race"]] : [["The long rope", "race"], ["Build a chain", "chain"]],
      next: [["The long rope", `${RACE} seconds, how many metres?`, "race", "race"], ["Build a chain", "Link after link, blue and red", "chain", "chain"], ["How does it hold?", "Look at the hands", "film"]],
      card: (r) => r.chain ? { n: r.n, unit: "", label: "links in one chain", say: r.stop ? "A link with one hand ends every chain." : "Real nylon has hundreds of links in every chain.", bars: [{ name: "Yours", v: r.n, text: `${r.n}`, fill: "#5cc95a", main: true }, { name: "Real nylon", v: 100, text: "100 +", fill: "#5fb0ff" }], ask: ASK[1] } : { n: r.n, unit: "m", label: "of rope", say: r.torn ? "Too fast: the skin could not grow back." : mark >= 0 ? `About ${MARKS[mark][1]}.` : "Try to pull longer.", bars: [{ name: "Yours", v: r.n, text: `${r.n} m`, fill: "#5cc95a", main: true }, { name: "Best", v: Math.max(r.n, c.best("race") || 0), text: `${Math.max(r.n, c.best("race") || 0)} m`, fill: "#ffd34d" }], ask: ASK[asks++ % 2 * 2] },
      stats: () => game() ? [[`${links.length}`, "links"], [`${Math.max(0, RACE - ctime).toFixed(0)} s`, "left"], [c.best("chain") === null ? "–" : `${c.best("chain")}`, "longest"]] : [[`${s.m.toFixed(1)} m`, "rope"], [free() ? `${v.toFixed(1)} m/s` : `${Math.max(0, RACE - clock).toFixed(0)} s`, free() ? "speed" : "left"], [c.best("race") === null ? "–" : `${c.best("race")} m`, "longest"]],
      chartEmpty: "Every rope and every chain lands here.",
      row: (r) => r.k === "chain" ? ["Build a chain", `${r.n}`, r.n * 3, "#ff8ab8"] : [r.k === "race" ? "The long rope" : "Nylon rope", `${r.n} m`, r.n * 1.9, r.t ? "#ff7a6b" : "#5fb0ff"],
      debug: { spin, push, put, need, s: () => s, tray: () => tray, finish, rate(v0, dt) {
        spin(-v0 / TURN * 6.2832 * dt);
      } }
    };
  }
});
export {
  nylon_lab_default as default
};
