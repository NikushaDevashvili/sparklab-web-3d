// app/labs/yeast-lab.js
import * as T from "three";
import { clamp, mix, damp, ease } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { mesh, box } from "../core/kit.js";
import { label } from "../core/rice.js";
import { crowd } from "../core/jelly.js";
import { playSet, matte, lathe } from "../core/play.js";
import { flesh, plinth } from "../core/hero.js";
import { makeBottle, makeIce, makeSpoon, makeYeastCell, makeSugar, makeGauge, makeMushroom, makeGround, makeFood, fibres, dots, BAL, createYeastFilm } from "../core/yeast.js";

// app/labs/yeast-biology.js
var T0 = 2;
var TB = 37;
var TM = 52;
var BEST = 20;
function warmth(T2) {
  if (T2 <= T0 || T2 >= TM) return 0;
  const a = (T2 - TM) * (T2 - T0) ** 2, b = (TB - T0) * ((TB - T0) * (T2 - TB) - (TB - TM) * (TB + T0 - 2 * T2));
  return Math.max(0, a / b);
}
var FOOD = { sugar: 1, flour: 0.42, salt: 0.04, none: 0.03 };
var gas = (T2, min, food = 1) => BEST * warmth(T2) * food * Math.max(0, min - 3 * (1 - Math.exp(-min / 3)));
var AIR = { energy: 30, co2: 6, alcohol: 0, o2: 6, water: 6 };
var NOAIR = { energy: 2, co2: 2, alcohol: 2, o2: 0, water: 0 };
var ORDERS = [
  { id: "grow", text: "Collect 90 energy, so that new yeast cells can grow.", need: { energy: 90 } },
  { id: "gel", text: "Make 6 alcohol for a bottle of hand gel.", need: { alcohol: 6 } },
  { id: "gas", text: "Make 12 gas bubbles for a loaf of bread.", need: { co2: 12 } },
  { id: "both", text: "Make 60 energy and 4 alcohol.", need: { energy: 60, alcohol: 4 } },
  { id: "mix", text: "Make 30 energy, 2 alcohol and 8 bubbles.", need: { energy: 30, alcohol: 2, co2: 8 } }
];
var sum = (a, b) => ({ energy: 30 * a + 2 * b, co2: 6 * a + 2 * b, alcohol: 2 * b });
var full = (o, a, b) => {
  const s = sum(a, b);
  return Object.keys(o.need).every((k) => s[k] >= o.need[k]);
};
function fewest(o) {
  for (let n = 1; n < 40; n++) for (let a = n; a >= 0; a--) if (full(o, a, n - a)) return [n, a, n - a];
}
var dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function field(n = 7, W = 7.6, H = 2.9) {
  for (; ; ) {
    const P = [[0, H / 2 + 0.12]];
    let k = 0;
    while (P.length <= n && k++ < 900) {
      const p = [(Math.random() - 0.5) * W, (Math.random() - 0.5) * H];
      if (P.every((q) => dist(p, q) > 1.35) && p[1] < H / 2 - 0.1) P.push(p);
    }
    if (P.length > n && Math.abs(best(P) - P.length * 1.6) < 99) return P;
  }
}
var near = (P, done, i) => done.reduce((a, j) => dist(P[j], P[i]) < dist(P[a], P[i]) ? j : a, done[0]);
function best(P) {
  const D = [0];
  let s = 0;
  while (D.length < P.length) {
    let b = 1e9, w = 0;
    P.forEach((p, i) => {
      if (D.includes(i)) return;
      const d = dist(p, P[near(P, D, i)]);
      if (d < b) {
        b = d;
        w = i;
      }
    });
    D.push(w);
    s += b;
  }
  return s;
}

// app/labs/yeast-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Yeast is a living fungus: it eats sugar, breathes out gas, and works best when it is warm.</p></div>
<div><h3>How the rounds work</h3><p><b>Balloon race:</b> four bottles at four temperatures. Then the hot and the cold bottle both go to 37 °C: only one wakes up. Last, four kinds of food.</p><p><b>Air on, air off:</b> feed one cell with sugar and fill three orders with as few sugars as you can.</p><p><b>Hidden threads:</b> grow a fungus from food to food with as little thread as possible.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Let the class bet</b> before every race and count hands.</li><li><b>Stop at the 60 °C bottle:</b> asleep or dead? How could we find out?</li><li><b>Play the threads twice.</b> Who finds the trick?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does bread dough stand in a warm place, but not in the oven?</li><li>Why does alcohol burn?</li><li>What would a forest look like without fungi?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Put 7 g dry yeast, 2 teaspoons of sugar and 150 ml of water at 37 °C into a small bottle and pull a balloon over it. Wait 20 to 30 minutes. Never close the bottle with a cap: the pressure can burst it. An adult handles water above 45 °C. Do not collect or taste wild mushrooms.</p></div>
<div><h3>Where it fits</h3><p>Middle school: living things and energy from food (NGSS MS-LS1-1, MS-LS1-7). High school: respiration (HS-LS1-7) and what enzymes need (HS-LS1-3). In Georgia: fungi and cell respiration in the exam programme.</p></div>
<div><h3>What is real and what is simplified</h3><p>The gas numbers follow a usual growth curve for baker’s yeast, rounded. 30 minutes pass in a few seconds. "About 30" energy packets (ATP) for one sugar is the school-book number; yeast itself gets fewer, about 16 to 18. With very much sugar yeast makes some alcohol even when there is air. A fungus does not plan: it grows in all directions, and threads that find nothing die off. The result is still a short network.</p></div>`;
var LEARNED = ["Yeast is a fungus of one cell. It turns sugar into gas.", "Cold makes yeast sleep, great heat kills it.", "With air, one sugar gives about 15 times more energy than without."];
var ASK = [
  { q: "The yeast in the 60 °C bottle did nothing, even at 37 °C. Why?", right: "Its enzymes are destroyed", wrong: ["It was asleep", "It had no sugar"], why: "Great heat cooks the proteins, as in an egg. That cannot be turned back." },
  { q: "Where does the rest of the energy go when there is no air?", right: "It stays in the alcohol", wrong: ["It disappears", "Into the balloon"], why: "Energy never disappears. Alcohol still holds it, so alcohol can burn." },
  { q: "You pick a mushroom. What happens to the fungus?", right: "It lives on below the ground", wrong: ["It is dead", "It becomes a plant"], why: "The mushroom is only its fruit. The threads in the ground are the body." }
];
var BX = (i) => -4.35 + i * 2.62;
var TS = [60, 37, 20, 5];
var FK = ["sugar", "flour", "salt", "none"];
var FN = ["Sugar", "Flour", "Sugar and much salt", "Only water"];
var GX = [2.15, 3.15, 4.15];
var GN = ["Energy", "Gas", "Alcohol"];
var GK = ["energy", "co2", "alcohol"];
var CX = -1.75;
var CY = 3;
var OX = -0.35;
var OY = 2.1;
var yeast_lab_default = kitLab({
  id: "yeast",
  sunny: true,
  title: "Yeast party",
  blurb: "Something alive blows up the balloons.",
  topic: "Fungi, yeast, breathing with and without air",
  subject: "Biology",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createYeastFilm, at: [9, 19, 29], end: 40, captions: [[0, "Yeast is a fungus, and each one is a single cell. When it has food, it grows a bud. The bud becomes a new yeast cell."], [9, "Yeast needs warmth. At 5 °C it sleeps, at 37 °C it works best, and at 60 °C its enzymes break and it dies."], [19, "With air, the cell takes the sugar fully apart and gets a lot of energy. Without air it stops half-way, and alcohol is left."], [29, "Most fungi are long thin threads that look for food in the ground. A mushroom is only the fruit. It sends out spores."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["warm", "air", "wood"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.5, lift: 3, bounds: [11, 5.9, 3.05], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop } = X;
    const B = TS.map((_, i) => {
      const b = makeBottle(i);
      b.g.position.set(BX(i), 0, 0.3);
      b.g.scale.setScalar(1.22);
      G.warm.add(b.g);
      b.l = label(0.46, 700, 88);
      b.l.position.set(BX(i), 0.42, 1.75);
      b.n = label(0.44, 420, 84);
      G.warm.add(b.l, b.n);
      return b;
    }), ice = makeIce(G.warm), clk = label(0.62, 700, 92), sp = makeSpoon(), spi = H.add("spoon", sp, { kind: "drop", name: "Add the yeast", contact: false, quiet: true, mouth: 0.1 }), dish = mesh(lathe([[0, 0], [0.5, 0], [0.62, 0.14], [0.58, 0.15], [0.46, 0.05], [0, 0.05]]), matte("#eef0ee"), 0, 0, 0);
    clk.position.set(-0.4, 6, 0);
    G.warm.add(clk);
    void dish;
    const cell = makeYeastCell(G.air, 1.32), sug = makeSugar(0.52), sgi = H.add("sugar", sug, { kind: "drop", name: "Feed one sugar", contact: false, quiet: true, mouth: 0.3 }), pl = plinth(1.15, "#ffd98a"), heap = crowd(9, box(0.5, 0.5, 0.5, 0.05), flesh("#fff", { inst: true, deep: "#c8c4bc", bump: 1.1, gloss: 0.5, sss: 0.9 }), G.air), plateau = mesh(lathe([[0, 0], [0.95, 0], [1.12, 0.12], [1.06, 0.15], [0.9, 0.06], [0, 0.06]]), matte("#4a7f96"), -4.75, 0.02, 0.5, G.air), Ga = [["#ffc52e", "#d9780a"], ["#e8f7ff", "#7fbedd"], ["#c78bf0", "#7a34b0"]].map(([a, b], i) => {
      const q = makeGauge(a, b, G.air);
      q.g.position.set(GX[i], 0, 0.5);
      q.l = label(0.36, 420, 84);
      q.l.position.set(GX[i], -0.12 + 0.3, 1.25);
      q.n = label(0.46, 420, 90);
      q.mark = mesh(new T.TorusGeometry(0.42, 0.045, 12, 44).rotateX(Math.PI / 2), matte("#d8232f"), GX[i], 1, 0.5, G.air);
      G.air.add(q.l, q.n);
      return q;
    }), fly = dots(34), bub = crowd(26, new T.SphereGeometry(1, 18, 12), flesh("#fff", { inst: true, gloss: 1.2, sss: 0.9 }), G.air), al = crowd(2, lathe([[0, 0.3], [0.03, 0.24], [0.11, 0.08], [0.12, 0], [0.09, -0.08], [0, -0.12]], 24), flesh("#a65fd8", { gloss: 1, sss: 1.4, inst: true }), G.air);
    void plateau;
    cell.g.position.set(CX, CY, 0.3);
    pl.g.position.set(CX, 0, 0.3);
    G.air.add(pl.g);
    pl.power(0.38);
    G.air.add(fly.m);
    for (let i = 0; i < 9; i++) heap.set(i, -4.75 + (i % 3 - 1) * 0.52, 0.34 + (i > 5 ? 0.5 : 0), 0.5 + ((i / 3 | 0) % 2 - 0.5) * 0.52, 1, "#ffffff");
    heap.done?.();
    const gr = makeGround(), F = fibres(80), F2 = fibres(8), foods = [...Array(7)].map((_, i) => {
      const m = makeFood(i), g = new T.Group();
      g.userData = { mouth: 0.1, hit: [0.55, 0.75], fit: false };
      G.wood.add(m);
      const it = H.add("f" + i, g, { kind: "tap", name: "Grow to this food", contact: false, quiet: true }), l = label(0.4, 300, 88);
      G.wood.add(l);
      return { m, it, l };
    }), mush = [...Array(7)].map((_, i) => {
      const m = makeMushroom(G.wood, 0.72 + i * 37 % 10 / 16, ["#b8733a", "#c98a3a", "#a85a34"][i % 3]);
      m.g.position.set(OX + (i - 3) * 1.12 + Math.sin(i * 5) * 0.2, OY + 1.95, 0.1 + i % 2 * 0.25);
      return m;
    }), spo = dots(50), wl = label(0.56, 900, 90);
    gr.position.set(OX, OY, 0);
    wl.position.set(OX, 5.45, 0.3);
    G.wood.add(gr, F.im, F2.im, spo.m, wl);
    let min = 0, run = null, food = false, ml = [0, 0, 0, 0], temp = [...TS], dead = [0, 0, 0, 0], add = 0, okN = 0, air = true, tot = { energy: 0, co2: 0, alcohol: 0 }, show = [0, 0, 0], eat = null, ords = [], oi = 0, used = [0, 0], sumU = 0, sumB = 0, P = null, D = [], E = [], len = 0, bestL = 0, round = 0, grown = 0, first_ = 0, ansT = 0;
    const amounts = () => temp.map((T_, i) => dead[i] ? 0 : gas(T_, min, food ? FOOD[FK[i]] : 1)), startRace = () => {
      min = 0;
      run = { t: 0 };
      c.sound.pop(420, 0.1, 1.1);
    }, feedAll = () => {
      if (S.phase !== "m1" || add) return;
      add = 0.01;
      c.sound.pop(520, 0.1, 1.2);
    }, endRace = (to) => {
      run = null;
      c.chord(true, 523);
      c.go(to);
    };
    const feed = () => {
      if (!["a2", "a3", "ord"].includes(S.phase) || eat || ansT) return;
      eat = { t: 0, air, got: 0 };
      used[air ? 0 : 1]++;
      c.sound.pop(560, 0.1, 1.2);
      c.refresh();
    }, flip = () => {
      if (S.phase !== "ord" || eat) return;
      air = !air;
      c.sound.pop(air ? 700 : 380, 0.1, 1);
      c.refresh();
    }, order = () => ords[oi], newOrd = () => {
      tot = { energy: 0, co2: 0, alcohol: 0 };
      used = [0, 0];
      ansT = 0;
    }, maxOf = (i) => S.phase === "ord" || S.phase === "done" ? Math.max(1.25 * (order()?.need[GK[i]] || [60, 12, 6][i]), tot[GK[i]] * 1.05) : [36, 9, 6][i];
    const newField = () => {
      P = field();
      bestL = best(P);
      D = [0];
      E = [];
      len = 0;
      grown = 0;
      foods.forEach((q, i) => {
        q.eaten = 0;
      });
    }, growTo = (i) => {
      if (S.phase !== "grow" || D.includes(i)) return;
      const j = near(P, D, i);
      D.push(i);
      const d = dist(P[i], P[j]);
      len += d;
      E.push({ a: P[j], b: P[i], t: 0, i, hair: [...Array(10)].map((_, q) => {
        const u = 0.1 + 0.09 * q + Math.random() * 0.05, x = mix(P[j][0], P[i][0], u), y = mix(P[j][1], P[i][1], u), a = Math.random() * 6.283, r = 0.2 + Math.random() * 0.4;
        return [x, y, clamp(x + Math.cos(a) * r, -4.2, 4.2), clamp(y + Math.sin(a) * r, -1.7, 1.65), u];
      }) });
      c.sound.note(330 * 2 ** (D.length * 2 / 12), 0.07, 1.2);
      c.refresh();
    }, bestE = () => {
      const Q = [0], L = [];
      while (Q.length < P.length) {
        let b = 1e9, w = 0;
        P.forEach((p, i) => {
          if (!Q.includes(i)) {
            const d = dist(p, P[near(P, Q, i)]);
            if (d < b) {
              b = d;
              w = i;
            }
          }
        });
        L.push([P[near(P, Q, w)], P[w]]);
        Q.push(w);
      }
      return L;
    };
    const cm = (v) => Math.round(v * 10), pct = () => Math.min(100, Math.round(100 * bestL / Math.max(0.01, len)));
    return {
      first: "warm",
      views: (m) => m,
      modes: { warm() {
        K.show("warm");
        min = 0;
        run = null;
        food = false;
        temp = [...TS];
        dead = [0, 0, 0, 0];
        add = 0;
        ml = [0, 0, 0, 0];
        c.go("b1");
      }, air() {
        K.show("air");
        air = true;
        eat = null;
        show = [0, 0, 0];
        newOrd();
        sumU = sumB = 0;
        ords = shuffle([ORDERS[0], ORDERS[1], ORDERS[2]]).slice(0, 2).concat([ORDERS[3 + (Math.random() * 2 | 0)]]);
        oi = 0;
        c.go(c.runs.some((r) => r.k === "air") ? "ord" : "a1");
      }, wood() {
        K.show("wood");
        round = 0;
        first_ = 0;
        newField();
        c.go(c.runs.some((r) => r.k === "wood") ? "grow" : "w0");
      } },
      phases: {
        b1: { step: 1, hint: "Each bottle has sugar water. Soon we add yeast. Which balloon will be the biggest?", buttons: TS.map((v, i) => [`${v} °C`, c.bet("q1", i === 1 ? 1 : 0, "m1")]) },
        m1: { step: 1, items: ["spoon"], next: () => add ? null : { key: "spoon", to: K.target(BX(0), 3) }, hint: "Put a spoon of yeast into every bottle.", buttons: () => add ? [] : [["Add the yeast", feedAll, "aid"]], stuck: "Drag the spoon to the bottles." },
        r1: { step: 1, quiet: true, enter: startRace, hint: "The yeast eats and breathes out gas. We let 30 minutes run fast …" },
        t1: { step: 1, hint: "The 37 °C bottle wins! At 5 °C and at 60 °C almost nothing happened. Asleep, or dead?", buttons: [["Find out", "b2", true]] },
        b2: { step: 2, enter: () => {
          min = 0;
          dead = [1, 0, 0, 0];
        }, hint: "We bring all four bottles to 37 °C. Who wakes up?", buttons: [["Only the cold one", c.bet("q2", 1, "r2")], ["Only the hot one", c.bet("q2", 0, "r2")], ["Both", c.bet("q2", 0, "r2")]] },
        r2: { step: 2, quiet: true, enter: () => {
          temp = [37, 37, 37, 37];
          startRace();
        }, hint: "All at 37 °C now. Watch the first and the last bottle …" },
        t2: { step: 2, hint: "The cold yeast was only asleep. The hot yeast is dead: heat broke its enzymes for good.", buttons: [["Go on", "b3", true]] },
        b3: { step: 3, enter: () => {
          min = 0;
          food = true;
          dead = [0, 0, 0, 0];
        }, hint: "New yeast, all at 37 °C, but other food. Which balloon comes second, after sugar?", buttons: [["Flour", c.bet("q3", 1, "r3")], ["Sugar and much salt", c.bet("q3", 0, "r3")], ["Only water", c.bet("q3", 0, "r3")]] },
        r3: { step: 3, quiet: true, enter: startRace, hint: "Yeast can use sugar at once. Flour has to be cut into sugar first …" },
        a1: { step: 1, hint: "One yeast cell, one sugar. When does it get more energy out of the sugar?", buttons: [["With air", c.bet("q1", 1, "a2")], ["Without air", c.bet("q1", 0, "a2")], ["No difference", c.bet("q1", 0, "a2")]] },
        a2: { step: 1, items: () => eat ? [] : ["sugar"], enter: () => {
          air = true;
        }, next: () => eat ? null : { key: "sugar", to: K.target(CX, 3.4) }, hint: () => eat ? "The cell takes the sugar fully apart …" : "The air is on. Feed the cell one sugar.", buttons: () => eat ? [] : [["Feed one sugar", feed, "aid"]], stuck: "Drag the sugar to the cell." },
        a3: { step: 2, items: () => eat ? [] : ["sugar"], enter: () => {
          air = false;
          newOrd();
        }, next: () => eat ? null : { key: "sugar", to: K.target(CX, 3.4) }, hint: () => eat ? "The cell stops half-way …" : "That was 30 energy. Now we close the air. One more sugar!", buttons: () => eat ? [] : [["Feed one sugar", feed, "aid"]], stuck: "Drag the sugar to the cell." },
        a4: { step: 2, hint: "Only 2 energy: 15 times less! The rest is still in the alcohol. That is why alcohol can burn.", buttons: [["Take orders", "ord", true]] },
        ord: { step: 3, items: () => eat || ansT ? [] : ["sugar"], enter: newOrd, next: () => eat || ansT ? null : { key: "sugar", to: K.target(CX, 3.4) }, hint: () => ansT ? ((n) => n === 0 ? "Perfect: nobody can do it with less sugar!" : `Done, but ${fewest(order())[0]} sugars are enough.`)(used[0] + used[1] - fewest(order())[0]) : `Order ${oi + 1} of 3. ${order().text} Use little sugar!`, buttons: () => ansT ? [] : [["Feed one sugar", feed, "aid"], [air ? "Close the air" : "Open the air", flip]], stuck: "With air you get energy and gas. Without air you get alcohol." },
        w0: { hint: "You see a mushroom in the forest. Where is most of the fungus?", buttons: [["In the cap", c.bet("q1", 0, "w1")], ["In the stem", c.bet("q1", 0, "w1")], ["Under the ground", c.bet("q1", 1, "w1")]] },
        w1: { quiet: true, hint: "Under the ground! Fine threads look for dead wood and leaves. A mushroom is only the fruit." },
        grow: { items: () => foods.map((q, i) => D.includes(i + 1) ? null : "f" + i).filter(Boolean), next: () => null, hint: () => D.length < 2 ? "Press a piece of food. The threads grow there. Reach all seven with as little thread as you can!" : D.length < 8 ? `${8 - D.length} more. Thread so far: ${cm(len)} cm.` : "All food found! Now the fungus has enough strength for mushrooms …", buttons: () => D.length > 1 && D.length < 8 ? [["Start again", () => {
          newField_keep();
          c.refresh();
        }]] : [], stuck: "Which food is nearest to a thread?" },
        again: { hint: () => pct() > 99 ? `${cm(len)} cm. It cannot be done with less!` : `You used ${cm(len)} cm. The shortest way is ${cm(bestL)} cm: always take the food that is nearest to a thread.`, buttons: [["New forest", () => {
          round++;
          newField();
          c.go("grow");
        }, true], ["Finish", () => fin()]] },
        done: {}
      },
      targets: (i) => i.key === "spoon" && !add ? [K.target(-0.4, 3, { r: 5, k: "b", label: "the bottles" })] : i.key === "sugar" && !eat ? [K.target(CX, 3.4, { r: 1.6, k: "c", label: "the yeast cell" })] : [],
      onDrop(i) {
        i.key === "spoon" ? feedAll() : feed();
      },
      onTap(i) {
        if (i.key[0] === "f") growTo(+i.key.slice(1) + 1);
      },
      layout: (n) => K.layout(n),
      tick(f, t, p) {
        X.tick(f, t);
        let lk = K.look(0, 2.8);
        const hold = (it) => H.held === it || H.busy === it;
        if (K.now === "warm") {
          if (run) {
            run.t += f;
            const was = min;
            min = Math.min(30, run.t * 3.1);
            if (Math.floor(min / 5) !== Math.floor(was / 5)) c.sound.note(392 + min * 9, 0.03, 0.5);
            if (min >= 30 && run.t > 11) {
              if (p === "r3") {
                run = null;
                okN = (S.q1 || 0) + (S.q2 || 0) + (S.q3 || 0);
                c.addRun({ k: "warm", n: okN });
                c.win({ warm: 1, n: okN, ml: amounts().map(Math.round) });
              } else endRace(p === "r1" ? "t1" : "t2");
            }
          }
          const A = amounts();
          B.forEach((b, i) => {
            ml[i] += (A[i] - ml[i]) * damp(5, f);
            b.set({ ml: ml[i], foam: clamp(ml[i] / 420, 0, 1), kill: !food && (temp[i] === 60 || dead[i]) ? 1 : 0, T: food ? 37 : temp[i] });
            b.tick(t);
            b.l.say(food ? FN[i] : `${temp[i]} °C`);
            b.n.visible = min > 1 || ["t1", "t2", "done"].includes(p);
            b.n.say(`${Math.round(ml[i])} ml`);
            b.n.position.set(BX(i), Math.min(5.55, b.top * 1.22 + 0.32), 0.8);
            if (run && ml[i] > 40 && Math.random() < f * 5) pop(BX(i) + (Math.random() - 0.5) * 0.7, 1.3 + Math.random() * 0.3, 1, 1, "#fff4dc", 0.3, 0.05, 0.8, -1.2);
          });
          const hot = !food && temp[0] === 60;
          if (hot && Math.random() < f * 5) K.puff(BX(0) + (Math.random() - 0.5), 1.6, 1.2, 1, 0.35, 0.7);
          ice.tick(t, !food && temp[3] === 5, BX(3), 0.22, 0.3);
          clk.visible = !!run;
          clk.say(`${Math.round(min)} min`);
          if (add) {
            add += f;
            const u = Math.min(3.999, add * 1.7), j = Math.floor(u), k = u - j;
            if (!hold(spi)) K.at(spi, mix(BX(j), BX(Math.min(3, j + 1)), ease(clamp((k - 0.6) / 0.4, 0, 1))), 3.75 + Math.sin(k * 3.14) * 0.25, 0.5);
            sp.rotation.z = k > 0.15 && k < 0.6 ? 1.1 : 0;
            if (k > 0.25 && k < 0.55) pop(BX(j), 3.5, 0.5, 2, "#c9a468", 0.5, 0.06, 0.6, 5);
            if (add * 1.7 > 4 && p === "m1") {
              add = 0;
              c.go("r1");
            }
          } else {
            sp.rotation.z = 0;
            if (!hold(spi)) K.at(spi, -5.55, 2.9, 1.3);
          }
          lk = K.look(BX(1), 2.8);
        }
        if (K.now === "air") {
          if (eat) {
            const was = eat.t;
            eat.t += f;
            const A = eat.air ? AIR : NOAIR, a = eat.t;
            if (was < 0.55 && a >= 0.55) {
              rg.hit(CX, CY, 1.4, 2.2, "#ffe08a", 0.5);
              c.sound.pop(330, 0.12, 1);
            }
            if (was < 1 && a >= 1) {
              GK.forEach((k) => {
                tot[k] += A[k];
              });
              (eat.air ? [0, 4, 7, 12, 16] : [0]).forEach((d, i) => setTimeout(() => c.sound.note(523 * 2 ** (d / 12), 0.06, 0.8), i * 90));
              c.refresh();
            }
            if (a > (p === "ord" ? 1.9 : 4.2)) {
              const first = p;
              eat = null;
              if (first === "a2") c.go("a3");
              else if (first === "a3") c.go("a4");
              else {
                if (full(order(), ...used)) {
                  ansT = 0.01;
                  const b = fewest(order())[0];
                  sumU += used[0] + used[1];
                  sumB += b;
                  c.chord(used[0] + used[1] === b, 523 + oi * 50);
                  if (used[0] + used[1] === b) X.good(CX, CY, 1.4, 3);
                }
                c.refresh();
              }
            }
          }
          if (ansT) {
            ansT += f;
            if (ansT > 3.6 && p === "ord") {
              ansT = 0;
              if (oi < 2) {
                oi++;
                c.go("ord");
              } else {
                const n = Math.round(100 * sumB / sumU);
                c.addRun({ k: "air", n });
                c.win({ air: 1, n, used: sumU, fewest: sumB });
              }
            }
          }
          const e = eat ? eat.t : -1, u = ease(clamp(e / 0.5, 0, 1));
          cell.set({ bud: p === "done" ? 1 : clamp(tot.energy / 120, 0, 1), lit: e > 0.5 ? clamp(1.6 - e, 0, 1) * (eat.air ? 1 : 0.3) : 0 });
          cell.tick(t, air ? 1 : 0);
          sug.visible = e < 0.5;
          if (!hold(sgi)) K.at(sgi, e >= 0 ? mix(-4.6, CX, u) : -4.6, e >= 0 ? mix(1.12, CY - 0.2, u) + Math.sin(u * 3.14) * 0.8 : 1.12 + Math.abs(Math.sin(t * 2)) * 0.06, e >= 0 ? 1.3 : 1.25);
          const N = eat ? eat.air ? 30 : 2 : 0;
          for (let i = 0; i < 30; i++) {
            const w = i < N ? clamp((e - 0.55 - i * 0.018) / 0.75, 0, 1) : 0;
            if (w > 0 && w < 1) {
              const a = i / N * 6.283 + 0.5, r = 1.1 * Math.sin(Math.min(1, w * 1.6) * 1.57), k = ease(clamp((w - 0.35) / 0.65, 0, 1));
              fly.set(i, mix(CX + Math.cos(a) * r, GX[0], k), mix(CY + Math.sin(a) * r, Ga[0].y + 0.1, k), 1.5, 0.3, "#ffc02a", 1);
            } else fly.off(i);
          }
          fly.done();
          for (let i = 0; i < 26; i++) {
            if (i < 18) {
              const w = (t * 0.22 + i * 0.381) % 1, sx = i * 47 % 19 / 9 - 1;
              air ? bub.set(i, CX + sx * 1.75, 0.3 + w * 5.2, -0.6 + i % 3 * 0.2, 0.085 * Math.min(1, w * 8, (1 - w) * 8), "#6cc0ff") : bub.off(i);
            } else {
              const j = i - 18, n = eat ? eat.air ? 6 : 2 : 0, w = clamp((e - 0.7 - j * 0.06) / 0.8, 0, 1);
              j < n && w > 0 && w < 1 ? bub.set(i, mix(CX + 1.1, GX[1], ease(w)), mix(CY, Ga[1].y + 0.3, ease(w)) + Math.sin(w * 3.14) * 0.6, 1.4, 0.14, "#ffffff") : bub.off(i);
            }
          }
          bub.done?.();
          for (let i = 0; i < 2; i++) {
            const w = clamp((e - 0.8 - i * 0.15) / 0.8, 0, 1);
            eat && !eat.air && w > 0 && w < 1 ? al.set(i, mix(CX + 1, GX[2], ease(w)), mix(CY - 0.6, Ga[2].y + 0.3, ease(w)), 1.5, 1.3, "#a65fd8") : al.off(i);
          }
          al.done?.();
          Ga.forEach((q, i) => {
            const v = tot[GK[i]], m = maxOf(i), nd = p === "ord" ? order()?.need[GK[i]] : 0;
            show[i] += (v - show[i]) * damp(6, f);
            q.set(show[i] / m);
            q.l.say(GN[i]);
            q.n.say(nd ? `${v} / ${nd}` : String(v));
            q.n.position.set(GX[i], 3.78, 0.9);
            q.mark.visible = !!nd;
            if (nd) q.mark.position.y = 0.18 + nd / m * 3.05;
          });
          lk = eat ? K.look(CX, CY) : K.look(0, 2.6);
        }
        if (K.now === "wood" && P) {
          if (p === "w1" && S.t > 4.5) c.go("grow");
          let n = 0;
          for (const q of E) {
            q.t = Math.min(1, q.t + f * 1.15);
            const k = ease(q.t);
            F.set(n++, OX + q.a[0], OY + q.a[1], OX + q.b[0], OY + q.b[1], { bow: Math.sin(q.i * 3) * 0.05, z: 0.06, r: 0.04, k, hex: "#fff0c4", on: q.t < 1 ? 1 : 0.6 });
            for (const h of q.hair) F.set(n++, OX + h[0], OY + h[1], OX + h[2], OY + h[3], { bow: 0.1, z: 0.04, r: 0.014, k: ease(clamp((q.t - h[4]) * 3, 0, 1)), hex: "#fff0cc", on: 0.35 });
            if (q.t >= 1 && !q.rang) {
              q.rang = 1;
              X.good(OX + q.b[0], OY + q.b[1], 0.5, 1.1, "#fff0b0");
              c.sound.note(660, 0.05, 0.8);
            }
          }
          for (; n < 80; n++) F.off(n);
          F.done();
          const all = D.length === 8 && E.every((q) => q.t >= 1);
          foods.forEach((q, i) => {
            const [x, y] = P[i + 1], e = E.find((k) => k.i === i + 1);
            q.eaten += ((e?.rang ? 1 : 0) - q.eaten) * damp(2, f);
            q.m.position.set(OX + x, OY + y, 0.12);
            q.m.scale.setScalar(mix(1.05, 0.62, q.eaten) * (1 + (e ? 0 : 0.04 * Math.sin(t * 2.4 + i))));
            q.m.userData.h.power(e ? 0 : 0.8 + 0.2 * Math.sin(t * 2.4 + i));
            q.it.home.set(K.wx(OX + x), (OY + y - 0.35) * K.sc, 0.3 * K.sc);
            q.it.pos.copy(q.it.home);
            q.l.visible = false;
          });
          if (all && (p === "grow" || p === "again" || p === "done")) {
            grown += f;
            if (p === "grow" && grown > 3.4) c.go("again");
          }
          const show_ = all ? 7 : p === "w0" || p === "w1" ? 1 : 0;
          mush.forEach((m, i) => m.set(show_ === 1 ? i === 3 ? 1 : 0 : all ? clamp((grown - 0.3 - i * 0.22) / 1.1, 0, 1) : 0));
          if (all && grown > 0.3 && grown - f <= 0.3) c.chord(true, 440);
          const L = p === "again" && pct() <= 99 ? bestE() : [];
          for (let i = 0; i < 8; i++) {
            const q = L[i];
            q ? F2.set(i, OX + q[0][0], OY + q[0][1], OX + q[1][0], OY + q[1][1], { z: 0.3, r: 0.03, k: ease(clamp((S.t - 0.5 - i * 0.15) * 2, 0, 1)), hex: "#6fe06a", bow: 0.02 }) : F2.off(i);
          }
          F2.done();
          for (let i = 0; i < 50; i++) {
            const w = (t * 0.1 + i * 0.137) % 1;
            all && grown > 2.2 ? spo.set(i, OX + (i % 7 - 3) * 1.12 + w * 1.8 - 0.2 + Math.sin(t + i) * 0.1, OY + 2.3 + w * 1 + Math.sin(i * 7) * 0.15, 0.8, 0.055, "#fff2cf", Math.sin(w * 3.14) * 0.85) : spo.off(i);
          }
          spo.done();
          wl.visible = p === "grow" && D.length > 1;
          wl.say(`${cm(len)} cm`);
          lk = K.look(OX, OY);
        }
        K.dim(f, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.warm ? r.n === 3 ? "Three right guesses out of three!" : `${r.n} of 3 guesses were right.` : r.air ? r.n === 100 ? "All three orders with the fewest sugars!" : `You used ${r.used} sugars. ${r.fewest} are enough.` : r.n === 100 ? "The shortest network there is!" : `${r.n}% of a perfect network.`,
      after: (r) => r.warm ? [["Air on, air off", "air"], ["Hidden threads", "wood"], ["Again", "warm"]] : r.air ? [["New orders", "air"], ["Hidden threads", "wood"]] : [["Again", "wood"], ["Balloon race", "warm"]],
      next: [["Air on, air off", "One sugar, two ways", "air", "air"], ["Hidden threads", "Grow a fungus under the ground", "wood", "wood"], ["How does it work?", "Look inside a yeast cell", "film"]],
      card: (r) => r.warm ? { n: 540, unit: "ml", label: "gas at 37 °C in 30 minutes", say: `Your class guessed ${r.n} of 3 races right.`, bars: [["37 °C", 540, BAL[1]], ["20 °C", 262, BAL[2]], ["5 °C", 10, BAL[3]], ["60 °C", 0, BAL[0]]].map(([name, v, fill], i) => ({ name, v, text: `${v} ml`, fill, main: !i })), ask: ASK[0] } : r.air ? { n: r.n, unit: "%", label: "sugar used well", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}%.`)(c.best("air")), bars: [["With air", 30, "#2f86de"], ["Without air", 2, "#a65fd8"]].map(([name, v, fill], i) => ({ name, v, text: `${v} energy`, fill, main: !i })), ask: ASK[1] } : { n: r.n, unit: "%", label: "of a perfect network", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}%.`)(c.best("wood")), bars: [["You", r.len, "#c9a24a"], ["The shortest", r.bl, "#4fa62a"]].map(([name, v, fill], i) => ({ name, v, text: `${v} cm`, fill, main: !i })), ask: ASK[2] },
      stats: () => K.now === "warm" ? [[`${Math.round(min)} min`, "time"], [`${Math.round(Math.max(...ml))} ml`, "biggest balloon"], [food ? "37 °C" : p37(), "warmth"]] : K.now === "air" ? [[String(used[0] + used[1]), "sugars used"], [air ? "On" : "Off", "air"], [String(tot.energy), "energy"]] : [[`${Math.min(7, D.length - 1)} / 7`, "food found"], [`${cm(len)} cm`, "thread"], [S.phase === "again" || S.phase === "done" ? `${cm(bestL)} cm` : "?", "shortest"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "warm" ? ["Balloon race", `${r.n} / 3`, r.n * 33, BAL[1]] : r.k === "air" ? ["Air on, air off", `${r.n}%`, r.n, "#2f86de"] : ["Hidden threads", `${r.n}%`, r.n, "#c9a24a"],
      debug: { feedAll, feed, flip, growTo, near: () => {
        let b = 1e9, w = 1;
        P.forEach((q, i) => {
          if (!D.includes(i)) {
            const d = dist(q, P[near(P, D, i)]);
            if (d < b) {
              b = d;
              w = i;
            }
          }
        });
        growTo(w);
      }, plan: () => fewest(order()), info: () => [S.phase, tot, used, ords.map((o) => o.id)] }
    };
    function newField_keep() {
      D = [0];
      E = [];
      len = 0;
      grown = 0;
      foods.forEach((q) => {
        q.eaten = 0;
      });
    }
    function fin() {
      const n = pct();
      c.addRun({ k: "wood", n });
      c.win({ wood: 1, n, len: cm(len), bl: cm(bestL) });
    }
    function p37() {
      return temp[0] === 60 ? "5 – 60 °C" : "37 °C";
    }
  }
});
export {
  yeast_lab_default as default
};
