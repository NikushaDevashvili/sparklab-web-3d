// app/labs/circ-lab.js
import * as T from "three";
import { V, clamp, damp } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh, box, paint, print, write } from "../core/kit.js";
import { label } from "../core/rice.js";
import { makeDisplay, makePanel, makeWire, makeCells, makeCoils, makeHouse, makeBulb, makeFuseBox, makeMachine, makeCity, createCircFilm } from "../core/circuit.js";

// app/labs/circ-physics.js
var CELL = 1.5;
var COIL = 5;
var amps = (n, m, inner = 0) => CELL * n / (COIL * m + inner);
var TARGETS = [[2, 1], [3, 1], [3, 2], [1, 2], [4, 1], [2, 3], [5, 2], [6, 1], [1, 3], [4, 3]].map(([n, m]) => ({ n, m, I: amps(n, m) }));
var R = 10;
var U = 12;
var FULL = U / R;
var inf = 1e12;
var r = (on) => on ? R : inf;
var par = (a, b) => 1 / (1 / a + 1 / b);
function lamps(kind, on = [1, 1, 1]) {
  const [a, b, c] = on.map(r);
  if (kind === "row") {
    const I2 = U / (a + b + c);
    return [I2, I2, I2];
  }
  if (kind === "side") return [U / a, U / b, U / c];
  if (kind === "mixA") {
    const I2 = U / (a + par(b, c)), V2 = U - I2 * a;
    return [I2, V2 / b, V2 / c];
  }
  const I = U / (b + c);
  return [U / a, I, I];
}
var KINDS = { row: "All in a row", side: "Side by side", mixA: "A first, then two branches", mixB: "A alone, B and C in a row" };
var KK = Object.keys(KINDS);
var ORDERS = [{ say: "All three houses fully bright.", kind: "side" }, { say: "All three equally dim. The battery should last long.", kind: "row" }, { say: "A fully bright. B and C dim.", kind: "mixB" }, { say: "A brighter than the others, but nobody fully bright.", kind: "mixA" }, { say: "If one lamp breaks, the others must not notice.", kind: "side" }, { say: "If any lamp breaks, all must go dark.", kind: "row" }];
var VOLT = 230;
var FUSE = 16;
var THINGS = { oven: { name: "Oven", w: 2300, t: 14, done: "The pizza is ready." }, kettle: { name: "Kettle", w: 2e3, t: 7, done: "The tea is ready." }, toaster: { name: "Toaster", w: 900, t: 6, done: "The toast is ready." }, mixer: { name: "Mixer", w: 400, t: 8, done: "The dough is ready." } };
var TK = Object.keys(THINGS);
var ALWAYS = 150;
var BEST = 21;

// app/labs/circ-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>A battery pushes electrons round a closed path. More volts push harder, more ohms hold back, and every branch is a new way.</p></div>
<div><h3>How the rounds work</h3><p><b>Push and hold back:</b> guess what twice the battery and twice the coil do. Then make exactly the current that is ordered, and test a tired battery.</p><p><b>The street:</b> three houses, four ways to connect them. Press a house to take its lamp out. Every solved order lights a part of the city.</p><p><b>Cook dinner:</b> four machines, one fuse of 16 amperes. Switch on as much as you can, but not too much. How fast is dinner ready?</p></div>
<div><h3>Three things to try</h3><ul><li><b>Watch the blue runners.</b> Same speed everywhere in a row. At a branch they split up.</li><li><b>Divide volts by ohms</b> before you press. The meter agrees with you.</li><li><b>Plan the kitchen on paper.</b> 21 minutes is the best time.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Are the lamps in our classroom in a row or side by side? How can you tell?</li><li>Does a lamp use up electrons?</li><li>Why is the fuse thinner than the other wires?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Batteries, small lamps and cables with clips are safe for pupils. Never connect the two ends of a battery with only a wire: it gets hot. Never experiment with the wall socket: 230 volts can kill.</p></div>
<div><h3>Where it fits</h3><p>Grades 4 to 11: energy by electric current (NGSS 4-PS3-2), and AP Physics 2, unit 11: Ohm’s law, compound circuits, power. In Georgia: grade 10, laws of direct current, and exam section 9.</p></div>
<div><h3>What is real and what is simplified</h3><p>All numbers follow Ohm’s law and P = U · I exactly. Real lamps get more resistance when they are hot, ours do not. The runners are electrons, so they go from minus to plus. Real ones crawl much slower than a snail, but all of them start at once. A real fuse of 16 A holds 20 A for a while, ours goes at once.</p></div>`;
var LEARNED = ["Current is volts divided by ohms.", "In a row all share one way. Side by side each has its own.", "Too many machines, too much current: the fuse opens."];
var ASK = [
  { q: "Where is the current larger: before or after the coil?", right: "The same everywhere", wrong: ["Before the coil", "After the coil"], why: "Nothing gets lost on the way. As many electrons leave the coil as go in. What they leave behind is energy." },
  { q: "Old fairy lights: one lamp breaks and all are dark. Why?", right: "They are in a row", wrong: ["They are side by side", "The plug is too weak"], why: "In a row there is only one way. One gap, and the electrons stop everywhere." },
  { q: "Why does a house need a fuse?", right: "So that no wire gets too hot", wrong: ["So that the bill is smaller", "So that the lamps are brighter"], why: "Side by side, all currents add up in the main wire. Too much makes it hot enough to start a fire. The fuse opens first." }
];
var X = [-2.7, 0, 2.7];
var HX = { oven: -2.6, toaster: -0.75, mixer: 0.85, kettle: 2.45 };
var TOP = 1.12;
var NET = { row: { w: [[[0.8, 1], [4.4, 1], [4.4, 3.4], [-4.4, 3.4], [-4.4, 1], [-0.8, 1]]], I: ([a]) => [a] }, side: { w: [[[0.8, 1], [4.4, 1], [4.4, 5.12], [2.7, 5.12]], [[2.7, 5.12], [0, 5.12]], [[0, 5.12], [-2.7, 5.12]], [[-2.7, 5.12], [-2.7, 2.1]], [[0, 5.12], [0, 2.1]], [[2.7, 5.12], [2.7, 2.1]], [[2.7, 2.1], [0, 2.1]], [[0, 2.1], [-2.7, 2.1]], [[-2.7, 2.1], [-4.4, 2.1], [-4.4, 1], [-0.8, 1]]], I: ([a, b, c]) => [a + b + c, a + b, a, a, b, c, c, b + c, a + b + c] }, mixA: { w: [[[0.8, 1], [4.4, 1], [4.4, 5.12], [2.7, 5.12]], [[2.7, 5.12], [0, 5.12]], [[0, 5.12], [0, 2.1]], [[2.7, 5.12], [2.7, 2.1]], [[2.7, 2.1], [0, 2.1]], [[0, 2.1], [-1.35, 2.1], [-1.35, 3.4], [-4.4, 3.4], [-4.4, 1], [-0.8, 1]]], I: ([a, b, c]) => [a, b, b, c, c, a] }, mixB: { w: [[[0.8, 1], [4.4, 1], [4.4, 3.4]], [[4.4, 3.4], [4.4, 5.12], [-2.7, 5.12], [-2.7, 2.1]], [[4.4, 3.4], [-1.35, 3.4], [-1.35, 2.1], [-2.7, 2.1]], [[-2.7, 2.1], [-4.4, 2.1], [-4.4, 1], [-0.8, 1]]], I: ([a, b]) => [a + b, a, b, a + b] } };
var SHORT = { row: "In a row", side: "Side by side", mixA: "A, then branches", mixB: "A alone, B–C in a row" };
var circ_lab_default = kitLab({
  id: "circ",
  title: "Circuit city",
  blurb: "One lamp goes out. Who else sits in the dark?",
  topic: "Electric circuits",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createCircFilm, at: [7, 14, 23, 31], end: 39, captions: [[0, "Electrons are already everywhere in the wire. The battery only pushes, and all of them start at once."], [7, "In a thin or long wire they bump into atoms more often. That holds them back: resistance."], [14, "In a row there is one way through all lamps. Side by side every lamp has a way of its own."], [23, "Every machine adds its current. In the main wire the electrons shake the atoms, and the wire gets hot."], [31, "The fuse is the weakest spot on purpose. It opens before the wires in the wall burn."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T.Group(), panel = makePanel(), G1 = new T.Group(), G2 = new T.Group(), G3 = new T.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 120, puffs: 50, drops: 4 }), L0 = V(), W = V();
    B.add(panel.g || panel, G1, G2, G3);
    group.add(B);
    const loop = makeWire([[-0.05, 1.3], [3.5, 1.3], [3.5, 4.5], [-3.5, 4.5], [-3.5, 1.3], [0.05, 1.3]]), cells = makeCells(), coils = makeCoils(), am = makeDisplay(1.5, 0.56), vm = makeDisplay(1.5, 0.5, "#ffd97a", "#2a1c08"), want = makeDisplay(2.6, 0.56, "#ffffff", "#1f4e8c"), leads = [-1, 1].map((s) => makeWire([[s * 3, 1.3], [s * 3, 2.35], [s * 0.7, 2.35]], { r: 0.035, runners: 0, gap: 99 }));
    cells.g.position.set(0, 1.3, 0.06);
    coils.g.position.set(0, 4.5, 0.06);
    am.g.position.set(-3.5, 3.4, 0.12);
    vm.g.position.set(0, 2.35, 0.08);
    want.g.position.set(0, 3.35, 0.08);
    leads.forEach((l) => {
      l.im.visible = false;
      l.g.children[0].material.color.set("#2a3036");
      G1.add(l.g);
    });
    G1.add(loop.g, cells.g, coils.g, am.g, vm.g, want.g);
    const nets = {};
    KK.forEach((k) => {
      const g = new T.Group(), L = NET[k].w.map((p) => makeWire(p, { r: 0.06 }));
      L.forEach((w) => g.add(w.g));
      G2.add(g);
      nets[k] = { g, L };
    });
    const houses = ["A", "B", "C"].map((n2, i) => {
      const h = makeHouse(["#e9b46a", "#8fc0d8", "#b7cf8f"][i], n2);
      h.g.position.set(X[i], 3.4, 0.36);
      G2.add(h.g);
      return h;
    }), bulbs = houses.map((h, i) => {
      const b = makeBulb();
      b.position.set(X[i] + 0.62, 2.35, 0.95);
      b.rotation.z = -0.5;
      G2.add(b);
      return b;
    }), batt = new T.Group();
    mesh(box(1.7, 0.86, 0.6, 0.06), paint("#2a3440", { roughness: 0.4 }), 0, 0, 0, batt);
    {
      const p = mesh(new T.PlaneGeometry(1.3, 0.56), new T.MeshStandardMaterial({ roughness: 0.5, map: print(520, 224, (q, w, h) => {
        q.fillStyle = "#ffb52e";
        q.fillRect(0, 0, w, h);
        q.textAlign = "center";
        q.textBaseline = "middle";
        write(q, "12 V", w / 2, h / 2 + 6, 150, "#1c2430", w - 40, 800);
      }) }), 0, 0, 0.305, batt);
      p.castShadow = false;
    }
    batt.position.set(0, 1, 0.12);
    const city = makeCity();
    city.g.position.set(0, 5.5, -0.32);
    G2.add(batt, city.g);
    const fb = makeFuseBox(), wires = {}, mach = {}, tags = {}, counter = new T.Group();
    fb.g.position.set(-3.95, 4.15, 0.05);
    mesh(box(7.6, 0.16, 1.7, 0.05), paint("#8a5a34", { roughness: 0.5 }), 0, 0, 0, counter);
    mesh(box(7.3, 1, 1.3, 0.05), paint("#f1ece0", { roughness: 0.6 }), 0, -0.56, 0, counter);
    counter.position.set(-0.1, TOP - 0.08, 0.75);
    G3.add(fb.g, counter);
    TK.forEach((k, i) => {
      const y = 4.95 - i * 0.24;
      wires[k] = makeWire([[-3.32, y], [HX[k], y], [HX[k], 2.4]], { r: 0.05 });
      mach[k] = makeMachine(k);
      mach[k].g.position.set(HX[k], TOP, 0.78);
      tags[k] = label(0.42, 460, 84);
      tags[k].position.set(HX[k], TOP - 0.62, 1.62);
      G3.add(wires[k].g, mach[k].g, tags[k]);
    });
    [0, 1, 2].forEach((i) => {
      const g = new T.Group();
      g.userData = { mouth: 1.4, hit: [0.85, 1.7] };
      H.add("h" + i, g, { kind: "tap", name: `House ${"ABC"[i]}`, contact: false, quiet: true });
    });
    TK.forEach((k) => {
      const g = new T.Group();
      g.userData = { mouth: 1.4, hit: mach[k].g.userData.hit };
      H.add("m-" + k, g, { kind: "tap", name: THINGS[k].name, contact: false });
    });
    let n = 1, m = 2, inner = 0, live = true, order = null, oi = 0, tries = 0, list = [], kind = "row", out = [1, 1, 1], power = true, solved = 0, testAt = 0, on = {}, prog = {}, clockT = 0, blown = 0, trips = 0, energy = 0, last = false, asks = 0;
    const ohm = () => S.mode === "ohm", street = () => S.mode === "street", kit = () => S.mode === "kitchen", I1 = () => live ? amps(n, m, inner) : 0, load = () => blown ? 0 : (ALWAYS + TK.reduce((a, k) => a + (on[k] ? THINGS[k].w : 0), 0)) / VOLT, f2 = (v) => (Math.round(v * 100) / 100).toFixed(2);
    const set = () => {
      G1.visible = ohm();
      G2.visible = street();
      G3.visible = kit();
      KK.forEach((k) => {
        nets[k].g.visible = k === kind;
      });
    }, knob = (dn, dm) => {
      n = clamp(n + dn, 1, 6);
      m = clamp(m + dm, 1, 6);
      tries++;
      c.sound.pop(dn ? 380 + n * 40 : 520 - m * 40, 0.07, 1);
      if (S.phase === "order" && Math.abs(amps(n, m) - order.I) < 1e-3) {
        solved++;
        c.chord(true, 560 + solved * 60);
        W.set(B.position.x, 4, 0.5);
        fx.spark(W.x, W.y, 0.5, 40, 2.6, "#7dffb4");
        c.go("hit");
      } else c.refresh();
    };
    const flip = (k) => {
      kind = k;
      power = false;
      out = [1, 1, 1];
      c.sound.pop(420, 0.06, 1.1);
      set();
      c.refresh();
    }, test = () => {
      power = true;
      tries++;
      testAt = 0;
      last = kind === list[oi].kind;
      c.go("test");
    }, tapHouse = (i) => {
      if (!["order2", "free"].includes(S.phase)) return;
      out[i] = out[i] ? 0 : 1;
      power = true;
      c.sound.pop(out[i] ? 520 : 240, 0.08, 1);
      c.refresh();
    }, use = (k) => {
      if (S.phase !== "cook" || prog[k] >= 1) return;
      on[k] = !on[k];
      c.sound.pop(on[k] ? 520 : 300, 0.08, 1);
      c.refresh();
    };
    return {
      first: "ohm",
      views: (q) => q,
      modes: { ohm() {
        n = 1;
        m = 2;
        inner = 0;
        live = true;
        tries = 0;
        solved = 0;
        list = [...TARGETS].sort(() => Math.random() - 0.5).slice(0, 3);
        set();
        c.go("bet1");
      }, street() {
        kind = "row";
        power = true;
        out = [1, 1, 1];
        solved = 0;
        tries = 0;
        oi = 0;
        const a = [...ORDERS].sort(() => Math.random() - 0.5);
        list = a.slice(0, 5);
        set();
        c.go("bet3");
      }, kitchen() {
        on = {};
        prog = Object.fromEntries(TK.map((k) => [k, 0]));
        clockT = 0;
        blown = 0;
        trips = 0;
        energy = 0;
        set();
        c.go("cook");
      } },
      phases: {
        bet1: { step: 1, enter: set, hint: "One battery, two coils. We add a second battery. What does the current do?", buttons: [["It doubles", c.bet("a1", 1, "show1")], ["It stays", c.bet("a1", 0, "show1")], ["It halves", c.bet("a1", 0, "show1")]] },
        show1: { step: 1, quiet: true, enter: () => {
          n = 2;
        }, hint: "Twice the push, twice the current. Look how fast they run!" },
        bet2: { step: 2, hint: "Now four coils instead of two. And the current?", buttons: [["It doubles", c.bet("a2", 0, "show2")], ["It stays", c.bet("a2", 0, "show2")], ["It halves", c.bet("a2", 1, "show2")]] },
        show2: { step: 2, quiet: true, enter: () => {
          m = 4;
        }, hint: "Twice the resistance, half the current." },
        order: { step: 3, enter() {
          order = list[solved];
          if (amps(n, m) === order.I) m = m === 6 ? 5 : m + 1;
        }, hint: () => `Make exactly ${f2(order.I)} A.`, buttons: [["Battery −", () => knob(-1, 0)], ["Battery +", () => knob(1, 0)], ["Coil −", () => knob(0, -1)], ["Coil +", () => knob(0, 1)]], stuck: "Volts divided by ohms makes amperes." },
        hit: { step: 3, quiet: true, hint: () => `Yes: ${f2(CELL * n)} V divided by ${COIL * m} Ω makes ${f2(order.I)} A.` },
        bet3b: { step: 4, enter() {
          n = 3;
          m = 1;
          inner = 2.5;
          live = false;
        }, hint: "A tired battery. With nothing connected it shows 4.5 V. What will it show when it has to work?", buttons: [["4.5 V", c.bet("right", 0, "tired")], ["Less", c.bet("right", 1, "tired")], ["More", c.bet("right", 0, "tired")]] },
        tired: { step: 4, quiet: true, enter() {
          live = true;
        }, hint: "Only 3 V! An old battery has resistance inside, too. It keeps a part for itself." },
        bet3: { enter: set, hint: "Three houses in a row. The lamp in house B breaks. What happens?", buttons: [["All go dark", c.bet("right", 1, "break")], ["Only B goes dark", c.bet("right", 0, "break")], ["A and C get brighter", c.bet("right", 0, "break")]] },
        break: { quiet: true, enter: () => {
          out = [1, 0, 1];
          c.sound.pop(200, 0.14, 0.6);
        }, hint: "One way, one gap: all are dark." },
        order2: { enter: set, items: ["h0", "h1", "h2"], next: () => null, hint: () => list[oi].say, buttons: () => [...KK.map((k) => [SHORT[k], () => flip(k), k === kind && !power]), ["Switch on!", test, true]], stuck: "Choose how to connect them, then switch on." },
        test: { quiet: true, hint: () => S.t < 1 ? "Switched on…" : last ? "The houses are happy!" : "Not what they ordered." },
        cook: { enter: set, items: () => TK.filter((k) => prog[k] < 1).map((k) => "m-" + k), next: () => {
          const p = TK.find((k) => !on[k] && prog[k] < 1 && (ALWAYS + THINGS[k].w + TK.reduce((a, q) => a + (on[q] ? THINGS[q].w : 0), 0)) / VOLT <= FUSE);
          return p ? { key: "m-" + p, to: { x: H.items["m-" + p].home.x, z: 1, top: 2, r: 1, bottom: () => 1, label: "the kitchen" }, go: () => use(p) } : null;
        }, hint: () => clockT ? `${Math.floor(clockT)} minutes. ${f2(load())} of 16 A.` : "Cook dinner! Press the machines. The fuse holds 16 A.", stuck: "Press a machine." },
        trip: { hint: "Click. Too much at once, and everything is dark.", buttons: [["Push the fuse back", () => {
          blown = 0;
          TK.forEach((k) => {
            on[k] = false;
          });
          c.sound.pop(300, 0.16, 0.8);
          c.go("cook");
        }, true]], stuck: "Push the fuse back." },
        ready: { quiet: true, hint: "Dinner is ready!" },
        done: { enter: set, items: [] }
      },
      targets: () => [],
      onTap: (i) => i.key[0] === "h" ? tapHouse(+i.key[1]) : use(i.key.slice(2)),
      layout(q) {
        const s = q ? 0.7 : 1;
        B.scale.setScalar(s);
        B.position.set(q ? 0 : -1.5, 0, q ? -0.4 : -0.2);
        const at = (x, y, z) => [x * s + B.position.x, z * s + B.position.z, y * s], items = {};
        X.forEach((x, i) => {
          items["h" + i] = at(x, 2.75, 0.4);
        });
        TK.forEach((k) => {
          items["m-" + k] = at(HX[k], TOP, 0.78);
        });
        Object.values(H.items).forEach((i) => i.hit.scale.setScalar(s));
        return { items, elephant: q ? [0.5, 0, 0, 0].map((v, i) => [0.5, 2.4, 2.4, -0.5][i]) : [1, 5.3, 0.2, -0.55], frame: { tall: q ? 7 : street() ? 8 : 7, wide: q ? 7.4 : 15, lift: q ? 2.5 : street() ? 3.5 : 3, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        if (ohm()) {
          const I = I1(), Pw = I * I * COIL * m;
          cells.set(n);
          coils.set(m);
          cells.tick(f);
          coils.tick(f, Pw / m / 3);
          loop.tick(f, I * 1.5, clamp(I / 2.2, 0, 1) * 0.25);
          am.say(`${f2(I)} A`);
          vm.say(`${f2(CELL * n - I * inner)} V`);
          want.g.visible = p === "order" || p === "hit";
          if (order) want.say(`${f2(order.I)} A ?`);
          if (p === "show1" && S.t > 3.4) c.go("bet2");
          if (p === "show2" && S.t > 3.2) c.go("order");
          if (p === "hit" && S.t > 2.6) c.go(solved >= 3 ? "bet3b" : "order");
          if (p === "tired" && S.t > 5) {
            c.addRun({ k: "ohm", n: tries });
            c.win({ ohm: 1, tries });
          }
        }
        if (street()) {
          const Il = power ? lamps(kind, out) : [0, 0, 0], Iw = NET[kind].I(Il);
          nets[kind].L.forEach((w, i) => w.tick(f, Iw[i] * 0.8));
          houses.forEach((h, i) => {
            h.tick(f, (Il[i] / FULL) ** 2);
            bulbs[i].visible = !out[i];
          });
          if (p === "break" && S.t > 3.6) {
            out = [1, 1, 1];
            c.go("order2");
          }
          if (p === "test") {
            const br = /break/.test(list[oi].say);
            if (br && S.t > 1.2) out = [1, 0, 1];
            if (S.t > (br ? 3.4 : 2.6)) {
              out = [1, 1, 1];
              if (last) {
                oi++;
                solved++;
                c.chord(true, 520 + solved * 50);
                if (oi >= 5) {
                  c.addRun({ k: "street", n: tries });
                  c.win({ street: 1, tries });
                } else {
                  power = false;
                  c.go("order2");
                }
              } else {
                c.sound.pop(210, 0.12, 0.7);
                power = false;
                c.go("order2");
              }
            }
          }
          city.light(solved / 5);
        }
        if (kit()) {
          const I = load(), over = I > FUSE;
          fb.d.say(blown ? "0 A" : `${f2(I)} A`, over || blown ? "#ff6a5a" : "#7dffb4");
          fb.tick(f, blown);
          if (p === "cook" && (clockT || TK.some((k) => on[k]))) {
            clockT += f;
            energy += I * VOLT * f / 6e4;
            TK.forEach((k) => {
              if (on[k] && prog[k] < 1) {
                prog[k] = Math.min(1, prog[k] + f / THINGS[k].t);
                if (prog[k] >= 1) {
                  on[k] = false;
                  c.chord(true, 660);
                  B.localToWorld(W.set(HX[k], TOP + 1.6, 1));
                  fx.spark(W.x, W.y, W.z, 34, 2.4, "#ffd34d");
                  c.note(THINGS[k].done, 2.4);
                  c.relay();
                  c.refresh();
                } else if (Math.floor(clockT * 2) !== Math.floor((clockT - f) * 2)) c.refresh();
              }
            });
            S.hot = over ? (S.hot || 0) + f : 0;
            if (S.hot > 0.7) {
              blown = 1;
              trips++;
              clockT += 3;
              S.hot = 0;
              B.localToWorld(W.set(-3.95, 4.6, 0.4));
              fx.spark(W.x, W.y, W.z, 90, 3.6, "#ffe9a0");
              fx.steam(W.x, W.y, W.z, 8, 0.8, 1, "#8a8a8a", 0.5);
              c.sound.crack?.(0.6);
              c.sound.pop(120, 0.3, 0.5);
              c.go("trip");
            }
            if (TK.every((k) => prog[k] >= 1)) {
              c.go("ready");
            }
          }
          if (p === "ready" && S.t > 1.4) {
            const q = Math.round(clockT);
            c.addRun({ k: "kitchen", n: q });
            c.win({ kitchen: 1, q, trips, energy });
          }
          TK.forEach((k) => {
            const a = blown ? 0 : on[k] ? THINGS[k].w / VOLT : 0;
            wires[k].tick(f, a * 0.16, clamp(a / 10, 0, 1) * (over ? 1 : 0.55));
            mach[k].tick(f, on[k] && !blown, prog[k]);
            tags[k].say(prog[k] >= 1 ? "✓" : prog[k] ? `${Math.floor(prog[k] * 100)} %` : `${THINGS[k].w} W`);
            if (k === "kettle" && on[k] && prog[k] > 0.5 && Math.random() < f * 12) {
              B.localToWorld(W.set(HX[k] - 0.55, TOP + 1, 0.8));
              fx.steam(W.x, W.y, W.z, 1, 0.6, 1.2, "#ffffff", 0.4);
            }
          });
          c.sound.hiss(on.kettle && !blown ? 0.012 : 0, 2400);
        }
        stage.dim += ((p === "done" ? 0.1 : street() ? 0.42 : kit() ? blown ? 0.75 : 0.12 : 0.1) - stage.dim) * damp(5, f);
        L0.set(B.position.x, street() ? 3.4 : 2.6, 0);
        return { look: p === "done" ? null : L0, wow: p === "trip" && S.t < 1.4 ? 0.7 : 0 };
      },
      over: (r2) => r2.ohm ? "You can order any current!" : r2.street ? "The whole city is lit!" : r2.q <= BEST ? `${r2.q} minutes. Nobody can do it faster!` : `Dinner in ${r2.q} minutes.`,
      after: (r2) => r2.ohm ? [["The street", "street"], ["Cook dinner", "kitchen"]] : r2.street ? [["Cook dinner", "kitchen"], ["Five new orders", "street"]] : [["Cook faster", "kitchen"], ["The street", "street"]],
      next: [["The street", "Three houses, four ways", "street", "street"], ["Cook dinner", "Do not blow the fuse", "kitchen", "kitchen"], ["What runs in a wire?", "Electrons and atoms", "film"]],
      card: (r2) => r2.ohm ? { n: r2.tries, unit: "", label: "changes for three orders", say: S.right ? "And you knew the tired battery." : "A tired battery shows less as soon as it works.", bars: [{ name: "1 battery, 2 coils", v: 0.15, text: "0.15 A", fill: "#5fb0ff" }, { name: "2 batteries, 2 coils", v: 0.3, text: "0.30 A", fill: "#5fb0ff", main: true }, { name: "2 batteries, 4 coils", v: 0.15, text: "0.15 A", fill: "#5fb0ff" }], ask: ASK[0] } : r2.street ? { n: r2.tries, unit: "", label: "tries for five orders", say: r2.tries < 7 ? "You see through every circuit." : "Follow one electron with your finger. That helps.", bars: [{ name: "Side by side", v: 1, text: "full", fill: "#ffd34d", main: true }, { name: "In a row", v: 0.11, text: "1/9", fill: "#ffd34d" }], ask: ASK[1] } : { n: r2.q, unit: "min", label: "until dinner was ready", say: `${f2(r2.energy)} kWh, and the fuse went ${r2.trips} times.`, bars: [{ name: "You", v: r2.q, text: `${r2.q} min`, fill: "#ff9a3c", main: true }, { name: "Best possible", v: BEST, text: `${BEST} min`, fill: "#6fd6a0" }, { name: "One after the other", v: 35, text: "35 min", fill: "#b9b4a4" }], ask: ASK[2] },
      stats: () => ohm() ? [[`${f2(CELL * n - I1() * inner)} V`, "push"], [`${COIL * m} Ω`, "holds back"], [`${f2(I1())} A`, "current"]] : street() ? ((I) => [[`${Math.round((I[0] / FULL) ** 2 * 100)} %`, "A"], [`${Math.round((I[1] / FULL) ** 2 * 100)} %`, "B"], [`${Math.round((I[2] / FULL) ** 2 * 100)} %`, "C"]])(power ? lamps(kind, out) : [0, 0, 0]) : [[`${Math.floor(clockT)} min`, "on the clock"], [`${f2(load())} A`, "of 16 A"], [`${f2(energy)} kWh`, "used"]],
      chartEmpty: "Every street and every dinner lands here.",
      row: (r2) => r2.k === "kitchen" ? ["Cook dinner", `${r2.n} min`, 2100 / r2.n, "#ff9a3c"] : r2.k === "street" ? ["The street", `${r2.n}`, 500 / r2.n, "#ffd34d"] : ["Volts and ohms", `${r2.n}`, 600 / Math.max(6, r2.n), "#5fb0ff"],
      debug: { knob, order: () => order, flip, test, want: () => list[oi]?.kind, use, on: () => on }
    };
  }
});
export {
  circ_lab_default as default
};
