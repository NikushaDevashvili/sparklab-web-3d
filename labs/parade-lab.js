// app/labs/parade-lab.js
import * as T from "three";
import { clamp, damp, ease } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { label } from "../core/rice.js";
import { mesh, box } from "../core/kit.js";
import { playSet, bench, wood } from "../core/play.js";
import { flesh } from "../core/hero.js";
import { makeFrog, makeFish, makeTortoise, makePenguinS, makeBat, makeDolphin, makeButterfly, makeSnail, makeSpawn, makeTadpole, makeEggsLeaf, makeCaterpillar, makeChrysalis, makeBeast, makePart } from "../core/animals.js";
import { pillar, arrow, makeWorld, createParadeFilm } from "../core/parade.js";

// app/labs/parade-biology.js
var CYCLES = { frog: ["spawn", "tad", "froglet", "frog"], fly: ["eggs", "cat", "pupa", "fly"] };
var NAME = { spawn: "Eggs in water", tad: "Tadpole", froglet: "Froglet with a tail", frog: "Frog", eggs: "Eggs on a leaf", cat: "Caterpillar", pupa: "Chrysalis", fly: "Butterfly" };
var ANIMALS = {
  fish: ["Fish", "a fish", "It breathes water with gills.", "bone water eggs"],
  frog: ["Frog", "an amphibian", "It starts life in water and later lives on land too.", "bone legs eggs"],
  tort: ["Tortoise", "a reptile", "Its shell is part of its skeleton.", "bone legs shell eggs"],
  pen: ["Penguin", "a bird", "It has feathers and lays eggs, but it cannot fly.", "bone legs warm eggs"],
  bat: ["Bat", "a mammal", "It flies, but it has fur and feeds its babies milk.", "bone legs warm milk fly"],
  dol: ["Dolphin", "a mammal", "It lives in the sea, but it breathes air and feeds its babies milk.", "bone water warm milk"],
  but: ["Butterfly", "an insect", "It has six legs and no bones at all.", "legs fly eggs"],
  snail: ["Snail", "a mollusc", "It walks on one big foot.", "shell eggs"]
};
var ASKS = { bone: ["Backbone?"], legs: ["Legs?"], warm: ["Always warm?"], water: ["Lives in water?"], milk: ["Gives milk?"], fly: ["Flies?"], shell: ["Shell?"], eggs: ["Lays eggs?"] };
var has = (k, q) => ANIMALS[k][3].split(" ").includes(q);
var rest = (list, q, yes) => list.filter((k) => has(k, q) === yes);
var useful = (list) => Object.keys(ASKS).map((q) => [q, rest(list, q, true).length]).filter(([, n]) => n > 0 && n < list.length).sort((a, b) => Math.abs(a[1] - list.length / 2) - Math.abs(b[1] - list.length / 2)).map((a) => a[0]);
var PLACES = [
  { k: "hot", name: "Hot desert", fit: { ear: "big", coat: "thin", feet: "long" } },
  { k: "ice", name: "Ice and snow", fit: { ear: "small", coat: "thick", feet: "wide" } },
  { k: "sea", name: "Cold sea", fit: { ear: "none", coat: "fat", feet: "flip" } }
];
var PARTS = { ear: [["big", "Big ears"], ["small", "Small ears"], ["none", "No outer ears"]], coat: [["thin", "Thin light fur"], ["thick", "Thick white fur"], ["fat", "Smooth skin, fat below"]], feet: [["long", "Long thin legs"], ["wide", "Wide furry paws"], ["flip", "Flippers"]] };
var WHY = { hot: { ear: "Big ears give off heat.", coat: "Thin light fur keeps the sun away and lets heat out.", feet: "Long legs keep the body away from the hot sand." }, ice: { ear: "Small ears lose little heat.", coat: "Thick fur traps warm air, and white hides in the snow.", feet: "Wide paws do not sink into the snow." }, sea: { ear: "A smooth head glides through the water.", coat: "A layer of fat keeps warm even when it is wet.", feet: "Flippers push the water back." } };

// app/labs/parade-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Animals grow up in very different ways, can be sorted with simple questions, and their bodies fit the place where they live.</p></div>
<div><h3>How the rounds work</h3><p><b>Growing up:</b> put the stages of a frog and a butterfly in the right order.</p><p><b>Who am I?</b> The elephant thinks of an animal. Find it with as few yes and no questions as you can.</p><p><b>Build an animal:</b> choose ears, coat and feet for the desert, the ice and the sea.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Play it without a screen:</b> one pupil thinks of an animal, the class asks. Write every question on the board.</li><li><b>The fat glove:</b> put butter between two plastic bags and hold the hand in ice water. How long does it stay warm, with and without?</li><li><b>Draw your own animal</b> for a place in the city. What must it be able to do?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why is a bat not a bird, and a dolphin not a fish?</li><li>Which first question is the best, and why?</li><li>What would happen to a polar bear in the desert?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Leave frog eggs and wild animals where they are: many are protected. Wash your hands after touching animals. Hold hands in ice water for one minute at most.</p></div>
<div><h3>Where it fits</h3><p>Grade 3 and 4: life cycles, body parts and what they are for (NGSS 3-LS1-1, 3-LS4-3, 4-LS1-1). Middle school: groups of living things and adaptation (MS-LS4-2, MS-LS4-4). In Georgia: animals and their variety in primary and basic school, vertebrates and invertebrates in the exam programme.</p></div>
<div><h3>What is real and what is simplified</h3><p>The life stages and the answers to all questions are real. A few snails and fish give birth to live young, and some leaves of the family tree are missing here. A few fish, such as the opah, are warm. Animals do not choose their body parts: over many generations those that fitted best had more young. The animal you build is invented, but its parts are taken from the desert fox, the arctic fox and the seal. True seals still have small holes for ears.</p></div>`;
var LEARNED = ["Frogs and butterflies change their whole body while they grow up.", "Yes and no questions sort all living things into groups.", "The body of an animal fits the place where it lives."];
var ASK = [{ q: "What does a tadpole breathe with?", right: "Gills", wrong: ["Lungs", "Its tail"], why: "It lives under water like a fish. Lungs grow later, when it becomes a frog." }, { q: "Why is a dolphin not a fish?", right: "It breathes air and gives milk", wrong: ["It is too big", "It has no fins"], why: "A dolphin is a mammal, like us. It must come up to breathe." }, { q: "Why does a desert fox have such big ears?", right: "To give off heat", wrong: ["To fly in the wind", "To keep warm"], why: "Warm blood flows through the thin ears and cools down there." }];
var PX = [-4.45, -2, 0.45, 2.9];
var AX = [-4.55, -2.3, -0.05, 2.2];
var KEYS = Object.keys(ANIMALS);
var TOP = 1.75;
var ROT = -0.55;
var parade_lab_default = kitLab({
  id: "parade",
  sunny: true,
  title: "Animal parade",
  blurb: "Who am I, and why do I look like this?",
  topic: "Life cycles, animal groups, adaptation",
  subject: "Biology",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createParadeFilm, at: [11, 22], end: 33, captions: [[0, "A tadpole breathes with gills and swims with its tail. Then legs grow, the tail disappears, and lungs take over: it can live on land."], [11, "Every yes or no splits the animals into two groups. Scientists sort all living things with questions like these."], [22, "Big ears give off heat, small ears keep it. Thick fur holds a layer of warm air. Every body fits its place."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["life", "quiz", "make"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.6, lift: 3.05, bounds: [11, 5.9, 3.05], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K, X = playSet(c, K);
    const MK = { spawn: makeSpawn, tad: makeTadpole, froglet: () => makeFrog({ tail: 1, s: 0.95 }), frog: () => makeFrog({ s: 1.12 }), eggs: () => makeEggsLeaf({ s: 0.92 }), cat: () => makeCaterpillar({ s: 0.95 }), pupa: makeChrysalis, fly: () => makeButterfly({ s: 1.25 }) }, st = Object.keys(MK).map((k) => {
      const m = MK[k]({}), g = new T.Group();
      m.g.rotation.y = ROT;
      m.g.scale.multiplyScalar(1.22);
      g.add(m.g);
      g.userData = { mouth: 0.5, hit: [1.1, 1.6] };
      const q = H.add("s_" + k, g, { kind: "drop", name: NAME[k], contact: false, quiet: true });
      q.k = k;
      q.m = m;
      q.box = g;
      return q;
    }), spot = PX.map(() => {
      const g = new T.Group();
      G.life.add(g);
      return g;
    });
    PX.forEach((x) => {
      const p = pillar(TOP, 0.95, G.life);
      p.position.set(x, 0, -0.5);
    });
    const ar = [0, 1, 2].map((i) => arrow([[PX[i] + 0.72, TOP + 1.25, -0.2], [PX[i] + 1.18, TOP + 1.52, -0.2], [PX[i] + 1.62, TOP + 1.32, -0.2]], "#f0a030", G.life, 0.06)), loop = arrow([[PX[3], TOP + 1.95, -0.6], [PX[3] - 0.7, TOP + 2.75, -0.6], [-0.78, TOP + 3.1, -0.6], [PX[0] + 0.7, TOP + 2.75, -0.6], [PX[0] + 0.1, TOP + 2.05, -0.6]], "#f0a030", G.life, 0.06), nm = PX.map((x) => {
      const l = label(0.4, 700, 88);
      l.position.set(x, TOP - 0.55, 0.55);
      G.life.add(l);
      return l;
    }), tl = label(0.52, 1100, 90);
    tl.position.set(-0.78, 5.55, 0.2);
    G.life.add(tl);
    const QM = { fish: () => makeFish({ s: 1.2 }), frog: () => makeFrog({ s: 1.1 }), tort: () => makeTortoise({ s: 1.15 }), pen: () => makePenguinS({ s: 1.05 }), bat: () => makeBat({ s: 1.05 }), dol: () => makeDolphin({ s: 1.12 }), but: () => makeButterfly({ s: 1.45 }), snail: () => makeSnail({ s: 1.12 }) }, zo = KEYS.map((k, i) => {
      const m = QM[k](), g = new T.Group();
      m.g.rotation.y = k === "bat" ? -1.35 : ROT;
      g.add(m.g);
      g.userData = { mouth: 0.5, hit: [1.05, 1.5] };
      const q = H.add("z_" + k, g, { kind: "tap", name: ANIMALS[k][0], contact: false, quiet: true });
      q.k = k;
      q.m = m;
      q.xy = [AX[i % 4], i < 4 ? 2.75 : 0.12];
      const l = label(0.38, 520, 86);
      l.position.set(q.xy[0], q.xy[1] - (i < 4 ? 0.22 : -0.02), i < 4 ? 0.62 : 1.9);
      l.say(ANIMALS[k][0]);
      G.quiz.add(l);
      q.l = l;
      q.v = 1;
      return q;
    });
    bench(9.6, 2.72, 1.5, G.quiz).position.set(-1.18, 0, -0.5);
    const fl = mesh(box(9.6, 0.1, 1.3, 0.05), wood(), -1.18, 0.05, 1.05, G.quiz);
    void fl;
    const think = label(1.5, 260, 150), ans = label(0.62, 700, 92);
    think.position.set(4.15, 5.2, 0.6);
    ans.position.set(-1.2, 5.75, 0.4);
    G.quiz.add(think, ans);
    const W = PLACES.map((p) => {
      const w2 = makeWorld(p.k, G.make);
      w2.g.position.set(-2.7, 0, -0.1);
      return w2;
    }), be = makeBeast({ s: 1.12 }), pl = label(0.55, 900, 90), sc = label(0.42, 900, 88);
    be.g.position.set(-2.8, 0.36, 0.1);
    be.g.rotation.y = -0.42;
    G.make.add(be.g, pl, sc);
    pl.position.set(-2.7, 5.85, 0.3);
    sc.position.set(2.3, 4.9, 0.3);
    const SL = ["ear", "coat", "feet"], pt = SL.flatMap((s) => PARTS[s].map(([k, n], i) => {
      const g = new T.Group(), m = makePart(k);
      m.scale.setScalar(1.25);
      m.rotation.y = -0.35;
      g.add(m);
      g.userData = { mouth: 0.4, hit: [0.8, 1.3] };
      const q = H.add("p_" + k, g, { kind: "drop", name: n, contact: false, quiet: true });
      q.k = k;
      q.s = s;
      q.i = i;
      q.mm = m;
      return q;
    })), pb = pillar(1.5, 2.2, G.make);
    pb.scale.set(1, 1, 0.4);
    pb.position.set(2.3, 0, 0.3);
    const pn = [0, 1, 2].map((i) => {
      const l = label(0.36, 620, 88);
      l.position.set(0.85 + i * 1.5, 1.15, 1.25);
      G.make.add(l);
      return l;
    });
    let cy = "frog", put = {}, home = {}, good = 0, miss = {}, hop = 0, live = [], secret = "", qs = 0, found = 0, order = [], lastA = "", told = 0, w = 0, slot = 0, pick = {}, fits = 0, mood = 0, tt = 0;
    const start = (k) => {
      cy = k;
      put = { 0: CYCLES[k][0] };
      hop = 0;
      const a = shuffle([0, 1, 2]);
      if (a[0] === 0 && a[1] === 1) a.reverse();
      CYCLES[k].slice(1).forEach((s, i) => {
        home[s] = a[i];
      });
    }, place = (k, i) => {
      if (S.phase !== "ring" || Object.values(put).includes(k)) return;
      const at = CYCLES[cy].indexOf(k);
      if (at === i) {
        put[i] = k;
        if (!miss[k]) good++;
        X.good(PX[i], TOP + 0.7, 0.4, 1.6);
        c.sound.note(440 * 2 ** (i * 3 / 12), 0.1, 1.1);
        if (Object.keys(put).length > 3) {
          hop = 0.01;
          c.chord(true, 523);
        }
      } else {
        miss[k] = 1;
        c.sound.pop(170, 0.15, 0.7);
        c.note("Not here. What did it look like before, and what comes next?", 2.6);
      }
      c.refresh();
      c.relay();
    };
    const newQ = () => {
      live = [...KEYS];
      secret = order[found];
      lastA = "";
      told = 0;
    }, ask = (q) => {
      if (S.phase !== "ask" || told) return;
      qs++;
      const y = has(secret, q);
      live = rest(live, q, y);
      lastA = y ? "Yes!" : "No.";
      c.sound.pop(y ? 660 : 300, 0.12, 1);
      if (live.length === 1) guess(live[0]);
      else {
        c.refresh();
        c.relay();
      }
    }, guess = (k) => {
      if (S.phase !== "ask" || told) return;
      if (k === secret) {
        told = 0.01;
        live = [k];
        const z = zo.find((q) => q.k === k);
        X.good(z.xy[0], z.xy[1] + 0.8, 1, 2.2);
        c.chord(true, 523 + found * 60);
      } else {
        qs++;
        live = live.filter((q) => q !== k);
        c.sound.pop(170, 0.15, 0.7);
        c.note("Not that one. This cost one question.", 2.4);
      }
      c.refresh();
      c.relay();
    };
    const choose = (k) => {
      if (S.phase !== "build") return;
      const s = SL[slot];
      if (!PARTS[s].some((p) => p[0] === k)) return;
      pick[s] = k;
      be.set({ [s]: k });
      X.pop(-2.6, 2.6, 1.2, 22, ["#ffe9b0", "#ffffff"], 2.2, 0.06, 0.6);
      c.sound.pop(420 + slot * 90, 0.12, 1.2);
      slot++;
      if (slot > 2) {
        const f = PLACES[w].fit;
        pick.ok = SL.filter((q) => pick[q] === f[q]).length;
        fits += pick.ok;
        tt = 0.01;
        c.go("test");
      } else {
        c.refresh();
        c.relay();
      }
    }, world = (i) => {
      w = i;
      slot = 0;
      pick = {};
      mood = 0;
      be.set({ ear: "small", coat: "thin", feet: "long" });
    };
    const bad = () => SL.filter((q) => pick[q] !== PLACES[w].fit[q]);
    return {
      first: "life",
      views: (m) => m,
      modes: { life() {
        K.show("life");
        good = 0;
        miss = {};
        start("frog");
        c.go(c.runs.some((r) => r.k === "life") ? "ring" : "b1");
      }, quiz() {
        K.show("quiz");
        found = qs = 0;
        order = shuffle([...KEYS]).slice(0, 3);
        newQ();
        c.go("ask");
      }, make() {
        K.show("make");
        fits = 0;
        world(0);
        c.go("build");
      } },
      phases: {
        b1: { step: 1, hint: "What comes out of a frog’s egg?", buttons: [["A tiny frog", c.bet("q1", 0, "ring")], ["An animal like a fish", c.bet("q1", 1, "ring")], ["A worm", c.bet("q1", 0, "ring")]] },
        ring: { step: () => cy === "frog" ? 1 : 2, items: () => CYCLES[cy].filter((k) => !Object.values(put).includes(k)).map((k) => "s_" + k), next: () => {
          const i = [1, 2, 3].find((i2) => !put[i2]);
          return i ? { key: "s_" + CYCLES[cy][i], to: K.target(PX[i], TOP + 0.9) } : null;
        }, hint: () => hop ? cy === "frog" ? "From water to land! The tadpole breathes with gills, the frog with lungs and skin." : "In the chrysalis the whole body is built again. Out comes a butterfly!" : "What comes next? Drag every animal to its place.", buttons: [], stuck: "Start with the youngest one." },
        b2: { step: 3, hint: "Which baby looks like its parents from the very first day?", buttons: [["A tadpole", c.bet("q2", 0, "fin")], ["A caterpillar", c.bet("q2", 0, "fin")], ["A baby tortoise", c.bet("q2", 1, "fin")]] },
        fin: { step: 3, quiet: true, hint: "The tortoise! It hatches as a tiny tortoise, with its shell. It only has to grow." },
        ask: { items: () => told ? [] : live.map((k) => "z_" + k), next: () => null, hint: () => told ? `${ANIMALS[secret][0]}: ${ANIMALS[secret][1]}. ${ANIMALS[secret][2]}` : lastA ? `${lastA} ${live.length} animals are left.` : "The elephant thinks of an animal. Ask, or press the animal if you know it.", buttons: () => told ? [] : useful(live).slice(0, 4).map((q) => [ASKS[q][0], () => ask(q)]), stuck: "The best question splits the animals into two equal groups." },
        build: { step: () => w + 1, items: () => PARTS[SL[slot]].map((p) => "p_" + p[0]), next: () => null, hint: () => [`${PLACES[w].name}. Which ears fit here?`, `${PLACES[w].name}. Which coat fits here?`, `${PLACES[w].name}. Which feet fit here?`][slot], buttons: () => PARTS[SL[slot]].map(([k, n]) => [n, () => choose(k)]), stuck: "Is it too hot or too cold here? And what is the ground like?" },
        test: { step: () => w + 1, hint: () => {
          const b = bad();
          return pick.ok === 3 ? "Perfect! It feels at home here." : `${pick.ok} of 3 fit. ${WHY[PLACES[w].k][b[0]]}${b[1] ? " " + WHY[PLACES[w].k][b[1]] : ""}`;
        }, buttons: () => [["Go on", () => {
          if (w < 2) {
            world(w + 1);
            c.go("build");
          } else {
            c.addRun({ k: "make", n: fits });
            c.win({ make: 1, n: fits });
          }
        }, true]] },
        done: {}
      },
      targets: (i) => i.s ? [K.target(-2.7, 2.2, { near: true, r: 2, k: "be", label: "The animal" })] : i.key.startsWith("s_") ? [1, 2, 3].filter((n) => !put[n]).map((n) => K.target(PX[n], TOP + 0.9, { near: true, r: 1.15, k: n, label: `Place ${n + 1}` })) : [],
      onDrop(i, tg) {
        if (i.s) choose(i.k);
        else place(i.k, tg.k);
      },
      onTap(i) {
        if (i.key.startsWith("z_")) guess(i.k);
      },
      layout: (q) => K.layout(q),
      tick(f, t, p) {
        X.tick(f, t);
        let lk = K.look(-1, 3);
        const hold = (q) => H.held === q || H.busy === q;
        if (K.now === "life") {
          if (hop) {
            hop += f;
            if (hop > 6.5 && p === "ring") {
              hop = 0;
              if (cy === "frog") {
                start("fly");
                c.refresh();
                c.relay();
              } else c.go("b2");
            }
          }
          if (p === "fin" && S.t > 4.8) {
            const n = good + (S.q2 || 0) + (c.runs.some((r) => r.k === "life") ? 1 : S.q1 || 0);
            c.addRun({ k: "life", n });
            c.win({ life: 1, n });
          }
          const L = CYCLES[cy];
          st.forEach((q) => {
            const i = L.indexOf(q.k);
            q.m.tick(t);
            const at = put[i] === q.k && i >= 0 ? spot[i] : q.box;
            if (q.m.g.parent !== at) at.add(q.m.g);
            if (i < 0) return;
            if (put[i] === q.k) {
              const h = hop ? Math.max(0, Math.sin(clamp(hop * 1.5 - i, 0, 1) * 3.14)) * 0.5 + (hop > 3.4 ? Math.abs(Math.sin(t * 4 + i)) * 0.14 : 0) : 0;
              spot[i].position.set(PX[i], TOP + 0.03 + h, -0.4);
            } else if (!hold(q)) K.at(q, [-3.3, -0.78, 1.75][home[q.k]], 0.02, 1.55);
          });
          PX.forEach((x, i) => {
            spot[i].visible = !!put[i];
            nm[i].visible = !!put[i];
            nm[i].say(put[i] ? NAME[put[i]] : "");
          });
          ar.forEach((a, i) => {
            a.visible = !!put[i] && !!put[i + 1];
          });
          loop.visible = hop > 2.6 || p === "b2" || p === "fin" || p === "done";
          tl.say(cy === "frog" ? "How a frog grows up" : "How a butterfly grows up");
          lk = K.look(-0.8, 3);
        }
        if (K.now === "quiz") {
          if (told) {
            told += f;
            if (told > 4.6) {
              found++;
              if (found > 2) {
                told = 0;
                c.addRun({ k: "quiz", n: qs });
                c.win({ quiz: 1, n: qs });
              } else {
                newQ();
                c.refresh();
                c.relay();
              }
            }
          }
          zo.forEach((q, i) => {
            const on = live.includes(q.k);
            q.v += ((on ? 1 : 0) - q.v) * damp(5, f);
            q.g.visible = q.v > 0.03;
            q.m.tick(t + i);
            const h = told && q.k === secret ? Math.abs(Math.sin(t * 5)) * 0.22 : 0;
            K.at(q, q.xy[0], q.xy[1] + h - (1 - q.v) * 0.3, i < 4 ? -0.4 : 1);
            q.model.scale.setScalar(K.sc * Math.max(0.01, q.v));
            q.l.visible = q.v > 0.5;
          });
          think.visible = p === "ask";
          think.say(told ? "!" : "?");
          think.scale.multiplyScalar(1);
          ans.visible = !!lastA && p === "ask" && !told;
          ans.say(lastA);
          lk = K.look(-1, 3);
        }
        if (K.now === "make") {
          W.forEach((q, i) => {
            q.g.visible = i === w;
            q.tick(t);
          });
          if (p === "test") {
            tt += f;
            const b = bad(), hot = PLACES[w].k === "hot", heat = b.includes("ear") || b.includes("coat") ? 1 : 0;
            mood += ((heat ? hot ? 1 : -1 : 0) - mood) * damp(3, f);
            if (pick.ok === 3 && Math.random() < f * 6) X.pop(-2.7 + (Math.random() - 0.5) * 2.4, 3.6, 1.2, 1, "#ff8aa0", 0.5, 0.09, 1, -0.8);
            if (heat && hot && Math.random() < f * 7) X.pop(-2, 3, 1.2, 1, "#6fc4f2", 0.5, 0.07, 0.8, 2);
          } else mood *= 1 - damp(4, f);
          const sea = PLACES[w].k === "sea", flp = be.get().feet === "flip";
          be.g.position.y = sea ? 0.75 + Math.sin(t * 1.4) * 0.1 - (p === "test" && !flp ? 0.2 : 0) : 0.36;
          be.tick(f, t, mood);
          pt.forEach((q) => {
            q.g.visible = p === "build" && q.s === SL[slot];
            if (!hold(q)) K.at(q, 0.85 + q.i * 1.5, 1.52, 0.35);
            q.mm.rotation.y = -0.35 + Math.sin(t * 0.8 + q.i) * 0.3;
          });
          pn.forEach((l, i) => {
            l.visible = p === "build";
            if (p === "build") l.say(PARTS[SL[slot]][i][1]);
          });
          pb.visible = p === "build";
          pl.say(PLACES[w].name);
          sc.visible = p !== "done";
          sc.say(`Parts that fit: ${fits} of 9`);
          lk = K.look(-2.6, 2.8);
        }
        K.dim(f, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.life ? r.n === 8 ? "Eight out of eight!" : `${r.n} of 8 right.` : r.quiz ? `Three animals found with ${r.n} questions!` : r.n === 9 ? "All nine parts fit!" : `${r.n} of 9 parts fit.`,
      after: (r) => r.life ? [["Who am I?", "quiz"], ["Build an animal", "make"], ["Again", "life"]] : r.quiz ? [["Again", "quiz"], ["Build an animal", "make"]] : [["Again", "make"], ["Who am I?", "quiz"]],
      next: [["Who am I?", "Find the animal with yes and no", "quiz", "quiz"], ["Build an animal", "For desert, ice and sea", "make", "make"], ["How does it work?", "Growing, sorting, fitting in", "film"]],
      card: (r) => r.life ? { n: r.n, unit: "", label: "of 8 right", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("life")), bars: [["Frog", 12, "#4fa62a"], ["Butterfly", 5, "#e8792a"]].map(([name, v, fill], i) => ({ name, v, text: `about ${v} weeks`, fill, main: !i })), ask: ASK[0] } : r.quiz ? { n: r.n, unit: "", label: "questions for three animals", say: ((b) => r.n <= (b ?? 999) ? "The fewest in this class!" : `The fewest in this class: ${b}.`)(c.best("quiz", true)), bars: [["You", r.n, "#2f86de"], ["One by one", 13, "#8a949e"]].map(([name, v, fill], i) => ({ name, v, text: String(v), fill, main: !i })), ask: ASK[1] } : { n: r.n, unit: "", label: "of 9 parts fit", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("make")), bars: [["Ears of a desert fox", 15, "#e0a01e"], ["Ears of an arctic fox", 6, "#7fb0e8"]].map(([name, v, fill], i) => ({ name, v, text: `about ${v} cm`, fill, main: !i })), ask: ASK[2] },
      stats: () => K.now === "life" ? [[`${Object.keys(put).length} / 4`, "in place"], [String(good), "right"], [String(Object.keys(miss).length), "mistakes"]] : K.now === "quiz" ? [[String(qs), "questions"], [String(live.length), "animals left"], [`${found + (told ? 1 : 0)} / 3`, "found"]] : [[`${w + 1} / 3`, "places"], [`${slot} / 3`, "parts"], [`${fits} / 9`, "fit"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "life" ? ["Growing up", `${r.n} / 8`, r.n * 12, "#4fa62a"] : r.k === "quiz" ? ["Who am I?", `${r.n} questions`, clamp(900 / r.n, 8, 100), "#2f86de"] : ["Build an animal", `${r.n} / 9`, r.n * 11, "#e0a01e"],
      debug: { put: (k, i) => place(k, i), right: () => {
        const i = [1, 2, 3].find((i2) => !put[i2]);
        place(CYCLES[cy][i], i);
      }, askBest: () => ask(useful(live)[0]), guess: () => guess(secret), wrong: () => guess(live.find((k) => k !== secret)), choose, fit: () => choose(PLACES[w].fit[SL[slot]]), info: () => [S.phase, cy, put, hop, live, secret, qs, w, slot, fits] }
    };
    void flesh;
    void ease;
  }
});
export {
  parade_lab_default as default
};
