// app/labs/tug-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet } from "../core/scene.js";
import { playSet, wood as wood2 } from "../core/play.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { label } from "../core/rice.js";
import { halo as halo2 } from "../core/hero.js";
import { makeShaker, makeJug } from "../core/town.js";
import { makeRod, makeJet } from "../core/sift.js";

// app/core/tug.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, clearGlass, print, write, useRoomTexture, FONT } from "../core/kit.js";
import { flesh, metal, clear, halo } from "../core/hero.js";
import { crowd } from "../core/jelly.js";
import { sweep, lump } from "../core/torso.js";
import { lathe, wood } from "../core/play.js";
import { makeStory } from "../core/story.js";
import { tr, onLang } from "../core/i18n.js";
import { LUM, LAMP, ROOM } from "../core/stage.js";
var M4 = new T.Matrix4();
var Q = new T.Quaternion();
var Q2 = new T.Quaternion();
var P = V();
var S3 = V();
var C = new T.Color();
var FZ = V(0, 0, 1);
var OUT = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
var SUNV = "vec3(-.876,.428,.169)";
var PINK = "#ff4f8b";
var BLUE = "#2459ff";
var NECK = 4.62;
var BATH = 1.52;
var look = (x) => {
  const t = clamp((x - 0.14) / 0.72, 0, 1);
  return t * t * (3 - 2 * t);
};
var N3 = "float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}";
function makeFlask(stage) {
  const g = new T.Group(), low = stage.quality > 1, seg = low ? 44 : 72, steel = new T.MeshStandardMaterial({ color: "#b9c1ca", metalness: 0.92, roughness: 0.22 }), CY = 2.06, R = 1.45;
  mesh(turned([[0, 0.02], [2.15, 0.02, 0.06], [2.2, 0.2, 0.06], [0, 0.22]], seg), paint("#1d2b38", { roughness: 0.35, clearcoat: 0.8 }), 0, 0, 0, g);
  const coil = mesh(new T.TorusGeometry(1.75, 0.05, 10, seg).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: "#4a2a22", emissive: "#ff5a1e", emissiveIntensity: 0, roughness: 0.5 }), 0, 0.24, 0, g);
  const bowl = new T.Mesh(turned([[0, 0.24], [1.75, 0.24, 0.3], [2.22, 0.8, 0.3], [2.32, BATH], [2.37, BATH + 0.03], [2.29, BATH + 0.05], [2.25, BATH - 0.02], [2.14, 0.84, 0.28], [1.72, 0.32, 0.25], [0, 0.32]], seg), clear("#86b4cc", { a: 0.08, edge: 1 }));
  bowl.renderOrder = 21;
  g.add(bowl);
  const W = { room: useRoomTexture(), lum: LUM, time: { value: 0 }, hot: { value: 0 } }, wmat = (side) => new T.ShaderMaterial({ uniforms: W, side, transparent: true, depthWrite: false, vertexShader: "varying vec3 o,w,n;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `varying vec3 o,w,n;uniform float time,hot;${ROOM}${N3}void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);float f=pow(1.-abs(dot(v,N)),2.);float s=step(.5,N.y);vec3 M=normalize(N+s*.22*vec3(n3(vec3(o.xz*3.,time*.9))-.5,0.,n3(vec3(o.zx*3.,time*.9+9.))-.5));vec3 base=mix(vec3(.45,.72,.86),vec3(.98,.62,.34),max(hot,0.)*.55);float ca=pow(n3(vec3(o.x*2.2,o.y*2.-time*.5*hot,o.z*2.2+time*.2)),2.);vec3 c=base*lum*(.22+.50*ca)+roomAt(vec3(reflect(v,M).xy,-abs(reflect(v,M).z)),1.4)*(.06+.30*f)+vec3(1.,.35,.08)*max(hot,0.)*.20*smoothstep(1.2,.2,o.y);gl_FragColor=vec4(c,1.);${OUT}gl_FragColor.a=mix(.36,.55,s)+.3*f;}` }), wg = turned([[0, 0.34], [1.7, 0.34, 0.25], [2.12, 0.85, 0.25], [2.2, BATH - 0.22], [0, BATH - 0.22]], seg), water = mesh(wg, wmat(T.FrontSide), 0, 0, 0, g);
  water.renderOrder = 18;
  water.castShadow = false;
  const prof = [], inn = [], n = 26;
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + i / n * (Math.PI / 2 + 1.27);
    prof.push(new T.Vector2(Math.max(0, Math.cos(a) * R), CY + Math.sin(a) * R));
    inn.unshift(new T.Vector2(Math.max(0, Math.cos(a) * (R - 0.06)), CY + Math.sin(a) * (R - 0.06)));
  }
  prof.push(new T.Vector2(0.42, CY + R + 0.12), new T.Vector2(0.42, NECK - 0.06), new T.Vector2(0.5, NECK), new T.Vector2(0.47, NECK + 0.03), new T.Vector2(0.36, NECK - 0.06), new T.Vector2(0.36, CY + R + 0.12), ...inn);
  const shell = new T.Mesh(new T.LatheGeometry(prof, seg), clear("#a6c6d8", { a: 0.05, edge: 0.9 }));
  shell.renderOrder = 20;
  g.add(shell);
  mesh(new T.CylinderGeometry(0.06, 0.06, 5.4, 16), steel, 2.75, 2.7, -1, g);
  mesh(turned([[0, 0], [0.55, 0, 0.04], [0.55, 0.1, 0.04], [0, 0.12]], 30), steel, 2.75, 0, -1, g);
  mesh(new T.CylinderGeometry(0.045, 0.045, 2.55, 12).rotateZ(Math.PI / 2), steel, 1.5, 4.1, -0.55, g).rotation.y = 0.38;
  mesh(new T.TorusGeometry(0.47, 0.06, 12, 40).rotateX(Math.PI / 2), paint("#1d2b38"), 0, 4.1, 0, g);
  const U = { room: useRoomTexture(), lum: LUM, lampc: LAMP, time: { value: 0 }, x: { value: 0.5 }, xw: { value: 0.5 }, pl: { value: 0 }, dir: { value: 1 }, eye: { value: V() }, glow: { value: 0 }, spin: { value: 0 }, frost: { value: 0 } }, TOPY = 0.62, NS = low ? 8 : 13, lg = new T.BufferGeometry(), pos = [], nor = [], id = [], A = 44, J = 22;
  const phi = Math.asin(TOPY / (R - 0.08));
  for (let j = 0; j <= J + 5; j++) {
    const cap = j > J, a = -Math.PI / 2 + Math.min(1, j / J) * (Math.PI / 2 + phi), k = cap ? 1 - (j - J) / 5 : 1;
    for (let i = 0; i <= A; i++) {
      const t = i / A * 6.28318, r = Math.max(0, Math.cos(a)) * (R - 0.08) * k;
      pos.push(Math.cos(t) * r, Math.sin(a) * (R - 0.08), Math.sin(t) * r);
      cap ? nor.push(0, 1, 0) : nor.push(Math.cos(t) * Math.cos(a), Math.sin(a), Math.sin(t) * Math.cos(a));
    }
  }
  for (let j = 0; j < J + 5; j++) for (let i = 0; i < A; i++) {
    const a = j * (A + 1) + i, b = a + A + 1;
    id.push(a, b, a + 1, a + 1, b, b + 1);
  }
  lg.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  lg.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
  lg.setIndex(id);
  const liq = new T.Mesh(lg, new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec3 o,w,n;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `varying vec3 o,w,n;uniform float time,x,xw,pl,dir,glow,spin,frost;uniform vec3 eye;${ROOM}${N3}
    float plume(vec3 p){float h=(p.y+1.37)/2.,r=length(p)/1.37;float a=spin*(1.6-r);p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;vec3 q=vec3(p.x*1.5,p.y*1.05-dir*time*.75,p.z*1.5);q+=.7*vec3(n3(q*1.3+7.),0.,n3(q*1.3+19.));float m=n3(q*1.5)*.65+n3(q*3.3)*.35;float bias=dir>.5?(1.-h)*.55:dir<-.5?h*.55:r*.5;return smoothstep(.62,.80,m+bias*.62+pl*.42-.16);}
    void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n),rd=normalize(o-eye);float b=dot(o,rd),L=clamp(-b+sqrt(max(0.,b*b-dot(o,o)+1.877)),.05,2.75);vec3 ab=vec3(0.),sc=vec3(0.);float tot=0.;for(int i=0;i<${NS};i++){vec3 p=o+rd*L*(float(i)+.5)/${NS}.;if(p.y>.62)continue;float X=clamp(mix(x,xw,plume(p)*smoothstep(0.,.25,pl)),0.,1.);float tone=.82+.36*n3(p*2.2+vec3(0.,-time*.18,0.));ab+=mix(vec3(.16,1.75,.80),vec3(2.3,1.35,.10),X)*tone;vec3 s=mix(vec3(1.,.16,.42),vec3(.05,.16,1.),X);float att=exp(-tot*.75);sc+=s*att*tone;tot+=L/${NS}.;}ab*=L/${NS}.;sc*=L/${NS}.;
      vec3 rr=refract(v,N,.75);vec3 back=roomAt(vec3(-rr.x,-rr.y*.6,-abs(rr.z)-.01),1.2)*.85+.10*lum;vec3 c=back*exp(-ab*.95)+sc*lum*(.34+.20*max(dot(N,${SUNV}),0.))+sc*(glow*.55)+sc*lampc*.05;float f=pow(1.-max(dot(-v,N),0.),3.);if(n.y>.99)c=mix(c,sc*lum*.9+roomAt(reflect(v,vec3(0.,1.,0.)),1.5)*.3,.55);c+=roomAt(reflect(v,N),2.)*f*.25;float fr=frost*smoothstep(.50,.72,n3(o*7.)*.5+n3(o*19.)*.5+.25*f-.35*smoothstep(-.2,.5,o.y));c=mix(c,vec3(.86,.95,1.)*lum,fr*.55);gl_FragColor=vec4(c,1.);${OUT}}` }));
  liq.position.y = CY;
  liq.renderOrder = 2;
  g.add(liq);
  const NI = 16, cube = new T.InstancedMesh(box(0.42, 0.38, 0.42, 0.08), new T.MeshPhysicalMaterial({ color: "#e6f6ff", roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.72, envMapIntensity: 1.6, emissive: "#bfe9ff", emissiveIntensity: 0.12 }), NI);
  cube.frustumCulled = false;
  cube.renderOrder = 19;
  cube.userData.fit = false;
  cube.castShadow = false;
  g.add(cube);
  const I = Array.from({ length: NI }, (_, i) => ({ s: 0, a: i * 2.4, r: 1.72 + i % 3 * 0.16, y: 5, vy: 0 }));
  let ni = 0;
  const NG = 60, grain = new T.InstancedMesh(new T.OctahedronGeometry(0.045, 0), new T.MeshStandardMaterial({ color: "#fff", roughness: 0.5, emissive: "#fff", emissiveIntensity: 0.3 }), NG);
  grain.frustumCulled = false;
  grain.userData.fit = false;
  g.add(grain);
  const G = Array.from({ length: NG }, () => ({ y: -9 }));
  let ng = 0;
  return {
    g,
    U,
    W,
    coil,
    cy: CY,
    ice(k = 1) {
      for (let i = 0; i < k; i++) {
        const q = I[ni++ % NI];
        Object.assign(q, { s: 1, y: 3 + i * 0.5, vy: 0, melt: 0, wet: false });
      }
    },
    melt() {
      for (const q of I) q.melt = 1;
    },
    grains(k) {
      for (let i = 0; i < k; i++) Object.assign(G[ng++ % NG], { y: NECK + 0.3 + Math.random() * 1.4, x: (Math.random() - 0.5) * 0.4, z: (Math.random() - 0.5) * 0.4, v: 0 });
    },
    clear() {
      for (const q of I) q.s = 0;
      for (const q of G) q.y = -9;
    },
    get cubes() {
      return I.filter((q) => q.s > 0.2).length;
    },
    tick(dt, splash) {
      const f = dt * (calm ? 0.35 : 1);
      U.time.value += f;
      W.time.value += f;
      g.updateMatrixWorld();
      U.eye.value.copy(stage.camera.position);
      liq.worldToLocal(U.eye.value);
      const t = W.time.value;
      I.forEach((q, i) => {
        if (q.s > 0) {
          if (!q.wet) {
            q.vy -= 14 * dt;
            q.y += q.vy * dt;
            if (q.y < BATH - 0.2) {
              q.wet = true;
              splash?.(Math.cos(q.a) * q.r, Math.sin(q.a) * q.r);
            }
          } else {
            q.y += (BATH - 0.24 + Math.sin(t * 1.7 + i) * 0.03 - q.y) * damp(6, dt);
            q.a += dt * 0.05;
          }
          if (q.melt) q.s = Math.max(0, q.s - dt * 0.8);
        }
        M4.compose(P.set(Math.cos(q.a) * q.r, q.y, Math.sin(q.a) * q.r), Q.setFromAxisAngle(S3.set(0.4, 1, 0.2).normalize(), i * 1.3 + t * 0.1), S3.setScalar(Math.max(1e-4, q.s)));
        cube.setMatrixAt(i, M4);
      });
      cube.visible = I.some((q) => q.s > 0);
      cube.instanceMatrix.needsUpdate = true;
      let any = false;
      G.forEach((q, i) => {
        if (q.y > -5) {
          any = true;
          q.v = q.y < CY + 0.62 ? Math.max(-1.1, q.v || 0) : (q.v || 0) - 9 * dt;
          q.y += q.v * dt;
          if (q.y < CY - 0.9) q.y = -9;
        }
        grain.setMatrixAt(i, M4.makeTranslation(q.x || 0, q.y, q.z || 0));
      });
      grain.visible = any;
      if (any) grain.instanceMatrix.needsUpdate = true;
    }
  };
}
var TAU = 6.28318;
var CA = new T.Color(PINK);
var CB = new T.Color(BLUE);
var CC = new T.Color();
var QA = new T.Quaternion();
var QB = new T.Quaternion();
var QC = new T.Quaternion();
var UPV = V(0, 1, 0);
var A3 = V();
var B3 = V();
var rnd = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
var WATER = "#4fbdf5";
var CHLO = "#2fc765";
var FOLK = 10;
var drop = () => lathe([[0, -0.5], [0.3, -0.44], [0.46, -0.22], [0.44, 0.04], [0.26, 0.36], [0.08, 0.66], [0, 0.78]], 18);
function makeFolk(parent, { n = FOLK } = {}) {
  const g = new T.Group();
  parent.add(g);
  const inst = (o) => flesh("#fff", { inst: true, ...o }), body = crowd(n, lump(1, 1, 1, (x, y, z) => [x * (1 - 0.16 * y), y, z * (1 - 0.1 * y)], 34), inst({ gloss: 1.4, sss: 1.3 }), g), limb = crowd(n * 2, new T.SphereGeometry(1, 16, 12), inst({ gloss: 1.2, sss: 1.1 }), g), hand = crowd(n * 2, new T.SphereGeometry(1, 16, 12), inst({ gloss: 1.2, sss: 1.1 }), g), arm = crowd(n * 2, new T.CylinderGeometry(1, 1, 1, 10), inst({ gloss: 1, sss: 1.1 }), g), eye = crowd(n * 2, new T.SphereGeometry(1, 20, 14), inst({ gloss: 1.2 }), g), pup = crowd(n * 2, new T.SphereGeometry(1, 14, 10), inst({ gloss: 1.8, sss: 0.1 }), g), shine = crowd(n * 2, new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ color: "#ffffff" }), g), mouth = crowd(n, new T.SphereGeometry(1, 16, 10), inst({ gloss: 0.6, sss: 0.3 }), g), cheek = crowd(n * 2, new T.SphereGeometry(1, 12, 8), inst({ gloss: 0.3 }), g), band = crowd(n, new T.TorusGeometry(1, 0.15, 10, 40).rotateX(1.571), inst({ gloss: 0.5 }), g), wat = crowd(n * 6, drop(), inst({ gloss: 1.6, sss: 1.5 }), g), chl = crowd(n * 4, new T.SphereGeometry(1, 18, 14), inst({ gloss: 1.6, sss: 1.1 }), g), sweat = crowd(n * 2, drop(), inst({ gloss: 1.5, sss: 1.5 }), g);
  for (const q of [body, limb, hand]) q.im.castShadow = true;
  const rope = new T.Group();
  g.add(rope);
  const rp = crowd(150, new T.CapsuleGeometry(0.5, 0.7, 5, 10).rotateZ(1), inst({ gloss: 0.3, sss: 0.7 }), rope);
  for (let i = 0; i < 150; i++) {
    const s = i % 2, x = -5 + Math.floor(i / 2) / 74 * 10;
    rp.set(i, x + (s ? 0.067 : 0), 0.018 * (s ? 1 : -1), s ? 0.02 : -0.02, 0.085, s ? "#e2bd84" : "#c89552");
  }
  rp.done();
  const knot = mesh(new T.SphereGeometry(0.13, 26, 20), metal("#ffcf3a", { rough: 0.25 }), 0, 0, 0, rope);
  void knot;
  const U = { t: { value: 0 } }, flag = mesh(new T.PlaneGeometry(0.56, 0.74, 14, 14).translate(0, -0.42, 0), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U, vertexShader: "varying vec2 u;varying float w;uniform float t;void main(){u=uv;vec3 p=position;w=sin(p.y*7.+t*5.)*.05*(1.-uv.y);p.z+=w+.02;p.x*=uv.y*.92+.08;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}", fragmentShader: "varying vec2 u;varying float w;void main(){vec3 c=mix(vec3(1.,.66,.06),vec3(1.,.86,.25),u.y)+w*3.;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}" }), 0, -0.08, 0.13, rope);
  const F = [...Array(n)].map((_, i) => ({ i, s: i < n / 2 ? -1 : 1, slot: i % (n / 2), mode: "pull", u: 0, k: i < n / 2 ? 0 : 1, x: 0, y: 0, z: 0, lean: 0, yaw: 0, ph: rnd(i) * 6, bl: rnd(i) * 4, caught: 0 })), HY = 0.8;
  let shift = 0, px = 0, v = 0, cheer = 0, who = 0, busy = 1, t = 0, spawn = [0, 0];
  const spot = (s, k) => [s * (1 + Math.floor(k / 2) * 0.82 + k % 2 * 0.41), k % 2 ? -0.4 : 0.22], team = (s) => F.filter((q) => q.s === s && q.mode === "pull"), close = (s) => {
    team(s).sort((a, b) => a.slot - b.slot).forEach((q, i) => {
      q.slot = i;
    });
  };
  const W = {
    g,
    F,
    rope,
    U,
    get blue() {
      return F.filter((q) => q.s > 0).length;
    },
    get running() {
      return F.filter((q) => q.mode === "run");
    },
    set(x) {
      const b = clamp(Math.round(x * n), 1, n - 1);
      F.forEach((q, i) => {
        q.s = i < n - b ? -1 : 1;
        q.k = q.s > 0 ? 1 : 0;
        q.mode = "pull";
        q.u = 0;
        q.caught = 0;
        q.slot = 0;
      });
      for (const s of [-1, 1]) F.filter((q) => q.s === s).forEach((q, i) => {
        q.slot = i;
        const [a, z] = spot(s, i);
        q.x = a;
        q.z = z;
      });
      cheer = 0;
    },
    cheer(w, d = 3) {
      who = w;
      cheer = d;
    },
    swap(s, slow = 1) {
      const T_ = team(s);
      if (T_.length < 2) return null;
      const q = T_[Math.floor(Math.random() * T_.length)];
      q.mode = "run";
      q.u = 0;
      q.from = q.x;
      q.fz = q.z;
      q.s = -s;
      q.dur = 1.35 * slow;
      q.caught = 0;
      q.slot = team(-s).length + F.filter((o) => o !== q && o.mode === "run" && o.s === -s).length;
      close(s);
      return q;
    },
    tick(f, now, { x = 0.5, sp = [0.5, 0.5], pull = 1, slow = 1, run = true, onSwap } = {}) {
      t += f * (calm ? 0.45 : 1);
      U.t.value = t;
      cheer = Math.max(0, cheer - f);
      const goal = clamp(x, 0.02, 0.98) * n, nb = W.blue, R_ = W.running.length;
      if (run) for (const [j, s] of [[0, -1], [1, 1]]) {
        const d = j ? nb - goal : goal - nb, want = sp[j] * 0.95 / slow + (d > 0.55 ? 1.7 : d > 0.2 ? 0.4 : 0);
        spawn[j] += f * (d < -1.2 ? want * 0.15 : want);
        if (spawn[j] > 1 && R_ < 4) {
          spawn[j] = 0;
          const q = W.swap(s, slow);
          q && onSwap?.(q);
        }
        spawn[j] = Math.min(spawn[j], 1.2);
      }
      const to = (x - 0.5) * 2 * 0.85;
      shift += (to - shift) * damp(2.6, f);
      v = (shift - px) / Math.max(f, 1e-3);
      px = shift;
      busy += (pull - busy) * damp(5, f);
      rope.position.set(shift, HY + Math.sin(t * 9) * 8e-3 * busy, 0);
      flag.rotation.z = clamp(-v * 0.5, -0.6, 0.6);
      let w6 = 0;
      F.forEach((q, i) => {
        const s = q.s, run_ = q.mode === "run", win = cheer > 0 && who === s && !run_, sad = cheer > 0 && who === -s && !run_, ph = t * (5.6 + q.ph * 0.1) + q.ph;
        const [sx, sz] = spot(s, q.slot);
        let lean, yaw = 0, y = 0, sq = 1, step = 0, up = 0, e = 0;
        if (run_) {
          q.u = Math.min(1, q.u + f / q.dur);
          const u = q.u, a = ease(u), tx = sx + shift;
          q.x = mix(q.from, tx, a);
          q.z = mix(q.fz, sz, a) + Math.sin(a * Math.PI) * 1.02;
          const st = t * 13;
          y = Math.abs(Math.sin(st)) * 0.13 + Math.sin(a * Math.PI) * 0.1 + (u > 0.36 && u < 0.64 ? Math.sin((u - 0.36) / 0.28 * Math.PI) * 0.62 : 0);
          step = st;
          yaw = s * 0.95 * Math.sin(Math.min(1, a * 1) * Math.PI) ** 0.4;
          lean = -s * 0.16;
          q.k += ((u > 0.5 ? s > 0 ? 1 : 0 : s > 0 ? 0 : 1) - q.k) * damp(16, f);
          sq = 1 + 0.1 * Math.sin(st * 2);
          if (u > 0.48 && !q.puf) {
            q.puf = 1;
            q.flash = 1;
            W.onFlip?.(q);
          }
          if (u >= 1) {
            q.mode = "pull";
            q.puf = 0;
            q.u = 0;
          }
        } else {
          q.x += (sx + shift - q.x) * damp(7, f);
          q.z += (sz - q.z) * damp(7, f);
          q.k += ((s > 0 ? 1 : 0) - q.k) * damp(9, f);
          const st = Math.sin(ph) * 0.5 + 0.5;
          e = win ? 0 : busy;
          const mv = clamp(Math.abs(v) * 2, 0, 1);
          lean = win ? Math.sin(t * 7 + i) * 0.14 : -s * (0.2 + 0.46 * e + st * 0.07 * e) * (sad ? 0.35 : 1);
          y = win ? Math.abs(Math.sin(t * 7 + i)) * 0.32 : 0;
          sq = 1 + (win ? 0.08 * Math.sin(t * 14 + i) : 0.055 * (st - 0.5) * e);
          step = shift * 16 + i * 2;
          up = mv;
        }
        q.flash = Math.max(0, (q.flash || 0) - f * 1.8);
        q.y = y;
        QA.setFromAxisAngle(FZ, lean);
        QB.setFromAxisAngle(UPV, yaw);
        QC.copy(QA).multiply(QB);
        const at_ = (x_, y_, z_) => A3.set(x_, y_, z_).applyQuaternion(QC).add(B3.set(q.x, y, q.z)), col = CC.copy(CA).lerp(CB, look(0.14 + 0.72 * q.k)).offsetHSL(0, 0, q.i % 5 * 0.012 - 0.02).lerp(C.set("#ffffff"), q.flash * 0.35), hex = "#" + col.getHexString(), dark = "#" + CC.offsetHSL(0, 0, -0.07).getHexString(), bx = 0.345 / Math.sqrt(sq), by = 0.44 * sq;
        let p = at_(0, 0.57, 0);
        body.set(i, p.x, p.y, p.z, S3.set(bx, by, 0.33), hex, QC);
        p = at_(0, 0.8, 0);
        band.set(i, p.x, p.y, p.z, S3.set(0.292, 0.3, 0.285), "#ffffff", QC);
        const bk = (t * 0.33 + q.bl) % 1 > 0.965 ? 0.12 : 1, lk = run_ ? 0 : -s * 0.09;
        for (const d of [-1, 1]) {
          const j = i * 2 + (d > 0 ? 1 : 0);
          p = at_(lk + d * 0.125, 0.7, 0.262);
          eye.set(j, p.x, p.y, p.z, S3.set(0.098, (win ? 0.108 : 0.096 * (1 - 0.25 * e * (Math.sin(ph) * 0.5 + 0.5))) * bk, 0.062), "#ffffff", QC);
          p = at_(lk + d * 0.125 - (run_ ? 0 : s * 0.026), 0.695 - (sad ? 0.025 : 0), 0.312);
          pup.set(j, p.x, p.y, p.z, S3.set(0.05, 0.058 * bk, 0.03), "#1a1d2c", QC);
          p = at_(lk + d * 0.125 - (run_ ? 0 : s * 0.026) + 0.018, 0.72, 0.34);
          shine.set(j, p.x, p.y, p.z, bk < 1 ? 0 : 0.015);
          p = at_(lk + d * 0.205, 0.575, 0.262);
          cheek.set(j, p.x, p.y, p.z, S3.set(0.052, 0.032, 0.02), q.k > 0.5 ? "#7f9dff" : "#ff9fbf", QC);
          const ft = run_ ? Math.sin(step + (d > 0 ? 0 : Math.PI)) : 0, fx = run_ ? s * ft * 0.2 : -s * 0.05 + d * 0.13, fy = 0.085 + (run_ ? Math.max(0, Math.cos(step + (d > 0 ? 0 : Math.PI))) * 0.16 : up * Math.max(0, Math.sin(step + d)) * 0.1);
          limb.set(j, q.x + fx, y * 0.92 + fy, q.z + (run_ ? d * 0.11 : d * 0.05 + 0.06), S3.set(0.155, 0.092, 0.125), dark);
          const hx = win ? q.x + d * 0.4 : run_ ? q.x + s * Math.sin(step + (d > 0 ? Math.PI : 0)) * 0.28 : q.x - s * (0.36 + (d > 0 ? 0.15 : -0.05)), hy = win ? y + 1.1 + 0.06 * Math.sin(t * 9 + d) : run_ ? y + 0.5 : HY + 0.01, hz = win ? q.z + 0.06 : run_ ? q.z + d * 0.3 : mix(q.z, 0, 0.92) + d * 0.04;
          hand.set(j, hx, hy, hz, 0.095, hex);
          p = at_(d * 0.26, 0.58, 0.06);
          const dx = hx - p.x, dy = hy - p.y, dz = hz - p.z, L = Math.max(0.02, Math.hypot(dx, dy, dz));
          QB.setFromUnitVectors(UPV, B3.set(dx / L, dy / L, dz / L));
          arm.set(j, p.x + dx / 2, p.y + dy / 2, p.z + dz / 2, S3.set(0.052, L, 0.052), dark, QB);
          if (!run_ && !win && e > 0.6 && !calm) {
            const u = (t * 0.9 + rnd(j)) % 1;
            p = at_(s * 0.16 + d * 0.05, 1.04 + u * 0.22, 0.02);
            sweat.set(j, p.x + s * u * 0.16, p.y - u * u * 0.22, p.z, 0.045 * Math.sin(u * 3.14), "#c9efff");
          } else sweat.off(j);
        }
        p = at_(lk, 0.535 + (win ? -0.02 : 0), 0.305);
        mouth.set(i, p.x, p.y, p.z, S3.set(win ? 0.1 : run_ ? 0.055 : 0.05 + 0.025 * e, win ? 0.072 : run_ ? 0.055 : sad ? 0.014 : 0.022 + 0.03 * e * (Math.sin(ph) * 0.5 + 0.5), 0.03), "#5a1430", QC);
        const spn = t * 0.7 + q.ph, kw = clamp(1 - q.k * 1.9, 0, 1), kc = clamp(q.k * 1.9 - 0.9, 0, 1);
        for (let j = 0; j < 6; j++, w6++) {
          const a = spn + j * TAU / 6, r = 0.29 + (1 - kw) * 0.75;
          p = at_(Math.cos(a) * r, 1.2 + (1 - kw) * 0.5, Math.sin(a) * r * 0.8);
          kw > 0.02 ? wat.set(w6, p.x, p.y, p.z, 0.118 * kw, WATER, QC) : wat.off(w6);
        }
        for (let j = 0; j < 4; j++) {
          const a = -spn + j * TAU / 4, r = 0.23 + (1 - kc) * 0.9;
          p = at_(Math.cos(a) * r, 1.19 + (1 - kc) * 0.8, Math.sin(a) * r * 0.8);
          kc > 0.02 ? chl.set(i * 4 + j, p.x, p.y, p.z, 0.098 * kc, CHLO) : chl.off(i * 4 + j);
        }
      });
      for (const q of [body, limb, hand, arm, eye, pup, shine, mouth, cheek, band, wat, chl, sweat]) q.done();
    },
    get shift() {
      return shift;
    }
  };
  W.set(0.5);
  return W;
}
function makeArena(parent) {
  const g = new T.Group(), U = { t: { value: 0 }, x: { value: 0.5 }, a: { value: 0.5 }, b: { value: 0.5 } };
  parent.add(g);
  mesh(box(10.6, 0.16, 2.35, 0.08), flesh("#fff7ea", { gloss: 0.4 }), 0, 0.02, 0, g);
  const top = mesh(new T.PlaneGeometry(10.3, 2.1).rotateX(-1.571), new T.ShaderMaterial({ uniforms: U, transparent: true, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;uniform float t,x,a,b;void main(){vec2 p=(u-.5)*vec2(10.3,2.1);vec2 q=abs(p)-vec2(4.85,.75);float d=length(max(q,0.))-.28;float m=mix(.5,x,.75);vec3 pk=vec3(1.,.20,.44),bl=vec3(.10,.28,1.);vec3 c=mix(pk,bl,smoothstep(m-.16,m+.16,1.-(1.-u.x)));c=mix(c,vec3(1.),.16);float ln=smoothstep(.05,.03,abs(p.x))*step(.5,fract(p.y*3.));c=mix(c,vec3(1.),ln);float r1=smoothstep(.10,.04,abs(p.y+.62-.0)),ar=fract(p.x*1.1-t*1.3*a-abs(p.y+.62)*3.5);c+=r1*smoothstep(.72,.98,ar)*a*.55;float r2=smoothstep(.10,.04,abs(p.y-.62)),br=fract(-p.x*1.1-t*1.3*b-abs(p.y-.62)*3.5);c+=r2*smoothstep(.72,.98,br)*b*.55;c=mix(c,vec3(1.),smoothstep(.05,.02,abs(d+.03)));gl_FragColor=vec4(c,smoothstep(.01,-.01,d));
#include <colorspace_fragment>
}` }), 0, 0.108, 0, g);
  top.castShadow = false;
  top.receiveShadow = false;
  const fl = [-1, 1].map((s) => {
    const p = new T.Group();
    p.position.set(s * 5, 0, -0.95);
    g.add(p);
    mesh(new T.CylinderGeometry(0.04, 0.05, 1.8, 16), metal("#e8bd5a", { rough: 0.25 }), 0, 0.9, 0, p);
    mesh(new T.SphereGeometry(0.09, 20, 14), metal("#e8bd5a", { rough: 0.25 }), 0, 1.84, 0, p);
    const m = mesh(new T.PlaneGeometry(0.92, 0.54, 24, 8).translate(s * -0.48, 0, 0), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { t: U.t, c: { value: new T.Color(s < 0 ? PINK : BLUE) }, n: { value: s < 0 ? 6 : 4 }, k: { value: new T.Color(s < 0 ? WATER : CHLO) } }, vertexShader: `varying vec2 u;varying float w;uniform float t;void main(){u=uv;vec3 p=position;float d=abs(p.x);w=sin(d*4.2-t*4.+p.y*1.5)*.11*d;p.z+=w;p.y+=w*.25;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec2 u;varying float w;uniform vec3 c,k;uniform float n;void main(){vec2 p=(u-.5)*vec2(1.7,1.);vec3 o=c*(1.+w*3.);o=mix(o,vec3(1.),smoothstep(.13,.11,length(p)));for(float i=0.;i<n;i++){float a=i*6.28318/n+.5;o=mix(o,mix(k,vec3(1.),.25),smoothstep(.10,.08,length(p-.27*vec2(cos(a),sin(a)))));}gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}` }), 0, 1.5, 0, p);
    m.castShadow = true;
    return m;
  });
  void fl;
  return { g, U };
}
function makeBoard(parent) {
  const g = new T.Group(), c = document.createElement("canvas");
  parent.add(g);
  c.width = 900;
  c.height = 560;
  const x = c.getContext("2d"), tx = new T.CanvasTexture(c);
  tx.colorSpace = T.SRGBColorSpace;
  tx.anisotropy = 8;
  mesh(box(3.5, 2.24, 0.2, 0.2), wood({ gloss: 0.7 }), 0, 0, -0.11, g);
  const m = mesh(new T.PlaneGeometry(3.24, 2.016), new T.MeshBasicMaterial({ map: tx, toneMapped: false }), 0, 0, 0, g);
  m.castShadow = false;
  for (const s of [-1, 1]) mesh(new T.CylinderGeometry(0.06, 0.07, 3.4, 16), wood(), s * 1.35, -2.6, -0.14, g);
  let sp = [0.5, 0.5], was = "", T0 = 0;
  const chev = (x0, y, w, k, d, col) => {
    x.save();
    x.beginPath();
    x.roundRect(x0, y - 34, w, 68, 34);
    x.clip();
    x.fillStyle = "rgba(255,255,255,.10)";
    x.fillRect(x0, y - 34, w, 68);
    const L = Math.max(44, w * k), a = d > 0 ? x0 : x0 + w - L;
    x.fillStyle = col;
    x.beginPath();
    x.roundRect(a, y - 34, L, 68, 34);
    x.fill();
    x.strokeStyle = "rgba(255,255,255,.9)";
    x.lineWidth = 11;
    x.lineCap = x.lineJoin = "round";
    const ph = T0 * 90 * (0.3 + k) % 62;
    x.beginPath();
    x.rect(a, y - 34, L, 68);
    x.clip();
    for (let i = -1; i < 16; i++) {
      const q = d > 0 ? a + i * 62 + ph : a + L - i * 62 - ph;
      x.beginPath();
      x.moveTo(q - d * 11, y - 17);
      x.lineTo(q + d * 7, y);
      x.lineTo(q - d * 11, y + 17);
      x.stroke();
    }
    x.restore();
  }, fit = (s, X, Y, z, w, al) => {
    x.font = `800 ${z}px ${FONT}`;
    while (x.measureText(s).width > w) x.font = `800 ${--z}px ${FONT}`;
    x.textAlign = al;
    x.fillText(s, X, Y);
  };
  const draw = (nb, n) => {
    x.fillStyle = "#14203a";
    x.fillRect(0, 0, 900, 560);
    x.textBaseline = "middle";
    const r = (n - nb) / n;
    x.fillStyle = PINK;
    x.beginPath();
    x.roundRect(30, 30, 840 * r - 6, 190, 34);
    x.fill();
    x.fillStyle = "#2f62ff";
    x.beginPath();
    x.roundRect(30 + 840 * r + 6, 30, 840 * (1 - r) - 6, 190, 34);
    x.fill();
    x.fillStyle = "#fff";
    fit(String(n - nb), 30 + 420 * r, 128, 130, 200, "center");
    fit(String(nb), 30 + 840 * r + 420 * (1 - r), 128, 130, 200, "center");
    fit(tr("To blue"), 40, 316, 54, 280, "left");
    fit(tr("To pink"), 40, 454, 54, 280, "left");
    chev(340, 314, 520, clamp(sp[0] / 1.4, 0.05, 1), 1, "#2f62ff");
    chev(340, 452, 520, clamp(sp[1] / 1.4, 0.05, 1), -1, "#ff4f8b");
    tx.needsUpdate = true;
  };
  let acc = 0;
  return { g, tick(f, v, nb, n) {
    sp[0] += (v[0] - sp[0]) * damp(5, f);
    sp[1] += (v[1] - sp[1]) * damp(5, f);
    T0 += f * (calm ? 0.3 : 1);
    acc += f;
    if (acc > 0.05) {
      acc = 0;
      draw(nb, n);
    }
    void was;
  } };
}
function makeCup() {
  const g = new T.Group(), b = new T.Group(), m = metal("#ffcf3a", { rough: 0.2 });
  g.add(b);
  mesh(lathe([[0, 0], [0.3, 0], [0.32, 0.05], [0.26, 0.14], [0.1, 0.2], [0.08, 0.38], [0.14, 0.44], [0.34, 0.6], [0.42, 0.88], [0.44, 1.02], [0.4, 1.02], [0.37, 0.88], [0.28, 0.64], [0, 0.54]], 56), m, 0, 0, 0, b);
  for (const s of [-1, 1]) mesh(sweep([[s * 0.4, 0.94, 0], [s * 0.64, 0.92, 0], [s * 0.62, 0.66, 0], [s * 0.32, 0.6, 0]], 0.042, { seg: 30, round: 12 }), m, 0, 0, 0, b);
  mesh(lathe([[0, 0], [0.36, 0], [0.36, 0.1], [0, 0.1]], 40), flesh("#5b3420", { gloss: 1 }), 0, -0.02, 0, b);
  const h = halo("#ffe08a", 1.8, 0.5, 3);
  h.position.y = 0.7;
  b.add(h);
  g.userData = { mouth: 1.05, hit: [0.62, 1.2] };
  return g;
}
function makeKettle(parent) {
  const g = new T.Group();
  parent?.add(g);
  const cu = metal("#e58a4c", { rough: 0.2 }), br = metal("#e8bd5a", { rough: 0.22 });
  mesh(lathe([[0, 0], [0.52, 0], [0.62, 0.06], [0.66, 0.3], [0.58, 0.62], [0.38, 0.82], [0.24, 0.86], [0, 0.86]], 72), cu, 0, 0, 0, g);
  mesh(lathe([[0, 0.86], [0.26, 0.86], [0.24, 0.92], [0.06, 0.97], [0.05, 1.02], [0, 1.02]], 40), br, 0, 0, 0, g);
  mesh(new T.SphereGeometry(0.075, 20, 14), br, 0, 1.07, 0, g);
  mesh(sweep([[-0.52, 0.3, 0], [-0.78, 0.46, 0], [-0.84, 0.74, 0], [-1, 0.98, 0]], 0.1, { seg: 40, round: 18 }), cu, 0, 0, 0, g);
  mesh(sweep([[0.34, 0.82, 0], [0.4, 1.22, 0], [0, 1.46, 0], [-0.4, 1.22, 0], [-0.34, 0.82, 0]], 0.05, { seg: 60, round: 14 }), flesh("#3a2a22", { gloss: 1 }), 0, 0, 0, g);
  return g;
}
function makeBucket(parent) {
  const g = new T.Group();
  parent?.add(g);
  mesh(lathe([[0, 0], [0.42, 0], [0.46, 0.04], [0.58, 0.92], [0.62, 0.98], [0.55, 0.98], [0.42, 0.1], [0, 0.08]], 64), metal("#9fb4c8", { rough: 0.2 }), 0, 0, 0, g);
  for (const y of [0.28, 0.7]) mesh(new T.TorusGeometry(0.42 + y * 0.165, 0.022, 10, 60).rotateX(1.571), metal("#dfe8f0", { rough: 0.2 }), 0, y, 0, g);
  const m = clear("#9fd8ff", { a: 0.55, edge: 1 }), L = [];
  for (let i = 0; i < 9; i++) {
    const q = mesh(box(0.3, 0.28, 0.3, 0.06), m, Math.cos(i * 2.4) * 0.28 * (i > 5 ? 0.4 : 1), 0.9 + (i > 5 ? 0.24 : 0), Math.sin(i * 2.4) * 0.26 * (i > 5 ? 0.4 : 1), g);
    q.rotation.set(i, i * 2, i * 3);
    q.renderOrder = 8;
    L.push(q);
  }
  return Object.assign(g, { fill(k) {
    L.forEach((q, i) => {
      q.visible = i < k * 9;
    });
  } });
}
function makePump(parent) {
  const g = new T.Group();
  parent.add(g);
  mesh(box(1.5, 0.16, 1.1, 0.07), wood({ gloss: 0.6 }), 0, 0.1, 0, g);
  const top = mesh(box(1.4, 0.14, 1, 0.07), wood({ gloss: 0.6 }), 0, 1.1, 0, g), R = [...Array(5)].map((_, i) => mesh(box(1.15 - i % 2 * 0.22, 0.2, 0.82 - i % 2 * 0.2, 0.08), flesh(i % 2 ? "#a3261c" : "#e5402f", { gloss: 0.6 }), 0, 0, 0, g)), h = new T.Group();
  g.add(h);
  mesh(new T.CylinderGeometry(0.05, 0.05, 0.55, 16), metal("#e8bd5a", { rough: 0.25 }), 0, 0.3, 0, h);
  mesh(new T.CapsuleGeometry(0.09, 0.55, 8, 18).rotateZ(1.571), flesh("#33404f", { gloss: 1 }), 0, 0.62, 0, h);
  mesh(sweep([[-0.7, 0.22, 0], [-1.05, 0.24, 0], [-1.35, 0.34, 0]], 0.09, { seg: 20, round: 14 }), metal("#e8bd5a", { rough: 0.25 }), 0, 0, 0, g);
  return { g, set(k) {
    const y = mix(1.12, 0.48, k);
    top.position.y = y;
    h.position.y = y;
    R.forEach((q, i) => {
      q.position.y = mix(0.22, y - 0.06, (i + 0.5) / 5);
      q.scale.y = (y - 0.2) / 0.92;
    });
  } };
}
var OCT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((p) => V(...p));
var TET = [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].map((p) => V(...p).normalize());
function makeH2O(parent, s = 1) {
  const g = new T.Group();
  parent?.add(g);
  mesh(new T.SphereGeometry(0.4, 36, 26), flesh("#e8392f", { gloss: 1.5 }), 0, 0, 0, g);
  for (const q of [-1, 1]) mesh(new T.SphereGeometry(0.25, 28, 20), flesh("#ffffff", { gloss: 1.4 }), q * 0.33, 0.28, 0, g);
  g.scale.setScalar(s);
  return g;
}
function makeCl(parent, s = 1) {
  const g = new T.Group();
  parent?.add(g);
  mesh(new T.SphereGeometry(0.52, 40, 30), flesh(CHLO, { gloss: 1.5, sss: 1.1 }), 0, 0, 0, g);
  g.scale.setScalar(s);
  return g;
}
function makeCobalt(parent) {
  const g = new T.Group(), rot = new T.Group();
  parent.add(g);
  g.add(rot);
  const cm = flesh(PINK, { gloss: 1, sss: 0.7 }), core = mesh(new T.SphereGeometry(0.78, 56, 42), cm, 0, 0, 0, rot), hl = halo("#ffffff", 5, 0.8, 3), w = OCT.map(() => makeH2O(rot)), c = TET.map(() => makeCl(rot)), S = { w: OCT.map(() => 1), c: TET.map(() => 0), blue: 0, flash: 0 };
  g.add(hl);
  hl.position.z = -1.6;
  hl.material.depthTest = true;
  hl.power(0);
  const u = cm.uniforms, hue = Object.keys(u).filter((k) => u[k].value?.isColor);
  void hue;
  return { g, rot, S, nw: 6, nc: 0, tick(f, t) {
    const all = this.nc / 4, tet = ease(clamp(all, 0, 1));
    w.forEach((q, i) => {
      const on = i < this.nw;
      S.w[i] += ((on ? 1 : 0) - S.w[i]) * damp(on ? 7 : 4, f);
      const k = S.w[i], d = mix(4.6, 1.42, ease(clamp(k, 0, 1)));
      q.position.copy(OCT[i]).multiplyScalar(d);
      q.quaternion.setFromUnitVectors(UPV, OCT[i]);
      q.scale.setScalar(Math.max(1e-3, clamp(k * 1.6, 0, 1)) * 0.92);
      q.visible = k > 0.02;
    });
    c.forEach((q, i) => {
      const on = i < this.nc;
      S.c[i] += ((on ? 1 : 0) - S.c[i]) * damp(on ? 7 : 4, f);
      const k = S.c[i], d = mix(4.4, 1.36, ease(clamp(k, 0, 1)));
      q.position.copy(OCT[[0, 2, 4, 1][i]]).lerp(TET[i], tet).normalize().multiplyScalar(d);
      q.scale.setScalar(Math.max(1e-3, clamp(k * 1.6, 0, 1)));
      q.visible = k > 0.02;
    });
    const to = this.nc >= 4 ? 1 : 0;
    if (Math.abs(to - S.blue) > 0.5 && !S.fl) {
      S.fl = 1;
      S.flash = 1;
    }
    if (Math.abs(to - S.blue) < 0.1) S.fl = 0;
    S.blue += (to - S.blue) * damp(3.5, f);
    S.flash = Math.max(0, S.flash - f * 0.9);
    CC.copy(CA).lerp(CB, S.blue);
    for (const k of ["c", "a_"]) u[k]?.value?.copy(CC);
    u.d?.value?.copy(CC).multiplyScalar(0.3);
    hl.material.color.copy(CC);
    hl.power(0.16 + S.flash * 0.8);
    rot.rotation.y += f * (calm ? 0.1 : 0.35);
    rot.rotation.x = 0.28 + 0.1 * Math.sin(t * 0.7);
    core.scale.setScalar(1 + 0.05 * Math.sin(t * 2) + 0.22 * Math.sin(S.flash * 3.14));
  } };
}
function makeCrowd(parent, w, h, n = 28) {
  const g = new T.Group();
  parent.add(g);
  const co = crowd(n, new T.SphereGeometry(1, 26, 20), flesh("#fff", { inst: true, gloss: 1.5, sss: 1.2 }), g), wa = crowd(n * 6, new T.SphereGeometry(1, 12, 9), flesh("#fff", { inst: true, gloss: 1.3 }), g), cl = crowd(n * 4, new T.SphereGeometry(1, 14, 10), flesh("#fff", { inst: true, gloss: 1.4 }), g), fr = crowd(70, new T.SphereGeometry(1, 12, 9), flesh("#fff", { inst: true, gloss: 1.3 }), g), nx = Math.ceil(Math.sqrt(n * w / h)), ny = Math.ceil(n / nx), L = [...Array(n)].map((_, i) => ({ hx: (i % nx + 0.5 + (Math.floor(i / nx) % 2 ? 0.22 : -0.22)) / nx * w - w / 2, hy: h / 2 - (Math.floor(i / nx) + 0.5) / ny * h, b: i % 2, k: i % 2, f: 0, a: rnd(i) * 6 }));
  return { g, get blue() {
    return L.filter((q) => q.b).length / n;
  }, tick(f, t, x, free = 0.5) {
    const nb = L.filter((q) => q.b).length, want = clamp(x, 0.03, 0.97) * n;
    L.forEach((q, i) => {
      const bias = q.b ? clamp(0.12 + (nb - want) * 0.55, 0.1, 3) : clamp(0.12 + (want - nb) * 0.55, 0.1, 3);
      if (q.f <= 0 && Math.random() < f * 0.75 * bias) {
        q.b = 1 - q.b;
        q.f = 1;
      }
      q.f = Math.max(0, q.f - f * 1.4);
      q.k += (q.b - q.k) * damp(5, f);
      const X = q.hx + 0.1 * Math.sin(t * 0.8 + q.a), Y = q.hy + 0.1 * Math.cos(t * 0.7 + q.a * 2);
      CC.copy(CA).lerp(CB, q.k).lerp(C.set("#ffffff"), q.f * 0.5);
      co.set(i, X, Y, 0, 0.155 + 0.05 * q.f, "#" + CC.getHexString());
      for (let j = 0; j < 6; j++) {
        const a = j * TAU / 6 + t * 0.4 + q.a, d = 0.235 + q.k * 0.6, s = clamp(1 - q.k * 1.5, 0, 1);
        s > 0.02 ? wa.set(i * 6 + j, X + Math.cos(a) * d, Y + Math.sin(a) * d, 0.04, 0.078 * s, WATER) : wa.off(i * 6 + j);
      }
      for (let j = 0; j < 4; j++) {
        const a = j * TAU / 4 - t * 0.4 + q.a, d = 0.235 + (1 - q.k) * 0.7, s = clamp(q.k * 1.5 - 0.5, 0, 1);
        s > 0.02 ? cl.set(i * 4 + j, X + Math.cos(a) * d, Y + Math.sin(a) * d, 0.04, 0.098 * s, CHLO) : cl.off(i * 4 + j);
      }
    });
    for (let i = 0; i < 70; i++) {
      const on = i < free * 70;
      on ? fr.set(i, (rnd(i + 5) - 0.5) * w * 1.02 + 0.3 * Math.sin(t * 0.6 + i), (rnd(i + 9) - 0.5) * h * 1.04 + 0.3 * Math.cos(t * 0.5 + i * 2), -0.18, 0.075, CHLO) : fr.off(i);
    }
    for (const q of [co, wa, cl, fr]) q.done();
  } };
}
function makeTank(parent, w, h) {
  const g = new T.Group(), U = { t: { value: 0 }, x: { value: 0.5 } };
  parent.add(g);
  mesh(box(w + 0.44, h + 0.44, 0.24, 0.26), flesh("#ffffff", { gloss: 0.9 }), 0, 0, -0.62, g);
  mesh(new T.PlaneGeometry(w + 0.06, h + 0.06), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;uniform float t,x;${N3}void main(){vec3 a=mix(mix(vec3(.42,.03,.18),vec3(.98,.42,.64),u.y),mix(vec3(.02,.06,.42),vec3(.22,.46,1.),u.y),x);float f=n3(vec3(u*vec2(5.,4.),t*.25))*.6+n3(vec3(u*vec2(11.,9.),t*.3+4.))*.4;float ca=pow(1.-abs(f-.5)*2.,7.);gl_FragColor=vec4(a*(.75+.4*f)+ca*.22,1.);
#include <colorspace_fragment>
}` }), 0, 0, -0.48, g).castShadow = false;
  return { g, U };
}
var pair = (g, x, y, s = 0.8) => {
  const c = makeCobalt(g);
  c.g.position.set(x, y, 0);
  c.g.scale.setScalar(s);
  return c;
};
var createTugFilm = makeStory([
  (k) => {
    k.title("Pink: cobalt with six waters");
    const g = k.add(new T.Group()), c = pair(g, 0, -0.3, 1.16);
    k.tag(g, "Cobalt", "in the middle", [0.3, 0.1], [4.5, 1.2], 0.5, PINK, { tallTo: [1.3, 3] });
    k.tag(g, "Water", "six of them hold on", [-1.4, -0.4], [-4.5, -0.4], 1.4, "#e8392f", { tallTo: [-1.3, -3.2] });
    return (u, t) => c.tick(0.016, t);
  },
  (k) => {
    k.title("Chloride pushes the water away");
    const g = k.add(new T.Group()), c = pair(g, 0, -0.3, 1.16);
    k.tag(g, "Chloride", "four take the place", [1.1, 0.9], [4.6, 1.2], 1.2, CHLO, { tallTo: [1.3, 3] });
    k.tag(g, "Blue!", "cobalt with four chlorides", [-0.4, -0.3], [-4.5, -0.6], 4.2, BLUE, { tallTo: [-1.3, -3.2] });
    return (u, t) => {
      c.nc = Math.floor(clamp((u - 0.8) / 0.75, 0, 4));
      c.nw = Math.max(0, 6 - Math.ceil(c.nc * 1.5));
      c.tick(0.016, t);
    };
  },
  (k) => {
    k.title("It goes both ways");
    const g = k.add(new T.Group()), f = makeFolk(g);
    f.set(0.5);
    g.scale.setScalar(k.tall ? 0.78 : 1.18);
    k.note(g, "Pink → blue", -2.4, 2.4, 0.8, 0.92, BLUE).tallTo = [0, 3.4];
    k.note(g, "Blue → pink", 2.4, 2.4, 1.6, 0.92, PINK).tallTo = [0, 2.3];
    return (u, t) => {
      g.scale.setScalar(k.tall ? 0.8 : 1.22);
      g.position.y = k.tall ? -0.9 : -1.55;
      f.tick(0.016, t, { x: 0.5, sp: [0.75, 0.75], pull: 0.7 });
    };
  },
  (k) => {
    k.title("A balance never stops");
    const g = k.add(new T.Group()), b = new T.Group(), tk = makeTank(g, 6.6, 3.7), c = makeCrowd(g, 6, 3.3, 24);
    void b;
    k.tag(g, "The colour", "stays the same", [-2.4, 0.9], [-5, 1.4], 0.6, "#a566d8", { tallTo: [-1.3, 2.75] });
    k.tag(g, "The particles", "change all the time", [1.6, -0.8], [5, -1], 2, BLUE, { tallTo: [1.2, -3.3] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 1 : 1.02);
      g.position.y = k.tall ? 0 : -0.4;
      tk.U.t.value = t;
      c.tick(0.016, t, 0.5, 0.35);
    };
  },
  (k) => {
    k.title("More chloride: more blue");
    const g = k.add(new T.Group()), tk = makeTank(g, 6.6, 3.7), c = makeCrowd(g, 6, 3.3, 24);
    k.tag(g, "Chloride", "more and more of it", [2.4, 1], [5, 1.4], 1, CHLO, { tallTo: [1.2, 2.75] });
    return (u, t) => {
      g.scale.setScalar(k.tall ? 1 : 1.02);
      g.position.y = k.tall ? 0 : -0.4;
      const e = ease(clamp((u - 0.8) / 3.5, 0, 1));
      tk.U.t.value = t;
      tk.U.x.value = mix(0.5, 0.85, e);
      c.tick(0.016, t, mix(0.5, 0.86, e), mix(0.35, 1, e));
    };
  },
  (k) => {
    k.title("Heat helps blue, cold helps pink");
    const a = new T.Group(), b = new T.Group(), ca = pair(a, 0, 0.15, 0.82), cb = pair(b, 0, 0.15, 0.82), ha = halo("#ff9a3a", 5.4, 0.9, 3), hb = new T.Group();
    cb.nc = 4;
    cb.nw = 0;
    ca.nc = 0;
    b.add(ha);
    a.add(hb);
    ha.position.set(0, -1.2, -1);
    ha.power(0.8);
    for (let i = 0; i < 5; i++) mesh(box(0.52, 0.48, 0.52, 0.09), clear("#5fb4f0", { a: 0.5, edge: 1 }), (i - 2) * 0.62, -1.62 + 0.1 * (i % 2), 0.2, hb).rotation.set(i, i * 2, i);
    k.two(a, b, { up: 1.75, tsc: 0.78 });
    k.note(a, "Cold: pink", 0, -2.15, 0.5, 1, PINK);
    k.note(b, "Hot: blue", 0, -2.15, 1.2, 1, BLUE);
    return (u, t) => {
      ca.tick(0.016, t);
      cb.tick(0.016, t);
      ha.power(0.65 + 0.2 * Math.sin(t * 7));
    };
  }
]);

// app/labs/tug-chem.js
var H = 5e4;
var RG = 8.314;
var K0 = 273.15;
var ratio = ({ T: T3, cl = 1, mid = 20 }) => Math.exp(-H / RG * (1 / (T3 + K0) - 1 / (mid + K0))) * cl ** 4;
var blue = (s) => {
  const R = ratio(s);
  return R / (1 + R);
};
var speeds = (x, s) => {
  const R = ratio(s), q = 0.55 + 1.1 * Math.min(1, Math.max(0, s.T / 90));
  return [2 * R / (1 + R) * (1 - x) * q, 2 / (1 + R) * x * q];
};
var tempFor = (u, mid) => 1 / (1 / (mid + K0) - u * RG / H) - K0;
var TOOLS = { hot: { name: "Hot water", T: 85, win: 1, why: "Making blue takes in heat. Hot water gives it." }, ice: { name: "Ice", T: 1, win: -1, why: "Making pink gives off heat. Ice takes it away." }, salt: { name: "Chloride salt", cl: 1.55, win: 1, why: "More chloride, more hands that can grab the cobalt." }, water: { name: "Water", cl: 0.62, win: -1, why: "More water pushes the chloride aside." }, rod: { name: "Stirring rod", win: 0, why: "Stirring helps both teams in the same way." } };

// app/labs/tug-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Some reactions run in both directions at once, and when both are equally fast the mixture seems to stand still, until heat or an added substance makes one direction stronger.</p></div>
<div><h3>Who are the little ones?</h3><p>Each one is a cobalt particle. The pink ones wear six water drops, the blue ones four chlorides. When one changes, it lets go of the rope, runs across, swaps its crown and pulls for the other team. That is the reaction, in both directions.</p></div>
<div><h3>How the rounds work</h3><p><b>Hot and cold:</b> pupils put the cup on the side of the team they believe in, pour hot water and tip in ice. At the end the rope stands still, and they catch everybody who still changes teams. The reaction never stops.</p><p><b>Five tools:</b> five fresh glasses, five tools, all worked by hand. Which team does each one help? One of them helps nobody.</p><p><b>The match:</b> 20 seconds. Pump the fire against the elephant, or play in two groups, ice against heat.</p><p><b>Change one by hand:</b> one single particle, very big. Pupils put on four chlorides, then water again, and at the end they set a whole crowd to half and half.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Watch the two arrows.</b> They show how fast each direction runs. When the rope stands still, they are equally long, but not zero.</li><li><b>Follow one of the little ones</b> with your finger. How often does it change teams?</li><li><b>Play it with cups.</b> Two pupils carry water between two buckets at the same time. When do the levels stop changing?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>The colour does not change any more. Has the reaction stopped?</li><li>Why does stirring not change the colour?</li><li>Which direction takes in heat? How do you know?</li><li>Where else do two directions balance? (Oxygen in the blood, fizzy drinks, making ammonia)</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>This is a demonstration for the teacher only. Cobalt chloride is toxic, can cause allergies and cancer, and harms water life. The real recipe also needs concentrated hydrochloric acid, which burns skin and lungs. Goggles, gloves, fume cupboard, and no contact. The Royal Society of Chemistry describes <a href="https://edu.rsc.org/experiments/the-equilibrium-between-two-coloured-cobalt-species/1.article">the demonstration</a> and <a href="https://edu.rsc.org/exhibition-chemistry/easier-equilibrium/3007629.article">the game with two buckets</a>.</p></div>
<div><h3>Where it fits</h3><p>High school: reversible reactions, equilibrium and the principle of Le Chatelier (NGSS HS-PS1-6, AP Chemistry 7.1 to 7.10). In Georgia: grade 10, chemical equilibrium.</p></div>
<div><h3>What is real and what is simplified</h3><p>The colours and directions are those of the real demonstration: violet at room temperature, blue in hot water, pink in ice. The share of blue is calculated from the law of mass action with a heat of reaction of about 50 kJ/mol, rounded to match the recipe. Real solutions this strong behave less simply. The ten little ones show the shares: 5 against 5 is half and half, and at least one always stays on each side. They change by chance, as often as the two speeds say, but millions of times more slowly than in reality. A real rope would move with the stronger pull. Here its place shows how much is pink and how much is blue. When you change one particle by hand, the steps are shortened: in reality the waters leave one after the other.</p></div>`;
var LEARNED = ["Some reactions run in both directions at the same time.", "In a balance both directions are equally fast. Nothing has stopped.", "Push the balance, and it moves the way that takes up your push."];
var ASK = [
  { q: "The colour stays the same. What are the molecules doing?", right: "They change in both directions, equally fast", wrong: ["They have stopped, because all are used up", "They only change from pink to blue"], why: "That is why it is called a dynamic equilibrium. Look at the two arrows: equally long, but not zero." },
  { q: "You add a lot of water to the blue glass. What happens?", right: "It turns pink", wrong: ["It turns even more blue", "It loses its colour at once"], why: "More water pushes the chloride off the cobalt. The pink direction becomes faster until both are equal again." },
  { q: "A fizzy drink goes flat after you open it. Why?", right: "The gas can leave, so the balance is broken", wrong: ["The gas turns into sugar", "The cold makes the gas disappear"], why: "In the closed bottle gas goes in and out equally fast. Open it, and the gas that leaves does not come back." }
];
var FS = 0.93;
var FZ2 = -1.35;
var AZ = 2.05;
var RS = { hot: [3.35, 0.35], ice: [-3.35, 0.35], salt: [3.2, 0.55], water: [3.25, 0.45], rod: [3.2, 0.55] };
var TS = { hot: 1, ice: 0.98, salt: 1.05, water: 1, rod: 1 };
var NK = NECK * FS;
var BT = BATH * FS;
var SIDE = { "-1": -3.3, 0: 0, 1: 3.3 };
var OX = -1.55;
var OY = 3.25;
var SLX = 2.2;
var WHO = { "-1": "Pink", 0: "Nobody", 1: "Blue" };
var ASKT = { hot: "hot water in the bath.", ice: "ice in the bath.", salt: "more chloride.", water: "more water.", rod: "stirring." };
var tug_lab_default = kitLab({
  id: "tug",
  sunny: true,
  title: "Colour tug-of-war",
  blurb: "Pink against blue, on one rope. Which team wins when you heat the glass?",
  topic: "Chemical equilibrium",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createTugFilm, at: [6, 13, 21, 29, 37], end: 46, captions: [[0, "In pink liquid, every cobalt holds six water molecules."], [6, "Chloride can push the water away. Four chlorides hold on instead, and the cobalt turns blue."], [13, "It also goes the other way: water pushes the chloride out again. Both happen at the same time."], [21, "When both directions are equally fast, the colour stays the same. But the molecules never stop changing. That is a chemical equilibrium."], [29, "Add more chloride, and it grabs more cobalt. The balance moves to blue until both speeds are equal again."], [37, "Making blue takes in heat, and making pink gives it off. So heating helps blue, and cooling helps pink."]] },
  build(c) {
    const { S, stage } = c, H2 = c.hands, K = makeSet(c, ["arena", "one"], { wide: 11.6, shift: -0.25, big: [0.6, 4.45, -2.2, -0.36], tall: 6.2, lift: 3, bounds: [10.6, 5.7, 2.95], ptall: 7, plift: 2.9, small: 0.64, phone: [0.25, 2.7, 7.9, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop } = X, A0 = V2(), A1 = V2();
    const flask = makeFlask(stage), arena = makeArena(G.arena), folk = makeFolk(G.arena), board = makeBoard(G.arena), pump = makePump(G.arena), jet = makeJet(G.arena), heat = halo2("#ff8a2a", 4.6, 0.8, 2), names = [-1, 1].map((s) => {
      const l = label(0.42, 520, 96);
      l.say(s < 0 ? "Pink" : "Blue");
      G.arena.add(l);
      return l;
    });
    G.arena.add(flask.g, heat);
    jet.m.renderOrder = 23;
    jet.m.material.uniforms.c.value.set("#3fa9f0");
    flask.g.position.set(0, 0, FZ2);
    flask.g.scale.setScalar(FS);
    arena.g.position.z = folk.g.position.z = AZ;
    folk.g.position.y = 0.1;
    board.g.position.set(-3.95, 4.05, -1.3);
    board.g.scale.setScalar(0.92);
    pump.g.position.set(3.45, 0, 0.15);
    heat.position.set(0, 0.55, FZ2 + 1.9);
    heat.power(0);
    const tool = { hot: makeKettle(G.arena), ice: makeBucket(G.arena), salt: makeShaker().g, water: makeJug().g, rod: makeRod() };
    G.arena.add(tool.salt, tool.water, tool.rod);
    tool.rod.scale.setScalar(1.45);
    const P_ = {};
    for (const k2 in TOOLS) {
      const m = new T2.Group();
      m.userData = { hot: { mouth: 1.4, hit: [0.85, 1.5] }, ice: { mouth: 1.2, hit: [0.7, 1.3] }, salt: { mouth: 1.1, hit: [0.55, 1.2] }, water: { mouth: 1.2, hit: [0.7, 1.25] }, rod: { mouth: 2.6, hit: [0.5, 3] } }[k2];
      H2.add(k2, m, { kind: "drop", name: TOOLS[k2].name });
      P_[k2] = { x: RS[k2][0], y: 0.02, z: RS[k2][1], r: 0, s: 0 };
    }
    const cup = makeCup(), cu = { x: 0, y: 0.02, z: 3.55, s: 1 };
    G.arena.add(cup);
    {
      const m = new T2.Group();
      m.userData = { mouth: 1.05, hit: [0.7, 1.25] };
      H2.add("cup", m, { kind: "drop", name: "Cup" });
    }
    for (let i = 0; i < 3; i++) {
      const m = new T2.Group();
      m.userData = { mouth: 1.3, hit: [0.62, 1.5] };
      H2.add("r" + i, m, { kind: "tap", name: "Changes teams!", contact: false, quiet: true });
    }
    const big = makeCobalt(G.one), tank = makeTank(G.one, 6.3, 4.5), crowd_ = makeCrowd(G.one, 5.7, 4, 30), slab = mesh2(box2(0.3, 4.4, 0.16, 0.1), wood2({ gloss: 0.7 }), SLX, OY, 0.9, G.one), cl_ = label(0.4, 620, 92), hot_ = halo2("#ff9a3a", 7, 0.8, 2);
    G.one.add(cl_, hot_);
    hot_.position.set(OX, OY - 1.6, -1);
    hot_.power(0);
    big.g.position.set(OX, OY, 0);
    big.g.scale.setScalar(1.08);
    tank.g.position.set(OX, OY, 0);
    crowd_.g.position.set(OX, OY, 0.1);
    for (const s of [-1, 1]) mesh2(box2(0.34, 0.84, 0.8, 0.08), wood2(), s * 2.6, -OY + 0.38, -0.5, tank.g);
    for (let i = 0; i < 4; i++) {
      const g = new T2.Group();
      makeCl(g, 0.92).position.y = 0.5;
      g.userData = { mouth: 1, hit: [0.55, 1.1] };
      H2.add("c" + i, g, { kind: "drop", name: "Chloride" });
    }
    for (let i = 0; i < 3; i++) {
      const g = new T2.Group();
      for (const s of [-1, 1]) makeH2O(g, 0.78).position.set(s * 0.36, 0.38 + (s > 0 ? 0.1 : 0), s * 0.1);
      g.userData = { mouth: 1, hit: [0.75, 1.1] };
      H2.add("w" + i, g, { kind: "drop", name: "Water" });
    }
    let k = "", done_ = 0, order = [], poured = 0, tilt = 0, mk = 0, sy = 0, sa = 0, beep = 0, ai = 0, stroke = 0, ly = null, pk = 0, kick = 0, n = 0, wn = 0, sl = 0, good = 0, asks = 0, falls = 0, right = 0;
    const ringed = /* @__PURE__ */ new Set();
    const st = () => ({ T: S.T, cl: S.cl, mid: S.mid }), fresh = (mid = 20, T0 = 20) => {
      Object.assign(S, { x: 0.5, T: T0, bt: T0, cl: 1, clw: 1, mid, stir: 0, dir: 1, guess: null, win: null });
      flask.clear();
      folk.set(0.5);
      k = "";
      poured = tilt = mk = 0;
      Object.assign(cu, { x: 0, z: 3.55 });
    }, neck = () => K.target(0, NK + 0.15, { r: 1.1, z: FZ2 + 0.6, label: "the flask" }), bath = () => K.target(k === "ice" ? -1.7 : 1.75, BT + 0.55, { r: 1.5, z: FZ2 + 1.4, label: "the bath" }), where = (q) => q === "hot" || q === "ice" ? bath() : neck(), pod = (s) => K.target(SIDE[s], 0.35, { r: 1.5, z: 3.1, near: true, label: WHO[s], s });
    const goal = () => blue({ T: S.bt, cl: S.clw, mid: S.mid }), chord = (w) => (w > 0 ? [0, 4, 7, 12] : [0, 3, 7, 10]).forEach((d, i) => setTimeout(() => c.sound.note((w > 0 ? 523 : 440) * 2 ** (d / 12), 0.09, 1.2), i * 110)), used = () => {
      tilt = 0;
      S.dir = { hot: 1, ice: 0, salt: -1, water: -1, rod: 0 }[k];
      c.go("see");
    };
    const push = (s) => {
      if (S.phase !== "match") return;
      S.hits[s < 0 ? 0 : 1]++;
      S.u = clamp2(S.u + s * 0.17, -2.6, 2.4);
      S.bt = tempFor(S.u, 40);
      if (s > 0) {
        kick = 1;
        pop(1.8, 0.8, FZ2 + 2, 8, ["#ff8a2a", "#ffd23f", "#ff4d1a"], 2.2, 0.13, 0.6, -3);
        c.sound.pop(420 + 30 * (S.hits[1] % 5), 0.06, 1.5);
      } else {
        flask.ice(1);
        c.sound.pop(900 - 40 * (S.hits[0] % 5), 0.06, 0.7);
      }
    }, start = (solo) => {
      S.solo = solo;
      fresh(40, 40);
      S.u = 0;
      S.hits = [0, 0];
      S.left = 20;
      beep = 0;
      ai = 0;
      c.go("count");
    };
    const lift = (a, b) => ({ name: { hot: "Tilt the kettle", ice: "Tip the bucket", water: "Tilt the jug" }[k], a, b, z: 2.2, stay: true, need: 9, move: (q) => {
      if (S.phase === "use" && ["hot", "ice", "water"].includes(k)) tilt = q;
    } }), is = (...L) => () => L.includes(k);
    folk.onFlip = (q) => {
      pop(q.x, 1, AZ + q.z + 0.3, 12, q.s > 0 ? [WATER, "#ffffff", BLUE] : [CHLO, "#ffffff", PINK], 2.4, 0.12, 0.7, 5);
      c.sound.pop(q.s > 0 ? 620 : 480, 0.045, 1.2);
    };
    return {
      first: "two",
      views: (m) => m === "one" ? "one" : "arena",
      modes: { two() {
        K.show("arena");
        fresh();
        right = 0;
        c.go("bet");
      }, five() {
        K.show("arena");
        order = Object.keys(TOOLS).sort(() => Math.random() - 0.5);
        S.q = 0;
        S.score = 0;
        fresh();
        c.go("ask");
      }, match() {
        K.show("arena");
        fresh(40, 40);
        S.left = 20;
        S.hits = [0, 0];
        S.solo = true;
        c.go("lobby");
      }, one() {
        K.show("one");
        n = wn = 0;
        big.nc = 0;
        big.nw = 6;
        sl = 0;
        good = 0;
        c.go("o1");
      } },
      phases: {
        bet: { step: 1, items: ["cup"], next: () => ({ key: "cup", to: pod(1) }), hint: "Two teams, equally strong, and the glass is violet. We will heat it. Which team will win? Put the cup on its side!", stuck: "Drag the cup to the pink side, to the blue side or to the middle." },
        ask: { items: ["cup"], next: () => ({ key: "cup", to: pod(0) }), hint: () => `Glass ${S.q + 1} of 5: ${ASKT[order[S.q]]} Which team does it help?`, stuck: "Drag the cup to the pink side, to the blue side or to the middle." },
        get: { step: () => S.mode === "two" ? k === "hot" ? 2 : 3 : 0, items: () => [k], next: () => ({ key: k, to: where(k) }), hint: () => ({ hot: "Take the kettle to the bath under the flask.", ice: "Blue is winning! Now the opposite: take the ice bucket to the bath.", salt: "Take the shaker with chloride salt to the neck of the flask.", water: "Take the water jug to the neck of the flask.", rod: "Put the glass rod into the flask." })[k] || "", buttons: [["Take it there", () => H2.auto(k, where(k)), "aid"]], stuck: "Drag it to the ring." },
        use: { step: () => S.mode === "two" ? k === "hot" ? 2 : 3 : 0, hint: () => poured > 0.04 && k !== "rod" ? { hot: "It gets warmer. Look who runs over to blue!", ice: "It gets colder. Look who runs back to pink!", salt: "More chloride! They grab the cobalt.", water: "More water! It pushes the chloride away." }[k] : { hot: "Pull the handle up and pour.", ice: "Pull the handle up and tip the ice in.", salt: "Shake! Up and down.", water: "Pull the handle up and pour.", rod: "Stir! Round and round." }[k] || "", hand: [{ ...lift([4.35, 3.35], [4.35, 4.6]), when: is("hot") }, { ...lift([-4.2, 3], [-4.2, 4.2]), when: is("ice") }, { ...lift([2.15, 4.55], [2.15, 5.7]), when: is("water") }, { kind: "rub", name: "Shake the salt", at: [0.95, NK + 0.75], z: 1.6, up: true, span: 0.5, len: 6, when: is("salt"), move: (q, sp, x, y) => {
          if (S.phase !== "use" || k !== "salt") return;
          sy = y;
          const d = Math.max(0, q - mk);
          mk = q;
          poured = q;
          S.clw = mix2(1, TOOLS.salt.cl, q);
          falls += d * 60;
          if (falls > 5) {
            flask.grains(5);
            falls = 0;
          }
        }, run() {
          S.clw = TOOLS.salt.cl;
          used();
        } }, { kind: "stir", name: "Stir", at: [0, NK + 0.55], z: 1.4, r: 0.75, flat: 0.5, turns: 3, hit: 1, when: is("rod"), move: (q, sp, a) => {
          if (S.phase === "use" && k === "rod") {
            sa = a;
            poured = q;
            S.stir = 0.5;
          }
        }, run() {
          S.stir = 1.6;
          used();
        } }], buttons: [["Do it", () => c.hand({ hot: 0, ice: 1, water: 2, salt: 3, rod: 4 }[k]).auto(), true]], stuck: "Use the round handle." },
        see: { step: () => S.mode === "two" ? k === "hot" ? 2 : 3 : 0, quiet: true, hint: () => {
          const w = TOOLS[k]?.win;
          return done_ ? w > 0 ? "Blue pulls the rope over!" : w < 0 ? S.mode === "two" ? "Pink again! It works both ways." : "Pink pulls the rope over!" : "The rope stays where it was." : "Watch the rope, and who changes teams.";
        } },
        told: { hint: () => (S.ok ? "Right! " : "Not this time. ") + TOOLS[order[S.q]].why, buttons: () => [[S.q < 4 ? "Next glass" : "Finish", () => {
          if (S.q < 4) {
            S.q++;
            const a = S.score;
            fresh();
            S.score = a;
            c.go("ask");
          } else {
            c.addRun({ k: "five", n: S.score });
            c.win({ five: 1, n: S.score }, [PINK, BLUE, "#ffd34d", "#ffffff"]);
          }
        }, true]] },
        still: { step: 4, items: () => ["r0", "r1", "r2"], next: () => {
          const q = folk.running.find((q2) => !ringed.has(q2));
          return q ? { key: "r" + folk.running.indexOf(q) % 3, to: pod(0), go: () => grab(folk.running.indexOf(q) % 3) } : null;
        }, hint: () => n ? `${n} of 5. The rope stands still, but they never stop changing!` : "Room temperature again. The rope stands still. Is it over? Press everybody who still changes teams!", stuck: "Press on somebody who is running to the other team." },
        lobby: { hint: "Ice against heat, 20 seconds. Who plays?", buttons: [["Against the elephant", () => start(true)], ["Two teams", () => start(false)]] },
        count: { quiet: true, hint: () => ["Ready…", "Steady…", "Go!"][Math.min(2, beep)] },
        match: { hint: () => S.solo ? "Pump! Up and down, faster than the elephant!" : "Pink team: press Ice. Blue team: press Heat.", hand: { kind: "rub", name: "Pump the fire", at: [3.45, 1.55], z: 1.6, up: true, span: 0.75, len: 1e6, again: true, when: () => S.solo, move: (q, sp, x, y) => {
          if (S.phase !== "match" || !c.hand()?.held) {
            ly = null;
            return;
          }
          pk = clamp2(0.5 - y / 1.5, 0, 1);
          if (ly !== null) {
            stroke += Math.abs(y - ly);
            while (stroke > 0.85) {
              stroke -= 0.85;
              push(1);
            }
          }
          ly = y;
        }, run() {
        } }, buttons: () => S.solo ? [["Heat!", () => push(1), true]] : [["Ice!", () => push(-1)], ["Heat!", () => push(1)]], stuck: "Hold the handle of the bellows and move it up and down." },
        over: { quiet: true, hint: "Time is up!" },
        o1: { items: () => [0, 1, 2, 3].filter((i) => i >= n).map((i) => "c" + i), next: () => ({ key: "c" + n, to: mid_() }), hint: () => n ? `${n} of 4. The water has to go. Another chloride!` : "This is one of the pink ones, very big. Six water molecules hold on to the cobalt. Drag a chloride to it!", buttons: [["Put it on", () => H2.auto("c" + n, mid_()), "aid"]], stuck: "Drag a green ball to the big pink one." },
        o2: { quiet: true, hint: "Four chlorides, no more water: it turns blue! And it takes in heat from around it. That is why heating helps blue." },
        o3: { items: () => [0, 1, 2].filter((i) => i >= wn).map((i) => "w" + i), next: () => ({ key: "w" + wn, to: mid_() }), hint: () => wn ? `${wn * 2} of 6 waters. More!` : "Now back again. Drag the water to it!", buttons: [["Put it on", () => H2.auto("w" + wn, mid_()), "aid"]], stuck: "Drag the water molecules to the big blue one." },
        o4: { quiet: true, hint: "Pink again! It works in both directions, again and again." },
        crowd: { hint: () => good > 0.2 ? "Half and half! Hold it there …" : S.cx > 0.6 ? "Now too many are blue. A little less chloride." : "Now a whole crowd. Pull the slider up for more chloride. Can you make it half pink and half blue?", hand: { name: "Chloride", a: [SLX, OY - 2], b: [SLX, OY + 2], z: 1.7, stay: true, drag: 2, need: 9, move: (q) => {
          if (S.phase === "crowd") sl = q;
        } }, buttons: [["More chloride", () => {
          S.auto = 0.417;
        }, true]], stuck: "Drag the round handle slowly up." },
        done: { items: [] }
      },
      targets: (i) => i.key === "cup" ? [-1, 0, 1].map(pod) : /^[cw]\d$/.test(i.key) ? [mid_()] : [where(i.key)],
      bestTarget: (i) => i.key === "cup" ? pod(1) : /^[cw]\d$/.test(i.key) ? mid_() : where(i.key),
      onTap: (i) => {
        if (/^r\d$/.test(i.key)) grab(+i.key[1]);
      },
      onDrop(i, t) {
        const q = i.key;
        if (q === "cup") {
          S.guess = t.s;
          c.sound.note(t.s > 0 ? 659 : t.s < 0 ? 523 : 587, 0.12, 1.4);
          rg.hit(SIDE[t.s], 0.6, 3.4, 1.3, "#ffe27a", 0.6);
          k = S.mode === "two" ? "hot" : order[S.q];
          poured = tilt = mk = 0;
          c.go("get");
          return;
        }
        if (q === "c" + n && S.phase === "o1") {
          n++;
          big.nc = n;
          big.nw = Math.max(0, 6 - Math.ceil(n * 1.5));
          c.sound.note(392 * 2 ** (n * 3 / 12), 0.13, 1.4);
          pop(OX, OY, 1.4, 16, [WATER, "#ffffff", "#e8392f"], 3, 0.13, 0.8, 3);
          if (n === 4) {
            chord(1);
            rg.hit(OX, OY, 1.4, 3, "#7f9dff", 0.9);
            pop(OX, OY, 1.6, 40, [BLUE, "#ffffff", CHLO], 4.5, 0.15, 1);
            c.go("o2");
          } else {
            c.relay();
            c.refresh();
          }
          return;
        }
        if (/^w\d$/.test(q)) {
          wn++;
          big.nw = wn * 2;
          big.nc = [4, 2, 1, 0][wn];
          c.sound.note(587 * 2 ** (-wn * 3 / 12), 0.13, 1.4);
          pop(OX, OY, 1.4, 16, [CHLO, "#ffffff"], 3, 0.13, 0.8, 3);
          if (wn === 1) {
            rg.hit(OX, OY, 1.4, 3, "#ff9fbf", 0.9);
          }
          if (wn === 3) {
            chord(-1);
            c.go("o4");
          } else {
            c.relay();
            c.refresh();
          }
          return;
        }
        poured = tilt = mk = 0;
        falls = 0;
        c.sound.pop(360, 0.1, 1);
        c.go("use");
      },
      layout: (q) => K.layout(q),
      tick(f, t, p) {
        X.tick(f, t);
        const z1 = c.narrow ? 1.5 : 1;
        if (S.zz !== z1) {
          S.zz = z1;
          for (const l of [...names, cl_]) {
            l.scale.multiplyScalar(z1 / (l.zz || 1));
            l.zz = z1;
          }
        }
        let lk, wow = 0;
        if (K.now === "arena") {
          const playing = p === "match", mt = S.mode === "match";
          kick = Math.max(0, kick - f * 3);
          S.stir = Math.max(0, (S.stir || 0) - f);
          for (const q in tool) {
            const o = P_[q], it = H2.items[q], held2 = H2.held === it || H2.busy === it, cur = q === k && S.mode !== "match", w = cur && p === "use";
            let x2 = RS[q][0], y2 = 0.02, z2 = RS[q][1], r = 0, s2 = cur && ["get", "use", "see"].includes(p) && !(p === "see" && S.t > 1.2) ? TS[q] : 0, v2 = 9;
            if (held2) {
              const [ux, uy] = K.un(it.pos);
              x2 = ux;
              y2 = uy;
              z2 = it.pos.z / K.sc;
              v2 = 30;
            } else if (w) {
              v2 = 11;
              const e = ease2(clamp2(tilt * 1.08, 0, 1));
              if (q === "hot") {
                x2 = mix2(3.1, 2.92, e);
                y2 = mix2(1.95, 3.1, e);
                z2 = 0.55;
                r = 0.78 * e;
              }
              if (q === "ice") {
                x2 = -2.72;
                y2 = mix2(1.8, 2.62, e);
                z2 = 0.55;
                r = -1.65 * e;
              }
              if (q === "water") {
                x2 = mix2(1.35, 1.2, e);
                y2 = mix2(NK - 0.1, NK + 0.42, e);
                z2 = FZ2 + 0.1;
                r = 1.22 * e;
              }
              if (q === "salt") {
                x2 = 0.8;
                y2 = NK + 0.88 + sy * 0.45;
                z2 = FZ2 + 0.1;
                r = 2.35;
              }
              if (q === "rod") {
                x2 = Math.cos(sa) * 0.13;
                y2 = 1.75;
                z2 = FZ2 + Math.sin(sa) * 0.13;
                r = -Math.cos(sa) * 0.11;
              }
            } else if (cur && p === "see") {
              y2 = 0.6;
            }
            o.x += (x2 - o.x) * damp2(v2, f);
            o.y += (y2 - o.y) * damp2(v2, f);
            o.z += (z2 - o.z) * damp2(v2, f);
            o.r += (r - o.r) * damp2(v2, f);
            o.s += (s2 - o.s) * damp2(s2 ? 9 : 7, f);
            const g = tool[q];
            g.visible = o.s > 0.03;
            g.position.set(o.x, o.y, o.z);
            g.rotation.z = o.r;
            g.scale.setScalar(o.s * (q === "rod" ? 1.45 : 1));
            K.at(it, RS[q][0], 0.02, RS[q][1], !held2);
          }
          let flowing = false;
          if (p === "use" && poured < 1) {
            const o = P_[k];
            if (k === "hot" && o.r > 0.3) {
              flowing = true;
              poured = Math.min(1, poured + f / 2.4);
              S.bt = mix2(20, 85, poured);
              flask.melt();
              const cs = Math.cos(o.r), sn = Math.sin(o.r);
              jet.show(A0.set(o.x - 0.98 * cs - 0.97 * sn, o.y - 0.98 * sn + 0.97 * cs, o.z), A1.set(1.45, BT - 0.75, FZ2 + 1.5), 0.13);
            }
            if (k === "water" && o.r > 0.5) {
              flowing = true;
              poured = Math.min(1, poured + f / 2.2);
              S.clw = mix2(1, TOOLS.water.cl, poured);
              const cs = Math.cos(o.r), sn = Math.sin(o.r);
              jet.show(A0.set(o.x - 0.46 * cs - 1.08 * sn, o.y - 0.46 * sn + 1.08 * cs, o.z), A1.set(0.02, 2.7, FZ2), 0.1);
            }
            if (k === "ice") {
              tool.ice.fill(1 - poured);
              if (o.r < -0.7) {
                poured = Math.min(1, poured + f / 1.9);
                S.bt = mix2(S.mode === "two" ? 85 : 20, 1, poured);
                falls += f * 7;
                if (falls > 1) {
                  falls = 0;
                  flask.ice(1);
                }
              }
            }
            if (poured >= 1 && ["hot", "ice", "water"].includes(k)) used();
          } else if (p === "get" && k === "ice") tool.ice.fill(1);
          if (!flowing) jet.hide();
          c.sound.hiss(flowing ? 0.05 : 0, 1e3);
          S.T += (S.bt - S.T) * damp2(mt ? 1.8 : 1, f);
          S.cl += (S.clw - S.cl) * damp2(1.1, f);
          const s = st(), v = speeds(S.x, s), net = v[0] - v[1];
          S.x = clamp2(S.x + net * f * (mt ? 1.6 : 0.95), 1e-3, 0.999);
          const gl = goal(), lively = clamp2(Math.abs(gl - S.x) * 3.2, 0, 1), U = flask.U;
          U.x.value = look(S.x);
          U.xw.value = look(clamp2(S.x + (gl - S.x) * 1.5, 0.02, 0.98));
          U.dir.value = S.dir;
          U.pl.value += (lively - U.pl.value) * damp2(4, f);
          U.spin.value += f * (S.stir > 0 ? 5 : 0);
          const cold = clamp2((14 - S.bt) / 12, 0, 1), hot = clamp2((S.bt - 45) / 35, 0, 1);
          U.frost.value += (cold * 0.9 - U.frost.value) * damp2(0.8, f);
          flask.W.hot.value += (hot - flask.W.hot.value) * damp2(2, f);
          flask.coil.material.emissiveIntensity = flask.W.hot.value * 2.2 + kick * 1.4;
          U.glow.value += ((playing ? 0.25 : lively * 0.5) - U.glow.value) * damp2(4, f);
          heat.power(flask.W.hot.value * 0.45 + kick * 0.35);
          if (mt && S.bt > 30 && flask.cubes && Math.random() < f * 0.8) flask.melt();
          if (hot > 0.25 && Math.random() < f * 8 * hot) {
            const a = Math.random() * 6.28;
            K.puff(Math.cos(a) * 1.7, BT, FZ2 + Math.sin(a) * 1.7, 1, 0.5, 0.8, "#ffffff", 0.2);
          }
          flask.tick(f, (x2, z2) => {
            pop(x2 * FS, BT, FZ2 + z2 * FS, 7, ["#dff4ff", "#a8dcff"], 1.8, 0.1, 0.5, 7);
            if (Math.random() < 0.5) c.sound.pop(1e3 + Math.random() * 500, 0.035, 0.6);
          });
          const calmP = p === "still", sp = calmP ? [0.62, 0.62] : v;
          folk.tick(f, t, { x: S.x, sp, slow: calmP ? 1.75 : 1, pull: ["lobby", "count"].includes(p) ? 0.35 : 1, run: !["bet", "ask", "told", "lobby", "count", "done", "get"].includes(p) || p === "get" && S.mode === "two" && k === "ice" });
          arena.U.t.value = t;
          arena.U.x.value += (0.5 + folk.shift * 0.1 - arena.U.x.value) * damp2(5, f);
          arena.U.a.value += (clamp2(v[1], 0, 1) - arena.U.a.value) * damp2(4, f);
          arena.U.b.value += (clamp2(v[0], 0, 1) - arena.U.b.value) * damp2(4, f);
          board.tick(f, v, folk.blue, FOLK);
          names.forEach((l, i) => {
            l.position.set((i ? 1 : -1) * 4.35, 0.34, AZ + 1.35);
          });
          const ci = H2.items.cup, held = H2.held === ci || H2.busy === ci;
          let x = 0, y = 0.02, z = 3.55, sc = 0.95, vv = 8;
          K.at(ci, 0, 0.02, 3.55, !held);
          if (held) {
            const [ux, uy] = K.un(ci.pos);
            x = ux;
            y = uy;
            z = ci.pos.z / K.sc;
            vv = 30;
          } else if (S.win !== null && S.win !== void 0 && S.win !== S.guess) {
            x = SIDE[S.win];
          } else if (S.guess !== null) {
            x = SIDE[S.guess];
          }
          if (mt) {
            sc = p === "done" ? 0.95 : 1e-3;
            x = SIDE[S.w || 0];
          }
          cu.x += (x - cu.x) * damp2(vv === 8 ? 3.2 : vv, f);
          cu.y += (y + (Math.abs(x - cu.x) > 0.3 && !held ? 0.5 : 0) - cu.y) * damp2(vv, f);
          cu.z += (z - cu.z) * damp2(vv, f);
          cu.s += (sc - cu.s) * damp2(6, f);
          cup.visible = cu.s > 0.03;
          cup.position.set(cu.x, cu.y, cu.z);
          cup.scale.setScalar(cu.s);
          cup.rotation.y = Math.sin(t * 0.9) * 0.35;
          pump.g.visible = mt && S.solo && p !== "lobby";
          if (!playing || !c.hand()?.held) pk += (0.12 - pk) * damp2(5, f);
          pump.set(pk);
          for (let i = 0; i < 3; i++) {
            const it = H2.items["r" + i], q = folk.running[i];
            it.g.visible = calmP && !!q && !ringed.has(q);
            if (q) {
              it.home.set(K.wx(q.x), (q.y + 0.15) * K.sc, (AZ + q.z) * K.sc);
            } else it.home.set(0, -9, 0);
            it.pos.copy(it.home);
          }
          if (calmP) {
            for (const q of [...ringed]) if (q.mode !== "run") ringed.delete(q);
          }
          if (p === "use" && poured > 0.04 !== !!S.po) {
            S.po = poured > 0.04;
            c.refresh();
          }
          if (p === "see" && TOOLS[k]) {
            const ok = Math.abs(gl - S.x) < 0.035 && S.t > 3 || S.t > 11;
            if (ok && !done_) {
              done_ = 1;
              S.wt = 0;
              const w = TOOLS[k].win;
              S.win = w;
              if (w) {
                folk.cheer(w, 2.6);
                chord(w);
                pop(SIDE[w] * 0.8, 1.6, 2.6, 26, [w > 0 ? BLUE : PINK, "#ffffff", "#ffd34d"], 3.4, 0.13, 1.1);
              } else c.sound.note(440, 0.1, 1);
              c.refresh();
            }
            if (done_) {
              S.wt += f;
              if (S.wt > 2.9) {
                const w = S.win;
                done_ = 0;
                if (S.mode === "five") {
                  S.ok = w === S.guess;
                  if (S.ok) S.score++;
                  S.ok ? c.chord(true, 523) : c.sound.pop(190, 0.1, 0.8);
                  c.go("told");
                } else if (k === "hot") {
                  right = S.guess === 1 ? 1 : 0;
                  k = "ice";
                  poured = tilt = 0;
                  falls = 0;
                  c.go("get");
                } else {
                  k = "";
                  S.bt = 20;
                  flask.melt();
                  n = 0;
                  ringed.clear();
                  S.guess = null;
                  S.win = null;
                  c.go("still");
                }
              }
            }
          } else done_ = 0;
          if (p === "count") {
            const q = Math.floor(S.t / 0.8);
            if (q > beep) {
              beep = q;
              c.sound.note(q === 3 ? 880 : 523, 0.12, 0.6);
              c.refresh();
            }
            if (S.t > 2.4) c.go("match");
          }
          if (playing) {
            const was = Math.ceil(S.left);
            S.left = Math.max(0, 20 - S.t);
            if (S.solo) {
              ai += f * (2.5 + 1.2 * clamp2(S.u, -0.5, 2));
              if (ai > 1) {
                ai--;
                push(-1);
              }
            }
            S.u *= 1 - f * 0.1;
            const q = Math.ceil(S.left);
            if (q !== was && q <= 5 && q > 0) c.sound.note(660, 0.07, 0.3);
            if (S.left <= 0) {
              S.w = Math.abs(S.x - 0.5) < 0.02 ? 0 : S.x > 0.5 ? 1 : -1;
              if (S.w) folk.cheer(S.w, 6);
              chord(1);
              c.go("over");
            }
          }
          if (p === "over" && S.t > 2.4) {
            c.addRun({ k: "match", n: S.w + 2, w: S.w });
            c.win({ match: 1, w: S.w, hits: [...S.hits], solo: S.solo }, S.w > 0 ? [BLUE, "#8fb0ff", "#ffffff"] : [PINK, "#ffb3cf", "#ffffff"]);
          }
          K.dim(f, playing ? 0.1 : 0.03 + lively * 0.06);
          lk = K.look(p === "use" || p === "get" ? 1.5 * Math.sign(P_[k]?.x || 1) : folk.shift * 2, p === "use" ? 2.4 : 1.2);
          wow = playing || p === "see" && done_ ? 0.5 : 0;
        } else {
          const many = p === "crowd" || p === "done";
          big.g.visible = !many;
          tank.g.visible = crowd_.g.visible = slab.visible = cl_.visible = many;
          if (S.auto) {
            sl += clamp2(S.auto - sl, -0.25 * f, 0.25 * f);
            c.hand()?.set(sl);
            if (Math.abs(S.auto - sl) < 4e-3) S.auto = 0;
          }
          if (!many) {
            big.tick(f, t);
            hot_.power(p === "o2" ? 0.8 * Math.sin(clamp2(S.t / 3.4, 0, 1) * 3.14) : 0);
            for (let i = 0; i < 4; i++) {
              const it = H2.items["c" + i];
              K.at(it, -4.1 + i * 1.7, 0.02, 2.15, H2.held !== it && H2.busy !== it);
            }
            for (let i = 0; i < 3; i++) {
              const it = H2.items["w" + i];
              K.at(it, -3.7 + i * 2.15, 0.02, 2.15, H2.held !== it && H2.busy !== it);
            }
          } else {
            hot_.power(0);
            const cl = mix2(0.45, 1.77, sl);
            S.cx = blue({ T: 20, cl });
            tank.U.t.value = t;
            tank.U.x.value += (look(S.cx) - tank.U.x.value) * damp2(3, f);
            crowd_.tick(f, t, S.cx, sl);
            cl_.position.set(SLX, OY + 2.62, 1.1);
            cl_.say("Chloride");
            if (p === "crowd") {
              const ok = S.cx > 0.4 && S.cx < 0.6;
              good = ok ? good + f : 0;
              const id = `${good > 0.2}${S.cx > 0.6}`;
              if (id !== S.gi) {
                S.gi = id;
                c.refresh();
              }
              if (good > 3.4) {
                c.addRun({ k: "one", n: 1 });
                c.win({ one: 1 }, [PINK, BLUE, "#ffffff", CHLO]);
              }
            }
          }
          if (p === "o2" && S.t > 5.4) c.go("o3");
          if (p === "o4" && S.t > 3.6) {
            sl = 0;
            good = 0;
            c.go("crowd");
          }
          K.dim(f, 0.05);
          lk = K.look(OX, OY);
          wow = p === "o2" ? 0.6 : 0;
        }
        return { look: p === "done" ? null : lk, wow };
      },
      over: (r) => r.one ? "Half and half, and they never stop." : r.match ? r.w ? r.w > 0 ? "The blue team wins!" : "The pink team wins!" : "A draw!" : r.five ? `${r.n} of 5 right.` : "It goes both ways, all the time.",
      after: (r) => r.one ? [["The match", "match"], ["Five tools", "five"]] : r.match ? [["Change one by hand", "one"], ["Again", "match"]] : r.five ? [["The match", "match"], ["Again", "five"]] : [["Change one by hand", "one"], ["Five tools", "five"]],
      next: [["Five tools", "Which team does each one help?", "tools", "five"], ["The match", "Ice against heat, 20 seconds", "match", "match"], ["Change one by hand", "One particle, very big: water off, chloride on", "one", "one"], ["Why does it stop?", "It does not! Look inside", "film"]],
      card: (r) => {
        const pc = (v) => Math.round(v * 100) + " %";
        return r.one ? { big: "50 %", n: 0, unit: "", label: "blue, and every single one still changes", say: "More chloride moves the balance to blue. It never stops the changing.", bars: [["Little chloride", 0.6], ["Your crowd", 1], ["Much chloride", 1.6]].map(([name, cl]) => ({ name, v: blue({ T: 20, cl }), text: pc(blue({ T: 20, cl })) + " blue", fill: blue({ T: 20, cl }) > 0.6 ? "#4a78ff" : blue({ T: 20, cl }) < 0.4 ? "#ff5f97" : "#a566d8", main: cl === 1 })), ask: ASK[1] } : r.match ? { n: 0, big: r.w > 0 ? "Blue wins!" : r.w ? "Pink wins!" : "A draw!", unit: "", label: "after 20 seconds of ice against heat", say: r.solo ? r.w > 0 ? "You beat the elephant!" : "The elephant was faster this time." : "Change sides and play again.", bars: [{ name: "Ice", v: r.hits[0], text: r.hits[0] + "", fill: "#ff5f97" }, { name: "Heat", v: r.hits[1], text: r.hits[1] + "", fill: "#4a78ff" }], ask: ASK[asks++ % 3] } : r.five ? { n: r.n, unit: "", label: "of 5 guesses were right", say: r.n === 5 ? "Perfect! You know how to push a balance." : "Every tool pushes the balance in its own way.", bars: [["Hot water", 85, 1], ["Chloride salt", 20, 1.55], ["Stirring rod", 20, 1], ["Ice", 1, 1], ["Water", 20, 0.62]].map(([name, T3, cl]) => ({ name, v: blue({ T: T3, cl }), text: pc(blue({ T: T3, cl })) + " blue", fill: blue({ T: T3, cl }) > 0.6 ? "#4a78ff" : blue({ T: T3, cl }) < 0.4 ? "#ff5f97" : "#a566d8" })), ask: ASK[1 + asks++ % 2] } : { n: 2, unit: "", label: "directions at the same time. The bars show how much is blue.", say: right ? "You guessed right: heat helps the blue team." : "Heat helps the blue team, cold helps the pink one.", bars: [["In ice", 1, "#ff5f97"], ["At room temperature", 20, "#a566d8"], ["In hot water", 85, "#4a78ff"]].map(([name, T3, fill]) => ({ name, v: blue({ T: T3 }), text: pc(blue({ T: T3 })), fill, main: T3 === 85 })), ask: ASK[0] };
      },
      stats: () => K.now === "one" ? S.phase === "crowd" || S.phase === "done" ? [[`${Math.round((S.cx ?? 0.1) * 100)} %`, "is blue"]] : [[`${big.nw} / 6`, "water"], [`${big.nc} / 4`, "chloride"]] : S.mode === "match" ? [[Math.ceil(S.left) + " s", "left"], [Math.round(S.x * 100) + " %", "is blue"], [S.hits.join(" : "), "ice : heat"]] : [[Math.round(S.T) + " °C", "in the glass"], [Math.round(S.x * 100) + " %", "is blue"], S.mode === "five" ? [`${S.score} / 5`, "best guesses"] : [`${S.phase === "still" || S.phase === "done" ? n : 0} / 5`, "caught"]],
      chartEmpty: "Every match and every round of five guesses lands here.",
      row: (r) => r.k === "five" ? ["Five tools", `${r.n} / 5`, r.n * 20, "#a566d8"] : r.k === "match" ? ["The match", r.w > 0 ? "Blue wins!" : r.w ? "Pink wins!" : "A draw!", 100, r.w > 0 ? "#4a78ff" : r.w ? "#ff5f97" : "#a566d8"] : [r.k === "one" ? "Change one by hand" : "Hot and cold", "✓", 100, "#5cc95a"],
      leave() {
        c.sound.hiss(0, 900);
        jet.hide();
        K.dim(1, 0);
      },
      debug: { cup: (s) => H2.auto("cup", pod(s)), take: () => H2.auto(k, where(k)), auto: () => c.hand({ hot: 0, ice: 1, water: 2, salt: 3, rod: 4 }[k] || 0).auto(), solo: (v) => start(v), push, grab: (i) => grab(i), folk, tool: (q) => {
        fresh();
        k = q;
        S.guess = 0;
        c.go("get");
      }, drop: (q) => H2.auto(q, mid_()), sl: (v) => {
        S.auto = v;
      }, info: () => ({ k, x: S.x, T: S.T, bt: S.bt, cl: S.cl, poured, tilt, n, blue: folk.blue, run: folk.running.length, cx: S.cx, good, hits: S.hits, score: S.score, order }) }
    };
    function mid_() {
      return K.target(OX, OY - 0.5, { r: 1.7, z: 0.8, label: "the cobalt" });
    }
    function grab(i) {
      const q = folk.running[i];
      if (!q || ringed.has(q) || S.phase !== "still") return;
      ringed.add(q);
      q.flash = 1;
      n++;
      c.sound.note(523 * 2 ** ([0, 2, 4, 7, 12][n - 1] / 12), 0.14, 1.4);
      pop(q.x, q.y + 1.1, AZ + q.z + 0.5, 20, ["#ffd34d", "#ffffff", q.s > 0 ? BLUE : PINK], 3, 0.12, 0.9);
      rg.hit(q.x, q.y + 0.7, AZ + q.z + 0.5, 1.2, "#ffe27a", 0.6);
      if (n >= 5) {
        c.addRun({ k: "two", n: 1 });
        c.win({ two: 1 }, [PINK, BLUE, "#ffd34d", "#ffffff"]);
      } else c.refresh();
    }
  }
});
export {
  tug_lab_default as default
};
