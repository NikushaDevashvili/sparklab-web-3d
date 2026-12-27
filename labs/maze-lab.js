// app/labs/maze-lab.js
import * as T from "three";
import { V, clamp, mix, damp, ease } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh, box, paint } from "../core/kit.js";
import { label } from "../core/rice.js";
import { makeSuspect } from "../core/detective.js";
import { makeBench, makeBeams, makeLaser, makeMirrorBar, makeCrystal, makeGlassShape, half, fibre, makeLens, makeEye, makeView, createMazeFilm } from "../core/optics.js";

// app/labs/maze-physics.js
var N = { glass: 1.5, water: 1.333, diamond: 2.417 };
var crit = (n) => Math.asin(1 / n) * 180 / Math.PI;
var dot = (a, b, c, d) => a * c + b * d;
var cut = (ox, oy, dx, dy, x1, y1, x2, y2) => {
  const ex = x2 - x1, ey = y2 - y1, D2 = dx * ey - dy * ex;
  if (Math.abs(D2) < 1e-9) return null;
  const t = ((x1 - ox) * ey - (y1 - oy) * ex) / D2, s = ((x1 - ox) * dy - (y1 - oy) * dx) / D2;
  return t > 1e-6 && s >= 0 && s <= 1 ? { t, s } : null;
};
function refract(dx, dy, nx, ny, n1, n2) {
  const r = n1 / n2, c = -dot(dx, dy, nx, ny), k = 1 - r * r * (1 - c * c);
  if (k < 0) return null;
  const q = r * c - Math.sqrt(k);
  return [r * dx + q * nx, r * dy + q * ny];
}
function trace(o, d, things, { max = 24, far = 14, box: box2 } = {}) {
  let [x, y] = o, [dx, dy] = d;
  const pts = [[x, y]], hits = [];
  let inside = null;
  for (let i = 0; i < max; i++) {
    let best = null;
    const take = (t2, f) => {
      if (t2 < (best?.t ?? far)) best = { t: t2, ...f };
    };
    for (const q of things) {
      if (q.k === "mirror") {
        const c = Math.cos(q.a) * q.l / 2, s = Math.sin(q.a) * q.l / 2, h = cut(x, y, dx, dy, q.x - c, q.y - s, q.x + c, q.y + s);
        if (h) take(h.t, { q, nx: -Math.sin(q.a), ny: Math.cos(q.a) });
      } else if (q.k === "wall") {
        const h = cut(x, y, dx, dy, q.x1, q.y1, q.x2, q.y2);
        if (h) take(h.t, { q });
      } else if (q.k === "glass") q.p.forEach((a, j) => {
        const b = q.p[(j + 1) % q.p.length], h = cut(x, y, dx, dy, a[0], a[1], b[0], b[1]);
        if (!h) return;
        let nx2 = b[1] - a[1], ny2 = a[0] - b[0];
        if (q.round?.(j)) {
          const [cx, cy] = q.round(j);
          nx2 = x + dx * h.t - cx;
          ny2 = y + dy * h.t - cy;
        }
        const l2 = Math.hypot(nx2, ny2);
        take(h.t, { q, nx: nx2 / l2, ny: ny2 / l2 });
      });
    }
    if (box2) for (const [a, b] of [[box2[0], "x"], [box2[2], "x"], [box2[1], "y"], [box2[3], "y"]]) {
      const v = b === "x" ? dx : dy, t2 = (a - (b === "x" ? x : y)) / v;
      if (t2 > 1e-6 && t2 < (best?.t ?? far)) best = { t: t2, end: true };
    }
    const t = best?.t ?? far;
    for (const q of things) if (q.k === "goal") {
      const u = Math.max(0, Math.min(t, dot(q.x - x, q.y - y, dx, dy)));
      if (Math.hypot(x + dx * u - q.x, y + dy * u - q.y) < q.r) hits.push(q);
    }
    x += dx * t;
    y += dy * t;
    pts.push([x, y]);
    if (!best || best.end || best.q.k === "wall") break;
    let { nx, ny } = best;
    if (dot(dx, dy, nx, ny) > 0) {
      nx = -nx;
      ny = -ny;
    }
    if (best.q.k === "glass") {
      const n1 = inside ? inside.n : 1, n2 = inside ? 1 : best.q.n, r = refract(dx, dy, nx, ny, n1, n2);
      if (r) {
        [dx, dy] = r;
        inside = inside ? null : best.q;
      } else {
        const c = 2 * dot(dx, dy, nx, ny);
        dx -= c * nx;
        dy -= c * ny;
      }
    } else {
      const c = 2 * dot(dx, dy, nx, ny);
      dx -= c * nx;
      dy -= c * ny;
    }
    const l = Math.hypot(dx, dy);
    dx /= l;
    dy /= l;
    x += dx * 1e-5;
    y += dy * 1e-5;
  }
  return { pts, hits, dir: [dx, dy], inside };
}
var BOX = [-4.7, 0.75, 4.7, 5.3];
var ML = 1.05;
var gap = (p, a, b) => {
  const ex = b[0] - a[0], ey = b[1] - a[1], u = Math.max(0, Math.min(1, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ey) / (ex * ex + ey * ey)));
  return Math.hypot(p[0] - a[0] - ex * u, p[1] - a[1] - ey * u);
};
function puzzle(k, rnd = Math.random) {
  for (let tries = 0; tries < 4e3; tries++) {
    const P = [[-4.5, 1.2 + rnd() * 3.6]];
    P.push([-1.2 + rnd() * 4.9, P[0][1]]);
    let ok = P[1][0] - P[0][0] > 2;
    for (let i = 1; i <= k && ok; i++) {
      let q = null;
      for (let j = 0; j < 40 && !q; j++) {
        const c = [-3.7 + rnd() * 7.4, 1.3 + rnd() * 3.5], a = P[i], b = P[i - 1], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - a[0], c[1] - a[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), cs = (u[0] * v[0] + u[1] * v[1]) / lu / lv;
        if (lv < 2.1 || cs > 0.82 || cs < -0.55) continue;
        let far = true;
        for (let m = 0; m < i; m++) if (gap(c, P[m], P[m + 1]) < 0.95) far = false;
        for (let m = 0; m < i; m++) if (gap(P[m], a, c) < 0.95 && m < i) far = false;
        if (far) q = c;
      }
      if (!q) ok = false;
      else P.push(q);
    }
    if (!ok) continue;
    const mirrors = [];
    for (let i = 1; i <= k; i++) {
      const a = Math.atan2(P[i - 1][1] - P[i][1], P[i - 1][0] - P[i][0]), b = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]);
      let m = Math.sin(a) + Math.sin(b), n = Math.cos(a) + Math.cos(b);
      mirrors.push({ k: "mirror", x: P[i][0], y: P[i][1], l: ML, a: Math.atan2(m, n) - Math.PI / 2 });
    }
    const goals = [];
    for (let i = 1; i <= k; i++) {
      const f = i === k ? 1 : 0.5;
      goals.push({ k: "goal", r: 0.26, x: P[i][0] + (P[i + 1][0] - P[i][0]) * f, y: P[i][1] + (P[i + 1][1] - P[i][1]) * f });
    }
    const r = trace(P[0], [1, 0], [...mirrors, ...goals], { box: BOX });
    if (new Set(r.hits).size === goals.length) return { from: P[0], mirrors, goals, sol: mirrors.map((m) => m.a) };
  }
  return null;
}
var PATIENTS = [{ id: "mouse", e: 3, far: 1, say: "The mouse cannot read the board far away." }, { id: "bear", e: -2.5, far: 0, say: "The bear cannot read a book close up." }, { id: "fox", e: 1.5, far: 1, say: "The fox sees far things a little blurred." }, { id: "rabbit", e: -4, far: 0, say: "The rabbit cannot see things close up." }, { id: "mouse", e: 5, far: 1, say: "The mouse sees far things very blurred." }];

// app/labs/maze-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Light runs straight. A mirror sends it back at the same angle, glass bends it, and a lens gathers it in one point.</p></div>
<div><h3>How the rounds work</h3><p><b>Mirror maze:</b> turn the mirrors until one beam lights every crystal. Each puzzle is new, and each can be solved.</p><p><b>Trapped light:</b> turn the lamp until no light leaves the glass any more. Find this edge for glass, water and diamond.</p><p><b>Glasses, please:</b> three animals see badly. Try lenses until their picture is sharp.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Drag a mirror round</b>, or press it for 5 degrees. The two buttons turn the mirror you used last.</li><li><b>Compare diamond and water.</b> Diamond lets light out only when it comes almost straight. That is why it sparkles.</li><li><b>Watch where the rays meet:</b> before the net, on it, or behind it.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does a straw in a glass of water look broken?</li><li>How does the internet travel through a thread of glass?</li><li>Which glasses does a short-sighted person need, and why?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>A torch with a narrow slit, small mirrors and a glass of water are enough. Laser pointers can damage eyes for ever: only class 1 or 2, only for the teacher, never at eye height. Never look into the sun, with a lens least of all.</p></div>
<div><h3>Where it fits</h3><p>Middle school: waves and light (NGSS MS-PS4-2). AP Physics 2, unit 13: geometric optics. In Georgia: grade 9, light phenomena, and exam section 11.</p></div>
<div><h3>What is real and what is simplified</h3><p>All rays are calculated: the mirror law, Snell’s law with 1.50 for glass, 1.33 for water and 2.42 for diamond. A little light is always reflected at glass, we leave that out. In the eye the shift of the focus is drawn six times too large, otherwise nobody would see it.</p></div>`;
var LEARNED = ["A mirror sends light back at the same angle.", "Light that hits the edge of glass too flat cannot get out.", "Glasses move the focus onto the net at the back of the eye."];
var ASK = [
  { q: "Light hits a mirror at 20 degrees to the upright line. How does it leave?", right: "At 20 degrees", wrong: ["At 40 degrees", "At 70 degrees"], why: "In and out are always equal, on the two sides of the line that stands upright on the mirror." },
  { q: "Why does light stay inside a thread of glass?", right: "It hits the side too flat to get out", wrong: ["The thread is painted black", "Light cannot leave glass"], why: "Beyond 41.8 degrees glass throws all the light back. It bounces on, even round corners." },
  { q: "A short-sighted eye brings far things together too early. Which lens helps?", right: "One that is thin in the middle", wrong: ["One that is thick in the middle", "A flat piece of glass"], why: "It spreads the rays a little first. Then they meet further back, exactly on the net." }
];
var MATS = [["glass", "Glass"], ["water", "Water"], ["diamond", "Diamond"]];
var D = 180 / Math.PI;
var C0 = [0, 3.1];
var maze_lab_default = kitLab({
  id: "maze",
  title: "Laser maze",
  blurb: "One beam, five mirrors, no mercy.",
  topic: "Mirrors, lenses, the eye",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createMazeFilm, at: [8, 17, 27], end: 36, captions: [[0, "The mirror law: the angle in and the angle out are the same."], [8, "Light is slower in glass. One side of the beam brakes first, and so the beam turns."], [17, "From glass to air it bends away. Beyond a certain angle it does not get out at all."], [27, "A lens is thick in the middle and bends the outer rays the most. All of them meet in one point."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 150, puffs: 4, drops: 4 }), W = V(), L0 = V(), beams = makeBeams(70), laser = makeLaser(), cr = [...Array(6)].map(() => makeCrystal()), bench = makeBench(), GM = new T.Group(), GG = new T.Group(), GE = new T.Group(), GP = new T.Group();
    group.add(B);
    B.add(bench, beams.g, laser, GM, GG, GE, GP);
    cr.forEach((q) => {
      q.g.visible = false;
      GM.add(q.g);
    });
    const ms = [...Array(5)].map((_, i) => {
      const it = H.add("m" + i, makeMirrorBar(ML), { kind: "turn", name: "Mirror", contact: false, quiet: i > 0 });
      it.cy = 0;
      return it;
    }), demo = makeMirrorBar(3.4), arcs = [0, 1].map(() => {
      const l = label(0.5, 340, 84);
      GP.add(l);
      return l;
    });
    demo.userData.ring.visible = false;
    GP.add(demo);
    demo.position.set(C0[0], 1.5, 0);
    const up = mesh(box(0.03, 2.6, 0.02, 5e-3), new T.MeshBasicMaterial({ color: "#ffd98a" }), C0[0], 2.8, 0, GP);
    up.castShadow = false;
    const slabP = [[-0.9, 1.1], [1.1, 1.1], [1.1, 5], [-0.9, 5]], slab = makeGlassShape(slabP), hp = half(1.55).map(([x, y]) => [x, C0[1] - y]), dome = {}, fp = fibre([[-4.4, 1.5], [-2.6, 1.7], [-1.5, 2.9], [-0.6, 4.2], [1, 4.5], [2.2, 3.4], [3.2, 2.1], [4.6, 1.7]], 0.26), fib = makeGlassShape(fp, 0.3), nrm = mesh(box(0.03, 3.6, 0.02, 5e-3), new T.MeshBasicMaterial({ color: "#ffd98a" }), C0[0], C0[1], -0.1, GG);
    nrm.castShadow = false;
    for (const [k] of MATS) {
      dome[k] = makeGlassShape(hp);
      dome[k].material.uniforms.c.value.set({ glass: "#a9e4ff", water: "#4fb8f0", diamond: "#f2ecff" }[k]);
      GG.add(dome[k]);
    }
    GG.add(slab, fib);
    const sg = new T.Group();
    sg.userData = { mouth: 0.5, hit: [2.3, 3.4] };
    const src = H.add("lamp", sg, { kind: "turn", name: "Turn the lamp", contact: false });
    src.cy = 0;
    const aL = label(0.5, 340, 84), aR = label(0.5, 340, 84);
    GG.add(aL, aR);
    const eye = makeEye(), gl = makeLens(0.24, 1.9), view = makeView(), animals = {}, EX = 1.35, GXx = -1.55;
    eye.g.position.set(EX, 3, 0);
    gl.g.position.set(GXx, 3, 0.02);
    view.g.position.set(3.75, 3.95, 0.1);
    GE.add(eye.g, gl.g, view.g);
    for (const k of ["mouse", "bear", "fox", "rabbit"]) {
      const a = makeSuspect(k);
      animals[k] = a;
      a.g.visible = false;
      B.add(a.g);
    }
    let pz = null, ang = [], last = 0, lvl = 0, plan = [1, 2, 3], solved = 0, hold = 0, time = 0, sc = 1, th = 20, mi = 0, off = 0, errs = [], pats = [], pi = 0, G = 0, wrong = 0, glide = null, demoA = 0.5;
    const mir = () => S.mode === "mirrors" || S.mode === "maze", glass = () => S.mode === "glass", lens = () => S.mode === "lens", wx = (x) => B.position.x + x * sc, mw = (x, y, z = 0.4) => B.localToWorld(W.set(x, y, z));
    const show = (k) => {
      GM.visible = k === "maze";
      GP.visible = k === "demo";
      GG.visible = k === "slab" || k === "dome" || k === "fibre";
      slab.visible = k === "slab";
      fib.visible = k === "fibre";
      for (const [m] of MATS) dome[m].visible = k === "dome" && MATS[mi][0] === m;
      nrm.visible = k === "dome";
      aL.visible = aR.visible = k === "dome";
      GE.visible = k === "eye";
      laser.visible = k !== "eye";
      S.k = k;
      for (const a in animals) animals[a].g.visible = k === "eye" && pats[pi]?.id === a;
    }, fresh = (k) => {
      pz = puzzle(k);
      ang = pz.sol.map((a) => a + (Math.random() < 0.5 ? -1 : 1) * (5 + Math.floor(Math.random() * 9)) * 5 / D);
      last = 0;
      solved = 0;
      hold = 0;
      glide = null;
      cr.forEach((q, i) => {
        const o = pz.goals[i];
        q.g.visible = !!o;
        if (o) q.g.position.set(o.x, o.y, 0);
      });
      place();
    }, place = () => {
      H.layout(row());
    }, row = () => {
      const o = {};
      ms.forEach((_, i) => {
        const m = pz?.mirrors[i];
        o["m" + i] = m ? [wx(m.x), 0, m.y * sc] : [wx(0), 0, 3 * sc];
      });
      o.lamp = [wx(C0[0]), 0, C0[1] * sc];
      return o;
    }, twist = (i, d) => {
      ang[i] += d;
      last = i;
      glide = null;
    }, press = (d) => {
      twist(last, d * 5 / D);
      c.sound.pop(520 + d * 60, 0.06, 1.2);
    }, aimAt = (d) => {
      th = clamp(th + d, 0, 82);
    };
    const edge = () => {
      const w = crit(N[MATS[mi][0]]), e = Math.abs(th - w);
      errs.push(e);
      S.e = e;
      S.w = w;
      c.sound.pop(520, 0.1, 1.2);
      if (e < 1) {
        c.chord(true, 587);
        mw(C0[0], C0[1]);
        fx.spark(W.x, W.y, W.z, 50, 3, "#8fffc4");
      }
      c.go("edge2");
    }, fit = () => {
      const p = pats[pi], e = Math.abs(p.e + G);
      errs.push(e);
      S.e = e;
      if (e < 0.3) {
        c.chord(true, 587);
        mw(3.75, 3.95);
        fx.spark(W.x, W.y, W.z, 60, 3, "#ffd34d");
      } else c.sound.pop(260, 0.12, 0.8);
      c.go("fit2");
    }, dio = (d) => {
      G = clamp(G + d, -7, 7);
      c.sound.pop(440 + G * 30, 0.07, 1.2);
      c.refresh();
    };
    return {
      first: "mirrors",
      views: (q) => q === "maze" ? "mirrors" : q,
      modes: { mirrors() {
        plan = [1, 2, 3];
        lvl = 0;
        time = 0;
        demoA = 0.6;
        pz = puzzle(1);
        ang = [...pz.sol];
        show("demo");
        c.go("bet1");
      }, maze() {
        plan = [3, 4, 4, 5, 5];
        lvl = 0;
        time = 0;
        fresh(plan[0]);
        show("maze");
        c.go("play");
      }, glass() {
        errs = [];
        mi = 0;
        show("slab");
        c.go("betG");
      }, lens() {
        errs = [];
        pi = 0;
        G = 0;
        pats = [...PATIENTS].sort(() => Math.random() - 0.5).filter((p, i, a) => a.findIndex((q) => q.id === p.id) === i).slice(0, 3);
        show("eye");
        c.go("fit");
      } },
      phases: {
        bet1: { step: 1, hint: "A beam comes in at 35 degrees to the yellow line. At which angle does it leave the mirror?", buttons: [["35 degrees", c.bet("a1", 1, "show1")], ["55 degrees", c.bet("a1", 0, "show1")], ["Straight up", c.bet("a1", 0, "show1")]] },
        show1: { step: 1, quiet: true, hint: "In and out are always the same. Now use it!" },
        play: { step: () => lvl + 2, items: () => pz.mirrors.map((_, i) => "m" + i), next: () => {
          const i = pz.sol.findIndex((s, i2) => Math.abs(Math.sin(ang[i2] - s)) > 0.01);
          return i < 0 ? null : { key: "m" + i, to: { x: ms[i].home.x, z: 0, top: ms[i].home.y + 0.6, r: 0.5, bottom: () => 0, label: "this mirror" }, go: () => {
            glide = { i, a: pz.sol[i] };
            last = i;
          } };
        }, hint: () => {
          const n = pz.goals.length, l = S.mode === "maze" ? `Maze ${lvl + 1} of ${plan.length}. ` : "";
          return n === 1 ? "Turn the mirror until the beam lights the crystal." : `${l}Light all ${n} crystals with one beam.`;
        }, buttons: [["◀ Turn", () => press(1), "aid"], ["Turn ▶", () => press(-1), "aid"]], stuck: "Turn a mirror." },
        lit: { quiet: true, items: () => pz.mirrors.map((_, i) => "m" + i), step: () => lvl + 2, hint: () => ["Bright!", "Beautiful!", "What a path!", "Masterly!"][lvl % 4] },
        betG: { hint: "A beam falls at a slant onto a thick block of glass. What does it do inside?", buttons: [["It turns towards the upright line", c.bet("a3", 1, "slab")], ["It turns away from it", c.bet("a3", 0, "slab")], ["It goes straight on", c.bet("a3", 0, "slab")]] },
        slab: { quiet: true, hint: "In glass, light is slower, and the beam gets steeper. Behind the block it goes on in its old direction." },
        edge: { enter: () => {
          th = 15;
          show("dome");
        }, items: ["lamp"], next: () => ({ key: "lamp", to: { x: src.home.x, z: 0, top: src.home.y, r: 0.8, bottom: () => 0, label: "the lamp" }, go: () => {
          S.to = crit(N[MATS[mi][0]]);
        } }), hint: () => `${MATS[mi][1]}: from which angle on does no light get out? Turn the lamp, then press.`, buttons: [["◀", () => aimAt(1), "aid"], ["▶", () => aimAt(-1), "aid"], ["This is the edge!", edge, true]], stuck: "Turn the lamp." },
        edge2: { quiet: true, hint: () => `The edge is at ${S.w.toFixed(1)} degrees. You were ${S.e.toFixed(1)} off.` },
        fibre: { quiet: true, enter: () => show("fibre"), hint: "And here is what it is good for: light that is trapped in a thread of glass follows every bend. So the internet comes to your school." },
        fit: { enter: () => {
          G = 0;
          view.kind(pats[pi].far ? 0 : 1);
          show("eye");
        }, items: [], hint: () => `${pats[pi].say} Bring the rays together on the red net.`, buttons: () => [["− Thinner middle", () => dio(-0.5)], ["+ Thicker middle", () => dio(0.5)], ["These glasses!", fit, true]], stuck: "Try the lenses." },
        fit2: { quiet: true, hint: () => S.e < 0.3 ? "Sharp! What a happy customer." : S.e < 1.1 ? `Almost. Half a step more: ${f1(-pats[pi].e)} would be perfect.` : `Still blurred. The right glasses are ${f1(-pats[pi].e)}.` },
        done: { items: () => S.k === "maze" ? pz.mirrors.map((_, i) => "m" + i) : [] }
      },
      onTurn(i, d, auto) {
        if (i.key === "lamp") {
          if (S.phase === "edge") aimAt(auto ? 2 : -d * D);
          return;
        }
        const k = +i.key[1];
        if (S.phase !== "play") return;
        if (auto) {
          last = k;
          press(1);
        } else twist(k, d);
      },
      layout(q) {
        sc = q ? 0.62 : 1;
        B.scale.setScalar(sc);
        B.position.set(q ? 0 : S.mode === "lens" ? -2.2 : -1.6, 0, q ? -0.5 : 0);
        for (const it of [...ms, src]) {
          it.model.scale.setScalar(sc);
          it.hit.scale.setScalar(sc);
          it.hit.position.y = 0;
        }
        for (const k in animals) {
          const a = animals[k];
          a.g.position.set(q ? 3 : 6.6, 0, q ? 7 : 1.6);
          a.g.scale.setScalar(q ? 0.8 : 0.86);
          a.g.rotation.y = -0.5;
        }
        return { items: row(), elephant: q ? [0.36, -2, 6.6, 0.45] : [1, S.mode === "lens" ? 7.4 : 6.2, 0.1, -0.62], frame: { tall: q ? 5.6 : 6.4, wide: q ? 6.6 : 15, lift: q ? 2.2 : 2.8, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        beams.begin();
        const seg = (pts, col, k, w) => {
          for (let i = 0; i + 1 < pts.length; i++) beams.seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col, k, w);
        };
        if (S.k === "demo") {
          const k = p === "bet1" ? 0.6 : 0.6 + Math.sin(S.t * 1.3) * 0.35, a = k, y0 = 1.5, L = 3;
          const inP = [C0[0] - Math.sin(a) * L, y0 + Math.cos(a) * L];
          seg([inP, [C0[0], y0]], "#3dff8f", 1);
          if (p !== "bet1") seg([[C0[0], y0], [C0[0] + Math.sin(a) * L, y0 + Math.cos(a) * L]], "#3dff8f", 1);
          laser.position.set(inP[0], inP[1], 0);
          laser.rotation.z = Math.atan2(y0 - inP[1], C0[0] - inP[0]);
          arcs[0].say(`${Math.round(a * D)}°`);
          arcs[1].say(p === "bet1" ? "?" : `${Math.round(a * D)}°`);
          arcs.forEach((l, i) => l.position.set(C0[0] + (i ? 1 : -1) * Math.sin(a / 2) * 1.55, y0 + Math.cos(a / 2) * 1.55, 0.3));
          demo.rotation.z = 0;
          if (p === "show1" && S.t > 5.4) {
            fresh(1);
            show("maze");
            c.go("play");
          }
        }
        if (S.k === "maze" && pz) {
          pz.mirrors.forEach((m, i) => {
            m.a = ang[i];
            ms[i].model.rotation.z = ang[i];
            ms[i].model.userData.ring.material.opacity = i === last && p === "play" ? 0.95 : 0.35;
          });
          if (p === "play") {
            time += f;
            if (glide) {
              const d = Math.asin(Math.sin(glide.a - ang[glide.i]));
              ang[glide.i] += Math.sign(d) * Math.min(Math.abs(d), f * 1.6);
              if (Math.abs(d) < 2e-3) glide = null;
            } else if (!H.held) pz.sol.forEach((s, i) => {
              const d = Math.asin(Math.sin(s - ang[i]));
              if (Math.abs(d) < 0.03) ang[i] += d * damp(10, f);
            });
          }
          const r = trace(pz.from, [1, 0], [...pz.mirrors, ...pz.goals], { box: BOX }), hit = new Set(r.hits);
          laser.position.set(pz.from[0], pz.from[1], 0);
          laser.rotation.z = 0;
          seg(r.pts, "#3dff8f", p === "lit" ? 1.15 : 1, p === "lit" ? 1.25 : 1);
          const n = hit.size;
          if (n > solved && p === "play") {
            c.sound.pop(620 + n * 130, 0.12, 1.3);
            const o = pz.goals.find((q) => hit.has(q) && !q.on);
            if (o) {
              mw(o.x, o.y);
              fx.spark(W.x, W.y, W.z, 22, 2.2, "#8fffc4");
            }
          }
          pz.goals.forEach((o, i) => {
            o.on = hit.has(o);
            cr[i].tick(f, t + i, o.on ? 1 : 0);
          });
          if (n !== solved) {
            solved = n;
            c.refresh();
          }
          if (p === "play" && n === pz.goals.length) {
            hold += f;
            if (hold > 0.35 && !glide) {
              c.chord(true, 523 + lvl * 50);
              for (const o of pz.goals) {
                mw(o.x, o.y);
                fx.spark(W.x, W.y, W.z, 26, 3, "#ffe38a");
              }
              c.go("lit");
            }
          } else hold = 0;
          if (p === "lit" && S.t > 1.7) {
            lvl++;
            if (lvl >= plan.length) {
              lvl = plan.length - 1;
              if (S.mode === "maze") {
                const s = Math.round(time);
                c.addRun({ k: "maze", n: s });
                c.win({ maze: 1, s });
              } else {
                c.addRun({ k: "mirrors", n: Math.round(time) });
                c.win({ mirrors: 1, s: Math.round(time) });
              }
            } else {
              fresh(plan[lvl]);
              c.go("play");
            }
          }
        }
        if (S.k === "slab") {
          const a = 0.5, o = [-4.4, 4.9], r = trace(o, [Math.cos(a), -Math.sin(a)], p === "betG" ? [{ k: "wall", x1: -0.9, y1: 0, x2: -0.9, y2: 9 }] : [{ k: "glass", p: slabP, n: 1.5 }], { box: BOX });
          laser.position.set(o[0], o[1], 0);
          laser.rotation.z = -a;
          seg(r.pts, "#3dff8f", 1);
          if (p === "slab") {
            const q = o[1] - (-0.9 - o[0]) * Math.tan(a);
            beams.seg(-0.9, q, 3.4, q - 4.3 * Math.tan(a) > 0.8 ? q - 4.3 * Math.tan(a) : 0.8, "#3dff8f", 0.1, 0.7);
            if (S.t > 6) c.go("edge");
          }
        }
        if (S.k === "dome") {
          if (S.to !== void 0 && p === "edge") {
            const d = S.to - th;
            th += Math.sign(d) * Math.min(Math.abs(d), f * 26);
            if (Math.abs(d) < 0.01) {
              S.to = void 0;
              edge();
            }
          } else S.to = void 0;
          const n = N[MATS[mi][0]], a = th / D, L = 2, o = [C0[0] - Math.sin(a) * L, C0[1] - Math.cos(a) * L], R = Math.sin(a) * n, out = R < 1 ? Math.asin(R) : null;
          laser.position.set(o[0], o[1], 0);
          laser.rotation.z = Math.atan2(C0[1] - o[1], C0[0] - o[0]);
          seg([o, C0], "#ff4d6a", 1);
          const T_ = out === null ? 0 : 1 - ((n * Math.cos(a) - Math.cos(out)) / (n * Math.cos(a) + Math.cos(out))) ** 2;
          if (out !== null) seg([C0, [C0[0] + Math.sin(out) * 2.3, C0[1] + Math.cos(out) * 2.1]], "#ff4d6a", Math.max(0.12, T_));
          const refl = 1 - T_;
          seg([C0, [C0[0] + Math.sin(a) * 2.2, C0[1] - Math.cos(a) * 2.2]], "#ff4d6a", Math.max(0.05, refl));
          aL.position.set(C0[0] - Math.sin(a / 2) * 1 - 0.35, C0[1] - Math.cos(a / 2) * 1, 0.4);
          aL.say(`${th.toFixed(1)}°`);
          aR.visible = out !== null;
          if (out !== null) {
            aR.position.set(C0[0] + Math.sin(out / 2) * 1.2 + 0.35, C0[1] + Math.cos(out / 2) * 1.2, 0.4);
            aR.say(`${(out * D).toFixed(0)}°`);
          }
          const tir = out === null;
          if (tir !== S.tir) {
            S.tir = tir;
            if (p === "edge") c.sound.pop(tir ? 880 : 440, 0.08, 1.4);
          }
          if (p === "edge2" && S.t > 3.4) {
            if (mi < 2) {
              mi++;
              c.go("edge");
            } else c.go("fibre");
          }
        }
        if (S.k === "fibre") {
          const a = Math.atan2(0.02, 1.8), r = trace([-4.55, 1.49], [Math.cos(a), Math.sin(a)], [{ k: "glass", p: fp, n: 1.5 }], { max: 60, box: BOX });
          const pts = r.pts, k = clamp(S.t / 2.6, 0, 1) * (pts.length - 1);
          seg(pts.slice(0, Math.floor(k) + 1), "#ff4d6a", 1);
          if (k % 1 > 0.01) {
            const i = Math.floor(k), u = k % 1;
            beams.seg(pts[i][0], pts[i][1], mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u), "#ff4d6a", 1);
          }
          laser.position.set(-4.62, 1.48, 0);
          laser.rotation.z = a;
          if (S.t > 7) {
            const e = errs.reduce((x, y) => x + y, 0);
            c.addRun({ k: "glass", n: Math.round(e * 10) / 10 });
            c.win({ glass: 1, e });
          }
        }
        if (S.k === "eye" && pats[pi]) {
          const q = pats[pi], er = q.e + G, y0 = 3, lx = EX + eye.lensX, D0 = EX + eye.R - 0.04 - lx, fx0 = lx + D0 / (1 + 6 * er / 60), nr = !q.far;
          gl.set(G);
          for (const h of [-0.62, -0.31, 0, 0.31, 0.62]) {
            const sx = nr ? -4.3 : -4.6, sy = nr ? y0 : y0 + h, yg = y0 + h * (nr ? 0.9 : 1), sl = nr ? h * 0.9 / (GXx - sx) : 0, bend = -h * G * 0.012, ye = yg + (sl * 0.55 + bend) * (lx - GXx) * 0.8;
            beams.seg(sx, sy, GXx, yg, "#ffe07a", 0.9, 0.8);
            beams.seg(GXx, yg, lx, ye, "#ffe07a", 0.9, 0.8);
            const end = EX + eye.R - 0.06, m = (y0 - ye) / (fx0 - lx), yb = ye + m * (end - lx);
            beams.seg(lx, ye, end, yb, "#ffe07a", 0.9, 0.8);
          }
          view.set(Math.abs(er) / 5.5);
          const a = animals[q.id];
          if (a) a.head.rotation.z = Math.sin(t * 2) * 0.03 + (p === "fit2" && S.e < 0.3 ? Math.sin(t * 12) * 0.12 : 0);
          if (p === "fit2" && S.t > 3) {
            if (pi < 2) {
              pi++;
              c.go("fit");
            } else {
              const e = errs.reduce((x, y) => x + y, 0);
              c.addRun({ k: "lens", n: e });
              c.win({ lens: 1, e });
            }
          }
        }
        beams.end(t);
        stage.dim += ((p === "done" ? 0.2 : 0.34) - stage.dim) * damp(4, f);
        L0.set(B.position.x, 3 * sc, 0);
        return { look: p === "done" ? null : L0, wow: p === "lit" ? 0.5 : 0 };
      },
      over: (r) => r.mirrors ? "Three mazes, three times light!" : r.maze ? `Five mazes in ${r.s} seconds!` : r.glass ? `${f1(r.e)} degrees off, all three together.` : r.e < 0.6 ? "All three see perfectly!" : "They see better than before.",
      after: (r) => r.mirrors ? [["Five harder mazes", "maze"], ["Trapped light", "glass"]] : r.maze ? [["Five new mazes", "maze"], ["Glasses, please", "lens"]] : r.glass ? [["Closer to the edge", "glass"], ["Glasses, please", "lens"]] : [["Next customers", "lens"], ["Five mazes", "maze"]],
      next: [["Five harder mazes", "New every time", "five", "maze"], ["Trapped light", "Glass, water, diamond", "glass", "glass"], ["Glasses, please", "A mouse, a bear, a fox", "lens", "lens"]],
      card: (r) => r.mirrors ? { n: r.s, unit: "s", label: "for one, two and three mirrors", say: S.a1 ? "You knew the mirror law from the start." : "The angle in is the angle out. Always.", bars: [{ name: "Angle in", v: 35, text: "35°", fill: "#3fd98a" }, { name: "Angle out", v: 35, text: "35°", fill: "#3fd98a", main: true }], ask: ASK[0] } : r.maze ? { n: r.s, unit: "s", label: "for five mazes", say: ((b) => b && r.s <= b ? "The best time in this class!" : `The best time in this class: ${b} s.`)(c.best("maze", true)), bars: [{ name: "This round", v: r.s, text: `${r.s} s`, fill: "#3fd98a", main: true }, { name: "Best round", v: c.best("maze", true) || r.s, text: `${c.best("maze", true) || r.s} s`, fill: "#ffd23f" }], ask: ASK[0] } : r.glass ? { big: `${f1(r.e)}°`, n: r.e, unit: "°", label: "off, all three together", say: "Diamond traps light best. That is its sparkle.", bars: MATS.map(([k, s]) => ({ name: s, v: crit(N[k]), text: `${crit(N[k]).toFixed(1)}°`, fill: { glass: "#8fd6f0", water: "#3f9be0", diamond: "#c9b8ff" }[k], main: k === "diamond" })), ask: ASK[1] } : { big: f1(r.e), n: r.e, unit: "", label: "dioptres off, all three together", say: r.e < 0.6 ? "The best optician in town." : "Look at the rays, not only at the picture.", bars: pats.map((q, i) => ({ name: { mouse: "Mouse", bear: "Bear", fox: "Fox", rabbit: "Rabbit" }[q.id], v: Math.abs(q.e), text: f1(-q.e), fill: q.e > 0 ? "#3f9be0" : "#ff9a3c", main: !i })), ask: ASK[2] },
      stats: () => mir() ? S.k === "demo" ? [["35°", "in"], [S.phase === "bet1" ? "?" : "35°", "out"], ["1", "mirror"]] : [[`${solved} / ${pz.goals.length}`, "crystals lit"], [`${pz.mirrors.length}`, "mirrors"], [`${Math.round(time)} s`, "time"]] : glass() ? S.k === "dome" ? [[`${th.toFixed(1)}°`, "inside"], [S.tir ? "–" : `${(Math.asin(Math.min(1, Math.sin(th / D) * N[MATS[mi][0]])) * D).toFixed(0)}°`, "outside"], [S.tir ? "0 %" : "yes", "gets out"]] : [["1.50", "glass"], ["200 000 km/s", "light in glass"], ["300 000 km/s", "light in air"]] : [[`${G > 0 ? "+" : ""}${f1(G)}`, "glasses"], [Math.abs(pats[pi].e + G) < 0.3 ? "on the net" : pats[pi].e + G > 0 ? "before the net" : "behind the net", "rays meet"], [`${pi + 1} / 3`, "customer"]],
      chartEmpty: "Every maze and every pair of glasses lands here.",
      row: (r) => r.k === "maze" ? ["Five mazes", `${r.n} s`, 6e3 / Math.max(60, r.n), "#3fd98a"] : r.k === "glass" ? ["Trapped light", `${f1(r.n)}°`, Math.max(5, 100 - r.n * 8), "#ff4d6a"] : r.k === "lens" ? ["Glasses", f1(r.n), Math.max(5, 100 - r.n * 20), "#ffd23f"] : ["First mirrors", `${r.n} s`, 3e3 / Math.max(30, r.n), "#8fd6f0"],
      debug: { solve: () => {
        ang = [...pz.sol];
      }, th: (v) => {
        th = v;
      }, edge, crit: () => crit(N[MATS[mi][0]]), dio, fit, need: () => -pats[pi].e, kick: () => glide }
    };
  }
});
var f1 = (x) => (Math.abs(x) < 0.05 ? 0 : x).toFixed(1).replace("-", "−");
export {
  maze_lab_default as default
};
