// app/labs/can-lab.js
import { V, clamp, mix, damp, ease } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { makeHotPlate, makeIceBath } from "../core/kit.js";
import { label } from "../core/rice.js";
import { makeGlass } from "../core/tint.js";
import { makeCan, makeShock, makeSyringe, makePlot, makeShelf, createCanFilm, CH } from "../core/press.js";

// app/labs/can-chem.js
var K0 = 273.15;
var P0 = 101.3;
var volume = (v1, t1, t2, p = P0) => v1 * (t2 + K0) / (t1 + K0) * P0 / p;
var vapour = (t) => 10 ** (8.07131 - 1730.63 / (233.426 + t)) * 0.133322;
var steam = (sec) => sec < 20 ? 0 : 1 - Math.exp(-(sec - 20) / 14);
var left = (s, cold = 18) => Math.min(P0, P0 * (1 - s) * (cold + K0) / 373.15 + vapour(cold));
var STRONG = 38;
var crush = (s, cold = 18) => {
  const d = P0 - left(s, cold);
  return d < STRONG ? 0 : Math.min(1, 0.35 + 0.65 * (d - STRONG) / (P0 - STRONG - 2));
};
var force = (s, cold = 18) => (P0 - left(s, cold)) * 1e3 * 0.0285 / 9.81;

// app/labs/can-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Air pushes on everything, all the time. You only notice it when the push from inside is gone.</p></div>
<div><h3>How the rounds work</h3><p><b>The can:</b> a little water boils in it. Steam pushes the air out. The class decides when to turn the can over into ice water. Too early, and nothing happens.</p><p><b>The shortest time:</b> every can has another amount of water. Watch the steam and find the first moment that is enough.</p><p><b>The coldest cold:</b> a closed syringe goes into four baths. The points make a straight line, and the line shows where the air would have no volume at all.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Wait only until it steams.</b> A little steam folds the can a little.</li><li><b>Calculate.</b> 60 mL at 90 °C. How much at 20 °C? Use kelvin!</li><li><b>Compare.</b> With degrees Celsius the numbers do not fit, with kelvin they do. Why?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Did the water suck the can in, or did the air push it?</li><li>Why does the can not fold while it is still on the plate?</li><li>Why does a ball feel soft on a cold morning?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>An adult does it, with tongs, gloves and goggles. Only an open can with a spoon of water, never a closed one: a closed can bursts. Never heat an empty can. Steam burns.</p></div>
<div><h3>Where it fits</h3><p>Grades 5 to 11: air pressure, particles, gas laws (NGSS MS-PS1-4, AP Chemistry 3.4 and 3.5). In Georgia: grade 9, gas volume and gas laws.</p></div>
<div><h3>What is real and what is simplified</h3><p>The pressure after the dip is calculated from the steam that has replaced the air and from the steam pressure over cold water. That a can holds about 38 kilopascals is a rounded value, and the shape of the folds is drawn. Heating is shown about three times as fast as in class. The line goes to −273 °C exactly as measured gases point to it. Real air becomes a liquid before that.</p></div>`;
var LEARNED = ["The air around us pushes hard on everything.", "Hot gas needs more room, cold gas needs less.", "Nothing can be colder than −273 °C."];
var ASK = [
  { q: "What folded the can?", right: "The air outside", wrong: ["The cold water", "The steam inside"], why: "The steam became water, so almost nothing pushed from inside. The air of the room did the rest." },
  { q: "You close an empty plastic bottle in a warm room and put it into the fridge. What happens?", right: "It gets dents", wrong: ["It gets bigger", "It stays the same"], why: "The air inside gets colder and pushes less. The air outside wins." },
  { q: "Air at 0 °C is heated at the same pressure. When does it need twice the room?", right: "At 273 °C", wrong: ["At 100 °C", "At 2 °C"], why: "Count from the coldest cold: 0 °C is 273 kelvin. Twice as much is 546 kelvin, and that is 273 °C." }
];
var BATH = [[0, "Ice water", "#4aa3ff", [1.3, 0.38, 0.03]], [20, "Tap water", "#34b38a", [0.75, 0.1, 0.42]], [50, "Warm water", "#ffb02e", [0.03, 0.28, 1.2]], [90, "Hot water", "#ff5a36", [0.03, 0.95, 1.25]]];
var V1 = 50;
var can_lab_default = kitLab({
  id: "can",
  title: "Can crusher",
  blurb: "Quiet, quiet, then BANG! What folds the can?",
  topic: "Gases and heat",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createCanFilm, at: [7, 15, 22, 28, 35], end: 43, captions: [[0, "Air particles hit the can from inside and from outside, all the time. Both pushes are the same."], [7, "The water boils. Steam fills the can and pushes the air out of the hole."], [15, "Now the cold. The steam turns back into a few drops of water, and the can is almost empty."], [22, "From inside nothing pushes back. The air outside does what it always does, and the can folds."], [28, "Hot particles are fast and push harder. In a syringe the air takes more room until both pushes are the same again."], [35, "Colder means slower and less room. At −273 °C there would be no room left to lose. Nothing can be colder."]] },
  build(c) {
    const { S, group, stage } = c, plate = makeHotPlate(), bath = makeIceBath(), shock = makeShock(), fx = createBlaze(group, stage, { flames: 1, sparks: 40, puffs: 110, drops: 170 }), shelf = makeShelf(4), plot = makePlot(), sy = makeSyringe(), G = BATH.map(() => makeGlass(stage, 1, 1)), tags = BATH.map((b) => {
      const l = label(0.62, 420, 84);
      l.say(`${b[0]} °C`);
      group.add(l);
      return l;
    }), big = label(1, 420, 88), L0 = V(), A = V(), B = V();
    group.add(plate, bath, shelf, plot.g, big, shock.m);
    big.position.set(0, 0, 0);
    G.forEach((q) => {
      group.add(q.g);
      q.set([0.1, 0.03, 0.01], 165);
    });
    let put0 = null, cans = [], hue = 0, can = null, sec = 0, boil = 20, sPart = 0, k = 0, dip = 0, mark = 0, banged = false, asks = 0, tried = 0, at = -1, done = {}, vol = V1, ext = 0, want = V1;
    const old = Array.from({ length: 4 }, (_, i) => {
      const q = makeCan(i, 36, 20), l = label(0.46, 420, 84);
      q.g.visible = l.visible = false;
      group.add(q.g, l);
      q.l = l;
      return q;
    }), model = makeCan(0);
    can = model;
    c.hands.add("can", can.g, { kind: "drop", name: "Can with a little water", ask: false });
    c.hands.add("sy", sy.g, { kind: "drop", name: "Syringe, closed" });
    const plateSpot = { x: 0, z: 0, top: 3.2, r: 1.3, bottom: () => 1.2, label: "the hot plate" }, spots = BATH.map((b, i) => ({ x: 0, z: 0, top: 4.2, r: 1, bottom: () => 1.4, label: b[1], i })), isSy = () => S.mode === "cold";
    const fly = makeCan(0);
    fly.g.visible = false;
    group.add(fly.g);
    const syHold = makeSyringe();
    syHold.g.visible = false;
    group.add(syHold.g);
    const set = () => {
      const y = isSy();
      plate.visible = bath.visible = !y;
      plot.g.visible = y;
      G.forEach((q) => {
        q.g.visible = y;
      });
      tags.forEach((l) => {
        l.visible = y;
      });
      shelf.visible = !y;
      old.forEach((q, i) => {
        const r = cans[i];
        q.g.visible = q.l.visible = !y && !!r;
        if (r) {
          q.fold(r.k);
          q.l.say(r.sec + " s");
        }
      });
      big.visible = false;
      if (y) fly.g.visible = false;
    };
    const fresh = () => {
      const H = c.items.can.home;
      if (put0) H.set(put0[0], 0, put0[1]);
      sec = 0;
      boil = S.mode === "first" ? 9 : 6 + Math.random() * 14;
      sPart = k = 0;
      dip = 0;
      banged = false;
      fly.g.visible = false;
      fly.fold(0);
    }, sNow = () => steam(20 + (sec - boil) * 2.6), dunk = () => {
      sPart = sec > boil ? sNow() : 0;
      k = crush(sPart);
      dip = 0;
      banged = false;
      c.sound.hiss(0, 900);
      fly.g.visible = true;
      fly.g.position.set(plateSpot.x, plate.userData.top, plateSpot.z);
      fly.g.rotation.set(0, 0, 0);
      c.items.can.grown = 0;
      c.items.can.g.visible = false;
      c.go("dunk");
    }, folded = () => cans.length;
    const calc = () => {
      const P = Object.keys(done).filter((i) => S.phase !== "soak" || +i !== at || S.t > 1.8).map((i) => [BATH[i][0], volume(V1, 20, BATH[i][0]), BATH[i][2]]);
      plot.show(P, ext, V1 / 293.15, 0);
    };
    return {
      first: "first",
      views: (m) => m === "cold" ? "cold" : "can",
      modes: { first() {
        fresh();
        tried = 0;
        set();
        c.go("bet");
      }, hunt() {
        fresh();
        tried = 0;
        set();
        c.go("put");
      }, cold() {
        done = {};
        at = -1;
        ext = 0;
        vol = want = V1;
        sy.set(V1);
        syHold.set(V1);
        G.forEach((q, i) => {
          q.set(BATH[i][3], 165);
          q.snap();
        });
        set();
        calc();
        c.go("bath");
      } },
      phases: {
        bet: { step: 1, enter: set, hint: "Boil a little water in a can. Then turn it over into ice water. What happens?", buttons: [["It bursts", c.bet("right", 0, "put")], ["It folds up", c.bet("right", 1, "put")], ["Nothing", c.bet("right", 0, "put")]] },
        put: { step: 2, enter: set, items: ["can"], next: () => ({ key: "can", to: plateSpot }), hint: () => S.mode === "hunt" ? "New can, new amount of water. Find the shortest time." : "Put the can on the hot plate.", stuck: "Put the can on the hot plate." },
        heat: { step: 3, items: ["can"], next: () => sec > boil + (S.mode === "hunt" ? 3 : 8) ? { key: "can", to: plateSpot, go: dunk } : null, hint: () => sec < boil ? "Wait until it boils…" : sNow() < 0.5 ? "Steam! Is it enough? Then drag the can into the ice water." : "Lots of steam. Now quickly into the ice water!", buttons: () => sec > 1.2 ? [["Into the ice water!", dunk, "aid"]] : [], stuck: "Wait for the steam." },
        dunk: { quiet: true, hint: () => dip < 1.1 ? "Turn it over…" : k ? "BANG!" : "Nothing. There was still too much air inside." },
        weak: { hint: "Too early. Heat it longer this time.", buttons: [["Try again", () => {
          fresh();
          c.go("put");
        }, true]] },
        soak: { enter: set, quiet: true, hint: () => `${BATH[at][0]} °C: ${vol.toFixed(0)} mL` },
        bath: { enter: set, items: ["sy"], next: () => {
          const i = BATH.findIndex((b, i2) => !done[i2]);
          return i < 0 ? { key: "sy", to: spots[0], go: () => c.go("guess") } : { key: "sy", to: spots[i] };
        }, hint: () => Object.keys(done).length ? "Every bath gives a point. Try the next one." : "The syringe is closed. Put it into every bath.", stuck: "Put the syringe into a bath." },
        guess: { hint: "The points make a line. Where would the air have no volume left?", buttons: [["−100 °C", c.bet("right", 0, "line")], ["−273 °C", c.bet("right", 1, "line")], ["−1000 °C", c.bet("right", 0, "line")]] },
        line: { quiet: true, hint: () => S.t < 3.4 ? "Follow the line…" : "The coldest cold: −273 °C." }
      },
      targets: (i) => i.key === "can" ? S.phase === "heat" ? [{ x: bath.position.x, z: bath.position.z, top: 2.2, r: 1.4, bottom: () => 1, label: "the ice water" }] : [plateSpot] : spots,
      refuse: (i, t) => i.key === "can" && S.phase !== "put" ? true : i.key === "sy" && done[t.i] ? "You know this one already." : "",
      bestTarget: (i) => i.key === "sy" ? spots.find((q, j) => !done[j]) : plateSpot,
      onDrop(i, t) {
        if (i.key === "can") {
          if (S.phase === "heat") {
            dunk();
            dip = 0.55;
            return;
          }
          if (S.phase !== "put") return;
          c.sound.pop(300, 0.1, 0.7);
          i.home.set(plateSpot.x, plate.userData.top, plateSpot.z);
          i.pos.copy(i.home);
          c.go("heat");
        } else {
          at = t.i;
          want = volume(V1, 20, BATH[at][0]);
          done[at] = 1;
          c.sound.pop(500, 0.08, 0.7);
          fx.splash(t.x, 3, t.z, 10, 1.8);
          c.go("soak");
        }
      },
      layout(n) {
        const y = isSy();
        plateSpot.x = n ? -1.65 : -3;
        plateSpot.z = n ? 0.3 : 0.4;
        plate.position.set(plateSpot.x, 0, plateSpot.z);
        bath.position.set(n ? 1.75 : 1.4, 0, n ? 0.3 : 0.4);
        bath.scale.setScalar(n ? 1 : 1.25);
        shelf.position.set(n ? 0 : -1.4, n ? 5.2 : 3.35, n ? -2.4 : -2.6);
        shelf.scale.setScalar(n ? 0.8 : 1);
        shelf.children.forEach((q, i) => {
          if (i) {
            q.visible = !n || true;
            q.scale.y = n ? 1.75 : 1.12;
            q.position.y = n ? -2.6 : -1.75;
          }
        });
        old.forEach((q, i) => {
          const s = n ? 0.62 : 0.78, x = shelf.position.x + (i - 1.5) * (n ? 1.36 : 1.75);
          q.g.position.set(x, shelf.position.y, shelf.position.z);
          q.g.scale.setScalar(s);
          q.l.position.set(x, shelf.position.y - 0.32, shelf.position.z + 1);
        });
        G.forEach((q, i) => {
          const x = n ? (i - 1.5) * 1.95 : -0.6 + i * 1.98, z = n ? 0.4 : 0.2;
          q.g.position.set(x, 0, z);
          q.g.scale.set(n ? 0.86 : 1, 1, n ? 0.86 : 1);
          Object.assign(spots[i], { x, z });
          tags[i].position.set(x, 0.22, z + 1.4);
        });
        plot.g.position.set(n ? 0 : -6.3, n ? 7.7 : 3.2, n ? -1.6 : -1.2);
        plot.g.rotation.y = n ? 0 : 0.12;
        plot.g.scale.setScalar(n ? 1.05 : 1.36);
        if (!y) put0 = n ? [-2, 3.2] : [-5.6, 2.2];
        const items = y ? { sy: n ? [2.4, 3.3, 0.35] : [7.5, 1.6, 0.35] } : { can: n ? [-2, 3.2] : [-5.6, 2.2] };
        return { items, elephant: y ? n ? [0.5, 2.9, -2.6, -0.4] : [0.8, 9, -1.4, -0.5] : n ? [0.6, 2.6, -1.8, -0.4] : [1, 5.4, -0.9, -0.45], frame: y ? { tall: n ? 10.2 : 6.2, wide: n ? 8 : 18.2, lift: n ? 4.7 : 2.9, z: 0 } : { tall: n ? 8.6 : 6.6, wide: n ? 7.4 : 14.6, lift: n ? 4.1 : 3.2, z: 0 } };
      },
      tick(f, t, p) {
        const TOP = plate.userData.top;
        plate.userData.glow?.(p === "heat" ? 1 : 0);
        shock.tick(f, stage.camera);
        if (p === "heat") {
          sec += f;
          const boiling = sec > boil, j = boiling ? 0.012 : 0;
          c.items.can.model.position.set(Math.sin(t * 61) * j, Math.abs(Math.sin(t * 47)) * j, 0);
          c.sound.hiss(boiling ? 0.05 : 0.012, boiling ? 1700 : 700);
          if (boiling && Math.random() < f * (8 + 34 * sNow())) fx.steam(plateSpot.x + 0.2, TOP + CH + 0.05, plateSpot.z, 1, 0.45 + 0.75 * sNow(), 1.6 + 1.5 * sNow(), "#ffffff", 0.1);
          const now = (sec > 1.2) + (sec > boil) * 2 + (sNow() > 0.5) * 4;
          if (now !== mark) {
            mark = now;
            c.refresh();
          }
          if (sec > 60) dunk();
        }
        const bx = bath.position.x, bz = bath.position.z, by = 1.15 * bath.scale.x;
        if (p === "dunk") {
          dip += f;
          const u = ease(clamp(dip / 0.95, 0, 1)), D = ease(clamp((dip - 0.9) / 0.28, 0, 1));
          A.set(plateSpot.x, TOP, plateSpot.z);
          B.set(mix(A.x, bx, u), mix(A.y, 5, Math.sin(u * 1.5708)), mix(A.z, bz, u));
          B.y = mix(B.y, by + 1.55, D);
          fly.g.rotation.set(0, 0.4, Math.PI * u);
          fly.g.rotation.y = 0.4 * u;
          if (dip < 1 && Math.random() < f * 20) fx.steam(fly.g.position.x, fly.g.position.y, fly.g.position.z, 1, 0.5, 0.8);
          if (dip > 1.17 && !banged) {
            banged = true;
            fx.splash(bx, by + 0.1, bz, k ? 70 : 26, k ? 7.6 : 2.6, k ? 1.9 : 1, 0.75);
            if (k) {
              fx.splash(bx, by + 0.2, bz + 0.5, 80, 4.6, 1.5, 1);
              c.sound.crack(0.7);
            }
            if (k) {
              shock.m.position.set(bx, by + 0.9, bz + 1.2);
              shock.go(5.6);
              fx.flash(bx, by + 0.8, bz + 0.8, 2, "#cfe6ff");
              fx.steam(bx, by + 0.5, bz, 16, 1.2, 1.1, "#ffffff", 1);
              c.sound.pop(70, 0.5, 0.35);
              c.sound.pop(140, 0.35, 0.5);
              c.sound.pop(900, 0.2, 0.5);
            } else c.sound.pop(260, 0.12, 0.7);
          }
          const q = k * clamp((dip - 1.17) / 0.1, 0, 1);
          fly.fold(q);
          if (dip > 2.2) {
            const e = ease(clamp((dip - 2.2) / 1.1, 0, 1));
            B.y = mix(by + 1.55, 5.3, e);
            fly.g.rotation.set(0, 0.4 + e * 2.4, Math.PI * (1 + e));
            if (Math.random() < f * 12 * (1 - e)) fx.splash(bx, B.y - 1.6, bz, 1, 0.4);
            B.y = mix(B.y, 2.9, ease(clamp((dip - 2.9) / 0.9, 0, 1)) * 1);
          }
          fly.g.position.copy(B);
          if (dip > 4.6) {
            tried++;
            if (!k) {
              c.chord(false);
              c.go("weak");
            } else {
              const r = { k, sec: Math.round(sec), hue };
              cans = [r, ...cans].slice(0, 4);
              hue++;
              c.addRun({ k: S.mode, n: Math.round(k * 100), s: Math.round(sec), over: Math.round((sec - boil) * 10) / 10 });
              set();
              c.win({ n: Math.round(k * 100), s: sec, late: sec - boil, F: force(sPart), P: left(sPart), k }, ["#e5332a", "#ffffff", "#8fd0ff", "#ffd34d"]);
            }
          }
        }
        if (p === "done" && !isSy()) {
          fly.g.position.set(bx, 2.9 + Math.sin(t * 1.4) * 0.06, bz);
          fly.g.rotation.y += f * 0.5;
        }
        if (p === "put" || p === "bet" || p === "weak") fly.g.visible = p === "weak";
        if (isSy()) {
          G.forEach((q) => q.tick(f));
          vol += ((p === "soak" ? want : V1) - vol) * damp(2.6, f);
          const on = p === "soak";
          if (p === "soak" && S.t > 2.6) c.go(Object.keys(done).length === 4 ? "guess" : "bath");
          syHold.g.visible = on;
          if (on) {
            syHold.g.position.set(spots[at].x, 0.62, spots[at].z);
            syHold.set(vol);
          }
          sy.set(V1);
          if (Math.random() < f * 7) fx.steam(spots[3].x, 3.2, spots[3].z, 1, 0.7, 1.2, "#ffffff", 0.5);
          if (p === "line" || p === "done") ext = Math.min(1, ext + f / 3.2);
          calc();
          if (p === "line" && S.t > 5) {
            c.addRun({ k: "cold", n: 273 });
            c.win({ cold: 1 }, ["#5fb0ff", "#bfe6ff", "#ffffff"]);
          }
        }
        fx.tick(f, 0.02);
        L0.set(p === "heat" ? plateSpot.x : isSy() ? -5 : bx, 3, 0);
        return { look: p === "heat" || p === "dunk" || p === "line" ? L0 : null, wow: p === "dunk" && banged && k ? 1 : 0 };
      },
      over: (r) => r.cold ? "You found the coldest cold!" : r.k > 0.85 ? "Completely crushed!" : "It folded! And that was only air.",
      after: (r) => r.cold ? [["Crush a can", "hunt"]] : [["The shortest time", "hunt"], ["The coldest cold", "cold"]],
      next: [["The shortest time", "How soon is hot enough?", "hunt", "hunt"], ["The coldest cold", "A syringe in four baths", "cold", "cold"], ["Who folded the can?", "Look at the particles", "film"]],
      card: (r) => r.cold ? { big: "−273 °C", n: 0, unit: "", label: "the coldest cold", say: S.right ? "You guessed right." : "Every gas points to the same temperature.", bars: BATH.map((b) => ({ name: `${b[0]} °C`, v: volume(V1, 20, b[0]), text: volume(V1, 20, b[0]).toFixed(0) + " mL", fill: b[2] })), ask: ASK[2] } : { n: Math.round(r.F), unit: "kg", label: "pressed on the can", say: S.mode === "hunt" ? `${Math.max(0, r.late).toFixed(1)} s after it began to boil.` : S.right ? "You guessed right, it folds up!" : "The air of the room folded it.", bars: [{ name: "Outside", v: P0, text: P0.toFixed(0) + " kPa", fill: "#5fb0ff" }, { name: "Inside", v: r.P, text: r.P.toFixed(0) + " kPa", fill: "#e5332a", main: true }], ask: ASK[asks++ % 2] },
      stats: () => isSy() ? [[at < 0 ? "20 °C" : BATH[at][0] + " °C", "bath"], [vol.toFixed(0) + " mL", "air inside"], [Object.keys(done).length + " / 4", "baths"]] : [[Math.round(sec) + " s", "on the plate"], [Math.round(Math.min(100, 20 + 80 * sec / boil)) + " °C", "water"], [folded() + "", "cans folded"]],
      chartEmpty: "Every folded can lands here.",
      row: (r) => r.k === "cold" ? ["The coldest cold", "−273 °C", 100, "#5fb0ff"] : [r.k === "hunt" ? "The shortest time" : "Can", `${r.s} s, ${r.n} %`, r.n, "#e5332a"],
      debug: { dunk, sec(v) {
        sec = v;
      }, boil: () => boil, fly, k: () => k, dip: () => dip }
    };
  }
});
export {
  can_lab_default as default
};
