// app/labs/fire-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, calm as calm2, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";
import { createBlaze } from "../core/blaze.js";

// app/core/burn.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, liquid, FONT, CLEAR, INK, CREAM } from "../core/kit.js";
import { label } from "../core/rice.js";
import { tr, onLang } from "../core/i18n.js";
import { FUEL, KEYS, GREEN } from "./fire-chem.js";
import { LUM } from "../core/stage.js";
var JR = 1.5;
var JH = 5;
var WATER = 0.82;
var SPOON = 2.05;
var M4 = new T.Matrix4();
var Q = new T.Quaternion();
var P = V();
var S3 = V();
var D = V();
var UP = V(0, 1, 0);
var C = new T.Color();
var C2 = new T.Color();
var FBM = `float h2(vec2 q){q=fract(q*vec2(123.34,345.45));q+=dot(q,q+34.345);return fract(q.x*q.y);}float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 q){float a=0.,k=.5;for(int i=0;i<4;i++){a+=k*n2(q);q=q*2.03+vec2(1.7,9.2);k*=.5;}return a;}`;
function heap(color, seed, rough = 0.85) {
  const g = new T.SphereGeometry(0.34, 28, 14, 0, 6.2832, 0, 1.5708), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 21 + seed) * Math.sin(z * 24 + seed * 2) * 0.035 + Math.sin(x * 53 + z * 47) * 0.012;
    p.setXYZ(i, x * (1 + n), Math.max(0, y * 0.78 + n * (y > 0.02 ? 1 : 0)), z * (1 + n));
  }
  g.computeVertexNormals();
  return new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: rough, emissive: "#ff7a20", emissiveIntensity: 0 }));
}
function pile(k) {
  const hot = { emissive: "#ff7a20", emissiveIntensity: 0 };
  if (k === "s") return heap("#f4d325", 1);
  if (k === "p") return heap("#8e1f22", 3);
  if (k === "c") {
    const g = new T.Group(), m = new T.MeshStandardMaterial({ color: "#1d1c20", roughness: 0.7, ...hot });
    for (let i = 0; i < 5; i++) {
      const o = new T.Mesh(new T.DodecahedronGeometry(0.15 + i % 2 * 0.03, 0), m);
      o.position.set(Math.cos(i * 1.6) * (i ? 0.17 : 0), 0.12 + (i === 4 ? 0.14 : 0), Math.sin(i * 1.6) * (i ? 0.17 : 0));
      o.rotation.set(i, i * 2, i * 3);
      g.add(o);
    }
    g.userData.hot = m;
    return g;
  }
  if (k === "mg") {
    const p2 = [];
    for (let i = 0; i <= 90; i++) {
      const a = i / 90 * 6.283 * 3.4;
      p2.push(V(Math.cos(a) * (0.13 + i * 21e-4), 0.06 + i * 26e-4, Math.sin(a) * (0.13 + i * 21e-4)));
    }
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p2), 130, 0.035, 4), new T.MeshStandardMaterial({ color: "#d5d9e0", metalness: 0.9, roughness: 0.3, ...hot, emissive: "#ffffff" }));
    m.scale.y = 1.25;
    return m;
  }
  let s = 9;
  const r = () => (s = s * 16807 % 2147483647) / 2147483647, p = [];
  for (let i = 0; i < 74; i++) {
    const a = r() * 6.283, h = r(), q = 0.32 * Math.sin(Math.acos(1 - 1.6 * h) * 0.8 + 0.5);
    p.push(V(Math.cos(a) * q, 0.04 + h * 0.36, Math.sin(a) * q));
  }
  return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 420, 0.011, 3), new T.MeshStandardMaterial({ color: "#8d939c", metalness: 0.85, roughness: 0.35, ...hot }));
}
function makeSample(k) {
  const g = new T.Group(), F = FUEL[k];
  mesh(turned([[0, 0.03], [0.4, 0.03, 0.05], [0.58, 0.26, 0.05], [0.62, 0.27], [0.62, 0.3], [0.56, 0.31, 0.03], [0.38, 0.09, 0.06], [0, 0.08]], 40), paint("#fbfaf6", { roughness: 0.25, clearcoat: 0.8 }), 0, 0, 0, g);
  const p = pile(k);
  p.position.y = 0.09;
  p.traverse((o) => {
    o.castShadow = true;
  });
  g.add(p);
  const t = print(256, 176, (c, w, h) => {
    c.fillStyle = F.metal ? "#173a63" : "#6b2147";
    c.beginPath();
    c.roundRect(2, 2, w - 4, h - 4, 34);
    c.fill();
    c.fillStyle = "#fff";
    c.font = `800 118px ${FONT}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(F.sym, w / 2, h / 2 + 8);
  }), l = new T.Mesh(new T.PlaneGeometry(0.62, 0.426), new T.MeshStandardMaterial({ map: t, roughness: 0.5, transparent: true }));
  l.position.set(0, 0.17, 0.66);
  l.rotation.x = -0.32;
  g.add(l);
  g.userData = { mouth: 0.8, hit: [0.66, 0.95] };
  return g;
}
function makeBottle() {
  const g = new T.Group();
  mesh(turned([[0, 0.02], [0.46, 0.02, 0.08], [0.46, 1.75, 0.3], [0.16, 2.12, 0.1], [0.14, 2.3], [0, 2.3]], 40), paint("#f4f6f8", { roughness: 0.3, clearcoat: 0.8 }), 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.465, 0.465, 0.13, 40, 1, true), paint("#1b63c9", { roughness: 0.4 }), 0, 1.42, 0, g);
  mesh(new T.CylinderGeometry(0.13, 0.15, 0.22, 20), paint("#b98a3a", { metalness: 0.8, roughness: 0.3 }), 0, 2.38, 0, g);
  const knob = mesh(new T.CylinderGeometry(0.3, 0.3, 0.13, 8), paint("#d8262c", { roughness: 0.35, clearcoat: 0.8 }), 0, 2.57, 0, g);
  const t = print(512, 300, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.textAlign = "center";
    c.fillStyle = "#0f4aa5";
    c.font = `800 190px ${FONT}`;
    c.fillText("O₂", w / 2, 176);
    write(c, "oxygen", w / 2, 262, 70, INK, 420);
  }), b = mesh(new T.CylinderGeometry(0.468, 0.468, 0.82, 40, 1, true, -0.95, 1.9), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 }), 0, 0.82, 0, g);
  b.castShadow = false;
  g.userData = { mouth: 2.6, hit: [0.6, 2.75], knob };
  return g;
}
function makeJar(stage) {
  const g = new T.Group(), low = stage.quality > 1, L = CLEAR.userData.lite, glassy = new T.ShaderMaterial({ uniforms: L.uniforms, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader.replace("+lampc*pow(max(dot(r,normalize(lampat-w)),0.),70.)*1.3", ""), transparent: true, depthWrite: false, blending: L.blending, blendSrc: L.blendSrc, blendDst: L.blendDst });
  const shell = new T.Mesh(turned([[0, 0.02], [JR, 0.02, 0.16], [JR, JH - 0.45, 0.35], [JR - 0.26, JH - 0.16, 0.1], [JR - 0.26, JH], [JR - 0.33, JH], [JR - 0.33, JH - 0.18, 0.1], [JR - 0.08, JH - 0.48, 0.34], [JR - 0.08, 0.12, 0.1], [0, 0.12]], low ? 44 : 72), glassy);
  shell.renderOrder = 20;
  shell.userData.fit = true;
  g.add(shell);
  const sh = new T.Mesh(new T.CylinderGeometry(JR, JR, JH, 24), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  void sh;
  const juice = liquid(GREEN, 0.42), wat = new T.Mesh(turned([[0, 0.13], [JR - 0.1, 0.13, 0.08], [JR - 0.1, WATER], [0, WATER + 2e-3]], 48), juice);
  wat.renderOrder = 2;
  g.add(wat);
  const steel = new T.MeshStandardMaterial({ color: "#aab1ba", metalness: 0.9, roughness: 0.28 });
  mesh(turned([[0, JH - 0.02], [JR - 0.16, JH - 0.02, 0.03], [JR - 0.16, JH + 0.14, 0.05], [0.2, JH + 0.16, 0.03], [0.17, JH + 0.34, 0.05], [0, JH + 0.36]], 48), paint("#22303e", { roughness: 0.35, clearcoat: 0.8 }), 0, 0, 0, g);
  const rod = mesh(new T.CylinderGeometry(0.028, 0.028, JH - SPOON + 0.1, 8), steel, 0.42, (JH + SPOON) / 2, -0.05, g), bend = mesh(new T.CylinderGeometry(0.028, 0.028, 0.34, 8).rotateZ(Math.PI / 2), steel, 0.27, SPOON - 0.02, -0.05, g), cup = mesh(turned([[0, 0], [0.2, 0.02, 0.05], [0.33, 0.15, 0.03], [0.36, 0.15], [0.21, -0.03, 0.05], [0, -0.05]], 28), steel, 0, SPOON - 0.08, 0, g);
  for (const o of [rod, bend, cup]) o.userData.fit = false;
  const on = Object.fromEntries(KEYS.map((k) => {
    const p = pile(k);
    p.position.y = SPOON - 0.02;
    p.scale.setScalar(0.92);
    p.visible = false;
    g.add(p);
    return [k, { o: p, m: p.userData.hot || p.material }];
  }));
  const NM = low ? 34 : 48, mol = new T.InstancedMesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshStandardMaterial({ roughness: 0.4 }), NM * 2), mm = Array.from({ length: NM }, (_, i) => ({ a: Math.random() * 6.28, r: Math.sqrt(Math.random()) * (JR - 0.3), y: WATER + 0.2 + Math.random() * (JH - WATER - 0.8), v: Math.random() * 6.28, s: 0.3 + Math.random() * 0.4, u: (i * 0.618 + 0.05) % 1, k: 1 }));
  mol.frustumCulled = false;
  mol.castShadow = false;
  for (let i = 0; i < NM * 2; i++) mol.setColorAt(i, C.set("#fff"));
  g.add(mol);
  let share = 0.21, gone = 0;
  const NS = low ? 220 : 460, st = new T.InstancedMesh(new T.CylinderGeometry(7e-3, 0.024, 1, 4, 1, true), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, blending: T.AdditiveBlending, depthWrite: false }), NS), SP = Array.from({ length: NS }, () => ({ l: 0 }));
  st.frustumCulled = false;
  st.renderOrder = 8;
  for (let i = 0; i < NS; i++) st.setColorAt(i, C.set("#fff"));
  g.add(st);
  let ns = 0;
  const put = (x, y, z, vx, vy, vz, life, c, fork, w = 1) => Object.assign(SP[ns++ % NS], { l: 1, life, x, y, z, vx, vy, vz, c, fork, w });
  const U = { time: { value: 0 }, den: { value: 0 }, tint: { value: new T.Color("#fff") }, pw: { value: 0 }, src: { value: new T.Vector2(0, 0.3) }, lum: LUM, swirl: { value: 0 } }, smoke = new T.Mesh(new T.PlaneGeometry(2, 1).translate(0, 0.5, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: U, vertexShader: "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 p;uniform float time,den,pw,swirl;uniform vec3 tint,lum;uniform vec2 src;${FBM}
    void main(){vec2 q=vec2(p.x*1.4,p.y*3.);float r=length(vec2(p.x*1.42,(p.y-src.y)*3.));vec2 w=vec2(fb(q*1.1+vec2(0.,-time*.35)),fb(q*1.1+vec2(7.,time*.28)));float s=fb(q*1.5+w*2.3+vec2(sin(swirl*6.)*2.*swirl,-time*.5));
      float a=den*smoothstep(.36,.80,s+den*.16)*(1.-smoothstep(.72,1.,abs(p.x)))*smoothstep(0.,.10,p.y)*smoothstep(1.,.86,p.y);float g=pw*(exp(-r*r*2.2)*1.0+exp(-r*.85)*.42);a*=1.-.55*pw*exp(-r*r*1.6);
      float sh=clamp(.5+(s-fb(q*1.5+w*2.3+vec2(.22,-time*.5-.18)))*2.4,0.,1.);vec3 c=mix(vec3(.55,.60,.68),vec3(1.05),sh)*lum*.80+tint*g*(.18+.95*sh*sh);
      vec3 halo=tint*g*.34*(1.-smoothstep(.8,1.,abs(p.x)))*smoothstep(0.,.06,p.y)*smoothstep(1.,.92,p.y);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a*.92+halo,a*.92);}` }));
  smoke.scale.set(JR - 0.1, JH - WATER - 0.3, 1);
  smoke.position.set(0, WATER, 0);
  smoke.renderOrder = 10;
  smoke.frustumCulled = false;
  g.add(smoke);
  smoke.userData.fit = false;
  return {
    g,
    on,
    juice,
    U,
    spray(n, v, colour, x = 0, fork = 0) {
      if (calm) n = Math.ceil(n / 4);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, u = Math.random() * 1.5 - 0.35, s = v * (0.35 + Math.random() * 0.9), c = Math.sqrt(Math.max(0, 1 - Math.min(1, u) ** 2));
        put(x + Math.cos(a) * 0.12, SPOON + 0.15, Math.sin(a) * 0.12, Math.cos(a) * s * c, u * s, Math.sin(a) * s * c, 0.45 + Math.random() * 0.75, colour, Math.random() < fork);
      }
    },
    drip(x) {
      const a = Math.random() * 6.28;
      put(x + Math.cos(a) * 0.1, SPOON, Math.sin(a) * 0.1, Math.cos(a) * 0.5, 0.3, Math.sin(a) * 0.5, 2.2, "#ffd27a", false, 2.6);
    },
    gas(v) {
      share = v;
    },
    still() {
      for (const q of SP) q.l = 0;
      U.den.value = 0;
      U.pw.value = 0;
    },
    tick(dt, t, onWater) {
      U.time.value += dt * (calm ? 0.4 : 1);
      juice.tick(dt, 0.5);
      smoke.rotation.y = Math.atan2(stage.camera.position.x - g.position.x, stage.camera.position.z - g.position.z);
      smoke.visible = U.den.value > 0.01 || U.pw.value > 0.02;
      let j = 0;
      for (const m of mm) {
        m.a += dt * m.s * 0.5 * (calm ? 0.3 : 1);
        m.v += dt * 0.7;
        m.y += Math.sin(m.v) * dt * 0.22 * (calm ? 0.3 : 1);
        m.y = clamp(m.y, WATER + 0.15, JH - 0.5);
        const ox = m.u < share, want = 1;
        if (m.ox !== ox) {
          m.k -= dt * 4;
          if (m.k <= 0 || m.ox === void 0) {
            m.ox = ox;
            m.k = m.k <= 0 ? 0.01 : 1;
          }
        } else m.k += (want - m.k) * damp(6, dt);
        const x = Math.cos(m.a) * m.r, z = Math.sin(m.a) * m.r, k = Math.max(1e-3, m.k), d = 0.038, e = m.a * 3 + m.v;
        for (const s of [-1, 1]) {
          mol.setMatrixAt(j, M4.compose(P.set(x + Math.cos(e) * d * s, m.y + Math.sin(e) * d * s, z), Q.identity(), S3.setScalar(k)));
          mol.setColorAt(j++, C.set(m.ox ? "#f0453a" : "#8fa3c4"));
        }
      }
      mol.instanceMatrix.needsUpdate = mol.instanceColor.needsUpdate = true;
      let any = false;
      const RR = JR - 0.13;
      for (let i = 0; i < NS; i++) {
        const q = SP[i];
        let k = 0;
        if (q.l > 0) {
          any = true;
          q.l -= dt / q.life;
          q.vy -= (q.w > 1 ? 7 : 5.2) * dt;
          const dr = 1 - 1.1 * dt;
          q.vx *= dr;
          q.vy *= dr;
          q.vz *= dr;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.z += q.vz * dt;
          const r = Math.hypot(q.x, q.z);
          if (r > RR) {
            const nx = q.x / r, nz = q.z / r, d = q.vx * nx + q.vz * nz;
            if (d > 0) {
              q.vx -= 1.5 * d * nx;
              q.vz -= 1.5 * d * nz;
            }
            q.x = nx * RR;
            q.z = nz * RR;
          }
          if (q.y > JH - 0.4 && q.vy > 0) q.vy *= -0.4;
          if (q.y < WATER) {
            onWater?.(q.x, q.z, q.w);
            q.l = 0;
          }
          if (q.fork && q.l < 0.35 && q.l > 0) {
            q.fork = false;
            for (let n = 0; n < 5; n++) {
              const a = Math.random() * 6.28, b = Math.random() * 6.28, s = 1.3 + Math.random() * 1.4;
              put(q.x, q.y, q.z, q.vx * 0.3 + Math.cos(a) * s, q.vy * 0.3 + Math.sin(b) * s, q.vz * 0.3 + Math.sin(a) * s, 0.16 + Math.random() * 0.16, q.c, false, 0.7);
            }
          }
          k = Math.min(1, q.l * 2.6) * q.w;
        }
        const sp = Math.hypot(q.vx || 0, q.vy || 0, q.vz || 0);
        D.set(q.vx || 0, q.vy || 1, q.vz || 0).normalize();
        st.setMatrixAt(i, M4.compose(P.set(q.x || 0, q.y || 0, q.z || 0), Q.setFromUnitVectors(UP, D), S3.set(Math.max(1e-3, k), Math.max(1e-3, Math.min(1, k) * clamp(sp * 0.075, 0.05, 0.62)), Math.max(1e-3, k))));
        if (k) st.setColorAt(i, C.set(q.c).lerp(C2.set("#fffbea"), clamp(q.l * 1.7 - 0.6, 0, 1)).multiplyScalar(1.7));
      }
      st.visible = any;
      if (any) st.instanceMatrix.needsUpdate = st.instanceColor.needsUpdate = true;
    }
  };
}
function makeBoard() {
  const g = new T.Group(), W = 4.7, H = 3.7, wood = paint("#8a5a32", { roughness: 0.5, clearcoat: 0.3 });
  mesh(box(W + 0.24, H + 0.24, 0.16, 0.06), wood, 0, H / 2 + 0.85, 0, g);
  for (const s of [-1, 1]) mesh(box(0.14, 1.3, 0.14, 0.04), wood, s * W * 0.36, 0.6, -0.05, g);
  const c = document.createElement("canvas");
  c.width = 1410;
  c.height = 1110;
  const x = c.getContext("2d"), t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const f = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
  f.position.set(0, H / 2 + 0.85, 0.09);
  g.add(f);
  let last = [{}, ""];
  const word = (s, px, py, size, max, col, wt = 700) => {
    s = tr(s);
    x.font = `${wt} ${size}px ${FONT}`;
    const w = x.measureText(s).width;
    if (w > max) x.font = `${wt} ${size * max / w}px ${FONT}`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillStyle = col;
    x.fillText(s, px, py);
  };
  const draw = () => {
    const [got, hot] = last, q = x.createLinearGradient(0, 0, 0, 1110);
    q.addColorStop(0, "#15213c");
    q.addColorStop(1, "#0c1326");
    x.fillStyle = q;
    x.fillRect(0, 0, 1410, 1110);
    word("Water after burning", 705, 76, 66, 1300, "#ffffff", 800);
    for (const [title, ks, y, col] of [["Metals", ["fe", "mg"], 330, "#6fb2ff"], ["Non-metals", ["c", "s", "p"], 810, "#ff9cc4"]]) {
      x.fillStyle = "#ffffff0d";
      x.beginPath();
      x.roundRect(28, y - 182, 1354, 434, 40);
      x.fill();
      word(title, 205, y + 30, 60, 300, col, 800);
      ks.forEach((k, i) => {
        const F = FUEL[k], px = 560 + i * 320, r = 112;
        if (got[k]) {
          x.fillStyle = F.ink;
        } else x.fillStyle = "#263253";
        x.beginPath();
        x.arc(px, y - 34, r, 0, 7);
        x.fill();
        if (k === hot) {
          x.strokeStyle = "#ffe14d";
          x.lineWidth = 10;
          x.stroke();
        }
        word(got[k] ? "pH " + F.ph : "?", px, y - 28, got[k] ? 68 : 100, 190, k === "c" && got[k] ? "#1c1205" : "#ffffff", 800);
        word(F.name, px, y + 122, 44, 300, "#ffffff");
        word(got[k] ? F.oxide : "…", px, y + 188, 50, 290, got[k] ? "#ffe9a8" : "#7f8db3");
      });
    }
    t.needsUpdate = true;
  };
  onLang(draw);
  draw();
  return { g, show(got, hot = "") {
    last = [{ ...got }, hot];
    draw();
  } };
}
var seed0 = (i) => {
  const v = Math.sin(i * 91.7 + 3.1) * 43758.5;
  return v - Math.floor(v);
};
function createBurnFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.9;
  s.add(stage.makeSky([0.16, 0.14, 0.22], 5));
  const sun = new T.DirectionalLight("#fff4de", 2.6);
  sun.position.set(-4, 8, 9);
  s.add(sun);
  const root = new T.Group();
  s.add(root);
  const N = 260, ball = new T.InstancedMesh(new T.SphereGeometry(1, 18, 12), new T.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.6 }), N);
  ball.frustumCulled = false;
  for (let i = 0; i < N; i++) ball.setColorAt(i, C.set("#fff"));
  root.add(ball);
  const RED = "#e8392f", BLUE = "#6f8fe0", GREY = "#3a3d47", SIL = "#c9d0da", YEL = "#f2cf2a", WHT = "#f2f5fa";
  const L = [...Array(6)].map(() => {
    const l = label(0.95, 640, 62);
    l.base = l.scale.clone();
    l.visible = false;
    s.add(l);
    return l;
  }), fade = (v, d) => ease(clamp(v / d, 0, 1));
  let mt = 0, spots = [];
  const RANK = (() => {
    const a = [...Array(100).keys()].sort((p, q) => seed0(p) - seed0(q)), r = [];
    a.forEach((v, i) => {
      r[v] = i;
    });
    return r;
  })(), seed = (i) => {
    const v = Math.sin(i * 127.1) * 43758.5;
    return v - Math.floor(v);
  };
  return {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    end: film2.end,
    camera: cam,
    tip: "Press a ball to see what it is.",
    pick(x, y, px) {
      let best = null, d0 = 70;
      const v = V();
      for (const [n, a, b, c] of spots) {
        const q = px(v.set(a, b, c).add(root.position)), d = Math.hypot(q[0] - x, q[1] - y);
        if (d < d0) {
          d0 = d;
          best = { name: n, x: q[0], y: q[1] };
        }
      }
      return best;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt;
      if (calm) t *= 0.3;
      const tall = stage.vw / stage.vh < 0.85;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const Dz = 4.8 / Math.tan(Math.PI / 12) * Math.max(1, (tall ? 1.02 : 1.5) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0, Dz);
      cam.lookAt(0, 0, 0);
      root.position.y = 0.5;
      const [a1, a2, a3, a4, a5] = film2.at;
      let n = 0;
      spots = [];
      for (const l of L) l.visible = false;
      const say = (i, w, x, y, on = true, k = 1) => {
        const l = L[i];
        l.visible = on;
        if (!on) return;
        l.say(...Array.isArray(w) ? w : [w]);
        l.scale.copy(l.base).multiplyScalar((tall ? 0.85 : 0.78) * k);
        l.position.set(x, y + 0.5, 1.6);
      }, put = (x, y, z, r, c, name) => {
        if (n >= N) return;
        ball.setMatrixAt(n, M4.compose(P.set(x, y, z), Q.identity(), S3.setScalar(Math.max(1e-3, r))));
        ball.setColorAt(n++, C.set(c));
        if (name && r > 0.05) spots.push([name, x, y, z]);
      }, pair = (x, y, r, c, name, a = 0) => {
        for (const q of [-1, 1]) put(x + Math.cos(a) * r * 0.75 * q, y + Math.sin(a) * r * 0.75 * q, 0, r, c, q < 0 ? name : "");
      };
      if (mt < a1) {
        const cols = tall ? 10 : 20, m = 100;
        for (let i = 0; i < m; i++) {
          const x = (i % cols - (cols - 1) / 2) * (tall ? 0.68 : 0.74), y = (Math.floor(i / cols) - (tall ? 4.5 : 2)) * (tall ? 0.68 : 1.02) + (tall ? 0.4 : 0.5), ox = RANK[i] < 21, other = RANK[i] === 99, u = fade(mt - i * 0.012, 0.5), hot = mt > 3 && ox ? 1.25 : 1;
          pair(x + Math.sin(t + i) * 0.06, y + Math.cos(t * 1.1 + i * 2) * 0.06, (tall ? 0.13 : 0.15) * u * hot, other ? "#d9b8ff" : ox ? RED : BLUE, other ? "Other gases" : ox ? "Oxygen" : "Nitrogen", i + t * 0.4);
        }
        say(0, ["Nitrogen", "78 %"], tall ? -1.8 : -3.3, tall ? -4.1 : -3.35, mt > 1.2);
        say(1, ["Oxygen", "21 %"], tall ? 1.8 : 3.3, tall ? -4.1 : -3.35, mt > 3);
      } else if (mt < a3) {
        const pure = mt >= a2, u = mt - (pure ? a2 : a1), R = tall ? 0.9 : 1.15;
        for (let i = 0; i < 26; i++) {
          const a = i * 2.4, r = R * Math.sqrt(i / 26);
          put(Math.cos(a) * r, Math.sin(a) * r, Math.sqrt(Math.max(0, R * R - r * r)) * 0.6 - 0.3, 0.26, GREY, i % 6 ? "" : "Carbon");
        }
        for (let i = 0; i < 26; i++) {
          const ox = pure || i % 5 === 0, w = (u * (0.42 + seed(i) * 0.2) + seed(i + 9)) % 1, a = seed(i + 40) * 6.283, d = (tall ? 3.6 : 5) * (1 - w) + R + 0.15, hit = w > 0.93 && ox;
          pair(Math.cos(a) * d, Math.sin(a) * d * (tall ? 1 : 0.72), 0.19 * Math.min(1, w * 6) * (1 - fade(w - 0.94, 0.06)), ox ? RED : BLUE, ox ? "Oxygen" : "Nitrogen", a + t);
          if (hit) for (let q = 0; q < 3; q++) put(Math.cos(a + q * 0.16 - 0.16) * (R + 0.3), Math.sin(a + q * 0.16 - 0.16) * (R + 0.3) * 0.9, 0.6, 0.1, "#ffc23a");
        }
        say(0, pure ? ["Pure oxygen", "every hit counts"] : ["Air", "one hit in five"], 0, tall ? -4 : -3.3);
      } else if (mt < a4) {
        const u = mt - a3, k = fade(u - 1, 2.2), x1 = tall ? 0 : -3.4, y1 = tall ? 2.1 : 0.5, x2 = tall ? 0 : 3.4, y2 = tall ? -2 : 0.5;
        for (let i = 0; i < 16; i++) {
          const cx = (i % 4 - 1.5) * 0.62, cy = (Math.floor(i / 4) - 1.5) * 0.62, m = (i + Math.floor(i / 4)) % 2;
          put(x1 + cx * (m ? 1 : mix(2.2, 1, k)), y1 + cy * (m ? 1 : mix(2, 1, k)), 0, m ? 0.34 : 0.28, m ? SIL : RED, m ? "Magnesium" : "Oxygen");
        }
        for (let i = 0; i < 5; i++) {
          const a = i * 1.257 + t * 0.3, r = 1.25 + Math.sin(t * 0.8 + i) * 0.25, x = x2 + Math.cos(a) * r, y = y2 + Math.sin(a) * r * 0.8;
          put(x, y, 0, 0.31, YEL, "Sulfur");
          for (const q of [-1, 1]) put(x + q * 0.34 * mix(2.4, 1, k), y - 0.2 * mix(2, 1, k), 0.05, 0.24, RED, "Oxygen");
        }
        say(0, ["Magnesium oxide", "a white solid"], x1, y1 - (tall ? 1.95 : 2.5));
        say(1, ["Sulfur dioxide", "a gas"], x2, y2 - (tall ? 1.85 : 2.5));
      } else if (mt < a5) {
        const u = fade(mt - a4 - 0.6, 2);
        const X = tall ? 1.75 : 3.1;
        for (const [q, c, w, i] of [[-1, "#2b5bd0", ["Metal oxide", "a base"], 0], [1, "#e23b2e", ["Non-metal oxide", "an acid"], 1]]) {
          const x0 = q * X;
          for (let j = 0; j < 70; j++) {
            const a = j * 2.4, r = (tall ? 1.35 : 1.75) * Math.sqrt(j / 70), k = u * 1.2 - r * 0.25;
            C2.set(GREEN).lerp(C.set(c), clamp(k, 0, 1));
            put(x0 + Math.cos(a) * r, 0.5 + Math.sin(a) * r + Math.sin(t * 1.4 + j) * 0.03, 0, 0.23, "#" + C2.getHexString(), j % 9 ? "" : "Water");
          }
          say(i, w, x0, tall ? -1.9 : -2.35);
        }
      } else {
        const u = mt - a5, x1 = tall ? 0 : -3.2, y1 = tall ? 2 : 0.4, x2 = tall ? 0 : 3.2, y2 = tall ? -1.6 : 0.4;
        for (let i = 0; i < 4; i++) {
          const a = i * 1.571 + t * 0.35, r = 1.15, x = x1 + Math.cos(a) * r, y = y1 + Math.sin(a) * r * 0.8, k = fade(u - i * 0.3, 0.6);
          put(x, y, 0, 0.32 * k, GREY, "Carbon");
          for (const q of [-1, 1]) put(x + q * 0.46, y, 0, 0.27 * k, RED, "Oxygen");
          const X = x2 + Math.cos(a + 0.6) * r, Y = y2 + Math.sin(a + 0.6) * r * 0.8, k2 = fade(u - 1.6 - i * 0.3, 0.6);
          put(X - 0.2, Y, 0, 0.32 * k2, GREY, "Carbon");
          put(X + 0.26, Y, 0, 0.27 * k2, RED, "Oxygen");
        }
        say(0, ["Enough oxygen", "carbon dioxide"], x1, y1 - (tall ? 1.7 : 2.3));
        say(1, ["Too little oxygen", "carbon monoxide"], x2, y2 - (tall ? 1.8 : 2.3), u > 1.6);
      }
      for (let i = n; i < N; i++) ball.setMatrixAt(i, M4.makeScale(0, 0, 0));
      ball.instanceMatrix.needsUpdate = ball.instanceColor.needsUpdate = true;
      void WHT;
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/fire-lab.js
import { FUEL as FUEL2, KEYS as KEYS2, GREEN as GREEN2, AIR } from "./fire-chem.js";
import { sound } from "../core/sound.js";
var film = { create: createBurnFilm, at: [7, 14, 20, 28, 35], end: 42, captions: [[0, "Air is a mix. Out of 100 parts, 78 are nitrogen and only 21 are oxygen."], [7, "Burning means joining with oxygen. In air most hits are nitrogen, and nitrogen does not join in."], [14, "In pure oxygen every hit counts. So the same thing burns faster, hotter and brighter."], [20, "What is left is called an oxide. Metals make solid oxides. Sulfur makes a gas."], [28, "In water, oxides of non-metals make an acid. Oxides of metals make a base, if they dissolve."], [35, "With too little oxygen, carbon makes carbon monoxide. You cannot see or smell it, and it is poisonous."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>Burning is joining with oxygen: more oxygen means a fiercer fire, and what is left, the oxide, tells you whether the element was a metal or a non-metal.</p></div>
<div><h3>How the round works</h3><p>Iron wool only glows in air. The class predicts what it does in pure oxygen, fills the jar and sees. Then they shake the jar: the water holds universal indicator, and its colour shows what the oxide does. After that they predict sulfur, a non-metal. Then all five elements can be burned, in air or in oxygen, with the lights on or off.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Air against oxygen.</b> Burn the same element twice and change only the gas.</li><li><b>Sort them.</b> Look at the board when all five are done. What do the metals have in common? And the non-metals?</li><li><b>The great show.</b> When all five are done, let them burn one after the other in the dark.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>What is air made of? Which part does a fire use?</li><li>Why does the fire in the closed jar go out?</li><li>Coal contains a little sulfur. What happens to rain when much coal is burned?</li><li>Why did iron oxide not change the water?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Pure oxygen makes ordinary things burn fiercely, so this is a demonstration by a trained teacher only: small amounts, safety screens, goggles for everybody, and a fume cupboard for sulfur and phosphorus, because their oxides are poisonous. Never look straight at burning magnesium. The Royal Society of Chemistry describes <a href="https://edu.rsc.org/experiments/reacting-elements-with-oxygen/705.article">reacting elements with oxygen</a> and a <a href="https://edu.rsc.org/experiments/the-combustion-of-iron-wool/717.article">demonstration with iron wool in air</a>.</p></div>
<div><h3>Where it fits</h3><p>Middle and high school: air, oxygen and burning, oxides, acids and bases, acid rain (NGSS MS-PS1-2 and HS-PS1-2). In the Georgian exam programme it belongs to 5.1 (oxygen) and 3.1 (oxides).</p></div>
<div><h3>What is real and what is simplified</h3><p>The colours of the light, the oxides and the colours of the indicator are real. The pH values are typical ones: they depend on how much oxide dissolves. Phosphorus and magnesium burn brightly in air too. The jar lights things by itself, burning is shortened, and the gas molecules are drawn a billion times too big. Real sulfur dioxide and phosphorus smoke must never be breathed in.</p></div>`;
var LEARNED = ["Burning is joining with oxygen. More oxygen, fiercer fire.", "Air is one fifth oxygen.", "Oxides of non-metals make water acidic. Oxides of metals can make it basic."];
var ASK = [
  { q: "A candle burns under a closed glass. Why does it go out?", right: "Too little oxygen is left", wrong: ["The glass gets too hot", "Nitrogen eats the flame"], why: "The flame uses oxygen up. When too little is left, it goes out, although much air is still in the glass." },
  { q: "Burning coal can make sulfur dioxide. What does it do to rain?", right: "It makes the rain acidic", wrong: ["It makes the rain salty", "It makes the rain basic"], why: "Sulfur is a non-metal. Its oxide dissolves in water and makes an acid. That is acid rain." },
  { q: "An element burns and its oxide turns the indicator blue. What was it?", right: "A metal", wrong: ["A non-metal", "A gas"], why: "Blue means a base. Only oxides of metals make a base with water." }
];
var fire_lab_default = {
  id: "fire",
  title: "Fire and oxygen",
  blurb: "Five things burn in a glass jar. Each has its own light.",
  topic: "Burning and oxides",
  thumb: "assets/fire.jpg",
  mood: true,
  lamp: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "air", t: 0, story: true, gas: 0, o2: AIR, burns: [], last: "", joy: 0, night: false, shake: 0, smoke: 0, over: false, right: 0, ph: 7 };
    let data = store.get("fire", {}), cleared = null, res = null, times = 0, narrow = false, table = "";
    if (!data || typeof data !== "object" || Array.isArray(data)) data = {};
    data.got = data.got && typeof data.got === "object" && !Array.isArray(data.got) ? data.got : {};
    data.shows = Number.isFinite(data.shows) ? data.shows : 0;
    const jar = makeJar(stage), body = new T2.Group(), board = makeBoard(), fx = createBlaze(group, stage, { flames: 5, sparks: 8, puffs: 50, drops: 40 }), party = createParty(group), look = V2(0, 3, 0), COL = new T2.Color(), mixC = new T2.Color();
    body.add(jar.g);
    body.userData = { mouth: JH, hit: [JR + 0.1, JH + 0.3] };
    group.add(board.g);
    const hose = new T2.Mesh(new T2.BufferGeometry(), new T2.MeshStandardMaterial({ color: "#2f8f5b", roughness: 0.45 }));
    hose.castShadow = true;
    group.add(hose);
    const save = () => store.set("fire", data), count = () => KEYS2.filter((k) => data.got[k]).length, burning = () => S.burns.length > 0, go = (p) => {
      S.phase = p;
      S.t = 0;
      lay();
      refresh();
    }, open = () => S.story ? { air: ["fe"], o2: ["fe"], sulfur: ["s"] }[S.phase] || [] : S.phase === "free" ? KEYS2 : [], tapOk = (k) => k === "o2" ? S.phase === "fill" || S.phase === "free" : k === "jar" && S.phase === "shake", mouth = { x: 0, z: 0, top: JH, r: 2.2, bottom: () => SPOON, label: "the jar" };
    const hands = createHands({ stage, elephant, group, rules: { depth: 1.2, reach: 3, say: (s) => ui.note(s, 4), refuse: () => burning() ? "Wait until the fire is out." : "", loud: () => false, targets: (i) => i.kind === "drop" ? [mouth] : [], can: (i) => i.kind === "tap" ? tapOk(i.key) : open().includes(i.key), onDrop(i) {
      put(i.key);
    }, onTap(i) {
      if (i.key === "jar") shake();
      else gas(1);
    }, next: (more) => {
      if (burning()) return null;
      if (S.phase === "fill") return { key: "o2", to: mouth, go: () => gas(1) };
      if (S.phase === "shake") return { key: "jar", to: mouth, go: shake };
      const c = open();
      if (!c.length || !S.story && !more) return null;
      if (!S.story && !S.gas) return { key: "o2", to: mouth, go: () => gas(1) };
      return { key: c.length === 1 ? c[0] : KEYS2.find((k) => !data.got[k]) || "mg", to: mouth };
    } } }), items = hands.items;
    for (const k of KEYS2) hands.add(k, makeSample(k), { kind: "drop", name: FUEL2[k].name });
    hands.add("o2", makeBottle(), { kind: "tap", name: "Oxygen bottle" });
    hands.add("jar", body, { kind: "tap", name: "Glass jar" });
    function ignite(k, x = 0, T0 = S.gas ? 6.2 : 4.4, i = 0) {
      const F = FUEL2[k];
      S.burns.push({ k, F, t: 0, T: T0, x, i, g: S.gas, own: 0 });
      fx.colour(i, F.core, F.edge);
      jar.on[k].o.position.x = x;
      jar.on[k].o.visible = true;
      jar.on[k].o.scale.setScalar(S.show ? 0.5 : 0.92);
      sound.note(440 * 2 ** ((F.note - 69) / 12), 0.09, 1.5);
      if (S.gas) fx.flash(body.parent.position.x + x, SPOON + 0.3, body.parent.position.z, 1.8, F.light);
    }
    function clean() {
      if (S.ph !== 7) {
        jar.juice.bloom(GREEN2);
        S.ph = 7;
      }
      S.smoke = 0;
      S.o2 = S.gas ? 100 : AIR;
      for (const k of KEYS2) jar.on[k].o.visible = false;
    }
    function put(k) {
      clean();
      S.last = k;
      ui.note("");
      ignite(k);
      board.show(data.got, k);
      if (S.story) go("burn");
      else {
        S.phase = "burn";
        S.t = 0;
        lay();
        refresh();
      }
    }
    function gas(v) {
      if (burning()) {
        ui.note("Wait until the fire is out.", 3);
        return;
      }
      S.gas = v;
      S.fill = 1;
      clean();
      sound.hiss(0.12, 2600);
      setTimeout(() => sound.hiss(0, 900), 900);
      if (S.phase === "fill") {
        S.wait = 1.6;
        go("filling");
      } else refresh();
    }
    function shake() {
      if (S.phase !== "shake") return;
      S.shake = 1.5;
      sound.pop(200, 0.1, 0.8);
      go("shaking");
    }
    function settle() {
      const k = S.last, F = FUEL2[k], fresh = !data.got[k];
      S.ph = F.ph;
      data.got[k] = 1;
      cleared = null;
      save();
      board.show(data.got, k);
      sound.note({ 2: 262, 3: 294, 5: 349, 7: 392, 10: 523 }[F.ph], 0.14, 1.4);
      if (S.story) {
        S.wait = 2.8;
        go("seen");
        return;
      }
      if (fresh) {
        S.joy = 1.6;
        party.burst(body.parent.position.x, 5.6, 0.8, 60, [F.light, F.ink, "#ffffff", "#ffd34d"]);
      }
      if (count() === KEYS2.length && fresh) {
        res = { id: ++times, kind: "all" };
        go("done");
      } else go("free");
    }
    const bet = (v, next) => () => {
      S.right += v;
      S.hit = v;
      sound.pop(520, 0.08, 1.3);
      go(next);
    };
    function show() {
      S.show = true;
      S.gas = 1;
      clean();
      S.night = true;
      S.last = "";
      S.queue = ["s", "c", "fe", "p", "mg"].map((k, i) => ({ k, at: 0.3 + i * 1.25, x: (i - 2) * 0.42, i }));
      S.showT = 0;
      data.shows++;
      save();
      go("show");
    }
    function free() {
      S.story = false;
      res = null;
      S.show = false;
      party.clear();
      ui.note("");
      S.burns = [];
      S.gas = 1;
      clean();
      go("free");
    }
    function begin() {
      Object.assign(S, { story: true, gas: 0, o2: AIR, burns: [], last: "", night: false, show: false, right: 0, queue: null, shake: 0 });
      res = null;
      party.clear();
      fx.still();
      jar.still();
      clean();
      jar.juice.color.set(GREEN2);
      ui.note("");
      board.show(data.got, "");
      go("air");
    }
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: [...KEYS2, "o2", "jar"],
      extraKeys: [],
      keyName: (i) => i.key === "o2" ? "Fill with oxygen" : i.key === "jar" ? "Shake the jar" : i.name,
      layout(n) {
        narrow = n;
        const J = n ? [0.55, -0.2] : [-1.35, -0.1], L = { jar: J, o2: n ? [-2.35, 0.9] : [-4, 0.9] };
        KEYS2.forEach((k, i) => {
          L[k] = n ? [(i - 2) * 1.42, 3.5] : [1.75 + i * 1.5, 2.3 - i % 2 * 0.05];
        });
        hands.layout(L);
        mouth.x = J[0];
        mouth.z = J[1];
        board.g.position.set(n ? 0 : 4.75, n ? 5.3 : 0, n ? -4.2 : -2.2);
        board.g.scale.setScalar(n ? 1.12 : 1.06);
        elephant.group.scale.setScalar(n ? 0.5 : 0.82);
        elephant.place(...n ? [-2.9, -2.4, 0.4] : [-5.9, -2.2, 0.5]);
        elephant.brush.visible = false;
        elephant.wear(true);
        const a = L.o2, m = (a[0] + J[0]) / 2, c = new T2.CatmullRomCurve3([V2(a[0] + 0.12, 2.4, a[1]), V2(a[0] + 0.45, 2.6, a[1] - 0.1), V2(m, 4.4, (a[1] + J[1]) / 2), V2(J[0] - 0.8, JH + 0.75, J[1]), V2(J[0] - 0.55, JH + 0.12, J[1])]);
        hose.geometry.dispose();
        hose.geometry = new T2.TubeGeometry(c, 40, 0.055, 8);
        lay(true);
      },
      leave() {
        elephant.brush.visible = true;
        elephant.wear(false);
        elephant.group.scale.setScalar(1);
        stage.dim = 0;
        stage.lampPower = 0;
        S.over = true;
        sound.hiss(0, 900);
      },
      frame: (n) => ({ tall: n ? 9.6 : 6.4, wide: n ? 7.8 : 15.4, lift: n ? 3.4 : 2.5, z: n ? 0 : 0.2 }),
      tick(dt, t) {
        if (S.over) {
          S.over = false;
          begin();
          elephant.wear(true);
        }
        const f = Math.min(dt, 0.05), p = S.phase, B = body.parent.position;
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        S.fill = Math.max(0, (S.fill || 0) - f * 0.8);
        items.o2.model.userData.knob.rotation.y = S.fill * 6;
        let pw = 0, sm = 0, hiss = 0;
        COL.setRGB(0, 0, 0);
        if (S.queue) {
          S.showT += f;
          while (S.queue.length && S.queue[0].at < S.showT) {
            const q2 = S.queue.shift();
            ignite(q2.k, q2.x, 9.4 - q2.at, q2.i);
          }
          if (!S.queue.length && !burning()) {
            S.queue = null;
            S.wait = 1;
          }
        }
        for (const b of [...S.burns]) {
          b.t += f;
          const F = b.F, g = b.g, u = b.t / b.T, up = clamp2(b.t * 2.2, 0, 1), k = up * clamp2((1 - u) * 4, 0, 1), fl = F.flame[g] * (S.show ? 0.62 : 1) * k * (0.94 + 0.06 * Math.sin(t * 19)), wx = B.x + b.x, hot = jar.on[b.k].m;
          hot.emissive.set(F.light);
          hot.emissiveIntensity = F.glow[g] * k * (0.9 + 0.1 * Math.sin(t * 27 + b.i));
          fx.flame(b.i, wx, SPOON + 0.12, B.z + 0.02, fl, Math.sin(t * 1.7 + b.i) * 0.12);
          const rate = F.spark[g] * k * (S.show ? 0.6 : 1);
          b.own += rate * f;
          const n = Math.floor(b.own);
          if (n) {
            b.own -= n;
            jar.spray(n, b.k === "fe" ? 7.2 : 3, F.edge, b.x, b.k === "fe" && g ? 0.42 : 0);
          }
          if (b.k === "fe" && g && Math.random() < f * 2.6 * k) jar.drip(b.x);
          const w = (0.25 + Math.max(F.flame[g] * 1.1, F.glow[g] * 0.42)) * k;
          pw += w;
          COL.add(mixC.set(F.light).multiplyScalar(w));
          sm = Math.max(sm, F.smoke[g] * clamp2(u * 1.8, 0, 1));
          hiss += w;
          S.o2 = Math.max(S.gas ? 58 : 16, S.o2 - f * (g ? 6.4 : 1.15));
          jar.on[b.k].o.scale.setScalar((S.show ? 0.5 : 0.92) * mix2(1, b.k === "fe" ? 0.72 : 0.45, g ? u : u * 0.4));
          if (b.t >= b.T) {
            S.burns = S.burns.filter((q2) => q2 !== b);
            fx.flame(b.i, 0, -9, 0, 0);
            hot.emissiveIntensity = 0;
            if (g && b.k !== "fe") jar.on[b.k].o.visible = false;
          }
        }
        if (pw) COL.multiplyScalar(1 / pw);
        S.smoke = Math.max(S.smoke, sm);
        if (!burning() && p !== "shake" && p !== "shaking") S.smoke = Math.max(0, S.smoke - f * 0.3);
        const U = jar.U;
        U.den.value += (S.smoke - U.den.value) * damp2(3, f);
        U.pw.value += (pw - U.pw.value) * damp2(9, f);
        if (pw) U.tint.value.lerp(COL, damp2(8, f));
        jar.gas(S.o2 / 100);
        if (S.shake > 0) {
          S.shake -= f;
          const e = Math.min(1, S.shake * 2);
          jar.g.rotation.z = calm2 ? 0 : Math.sin(t * 17) * 0.055 * e;
          jar.g.position.x = calm2 ? 0 : Math.sin(t * 17 + 0.6) * 0.1 * e;
          U.swirl.value += f;
          S.smoke = Math.max(0, S.smoke - f * 0.75);
          if (!S.mixed && S.shake < 1.15) {
            S.mixed = true;
            const F = FUEL2[S.last];
            if (F.ph !== 7) jar.juice.bloom(F.ink);
            sound.hiss(0.06, 700);
            setTimeout(() => sound.hiss(0, 900), 500);
          }
          if (S.shake <= 0) {
            jar.g.rotation.z = jar.g.position.x = 0;
            S.mixed = false;
            settle();
          }
        }
        jar.tick(f, t, (x, z, w) => {
          if (w > 1) {
            fx.steam(B.x + x, WATER + 0.05, B.z + z, 3, 0.3, 1.1, "#ffffff", 0.08);
            sound.pop(900, 0.05, 0.5);
          }
        });
        const q = Math.min(1, pw);
        stage.dim += ((S.night ? 0.94 : clamp2(q * 0.78, 0, 0.72)) - stage.dim) * damp2(pw ? 5 : 2, f);
        if (pw) stage.lamp.color.copy(COL);
        stage.lampAt(B.x, SPOON + 0.7, B.z + 0.25);
        stage.lampPower += ((pw ? Math.min(1.5, pw * 0.95) * (0.95 + 0.05 * Math.sin(t * 23)) : 0) - stage.lampPower) * damp2(12, f);
        fx.tick(f, WATER);
        sound.hiss(burning() ? clamp2(hiss * 0.06, 0, 0.13) : 0, S.last === "fe" ? 2600 : 1300);
        if (S.wait > 0 && ["burnt", "filling", "seen", "show"].includes(p) && !S.queue && !burning()) {
          S.wait -= f;
          if (S.wait <= 0) {
            if (p === "burnt") go("bet1");
            else if (p === "filling") go("o2");
            else if (p === "show") {
              S.show = false;
              S.night = false;
              S.joy = 2;
              party.burst(B.x, 5.6, 0.8, 110);
              clean();
              res = { id: ++times, kind: "show" };
              go("done");
            } else if (S.last === "fe") go("bet2");
            else {
              S.joy = 2.4;
              party.burst(B.x, 5.6, 0.8, 110, ["#e23b2e", "#ffffff", "#5468ff", "#ffd34d"]);
              [0, 4, 7, 12].forEach((d, i) => setTimeout(() => sound.note(523 * 2 ** (d / 12), 0.1, 1.2), i * 110));
              res = { id: ++times, kind: "story" };
              go("done");
            }
          }
        }
        if (p === "burn" && !burning()) {
          if (S.story && !S.gas) {
            S.wait = 0.5;
            go("burnt");
          } else if (!S.gas) {
            ui.note("In pure oxygen it burns much brighter.", 4);
            go("free");
          } else go("shake");
        }
        const H = hands.held || hands.busy;
        if (H) look.copy(H.pos).setY(H.pos.y + 0.4);
        else if (burning() || ["shake", "shaking", "seen", "filling"].includes(p)) look.set(B.x, burning() ? SPOON + 0.6 : 1, B.z);
        else look.copy(stage.camera.position);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : pw > 0.7 ? Math.min(1, pw * 0.8) : 0, look, quiet: burning() || ["bet1", "bet2", "filling", "seen", "burnt", "show", "shaking"].includes(p) };
      },
      hint() {
        const p = S.phase, k = S.last, F = FUEL2[k];
        if (p === "done") return { story: "Metal or non-metal: the water tells you.", all: "You have burned all five!", show: "What a show! Every colour is a different element." }[res.kind];
        if (p === "burn") return S.gas ? { fe: "Iron burns! Every spark is a drop of glowing iron.", mg: "Magnesium burns with a blinding white light.", c: "Charcoal glows bright and throws sparks.", s: "Sulfur burns with a deep blue flame.", p: "Phosphorus burns bright yellow and makes thick white smoke." }[k] : { fe: "In air, iron wool only glows.", mg: "Magnesium is bright even in air.", c: "In air, charcoal only glows red.", s: "In air, sulfur has a small blue flame.", p: "Phosphorus burns in air too, and it smokes." }[k];
        if (p === "seen") return { fe: "Still green. Iron oxide does not dissolve in water.", s: "Red means acid! Sulfur dioxide makes water sour." }[k];
        return { air: "The jar is full of air. Put the iron wool in.", burnt: "It went out.", bet1: "Air is only one fifth oxygen. What will iron do in pure oxygen?", fill: "Press the oxygen bottle to fill the jar.", filling: "The red pairs are oxygen. Now there is nothing else in the jar.", o2: `${S.hit ? "Let us see if you are right! " : "Let us see! "}Put the iron wool in.`, shake: "The fire is out. Press the jar to shake it.", shaking: "Watch the water…", bet2: "Sulfur is not a metal. Its oxide is a gas. What will the green water do?", sulfur: "Put the sulfur in and watch closely.", free: S.gas ? count() < 5 ? "The jar is full of oxygen. What shall we burn?" : "All five are on the board. Burn again, or start the show!" : "The jar is full of air. What shall we burn?", show: "Five elements, five kinds of light." }[p];
      },
      buttons() {
        const p = S.phase, b = (label2, fn, main) => ({ label: label2, go: fn, main });
        if (p === "bet1") return [b("Go out", bet(0, "fill")), b("Glow the same", bet(0, "fill")), b("Throw sparks", bet(1, "fill"))];
        if (p === "bet2") return [b("Turn red", bet(1, "sulfur")), b("Stay green", bet(0, "sulfur")), b("Turn blue", bet(0, "sulfur"))];
        if (p === "done") return [b("Burn them all", free), b("Show the result", () => ui.ending.reopen(), true)];
        if (p === "free" || !S.story && ["burn", "shake"].includes(p)) return [{ label: "Air", on: !S.gas, go: () => gas(0) }, { label: "Oxygen", on: !!S.gas, go: () => gas(1) }, { label: "Lights off", on: S.night, go: () => {
          S.night = !S.night;
          sound.pop(S.night ? 200 : 520, 0.1, 1);
          refresh();
        } }, ...count() === 5 && p === "free" ? [b("The great show", show, true)] : []];
        return [];
      },
      step() {
        const i = { air: 1, burn: S.gas ? S.last === "s" ? 5 : 3 : 1, burnt: 1, bet1: 2, fill: 2, filling: 2, o2: 3, shake: S.last === "s" ? 6 : 4, shaking: S.last === "s" ? 6 : 4, seen: S.last === "s" ? 6 : 4, bet2: 5, sulfur: 5 }[S.phase];
        return S.story && i ? [i, 6] : null;
      },
      restart: () => S.story && ["bet1", "fill", "o2", "bet2", "sulfur", "shake"].includes(S.phase) && !hands.busy && !hands.held ? begin : null,
      done: () => ({ bet1: "What do you think? Press one of the answers.", bet2: "What do you think? Press one of the answers." })[S.phase] || "Nothing to do yet. Just watch.",
      finish() {
        if (S.phase !== "done" || !res) return null;
        if (lab.card?.id === res.id) return lab.card;
        const next = [{ title: "All five fires", blurb: "Collect every light, then start the great show", thumb: "assets/fire-all.jpg", go: free }, { title: "Why is it brighter?", blurb: "Count the hits", thumb: "assets/fire-film.jpg", go: () => ui.film() }, { title: "Cabbage rainbow", blurb: "Find out what is sour and what is not.", thumb: "assets/rainbow.jpg", go: () => {
          location.hash = "rainbow";
        } }], base = { id: res.id, unit: "", learned: LEARNED, next };
        return lab.card = res.kind === "story" ? { ...base, n: 21, unit: "%", label: "of the air is oxygen", say: S.right === 2 ? "You guessed both right!" : S.right ? "One guess was right." : "Two surprises in one jar!", bars: [{ name: "Oxygen in air", v: 21, text: "21 %", fill: "#ff8a3a" }, { name: "Oxygen in the bottle", v: 100, text: "100 %", fill: "#f0453a", main: true }], ask: ASK[(res.id - 1) % 2] } : { ...base, n: 5, label: "elements burned. The bars show the pH of the water.", say: res.kind === "show" ? "Five elements, five kinds of light." : "You have burned all five!", bars: ["mg", "fe", "c", "s", "p"].map((k) => ({ name: FUEL2[k].name, v: FUEL2[k].ph, text: "pH " + FUEL2[k].ph, fill: FUEL2[k].ink, main: k === "mg" || k === "p" })), ask: ASK[2] };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(body.parent.position.x, 5.6, 0.8, 50);
      },
      stats: () => [[Math.round(S.o2) + " %", "oxygen in the jar"], ["pH " + S.ph, "of the water"], [`${count()} / 5`, "elements burned"]],
      chart: { empty: "Every element that the class burns is kept here.", count: () => count(), canUndo: () => !!cleared, clear() {
        if (cleared) {
          data = cleared;
          cleared = null;
        } else {
          cleared = data;
          data = { got: {}, shows: 0 };
        }
        save();
        board.show(data.got, "");
      }, html: () => KEYS2.filter((k) => data.got[k]).map((k) => {
        const F = FUEL2[k];
        return `<li><div class="t"><span>${F.name}</span><strong>pH ${F.ph}</strong></div><div class="b"><i style="width:${F.ph * 10}%;background:${F.ink}"></i></div></li>`;
      }).join("") },
      debug: { S, begin, go, put, gas, shake, free, show, jar, fx, data: () => data }
    };
    function lay(now) {
      const id = [S.story, narrow, S.story ? S.phase : ""].join();
      if (id === table && !now) return;
      table = id;
      const L = ["jar", "o2"];
      if (!S.story) L.push(...KEYS2);
      else if (["air", "burn", "burnt", "bet1", "fill", "filling", "o2", "shake", "shaking", "seen"].includes(S.phase) && S.last !== "s") L.push("fe");
      else L.push("s");
      hands.only(L, now);
    }
    return lab;
  }
};
export {
  fire_lab_default as default
};
