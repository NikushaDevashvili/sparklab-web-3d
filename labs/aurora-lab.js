// app/labs/aurora-lab.js
import * as T2 from "three";
import { V as V3, clamp as clamp2, mix as mix2, damp } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { makeDots } from "../core/worlds.js";
import { makeCharge } from "../core/golf.js";

// app/core/aurora.js
import * as T from "three";
import { V, clamp, mix } from "../core/util.js";
import { mesh, paint, box, turned, print, write, FONT } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { FBM } from "../core/blaze.js";
import { makeEarth, makeStars, makeSun } from "../core/shadows.js";
import { makeFilm } from "../core/filmkit.js";
var RED = "#e8392f";
var BLUE = "#2f7be0";
var UP = "#ffb14a";
var DOWN = "#4fd3ff";
var M4 = new T.Matrix4();
var P = V();
var Q = new T.Quaternion();
var S1 = V(1, 1, 1);
var Z = V(0, 0, 1);
var rnd = (i) => {
  const v = Math.sin(i * 127.1 + 3.7) * 43758.5453;
  return v - Math.floor(v);
};
function makeDesk(W = 9, D = 5.2, tilt = 0.74, cy = 2.95) {
  const p = new T.Group(), s = new T.Group(), wood = paint("#a8673a", { roughness: 0.4, clearcoat: 0.5 });
  p.position.y = cy;
  p.rotation.x = -tilt;
  for (const y of [-1, 1]) mesh(box(W + 0.5, 0.25, 0.42, 0.07), wood, 0, y * (D / 2 + 0.12), 0, s);
  for (const x of [-1, 1]) mesh(box(0.25, D + 0.4, 0.42, 0.07), wood, x * (W / 2 + 0.12), 0, 0, s);
  p.add(fuse(s, { roughness: 0.4, clearcoat: 0.5 }));
  const f = mesh(box(W + 0.1, D + 0.1, 0.1, 0.02), paint("#fbf8f0", { roughness: 0.35, clearcoat: 0.7 }), 0, 0, -0.1, p);
  f.castShadow = false;
  const g = new T.Group(), out = V();
  g.add(p);
  for (const x of [-1, 1]) mesh(box(0.3, 1.15, 0.3, 0.05), wood, x * 3.4, 0.55, 0.9, g), mesh(box(0.3, 4.2, 0.3, 0.05), wood, x * 3.4, 2.1, -1.35, g);
  return { g, P: p, spot: (x, y, z = 0) => out.set(x, cy + y * Math.cos(tilt) + z * Math.sin(tilt), -y * Math.sin(tilt) + z * Math.cos(tilt)), back: (h) => (h - cy) / Math.cos(tilt), tilt };
}
function makeMagnet(l = 0.85) {
  const g = new T.Group(), s = new T.Group();
  mesh(box(l * 1.25, 0.56, 0.3, 0.05), paint(RED, { roughness: 0.3, clearcoat: 1 }), l * 0.62, 0, 0, s);
  mesh(box(l * 1.25, 0.56, 0.3, 0.05), paint(BLUE, { roughness: 0.3, clearcoat: 1 }), -l * 0.62, 0, 0, s);
  g.add(fuse(s, { roughness: 0.3, clearcoat: 1 }));
  return g;
}
function makeDust(max = 2600) {
  const im = new T.InstancedMesh(new T.BoxGeometry(0.135, 0.026, 0.026), new T.MeshStandardMaterial({ color: "#2e3338", roughness: 0.5, metalness: 0.6 }), max);
  im.count = 0;
  im.castShadow = false;
  im.frustumCulled = false;
  im.userData.fit = false;
  return { im, put(L, fn, W, H, k = 1, no = () => false) {
    let n = 0;
    const add = (x, y, a, i2) => {
      if (n >= max || no(x, y)) return;
      const r = rnd(i2), q = clamp(k * 1.9 - r * 0.9, 0, 1), e = 1 - q;
      if (q <= 0) return;
      im.setMatrixAt(n++, M4.compose(P.set(x + (rnd(i2 + 5) - 0.5) * e * 0.5, y + e * 0.4, 0 + e * e * 2.4 + rnd(i2 + 2) * 0.02), Q.setFromAxisAngle(Z, mix(rnd(i2 + 9) * 6.28, a, q)), S1));
    };
    let i = 0;
    L.forEach((l, j) => {
      for (let m = 1 + j % 2; m < l.length - 1; m += 2) {
        i = j * 97 + m;
        const [x, y] = l[m], [u, v] = l[m + 1], a = Math.atan2(v - y, u - x), o = (rnd(i + 3) - 0.5) * 0.13;
        add(x - Math.sin(a) * o, y + Math.cos(a) * o, a + (rnd(i + 7) - 0.5) * 0.25, i);
      }
    });
    for (let j = 0; j < 420; j++) {
      const x = (rnd(j + 1e3) - 0.5) * 2 * W, y = (rnd(j + 3e3) - 0.5) * 2 * H, [a, b] = fn(x, y);
      add(x, y, Math.atan2(b, a) + (rnd(j + 50) - 0.5) * 0.5, j + 7e3);
    }
    im.count = n;
    im.instanceMatrix.needsUpdate = true;
  } };
}
function makeCompass(R = 0.52) {
  const g = new T.Group(), b = mesh(new T.CylinderGeometry(R, R * 1.04, 0.16, 44).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: "#d9b25a", metalness: 0.9, roughness: 0.25 }), 0, 0, 0, g), f = mesh(new T.CircleGeometry(R * 0.88, 44), new T.MeshBasicMaterial({ color: "#fffdf6" }), 0, 0, 0.085, g);
  void b;
  f.castShadow = false;
  const n = new T.Group(), tri = (s) => {
    const h = new T.Shape();
    h.moveTo(0, -0.1);
    h.lineTo(s * R * 0.78, 0);
    h.lineTo(0, 0.1);
    return new T.ExtrudeGeometry(h, { depth: 0.03, bevelEnabled: false });
  };
  mesh(tri(1), new T.MeshStandardMaterial({ color: RED, side: T.DoubleSide }), 0, 0, 0.1, n);
  mesh(tri(-1), new T.MeshStandardMaterial({ color: "#dfe5ea", side: T.DoubleSide }), 0, 0, 0.1, n);
  mesh(new T.SphereGeometry(0.05, 14, 10), paint("#20262e"), 0, 0, 0.14, n);
  g.add(n);
  let a = 0, v = 0;
  return { g, needle: n, to(w, f_) {
    const d = Math.atan2(Math.sin(w - a), Math.cos(w - a));
    v += (d * 90 - v * 9) * f_;
    a += v * f_;
    n.rotation.z = a;
  } };
}
var windowMap = (k) => print(256, 560, (q, w, h) => {
  q.fillStyle = k ? k > 0 ? "#3a2408" : "#062a38" : "#10151f";
  q.fillRect(0, 0, w, h);
  const g = q.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(255,255,255,.10)");
  g.addColorStop(1, "rgba(0,0,0,.25)");
  q.fillStyle = g;
  q.fillRect(0, 0, w, h);
  if (!k) return;
  const n = Math.abs(k) === 2 ? 4 : 2, d = w / n;
  q.strokeStyle = q.fillStyle = k > 0 ? UP : DOWN;
  q.lineWidth = 4;
  for (let y = d / 2; y < h; y += d) for (let x = d / 2; x < w; x += d) {
    const r = 13;
    q.globalAlpha = 0.75;
    q.beginPath();
    q.arc(x, y, r, 0, 7);
    q.stroke();
    q.beginPath();
    if (k > 0) {
      q.arc(x, y, 4.5, 0, 7);
      q.fill();
    } else {
      q.moveTo(x - 8, y - 8);
      q.lineTo(x + 8, y + 8);
      q.moveTo(x + 8, y - 8);
      q.lineTo(x - 8, y + 8);
      q.stroke();
    }
  }
});
function makeChamber([x0, x1, y0, y1], n = 4) {
  const g = new T.Group(), s = new T.Group(), st = paint("#cfd6dc", { roughness: 0.3, clearcoat: 0.7 }), w = (x1 - x0) / n, h = y1 - y0, cy = (y0 + y1) / 2, M = Object.fromEntries([-2, -1, 0, 1, 2].map((k) => [k, windowMap(k)])), W = Array.from({ length: n }, (_, i) => {
    const m = mesh(new T.PlaneGeometry(w - 0.06, h), new T.MeshBasicMaterial({ map: M[0] }), x0 + (i + 0.5) * w, cy, -0.12, g);
    m.castShadow = false;
    return m;
  });
  for (const y of [y0 - 0.13, y1 + 0.13]) mesh(box(x1 - x0 + 0.56, 0.26, 0.5, 0.08), st, (x0 + x1) / 2, y, 0.02, s);
  for (const x of [x0 - 0.13, x1 + 0.13]) mesh(box(0.26, h + 0.4, 0.5, 0.08), st, x, cy, 0.02, s);
  for (let i = 1; i < n; i++) mesh(box(0.07, h, 0.16, 0.02), st, x0 + i * w, cy, -0.06, s);
  for (const x of [-1, 1]) mesh(box(0.4, y0, 0.6, 0.06), st, x * 3.3, y0 / 2 - 0.1, -0.05, s), mesh(box(0.8, 0.14, 1.5, 0.05), st, x * 3.3, 0.07, 0, s);
  g.add(fuse(s, { roughness: 0.3, clearcoat: 0.7 }));
  return { g, w, set(i, k) {
    W[i].material.map = M[k];
  } };
}
function makeKnob() {
  const g = new T.Group(), c = new T.MeshStandardMaterial({ color: "#d98a4a", metalness: 0.85, roughness: 0.3 });
  for (let i = 0; i < 5; i++) mesh(new T.TorusGeometry(0.3, 0.035, 8, 34).rotateY(Math.PI / 2), c, -0.36 + i * 0.18, 0, 0.1, g);
  const M = Object.fromEntries([-2, -1, 0, 1, 2].map((k) => [k, print(200, 96, (q, w, h) => {
    q.fillStyle = "#10151f";
    q.beginPath();
    q.roundRect(2, 2, w - 4, h - 4, 26);
    q.fill();
    q.strokeStyle = k > 0 ? UP : k < 0 ? DOWN : "#8a94a0";
    q.lineWidth = 5;
    q.stroke();
    q.fillStyle = q.strokeStyle;
    const tri = (x, s) => {
      q.beginPath();
      q.moveTo(x - 24, h / 2 + s * 19);
      q.lineTo(x + 24, h / 2 + s * 19);
      q.lineTo(x, h / 2 - s * 21);
      q.fill();
    };
    if (!k) q.fillRect(w / 2 - 26, h / 2 - 5, 52, 10);
    else if (Math.abs(k) === 1) tri(w / 2, Math.sign(k));
    else {
      tri(w / 2 - 34, Math.sign(k));
      tri(w / 2 + 34, Math.sign(k));
    }
  })])), m = mesh(new T.PlaneGeometry(1, 0.48), new T.MeshBasicMaterial({ map: M[0], transparent: true, toneMapped: false }), 0, 0, 0.46, g);
  m.castShadow = false;
  g.userData = { mouth: 0.5, hit: [1.5, 1.2] };
  return { g, set(k) {
    m.material.map = M[k];
  } };
}
function makeJewel(hex = "#7dffb4") {
  const g = new T.Group(), m = new T.MeshPhysicalMaterial({ color: hex, roughness: 0.08, clearcoat: 1, emissive: hex, emissiveIntensity: 0.25, flatShading: true }), o = mesh(new T.OctahedronGeometry(0.24), m, 0, 0, 0.1, g);
  o.castShadow = false;
  return { g, lit(k, t) {
    m.emissiveIntensity = 0.25 + k * 1.5;
    o.rotation.y = t * 1.2;
    o.scale.setScalar(1 + k * 0.35 + Math.sin(t * 4) * 0.04);
  } };
}
function makeSpace(W = 9.4, H = 5.5, y = 3.3) {
  const g = new T.Group(), s = new T.Group();
  mesh(box(W + 0.4, H + 0.4, 0.3, 0.12), paint("#2b333c"), 0, y, -1.45, s);
  for (const x of [-1, 1]) mesh(box(0.3, y - H / 2, 0.3, 0.05), paint("#2b333c"), x * 3.2, (y - H / 2) / 2, -1.45, s);
  g.add(fuse(s, {}));
  const bg = mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ color: "#050914" }), 0, y, -1.28, g);
  bg.castShadow = false;
  g.add(makeStars(W - 0.2, H - 0.2, y, -1.26, 160));
  const EX = 1.35, R = 0.72, e = makeEarth(R);
  e.g.position.set(EX, y, 0);
  g.add(e.g);
  e.g.rotation.set(0, 1.6, 0);
  const sun = makeSun(0.55);
  sun.g.position.set(-W / 2 + 0.75, y + 1.85, -1);
  g.add(sun.g);
  const wires = [], tube = (P_) => {
    const g_ = new T.TubeGeometry(new T.CatmullRomCurve3(P_), 40, 0.016, 5);
    wires.push(g_);
  }, curve = (L, a) => {
    const r = L * Math.cos(a) ** 2 * R, x = r * Math.cos(a), yy = r * Math.sin(a);
    return [x, yy];
  }, warp = (x, yy) => [x < 0 ? x * 0.8 : x * (1 + 0.22 * Math.max(0, x - 1)), yy], pts = [], N = 40;
  for (const sd of [-1, 1]) for (const L of [1.7, 2.4, 3.2]) {
    const m = Math.acos(Math.sqrt(1 / L));
    const Q_ = [];
    for (let j = 0; j <= N; j += 2) {
      const [x, yy] = curve(L, -m + 2 * m * j / N), [u, v] = warp(x * sd, yy);
      Q_.push(V(EX + u, y + v, 0.02));
    }
    tube(Q_);
  }
  for (const s_ of [-1, 1]) for (const a0 of [0.42, 0.62]) {
    const Q_ = [];
    for (let j = 0; j <= N; j += 2) {
      const f = j / N, x = f * 3.1 + Math.sin(a0) * R * 0.5, yy = s_ * (R * Math.cos(a0) + (1 - Math.exp(-f * 3)) * (1.25 - a0 * 0.8));
      Q_.push(V(EX + x, y + yy, 0.02));
    }
    tube(Q_);
  }
  void pts;
  const fl = { material: new T.MeshBasicMaterial({ color: "#6fc4ff", transparent: true, opacity: 0.8, depthWrite: false }) };
  for (const g_ of wires) {
    const w_ = mesh(g_, fl.material, 0, 0, 0, g);
    w_.castShadow = false;
  }
  const ring = [-1, 1].map((k) => {
    const m = mesh(new T.TorusGeometry(R * 0.44, 0.075, 10, 48).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: "#4dff9a", transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), EX, y + k * R * 0.93, 0, g);
    m.castShadow = false;
    return m;
  }), NP = 260, im = new T.InstancedMesh(new T.SphereGeometry(0.036, 8, 6), new T.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false }), NP);
  im.castShadow = false;
  im.frustumCulled = false;
  im.userData.fit = false;
  g.add(im);
  const C = Array.from({ length: NP }, (_, i) => ({ u: rnd(i), y: (rnd(i + 400) - 0.5) * 5, z: rnd(i + 800) * 0.5, k: rnd(i + 90) < 0.16 })), X0 = -W / 2 + 0.5;
  let hitB = 0;
  const path = (c, on) => {
    const D = W - 0.8, x = X0 + c.u * D, dx = x - EX;
    if (on < 0.5) return [x, c.y, Math.hypot(dx, c.y) < R && dx < R];
    if (c.k) {
      const s_2 = Math.sign(c.y) || 1;
      if (c.u < 0.62) {
        const f2 = c.u / 0.62, xx = X0 + f2 * (EX + 3 - X0), b = 1.95 * s_2 * Math.sin(Math.min(1, f2 * 1.05) * Math.PI) ** 0.7;
        return [xx, b, false];
      }
      const f = (c.u - 0.62) / 0.38, a = 1.15 * f;
      return [EX + mix(3, R * 0.4, 1 - (1 - f) ** 1.7), s_2 * mix(0.35, R * 0.95, Math.sin(a) / Math.sin(1.15)), f > 0.985];
    }
    const st = -1.75, s_ = Math.sign(c.y) || 1, wall = dx < st ? 0 : 1.05 * Math.sqrt((dx - st) * 1.55), near = Math.exp(-Math.max(0, st - dx) * 0.9), out = Math.max(Math.abs(c.y), mix(Math.abs(c.y), wall + 0.25 + Math.abs(c.y) * 0.55, dx < st ? near * 0.35 : 1));
    return [x, s_ * out, Math.abs(c.y) > 9];
  };
  return { g, e, tick(f, t, on, wind) {
    sun.tick(f);
    fl.material.opacity = on * 0.75;
    let n = 0, hit = 0;
    for (const c of C) {
      c.u += f * (c.k && on > 0.5 ? 0.16 : 0.2) * (0.5 + wind * 0.7);
      if (c.u > 1) c.u -= 1;
      const [x, yy, h] = path(c, on);
      if (h) {
        c.u = rnd(c.y * 99 + t) * 0.02;
        hit++;
        continue;
      }
      if (yy > H / 2 - 0.32 || yy < -H / 2 + 0.55 || x > W / 2 - 0.3 || rnd(c.z * 777) > wind) continue;
      im.setMatrixAt(n++, M4.makeTranslation(x, y + yy, c.k && on > 0.5 && c.u > 0.62 ? 0.75 * R : c.z));
    }
    im.count = n;
    im.instanceMatrix.needsUpdate = true;
    hitB += (hit * 1.3 - hitB * 1.6) * f;
    const k = on * wind;
    ring.forEach((m, i) => {
      m.material.opacity += ((k > 0.1 ? 0.85 + 0.15 * Math.sin(t * 3 + i * 2) : 0) * k - m.material.opacity) * Math.min(1, f * 1.2);
      m.scale.setScalar(1 + 0.04 * Math.sin(t * 2.2 + i));
    });
    e.g.rotation.y += f * 0.06;
    return hit;
  }, EX, R, y };
}
function makeNight(W = 9.4, H = 5.5, y = 3.3) {
  const g = new T.Group(), s = new T.Group();
  mesh(box(W + 0.4, H + 0.4, 0.3, 0.12), paint("#2b333c"), 0, y, -1.45, s);
  for (const x of [-1, 1]) mesh(box(0.3, y - H / 2, 0.3, 0.05), paint("#2b333c"), x * 3.2, (y - H / 2) / 2, -1.45, s);
  g.add(fuse(s, {}));
  const U = { t: { value: 0 }, g: { value: 0 }, r: { value: 0 }, v: { value: 0 }, s: { value: 0.5 } }, m = mesh(new T.PlaneGeometry(W, H), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;uniform float t,g,r,v,s;${FBM}
vec3 sky(vec2 p){vec3 au=vec3(0.),c=mix(vec3(.035,.06,.14),vec3(.004,.009,.035),smoothstep(.2,1.,p.y));vec2 q=p*vec2(95.,56.),i=floor(q);float h=h2(i);if(h>.965){float d=length(fract(q)-.5);c+=vec3(.8,.9,1.)*smoothstep(.22,.0,d)*(.4+.6*sin(t*2.+h*900.)*.5+.3);}
for(int k=0;k<3;k++){float f=float(k),w=p.x*2.2+f*3.1,b=.40+.07*f+.075*sin(w*1.3+t*.16+f)+.05*sin(w*2.9-t*.23)+.03*n2(vec2(w*4.,t*.2+f*7.));float x=p.x*46.+f*31.+sin(p.x*7.+t*.3)*4.,ray=.45+.55*n2(vec2(x,t*.55+f*5.))*(.6+.8*n2(vec2(x*.31,t*.4))),y0=p.y-b,L=(.7+.6*s)*(1.-.22*f);float edge=smoothstep(-.012,.02,y0);
float G=edge*exp(-max(y0,0.)*9./L)*ray,R=smoothstep(.05,.24,y0)*exp(-max(y0-.16,0.)*5.2/L)*(.5+.5*ray),VI=exp(-pow((y0-.004)*46.,2.))*(.5+.8*ray)+edge*exp(-max(y0,0.)*26.)*.35*ray;float br=min(s,1.05)*(1.-.25*f);au+=vec3(.10,1.,.42)*G*g*1.15*br+vec3(1.,.02,.09)*R*r*.60*br+vec3(.62,.25,1.)*VI*v*.85*br;}au*=.72;au/=1.+.42*dot(au,vec3(.34));return c*(1.-min(1.,dot(au,vec3(.5))))+au;}
void main(){vec2 p=u;float rd=.235+.10*fb(vec2(p.x*3.6,1.))+.05*n2(vec2(p.x*14.,4.)),lk=.175;vec3 c;if(p.y<lk){vec2 q=vec2(p.x+(n2(vec2(p.x*30.,p.y*160.-t*1.2))-.5)*.02*(lk-p.y)*22.,lk+(lk-p.y)*2.2);c=sky(vec2(q.x,q.y+.12))*.55+vec3(.0,.012,.03);}else{c=sky(p);if(p.y<rd){float sn=smoothstep(.5,.75,fb(p*vec2(26.,40.))+(p.y-.24)*3.);vec3 li=vec3(.02,.03,.05)+vec3(.05,.42,.20)*g*s*.35+vec3(.35,.05,.10)*r*s*.18+vec3(.2,.1,.4)*v*s*.12;c=mix(vec3(.012,.018,.035),li*1.7+vec3(.03,.04,.07),sn);}}vec2 h=(p-vec2(.77,.20))*vec2(9.4,5.5);float ho=step(abs(h.x),.34)*step(0.,h.y)*step(h.y,.34),ro=step(abs(h.x),.46-(h.y-.34)*1.25)*step(.34,h.y)*step(h.y,.66);c=mix(c,vec3(.03,.018,.014),ho);c=mix(c,vec3(.55,.62,.72)*(.25+.5*g*s),ro);if(abs(h.x+.02)<.10&&abs(h.y-.17)<.08)c=vec3(1.,.72,.28)*1.2;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }), 0, y, -1.28, g);
  m.castShadow = false;
  return { g, U };
}
var createAuroraFilm = makeFilm([0.04, 0.09, 0.16], (d) => {
  const { put, say, fade, step, u, t, tall, mix: mix3, clamp: clamp3, seed } = d, K = tall ? 0.72 : 1;
  if (step === 0) {
    for (let i = 0; i < 12; i++) put((-0.66 + i * 0.12) * K, 0, 0.1, 0.17, i < 6 ? BLUE : RED, i < 6 ? "Blue end" : "Red end");
    for (const s of [-1, 1]) for (const R of [0.8, 1.25, 1.75]) for (let i = 0; i < 26; i++) {
      const a = Math.PI * ((i / 26 + t * 0.04) % 1), x = Math.cos(a) * (0.66 + R * 1.25 * Math.sin(a)), y = Math.sin(a) * R * 0.85;
      put(x * K, s * y, 0, 0.045, "#dfe8ee", "Iron dust");
    }
    say(0, ["Every grain becomes a little compass", "the lines run from red to blue"], 0, -1.95);
  }
  if (step === 1) {
    for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) put((-2.2 + i * 0.55) * K, -1.1 + j * 0.55, -0.2, 0.045, UP, "Field, towards you");
    const r = 1.05, a = -Math.PI / 2 + t * 1.1 % 6.283;
    for (let i = 0; i < 18; i++) {
      const b = a - i * 0.07;
      put(Math.cos(b) * r * K, Math.sin(b) * r, 0.1, i ? 0.06 * (1 - i / 20) : 0.18, "#9fe0ff", "Flying charge");
    }
    for (let i = 0; i < 6; i++) put(Math.cos(a) * (r - i * 0.12) * K, Math.sin(a) * (r - i * 0.12), 0.15, 0.045, "#ff6a5a", "The push");
    say(0, ["The push is always sideways", "so it turns, but never gets faster"], 0, -1.95);
  }
  if (step === 2) {
    for (let i = 0; i < 40; i++) {
      const y = seed(i) * 3.4 - 1.7, x = -3.1 + (seed(i + 50) + t * 0.16) % 1 * 6.2, dx = x - 0.8, o = dx < -1.6 ? 0 : 1.05 * Math.sqrt((dx + 1.6) * 1.2), yy = Math.sign(y) * Math.max(Math.abs(y), o);
      if (Math.abs(yy) < 1.9) put(x * K, yy, 0, 0.05, "#ffd98a", "Solar wind");
    }
    put(0.8 * K, 0, 0.1, 0.5, "#2f7be0", "Earth");
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * 6.283;
        put((0.8 + Math.cos(a) * 0.24) * K, s * 0.47 + Math.sin(a) * 0.05, 0.3, 0.055, "#4dff9a", "Northern lights");
      }
      for (let i = 0; i < 14; i++) put((0.8 + 0.2 + i * 0.13) * K, s * (0.5 + 0.55 * Math.sin(i / 14 * 1.5)), 0.1, 0.03, "#6fc4ff", "Field line");
    }
    say(0, "The field leads the charges to the poles", 0, -1.98);
  }
  if (step === 3) {
    [[-1, "#a855ff", "Nitrogen", "about 100 km"], [0.1, "#4dff9a", "Oxygen", "100 to 200 km"], [1.2, "#ff3b4f", "Oxygen", "above 200 km"]].forEach(([y, c, n, h], q) => {
      const f = (t * 0.45 + q * 0.33) % 1, on = f > 0.45;
      put((-2.6 + Math.min(f / 0.45, 1) * 1.7) * K, y, 0.2, 0.07, "#ffd98a", "Charge");
      put(-0.8 * K, y, 0, 0.26, on ? c : "#5b6672", n);
      if (on) for (let i = 0; i < 10; i++) {
        const a = i / 10 * 6.283, r = 0.35 + (f - 0.45) * 1.6;
        put((-0.8 + Math.cos(a) * r) * K, y + Math.sin(a) * r, 0.1, 0.05 * (1 - (f - 0.45) * 1.7), c, "Light");
      }
      say(q, h, 1.25, y);
    });
  }
}, { zoom: 1.3 });

// app/labs/aurora-physics.js
var poles = (m) => {
  const c = Math.cos(m.a) * m.l, s = Math.sin(m.a) * m.l;
  return [{ x: m.x + c, y: m.y + s, q: 1 }, { x: m.x - c, y: m.y - s, q: -1 }];
};
function field(x, y, P2) {
  let a = 0, b = 0;
  for (const p of P2) {
    const dx = x - p.x, dy = y - p.y, r2 = dx * dx + dy * dy + 0.02, k = p.q / (r2 * Math.sqrt(r2));
    a += dx * k;
    b += dy * k;
  }
  return [a, b];
}
function lines(P2, [W, H], n = 26) {
  const L = [];
  for (const p of P2) {
    if (p.q < 0) continue;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n * 6.2832;
      let x = p.x + Math.cos(t) * 0.24, y = p.y + Math.sin(t) * 0.24;
      const l = [[x, y]];
      for (let k = 0; k < 150; k++) {
        const [a, b] = field(x, y, P2), d = Math.hypot(a, b) || 1, h = 0.085, mx = x + a / d * h / 2, my = y + b / d * h / 2, [c, e] = field(mx, my, P2), g = Math.hypot(c, e) || 1;
        x += c / g * h;
        y += e / g * h;
        if (Math.abs(x) > W || Math.abs(y) > H) break;
        if (P2.some((q) => q.q < 0 && Math.hypot(x - q.x, y - q.y) < 0.2)) break;
        l.push([x, y]);
      }
      L.push(l);
    }
  }
  return L;
}
var BOX = [-4.4, 4.4, 0.75, 5.65];
var ZN = 4;
var ZW = 2.2;
var R1 = 7;
var V2 = 4.2;
var zone = (x) => {
  const i = Math.floor((x - BOX[0]) / ZW);
  return i < 0 || i >= ZN ? -1 : i;
};
function fly(Z2, y0, dt = 4e-3) {
  let x = BOX[0], y = y0, a = 0;
  const L = [[x, y]];
  for (let n = 0; n < 4e3; n++) {
    const z = zone(x), w = z < 0 ? 0 : Z2[z] * V2 / R1;
    a += w * dt / 2;
    x += Math.cos(a) * V2 * dt;
    y += Math.sin(a) * V2 * dt;
    a += w * dt / 2;
    if (n % 4 === 3) L.push([x, y]);
    if (x < BOX[0] - 0.01 || x > BOX[1] || y < BOX[2] + 0.05 || y > BOX[3] - 0.05) break;
  }
  L.push([x, y]);
  return L;
}
var HIT = 0.3;
var hits = (L, G) => G.map((g) => L.some((p) => Math.hypot(p[0] - g[0], p[1] - g[1]) < HIT));
function level(n, zones = 4) {
  for (let k = 0; k < 4e3; k++) {
    const y0 = 1.6 + Math.random() * 3.2, Z2 = Array.from({ length: ZN }, (_, i) => i < zones ? [-2, -1, 0, 1, 2][Math.floor(Math.random() * 5)] : 0), L = fly(Z2, y0), e = L.at(-1);
    if (e[0] < BOX[1] - 0.05) continue;
    const at = (f) => L[Math.floor(f * (L.length - 1))], G = (n === 1 ? [0.93] : n === 2 ? [0.52, 0.95] : [0.4, 0.68, 0.96]).map(at);
    if (Math.abs(G.at(-1)[1] - y0) < 0.9 && n < 3) continue;
    if (G.some((g) => g[1] < 1.15 || g[1] > 5.25)) continue;
    if (hits(fly([0, 0, 0, 0], y0), G).some(Boolean) && n < 3) continue;
    if (Z2.slice(0, zones).filter(Boolean).length < Math.min(2, zones)) continue;
    return { y0, sol: Z2, goals: G };
  }
  return { y0: 3, sol: [1, 1, 0, 0], goals: [at0(fly([1, 1, 0, 0], 3), 0.93)] };
}
var at0 = (L, f) => L[Math.floor(f * (L.length - 1))];

// app/labs/aurora-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>A magnetic field has a direction at every place. Iron dust follows it, and flying charges are bent by it, always sideways.</p></div>
<div><h3>How the rounds work</h3><p><b>Iron dust:</b> scatter it, pull the magnets, and find a hidden magnet with the compass.</p><p><b>Steer the electron:</b> tap the four coils until the electron flies through every crystal. Five flights, all new. Fewer flights are better.</p><p><b>Paint the sky:</b> send the solar wind to the right height, and see which gas glows in which colour.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Press a magnet</b> to turn it, or pull it. The dust follows at once.</li><li><b>Look at the length of the path:</b> the electron never gets faster.</li><li><b>Let the storm grow</b> at the end. The curtains become longer.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>What happens to a compass if you stand exactly on the magnetic pole?</li><li>Why can a magnetic field turn a charge, but not speed it up?</li><li>Mars has almost no field. What did that do to its air?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Put a bar magnet under a sheet of paper, scatter iron filings and tap gently. Wear glasses and do not blow. Keep strong magnets away from phones, bank cards and pacemakers, and never let small children have small magnets: swallowing two is dangerous.</p></div>
<div><h3>Where it fits</h3><p>Middle school: magnetic fields (NGSS MS-PS2-3, MS-PS2-5). AP Physics 2, unit 12: magnetic force on charges. In Georgia: grade 10, magnetic field and Lorentz force, and exam section 8.</p></div>
<div><h3>What is real and what is simplified</h3><p>The dust follows the calculated field of two or four poles. The electron flies at 20 000 km/s in circles: with 0.8 millitesla the circle has a radius of 14 cm, with twice the field 7 cm. You see it slowed down many million times. The flight round the Earth is a sketch, not a calculation. The heights of the colours are real, but the borders in the sky are soft.</p></div>`;
var LEARNED = ["Field lines run from the red end to the blue end.", "A magnetic field bends charges sideways, but never makes them faster.", "The Earth’s field leads the solar wind to the poles. There the air glows."];
var ASK = [
  { q: "You cut a bar magnet in the middle. What do you get?", right: "Two magnets with two ends each", wrong: ["One red and one blue piece", "Two pieces without magnetism"], why: "Every piece has a red and a blue end again. Nobody has ever found a single pole." },
  { q: "An electron flies through a magnetic field. What does the field change?", right: "Only its direction", wrong: ["Only its speed", "Its charge"], why: "The force is always at a right angle to the way. So it turns the electron, but does no work." },
  { q: "Why do northern lights glow near the poles?", right: "The field leads the charges there", wrong: ["It is colder there", "The poles are nearer to the Sun"], why: "Charges follow the field lines, and those reach down into the air near the poles." }
];
var JOBS = [{ k: "g", ask: "We want green light. How high up should the charges hit the air?", h: 1, yes: "Green! Oxygen between 100 and 200 km." }, { k: "r", ask: "Now red, right at the top. At which height?", h: 2, yes: "Red! Oxygen above 200 km, where the air is very thin." }, { k: "v", ask: "And a violet hem at the bottom?", h: 0, yes: "Violet! Nitrogen at about 100 km." }];
var KM = ["100 km", "150 km", "250 km"];
var COL = ["v", "g", "r"];
var D45 = Math.PI / 4;
var aurora_lab_default = kitLab({
  id: "aurora",
  title: "Northern lights",
  blurb: "Paint the sky with magnets.",
  topic: "Magnetic field, flying charges",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createAuroraFilm, at: [9, 18, 29], end: 40, captions: [[0, "In the field every iron grain becomes a small magnet and lines up with it."], [9, "A charge that crosses the field is pushed sideways, all the time. That makes a circle."], [18, "The Sun blows charges at us. The field of the Earth turns them away, and leads a few to the poles."], [29, "There they hit the air. Each gas answers with its own colour, each at its own height."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 140, puffs: 10, drops: 4 }), W = V3(), L0 = V3(), GI = new T2.Group(), GC = new T2.Group(), GS = new T2.Group(), GN = new T2.Group();
    group.add(B);
    B.add(GI, GC, GS, GN);
    const ghost = mesh2(box2(9.8, 5.9, 0.5), new T2.MeshBasicMaterial({ visible: false }), 0, 3.05, 0, B);
    ghost.castShadow = false;
    const desk = makeDesk(), dust = makeDust(), hold = [0, 1].map((i) => {
      const g = new T2.Group(), m = makeMagnet();
      g.add(m);
      g.userData = { mouth: 0.5, hit: [1.7, 1.2] };
      const it = H.add("m" + i, g, { kind: "aim", name: "Pull or press me", contact: false, quiet: i > 0 });
      it.off = V3();
      return { it, m };
    }), cg = new T2.Group(), cmp = makeCompass();
    cg.add(cmp.g);
    cg.userData = { mouth: 0.5, hit: [1.2, 1.1] };
    const ci = H.add("comp", cg, { kind: "aim", name: "Pull the compass", contact: false });
    ci.off = V3();
    GI.add(desk.g);
    desk.P.add(dust.im);
    const ch = makeChamber(BOX, ZN), knobs = [...Array(ZN)].map((_, i) => {
      const k = makeKnob();
      H.add("z" + i, k.g, { kind: "tap", name: "Tap to change", contact: false, quiet: i > 0 });
      return k;
    }), jewels = [0, 1, 2].map(() => makeJewel()), el = makeCharge(-1, 0.15), old = [makeDots(300, "#8fd6ff", 0.028), makeDots(300, "#8fd6ff", 0.028)], now = makeDots(420, "#aef0ff", 0.05);
    GC.add(ch.g, el.g, now.im, ...old.map((o) => o.im), ...jewels.map((j) => j.g));
    old.forEach((o, i) => {
      o.im.material.opacity = i ? 0.3 : 0.55;
    });
    const sp = makeSpace(), nt = makeNight();
    GS.add(sp.g);
    GN.add(nt.g);
    let mg = [{ x: 0, y: 0, a: 0, l: 0.85 }], shown = 1, kd = 0, dirty = 1, cp = [2.6, -1.6], secret = 0, sc = 1, Zs = [0, 0, 0, 0], lv = null, lvl = 0, tot = 0, tr = 0, PT = [], pi = 0, got = [], jobs = [], tries = 0, first = 0, on = 1, wind = 1, U_ = { g: 0, r: 0, v: 0 }, lastT = 0;
    const wx = (x) => B.position.x + x * sc, mw = (x, y, z = 0.4) => B.localToWorld(W.set(x, y, z)), PL = () => mg.slice(0, shown).flatMap(poles), show = (k) => {
      S.k = k;
      GI.visible = k === "iron";
      GC.visible = k === "steer";
      GS.visible = k === "space";
      GN.visible = k === "night";
    }, redraw = () => {
      const P2 = PL();
      dust.put(lines(P2, [4.4, 2.5], shown > 1 ? 20 : 30), (x, y) => field(x, y, P2), 4.3, 2.4, kd, (x, y) => !secret && mg.slice(0, shown).some((m) => {
        const u = (x - m.x) * Math.cos(m.a) + (y - m.y) * Math.sin(m.a), v = -(x - m.x) * Math.sin(m.a) + (y - m.y) * Math.cos(m.a);
        return Math.abs(u) < 1.12 && Math.abs(v) < 0.34;
      }));
    }, sprinkle = () => {
      kd = 0.02;
      c.sound.hiss?.(0.05, 3e3);
    }, hide = () => {
      shown = 1;
      secret = 1;
      const s = S.want = Math.random() < 0.5 ? 1 : -1;
      mg = [{ x: (Math.random() - 0.5) * 2.4, y: (Math.random() - 0.5) * 1.2, a: (s > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.4, l: 0.85 }];
      cp = [3.4 * (Math.random() < 0.5 ? 1 : -1), -1.8];
      kd = 0.02;
      dirty = 1;
    }, tell = (s) => () => {
      if (S.phase !== "find") return;
      S.ok = s === S.want ? 1 : 0;
      secret = 0;
      dirty = 1;
      mw(mg[0].x, 3 + mg[0].y * 0.7, 1);
      if (S.ok) {
        c.chord(true, 587);
        fx.spark(W.x, W.y, W.z, 60, 3, "#ffd34d");
      } else c.sound.pop(190, 0.2, 0.7);
      c.go("open");
    };
    const fresh = () => {
      lv = level([1, 1, 2, 2, 3][lvl], [2, 3, 4, 4, 4][lvl]);
      Zs = [0, 0, 0, 0];
      got = lv.goals.map(() => false);
      jewels.forEach((j, i) => {
        const g = lv.goals[i];
        j.g.visible = !!g;
        if (g) j.g.position.set(g[0], g[1], 0.05);
      });
      old.forEach((o) => o.clear());
      now.clear();
      S.prev = [];
      tries = 0;
      PT = [[BOX[0], lv.y0]];
      pi = 0;
      Zs.forEach((k, i) => {
        ch.set(i, k);
        knobs[i].set(k);
      });
      H.layout(row());
    }, turnZ = (i) => {
      if (S.phase !== "aim") return;
      Zs[i] = Zs[i] === 0 ? 1 : Zs[i] === 1 ? 2 : Zs[i] === 2 ? -1 : Zs[i] === -1 ? -2 : 0;
      setZ();
      c.sound.pop(480 + Zs[i] * 90, 0.08, 1.2);
    }, setZ = () => {
      Zs.forEach((k, i) => {
        ch.set(i, k);
        knobs[i].set(k);
      });
      c.refresh();
    }, go = () => {
      if (S.phase !== "aim") return;
      tries++;
      PT = fly(Zs, lv.y0);
      pi = 0;
      got = lv.goals.map(() => false);
      now.clear();
      c.go("fly");
    }, row = () => {
      const o = {};
      knobs.forEach((_, i) => {
        o["z" + i] = [wx(BOX[0] + (i + 0.5) * ZW), 0.9, 0.36 * sc];
      });
      for (const i of [0, 1]) {
        const m = mg[i] || { x: 0, y: 0 }, q = desk.spot(m.x, m.y, 0.15);
        o["m" + i] = [wx(q.x), q.z * sc, q.y * sc];
      }
      o.comp = [wx(cp[0]), 0.3, 3 * sc];
      return o;
    };
    const pick = (h) => () => {
      if (S.phase !== "job") return;
      const j = jobs[lvl];
      S.h = h;
      tries++;
      if (h === j.h) {
        if (tries === 1) first++;
        U_[j.k] = 1;
        c.chord(true, 523 + lvl * 60);
        c.go("yes");
      } else {
        S.flash = 1;
        c.sound.pop(210, 0.16, 0.7);
        c.go("no");
      }
    };
    return {
      first: "iron",
      views: (q) => q === "sky" ? "sky" : q === "steer" ? "steer" : "iron",
      modes: { iron() {
        show("iron");
        mg = [{ x: 0, y: 0, a: 0, l: 0.85 }];
        shown = 1;
        secret = 0;
        kd = 0;
        dirty = 1;
        c.go("b1");
      }, steer() {
        show("steer");
        lvl = 0;
        tot = 0;
        fresh();
        c.go("aim");
      }, sky() {
        show("space");
        on = 1;
        wind = 0;
        U_ = { g: 0, r: 0, v: 0 };
        lvl = 0;
        first = 0;
        tries = 0;
        jobs = JOBS;
        nt.U.s.value = 0.45;
        for (const k in U_) nt.U[k].value = 0;
        c.go("b3");
      } },
      phases: {
        b1: { step: 1, items: ["m0"], hint: "We scatter iron dust over a magnet. Which picture will it make?", buttons: [["A heap in the middle", c.bet("a1", 0, "dust")], ["Arcs from end to end", c.bet("a1", 1, "dust")], ["Straight stripes", c.bet("a1", 0, "dust")]] },
        dust: { step: 1, quiet: true, items: ["m0"], enter: sprinkle, hint: "Every grain turns into a small compass. Together they draw the field lines." },
        b2: { step: 2, enter: () => {
          shown = 2;
          mg = [{ x: -2.1, y: 0, a: 0, l: 0.85 }, { x: 2.1, y: 0, a: 0, l: 0.85 }];
          dirty = 1;
        }, items: ["m0", "m1"], hint: "Red faces blue: the lines join. Now we turn the right one, so that red faces red. The lines will …", buttons: [["Join even more", c.bet("a2", 0, "red")], ["Bend away from each other", c.bet("a2", 1, "red")], ["Disappear", c.bet("a2", 0, "red")]] },
        red: { step: 2, quiet: true, items: ["m0", "m1"], enter: () => {
          S.spin = 1;
        }, hint: "They bend away, and exactly in the middle there is no field at all." },
        play: { step: 3, items: ["m0", "m1"], hint: "Your turn: pull the magnets, press them to turn them.", buttons: [["Go on", "find", true]], stuck: "Pull a magnet, or press Go on." },
        find: { step: 4, items: ["comp"], enter: () => {
          if (!S.round) S.round = 1;
          hide();
        }, next: () => ({ key: "comp", to: { x: wx(mg[0].x + 1.8 * (S.want || 1)), z: 0, top: 3 * sc, r: 0.5, bottom: () => 0, label: "here" }, go: () => {
          S.cgo = [mg[0].x + Math.cos(mg[0].a) * 1.75, mg[0].y + Math.sin(mg[0].a) * 1.75];
        } }), hint: "A magnet hides under the sheet. The red needle always points away from its red end. Where is red?", buttons: [["Red is left", tell(-1)], ["Red is right", tell(1)]], stuck: "Pull the compass close to both ends." },
        open: { step: 4, quiet: true, items: ["m0", "comp"], hint: () => S.ok ? "Found!" : "Not quite: look where the red needle points away from." },
        aim: { items: () => knobs.map((_, i) => "z" + i), next: () => {
          const i = lv.sol.findIndex((s, i2) => s !== Zs[i2]);
          return i < 0 ? null : { key: "z" + i, to: { x: wx(BOX[0] + (i + 0.5) * ZW), z: 0, top: 1.4, r: 0.5, bottom: () => 0, label: ["▼▼", "▼", "–", "▲", "▲▲"][lv.sol[i] + 2] }, go: () => {
            Zs[i] = lv.sol[i];
            setZ();
          } };
        }, hint: () => lvl === 0 && !tries ? "An electron flies straight ahead. Tap the coils: each window bends its path up or down." : `Flight ${lvl + 1} of 5. ${lv.goals.length === 1 ? "Hit the crystal!" : `Hit all ${lv.goals.length} crystals in one flight!`}`, buttons: [["Fly!", go, true]], stuck: "Tap a coil, then press Fly." },
        fly: { quiet: true, items: () => knobs.map((_, i) => "z" + i), hint: "Always the same speed …" },
        off: { quiet: true, items: () => knobs.map((_, i) => "z" + i), hint: () => got.some(Boolean) ? "Nearly! One is still missing." : "Missed. Look at the old path and change a coil." },
        hit: { quiet: true, items: () => knobs.map((_, i) => "z" + i), hint: () => tries === 1 ? "At the first try!" : "All of them!" },
        b3: { hint: "The Sun blows charged particles at the Earth. Where will the sky glow?", buttons: [["Above the equator", c.bet("a3", 0, "wind")], ["Near the poles", c.bet("a3", 1, "wind")], ["Everywhere", c.bet("a3", 0, "wind")]] },
        wind: { quiet: true, hint: "The field turns the wind away. A few particles slip in from behind and slide along the lines to the poles." },
        b4: { hint: "And if the Earth had no magnetic field?", buttons: [["The wind would hit the air", c.bet("a4", 1, "bare")], ["Nothing would change", c.bet("a4", 0, "bare")], ["The wind would turn round", c.bet("a4", 0, "bare")]] },
        bare: { quiet: true, enter: () => {
          on = 0;
        }, hint: "It would blow the air away, bit by bit. That is what happened on Mars." },
        job: { enter: () => {
          show("night");
          tries = S.again ? tries : 0;
          S.again = 0;
        }, hint: () => jobs[lvl].ask, buttons: KM.map((s, h) => [s, pick(h)]) },
        yes: { quiet: true, hint: () => jobs[lvl].yes },
        no: { quiet: true, hint: () => ["That gives violet: nitrogen, low down.", "That gives green: oxygen in the middle.", "That gives red: very thin air, high up."][S.h] },
        storm: { hint: () => ["Your sky! Now let a solar storm come.", "More!", "Even more!"][S.n || 0], buttons: [["Solar storm!", () => {
          S.n = (S.n || 0) + 1;
          nt.U.s.value += 1e-3;
          S.st = 0.45 + S.n * 0.28;
          c.sound.note?.(196 * 2 ** (S.n / 4), 0.12, 3);
          c.go(S.n >= 3 ? "full" : "storm");
        }, true]], stuck: "Press Solar storm." },
        full: { quiet: true, hint: "Such storms can be seen far away from the poles." },
        done: { items: () => S.k === "iron" ? ["m0"] : S.k === "steer" ? knobs.map((_, i) => "z" + i) : [] }
      },
      onAim(i, p) {
        const x = clamp2((p.x - B.position.x) / sc, -3.9, 3.9), y = clamp2(desk.back(p.y / sc), -2.1, 2.1);
        if (i.key === "comp" && S.phase === "find") {
          cp = [x, y];
          S.cgo = null;
        } else if (i.key[0] === "m" && S.phase === "play") {
          const k = +i.key[1], o = mg[1 - k];
          if (o && Math.hypot(o.x - x, (o.y - y) * 1.6) < 1.5) return;
          mg[k].x = x;
          mg[k].y = y;
          dirty = 1;
        }
      },
      onShoot() {
      },
      onTap(i) {
        if (i.key[0] === "z") turnZ(+i.key[1]);
        else if (i.key[0] === "m" && S.phase === "play") {
          mg[+i.key[1]].to = (mg[+i.key[1]].to ?? mg[+i.key[1]].a) + D45;
          c.sound.pop(430, 0.07, 1.1);
        } else if (i.key === "comp") S.cgo = [cp[0] > 0 ? -2.4 : 2.4, 0];
      },
      layout(q) {
        sc = q ? 0.62 : 1;
        B.scale.setScalar(sc);
        B.position.set(q ? 0 : -1.25, 0, 0);
        for (const k in H.items) {
          const it = H.items[k];
          it.model.scale.setScalar(sc);
          it.hit.scale.setScalar(sc * (q ? 1.15 : 1));
        }
        return { items: row(), elephant: q ? S.mode === "steer" ? [0.28, 2.4, 8.2, -0.45] : [0.32, 2.3, 6.2, -0.45] : [1, 6.6, 0.1, -0.62], frame: { tall: q ? 5.7 : 6.5, wide: q ? 6.5 : 14.8, lift: q ? 2.25 : 2.95, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        let lk = L0.set(B.position.x, 3 * sc, 0.5), dim = 0.04;
        if (S.k === "iron") {
          if (S.spin) {
            const m = mg[1];
            m.a += clamp2(Math.PI - m.a, 0, f * 2.4);
            dirty = 1;
            if (m.a >= Math.PI) S.spin = 0;
          }
          for (const m of mg) if (m.to !== void 0) {
            const d = m.to - m.a;
            m.a += Math.sign(d) * Math.min(Math.abs(d), f * 5);
            dirty = 1;
            if (Math.abs(d) < 1e-3) m.to = void 0;
          }
          if (kd > 0 && kd < 1) {
            kd = Math.min(1, kd + f * 0.7);
            dirty = 1;
            if (kd > 0.55) c.sound.hiss?.(0, 3e3);
          }
          if (dirty && t - lastT > 0.03) {
            lastT = t;
            dirty = 0;
            redraw();
          }
          hold.forEach(({ it, m }, i) => {
            const o = mg[i] || { x: 0, y: 0, a: 0 }, q = desk.spot(o.x, o.y, 0.14);
            it.home.set(wx(q.x), q.y * sc, q.z * sc);
            it.pos?.copy(it.home);
            m.rotation.set(-desk.tilt, 0, 0);
            m.rotateZ(o.a);
            m.visible = !(secret && p === "find");
          });
          if (S.cgo) {
            const d = Math.hypot(S.cgo[0] - cp[0], S.cgo[1] - cp[1]), k = Math.min(1, f * 4 / Math.max(d, 1e-4));
            cp = [mix2(cp[0], S.cgo[0], k), mix2(cp[1], S.cgo[1], k)];
            if (d < 0.02) S.cgo = null;
          }
          {
            const q = desk.spot(cp[0], cp[1], 0.2);
            ci.home.set(wx(q.x), q.y * sc, q.z * sc);
            ci.pos?.copy(ci.home);
            cmp.g.rotation.x = -desk.tilt;
            const [a, b] = field(cp[0], cp[1], PL());
            cmp.to(Math.atan2(b, a), f);
            if (p === "find") lk = ci.home;
          }
          if (p === "dust" && S.t > 5.2) c.go("b2");
          if (p === "red" && S.t > 5) c.go("play");
          if (p === "open" && S.t > 3) {
            if (S.ok) {
              S.round = 0;
              c.addRun({ k: "iron", n: 1 });
              c.win({ iron: 1 });
            } else c.go("find");
          }
        }
        if (S.k === "steer" && lv) {
          dim = 0.22;
          if (p === "fly") {
            pi = Math.min(PT.length - 1, pi + f * 62);
            while (tr < pi) {
              const q2 = PT[Math.floor(tr)];
              if (q2 && now.im.count < 420) now.add(q2[0], q2[1], 0.03, 1);
              tr += 1.4;
            }
            lv.goals.forEach((g, i) => {
              if (got[i]) return;
              for (let k = Math.max(0, Math.floor(pi) - 2); k <= pi; k++) if (Math.hypot(PT[k][0] - g[0], PT[k][1] - g[1]) < 0.3) {
                got[i] = true;
                mw(g[0], g[1]);
                fx.spark(W.x, W.y, W.z, 40, 3, "#9dffd0");
                c.sound.pop(700 + i * 180, 0.14, 1.3);
                break;
              }
            });
            if (pi >= PT.length - 1) {
              old[1].clear();
              (S.prev || []).forEach((q2, i) => {
                if (i % 3 === 0) old[1].add(q2[0], q2[1], -0.02);
              });
              old[0].clear();
              PT.forEach((q2, i) => {
                if (i % 2 === 0) old[0].add(q2[0], q2[1], -0.02);
              });
              S.prev = PT;
              if (got.every(Boolean)) {
                tot += tries;
                c.chord(true, 523 + lvl * 50);
                c.go("hit");
              } else {
                c.sound.pop(180, 0.16, 0.7);
                c.go("off");
              }
            }
          } else tr = 0;
          const q = PT[Math.floor(p === "aim" ? 0 : pi)] || PT[0];
          el.g.position.set(q[0], q[1], 0.12);
          el.tick(t, 0.9);
          if (p === "aim") el.g.position.x += Math.sin(t * 5) * 0.04;
          jewels.forEach((j, i) => {
            if (lv.goals[i]) j.lit(got[i] && p !== "aim" ? 1 : 0, t + i);
          });
          if (p === "off" && S.t > 1.8) {
            now.clear();
            pi = 0;
            c.go("aim");
          }
          if (p === "hit" && S.t > 2) {
            if (lvl < 4) {
              lvl++;
              fresh();
              c.go("aim");
            } else {
              c.addRun({ k: "steer", n: tot });
              c.win({ steer: 1, n: tot });
            }
          }
          if (p === "fly") lk = mw(q[0], q[1]);
        }
        if (S.k === "space") {
          dim = 0.55;
          const w = p === "b3" ? 0.12 : 1;
          wind += (w - wind) * damp(1.6, f);
          S.f = (S.f ?? 1) + ((on ? 1 : 0) - (S.f ?? 1)) * damp(5, f);
          const n = sp.tick(f, t, S.f, wind);
          if (n && on < 0.5 && Math.random() < 0.5) {
            mw(sp.EX - sp.R * 0.8, sp.y + (Math.random() - 0.5) * 1, 0.6);
            fx.spark(W.x, W.y, W.z, 3, 1.4, "#ffb27a");
          }
          if (p === "wind" && S.t > 8) c.go("b4");
          if (p === "bare" && S.t > 6) {
            S.n = 0;
            S.st = 0.45;
            c.go("job");
          }
        }
        if (S.k === "night") {
          dim = 0.82;
          const U = nt.U;
          U.t.value = t;
          for (const k of ["g", "r", "v"]) {
            const h = COL.indexOf(k), fl = p === "no" && S.h === h ? 0.8 * Math.max(0, 1 - Math.abs(S.t - 1.1) / 1.2) : 0;
            U[k].value += (Math.max(U_[k], fl) - U[k].value) * damp(p === "no" ? 5 : 1.6, f);
          }
          U.s.value += ((S.st ?? 0.45) - U.s.value) * damp(1.4, f);
          if (p === "no" && S.t > 2.8) {
            S.again = 1;
            c.go("job");
          }
          if (p === "yes" && S.t > 3.6) {
            if (lvl < 2) {
              lvl++;
              c.go("job");
            } else c.go("storm");
          }
          if (p === "full" && S.t > 5) {
            c.addRun({ k: "sky", n: first });
            c.win({ sky: 1, n: first });
          }
          lk = L0.set(B.position.x, 4.4 * sc, -1);
        }
        stage.dim += (dim - stage.dim) * damp(3, f);
        return { look: p === "done" ? null : lk, wow: p === "full" || p === "yes" ? 0.6 : p === "hit" ? 0.6 : 0 };
      },
      over: (r) => r.iron ? "No magnet can hide from you!" : r.steer ? `Five flights with ${r.n} tries!` : "What a sky!",
      after: (r) => r.iron ? [["Steer the electron", "steer"], ["Paint the sky", "sky"]] : r.steer ? [["Five new flights", "steer"], ["Paint the sky", "sky"]] : [["Steer the electron", "steer"], ["Paint it again", "sky"]],
      next: [["Steer the electron", "Four coils, one path", "steer", "steer"], ["Paint the sky", "Green, red, violet", "sky", "sky"], ["Why at the poles?", "The way of the solar wind", "film"]],
      card: (r) => r.iron ? { big: "2", n: 2, unit: "", label: "ends, always both", say: S.a1 && S.a2 ? "You knew both pictures." : "From red to blue, and never one without the other.", bars: [{ name: "1 cm from the end", v: 100, text: "100 %", fill: "#e8392f", main: true }, { name: "2 cm from the end", v: 25, text: "25 %", fill: "#f07a6a" }, { name: "3 cm from the end", v: 11, text: "11 %", fill: "#f7b0a4" }], ask: ASK[0] } : r.steer ? { n: r.n, unit: "", label: "tries for five flights", say: ((b) => b && r.n <= b ? "The best round in this class!" : `The best round in this class: ${b} tries.`)(c.best("steer", true)), bars: [{ name: "0.8 mT", v: 14, text: "14 cm", fill: UP }, { name: "1.6 mT", v: 7, text: "7 cm", fill: DOWN, main: true }], ask: ASK[1] } : { n: r.n, unit: "", label: "of 3 colours at the first try", say: S.a3 && S.a4 ? "You understand the solar wind." : "Green is the most common colour.", bars: [{ name: "Red, oxygen", v: 250, text: "200–400 km", fill: "#ff4a5c" }, { name: "Green, oxygen", v: 150, text: "100–200 km", fill: "#3fd98a", main: true }, { name: "Violet, nitrogen", v: 95, text: "100 km", fill: "#a066ff" }], ask: ASK[2] },
      stats: () => S.k === "iron" ? [[`${shown}`, "magnets here"], [`${shown * 2}`, "ends"], [secret ? "?" : "✓", "where is red"]] : S.k === "steer" ? [[`${lvl + 1} / 5`, "flight"], [`${got.filter(Boolean).length} / ${lv.goals.length}`, "crystals"], [`${tot + (S.phase === "hit" || S.phase === "done" ? 0 : tries)}`, "tries"]] : S.k === "space" ? [["400 km/s", "solar wind"], ["4 days", "from the Sun"], [on ? "on" : "off", "Earth’s field"]] : [[`${["v", "g", "r"].filter((k) => U_[k]).length} / 3`, "colours"], ["558 nm", "green"], ["630 nm", "red"]],
      chartEmpty: "Every flight lands here.",
      row: (r) => r.k === "steer" ? ["Five flights", `${r.n}`, 500 / Math.max(5, r.n), "#4fd3ff"] : r.k === "sky" ? ["Paint the sky", `${r.n} / 3`, Math.max(8, r.n * 33), "#3fd98a"] : ["Iron dust", "✓", 100, "#e8392f"],
      leave() {
        c.sound.hiss?.(0, 3e3);
      },
      debug: { solve: () => {
        Zs = [...lv.sol];
        setZ();
        go();
      }, red: () => tell(S.want)(), wrong: () => tell(-S.want)(), look: () => {
        S.cgo = [mg[0].x + Math.cos(mg[0].a) * 1.8, mg[0].y + Math.sin(mg[0].a) * 1.8];
      }, pick: (h) => pick(h ?? jobs[lvl].h)(), put: (k, x, y, a) => {
        Object.assign(mg[k], { x, y, a });
        dirty = 1;
      } }
    };
  }
});
export {
  aurora_lab_default as default
};
