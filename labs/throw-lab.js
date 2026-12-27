// app/labs/throw-lab.js
import * as T from "three";
import { V, clamp, damp, mix, calm } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { label } from "../core/rice.js";
import { makeGround, makeGlobe, makeHammer, makeFeather, makeRig, makeHoop, makeBall, makeArrow, makeDots, makeDuck, makeWeigh, makeTrail, makePeak, makeSat, createThrowFilm } from "../core/worlds.js";

// app/labs/throw-physics.js
var WORLDS = { earth: { name: "Earth", g: 9.81, air: 1, k: 0, orbit: 7.9, away: 11.2, d: 12742, c: "#4fa3ff" }, moon: { name: "Moon", g: 1.62, air: 0, k: 1, orbit: 1.68, away: 2.38, d: 3475, c: "#c9ccd2" }, mars: { name: "Mars", g: 3.71, air: 0, k: 2, orbit: 3.55, away: 5.03, d: 6779, c: "#ff8a5c" }, jupiter: { name: "Jupiter", g: 24.8, air: 0, k: 3, orbit: 42.1, away: 59.5, d: 139820, c: "#e8b98a" } };
var WK = Object.keys(WORLDS);
var HIGH = 4.2;
var fall = (g, t) => 0.5 * g * t * t;
var feather = (g, t, vt = 1.25) => {
  const k = g / vt;
  return vt * t - vt / k * (1 - Math.exp(-k * t));
};
var path = (v, deg, g, t) => {
  const a = deg * Math.PI / 180;
  return [v * Math.cos(a) * t, v * Math.sin(a) * t - 0.5 * g * t * t];
};
var needs = (dx, dy, deg, g) => {
  const a = deg * Math.PI / 180, q = dx * Math.tan(a) - dy;
  return q > 0 ? Math.sqrt(g * dx * dx / (2 * Math.cos(a) ** 2 * q)) : Infinity;
};
function orbit(v, dt = 4e-3, max = 60) {
  let x = 0, y = 1, vx = v, vy = 0, far = 1, turn = 0, last = Math.PI / 2;
  const P = [[x, y]];
  for (let t = 0; t < max; t += dt) {
    const r = Math.hypot(x, y), a = -1 / r ** 3;
    vx += a * x * dt;
    vy += a * y * dt;
    x += vx * dt;
    y += vy * dt;
    const q = Math.hypot(x, y), an = Math.atan2(y, x);
    let d = last - an;
    if (d < -3) d += 2 * Math.PI;
    if (d > 3) d -= 2 * Math.PI;
    turn += d;
    last = an;
    far = Math.max(far, q);
    if (P.length < 4e3) P.push([x, y]);
    if (q < 0.9) return { kind: "down", P, turn, far };
    if (turn >= 2 * Math.PI) return { kind: Math.abs(far - 1) < 0.06 && v > 0.97 ? "circle" : "round", P, turn, far };
    if (q > 3.4 && v >= 1.4142) return { kind: "away", P, turn, far };
  }
  return { kind: "round", P, turn, far };
}
var deal = (last) => {
  const L = WK.filter((k) => k !== last);
  return L[Math.floor(Math.random() * L.length)];
};

// app/labs/throw-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Gravity pulls everything down with the same acceleration, whether it is heavy or light, resting, thrown or in orbit.</p></div>
<div><h3>How the rounds work</h3><p><b>Drop it:</b> a hammer and a feather, first on Earth with air, then on the Moon without air. The dots mark equal times.</p><p><b>The hidden world:</b> the duck has the same mass everywhere, but not the same weight. The scales and its jumps tell where it is.</p><p><b>Into the hoop:</b> pull the ball back like a rubber band and let go, or use the buttons. Ten throws, and a new hoop after every hit.</p><p><b>Never land:</b> throw from a very high mountain, faster and faster. Five jobs with as few throws as possible.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Measure the gaps between the dots.</b> They grow like 1, 3, 5, 7.</li><li><b>Divide weight by mass.</b> The result is g of that world, whatever stands on the scales.</li><li><b>Keep the speed and change only the angle.</b> Which angle flies furthest?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does the feather fall slowly on Earth?</li><li>Would you be lighter or thinner on the Moon?</li><li>Astronauts float. Is there no gravity up there?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Drop a book with a small sheet of paper on top of it: they land together, because the book pushes the air away. Drop things only onto a soft mat, and nobody stands below. Film it in slow motion and mark the pictures.</p></div>
<div><h3>Where it fits</h3><p>Grades 5 to 11: gravity, weight and mass, free fall, throwing, satellites (NGSS 5-PS2-1, MS-PS2-4, MS-ESS1-2, HS-PS2-4 and HS-ESS1-4, AP Physics 1 units 1 and 2). In Georgia: grade 9, free fall, gravitation, bodies thrown at an angle, first cosmic velocity.</p></div>
<div><h3>What is real and what is simplified</h3><p>One square of the field is as wide as in life, the times are real times, and g is 9.8, 1.6, 3.7 and 24.8 N/kg. The ball flies without air. Nobody can stand on Jupiter, it has no ground: we take the top of its clouds. The mountain is drawn far too high, and the speeds are for an orbit just above the ground. All worlds are drawn equally large. In the result you see how large they really are.</p></div>`;
var LEARNED = ["Without air, heavy and light things fall equally fast.", "Mass stays the same everywhere, weight does not.", "A satellite falls all the time, but always past the Earth."];
var ASK = [
  { q: "Why did both land together on the Moon?", right: "There is no air there", wrong: ["There is no gravity there", "The feather is heavier there"], why: "The Moon does pull, only six times weaker. Without air nothing holds the feather back, so both fall in the same way." },
  { q: "You fly to the Moon. What changes?", right: "My weight, not my mass", wrong: ["My mass, not my weight", "Both get smaller"], why: "You are made of just as much stuff as before. The Moon only pulls you less, so the scales show less." },
  { q: "The ball flies through the air. What pulls it while it goes up?", right: "Only gravity, downwards", wrong: ["The force of the throw", "Nothing at all"], why: "After letting go, your hand does nothing any more. Gravity makes the ball slower on the way up and faster on the way down." },
  { q: "Why does a satellite not fall down?", right: "It falls, but past the Earth", wrong: ["There is no gravity up there", "Its engine holds it up"], why: "It flies so fast sideways that the ground curves away just as quickly as it falls. That is an orbit." }
];
var GOALS = [{ w: "earth", say: "Throw it all the way round the Earth.", ok: (o) => o.kind === "round" || o.kind === "circle" }, { w: "earth", say: "Now make the orbit a circle.", ok: (o) => o.kind === "circle" }, { w: "earth", say: "Send it away for ever.", ok: (o) => o.kind === "away" }, { w: "moon", say: "The Moon. How fast is an orbit here?", ok: (o) => o.kind === "round" || o.kind === "circle" }, { w: "jupiter", say: "Jupiter, the giant. Make an orbit!", ok: (o) => o.kind === "round" || o.kind === "circle" }];
var FEET = 0.34;
var START = [-3.9, 1.65];
var HUES = ["#e8462a", "#1f6fe0", "#8a3fd0", "#1f6fe0", "#e8462a"];
var throw_lab_default = kitLab({
  id: "throw",
  title: "Moon basketball",
  blurb: "Same throw, another world. Can you still hit the hoop?",
  topic: "Gravity, falling and throwing",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createThrowFilm, at: [7, 14, 21, 29], end: 37, captions: [[0, "Pictures at equal times. The gaps get longer and longer: falling things get faster all the time."], [7, "The heavy one is pulled harder. But it is also harder to get moving, and both cancel out exactly."], [14, "A throw is two movements at once: evenly sideways, and falling downwards."], [21, "Throw faster and it lands further away. Fast enough, and the round Earth bends away under it."], [29, "The same four worlds at their real sizes. The larger one often pulls harder, too."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, F = new T.Group(), ground = makeGround(), globe = makeGlobe(1), rig = makeRig(HIGH), ham = makeHammer(), fea = makeFeather(), dotsH = makeDots(40, "#e0401a", 0.1), dotsF = makeDots(60, "#2457d6", 0.085), hoop = makeHoop(), ball = makeBall(), arrow = makeArrow(), dots = makeDots(150, "#ffffff", 0.055), old = makeDots(150, "#ffb27a", 0.05), duck = makeDuck(), weigh = makeWeigh(), big = makeGlobe(1.62, stage.quality > 1 ? 56 : 90), peak = makePeak(), trail = makeTrail("#e8462a"), sats = GOALS.map(() => makeSat()), rings = GOALS.map((_, i) => makeTrail(HUES[i], 1200)), tag = label(0.62, 700, 84), tag2 = label(0.52, 700, 84), fx = createBlaze(group, stage, { flames: 1, sparks: 90, puffs: 50, drops: 20 }), L0 = V(), BP = V(), SKY = new T.Group();
    F.add(ground.g, rig.g, ham, fea, dotsH.im, dotsF.im, hoop.g, ball, arrow.g, dots.im, old.im, duck, weigh.g, globe.g, tag, tag2);
    SKY.add(big.g, peak, trail.pts, ...sats, ...rings.map((r) => r.pts));
    group.add(F, SKY);
    const grip = new T.Group();
    grip.userData = { mouth: 0.7, hit: [0.75, 1] };
    H.add("ball", grip, { kind: "aim", name: "Pull back and let go", quiet: false });
    const pull = H.items.ball;
    pull.off = V(0, 0, 0);
    let world = "earth", stageNo = 0, t0 = 0, y0 = [0, 0], down = [0, 0], next = 0, hid = "earth", kg = 5, asked = 0, right = 0, streak = 0, asks = 0, jump = 0, ang = 55, vel = 8, fly = null, hx = 3, hy = 2.6, shots = 0, hits = 0, combo = 0, v = 0.8, run = null, ri = 0, goal = 0, throws = 0, made = [], open = 0, hopT = 0, won = false;
    const W = () => WORLDS[world], hoops = () => S.mode === "hoop", drops = () => S.mode === "drop", heavy = () => S.mode === "weigh", orb = () => S.mode === "orbit";
    const set = () => {
      rig.g.visible = ham.visible = fea.visible = dotsH.im.visible = dotsF.im.visible = drops();
      hoop.g.visible = ball.visible = dots.im.visible = old.im.visible = hoops();
      arrow.g.visible = hoops() && S.phase === "aim" || orb() && S.phase === "speed";
      duck.visible = weigh.g.visible = heavy();
      F.visible = !orb();
      SKY.visible = orb();
      globe.g.visible = !orb() && S.phase !== "where";
      tag.visible = !orb();
      tag2.visible = heavy() || hoops();
      if (orb() !== (arrow.g.parent === SKY)) (orb() ? SKY : F).add(arrow.g);
    };
    const go = (w, flip = true) => {
      world = w;
      flip ? ground.turn(W().k) : ground.set(W().k);
      globe.U.k.value = W().k;
      big.U.k.value = W().k;
      tag.say(W().name);
      set();
    };
    const hang = () => {
      y0 = [HIGH, HIGH];
      down = [0, 0];
      t0 = -1;
      next = 0;
      open = 0;
      dotsH.clear();
      dotsF.clear();
    }, letGo = () => {
      t0 = 0;
      open = 1;
      c.sound.pop(300, 0.08, 1);
    };
    const max = () => 2.6 * Math.sqrt(W().g * 1) + 3, newHoop = () => {
      hx = 1.2 + Math.random() * 3;
      hy = 1.7 + Math.random() * 1.5;
      ang = 55;
      vel = clamp(needs(hx - START[0], hy - START[1], 55, W().g) * (0.72 + Math.random() * 0.12), 1, max());
      fly = null;
      c.go("aim");
    }, shoot = () => {
      if (S.phase !== "aim") return;
      fly = { t: 0, a: ang, v: vel, next: 0 };
      old.clear();
      shots++;
      const M = new T.Matrix4(), q = V();
      for (let i = 0; i < dots.im.count; i++) {
        dots.im.getMatrixAt(i, M);
        q.setFromMatrixPosition(M);
        old.add(q.x, q.y);
      }
      dots.clear();
      c.sound.pop(260, 0.12, 1.4);
      c.go("fly");
    }, turnBy = (da, dv) => {
      ang = clamp(ang + da, 10, 85);
      vel = clamp(vel + dv * max() * 0.035, 0.5, max());
      c.sound.pop(440 + ang * 3, 0.04, 1.1);
      c.refresh();
    };
    const newDuck = () => {
      hid = deal(hid);
      kg = 1 + Math.floor(Math.random() * 9);
      jump = 0;
      hopT = 0;
      world = hid;
      ground.set(4);
      tag.say("?");
      tag2.say(`${kg} kg`);
      globe.g.visible = false;
      c.go("where");
    }, tell = (k) => {
      won = k === hid;
      asked++;
      if (won) {
        right++;
        streak++;
        c.chord(true, 660);
      } else {
        streak = 0;
        c.sound.pop(210, 0.12, 0.7);
      }
      go(hid);
      c.go("tell");
    };
    const fire = () => {
      if (S.phase !== "speed") return;
      run = orbit(v);
      ri = 0;
      throws++;
      trail.clear();
      c.sound.pop(240, 0.12, 1.4);
      c.go("round");
    }, faster = (d) => {
      v = clamp(Math.round((v + d) * 1e3) / 1e3, 0.3, 1.7);
      c.sound.pop(300 + v * 260, 0.04, 1.1);
      c.refresh();
    }, job = () => {
      v = goal ? 0.8 : 0.6;
      made[goal] = null;
      go(GOALS[goal].w);
      trail.clear();
      c.go("speed");
    };
    const at = (x, y, z = 0) => F.localToWorld(BP.set(x, y, z));
    return {
      first: "drop",
      views: (m) => m,
      modes: { drop() {
        stageNo = 0;
        go("earth", false);
        hang();
        c.go("bet1");
      }, weigh() {
        asked = right = streak = 0;
        go("earth", false);
        newDuck();
      }, hoop() {
        go("earth", false);
        shots = hits = combo = 0;
        dots.clear();
        old.clear();
        newHoop();
      }, orbit() {
        goal = 0;
        throws = 0;
        made = [];
        rings.forEach((r) => r.clear());
        job();
      } },
      phases: {
        bet1: { step: 1, enter: set, hint: "A hammer and a feather on Earth. Which one lands first?", buttons: [["Hammer", c.bet("g1", 1, "fall1")], ["Feather", c.bet("g1", 0, "fall1")], ["Both together", c.bet("g1", 0, "fall1")]] },
        fall1: { step: 2, quiet: true, enter: letGo, hint: () => down[0] ? down[1] ? "The hammer wins. The air holds the feather back." : "The feather takes its time…" : "Falling…" },
        bet2: { step: 3, enter: hang, hint: "Now the Moon. There is no air. Which one lands first?", buttons: [["Hammer", c.bet("right", 0, "fall2")], ["Feather", c.bet("right", 0, "fall2")], ["Both together", c.bet("right", 1, "fall2")]] },
        fall2: { step: 4, quiet: true, enter: letGo, hint: () => down[1] ? "Together! Look at the dots: equal times, longer and longer gaps." : "Real time. The Moon pulls six times weaker…" },
        where: { enter: set, hint: () => `The duck has a mass of ${kg} kg. The scales show ${Math.round(kg * W().g * 10) / 10} N. Where is it?`, buttons: WK.map((k) => [WORLDS[k].name, () => tell(k)]) },
        tell: { quiet: true, enter: set, hint: () => `${won ? "Right!" : "No."} ${Math.round(kg * W().g * 10) / 10} N on ${kg} kg makes ${W().g} for every kilogram. That is ${W().name}.` },
        aim: { enter: set, items: ["ball"], next: () => ({ key: "ball", to: { x: pull.home.x, z: 0, top: 2, r: 1, bottom: () => 1, label: "the hoop" }, go: () => {
          ang = 55;
          vel = needs(hx - START[0], hy - START[1], 55, W().g);
          shoot();
        } }), hint: () => `${W().name}. Pull the ball back and let go. ${vel.toFixed(1)} m/s at ${Math.round(ang)}°.`, buttons: [["Flatter", () => turnBy(-3, 0), "aid"], ["Steeper", () => turnBy(3, 0), "aid"], ["Slower", () => turnBy(0, -1), "aid"], ["Faster", () => turnBy(0, 1), "aid"], ["Throw!", () => shoot(), "aid"]], stuck: "Pull the ball back, or press Throw." },
        fly: { quiet: true, enter: set, hint: () => fly?.hit ? combo > 1 ? `${combo} in a row!` : "Hit!" : fly?.end ? fly.short ? "Too short." : "Too far." : "It flies…" },
        speed: { enter: set, hint: () => `${GOALS[goal].say} ${(v * W().orbit).toFixed(1)} km/s`, buttons: [["−", () => faster(-0.05)], ["+", () => faster(0.05)], ["a little −", () => faster(-0.01)], ["a little +", () => faster(0.01)], ["Throw!", () => fire(), true]], stuck: "Choose a speed and press Throw." },
        round: { quiet: true, enter: set, hint: () => run?.said || "It falls, and falls…" },
        done: { enter: set, items: [] }
      },
      targets: () => [],
      onAim(i, p) {
        if (S.phase !== "aim") return;
        const q = F.worldToLocal(BP.copy(p));
        const dx = START[0] - q.x, dy = START[1] - q.y, l = Math.hypot(dx, dy);
        if (l < 0.12) return;
        ang = clamp(Math.atan2(dy, dx) * 180 / Math.PI, 5, 88);
        vel = clamp(l / 2, 0.06, 1) * max();
        c.refresh();
      },
      onShoot: () => shoot(),
      onTap: () => shoot(),
      layout(n) {
        const s = n ? 0.62 : 1;
        F.scale.setScalar(s);
        F.position.set(n ? 0 : hoops() ? -1.1 : -0.4, FEET - 0.17, 0);
        SKY.position.set(n ? 0 : -1.7, n ? 3.7 : 3.85, -0.2);
        SKY.scale.setScalar(n ? 0.84 : 0.98);
        const rx = drops() ? -1.4 : 0;
        rig.g.position.x = rx;
        weigh.g.position.set(-1.2, 0.17, 0);
        globe.g.position.set(hoops() ? -0.4 : drops() ? -4.3 : 2.6, drops() ? 2 : hoops() ? 4.9 : 3.5, hoops() ? -1.6 : -0.6);
        globe.g.scale.setScalar(hoops() ? 0.8 : 1);
        tag.position.copy(globe.g.position).add(V(0, -1.32, 0.8));
        const p = V(START[0] * s + F.position.x, START[1] * s + F.position.y - 0.5 * s, 0);
        return { items: hoops() ? { ball: [p.x, 0, p.y] } : {}, elephant: orb() ? n ? [0.5, 2.5, -3, -0.3] : [1, 4.4, -0.6, -0.45] : hoops() ? n ? [0.5, -2.6, -2.7, 0.5] : [0.86, -6.5, -1.7, 0.75] : n ? [0.5, 2.3, -3.2, -0.2] : [1, 4.2, -2.6, -0.35], frame: orb() ? { tall: n ? 7.4 : 6.9, wide: n ? 7 : 13.4, lift: n ? 3.3 : 3.1, z: 0 } : hoops() ? { tall: n ? 6.2 : 6.6, wide: n ? 7.3 : 14.6, lift: n ? 2.2 : 2.9, z: 0 } : { tall: n ? 6 : 6.7, wide: n ? 7.2 : 13.6, lift: n ? 2.2 : 2.9, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        ground.tick(f);
        globe.tick(f);
        big.tick(f);
        hoop.tick(f);
        let look = null;
        if (drops()) {
          rig.tick(f, open);
          const X = rig.g.position.x, g = W().g;
          if ((p === "fall1" || p === "fall2") && S.t > 0.55) {
            const k = calm ? 1 : 1, was = t0;
            t0 += f * k;
            const h = [Math.min(HIGH, fall(g, t0)), Math.min(HIGH, W().air ? feather(g, t0) : fall(g, t0))];
            const dt = W().air ? 0.15 : 0.3;
            if (t0 >= next) {
              const q = next;
              if (fall(g, q) <= HIGH) dotsH.add(X - 1.62, HIGH - fall(g, q) + 0.3, 0.3);
              const ff = W().air ? feather(g, q) : fall(g, q);
              if (ff <= HIGH) dotsF.add(X + 1.62, HIGH - ff + 0.3, 0.3);
              next += dt;
            }
            h.forEach((q, i) => {
              y0[i] = HIGH - q;
              if (q >= HIGH && !down[i]) {
                down[i] = t0;
                c.sound.pop(i ? 700 : 130, i ? 0.05 : 0.22, i ? 1 : 0.5);
                if (!i) {
                  const w = at(X - 1.05, 0.2);
                  fx.steam(w.x, w.y, 0.3, 12, 0.8, 0.5, world === "moon" ? "#c9ccd2" : "#d8c9a0", 0.9);
                }
                c.refresh();
              }
            });
            void was;
            if (down[0] && down[1] && t0 > Math.max(...down) + 2.4) {
              if (p === "fall1") {
                go("moon");
                c.go("bet2");
              } else {
                c.addRun({ k: "drop", n: S.right ? 1 : 0 });
                c.win({ drop: 1, t: [down[0]] });
              }
            }
          }
          const flut = p === "fall1" && t0 > 0 && !down[1];
          ham.position.set(X - 1.05, y0[0] + 0.36, 0.2);
          fea.position.set(X + 1.05 + (flut ? Math.sin(t0 * 5.2) * 0.34 : 0), y0[1] + 0.42, 0.2);
          fea.rotation.z = flut ? Math.sin(t0 * 5.2 + 1.2) * 0.9 : down[1] ? 1.45 : Math.PI / 2 * 0;
          fea.rotation.y = flut ? Math.sin(t0 * 3) * 0.6 : 0.3;
          if (down[1]) fea.position.y = 0.27;
          look = at(X, y0[0] * 0.5 + y0[1] * 0.5, 0);
        }
        if (heavy()) {
          weigh.say(`${Math.round(kg * W().g * 10) / 10} N`);
          weigh.press(clamp(kg * W().g / 120, 0.05, 1));
          const V0 = 2.35;
          hopT += f;
          const T0 = 2 * V0 / W().g, cyc = T0 + 1.5, u = hopT % cyc - 1.2, y = u > 0 && u < T0 ? V0 * u - 0.5 * W().g * u * u : 0, sq = u > -0.25 && u <= 0 ? 1 - 0.22 * Math.sin((u + 0.25) / 0.25 * Math.PI) : 1;
          duck.position.set(-1.2, 0.78 + y, 0);
          duck.scale.set(1.5 / Math.sqrt(sq), 1.5 * sq, 1.5 / Math.sqrt(sq));
          if (y > jump) jump = y;
          tag2.position.set(-1.2, 1, 1.7);
          look = at(-1.2, 1.6 + y, 0);
          if (p === "tell" && S.t > 4.4) {
            if (asked >= 5) {
              c.addRun({ k: "weigh", n: right });
              c.win({ weigh: 1, right }, right > 2 ? void 0 : false);
            } else newDuck();
          }
        }
        if (hoops()) {
          hoop.set(hy - 0.17);
          hoop.g.position.set(hx, 0.17, 0);
          if (p === "aim") {
            ball.position.set(START[0], START[1], 0);
            const a = ang * Math.PI / 180, l = vel / max();
            if (H.held === pull) ball.position.set(START[0] - Math.cos(a) * l * 1.3, START[1] - Math.sin(a) * l * 1.3, 0);
            arrow.set(START[0] + Math.cos(a) * 0.35, START[1] + Math.sin(a) * 0.35, 0.4 + l * 1.9, a);
            tag2.say(`${vel.toFixed(1)} m/s`);
            tag2.position.set(START[0] + 0.5, START[1] - 0.85, 0.8);
            tag2.visible = true;
          } else tag2.visible = false;
          if (fly) {
            if (!fly.end) {
              const py = fly.y ?? START[1], px = fly.x ?? START[0];
              fly.t += f;
              if (fly.t >= fly.next) {
                const d2 = path(fly.v, fly.a, W().g, fly.next);
                dots.add(START[0] + d2[0], START[1] + d2[1]);
                fly.next += world === "jupiter" ? 0.04 : world === "earth" ? 0.07 : 0.14;
              }
              const d = path(fly.v, fly.a, W().g, fly.t);
              fly.x = START[0] + d[0];
              fly.y = START[1] + d[1];
              ball.position.set(fly.x, fly.y, 0);
              ball.rotation.z -= f * 6;
              if (!fly.hit && py >= hy && fly.y < hy) {
                const u = (py - hy) / Math.max(1e-4, py - fly.y), cx = mix(px, fly.x, u);
                if (Math.abs(cx - hx) < 0.4) {
                  fly.hit = true;
                  hits++;
                  combo++;
                  hoop.swish();
                  c.chord(true, 520 + combo * 40);
                  const w = at(hx, hy, 0);
                  fx.spark(w.x, w.y, 0.3, 40 + combo * 14, 2.6, "#ffd34d");
                  c.refresh();
                } else fly.short = cx < hx;
              }
              if (fly.hit && fly.y < hy) {
                ball.position.x = mix(ball.position.x, hx, 0.5);
              }
              if (fly.y < 0.42 || fly.x > 9 || fly.t > 14) {
                fly.end = S.t;
                if (fly.y > hy) fly.short = false;
                else if (!fly.hit && fly.short === void 0) fly.short = fly.x < hx;
                if (!fly.hit) combo = 0;
                c.sound.pop(150, 0.14, 0.6);
                const w = at(fly.x, 0.2);
                fx.steam(w.x, w.y, 0.3, 6, 0.5, 0.4, world === "moon" ? "#c9ccd2" : "#d8c9a0", 0.8);
                c.refresh();
              }
            } else if (S.t - fly.end > (fly.hit ? 0.9 : 1.1)) {
              if (shots >= 10) {
                c.addRun({ k: "hoop", n: hits });
                fly = null;
                c.win({ hoop: 1, hits }, hits > 3 ? void 0 : false);
              } else if (fly.hit) {
                dots.clear();
                go(deal(world));
                newHoop();
              } else {
                fly = null;
                c.go("aim");
              }
            }
          }
          look = at(ball.position.x, ball.position.y, 0);
        }
        if (orb()) {
          const R = 1.8, G = GOALS[goal];
          peak.position.set(0, 1.62, 0);
          if (p === "speed") {
            sats[goal].visible = true;
            sats[goal].position.set(0, R + 0.12, 0);
            sats[goal].rotation.set(0, 0, 0);
            arrow.set(0.2, R + 0.12, 0.3 + v * 0.95, 0);
          }
          if (p === "round" && run) {
            const n = run.P.length, sp = Math.max(1, Math.round(f * (calm ? 420 : 300)));
            const done = ri >= n - 1;
            if (!done) {
              for (let i = 0; i < sp && ri < n - 1; i++) {
                ri++;
                if (ri % 6 === 0) trail.add(run.P[ri][0] * R, run.P[ri][1] * R, 0);
              }
              const [x, y] = run.P[ri];
              sats[goal].position.set(x * R, y * R, 0);
              sats[goal].rotation.z = Math.atan2(y, x) - Math.PI / 2;
              if (ri >= n - 1) {
                run.at = S.t;
                run.ok = G.ok(run);
                run.said = run.ok ? run.kind === "away" ? "Gone for ever! It never comes back." : run.kind === "circle" ? "A perfect circle. It falls all the time and never lands." : "It comes round again! It never lands." : run.kind === "down" ? "It fell down. Faster!" : run.kind === "away" ? "Too fast, it is gone for ever." : goal === 2 ? "It comes back. Faster!" : "Nearly: the orbit is an egg, not a circle.";
                c.sound.pop(run.ok ? 620 : 150, 0.14, 1);
                if (run.ok) {
                  c.chord(true, 523 + goal * 50);
                  if (run.kind === "down") ;
                  made[goal] = run.kind === "away" ? null : { P: run.P, i: 0, w: G.w };
                  if (made[goal]) {
                    rings[goal].clear();
                    run.P.forEach((q, i) => {
                      if (i % 5 === 0) rings[goal].add(q[0] * R, q[1] * R, 0);
                    });
                    trail.clear();
                  }
                } else {
                  const w = SKY.localToWorld(BP.set(run.P[n - 1][0] * R, run.P[n - 1][1] * R, 0));
                  if (run.kind === "down") fx.steam(w.x, w.y, 0.4, 10, 0.5, 0.4, "#ffffff", 0.8);
                }
                c.refresh();
              }
            } else if (S.t - run.at > 2.6) {
              if (run.ok) {
                if (run.kind === "away") sats[goal].visible = false;
                goal++;
                run = null;
                if (goal >= GOALS.length) {
                  goal = GOALS.length - 1;
                  c.addRun({ k: "orbit", n: throws });
                  c.win({ orbit: 1, throws });
                } else job();
              } else {
                run = null;
                c.go("speed");
              }
            }
          }
          sats.forEach((s, i) => {
            const m = made[i];
            const on = m && m.w === world && (i !== goal || p === "done");
            rings[i].pts.visible = !!m && m.w === world;
            if (on) {
              m.i = (m.i + f * 300) % (m.P.length - 1);
              const [x, y] = m.P[Math.floor(m.i)];
              s.visible = true;
              s.position.set(x * R, y * R, 0);
              s.rotation.z = Math.atan2(y, x) - Math.PI / 2;
            } else if (i !== goal || p === "done") s.visible = false;
          });
          look = SKY.localToWorld(BP.copy(sats[Math.min(goal, 4)].position));
        }
        if (look) L0.lerp(look, damp(6, f));
        return { look: p === "done" ? null : L0, wow: hoops() && fly?.hit && S.t - (fly.end || S.t) < 0.8 ? 0.8 : p === "fall2" && down[1] ? 0.5 : 0 };
      },
      over: (r) => r.drop ? "Hammer and feather, side by side!" : r.weigh ? `${r.right} of 5 worlds found.` : r.hoop ? `${r.hits} hits in 10 throws!` : `All five jobs with ${r.throws} throws!`,
      after: (r) => r.drop ? [["The hidden world", "weigh"], ["Into the hoop", "hoop"]] : r.weigh ? [["Into the hoop", "hoop"], ["Five new worlds", "weigh"]] : r.hoop ? [["Ten new throws", "hoop"], ["Never land", "orbit"]] : [["Fewer throws", "orbit"], ["Into the hoop", "hoop"]],
      next: [["Into the hoop", "Ten throws, four worlds", "hoop", "hoop"], ["Never land", "Throw a satellite", "orbit", "orbit"], ["Why do they fall together?", "More pull, more mass", "film"]],
      card: (r) => r.drop ? { n: Math.round(r.t[0] * 10) / 10, unit: "s", label: "to fall 4.2 metres on the Moon, for both", say: S.right ? "You guessed right: together." : "Without air the feather is as fast as the hammer.", bars: WK.map((k) => ({ name: WORLDS[k].name, v: Math.sqrt(8.4 / WORLDS[k].g), text: `${Math.sqrt(8.4 / WORLDS[k].g).toFixed(1)} s`, fill: WORLDS[k].c, main: k === "moon" })), ask: ASK[0] } : r.weigh ? { n: r.right, unit: "/ 5", label: "worlds found", say: "Weight divided by mass tells you the world.", bars: WK.map((k) => ({ name: WORLDS[k].name, v: WORLDS[k].g, text: `${WORLDS[k].g} N/kg`, fill: WORLDS[k].c })), ask: ASK[1] } : r.hoop ? { n: r.hits, unit: "/ 10", label: "throws went in", say: r.hits > 6 ? "You could play on any world." : "Change one thing at a time: speed or angle.", bars: WK.map((k) => ({ name: WORLDS[k].name, v: 1 / WORLDS[k].g, text: `${(100 / WORLDS[k].g).toFixed(0)} m`, fill: WORLDS[k].c })), ask: ASK[2] } : { n: r.throws, unit: "", label: "throws for five jobs", say: "This is how large the worlds really are:", bars: WK.map((k) => ({ name: WORLDS[k].name, v: WORLDS[k].d, text: `${WORLDS[k].d} km`, fill: WORLDS[k].c })), ask: ASK[3] },
      stats: () => drops() ? [[`${W().g} m/s²`, "gets faster each second"], [`${Math.max(0, t0).toFixed(1)} s`, "falling"], [W().air ? "air" : "no air", "around it"]] : heavy() ? [[`${kg} kg`, "mass"], [`${Math.round(kg * W().g * 10) / 10} N`, "weight"], [`${jump.toFixed(1)} m`, "highest jump"]] : hoops() ? [[`${hits}`, "hits"], [`${10 - shots}`, "throws left"], [`${combo}`, "in a row"]] : [[`${(v * W().orbit).toFixed(1)} km/s`, "speed"], [`${goal + 1} / 5`, "job"], [`${throws}`, "throws"]],
      chartEmpty: "Every game of the class lands here.",
      row: (r) => r.k === "hoop" ? ["Into the hoop", `${r.n} / 10`, r.n * 10, "#ff8a2a"] : r.k === "weigh" ? ["The hidden world", `${r.n} / 5`, r.n * 20, "#4fa3ff"] : r.k === "orbit" ? ["Never land", `${r.n}`, 500 / r.n, "#ffd34d"] : ["Hammer and feather", r.n ? "✓" : "–", r.n ? 100 : 20, "#c9ccd2"],
      debug: { tell, hid: () => hid, shoot, perfect: () => {
        ang = 55;
        vel = needs(hx - START[0], hy - START[1], 55, W().g);
        shoot();
      }, fire, speed: (x) => {
        v = x;
        c.refresh();
      }, goal: () => goal, go }
    };
  }
});
export {
  throw_lab_default as default
};
