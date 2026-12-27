// app/labs/pack-lab.js
import { V, clamp, damp } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { label } from "../core/rice.js";
import { tr } from "../core/i18n.js";
import { makeGlass } from "../core/tint.js";
import { makeFrost, makeHeatCam, makePack, makePowder, makeOrder, nameCard, createHeatFilm } from "../core/heat.js";

// app/labs/pack-chem.js
var WATER = 100;
var T0 = 15;
var SPOON = 10;
var CP = 4.18;
var POWDERS = {
  ca: { name: "Calcium chloride", f: "CaCl₂", H: -81.3, M: 110.98, max: 75, coin: 2, hex: "#e4572e" },
  mg: { name: "Magnesium sulfate", f: "MgSO₄", H: -91.2, M: 120.37, max: 35, coin: 3, hex: "#f2a33a" },
  so: { name: "Sodium carbonate", f: "Na₂CO₃", H: -26.7, M: 105.99, max: 20, coin: 1, hex: "#8a6ad8" },
  na: { name: "Table salt", f: "NaCl", H: 3.9, M: 58.44, max: 35, coin: 1, hex: "#7b8794" },
  am: { name: "Ammonium chloride", f: "NH₄Cl", H: 14.8, M: 53.49, max: 30, coin: 3, hex: "#2f9e8f" },
  ur: { name: "Urea", f: "CO(NH₂)₂", H: 15.4, M: 60.06, max: 65, coin: 2, hex: "#2f6fd8" }
};
var joule = (k, n) => -POWDERS[k].H * 1e3 / POWDERS[k].M * Math.min(n * SPOON, POWDERS[k].max);
var temp = (k, n) => T0 + joule(k, n) / ((WATER + Math.min(n * SPOON, POWDERS[k].max)) * CP);
var ORDERS = [{ who: "Explorer in the snow", lo: 40, hi: 50, pay: 5, cold: true }, { who: "Football player, sore knee", lo: 3, hi: 6, pay: 5 }, { who: "Milk for a baby goat", lo: 28, hi: 34, pay: 3 }, { who: "Ice cream for the beach", lo: -4, hi: -1, pay: 8 }, { who: "Soup on a mountain", lo: 60, hi: 68, pay: 8, cold: true }, { who: "Fish from the market", lo: 0, hi: 2, pay: 6 }, { who: "Cold hands at the bus stop", lo: 42, hi: 48, pay: 4, cold: true }];
var best = (o) => {
  let b = null;
  for (const k in POWDERS) for (let n = 1; n <= 7; n++) {
    const t = temp(k, n), c = n * POWDERS[k].coin;
    if (t >= o.lo && t <= o.hi && c <= o.pay && (!b || c < b.c)) b = { k, n, c, t };
  }
  return b;
};

// app/labs/pack-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>When something dissolves, heat is taken to pull it apart and heat is given when water holds the pieces. The difference makes the water hot or cold.</p></div>
<div><h3>How the rounds work</h3><p><b>Two glasses:</b> two white powders, the same amount, the same water. One steams, the other freezes over. The heat camera shows it in colour.</p><p><b>The pack shop:</b> a customer needs an exact temperature and has only a few coins. Choose a powder, count the spoons, squeeze. The last result stands over each jar.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Predict.</b> Two spoons give 29 degrees more. Do four spoons give 58? (No: there is more to warm up.)</li><li><b>Calculate.</b> Heat = mass × 4.18 × change of temperature.</li><li><b>Compare.</b> Table salt hardly changes the temperature. Why is it no use in a pack?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Where does the heat come from in the hot glass? Where does it go in the cold one?</li><li>Why does the outside of the cold glass get wet and then white?</li><li>Is dissolving a chemical reaction?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Use small amounts and goggles. Calcium chloride can heat water enough to burn: add it slowly, and never close the bottle. Never mix ammonium salts with washing soda or other bases: it gives off ammonia gas.</p></div>
<div><h3>Where it fits</h3><p>Grades 7 to 11: heat in reactions, exothermic and endothermic (NGSS MS-PS1-6 is exactly this pack design, AP Chemistry 6.1 and 6.4). In Georgia: grade 10, heat of reactions.</p></div>
<div><h3>What is real and what is simplified</h3><p>The heat of every powder is a measured value. The temperature is calculated from it, for 100 g of tap water at 15 °C, and nothing gets lost to the room. Real glasses end a few degrees closer to room temperature. The coins are invented. Frost is shown faster than it grows.</p></div>`;
var LEARNED = ["Dissolving can give heat or take heat.", "Pulling apart takes heat, water that holds on gives heat.", "More powder, more heat. But more to warm up, too."];
var ASK = [
  { q: "A cold pack makes your knee cold. Where does the heat of your knee go?", right: "Into the pack", wrong: ["It disappears", "Into the powder jar"], why: "Heat never disappears. The dissolving powder takes it out of the water, and the water takes it out of your knee." },
  { q: "The outside of the cold glass is wet. Where does this water come from?", right: "From the air", wrong: ["Through the glass", "From the powder"], why: "There is always some water in the air. On cold glass it turns into drops, and below zero into frost." },
  { q: "What does a pack need, so that it only works when you squeeze it?", right: "A bag of water inside that breaks", wrong: ["A small battery inside that starts", "A small flame inside that lights"], why: "Powder and water wait apart. You break the inner bag, and only then the powder dissolves." }
];
var K = Object.keys(POWDERS);
var DEG = (v) => {
  v = Math.round(v);
  return `${v < 0 ? "−" : ""}${Math.abs(v)} °C`;
};
var pack_lab_default = kitLab({
  id: "pack",
  title: "Hot pack, cold pack",
  blurb: "Two white powders. One glass steams, the other freezes over.",
  topic: "Heat of reactions",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createHeatFilm, at: [7, 14, 21, 28, 35], end: 42, captions: [[0, "A salt is built from plus and minus ions. They hold each other tight."], [7, "To dissolve, they must be pulled apart. That takes heat out of the water."], [14, "Then water surrounds every ion and holds it. That gives heat back."], [21, "Calcium chloride gives more than it takes. The rest warms the water."], [28, "Urea takes more than it gives. The water pays for it and gets cold."], [35, "Hot and cold are only fast and slow particles. No heat is made from nothing, and none gets lost."]] },
  build(c) {
    const { S, group, stage } = c, cam = makeHeatCam(), G = [makeGlass(stage, 1, 1), makeGlass(stage, 1, 1)], F = [makeFrost(0.945, 3.4), makeFrost(0.945, 3.4)], fx = createBlaze(group, stage, { flames: 1, sparks: 60, puffs: 130, drops: 30 }), pack = makePack(), note = makeOrder(), L = [0, 1].map(() => {
      const l = label(0.8, 420, 88);
      group.add(l);
      return l;
    }), tags = Object.fromEntries(K.map((k) => {
      const l = label(0.46, 760, 88);
      group.add(l);
      l.visible = false;
      return [k, l];
    })), T1 = [T0, T0], want = [T0, T0], L0 = V();
    G.forEach((q, i) => {
      q.g.add(F[i].m);
      group.add(q.g);
    });
    group.add(cam.g, pack.g, note.g);
    const NM = { a: "Calcium chloride", b: "Urea" }, card = Object.fromEntries([["a", NM.a, "#e4572e"], ["b", NM.b, "#2f6fd8"], ...K.map((k) => [k, POWDERS[k].name, POWDERS[k].hex, POWDERS[k].coin])].map((q) => {
      const m = nameCard(...q.slice(1));
      group.add(m);
      return [q[0], m];
    })), gl = [0, 1].map(() => {
      const l = label(0.42, 1100, 88);
      group.add(l);
      return l;
    }), pl = [0, 1, 2].map(() => {
      const l = label(0.44, 1100, 88);
      group.add(l);
      return l;
    }), low = (k) => tr(POWDERS[k].name).toLowerCase();
    void low;
    let done = [0, 0], o = ORDERS[0], pick = null, n = 0, tries = 0, wet = false, order = [], last = {}, asks = 0, streak = 0, spent = 0;
    const spots = [0, 1].map((i) => ({ x: 0, z: 0, top: 3.9, r: 1.05, bottom: () => 2, label: i ? "the glass on the right" : "the glass on the left" })), packSpot = { x: 0, z: 0, top: 3.6, r: 1.6, bottom: () => 1.5, label: "the pack" };
    const two = () => S.mode === "two", set = () => {
      G.forEach((q, i) => {
        q.g.visible = two();
        q.set([0.1, 0.035, 0.012], 150);
      });
      note.g.visible = pack.g.visible = !two();
      L[1].visible = two();
      cam.U.one.value = two() ? 0 : 1;
      for (const k in card) card[k].visible = "ab".includes(k) ? two() && !done["ab".indexOf(k)] : !two() && S.phase === "fill";
      gl.forEach((l) => {
        l.visible = two();
      });
      pack.color(o.lo > 15);
      for (const k of K) tags[k].visible = !two() && last[k] !== void 0 && S.phase === "fill";
    };
    const reset = () => {
      pick = null;
      n = 0;
      wet = false;
      want[0] = T0;
      pack.U.k.value = 0;
      pack.U.fill.value = 0;
    };
    const spoon = (k) => {
      if (S.phase !== "fill") return;
      if (pick && pick !== k) {
        c.note("One powder in one pack. Empty it first.");
        return;
      }
      if (n >= 7) {
        c.note("The pack is full.");
        return;
      }
      pick = k;
      n++;
      c.sound.pop(520 + n * 60, 0.07, 0.8);
      fx.steam(packSpot.x, 3.2, packSpot.z + 0.5, 3, 0.3, -0.5, "#ffffff", 0.2);
      c.refresh();
    }, empty = () => {
      reset();
      c.sound.pop(260, 0.06, 0.8);
      c.refresh();
    }, squeeze = () => {
      if (!n) return;
      tries++;
      wet = true;
      spent = n * POWDERS[pick].coin;
      want[0] = temp(pick, n);
      last[pick] = [n, want[0]];
      c.sound.noise?.(0.1);
      c.sound.pop(180, 0.14, 0.6);
      c.go("press");
    };
    const fits = () => want[0] >= o.lo && want[0] <= o.hi, sol = () => {
      const b = best(o);
      if (pick && (pick !== b.k || n > b.n)) return { key: b.k, to: packSpot, go: empty };
      return n < b.n ? { key: b.k, to: packSpot } : { key: b.k, to: packSpot, go: squeeze };
    };
    c.hands.add("a", makePowder("#e4572e", "CaCl₂", false), { kind: "drop", name: "Calcium chloride", ask: false });
    c.hands.add("b", makePowder("#2f6fd8", "CO(NH₂)₂", false), { kind: "drop", name: "Urea", ask: false });
    for (const k of K) c.hands.add(k, makePowder(POWDERS[k].hex, POWDERS[k].f, false), { kind: "drop", name: POWDERS[k].name, ask: false });
    return {
      first: "two",
      views: (m) => m,
      modes: { two() {
        done = [0, 0];
        T1.fill(T0);
        want.fill(T0);
        G.forEach((q) => {
          q.set([0.1, 0.035, 0.012], 150);
          q.snap();
        });
        set();
        c.go("bet");
      }, shop() {
        if (!order.length) order = [...ORDERS].sort(() => Math.random() - 0.5);
        o = order.pop();
        tries = 0;
        reset();
        T1[0] = T0;
        note.show(o);
        set();
        c.go(c.runs.some((r) => r.k === "shop") || S.knows ? "fill" : "what");
      } },
      phases: {
        bet: { step: 1, enter: set, items: ["a", "b"], hint: "Two glasses of water, both 15 °C, and two white powders. What happens to the temperature when you mix them?", buttons: [["Both get hot", c.bet("right", 0, "drop")], ["One hot, one cold", c.bet("right", 1, "drop")], ["Both get cold", c.bet("right", 0, "drop")]] },
        drop: { step: 2, items: () => ["a", "b"].filter((k, i) => !done[i]), next: () => done[0] ? { key: "b", to: spots[1] } : { key: "a", to: spots[0] }, hint: () => done[0] || done[1] ? "Now the other powder." : "Drag each powder into the glass behind it.", stuck: "Drag the powder to its glass." },
        watch: { step: 3, quiet: true, hint: () => S.t < 3.5 ? "The powder dissolves. Watch the numbers and the heat camera." : "Calcium chloride gives heat to the water. Urea takes heat out of it." },
        what: { enter: set, hint: "This is a pack for your pocket. Inside are a white powder and a small blue bag of water. Press it hard: the water bag breaks, both mix, and the pack gets hot or cold.", buttons: [["I see", () => {
          S.knows = 1;
          c.go("fill");
        }, true]] },
        fill: { enter: set, items: K, next: sol, hint: () => n ? `${n} × ${POWDERS[pick].name}, ${n * POWDERS[pick].coin} coins. Press on the water bag until it breaks, or add another spoon?` : "Read the order on the left. Which powder goes into the pack, and how many spoons? One drag is one spoon.", buttons: () => n ? [["Empty the pack", empty], ["Press the pack", squeeze, true]] : [], stuck: "For heat try calcium chloride, for cold try urea.", hand: { kind: "hold", name: "Press and hold", at: () => [pack.g.position.x + 1 * pack.g.scale.x, pack.g.position.y - 0.02], z: 1.1, hit: 0.75, r: 0.62, secs: 1.1, when: () => n > 0, move: (k) => {
          pack.press = k;
        }, run: () => squeeze() } },
        press: { quiet: true, enter: set, hint: () => S.t < 1.8 ? "The water bag breaks, water and powder mix …" : `The pack now has ${DEG(T1[0])}. Ordered: ${o.lo} to ${o.hi} °C.` },
        miss: { hint: () => want[0] > o.hi ? "Too hot for this customer." : want[0] < o.lo ? "Too cold for this customer." : "Right temperature, but too expensive.", buttons: [["Try again", () => {
          reset();
          c.go("fill");
        }, true]] }
      },
      targets: (i) => i.key === "a" ? [spots[0]] : i.key === "b" ? [spots[1]] : [packSpot],
      onDrop(i) {
        const j = "ab".indexOf(i.key);
        if (j >= 0 && S.phase !== "drop") {
          c.note("First make a guess below.", 2.5);
          return;
        }
        if (j < 0) {
          spoon(i.key);
          return;
        }
        if (done[j]) return;
        done[j] = 1;
        G[j].drop(16, "#ffffff");
        G[j].stir(1);
        want[j] = temp(j ? "ur" : "ca", 4);
        c.sound.pop(j ? 700 : 420, 0.1, 0.7);
        if (done[0] && done[1]) c.go("watch");
        else c.refresh();
      },
      layout(nw) {
        const x = nw ? 1.45 : 1.75;
        G.forEach((q, i) => {
          q.g.position.set((i ? 1 : -1) * x, 0, 0.2);
          q.g.scale.set(1, 1, 1);
          spots[i].x = (i ? 1 : -1) * x;
          spots[i].z = 0.2;
        });
        L.forEach((l, i) => l.position.set((i ? 1 : -1) * x, two() ? 4.05 : 3.5, 0.8));
        cam.g.position.set(nw ? 0 : two() ? -6.3 : 0.2, nw ? 6.8 : two() ? 2.75 : 6, nw ? -1.9 : two() ? -0.9 : -1.6);
        cam.g.rotation.y = !nw && two() ? 0.2 : 0;
        cam.g.scale.setScalar(nw ? 0.92 : two() ? 0.92 : 0.66);
        pack.g.position.set(nw ? 0 : 0.2, nw ? 1.75 : 1.95, 0.1);
        packSpot.x = pack.g.position.x;
        packSpot.z = 0.1;
        pack.g.scale.setScalar(nw ? 0.82 : 1);
        pack.g.rotation.x = -0.14;
        cam.g.visible = !nw || two();
        note.g.position.set(nw ? 0 : -5.1, nw ? 5.9 : 2.3, nw ? -1.1 : -0.4);
        note.g.rotation.y = nw ? 0 : 0.22;
        note.g.scale.setScalar(nw ? 1.15 : 1.1);
        const it = { a: nw ? [-1.4, 2.6] : [-1.75, 2.5], b: nw ? [1.4, 2.6] : [1.75, 2.5] };
        K.forEach((k, i) => {
          const p = nw ? [(i - 2.5) * 1.26, 2.4] : [-3.9 + i * 1.62 + (i > 2 ? 0.2 : 0), 2.5];
          it[k] = p;
          tags[k].position.set(p[0], 1.62, p[1]);
          card[k].position.set(p[0], 0.5, p[1] + 1.15);
          card[k].scale.setScalar(nw ? 0.8 : 1);
        });
        for (const k of ["a", "b"]) {
          card[k].position.set(it[k][0], 0.42, it[k][1] + 1.15);
          card[k].scale.setScalar(1.05);
        }
        gl.forEach((l, i) => {
          l.renderOrder = 30;
          l.position.set((i ? 1 : -1) * x, 1.35, 1.35);
        });
        const mine = two() ? ["a", "b"] : K;
        set();
        return { items: Object.fromEntries(mine.map((k) => [k, it[k]])), elephant: nw ? [0.55, 2.7, -0.9, -0.4] : two() ? [1, 6.1, -1, -0.45] : [0.92, 6.5, -0.6, -0.45], frame: { tall: nw ? 10.4 : two() ? 5.9 : 7.9, wide: nw ? two() ? 7.2 : 7.9 : 15.4, lift: nw ? 4.7 : two() ? 2.7 : 3.75, z: 0 } };
      },
      tick(f, t, p) {
        const m = two() ? 2 : 1;
        for (let i = 0; i < m; i++) {
          T1[i] += (want[i] - T1[i]) * damp(two() ? 0.75 : p === "press" && S.t < 1.4 ? 0 : 1.5, f);
          L[i].say(DEG(T1[i]));
          gl[i].say(!two() ? "" : done[i] ? i ? "Water + urea" : "Water + calcium chloride" : "Water, 100 ml");
          L[i].visible = two() ? true : wet;
        }
        card.a.visible = two() && !done[0];
        card.b.visible = two() && !done[1];
        if (!two()) L[0].position.set(packSpot.x, 3.75, 0.9);
        else L[0].position.x = spots[0].x;
        G.forEach((q, i) => {
          if (two()) {
            q.tick(f);
            F[i].tick(f, T1[i]);
            if (T1[i] > 34 && Math.random() < f * (T1[i] - 30) * 1.1) fx.steam(spots[i].x, 3.2, 0.3, 1, 1.35, 2.1, "#ffffff", 0.6);
            if (T1[i] < 4 && Math.random() < f * 5) fx.steam(spots[i].x + (Math.random() < 0.5 ? -1 : 1) * 1.05, 0.5 + Math.random() * 2, 0.7, 1, 0.55, -0.45, "#eaf6ff", 0.15);
          }
        });
        cam.U.a.value = T1[0];
        cam.U.b.value = T1[1];
        cam.tick(f);
        const inside = !two();
        pl.forEach((l, i) => {
          l.visible = inside && (i === 0 ? !wet && (n > 0 || p === "what") : i === 1 ? !wet : wet);
        });
        if (inside) {
          const [px, py, pz] = pack.g.position.toArray(), s = pack.g.scale.x;
          pl[0].position.set(px - 0.95 * s, py - 0.55 * s, pz + 0.95);
          pl[0].say(pick ? POWDERS[pick].name : "White powder");
          pl[1].position.set(px + 1.02 * s, py - 0.02 * s, pz + 0.95);
          pl[1].say("Water bag");
          pl[2].position.set(px, py - 0.85 * s, pz + 0.95);
          pl[2].say(pick ? `Water + ${POWDERS[pick].name.toLowerCase()}` : "");
        }
        if (!two()) {
          const sq = p === "press" ? S.t < 0.9 ? 1 : S.t < 3 ? 0.35 + 0.35 * Math.sin(S.t * 6) : 0 : p === "fill" ? (pack.press || 0) * 0.9 : 0;
          pack.U.fill.value += ((p === "what" ? 0.45 : n / 7) - pack.U.fill.value) * damp(5, f);
          pack.U.k.value += ((wet && S.t > 0.5 || p === "miss" || p === "done" ? 1 : 0) - pack.U.k.value) * damp(2, f);
          if (!wet) pack.U.k.value = 0;
          pack.U.T.value = T1[0];
          pack.tick(f, sq);
          if (wet && T1[0] > 34 && Math.random() < f * 14) fx.steam(packSpot.x + (Math.random() - 0.5) * 2, 2.8, 0.5, 1, 0.7, 1.3, "#ffffff", 0.3);
          if (wet && T1[0] < 6 && Math.random() < f * 12) fx.steam(packSpot.x + (Math.random() - 0.5) * 3, 0.7, 0.9, 1, 0.6, -0.35, "#dff1ff", 0.3);
          for (const k of K) if (last[k]) tags[k].say(`${last[k][0]} spoons: ${DEG(last[k][1])}`);
          if (o.cold && p !== "done" && Math.random() < f * 16) {
            const q = c.elephant.group.position;
            fx.steam(q.x + (Math.random() - 0.5) * 3, q.y + 5, q.z + 1.6, 1, 0.1, -2.2, "#ffffff", 0.4);
          }
        }
        fx.tick(f, 0.02);
        if (p === "watch" && S.t > 7) {
          c.addRun({ k: "two", n: Math.round(T1[0] - T1[1]) });
          c.win({ hot: temp("ca", 4), cold: temp("ur", 4) }, ["#ff7a3c", "#ffd34d", "#5fb0ff", "#ffffff"]);
        }
        if (p === "press" && S.t > 4.2) {
          if (fits() && spent <= o.pay) {
            streak++;
            c.addRun({ k: "shop", n: tries, who: o.who, T: want[0] });
            fx.spark(packSpot.x, 3, 1, 50, 4, want[0] > 15 ? "#ffb02e" : "#8fd0ff");
            c.win({ n: tries, T: want[0], coins: spent, k: pick, spoons: n }, want[0] > 15 ? ["#ff7a3c", "#ffd34d", "#ffffff"] : ["#5fb0ff", "#bfe6ff", "#ffffff"]);
          } else {
            c.chord(false);
            streak = 0;
            c.go("miss");
          }
        }
        L0.set(two() ? 0 : packSpot.x, 2.6, 0);
        return { look: p === "watch" || p === "press" ? L0 : null, wow: p === "watch" && S.t < 5 ? 0.7 : 0 };
      },
      over: (r) => r.mode === "two" ? "Same powder colour, opposite heat!" : r.n === 1 ? "Perfect at the first try!" : "The customer is happy!",
      after: (r) => [[r.mode === "two" ? "The pack shop" : "Next customer", "shop"]],
      next: [["The pack shop", "Design a pack with few coins", "shop", "shop"], ["Two glasses again", "Steam and frost side by side", "two", "two"], ["Where does heat come from?", "Ions and water, very close", "film"]],
      card: (r) => r.mode === "two" ? { n: Math.round(r.hot - r.cold), unit: "°C", label: "between the two glasses", say: S.right ? "You guessed right: one hot, one cold." : "One gives heat, the other takes it.", bars: [{ name: "Calcium chloride", v: r.hot + 10, text: DEG(r.hot), fill: "#ff7a3c" }, { name: "Water before", v: T0 + 10, text: DEG(T0), fill: "#8a97a5" }, { name: "Urea", v: r.cold + 10, text: DEG(r.cold), fill: "#5fb0ff", main: true }], ask: ASK[asks++ % 3] } : { big: DEG(r.T), unit: "", n: 0, label: "in the pack", say: `${r.spoons * SPOON} g for ${r.coins} coins. Heat: ${Math.abs(joule(r.k, r.spoons) / 1e3).toFixed(1)} kJ.`, bars: [{ name: "Tries", v: r.n, text: `${r.n}`, fill: "#ffd34d" }, { name: "Coins left", v: o.pay - r.coins, text: `${o.pay - r.coins}`, fill: "#5cc95a", main: true }], ask: ASK[asks++ % 3] },
      stats: () => two() ? [[DEG(T1[0]), "calcium chloride"], [DEG(T1[1]), "urea"], [Math.abs(T1[0] - T1[1]).toFixed(0) + " °C", "difference"]] : [[DEG(T1[0]), "the pack"], [`${n * (pick ? POWDERS[pick].coin : 0)} / ${o.pay}`, "coins"], [streak + "", "happy in a row"]],
      chartEmpty: "Every happy customer lands here.",
      row: (r) => r.k === "two" ? ["Two glasses", `${r.n} °C`, clamp(r.n, 0, 100), "#ff7a3c"] : [r.who, DEG(r.T), 100 / r.n, r.T > 15 ? "#ff7a3c" : "#5fb0ff"],
      debug: { spoon, empty, squeeze, T1, order: () => o, setOrder(i) {
        o = ORDERS[i];
        reset();
        note.show(o);
        c.refresh();
      }, solve() {
        reset();
        const b = best(o);
        pick = b.k;
        n = b.n;
        c.refresh();
      }, packU: pack.U, F }
    };
  }
});
export {
  pack_lab_default as default
};
