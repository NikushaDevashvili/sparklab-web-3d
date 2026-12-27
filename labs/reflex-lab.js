// app/labs/reflex-lab.js
import * as T from "three";
import { clamp, mix, damp, ease, V } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle } from "../core/scene.js";
import { label } from "../core/rice.js";
import { mesh, box } from "../core/kit.js";
import { playSet, wood, matte } from "../core/play.js";
import { fibres, halo } from "../core/hero.js";
import { makeBrain, makeCatcher, makeRulerS, makeLamp, makeSpine, makeArm, makePan, LOBE, createReflexFilm } from "../core/reflex.js";

// app/labs/reflex-biology.js
var G = 9.81;
var fall = (ms) => 0.5 * G * (ms / 1e3) ** 2 * 100;
var RULER = 40;
var TYPICAL = { eye: 220, ear: 170, think: 350 };
var ARC = [["skin", "Skin sensor", 0], ["in", "Nerve to the back", 18], ["cord", "Spinal cord", 30], ["out", "Nerve to the muscle", 42], ["muscle", "Muscle", 70]];
var OUCH = 420;
var LOBES = { front: ["Front", "plans, moves, speaks"], top: ["Top", "feels touch, knows where"], rear: ["Rear", "sees"], side: ["Side", "hears, understands words"], little: ["Little brain", "balance and smooth moves"] };
var SCENES = [["You hear a bird.", "side"], ["You see a rainbow.", "rear"], ["You ride a bicycle and do not fall.", "little"], ["You plan your weekend.", "front"], ["An ant walks over your hand.", "top"], ["You listen to a friend.", "side"], ["You read a red sign.", "rear"], ["You stand on one leg.", "little"], ["You decide to say nothing.", "front"], ["Your toe feels cold water.", "top"], ["Music plays next door.", "side"], ["You look at the stars.", "rear"], ["You walk along a wall.", "little"], ["You raise your arm on purpose.", "front"], ["You feel a coin in your pocket.", "top"]];

// app/labs/reflex-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Nerves carry signals very fast, but thinking takes time, so the body has a short cut for danger.</p></div>
<div><h3>How the rounds work</h3><p><b>Catch the ruler:</b> three catches with the eyes, three with the ears, three where you must think first. The ruler falls exactly as fast as a real one.</p><p><b>Hot pan:</b> put the way of the signal in order, then watch it in slow motion.</p><p><b>Light up the brain:</b> ten scenes. Which part works hardest?</p></div>
<div><h3>Three things to try</h3><ul><li><b>Do it for real:</b> one pupil drops a ruler, another catches it. Read off the centimetres.</li><li><b>Compare the class</b> before and after a break outside.</li><li><b>Catch while somebody asks</b> a sum. What happens?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why is the ear faster than the eye here?</li><li>Why should nobody look at a phone while driving?</li><li>Why do you pull your hand away before it hurts?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Use a plastic or wooden ruler and catch away from the face. Never use heat to show a reflex. Do not rank pupils: tiredness, medicine and disability change reaction time.</p></div>
<div><h3>Where it fits</h3><p>Grade 4: senses send information to the brain (NGSS 4-LS1-2). Middle school: nerve cells, answering at once or remembering (MS-LS1-8). High school: systems of the body (HS-LS1-2). In Georgia: nervous system and reflexes in the exam programme.</p></div>
<div><h3>What is real and what is simplified</h3><p>Your time is measured in milliseconds, but the screen, the loudspeaker and the touch pad add about 30 to 100 of their own. So compare your own rounds with each other, not with a record. In the reflex, the times are typical and rounded, and the picture runs about 25 times slower than life. The real path has several more nerve cells. A brain part never works alone: nearly everything you do uses many parts at once. We show the one that is best known for the job.</p></div>`;
var LEARNED = ["A signal runs from the sense to the brain and on to the muscle. That takes about a fifth of a second.", "In a reflex the spinal cord answers by itself, and the brain hears about it later.", "Different parts of the brain are best at different jobs."];
var ASK = [{ q: "You catch later when you must think first. Why?", right: "The brain needs time to decide", wrong: ["The ruler falls faster", "The hand is tired"], why: "Each decision passes through many nerve cells, and each step costs time." }, { q: "You touch a hot pan. What answers first?", right: "The spinal cord", wrong: ["The front of the brain", "The heart"], why: "The signal turns round in your back. So the hand is away before it hurts." }, { q: "Which part keeps you upright on a bicycle?", right: "The little brain", wrong: ["The side of the brain", "The spinal cord"], why: "It compares balance and movement all the time and makes tiny corrections." }];
var RS = 0.62;
var RX = -1.35;
var RY = 3.05;
var KEYS = ["front", "top", "rear", "side", "little"];
var AX = 0.15;
var AY = 1.75;
var SXX = 3;
var BXX = -0.7;
var BYY = 3.25;
var BS = 1.55;
var KN = { eye: "With the eyes", ear: "With the ears", think: "Think first" };
var reflex_lab_default = kitLab({
  id: "reflex",
  sunny: true,
  title: "Lightning reflex",
  blurb: "How fast are you? Catch the ruler!",
  topic: "Reaction, nerves, reflex, brain",
  subject: "Biology",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createReflexFilm, at: [10, 20], end: 31, captions: [[0, "The eye sees the ruler fall. A nerve carries the signal to the brain. The brain decides, and another nerve tells the hand: close!"], [10, "With something hot there is no time for that. The spinal cord sends the answer straight back. The brain hears about it a little later."], [20, "The brain has parts with different jobs. For seeing, hearing, moving and balance, other parts work hardest. But all of them talk to each other."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["time", "arc", "brain"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.5, lift: 3, bounds: [11, 5.9, 3.05], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G: G2 } = K, X = playSet(c, K), { rg, pop } = X;
    const ru = makeRulerS(RULER, G2.time), hand = makeCatcher(G2.time), lamp = makeLamp(G2.time), w = wood(), cl = new T.Group(), ms = label(0.8, 900, 92), sb = label(0.48, 1e3, 86), hit = H.add("ruler", new T.Group(), { kind: "tap", name: "Catch", contact: false, quiet: true });
    hit.model.userData = { mouth: 0.5, hit: [2.2, 3.4] };
    ru.scale.set(0.95, RS, 1);
    hand.g.position.set(RX, RY, 0.12);
    hand.g.scale.setScalar(0.86);
    lamp.g.position.set(-4.4, 3.9, 0);
    mesh(box(0.16, 3.1, 0.16, 0.04), w, -4.4, 1.55, -0.1, G2.time);
    mesh(box(1.3, 0.12, 0.9, 0.05), w, -4.4, 0.06, 0, G2.time);
    mesh(box(0.18, 6.1, 0.18, 0.05), w, RX - 1.15, 3.05, -0.35, G2.time);
    mesh(box(1.6, 0.14, 1, 0.05), w, RX - 0.75, 0.07, -0.2, G2.time);
    const jaw = mesh(box(1.25, 0.16, 0.16, 0.05), matte("#4a5560"), RX - 0.55, 5.72, -0.18, G2.time);
    G2.time.add(cl, ms, sb);
    ms.position.set(2.2, 5.3, 0.4);
    sb.position.set(2.2, 4.5, 0.4);
    void jaw;
    const arm = makeArm(G2.arc), spine = makeSpine(3.6, G2.arc), pan = makePan(G2.arc), br = makeBrain(G2.arc), F = fibres(4), dA = halo("#ffd23f", 1.3, 1, 14), dB = halo("#ff7a5a", 1.3, 1, 14), dC = halo("#7ac8ff", 1.3, 1, 14), clk = label(0.6, 760, 92), say = label(0.46, 1e3, 86), tags = ARC.map((a) => {
      const l = label(0.4, 900, 86);
      G2.arc.add(l);
      return l;
    });
    arm.g.position.set(AX, AY, 0.3);
    spine.g.position.set(SXX, 0.15, 0);
    pan.g.position.set(-3, 0, 0.2);
    pan.g.scale.setScalar(1);
    br.g.position.set(SXX - 0.15, 4.95, 0.1);
    br.g.scale.setScalar(0.72);
    clk.position.set(-2.8, 5.5, 0.3);
    say.position.set(-2.8, 4.75, 0.3);
    G2.arc.add(F.im, dA, dB, dC, clk, say);
    const stand = mesh(box(1.5, 0.7, 1.1, 0.08), w, -3, -0, 0.2, G2.arc);
    stand.position.y = 0.3;
    pan.g.position.y = 0.66;
    const B = makeBrain(G2.brain), hits = KEYS.map((k) => {
      const g = new T.Group(), [x, y] = B.P[k].at;
      g.userData = { mouth: 0.5, hit: [k === "little" ? 1.2 : 1.6, k === "side" ? 1.1 : 1.3] };
      const it = H.add("L" + k, g, { kind: "tap", name: LOBES[k][0], contact: false, quiet: true });
      it.at_ = [BXX + x * BS, BYY + y * BS - 0.6];
      return it;
    }), nm = KEYS.map((k) => {
      const l = label(0.44, 620, 88);
      const [x, y] = B.P[k].at;
      const o = { front: [-1.75, 1.05], top: [0.35, 1.62], rear: [2.05, 0.85], side: [-1.35, -1.05], little: [2, -1.05] }[k];
      l.position.set(BXX + o[0] * BS, BYY + o[1] * BS * 0.92, 0.9);
      l.say(LOBES[k][0]);
      G2.brain.add(l);
      void x;
      void y;
      return l;
    }), bw = mesh(box(1.7, 0.16, 1.2, 0.06), w, BXX + 0.7, 0.08, 0, G2.brain);
    mesh(box(0.16, 1, 0.16, 0.04), matte("#4a5560"), BXX + 0.7, 0.55, -0.1, G2.brain);
    void bw;
    B.g.position.set(BXX, BYY, 0);
    B.g.scale.setScalar(BS);
    let kind = "eye", d = null, res = { eye: [], ear: [], think: [] }, last = "", lastT = 0, wire = 0, run = 0, rang = 0, deck = [], bi = 0, ok = 0, ansT = 0, glow = "", wrong = 0, down = -1e9;
    const avg = (k) => {
      const L = res[k];
      return L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : 0;
    }, arm_ = () => {
      d = { s: "wait", t: 0, w: 1.4 + Math.random() * 2.4, red: kind === "think" && Math.random() < 0.4, cm: 0 };
    }, now = () => performance.now();
    const press = (ms_) => {
      if (!["eye", "ear", "think"].includes(S.phase) || !d) return;
      if (d.s === "wait") {
        if (d.t < 0.25) return;
        d.s = "early";
        d.t = 0;
        last = "Too early!";
        c.sound.pop(170, 0.15, 0.7);
        c.refresh();
        return;
      }
      if (d.s === "red") {
        d.s = "early";
        d.t = 0;
        last = "That was red!";
        c.sound.pop(170, 0.15, 0.7);
        c.refresh();
        return;
      }
      if (d.s !== "fall") return;
      const m = ms_ ?? now() - d.t0;
      d.s = "caught";
      d.t = 0;
      d.cm = fall(m);
      d.ms = m;
      if (d.cm >= RULER) {
        miss();
        return;
      }
      res[kind].push(m);
      last = `${Math.round(m)} ms`;
      c.sound.note(m < 200 ? 988 : m < 280 ? 784 : 587, 0.09, 1);
      X.good(RX, RY, 0.8, 1.5);
      c.refresh();
    }, miss = () => {
      d.s = "missed";
      d.t = 0;
      d.cm = RULER + 8;
      last = "Missed!";
      c.sound.pop(140, 0.2, 0.8);
      c.refresh();
    };
    const dn = (e) => {
      if (!["eye", "ear", "think"].includes(S.phase) || !e.target.closest?.("#row button,canvas")) return;
      if (/Start again|თავიდან/.test(e.target.textContent || "")) return;
      down = now();
      press();
    }, click = () => {
      if (now() - down > 600) press();
    };
    const nextK = () => {
      const i = ["eye", "ear", "think"].indexOf(kind);
      if (i < 2) {
        kind = ["eye", "ear", "think"][i + 1];
        d = null;
        last = "";
        c.go("p" + kind);
      } else {
        c.addRun({ k: "time", n: avg("eye"), e: avg("ear"), t: avg("think") });
        c.win({ time: 1, n: avg("eye"), e: avg("ear"), t: avg("think") });
      }
    };
    const link = (i) => {
      if (S.phase !== "wire") return;
      if (i === wire) {
        wire++;
        c.sound.note(440 * 2 ** (wire * 2 / 12), 0.09, 1);
        X.good(...PT(i), 1, 1.2);
        c.refresh();
      } else {
        wrong++;
        c.sound.pop(170, 0.15, 0.7);
        c.note("Not yet. What comes before that?", 2.5);
      }
    }, PT = (i) => [[-2.7, AY + 0.1], [0.6, 1.3], [SXX, 2.6], [2, 3], [0.7, 2.9]][i];
    const answer = (k) => {
      if (S.phase !== "quiz" || ansT) return;
      const r = deck[bi][1];
      glow = k;
      S.good_ = k === r;
      if (k === r) {
        ok++;
        const [x, y] = B.P[k].at;
        X.good(BXX + x * BS, BYY + y * BS, 1.2, 1.8, LOBE[k]);
      }
      c.chord(k === r, 523 + bi * 20);
      ansT = 0.01;
      c.refresh();
    };
    return {
      first: "time",
      views: (m) => m,
      modes: { time() {
        K.show("time");
        addEventListener("pointerdown", dn);
        kind = "eye";
        d = null;
        res = { eye: [], ear: [], think: [] };
        last = "";
        c.go("b1");
      }, arc() {
        K.show("arc");
        wire = 0;
        run = 0;
        wrong = 0;
        c.go("r1");
      }, brain() {
        K.show("brain");
        deck = shuffle(SCENES).slice(0, 10);
        bi = ok = 0;
        ansT = 0;
        glow = "";
        c.go("look");
      } },
      phases: {
        b1: { step: 1, hint: "A ruler falls, and you must catch it. What will be faster: your eyes or your ears?", buttons: [["The eyes", c.bet("q1", 0, "peye")], ["The ears", c.bet("q1", 1, "peye")], ["Both the same", c.bet("q1", 0, "peye")]] },
        peye: { step: 1, hint: "First with the eyes. When the lamp turns green, the ruler falls. Catch it three times!", buttons: [["Start", "eye", true]] },
        pear: { step: 2, hint: "Now with the ears. Close your eyes and press when you hear the tone. The sound must be on!", buttons: [["Start", "ear", true]] },
        pthink: { step: 3, hint: "Now think first: catch only when it is green. When it is red, hold still!", buttons: [["Start", "think", true]] },
        ...Object.fromEntries(["eye", "ear", "think"].map((k, i) => [k, { step: i + 1, items: ["ruler"], enter: arm_, next: () => null, hint: () => d && !["wait", "fall", "red"].includes(d.s) ? last : { eye: "Wait for green …", ear: "Eyes closed. Listen …", think: "Green: catch! Red: hold still …" }[k], buttons: [["Catch!", click, true]], stuck: "Press the moment it starts." }])),
        sum: { step: 3, hint: "" },
        r1: { step: 1, hint: "You touch a hot pan. What comes first?", buttons: [["It hurts", c.bet("q1", 0, "wire")], ["The hand jumps away", c.bet("q1", 1, "wire")], ["Both at the same time", c.bet("q1", 0, "wire")]] },
        wire: { step: 2, enter: () => {
          wire = 0;
        }, hint: () => wire < 5 ? ["The pan is hot! Who notices it first?", "And who carries the message on?", "Where does the signal turn round?", "Who carries the answer?", "And who does the work?"][wire] : "The short cut is ready. The brain is not even in it!", buttons: () => wire < 5 ? ARC.map((a, i) => i < wire ? null : [a[1], () => link(i)]).filter(Boolean).sort((a, b) => a[0] < b[0] ? -1 : 1) : [["Touch the pan", "slow", true]], stuck: "Skin, nerve, back, nerve, muscle." },
        slow: { step: 3, quiet: true, enter: () => {
          run = 0;
          rang = 0;
        }, hint: () => run < ARC[4][2] ? "Slow motion: the signal runs to the back and turns round there." : run < OUCH ? "The hand is already away! Another signal is still on its way to the brain." : "Only now it hurts. The hand was faster." },
        r2: { step: 3, hint: "How fast does a signal run in such a nerve?", buttons: [["Like a walker", c.bet("q2", 0, "end_")], ["Like a racing car", c.bet("q2", 1, "end_")], ["Like light", c.bet("q2", 0, "end_")]] },
        end_: { step: 3, quiet: true, hint: "About 60 metres a second, like a racing car! Light is five million times faster." },
        look: { hint: "Five parts, five kinds of jobs. Press a part to see what it does best.", items: () => KEYS.map((k) => "L" + k), next: () => null, buttons: [["Start the ten scenes", "quiz", true]] },
        quiz: { enter: () => c.note(""), items: () => ansT ? [] : KEYS.map((k) => "L" + k), next: () => null, hint: () => ansT ? `${S.good_ ? "Right!" : "Not this time."} ${LOBES[deck[bi][1]][0]}: ${LOBES[deck[bi][1]][1]}.` : `${bi + 1} of 10. ${deck[bi][0]} Which part works hardest?`, buttons: () => ansT ? [] : KEYS.map((k) => [LOBES[k][0], () => answer(k)]), stuck: "Think of the sense or the movement in the scene." },
        done: {}
      },
      targets: () => [],
      onDrop() {
      },
      onTap(i) {
        if (i.key === "ruler") return click();
        const k = i.key.slice(1);
        if (S.phase === "look") {
          glow = k;
          c.sound.note(440 + KEYS.indexOf(k) * 80, 0.07, 1);
          c.note(`${LOBES[k][0]}: ${LOBES[k][1]}.`, 4);
        } else answer(k);
      },
      layout: (q) => K.layout(q),
      leave() {
        removeEventListener("pointerdown", dn);
      },
      tick(f, t, p) {
        X.tick(f, t);
        let lk = K.look(0, 3);
        if (K.now === "time") {
          const on = ["eye", "ear", "think"].includes(p);
          let L = 0, cm = 0, cl_ = 0;
          if (d) {
            d.t += f;
            if (on) {
              if (d.s === "wait" && d.t > d.w) {
                d.t = 0;
                d.s = d.red ? "red" : "fall";
                d.t0 = now();
                if (kind === "ear") c.sound.note(880, 0.25, 0.5);
              } else if (d.s === "fall") {
                if (fall(now() - d.t0) > RULER + 6 || d.t > 1.2) miss();
              } else if (d.s === "red" && d.t > 1.4) {
                d.s = "held";
                d.t = 0;
                last = "Well done, you held still.";
                c.sound.note(660, 0.06, 1);
                c.refresh();
              } else if (["caught", "missed", "early", "held"].includes(d.s) && d.t > (d.s === "caught" ? 1.5 : 1.3)) {
                if (res[kind].length >= 3) nextK();
                else {
                  arm_();
                  c.refresh();
                }
              }
            }
            L = d?.s === "fall" && kind !== "ear" ? 1 : d?.s === "red" ? 2 : d?.s === "caught" && kind !== "ear" && d.t < 0.5 ? 1 : 0;
            cm = !d ? 0 : d.s === "fall" ? Math.min(RULER + 8, fall(now() - d.t0)) : d.s === "caught" ? d.cm : d.s === "missed" ? mix(RULER + 4, RULER + 14, clamp(d.t * 3, 0, 1)) : 0;
            cl_ = d && (d.s === "caught" || d.s === "missed" || d.s === "early") ? 1 : 0;
          }
          lamp.set(L);
          S.cl = (S.cl || 0) + (cl_ - (S.cl || 0)) * damp(40, f);
          hand.set(S.cl);
          S.cm = d?.s === "wait" ? mix(S.cm || 0, 0, damp(9, f)) : cm;
          ru.position.set(RX, RY - 0.02 - S.cm / 10 * RS, 0.12);
          ru.visible = S.cm < RULER + 12;
          K.at(hit, RX, 1.6, 0.8);
          ms.visible = !!last && d && ["caught", "missed", "early", "held"].includes(d.s) || p === "done";
          ms.say(p === "done" ? `${avg("eye")} ms` : d?.s === "caught" ? `${Math.round(d.ms)} ms` : last || " ");
          sb.visible = d?.s === "caught" && on;
          if (d?.s === "caught") sb.say(`The ruler fell ${d.cm.toFixed(0)} cm`);
          lk = K.look(RX, 3.4);
        }
        if (K.now === "arc") {
          const slow = p === "slow", after = p === "r2" || p === "end_" || p === "done";
          if (slow) {
            run += f * 40 * (run < 90 ? 1 : 1.8);
            if (run >= 26 && !(rang & 1)) {
              rang |= 1;
              c.sound.note(392, 0.07, 1);
            }
            if (run >= ARC[4][2] && !(rang & 2)) {
              rang |= 2;
              c.sound.note(784, 0.1, 1.2);
              c.refresh();
              X.good(-1.6, 3.4, 1, 1.8);
            }
            if (run >= OUCH && !(rang & 4)) {
              rang |= 4;
              c.sound.pop(240, 0.2, 0.8);
              c.refresh();
            }
            if (run > OUCH + 170) c.go("r2");
          }
          if (p === "end_" && S.t > 4.5) {
            const n = (S.q1 || 0) + (S.q2 || 0);
            c.addRun({ k: "arc", n });
            c.win({ arc: 1, n, wrong });
          }
          const tch = slow || after ? 1 : wire > 0 || p === "wire" ? 1 : 0, pl = slow ? ease(clamp((run - 58) / 26, 0, 1)) : after ? 1 : p === "r1" ? 0.8 : 0;
          S.pl = (S.pl ?? 0.8) + (pl - (S.pl ?? 0.8)) * (slow ? 1 : damp(3, f));
          arm.pull(S.pl);
          void tch;
          const [tx, ty] = arm.tip(S.pl), a = clamp(run / 28, 0, 1), b = clamp((run - 34) / 26, 0, 1), q = clamp((run - 34) / (OUCH - 60), 0, 1), lit = (i) => slow || after || wire > i;
          F.set(0, AX + tx + 0.1, AY + ty + 0.05, SXX, 2.2, { bow: -0.13, r: 0.038, k: lit(1) ? 1 : lit(0) ? 0.05 : 0, hex: "#4a9fe0", on: slow && a < 1 ? 1 : 0.35, z: 0.85 });
          F.set(1, SXX, 2.6, AX + 0.5, AY + 1.25, { bow: 0.18, r: 0.038, k: lit(3) ? 1 : 0, hex: "#f0593f", on: slow && b > 0 && b < 1 ? 1 : 0.35, z: 0.85 });
          F.set(2, SXX, 2.4, SXX - 0.1, 4.4, { bow: 0, r: 0.034, k: slow || after ? 1 : 0, hex: "#7ac8ff", on: slow && q > 0 && q < 1 ? 1 : 0.3, z: 0.75 });
          F.off(3);
          F.done();
          const x0 = AX + tx + 0.1, y0 = AY + ty;
          dA.power(slow && a < 1 ? 1 : lit(0) && p === "wire" && wire === 1 ? 0.8 : 0);
          dA.position.set(mix(slow ? x0 : AX - 2.8, SXX, a), mix(slow ? y0 : AY + 0.05, 2.2, a) - Math.sin(a * 3.14) * 0.75 * 0.5, 1.1);
          dB.power(b > 0 && b < 1 && slow ? 1 : 0);
          dB.position.set(mix(SXX, AX + 0.5, b), mix(2.6, AY + 1.25, b) + Math.sin(b * 3.14) * 0.25, 1.1);
          dC.power(q > 0 && q < 1 && slow ? 1 : 0);
          dC.position.set(SXX, mix(2.4, 4.7, q), 1);
          const ouch = slow && run > OUCH ? clamp(1 - Math.abs(run - OUCH - 50) / 120, 0, 1) : 0;
          br.glow("top", ouch);
          br.glow("front", ouch * 0.6);
          clk.visible = slow;
          clk.say(`${Math.min(OUCH, Math.floor(run))} ms`);
          say.visible = slow && run > ARC[4][2];
          say.say(run < OUCH ? "Hand away: 70 ms" : "Pain: about 420 ms");
          tags.forEach((l, i) => {
            l.visible = (p === "wire" || p === "slow") && lit(i) && (p === "wire" || i === 2);
            l.say(ARC[i][1]);
            l.position.set([-2.9, -0.5, SXX + 0.1, 1.45, -0.35][i], [2.55, 0.72, 1.05, 4.05, 3.55][i], 1.4);
          });
          pan.iron.uniforms.heat.value = 0.4 + 0.06 * Math.sin(t * 2);
          if (Math.random() < f * 2) K.puff(-3 + (Math.random() - 0.5), 1.4, 0.4, 1, 0.3, 0.6);
          lk = K.look(0, 3);
        }
        if (K.now === "brain") {
          if (ansT) {
            ansT += f;
            if (ansT > 2.6) {
              ansT = 0;
              glow = "";
              bi++;
              if (bi >= 10) {
                bi = 9;
                c.addRun({ k: "brain", n: ok });
                c.win({ brain: 1, n: ok });
              } else c.refresh();
              if (bi < 10 && p === "quiz") c.relay();
            }
          }
          const right = ansT ? deck[bi][1] : "";
          KEYS.forEach((k, i) => {
            const on = ansT ? k === right : glow === k && p === "look";
            const q = B.P[k];
            q.v = (q.v || 0) + ((on ? 1 : 0) - (q.v || 0)) * damp(8, f);
            B.glow(k, q.v * (0.55 + 0.25 * Math.sin(t * 6)));
            q.g_ = (q.g_ || 0) + ((ansT && !on ? 0.75 : 0) - (q.g_ || 0)) * damp(6, f);
            B.dim(k, q.g_);
            K.at(hits[i], hits[i].at_[0], hits[i].at_[1], 0.8);
          });
          B.g.rotation.y = Math.sin(t * 0.5) * 0.08;
          lk = K.look(BXX, BYY);
        }
        K.dim(f, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.time ? r.n < 200 ? `${r.n} ms. As fast as lightning!` : `${r.n} ms with the eyes. Well caught!` : r.arc ? r.n === 2 ? "Both guesses were right!" : "The back is faster than the brain!" : r.n === 10 ? "Ten out of ten!" : `${r.n} of 10 right.`,
      after: (r) => r.time ? [["Again", "time"], ["Hot pan", "arc"], ["Light up the brain", "brain"]] : r.arc ? [["Light up the brain", "brain"], ["Catch the ruler", "time"]] : [["Again", "brain"], ["Catch the ruler", "time"]],
      next: [["Hot pan", "What is faster than pain?", "arc", "arc"], ["Light up the brain", "Ten scenes, five parts", "brain", "brain"], ["How does it work?", "Follow the signal", "film"]],
      card: (r) => r.time ? { n: r.n, unit: "ms", label: "with the eyes", say: ((b) => r.n <= (b ?? 9999) ? "The best in this class!" : `The best in this class: ${b} ms.`)(c.best("time", true)), bars: [["With the ears", r.e, "#6fbf5a"], ["With the eyes", r.n, "#2f86de"], ["Think first", r.t, "#e0a01e"]].map(([name, v, fill], i) => ({ name, v, text: `${v} ms`, fill, main: i === 1 })), ask: ASK[0] } : r.arc ? { n: 70, unit: "ms", label: "until the hand is away", say: "A blink of an eye takes much longer.", bars: [["Hand away", 70, "#e8503a"], ["It hurts", OUCH, "#8a949e"], ["A blink", 300, "#d9cdb8"]].map(([name, v, fill], i) => ({ name, v, text: `about ${v} ms`, fill, main: !i })), ask: ASK[1] } : { n: r.n, unit: "", label: "of 10 scenes right", say: ((b) => r.n >= (b ?? 0) ? "The best in this class!" : `The best in this class: ${b}.`)(c.best("brain")), bars: [["Right", r.n, "#4fa62a"], ["Wrong", 10 - r.n, "#d8232f"]].map(([name, v, fill], i) => ({ name, v, text: String(v), fill, main: !i })), ask: ASK[2] },
      stats: () => K.now === "time" ? [[avg("eye") ? `${avg("eye")} ms` : "–", "eyes"], [avg("ear") ? `${avg("ear")} ms` : "–", "ears"], [avg("think") ? `${avg("think")} ms` : "–", "think first"]] : K.now === "arc" ? [[`${Math.min(5, wire)} / 5`, "way ready"], [S.phase === "slow" ? `${Math.min(OUCH, Math.floor(run))} ms` : "–", "time"], [String(wrong), "mistakes"]] : [[S.phase === "look" ? "–" : `${bi + 1} / 10`, "scene"], [String(ok), "right"], [S.phase === "look" ? "–" : String(bi + (ansT ? 1 : 0) - ok), "mistakes"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "time" ? ["Catch the ruler", `${r.n} ms`, clamp(2e4 / Math.max(1, r.n), 10, 100), "#2f86de"] : r.k === "arc" ? ["Hot pan", `${r.n} / 2`, 30 + r.n * 35, "#e8503a"] : ["Light up the brain", `${r.n} / 10`, r.n * 10, "#d8578f"],
      debug: { press, link, state: () => d?.s, wire: () => link(wire), right: () => answer(deck[bi][1]), wrong: () => answer(KEYS.find((k) => k !== deck[bi][1])), info: () => [S.phase, kind, res, bi, ok] }
    };
    void KN;
    void TYPICAL;
    void rg;
    void pop;
    void V;
  }
});
export {
  reflex_lab_default as default
};
