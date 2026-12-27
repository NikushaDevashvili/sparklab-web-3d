// app/labs/city-lab.js
import * as T from "three";
import { V, clamp, mix, damp, ease } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { jellyTime, makeStand } from "../core/jelly.js";
import { mesh, box, paint } from "../core/kit.js";
import { makeDisplay } from "../core/circuit.js";
import { makeRail, makeKnobC, RAIL } from "../core/cosmos.js";
import { label } from "../core/rice.js";
import { makeCell, makePod, makeBlood, makeCardB, makeDish, createCityFilm } from "../core/cellcity.js";

// app/labs/city-biology.js
var PARTS = {
  // key: [name, needed in, what goes wrong without it, what it does]
  nucleus: ["Nucleus", "both", "Nobody knows the plan any more. No new orders come.", "The nucleus keeps the plan, the DNA."],
  mito: ["Mitochondria", "both", "The cell is tired. It gets no energy out of its sugar.", "Mitochondria turn sugar and oxygen into energy."],
  ribo: ["Ribosomes", "both", "The orders arrive, but no protein gets built.", "Ribosomes build proteins, bead by bead."],
  golgi: ["Golgi apparatus", "both", "The proteins are finished, but nobody packs and sends them.", "The Golgi apparatus packs and sends."],
  skin: ["Membrane", "both", "Good things leak out, and anything can come in.", "The membrane decides who may pass."],
  chloro: ["Chloroplasts", "plant", "The sun is shining, and still the leaf makes no sugar.", "Chloroplasts make sugar out of light, water and air."],
  vac: ["Vacuole", "plant", "The plant hangs its head. Its water store is gone.", "The vacuole is full of water and keeps the plant firm."],
  wall: ["Cell wall", "plant", "The plant cell has gone soft and lost its box shape.", "The cell wall is a firm box of cellulose."]
};
var FIX = 0.42;
var volume = (c, iso) => FIX + (1 - FIX) * iso / Math.max(0.02, c);
var PATIENTS = [["Human", 0.9], ["Frog", 0.65], ["Mussel", 3.5]];
var saltAt = (u) => Math.round(40 * u * u) / 10 >= 1 ? Math.round(40 * u * u) / 10 : Math.round(80 * u * u) / 20;
var saltU = (c) => Math.sqrt(c / 4);
var ALIVE = [["fire", 0, "Fire eats and grows, but it has no cells and no plan inside."], ["mushroom", 1, "A mushroom grows, feeds and makes spores."], ["crystal", 0, "A crystal grows, but it does not eat, breathe or have young."], ["seed", 1, "A seed sleeps. It breathes very slowly and waits for water."], ["robot", 0, "A robot moves, but it cannot grow or have young."], ["yeast", 1, "Yeast is alive: each grain is thousands of tiny cells."], ["cloud", 0, "A cloud moves and grows, but nothing in it lives by itself."], ["tree", 1, "A tree does not walk, but it eats light, breathes and grows."], ["coral", 1, "A coral is a town of tiny animals."], ["car", 0, "A car needs fuel, but it never grows or heals."]];
var LEVELS = [["cell", "Cell"], ["tissue", "Tissue"], ["organ", "Organ"], ["system", "Organ system"], ["body", "Whole animal"]];

// app/labs/city-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Every living thing is made of cells, and every cell is a small factory in which each part has a job.</p></div>
<div><h3>How the rounds work</h3><p><b>Repair the cell:</b> a part is missing. Read what goes wrong and put the right part back. Six cells, plant and animal.</p><p><b>Salt water:</b> find the water in which the blood cells keep their shape, for a person, a frog and a mussel.</p><p><b>Alive or not:</b> sort eight things, then climb from one cell to a whole animal.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Take the salt away completely.</b> Water rushes in, and the cells burst.</li><li><b>Watch the blue dots.</b> They always run to the side with more salt.</li><li><b>Ask why a plant cell does not burst.</b> Its wall holds against it.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why must a drip in hospital never be pure water?</li><li>Why does salad go limp when the dressing is on it?</li><li>Why does drinking sea water make you more thirsty?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Use an onion skin and a drop of iodine under the microscope, and potato sticks in pure and in salt water overnight. Do not use blood from people in class.</p></div>
<div><h3>Where it fits</h3><p>Middle school: cells and their parts, tissues and organs (NGSS MS-LS1-1, MS-LS1-2, MS-LS1-3). High school: keeping balance (HS-LS1-2, HS-LS1-3). In Georgia: grade 8, levels of life, grade 9, the cell, and exam sections 1.1 and 1.2.</p></div>
<div><h3>What is real and what is simplified</h3><p>The parts are not to scale, and a real cell has hundreds of mitochondria and millions of ribosomes. The blood cells follow the real law: twice as much salt outside, and the water inside shrinks to half. 0.9 percent is right for people, about 0.65 for frogs, about 3.5 for mussels. Real cells burst one after another, some earlier, some later.</p></div>`;
var LEARNED = ["Every cell part has its own job. Without mitochondria there is no energy.", "Water moves through the membrane to the side with more salt.", "Cells make tissues, tissues make organs, organs make a body."];
var ASK = [
  { q: "Which part do plant cells have and animal cells do not?", right: "Chloroplasts", wrong: ["Mitochondria", "A nucleus"], why: "Both have a nucleus and mitochondria. Only plant cells make sugar from light." },
  { q: "A blood cell falls into pure water. What happens?", right: "It swells and bursts", wrong: ["It shrivels", "Nothing"], why: "There is more salt inside than outside, so water runs in until the thin skin tears." },
  { q: "What comes between tissue and a whole system?", right: "The organ", wrong: ["The cell", "The nucleus"], why: "Muscle tissue builds the heart, and the heart belongs to the blood system." }
];
var f1 = (x) => (Math.round(x * 100) / 100).toString();
var CX = 1.35;
var CY = 3.15;
var PY = [5.1, 3.15, 1.2];
var KZ = 1.55;
var PX = (u) => (u - 0.5) * RAIL;
var cases = () => {
  const a = shuffle(["nucleus", "mito", "ribo", "golgi", "skin"]), p = shuffle(["chloro", "vac", "wall"]);
  return shuffle([[p[0], "plant"], [p[1], "plant"], [a[0], "animal"], [a[1], "animal"], [a[2], "plant"], [a[3], "animal"]]);
};
var three = (k, kind) => {
  const L = shuffle(Object.keys(PARTS).filter((q) => q !== k && (kind === "plant" || PARTS[q][1] === "both"))).slice(0, 2);
  return shuffle([k, ...L]);
};
var city_lab_default = kitLab({
  id: "city",
  title: "Cell city",
  blurb: "Repair a living cell, part by part.",
  topic: "Cells, osmosis, tissues and organs",
  subject: "Biology",
  steps: 2,
  notes,
  learned: LEARNED,
  film: { create: createCityFilm, at: [8, 16, 26], end: 36, captions: [[0, "A cell is a small factory. The nucleus keeps the plan, ribosomes build proteins, and mitochondria deliver the energy."], [8, "Plant cells have three things more: a firm wall, a big water store, and chloroplasts that make sugar from light."], [16, "Water passes the membrane, salt does not. So water moves to the side with more salt, and the cell swells or shrinks."], [26, "Many like cells form a tissue. Several tissues form an organ, and all organs together a body."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["cell", "salt", "card", "steps"]), { B, G } = K, cell = makeCell(), pods = [0, 1, 2].map((i) => {
      const p = makePod();
      p.it = H.add("p" + i, p.g, { kind: "drop", name: "Put me in", contact: false, quiet: true });
      p.l = label(0.5, 620, 84);
      G.cell.add(p.l);
      return p;
    }), kl = label(0.6, 640, 92);
    const cb = new T.Group();
    cb.add(cell.g);
    cb.scale.setScalar(1.12);
    cb.position.set(CX, CY, 0);
    G.cell.add(cb, kl);
    kl.position.set(CX, 6, 0.3);
    const stand = makeStand(9.2, 5.1, 3.35), blood = makeBlood(8), rail = makeRail(), cd = makeDisplay(2.6, 0.62, "#9dd8ff", "#0a1e2e"), pl = label(0.62, 560, 92);
    G.salt.add(stand, blood.g, rail, cd.g, pl);
    blood.g.position.set(0, 3.35, 0.55);
    rail.position.z = KZ;
    cd.g.position.set(2.7, 6.25, 0.1);
    pl.position.set(-2.4, 6.25, 0.4);
    const knob = H.add("knob", makeKnobC("#59b7f2"), { kind: "aim", name: "Move me", contact: false });
    knob.off = V();
    const card = makeCardB(), ci = H.add("card", card.g, { kind: "drop", name: "Sort me", contact: false, mouth: 0.8 }), DX = [-2.4, 2.4], dish = ["#3fae5a", "#8a94a0"].map((h, i) => {
      const d = makeDish(h);
      d.position.set(DX[i], 0, 0);
      G.card.add(d);
      const l = label(0.6, 560, 92);
      G.card.add(l);
      l.position.set(DX[i], 1.2, 1.35);
      return { d, l };
    });
    const tiles = LEVELS.map(([k], i) => {
      const t = makeCardB();
      t.set(k);
      t.k = i;
      t.it = H.add("t" + i, t.g, { kind: "tap", name: "Press me", contact: false, quiet: true });
      return t;
    }), sl = LEVELS.map(() => {
      const l = label(0.46, 520, 84);
      G.steps.add(l);
      return l;
    }), stairs = LEVELS.map((_, i) => {
      const m = mesh(box(1.86, 0.34 + i * 0.5, 1.5, 0.06), paint(["#f59a8c", "#ee8072", "#d8574c", "#b8405a", "#7a5ad0"][i], { clearcoat: 0.7 }), -3.9 + i * 1.95, 0.17 + i * 0.25, 0, G.steps);
      return m;
    });
    let list = [], lvl = 0, time = 0, picks = [], wrong = 0, fly = null, conc = 0.9, target = 1, u = 0.47, us = 0.47, iso = 0.9, burst = 0, who = [], things = [], drop = null, order = [], next = 0, spin = 0, hap = 0, tileX = [0, 1, 2, 3, 4], bad = -1, badT = 0;
    const load = () => {
      const [k, kind] = list[lvl];
      cell.set(kind);
      cell.has[k] = false;
      picks = three(k, kind);
      pods.forEach((p, i) => p.set(picks[i]));
      fly = null;
    }, put = (i) => {
      if (S.phase !== "fix" || fly) return;
      const [k] = list[lvl];
      if (picks[i] === k) {
        fly = { i, t: 0, x: pods[i].it.pos.x, y: pods[i].it.pos.y };
        c.note("");
        c.sound.pop(620, 0.12, 1.2);
      } else {
        wrong++;
        time += 5;
        pods[i].it.shake = 0.5;
        c.sound.pop(170, 0.16, 0.7);
        c.note(`${PARTS[picks[i]][3]} That is not what is missing.`, 5);
      }
    }, sort = (i) => {
      if (S.phase !== "sort" || drop) return;
      const z = things[lvl];
      if (z[1] === (i ? 0 : 1)) {
        drop = { i, t: 0, x: ci.pos.x, y: ci.pos.y };
        c.sound.pop(640 + lvl * 40, 0.12, 1.2);
      } else {
        time += 3;
        wrong++;
        badT = 0.5;
        c.sound.pop(170, 0.16, 0.7);
      }
      c.note(z[2], 5);
    }, step = (i) => {
      if (S.phase !== "climb" || next > 4) return;
      if (tiles[i].k === next) {
        tiles[i].up = 0;
        next++;
        c.sound.note(392 * 2 ** (next / 6), 0.1, 1.2);
        if (next > 4) hap = 0.01;
        c.refresh();
      } else {
        time += 3;
        wrong++;
        bad = i;
        badT = 0.5;
        c.sound.pop(170, 0.16, 0.7);
      }
    }, move = (d) => () => {
      if (S.phase === "match") {
        u = clamp(u + d, 0, 1);
        c.sound.pop(420, 0.04, 1);
      }
    }, saltNow = () => saltAt(clamp(us, 0, 1));
    return {
      first: "fix",
      views: (m) => m === "salt" ? "salt" : m === "alive" ? "alive" : "fix",
      modes: { fix() {
        K.show("cell");
        list = cases();
        lvl = 0;
        time = 0;
        wrong = 0;
        load();
        c.go(c.runs.some((r) => r.k === "fix") ? "fix" : "b1");
      }, salt() {
        K.show("salt");
        blood.reset();
        iso = 0.9;
        u = us = saltU(0.9);
        burst = 0;
        time = 0;
        lvl = 0;
        who = PATIENTS;
        c.go(c.runs.some((r) => r.k === "salt") ? "match" : "b2");
      }, alive() {
        K.show("card");
        things = shuffle(ALIVE).slice(0, 8);
        lvl = 0;
        time = 0;
        wrong = 0;
        drop = null;
        next = 0;
        hap = 0;
        card.set(things[0][0]);
        order = shuffle([0, 1, 2, 3, 4]);
        tileX = order;
        tiles.forEach((t) => {
          t.up = void 0;
        });
        c.go("sort");
      } },
      phases: {
        b1: { step: 1, hint: "Leaves are green, elephants are not. Which part do only plant cells have?", buttons: [["Nucleus", c.bet("a1", 0, "why1")], ["Chloroplasts", c.bet("a1", 1, "why1")], ["Mitochondria", c.bet("a1", 0, "why1")]] },
        why1: { step: 1, quiet: true, enter: () => {
          cell.set("plant");
        }, hint: "Chloroplasts! They catch light and make sugar. Plants also have a firm wall and a big water store." },
        fix: { step: 2, items: ["p0", "p1", "p2"], enter: () => load(), next: () => fly ? null : { key: "p" + picks.indexOf(list[lvl][0]), to: K.target(CX, 4.4) }, hint: () => `Cell ${lvl + 1} of 6. ${PARTS[list[lvl][0]][2]}`, buttons: () => picks.map((k, i) => [PARTS[k][0], () => put(i)]), stuck: "Drag the right part into the cell." },
        ok: { step: 2, quiet: true, hint: () => `It lives again! ${PARTS[list[lvl][0]][3]}` },
        b2: { hint: "Blood is a little salty. What happens to blood cells in pure water?", buttons: [["They shrivel", c.bet("a2", 0, "pure")], ["Nothing", c.bet("a2", 0, "pure")], ["They swell and burst", c.bet("a2", 1, "pure")]] },
        pure: { quiet: true, enter: () => {
          u = 0;
        }, hint: () => S.t < 2.2 ? "All the salt is gone …" : "Water rushes in, and one after the other bursts. That is why a drip is never pure water." },
        b3: { enter: () => {
          blood.reset();
          u = us = saltU(0.9);
        }, hint: "New cells. And in very salty water?", buttons: [["They swell", c.bet("a3", 0, "brine")], ["They shrivel", c.bet("a3", 1, "brine")], ["They stay the same", c.bet("a3", 0, "brine")]] },
        brine: { quiet: true, enter: () => {
          u = saltU(3);
        }, hint: () => S.t < 1.8 ? "More and more salt …" : "They shrivel! The water moves out to the salt. So sea water makes you thirsty." },
        match: { items: ["knob"], enter: () => {
          iso = who[lvl][1];
          blood.reset();
          const z = [2, 0.95, 0.9][lvl];
          u = us = saltU(z);
          blood.L.forEach((q) => {
            q.v = Math.min(1.35, volume(z, iso));
          });
        }, next: () => ({ key: "knob", to: { x: K.wx(PX(u) + (saltNow() < iso ? 1.3 : -1.3)), z: KZ * K.sc, top: 1.2 * K.sc } }), hint: () => `Blood ${lvl + 1} of 3: ${who[lvl][0].toLowerCase()}. Find the water in which these cells keep their round, dented shape.`, buttons: [["Less salt", move(-0.012), "aid"], ["More salt", move(0.012), "aid"], ["This is right!", () => {
          const e = Math.abs(volume(saltNow(), iso) - 1);
          if (e < 0.075) c.go("right");
          else {
            time += 5;
            c.sound.pop(170, 0.16, 0.7);
            c.note(volume(saltNow(), iso) > 1 ? "Still too fat: water is running in. Five seconds lost." : "Still too wrinkled: water is running out. Five seconds lost.", 5);
          }
        }, true]], stuck: "Move the blue handle." },
        right: { quiet: true, items: ["knob"], enter: () => {
          u = saltU(iso);
          c.chord(true, 523 + lvl * 60);
          K.spark(0, 3.4, 1, 80, 3.6);
        }, hint: () => [`Right! 0.9 percent: every drip in hospital has just that.`, "Right! Frogs live in fresh water and need less salt, about 0.65 percent.", "Right! A mussel is as salty inside as the sea, about 3.5 percent."][lvl] },
        sort: { items: ["card"], next: () => drop ? null : { key: "card", to: K.target(DX[things[lvl][1] ? 0 : 1], 1.2) }, hint: () => `${lvl + 1} of 8. Is it alive?`, buttons: [["Alive", () => sort(0)], ["Not alive", () => sort(1)]], stuck: "Drag the card into a bowl." },
        climb: { items: () => tiles.filter((t) => t.up === void 0).map((t, i) => "t" + tiles.indexOf(t)), enter: () => {
          K.show("steps");
          next = 0;
          hap = 0;
          c.note("");
        }, next: () => next < 5 ? { key: "t" + tiles.findIndex((t) => t.k === next), to: K.target(0, 3) } : null, hint: () => next > 4 ? "From one cell to a whole elephant!" : next ? "And what comes next?" : "Now build an elephant. Press the pictures in order, from the smallest to the biggest.", buttons: () => next > 4 ? [] : order.map((i) => [LEVELS[i][1], () => step(i)]), stuck: "Press the smallest picture." },
        done: { items: () => K.now === "salt" ? ["knob"] : [] }
      },
      targets: (i) => i.key[0] === "p" && S.phase === "fix" && !fly ? [K.target(CX, 4.4, { r: 2.3, k: "cell", label: "the cell" })] : i.key === "card" && S.phase === "sort" && !drop ? [0, 1].map((q) => K.target(DX[q], 1.2, { k: q, label: q ? "not alive" : "alive" })) : [],
      bestTarget: (i) => i.key === "card" && S.phase === "sort" ? K.target(DX[things[lvl][1] ? 0 : 1], 1.2, { k: things[lvl][1] ? 0 : 1 }) : i.key[0] === "p" ? K.target(CX, 4.4, { k: "cell" }) : null,
      onDrop(i, t) {
        if (i.key === "card") sort(t.k);
        else if (i.key[0] === "p") put(+i.key[1]);
      },
      onTap(i) {
        if (i.key[0] === "t") step(+i.key[1]);
        else if (i.key === "knob" && S.phase === "match") {
          const g = saltU(iso) - u;
          move(Math.sign(g) * Math.min(0.06, Math.abs(g)))();
        }
      },
      onAim(i, p) {
        if (i.key === "knob" && S.phase === "match") u = clamp(K.un(p)[0] / RAIL + 0.5, 0, 1);
      },
      layout: (n) => K.layout(n),
      tick(f, t, p) {
        jellyTime(t);
        K.fx.tick(f, 0.02);
        let lk = K.look(0, 3), dim = 0.06, wow = 0;
        if (K.now === "cell") {
          const [k, kind] = list[lvl] || ["mito", "plant"], sick = p === "fix" && !cell.has[k];
          if (p === "fix") time += f;
          if (p === "b1") cell.has[k] = true;
          cell.tick(f, t, sick);
          kl.say(kind === "plant" || p === "b1" || p === "why1" ? "Plant cell" : "Animal cell");
          if (p === "b1" || p === "why1") {
            if (cell.kind !== "plant") cell.set("plant");
          }
          pods.forEach((q, i) => {
            q.tick(t);
            const it = q.it, y = PY[i];
            it.home.set(K.wx(-3.55), y * K.sc - 0, 0.5 * K.sc);
            if (fly?.i === i) {
              fly.t = Math.min(1, fly.t + f * 2);
              const e = ease(fly.t);
              it.pos.set(mix(fly.x, K.wx(CX), e), mix(fly.y, CY * K.sc, e) + Math.sin(e * Math.PI) * 0.6 * K.sc, 0.6);
              q.g.scale.setScalar(K.sc * (1 - 0.85 * e));
              if (fly.t >= 1) {
                cell.has[k] = true;
                fly = null;
                q.g.scale.setScalar(1e-3);
                K.spark(CX, CY, 1.2, 60, 3, "#ffe9a0");
                c.chord(true, 523 + lvl * 40);
                c.go("ok");
              }
            } else if (p === "fix") {
              q.g.scale.setScalar(K.sc);
              if (H.held !== it && H.busy !== it) it.pos.copy(it.home);
            }
            q.l.visible = p === "fix" && fly?.i !== i;
            q.l.position.set(-3.55, y - 0.98, 1.2);
            q.l.say(PARTS[picks[i] || "mito"][0]);
          });
          if (p === "why1" && S.t > 6) c.go("fix");
          if (p === "ok" && S.t > 4) {
            if (lvl < 5) {
              lvl++;
              c.go("fix");
            } else {
              const s = Math.round(time);
              c.addRun({ k: "fix", n: s });
              c.win({ fix: 1, n: s, wrong });
            }
          }
          dim = sick ? 0.16 : 0.04;
          lk = K.look(CX, CY);
        }
        if (K.now === "salt") {
          us += (u - us) * damp(4, f);
          const cn = saltNow(), v = volume(cn, iso);
          if (p === "match") time += f;
          const r = blood.tick(f, t, Math.min(v, p === "pure" ? 1.85 : 2.1), cn);
          if (r.burst) {
            c.sound.pop(210 + Math.random() * 90, 0.16, 0.6);
            burst += r.burst;
            if (p === "match") {
              time += 3 * r.burst;
              if (!r.alive) {
                c.note("All cells have burst. Here are fresh ones.", 4);
                blood.reset();
                u = us = saltU(iso * 1.5);
              }
            }
            for (const q of blood.L) if (q.hit) {
              q.hit = false;
              K.spark(q.x, 3.35 + q.y, 1.4, 22, 2.6, "#ff5a5a");
            }
          }
          cd.say(`${f1(cn)} %`);
          pl.say(p === "match" || p === "right" || p === "done" ? who[Math.min(lvl, 2)][0] : "Human");
          rail.visible = p === "match" || p === "right" || p === "done";
          K.at(knob, PX(us), 0.33, KZ, H.held !== knob);
          if (p === "pure" && S.t > 8) c.go("b3");
          if (p === "brine" && S.t > 7) c.go("match");
          if (p === "right" && S.t > 4.2) {
            if (lvl < 2) {
              lvl++;
              c.go("match");
            } else {
              const s = Math.round(time);
              c.addRun({ k: "salt", n: s });
              c.win({ salt: 1, n: s });
            }
          }
          lk = K.look(0, 3.4);
        }
        badT = Math.max(0, badT - f);
        if (K.now === "card") {
          if (p === "sort") time += f;
          dish[0].l.say("Alive");
          dish[1].l.say("Not alive");
          if (drop) {
            drop.t += f * 2.2;
            const e = clamp(drop.t, 0, 1);
            ci.pos.set(mix(drop.x, K.wx(DX[drop.i]), ease(e)), mix(drop.y, 0.5 * K.sc, e * e) + Math.sin(e * Math.PI) * 0.8 * K.sc, 0.1);
            card.g.scale.setScalar(K.sc * (1 - 0.5 * e));
            if (e >= 1) {
              K.spark(DX[drop.i], 1.1, 0.4, 30, 2.8, drop.i ? "#cfd8e0" : "#9dff9a");
              drop = null;
              if (lvl < 7) {
                lvl++;
                card.set(things[lvl][0]);
                spin = 0;
                c.refresh();
              } else c.go("climb");
            }
          } else {
            spin = Math.min(1, spin + f * 3);
            const it = ci;
            it.home.set(K.wx(0) + (badT ? Math.sin(t * 50) * 0.08 : 0), (2.9 + Math.sin(t * 1.8) * 0.07) * K.sc, 0.7 * K.sc);
            if (H.held !== it && H.busy !== it) it.pos.copy(it.home);
            card.g.scale.setScalar(K.sc * (0.5 + 0.5 * spin) * 1.25);
          }
          card.g.position.y = 0;
          lk = K.look(0, 3);
        }
        if (K.now === "steps") {
          if (p === "climb" && next < 5) time += f;
          tiles.forEach((q, i) => {
            const j = tileX.indexOf(i), sx = -3.9 + j * 1.95, on = q.up !== void 0;
            if (on) q.up = Math.min(1, q.up + f * 2.4);
            const e = on ? ease(q.up) : 0, tx = -3.9 + q.k * 1.95, ty = 0.34 + q.k * 0.5 + 1;
            q.it.home.set(K.wx(mix(sx, tx, e)) + (bad === i && badT ? Math.sin(t * 50) * 0.07 : 0), mix(4.75, ty, e) * K.sc + Math.sin(e * Math.PI) * 0.7 * K.sc + (on ? 0 : Math.sin(t * 1.6 + i) * 0.04), 0.35 * K.sc);
            q.it.pos.copy(q.it.home);
            if (on) {
              q.it.g.visible = true;
              q.it.g.scale.setScalar(1);
            }
            sl[q.k].visible = on && q.up > 0.9;
            sl[q.k].position.set(tx, ty + 1.25, 0.8);
            sl[q.k].say(LEVELS[q.k][1]);
          });
          if (hap && p === "climb") {
            hap += f;
            if (hap > 2.6) {
              hap = 0;
              const s = Math.round(time);
              c.addRun({ k: "alive", n: s });
              c.win({ alive: 1, n: s });
            }
          }
          lk = K.look(0, 3);
        }
        K.dim(f, dim);
        return { look: p === "done" ? null : lk, wow };
      },
      over: (r) => r.fix ? r.wrong ? `Six cells repaired in ${r.n} seconds!` : "Six cells, not one mistake!" : r.salt ? "All three have the right water!" : `Sorted and built in ${r.n} seconds!`,
      after: (r) => r.fix ? [["Six new cells", "fix"], ["Salt water", "salt"], ["Alive or not", "alive"]] : r.salt ? [["Alive or not", "alive"], ["Salt water again", "salt"]] : [["Sort again", "alive"], ["Repair the cell", "fix"]],
      next: [["Salt water", "Swell, burst, shrivel", "salt", "salt"], ["Alive or not", "Up to an elephant", "alive", "alive"], ["What is in a cell?", "Plant, animal, water", "film"]],
      card: (r) => r.fix ? { n: r.n, unit: "s", label: "for six cells", say: ((b) => b && r.n <= b ? "The best time in this class!" : `The best time in this class: ${b} s.`)(c.best("fix", true)), bars: [["Animal cell", 5, "#ff9a6a"], ["Plant cell", 8, "#5fae3c"]].map(([a, v, q], i) => ({ name: a, v, text: `${v} parts`, fill: q, main: i === 1 })), ask: ASK[0] } : r.salt ? { n: r.n, unit: "s", label: "for three kinds of blood", say: "Each animal carries its own small sea inside.", bars: PATIENTS.map(([a, v], i) => ({ name: a, v, text: `${v} %`, fill: ["#e2473f", "#4fae55", "#2f86de"][i], main: i === 0 })), ask: ASK[1] } : { n: r.n, unit: "s", label: "for eight things and five steps", say: ((b) => b && r.n <= b ? "The best time in this class!" : `The best time in this class: ${b} s.`)(c.best("alive", true)), bars: [["Yeast", 1, "1", "#e8b84a"], ["Tiny worm", 3, "959", "#ff9a6a"], ["You", 13.5, "37 trillion", "#e2473f"]].map(([a, v, x, q], i) => ({ name: a, v, text: x, fill: q, main: i === 2 })), ask: ASK[2] },
      stats: () => K.now === "cell" ? [[`${Math.round(time)} s`, "time"], [`${Math.min(6, lvl + 1)} / 6`, "cell"], [String(wrong), "mistakes"]] : K.now === "salt" ? [[`${f1(saltNow())} %`, "salt in the water"], [((v) => v > 1.03 ? "runs in" : v < 0.97 ? "runs out" : "stays")(blood.L.find((q) => !q.dead)?.v ?? 1), "water"], [String(burst), "burst cells"]] : [[`${Math.round(time)} s`, "time"], [K.now === "card" ? `${lvl + 1} / 8` : `${Math.min(5, next)} / 5`, K.now === "card" ? "thing" : "step"], [String(wrong), "mistakes"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "fix" ? ["Repair the cell", `${r.n} s`, 3e3 / Math.max(30, r.n), "#5fae3c"] : r.k === "salt" ? ["Salt water", `${r.n} s`, 3e3 / Math.max(30, r.n), "#2f86de"] : ["Alive or not", `${r.n} s`, 3e3 / Math.max(30, r.n), "#e2473f"],
      debug: { put: () => put(picks.indexOf(list[lvl][0])), miss: () => put((picks.indexOf(list[lvl][0]) + 1) % 3), right: () => {
        u = saltU(iso);
      }, salt_: (v) => {
        u = saltU(v);
      }, sort: () => sort(things[lvl][1] ? 0 : 1), climb: () => step(tiles.findIndex((q) => q.k === next)), info: () => [time, burst, lvl] }
    };
  }
});
export {
  city_lab_default as default
};
