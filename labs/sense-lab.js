// app/labs/sense-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { label } from "../core/rice.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { playSet, bench, wood as wood2, matte as matte2 } from "../core/play.js";
import { flesh as flesh2, halo as halo2 } from "../core/hero.js";
import { crowd as crowd2 } from "../core/jelly.js";
import { sweep as pipe } from "../core/torso.js";
import { makeBrain } from "../core/reflex.js";

// app/core/sense.js
import * as T from "three";
import { V, clamp, mix, ease, calm } from "../core/util.js";
import { mesh, box, print, FONT } from "../core/kit.js";
import { crowd } from "../core/jelly.js";
import { makeStory } from "../core/story.js";
import { flesh, clear, syrup, heroEND, metal, halo } from "../core/hero.js";
import { matte, wood, lathe } from "../core/play.js";
import { sweep, lump } from "../core/torso.js";
var M = (hex, o = {}) => flesh(hex, { sss: 1.1, gloss: 0.6, bump: 0.4, rim: "#ffe6dc", ...o });
var PIC = { hill: (g, W, H) => {
  let q = g.createLinearGradient(0, 0, 0, H);
  q.addColorStop(0, "#4a9fe0");
  q.addColorStop(1, "#cfeaf8");
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#ffd23f";
  g.beginPath();
  g.arc(W * 0.78, H * 0.24, 46, 0, 7);
  g.fill();
  g.fillStyle = "#6f8fb0";
  g.beginPath();
  g.moveTo(0, H * 0.8);
  g.lineTo(W * 0.3, H * 0.28);
  g.lineTo(W * 0.5, H * 0.62);
  g.lineTo(W * 0.68, H * 0.4);
  g.lineTo(W, H * 0.8);
  g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(W * 0.3, H * 0.28);
  g.lineTo(W * 0.22, H * 0.42);
  g.lineTo(W * 0.29, H * 0.4);
  g.lineTo(W * 0.37, H * 0.44);
  g.fill();
  g.fillStyle = "#4f9a3a";
  g.fillRect(0, H * 0.74, W, H);
  g.fillStyle = "#7a4a22";
  g.fillRect(W * 0.14, H * 0.62, 18, 70);
  g.fillStyle = "#2f7a2a";
  g.beginPath();
  g.arc(W * 0.16, H * 0.56, 52, 0, 7);
  g.fill();
}, board: (g, W, H) => {
  g.fillStyle = "#1f5a48";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "#c98d55";
  g.lineWidth = 26;
  g.strokeRect(0, 0, W, H);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.font = `800 120px ${FONT}`;
  g.fillText("7 + 5 = 12", W / 2, H * 0.45);
  g.strokeStyle = "#ffd98a";
  g.lineWidth = 12;
  g.beginPath();
  g.arc(W * 0.3, H * 0.72, 44, 0, 7);
  g.moveTo(W * 0.58, H * 0.82);
  g.lineTo(W * 0.66, H * 0.6);
  g.lineTo(W * 0.74, H * 0.82);
  g.closePath();
  g.stroke();
}, book: (g, W, H) => {
  g.fillStyle = "#d9b27c";
  g.fillRect(0, 0, W, H);
  for (const k of [0, 1]) {
    g.fillStyle = "#fffdf4";
    g.fillRect(28 + k * (W / 2 - 14), 30, W / 2 - 42, H - 60);
    g.fillStyle = "#3a3f4a";
    for (let i = 0; i < 9; i++) if (!(k && i < 5)) g.fillRect(56 + k * (W / 2 - 14), 66 + i * 38, (W / 2 - 100) * (i % 3 === 2 ? 0.6 : 1), 12);
  }
  g.fillStyle = "#e0457c";
  g.beginPath();
  g.arc(W * 0.74, H * 0.3, 58, 0, 7);
  g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(W * 0.72, H * 0.27, 14, 0, 7);
  g.fill();
}, finger: (g, W, H) => {
  g.fillStyle = "#7fb7c8";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#e2a878";
  g.beginPath();
  g.roundRect(W * 0.32, H * 0.1, W * 0.36, H * 1.2, 110);
  g.fill();
  g.fillStyle = "#f7dccb";
  g.beginPath();
  g.roundRect(W * 0.385, H * 0.15, W * 0.23, H * 0.34, 70);
  g.fill();
  g.strokeStyle = "#b8764a";
  g.lineWidth = 7;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(W * 0.37, H * (0.64 + i * 0.045));
    g.quadraticCurveTo(W * 0.5, H * (0.665 + i * 0.045), W * 0.63, H * (0.64 + i * 0.045));
    g.stroke();
  }
} };
function makeView(w = 3.4, h = 2.4, parent) {
  const tx = {}, U = { a: { value: null }, b: { value: 0 }, f: { value: 1 } }, g = new T.Group(), m = mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;uniform sampler2D a;uniform float b,f;void main(){vec2 v=f>0.?u:1.-u;vec3 s=vec3(0.);float n=0.;for(int i=0;i<26;i++){float q=float(i),r=sqrt(q/26.)*b*.13,t=q*2.4;vec2 p=clamp(v+vec2(cos(t),sin(t)*1.4)*r,0.,1.);s+=texture2D(a,p).rgb;n+=1.;}gl_FragColor=vec4(s/n,1.);
#include <colorspace_fragment>
}` }), 0, 0, 0, g);
  m.castShadow = false;
  parent?.add(g);
  return { g, m, U, show(id, flip) {
    U.a.value = tx[id] ||= print(640, 448, PIC[id]);
    U.f.value = flip ? -1 : 1;
  }, blur(k) {
    U.b.value = k;
  } };
}
var Hash = "float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}";
function irisMat([a, b, d] = ["#0f5f86", "#6fdbe6", "#f3b33e"]) {
  return new T.ShaderMaterial({ side: T.DoubleSide, transparent: false, uniforms: { p: { value: 0.38 }, hole: { value: 0 }, cutz: { value: 9 }, lit: { value: 0 }, a: { value: new T.Color(a) }, b: { value: new T.Color(b) }, d: { value: new T.Color(d) } }, vertexShader: "varying vec2 q;void main(){q=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 q;uniform float p,hole,lit,cutz;uniform vec3 a,b,d;${Hash}
void main(){if(q.x>cutz)discard;float r=length(q);vec2 u=q/max(r,1e-3);if(r<p){if(hole>.5)discard;gl_FragColor=vec4(.008,.010,.018,1.);
#include <colorspace_fragment>
return;}float k=(r-p)/(1.-p);if(!gl_FrontFacing){gl_FragColor=vec4(.11,.045,.03,1.);
#include <colorspace_fragment>
return;}
float w=n2(u*5.+k*1.5)*.5;float f=n2(u*17.+vec2(k*1.1+w,k*.7)),g=n2(u*38.+k*1.6),e=n2(u*8.+vec2(k*3.2,-k*2.4));float s=pow(clamp(f*.62+g*.55,0.,1.),1.6);vec3 c=mix(a*.55,b,smoothstep(.12,.95,s));
float co=exp(-pow((k-.24-.07*e)/.13,2.));c=mix(c,d*(.65+.7*g),co*.72);float cr=smoothstep(.60,.74,e)*smoothstep(.22,.4,k)*(1.-smoothstep(.66,.85,k));c*=1.-.55*cr;c*=1.-.72*smoothstep(.80,1.,k);c*=smoothstep(-.02,.09,k)*.75+.25;c*=.78+.42*smoothstep(-1.,1.,dot(q,vec2(.45,-.75)));c*=1.+lit*.35;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
}
var RO = 1.75;
var AL = 0.592;
var CX0 = -1.07;
var CR = 1.05;
var LX = -0.96;
var IX = -1.37;
var RR = 1.42;
var DISC = [-0.6, -0.16];
var half = (ro, ri, t0, near, seg = 64) => {
  const P = [];
  for (let i = 0; i <= 40; i++) {
    const t = mix(t0, Math.PI, i / 40);
    P.push(new T.Vector2(Math.max(1e-4, ro * Math.sin(t)), ro * Math.cos(t)));
  }
  for (let i = 40; i >= 0; i--) {
    const t = mix(t0, Math.PI, i / 40);
    P.push(new T.Vector2(Math.max(1e-4, ri * Math.sin(t)), ri * Math.cos(t)));
  }
  P.push(P[0].clone());
  return new T.LatheGeometry(P, seg, near ? -Math.PI / 2 : Math.PI / 2, Math.PI).rotateZ(Math.PI / 2);
};
var rimG = (ro, ri, t0) => {
  const N = 110, b = new T.BufferGeometry(), p = [], n = [], ix = [];
  for (let i = 0; i <= N; i++) {
    const t = mix(t0, 2 * Math.PI - t0, i / N);
    for (const r of [ri, ro]) {
      p.push(-Math.cos(t) * r, Math.sin(t) * r, 0);
      n.push(0, 0, 1);
    }
    if (i < N) {
      const a = i * 2;
      ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  b.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  b.setAttribute("normal", new T.Float32BufferAttribute(n, 3));
  b.setIndex(ix);
  return b;
};
var onR = (y, z, r = RR - 0.015) => [Math.sqrt(Math.max(0.01, r * r - y * y - z * z)), y, z];
var domeG = (r = CR, t = 1.2) => new T.SphereGeometry(r, 64, 30, 0, 6.2832, 0, t).rotateZ(Math.PI / 2);
var VEIN = [[DISC, [-0.25, -0.42], [0.15, -0.62], [0.62, -0.66], [1.02, -0.5]], [DISC, [-0.42, -0.55], [-0.15, -0.92], [0.25, -1.12], [0.62, -1.05]], [DISC, [-0.82, -0.32], [-1.05, -0.45], [-1.22, -0.4]], [DISC, [-0.75, -0.62], [-0.8, -0.95], [-0.62, -1.18]], [[0.15, -0.62], [0.32, -0.36], [0.62, -0.24], [0.92, -0.12]], [[-0.15, -0.92], [-0.3, -1.15], [-0.28, -1.3]]];
function makeEye(parent, { iris } = {}) {
  const g = new T.Group(), ax = new T.Group(), lid = new T.Group(), hinge = new T.Group();
  parent?.add(g);
  g.add(ax);
  ax.add(hinge);
  hinge.add(lid);
  hinge.position.set(RO, 0, 0);
  lid.position.set(-RO, 0, 0);
  const white = flesh("#fbf4ec", { deep: "#d9b9a8", gloss: 0.9, sss: 1.1, bump: 0.06, side: T.DoubleSide }), dark = flesh("#8e1f2c", { deep: "#3c0710", gloss: 0.7, sss: 0.7, side: T.DoubleSide }), gold = flesh("#f2803c", { deep: "#a8371a", grain: ["#f99a50", [14, 14, 14]], bump: 0.1, gloss: 0.8, sss: 1, side: T.DoubleSide }), add = (b, m, to = ax) => {
    const o = mesh(b, m, 0, 0, 0, to);
    o.userData.fit = false;
    return o;
  };
  add(half(RO, RO - 0.15, AL, false), white);
  add(rimG(RO, RO - 0.15, AL), white).position.z = 4e-3;
  add(half(RO - 0.15, RO - 0.24, AL + 0.1, false), dark);
  add(rimG(RO - 0.15, RO - 0.24, AL + 0.1), dark).position.z = 6e-3;
  add(half(RO, RO - 0.15, AL, true), white, lid);
  add(half(RO - 0.152, RO - 0.24, AL + 0.1, true), dark, lid);
  add(rimG(RO, RO - 0.15, AL), white, lid);
  const vm = flesh("#e58a88", { gloss: 0.9 });
  for (let i = 0; i < 17; i++) {
    const a = i * 2.39996, near = Math.sin(a) > 0, L = 0.45 + i * 7 % 5 * 0.1, pts = [...Array(9)].map((_, k) => {
      const t = 2.2 - k / 8 * L * 1.5, q = a + 0.1 * Math.sin(k * 1.7 + i) + 0.05 * Math.sin(k * 3.1);
      return [-Math.cos(t) * (RO + 4e-3), Math.sin(t) * Math.cos(q) * (RO + 4e-3), Math.sin(t) * Math.sin(q) * (RO + 4e-3)];
    });
    add(sweep(pts, (u) => 0.011 * (1 - 0.8 * u), { seg: 30, round: 6 }), vm, near ? lid : ax).castShadow = false;
  }
  const mk = () => {
    const o = new T.Group();
    ax.add(o);
    return o;
  }, cornea = mk(), irisO = mk(), lensO = mk(), retina = mk();
  const co = add(domeG(), clear("#c4ecfb", { a: 0.1, edge: 0.85 }), cornea);
  co.position.x = CX0;
  co.castShadow = false;
  co.renderOrder = 9;
  const lim = add(new T.TorusGeometry(0.98, 0.035, 12, 80).rotateY(Math.PI / 2), flesh("#8fc6d6", { gloss: 1.3 }), cornea);
  lim.position.x = -1.46;
  const shine = [[0.42, 0.34, 0.2], [0.18, 0.52, 0.08]].map(([y, z, s]) => {
    const m = add(new T.CircleGeometry(s, 30).scale(1, 0.72, 1).rotateY(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), cornea), x = CX0 - Math.sqrt(CR * CR - y * y - z * z) - 0.01;
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    m.rotation.set(0, 0, 0);
    m.renderOrder = 10;
    m.castShadow = false;
    return m;
  });
  const im = irisMat(iris), id = add(new T.CircleGeometry(0.97, 90).rotateY(-Math.PI / 2), im, irisO);
  id.position.x = IX;
  id.castShadow = false;
  const cm = flesh("#e0525c", { deep: "#7c1420", grain: ["#ff9a8c", [3, 9, 9]], bump: 0.35, gloss: 0.8 }), cil = add(new T.TorusGeometry(0.98, 0.15, 18, 60, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2), cm), le = add(new T.SphereGeometry(1, 54, 40), flesh("#74d6ff", { deep: "#1f86c4", gloss: 1.8, sss: 1.5, rim: "#ffffff", fade: true }), lensO);
  cil.position.x = LX;
  for (const k of [-1, 1]) add(new T.CircleGeometry(0.15, 30).translate(0, k * 0.98, 4e-3), flesh("#ffaaa0", { gloss: 0.8 }), cil);
  le.position.x = LX;
  le.material.uniforms.op_.value = 0.88;
  le.material.depthWrite = false;
  le.renderOrder = 6;
  const FN = 40, fb = crowd(FN, new T.CylinderGeometry(1, 1, 1, 6), flesh("#fff", { inst: true, gloss: 0.6 }), lensO), QQ = new T.Quaternion(), UP = V(0, 1, 0), DD = V(), SS = V();
  add(half(RR + 0.09, RR, 1.32, false), gold, retina);
  add(rimG(RR + 0.09, RR - 5e-3, 1.32), gold, retina).position.z = 0.01;
  const vr = [flesh("#c01f2e", { gloss: 1 }), flesh("#7d1f45", { gloss: 1 })];
  VEIN.forEach((w, i) => {
    const cv = new T.CatmullRomCurve3(w.map((q) => V(q[0], q[1], 0))), pts = [...Array(14)].map((_, k) => {
      const o = cv.getPoint(k / 13);
      return onR(o.x, Math.min(-0.02, o.y), RR - 0.02);
    });
    add(sweep(pts, (u) => (i > 3 ? 0.02 : 0.034) * (1 - 0.55 * u), { seg: 40, round: 8 }), vr[i % 2], retina).castShadow = false;
  });
  const dp = V(...onR(...DISC, RR - 0.012)), disc = add(new T.CircleGeometry(0.2, 40), flesh("#ffe9a8", { gloss: 0.8, sss: 1.2, side: T.DoubleSide }));
  disc.position.copy(dp);
  disc.lookAt(ax.localToWorld(V(0, 0, 0)));
  disc.castShadow = false;
  const dr = add(new T.TorusGeometry(0.21, 0.028, 10, 44), flesh("#ffc94a", { gloss: 1, glow: 0.1 }));
  dr.position.copy(dp);
  dr.quaternion.copy(disc.quaternion);
  dr.castShadow = false;
  add(sweep([[1.52, -0.62, -0.16], [1.8, -0.72, -0.17], [2.12, -0.78, -0.18]], 0.2, { seg: 30, round: 20 }), flesh("#f6cc5c", { deep: "#c08a20", gloss: 0.8, sss: 1, grain: ["#fff0b0", [2, 12, 12]] }));
  const W = 20, H = 14, pb = new T.BufferGeometry(), pp = [], uu = [], px = [];
  for (let b = 0; b <= H; b++) for (let a = 0; a <= W; a++) {
    const z = mix(-1.1, -0.06, a / W), y = mix(-0.3, 0.44, b / H);
    pp.push(...onR(y, z, RR - 0.035));
    uu.push(a / W, b / H);
  }
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) {
    const q = b * (W + 1) + a;
    px.push(q, q + 1, q + W + 1, q + 1, q + W + 2, q + W + 1);
  }
  pb.setAttribute("position", new T.Float32BufferAttribute(pp, 3));
  pb.setAttribute("uv", new T.Float32BufferAttribute(uu, 2));
  pb.setIndex(px);
  const vw = makeView(1, 1), pic = add(pb, vw.m.material);
  pic.material.side = T.DoubleSide;
  pic.castShadow = false;
  pic.visible = false;
  const NR = 5, rm = new T.MeshBasicMaterial({ color: "#fff27a", toneMapped: false }), segs = [...Array(NR * 4)].map(() => {
    const m = add(new T.CylinderGeometry(1, 1, 1, 8), rm);
    m.castShadow = false;
    m.visible = false;
    return m;
  }), HY_ = [-0.62, -0.31, 0, 0.31, 0.62], bg = new T.BufferGeometry();
  bg.setAttribute("position", new T.BufferAttribute(new Float32Array(10 * 3), 3));
  bg.setIndex([0, 2, 1, 1, 2, 3, 2, 4, 3, 3, 4, 5, 4, 6, 5, 5, 6, 7]);
  const beam = add(bg, new T.MeshBasicMaterial({ color: "#fff0a0", transparent: true, opacity: 0.34, side: T.DoubleSide, depthWrite: false, toneMapped: false }));
  beam.frustumCulled = false;
  beam.castShadow = false;
  beam.renderOrder = 7;
  let ns = 0;
  const seg = (a, b, th = 0.022) => {
    const m = segs[ns++];
    if (!m) return;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    m.visible = true;
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.05);
    m.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
    m.scale.set(th, Math.hypot(dx, dy), th);
  }, wallAt = (a, b, r) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], A = dx * dx + dy * dy, B = a[0] * dx + a[1] * dy, C = a[0] ** 2 + a[1] ** 2 - r * r, t = (-B + Math.sqrt(Math.max(0, B * B - A * C))) / A;
    return [a[0] + dx * t, a[1] + dy * t];
  };
  const has = { cornea: 1, iris: 1, lens: 1, retina: 1 }, O = { cornea, iris: irisO, lens: lensO, retina }, th0 = { v: Math.PI / 2 };
  let lk = 0.5;
  const E = {
    g,
    ax,
    lid,
    has,
    pic,
    vw,
    disc,
    dr,
    im,
    le,
    R: RO,
    th: 0,
    turn(a) {
      E.th = a;
      ax.rotation.y = a;
    },
    open(k) {
      const e = ease(clamp(k, 0, 1));
      hinge.rotation.y = 2.3 * e;
      const q = 1 - ease(clamp((k - 0.7) / 0.3, 0, 1));
      hinge.scale.setScalar(Math.max(1e-3, q));
      hinge.visible = q > 0.01;
      im.uniforms.hole.value = k > 0.15 ? 1 : 0;
      im.uniforms.cutz.value = mix(1.1, 0.32, ease(clamp((k - 0.45) / 0.45, 0, 1)));
    },
    pupil(v) {
      im.uniforms.p.value = v;
    },
    put(n, k) {
      has[n] = k > 0.5 ? 1 : 0;
      O[n].visible = k > 0.02;
      const q = Math.max(0.01, k), c = { cornea: -1.5, iris: IX, lens: LX, retina: 1 }[n];
      O[n].scale.setScalar(q);
      O[n].position.x = c * (1 - q);
    },
    lens(k) {
      lk = k;
      le.scale.set(mix(0.2, 0.43, k), mix(0.72, 0.6, k), mix(0.72, 0.6, k));
      const c = mix(1, 0.93, k);
      cil.scale.set(1, c, c);
      const a0 = mix(0.71, 0.595, k), a1 = 0.86 * c;
      for (let i = 0; i < FN; i++) {
        const a = (i + 0.5) / FN * Math.PI + Math.PI / 2 - Math.PI / 2, y0 = Math.cos(a) * a0, z0 = -Math.sin(a) * a0, y1 = Math.cos(a) * a1, z1 = -Math.sin(a) * a1, sx = i % 2 ? 0.05 : -0.05;
        DD.set(sx, y1 - y0, z1 - z0);
        const L = DD.length();
        QQ.setFromUnitVectors(UP, DD.normalize());
        fb.set(i, LX + sx / 2, (y0 + y1) / 2, (z0 + z1) / 2, SS.set(0.013, L, 0.013), "#ffffff", QQ);
      }
      fb.done();
    },
    rays(src, err = 0, o = {}) {
      ns = 0;
      segs.forEach((m) => {
        m.visible = false;
      });
      const on = (o.k ?? 1) > 0.02;
      beam.visible = on;
      if (!on) return;
      const n = o.thin ? 0.42 : 1, back = has.retina ? RR : RO - 0.24, F = has.lens && has.cornea ? [RR + err * 1.15, o.fy ?? -src[1] * 0.42] : has.cornea ? [RR + 3.2, -src[1] * 0.8] : has.lens ? [RR + 5.5, -src[1]] : null, P = beam.geometry.attributes.position, edge = [];
      HY_.forEach((h0, i) => {
        const h = h0 * n, c = [has.cornea ? CX0 - Math.sqrt(CR * CR - h * h) : -1.55, h], straight = (x) => h + (h - src[1]) / (c[0] - src[0]) * (x - c[0]);
        const l = [LX, has.cornea ? h * 0.7 + src[1] * -0.03 : straight(LX)], pu = im.uniforms.p.value * 0.97, yi = mix(c[1], l[1], (IX - c[0]) / (LX - c[0])), stop = has.iris && Math.abs(yi) > pu;
        const s0 = [mix(src[0], c[0], 0.26), mix(src[1], c[1], 0.26)];
        seg(s0, c);
        if (stop) {
          seg(c, [IX, yi]);
          return;
        }
        seg(c, l);
        const f = F || [RR + 3, straight(RR + 3)], w = wallAt(l, f, back);
        seg(l, w);
        edge.push([s0, c, l, w]);
      });
      const a = edge[0], b = edge.at(-1);
      if (a && b) for (let q = 0; q < 4; q++) {
        P.setXYZ(q * 2, a[q][0], a[q][1], 0.02);
        P.setXYZ(q * 2 + 1, b[q][0], b[q][1], 0.02);
      }
      P.needsUpdate = true;
      bg.setDrawRange(0, 18);
    },
    show(id2, k = 1, bl = 0) {
      pic.visible = k > 0.02 && !!has.retina;
      vw.show(id2, true);
      vw.blur(bl);
    },
    at(x, y, z = 0, out = V()) {
      const c = Math.cos(E.th), q = Math.sin(E.th);
      return out.set((x * c + z * q) * g.scale.x + g.position.x, y * g.scale.x + g.position.y, (z * c - x * q) * g.scale.x + g.position.z);
    }
  };
  void th0;
  void lk;
  void shine;
  E.lens(0.5);
  E.turn(Math.PI / 2);
  E.open(0);
  return E;
}
var EYE = { cornea: [-1.95, 0.55], iris: [IX, 0.8], lens: [LX, 0.3], ring: [LX, -0.96], retina: [1.05, 0.95], disc: onR(...DISC) };
function makePart(k) {
  const g = new T.Group(), b = new T.Group();
  g.add(b);
  if (k === "cornea") {
    const d = mesh(domeG(0.62, 1.15).rotateZ(-Math.PI / 2), clear("#9fe0f7", { a: 0.22, edge: 1 }), 0, -0.2, 0, b);
    d.renderOrder = 9;
    mesh(new T.TorusGeometry(0.565, 0.04, 12, 60).rotateX(Math.PI / 2), flesh("#6fc3dc", { gloss: 1.3 }), 0, 0.05, 0, b);
  } else if (k === "iris") {
    const m = mesh(new T.CircleGeometry(0.56, 80), irisMat(), 0, 0.58, 0.03, b);
    m.material.uniforms.hole.value = 1;
    mesh(new T.TorusGeometry(0.56, 0.035, 12, 70), flesh("#0f4a68", { gloss: 1.1 }), 0, 0.58, 0.02, b);
  } else if (k === "lens") {
    const m = mesh(new T.SphereGeometry(1, 44, 32), flesh("#74d6ff", { deep: "#1f86c4", gloss: 1.8, sss: 1.5, fade: true }), 0, 0.5, 0, b);
    m.scale.set(0.27, 0.48, 0.48);
    m.material.uniforms.op_.value = 0.88;
    m.rotation.y = 0.7;
  } else {
    const m = mesh(half(0.62, 0.55, 1.32, false), flesh("#f2803c", { deep: "#a8371a", grain: ["#f99a50", [20, 20, 20]], bump: 0.1, gloss: 0.8, side: T.DoubleSide }), 0, 0.6, 0.12, b);
    m.rotation.y = 0.5;
    mesh(rimG(0.62, 0.55, 1.32), flesh("#ff9a4a", { gloss: 0.8 }), 0, 0.6, 0.125, b).rotation.y = 0.5;
  }
  g.userData = { mouth: 1, hit: [0.62, 1.1] };
  return g;
}
function makeEyeStand(parent, h, w = 0.8) {
  const g = new T.Group();
  parent.add(g);
  mesh(lathe([[0, 0], [w, 0], [w + 0.06, 0.05], [w + 0.04, 0.12], [0.3, 0.2], [0.12, 0.3], [0, 0.3]]), flesh("#fbf7ef", { gloss: 0.8 }), 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.07, 0.07, h - 0.2, 22), metal("#d5dce5", { rough: 0.3 }), 0, (h + 0.2) / 2, 0, g);
  return g;
}
function makeTorch(parent) {
  const g = new T.Group(), b = new T.Group();
  parent.add(g);
  g.add(b);
  mesh(lathe([[0, -1.3], [0.2, -1.3], [0.23, -1.22], [0.22, -0.3], [0.36, 0.02], [0.38, 0.22], [0.33, 0.22], [0.28, 0.05], [0, 0]]).rotateZ(-Math.PI / 2), flesh("#ffb400", { deep: "#c26a00", gloss: 1 }), 0, 0, 0, b);
  mesh(new T.CylinderGeometry(0.24, 0.24, 0.16, 30).rotateZ(Math.PI / 2), flesh("#33404f", { gloss: 0.8 }), -0.75, 0, 0, b);
  mesh(new T.CircleGeometry(0.32, 36).rotateY(Math.PI / 2), new T.MeshBasicMaterial({ color: "#fffbe0", toneMapped: false }), 0.2, 0, 0, b);
  const h = halo("#ffe9a0", 1.9, 0.9, 9);
  h.position.x = 0.28;
  b.add(h);
  const L = 3.4, cone = new T.Mesh(new T.CylinderGeometry(0.92, 0.33, L, 48, 1, true).rotateZ(-Math.PI / 2).translate(L / 2 + 0.2, 0, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 0.5 } }, vertexShader: "varying float u;void main(){u=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying float u;uniform float k;void main(){gl_FragColor=vec4(vec3(1.,.92,.62)*k*pow(clamp(u,0.,1.),1.8)*.40,1.);}" }));
  cone.userData.fit = false;
  cone.renderOrder = 8;
  b.add(cone);
  return { g, b, cone, aim(x, y, z) {
    b.rotation.set(0, 0, 0);
    const d = V(x, y, z).sub(g.position).normalize();
    b.quaternion.setFromUnitVectors(V(1, 0, 0), d);
    cone.scale.x = Math.max(0.15, (V(x, y, z).distanceTo(g.position) - 0.2) / 3.6);
  }, power(k) {
    cone.material.uniforms.k.value = k;
    h.power(0.35 + k * 0.7);
  } };
}
function makeLady(parent) {
  const g = new T.Group();
  mesh(lump(0.24, 0.28, 0.13), flesh("#e8281e", { gloss: 1.5 }), 0, 0, 0.05, g);
  mesh(lump(0.13, 0.1, 0.09), flesh("#1c1c22", { gloss: 1.2 }), 0, 0.27, 0.05, g);
  mesh(box(0.02, 0.5, 0.02, 8e-3), flesh("#1c1c22"), 0, -0.02, 0.175, g);
  for (const [x, y] of [[0.11, 0.1], [-0.11, 0.1], [0.13, -0.08], [-0.13, -0.08], [0.07, -0.19], [-0.07, -0.19]]) mesh(lump(0.04, 0.044, 0.02), flesh("#1c1c22", { gloss: 1 }), x, y, 0.155 - Math.abs(x) * 0.18, g);
  for (const k of [-1, 1]) for (const y of [0.12, 0, -0.12]) mesh(sweep([[k * 0.18, y, 0.02], [k * 0.28, y + 0.02, 0.02], [k * 0.33, y - 0.05, 0]], 0.014, { seg: 10, round: 6 }), flesh("#1c1c22"), 0, 0, 0, g).castShadow = false;
  for (const k of [-1, 1]) mesh(new T.SphereGeometry(0.028, 12, 10), flesh("#ffffff"), k * 0.07, 0.3, 0.12, g);
  parent?.add(g);
  return g;
}
var leafPic = (w, h) => print(w, h, (g, W, H) => {
  const q = g.createLinearGradient(0, 0, W, H);
  q.addColorStop(0, "#b9e88a");
  q.addColorStop(1, "#5fb548");
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "#eaf9c8";
  g.lineCap = "round";
  g.lineWidth = Math.min(W, H) * 0.035;
  g.beginPath();
  g.moveTo(W / 2, H);
  g.lineTo(W / 2, 0);
  g.stroke();
  g.lineWidth *= 0.5;
  for (let y = -W * 0.4; y < H + W * 0.4; y += Math.min(W, H) * 0.26) for (const k of [-1, 1]) {
    g.beginPath();
    g.moveTo(W / 2, y + W * 0.3);
    g.quadraticCurveTo(W / 2 + k * W * 0.28, y + W * 0.2, W / 2 + k * W * 0.56, y);
    g.stroke();
  }
});
function makeEar(parent) {
  const g = new T.Group(), s = flesh("#e2a878", { deep: "#a86a44", gloss: 0.25, sss: 1 });
  mesh(sweep([[-2.55, -1.15, 0.2], [-2.95, -0.4, 0.3], [-3, 0.6, 0.3], [-2.6, 1.35, 0.25], [-2.05, 1.4, 0.2], [-1.85, 0.85, 0.2], [-2.15, 0.35, 0.25]], (u) => 0.26 - 0.08 * u, { seg: 80, round: 20 }), s, 0, 0, 0, g);
  mesh(lump(0.55, 1.12, 0.16), s, -2.38, 0.1, 0.02, g);
  mesh(lump(0.26, 0.3, 0.2), s, -2.42, -1.18, 0.15, g);
  const cn = new T.CatmullRomCurve3([[-2.3, 0, 0.28], [-1.5, 0.08, 0.2], [-0.7, 0, 0.1], [-0.1, 0.02, 0.1]].map((p) => V(...p))), tb = new T.TubeGeometry(cn, 60, 0.34, 26);
  mesh(tb, flesh("#d8906a", { side: T.BackSide, gloss: 0.1, sss: 0.2, deep: "#8a4a30", rim: "#d8906a" }), 0, 0, 0, g).castShadow = false;
  const gl = mesh(tb, clear("#f0c0a8", { a: 0.12, edge: 0.5 }), 0, 0, 0, g);
  gl.castShadow = false;
  gl.renderOrder = 7;
  const dr = mesh(new T.SphereGeometry(0.42, 40, 20, 0, 6.2832, 0, 0.75).rotateZ(Math.PI / 2).scale(0.5, 1, 1), flesh("#f6d9d0", { side: T.DoubleSide, gloss: 0.9, sss: 1.3 }), 0.1, 0, 0.1, g), bo = M("#e6cf9e", { gloss: 0.7 }), ha = new T.Group(), an = new T.Group(), st = new T.Group();
  g.add(ha, an, st);
  mesh(sweep([[0, -0.02, 0.1], [0.12, 0.3, 0.12], [0.26, 0.56, 0.14]], (u) => 0.055 + 0.05 * u, { seg: 24 }), bo, 0, 0, 0, ha);
  mesh(lump(0.15, 0.16, 0.14), bo, 0.3, 0.62, 0.14, ha);
  mesh(sweep([[0.42, 0.6, 0.14], [0.62, 0.52, 0.14], [0.7, 0.22, 0.13]], (u) => 0.1 - 0.05 * u, { seg: 24 }), bo, 0, 0, 0, an);
  mesh(new T.TorusGeometry(0.12, 0.032, 10, 30).scale(1.2, 0.8, 1), bo, 0.9, 0.2, 0.13, st);
  mesh(lump(0.035, 0.13, 0.1), bo, 1.06, 0.2, 0.13, st);
  const sn = [...Array(120)].map((_, i) => {
    const u = i / 119, a = u * 2.6 * 6.2832, r = mix(0.84, 0.17, u ** 0.8);
    return [2 - Math.cos(a) * r, 0.12 + Math.sin(a) * r * 0.92, 0.1 + u * 0.34];
  }), sc = new T.CatmullRomCurve3(sn.map((p) => V(...p))), sm = mesh(sweep(sn, (u) => mix(0.235, 0.1, u), { seg: 260, round: 18 }), M("#e8a0b8", { gloss: 0.8 }), 0, 0, 0, g);
  void sm;
  mesh(sweep([[2.35, -0.55, 0], [2.9, -0.9, 0], [3.5, -1, 0]], 0.17, { seg: 24 }), M("#f0c878"), 0, 0, 0, g);
  const hot = crowd(9, new T.SphereGeometry(1, 20, 14), flesh("#fff", { inst: true, glow: 0.7, gloss: 0.5 }), g), wv = crowd(5, new T.TorusGeometry(1, 0.06, 10, 44).rotateY(Math.PI / 2), flesh("#fff", { inst: true, gloss: 0.4, glow: 0.15 }), g), P = V(), S = V(), Q = new T.Quaternion();
  parent?.add(g);
  return { g, tick(t, k, u) {
    const w = calm ? 0 : Math.sin(t * 34) * 0.035 * k;
    dr.position.x = 0.1 + w;
    ha.position.x = w;
    an.position.x = w * 0.8;
    st.position.x = w * 1.1;
    for (let i = 0; i < 9; i++) {
      const v = clamp(u + (i - 4) * 0.012, 0, 1), a = Math.exp(-(((i - 4) / 2) ** 2)) * k;
      sc.getPointAt(v, P);
      a > 0.04 ? hot.set(i, P.x, P.y, P.z + mix(0.2, 0.1, v), 0.11 * a * (1 + 0.15 * Math.sin(t * 20 + i)), "#ffe04a") : hot.off(i);
    }
    hot.done?.();
    for (let i = 0; i < 5; i++) {
      const q = (t * 0.55 + i / 5) % 1, r = q < 0.5 ? mix(0.9, 0.3, q * 2) : 0.28;
      k > 0.04 ? wv.set(i, mix(-4.3, -0.15, q), 0.02, 0.2, S.set(1, r, r), "#5aa9e0", Q) : wv.off(i);
    }
    wv.done?.();
  } };
}
var place = (f) => clamp(Math.log(f / 20) / Math.log(2e4 / 20), 0, 1);
function makeSkin(parent) {
  const g = new T.Group(), W = 5.4, tp = mesh(box(W, 0.34, 1.5, 0.1), flesh("#e2a878", { deep: "#a86a44", gloss: 0.2, sss: 1, bump: 0.3 }), 0, 0, 0, g);
  void tp;
  mesh(box(W, 0.9, 1.46, 0.06), flesh("#f2c4b0", { deep: "#c07a68", gloss: 0.1, sss: 0.9, bump: 0.5 }), 0, -0.6, 0, g);
  mesh(box(W, 0.4, 1.44, 0.06), flesh("#f6dc8a", { deep: "#c9a040", gloss: 0.2, sss: 0.8, bump: 0.9 }), 0, -1.22, 0, g);
  const N = 34, se = crowd(N, lump(0.085, 0.13, 0.085), flesh("#fff", { inst: true, gloss: 0.8 }), g), ln = crowd(N, new T.CylinderGeometry(0.018, 0.018, 1, 8), flesh("#fff", { inst: true, gloss: 0.3 }), g), pin = [0, 1].map(() => {
    const p = new T.Group();
    mesh(new T.ConeGeometry(0.05, 0.5, 18).rotateX(Math.PI).translate(0, 0.25, 0), matte("#8a949e", { gloss: 0.9 }), 0, 0, 0, p);
    mesh(new T.CylinderGeometry(0.07, 0.07, 0.9, 18), matte("#2f86de", { gloss: 0.6 }), 0, 0.92, 0, p);
    g.add(p);
    return p;
  }), S = V();
  parent?.add(g);
  return { g, set({ mm, need, down = 0 }) {
    const px = clamp(mm * 0.036, 0.05, 3.6) / 2, gap = clamp(need * 0.036, 0.11, 1.55) * 1;
    pin.forEach((p, i) => p.position.set((i ? 1 : -1) * px, mix(0.75, 0.1, down), 0.45));
    const n = Math.min(N, Math.floor(W * 0.94 / gap)), two = mm >= need;
    for (let i = 0; i < N; i++) {
      if (i >= n) {
        se.off(i);
        ln.off(i);
        continue;
      }
      const x = (i - (n - 1) / 2) * gap, near = Math.min(Math.abs(x - px), Math.abs(x + px)) < gap * 0.52, on = near && down > 0.9;
      se.set(i, x, -0.42, 0.74, on ? 1.35 : 1, on ? "#ffd23f" : "#4a6fa8");
      ln.set(i, x, -0.86, 0.74, S.set(on ? 2 : 1, 0.72, 1), on ? "#ffb400" : "#4a6fa8");
    }
    void two;
    se.done?.();
    ln.done?.();
  } };
}
function makeFigure(parent) {
  const g = new T.Group(), s = flesh("#e2a878", { deep: "#a86a44", gloss: 0.25, sss: 1 }), sh = flesh("#2f9c8f", { gloss: 0.1, bump: 0.1, sss: 0.3 }), pa = flesh("#3b4f7a", { gloss: 0.1, bump: 0.1, sss: 0.3 }), part = (x, y) => {
    const o = new T.Group();
    o.position.set(x, y, 0);
    g.add(o);
    return o;
  }, tor = part(0, 1.7), hd = part(0, 2.85), lp = new T.Group(), P = { arm: [], hand: [], leg: [], foot: [] };
  mesh(lump(0.48, 0.72, 0.26, (x, y, z) => [x * (1 - 0.18 * y * (y < 0 ? 1 : -0.4)), y, z]), sh, 0, 0.38, 0, tor);
  mesh(lump(0.36, 0.42, 0.34), s, 0, 0.32, 0, hd);
  mesh(lump(0.39, 0.3, 0.37), flesh("#4a2c1a", { bump: 1 }), 0, 0.52, -0.05, hd);
  for (const k of [-1, 1]) {
    mesh(lump(0.05, 0.06, 0.03), flesh("#2a1c12", { gloss: 1.2 }), k * 0.13, 0.36, 0.33, hd);
    mesh(lump(0.07, 0.1, 0.05), s, k * 0.36, 0.3, 0, hd);
    const a = part(k * 0.46, 2.55);
    mesh(sweep([[0, 0, 0], [k * 0.28, -0.28, 0], [k * 0.56, -0.5, 0]], 0.1, { seg: 20 }), s, 0, 0, 0, a);
    mesh(sweep([[-k * 0.04, 0.02, 0], [k * 0.2, -0.2, 0]], 0.14, { seg: 12 }), sh, 0, 0, 0, a);
    P.arm.push(a);
    const h = new T.Group();
    h.position.set(k * 0.6, -0.54, 0.02);
    a.add(h);
    mesh(lump(0.13, 0.15, 0.07), s, k * 0.05, -0.06, 0, h);
    for (let i = 0; i < 4; i++) mesh(new T.CapsuleGeometry(0.028, 0.16, 6, 12), s, k * (-0.02 + i * 0.055), -0.26 + Math.abs(i - 1.4) * 0.02, 0, h).rotation.z = k * (0.12 * (i - 1.5));
    mesh(new T.CapsuleGeometry(0.032, 0.12, 6, 12), s, -k * 0.1, -0.09, 0.03, h).rotation.z = -k * 0.8;
    P.hand.push(h);
    const l = part(k * 0.2, 1.45);
    mesh(sweep([[0, 0, 0], [k * 0.03, -0.6, 0], [k * 0.04, -1.18, 0]], (u) => 0.17 - 0.05 * u, { seg: 20 }), pa, 0, 0, 0, l);
    P.leg.push(l);
    const f = new T.Group();
    f.position.set(k * 0.05, -1.26, 0.06);
    l.add(f);
    mesh(lump(0.12, 0.08, 0.22), s, 0, 0, 0.06, f);
    P.foot.push(f);
  }
  lp.position.set(0, 0.17, 0.33);
  hd.add(lp);
  mesh(sweep([[-0.12, 0.02, 0], [-0.05, 0.045, 0.02], [0, 0.03, 0.02], [0.05, 0.045, 0.02], [0.12, 0.02, 0]], 0.026, { seg: 20 }), M("#d8506a", { gloss: 1 }), 0, 0, 0, lp);
  mesh(sweep([[-0.12, 0, 0], [0, -0.045, 0.02], [0.12, 0, 0]], 0.03, { seg: 20 }), M("#d8506a", { gloss: 1 }), 0, 0, 0, lp);
  parent?.add(g);
  return { g, set(k) {
    const e = ease(clamp(k, 0, 1));
    tor.scale.setScalar(mix(1, 0.62, e));
    tor.position.y = mix(1.7, 1.55, e);
    hd.scale.setScalar(mix(1, 1.42, e));
    hd.position.y = mix(2.85, 2.42, e);
    lp.scale.setScalar(mix(1, 2.6, e));
    lp.position.z = mix(0.33, 0.3, e);
    P.arm.forEach((a, i) => {
      const s_ = i ? 1 : -1;
      a.scale.setScalar(mix(1, 0.74, e));
      a.position.set(s_ * mix(0.46, 0.34, e), mix(2.55, 2.2, e), 0);
    });
    P.hand.forEach((h) => h.scale.setScalar(mix(1, 4.3, e)));
    P.leg.forEach((l, i) => {
      l.scale.set(mix(1, 0.62, e), mix(1, 0.72, e), 1);
      l.position.y = mix(1.45, 1.25, e);
      void i;
    });
    P.foot.forEach((f) => f.scale.setScalar(mix(1, 1.6, e)));
  } };
}
var createSenseFilm = makeStory([
  (k) => {
    k.title("The lens makes the picture sharp");
    const g = k.add(new T.Group()), e = makeEye(g), v = makeView(1.9, 1.33, g), o = makeView(1.25, 0.88, g);
    v.show("hill");
    o.show("hill");
    e.turn(0.5);
    e.open(1);
    e.pupil(0.5);
    for (const [q, w, h] of [[v, 1.9, 1.33], [o, 1.25, 0.88]]) mesh(box(w + 0.16, h + 0.16, 0.08, 0.06), flesh("#ffffff", { gloss: 0.8 }), 0, 0, -0.06, q.g);
    k.tag(g, "Eye lens", "thick for near, thin for far", [-0.86, 0.45], [-2.3, 2.25], 0.5, "#4aa3c8", { tallTo: [-0.7, 3.1] });
    k.tag(g, "Retina", "the picture is upside down", [1.1, 0.75], [2.3, 2.1], 2.4, "#e0a01e", { tallTo: [0.9, 2.1] });
    k.tag(g, "Blind spot", "the nerve leaves here, no light cells", [1.02, -0.62], [1.6, -2.15], 5, "#c8433a", { tallTo: [0.5, -2.6] });
    return (u, t) => {
      const q = 0.5 - 0.5 * Math.cos(u * 1.1), er = (1 - q) * 0.55;
      g.scale.setScalar(k.tall ? 0.92 : 1.1);
      g.position.set(k.tall ? 0.15 : -0.35, k.tall ? 0.2 : -0.1, 0);
      e.lens(q);
      e.rays([-3.1, 0.3], er);
      e.show("hill", 1, er * 1.3);
      o.g.position.set(k.tall ? -2.55 : -3.15, 0.3, 1.5);
      v.g.position.set(k.tall ? 0 : 3.6, k.tall ? -3.6 : 0.1, 0.3);
      v.blur(er * 1.2);
      void t;
    };
  },
  (k) => {
    k.title("From the air to the nerve");
    const g = k.add(new T.Group()), e = makeEar(g);
    k.tag(g, "Eardrum", "trembles with the air", [0.1, -0.35], [-1.6, -1.65], 0.5, "#d8906a", { tallTo: [-1.2, -2.2] });
    k.tag(g, "Three tiny bones", "the smallest you have", [0.45, 0.72], [-0.1, 1.75], 2.4, "#8a7a5a", { tallTo: [-1.4, 2] });
    k.tag(g, "The snail", "every tone has its own place", [2, 0.9], [3.1, 1.75], 4.4, "#d8609a", { tallTo: [1.5, 3.2] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.78 : 1.25);
      g.position.set(k.tall ? 0.1 : 0.3, k.tall ? 0.2 : -0.1, 0);
      const f = 0.5 + 0.5 * Math.sin(u * 0.9);
      e.tick(t, 1, 1 - f);
    };
  },
  (k) => {
    k.title("How your brain feels your skin");
    const g = k.add(new T.Group()), a = makeFigure(g), b = makeFigure(g);
    a.set(0);
    const n0 = k.note(g, "What it looks like", 0, 0, 0.4, 0.95, "#2f9c8f");
    const n = k.note(g, "How it feels", 0, 0, 2.4, 0.95, "#e0457c");
    k.tag(b.g, "Hands and lips", "have the most sensors", [0.95, 1.15], [2.4, 2.9], 4, "#e0457c", { tallTo: [0.4, 4.6] });
    return (u, t) => {
      const w = k.tall, s = w ? 1 : 1.38;
      a.g.scale.setScalar(s);
      b.g.scale.setScalar(s);
      a.g.position.set(w ? -1.55 : -3.3, -2, 0);
      b.g.position.set(w ? 1.45 : 1.6, -2, 0);
      b.set(clamp((u - 1.2) / 2, 0, 1));
      n.to = [b.g.position.x, -2.35];
      n0.to = [a.g.position.x, k.tall ? -2.95 : -2.35];
      n.g.children;
      void t;
    };
  }
]);

// app/labs/sense-biology.js
var FARS = [{ id: "hill", name: "A hill far away", d: "very far", need: 0 }, { id: "board", name: "The board", d: "3 metres", need: 1 }, { id: "book", name: "A book", d: "30 centimetres", need: 4 }, { id: "finger", name: "Your finger", d: "12 centimetres", need: 6 }];
var EARS = [["Bat", 11e4], ["Dog", 45e3], ["Child", 2e4], ["Teacher, 50", 12500], ["Elephant", 12e3]];
var PINS = [["Fingertip", 3, "tip"], ["Lips", 5, "lips"], ["Palm", 11, "palm"], ["Forehead", 18, "head"], ["Forearm", 38, "arm"], ["Back", 42, "back"]];
var feels = (mm, place2) => mm >= PINS.find((p) => p[2] === place2)[1] ? 2 : 1;
function questions(n = 8) {
  const L = [];
  let two = 0;
  while (L.length < n) {
    const p = PINS[Math.floor(Math.random() * PINS.length)];
    if (L.length && L.at(-1).p === p) continue;
    const up = two <= L.length / 2 - 0.5 ? true : two >= L.length / 2 + 0.5 ? false : Math.random() < 0.5, f = up ? 1.6 + Math.random() * 1.2 : 0.25 + Math.random() * 0.3, mm = Math.max(1, Math.round(p[1] * f));
    if (up !== (feels(mm, p[2]) === 2) || mm > 95) continue;
    two += up;
    L.push({ p, mm, a: up ? 2 : 1 });
  }
  return L;
}

// app/labs/sense-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Eyes, ears and skin turn light, sound and touch into signals, and the brain makes a picture out of them.</p></div>
<div><h3>How the rounds work</h3><p><b>Build an eye:</b> shine light into an eye, open it, put its four parts back, make three pictures sharp, and find the place where a ladybird vanishes.</p><p><b>The highest tone:</b> the tone climbs. Press when you hear nothing any more, and compare yourself with a bat.</p><p><b>One pin or two?</b> Eight touches. Which places on the skin can tell two pins apart?</p></div>
<div><h3>Three things to try</h3><ul><li><b>Taste without smell:</b> hold your nose and taste jelly sweets with closed eyes. Which colour was it?</li><li><b>Your own blind spot:</b> draw a cross on paper and a dot 8 cm to the right of it. Close the left eye, look only at the cross and move the paper slowly nearer. At one place the dot is gone.</li><li><b>Everybody stands up</b> and sits down when the tone is gone. Teachers sit first!</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why do you not notice the hole in your picture?</li><li>Why do grown-ups hear high tones less well?</li><li>Why do blind people read with the fingertips and not with the elbow?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Keep the sound low: high tones can harm the ears before they seem loud. For touch, use two blunt toothpicks or a bent paper clip, never near the eyes, and ask first if touching is all right. Check for allergies before tasting. Do not make fun of what somebody cannot see or hear.</p></div>
<div><h3>Where it fits</h3><p>Grade 1 and grade 4: light, sound, seeing (NGSS 1-PS4-2, 4-PS4-2) and how senses send information (4-LS1-2). Middle school: sense cells and the brain (MS-LS1-8). In Georgia: sense organs in the exam programme.</p></div>
<div><h3>What is real and what is simplified</h3><p>The lens in your eye really gets thicker for near things. In our model the change is drawn larger. Most of the bending happens at the cornea, the lens does the fine work. The iris, the lens and the nerve are drawn a little too big. The blind spot in your head lies to the side, about 15 degrees; our model is turned, so here it lies below. With one eye closed you see no hole either, because the brain fills the gap. The highest tone is not a hearing test: many loudspeakers and headphones stop at about 15,000 to 18,000 hertz, and noise in the room counts, too. The distances for the skin come from a well-known study of grown-ups (Weinstein, 1968), rounded. Children are often better.</p></div>`;
var LEARNED = ["Cornea and lens bend the light, and the retina catches the picture.", "The lens in the eye gets thick for near things and thin for far things.", "Where the nerve leaves the eye there are no light cells: the blind spot.", "Fingertips and lips have the most touch sensors."];
var ASK = [{ q: "Why does nobody notice the blind spot?", right: "The brain fills the gap", wrong: ["It is too small", "Only few people have it"], why: "The other eye helps, and the brain paints the hole with the colours around it." }, { q: "Where do very high tones arrive in the snail?", right: "Right at the entrance", wrong: ["In the innermost turn", "In the eardrum"], why: "Every tone has its own place: high ones at the entrance, deep ones far inside." }, { q: "Why can a fingertip feel two pins that are only 3 mm apart?", right: "It has very many sensors", wrong: ["It is very soft", "It is warm"], why: "Two pins touch two different sensors. On the back, they touch the same one." }];
var DY = -0.6;
var RR2 = 1.4 ** 2;
var calmless = (t) => Math.sin(t * 2.1) + 0.5 * Math.sin(t * 3.7);
var AT = { tip: [1.12, 1.62], lips: [0, 3.02], palm: [1.12, 1.92], head: [0, 3.44], arm: [0.8, 2.24], back: [0, 2.05] };
var hz = (f) => f >= 1e3 ? `${(f / 1e3).toFixed(1)} kHz` : `${Math.round(f)} Hz`;
var EX = -1.35;
var EY = 3.42;
var SX = 2.95;
var SY = 3.15;
var SW = 2.7;
var SH = 1.9;
var YAW = 0.42;
var PARTS = ["cornea", "iris", "lens", "retina"];
var NAME = { cornea: "Cornea", iris: "Iris", lens: "Eye lens", retina: "Retina" };
var TELL = { cornea: "The cornea is a clear window. It bends the light first, and most of all.", iris: "The iris is the coloured ring. It lets in just enough light.", lens: "The lens brings the light together in one point. Now the picture can get sharp!", retina: "The retina catches the picture. It is upside down, and the brain turns it round!" };
var sense_lab_default = kitLab({
  id: "sense",
  sunny: true,
  title: "Super senses",
  blurb: "Put an eye together and find its blind spot.",
  topic: "Eye, ear, skin",
  subject: "Biology",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createSenseFilm, at: [11, 21], end: 32, captions: [[0, "Light falls through the lens onto the light cells. For near things the lens gets thick, for far things thin. Where the nerve leaves, you are blind."], [11, "Sound shakes the eardrum. Three tiny bones pass it on to the snail. Each tone shakes its own place there, and nerves tell the brain."], [21, "If your body looked the way your brain feels it, you would have huge hands and lips. There the skin has the most sensors."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["eye", "ear", "skin"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.5, lift: 3, bounds: [11, 5.9, 3.05], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop } = X;
    const eg = G.eye, eye = makeEye(eg), w = wood2(), white = () => flesh2("#ffffff", { gloss: 0.8, sss: 0.3 }), src = makeView(1.45, 1.02, eg), see = makeView(SW, SH, eg), l1 = label(0.42, 1100, 88), l2 = label(0.42, 900, 86), torch = makeTorch(eg), brain = makeBrain(eg), lamp0 = V2(), at = V2(), a2 = V2();
    eye.g.position.set(EX, EY, 0);
    makeEyeStand(eg, EY - 1.6, 0.85).position.set(EX, 0, -0.1);
    const seat = mesh2(new T2.TorusGeometry(0.62, 0.06, 12, 60).rotateX(Math.PI / 2), white(), EX, EY - 1.66, -0.1, eg);
    void seat;
    for (const [v, a, b] of [[src, 1.45, 1.02], [see, SW, SH]]) mesh2(box2(a + 0.2, b + 0.2, 0.12, 0.09), white(), 0, 0, -0.075, v.g);
    see.g.position.set(SX, SY, 0);
    const seeS = makeEyeStand(eg, SY - SH / 2, 0.7), srcS = makeEyeStand(eg, 2.2, 0.42);
    seeS.position.set(SX, 0, -0.12);
    brain.g.position.set(SX, SY + 1.86, -0.1);
    brain.g.scale.setScalar(0.42);
    l1.position.set(SX, SY - SH / 2 - 0.42, 0.5);
    eg.add(l1, l2);
    const cordP = [[EX + 1.8, EY - 0.78, -1.15], [EX + 2.15, EY - 0.55, -1.1], [EX + 2.42, EY + 0.35, -0.9], [EX + 2.55, EY + 1.35, -0.6], [EX + 3.05, EY + 1.8, -0.3], [SX - 0.1, SY + 1.95, -0.2]], cord = mesh2(pipe(cordP, 0.105, { seg: 90, round: 16 }), flesh2("#f6cc5c", { deep: "#c08a20", gloss: 0.8, sss: 1 }), 0, 0, 0, eg), cordC = new T2.CatmullRomCurve3(cordP.map((p) => V2(...p))), beads = crowd2(7, new T2.SphereGeometry(1, 16, 12), new T2.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), eg);
    let sig = 0, bt = 0;
    const TAGS = { cornea: [[-2.55, 1.55], EYE.cornea], iris: [[-1.75, 2.12], EYE.iris], lens: [[-0.45, 2.25], EYE.lens], ring: [[-1.75, -1.92], EYE.ring, "Muscle ring"], retina: [[1.35, 1.98], EYE.retina], disc: [[1.75, -1.75], EYE.disc, "Optic nerve"] }, tags = Object.fromEntries(Object.entries(TAGS).map(([k, [to, an, n]]) => {
      const l = label(0.36, 800, 90), m = mesh2(new T2.CylinderGeometry(0.018, 0.018, 1, 8), new T2.MeshBasicMaterial({ color: "#ffffff", toneMapped: false, depthTest: false, transparent: true }), 0, 0, 0, eg), d = mesh2(new T2.SphereGeometry(0.05, 14, 10), new T2.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false, depthTest: false, transparent: true }), 0, 0, 0, eg);
      eg.add(l);
      m.renderOrder = 11;
      d.renderOrder = 12;
      m.castShadow = d.castShadow = false;
      m.userData.fit = d.userData.fit = false;
      return [k, { l, m, d, to, an, n: n || NAME[k], k: 0 }];
    })), UP = V2(0, 1, 0), DV = V2();
    const tag = (k, on, f2) => {
      const q = tags[k];
      q.k += ((on ? 1 : 0) - q.k) * damp(9, f2);
      const vis = q.k > 0.06;
      q.l.visible = q.m.visible = q.d.visible = vis;
      if (!vis) return;
      eye.at(q.an[0], q.an[1], q.an[2] || 0.1, at);
      at.z += 0.06;
      const nz = c.narrow ? 1.12 : 1;
      a2.set(EX + q.to[0] * nz, EY + q.to[1] * nz, 0.9);
      q.l.position.copy(a2);
      q.l.say(q.n);
      q.d.position.copy(at);
      DV.copy(a2).sub(at);
      DV.y -= Math.sign(q.to[1]) * 0.16;
      const L2 = DV.length() * q.k;
      q.m.position.copy(at).addScaledVector(DV.normalize(), L2 / 2);
      q.m.quaternion.setFromUnitVectors(UP, DV);
      q.m.scale.set(1, L2, 1);
    };
    const parts = PARTS.map((k) => H.add("p-" + k, makePart(k), { kind: "drop", name: NAME[k] })), leaf = new T2.Group(), LH = 3.3;
    eg.add(leaf);
    mesh2(box2(1.25, LH + 0.2, 0.12, 0.1), white(), 0, 0, -0.075, leaf);
    const lt = mesh2(new T2.PlaneGeometry(1.05, LH), new T2.MeshBasicMaterial({ map: leafPic(320, 1e3), toneMapped: false }), 0, 0, 0, leaf);
    lt.castShadow = false;
    const lady = makeLady(leaf), sLeaf = mesh2(new T2.PlaneGeometry(SW, SH), new T2.MeshBasicMaterial({ map: leafPic(900, 634), toneMapped: false }), SX, SY, 0.012, eg), sLady = makeLady(eg), rLady = makeLady(eye.ax);
    sLeaf.castShadow = false;
    lady.scale.setScalar(1.25);
    sLady.scale.setScalar(1.15);
    rLady.scale.setScalar(0.42);
    const hole = halo2("#fff2a0", 1.5, 1, 12);
    eg.add(hole);
    const two = makeEye(eg, { iris: ["#5a3414", "#c98a3f", "#ffd27a"] }), patch = new T2.Group();
    two.g.position.set(SX, 1.02, 1.9);
    two.g.scale.setScalar(0.46);
    two.turn(Math.PI / 2 - 0.05);
    eg.add(patch);
    {
      const m = mesh2(new T2.SphereGeometry(0.8, 40, 24, 0, 6.2832, 0, 1.25).rotateX(Math.PI / 2), flesh2("#26303f", { deep: "#0e141e", gloss: 0.4, side: T2.DoubleSide, bump: 0.2 }), 0, 0, 0, patch);
      void m;
      for (const k of [-1, 1]) mesh2(pipe([[k * 0.55, 0.25, 0.42], [k * 0.95, 0.42, 0.05], [k * 1.05, 0.48, -0.5]], 0.045, { seg: 20, round: 10 }), flesh2("#26303f"), 0, 0, 0, patch);
    }
    const ear = makeEar(G.ear), fl = label(0.8, 900, 92), eb = bench(7.4, 0.9, 1.4, G.ear);
    ear.g.position.set(-0.9, 2.95, 0.1);
    ear.g.scale.setScalar(1.18);
    fl.position.set(-0.9, 5.75, 0.3);
    eb.position.set(-0.9, 0, 0);
    G.ear.add(fl);
    const post = [-2.4, 1.2].map((x) => mesh2(box2(0.12, 1, 0.12, 0.03), matte2("#4a5560"), x, 1.35, -0.1, G.ear));
    void post;
    const sk = makeSkin(G.skin), fig = makeFigure(G.skin), sb = bench(6, 1.05, 1.7, G.skin), mk = mesh2(new T2.TorusGeometry(0.22, 0.05, 12, 40), new T2.MeshBasicMaterial({ color: "#e8281e", toneMapped: false, depthTest: false, transparent: true }), 0, 0, 0, G.skin), pl = label(0.5, 900, 90), ml = label(0.6, 900, 92);
    mk.renderOrder = 12;
    mk.castShadow = false;
    sk.g.position.set(1.15, 2.52, 0.1);
    sb.position.set(1.15, 0, 0.1);
    fig.g.position.set(-4.4, 0, 0.2);
    fig.g.scale.setScalar(1.28);
    pl.position.set(1.15, 5.6, 0.3);
    ml.position.set(1.15, 4.8, 0.3);
    G.skin.add(pl, ml);
    let L = 0, Lv = 0, qi = 0, order = [], hold = 0, steps = 0, near = 0, nv = 0, pu = 0.5, open = 0, put = {}, ly = -1, lyv = -1, gone = 0, lift = 0, sx = -4, okT = 0, f = 0, sweep2 = false, vol = 0, Q = [], si = 0, ok = 0, ansT = 0, down = 0, morph = 0, best = 0;
    const eyeT = () => K.target(EX - 0.4, EY + 0.1, { r: 2.3, z: 0.5, label: "the eye" }), left = () => PARTS.filter((k) => !put[k]), cur = () => FARS[order[qi]], thick = (v) => {
      if (S.phase !== "focus" || hold) return;
      const n = clamp2(L + v, 0, 6);
      if (n !== L) {
        L = n;
        steps++;
        c.sound.pop(380 + L * 50, 0.09, 1.1);
      }
      if (L === cur().need) {
        hold = 0.01;
      }
      c.refresh();
    }, stop = () => {
      if (S.phase !== "sweep" || f < 6100) return;
      best = Math.round(f / 100) * 100;
      sweep2 = false;
      c.sound.tone(0, 0);
      c.addRun({ k: "ear", n: best });
      c.win({ ear: 1, n: best });
    }, say = (v) => {
      if (S.phase !== "touch" || ansT || down < 1) return;
      S.good_ = v === Q[si].a;
      if (S.good_) ok++;
      ansT = 0.01;
      c.chord(S.good_, 523 + si * 25);
      c.refresh();
    };
    return {
      first: "eye",
      views: (m) => m,
      modes: { eye() {
        K.show("eye");
        L = Lv = 3;
        qi = 0;
        order = Math.random() < 0.5 ? [2, 0, 3] : [0, 3, 2];
        hold = steps = near = nv = open = gone = lift = okT = 0;
        ly = lyv = -1.1;
        pu = 0.55;
        put = {};
        for (const k of PARTS) eye.put(k, 1);
        c.go(c.runs.some((r) => r.k === "eye") ? "lamp" : "e1");
      }, ear() {
        K.show("ear");
        f = 440;
        sweep2 = false;
        c.go("h1");
      }, skin() {
        K.show("skin");
        Q = questions(8);
        si = ok = 0;
        ansT = 0;
        down = 0;
        morph = 0;
        fig.set(0);
        c.go("touch");
      } },
      phases: {
        e1: { step: 1, hint: "A big eye! What will the black hole in the middle do when bright light comes?", buttons: [["It gets smaller", c.bet("q1", 1, "lamp")], ["It gets bigger", c.bet("q1", 0, "lamp")], ["Nothing", c.bet("q1", 0, "lamp")]] },
        lamp: { step: 1, hint: () => near > 0.4 ? "Look, the black hole gets smaller and smaller!" : "Move the torch slowly to the eye and watch the black hole.", hand: { name: "Move the torch", a: [-5, 1.75], b: [-3.55, 3], z: 1.9, stay: true, drag: 1.6, move: (k) => {
          near = k;
        }, run: () => {
          near = 1;
          c.chord(true, 523);
          c.go("lit");
        } }, buttons: [["Move the torch", () => c.hand().auto(), true]], stuck: "Drag the round handle towards the eye." },
        lit: { step: 1, quiet: true, hint: "Tiny! The black hole is the pupil. In bright light it closes, so that the eye is not dazzled." },
        cut: { step: 2, hint: () => open > 0.45 ? "It opens like a shell …" : "What is behind the pupil? Turn the eye and open it.", hand: { name: "Turn and open", a: [EX - 1, 1.25], b: [EX + 2.5, 1.25], z: 2.1, stay: true, drag: 2.6, move: (k) => {
          open = k;
        }, run: () => {
          open = 1;
          c.go("fall");
        } }, buttons: [["Turn and open", () => c.hand().auto(), true]], stuck: "Drag the round handle to the right." },
        fall: { step: 2, quiet: true, hint: "Oh no, four parts have fallen out! Without them the brain sees nothing." },
        parts: { step: 2, items: () => left().map((k) => "p-" + k), next: () => left().length ? { key: "p-" + left()[0], to: eyeT() } : null, hint: () => okT > 3.4 ? "All four parts work together, and the picture is sharp!" : S.last ? TELL[S.last] : "Put the four parts back into the eye, and watch the yellow light.", buttons: () => left().map((k) => [NAME[k], () => H.auto("p-" + k, eyeT()), "aid"]), stuck: "Drag a part from the desk to the eye." },
        focus: { step: 3, enter: () => {
          hold = 0;
          if (L === cur().need) L = L > 3 ? 1 : 5;
          c.hand()?.set(1 - L / 6);
        }, hint: () => hold ? `Sharp! ${cur().need > 3 ? "Near things need a thick lens." : "Far things need a thin lens."}` : `${qi + 1} of 3. ${cur().name}, ${cur().d} away. Make the picture sharp!`, buttons: () => hold ? [] : [["Thinner", () => thick(-1), "aid"], ["Thicker", () => thick(1), "aid"]], stuck: "Near: thicker. Far: thinner. Drag the round handle at the lens.", hand: { name: "Pull thin, let get round", a: [EX - 0.85, EY + 1.2], b: [EX - 0.85, EY + 2.35], z: 1.3, stay: true, need: 2, when: () => !hold, drag: 1.6, move: (v, h) => {
          if (!h) return;
          const n = Math.round(6 - 6 * v);
          if (n !== L) {
            L = n;
            c.sound.pop(380 + L * 50, 0.07, 1.1);
            c.refresh();
          }
        }, release: () => {
          steps++;
          if (L === cur().need) hold = 0.01;
          c.refresh();
        } } },
        spot: { step: 4, enter: () => {
          ly = -1.1;
          gone = 0;
          c.hand()?.set(0.08);
        }, hint: () => gone > 0.05 ? "Stop! Look at the brain: where is the ladybird?" : ly > 0.1 ? "Further up! Watch the yellow light on the back wall." : "This eye has a hole where it sees nothing. Push the ladybird slowly up the leaf until the brain loses it!", hand: { name: "Move the ladybird", a: [-3.55, EY - 1.25], b: [-3.55, EY + 1.65], z: 1.9, stay: true, need: 2, drag: 1.7, move: (v, h) => {
          if (h) ly = mix2(-1.35, 1.55, v);
        } }, buttons: () => [["Up", () => {
          ly = Math.min(1.55, ly + 0.3);
          c.hand()?.set((ly + 1.35) / 2.9);
        }, "aid"], ["Down", () => {
          ly = Math.max(-1.35, ly - 0.3);
          c.hand()?.set((ly + 1.35) / 2.9);
        }, "aid"]], stuck: "The light must hit the place where the nerve leaves the eye." },
        gone: { step: 4, quiet: true, hint: "Gone! The light falls on the blind spot: there the nerve leaves, and there are no light cells. The brain paints leaf over the gap." },
        two: { step: 4, hint: () => lift > 0.5 ? "There it is again!" : "And why do you never notice it? You have a second eye! Take off its patch.", hand: { name: "Take off the patch", a: [SX, 1.15], b: [SX + 1.75, 2], z: 2.7, stay: true, drag: 1.6, move: (k) => {
          lift = k;
        }, run: () => {
          lift = 1;
          c.chord(true, 587);
          c.go("both");
        } }, buttons: [["Take off the patch", () => c.hand().auto(), true]], stuck: "Drag the round handle to the right." },
        both: { step: 4, quiet: true, hint: "The blind spot of the second eye lies somewhere else. So two eyes help each other!" },
        h1: { step: 1, hint: "Who hears the highest tones?", buttons: [["A bat", c.bet("q1", 1, "h2")], ["A dog", c.bet("q1", 0, "h2")], ["An elephant", c.bet("q1", 0, "h2")]] },
        h2: { step: 2, hint: () => `${S.q1 ? "Right, a bat!" : "It is the bat."} And you? The tone gets higher and higher. Keep pressing the ear as long as you hear it. Sound on, but not loud!`, hand: { kind: "hold", name: "Press and keep pressing", at: [-1, 3.1], z: 2.2, hit: 1.9, r: 1, secs: 0.5, run: () => {
          S.kb = !c.hands.touching;
          sweep2 = true;
          f = 1e3;
          c.go("sweep");
        } }, buttons: [["Start the tone", () => {
          S.kb = true;
          sweep2 = true;
          f = 1e3;
          c.go("sweep");
        }, true]] },
        sweep: { step: 2, hint: () => S.kb ? f < 6100 ? "Can you hear it? It climbs …" : "Listen well! Press as soon as it is gone." : f < 6100 ? "Keep pressing! It climbs …" : "Listen well! Let go as soon as it is gone.", buttons: () => S.kb ? [["I hear nothing any more", stop, true]] : [], stuck: "No sound at all? Switch it on in the settings." },
        touch: { step: 2, hint: () => {
          const q = Q[si];
          return ansT ? q.a === 2 ? `${S.good_ ? "Right!" : "No."} Two pins, two sensors: you feel two.` : `${S.good_ ? "Right!" : "No."} Both pins touch the field of the same sensor: you feel only one.` : `${si + 1} of 8. Two pins, ${q.mm} millimetres apart. What does the skin feel?`;
        }, buttons: () => ansT ? [] : [["One", () => say(1)], ["Two", () => say(2)]], stuck: "Close sensors feel two pins. Count the blue dots under the pins." },
        fig: { step: 3, quiet: true, hint: "And this is how your brain feels your skin: huge hands, huge lips, a tiny back!" },
        done: {}
      },
      targets: (i) => i.key?.startsWith("p-") && S.phase === "parts" ? [eyeT()] : [],
      onDrop(i) {
        const k = i.key.slice(2);
        if (!NAME[k]) return;
        put[k] = 0.01;
        S.last = k;
        steps++;
        eye.at(...EYE[k], 0.2, at);
        rg.hit(at.x, at.y, at.z + 0.4, 1.6, "#ffe27a", 0.6);
        pop(at.x, at.y, at.z + 0.5, 16, ["#ffd23f", "#ffffff"], 2.4, 0.1, 0.7);
        c.sound.note(392 * 2 ** ([0, 4, 7, 12][4 - left().length - 1] / 12), 0.12, 1.3);
        if (!left().length) okT = 0.01;
        c.relay();
        c.refresh();
      },
      onTap() {
      },
      layout: (q) => K.layout(q),
      leave() {
        c.sound.tone(0, 0);
      },
      tick(dt, t, p) {
        X.tick(dt, t);
        let lk = K.look(0, 3);
        if (p !== "sweep" && vol) {
          vol = 0;
          c.sound.tone(0, 0);
        }
        if (K.now === "eye") {
          const front = ["e1", "lamp", "lit"].includes(p), late = ["spot", "gone", "two", "both", "done"].includes(p), foc = p === "focus", zz = c.narrow ? 2 : 1;
          if (S.zz !== zz) {
            S.zz = zz;
            for (const q2 of [...Object.values(tags), { l: l1 }]) q2.l.scale.multiplyScalar(zz / (q2.l.zz || 1)), q2.l.zz = zz;
          }
          nv += (near - nv) * damp(5, dt);
          const want = front ? mix2(0.58, 0.17, nv) + calmless(t) * 0.012 : 0.5;
          pu += (want - pu) * damp(front ? 4 : 6, dt);
          eye.pupil(pu);
          eye.im.uniforms.lit.value = front ? nv : 0;
          const ok2 = front ? 0 : p === "cut" ? open : 1, tn = ease2(clamp2(ok2 / 0.55, 0, 1));
          eye.turn(front ? Math.PI / 2 - 0.22 - 0.1 * nv + Math.sin(t * 0.7) * 0.04 : mix2(Math.PI / 2 - 0.32, YAW, tn));
          eye.open(front ? 0 : clamp2((ok2 - 0.45) / 0.55, 0, 1));
          if (!front && p !== "cut") eye.im.uniforms.hole.value = 1;
          eye.ax.rotation.x = 0;
          torch.g.visible = front || p === "cut";
          if (torch.g.visible) {
            const k = front ? nv : 1, q2 = p === "cut" ? ease2(clamp2(open * 2.4, 0, 1)) : 0;
            torch.g.position.set(mix2(-5, -3.55, k) - q2 * 4, mix2(1.75, 3, k) + 0.42, 1.9);
            torch.aim(EX - 0.2, EY, 1.9);
            torch.power(front ? 0.55 + 0.6 * k : (1 - q2) * 0.8);
          }
          const inn = !(p === "fall" || p === "parts");
          for (const k of PARTS) {
            if (inn) eye.put(k, 1);
            else if (p === "fall") {
              eye.put(k, 1 - clamp2((S.t - 0.3 - PARTS.indexOf(k) * 0.25) / 0.4, 0, 1));
            } else {
              if (put[k]) put[k] = Math.min(1, put[k] + dt * 2.6);
              eye.put(k, put[k] ? ease2(put[k]) * (1 + 0.18 * Math.sin(put[k] * Math.PI)) : 0);
            }
          }
          if (p === "fall" && S.t > 2.6) {
            S.last = "";
            put = {};
            okT = 0;
            c.go("parts");
          }
          if (p === "lit" && S.t > 3.6) c.go("cut");
          parts.forEach((it, i) => {
            K.at(it, c.narrow ? [-3.5, -2.2, -0.2, 1.1][i] : [-4.9, -3.45, 0.95, 2.35][i], 0.02, 2.3, p !== "parts");
          });
          if (p === "parts" && okT) {
            const was = okT;
            okT += dt;
            if (was <= 3.4 && okT > 3.4) {
              X.good(SX, SY, 0.6, 2.2);
              c.chord(true, 587);
              c.refresh();
            }
            if (okT > 6.2) {
              okT = 0;
              c.go("focus");
            }
          }
          const body = !front && p !== "cut", q = cur(), far = foc ? [0.72, 0.5, 0, 0.25][FARS.indexOf(q)] ?? 0.5 : 0.5;
          Lv += ((foc ? L : 4) - Lv) * damp(7, dt);
          eye.lens(Lv / 6);
          const er = foc ? clamp2((Lv - q.need) / 6, -1, 1) : 0, pid = foc ? q.id : "book", h = eye.has, bl = foc ? Math.abs(er) * 1.5 : !h.cornea && !h.lens ? 1.6 : !h.cornea ? 1.3 : !h.lens ? 0.75 : h.iris ? 0 : 0.16;
          sx += ((foc ? -3 - far * 0.85 : -3.2) - sx) * damp(5, dt);
          eye.at(sx - 0.02, 0.05, 0, at);
          src.g.visible = srcS.visible = body && !late;
          src.g.position.set(at.x, at.y + 0, at.z);
          src.g.rotation.y = 0.28;
          srcS.position.set(at.x, 0, at.z - 0.15);
          srcS.scale.y = (at.y - 0.4) / 2.2;
          src.show(pid);
          see.g.visible = seeS.visible = brain.g.visible = cord.visible = body;
          l1.visible = body && !late;
          l1.say("What the brain sees");
          l2.visible = foc && !c.narrow;
          l2.position.set(at.x, at.y - 0.86, at.z + 0.2);
          l2.say(q.name);
          const seen = body && h.retina ? 1 : 0;
          S.br = (S.br || 0) + (seen - (S.br || 0)) * damp(5, dt);
          see.show(pid);
          see.blur(bl);
          see.m.material.visible = S.br > 0.3;
          if (body && !late) {
            eye.rays([sx, 0.05], er * 0.9, {});
            eye.show(pid, S.br, bl * 1.1);
          }
          if (!body) {
            eye.rays([0, 0], 0, { k: 0 });
            eye.show(pid, 0);
          }
          leaf.visible = late;
          sLeaf.visible = late;
          sLady.visible = rLady.visible = hole.visible = false;
          two.g.visible = patch.visible = ["two", "both", "done"].includes(p);
          if (late) {
            lyv += (ly - lyv) * damp(12, dt);
            eye.at(-3.45, 0, 0, at);
            leaf.position.set(at.x, EY + 0.1, at.z);
            leaf.rotation.y = 0.25;
            lady.position.set(0, lyv - 0.1, 0.06);
            lady.rotation.z = 0.12 * Math.sin(t * 9) * (Math.abs(ly - lyv) > 0.02 ? 1 : 0);
            const fy = -lyv * 0.5, bs = Math.abs(fy - DY) < 0.17 ? 1 : 0, both = p === "both" || p === "done" || lift > 0.5;
            eye.rays([-3.45, lyv], 0, { thin: 1, fy });
            eye.show("book", 0);
            rLady.visible = true;
            const rx = Math.sqrt(RR2 - fy * fy);
            rLady.position.set(rx - 0.02, fy, -0.03);
            rLady.rotation.set(0, -Math.PI / 2 + 0.5, Math.PI);
            sLady.visible = !bs || both;
            sLady.position.set(SX, SY + lyv * 0.5, 0.08);
            if (p === "spot") {
              if (bs) {
                if (!gone) {
                  c.sound.pop(180, 0.22, 0.8);
                  c.refresh();
                }
                gone += dt;
                if (gone > 0.9) {
                  ly = -DY / 0.5;
                  c.go("gone");
                }
              } else if (gone) {
                gone = 0;
                c.refresh();
              }
              if (ly > 0.1 !== S.up) {
                S.up = ly > 0.1;
                c.refresh();
              }
            }
            hole.visible = !!bs && p !== "done";
            if (hole.visible) {
              eye.at(...EYE.disc, at);
              hole.position.copy(at);
              hole.position.z += 0.1;
              hole.scale.setScalar(1.3 + 0.25 * Math.sin(t * 6));
              hole.power(0.55);
            }
            if (p === "gone" && S.t > 6.5) c.go("two");
            if (p === "two" && lift > 0.5 !== S.lf) {
              S.lf = lift > 0.5;
              c.refresh();
            }
            two.pupil(0.34 + 0.02 * Math.sin(t * 2));
            two.turn(Math.PI / 2 - 0.05 + Math.sin(t * 0.8) * 0.1 * lift);
            const e = ease2(lift);
            patch.position.set(SX + 1.75 * e, 1.02 + 0.85 * e - Math.max(0, e - 0.85) * 6, 2 + 0.4 * Math.sin(e * Math.PI));
            patch.scale.setScalar(1.05 * (1 - ease2(clamp2((lift - 0.8) / 0.2, 0, 1))));
            patch.visible = patch.visible && lift < 0.99;
            if (p === "both" && S.t > 4.6) {
              c.addRun({ k: "eye", n: Math.max(1, steps) });
              c.win({ eye: 1, n: steps });
            }
            sig = bs && !both ? 0 : 1;
          } else sig = S.br;
          eye.disc.scale.setScalar(late ? 1.1 : 1);
          bt += dt * 0.55;
          for (let i = 0; i < 7; i++) {
            const u = (bt + i / 7) % 1;
            if (!cord.visible || sig < 0.5) {
              beads.off(i);
              continue;
            }
            cordC.getPointAt(u, at);
            beads.set(i, at.x, at.y, at.z + 0.1, 0.075 * Math.sin(Math.PI * u) ** 0.4, "#ffffff");
          }
          beads.done();
          brain.glow?.("rear", cord.visible ? sig * (0.6 + 0.3 * Math.sin(t * 6)) : 0);
          const nm = p === "parts" || foc, sm = (k) => !c.narrow || p === "parts" && S.last === k;
          tag("cornea", nm && h.cornea && sm("cornea"), dt);
          tag("iris", nm && h.iris && !foc && sm("iris"), dt);
          tag("lens", nm && h.lens && !foc && sm("lens"), dt);
          tag("ring", foc, dt);
          tag("retina", nm && h.retina && sm("retina"), dt);
          tag("disc", nm && !c.narrow || late && p !== "both" && p !== "done" && !two.g.visible, dt);
          if (foc && hold) {
            hold += dt;
            if (hold > 0.02 && hold - dt <= 0.02) {
              X.good(SX, SY, 0.6, 2.2);
              c.chord(true, 523 + qi * 60);
              c.refresh();
            }
            if (hold > 2.6) {
              hold = 0;
              qi++;
              if (qi >= 3) {
                qi = 2;
                c.go("spot");
              } else c.go("focus");
            }
          }
          lk = front ? K.look(torch.g.position.x, torch.g.position.y) : K.look(EX, EY);
        }
        if (K.now === "ear") {
          if (p === "sweep" && !S.kb) {
            S.off_ = c.hands.touching ? 0 : (S.off_ || 0) + dt;
            if (S.off_ > 0.15) {
              S.off_ = 0;
              if (f >= 6100) stop();
              else {
                sweep2 = false;
                c.sound.tone(0, 0);
                c.go("h2");
                c.note("Keep pressing until the tone is gone.", 3);
              }
            }
          }
          if (sweep2 && p === "sweep") {
            const was = f;
            f *= Math.exp(dt * (f < 6e3 ? 0.28 : 0.072));
            vol = f < 6e3 ? 0.9 : 3;
            c.sound.tone(f, vol);
            if (was < 6100 && f >= 6100) c.refresh();
            if (f > 21500) {
              best = 21e3;
              sweep2 = false;
              c.addRun({ k: "ear", n: best });
              c.win({ ear: 1, n: best });
            }
          }
          const loud = p === "sweep" ? 1 : 0.55;
          ear.tick(t, loud, 1 - place(p === "sweep" ? f : p === "done" ? best : 260 + 180 * Math.sin(t * 0.8)));
          fl.visible = p === "sweep" || p === "done";
          fl.say(hz(p === "done" ? best : f));
          lk = K.look(-1, 3);
        }
        if (K.now === "skin") {
          const q = Q[si], end = p === "fig" || p === "done";
          if (p === "touch") down = clamp2(down + dt * (ansT ? 0 : 1.6), 0, 1);
          if (ansT) {
            ansT += dt;
            if (ansT > 2.8) {
              ansT = 0;
              if (si < 7) {
                si++;
                down = 0;
                c.refresh();
              } else c.go("fig");
            }
          }
          if (p === "fig" && S.t > 5.5) {
            c.addRun({ k: "skin", n: ok });
            c.win({ skin: 1, n: ok });
          }
          sk.g.visible = sb.visible = !end;
          pl.visible = ml.visible = !end;
          mk.visible = !end;
          if (q) {
            sk.set({ mm: q.mm, need: q.p[1], down: ease2(down) });
            pl.say(q.p[0]);
            ml.say(`${q.mm} mm`);
            const [x, y] = AT[q.p[2]];
            mk.position.set(-4.4 + x * 1.28, y * 1.28, 1);
            mk.scale.setScalar(1 + 0.12 * Math.sin(t * 5));
          }
          morph = clamp2(morph + (end ? dt * 0.55 : -dt * 2), 0, 1);
          fig.set(morph);
          fig.g.position.x += ((end ? -0.6 : -4.4) - fig.g.position.x) * damp(3, dt);
          fig.g.scale.setScalar(mix2(1.28, 1.62, ease2(morph)));
          lk = end ? K.look(-0.6, 3.6) : K.look(1.1, 2.6);
        }
        K.dim(dt, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.eye ? "You built an eye and found its blind spot!" : r.ear ? `You heard up to ${hz(r.n)}!` : r.n === 8 ? "Eight out of eight!" : `${r.n} of 8 right.`,
      after: (r) => r.eye ? [["The highest tone", "ear"], ["One pin or two?", "skin"], ["Again", "eye"]] : r.ear ? [["Somebody else", "ear"], ["One pin or two?", "skin"]] : [["Again", "skin"], ["The highest tone", "ear"]],
      next: [["The highest tone", "How high can you hear?", "ear", "ear"], ["One pin or two?", "Eight touches on the skin", "skin", "skin"], ["How does it work?", "Inside eye, ear and skin", "film"]],
      card: (r) => r.eye ? { big: "4 parts", n: 4, unit: "", label: "and you put them all back", say: "Everybody has a blind spot in each eye. The two lie in different places, so the eyes help each other.", bars: [["A finger", 6, "#e0457c"], ["A book", 4, "#e0a01e"], ["The board", 1, "#2f86de"], ["A hill", 0.15, "#4fa62a"]].map(([name, v, fill], i) => ({ name, v, text: ["very thick lens", "thick lens", "thin lens", "thinnest lens"][i], fill, main: !i })), ask: ASK[0] } : r.ear ? { n: r.n / 1e3, big: (r.n / 1e3).toFixed(1), unit: "kHz", label: "the highest tone", say: "Not a hearing test: many loudspeakers stop at about 15 kHz.", bars: [["You", r.n], ...EARS].map(([name, v], i) => ({ name, v: Math.min(v, 45e3), text: `${(v / 1e3).toFixed(v % 1e3 ? 1 : 0)} kHz`, fill: i ? "#8a949e" : "#2f86de", main: !i })), ask: ASK[1] } : { n: r.n, unit: "", label: "of 8 right", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("skin")), bars: PINS.filter((q, i) => i !== 3).map(([name, v], i) => ({ name, v, text: `${v} mm`, fill: ["#e0457c", "#d8506a", "#e0a01e", "#2f86de", "#4a6fa8"][i], main: !i })), ask: ASK[2] },
      stats: () => K.now === "eye" ? [[`${["parts", "fall"].includes(S.phase) ? 4 - left().length : ["e1", "lamp", "lit", "cut"].includes(S.phase) ? 0 : 4} / 4`, "parts in the eye"], [`${["spot", "gone", "two", "both", "done"].includes(S.phase) ? 3 : S.phase === "focus" ? qi + (hold ? 1 : 0) : 0} / 3`, "sharp pictures"], [["gone", "two", "both", "done"].includes(S.phase) ? "✓" : "?", "blind spot"]] : K.now === "ear" ? [[hz(f), "tone"], [best ? hz(best) : "–", "your highest"], ["20 kHz", "a child"]] : [[`${Math.min(8, si + 1)} / 8`, "touch"], [String(ok), "right"], [Q[si] ? `${Q[si].p[1]} mm` : "–", "needed here"]].map((r, i) => i === 2 && !ansT ? ["?", r[1]] : r),
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "eye" ? ["Build an eye", `${r.n} steps`, clamp2(600 / r.n, 10, 100), "#2f86de"] : r.k === "ear" ? ["The highest tone", hz(r.n), r.n / 220, "#d8609a"] : ["One pin or two?", `${r.n} / 8`, r.n * 12, "#e0a01e"],
      debug: { auto: () => c.hand().auto(), part: (k) => H.auto("p-" + k, eyeT()), bug: (v) => {
        ly = v;
      }, focus: () => thick(Math.sign(cur().need - L)), stop, right: () => say(Q[si].a), wrong: () => say(3 - Q[si].a), info: () => [S.phase, L, qi, f, si, ok] }
    };
    void shuffle;
  }
});
export {
  sense_lab_default as default
};
