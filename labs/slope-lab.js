// app/labs/slope-lab.js
import * as T from "three";
import { V, clamp, mix, damp, ease } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet } from "../core/scene.js";
import { mesh, box } from "../core/kit.js";
import { playSet } from "../core/play.js";
import { label } from "../core/rice.js";
import { flesh, metal } from "../core/hero.js";
import { makeBuddy, makeFoot } from "../core/buddy.js";
import { makeRamp, makePit, makeLens, makeArrow, makeChestBox, makeBucket, makeWeight, makeWheel, makeRopeLine, makeRoll } from "../core/slide.js";
import { createSlopeFilm } from "../core/slope.js";

// app/labs/slope-physics.js
var G = 9.81;
var D = Math.PI / 180;
var SOLES = { sneaker: "Rubber sole", boot: "Leather sole", sock: "Woolly sock" };
var FLOORS = { wood: "Wood", carpet: "Carpet", ice: "Ice" };
var MU = { sneaker: { wood: [0.84, 0.7], carpet: [1, 0.85], ice: [0.18, 0.1] }, boot: { wood: [0.47, 0.38], carpet: [0.65, 0.55], ice: [0.09, 0.05] }, sock: { wood: [0.27, 0.2], carpet: [0.7, 0.58], ice: [0.12, 0.07] } };
var slip = (mu) => Math.atan(mu) / D;
var acc = (a, mu) => G * (Math.sin(a * D) - mu * Math.cos(a * D));
function pair(m1, m2, a, ms, mk) {
  const pull = m2 * G - m1 * G * Math.sin(a * D), hold = ms * m1 * G * Math.cos(a * D);
  if (Math.abs(pull) <= hold + 1e-9) return 0;
  return (pull - Math.sign(pull) * mk * m1 * G * Math.cos(a * D)) / (m1 + m2);
}
var ROPES = [{ m1: 4, a: 30, ms: 0, mk: 0 }, { m1: 5, a: 37, ms: 0.3, mk: 0.25 }, { m1: 6, a: 30, ms: 0.4, mk: 0.3 }, { m1: 4, a: 45, ms: 0.2, mk: 0.15 }, { m1: 8, a: 30, ms: 0.25, mk: 0.2 }];
var most = (r) => {
  let k = 0;
  for (let m = 0.5; m <= 12; m += 0.5) if (pair(r.m1, m, r.a, r.ms, r.mk) === 0) k = m;
  return k;
};
var least = (r) => {
  for (let m = 0; m <= 12; m += 0.5) if (pair(r.m1, m, r.a, r.ms, r.mk) === 0) return m;
  return null;
};

// app/labs/slope-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>On a slope one part of the weight pulls, another part presses. When the pull beats the friction, things slide.</p></div>
<div><h3>How the rounds work</h3><p><b>When does it slide?</b> Lift the ramp slowly under a toy boy in sneakers. Then put a heavy backpack on him, then woolly socks, then carpet on the ramp, and compare.</p><p><b>How steep do you dare?</b> Five rounds with changing shoes and floors. Lift the ramp as steep as possible, then pull out the wedge. If he slides, it counts zero.</p><p><b>Treasure on a rope:</b> put weights into the bucket, as many as you can, without anything moving.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Use the friction number.</b> The tangent of the steepest angle is exactly that number.</li><li><b>Watch the magnifier.</b> At rest, sole and floor sit in each other. When they slide, they only touch at the tips.</li><li><b>Find the lightest weight too</b> that keeps the chest from sliding down.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why do we put sand on icy pavements?</li><li>Does a lorry need a longer way to brake than a car with the same tyres?</li><li>Why is it easier to keep a wardrobe moving than to start it?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>A shoe, a board, books and a protractor are all you need. Lift the board slowly and keep fingers and feet away from the lower end. Measure each shoe three times: the results will differ by a few degrees.</p></div>
<div><h3>Where it fits</h3><p>Middle school: forces and motion (NGSS MS-PS2-2). AP Physics 1, unit 2: forces on slopes, friction, two bodies on a rope. In Georgia: grade 9, friction, motion under several forces, and exam section 2.</p></div>
<div><h3>What is real and what is simplified</h3><p>Angles and accelerations follow exactly from the friction numbers. The numbers are typical values. Real shoes vary a lot with dust and damp. The boy never tips over: a real person bends the ankles and falls earlier. The wheel turns without friction, and the rope weighs nothing. The magnifier shows a drawing, not a measurement.</p></div>`;
var LEARNED = ["The angle where things start to slide does not depend on the weight.", "Once it slides, friction gets smaller.", "Two boxes on one rope always speed up together."];
var ASK = [
  { q: "A full lorry and an empty one stand on the same icy hill, with the same tyres. Which one slides first?", right: "Both at the same angle", wrong: ["The full one", "The empty one"], why: "More weight pulls harder, but it also presses harder. Both grow equally, so the angle stays." },
  { q: "A shoe just about holds at 25 degrees. What does its friction number tell?", right: "It is the tangent of 25 degrees, 0.47", wrong: ["It is 25", "It is the weight of the shoe"], why: "At the edge the pull equals the friction, and pull divided by pressure is the tangent of the angle." },
  { q: "Why must you push a wardrobe hard at first, and then less?", right: "Friction at rest is larger", wrong: ["It gets lighter", "The floor gets warmer"], why: "At rest the two surfaces settle into each other. When they glide, they catch less." }
];
var f1 = (x) => x.toFixed(1);
var HX = -3.15;
var HY = 0.42;
var S0 = 4.5;
var UN = 0.9;
var PITX = -4.92;
var KG = [0.5, 1, 2];
var NAME = { sneaker: "sneakers", boot: "leather boots", sock: "woolly socks" };
var P0 = 3;
var slope_lab_default = kitLab({
  id: "slope",
  sunny: true,
  title: "Slippery slope",
  blurb: "How steep do you dare?",
  topic: "Friction, slopes, two bodies",
  subject: "Physics",
  steps: 4,
  notes,
  learned: LEARNED,
  film: { create: createSlopeFilm, at: [9, 19, 29], end: 39, captions: [[0, "Friction: up close, sole and floor are two mountain ranges that catch on each other."], [9, "On the slope the weight splits in two. Red pulls the chest down, green presses it on."], [19, "A heavy backpack pulls more, but it also presses more. That is why the angle stays the same."], [29, "The rope pulls the chest and the bucket equally hard. Friction always works against the way they want to go."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["shoe", "rope"], { wide: 12.6, shift: -0.35, big: [0.52, 4.95, 0.4, -0.62], tall: 6.7, lift: 3.15, bounds: [10, 6.1, 3.15], ptall: 7.2, plift: 3, small: 0.54, phone: [0.25, 2.6, 8, -0.45] }), { G: G2 } = K, X = playSet(c, K), { rg, pop } = X;
    const ramp = makeRamp(6.2), pit = makePit(), bud = makeBuddy(), lens = makeLens(0.98), big = label(0.86, 420, 96), aP = makeArrow("#ff4a3d", "pulls"), aG = makeArrow("#ffc21f", "holds");
    ramp.g.position.set(HX, HY, 0);
    pit.g.position.set(PITX, 0, 0.35);
    lens.g.position.set(4.55, 4.85, -0.2);
    big.position.set(PITX, 3.55, 0.3);
    K.B.add(ramp.g, lens.g, big, aP.g, aG.g, aP.l, aG.l);
    G2.shoe.add(pit.g, bud.g);
    const wedgeM = () => {
      const g = new T.Group();
      mesh(new T.CylinderGeometry(0.05, 0.05, 1, 18).rotateX(Math.PI / 2), metal("#dfe7f0"), 0, 0, -0.2, g);
      mesh(new T.SphereGeometry(0.17, 26, 20), flesh("#ff4a3d", { gloss: 1.2 }), 0, 0, 0.34, g);
      return g;
    }, pin = wedgeM();
    K.B.add(pin);
    const item = (k, m, name, hit, mouth) => {
      const w = new T.Group();
      w.add(m);
      w.userData = { mouth, hit };
      return H.add(k, w, { kind: "drop", name });
    }, bagM = bud.bag.clone();
    bagM.visible = true;
    bagM.position.set(-0.46, 0.1, 0);
    {
      const w = new T.Group();
      w.add(bagM);
      w.scale.setScalar(1.25);
      item("pack", w, "Heavy backpack", [0.65, 1.3], 1.1);
    }
    {
      const w = new T.Group();
      for (const i of [0, 1]) {
        const f = makeFoot("sock");
        f.position.set(i * 0.12, 0, i ? 0.3 : -0.3);
        w.add(f);
      }
      w.scale.setScalar(1.35);
      item("socks", w, "Woolly socks", [0.7, 1.1], 0.9);
    }
    item("roll", makeRoll(), "Carpet", [0.75, 0.9], 0.8);
    const chest = makeChestBox(), bucket = makeBucket(), wheel = makeWheel(), ro = [makeRopeLine(G2.rope), makeRopeLine(G2.rope)], l1 = label(0.5, 340, 90), l2 = label(0.5, 340, 90), arm = mesh(box(0.14, 0.74, 0.16, 0.05), flesh("#f7f9fc", { gloss: 0.9 }), ramp.L - 0.02, 0.22, 0, ramp.on);
    G2.rope.add(chest, bucket, wheel.g, l1, l2);
    const inB = [2, 2, 2, 2, 2, 1, 0.5].map((k) => {
      const m = makeWeight(k);
      m.scale.setScalar(0.62);
      bucket.add(m);
      return { m, k };
    });
    KG.forEach((k, i) => {
      const m = makeWeight(k), it = H.add("w" + i, m, { kind: "drop", name: { 0.5: "½ kg", 1: "1 kg", 2: "2 kg" }[k] });
      it.kg = k;
    });
    let a = 0, at = 0, sh = "sneaker", fl = "wood", pack = false, s = 0, v = 0, sl = false, rec = [], lvl = 0, list = [], pts = [], m2 = 1, rp = ROPES[0], held = true, res = "", tryN = 0, fly = 0, land = 0, fear = 0, slipU = 0, put = 0;
    const rope = () => S.mode === "rope", edge = () => S.mode === "edge", M_ = () => MU[sh][fl], surf = () => fl === "carpet" && !rope() ? 0.145 : 0.05, on = (x, y) => {
      const cs = Math.cos(a * D), sn = Math.sin(a * D);
      return [HX + x * cs - y * sn, HY + x * sn + y * cs];
    };
    const take = (k, f, b = false) => {
      sh = k;
      fl = f;
      pack = b;
      bud.wear(k);
      bud.pack(b);
      ramp.floor(f);
      s = v = 0;
      sl = false;
      fly = land = 0;
      lens.show(f, k, M_()[0]);
    }, lift = (d) => {
      at = clamp(at + d, 0, 56);
      c.sound.pop(300 + at * 8, 0.06, 1);
    };
    const go = () => {
      if (S.phase !== "set") return;
      held = false;
      const k = slip(M_()[0]);
      if (a > k + 1e-6) {
        sl = true;
        res = "slid";
        pts.push(0);
      } else {
        res = "held";
        pts.push(Math.round(a / k * 100));
      }
      c.go("watch");
    }, newRope = () => {
      rp = ROPES[list[lvl]];
      m2 = Math.max(0.5, least(rp) || 0.5);
      at = rp.a;
      s = v = 0;
      held = true;
      res = "";
      tryN = 0;
      lens.show("wood", "box", rp.ms);
      ramp.floor(rp.ms < 0.1 ? "ice" : "wood");
      if (rp.ms < 0.1) lens.show("ice", "box", 0.05);
    }, let2 = () => {
      if (S.phase !== "hang") return;
      held = false;
      c.go("swing");
    }, addKg = (k) => {
      if (S.phase !== "hang") return;
      if (m2 + k > 12) {
        c.note("The bucket is full.");
        return;
      }
      m2 += k;
      const [x, y] = [bucket.position.x, bucket.position.y];
      c.sound.pop(260 + m2 * 30, 0.12, 0.9);
      rg.hit(x, y + 0.8, 0.8, 1.1, "#ffe39a", 0.4);
      c.refresh();
    };
    const knob = new T.Group(), kn = new T.Group();
    mesh(new T.TorusGeometry(0.26, 0.075, 18, 50), flesh("#ff4a3d", { gloss: 1.2 }), 0, 0, 0, kn);
    mesh(new T.CylinderGeometry(0.06, 0.06, 0.34, 18).rotateZ(Math.PI / 2), metal("#dfe7f0"), -0.38, 0, 0, kn);
    knob.add(kn);
    kn.position.y = 0.5;
    knob.userData = { mouth: 0.8, hit: [0.75, 1.3] };
    const ti = H.add("tilt", knob, { kind: "aim", name: "Lift the ramp", contact: false });
    const tiltStep = (n, k, f, b, bet) => ({ step: n, items: () => S.sl ? [] : ["tilt"], enter: () => {
      take(k, f, b);
      at = Math.min(at, 4);
      S.sl = 0;
      ramp.limit(null);
    }, next: () => S.sl ? null : { key: "tilt", to: { x: ti.home.x, z: 0, top: ti.home.y + 2, r: 0.5, bottom: () => 0, label: "up" }, go: () => {
      S.up = 1;
    } }, hint: () => S.sl ? `He slides at ${f1(S.at)} degrees!` : a > slip(M_()[0]) * 0.8 ? "He is getting scared …" : n === 1 ? "Sneakers on wood. Take the red ring and lift the ramp slowly. When does he slide?" : "Lift the ramp and find out!", buttons: () => S.sl ? [] : [["Lower", () => lift(-2), "aid"], ["Lift", () => lift(2), "aid"]], stuck: "Drag the red ring at the end of the ramp upwards." });
    const equip = (n, key, hint, nm, nx) => ({ step: n, items: () => put ? [] : [key], enter: () => {
      put = 0;
      at = 0;
      if (land || fly) {
        fly = land = 0;
        s = 0;
      }
    }, next: () => put ? null : { key, to: spot(key) }, hint: () => put ? "Good!" : hint, buttons: () => put ? [] : [[nm, () => wearIt(key), "aid"]], stuck: "Drag it to him.", nx });
    const spot = (k) => {
      const [x, y] = on(k === "roll" ? 2.4 : S0, k === "roll" ? 0.3 : 1.6);
      return K.target(x, y + 0.4, { r: 1.9, z: 0, place: true, label: k === "roll" ? "the ramp" : "the boy" });
    }, wearIt = (k) => {
      if (put) return;
      put = 0.01;
      if (k === "pack") {
        pack = true;
        bud.pack(true);
      } else if (k === "socks") {
        pack = false;
        bud.pack(false);
        sh = "sock";
        bud.wear("sock");
      } else {
        fl = "carpet";
        ramp.floor("carpet");
      }
      lens.show(fl, sh, M_()[0]);
      const [x, y] = on(k === "roll" ? 2.6 : S0, k === "socks" ? 0.3 : k === "roll" ? 0.2 : 1.6);
      X.good(x, y, 1, 2);
      c.chord(true, 523);
      c.refresh();
    }, bucketT = () => K.target(bucket.position.x, bucket.position.y + 1, { r: 1.1, place: true, label: "the bucket" });
    return {
      first: "tilt",
      views: (q) => q === "rope" ? "rope" : "shoe",
      modes: { tilt() {
        K.show("shoe");
        rec = [];
        at = a = 0;
        held = true;
        take("sneaker", "wood");
        S.up = 0;
        ramp.limit(null);
        c.go("t1");
      }, edge() {
        K.show("shoe");
        pts = [];
        lvl = 0;
        const all = Object.keys(SOLES).flatMap((k) => Object.keys(FLOORS).map((f) => [k, f])).sort(() => Math.random() - 0.5);
        list = [["boot", "wood"], ...all.filter((q) => q.join() !== "boot,wood")].slice(0, 5);
        at = a = 0;
        take(...list[0]);
        held = true;
        c.go("set");
      }, rope() {
        K.show("rope");
        pts = [];
        lvl = 0;
        list = [0, ...[1, 2, 3, 4].sort(() => Math.random() - 0.5).slice(0, 2)];
        newRope();
        a = at;
        ramp.limit(null);
        c.go(c.runs.some((r) => r.k === "rope") ? "hang" : "b4");
      } },
      phases: {
        t1: tiltStep(1, "sneaker", "wood", false),
        g2: equip(2, "pack", "Now make him heavier: put the backpack on him. There is a stone inside!", "Put it on", "b2"),
        b2: { step: 2, enter: () => {
          at = 0;
        }, hint: "Now he is much heavier. When will he slide?", buttons: [["Earlier, he is heavier", c.bet("a2", 0, "t2")], ["Later, he presses more", c.bet("a2", 0, "t2")], ["At the same angle", c.bet("a2", 1, "t2")]] },
        t2: tiltStep(2, "sneaker", "wood", true),
        g3: equip(3, "socks", "Backpack off, sneakers off. Give him the woolly socks!", "Put them on", "b3"),
        b3: { step: 3, enter: () => {
          at = 0;
        }, hint: "Woolly socks on the same wood. When does he slide?", buttons: [["Earlier than in sneakers", c.bet("a3", 1, "t3")], ["Later than in sneakers", c.bet("a3", 0, "t3")], ["At the same angle", c.bet("a3", 0, "t3")]] },
        t3: tiltStep(3, "sock", "wood", false),
        g4: equip(4, "roll", "Roll the carpet out on the ramp!", "Roll it out", "b5"),
        b5: { step: 4, enter: () => {
          at = 0;
        }, hint: "Socks on carpet. And now?", buttons: [["Even earlier", c.bet("right", 0, "t4")], ["Much later", c.bet("right", 1, "t4")], ["No difference", c.bet("right", 0, "t4")]] },
        t4: tiltStep(4, "sock", "carpet", false),
        set: { enter: () => {
          take(...list[lvl]);
          held = true;
          res = "";
          at = 0;
          ramp.limit(null);
        }, items: ["tilt"], next: (more) => more ? { key: "tilt", to: { x: ti.home.x, z: 0, top: ti.home.y + 2, r: 0.5, bottom: () => 0, label: "up" }, go: () => {
          S.want = Math.floor(slip(M_()[0]));
        } } : a < 3 ? { key: "tilt", to: { x: ti.home.x, z: 0, top: ti.home.y + 2, r: 0.5, bottom: () => 0, label: "up" } } : null, hint: () => `${lvl + 1} of 5: ${NAME[sh]} on ${fl}, friction number ${M_()[0].toFixed(2)}. As steep as you dare, then pull out the red pin!`, hand: { name: "Pull out the pin", when: () => held && a > 3, a: () => on(S0 - 0.62, 0.1), b: () => {
          const [x, y] = on(S0 - 0.62, 0.1);
          return [x + 0.15, y - 1.35];
        }, z: 1.45, drag: 2, face: false, run: go }, buttons: () => [["−", () => lift(-1), "aid"], ["+", () => lift(1), "aid"], ["Let go!", go, "aid"]], stuck: "Lift the ramp at the red ring. Then drag the red pin down." },
        watch: { quiet: true, hint: () => res === "slid" ? "Too steep! Whee …" : "He holds …" },
        judged: { hint: () => {
          const k = slip(M_()[0]);
          return res === "slid" ? `He slid. The limit was ${f1(k)} degrees: zero points.` : `${f1(a)} of ${f1(k)} possible degrees: ${pts.at(-1)} points.`;
        }, buttons: () => [[lvl < 4 ? "Next shoes" : "To the result", () => {
          if (lvl < 4) {
            lvl++;
            c.go("set");
          } else {
            const n = Math.round(pts.reduce((q, w) => q + w, 0) / 5);
            c.addRun({ k: "edge", n });
            c.win({ edge: 1, n });
          }
        }, true]], stuck: "Press Next shoes." },
        b4: { hint: "A 4 kg treasure chest on smooth ice, 30 degrees steep. How much must hang on the rope so that nothing moves?", buttons: [["4 kg", c.bet("right", 0, "hang")], ["2 kg", c.bet("right", 1, "hang")], ["1 kg", c.bet("right", 0, "hang")]] },
        hang: { enter: () => {
          s = v = 0;
          held = true;
          res = "";
        }, items: ["w0", "w1", "w2"], next: (more) => {
          const q = most(rp) - m2;
          if (q > 0 && (more || m2 < 1)) {
            const i = q >= 2 ? 2 : q >= 1 ? 1 : 0;
            return { key: "w" + i, to: bucketT() };
          }
          return null;
        }, hint: () => `${rp.m1} kg on the slope, ${rp.a} degrees, friction number ${rp.ms.toFixed(2)}. Put as much into the bucket as possible, but nothing may move. Then pull out the pin!`, hand: { name: "Pull out the pin", a: () => on(P0 - 0.75, 0.16), b: () => {
          const [x, y] = on(P0 - 0.75, 0.16);
          return [x + 0.15, y - 1.2];
        }, z: 1.45, drag: 2, face: false, run: let2 }, buttons: () => [...m2 > (least(rp) || 0.5) ? [["Empty the bucket", () => {
          m2 = Math.max(0.5, least(rp) || 0.5);
          c.sound.pop(200, 0.1, 0.8);
          c.refresh();
        }]] : [], ["+ ½ kg", () => addKg(0.5), "aid"], ["Let go!", let2, "aid"]], stuck: "Drag weights into the bucket. Then drag the red pin down." },
        swing: { quiet: true, hint: "Will it hold?" },
        tied: { hint: () => res === "held" ? m2 === most(rp) ? `${m2} kg. That is the most it can take!` : `It holds, but ${most(rp) - m2} kg more would have been possible.` : res === "up" ? "Too much! The chest was pulled up the slope." : "Too little! The chest slid down.", buttons: () => [...res === "held" && m2 === most(rp) ? [] : [["Try again", () => {
          tryN++;
          if (res === "up") m2 = Math.max(0.5, least(rp) || 0.5);
          c.go("hang");
        }]], [lvl < 2 ? "Next slope" : "To the result", () => {
          pts.push(res === "held" ? Math.max(0, 100 - (most(rp) - m2) * 20 - tryN * 15) : 0);
          if (lvl < 2) {
            lvl++;
            newRope();
            c.go("hang");
          } else {
            const n = Math.round(pts.reduce((q, w) => q + w, 0) / 3);
            c.addRun({ k: "rope", n });
            c.win({ rope: 1, n });
          }
        }, true]], stuck: "Press a button." },
        done: {}
      },
      targets: (i) => i.key[0] === "w" ? S.phase === "hang" ? [bucketT()] : [] : ["g2", "g3", "g4"].includes(S.phase) ? [spot(i.key)] : [],
      onDrop(i) {
        i.kg ? addKg(i.kg) : wearIt(i.key);
      },
      onAim(i, p) {
        const [px, py] = K.un(p);
        at = clamp(Math.atan2(py - HY, Math.max(0.3, px - HX)) / D, 0, 56);
        S.up = 0;
        S.want = void 0;
      },
      onShoot() {
      },
      onTap(i) {
        if (i.key === "tilt") lift(2);
      },
      layout: (n) => K.layout(n),
      tick(f, t, p) {
        X.tick(f, t);
        {
          const z = c.narrow ? 1.6 : 1;
          if (S.z !== z) {
            S.z = z;
            for (const l of [lens.l, l1, l2, aP.l, aG.l]) {
              l.scale.multiplyScalar(z / (l.zz || 1));
              l.zz = z;
            }
          }
        }
        const tp = p[0] === "t" && p.length === 2, eq = p[0] === "g" && p.length === 2;
        if (S.up && tp && !S.sl) at = Math.min(56, at + f * 11);
        if (S.want !== void 0 && p === "set") {
          at += clamp(S.want - at, -f * 20, f * 20);
          if (Math.abs(S.want - at) < 0.01 && Math.abs(a - at) < 0.05) {
            a = at = S.want;
            S.want = void 0;
            go();
          }
        }
        a += clamp(at - a, -40 * f, (tp ? 13 : 40) * f);
        if (Math.abs(at - a) < 0.02) a = at;
        ramp.set(a);
        const cs = Math.cos(a * D), sn = Math.sin(a * D);
        let wow = 0;
        big.say(`${f1(a)}°`);
        arm.visible = rope();
        {
          const [x, y] = on(ramp.L + 0.42, -0.02);
          K.at(ti, x, y - 0.5, 0.2);
          kn.rotation.z = a * D;
        }
        K.at(H.items.pack, 2.2, 0.02, 2.1, false);
        K.at(H.items.socks, 2.2, 0.02, 2.1, false);
        K.at(H.items.roll, 2.2, 0.02, 2.1, false);
        KG.forEach((k, i) => K.at(H.items["w" + i], -0.6 + i * 1.15, 0.02, 2.5, false));
        if (eq) {
          if (put) {
            put += f;
            if (put > 1.3) c.go({ g2: "b2", g3: "b3", g4: "b5" }[p]);
          }
        }
        if (!rope()) {
          const [ms, mk] = M_(), lim = slip(ms), dg = a / lim;
          ramp.danger(edge() ? a / 60 : clamp(dg, 0, 1) ** 2);
          if (tp && !S.sl && a >= lim - 1e-9) {
            S.sl = 1;
            S.at = lim;
            at = a;
            sl = true;
            rec.push(lim);
            ramp.limit(lim);
            c.sound.pop(420, 0.12, 0.8);
            c.refresh();
            S.t0 = S.t;
          }
          if (sl) {
            v += acc(a, mk) * f;
            s += v * f * UN;
            slipU += v * f * 0.8;
            const [x, y] = on(S0 - s + 0.1, surf());
            if (Math.random() < f * 34) pop(x, y + 0.05, 0.4 + Math.random() * 0.4, 1, fl === "ice" ? ["#ffffff", "#bfeaff"] : fl === "carpet" ? ["#ff8a80", "#ffd0a0"] : ["#ffd9a0", "#ffb35a"], 1.6, 0.1, 0.5, 1);
            if (s >= S0 - 0.3) {
              s = S0 - 0.3;
              sl = false;
              fly = 1e-3;
              S.vx = clamp(v, 1.5, 6);
              c.sound.pop(300, 0.12, 1.4);
            }
          }
          fear += ((sl || fly ? 1 : p === "done" ? 0 : clamp((dg - 0.55) / 0.45, 0, 1)) - fear) * damp(8, f);
          const wob = Math.sin(t * (2.2 + 5 * fear)) * (0.04 + 0.22 * fear) * (sl ? 0.6 : 1);
          if (fly && !land) {
            fly = Math.min(1, fly + f * 1.9);
            const [x0, y0] = on(0.3, surf()), u = fly, x = mix(x0, PITX + 0.05, u), y = mix(y0, 0.3, u) + Math.sin(u * Math.PI) * (0.7 + 0.15 * S.vx);
            bud.g.position.set(x, y, mix(0, 0.35, u));
            bud.g.rotation.z = mix(a * D, -0.1, u);
            bud.pose({ up: [Math.sin(bud.g.rotation.z), Math.cos(bud.g.rotation.z)], crouch: 0.7, arms: 1, fear: 1, look: -0.6, tuck: 0.8, t });
            if (fly >= 1) {
              land = 1e-3;
              pit.splash(0.55 + 0.14 * S.vx, 0);
              c.sound.pop(110, 0.3, 0.7);
              c.sound.pop(520, 0.12, 1.4);
              rg.hit(PITX, 1.2, 0.9, 3, "#ffe39a", 0.7);
              pop(PITX, 1.3, 0.8, 34, ["#ff4d5e", "#ffb52e", "#3fa9ff", "#35c97a", "#ffffff"], 4.2, 0.12, 1, 5);
            }
          } else if (land) {
            land += f;
            const u = clamp(land / 0.7, 0, 1), b = Math.sin(Math.min(1, land / 0.5) * Math.PI) * 0.25;
            bud.g.position.set(PITX + 0.05, mix(0.3, -0.38, ease(u)) - b, 0.35);
            bud.g.rotation.z = Math.sin(t * 2) * 0.03;
            fear = Math.max(0, 1 - land * 1.5);
            bud.pose({ up: [0, 1], crouch: 0.75, arms: land > 0.6 ? 1 : 0.8, fear: fear * 0.8 + 0.18 * Math.max(0, Math.sin(t * 5)), look: -0.05, t });
            wow = land < 2 ? 0.7 : 0;
          } else {
            const [x, y] = on(S0 - s, surf());
            bud.g.position.set(x, y, 0);
            bud.g.rotation.z = a * D;
            bud.pose({ up: [sn, cs], crouch: sl ? 0.75 : 0.1 + 0.4 * fear, sway: wob, arms: clamp(0.12 + fear * 1.2, 0, 1), fear: sl ? 1 : fear * 0.8, look: sl ? -1.1 : mix(-0.35, -0.9, fear), t });
          }
          bud.tick(t);
          pit.tick(f, t);
          lens.tick(f, slipU, sl, `Friction number ${(sl ? mk : ms).toFixed(2)}`);
          const show = !fly && !land && p !== "done" && a > 2;
          {
            const [x, y] = on(S0 - s, 0.55), k = 2.5;
            const pl = show ? k * sn : 0, gr = show ? k * Math.min(sl ? mk : ms, sn / Math.max(0.01, cs)) * cs : 0;
            aP.set(x - 0.42 * cs, y - 0.42 * sn, 1, a * D + Math.PI, pl, f, -0.36);
            aG.set(x + 0.5 * cs, y + 0.5 * sn, 1, a * D, gr, f, 0.36);
          }
          pin.visible = p === "set" && held;
          if (pin.visible) {
            const h = c.hand(), k = h?.k || 0, [x, y] = on(S0 - 0.62, 0.1);
            pin.position.set(x + 0.15 * k, y - 1.35 * k, 1.1);
          }
          if (tp && S.sl && S.t > S.t0 + 3.6 && land > 1.4) {
            const n = +p[1];
            S.up = 0;
            S.sl = 0;
            if (n < 4) {
              at = 0;
              take(sh, fl, pack);
              c.go(["", "g2", "g3", "g4"][n]);
            } else {
              c.addRun({ k: "tilt", n: rec.length });
              c.win({ tilt: 1 });
            }
          }
          if (p === "watch" && (res === "held" ? S.t > 1.8 : land > 1.6)) {
            ramp.limit(slip(ms));
            if (res === "held") {
              c.chord(true, pts.at(-1) >= 90 ? 587 : 440);
              if (pts.at(-1) >= 90) {
                const [x, y] = on(S0, 1.4);
                X.good(x, y, 1, 3);
              }
            } else c.sound.pop(200, 0.12, 0.7);
            c.go("judged");
          }
        } else {
          ramp.danger(0.2);
          const ax = pair(rp.m1, m2, rp.a, rp.ms, rp.mk);
          if (p === "swing") {
            if (ax !== 0) {
              v += ax * f * 0.7;
              s += v * f * UN;
              slipU += v * f * 0.8;
              if (Math.random() < f * 20) {
                const [x, y] = on(P0 + s, 0.1);
                pop(x, y, 0.5, 1, ["#ffd9a0", "#ffffff"], 1.4, 0.09, 0.5, 1);
              }
            }
            const end = ax > 0 ? s > 1.7 : ax < 0 ? s < -1.15 : S.t > 1.7;
            if (end || S.t > 6) {
              v = 0;
              res = ax === 0 ? "held" : ax > 0 ? "up" : "down";
              if (res === "held") {
                const top = m2 === most(rp);
                c.chord(true, top ? 587 : 440);
                if (top) X.good(wheel.g.position.x, wheel.g.position.y, 1, 3);
              } else {
                c.sound.pop(130, 0.3, 0.6);
                pop(bucket.position.x, bucket.position.y + 0.2, 1, 14, ["#ffd9a0", "#ffffff"], 2.4, 0.1, 0.6, 3);
              }
              c.go("tied");
            }
          }
          const p1 = P0 + s, [cx, cy] = on(p1, 0.05), [wx, wy] = on(ramp.L + 0.02, 0.66), hx = wx + 0.43, sw = p === "swing" || p === "tied" ? 0 : Math.sin(t * 1.4) * 0.02;
          chest.position.set(cx, cy, 0);
          chest.rotation.z = a * D;
          wheel.g.position.set(wx, wy, 0);
          wheel.spin.rotation.z = -s / 0.42;
          const by = Math.max(0.02, wy - 1.35 - s - 1.55);
          bucket.position.set(hx + sw, by, 0);
          bucket.rotation.z = sw;
          const [qx, qy] = on(p1 + 0.6, 0.52);
          ro[0].set(qx, qy, wx - 0.42 * sn, wy + 0.42 * cs);
          ro[1].set(hx + sw, by + 1.54, hx, wy);
          let left = m2, n = 0;
          for (const q of inB) {
            const on2 = left >= q.k - 1e-9;
            q.m.visible = on2;
            if (on2) {
              left -= q.k;
              const an = n * 2.1;
              q.m.position.set(n > 2 ? Math.cos(an) * 0.16 : Math.cos(an) * 0.2, 0.1 + Math.floor(n / 3) * 0.3, Math.sin(an) * 0.2);
              n++;
            }
          }
          l1.position.set(...on(p1, 1.42), 0.3);
          l1.say(`${rp.m1} kg`);
          l2.position.set(hx, by + 0.42, 0.72);
          l2.say(`${m2} kg`);
          lens.tick(f, slipU, p === "swing" && ax !== 0, `Friction number ${rp.ms.toFixed(2)}`);
          pin.visible = p === "hang" || p === "b4";
          if (pin.visible) {
            const k = c.hand()?.k || 0, [x, y] = on(P0 - 0.75, 0.16);
            pin.position.set(x + 0.15 * k, y - 1.2 * k, 1.1);
          }
          aP.set(0, 0, 0, 0, 0, f);
          aG.set(0, 0, 0, 0, 0, f);
          aP.g.visible = aG.g.visible = aP.l.visible = aG.l.visible = false;
        }
        K.dim(f, 0.04);
        return { look: p === "done" ? null : K.look(rope() ? 0 : land || fly ? PITX : 0, 2.6), wow: sl ? 0.6 : wow };
      },
      over: (r) => r.tilt ? "Now you know every sole!" : r.edge ? r.n >= 95 ? `${r.n} points. On a knife edge!` : `${r.n} of 100 points.` : `${r.n} of 100 points on the rope.`,
      after: (r) => r.tilt ? [["How steep do you dare?", "edge"], ["Treasure on a rope", "rope"]] : r.edge ? [["Five new rounds", "edge"], ["Treasure on a rope", "rope"]] : [["Three new slopes", "rope"], ["How steep do you dare?", "edge"]],
      next: [["How steep do you dare?", "Five rounds, new floors", "edge", "edge"], ["Treasure on a rope", "As much as it can take", "rope", "rope"], ["What is friction?", "Mountains up close", "film"]],
      card: (r) => r.tilt ? { big: "40° = 40°", n: 40, unit: "°", label: "with and without the backpack", say: S.a2 ? "You knew that the weight does not matter." : "Heavier pulls more, but it also holds more.", bars: [{ name: "Sneakers on wood", v: 40, text: "40.0°", fill: "#e2473f", main: true }, { name: "Socks on wood", v: 15.1, text: "15.1°", fill: "#5aa2e6" }, { name: "Socks on carpet", v: 35, text: "35.0°", fill: "#b8323f" }], ask: ASK[0] } : r.edge ? { n: r.n, unit: "", label: "of 100 points", say: r.n >= 95 ? "You used the tangent, admit it." : "The tangent of the limit angle is the friction number.", bars: list.map((q, i) => ({ name: `${SOLES[q[0]]} · ${FLOORS[q[1]]}`, v: Math.max(pts[i], 2), text: `${pts[i]}`, fill: { sneaker: "#e2473f", boot: "#7a4a24", sock: "#5aa2e6" }[q[0]], main: pts[i] === Math.max(...pts) })), ask: ASK[1] } : { n: r.n, unit: "", label: "of 100 points on the rope", say: S.right ? "And you knew the 2 kg at once." : "On a slope of 30 degrees only half the weight pulls.", bars: list.map((q, i) => ({ name: `${ROPES[q].m1} kg, ${ROPES[q].a}°`, v: most(ROPES[q]), text: `${most(ROPES[q])} kg`, fill: "#ff9a5c", main: !i })), ask: ASK[2] },
      stats: () => rope() ? [[`${rp.m1} kg`, "on the slope"], [`${m2} kg`, "on the rope"], [S.phase === "swing" || S.phase === "tied" ? `${Math.abs(pair(rp.m1, m2, rp.a, rp.ms, rp.mk)).toFixed(1)} m/s²` : "–", "speeding up"]] : [[`${f1(a)}°`, "angle"], [S.mode === "tilt" ? rec.length ? `${f1(rec.at(-1))}°` : "–" : M_()[0].toFixed(2), S.mode === "tilt" ? "last slide" : "friction number"], S.mode === "tilt" ? [M_()[0].toFixed(2), "friction number"] : [`${pts.reduce((q, w) => q + w, 0)}`, "points"]],
      chartEmpty: "Every brave slope lands here.",
      row: (r) => r.k === "edge" ? ["How steep do you dare?", `${r.n}`, r.n, "#ff5a4a"] : r.k === "rope" ? ["Treasure on a rope", `${r.n}`, r.n, "#ff9a5c"] : ["When does it slide?", "✓", 100, "#5aa2e6"],
      debug: { up: () => {
        S.up = 1;
      }, wear: () => wearIt({ g2: "pack", g3: "socks", g4: "roll" }[S.phase]), dare: (d) => {
        a = at = d === void 0 ? Math.floor(slip(M_()[0])) : d;
        go();
      }, hang: (m) => {
        m2 = m;
        let2();
      }, most: () => most(rp), info: () => [S.phase, +a.toFixed(1), m2, res, pts.join()] }
    };
  }
});
export {
  slope_lab_default as default
};
