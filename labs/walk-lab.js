// app/labs/walk-lab.js
import * as T3 from "three";
import { V as V2, clamp as clamp3, mix as mix2, damp as damp2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { makeGraph } from "../core/graph.js";
import { makeDisplay } from "../core/circuit.js";
import { makeSuspect } from "../core/detective.js";

// app/core/walk.js
import * as T from "three";
import { V, clamp, mix, damp, calm } from "../core/util.js";
import { mesh, paint, box, turned, print, write, FONT } from "../core/kit.js";
import { LUM } from "../core/stage.js";
import { FBM } from "../core/blaze.js";
import { fuse } from "../core/fuse.js";
import { makeFilm } from "../core/filmkit.js";
var TAU = Math.PI * 2;
function makeLane(L2 = 8.6, n = 10) {
  const g = new T.Group(), w = 1.5;
  mesh(box(L2 + 1, 0.16, w + 0.2, 0.06), paint("#8a5a34", { roughness: 0.5 }), L2 / 2, 0.08, 0, g);
  const m = mesh(new T.PlaneGeometry(L2 + 0.8, w).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ roughness: 0.8, map: print(2048, 330, (q, W, H) => {
    q.fillStyle = "#d9633a";
    q.fillRect(0, 0, W, H);
    const X = (v) => (v / n * L2 + 0.4) / (L2 + 0.8) * W;
    q.textAlign = "center";
    q.textBaseline = "middle";
    for (let i = 0; i <= n * 2; i++) {
      const b = i % 2 === 0;
      q.fillStyle = b ? "#ffffff" : "rgba(255,255,255,.55)";
      q.fillRect(X(i / 2) - (b ? 4 : 2), 0, b ? 8 : 4, b ? H * 0.62 : H * 0.3);
      if (b) {
        q.font = `900 92px ${FONT}`;
        q.fillText(String(i / 2), X(i / 2) + (i === 0 ? 34 : i === 2 * n ? -48 : 0), H * 0.8);
      }
    }
    q.fillStyle = "#ffffff";
    q.fillRect(0, 0, W, 6);
    q.fillRect(0, H - 6, W, 6);
  }) }), L2 / 2, 0.165, 0, g);
  m.castShadow = false;
  return { g, x: (v) => v / n * L2, v: (x) => x / L2 * n };
}
function makeGhost(col = "#ffd23f") {
  const g = new T.Group(), m = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthWrite: false });
  mesh(new T.RingGeometry(0.52, 0.62, 40).rotateX(-Math.PI / 2), m, 0, 0.18, 0, g).castShadow = false;
  const c = mesh(new T.ConeGeometry(0.17, 0.3, 4).rotateX(Math.PI), m, 0, 3.25, 0, g);
  c.castShadow = false;
  return g;
}
var riverM = () => {
  const U = { t: { value: 0 }, off: { value: 0 }, lum: LUM };
  return { U, m: new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec3 o;void main(){o=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 o;uniform float t,off;uniform vec3 lum;${FBM}void main(){vec2 p=vec2(o.x-off,o.y);float a=fb(p*vec2(.9,2.6)),b=n2(p*vec2(1.6,6.)+a*2.),e=abs(o.y)/2.2;vec3 c=mix(vec3(.06,.42,.66),vec3(.20,.68,.82),a);c=mix(c,vec3(.45,.82,.80),smoothstep(.75,1.,e)*.7);c+=vec3(.8,.95,1.)*smoothstep(.70,.86,b)*.35;c+=vec3(1.)*smoothstep(.955,.985,e+.03*sin(p.x*7.)+.02*a)*.6;gl_FragColor=vec4(c*mix(lum,vec3(1.),.15),1.);
#include <colorspace_fragment>}` }) };
};
var PX = 0.074;
function makeRiver(L2 = 9.6) {
  const g = new T.Group(), H = 2.22, R = riverM(), s = new T.Group(), rnd = (i) => {
    const v = Math.sin(i * 47.3) * 43758.5;
    return v - Math.floor(v);
  };
  mesh(box(L2 + 0.3, 6.5, 0.2, 0.06), paint("#8a5a34", { roughness: 0.5 }), 0, 0, -0.16, s);
  for (const k of [-1, 1]) mesh(box(L2, 0.82, 0.14, 0.04), paint("#6fae4a", { roughness: 0.95 }), 0, k * (H + 0.42), 0, s);
  for (let i = 0; i < 26; i++) {
    const x = -L2 / 2 + 0.3 + rnd(i) * (L2 - 0.6), k = i % 2 ? 1 : -1, y = k * (H + 0.3 + rnd(i + 40) * 0.42), h = 0.22 + rnd(i + 9) * 0.2;
    if (Math.abs(x) < 0.9 && k < 0) continue;
    mesh(new T.ConeGeometry(h * 0.55, h * 1.6, 8).rotateX(Math.PI / 2), paint(["#2f7d3a", "#3d9448", "#27692f"][i % 3], { roughness: 0.9 }), x, y, 0.06 + h * 0.8, s);
  }
  g.add(fuse(s, { roughness: 0.8, clearcoat: 0 }));
  mesh(new T.PlaneGeometry(L2, H * 2), R.m, 0, 0, 0, g).castShadow = false;
  const dock = new T.Group(), post = new T.Group();
  mesh(box(0.62, 0.5, 0.12, 0.03), paint("#c98f52"), 0, 0.12, 0.06, dock);
  mesh(new T.CylinderGeometry(0.025, 0.025, 0.9, 8).rotateX(Math.PI / 2), paint("#ffffff"), 0.22, 0.28, 0.5, dock);
  mesh(box(0.42, 0.02, 0.28, 0.01), paint("#e2333f"), 0.44, 0.28, 0.82, dock);
  dock.position.set(0, H + 0.02, 0);
  g.add(dock);
  mesh(box(0.62, 0.5, 0.12, 0.03), paint("#c98f52"), 0, -H - 0.14, 0.06, post);
  g.add(post);
  return { g, H, dock, tick(f, c) {
    R.U.t.value += f;
    R.U.off.value += f * c * PX * 1;
  } };
}
function makeBoat() {
  const g = new T.Group(), s = new T.Group(), h = new T.Shape();
  h.moveTo(-0.19, -0.34);
  h.lineTo(0.19, -0.34);
  h.quadraticCurveTo(0.25, 0.12, 0, 0.46);
  h.quadraticCurveTo(-0.25, 0.12, -0.19, -0.34);
  mesh(new T.ExtrudeGeometry(h, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), paint("#e2333f", { clearcoat: 1 }), 0, 0, 0.03, s);
  mesh(box(0.24, 0.26, 0.2, 0.04), paint("#fdf8ee"), 0, -0.1, 0.28, s);
  mesh(new T.CylinderGeometry(0.045, 0.05, 0.16, 12).rotateX(Math.PI / 2), paint("#ffb52e"), 0, -0.14, 0.44, s);
  g.add(fuse(s, { roughness: 0.3, clearcoat: 1 }));
  return g;
}
function makeVec(hex) {
  const g = new T.Group(), m = new T.MeshBasicMaterial({ color: hex }), b = mesh(box(0.085, 1, 0.05, 0.01).translate(0, 0.5, 0), m, 0, 0, 0, g), h = mesh(new T.ConeGeometry(0.17, 0.32, 3).rotateY(Math.PI).scale(1, 1, 0.25).translate(0, 0.16, 0), m, 0, 1, 0, g);
  b.castShadow = h.castShadow = false;
  return { g, set(x0, y0, x1, y1, z = 0.5) {
    const l = Math.hypot(x1 - x0, y1 - y0);
    g.visible = l > 0.05;
    g.position.set(x0, y0, z);
    g.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2;
    b.scale.y = Math.max(0.01, l - 0.3);
    h.position.y = Math.max(0, l - 0.3);
  } };
}
var createWalkFilm = makeFilm([0.1, 0.09, 0.18], (d) => {
  const { put, say, fade, step, u, t, tall, seed, mix: mix3, clamp: clamp4 } = d, K = tall ? 0.72 : 1, ax = () => {
    for (let i = 0; i < 22; i++) put((-2.6 + i * 0.27) * K, -1.1, 0, 0.04, "#8f98b8", "Time");
    for (let i = 0; i < 12; i++) put(-2.6 * K, -1.1 + i * 0.27, 0, 0.04, "#8f98b8", "Place");
  }, line = (f, n, c, name, a = 0, b = 1) => {
    for (let i = 0; i < n; i++) {
      const x = mix3(a, b, i / (n - 1));
      put((-2.6 + x * 5.6) * K, -1.1 + f(x) * 2.7, 0.05, 0.075, c, name);
    }
  };
  if (step === 0) {
    ax();
    const p = u * 0.16 % 1.1;
    line((x) => 0.1 + x * 0.85, Math.ceil(clamp4(p, 0, 1) * 30) + 1, "#ff6a5a", "Fast", 0, clamp4(p, 0.01, 1));
    line((x) => 0.1 + x * 0.32, Math.ceil(clamp4(p, 0, 1) * 30) + 1, "#5fb0ff", "Slow", 0, clamp4(p, 0.01, 1));
    line(() => 0.05, Math.ceil(clamp4(p, 0, 1) * 30) + 1, "#ffd23f", "Standing still", 0, clamp4(p, 0.01, 1));
    say(0, "Steep is fast, gentle is slow, flat is a rest", 0, -1.95);
  }
  if (step === 1) {
    ax();
    line((x) => 0.1 + 0.85 * x * x, 34, "#19d38a", "Faster and faster");
    const p = (Math.sin(u * 0.7 - 1.5) + 1) / 2 * 0.8 + 0.1, y = 0.1 + 0.85 * p * p, s = 1.7 * p;
    for (let i = -6; i <= 6; i++) {
      const x = p + i * 0.025;
      put((-2.6 + x * 5.6) * K, -1.1 + (y + s * i * 0.025) * 2.7, 0.15, 0.06, "#ffffff", "Slope");
    }
    say(0, ["A curve that bends up", "the slope grows, so does the speed"], 0, -1.95);
  }
  if (step === 2) {
    ax();
    const p = clamp4(u * 0.18, 0, 1), V0 = (x) => x < 0.4 ? 0.6 : x < 0.65 ? 0.25 : 0.85;
    for (let i = 0; i < 26; i++) {
      const x = (i + 0.5) / 26;
      if (x > p) continue;
      const n = Math.round(V0(x) * 11);
      for (let j = 0; j < n; j++) put((-2.6 + x * 5.6) * K, -1.1 + (j + 0.5) / 11 * 2.7 * 0.95, 0, 0.085, x < 0.4 ? "#5fb0ff" : x < 0.65 ? "#ffd23f" : "#ff6a5a", "One piece of way");
    }
    say(0, ["Speed over time", "the area under the line is the way"], 0, -1.95);
  }
  if (step === 3) {
    const a = fade(u - 1.5, 2) * 0.6435, B = [Math.sin(-a) * 2.2, Math.cos(a) * 2.2], C0 = [1.32, 0], arrow = (x0, y0, x1, y1, c, n) => {
      for (let i = 0; i <= 14; i++) put(mix3(x0, x1, i / 14) * K, mix3(y0, y1, i / 14) - 0.95, 0.1, i === 14 ? 0.13 : 0.07, c, n);
    };
    for (let i = 0; i < 34; i++) {
      const f = (seed(i) + t * 0.1) % 1;
      put((-3.4 + f * 6.8) * K, -0.95 + seed(i + 50) * 2.4, -0.3, 0.05, "#4a9cd8", "River");
    }
    arrow(0, 0, B[0], B[1], "#ff6a5a", "The boat through the water");
    arrow(B[0], B[1], B[0] + C0[0], B[1], "#5fd0ff", "The current");
    arrow(0, 0, B[0] + C0[0], B[1], "#ffffff", "Where it really goes");
    say(0, a > 0.6 ? ["Steer against the current", "and you arrive straight across"] : ["The river carries the boat along", "the two arrows add up"], 0, -1.95);
  }
}, { zoom: 1.3 });

// app/labs/walk-physics.js
var T2 = 10;
var clamp2 = (v, a, b) => Math.max(a, Math.min(b, v));
var lerp = (P) => (t) => {
  for (let i = 1; i < P.length; i++) if (t <= P[i][0]) {
    const [a, x] = P[i - 1], [b, y] = P[i];
    return x + (y - x) * (t - a) / (b - a);
  }
  return P.at(-1)[1];
};
var r = (a, b) => Math.round((a + Math.random() * (b - a)) * 2) / 2;
var LINES = [() => {
  const a = r(1, 3), v = r(5, 6.5) / 10;
  return { say: "one steady walk", f: (t) => a + v * t, p: [[0, a], [10, a + v * 10]] };
}, () => {
  const a = r(0.5, 2), b = r(6, 8.5), d = r(2, 4), t1 = r(3, 4), t2 = r(6, 7), p = [[0, a], [t1, b], [t2, b], [10, d]];
  return { say: "forward, a rest, and back", f: lerp(p), p };
}, () => {
  const a = r(0.5, 1.5), k = 0.075;
  return { say: "faster and faster", f: (t) => a + k * t * t, p: Array.from({ length: 41 }, (_, i) => [i / 4, a + k * (i / 4) ** 2]) };
}, () => {
  const m = 5, A = r(2.5, 3.5);
  return { say: "to and fro", f: (t) => m + A * Math.sin(t * 0.75), p: Array.from({ length: 61 }, (_, i) => [i / 6, m + A * Math.sin(i / 6 * 0.75)]) };
}];
var score = (err, wide = 1.4) => clamp2(1 - Math.max(0, err - 0.12) / wide, 0, 1);
var SPEEDS = [-2, -1, 0, 1, 2];
function speedPlan() {
  for (let n = 0; n < 200; n++) {
    const S = [[0, 1]];
    let t = 0, x = 1, v = 9;
    const seg = [];
    while (t < 10) {
      const d = Math.min(10 - t, 2 + Math.floor(Math.random() * 2));
      let w;
      do
        w = SPEEDS[Math.floor(Math.random() * 5)];
      while (w === v);
      if (x + w * d < 0 || x + w * d > 10) {
        w = x > 5 ? -1 : 1;
        if (w === v) w = 0;
      }
      x += w * d;
      if (x < 0 || x > 10) break;
      seg.push([t, t + d, w]);
      v = w;
      t += d;
    }
    if (t >= 10 && new Set(seg.map((s) => s[2])).size >= 3 && seg[0][2] > 0 && 10 - seg.at(-1)[0] >= 2) {
      void S;
      return { x0: 1, seg, f: (q) => (seg.find((s) => q < s[1]) || seg.at(-1))[2], end: x, way: seg.reduce((a, s) => a + Math.abs(s[2]) * (s[1] - s[0]), 0) };
    }
  }
  return speedPlan();
}
var WIDE = 60;
var BOAT = 5;
var RIVERS = [[3, 0], [4, 0], [2, 24], [3, -18], [4, 30], [2.5, 0]];
var cross = (a, c) => {
  const vy = BOAT * Math.cos(a), t = WIDE / vy;
  return { t, x: (BOAT * Math.sin(a) + c) * t };
};
var aimFor = (c, x) => {
  let lo = -1.45, hi = 1.45;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    cross(m, c).x < x ? lo = m : hi = m;
  }
  return (lo + hi) / 2;
};

// app/labs/walk-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>A graph is a story about moving: steep means fast, flat means resting, downwards means going back.</p></div>
<div><h3>How the rounds work</h3><p><b>Walk the line:</b> a dashed line shows where the fox should be at every moment. Drag the fox along the lane, or press the speeds. The board draws your own line on top.</p><p><b>Keep the speed:</b> now the board shows speed, not place. Press the right speed at the right moment.</p><p><b>Across the river:</b> the current carries the boat along. Which way must it point to hit the landing stage?</p></div>
<div><h3>Three things to try</h3><ul><li><b>Read the first point of the line</b> before you start. That is where the fox must stand.</li><li><b>Tell the story</b> of a line in words, then walk it.</li><li><b>Count the squares</b> under the speed line. They are the metres.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Can a line in such a graph go straight up?</li><li>What is the difference between way and distance from the start?</li><li>Does the boat need more time when it steers against the current?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Tape metres on the floor, let one pupil walk and another call the seconds, and draw the points. Clear the floor of bags first. For the boat, walk across a long sheet of paper while two others pull it to the side.</p></div>
<div><h3>Where it fits</h3><p>Middle school: motion and graphs (NGSS MS-PS2-2). AP Physics 1, unit 1: kinematics, and vectors. In Georgia: grade 8 and 9, motion, relative motion, and exam section 1.</p></div>
<div><h3>What is real and what is simplified</h3><p>Lines, slopes and the triangle of speeds are exact. The fox changes his speed at once, a real one needs a moment. The current is equally strong everywhere, in a real river it is strongest in the middle.</p></div>`;
var LEARNED = ["The slope of a place line is the speed.", "The area under a speed line is the way.", "Speeds in two directions add up like arrows."];
var ASK = [
  { q: "The line in a place graph runs flat. What does the walker do?", right: "He stands still", wrong: ["He walks at a steady speed", "He is back at the start"], why: "Time goes on, but the place stays the same. That is what standing still looks like." },
  { q: "Somebody walks 2 m/s for 3 seconds, then rests for 2. How far does he get?", right: "6 metres", wrong: ["10 metres", "4 metres"], why: "Speed times time, and the rest adds nothing. It is the area under the speed line." },
  { q: "A boat points straight across, the river flows to the right. Where does it land?", right: "Further to the right", wrong: ["Straight opposite", "Further to the left"], why: "The current carries it along the whole time. Both movements happen at once." }
];
var L = 8.6;
var G0 = -L / 2;
var f1 = (x) => x.toFixed(1);
var walk_lab_default = kitLab({
  id: "walk",
  title: "Walk the graph",
  blurb: "Can you walk like this line?",
  topic: "Motion graphs, speed, vectors",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createWalkFilm, at: [8, 16, 25], end: 36, captions: [[0, "Three walkers, three lines. The faster the walker, the steeper the line."], [8, "When the speed grows, the line bends upwards. Its slope at one moment is the speed at that moment."], [16, "In a speed graph every little square is a piece of way. Add them up and you know how far it went."], [25, "Speeds are arrows. Put one behind the other, and the arrow from start to end is the real path."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T3.Group(), GW = new T3.Group(), GR = new T3.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 120, puffs: 30, drops: 60 }), W = V2(), L0 = V2(), gr = makeGraph({ w: 7.8, h: 3.9, x: [0, 10], y: [0, 10], nx: 10, ny: 5, xl: "time, s", yl: "place, m" }), lane = makeLane(L), fox = makeSuspect("fox"), ghost = makeGhost(), clock = makeDisplay(1.5, 0.5, "#ffd97a", "#2a1c08");
    group.add(B);
    B.add(GW, GR);
    gr.g.position.set(0, 0.55, -1.2);
    lane.g.position.set(G0, 0, 1.5);
    clock.g.position.set(0, 5.45, -1.1);
    fox.g.scale.setScalar(0.82);
    GW.add(gr.g, lane.g, fox.g, ghost, clock.g);
    const riv = makeRiver(), boat = makeBoat(), vb = makeVec("#ffffff"), vc = makeVec("#8fe3ff"), vr = makeVec("#ffd23f"), trail = new T3.InstancedMesh(new T3.CircleGeometry(0.045, 10), new T3.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85, depthWrite: false }), 90), M = new T3.Matrix4(), TILT = -0.62;
    trail.frustumCulled = false;
    trail.castShadow = false;
    trail.userData.fit = false;
    GR.add(riv.g);
    riv.g.add(boat, vb.g, vc.g, vr.g, trail);
    riv.g.rotation.x = TILT;
    riv.g.position.set(0, 3, 0);
    const wk = new T3.Group();
    wk.userData = { mouth: 1, hit: [0.75, 2.2] };
    const it = H.add("fox", wk, { kind: "aim", name: "Drag me", contact: false });
    it.off = V2();
    const nose = new T3.Group();
    nose.userData = { mouth: 0.4, hit: [1.1, 2] };
    const no = H.add("boat", nose, { kind: "aim", name: "Point the boat", contact: false });
    no.off = V2();
    let x = 2, xt = 2, v = 0, drag = false, ln = null, lvl = 0, sum = 0, n = 0, parts = [], sc = 1, plan = null, run = false, cur = 0, a = 0, bx = 0, by = 0, bt = 0, riv0 = [3, 0], rs = [], miss = [], tn = 0, auto = false, way = 0, hop = 0;
    const match = () => S.mode === "match", speed = () => S.mode === "speed", boatM = () => S.mode === "boat", show = () => {
      GW.visible = !boatM();
      GR.visible = boatM();
    }, setV = (q) => {
      v = q;
      drag = false;
      auto = false;
      c.sound.pop(380 + q * 70, 0.07, 1.1);
      c.refresh();
    };
    const newLine = (i) => {
      ln = LINES[i]();
      gr.axes([0, 10], [0, 10], ["time, s", "place, m"], 5);
      gr.clear();
      gr.path(ln.p, "#9a948a", 10);
      v = 0;
      auto = false;
    }, go = () => {
      sum = n = 0;
      way = 0;
      gr.clear(false);
      S.run = 0;
      c.go("run");
    }, names = ["Back fast", "Back", "Stop", "Walk", "Run"], speedBtns = () => SPEEDS.map((s, i) => [`${s > 0 ? "+" : s < 0 ? "−" : ""}${Math.abs(s)}`, () => setV(s), v === s && !drag]), head = (q) => {
      a = clamp3(q, -1.35, 1.35);
    }, setRiver = () => {
      riv0 = rs[lvl];
      a = 0;
      bx = by = 0;
      bt = 0;
      tn = 0;
      riv.dock.position.x = riv0[1] * PX;
    }, sail = () => {
      if (S.phase !== "steer") return;
      bt = 0;
      tn = 0;
      c.sound.pop(180, 0.2, 0.7);
      c.go("sail");
    };
    void names;
    return {
      first: "match",
      views: (q) => q === "boat" ? "boat" : "lane",
      modes: { match() {
        lvl = 0;
        parts = [];
        show();
        x = xt = 2;
        newLine(0);
        c.go("bet");
      }, speed() {
        lvl = 0;
        parts = [];
        show();
        c.go("plan");
      }, boat() {
        lvl = 0;
        miss = [];
        show();
        rs = [RIVERS[0], ...RIVERS.slice(1).sort(() => Math.random() - 0.5).slice(0, 2)];
        setRiver();
        c.go("bet2");
      } },
      phases: {
        bet: { step: 1, enter: () => {
          gr.clear();
          gr.path([[0, 1], [4, 8], [10, 9]], "#2f86de", 12, false);
        }, hint: "The fox walked along the lane. Look at his line. When was he fastest?", buttons: [["In the first 4 seconds", c.bet("a1", 1, "show")], ["In the last 6 seconds", c.bet("a1", 0, "show")], ["Always the same", c.bet("a1", 0, "show")]] },
        show: { step: 1, quiet: true, enter: () => {
          x = 1;
          gr.clear(false);
        }, hint: "Steep line, fast fox. Gentle line, slow fox." },
        ready: { step: () => lvl + 2, enter: () => {
          newLine(match() ? [0, 1, 2 + (Math.random() < 0.5 ? 1 : 0)][lvl] : 0);
        }, items: ["fox"], next: () => ({ key: "fox", to: { x: W.x || 0, z: 0, top: 2, r: 0.5, bottom: () => 0, label: "the lane" }, go: () => {
          xt = ln.f(0);
          auto = true;
          go();
          auto = true;
        } }), hint: () => `Walk like the dashed line: ${ln.say}. Put the fox at ${f1(ln.f(0))} m, then start.`, buttons: [["Start", go, true]], stuck: "Drag the fox, then press Start." },
        run: { step: () => match() ? lvl + 2 : 0, items: () => match() ? ["fox"] : [], next: () => match() ? { key: "fox", to: { x: 0, z: 0, top: 2, r: 0.5, bottom: () => 0, label: "the lane" }, go: () => {
          auto = true;
        } } : null, hint: () => match() ? "Drag the fox, or press a speed in metres per second." : "Press the speed that the board shows, in metres per second.", buttons: speedBtns, stuck: "Drag the fox or press a speed." },
        rated: { step: () => match() ? lvl + 2 : 0, hint: () => {
          const p = parts.at(-1);
          return match() ? `${p} % on the line. ${p >= 90 ? "Like a shadow!" : p >= 70 ? "Very close!" : p >= 45 ? "You got the story." : "Look where the line starts."}` : `${p} % at the right speed. The area says ${plan.end} m, and the fox stands at ${f1(x)} m.`;
        }, buttons: () => [["Once more", () => {
          parts.pop();
          if (match()) {
            x = xt = clamp3(x, 0, 10);
            gr.clear(false);
            v = 0;
            c.go("again");
          } else c.go("plan");
        }], [lvl < 2 ? "Next" : "To the result", () => {
          lvl++;
          if (lvl > 2) {
            lvl = 2;
            const s = Math.round(parts.reduce((q, w) => q + w, 0) / 3);
            c.addRun({ k: S.mode, n: s });
            c.win({ [S.mode]: 1, s });
          } else c.go(match() ? "ready" : "plan");
        }, true]] },
        again: { step: () => lvl + 2, items: ["fox"], next: () => ({ key: "fox", to: { x: 0, z: 0, top: 2, r: 0.5, bottom: () => 0, label: "the lane" }, go: () => {
          go();
          auto = true;
        } }), hint: () => `The same line again. It starts at ${f1(ln.f(0))} m.`, buttons: [["Start", go, true]], stuck: "Press Start." },
        plan: { enter: () => {
          plan = speedPlan();
          x = xt = plan.x0;
          v = 0;
          gr.axes([0, 10], [-3, 3], ["time, s", "speed, m/s"], 6);
          gr.clear();
          const p = [];
          plan.seg.forEach(([s, e, w]) => {
            p.push([s, w], [e, w]);
          });
          gr.path(p, "#9a948a", 12);
        }, hint: () => "Now the board shows the speed. Above the line forwards, below it backwards. Ready?", buttons: [["Start", go, true]], stuck: "Press Start." },
        bet2: { enter: () => {
          a = 0;
        }, hint: "The river is 60 m wide and flows to the right. The boat points straight at the landing stage. Where does it arrive?", buttons: [["At the landing stage", c.bet("right", 0, "drift")], ["Further right", c.bet("right", 1, "drift")], ["It never gets across", c.bet("right", 0, "drift")]] },
        drift: { quiet: true, hint: "While it crosses, the current carries it along. Now you steer." },
        steer: { enter: () => {
          bx = by = 0;
          bt = 0;
        }, items: ["boat"], next: () => ({ key: "boat", to: { x: 0, z: 0, top: 2, r: 0.5, bottom: () => 0, label: "the right direction" }, go: () => {
          S.to = aimFor(...riv0);
        } }), hint: () => `River ${lvl + 1} of 3. Current ${riv0[0]} m/s, boat ${BOAT} m/s. ${riv0[1] ? `The stage is ${Math.abs(riv0[1])} m to the ${riv0[1] > 0 ? "right" : "left"}.` : "The stage is straight across."} Point the boat!`, buttons: () => [["◀", () => head(a - 0.035), "aid"], ["▶", () => head(a + 0.035), "aid"], ["Cast off!", sail, true]], stuck: "Turn the boat, then cast off." },
        sail: { quiet: true, hint: "Off it goes!" },
        landed: { quiet: true, hint: () => {
          const m = miss.at(-1);
          return m < 1.5 ? "Exactly at the stage!" : `${f1(m)} m beside it. The perfect direction is ${Math.round(Math.abs(aimFor(...riv0)) * 57.3)}° to the ${aimFor(...riv0) < 0 ? "left" : "right"}.`;
        } }
      },
      onAim(i, p) {
        if (i.key === "boat") {
          if (S.phase !== "steer") return;
          B.localToWorld(W.set(0, 0, 0));
          riv.g.localToWorld(W.set(bx * PX, -riv.H + 0.1, 0));
          const dx = p.x - W.x, dy = Math.max(0.12, (p.y - W.y) / Math.cos(TILT));
          head(Math.atan2(dx, dy));
          return;
        }
        if (!["ready", "run", "again"].includes(S.phase) || !match()) return;
        xt = clamp3(lane.v((p.x - B.position.x) / sc - G0), 0, 10);
        drag = true;
        auto = false;
      },
      onShoot() {
      },
      onTap() {
      },
      layout(q) {
        sc = q ? 0.6 : 1;
        B.scale.setScalar(sc);
        B.position.set(q ? 0 : boatM() ? -1.6 : -1.7, 0, q ? -0.3 : 0);
        Object.values(H.items).forEach((i) => {
          i.model.scale.setScalar(sc);
          i.hit.scale.setScalar(sc);
        });
        return { items: { fox: [B.position.x, 1.5 * sc, 0], boat: [B.position.x, 0.8, 1.2 * sc] }, elephant: q ? [0.36, 2.2, 5.6, -0.4] : [1, 6.3, 0.1, -0.62], frame: { tall: q ? 5.6 : 6.4, wide: q ? 6.6 : 14.8, lift: q ? 2.2 : 2.8, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        if (!boatM()) {
          const was = x;
          if (p === "show") {
            const q = S.t * 1.4;
            x = q < 4 ? 1 + q / 4 * 7 : 8 + Math.min(1, (q - 4) / 6);
            gr.add(Math.min(q, 10), x);
            if (q > 10.6) {
              S.ln = 0;
              c.go("ready");
            }
          } else if (p === "run") {
            S.run += f;
            const q = Math.min(T2, S.run);
            if (match()) {
              if (auto) {
                x += clamp3(ln.f(q) - x, -3.5 * f, 3.5 * f);
              } else if (drag) x += clamp3((xt - x) * 9, -4, 4) * f;
              else x = clamp3(x + v * f, 0, 10);
              const e = Math.abs(x - ln.f(q));
              sum += score(e) * f;
              n += f;
              gr.add(q, x, e < 0.45 ? 2 : 0);
              S.err = e;
            } else {
              if (auto) v = plan.f(q);
              x = clamp3(x + v * f, 0, 10);
              way += Math.abs(v) * f;
              const w = plan.f(q), w2 = plan.f(Math.max(0, q - 0.55)), e = Math.min(Math.abs(v - w), Math.abs(v - w2));
              sum += (e < 0.3 ? 1 : 0) * f;
              n += f;
              gr.add(q, v, e < 0.3 ? 2 : 0);
              S.err = e;
            }
            if (S.run >= T2) {
              v = 0;
              auto = false;
              drag = false;
              const r2 = Math.round(sum / n * 100);
              parts.push(r2);
              if (r2 >= 70) {
                c.chord(true, 523 + lvl * 60);
                B.localToWorld(W.set(G0 + lane.x(x), 2.6, 1.6));
                fx.spark(W.x, W.y, W.z, 60, 3, "#ffd34d");
              } else c.sound.pop(300, 0.1, 0.8);
              c.go("rated");
            }
            if (Math.floor(S.run) !== S.sec) {
              S.sec = Math.floor(S.run);
              c.sound.pop(900, 0.03, 2);
            }
          } else if (p === "ready" || p === "again") {
            if (auto || drag) x += clamp3((xt - x) * 9, -6, 6) * f;
          }
          const sp = (x - was) / f;
          hop += Math.abs(sp) * f * 5.2;
          fox.g.position.set(G0 + lane.x(x), 0.17 + Math.abs(Math.sin(hop)) * Math.min(0.22, Math.abs(sp) * 0.16), 1.55);
          const face = Math.abs(sp) > 0.12 ? Math.sign(sp) * 1.15 : 0;
          fox.g.rotation.y += (face - fox.g.rotation.y) * damp2(9, f);
          if (Math.abs(sp) > 1.6 && Math.random() < f * 16) {
            fox.g.getWorldPosition(W);
            fx.steam(W.x - Math.sign(sp) * 0.3, W.y + 0.1, W.z, 1, 0.22, 0.4, "#f2d9b8", 0.3);
          }
          it.home.set(B.position.x + (G0 + lane.x(x)) * sc, 0.1, 1.5 * sc);
          const target = match() && ln && ["ready", "again", "run"].includes(p) ? ln.f(p === "run" ? Math.min(T2, S.run) : 0) : null;
          ghost.visible = target !== null;
          if (target !== null) {
            ghost.position.set(G0 + lane.x(target), 0, 1.5);
            ghost.scale.setScalar(0.9 + Math.sin(t * 6) * 0.05);
          }
          clock.say(`${p === "run" ? f1(Math.min(T2, S.run)) : p === "rated" || p === "done" ? "10.0" : "0.0"} s`);
          gr.tick();
        } else {
          riv.tick(f, riv0[0]);
          const [cw] = riv0;
          if (S.to !== void 0 && p === "steer") {
            a += clamp3(S.to - a, -f * 1.2, f * 1.2);
            if (Math.abs(S.to - a) < 2e-3) {
              a = S.to;
              S.to = void 0;
              sail();
            }
          } else S.to = void 0;
          const fast = 6;
          if (p === "drift" || p === "sail") {
            const R = cross(a, cw);
            bt = Math.min(R.t, bt + f * fast);
            by = BOAT * Math.cos(a) * bt;
            bx = (BOAT * Math.sin(a) + cw) * bt;
            if (Math.floor(bt * 2) > tn && tn < 90) tn = Math.floor(bt * 2);
            if (Math.random() < f * 12) {
              riv.g.localToWorld(W.set(bx * PX, -riv.H + by * PX - 0.2, 0.1));
              fx.splash(W.x, W.y, W.z, 1, 0.8);
            }
            if (bt >= R.t && !S.arr) {
              S.arr = 1;
              S.at = S.t;
              const m = Math.abs(R.x - riv0[1]);
              if (p === "sail") {
                miss.push(m);
                riv.g.localToWorld(W.set(bx * PX, riv.H, 0.5));
                if (m < 1.5) {
                  c.chord(true, 587);
                  fx.spark(W.x, W.y, W.z, 70, 3, "#ffd34d");
                } else c.sound.pop(200, 0.16, 0.7);
                c.go("landed");
              } else c.sound.pop(260, 0.12, 0.8);
            }
            if (p === "drift" && S.arr && S.t > S.at + 2.6) {
              S.arr = 0;
              c.go("steer");
              tn = 0;
            }
          }
          if (p === "steer") S.arr = 0;
          if (p === "landed" && S.t > 3.2) {
            S.arr = 0;
            if (lvl < 2) {
              lvl++;
              setRiver();
              c.go("steer");
            } else {
              const m = miss.reduce((q, w) => q + w, 0);
              c.addRun({ k: "boat", n: Math.round(m * 10) / 10 });
              c.win({ boat: 1, m });
            }
          }
          const px = bx * PX, py = -riv.H + by * PX, k = 0.34;
          boat.position.set(px, py + 0.04, 0.1 + Math.sin(t * 3) * 0.015);
          boat.rotation.z = -a;
          const bxv = px + Math.sin(a) * BOAT * k, byv = py + Math.cos(a) * BOAT * k, arrows = p !== "landed" && p !== "done";
          vb.g.visible = vc.g.visible = vr.g.visible = arrows;
          if (arrows) {
            vb.set(px, py, bxv, byv, 0.55);
            vc.set(bxv, byv, bxv + cw * k, byv, 0.55);
            if (lvl === 0 || p !== "steer") vr.set(px, py, bxv + cw * k, byv, 0.5);
            else vr.g.visible = false;
          }
          for (let i = 0; i < 90; i++) {
            const u = i / 2, on = i < tn;
            M.makeScale(on ? 1 : 0, on ? 1 : 0, 1).setPosition((BOAT * Math.sin(a) + cw) * u * PX, -riv.H + BOAT * Math.cos(a) * u * PX, 0.03);
            trail.setMatrixAt(i, M);
          }
          trail.instanceMatrix.needsUpdate = true;
          riv.g.localToWorld(W.set(px, py + 0.5, 0.2));
          no.home.set(W.x, W.y - 1 * sc, W.z);
          c.sound.hiss(8e-3, 500);
        }
        stage.dim += (0.04 - stage.dim) * damp2(5, f);
        L0.set(boatM() ? B.position.x : B.position.x + (G0 + lane.x(x)) * sc, 2 * sc, 1.5);
        return { look: p === "done" ? null : L0, wow: p === "run" ? 0.3 : 0 };
      },
      over: (r2) => r2.match ? r2.s >= 85 ? `${r2.s} %. You walk like a line!` : `${r2.s} % on the line.` : r2.speed ? `${r2.s} % at the right speed.` : r2.m < 4 ? "Three rivers, three landings!" : `${f1(r2.m)} m beside, all together.`,
      after: (r2) => r2.match ? [["Keep the speed", "speed"], ["Across the river", "boat"]] : r2.speed ? [["New speeds", "speed"], ["Across the river", "boat"]] : [["Other rivers", "boat"], ["Walk the line", "match"]],
      next: [["Keep the speed", "A speed graph to obey", "speed", "speed"], ["Across the river", "Steer against the current", "boat", "boat"], ["What does a line tell?", "Slope, area, arrows", "film"]],
      card: (r2) => r2.match || r2.speed ? { n: r2.s, unit: "%", label: r2.match ? "on the line, three walks" : "at the right speed, three runs", say: r2.s >= 85 ? "You can read graphs with your feet." : "Read the story first, then walk it.", bars: parts.map((q, i) => ({ name: `Round ${i + 1}`, v: q, text: `${q} %`, fill: ["#2f86de", "#ff9a3c", "#1f9d61"][i], main: q === Math.max(...parts) })), ask: ASK[r2.match ? 0 : 1] } : { big: `${f1(r2.m)} m`, n: r2.m, unit: "m", label: "beside the stage, three rivers", say: S.right ? "You knew that the current carries it along." : "The arrow of the current has to be cancelled first.", bars: miss.map((q, i) => ({ name: `Current ${rs[i][0]} m/s`, v: Math.max(q, 0.3), text: `${f1(q)} m`, fill: "#3f9be0", main: !i })), ask: ASK[2] },
      stats: () => boatM() ? [[`${Math.round(Math.abs(a) * 57.3)}°`, a < -0.01 ? "to the left" : a > 0.01 ? "to the right" : "straight"], [`${riv0[0]} m/s`, "current"], [`${f1(bt)} s`, "on the way"]] : [[`${f1(x)} m`, "place"], [match() ? ln && S.phase === "run" ? `${f1(S.err || 0)} m` : "–" : `${v < 0 ? "−" : ""}${Math.abs(v)} m/s`, match() ? "off the line" : "speed"], [n ? `${Math.round(sum / n * 100)} %` : "–", "hit"]],
      chartEmpty: "Every walk and every crossing lands here.",
      row: (r2) => r2.k === "match" ? ["Walk the line", `${r2.n} %`, r2.n, "#2f86de"] : r2.k === "speed" ? ["Keep the speed", `${r2.n} %`, r2.n, "#ff9a3c"] : ["Across the river", `${f1(r2.n)} m`, Math.max(5, 100 - r2.n * 3), "#3f9be0"],
      debug: { goRun: go, auto: () => {
        auto = true;
      }, setx: (q) => {
        x = xt = q;
      }, need: () => ln.f(0), perfect: () => {
        S.to = aimFor(...riv0);
      }, setV }
    };
  }
});
export {
  walk_lab_default as default
};
