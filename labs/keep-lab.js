// app/labs/keep-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp3, mix as mix2, damp as damp2, ease as ease2, store } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet } from "../core/scene.js";
import { playSet, bench } from "../core/play.js";
import { makeMat, makeTray } from "../core/bot.js";
import { write as write2, mesh as mesh2 } from "../core/kit.js";
import { tr } from "../core/i18n.js";

// app/core/keeper.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, box, print, write } from "../core/kit.js";
import { NZ, heroU, heroEND, halo } from "../core/hero.js";
import { ROOM } from "../core/stage.js";
import { lathe } from "../core/play.js";
import { painted } from "../core/bot.js";
import { HEAD as DIR, DATA } from "../assets/keeper-mesh.js";
var PEARL = "#e9eef6";
var LEAF = "#4fa83a";
var CORAL = "#f2330f";
var INK = "#20242e";
var MINT = "#19d3b6";
var pm = (o) => new T.MeshPhysicalMaterial(o);
var vc = (o) => pm({ vertexColors: true, ...o });
var STEEL = (c = "#b9c2ce") => pm({ color: c, metalness: 1, roughness: 0.27, envMapIntensity: 1.5 });
var WHITE = () => pm({ color: PEARL, roughness: 0.36, clearcoat: 0.9, clearcoatRoughness: 0.1 });
var GLASS = (o = {}) => pm({ color: "#eaf7ff", transparent: true, opacity: 0.17, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.7, depthWrite: false, ...o });
var BUF = null;
var GEO = {};
function part(k) {
  if (GEO[k]) return GEO[k];
  if (!BUF) {
    const s = atob(DATA), u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    BUF = u.buffer;
  }
  const h = DIR[k], g = new T.BufferGeometry(), q = new Uint16Array(BUF, h.o, h.v * 3), n = h.v * 6, ix = new Uint16Array(BUF, h.o + n, h.t * 3), nn = new Int8Array(BUF, h.o + n + h.t * 6, h.v * 3), ao = new Uint8Array(BUF, h.o + n + h.t * 6 + h.v * 3, h.v), P = new Float32Array(h.v * 3), N2 = new Float32Array(h.v * 3), C = new Float32Array(h.v * 3), top = [...ao].sort((a, b) => a - b)[h.v * 0.72 | 0] / 255 || 1;
  for (let i = 0; i < h.v; i++) {
    for (let j = 0; j < 3; j++) {
      P[i * 3 + j] = h.lo[j] + q[i * 3 + j] / 65535 * h.s[j];
      N2[i * 3 + j] = nn[i * 3 + j] / 127;
    }
    const a = Math.min(1, ao[i] / 255 / top);
    C[i * 3] = mix(0.16, 1, a);
    C[i * 3 + 1] = mix(0.12, 1, a);
    C[i * 3 + 2] = mix(0.15, 1, a);
  }
  g.setAttribute("position", new T.BufferAttribute(P, 3));
  g.setAttribute("normal", new T.BufferAttribute(N2, 3));
  g.setAttribute("color", new T.BufferAttribute(C, 3));
  g.setIndex(new T.BufferAttribute(ix, 1));
  return GEO[k] = g;
}
function makeWater(parent, r, h, hex = "#1489e0") {
  const g = new T.Group();
  parent?.add(g);
  const U = { ...heroU(), c: { value: new T.Color(hex) }, d: { value: new T.Color("#063f8c") } }, vs = "varying vec3 n,wp,op;void main(){op=position;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}";
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: vs, fragmentShader: `varying vec3 n,wp,op;uniform vec3 c,d,L;uniform float t;${ROOM}${NZ}void main(){vec3 N=normalize(n),E=normalize(cameraPosition-wp);float q=clamp(dot(N,E),0.,1.),f=1.-q;vec2 p=op.xy*2.4+vec2(op.z*.7,-t*.05);float w=smoothstep(.45,1.,1.-clamp(abs(nz(p*.8+t*.10).x-nz(p*.9+5.-t*.09).x)*2.6,0.,1.))*.45;vec3 o=mix(d,c,smoothstep(-.1,1.,q*.75+.35*(op.y/${h.toFixed(2)}+.5)));o*=.62+.5*lum*max(0.,dot(N,L)*.5+.5);o+=c*w*.55+vec3(.7,.95,1.)*w*.22;o+=roomAt(refract(-E,N,.75),4.)*.10+panes(reflect(-E,N),.06)*lum*.12;o+=vec3(.6,.9,1.)*pow(f,3.)*.25;gl_FragColor=vec4(o,.90);${heroEND}}` }), b = mesh(new T.CylinderGeometry(r, r, 1, 56, 1, true).translate(0, 0.5, 0), m, 0, 0, 0, g), s = mesh(new T.CircleGeometry(r, 56).rotateX(-Math.PI / 2), pm({ color: "#6fcbff", transparent: true, opacity: 0.82, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.4 }), 0, 0, 0, g);
  b.castShadow = s.castShadow = false;
  b.renderOrder = 2;
  s.renderOrder = 3;
  let k = 1;
  return { g, set(v) {
    k = clamp(v, 2e-3, 1);
    b.scale.y = k * h;
    s.position.y = k * h;
    g.visible = v > 4e-3;
  }, get v() {
    return k;
  } };
}
var F5 = { happy: ["00000", "01010", "00000", "10001", "01110"], sad: ["00000", "01010", "00000", "01110", "10001"], ok: ["00000", "01010", "00000", "11111", "00000"], drop: ["00100", "00100", "01110", "11111", "01110"], sleep: ["00000", "11011", "00000", "01110", "00000"], heart: ["01010", "11111", "11111", "01110", "00100"], sun: ["10101", "01110", "11111", "01110", "10101"], alarm: ["00100", "00100", "00100", "00000", "00100"], off: ["00000", "00000", "00000", "00000", "00000"] };
function makeBoard5(parent, s = 1) {
  const g = new T.Group();
  parent?.add(g);
  g.scale.setScalar(s);
  const gold = STEEL("#f1bb45");
  mesh(box(0.86, 0.7, 0.035, 0.05), pm({ color: "#123f52", roughness: 0.38, clearcoat: 0.8 }), 0, 0, 0, g);
  const pr = mesh(new T.PlaneGeometry(0.84, 0.68), pm({ transparent: true, roughness: 0.4, clearcoat: 0.6, map: print(840, 680, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = "#1d6a7f";
    x.lineWidth = 5;
    for (let i = 0; i < 9; i++) {
      x.beginPath();
      const y = 60 + i * 26;
      x.moveTo(30, y);
      x.lineTo(120 + i % 3 * 14, y);
      x.lineTo(160 + i % 3 * 14, y + 34);
      x.stroke();
      x.beginPath();
      x.moveTo(w - 30, y + 14);
      x.lineTo(w - 120 - i % 2 * 18, y + 14);
      x.lineTo(w - 154 - i % 2 * 18, y + 48);
      x.stroke();
    }
    x.fillStyle = "rgba(6,10,20,.90)";
    x.beginPath();
    x.roundRect(w / 2 - 275, h / 2 - 306, 550, 500, 40);
    x.fill();
  }) }), 0, 0, 0.0185, g);
  pr.castShadow = false;
  const L = [];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
    const m = new T.MeshBasicMaterial({ color: "#2a3850", toneMapped: false }), o = mesh(box(0.062, 0.07, 0.02, 0.012), m, (i - 2) * 0.103, 0.055 + (2 - j) * 0.097, 0.03, g), hl = halo("#ff3a18", 0.3, 0.8, 8);
    o.castShadow = false;
    hl.position.set((i - 2) * 0.103, 0.055 + (2 - j) * 0.097, 0.05);
    g.add(hl);
    L.push({ m, hl, k: 0 });
  }
  for (const s2 of [-1, 1]) {
    mesh(box(0.11, 0.11, 0.03, 0.02), pm({ color: "#c3cad6", metalness: 0.8, roughness: 0.35 }), s2 * 0.355, 0.05, 0.025, g);
    mesh(new T.CylinderGeometry(0.036, 0.036, 0.035, 26).rotateX(Math.PI / 2), pm({ color: INK, roughness: 0.5 }), s2 * 0.355, 0.05, 0.045, g);
  }
  for (let i = 0; i < 5; i++) {
    mesh(box(0.095, 0.1, 0.04, 0.01), gold, (i - 2) * 0.165, -0.295, 2e-3, g);
  }
  let now = "off", bl = 2;
  return { g, show(f) {
    now = f;
  }, tick(f) {
    bl -= f;
    if (bl < 0) bl = 2 + Math.random() * 3;
    const P = F5[now] || F5.off, shut = bl < 0.14 && (now === "happy" || now === "sad" || now === "ok");
    for (let i = 0; i < 25; i++) {
      const on = P[i / 5 | 0][i % 5] === "1" && !(shut && (i / 5 | 0) === 1) ? 1 : 0, l = L[i];
      l.k += (on - l.k) * damp(22, f);
      l.m.color.set("#2a3850").lerp(HOT, l.k);
      l.hl.power(l.k);
    }
  } };
}
var HOT = new T.Color("#ff7a52");
function makeKeeper(parent) {
  const g = new T.Group(), M = { shell: painted({ color: PEARL, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.07 }), soft: painted({ color: CORAL, roughness: 0.5, clearcoat: 0.2 }), dark: vc({ color: INK, roughness: 0.6 }) }, st = STEEL();
  parent?.add(g);
  const P = (k, m, p = g, x = 0, y = 0, z = 0) => mesh(part(k), m, x, y, z, p);
  P("base", M.shell);
  P("sole", M.soft);
  const tank = new T.Group();
  tank.position.y = 0.36;
  g.add(tank);
  mesh(lathe([[0, 0], [0.57, 0], [0.585, 0.02], [0.585, 1.02], [0.57, 1.05], [0, 1.05]].slice(1, 5), 72), GLASS({ side: T.DoubleSide }), 0, 0, 0, tank).castShadow = false;
  tank.children[0].renderOrder = 6;
  const water = makeWater(tank, 0.555, 1);
  water.set(0.8);
  mesh(new T.TorusGeometry(0.6, 0.045, 18, 80).rotateX(Math.PI / 2), st, 0, 0.01, 0, tank);
  const lev = mesh(new T.CylinderGeometry(0.589, 0.589, 0.9, 72, 1, true, -0.3, 0.34), pm({ transparent: true, depthWrite: false, roughness: 0.4, map: print(200, 520, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = "rgba(255,255,255,.92)";
    for (let i = 0; i <= 10; i++) x.fillRect(16, h - 14 - i * (h - 28) / 10, i % 5 ? 46 : 84, i % 5 ? 5 : 9);
  }) }), 0, 0.52, 0, tank);
  lev.castShadow = false;
  lev.renderOrder = 7;
  const pump = new T.Group();
  tank.add(pump);
  mesh(new T.CylinderGeometry(0.13, 0.15, 0.24, 32), M.dark.clone(), 0.12, 0.14, -0.05, pump).material.vertexColors = false;
  mesh(new T.CylinderGeometry(0.028, 0.028, 0.95, 14), GLASS({ opacity: 0.4 }), 0.12, 0.7, -0.05, pump);
  const top = new T.Group();
  top.position.y = 1.36;
  g.add(top);
  const lid = mesh(lathe([[0, 1], [0.6, 1], [0.665, 1.03], [0.675, 1.09], [0.64, 1.15], [0.44, 1.2], [0, 1.22]], 80), M.shell, 0, -1, 0, top);
  white(lid.geometry);
  mesh(new T.TorusGeometry(0.655, 0.028, 14, 80).rotateX(Math.PI / 2), M.soft.clone(), 0, 0.03, 0, top).material = pm({ color: CORAL, roughness: 0.45, clearcoat: 0.4 });
  const neck = mesh(new T.CylinderGeometry(0.17, 0.22, 0.2, 36), pm({ color: INK, roughness: 0.6 }), 0, 0.26, 0, top), head = new T.Group();
  void neck;
  head.position.y = 0.84;
  top.add(head);
  P("head", M.shell, head);
  mesh(box(0.96, 0.78, 0.05, 0.16), pm({ color: "#0a0f1c", roughness: 0.3, clearcoat: 0.8 }), 0, 0.02, 0.365, head);
  const bd = makeBoard5(head, 0.98);
  bd.g.position.set(0, 0.02, 0.405);
  for (const s of [-1, 1]) {
    mesh(new T.CylinderGeometry(0.165, 0.185, 0.1, 44).rotateZ(Math.PI / 2), pm({ color: CORAL, roughness: 0.45, clearcoat: 0.4 }), s * 0.765, -0.02, -0.02, head);
    mesh(new T.CylinderGeometry(0.085, 0.085, 0.13, 34).rotateZ(Math.PI / 2), st, s * 0.775, -0.02, -0.02, head);
  }
  const sprout = new T.Group();
  sprout.position.set(0, 0.6, -0.02);
  head.add(sprout);
  mesh(new T.CylinderGeometry(0.115, 0.125, 0.1, 36), pm({ color: INK, roughness: 0.6 }), 0, 0.02, 0, sprout);
  const lf = [-1, 1].map((s) => {
    const l = makeLeaf(0.52, 0.21, { hex: "#58c04a" });
    l.g.position.y = 0.05;
    l.g.rotation.y = s > 0 ? 0 : Math.PI;
    l.shape(1.05, 1.5);
    l.g.rotation.x = 0.35;
    sprout.add(l.g);
    return l;
  });
  const arms = [-1, 1].map((s) => {
    const a = new T.Group(), b = new T.Group();
    a.position.set(s * 0.6, 0.06, 0.1);
    a.scale.x = -s;
    top.add(a);
    a.add(b);
    for (const [k, m] of [["arm", M.shell], ["cuff", M.dark], ["mitt", M.soft]]) P(k, m, b);
    return b;
  });
  let ly = 0, sad = 0, sk = 0;
  return { g, M, head, top, pump, tank, water, board: bd, arms, sprout, face(f) {
    bd.show(f);
    sad = f === "sad" ? 1 : 0;
  }, tick(f, t) {
    bd.tick(f);
    sk += (sad - sk) * damp(5, f);
    arms.forEach((a, i) => {
      a.rotation.z = mix(0.12 + 0.05 * Math.sin(t * 2 + i), 0.95, sk);
    });
    head.rotation.x = 0.16 * sk;
    head.rotation.z = Math.sin(t * 1.2) * 0.025;
    head.rotation.y += (ly - head.rotation.y) * damp(4, f);
    lf.forEach((l, i) => l.g.rotation.z = (i ? -1 : 1) * (Math.sin(t * 2.1) * 0.06 - sk * 0.5));
    for (const k of ["shell", "soft"]) M[k].flow(f);
  }, look(a) {
    ly = a;
  } };
}
var white = (g) => {
  g.setAttribute("color", new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
  return g;
};
var leafTex = {};
function leafMap(hex) {
  return leafTex[hex] ||= print(256, 512, (x, w, h) => {
    const c = new T.Color(hex), hx = (l, s = 0) => {
      const q = {};
      c.getHSL(q);
      return "#" + new T.Color().setHSL(q.h + s, q.s, clamp(q.l + l, 0, 1)).getHexString();
    };
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, hx(-0.045));
    g.addColorStop(0.46, hx(0.035));
    g.addColorStop(0.54, hx(0.045));
    g.addColorStop(1, hx(-0.03));
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) {
      x.fillStyle = `rgba(${Math.random() > 0.5 ? "255,255,190" : "10,50,10"},.05)`;
      x.beginPath();
      x.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 7, 3 + Math.random() * 6, 0, 0, 7);
      x.fill();
    }
    x.strokeStyle = hx(0.17, -0.02);
    x.lineCap = "round";
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(w / 2, h);
    x.lineTo(w / 2, 6);
    x.stroke();
    for (let i = 0; i < 9; i++) {
      const y = h * 0.95 - i * h * 0.097;
      for (const s of [-1, 1]) {
        x.lineWidth = 4 - i * 0.25;
        x.beginPath();
        x.moveTo(w / 2, y);
        x.quadraticCurveTo(w / 2 + s * w * 0.22, y - 34, w / 2 + s * w * 0.47, y - 92);
        x.stroke();
        x.lineWidth = 1.4;
        for (let k = 1; k < 5; k++) {
          const u = k / 5;
          x.beginPath();
          x.moveTo(w / 2 + s * w * 0.45 * u, y - 92 * u * u);
          x.lineTo(w / 2 + s * w * (0.45 * u + 0.02), y - 92 * u * u - 40);
          x.stroke();
        }
      }
    }
  });
}
var leafMat = (hex, o = {}) => {
  const U = { dry: { value: 0 }, sipk: { value: 0 } }, m = pm({ map: leafMap(hex), bumpMap: leafMap(hex), bumpScale: 1.2, roughness: 0.52, clearcoat: 0.25, clearcoatRoughness: 0.4, side: T.DoubleSide, ...o });
  m.userData.U = U;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 lu;").replace("#include <begin_vertex>", "#include <begin_vertex>\nlu=uv;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 lu;uniform float dry;").replace("#include <map_fragment>", "#include <map_fragment>\nfloat eg=max(abs(lu.x-.5)*2.,lu.y);vec3 yl=vec3(.62,.50,.10),br=vec3(.30,.17,.06);diffuseColor.rgb=mix(diffuseColor.rgb,yl,dry*.62*smoothstep(-.1,.9,eg+dry*.4));diffuseColor.rgb=mix(diffuseColor.rgb,br,smoothstep(.72,1.05,eg+dry*.42)*smoothstep(.45,1.,dry));").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*diffuseColor.rgb*vec3(1.1,1.35,.5)*.55*(1.-dry*.6);");
  };
  m.customProgramCacheKey = () => "leaf";
  return m;
};
function makeLeaf(len, wid, { hex = LEAF, heart = 1 } = {}) {
  const NU = 14, NV = 8, geo = new T.PlaneGeometry(1, 1, NV, NU), p = geo.attributes.position, m = leafMat(hex), g = new T.Group(), o = mesh(geo, m, 0, 0, 0, g);
  let was = "";
  const w = (u) => wid * (heart ? Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.62)) * (1 - 0.3 * u) * 1.12 : Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.75));
  return { g, m, shape(up, drop, curl = 0) {
    const key = up.toFixed(2) + drop.toFixed(2) + curl.toFixed(2);
    if (key === was) return;
    was = key;
    let x = 0, y = 0, a = up;
    const X = [], Y = [], A = [];
    for (let j = 0; j <= NU; j++) {
      X.push(x);
      Y.push(y);
      A.push(a);
      const d = len / NU;
      x += Math.cos(a) * d;
      y += Math.sin(a) * d;
      a -= drop / NU * (1.35 - 0.5 * j / NU);
    }
    for (let j = 0; j <= NU; j++) for (let i = 0; i <= NV; i++) {
      const u = 1 - j / NU, k = Math.round(u * NU), v = i / NV * 2 - 1, hw = w(u), an = Math.abs(v) * (0.34 + curl * 1.5), zz = Math.sign(v) * hw * Math.sin(an) / (0.34 + curl * 1.5 || 1) * 1.02, lift = hw * (1 - Math.cos(an)) * 0.9 + 0.018 * wid * 4 * Math.sin(u * 16 + v * 2) * Math.abs(v);
      p.setXYZ(j * (NV + 1) + i, X[k] - Math.sin(A[k]) * lift, Y[k] + Math.cos(A[k]) * lift, zz);
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  }, dry(k) {
    m.userData.U.dry.value = k;
  } };
}
function makeSunflower(parent, { h = 2.75 } = {}) {
  const g = new T.Group();
  parent?.add(g);
  const stemM = pm({ color: "#6fae3f", roughness: 0.6, clearcoat: 0.15 }), pts = [...Array(9)].map(() => V()), curve = new T.CatmullRomCurve3(pts);
  let stem = null, was = -1;
  const L = [[0.16, 0.35, 1.25, 0.58], [0.24, 3.45, 1.3, 0.6], [0.36, 5.5, 1.1, 0.52], [0.44, 2.75, 1.18, 0.55], [0.54, 0.1, 1.05, 0.48], [0.62, 3.9, 1, 0.46], [0.72, 5.9, 0.82, 0.37], [0.78, 2.9, 0.8, 0.36]].map(([u, a, len, w]) => {
    const l = makeLeaf(len, w), s = new T.Group(), q = mesh(new T.CylinderGeometry(0.024, 0.03, 1, 10).translate(0, 0.5, 0), stemM, 0, 0, 0, s);
    s.add(l.g);
    g.add(s);
    s.rotation.y = a;
    return { l, s, q, u, a, len };
  });
  const head = new T.Group(), disc = new T.Group();
  g.add(head);
  head.add(disc);
  const back = mesh(lathe([[0, -0.2], [0.16, -0.18], [0.36, -0.06], [0.44, 0.03], [0.4, 0.06], [0, 0.06]], 48).rotateX(Math.PI / 2), pm({ color: "#5d9a37", roughness: 0.6 }), 0, 0, 0, disc);
  void back;
  mesh(new T.SphereGeometry(0.43, 48, 24, 0, 6.2832, 0, 1.2).rotateX(Math.PI / 2).scale(1, 1, 0.42), pm({ color: "#5a3212", roughness: 0.8 }), 0, 0, -0.02, disc);
  const N2 = 340, sd = new T.InstancedMesh(new T.ConeGeometry(0.022, 0.06, 6).rotateX(Math.PI / 2), pm({ roughness: 0.6 }), N2), M4 = new T.Matrix4(), q4 = new T.Quaternion(), c4 = new T.Color();
  for (let i = 0; i < N2; i++) {
    const r = 0.405 * Math.sqrt((i + 0.5) / N2), a = i * 2.39996, z = 0.165 * Math.sqrt(Math.max(0, 1 - (r / 0.46) ** 2));
    M4.compose(V(Math.cos(a) * r, Math.sin(a) * r, z), q4.setFromEuler(new T.Euler(-Math.sin(a) * r * 1.2, Math.cos(a) * r * 1.2, 0)), V(1, 1, 1).multiplyScalar(0.75 + 0.5 * r / 0.4));
    sd.setMatrixAt(i, M4);
    sd.setColorAt(i, c4.set(r < 0.13 ? "#8a9a35" : r < 0.25 ? "#7a4a18" : r < 0.34 ? "#b06a14" : "#f0a81c"));
  }
  sd.castShadow = false;
  disc.add(sd);
  const petal = (() => {
    const u8 = new T.PlaneGeometry(1, 1, 5, 9), p = u8.attributes.position, C = [];
    for (let i = 0; i < p.count; i++) {
      const v = p.getX(i) * 2, u = p.getY(i) + 0.5, w = 0.105 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.72)), 0.8) + 0.012 * (1 - u);
      p.setXYZ(i, v * w, u * 0.6, 0.1 * Math.sin(u * 2.6) - 0.05 * v * v * (1 - u * 0.4) + 6e-3 * Math.sin(v * 9));
      const c = new T.Color("#ff9a00").lerp(new T.Color("#ffd52b"), smooth(u * 1.3));
      C.push(c.r, c.g, c.b);
    }
    u8.setAttribute("color", new T.Float32BufferAttribute(C, 3));
    u8.computeVertexNormals();
    return u8;
  })(), pmat = vc({ roughness: 0.5, side: T.DoubleSide, sheen: 0.4, sheenColor: new T.Color("#fff0a0"), emissive: "#ff9500", emissiveIntensity: 0.1 }), rings = [[20, 0.37, 0.03, 1, 0], [19, 0.35, 0.07, 0.86, 0.5]], pe = rings.map(([n]) => {
    const m = new T.InstancedMesh(petal, pmat, n);
    m.castShadow = true;
    disc.add(m);
    return m;
  }), e = new T.Euler();
  const TILT = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.42), YAX = V(0, 1, 0);
  const F = { g, head, set(w, dry = 0, t = 0) {
    const sway = calm ? 0 : Math.sin(t * 0.9) * 0.018;
    const key = w * 100 + sway * 900;
    if (Math.abs(key - was) > 0.4) {
      was = key;
      let x = 0, y = 0, z = 0;
      for (let i = 0; i < 9; i++) {
        const u = i / 8, bend = 0.04 + sway * 2.2 + (0.14 + 2.45 * ease(w)) * Math.pow(u, 2.5);
        pts[i].set(x, y, z);
        const d = h / 8;
        x += Math.sin(bend) * d * 0.5 + 0.014 * Math.sin(u * 5);
        y += Math.cos(bend) * d;
        z += Math.sin(bend) * d * 0.86;
      }
      stem?.geometry.dispose();
      const geo = new T.TubeGeometry(curve, 30, 0.062, 12);
      if (stem) stem.geometry = geo;
      else stem = mesh(geo, stemM, 0, 0, 0, g);
      const tp = pts[8], di = curve.getTangent(1);
      head.position.copy(tp);
      void di;
      head.rotation.set(mix(-0.2, 1.2, ease(w)) + sway, 0.16, -0.05 - 0.25 * w);
      disc.position.set(0, 0.03, 0.16);
      for (const q of L) {
        const c = curve.getPoint(q.u), up = mix(0.62, -1.05, ease(clamp(w * 1.25 - q.u * 0.15, 0, 1))), pl = 0.26;
        q.s.position.copy(c);
        q.s.quaternion.copy(TILT).multiply(q4.setFromAxisAngle(YAX, q.a));
        q.q.scale.y = pl;
        q.q.rotation.z = up - Math.PI / 2;
        q.l.g.position.set(Math.cos(up) * pl, Math.sin(up) * pl, 0);
        q.l.shape(up - 0.12, mix(0.95, 1.25, w), w * 0.55);
        q.l.dry(dry);
      }
      rings.forEach(([n, r, z2, s, o], k) => {
        for (let i = 0; i < n; i++) {
          const a = (i + o) / n * 6.2832 + Math.sin(i * 7.7) * 0.05, fold = -0.12 + 0.1 * Math.sin(i * 3.1) + k * 0.22 + w * 1.1;
          e.set(fold, 0, a - Math.PI / 2, "ZYX");
          M4.compose(V(Math.cos(a) * r, Math.sin(a) * r, z2), q4.setFromEuler(e), V(s, s * (1 - 0.15 * w), s));
          pe[k].setMatrixAt(i, M4);
        }
        pe[k].instanceMatrix.needsUpdate = true;
      });
      stemM.color.set("#6fae3f").lerp(c4.set("#a8953a"), dry * 0.7);
      pmat.color.set("#ffffff").lerp(c4.set("#c08a3a"), dry * 0.8);
    }
  } };
  F.set(0);
  return F;
}
var smooth = (x) => {
  x = clamp(x, 0, 1);
  return x * x * (3 - 2 * x);
};
function makePot(parent, R = 1.16, H = 1.72) {
  const g = new T.Group();
  parent?.add(g);
  const wh = WHITE(), co = pm({ color: CORAL, roughness: 0.45, clearcoat: 0.5 }), r = (y) => R * (0.8 + 0.2 * y / H);
  mesh(lathe([[0, 0], [1.12, 0], [1.22, 0.04], [1.27, 0.17], [1.21, 0.19], [1.1, 0.1], [0, 0.1]], 96), co, 0, 0, 0, g);
  const wet = { value: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3] }, puddle = { value: 0 }, sip = { value: 0 }, U = { ...heroU(), wet, puddle, sip };
  const SOIL = `uniform float wet[6];uniform float t,puddle;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float wat(float y){float k=clamp(y,0.,1.)*5.;float a=wet[0];for(int i=0;i<5;i++){float f=float(i);a=mix(a,wet[i+1],clamp(k-f,0.,1.));}return a;}
vec3 soil(vec2 p,float y,out float w){vec4 n=nz(p*3.1),m=nz(p*8.7+3.),q=nz(p*21.);w=clamp(wat(y+(n.x-.5)*.20)+(m.y-.5)*.16,0.,1.);float k=smoothstep(.07,.40,w);vec3 dry=mix(vec3(.25,.145,.072),vec3(.36,.225,.12),m.x),we=mix(vec3(.062,.030,.015),vec3(.125,.066,.034),m.x);vec3 c=mix(dry,we,k);c*=.70+.55*q.x;c*=.80+.40*smoothstep(.30,.62,n.z);
vec2 gp=p*5.2,gi=floor(gp);float h=hh(gi);vec2 gf=fract(gp)-.5-(vec2(hh(gi+3.),hh(gi+7.))-.5)*.5;float s=length(gf*vec2(1.,1.25));float pr=.10+.16*hh(gi+11.);if(h>.62){float d=smoothstep(pr,pr-.05,s);vec3 pc=mix(vec3(.62,.56,.50),vec3(.44,.36,.30),hh(gi+5.))*mix(1.,.62,k);pc*=.72+.5*smoothstep(.12,-.12,gf.y*-1.+gf.x*.4);c=mix(c,pc,d);c*=1.-.35*smoothstep(pr+.07,pr,s)*(1.-d);}
c+=vec3(.006,.016,.030)*smoothstep(.42,.5,w)*(.6+.4*sin(p.y*9.+t*2.));return c;}`, vs = "varying vec3 n,wp,op;varying vec2 u;void main(){op=position;u=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}";
  const top = H - 0.2, sm = new T.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: `varying vec3 n,wp,op;varying vec2 u;uniform vec3 L;${ROOM}${NZ}${SOIL}void main(){vec3 N=normalize(n);float w;vec2 p=vec2((atan(op.x,op.z)+3.3)*1.15,op.y);vec3 c=soil(p,(op.y-.12)/${(top - 0.12).toFixed(3)},w);float l=clamp(dot(N,L)*.6+.45,0.,1.);c*=lum*(.42+.80*l);vec3 E=normalize(cameraPosition-wp);c+=roomAt(reflect(-E,N),3.)*.05*w;gl_FragColor=vec4(c,1.);${heroEND}}` }), body = mesh(new T.CylinderGeometry(r(top) - 0.05, r(0.12) - 0.05, top - 0.12, 72, 1, true).translate(0, (top + 0.12) / 2, 0), sm, 0, 0, 0, g);
  body.castShadow = true;
  const tg = new T.CircleGeometry(r(top) - 0.05, 64, 0, 6.2832);
  {
    const q = new T.RingGeometry(1e-3, r(top) - 0.05, 64, 14).rotateX(-Math.PI / 2), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z) / R;
      p.setY(i, (0.045 * Math.sin(x * 7 + z * 3) + 0.035 * Math.sin(z * 9 - x * 4) + 0.08 * (1 - d * d)) * (1 - d ** 6));
    }
    q.computeVertexNormals();
    const m = mesh(q, new T.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: `varying vec3 n,wp,op;varying vec2 u;uniform vec3 L;${ROOM}${NZ}${SOIL}void main(){vec3 N=normalize(n);vec4 b=nz(op.xz*9.);N=normalize(N+vec3(b.x-.5,0.,b.y-.5)*.7);float w;vec3 c=soil(op.xz*1.25,1.,w);float l=clamp(dot(N,L)*.75+.35,0.,1.);c*=lum*(.40+.95*l);vec3 E=normalize(cameraPosition-wp),r=reflect(-E,vec3(0.,1.,0.));float f=pow(1.-max(E.y,0.),2.);float pd=smoothstep(.0,.04,puddle*.13-op.y+.0);c=mix(c,c*vec3(.45,.6,.72)+roomAt(r,2.)*(.25+.5*f),pd*step(.02,puddle)*.85);c+=roomAt(r,4.)*.035*smoothstep(.36,.5,w);gl_FragColor=vec4(c,1.);${heroEND}}` }), 0, top, 0, g);
    m.receiveShadow = false;
    m.castShadow = false;
  }
  void tg;
  const gl = mesh(lathe([[r(0) - 0.02, 0.1], [r(H) - 0.02, H]], 96), GLASS({ opacity: 0.15 }), 0, 0, 0, g);
  gl.castShadow = false;
  gl.renderOrder = 7;
  mesh(lathe([[R - 0.05, H - 0.1], [R + 0.02, H - 0.12], [R + 0.11, H - 0.06], [R + 0.13, H + 0.04], [R + 0.08, H + 0.11], [R + 0.01, H + 0.1], [R - 0.05, H + 0.02], [R - 0.05, H - 0.1]], 110), wh, 0, 0, 0, g);
  mesh(lathe([[r(0) - 0.1, 0.08], [r(0) + 0.05, 0.08], [r(0.2) + 0.06, 0.16], [r(0.24) + 0.04, 0.24], [r(0.24) - 0.02, 0.25]], 100), wh, 0, 0, 0, g);
  const rm = pm({ color: "#d9c39a", roughness: 0.8, emissive: "#5fc8ff", emissiveIntensity: 0 }), roots = [];
  let sd = 7;
  const rnd = () => {
    sd = sd * 16807 % 2147483647;
    return sd / 2147483647;
  };
  for (let k = 0; k < 6; k++) {
    const P = [];
    let a = -1 + k * 0.4 + (rnd() - 0.5) * 0.2, y = top - 0.06;
    const n = 9 + (rnd() * 5 | 0);
    a += (rnd() - 0.5) * 0.3;
    for (let i = 0; i < n; i++) {
      const q = i / (n - 1), rr = mix(0.12, r(y) - 0.035, smooth(q * 3.2));
      P.push(V(Math.sin(a) * rr, y, Math.cos(a) * rr));
      y -= 0.055 + rnd() * 0.1;
      a += (rnd() - 0.5) * 0.32;
      if (y < 0.2) break;
    }
    if (P.length > 3) {
      const m = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 34, 0.015 - k * 1e-3, 6), rm, 0, 0, 0, g);
      m.castShadow = false;
      roots.push(m);
      for (let j = 2; j < P.length - 1; j += 3) {
        const b = P[j], s = rnd() > 0.5 ? 1 : -1, a0 = Math.atan2(b.x, b.z), Q = [0, 1, 2, 3].map((i) => {
          const aa = a0 + s * i * 0.055, yy = b.y - i * 0.05 - rnd() * 0.02;
          return V(Math.sin(aa) * (r(yy) - 0.035), yy, Math.cos(aa) * (r(yy) - 0.035));
        });
        mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Q), 10, 85e-4, 5), rm, 0, 0, 0, g).castShadow = false;
      }
    }
  }
  return { g, R, H, top, wet: wet.value, set(a, p = 0) {
    for (let i = 0; i < 6; i++) wet.value[i] = a[i];
    puddle.value = p;
  }, sip(k) {
    rm.emissiveIntensity = k * 0.5;
  } };
}
function makeCalendar(parent) {
  const g = new T.Group();
  parent?.add(g);
  const wd = pm({ color: "#c78d53", roughness: 0.5, clearcoat: 0.4 });
  mesh(box(1.5, 0.14, 0.62, 0.06), wd, 0, 0.07, 0, g);
  mesh(box(1.42, 1.38, 0.1, 0.07), WHITE(), 0, 0.82, -0.02, g).rotation.x = -0.1;
  let d = 0;
  const draw = (x, w, h) => {
    x.fillStyle = "#ffffff";
    x.fillRect(0, 0, w, h);
    x.fillStyle = CORAL;
    x.fillRect(0, 0, w, h * 0.25);
    x.textAlign = "center";
    x.textBaseline = "middle";
    write(x, "Holidays", w / 2, h * 0.13, 62, "#ffffff", w * 0.9, 800);
    write(x, d ? "Day" : "Start", w / 2, h * 0.37, 46, "#5b6780", w * 0.8, 700);
    write(x, d ? String(d) : "14", w / 2, h * 0.67, 230, "#24304a", w * 0.9, 800);
  }, t = print(512, 500, draw), p = mesh(new T.PlaneGeometry(1.28, 1.25), pm({ map: t, roughness: 0.6 }), 0, 0.825, 0.034, g);
  p.rotation.x = -0.1;
  p.castShadow = false;
  for (const s of [-1, 1]) mesh(new T.TorusGeometry(0.09, 0.02, 10, 26), STEEL(), s * 0.38, 1.5, -0.08, g).rotation.y = Math.PI / 2;
  return { g, day(n) {
    if (n === d) return;
    d = n;
    draw(t.image.getContext("2d"), 512, 500);
    t.needsUpdate = true;
  } };
}
var WIRE = { nailA: "#ffb000", nailB: "#1f7dff", sig: "#19a463", plus: "#f0281e", minus: "#20242e" };
function makeFlex(parent, { r = 0.072, hex = null } = {}) {
  const g = new T.Group();
  parent?.add(g);
  const E = new T.BufferGeometry(), o = mesh(E, hex ? pm({ color: hex, roughness: 0.5, clearcoat: 0.3 }) : pm({ color: "#a9d8ec", transparent: true, opacity: 0.62, roughness: 0.15, clearcoat: 1, envMapIntensity: 1.2 }), 0, 0, 0, g);
  let w = null, key = "", C = null;
  const U = { ...heroU(), k: { value: 0 } };
  if (!hex) {
    o.renderOrder = 5;
    w = mesh(E, new T.ShaderMaterial({ transparent: true, uniforms: U, vertexShader: "varying vec2 u;varying vec3 n,wp;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `varying vec2 u;varying vec3 n,wp;uniform float t,k;uniform vec3 L;${ROOM}void main(){float s=.5+.5*sin(u.x*60.-t*14.);vec3 c=mix(vec3(.05,.42,.86),vec3(.35,.80,1.),s*.6+.4*max(0.,dot(normalize(n),L)));gl_FragColor=vec4(c*lum,step(u.x,k)*.92);${heroEND}}` }), 0, 0, 0, g);
    w.castShadow = false;
    w.renderOrder = 4;
  }
  return { g, at: (u) => C.getPoint(u), tan: (u) => C.getTangent(u), to(P) {
    const k = P.map((p) => p.map((v) => v.toFixed(2)).join()).join("|");
    if (k === key) return;
    key = k;
    C = new T.CatmullRomCurve3(P.map((p) => V(...p)), false, "centripetal");
    o.geometry.dispose();
    o.geometry = new T.TubeGeometry(C, 70, r, hex ? 9 : 14);
    if (w) {
      w.geometry.dispose();
      w.geometry = new T.TubeGeometry(C, 70, r * 0.68, 10);
    }
  }, flow(v) {
    U.k.value = v;
  } };
}
var makeNozzle = (parent) => mesh(part("nozzle"), vc({ color: CORAL, roughness: 0.45, clearcoat: 0.4 }), 0, 0, 0, parent);
function makePump(parent, s = 1) {
  const g = new T.Group();
  parent?.add(g);
  g.scale.setScalar(s);
  const d = pm({ color: "#20304a", roughness: 0.5, clearcoat: 0.4 });
  mesh(lathe([[0, 0], [0.2, 0], [0.23, 0.03], [0.23, 0.4], [0.2, 0.44], [0, 0.44]], 48), d, 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.24, 0.24, 0.05, 48), pm({ color: CORAL, roughness: 0.45 }), 0, 0.12, 0, g);
  for (let i = 0; i < 5; i++) mesh(box(0.035, 0.16, 0.02, 8e-3), pm({ color: "#0a1120" }), (i - 2) * 0.075, 0.27, 0.225 - Math.abs(i - 2) * 0.017, g);
  mesh(new T.CylinderGeometry(0.075, 0.085, 0.2, 24), d, 0, 0.53, 0, g);
  return g;
}
function makeJug(parent) {
  const g = new T.Group();
  parent?.add(g);
  const b = mesh(lathe([[0, 0], [0.56, 0], [0.6, 0.05], [0.66, 1.35], [0.7, 1.4]], 64), GLASS({ side: T.DoubleSide, opacity: 0.22 }), 0, 0, 0, g);
  b.castShadow = false;
  b.renderOrder = 6;
  const w = makeWater(g, 0.575, 1.15);
  w.g.position.y = 0.04;
  w.set(0.95);
  mesh(new T.TorusGeometry(0.36, 0.075, 14, 40, Math.PI), pm({ color: CORAL, roughness: 0.4, clearcoat: 0.6 }), 0.63, 0.72, 0, g).rotation.z = -Math.PI / 2;
  mesh(new T.TorusGeometry(0.69, 0.035, 12, 64).rotateX(Math.PI / 2), pm({ color: CORAL, roughness: 0.4 }), 0, 1.4, 0, g);
  return { g, water: w };
}
var label = (parent, w, h, px, draw, x, y, z, o = {}) => {
  const m = mesh(new T.PlaneGeometry(w, h), pm({ transparent: true, roughness: 0.5, map: print(px, Math.round(px * h / w), (c, W, H) => {
    c.clearRect(0, 0, W, H);
    c.textAlign = "center";
    c.textBaseline = "middle";
    draw(c, W, H);
  }), ...o }), x, y, z, parent);
  m.castShadow = false;
  return m;
};
var PADS = ["0", "1", "2", "3V", "GND"];
var PADX = (i) => (i - 2) * 0.6;
function makeBigBoard(parent) {
  const g = new T.Group();
  parent?.add(g);
  mesh(box(3.4, 2.8, 0.1, 0.16), pm({ color: "#123f52", roughness: 0.38, clearcoat: 0.8 }), 0, 1.4, 0, g);
  mesh(box(2, 1.72, 0.05, 0.12), pm({ color: "#070c18", roughness: 0.4, clearcoat: 0.5 }), 0, 1.7, 0.045, g);
  const L = [];
  for (let i = 0; i < 25; i++) {
    const x = (i % 5 - 2) * 0.36, y = 1.7 + (2 - (i / 5 | 0)) * 0.31, m = new T.MeshBasicMaterial({ color: "#2a3850", toneMapped: false }), h = halo("#ff3a18", 0.95, 0.8, 8);
    mesh(box(0.2, 0.22, 0.04, 0.03), m, x, y, 0.08, g).castShadow = false;
    h.position.set(x, y, 0.13);
    g.add(h);
    L.push({ m, h, k: 0 });
  }
  const B = ["A", "B"].map((n, i) => {
    const x = (i ? 1 : -1) * 1.34;
    mesh(box(0.5, 0.5, 0.1, 0.06), pm({ color: "#c3cad6", metalness: 0.8, roughness: 0.35 }), x, 1.62, 0.06, g);
    const k = mesh(new T.CylinderGeometry(0.155, 0.155, 0.14, 36).rotateX(Math.PI / 2), pm({ color: INK, roughness: 0.45, clearcoat: 0.5 }), x, 1.62, 0.14, g);
    label(g, 0.5, 0.4, 160, (c, W, H) => {
      c.fillStyle = "#ffffff";
      c.font = "800 92px Rubik,sans-serif";
      c.fillText(n, W / 2, H / 2);
    }, x, 2.14, 0.056);
    return { k, u: 0 };
  }), gold = STEEL("#f1bb45");
  PADS.forEach((n, i) => {
    mesh(box(0.46, 0.62, 0.125, 0.03), gold, PADX(i), 0.32, 0, g);
    label(g, 0.44, 0.34, 200, (c, W, H) => {
      c.fillStyle = "#20242e";
      c.font = `800 ${n.length > 2 ? 78 : 118}px Rubik,sans-serif`;
      c.fillText(n, W / 2, H / 2 + 4);
    }, PADX(i), 0.47, 0.068);
    mesh(new T.CylinderGeometry(0.085, 0.085, 0.13, 28).rotateX(Math.PI / 2), pm({ color: "#0d2c3a", roughness: 0.7 }), PADX(i), 0.17, 2e-3, g);
  });
  let now = "off";
  return { g, show(f) {
    now = f;
  }, press(i) {
    B[i].u = 1;
  }, tick(f) {
    const P = F5[now] || F5.off;
    for (let i = 0; i < 25; i++) {
      const l = L[i];
      l.k += ((P[i / 5 | 0][i % 5] === "1" ? 1 : 0) - l.k) * damp(22, f);
      l.m.color.set("#2a3850").lerp(HOT, l.k);
      l.h.power(l.k);
    }
    for (const b of B) {
      b.u = Math.max(0, b.u - f * 2);
      b.k.position.z = 0.14 - 0.06 * b.u;
    }
  } };
}
function makeClip(parent, hex) {
  const g = new T.Group();
  parent?.add(g);
  const st = STEEL(), c = pm({ color: hex, roughness: 0.45, clearcoat: 0.5 });
  for (const s of [-1, 1]) {
    const a = new T.Group();
    a.position.set(0, -0.3, s * 0.05);
    a.rotation.x = s * 0.13;
    g.add(a);
    mesh(box(0.15, 0.42, 0.035, 0.015), st, 0, 0.12, 0, a);
    for (let i = 0; i < 4; i++) mesh(box(0.15, 0.022, 0.03, 5e-3), st, 0, 0.16 + i * 0.05, -s * 0.025, a);
  }
  mesh(lathe([[0, -0.95], [0.075, -0.95], [0.085, -0.9], [0.135, -0.52], [0.15, -0.36], [0.13, -0.32], [0, -0.32]], 26).scale(1, 1, 0.8), c, 0, 0, 0, g);
  return g;
}
function makeCupSoil(parent) {
  const g = new T.Group();
  parent?.add(g);
  mesh(lathe([[0, 0], [0.52, 0], [0.55, 0.03], [0.7, 0.98], [0.75, 1.02], [0.71, 1.05], [0.64, 0.98], [0.63, 0.84], [0, 0.84]], 72), pm({ color: CORAL, roughness: 0.45, clearcoat: 0.5 }), 0, 0, 0, g);
  mesh(new T.SphereGeometry(0.655, 40, 14, 0, 6.2832, 0, Math.PI / 2).scale(1, 0.16, 1), pm({ color: "#4a2d18", roughness: 1 }), 0, 0.82, 0, g);
  const st = STEEL("#c4ccd8");
  for (const s of [-1, 1]) {
    mesh(new T.CylinderGeometry(0.045, 0.045, 1, 20), st, s * 0.26, 1.38, 0, g);
    mesh(new T.CylinderGeometry(0.12, 0.12, 0.04, 28), st, s * 0.26, 1.89, 0, g);
  }
  return g;
}
function makeSwitch(parent) {
  const g = new T.Group();
  parent?.add(g);
  mesh(box(2.1, 0.16, 1.5, 0.06), pm({ color: "#0d6b52", roughness: 0.45, clearcoat: 0.5 }), 0, 0.1, 0, g);
  mesh(box(0.72, 0.5, 0.62, 0.04), pm({ color: "#1f6fe0", roughness: 0.4, clearcoat: 0.7 }), 0.12, 0.42, -0.25, g);
  mesh(box(0.42, 0.34, 1.1, 0.04), pm({ color: "#1fa463", roughness: 0.5 }), 0.78, 0.34, 0, g);
  for (const z of [-0.3, 0.3]) mesh(new T.CylinderGeometry(0.1, 0.1, 0.02, 24), STEEL(), 0.78, 0.52, z, g);
  const pins = [-0.62, -0.22, 0.18].map((x, i) => mesh(new T.CylinderGeometry(0.03, 0.03, 0.4, 14).rotateX(Math.PI / 2), STEEL("#f1bb45"), x - 0.28, 0.24, 0.82, g));
  void pins;
  label(g, 1.3, 0.3, 420, (c, W, H) => {
    write(c, "Pump switch", W / 2, H / 2, 62, "#ffffff", W * 0.96, 800);
  }, -0.32, 0.186, 0.38).rotation.x = -Math.PI / 2;
  const lm = new T.MeshBasicMaterial({ color: "#3a1b18", toneMapped: false }), l = mesh(new T.SphereGeometry(0.075, 20, 14), lm, -0.62, 0.22, -0.42, g), h = halo("#ff4a2e", 0.7, 0.9, 8);
  l.castShadow = false;
  h.position.set(-0.62, 0.24, -0.4);
  g.add(h);
  let k = 0, on = 0;
  return { g, on(v) {
    on = v ? 1 : 0;
  }, tick(f) {
    k += (on - k) * damp(18, f);
    lm.color.set("#3a1b18").lerp(HOT, k);
    h.power(k);
  } };
}
function makeCells(parent, n, big) {
  const g = new T.Group();
  parent?.add(g);
  const r = big ? 0.2 : 0.145, L = big ? 1.35 : 1.05, W = n * r * 2.12 + 0.14;
  mesh(box(L + 0.22, 0.2, W, 0.05), pm({ color: "#1b2233", roughness: 0.6, clearcoat: 0.3 }), 0, 0.1, 0, g);
  for (let i = 0; i < n; i++) {
    const z = (i - (n - 1) / 2) * r * 2.12, s = i % 2 ? 1 : -1;
    mesh(new T.CylinderGeometry(r, r, L * 0.72, 32).rotateZ(Math.PI / 2), pm({ color: big ? "#ffb000" : "#8a6bff", roughness: 0.35, clearcoat: 0.8 }), -s * L * 0.12, 0.1 + r, z, g);
    mesh(new T.CylinderGeometry(r, r, L * 0.22, 32).rotateZ(Math.PI / 2), pm({ color: "#20242e", roughness: 0.35, clearcoat: 0.8 }), s * L * 0.35, 0.1 + r, z, g);
    mesh(new T.CylinderGeometry(r * 0.36, r * 0.36, 0.06, 20).rotateZ(Math.PI / 2), STEEL(), -s * L * 0.5, 0.1 + r, z, g);
  }
  label(g, big ? 1.1 : 0.9, 0.3, 300, (c, W2, H) => {
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.roundRect(4, 4, W2 - 8, H - 8, 26);
    c.fill();
    write(c, big ? "4.5 volts" : "3 volts", W2 / 2, H / 2, 54, "#20242e", W2 * 0.9, 800);
  }, 0, 0.24 + r, W / 2 + 0.03);
  return g;
}
function makeGlassCup(parent, r = 0.85, h = 1.5) {
  const g = new T.Group();
  parent?.add(g);
  const b = mesh(lathe([[0, 0.03], [r * 0.9, 0.03], [r, 0.1], [r, h], [r + 0.03, h + 0.02]], 64), GLASS({ side: T.DoubleSide, opacity: 0.22 }), 0, 0, 0, g);
  b.castShadow = false;
  b.renderOrder = 6;
  const w = makeWater(g, r - 0.04, h - 0.2);
  w.g.position.y = 0.06;
  w.set(0.86);
  return { g, water: w };
}
function makeCork(parent) {
  const g = new T.Group();
  parent?.add(g);
  mesh(box(0.62, 0.28, 0.34, 0.08), pm({ color: "#c78d53", roughness: 0.8 }), 0, 0.95, 0, g);
  const st = STEEL("#c4ccd8");
  for (const s of [-1, 1]) {
    mesh(new T.CylinderGeometry(0.035, 0.035, 1.05, 18), st, s * 0.17, 0.62, 0, g);
    mesh(new T.CylinderGeometry(0.09, 0.09, 0.035, 24), st, s * 0.17, 1.15, 0, g);
    mesh(new T.ConeGeometry(0.035, 0.12, 18).rotateX(Math.PI), st, s * 0.17, 0.04, 0, g);
  }
  return g;
}
function makeCarton(parent) {
  const g = new T.Group();
  parent?.add(g);
  const m = pm({ color: "#c99763", roughness: 0.85 });
  mesh(box(1.25, 0.95, 0.85, 0.04), m, 0, 0.48, 0, g);
  mesh(box(0.86, 0.66, 0.04, 0.02), pm({ color: "#0a0f1c", roughness: 0.5 }), 0, 0.5, 0.42, g);
  const b = makeBoard5(g, 0.86);
  b.g.position.set(0, 0.5, 0.45);
  b.show("happy");
  return { g, tick: (f) => b.tick(f) };
}
function makeSheet(parent, W, H, draw, px = 1e3) {
  const g = new T.Group();
  parent?.add(g);
  mesh(box(W + 0.22, H + 0.22, 0.16, 0.14), WHITE(), 0, 0, -0.1, g);
  const t = print(px, Math.round(px * H / W), (x, w, h) => {
    x.fillStyle = "#f7f9fd";
    x.fillRect(0, 0, w, h);
    x.textAlign = "center";
    x.textBaseline = "middle";
    draw(x, w, h);
  }), m = mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t, color: "#f3f1ee" }), 0, 0, 1e-3, g);
  m.castShadow = false;
  let key = "";
  return { g, W, H, redraw(k) {
    if (k === key) return;
    key = k;
    const c = t.image, x = c.getContext("2d");
    x.fillStyle = "#f7f9fd";
    x.fillRect(0, 0, c.width, c.height);
    x.textAlign = "center";
    x.textBaseline = "middle";
    draw(x, c.width, c.height);
    t.needsUpdate = true;
  } };
}
function makeBlock(parent, text, hex, w = 2, h = 0.42) {
  const g = new T.Group();
  parent?.add(g);
  mesh(box(w, h, 0.16, 0.07), pm({ color: hex, roughness: 0.4, clearcoat: 0.6 }), 0, 0, 0, g);
  label(g, w * 0.96, h * 0.9, 640, (c, W, H) => write(c, text, W / 2, H / 2 + 2, 74, "#ffffff", W * 0.94, 800), 0, 0, 0.084, { emissive: "#ffffff", emissiveIntensity: 0.15 });
  return g;
}
function makeStream(parent) {
  const m = mesh(new T.CylinderGeometry(0.045, 0.032, 1, 14, 1, true).translate(0, -0.5, 0), pm({ color: "#58bcff", transparent: true, opacity: 0.75, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.6 }), 0, 0, 0, parent);
  m.castShadow = false;
  m.visible = false;
  return { m, set(on, x, y, z, y1) {
    m.visible = !!on;
    if (on) {
      m.position.set(x, y, z);
      m.scale.set(1, Math.max(0.05, y - y1), 1);
    }
  } };
}

// app/labs/keep-physics.js
var N = 6;
var LAYER = 500;
var SAT = 0.5;
var FULL = 0.34;
var LOW = 0.15;
var DEAD = 0.07;
var ML = 25;
var TANK = 2e3;
var HOURS = 14 * 24;
var clamp2 = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
var WEATHER = ["sun", "sun", "sun", "cloud", "sun", "hot", "hot", "hot", "sun", "cloud", "cloud", "sun", "sun", "sun"];
var USE = { sun: 110, cloud: 55, hot: 220 };
var newPot = (w = 0.3) => ({ w: Array(N).fill(w), top: 0, dish: 0, tank: TANK, wilt: 0, hurt: 0, wet: 0, used: 0, pumped: 0, lost: 0, dryRun: 0 });
var mean = (p) => p.w.reduce((a, b) => a + b, 0) / N;
var feel = (p) => {
  const m = p.w[5] * 0.3 + p.w[4] * 0.4 + p.w[3] * 0.3;
  return Math.round(600 + 400 * Math.pow(clamp2((m - 0.06) / 0.32), 0.8));
};
var pour = (p, ml) => {
  p.top += ml;
};
function soak(p, s) {
  let left = s;
  while (left > 0) {
    const d = Math.min(left, 20);
    left -= d;
    const inn = Math.min(p.top, 3.2 * d, Math.max(0, SAT - p.w[5]) * LAYER);
    p.top -= inn;
    p.w[5] += inn / LAYER;
    for (let i = 5; i >= 0; i--) {
      const free = Math.max(0, p.w[i] - FULL) * LAYER, q = Math.min(free * (1 - Math.exp(-d / 95)), i ? Math.max(0, SAT - p.w[i - 1]) * LAYER : 1e9);
      p.w[i] -= q / LAYER;
      if (i) p.w[i - 1] += q / LAYER;
      else p.dish += q;
    }
    for (let i = 0; i < 5; i++) {
      const q = (p.w[i] - p.w[i + 1]) * LAYER * d * 6e-6;
      p.w[i] -= q / LAYER;
      p.w[i + 1] += q / LAYER;
    }
    if (p.top > 260) {
      p.lost += p.top - 260;
      p.top = 260;
    }
    if (p.dish > 0) {
      const up = Math.min(p.dish, Math.max(0, FULL - p.w[0]) * LAYER, d * 0.02);
      p.dish -= up;
      p.w[0] += up / LAYER;
      if (p.dish > 250) {
        p.lost += p.dish - 250;
        p.dish = 250;
      }
    }
  }
}
function live(p, hours, ml, h = 12) {
  const day = Math.max(0, Math.sin((h - 6) / 12 * Math.PI)) * Math.PI / 24, m = mean(p), can = clamp2((m - DEAD) / 0.07), want = ml * day * hours * can * (1 - p.hurt * 0.7), av = p.w.map((w) => Math.max(0, w - DEAD * 0.9)), s = av.reduce((a, b) => a + b, 0) || 1;
  let got = 0;
  for (let i = 0; i < N; i++) {
    const q = Math.min(want * av[i] / s, av[i] * LAYER);
    p.w[i] -= q / LAYER;
    got += q;
  }
  p.used += got;
  const e = Math.min(ml * 0.13 * day * hours * clamp2(p.w[5] / 0.3), Math.max(0, p.w[5] - 0.02) * LAYER);
  p.w[5] -= e / LAYER;
  p.dish = Math.max(0, p.dish - 1.6 * hours);
  const goal = clamp2((LOW - mean(p)) / (LOW - DEAD));
  p.wilt += (goal - p.wilt) * (1 - Math.exp(-hours / (goal > p.wilt ? 9 : 5)));
  if (p.wilt > 0.55) p.hurt = clamp2(p.hurt + hours / 24 * 0.16);
  p.wet = mean(p) > 0.4 || p.dish > 200 ? p.wet + hours : Math.max(0, p.wet - hours * 2);
  if (p.wet > 30) p.hurt = clamp2(p.hurt + hours / 24 * 0.22);
}
function round(blocks, sec) {
  let pump = false, run = 0, t = 0;
  const go = (d) => {
    t += d;
    if (pump) run += d;
  };
  for (let k = 0; k < 2; k++) {
    if (k) {
      run = 0;
      t = 0;
    }
    for (const b of blocks) {
      if (b === "on") pump = true;
      else if (b === "off") pump = false;
      else if (b === "wait") go(sec);
      else if (b === "hour") go(3600);
      else go(0.05);
    }
  }
  return { run, t: Math.max(t, 1), stays: pump };
}
function holidays({ limit = 0, sec = 3, keeper = true, weather = WEATHER, start = 0.3, tank = TANK } = {}) {
  const p = newPot(start), log = [];
  p.tank = tank;
  let rounds = 0;
  for (let h = 0; h <= HOURS; h++) {
    const d = Math.min(13, h / 24 | 0), r = feel(p);
    let ml = 0, dry = false;
    if (r >= limit) rounds = 0;
    if (rounds >= 6) p.stop ||= (h / 24 | 0) + 1;
    if (keeper && r < limit && rounds < 6) {
      rounds++;
      ml = Math.min(sec * ML, p.tank);
      dry = p.tank <= 0;
      p.tank -= ml;
      p.pumped += ml;
      if (dry) p.dryRun++;
      pour(p, ml);
    }
    log.push({ h, d, r, ml, dry, wilt: p.wilt, hurt: p.hurt, w: [...p.w], tank: p.tank, dish: p.dish, m: mean(p), weather: weather[d] });
    soak(p, 3600);
    live(p, 1, USE[weather[d]], h % 24 + 0.5);
  }
  return { log, p };
}
function judge({ log, p }) {
  const worst = Math.max(...log.map((l) => l.wilt)), e = log.at(-1), empty = log.find((l) => l.tank <= 0), dry = log.find((l) => l.dry), wetH = log.filter((l) => l.m > 0.4 || l.dish > 200).length, wet = log.find((l) => l.m > 0.4 || l.dish > 200);
  return { ok: worst < 0.35 && e.hurt < 0.1 && !dry && !p.stop, worst, hurt: e.hurt, left: e.tank, stop: p.stop || 0, empty: empty?.d + 1 || 0, dry: dry?.d + 1 || 0, wetH, wetDay: wet ? wet.d + 1 : 0, wiltDay: (log.find((l) => l.wilt > 0.35)?.d ?? -1) + 1, drinks: log.filter((l) => l.ml > 0).length };
}
var program = (limit, sec) => `let soil = 0
let rounds = 0
input.onButtonPressed(Button.A, function () {
    pins.digitalWritePin(DigitalPin.P2, 1)
    basic.pause(1000)
    pins.digitalWritePin(DigitalPin.P2, 0)
})
input.onButtonPressed(Button.B, function () {
    pins.digitalWritePin(DigitalPin.P1, 1)
    basic.pause(10)
    basic.showNumber(pins.analogReadPin(AnalogPin.P0))
    pins.digitalWritePin(DigitalPin.P1, 0)
})
basic.forever(function () {
    pins.digitalWritePin(DigitalPin.P1, 1)
    basic.pause(10)
    soil = pins.analogReadPin(AnalogPin.P0)
    pins.digitalWritePin(DigitalPin.P1, 0)
    if (soil < ${limit} && rounds < 6) {
        basic.showIcon(IconNames.Sad)
        pins.digitalWritePin(DigitalPin.P2, 1)
        basic.pause(${sec * 1e3})
        pins.digitalWritePin(DigitalPin.P2, 0)
        rounds += 1
    } else if (soil >= ${limit}) {
        basic.showIcon(IconNames.Happy)
        rounds = 0
    } else {
        basic.showIcon(IconNames.No)
    }
    basic.pause(3600000)
})
`;

// app/labs/keep-lab.js
var Z = 1.3;
var PX = -2.35;
var RX = 1.05;
var RZ = 0.35;
var RIM = [-2.12, 3.1, 0.62];
var INK2 = "#20304a";
var LEARNED = ["A robot that helps needs three things: a part that feels, a program that decides, and a part that acts.", "Wet soil lets more electricity through than dry soil. That is how two nails can feel thirst.", "Good inventors test, find the mistake, change one thing and test again."];
var ASK = { build: { q: "Why must the end of the hose hang higher than the water in the tank?", right: "If it hangs lower, the water runs out by itself", wrong: ["Because water is warmer when it falls from high up", "Because the pump is only able to push water upwards"], why: "Water flows through a full hose to the lower place, even when the pump is off. This is called a siphon." }, wire: { q: "Why does the pump have its own batteries?", right: "It needs more power than the computer can safely give", wrong: ["It needs a different colour of electricity to run", "The computer would get wet from the water in the pump"], why: "The computer gives only a small signal. The switch passes the signal on, and the strong batteries turn the pump." }, teach: { q: "What happens if the program never says “Pump off”?", right: "The pump runs until the tank is empty", wrong: ["The pump stops by itself when the plant is full", "The computer guesses that it is enough water"], why: "A computer does exactly what the program says, and nothing else." }, days: { q: "Why is more water not always better for a plant?", right: "Roots need air, too. In soggy soil they rot", wrong: ["Water makes the leaves too heavy to stand up", "Plants can only drink water on sunny days"], why: "Between the crumbs of soil there is air. If water fills all the gaps, the roots cannot breathe." }, real: { q: "What should you do first when the real keeper does not work?", right: "Test one part at a time", wrong: ["Change everything at once and hope", "Take stronger batteries for the computer"], why: "Press A: does the pump run? Press B: does the number change? Then you know which part to look at." } };
var REAL = [["Computer", "A micro:bit. It has 25 lamps, two buttons and five big pads for clips."], ["Two nails", "Long steel nails, pushed through a piece of cork. They feel the soil."], ["Small pump", "A water pump for 3 to 5 volts. It must always stay under water."], ["Hose", "It fits on the pump. The end is tied higher than the water in the jar."], ["Pump switch", "A relay or transistor board that works with 3 volts."], ["Batteries", "Two boxes: 3 volts for the computer, 4.5 volts for the pump."], ["Jar with a lid", "Two litres or more. The lid has a hole for the hose and the wires."], ["Head", "A small cardboard box with a window for the lamps. Draw on it, dress it up!"]];
var BL = { on: ["Pump on", "#d33a2c"], wait: ["Wait 3 seconds", "#1c78d6"], off: ["Pump off", "#d33a2c"], hour: ["Wait 1 hour", "#1c78d6"] };
var BK = Object.keys(BL);
var NOTES = `<div><h3>What this is for</h3><p>Pupils invent a machine that solves a real problem: who waters the plants in the holidays? Every step in the app is a step for the real table. You can stop after each scene.</p></div><div><h3>What you need for one real keeper</h3><ul><li>micro:bit with its battery box (3 volts)</li><li>two long steel nails and a piece of cork or foam</li><li>small submersible pump for 3 to 5 volts, with a hose that fits</li><li>pump switch: a relay or transistor board that works with 3 volts (many relay boards need 5 volts, so check before you buy)</li><li>battery box for three AA cells (4.5 volts), only for the pump</li><li>five wires with crocodile clips</li><li>jar with a lid, about two litres, and a small box for the head</li></ul></div><div><h3>The wiring</h3><ul><li>one nail to pad 0, the other nail to pad 1</li><li>switch: signal to pad 2, plus to 3V, minus to GND</li><li>pump: battery plus to the switch, from the switch to the pump, from the pump back to battery minus (an adult screws these wires in beforehand)</li></ul></div><div><h3>The program</h3><p>Put it on the computer before the wiring lesson, so that button A can test the pump. Go to makecode.microbit.org, choose New Project, then JavaScript, and paste this text. Button A tests the pump for one second. Button B shows the number of the soil. The program stops the pump after six rounds in a row without success, so a nail that has slipped out cannot flood the room.</p><pre id="keepCode" style="white-space:pre-wrap;user-select:text;-webkit-user-select:text;font-size:13px;line-height:1.45;padding:12px;border-radius:12px;background:rgba(127,140,160,.16)">${program(850, 3)}</pre><p>Change 850 to the limit that your class has found, and 3000 to your own time (1000 is one second).</p></div><div><h3>What is measured, what is an example</h3><p>Your own numbers will be different. The official micro:bit lesson gives about 600 for dry soil and 1000 for wet soil with a micro:bit V2, and about 250 and 1000 with a V1. That is why the class measures first. In the app the pot holds 3 litres of soil and the pump moves 25 millilitres a second. Measure yours: run the pump for ten seconds into a measuring jug and divide by ten.</p></div><div><h3>Safety</h3><ul><li>Batteries only, never the mains socket.</li><li>Keep the computer, the switch and the batteries dry and higher than the water. Put a tray underneath.</li><li>Never let 3V and GND touch each other.</li><li>The pump must not run without water.</li><li>Test the keeper for some days before you trust it with the holidays.</li></ul></div><div><h3>Honest limits</h3><p>The program was checked against the official micro:bit library and run in a calculation. It has not been tried on a real board yet, so please test it once before the lesson.</p></div>`;
var keep_lab_default = kitLab({
  id: "keep",
  sunny: true,
  title: "Plant keeper",
  blurb: "Invent a machine that waters a plant while nobody is there.",
  topic: "Inventing, sensors, programs",
  subject: "Robotics",
  steps: 6,
  notes: NOTES,
  learned: LEARNED,
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["plant", "wire", "real"], { wide: 11.6, shift: -0.25, big: [0.5, 5, -3.2, -0.4], tall: 6.2, lift: 3, bounds: [10.6, 5.7, 2.95], ptall: 7, plift: 2.9, small: 0.62, phone: [0.25, 2.7, 7.9, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop } = X, stars = [CORAL, "#ffd34d", "#ffffff", MINT, "#58bcff"], N0 = () => c.narrow;
    const add = (k, name, r, h, o = {}) => {
      const m = new T2.Group();
      m.userData = { mouth: h * 0.8, hit: [r, h] };
      return H.add(k, m, { kind: "drop", name, center: true, ...o });
    }, D0 = { x: 0, z: 0, top: 0 };
    makeMat(G.plant, 11.4, 5.8);
    const PL = new T2.Group();
    G.plant.add(PL);
    const pot = makePot(PL), fl = makeSunflower(PL), kp = makeKeeper(PL), pr = { g: makeCork(PL) }, stick = mesh2(new T2.CylinderGeometry(0.045, 0.045, 2, 14), new T2.MeshPhysicalMaterial({ color: "#d8a866", roughness: 0.7 }), RIM[0] + 0.16, 2.95, RIM[2] - 0.1, PL), band = mesh2(new T2.TorusGeometry(0.13, 0.035, 10, 26).rotateX(Math.PI / 2), new T2.MeshPhysicalMaterial({ color: "#19a463", roughness: 0.5 }), RIM[0] + 0.06, RIM[1] + 0.16, RIM[2] - 0.04, PL), hose = makeFlex(PL), noz = makeNozzle(PL), cab = [WIRE.nailA, WIRE.nailB].map((hex) => makeFlex(PL, { r: 0.032, hex })), pumpT = makePump(PL, 0.92), jug = makeJug(PL), jet = makeStream(PL), can = makeStream(PL), cal = makeCalendar(G.plant);
    pot.g.position.set(PX, 0.06, -0.1);
    pot.g.scale.setScalar(Z);
    const SOIL = 0.06 + pot.top * Z;
    fl.g.position.set(PX, SOIL, -0.2);
    fl.g.scale.setScalar(1.12);
    kp.g.position.set(RX, 0.06, RZ);
    kp.g.rotation.y = -0.3;
    kp.g.scale.setScalar(Z);
    pr.g.scale.setScalar(1.3);
    noz.scale.setScalar(1.25);
    const PR = [-1.5, 2.58, 0.58], TOPY = 1.36;
    add("hose", "Hose", 0.62, 0.7);
    add("pump", "Pump", 0.5, 0.8);
    add("head", "Head with the computer", 1.05, 1.7);
    add("spout", "End of the hose", 0.6, 0.7);
    for (const [k, n, r, h] of [["face", "Button B: show the number", 0.95, 1.3]]) {
      const m = new T2.Group();
      m.userData = { mouth: h, hit: [r, h] };
      H.add(k, m, { kind: "tap", name: n, contact: false });
    }
    const P = newPot(0.085);
    let water = 0, fill = 0, put = { hose: 0, pump: 0, head: 0, spout: 0, fork: 0 }, dust = 0, siph = 0, flow = 0, fk = 0, jugK = 0, hp = V2(3.2, 0.25, 2.1), pp = V2(3.55, 0.06, 1.55), tp = V2(3.55, 0.06 - TOPY * Z + 1.3, -0.25), np = V2(5.35, 0.3, 1.5), topK = 0, gaze = 0, splashT = 0;
    const tankTop = [RX, 0.06 + 1.36 * Z, RZ], inTank = [RX + 0.16, 1.05, RZ + 0.05], tgt = { hose: () => K.target(pp.x, pp.y + 0.62, { r: 1.4, z: pp.z, near: true, label: "the pump" }), pump: () => K.target(tankTop[0], tankTop[1] + 0.1, { r: 1.5, z: 0.6, near: true, label: "the water tank" }), head: () => K.target(tankTop[0], tankTop[1] + 0.3, { r: 1.7, z: 0.6, near: true, label: "the tank" }), rim: () => K.target(PX + 0.25, 3, { r: 1.35, z: 0.7, near: true, label: "high above the soil", k: "rim" }), dish: () => K.target(PX + 0.1, 0.55, { r: 1.5, z: 1.5, near: true, label: "low, into the saucer", k: "dish" }) };
    const cheer = (x, y, z, r = 1.6) => {
      c.sound.pop(520, 0.12, 1.3);
      rg.hit(x, y, z, r, "#8ffcf0", 0.6);
      pop(x, y, z, 20, ["#8ffcf0", "#ffffff", "#ffd34d"], 3, 0.11, 0.7);
    };
    makeMat(G.wire, 11.4, 5.8);
    const board = makeBigBoard(G.wire), cup = makeCupSoil(G.wire), sw = makeSwitch(G.wire), c3 = makeCells(G.wire, 2, false), c4 = makeCells(G.wire, 3, true), test = makeGlassCup(G.wire), pumpW = makePump(G.wire, 1), loop = makeFlex(G.wire, { r: 0.075 }), pw = [makeFlex(G.wire, { r: 0.03, hex: WIRE.plus }), makeFlex(G.wire, { r: 0.03, hex: WIRE.minus })], bw = [makeFlex(G.wire, { r: 0.032, hex: WIRE.plus }), makeFlex(G.wire, { r: 0.032, hex: "#20242e" })], jet2 = makeStream(G.wire);
    const BX = -0.75, BZ = -0.55, BYY = 0.55;
    board.g.position.set(BX, BYY, BZ);
    board.g.rotation.x = -0.1;
    cup.position.set(-4.35, 0.06, 0.15);
    sw.g.position.set(2.72, 0.06, 0.2);
    test.g.position.set(4.75, 0.06, -0.2);
    pumpW.position.set(4.75, 0.13, -0.2);
    const CL = [["n0", "Nail", WIRE.nailA, [-4.61, 1.93, 0.15], [-3.1, 2.1]], ["n1", "Nail", WIRE.nailB, [-4.09, 1.93, 0.15], [-2.25, 2.35]], ["s2", "Switch: signal", WIRE.sig, [1.82, 0.3, 1.2], [0.15, 2.35]], ["s3", "Switch: plus", WIRE.plus, [2.22, 0.3, 1.2], [1, 2.55]], ["s4", "Switch: minus", WIRE.minus, [2.62, 0.3, 1.2], [1.85, 2.75]]].map(([k, name, hex, from, home], i) => {
      add(k, name, 0.42, 1);
      return { k, i, g: makeClip(G.wire, hex), f: makeFlex(G.wire, { r: 0.04, hex }), from, home, pad: -1, p: V2(home[0], 0.9, home[1]) };
    }), clip = (k) => CL.find((q) => q.k === k), padAt = (i) => [BX + PADX(i), BYY + 0.02, BZ + 0.08], padT = (i) => K.target(BX + PADX(i), BYY + 0.05, { r: 0.62, z: BZ + 0.4, near: true, label: "pad " + ["0", "1", "2", "3V", "GND"][i], i }), padsFree = () => [0, 1, 2, 3, 4].filter((i) => !CL.some((q) => q.pad === i));
    add("b3", "Batteries: 3 volts", 0.75, 0.7);
    add("b4", "Batteries: 4.5 volts", 0.85, 0.8);
    const BAT = { b3: { g: c3, home: [-1.7, 0.06, 2.25], in: 0, p: V2(-1.7, 0.06, 2.25), slot: [BX + 2.35, 0.06, -0.95], to: () => K.target(BX, BYY + 1.6, { r: 1.7, z: 0.1, near: true, label: "the computer", k: "b3" }) }, b4: { g: c4, home: [0.9, 0.06, 2.35], in: 0, p: V2(0.9, 0.06, 2.35), slot: [2.85, 0.06, 2.15], to: () => K.target(2.72, 0.8, { r: 1.5, z: 0.4, near: true, label: "the pump switch", k: "b4" }) } };
    {
      const m = new T2.Group();
      m.userData = { mouth: 0.5, hit: [0.42, 0.7] };
      H.add("A", m, { kind: "tap", name: "Button A: test the pump", contact: false });
    }
    let runW = 0, tests = 0, spark = 0;
    const KN = store.get("keep-me", null) || {}, me = { limit: clamp3(+KN.limit || 850, 650, 1e3), sec: clamp3(+KN.sec || 3, 1, 15) }, keep = () => store.set("keep-me", me);
    let dry = 0, wet = 0, num = 0, slots = [null, null, null, null], act = -1, runT = 0, res = null, flood = 0, clock = 0, seq = null, hot = 0, day = 0, sim = null, lone = null, at = 0, last = -1, tries = 0;
    const W0 = 500, W1 = 1023, fx = (v) => 0.09 + 0.82 * clamp3((v - W0) / (W1 - W0), 0, 1);
    const sheet = makeSheet(G.plant, 4.2, 3.9, (x, w, h) => {
      const line = (s, y, z, col = INK2, we = 700, X2 = w / 2, mw = w * 0.9) => write2(x, s, X2, y, z, col, mw, we), m = S.mode, rr = (a, b, c2, d, r, col) => {
        x.fillStyle = col;
        x.beginPath();
        x.roundRect(a, b, c2, d, r);
        x.fill();
      };
      const bar = (y, H2) => {
        const g = x.createLinearGradient(w * 0.09, 0, w * 0.91, 0);
        g.addColorStop(0, "#c79a63");
        g.addColorStop(0.35, "#8a5b33");
        g.addColorStop(0.75, "#3b6fa8");
        g.addColorStop(1, "#1489e0");
        x.fillStyle = g;
        x.beginPath();
        x.roundRect(w * 0.09, y, w * 0.82, H2, 30);
        x.fill();
      }, flag = (v, y, H2, s, col) => {
        const X2 = fx(v) * w;
        x.fillStyle = col;
        x.fillRect(X2 - 5, y - 26, 10, H2 + 52);
        write2(x, s, X2, y - 62, 44, col, 230, 800);
        write2(x, String(v), X2, y + H2 + 62, 58, col, 230, 800);
      };
      if (m === "days") {
        const L = sim?.log || [], X0 = w * 0.1, X1 = w * 0.96, Y0 = 440, Y1 = 150, px = (i) => X0 + (X1 - X0) * i / HOURS, py = (v) => Y0 + (Y1 - Y0) * (clamp3(v, 560, 1010) - 560) / 450;
        for (let d = 0; d < 14; d++) {
          rr(px(d * 24) + 2, 60, (X1 - X0) / 14 - 4, 62, 12, { sun: "#ffd45c", cloud: "#b9c6d8", hot: "#ff7a3d" }[WEATHER[d]]);
          write2(x, String(d + 1), px(d * 24 + 12), 92, 36, INK2, 60, 800);
        }
        x.fillStyle = "#e3f0fb";
        x.fillRect(X0, Y1, X1 - X0, py(me.limit) - Y1);
        x.fillStyle = "#fbeadb";
        x.fillRect(X0, py(me.limit), X1 - X0, Y0 - py(me.limit));
        x.lineJoin = x.lineCap = "round";
        const n = Math.round(at);
        if (lone) {
          x.strokeStyle = "#9aa5b5";
          x.lineWidth = 7;
          x.setLineDash([4, 16]);
          x.beginPath();
          for (let i = 0; i <= n; i += 2) x.lineTo(px(i), py(lone.log[i].r));
          x.stroke();
          x.setLineDash([]);
        }
        if (S.phase !== "tune") {
          x.strokeStyle = "#1489e0";
          x.lineWidth = 12;
          x.beginPath();
          for (let i = 0; i <= n; i++) x.lineTo(px(i), py(L[i]?.r ?? 0));
          x.stroke();
        }
        x.strokeStyle = CORAL;
        x.lineWidth = 7;
        x.setLineDash([26, 14]);
        x.beginPath();
        x.moveTo(X0, py(me.limit));
        x.lineTo(X1, py(me.limit));
        x.stroke();
        x.setLineDash([]);
        x.textAlign = "left";
        write2(x, "Wet", X0 + 14, Y1 + 34, 38, "#1c6fb5", 300, 800);
        write2(x, "Dry", X0 + 14, Y0 - 30, 38, "#9a5a25", 300, 800);
        x.textAlign = "center";
        if (S.phase === "tune") {
          write2(x, "Pump, if the number is below", w * 0.5, 500, 44, INK2, w * 0.8, 700);
          write2(x, String(me.limit), w * 0.9, 500, 56, CORAL, 200, 800);
          write2(x, "Pump for so many seconds", w * 0.5, 736, 44, INK2, w * 0.8, 700);
          write2(x, String(me.sec), w * 0.9, 736, 56, CORAL, 200, 800);
          for (const y of [600, 838]) {
            rr(w * 0.09, y - 12, w * 0.82, 24, 12, "#c9d3e2");
          }
        } else {
          const l = L[n] || L[0];
          write2(x, "Number now", w * 0.2, 520, 42, "#4a5870", w * 0.3, 700);
          write2(x, String(l?.r ?? ""), w * 0.2, 600, 84, l && l.r < me.limit ? CORAL : "#1489e0", w * 0.3, 800);
          write2(x, "Water in the tank", w * 0.52, 520, 42, "#4a5870", w * 0.32, 700);
          write2(x, ((l?.tank ?? 0) / 1e3).toFixed(1) + " L", w * 0.52, 600, 84, INK2, w * 0.3, 800);
          write2(x, "Drinks", w * 0.83, 520, 42, "#4a5870", w * 0.26, 700);
          write2(x, String(L.slice(0, n + 1).filter((q) => q.ml > 0).length), w * 0.83, 600, 84, INK2, w * 0.2, 800);
          rr(w * 0.09, 818, w * 0.82, 24, 12, "#c9d3e2");
          for (let d = 0; d <= 14; d++) rr(w * (0.09 + 0.82 * d / 14) - 3, 808, 6, 44, 3, "#8f9db3");
        }
        return;
      }
      const ph = S.phase;
      if (["dry", "can", "soak", "wetB", "limit"].includes(ph)) {
        line(ph === "limit" ? "Our limit" : "What the two nails feel", 70, 58, INK2, 800);
        if (num) line(String(ph === "limit" ? me.limit : num), 235, 190, ph === "limit" ? CORAL : num < (wet ? me.limit : 800) ? "#b0601f" : "#1489e0", 800);
        else line("?", 235, 190, "#9aa5b5", 800);
        bar(520, 90);
        if (num && !wet) {
          const X2 = fx(num) * w;
          x.fillStyle = INK2;
          x.beginPath();
          x.moveTo(X2, 505);
          x.lineTo(X2 - 24, 462);
          x.lineTo(X2 + 24, 462);
          x.fill();
        }
        if (ph === "limit") {
          const X2 = fx(me.limit) * w;
          x.fillStyle = "rgba(242,51,15,.20)";
          x.beginPath();
          x.roundRect(w * 0.09, 520, X2 - w * 0.09, 90, 30);
          x.fill();
          line("Below the limit: pump", 760, 46, "#b0301a", 800, w * 0.5);
          line("Above the limit: wait", 830, 46, "#1c6fb5", 800, w * 0.5);
        }
        if (dry) flag(dry, 520, 90, "Dry", "#9a5a25");
        if (wet) flag(wet, 520, 90, "Wet", "#1469b5");
        return;
      }
      rr(30, 24, w - 60, h - 48, 40, "#dfe9f7");
      write2(x, "Again and again, for ever:", w / 2, 82, 50, "#1c5fa8", w * 0.86, 800);
      rr(70, 130, w - 140, 92, 24, act === -2 ? "#ffd34d" : "#ffffff");
      write2(x, "Feel the soil", w / 2, 177, 52, INK2, w * 0.8, 800);
      rr(70, 240, w - 140, 98, 24, act === -3 ? "#ffd34d" : "#0c8f92");
      write2(x, "If the number is below", w * 0.42, 290, 50, act === -3 ? INK2 : "#ffffff", w * 0.58, 800);
      write2(x, String(me.limit), w * 0.82, 290, 62, act === -3 ? CORAL : "#ffe27a", w * 0.2, 800);
      for (let i = 0; i < 4; i++) {
        x.strokeStyle = act === i ? "#ffb000" : "#8fa6c4";
        x.lineWidth = act === i ? 14 : 6;
        x.setLineDash(act === i ? [] : [18, 14]);
        x.beginPath();
        x.roundRect(165, 362 + i * 132, w - 330, 112, 26);
        x.stroke();
        x.setLineDash([]);
        write2(x, String(i + 1), 112, 420 + i * 132, 60, "#5d7392", 80, 800);
      }
    }, 1e3);
    const LEG = [-1, 1].map((s) => {
      const m = new T2.Mesh(new T2.CylinderGeometry(0.07, 0.07, 1.9, 20), new T2.MeshPhysicalMaterial({ color: "#b9c2ce", metalness: 1, roughness: 0.3 }));
      m.castShadow = true;
      G.plant.add(m);
      return [m, s];
    });
    const place = () => N0() ? { off: 0.85, x: 0, y: 8.15, s: 1.42 } : { off: -1.25, x: 3.42, y: 3.8, s: 1 }, onSheet = (u, v) => {
      const q = place();
      return [q.x + (u - 0.5) * 4.2 * q.s, q.y + (0.5 - v) * 3.9 * q.s];
    }, SHH = 3.9 / 4.2 * 1e3, slotAt = (i) => onSheet(0.5, (418 + i * 132) / SHH), slotT = (i) => {
      const [x, y] = slotAt(i);
      return K.target(x, y - 0.1, { r: 2.2 * place().s, z: 0.45, near: true, label: "place " + (i + 1), i });
    }, trayAt = (i) => N0() ? [i % 2 ? 1.65 : -1.65, i < 2 ? 1.62 : 0.36, 2.9] : [-2.95 + i * 2.22, 0.36, 2.75], MIX = [1, 2, 0, 3];
    const ghost = new T2.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true }), blocks = BK.map((k, i) => {
      const it = add("b_" + k, BL[k][0], 0.5, 0.48, { quiet: true }), box2 = mesh2(new T2.BoxGeometry(2.7, 0.5, 0.2), ghost, 0, 0.24, 0, it.model);
      box2.castShadow = false;
      box2.userData.fit = false;
      return { box: box2, k, i, g: makeBlock(G.plant, BL[k][0], BL[k][1], 2.7, 0.42), p: V2(0, 0.5, 1.7), s: 0 };
    }), inSlot = (k) => slots.indexOf(k);
    let sel = -1;
    makeMat(G.real, 11.4, 5.8);
    const RP = [(g) => {
      const b = makeBigBoard(g);
      b.g.scale.setScalar(0.46);
      b.g.rotation.x = -0.12;
      b.show("happy");
      return b;
    }, (g) => makeCork(g), (g) => makePump(g, 1.3), (g) => {
      const f = makeFlex(g, { r: 0.055 }), P2 = [];
      for (let i = 0; i <= 40; i++) {
        const a = i / 40 * 15.7;
        P2.push([Math.cos(a) * (0.55 - i * 3e-3), 0.07 + i * 0.01, Math.sin(a) * (0.55 - i * 3e-3)]);
      }
      f.to(P2);
    }, (g) => {
      const s = makeSwitch(g);
      s.g.scale.setScalar(0.66);
      return s;
    }, (g) => {
      const a = makeCells(g, 2, false), b = makeCells(g, 3, true);
      a.position.set(-0.1, 0, 0.55);
      a.scale.setScalar(0.8);
      b.position.set(0.05, 0, -0.25);
      b.scale.setScalar(0.8);
    }, (g) => {
      const j = makeGlassCup(g, 0.55, 1.25);
      j.water.set(0.7);
    }, (g) => makeCarton(g)].map((f, i) => {
      const g = new T2.Group();
      G.real.add(g);
      const o = f(g) || {}, m = new T2.Group();
      m.userData = { mouth: 1.2, hit: [0.8, 1.15] };
      H.add("r" + i, m, { kind: "tap", name: REAL[i][0], quiet: false });
      return { g, o, u: 0, ok: false };
    }), list = makeSheet(G.real, 6.4, 2.6, (x, w, h) => {
      const q = sel < 0 ? null : REAL[sel], n = RP.filter((r) => r.ok).length;
      if (!q) {
        write2(x, "Everything for a real keeper", w / 2, h * 0.36, 74, INK2, w * 0.9, 800);
        write2(x, "Press each part.", w / 2, h * 0.62, 54, "#4a5870", w * 0.9, 700);
      } else {
        write2(x, q[0], w / 2, h * 0.2, 78, INK2, w * 0.9, 800);
        const words = tr(q[1]).split(" "), L = [""];
        x.font = '600 48px Rubik,"Noto Sans Georgian",sans-serif';
        for (const s of words) {
          if (x.measureText(L.at(-1) + s).width > w * 0.86) L.push("");
          L[L.length - 1] += s + " ";
        }
        L.forEach((s, i) => {
          x.fillStyle = "#33425c";
          x.font = '600 48px Rubik,"Noto Sans Georgian",sans-serif';
          x.fillText(s.trim(), w / 2, h * 0.42 + i * 62);
        });
      }
      for (let i = 0; i < 8; i++) {
        x.fillStyle = RP[i].ok ? "#2fc46c" : "#d5dde9";
        x.beginPath();
        x.arc(w / 2 + (i - 3.5) * 62, h * 0.89, 20, 0, 7);
        x.fill();
      }
      void n;
    }, 1280);
    list.g.position.set(0, 3.85, -1.6);
    const shelf = bench(9.6, 1.25, 1.3, G.real), RPOS = (i) => N0() ? [[-2.55, -0.85, 0.85, 2.55][i % 4], i < 4 ? -0.7 : 1.9, i < 4 ? 1.55 : 0.06] : [(i < 4 ? -3.55 : -3.25) + i % 4 * (i < 4 ? 2.35 : 2.2), i < 4 ? -0.7 : 1.9, i < 4 ? 1.25 : 0.06];
    const read = () => {
      num = fk > 0.5 ? 580 : feel(P);
      c.sound.note(660, 0.1, 1.2);
      c.sound.note(880, 0.08, 1);
      return num;
    }, wetDirt = (w) => {
      P.w.fill(w);
      P.top = P.dish = 0;
    }, built = () => {
      put = { hose: 1, pump: 1, head: 1, spout: 1, fork: 1 };
      water = 0.9;
      topK = 1;
      fk = 0;
      siph = flow = 0;
      jugK = 0;
    }, setBlocks = (L) => {
      slots = L;
    };
    const swap = (k, to) => {
      const from = inSlot(k), o = slots[to];
      if (from >= 0) slots[from] = null;
      if (o && o !== k) slots[from >= 0 ? from : slots.indexOf(null)] = from >= 0 ? o : null;
      slots[to] = k;
      c.sound.pop(480, 0.1, 1.2);
      const [x, y] = slotAt(to);
      rg.hit(x, y, 0.6, 1.2, "#8ffcf0", 0.5);
    }, full = () => slots.every(Boolean);
    const startRun = () => {
      act = -2;
      runT = 0;
      seq = round(slots, 3);
      flood = 0;
      clock = 0;
      c.go("run");
    }, tuneNow = () => {
      sim = holidays({ limit: me.limit, sec: me.sec });
    };
    const tapPart = (i) => {
      sel = i;
      if (!RP[i].ok) {
        RP[i].ok = true;
      }
      RP[i].u = 1;
      const [x, z, y] = RPOS(i);
      cheer(x, y + 0.8, z + 0.6, 1.1);
      c.sound.note(523 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][i] / 12), 0.1, 1.2);
      c.refresh();
    };
    const copy = async () => {
      const s = program(me.limit, me.sec);
      try {
        await navigator.clipboard.writeText(s);
        c.note("Copied! Now paste it at makecode.microbit.org, under JavaScript.", 7);
      } catch {
        try {
          const a = document.createElement("textarea");
          a.value = s;
          a.style.cssText = "position:fixed;opacity:0";
          document.body.append(a);
          a.select();
          const ok = document.execCommand("copy");
          a.remove();
          if (!ok) throw 0;
          c.note("Copied! Now paste it at makecode.microbit.org, under JavaScript.", 7);
        } catch {
          c.note("It could not be copied. You find the program under “For the teacher”.", 7);
        }
      }
    };
    const why = (j) => j.stop ? "The number never reached your limit, so after six rounds the program stopped. Set the limit a little lower." : j.empty && j.hurt >= 0.1 ? `Too much water! The roots got no air, and the tank was empty on day ${j.empty}.` : j.empty ? `The tank was empty on day ${j.empty}. Use a little less water.` : j.hurt >= 0.1 && j.wetH > 20 ? "The soil stayed too wet, and the roots got no air." : "It got its water too late or too little. The leaves were hanging.";
    const SL = [{ name: "Limit", a: () => onSheet(0.09, 594 / SHH), b: () => onSheet(0.91, 594 / SHH), z: 0.5, stay: true, need: 9, move: (k) => {
      if (S.phase === "tune") {
        me.limit = Math.round(mix2(650, 1e3, k) / 10) * 10;
      }
    } }, { name: "Seconds", a: () => onSheet(0.09, 830 / SHH), b: () => onSheet(0.91, 830 / SHH), z: 0.5, stay: true, need: 9, move: (k) => {
      if (S.phase === "tune") me.sec = Math.round(mix2(1, 15, k));
    } }];
    const this_ = {};
    const API = {
      first: "build",
      views: (m) => m,
      modes: { build() {
        K.show("plant");
        wetDirt(0.085);
        P.wilt = 1;
        P.hurt = 0;
        put = { hose: 0, pump: 0, head: 0, spout: 0, fork: 0 };
        water = 0;
        topK = 0;
        fk = 1;
        siph = flow = 0;
        jugK = 0;
        np.set(5.35, 0.3, 1.5);
        pp.set(3.55, 0.06, 1.55);
        hp.set(2.5, 0.3, 2.35);
        c.go("finger");
      }, wire() {
        K.show("wire");
        CL.forEach((q) => {
          q.pad = -1;
        });
        for (const k in BAT) BAT[k].in = 0;
        tests = 0;
        runW = 0;
        board.show("off");
        c.go("nails");
      }, teach() {
        K.show("plant");
        built();
        wetDirt(0.085);
        P.wilt = 1;
        P.hurt = 0;
        dry = wet = num = 0;
        act = -1;
        setBlocks([null, null, null, null]);
        c.go("dry");
      }, days() {
        K.show("plant");
        built();
        lone ||= holidays({ keeper: false });
        at = 0;
        day = 0;
        last = -1;
        tries = 0;
        tuneNow();
        c.go("tune");
      }, real() {
        K.show("real");
        sel = -1;
        RP.forEach((r) => {
          r.ok = false;
        });
        c.go("parts");
      } },
      phases: {
        finger: { step: 1, hint: "The holidays begin, and the plant hangs its head. Rub the soil with your finger!", hand: { kind: "rub", name: "Feel the soil", at: () => [PX + 0.35, SOIL + 0.1], z: 1.5, len: 5, span: 0.8, hit: 0.9, move: (k, sp) => {
          if (sp > 0.6 && S.phase === "finger") dust = 0.1;
        }, run: () => {
          if (S.phase !== "finger") return;
          c.note("Dry like dust! And nobody is here for 14 days. We need a machine that waters it.", 6);
          c.go("fill");
        } }, stuck: "Rub to and fro on the soil." },
        fill: { step: 2, hint: "Hold the jug and fill the tank.", hand: { kind: "hold", name: "Jug of water", at: () => [RX + 1, 3.05], z: 1.1, r: 0.8, hit: 0.95, secs: 2.6, fall: false, move: (k, on) => {
          if (S.phase === "fill") {
            fill = on ? 1 : 0;
            water = 0.9 * k;
          }
        }, run: () => {
          if (S.phase !== "fill") return;
          water = 0.9;
          fill = 0;
          cheer(RX, 2.2, 1.3);
          c.go("join");
        } }, stuck: "Press the jug and keep pressing." },
        join: { step: 3, items: ["hose"], next: () => ({ key: "hose", to: tgt.hose() }), hint: "Push the hose onto the pump.", stuck: "Drag the end of the hose to the pump." },
        sink: { step: 3, items: ["pump"], next: () => ({ key: "pump", to: tgt.pump() }), hint: "Now put the pump into the water. It must never run dry!", stuck: "Drag the pump into the tank." },
        cover: { step: 4, items: ["head"], next: () => ({ key: "head", to: tgt.head() }), hint: "Put the head with the computer on top. The computer must stay dry.", stuck: "Drag the head onto the tank." },
        hang: { step: 5, items: () => siph > 0 ? [] : ["spout"], next: () => ({ key: "spout", to: tgt.rim() }), hint: () => siph > 0 ? "The pump is off, but the water runs by itself! The end hangs lower than the water in the tank." : "Where should the end of the hose go: up to the stick above the soil, or down into the saucer?", stuck: "Tie the end of the hose to the stick, high above the soil." },
        fork: { step: 6, hint: "Push the two nails deep into the soil. They will feel how wet it is.", hand: { name: "Two nails", a: [PR[0], PR[1] + 1.55], b: [PR[0], PR[1] + 0.3], z: 1.2, move: (k) => {
          if (S.phase === "fork") fk = 1 - k;
        }, run: () => {
          if (S.phase !== "fork") return;
          fk = 0;
          put.fork = 1;
          cheer(PR[0], PR[1] + 0.3, 1.4, 1.3);
          c.win({ m: "build" }, stars);
        } }, stuck: "Drag the round handle down." },
        nails: { items: () => ["n0", "n1"].filter((k) => clip(k).pad < 0), next: () => {
          const k = ["n0", "n1"].find((k2) => clip(k2).pad < 0), i = [0, 1].find((i2) => padsFree().includes(i2));
          return k ? { key: k, to: padT(i) } : null;
        }, hint: () => clip("n0").pad < 0 && clip("n1").pad < 0 ? "The computer has five golden pads. The two nails go to pad 0 and pad 1." : "Now the other nail. It does not matter which nail is on 0 and which is on 1.", stuck: "Drag a clip to pad 0 or pad 1." },
        relay: { items: () => ["s2", "s3", "s4"].filter((k) => clip(k).pad < 0), next: () => {
          const k = ["s2", "s3", "s4"].find((k2) => clip(k2).pad < 0);
          return k ? { key: k, to: padT(+k[1]) } : null;
        }, hint: "Now the pump switch. Green, the signal, goes to pad 2. Red goes to 3V and black to GND.", stuck: "Drag the green clip to pad 2." },
        power: { items: () => ["b3", "b4"].filter((k) => !BAT[k].in), next: () => {
          const k = ["b3", "b4"].find((k2) => !BAT[k2].in);
          return k ? { key: k, to: BAT[k].to() } : null;
        }, hint: "Two battery boxes: 3 volts for the computer, 4.5 volts for the pump. Which one goes where?", stuck: "Drag the violet batteries to the computer." },
        test: { items: () => runW > 0 ? [] : ["A"], next: () => ({ key: "A", to: D0, go: () => press() }), hint: () => runW > 0 ? "The signal goes from pad 2 to the switch, and the switch turns the pump on." : tests ? "It works! Press A once more, and watch the red lamp on the switch." : "Always test before you build it in! Press button A.", stuck: "Press the round button A on the computer." },
        dry: { items: ["face"], next: () => ({ key: "face", to: D0, go: () => showB() }), hint: "Before we teach it, we must measure. Press the face: what number do the nails feel in dry soil?", stuck: "Press the face of the keeper." },
        can: { hint: () => `Dry soil gives ${dry}. Now hold the jug and water the plant by hand.`, hand: { kind: "hold", name: "Jug of water", at: () => [place().off + PX + 1.55, 3.95], z: 1.4, r: 0.8, hit: 0.95, secs: 3.2, fall: false, move: (k, on) => {
          if (S.phase === "can") {
            fill = on ? 2 : 0;
            if (on) {
              pour(P, 720 * (k - (S.pk || 0)));
              S.pk = k;
            }
          }
        }, run: () => {
          if (S.phase !== "can") return;
          fill = 0;
          S.pk = 0;
          c.go("soak");
        } }, enter: () => {
          S.pk = 0;
        }, stuck: "Press the jug and keep pressing." },
        soak: { quiet: true, hint: () => S.t < 5 ? "The water sinks down. Look through the glass!" : "Some hours later: the plant drinks and stands up again." },
        wetB: { items: ["face"], next: () => ({ key: "face", to: D0, go: () => showB() }), hint: "What do the nails feel now? Press the face again.", stuck: "Press the face of the keeper." },
        limit: { hint: () => `Dry is ${dry}, wet is ${wet}. Where does thirst begin? Drag the limit.`, enter: () => {
          me.limit = Math.round(mix2(dry, wet, 0.25) / 10) * 10;
        }, hand: { name: "Limit", a: () => onSheet(fx(dry + 20), 565 / SHH), b: () => onSheet(fx(wet - 20), 565 / SHH), z: 0.5, stay: true, need: 9, move: (k) => {
          if (S.phase === "limit") me.limit = Math.round(mix2(dry + 20, wet - 20, k) / 10) * 10;
        } }, buttons: [["This is our limit", () => {
          keep();
          c.go("code");
        }]], stuck: "Drag the round handle, then press the button." },
        code: { items: () => blocks.map((b) => "b_" + b.k), next: () => {
          const i = [0, 1, 2, 3].find((i2) => slots[i2] !== BK[i2]);
          return i === void 0 ? null : { key: "b_" + BK[i], to: slotT(i) };
        }, hint: () => full() ? "Read it from top to bottom. Will it work? Then test it!" : "If the soil is dry, what should happen, and in which order? Drag the blocks into the program.", buttons: () => full() ? [["Test it", "pull"]] : [], stuck: "Drag “Pump on” to place 1." },
        pull: { hint: "A trick of real inventors: pull the nails out of the soil. The keeper will think that the soil is dry.", enter: () => {
          fk = 0;
          act = -2;
          num = feel(P);
        }, hand: { name: "Two nails", a: () => [place().off + PR[0], PR[1] + 0.3], b: () => [place().off + PR[0], PR[1] + 1.55], z: 1.2, move: (k) => {
          if (S.phase === "pull") fk = k;
        }, run: () => {
          if (S.phase !== "pull") return;
          fk = 1;
          read();
          startRun();
        } }, stuck: "Drag the round handle up." },
        run: { quiet: true, hint: () => act === -2 ? `The nails feel ${num}.` : act === -3 ? `${num} is below ${me.limit}. So the program goes on …` : flood ? "It does not stop! Nobody told it to stop in time." : act >= 0 && slots[act] ? tr(BL[slots[act]][0]) + " …" : "" },
        oops: { hint: () => seq?.run > 60 ? "The pump ran a whole hour, and the tank is empty. Find the mistake!" : "The pump went on and off in the same moment, so no water came. Find the mistake!", buttons: [["Change the program", () => {
          water = 0.9;
          wetDirt(0.3);
          act = -1;
          fk = 0;
          c.go("code");
        }]] },
        back: { hint: "It works! Now push the nails back in. The number goes up, and the keeper is happy.", hand: { name: "Two nails", a: () => [place().off + PR[0], PR[1] + 1.55], b: () => [place().off + PR[0], PR[1] + 0.3], z: 1.2, move: (k) => {
          if (S.phase === "back") fk = 1 - k;
        }, run: () => {
          if (S.phase !== "back") return;
          fk = 0;
          read();
          act = -1;
          keep();
          c.win({ m: "teach" }, stars);
        } }, stuck: "Drag the round handle down." },
        tune: { hint: () => tries ? "Change one thing, then try the 14 days again." : "Nobody is here for 14 days, and three of them are very hot. Set your keeper!", enter: () => {
          at = 0;
        }, hand: SL, buttons: [["Start the holidays", () => {
          keep();
          tuneNow();
          at = 0;
          last = -1;
          S.gone = 0;
          c.go("go");
        }]], stuck: "Drag the two round handles, then press the button." },
        go: { hint: () => {
          const l = sim.log[Math.round(at)];
          return at < 1 ? "Drag the round handle to the right: the days go by. You can also go back." : l.wilt > 0.45 ? `Day ${l.d + 1}. The leaves are hanging.` : l.m > 0.4 ? `Day ${l.d + 1}. The soil is soggy.` : l.tank <= 0 ? `Day ${l.d + 1}. The tank is empty!` : l.weather === "hot" ? `Day ${l.d + 1}. A very hot day: the plant drinks twice as much.` : l.weather === "cloud" ? `Day ${l.d + 1}. Cloudy: the plant drinks little.` : `Day ${l.d + 1}. The keeper looks after the plant.`;
        }, hand: { name: "Time", a: () => onSheet(0.09, 830 / SHH), b: () => onSheet(0.91, 830 / SHH), z: 0.5, stay: true, need: 9, drag: 3, move: (k) => {
          if (S.phase !== "go") return;
          at = k * HOURS;
          if (k > 0.992) {
            at = HOURS;
            over();
          }
        } }, stuck: "Drag the round handle to the right." },
        verdict: { hint: () => why(res), buttons: [["Change the keeper", () => {
          tries++;
          c.go("tune");
        }]] },
        parts: { items: () => RP.map((_, i) => "r" + i), next: () => {
          const i = RP.findIndex((r) => !r.ok);
          return i < 0 ? null : { key: "r" + i, to: D0, go: () => tapPart(i) };
        }, hint: () => {
          const n = RP.filter((r) => !r.ok).length;
          return n === 8 ? "Now build a real one! These are all the parts. Press each part." : n ? `${n} more parts.` : `Your program is ready, with your limit ${me.limit} and your ${me.sec} seconds.`;
        }, buttons: () => RP.every((r) => r.ok) ? [["Copy the program", copy], ["Ready!", () => c.win({ m: "real" }, stars), true]] : [], stuck: "Press one of the parts on the table." }
      },
      targets: (i) => {
        const k = i.key;
        if (k === "hose" || k === "pump" || k === "head") return [tgt[k]()];
        if (k === "spout") return [tgt.rim(), tgt.dish()];
        if (clip(k)) return padsFree().map(padT);
        if (BAT[k]) return ["b3", "b4"].filter((q) => !BAT[q].in).map((q) => BAT[q].to());
        if (k.startsWith("b_")) return [0, 1, 2, 3].map(slotT);
        return [];
      },
      bestTarget: (i) => {
        const k = i.key;
        if (k === "spout") return tgt.rim();
        if (tgt[k]) return tgt[k]();
        if (clip(k)) return padT(k[0] === "n" ? [0, 1].find((i2) => padsFree().includes(i2)) : +k[1]);
        if (BAT[k]) return BAT[k].to();
        return slotT(BK.indexOf(k.slice(2)));
      },
      refuse(i, t) {
        const k = i.key;
        if (clip(k)) {
          const n = k[0] === "n";
          if (n) return t.i > 1 ? "The nails belong on pad 0 and pad 1." : "";
          const w = +k[1];
          if (t.i === w) return "";
          return w === 2 ? "Green is the signal. It goes to pad 2." : t.i > 2 ? "Careful! Red goes to 3V, black goes to GND. Never the other way round." : w === 3 ? "Red is plus. It goes to 3V." : "Black is minus. It goes to GND.";
        }
        if (BAT[k] && t.k !== k) return k === "b4" ? "4.5 volts are too much for the computer. It needs 3 volts." : "3 volts are too weak for the pump. It needs 4.5 volts.";
        return "";
      },
      onDrop(i, t) {
        const k = i.key;
        if (k === "hose") {
          put.hose = 1;
          cheer(pp.x, 0.9, pp.z + 0.3, 1.2);
          c.go("sink");
        } else if (k === "pump") {
          put.pump = 1;
          pop(RX, 2, 1, 26, ["#58bcff", "#d8f1ff", "#ffffff"], 3, 0.1, 0.8, 6);
          c.sound.pop(240, 0.16, 1.2);
          c.go("cover");
        } else if (k === "head") {
          put.head = 1;
          cheer(RX, 2.9, 1.5, 2.2);
          c.go("hang");
        } else if (k === "spout") {
          if (t.k === "dish") {
            siph = 3.6;
            np.set(PX + 0.35, 0.62, 1.35);
            c.sound.pop(220, 0.14, 0.8);
            c.relay();
            c.refresh();
          } else {
            put.spout = 1;
            cheer(RIM[0], RIM[1], 1.2, 1.4);
            c.go("fork");
          }
        } else if (clip(k)) {
          clip(k).pad = t.i;
          const [x, y, z] = padAt(t.i);
          cheer(x, y, z + 0.5, 0.9);
          if (S.phase === "nails" && clip("n0").pad >= 0 && clip("n1").pad >= 0) c.go("relay");
          else if (S.phase === "relay" && ["s2", "s3", "s4"].every((q) => clip(q).pad >= 0)) c.go("power");
          else {
            c.relay();
            c.refresh();
          }
        } else if (BAT[k]) {
          BAT[k].in = 1;
          const [x, y, z] = BAT[k].slot;
          cheer(x, y + 0.5, z + 0.5, 1.2);
          if (k === "b3") {
            board.show("happy");
            c.chord(true, 392);
          }
          if (BAT.b3.in && BAT.b4.in) c.go("test");
          else {
            c.relay();
            c.refresh();
          }
        } else if (k.startsWith("b_")) {
          swap(k.slice(2), t.i);
          c.relay();
          c.refresh();
        }
      },
      onTap(i) {
        const k = i.key;
        if (k === "A") press();
        else if (k === "face") showB();
        else if (k[0] === "r") tapPart(+k.slice(1));
      },
      layout: (n) => {
        const o = K.layout(n), m = S.mode, g0 = K.B.children.find((q) => q.material?.visible === false), panel = m === "teach" || m === "days";
        g0.scale.set(1, 1, 1);
        g0.position.y = 2.95;
        if (!n && (panel || m === "build")) o.elephant = [0.42, m === "build" ? -5.9 : -6.7, m === "build" ? -3.4 : -3.9, 0.5];
        if (!n && m === "real") {
          o.elephant = [0.42, -5.9, -2.6, 0.5];
          o.frame = { ...o.frame, lift: 2.6 };
        }
        if (!n && m === "wire") {
          o.elephant = [0.42, m === "wire" ? -5.6 : -5.3, -3.5, 0.5];
          g0.scale.set(1, 0.8, 1);
          g0.position.y = 2.4;
          o.frame = { ...o.frame, tall: 5.2, lift: 2.4 };
        }
        if (n && panel) {
          g0.scale.set(0.66, 1.9, 1);
          g0.position.y = 5.45;
          o.elephant = [0.2, 1.9, 4.4, -0.5];
          o.frame = { ...o.frame, tall: 7.4, wide: 4.6, lift: 3.5 };
        }
        return o;
      },
      tick(f, t, p) {
        X.tick(f, t);
        let wow = 0, lk;
        const m = S.mode, dn = p === "done";
        if (K.now === "plant") {
          const Q = place(), panel = m === "teach" || m === "days", off = panel ? Q.off : 0, own = (it) => H.held === it || H.busy === it;
          PL.position.x = off;
          sheet.g.visible = panel;
          sheet.g.position.set(Q.x, Q.y, -0.2);
          sheet.g.scale.setScalar(Q.s);
          LEG.forEach(([l, s]) => {
            l.visible = panel && !N0();
            l.position.set(Q.x + s * 1.5, 0.95, -0.32);
          });
          cal.g.visible = m === "days";
          cal.g.position.set(N0() ? 2.75 : 1.65, 0.06, N0() ? 2.2 : 2.45);
          cal.g.scale.setScalar(N0() ? 0.8 : 0.62);
          cal.g.rotation.y = N0() ? -0.3 : -0.15;
          const hold3 = (k, home, out) => {
            const it = H.items[k];
            if (own(it)) {
              const [ux, uy] = K.un(it.pos);
              out.x += (ux - out.x) * damp2(30, f);
              out.y += (uy - out.y) * damp2(30, f);
              out.z += (it.pos.z / K.sc - out.z) * damp2(30, f);
            } else {
              out.x += (home[0] - out.x) * damp2(11, f);
              out.y += (home[1] - out.y) * damp2(11, f);
              out.z += (home[2] - out.z) * damp2(11, f);
            }
            K.at(it, home[0], home[1], home[2], !own(it));
          };
          if (m === "build") {
            hold3("hose", put.hose ? [pp.x, pp.y + 0.55, pp.z] : [2.45, 0.28, 2.35], hp);
            hold3("pump", put.pump ? inTank : [3.55, 0.06, 1.55], pp);
            hold3("spout", put.spout ? RIM : siph > 0 ? [PX + 0.35, 0.62, 1.35] : put.head && p === "hang" ? [-0.35, 1, 2.2] : [5.35, 0.3, 1.5], np);
            hold3("head", put.head ? [RX, 0.06 + 1.36 * Z, RZ] : [3.75, 0.1, -0.95], tp);
          } else {
            hp.set(inTank[0], inTank[1] + 0.5, inTank[2]);
            pp.set(...inTank);
            np.set(...RIM);
            tp.set(RX, 0.06 + 1.36 * Z, RZ);
          }
          kp.top.position.set(tp.x - RX, 0, 0);
          {
            const v = kp.g.worldToLocal(PL.localToWorld(V2(tp.x, tp.y, tp.z)));
            kp.top.position.copy(v);
          }
          kp.top.rotation.y = put.head ? 0 : 0.15;
          const tankIn = put.pump && !own(H.items.pump);
          kp.pump.visible = false;
          pumpT.position.copy(pp);
          pumpT.visible = true;
          void tankIn;
          kp.water.set(water);
          {
            const e = [pp.x, pp.y + 0.55, pp.z], start = put.hose ? e : [hp.x, hp.y, hp.z];
            let Pn;
            if (!put.pump) Pn = [start, [start[0] + 0.1, start[1] + (put.hose ? 0.35 : 0.05), start[2] + 0.05], [mix2(start[0], np.x, 0.4), Math.max(0.12, start[1] * 0.4), 2.55], [mix2(start[0], np.x, 0.75), 0.12, 2.35], [np.x, np.y, np.z]];
            else if (put.spout) Pn = [e, [RX, 2, -0.1], [RX - 0.15, 2.7, -0.62], [0.45, 4.05, -0.75], [-0.35, 4.55, -0.5], [-1.35, 4.25, 0.05], [-1.95, 3.65, 0.45], RIM];
            else if (put.head) Pn = [e, [RX, 2, -0.1], [RX - 0.15, 2.7, -0.62], [mix2(RX, np.x, 0.35), Math.max(3.4, np.y + 0.9), -0.45], [np.x + 0.1, np.y + 0.75, np.z - 0.15], [np.x, np.y, np.z]];
            else Pn = [e, [RX + 0.1, 2.05, RZ], [RX + 0.8, 2.3, RZ + 0.4], [mix2(RX, np.x, 0.55), 0.9, 1.6], [np.x - 0.4, 0.25, np.z], [np.x, np.y, np.z]];
            hose.to(Pn);
            noz.position.copy(np);
            noz.rotation.z = put.spout || p === "hang" || siph > 0 ? 0 : 1.45;
          }
          if (siph > 0) {
            siph -= f;
            water = Math.max(0.35, water - f * 0.1);
            flow = 1;
            jet.set(true, np.x, np.y - 0.28, np.z, 0.22);
            P.dish = 240;
            if (Math.random() < 0.5) pop(np.x, 0.3, np.z + 0.1, 2, ["#8fd6ff", "#ffffff"], 1.4, 0.07, 0.4, 6);
            if (siph <= 0) {
              water = 0.9;
              P.dish = 0;
              flow = 0;
              jet.set(false);
              np.set(-0.35, 1, 2.2);
              c.relay();
              c.refresh();
            }
          }
          const fy = PR[1] + fk * 1.25;
          pr.g.position.set(PR[0], fy - 1.12, PR[2]);
          pr.g.rotation.set(-0.06, -0.25, -0.08 * (1 - fk));
          band.visible = put.spout > 0;
          stick.visible = true;
          pr.g.visible = m !== "build" || put.spout > 0;
          cab.forEach((w, i) => {
            w.g.visible = pr.g.visible;
            const b = [PR[0] + (i ? 0.3 : -0.12), fy + 0.4, PR[2] + (i ? 0.1 : 0)], q = i * 0.1;
            w.to([b, [b[0] + 0.04, b[1] + 0.34 + q, b[2] + 0.2], [PR[0] + 0.5 + q, b[1] + 0.1 + q, b[2] + 0.45], [PR[0] + 0.92 + q, mix2(b[1], 1.9, 0.6), b[2] + 0.55], [-0.12, 1.88 + q, 1.05], [0.32, 1.86 + q * 0.8, 0.85]]);
          });
          {
            const over_ = p === "fill" || p === "can", g = c.hand()?.held && over_ || fill > 0;
            jugK += ((g ? 1 : 0) - jugK) * damp2(9, f);
            jug.g.visible = over_ || jugK > 0.03 && (p === "join" || p === "soak");
            const hx = p === "can" || p === "soak" ? PX + 1.55 : RX + 1, hy = p === "can" || p === "soak" ? 3.3 : 2.45;
            jug.g.position.set(hx + 0.15, hy + 0.05 * Math.sin(t * 2), 0.55);
            jug.g.scale.setScalar(0.82);
            jug.g.rotation.z = jugK * 1.12;
            jug.water.set(p === "fill" ? mix2(0.95, 0.25, water / 0.9) : 0.8 - 0.5 * (S.pk || 0));
            jug.water.g.rotation.z = 0;
            const on = fill > 0 && jugK > 0.6, a = jug.g.rotation.z, lx = hx + 0.15 - Math.cos(a) * 0.55 - Math.sin(a) * 1.15, ly = hy - Math.sin(a) * 0.55 + Math.cos(a) * 1.15;
            can.set(on, lx, ly, 0.55, p === "can" ? SOIL + 0.1 : 0.06 + (0.4 + water) * Z);
            if (on) {
              splashT -= f;
              if (splashT < 0) {
                splashT = 0.06;
                pop(lx + off, p === "can" ? SOIL + 0.15 : 0.1 + (0.42 + water) * Z, 0.7, 2, ["#8fd6ff", "#ffffff"], 1.3, 0.06, 0.4, 6);
              }
              c.sound.hiss?.(0.02, 1400);
            } else if (S.hs) c.sound.hiss?.(0, 900);
            S.hs = on;
          }
          if (dust > 0) {
            dust -= f;
            pop(PX + 0.3 + (Math.random() - 0.5) * 1.2, SOIL + 0.25, 1, 2, ["#c79a63", "#e0bd8c"], 1.6, 0.08, 0.8, 1.5);
          }
          let show = P, wx = "", wl = P.wilt, dr = P.hurt;
          if (m === "teach") {
            if (p === "can" || p === "soak") soak(P, f * (p === "can" ? 40 : 90));
            if (p === "soak") {
              if (S.t > 4.5) {
                live(P, f * 3, 30, 12);
                wow = 0.5;
              }
              num = feel(P);
              if (S.t > 10) c.go("wetB");
            }
            if (p === "run") {
              soak(P, f * 30);
            }
            wl = P.wilt;
          }
          if (m === "days") {
            const i = p === "tune" ? 0 : Math.round(at), l = sim.log[clamp3(i, 0, HOURS)];
            pot.set(l.w, clamp3(l.m - 0.36, 0, 0.1) * 6 + (l.dish > 200 ? 0.15 : 0));
            wl = l.wilt;
            dr = l.hurt;
            wx = l.weather;
            water = 0.9 * l.tank / 2e3;
            cal.day(Math.min(14, l.d + 1));
            kp.face(l.wilt > 0.45 || l.tank <= 0 || l.hurt > 0.25 ? "sad" : "happy");
            if (i !== last) {
              const lo = Math.max(0, Math.min(last, i)), drink = p === "go" && i > last && sim.log.slice(lo, i + 1).some((q) => q.ml > 0);
              if (drink) {
                hot = 0.55;
                c.sound.note(988, 0.05, 0.7);
              }
              last = i;
            }
            hot = Math.max(0, hot - f);
            flow = hot > 0 ? 1 : 0;
            jet.set(flow, np.x, np.y - 0.28, np.z, SOIL + 0.05);
            if (flow && Math.random() < 0.6) pop(np.x + off, SOIL + 0.2, np.z + 0.2, 2, ["#8fd6ff", "#ffffff"], 1.4, 0.06, 0.4, 6);
          } else if (siph <= 0) {
            pot.set(show.w, clamp3(show.top / 260, 0, 1));
            cal.day(0);
          }
          pot.sip(m !== "build" && wl < 0.3 ? 0.5 : 0);
          fl.set(clamp3(wl, 0, 1), clamp3(0.55 * wl + dr * 0.8, 0, 1), t);
          if (p === "run") {
            runT += f;
            const seqT = act;
            if (act === -2 && runT > 1.4) {
              act = -3;
              runT = 0;
              c.sound.note(523, 0.08, 1);
            } else if (act === -3 && runT > 1.6) {
              act = 0;
              runT = 0;
              S.pumpOn = false;
              S.got = 0;
            } else if (act >= 0) {
              const b = slots[act];
              if (!S.did) {
                S.did = 1;
                if (b === "on") S.pumpOn = true;
                if (b === "off") S.pumpOn = false;
                c.sound.note(b === "on" ? 784 : b === "off" ? 392 : 587, 0.1, 1.2);
                c.refresh();
              }
              const long = b === "wait" ? 3 : b === "hour" ? S.pumpOn ? 3.4 : 1.5 : 0.7;
              if (S.pumpOn && b === "hour") {
                flood = 1;
                water = Math.max(0, water - f * 0.3);
                pour(P, water > 0 ? f * 260 : 0);
                P.dish = 240;
              } else if (S.pumpOn && b === "wait") {
                S.got += f;
                pour(P, f * ML);
              }
              if (runT > long) {
                runT = 0;
                S.did = 0;
                act++;
                c.refresh();
                if (act > 3) {
                  S.pumpOn = false;
                  flow = 0;
                  jet.set(false);
                  act = -1;
                  const good = Math.abs(seq.run - 3) < 0.5 && !seq.stays;
                  if (good) c.go("back");
                  else {
                    c.chord(false);
                    c.go("oops");
                  }
                }
              }
            }
            if (act !== seqT) c.refresh();
            flow = S.pumpOn && water > 0 && (slots[act] === "wait" || slots[act] === "hour") ? 1 : 0;
            jet.set(flow, np.x, np.y - 0.28, np.z, SOIL + 0.05);
            if (flow && Math.random() < 0.7) pop(np.x + off, SOIL + 0.2, np.z + 0.2, flood ? 4 : 2, ["#8fd6ff", "#ffffff"], flood ? 2.6 : 1.4, 0.07, 0.5, 6);
          } else if (m === "teach") {
            flow = 0;
            jet.set(false);
          }
          hose.flow(flow || siph > 0 ? 1 : 0);
          if (m === "build") kp.face("off");
          if (m === "teach") kp.face(p === "run" ? act >= 0 ? "drop" : "sad" : p === "pull" && fk > 0.5 || p === "oops" ? "sad" : p === "dry" ? "sad" : wl > 0.5 ? "sad" : "happy");
          kp.look(p === "run" || p === "soak" ? -0.25 : 0);
          kp.tick(f, t);
          {
            const [fx0, fy0] = [RX + off, 2.35];
            K.at(H.items.face, fx0, fy0, 1.6);
          }
          blocks.forEach((b) => {
            const it = H.items["b_" + b.k], i = inSlot(b.k), on = p === "code" || (p === "pull" || p === "run" || p === "oops" || p === "back" || dn) && m === "teach", [hx, hy, hz] = i >= 0 ? [...slotAt(i), 0.02] : trayAt(MIX[b.i]), hd = own(it), sc = N0() ? i >= 0 || hd ? 1.42 : 1.12 : i >= 0 || hd ? 1 : 0.76;
            if (hd) {
              const [ux, uy] = K.un(it.pos);
              b.p.x += (ux - b.p.x) * damp2(30, f);
              b.p.y += (uy + 0.24 - b.p.y) * damp2(30, f);
              b.p.z += (it.pos.z / K.sc - b.p.z) * damp2(30, f);
            } else {
              b.p.x += (hx - b.p.x) * damp2(12, f);
              b.p.y += (hy - b.p.y) * damp2(12, f);
              b.p.z += (hz - b.p.z) * damp2(12, f);
            }
            b.s += ((on ? sc : 0) - b.s) * damp2(10, f);
            b.g.visible = b.s > 0.03;
            b.g.position.copy(b.p);
            b.g.scale.setScalar(b.s);
            b.box.scale.setScalar(Math.max(0.01, b.s));
            K.at(it, hx, hy - 0.24, hz, !hd);
          });
          if (panel) {
            const h = p === "tune" ? c.hand(0) : null;
            if (h && !S.setK) {
              S.setK = 1;
              c.hand(0).set((me.limit - 650) / 350);
              c.hand(1).set((me.sec - 1) / 14);
            }
            if (p !== "tune") S.setK = 0;
            if (p === "limit" && !S.lk) {
              S.lk = 1;
              c.hand(0).set((me.limit - dry - 20) / (wet - dry - 40));
            }
            if (p !== "limit") S.lk = 0;
            if (p === "go" && !S.gk) {
              S.gk = 1;
              c.hand(0).set(0);
              at = 0;
            }
            if (p !== "go") S.gk = 0;
            sheet.redraw([m, p, num, dry, wet, me.limit, me.sec, act, Math.round(at / 2), tries, tr("Dry")].join());
          }
          lk = K.look(panel ? Q.x : 0, 3.2);
        } else if (K.now === "wire") {
          for (const q of CL) {
            const it = H.items[q.k], hd = H.held === it || H.busy === it, home = q.pad >= 0 ? padAt(q.pad) : [q.home[0], 1.02, q.home[1]];
            if (hd) {
              const [ux, uy] = K.un(it.pos);
              q.p.x += (ux - q.p.x) * damp2(30, f);
              q.p.y += (uy + 0.45 - q.p.y) * damp2(30, f);
              q.p.z += (it.pos.z / K.sc - q.p.z) * damp2(30, f);
            } else {
              q.p.x += (home[0] - q.p.x) * damp2(13, f);
              q.p.y += (home[1] - q.p.y) * damp2(13, f);
              q.p.z += (home[2] - q.p.z) * damp2(13, f);
            }
            K.at(it, q.home[0], 0.52, q.home[1], !hd);
            q.g.position.copy(q.p);
            const lay = q.pad < 0 && !hd ? 1 : 0;
            q.lean = (q.lean ?? lay) + (lay - (q.lean ?? lay)) * damp2(10, f);
            q.g.rotation.set(0, 0, 0);
            const tx = q.p.x, ty = q.p.y - 0.95, tz = q.p.z, a = q.from, low = Math.max(0.12, Math.min(ty - 0.25, 0.3));
            const n = q.i < 2;
            q.f.to(n ? [a, [a[0], a[1] + 0.3, a[2] + 0.1], [mix2(a[0], tx, 0.3), a[1] - 0.2, 0.95 + q.i * 0.12], [mix2(a[0], tx, 0.65), 0.16, 1.25 + q.i * 0.16], [tx - 0.12, Math.max(0.1, ty - 0.1), tz + 0.12], [tx, ty, tz]] : [a, [a[0], a[1] - 0.05, a[2] + 0.25], [mix2(a[0], tx, 0.45), 0.12, Math.max(1.55, tz * 0.8) + (q.i - 2) * 0.14], [tx + 0.12, low, tz + 0.14], [tx, ty, tz]]);
          }
          for (const k in BAT) {
            const b = BAT[k], it = H.items[k], hd = H.held === it || H.busy === it, on2 = p === "power" || b.in, home = b.in ? b.slot : b.home;
            if (hd) {
              const [ux, uy] = K.un(it.pos);
              b.p.x += (ux - b.p.x) * damp2(30, f);
              b.p.y += (uy - b.p.y) * damp2(30, f);
              b.p.z += (it.pos.z / K.sc - b.p.z) * damp2(30, f);
            } else {
              b.p.x += (home[0] - b.p.x) * damp2(12, f);
              b.p.y += (home[1] - b.p.y) * damp2(12, f);
              b.p.z += (home[2] - b.p.z) * damp2(12, f);
            }
            b.g.visible = !!on2;
            b.g.position.copy(b.p);
            K.at(it, ...b.home, !hd);
          }
          bw[0].g.visible = !!BAT.b4.in;
          bw[0].to([[2.2, 0.32, 2.1], [2, 0.45, 1.8], [2.9, 0.5, 1.35], [3.5, 0.5, 0.5]]);
          bw[1].g.visible = !!BAT.b3.in;
          {
            const b = BAT.b3.p;
            bw[1].to([[b.x - 0.5, 0.3, b.z], [b.x - 0.8, 0.6, b.z - 0.2], [BX + 1.6, 1.6, BZ - 0.35], [BX + 1.2, 2.2, BZ - 0.1]]);
          }
          pw[0].to([[3.5, 0.56, -0.1], [3.75, 0.85, -0.1], [4.2, 1.95, 0.1], [4.68, 1.7, 0], [4.72, 0.7, -0.15]]);
          pw[1].to([[3.5, 0.56, 0.5], [3.8, 0.95, 0.5], [4.3, 2.1, 0.3], [4.78, 1.75, 0.1], [4.8, 0.7, -0.1]]);
          loop.to([[4.75, 0.72, -0.2], [4.82, 1.5, -0.25], [4.98, 2.35, -0.3], [5.28, 2.55, -0.25], [5.22, 2.15, -0.12]]);
          runW = Math.max(0, runW - f);
          const on = runW > 0;
          if (S.wasOn && !on) {
            if (tests > 1) c.win({ m: "wire" }, stars);
            else {
              c.relay();
              c.refresh();
            }
          }
          S.wasOn = on;
          sw.on(on);
          sw.tick(f);
          board.show(!BAT.b3.in ? "off" : on ? "drop" : "happy");
          board.tick(f);
          loop.flow(on ? 1 : 0);
          jet2.set(on, 5.22, 2.1, -0.12, 1.25);
          if (on && Math.random() < 0.7) pop(5.15, 1.35, 0.1, 2, ["#8fd6ff", "#ffffff"], 1.5, 0.07, 0.4, 6);
          K.at(H.items.A, BX - 1.34, BYY + 1.28, BZ + 0.3);
          void spark;
          lk = K.look(BX, 2.2);
        } else {
          RP.forEach((r, i) => {
            const [x, z, y] = RPOS(i);
            r.u = Math.max(0, r.u - f * 1.6);
            r.g.position.set(x, y + 0.5 * Math.sin(r.u * Math.PI), z);
            const big = N0() ? 0.95 : 1;
            r.g.scale.setScalar(big * (sel === i ? 1.12 : 1));
            r.g.rotation.y = r.u * 6.283;
            r.o.tick?.(f);
            K.at(H.items["r" + i], x, y, z);
          });
          shelf.position.set(0, N0() ? 0.3 : 0, -0.7);
          shelf.scale.set(N0() ? 0.74 : 1, 1, 1);
          list.g.position.set(0, N0() ? 5.1 : 4.35, -1.7);
          list.redraw(sel + "|" + RP.map((r) => +r.ok).join("") + tr("Dry"));
          lk = K.look(0, 2);
        }
        void gaze;
        void ease2;
        void mean;
        return { wow, look: lk };
      },
      over: () => ({ build: "The body is ready. Next: the wires!", wire: "Everything is connected and tested.", teach: "Your keeper knows what to do!", days: "The plant is fine after 14 days!", real: "Now you can build it on a real table." })[S.mode],
      after: () => ({ build: [["Connect the wires", "wire", true]], wire: [["Teach it", "teach", true]], teach: [["14 days alone", "days", true]], days: [["Make the real one", "real", true], ["Try other settings", "days"]], real: [["Build it again", "build"]] })[S.mode] || [],
      next: [["Connect the wires", "Five clips, five pads, two battery boxes.", "wire", "wire"], ["Teach it", "Measure, find the limit, put the program together.", "teach", "teach"], ["14 days alone", "Heat, clouds, and nobody there to help.", "days", "days"], ["Make the real one", "All the parts, and your own program to copy.", "real", "real"]],
      card: (r) => ({ build: { n: 0, big: "5 parts", label: "in the right place", say: "Tank, pump, hose, head and nails: just like on a real table.", bars: [], ask: ASK.build }, wire: { n: 0, big: "5 pads", label: "connected and tested", say: "Two nails, one signal, plus and minus. And you tested it before building it in.", bars: [], ask: ASK.wire }, teach: { n: 0, big: String(me.limit), label: "is your limit", say: "Below this number your keeper gives water for 3 seconds. Then it waits an hour and feels again.", bars: [{ name: "Dry soil", v: dry, text: String(dry), fill: "#c79a63" }, { name: "Your limit", v: me.limit, text: String(me.limit), fill: CORAL, main: true }, { name: "Wet soil", v: wet, text: String(wet), fill: "#1489e0" }], ask: ASK.teach }, days: { n: r.left || 0, big: (r.left || 0).toFixed(1) + " L", label: "of water left after 14 days", say: `It gave water ${r.n} times, and the plant is fine.`, bars: [{ name: "Water used", v: 2 - (r.left || 0), text: (2 - (r.left || 0)).toFixed(1) + " L", fill: "#1489e0" }, { name: "Water left", v: r.left || 0, text: (r.left || 0).toFixed(1) + " L", fill: "#2fc46c", main: true }], ask: ASK.days }, real: { n: 0, big: "8 parts", label: "for a real keeper", say: "The parts are the same, the steps are the same, and the program is yours.", bars: [], ask: ASK.real } })[r.mode],
      stats: () => S.mode === "build" ? [["Water in the tank", (water / 0.9 * 2).toFixed(1) + " L"]] : S.mode === "wire" ? [["Pads connected", CL.filter((q) => q.pad >= 0).length + " of 5"]] : [["Limit", String(me.limit)]],
      chartEmpty: "Every keeper that gets the plant through 14 days lands here.",
      row: (r) => [`${r.l} · ${r.s} s`, `${r.n.toFixed(1)} L`, r.n / 2 * 100, "#1489e0"],
      leave() {
        c.sound.hiss?.(0, 900);
      },
      debug: { goal: (k) => {
        const i = H.items[k];
        return this_.best(i);
      }, me, P, kp, slots: () => slots, sim: () => sim, at: (v) => {
        at = v;
      }, built, put: () => put, phase: () => S.phase }
    };
    this_.best = (i) => API.bestTarget(i);
    return API;
    function press() {
      if (runW > 0) return;
      tests++;
      runW = 1.6;
      board.press(0);
      c.sound.pop(300, 0.12, 1);
      c.relay();
      c.refresh();
    }
    function showB() {
      const n = read();
      cheer(place().off + RX, 3.6, 1.6, 1.6);
      if (S.phase === "dry") {
        dry = n;
        c.go("can");
      } else {
        wet = n;
        c.go("limit");
      }
    }
    function over() {
      res = judge(sim);
      if (res.ok) {
        c.addRun({ k: "days", n: +(res.left / 1e3).toFixed(2), l: me.limit, s: me.sec });
        c.win({ m: "days", left: res.left / 1e3, n: res.drinks }, stars);
      } else {
        c.chord(false);
        c.go("verdict");
      }
    }
  }
});
export {
  keep_lab_default as default
};
