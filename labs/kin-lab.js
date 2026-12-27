// app/labs/kin-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { label } from "../core/rice.js";
import { heroRoom, heroTime, heroSize, bursts, rings, motes, flesh as flesh2, tray, halo as halo2 } from "../core/hero.js";

// app/core/kin.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, box } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { crowd } from "../core/jelly.js";
import { makeStory } from "../core/story.js";
import { flesh, metal, clear, coil, halo, NZ, heroU, heroEND, heroPRE } from "../core/hero.js";
var E = new T.Euler();
var Q = new T.Quaternion();
var S3 = V();
var C1 = new T.Color();
var C2 = new T.Color();
var LA = (p, n = 48) => new T.LatheGeometry(p.map((q) => new T.Vector2(...q)), n);
var W0 = new T.MeshBasicMaterial();
var rot = (x, y, z) => Q.setFromEuler(E.set(x, y, z));
var shape = (f, n = 8) => {
  const s = new T.Shape();
  f(s);
  return new T.ShapeGeometry(s, n);
};
var dish = (g, k) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, k(p.getX(i), p.getY(i)));
  g.computeVertexNormals();
  return g;
};
var PURPLE = "#8e3fc0";
var WHITE = "#f4f1e6";
var YEL = "#e8b41c";
var GRN = "#3f8a24";
function makePeas(N) {
  const g = new T.Group(), LF = 12, leaf = dish(shape((s) => {
    s.moveTo(0, 0);
    s.bezierCurveTo(0.15, 0.05, 0.16, 0.26, 0, 0.34);
    s.bezierCurveTo(-0.16, 0.26, -0.15, 0.05, 0, 0);
  }), (x, y) => -Math.abs(x) * 0.45 + y * y * 0.5), std = dish(shape((s) => {
    s.moveTo(0, 0);
    s.bezierCurveTo(0.12, -0.01, 0.27, 0.06, 0.235, 0.17);
    s.bezierCurveTo(0.2, 0.27, 0.06, 0.26, 0, 0.245);
    s.bezierCurveTo(-0.06, 0.26, -0.2, 0.27, -0.235, 0.17);
    s.bezierCurveTo(-0.27, 0.06, -0.12, -0.01, 0, 0);
  }, 10), (x, y) => -x * x * 2.2 + y * 0.1 + Math.sin(x * 26) * 6e-3), wing = dish(shape((s) => {
    s.moveTo(0, 0.05);
    s.bezierCurveTo(0.1, 0.06, 0.13, -0.05, 0.05, -0.1);
    s.quadraticCurveTo(0, -0.07, 0, -0.02);
    s.quadraticCurveTo(0, -0.07, -0.05, -0.1);
    s.bezierCurveTo(-0.13, -0.05, -0.1, 0.06, 0, 0.05);
  }, 8), (x, y) => 0.09 - x * x * 3), podG = dish(shape((s) => {
    s.moveTo(-0.3, 0);
    s.bezierCurveTo(-0.16, 0.11, 0.16, 0.11, 0.3, 0);
    s.bezierCurveTo(0.16, -0.11, -0.16, -0.11, -0.3, 0);
  }, 10), (x, y) => y * y * 6 - 0.05);
  const opt = { inst: true, side: T.DoubleSide, gloss: 0.4 }, lf = crowd(N * LF, leaf, flesh("#fff", { ...opt, gloss: 0.25, sss: 0.35, rim: "#b8d49a", bump: 0.25 }), g), td = crowd(N * 2, new T.TubeGeometry(new T.CatmullRomCurve3([...Array(16)].map((_, i) => {
    const u = i / 15, q = 0.1 * u * u * 1.6;
    return V(u * 0.2 + Math.sin(u * 13) * q * 0.5, u * 0.16 + (1 - Math.cos(u * 13)) * q * 0.4, u * 0.06);
  })), 40, 65e-4, 5), flesh("#fff", { inst: true, gloss: 0.2 }), g), st = crowd(N, new T.CylinderGeometry(0.7, 1, 1, 8).translate(0, 0.5, 0), flesh("#fff", { inst: true, gloss: 0.3 }), g), fs = crowd(N * 2, std, flesh("#fff", { ...opt, gloss: 0.2, sss: 0.45 }), g), fw = crowd(N * 2, wing, flesh("#fff", { ...opt, gloss: 0.2, sss: 0.45 }), g), pd = crowd(N, podG, flesh("#fff", { ...opt, sss: 0.5, rim: "#b8d49a" }), g), pe = crowd(N * 5, new T.SphereGeometry(1, 16, 12), flesh("#fff", { inst: true, gloss: 0.7, sss: 1 }), g);
  lf.im.castShadow = st.im.castShadow = fs.im.castShadow = true;
  const plants = [...Array(N)].map((_, i) => ({ on: false, grow: 0, col: 1, pod: 0, x: 0, y: 0, z: 0, s: 1, a: i * 1.9 }));
  return { g, plants, tick(t) {
    const k_ = calm ? 0.3 : 1;
    plants.forEach((p, i) => {
      const e = p.on ? ease(clamp(p.grow, 0, 1)) : 0, s = p.s, H = 1.05 * e * s, sw = Math.sin(t * 1.1 + p.a) * 0.035 * k_;
      if (e < 0.02) {
        st.off(i);
        pd.off(i);
        td.off(i * 2);
        td.off(i * 2 + 1);
        for (let j = 0; j < LF; j++) lf.off(i * LF + j);
        for (let j = 0; j < 2; j++) {
          fs.off(i * 2 + j);
          fw.off(i * 2 + j);
        }
        for (let j = 0; j < 5; j++) pe.off(i * 5 + j);
        return;
      }
      st.set(i, p.x, p.y, p.z, S3.set(0.024 * s, H, 0.024 * s), "#54803a", rot(0, 0, sw));
      const at = (u) => [p.x - Math.sin(sw) * u * H, p.y + Math.cos(sw) * u * H];
      for (let j = 0; j < LF; j++) {
        const u = 0.14 + Math.floor(j / 2) * 0.135, sd = j % 2 ? 1 : -1, [x, y] = at(u), v = (Math.sin(i * 7.3 + j * 3.1) + 1) / 2;
        lf.set(i * LF + j, x, y, p.z + 0.015, s * e * (0.98 - u * 0.32) * (0.88 + 0.2 * v), ["#35602c", "#416f34", "#4b7c3a", "#558744"][Math.floor(v * 3.99)], rot(-0.55 + v * 0.5, sd * (0.55 + v * 0.4), sd * (-1.35 + u * 0.55 + v * 0.25) + sw * 2));
      }
      for (let j = 0; j < 2; j++) {
        const [x, y] = at(0.62 + j * 0.24);
        td.set(i * 2 + j, x, y, p.z + 0.03, S3.set((j ? -1 : 1) * s * e * 1.1, s * e * 1.1, s * e), "#6a9a48", rot(0, 0, sw * 3));
      }
      const bl = clamp((p.grow - 0.7) * 3.4, 0, 1), c = p.col ? PURPLE : WHITE, c2 = p.col ? "#6a1a78" : "#efe6c6";
      for (let j = 0; j < 2; j++) {
        const [x, y] = at(j ? 0.74 : 1), dx = (j ? 0.17 : -0.02) * s;
        if (bl < 0.02) {
          fs.off(i * 2 + j);
          fw.off(i * 2 + j);
        } else {
          fs.set(i * 2 + j, x + dx, y - 0.02, p.z + 0.12 * s, bl * s * (j ? 0.82 : 1.05), c, rot(-0.15, j ? 0.4 : -0.12, sw * 3 + (j ? -0.25 : 0.06)));
          fw.set(i * 2 + j, x + dx, y + 0.1 * s, p.z + 0.17 * s, bl * s * (j ? 0.82 : 1.05), c2, rot(0, j ? 0.4 : -0.12, sw * 3));
        }
      }
      const po = p.pod ? clamp((p.grow - 0.85) * 7, 0, 1) : 0;
      if (po < 0.02) {
        pd.off(i);
        for (let j = 0; j < 5; j++) pe.off(i * 5 + j);
      } else {
        const [x, y] = at(0.44);
        pd.set(i, x + 0.05 * s, y, p.z + 0.2 * s, po * s * 1.15, "#5f9438", rot(0, 0, -0.12));
        for (let j = 0; j < 5; j++) pe.set(i * 5 + j, x + (0.05 + (j - 2) * 0.1) * s, y - (j - 2) * 0.012 * s, p.z + 0.235 * s, (0.056 - Math.abs(j - 2) * 5e-3) * s * po * 1.1, p.pod === 1 ? YEL : GRN);
      }
    });
    for (const c of [lf, st, fs, fw, pd, pe, td]) c.done();
  } };
}
var soilM = () => flesh("#6d4024", { grain: ["#3a2012", [1.7, 1.9, 1.1]], gloss: 0.08, sss: 0.3, bump: 0.5, rim: "#b88860" });
var woodM = () => flesh("#c99a62", { grain: ["#a8763e", [0.35, 5.5, 0.2]], gloss: 0.4, sss: 0.2, rim: "#f0dcb8" });
function makeBeds(W = 6.6, rows = [[0, 0.5], [1.75, -0.9]]) {
  const g = new T.Group(), w = new T.Group(), s = new T.Group();
  for (const [y, z] of rows) {
    mesh(box(W, 0.58, 0.92, 0.05), W0, 0, y + 0.36, z, s);
    mesh(box(W + 0.26, 0.46, 0.1, 0.04), W0, 0, y + 0.3, z + 0.5, w);
    mesh(box(W + 0.26, 0.12, 1.12, 0.04), W0, 0, y + 0.06, z, w);
    for (const k of [-1, 1]) mesh(box(0.12, 0.56, 1.12, 0.04), W0, k * (W / 2 + 0.07), y + 0.32, z, w);
    if (y > 0.3) for (const k of [-1, 1]) mesh(box(0.2, y, 0.4, 0.04), W0, k * (W / 2 - 0.4), y / 2, z - 0.1, w);
  }
  W0.color.set("#fff");
  for (const [q, m] of [[w, woodM()], [s, soilM()]]) {
    const f = fuse(q).children[0];
    f.material = m;
    g.add(f);
  }
  return g;
}
function makePot(hex = "#c4643a") {
  const g = new T.Group();
  mesh(LA([[0, 0], [0.4, 0], [0.42, 0.02], [0.54, 0.62], [0.6, 0.62], [0.6, 0.78], [0.52, 0.78], [0.5, 0.7]]), flesh(hex, { gloss: 0.25, sss: 0.4, bump: 0.15 }), 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.51, 0.51, 0.06, 36), soilM(), 0, 0.68, 0, g);
  return g;
}
function makeBrush() {
  const g = new T.Group();
  mesh(new T.CapsuleGeometry(0.045, 1, 6, 14), flesh("#b5713a", { grain: ["#8a4f22", [9, 1, 2]], gloss: 0.5 }), 0, 1, 0, g);
  mesh(new T.CylinderGeometry(0.075, 0.055, 0.2, 18), metal("#a4aeb9"), 0, 0.38, 0, g);
  mesh(LA([[0, 0], [0.05, 0.06], [0.085, 0.18], [0.07, 0.3]], 20), flesh("#5a3a22", { bump: 0.6, gloss: 0.1 }), 0, 0, 0, g);
  const p = mesh(new T.SphereGeometry(0.075, 16, 12).scale(1, 1.2, 1), flesh("#ffcf2e", { bump: 0.6, glow: 0.15 }), 0, 0.06, 0, g);
  g.userData = { mouth: 0.2, hit: [0.6, 1.8] };
  return { g, dust(k) {
    p.visible = k > 0.02;
    p.scale.setScalar(Math.max(1e-3, k));
  } };
}
var furM = () => new T.ShaderMaterial({ uniforms: { ...heroU(), k: { value: 0 }, seed: { value: 0 }, dim: { value: 0 } }, vertexShader: "varying vec3 n,wp,op;void main(){op=position;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `varying vec3 n,wp,op;uniform vec3 L,lum;uniform float k,seed,dim;${NZ}void main(){vec3 N=normalize(n),E=normalize(cameraPosition-wp);vec2 q=op.xy*1.6+op.z*vec2(.9,-.7);float fz=nz(op.xy*vec2(26.,11.)+op.z*9.).z;vec4 a=nz(q*1.15+seed*3.7);
float tb=smoothstep(.38,.62,.5+.5*sin(op.y*17.+sin(op.x*5.+op.z*4.)*1.3+a.y*3.));vec3 o_=mix(vec3(.92,.44,.10),vec3(.74,.27,.035),tb*.75),b_=vec3(.040,.036,.048);float m=k<.5?1.:k<1.5?0.:smoothstep(.485,.515,a.x+.18*(nz(q*3.1+seed).z-.5));vec3 c=mix(b_,o_,m);float be=smoothstep(.42,.60,op.z+.12*(a.y-.5))*smoothstep(1.02,.80,abs(op.y-.62)+abs(op.x)*1.6);c=mix(c,vec3(.95,.90,.82),be*(k<1.5&&k>.5?.0:.75));c*=.80+.40*fz;N=normalize(N+vec3(fz-.5,a.z-.5,0.)*.22);
float w=clamp((dot(N,L)+.5)/1.5,0.,1.),f=pow(1.-clamp(dot(N,E),0.,1.),2.5);vec3 o=c*mix(vec3(.24,.24,.32),vec3(1.05,.97,.86),w)*lum;o+=(c*.7+vec3(.10,.10,.13))*f*(.4+.8*smoothstep(-.2,.7,dot(N,normalize(vec3(.75,.35,-.55)))));o=mix(o,vec3(.30,.34,.42)*(.6+.5*w),dim);gl_FragColor=vec4(o,1.);${heroEND}}` });
var CATG = null;
var catGeo = () => CATG ||= fuse((() => {
  const s = new T.Group(), M = W0, ell = (x, y, z, a, b, c, r = 0) => {
    const o = mesh(new T.SphereGeometry(1, 34, 24), M, x, y, z, s);
    o.scale.set(a, b, c);
    o.rotation.z = r;
    return o;
  };
  ell(0, 0.62, -0.06, 0.5, 0.62, 0.48);
  ell(0, 0.92, 0.1, 0.36, 0.42, 0.34);
  ell(0, 1.46, 0.16, 0.47, 0.42, 0.42);
  for (const k of [-1, 1]) {
    ell(k * 0.34, 0.28, 0.12, 0.26, 0.3, 0.36);
    ell(k * 0.2, 0.1, 0.46, 0.13, 0.1, 0.19);
    ell(k * 0.17, 0.45, 0.36, 0.115, 0.42, 0.13);
    ell(k * 0.125, 1.35, 0.53, 0.135, 0.105, 0.1);
    const e = mesh(new T.ConeGeometry(0.19, 0.36, 20).scale(1, 1, 0.55), M, k * 0.3, 1.88, 0.1, s);
    e.rotation.z = -k * 0.26;
  }
  ell(0, 1.24, 0.5, 0.11, 0.08, 0.08);
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.3, 0.16, -0.34), V(0.62, 0.12, -0.18), V(0.78, 0.22, 0.12), V(0.7, 0.42, 0.3), V(0.62, 0.56, 0.28)]), 40, 0.095, 12), M, 0, 0, 0, s);
  mesh(new T.SphereGeometry(0.095, 14, 10), M, 0.62, 0.56, 0.28, s);
  return s;
})()).children[0].geometry;
function makeCat() {
  const g = new T.Group(), m = furM(), b = mesh(catGeo(), m, 0, 0, 0, g), pink = flesh("#e88a8a", { gloss: 0.4 }), lids = [];
  void b;
  for (const k of [-1, 1]) {
    const e = mesh(new T.SphereGeometry(0.095, 24, 18).scale(1, 1.12, 0.6), flesh("#9ccf3a", { gloss: 1, glow: 0.12 }), k * 0.185, 1.53, 0.505, g), p = mesh(new T.SphereGeometry(0.05, 16, 12).scale(0.62, 1.5, 0.5), flesh("#0c0a10", { gloss: 1 }), k * 0.185, 1.53, 0.555, g);
    lids.push(e, p);
    const i = mesh(new T.ConeGeometry(0.115, 0.24, 16).scale(1, 1, 0.3), pink, k * 0.295, 1.86, 0.185, g);
    i.rotation.z = -k * 0.26;
    for (let j = -1; j < 2; j++) {
      const w = mesh(new T.CylinderGeometry(4e-3, 6e-3, 0.46, 5), flesh("#f4f0ea"), k * 0.4, 1.36 + j * 0.035, 0.54, g);
      w.rotation.set(0, 0, k * (1.5 + j * 0.13));
      w.castShadow = false;
    }
  }
  mesh(new T.SphereGeometry(0.05, 16, 12).scale(1.15, 0.8, 0.8), pink, 0, 1.425, 0.615, g);
  g.userData = { mouth: 0.5, hit: [1.1, 2.1] };
  return { g, m, set(c, seed = 0) {
    m.uniforms.k.value = c === "o" ? 0 : c === "b" ? 1 : 2;
    m.uniforms.seed.value = seed;
  }, known(v) {
    m.uniforms.dim.value = v ? 0 : 1;
    for (const o of lids) o.visible = v;
  }, tick(t, a = 0) {
    const bl = Math.sin(t * 0.9 + a * 3) > 0.985 ? 0.1 : 1;
    lids.forEach((o) => {
      o.scale.y = bl;
    });
    g.rotation.z = Math.sin(t * 1.3 + a) * 0.015;
  } };
}
function makeBaby(hex) {
  const g = new T.Group(), skin = flesh("#f0b48e", { sss: 1.2, gloss: 0.3 }), cloth = flesh(hex, { gloss: 0.1, sss: 0.6, bump: 0.25 }), w = woodM(), cot = new T.Group();
  mesh(box(1.7, 0.14, 0.98, 0.06), W0, 0, 0.16, 0, cot);
  for (const k of [-1, 1]) {
    mesh(box(0.12, 0.86, 1, 0.05), W0, k * 0.84, 0.42, 0, cot);
    mesh(new T.TorusGeometry(0.62, 0.05, 10, 24, 1.3).rotateZ(-2.22), W0, k * 0.84, 0.62, 0, cot).rotation.y = Math.PI / 2;
  }
  mesh(box(1.6, 0.22, 0.08, 0.03), W0, 0, 0.34, 0.46, cot);
  const c = fuse(cot).children[0];
  c.material = w;
  g.add(c);
  mesh(box(1.52, 0.2, 0.84, 0.09), flesh("#f4f0ea", { gloss: 0.1 }), 0, 0.32, 0, g);
  const b = new T.Group();
  g.add(b);
  b.position.y = 0.06;
  mesh(new T.CapsuleGeometry(0.3, 0.62, 12, 28).rotateZ(Math.PI / 2).scale(1, 0.82, 1), cloth, 0.2, 0.58, 0.06, b);
  const h = new T.Group();
  h.position.set(-0.5, 0.7, 0.1);
  b.add(h);
  mesh(new T.SphereGeometry(0.31, 36, 26), skin, 0, 0, 0, h);
  mesh(new T.SphereGeometry(0.322, 36, 20, 0, 7, 0, 1.25), cloth, 0, 0.02, -0.03, h).rotation.x = -0.35;
  for (const k of [-1, 1]) {
    const e = mesh(new T.TorusGeometry(0.05, 0.012, 6, 14, 3.14), flesh("#5a3222"), k * 0.105, 0, 0.285, h);
    e.rotation.z = Math.PI;
    mesh(new T.SphereGeometry(0.05, 14, 10).scale(1, 0.7, 0.4), flesh("#ea8f86", { sss: 1 }), k * 0.17, -0.075, 0.25, h);
  }
  mesh(new T.SphereGeometry(0.035, 14, 10), skin, 0, -0.04, 0.31, h);
  mesh(new T.TorusGeometry(0.035, 0.011, 6, 12, 3.14), flesh("#b0524a"), 0, -0.1, 0.285, h).rotation.z = Math.PI;
  g.userData = { mouth: 0.5, hit: [1.7, 1.2] };
  return { g, tick(t, a) {
    h.rotation.z = Math.sin(t * 0.9 + a) * 0.06;
    b.scale.y = 1 + Math.sin(t * 1.8 + a) * 0.012;
  } };
}
function makeWell(r = 0.4) {
  const g = new T.Group(), U = { ...heroU(), k: { value: 0 }, w: { value: 0 }, seed: { value: Math.random() * 9 } };
  mesh(new T.CylinderGeometry(r * 1.25, r * 1.25, 0.07, 44).rotateX(Math.PI / 2), flesh("#cfcac0", { deep: "#9a938a", gloss: 0.5, sss: 0 }), 0, 0, -0.05, g);
  const m = mesh(new T.CircleGeometry(r, 56), new T.ShaderMaterial({ transparent: true, uniforms: U, vertexShader: "varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;uniform vec3 lum;uniform float k,w,seed,t;${NZ}void main(){float R=${r.toFixed(3)},d=length(u)/R;vec2 q=u*11.+seed*5.;float n=nz(q).z*.6+nz(q*2.1+3.).w*.4,ed=1.-.10*nz(u*4.+seed).x;float a=smoothstep(ed,ed-.05,d);vec3 sm=mix(vec3(.72,.03,.04),vec3(.55,.01,.02),d*d)+.05*(n-.5);float g=smoothstep(.50,.54,n+.10*(1.-d));vec3 cl=mix(vec3(.93,.72,.66),vec3(.45,.0,.015)*(.8+.6*nz(q*3.).x),g);vec3 c=mix(sm,cl,k);float s=smoothstep(.10,.0,length(u/R-vec2(-.42,.46)))*.5*(1.-k*.6);c+=s;gl_FragColor=vec4(c*lum,a);${heroEND}}` }), 0, 0, 0.01, g);
  m.castShadow = false;
  return { g, U, set(k) {
    U.k.value = k;
  } };
}
function makeSerum(letter, hex) {
  const g = new T.Group();
  mesh(LA([[0, 0], [0.34, 0], [0.36, 0.03], [0.36, 0.62], [0.3, 0.74], [0.13, 0.8], [0.13, 0.92], [0, 0.92]]), flesh(hex, { gloss: 0.8, sss: 0.9 }), 0, 0, 0, g);
  mesh(LA([[0.15, 0.9], [0.16, 1.02], [0.1, 1.06], [0.15, 1.2], [0.13, 1.38], [0, 1.42]]), flesh("#2c3640", { gloss: 0.5 }), 0, 0, 0, g);
  g.userData = { mouth: 1.4, hit: [0.8, 1.5] };
  g.userData.at = [0, 0.38, 0.37];
  void letter;
  return g;
}
var pea = (g, col, x, y, s) => {
  const p = makePeas(1);
  Object.assign(p.plants[0], { on: true, grow: 1, col, s });
  p.g.position.set(x, y, 0);
  g.add(p.g);
  return p;
};
var createKinFilm = makeStory([
  (k) => {
    k.title("Two copies of every gene");
    const g = k.add(new T.Group()), P = [[1, 0, -1], [0, 1, 1], [1, 2, 0]].map(([c, i]) => ({ i, p: pea(g, c, 0, 0, 1.55), a: new T.Mesh(coil(1, -1, i === 1 ? "#e9e4d4" : PURPLE, {}), flesh("#fff", { vc: true, fade: true })), b: new T.Mesh(coil(1, 1, i === 0 ? PURPLE : "#e9e4d4", {}), flesh("#fff", { vc: true, fade: true })) }));
    for (const q of P) {
      q.d = mesh(new T.CircleGeometry(1.3, 60), new T.MeshBasicMaterial({ color: "#8fae92", toneMapped: false }), 0, 0, -0.6, g);
      q.d.castShadow = false;
      g.add(q.a, q.b);
    }
    const n = [k.note(g, "purple and purple", 0, 0, 0.4, 0.92, PURPLE), k.note(g, "white and white", 0, 0, 1.2, 0.92, "#a89f88"), k.note(g, "purple hides white", 0, 0, 4.2, 0.92, PURPLE)];
    return (u, t) => {
      const w = k.tall, e = ease(clamp((u - 3.2) / 1.4, 0, 1));
      P.forEach((q, j) => {
        const x = w ? [-1.5, 1.7, 0.1][j] : [-4.7, -1.2, 3.6][j], y = w ? [0.75, 0.75, -3.25][j] : -1.45, s = j === 2 ? e : 1, sc = w ? 0.82 : 1;
        q.p.g.position.set(x - 0.55 * sc, y, 0);
        q.p.g.scale.setScalar(Math.max(1e-3, s * sc));
        q.p.tick(t);
        q.d.position.set(x - 0.5 * sc, y + 0.98 * sc, -0.6);
        q.d.scale.setScalar(Math.max(1e-3, s * sc));
        for (const [m, d] of [[q.a, 0.22], [q.b, 0.46]]) {
          m.position.set(x + (0.62 + d) * sc, y + 1 * sc, 0.1);
          m.scale.setScalar(Math.max(1e-3, s * 1.25 * sc));
          m.rotation.y = Math.sin(t + j) * 0.2;
        }
        n[j].to = [x, y - (w && j === 1 ? 1.05 : 0.55)];
      });
    };
  },
  (k) => {
    k.title("White comes back");
    const g = k.add(new T.Group()), cells = [...Array(4)].map((_, i) => {
      const m = mesh(box(1.95, 1.95, 0.12, 0.12), flesh(i === 3 ? "#7f9f84" : "#a9bfa6", { gloss: 0.15, sss: 0.2 }), 0, 0, -0.3, g);
      m.castShadow = false;
      return { m, p: pea(g, i === 3 ? 0 : 1, 0, 0, 1.15) };
    }), hd = [1, 0, 1, 0].map((c) => {
      const m = new T.Mesh(coil(0.8, 1, c ? PURPLE : "#d8d0ba", {}), flesh("#fff", { vc: true }));
      g.add(m);
      return m;
    }), n = k.note(g, "three purple, one white", 0, 0, 5.4, 1), a = k.note(g, "from the mother", 0, 0, 0.5), b = k.note(g, "from the father", 0, 0, 0.5);
    return (u, t) => {
      const w = k.tall, s = w ? 0.92 : 0.98, X = w ? 0.45 : 0.5, Y = w ? -0.1 : -0.55;
      cells.forEach((c, i) => {
        const x = X + (i % 2 ? 1.05 : -1.05) * s, y = Y + (i < 2 ? 1.05 : -1.05) * s, e = ease(clamp((u - 1.4 - i * 0.9) * 2, 0, 1));
        c.m.position.set(x, y, -0.3);
        c.m.scale.setScalar(s);
        c.p.g.position.set(x, y - 0.62 * s, 0);
        c.p.g.scale.setScalar(Math.max(1e-3, e * s));
        c.p.tick(t);
      });
      hd.forEach((m, i) => {
        const top = i < 2;
        m.position.set(top ? X + (i ? 1.05 : -1.05) * s : X - 2.6 * s, top ? Y + 2.62 * s : Y + (i === 2 ? 1.05 : -1.05) * s, 0.1);
        m.rotation.z = top ? 1.57 : 0;
        m.scale.setScalar(1.15 * s);
      });
      a.to = w ? [X, Y + 3.2] : [X + 4.1, Y + 2.5];
      b.to = w ? [-1.2, Y - 2.5] : [X - 4.6, Y];
      n.to = w ? [0.3, Y - 3.4] : [X + 4, Y - 0.2];
    };
  },
  (k) => {
    k.title("A colour gene on the X");
    const g = k.add(new T.Group()), D = [["t", [["#e07a1e"], ["#2a2630"]], "Girl", "two X: both colours"], ["o", [["#e07a1e"], null], "Boy", "one X: one colour"]].map(([c, L, nm, job], i) => {
      const q = makeCat(), G = new T.Group();
      q.set(c, 2.3);
      q.g.scale.setScalar(1.35);
      q.g.position.set(-0.9, -1.6, 0);
      G.add(q.g);
      const ch = L.map((l, j) => {
        const m = new T.Mesh(coil(l ? 1.35 : 0.62, j ? 1 : -1, l ? l[0] : "#8a94a2", {}), flesh("#fff", { vc: true }));
        m.position.set(1.15 + j * 0.55, 0.1, 0.1);
        m.scale.setScalar(1.45);
        G.add(m);
        return m;
      });
      g.add(G);
      return { q, G, ch, nm, job, i };
    });
    const T_ = D.map((d) => k.tag(d.G, d.nm, d.job, [1.45, -0.75], [0.9, -2.15], 0.6 + d.i * 2, d.i ? "#2f86de" : "#e0457c"));
    void T_;
    return (u, t) => D.forEach((d, i) => {
      d.G.position.set(k.tall ? 0 : i ? 3.4 : -3.6, k.tall ? i ? -2 : 1.75 : 0.1, 0);
      d.G.scale.setScalar(k.tall ? 0.8 : 1.08);
      d.q.tick(t, i);
      d.ch.forEach((m, j) => {
        m.rotation.y = Math.sin(t * 1.1 + j) * 0.25;
      });
    });
  },
  (k) => {
    k.title("A and B show, O hides");
    const g = k.add(new T.Group()), L = [["A", 1, 0], ["B", 0, 1], ["AB", 1, 1], ["O", 0, 0]].map(([nm, a, b], i) => {
      const q = new T.Group();
      mesh(new T.SphereGeometry(0.92, 48, 34).scale(1, 1, 0.55), flesh("#c81e24", { sss: 1.2, gloss: 0.6 }), 0, 0, 0, q);
      mesh(new T.SphereGeometry(0.5, 30, 20).scale(1, 1, 0.3), flesh("#a01218", { gloss: 0.3 }), 0, 0, 0.4, q);
      for (let j = 0; j < 12; j++) {
        const an = j / 12 * 6.283, isA = j % 2 === 0;
        if (isA ? !a : !b) continue;
        const m = mesh(isA ? new T.SphereGeometry(0.13, 18, 14) : box(0.21, 0.21, 0.21, 0.04), flesh(isA ? "#ffc21a" : "#2f7bf0", { gloss: 0.7 }), Math.cos(an) * 1.03, Math.sin(an) * 1.03, 0.1, q);
        m.rotation.z = an;
      }
      g.add(q);
      return { q, nm };
    }), n = L.map((l, i) => k.note(g, l.nm, 0, 0, 0.3 + i * 0.8, 1.05)), z = k.note(g, "AO looks like A, BO looks like B", 0, 0, 5, 1);
    return (u, t) => {
      L.forEach((l, i) => {
        const w = k.tall, x = w ? i % 2 ? 1.6 : -1.6 : (i - 1.5) * 3, y = w ? i < 2 ? 1.35 : -1.45 : 0.45, e = ease(clamp((u - 0.1 - i * 0.8) * 2, 0, 1));
        l.q.position.set(x, y + Math.sin(t + i) * 0.04, 0);
        l.q.rotation.z = t * 0.12 + i;
        l.q.scale.setScalar(Math.max(1e-3, e * (w ? 0.85 : 1)));
        n[i].to = [x, y - 1.42];
      });
      z.to = k.tall ? [0, -3.75] : [0, -2];
    };
  }
]);

// app/labs/kin-biology.js
var flip = (r) => r() < 0.5 ? 0 : 1;
var pick = (L, r = Math.random) => L[Math.floor(r() * L.length)];
var cross = (a, b, r = Math.random) => a.map((g, i) => [g[flip(r)], b[i][flip(r)]]);
var shows = (g) => g[0] || g[1] ? 1 : 0;
var kitten = (mum, dad, r = Math.random) => {
  const boy = r() < 0.5, m = mum[flip(r)];
  return { boy, coat: boy ? m : m === dad ? m : "t" };
};
var coatOf = (m) => m[0] === m[1] ? m[0] : "t";
function litter(mum, dad, want, r = Math.random) {
  for (let i = 0; i < 4e3; i++) {
    const L = [0, 1, 2, 3].map(() => kitten(mum, dad, r));
    if (!want || want(L)) return L;
  }
  return null;
}
function catCase(type, r = Math.random) {
  if (type === "girl") {
    const dad2 = pick(["o", "b"], r), L2 = litter(["o", "b"], dad2, (L3) => L3.filter((k) => k.coat === "t").length === 1 && L3.some((k) => k.coat === "o") && L3.some((k) => k.coat === "b"), r);
    return { type, mum: ["o", "b"], dad: dad2, L: L2, right: L2.findIndex((k) => k.coat === "t") };
  }
  if (type === "sons") {
    const c = pick(["o", "b"], r), dad2 = c === "o" ? "b" : "o", L2 = litter([c, c], dad2, (L3) => L3.filter((k) => k.boy).length === 2, r);
    return { type, mum: [c, c], dad: dad2, L: L2, right: c };
  }
  if (type === "dad") {
    const c = pick(["o", "b"], r), dad2 = pick(["o", "b"], r), L2 = litter([c, c], dad2, (L3) => L3.filter((k) => !k.boy).length >= 2, r);
    return { type, mum: [c, c], dad: dad2, L: L2, right: dad2 };
  }
  const dad = pick(["o", "b"], r), L = litter(["o", "b"], dad, (L2) => {
    const b = L2.filter((k) => k.boy).map((k) => k.coat);
    return b.includes("o") && b.includes("b");
  }, r);
  return { type: "mum", mum: ["o", "b"], dad, L, right: "t" };
}
var GROUPS = { A: ["AA", "AO"], B: ["BB", "BO"], AB: ["AB"], O: ["OO"] };
var group = (x, y) => {
  const s = x + y;
  return s.includes("A") ? s.includes("B") ? "AB" : "A" : s.includes("B") ? "B" : "O";
};
var can = (p, q) => {
  const S = /* @__PURE__ */ new Set();
  for (const a of GROUPS[p]) for (const b of GROUPS[q]) for (const x of a) for (const y of b) S.add(group(x, y));
  return S;
};
var PERM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
function babies(r = Math.random) {
  const K = Object.keys(GROUPS);
  for (let n = 0; n < 9e3; n++) {
    const C = [0, 1, 2].map(() => [pick(K, r), pick(K, r)]), B = C.map(([p, q]) => pick([...can(p, q)], r));
    if (new Set(B).size < 3 || new Set(C.map((c) => [...c].sort().join())).size < 3) continue;
    const o = pick(PERM, r), L = o.map((i) => B[i]), ok = PERM.filter((s) => s.every((f, i) => can(...C[f]).has(L[i])));
    if (ok.length === 1) return { couples: C, kids: L, home: ok[0] };
  }
}

// app/labs/kin-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>We have every gene twice, one from the mother and one from the father, and some genes hide behind others.</p></div>
<div><h3>How the rounds work</h3><p><b>Mendel’s garden:</b> carry pollen with the brush, sow 16 seeds and count. White disappears and comes back. Sow again: the more you sow, the closer you get to 3 to 1. Then find the plant that hides white, and look at two traits at once.</p><p><b>Cat detective:</b> four cases that can be solved from the colours alone.</p><p><b>Mixed-up babies:</b> test the blood of three babies and take each one home.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Add up all sowings of the class.</b> One sowing is luck, many together show the rule.</li><li><b>Guess the coats</b> before the kittens appear.</li><li><b>Say why a family is impossible,</b> not only which one fits.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>How can two purple plants have a white child?</li><li>Why is a tomcat with orange and black patches so rare?</li><li>Can two parents with group A have a child with group O?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Toss two coins for the two gene copies and count 40 tosses. Never test pupils' blood in class, and never use blood groups to talk about a pupil's own family.</p></div>
<div><h3>Where it fits</h3><p>Middle school: genes and heredity (NGSS MS-LS3-2). High school: traits and chance (HS-LS3-1, HS-LS3-3). Grade 3: children look like their parents (3-LS3-1). In Georgia: exam sections 4.1 to 4.3.</p></div>
<div><h3>What is real and what is simplified</h3><p>Every seed is drawn by chance, so your numbers will not be exactly 3 to 1. Mendel's own garden had the same. Flower colour and pea colour sit on different chromosomes and mix freely. In cats, the orange gene does sit on the X. A few tomcats with both colours exist: they have one X too many. In humans there are very rare exceptions to the blood group rules, so real family questions are settled with DNA. Real peas need about two months from seed to flower.</p></div>`;
var LEARNED = ["Every gene comes twice. A strong form can hide a weak one.", "Chance decides each child, but many children together show the rule: 3 to 1.", "Genes on the X behave differently in boys and girls."];
var ASK = [
  { q: "Two purple peas have a white child. What do you know about the parents?", right: "Both hide white", wrong: ["One of them is white", "The child is a mistake"], why: "A white plant needs the white form twice, one from each parent." },
  { q: "A black mother cat and an orange father have a son. What colour is he?", right: "Black", wrong: ["Orange", "Both colours"], why: "A boy gets his only X from the mother. The father gives him the Y." },
  { q: "Both parents have blood group O. Which groups can their children have?", right: "Only O", wrong: ["O or A", "Every group"], why: "Group O means two O genes. So there is nothing else to pass on." }
];
var PX = [-4.75, -3.35];
var GX = 0.72;
var SY = 0.82;
var BX = (i) => -3.7 + i * 2.95;
var HUE = ["#5fb7d8", "#f0b03a", "#8fbf5a"];
var f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
var kin_lab_default = kitLab({
  id: "kin",
  sunny: true,
  title: "Family mystery",
  blurb: "Peas, cats and three mixed-up babies.",
  topic: "Heredity, Mendel, X genes, blood groups",
  subject: "Biology",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createKinFilm, at: [9, 19, 29], end: 38, captions: [[0, "Every plant has two copies of the flower gene. One purple copy is enough to make the flower purple. The white one hides."], [9, "Each parent gives one of its two copies, by chance. If both hide white, one child in four gets white twice."], [19, "In cats, orange or black sits on the X. A girl has two X, so she can have both colours. A boy has only one X."], [29, "Blood cells carry A, B, both or none. A and B always show. O is the absence of both, so it can hide."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["peas", "cats", "kids"], { wide: 12.6, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.5, lift: 3, bounds: [11, 5.9, 3.05], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K;
    heroRoom(c.stage.room);
    const bu = bursts(380), rg = rings(6), air = motes(16, [14, 6, 4], "#fff0c8", [0.02, 0.05], 9, 0.3), rnd = () => Math.random() - 0.5, pop = (x, y, z, n, hex, v = 2, s = 0.06, l = 0.7, g = 2) => bu.fire(n, () => {
      const a = Math.random() * 6.283, q = 0.4 + Math.random() * 0.8;
      return { p: [x, y, z], v: [Math.cos(a) * v * q, Math.sin(a) * v * q, rnd()], s: s * (0.5 + Math.random()), l: l * (0.6 + Math.random() * 0.7), c: Array.isArray(hex) ? hex[Math.random() * hex.length | 0] : hex, g };
    });
    air.position.set(0, 3.4, 1);
    K.B.add(bu.m, rg.g, air);
    const beds = makeBeds(6.9), pots = PX.map((x) => {
      const p = makePot();
      p.position.set(x, 0, 0.7);
      G.peas.add(p);
      return p;
    }), peas = makePeas(18), P = peas.plants, cnt = label(0.62, 900, 92), nm = [label(0.44, 520, 84), label(0.44, 520, 84)], br = makeBrush(), bri = H.add("brush", br.g, { kind: "drop", name: "Carry the pollen", contact: false, quiet: true, mouth: 0.2 });
    void bri;
    beds.position.set(GX + 1, 0, 0);
    G.peas.add(beds, peas.g, cnt, ...nm);
    cnt.position.set(GX + 1, 5.35, 0.4);
    for (let i = 0; i < 16; i++) Object.assign(P[i], { x: GX + 1 + (i % 8 - 3.5) * SY, y: i < 8 ? 0.62 : 2.37, z: i < 8 ? 0.5 : -0.9, s: 1 });
    for (const i of [0, 1]) Object.assign(P[16 + i], { x: PX[i], y: 0.7, z: 0.7, s: 2.05 });
    const cats = [...Array(6)].map((_, i) => {
      const q = makeCat();
      G.cats.add(q.g);
      q.l = label(i < 2 ? 0.5 : 0.44, 620, 84);
      G.cats.add(q.l);
      return q;
    }), hits = [0, 1, 2, 3].map((i) => {
      const g = new T2.Group();
      g.userData = { mouth: 0.5, hit: [0.85, 1.9] };
      return H.add("n" + i, g, { kind: "tap", name: "This one", contact: false, quiet: true });
    }), rug = mesh2(new T2.CylinderGeometry(1, 1, 0.06, 64), flesh2("#3d6f8c", { bump: 0.5, gloss: 0.05, sss: 0.2 }), 1.35, 0.03, 0.2, G.cats);
    rug.scale.set(3.4, 1, 1.35);
    const rug2 = mesh2(new T2.CylinderGeometry(1, 1, 0.06, 64), flesh2("#a8573a", { bump: 0.5, gloss: 0.05, sss: 0.2 }), -3.7, 0.03, 0.2, G.cats);
    rug2.scale.set(2, 1, 1.35);
    const BB = [0, 1, 2].map((i) => {
      const b = makeBaby(HUE[i]), it = H.add("y" + i, b.g, { kind: "drop", name: "Take me home", contact: false, quiet: true, mouth: 0.3 });
      b.it = it;
      b.w = [makeWell(0.36), makeWell(0.36)];
      b.wl = ["A", "B"].map((x) => {
        const l = label(0.32, 160, 88);
        l.say(x);
        G.kids.add(l);
        return l;
      });
      G.kids.add(...b.w.map((w) => w.g));
      return b;
    }), FM = [0, 1, 2].map((i) => {
      const pan = mesh2(box2(2.72, 1.78, 0.12, 0.12), flesh2("#cbc2b0", { deep: "#8f8674", gloss: 0.15, sss: 0 })), t_ = label(0.4, 520, 84), pp = [0, 1].map(() => {
        const w = mesh2(new T2.SphereGeometry(0.42, 36, 24).scale(1, 1, 0.4), flesh2("#c81e24", { gloss: 0.5, sss: 1 }), 0, 0, 0), l = label(0.62, 240, 92);
        w.castShadow = false;
        G.kids.add(w, l);
        return { w, l };
      });
      G.kids.add(pan, t_);
      return { pan, t: t_, pp };
    }), furn = (() => {
      const w = flesh2("#c99a62", { grain: ["#a8763e", [0.35, 5.5, 0.2]], gloss: 0.3, sss: 0.2, rim: "#f0dcb8" }), put = (a, b, d, x, y, z) => mesh2(box2(a, b, d, 0.05), w, x, y, z, G.kids);
      put(9.3, 0.14, 1.3, BX(1), 1.62, -0.5);
      for (const k of [-1, 1]) {
        put(0.16, 5.4, 0.16, BX(1) + k * 4.55, 2.7, -0.55);
        put(0.14, 1.55, 0.14, BX(1) + k * 4.4, 0.78, 0);
      }
      put(9.3, 0.14, 0.14, BX(1), 5.32, -0.55);
      put(9.3, 0.14, 0.14, BX(1), 3.34, -0.55);
      const tile = flesh2("#d4cec2", { deep: "#9a9286", gloss: 0.4, sss: 0 });
      for (let i = 0; i < 3; i++) {
        const q = mesh2(box2(2, 1.02, 0.09, 0.05), tile, BX(i), 0.54, 0.92, G.kids);
        q.rotation.x = -0.12;
      }
      return w;
    })(), ser = ["A", "B"].map((x, i) => {
      const it = H.add("s" + x, makeSerum(x, i ? "#f0b41e" : "#3a7be0"), { kind: "drop", name: "Drip on the blood", contact: false, quiet: true, mouth: 0.3 });
      it.lb = label(0.42, 460, 84);
      it.lb.say(`Test ${x}`);
      G.kids.add(it.lb);
      return it;
    });
    let par = [], kids = [], two = false, tot = [0, 0], four = [0, 0, 0, 0], sow = 0, poll = null, spy = 0, tested = [null, null], tries = 0, cs = null, order = [], ci = 0, ok = 0, ansT = 0, said = "", fam = null, test = [0, 0], tk = [0, 0], home = [null, null, null], time = 0, wrong = 0, lay_ = false, seeds = 0;
    const setPar = (a, b) => {
      par = [a, b];
      par.forEach((g, i) => Object.assign(P[16 + i], { on: true, grow: Math.max(P[16 + i].grow, 0.02), col: shows(g[0]), pod: 0 }));
    }, clearBed = () => {
      for (let i = 0; i < 16; i++) {
        P[i].on = false;
        P[i].grow = 0;
      }
    }, plant = () => {
      kids = [...Array(16)].map(() => cross(par[0], par[1]));
      kids.forEach((g, i) => Object.assign(P[i], { on: true, grow: -(i % 8) * 0.06 - (i > 7 ? 0.1 : 0), col: shows(g[0]), pod: two ? shows(g[1]) ? 1 : 2 : 0, rang: false }));
      sow++;
      seeds += 16;
      c.sound.pop(420, 0.12, 1.1);
    }, dab = () => {
      if (!["m1", "m2", "m4"].includes(S.phase) || poll) return;
      poll = { t: 0 };
      c.sound.pop(560, 0.1, 1.2);
    }, probe = (i) => {
      if (S.phase !== "spy" || poll || tested[i]) return;
      tries++;
      poll = { t: 0, i };
      c.sound.pop(560, 0.1, 1.2);
    }, name = (i) => {
      if (S.phase !== "who") return;
      S.spyOk = i === spy ? 1 : 0;
      c.chord(!!S.spyOk, 523);
      c.go("told");
    };
    const say4 = () => {
      const n = kids.reduce((a, g) => {
        a[(shows(g[0]) ? 0 : 2) + (shows(g[1]) ? 0 : 1)]++;
        return a;
      }, [0, 0, 0, 0]);
      return n;
    }, ratio = () => tot[1] ? tot[0] / tot[1] : 0;
    const nextCase = () => {
      cs = catCase(order[ci]);
      cs.seed = cs.L.map(() => Math.random() * 9);
      cs.ms = Math.random() * 9;
      ansT = 0;
      said = "";
    }, answer = (v) => {
      if (S.phase !== "case" || ansT) return;
      const r = v === cs.right;
      if (r) ok++;
      said = r ? "Right!" : "Not this time.";
      ansT = 0.01;
      c.chord(r, 523 + ci * 40);
      if (r && cs.type === "girl") rg.hit(KX(cs.right), 1.2, 0.9, 2, "#ffe39a", 0.7);
      c.refresh();
    }, KX = (i) => -0.95 + i * 1.52;
    const putHome = (b, f) => {
      if (S.phase !== "home" || home[b] != null) return;
      if (home.includes(f)) {
        BB[b].it.shake = 0.5;
        c.note("This family already has a baby.", 3);
        return;
      }
      if (f === fam.home[b]) {
        home[b] = f;
        c.chord(true, 523 + home.filter((v) => v != null).length * 50);
        rg.hit(BX(f), 3.7, 0.9, 2.2, "#ffe39a", 0.7);
        pop(BX(f), 3.6, 0.9, 22, ["#ffd98a", "#ff9ab8", "#ffffff"], 2.4);
        c.note("");
        if (home.every((v) => v != null)) {
          S.end = 0;
        }
      } else {
        wrong++;
        time += 10;
        BB[b].it.shake = 0.5;
        c.sound.pop(170, 0.15, 0.7);
        const [p, q] = fam.couples[f], g = fam.kids[b];
        c.note(can(p, q).has(g) ? "Possible, but then another baby has no home. Ten seconds lost." : `${p} and ${q} cannot have a child with group ${g}. Ten seconds lost.`, 5);
      }
      c.refresh();
    }, drip = (i) => {
      if (S.phase !== "blood" || test[i]) return;
      test[i] = 1;
      c.sound.pop(600, 0.1, 1.2);
      c.refresh();
    };
    const count = () => {
      const w = kids.filter((g) => !shows(g[0])).length;
      return [16 - w, w];
    }, open = () => Math.min(...P.slice(0, 16).map((p) => p.grow));
    return {
      first: "peas",
      views: (m) => m,
      modes: { peas() {
        K.show("peas");
        two = false;
        tot = [0, 0];
        sow = 0;
        seeds = 0;
        poll = null;
        clearBed();
        tested = [null, null];
        tries = 0;
        P[16].grow = P[17].grow = 0.02;
        setPar([[1, 1], [1, 1]], [[0, 0], [1, 1]]);
        c.go("b1");
      }, cats() {
        K.show("cats");
        order = shuffle(["girl", "sons", "dad", "mum"]);
        ci = ok = 0;
        nextCase();
        c.go(c.runs.some((r) => r.k === "cats") ? "case" : "b4");
      }, kids() {
        K.show("kids");
        fam = babies();
        test = [0, 0];
        tk = [0, 0];
        home = [null, null, null];
        time = wrong = 0;
        S.end = null;
        BB.forEach((b) => b.w.forEach((w) => {
          w.set(0);
          w.U.seed.value = Math.random() * 9;
        }));
        c.go("blood");
      } },
      phases: {
        b1: { step: 1, hint: "We cross a purple pea with a white one. What colour are the children?", buttons: [["All purple", c.bet("a1", 1, "m1")], ["Half and half", c.bet("a1", 0, "m1")], ["Light purple", c.bet("a1", 0, "m1")]] },
        m1: { step: 1, items: ["brush"], next: () => poll ? null : { key: "brush", to: K.target(PX[1], 2.9) }, hint: "Carry the pollen from the purple flower to the white one, as Mendel did.", buttons: () => poll ? [] : [["Carry the pollen", dab, "aid"]], stuck: "Drag the brush to the white flower." },
        g1: { step: 1, quiet: true, enter: plant, hint: () => open() < 1 ? "We sow 16 seeds. Wait for the flowers …" : "All purple! The white has vanished. Or is it only hiding?" },
        b2: { step: 2, enter: () => {
          clearBed();
          P[16].grow = P[17].grow = 0.02;
          setPar([[1, 0], [1, 1]], [[1, 0], [1, 1]]);
        }, hint: "Now we cross two of these purple children. What will their 16 children be?", buttons: [["All purple", c.bet("a2", 0, "m2")], ["About 4 white", c.bet("a2", 1, "m2")], ["About 8 white", c.bet("a2", 0, "m2")]] },
        m2: { step: 2, items: ["brush"], next: () => poll ? null : { key: "brush", to: K.target(PX[1], 2.9) }, hint: "Carry the pollen to the other plant.", buttons: () => poll ? [] : [["Carry the pollen", dab, "aid"]], stuck: "Drag the brush to the other flower." },
        g2: { step: 2, enter: plant, hint: () => open() < 1 ? "Chance is at work: every seed is drawn anew …" : S.tl ? `${tot[0]} purple and ${tot[1]} white. ${sow - 1 > 2 ? "Many seeds together come close to 3 to 1!" : "Sow again: does it stay like this?"}` : "", buttons: () => open() < 1 || !S.tl ? [] : [["Sow 16 more", () => {
          S.tl = 0;
          c.go("g2");
        }], ["Go on", () => c.go("spy"), sow > 3]] },
        spy: { step: 3, items: ["brush"], enter: () => {
          clearBed();
          spy = Math.random() < 0.5 ? 0 : 1;
          tested = [null, null];
          P[16].grow = P[17].grow = 0.02;
          setPar(spy ? [[1, 1], [1, 1]] : [[1, 0], [1, 1]], spy ? [[1, 0], [1, 1]] : [[1, 1], [1, 1]]);
        }, next: () => null, hint: "One of these two purple plants hides white. Test a plant: cross it with a white one and look at the children.", buttons: () => poll ? [] : [["Test plant 1", () => probe(0)], ["Test plant 2", () => probe(1)]], stuck: "Press a test." },
        g3: { step: 3, quiet: true, hint: () => open() < 1 ? "Purple or white? Wait for the flowers …" : count()[1] ? `${count()[1]} white children! So this plant …` : "Not one white child. So this plant …" },
        who: { step: 3, hint: "Which plant hides white?", buttons: [["Plant 1", () => name(0)], ["Plant 2", () => name(1)]] },
        told: { step: 3, quiet: true, hint: () => `${S.spyOk ? "Right!" : "No."} Plant ${spy + 1} hides white. Breeders still use this test today.` },
        b3: { step: 3, enter: () => {
          clearBed();
          two = true;
          P[16].grow = P[17].grow = 0.02;
          setPar([[1, 0], [1, 0]], [[1, 0], [1, 0]]);
        }, hint: "Last one: these plants also hide green peas behind yellow ones. How many of 16 have white flowers AND green peas?", buttons: [["About 1", c.bet("a3", 1, "m4")], ["About 4", c.bet("a3", 0, "m4")], ["About 8", c.bet("a3", 0, "m4")]] },
        m4: { step: 3, items: ["brush"], next: () => poll ? null : { key: "brush", to: K.target(PX[1], 2.9) }, hint: "Carry the pollen once more.", buttons: () => poll ? [] : [["Carry the pollen", dab, "aid"]], stuck: "Drag the brush to the other flower." },
        g4: { step: 3, quiet: true, enter: plant, hint: () => {
          if (open() < 1) return "Flowers first, then the pods open …";
          const n = say4();
          return `Purple: ${n[0]} yellow, ${n[1]} green. White: ${n[2]} yellow, ${n[3]} green. The rule says 9, 3, 3 and 1.`;
        } },
        b4: { hint: "Cats with orange and black patches are almost always girls. Why?", buttons: [["The colour gene sits on the X", c.bet("a4", 1, "why4")], ["Girls lie in the sun more", c.bet("a4", 0, "why4")], ["That is chance", c.bet("a4", 0, "why4")]] },
        why4: { quiet: true, hint: "On the X there is room for one colour: orange or black. Girls have two X, boys only one, and it comes from the mother." },
        case: { items: () => cs?.type === "girl" && !ansT ? ["n0", "n1", "n2", "n3"] : [], next: () => null, hint: () => {
          const t = `Case ${ci + 1} of 4. `, C = { o: "orange", b: "black" };
          if (ansT) return `${said} ${{ girl: "Two colours need two X. Only girls have two.", sons: "Boys get their only X from the mother.", dad: "A girl gets one X from the mother. The other colour comes from the father.", mum: "Her sons have both colours. So she carries both." }[cs.type]}`;
          return t + { girl: "Which of these kittens must be a girl? Press it.", sons: `The mother is ${C[cs.mum[0]]}, the father ${C[cs.dad]}. What colour will the boys be?`, dad: "Look at the mother and her daughters. What colour is the father?", mum: "The father has run away, and the mother hides. Look at her sons. What colour is she?" }[cs.type];
        }, buttons: () => ansT ? [] : cs.type === "girl" ? [0, 1, 2, 3].map((i) => [String(i + 1), () => answer(i)]) : cs.type === "mum" ? [["Orange", () => answer("o")], ["Black", () => answer("b")], ["Both colours", () => answer("t")]] : [["Orange", () => answer("o")], ["Black", () => answer("b")]], stuck: "Think of the X, then press an answer." },
        blood: { items: () => ["y0", "y1", "y2", ...test[0] ? [] : ["sA"], ...test[1] ? [] : ["sB"]], next: () => test[0] ? { key: "sB", to: K.target(BX(1), 2.4) } : { key: "sA", to: K.target(BX(1), 2.4) }, hint: "Three babies lost their name tags. Test their blood: if it clumps in test A, there is A in it.", buttons: () => [test[0] ? null : ["Use test A", () => drip(0), "aid"], test[1] ? null : ["Use test B", () => drip(1), "aid"]].filter(Boolean), stuck: "Drag a test bottle over the drops of blood." },
        home: { items: () => BB.map((_, i) => "y" + i), next: () => null, hint: () => {
          const b = home.findIndex((v) => v == null);
          return b < 0 ? "Everybody is home!" : `Baby ${b + 1}: read the two drops. To which family does it belong?`;
        }, buttons: () => {
          const b = home.findIndex((v) => v == null);
          return b < 0 ? [] : [0, 1, 2].filter((f) => !home.includes(f)).map((f) => [`Family ${f + 1}`, () => putHome(b, f)]);
        }, stuck: "Clumps in A only: group A. In both: AB. In none: O." },
        done: { items: () => K.now === "kids" ? BB.map((_, i) => "y" + i) : [] }
      },
      targets: (i) => i.key === "brush" && !poll ? S.phase === "spy" ? [0, 1].filter((j) => !tested[j]).map((j) => K.target(PX[j], 2.9, { r: 0.75, k: j, label: "the flower" })) : [K.target(PX[1], 2.9, { r: 0.9, k: 1, label: "the flower" })] : i.key[0] === "s" ? [K.target(BX(1), 2.6, { r: 3.4, k: "w", label: "the drops of blood" })] : i.key[0] === "y" && S.phase === "home" && home[+i.key[1]] == null ? [0, 1, 2].map((f) => K.target(BX(f), 4.2, { r: 1.2, k: f, label: "a family" })) : [],
      onDrop(i, t) {
        if (i.key === "brush") S.phase === "spy" ? probe(t.k) : dab();
        else if (i.key[0] === "s") drip(i.key === "sB" ? 1 : 0);
        else putHome(+i.key[1], t.k);
      },
      onTap(i) {
        if (i.key[0] === "n") answer(+i.key[1]);
      },
      layout: (n) => K.layout(n),
      tick(f, t, p) {
        heroTime(t);
        heroSize(c.stage);
        rg.tick(f);
        K.fx.tick(f, 0.02);
        let lk = K.look(0, 2.8);
        const hold = (it) => H.held === it || H.busy === it;
        if (K.now === "peas") {
          for (const i of [16, 17]) P[i].grow = Math.min(1, P[i].grow + f * 0.75);
          const growing = ["g1", "g2", "g3", "g4"].includes(p);
          if (growing) for (let i = 0; i < 16; i++) {
            const q = P[i], was = q.grow;
            q.grow = Math.min(1, q.grow + f * 0.42);
            if (q.on && was < 0.74 && q.grow >= 0.74) {
              c.sound.note(523 * 2 ** (i % 8 / 12) * (q.col ? 1 : 1.5), 0.035, 1);
              if (!q.col && p !== "g1") pop(q.x, q.y + 1, q.z + 0.3, 7, ["#ffffff", "#fff2b8"], 1.4, 0.05, 0.6);
            }
            if (was < 1 && q.grow >= 1 && i === 15) c.refresh();
          }
          const src = p === "spy" ? null : 0;
          if (poll) {
            const was = poll.t;
            poll.t += f * 1.1;
            if (was < 0.55 && poll.t >= 0.55) {
              const x = PX[poll.i ?? 1];
              pop(x, 2.85, 1.1, 26, ["#ffd23f", "#ffe89a"], 1.7, 0.045, 0.9, 2.4);
              rg.hit(x, 2.85, 1.1, 1.3, "#ffe08a", 0.5);
              c.sound.note(784, 0.06, 1);
            }
            if (poll.t > 1.5) {
              const i = poll.i;
              poll = null;
              if (i != null) {
                S.ti = i;
                const save = par;
                par = [save[i], [[0, 0], [1, 1]]];
                plant();
                par = save;
                c.go("g3");
              } else c.go({ m1: "g1", m2: "g2", m4: "g4" }[p]);
            }
          }
          const e = poll ? ease2(clamp2(poll.t / 0.5, 0, 1)) : 0, bx = mix2(-4.05, PX[poll?.i ?? 1] + 0.1, e);
          if (!hold(bri)) K.at(bri, poll ? bx : p === "spy" ? -4.05 : PX[0] + 0.62, poll ? mix2(2.95, 2.88, e) + Math.sin(e * Math.PI) * 0.5 : 2.95 + Math.sin(t * 2) * 0.05, 1.35);
          br.g.rotation.z = poll ? -0.35 + Math.sin(poll.t * 22) * 0.18 * (poll.t > 0.5 && poll.t < 1.2 ? 1 : 0) : -0.3;
          br.dust(poll && poll.t > 1 ? 0 : 1);
          void src;
          const full = growing && open() >= 1;
          if (full && !S.cd) {
            S.cd = 1;
            if (p === "g2") {
              const [a, b] = count();
              tot[0] += a;
              tot[1] += b;
              S.tl = 1;
              c.chord(true, 523);
              c.refresh();
            }
            if (p === "g3") {
              tested[S.ti] = count();
              c.refresh();
            }
            if (p === "g4") {
              four = say4();
              c.chord(true, 587);
              c.refresh();
            }
            S.wt = 0;
          }
          if (!growing || open() < 0.9) S.cd = 0;
          if (full) S.wt = (S.wt || 0) + f;
          if (p === "g1" && S.wt > 3.6 && full) c.go("b2");
          if (p === "g3" && S.wt > 3.2 && full) c.go("who");
          if (p === "told" && S.t > 4) c.go("b3");
          if (p === "g4" && S.wt > 6.5 && full) {
            const r = ratio();
            c.addRun({ k: "peas", n: Math.round(r * 100) / 100, a: tot[0], b: tot[1] });
            c.win({ peas: 1, a: tot[0], b: tot[1], four });
          }
          cnt.visible = p === "g2" ? !!tot[0] || full : (p === "g3" || p === "g4" || p === "g1") && full;
          cnt.say(p === "g2" ? tot[0] ? `${tot[0]} : ${tot[1]} = ${tot[1] ? f1(ratio()) : "?"} to 1` : "" : p === "g4" ? say4().join(" : ") : kids.length ? `${count()[0]} purple, ${count()[1]} white` : "");
          nm.forEach((l, i) => {
            l.visible = ["spy", "g3", "who", "told"].includes(p);
            l.say(`Plant ${i + 1}`);
            l.position.set(PX[i], -0.02 + 3.75, 1.2);
          });
          peas.tick(t);
          lk = K.look(poll ? -4 : 1, 2.4);
        }
        if (K.now === "cats" && cs) {
          const show = p === "case" || p === "done", M = cs.type, open_ = ansT > 0, know = { girl: [1, 1], sons: [1, 1], dad: [1, open_], mum: [open_, open_] }[M];
          if (ansT) {
            ansT += f;
            if (ansT > (M === "sons" ? 5.4 : 4.4)) {
              ci++;
              if (ci >= 4) {
                c.addRun({ k: "cats", n: ok });
                c.win({ cats: 1, n: ok });
                ci = 3;
              } else {
                nextCase();
                c.go("case");
              }
            }
          }
          cats.forEach((q, i) => {
            const kid = i > 1, j = i - 2, d = kid ? cs.L[j] : null;
            q.vis = clamp2((q.vis ?? 0) + (show || p === "b4" || p === "why4" ? kid && M === "sons" && !open_ ? -f * 6 : f * 2.2 : -f * 5), 0, 1);
            const s = (kid ? 0.72 : 1.22) * (q.vis < 1 ? q.vis * (1 + 0.3 * Math.sin(q.vis * Math.PI)) : 1);
            q.g.visible = q.vis > 0.02;
            q.g.scale.setScalar(Math.max(1e-3, s));
            q.g.position.set(kid ? KX(j) : -4.75 + i * 1.95, 0.06 + (open_ && said === "Right!" ? Math.abs(Math.sin(t * 7 + i)) * 0.1 : 0), kid ? 0.55 : 0.1);
            q.g.rotation.y = kid ? (j - 1.5) * -0.06 : i ? -0.12 : 0.18;
            if (kid) q.set(d.coat, cs.seed[j]);
            else q.set(i ? cs.dad : coatOf(cs.mum), cs.ms);
            q.known(kid || !!know[i]);
            q.tick(t, i * 1.7);
            q.l.visible = q.vis > 0.9;
            q.l.say(kid ? M === "girl" && !open_ ? String(j + 1) : d.boy ? "Boy" : "Girl" : i ? know[1] ? "Father" : "Father ?" : know[0] ? "Mother" : "Mother ?");
            q.l.position.set(q.g.position.x, kid ? 1.92 : 2.98, 0.7);
            if (kid) K.at(hits[j], KX(j), 0.1, 0.6);
          });
          if (p === "why4" && S.t > 6.5) c.go("case");
          lk = K.look(0, 1.6);
        }
        if (K.now === "kids" && fam) {
          if (p === "blood" || p === "home") time += S.end == null ? f : 0;
          ser.forEach((it, i) => {
            const X = [-2.225, 0.725][i];
            if (test[i]) {
              const was = tk[i];
              tk[i] = Math.min(2.4, tk[i] + f);
              const u = tk[i], j = Math.floor(u / 0.55);
              if (u < 1.75) {
                const x = mix2(BX(0) - 1, BX(2) - 1, clamp2(u / 1.65, 0, 1)) + (i ? 0.62 : 0);
                it.pos.set(K.wx(x), 2.5 * K.sc, 1.5 * K.sc);
                it.model.visible = true;
                it.model.rotation.z = 2.3;
                if (j !== Math.floor(was / 0.55) && j < 3) {
                  c.sound.note(660, 0.06, 0.8);
                }
              } else it.model.visible = false;
              BB.forEach((b, k) => {
                const has = fam.kids[k].includes(i ? "B" : "A");
                b.w[i].set(has ? ease2(clamp2((u - 0.3 - k * 0.55) / 0.9, 0, 1)) : 0);
                b.w[i].on = u > 0.3 + k * 0.55;
              });
              if (was < 2.4 && u >= 2.4) {
                if (tk.every((v) => v >= 2.4)) c.go("home");
                else c.refresh();
              }
            } else {
              it.model.rotation.z = 0;
              if (!hold(it)) K.at(it, X, 0.02, 1.05);
            }
            it.lb.visible = p === "blood" && !test[i] && !hold(it);
            it.lb.position.set(X, 0.48, 1.75);
          });
          FM.forEach((F, i) => {
            const x = BX(i);
            F.pan.position.set(x, 4.33, -0.5);
            F.t.position.set(x, 5.42, 0.1);
            F.t.say(`Family ${i + 1}`);
            F.pp.forEach((q, j) => {
              const X = x + (j ? 0.58 : -0.58), y = home.includes(i) ? 4.86 : 4.36;
              q.y = (q.y ?? y) + (y - (q.y ?? y)) * damp2(6, f);
              q.w.position.set(X, q.y, -0.35);
              q.w.scale.setScalar(home.includes(i) ? 0.8 : 1);
              q.l.position.set(X, q.y, -0.12);
              q.l.say(fam.couples[i][j]);
            });
          });
          BB.forEach((b, i) => {
            const x = BX(i), h = home[i];
            b.it.home.set(K.wx(h == null ? x : BX(h)), (h == null ? 1.62 : 3.44) * K.sc, (h == null ? -0.5 : -0.12) * K.sc);
            if (!hold(b.it)) b.it.pos.lerp(b.it.home, b.set ? damp2(7, f) : 1);
            b.set = true;
            b.g.scale.setScalar(K.sc * (h == null ? 1.1 : 0.78));
            b.tick(t, i * 2);
            b.w.forEach((w, j) => {
              const X = x + (j ? 0.48 : -0.48);
              w.g.position.set(X, 0.62, 1.03);
              w.g.rotation.x = -0.12;
              b.wl[j].position.set(X, 0.13, 1.2);
            });
          });
          if (S.end != null) {
            S.end += f;
            if (S.end > 1.8 && p === "home") {
              const s = Math.round(time);
              c.addRun({ k: "kids", n: s });
              c.win({ kids: 1, n: s, wrong });
            }
          }
          lk = K.look(0, 3);
        }
        K.dim(f, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.peas ? `${r.a} purple and ${r.b} white!` : r.cats ? r.n === 4 ? "All four cases solved!" : `${r.n} of 4 cases solved.` : r.wrong ? `Everybody is home after ${r.n} seconds!` : `Everybody is home in ${r.n} seconds, not one mistake!`,
      after: (r) => r.peas ? [["Sow again", "peas"], ["Cat detective", "cats"], ["Mixed-up babies", "kids"]] : r.cats ? [["Four new cases", "cats"], ["Mixed-up babies", "kids"]] : [["Three new babies", "kids"], ["Cat detective", "cats"]],
      next: [["Cat detective", "Four cases, one gene on the X", "cats", "cats"], ["Mixed-up babies", "Blood shows the way home", "kids", "kids"], ["How does it work?", "Hidden genes, made visible", "film"]],
      card: (r) => {
        if (r.peas) {
          const L = c.runs.filter((q) => q.k === "peas"), a = L.reduce((s, q) => s + (q.a || 0), 0), b = L.reduce((s, q) => s + (q.b || 0), 0);
          return { big: r.b ? f1(r.a / r.b) : "?", n: r.b ? r.a / r.b : 0, unit: "to 1", label: `from ${r.a + r.b} seeds`, say: `The whole class: ${a} purple and ${b} white. That is ${b ? f1(a / b) : "?"} to 1.`, bars: [["You", r.a / Math.max(1, r.b), "#2f86de"], ["The rule", 3, PURPLE], ["Mendel, 929 plants", 3.15, "#4fa62a"]].map(([x, v, q], i) => ({ name: x, v, text: `${i === 2 ? "3.15" : f1(v)} to 1`, fill: q, main: !i })), ask: ASK[0] };
        }
        if (r.cats) return { n: r.n, unit: "", label: "of 4 cases", say: ((b) => b && r.n >= b ? "The best detective in this class!" : `The best detective in this class: ${b} of 4.`)(c.best("cats")), bars: [["Girl: two X", 2, "#e0457c"], ["Boy: one X", 1, "#2f86de"]].map(([x, v, q], i) => ({ name: x, v, text: ["room for two colours", "room for one colour"][i], fill: q, main: !i })), ask: ASK[1] };
        return { n: r.n, unit: "s", label: "until everybody was home", say: ((b) => b && r.n <= b ? "The best time in this class!" : `The best time in this class: ${b} s.`)(c.best("kids", true)), bars: [["A or B, or both", "can hide O", 3, "#c81e24"], ["Group O", "hides nothing", 1, "#8a94a2"]].map(([x, y, v, q], i) => ({ name: x, v, text: y, fill: q, main: !i })), ask: ASK[2] };
      },
      stats: () => K.now === "peas" ? [[String(seeds), "seeds sown"], [`${tot[0]} : ${tot[1]}`, "purple : white"], [tot[1] ? f1(ratio()) : "–", "to 1"]] : K.now === "cats" ? [[`${Math.min(4, ci + 1)} / 4`, "case"], [String(ok), "solved"], ["XX  XY", "girl, boy"]] : [[`${Math.round(time)} s`, "time"], [`${home.filter((v) => v != null).length} / 3`, "at home"], [String(wrong), "mistakes"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "peas" ? ["Mendel’s garden", `${f1(r.n)} : 1`, r.n * 20, PURPLE] : r.k === "cats" ? ["Cat detective", `${r.n} / 4`, r.n * 25, "#e07a1e"] : ["Mixed-up babies", `${r.n} s`, 3e3 / Math.max(30, r.n), "#c81e24"],
      debug: { dab, probe, right: () => answer(cs.right), drip, home: () => {
        const b = home.findIndex((v) => v == null);
        putHome(b, fam.home[b]);
      }, wrongHome: () => {
        const b = home.findIndex((v) => v == null);
        putHome(b, [0, 1, 2].find((f) => f !== fam.home[b] && !home.includes(f)));
      }, info: () => [S.phase, tot, spy, order, fam && fam.kids] }
    };
  }
});
export {
  kin_lab_default as default
};
