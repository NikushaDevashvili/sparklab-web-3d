// app/labs/bottle-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, box as box2, paint as paint2 } from "../core/kit.js";
import { makeDisplay } from "../core/circuit.js";
import { makeGraph } from "../core/graph.js";
import { label } from "../core/rice.js";

// app/core/bottle.js
import * as T from "three";
import { V, clamp, mix } from "../core/util.js";
import { mesh, paint, box, turned, clearGlass } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { FBM } from "../core/blaze.js";
import { LUM } from "../core/stage.js";
import { makeFrost } from "../core/heat.js";
import { makeFilm } from "../core/filmkit.js";
var steel = () => new T.MeshStandardMaterial({ color: "#dfe5ea", metalness: 1, roughness: 0.2 });
var dark = () => paint("#2b333c", { roughness: 0.35, clearcoat: 0.6 });
var M4 = new T.Matrix4();
var VS = "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
var OUT = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
var BR = 1.32;
var BY = 0.3;
function makeBottle() {
  const g = new T.Group(), s = new T.Group(), H = 4.9;
  mesh(turned([[0, 0], [1.7, 0, 0.08], [1.62, 0.26, 0.05], [0, 0.28]], 56), dark(), 0, 0, 0, s);
  g.add(fuse(s, {}));
  const gl = mesh(new T.CylinderGeometry(BR, BR, H, 64, 1, true).translate(0, H / 2, 0), clearGlass(), 0, BY, 0, g);
  gl.renderOrder = 12;
  gl.castShadow = false;
  for (const y of [BY + 0.04, BY + H]) mesh(new T.TorusGeometry(BR, 0.05, 10, 60).rotateX(Math.PI / 2), new T.MeshPhysicalMaterial({ color: "#dff2fb", transparent: true, opacity: 0.7, roughness: 0.05, clearcoat: 1 }), 0, y, 0, g);
  const p = new T.Group();
  g.add(p);
  mesh(new T.CylinderGeometry(BR - 0.04, BR - 0.04, 0.26, 56), paint("#e2473f", { roughness: 0.4, clearcoat: 0.8 }), 0, 0.13, 0, p);
  for (const y of [0.06, 0.2]) mesh(new T.TorusGeometry(BR - 0.035, 0.025, 8, 56).rotateX(Math.PI / 2), dark(), 0, y, 0, p);
  mesh(new T.CylinderGeometry(0.09, 0.09, 1.9, 18), steel(), 0, 1.15, 0, p);
  mesh(new T.CylinderGeometry(0.13, 0.13, 1.7, 20).rotateZ(Math.PI / 2), paint("#ffd23f", { clearcoat: 1 }), 0, 2.12, 0, p);
  const w = mesh(new T.CylinderGeometry(BR - 0.05, BR - 0.05, 0.34, 56).translate(0, 0.17, 0), new T.MeshPhysicalMaterial({ color: "#3fb4f0", transparent: true, opacity: 0.75, roughness: 0.03, clearcoat: 1 }), 0, BY + 0.02, 0, g);
  w.renderOrder = 6;
  w.castShadow = false;
  const U = { k: { value: 0 }, sm: { value: 0 }, t: { value: 0 }, h: { value: 3 }, lum: LUM }, c = mesh(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: VS, fragmentShader: `varying vec2 u;uniform float k,sm,t,h;uniform vec3 lum;${FBM}void main(){vec2 p=vec2((u.x-.5)*2.6,u.y*h);float w=fb(p*1.1+vec2(t*.10,-t*.05));vec2 q=p+vec2(w,fb(p*1.3-t*.07))*1.1;float a=fb(q*1.5+vec2(0.,t*.09)),b=fb(q*3.4-vec2(t*.12,0.));float d=smoothstep(.62-k*.68,.98-k*.58,a*.72+b*.42);float e=smoothstep(1.,.80,abs(u.x-.5)*2.)*smoothstep(0.,.05,u.y)*smoothstep(1.,.93,u.y);float a2=fb(q*1.5+vec2(-.30,.38)+vec2(0.,t*.09)),b2=fb(q*3.4+vec2(-.35,.45)-vec2(t*.12,0.));float l=.60+2.6*(a-a2)+1.3*(b-b2)+.25*(u.y-.5);vec3 c=mix(vec3(.36,.46,.62),vec3(.98,.99,1.),clamp(l,0.,1.));float ds=smoothstep(.45,.9,a)*sm*.35;gl_FragColor=vec4(mix(c,vec3(.55,.57,.62),ds/(ds+d*k+.001)*.8)*mix(lum,vec3(1.),.25),(max(d*min(1.,k*1.35),ds))*e*.96);${OUT}}` }), 0, BY + 0.03, 0.35, g);
  c.renderOrder = 8;
  c.castShadow = false;
  c.userData.fit = false;
  return { g, U, piston: p, set(y) {
    p.position.y = BY + y;
    c.scale.set(BR * 1.94, y, 1);
    U.h.value = y;
  }, pool(on) {
    w.visible = on;
  } };
}
function makeCupW() {
  const g = new T.Group();
  mesh(turned([[0, 0.02], [0.36, 0.02, 0.04], [0.46, 0.95, 0.02], [0.42, 0.95], [0.33, 0.08], [0, 0.08]], 36), new T.MeshPhysicalMaterial({ color: "#e6f6fd", transparent: true, opacity: 0.45, roughness: 0.04, clearcoat: 1 }), 0, 0, 0, g);
  const w = mesh(new T.CylinderGeometry(0.4, 0.34, 0.62, 34), new T.MeshPhysicalMaterial({ color: "#3fb4f0", roughness: 0.04, clearcoat: 1 }), 0, 0.4, 0, g);
  w.castShadow = false;
  g.userData = { mouth: 0.95, hit: [1.1, 1.2] };
  return g;
}
function makeSmoker() {
  const g = new T.Group();
  mesh(turned([[0, 0], [0.42, 0, 0.04], [0.36, 0.16, 0.03], [0.1, 0.2], [0, 0.2]], 30), paint("#8a5cc4", { clearcoat: 0.8 }), 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.035, 0.035, 1, 10), paint("#8a5a34"), 0, 0.65, 0, g);
  const e = mesh(new T.SphereGeometry(0.055, 12, 10), new T.MeshBasicMaterial({ color: "#ff5a1a", toneMapped: false }), 0, 1.17, 0, g);
  e.castShadow = false;
  g.userData = { mouth: 1.1, hit: [1, 1.4] };
  return g;
}
function makeColdGlass() {
  const g = new T.Group(), R = 1.05, H = 3.2;
  mesh(turned([[0, 0.02], [R - 0.12, 0.02, 0.05], [R, H, 0.02], [R - 0.06, H], [R - 0.18, 0.16], [0, 0.16]], 60), new T.MeshPhysicalMaterial({ color: "#eaf8ff", transparent: true, opacity: 0.13, roughness: 0.03, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), 0, 0, 0, g).renderOrder = 10;
  const d = mesh(new T.CylinderGeometry(R - 0.09, R - 0.19, 2.45, 56).translate(0, 1.4, 0), new T.MeshPhysicalMaterial({ color: "#ff8f1f", transparent: true, opacity: 0.86, roughness: 0.04, clearcoat: 1, emissive: "#c84a00", emissiveIntensity: 0.18 }), 0, 0, 0, g);
  d.castShadow = false;
  const ice = Array.from({ length: 7 }, (_, i) => {
    const m = mesh(box(0.46, 0.46, 0.46, 0.08), new T.MeshPhysicalMaterial({ color: "#f2fcff", transparent: true, opacity: 0.75, roughness: 0.05, clearcoat: 1 }), Math.cos(i * 2.2) * 0.45 * (i ? 1 : 0), 2.66 + i % 2 * 0.12, Math.sin(i * 2.2) * 0.45 * (i ? 1 : 0), g);
    m.rotation.set(i, i * 2, i * 0.7);
    return m;
  }), st = mesh(new T.CylinderGeometry(0.06, 0.06, 3.6, 14), paint("#e2473f"), 0.42, 2.5, -0.2, g);
  st.rotation.z = -0.22;
  const fr = makeFrost(R + 0.012, H - 0.1, 0.05);
  g.add(fr.m);
  return { g, tick(t, cold2, fog) {
    fr.U.k.value = 0;
    fr.U.dew.value = fog;
    fr.m.visible = fog > 0.01;
    ice.forEach((m, i) => {
      m.visible = cold2 > i / 7 - 0.01 && cold2 > 0.02;
      m.position.y = 2.66 + i % 2 * 0.12 + Math.sin(t * 1.4 + i) * 0.015;
    });
  } };
}
function makeInkGlass(hot) {
  const g = new T.Group(), R = 1.15, H = 3.6, U = { k: { value: -1 }, t: { value: 0 }, s: { value: hot ? 5.7 : 1.3 }, lum: LUM, w: { value: new T.Color(hot ? "#ffe2cf" : "#d6efff") } };
  mesh(turned([[0, 0.02], [R, 0.02, 0.05], [R, H, 0.02], [R - 0.06, H], [R - 0.06, 0.14], [0, 0.14]], 60), new T.MeshPhysicalMaterial({ color: "#eaf8ff", transparent: true, opacity: 0.1, roughness: 0.03, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), 0, 0, 0, g).renderOrder = 10;
  const p = mesh(new T.PlaneGeometry(R * 1.94, 3).translate(0, 1.5, 0), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: VS, fragmentShader: `varying vec2 u;uniform float k,t,s;uniform vec3 w,lum;${FBM}void main(){vec2 p=vec2((u.x-.5)*2.23,(1.-u.y)*3.);float q=max(k,0.);float front=q*4.4;vec2 n=vec2(fb(p*2.0+vec2(s,-t*.16)),fb(p*2.0+vec2(s+9.,-t*.16)))-.47;vec2 n2_=vec2(fb(p*4.6+vec2(s+3.,-t*.25)),fb(p*4.6+vec2(s+17.,-t*.25)))-.47;vec2 z=p+n*(.35+1.1*q)+n2_*(.14+.30*q);float cx=(fb(vec2(p.y*.8-t*.05,s))-.47)*.85*smoothstep(0.,.8,p.y);float ws=.045+.16*q;float d=exp(-pow((z.x-cx)/ws,2.))*smoothstep(front+.10,front-.15,z.y)*.9;for(int i=0;i<4;i++){float f=float(i),yy=front*(1.-.23*f),rr=(.13+.62*q)*(1.-.10*f);vec2 c0=vec2((fb(vec2(yy*.8-t*.05,s))-.47)*.85*smoothstep(0.,.8,yy)+sin(f*2.4+s)*.55*q,yy);vec2 e=(z-c0)/vec2(rr*1.15,rr*.8);float r2=dot(e,e);float ring=exp(-pow(sqrt(r2)-.75,2.)*7.)*.75+exp(-r2*2.6)*.45;d=max(d,ring*smoothstep(.02,.10,q)*(.55+.9*fb(z*5.+vec2(0.,t*.1))));}float cu=fb(p*2.4-vec2(t*.05,t*.12)+n*2.);float mixd=smoothstep(.40,1.,q);d=mix(d,.62+.28*(cu-.5),mixd);if(k<0.)d=0.;vec3 c=mix(w*w*.62,vec3(.07,.05,.62),clamp(d*1.35,0.,1.));c=mix(c,vec3(.015,.01,.20),clamp(d*1.5-.6,0.,1.)*.85);float e=pow(abs(u.x-.5)*2.,5.);c*=1.-.28*e;gl_FragColor=vec4(c*mix(lum,vec3(1.),.35),.94);${OUT}}` }), 0, 0.14, 0.2, g);
  p.castShadow = false;
  p.renderOrder = 6;
  p.userData.fit = false;
  return { g, U, top: 3.14 };
}
function makeDropper() {
  const g = new T.Group(), s = new T.Group();
  mesh(turned([[0, 0], [0.03, 0], [0.05, 0.3, 0.02], [0.11, 0.42, 0.04], [0.11, 1.2, 0.02], [0, 1.2]], 24), new T.MeshPhysicalMaterial({ color: "#3a2fb8", roughness: 0.1, clearcoat: 1 }), 0, 0.1, 0, g);
  mesh(turned([[0, 1.28], [0.13, 1.28, 0.03], [0.15, 1.7, 0.08], [0, 1.85]], 24), paint("#e2473f", { roughness: 0.5 }), 0, 0, 0, g);
  void s;
  g.userData = { mouth: 0.9, hit: [1, 2] };
  return g;
}
function makeScope(R = 2.45, N = 150) {
  const g = new T.Group(), y = 3.1;
  mesh(new T.CylinderGeometry(R + 0.22, R + 0.22, 0.3, 72).rotateX(Math.PI / 2), dark(), 0, y, -0.2, g);
  mesh(new T.TorusGeometry(R + 0.06, 0.1, 14, 80), new T.MeshStandardMaterial({ color: "#d9a441", metalness: 0.9, roughness: 0.25 }), 0, y, -0.02, g);
  const bg = mesh(new T.CircleGeometry(R, 72), new T.MeshBasicMaterial({ color: "#d8f1ff" }), 0, y, -0.03, g);
  bg.castShadow = false;
  mesh(box(0.5, y - R, 0.5, 0.06), dark(), 0, (y - R) / 2, -0.2, g);
  mesh(box(2.6, 0.2, 1.5, 0.07), dark(), 0, 0.1, -0.1, g);
  const im = new T.InstancedMesh(new T.SphereGeometry(0.075, 10, 8), new T.MeshBasicMaterial({ color: "#2f86de", transparent: true, opacity: 0 }), N);
  im.castShadow = false;
  im.frustumCulled = false;
  im.userData.fit = false;
  g.add(im);
  const G = { x: 0, y: 0, u: 0, v: 0, r: 0.38 }, grain = mesh(new T.IcosahedronGeometry(G.r, 1), new T.MeshStandardMaterial({ color: "#ffb52e", roughness: 0.5, flatShading: true }), 0, y, 0.1, g), L = Array.from({ length: N }, (_, i) => {
    const a = i * 2.399, q = Math.sqrt((i + 9) / (N + 9)) * (R - 0.15), d = Math.random() * 6.283;
    return { x: Math.cos(a) * q, y: Math.sin(a) * q, u: Math.cos(d), v: Math.sin(d) };
  }), TR = 260, tr = new T.InstancedMesh(new T.CircleGeometry(0.028, 8), new T.MeshBasicMaterial({ color: "#c4502f" }), TR);
  tr.castShadow = false;
  tr.frustumCulled = false;
  tr.userData.fit = false;
  tr.count = 0;
  g.add(tr);
  let nt = 0, q0 = 0, far = 0;
  const M = 14;
  return { g, y, R, G, get far() {
    return far;
  }, fresh() {
    G.x = G.y = G.u = G.v = 0;
    nt = 0;
    tr.count = 0;
    far = 0;
  }, tick(f, on, sp) {
    const s = 3.1 * sp, n = 2, h = f / n;
    for (let k = 0; k < n; k++) {
      for (const p of L) {
        const w = Math.hypot(p.u, p.v) || 1;
        p.u += (p.u / w - p.u) * h * 2;
        p.v += (p.v / w - p.v) * h * 2;
        p.x += p.u * s * h;
        p.y += p.v * s * h;
        const r2 = Math.hypot(p.x, p.y);
        if (r2 > R - 0.1) {
          const nx = p.x / r2, ny = p.y / r2, d2 = p.u * nx + p.v * ny;
          if (d2 > 0) {
            p.u -= 2 * d2 * nx;
            p.v -= 2 * d2 * ny;
            const j = (Math.random() - 0.5) * 0.6, c = Math.cos(j), e = Math.sin(j);
            [p.u, p.v] = [p.u * c - p.v * e, p.u * e + p.v * c];
          }
        }
        const dx = p.x - G.x, dy = p.y - G.y, d = Math.hypot(dx, dy);
        if (d < G.r + 0.075) {
          const nx = dx / d, ny = dy / d, rel = (p.u * s - G.u) * nx + (p.v * s - G.v) * ny;
          if (rel < 0) {
            const J = -2 * rel / (1 + 1 / M);
            p.u += J * nx / s;
            p.v += J * ny / s;
            G.u -= J * nx / M;
            G.v -= J * ny / M;
          }
          p.x = G.x + nx * (G.r + 0.08);
          p.y = G.y + ny * (G.r + 0.08);
        }
      }
      G.u *= 1 - 1.2 * h;
      G.v *= 1 - 1.2 * h;
      G.x += G.u * h;
      G.y += G.v * h;
      const r = Math.hypot(G.x, G.y);
      if (r > R - G.r - 0.05) {
        G.x *= (R - G.r - 0.05) / r;
        G.y *= (R - G.r - 0.05) / r;
        G.u *= -0.4;
        G.v *= -0.4;
      }
    }
    far = Math.max(far, Math.hypot(G.x, G.y));
    L.forEach((p, i) => im.setMatrixAt(i, M4.makeTranslation(p.x, y + p.y, 0.05)));
    im.instanceMatrix.needsUpdate = true;
    im.material.opacity += ((on ? 0.85 : 0) - im.material.opacity) * Math.min(1, f * 3);
    im.visible = im.material.opacity > 0.01;
    grain.position.set(G.x, y + G.y, 0.12);
    grain.rotation.x += G.v * f * 2;
    grain.rotation.y += G.u * f * 2;
    if ((q0 += f) > 0.07) {
      q0 = 0;
      tr.setMatrixAt(nt % TR, M4.makeTranslation(G.x, y + G.y, 0));
      nt++;
      tr.count = Math.min(nt, TR);
      tr.instanceMatrix.needsUpdate = true;
    }
  } };
}
var createBottleFilm = makeFilm([0.07, 0.12, 0.2], (d) => {
  const { put, say, fade, step, u, t, tall, mix: mix3, clamp: clamp3, seed } = d, K2 = tall ? 0.72 : 1;
  if (step === 0) {
    for (const [x, v, c, n] of [[-1.6, 0.5, "#6fb6ff", "Cold water"], [1.6, 1.7, "#ff8a5a", "Hot water"]]) {
      for (let i = 0; i < 26; i++) {
        const a = i * 2.399, r = Math.sqrt(i / 26) * 1.05;
        put((x + Math.cos(a) * r + Math.sin(t * v * 3 + i) * 0.12) * K2, 0.15 + Math.sin(a) * r + Math.cos(t * v * 3.4 + i * 1.7) * 0.12, 0, 0.075, c, n);
      }
      const w = clamp3(u * v * 0.16, 0, 1);
      for (let i = 0; i < 12; i++) {
        const a = i * 2.399 + t * v * 0.3, r = Math.sqrt(i / 12) * w * 1.05;
        put((x + Math.cos(a) * r) * K2, 0.15 + Math.sin(a) * r, 0.1, 0.1, "#5a4be0", "Ink");
      }
    }
    say(0, "cold: slow", -1.6, 1.6);
    say(1, "hot: fast", 1.6, 1.6);
    say(2, "Nobody stirs. The particles do it themselves", 0, -1.6);
  }
  if (step === 1) {
    const g = [Math.sin(t * 0.7) * 0.5 + Math.sin(t * 1.9) * 0.2, 0.15 + Math.cos(t * 0.9) * 0.4 + Math.sin(t * 2.3) * 0.15];
    put(g[0] * K2, g[1], 0.1, 0.42, "#ffb52e", "Grain of dust");
    for (let i = 0; i < 46; i++) {
      const a = seed(i) * 6.283, s = 0.7 + seed(i + 60), q = (t * s * 0.5 + seed(i + 9)) % 1 * 2 - 1, r = 0.55 + Math.abs(q) * 2;
      put((g[0] + Math.cos(a) * r) * K2, g[1] + Math.sin(a) * r * 0.75, 0, 0.06, "#6fc4ff", "Water particle");
    }
    say(0, "Pushed from all sides, never quite equally", 0, -1.85);
  }
  if (step === 2) {
    [[-1.7, 9, 0.32, "#ff9a6a", "Warm air"], [1.7, 3, 0.16, "#6fb6ff", "Cold air"]].forEach(([x, n, sp, c, nm], q) => {
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * 6.283;
        put((x + Math.cos(a) * 1.05) * K2, 0.2 + Math.sin(a) * 1.05, -0.1, 0.03, c, nm);
      }
      for (let i = 0; i < 12; i++) {
        const in_ = i < n, a = i * 2.399 + (in_ ? t * sp * 2 : 0), r = Math.sqrt((i + 0.5) / 12) * 0.85;
        put((x + (in_ ? Math.cos(a) * r : (i - n - (12 - n) / 2) * 0.17)) * K2, in_ ? 0.2 + Math.sin(a) * r : -1.15, 0.1, in_ ? 0.07 : 0.1, in_ ? "#dff4ff" : "#3fa8ff", in_ ? "Water, unseen" : "Drops");
      }
      void q;
    });
    say(0, "warm air holds a lot of water", -1, 2);
    say(1, "cold air only a little", 1.5, 1.5);
    say(2, "The rest becomes drops", 0, -1.85);
  }
  if (step === 3) {
    const s = clamp3((Math.sin(u * 0.8 - 1.57) + 1) * 0.5, 0, 1), h = mix3(1.5, 2.6, s);
    for (let i = 0; i < 22; i++) for (const x of [-1.15, 1.15]) put(x * K2, -1.35 + i * 0.15, 0, 0.035, "#cfe6f2", "Glass");
    for (let i = 0; i < 12; i++) put((-1 + i * 0.182) * K2, -1.35 + h, 0.05, 0.09, "#e2473f", "Piston");
    for (let i = 0; i < 34; i++) {
      const x = (seed(i) - 0.5) * 1.9, y = -1.25 + seed(i + 40) * (h - 0.25), dr = s > 0.55 && i % 3 === 0;
      put((x + Math.sin(t * mix3(7, 3, s) + i) * 0.05) * K2, y, 0.1, dr ? 0.06 + 0.11 * (s - 0.55) * 2 : 0.055, dr ? "#ffffff" : s > 0.5 ? "#6fb6ff" : "#ff9a6a", dr ? "Drop on a speck of dust" : "Air");
    }
    say(0, "pulled apart: cold", 0, 1.85, s > 0.55);
    say(1, "A cloud needs water, cold and dust", 0, -1.85);
  }
}, { zoom: 1.3 });

// app/labs/bottle-physics.js
var psat = (t) => 611.2 * Math.exp(17.62 * t / (243.12 + t));
var full = (t) => psat(t) * 0.018016 / 8.314 / (t + 273.15) * 1e3;
var dew = (t, rh) => {
  const g = Math.log(psat(t) * rh / 100 / 611.2);
  return 243.12 * g / (17.62 - g);
};
var cold = (t, k) => (t + 273.15) * (1 / k) ** 0.4 - 273.15;
function weather(last) {
  for (let i = 0; i < 200; i++) {
    const t = 16 + 2 * Math.floor(Math.random() * 9), rh = 30 + 5 * Math.floor(Math.random() * 11), d = dew(t, rh);
    if (d < 1 || d > t - 3) continue;
    if (last && Math.abs(last.d - d) < 3) continue;
    return { t, rh, d, w: full(t) * rh / 100 };
  }
  return { t: 20, rh: 50, d: dew(20, 50), w: full(20) * 0.5 };
}
function wetCold(t, k) {
  let T3 = t + 273.15, V3 = 1, w = full(t);
  const n = 400, d = Math.log(k) / n;
  for (let i = 0; i < n; i++) {
    T3 -= 0.4 * T3 * d;
    V3 *= Math.exp(d);
    const can = full(T3 - 273.15) * V3, out = Math.max(0, w - can) * 0.6;
    w -= out;
    T3 += out * 2450 / (718 * 1.2);
  }
  return { t: T3 - 273.15, g: full(t) - w };
}

// app/labs/bottle-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Particles never stand still. Warm air holds a lot of water you cannot see, and when it cools, the water comes out: as dew, as fog, as a cloud.</p></div>
<div><h3>How the rounds work</h3><p><b>Cloud with one pull:</b> pull the piston in dry air, then with water, then with a little smoke. Only the last one makes a real cloud.</p><p><b>When does it fog?</b> Read the graph and set the temperature at which the cold glass becomes wet. Four kinds of weather.</p><p><b>Never at rest:</b> ink in cold and hot water, and a grain of dust that dances.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Push the piston back:</b> the cloud is gone at once.</li><li><b>Follow the dashed line to the left</b> until it meets the curve. That is the answer.</li><li><b>Hide the water particles again.</b> That is all that people could see in 1827.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why do glasses fog up when you come in from the cold?</li><li>Why do clouds form when air rises at a mountain?</li><li>How can sugar sweeten tea without a spoon?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>A strong clear plastic bottle, a little warm water and the smoke of one blown-out match: squeeze and let go. Only the teacher lights the match. Do not use glass bottles and do not pump them up.</p></div>
<div><h3>Where it fits</h3><p>Middle school: particles and the water cycle (NGSS MS-PS1-4, MS-ESS2-4). AP Physics 2, unit 9. In Georgia: grades 8 and 10, movement of particles, evaporation, humidity, and exam section 5.</p></div>
<div><h3>What is real and what is simplified</h3><p>The most water air can hold, the dew point and the cold after the pull are calculated: 20 °C and 1.3 times the room give −9 °C in dry air. In wet air the new drops give heat back, so it stays warmer. The grain is really pushed by the small particles, but we show 150 of them, not billions of billions. The ink is drawn, and hot is shown about four times faster than cold.</p></div>`;
var LEARNED = ["A cloud needs water, cold and tiny specks to sit on.", "Cold air can hold less water than warm air.", "Particles move all the time, and faster when it is warm."];
var ASK = [
  { q: "Why do you see your breath in winter?", right: "Its water turns into tiny drops in the cold", wrong: ["It is smoke", "The air freezes"], why: "Your breath is warm and wet. In cold air the water cannot stay invisible." },
  { q: "The air holds the same water, but the room gets warmer. What happens to the humidity in percent?", right: "It falls", wrong: ["It rises", "It stays the same"], why: "Warm air could hold more. So the same water is a smaller share of what is possible." },
  { q: "What did scientists learn from the dancing grain?", right: "Water is made of moving particles", wrong: ["Dust is alive", "Water always flows downwards"], why: "Einstein worked out in 1905 how strongly such pushes must shake a grain. It fitted, and so atoms were accepted." }
];
var YA = 3.2;
var K = 1.3;
var f1 = (x) => (Math.round(x * 10) / 10).toString();
var sg = (x) => `${x < 0 ? "−" : ""}${Math.abs(Math.round(x))}`;
var bottle_lab_default = kitLab({
  id: "bottle",
  title: "Cloud in a bottle",
  blurb: "One pull, and it is there.",
  topic: "Particles, humidity, clouds",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createBottleFilm, at: [8, 17, 27], end: 37, captions: [[0, "All particles are always on the move. In hot water they are faster, so ink spreads faster."], [8, "A grain of dust is hit from all sides. Sometimes more from the left, sometimes from below: it dances."], [17, "Water in the air is invisible as long as it is warm enough. When air cools, it must let water go."], [27, "Pulled apart quickly, air gets cold. The water settles on specks of dust: a cloud."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 120, puffs: 60, drops: 20 }), W = V2(), L0 = V2(), GC = new T2.Group(), GD = new T2.Group(), GI = new T2.Group(), GM = new T2.Group();
    group.add(B);
    B.add(GC, GD, GI, GM);
    const ghost = mesh2(box2(9.8, 6.2, 0.5), new T2.MeshBasicMaterial({ visible: false }), 0, 3.2, 0, B);
    ghost.castShadow = false;
    const bo = makeBottle(), tl = makeDisplay(2, 0.64), lamp = mesh2(new T2.CircleGeometry(1.1, 40), new T2.MeshBasicMaterial({ color: "#fff3cf", transparent: true, opacity: 0 }), 0, 2.4, -2, GC);
    lamp.castShadow = false;
    GC.add(bo.g, tl.g);
    const BX = -1.4;
    bo.g.position.x = BX;
    tl.g.position.set(1.9, 4.9, -0.3);
    const pg = new T2.Group();
    pg.userData = { mouth: 0.3, hit: [2.2, 1.1] };
    const pull = H.add("pull", pg, { kind: "aim", name: "Pull me up", contact: false });
    pull.off = V2();
    H.add("water", makeCupW(), { kind: "drop", name: "Water", mouth: 0.95 });
    H.add("smoke", makeSmoker(), { kind: "drop", name: "A little smoke", mouth: 1.1 });
    const cg = makeColdGlass(), gr = makeGraph({ w: 5.6, h: 4.1, x: [0, 35], y: [0, 40], nx: 7, ny: 4, xl: "temperature, °C", yl: "water in the air, g/m³" }), td = makeDisplay(1.9, 0.6, "#8fd6ff", "#081c2a"), mk = new T2.Group(), bar = mesh2(box2(0.05, 1, 0.04, 0.01).translate(0, 0.5, 0), new T2.MeshBasicMaterial({ color: "#2f7be0" }), 0, 0, 0, mk), dotN = mesh2(new T2.SphereGeometry(0.13, 20, 14), new T2.MeshBasicMaterial({ color: "#e2333f" }), 0, 0, 0, GD);
    bar.castShadow = dotN.castShadow = false;
    GD.add(cg.g, gr.g, td.g, mk);
    cg.g.position.set(-3.45, 0, 0.2);
    gr.g.position.set(1.6, 0, -0.7);
    td.g.position.set(-3.45, 5, 0);
    const kg = new T2.Group();
    kg.userData = { mouth: 0.3, hit: [1, 1.4] };
    mesh2(new T2.ConeGeometry(0.24, 0.4, 24), paint2("#2f7be0", { clearcoat: 1 }), 0, 0.1, 0, kg);
    const key = H.add("mark", kg, { kind: "aim", name: "Move me", contact: false });
    key.off = V2();
    const gl = [makeInkGlass(false), makeInkGlass(true)], ls = [0, 1].map((i) => {
      const l = label(0.6, 340, 92);
      l.position.set(i ? 1.5 : -1.5, 4.25, 0.3);
      GI.add(l);
      return l;
    });
    gl.forEach((q, i) => {
      q.g.position.set(i ? 1.5 : -1.5, 0, 0);
      GI.add(q.g);
    });
    H.add("ink", makeDropper(), { kind: "drop", name: "Ink", mouth: 0.9 });
    const sc_ = makeScope();
    GM.add(sc_.g);
    let y = YA, goal = YA, k = 0, sm = 0, Tn = 20, wet = false, smoke = false, vol = 1, sc = 1, w = null, lvl = 0, gs = 15, now = 20, fog = 0, errs = [], ik = -1, seen = false, hot = 1, pn = 0;
    const wx = (x) => B.position.x + x * sc, mw = (a, b, z = 0.4) => B.localToWorld(W.set(a, b, z)), show = (q) => {
      S.k = q;
      GC.visible = q === "cloud";
      GD.visible = q === "dew";
      GI.visible = q === "ink";
      GM.visible = q === "scope";
    }, top = () => ({ x: wx(BX), z: 0, top: 5.4 * sc, r: 1.4, bottom: () => 4.6 * sc, label: "the bottle" }), yank = () => {
      if (!["p1", "p2", "p3"].includes(S.phase)) return;
      goal = YA * K;
      S.y0 = y;
      c.sound.hiss?.(0.1, 700);
      S.hs = 0.35;
      c.go({ p1: "r1", p2: "r2", p3: "r3" }[S.phase]);
    }, gx = (v) => {
      const [a, b] = gr.at(v, 0);
      return [1.6 + a, b];
    };
    const curve = () => {
      gr.clear();
      const P = [];
      for (let q = 0; q <= 35; q++) P.push([q, full(q)]);
      gr.path(P, "#2f7be0", 9, false);
      gr.path([[0, w.w], [w.t, w.w]], "#e2333f", 6, true);
    }, fresh = () => {
      w = weather(w);
      curve();
      now = w.t;
      fog = 0;
      gs = Math.round(w.t - 4);
    }, cool = () => {
      if (S.phase !== "guess") return;
      c.go("cool");
    }, move = (d) => {
      if (S.phase !== "guess") return;
      gs = clamp2(gs + d, 0, 34);
      c.sound.pop(300 + gs * 12, 0.05, 1);
      c.refresh();
    };
    return {
      first: "cloud",
      views: (m) => m,
      modes: { cloud() {
        show("cloud");
        y = goal = YA;
        k = sm = 0;
        Tn = 20;
        wet = smoke = false;
        c.go("b1");
      }, dew() {
        show("dew");
        w = null;
        lvl = 0;
        errs = [];
        fresh();
        c.go("guess");
      }, move() {
        show("ink");
        ik = -1;
        seen = false;
        hot = 1;
        pn = 0;
        c.go("b3");
      } },
      phases: {
        b1: { step: 1, hint: "Air is shut in here at 20 °C. We pull the piston up fast. What happens to the air?", buttons: [["It gets warmer", c.bet("a1", 0, "p1")], ["It gets colder", c.bet("a1", 1, "p1")], ["Nothing", c.bet("a1", 0, "p1")]] },
        p1: { step: 1, items: ["pull"], enter: () => {
          goal = YA;
        }, next: () => ({ key: "pull", to: { x: wx(BX), z: 0, top: 6.4 * sc, r: 0.5, bottom: () => 0, label: "up" }, go: yank }), hint: "Pull!", buttons: [["Pull!", yank, "aid"]], stuck: "Pull the yellow handle." },
        r1: { step: 1, quiet: true, hint: "Minus 9 degrees! But no cloud: the air is dry." },
        w: { step: 2, items: ["water"], enter: () => {
          goal = YA;
        }, next: () => ({ key: "water", to: top() }), hint: "A cloud is made of water. Pour some in.", stuck: "Drag the water to the bottle." },
        p2: { step: 2, items: ["pull"], next: () => ({ key: "pull", to: { x: wx(BX), z: 0, top: 6.4 * sc, r: 0.5, bottom: () => 0, label: "up" }, go: yank }), hint: "Now the air is wet. Pull again!", buttons: [["Pull!", yank, "aid"]], stuck: "Pull the yellow handle." },
        r2: { step: 2, quiet: true, hint: "Only a thin mist. The drops find nothing to sit on." },
        s: { step: 3, items: ["smoke"], enter: () => {
          goal = YA;
        }, next: () => ({ key: "smoke", to: top() }), hint: "Drops need tiny specks. Add a little smoke.", stuck: "Drag the smoke to the bottle." },
        p3: { step: 3, items: ["pull"], next: () => ({ key: "pull", to: { x: wx(BX), z: 0, top: 6.4 * sc, r: 0.5, bottom: () => 0, label: "up" }, go: yank }), hint: "Water, specks, and now the cold. Pull!", buttons: [["Pull!", yank, "aid"]], stuck: "Pull the yellow handle." },
        r3: { step: 3, quiet: true, hint: "A real cloud! Just like up there." },
        b2: { step: 4, hint: "And if we push the piston back down?", buttons: [["It rains", c.bet("a2", 0, "back")], ["The cloud stays", c.bet("a2", 0, "back")], ["The cloud disappears", c.bet("a2", 1, "back")]] },
        back: { step: 4, quiet: true, enter: () => {
          goal = YA;
          c.sound.hiss?.(0.08, 1500);
          S.hs = 0.3;
        }, hint: "Gone! The air is warm again and hides the water. You can do this as often as you like." },
        guess: { items: ["mark"], next: () => ({ key: "mark", to: { x: wx(gx(w.d)[0]), z: 0, top: 1.2, r: 0.5, bottom: () => 0, label: "here" }, go: () => {
          gs = Math.round(w.d);
          cool();
        } }), hint: () => `Weather ${lvl + 1} of 4: ${w.t} °C, ${f1(w.w)} g of water in each m³. At how many degrees will the glass fog up?`, buttons: () => [["− 1 °C", () => move(-1), "aid"], ["+ 1 °C", () => move(1), "aid"], ["Ice in!", cool, true]], stuck: "Set the blue mark, then press Ice in." },
        cool: { quiet: true, items: ["mark"], hint: "It gets colder and colder …" },
        wetN: { items: ["mark"], hint: () => `It fogs up at ${f1(w.d)} °C. You said ${gs} °C.${Math.abs(gs - w.d) < 1.2 ? " Perfect!" : ""}`, buttons: () => [[lvl < 3 ? "Next weather" : "To the result", () => {
          if (lvl < 3) {
            lvl++;
            fresh();
            c.go("guess");
          } else {
            const n = Math.round(errs.reduce((a, b) => a + b, 0) * 10) / 10;
            c.addRun({ k: "dew", n });
            c.win({ dew: 1, n });
          }
        }, true]], stuck: "Press Next weather." },
        b3: { hint: "Left 5 °C, right 80 °C. We drop ink into both, and nobody stirs. Where does it spread faster?", buttons: [["In cold water", c.bet("a3", 0, "drop")], ["In hot water", c.bet("a3", 1, "drop")], ["Equally fast", c.bet("a3", 0, "drop")]] },
        drop: { items: ["ink"], next: () => ({ key: "ink", to: { x: wx(0), z: 0, top: 4.4 * sc, r: 1.6, bottom: () => 3.4 * sc, label: "both glasses" } }), hint: "Drop the ink.", stuck: "Drag the ink to the glasses." },
        spread: { quiet: true, hint: () => S.t < 5 ? "Look how it swirls …" : "In hot water the particles are faster. They stir by themselves." },
        b4: { enter: () => {
          show("scope");
          sc_.fresh();
          seen = false;
        }, hint: "Through a microscope: a grain of dust in still water. It dances! Who pushes it?", buttons: [["It is alive", c.bet("a4", 0, "see")], ["A draught", c.bet("a4", 0, "see")], ["Water particles", c.bet("a4", 1, "see")]] },
        see: { enter: () => {
          seen = true;
        }, hint: () => hot > 1 ? "Hotter: stronger pushes, wilder dance." : "There they are! They hit it from all sides, never quite equally.", buttons: () => [[seen ? "Hide them" : "Show them", () => {
          seen = !seen;
          c.refresh();
        }], [hot > 1 ? "Colder" : "Hotter", () => {
          hot = hot > 1 ? 1 : 1.9;
          c.sound.pop(hot > 1 ? 700 : 400, 0.08, 1);
          c.refresh();
        }], ["Go on", () => {
          c.addRun({ k: "move", n: Math.round(sc_.far * 10) / 10 });
          c.win({ move: 1, n: Math.round(sc_.far * 10) / 10 });
        }, true]], stuck: "Press a button." },
        done: { items: [] }
      },
      targets: (i) => i.key === "water" || i.key === "smoke" ? [top()] : i.key === "ink" ? [{ x: wx(0), z: 0, top: 4.4 * sc, r: 1.9, bottom: () => 3.4 * sc, label: "both glasses" }] : [],
      onDrop(i) {
        if (i.key === "water") {
          wet = true;
          mw(BX, 3.2, 0.4);
          fx.splash(W.x, W.y, W.z, 20, 2);
          c.sound.pop(260, 0.2, 0.8);
          c.go("p2");
        } else if (i.key === "smoke") {
          smoke = true;
          c.go("p3");
        } else {
          ik = 0;
          c.sound.pop(900, 0.1, 0.6);
          c.go("spread");
        }
      },
      onAim(i, p) {
        if (i.key === "mark" && S.phase === "guess") {
          const X = (p.x - B.position.x) / sc, a = gx(0)[0], z = gx(35)[0], v = Math.round(clamp2((X - a) / (z - a) * 35, 0, 34));
          if (v !== gs) {
            gs = v;
            c.refresh();
          }
        }
        if (i.key === "pull") {
          S.dy = clamp2(p.y / sc - (BY + YA + 2.1), 0, 0.9);
          if (S.dy > 0.5) yank();
        }
      },
      onShoot() {
        S.dy = 0;
      },
      onTap(i) {
        if (i.key === "pull") yank();
        if (i.key === "mark") move(-1);
      },
      layout(q) {
        sc = q ? 0.6 : 1;
        B.scale.setScalar(sc);
        B.position.set(q ? 0 : S.mode === "cloud" ? -0.6 : -1.2, 0, 0);
        for (const n in H.items) {
          const it = H.items[n];
          it.model.scale.setScalar(sc);
          it.hit.scale.setScalar(sc * (q ? 1.15 : 1));
        }
        return { items: { pull: [wx(BX), 0, 5.6 * sc], water: [wx(1.9), 1.2 * sc], smoke: [wx(1.9), 1.2 * sc], mark: [wx(3), 0.2, 0.5], ink: [wx(0), 2 * sc] }, elephant: q ? [0.28, 2.4, 8.2, -0.45] : [1, S.mode === "cloud" ? 6.2 : 6.9, 0.1, -0.62], frame: { tall: q ? 6.2 : 6.9, wide: q ? 6.4 : 14.8, lift: q ? 2.4 : 3.1, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        let lk = L0.set(B.position.x, 3 * sc, 0.5), dim = 0.06;
        if (S.hs > 0) {
          S.hs -= f;
          if (S.hs <= 0) c.sound.hiss?.(0, 900);
        }
        if (S.k === "cloud") {
          const up = goal > YA;
          y += (goal - y) * damp(up ? 9 : 5, f);
          if (p[0] === "p") y = Math.max(y, YA + (S.dy || 0) * 0.3);
          vol = y / YA;
          const want = wet ? wetCold(20, Math.max(1, vol)).t : cold(20, Math.max(1, vol));
          Tn = want;
          const kk = !wet ? 0 : Math.max(0, (vol - 1.04) / 0.26) * (smoke ? 1 : 0.2);
          k += (kk - k) * damp(kk > k ? 3.4 : 5, f);
          sm += ((smoke ? 1 : 0) - sm) * damp(1.5, f);
          bo.U.k.value = k;
          bo.U.sm.value = sm;
          bo.U.t.value = t;
          bo.set(y);
          bo.pool(wet);
          tl.say(`${sg(Tn)} °C`);
          pull.home.set(wx(BX), (BY + y + 2) * sc, 0.2);
          pull.pos?.copy(pull.home);
          lamp.material.opacity = 0;
          if (p === "r1" && S.t > 4.2) c.go("w");
          if (p === "r2" && S.t > 4.6) c.go("s");
          if (p === "r3") {
            if (!S.dn && k > 0.85) {
              S.dn = 1;
              c.chord(true, 523);
              mw(BX, 3, 1.4);
              fx.spark(W.x, W.y, W.z, 50, 3, "#e8f6ff");
            }
            if (S.t > 5.5) {
              S.dn = 0;
              c.go("b2");
            }
          }
          if (p === "back" && S.t > 4.4) {
            c.addRun({ k: "cloud", n: 1 });
            c.win({ cloud: 1 });
          }
          if (p === "done") {
            goal = YA * (Math.sin(t * 0.8) > 0 ? K : 1);
          }
          dim = 0.18;
          lk = mw(BX, 2.8);
        }
        if (S.k === "dew" && w) {
          if (p === "cool") {
            now = Math.max(w.d - 1e-3, now - f * Math.max(1.2, (now - w.d) * 0.9));
            const n = Math.floor(now);
            if (n !== S.ln) {
              S.ln = n;
              c.sound.pop(260 + n * 14, 0.04, 0.8);
            }
            if (now <= w.d) {
              now = w.d;
              errs.push(Math.round(Math.abs(gs - w.d) * 10) / 10);
              const ok = Math.abs(gs - w.d) < 1.2;
              c.chord(ok, ok ? 587 : 392);
              if (ok) {
                mw(-3.45, 2.6, 1.4);
                fx.spark(W.x, W.y, W.z, 60, 3, "#ffd34d");
              }
              c.go("wetN");
            }
          }
          const wf = p === "wetN" || p === "done" ? 1 : 0;
          fog += (wf - fog) * damp(wf ? 1.6 : 6, f);
          cg.tick(t, p === "guess" ? 0 : clamp2((w.t - now) / Math.max(4, w.t - w.d) + 0.25, 0, 1), fog);
          td.say(`${f1(now)} °C`);
          const [a, b] = gr.at(gs, 0), [, tp] = gr.at(gs, 40);
          mk.position.set(1.6 + a, b, -0.6);
          bar.scale.y = tp - b;
          const q = gr.at(now, w.w);
          dotN.position.set(1.6 + q[0], q[1], -0.58);
          key.home.set(wx(1.6 + a), (b - 0.32) * sc, -0.35 * sc);
          key.pos?.copy(key.home);
          gr.tick?.();
          lk = p === "guess" ? mw(1.6 + a, 2.6) : mw(-3.45, 2.4);
        }
        if (S.k === "ink") {
          if (p === "spread" && ik >= 0) ik += f;
          gl.forEach((q, i) => {
            q.U.t.value = t * (i ? 1.8 : 0.6);
            q.U.k.value = ik < 0 ? -1 : clamp2(ik * (i ? 0.16 : 0.042), 0, 1.05);
            ls[i].say(i ? "80 °C" : "5 °C");
          });
          if (Math.random() < f * 5) {
            mw(1.5 + (Math.random() - 0.5) * 1.4, 3.6, 0);
            fx.steam(W.x, W.y, W.z, 1, 0.32, 1.6, "#ffffff", 0.22);
          }
          if (p === "spread" && S.t > 9.5) c.go("b4");
          lk = mw(0, 2.4);
        }
        if (S.k === "scope") {
          sc_.tick(f, seen && p !== "b4", hot);
          lk = mw(sc_.G.x, sc_.y + sc_.G.y);
        }
        stage.dim += (dim - stage.dim) * damp(3, f);
        return { look: p === "done" ? null : lk, wow: p === "r3" ? 0.6 : 0 };
      },
      over: (r) => r.cloud ? "You made weather!" : r.dew ? `${f1(r.n)} degrees off, all four together.` : "Now you have seen what Einstein worked out.",
      after: (r) => r.cloud ? [["When does it fog?", "dew"], ["Never at rest", "move"]] : r.dew ? [["Four new kinds of weather", "dew"], ["Never at rest", "move"]] : [["Another cloud", "cloud"], ["When does it fog?", "dew"]],
      next: [["When does it fog?", "Read the graph", "dew", "dew"], ["Never at rest", "Ink and a dancing grain", "move", "move"], ["How is a cloud made?", "Water, cold and dust", "film"]],
      card: (r) => r.cloud ? { big: "−9 °C", n: -9, unit: "°C", label: "after one pull, in dry air", say: S.a1 && S.a2 ? "You knew both answers." : "Air that spreads out quickly gets cold.", bars: [[0, "#3f9be0"], [10, "#6fb6e8"], [20, "#ffb27a"], [30, "#ff7a4a"]].map(([a, h], i) => ({ name: `Air at ${a} °C`, v: full(a), text: `${f1(full(a))} g/m³`, fill: h, main: i === 2 })), ask: ASK[0] } : r.dew ? { big: `${f1(r.n)}°`, n: r.n, unit: "°", label: "off, all four together", say: r.n < 5 ? "The weather service should hire you." : "Follow the red line to the left, until it meets the blue one.", bars: errs.map((e, i) => ({ name: `Weather ${i + 1}`, v: Math.max(0.3, e), text: `${f1(e)}°`, fill: "#2f7be0", main: e === Math.min(...errs) })), ask: ASK[1] } : { big: f1(r.n), n: r.n, unit: "", label: "thousandths of a millimetre away from the start", say: S.a3 && S.a4 ? "You knew both answers." : "Nobody can say where it will be next.", bars: [{ name: "Ink in cold water", v: 1, text: "slow", fill: "#6fb6ff" }, { name: "Ink in hot water", v: 4, text: "fast", fill: "#ff8a5a", main: true }], ask: ASK[2] },
      stats: () => S.k === "cloud" ? [[`${sg(Tn)} °C`, "in the bottle"], [`× ${vol.toFixed(2)}`, "room"], [wet ? smoke ? "water, smoke" : "water" : "dry air", "inside"]] : S.k === "dew" && w ? [[`${w.t} °C`, "air"], [`${w.rh} %`, "humidity"], [`${gs} °C`, "your guess"]] : S.k === "ink" ? [["5 °C", "left glass"], ["80 °C", "right glass"], [ik < 0 ? "–" : `${Math.floor(ik * 6)} s`, "time"]] : [["1827", "seen by Brown"], ["1905", "explained by Einstein"], [hot > 1 ? "80 °C" : "20 °C", "water"]],
      chartEmpty: "Every cloud lands here.",
      row: (r) => r.k === "dew" ? ["When does it fog?", `${f1(r.n)}°`, Math.max(6, 100 - r.n * 4), "#2f7be0"] : r.k === "move" ? ["Dancing grain", f1(r.n), Math.min(100, r.n * 45), "#ffb52e"] : ["Cloud with one pull", "✓", 100, "#8fb8d8"],
      leave() {
        c.sound.hiss?.(0, 900);
      },
      debug: { yank, water: () => {
        wet = true;
        c.go("p2");
      }, smoke: () => {
        smoke = true;
        c.go("p3");
      }, right: () => {
        gs = Math.round(w.d);
        cool();
      }, off: () => {
        gs = Math.round(w.d) + 6;
        cool();
      }, ink: () => {
        ik = 0;
        c.go("spread");
      } }
    };
  }
});
export {
  bottle_lab_default as default
};
