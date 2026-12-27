// app/labs/rain-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp3, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet } from "../core/scene.js";
import { playSet } from "../core/play.js";
import { label } from "../core/rice.js";
import { mesh as mesh2 } from "../core/kit.js";
import { halo as halo2 } from "../core/hero.js";
import { crowd as crowd2 } from "../core/jelly.js";

// app/core/smog.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, box, print, FONT } from "../core/kit.js";
import { LUM } from "../core/stage.js";
import { FBM } from "../core/blaze.js";
import { flesh, metal, clear, halo } from "../core/hero.js";
import { crowd } from "../core/jelly.js";
import { sweep, lump } from "../core/torso.js";
import { lathe } from "../core/play.js";
import { sign } from "../core/salt.js";
import { makeStory } from "../core/story.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
var OUT = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
var Q = new T.Quaternion();
var EU = new T.Euler();
var SV = V();
var C = new T.Color();
var C2 = new T.Color();
var TAU = 6.28318;
var rnd = (i) => {
  const v = Math.sin(i * 127.1 + 3.7) * 43758.5453;
  return v - Math.floor(v);
};
var HW = 4.65;
var ZB = -2.35;
var ZF = 1.9;
var BOT = -1.42;
var WL = -0.13;
var PLACE = [[2.35, -1.15], [3.8, -1.05]];
var STAT = [1.42, 1];
var LAKE = [-2.15, 1.9, 2.15, 1.55];
var bump2 = (x, z, a, b, c, d) => Math.exp(-(((x - a) / c) ** 2) - ((z - b) / d) ** 2);
var lakeD = (x, z) => ((x - LAKE[0]) / LAKE[2]) ** 2 + ((z - LAKE[1]) / LAKE[3]) ** 2;
var land = (x, z) => {
  const flat = clamp((x + 0.9) / 0.8, 0, 1);
  let h = 1.05 * bump2(x, z, -3.5, -2.2, 1.5, 1) + 0.62 * bump2(x, z, -1.6, -2.5, 1.2, 0.7) + 0.5 * bump2(x, z, 1, -2.75, 1.6, 0.6) + 0.55 * bump2(x, z, 4.5, -2.7, 1.1, 0.7);
  h += (0.045 * Math.sin(x * 2.3 + z * 1.7) + 0.035 * Math.sin(x * 4.1 - z * 3.3)) * (1 - flat * 0.85);
  const d = lakeD(x, z);
  if (d < 1.5) {
    const k = clamp((1.12 - d) / 1.12, 0, 1);
    h = mix(h, -0.1 - 1 * Math.sin(Math.min(1, k * 1.15) * 1.5708) ** 1.25, clamp((1.5 - d) / 0.42, 0, 1));
  }
  return h;
};
var grid = (nu, nv, f) => {
  const p = [], c = [], ao = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const [x, y, z, h, a = 1] = f(i / nu, j / nv);
    p.push(x, y, z);
    C.set(h);
    c.push(C.r, C.g, C.b);
    ao.push(a);
    if (i < nu && j < nv) {
      const q = j * (nu + 1) + i;
      ix.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  g.setAttribute("ao", new T.Float32BufferAttribute(ao, 1));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
};
var hexMix = (a, b, k) => "#" + C.set(a).lerp(C2.set(b), clamp(k, 0, 1)).getHexString();
var SOIL = (d, x) => {
  const w = d + 0.05 * Math.sin(x * 3.1) + 0.03 * Math.sin(x * 7.7 + 1);
  return w < 0.09 ? "#4d7a2c" : w < 0.3 ? "#5c3a20" : w < 0.34 ? "#6d4526" : w < 0.66 ? "#96602f" : w < 0.7 ? "#a87038" : w < 1.02 ? "#c49258" : "#a39a8c";
};
function makeLand(parent, low) {
  const g = new T.Group();
  parent.add(g);
  const soil = flesh("#fff", { vc: true, gloss: 0.15, sss: 0.4, bump: 0.35 }), green = flesh("#fff", { vc: true, gloss: 0.12, sss: 0.9, bump: 0.28 }), U = { t: { value: 0 }, dead: { value: 0 }, wet: { value: 0 }, dirt: { value: 0 }, lum: LUM };
  mesh(box(HW * 2 + 0.55, 0.2, ZF - ZB + 0.5, 0.1), flesh("#fbf7ef", { gloss: 0.8 }), 0, BOT - 0.08, (ZF + ZB) / 2, g);
  const top = mesh(grid(low ? 90 : 130, low ? 44 : 64, (u, v) => {
    const x = mix(-HW, HW, u), z = mix(ZB, ZF, v), h = land(x, z), d = lakeD(x, z), n = 0.5 + 0.5 * Math.sin(x * 3.7 + Math.sin(z * 2.9) * 2) * Math.sin(z * 4.3 + x), road = Math.abs(z - (0.22 + 0.16 * Math.sin(x * 1.3))) < 0.13 && x > -1;
    let c = hexMix("#6fb53e", "#a5d65a", n);
    c = hexMix(c, "#4f9636", clamp(h * 0.9, 0, 0.7));
    if (d < 1.28) c = hexMix(c, "#ecd6a0", (1.28 - d) / 0.22);
    if (d < 0.8) c = hexMix("#d9bf86", "#6f7a55", (0.8 - d) * 2.2);
    if (road) c = "#e3cfa6";
    return [x, h, z, c, h < WL ? 0.8 : 1];
  }), green, 0, 0, 0, g);
  top.receiveShadow = true;
  const face = (nu, f) => mesh(grid(nu, 14, (u, v) => {
    const [x, z] = f(u), h = land(x, z), y = mix(h, BOT, v);
    return [x, y, z, SOIL(h - y + (lakeD(x, z) < 1.1 ? 0.28 : 0), x + z), 1 - 0.25 * v];
  }), soil, 0, 0, 0, g);
  face(120, (u) => [mix(-HW, HW, u), ZF]);
  face(40, (u) => [HW, mix(ZF, ZB, u)]);
  face(40, (u) => [-HW, mix(ZB, ZF, u)]);
  const st = crowd(46, new T.DodecahedronGeometry(1, 1), flesh("#fff", { inst: true, gloss: 0.3 }), g);
  for (let i = 0; i < 46; i++) {
    const x = mix(-HW + 0.2, HW - 0.2, rnd(i)), h = land(x, ZF), y = mix(h - 0.4, BOT + 0.15, rnd(i + 0.4));
    if (h - y < 0.3) {
      st.off(i);
      continue;
    }
    st.set(i, x, y, ZF - 0.015, SV.set(0.05 + rnd(i + 0.7) * 0.09, 0.04 + rnd(i + 0.8) * 0.05, 0.05), ["#cfc4b2", "#8f877b", "#b7a68a", "#e0d6c4"][i % 4], Q.setFromEuler(EU.set(0, 0, rnd(i) * 3)));
  }
  st.done();
  const xs = [];
  for (let i = 0; i <= 80; i++) {
    const x = mix(LAKE[0] - LAKE[2] * 1.06, LAKE[0] + LAKE[2] * 1.06, i / 80);
    if (land(x, ZF) < WL && x > -HW) xs.push(x);
  }
  const fp = [], fi = [];
  xs.forEach((x, i) => {
    const y0 = land(x, ZF);
    for (let j = 0; j <= 6; j++) fp.push(x, mix(y0, WL, j / 6), 0);
    if (i) for (let j = 0; j < 6; j++) {
      const a = (i - 1) * 7 + j, b = i * 7 + j;
      fi.push(a, b, a + 1, a + 1, b, b + 1);
    }
  });
  const fg = new T.BufferGeometry();
  fg.setAttribute("position", new T.Float32BufferAttribute(fp, 3));
  fg.setIndex(fi);
  const waterF = mesh(fg, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 p;uniform float t,dead;uniform vec3 lum;${FBM}void main(){float d=clamp((-p.y-${(-WL).toFixed(2)})/1.0,0.,1.);vec3 live=mix(vec3(.22,.74,.76),vec3(.02,.24,.36),pow(d,.8)),gone=mix(vec3(.62,.88,.98),vec3(.30,.64,.86),d);vec3 c=mix(live,gone,dead);float r=fb(vec2(p.x*2.2+p.y*1.3+t*.12,t*.10));float ray=smoothstep(.45,.80,r)*(1.-d);c+=ray*.32;float ca=pow(1.-abs(fb(vec2(p.x*3.4,p.y*3.4)+vec2(t*.10,t*.07))-.5)*2.,9.);c+=ca*.22*(1.-d*.4);float e=smoothstep(.05,.0,abs(p.y+${(-WL).toFixed(2)}));c=mix(c,vec3(.94,.99,1.),e*.75);gl_FragColor=vec4(c*lum,mix(mix(.20,.50,d),mix(.46,.66,d),dead)+e*.4);${OUT}}` }), 0, 0, ZF + 4e-3, g);
  waterF.castShadow = false;
  waterF.renderOrder = 10;
  waterF.userData.fit = false;
  const sN = 70, sM = 26, sp = [], si = [];
  for (let j = 0; j <= sM; j++) for (let i = 0; i <= sN; i++) sp.push(mix(LAKE[0] - LAKE[2] * 1.1, LAKE[0] + LAKE[2] * 1.1, i / sN), WL, mix(LAKE[1] - LAKE[3] * 1.12, ZF, j / sM));
  const inL = (q) => sp[q * 3] > -HW && land(sp[q * 3], sp[q * 3 + 2]) < WL + 0.035;
  for (let j = 0; j < sM; j++) for (let i = 0; i < sN; i++) {
    const a = j * (sN + 1) + i, b = a + sN + 1;
    if (inL(a) && inL(b) && inL(a + 1)) si.push(a, b, a + 1);
    if (inL(b + 1) && inL(b) && inL(a + 1)) si.push(a + 1, b, b + 1);
  }
  const sg = new T.BufferGeometry();
  sg.setAttribute("position", new T.Float32BufferAttribute(sp, 3));
  sg.setIndex(si);
  const waterT = mesh(sg, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 p;uniform float t,dead,wet,dirt;uniform vec3 lum;${FBM}void main(){vec2 q=p.xz*1.8;float f=fb(q+vec2(fb(q*1.4+t*.14),fb(q*1.3-t*.11))*1.2);vec3 live=mix(vec3(.05,.42,.50),vec3(.36,.82,.82),f),gone=mix(vec3(.55,.80,.90),vec3(.86,.96,.98),f);vec3 c=mix(live,gone,dead);c+=smoothstep(.62,.78,fb(q*2.4+t*.25))*.40;for(int i=0;i<7;i++){float k=float(i),n=floor(t*1.5+k*.143);vec2 o=vec2(fract(sin(k*7.1+n*3.7)*43.7)*3.6-3.95,fract(sin(k*3.3+n*9.1)*71.3)*1.4+.45);float a=fract(t*1.5+k*.143);c+=wet*.75*smoothstep(.035,.0,abs(length(p.xz-o)-a*.30))*(1.-a);}gl_FragColor=vec4(c*lum,.86);${OUT}}` }), 0, 0, 0, g);
  waterT.castShadow = false;
  waterT.renderOrder = 9;
  waterT.userData.fit = false;
  const NW = 26, weed = [...Array(NW)].map((_, i) => {
    const x = mix(LAKE[0] - 1.65, LAKE[0] + 1.65, rnd(i + 90)), z = ZF - 0.1 - rnd(i + 91) * 0.55, h = 0.22 + rnd(i + 92) * 0.38, y = land(x, z);
    const m = mesh(sweep([...Array(7)].map((_2, j) => [Math.sin(j * 0.9 + i) * 0.05, j / 6 * h, 0]), (u) => 0.03 * (1 - 0.75 * u), { seg: 18, round: 7 }), flesh(["#3f9d3a", "#62b84a", "#2e8a55"][i % 3], { gloss: 0.5, sss: 1.2 }), x, y - 0.02, z, g);
    m.castShadow = false;
    m.visible = y < WL - 0.3;
    return m;
  });
  const fishG = /* @__PURE__ */ (() => {
    const parts = [], add = (geo, hex) => {
      const q = geo.index ? geo.toNonIndexed() : geo, n = q.attributes.position.count, c = new Float32Array(n * 3), a = new Float32Array(n).fill(1), P = q.attributes.position;
      for (let i = 0; i < n; i++) {
        C.set(typeof hex === "function" ? hex(P.getX(i), P.getY(i), P.getZ(i)) : hex);
        c.set([C.r, C.g, C.b], i * 3);
      }
      for (const k of ["uv", "uv1"]) q.deleteAttribute(k);
      q.setAttribute("color", new T.BufferAttribute(c, 3));
      q.setAttribute("ao", new T.BufferAttribute(a, 1));
      parts.push(q);
    };
    return (a, b) => {
      parts.length = 0;
      add(lump(0.2, 0.115, 0.065, (x, y, z) => {
        const k = x < 0 ? 1 - 0.62 * x * x : 1;
        return [x, y * k, z * k];
      }, 30), (x, y) => y < -0.045 ? "#fff3df" : Math.abs(x - 0.04) < 0.022 || Math.abs(x + 0.07) < 0.018 ? b : a);
      add(new T.ConeGeometry(0.095, 0.15, 5, 1).scale(1, 1, 0.25).rotateZ(-1.5708).translate(-0.235, 0, 0), b);
      add(new T.ConeGeometry(0.06, 0.12, 4, 1).scale(1.3, 1, 0.22).rotateZ(0.5).translate(-0.01, 0.125, 0), b);
      for (const s of [-1, 1]) {
        add(new T.SphereGeometry(0.024, 12, 8).translate(0.125, 0.025, s * 0.048), "#ffffff");
        add(new T.SphereGeometry(0.013, 10, 8).translate(0.133, 0.025, s * 0.064), "#15161a");
      }
      return mergeGeometries(parts);
    };
  })();
  const NF = 9, fm = flesh("#fff", { vc: true, gloss: 1.3, sss: 0.8 }), FC = [["#ff8a24", "#d94f12"], ["#4aa8ff", "#1f5fc9"], ["#ffd13a", "#e08a12"]], FG = FC.map(([a, b]) => fishG(a, b)), fish2 = [...Array(NF)].map((_, i) => {
    const q = new T.Group(), m = mesh(FG[i % 3], fm, 0, 0, 0, q);
    m.castShadow = false;
    g.add(q);
    q.userData = { p: rnd(i + 40) * TAU, s: 0.5 + rnd(i + 41) * 0.45, y: -0.36 - rnd(i + 42) * 0.42, z: ZF - 0.1 - rnd(i + 43) * 0.3, r: 0.75 + rnd(i + 44) * 0.65, k: 1 };
    return q;
  });
  return { g, U, waterF, tick(f, t, o) {
    const s = f * (calm ? 0.3 : 1);
    U.t.value += s;
    U.dead.value += (1 - o.fish - U.dead.value) * damp(4, f);
    U.wet.value += (o.rain - U.wet.value) * damp(4, f);
    U.dirt.value = o.dirt;
    weed.forEach((m, i) => {
      const k = clamp(1.35 * o.fish - rnd(i) * 0.35, 0.02, 1);
      m.scale.set(1, k, 1);
      m.rotation.z = 0.16 * Math.sin(t * 1.3 + i);
      m.material.uniforms.c.value.set(["#3f9d3a", "#62b84a", "#2e8a55"][i % 3]).lerp(C2.set("#a48a4e"), 1 - k);
    });
    fish2.forEach((q, i) => {
      const u = q.userData, on = i / NF < o.fish - 0.02 || o.fish > 0.98 ? 1 : 0;
      u.k += (on - u.k) * damp(3, f);
      q.visible = u.k > 0.03;
      if (!q.visible) return;
      u.p += s * u.s * (o.calm ? 1 : 1.3);
      const x = LAKE[0] + Math.sin(u.p) * u.r * 1.25, dir = Math.cos(u.p) > 0 ? 1 : -1, y = Math.max(land(x, u.z) + 0.12, u.y + 0.06 * Math.sin(t * 1.7 + i * 2) - (1 - u.k) * 0.3);
      q.position.set(x, y, u.z);
      q.rotation.y = damp2(q.rotation.y, dir > 0 ? 0.12 * Math.sin(t * 7 + i) : Math.PI + 0.12 * Math.sin(t * 7 + i), f);
      q.rotation.z = 0.12 * Math.cos(t * 1.7 + i * 2) * dir;
      q.scale.setScalar(1.18 * u.k);
    });
  } };
}
var damp2 = (a, b, f) => a + (b - a) * damp(7, f);
function makeWood(parent, low) {
  const g = new T.Group();
  parent.add(g);
  const NT = low ? 42 : 62, L = [];
  for (let i = 0; L.length < NT && i < 1500; i++) {
    const x = mix(-HW + 0.25, 4.4, rnd(i + 300) ** 1.45), z = mix(ZB + 0.25, ZF - 0.5, rnd(i + 300.4)), d = lakeD(x, z);
    if (d < 1.42 || x > -0.95 && z > -1.95 || Math.hypot(x - STAT[0], z - STAT[1]) < 1.1 || L.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.36)) continue;
    L.push([x, z, 0.72 + rnd(i + 0.7) * 0.62, rnd(i + 0.9) > 0.72 ? 1 : 0]);
  }
  const jag = (r, h, y, n = 13) => {
    const a2 = new T.ConeGeometry(r, h, n, 3), p = a2.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const yy = p.getY(i), k = clamp(0.5 - yy / h, 0, 1), an = Math.atan2(p.getZ(i), p.getX(i)), s = 1 + 0.16 * k * Math.sin(an * 6 + y * 9);
      p.setXYZ(i, p.getX(i) * s, yy - 0.07 * k * (0.5 + 0.5 * Math.sin(an * 6 + y * 9)), p.getZ(i) * s);
    }
    a2.translate(0, y, 0);
    a2.computeVertexNormals();
    return a2;
  }, pine = mergeGeometries([jag(0.33, 0.52, 0.46), jag(0.265, 0.48, 0.74), jag(0.19, 0.44, 1.02)]), ball2 = mergeGeometries([[0, 0.78, 0, 0.3], [-0.19, 0.66, 0.08, 0.22], [0.2, 0.68, 0.02, 0.23], [0.03, 0.98, 0.03, 0.21], [0.06, 0.7, 0.2, 0.2]].map(([x, y, z, r]) => new T.IcosahedronGeometry(r, 2).translate(x, y, z))), twig = (() => {
    const P = [sweep([[0, 0, 0], [0.02, 0.5, 0], [-0.01, 1.12, 0]], (u) => 0.042 * (1 - 0.8 * u), { seg: 12, round: 7 })];
    for (let i = 0; i < 8; i++) {
      const a2 = i * 2.4, y = 0.36 + i * 0.085, r = 0.26 - i * 0.022;
      P.push(sweep([[0, y, 0], [Math.cos(a2) * r * 0.5, y + 0.05, Math.sin(a2) * r * 0.5], [Math.cos(a2) * r, y + 0.13, Math.sin(a2) * r]], (u) => 0.016 * (1 - 0.7 * u), { seg: 6, round: 5 }));
    }
    return mergeGeometries(P);
  })();
  const M = (o) => flesh("#fff", { inst: true, gloss: 0.15, sss: 1.1, bump: 0.3, ...o }), a = crowd(NT, pine, M(), g), b = crowd(NT, ball2, M(), g), w = crowd(NT, twig, flesh("#fff", { inst: true, gloss: 0.15, sss: 0.4 }), g);
  for (const q of [a, b, w]) {
    q.im.castShadow = true;
  }
  let was = -1;
  L.forEach(([x, z, s], i) => {
    w.set(i, x, land(x, z) - 0.03, z, s, hexMix("#7a5230", "#5b4634", rnd(i)), Q.setFromAxisAngle(V(0, 1, 0), i));
    if (L[i][3]) a.off(i);
    else b.off(i);
  });
  w.done();
  const Y = V(0, 1, 0);
  return { g, set(k) {
    if (Math.abs(k - was) < 4e-3) return;
    was = k;
    L.forEach(([x, z, s, r], i) => {
      const q = clamp((k - rnd(i + 5) * 0.5) / 0.5, 0, 1), c = q > 0.55 ? hexMix("#e0a02a", r ? "#7cc142" : ["#2f8f4a", "#3da052", "#25803f"][i % 3], (q - 0.55) / 0.3) : hexMix("#8a5a28", "#e0a02a", q / 0.55), e = Math.max(1e-3, ease(clamp(q * 1.25, 0, 1))), o = r ? b : a;
      o.set(i, x, land(x, z) - 0.02 + (1 - e) * 0.5 * s, z, SV.set(s * e, s * Math.min(1, e * 1.1), s * e), c, Q.setFromAxisAngle(Y, i * 1.7));
    });
    a.done();
    b.done();
  } };
}
function makeHomes(parent) {
  const g = new T.Group();
  parent.add(g);
  const wm = flesh("#fff", { vc: true, gloss: 0.2, sss: 0.7, bump: 0.08 }), P = [], win = [], put = (geo, hex) => {
    const q = geo.index ? geo.toNonIndexed() : geo, n = q.attributes.position.count, c = new Float32Array(n * 3);
    C.set(hex);
    for (let i = 0; i < n; i++) c.set([C.r, C.g, C.b], i * 3);
    for (const k of ["uv", "uv1"]) q.deleteAttribute(k);
    q.setAttribute("color", new T.BufferAttribute(c, 3));
    q.setAttribute("ao", new T.BufferAttribute(new Float32Array(n).fill(1), 1));
    P.push(q);
  }, tr = (geo, m2) => geo.applyMatrix4(m2), M4 = new T.Matrix4();
  [[-0.55, -1.05, 0.82, 0.8, 0.74, "#ffe3b3", "#d8503a", 0.25], [0.42, -1.62, 0.9, 1.05, 0.78, "#ffd0c2", "#4a7fc0", -0.08], [1.3, -1.55, 0.74, 0.78, 0.7, "#e6f0ff", "#e08a2e", -0.2], [0.3, -0.55, 0.82, 0.7, 0.72, "#fff0d8", "#3f9d6a", 0.06], [1.2, -0.5, 0.74, 0.86, 0.68, "#ffdfe6", "#8a5cc0", -0.12], [-0.42, -0.1, 0.66, 0.58, 0.62, "#e8f6dc", "#d86a4a", 0.35]].forEach(([x, z, w, h, d, wall, roof, ry]) => {
    const y = land(x, z) - 0.04;
    M4.makeRotationY(ry).setPosition(x, y, z);
    put(tr(box(w, h, d, 0.035).translate(0, h / 2, 0), M4), wall);
    put(tr(box(w + 0.05, 0.07, d + 0.05, 0.02).translate(0, 0.035, 0), M4), "#b9a58c");
    const s = new T.Shape();
    s.moveTo(-w / 2 - 0.11, -0.05);
    s.lineTo(0, 0.46);
    s.lineTo(w / 2 + 0.11, -0.05);
    s.lineTo(w / 2 + 0.05, -0.09);
    s.lineTo(0, 0.37);
    s.lineTo(-w / 2 - 0.05, -0.09);
    s.closePath();
    put(tr(new T.ExtrudeGeometry(s, { depth: d + 0.2, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }).translate(0, h, -d / 2 - 0.1), M4), roof);
    const f = new T.Shape();
    f.moveTo(-w / 2, -0.02);
    f.lineTo(0, 0.4);
    f.lineTo(w / 2, -0.02);
    f.closePath();
    put(tr(new T.ExtrudeGeometry(f, { depth: d - 0.04, bevelEnabled: false }).translate(0, h, -d / 2 + 0.02), M4), wall);
    put(tr(box(0.11, 0.36, 0.11, 0.015).translate(w * 0.26, h + 0.34, -d * 0.15), M4), "#a8553f");
    put(tr(box(0.16, 0.28, 0.04, 0.02).translate(0, 0.15, d / 2 + 0.01), M4), "#7a4a2a");
    for (const [a, b] of h > 0.75 ? [[-0.27, 0.3], [0.27, 0.3], [-0.27, 0.68], [0.27, 0.68], [0, 0.68]] : [[-0.27, 0.52], [0.27, 0.52]]) {
      win.push([V(a * w, b * h, d / 2 + 0.012).applyMatrix4(M4), ry]);
      put(tr(box(0.19, 0.21, 0.03, 0.01).translate(a * w, b * h, d / 2), M4), "#ffffff");
    }
  });
  {
    const x = 0.38, z = -2.02, y = land(x, z) - 0.05;
    put(box(0.46, 1.9, 0.46, 0.03).translate(x, y + 0.95, z), "#fff3dc");
    put(new T.ConeGeometry(0.42, 0.62, 4).rotateY(0.785).translate(x, y + 2.2, z), "#3f7f9f");
    put(new T.CylinderGeometry(0.15, 0.15, 0.03, 26).rotateX(1.5708).translate(x, y + 1.55, z + 0.24), "#ffffff");
    put(box(0.015, 0.1, 0.02, 4e-3).translate(x, y + 1.59, z + 0.265), "#22262e");
    put(box(0.08, 0.015, 0.02, 4e-3).translate(x + 0.035, y + 1.55, z + 0.265), "#22262e");
  }
  const m = mesh(mergeGeometries(P), wm, 0, 0, 0, g);
  m.castShadow = m.receiveShadow = true;
  const gl = crowd(win.length, new T.PlaneGeometry(0.13, 0.15), new T.MeshBasicMaterial({ toneMapped: false }), g), hal = win.map(() => null);
  void hal;
  const lamp = [[-0.95, 0.42], [0.05, 0.46], [2.05, 0.36], [2.9, 0.2]].map(([x, z]) => {
    const y = land(x, z), q = new T.Group();
    q.position.set(x, y, z);
    g.add(q);
    mesh(new T.CylinderGeometry(0.018, 0.024, 0.62, 10), flesh("#3a4654", { gloss: 0.7 }), 0, 0.31, 0, q);
    const bm = new T.MeshBasicMaterial({ color: "#fff", toneMapped: false });
    mesh(new T.SphereGeometry(0.055, 16, 12), bm, 0, 0.66, 0, q).castShadow = false;
    const h = halo("#ffd98a", 0.75, 0.8, 11);
    h.position.set(0, 0.66, 0.04);
    q.add(h);
    return { bm, h };
  });
  let was = -1;
  return { g, lights(k) {
    if (Math.abs(k - was) < 0.01) return;
    was = k;
    win.forEach(([p, ry], i) => {
      const on = i * 7 % win.length / win.length < k - 0.01;
      gl.set(i, p.x + Math.sin(ry) * 0.012, p.y, p.z + 0.012, 1, on ? "#ffd35a" : "#40506a", Q.setFromAxisAngle(V(0, 1, 0), ry));
    });
    gl.done();
    lamp.forEach((l, i) => {
      const on = i / 4 < k - 0.01;
      l.bm.color.set(on ? "#fff0b8" : "#8a929c");
      l.h.power(on ? 0.8 : 0);
    });
  } };
}
var brick = () => flesh("#c4614a", { deep: "#6e2a1c", gloss: 0.15, bump: 0.3 });
var pale = () => flesh("#f4efe6", { gloss: 0.5 });
var BUILD = {
  coal(g) {
    mesh(lathe([[0, 0], [0.34, 0], [0.3, 0.12], [0.215, 2.55], [0.27, 2.58], [0.27, 2.72], [0.18, 2.72], [0.17, 2.4], [0, 2.4]], 40), brick(), 0.26, 0, -0.05, g);
    for (const y of [2.05, 2.32]) mesh(new T.CylinderGeometry(0.232, 0.238, 0.13, 40), pale(), 0.26, y, -0.05, g);
    mesh(box(0.98, 0.72, 0.82, 0.05), flesh("#8f7a6c", { gloss: 0.25, bump: 0.15 }), -0.28, 0.36, 0, g);
    for (let i = 0; i < 3; i++) {
      const s = new T.Shape();
      s.moveTo(0, 0);
      s.lineTo(0.32, 0);
      s.lineTo(0, 0.22);
      s.closePath();
      mesh(new T.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }), flesh("#5d6a78", { gloss: 0.5 }), -0.76 + i * 0.32, 0.72, -0.4, g);
    }
    mesh(new T.TorusGeometry(0.17, 0.035, 12, 30, Math.PI), flesh("#4a4f57", { gloss: 0.6 }), -0.28, 0.2, 0.42, g);
    const fire = mesh(new T.CircleGeometry(0.155, 30, 0, Math.PI), new T.MeshBasicMaterial({ color: "#241812", toneMapped: false }), -0.28, 0.2, 0.418, g);
    fire.castShadow = false;
    const h = halo("#ff8a2a", 0.95, 1, 11);
    h.position.set(-0.28, 0.24, 0.55);
    g.add(h);
    const c = crowd(16, new T.DodecahedronGeometry(1, 0), flesh("#fff", { inst: true, gloss: 1.2, sss: 0.2 }), g);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = 0.26 * Math.sqrt(i / 16);
      c.set(i, 0.3 + Math.cos(a) * r, 0.06 + 0.16 * (1 - r / 0.26), 0.56 + Math.sin(a) * r * 0.8, 0.085, i % 5 ? "#23262d" : "#3a3f49", Q.setFromEuler(EU.set(i, i * 2, 0)));
    }
    c.done();
    g.userData.burn = (k) => {
      fire.material.color.set("#241812").lerp(C.set("#ffb23a"), k);
      h.power(k * 0.9);
    };
  },
  filter(g) {
    BUILD.coal(g);
    const m = flesh("#35b06a", { gloss: 0.9 });
    mesh(new T.CylinderGeometry(0.27, 0.27, 0.95, 36), m, 0.74, 0.62, 0.12, g);
    mesh(new T.SphereGeometry(0.27, 32, 16, 0, TAU, 0, 1.571), m, 0.74, 1.095, 0.12, g);
    mesh(sweep([[0.74, 1.3, 0.12], [0.74, 1.62, 0.1], [0.55, 1.74, 0], [0.32, 1.7, -0.03]], 0.075, { seg: 30, round: 14 }), metal("#d8dfe6", { rough: 0.3 }), 0, 0, 0, g);
    for (const y of [0.38, 0.62, 0.86]) mesh(new T.TorusGeometry(0.275, 0.022, 10, 40).rotateX(1.571), pale(), 0.74, y, 0.12, g);
  },
  gas(g) {
    const m = metal("#e3e9ef", { rough: 0.28 });
    for (const [x, z, s] of [[-0.42, 0, 1], [0.12, -0.22, 0.82]]) {
      mesh(new T.SphereGeometry(0.42 * s, 40, 28), m, x, 0.52 * s, z, g);
      mesh(new T.TorusGeometry(0.425 * s, 0.025, 10, 50).rotateX(1.571), flesh("#2f86d8", { gloss: 0.8 }), x, 0.52 * s, z, g);
      for (let i = 0; i < 4; i++) {
        const a = i * 1.571 + 0.6;
        mesh(new T.CylinderGeometry(0.02, 0.02, 0.5 * s, 8), m, x + Math.cos(a) * 0.3 * s, 0.22 * s, z + Math.sin(a) * 0.3 * s, g);
      }
    }
    mesh(new T.CylinderGeometry(0.08, 0.11, 1.6, 26), m, 0.62, 0.8, 0.05, g);
    for (const y of [1, 1.35]) mesh(new T.CylinderGeometry(0.095, 0.098, 0.09, 26), flesh("#2f86d8", { gloss: 0.8 }), 0.62, y, 0.05, g);
    mesh(box(0.5, 0.38, 0.5, 0.05), flesh("#2f86d8", { gloss: 0.6 }), 0.32, 0.19, 0.4, g);
  },
  wind(g) {
    mesh(lathe([[0, 0], [0.1, 0], [0.045, 2.75], [0, 2.75]], 26), pale(), 0, 0, 0, g);
    mesh(box(0.15, 0.15, 0.38, 0.06), pale(), 0, 2.8, 0.04, g);
    const r = new T.Group();
    r.position.set(0, 2.8, 0.27);
    g.add(r);
    for (let i = 0; i < 3; i++) {
      const h = new T.Group();
      h.rotation.z = i * TAU / 3;
      r.add(h);
      mesh(lump(0.075, 0.6, 0.022, (x, y, z) => [x * (1 - 0.45 * y) + 0.25 * (y + 1) * 0.12, y, z], 20), pale(), 0, 0.64, 0, h);
    }
    mesh(new T.SphereGeometry(0.075, 22, 16), flesh("#e5402f", { gloss: 1 }), 0, 0, 0.03, r);
    g.userData.rotor = r;
  },
  off(g) {
    const s = crowd(14, new T.CylinderGeometry(0.01, 0.012, 1, 6).translate(0, 0.5, 0), flesh("#fff", { inst: true }), g), f = crowd(14, lump(1, 0.55, 1, null, 16), flesh("#fff", { inst: true, sss: 1.3 }), g);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, r = 0.52 * Math.sqrt((i + 0.5) / 14), h = 0.2 + rnd(i) * 0.14;
      s.set(i, Math.cos(a) * r, 0, Math.sin(a) * r * 0.8, SV.set(1, h, 1), "#4f9d3a");
      f.set(i, Math.cos(a) * r, h, Math.sin(a) * r * 0.8, 0.062, ["#ff6f9e", "#ffd23f", "#ffffff", "#b07cff"][i % 4]);
    }
    s.done();
    f.done();
  }
};
var TOPS = { coal: [0.26, 2.75, -0.05], filter: [0.26, 2.75, -0.05], gas: [0.62, 1.62, 0.05] };
function makePlace(parent, [x, z]) {
  const g = new T.Group(), all = {};
  parent.add(g);
  g.position.set(x, land(x, z) - 0.03, z);
  let now = "", pop = 1;
  return { g, get kind() {
    return now;
  }, set(k) {
    if (k === now) return;
    now = k;
    pop = 0;
    if (!all[k]) {
      all[k] = new T.Group();
      BUILD[k](all[k]);
      g.add(all[k]);
    }
    for (const q in all) all[q].visible = q === k;
  }, burn(k) {
    all[now]?.userData.burn?.(k);
  }, tick(f) {
    pop = Math.min(1, pop + f * 2.2);
    g.scale.setScalar(pop >= 1 ? 1 : 1 - Math.cos(pop * 8) * Math.exp(-pop * 5));
    const r = all.wind?.userData.rotor;
    if (r) r.rotation.z -= f * 1.8;
  } };
}
function makeToken(k) {
  const g = new T.Group(), hue = { coal: "#4a4f57", filter: "#35b06a", gas: "#2f86d8", wind: "#e5402f", off: "#ffb84a" }[k], b = new T.Group();
  mesh(lathe([[0, 0], [0.6, 0], [0.64, 0.04], [0.63, 0.12], [0.56, 0.16], [0, 0.16]], 60), flesh("#fbf7ef", { gloss: 0.8 }), 0, 0, 0, g);
  mesh(new T.TorusGeometry(0.605, 0.035, 12, 60).rotateX(1.571), flesh(hue, { gloss: 1 }), 0, 0.13, 0, g);
  BUILD[k](b);
  b.userData.burn?.(0.8);
  const s = { coal: 0.4, filter: 0.4, gas: 0.58, wind: 0.4, off: 0.82 }[k];
  b.scale.setScalar(s);
  b.position.set(k === "gas" ? -0.04 : 0, 0.16, -0.05);
  g.add(b);
  g.userData = { mouth: 1.25, hit: [0.62, 1.25], rotor: b.userData.rotor };
  return g;
}
function makeCoal() {
  const g = new T.Group();
  mesh(lathe([[0, 0], [0.46, 0], [0.58, 0.22], [0.54, 0.24], [0.42, 0.06], [0, 0.06]], 50), metal("#aeb8c2", { rough: 0.4 }), 0, 0, 0, g);
  const c = crowd(22, new T.DodecahedronGeometry(1, 0), flesh("#fff", { inst: true, gloss: 1.4, sss: 0.2, rim: "#9fb4d0" }), g);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4, r = 0.4 * Math.sqrt(i % 14 / 14), up = i > 13;
    c.set(i, Math.cos(a) * r * (up ? 0.6 : 1), 0.2 + (up ? 0.16 : 0) + 0.1 * (1 - r / 0.4), Math.sin(a) * r * (up ? 0.6 : 1), 0.13, i % 6 === 2 ? "#d8b92e" : "#23262d", Q.setFromEuler(EU.set(i, i * 2, i * 0.5)));
  }
  c.done();
  g.userData = { mouth: 0.75, hit: [0.62, 0.85] };
  return g;
}
function makeSky(parent, low) {
  const g = new T.Group();
  parent.add(g);
  const NC = low ? 58 : 84, puff = crowd(NC, new T.IcosahedronGeometry(1, low ? 2 : 3), flesh("#fff", { inst: true, gloss: 0, sss: 1.5, bump: 0.12, rim: "#ffffff" }), g), CL = [...Array(NC)].map((_, i) => {
    const c = i % 4, a = i * 2.39996, q = Math.sqrt((i >> 2) / (NC / 4));
    return { c, x: Math.cos(a) * q * 1.18, y: (1 - q) * 0.42 + 0.1 * Math.sin(a * 3) + (Math.sin(a) > 0 ? 0.1 : -0.05), z: Math.sin(a) * q * 0.55, r: mix(0.46, 0.22, q) * (0.85 + rnd(i) * 0.35) };
  }), CX = [[-3.3, 3.72, -0.5], [-1, 3.98, -1], [1.25, 3.78, -0.7], [3.3, 3.95, -1.1]];
  puff.im.castShadow = true;
  const NS = low ? 34 : 52, sm = crowd(NS, new T.IcosahedronGeometry(1, 2), flesh("#fff", { inst: true, gloss: 0, sss: 1.1, bump: 0.15 }), g), SM = [...Array(NS)].map(() => ({ l: 9 }));
  let si = 0, acc = 0, ct = 0;
  const NR = low ? 210 : 380, rm = new T.MeshBasicMaterial({ color: "#cfe6ff", transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false }), rain = new T.InstancedMesh(new T.CapsuleGeometry(0.011, 0.2, 3, 6), rm, NR), M4 = new T.Matrix4(), RD = [...Array(NR)].map((_, i) => [mix(-HW + 0.1, HW - 0.1, rnd(i + 7)), rnd(i + 7.3), mix(ZB + 0.2, ZF + 0.05, rnd(i + 7.6))]);
  rain.frustumCulled = false;
  rain.castShadow = false;
  rain.renderOrder = 17;
  rain.userData.fit = false;
  g.add(rain);
  const NP = 40, sp = crowd(NP, new T.TorusGeometry(1, 0.16, 6, 18).rotateX(1.571), new T.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }), g), SP = [...Array(NP)].map((_, i) => ({ q: rnd(i) }));
  let ck = 0, dk = 0;
  return { g, tick(f, t, o) {
    const s = f * (calm ? 0.3 : 1);
    ck += (o.cloud - ck) * damp(2.2, f);
    dk += (o.dirt - dk) * damp(1.8, f);
    ct += s * (o.fast ? 0.5 : 0.08);
    CL.forEach((p, i) => {
      const [cx, cy, cz] = CX[p.c], big = mix(0.62, 1.22, ck), x = cx + Math.sin(ct + p.c * 1.7) * 0.28;
      if (ck < 0.03) {
        puff.off(i);
        return;
      }
      const up = clamp(p.y / 0.5 + 0.5, 0, 1), c = hexMix(hexMix("#dfe8f2", "#5d5348", dk), hexMix("#ffffff", "#a59680", dk), up);
      puff.set(i, x + p.x * big * mix(0.62, 1.1, ck), cy + p.y * big + 0.03 * Math.sin(t * 0.9 + i), cz + p.z * big, p.r * big * clamp(ck * 3.2, 0, 1) * mix(1.12, 1, ck) * (1 + 0.04 * Math.sin(t * 1.1 + i * 2)), c);
    });
    puff.done();
    const T0 = o.chimneys.reduce((a, q) => a + q.k, 0);
    acc += s * T0 * (o.fast ? 9 : 5);
    while (acc > 1) {
      acc--;
      let r = Math.random() * T0, q = o.chimneys.find((q2) => (r -= q2.k) <= 0) || o.chimneys[0];
      Object.assign(SM[si++ % NS], { l: 0, at: q.at, hex: q.hex, s: q.s || 1, a: Math.random() * 6 });
    }
    SM.forEach((p, i) => {
      if (p.l >= 1) {
        sm.off(i);
        return;
      }
      p.l += s * (o.fast ? 0.42 : 0.28);
      const u = Math.min(1, p.l), e = u * u, x = p.at[0] - e * 1.5 + 0.06 * Math.sin(p.a + u * 7), y = p.at[1] + u * 1.15, z = p.at[2] + 0.08 * Math.cos(p.a + u * 6);
      sm.set(i, x, y, z, (0.09 + 0.3 * u) * p.s * Math.min(1, (1 - u) * 5) * Math.min(1, u * 12), hexMix(p.hex, dk > 0.3 ? "#8b7d6a" : "#f2f5f8", u * 0.8));
    });
    sm.done();
    rain.visible = o.rain > 0.02;
    if (rain.visible) {
      rm.color.set("#7fc0ff").lerp(C.set("#e2b51e"), dk * 0.9);
      RD.forEach((d, i) => {
        d[1] -= s * 1.75;
        const lo = lakeD(d[0], d[2]) < 0.95 ? WL : land(d[0], d[2]);
        if (d[1] < 0) d[1] += 1;
        rain.setMatrixAt(i, i / NR < o.rain ? M4.makeTranslation(d[0], mix(lo, 3.6, d[1]), d[2]) : M4.makeScale(0, 0, 0));
      });
      rain.instanceMatrix.needsUpdate = true;
    }
    SP.forEach((p, i) => {
      p.q += s * 2.2;
      if (p.q > 1 || p.x === void 0) {
        p.q = p.x === void 0 ? p.q : 0;
        p.x = mix(-HW + 0.3, HW - 0.3, Math.random());
        p.z = mix(ZB + 0.5, ZF - 0.1, Math.random());
        p.y = lakeD(p.x, p.z) < 0.95 ? WL + 0.01 : land(p.x, p.z) + 0.02;
      }
      if (o.rain < 0.1 || i / NP > o.rain) sp.off(i);
      else sp.set(i, p.x, p.y, p.z, 0.02 + 0.1 * p.q, dk > 0.5 ? "#f0dc8a" : "#e6f5ff");
    });
    sp.done();
  } };
}
function makeStatue() {
  const g = new T.Group(), U = { wear: { value: 0 }, lum: LUM }, mat = new T.ShaderMaterial({ uniforms: U, vertexShader: `uniform float wear;varying vec3 o,n;${FBM}void main(){o=position;n=normalize(mat3(modelMatrix)*normal);float f=fb(position.xy*3.+position.z*2.)*.6+fb(position.zy*7.)*.4;vec3 p=position-normal*wear*(.02+.13*f*f);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec3 o,n;uniform float wear;uniform vec3 lum;${FBM}void main(){vec3 N=normalize(n);float v=pow(1.-abs(fb(o.xy*1.6+o.z)-.5)*2.,8.);vec3 c=mix(vec3(.96,.95,.93),vec3(.70,.73,.78),v*.55);float run=fb(vec2(o.x*9.+o.z*7.,o.y*.9));float pit=fb(o.xy*12.+o.z*9.);c=mix(c,vec3(.40,.37,.32),wear*smoothstep(.42,.75,run)*.9);c*=1.-wear*smoothstep(.55,.75,pit)*.55;float l=.42+.68*max(dot(N,normalize(vec3(-.8,.75,.5))),0.)+.10*N.y;gl_FragColor=vec4(c*l*lum,1.);${OUT}}` }), S1 = (r, x, y, z, sx = 1, sy = 1, sz = 1, p2 = g) => {
    const m = mesh(new T.SphereGeometry(r, 28, 20), mat, x, y, z, p2);
    m.scale.set(sx, sy, sz);
    return m;
  };
  mesh(box(1.25, 0.22, 1.25, 0.04), mat, 0, 0.11, 0, g);
  mesh(box(0.98, 0.95, 0.98, 0.03), mat, 0, 0.68, 0, g);
  mesh(box(1.18, 0.14, 1.18, 0.04), mat, 0, 1.2, 0, g);
  const b = new T.Group();
  b.position.y = 1.27;
  g.add(b);
  S1(0.52, 0, 0.42, 0, 1, 0.95, 0.92, b);
  for (const s of [-1, 1]) {
    S1(0.22, s * 0.34, 0.14, 0.36, 1, 0.8, 1.3, b);
    S1(0.17, s * 0.46, 0.52, 0.18, 0.8, 1.5, 0.9, b);
    const e = S1(0.4, s * 0.56, 1.22, -0.06, 0.75, 1.05, 0.22, b);
    e.rotation.y = -s * 0.35;
    S1(0.05, s * 0.18, 1.3, 0.43, 1, 1, 1, b);
  }
  S1(0.5, 0, 1.18, 0.02, 1, 0.96, 0.95, b);
  const cu = new T.CatmullRomCurve3([V(0, 1.1, 0.42), V(0, 0.98, 0.66), V(0, 0.72, 0.78), V(0, 0.5, 0.72), V(0, 0.42, 0.9)]), tg = new T.TubeGeometry(cu, 26, 0.15, 12), p = tg.attributes.position;
  for (let i = 0; i <= 26; i++) {
    const s = 1.15 - i / 26 * 0.45, q = cu.getPoint(i / 26);
    for (let j = 0; j <= 12; j++) {
      const k = i * 13 + j;
      p.setXYZ(k, q.x + (p.getX(k) - q.x) * s, q.y + (p.getY(k) - q.y) * s, q.z + (p.getZ(k) - q.z) * s);
    }
  }
  tg.computeVertexNormals();
  const nose = new T.Group();
  b.add(nose);
  mesh(tg, mat, 0, 0, 0, nose);
  S1(0.105, 0, 0.42, 0.9, 1, 1, 1, nose);
  const pl = mesh(new T.PlaneGeometry(0.72, 0.3), new T.MeshStandardMaterial({ color: "#c9a24a", metalness: 0.8, roughness: 0.35 }), 0, 0.72, 0.496, g);
  pl.castShadow = false;
  let v = 0, fell = 0;
  return { g, U, nose, get off() {
    return fell > 0;
  }, reset() {
    fell = 0;
    v = 0;
    nose.position.set(0, 0, 0);
    nose.rotation.set(0, 0, 0);
  }, drop() {
    if (!fell) fell = 1e-3;
  }, tick(dt) {
    if (fell && nose.position.y > -0.78) {
      v += 5 * dt;
      nose.position.y = Math.max(-0.78, nose.position.y - v * dt);
      nose.position.z = Math.min(0.35, nose.position.z + dt * 0.8);
      nose.rotation.x = Math.min(1.15, nose.rotation.x + dt * 2);
      if (nose.position.y <= -0.78) {
        nose.position.z = 0.35;
        nose.rotation.x = 1.15;
        nose.rotation.z = 0.35;
        return true;
      }
    }
    return false;
  } };
}
var ICON = {
  lamp(x) {
    x.fillStyle = "#ffc928";
    x.beginPath();
    x.arc(128, 108, 58, 0, 7);
    x.fill();
    x.fillStyle = "#fff3c0";
    x.beginPath();
    x.arc(110, 90, 20, 0, 7);
    x.fill();
    x.fillStyle = "#6a7684";
    x.beginPath();
    x.roundRect(100, 164, 56, 38, 10);
    x.fill();
    x.fillStyle = "#ffc928";
    x.fillRect(106, 146, 44, 22);
  },
  fish(x) {
    x.fillStyle = "#ff8a24";
    x.beginPath();
    x.ellipse(118, 128, 70, 42, 0, 0, 7);
    x.fill();
    x.beginPath();
    x.moveTo(176, 128);
    x.lineTo(228, 88);
    x.lineTo(228, 168);
    x.closePath();
    x.fill();
    x.fillStyle = "#fff";
    x.beginPath();
    x.arc(84, 116, 15, 0, 7);
    x.fill();
    x.fillStyle = "#15161a";
    x.beginPath();
    x.arc(81, 116, 8, 0, 7);
    x.fill();
  },
  tree(x) {
    x.fillStyle = "#7a5230";
    x.fillRect(114, 176, 28, 42);
    x.fillStyle = "#2f9a48";
    for (const [y, w] of [[30, 48], [76, 66], [122, 84]]) {
      x.beginPath();
      x.moveTo(128, y);
      x.lineTo(128 + w, y + 64);
      x.lineTo(128 - w, y + 64);
      x.closePath();
      x.fill();
    }
  },
  coin(x) {
    x.fillStyle = "#e09a12";
    x.beginPath();
    x.arc(128, 128, 78, 0, 7);
    x.fill();
    x.fillStyle = "#ffd23f";
    x.beginPath();
    x.arc(128, 122, 70, 0, 7);
    x.fill();
    x.strokeStyle = "#e09a12";
    x.lineWidth = 10;
    x.beginPath();
    x.arc(128, 122, 50, 0, 7);
    x.stroke();
  },
  statue(x) {
    x.fillStyle = "#c3ccd6";
    x.fillRect(82, 172, 92, 42);
    x.fillStyle = "#aab4c0";
    x.beginPath();
    x.ellipse(74, 100, 36, 46, 0, 0, 7);
    x.ellipse(182, 100, 36, 46, 0, 0, 7);
    x.fill();
    x.fillStyle = "#d5dde6";
    x.beginPath();
    x.arc(128, 104, 54, 0, 7);
    x.fill();
    x.beginPath();
    x.roundRect(112, 110, 32, 78, 16);
    x.fill();
    x.fillStyle = "#4a5563";
    x.beginPath();
    x.arc(108, 92, 7, 0, 7);
    x.arc(148, 92, 7, 0, 7);
    x.fill();
  },
  smoke(x) {
    x.fillStyle = "#8f9aa6";
    for (const [a, b, r] of [[90, 120, 40], [138, 98, 48], [178, 128, 36], [128, 140, 44]]) {
      x.beginPath();
      x.arc(a, b, r, 0, 7);
      x.fill();
    }
    x.strokeStyle = "#e0402f";
    x.lineWidth = 20;
    x.lineCap = "round";
    x.beginPath();
    x.moveTo(58, 198);
    x.lineTo(202, 52);
    x.stroke();
  },
  co2(x) {
    x.fillStyle = "#e2362f";
    x.beginPath();
    x.arc(66, 128, 38, 0, 7);
    x.arc(190, 128, 38, 0, 7);
    x.fill();
    x.fillStyle = "#3a3f49";
    x.beginPath();
    x.arc(128, 128, 46, 0, 7);
    x.fill();
  }
};
function makeWish(parent) {
  const g = new T.Group(), tx = {}, m = new T.MeshBasicMaterial({ toneMapped: false }), rim = flesh("#c9d3dd", { gloss: 1, glow: 0.05 }), tick = print(160, 160, (x, w) => {
    x.clearRect(0, 0, w, w);
    x.fillStyle = "#2f9d58";
    x.beginPath();
    x.arc(80, 80, 74, 0, 7);
    x.fill();
    x.strokeStyle = "#fff";
    x.lineWidth = 20;
    x.lineCap = x.lineJoin = "round";
    x.beginPath();
    x.moveTo(46, 82);
    x.lineTo(70, 108);
    x.lineTo(116, 54);
    x.stroke();
  }), cross = print(160, 160, (x, w) => {
    x.clearRect(0, 0, w, w);
    x.fillStyle = "#d23a2a";
    x.beginPath();
    x.arc(80, 80, 74, 0, 7);
    x.fill();
    x.strokeStyle = "#fff";
    x.lineWidth = 20;
    x.lineCap = "round";
    x.beginPath();
    x.moveTo(52, 52);
    x.lineTo(108, 108);
    x.moveTo(108, 52);
    x.lineTo(52, 108);
    x.stroke();
  }), sm = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  parent.add(g);
  mesh(new T.CylinderGeometry(0.62, 0.62, 0.12, 60).rotateX(1.571), flesh("#ffffff", { gloss: 0.6 }), 0, 0, -0.07, g);
  mesh(new T.CircleGeometry(0.54, 50), m, 0, 0, 0, g).castShadow = false;
  mesh(new T.TorusGeometry(0.58, 0.06, 16, 60), rim, 0, 0, 0, g);
  const s = mesh(new T.PlaneGeometry(0.52, 0.52), sm, 0.44, -0.38, 0.12, g);
  s.castShadow = false;
  s.renderOrder = 12;
  return { g, set(icon, v) {
    m.map = tx[icon] ||= print(256, 256, (x) => {
      x.fillStyle = "#eef5fb";
      x.fillRect(0, 0, 256, 256);
      ICON[icon]?.(x);
    });
    m.needsUpdate = true;
    s.visible = v !== void 0;
    if (v !== void 0) {
      sm.map = v ? tick : cross;
      sm.needsUpdate = true;
    }
    rim.uniforms.c.value.set(v === void 0 ? "#c9d3dd" : v ? "#38c878" : "#ff5a46");
  } };
}
function makeYears(parent, W = 7) {
  const g = new T.Group();
  parent.add(g);
  mesh(box(W + 0.5, 0.2, 0.26, 0.1), flesh("#ffffff", { gloss: 0.8 }), 0, 0, 0, g);
  const f = mesh(box(1, 0.11, 0.06, 0.03).translate(0.5, 0, 0), flesh("#ffc21a", { glow: 0.3 }), -W / 2, 0, 0.13, g);
  f.castShadow = false;
  for (let i = 0; i <= 10; i++) mesh(box(0.025, i % 5 ? 0.1 : 0.2, 0.05, 8e-3), flesh("#7f8b98"), mix(-W / 2, W / 2, i / 10), i % 5 ? -0.16 : -0.2, 0.05, g).castShadow = false;
  return { g, W, set(k) {
    f.scale.x = Math.max(1e-3, W * k);
  } };
}
var RED = "#e8392f";
var YEL = "#ffd21f";
var WHT = "#ffffff";
var GRN = "#7fd04a";
var ball = (r, hex, x, y, z, p) => mesh(new T.SphereGeometry(r, 30, 22), flesh(hex, { gloss: 1.25, sss: 1 }), x, y, z, p);
function makeMol(k, parent) {
  const g = new T.Group();
  if (k === "so2") {
    ball(0.27, YEL, 0, 0.06, 0, g);
    for (const s of [-1, 1]) ball(0.215, RED, s * 0.34, -0.14, 0.02, g);
  } else if (k === "o") ball(0.215, RED, 0, 0, 0, g);
  else if (k === "so4") {
    ball(0.27, YEL, 0, 0, 0, g);
    for (const [x, y, z] of [[0.24, 0.24, 0.2], [-0.24, -0.24, 0.2], [-0.26, 0.24, -0.16], [0.26, -0.24, -0.16]]) ball(0.215, RED, x * 1.15, y * 1.15, z, g);
  } else if (k === "h2o") {
    ball(0.17, RED, 0, 0, 0, g);
    for (const s of [-1, 1]) ball(0.105, WHT, s * 0.15, 0.12, 0.04, g);
  } else if (k === "lime") {
    ball(0.3, GRN, 0, 0, 0, g);
    ball(0.215, RED, 0.36, 0.1, 0.05, g);
    ball(0.215, RED, -0.34, -0.14, 0.05, g);
  } else if (k === "co2") {
    ball(0.2, "#3a3f49", 0, 0, 0, g);
    for (const s of [-1, 1]) ball(0.18, RED, s * 0.28, 0, 0, g);
  }
  parent?.add(g);
  return g;
}
function makeMolItem(k) {
  const g = new T.Group(), m = makeMol(k, g);
  mesh(lathe([[0, 0], [0.52, 0], [0.56, 0.04], [0.55, 0.11], [0.3, 0.15], [0, 0.15]], 56), flesh("#fbf7ef", { gloss: 0.8 }), 0, 0, 0, g);
  m.position.y = 0.62;
  m.scale.setScalar(1.12);
  g.userData = { mouth: 1.15, hit: [0.62, 1.2] };
  return g;
}
function makeDrop(parent) {
  const g = new T.Group(), R = 1.75;
  parent.add(g);
  const shape = (r) => {
    const s = new T.SphereGeometry(r, 72, 52), p = s.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / r, k = y > 0 ? 1 - 0.1 * y * y : 1;
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * (y > 0 ? 1.1 : 0.93), p.getZ(i) * k);
    }
    s.computeVertexNormals();
    return s;
  }, U = { t: { value: 0 }, a: { value: 0 } }, body = mesh(shape(R), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.BackSide, vertexShader: "varying vec3 p,n;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 p,n;uniform float t,a;${FBM}void main(){float y=p.y/${R.toFixed(2)};vec3 b=mix(vec3(.10,.42,.78),vec3(.55,.84,.98),smoothstep(-1.,1.,y)),s=mix(vec3(.78,.46,.05),vec3(1.,.86,.36),smoothstep(-1.,1.,y));vec3 c=mix(b,s,a*.8);float f=fb(p.xy*1.2+vec2(t*.08,-t*.06));c+=(f-.5)*.22;gl_FragColor=vec4(c,.70);
#include <colorspace_fragment>
}` }), 0, 0, 0, g);
  body.castShadow = false;
  body.renderOrder = 3;
  const sh = mesh(shape(R * 1.012), clear("#dff4ff", { a: 0.05, edge: 0.9 }), 0, 0, 0, g);
  sh.castShadow = false;
  sh.renderOrder = 12;
  const NW = 15, W = [...Array(NW)].map((_, i) => {
    const m = makeMol("h2o", g), a = i * 2.4, r = 1.35 * Math.sqrt((i + 0.6) / NW);
    m.userData = { x: Math.cos(a) * r, y: Math.sin(a) * r, z: -0.55 + rnd(i) * 0.5, w: i * 1.9 };
    return m;
  }), H = [...Array(8)].map((_, i) => {
    const m = new T.Group();
    ball(0.125, "#fff2a8", 0, 0, 0, m);
    const s = sign("+", "#c23b00");
    s.scale.set(0.3, 0.19, 1);
    s.position.z = 0.13;
    m.add(s);
    const h = halo("#ffd23f", 0.62, 0.7, 10);
    m.add(h);
    g.add(m);
    m.userData = { a: i * 2.4, r: 0.55 + rnd(i) * 0.85, k: 0, on: 0 };
    return m;
  });
  return { g, R, H, U, free(n) {
    H.forEach((m, i) => {
      m.userData.on = i < n ? 1 : 0;
    });
  }, tick(f, t, acid) {
    U.t.value += f * (calm ? 0.3 : 1);
    U.a.value += (acid - U.a.value) * damp(3, f);
    g.scale.set(1 + 0.012 * Math.sin(t * 2.1), 1 - 0.012 * Math.sin(t * 2.1), 1);
    W.forEach((m) => {
      const u = m.userData;
      m.position.set(u.x + 0.07 * Math.sin(t * 0.8 + u.w), u.y + 0.07 * Math.cos(t * 0.7 + u.w * 2), u.z);
      m.rotation.set(t * 0.3 + u.w, u.w, t * 0.4 + u.w);
    });
    H.forEach((m, i) => {
      const u = m.userData;
      u.k += (u.on - u.k) * damp(3, f);
      m.visible = u.k > 0.02;
      const a = u.a + t * (0.35 + 0.12 * (i % 3)) * (i % 2 ? 1 : -1);
      m.position.set(Math.cos(a) * u.r * u.k, Math.sin(a) * u.r * u.k * 0.95, 0.55 + 0.15 * Math.sin(t + i));
      m.scale.setScalar(Math.max(0.01, u.k) * (1 + 0.08 * Math.sin(t * 5 + i)));
    });
  } };
}
function makeMist(parent) {
  const g = new T.Group();
  parent.add(g);
  const N = 34, c = crowd(N, new T.IcosahedronGeometry(1, 3), flesh("#fff", { inst: true, gloss: 0, sss: 1.4, bump: 0.1 }), g), L = [...Array(N)].map((_, i) => {
    const a = i * 2.39996, r = 1.7 + 1.35 * rnd(i);
    return [Math.cos(a) * r * 1.12, Math.sin(a) * r * 0.72, -1.7 - rnd(i + 2) * 0.9, 0.55 + rnd(i + 5) * 0.55];
  }), M = [...Array(7)].map((_, i) => {
    const m = mesh(new T.SphereGeometry(0.11 + rnd(i) * 0.1, 26, 20), clear("#9fd4ff", { a: 0.3, edge: 1 }), 0, 0, 0, g);
    m.castShadow = false;
    m.renderOrder = 8;
    return m;
  });
  return { g, tick(t, k, hex) {
    L.forEach(([x, y, z, r], i) => {
      k > 0.02 ? c.set(i, x + 0.1 * Math.sin(t * 0.4 + i), y + 0.07 * Math.cos(t * 0.5 + i * 2), z, r * k, hexMix("#e6eef6", hex, 0.5 + 0.5 * Math.sin(i * 3))) : c.off(i);
    });
    c.done();
    M.forEach((m, i) => {
      const q = (t * 0.1 + i / 7) % 1;
      m.visible = k > 0.3;
      m.position.set((i % 2 ? 1 : -1) * (2.15 + 0.5 * rnd(i + 3)), mix(2, -2.2, q), 0.2 + rnd(i) * 0.6);
      m.scale.setScalar(Math.min(1, q * 8) * Math.min(1, (1 - q) * 8));
    });
  } };
}
function makeMeter(parent, H = 4) {
  const g = new T.Group(), Y = (p2) => mix(-H / 2, H / 2, clamp((p2 - 3) / 4, 0, 1));
  parent.add(g);
  mesh(box(0.66, H + 0.3, 0.2, 0.2), flesh("#ffffff", { gloss: 0.8 }), 0, 0, -0.06, g);
  const b = mesh(new T.PlaneGeometry(0.38, H), new T.MeshBasicMaterial({ toneMapped: false, map: print(16, 256, (x, w, h) => {
    const q = x.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, "#46c46a");
    q.addColorStop(0.35, "#b8d83a");
    q.addColorStop(0.55, "#ffd21f");
    q.addColorStop(0.8, "#ff8a24");
    q.addColorStop(1, "#e8392f");
    x.fillStyle = q;
    x.fillRect(0, 0, w, h);
  }) }), 0, 0, 0.05, g);
  b.castShadow = false;
  const p = new T.Group();
  g.add(p);
  mesh(new T.ConeGeometry(0.17, 0.34, 24).rotateZ(1.571), flesh("#26303f", { gloss: 0.9 }), 0.4, 0, 0.1, p);
  mesh(box(0.46, 0.05, 0.06, 0.02), flesh("#26303f"), 0, 0, 0.09, p).castShadow = false;
  let v = 7;
  return { g, Y, tick(f, ph) {
    v += (ph - v) * damp(4, f);
    p.position.y = Y(v);
    return v;
  } };
}
function makeMarble(parent, W = 3.4) {
  const g = new T.Group(), N = 44, M = 20, D = 1.7, h = 0.95, U = flesh("#f4f2ee", { deep: "#a9b0ba", grain: ["#aeb7c4", [0.7, 2.6, 1.2]], gloss: 0.6, sss: 0.8, bump: 0.12 }), b = new T.BufferGeometry(), ix = [];
  parent.add(g);
  mesh(box(W, 0.3, D, 0.03), U, 0, 0.15, 0, g);
  for (const s of [-1, 1]) mesh(new T.BoxGeometry(0.04, h - 0.02, D), U, s * (W / 2 - 0.02), (h - 0.02) / 2, 0, g);
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const a = j * (N + 1) + i, c = a + N + 1;
    ix.push(a, c, a + 1, a + 1, c, c + 1);
  }
  const sk = [];
  for (let i = 0; i < N; i++) {
    const a = M * (N + 1) + i, c = (M + 1) * (N + 1) + i;
    sk.push(a, c, a + 1, a + 1, c, c + 1);
  }
  b.setAttribute("position", new T.BufferAttribute(new Float32Array((M + 2) * (N + 1) * 3), 3));
  b.setIndex([...ix, ...sk]);
  const top = mesh(b, U, 0, 0, 0, g);
  top.frustumCulled = false;
  let was = -1;
  const set = (k) => {
    if (Math.abs(k - was) < 4e-3) return;
    was = k;
    const p = b.attributes.position;
    for (let j = 0; j <= M + 1; j++) for (let i = 0; i <= N; i++) {
      const x = mix(-W / 2, W / 2, i / N), z = mix(-D / 2, D / 2, Math.min(M, j) / M), r = Math.hypot(x / 1.02, (z - 0.62) / 0.95), d = k * 0.6 * Math.exp(-(r ** 2.4)) * (0.86 + 0.14 * Math.sin(x * 11 + z * 7) + 0.1 * Math.sin(x * 23 - z * 17)) + k * 0.03 * Math.sin(x * 9) ** 2;
      p.setXYZ(j * (N + 1) + i, x, j > M ? 0.12 : h - d, z);
    }
    p.needsUpdate = true;
    b.computeVertexNormals();
  };
  set(0);
  return { g, h, set };
}
var sway = (m, x, y, t, i, z = 0.4) => {
  m.position.set(x, y, z);
  m.rotation.set(0.3 * Math.sin(t * 0.7 + i), 0.4 * Math.sin(t * 0.5 + i * 2), 0.2 * Math.sin(t * 0.9 + i));
};
var createRainFilm = makeStory([
  (k) => {
    k.title("Coal has a little sulfur in it");
    const g = k.add(new T.Group()), pl = new T.Group(), M = [...Array(6)].map(() => makeMol("so2", g)), c = makeCoal();
    g.add(pl, c);
    BUILD.coal(pl);
    pl.userData.burn(1);
    k.tag(g, "Coal", "black, with yellow sulfur", [-2.5, -1.15], [-4.6, -0.1], 0.5, "#4a4f57", { tallTo: [-1.7, -3.3] });
    k.tag(g, "Sulfur dioxide", "it burns too, and goes up", [1.9, 1.25], [4.5, 1.6], 2.2, "#e0b400", { tallTo: [1.2, 3.1] });
    return (u, t) => {
      const s = k.tall ? 0.86 : 1;
      g.scale.setScalar(s);
      g.position.y = k.tall ? -0.2 : -0.2;
      pl.position.set(-0.3, -2.3, 0);
      pl.scale.setScalar(1.28);
      c.position.set(-2.5, -2.25, 0.5);
      c.scale.setScalar(1.5);
      M.forEach((m, i) => {
        const q = (t * 0.16 + i / 6) % 1;
        sway(m, 0.05 + q * 3.1 + 0.15 * Math.sin(i * 3 + t), 1.35 + q * 1.2 + 0.25 * Math.sin(i * 2.2), t, i);
        m.scale.setScalar(0.72 * Math.min(1, q * 6) * Math.min(1, (1 - q) * 6));
      });
    };
  },
  (k) => {
    k.title("In the cloud it becomes acid");
    const g = k.add(new T.Group()), d = makeDrop(g), a = makeMol("so2", g), o = makeMol("o", g), z = makeMol("so4", g);
    k.tag(g, "Sulfur dioxide and oxygen", "they meet in a drop of water", [-1, 0.75], [-3.95, 1.75], 0.5, "#e0b400", { tallTo: [-0.4, 2.7] });
    k.tag(g, "Hydrogen ions", "they make the rain acid", [0.95, -0.55], [3.95, -0.9], 3.6, "#ff8a24", { tallTo: [1, -3.1] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 1.05 : 1.15);
      g.position.y = k.tall ? 0 : -0.35;
      const q = u % 7, e = ease(clamp((q - 0.6) / 1.6, 0, 1)), j = ease(clamp((q - 2.4) / 0.6, 0, 1));
      d.free(q > 3 ? 2 : 0);
      d.tick(1 / 60, t, q > 3 ? 0.7 : 0);
      sway(a, mix(-3, -0.12, e), mix(1.2, 0, e), t, 1, 0.5);
      sway(o, mix(-2.6, 0.45, e), mix(-0.9, 0.28, e), t, 2, 0.5);
      a.visible = o.visible = j < 0.5;
      z.visible = j >= 0.5;
      sway(z, 0, 0, t, 3, 0.5);
      z.scale.setScalar(1.05 + 0.3 * Math.sin(j * Math.PI));
    };
  },
  (k) => {
    k.title("How sour is the rain?");
    const g = k.add(new T.Group()), m = makeMeter(g, 4);
    k.tag(g, "Clean rain: pH 5.6", "a little sour from the air itself", [0.1, 0.6], [3.4, 1.3], 0.6, "#8fc43a", { tallTo: [1.6, 2.6] });
    k.tag(g, "Below pH 5", "most fish cannot live", [-0.1, 0], [-3.4, 0.1], 2.2, "#ff8a24", { tallTo: [-1.6, 0] });
    k.tag(g, "Behind the chimneys: pH 4", "forty times more acid", [0.1, -1], [3.5, -1.2], 3.8, "#e8392f", { tallTo: [1.5, -2.6] });
    return (u) => {
      g.scale.setScalar(k.tall ? 1.1 : 1.08);
      g.position.y = -0.35;
      m.tick(1 / 60, u < 2 ? 5.6 : u < 3.6 ? 5 : 4);
    };
  },
  (k) => {
    k.title("Acid eats marble");
    const g = k.add(new T.Group()), b = makeMarble(g, 4.6), D = [...Array(7)].map((_, i) => mesh(lump(0.13, 0.17, 0.13, (x, y, z) => [x * (y > 0 ? 1 - 0.55 * y : 1), y, z * (y > 0 ? 1 - 0.55 * y : 1)], 20), flesh("#ffc62a", { gloss: 1.6, sss: 1.4 }), 0, 0, 0, g)), M = [...Array(6)].map(() => makeMol("co2", g));
    k.tag(g, "Marble", "a carbonate, like chalk", [-1.6, -1.6], [-4.1, -0.6], 0.5, "#7f8b98", { tallTo: [-1.4, -3.2] });
    k.tag(g, "Carbon dioxide", "the stone turns into gas", [1.1, 0.9], [3.95, 1.3], 2.4, "#3a3f49", { tallTo: [1.1, 3.1] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.92 : 1.12);
      g.position.y = -0.1;
      b.g.position.set(0, -2.2, 0.2);
      b.set(clamp(u / 7, 0, 1));
      D.forEach((d, i) => {
        const q = (t * 0.75 + i / 7) % 1;
        d.position.set((rnd(i) - 0.5) * 1.8, mix(2.3, -1.15 - 0.4 * clamp(u / 7, 0, 1), q), 0.6);
        d.scale.setScalar(q > 0.96 ? 0.01 : 1);
      });
      M.forEach((m, i) => {
        const q = (t * 0.2 + i / 6) % 1;
        sway(m, (rnd(i + 9) - 0.5) * 2.6 + q * 0.8, -1.1 + q * 2.9, t, i, 0.8);
        m.scale.setScalar(0.62 * Math.min(1, q * 6) * Math.min(1, (1 - q) * 5) * clamp(u - 1, 0, 1));
      });
    };
  },
  (k) => {
    k.title("Lime catches the sulfur");
    const g = k.add(new T.Group()), tw = mesh(new T.CylinderGeometry(1.15, 1.15, 3.4, 60, 1, true), clear("#bfeccb", { a: 0.16, edge: 0.8 }), 0, -0.2, 0, g), A = [...Array(5)].map(() => makeMol("so2", g)), W = [...Array(5)].map(() => makeMol("h2o", g)), L = crowd(34, new T.DodecahedronGeometry(1, 0), flesh("#fff", { inst: true, gloss: 0.5 }), g), P = crowd(9, box(0.52, 0.26, 0.5, 0.03), flesh("#fff", { inst: true, gloss: 0.3 }), g);
    tw.renderOrder = 9;
    tw.castShadow = false;
    for (const y of [-1.9, 1.5]) mesh(new T.TorusGeometry(1.16, 0.08, 14, 60).rotateX(1.571), flesh("#35b06a", { gloss: 1 }), 0, y, 0, g);
    k.tag(g, "Smoke with sulfur", "comes in", [-2.3, 0.4], [-4.6, 1.5], 0.4, "#e0b400", { tallTo: [-1.5, 3] });
    k.tag(g, "Wet lime", "holds the sulfur fast", [0, -0.6], [-4.4, -1.2], 1.8, "#35b06a", { tallTo: [-1.6, -2.5] });
    k.tag(g, "Gypsum", "for the walls of new houses", [2.55, -1.75], [4.5, -0.5], 3.4, "#c9b79a", { tallTo: [1.2, -3.75] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.8 : 1);
      g.position.y = -0.2;
      A.forEach((m, i) => {
        const q = (t * 0.17 + i / 5) % 1;
        sway(m, mix(-3.2, 0.1, q), 0.4 + 0.7 * Math.sin(i * 2.4) * (1 - q * 0.4), t, i, 0.1);
        m.scale.setScalar(0.68 * Math.min(1, q * 6) * clamp((1 - q) * 4, 0, 1));
      });
      W.forEach((m, i) => {
        const q = (t * 0.17 + i / 5 + 0.5) % 1;
        sway(m, mix(0.2, 3, q), mix(1.3, 2.3, q) + 0.2 * Math.sin(i * 2), t, i, 0.1);
        m.scale.setScalar(1.3 * Math.min(1, q * 5) * Math.min(1, (1 - q) * 5));
      });
      for (let i = 0; i < 34; i++) {
        const a = i * 2.4 + t * 0.4, r = 0.95 * Math.sqrt((i % 17 + 0.5) / 17), y = mix(1.3, -1.8, (rnd(i) + t * 0.12) % 1);
        L.set(i, Math.cos(a) * r, y, Math.sin(a) * r * 0.8, 0.11, "#a9dc86", Q.setFromEuler(EU.set(i, t + i, 0)));
      }
      L.done();
      const n = clamp((u - 2.4) * 1.6, 0, 9);
      for (let i = 0; i < 9; i++) i < n ? P.set(i, 2.1 + i % 3 * 0.56 + Math.floor(i / 3) % 2 * 0.12, -1.95 + Math.floor(i / 3) * 0.28, 0.3, 1, i % 2 ? "#d8c49c" : "#c9b184") : P.off(i);
      P.done();
    };
  },
  (k) => {
    k.title("It worked!");
    const g = k.add(new T.Group()), l = makeLand(g, true), w = makeWood(g, true);
    w.set(0);
    k.tag(g, "The lake", "fish are back", [-2.2, -0.4], [-4.3, -2], 1.6, "#2f86de", { tallTo: [-1.4, -3] });
    k.tag(g, "The forest", "green again", [-3, 1.2], [-4.4, 2.1], 3, "#2f9a48", { tallTo: [-1.3, 2.7] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.6 : 0.98);
      g.position.set(k.tall ? 0.2 : 1.1, k.tall ? 0 : -0.45, 0.2);
      const q = clamp((u - 0.8) / 4, 0, 1);
      l.tick(1 / 60, t, { fish: q, rain: 0, dirt: 0, calm: true });
      w.set(q);
    };
  }
]);

// app/labs/rain-chem.js
var FUELS = { coal: { name: "Coal", power: 1, so2: 1, co2: 1, cost: 1 }, filter: { name: "Coal with filter", power: 0.95, so2: 0.08, co2: 1.05, cost: 2 }, gas: { name: "Gas", power: 1, so2: 0.02, co2: 0.5, cost: 2 }, wind: { name: "Wind", power: 0.5, so2: 0, co2: 0, cost: 2 }, off: { name: "Off", power: 0, so2: 0, co2: 0, cost: 0 } };
var KEYS = ["coal", "filter", "gas", "wind", "off"];
var rainPH = (s) => -Math.log10(10 ** -5.6 + s * 0.5 * 10 ** -3.55);
var lakePH = (rain, year, lime = 0) => {
  const h = 10 ** -rain, clean = 6.8;
  const k = Math.max(0, (h - 10 ** -5.4) / 10 ** -3.55);
  const buf = Math.max(0, 1 - k * year / 55);
  return Math.min(clean, clean - (1 - buf) * (clean - Math.max(4.2, rain + 0.35)) + lime);
};
var fish = (ph) => ph > 6 ? 1 : ph < 4.5 ? 0 : (ph - 4.5) / 1.5;
var trees = (rain, year) => Math.max(0, 1 - Math.max(0, 5 - rain) * year / 105);
var marble = (rain, year) => 25e-4 * year + Math.max(0, 5 - rain) ** 1.4 * year * 0.055;
function run(a, b) {
  const s = a.so2 + b.so2, rain = rainPH(s), L = lakePH(rain, 100);
  return { so2: s, power: a.power + b.power, rain, lake: L, fish: fish(L), trees: trees(rain, 100), mm: marble(rain, 100), co2: a.co2 + b.co2, cost: a.cost + b.cost };
}
var JOBS = [
  // each has at least one answer
  { ans: ["filter", "gas"], goals: [["All the lights on", (r) => r.power >= 1.9], ["A living lake", (r) => r.fish > 0.9], ["At most 4 coins", (r) => r.cost <= 4]] },
  { ans: ["gas", "off"], goals: [["Half the lights on", (r) => r.power >= 0.9], ["A living lake", (r) => r.fish > 0.9], ["At most 2 coins", (r) => r.cost <= 2]] },
  { ans: ["gas", "gas"], goals: [["All the lights on", (r) => r.power >= 1.9], ["The statue keeps its trunk", (r) => r.mm < 3], ["At most half the CO₂", (r) => r.co2 <= 1]] },
  { ans: ["wind", "wind"], goals: [["Half the lights on", (r) => r.power >= 0.9], ["No smoke at all", (r) => r.so2 === 0], ["No CO₂ at all", (r) => r.co2 === 0]] },
  { ans: ["gas", "wind"], goals: [["Three quarters of the lights", (r) => r.power >= 1.45], ["Trees stay green", (r) => r.trees > 0.8], ["Little CO₂", (r) => r.co2 <= 0.6]] }
];

// app/labs/rain-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Coal contains a little sulfur. Its smoke becomes sulfuric acid in the clouds, and the rain eats marble, trees and lakes.</p></div>
<div><h3>How the rounds work</h3><p><b>A hundred years:</b> pupils bring coal, the town lights up, and then they pull time forward with their own hand, and back again. After that they put something better on both places and pull time once more.</p><p><b>The town council:</b> three wishes at once: enough light, little money, a living lake, or little carbon dioxide. Which two power places do it?</p><p><b>Inside a raindrop:</b> pupils build the acid from its molecules, let the drop fall on marble, and catch the acid with lime.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Pull time slowly.</b> What dies first: the fish, the trees or the trunk? In which year?</li><li><b>Change only one chimney.</b> Is half enough?</li><li><b>Compare filter and gas.</b> Both save the lake. What about carbon dioxide?</li><li><b>Switch everything off.</b> Clean, but what is missing?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does marble dissolve, but granite hardly?</li><li>Why do lakes in one country die from smoke in another?</li><li>A filter stops acid rain. Does it stop climate change?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Put chalk or eggshell into vinegar and watch the bubbles: that is the statue. Water cress grows with clean water in one dish and weak vinegar water in the other. Do not burn sulfur in the classroom: the gas is dangerous, above all with asthma.</p></div>
<div><h3>Where it fits</h3><p>Grades 7 to 11: pollution, oxides of sulfur, nitrogen and carbon (NGSS MS-ESS3-3 and HS-ESS3-4, AP Environmental Science 7.7). In Georgia: grade 9 and grade 11, sulfur, nitrogen and carbon compounds and their effect on nature.</p></div>
<div><h3>What is real and what is simplified</h3><p>Clean rain has pH 5.6, and near power stations pH 4 and less was measured. That marble loses some hundredths to tenths of a millimetre every year, that most fish die below pH 5 and that filters catch about 90 % of the sulfur are real values. The town itself is a simple model: nitrogen oxides are counted together with sulfur, and the money and the power are game numbers. In the raindrop one oxygen atom stands for a longer way: ozone or hydrogen peroxide gives the oxygen away. Every drop holds billions of molecules, we show a few. Real acid rain is colourless, the yellow is only a sign for us.</p></div>`;
var LEARNED = ["Smoke with sulfur turns into acid rain.", "Acid dissolves marble and kills lakes.", "Filters stop the acid, but not the carbon dioxide."];
var ASK = [
  { q: "Why does the marble statue get smaller?", right: "Acid turns it into gas and salt", wrong: ["The rain drops are so hard", "The wind blows it away"], why: "Marble is calcium carbonate. With acid it gives carbon dioxide, water and a salt that the rain washes away." },
  { q: "A filter catches the sulfur. What still comes out of the chimney?", right: "Carbon dioxide", wrong: ["Nothing at all", "Pure oxygen"], why: "Burning coal always makes carbon dioxide. The sulfur filter does not stop it." },
  { q: "Clean rain has pH 5.6, not 7. Why?", right: "It takes carbon dioxide from the air", wrong: ["Clouds are made of vinegar", "The Sun makes water sour"], why: "A little carbon dioxide dissolves in every drop and makes weak carbonic acid. That is natural." }
];
var YEARS = 100;
var WX = -0.62;
var WS = 0.93;
var WY = 1.47;
var TX = [-4.05, 2.95];
var ICONS = { "All the lights on": "lamp", "Half the lights on": "lamp", "Three quarters of the lights": "lamp", "A living lake": "fish", "At most 4 coins": "coin", "At most 2 coins": "coin", "The statue keeps its trunk": "statue", "At most half the CO₂": "co2", "No CO₂ at all": "co2", "Little CO₂": "co2", "No smoke at all": "smoke", "Trees stay green": "tree" };
var DX = -1.35;
var DY = 3.75;
var rain_lab_default = kitLab({
  id: "rain",
  sunny: true,
  title: "Acid rain town",
  blurb: "Pull a hundred years with your hand. Will the statue keep its trunk?",
  topic: "Air pollution and acid rain",
  steps: 5,
  notes,
  learned: LEARNED,
  film: { create: createRainFilm, at: [7, 14, 21, 29, 37], end: 44, captions: [[0, "There is a little sulfur in coal. When it burns, sulfur dioxide goes up the chimney."], [7, "In the clouds it meets oxygen and water. That makes sulfuric acid. Nitrogen oxides from cars become nitric acid."], [14, "Clean rain is slightly acid, pH 5.6. Behind the chimneys it was ten to a hundred times more acid."], [21, "Marble and limestone are carbonates. The acid turns them into carbon dioxide and a salt that washes away."], [29, "The answer is simple chemistry: wet lime in the chimney catches the sulfur. What comes out is gypsum for building walls."], [37, "It worked. Since there are filters, many dead lakes have become alive again."]] },
  build(c) {
    const { S, stage } = c, H = c.hands, low = stage.quality > 1, K = makeSet(c, ["town", "drop"], { wide: 12.6, shift: -0.75, big: [0.52, 5.75, 1.3, -0.62], tall: 6.5, lift: 3, bounds: [11, 6, 3.05], ptall: 7, plift: 2.9, small: 0.56, phone: [0.25, 2.6, 7.7, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop } = X;
    const w = new T2.Group(), ld = makeLand(w, low), wood = makeWood(w, low), homes = makeHomes(w), place = PLACE.map((p) => makePlace(w, p)), sky = makeSky(w, low), statue = makeStatue(), years = makeYears(G.town), yl = label(0.78, 600, 96), wish = [0, 1, 2].map(() => makeWish(G.town)), wl = wish.map(() => {
      const l = label(0.33, 1100, 88);
      G.town.add(l);
      return l;
    }), dust = crowd2(10, new T2.IcosahedronGeometry(1, 1), new T2.MeshBasicMaterial({ color: "#efe9dc", transparent: true, opacity: 0.7 }), w);
    G.town.add(w, yl);
    w.position.set(WX, WY, 0);
    w.scale.setScalar(WS);
    w.add(statue.g);
    statue.g.position.set(STAT[0], land(...STAT) - 0.03, STAT[1]);
    statue.g.scale.setScalar(0.8);
    statue.g.rotation.y = -0.3;
    years.g.position.set((TX[0] + TX[1]) / 2, 0.3, 2.75);
    for (const k of KEYS) H.add(k, makeToken(k), { kind: "drop", name: FUELS[k].name, again: true });
    for (const i of [0, 1]) H.add("coal" + i, makeCoal(), { kind: "drop", name: "Coal" });
    const drop = makeDrop(G.drop), meter = makeMeter(G.drop), mist = makeMist(G.drop), stone = makeMarble(G.drop), ml = label(0.72, 700, 96), marks = [[5.6, "clean rain"], [5, "fish die"], [3.55, "acid rain"]].map(([v, s]) => {
      const l = label(0.34, 900, 88);
      G.drop.add(l);
      return { v, s, l };
    }), inner = { so2: makeMol("so2", G.drop), o: makeMol("o", G.drop), so4: [0, 1, 2].map(() => makeMol("so4", G.drop)) }, gas = [...Array(8)].map(() => ({ m: makeMol("co2", G.drop), l: 9 })), bub = crowd2(46, new T2.SphereGeometry(1, 14, 10), new T2.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.72, depthWrite: false }), G.drop), fl = halo2("#ffe27a", 4.2, 1, 13);
    G.drop.add(ml, fl);
    meter.g.position.set(2.55, 3.55, 0);
    for (let i = 0; i < 3; i++) {
      H.add("s" + i, makeMolItem("so2"), { kind: "drop", name: "Sulfur dioxide" });
      H.add("o" + i, makeMolItem("o"), { kind: "drop", name: "Oxygen" });
    }
    for (let i = 0; i < 3; i++) H.add("l" + i, makeMolItem("lime"), { kind: "drop", name: "Lime" });
    let pick = ["coal", "coal"], fire = [0, 0], y = 0, yv = 0, now = null, goals = null, jn = 0, order = [], tries = 0, res = null, asks = 0, lit = 0, n = 0, half = 0, join = 0, limed = 0, fall = 0, eat = 0, acid = 0, gi = 0;
    const council = () => S.mode === "council", tp = V2(), spots = (i) => K.target(WX + PLACE[i][0] * WS, WY + 0.85, { r: 0.95, z: 0.3, label: i ? "the right power place" : "the left power place", i }), inDrop = () => K.target(DX, DY - 0.4, { r: 2, z: 0.6, label: "the raindrop" }), calc = () => {
      const f = pick.map((k, i) => fire[i] ? FUELS[k] : FUELS.off);
      now = run(f[0], f[1]);
    };
    const setPlaces = () => {
      place.forEach((p, i) => p.set(pick[i]));
      calc();
    }, clean = () => {
      y = yv = 0;
      statue.reset();
      res = null;
    }, both = () => council() ? S.touched > 0 : pick.every((k) => k !== "coal"), slide = { name: "Pull the time", a: [TX[0], 0.3], b: [TX[1], 0.3], z: 3.1, stay: true, drag: 3.4, need: 0.985, move: (k, h) => {
      y = k * YEARS;
      void h;
    } }, phn = () => ["mol", "oxy"].includes(S.phase);
    const verdict = () => {
      if (council()) {
        res = goals.map((g) => !!g[1](now));
        c.go("verdict");
      } else {
        c.addRun({ k: "hundred", n: Math.round(now.fish * 100), a: pick[0], b: pick[1] });
        c.win({ ...now, first: 1 }, now.fish > 0.8 ? void 0 : false);
      }
    };
    return {
      first: "hundred",
      views: (m) => m,
      modes: { hundred() {
        K.show("town");
        pick = ["coal", "coal"];
        fire = [0, 0];
        goals = null;
        tries = 0;
        S.touched = 0;
        clean();
        setPlaces();
        c.go("bet");
      }, council() {
        K.show("town");
        if (!order.length) order = JOBS.map((q, i) => i).sort(() => Math.random() - 0.5);
        jn = order.pop();
        goals = JOBS[jn].goals;
        pick = ["off", "off"];
        fire = [1, 1];
        tries = 0;
        S.touched = 0;
        clean();
        setPlaces();
        c.go("choose");
      }, drop() {
        K.show("drop");
        n = half = join = limed = fall = eat = 0;
        acid = 0;
        stone.set(0);
        drop.free(0);
        c.go("mol");
      } },
      phases: {
        bet: { step: 1, hint: "A little town with a marble elephant. It will burn coal for 100 years. What happens to the elephant?", buttons: [["It loses its trunk", c.bet("right", 1, "coal")], ["It turns green", c.bet("right", 0, "coal")], ["Nothing", c.bet("right", 0, "coal")]] },
        coal: { step: 2, items: () => ["coal0", "coal1"].filter((k, i) => i >= fire[0] + fire[1]), next: () => ({ key: "coal" + (fire[0] + fire[1]), to: spots(fire[0] ? 1 : 0) }), hint: () => fire[0] + fire[1] ? "Half the windows are bright. Bring coal to the second one, too!" : "It is dark in the houses. Bring coal to the power stations!", buttons: [["Bring coal", () => {
          const i = fire[0] ? 1 : 0;
          H.auto("coal" + (fire[0] + fire[1]), spots(i));
        }, "aid"]], stuck: "Drag the coal to a chimney." },
        time: { step: 3, enter: () => {
          c.hand()?.set(0);
          y = 0;
        }, hint: () => yv < 3 ? "All the lights are on. Now pull the time forward, and back if you like. Watch the lake!" : yv < 25 ? "The smoke becomes clouds, and the rain gets sour." : yv < 45 ? "The lake is dying. Its water looks clean, but nothing lives in it." : yv < 65 ? "The trees lose their needles." : statue.off ? "Crack! The trunk is gone." : "Look at the marble elephant …", hand: { ...slide, run: () => {
          y = YEARS;
          c.go("look");
        } }, buttons: [["Pull the time", () => c.hand().auto(), true]], stuck: "Drag the round handle along the line of years." },
        look: { step: 3, quiet: true, hint: "A dead lake, bare trees, no trunk. And all that because of a little sulfur. Back to 1925: now you decide!" },
        choose: { step: 4, items: KEYS, next: () => {
          const want = council() ? JOBS[jn].ans : ["filter", "gas"], i = [0, 1].find((k) => council() ? pick[k] !== want[k] : pick[k] === "coal");
          return i === void 0 ? null : { key: want[i], to: spots(i) };
        }, hint: () => council() ? S.touched ? `${now.cost} coins, ${Math.round(now.power * 50)} % of the lights. Ready? Then start the time.` : "Three wishes of the town. Which two power places make them all come true?" : both() ? `${now.cost} coins, ${Math.round(now.power * 50)} % of the lights. Ready? Then start the time.` : "Put something better on both places!", buttons: () => both() ? [["To the time", () => {
          tries++;
          c.go("again");
        }, true]] : [], stuck: "Drag a model to one of the two places." },
        again: { step: 5, enter: () => {
          c.hand()?.set(0);
          y = 0;
        }, hint: () => yv < 3 ? "Pull the time forward. Will the town stay alive?" : now.rain > 5 ? "Clean rain! The lake stays full of life." : now.rain > 4.3 ? "Better, but the rain is still sour." : "The rain is very sour.", hand: { ...slide, run: () => {
          y = YEARS;
          c.go("end");
        } }, buttons: [["Pull the time", () => c.hand().auto(), true]], stuck: "Drag the round handle along the line of years." },
        end: { step: 5, quiet: true, hint: "A hundred years are over …" },
        verdict: { quiet: true, hint: () => res?.every((v) => v) ? "All three wishes came true!" : "Not every wish came true." },
        wrong: { hint: "Look at the red signs: what is missing?", buttons: [["Try again", () => {
          clean();
          setPlaces();
          c.go("choose");
        }, true]] },
        mol: { step: 1, items: () => ["s" + n], next: () => ({ key: "s" + n, to: inDrop() }), hint: () => n ? `${n} of 3. Another sulfur dioxide!` : "You are in a cloud, beside a raindrop. Smoke brings sulfur dioxide. Drag it into the drop!", buttons: [["Put it in", () => H.auto("s" + n, inDrop()), "aid"]], stuck: "Drag the yellow and red molecule into the drop." },
        oxy: { step: 1, items: () => ["o" + n], next: () => ({ key: "o" + n, to: inDrop() }), hint: "It floats inside. Now it needs one more oxygen from the air.", buttons: [["Put it in", () => H.auto("o" + n, inDrop()), "aid"]], stuck: "Drag the red ball into the drop." },
        made: { step: 1, quiet: true, hint: () => n >= 3 ? "This drop is a hundred times more sour than clean rain." : "Sulfuric acid! It sets hydrogen ions free, the yellow plus balls, and the pH falls." },
        down: { step: 2, hint: "Below you is the marble elephant, very near. Pull the drop down!", hand: { name: "Pull the drop down", a: [DX + 1.25, DY], b: [DX + 1.25, DY - 1.35], z: 2, stay: true, drag: 2, move: (k) => {
          fall = k;
        }, run: () => {
          fall = 1;
          c.sound.pop(150, 0.3, 0.8);
          c.go("eat");
        } }, buttons: [["Pull it down", () => c.hand().auto(), true]], stuck: "Drag the round handle downwards." },
        eat: { step: 3, quiet: true, hint: () => S.t < 5.4 ? "It hisses! The acid turns marble into carbon dioxide." : "Where there was stone, there is now a hole. That is how the trunk was lost." },
        lime: { step: 4, items: () => [0, 1, 2].filter((i) => i >= limed).map((i) => "l" + i), next: () => ({ key: "l" + limed, to: inDrop() }), hint: () => limed ? `${limed} of 3. More lime!` : "Now the remedy: lime. Drag it into the drop and watch the pH.", buttons: [["Put it in", () => H.auto("l" + limed, inDrop()), "aid"]], stuck: "Drag the green lime into the drop." },
        calm: { step: 4, quiet: true, hint: "The hydrogen ions are caught, the acid is gone. The filter in a chimney works in the same way." },
        done: { items: [] }
      },
      targets: (i) => /^[sol]\d$/.test(i.key) ? [inDrop()] : [spots(0), spots(1)],
      refuse: (i, t) => i.key.startsWith("coal") && i.key.length === 5 && fire[t.i] ? "This one is burning already." : "",
      bestTarget: (i) => KEYS.includes(i.key) ? spots(pick[0] === i.key || council() && S.touched === 1 ? 1 : 0) : i.key.startsWith("coal") ? spots(fire[0] ? 1 : 0) : inDrop(),
      onDrop(i, t) {
        const k = i.key;
        if (/^coal\d$/.test(k)) {
          fire[t.i] = 1;
          calc();
          c.sound.note(392 + 130 * (fire[0] + fire[1]), 0.13, 1.4);
          pop(WX + PLACE[t.i][0] * WS, WY + 1, 0.2, 16, ["#ffb23a", "#ff6a1a", "#ffe08a"], 2.6, 0.1, 0.8);
          if (fire[0] && fire[1]) {
            c.chord(true, 440);
            c.go("time");
          } else {
            c.relay();
            c.refresh();
          }
        } else if (KEYS.includes(k)) {
          pick[t.i] = k;
          fire = [1, 1];
          S.touched = (S.touched || 0) + 1;
          setPlaces();
          c.sound.pop(480, 0.12, 0.8);
          K.puff(WX + PLACE[t.i][0] * WS, WY + 0.4, 0.5, 8, 0.7, 0.6, "#ffffff", 0.7);
          rg.hit(WX + PLACE[t.i][0] * WS, WY + 0.9, 0.5, 1.5, "#ffe27a", 0.5);
          c.refresh();
        } else if (k[0] === "s") {
          half = 1e-3;
          rg.hit(DX, DY, 1, 2.2, "#ffe27a", 0.6);
          c.sound.note(440, 0.12, 1.3);
          c.go("oxy");
        } else if (k[0] === "o") {
          join = 1e-3;
          c.sound.note(660, 0.13, 1.4);
          c.go("made");
        } else {
          limed++;
          rg.hit(DX, DY, 1, 2.2, "#a8f07a", 0.6);
          pop(DX, DY, 1, 14, ["#a8f07a", "#ffffff"], 2.4, 0.1, 0.8);
          c.sound.note(392 * 2 ** (limed * 4 / 12), 0.13, 1.4);
          if (limed >= 3) c.go("calm");
          else {
            c.relay();
            c.refresh();
          }
        }
      },
      layout: (k) => K.layout(k),
      tick(f, t, p) {
        X.tick(f, t);
        const z = c.narrow ? 1.5 : 1;
        if (S.z !== z) {
          S.z = z;
          for (const l of [yl, ml, ...wl, ...marks.map((q) => q.l)]) {
            l.scale.multiplyScalar((l === yl || l === ml ? 1 + (z - 1) * 0.5 : z) / (l.zz || 1));
            l.zz = l === yl || l === ml ? 1 + (z - 1) * 0.5 : z;
          }
        }
        let lk = K.look(WX, WY + 1), wow = 0;
        if (K.now === "town") {
          const dy = clamp2(y - yv, -60 * f, 26 * f);
          yv += dy;
          if (["look", "end", "verdict", "done"].includes(p)) y = YEARS;
          if (Math.abs(y - yv) < 0.05) yv = y;
          const Y = p === "bet" || p === "coal" ? 0 : yv, r = now.rain, sour = clamp2((5 - r) / 1.3, 0, 1), age = clamp2(Y / 9, 0, 1), mm = marble(r, Y), fk = fish(lakePH(r, Y)), tk = trees(r, Y), moving = Math.abs(dy) > 0.02 || Y > 6 && Y < 99.5, rn = Y > 7 && Y < 99.6 ? 0.55 + 0.4 * Math.sin(t * 0.9) : 0;
          place.forEach((q, i) => {
            q.tick(f);
            q.burn(fire[i] * (0.85 + 0.15 * Math.sin(t * 9 + i)));
          });
          lit += (now.power / 2 - lit) * damp3(4, f);
          homes.lights(lit);
          wood.set(tk);
          ld.tick(f, t, { fish: fk, rain: rn, dirt: sour, calm: !moving });
          const chim = [];
          pick.forEach((k, i) => {
            const q = TOPS[k];
            if (!q || !fire[i]) return;
            const b = PLACE[i], y0 = place[i].g.position.y;
            chim.push({ at: [b[0] + q[0], y0 + q[1], b[1] + q[2]], k: k === "gas" ? 0.22 : k === "filter" ? 0.5 : 1, s: k === "gas" ? 0.55 : k === "filter" ? 0.8 : 1.05, hex: k === "coal" ? "#4d443d" : "#f7fafc" });
          });
          sky.tick(f, t, { cloud: mix2(0.34, 1, age), dirt: sour * age, rain: rn, fast: moving, chimneys: chim });
          S.gl = (S.gl || 0) + (sour * age * (p === "done" ? 0.4 : 1) - (S.gl || 0)) * damp3(2, f);
          K.dim(f, 0.04 + 0.26 * S.gl);
          statue.U.wear.value = clamp2(mm / 9.5, 0, 1);
          if (mm > 5.2 && !statue.off) {
            statue.drop();
            c.sound.crack(0.5);
            c.refresh();
          }
          if (mm < 5 && statue.off) {
            statue.reset();
            c.refresh();
          }
          if (statue.tick(f)) {
            c.sound.pop(110, 0.25, 0.6);
            S.du = 1e-3;
          }
          if (S.du) {
            S.du += f * 1.3;
            for (let i = 0; i < 10; i++) {
              const a = i * 0.63;
              S.du < 1 ? dust.set(i, STAT[0] + Math.cos(a) * (0.4 + S.du * 0.7), statue.g.position.y + 0.1 + S.du * 0.15, STAT[1] + 0.35 + Math.sin(a) * (0.3 + S.du * 0.5), 0.16 * Math.sin(S.du * 3.14)) : dust.off(i);
            }
            dust.done();
            if (S.du >= 1) S.du = 0;
          }
          const tl = ["time", "look", "again", "end", "verdict"].includes(p) || p === "done";
          years.g.visible = tl;
          years.set(clamp2(yv / YEARS, 0, 1));
          yl.visible = tl || p === "choose" && !council();
          yl.position.set(council() ? c.narrow ? -0.55 : -6.15 : 5.35, council() ? c.narrow ? 5.75 : 1.35 : c.narrow ? 6.75 : 4.55, council() ? 2.9 : 0.3);
          if (c.narrow) yl.position.x = -0.55;
          yl.say(`${1925 + Math.round(yv)}`);
          const ws = council() && p !== "none";
          wish.forEach((q, i) => {
            q.g.visible = wl[i].visible = ws;
            if (!ws) return;
            const px = c.narrow ? -2.9 + i * 2.7 : 4.62, py = c.narrow ? 7.6 : 5.72 - i * 1.42;
            q.g.position.set(px, py, 0.2);
            q.g.scale.setScalar(c.narrow ? 0.95 : 0.74);
            q.set(ICONS[goals[i][0]] || "lamp", res ? res[i] : void 0);
            wl[i].position.set(px, py - (c.narrow ? i === 1 ? 1.42 : 0.92 : 0.66), 0.6);
            wl[i].say(goals[i][0]);
          });
          KEYS.forEach((k, i) => {
            K.at(H.items[k], c.narrow ? -3.4 + i * 1.6 : -4.1 + i * 1.62, 0.02, 2.75, H.held !== H.items[k] && H.busy !== H.items[k]);
            const ro = H.items[k].model.userData?.rotor || H.items[k].g.userData?.rotor;
            if (ro) ro.rotation.z -= f * 2;
          });
          [0, 1].forEach((i) => {
            const it = H.items["coal" + i];
            K.at(it, -1.6 + i * 1.9, 0.02, 2.75, H.held !== it && H.busy !== it);
          });
          const stage3 = Math.floor(yv / 5) + (statue.off ? 50 : 0);
          if (stage3 !== S.s3) {
            S.s3 = stage3;
            c.refresh();
          }
          if (p === "look" && yv >= 99.9) {
            S.wt = (S.wt || 0) + f;
            if (S.wt > 5.2) {
              S.wt = 0;
              clean();
              S.touched = 0;
              c.go("choose");
            }
          } else if (p === "end" && yv >= 99.9) {
            S.wt = (S.wt || 0) + f;
            if (S.wt > 1.2) {
              S.wt = 0;
              verdict();
            }
          } else if (p !== "look" && p !== "end") S.wt = 0;
          if (p === "verdict" && S.t > 2.4) {
            if (res.every((v) => v)) {
              c.addRun({ k: "council", n: tries, a: pick[0], b: pick[1] });
              c.win({ ...now, tries, council: 1 });
            } else {
              c.chord(false);
              c.go("wrong");
            }
          }
          lk = K.look(["time", "again"].includes(p) ? mix2(TX[0], TX[1], yv / 100) : WX, p === "choose" ? 0.8 : WY + 1.2);
          wow = p === "verdict" && res?.every((v) => v) ? 0.7 : p === "coal" && fire[0] ? 0.3 : 0;
          c.sound.hiss(rn * 0.02, 2400);
        } else {
          const eatP = p === "eat", ph = limed ? mix2(rainPH(2), 7, limed / 3) : rainPH(n * 2 / 3), show = meter.tick(f, ph);
          acid = clamp2((5.6 - show) / 2, 0, 1);
          const lower = ["down", "eat"].includes(p);
          if (half) half = Math.min(1, half + f * 1.6);
          if (join) {
            join = Math.min(1, join + f * 1.3);
            if (join > 0.5 && !S.jn) {
              S.jn = 1;
              n++;
              drop.free(n * 2);
              rg.hit(DX, DY, 1, 2.8, "#ffb43a", 0.7);
              pop(DX, DY, 1, 18, ["#ffd23f", "#ff8a24"], 3, 0.11, 0.9);
              c.chord(true, 494);
              c.refresh();
            }
          }
          if (eatP) eat = Math.min(1, eat + f / 4.6);
          const away = eatP && S.t > 5.4, sink = eatP && !away ? ease2(clamp2(S.t / 4.8, 0, 1)) : 0, y0 = away ? DY + 0.55 : lower || eatP ? DY - 1.35 * ease2(fall) - 0.5 * sink : DY;
          S.dy = (S.dy ?? DY) + (y0 - (S.dy ?? DY)) * damp3(9, f);
          drop.g.position.set(DX, S.dy, 0);
          if (limed) drop.free(6 - limed * 2);
          drop.tick(f, t, acid);
          mist.g.position.set(DX, DY, 0);
          S.mk = (S.mk ?? 1) + ((lower ? 0 : 1) - (S.mk ?? 1)) * damp3(3, f);
          mist.tick(t, S.mk, acid > 0.5 ? "#b9a98c" : "#ffffff");
          const sq = away ? 1 : lower ? 1 - 0.1 * ease2(fall) * (eatP ? 1 : 0.3) - 0.42 * sink : 1;
          drop.g.scale.set(1 + (1 - sq) * 0.35, sq, 1);
          const at = (m, x, y2, k, i, zz = 0.45) => {
            m.visible = k > 0.02;
            m.position.set(DX + x, S.dy + y2, zz);
            m.scale.setScalar(Math.max(0.01, k));
            m.rotation.set(0.3 * Math.sin(t * 0.8 + i), 0.5 * Math.sin(t * 0.6 + i), 0.25 * Math.sin(t + i));
          };
          at(inner.so2, -0.15 * (1 - join * 2), 0.05, half && join < 0.5 ? ease2(half) : 0, 1);
          at(inner.o, mix2(0.9, 0.35, clamp2(join * 2, 0, 1)), 0.25, join > 0 && join < 0.5 ? 1 : 0, 2);
          inner.so4.forEach((m, i) => {
            const a = i * 2.09 + t * 0.2, e = i < n ? 1 : 0, fresh = i === n - 1 && join ? 1 + 0.4 * Math.sin(clamp2((join - 0.5) * 2, 0, 1) * 3.14) : 1, sp = i === n - 1 && join < 1 && join ? (join - 0.5) * 2 : 1;
            at(m, Math.cos(a) * 0.95 * clamp2(sp, 0, 1), Math.sin(a) * 0.8 * clamp2(sp, 0, 1), e * fresh * 0.95, i + 3, 0.25);
          });
          fl.position.set(DX, S.dy, 0.6);
          fl.power(join > 0.4 && join < 0.9 ? 0.9 * Math.sin((join - 0.4) * 6.28) : 0);
          S.sy = (S.sy ?? -1.3) + ((lower ? 0.02 : -1.4) - (S.sy ?? -1.3)) * damp3(4, f);
          stone.g.position.set(DX, S.sy, 0);
          stone.g.visible = S.sy > -1.2;
          stone.set(eat);
          for (let i = 0; i < 46; i++) {
            const q = (t * (0.5 + 0.4 * (i * 7 % 5 / 5)) + i * 0.137) % 1, on = eatP && S.t > 0.2 && S.t < 6;
            if (!on) {
              bub.off(i);
              continue;
            }
            const a = i * 2.4, rr = 0.95 * Math.sqrt(i * 13 % 46 / 46);
            bub.set(i, DX + Math.cos(a) * rr * (1 + q * 0.3), 0.85 - 0.45 * eat + q * 1.7, 0.35 + Math.sin(a) * rr * 0.6, 0.05 + 0.1 * (1 - Math.abs(q - 0.4)) * Math.sin(q * 3.14));
          }
          bub.done();
          if (eatP && S.t < 5.4 && Math.random() < f * 3.2) {
            const q = gas[gi++ % gas.length];
            q.l = 0;
            q.x = DX + (Math.random() - 0.5) * 1.9;
            q.s = Math.random() * 6;
          }
          gas.forEach((q) => {
            q.l += f * 0.32;
            q.m.visible = q.l < 1;
            if (q.l < 1) {
              q.m.position.set(q.x + (q.x - DX) * q.l * 0.8 + 0.1 * Math.sin(q.s + t), 0.8 + q.l * 3.8, 1.2);
              q.m.rotation.set(q.s + t, t * 0.7, q.s);
              q.m.scale.setScalar(0.85 * Math.min(1, q.l * 7) * Math.min(1, (1 - q.l) * 4));
            }
          });
          c.sound.hiss(eatP && S.t < 5.5 ? 0.05 : 0, 3200);
          if (eatP && S.t > 5.4 !== !!S.e5) {
            S.e5 = S.t > 5.4;
            c.refresh();
          }
          ml.position.set(2.55, 6.05, 0.3);
          ml.say(`pH ${show.toFixed(1)}`);
          marks.forEach((q) => {
            q.l.position.set(c.narrow ? 2.55 + 1.15 : 3.75, meter.g.position.y + meter.Y(q.v), 0.3);
            q.l.say(q.s);
          });
          if (p === "made" && S.t > 3.4) {
            half = join = 0;
            S.jn = 0;
            c.go(n >= 3 ? "down" : "mol");
          }
          if (p === "eat" && S.t > 9.5) {
            fall = 0;
            c.go("lime");
          }
          if (p === "calm" && S.t > 4.5) {
            c.addRun({ k: "drop", n: 1 });
            c.win({ drop: 1 });
          }
          for (let i = 0; i < 3; i++) for (const k of ["s", "o", "l"]) {
            const it = H.items[k + i];
            K.at(it, k === "l" ? DX - 1.65 + i * 1.65 : DX, 0.02, 2.6, H.held !== it && H.busy !== it);
          }
          K.dim(f, 0.04);
          lk = K.look(DX, S.dy);
          wow = p === "made" || eatP ? 0.5 : 0;
        }
        return { look: p === "done" ? null : lk, wow };
      },
      over: (r) => r.drop ? "You built acid rain, and you stopped it!" : r.council ? r.tries === 1 ? "All three wishes at the first try!" : "All three wishes came true!" : r.fish > 0.8 ? "The lake lives and the statue has its trunk!" : "Better, but still too much acid.",
      after: (r) => r.drop ? [["The town council", "council"], ["Another hundred years", "hundred"]] : [["Inside a raindrop", "drop"], [r.council ? "Next council" : "The town council", "council"]],
      next: [["Inside a raindrop", "Build the acid yourself", "drop", "drop"], ["The town council", "Three wishes, two places", "council", "council"], ["How does rain get sour?", "From the chimney to the statue", "film"]],
      card: (r) => r.drop ? { big: "pH 3.5", n: 0, unit: "", label: "and back to 7 with lime", say: "One step of pH down means ten times more acid.", bars: [{ name: "Lemon juice", v: 7 - 2.4, text: "pH 2.4", fill: "#e8392f" }, { name: "Your acid rain", v: 7 - 3.55, text: "pH 3.5", fill: "#ff8a24", main: true }, { name: "Clean rain", v: 7 - 5.6, text: "pH 5.6", fill: "#8fc43a" }], ask: ASK[2] } : { big: "pH " + r.rain.toFixed(1), n: 0, unit: "", label: "in the rain", say: r.council ? "The council is happy with your plan." : S.right ? "You guessed right: the trunk fell off." : "With coal, the trunk fell off.", bars: [{ name: "Lights", v: r.power * 50, text: `${Math.round(r.power * 50)} %`, fill: "#ffc21a" }, { name: "Fish", v: r.fish * 100, text: `${Math.round(r.fish * 100)} %`, fill: "#2f9bd8", main: true }, { name: "Marble lost", v: r.mm * 10, text: `${r.mm.toFixed(1)} mm`, fill: "#aeb8c2" }, { name: "Carbon dioxide", v: r.co2 * 50, text: `${Math.round(r.co2 * 50)} %`, fill: "#8a7a6a" }], ask: ASK[asks++ % 2] },
      stats: () => K.now === "drop" ? [[`${n} / 3`, "acid made"], [`${limed} / 3`, "lime"]] : [[`pH ${(fire[0] + fire[1] ? now.rain : 5.6).toFixed(1)}`, "rain"], [`${Math.round(now.power * 50)} %`, "lights"], [`${Math.round(fish(lakePH(now.rain, yv)) * 100)} %`, "fish"]],
      chartEmpty: "Every hundred years land here.",
      row: (r) => r.k === "drop" ? ["Inside a raindrop", "✓", 100, "#ff8a24"] : [`${FUELS[r.a]?.name} + ${FUELS[r.b]?.name}`, r.k === "council" ? r.n === 1 ? "first try" : `${r.n} tries` : `${r.n} %`, r.k === "council" ? 100 / r.n : r.n, r.k === "council" ? "#5cc95a" : "#2f9bd8"],
      leave() {
        c.sound.hiss(0, 900);
        K.dim(1, 0);
      },
      debug: { auto: () => c.hand().auto(), coal: (i) => H.auto("coal" + (fire[0] + fire[1]), spots(i)), put: (k, i) => H.auto(k, spots(i)), mol: (k) => H.auto(k, inDrop()), y(v) {
        y = yv = v;
      }, pick(a, b) {
        pick = [a, b];
        fire = [1, 1];
        S.touched = 2;
        setPlaces();
        c.refresh();
      }, job: () => JOBS[jn].ans, info: () => [S.phase, yv, pick, now, n, limed] }
    };
  }
});
export {
  rain_lab_default as default
};
