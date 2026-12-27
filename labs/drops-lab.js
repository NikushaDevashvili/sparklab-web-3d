// app/labs/drops-lab.js
import * as T from "three";
import { V, clamp, damp, mix } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { label } from "../core/rice.js";
import { makeCoin, makePipette, makeFalling, makeWater, makePlate, makeFan, makeHot, makeClock, makeTap, makeJet, makeBlobBalloon, makeFlower, createDropsFilm } from "../core/drops.js";

// app/labs/drops-chem.js
var LIQ = { water: { name: "Water", max: 27, high: 4.6, g: 72 }, soap: { name: "Soapy water", max: 12, high: 2.1, g: 28 } };
var limit = (k) => LIQ[k].max + Math.floor(Math.random() * 5) - 2;
var DRY = { remover: { name: "Nail polish remover", min: 1.5, c: "#ff8fb0" }, alcohol: { name: "Alcohol", min: 5, c: "#c9a2ff" }, water: { name: "Water", min: 40, c: "#5fb8ff" }, oil: { name: "Oil", min: Infinity, c: "#f2b82e" } };
var HELP = { alone: { name: "Just wait", min: 40, c: "#5fb8ff" }, fan: { name: "Wind", min: 11, c: "#6fd6b0" }, warm: { name: "Warm plate", min: 7.5, c: "#ff8a4a" }, flat: { name: "Spread out", min: 13, c: "#ffd34d" } };
var left = (min, T2) => Math.max(0, 1 - T2 / min);
function jet(D, q, n = 40, H = 5) {
  const out = [];
  let x = 0, vx = 0, y = 0, vy = 1.3;
  const dt = 0.82 / n, g = 13.2;
  for (let i = 0; i <= n; i++) {
    out.push([x, H - y]);
    const d = Math.max(0.75, D - x), w = Math.exp(-(((y - 1.35) / 0.95) ** 2));
    vx += 21 * q * q / (d * d) * w * dt;
    x += vx * dt;
    y += vy * dt;
    vy += g * dt;
    if (y > H) break;
  }
  return out;
}
var lands = (D, q) => {
  const p = jet(D, q, 80);
  return p[p.length - 1][0];
};
var touches = (D, q) => jet(D, q, 80).some(([x, y]) => Math.hypot(D - x, y - 3.65) < 0.74);

// app/labs/drops-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Water molecules hold on to each other. That makes water stand up like a hill, dry slowly and follow a charged balloon.</p></div>
<div><h3>How the rounds work</h3><p><b>Drops on a coin:</b> guess first, then count aloud together until it runs over. Repeat with soapy water.</p><p><b>One more drop:</b> two teams take turns and add 1, 2 or 3 drops. Who makes it run over has lost. The limit is a little different every time.</p><p><b>Drying race:</b> four liquids, one drop each, forty minutes in a few seconds. Then: what helps a drop of water most?</p><p><b>Water the flowers:</b> rub the balloon and steer the jet, but do not touch it.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Get down to the edge.</b> The water stands higher than the coin.</li><li><b>Feel the cold.</b> A wet finger in the wind gets cold because the fast molecules leave.</li><li><b>Look through the drop.</b> The picture on the coin gets bigger: the drop is a lens.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why can a water strider walk on a pond?</li><li>Why does soap spoil the hill?</li><li>Why does laundry dry in the wind, even when it is cold?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Coins, pipettes, a comb and a thin jet from the tap are safe for everybody. Nail polish remover and alcohol burn easily: only single drops, by the teacher, window open, no flame.</p></div>
<div><h3>Where it fits</h3><p>Grades 8 to 11: properties of liquids, forces between molecules, evaporation, polar water (NGSS HS-PS1-3 and MS-PS1-4, AP Chemistry 3.1 and 3.3). In Georgia: grades 8 and 10, structure of matter, hydrogen bond and polar molecules.</p></div>
<div><h3>What is real and what is simplified</h3><p>About 27 drops for water and 12 for soapy water are typical for a coin of two centimetres. The drying times are for one drop at 20 °C and change with the air in the room. A water jet bends because its molecules turn, and also because the balloon pulls charges in the water apart. In very exact tests the second effect is the bigger one.</p></div>`;
var LEARNED = ["Water molecules hold on to each other.", "Soap makes the skin of the water weak.", "Loose molecules fly away fast, warm ones too."];
var ASK = [
  { q: "Why does the water not run off the coin at once?", right: "Water pulls on water", wrong: ["The coin has a high edge", "The air presses it together"], why: "Every molecule at the surface is pulled inwards by its neighbours. The surface acts like a stretched skin." },
  { q: "What does the soap do?", right: "It weakens the skin", wrong: ["It makes water heavier", "It makes the coin smooth"], why: "Soap goes between the water molecules at the surface. They hold each other less, and the hill stays flat." },
  { q: "You come out of the swimming pool. Why are you cold?", right: "Drying water takes heat away", wrong: ["Water is always cold", "The sun is too far away"], why: "The fastest molecules fly off and take energy with them. What stays behind, and your skin, gets colder." },
  { q: "Why does the jet bend to the balloon?", right: "Water has a plus and a minus side", wrong: ["The balloon blows on it", "The balloon is a magnet"], why: "The molecules turn their suitable side to the charge, and then the pull is stronger than the push." }
];
var RK = ["remover", "alcohol", "water", "oil"];
var HK = ["alone", "fan", "warm", "flat"];
var SPOTS = [0.72, 1.62, 2.55];
var SEE = { coin: "coin", soap: "coin", duel: "coin", race: "race", dry: "race", jet: "jet" };
var HUE = ["#ffd34d", "#ff7a5c", "#8f7bff"];
var drops_lab_default = kitLab({
  id: "drops",
  title: "Water drop games",
  blurb: "How many drops fit on a coin before it runs over?",
  topic: "Forces between molecules",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createDropsFilm, at: [7, 14, 21, 28], end: 36, captions: [[0, "Water molecules hold on to each other. At the edge they are pulled inwards, so water stands like a hill."], [7, "Soap pushes in between the water molecules. The skin gets weak, and the hill runs over early."], [14, "In a drop some molecules are faster than others. The fast ones fly away, and the drop gets colder."], [21, "Nail polish remover holds together loosely, so it dries fast. Water holds tight and needs long."], [28, "Water has a plus and a minus side. Near a charged balloon the molecules turn and are pulled to it."]] },
  build(c) {
    const { S, group, stage, elephant } = c, H = c.hands, coin = makeCoin(stage), fall = makeFalling(), fx = createBlaze(group, stage, { flames: 1, sparks: 70, puffs: 50, drops: 90 }), plate = makePlate(), drop = [0, 1, 2, 3].map(() => makeWater(stage, { R: 0.5, floor: "#e6ecef", deep: 3.2, rim: 2.1 })), names = [0, 1, 2, 3].map(() => {
      const l = label(0.62, 720, 78);
      group.add(l);
      return l;
    }), fan = makeFan(), hot = makeHot(), clock = makeClock(), tap = makeTap(), water = makeJet(stage), balloon = makeBlobBalloon(), flowers = HUE.map((h) => makeFlower(h)), wet = [0, 0, 0], stand = new T.Group(), L0 = V(), HAIR = V();
    stand.add(tap, water.o, ...flowers.map((f) => f.g));
    group.add(coin.g, fall.im, plate, ...drop.map((d) => d.o), fan.g, hot.g, clock.g, stand, balloon.g);
    H.add("pip", makePipette(), { kind: "tap", name: "Pipette" });
    let n = 0, max = 27, kind = "water", queue = 0, wait = 0, turn = 0, asks = 0, T0 = 0, lane = RK, order = [], D = 2.75, Dn = 2.75, q = 0, rub = 0, clear = 0, bestN = 0;
    const coinish = () => SEE[S.mode] === "coin", racing = () => SEE[S.mode] === "race", jetting = () => S.mode === "jet", team = (i) => i ? "Orange team" : "Blue team", info = (k) => (S.mode === "dry" ? HELP : DRY)[k];
    const set = () => {
      const a = coinish(), b = racing(), j = jetting();
      coin.g.visible = a;
      fall.im.visible = a;
      plate.visible = b;
      clock.g.visible = b;
      drop.forEach((d) => {
        d.o.visible = b;
      });
      names.forEach((l, i) => {
        l.visible = b;
        if (b) l.say(info(lane[i]).name);
      });
      fan.g.visible = hot.g.visible = S.mode === "dry";
      stand.visible = balloon.g.visible = j;
    };
    const prep = (k, start = 0) => {
      kind = k;
      max = limit(k);
      n = start;
      queue = 0;
      wait = 0;
      coin.reset();
      set();
    }, give = (k) => {
      if (S.phase !== "fill" && S.phase !== "turn" || coin.over || queue) return;
      queue = k;
      c.refresh();
    };
    const plop = () => {
      n++;
      coin.w.hit(0.5 + n / max * 0.4);
      c.sound.pop(420 + n * 14, 0.07, 0.9);
      if (n > max) {
        coin.spill();
        c.sound.pop(180, 0.16, 0.6);
        fx.splash(0, 1.5, 1.2, 60, 3.2, true, 1.7);
        c.go("over");
      } else if (S.phase === "turn" && !queue && !fall.L.length) {
        turn = 1 - turn;
        c.refresh();
      }
    };
    const near = (d) => {
      if (S.phase !== "steer") return;
      Dn = clamp(Dn + d, 1, 2.9);
      c.sound.pop(d < 0 ? 560 : 440, 0.05, 1);
    }, rubbing = () => {
      if (rub) return;
      rub = 1e-3;
      c.sound.pop(330, 0.08, 0.8);
    };
    return {
      first: "coin",
      views: (m) => SEE[m],
      modes: { coin() {
        prep("water");
        c.go("bet");
      }, soap() {
        prep("soap");
        c.go("bet");
      }, duel() {
        prep("water", 14);
        turn = Math.random() < 0.5 ? 0 : 1;
        c.go("turn");
      }, race() {
        lane = [...RK].sort(() => Math.random() - 0.5);
        T0 = 0;
        order = [];
        set();
        c.go("pick");
      }, dry() {
        lane = [...HK];
        T0 = 0;
        order = [];
        set();
        c.go("pick");
      }, jet() {
        D = Dn = 2.75;
        q = 0;
        rub = 0;
        clear = 0;
        wet.fill(0);
        flowers.forEach((f) => f.snap(0));
        set();
        c.go("ask");
      } },
      phases: {
        bet: { step: 1, enter: set, items: ["pip"], hint: () => S.mode === "coin" ? "How many drops of water fit on the coin?" : "Now with soap in the water. More drops or fewer?", buttons: () => S.mode === "coin" ? [["5", c.bet("guess", 5, "fill")], ["12", c.bet("guess", 12, "fill")], ["27", c.bet("guess", 27, "fill")]] : [["More", c.bet("guess", 40, "fill")], ["Same", c.bet("guess", 27, "fill")], ["Fewer", c.bet("guess", 12, "fill")]] },
        fill: { step: 2, items: ["pip"], next: () => queue || fall.L.length ? null : { key: "pip", to: { x: 0, z: 0, top: 1.4, r: 1.7, bottom: () => 1.4, label: "the coin" }, go: () => give(1) }, hint: () => n === 0 ? "Press the pipette and count aloud. Keep pressing for more." : n / LIQ[kind].max < 0.7 ? `${n} drops. Look: it stands higher than the edge!` : `${n} drops. One more?`, buttons: [["1 drop", () => give(1), "aid"], ["3 drops", () => give(3), "aid"]], stuck: "Press the pipette." },
        over: { step: 3, quiet: true, items: ["pip"], hint: () => S.mode === "duel" ? "It runs over!" : `It runs over at drop ${n}.` },
        turn: { items: ["pip"], next: () => queue || fall.L.length ? null : { key: "pip", to: { x: 0, z: 0, top: 1.4, r: 1.7, bottom: () => 1.4, label: "the coin" }, go: () => give(1) }, hint: () => `${team(turn)}: ${n} drops are on it. How many do you dare?`, buttons: () => queue || fall.L.length ? [] : [["1", () => give(1)], ["2", () => give(2)], ["3", () => give(3)]], stuck: "Press a number." },
        pick: { enter: set, hint: () => S.mode === "race" ? "One drop each. Which one is gone first?" : "Four drops of water. What dries one fastest?", buttons: () => lane.map((k) => [info(k).name, () => {
          S.guess = k;
          c.sound.pop(520, 0.08, 1.3);
          c.go("run");
        }]) },
        run: { quiet: true, hint: () => order.length ? `${info(order[order.length - 1]).name}: gone.` : "The clock runs fast." },
        ask: { enter: set, hint: "A balloon rubbed on hair comes near the water. What does the jet do?", buttons: [["It bends to the balloon", c.bet("right", 1, "rub")], ["It bends away", c.bet("right", 0, "rub")], ["Nothing", c.bet("right", 0, "rub")]] },
        rub: { hint: () => rub ? "Rub, rub, rub…" : q > 0.1 ? "It crackles! Rub on." : "Take the balloon and rub it on the hair of the elephant, to and fro.", enter: () => {
          S.rx = 1.5;
          S.ry = 0;
          S.rs = 0;
        }, buttons: () => rub ? [] : [["Rub the balloon", rubbing, true]], stuck: "Hold the balloon and move it to and fro on the elephant’s head.", hand: { kind: "rub", name: "Rub to and fro", at: () => [HAIR.x, HAIR.y + 0.3], z: 1.6, hit: 1.5, span: 1.5, len: 15, move: (k, sp, x, y) => {
          S.rx = x;
          S.ry = clamp(y, -0.3, 0.7);
          S.rs = sp;
          q = Math.max(q, k);
        }, run: () => {
          q = 1;
          D = Dn = 2.75;
          c.go("steer");
        } } },
        steer: { hint: () => q < 0.5 ? "The charge is nearly gone. Rub again!" : clear ? `${clear} of 3 flowers. Now the next one.` : "Steer the jet into the flower pots. Do not touch the balloon!", enter: () => {
          Dn = 2.9;
        }, hand: { name: "Move the balloon", a: () => [stand.position.x + 2.95, 3.35], b: () => [stand.position.x + 1, 3.35], z: 0.6, stay: true, need: 2, drag: 1.2, move: (k, h) => {
          if (h) Dn = 2.9 - 1.9 * k;
        } }, buttons: () => [["Closer", () => near(-0.15), "aid"], ["Farther", () => near(0.15), "aid"], ["Rub again", () => c.go("rub")]], stuck: "Drag the balloon slowly to the jet of water." },
        zap: { quiet: true, hint: "Too close! The water touched the balloon and took the charge." },
        done: { enter: set, items: () => coinish() ? ["pip"] : [] }
      },
      onTap: () => give(1),
      targets: () => [],
      layout(k) {
        const m = SEE[S.mode] || "coin";
        const cx = k ? 0 : -1.4;
        coin.g.position.set(cx, 0, 0);
        if (k) coin.g.scale.setScalar(1);
        const g = k ? 1.62 : 2.15, px = k ? 0 : -1.5;
        plate.position.set(px, 0, 0);
        plate.scale.set((g * 4 + 0.3) / 9, 1, 1);
        drop.forEach((d, i) => {
          d.o.position.set(px + (i - 1.5) * g, 0.222, 0.2);
          names[i].position.set(px + (i - 1.5) * g, 0.02, 1.75 + (k && i % 2 ? 0.52 : 0));
          names[i].scale.set(0.62 * 720 / 176, 0.62, 1).multiplyScalar(k ? 0.8 : 1);
        });
        fan.g.position.set(px - 0.5 * g, 0.22, -0.72);
        fan.g.scale.setScalar(k ? 0.85 : 1);
        hot.g.position.set(px + 0.5 * g, 0.222, 0.2);
        hot.g.scale.setScalar(k ? 0.85 : 1);
        clock.g.position.set(k ? 0 : px, 3.2, -1.2);
        stand.position.set(k ? -1.2 : -3, 0, 0);
        flowers.forEach((f, i) => {
          f.g.position.set(SPOTS[i] * 1, 0, 0);
        });
        H.items.pip && 0;
        return { items: m === "coin" ? { pip: [cx, 0, 2.75] } : {}, elephant: m === "coin" ? k ? [0.5, 1.75, -2.9, -0.25] : [0.98, 4.2, -0.8, -0.45] : m === "race" ? k ? [0.5, 2.6, -3, -0.3] : [0.98, 5.6, -0.9, -0.45] : k ? [0.62, 2.6, -2.2, -0.35] : [1, 3.9, -1.1, -0.4], frame: m === "coin" ? { tall: k ? 6.4 : 5.6, wide: k ? 6.6 : 12.4, lift: k ? 2.9 : 2.5, z: 0 } : m === "race" ? { tall: k ? 6.8 : 5.9, wide: k ? 7.4 : 14.6, lift: k ? 2.7 : 2.5, z: 0 } : { tall: k ? 7.6 : 6.6, wide: k ? 7.4 : 13.4, lift: k ? 3.2 : 3, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        if (coinish()) {
          const k = n / max, top = coin.top + coin.w.u.h.value;
          coin.tick(f, 1.7 * LIQ[kind].high / 10 * Math.min(1, n / LIQ[kind].max * 0.96), clamp((k - 0.72) * 3.4, 0, 1) * (n ? 1 : 0));
          wait -= f;
          if (queue && wait <= 0) {
            queue--;
            wait = 0.24;
            const hang = V(H.items.pip.home?.x ?? 0, 3.35, 0);
            fall.add(coin.g.position.x, hang.y, 0, top + 0.06, plop);
          }
          fall.tick(f);
          if (p === "over" && S.t > 2.6) {
            if (S.mode === "duel") {
              const win = 1 - turn;
              c.addRun({ k: "duel", n, w: team(win) });
              c.win({ duel: 1, win, count: n - 1 });
            } else {
              c.addRun({ k: kind, n: n - 1 });
              c.win({ coin: 1, kind, count: n - 1 });
            }
          }
        }
        if (racing()) {
          const mins = lane.map((k) => info(k).min), end = S.mode === "race" ? 41 : 40.5;
          if (p === "run") {
            T0 = Math.min(end, T0 + f * (T0 < 8 ? 1.5 : 5.4));
            lane.forEach((k, i) => {
              if (T0 >= mins[i] && !order.includes(k)) {
                order.push(k);
                c.sound.pop(520 + order.length * 90, 0.1, 1.3);
                fx.spark(drop[i].o.position.x, 0.4, 0.3, 16, 1.6, info(k).c);
                c.refresh();
              }
            });
            if (T0 >= end) {
              const fast = S.mode === "race" ? "remover" : "warm";
              c.addRun({ k: S.mode, n: 1, w: info(S.guess).name, ok: S.guess === fast ? 1 : 0 });
              c.win({ race: S.mode, ok: S.guess === fast });
            }
          }
          clock.set(T0);
          lane.forEach((k, i) => {
            const m = left(mins[i], T0), flat = k === "flat" && S.mode === "dry", d = drop[i], col = S.mode === "race" ? DRY[k].c : HELP.alone.c;
            d.u.tint.value.set(col);
            d.u.R.value = (flat ? 0.92 : 0.56) * (c.narrow ? 0.82 : 1) * (m > 0.25 ? 1 : Math.sqrt(m / 0.25));
            d.u.h.value = (flat ? 0.11 : k === "oil" || k === "remover" ? 0.2 : 0.34) * (m > 0.25 ? 0.25 + m * 0.75 : 0.4375 * Math.sqrt(m / 0.25));
            d.u.wob.value = k === "fan" && S.mode === "dry" && p === "run" ? 0.8 : 0;
            d.tick(f);
            if (p === "run" && m > 0 && m < 1 && mins[i] < 99 && Math.random() < f * clamp(60 / mins[i], 1.5, 14)) fx.steam(d.o.position.x + (Math.random() - 0.5) * 0.5, 0.55, 0.2, 1, 0.5, 1.1, col, 0.3);
          });
          fan.tick(f, p === "run" || p === "pick");
          hot.tick(p === "run" ? 1 : 0.35);
        }
        if (c.hands.held?.key === "pip" && p === "fill") {
          S.hd = (S.hd || 0) + f;
          if (S.hd > 0.5) {
            S.hd = 0.12;
            give(1);
          }
        } else S.hd = 0;
        if (jetting()) {
          Dn = Math.min(Dn, 2.9);
          D += (Dn - D) * damp(5, f);
          const sx = stand.position.x;
          elephant.group.getWorldPosition(HAIR);
          const hs = elephant.group.scale.x;
          HAIR.y = 4.55 * hs;
          HAIR.z += 0.3;
          const B = balloon.g.position;
          let bx = sx + D, by = 3.65, bz = 0;
          if (p === "ask") {
            bx = sx + 2.75;
          }
          if (p === "rub" && !rub) {
            S.rk = (S.rk || 0) + (1 - (S.rk || 0)) * damp(5, f);
            bx = mix(sx + 2.75, HAIR.x + S.rx * 0.8, S.rk);
            by = mix(3.65, HAIR.y + 0.25 + S.ry, S.rk);
            bz = mix(0, HAIR.z + 0.3, S.rk);
            if (S.rs > 0.4 && Math.random() < f * 12 * S.rs) fx.spark(bx, by - 0.5, bz + 0.3, 2, 1.4, "#ffe680");
            if (S.rs > 0.4 && Math.random() < f * 9) c.sound.pop(260 + Math.random() * 120, 0.03, 0.7);
            S.rs *= Math.exp(-4 * f);
          } else S.rk = 0;
          if (rub) {
            rub += f;
            const k = clamp(rub / 0.5, 0, 1) * clamp((2 - rub) / 0.5, 0, 1), e2 = k * k * (3 - 2 * k);
            bx = mix(sx + 2.75, HAIR.x + Math.sin(rub * 22) * 0.35, e2);
            by = mix(3.65, HAIR.y, e2);
            bz = mix(0, HAIR.z, e2);
            if (k > 0.9) {
              q = Math.min(1, q + f * 1.2);
              if (Math.random() < f * 26) fx.spark(bx, by - 0.5, bz + 0.3, 2, 1.4, "#ffe680");
              if (Math.random() < f * 9) c.sound.pop(260 + Math.random() * 120, 0.03, 0.7);
            }
            if (rub > 2) {
              rub = 0;
              q = 1;
              D = Dn = 2.75;
              c.go("steer");
            }
          }
          B.set(bx, by, bz);
          balloon.g.rotation.z = Math.sin(t * 1.3) * 0.05 + (rub ? Math.sin(rub * 22) * 0.2 : 0);
          balloon.tick(q);
          if (p === "steer") {
            q = Math.max(0, q - f * 0.012);
            if (touches(D, q)) {
              q = 0;
              c.sound.crack?.(0.5);
              fx.flash?.(sx + D - 0.7, 3.6, 0);
              fx.spark(sx + D - 0.6, 3.6, 0.3, 40, 3, "#fff3a0");
              fx.splash(sx + D - 0.6, 3.6, 0.3, 30, 2.4);
              Dn = 2.75;
              c.go("zap");
            }
          }
          if (p === "zap" && S.t > 2.6) c.go("rub");
          const far = rub || p === "ask" || p === "rub" || p === "zap";
          const path = jet(far ? 9 : D, q, 44), e = path[path.length - 1];
          water.set(path, f);
          const ex = sx + e[0];
          let hit = -1;
          flowers.forEach((w, i) => {
            if (Math.abs(e[0] - SPOTS[i]) < 0.31) hit = i;
          });
          if (p === "steer" && hit >= 0 && wet[hit] < 1) {
            wet[hit] = Math.min(1, wet[hit] + f / 1.3);
            if (wet[hit] >= 1) {
              clear++;
              c.chord();
              fx.spark(sx + SPOTS[hit], 2, 0.3, 46, 2.6, HUE[hit]);
              c.refresh();
            }
          }
          flowers.forEach((w, i) => w.tick(f, wet[i], t + i));
          if (Math.random() < f * 40) fx.splash(ex, hit >= 0 ? 0.68 : 0.06, 0.1, 1, 1.3);
          if (hit >= 0 && Math.random() < f * 6) c.sound.pop(700 + Math.random() * 300, 0.012, 0.6);
          if (p === "steer" && clear === 3 && S.wonAt == null) S.wonAt = S.t;
          if (p !== "steer") S.wonAt = null;
          if (S.wonAt != null && S.t - S.wonAt > 1.4) {
            S.wonAt = null;
            c.addRun({ k: "jet", n: 3, w: "Flowers" });
            c.win({ jet: 1 });
          }
        }
        c.sound.hiss(jetting() && p !== "done" ? 0.015 : 0, 2600);
        bestN = bestN || 0;
        L0.set(jetting() ? stand.position.x : coinish() ? coin.g.position.x : plate.position.x, coinish() ? 1.8 : 2.2, 0);
        return { look: p === "done" ? null : L0, wow: p === "over" && S.t < 1.6 ? 0.8 : 0 };
      },
      over: (r) => r.coin ? r.kind === "water" ? `${r.count} drops on one coin!` : `Only ${r.count} drops with soap.` : r.duel ? `${team(r.win)} wins!` : r.race === "race" ? "Loose ones fly first. The oil is still there." : r.race ? "Warm wins!" : "All three flowers are open!",
      after: (r) => r.coin ? r.kind === "water" ? [["With soap", "soap"], ["One more drop", "duel"]] : [["One more drop", "duel"], ["Drying race", "race"]] : r.duel ? [["Play again", "duel"], ["Drying race", "race"]] : r.race === "race" ? [["Help the water", "dry"], ["Water the flowers", "jet"]] : r.race ? [["Water the flowers", "jet"], ["Drying race", "race"]] : [["Water the flowers again", "jet"], ["One more drop", "duel"]],
      next: [["Drying race", "Four drops, one clock", "race", "race"], ["Water the flowers", "Steer a jet with a balloon", "jet", "jet"], ["Why does water stand up?", "Molecules hold hands", "film"]],
      card: (r) => r.coin ? { n: r.count, unit: "", label: r.kind === "water" ? "drops of water on one coin" : "drops of soapy water on one coin", say: Math.abs(S.guess - LIQ[r.kind].max) < 4 ? "You guessed right." : `Your guess was ${S.guess > 30 ? "more" : S.guess}.`, bars: [{ name: "Water", v: r.kind === "water" ? r.count : 27, text: `${r.kind === "water" ? r.count : 27}`, fill: "#5fb8ff", main: r.kind === "water" }, { name: "Soapy water", v: r.kind === "soap" ? r.count : 12, text: r.kind === "soap" ? `${r.count}` : "?", fill: "#6fd6a0", main: r.kind === "soap", ...r.kind === "soap" ? {} : { v: 0 } }], ask: ASK[r.kind === "water" ? 0 : 1] } : r.duel ? { big: r.win ? "Orange team" : "Blue team", n: 0, unit: "", label: "wins the duel", say: `The coin could hold ${r.count} drops.`, bars: [{ name: "This time", v: r.count, text: `${r.count}`, fill: "#5fb8ff", main: true }], ask: ASK[asks++ % 2] } : r.race ? { big: r.race === "race" ? "Nail polish remover" : "Warm plate", n: 0, unit: "", label: r.race === "race" ? "was gone first" : "dried the water fastest", say: r.ok ? "You guessed right." : `Your guess was: ${info(S.guess).name}.`, bars: (r.race === "race" ? RK : HK).map((k) => {
        const o = (r.race === "race" ? DRY : HELP)[k];
        return { name: o.name, v: Math.min(60, o.min), text: o.min > 99 ? "days" : `${o.min} min`, fill: o.c, main: k === "remover" || k === "warm" };
      }), ask: ASK[2] } : { n: 3, unit: "", label: "flowers watered with a bent jet", say: S.right ? "You guessed right: it bends to the balloon." : "The jet bends to the balloon, not away.", bars: SPOTS.map((s, i) => ({ name: `Flower ${i + 1}`, v: s, text: `${Math.round(s * 10)} cm`, fill: HUE[i] })), ask: ASK[3] },
      stats: () => coinish() ? [[`${n}`, "drops on the coin"], [`${(LIQ[kind].high * Math.min(1, n / LIQ[kind].max)).toFixed(1)} mm`, "high"], [c.best(kind) == null ? "–" : `${c.best(kind)}`, "class record"]] : racing() ? [[`${Math.floor(T0)} min`, "on the clock"], [`${order.length} / 4`, "gone"], ["20 °C", "in the room"]] : [[`${Math.round(q * 100)} %`, "charge"], [`${Math.round(D * 10 - 7)} cm`, "balloon to jet"], [`${clear} / 3`, "flowers"]],
      chartEmpty: "Every coin and every race lands here.",
      row: (r) => r.k === "duel" ? [`Duel: ${r.w}`, `${r.n - 1}`, (r.n - 1) * 3, "#ff9a3c"] : r.k === "water" || r.k === "soap" ? [LIQ[r.k].name, `${r.n}`, r.n * 3, r.k === "water" ? "#5fb8ff" : "#6fd6a0"] : r.k === "jet" ? ["Flowers", "3 / 3", 100, "#ff7aa8"] : [r.k === "race" ? "Drying race" : "Help the water", r.w, r.ok ? 100 : 25, r.ok ? "#6fd6a0" : "#b9b4a4"],
      debug: { give, near, rubbing, max: () => max, D: () => D, q: () => q, lands: () => lands(D, q), wet, set: (v) => {
        Dn = D = v;
      } }
    };
  }
});
export {
  drops_lab_default as default
};
