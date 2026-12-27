// app/labs/golf-lab.js
import * as T from "three";
import { V, clamp, mix, damp, ease } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh, box, paint } from "../core/kit.js";
import { makeDisplay } from "../core/circuit.js";
import { makeSuspect } from "../core/detective.js";
import { makeDots } from "../core/worlds.js";
import { label } from "../core/rice.js";
import { makeForce } from "../core/slope.js";
import { RED, BLUE, makeCharge, makePeg, makeCourse, makeFlag, makeWalls, makePlates, makeCamera, makePhoto, createGolfFilm } from "../core/golf.js";

// app/labs/golf-physics.js
var K = 899e7;
var force = (q1, q2, r) => K * q1 * q2 / r ** 2;
var Q = 1e-6;
var q = 1e-7;
var M = 0.01;
var V0 = 2;
var A = K * Q * q / M / 0.1 ** 2 / 0.1;
var BOX = [-4.5, 4.5, 0.75, 5.65];
var R = 0.3;
var HOLE = 0.36;
var BALL = 0.15;
var SLOW = 5.5;
function pull(x, y, C) {
  let ax = 0, ay = 0;
  for (const c of C) {
    if (!c.s) continue;
    const dx = x - c.x, dy = y - c.y, r2 = dx * dx + dy * dy, r = Math.sqrt(r2), k = c.s * A / (r2 * r);
    ax += k * dx;
    ay += k * dy;
  }
  return [ax, ay];
}
var hitWall = (x, y, w) => {
  const dx = Math.max(w.x - w.w / 2 - x, 0, x - w.x - w.w / 2), dy = Math.max(w.y - w.h / 2 - y, 0, y - w.y - w.h / 2);
  return dx * dx + dy * dy < BALL * BALL;
};
var kick = (L) => ({ x: L.tee[0], y: L.tee[1], vx: V0 * 10 * Math.cos(L.a), vy: V0 * 10 * Math.sin(L.a), t: 0 });
function step(b, C, L, dt) {
  let [ax, ay] = pull(b.x, b.y, C);
  b.x += b.vx * dt + ax * dt * dt / 2;
  b.y += b.vy * dt + ay * dt * dt / 2;
  const [bx, by] = pull(b.x, b.y, C);
  b.vx += (ax + bx) * dt / 2;
  b.vy += (ay + by) * dt / 2;
  b.t += dt;
  if (Math.hypot(b.x - L.hole[0], b.y - L.hole[1]) < HOLE) return "in";
  for (const c of C) if (c.s && Math.hypot(b.x - c.x, b.y - c.y) < R + BALL) return "stuck";
  for (const w of L.walls) if (hitWall(b.x, b.y, w)) return "wall";
  if (b.x < BOX[0] || b.x > BOX[1] || b.y < BOX[2] || b.y > BOX[3]) return "out";
  return b.t > 2.5 ? "off" : "";
}
var shoot = (L, C, dt = 8e-4) => {
  const b = kick(L);
  let r = "", n = 0;
  while (!r && n++ < 4e3) r = step(b, C, L, dt);
  return { r, b };
};
var rnd = (a, b, s = 0.1) => Math.round((a + Math.random() * (b - a)) / s) * s;
function course(lv) {
  const np = [1, 2, 3, 4, 4][lv - 1] ?? 4, nw = [0, 1, 1, 2, 3][lv - 1] ?? 3, need2 = lv > 2 ? 2 : 1;
  for (let k = 0; k < 4e3; k++) {
    const L = { tee: [-4, rnd(1.6, 4.8)], a: 0, hole: [3.8, rnd(1.4, 5)], pegs: [], walls: [] };
    let ok = true;
    for (let i = 0; i < np; i++) {
      const p = { x: rnd(-2.5, 2.5, 0.1), y: rnd(1.3, 5.1) };
      if (L.pegs.some((o) => Math.hypot(o.x - p.x, o.y - p.y) < 1.5) || Math.abs(p.y - L.tee[1]) < 0.6 && np < 3) ok = false;
      L.pegs.push(p);
    }
    if (!ok) continue;
    L.pegs.sort((a, b) => a.x - b.x);
    for (let i = 0; i < nw; i++) {
      const top = Math.random() < 0.5, h = rnd(1.4, 2.7), w = { x: rnd(-2.2, 2.6), w: 0.26, h, y: top ? BOX[3] - h / 2 : BOX[2] + h / 2 };
      if (L.pegs.some((o) => Math.abs(o.x - w.x) < 0.7 && Math.abs(o.y - w.y) < h / 2 + 0.6) || L.walls.some((o) => Math.abs(o.x - w.x) < 1.2)) ok = false;
      L.walls.push(w);
    }
    if (!ok) continue;
    const n = 3 ** np, S = [];
    for (let j = 0; j < n; j++) {
      const s = L.pegs.map((_, i) => [0, 1, -1][Math.floor(j / 3 ** i) % 3]);
      if (shoot(L, L.pegs.map((p, i) => ({ ...p, s: s[i] })), 12e-4).r === "in" && shoot(L, L.pegs.map((p, i) => ({ ...p, s: s[i] }))).r === "in") S.push(s);
    }
    if (!S.length || S.length > Math.max(1, n * 0.16)) continue;
    const c = (s) => s.filter(Boolean).length;
    S.sort((a, b) => c(a) - c(b));
    if (c(S[0]) < need2) continue;
    return { ...L, sol: S[0], par: c(S[0]), all: S.length };
  }
  return null;
}
var energy = (C, U) => C * U * U / 2;
var NEED = 4;
var need = (d) => NEED * d * d;
var volts = (C, d) => Math.sqrt(2 * need(d) / C);
var PHOTOS = [[200, 1.5], [200, 3], [800, 1], [800, 2], [800, 3], [800, 2.5], [50, 1], [50, 1.5], [200, 2.5]];

// app/labs/golf-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Charges push and pull through empty space. The force grows fast when they come closer, and a capacitor stores charges until they are needed.</p></div>
<div><h3>How the rounds work</h3><p><b>First strokes:</b> pull two charges together and watch the force. Then play two easy holes.</p><p><b>Five holes:</b> tap the rings to place plus and minus, then strike. Every hole is new, and every hole can be solved. Fewer strokes are better.</p><p><b>Say cheese:</b> fill a capacitor to the right voltage, so that the flash is neither too weak nor too strong.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Read the little arrows.</b> They show which way the ball will be pushed, before you strike.</li><li><b>Look at the old paths.</b> They stay on the grass, so that you can compare.</li><li><b>Twice as far for the photo:</b> four times the light, but only twice the voltage. Why?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does the ball bend most when it passes close to a charge?</li><li>What has the force between charges in common with gravity? What is different?</li><li>Why does a camera flash need a moment before the next picture?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Rub two balloons on wool and hang them side by side: they push each other away. Never open a camera flash or a power supply. A capacitor stays dangerous long after the plug is pulled.</p></div>
<div><h3>Where it fits</h3><p>High school: electric forces and fields (NGSS HS-PS2-4, HS-PS3-5). AP Physics 2, unit 10: electric force, field, potential, capacitors. In Georgia: grade 10, electric field and capacitors, and exam sections 6 and 7.</p></div>
<div><h3>What is real and what is simplified</h3><p>Every path is calculated with Coulomb’s law: charges of 1 µC, a ball of 10 g with 0.1 µC and 2 m/s. We look at the green from above, so gravity does not bend the path, and the ball rolls without friction. You see it slowed down five and a half times. The flash: energy is half of capacity times voltage squared. The light needed grows with the square of the distance.</p></div>`;
var LEARNED = ["Half the distance means four times the force.", "A field bends the path: plus pushes a plus, minus pulls it.", "Twice the voltage stores four times the energy."];
var ASK = [
  { q: "Two charges move three times as far apart. What happens to the force?", right: "It becomes nine times smaller", wrong: ["It becomes three times smaller", "It stays the same"], why: "The force goes with one over the distance squared. Three times three is nine." },
  { q: "A plus flies past a minus. Which way does its path bend?", right: "Towards the minus", wrong: ["Away from the minus", "It goes straight on"], why: "Plus and minus attract. The closer it passes, the more it bends." },
  { q: "A capacitor is charged to three times the voltage. How much more energy is inside?", right: "Nine times as much", wrong: ["Three times as much", "Six times as much"], why: "Three times the charge, and each charge was lifted three times as high on average." }
];
var NAME = ["mouse", "rabbit", "fox", "bear"];
var WHO = { mouse: "the mouse", rabbit: "the rabbit", fox: "the fox", bear: "the bear" };
var NP = 4;
var golf_lab_default = kitLab({
  id: "golf",
  title: "Charge golf",
  blurb: "Golf without touching the ball.",
  topic: "Electric field, capacitor",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createGolfFilm, at: [8, 18, 28], end: 38, captions: [[0, "Two charges push each other. At half the distance the push is four times as strong."], [8, "Around every charge there is a field. It pushes the ball all the way, most of all close by."], [18, "A capacitor: plus gathers on one plate, minus on the other. They hold each other fast."], [28, "It fills slowly and empties in a thousandth of a second. That is a flash."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 150, puffs: 30, drops: 4 }), W = V(), L0 = V(), GC = new T.Group(), GD = new T.Group(), GG = new T.Group(), GF = new T.Group();
    group.add(B);
    B.add(GC, GF);
    const ghost = mesh(box(9.6, 5.6, 0.5), new T.MeshBasicMaterial({ visible: false }), 0, 3.2, 0, B);
    ghost.castShadow = false;
    const cr = makeCourse(BOX);
    GC.add(cr.g, GD, GG);
    const qa = makeCharge(1, 0.42), qb = makeCharge(1, 0.42), fa = makeForce("#ffd23f", 0.55), fb = makeForce("#ffd23f", 0.55), nl = makeDisplay(2.2, 0.66), dl = label(0.62, 420, 84), rule = mesh(box(8.2, 0.07, 0.04, 0.01), new T.MeshBasicMaterial({ color: "#fff3c9" }), 0, 2.2, 0, GD);
    rule.castShadow = false;
    for (let i = 0; i <= 8; i++) mesh(box(0.05, i % 2 ? 0.2 : 0.34, 0.04, 0.01), rule.material, -4 + i, 2.3, 0, GD).castShadow = false;
    GD.add(qa.g, qb.g, fa.g, fb.g, nl.g, dl);
    nl.g.position.set(0, 4.85, 0.1);
    const XA = -3;
    qa.g.position.set(XA, 3.2, 0.3);
    const flag = makeFlag(), walls = makeWalls(3), ball = makeCharge(1, 0.17), cue = makeForce("#ffffff", 0.3), old = [makeDots(130, "#bfe8cf", 0.035), makeDots(130, "#bfe8cf", 0.035)], now = makeDots(170, "#fff2a8", 0.06);
    GG.add(flag.g, ball.g, cue.g, now.im, ...old.map((o) => o.im), ...walls.map((w) => w.g));
    old.forEach((o, i) => {
      o.im.material.opacity = i ? 0.35 : 0.6;
    });
    const pegs = [...Array(NP)].map(makePeg), its = pegs.map((p, i) => H.add("p" + i, p.g, { kind: "tap", name: "Tap: plus or minus", contact: false, quiet: i > 0 }));
    const gb = new T.Group();
    gb.userData = { mouth: 0.6, hit: [1.2, 1.4] };
    const pullIt = H.add("near", gb, { kind: "aim", name: "Pull me closer", contact: false });
    pullIt.off = V();
    const pl = makePlates(), cam = makeCamera(), photo = makePhoto(stage.gl), vd = makeDisplay(1.7, 0.56, "#ffd97a", "#2a1c08"), ed = makeDisplay(1.7, 0.56), dist = label(0.5, 340, 90), tape = mesh(box(1, 0.03, 0.1, 0.01), new T.MeshBasicMaterial({ color: "#ffd23f" }), 0, 0.04, 1.2, GF), fl = mesh(new T.PlaneGeometry(9, 9), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: "varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;uniform float k;void main(){float r=length(u);gl_FragColor=vec4(vec3(1.,.95,.82)*(pow(max(0.,1.-r),3.)*1.2+exp(-r*r*60.)*1.5)*k,1.);}" }), 0, 0, 0, GF);
    fl.castShadow = tape.castShadow = false;
    fl.userData.fit = false;
    fl.renderOrder = 9;
    const folk = Object.fromEntries(NAME.map((k) => {
      const a = makeSuspect(k);
      a.g.visible = false;
      GF.add(a.g);
      return [k, a];
    }));
    GF.add(pl.g, cam.g, photo.g, vd.g, ed.g, dist);
    pl.g.position.set(-3.5, 0, 0.1);
    pl.g.rotation.y = 0.62;
    photo.g.scale.setScalar(1.12);
    cam.g.scale.setScalar(1.1);
    vd.g.position.set(-3.5, 3.05, 0.1);
    ed.g.position.set(-3.5, 3.75, 0.1);
    cam.g.position.set(-1.1, 2.58, 0.4);
    photo.g.position.set(1.5, 4.85, -1.2);
    photo.g.rotation.x = 0.06;
    fl.position.set(-0.7, 3.1, 1);
    let r = 4, rt_ = 4, L = null, lvl = 0, plan = [1, 2], b = null, res = "", shots = 0, tot = 0, tr = 0, last = [], sc = 1, U = 200, Uq = 0, shotsP = [], pi = 0, list = [], first = true, fl_ = 0, who = [], expo = 1, snap = 0;
    const demo = () => S.k === "demo", golf = () => S.k === "golf", F = () => force(1e-6, 1e-6, r / 20), wx = (x) => B.position.x + x * sc, CC = () => L.pegs.map((p, i) => ({ ...p, s: pegs[i].s })), mw = (x, y, z = 0.4) => B.localToWorld(W.set(x, y, z));
    const show = (k) => {
      S.k = k;
      GC.visible = k !== "flash";
      GD.visible = k === "demo";
      GG.visible = k === "golf";
      GF.visible = k === "flash";
    }, row = () => {
      const o = {};
      pegs.forEach((_, i) => {
        const p = L?.pegs[i];
        o["p" + i] = p ? [wx(p.x), 0, p.y * sc] : [wx(0), 0, 3 * sc];
      });
      o.near = [wx(XA + r * 1.5), 0.3, 3.2 * sc - 0.5];
      return o;
    };
    const tee = () => {
      b = kick(L);
      res = "";
      now.clear();
      tr = 0;
      last = [];
      ball.g.visible = true;
      ball.g.scale.setScalar(1);
    }, fresh = (lv) => {
      L = null;
      for (let i = 0; i < 6 && !L; i++) L = course(Math.max(1, lv - (i >> 1)));
      pegs.forEach((p) => p.set(0));
      shots = 0;
      old.forEach((o) => o.clear());
      walls.forEach((w, i) => w.set(L.walls[i]));
      flag.g.position.set(L.hole[0], L.hole[1], 0);
      tee();
      H.layout(row());
    }, tap = (i) => {
      if (S.phase !== "play" || !L.pegs[i]) return;
      const p = pegs[i];
      p.set(p.s === 0 ? 1 : p.s === 1 ? -1 : 0);
      c.sound.pop(p.s === 1 ? 700 : p.s === -1 ? 420 : 250, 0.08, 1.2);
      c.refresh();
    }, hit = () => {
      if (S.phase !== "play") return;
      shots++;
      tee();
      c.sound.pop(900, 0.16, 0.6);
      c.go("fly");
    }, trail = () => {
      old[1].clear();
      (S.prev || []).forEach((q2) => old[1].add(q2[0], q2[1], -0.06));
      old[0].clear();
      last.forEach((q2) => old[0].add(q2[0], q2[1], -0.06));
      S.prev = last;
    };
    const animal = () => who[pi % 4], Cq = () => list[pi][0] * 1e-6, dm = () => list[pi][1], pose = () => {
      for (const k of NAME) folk[k].g.visible = false;
      const a = folk[animal()], x = -0.35 + dm() * 1.5;
      a.g.visible = true;
      a.g.position.set(x, 0, 0.5);
      a.g.scale.setScalar(0.88);
      a.g.rotation.y = -0.75;
      tape.position.x = (-0.35 + x) / 2;
      tape.scale.x = x + 0.35;
      dist.position.set((-0.35 + x) / 2 + 0.1, 0.42, 1.3);
      dist.say(`${dm()} m`);
      pl.size(list[pi][0] === 800 ? 1.22 : list[pi][0] === 50 ? 0.72 : 1);
      photo.blank();
    }, volt = (d) => {
      if (S.phase !== "load") return;
      U = clamp(U + d, 50, 600);
      c.sound.pop(300 + U, 0.06, 1);
      c.refresh();
    }, cheese = () => {
      if (S.phase !== "load" && S.phase !== "bet3") return;
      expo = energy(Cq(), U) / need(dm());
      Uq = 0;
      snap = 0;
      c.go("fill");
    };
    return {
      first: "force",
      views: (q2) => q2 === "flash" ? "flash" : "green",
      modes: { force() {
        r = rt_ = 4;
        plan = [1, 2];
        lvl = 0;
        tot = 0;
        show("demo");
        c.go("bet1");
      }, golf() {
        plan = [2, 3, 3, 4, 4];
        lvl = 0;
        tot = 0;
        show("golf");
        fresh(plan[0]);
        c.go("play");
      }, flash() {
        first = true;
        shotsP = [];
        pi = 0;
        who = [...NAME].sort(() => Math.random() - 0.5);
        list = [[200, 1], [200, 2], ...[...PHOTOS].sort(() => Math.random() - 0.5).filter((q2, i, a) => a.findIndex((z) => z[0] === q2[0]) === i).slice(0, 3)];
        U = 200;
        Uq = 0;
        show("flash");
        pose();
        c.go("demo");
      } },
      phases: {
        bet1: { step: 1, enter: () => {
          r = rt_ = 4;
        }, hint: "Two plus charges, 20 cm apart, push each other. We halve the distance. The push is then …", buttons: [["Twice as strong", c.bet("a1", 0, "pull")], ["Four times as strong", c.bet("a1", 1, "pull")], ["Just as strong", c.bet("a1", 0, "pull")]] },
        pull: { step: 1, items: ["near"], next: () => ({ key: "near", to: { x: wx(XA + 3), z: 0.3, top: 3.2 * sc, r: 0.5, bottom: () => 0, label: "10 cm" }, go: () => {
          rt_ = 2;
        } }), hint: "Pull the right ball closer, to 10 cm.", buttons: [["◀ Closer", () => {
          rt_ = Math.max(2, rt_ - 0.4);
        }, "aid"]], stuck: "Pull the right ball closer." },
        four: { step: 1, quiet: true, hint: "Four times as strong!" },
        bet2: { step: 2, hint: "Halve it again, to 5 cm. How strong is the push now, compared with the very first one?", buttons: [["6 times", c.bet("a2", 0, "pull2")], ["8 times", c.bet("a2", 0, "pull2")], ["16 times", c.bet("a2", 1, "pull2")]] },
        pull2: { step: 2, quiet: true, enter: () => {
          rt_ = 1;
        }, hint: "3.6 newtons: 16 times as strong. That is as much as three bars of chocolate weigh." },
        play: { step: () => S.mode === "force" ? lvl + 3 : null, items: () => L.pegs.map((_, i) => "p" + i), next: () => {
          const i = L.pegs.findIndex((_, i2) => pegs[i2].s !== L.sol[i2]);
          return i < 0 ? null : { key: "p" + i, to: { x: its[i].home.x, z: 0, top: its[i].home.y + 0.5, r: 0.5, bottom: () => 0, label: L.sol[i] > 0 ? "plus" : L.sol[i] < 0 ? "minus" : "empty" }, go: () => {
            pegs[i].set(L.sol[i]);
            c.sound.pop(700, 0.08, 1.2);
            c.refresh();
          } };
        }, hint: () => shots === 0 && lvl === 0 ? "Bend the ball into the hole! Tap a ring: plus pushes it away, minus pulls it." : `Hole ${lvl + 1} of ${plan.length}. ${shots ? "Change the charges and strike again." : "Tap the rings, then strike."}`, buttons: [["Strike!", hit, true]], stuck: "Tap a ring, then strike." },
        fly: { quiet: true, step: () => S.mode === "force" ? lvl + 3 : null, items: () => L.pegs.map((_, i) => "p" + i), hint: "There it goes!" },
        miss: { quiet: true, step: () => S.mode === "force" ? lvl + 3 : null, items: () => L.pegs.map((_, i) => "p" + i), hint: () => res === "stuck" ? "Caught! It sticks to the minus." : res === "wall" ? "Bump! The wall was in the way." : "Out of bounds!" },
        sunk: { quiet: true, step: () => S.mode === "force" ? lvl + 3 : null, items: () => L.pegs.map((_, i) => "p" + i), hint: () => shots === 1 ? "Hole in one!" : `In! ${shots} strokes.` },
        done: { items: () => golf() ? L.pegs.map((_, i) => "p" + i) : demo() ? [] : [] },
        demo: { hint: "The capacitor holds 4 joules at 200 volts. That is just right for a friend 1 metre away.", buttons: [["Say cheese!", () => {
          U = 200;
          expo = 1;
          Uq = 0;
          snap = 0;
          c.go("fill");
        }, true]], stuck: "Press Say cheese." },
        bet3: { enter: () => {
          U = 200;
        }, hint: "Now 2 metres. The light spreads out: four times the energy is needed. How many volts?", buttons: [["400 volts", () => {
          S.a3 = 1;
          U = 400;
          cheese();
        }], ["800 volts", () => {
          S.a3 = 0;
          U = 800;
          cheese();
        }], ["250 volts", () => {
          S.a3 = 0;
          U = 250;
          cheese();
        }]] },
        load: { enter: () => {
          Uq = 0;
        }, hint: () => `Capacitor ${list[pi][0]} µF, ${WHO[animal()]} at ${dm()} m: ${need(dm())} J are needed.`, buttons: () => [["− 50 V", () => volt(-50)], ["+ 50 V", () => volt(50)], ["Say cheese!", cheese, true]], stuck: "Choose the voltage, then press Say cheese." },
        fill: { quiet: true, hint: "It fills up …" },
        look: { hint: () => {
          const e = energy(Cq(), U);
          return expo > 0.8 && expo < 1.25 ? "A perfect picture!" : expo < 1 ? `Too dark: only ${f1(e)} J, ${f1(need(dm()))} J were needed.` : `Too bright: ${f1(e)} J, only ${f1(need(dm()))} J were needed.`;
        }, buttons: () => [[pi < list.length - 1 ? "Next photo" : "To the result", () => {
          if (pi < list.length - 1) {
            pi++;
            pose();
            U = 200;
            c.go(pi === 1 ? "bet3" : "load");
          } else {
            const n = shotsP.filter(Boolean).length;
            c.addRun({ k: "flash", n });
            c.win({ flash: 1, n });
          }
        }, true]], stuck: "Press Next photo." }
      },
      onTap(i) {
        if (i.key === "near") rt_ = 2;
        else tap(+i.key[1]);
      },
      onAim(i, p) {
        if (S.phase === "pull") rt_ = clamp(((p.x - B.position.x) / sc - XA) / 1.5, 2, 4);
      },
      onShoot() {
      },
      layout(q2) {
        sc = q2 ? 0.62 : 1;
        B.scale.setScalar(sc);
        B.position.set(q2 ? 0 : S.mode === "flash" ? -0.9 : -1.3, 0, 0);
        for (const it of [...its, pullIt]) {
          it.model.scale.setScalar(sc);
          it.hit.scale.setScalar(sc * (q2 ? 1.25 : 1));
        }
        return { items: row(), elephant: q2 ? [0.32, 2.3, 6.2, -0.45] : S.mode === "flash" ? [0.86, 6.7, -0.6, -0.6] : [1, 6.5, 0.1, -0.62], frame: { tall: q2 ? 5.6 : 6.4, wide: q2 ? 6.4 : 14.6, lift: q2 ? 2.2 : 2.9, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        let lk = L0.set(B.position.x, 3 * sc, 0.5);
        if (demo()) {
          r += clamp(rt_ - r, -f * (p === "pull2" ? 0.7 : 6), f * 6);
          const x = XA + r * 1.5, k = F(), j = Math.sin(t * 40) * 0.012 * k;
          qb.g.position.set(x + j, 3.2, 0.3);
          qa.g.position.x = XA - j;
          qa.tick(t, 1 + k * 0.16);
          qb.tick(t + 1, 1 + k * 0.16);
          pullIt.home.set(wx(x), 3.2 * sc - 0.5, 0.3);
          pullIt.pos?.copy(pullIt.home);
          fa.set(XA - 0.5, 3.2, -Math.max(0.4, k * 0.24 + 0.36), 0);
          fb.set(x + 0.5, 3.2, k * 0.85 + 0.42, 0);
          nl.say(`${k.toFixed(k < 0.995 ? 2 : 1)} N`);
          dl.position.set((XA + x) / 2, 1.65, 0.2);
          dl.say(`${(r * 5).toFixed(0)} cm`);
          cr.field((X, Y) => pull(X, Y, [{ x: XA, y: 3.2, s: 1 }, { x, y: 3.2, s: 1 }]), f);
          if (k > 1.4 && Math.random() < f * 30) {
            mw((XA + x) / 2 + (Math.random() - 0.5) * 0.5, 3.2 + (Math.random() - 0.5) * 0.5, 0.5);
            fx.spark(W.x, W.y, W.z, 2, 1.4, "#ffe9a8");
          }
          if (p === "pull" && r < 2.05) {
            rt_ = r = 2;
            c.chord(true, 523);
            c.go("four");
          }
          if (p === "four" && S.t > 2.6) c.go("bet2");
          if (p === "pull2" && r <= 1.01 && !S.b16) {
            S.b16 = 1;
            c.chord(true, 587);
            mw(XA + 0.75, 3.2);
            fx.spark(W.x, W.y, W.z, 60, 3.4, "#ffe08a");
          }
          if (p === "pull2" && S.t > 6.5) {
            S.b16 = 0;
            show("golf");
            fresh(plan[0]);
            c.go("play");
          }
        }
        if (golf() && L) {
          cr.field((X, Y) => pull(X, Y, CC()), f);
          flag.tick(t);
          flag.ring.scale.setScalar(1 + 0.06 * Math.sin(t * 4));
          for (const q2 of pegs) {
            q2.tick(t, f);
            q2.ring.material.color.set(p === "play" && !q2.s ? Math.sin(t * 4) > 0 ? "#fff3c9" : "#ffd34d" : q2.s > 0 ? RED : q2.s < 0 ? BLUE : "#cfe3c4");
          }
          cue.set(L.tee[0] + 0.28, L.tee[1], p === "play" ? 0.85 + Math.sin(t * 5) * 0.08 : 0, 0);
          if (p === "fly") {
            const C_ = CC();
            let q2 = f / SLOW, n = 0;
            while (q2 > 1e-6 && !res && n++ < 60) {
              const dt = Math.min(q2, 8e-4);
              res = step(b, C_, L, dt);
              q2 -= dt;
              if ((tr += dt * Math.hypot(b.vx, b.vy)) > 0.09 && last.length < 128) {
                tr = 0;
                last.push([b.x, b.y]);
                now.add(b.x, b.y, 0.05, 1);
              }
            }
            const e = Math.min(...L.pegs.map((o, i) => pegs[i].s ? Math.hypot(o.x - b.x, o.y - b.y) : 9));
            c.sound.tone?.(260 + 260 / Math.max(0.4, e), 0.05);
            if (res) {
              c.sound.tone?.(0, 0);
              trail();
              mw(b.x, b.y);
              if (res === "in") {
                c.chord(true, 523 + lvl * 50);
                fx.spark(W.x, W.y, W.z, 90, 4, "#ffd34d");
                tot += shots;
                c.go("sunk");
              } else {
                c.sound.pop(res === "wall" ? 150 : 210, 0.2, 0.6);
                fx.spark(W.x, W.y, W.z, res === "stuck" ? 30 : 14, 2, res === "stuck" ? "#8fc0ff" : "#ffe6c0");
                c.go("miss");
              }
            }
          }
          if (p === "miss" && S.t > 1.5) {
            tee();
            c.go("play");
          }
          if (p === "sunk") {
            b.x += (L.hole[0] - b.x) * damp(10, f);
            b.y += (L.hole[1] - b.y) * damp(10, f);
            ball.g.scale.setScalar(Math.max(0.01, 1 - S.t * 2));
            if (S.t > 2) {
              if (lvl < plan.length - 1) {
                lvl++;
                S.prev = [];
                fresh(plan[lvl]);
                c.go("play");
              } else {
                const m = S.mode;
                if (m === "golf") c.addRun({ k: "golf", n: tot });
                c.win(m === "golf" ? { golf: 1, n: tot } : { force: 1, n: tot });
              }
            }
          }
          ball.g.position.set(b.x, b.y, 0.12);
          ball.tick(t, 0.9);
          if (p === "fly") {
            mw(b.x, b.y);
            lk = W;
          }
        }
        if (S.k === "flash") {
          const a = folk[animal()];
          if (p === "fill") {
            const T1 = 1.5;
            if (S.t < T1) {
              Uq = U * (1 - Math.exp(-S.t * 3.2));
              c.sound.tone?.(500 + Uq * 5, 0.05);
            } else if (!snap) {
              snap = 1;
              c.sound.tone?.(0, 0);
              c.sound.pop(1500, 0.25, 0.4);
              fl_ = 1;
              photo.take(a.g, clamp(expo, 0.02, 6), 0);
              if (pi > 0) shotsP.push(expo > 0.8 && expo < 1.25);
            }
            if (snap) {
              Uq *= Math.exp(-f * 16);
              if (S.t > T1 + 1) {
                const ok = expo > 0.8 && expo < 1.25;
                c.chord(ok, ok ? 587 : 330);
                if (ok) {
                  photo.g.getWorldPosition(W);
                  fx.spark(W.x, W.y, W.z + 0.3, 60, 3.4, "#ffd34d");
                }
                c.go("look");
              }
            }
          }
          fl_ = Math.max(0, fl_ - f * 1.6);
          fl.material.uniforms.k.value = fl_ * fl_ * clamp(0.35 + expo * 0.35, 0.3, 1.1);
          cam.lit(fl_ + (p === "load" ? 0.03 : 0));
          const u = p === "fill" ? Uq : p === "look" ? 0 : 0;
          pl.set(u / 600 * Math.sqrt(clamp(list[pi][0] / 200, 0.3, 2)) * 1.15, t);
          vd.say(`${Math.round(p === "fill" ? Uq : p === "load" || p === "demo" ? U : 0)} V`);
          ed.say(`${f1(p === "fill" ? energy(Cq(), Uq) : p === "load" || p === "demo" ? energy(Cq(), U) : 0)} J`);
          a.head.rotation.z = Math.sin(t * 2) * 0.05;
          a.head.position.y = 1.18 + (p === "look" && expo > 0.8 && expo < 1.25 ? Math.abs(Math.sin(t * 7)) * 0.07 : 0);
          photo.g.rotation.z = Math.sin(t * 0.8) * 0.012;
          if (p === "look") lk = L0.set(B.position.x + 0.9 * sc, 4.6 * sc, 0.4);
        }
        stage.dim += ((p === "done" ? 0.05 : S.k === "flash" ? 0.42 : 0.1) - stage.dim) * damp(4, f);
        return { look: p === "done" ? null : lk, wow: p === "sunk" ? 0.7 : fl_ > 0.5 ? 0.6 : 0 };
      },
      over: (q2) => q2.force ? "You can bend paths now!" : q2.golf ? `Five holes with ${q2.n} strokes!` : `${q2.n} of 4 pictures are perfect.`,
      after: (q2) => q2.force ? [["Five holes", "golf"], ["Say cheese", "flash"]] : q2.golf ? [["Five new holes", "golf"], ["Say cheese", "flash"]] : [["Four new pictures", "flash"], ["Five holes", "golf"]],
      next: [["Five holes", "New every time", "five", "golf"], ["Say cheese", "The right flash", "flash", "flash"], ["What is a field?", "Pushing without touching", "film"]],
      card: (q2) => q2.force ? { big: "× 16", n: 16, unit: "", label: "at a quarter of the distance", say: S.a1 && S.a2 ? "You knew both answers." : "Half as far, four times. Half again, sixteen times.", bars: [{ name: "20 cm", v: 0.22, text: "0.22 N", fill: "#ffb27a" }, { name: "10 cm", v: 0.9, text: "0.90 N", fill: "#ff8a5a" }, { name: "5 cm", v: 3.6, text: "3.60 N", fill: RED, main: true }], ask: ASK[0] } : q2.golf ? { n: q2.n, unit: "", label: "strokes for five holes", say: ((z) => z && q2.n <= z ? "The best round in this class!" : `The best round in this class: ${z} strokes.`)(c.best("golf", true)), bars: [{ name: "This round", v: q2.n, text: `${q2.n}`, fill: "#1f9d61", main: true }, { name: "Best round", v: c.best("golf", true) || q2.n, text: `${c.best("golf", true) || q2.n}`, fill: "#ffd23f" }], ask: ASK[1] } : { n: q2.n, unit: "", label: "of 4 pictures are perfect", say: S.a3 ? "You knew: twice as far, twice the voltage." : "Four times the energy needs only twice the voltage.", bars: [[200, 4], [400, 16], [600, 36]].map(([a, e], i) => ({ name: `${a} V`, v: e, text: `${e} J`, fill: "#5f9cff", main: i === 2 })), ask: ASK[2] },
      stats: () => demo() ? [[`${(r * 5).toFixed(0)} cm`, "distance"], [`${F().toFixed(2)} N`, "the push"], [`× ${f1(F() / force(1e-6, 1e-6, 0.2)).replace(".0", "")}`, "than at first"]] : golf() ? [[`${lvl + 1} / ${plan.length}`, "hole"], [`${shots}`, "strokes here"], [`${tot + (S.phase === "sunk" || S.phase === "done" ? 0 : shots)}`, "all strokes"]] : [[`${list[pi][0]} µF`, "capacitor"], [`${U} V`, "voltage"], [`${f1(energy(Cq(), U))} J`, "energy"]],
      chartEmpty: "Every round of golf lands here.",
      row: (q2) => q2.k === "golf" ? ["Five holes", `${q2.n}`, Math.max(8, 500 / Math.max(5, q2.n)), "#1f9d61"] : ["Perfect pictures", `${q2.n} / 4`, q2.n * 25, "#5f9cff"],
      leave() {
        c.sound.tone?.(0, 0);
      },
      debug: { near: () => {
        rt_ = 2;
      }, solve: () => {
        L.sol.forEach((s, i) => pegs[i].set(s));
      }, hit, tap, volts: () => {
        U = Math.round(volts(Cq(), dm()));
        cheese();
      }, V: (u) => {
        U = u;
        cheese();
      }, crs: () => L }
    };
  }
});
var f1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, "");
export {
  golf_lab_default as default
};
