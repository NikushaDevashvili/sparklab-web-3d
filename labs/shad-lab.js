// app/labs/shad-lab.js
import * as T from "three";
import { V, clamp, mix, damp } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh, box, paint } from "../core/kit.js";
import { label } from "../core/rice.js";
import { makeDuck } from "../core/worlds.js";
import { makeBench } from "../core/optics.js";
import { makeWall, makeShadows, makeSpot, makeBody, turnBody, makeSheet, makeEarth, makeMoon, makeSun, makeStars, createShadFilm } from "../core/shadows.js";

// app/labs/shad-physics.js
var LAMP = [-3.3, 1.75, 5.2];
var WALL = -1.2;
var grow = (z) => (LAMP[2] - WALL) / (LAMP[2] - z);
var zFor = (k) => LAMP[2] - (LAMP[2] - WALL) / k;
var TILT = 23.44;
var LAT = 41.7;
var R = Math.PI / 180;
var decl = (m) => TILT * Math.cos((m - 5.7) / 12 * 2 * Math.PI);
var dayHours = (m, lat = LAT) => 2 / 15 * Math.acos(Math.max(-1, Math.min(1, -Math.tan(lat * R) * Math.tan(decl(m) * R)))) / R;
var noonHeight = (m, lat = LAT) => 90 - lat + decl(m);
var lit = (e) => (1 - Math.cos(e * R)) / 2;
var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var wrap = (d) => ((d + 180) % 360 + 360) % 360 - 180;
var ORDERS = [{ k: "moon", id: "full", e: 180, say: "a full moon" }, { k: "moon", id: "first", e: 90, say: "a half moon, bright on the right" }, { k: "moon", id: "last", e: 270, say: "a half moon, bright on the left" }, { k: "moon", id: "thin", e: 35, say: "a thin evening moon, bright on the right" }];
var PICS = [
  // bottom and top body: [kind, turned], size of the whole picture (times)
  { id: "house", say: "A house", b: ["cube", 0], t: ["cone", 0], k: 2.2 },
  { id: "ice", say: "An ice cream", b: ["cone", 2], t: ["ball", 0], k: 1.9 },
  { id: "lolly", say: "A lollipop", b: ["tube", 0], t: ["disc", 1], k: 2 },
  { id: "hammer", say: "A mushroom", b: ["tube", 0], t: ["disc", 0], k: 2.6 },
  { id: "tree", say: "A fir tree", b: ["tube", 0], t: ["cone", 0], k: 1.8 }
];
var shape = ([k, r]) => ({ cube: "square", ball: "circle", tube: r % 2 ? "dot" : "post", cone: r % 4 === 0 ? "up" : r % 4 === 2 ? "down" : r % 4 === 1 ? "left" : "right", disc: r % 2 ? "circle" : "bar" })[k];

// app/labs/shad-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>A shadow is a place where light does not arrive. With that alone you can explain giant ducks, coloured shadows, the phases of the Moon and an eclipse.</p></div>
<div><h3>How the rounds work</h3><p><b>Light and wall:</b> glass, paper and wood in front of a lamp, a duck that grows, and three lamps in red, green and blue.</p><p><b>Secret shadows:</b> put two bodies on top of each other, turn them and move them until their shadow fills the yellow outline.</p><p><b>Order the sky:</b> the elephant wants a full moon, an eclipse, the longest day. Turn Earth and Moon until it is right.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Press a body again</b> to turn it. A disc can be a circle or a thin line.</li><li><b>Move the Moon all the way round</b> and watch the picture from Earth.</li><li><b>Compare June and December</b> for Georgia: 15 hours of daylight against 9.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why is there no eclipse at every full moon?</li><li>Is it summer because the Earth is closer to the Sun?</li><li>What does the shadow of a green ball look like?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>A torch, a wall and your hands are enough. For the Moon take a lamp and a ball on a stick, and turn round yourself. Never look at the Sun, and at an eclipse only through eclipse glasses.</p></div>
<div><h3>Where it fits</h3><p>Grade 1 and 5: light and shadow, day and seasons (NGSS 1-PS4-3, 5-ESS1-2). Middle school: phases, eclipses, seasons (MS-ESS1-1). In Georgia: grades 3 to 9, light, Earth and sky.</p></div>
<div><h3>What is real and what is simplified</h3><p>Every shadow is calculated from the place of the lamp. Daylight hours and the height of the Sun are those of Georgia. Sun, Earth and Moon are far too big and too close together: at true scale the Moon would be 30 Earths away. Its orbit is tilted by 5 degrees, so most months pass without an eclipse.</p></div>`;
var LEARNED = ["The nearer to the lamp, the bigger the shadow.", "Half of the Moon is always lit. We see it from changing sides.", "Seasons come from the tilted axis, not from the distance."];
var ASK = [
  { q: "Three lamps, red, green and blue. Where only the red one is hidden, what colour is the shadow?", right: "Cyan, green and blue together", wrong: ["Red", "Black"], why: "The shadow of the red lamp still gets green and blue light. Together they look cyan." },
  { q: "A thing stands exactly halfway between lamp and wall. How big is its shadow?", right: "Twice as big", wrong: ["The same size", "Four times as tall"], why: "The light spreads in straight lines. Twice as far away means twice as wide." },
  { q: "Why is it warm in summer?", right: "The Sun stands higher and longer in the sky", wrong: ["The Earth is closer to the Sun", "The Sun burns hotter"], why: "In early January the Earth is even closest to the Sun. What counts is the tilt of its axis." }
];
var KINDS = ["ball", "cube", "cone", "tube", "disc"];
var NAME = { ball: "Ball", cube: "Cube", cone: "Cone", tube: "Stick", disc: "Disc" };
var E0 = [0.2, 3];
var OR = 1.72;
var SP = [3.55, 3.75];
var shad_lab_default = kitLab({
  id: "shad",
  title: "Shadow theatre",
  blurb: "Which bodies hide behind this shadow?",
  topic: "Shadows, Moon and seasons",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createShadFilm, at: [9, 18, 29], end: 38, captions: [[0, "Light runs straight. Close to the lamp a thing stops more rays, and its shadow is huge."], [9, "With two lamps, each shadow still gets the light of the other lamp. That is why it has a colour."], [18, "The Sun always lights one half of the Moon. On its way round us we see more or less of that half."], [29, "The axis of the Earth is tilted. Towards the Sun means long days and summer, away from it winter."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T.Group(), GW = new T.Group(), GS = new T.Group(), GT = new T.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 130, puffs: 4, drops: 4 }), W = V(), P = V(), L0 = V(), wall = makeWall();
    group.add(B);
    B.add(GW, GS);
    GW.add(wall.g, GT);
    const spots = [makeSpot("#fff0c4"), makeSpot("#ff4a3a"), makeSpot("#43ff7a"), makeSpot("#4f7dff")], SX = [LAMP[0], -4.6, -3.5, -2.4];
    spots.forEach((s, i) => {
      s.g.position.set(SX[i], 0, i ? 4.6 : LAMP[2]);
      GW.add(s.g);
    });
    const sh = makeShadows(GW, WALL, 3), aim = new T.Group();
    GW.add(aim);
    const rail = mesh(box(0.14, 0.1, 5.4, 0.03), paint("#2b333c"), 0, 0, 0, GW), pole = mesh(new T.CylinderGeometry(0.05, 0.05, 1, 12).translate(0, 0.5, 0), paint("#2b333c"), 0, 0, 0, GW), cart = mesh(box(0.9, 0.14, 0.6, 0.05), paint("#ffb52e", { clearcoat: 1 }), 0, 0, 0, GW);
    const sheets = ["glass", "paper", "wood"].map((k, i) => {
      const s = makeSheet(k);
      s.position.set(-2.6 + i * 1.5, 0, 1.6);
      GW.add(s);
      return s;
    }), shS = sheets.map((s) => {
      const q = makeShadows(GW, WALL, 1);
      q.cast(s.userData.p);
      return q;
    }), shF = makeShadows(GW, WALL, 1), duck = makeDuck();
    sheets.forEach((s) => shF.cast(s.children[2]));
    duck.scale.setScalar(1.05);
    aim.add(duck);
    const rd = sh.cast(duck);
    const bodies = {};
    KINDS.forEach((k) => {
      const g = makeBody(k), it = H.add("b-" + k, g, { kind: "drop", name: NAME[k], mouth: 0.6 });
      bodies[k] = { k, it, r: 0, slot: null, spin: g.userData.r, cur: 0 };
    });
    const shB = makeShadows(GW, WALL, 1), cb = {};
    for (const k of KINDS) cb[k] = shB.cast(bodies[k].it.model);
    const goal = new T.Group(), gm = [0, 1].map((i) => {
      const q = makeShadows(GW, WALL - 6e-3, 1);
      q.M[0].blending = T.NormalBlending;
      q.M[0].uniforms.tint.value.set("#ffc02e");
      return q;
    }), want = Object.fromEntries(KINDS.map((k) => {
      const g = makeBody(k);
      g.visible = false;
      goal.add(g);
      return [k, { g, set: gm[0].cast(g) }];
    }));
    GW.add(goal);
    goal.traverse((o) => {
      if (o.isMesh) {
        o.layers.set(5);
        o.castShadow = false;
      }
    });
    const slab = mesh(box(1.3, 0.08, 0.8, 0.03), paint("#2b333c"), 0, 0, 0, aim);
    const handle = new T.Group();
    handle.userData = { mouth: 0.5, hit: [0.7, 0.7] };
    const rh = H.add("rail", handle, { kind: "aim", name: "Slide me", contact: false });
    rh.off = V();
    const bench = makeBench(), stars = makeStars(9.6, 4.7, 3.02, -0.24), sun = makeSun(0.75), ear = makeEarth(1), eW = new T.Group(), moon = makeMoon(0.27), see = makeMoon(0.62), ecl = makeSun(0.58), ring = mesh(new T.TorusGeometry(OR, 0.012, 6, 90), new T.MeshBasicMaterial({ color: "#8fa4d8", transparent: true, opacity: 0.7 }), E0[0], E0[1], -0.05), frame = mesh(new T.TorusGeometry(0.86, 0.035, 10, 60), paint("#ffb52e"), SP[0], SP[1], 0), seen = label(0.42, 700, 84), axis = mesh(new T.CylinderGeometry(0.03, 0.03, 3.6, 10), new T.MeshBasicMaterial({ color: "#ffffff" }), 0, 0, 0), dots = new T.InstancedMesh(new T.SphereGeometry(0.045, 10, 8), new T.MeshBasicMaterial({ color: "#ffffff" }), 60), dial = new T.Group(), dEarth = mesh(new T.SphereGeometry(0.13, 18, 12), paint("#3f9be0"), 0, 0, 0.05, dial), beams = new T.InstancedMesh(new T.PlaneGeometry(0.55, 0.03), new T.MeshBasicMaterial({ color: "#ffd96a", transparent: true, opacity: 0.75, depthWrite: false }), 40), M4 = new T.Matrix4(), C = new T.Color();
    for (const m2 of [ring, frame, dots, beams, axis]) m2.castShadow = false;
    dots.frustumCulled = beams.frustumCulled = false;
    beams.userData.fit = dots.userData.fit = false;
    mesh(new T.TorusGeometry(0.62, 0.014, 6, 50), ring.material, 0, 0, 0, dial).castShadow = false;
    mesh(new T.SphereGeometry(0.17, 18, 12), new T.MeshBasicMaterial({ color: "#ffd34d" }), 0, 0, 0.05, dial).castShadow = false;
    dial.position.set(SP[0], SP[1], 0.05);
    eW.add(ear.g, axis, dots);
    sun.g.position.set(-4.15, 3, 0);
    see.g.position.set(SP[0], SP[1], 0);
    ecl.g.position.set(SP[0], SP[1], -0.12);
    seen.position.set(SP[0], SP[1] - 1.28, 0.1);
    see.U.own.value = 1;
    GS.add(bench, stars, sun.g, eW, moon.g, see.g, ecl.g, ring, frame, seen, dial, beams);
    const TI = ["moon", "earth", "year"], ti = {};
    for (const k of TI) {
      const g = new T.Group();
      g.userData = { mouth: 0.5, hit: k === "earth" ? [1, 1.8] : k === "moon" ? [0.45, 0.8] : [0.85, 1.7] };
      const it = H.add(k, g, { kind: "turn", name: { moon: "Move me round", earth: "Turn the Earth", year: "Turn the year" }[k], contact: false });
      it.cy = 0;
      ti[k] = it;
    }
    let sc = 1, z = 1.6, zt = 1.6, tw = 0, pi = 0, pics = PICS, hold = 0, time = 0, shown = 0, e = 40, gA = 0, m = 2.7, oi = 0, list = [], spin = 0, gz = null;
    const wal = () => S.mode === "wall", the = () => S.mode === "theatre", sky = () => S.mode === "sky", L = V(...LAMP), aimP = (zz) => {
      const k = (zz - LAMP[2]) / (WALL - LAMP[2]);
      return P.set(mix(LAMP[0], 0.75, k), mix(LAMP[1], the() ? 2.95 : 2.6, k), zz);
    }, kNow = () => grow(z);
    const show = (k) => {
      S.k = k;
      GW.visible = !sky();
      GS.visible = sky();
      sheets.forEach((s) => {
        s.visible = k === "sheets";
      });
      duck.visible = k === "duck" || k === "colour";
      rail.visible = cart.visible = k === "duck" || k === "bodies";
      pole.visible = k === "duck" || k === "bodies" || k === "colour";
      slab.visible = k === "bodies";
      spots.forEach((s, i) => {
        s.g.visible = k === "colour" ? i > 0 : i === 0;
      });
      if (k !== "bodies") for (const q in want) want[q].g.visible = false;
      const o = list[oi];
      if (sky() && o) {
        const sea = o.k === "year";
        moon.g.visible = see.g.visible = ring.visible = !sea;
        dial.visible = axis.visible = dots.visible = sea;
        ecl.g.visible = !sea;
        frame.visible = !sea;
      }
    }, slotOf = (s) => KINDS.map((k) => bodies[k]).find((b) => b.slot === s), pic = () => pics[pi], fits = () => {
      const a = slotOf(0), b = slotOf(1);
      return a && b && shape([a.k, a.r]) === shape(pic().b) && shape([b.k, b.r]) === shape(pic().t);
    }, size = () => Math.abs(kNow() - pic().k) / pic().k < 0.035, turnIt = (b) => {
      b.r++;
      c.sound.pop(460 + b.r % 4 * 60, 0.08, 1.2);
      c.refresh();
    }, nextPic = () => {
      for (const k in bodies) {
        bodies[k].slot = null;
        bodies[k].r = 0;
        bodies[k].it.ask = void 0;
        bodies[k].it.onAuto = null;
      }
      z = zt = zFor(pic().k > 2.3 ? 1.6 : 3);
      setGoal();
    }, setGoal = () => {
      for (const k in want) want[k].g.visible = false;
      const p = pic(), zz = zFor(p.k), q = aimP(zz).clone();
      [[p.b, 0], [p.t, 1]].forEach(([[k, r], s]) => {
        const o = want[k];
        o.g.visible = true;
        o.g.position.set(q.x, q.y - 0.72 + s * 0.7, zz);
        turnBody(o.g.userData.r, k, r);
      });
    }, slide = (d) => {
      zt = clamp(zt + d, zFor(1.45), zFor(3.6));
      c.sound.pop(300 + zt * 60, 0.06, 1);
    };
    const ord = () => list[oi], ok = () => {
      const o = ord();
      return o.k === "moon" ? Math.abs(wrap(e - o.e)) < (o.id === "thin" ? 12 : o.tol || 7) : o.k === "earth" ? Math.abs(wrap(gA - o.g)) < 6 : Math.abs((m - o.m + 18) % 12 - 6) < 0.28;
    }, step = (d) => {
      const o = ord();
      if (S.phase !== "order") return;
      if (o.k === "moon") e += d * 4;
      else if (o.k === "earth") gA += d * 5;
      else m = (m + d * 0.25 + 12) % 12;
      c.sound.pop(420 + d * 60, 0.05, 1.2);
    }, near = (it) => ({ x: it.home.x, z: it.home.z, top: it.home.y + 0.8, r: 0.6, bottom: () => 0, label: "here" });
    return {
      first: "wall",
      views: (q) => q,
      modes: { wall() {
        time = 0;
        z = zt = zFor(1.7);
        S.on = 0;
        show("sheets");
        c.go("b1");
      }, theatre() {
        time = 0;
        pi = 0;
        pics = [...PICS].sort(() => Math.random() - 0.5).slice(0, 3);
        if (!c.runs.some((r) => r.k === "theatre")) pics = [PICS[0], ...PICS.slice(1).sort(() => Math.random() - 0.5).slice(0, 2)];
        nextPic();
        show("bodies");
        c.go("build");
      }, sky() {
        time = 0;
        oi = 0;
        e = 60;
        gA = 30;
        m = 2.7;
        const r = (a) => a[Math.random() * a.length | 0], hf = r(ORDERS.slice(1));
        list = [r([{ k: "earth", g: 90, say: "a sunrise in Georgia" }, { k: "earth", g: 270, say: "a sunset in Georgia" }]), ORDERS[0], hf, { k: "moon", id: "solar", e: 0, tol: 3.2, say: "an eclipse of the Sun" }, { k: "moon", id: "lunar", e: 180, tol: 3.2, say: "an eclipse of the Moon" }, { k: "year", m: 5.7, say: "the longest day of the year in Georgia" }, { k: "year", m: 11.7, say: "the shortest day of the year in Georgia" }];
        show("sky");
        c.go("order");
      } },
      phases: {
        b1: { step: 1, hint: "Glass, thick paper, wood. We switch the lamp on. Which one makes a really dark shadow?", buttons: [["The glass sheet", c.bet("a1", 0, "s1")], ["The paper", c.bet("a1", 0, "s1")], ["The wood", c.bet("a1", 1, "s1")]] },
        s1: { step: 1, quiet: true, enter: () => {
          S.on = 1;
          c.sound.pop(700, 0.08, 1.4);
        }, hint: "Clear glass lets the light through. Paper scatters it. Wood stops it." },
        size: { step: 2, enter: () => {
          S.on = 1;
          show("duck");
        }, items: ["rail"], next: () => ({ key: "rail", to: near(rh), go: () => {
          gz = zFor(3);
        } }), hint: "Make the shadow exactly 3 times as big as the duck. Slide the yellow cart.", buttons: [["To the lamp", () => slide(0.12), "aid"], ["To the wall", () => slide(-0.12), "aid"]], stuck: "Slide the yellow cart." },
        size2: { step: 2, quiet: true, hint: "Exactly 3 times! The wall is 3 times as far from the lamp as the duck." },
        b3: { step: 3, enter: () => {
          show("colour");
          S.on = 1;
          duck.visible = false;
        }, hint: "A red, a green and a blue lamp. Together they make the wall white. Now the duck comes. What colour are its shadows?", buttons: [["Black", c.bet("a3", 0, "s3")], ["Red, green and blue", c.bet("a3", 0, "s3")], ["Cyan, pink and yellow", c.bet("a3", 1, "s3")]] },
        s3: { step: 3, quiet: true, enter: () => {
          duck.visible = true;
          c.chord(true, 523);
        }, hint: () => S.t < 4.5 ? "Three shadows in three colours!" : "Where red is hidden, green and blue still arrive: cyan. In the middle, where all are hidden, it is dark." },
        b4: { step: 4, enter: () => {
          S.on = 1;
        }, hint: "Now the red lamp goes out. What colour does the wall get?", buttons: [["White", c.bet("right", 0, "s4")], ["Cyan", c.bet("right", 1, "s4")], ["Red", c.bet("right", 0, "s4")]] },
        s4: { step: 4, quiet: true, hint: "Green and blue light together: cyan. And now only two shadows, a green one and a blue one." },
        build: { enter: () => show("bodies"), items: () => [...KINDS.map((k) => "b-" + k), "rail"], next: () => {
          const p = pic();
          for (const [s, q] of [[0, p.b], [1, p.t]]) {
            const b = slotOf(s);
            if (b && shape([b.k, b.r]) !== shape(q)) {
              if (b.k === q[0] || KINDS.some(() => [0, 1, 2, 3].some((r) => shape([b.k, b.r + r]) === shape(q)))) return { key: "b-" + b.k, to: near(b.it), go: () => turnIt(b) };
              return { key: "b-" + q[0], to: slot(s) };
            }
            if (!b) return { key: "b-" + q[0], to: slot(s) };
          }
          return size() ? null : { key: "rail", to: near(rh), go: () => {
            gz = zFor(p.k);
          } };
        }, hint: () => fits() ? size() ? "Perfect!" : kNow() < pic().k ? "The right bodies! Only bigger: slide them to the lamp." : "The right bodies! Only smaller: slide them to the wall." : `${pic().say}. Put two bodies on the cart. Press a body to turn it.`, buttons: [["To the lamp", () => slide(0.12), "aid"], ["To the wall", () => slide(-0.12), "aid"]], stuck: "Drag a body onto the cart." },
        bravo: { quiet: true, items: () => [...KINDS.map((k) => "b-" + k), "rail"], hint: () => `${pic().say}! Applause!` },
        order: { enter: () => show("sky"), items: () => [ord().k], next: () => ({ key: ord().k, to: near(ti[ord().k]), go: () => {
          S.go = 1;
        } }), hint: () => `Order ${oi + 1} of 7: ${ord().say}, please!`, buttons: [["◀", () => step(1), "aid"], ["▶", () => step(-1), "aid"]], stuck: () => "Turn it round." },
        served: { quiet: true, items: () => [ord().k], hint: () => ({ earth: "Georgia turns from the night into the light, or back. That is all a sunrise is.", full: "Behind the Earth, all in the Sun: full moon.", first: "Half a moon. The Sun is on the right, it is evening.", last: "Half a moon. The Sun is on the left, it is early morning.", thin: "Almost in front of the Sun. We see only a thin bright edge.", solar: "The Moon exactly in front of the Sun: its small shadow runs over the Earth.", lunar: "The Moon in the shadow of the Earth. It glows red from all the sunsets around us." })[ord().id || ord().k] || (ord().m < 8 ? "June: tilted to the Sun, 15 hours of daylight." : "December: tilted away, only 9 hours of daylight.") }
      },
      targets: (i) => i.key[0] === "b" ? [slot(0), slot(1)] : [],
      onDrop(i, t) {
        const b = bodies[i.key.slice(2)], old = slotOf(t.slot);
        if (old && old !== b) {
          old.slot = null;
          old.it.onAuto = null;
          old.it.ask = void 0;
        }
        b.slot = t.slot;
        b.it.ask = false;
        b.it.onAuto = () => turnIt(b);
        c.sound.pop(320, 0.14, 0.9);
        c.refresh();
      },
      onAim(i, p) {
        P.copy(p);
        const x = (P.x - B.position.x) / sc - GW.position.x, k = clamp((x - LAMP[0]) / (0.75 - LAMP[0]), 0, 1);
        zt = clamp(mix(LAMP[2], WALL, k), zFor(1.45), zFor(3.6));
      },
      onTap: () => slide(0.12),
      onShoot() {
      },
      onTurn(i, d, auto) {
        if (S.phase !== "order") return;
        if (auto) {
          step(1);
          return;
        }
        if (i.key === "moon") e += d / R;
        else if (i.key === "earth") gA += d / R;
        else m = (m + d / 6.2832 * 12 + 12) % 12;
      },
      layout(q) {
        const v = S.mode || "wall";
        sc = q ? 0.62 : 1;
        B.scale.setScalar(sc);
        SX.forEach((x, i) => {
          spots[i].g.position.x = x + (q && i ? 1.3 : 0);
        });
        B.position.set(q ? v === "sky" ? 0 : 0.3 : v === "sky" ? -1.6 : -1.3, 0, q ? -0.5 : 0);
        const wz = (zz) => B.position.z + zz * sc, lamps = spots.map((s, i) => V(B.position.x + s.g.position.x * sc, LAMP[1] * sc, wz(i ? 4.6 : LAMP[2])));
        S.lamps = lamps;
        const cl = [B.position.x - wall.w / 2 * sc, (wall.y - wall.h / 2) * sc, B.position.x + wall.w / 2 * sc, (wall.y + wall.h / 2) * sc];
        for (const g of [sh, shB, shF, ...shS, ...gm]) g.M.forEach((m2, i) => {
          m2.uniforms.z.value = wz(WALL) + (g === gm[0] || g === gm[1] ? 8e-3 : 0.02 + i * 0.012);
          m2.uniforms.clip.value.set(...cl);
        });
        for (const g of [shB, shF, ...shS, ...gm]) g.lamp(0, lamps[0]);
        const items = {}, X = B.position.x;
        KINDS.forEach((k, i) => {
          bodies[k].table = q ? [X + (i - 2.2) * 1.15 * sc, 3.6, 0] : [X + 2.1 + i % 3 * 1.05 - (i > 2 ? -0.5 : 0), i < 3 ? 2 : 3.5, 0];
          items["b-" + k] = bodies[k].table;
        });
        items.rail = [X, 1.6 * sc, 0.2];
        items.moon = [X + E0[0] * sc, 0.1, E0[1] * sc];
        items.earth = [X + E0[0] * sc, 0.1, E0[1] * sc];
        items.year = [X + SP[0] * sc, 0.1, SP[1] * sc];
        Object.values(H.items).forEach((i) => {
          i.model.scale.setScalar(sc);
          i.hit.scale.setScalar(sc);
          if (i.kind === "turn") i.hit.position.y = 0;
        });
        return { items, elephant: q ? [0.36, v === "sky" ? -2 : 2.3, v === "sky" ? 6.6 : 5.4, v === "sky" ? 0.45 : -0.4] : [1, 6.7, 0.1, -0.62], frame: { tall: q ? 5.6 : 6.6, wide: q ? 6.6 : 15, lift: q ? 2.2 : 2.8, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        if (!sky()) {
          const col = S.k === "colour", on = S.k === "sheets" ? S.on : 1;
          shown += (on - shown) * damp(6, f);
          const l3 = [[1, 0.06, 0.05], [0.05, 1, 0.08], [0.07, 0.12, 1.15]], alive = [p === "s4" || p === "done" && S.off ? 0 : 1, 1, 1];
          if (p === "s4") S.off = 1;
          if (p === "b1") S.off = 0;
          for (let i = 0; i < 3; i++) {
            if (col) wall.light(i, S.lamps[i + 1], new T.Color(...l3[i]).getHex(), 0.72 * alive[i]);
            else wall.light(i, S.lamps[0], "#fff0c8", i ? 0 : 0.92 * shown);
          }
          spots[0].m.color.set("#fff0c4").multiplyScalar(0.2 + shown * 1.2);
          ["#ff4a3a", "#43ff7a", "#4f7dff"].forEach((h, i) => spots[i + 1].m.color.set(h).multiplyScalar(alive[i] ? 1.3 : 0.2));
          if (col) {
            const amb = 0.05;
            l3.forEach((_, i) => {
              const sum = [0, 1, 2].map((k) => amb + l3.reduce((a2, l, j) => a2 + l[k] * alive[j], 0)), wo = [0, 1, 2].map((k) => amb + l3.reduce((a2, l, j) => a2 + (j === i ? 0 : l[k] * alive[j]), 0));
              sh.lamp(i, S.lamps[i + 1]);
              sh.M[i].uniforms.tint.value.setRGB(...wo.map((v, k) => clamp(v / sum[k], 0.03, 1) ** (1 / 1)));
              rd.on[i] = !!alive[i];
            });
          } else {
            sh.lamp(0, S.lamps[0], "#1b1714");
            rd.on[0] = true;
            rd.on[1] = rd.on[2] = false;
          }
          sheets.forEach((s, i) => {
            shS[i].M[0].uniforms.tint.value.set(["#d5e6e4", "#8f8372", "#1b1714"][i]).lerp(C.set("#ffffff"), 1 - shown);
          });
          shF.M[0].uniforms.tint.value.set("#1b1714").lerp(C.set("#ffffff"), 1 - shown);
          if (gz !== null) {
            zt += Math.sign(gz - zt) * Math.min(Math.abs(gz - zt), f * 1.4);
            if (Math.abs(gz - zt) < 1e-3) gz = null;
          }
          if (!H.held && gz === null) {
            const w = S.k === "duck" ? zFor(3) : S.k === "bodies" ? zFor(pic().k) : null;
            if (w !== null && Math.abs(zt - w) < 0.09) zt += (w - zt) * damp(8, f);
          }
          z += (zt - z) * damp(12, f);
          if (col) {
            z = 1.4 + Math.sin(t * 0.8) * 0.5;
            aim.position.set(-1.9 + Math.sin(t * 0.8) * 0.25, 1.85, z);
            duck.rotation.y = Math.sin(t * 0.6) * 0.35;
          } else {
            aim.position.copy(aimP(z));
            duck.rotation.y = 0;
            if (S.k === "duck") aim.position.y -= 0.5;
          }
          slab.position.y = -0.77;
          const q = aimP(z), a = aimP(zFor(1.4)).clone(), b2 = aimP(zFor(3.7)).clone();
          rail.position.set((a.x + b2.x) / 2, 0.05, (a.z + b2.z) / 2);
          rail.rotation.y = Math.atan2(b2.x - a.x, b2.z - a.z);
          rail.scale.z = a.distanceTo(b2) / 5.4 * 1.05;
          const ax = aimP(z);
          cart.position.set(ax.x, 0.16, z);
          cart.rotation.y = rail.rotation.y;
          void q;
          rh.home.set(B.position.x + ax.x * sc, 0.2 * sc, B.position.z + z * sc);
          {
            const h = col ? aim.position.y : aim.position.y - (S.k === "bodies" ? 0.78 : 0);
            pole.visible = S.k !== "sheets" && duck.visible || S.k === "bodies";
            pole.position.set(aim.position.x, 0, z);
            pole.scale.y = Math.max(0.1, h);
          }
          if (S.k === "bodies") {
            KINDS.forEach((k) => {
              const b = bodies[k], it = b.it;
              if (b.slot !== null) {
                B.localToWorld(W.set(aim.position.x, aim.position.y - 0.72 + b.slot * 0.7, z));
                it.home.copy(W);
                if (H.held !== it && H.busy !== it) it.pos.copy(W);
              } else it.home.set(b.table[0], 0, b.table[1]);
              b.cur += (b.r - b.cur) * damp(12, f);
              turnBody(b.spin, b.k, b.cur % 1 ? b.cur : b.r);
              if (b.k !== "cone" && Math.abs(b.cur - b.r) > 0.02) {
                if (b.k === "cube") b.spin.rotation.set(0, b.cur * Math.PI / 2, 0);
                else b.spin.rotation.set((b.r % 2 ? b.cur - b.r + 1 : b.r - b.cur) * Math.PI / 2, 0, 0);
              }
              cb[k].on[0] = b.slot !== null;
            });
            if (p === "build") {
              time += f;
              const good = fits() && size(), key = fits() + "|" + size() + (kNow() < pic().k);
              if (key !== S.key) {
                S.key = key;
                c.refresh();
              }
              if (good && !H.held && !H.busy) {
                hold += f;
                if (hold > 0.5) {
                  hold = 0;
                  c.chord(true, 523 + pi * 70);
                  B.localToWorld(W.set(0.75, 3, -1));
                  fx.spark(W.x, W.y, W.z, 90, 3.6, "#ffd34d");
                  c.go("bravo");
                }
              } else hold = 0;
            }
            if (p === "bravo" && S.t > 2.4) {
              if (pi < 2) {
                pi++;
                nextPic();
                c.go("build");
              } else {
                const s = Math.round(time);
                c.addRun({ k: "theatre", n: s });
                c.win({ theatre: 1, s });
              }
            }
            gm[0].M[0].uniforms.tint.value.set(fits() && size() ? "#7dffb4" : "#ffc02e");
          }
          if (p === "size") {
            if (Math.abs(kNow() - 3) < 0.05 && !H.held) {
              hold += f;
              if (hold > 0.5) {
                hold = 0;
                c.chord(true, 560);
                c.go("size2");
              }
            } else hold = 0;
          }
          if (p === "s1" && S.t > 6.4) c.go("size");
          if (p === "size2" && S.t > 4.2) c.go("b3");
          if (p === "s3" && S.t > 9.5) c.go("b4");
          if (p === "s3" && S.t > 4.5 && !S.r3) {
            S.r3 = 1;
            c.refresh();
          }
          if (p === "b3") S.r3 = 0;
          if (p === "s4" && S.t > 5.5) {
            c.addRun({ k: "wall", n: 1 });
            c.win({ wall: 1 });
          }
          GW.updateMatrixWorld(true);
          sh.tick();
          shB.tick();
          shF.tick();
          shS.forEach((q2) => q2.tick());
          gm[0].tick();
        } else {
          const o = ord(), X = B.position.x, sw = P.set(X - 40 * sc, 3 * sc, 0).clone(), sea = S.phase !== "done" ? o.k === "year" : true;
          if (S.go && p === "order") {
            const d = o.k === "moon" ? wrap(o.e - e) : o.k === "earth" ? wrap(o.g - gA) : (o.m - m + 18) % 12 - 6, st = Math.min(Math.abs(d), f * (o.k === "year" ? 2.4 : 60)) * Math.sign(d);
            if (o.k === "moon") e += st;
            else if (o.k === "earth") gA += st;
            else m = (m + st + 12) % 12;
            if (Math.abs(d) < 0.02) S.go = 0;
          } else if (p === "order" && !H.held && ok()) {
            if (o.k === "moon") e += wrap(o.e - e) * damp(6, f);
            else if (o.k === "earth") gA += wrap(o.g - gA) * damp(6, f);
            else m = (m + ((o.m - m + 18) % 12 - 6) * damp(6, f) + 12) % 12;
          }
          sun.tick(f);
          ecl.tick(f);
          ear.U.sun.value.copy(sw);
          moon.U.sun.value.copy(sw);
          const R0 = sea ? 1.32 : 0.62;
          ear.g.scale.setScalar(R0);
          eW.position.set(E0[0], E0[1], 0);
          const pa = Math.atan2(-ear.pin.position.z, ear.pin.position.x);
          if (sea) {
            const mA = (m - 5.7) / 12 * 6.28318, tl = 23.44 * R;
            eW.rotation.set(Math.sin(mA) * tl, 0, Math.cos(mA) * tl);
            spin += f * 0.9;
            ear.g.rotation.set(0, spin, 0);
            ear.U.mr.value = 0;
            const r = Math.cos(LAT * R) * R0 * 1.05, y = Math.sin(LAT * R) * R0 * 1.05;
            for (let i = 0; i < 60; i++) {
              const a = i / 60 * 6.28318;
              dots.setMatrixAt(i, M4.makeTranslation(Math.cos(a) * r, y, Math.sin(a) * r));
              W.set(Math.cos(a) * r, y, Math.sin(a) * r).applyEuler(eW.rotation);
              dots.setColorAt(i, C.set(W.x < 0 ? "#ffd23f" : "#5a74c8"));
            }
            dots.instanceMatrix.needsUpdate = dots.instanceColor.needsUpdate = true;
            const d = -(m - 5.7) / 12 * 6.28318 * -1;
            dEarth.position.set(Math.cos(d) * 0.62, Math.sin(d) * 0.62, 0.05);
            seen.say(MONTHS[Math.floor(m) % 12]);
          } else {
            eW.rotation.set(Math.PI / 2, 0, 0);
            ear.g.rotation.set(0, gA * R - pa, 0);
            const a = Math.PI + e * R;
            moon.g.position.set(E0[0] + Math.cos(a) * OR, E0[1] + Math.sin(a) * OR, 0);
            moon.g.getWorldPosition(ear.U.moon.value);
            ear.U.mr.value = 0.27 * sc;
            const de = Math.abs(wrap(e)), df = Math.abs(wrap(e - 180)), rd2 = clamp((7.5 - df) / 4, 0, 1), eS = clamp((12 - de) / 5, 0, 1);
            moon.U.red.value = see.U.red.value = rd2;
            see.U.loc.value.set(Math.sin(e * R), 0, -Math.cos(e * R));
            see.g.position.set(SP[0] - wrap(e) * 0.1 * eS, SP[1], 0);
            ecl.g.visible = eS > 0.02;
            ecl.g.scale.set(eS, eS, 0.06);
            seen.say(o.k === "earth" ? `${String(Math.floor((gA % 360 + 360) % 360 / 15)).padStart(2, "0")}:${String(Math.floor((gA % 360 + 360) % 360 / 15 % 1 * 60)).padStart(2, "0")}` : "Seen from Georgia");
          }
          ti.moon.home.set(X + moon.g.position.x * sc, moon.g.position.y * sc, 0.1);
          ti.moon.cy = E0[1] * sc - ti.moon.home.y;
          S.mx = 0;
          ti.moon.home.x = X + E0[0] * sc;
          ti.moon.hit.position.set((moon.g.position.x - E0[0]) * sc, 0, 0);
          ti.moon.home.y = E0[1] * sc;
          ti.moon.cy = 0;
          ti.moon.hit.position.y = (moon.g.position.y - E0[1]) * sc;
          for (let i = 0; i < 40; i++) {
            const u = (t * 0.12 + i * 0.618) % 1, y = 3 + (i % 9 - 4) * 0.5, x = -3.2 + u * 6.6, hid = !sea && (Math.abs(y - E0[1]) < 0.6 && x > E0[0] - 0.5 || Math.abs(y - moon.g.position.y) < 0.26 && x > moon.g.position.x) || sea && Math.abs(y - E0[1]) < 1.28 && x > E0[0] - Math.sqrt(Math.max(0, 1.7 - (y - E0[1]) ** 2)) || x > 2.4;
            const k = hid ? 0 : Math.min(1, Math.min(u, 1 - u) * 8);
            beams.setMatrixAt(i, M4.makeScale(k, k, 1).setPosition(x, y, -0.12));
          }
          beams.instanceMatrix.needsUpdate = true;
          if (p === "order") {
            time += f;
            if (ok() && !H.held) {
              hold += f;
              if (hold > 0.7) {
                hold = 0;
                S.go = 0;
                c.chord(true, 480 + oi * 40);
                B.localToWorld(W.set(E0[0], E0[1], 1));
                fx.spark(W.x, W.y, W.z, 60, 3.2, "#ffe38a");
                c.go("served");
              }
            } else hold = 0;
          }
          if (p === "served" && S.t > 4.4) {
            if (oi < 6) {
              oi++;
              c.go("order");
            } else {
              const s = Math.round(time);
              c.addRun({ k: "sky", n: s });
              c.win({ sky: 1, s });
            }
          }
        }
        const dk = sky() ? 0.5 : S.k === "sheets" && !S.on ? 0.42 : 0.6;
        stage.dim += (dk - stage.dim) * damp(4, f);
        L0.set(B.position.x + 0.7 * sc, 3 * sc, -1);
        return { look: p === "done" ? null : L0, wow: p === "bravo" || p === "s3" && S.t < 3 ? 0.7 : 0 };
      },
      over: (r) => r.wall ? "Shadows can be colourful!" : r.theatre ? `Three pictures in ${r.s} seconds!` : `Seven orders in ${r.s} seconds!`,
      after: (r) => r.wall ? [["Secret shadows", "theatre"], ["Order the sky", "sky"]] : r.theatre ? [["New pictures", "theatre"], ["Order the sky", "sky"]] : [["Faster", "sky"], ["Secret shadows", "theatre"]],
      next: [["Secret shadows", "Two bodies, one picture", "secret", "theatre"], ["Order the sky", "Full moon, please!", "sky", "sky"], ["Why does the Moon change?", "Light, Moon, seasons", "film"]],
      card: (r) => r.wall ? { big: "3 ×", n: 3, unit: "", label: "as big, because the wall is 3 times as far", say: S.right ? "You also knew the colour of the wall." : "Without red, white turns into cyan.", bars: [{ name: "Red hidden", v: 1, text: "cyan", fill: "#2fd4e0" }, { name: "Green hidden", v: 1, text: "pink", fill: "#ff5ad0" }, { name: "Blue hidden", v: 1, text: "yellow", fill: "#ffd83a" }], ask: ASK[0] } : r.theatre ? { n: r.s, unit: "s", label: "for three secret pictures", say: "One body has many shadows. It depends on how you turn it.", bars: pics.map((q, i) => ({ name: q.say, v: q.k, text: `× ${q.k.toFixed(1)}`, fill: ["#ffc02e", "#2f86de", "#1f9d61"][i], main: !i })), ask: ASK[1] } : { n: r.s, unit: "s", label: "for seven orders", say: "The whole sky dances to your hand.", bars: [{ name: "Longest day in Georgia", v: 15, text: "15 h", fill: "#ffd23f", main: true }, { name: "Shortest day in Georgia", v: 9, text: "9 h", fill: "#5a74c8" }], ask: ASK[2] },
      stats: () => !sky() ? S.k === "sheets" ? [["see-through", "glass"], ["cloudy", "paper"], ["solid", "wood"]] : S.k === "colour" ? [["red", "lamp 1"], ["green", "lamp 2"], ["blue", "lamp 3"]] : [[`× ${kNow().toFixed(2)}`, "shadow"], [S.k === "duck" ? "× 3.00" : `${pi + 1} / 3`, S.k === "duck" ? "wanted" : "picture"], S.k === "duck" ? [`${(LAMP[2] - z).toFixed(1)} dm`, "lamp to duck"] : [`${Math.round(time)} s`, "time"]] : ord().k === "year" ? [[MONTHS[Math.floor(m) % 12], "month"], [`${Math.floor(dayHours(m))} h ${String(Math.floor(dayHours(m) % 1 * 60)).padStart(2, "0")}`, "daylight in Georgia"], [`${Math.round(noonHeight(m))}°`, "Sun at noon"]] : ord().k === "earth" ? [[`${Math.floor((gA % 360 + 360) % 360 / 15)} h`, "time in Georgia"], [Math.sin((gA - 90) * R) >= -1e-3 && (gA % 360 + 360) % 360 >= 90 && (gA % 360 + 360) % 360 <= 270 ? "day" : "night", "in Georgia"], [`${oi} / 7`, "served"]] : [[`${Math.round(lit(e) * 100)} %`, "of the Moon is bright"], [`${((e % 360 + 360) % 360 / 360 * 29.5).toFixed(1)}`, "days after new moon"], [`${oi} / 7`, "served"]],
      chartEmpty: "Every picture and every sky lands here.",
      row: (r) => r.k === "theatre" ? ["Secret shadows", `${r.n} s`, 4e3 / Math.max(40, r.n), "#ffc02e"] : r.k === "sky" ? ["Order the sky", `${r.n} s`, 6e3 / Math.max(60, r.n), "#5a74c8"] : ["Light and wall", "✓", 100, "#2fd4e0"],
      debug: { size: (k) => {
        zt = z = zFor(k);
      }, put(k, s, r = 0) {
        const b = bodies[k], o = slotOf(s);
        if (o) {
          o.slot = null;
          o.it.onAuto = null;
        }
        b.slot = s;
        b.r = r;
        b.it.ask = false;
        b.it.onAuto = () => turnIt(b);
        c.refresh();
      }, pic, goSky: () => {
        S.go = 1;
      }, ord }
    };
    function slot(s) {
      const a = aimP(z), x = B.position.x + a.x * sc, y = (a.y - 0.72 + s * 0.7) * sc;
      return { slot: s, x, z: B.position.z + z * sc, top: y + 0.5 * sc, bottom: () => y, r: 0.5 * sc, place: true, label: s ? "on top" : "below" };
    }
  }
});
export {
  shad_lab_default as default
};
