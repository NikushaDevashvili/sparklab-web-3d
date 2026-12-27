// app/labs/inside-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle, pickOne } from "../core/scene.js";
import { playSet, bench } from "../core/play.js";
import { mesh as mesh2, makeBeaker } from "../core/kit.js";
import { label } from "../core/rice.js";
import { halo as halo2, fibres as fibres2, flesh as flesh2, metal as metal2 } from "../core/hero.js";
import { crowd as crowd2 } from "../core/jelly.js";
import { sweep } from "../core/torso.js";

// app/core/inside.js
import * as T from "three";
import { V, clamp, mix, ease, damp } from "../core/util.js";
import { mesh, column, liquid, print } from "../core/kit.js";
import { flesh, metal, halo, fibres, heroU, heroEND as END, heroPRE as PRE } from "../core/hero.js";
import { crowd } from "../core/jelly.js";
import { lump } from "../core/torso.js";
import { foamSkin, puffs, flecks } from "../core/fx.js";
import { Foam } from "../core/foam.js";
import { CYL } from "../core/wild.js";
import { sign } from "../core/salt.js";
import { makeStory } from "../core/story.js";
var LOOK = { O: ["#e5262f", 0.6], H: ["#eef2f8", 0.38], I: ["#8a3be0", 1] };
var BOND = "#ffd9a0";
var bg = new T.SphereGeometry(1, 40, 30);
function makeBall(k, parent, say = k) {
  const [hex, r] = LOOK[k], g = new T.Group(), m = mesh(bg, flesh(hex, { gloss: 1.15, sss: 0.8, rim: "#ffffff" }), 0, 0, 0, g), s = sign(say), h = halo(hex, r * 4.4, 0, 4);
  m.scale.setScalar(r);
  s.scale.set(r * 2.05, r * 1.28, 1);
  s.position.z = r * 1.02;
  g.add(s, h);
  parent?.add(g);
  return { g, r, k, x: 0, y: 0, vx: 0, vy: 0, s: 1, glow(v) {
    h.power(v);
  }, put(z = 0) {
    g.position.set(this.x, this.y, z);
    g.scale.setScalar(this.s);
  } };
}
function makePerox(parent, s = 1) {
  const g = new T.Group(), B = ["O", "O", "H", "H"].map((k) => makeBall(k, g)), f = fibres(3, 4), A = [[-0.52, 0], [0.52, 0], [-0.92, 0.66], [0.92, 0.66]], W = [[0, 0], [0.4, 2.4], [-0.5, 0.52], [0.5, 0.52]];
  g.add(f.im);
  parent?.add(g);
  const M = { g, B, apart(k) {
    const u = ease(k);
    B.forEach((b, i) => {
      b.x = mix(A[i][0], W[i][0], u);
      b.y = mix(A[i][1], W[i][1], u);
      b.put(i > 1 ? 0.12 : 0);
    });
    const on = clamp(1 - k * 3, 0, 1), L = [[0, 1, on], [0, 2, 1], [k > 0.4 ? 0 : 1, 3, k > 0.4 ? clamp((k - 0.4) * 3, 0, 1) : on]];
    L.forEach(([a, b, o], i) => o > 0.02 ? f.set(i, B[a].x, B[a].y, B[b].x, B[b].y, { r: 0.14, k: 1, on: o, z: 0, hex: BOND }) : f.off(i));
    f.done();
  } };
  M.apart(0);
  g.scale.setScalar(s);
  return M;
}
var soapM = () => new T.ShaderMaterial({ ...PRE, side: T.FrontSide, uniforms: { ...heroU(), on: { value: 1 } }, vertexShader: "varying vec3 n,wp,o;uniform float t;void main(){o=position;vec4 p=vec4(position*(1.+.014*sin(t*1.9+position.y*3.)+.012*sin(t*2.6+position.x*4.)),1.);vec3 N=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;N=mat3(instanceMatrix)*N;\n#endif\nvec4 w=modelMatrix*p;wp=w.xyz;n=normalize(mat3(modelMatrix)*N);gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `varying vec3 n,wp,o;uniform float t,on;uniform vec3 L;void main(){vec3 N=normalize(n),E=normalize(cameraPosition-wp);float c=clamp(dot(N,E),0.,1.),f=pow(1.-c,2.2);vec3 r=.55+.45*cos(6.283*(vec3(0.,.33,.67)+c*1.5+o.y*.35+sin(o.x*2.+t*.5)*.18));vec3 R=reflect(-E,N);float g=smoothstep(.93,.985,dot(R,normalize(vec3(-.55,.62,.55)))),g2=smoothstep(.975,.992,dot(R,normalize(vec3(.6,-.45,.65))));float a=clamp(f*.95+.05+g*.95+g2*.5,0.,1.)*on;gl_FragColor=vec4((mix(r,vec3(1.),.25)*(f*1.05+.05)+vec3(1.)*(g+g2*.5))*on,a*.62);}` });
function makeSoap(parent) {
  const m = mesh(new T.SphereGeometry(1, 56, 40), soapM(), 0, 0, 0, parent);
  m.castShadow = m.receiveShadow = false;
  m.renderOrder = 12;
  m.userData.fit = false;
  return m;
}
var soapCrowd = (n, parent) => {
  const c = crowd(n, new T.SphereGeometry(1, 28, 20), soapM(), parent);
  c.im.renderOrder = 12;
  return c;
};
function makeHill({ x0 = -4.8, xa = -3.1, xt = -1.05, xb = 1.35, x1 = 2.9, left = 2.75, U = 0.026, drop = 98, deep = 1.7 } = {}) {
  const g = new T.Group(), N = 120, half = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));
  let E = 75;
  const right = left - drop * U, f = (x) => x < xt ? left + E * U * half((x - xa) / (xt - xa)) : right + (left + E * U - right) * (1 - half((x - xt) / (xb - xt)));
  const strip = (mat, n) => {
    const b = new T.BufferGeometry(), p = new Float32Array(n * 2 * 3), id = [];
    for (let i = 0; i < n - 1; i++) {
      const a = i * 2;
      id.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    b.setAttribute("position", new T.BufferAttribute(p, 3));
    b.setAttribute("uv", new T.BufferAttribute(new Float32Array(n * 4).map((_, i) => i % 4 === 3 ? 1 : i % 4 === 1 ? 0 : (i >> 2) / n), 2));
    b.setIndex(id);
    const m = mesh(b, mat, 0, 0, 0, g);
    m.frustumCulled = false;
    m.receiveShadow = true;
    return { b, p };
  };
  const top = strip(flesh("#46c98a", { deep: "#1c8f63", gloss: 0.7, bump: 0.4, side: T.DoubleSide }), N), front = strip(flesh("#f7ead0", { deep: "#cfa56a", gloss: 0.45, side: T.DoubleSide, grain: ["#e2c491", [0.35, 4.2, 0.35]] }), N), edge = strip(flesh("#2fae76", { gloss: 0.6, side: T.DoubleSide }), N);
  let now = -1;
  const make = () => {
    for (let i = 0; i < N; i++) {
      const x = mix(x0, x1, i / (N - 1)), y = f(x), q = i * 6;
      top.p.set([x, y, deep / 2, x, y, -deep / 2], q);
      front.p.set([x, 0.02, deep / 2, x, y - 0.13, deep / 2], q);
      edge.p.set([x, y - 0.14, deep / 2 + 0.02, x, y, deep / 2 + 0.02], q);
    }
    for (const s of [top, front, edge]) {
      s.b.attributes.position.needsUpdate = true;
      s.b.computeVertexNormals();
      s.b.computeBoundingBox();
      s.b.computeBoundingSphere();
    }
  };
  const H = { g, f, x0, xa, xt, xb, x1, left, right, U, deep, get E() {
    return E;
  }, get top() {
    return left + E * U;
  }, set(v) {
    E = v;
    if (Math.abs(E - now) > 0.02) {
      now = E;
      make();
    }
  }, slope(x) {
    return (f(x + 0.02) - f(x - 0.02)) / 0.04;
  } };
  H.set(75);
  return H;
}
function makeHelper(k) {
  const g = new T.Group(), r = 0.52;
  if (k === "ki") mesh(bg, flesh("#8a3be0", { gloss: 1.2, sss: 0.9, rim: "#ffffff" }), 0, r, 0, g).scale.setScalar(r);
  else if (k === "pt") mesh(lump(r, r, r, (x, y, z) => {
    const n = 4, q = (Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n) ** (-1 / n);
    return [x * q * 0.9, y * q * 0.9, z * q * 0.9];
  }), metal("#dfe5ee", { rough: 0.28 }), 0, r * 0.92, 0, g).rotation.y = 0.5;
  else mesh(lump(r * 1.1, r, r, (x, y, z) => {
    const q = 1 + 0.13 * Math.sin(x * 6 + 1) * Math.cos(y * 5) + 0.1 * Math.sin(z * 7 + y * 4) - (y > 0.2 && Math.abs(x) < 0.35 ? 0.24 * (1 - Math.abs(x) / 0.35) : 0);
    return [x * q, y * q, z * q];
  }), flesh("#ffb23e", { deep: "#d5701a", gloss: 0.8, sss: 1.1, bump: 0.5 }), 0, r, 0, g);
  const s = sign({ ki: "I −", pt: "Pt", yeast: "" }[k] || " ");
  s.position.set(0, r, r * 1.02);
  s.scale.set(0.9, 0.56, 1);
  if (k !== "yeast") g.add(s);
  g.userData = { mouth: r * 2, hit: [r + 0.22, r * 2 + 0.25], r };
  return g;
}
function makePlanet(name, r) {
  const map = print(256, 128, (g, w, h) => {
    const rnd = (i, k) => {
      const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5;
      return v - Math.floor(v);
    }, blot = (n, c, s, seed) => {
      g.fillStyle = c;
      for (let i = 0; i < n; i++) {
        g.beginPath();
        g.ellipse(rnd(i, seed) * w, rnd(i, seed + 1) * h, (0.3 + rnd(i, seed + 2)) * s, (0.3 + rnd(i, seed + 3)) * s * 0.7, 0, 0, 7);
        g.fill();
      }
    };
    if (name === "Moon") {
      g.fillStyle = "#c9ccd2";
      g.fillRect(0, 0, w, h);
      blot(26, "#a5a9b2", 13, 1);
      blot(20, "#e3e5ea", 7, 9);
    } else if (name === "Mars") {
      g.fillStyle = "#d5683a";
      g.fillRect(0, 0, w, h);
      blot(20, "#b04a26", 20, 2);
      blot(12, "#eb9a68", 14, 7);
      g.fillStyle = "#fff3ea";
      g.fillRect(0, 0, w, 7);
    } else if (name === "Earth") {
      g.fillStyle = "#2f7fe0";
      g.fillRect(0, 0, w, h);
      blot(16, "#3fae5a", 24, 3);
      blot(16, "#ffffffcc", 15, 8);
      g.fillStyle = "#fff";
      g.fillRect(0, 0, w, 8);
      g.fillRect(0, h - 8, w, 8);
    } else {
      const c = ["#e9cfa6", "#c98f5a", "#f3e2c4", "#b9754a", "#ecd3ad", "#d3a06b", "#f0ddbd", "#b98156"];
      c.forEach((q, i) => {
        g.fillStyle = q;
        g.fillRect(0, i * 16, w, 17);
      });
      g.fillStyle = "#b5482c";
      g.beginPath();
      g.ellipse(70, 84, 17, 9, 0, 0, 7);
      g.fill();
    }
  });
  const m = mesh(new T.SphereGeometry(r, 36, 26), new T.MeshStandardMaterial({ map, roughness: 0.75 }), 0, 0, 0);
  m.castShadow = false;
  return m;
}
function makeFountain(stage, parent) {
  const group = new T.Group();
  parent.add(group);
  const glass = CYL.model();
  group.add(glass);
  const juice = liquid("#cfe8ff", 0.3), liq = column(juice, () => CYL, glass), skin = foamSkin(), foam = Foam(T), fm = new T.Mesh(foam.geo, skin), inner = column(skin, () => CYL, glass);
  fm.frustumCulled = false;
  fm.castShadow = fm.receiveShadow = true;
  fm.userData.fit = false;
  group.add(fm);
  foam.fly = 14;
  foam.stiff = 0.13;
  foam.drag = 0.06;
  foam.vessel(CYL);
  Object.assign(foam.tray, { x: 3.7, z: 3.7, floor: 0, rim: 0 });
  skin.stripes(["#e01327", "#ffb300", "#0f4fe0"]);
  const litres = 7.2, tau = 1.25;
  let t = -1, out = 0, peak = 0, reel = [], clock = 0, still = 0, at = 1, mode = "idle";
  const levels = (u) => {
    const x = u / tau, o = 1 - (1 + x) * Math.exp(-x);
    if (u <= 0) {
      liq.set(CYL.y0, 3.3);
      inner.set(0, 0);
    } else {
      const y = mix(3.3, CYL.y0, clamp(u * 3, 0, 1));
      liq.set(CYL.y0, y);
      inner.set(CYL.y0, mix(3.3, 4.3, clamp(u * 3, 0, 1)), 0, -u * 0.5);
    }
    return o;
  };
  const E = {
    group,
    foam,
    g: 1,
    jet: 5.9,
    get on() {
      return mode === "run";
    },
    get done() {
      return mode === "done";
    },
    get peak() {
      return peak;
    },
    get top() {
      return Math.max(4.3, foam.top());
    },
    get secs() {
      return reel.length / 20;
    },
    clear() {
      t = -1;
      out = peak = clock = still = 0;
      reel = [];
      at = 1;
      mode = "idle";
      foam.clear();
      foam.skin();
      levels(0);
      juice.color.set("#cfe8ff");
    },
    start() {
      E.clear();
      t = 0;
      mode = "run";
    },
    freeze() {
      if (mode === "run") mode = "done";
    },
    seek(k) {
      if (!reel.length) return;
      const i = Math.round(clamp(k, 0, 1) * (reel.length - 1)), u = i / 20;
      if (i === at) return;
      at = i;
      foam.light = stage.quality > 1;
      foam.load(reel[i]);
      foam.skin();
      skin.fizz.value = i * 0.1;
      levels(u);
      if (i < 2) juice.color.set("#cfe8ff");
    },
    tick(f, time) {
      foam.light = stage.quality > 1;
      juice.uniforms.time.value = time;
      juice.uniforms.boil.value = mode === "run" ? 1 : 0.15;
      if (mode !== "run") return 0;
      foam.g = 13 * E.g;
      t += f;
      const was = out;
      out = litres * levels(t);
      const rate = (out - was) / (f || 1), v = E.jet * clamp(0.45 + rate / 2, 0.5, 1), go = clamp(rate / 1.6, 0, 1);
      foam.step(f, Math.max(0, out - was), v);
      foam.skin();
      skin.fizz.value += f * (1 + 5 * go);
      peak = Math.max(peak, foam.top());
      clock += f;
      while (clock >= 0.05) {
        clock -= 0.05;
        if (reel.length < 240) reel.push(foam.save());
      }
      still = foam.moving < Math.max(6, foam.count * 0.04) ? still + f : 0;
      if (t > tau * 3.4 && (still > 0.3 || t > 9.5)) mode = "done";
      return clamp(0.35 + go, 0, 1);
    }
  };
  E.clear();
  return E;
}
var createInsideFilm = makeStory([
  (k) => {
    k.title("A hill in the way");
    const g = k.add(new T.Group()), H = makeHill({ x0: -4.2, xa: -2.9, xt: -0.6, xb: 1.6, x1: 3.6, left: 2.62, U: 0.024, drop: 98, deep: 1.2 }), M = makePerox(g, 0.42);
    g.add(H.g);
    H.g.position.y = -2.75;
    k.tag(g, "Peroxide", "lies up here and cannot get over", [-3.3, 0.5], [-3.1, 2.5], 0.6, "#e5262f", { tallTo: [-1.7, 4.7] });
    k.tag(g, "Water and oxygen", "down here is a much calmer place", [2.7, -2.2], [3, 1.9], 3, "#2f86de", { tallTo: [1.2, 3] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.62 : 0.92);
      const c = u % 3 / 3, x = -3.3 + Math.sin(c * Math.PI) * 1.35;
      M.g.position.set(x, H.f(x) - 2.75 + 0.34, 0.1);
      M.g.rotation.z = Math.atan(H.slope(x)) * 0.8;
      void t;
    };
  },
  (k) => {
    k.title("The helper sinks the hill");
    const g = k.add(new T.Group()), H = makeHill({ x0: -4.2, xa: -2.9, xt: -0.6, xb: 1.6, x1: 3.6, left: 2.62, U: 0.024, drop: 98, deep: 1.2 }), M = makePerox(g, 0.42), P2 = makeHelper("ki"), n = k.note(g, "Without: 75. With iodide: 56. With yeast: 23", 0, 2.5, 1, 1, "#8a3be0");
    g.add(H.g, P2);
    H.g.position.y = -2.75;
    return (u) => {
      g.scale.setScalar(k.tall ? 0.62 : 0.92);
      n.to = k.tall ? [0, 3.6] : [0, 2.5];
      const c = u % 6, h = ease(clamp((c - 0.6) / 1.2, 0, 1));
      P2.position.set(-0.6, mix(-4.4, -2.65, h), 0.75);
      H.set(mix(75, 23, h));
      const p = clamp((c - 2) / 2.2, 0, 1), x = mix(-3.3, 2.7, ease(p));
      M.g.position.set(x, H.f(x) - 2.75 + 0.34, 0.1);
      M.g.rotation.z = Math.atan(H.slope(x)) * 0.8 * (1 - clamp((c - 4) * 3, 0, 1));
      M.apart(clamp((c - 4.2) / 0.9, 0, 1));
    };
  },
  (k) => {
    k.title("The helper is not used up");
    const g = k.add(new T.Group()), I = makeBall("I", g, "I −"), O = ["O", "O", "O", "O"].map((q) => makeBall(q, g)), h = [0, 1, 2, 3].map(() => makeBall("H", g)), f = fibres(8, 4), so = makeSoap(g), a = k.note(g, "Two waters", -2.7, -2.5, 5, 0.85, "#2f86de"), b = k.note(g, "One oxygen, two atoms", 2.6, -2.5, 5, 0.85, "#e5262f");
    g.add(f.im);
    const P2 = [[[-3, 1.2], [-1.9, 1.2], [-3, -1.1], [-1.9, -1.1]], [[-3, 1.2], [0.3, 0], [-3, -1.1], [-1.9, -1.1]], [[-3.2, 1.2], [-3.2, -1], [2.2, 0.3], [3.2, 0.3]]], Y = [[[-3.4, 1.95], [-1.5, 1.95], [-3.4, -0.35], [-1.5, -0.35]], [[-3.5, 1.8], [-2.5, 1.8], [-3.4, -0.35], [-1.5, -0.35]], [[-3.7, 1.75], [-2.7, 1.75], [-3.7, -0.45], [-2.7, -0.45]]];
    return (u) => {
      g.scale.setScalar(k.tall ? 0.68 : 0.92);
      a.to = k.tall ? [-1, -3.4] : [-2.9, -2.5];
      b.to = k.tall ? [0.8, -4.3] : [2.6, -2.5];
      const p1 = ease(clamp((u - 1) / 1.2, 0, 1)), p2 = ease(clamp((u - 3.4) / 1.4, 0, 1)), L = (A, i) => [mix(mix(A[0][i][0], A[1][i][0], p1), A[2][i][0], p2), mix(mix(A[0][i][1], A[1][i][1], p1), A[2][i][1], p2)];
      I.x = mix(1.7, 0, p2 * 1);
      I.y = mix(0, 0.1, p2);
      I.put(-0.1);
      O.forEach((q, i) => {
        [q.x, q.y] = L(P2, i);
        q.put(0);
      });
      h.forEach((q, i) => {
        [q.x, q.y] = L(Y, i);
        q.put(0.15);
      });
      const bd = (i, A, B, on) => on > 0.03 ? f.set(i, A.x, A.y, B.x, B.y, { r: 0.13, k: 1, on, z: 0, hex: BOND }) : f.off(i);
      bd(0, O[0], O[1], 1 - p1 * 3);
      bd(1, O[0], h[0], 1);
      bd(2, p1 > 0.5 ? O[0] : O[1], h[1], 1);
      bd(3, O[2], O[3], 1);
      bd(4, p2 > 0.5 ? O[1] : O[2], h[2], 1);
      bd(5, p2 > 0.5 ? O[1] : O[3], h[3], 1);
      bd(6, I, O[1], Math.min(p1 * 2 - 1, 1 - p2 * 2));
      f.done();
      so.visible = p2 > 0.7;
      so.scale.setScalar(1.35 * ease(clamp((p2 - 0.7) / 0.3, 0, 1)) + 0.01);
      so.position.set(2.7, 0.3, 0);
    };
  },
  (k) => {
    k.title("Soap catches the oxygen");
    const g = k.add(new T.Group()), S = soapCrowd(46, g), d = crowd(92, new T.SphereGeometry(1, 12, 9), flesh("#fff", { inst: true, gloss: 1 }), g), n = k.note(g, "Every bubble is full of oxygen", 0, -2.6, 1.5, 1, "#e5262f");
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.78 : 1);
      n.to = k.tall ? [0, -3.7] : [0, -2.6];
      for (let i = 0; i < 46; i++) {
        const e = 1 - (1 - clamp(u * 0.7 - i * 0.05, 0, 1)) ** 3, a = i * 2.4, R2 = Math.sqrt(i / 46) * 2.6, x = Math.cos(a) * R2 * 1.25, y = Math.sin(a) * R2 * 0.78 + 0.1 + Math.sin(t + i) * 0.04, r = (0.4 + i * 7 % 5 * 0.05) * e;
        e > 0.02 ? S.set(i, x, y, i % 3 * 0.2, r) : S.off(i);
        for (const j of [0, 1]) {
          const w = t * (1 + i % 3 * 0.4) + i + j * 0.55, q = i * 2 + j;
          e > 0.02 ? d.set(q, x + Math.cos(w) * r * 0.45, y + Math.sin(w * 1.3) * r * 0.4, 0.3, 0.065 * e, "#e5262f") : d.off(q);
        }
      }
      S.done();
      d.done();
    };
  }
]);

// app/labs/inside-chemistry.js
var HILL = { none: 75, ki: 56, pt: 49, yeast: 23 };
var R = 8314e-6;
var NA = 6022e20;
var share = (E, celsius = 20) => Math.exp(-E / (R * (celsius + 273)));
var oneIn = (E, celsius) => 1 / share(E, celsius);
var PEROX = 0.979;
var O2 = PEROX / 2 * NA;
var WORLDS = [["Moon", 0.165], ["Mars", 0.38], ["Earth", 1], ["Jupiter", 2.53]];
var G0 = 0.165;
var G1 = 2.53;
var gOf = (k) => G0 * (G1 / G0) ** k;
var kOf = (g) => Math.log(g / G0) / Math.log(G1 / G0);
var ENZYME = 60;

// app/labs/inside-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Peroxide would like to fall apart into water and oxygen, but a hill of energy is in the way. A helper, the catalyst, makes the hill lower, and at the end it is the same as before.</p></div>
<div><h3>How the rounds work</h3><p><b>Inside the foam:</b> pull the foam open and try to push one peroxide over the hill. Then bring the helper, take the molecule apart by hand, and fly out until it is a whole eruption.</p><p><b>Turn the world:</b> set the gravity so that the foam just touches the star. Then turn time back.</p><p><b>Sink the hill:</b> which helper, and how warm? Bring 24 peroxides over the hill as fast as you can.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Change the gravity while the foam is flying.</b> What does it do?</li><li><b>Heat the helper from yeast above 60 °C.</b> What happens to it, and why do cooks and doctors know this?</li><li><b>Count the atoms</b> before and after. Is one missing?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does a bottle of peroxide not explode on the shelf, though it could fall apart?</li><li>If the helper is not used up, why do we not need a new one for each molecule?</li><li>Half the gravity: how much higher does the foam fly above the glass?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>The real eruption is the first part, “Elephant toothpaste”. Its notes for the teacher say what is safe. Only 3% peroxide with yeast is for pupils.</p></div>
<div><h3>Where it fits</h3><p>Middle school: what happens to the particles in a reaction (NGSS MS-PS1-2, MS-PS1-5). High school: why temperature and particle collisions change the speed of a reaction (HS-PS1-5). Forces: gravity on other worlds (MS-PS2-4). In Georgia: grades 8 to 10, the speed of reactions, catalysts and enzymes.</p></div>
<div><h3>What is real and what is simplified</h3><p>The hills have the measured heights: 75 kJ for one mole without help, 56 with iodide, 49 with platinum, 23 with the enzyme from yeast and liver. The valley lies 98 kJ lower. The steps with iodide are the accepted ones. How many pushes are strong enough is calculated from hill and temperature only. In the game “Sink the hill” the pushes are made much stronger than in reality, otherwise nobody would live long enough to see the end. On the Moon there is no air; here only the gravity changes. Atoms have no colour and no letters.</p></div>`;
var LEARNED = ["Peroxide falls apart into water and oxygen, but a hill of energy is in the way.", "A catalyst makes the hill lower and is not used up.", "No atom gets lost: two peroxides make two waters and one oxygen."];
var ASK = [{ q: "What does the helper, the catalyst, do?", right: "It makes the hill lower", wrong: ["It pushes harder", "It turns into oxygen"], why: "With a lower hill, many more pushes are strong enough. The helper itself is the same at the end." }, { q: "On the Moon gravity is six times weaker. What does the foam do?", right: "It flies higher and falls more slowly", wrong: ["It flies away for ever", "It stays in the glass"], why: "The push out of the glass is the same, but less pulls it back." }, { q: "Why does the helper from yeast stop above 60 °C?", right: "The heat breaks its shape", wrong: ["It gets tired", "It is eaten up"], why: "It is an enzyme, a folded protein. Heat unfolds it, like the white of an egg in the pan." }];
var MID = -1.05;
var FS = 0.46;
var FX = -1.05;
var GX = 2.25;
var GA = 5.35;
var GB = 1;
var HX = [-2.55, -1.05, 0.45];
var P = V2();
var nice = (n) => {
  if (n < 1.5) return "1";
  if (n < 100) return String(Math.round(n));
  const z = Math.floor(Math.log10(n)) - 1, d = String(Math.round(n / 10 ** z));
  return (d + "0".repeat(z)).replace(/\B(?=(\d{3})+$)/g, " ");
};
var starG = (() => {
  const s = new T2.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.19 : 0.42;
    s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return new T2.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 }).translate(0, 0, -0.05);
})();
var inside_lab_default = kitLab({
  id: "inside",
  sunny: true,
  title: "Inside the foam",
  blurb: "Pull the foam open and take the molecules apart by hand.",
  topic: "Catalysts, energy, molecules",
  subject: "Chemistry",
  steps: 6,
  notes,
  learned: LEARNED,
  film: { create: createInsideFilm, at: [9, 18, 28], end: 38, captions: [[0, "Peroxide lies up here. Down in the valley it would be water and oxygen, but the hill is too high."], [9, "A helper makes the hill lower. Now many more pushes are strong enough."], [18, "The helper takes one oxygen and gives it back to the next peroxide. Two waters and one oxygen are made, and the helper is free again."], [28, "The soap catches the oxygen. Every bubble of the foam is full of it."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["foam", "hill", "mol", "fly", "rail"], { wide: 11.4, shift: -0.5, big: [0.52, 5.35, 0.9, -0.62], tall: 6.5, lift: 3.1, bounds: [9, 6, 3.1], ptall: 7.2, plift: 3, small: 0.56, phone: [0.25, 2.5, 7.9, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop, bu } = X;
    const F = makeFountain(c.stage, G.foam);
    F.group.scale.setScalar(FS);
    F.group.position.set(FX, 0, 0);
    const big = label(0.6, 1500, 92), sub = label(0.44, 1100, 88), flash = halo2("#ffffff", 30, 1, 13);
    K.B.add(big, sub, flash);
    flash.position.set(MID, 3.1, 2.4);
    flash.power(0);
    const swarm = soapCrowd(80, K.B), SW = [...Array(80)].map((_, i) => ({ a: i * 2.39996, r: 0.5 + i * 37 % 100 / 100 * 1.6, z: i * 61 % 80 / 80, s: 0.6 + i % 5 * 0.16 }));
    const hill = makeHill(), one = makePerox(G.hill, 0.6), tl = label(0.4, 900, 88), vl = label(0.36, 900, 88), hl = label(0.42, 700, 90), slot = halo2("#ffd23f", 1.8, 0, 9);
    G.hill.add(hill.g, tl, vl, hl, slot);
    slot.position.set(hill.xt, 0.62, 1.1);
    const helpers = ["ki", "pt", "yeast"].map((k, i) => H.add("s-" + k, makeHelper(k), { kind: "drop", name: ["Iodide", "Platinum", "Helper from yeast"][i], again: true })), HK = Object.fromEntries(helpers.map((h) => [h.key.slice(2), h]));
    const N = 24, herd = crowd2(N * 4, new T2.SphereGeometry(1, 18, 13), flesh2("#fff", { inst: true, gloss: 1.1, sss: 0.8 }), G.hill), hw = [...Array(N)].map((_, i) => ({ i }));
    const heat = makeThermo();
    G.hill.add(heat.g);
    heat.g.position.set(3.95, 3.35, 0.2);
    const I = makeBall("I", G.mol, "I −"), oa = makeBall("O", G.mol), ob = makeBall("O", G.mol), oc = makeBall("O", G.mol), od = makeBall("O", G.mol), ha = makeBall("H", G.mol), hb = makeBall("H", G.mol), hc = makeBall("H", G.mol), hd = makeBall("H", G.mol), ALL = [I, oa, ob, oc, od, ha, hb, hc, hd], bd = fibres2(14, 5), soap = makeSoap(G.mol), ring = mesh2(new T2.TorusGeometry(0.72, 0.05, 12, 50), new T2.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false, transparent: true }), 0, 0, 0.3, G.mol), rh = halo2("#ffd23f", 2.4, 1, 6), m1 = label(0.38, 700, 88), m2 = label(0.38, 900, 88);
    G.mol.add(bd.im, rh, m1, m2);
    ring.castShadow = false;
    const grabs = { o1: ob, h1: hd, h2: hc };
    for (const k in grabs) {
      const b = grabs[k], w = new T2.Group();
      w.userData = { mouth: 0.6, hit: [b.r + 0.16, b.r * 2 + 0.32] };
      const it = H.add(k, w, { kind: "aim", name: k === "o1" ? "Take the oxygen" : "Take the hydrogen", contact: false, quiet: true, mouth: 0.5 });
      b.it = it;
      b.key = k;
      it.gesture = { aim(p) {
        [b.px, b.py] = K.un(p);
        if (!b.grab) {
          b.grab = true;
          c.sound.pop(420, 0.07, 1.2);
        }
      }, shoot() {
        b.grab = false;
      } };
      it.onAuto = () => {
        if (H.spot) {
          b.vx += 3;
          c.note("Drag it over to the yellow ring.");
          return;
        }
        b.auto ||= 1e-3;
      };
    }
    const gas = crowd2(320, new T2.SphereGeometry(1, 14, 10), flesh2("#fff", { inst: true, gloss: 1.1, sss: 0.8 }), G.fly), main = makeSoap(G.fly), many = soapCrowd(70, G.fly);
    const rail = mesh2(sweep([[GX, GB - 0.2, 0], [GX, 3, 0], [GX, GA + 0.2, 0]], 0.07, { seg: 30, round: 12 }), metal2("#d3dbe6", { rough: 0.35 }), 0, 0, 0, G.rail), plan = WORLDS.map(([n, g], i) => {
      const r = [0.24, 0.27, 0.33, 0.46][i], m = makePlanet(n, r), l = label(0.32, 560, 88), y = mix2(GA, GB, kOf(g));
      m.position.set(GX + 0.72, y, 0);
      l.position.set(GX + 0.72 + r + 0.62, y, 0.2);
      l.say(n);
      G.rail.add(m, l);
      return { n, g, y, m, l };
    }), star = mesh2(starG, flesh2("#ffc52e", { glow: 0.35, gloss: 1.2 }), 0, 0, 0, G.rail), sh = halo2("#ffd95a", 2.6, 1, 8), won = [0, 1, 2].map((i) => mesh2(starG, flesh2("#ffc52e", { glow: 0.3, gloss: 1.1 }), -4.55 + i * 0.62, 0.55, 1.2, G.rail)), line = mesh2(new T2.BoxGeometry(4.2, 0.035, 0.035), new T2.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false, transparent: true, opacity: 0.85 }), FX, 0, -0.6, G.rail), peakL = mesh2(new T2.BoxGeometry(3.2, 0.05, 0.05), new T2.MeshBasicMaterial({ color: "#2f9dff", toneMapped: false }), FX, 0, 1, G.rail);
    G.rail.add(sh);
    void rail;
    line.castShadow = peakL.castShadow = star.castShadow = false;
    won.forEach((m) => m.scale.setScalar(0.55));
    const cup = H.add("cup", (() => {
      const m = makeBeaker({ label: "KI", sub: "iodide", color: "#17606c" });
      return m;
    })(), { kind: "drop", name: "The helper, iodide", again: true });
    let k0 = 0, ms = 0, water = 0, oxy = 0, tries = 0, E = 75, El = 75, roll = 0, px = 0, zoom = 0, fly = 0, kG = kOf(1), stars = [], si = 0, shots = 0, tm = 1, time = 0, temp = 20, helper = "", broke = 0, over = 0, shake = 0, put = 0, amb = 1;
    const PX = -3.95, glassT = () => K.target(FX, 4.3 * FS + 0.25, { r: 1.3, label: "the glass" }), slotT = () => K.target(hill.xt, 0.1, { r: 1.5, z: 1.1, place: true, label: "under the hill" });
    const clean = () => {
      k0 = ms = water = oxy = tries = roll = zoom = fly = put = 0;
      E = El = 75;
      one.apart(0);
      S.go = 0;
      for (const b of ALL) {
        b.free = b.grab = false;
        b.auto = 0;
        b.vx = b.vy = 0;
        b.s = 1;
        b.at = 0;
      }
      px = PX;
      helper = "";
    };
    const small = (x, y, s) => ({ o: [x, y, s], h: [[x - 0.5 * s, y + 0.52 * s, s], [x + 0.5 * s, y + 0.52 * s, s]] }), HXI = 1.35, HY = 3.2, SEAT = [HXI - 1.5, HY];
    const home = (b) => {
      const t1 = S.w1 > 1.3, t2 = S.w2 > 1.6;
      const w1 = t1 ? small(-4, 0.75, 0.62) : small(-3.1, 3, 1), w2 = t2 ? small(-2.3, 0.75, 0.62) : small(SEAT[0], SEAT[1], 1);
      if (b === I) return [HXI, HY, 1];
      if (b === oa) return ms ? w1.o : [-3.75, 3, 1];
      if (b === ob) return ms > 3 ? w2.o : ms ? [...SEAT, 1] : [-2.65, 3, 1];
      if (b === ha) return ms ? w1.h[0] : [-4.2, 3.75, 1];
      if (b === hb) return ms ? w1.h[1] : [-2.2, 3.75, 1];
      const up = ms < 2 ? 11 : 0;
      if (b === oc) return ms > 3 ? [-2.95, 3.7, 1] : [-3.85, 3.2 + up, 1];
      if (b === od) return ms > 3 ? [-1.9, 3.7, 1] : [-2.75, 3.2 + up, 1];
      const n = b.n;
      if (b.done) return ms > 3 ? w2.h[n] : [SEAT[0] - 0.42, SEAT[1] + (n ? -0.72 : 0.76), 1];
      return b === hc ? [-4.3, 3.95 + up, 1] : [-2.3, 3.95 + up, 1];
    };
    const seatOf = (b) => b === ob ? SEAT : [SEAT[0] - 0.42, SEAT[1] + (ms === 2 ? 0.76 : -0.72)], live = () => ms === 0 ? [ob] : ms === 2 ? [hd, hc] : ms === 3 ? [hd, hc].filter((b) => !b.done) : [], owner = (b) => b === ob ? oa : b === hd ? od : oc;
    const land = (b) => {
      b.free = b.grab = false;
      b.auto = 0;
      if (H.held === b.it) H.cancel();
      const [x, y] = seatOf(b);
      rg.hit(x, y, 0.8, 2, b === ob ? "#ff9a9a" : "#ffffff", 0.6);
      pop(x, y, 0.6, 22, ["#ffd23f", "#ffffff", b === ob ? "#e5262f" : "#cfe0ff"], 3, 0.11, 0.8);
      c.sound.note(b === ob ? 523 : ms === 2 ? 659 : 784, 0.12, 1.4);
      if (b === ob) {
        ms = 1;
        water = 1;
        S.w1 = 0;
        c.go("w1");
      } else {
        b.done = true;
        b.n = ms === 2 ? 0 : 1;
        ms++;
        if (ms === 4) {
          water = 2;
          oxy = 1;
          S.w2 = 0;
          c.chord(true, 587);
          c.go("free");
        }
      }
      c.relay();
      c.refresh();
    };
    const drop = (k) => {
      if (S.phase === "help") {
        helper = k;
        put = 1e-3;
        c.sound.pop(200, 0.2, 0.7);
        c.go("over");
      } else if (S.phase === "race") {
        helper = k;
        broke = 0;
        put = 1e-3;
        c.sound.pop(240, 0.16, 0.8);
        if (k === "yeast" && temp > ENZYME) spoil();
        c.relay();
        c.refresh();
      }
    }, spoil = () => {
      broke = 1;
      c.chord(false, 330);
      c.note("Too hot! The heat broke the helper from yeast. Take another one, or cool down and bring a fresh one.", 5);
      c.refresh();
    };
    const setG = (k) => {
      kG = clamp2(k, 0, 1);
      F.g = gOf(kG);
      const s = Math.round(gOf(kG) * 100);
      if (s !== S.gs) {
        S.gs = s;
        c.refresh();
      }
    }, near = () => plan.reduce((a, b) => Math.abs(kOf(b.g) - kG) < Math.abs(kOf(a.g) - kG) ? b : a), pour = () => {
      if (S.phase !== "aim") return;
      shots++;
      F.start();
      c.sound.pop(180, 0.3, 0.7);
      c.go("up");
    }, starY = () => stars[si] * FS;
    const grip = { name: "Turn the gravity", a: [GX, GA], b: [GX, GB], z: 0.5, stay: true, need: 2, drag: 1.4, arrows: false, move: setG }, scenes = (...k) => K.show(...k), hold = (b) => b.grab && H.held === b.it;
    return {
      first: "in",
      views: (m) => m,
      modes: { in() {
        clean();
        hd.done = hc.done = false;
        S.w1 = S.w2 = 0;
        scenes("foam");
        F.g = 1;
        F.jet = 9.5;
        F.start();
        c.go("b1");
      }, world() {
        clean();
        scenes("foam", "rail");
        stars = shuffle([[0.17, 0.2, 0.24], [0.32, 0.38, 0.46], [0.8, 1, 1.3]]).map((L) => 4.55 + 1.2 / pickOne(L));
        si = shots = 0;
        tm = 1;
        F.jet = 5.9;
        F.clear();
        setG(kOf(1));
        c.go("aim");
      }, race() {
        clean();
        scenes("hill");
        one.g.visible = false;
        over = time = shake = broke = 0;
        temp = 20;
        hw.forEach((b, i) => {
          b.st = 0;
          b.u = Math.random();
          b.h = 0;
          b.x = -4.55 + i % 6 * 0.28 + (i / 6 | 0) * 0.06;
          b.z = -0.62 + (i / 6 | 0) * 0.4;
          b.c = 1;
        });
        c.go("try");
      } },
      phases: {
        b1: { step: 1, hint: "Foam is only bubbles. What is inside the bubbles?", buttons: [["Air", c.bet("q1", 0, "open")], ["Oxygen", c.bet("q1", 1, "open")], ["Soap", c.bet("q1", 0, "open")]] },
        open: { step: 1, hint: () => zoom > 0.5 ? "Past the bubbles, into the liquid …" : zoom > 0.08 ? "Every bubble is taller than you …" : "Let us look! Take a bubble and pull it open.", hand: { name: "Pull a bubble open", a: [FX + 0.6, 2.5], b: [FX + 3.5, 2.5], z: 1.6, stay: true, drag: 3, size: 0.84, move: (k) => {
          zoom = k;
        }, run: () => {
          zoom = 1;
          scenes("hill");
          one.g.visible = true;
          c.go("alone");
        } }, buttons: [["Pull it open", () => c.hand().auto(), true]], stuck: "Drag the round handle at the foam to the right." },
        alone: { step: 2, enter: () => {
          px = PX;
        }, hint: () => tries ? `Too high! Only 1 push in ${nice(oneIn(75))} is strong enough. That is why peroxide can stand on a shelf.` : "This is one peroxide. Down in the valley it would be water and oxygen. Push it over the hill!", hand: { name: "Push it over the hill", when: () => tries < 2, face: false, a: [PX, hill.left + 0.45], b: [hill.xt, hill.left + 75 * hill.U + 0.4], z: 1, hit: 0.8, drag: 4.5, need: 2, move: (k) => {
          px = mix2(PX, hill.xt, k * 0.66);
        }, release: (k) => {
          if (k > 0.25) {
            tries++;
            c.sound.pop(150, 0.2, 0.7);
            c.refresh();
            if (tries >= 2) S.go = 2.6;
          }
        } }, buttons: () => tries < 2 ? [["Push", () => {
          tries = 2;
          S.go = 3.2;
          S.fake = 1;
          c.refresh();
        }, "aid"]] : [], stuck: "Drag the molecule up the hill and let go." },
        help: { step: 3, items: ["s-ki"], next: () => ({ key: "s-ki", to: slotT() }), hint: "We need a helper! Put the purple iodide under the hill.", buttons: [["Bring the helper", () => H.auto("s-ki", slotT()), "aid"]], stuck: "Drag the purple ball under the hill." },
        over: { step: 3, hint: () => roll ? "Down it goes! Water and oxygen, and a lot of heat." : El > 57 ? "Look, the hill is sinking!" : `Now 1 push in ${nice(oneIn(56))} is enough. That is ${nice(oneIn(75) / oneIn(56))} times easier. Push again!`, hand: { name: "Push it over the hill", when: () => !roll && El < 57, face: false, a: [PX, hill.left + 0.45], b: () => [hill.xt + 0.1, hill.left + 56 * hill.U + 0.4], z: 1, hit: 0.8, drag: 2.6, need: 0.93, move: (k) => {
          px = mix2(PX, hill.xt + 0.1, k);
        }, run: () => {
          roll = 1e-3;
          c.sound.pop(300, 0.1, 1.4);
        } }, buttons: () => roll ? [] : [["Push", () => c.hand().auto(), true]], stuck: "Drag the molecule over the hill." },
        take: { step: 4, items: ["o1"], next: () => hold(ob) || ob.free ? null : { key: "o1", to: { ...K.target(SEAT[0], 0), top: SEAT[1] * K.sc - 1.2 } }, hint: () => ob.free ? "Now give it to the purple helper!" : ob.grab ? "It holds tightly. Pull harder!" : "How does the helper do it? Take one red oxygen and give it to the helper.", buttons: [["Give it over", () => {
          ob.auto ||= 1e-3;
        }, "aid"]], stuck: "Drag the right red ball to the yellow ring at the purple ball." },
        w1: { step: 4, quiet: true, hint: "Look what is left: one oxygen and two hydrogens. That is water!" },
        give: { step: 5, items: () => live().map((b) => b.key), next: () => {
          const b = live()[0];
          return !b || live().some((q) => hold(q) || q.free) ? null : { key: b.key, to: { ...K.target(seatOf(b)[0], 0), top: seatOf(b)[1] * K.sc - 1.2 } };
        }, hint: () => ms === 2 ? "Here comes a second peroxide. Give its two white hydrogens to the oxygen at the helper!" : "One more hydrogen!", buttons: [["Move one", () => {
          const b = live()[0];
          if (b) b.auto ||= 1e-3;
        }, "aid"]], stuck: "Drag the white balls to the yellow ring." },
        free: { step: 5, quiet: true, hint: () => S.t < 3 ? "Another water! And the two red ones hold hands: this is oxygen gas. The soap catches it." : "And the helper? Free again, just as before. It can start all over." },
        fly: { step: 6, enter: () => {
          fly = 0;
        }, hint: () => fly > 0.72 ? "Out of the foam …" : fly > 0.36 ? "Bubble after bubble …" : "One bubble with one oxygen. Now let the helper go on and fly out!", hand: { name: "Fly out", a: [1.9, 0.9], b: [1.9, 5.2], z: 2, stay: true, drag: 3.4, size: 0.84, move: (k) => {
          fly = Math.max(fly, k);
        }, run: () => {
          fly = 1;
          c.go("boom");
        } }, buttons: [["Fly out", () => c.hand().auto(), true]], stuck: "Drag the round handle upwards." },
        boom: { step: 6, quiet: true, enter: () => {
          scenes("foam");
          F.g = 1;
          F.jet = 9.5;
          F.start();
          X.good(FX, 2, 1, 4);
        }, hint: "That many oxygens in one eruption! And you have moved the first one with your own hand." },
        aim: { items: ["cup"], enter: () => {
          c.hand().set(kG);
        }, next: () => ({ key: "cup", to: glassT() }), hint: () => `Star ${si + 1} of 3. The foam should just touch the star. Set the gravity with the handle, then pour the helper in!`, hand: grip, buttons: [...WORLDS.map(([n, g]) => [n, () => {
          setG(kOf(g));
          c.hand().set(kG);
        }, "aid"]), ["Pour it in", () => H.auto("cup", glassT()), "aid"]], stuck: "Move the handle at the planets, then drag the small beaker to the glass." },
        up: { enter: () => {
          c.hand().set(kG);
        }, hint: () => S.t < 1.2 ? "Up it goes!" : "You can still turn the gravity while it flies!", hand: { ...grip }, next: () => null },
        seen: { quiet: true, hint: () => S.hit ? "Got it! The star is yours." : S.low ? "Too low! Less gravity lets it fly higher." : "Too high! More gravity pulls it back." },
        back: { hint: () => tm > 0.97 ? "Now the most impossible thing of all: turn time back!" : tm > 0.5 ? "The foam flies back into the glass …" : "In reality this never happens by itself. All the oxygen would have to come back from the whole room.", enter: () => {
          tm = 1;
          F.freeze();
          c.hand().set(0);
        }, hand: { name: "Turn time back", a: [2.3, 0.62], b: [-4.3, 0.62], z: 2.4, stay: true, drag: 2.2, size: 0.84, move: (k) => {
          tm = 1 - k;
          F.seek(tm);
        }, run: () => {
          tm = 0;
          F.seek(0);
          c.go("whole");
        } }, buttons: [["Turn time back", () => c.hand().auto(), true]], stuck: "Drag the round handle to the left." },
        whole: { quiet: true, hint: "All the foam is back in the glass, as if nothing had happened." },
        try: { hint: "24 peroxides want down into the valley, but the hill is in the way. Rub to and fro to shake them!", hand: { kind: "rub", name: "Shake them", at: [-3.9, hill.left + 0.5], z: 1.4, hit: 1.1, len: 5.5, span: 0.7, move: (k, sp) => {
          shake = Math.min(1, sp / 3);
        }, run: () => {
          shake = 0;
          c.go("race");
        } }, buttons: [["Shake", () => c.hand().auto(), true]], stuck: "Press on the molecules and rub to and fro." },
        race: { enter: () => {
          c.hand().set((temp - 20) / 75);
        }, items: () => ["ki", "pt", "yeast"].filter((k) => k !== helper || broke).map((k) => "s-" + k), next: () => helper && !broke ? null : { key: broke ? "s-pt" : "s-yeast", to: slotT() }, hint: () => !helper ? "Not one came over! Put a helper under the hill. Which one is best?" : broke ? "The heat broke the helper from yeast. Bring another one!" : over ? `${over} of 24 are over. ${temp < 30 ? "Heat makes them jump higher!" : "Can you do it faster?"}` : "Now they get over! Heat makes them jump higher.", hand: { name: "Heat", a: [3.95, 1.75], b: [3.95, 5.1], z: 1, stay: true, need: 2, drag: 1.6, arrows: false, move: (k) => {
          const o = temp;
          temp = 20 + 75 * k;
          if (helper === "yeast" && !broke && temp > ENZYME) spoil();
          if (Math.round(o) !== Math.round(temp)) c.refresh();
        } }, buttons: () => [["Iodide", () => H.auto("s-ki", slotT()), "aid"], ["Platinum", () => H.auto("s-pt", slotT()), "aid"], ["Helper from yeast", () => H.auto("s-yeast", slotT()), "aid"], ["Warmer", () => {
          c.hand().set(clamp2((temp + 15 - 20) / 75, 0, 1));
          temp = Math.min(95, temp + 15);
          if (helper === "yeast" && !broke && temp > ENZYME) spoil();
          c.refresh();
        }, "aid"]], stuck: "Drag one of the three helpers under the hill." },
        done: {}
      },
      targets: (i) => i.key === "cup" ? S.phase === "aim" ? [glassT()] : [] : i.key.startsWith("s-") ? ["help", "race"].includes(S.phase) ? [slotT()] : [] : [],
      onDrop(i) {
        if (i.key === "cup") pour();
        else if (i.key.startsWith("s-")) drop(i.key.slice(2));
      },
      onTap() {
      },
      layout: (q) => K.layout(q),
      tick(f, t, p) {
        X.tick(f, t);
        const z = c.narrow ? 1.6 : 1;
        if (S.z !== z) {
          S.z = z;
          for (const l of [big, sub, tl, vl, hl, m1, m2, ...plan.map((q) => q.l)]) {
            const q = l === big || l === sub ? 1.2 * (z > 1 ? 1 : 1 / 1.2) : z;
            l.scale.multiplyScalar(q / (l.zz || 1));
            l.zz = q;
          }
          plan.forEach((q) => {
            q.l.position.x = GX + 0.72 + (c.narrow ? 0.1 : q.m.geometry.parameters.radius + 0.62);
            q.l.position.y = q.y - (c.narrow ? q.m.geometry.parameters.radius + 0.22 : 0);
          });
        }
        let lk = K.look(MID, 3), wow = 0;
        const m0 = S.mode === "in";
        if (S.go) {
          S.go -= f;
          if (S.go <= 0) {
            S.go = 0;
            if (p === "alone") c.go("help");
          }
        }
        const fo = G.foam.visible;
        if (fo) {
          wow = F.tick(f, t);
          c.sound.hiss(F.on ? clamp2(0.03 + wow * 0.22, 0, 0.26) : 0, 700 + 1300 * wow);
          if (F.on) lk = K.look(FX, F.top * FS);
        } else if (S.hs) c.sound.hiss(0, 900);
        S.hs = fo && F.on;
        if (m0 && p === "open" && fo) {
          const s = 1 + 16 * zoom ** 2.6;
          F.group.scale.setScalar(FS * s);
          F.group.position.set(FX, 2.4 * (1 - s), 0);
          F.group.visible = zoom < 0.6;
          flash.power(Math.exp(-(((zoom - 0.6) / 0.12) ** 2)) * 0.3);
          S.sw = 1;
          const q = clamp2((zoom - 0.08) / 0.2, 0, 1) * clamp2((1 - zoom) / 0.14, 0, 1);
          SW.forEach((b, i) => {
            if (q <= 0) {
              swarm.off(i);
              return;
            }
            const u = (b.z + zoom * 2 + t * 0.04) % 1, R2 = b.r * (0.5 + 9 * u * u);
            swarm.set(i, MID + Math.cos(b.a) * R2, 3 + Math.sin(b.a) * R2 * 0.7, 0.4 + 2.8 * u, q * clamp2(u * 5, 0, 1) * (0.14 + 1.25 * u * u) * b.s);
          });
          swarm.done();
        } else {
          if (S.sw) {
            S.sw = 0;
            for (let i = 0; i < 80; i++) swarm.off(i);
            swarm.done();
            F.group.visible = true;
            F.group.scale.setScalar(FS);
            F.group.position.set(FX, 0, 0);
          }
          S.fl = Math.max(0, (S.fl || 0) - f * 1.6);
          flash.power(S.fl * 0.5);
        }
        if (G.hill.visible) {
          const game = S.mode === "race", goal = game ? broke || !helper ? 75 : HILL[helper] : helper ? 56 : 75;
          if (put) put = Math.min(1, put + f * 1.5);
          El += (goal - El) * damp2(put > 0.3 || goal > El ? 2.6 : 0, f);
          if (Math.abs(El - goal) < 0.05) El = goal;
          const wasUp = S.up;
          S.up = El < 57;
          if (S.up !== wasUp) {
            c.relay();
            c.refresh();
          }
          hill.set(El);
          const h = hill.f(px);
          tl.visible = !roll || roll < 0.3;
          tl.position.set(c.narrow ? -3.15 : -3.7, hill.left + 1.45 + (game ? 1.25 : 0), 0.9);
          tl.say("Peroxide");
          vl.position.set(2.15, 0.55 + (roll || over ? 2.5 : 0.9), 0.9);
          vl.say("Water and oxygen");
          hl.position.set(hill.xt, hill.top + (game ? 0.62 : 1.12), 0.9);
          hl.say(`${Math.round(El)} kJ`);
          hl.visible = !(p === "over" && (px > -2 || roll));
          slot.power(p === "help" || p === "race" && (!helper || broke) ? 0.55 + 0.25 * Math.sin(t * 5) : 0);
          const inside = helper && put;
          helpers.forEach((it) => {
            const k = it.key.slice(2), i = ["ki", "pt", "yeast"].indexOf(k), here = k === helper;
            if (it.stay !== S.phase) {
              it.stay = S.phase;
            }
            K.at(it, game ? (c.narrow ? [-3.5, -2.35, 0.95] : [-4, -2.75, 0.85])[i] : 1, 0.02, 2.2, false);
            void here;
          });
          if (!S.pk) {
            S.pk = {};
            for (const k of ["ki", "pt", "yeast"]) {
              const m = makeHelper(k);
              G.hill.add(m);
              S.pk[k] = m;
            }
          }
          for (const k in S.pk) {
            const m = S.pk[k];
            m.visible = !!inside && k === helper;
            if (m.visible) {
              const q = 1 + 0.05 * Math.sin(t * 4);
              m.position.set(hill.xt, 0.1, hill.deep / 2 + 0.25);
              m.scale.setScalar(ease2(put) * 1.12 * (broke ? 0.7 : q));
              m.rotation.z = broke ? 1.2 : 0;
            }
          }
          heat.g.visible = game && p !== "try";
          if (!game) {
            herd.im.visible = false;
            if (S.fake) {
              S.fk = (S.fk || 0) + f;
              px = mix2(PX, hill.xt, 0.62 * Math.sin(clamp2(S.fk / 1.6, 0, 1) * Math.PI));
              if (S.fk > 1.7) S.fake = S.fk = 0;
            }
            if (roll) {
              roll += f;
              px = mix2(hill.xt + 0.1, 2, ease2(clamp2(roll / 1, 0, 1)) ** 1.5);
              if (roll > 1 && roll - f <= 1) {
                c.sound.pop(90, 0.4, 0.7);
                rg.hit(2, 0.7, 1, 4.2, "#ffd98a", 0.9);
                pop(2, 0.7, 1, 50, ["#ffd23f", "#ffffff", "#ff9a2e"], 5, 0.13, 1.1);
                c.chord(true, 440);
              }
              one.apart(clamp2((roll - 0.95) / 1.2, 0, 1));
              if (roll > 4.2) {
                roll = 0;
                S.fl = 1;
                scenes("mol");
                ms = 0;
                c.sound.pop(500, 0.2, 0.6);
                for (const b of ALL) {
                  const [x, y] = home(b);
                  b.x = x;
                  b.y = y;
                }
                S.at = t;
                c.go("take");
              }
              wow = 0.6;
            }
            one.g.position.set(px, hill.f(px) + 0.34 + (roll > 1 ? 0.04 : 0), 0.1);
            one.g.rotation.z = Math.atan(hill.slope(px)) * 0.8;
            void h;
            lk = K.look(px, 3);
          } else {
            herd.im.visible = true;
            const Mk = 18 * (temp + 273) / 293, tryIt = p === "try";
            if (p === "race" && helper) time += f;
            heat.set((temp - 20) / 75, t);
            hw.forEach((b, i) => {
              let x = b.x, y = hill.left, a = 0, w = 0;
              if (b.st === 0) {
                b.u += f / (0.62 + i % 5 * 0.05) * (tryIt ? 0.4 + 2 * shake : 1);
                if (b.u >= 1) {
                  b.u = 0;
                  const e = tryIt ? Math.min(66, (6 + 38 * Math.random()) * (0.25 + 1.4 * shake)) : p === "done" ? 6 : -Math.log(Math.random() + 1e-9) * Mk;
                  b.h = e * hill.U;
                  if (!tryIt && p === "race" && helper && El < goal + 1 && e > El) {
                    b.st = 1;
                    b.v = 0;
                    b.from = x;
                    b.to = 1.55 + i % 6 * 0.22;
                  }
                }
                y = hill.left + b.h * 4 * b.u * (1 - b.u) * (b.st ? 0 : 1);
              } else {
                b.v = Math.min(1, b.v + f / 1.35);
                const u = b.v;
                x = mix2(b.from, b.to, u);
                y = hill.f(x) + Math.sin(Math.min(1, u * 1.6) * Math.PI) * 0.34;
                w = clamp2((u - 0.85) / 0.15, 0, 1);
                a = -u * 6.283;
                if (u >= 1 && b.st === 1) {
                  b.st = 2;
                  over++;
                  b.c = 1;
                  pop(x, 0.5, b.z + 0.4, 7, ["#ffd23f", "#ffffff", "#ff9a2e"], 2.4, 0.09, 0.6);
                  c.sound.note(262 * 2 ** (([0, 2, 4, 7, 9][over % 5] + 12 * (over / 5 | 0) * 0.5) / 12), 0.06, 0.8);
                  c.refresh();
                }
                if (b.st === 2) {
                  w = 1;
                  a = 0;
                  b.g = (b.g || 0) + f;
                  y = hill.right + (i / 6 | 0) % 2 * 0.05;
                }
              }
              const s = 0.19, ca = Math.cos(a), sa = Math.sin(a), at = (j, dx, dy, r, hex) => herd.set(i * 4 + j, x + (dx * ca - dy * sa) * s, y + 0.17 + (dx * sa + dy * ca) * s, b.z, r * s, hex);
              at(0, -0.5 + 0.5 * w, 0, 0.62, LOOK.O[0]);
              at(2, -0.95 + 0.4 * w, 0.62, 0.4, "#f4f7fb");
              at(3, 0.95 - 0.4 * w, 0.62, 0.4, "#f4f7fb");
              const g = b.st === 2 ? b.g : 0;
              g > 2 ? herd.off(i * 4 + 1) : at(1, 0.5, g * 6, 0.62 * (1 - g / 2 * 0.6), LOOK.O[0]);
            });
            herd.done();
            if (over >= N && p === "race") {
              const s = Math.max(1, Math.round(time));
              c.addRun({ k: "race", n: s, h: helper });
              c.win({ race: 1, n: s, h: helper });
            }
            wow = Math.min(0.8, over / 24);
          }
        } else heat.g.visible = false;
        if (G.mol.visible) {
          S.w1 = ms >= 1 ? (S.w1 || 0) + f : 0;
          S.w2 = ms >= 4 ? (S.w2 || 0) + f : 0;
          if (p === "w1" && S.t > 2.6) {
            ms = 2;
            c.go("give");
          }
          if (p === "free" && S.t > 6) {
            scenes("fly");
            fly = 0;
            c.go("fly");
          }
          const L = live();
          for (const b of ALL) {
            const [hx, hy, hs] = home(b), bob = Math.sin(t * 1.1 + hx) * 0.04;
            const held = L.includes(b) && hold(b);
            if (b.grab && !held) b.grab = false;
            let tx = hx, ty = hy + bob;
            b.s += (hs * (held ? 1.12 : 1) - b.s) * damp2(6, f);
            if (L.includes(b) && b.auto) {
              b.auto += f;
              const u = ease2(clamp2(b.auto / 1.3, 0, 1)), [sx, sy] = seatOf(b);
              b.x = mix2(hx, sx, u);
              b.y = mix2(hy, sy, u) + Math.sin(u * Math.PI) * 0.9;
              if (u >= 1) land(b);
            } else if (held) {
              const dx = b.px - hx, dy = b.py - hy, dd = Math.hypot(dx, dy) || 1;
              if (!b.free) {
                const e = Math.min(1.4, dd);
                tx = hx + dx / dd * e * 0.5;
                ty = hy + dy / dd * e * 0.5;
                if (dd > 1.25) {
                  b.free = true;
                  rg.hit(b.x, b.y, 0.8, 1.7, "#ffd0a0", 0.5);
                  pop(b.x, b.y, 0.6, 12, ["#ffffff", "#ffd9a0"], 2.6, 0.09, 0.6);
                  c.sound.pop(620, 0.16, 1.6);
                  c.refresh();
                }
              } else {
                tx = b.px;
                ty = b.py;
              }
              b.x += (tx - b.x) * damp2(b.free ? 26 : 18, f);
              b.y += (ty - b.y) * damp2(b.free ? 26 : 18, f);
              if (b.free) {
                const [sx, sy] = seatOf(b);
                if (Math.hypot(b.x - sx, b.y - sy) < 0.85) land(b);
              }
            } else {
              const st = b.free ? 30 : 60, dm = b.free ? 5 : 11;
              b.vx += ((tx - b.x) * st - b.vx * dm) * f;
              b.vy += ((ty - b.y) * st - b.vy * dm) * f;
              b.x += b.vx * f;
              b.y += b.vy * f;
              if (b.free && Math.hypot(b.x - hx, b.y - hy) < 0.3) {
                b.free = false;
                c.sound.pop(260, 0.1, 0.9);
                c.note("It ran back. Do not let go before the ring!", 3);
                c.refresh();
              }
            }
            b.put(b.k === "H" ? 0.18 : 0);
            b.glow(held ? 0.8 : L.includes(b) ? 0.35 + 0.2 * Math.sin(t * 5) : 0);
            if (b.it) K.at(b.it, b.x, b.y - b.r - 0.1, 0.5);
          }
          const B = (i, a, b, on = 1, two) => {
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (on < 0.05 || d > 3.4) {
              bd.off(i);
              return;
            }
            const th = Math.max(0.05, 0.15 - Math.max(0, d - 1.2) * 0.06) * Math.min(a.s, b.s);
            bd.set(i, a.x, a.y + (two || 0), b.x, b.y + (two || 0), { r: two ? 0.08 : th, k: 1, on, z: 0, bow: 0, hex: BOND });
          };
          const w1ok = ms >= 1;
          B(0, oa, ob, w1ok ? 0 : ob.free ? 0 : 1);
          B(1, oa, ha);
          B(2, w1ok ? oa : ob.free ? oa : ob, hb);
          B(3, oc, od, ms > 3 ? 1 : 1, ms > 3 ? 0.16 : 0);
          if (ms > 3) B(4, oc, od, 1, -0.16);
          else bd.off(4);
          B(5, hc.done ? ob : oc, hc, hc.free ? 0 : 1);
          B(6, hd.done ? ob : od, hd, hd.free ? 0 : 1);
          B(7, I, ob, ms >= 1 && ms < 4 ? 1 : 0);
          bd.done();
          const v = L.length > 0 && p !== "w1";
          ring.visible = v;
          rh.visible = v;
          if (v) {
            const [x, y] = seatOf(L[0]);
            ring.position.set(x, y, 0.3);
            rh.position.set(x, y, 0.2);
            ring.scale.setScalar((L[0] === ob ? 1 : 0.68) * (1 + 0.08 * Math.sin(t * 5)));
            rh.power(0.45 + 0.25 * Math.sin(t * 5));
          }
          const so = clamp2(((S.w2 || 0) - 0.5) / 1.1, 0, 1);
          soap.visible = so > 0;
          if (so > 0) {
            soap.position.set((oc.x + od.x) / 2, (oc.y + od.y) / 2, 0.1);
            soap.scale.setScalar(1.62 * ease2(so));
          }
          m1.visible = ms === 0 && p === "take" || p === "give";
          m1.position.set(-3.3, 5, 0.6);
          m1.say("Peroxide");
          m2.visible = true;
          m2.position.set(HXI, 1.75, 0.6);
          m2.say(ms > 3 && S.w2 > 2 ? "The helper is free again" : "The helper, iodide");
          lk = K.look(MID, 3.2);
          wow = p === "free" ? 0.6 : 0;
        }
        if (G.fly.visible) {
          const n = 10 ** (fly * Math.log10(O2)), a = clamp2(fly / 0.36, 0, 1), b = ease2(clamp2((fly - 0.32) / 0.38, 0, 1)), q = ease2(clamp2((fly - 0.7) / 0.3, 0, 1)), R2 = mix2(2.05, 0.62, b) * mix2(1, 0.3, q), cx = MID, cy = mix2(3.05, 2.2, q), cnt = Math.min(160, Math.round(1 + a ** 2 * 159));
          main.position.set(cx, cy, 0);
          main.scale.setScalar(R2);
          for (let i = 0; i < 160; i++) {
            if (i >= cnt) {
              gas.off(i * 2);
              gas.off(i * 2 + 1);
              continue;
            }
            const an = i * 2.4 + t * (0.3 + i % 5 * 0.08), y = i ? i * 0.618 % 1 * 1.8 - 0.9 : 0, h = Math.sqrt(1 - y * y) * (i ? 0.78 : 0), s = mix2(0.42, 0.075, Math.min(1, a * 1.5)) * R2 / 2.05, x0 = cx + Math.cos(an) * h * R2, y0 = cy + y * 0.8 * R2, z0 = Math.sin(an) * h * R2 * 0.7, w = an * 1.7;
            gas.set(i * 2, x0 - Math.cos(w) * s * 0.85, y0 - Math.sin(w) * s * 0.85, z0, s, LOOK.O[0]);
            gas.set(i * 2 + 1, x0 + Math.cos(w) * s * 0.85, y0 + Math.sin(w) * s * 0.85, z0, s, "#ff5a5f");
          }
          gas.done();
          for (let i = 0; i < 70; i++) {
            if (b <= 0.01) {
              many.off(i);
              continue;
            }
            const an = (i + 1) * 2.4, rr = Math.sqrt((i + 1) / 70), g = mix2(1, 0.3, q), x = cx + Math.cos(an) * rr * 3.3 * g, y = cy + Math.sin(an) * rr * 2.35 * g;
            many.set(i, x, y, i % 4 * 0.18 - 0.3, clamp2(b * 1.8 - rr, 0, 1) * (0.4 + i * 7 % 5 * 0.07) * g * 1.05);
          }
          many.done();
          big.visible = sub.visible = true;
          big.position.set(MID, 6.35, 0.6);
          sub.position.set(MID, 5.82 - (c.narrow ? 0.12 : 0), 0.6);
          big.say(nice(n));
          sub.say("oxygen molecules");
          lk = K.look(MID, 3);
        } else if (p === "boom" || p === "done" && m0) {
          big.visible = sub.visible = true;
          big.say(nice(O2));
          if (p === "boom" && S.t > 4.4) {
            c.addRun({ k: "in", n: 1 });
            c.win({ in: 1, n: 1 });
          }
        } else if (S.mode !== "world") big.visible = sub.visible = false;
        if (S.mode === "world") {
          const g = gOf(kG), w = near();
          big.visible = p !== "back" && p !== "whole";
          sub.visible = false;
          big.position.set(GX - 0.1, 6.3, 0.5);
          big.say(Math.abs(g / w.g - 1) < 0.07 ? w.n : `${g < 1 ? g.toFixed(2) : g.toFixed(1)} × Earth`);
          plan.forEach((q) => {
            const on = Math.abs(g / q.g - 1) < 0.07;
            q.m.rotation.y = t * 0.3;
            q.m.scale.setScalar(on ? 1.18 : 1);
          });
          const aim = ["aim", "up", "seen"].includes(p);
          star.visible = sh.visible = line.visible = aim && !(p === "seen" && S.hit);
          if (star.visible) {
            const y = starY();
            star.position.set(FX + 1.75, y, 0.3);
            sh.position.set(FX + 1.75, y, 0.1);
            star.rotation.y = Math.sin(t * 1.4) * 0.5;
            sh.power(0.4 + 0.15 * Math.sin(t * 3));
            line.position.y = y;
          }
          won.forEach((m, i) => {
            m.visible = p !== "back" && p !== "whole";
            const on = i < si + (p === "seen" && S.hit ? 1 : 0) || p === "done";
            m.material.uniforms.glow.value = on ? 0.45 : 0;
            m.scale.setScalar(on ? 0.62 : 0.34);
            m.rotation.y = on ? t : 0;
          });
          peakL.visible = p === "up" && F.t !== 0 || p === "seen";
          peakL.position.y = Math.max(0.1, F.peak * FS);
          K.at(cup, -4, 0.02, 1.6, false);
          cup.g.visible = p === "aim";
          if (p === "up" && (F.done || S.t > Math.min(8, 3 + 1.7 / Math.sqrt(gOf(kG))))) {
            const d = F.peak - stars[si];
            S.hit = Math.abs(d) < TOL(stars[si]);
            S.low = d < 0;
            if (S.hit) {
              X.good(FX + 1.75, starY(), 1, 3);
              c.sound.note(988, 0.12, 1.4);
            } else c.chord(false, 392);
            c.go("seen");
          }
          if (p === "seen" && S.t > (S.hit ? 2.2 : 3)) {
            if (S.hit) {
              si++;
              if (si >= 3) {
                c.go("back");
              } else {
                F.clear();
                c.go("aim");
              }
            } else {
              F.clear();
              c.go("aim");
            }
          }
          if (p === "whole" && S.t > 3) {
            c.addRun({ k: "world", n: shots });
            c.win({ world: 1, n: shots });
          }
        }
        K.dim(f, 0.04);
        void amb;
        void bu;
        void k0;
        void P;
        void HX;
        void E;
        return { look: p === "done" ? null : lk, wow };
      },
      over: (r) => r.in ? "You have been inside the foam!" : r.world ? r.n === 3 ? "Three stars with three eruptions. Perfect!" : `Three stars with ${r.n} eruptions.` : `All 24 are over in ${r.n} seconds!`,
      after: (r) => [["The real eruption", () => {
        location.hash = "foam";
      }], ...r.world ? [["Again", "world"], ["Sink the hill", "race"]] : r.race ? [["Again", "race"], ["Turn the world", "world"]] : [["Turn the world", "world"], ["Sink the hill", "race"]]],
      next: [["Turn the world", "Gravity and time by hand", "world", "world"], ["Sink the hill", "Which helper is the fastest?", "race", "race"], ["How does it work?", "A hill and a helper", "film"]],
      card: (r) => r.in ? { big: "1 helper", n: 1, unit: "", label: "splits one peroxide after the other", say: S.q1 ? "You knew that oxygen is in the bubbles." : "It was oxygen in the bubbles.", bars: [["Hill without help", 75, "#e5262f"], ["With iodide", 56, "#8a3be0"], ["With platinum", 49, "#8a949e"], ["With yeast", 23, "#f09a1e"]].map(([name, v, fill], i) => ({ name, v, text: `${v} kJ`, fill, main: !i })), ask: ASK[0] } : r.world ? { n: r.n, unit: "", label: r.n === 1 ? "eruption" : "eruptions for three stars", say: r.n === 3 ? "It cannot be done with fewer." : "Three would be perfect.", bars: WORLDS.map(([name, g], i) => ({ name, v: g, text: `${g < 1 ? g.toFixed(2) : g.toFixed(1)} × Earth`, fill: ["#a5a9b2", "#d5683a", "#2f7fe0", "#c98f5a"][i], main: name === "Earth" })), ask: ASK[1] } : { n: r.n, unit: "s", label: "until all 24 were over", say: ((b) => r.n <= (b ?? 1e9) ? "The best time in this class!" : `The best time in this class: ${b} s.`)(c.best("race", true)), bars: [["Iodide", 56, "#8a3be0"], ["Platinum", 49, "#8a949e"], ["Helper from yeast", 23, "#f09a1e"]].map(([name, v, fill], i) => ({ name, v, text: `${v} kJ`, fill, main: ["ki", "pt", "yeast"][i] === r.h })), ask: ASK[2] },
      stats: () => S.mode === "world" ? [[`${gOf(kG) < 1 ? gOf(kG).toFixed(2) : gOf(kG).toFixed(1)} ×`, "gravity of the Earth"], [`${Math.min(3, si + (S.phase === "seen" && S.hit ? 1 : 0))} / 3`, "stars"], [String(shots), "eruptions"]] : S.mode === "race" ? [[`${Math.round(time)} s`, "time"], [`${over} / 24`, "over the hill"], [`${Math.round(temp)} °C`, "temperature"]] : ["alone", "help", "over"].includes(S.phase) ? [[`${helper ? 56 : 75} kJ`, "height of the hill"], ["98 kJ", "down to the valley"], [helper ? "Yes" : "No", "helper"]] : [[String(ms < 1 ? 2 : ms < 4 ? 1 : 0), "peroxide"], [String(water), "water made"], [String(oxy), "oxygen gas made"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "in" ? ["Inside the foam", "✓", 60, "#e5262f"] : r.k === "world" ? ["Turn the world", `${r.n}`, 300 / Math.max(3, r.n), "#2f7fe0"] : ["Sink the hill", `${r.n} s`, 1e3 / Math.max(10, r.n), "#f09a1e"],
      leave() {
        K.dim(1, 0);
        c.sound.hiss(0, 900);
        F.clear();
      },
      debug: { auto: () => c.hand().auto(), take: () => {
        const b = live()[0];
        if (b) b.auto ||= 1e-3;
      }, F, grav: (g) => {
        setG(kOf(g));
        c.hand()?.set(kG);
      }, pour, star: (g) => {
        stars[si] = g;
      }, helper: (k) => drop(k), warm: (v) => {
        temp = v;
        c.hand().set((v - 20) / 75);
        if (helper === "yeast" && !broke && temp > ENZYME) spoil();
      }, info: () => [S.phase, ms, +zoom.toFixed(2), +El.toFixed(1), si, shots, +F.peak.toFixed(2), stars.map((v) => +v.toFixed(2)).join("/"), over, +time.toFixed(1), Math.round(temp), helper, broke] }
    };
  }
});
var TOL = (y) => Math.max(0.38, (y - 4.3) * 0.11);
function makeThermo() {
  const g = new T2.Group(), U = 3.35;
  mesh2(new T2.CapsuleGeometry(0.2, U, 10, 24), flesh2("#ffffff", { gloss: 1 }), 0, 0.05, 0, g);
  mesh2(new T2.SphereGeometry(0.34, 30, 22), flesh2("#ff4a3d", { gloss: 1.2, glow: 0.2 }), 0, -1.85, 0, g);
  const b = mesh2(new T2.CylinderGeometry(0.1, 0.1, 1, 20).translate(0, 0.5, 0), flesh2("#ff4a3d", { gloss: 1, glow: 0.25 }), 0, -1.7, 0.14, g), m = mesh2(new T2.BoxGeometry(0.5, 0.05, 0.06), flesh2("#ff9a1e", { glow: 0.2 }), 0, -1.6 + U * (60 - 20) / 75, 0.22, g), h = halo2("#ff8a5a", 2.4, 0.5, 5);
  h.position.y = -1.8;
  g.add(h);
  void m;
  return { g, set(k, t) {
    b.scale.y = 0.12 + k * U;
    h.power(k * (0.6 + 0.1 * Math.sin(t * 9)));
  } };
}
export {
  inside_lab_default as default
};
