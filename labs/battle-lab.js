// app/labs/battle-lab.js
import * as T2 from "three";
import { clamp as clamp2, mix as mix2, damp, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { label } from "../core/rice.js";
import { crowd as crowd2 } from "../core/jelly.js";
import { playSet } from "../core/play.js";
import { flesh as flesh2 } from "../core/hero.js";
import { makeGauge } from "../core/yeast.js";

// app/core/battle.js
import * as T from "three";
import { V, clamp, mix, ease, calm } from "../core/util.js";
import { mesh, box } from "../core/kit.js";
import { crowd } from "../core/jelly.js";
import { fuse } from "../core/fuse.js";
import { makeStory } from "../core/story.js";
import { lathe, wood, matte } from "../core/play.js";
import { flesh, metal, clear, syrup, halo, NZ, heroU, heroEND } from "../core/hero.js";
var E = new T.Euler();
var Q = new T.Quaternion();
var S3 = V();
var W0 = new T.MeshBasicMaterial();
var GREEN = "#7ed957";
var TOUGH = "#f0483e";
function makeScope(r = 2.35, { stand = true, hex = "#12505c" } = {}) {
  const g = new T.Group(), U = { ...heroU(), c: { value: new T.Color(hex) }, frost: { value: 0 }, warm: { value: 0 } }, d = mesh(new T.CircleGeometry(r, 72), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 u;varying vec3 w;void main(){u=uv*2.-1.;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;varying vec3 w;uniform vec3 c;uniform float t,frost,warm;${NZ}void main(){float d=length(u);float a=nz(w.xy*1.3+t*.05).x,b=nz(w.xy*3.1-t*.04).y;vec3 o=c*(1.25-.75*d*d)*(.80+.45*a);o+=c*.5*smoothstep(.62,.9,b);o=mix(o,vec3(.62,.82,.92)*(.55+.5*a),frost*smoothstep(.2,1.1,d+a*.5));o+=vec3(.5,.14,.02)*warm*(.3+.5*d);gl_FragColor=vec4(o,1.);${heroEND}}` }), 0, 0, 0, g);
  d.castShadow = false;
  mesh(new T.TorusGeometry(r + 0.08, 0.13, 22, 90), matte("#f2efe6", { gloss: 0.5 }), 0, 0, 0.06, g);
  mesh(new T.TorusGeometry(r + 0.2, 0.05, 14, 90), matte("#2f8f83"), 0, 0, 0.02, g);
  const gl = mesh(new T.SphereGeometry(r * 1.9, 60, 24, 0, 6.2832, 0, Math.asin(1 / 1.9)).rotateX(Math.PI / 2).translate(0, 0, -r * 1.9 * Math.cos(Math.asin(1 / 1.9))), clear("#e6f8ff", { a: 0.02, edge: 0.35 }), 0, 0, 0.55, g);
  gl.castShadow = false;
  gl.renderOrder = 9;
  gl.scale.z = 0.8;
  if (stand) {
    const w = wood();
    mesh(lathe([[0, 0], [r * 0.52, 0], [r * 0.54, 0.08], [r * 0.3, 0.2], [0.17, 0.34], [0.15, 0.6], [0, 0.6]]), w, 0, -r - 0.72, 0, g);
    mesh(box(0.3, 0.5, 0.26, 0.06), w, 0, -r - 0.28, -0.05, g);
  }
  const inn = new T.Group();
  inn.position.z = 0.12;
  g.add(inn);
  return { g, U, in: inn, r };
}
var rodGeo = (l = 1.1, r = 0.3) => new T.CapsuleGeometry(r, l, 4, 10).rotateZ(Math.PI / 2);
function makeRods(n, parent, o = {}) {
  const im = crowd(n, rodGeo(), flesh("#fff", { inst: true, gloss: 0.9, sss: 1.1, rim: "#eaffd8", ...o }), parent);
  return { im, set(i, x, y, z, s, a, hex) {
    im.set(i, x, y, z, s, hex, Q.setFromEuler(E.set(0, 0, a)));
  }, off: (i) => im.off(i), done: () => im.done?.() };
}
var spot = (i) => {
  const a = i * 2.39996, r = Math.sqrt(i + 0.15);
  return [Math.cos(a) * r, Math.sin(a) * r];
};
var path = (k, s = 1) => {
  const p = new T.Shape(), M = (x, y) => p.moveTo(x * s, y * s), L = (x, y) => p.lineTo(x * s, y * s);
  if (k === "tri") {
    M(0, 0.3);
    L(-0.28, -0.2);
    L(0.28, -0.2);
  } else if (k === "sq") {
    M(-0.22, -0.22);
    L(0.22, -0.22);
    L(0.22, 0.22);
    L(-0.22, 0.22);
  } else if (k === "star") {
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * 6.2832 + Math.PI / 2, r = i % 2 ? 0.14 : 0.32;
      i ? L(Math.cos(a) * r, Math.sin(a) * r) : M(Math.cos(a) * r, Math.sin(a) * r);
    }
  } else if (k === "round") {
    p.absarc(0, 0, 0.25 * s, 0, Math.PI * 2);
  } else if (k === "cross") {
    const a = 0.1, b = 0.28;
    [[-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a], [-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b]].forEach((q, i) => i ? L(...q) : M(...q));
  } else {
    M(0, 0.34);
    p.bezierCurveTo(0.1 * s, 0.14 * s, 0.24 * s, 0.04 * s, 0.24 * s, -0.08 * s);
    p.bezierCurveTo(0.24 * s, -0.3 * s, -0.24 * s, -0.3 * s, -0.24 * s, -0.08 * s);
    p.bezierCurveTo(-0.24 * s, 0.04 * s, -0.1 * s, 0.14 * s, 0, 0.34 * s);
  }
  p.closePath();
  return p;
};
var HG = {};
var headGeo = (k) => HG[k] ||= new T.ExtrudeGeometry(path(k), { depth: 0.14, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, -0.07);
var HO = {};
var holeGeo = (k) => HO[k] ||= new T.ShapeGeometry(path(k, 1.12), 16);
function makeInvader(hex = "#e0563a", n = 9) {
  const g = new T.Group(), b = mesh(new T.SphereGeometry(0.92, 56, 40), flesh(hex, { bump: 0.9, sss: 1.1, gloss: 0.7, rim: "#ffd9c8" }), 0, 0, 0, g), st = flesh("#f0a03a", { gloss: 0.6 }), hm = flesh("#ffd23f", { gloss: 0.7, sss: 0.8, rim: "#fff6d0" }), H = [...Array(n)].map((_, i) => {
    const a = i / n * 6.2832 + 0.3, o = new T.Group();
    o.position.set(Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0.1);
    o.rotation.z = a - Math.PI / 2;
    mesh(new T.CylinderGeometry(0.045, 0.07, 0.42, 14).translate(0, 0.2, 0), st, 0, 0, 0, o);
    const h = mesh(headGeo("sq"), hm, 0, 0.58, 0, o);
    h.rotation.z = -o.rotation.z;
    g.add(o);
    return h;
  });
  return { g, b, H, set(k) {
    for (const h of H) h.geometry = headGeo(k);
  }, tick(t, s = 1) {
    const w = calm ? 0 : 1;
    g.rotation.z = Math.sin(t * 0.5) * 0.1 * w;
    g.scale.setScalar(s * (1 + 0.015 * w * Math.sin(t * 2.2)));
    for (const h of H) h.rotation.z = -h.parent.rotation.z - g.rotation.z;
  } };
}
function makeGuard(hex = "#b9a4ea") {
  const g = new T.Group(), b = mesh(new T.SphereGeometry(0.62, 48, 34).scale(1, 1, 0.8), flesh(hex, { bump: 0.5, sss: 1.3, gloss: 0.5, rim: "#ffffff" }), 0, 0, -0.18, g), pl = mesh(new T.CylinderGeometry(0.5, 0.54, 0.12, 48).rotateX(Math.PI / 2), flesh("#fff6da", { gloss: 0.3, sss: 0.4 }), 0, 0, 0.36, g), ri = mesh(new T.TorusGeometry(0.5, 0.055, 14, 56), flesh("#5b46b8", { gloss: 0.7 }), 0, 0, 0.42, g), p = mesh(holeGeo("sq"), new T.MeshBasicMaterial({ color: "#1b1238", toneMapped: false }), 0, 0, 0.425, g);
  pl.castShadow = ri.castShadow = p.castShadow = false;
  void b;
  return { g, set(s) {
    p.geometry = holeGeo(s);
  } };
}
function yGeo() {
  const g = new T.Group();
  for (const [a, x, y, l] of [[0, 0, -0.16, 0.34], [0.62, -0.15, 0.17, 0.3], [-0.62, 0.15, 0.17, 0.3]]) {
    const m = new T.Mesh(new T.CapsuleGeometry(0.055, l, 4, 10), W0);
    m.position.set(x, y, 0);
    m.rotation.z = a;
    g.add(m);
  }
  return fuse(g).children[0].geometry;
}
function makeVial(hex) {
  const g = new T.Group();
  const l = mesh(lathe([[0, 0.06], [0.4, 0.06], [0.42, 0.12], [0.42, 0.86], [0, 0.86]]), syrup("#eaf6ff", "#a9cfe6", { a: 1, glow: 0.1 }), 0, 0, 0, g);
  l.renderOrder = 1;
  const c = mesh(lathe([[0, 0], [0.46, 0], [0.5, 0.06], [0.5, 1], [0.42, 1.18], [0.24, 1.26], [0.24, 1.36]]), clear("#cfe9f2", { a: 0.12, edge: 0.8 }), 0, 0, 0, g);
  c.castShadow = false;
  c.renderOrder = 6;
  mesh(new T.CylinderGeometry(0.27, 0.27, 0.22, 32), matte(hex), 0, 1.44, 0, g);
  const h = mesh(headGeo("sq"), flesh("#ffd23f", { gloss: 0.6, sss: 0.8 }), 0, 0.5, 0.54, g);
  h.scale.setScalar(1.05);
  mesh(new T.CircleGeometry(0.4, 40), flesh("#3b4a6a", { gloss: 0.1 }), 0, 0.5, 0.515, g).castShadow = false;
  return { g, set(k) {
    h.geometry = headGeo(k);
  } };
}
function makePill() {
  const g = new T.Group(), a = new T.Group();
  mesh(new T.SphereGeometry(0.24, 30, 20, 0, 6.2832, 0, Math.PI / 2).translate(0, 0.24, 0), flesh("#e8433a", { gloss: 1 }), 0, 0, 0, a);
  mesh(new T.CylinderGeometry(0.24, 0.24, 0.24, 30, 1, true).translate(0, 0.12, 0), flesh("#e8433a", { gloss: 1 }), 0, 0, 0, a);
  mesh(new T.CylinderGeometry(0.235, 0.235, 0.24, 30, 1, true).translate(0, -0.12, 0), flesh("#fdf6e6", { gloss: 1 }), 0, 0, 0, a);
  mesh(new T.SphereGeometry(0.235, 30, 20, 0, 6.2832, Math.PI / 2, Math.PI / 2).translate(0, -0.24, 0), flesh("#fdf6e6", { gloss: 1 }), 0, 0, 0, a);
  a.rotation.z = -0.9;
  a.position.y = 0.4;
  g.add(a);
  return g;
}
function makeBlister() {
  const g = new T.Group(), d = flesh("#e8433a", { gloss: 0.9 });
  mesh(box(4.6, 0.86, 0.08, 0.06), matte("#cfd6dc", { gloss: 0.5 }), 0, 0, 0, g);
  const L = [...Array(7)].map((_, i) => {
    const x = (i - 3) * 0.62, h = mesh(new T.CircleGeometry(0.23, 28), matte("#6b7680"), x, 0, 0.045, g);
    h.castShadow = false;
    return mesh(new T.CapsuleGeometry(0.14, 0.22, 6, 18), d, x, 0, 0.14, g);
  });
  return { g, take(n) {
    L.forEach((m, i) => {
      m.visible = i >= n;
    });
  } };
}
var createBattleFilm = makeStory([
  (k) => {
    k.title("One becomes two, every 20 minutes");
    const g = k.add(new T.Group()), sc = makeScope(2.05, { stand: false }), R = makeRods(260, sc.in);
    g.add(sc.g);
    const n = k.note(g, "1", 0, 0, 0.1, 1.15), m = k.note(g, "after 8 hours: 16 million", 0, 0, 6.2, 1, "#d8232f");
    return (u, t) => {
      const w = k.tall, d = clamp((u - 0.6) * 1.05, 0, 8), N = Math.min(256, 2 ** d), s = Math.min(0.34, 1.72 / Math.sqrt(N + 1));
      sc.g.position.set(w ? 0 : -1.6, w ? 0.8 : 0, 0);
      for (let i = 0; i < 260; i++) {
        if (i < N) {
          const [x, y] = spot(i), e = i < Math.floor(N) ? 1 : N % 1;
          R.set(i, x * s, y * s, 0.15, s * 0.62 * Math.max(0.2, e), i * 1.7 + Math.sin(t + i) * 0.1, GREEN);
        } else R.off(i);
      }
      R.done();
      n.l.say(`${2 ** Math.floor(d)} after ${Math.floor(d) * 20} min`);
      n.to = w ? [0, -1.9] : [3.6, 0.7];
      m.to = w ? [0, -3.1] : [3.4, -0.7];
    };
  },
  (k) => {
    k.title("Only the right shape fits");
    const g = k.add(new T.Group()), I = makeInvader(), C = ["sq", "star", "tri"].map((s) => {
      const c = makeGuard();
      c.set(s);
      g.add(c.g);
      return c;
    });
    I.set("star");
    g.add(I.g);
    k.tag(g, "Germ", "has its own shape", () => k.tall ? [0.85, 1.75] : [2.6, 0.9], [4.9, 2], 0.5, "#e0563a", { tallTo: [2, 2.9] });
    const f = k.note(g, "It fits!", 0, 0, 4.6, 1, "#4fa62a");
    return (u, t) => {
      const w = k.tall, X = w ? 0.2 : 2.2, Y = w ? 1.3 : 0.2;
      I.g.position.set(X, Y, 0);
      I.tick(t, w ? 1.05 : 1.2);
      C.forEach((c, i) => {
        const e = i === 1 ? ease(clamp((u - 3) / 1.2, 0, 1)) : 0, hx = w ? (i - 1) * 1.9 : -4.6 + i * 1.75, hy = w ? -2.2 : -1 + (i === 1 ? 0.9 : 0);
        c.g.position.set(mix(hx, X - (w ? 0.55 : 1.55), e), mix(hy, Y - (w ? 1.9 : 0.5), e), 0.5);
        c.g.scale.setScalar(w ? 1.05 : 1.2);
      });
      f.to = w ? [0, -3.6] : [-0.4, -2.1];
    };
  },
  (k) => {
    k.title("The body remembers");
    const g = k.add(new T.Group()), L = [["First time: 10 days", 10, "#e0563a"], ["With a vaccine: 3 days", 3, "#4fa62a"]].map(([nm, d, hex], i) => {
      const G = new T.Group();
      const B = [...Array(10)].map((_, j) => mesh(box(0.52, 0.86, 0.3, 0.08), flesh(j < d ? hex : "#cfc6b4", { gloss: 0.4, sss: 0.6 }), (j - 4.5) * 0.64, 0, 0, G));
      g.add(G);
      return { G, B, d, n: k.note(g, nm, 0, 0, 0.4 + i * 3, 1, hex), i };
    }), c = [0, 1, 2].map((i) => {
      const q = makeGuard("#8fd0a0");
      q.set("star");
      g.add(q.g);
      return q;
    }), z = k.note(g, "Memory cells stay for years", 0, 0, 6, 0.95, "#4a3aa0");
    return (u, t) => {
      const w = k.tall, s = w ? 0.8 : 1;
      L.forEach((l) => {
        l.G.position.set(w ? 0 : -1.9, w ? 2 - l.i * 2.3 : 1.05 - l.i * 2.25, 0);
        l.G.scale.setScalar(s);
        l.n.to = [w ? 0 : -1.9, l.G.position.y - 0.92];
        l.B.forEach((b, j) => {
          b.scale.setScalar(Math.max(1e-3, ease(clamp((u - 0.3 - l.i * 3 - j * 0.18) * 3, 0, 1))));
          b.position.y = j < l.d ? Math.sin(t * 2 + j) * 0.02 : 0;
        });
      });
      c.forEach((q, i) => {
        const e = ease(clamp((u - 5.4 - i * 0.3) * 2, 0, 1));
        q.g.position.set(w ? (i - 1) * 1.6 : 4.2, w ? -2.35 : 1.4 - i * 1.25, 0.2);
        q.g.scale.setScalar(Math.max(1e-3, e * (w ? 0.8 : 0.85)));
      });
      z.to = w ? [0, -3.6] : [3.7, -2.35];
    };
  },
  (k) => {
    k.title("The tough ones survive");
    const g = k.add(new T.Group()), sc = [0, 1, 2].map(() => {
      const s = makeScope(1.35, { stand: false });
      g.add(s.g);
      return { s, R: makeRods(34, s.in) };
    }), n = ["Before", "Stopped too early", "They come back"].map((x, i) => k.note(g, x, 0, 0, 0.3 + i * 2.6, 0.95, ["#4fa62a", "#e0a01e", "#d8232f"][i])), pl = makePill();
    g.add(pl);
    return (u, t) => {
      const w = k.tall;
      sc.forEach((q, i) => {
        const x = w ? 0 : (i - 1) * 4.2, y = w ? 2.35 - i * 2.35 : 0.35, sz = w ? 0.74 : 1, e = ease(clamp((u - i * 2.6) * 1.6, 0, 1));
        q.s.g.position.set(w ? -1.2 : x, y, 0);
        q.s.g.scale.setScalar(Math.max(1e-3, e * sz));
        n[i].to = w ? [1.9, y] : [x, y - 1.95];
        for (let j = 0; j < 34; j++) {
          const tough = i === 2 || j % 7 === 3, live = i !== 1 || tough || u < 3.6 + j % 9 * 0.16, [X, Y] = spot(j);
          if (!live) {
            q.R.off(j);
            continue;
          }
          q.R.set(j, X * 0.205, Y * 0.205, 0.1, 0.17, j * 1.3 + Math.sin(t + j) * 0.15, tough ? TOUGH : GREEN);
        }
        q.R.done();
      });
      pl.visible = u > 2.6 && u < 4.4;
      pl.position.set(w ? -1.2 : 0, (w ? 1.6 : 2.6) - clamp(u - 2.8, 0, 1) * 1.8, 1.4);
    };
  }
]);

// app/labs/battle-biology.js
var FAST = 3;
var speed = (T3) => T3 <= 4 ? 0 : FAST * ((T3 - 4) / 33) ** 2;
var count = (T3, h) => 2 ** (speed(T3) * h);
var short = (n) => n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
var FIRST = 10;
var AGAIN = 3;
var SHAPES = ["tri", "sq", "star", "round", "cross", "drop"];
var fever = (day, days, strong) => 37 + (strong ? 2.6 : 0.3) * Math.sin(Math.PI * Math.min(1, day / (days + 0.6))) ** 0.8;
var LIMIT = [0, 0.46, 0.72, 0.86, 0.925, 0.965, 0.99, 1.01];
var colony = () => Array.from({ length: 100 }, (_, i) => ({ k: (i + 0.5) / 100, dead: false }));
var pill = (L, day) => {
  let n = 0;
  for (const g of L) if (!g.dead && g.k < LIMIT[Math.min(7, day)]) {
    g.dead = true;
    n++;
  }
  return n;
};
var alive = (L) => L.filter((g) => !g.dead).length;
function regrow(L) {
  const a = L.filter((g) => !g.dead).map((g) => g.k);
  return Array.from({ length: 100 }, (_, i) => ({ k: a[i % a.length], dead: false }));
}

// app/labs/battle-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Germs multiply very fast, but the body learns their shape and remembers it.</p></div>
<div><h3>How the rounds work</h3><p><b>One germ, eight hours:</b> guess, watch it double, then compare three places and a freezer.</p><p><b>The shape hunt:</b> find the white blood cell that fits the germ. Then the germ comes back. Last, choose the vaccine against a new germ. Count the sick days.</p><p><b>Pills for seven days:</b> you feel well on day three. Stop or go on?</p></div>
<div><h3>Three things to try</h3><ul><li><b>Fold a sheet of paper</b> in half again and again and count the layers: that is how germs grow.</li><li><b>Choose the wrong vaccine on purpose</b> and count the days.</li><li><b>Play the pills twice,</b> once each way.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why do we need a new flu vaccine almost every year?</li><li>Why do we not get the same cold twice in one week?</li><li>Who made the tough germs: the pills, or the germs themselves?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Never grow germs from skin, toilets or food on open plates in class. Use yeast or pictures. Medicine is for the doctor to decide: never share pills and never start or stop them on your own. Some pupils cannot be vaccinated, so do not ask who is.</p></div>
<div><h3>Where it fits</h3><p>Middle school: the body as a system (NGSS MS-LS1-3), change in populations (MS-LS4-4). High school: feedback and defence (HS-LS1-2, HS-LS1-3), natural selection (HS-LS4-2 to HS-LS4-4). In Georgia: bacteria, viruses and immunity in the exam programme.</p></div>
<div><h3>What is real and what is simplified</h3><p>Doubling every 20 minutes is real for gut bacteria with warm, wet food. In real food they start slower and stop when the food runs out. The body has millions of different white blood cells, not six, and about 10 and 3 days are typical, not exact. Real antibodies fit like a lock and key, but the shapes are far finer. In the pill round, the shares are made up to show the idea. How many days are right depends on the illness: newer studies show that short treatments are often enough. That is why the doctor decides, not the feeling on day three. No pill makes germs tough. The tough ones were there before and are left over.</p></div>`;
var LEARNED = ["In warmth, germs can double every 20 minutes. Cold slows them down.", "White blood cells find the fitting shape, and memory cells keep it. A vaccine trains them without the illness.", "Antibiotics work against bacteria, not against viruses. The toughest germs die last."];
var ASK = [{ q: "What does the fridge do to germs?", right: "They grow much slower", wrong: ["It kills all of them", "Nothing"], why: "Cold only slows them down. In warmth they start again." }, { q: "Why does a vaccine help?", right: "The body already knows the shape", wrong: ["It is a medicine that kills germs", "It keeps you warm"], why: "It shows the body a harmless piece. Memory cells are then ready before the real germ comes." }, { q: "You have a cold. A virus makes it. Do antibiotics help?", right: "No", wrong: ["Yes, always", "Yes, if you take two"], why: "Antibiotics attack parts that only bacteria have. Viruses do not have them." }];
var SX = -1.35;
var SY = 3.12;
var TX = [-4.3, -1.45, 1.4];
var TP = [37, 20, 5];
var TN = ["Hot car, 37 °C", "Classroom, 20 °C", "Fridge, 5 °C"];
var CXI = (i) => -5.05 + i * 1.55;
var PX = -1.9;
var PY = 3.12;
var RED = "#e0563a";
var battle_lab_default = kitLab({
  id: "battle",
  sunny: true,
  title: "Germ battle",
  blurb: "One germ, one shape, one second chance.",
  topic: "Bacteria, viruses, immunity, vaccines, antibiotics",
  subject: "Biology",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createBattleFilm, at: [10, 19, 29], end: 39, captions: [[0, "A germ in warm, wet food splits in two about every 20 minutes. Two become four, four become eight. After 8 hours there are 16 million."], [10, "Every white blood cell can catch only one shape. When a germ comes in, the cell that fits must first be found."], [19, "Then it makes many copies of itself, and that takes days. Some copies stay and remember. A vaccine trains them without the illness."], [29, "Antibiotics kill the weak bacteria first. If you stop too early, the tough ones are left. Their children are tough, too."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["grow", "guard", "pills"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.5, lift: 3, bounds: [11, 5.9, 3.05], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop } = X;
    const NB = 620, NS = 260, big = makeScope(2.25), bR = makeRods(NB, big.in), sm = TX.map((x) => {
      const s = makeScope(1.12), R = makeRods(NS, s.in), l = label(0.42, 900, 84), n = label(0.46, 700, 88);
      s.g.position.set(x, 2.35, 0.1);
      l.position.set(x, 0.28, 1.2);
      n.position.set(x, 3.98, 0.5);
      G.grow.add(s.g, l, n);
      return { s, R, l, n };
    }), cnt = label(0.66, 1e3, 92), clk = label(0.5, 700, 88);
    big.g.position.set(SX, SY, 0);
    cnt.position.set(SX, SY + 2.86, 0.5);
    clk.position.set(SX + 3.6, SY + 1, 0.4);
    G.grow.add(big.g, cnt, clk);
    const swarm = (R, n, r, t, max, hex = GREEN) => {
      const N = Math.min(max, n), s = Math.min(r * 0.17, r * 0.86 / Math.sqrt(N + 0.6));
      for (let i = 0; i < max; i++) {
        if (i >= N) {
          R.off(i);
          continue;
        }
        const [x, y] = spot(i), e = i < Math.floor(N) ? 1 : N % 1;
        R.set(i, x * s, y * s, 0.1, s * (0.6 + 0.75 * clamp2(Math.log2(Math.max(1, n / max)) / 8, 0, 1)) * Math.max(0.25, e), i * 1.7 + Math.sin(t * 0.8 + i) * 0.14, hex);
      }
      R.done();
    };
    const germ = makeInvader(RED), C = [...Array(6)].map((_, i) => {
      const q = makeGuard();
      q.it = H.add("c" + i, q.g, { kind: "drop", name: "White blood cell", contact: false, quiet: true, mouth: 0 });
      return q;
    }), army = [...Array(9)].map((_, i) => {
      const q = makeGuard(i < 1 ? "#8fd0a0" : "#b9a4ea");
      G.guard.add(q.g);
      return q;
    }), anti = crowd2(70, yGeo(), flesh2("#fff", { inst: true, gloss: 0.7, sss: 0.9, rim: "#ffffff" }), G.guard), tmp = makeGauge("#ff6a50", "#b3161c", G.guard, { r: 0.3, h: 3.3 }), tl = label(0.44, 520, 88), day = label(0.62, 700, 92), vials = [0, 1, 2].map((i) => {
      const q = makeVial(["#2f86de", "#e07a1e", "#8e3fc0"][i]);
      q.it = H.add("v" + i, q.g, { kind: "drop", name: "This vaccine", contact: false, quiet: true, mouth: 0.6 });
      return q;
    }), Q1 = new T2.Quaternion(), E1 = new T2.Euler();
    G.guard.add(germ.g, tl, day);
    tmp.g.position.set(4.35, 0, 0.3);
    tl.position.set(4.35, 3.98, 0.8);
    day.position.set(3, 5.3, 0.3);
    const ps = makeScope(2.2), pR = makeRods(100, ps.in), bl = makeBlister(), pil = makePill(), pi_ = H.add("pill", pil, { kind: "drop", name: "Take one pill", contact: false, quiet: true, mouth: 0.3 }), pn = label(0.56, 900, 90), vir = [...Array(7)].map((_, i) => {
      const v = makeInvader("#7a6ad8", 9);
      v.set("round");
      ps.in.add(v.g);
      const [x, y] = spot(i);
      v.x = x * 0.62;
      v.y = y * 0.62;
      return v;
    }), rain = crowd2(26, new T2.SphereGeometry(1, 14, 10), flesh2("#fff", { inst: true, gloss: 0.8 }), G.pills);
    ps.g.position.set(PX, PY, 0);
    bl.g.position.set(2.25, 1, 0.9);
    bl.g.rotation.x = -0.35;
    bl.g.scale.setScalar(0.76);
    pn.position.set(PX, PY + 2.82, 0.5);
    G.pills.add(ps.g, bl.g, pn);
    let h = 0, run = null, T3 = 37, n3 = 1, order = [], key = "", sick = 0, dayN = 0, days = 0, strong = 1, bad = 0, L = [], pd = 0, take = 0, okN = 0, res = "", gx = 0, dead = 0, vac = "", virus = false, killed = 0, stopped = false;
    const setGerm = (k) => {
      key = k;
      germ.set(k);
      dead = 0;
    }, deal = () => {
      order = shuffle(SHAPES);
      C.forEach((q, i) => {
        q.set(order[i]);
        q.out = 0;
      });
    }, pick = (i) => {
      if (S.phase !== "hunt" || res) return;
      if (order[i] === key) {
        res = "fit";
        gx = i;
        X.good(-0.4, 3.7, 1.6, 2.4);
        c.chord(true, 523);
        army.forEach((q) => q.set(key));
        c.refresh();
      } else {
        bad++;
        C[i].it.shake = 0.5;
        C[i].out = 1;
        c.sound.pop(170, 0.15, 0.7);
        c.note("It does not fit. One day lost.", 3);
        c.refresh();
      }
    }, fight = (d, s) => {
      days = d;
      dayN = 0;
      strong = s;
    };
    const choose = (i) => {
      if (S.phase !== "vac" || vac) return;
      vac = S.V[i];
      S.vk = i;
      c.sound.pop(620, 0.12, 1.2);
      c.go("train");
    }, swallow = () => {
      if (!["p1", "p2", "p3", "pv"].includes(S.phase) || take) return;
      take = 0.01;
      c.sound.pop(520, 0.1, 1.2);
      c.refresh();
    };
    const startGrow = (to) => {
      run = { t: 0, to };
    };
    return {
      first: "grow",
      views: (m) => m,
      modes: { grow() {
        K.show("grow");
        h = 0;
        run = null;
        T3 = 37;
        n3 = 1;
        c.go("b1");
      }, guard() {
        K.show("guard");
        sick = bad = 0;
        res = "";
        vac = "";
        setGerm(shuffle(SHAPES)[0]);
        deal();
        c.go("hunt");
      }, pills() {
        K.show("pills");
        L = colony();
        pd = 0;
        take = 0;
        virus = false;
        stopped = false;
        S.q1 = S.q2 = 0;
        c.go("p1");
      } },
      phases: {
        b1: { step: 1, enter: () => {
          h = 0;
        }, hint: "One single germ falls on a warm sandwich. How many are there after 8 hours?", buttons: [["About 50", c.bet("q1", 0, "r1")], ["About 50 thousand", c.bet("q1", 0, "r1")], ["16 million", c.bet("q1", 1, "r1")]] },
        r1: { step: 1, quiet: true, enter: () => startGrow("t1"), hint: "Every 20 minutes, each germ splits into two …" },
        t1: { step: 1, hint: "16.8 million! In the last 20 minutes alone, 8.4 million came along.", buttons: [["Go on", "b2", true]] },
        b2: { step: 2, enter: () => {
          h = 0;
        }, hint: "Three lunch boxes, 8 hours. In the hot car there will be 16.8 million. How many in the classroom, at 20 °C?", buttons: [["About 8 million", c.bet("q2", 0, "r2")], ["About 50", c.bet("q2", 1, "r2")], ["None", c.bet("q2", 0, "r2")]] },
        r2: { step: 2, quiet: true, enter: () => startGrow("t2"), hint: "Eight hours, three places …" },
        t2: { step: 2, hint: "Only about 50! A little warmth makes a huge difference. In the fridge almost nothing happens.", buttons: [["Go on", "b3", true]] },
        b3: { step: 3, enter: () => {
          h = 0;
          n3 = 1;
          T3 = 37;
        }, hint: "Now a freezer. After 2 warm hours we put the box in at −18 °C, for 4 hours. Then it gets warm again. What do the germs do?", buttons: [["They all die", c.bet("q3", 0, "r3")], ["They sleep, then go on", c.bet("q3", 1, "r3")], ["They grow even faster", c.bet("q3", 0, "r3")]] },
        r3: { step: 3, quiet: true, enter: () => startGrow("end"), hint: () => T3 < 0 ? "Frozen: the clock runs, but the number stands still." : h > 5 ? "Warm again, and they simply go on!" : "Two warm hours first …" },
        hunt: { step: 1, items: () => res ? [] : C.map((q, i) => q.out ? null : "c" + i).filter(Boolean), next: () => null, hint: () => res ? "It fits! Now this cell must make many copies." : S.third ? "The vaccine was for another germ. So the body has to search again. Which cell fits?" : "A germ is in the body! Which white blood cell has a hole that fits its spikes?", buttons: () => res ? [] : C.map((q, i) => q.out ? null : [String(i + 1), () => pick(i)]).filter(Boolean), stuck: "Look at the shape at the end of the spikes." },
        war: { step: 1, quiet: true, hint: () => strong ? "You have a fever while the cells make copies and antibodies …" : "The memory cells know this shape. They start at once!" },
        t1b: { step: 1, hint: () => `${FIRST} days until the germ was beaten. But a few cells stay: they remember the shape.`, buttons: [["Go on", "g2", true]] },
        g2: { step: 2, enter: () => {
          dead = 0;
        }, hint: "One year later the same germ is back. How long does it take now?", buttons: [["About 3 days", c.bet("q2", 1, "war2")], ["10 days again", c.bet("q2", 0, "war2")], ["20 days", c.bet("q2", 0, "war2")]] },
        war2: { step: 2, quiet: true, enter: () => fight(AGAIN, 0), hint: "The memory cells know this shape. They start at once!" },
        t2b: { step: 2, hint: "Three days, and you hardly noticed. That is immunity.", buttons: [["Go on", "vac", true]] },
        vac: { step: 3, items: () => ["v0", "v1", "v2"], enter: () => {
          vac = "";
          dead = 0;
          const k = shuffle(SHAPES.filter((s) => s !== key));
          setGerm(k[0]);
          S.V = shuffle(k.slice(0, 3));
          vials.forEach((q, i) => q.set(S.V[i]));
        }, next: () => null, hint: "A new germ is coming. A vaccine holds only a harmless piece of a germ. Which one trains for this shape?", buttons: [["1", () => choose(0), "aid"], ["2", () => choose(1), "aid"], ["3", () => choose(2), "aid"]], stuck: "Compare the piece in the bottle with the spikes." },
        train: { step: 3, quiet: true, hint: "The body learns the shape of the harmless piece. Nobody gets ill from it." },
        war3: { step: 3, quiet: true, enter: () => fight(AGAIN, 0), hint: "The memory cells know this shape. They start at once!" },
        p1: { step: 1, items: () => take ? [] : ["pill"], next: () => take ? null : { key: "pill", to: K.target(PX, 3.4) }, hint: () => pd ? `Day ${pd}: ${alive(L)} of 100 germs are left. The next pill, please.` : "A hundred bacteria make you ill. Red ones are tougher than green ones. Take the first pill.", buttons: () => take ? [] : [["Take one pill", swallow, "aid"]], stuck: "Drag the pill to the round window." },
        ask: { step: 2, hint: () => `Day 3: you feel well again! Only ${alive(L)} germs are left. The doctor said 7 days. What do you do?`, buttons: [["I stop now", () => {
          S.q1 = 0;
          stopped = true;
          c.go("stop");
        }], ["I take all of them", () => {
          S.q1 = 1;
          c.go("p2");
        }]] },
        stop: { step: 2, quiet: true, hint: "Look who is left: the toughest ones. Now they multiply …" },
        back: { step: 2, enter: () => {
          pd = 0;
        }, hint: "A hundred again, and all are tough. You are ill once more. Do the pills still help?", buttons: [["Take the pills again", "p3", true]] },
        p3: { step: 2, items: () => take ? [] : ["pill"], next: () => take ? null : { key: "pill", to: K.target(PX, 3.4) }, hint: () => pd ? `Day ${pd}: still ${alive(L)} germs. These pills hardly work any more.` : "Take one pill.", buttons: () => take ? [] : [["Take one pill", swallow, "aid"]], stuck: "Drag the pill to the round window." },
        lost: { step: 2, hint: "The doctor needs another medicine now. Let us go back to day 3 and take them all.", buttons: [["Back to day 3", () => {
          L = colony();
          for (let d = 1; d < 4; d++) pill(L, d);
          pd = 3;
          c.go("p2");
        }, true]] },
        p2: { step: 2, items: () => take ? [] : ["pill"], next: () => take ? null : { key: "pill", to: K.target(PX, 3.4) }, hint: () => alive(L) ? `Day ${pd}: ${alive(L)} left. Go on!` : "All gone. Nobody is left to multiply.", buttons: () => take || !alive(L) ? [] : [["Take one pill", swallow, "aid"]], stuck: "Drag the pill to the round window." },
        v1: { step: 3, enter: () => {
          virus = true;
          pd = 0;
        }, hint: "Now you have a cold. A virus makes a cold. Will this pill help?", buttons: [["Yes", c.bet("q2", 0, "pv")], ["No", c.bet("q2", 1, "pv")]] },
        pv: { step: 3, items: () => take ? [] : ["pill"], next: () => take ? null : { key: "pill", to: K.target(PX, 3.4) }, hint: "Try it out.", buttons: () => take ? [] : [["Take one pill", swallow, "aid"]], stuck: "Drag the pill to the round window." },
        vend: { step: 3, quiet: true, hint: "Nothing happens. A virus has nothing that this pill could attack. Your white blood cells do the work." },
        done: {}
      },
      targets: (i) => i.key[0] === "c" && !res ? [K.target(-0.4, 3.7, { r: 2, k: "g", label: "the germ" })] : i.key[0] === "v" ? [K.target(-0.4, 3.7, { r: 2.4, k: "g", label: "the body" })] : i.key === "pill" && !take ? [K.target(PX, 3.4, { r: 2.6, k: "p", label: "the round window" })] : [],
      onDrop(i) {
        i.key[0] === "c" ? pick(+i.key[1]) : i.key[0] === "v" ? choose(+i.key[1]) : swallow();
      },
      layout: (n) => K.layout(n),
      tick(f, t, p) {
        X.tick(f, t);
        let lk = K.look(0, 3);
        const hold = (it) => H.held === it || H.busy === it;
        if (K.now === "grow") {
          const two = ["b2", "r2", "t2"].includes(p);
          big.g.visible = cnt.visible = !two;
          for (const q of sm) q.s.g.visible = q.l.visible = q.n.visible = two;
          if (run) {
            run.t += f;
            const was = h;
            h = Math.min(8, Math.max(0, run.t - 0.5) * (p === "r3" ? 0.72 : 0.78));
            if (p === "r3") {
              T3 = h > 2 && h < 6 ? -18 : 37;
              n3 = 2 ** (3 * (Math.min(h, 2) + Math.max(0, h - 6)));
              if (was < 2 && h >= 2 || was < 6 && h >= 6) {
                c.refresh();
                c.sound.pop(h < 3 ? 220 : 520, 0.12, 1);
              }
            }
            if (Math.floor(h * 3) !== Math.floor(was * 3) && !(p === "r3" && T3 < 0)) c.sound.note(300 * 2 ** (h * 0.24), 0.035, 0.5);
            if (h >= 8 && run.t > 11) {
              const to = run.to;
              run = null;
              if (to === "end") {
                okN = (S.q1 || 0) + (S.q2 || 0) + (S.q3 || 0);
                c.addRun({ k: "grow", n: okN });
                c.win({ grow: 1, n: okN });
              } else {
                c.chord(true, 523);
                c.go(to);
              }
            }
          }
          const N = ["b3", "r3"].includes(p) || p === "done" && n3 > 1 ? n3 : count(37, h);
          if (!two) swarm(bR, N, 2.25, t * (T3 < 0 ? 0.1 : 1), NB);
          big.U.frost.value += ((T3 < 0 ? 1 : 0) - big.U.frost.value) * damp(3, f);
          big.U.warm.value = T3 > 0 && N > 1e4 ? 0.06 : 0;
          cnt.say(N < 1.5 ? "1 germ" : `${short(N)} germs`);
          clk.visible = p !== "b1" && p !== "done";
          clk.position.set(two ? -1.45 : SX + 3.75, two ? 5.55 : SY + 0.9, 0.4);
          clk.say(`${Math.floor(h)} h ${String(Math.floor(h * 60 % 60 / 20) * 20).padStart(2, "0")} min`);
          if (two) sm.forEach((q, i) => {
            const n = count(TP[i], h);
            swarm(q.R, n, 1.12, t * [1, 0.6, 0.2][i], NS);
            q.s.U.frost.value = i === 2 ? 0.7 : 0;
            q.s.U.warm.value = i ? 0 : 0.06;
            q.l.say(TN[i]);
            q.n.say(n < 1.5 ? "1" : short(n));
          });
          lk = K.look(SX, SY);
        }
        if (K.now === "guard") {
          const W = ["war", "war2", "war3"].includes(p), after = ["t1b", "t2b"].includes(p) || p === "done";
          if (p === "hunt") {
            if (res) {
              S.f = (S.f || 0) + f;
              if (S.f > 1.8) {
                S.f = 0;
                fight(FIRST, 1);
                c.go("war");
              }
            }
          }
          if (W) {
            const was = dayN;
            dayN = Math.min(days + 0.6, dayN + f * (days > 5 ? 1.05 : 0.8));
            if (Math.floor(was) !== Math.floor(dayN) && dayN <= days + 0.2) c.sound.note(strong ? 262 : 392, 0.05, 0.6);
            if (dayN > days * 0.82 && !dead) {
              dead = 0.01;
            }
            if (dayN >= days + 0.6) {
              sick += strong ? FIRST : 0;
              if (p === "war") {
                if (S.third) end_();
                else {
                  c.chord(true, 523);
                  c.go("t1b");
                }
              } else if (p === "war2") {
                c.chord(true, 587);
                c.go("t2b");
              } else end_();
            }
          }
          if (p === "train" && S.t > 4.2) {
            if (vac === key) c.go("war3");
            else {
              S.third = 1;
              res = "";
              deal();
              c.go("hunt");
            }
          }
          if (dead) dead = Math.min(1, dead + f * 0.7);
          const gs = 1.12 * (1 - ease2(dead)), u = W ? clamp2(dayN / days, 0, 1) : 0;
          germ.g.visible = gs > 0.02 && p !== "train";
          const far = p === "vac" ? 1 : 0;
          germ.g.position.set(-0.4 + far * 1.3, 3.72 + Math.sin(t * 1.2) * 0.06, 0);
          germ.tick(t, gs * (p === "vac" ? 0.9 : 1));
          if (dead > 0.3 && dead - f * 0.7 <= 0.3) {
            pop(-0.4, 3.7, 1, 46, [RED, "#ffd23f", "#ffffff"], 3);
            rg.hit(-0.4, 3.7, 1, 3, "#ffe39a", 0.8);
            c.sound.pop(260, 0.15, 0.8);
          }
          C.forEach((q, i) => {
            q.g.visible = p === "hunt";
            const e = res && i === gx ? ease2(clamp2((S.f || 0) * 1.6, 0, 1)) : 0;
            if (!hold(q.it)) {
              K.at(q.it, CXI(i), 0.95, 1.2, false);
              if (e) q.it.home.set(K.wx(-2.05), 2.75 * K.sc, 1 * K.sc);
              q.it.pos.lerp(q.it.home, q.set_ ? damp(8, f) : 1);
              q.set_ = true;
            }
            q.g.scale.setScalar(K.sc * (e ? 1.15 : 1.12));
          });
          if (p === "hunt" && res) {
            C[gx].g.visible = true;
          }
          const mem = ["g2", "war2", "t2b", "t1b", "war3", "train"].includes(p) || p === "done" && S.mode === "guard", cop = W ? Math.min(9, strong ? 2 ** (dayN * 0.42) : 2 + dayN * 3) : mem ? 2 : 0;
          army.forEach((q, i) => {
            const on = W ? i < cop : p === "train" ? S.t > 1.6 && i < 2 : mem && i < 2 && (vac || p !== "train");
            q.k = clamp2((q.k || 0) + (on ? f * 2.5 : -f * 3), 0, 1);
            q.g.visible = q.k > 0.02;
            q.g.scale.setScalar(Math.max(1e-3, ease2(q.k) * 0.92));
            const a = i / 9 * 6.283 + t * 0.12;
            W || i > 1 ? q.g.position.set(-0.4 + Math.cos(a) * 2.75, 3.35 + Math.sin(a) * 1.95, 0.3) : q.g.position.set(-4.2 + i * 1.35, 1, 0.6);
          });
          const na = W ? Math.floor(70 * ease2(clamp2((u - (strong ? 0.35 : 0.08)) / 0.5, 0, 1)) * (1 - dead)) : 0;
          for (let i = 0; i < 70; i++) {
            if (i >= na) {
              anti.off(i);
              continue;
            }
            const a = i * 2.4, w = clamp2(u * 1.8 - (strong ? 0.5 : 0) - i % 7 * 0.05, 0, 1), r = mix2(2.6, 1.32 + i % 3 * 0.1, ease2(w)), an = a + t * 0.15 * (1 - w);
            anti.set(i, -0.4 + Math.cos(an) * r, 3.72 + Math.sin(an) * r, 0.4 + i % 5 * 0.08, 0.72, "#5fd0e8", Q1.setFromEuler(E1.set(0, 0, an + 1.57)));
          }
          anti.done?.();
          const T_ = W ? fever(dayN, days, strong) : 37;
          S.T = (S.T ?? 37) + (T_ - (S.T ?? 37)) * damp(4, f);
          tmp.set((S.T - 35.6) / 5);
          tl.say(`${S.T.toFixed(1)} °C`);
          day.visible = W;
          day.say(`Day ${Math.min(days, Math.floor(dayN) + 1)}`);
          vials.forEach((q, i) => {
            q.g.visible = p === "vac";
            if (!hold(q.it)) K.at(q.it, -4.7 + i * 1.65, 0.02, 1.3, true);
            q.g.scale.setScalar(K.sc * 1.05);
          });
          if (p === "train") {
            const e = S.t;
            if (e < 2.4 && Math.random() < f * 40) pop(-0.4 + (Math.random() - 0.5) * 2.4, 3.7 + (Math.random() - 0.5) * 1.6, 0.6, 1, "#ffd23f", 0.5, 0.08, 0.9, 0);
          }
          lk = K.look(-0.4, 3.4);
        }
        if (K.now === "pills") {
          if (take) {
            const was = take;
            take += f;
            if (was < 0.75 && take >= 0.75) {
              pd++;
              rg.hit(PX, PY, 0.8, 3, "#ff8a70", 0.7);
              c.sound.pop(300, 0.1, 0.9);
              if (!virus) killed = pill(L, pd);
            }
            if (take > (p === "pv" ? 3 : 1.7)) {
              take = 0;
              if (p === "p1" && pd >= 3) {
                c.chord(true, 523);
                c.go("ask");
              } else if (p === "p3" && pd >= 3) c.go("lost");
              else if (p === "p2" && !alive(L)) {
                c.chord(true, 587);
                S.w = 0.01;
                c.refresh();
              } else if (p === "pv") c.go("vend");
              else c.refresh();
            }
          }
          if (S.w && p === "p2") {
            S.w += f;
            if (S.w > 3) {
              S.w = 0;
              c.go("v1");
            }
          }
          if (p === "stop") {
            if (S.t > 2.6 && !S.re) {
              S.re = 1;
              L = regrow(L);
              L.forEach((g, i) => {
                g.born = i < 14 ? 1 : -(i / 100) * 2.4;
              });
            }
            if (S.t > 6.6) {
              S.re = 0;
              c.go("back");
            }
          }
          if (p === "vend" && S.t > 4.5) {
            const n = (S.q1 || 0) + (S.q2 || 0);
            c.addRun({ k: "pills", n });
            c.win({ pills: 1, n, stopped });
          }
          L.forEach((g, i) => {
            const [x, y] = spot(i);
            g.f = (g.f ?? 1) + ((g.dead ? 0 : 1) - (g.f ?? 1)) * damp(4, f);
            if (g.born != null && g.born < 1) g.born = Math.min(1, g.born + f * 1);
            const s = g.f * clamp2(g.born ?? 1, 0, 1);
            if (s < 0.02 || virus) {
              pR.off(i);
              return;
            }
            if (g.dead && !g.p) {
              g.p = 1;
              if (Math.random() < 0.5) pop(PX + x * 0.198, PY + y * 0.198, 0.5, 4, "#caffb0", 1, 0.05, 0.5);
            }
            pR.set(i, x * 0.198, y * 0.198, 0.1, 0.145 * s, i * 1.7 + Math.sin(t * 0.8 + i) * 0.14, g.k > 0.86 ? TOUGH : g.k > 0.6 ? "#f0b23a" : GREEN);
          });
          for (let i = L.length; i < 100; i++) pR.off(i);
          pR.done();
          vir.forEach((v, i) => {
            v.g.visible = virus;
            v.g.position.set(v.x + Math.sin(t * 0.7 + i * 2) * 0.05, v.y, 0.1);
            v.tick(t + i, 0.34);
          });
          ps.U.warm.value += ((virus ? 7 : alive(L)) / 100 * 0.22 + (virus ? 0.1 : 0) - ps.U.warm.value) * damp(3, f);
          for (let i = 0; i < 26; i++) {
            const w = clamp2((take - 0.7 - i % 9 * 0.03) / 1, 0, 1);
            if (!take || w <= 0 || w >= 1) {
              rain.off(i);
              continue;
            }
            const x = (i * 37 % 26 / 13 - 1) * 1.6;
            rain.set(i, PX + x, PY + 1.6 - w * 3 + Math.sin(w * 9 + i) * 0.08, 0.5, 0.06 * Math.sin(w * 3.14), i % 2 ? "#ff7a6a" : "#fff4e0");
          }
          rain.done?.();
          const e = ease2(clamp2(take / 0.7, 0, 1)), here = ["p1", "p2", "p3", "pv"].includes(p) && !(p === "p2" && !alive(L));
          bl.take(virus ? 0 : p === "v1" ? 0 : Math.min(7, pd + (here && !take ? 1 : 0)));
          pil.visible = here && take < 0.75;
          if (!hold(pi_)) K.at(pi_, take ? mix2(2.5, PX, e) : 2.5, take ? mix2(2.1, PY - 0.3, e) + Math.sin(e * 3.14) * 0.7 : 2.1 + Math.sin(t * 2) * 0.05, 1.4);
          pil.scale.setScalar(K.sc * 1.15);
          pn.say(virus ? "Virus" : `${alive(L)} of 100 left`);
          lk = K.look(PX, PY);
        }
        K.dim(f, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.grow ? r.n === 3 ? "Three right guesses out of three!" : `${r.n} of 3 guesses were right.` : r.guard ? r.n === 1 ? "Healthy again, with only one sick day too many!" : r.n ? `Healthy again, with ${r.n} lost days.` : "Healthy again, and not one day lost!" : r.n === 2 ? "Two good decisions. Your doctor would be proud!" : "Now you know why the last pill matters.",
      after: (r) => r.grow ? [["The shape hunt", "guard"], ["Pills for seven days", "pills"], ["Again", "grow"]] : r.guard ? [["New germs", "guard"], ["Pills for seven days", "pills"]] : [["Again", "pills"], ["The shape hunt", "guard"]],
      next: [["The shape hunt", "Which cell stops this germ?", "guard", "guard"], ["Pills for seven days", "You feel well on day three. Stop?", "pills", "pills"], ["How does it work?", "How the body remembers", "film"]],
      card: (r) => r.grow ? { big: "16.8", n: 16.8, unit: "million", label: "germs from a single one", say: `Your class guessed ${r.n} of 3 right.`, bars: [["37 °C", 24, "#d8232f"], ["20 °C", 5.6, "#e0a01e"], ["5 °C", 0, "#2f86de"]].map(([name, v, fill], i) => ({ name, v, text: [`24 times doubled`, "5 to 6 times doubled", "not doubled"][i], fill, main: !i })), ask: ASK[0] } : r.guard ? { n: r.n, unit: r.n === 1 ? "day" : "days", label: "lost by wrong tries", say: ((b) => r.n <= (b ?? 99) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("guard", true)), bars: [["First time", FIRST, RED], ["With memory cells", AGAIN, "#4fa62a"]].map(([name, v, fill], i) => ({ name, v, text: `${v} days`, fill, main: !i })), ask: ASK[1] } : { n: r.n, unit: "", label: "of 2 good decisions", say: r.stopped ? "After stopping on day 3, all new germs were tough." : "After 7 days nobody was left to multiply.", bars: [["Day 1", 54, GREEN], ["Day 3", 14, "#e0a01e"], ["Day 7", 0, TOUGH]].map(([name, v, fill], i) => ({ name, v, text: `${v} left`, fill, main: !i })), ask: ASK[2] },
      stats: () => K.now === "grow" ? [[`${Math.floor(h)} h`, "time"], [short(S.phase === "r3" ? n3 : count(37, h)), "germs"], [T3 < 0 ? "−18 °C" : ["b2", "r2", "t2"].includes(S.phase) ? "5 – 37 °C" : "37 °C", "warmth"]] : K.now === "guard" ? [[`${(S.T ?? 37).toFixed(1)} °C`, "body"], [String(bad), "wrong tries"], [String(sick + bad), "sick days"]] : [[`Day ${pd}`, "pills"], [virus ? "–" : String(alive(L)), "germs left"], [virus ? "–" : String(L.filter((g) => !g.dead && g.k > 0.86).length), "tough ones"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "grow" ? ["One germ, eight hours", `${r.n} / 3`, r.n * 33, GREEN] : r.k === "guard" ? ["The shape hunt", `+${r.n}`, 100 - r.n * 6, RED] : ["Pills for seven days", `${r.n} / 2`, r.n * 50, "#e8433a"],
      leave() {
        S.third = 0;
      },
      debug: { fit: () => pick(order.indexOf(key)), miss: () => pick(order.findIndex((k, i) => k !== key && !C[i].out)), swallow, jab: (r) => choose(r ? S.V.indexOf(key) : S.V.findIndex((v) => v !== key)), info: () => [S.phase, key, order, alive(L)] }
    };
    function end_() {
      S.third = 0;
      const n = bad + (vac === key ? 0 : FIRST - AGAIN);
      c.addRun({ k: "guard", n });
      c.win({ guard: 1, n });
    }
  }
});
export {
  battle_lab_default as default
};
