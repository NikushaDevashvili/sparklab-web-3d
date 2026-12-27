// app/labs/rainbow-lab.js
import { lang } from "../core/i18n.js";
import * as T from "three";
import { V, clamp, mix, damp, ease, store } from "../core/util.js";
import { mesh, paint, box, liquid, vessel, column, makeReagentBottle, makeBeaker, makeLemon, makeCabbage, makeJug, makeIceBox, makeScale, makeStar, makeGoggles, print, write, CREAM, INK } from "../core/kit.js";
import { createHands } from "../core/hands.js";
import { foamSkin, puffs, flecks } from "../core/fx.js";
import { Foam } from "../core/foam.js";
import { sound } from "../core/sound.js";
import { water } from "../core/molecules.js";
import { gone } from "./foam-chem.js";

// app/labs/rainbow-chem.js
var DOSES = {
  lemon: { cit: 15 },
  vinegar: { ac: 42 },
  soda: { c: 6.6 },
  baking: { na: 60, c: 60 },
  powder: { na: 20, c: 10 },
  lye: { na: 30 }
};
var K = (p) => 10 ** (3 - p);
var carbon = (h) => {
  const a = K(6.35), b = K(10.33), d = h * h + a * h + a * b;
  return [h * h / d, a * h / d, a * b / d];
};
function solve({ na = 0, ac = 0, cit = 0, c = 0 }) {
  let lo = 0, hi = 14;
  for (let i = 0; i < 46; i++) {
    const pH = (lo + hi) / 2, h = 10 ** (3 - pH), oh = 10 ** (pH - 11), k1 = K(3.13), k2 = K(4.76), k3 = K(6.4), d = h ** 3 + k1 * h * h + k1 * k2 * h + k1 * k2 * k3, q = carbon(h);
    const charge = na + h - oh - ac * K(4.76) / (h + K(4.76)) - cit * (k1 * h * h + 2 * k1 * k2 * h + 3 * k1 * k2 * k3) / d - c * (q[1] + 2 * q[2]);
    if (charge > 0) lo = pH;
    else hi = pH;
  }
  return (lo + hi) / 2;
}
var co2 = (mix2, pH) => (mix2.c || 0) * carbon(10 ** (3 - pH))[0];
var FULL = 33;
var STOPS = [[0, 208, 14, 38], [2.6, 220, 20, 48], [3.2, 236, 52, 128], [4, 214, 58, 150], [4.8, 164, 48, 160], [6, 118, 46, 166], [7, 92, 50, 172], [7.7, 58, 62, 182], [8.4, 34, 78, 196], [9.3, 20, 118, 184], [10, 14, 138, 138], [11, 26, 154, 78], [11.7, 92, 176, 44], [12.3, 226, 196, 28], [14, 236, 204, 40]];
function colour(pH) {
  let i = 0;
  while (i < STOPS.length - 2 && STOPS[i + 1][0] < pH) i++;
  const a = STOPS[i], b = STOPS[i + 1], t = Math.max(0, Math.min(1, (pH - a[0]) / (b[0] - a[0])));
  return "#" + [1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * t).toString(16).padStart(2, "0")).join("");
}
var BANDS = [["red", -1, 2.85, 2.4], ["pink", 2.85, 4.2, 3.2], ["purple", 4.2, 7.5, 6.6], ["blue", 7.5, 9.5, 8.4], ["green", 10.3, 11.9, 11], ["yellow", 12.1, 15, 12.5]];
var bandOf = (pH) => BANDS.find((b) => pH >= b[1] && pH < b[2])?.[0] || null;

// app/labs/rainbow-lab.js
var GLASS = vessel({ name: "Glass", top: 2.55, out: [[0, 0.1], [0.47, 0.1, 0.08]], inn: [[0.43, 0.28], [0.44, 2.35], [0.47, 2.55]] });
var BASE = 0.46;
var WATER = 0.74;
var GAP = 1.42;
var swatch = Object.fromEntries(BANDS.map((b) => [b[0], colour(b[3])]));
var FACT = { lemon: "Lemon juice", vinegar: "Vinegar", soda: "Sparkling water", baking: "Baking soda", powder: "Washing powder", lye: "Sodium hydroxide" };
var film = (() => {
  const h3 = (x, y) => [[x, y, 0], [x - 0.6, y + 0.42, 0.1], [x + 0.6, y + 0.42, 0.1], [x + 0.1, y - 0.72, 0.1]], oh = (x, y) => [[x, y, 0], [x + 0.62, y + 0.36, 0.1]], A = h3(-9, 2.2), B = h3(-1.9, 1.1), C = oh(9, -0.6), D = oh(1, 0.2), w1 = water(-1.9, 1.1), w2 = water(1, 0.2), e1 = water(-9, 3.4), e2 = water(9, -2.4);
  return {
    atoms: ["O", "H", "H", "H", "O", "H"],
    extras: "H2O",
    badges: [[0, "+", 0, 5.6], [4, "−", 0, 5.6]],
    keys: [[0, [...A, ...C]], [3.4, [...B, ...D]], [4.8, [...B, ...D]], [6.2, [w1.o, w1.h[0], w1.h[1], w2.h[0], w2.o, w2.h[1]]], [8.6, [w1.o, w1.h[0], w1.h[1], w2.h[0], w2.o, w2.h[1]]], [12, [e1.o, e1.h[0], e1.h[1], e2.h[0], e2.o, e2.h[1]]]],
    bonds: [[0, 1, 0, 99], [0, 2, 0, 99], [0, 3, 0, 5.3], [4, 3, 5.5, 99], [4, 5, 0, 99]],
    captions: [[0, "On the left, with a plus: water with one hydrogen too many. That is an acid.", void 0, [0, 1, 2, 3]], [1.8, "On the right, with a minus: water with one hydrogen missing. That is a base.", void 0, [4, 5]], [3.4, "They meet, and the spare hydrogen hops across.", void 0, [3]], [6.6, "Now there are two ordinary waters, H₂O. Neither is an acid or a base.", 8.4], [8.4, "This is called neutralising. It is why mixing an acid with a base brings the purple back.", 9.6]]
  };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>Red cabbage juice contains a natural dye that changes colour with pH, so it shows whether something is an acid, a base or in between.</p></div>
<div><h3>How the round works</h3><p>Pour cabbage juice into six glasses of water, then match each glass to the colour on its label by adding kitchen liquids. The order changes every round. The juice is already purple, so one glass is a gift. Press a glass to rinse and refill it. The class chart records how many pours it took.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Acid or base?</b> Before each pour, vote: will it move towards red or towards green? Then check the pH board.</li><li><b>Cancel it out.</b> Turn a glass red, then bring it back to purple. What did you need?</li><li><b>Dry ice finale.</b> Drop dry ice into the yellow glass and name the colours as they pass.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Which kitchen liquids are acids? What do they have in common?</li><li>Why does vinegar fizz with baking soda but not with sodium hydroxide?</li><li>The fog falls down, not up. What does that tell you?</li><li>Dry ice is carbon dioxide. What might extra carbon dioxide in the air do to the sea?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>The cabbage, lemon, vinegar, baking soda and sparkling water part suits students, with eye protection. Washing powder irritates skin and eyes. Sodium hydroxide is corrosive and dry ice, at −78 °C, burns skin: both are for a trained adult, with goggles and insulated gloves for the ice, in a well-aired room. Never put dry ice in a closed container. Don’t taste anything, and never mix cleaning products.</p></div>
<div><h3>Where it fits</h3><p>Grades 6 to 8 properties and reactions (NGSS MS-PS1-2). It follows three lessons of the American Chemical Society’s Middle School Chemistry: <a href="https://www.acs.org/middleschoolchemistry/lessonplans/chapter6/lesson8.html">6.8, pH and color change</a>, <a href="https://www.acs.org/content/dam/acsorg/msc/downloads/chapter-6/lesson-9/ch6-l9-lesson-plan.pdf">6.9, neutralizing acids and bases</a> and <a href="https://www.acs.org/middleschoolchemistry/lessonplans/chapter6/lesson10.html">6.10, carbon dioxide can make a solution acidic</a>. The Royal Society of Chemistry has the <a href="https://edu.rsc.org/experiments/making-a-ph-indicator-using-red-cabbage/422.article">cabbage practical</a> and the <a href="https://edu.rsc.org/experiments/indicators-and-dry-ice-demonstration/703.article">dry ice demonstration</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>pH is calculated from the amounts of acid, base and carbon dioxide in each glass. Amounts are typical values, not measurements. Real cabbage colours vary with the cabbage and how strong the juice is, and very strong bases slowly bleach the dye. The dry ice colour change is sped up.</p></div>`;
var rainbow_lab_default = {
  id: "rainbow",
  title: "Cabbage rainbow",
  blurb: "Turn purple juice every colour, then drop in dry ice.",
  topic: "Acids and bases",
  thumb: "assets/rainbow.jpg",
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { won: false, pours: 0, order: [], iced: false, clearing: 0 }, items = () => hands.items;
    let runs = store.get("rainbows", []), cleared = null, joy = 0, clock = 0, last = null;
    if (!Array.isArray(runs)) runs = [];
    const rack = new T.Group();
    group.add(rack);
    const wood = paint("#b9814c", { roughness: 0.48, clearcoat: 0.2 });
    mesh(box(8.7, BASE, 1.7, 0.08), wood, 0, BASE / 2, 0, rack);
    const board = makeScale(colour);
    group.add(board);
    const crate = makeIceBox();
    group.add(crate);
    const cabbage = makeCabbage();
    group.add(cabbage);
    const tags = {};
    for (const b of BANDS) tags[b[0]] = print(300, 78, (c, w, h) => {
      c.fillStyle = CREAM;
      c.beginPath();
      c.roundRect(0, 0, w, h, 22);
      c.fill();
      c.fillStyle = swatch[b[0]];
      c.beginPath();
      c.arc(42, h / 2, 27, 0, 7);
      c.fill();
      c.textBaseline = "middle";
      write(c, b[0], 84, h / 2 + 4, lang.id === "en" ? 52 : 42, INK, 210);
    });
    const G = Array.from({ length: 6 }, (_, i) => {
      const g = new T.Group(), x = (i - 2.5) * GAP;
      g.position.set(x, BASE, 0);
      group.add(g);
      g.add(GLASS.model());
      const mat = liquid("#eaf6fa", 0.02), liq = column(mat, () => GLASS, g), tag = mesh(new T.PlaneGeometry(1.3, 0.338), new T.MeshPhysicalMaterial({ transparent: true, roughness: 0.6 }), x, BASE / 2, 0.856, group);
      tag.castShadow = false;
      const star = makeStar(0.26);
      star.position.set(x, BASE + 0.18, 0.98);
      group.add(star);
      const q = { i, x, g, mat, liq, tag, star, starK: 0, want: "", juice: false, mix: {}, adds: 0, pH: 7, dense: 0.04, level: 0, shown: 0, ice: 0, ok: false, fresh: false };
      q.target = { x, z: 0, top: GLASS.top + BASE, r: 0.73, ring: 0.62, bottom: () => BASE + GLASS.level(q.shown), q };
      return q;
    });
    const fog = puffs(group, stage, { count: 620, heavy: true }), spray = flecks(group, 60);
    const skin = foamSkin(), foam = Foam(T);
    Object.assign(foam.tray, { x: 9, z: 0.82, floor: BASE, rim: 0 });
    foam.vessel({ top: GLASS.top + BASE, mouth: GLASS.mouth, rOut: (y) => GLASS.rOut(y - BASE) });
    const froth = new T.Mesh(foam.geo, skin);
    froth.castShadow = froth.receiveShadow = true;
    froth.frustumCulled = false;
    group.add(froth);
    const headG = new T.Group();
    group.add(headG);
    const head = column(skin, () => GLASS, headG), pale = new T.Color();
    let fizz = null;
    function startFizz(q, litres) {
      fizz = { q, L: litres, t: 0, made: 0, fall: 0 };
      foam.clear();
      froth.position.x = q.x;
      headG.position.copy(q.g.position);
      pale.set(colour(q.pH)).lerp(new T.Color("#fff"), 0.62);
      skin.color.copy(pale);
    }
    function tickFizz(dt) {
      const f = fizz, a = gone(f.t / 0.75);
      f.t += dt;
      const dv = f.L * (gone(f.t / 0.75) - a), space = GLASS.cap - f.q.shown, over = Math.max(0, f.made + dv - space) - Math.max(0, f.made - space);
      f.made += dv;
      skin.fizz.value += dt * 4;
      if (f.t < 6.5) {
        foam.step(dt, over, 1.6);
        foam.skin();
        const y = GLASS.level(f.q.shown);
        head.set(y, GLASS.level(f.q.shown + f.made), 0.05, f.t * 0.3);
        sound.hiss(clamp(0.22 - f.t * 0.05, 0, 0.22), 1500);
        f.q.mat.uniforms.boil.value = clamp(1.4 - f.t * 0.4, 0, 1);
      } else {
        f.fall += dt * 0.8;
        const k = 1 - f.fall;
        foam.skin(Math.max(0, k));
        const y = GLASS.level(f.q.shown);
        head.set(y, mix(y, GLASS.level(f.q.shown + f.made), Math.max(0, k)));
        if (k <= 0) {
          head.set(0, 0);
          foam.clear();
          foam.skin();
          fizz = null;
        }
      }
    }
    const settle = (q) => {
      q.pH = solve(q.mix);
    }, tint = (q) => q.mat.bloom(colour(q.pH));
    function rinse(q, juice) {
      Object.assign(q, { juice, mix: { na: 0, ac: 0, cit: 0, c: 0 }, adds: 0, pH: 7, ice: 0, ok: false, level: WATER + (juice ? 0.06 : 0) });
      if (juice) tint(q);
      else {
        q.mat.bloom("#eaf6fa");
        q.dense = 0.04;
      }
      if (fizz?.q === q) fizz.t = Math.max(fizz.t, 6.5);
    }
    const seen = (q) => {
      const b = bandOf(q.pH);
      return b ? ` Colour: ${b}.` : "";
    };
    function dose(q, key) {
      const before = q.pH, d = DOSES[key];
      for (const k in d) q.mix[k] = (q.mix[k] || 0) + d[k];
      q.adds++;
      q.level += 0.035;
      S.pours++;
      settle(q);
      const gas = co2(q.mix, q.pH);
      if (gas > FULL + 1) {
        const out = gas - 12;
        q.mix.c -= out;
        settle(q);
        startFizz(q, out * WATER * 0.024 * 2.7);
        ui.note(`Fizz! ${FACT[key]} met its opposite. The bubbles are carbon dioxide.`, 5);
      } else {
        const kind = q.pH < 6.4 ? "an acid" : q.pH > 7.6 ? "a base" : "close to neutral", cancel = (before - 7) * (q.pH - before) < -0.5 && Math.abs(before - 7) > 0.8;
        ui.note(cancel ? `${FACT[key]} cancels some of it out. Now pH ${q.pH.toFixed(1)}.${seen(q)}` : `${FACT[key]}: pH ${q.pH.toFixed(1)}. That’s ${kind}.${seen(q)}`, 4.5);
      }
      tint(q);
      last = q;
      board.userData.point(q.pH);
      sound.pop(300 + q.pH * 45, 0.08);
      refresh();
    }
    function check() {
      for (const q of G) {
        const ok = q.juice && bandOf(q.pH) === q.want && !q.ice;
        if (ok !== q.ok) {
          q.ok = ok;
          if (ok) {
            sound.pop(560 + q.i * 60);
            joy = Math.max(joy, 0.6);
          }
        }
      }
      if (!S.won && !S.iced && G.every((q) => q.ok)) {
        S.won = true;
        joy = 3.5;
        ui.note("");
        const best = Math.min(...runs.map((r) => r.n), 99);
        S.verdict = `A full rainbow in ${S.pours} pours! ${S.pours <= 5 ? "You can’t do better than that." : S.pours < best && runs.length ? "That’s a new class record." : "Five is the fewest possible."} Now drop dry ice into the yellow glass.`;
        runs = [...runs, { n: S.pours, order: [...S.order] }].slice(-30);
        cleared = null;
        store.set("rainbows", runs);
        [520, 660, 780, 1040].forEach((f, i) => setTimeout(() => sound.pop(f), i * 120));
        for (const q of G) for (let k = 0; k < 3; k++) spray.tick(0.08, 60, 7, [swatch[q.want], "#ffd54a"], q.x, q.target.top, 0);
        refresh();
      }
    }
    function fresh() {
      const names = BANDS.map((b) => b[0]);
      let o;
      do {
        o = [...names].sort(() => Math.random() - 0.5);
      } while (o.join() === S.order.join() || o.join() === names.join());
      Object.assign(S, { won: false, pours: 0, order: o, iced: false, verdict: "" });
      G.forEach((q, i) => {
        q.want = o[i];
        q.tag.material.map = tags[o[i]];
        q.tag.material.needsUpdate = true;
        rinse(q, false);
      });
      last = null;
      board.userData.point(7);
      fog.clear();
      ui.note("");
      refresh();
    }
    const refuse = (it, tg) => {
      const q = tg.q;
      if (it.key === "jug") return q.juice ? true : "";
      if (!q.juice) return "Add cabbage juice first, so you can see what happens.";
      if (it.kind === "drop") return q.ice > 1 ? "There’s already dry ice in that one." : "";
      if (q.adds >= 6) return "That glass is full. Press it to rinse and refill.";
      if (fizz) return fizz.q === q || fizz.t < 6.5 && DOSES[it.key].c ? "Let the fizz settle first." : "";
      return "";
    };
    const empty = () => G.find((q) => !q.juice), ANSWER = { red: "lemon", pink: "vinegar", blue: "baking", green: "powder", yellow: "lye" }, yellow = () => G.find((q) => q.want === "yellow" && !q.ice) || G[0];
    const hands = createHands({ stage, elephant, group, rules: {
      say: (s) => ui.note(s),
      targets: () => G.map((q) => q.target),
      reach: 3.6,
      refuse,
      loud: () => !!fizz || G.some((q) => q.ice > 0),
      can: (it) => it.kind !== "tap" || it.q.juice && (it.q.adds > 0 || it.q.fresh) && fizz?.q !== it.q,
      flow(it, tg, dt) {
        const q = tg.q, t0 = it.time;
        it.time += dt;
        if (it.key === "jug") {
          if (!q.juice) {
            q.juice = true;
            q.level = WATER + 0.06;
            tint(q);
            sound.pop(380 + q.i * 40, 0.06);
            refresh();
          }
          return it.time > 0.62;
        }
        if (t0 <= 0.32 && it.time > 0.32) dose(q, it.key);
        return it.time > 0.95;
      },
      after: (it) => it.key === "jug" ? empty()?.target : null,
      best: (it) => (it.key === "jug" ? empty() : it.kind === "drop" ? S.won ? yellow() : [...G].filter((q) => q.juice && !q.ice).sort((a, b) => b.pH - a.pH)[0] : G.find((q) => q.juice && !q.adds && !q.ok) || G.find((q) => q.juice && q.adds < 6))?.target || G[0].target,
      onDrop(it, tg) {
        const q = tg.q;
        q.ice = 13;
        q.fresh = true;
        S.iced = true;
        last = q;
        sound.pop(900, 0.1, 0.5);
        ui.note("Dry ice is frozen carbon dioxide. In water it makes a weak acid, so watch the colour slide.", 9);
        refresh();
      },
      onTap(it) {
        const q = it.q;
        q.fresh = false;
        rinse(q, true);
        sound.pop(240, 0.1, 2.2);
        ui.note("Rinsed and refilled with fresh cabbage juice.");
        refresh();
      },
      onGoggles: refresh,
      next(all) {
        if (!elephant.goggles) return { key: "goggles", to: G[0].target };
        const e = empty();
        if (e) return { key: "jug", to: e.target };
        if (S.won) return S.iced ? null : { key: "ice", to: yellow().target };
        if (!all && hands.idle < 13) return null;
        const q = G.find((q2) => !q2.ok);
        if (!q) return null;
        return q.adds ? { key: "tap" + q.i, to: q.target } : ANSWER[q.want] ? { key: ANSWER[q.want], to: q.target } : null;
      }
    } });
    hands.add("goggles", makeGoggles(), { kind: "goggles", name: "Safety goggles" }).hit.scale.z = 0.5;
    hands.add("jug", makeJug({ fill: "#5c32ac" }), { kind: "pour", name: "Red cabbage juice", stay: true, tilt: 1.7, stream: { r: 0.1, color: "#5c32ac", dense: 0.75 } });
    const pour = (key, model, color, o = {}) => hands.add(key, model, { kind: "pour", name: FACT[key], stream: { r: 0.06, color, dense: 0.3 }, ...o });
    pour("lemon", makeLemon(), "#f6e68a", { tilt: 2.4 });
    pour("vinegar", makeReagentBottle({ big: "VINEGAR", small: "", color: "#a8551c", tint: "#f3dba2" }), "#f3dba2");
    pour("soda", makeReagentBottle({ big: "SODA", small: "water", color: "#1f6fc4", tint: "#e3f4ff" }), "#e3f4ff", { name: "Sparkling water" });
    pour("baking", makeBeaker({ label: "BAKING", sub: "soda", color: "#17606c", fill: "#f2f7f7", dense: 0.45, scale: 1.12 }), "#f2f7f7");
    pour("powder", makeBeaker({ label: "WASHING", sub: "powder", color: "#2f7fc0", fill: "#dcecff", dense: 0.5, froth: "#f7fbff", scale: 1.12 }), "#dcecff");
    pour("lye", makeReagentBottle({ big: "NaOH", small: "adults only", color: "#c81a28", turn: -0.25 }), "#eef6fb", { name: "Sodium hydroxide (adults only)" });
    hands.add("ice", crate.userData.chunk, { kind: "drop", name: "Dry ice" });
    for (const q of G) hands.add("tap" + q.i, Object.assign(new T.Group(), { userData: { mouth: GLASS.top, hit: [0.5, 2.6] } }), { kind: "tap", name: "Press to rinse and refill", q });
    const look = V(0, 0, 0), hue = new T.Color();
    let turn = 0;
    const lab = {
      hands,
      state: S,
      keys: ["goggles", "jug", "lemon", "vinegar", "soda", "baking", "powder", "lye", "ice", ...G.map((q) => "tap" + q.i)],
      keyName: (it) => it.key === "goggles" ? "Put on the goggles" : it.kind === "tap" ? `Refill glass ${it.q.i + 1} (${it.q.want})` : "Add " + it.name.toLowerCase(),
      extraKeys: [],
      targetsFor: (it) => ["goggles", "jug"].includes(it.key) || it.kind === "tap" ? null : G.map((q) => ({ label: `glass ${q.i + 1}, ${q.want}`, target: q.target })),
      layout(n) {
        const C = n ? [2.5, 7.4] : [4.5, 5.3], L = n ? { lemon: [-3.8, 4.5], vinegar: [-2.4, 4.6], soda: [-0.95, 4.6], baking: [0.65, 4.6], powder: [2.2, 4.6], lye: [3.7, 4.6], goggles: [-2.7, 7.5], jug: [-0.2, 7.1] } : { lemon: [-8.2, 1.5], vinegar: [-6.95, 2], soda: [-5.6, 1.8], baking: [5.4, 1.5], powder: [6.8, 1.4], lye: [7.95, 1.7], goggles: [-0.4, 5.3], jug: [-3.75, 5.9] };
        hands.layout({ ...L, ice: [C[0], C[1], 0.5], ...Object.fromEntries(G.map((q) => ["tap" + q.i, [q.x, 0, BASE]])) });
        crate.position.set(C[0], 0, C[1]);
        cabbage.position.set(6.2, 0, -1.5);
        cabbage.visible = !n;
        board.position.set(0, n ? 6.4 : 3.75, n ? -3.2 : -2.7);
        elephant.place(...n ? [0, -5.6, 0.02] : [-7.2, -4.6, 0.5]);
      },
      frame: (n) => ({ tall: n ? 8.4 : 5.4, wide: n ? 9.9 : 16.6, lift: n ? 2.5 : 1.7, z: n ? 1.5 : 0.3, pitch: n ? 0.3 : 0.03, speed: 1.7 }),
      tick(dt, t) {
        foam.light = stage.quality > 1;
        clock += dt;
        hands.tick(dt, t);
        joy = Math.max(0, joy - dt);
        const cold = [];
        let boil = 0;
        for (const q of G) {
          q.shown += (q.level - q.shown) * damp(4, dt);
          q.liq.set(GLASS.y0, GLASS.level(q.shown));
          q.dense += ((q.juice ? 0.62 : 0.04) - q.dense) * damp(2.4, dt);
          q.mat.uniforms.dense.value = q.dense;
          if (q.ice > 0) {
            q.ice -= dt;
            const have = co2(q.mix, q.pH);
            if (have < FULL) q.mix.c = (q.mix.c || 0) + (FULL - have) * dt * 0.3 + dt * 0.8;
            settle(q);
            hue.set(colour(q.pH));
            if (q.mat.uniforms.swirl.value) {
              q.mat.color.copy(q.mat.uniforms.next.value);
              q.mat.uniforms.swirl.value = 0;
            }
            q.mat.color.lerp(hue, damp(5, dt));
            if (q === last) board.userData.point(q.pH);
            cold.push(q);
            boil = Math.max(boil, clamp(q.ice, 0, 1));
            q.mat.uniforms.boil.value = clamp(q.ice * 0.5, 0, 1);
            if (q.ice <= 0) {
              q.ice = 0;
              refresh();
            }
          } else if (fizz?.q !== q) q.mat.uniforms.boil.value *= 1 - damp(3, dt);
          q.mat.tick(dt);
          q.starK += ((q.ok && !q.mat.uniforms.swirl.value ? 1 : 0) - q.starK) * damp(7, dt);
          q.star.visible = q.starK > 0.02;
          q.star.scale.setScalar(q.starK || 1e-3);
          q.star.rotation.y = Math.sin(t * 1.4 + q.i) * 0.5 + (1 - q.starK) * 5;
        }
        if (fizz) tickFizz(dt);
        else if (cold.length) sound.hiss(0.07 + boil * 0.06, 420);
        check();
        board.userData.tick(damp(6, dt));
        const src = cold.length && turn++ % 7 ? cold[turn % cold.length] : null;
        if (src) fog.tick(dt, 105 * boil + 8, src.x, src.target.top - 0.05, 0, 0.36);
        else fog.tick(dt, cold.length ? 0 : 14, crate.position.x, 0.85, crate.position.z, 0.6);
        spray.tick(dt);
        const act = hands.held || hands.busy;
        if (cold.length) look.set(cold[0].x, 3.2, 0);
        else if (act) look.copy(act.pos).setY(act.pos.y + 1);
        else look.copy(stage.camera.position);
        return { wow: S.won && joy > 0 ? 1 : joy > 0 ? 0.55 : fizz && fizz.t < 4 ? 0.9 : boil ? 0.45 : 0, look, quiet: !!fizz || cold.length > 0 };
      },
      hint() {
        if (!elephant.goggles) return "Safety first! Put the goggles on the elephant.";
        if (empty()) return G.some((q) => q.juice) ? "Keep going: every glass needs some cabbage juice." : "Fill the glasses with red cabbage juice.";
        if (S.won) return S.iced ? "Fog is cold, so it sinks. Try dry ice in another glass, or start a new rainbow." : S.verdict;
        if (S.iced) return "Press a glass to rinse and refill it, and carry on.";
        const n = G.filter((q) => q.ok).length;
        return S.pours ? `${n} of 6 match. What will turn the next one ${G.find((q) => !q.ok)?.want || "right"}?` : "Make each glass the colour on its label. Try any liquid.";
      },
      buttons: () => S.won ? [{ label: "New rainbow", main: true, go: fresh }] : [],
      step: () => S.won || S.iced ? null : [!elephant.goggles ? 1 : empty() ? 2 : 3, 3],
      restart: () => !S.won && (S.pours || S.iced) ? fresh : null,
      stats: () => null,
      chart: {
        empty: "Every finished rainbow lands here. Fewer pours is better. Five is the fewest possible.",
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
          store.set("rainbows", runs);
        },
        html() {
          const best = Math.min(...runs.map((r) => +r.n));
          return [...runs].reverse().map((r, i) => `<li><div class="t"><span>Rainbow ${runs.length - i}${+r.n === best ? ", best so far" : ""}</span><b>${+r.n} pours</b></div><div class="bar six">${(r.order || []).filter((c) => swatch[c]).map((c) => `<s style="background:${swatch[c]}"></s>`).join("")}</div></li>`).join("");
        }
      },
      debug: { S, G, fresh, dose, rinse, get fizz() {
        return fizz;
      } }
    };
    fresh();
    return lab;
  }
};
export {
  rainbow_lab_default as default
};
