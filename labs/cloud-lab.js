// app/labs/cloud-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, damp as damp2, ease as ease2, mix as mix2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet } from "../core/scene.js";
import { playSet } from "../core/play.js";
import { label } from "../core/rice.js";
import { mesh as mesh2 } from "../core/kit.js";
import { flesh as flesh2, metal as metal2, halo as halo2 } from "../core/hero.js";

// app/core/chamber.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, box } from "../core/kit.js";
import { FBM } from "../core/blaze.js";
import { flesh, clear, metal, halo } from "../core/hero.js";
import { crowd } from "../core/jelly.js";
import { sweep, lump } from "../core/torso.js";
import { lathe } from "../core/play.js";
import { makeStory } from "../core/story.js";
import { RAD, KIND } from "./cloud-chem.js";
var TAU = 6.28318;
var MAX = 24;
var N = 360;
var FY = 1.02;
var CS = 2.25 / RAD;
var mistMat = (U, { deep = 0 } = {}) => new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: "varying vec2 q;void main(){q=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 q;uniform float t,k;${FBM}
void main(){float r=length(q);if(r>1.)discard;vec2 p=q*2.3+vec2(t*.05,-t*.03)+.35*vec2(sin(q.y*2.+t*.13),cos(q.x*2.-t*.11));vec2 w=vec2(fb(p*1.1+t*.07),fb(p*1.1+7.3-t*.05));float f=fb(p*.75+w*1.5+t*.03),g=n2(p*2.2-w*2.4-t*.10);float m=smoothstep(.25,1.05,f*.92+g*.22);
${deep ? `vec3 c=mix(vec3(.010,.022,.055),vec3(.035,.085,.17),smoothstep(1.,.1,r));float side=smoothstep(1.2,-1.1,q.x*.8+q.y*.25);c+=vec3(.09,.23,.42)*m*(.35+.75*side)*k;c+=vec3(.35,.62,.85)*pow(m,3.)*.16*k*side;c*=1.-.45*smoothstep(.72,1.,r);
vec2 d=floor(q*46.),z=fract(q*46.)-.5;float s=h2(d),on=step(.93,s),fl=sin(t*(1.+s*2.)+s*60.)*.5+.5;c+=vec3(.7,.88,1.)*on*fl*smoothstep(.30,.0,length(z+vec2(h2(d+3.)-.5,h2(d+5.)-.5)*.5))*.32*k;gl_FragColor=vec4(c,1.);` : "gl_FragColor=vec4(vec3(.80,.92,1.),m*k*.55*smoothstep(1.,.78,r));"}
#include <colorspace_fragment>
}` });
function makeChamber(parent) {
  const g = new T.Group(), white = flesh("#fbf8f2", { gloss: 0.8 }), steel = metal("#d7dee6", { rough: 0.28 }), U = { t: { value: 0 }, k: { value: 0 } };
  parent.add(g);
  mesh(lathe([[0, 0], [2.62, 0], [2.68, 0.06], [2.66, 0.16], [2.5, 0.2], [0, 0.2]], 80), white, 0, 0, 0, g);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU + 0.95;
    mesh(new T.CylinderGeometry(0.075, 0.075, 0.66, 20), steel, Math.cos(a) * 2.45, 0.52, Math.sin(a) * 2.45, g);
  }
  mesh(lathe([[2.18, 0.82], [2.6, 0.82], [2.68, 0.88], [2.68, 1], [2.6, 1.07], [2.36, 1.07], [2.3, FY]], 80), white, 0, 0, 0, g);
  const floor = mesh(new T.CircleGeometry(2.34, 72).rotateX(-Math.PI / 2), mistMat(U, { deep: 1 }), 0, FY, 0, g);
  floor.castShadow = false;
  mesh(new T.CylinderGeometry(2.3, 2.3, 0.16, 72), metal("#aeb8c2", { rough: 0.35 }), 0, 0.9, 0, g);
  const wall = mesh(new T.CylinderGeometry(2.34, 2.34, 1.95, 90, 1, true), clear("#dff4ff", { a: 0.05, edge: 0.75 }), 0, 2.05, 0, g);
  wall.castShadow = false;
  wall.renderOrder = 12;
  const lip = mesh(new T.TorusGeometry(2.34, 0.055, 14, 90).rotateX(Math.PI / 2), steel, 0, 3.03, 0, g);
  void lip;
  const lidG = mesh(new T.CircleGeometry(2.3, 72).rotateX(-Math.PI / 2), clear("#dff4ff", { a: 0.07, edge: 0.5, side: T.DoubleSide }), 0, 3.02, 0, g);
  lidG.castShadow = false;
  lidG.renderOrder = 13;
  const dry = new T.Color("#b9a2ee"), wetC = new T.Color("#5b36b8"), felt = flesh("#b9a2ee", { gloss: 0.1, sss: 0.4, bump: 0.25 }), fr = mesh(lathe([[2.1, 2.62], [2.26, 2.62], [2.26, 2.92], [2.1, 2.92], [2.1, 2.62]], 90), felt, 0, 0, 0, g);
  void fr;
  const dropN = crowd(26, new T.SphereGeometry(1, 12, 10), flesh("#fff", { inst: true, gloss: 1.5 }), g);
  const led = new T.MeshBasicMaterial({ color: "#7f8b96", toneMapped: false }), lr = mesh(new T.TorusGeometry(2.26, 0.035, 10, 90).rotateX(Math.PI / 2), led, 0, FY + 0.06, 0, g);
  lr.castShadow = false;
  const mist = [0, 1, 2].map((i) => {
    const m = mesh(new T.CircleGeometry(2.22, 64).rotateX(-Math.PI / 2), mistMat({ t: { value: i * 9 }, k: U.k }), 0, FY + 0.1 + i * 0.17, 0, g);
    m.rotation.y = i * 2;
    m.castShadow = false;
    m.renderOrder = 6 + i;
    return m;
  });
  const NF = 300, frost = crowd(NF, new T.OctahedronGeometry(1, 0), flesh("#fff", { inst: true, gloss: 1.4, sss: 1.4, rim: "#ffffff" }), g), FP = [...Array(NF)].map((_, i) => {
    const a = i * 2.39996, up = i % 3;
    return [Math.cos(a) * (up ? 2.69 : 2.42), up ? 0.86 + i * 7 % 10 * 0.021 : 1.09, Math.sin(a) * (up ? 2.69 : 2.42), 0.018 + i * 13 % 9 * 45e-4, i * 29 % NF / NF];
  }), Q = new T.Quaternion(), EU = new T.Euler();
  frost.im && (frost.im.castShadow = false);
  const tray = makeTray();
  g.add(tray);
  const col = new T.Color();
  return { g, tray, U, led, floor, tick(f, t, cold, wet) {
    U.t.value += f * (calm ? 0.3 : 1);
    mist.forEach((m, i) => {
      m.material.uniforms.t.value = U.t.value + i * 9;
    });
    U.k.value += (cold - U.k.value) * damp(1.6, f);
    felt.uniforms.c.value.copy(dry).lerp(wetC, wet);
    for (let i = 0; i < 26; i++) {
      const q = (t * 0.35 + i * 0.618) % 1, a = i * 2.39996;
      wet > 0.15 && i / 26 < wet ? dropN.set(i, Math.cos(a) * 2.27, 2.62 - q * q * 0.22, Math.sin(a) * 2.27, 0.035 * (1 - q * 0.6), "#cdbcff") : dropN.off(i);
    }
    dropN.done();
    led.color.copy(col.set("#6d7985")).lerp(LED, cold);
    if (Math.abs(cold - (g.userData.c ?? -1)) > 4e-3) {
      g.userData.c = cold;
      FP.forEach(([x, y, z, s, o], i) => {
        const k = clamp((cold - o * 0.7) * 3.4, 0, 1);
        k > 0.02 ? frost.set(i, x, y, z, s * ease(k), "#ffffff", Q.setFromEuler(EU.set(i, i * 1.7, i * 0.6))) : frost.off(i);
      });
      frost.done();
    }
  } };
}
var LED = new T.Color("#c9ecff");
function makeTray() {
  const g = new T.Group();
  mesh(lathe([[0, 0], [2, 0], [2.1, 0.06], [2.12, 0.26], [2.05, 0.28], [2, 0.1], [0, 0.08]], 72), metal("#c3ccd5", { rough: 0.35 }), 0, 0.22, 0, g);
  const c = crowd(95, new T.CapsuleGeometry(0.1, 0.2, 6, 14), flesh("#fff", { inst: true, gloss: 0.5, sss: 1.3, rim: "#ffffff" }), g), Q = new T.Quaternion(), E = new T.Euler();
  for (let i = 0; i < 95; i++) {
    const a = i * 2.39996, r = 1.85 * Math.sqrt((i % 60 + 0.5) / 60), top = i >= 60;
    c.set(i, Math.cos(a) * r * (top ? 0.8 : 1), 0.4 + (top ? 0.15 : 0) + i % 3 * 0.02, Math.sin(a) * r * (top ? 0.8 : 1), 1, i % 4 ? "#f7fcff" : "#dff0fb", Q.setFromEuler(E.set(i * 1.3, i * 0.7, 1.57 + i * 0.4)));
  }
  c.done();
  return g;
}
function makeBottle(parent) {
  const g = new T.Group(), b = new T.Group();
  parent.add(g);
  g.add(b);
  mesh(lathe([[0, 0], [0.42, 0], [0.46, 0.06], [0.46, 0.85], [0.4, 1.02], [0.2, 1.16], [0.2, 1.22], [0, 1.22]]), flesh("#cdbcff", { gloss: 1.2, sss: 1.4, fade: true }), 0, 0, 0, b).material.uniforms.op_.value = 0.86;
  mesh(lathe([[0, 0.04], [0.4, 0.04], [0.4, 0.62], [0, 0.62]]), flesh("#7a52d8", { gloss: 0.9, sss: 1 }), 0, 0, 0, b);
  mesh(new T.CylinderGeometry(0.23, 0.23, 0.16, 26), flesh("#ffffff", { gloss: 0.8 }), 0, 1.28, 0, b);
  mesh(sweep([[0, 1.3, 0], [0, 1.62, 0], [-0.25, 1.8, 0], [-0.62, 1.62, 0]], (u) => 0.055 * (1 - 0.4 * u), { seg: 30, round: 12 }), flesh("#ffffff", { gloss: 0.9 }), 0, 0, 0, b);
  return { g, b };
}
function makeMirror(parent) {
  const g = new T.Group(), U = { t: { value: 0 }, k: { value: 1 } }, R = 2.42;
  parent.add(g);
  mesh(new T.CylinderGeometry(R + 0.12, R + 0.12, 0.16, 90).rotateX(Math.PI / 2), flesh("#ffffff", { gloss: 0.7 }), 0, 0, -0.12, g);
  const disc = mesh(new T.CircleGeometry(R, 96), mistMat(U, { deep: 1 }), 0, 0, 0, g);
  disc.castShadow = false;
  mesh(new T.TorusGeometry(R + 0.06, 0.12, 20, 110), flesh("#ffffff", { gloss: 1.1 }), 0, 0, 0.02, g);
  mesh(new T.TorusGeometry(R - 0.03, 0.022, 10, 110), new T.MeshBasicMaterial({ color: "#bfe8ff", toneMapped: false }), 0, 0, 0.06, g).castShadow = false;
  return { g, R, U, tick(f, k) {
    U.t.value += f * (calm ? 0.3 : 1);
    U.k.value = k;
  } };
}
function makeTracks() {
  const C = MAX * N, P = new Float32Array(C * 3), A = new Float32Array(C * 4).fill(-99), I = new Float32Array(C), geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(P, 3));
  geo.setAttribute("d", new T.BufferAttribute(A, 4));
  geo.setAttribute("tint", new T.BufferAttribute(I, 1));
  geo.userData.fit = false;
  const U = { t: { value: 0 }, px: { value: 1 } };
  const vs = (top) => `attribute vec4 d;attribute float tint;uniform float t,px;varying float a,b;varying vec3 c;float h(float n){return fract(sin(n*91.7)*4375.5);}
void main(){float age=min(t-d.x,d.z>20.?.9:99.),k=clamp(age/.12,0.,1.),life=d.z;vec3 p=position;float s=h(d.w),q=h(d.w+3.1),e=h(d.w+7.7),g=max(age,0.);float sp=.012+d.y*.075+g*(.016+.022*d.y);p.x+=(s+h(d.w+1.3)-1.)*sp*1.5;p.z+=(e+h(d.w+5.3)-1.)*sp*1.5;p.y+=(q-.5)*(d.y*.10+.02)-g*.045;
float w=g*g*.0065/(1.+g*.08);p.x+=w*(sin(p.z*1.7+t*.35)+.6*sin(p.x*2.3+p.z*3.1));p.z+=w*(cos(p.x*1.9-t*.30)+.6*sin(p.x*3.3-p.z*2.1));
float fresh=exp(-g*5.);a=k*(1.-smoothstep(life*.5,life,age))*step(0.,age)*mix(.20,.050,d.y)*(1.+fresh*1.3);b=d.y;c=mix(vec3(.80,.93,1.),vec3(1.,.985,.95),d.y);if(tint>.5){c=tint<1.5?vec3(1.,.50,.14):tint<2.5?vec3(.16,.60,1.):vec3(.22,1.,.45);a*=1.7;}p.y=max(p.y,.01);
${top ? "p=vec3(p.x,-p.z,.05);" : ""}vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=px*(.066+.075*d.y)*(.75+.5*s)*(1.+g*.20)/-v.z*${top ? "1." : ".8"};gl_Position=a<.004?vec4(2.,2.,2.,1.):projectionMatrix*v;}`, fs = "varying float a,b;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float f=(exp(-d*d*4.)+.55*exp(-d*d*26.))*(1.-smoothstep(.75,1.,d));gl_FragColor=vec4(c*a*f,1.);}";
  const make = (top) => {
    const p = new T.Points(geo, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, vertexShader: vs(top), fragmentShader: fs }));
    p.frustumCulled = false;
    p.renderOrder = 9;
    p.userData.fit = false;
    return p;
  }, box3 = make(false), screen = make(true);
  box3.position.y = FY;
  box3.scale.set(CS, 1, CS);
  let slot = 0;
  const live = [], heads = [...Array(5)].map(() => {
    const h = halo("#fff2c8", 0.8, 1.2, 11);
    h.visible = false;
    return h;
  });
  const O = {
    box: box3,
    screen,
    U,
    live,
    heads,
    clear() {
      A.fill(-99);
      geo.attributes.d.clearUpdateRanges?.();
      geo.attributes.d.addUpdateRange?.(0, A.length);
      geo.attributes.d.needsUpdate = true;
      live.length = 0;
    },
    at(L, u, o = V()) {
      const p = L.pts[Math.min(L.pts.length - 1, Math.floor(u * (L.pts.length - 1)))];
      return o.set(p[0], -p[2], 0.1);
    },
    add(kind, pts, { life = 4, pace = 0.22 } = {}) {
      const s = slot;
      slot = (slot + 1) % MAX;
      const n = pts.length, run = kind === "muon" ? 0.07 : kind === "beta" ? pace * 0.7 : pace * 1.3;
      for (let i = live.length - 1; i >= 0; i--) if (live[i].s === s) live.splice(i, 1);
      for (let i = 0; i < N; i++) {
        const q = s * N + i, u = i / (N - 1), w = u * (n - 1), p = pts[Math.floor(w)], p2 = pts[Math.min(n - 1, Math.floor(w) + 1)], f = w % 1;
        P[q * 3] = mix(p[0], p2[0], f);
        P[q * 3 + 1] = p[1];
        P[q * 3 + 2] = mix(p[2], p2[2], f);
        A[q * 4] = U.t.value + u * run;
        A[q * 4 + 1] = kind === "alpha" ? 0.62 + 0.38 * Math.random() : Math.random() * 0.1;
        A[q * 4 + 2] = life * (0.8 + 0.4 * Math.random());
        A[q * 4 + 3] = s * 400 + i;
        I[q] = 0;
      }
      for (const a of [geo.attributes.position, geo.attributes.d, geo.attributes.tint]) {
        a.addUpdateRange?.(s * N * a.itemSize, N * a.itemSize);
        a.needsUpdate = true;
      }
      const L = { s, kind, pts, born: U.t.value, life, run, caught: false };
      live.push(L);
      return L;
    },
    tint(L, v) {
      for (let i = 0; i < N; i++) I[L.s * N + i] = v;
      const a = geo.attributes.tint;
      a.addUpdateRange?.(L.s * N, N);
      a.needsUpdate = true;
    },
    tick(dt, px) {
      U.t.value += dt;
      U.px.value = px;
      for (let i = live.length - 1; i >= 0; i--) if (U.t.value - live[i].born > live[i].life * 1.1) live.splice(i, 1);
      let k = 0;
      for (let i = live.length - 1; i >= 0 && k < 5; i--) {
        const L = live[i], a = (U.t.value - L.born) / L.run;
        if (a > 2.2) continue;
        const h = heads[k++];
        O.at(L, clamp(a, 0, 1), h.position);
        h.scale.setScalar(L.kind === "alpha" ? 1.1 : 0.6);
        h.power((a < 1 ? 1 : clamp(1 - (a - 1) / 1.2, 0, 1)) * (L.kind === "alpha" ? 1 : 0.7));
      }
      for (; k < 5; k++) heads[k].visible = false;
    }
  };
  heads.forEach((h) => screen.add(h));
  return O;
}
function makeParticle(kind, parent) {
  const g = new T.Group();
  if (kind === "alpha") [[-0.15, 0.1, 0.06, 0], [0.15, -0.08, 0.08, 0], [0.06, 0.17, -0.08, 1], [-0.08, -0.15, -0.02, 1]].forEach(([x, y, z, n]) => mesh(new T.SphereGeometry(0.185, 28, 20), flesh(n ? "#dfe5ec" : "#ff5a3c", { gloss: 1.2 }), x, y, z, g));
  else if (kind === "beta") {
    mesh(new T.SphereGeometry(0.15, 28, 20), flesh("#2f9bff", { gloss: 1.3, glow: 0.2 }), 0, 0, 0, g);
    const h = halo("#6cc0ff", 0.9, 0.7, 9);
    g.add(h);
  } else {
    mesh(new T.SphereGeometry(0.17, 28, 20), flesh("#34d07a", { gloss: 1.3, glow: 0.2 }), 0.12, 0, 0, g);
    mesh(new T.ConeGeometry(0.12, 0.7, 24, 1, true).rotateZ(Math.PI / 2).translate(-0.3, 0, 0), new T.MeshBasicMaterial({ color: "#8dffbd", transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }), 0, 0, 0, g).castShadow = false;
  }
  parent?.add(g);
  return g;
}
var paintTrack = (g, S, kind, pts, k = 1) => {
  const q = g.createRadialGradient(S * 0.35, S * 0.4, 10, S / 2, S / 2, S / 2);
  q.addColorStop(0, "#1b3f66");
  q.addColorStop(1, "#060d1a");
  g.clearRect(0, 0, S, S);
  g.fillStyle = q;
  g.beginPath();
  g.arc(S / 2, S / 2, S / 2, 0, 7);
  g.fill();
  if (!pts) return;
  g.save();
  g.beginPath();
  g.arc(S / 2, S / 2, S / 2, 0, 7);
  g.clip();
  g.globalCompositeOperation = "lighter";
  const al = kind === "alpha", M = 420, m0 = k > 1.1 ? pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[2] / pts.length], [0, 0]) : [0, 0];
  for (let i = 0; i < M; i++) {
    const p = pts[Math.floor(i / M * (pts.length - 1))], sp = (al ? 0.1 : 0.02) * k, x = S / 2 + ((p[0] - m0[0]) * k + (Math.random() + Math.random() - 1) * sp) * S / 6, y = S / 2 + ((p[2] - m0[1]) * k + (Math.random() + Math.random() - 1) * sp) * S / 6, r = S * (al ? 0.02 : 0.011) * Math.sqrt(k) * (0.7 + 0.6 * Math.random()), c = g.createRadialGradient(x, y, 0, x, y, r);
    c.addColorStop(0, al ? "rgba(255,248,232,.5)" : "rgba(214,238,255,.55)");
    c.addColorStop(1, "rgba(180,220,255,0)");
    g.fillStyle = c;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.restore();
};
var plate = (S = 256) => {
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const x = new T.CanvasTexture(c);
  x.colorSpace = T.SRGBColorSpace;
  x.anisotropy = 4;
  return { g: c.getContext("2d"), x, S };
};
var SAMPLE = { alpha: [...Array(60)].map((_, i) => [mix(-0.9, 0.9, i / 59), 0, mix(0.35, -0.35, i / 59)]), beta: [...Array(120)].map((_, i) => {
  const u = i / 119;
  return [mix(-1.9, 1.9, u) + 0.3 * Math.sin(u * 11), 0, 0.7 * Math.sin(u * 8.5) + 0.34 * Math.sin(u * 21) + 0.14 * Math.sin(u * 47)];
}), muon: [...Array(60)].map((_, i) => [mix(-2.8, 2.8, i / 59), 0, mix(1.2, -1.2, i / 59)]) };
function makeHolder(kind, parent) {
  const g = new T.Group(), p = plate(), m = mesh(new T.CircleGeometry(0.62, 48), new T.MeshBasicMaterial({ map: p.x, toneMapped: false }), 0, 0, 0.02, g);
  parent.add(g);
  m.castShadow = false;
  mesh(new T.CylinderGeometry(0.7, 0.7, 0.12, 60).rotateX(Math.PI / 2), flesh("#ffffff", { gloss: 0.7 }), 0, 0, -0.07, g);
  const rim = flesh(KIND[kind].c, { gloss: 1.1, glow: 0.1 });
  mesh(new T.TorusGeometry(0.66, 0.065, 16, 60), rim, 0, 0, 0.02, g);
  const a = makeParticle(kind, g);
  let now = null;
  const O = { g, a, rim, sample(v) {
    if (now === v) return;
    now = v;
    paintTrack(p.g, p.S, kind, v ? SAMPLE[kind] : null);
    p.x.needsUpdate = true;
    a.position.set(v ? -0.3 : 0, v ? -0.3 : 0, 0.22);
    a.scale.setScalar(v ? 0.62 : 1.15);
  } };
  O.sample(true);
  return O;
}
function makeCard() {
  const g = new T.Group(), p = plate(320), b = new T.Group();
  g.add(b);
  b.position.set(0, 0.8, 0);
  b.rotation.x = -0.12;
  mesh(new T.CylinderGeometry(0.8, 0.8, 0.1, 64).rotateX(Math.PI / 2), flesh("#ffffff", { gloss: 0.7 }), 0, 0, -0.06, b);
  mesh(new T.TorusGeometry(0.76, 0.07, 16, 64), flesh("#ffd23f", { gloss: 1 }), 0, 0, 0, b);
  const m = mesh(new T.CircleGeometry(0.72, 60), new T.MeshBasicMaterial({ map: p.x, toneMapped: false }), 0, 0, 0.02, b);
  m.castShadow = false;
  g.userData = { mouth: 1.6, hit: [0.85, 1.6] };
  return { g, draw(kind, pts) {
    paintTrack(p.g, p.S, kind, pts, 1.6);
    p.x.needsUpdate = true;
  } };
}
function makeStone(parent) {
  const g = new T.Group();
  mesh(lump(0.42, 0.34, 0.26, (x, y, z) => {
    const k = 1 + 0.14 * Math.sin(x * 7 + y * 5) + 0.09 * Math.sin(z * 9 - x * 4);
    return [x * k, y * k, z * k];
  }, 40), flesh("#7d8f58", { deep: "#3a4426", grain: ["#9aa06a", [4, 4, 4]], bump: 0.5, gloss: 0.4 }), 0, 0, 0, g);
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4;
    mesh(new T.OctahedronGeometry(0.05 + i % 3 * 0.015), flesh("#d8c24a", { gloss: 1.2 }), Math.cos(a) * 0.24, Math.sin(a) * 0.18, 0.22, g).rotation.set(i, i * 2, 0);
  }
  parent?.add(g);
  return g;
}
var BAR = { paper: [0.05, "#fff6e0"], alu: [0.13, "#dfe7ee"], lead: [0.62, "#7c8596"] };
function makeBar(k, parent, L = 3.3) {
  const [w, c] = BAR[k], g = new T.Group();
  mesh(box(w, L, 0.34, Math.min(0.02, w / 3)), k === "paper" ? flesh(c, { gloss: 0.1 }) : metal(c, { rough: k === "lead" ? 0.55 : 0.25 }), 0, 0, 0.12, g);
  parent?.add(g);
  return g;
}
function makeSheet(k) {
  const g = new T.Group(), [w, c] = BAR[k];
  mesh(box(1.15, 1.25, Math.max(0.03, w * 0.8), 0.02), k === "paper" ? flesh(c, { gloss: 0.1 }) : metal(c, { rough: k === "lead" ? 0.55 : 0.25 }), 0, 0.7, 0, g).rotation.y = -0.42;
  mesh(box(0.95, 0.1, 0.7, 0.04), flesh("#fbf8f2", { gloss: 0.6 }), 0, 0.05, 0, g).rotation.y = -0.42;
  g.userData = { mouth: 1.35, hit: [0.7, 1.35] };
  return g;
}
var panel = (k, r = 2.55) => {
  const g = k.add(new T.Group()), U = { t: { value: 0 }, k: { value: 0.55 } }, d = mesh(new T.CircleGeometry(r, 90), mistMat(U, { deep: 1 }), 0, 0, -0.6, g);
  d.castShadow = false;
  mesh(new T.TorusGeometry(r + 0.04, 0.1, 18, 100), flesh("#b9c6d3", { gloss: 1 }), 0, 0, -0.55, g);
  return { g, U, r };
};
var seed = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5;
  return x - Math.floor(x);
};
var vapour = (g, n, r) => {
  const c = crowd(n, new T.SphereGeometry(1, 16, 12), flesh("#fff", { inst: true, gloss: 1, sss: 1 }), g), L = [...Array(n)].map((_, i) => {
    const a = i * 2.39996, q = r * Math.sqrt((i + 0.5) / n);
    return [Math.cos(a) * q, Math.sin(a) * q, seed(i)];
  });
  return { L, c, set(i, x, y, s = 0.085, hex = "#a98cff") {
    c.set(i, x, y, 0.1, s, hex);
  } };
};
var fit = (k, g, s = 1, y = -0.42) => {
  g.scale.setScalar(k.tall ? 0.95 : s);
  g.position.set(0, k.tall ? -0.28 : y, 0);
};
var createCloudFilm = makeStory([
  (k) => {
    k.title("Ready to become drops");
    const { g, U, r } = panel(k), v = vapour(g, 70, r - 0.25);
    k.tag(g, "Alcohol vapour", "far too cold, but nothing starts the drops", [1.4, 0.9], [4.05, 1.75], 0.8, "#8a62e8", { tallTo: [0, 3.12] });
    return (u, t) => {
      fit(k, g);
      U.t.value = t;
      v.L.forEach(([x, y, q], i) => v.set(i, x + 0.12 * Math.sin(t * (1 + q) + i), y + 0.12 * Math.cos(t * (1.2 + q) + i * 2)));
      v.c.done();
    };
  },
  (k) => {
    k.title("A particle races through");
    const { g, U, r } = panel(k), v = vapour(g, 60, r - 0.25), a = makeParticle("alpha", g), h = halo("#ffb060", 1.6, 1, 11), io = crowd(26, new T.SphereGeometry(1, 16, 12), flesh("#fff", { inst: true, gloss: 1.1, glow: 0.25 }), g);
    g.add(h);
    k.tag(g, "Charged molecules", "they stay behind", [-1, -0.05], [-4.1, -1.3], 2, "#e0a01e", { tallTo: [-1.2, -3.1] });
    k.tag(g, "Electrons", "knocked out", [0.7, 0.62], [4.1, 1.7], 3, "#2f86de", { tallTo: [1.2, 3.12] });
    return (u, t) => {
      fit(k, g);
      U.t.value = t;
      const c = Math.min(1.35, u % 5 * 0.42), x = mix(-2.7, 2.7, c), on = c < 1;
      a.visible = on;
      a.position.set(x, 0, 0.5);
      a.rotation.z = t * 6;
      h.position.set(x, 0, 0.6);
      h.power(on ? 0.9 : 0);
      v.L.forEach(([X, y, q], i) => v.set(i, X + 0.1 * Math.sin(t + i), y + (Math.abs(y) < 0.35 ? Math.sign(y || 1) * 0.35 : 0) + 0.1 * Math.cos(t * (1 + q) + i)));
      v.c.done();
      for (let i = 0; i < 13; i++) {
        const px = mix(-2.2, 2.2, i / 12);
        if (px < x) {
          const e = clamp((x - px) * 1.2, 0, 1);
          io.set(i, px, 0.06 * Math.sin(i * 3), 0.3, 0.12, "#ffd23f");
          io.set(i + 13, px + 0.15, (i % 2 ? 1 : -1) * mix(0.1, 0.62, e) + 0.04 * Math.sin(t * 5 + i), 0.3, 0.065, "#4fb0ff");
        } else {
          io.off(i);
          io.off(i + 13);
        }
      }
      io.done();
    };
  },
  (k) => {
    k.title("Drops grow around them");
    const { g, U, r } = panel(k), v = vapour(g, 78, r - 0.2), dr = crowd(13, new T.SphereGeometry(1, 30, 22), flesh("#fff", { inst: true, gloss: 1.6, sss: 1.5, rim: "#ffffff" }), g);
    k.tag(g, "The white line", "a row of tiny drops, not the particle", [0.75, 0.1], [4.05, 1.6], 2, "#2f86de", { tallTo: [0, 3.12] });
    return (u, t) => {
      fit(k, g);
      U.t.value = t;
      const q = ease(clamp((u % 7 - 0.4) / 3.6, 0, 1));
      for (let i = 0; i < 13; i++) dr.set(i, mix(-2.2, 2.2, i / 12), 0.05 * Math.sin(i * 3), 0.25, mix(0.1, 0.2, q) * (1 + 0.03 * Math.sin(t * 3 + i)), i ? "#eef8ff" : "#eef8ff");
      dr.done();
      v.L.forEach(([X, y], i) => {
        const n = Math.round((clamp(X, -2.2, 2.2) + 2.2) / 4.4 * 12), px = mix(-2.2, 2.2, n / 12), near = Math.abs(y) < 1.5, e = near ? clamp(q * 1.5 - seed(i) * 0.5, 0, 1) : 0, x1 = mix(X, px, e), y1 = mix(y, 0, e);
        e > 0.93 ? v.c.off(i) : v.set(i, x1 + 0.06 * Math.sin(t * 2 + i), y1 + 0.06 * Math.cos(t * 2 + i), 0.085);
      });
      v.c.done();
    };
  },
  (k) => {
    k.title("Three kinds of tracks");
    const g = k.add(new T.Group()), H = ["alpha", "beta", "muon"].map((q) => makeHolder(q, g));
    H.forEach((h) => {
      h.a.visible = false;
    });
    const n = [["Alpha particle", "heavy: short and thick"], ["Electron", "light: thin and wiggly"], ["Muon", "very fast: thin and straight"]].map(([a, b], i) => k.tag(g, a, b, [0, 0], [0, 0], 0.5 + i * 1.6, KIND[["alpha", "beta", "muon"][i]].c));
    const P = ["alpha", "beta", "muon"].map((q) => makeParticle(q, g));
    return (u, t) => {
      const w = k.tall;
      H.forEach((h, i) => {
        const s = w ? 1.45 : 2.35, x = w ? -1.7 : (i - 1) * 4, y = w ? 2 - i * 2.35 : 0.15;
        h.g.position.set(x, y, 0);
        h.g.scale.setScalar(s);
        n[i].at = [x + (w ? 0.9 : 0), y - (w ? 0 : 1.45)];
        n[i].to = n[i].tallTo = [w ? 1.75 : x, w ? y : -2.35];
        P[i].position.set(x + (w ? -0.75 : -1.05), y + (w ? 0.75 : 1.1), 1);
        P[i].scale.setScalar((w ? 0.9 : 1.35) * (1 + 0.05 * Math.sin(t * 2 + i)));
        if (!i) P[i].rotation.y = t * 0.8;
      });
    };
  },
  (k) => {
    k.title("Muons are born in the sky");
    const g = k.add(new T.Group()), sky = mesh(new T.PlaneGeometry(9, 5.2), new T.ShaderMaterial({ vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;void main(){vec3 c=mix(vec3(.62,.84,.98),vec3(.10,.24,.58),smoothstep(.0,.62,u.y));c=mix(c,vec3(.02,.04,.14),smoothstep(.62,1.,u.y));float s=fract(sin(dot(floor(u*vec2(90.,52.)),vec2(12.9,78.2)))*43758.5);c+=step(.985,s)*smoothstep(.7,.95,u.y)*.8;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}" }), 0, 0, -1, g);
    sky.castShadow = false;
    mesh(box(9, 0.5, 0.5, 0.06), flesh("#6fb84a", { gloss: 0.2 }), 0, -2.55, -0.6, g);
    mesh(box(0.9, 0.6, 0.5, 0.04), flesh("#fff3dc", { gloss: 0.3 }), 0, -2, -0.3, g);
    mesh(new T.ConeGeometry(0.78, 0.5, 4).rotateY(0.785), flesh("#d8604f", { gloss: 0.3 }), 0, -1.46, -0.3, g);
    const p = makeParticle("alpha", g), h = halo("#ffb060", 1.4, 1, 11), M = [...Array(7)].map(() => makeParticle("muon", g)), hit = halo("#ffffff", 2.6, 1, 12);
    g.add(h, hit);
    p.scale.setScalar(0.7);
    k.tag(g, "Particle from space", "hits the air 15 km up", [-0.3, 1.5], [-3, 1.75], 0.4, "#ff7a3c", { tallTo: [-1.7, 2.9] });
    k.tag(g, "Muons", "one flies through your hand every second", [1, -0.5], [3.1, -0.2], 2, "#34b86a", { tallTo: [1.2, -3.1] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.66 : 1);
      g.position.set(0, k.tall ? 0.1 : -0.42, 0);
      sky.scale.set(k.tall ? 0.98 : 1, 1, 1);
      const c = u % 4 / 4, a = clamp(c / 0.3, 0, 1), b = clamp((c - 0.3) / 0.6, 0, 1);
      p.visible = a < 1;
      p.position.set(mix(-1.6, -0.2, a), mix(2.5, 1.25, a), 0.2);
      p.rotation.z = t * 5;
      h.position.copy(p.position);
      h.power(a < 1 ? 0.8 : 0);
      hit.position.set(-0.2, 1.25, 0.3);
      hit.power(b > 0 && b < 0.3 ? 1 - b / 0.3 : 0);
      M.forEach((m, i) => {
        const x1 = -0.2 + (i - 3) * 1.1;
        m.visible = b > 0 && b < 1;
        m.position.set(mix(-0.2, x1, b), mix(1.25, -2.4, b), 0.2);
        m.rotation.z = Math.atan2(-3.65, x1 + 0.2);
        m.scale.setScalar(0.62);
      });
    };
  }
]);

// app/labs/cloud-lab.js
import { KIND as KIND2, KS, RATE, STONE, SHIELD, RAD as RAD2, track } from "./cloud-chem.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>Tiny particles fly through us all the time. In cold fog each one leaves a white line of drops, so we can see where it was.</p></div>
<div><h3>How the rounds work</h3><p><b>Catch the tracks:</b> wet the felt, slide the dry ice under the floor and swing up the big mirror. Then press every track before it fades. Thirty seconds!</p><p><b>Who was that?</b> One track on a card. Thick and short, thin and wiggly, or thin and straight? Drag the card to the right window, eight times.</p><p><b>Stop them:</b> a stone sends out particles. Put paper, aluminium and thick lead in front of it and watch which tracks are missing.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Be silent for one minute.</b> It works. Everybody will point at the tracks.</li><li><b>Follow one track.</b> First sharp, then wide, then it sinks: it is only fog.</li><li><b>Take the stone away.</b> The tracks do not stop. They come from the air, the ground and the sky.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Can we see the particle, or only where it was?</li><li>Why is the alpha track so short?</li><li>Why can a sheet of paper stop alpha particles, but nothing here stops muons?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>A cloud chamber from a glass tank, pure alcohol and dry ice works in a classroom. Dry ice is 78 degrees below zero: thick gloves, tongs, an open window, never a closed container. Alcohol burns: no flame, no sparks. Radioactive sources only with the rules of your school. You do not need one, the sky is enough.</p></div>
<div><h3>Where it fits</h3><p>Grades 10 and 11: structure of the atom, radioactivity, alpha and beta rays (NGSS HS-PS1-8 and HS-PS4-5). In Georgia: grade 10, structure of the atom and radioactive decay, together with physics.</p></div>
<div><h3>What is real and what is simplified</h3><p>The shapes and lengths of the tracks are as in a real chamber of 20 centimetres. The mirror shows its floor from above, much larger. In a real chamber you see even more muons, about one a minute for every square centimetre. The colours appear only when you catch a track, real tracks are all white. Alpha particles fly about 4 cm in air, muons cross everything. Three millimetres of aluminium stop most electrons, five centimetres of lead stop all of them, but not a muon. In a real box many tracks are faint or cut off, and naming them is harder. The stone is a weak mineral as in a school collection, and its electrons are drawn a little more often than its other rays, which leave no track here.</p></div>`;
var LEARNED = ["Particles fly through us all the time.", "In cold fog each one leaves a line of drops.", "Paper stops alpha particles, nothing here stops muons."];
var ASK = [
  { q: "What is the white line?", right: "Tiny drops of alcohol", wrong: ["The particle itself", "A scratch in the glass"], why: "The particle is gone at once. It leaves charged molecules, and drops grow on them, like the trail behind a plane." },
  { q: "Why is the alpha track short and thick?", right: "It is heavy and hits a lot", wrong: ["It is very fast", "It falls down"], why: "It pulls electrons out of very many molecules. That makes many drops and uses up its energy after a few centimetres." },
  { q: "A sheet of paper stops alpha particles. What about your skin?", right: "It stops them, too", wrong: ["They fly right through", "They bounce back as light"], why: "The outer skin is enough. Alpha rays are dangerous when the source gets inside the body, by breathing or eating." }
];
var MID = -1.05;
var MY = 3.86;
var MS = 0.93;
var HX = 3.05;
var HY = { alpha: 5.62, beta: 4.02, muon: 2.42 };
var SEC = 30;
var WX = -1.3;
var SHIELDS = ["paper", "alu", "lead"];
var SN = { paper: "Paper", alu: "Aluminium, 3 mm", lead: "Lead, 5 cm" };
var SHORT = { alpha: "Alpha", beta: "Electron", muon: "Muon" };
var ONE = { alpha: "Alpha particle!", beta: "Electron!", muon: "Muon!" };
var TINT = { alpha: 1, beta: 2, muon: 3 };
var cloud_lab_default = kitLab({
  id: "cloud",
  sunny: true,
  title: "Cloud chamber",
  blurb: "An empty glass. Then white tracks appear out of nowhere.",
  topic: "Radioactivity",
  steps: 5,
  notes,
  learned: LEARNED,
  film: { create: createCloudFilm, at: [7, 14, 21, 31], end: 40, captions: [[0, "Over the ice-cold floor the air is full of alcohol vapour. It is ready to become drops."], [7, "A particle races through and pulls electrons out of molecules. A row of charged molecules stays behind."], [14, "The vapour gathers around them. Every one becomes a drop, and together they make a white line."], [21, "You can tell them apart. Heavy ones make short, thick lines, light ones make thin and wiggly lines."], [31, "Muons are born when particles from space hit the air. They reach the ground, day and night."]] },
  build(c) {
    const { S, stage } = c, H = c.hands, K = makeSet(c, ["all"], { wide: 11.4, shift: -0.5, big: [0.52, 5.35, 0.9, -0.62], tall: 6.5, lift: 3.1, bounds: [9, 6, 3.1], ptall: 7.2, plift: 3, small: 0.56, phone: [0.25, 2.5, 7.9, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop } = X, g = G.all;
    K.show("all");
    const ch = makeChamber(g), mir = makeMirror(g), tr = makeTracks(), bottle = makeBottle(g), white = flesh2("#fbf8f2", { gloss: 0.8 }), steel = metal2("#d5dce5", { rough: 0.3 });
    ch.g.add(tr.box);
    mir.g.add(tr.screen);
    tr.screen.scale.setScalar(mir.R / RAD2);
    tr.screen.position.z = 0.03;
    const arms = [-1, 1].map((k) => {
      const a = new T2.Group();
      g.add(a);
      mesh2(new T2.CylinderGeometry(0.065, 0.065, 1, 20).translate(0, 0.5, 0), steel, 0, 0, 0, a);
      mesh2(new T2.CylinderGeometry(0.34, 0.4, 0.1, 40), white, 0, 0.05, 0, a);
      mesh2(new T2.SphereGeometry(0.13, 24, 18), steel, 0, 1, 0, a);
      a.position.set(MID + k * 2.52, 0, -0.12);
      return a;
    });
    const temp = label(0.78, 700, 96), tsub = label(0.36, 1100, 88), sec = label(0.62, 800, 96), nm = [0, 1, 2, 3].map(() => {
      const l = label(0.4, 900, 92);
      l.visible = false;
      g.add(l);
      return { l, t: 9, x: 0, y: 0 };
    }), rings = nm.map(() => {
      const m = mesh2(new T2.TorusGeometry(1, 0.045, 10, 60), new T2.MeshBasicMaterial({ color: "#fff", transparent: true, depthTest: false, toneMapped: false }), 0, 0, 0, g);
      m.renderOrder = 14;
      m.visible = false;
      m.castShadow = false;
      m.userData.fit = false;
      return m;
    });
    g.add(temp, tsub, sec);
    let ni = 0;
    const hold = Object.fromEntries(KS.map((k) => [k, makeHolder(k, g)])), hl = Object.fromEntries(KS.map((k) => {
      const l = label(0.34, 1e3, 90);
      g.add(l);
      return [k, l];
    })), card = makeCard();
    H.add("card", card.g, { kind: "drop", name: "Track card", again: true });
    const mirror = H.add("mir", (() => {
      const w = new T2.Group();
      w.userData = { mouth: 4.7, hit: [2.3, 4.7] };
      return w;
    })(), { kind: "tap", name: "Press a track", contact: false, quiet: true });
    void mirror;
    for (const k of SHIELDS) H.add("s-" + k, makeSheet(k), { kind: "drop", name: SN[k] });
    const src = new T2.Group();
    mir.g.add(src);
    src.position.set(-1.78, 0, 0.1);
    makeStone(src);
    const sl = label(0.32, 700, 90);
    g.add(sl);
    const bars = Object.fromEntries(SHIELDS.map((k) => {
      const b = makeBar(k, mir.g);
      b.position.set(WX * mir.R / RAD2, 0, 0.05);
      return [k, b];
    }));
    const beam = mesh2(new T2.CylinderGeometry(1.9, 0.95, 1, 60, 1, true).translate(0, 0.5, 0), new T2.ShaderMaterial({ transparent: true, depthWrite: false, side: T2.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: "varying float u;void main(){u=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying float u;uniform float k;void main(){gl_FragColor=vec4(.86,.96,1.,k*.26*(1.-u*.75));}" }), MID, 1.2, 0.6, g);
    beam.castShadow = false;
    beam.userData.fit = false;
    beam.renderOrder = 5;
    let wet = 0, wv = 0, ice = 0, iv = 0, cold = 0, up = 0, uv = 0, got = { alpha: 0, beta: 0, muon: 0 }, combo = 0, bestC = 0, clock = 0, first = 0, wall = "", q = "", qp = null, tot = 0, ok = 0, last = false, sorted = 0, passed = { alpha: 0, beta: 0, muon: 0 }, thr = { alpha: 0, beta: 0, muon: 0 }, inT = 0, pv = V2();
    const sum = () => got.alpha + got.beta + got.muon, ready = () => {
      wet = wv = ice = iv = cold = up = uv = 1;
    }, zero = () => {
      got = { alpha: 0, beta: 0, muon: 0 };
      thr = { alpha: 0, beta: 0, muon: 0 };
      combo = bestC = 0;
      tr.clear();
      nm.forEach((n) => {
        n.t = 9;
      });
    };
    const spawn = (k, o, life) => {
      const L = tr.add(k, track(k, o), { life: life || (k === "alpha" ? 4.6 : 3.8) });
      if (cold > 0.5 && S.phase !== "done") c.sound.pop(k === "alpha" ? 300 : 900 + Math.random() * 300, k === "alpha" ? 0.05 : 0.016, 0.6);
      return L;
    }, flow = (f, m = 1) => {
      for (const k of KS) if (Math.random() < RATE[k] * f * m) spawn(k);
    };
    const world = (L, u) => mir.g.localToWorld(tr.at(L, u, pv).multiplyScalar(mir.R / RAD2)), local = (L, u) => {
      const p = world(L, u);
      return [(p.x - K.B.position.x) / K.sc, (p.y - K.B.position.y) / K.sc];
    }, free = () => tr.live.filter((L) => !L.caught && tr.U.t.value - L.born < L.life * 0.85), take = (L) => {
      L.caught = true;
      tr.tint(L, TINT[L.kind]);
      got[L.kind]++;
      combo++;
      bestC = Math.max(bestC, combo);
      const [x, y] = local(L, 0.5), n = nm[ni], rr = rings[ni];
      ni = (ni + 1) % nm.length;
      n.t = 0;
      n.x = x;
      n.y = y;
      n.l.say(ONE[L.kind]);
      rr.material.color.set(KIND2[L.kind].c);
      rr.position.set(x, y, 0.7);
      c.sound.note(392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, combo - 1)] / 12), 0.11, 1.2);
      pop(x, y, 0.7, 12, [KIND2[L.kind].c, "#ffffff"], 2.4, 0.09, 0.7);
      hold[L.kind].hit = 1;
      c.refresh();
    };
    const press = (spot) => {
      if (!["hunt", "try"].includes(S.phase)) return;
      let best = null, d0 = spot ? Math.max(30, stage.vh * 0.055) : 1e9;
      for (const L of free()) {
        if (!spot) {
          if (!best || L.born > best.born) best = L;
          continue;
        }
        for (let i = 0; i <= 24; i++) {
          const [x, y] = stage.toPixels(world(L, i / 24).clone()), d = Math.hypot(x - spot[0], y - spot[1]);
          if (d < d0) {
            d0 = d;
            best = L;
          }
        }
      }
      if (best) {
        take(best);
        if (S.phase === "try" && ++first >= 3) {
          c.go("hunt");
        }
      } else {
        combo = 0;
        c.sound.pop(160, 0.08, 0.7);
      }
    };
    const ask = () => {
      let k;
      do
        k = KS[Math.floor(Math.random() * 3)];
      while (k === q && Math.random() < 0.6);
      q = k;
      for (let i = 0; i < 40; i++) {
        qp = track(k);
        if (qp.length > (k === "alpha" ? 118 : k === "beta" ? 100 : 80)) break;
      }
      tr.clear();
      tr.add(k, qp, { life: 60, pace: 0.6 });
      card.draw(k, qp);
      c.go("sort");
    }, tell = (k) => {
      if (S.phase !== "sort") return;
      last = k === q;
      tot++;
      if (last) ok++;
      const L = tr.live[0];
      if (L) tr.tint(L, TINT[q]);
      hold[q].hit = 1;
      c.chord(last, 523 + ok * 25);
      c.go("said");
    };
    const eyeHold = (k) => K.target(HX, HY[k] - 0.45, { r: 1.05, z: 0.6, near: true, label: NAME[k], kind: k }), inMir = () => K.target(MID, MY, { r: 2.6, z: 0.6, label: "the mirror" }), NAME = { alpha: "Alpha particle", beta: "Electron", muon: "Muon" }, setWall = (k) => {
      wall = k;
      inT = 1e-3;
      c.sound.pop(k === "lead" ? 110 : 340, k === "lead" ? 0.3 : 0.12, 0.8);
      thr = { alpha: 0, beta: 0, muon: 0 };
      passed = { alpha: 0, beta: 0, muon: 0 };
      rg.hit(MID + WX * 0.75, MY, 0.6, 2, "#ffffff", 0.5);
      c.go("see-" + k);
    };
    const shieldPhase = (k, hint) => ({ items: ["s-" + k], next: () => ({ key: "s-" + k, to: inMir() }), hint, stuck: "Drag it from the desk into the mirror.", buttons: [["Put it in", () => H.auto("s-" + k, inMir()), "aid"]] }), look = (h, next, secs = 7) => ({ quiet: true, hint: h, secs, to: next });
    return {
      first: "watch",
      views: (m) => m,
      modes: { watch() {
        wet = wv = ice = iv = cold = up = uv = 0;
        wall = "";
        first = 0;
        zero();
        c.go("bet");
      }, who() {
        ready();
        wall = "";
        tot = ok = 0;
        q = "";
        zero();
        ask();
      }, stop() {
        ready();
        wall = "";
        inT = 0;
        zero();
        c.go("stone");
      } },
      phases: {
        bet: { step: 1, hint: "A clean, empty glass. What will we see inside when its floor gets ice-cold?", buttons: [["Nothing", c.bet("right", 0, "wet")], ["Snow", c.bet("right", 0, "wet")], ["White lines", c.bet("right", 1, "wet")]] },
        wet: { step: 1, hint: () => wet > 0.5 ? "The felt gets darker and darker. Alcohol sinks down into the glass." : "Rub to and fro: soak the purple felt with alcohol.", hand: { kind: "rub", name: "Rub to and fro", at: [MID, 1.75], z: 2.6, hit: 1.3, len: 8, span: 1.7, move: (k) => {
          wet = k;
        }, run: () => {
          wet = 1;
          c.chord(true, 440);
          c.go("ice");
        } }, buttons: [["Wet the felt", () => c.hand().auto(), true]], stuck: "Hold the round handle and rub left and right." },
        ice: { step: 2, hint: () => ice > 0.6 ? "Look at the thermometer, and at the frost!" : "Slide the dry ice under the black floor. It is 78 degrees below zero!", hand: { name: "Slide the dry ice in", a: [MID + 3, 0.6], b: [MID + 0.3, 0.6], z: 3.4, stay: true, drag: 2.6, move: (k) => {
          ice = k;
        }, run: () => {
          ice = 1;
          c.chord(true, 494);
          c.go("chill");
        } }, buttons: [["Slide it in", () => c.hand().auto(), true]], stuck: "Drag the round handle to the left." },
        chill: { step: 2, quiet: true, hint: () => S.t < 4 ? "The floor gets colder than any winter. Fog appears …" : "There! White lines, out of nowhere!" },
        lift: { step: 3, hint: () => up > 0.5 ? "Now everybody can see the floor from above!" : "Too small for the whole class. Swing up the big mirror!", hand: { name: "Swing up the mirror", a: [MID + 3.05, 1.5], b: [MID + 3.05, 4.9], z: 1.6, stay: true, drag: 2.6, move: (k) => {
          up = k;
        }, run: () => {
          up = 1;
          c.chord(true, 587);
          c.go("try");
        } }, buttons: [["Swing it up", () => c.hand().auto(), true]], stuck: "Drag the round handle upwards." },
        try: { step: 4, items: ["mir"], hint: () => first ? `${first} of 3. Press the next one!` : "Each line shows where a particle flew just now. Press a line before it fades!", buttons: [["Catch one", () => press(null), "aid"]], stuck: "Press right on a white line in the mirror." },
        hunt: { step: 5, items: ["mir"], enter: () => {
          got = { alpha: 0, beta: 0, muon: 0 };
          combo = bestC = 0;
          clock = 0;
        }, hint: () => combo > 4 ? `${combo} in a row! Go on!` : "Catch as many as you can!", buttons: [["Catch one", () => press(null), "aid"]], stuck: "Press right on a white line in the mirror." },
        sort: { items: ["card"], next: () => null, hint: () => `${tot + 1} of 8. Who left this track? Drag the card to the right window.`, buttons: () => KS.map((k) => [KIND2[k].look, () => tell(k), "aid"]), stuck: "Is it thick or thin? Is it straight or wiggly?" },
        said: { quiet: true, hint: () => `${last ? "Right" : "No"}: ${KIND2[q].name}. ${KIND2[q].why}` },
        stone: { step: 1, quiet: true, hint: "A stone from the mountains lies in the chamber. It sends out particles, all by itself!" },
        guess: { hint: "Which tracks will a thin sheet of paper stop?", buttons: [["The thick ones", c.bet("right", 1, "put-paper")], ["The thin ones", c.bet("right", 0, "put-paper")], ["None of them", c.bet("right", 0, "put-paper")]] },
        "put-paper": shieldPhase("paper", "Put the paper in front of the stone."),
        "see-paper": look(() => S.t < 3 ? "Look at the thick ones …" : "The thick alpha tracks stop at the paper. The thin ones fly right through.", "put-alu", 8),
        "put-alu": shieldPhase("alu", "Now a metal sheet, 3 millimetres thick."),
        "see-alu": look(() => S.t < 3 ? "And the thin ones?" : "Now the electrons stop, too.", "put-lead", 7),
        "put-lead": shieldPhase("lead", "Can anything stop the muons from the sky? Try 5 centimetres of lead!"),
        "see-lead": look(() => S.t < 3.5 ? "Wait for a green one …" : "No chance! A muon flies through the lead as if it were air. Only metres of rock can stop it.", "", 9.5),
        done: {}
      },
      targets: (i) => i.key === "card" ? KS.map(eyeHold) : i.key.startsWith("s-") ? [inMir()] : [],
      onDrop(i, t) {
        if (i.key === "card") tell(t?.kind || q);
        else if (i.key.startsWith("s-")) setWall(i.key.slice(2));
      },
      onTap(i, at) {
        if (i.key === "mir") press(at || null);
      },
      layout: (k) => K.layout(k),
      tick(f, t, p) {
        X.tick(f, t);
        const z = c.narrow ? 1.5 : 1;
        if (S.z !== z) {
          S.z = z;
          for (const l of [tsub, sec, sl, ...Object.values(hl), ...nm.map((n) => n.l)]) {
            l.scale.multiplyScalar(z / (l.zz || 1));
            l.zz = z;
          }
        }
        const mode = S.mode, build = mode === "watch";
        wv += (wet - wv) * damp2(8, f);
        iv += (ice - iv) * damp2(8, f);
        uv += (up - uv) * damp2(9, f);
        if (ice > 0.96 && p !== "ice") cold = Math.min(1, cold + f / 4.5);
        const k = ease2(clamp2(uv, 0, 1));
        ch.g.visible = build || k < 0.98;
        ch.g.scale.setScalar(mix2(0.98, 0.37, k));
        ch.g.position.set(MID, 0, mix2(0, 2, k));
        ch.tray.position.set(mix2(3, 0, ease2(iv)), 0, mix2(3, 0, ease2(clamp2(iv * 1.5, 0, 1))));
        ch.tray.visible = p !== "bet" && p !== "wet";
        ch.tick(f, t, cold, wv);
        const px = stage.gl.domElement.height / (2 * Math.tan(stage.camera.fov * Math.PI / 360)) * stage.camera.zoom * K.sc;
        tr.tick(f, px * mix2(1, 0.93, k));
        tr.box.visible = ch.g.visible;
        bottle.g.visible = p === "wet";
        if (bottle.g.visible) {
          const a = 1.57 - wv * 9.4 + 0.2 * Math.sin(t * 2);
          bottle.g.position.set(MID + Math.cos(a) * 2.15 + 0.55, 2.35 + 0.06 * Math.sin(t * 5), Math.sin(a) * 2 + 0.1);
          bottle.b.rotation.z = 0.3;
          if (c.hands.touching || c.hand()?.held) {
            if (Math.random() < f * 14) pop(MID + Math.cos(a) * 2.15, 3, Math.sin(a) * 2 + 0.3, 2, ["#b79cff", "#8a62e8"], 1, 0.07, 0.5);
          }
        }
        if (iv > 0.05 && Math.random() < f * (build && k < 0.5 ? 34 : 10) && ch.g.visible) {
          const a = Math.random() * 3.14, s = mix2(1, 0.37, k), tx = MID + mix2(3, 0, ease2(iv)) * s;
          K.puff(tx + Math.cos(a) * 2.5 * s, 0.62 * s, ch.g.position.z + (Math.sin(a) * 2.75 + (1 - iv) * 2.6) * s, 1, 1.15 * s, -0.2 * s, "#ffffff", 0.5 * s);
        }
        temp.visible = tsub.visible = build && ["ice", "chill", "lift"].includes(p) && k < 0.4;
        if (temp.visible) {
          const d = Math.round(mix2(20, -60, ease2(cold) * 0.55 + 0.45 * ease2(iv) * (cold > 0 ? 1 : 0.4)));
          temp.position.set(c.narrow ? MID : 3.1, c.narrow ? 5.9 : 5.3, 0.5);
          tsub.position.set(c.narrow ? MID : 3.1, c.narrow ? 5.2 : 4.68, 0.5);
          temp.say(`${d < 0 ? "−" : ""}${Math.abs(d)} °C`);
          tsub.say("the black floor");
        }
        const lying = 1 - k;
        mir.g.visible = k > 0.01 || p === "lift";
        mir.g.rotation.x = -Math.PI / 2 * 0.93 * lying;
        mir.g.scale.setScalar(MS);
        mir.g.position.set(MID, mix2(3.15, MY, k), mix2(0.2, 0, k));
        mir.tick(f, 0.35 + 0.65 * cold);
        arms.forEach((a) => {
          a.visible = mir.g.visible && k > 0.02;
          a.children[0].scale.y = mir.g.position.y;
          a.children[2].position.y = mir.g.position.y;
        });
        beam.visible = build && k > 0.5;
        beam.material.uniforms.k.value = (k - 0.5) * 2;
        K.at(H.items.mir, MID, MY - 2.35, 0.5);
        const run = cold > 0.8;
        if (run && (p === "chill" && S.t > 3.4 || p === "lift")) flow(f, 1.1);
        if (p === "try") flow(f, tr.live.length < 3 ? 2.2 : 0.8);
        if (p === "hunt") flow(f, 1.15);
        if (p === "done" && mode !== "who") flow(f, 0.7);
        if (mode === "stop" && p !== "done") {
          for (const q2 of ["alpha", "beta"]) if (Math.random() < STONE[q2] * f) {
            const thru = !wall || Math.random() < SHIELD[wall][q2], a = (Math.random() - 0.5) * 1.5, L = spawn(q2, { from: [-1.95, (Math.random() - 0.5) * 0.4], dir: a, wall: thru ? void 0 : WX - 0.1 }, 3);
            void L;
            if (wall) thr[q2] += thru ? 1 : 0;
          }
          if (Math.random() < f * (p === "see-lead" ? 0.95 : 0.45)) {
            const L = spawn("muon", p === "see-lead" ? { through: [WX + 0.5, (Math.random() - 0.5) * 1.4], dir: (Math.random() - 0.5) * 0.7 } : {}, 3.4);
            if (p === "see-lead") tr.tint(L, 3);
            thr.muon++;
          }
        }
        if (p === "chill" && S.t > 7.5) c.go("lift");
        if (p === "hunt") {
          clock += f;
          const s = Math.ceil(SEC - clock);
          if (s !== S.sc) {
            S.sc = s;
            c.refresh();
            if (s <= 5 && s > 0) c.sound.note(660, 0.06, 0.4);
          }
          if (clock >= SEC) {
            const m = { ...got };
            c.addRun({ k: "watch", n: sum() });
            c.win({ watch: 1, m, all: sum(), row: bestC }, sum() > 0 ? void 0 : false);
          }
        }
        if (p === "said" && S.t > 3.8) {
          if (tot >= 8) {
            c.addRun({ k: "who", n: ok });
            c.win({ who: 1, ok }, ok > 5 ? void 0 : false);
          } else ask();
        }
        if (p === "stone" && S.t > 5) c.go("guess");
        if (p.startsWith("see-")) {
          const [nx, sc] = { "see-paper": ["put-alu", 8], "see-alu": ["put-lead", 7], "see-lead": ["", 10] }[p];
          if (S.t > sc) {
            if (nx) c.go(nx);
            else {
              c.addRun({ k: "stop", n: 1 });
              c.win({ stop: 1 });
            }
          }
        }
        const w3 = Math.floor(S.t);
        if (w3 !== S.w3) {
          S.w3 = w3;
          if (p === "chill" || p.startsWith("see-")) c.refresh();
        }
        if (mode === "stop" && inT) inT = Math.min(1, inT + f * 3);
        src.visible = mode === "stop";
        for (const b of SHIELDS) {
          bars[b].visible = wall === b;
          if (wall === b) {
            bars[b].scale.set(1, 1, 1);
            bars[b].position.y = (1 - ease2(inT)) * 1.6;
          }
        }
        sl.visible = mode === "stop";
        sl.position.set(MID - 1.62, MY - 0.72, 0.6);
        sl.say("Stone");
        const hv = k > 0.9 && p !== "lift" && mode !== "none";
        for (const q2 of KS) {
          const h = hold[q2];
          h.g.visible = hl[q2].visible = hv && !(mode === "watch" && p === "try" && first === 0 && S.t < 0);
          if (!hv) continue;
          h.sample(mode !== "who");
          h.hit = Math.max(0, (h.hit || 0) - f * 1.8);
          h.g.position.set(HX, HY[q2], 0.1);
          h.g.scale.setScalar((c.narrow ? 0.98 : 0.84) * (1 + 0.16 * Math.sin((h.hit || 0) * Math.PI)));
          h.rim.uniforms.glow.value = 0.1 + 0.6 * (h.hit || 0);
          h.a.rotation.y = t * 0.7;
          const block = wall && SHIELD[wall][q2] < 0.5, stopd = q2 === "muon" ? false : block;
          hl[q2].position.set(HX, HY[q2] - 0.86, 0.5);
          hl[q2].say(mode === "watch" ? `${SHORT[q2]}: ${got[q2]}` : mode === "stop" && wall && S.phase.startsWith("see-") && S.t > 2.5 ? `${SHORT[q2]}: ${stopd ? "stopped" : "flies through"}` : NAME[q2]);
        }
        nm.forEach((n, i) => {
          n.t += f;
          const v = n.t < 1.3, r2 = rings[i];
          n.l.visible = v;
          r2.visible = v && n.t < 0.6;
          if (v) {
            n.l.position.set(n.x, n.y + 0.45 + n.t * 0.35, 0.9);
          }
          if (r2.visible) {
            r2.scale.setScalar(0.25 + n.t * 1.1);
            r2.material.opacity = 1 - n.t / 0.6;
          }
        });
        sec.visible = p === "hunt";
        sec.position.set(c.narrow ? MID : HX - 0.1, c.narrow ? 6.62 : 0.95, 0.8);
        if (sec.visible) sec.say(`${Math.max(0, Math.ceil(SEC - clock))} s`);
        K.at(H.items.card, MID, 0.02, 2.7, H.held !== H.items.card && H.busy !== H.items.card);
        SHIELDS.forEach((s2) => K.at(H.items["s-" + s2], MID, 0.02, 2.6, H.held !== H.items["s-" + s2] && H.busy !== H.items["s-" + s2]));
        K.dim(f, 0.04);
        return { look: p === "done" ? null : K.look(MID, k > 0.5 ? MY : 1.6), wow: p === "chill" && S.t > 4 ? 0.8 : p === "hunt" ? 0.3 : 0 };
      },
      over: (r) => r.watch ? `${r.all} particles caught, out of nowhere!` : r.who ? `${r.ok} of 8 named.` : "Paper, metal, lead, and the muons laugh.",
      after: (r) => r.watch ? [["Who was that?", "who"], ["Stop them", "stop"], ["Again", "watch"]] : r.who ? [["Eight new tracks", "who"], ["Stop them", "stop"]] : [["Who was that?", "who"], ["Catch again", "watch"]],
      next: [["Who was that?", "Sort eight tracks", "who", "who"], ["Stop them", "Paper, metal and a stone", "stop", "stop"], ["What is the white line?", "Drops on charged molecules", "film"]],
      card: (r) => r.watch ? { n: r.all, unit: "", label: "particles caught in 30 seconds", say: S.right ? "You guessed right: white lines in an empty glass." : "The glass was never empty. Particles fly through everything.", bars: KS.map((k) => ({ name: KIND2[k].name, v: r.m[k] + 0.2, text: `${r.m[k]}`, fill: KIND2[k].c })), ask: ASK[0] } : r.who ? { n: r.ok, unit: "/ 8", label: "tracks named", say: r.ok > 6 ? "You have the eyes of a physicist!" : "Look at the width first, then at the shape.", bars: KS.map((k) => ({ name: KIND2[k].name, v: 1, text: KIND2[k].look, fill: KIND2[k].c })), ask: ASK[1] } : { big: "Paper", n: 0, unit: "", label: "stops alpha particles", say: S.right ? "You guessed right." : "It stops the thick ones.", bars: [{ name: "Alpha particle", v: 1, text: "paper", fill: KIND2.alpha.c }, { name: "Electron", v: 3, text: "3 mm of metal", fill: KIND2.beta.c }, { name: "Muon from the sky", v: 10, text: "metres of rock", fill: KIND2.muon.c, main: true }], ask: ASK[2] },
      stats: () => S.mode === "who" ? [[`${Math.min(8, tot + (S.phase === "sort" ? 1 : 0))} / 8`, "track"], [`${ok}`, "right"], ["?", "who was it"]].slice(0, 2) : S.mode === "stop" ? [[wall ? wall === "paper" ? "Paper" : wall === "alu" ? "3 mm" : "5 cm" : "–", "shield"]] : [[S.phase === "hunt" ? `${Math.max(0, Math.ceil(SEC - clock))} s` : "30 s", "time"], [`${sum()}`, "caught"], [`${combo}`, "in a row"]],
      chartEmpty: "Every hunt of the class lands here.",
      row: (r) => r.k === "watch" ? ["Caught in 30 seconds", `${r.n}`, r.n * 2.2, "#4fb0ff"] : r.k === "who" ? ["Who was that?", `${r.n} / 8`, r.n * 12.5, "#e0a01e"] : ["Stop them", "✓", 100, "#34b86a"],
      leave() {
        tr.clear();
        K.dim(1, 0);
      },
      debug: { auto: () => c.hand().auto(), catch1: () => press(null), put: (k) => H.auto("s-" + k, inMir()), right: () => tell(q), wrong: () => tell(KS.find((k) => k !== q)), q: () => q, live: () => free().map((L) => [L.kind, ...stage.toPixels(world(L, 0.5).clone())]), info: () => [S.phase, sum(), combo, wet, ice, cold, up, wall] }
    };
  }
});
export {
  cloud_lab_default as default
};
