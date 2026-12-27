// app/labs/atom-lab.js
import { V as V2, clamp as clamp2, store } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { makeShock } from "../core/press.js";

// app/core/nucleus.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, clearGlass, print, write, FONT } from "../core/kit.js";
import { tr } from "../core/i18n.js";
import { FBM } from "../core/blaze.js";
import { makeFilm } from "../core/filmkit.js";
import { el, stable, shells, sup, E } from "./atom-chem.js";
var OUT = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
var M4 = new T.Matrix4();
var Q = new T.Quaternion();
var P = V();
var S = V();
var C = new T.Color();
var RED = "#ff3b30";
var GREY = "#c9d6e6";
var BLUE = "#39b6ff";
var RAD = [1.45, 2.05, 2.62, 3.16];
var ballMap = (plus) => print(512, 256, (c, w, h) => {
  c.fillStyle = plus ? RED : GREY;
  c.fillRect(0, 0, w, h);
  if (!plus) return;
  c.fillStyle = "#fff";
  for (let i = 0; i < 4; i++) {
    const x = 64 + i * 128;
    c.fillRect(x - 27, h / 2 - 8, 54, 16);
    c.fillRect(x - 8, h / 2 - 27, 16, 54);
  }
});
function makeAtom(stage) {
  const g = new T.Group(), low = stage.quality > 1, R = 0.3, MAX = 200, sph = new T.SphereGeometry(1, low ? 18 : 28, low ? 12 : 20), mat = (plus) => new T.MeshPhysicalMaterial({ map: ballMap(plus), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.2, emissive: plus ? "#ff2a10" : "#7fa8d8", emissiveIntensity: 0.16 });
  const B = [1, 0].map((plus) => {
    const m = new T.InstancedMesh(sph, mat(plus), MAX);
    m.frustumCulled = false;
    m.userData.fit = false;
    m.count = 0;
    g.add(m);
    return m;
  }), N = [];
  let kick = 0, big = 0, time = 0, wob = 0;
  const disc = mesh(new T.CircleGeometry(3.62, 96), new T.ShaderMaterial({ uniforms: { time: { value: 0 }, col: { value: new T.Color("#39b6ff") }, k: { value: 0 } }, vertexShader: "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 p;uniform float time,k;uniform vec3 col;${FBM}void main(){float r=length(p)/3.62;vec3 c=mix(vec3(.035,.055,.13),vec3(.012,.016,.045),r);float n=fb(p*.7+vec2(time*.03,-time*.02));c+=vec3(.05,.07,.18)*n*n*(1.-r*.5);vec2 q=p*3.2,i=floor(q);float s=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5);c+=vec3(.7,.85,1.)*smoothstep(.09,.0,length(fract(q)-.5-(s-.5)*.6))*step(.86,s)*(.25+.25*sin(time*1.5+s*40.));c+=col*(exp(-r*r*7.)*(.34+k*1.2)+k*.25*exp(-pow((r-1.1*(1.-k))*5.,2.)));gl_FragColor=vec4(c,1.);${OUT}}` }), 0, 0, -1.25, g), D = disc.material.uniforms;
  disc.castShadow = false;
  const rim = mesh(new T.TorusGeometry(3.72, 0.15, 16, 110), paint("#8a5a32", { roughness: 0.4, clearcoat: 0.6 }), 0, 0, -1.22, g);
  mesh(new T.CylinderGeometry(3.72, 3.72, 0.16, 90).rotateX(Math.PI / 2), paint("#6d4526"), 0, 0, -1.36, g);
  void rim;
  const rings = Array.from({ length: 6 }, (_, i) => {
    const U = { n: { value: 0 }, a: { value: 0 }, k: { value: 0 }, full: { value: 0 }, r: { value: 1 } }, m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: "varying vec2 p;void main(){p=position.xy*1.12;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*1.12,1.);}", fragmentShader: `varying vec2 p;uniform float n,a,k,full,r;void main(){float q=length(p),w=.012/r;float line=smoothstep(w*2.2,w*.6,abs(q-1.));float glow=exp(-abs(q-1.)*r*9.);float t=atan(p.y,p.x);float s=fract((t-a)*n/6.28319);float tail=n<.5?0.:pow(s,mix(5.,2.2,clamp(n/12.,0.,1.)));vec3 c=vec3(.20,.55,1.)*(line*.55+glow*.12)+vec3(.35,.80,1.)*tail*(line*1.5+glow*.75);c=mix(c,c*vec3(1.6,1.35,.55)+vec3(.20,.13,.0)*(line+glow*.3),full);float A=clamp(max(c.r,max(c.g,c.b)),0.,1.);gl_FragColor=vec4(c*k,A*k*.6);}` }));
    m.renderOrder = 6;
    m.visible = false;
    m.userData.fit = false;
    g.add(m);
    return { m, U, sp: (1.15 - i * 0.17) * (i % 2 ? -1 : 1) };
  });
  const em = new T.InstancedMesh(new T.SphereGeometry(1, 16, 12), new T.MeshBasicMaterial({ color: "#dff4ff", toneMapped: false }), 90), hm = new T.InstancedMesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 p;void main(){float r=length(p);gl_FragColor=vec4(vec3(.12,.52,1.)*(exp(-r*r*7.)*1.2)*smoothstep(1.,.7,r),1.);}" }), 90);
  for (const m of [em, hm]) {
    m.frustumCulled = false;
    m.userData.fit = false;
    m.renderOrder = 8;
    g.add(m);
  }
  const X = [];
  let want = [], free = [];
  const lay = (e) => {
    want = shells(e);
  }, OFF = V(0, -3.4, 2.4);
  const addN = (plus, from, n = 1) => {
    for (let i = 0; i < n; i++) N.push({ plus, p: from ? from.clone() : V((Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 1.4), v: V(0, 0, 0), q: new T.Quaternion().setFromEuler(new T.Euler(Math.random() * 0.7 - 0.35, Math.random() * 1.2 - 0.6, Math.random() * 0.8 - 0.4)) });
  };
  const drop = (plus) => {
    let j = -1, d = -1;
    N.forEach((q, i) => {
      if (q.plus === plus && q.p.length() > d) {
        d = q.p.length();
        j = i;
      }
    });
    if (j >= 0) {
      const q = N.splice(j, 1)[0];
      free.push({ p: q.p, v: q.p.clone().normalize().multiplyScalar(5).add(V(0, 1.5, 2)), t: 0, plus, q: q.q });
    }
  };
  return {
    g,
    D,
    N,
    set(p, n, e, still) {
      const c = [N.filter((q) => q.plus).length, N.filter((q) => !q.plus).length];
      while (c[0] > p) {
        drop(1);
        c[0]--;
      }
      while (c[1] > n) {
        drop(0);
        c[1]--;
      }
      if (p > c[0]) addN(1, still ? null : V(-1.9, OFF.y, OFF.z), p - c[0]);
      if (n > c[1]) addN(0, still ? null : V(0, OFF.y, OFF.z), n - c[1]);
      while (X.length > e) {
        const q = X.pop();
        free.push({ p: q.p.clone(), v: q.p.clone().normalize().multiplyScalar(7), t: 0, e: 1 });
      }
      while (X.length < e) X.push({ p: still ? V(0, 0, 0) : V(1.9, OFF.y, OFF.z), k: still ? 1 : 0 });
      lay(e);
      big = p > 30 ? 1 : 0;
      if (still) {
        free = [];
        for (let i = 0; i < 90; i++) this.sim(0.03);
      }
    },
    kick(v = 1) {
      kick = v;
      D.k.value = v;
    },
    colour(c) {
      D.col.value.set(c);
    },
    wobble(v) {
      wob = v;
    },
    sim(dt) {
      const s = big ? 0.62 : 1, r = R * s * 1.86;
      for (const q of N) {
        q.v.addScaledVector(q.p, -dt * (big ? 34 : 26));
        q.v.multiplyScalar(Math.exp(-dt * 7));
        if (wob) {
          q.v.x += (Math.random() - 0.5) * wob * dt * 60;
          q.v.y += (Math.random() - 0.5) * wob * dt * 60;
        }
        if (kick > 0.4) q.v.addScaledVector(q.p, kick * dt * 20);
      }
      for (let k = 0; k < 2; k++) for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
        const a = N[i].p, b = N[j].p, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < r * r) {
          const d = Math.sqrt(d2) || 1e-3, f = (r - d) / d * 0.32;
          a.x -= dx * f;
          a.y -= dy * f;
          a.z -= dz * f;
          b.x += dx * f;
          b.y += dy * f;
          b.z += dz * f;
        }
      }
      for (const q of N) q.p.addScaledVector(q.v, dt);
    },
    tick(dt) {
      const f = calm ? dt * 0.35 : dt;
      time += f;
      D.time.value = time;
      D.k.value = Math.max(0, D.k.value - dt * 1.1);
      kick = Math.max(0, kick - dt * 3);
      this.sim(Math.min(dt, 0.033));
      const s = R * (big ? 0.62 : 1), c = [0, 0];
      for (const q of [...N, ...free.filter((q2) => !q2.e)]) {
        const i = q.plus ? 0 : 1;
        B[i].setMatrixAt(c[i]++, M4.compose(q.p, q.q, S.setScalar(s * (q.t !== void 0 ? Math.max(0, 1 - q.t) : 1))));
      }
      B[0].count = c[0];
      B[1].count = c[1];
      B[0].instanceMatrix.needsUpdate = B[1].instanceMatrix.needsUpdate = true;
      free = free.filter((q) => {
        q.t += dt * 1.3;
        q.p.addScaledVector(q.v, dt);
        return q.t < 1;
      });
      const caps = big ? [2, 8, 18, 32, 18, 1] : [2, 8, 8, 2];
      let j = 0, h = 0;
      rings.forEach((o, i) => {
        const n = want[i] || 0, r = big ? 1.55 + i * 0.34 : RAD[i];
        o.r = o.r ? mix(o.r, r || 3, damp(4, dt)) : r;
        o.U.k.value += ((n || i === 0 ? 1 : 0) - o.U.k.value) * damp(5, dt);
        o.m.visible = o.U.k.value > 0.02;
        o.U.n.value = n;
        o.U.full.value += ((n === caps[i] ? 1 : 0) - o.U.full.value) * damp(3, dt);
        o.U.a.value = (o.U.a.value + o.sp * f) % 6.28319;
        o.U.r.value = o.r;
        o.m.scale.setScalar(o.r);
        o.m.rotation.set(-0.3 + Math.sin(time * 0.3 + i) * 0.05, Math.sin(time * 0.23 + i * 2) * 0.1, 0);
        o.m.updateMatrix();
        for (let k = 0; k < n; k++) {
          const q = X[j++];
          if (!q) break;
          const a = o.U.a.value + k / n * 6.28319;
          P.set(Math.cos(a), Math.sin(a), 0).applyMatrix4(o.m.matrix);
          q.k = Math.min(1, q.k + dt * 1.6);
          q.p.lerp(P, q.k >= 1 ? 1 : clamp(q.k * q.k + dt * 3, 0, 1));
        }
      });
      for (const q of [...X, ...free.filter((q2) => q2.e)]) {
        if (h >= 90) break;
        const z = (big ? 0.07 : 0.115) * (q.t !== void 0 ? 1 - q.t : 1);
        em.setMatrixAt(h, M4.compose(q.p, Q.identity(), S.setScalar(z)));
        hm.setMatrixAt(h++, M4.compose(P.copy(q.p).setZ(q.p.z + 0.05), Q, S.setScalar(z * 4.6)));
      }
      em.count = hm.count = h;
      em.instanceMatrix.needsUpdate = hm.instanceMatrix.needsUpdate = true;
    }
  };
}
var LOOK = { 1: ["gas", "#ff5fa8"], 2: ["gas", "#ffb48a"], 3: ["metal", "#d9dde0"], 4: ["metal", "#a9b2ba"], 5: ["rock", "#3a2c26"], 6: ["carbon", "#14161a"], 7: ["gas", "#a46bff"], 8: ["gas", "#bcd8ff"], 9: ["still", "#e9ef9a"], 10: ["gas", "#ff4a1c"], 11: ["metal", "#e6e2d6"], 12: ["metal", "#cfd6dc"], 13: ["metal", "#e3e8ec"], 14: ["metal", "#5a6472"], 15: ["rock", "#9d1f1c"], 16: ["rock", "#ffd61e"], 17: ["still", "#c6e04a"], 18: ["gas", "#b88cff"], 19: ["metal", "#dfe0ea"], 20: ["metal", "#dcd6c4"], 78: ["bar", "#dfe5ea"], 79: ["bar", "#ffc21a"] };
function makeSample() {
  const g = new T.Group(), top = new T.Group();
  mesh(turned([[0, 0], [1.05, 0, 0.05], [1.05, 0.16, 0.05], [0.34, 0.3, 0.1], [0.26, 0.7, 0.1], [0.8, 0.92, 0.08], [0.86, 1], [0, 1]], 56), paint("#8a5a32", { roughness: 0.4, clearcoat: 0.6 }), 0, 0, 0, g);
  g.add(top);
  top.position.y = 1;
  const parts = {}, U = { col: { value: new T.Color() }, time: { value: 0 }, lit: { value: 1 } };
  {
    const b = new T.Group(), gl = new T.Mesh(new T.SphereGeometry(0.92, 44, 30), clearGlass());
    gl.position.y = 1.05;
    gl.renderOrder = 22;
    const p = new T.Mesh(new T.SphereGeometry(0.86, 44, 30), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: "varying vec3 o,n,v;void main(){o=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}", fragmentShader: `varying vec3 o,n,v;uniform vec3 col;uniform float time,lit;${FBM}void main(){float d=max(dot(n,v),0.);vec2 q=vec2(atan(o.x,o.z)*1.2,o.y*2.2);float w=fb(q*1.6+vec2(fb(q+time*.4),time*.55)*1.5),r=pow(1.-abs(w-.5)*2.,9.);vec3 c=mix(col*(.35+.5*w),col*col*(.30+.55*w*d)+vec3(1.,.95,.95)*r*.42*d+col*pow(d,4.)*.32,lit);gl_FragColor=vec4(c,mix(.42+.25*d,.72+.28*r,lit));${OUT}}` }));
    p.position.y = 1.05;
    p.renderOrder = 18;
    b.add(p, gl);
    mesh(new T.CylinderGeometry(0.34, 0.4, 0.22, 32), paint("#20262e", { roughness: 0.35 }), 0, 0.1, 0, b);
    parts.gas = parts.still = b;
  }
  const lump = (seed, d, r) => {
    const q = new T.IcosahedronGeometry(r, d), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      P.fromBufferAttribute(p, i);
      const k = 0.82 + 0.3 * Math.sin(P.x * 3.1 + seed) * Math.sin(P.y * 2.7 + seed * 2) + 0.14 * Math.sin(P.z * 6 + seed);
      p.setXYZ(i, P.x * k * 1.15, P.y * k * 0.85, P.z * k);
    }
    q.computeVertexNormals();
    return q;
  };
  const met = new T.MeshStandardMaterial({ metalness: 0.95, roughness: 0.26, flatShading: true }), rock = new T.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.7, flatShading: true });
  {
    const b = new T.Group();
    mesh(lump(1, 1, 0.82), met, 0, 0.68, 0, b);
    mesh(lump(4, 1, 0.38), met, 0.78, 0.3, 0.35, b);
    parts.metal = b;
  }
  {
    const b = new T.Group();
    mesh(lump(2, 1, 0.66), rock, -0.18, 0.56, 0, b);
    mesh(lump(5, 1, 0.46), rock, 0.58, 0.4, 0.28, b);
    mesh(lump(7, 1, 0.34), rock, -0.62, 0.3, 0.5, b);
    parts.rock = b;
  }
  {
    const b = new T.Group();
    mesh(lump(3, 1, 0.6), new T.MeshPhysicalMaterial({ color: "#17191d", roughness: 0.3, clearcoat: 1, flatShading: true }), -0.42, 0.5, 0, b);
    const dg = new T.Group(), dm = new T.MeshPhysicalMaterial({ color: "#f4fbff", roughness: 0, metalness: 0.25, envMapIntensity: 3, clearcoat: 1, flatShading: true, transparent: true, opacity: 0.86 });
    mesh(new T.CylinderGeometry(0.24, 0.44, 0.18, 8), dm, 0, 0.6, 0, dg);
    mesh(new T.CylinderGeometry(0.44, 0.01, 0.5, 8), dm, 0, 0.26, 0, dg);
    dg.position.set(0.48, 0.04, 0.38);
    b.add(dg);
    parts.carbon = b;
  }
  {
    const b = new T.Group(), s = new T.Shape();
    s.moveTo(-0.62, 0);
    s.lineTo(0.62, 0);
    s.lineTo(0.46, 0.46);
    s.lineTo(-0.46, 0.46);
    s.closePath();
    const m = new T.MeshPhysicalMaterial({ metalness: 1, roughness: 0.16, clearcoat: 0.6, envMapIntensity: 1.6 }), q = new T.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }).translate(0, 0, -0.75).rotateY(Math.PI / 2);
    for (const [x, y, z] of [[0, 0.05, -0.38], [0, 0.05, 0.56], [0, 0.6, 0.1]]) mesh(q, m, x, y, z, b).scale.set(0.86, 0.86, 0.62);
    b.m = m;
    parts.bar = b;
  }
  for (const k in parts) top.add(parts[k]);
  let now = 0, pop = 1;
  return { g, show(p) {
    if (p === now) return;
    now = p;
    const L = LOOK[p];
    for (const k in parts) parts[k].visible = false;
    if (!L) return;
    parts[L[0]].visible = true;
    U.col.value.set(L[1]);
    U.lit.value = L[0] === "gas" ? 1 : 0;
    met.color.set(L[1]);
    rock.color.set(L[1]);
    parts.bar.m.color.set(L[1]);
    pop = 0;
  }, tick(dt) {
    U.time.value += dt * (calm ? 0.3 : 1);
    pop = Math.min(1, pop + dt * 2.2);
    const s = 1 - Math.cos(pop * 9) * Math.exp(-pop * 5);
    top.scale.setScalar(Math.max(0.01, pop >= 1 ? 1 : s));
    top.rotation.y += dt * 0.25;
  } };
}
function makeCard() {
  const W = 760, H = 1e3, c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d"), t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const o = new T.Group();
  mesh(box(3.95, 5.15, 0.16, 0.12), paint("#8a5a32", { roughness: 0.45, clearcoat: 0.4 }), 0, 0, -0.09, o);
  const f = mesh(new T.PlaneGeometry(3.7, 4.87), new T.MeshStandardMaterial({ map: t, roughness: 0.5 }), 0, 0, 0, o);
  f.castShadow = false;
  let was = "";
  const HUES = { gas: "#7a4be0", still: "#5c8a1e", metal: "#2f6fb8", rock: "#b8622a", carbon: "#2b2f38", bar: "#b98a10" };
  return { g: o, show({ p, n, e, have = [], goal }) {
    const id = [p, n, e, have.join(), goal, tr("Hydrogen")].join("|");
    if (id === was) return;
    was = id;
    const L = el(p), hue = HUES[LOOK[p]?.[0]] || "#555";
    g.fillStyle = "#fffaf0";
    g.fillRect(0, 0, W, H);
    g.fillStyle = hue;
    g.beginPath();
    g.roundRect(30, 30, W - 60, 520, 40);
    g.fill();
    g.fillStyle = "#fff";
    g.textBaseline = "middle";
    g.textAlign = "left";
    g.font = `800 84px ${FONT}`;
    g.fillText(p, 64, 104);
    g.textAlign = "right";
    g.fillText(p + n, W - 64, 104);
    g.textAlign = "center";
    const s = L?.[0] || "?", q = sup(p - e);
    g.font = `800 250px ${FONT}`;
    const w = g.measureText(s).width;
    g.fillText(s, W / 2 - (q ? 40 : 0), 300);
    if (q) {
      g.font = `800 130px ${FONT}`;
      g.textAlign = "left";
      g.fillText(q, W / 2 - 40 + w / 2 + 6, 220);
      g.textAlign = "center";
    }
    let z = 76;
    g.font = `700 ${z}px ${FONT}`;
    const nm = tr(L?.[1] || "");
    while (g.measureText(nm).width > W - 100) g.font = `700 ${--z}px ${FONT}`;
    g.fillText(nm, W / 2, 490);
    if (goal) {
      g.fillStyle = "#132a4a";
      g.font = `700 58px ${FONT}`;
      g.fillText(tr("Build this:"), W / 2, 620);
      let y = 92;
      g.font = `800 ${y}px ${FONT}`;
      const a = goal.split("|");
      let x0 = tr(a[0]);
      while (g.measureText(x0).width > W - 70) g.font = `800 ${--y}px ${FONT}`;
      g.fillText(x0, W / 2, 730);
      g.fillStyle = "#c2261c";
      g.font = `800 150px ${FONT}`;
      g.fillText(a[1], W / 2, 880);
    } else {
      const cell = 84;
      for (let i = 1; i <= 20; i++) {
        const r = i < 3 ? 0 : i < 11 ? 1 : i < 19 ? 2 : 3, k = i === 1 ? 0 : i === 2 ? 7 : i < 11 ? i - 3 : i < 19 ? i - 11 : i - 19, x = 44 + k * cell, y = 584 + r * 96, on = have.includes(i);
        g.fillStyle = on ? HUES[LOOK[i][0]] : "#ebe3d2";
        g.beginPath();
        g.roundRect(x, y, cell - 8, 88, 14);
        g.fill();
        if (i === p) {
          g.strokeStyle = "#e5332a";
          g.lineWidth = 9;
          g.stroke();
        }
        g.fillStyle = on ? "#fff" : "#6b6252";
        g.font = `800 42px ${FONT}`;
        g.fillText(E[i][0], x + cell / 2 - 4, y + 48);
      }
    }
    t.needsUpdate = true;
  } };
}
function makeBowl(kind) {
  const g = new T.Group(), col = [RED, GREY, BLUE][kind], m = kind < 2 ? new T.MeshPhysicalMaterial({ map: ballMap(!kind), roughness: 0.22, clearcoat: 1 }) : new T.MeshPhysicalMaterial({ color: col, emissive: "#1f8fff", emissiveIntensity: 0.9, roughness: 0.2, clearcoat: 1 });
  mesh(turned([[0, 0.03], [0.52, 0.03, 0.05], [0.78, 0.4, 0.06], [0.82, 0.41], [0.82, 0.46], [0.74, 0.45, 0.03], [0.48, 0.12, 0.06], [0, 0.11]], 44), paint("#fbfaf6", { roughness: 0.25, clearcoat: 1 }), 0, 0, 0, g);
  const r = kind < 2 ? 0.25 : 0.13, L = kind < 2 ? [[-0.27, 0.36, -0.1], [0.27, 0.36, -0.12], [0, 0.36, 0.3], [0, 0.74, 0.02]] : [[-0.3, 0.3, 0.1], [-0.05, 0.27, 0.3], [0.28, 0.3, 0.12], [0.1, 0.3, -0.2], [-0.2, 0.3, -0.2], [0, 0.5, 0.06], [0.2, 0.48, 0], [-0.17, 0.5, 0.06], [0.02, 0.68, 0.03]];
  for (const [x, y, z] of L) mesh(new T.SphereGeometry(r, 26, 18), m, x, y, z, g).rotation.set(0.1, -Math.PI / 4 - 0.1, 0);
  g.userData = { mouth: 1, hit: [0.8, 1.3] };
  return g;
}
var createAtomFilm = makeFilm([0.08, 0.11, 0.26], (d) => {
  const { put, say, fade, step, u, t, tall, seed, mix: mix2, clamp: clamp3 } = d, S2 = tall ? 0.8 : 1, core = (x, y, p, n, r = 0.24, w = 0) => {
    const N = p + n;
    for (let i = 0; i < N; i++) {
      const a = i * 2.39996, z = 1 - 2 * (i + 0.5) / N, q = Math.sqrt(1 - z * z), R = N < 2 ? 0 : r * 1.12 * Math.cbrt(N) * (i % 3 === 0 && N > 8 ? 0.45 : 1);
      put(x + Math.cos(a) * q * R + Math.sin(t * 9 + i) * w, y + Math.sin(a) * q * R + Math.cos(t * 8 + i * 2) * w, z * R, r, i * 7919 % N < p ? RED : GREY, i * 7919 % N < p ? "Proton" : "Neutron");
    }
  }, ring = (x, y, r, n, dir = 1, k = 1) => {
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * 6.28;
      put(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.96, -0.1, 0.035, "#4d78b8");
    }
    for (let i = 0; i < n; i++) {
      const a = i / Math.max(1, n) * 6.28 + t * 0.7 * dir / r;
      put(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.96, 0.1, 0.13 * k, BLUE, "Electron");
    }
  };
  if (step === 0) {
    core(0, 0.2, 6, 6);
    ring(0, 0.2, 1.4, 2);
    ring(0, 0.2, 2.4, 4, -1);
    say(0, ["Protons and neutrons inside", "electrons outside"], 0, -3.2);
  }
  if (step === 1) {
    const p = 1 + Math.floor(u * 0.9) % 6;
    core(0, 0.3, p, p === 1 ? 0 : p, 0.34);
    say(0, [`${p} × +`, E[p][1]], 0, -2.4, true, 1.2);
  }
  if (step === 2) {
    const X = tall ? 1.5 : 3;
    [[6, 6, "Carbon-12"], [6, 7, "Carbon-13"], [6, 8, "Carbon-14"]].forEach(([p, n, w], i) => {
      const x = (i - 1) * X;
      core(x, 0.3, p, n, tall ? 0.2 : 0.27, i === 2 ? 0.03 : 0);
      say(i, w, x, -2, true, S2 * 0.8);
    });
    say(3, ["Same protons, same name", "different neutrons"], 0, 3);
  }
  if (step === 3) {
    core(0, 0.2, 11, 12, 0.17);
    ring(0, 0.2, 1.15, 2);
    ring(0, 0.2, 1.85, 8, -1);
    ring(0, 0.2, 2.65, 1);
    say(0, ["2, then 8, then 8", "one shell after the other"], 0, -3.3);
  }
  if (step === 4) {
    const X = tall ? 1.55 : 2.9, k = fade(u - 1.5, 2.5);
    core(-X, 0.2, 11, 12, 0.13);
    ring(-X, 0.2, 0.85, 2);
    ring(-X, 0.2, 1.4, 8, -1);
    core(X, 0.2, 17, 18, 0.12);
    ring(X, 0.2, 0.85, 2);
    ring(X, 0.2, 1.4, 8, -1);
    ring(X, 0.2, tall ? 1.5 : 1.95, 7 + (k >= 1 ? 1 : 0));
    if (k < 1) put(mix2(-X + 1.9 * S2, X - 1.9 * S2, k), 0.2 + Math.sin(k * 3.14) * 1.5, 0.3, 0.16, BLUE, "Electron");
    say(0, k >= 1 ? "Na⁺" : "Na", -X, -2.3, true, S2 * 1.1);
    say(1, k >= 1 ? "Cl⁻" : "Cl", X, -2.3, true, S2 * 1.1);
  }
  if (step === 5) {
    const k = fade(u - 0.5, 5), r = mix2(0.9, 0.03, k);
    put(0, 0.2, 0, Math.max(0.05, r), RED, "Nucleus");
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * 6.28, R = mix2(1.2, tall ? 2.3 : 3, k);
      put(Math.cos(a) * R, 0.2 + Math.sin(a) * R, 0, 0.05, "#4d9dff", "Electrons");
    }
    say(0, ["Nucleus: a pea", "atom: a whole stadium"], 0, -3.4);
  }
});

// app/labs/atom-lab.js
import { el as el2, stable as stable2, common, holds, sup as sup2, order, LAST } from "./atom-chem.js";
var notes = `
<div><h3>The idea in one sentence</h3><p>The number of protons decides which element it is. Neutrons change only the weight, electrons only the charge.</p></div>
<div><h3>How the rounds work</h3><p><b>One more proton:</b> hydrogen becomes helium. Neutrons keep the nucleus together, electrons make it neutral.</p><p><b>Atom orders:</b> turn one atom into another with as few moves as possible, isotopes and ions included.</p><p><b>The first twenty:</b> every neutral atom that lasts lights up on the board. The app remembers the collection.</p><p><b>Make gold:</b> platinum with 78 protons gets one more.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Carbon-14.</b> Build carbon and add neutrons. When does the nucleus start to shake?</li><li><b>Only take electrons.</b> Does the element change?</li><li><b>Look at the full shells.</b> Which elements have them? What do you know about those gases?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why is there no element between carbon and nitrogen?</li><li>Why does the nucleus need neutrons?</li><li>Why do sodium and potassium behave alike?</li></ul></div>
<div class="warn"><h3>Take care with the picture</h3><p>Shells drawn as rings are a model for counting. Real electrons are clouds, not little planets. The nucleus is drawn far too big: next to a real atom of this size it would be smaller than a grain of dust.</p></div>
<div><h3>Where it fits</h3><p>Grades 8 to 11: atoms, isotopes, ions, electron shells (NGSS HS-PS1-1 and HS-PS1-8, AP Chemistry 1.2 and 1.5). In Georgia: grade 10, structure of the atom.</p></div>
<div><h3>What is real and what is simplified</h3><p>The board uses the real list of nuclei that last. Platinum-196 plus one proton is gold-197, the only gold that lasts. In real life this takes a particle accelerator and costs far more than the gold is worth. The gas glows in the colour it has in a discharge tube. Fluorine and chlorine are shown as gases that do not glow.</p></div>`;
var LEARNED = ["Protons decide which element it is.", "Same protons, other neutrons: an isotope.", "More or fewer electrons: an ion."];
var ASK = [
  { q: "An atom has 6 protons, 8 neutrons and 6 electrons. What is it?", right: "Carbon", wrong: ["Oxygen", "Silicon"], why: "Only the protons count for the name. Six protons is always carbon. With 8 neutrons it is carbon-14." },
  { q: "Sodium loses one electron. What is it now?", right: "A sodium ion with a plus", wrong: ["An atom of neon", "A sodium ion with a minus"], why: "It still has 11 protons, so it is still sodium. One plus is now left over." },
  { q: "Can we make gold in a chemistry class?", right: "No, chemistry only moves electrons", wrong: ["Yes, with a strong acid", "Yes, with a hot flame"], why: "To change an element you must change the nucleus. Chemistry never reaches it." }
];
var MID = { x: 0, z: 0, top: 4.4, r: 1.5, bottom: () => 3, label: "the atom" };
var KEY = ["p", "n", "e"];
var NAME = ["Proton", "Neutron", "Electron"];
var atom_lab_default = kitLab({
  id: "atom",
  title: "Build an atom",
  blurb: "One more proton, and it is something else. Can you make gold?",
  topic: "Atoms and isotopes",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createAtomFilm, at: [7, 14, 22, 29, 37], end: 45, captions: [[0, "In the middle sits the nucleus: protons with a plus and neutrons without. Around it are the electrons with a minus."], [7, "Count the protons and you know the element. One more proton, another element."], [14, "Neutrons change only the weight. These are isotopes. Some last for ever, others fall apart one day."], [22, "Electrons live in shells. Two fit into the first one, eight into the next. The outer ones do all the chemistry."], [29, "Sodium gives its lonely electron to chlorine. Now both have full shells. They are ions, and together they are salt."], [37, "An atom is almost empty. If the nucleus were a pea in the middle of a stadium, the electrons would fly around the top seats."]] },
  build(c) {
    const { S: S2, group, stage } = c, A = makeAtom(stage), card = makeCard(), sample = makeSample(), shock = makeShock(), fx = createBlaze(group, stage, { flames: 1, sparks: 90, puffs: 4, drops: 4 }), H = c.hands, L0 = V2();
    group.add(A.g, card.g, sample.g, shock.m);
    KEY.forEach((k, i) => H.add(k, makeBowl(i), { kind: "tap", name: NAME[i] }));
    let p = 1, n = 0, e = 1, moves = 0, goal = null, have = store.get("atom-set", []), asks = 0, hold = 0, fresh = 0, streak = 0;
    if (!Array.isArray(have)) have = [];
    const free = () => S2.mode === "album", set = () => {
      card.show({ p, n, e, have, goal: goal && goal.word });
      sample.show(p);
      A.colour(LOOK[p]?.[1] || "#39b6ff");
    };
    const lasts = () => stable2(p, n), name = () => `${el2(p)[1]}-${p + n}`, met = () => goal && p === goal.p && n === goal.n && e === goal.e, change = (was) => {
      set();
      if (p !== was) {
        A.kick(1);
        shock.go(4.6);
        fx.spark(0, 4.3, 0.4, 60, 6, LOOK[p]?.[1] || "#ffffff");
        c.sound.note(261 * 2 ** (p % 24 / 12), 0.16, 1.8);
        c.sound.note(392 * 2 ** (p % 24 / 12), 0.1, 1.8);
      }
      A.wobble(lasts() ? 0 : 0.05);
      fresh = 0;
      c.refresh();
    };
    const add = (i) => {
      if (!["build", "order", "album", "pt"].includes(S2.phase)) return;
      const was = p;
      if (S2.phase === "pt") {
        if (i) {
          c.note("Only a proton changes the element.");
          return;
        }
        p++;
        A.set(p, n, e);
        change(was);
        c.go("au");
        return;
      }
      if (i === 0) {
        if (p >= 20) {
          c.note("Twenty is the end of this board.");
          return;
        }
        p++;
      }
      if (i === 1) {
        if (holds(p, n + 1) > 0) {
          c.note("No more neutrons stay here.");
          return;
        }
        n++;
      }
      if (i === 2) {
        if (e >= 20 || e - p >= 3) {
          c.note("No more electrons stay here.");
          return;
        }
        e++;
      }
      moves++;
      c.sound.pop([420, 340, 760][i], 0.09, 0.8);
      A.set(p, n, e);
      change(was);
    };
    const take = (i) => {
      const was = p;
      if (i === 0) {
        if (p <= 1) return;
        p--;
      }
      if (i === 1) {
        if (!n) return;
        n--;
      }
      if (i === 2) {
        if (!e) return;
        e--;
      }
      moves++;
      c.sound.pop([300, 240, 520][i], 0.08, 0.8);
      A.set(p, n, e);
      change(was);
    };
    const nextFor = () => {
      const G = goal || (free() ? (() => {
        let q = 1;
        for (let i2 = 1; i2 <= 20; i2++) if (!have.includes(i2)) {
          q = i2;
          break;
        }
        return { p: q, n: common(q), e: q };
      })() : null);
      if (!G) return { key: "p", to: MID, go: () => add(0) };
      const D = [G.p - p, G.n - n, G.e - e], i = D.findIndex((v) => v > 0), j = D.findIndex((v) => v < 0);
      return i >= 0 ? { key: KEY[i], to: MID, go: () => add(i) } : j >= 0 ? { key: KEY[j], to: MID, go: () => take(j) } : null;
    };
    const state = () => {
      const q = p - e, h = holds(p, n);
      return h < 0 ? "The protons push each other away. Add neutrons!" : !lasts() ? LAST[`${p},${n}`] ? `This nucleus does not last: ${LAST[`${p},${n}`]}.` : "It shakes: this nucleus does not last." : q ? q > 0 ? "An ion with a plus. Electrons are missing." : "An ion with a minus. Too many electrons." : "Neutral, and it lasts.";
    };
    const minus = [["− proton", () => take(0)], ["− neutron", () => take(1)], ["− electron", () => take(2)]];
    return {
      first: "one",
      views: (m) => m === "gold" ? "gold" : "atom",
      modes: { one() {
        p = 1;
        n = 0;
        e = 1;
        goal = null;
        moves = 0;
        A.set(p, n, e, true);
        A.wobble(0);
        set();
        c.go("bet");
      }, orders() {
        goal = order(goal?.p);
        ({ p, n, e } = goal.from);
        goal.word = `${el2(goal.p)[1]}|${goal.p + goal.n}${el2(goal.p)[0]}${sup2(goal.q)}`;
        goal.word = `${el2(goal.p)[1]}|${el2(goal.p)[0]}${sup2(goal.q)}, ${goal.p + goal.n}`;
        moves = 0;
        A.set(p, n, e, true);
        change(p);
        c.go("order");
      }, album() {
        goal = null;
        moves = 0;
        if (S2.keep !== 1) {
          let q = 1;
          for (let i = 1; i <= 20; i++) if (have.includes(i)) q = i;
          else break;
          if (!have.includes(1)) {
            p = 1;
            n = 0;
            e = 0;
          } else if (have.length >= 20) {
            have = [];
            store.set("atom-set", have);
            p = 1;
            n = 0;
            e = 0;
          } else {
            p = q;
            n = common(q);
            e = q;
          }
        }
        S2.keep = 0;
        A.set(p, n, e, true);
        change(p);
        c.go("album");
      }, gold() {
        goal = null;
        p = 78;
        n = 118;
        e = 78;
        A.set(p, n, e, true);
        A.wobble(0);
        set();
        c.go("pt");
      } },
      phases: {
        bet: { step: 1, hint: "Hydrogen: one proton, one electron. We add one more proton. What do we get?", buttons: [["Heavy hydrogen", c.bet("right", 0, "build")], ["Another element", c.bet("right", 1, "build")], ["Two hydrogens", c.bet("right", 0, "build")]] },
        build: { step: 2, enter() {
          goal = { p: 2, n: 2, e: 2 };
        }, items: KEY, next: nextFor, hint: () => p < 2 ? "Press the protons." : n < 2 ? "Helium! But two plus push each other away. Add two neutrons." : e < 2 ? "It holds. Now one more electron." : "Done!", stuck: "Press a dish." },
        order: { items: KEY, next: nextFor, hint: () => met() ? "That is it!" : `${state()} ${moves ? moves + " moves." : `Possible with ${goal?.m} moves.`}`, buttons: minus, stuck: "Press a dish." },
        album: { items: KEY, next: nextFor, hint: () => have.includes(p) && lasts() && p === e ? `${el2(p)[1]} is in the collection. Go on!` : state(), buttons: minus, stuck: "Press a dish." },
        pt: { items: ["p"], next: () => ({ key: "p", to: MID, go: () => add(0) }), hint: "Platinum: 78 protons. Dare to add one more?", stuck: "Press the protons." },
        au: { quiet: true, hint: "Gold!" }
      },
      targets: () => [],
      onTap: (i) => add(KEY.indexOf(i.key)),
      layout(nw) {
        const y = nw ? 5.1 : 4.35;
        A.g.position.set(0, y, 0);
        A.g.scale.setScalar(nw ? 0.88 : 1);
        shock.m.position.set(0, y, 1.4);
        card.g.position.set(nw ? -1.45 : -6, nw ? 10.3 : 5.35, -0.6);
        card.g.rotation.y = nw ? 0 : 0.16;
        card.g.scale.setScalar(nw ? 0.74 : 0.92);
        sample.g.position.set(nw ? 1.9 : -6, nw ? 8.55 : 0, nw ? -0.4 : 0.9);
        sample.g.scale.setScalar(nw ? 0.95 : 1.12);
        const z = nw ? 2.6 : 2.7, s = nw ? 1.75 : 1.95;
        return { items: { p: [-s, z], n: [0, z], e: [s, z] }, elephant: nw ? [0.5, 2.9, 0.6, -0.4] : [0.98, 6.1, -0.4, -0.45], frame: { tall: nw ? 12.2 : 8.4, wide: nw ? 7.6 : 16.2, lift: nw ? 5.9 : 4, z: 0 } };
      },
      tick(f, t, q) {
        A.tick(f);
        sample.tick(f);
        fx.tick(f, -9);
        shock.tick(f, stage.camera);
        fresh += f;
        card.show({ p, n, e, have, goal: goal && goal.word });
        if (q === "build" && met()) {
          hold += f;
          if (hold > 1.4) {
            hold = 0;
            c.addRun({ k: "one", n: 4, w: "Helium" });
            c.win({ p, n, e }, ["#ffb48a", "#ffd34d", "#ffffff"]);
          }
        } else if (q === "order" && met()) {
          hold += f;
          if (hold > 1.1) {
            hold = 0;
            const m = goal.m, w = goal.word.split("|")[1];
            streak = moves <= m ? streak + 1 : 0;
            c.addRun({ k: "orders", n: moves, m, w });
            c.win({ p, n, e, moves, m });
          }
        } else hold = 0;
        if (q === "album" && lasts() && p === e && !have.includes(p) && fresh > 0.35) {
          have = [...have, p];
          store.set("atom-set", have);
          fx.spark(0, 4.4, 0.6, 70, 6.5, "#ffe07a");
          c.chord();
          c.party.burst(-5, 6, 1, 40);
          c.refresh();
          if (have.length === 20) {
            c.addRun({ k: "album", n: 20, w: "20" });
            c.win({ p, n, e, all: 1 });
          }
        }
        if (q === "au") {
          if (e < 79 && S2.t > 1.3) {
            e = 79;
            A.set(p, n, e);
            c.sound.pop(760, 0.09, 0.8);
            c.refresh();
          }
          if (S2.t < 2.4 && Math.random() < f * 14) fx.spark(sample.g.position.x, sample.g.position.y + 2.6 * sample.g.scale.x, sample.g.position.z + 0.6, 8, 3.2, "#ffe07a");
          if (S2.t < 1.6 && Math.random() < f * 30) fx.spark((Math.random() - 0.5) * 5, 4.4 + (Math.random() - 0.5) * 5, 0.8, 6, 3, "#ffd23a");
          if (S2.t > 3.4) {
            c.addRun({ k: "gold", n: 79, w: "Gold" });
            c.win({ p, n, e, gold: 1 }, ["#ffc21a", "#ffe58a", "#fff6d0"]);
          }
        }
        L0.set(0, 4.5, 0);
        return { look: fresh < 1.6 || q === "au" ? L0 : null, wow: q === "au" ? 1 : fresh < 0.6 ? 0.3 : 0 };
      },
      over: (r) => r.gold ? "You made gold!" : r.all ? "All twenty elements!" : r.mode === "one" ? "You built helium!" : r.moves <= r.m ? "Perfect, not one move too many!" : "Right atom!",
      after: (r) => r.gold ? [["The first twenty", "album"], ["Atom orders", "orders"]] : r.mode === "orders" ? [["Next order", "orders"], ["Make gold", "gold"]] : [["Atom orders", "orders"], ["Make gold", "gold"]],
      next: [["Make gold", "Platinum and one more proton", "gold", "gold"], ["The first twenty", "Collect them all", "album", "album"], ["What is inside?", "Nucleus, shells and nothing", "film"]],
      card: (r) => ({ big: el2(r.p)[0] + sup2(r.p - r.e), n: 0, unit: "", label: name(), say: r.gold ? "It needs an accelerator, and it costs more than the gold." : r.mode === "one" ? S2.right ? "You guessed right: another element." : "One more proton is always another element." : r.moves ? `${r.moves} moves, possible with ${r.m}.` : "The collection is complete.", bars: [{ name: "Protons", v: r.p, text: `${r.p}`, fill: "#ff3b30", main: true }, { name: "Neutrons", v: r.n, text: `${r.n}`, fill: "#c9d6e6" }, { name: "Electrons", v: r.e, text: `${r.e}`, fill: "#39b6ff" }], ask: ASK[r.gold ? 2 : asks++ % 2] }),
      stats: () => [[`${p}`, "protons"], [`${n}`, "neutrons"], [`${e}`, "electrons"]],
      chartEmpty: "Every atom that you finish lands here.",
      row: (r) => [{ one: "Helium", orders: "Atom order", album: "The first twenty", gold: "Make gold" }[r.k], r.k === "orders" ? `${r.w}: ${r.n} / ${r.m}` : r.w, r.k === "orders" ? clamp2(r.m / r.n * 100, 5, 100) : 100, r.k === "gold" ? "#ffc21a" : "#39b6ff"],
      debug: { add, take, goal: () => goal, get: () => [p, n, e], solve() {
        if (goal) {
          p = goal.p;
          n = goal.n;
          e = goal.e;
          A.set(p, n, e);
          change(0);
        }
      }, to(a, b, d) {
        const w = p;
        p = a;
        n = b;
        e = d;
        A.set(p, n, e);
        change(w);
      } }
    };
  }
});
export {
  atom_lab_default as default
};
