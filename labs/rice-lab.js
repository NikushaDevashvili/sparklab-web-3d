// app/labs/rice-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp, calm, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";
import { makeBoard, makePiles, makeFlight, makeFlood, makeWorld, makeScoop, label as label2, pileR, TILE } from "../core/rice.js";

// app/core/doubling.js
import * as T from "three";
import { V, clamp, mix, ease } from "../core/util.js";
import { box } from "../core/kit.js";
import { label } from "../core/rice.js";
var GOLD = new T.Color("#ffc53a");
var PALE = new T.Color("#fff0cc");
var RED = new T.Color("#ff4a52");
var BLUE = new T.Color("#4aa3ff");
var POW = ["2⁰", "2¹", "2²", "2³", "2⁴", "2⁵"];
function createDoubleFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.9;
  s.add(stage.makeSky([0.13, 0.2, 0.34], 5));
  const sun = new T.DirectionalLight("#ffe9c8", 2.6);
  sun.position.set(-5, 8, 9);
  s.add(sun);
  const N = 140, U = 0.46, cubes = new T.InstancedMesh(box(0.94, 0.94, 0.94, 0.1), new T.MeshStandardMaterial({ roughness: 0.42 }), N), M = new T.Matrix4(), q = new T.Quaternion(), p = V(), z = V(), c = new T.Color();
  cubes.frustumCulled = false;
  s.add(cubes);
  for (let i = 0; i < N; i++) cubes.setColorAt(i, GOLD);
  const tags = Array.from({ length: 6 }, () => {
    const l = label(1.05, 256, 62);
    s.add(l);
    return l;
  }), sum = label(1, 768, 74), one = label(0.8, 512, 60);
  s.add(sum, one);
  const grid = (n2) => {
    const k = document.createElement("canvas");
    k.width = k.height = n2 > 20 ? 1024 : 512;
    const Z = k.width;
    const g = k.getContext("2d");
    g.fillStyle = "#ffc53a";
    g.fillRect(0, 0, Z, Z);
    g.strokeStyle = "#9a6410";
    g.lineWidth = n2 > 20 ? 1.4 : 5;
    g.beginPath();
    for (let i = 0; i <= n2; i++) {
      const a = i * Z / n2;
      g.moveTo(a, 0);
      g.lineTo(a, Z);
      g.moveTo(0, a);
      g.lineTo(Z, a);
    }
    g.stroke();
    const t = new T.CanvasTexture(k);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const big = [[0.42, 1, "1"], [1.7, 10, "1,024"], [4, 100, "1,048,576"]].map(([w, n2, name], i) => {
    const m = new T.Mesh(new T.BoxGeometry(w, w, w), new T.MeshStandardMaterial({ map: grid(n2), roughness: 0.5 })), t = label(1.05, 512, 60);
    m.rotation.y = -0.5;
    i ? t.say(["", "2¹⁰", "2²⁰"][i], name) : t.say(name);
    s.add(m, t);
    return { m, t, w, i };
  });
  const X = [-4.6, -3.1, -1.6, -0.1, 1.4, 3.3], bar = V(), fade = (v, d) => clamp(v / d, 0, 1);
  let mt = 0, n = 0;
  const put = (x, y, k, col, w = U, h = U, zz = 0) => {
    if (n >= N || k <= 1e-3) return;
    cubes.setMatrixAt(n, M.compose(p.set(x, y, zz), q, z.set(w * k, h * k, U * k)));
    cubes.setColorAt(n++, col);
  };
  const cell = (col, k, out) => {
    const w = col > 3 ? 2 : 1, wide = col > 4 ? 4 : w;
    return out.set(X[col] + (k % wide - (wide - 1) / 2) * U, -2.6 + (k / wide | 0) * U, 0);
  }, A = V(), B2 = V();
  const F = {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    end: film2.end,
    camera: cam,
    tip: "Press a column to see how many cubes it has.",
    pick(x, y, px) {
      if (mt >= film2.at[3]) return null;
      let best = null, d0 = 60;
      for (let i = 0; i < 6; i++) {
        const a = px(bar.set(X[i], -2.6 + 2 ** i / (i > 4 ? 4 : i > 3 ? 2 : 1) * U / 2, 0)), d = Math.abs(a[0] - x);
        if (d < d0) {
          d0 = d;
          best = { name: String(2 ** i), x: a[0], y: a[1] };
        }
      }
      return best;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt * 0.9;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const tall = cam.aspect < 0.85, D = 4.6 / Math.tan(Math.PI / 12) * Math.max(1, (tall ? mt < film2.at[3] ? 1.24 : 0.92 : 1.3) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0.15, D);
      cam.lookAt(0, -0.35, 0);
      n = 0;
      const [a1, a2, a3, a4, a5] = film2.at, cols = mt < a4, race = mt >= a5;
      tags.forEach((l) => {
        l.visible = false;
      });
      sum.visible = one.visible = false;
      for (const b of big) b.m.visible = b.t.visible = false;
      if (cols) {
        const st = ease(fade(mt - a2 - 0.4, 3.2));
        for (let c0 = 0; c0 < 6; c0++) {
          const from = c0 * 1.05, has = 2 ** c0, half = has / 2;
          for (let k = 0; k < has; k++) {
            if (mt < from) continue;
            cell(c0, k, A);
            if (c0) {
              const u = ease(fade(mt - from - 0.1 - (k >= half ? 0.25 : 0), 0.7));
              cell(c0 - 1, k % half, B2);
              A.lerpVectors(B2, A, u);
              A.y += Math.sin(u * Math.PI) * 0.9 * (k >= half ? 1 : 0.3);
              A.z = Math.sin(u * Math.PI) * 0.8;
            }
            let col = c0 % 2 ? PALE : GOLD;
            if (mt >= a2 && c0 < 5) {
              const j = has - 1 + k, u = ease(fade(st * 1.8 - (4 - c0) * 0.18, 0.9));
              B2.set(X[5] - 2.6 + (j % 4 - 1.5) * U, -2.6 + (j / 4 | 0) * U, 0);
              A.lerp(B2, u);
              A.z += Math.sin(u * Math.PI) * 1.4;
            }
            if (c0 === 5 && k === 31 && mt >= a3) col = c.copy(GOLD).lerp(RED, 0.5 + 0.5 * Math.sin(t * 5));
            put(A.x, A.y, 1, col);
          }
        }
        for (let i = 0; i < 6; i++) {
          const l = tags[i], on = mt > i * 1.05 + 0.6 && (mt < a2 || i === 5);
          l.visible = on;
          if (on) {
            l.position.set(X[i], -3.3, 0.4);
            mt >= a1 + 0.4 + i * 0.25 && mt < a2 ? l.say(POW[i], String(2 ** i)) : l.say(String(2 ** i));
          }
        }
        if (mt >= a1 && mt < a2) {
          sum.visible = mt > a1 + 2;
          sum.position.set(-1.2, 2.3, 0.5);
          sum.say("2 × 2 × 2 = 2³ = 8");
        }
        if (mt >= a2) {
          sum.visible = mt > a2 + 3.4;
          sum.position.set(X[5] - 3.6, 2.3, 0.5);
          sum.say("1 + 2 + 4 + 8 + 16 = 31");
        }
        if (mt >= a3) {
          one.visible = true;
          one.position.set(X[5] + 0.1, 1.75, 0.5);
          one.say("+ 1");
        }
      } else if (!race) {
        const u = mt - a4;
        for (const b of big) {
          const k = ease(fade(u - b.i * 2.4, 0.9));
          b.m.visible = b.t.visible = k > 0.02;
          const x = tall ? [-2.6, -1.3, 1.6][b.i] : [-4.6, -2.3, 2.3][b.i], w = b.w * (tall ? 0.8 : 1);
          b.m.scale.setScalar(k * (tall ? 0.8 : 1));
          b.m.position.set(x, -2.3 + w / 2 * k, 0);
          b.m.rotation.y = -0.5 + 0.12 * Math.sin(t * 0.5);
          b.t.position.set(x, -2.3 + w * 1.05 * k + 0.55, 0.6);
        }
      } else {
        const u = clamp((mt - a5) / 8.6 * 12.5, 0, 12.01), max = 2048, H = 5.4, gw = tall ? 0.56 : 0.8;
        for (let i = 0; i < 12; i++) {
          const g = ease(fade(u - i, 0.9));
          if (g <= 0) continue;
          const x = (i - 5.5) * gw, h1 = Math.max(0.05, (1 + 100 * i) / max * H), h2 = Math.max(0.05, 2 ** i / max * H), w = gw * 0.38;
          put(x - w * 0.55, -2.8 + h1 * g / 2, 1, BLUE, w, h1 * g);
          put(x + w * 0.55, -2.8 + h2 * g / 2, 1, GOLD, w, h2 * g);
        }
        tags[0].visible = tags[1].visible = true;
        tags[0].say("+ 100");
        tags[1].say("× 2");
        tags[0].position.set(-(tall ? 1.7 : 3.4), 0.6, 0.5);
        tags[1].position.set(-(tall ? 1.7 : 3.4), 1.6, 0.5);
        const L = u > 9.5;
        if (L) {
          one.visible = true;
          const i = 10;
          one.position.set((i - 5.5) * gw - (tall ? 0.6 : 1), -2.8 + 1024 / max * H + 0.75, 0.5);
          one.say("1,024 > 1,001");
        }
        if (tags[2]) {
          tags[2].visible = true;
          tags[2].position.set(0, -3.45, 0.5);
          tags[2].say(String(Math.max(1, Math.min(12, Math.ceil(u)))), "");
          tags[2].visible = false;
        }
      }
      cubes.count = n;
      cubes.instanceMatrix.needsUpdate = true;
      cubes.instanceColor.needsUpdate = true;
      for (const l of tags) if (race && l.visible) {
        const g = l === tags[0];
        l.material.color.set(g ? "#a9d3ff" : "#ffe09a");
      } else l.material.color.set("#ffffff");
    },
    draw() {
      stage.draw(s, cam);
    }
  };
  return F;
}

// app/labs/rice-lab.js
import { grains, total, count, exact, short, weight, coneR, litres, roomCm, pileM, metres, SLOPE } from "./rice-math.js";
import { sound } from "../core/sound.js";
var film = { create: createDoubleFilm, at: [7, 14, 22, 28.5, 37], end: 47, captions: [[0, "Every new square gets twice as much: two copies of the one before."], [7, "We multiply by 2 again and again. A small number counts how often: 2 × 2 × 2 = 2³ = 8."], [14, "Now stack the first five squares on top of each other: 1 + 2 + 4 + 8 + 16 = 31."], [22, "The next square alone has 32. That is always one more than all the squares before it together."], [28.5, "Ten doublings make about a thousand. Ten more make about a million."], [37, "Adding 100 each time climbs in a straight line. Doubling starts slowly, overtakes it on square 11 and shoots away."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>If something doubles again and again, it looks harmless for a long time and then becomes enormous. On square number n lie 2ⁿ⁻¹ grains, and on the whole board 2⁶⁴ − 1.</p></div>
<div><h3>The story</h3><p>A king wants to reward the inventor of chess. The inventor asks for one grain on the first square, two on the second, four on the third, and so on. The king laughs about such a small wish. The tale was <a href="https://en.wikipedia.org/wiki/Wheat_and_chessboard_problem">written down in 1256</a> by Ibn Khallikan, with wheat instead of rice.</p></div>
<div><h3>How the round works</h3><p>The class puts the first grains on the board by hand and says how many come next. Then every press of the red button fills one more square with twice as much. Before each big jump the class makes a guess. After half the board the classroom is full, and for the second half we look from far away.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Another rule.</b> At the end choose “Add 100 each time” or “Add 1 each time”. Which one would you offer the king?</li><li><b>Real rice.</b> Let the pupils count out the first eight squares with real rice on a real board. The first row is just one spoonful.</li><li><b>Fold paper.</b> Every fold doubles the layers. How often can you fold a sheet?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Which square is the first one with more than a million grains? (21)</li><li>Why is one square always worth more than all the squares before it together?</li><li>Phones have 64, 128, 256 or 512 GB of memory. Where on the board do you see these numbers?</li><li>What else doubles? Think of germs, of news that everybody tells to two friends, of a sheet of paper.</li></ul></div>
<div><h3>Where it fits</h3><p>Grade 6: write and work out powers (Common Core <a href="https://tasks.illustrativemathematics.org/content-standards/6/EE/A/1">6.EE.A.1</a>). “Rice on a Chessboard” is an activity in the Illustrative Mathematics course for grade 6, <a href="https://accessim.org/6-8/grade-6/unit-6/section-c/lesson-12?a=student">Meaning of Exponents</a>. For older classes: very large numbers, and growth by adding against growth by multiplying.</p></div>
<div><h3>What is real and what is simplified</h3><p>All counts are exact, down to the last grain. For weight and size we take 25 milligrams for a grain and 800 grams for a litre of rice; real kinds differ a little, so weights and heights are rounded. A poured pile has a slope of about 35 degrees. The classroom is 7 by 8 metres and 3 metres high. On the first squares the grains are drawn twice as long as real ones, so that everybody can see them, and from the second row on not every single grain is drawn. The numbers on the squares are short, as on a computer: 1 K means 1,024. The world grows about 563 million tonnes of rice a year (<a href="https://www.fao.org/worldfoodsituation/csdb/en">FAO</a>, 2025/26), so the full board would take more than 800 years. The height of Mount Kazbek is counted from the sea.</p></div>`;
var FULL = 32;
var LEARNED = ["Doubling means multiplying by 2. Three times in a row we write as 2³, and that is 8.", "Doubling starts slowly and then explodes.", "Every square holds one grain more than all the squares before it together."];
var ASK = [
  { q: "Water lilies double every day. After 30 days the pond is full. When was it half full?", right: "On day 29", wrong: ["On day 15", "On day 20"], why: "One day before the end it was half full, because the last doubling makes the other half." },
  { q: "Square 5 has 16 grains. How many lie on squares 1 to 4 together?", right: "15", wrong: ["16", "8"], why: "1 and 2 and 4 and 8 make 15. It is always one less than the next square." },
  { q: "Square 11 is ten doublings after the first grain. How many grains lie there?", right: "1,024", wrong: ["110", "20"], why: "Ten times 2 in a row, 2¹⁰, is 1,024. Adding would only bring you to 20 or so." }
];
var TELL = { 5: "Sixteen. Always double the square before!", 6: "Sixteen and sixteen make thirty-two.", 7: "Now it is hard to count them all.", 9: "The second row begins with 256 grains.", 10: "More than five hundred on one square.", 11: "More than a thousand grains on one square!", 12: "All together this is one good plate of rice.", 13: "The piles touch each other now.", 14: "The squares are getting too small.", 15: "All together one packet of rice from the shop.", 17: "Now the pile covers the board.", 18: "Double it again. Will the table be big enough?", 19: "Poor elephant! It sits in the rice.", 20: "All the rice weighs 26 kilos now, as much as a child of eight.", 21: "More than a million grains on one square.", 22: "Now it weighs more than a grown-up.", 23: "The table is nearly full.", 24: "419 kilos! As heavy as a horse.", 25: "It runs over the edge of the table.", 26: "As heavy as a big car.", 27: "The rice spreads over the classroom floor.", 28: "As heavy as a real elephant!", 29: "It is 30 centimetres deep in the whole classroom.", 30: "It is 60 centimetres deep. Your knees are gone.", 31: "It is 1.2 metres deep. Up to your chest!", 33: "One more square, and twice as much again.", 34: "The pile is higher than a house with two floors.", 36: "Ten metres high now.", 37: "The rice is higher than the school.", 40: "25 metres high, twice as high as the school.", 41: "Now we look from much further away.", 42: "The school has disappeared under the rice.", 44: "Every three squares the pile gets twice as high.", 48: "Higher than the Great Pyramid!", 49: "Even further away. Look how small the pyramid is.", 51: "Higher than the TV tower of Tbilisi!", 56: "Higher than the tallest building in the world!", 57: "Now only a mountain is big enough to compare.", 60: "Four squares to go. The mountain is still much higher.", 63: "Higher than Mount Kazbek. And one square is left!" };
var rice_lab_default = {
  id: "rice",
  title: "Rice on a chessboard",
  blurb: "One grain, then always double. Will it fit into the classroom?",
  topic: "Powers",
  subject: "Maths",
  thumb: "assets/rice.jpg",
  mood: true,
  wide: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "hand", n: 0, t: 0, joy: 0, bet: [], run: false, wait: 0, over: false, rule: "double", shake: 0, told: 0, deep: 0 };
    let runs = store.get("rice", []), cleared = null, res = null, times = 0, narrow = false, busy = 0, table = "";
    if (!Array.isArray(runs)) runs = [];
    const board = makeBoard(), piles = makePiles(board), air = makeFlight(group), flood = makeFlood(group), world = makeWorld(), party = createParty(group), sign = label2(0.92), P = V2(), Qv = V2(), look = V2(0, 3, 0), put = { x: 0, z: 0, top: 1, r: 1.6, ring: 0.5, bottom: () => put.top - 0.1 };
    group.add(board.group, world.group, sign);
    world.group.visible = false;
    let bx = 0, by = 0, bz = 0, bs = 1, far = 0;
    const spot = { near: [0, 0, 0, 1, 0.3], far: [0, 0, 0, 0.5, 0.5] };
    const inFar = () => S.phase === "far" || S.phase === "done", auto = () => S.phase === "rule", big = (n) => S.rule === "double" && n > 16, wide = () => coneR(litres(total(S.n)));
    const aimAt = () => {
      board.group.updateMatrixWorld(true);
      board.world(clamp2(S.n, 0, 63), P);
      put.x = P.x;
      put.z = P.z;
      put.top = P.y + 0.35;
    };
    const hands = createHands({ stage, elephant, group, rules: { depth: 1, say: (s) => ui.note(s, 4), targets: () => [put], refuse: () => "", can: () => S.phase === "hand" && !busy && S.n < 3, loud: () => true, flow(i, t, dt) {
      i.time += dt;
      if (i.time < 0.25) return false;
      drop();
      return true;
    }, next: () => S.phase === "hand" && !busy && S.n < 3 ? { key: "scoop", to: put } : null } }), items = hands.items, scoop = makeScoop();
    hands.add("scoop", scoop, { kind: "pour", name: "1 grain", tilt: 1.5, grip: 1.3, stream: { off: true } });
    const few = () => {
      S.few = S.n;
      const k = [1, 2, 4][S.n] || 1;
      scoop.userData.few.count = k;
      items.scoop.name = k > 1 ? `${k} grains` : "1 grain";
    };
    const note = (n) => sound.note(262 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][(n - 1) % 8] / 12), 0.11, 0.9);
    function drop() {
      const n = ++S.n, g = Number(grains(n));
      items.scoop.pos.y += 0.01;
      const s = items.scoop.pos.clone();
      fill(n, g, (i, p) => p.set(s.x + (i % 3 - 1) * 0.12, s.y + 0.1, s.z));
      S.t = 0;
      refresh();
    }
    function fill(n, k, from) {
      const i = n - 1;
      busy = 0.5;
      piles.set(i, grains(n, S.rule));
      hold = i;
      piles.have[i] = 0n;
      board.group.updateMatrixWorld(true);
      const R = Math.max(0.12, pileR(grains(n, S.rule)));
      air.hop(k, from, (j, p) => {
        piles.have[i] = grains(n, S.rule);
        piles.spot(i, j, Number(grains(n, S.rule)) > 16 ? 64 : k);
        piles.have[i] = 0n;
        board.top.localToWorld(p);
        if (R > 0.6) p.y += Math.random() * 0.2;
      }, { secs: calm ? 0.01 : S.run ? 0.3 : 0.5, size: 0.17 * bs, high: 1.1 });
      landing = { i, n };
    }
    let hold = -1, landing = null;
    function landed() {
      const { i, n } = landing;
      landing = null;
      hold = -1;
      piles.set(i, grains(n, S.rule));
      board.write(i, short(grains(n, S.rule)));
      note(n);
      aimAt();
      after();
    }
    function double() {
      if (landing) landed();
      if (S.n >= 64 || !["go", "far", "rule"].includes(S.phase)) return;
      const n = ++S.n;
      S.t = 0;
      ui.note("");
      sound.wake?.();
      if (S.phase === "rule" || n <= 16) {
        const g = grains(n, S.rule), k = Math.min(Number(g), 120), was = n - 2;
        board.group.updateMatrixWorld(true);
        fill(n, k, (j, p) => {
          if (was < 0) p.set(0, 3, 0);
          else {
            piles.spot(was, S.rule === "double" ? j >> 1 : j, S.rule === "double" ? Math.max(1, k >> 1) : k);
            board.top.localToWorld(p);
          }
        });
      } else {
        board.write(n - 1, short(grains(n)));
        note(n);
        busy = 0.34;
        if (n <= FULL) {
          if (n === 17) {
            piles.show(false);
          }
          const L = roomCm(n) / 10 - 7.5;
          flood.r = n >= 31 ? flood.r : wide();
          flood.level = n < 29 ? -9 : Math.min(L, 13);
          S.pour = calm ? 0 : S.run ? 0.5 : 0.9;
        } else {
          world.n = n;
          world.end = Math.ceil(n / 8) * 8;
          if (n % 8 === 1) busy = 1;
        }
        after();
      }
      refresh();
    }
    function after() {
      const n = S.n;
      if (S.phase === "rule") {
        if (n === 64) {
          S.run = false;
          go("ruled");
          S.joy = 1;
        }
        refresh();
        return;
      }
      if (S.phase === "ask") {
        go("go");
        return;
      }
      if (S.phase === "go") {
        if (n === 8) {
          S.run = false;
          go("two");
        } else if (n === 16 && S.bet[1] !== void 0) {
          S.run = false;
          ui.note((S.bet[1] === 2 ? "You guessed it! " : "Surprise! ") + "Two rows are 65,535 grains, a big two-litre bottle full.", 6);
        } else if (n === FULL) {
          S.run = false;
          go("full");
          S.joy = 2;
          [0, 5, 9].forEach((k, i) => setTimeout(() => sound.note(196 * 2 ** (k / 12), 0.13, 0.7), 500 + i * 140));
        } else if (n % 8 === 0) S.run = false;
      } else if (S.phase === "far") {
        if (n === 64) {
          S.run = false;
          S.t = 0;
        } else if (n % 8 === 0) S.run = false;
      }
      refresh();
    }
    const go = (p) => {
      S.phase = p;
      S.t = 0;
      lay();
      refresh();
    }, guess = (k, v) => () => {
      S.bet[k] = v;
      sound.pop(520, 0.08, 1.3);
      if (k === 0) {
        ui.note(v === 1 ? "Right: two times 4 is 8." : "Not quite. Each square gets twice as much, and two times 4 is 8.", 5);
        S.phase = "go";
        double();
      } else if (k === 1) go("go");
      else {
        ui.note(v === 2 ? "Right! Every new square brings more than all the rice before." : "Much more! Every new square brings more than all the rice before.", 6);
        start();
      }
    };
    function start() {
      flood.r = 0;
      flood.level = -9;
      air.stop();
      S.pour = 0;
      world.n = 32;
      world.end = 40;
      world.jump();
      go("far");
      home();
    }
    function begin(rule = "double") {
      Object.assign(S, { phase: "hand", n: 0, t: 0, bet: [], run: false, wait: 0, rule, pour: 0 });
      landing = null;
      hold = -1;
      busy = 0;
      res = null;
      piles.clear();
      piles.show(true);
      board.clear();
      air.stop();
      flood.r = 0;
      flood.level = -9;
      flood.now();
      party.clear();
      ui.note("");
      far = 0;
      seat();
      few();
      if (rule !== "double") {
        S.phase = "rule";
        S.run = true;
        S.wait = 0.5;
      }
      lay();
      home();
      aimAt();
      refresh();
    }
    function finish() {
      S.phase = "done";
      S.joy = 3;
      const right = [S.bet[0] === 1, S.bet[1] === 2, S.bet[2] === 2], asked = S.bet.filter((b) => b !== void 0).length;
      res = { id: ++times, say: `A mountain of rice, ${metres(Math.round(pileM(64) / 100) * 100)} high. The whole world would have to grow rice for 800 years!` };
      runs = [...runs, { r: right.filter(Boolean).length, n: asked }].slice(-30);
      cleared = null;
      store.set("rice", runs);
      party.burst(world.group.position.x, 5, 2, 150, ["#fff3d6", "#ffc93d", "#ffffff", "#e01327"]);
      [0, 4, 7, 12].forEach((k, i) => setTimeout(() => sound.note(523 * 2 ** (k / 12), 0.13, 1.2), i * 120));
      lay();
      refresh();
    }
    const seat = () => {
      const e = far * far * (3 - 2 * far), a = spot.near, b = spot.far, v = (i) => mix2(a[i], b[i], e);
      bs = v(3);
      board.group.position.set(v(0), v(1), v(2));
      board.group.rotation.x = v(4);
      board.group.scale.setScalar(bs);
    };
    const bar = (name, g, text, fill2, main) => ({ name, v: Number(g), text, fill: fill2, main }), rowEnd = (n) => Math.ceil((n + 1) / 8) * 8;
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["scoop"],
      extraKeys: [],
      keyName: () => "Put the grains on the next square",
      layout(n) {
        narrow = n;
        spot.near = n ? [0, 2, -0.8, 0.92, 0.48] : [0.3, 1.95, -0.4, 1, 0.48];
        spot.far = n ? [-2, 5.4, -4.6, 0.44, 1.05] : [-2.75, 3.1, -5.2, 0.58, 1.05];
        world.group.position.set(n ? 0 : 3.1, 0, n ? 0.6 : -0.2);
        world.group.scale.setScalar(n ? 0.78 : 0.86);
        flood.x = n ? 0 : 0.3;
        flood.z = -0.3;
        flood.up = spot.near[1] + 0.1;
        flood.tilt = spot.near[4];
        hands.layout({ scoop: n ? [1.6, 4.6] : [5.2, 1.9] });
        elephant.brush.visible = false;
        elephant.group.scale.setScalar(n ? 0.5 : 0.82);
        home();
        flood.now();
        seat();
        few();
        aimAt();
        lay(true);
      },
      leave() {
        elephant.brush.visible = true;
        elephant.group.scale.setScalar(1);
        elephant.group.position.y = 0;
        elephant.group.rotation.x = 0;
        sound.hiss(0, 900);
        S.over = S.n > 0;
      },
      frame: (n) => ({ tall: n ? 11 : 8.6, wide: n ? 8.4 : 16.5, lift: n ? 4 : 3.4, z: n ? 0.4 : -0.2, ph: n ? 0.36 : 0.36 }),
      tick(dt, t) {
        const f = Math.min(dt, 0.05);
        if (S.over) {
          S.over = false;
          begin();
        }
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        busy = Math.max(0, busy - f);
        if (S.phase === "hand" && !landing && S.t > 0.4) {
          if (S.n === 3) {
            if (S.t > 0.8) go("ask");
          } else if (S.few !== S.n) {
            few();
            refresh();
          }
        }
        if (S.phase === "far" && S.n === 64 && S.t > 1.6) finish();
        air.tick(f);
        if (landing && !air.on) landed();
        piles.tick(stage.quality > 1);
        if (S.run) {
          S.wait -= f;
          if (S.wait <= 0 && !landing && busy <= 0) {
            S.wait = auto() ? 0.02 : 0.16;
            double();
          }
        }
        const moving = flood.tick(f);
        if (S.pour > 0) {
          S.pour -= f;
          const R = Math.min(flood.nowR + 0.3, 7.5), lv = flood.nowLevel > -1;
          air.rain(stage.quality > 1 ? 130 : 240, (a, b, p) => {
            const q = a * 6.283, r = lv ? 0 : Math.sqrt(b) * R * 0.8;
            p.set(lv ? (a - 0.5) * 17 : flood.x + Math.cos(q) * r, 0, lv ? (b - 0.5) * 12 : flood.z + Math.min(5, Math.sin(q) * r));
            p.y = flood.high(p.x, p.z);
          });
          if (S.pour <= 0) air.stop();
        }
        sound.hiss(S.pour > 0 ? 0.1 : moving && inFar() ? 0.08 : 0, 1500);
        const want = S.phase === "far" || S.phase === "done" ? 1 : 0;
        if (far !== want) {
          far = calm ? want : clamp2(far + f * (want ? 1.5 : 4), 0, 1);
          seat();
        }
        world.group.visible = far > 0.35 && flood.nowLevel < -1;
        if (world.group.visible) world.tick(f);
        if (want && piles.grain.visible) piles.show(false);
        const E = elephant.group, stuck = S.phase === "full" || S.phase === "three";
        if (stuck !== S.stuck) {
          S.stuck = stuck;
          if (!stuck) home();
        }
        if (stuck && flood.nowLevel > 9) {
          E.position.set(stage.view.x || 0, stage.view.y + (narrow ? -0.6 : -0.1), 8.7 - 1.16 * E.scale.x);
          E.rotation.y = 0;
          E.rotation.x = 0.05 * Math.sin(t * 1.3);
        } else {
          E.rotation.x = 0;
          const h = Math.max(0, flood.high(E.position.x, E.position.z) - 0.25);
          E.position.y += (h - E.position.y) * damp(7, f);
        }
        board.mark(!inFar() && S.n < 64 && !big(S.n + 1) && !landing && S.phase !== "full" && S.phase !== "three" && S.phase !== "ruled" ? S.n : inFar() && S.n < 64 ? S.n : -1, t);
        {
          const u = stage.vh / (stage.view.r * 0.48), k = clamp2(36 / (0.92 * u), 1, 2.6), w = clamp2(44 / (0.95 * world.group.scale.x * u), 1, 1.6);
          if (Math.abs(k - (S.big || 0)) > 0.04) {
            S.big = k;
            sign.scale.set(0.92 * k * 512 / 176, 0.92 * k, 1);
            world.words(w);
          }
        }
        const show = S.n > 0 && !landing && !inFar() && !stuck && S.phase !== "three" && (S.phase !== "hand" || S.n > 0);
        sign.visible = show;
        if (show) {
          sign.say(count(grains(S.n, S.rule)));
          if (big(S.n)) P.set(flood.x, Math.max(flood.nowLevel, Math.min(6.3, flood.nowR * SLOPE) + flood.up * (1 - clamp2((flood.nowR - 3.6) / 4, 0, 1))) + 0.8, flood.z);
          else {
            board.world(S.n - 1, P);
            P.y += 0.62 + Math.min(1.6, pileR(grains(S.n, S.rule)) * SLOPE);
          }
          P.x = clamp2(P.x, -5.5, 5.5);
          {
            const [, y] = stage.toPixels(Qv.copy(P)), top = stage.narrow ? 150 : stage.vh < 480 ? 74 : 96;
            if (y < top) P.y -= (top - y) * (stage.view.r * 0.48 / stage.vh);
          }
          if (S.signed !== S.n) {
            S.signed = S.n;
            sign.position.copy(P);
          }
          sign.position.lerp(P, damp(10, f));
        }
        if (S.phase === "hand" && !busy) {
          aimAt();
        }
        const H = hands.held || hands.busy;
        if (H) look.copy(H.pos).setY(H.pos.y + 1);
        else if (S.phase === "hand" || S.phase === "ask" || stuck) look.copy(stage.camera.position);
        else if (inFar()) look.set(world.group.position.x, 2.5, 1);
        else look.set(flood.x, 2, 0);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : S.pour > 0 ? 0.7 : 0, look, quiet: !!landing || S.run };
      },
      hint() {
        const p = S.phase, n = S.n;
        if (p === "done") return res.say;
        if (p === "hand") return n === 0 ? "Put one grain of rice on the first square." : n === 1 ? "The next square gets double: two grains." : "Double again: four grains.";
        if (p === "ask") return "1, 2, 4… How many grains come next?";
        if (p === "two") return "The first row is 255 grains, one spoonful. How much will two rows be?";
        if (p === "full") return "Full to the ceiling! And only half of the board is done.";
        if (p === "three") return "Half the board filled a classroom. How much will the whole board fill?";
        if (p === "rule") return S.rule === "one" ? "Now we only add one grain each time." : "Now we add 100 grains each time.";
        if (p === "ruled") return S.rule === "one" ? `The whole board: ${exact(total(64, "one"))} grains. That fits into an egg cup!` : `The whole board: ${exact(total(64, "hundred"))} grains. That is just one bucket of rice.`;
        if (p === "far" && n === 32) return "Here is all the rice so far, next to a school. Double it!";
        if (n === 4) return "Now you double it. Press the red button!";
        if (n === 8 || n === 16) return "Next row! Will it still fit on the board?";
        return TELL[n] || TELL[n - 1] || TELL[n - 2] || "And twice as much again!";
      },
      buttons() {
        const p = S.phase, b = (label3, go2, main) => ({ label: label3, go: go2, main });
        if (p === "done") return [b("Play again", () => begin()), b("Show the result", () => ui.ending.reopen(), true)];
        if (p === "ask") return ["6", "8", "10"].map((l, i) => b(l + " grains", guess(0, i)));
        if (p === "two") return ["Two spoonfuls", "One cup", "A two-litre bottle"].map((l, i) => b(l, guess(1, i)));
        if (p === "three") return ["Two classrooms", "The whole school", "4 billion classrooms"].map((l, i) => b(l, guess(2, i)));
        if (p === "full") return [b("And the whole board?", () => go("three"), true)];
        if (p === "ruled") return [b(S.rule === "one" ? "Add 100 each time" : "Add 1 each time", () => begin(S.rule === "one" ? "hundred" : "one")), b("Double each time", () => begin(), true)];
        if (p === "go" || p === "far") {
          if (S.n >= 64) return [];
          return S.run ? [b("Stop", () => {
            S.run = false;
            refresh();
          })] : [b("Finish the row", () => {
            S.run = true;
            S.wait = 0;
            refresh();
          }), b("Double it", () => double(), true)];
        }
        return [];
      },
      step() {
        const p = S.phase, n = S.n;
        if (p === "done" || p === "rule" || p === "ruled") return null;
        return [p === "hand" || p === "ask" ? 1 : p === "two" ? 3 : p === "full" || p === "three" ? 4 : p === "far" ? 5 : n < 8 ? 2 : n < 16 ? 3 : 4, 5];
      },
      restart: () => S.n > 0 && !S.run && (S.phase === "hand" || S.phase === "go" && S.n === 16) ? () => begin() : null,
      finish() {
        if (S.phase !== "done" || !res) return null;
        return { id: res.id, n: 18, big: "18 quintillion", unit: "grains", label: exact(total(64)) + " grains", say: res.say, bars: [bar("Add 1 each time", total(64, "one"), exact(total(64, "one")), "#8fc7ff"), bar("Add 100 each time", total(64, "hundred"), exact(total(64, "hundred")), "#7be0a4"), bar("Double each time", total(64), "18 quintillion", "#ffc93d", true)], ask: ASK[(res.id - 1) % ASK.length], learned: LEARNED, next: [{ title: "Add 100 instead", blurb: "Another rule for the king. How much rice is it?", thumb: "assets/rice-hundred.jpg", go: () => begin("hundred") }, { title: "Why so much?", blurb: "See how doubling overtakes everything", thumb: "assets/rice-film.jpg", go: () => ui.film() }, { title: "Water squares", blurb: "Two squares of water. Will they fill the third one?", thumb: "assets/squares.jpg", go: () => {
          location.hash = "squares";
        } }] };
      },
      done: () => ["ask", "two", "three"].includes(S.phase) ? "What do you think? Press one of the answers." : "Nothing to do yet. Just watch.",
      cheer() {
        S.joy = 1.6;
        party.burst(-3, 5, 1, 50);
      },
      stats: () => [[`${S.n} / 64`, "squares filled"], [S.n ? count(grains(S.n, S.rule)) : "0", "grains on this square"], [S.n ? weight(total(S.n, S.rule)) : "0 g", "all the rice so far"]],
      chart: {
        empty: "Every finished board is listed here.",
        count: () => runs.length,
        canUndo: () => !!cleared,
        clear() {
          if (cleared) {
            runs = cleared;
            cleared = null;
          } else {
            cleared = runs;
            runs = [];
          }
          store.set("rice", runs);
        },
        html() {
          if (!runs.length) return "";
          const L = [[8, "one spoonful"], [16, "a two-litre bottle"], [24, "as heavy as a horse"], [32, "a full classroom"], [40, "higher than the school"], [48, "higher than the Great Pyramid"], [56, "higher than the tallest building"], [64, "higher than Mount Kazbek"]], a = runs.reduce((s, r) => s + (+r.r || 0), 0), b = runs.reduce((s, r) => s + (+r.n || 0), 0);
          return `<li><div class="t"><span>Finished boards</span><b>${runs.length}</b></div></li>` + (b ? `<li><div class="t"><span>Right guesses</span><b>${a} / ${b}</b></div></li>` : "") + L.map(([n, w]) => `<li><div class="t"><span>${w}</span><b>${n / 8} / 8</b></div><div class="bar"><i style="width:${n / 64 * 100}%;background:#ffc93d"></i></div></li>`).join("");
        }
      },
      debug: { S, begin, double, finish, start, world, flood, piles, board, jump(n) {
        while (S.n < n) {
          S.run = false;
          if (S.phase === "hand" || S.phase === "ask" || S.phase === "two") S.phase = "go";
          if (S.phase === "full" || S.phase === "three") start();
          double();
          if (landing) landed();
        }
      } }
    };
    function home() {
      const E = elephant.group;
      elephant.place(...narrow ? inFar() ? [2.7, 5.2, -0.35] : [-2.6, 4, 0.35] : [-5.7, 0.9, 0.5]);
      E.rotation.x = 0;
    }
    function lay(now) {
      const k = S.phase === "hand" ? ["scoop"] : [], id = k.join();
      if (id === table && !now) return;
      table = id;
      hands.only(k, now);
      refresh();
    }
    few();
    return lab;
  }
};
export {
  rice_lab_default as default
};
