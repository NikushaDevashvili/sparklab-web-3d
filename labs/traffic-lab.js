// app/labs/traffic-lab.js
import * as T2 from "three";
import { createDesk as createDesk2, V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2 } from "../core/desk.js";
import { createCity, makeSignal as makeSignal2, CZ, CY, HW, HD } from "../core/crossroads.js";
import { makeUno as makeUno2, makeBoard as makeBoard2, makeLed as makeLed2, makeRes as makeRes2, makeWire as makeWire2, holePos as holePos2, railHole, RAILZ as RAILZ2, colX as colX2, BY as BY2, P as PITCH, WHEX as WHEX2, HEX as HEX2, glow as glow2, glowTex as glowTex2, road as road2, createFlow as createFlow2 } from "../core/arduino.js";
import { solve, why, netOf, COLS as COLS2, MAX } from "../core/breadboard.js";
import { PINS, LAMPS, at, code } from "./traffic-program.js";
import { createTraffic } from "./traffic-rules.js";
import { W as TXT } from "./traffic-words.js";

// app/core/parts-film.js
import * as T from "three";
import { createDesk, V, clamp, mix, damp, ease, rbox, pm, mesh } from "../core/desk.js";
import { makeUno, makeBoard, makeLed, makeRes, makeWire, holePos, colX, RAILZ, BY, P, HEX, WHEX, glow, glowTex, road, createFlow } from "../core/arduino.js";
import { makeSignal } from "../core/crossroads.js";
import { COLS } from "../core/breadboard.js";
import { $, calm } from "../core/util.js";
import { lang } from "../core/i18n.js";
var L = () => lang.id === "ka" ? 1 : 0;
var el = (h, c = "", x = "") => {
  const e = document.createElement(h);
  if (c) e.className = c;
  if (x) e.innerHTML = x;
  return e;
};
var CSS = `#pfTags{position:absolute;inset:0;pointer-events:none;overflow:hidden}.pfT{position:absolute;transform:translate(-50%,-50%);padding:6px 14px;border-radius:16px;background:#20232cf0;color:#fff;font-size:16px;line-height:20px;font-weight:700;text-align:center;box-shadow:0 4px 14px #0004;transition:opacity .3s;max-width:230px;text-wrap:balance}.pfT small{display:block;font-size:13.5px;line-height:17px;font-weight:500}.pfT[hidden]{display:none}.pfT i{display:inline-block;width:14px;height:14px;border-radius:4px;margin-right:7px;vertical-align:-1px;box-shadow:0 0 0 1.5px #fff9}
#pfCard{position:absolute;left:var(--gap);top:calc(var(--gap)*2 + 52px);width:304px;padding:16px 20px;border-radius:28px;color:#fff;z-index:2;pointer-events:none}#pfCard[hidden]{display:none}#pfCard h2{margin:0 0 8px;font-size:22px;line-height:28px;font-weight:600;color:#fff}#pfCard dl{margin:0;display:grid;gap:8px}#pfCard dt{font-size:13px;line-height:16px;color:#ffffffd1;font-weight:500}#pfCard dd{margin:0;font-size:16px;line-height:20px;font-weight:600}#pfCard pre{margin:0;font:600 14px/22px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono","Noto Sans Georgian",monospace;white-space:pre}#pfCard pre div{padding:0 8px;margin:0 -8px;border-radius:8px}#pfCard pre .on{background:#fff;color:#15161c}
@media(max-aspect-ratio:1/1){#pfCard{top:calc(var(--gap)*3 + 104px);right:var(--gap);width:auto;padding:10px 16px;border-radius:22px}#pfCard h2{font-size:17px;line-height:22px;margin-bottom:4px}#pfCard dl{grid-template-columns:1fr 1fr;gap:4px 14px}#pfCard dt{font-size:12px;line-height:14px}#pfCard dd{font-size:13.5px;line-height:17px}#pfCard pre{font-size:12.5px;line-height:18px}.pfT{font-size:13.5px;line-height:17px;padding:4px 10px;max-width:150px}.pfT small{font-size:12px;line-height:14px}}
@media(max-height:560px) and (min-aspect-ratio:1/1){#pfCard{top:64px;width:232px;padding:8px 14px;border-radius:20px}#pfCard h2{font-size:16px;line-height:20px;margin-bottom:4px}#pfCard dl{gap:3px}#pfCard dt{font-size:11.5px;line-height:13px}#pfCard dd{font-size:13px;line-height:15px}#pfCard pre{font-size:12px;line-height:16px}.pfT{font-size:13px;line-height:16px;padding:3px 10px}.pfT small{font-size:11.5px;line-height:13px}}`;
var STEPS = {
  meet: { say: "Five parts, and each one has one job. Together they make a traffic light.", fit: [18.5, 13.5, 0, 1, 0.6], make(k) {
    const it = [[k.uno(1), -4.6, 2.2, ["Arduino", "Arduino"], ["runs the program", "პროგრამას ასრულებს"], 3.4], [k.board(0.92), 4.4, 2.2, ["Breadboard", "სამონტაჟო დაფა"], ["joins the parts", "ნაწილებს აერთებს"], 3], [k.led("red", 1.9), -6, -3.6, ["LED", "შუქდიოდი (LED)"], ["shines", "ანათებს"], 3.7], [k.res(2.6), -0.3, -3.4, ["Resistor", "რეზისტორი"], ["protects", "იცავს"], 2.4], [k.wire("blue", V(3.8, 0.4, -3.2), V(7.6, 0.4, -3.6)), 0, 0, ["Wire", "სადენი"], ["carries the current", "დენი გადააქვს"], 0]];
    it.forEach(([q, x, z, n, j, h], i) => {
      if (i < 4) {
        q.g.position.x = x;
        q.g.position.z = z;
        q.y0 = q.g.position.y;
        if (i === 3) q.g.rotation.y = Math.PI / 2;
      }
      k.tag(n, null, i < 2 ? V(x, 0.3, z + 4) : i < 4 ? V(x, h + 1.3, z) : V(5.7, 3.7, -3.4), 0.06 + i * 0.16, j);
    });
    return (u) => {
      it.forEach(([q], i) => {
        if (i < 4) {
          const a = clamp((u - 0.06 - i * 0.16) / 0.1);
          q.g.position.y = q.y0 + Math.sin(a * Math.PI) * 1;
        }
      });
      it[2][0].set(u > 0.42 ? 12 : 0);
    };
  } },
  led: { say: "An LED is a tiny lamp. Inside it sits a small crystal, and it shines when current flows through it.", card: [["LED, the lamp", "შუქდიოდი (LED)"], [["Job", "საქმე"], ["shines", "ანათებს"]], [["Voltage it needs", "რა ძაბვა სჭირდება"], ["about 2 volts", "დაახლოებით 2 ვოლტი"]], [["Current here", "დენი აქ"], ["12 milliamps, 20 at most", "12 მილიამპერი, არაუმეტეს 20-ის"]], [["Direction", "მიმართულება"], ["one way only", "მხოლოდ ერთი მიმართულებით"]]], fit: [12, 13, 0.3, 5, 0.16], make(k) {
    const q = k.led("red", 4.6, 1), chip = k.add(new T.BoxGeometry(0.055, 0.05, 0.055), new T.MeshBasicMaterial({ color: "#fff2c4", toneMapped: false }), -0.07, 0.72, 0, q.g), gl = glow("#ffd27a", 0.6, 0), gold = k.add(new T.TubeGeometry(new T.CatmullRomCurve3([V(-0.07, 0.745, 0), V(-0.01, 0.8, 0), V(0.09, 0.66, 0)]), 16, 8e-3, 6), pm({ color: "#ffcf4a", metalness: 1, roughness: 0.3 }), 0, 0, 0, q.g);
    void gold;
    gl.position.set(-0.07, 0.74, 0);
    q.g.add(gl);
    const Y = (y) => q.g.position.y + y * 4.6;
    q.g.rotation.y = -0.12;
    k.tag(["Crystal", "კრისტალი"], V(-0.3, Y(0.75), 0.3), V(-3.6, Y(1), 0), 0.1, ["makes the light", "სინათლეს ქმნის"]);
    k.tag(["Clear cap", "გამჭვირვალე თავი"], V(1.05, Y(0.72), 0.3), V(4.2, Y(0.95), 0), 0.28, ["spreads the light", "სინათლეს ფანტავს"]);
    k.tag(["Long leg: +", "გრძელი ფეხი: +"], V(-0.62, Y(-0.75), 0.2), V(-3.7, Y(-0.62), 0), 0.46, ["current goes in", "დენი შედის"]);
    k.tag(["Short leg: –", "მოკლე ფეხი: –"], V(0.62, Y(-0.48), 0.2), V(4.1, Y(-0.42), 0), 0.62, ["current goes out", "დენი გამოდის"]);
    const R = road([V(-0.58, 0.2, 0.25), V(-0.58, Y(0.35), 0.25), V(-0.34, Y(0.72), 0.3), V(0, Y(0.78), 0.3), V(0.42, Y(0.6), 0.3), V(0.58, Y(0.3), 0.25), V(0.58, Y(-0.7), 0.25)]);
    return (u, t) => {
      const on = u > 0.4;
      q.set(on ? 11 : 0);
      q.m.opacity = 0.38;
      gl.material.opacity = on ? 1 : 0;
      if (on) k.flow.path(R, t * 2.6, { gap: 1, size: 1.7 });
    };
  } },
  way: { say: "Current passes an LED only one way: in at the long leg, out at the short one. The wrong way round it stays dark.", card: [["One way only", "მხოლოდ ერთი გზით"], [["Long leg", "გრძელი ფეხი"], ["to plus, the pin", "პლუსისკენ, პინისკენ"]], [["Short leg", "მოკლე ფეხი"], ["to minus, GND", "მინუსისკენ, GND-სკენ"]], [["Turned round?", "უკუღმა დგას?"], ["It stays dark, but it does not break", "არ ანათებს, მაგრამ არ ფუჭდება"]]], fit: [16, 10, 0, 3.6, 0.22], make(k) {
    const mk = (x, turn) => {
      const q = k.led("green", 3, 1);
      q.g.position.x = x;
      if (turn) q.g.rotation.y = Math.PI;
      const y = 1.2, p = (a, hex) => {
        const s = k.add(new T.CylinderGeometry(0.1, 0.1, 2, 14).rotateZ(Math.PI / 2), pm({ color: hex, roughness: 0.5 }), x + a * 1.4, y - 0.55, 0);
        return s;
      };
      p(-1, "#e23b2e");
      p(1, "#23262d");
      return q;
    }, A = mk(-4, false), B = mk(4, true);
    const sign = (x, s, hex) => k.disc(x, 0.65, 0, s, hex);
    sign(-6.8, "+", "#d8322a");
    sign(-1.2, "–", "#2456c4");
    sign(1.2, "+", "#d8322a");
    sign(6.8, "–", "#2456c4");
    k.tag(["The right way", "სწორად"], null, V(-4, 8, 0), 0.08, ["it shines", "ანათებს"]);
    k.tag(["Turned round", "უკუღმა"], null, V(4, 8, 0), 0.4, ["it stays dark", "არ ანათებს"]);
    const Y = (y) => A.g.position.y + y * 3, R = road([V(-6.4, 0.65, 0.15), V(-4.38, 0.65, 0.15), V(-4.38, Y(0.4), 0.2), V(-4, Y(0.85), 0.25), V(-3.62, Y(0.4), 0.2), V(-3.62, 0.65, 0.15), V(-1.6, 0.65, 0.15)]), S = road([V(1.6, 0.65, 0.15), V(3.62, 0.65, 0.15), V(3.62, Y(0.3), 0.2)]);
    const stop = k.disc(3.62, Y(0.42), 0.5, "✕", "#c4231a", 0.42);
    return (u, t) => {
      A.set(u > 0.08 ? 12 : 0);
      B.set(0);
      if (u > 0.06) k.flow.path(R, t * 2.6, { gap: 0.9, size: 1.5 });
      stop.visible = u > 0.42;
      if (u > 0.4) k.flow.path(S, calm ? 0 : Math.min(t % 2.2, 1.5) * 0.35, { gap: 0.75, size: 1.5 });
    };
  } },
  strong: { say: "An Arduino pin gives 5 volts, but a red LED needs only about 2. Without help far too much current rushes through, and the LED burns out.", card: [["Too strong!", "ზედმეტად ძლიერი!"], [["The pin gives", "პინი იძლევა"], ["5 volts", "5 ვოლტს"]], [["The LED needs", "შუქდიოდს სჭირდება"], ["about 2 volts", "დაახლოებით 2 ვოლტი"]], [["Current without help", "დენი დაცვის გარეშე"], ["more than 90 milliamps", "90 მილიამპერზე მეტი"]], [["It can take", "უძლებს"], ["about 20 milliamps", "დაახლოებით 20 მილიამპერს"]]], fit: [15, 11, 0.3, 4.4, 0.2], make(k) {
    const col = (x, h, hex) => {
      const m = k.add(rbox(1.7, 1, 1.7, 0.08).translate(0, 0.5, 0), pm({ color: hex, roughness: 0.35, clearcoat: 0.5 }), x, 0, 0);
      m.scale.y = 0.01;
      m.h = h;
      return m;
    }, a = col(-5, 7.5, "#2f7fe0"), b = col(-1.7, 3, "#e5483b"), gap = k.add(rbox(1.7, 4.4, 1.7, 0.08), new T.MeshBasicMaterial({ color: "#ffb000", transparent: true, opacity: 0.5, depthWrite: false }), -1.7, 5.25, 0), q = k.led("red", 3.4, 1), puffs = Array.from({ length: 7 }, () => {
      const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: "#77716b", transparent: true, depthWrite: false, opacity: 0 }));
      k.g.add(s);
      return s;
    });
    gap.castShadow = false;
    q.g.position.x = 4.4;
    k.tag(["5 volts", "5 ვოლტი"], null, V(-5, 8.4, 0), 0.05, ["from the pin", "პინიდან"]);
    k.tag(["2 volts", "2 ვოლტი"], V(-1.7, 1.6, 0.9), V(-1.7, 1.6, 1.1), 0.2, ["for the LED", "შუქდიოდს"]);
    k.tag(["3 volts too much", "3 ვოლტი ზედმეტია"], null, V(-1.7, 5.4, 1.1), 0.36);
    k.tag(["Burned out", "დაიწვა"], null, V(4.4, 9, 0), 0.8);
    const Y = (y) => q.g.position.y + y * 3.4, R = road([V(3.97, 0.2, 0.25), V(3.97, Y(0.4), 0.25), V(4.4, Y(0.85), 0.3), V(4.83, Y(0.4), 0.25), V(4.83, 0.3, 0.25)]);
    return (u, t, dt) => {
      a.scale.y = Math.max(0.01, a.h * ease(clamp((u - 0.02) / 0.12)));
      b.scale.y = Math.max(0.01, b.h * ease(clamp((u - 0.16) / 0.12)));
      gap.visible = u > 0.34;
      gap.material.opacity = 0.5 + 0.15 * Math.sin(t * 5);
      const hot = u > 0.5 && u < 0.78, dead = u >= 0.78;
      q.set(hot ? 34 : 0, dead ? 0.3 : dt, dead);
      if (hot) {
        k.flow.path(R, t * 11, { gap: 0.62, size: 1.6, hex: "#ff8a3a" });
        q.g.position.x = 4.4 + (calm ? 0 : Math.sin(t * 60) * 0.03);
      }
      puffs.forEach((s, i) => {
        const v = clamp((u - 0.78 - i * 0.012) / 0.2);
        s.material.opacity = v > 0 && v < 1 ? (1 - v) * 0.8 : 0;
        s.position.set(4.4 + Math.sin(i * 2.3) * 0.5 * v, Y(1.1) + v * 3, 0.2);
        s.scale.setScalar(1.2 + v * 2.6);
      });
    };
  } },
  resistor: { say: "That is the job of the resistor: it holds the current back. With it, just enough flows in the whole circle, and the LED lives.", card: [["Resistor, the protector", "რეზისტორი, მცველი"], [["Job", "საქმე"], ["holds the current back", "დენს აკავებს"]], [["Size here", "ზომა აქ"], ["220 ohm", "220 ომი"]], [["Without it", "მის გარეშე"], ["more than 90 milliamps", "90 მილიამპერზე მეტი"]], [["With it", "მასთან ერთად"], ["12 milliamps", "12 მილიამპერი"]]], fit: [17, 13.5, 0, 2.2, 0.52], make(k) {
    const lane = (z, res) => {
      const q = k.led("red", 2.3, 1), w = (a2, b2, hex) => k.add(new T.CylinderGeometry(0.13, 0.13, b2 - a2, 14).rotateZ(Math.PI / 2), pm({ color: hex, roughness: 0.5 }), (a2 + b2) / 2, 0.75, z);
      q.g.position.set(4.2, q.g.position.y, z);
      if (res) {
        const r = k.res(4.4);
        r.g.position.set(-1.5, -0.57, z);
        r.g.rotation.y = Math.PI / 2;
        w(-7, -2.8, "#e23b2e");
        w(-0.2, 3.95, "#c9ced6");
      } else w(-7, 3.95, "#e23b2e");
      w(4.45, 7, "#23262d");
      k.disc(-7.4, 0.75, z, "+", "#d8322a");
      k.disc(7.4, 0.75, z, "–", "#2456c4");
      const Y = (y) => q.g.position.y + y * 2.3;
      return { q, R: road([V(-7, 0.75, z + 0.15), V(3.9, 0.75, z + 0.15), V(3.9, Y(0.4), z + 0.2), V(4.2, Y(0.85), z + 0.2), V(4.5, Y(0.4), z + 0.2), V(4.5, 0.75, z + 0.15), V(7, 0.75, z + 0.15)]) };
    }, a = lane(-5.2, false), b = lane(3.4, true);
    k.tag(["Without: far too much", "მის გარეშე: ძალიან ბევრი"], null, V(-3.4, 2.4, -5.2), 0.06);
    k.tag(["With a resistor: just right", "რეზისტორით: ზუსტად საჭირო"], null, V(-3.4, 2.9, 3.4), 0.36);
    return (u, t, dt) => {
      const dead = u > 0.32;
      a.q.set(dead ? 0 : u > 0.05 ? 34 : 0, dead ? 0.3 : dt, dead);
      if (u > 0.04 && !dead) k.flow.path(a.R, t * 10, { gap: 0.55, size: 1.5, hex: "#ff8a3a" });
      b.q.set(u > 0.38 ? 12 : 0);
      if (u > 0.36) k.flow.path(b.R, t * 2.2, { gap: 1.1, size: 1.5 });
    };
  } },
  stripes: { say: "Its coloured stripes are its name. Red, red, brown means 2, 2 and one zero: 220 ohm.", card: [["Read the stripes", "წაიკითხე ზოლები"], [["Red", "წითელი"], ["2", "2"]], [["Red", "წითელი"], ["2", "2"]], [["Brown", "ყავისფერი"], ["one zero", "ერთი ნული"]], [["Gold", "ოქროსფერი"], ["at most 5 % off", "სიზუსტე 5 %"]]], fit: [13, 8.6, 0, 3, 0.3], make(k) {
    const r = k.res(17);
    r.g.rotation.y = Math.PI / 2 + Math.PI;
    r.g.position.y = -2.6;
    const X = [-0.185, -0.0675, 0.0325, 0.175].map((v) => v * 17), Y = 0.3 * 17 - 2.6;
    [["2", "#d8281e"], ["2", "#d8281e"], [["one zero", "ერთი ნული"], "#6b3a16"], ["±5 %", "#cfa036"]].forEach(([s, hex], i) => k.tag(Array.isArray(s) ? s : [s, s], V(X[i], Y + 1.4, 0.6), V(X[i] + [-0.8, -0.3, 0.5, 1.2][i], Y + 3, 0), 0.08 + i * 0.16, null, hex));
    k.tag(["220 ohm", "220 ომი"], null, V(0, 0.5, 3.4), 0.74);
    return () => {
    };
  } },
  board: { say: "A breadboard holds the parts and joins them without glue. Inside are metal clips: five holes in a short row are one connection, and so is each long line.", card: [["Breadboard", "სამონტაჟო დაფა"], [["Job", "საქმე"], ["joins the parts", "ნაწილებს აერთებს"]], [["Short row", "მოკლე რიგი"], ["5 holes, one connection", "5 ხვრელი, ერთი შეერთება"]], [["Long line + or –", "გრძელი ხაზი + ან –"], ["joined from end to end", "ბოლომდე შეერთებულია"]], [["The gap in the middle", "შუა ღარი"], ["splits the rows", "რიგებს ყოფს"]]], fit: [13, 14, 0, 0.9, 0.8], make(k) {
    const S = 1.25, b = k.board(S), base = new T.Group();
    k.g.add(base);
    base.scale.setScalar(S);
    k.add(rbox(8.3, 0.2, 5.5, 0.05), pm({ color: "#dedace", roughness: 0.6 }), 0, 0.1, 0, base);
    const metal = pm({ color: "#cfd6de", metalness: 1, roughness: 0.3 }), g1 = new T.BoxGeometry(P * 0.62, 0.1, 1.2), im = new T.InstancedMesh(g1, metal, COLS * 2), M = new T.Matrix4();
    im.castShadow = true;
    for (let c = 1; c <= COLS; c++) for (const s of [0, 1]) im.setMatrixAt((c - 1) * 2 + s, M.makeTranslation(colX(c), 0.26, s ? 0.889 : -0.889));
    base.add(im);
    for (const r in RAILZ) k.add(new T.BoxGeometry(COLS * P, 0.1, P * 0.62), metal, 0, 0.26, RAILZ[r], base);
    const hi = (w, d, x, z, hex) => {
      const m = k.add(new T.BoxGeometry(w, 0.14, d), new T.MeshBasicMaterial({ color: hex, toneMapped: false }), x, 0.27, z, base);
      m.castShadow = false;
      return m;
    }, one = hi(P * 0.7, 1.27, colX(8), 0.889, "#25c26b"), line = hi(COLS * P, P * 0.7, 0, RAILZ["-b"], "#3f8cff");
    k.tag(["One short row", "ერთი მოკლე რიგი"], V(colX(8) * S, 0.5, 1.6 * S), V(-4.6, 2.2, 3.2), 0.44, ["5 holes are joined", "5 ხვრელი შეერთებულია"]);
    k.tag(["Minus line", "მინუს ხაზი"], V(3.2, 0.5, RAILZ["-b"] * S), V(4.6, 2.2, 3.6), 0.66, ["the whole line is joined", "მთელი ხაზი შეერთებულია"]);
    return (u, t) => {
      const o = ease(clamp((u - 0.12) / 0.22));
      b.g.position.set(0, 0.22 * S + o * 2, -o * 4.6);
      b.g.rotation.x = o * 0.5;
      one.visible = u > 0.42;
      line.visible = u > 0.64;
      const p = 0.75 + 0.25 * Math.sin(t * 5);
      one.material.color.set("#25c26b").multiplyScalar(p);
      line.material.color.set("#3f8cff").multiplyScalar(p);
    };
  } },
  wire: { say: "A wire is a road for the current: copper inside, plastic around it. Its colour changes nothing, it only helps you to find your way.", card: [["Jumper wire", "შემაერთებელი სადენი"], [["Job", "საქმე"], ["carries the current", "დენი გადააქვს"]], [["Inside", "შიგნით"], ["copper", "სპილენძი"]], [["Colour", "ფერი"], ["free to choose. Black is often used for GND", "ნებისმიერი. GND-სთვის ხშირად შავს იღებენ"]]], fit: [14.5, 11.5, 0, 2.2, 0.34], make(k) {
    const seg = (x0, x1, r, m) => k.add(new T.CylinderGeometry(r, r, x1 - x0, 40, 1).rotateZ(Math.PI / 2), m, (x0 + x1) / 2, 3.1, -1), cu = pm({ color: "#d9824a", metalness: 1, roughness: 0.28 });
    seg(-7.5, 0.6, 0.95, pm({ color: "#2f6fe0", roughness: 0.4, clearcoat: 0.4 }));
    const st = [];
    for (let i = 0; i < 7; i++) {
      const a = i / 6 * 6.283, y = i ? Math.sin(a) * 0.42 : 0, z = i ? Math.cos(a) * 0.42 : 0;
      st.push(k.add(new T.CylinderGeometry(0.215, 0.215, 5.4, 18).rotateZ(Math.PI / 2), cu, 3.1, 3.1 + y, -1 + z));
    }
    [["red", -4.6], ["yellow", -0.2], ["black", 4.2]].forEach(([c, x], i) => k.wire(c, V(x - 1.7, 0.35, 3.6), V(x + 1.7, 0.35, 3.6)));
    k.tag(["Plastic", "პლასტმასი"], V(-3.4, 4, -0.8), V(-4.2, 5.8, -1), 0.1, ["keeps the current in", "დენს შიგნით აჩერებს"]);
    k.tag(["Copper", "სპილენძი"], V(3.6, 3.8, -0.8), V(4.2, 5.8, -1), 0.3, ["lets the current run", "დენს ატარებს"]);
    k.tag(["Every colour works the same", "ყველა ფერი ერთნაირად მუშაობს"], null, V(-0.2, 0.4, 5.6), 0.6);
    const R = road([V(-7.5, 3.1, 0.15), V(5.8, 3.1, 0.15)]);
    return (u, t) => {
      if (u > 0.28) k.flow.path(R, t * 2.6, { gap: 1.1, size: 1.8 });
    };
  } },
  arduino: { say: "The Arduino is a small computer. Its black chip remembers your program and runs it. Every numbered pin is a switch that the program can turn on and off.", card: [["Arduino UNO", "Arduino UNO"], [["Job", "საქმე"], ["runs your program", "შენს პროგრამას ასრულებს"]], [["Pins as switches", "პინები, როგორც გადამრთველები"], ["14, numbered 0 to 13", "14, ნომრით 0-დან 13-მდე"]], [["A pin gives", "პინი იძლევა"], ["5 volts or nothing", "5 ვოლტს ან არაფერს"]], [["Without power", "დენის გარეშე"], ["it still remembers the program", "პროგრამა მაინც ახსოვს"]]], fit: [15, 11.5, 0, 1.6, 0.74], make(k) {
    const q = k.uno(1.6), at2 = (h, y = 0) => q.holes[h].clone().multiplyScalar(1.6).add(V(0, y, 0)), box = (x, y, z, w, d, hex = "#ffe14a") => {
      const m = k.add(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.5, depthTest: false, toneMapped: false }), x, y, z);
      m.castShadow = false;
      m.renderOrder = 9;
      return m;
    }, H = [box(-4.2, 2.9, -1.85, 2.7, 2), box(1.98, 2, 0.98, 5.8, 1.5), box((at2("D13").x + at2("D8").x) / 2, 2.6, at2("D13").z, 2.7, 0.6), box((at2("D7").x + at2("D0").x) / 2, 2.6, at2("D7").z, 3.3, 0.6), box((at2("GND1").x + at2("GND2").x) / 2, 2.6, at2("GND1").z, 0.9, 0.6, "#4c9bff")];
    k.tag(["USB plug", "USB შესაერთებელი"], V(-4.4, 2.8, -2.4), V(-5, 3, -5.6), 0.08, ["power and program", "დენი და პროგრამა"]);
    k.tag(["Pins 0 to 13", "პინები 0–13"], V(1.6, 2.6, at2("D7").z), V(2.4, 3, -6), 0.3, ["the switches", "გადამრთველები"]);
    k.tag(["Chip", "ჩიპი"], V(2, 2.2, 1), V(6.2, 2.6, 1.8), 0.52, ["the brain", "ტვინი"]);
    k.tag(["GND", "GND"], V((at2("GND1").x + at2("GND2").x) / 2, 2.6, at2("GND1").z), V(0.6, 1.2, 6.2), 0.74, ["the way back", "უკან დასაბრუნებელი გზა"]);
    const when = [0.08, 0.52, 0.3, 0.3, 0.74];
    return (u, t) => {
      q.on.set(1);
      H.forEach((m, i) => {
        m.visible = u > when[i];
        m.material.opacity = 0.28 + 0.16 * Math.sin(t * 4);
      });
    };
  } },
  circle: { say: "HIGH switches a pin on: 5 volts. The current runs in a circle, from the pin through the LED and the resistor and back to GND. LOW stops it.", card: [["The circuit", "წრედი"], [["HIGH", "HIGH"], ["pin on, 5 volts", "პინი ჩართულია, 5 ვოლტი"]], [["LOW", "LOW"], ["pin off, 0 volts", "პინი გამორთულია, 0 ვოლტი"]], [["Circle broken?", "წრე გაწყდა?"], ["No current anywhere", "დენი აღარსად გადის"]]], fit: [16.5, 9.5, 0, 1.4, 0.72], make(k) {
    const c = k.circuit(["red"]);
    k.tag(["Pin 11: HIGH", "პინი 11: HIGH"], null, c.pin("red").add(V(-0.4, 2.3, -0.4)), 0.02, null, null, () => c.on.red);
    k.tag(["Pin 11: LOW", "პინი 11: LOW"], null, c.pin("red").add(V(-0.4, 2.3, -0.4)), 0.02, null, null, () => !c.on.red);
    k.tag(["GND: back again", "GND: უკან"], null, c.gnd().add(V(-1.7, 0.8, 2.2)), 0.24);
    return (u, t, dt) => {
      c.on.red = u < 0.5 || u > 0.76;
      c.run(t, dt);
    };
  } },
  loop: { say: "setup runs once. Then loop runs from top to bottom, again and again, until you take the power away. That is why a traffic light never stops.", card: [["The program", "პროგრამა"]], fit: [16.5, 12, 0.2, 1.9, 0.62], make(k) {
    const c = k.circuit(["red", "yellow", "green"]), s = makeSignal({ scene: k.g }, 1.5), SEQ = [["red", 2.6], ["green", 2.6], ["yellow", 1.3]], T_ = 6.5;
    s.at(V(3.7, 0, -2.9), 0.4, -0.36);
    const E = k.code([["void setup() {", -1], ["  // pins: once", 0], ["}", -1], ["void loop() {", -1], ["  // red, 7 s", 1], ["  // green, 7 s", 2], ["  // yellow, 3 s", 3], ["}  // again", -1]], [["void setup() {", -1], ["  // პინები: ერთხელ", 0], ["}", -1], ["void loop() {", -1], ["  // წითელი, 7 წმ", 1], ["  // მწვანე, 7 წმ", 2], ["  // ყვითელი, 3 წმ", 3], ["}  // თავიდან", -1]]);
    k.tag(["The big light copies the small one", "დიდი შუქნიშანი პატარას იმეორებს"], null, V(0.1, 5, -2.9), 0.3);
    return (u, t, dt, el3) => {
      let x = el3 - 1.2, i = -1;
      if (x > 0) {
        x %= T_;
        i = 0;
        while (x > SEQ[i][1]) x -= SEQ[i++][1];
      }
      for (const q of ["red", "yellow", "green"]) c.on[q] = i >= 0 && SEQ[i][0] === q;
      c.run(t, dt);
      s.set(c.on, dt);
      E(i + 1);
    };
  } }
};
var captionsOf = (keys, secs = 9) => keys.map((k, i) => [i * secs, STEPS[k].say]);
function createPartsFilm(stage, film2) {
  if (!$("pfCss")) {
    const s = el("style");
    s.id = "pfCss";
    s.textContent = CSS;
    document.head.append(s);
  }
  const keys = film2.parts, SEC = film2.secs || 9, st = createDesk(stage), cam = st.camera, view = $("view"), box = el("div"), card = el("section", "glass");
  box.id = "pfTags";
  card.id = "pfCard";
  box.dataset.raw = card.dataset.raw = "";
  card.hidden = true;
  view.append(box);
  $("app").insertBefore(card, $("dock"));
  cam.fov = 24;
  const make = (key) => {
    const S = STEPS[key], g = new T.Group(), tags = [], flow = createFlow(g, 220);
    st.scene.add(g);
    let lines = null;
    const k = {
      g,
      flow,
      add: (geo, m, x = 0, y = 0, z = 0, p = g) => mesh(geo, m, x, y, z, p),
      up: (q, s, y = 0) => {
        q.g.scale.setScalar(s);
        q.g.position.y = y;
        g.add(q.g);
        return q;
      },
      led(hex, s = 1, clear) {
        const q = makeLed(hex);
        q.legs(1.5, 1.15);
        k.up(q, s, 1.16 * s + 0.02);
        void clear;
        const set = q.set;
        q.set = (ma, dt = 0.05, dead) => set.call(q, ma, dt, dead);
        return q;
      },
      res: (s) => k.up(makeRes(), s, 0.26 * s),
      uno: (s) => {
        const q = makeUno();
        q.on.set(1);
        return k.up(q, s, 0);
      },
      board: (s) => k.up(makeBoard(), s, 0),
      wire(hex, a, b) {
        const q = makeWire(hex);
        q.to(a, b);
        g.add(q.g);
        return q;
      },
      disc(x, y, z, s, hex, r = 0.5) {
        const c = document.createElement("canvas");
        c.width = c.height = 128;
        const q = c.getContext("2d");
        q.fillStyle = hex;
        q.beginPath();
        q.arc(64, 64, 60, 0, 7);
        q.fill();
        q.lineWidth = 6;
        q.strokeStyle = "#fff";
        q.stroke();
        q.fillStyle = "#fff";
        q.font = "800 84px system-ui,sans-serif";
        q.textAlign = "center";
        q.textBaseline = "middle";
        q.fillText(s, 64, 68);
        const t = new T.CanvasTexture(c);
        t.colorSpace = T.SRGBColorSpace;
        const m = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false }));
        m.scale.setScalar(r * 2);
        m.position.set(x, y, z);
        m.renderOrder = 12;
        g.add(m);
        return m;
      },
      tag(words2, at2, to, from = 0, small = null, hex = null, when = null) {
        const e = el("div", "pfT");
        e.hidden = true;
        box.append(e);
        let line = null;
        if (at2 && at2.distanceTo(to) > 0.6) {
          const d = to.clone().sub(at2), n = d.length();
          line = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, n, 8), new T.MeshBasicMaterial({ color: "#20232c", depthTest: false, transparent: true }));
          line.position.copy(at2).addScaledVector(d, 0.5);
          line.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
          line.renderOrder = 10;
          const dot = new T.Mesh(new T.SphereGeometry(0.11, 14, 10), new T.MeshBasicMaterial({ color: "#ffffff", depthTest: false, transparent: true }));
          dot.position.copy(at2);
          dot.renderOrder = 11;
          line.dot = dot;
          g.add(line, dot);
        }
        tags.push({ e, words: words2, small, hex, to, from, when, line, on: null });
      },
      code(en, ka) {
        let was = -1;
        lines = [en, ka];
        return (i) => {
          if (was !== i) {
            was = i;
            for (const d of card.querySelectorAll("pre div")) d.classList.toggle("on", +d.dataset.i === i);
          }
        };
      },
      circuit(cols) {
        const uno = k.uno(1), bb = k.board(1), home = { red: 4, yellow: 13, green: 22 }, pin = { red: "D11", yellow: "D10", green: "D9" }, H = (h) => {
          const p = holePos(h);
          return p ? p.add(bb.g.position) : uno.holes[h].clone().add(uno.g.position);
        }, R = {}, led = {}, on = {};
        uno.g.position.set(-4.45, 0, 1.5);
        bb.g.position.set(3.75, 0, 1.5);
        const black = k.wire("black", H("GND2"), H("-b1")), up = (h, y = 0.05) => H(h).add(V(0, y, 0));
        for (const c of cols) {
          const x = home[c], q = makeLed(c), r = makeRes(), w2 = k.wire(c, H(pin[c]), H("e" + x));
          q.legs(0.62, 0.62);
          g.add(q.g, r.g);
          q.g.position.copy(H("c" + x)).add(H("c" + (x + 1))).multiplyScalar(0.5);
          r.g.position.copy(H("a" + (x + 1))).add(H("-b" + (x + 1))).multiplyScalar(0.5);
          r.g.rotation.y = 0;
          led[c] = q;
          R[c] = road([up(pin[c]), ...w2.curve.getPoints(26), up("e" + x), up("c" + x), up("c" + x, 0.5), q.g.position.clone().add(V(0, 0.85, 0)), up("c" + (x + 1), 0.5), up("c" + (x + 1)), up("a" + (x + 1)), up("a" + (x + 1), 0.32), up("-b" + (x + 1), 0.32), up("-b" + (x + 1)), up("-b1"), ...black.curve.getPoints(26).reverse(), up("GND2")]);
        }
        return { on, pin: (c) => H(pin[c]), gnd: () => H("GND2"), run(t, dt) {
          for (const c of cols) {
            led[c].set(on[c] ? 12 : 0, dt);
            if (on[c]) flow.path(R[c], t * 2.6, {});
          }
        } };
      }
    };
    const run = S.make(k);
    return { S, g, tags, flow, run, get lines() {
      return lines;
    } };
  };
  const made = {}, get = (i) => made[i] ||= make(keys[i]);
  let now = -1, tall = false, said = -1, aspect = 0, hidden = true;
  const w = V();
  const words = () => {
    const s = made[now], q = L();
    said = q;
    for (const o of s.tags) o.e.innerHTML = (o.hex ? `<i style="background:${o.hex}"></i>` : "") + o.words[q] + (o.small ? `<small>${o.small[q]}</small>` : "");
    const c = s.S.card;
    card.hidden = !c;
    if (c) card.innerHTML = `<h2>${c[0][q]}</h2>` + (s.lines ? `<pre>${s.lines[q].map(([x, i]) => `<div data-i="${i}">${x}</div>`).join("")}</pre>` : `<dl>${c.slice(1).map(([a, b]) => `<div><dt>${a[q]}</dt><dd>${b[q]}</dd></div>`).join("")}</dl>`);
  };
  let R_ = [0, 0.4], Rn = 0, Rk = "";
  const room = () => {
    const k = now + "|" + L() + "|" + stage.vh + card.hidden;
    if (k !== Rk || Rn++ % 20 === 0) {
      Rk = k;
      const b = $("views").getBoundingClientRect().bottom + 8, c = card.hidden ? b : card.getBoundingClientRect().bottom + 6, l = $("dock").getBoundingClientRect().top - 6;
      R_ = [(c - b) / 2 / stage.vh / 1.05, Math.max(0.2, (l - c) / stage.vh)];
    }
    return R_;
  };
  const E = {
    at: 0,
    end: keys.length * SEC,
    camera: cam,
    tip: "Drag to look around it.",
    low: true,
    captions: captionsOf(keys, SEC),
    focus: [],
    tick(dt, t, hold) {
      if (!hold) E.at += dt;
      const i = clamp(Math.floor(E.at / SEC + 1e-6), 0, keys.length - 1), el_ = E.at - i * SEC;
      if (i !== now) {
        if (made[now]) {
          made[now].g.visible = false;
          made[now].tags.forEach((o) => {
            o.e.hidden = true;
          });
        }
        now = i;
        get(i).g.visible = true;
        E.since = 0;
        said = -1;
      }
      if (said !== L() || hidden) {
        hidden = false;
        box.hidden = false;
        words();
      }
      E.since += dt;
      const s = made[now], u = clamp(el_ / (SEC - 1.2));
      s.flow.begin();
      s.run(u, calm ? 0 : t, Math.min(dt, 0.05), hold ? Math.max(el_, E.since) : el_);
      s.flow.end();
      for (const o of s.tags) {
        const on = u >= o.from && (!o.when || o.when());
        if (on !== o.on || o.e.hidden) {
          o.on = on;
          o.e.hidden = false;
          o.e.style.opacity = on ? 1 : 0;
          if (o.line) o.line.visible = o.line.dot.visible = on;
        }
      }
      st.dirty = Math.max(st.dirty, stage.quality > 1 ? (E.n = (E.n || 0) + 1) % 2 : 1);
      const [W0, H0, x, y, ph = 0.3] = s.S.fit;
      tall = stage.vw / stage.vh < 0.85;
      aspect = stage.vw / stage.vh;
      cam.aspect = aspect;
      cam.clearViewOffset();
      cam.updateProjectionMatrix();
      const tan = Math.tan(cam.fov * Math.PI / 360), wide = card.hidden || tall ? 1 : 1 - Math.min(0.32, (card.offsetWidth + 20) / stage.vw), free = tall ? room() : null, d = Math.max(H0 * (tall ? 1.12 : 1) / 2 / tan / (tall ? free[1] / 1.05 : 0.78), W0 / 2 / tan / aspect / wide * (tall ? 1.02 : 1.06)), v = stage.view, th = v.th, p = clamp(ph + v.ph - stage.PH, 0.05, 1.3), sx = wide < 1 ? (1 - wide) * d * tan * aspect : 0, sy = tall ? free[0] * 2 * tan * d : 0;
      w.set(x, y + sy, 0);
      cam.position.set(x + Math.sin(th) * Math.cos(p) * d * v.zoom, y + sy + Math.sin(p) * d * v.zoom, Math.cos(th) * Math.cos(p) * d * v.zoom);
      cam.up.set(0, 1, 0);
      cam.lookAt(w);
      cam.translateX(-sx);
      cam.updateMatrixWorld(true);
    },
    draw() {
      const s = made[now];
      if (s) for (const o of s.tags) {
        w.copy(o.to).project(cam);
        const a = o.e.offsetWidth / 2 + 6;
        o.e.style.left = clamp((w.x + 1) / 2 * stage.vw, a, stage.vw - a) + "px";
        o.e.style.top = (1 - w.y) / 2 * stage.vh + "px";
      }
      st.draw();
    },
    hide() {
      if (hidden) return;
      hidden = true;
      box.hidden = true;
      card.hidden = true;
    },
    things: () => [],
    get now() {
      return now;
    }
  };
  void damp;
  void mix;
  void BY;
  void HEX;
  void WHEX;
  return E;
}

// app/labs/traffic-lab.js
import { $ as $2, calm as calm2, store } from "../core/util.js";
import { lang as lang2 } from "../core/i18n.js";
import { sound as bells } from "../core/sound.js";
var sound = { wake: () => bells.wake(), note: (f, v = 0.1, l = 0.9, d = 0) => d ? setTimeout(() => bells.note(f, v, l), d * 1e3) : bells.note(f, v, l), chord(b = 523) {
  [0, 4, 7, 12].forEach((n, i) => this.note(b * 2 ** (n / 12), 0.075, 1.1, i * 0.09));
}, low() {
  this.note(247, 0.08, 0.6);
  this.note(208, 0.07, 0.8, 0.14);
}, click(k = 0) {
  bells.pop(620 + k * 60, 0.05, 1.2);
}, horn() {
  bells.note(392, 0.022, 0.3);
  bells.note(494, 0.018, 0.3);
}, thud() {
  bells.pop(150, 0.2, 0.4);
} };
var el2 = (h, c = "", x = "") => {
  const e = document.createElement(h);
  if (c) e.className = c;
  if (x) e.innerHTML = x;
  return e;
};
var CSS2 = `
#dock.tl:not(.film){flex-wrap:nowrap}#tlTray{display:flex;gap:8px;flex:none}#app #tlTray button{width:76px;height:84px;padding:4px;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;font-size:13px!important;line-height:16px;touch-action:none;cursor:grab;background:var(--fill)}#app #tlTray button:hover{background:var(--fill2)}#app #tlTray svg{width:46px;height:50px;flex:none}#app #tlTray .next{box-shadow:0 0 0 3px #fff;background:var(--fill2);animation:tln 1.6s ease-in-out infinite}#app #tlTray .held{background:#fff;color:#1d1d1f}@keyframes tln{50%{transform:translateY(-4px)}}.calm #tlTray .next{animation:none!important}#dock.tl:not(.film) #say{font-size:18px;max-width:380px;min-width:230px}#dock.tl:not(.film){border-radius:32px;padding:12px 24px 12px 12px!important}
#tlProg,#tlSheet{position:absolute;right:var(--gap);top:calc(var(--gap)*2 + 52px);bottom:calc(var(--gap)*2 + var(--low));width:392px;padding:16px;z-index:2;color:#fff;border-radius:32px;display:flex;flex-direction:column;gap:12px}#app:has(#side:not([hidden])) #tlProg,#app:has(#side:not([hidden])) #tlSheet,#app:has(#end:not([hidden])) #tlSheet{visibility:hidden}#tlProg[hidden],#tlSheet[hidden],#tlPop[hidden],#tlTray[hidden]{display:none}#tlProg h2,#tlSheet h2{margin:0}
#tlProg .tabs{display:flex;background:var(--fill);border-radius:22px;padding:4px;flex:none}#app #tlProg .tabs button{flex:1;background:none;border-radius:18px;height:44px}#app #tlProg .tabs [aria-selected=true]{background:#fff;color:#1d1d1f}
#tlLoop{flex:1;min-height:0;display:flex;flex-direction:column;border-radius:20px;background:#2b6fd64d;box-shadow:inset 0 0 0 2px #6fb0ff99;padding:12px;gap:8px}#tlLoop[hidden],#tlCode[hidden]{display:none}#tlLoop h2{font-size:15px;font-weight:700;display:flex;gap:8px;align-items:center;color:#fff}#tlList{overflow:auto;display:flex;flex-direction:column;gap:8px;margin:0 -4px;padding:4px;list-style:none;scrollbar-width:thin}#tlList>li{flex:none}
.st{background:#ffffff1c;border-radius:16px;padding:8px;display:grid;grid-template-columns:28px 1fr auto;gap:4px 8px;align-items:center;position:relative;overflow:hidden}.st.on{background:#ffffff40;box-shadow:inset 0 0 0 2px #fff}.st .p{position:absolute;left:0;bottom:0;height:5px;width:0;background:#fff}.st b{font-size:18px;text-align:center}.lamps{display:flex;gap:4px}#app .lamps button{width:44px;height:48px;min-width:0;padding:0;border-radius:14px;display:grid;place-items:center;background:#0004;box-shadow:none}.lamps span{width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 3px currentColor;opacity:.75;display:grid;place-items:center;font-size:17px;font-weight:800}#app .lamps [aria-pressed=true]{background:#ffffff2b}.lamps [aria-pressed=true] span{background:currentColor;opacity:1;box-shadow:0 0 16px currentColor}.lamps [aria-pressed=true] span::after{content:"✓";color:#10131a}#app .lamps .r{color:#ff5a4a}#app .lamps .y{color:#ffc933}#app .lamps .g{color:#3ddc84}
.sec{display:flex;align-items:center}#app .sec button{width:44px;min-width:0;padding:0;font-size:22px;border-radius:14px;background:var(--fill)}.sec output{width:48px;text-align:center;font-size:18px;font-weight:700;white-space:nowrap}.ops{grid-column:2/4;display:flex;gap:4px;justify-content:flex-end}#app .ops button{min-height:32px;height:32px;padding:0 10px;border-radius:10px;font-size:14px;background:none}#app .ops button:hover{background:var(--fill)}#app #tlList .plus{width:100%;background:var(--fill)}
#tlCode,#tlReal{overflow:auto;margin:0;background:#0d1117;border-radius:20px;padding:12px 0;font:500 14px/21px ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono","Noto Sans Georgian",monospace;-webkit-user-select:text;user-select:text;white-space:pre;color:#e6edf3}#tlCode{flex:1;min-height:0}#tlReal{padding:12px 16px;font-size:13px;line-height:19px;max-height:240px;margin:8px 0}#tlCode div{padding:0 16px;min-height:21px;min-width:max-content}#tlCode .on{background:#2f6feb80}#tlCode em{font-style:normal;color:#a5b1c2}#tlCode strong{color:#79c0ff;font-weight:600}
#tlGo{display:flex;gap:8px;flex:none}#app #tlGo button{flex:1;height:52px;border-radius:26px;font-size:17px;font-weight:700;background:var(--fill)}#app #tlGo .main,#app #tlSheet .main{background:#fff;color:#1d1d1f}
#tlSheet{width:min(540px,44vw);display:block;overflow:auto;padding:24px;-webkit-user-select:text;user-select:text}#tlSheet h2{font-size:22px;line-height:28px;font-weight:600;color:#fff}#tlSheet h3{font-size:16px;margin:16px 0 8px;font-weight:600;color:#fff}#tlSheet ul{padding-left:20px;margin:0}#tlSheet li{margin:4px 0}#tlSheet table{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}#tlSheet td,#tlSheet th{text-align:left;padding:8px;border-bottom:1px solid #fff3}#tlSheet .do{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px}#tlSheet .do label{display:grid;grid-template-columns:44px 1fr;align-items:start;background:var(--fill);border-radius:16px;padding:10px 12px 10px 0;cursor:pointer}#tlSheet input{width:24px;height:24px;margin:0 auto;accent-color:#3ddc84}
#tlPop{position:absolute;z-index:3;padding:8px;display:flex;gap:4px;transform:translate(-50%,-100%);border-radius:28px;color:#fff}#app #tlPop button{white-space:nowrap;background:var(--fill)}#tlTags{position:absolute;inset:0;pointer-events:none;overflow:hidden}.tlTag{position:absolute;transform:translate(-50%,-100%);padding:4px 12px;border-radius:14px;font-size:14px;line-height:20px;font-weight:700;white-space:nowrap;background:#20232ce6;color:#fff}.tlTag small{font-weight:500;font-size:12px}.tlTag[hidden]{display:none}
@media(max-width:1280px) and (min-aspect-ratio:1/1){#app #tlTray button{width:64px;height:76px}#dock.tl:not(.film){gap:14px}#dock.tl:not(.film) #say{font-size:16px;min-width:180px}#app.tlp #dock:not(.film){right:calc(392px + var(--gap)*2)}#tlProg{bottom:var(--gap)}}
@media(max-aspect-ratio:1/1){#tlProg,#tlSheet{left:var(--gap);width:auto;top:auto;height:min(40%,380px);padding:12px;gap:8px;border-radius:26px}#tlSheet{height:min(46%,460px);padding:16px}.tlr #tlProg{height:auto}.tlr #tlProg .tabs,.tlr #tlLoop h2,.tlr #tlList>li:not(.on),.tlr #tlList .ops{display:none}.tlr #tlLoop{flex:none;padding:4px 8px}.tlr #tlCode{display:none}#dock.tl:not(.film){padding:10px 12px 12px!important;gap:8px}#tlTray{width:100%;gap:4px}#app #tlTray button{flex:1;width:auto;min-width:0;height:72px;font-size:11.5px!important;line-height:14px}#app #tlTray svg{width:38px;height:40px}#dock.tl:not(.film) #say{font-size:16px;max-width:none;min-width:0}#app #tlGo button{height:46px}}
@media(max-height:560px) and (min-aspect-ratio:1/1){#app #tlTray button{height:58px;width:56px;font-size:11px!important;line-height:13px;gap:2px}#app #tlTray svg{height:32px;width:34px}#dock.tl:not(.film){padding:6px 12px 6px 8px!important}#app #dock.tl:not(.film) #say{font-size:14px;min-width:150px}#tlProg,#tlSheet{top:64px;padding:8px;gap:6px;border-radius:22px}#tlSheet{padding:16px}#app.tlp #dock:not(.film){right:calc(352px + var(--gap)*2)}#tlProg{width:352px}#tlLoop{padding:8px;gap:4px}#app #tlGo button{height:44px}}
@media(prefers-reduced-motion:reduce){#tlTray .next{animation:none!important}}
#dock.film #tlTray{display:none}#app:has(#dock.film) :is(#tlProg,#tlSheet,#tlPop,#tlTags){display:none!important}`;
var EN = (k) => TXT[k][0];
var LEARNED = ["e1", "e2", "e3"].map(EN);
var GOOD = () => [{ on: { red: 1 }, sec: 7 }, { on: { green: 1 }, sec: 7 }, { on: { yellow: 1 }, sec: 3 }];
var PARTS = ["meet", "led", "way", "strong", "resistor", "stripes", "board", "wire", "arduino", "circle", "loop"];
var film = null;
var traffic_lab_default = { id: "traffic", film: { create: (stage, f) => film = createPartsFilm(stage, f), parts: PARTS, captions: captionsOf(PARTS), end: PARTS.length * 9 }, sunny: true, title: "Traffic light", blurb: "The city stands still. Wire its light and program it!", topic: "Arduino, circuits, programs", subject: "Robotics", thumb: "assets/traffic.webp", notes: TXT.tn[0].replace(/<h3>/g, "</div><div><h3>").slice(6) + "</div>", build };
function build({ stage, ui, refresh }) {
  if (!$2("tlCss")) {
    const s = el2("style");
    s.id = "tlCss";
    s.textContent = CSS2;
    document.head.append(s);
  }
  const cv = $2("gl"), app = $2("app"), dom = (tag2, id, cls, where, before) => {
    const e = el2(tag2, cls);
    e.id = id;
    e.dataset.raw = "";
    e.hidden = true;
    before ? where.insertBefore(e, before) : where.append(e);
    return e;
  };
  dom("div", "tlTray", "", $2("dock"), $2("dock").firstChild);
  dom("div", "tlTags", "", $2("view"));
  dom("div", "tlPop", "glass", app, $2("dock"));
  {
    const P2 = dom("section", "tlProg", "glass", app, $2("dock"));
    P2.innerHTML = '<div class="tabs" role="tablist"></div><div id="tlLoop"><h2></h2><ol id="tlList"></ol></div><pre id="tlCode" tabindex="0" hidden></pre><div id="tlGo"></div>';
    dom("section", "tlSheet", "glass", app, $2("dock"));
  }
  let L2 = 0, on = false;
  const t = (k, a) => {
    let s = TXT[k]?.[L2] ?? k;
    if (a) for (const q in a) s = s.replaceAll(`{${q}}`, a[q]);
    return s;
  }, btn = (label, fn, main, o = {}) => {
    const b = el2("button", main ? "main" : "");
    b.innerHTML = label;
    b.onclick = (e) => {
      sound.wake();
      hands.idle = 0;
      fn(e);
    };
    for (const k in o) b.setAttribute(k, o[k]);
    return b;
  };
  const st = createDesk2(stage), city = createCity(st), big = makeSignal2(st), flow = createFlow2(st.scene), uno = makeUno2(), bb = makeBoard2();
  st.scene.add(uno.g, bb.g);
  uno.on.set(1);
  const st0 = () => [{ on: { red: 1 }, sec: 7 }, { on: { green: 1 }, sec: 7 }], seen = store.get("traffic", {}) || {};
  let data = { runs: Array.isArray(seen.runs) ? seen.runs.filter((r) => r && Number.isFinite(r.n)).slice(-24) : [] }, cleared = null, res = null, times = 0, card = null, ver = 0, known = null, knownAt = -1, low = {}, aim = V2(), layoutKey = "", dismissed = false;
  let step = "intro", parts = [], views = {}, uid = 0, prog = st0(), held = null, sel = null, msg = null, msgT = 0, running = null, rounds = [], safe = false, lit = {}, cable = {}, roads = {}, roadsAt = "", lastLit = null, atCity = 1, night = 0, nightTo = 0, tab = "blocks", last = null, fast = false, hot = {}, done = {}, narrow = false, tm = 0, frames = 0, hornT = 0;
  const keepRun = (n, stars) => {
    data.runs = [...data.runs, { n, stars }].slice(-24);
    cleared = null;
    store.set("traffic", data);
  }, best = () => Math.max(0, ...rounds.map((r) => r.n));
  const at_ = (h) => {
    const p = holePos2(h);
    return p ? p.add(bb.g.position) : uno.holes[h].clone().add(uno.g.position);
  }, home = { red: 4, yellow: 13, green: 22 }, cn = (c) => t("c_" + c), used = () => new Set(parts.flatMap((p) => [p.a, p.b]));
  let W = createTraffic({ seed: 3, full: true }), wt = 0, shown = { A: {} };
  const JAM = [{ on: { red: 1, green: 1 }, sec: 9 }];
  const ring = [0, 1].map(() => {
    const m = new T2.Mesh(new T2.RingGeometry(0.13, 0.24, 32).rotateX(-Math.PI / 2), new T2.MeshBasicMaterial({ color: "#1f7bff", transparent: true, depthTest: false, toneMapped: false })), h = glow2("#4c9bff", 1.3, 0.8), a = new T2.Mesh(new T2.ConeGeometry(0.17, 0.34, 24).rotateX(Math.PI).translate(0, 0.17, 0), new T2.MeshBasicMaterial({ color: "#1f7bff", toneMapped: false }));
    m.renderOrder = 18;
    m.add(h, a);
    m.userData.a = a;
    st.scene.add(m);
    m.visible = false;
    return m;
  });
  const strips = [0, 1].map(() => {
    const m = new T2.Mesh(new T2.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T2.MeshBasicMaterial({ color: "#2fbf71", transparent: true, opacity: 0.42, depthWrite: false, toneMapped: false }));
    m.renderOrder = 3;
    m.visible = false;
    st.scene.add(m);
    return m;
  });
  const strip = (m, h) => {
    const n = h && holePos2(h) && netOf(h);
    m.visible = !!n;
    if (!n) return;
    if (/^[BT]\d/.test(n)) {
      const c = +n.slice(1), s = n[0] === "B" ? 1 : -1;
      m.scale.set(PITCH * 0.92, 1, 1.27);
      m.position.set(colX2(c), BY2 + 0.012, s * 0.889);
    } else {
      m.scale.set(COLS2 * PITCH, 1, PITCH * 0.92);
      m.position.set(0, BY2 + 0.012, RAILZ2[n]);
    }
    m.position.add(bb.g.position);
  };
  const cabs = LAMPS.map((c) => {
    const m = new T2.Mesh(new T2.BufferGeometry(), new T2.MeshPhysicalMaterial({ color: WHEX2[c], roughness: 0.5 }));
    m.castShadow = true;
    m.visible = false;
    st.scene.add(m);
    return m;
  });
  const smoke = Array.from({ length: 6 }, () => {
    const s = new T2.Sprite(new T2.SpriteMaterial({ map: glowTex2(), color: "#8d8a86", transparent: true, depthWrite: false, opacity: 0 }));
    st.scene.add(s);
    return { s, t: 9 };
  });
  const make = (q) => q.type === "led" ? makeLed2(q.hex) : q.type === "res" ? makeRes2() : makeWire2(q.hex);
  const pose = (q, v = views[q.id], lift = 0) => {
    const a = at_(q.a), b = at_(q.b);
    if (q.type === "wire") {
      v.to(a, b);
      return;
    }
    v.g.position.copy(a).add(b).multiplyScalar(0.5);
    v.g.position.y += lift;
    v.g.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x) + (q.type === "res" ? Math.PI / 2 : 0);
    if (q.type === "led") {
      v.g.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x);
      v.legs(0.62, 0.62);
    }
  };
  const sim = (pins) => solve(parts, pins);
  function add(q, quiet) {
    q.id = "p" + uid++;
    parts.push(q);
    const v = views[q.id] = make(q);
    st.scene.add(v.g);
    v.drop = q.type === "wire" ? 0 : 1;
    pose(q);
    if (!quiet) {
      sound.click(q.type === "led" ? 4 : 2);
      changed();
    }
    ver++;
    st.dirty = 9;
    return q;
  }
  function drop_(q, quiet) {
    const v = views[q.id];
    if (v) {
      st.scene.remove(v.g);
      v.g.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
    }
    delete views[q.id];
    delete hot[q.id];
    parts = parts.filter((p) => p !== q);
    ver++;
    if (!quiet) changed();
    st.dirty = 5;
  }
  const ledOf = (c) => parts.find((p) => p.type === "led" && p.hex === c), S1 = (c) => why(parts, ledOf(c), "D" + PINS[c]);
  function free(list) {
    const u = used();
    return list.find((h) => !u.has(h));
  }
  const colOf = (h) => +/\d+$/.exec(h)[0], halfOf = (h) => /^[a-e]/.test(h) ? "abcde" : "fghij";
  function next_() {
    for (const s of sim(Object.fromEntries(LAMPS.map((c) => ["D" + PINS[c], 1]))).short) return { say: "w_short", bad: parts.find((p) => p.type === "wire" && [p.a, p.b].every((h) => /^(D|GND|5V)/.test(netOf(h)) || /^[+-]/.test(netOf(h)))) };
    for (const c of LAMPS) {
      const l = ledOf(c), pin = "D" + PINS[c];
      if (!l) {
        let x = home[c];
        const u = used();
        for (let i = 0; i < COLS2 && (u.has("c" + x) || u.has("c" + (x + 1)) || !railHole(x + 1) || parts.some((p) => [p.a, p.b].some((h) => ["B" + x, "B" + (x + 1)].includes(netOf(h))))); i++) x = x % (COLS2 - 1) + 1;
        return { do: "led", c, a: "c" + x, b: "c" + (x + 1), say: "w_led", arg: { c: cn(c) } };
      }
      const w = S1(c);
      if (w === "ok") continue;
      if (w === "dead") return { say: "w_dead", arg: { c: cn(c) }, bad: l };
      if (w === "hot") return { say: "w_hot", bad: l };
      if (w === "turned") return { say: "w_turned", arg: { c: cn(c) }, bad: l };
      if (w === "same") return { say: "w_same", bad: l };
      const Z = sim({}), k = colOf(l.b), H = halfOf(l.b), low2 = H === "abcde", res2 = parts.find((p) => p.type === "res" && [p.a, p.b].some((h) => Z.joined(h, l.b) || Z.joined(h, l.a)));
      if (!res2) {
        const h1 = free([...low2 ? H : [...H].reverse().join("")].map((r) => r + k)), rail = low2 ? "-b" : "-t";
        if (h1 && railHole(k)) return { do: "res", c, a: h1, b: rail + k, say: "w_res" };
        return { say: "w_open", arg: { c: cn(c) }, bad: l };
      }
      const far = Z.joined(res2.a, l.b) || Z.joined(res2.a, l.a) ? res2.b : res2.a, viaA = Z.joined(res2.a, l.a) || Z.joined(res2.b, l.a);
      if (!Z.joined(far, "GND") && !viaA) {
        if (/^-/.test(netOf(far))) {
          const r = netOf(far);
          return { do: "wire", hex: "black", a: used().has("GND2") ? "GND1" : "GND2", b: free([1, 2, 3, 5, 7, 8, 9].map((i) => r + i)), say: "w_gnd" };
        }
        return { say: "w_open", arg: { c: cn(c) }, bad: res2 };
      }
      if (!viaA && !Z.joined(pin, l.a)) {
        const wrong = parts.find((p) => p.type === "wire" && netOf(p.a) === pin);
        if (wrong) return { say: "w_open", arg: { c: cn(c) }, bad: wrong };
        return { do: "wire", hex: c, a: pin, b: free([...low2 ? "edba" : "fghi"].map((r) => r + colOf(l.a))), say: "w_wire", arg: { p: PINS[c], c: cn(c) } };
      }
      return { say: "w_open", arg: { c: cn(c) }, bad: l };
    }
    return null;
  }
  const next = () => {
    if (knownAt !== ver) {
      knownAt = ver;
      known = next_();
    }
    return known;
  };
  function changed() {
    ver++;
    hands.offer = null;
    const was = { ...lit };
    for (const c of LAMPS) lit[c] = !!ledOf(c) && S1(c) === "ok";
    for (const c of LAMPS) if (!lit[c]) cable[c] = 0;
    else if (!was[c]) {
      lastLit = c;
      cable[c] = Math.max(cable[c] || 0, 1e-3);
      const ma = sim({ ["D" + PINS[c]]: 1 }).led[ledOf(c).id];
      if (step === "wire" && !LAMPS.every((q) => lit[q])) tell("w_lit", { ma: Math.round(ma) }, 3.2);
      sound.chord(c === "red" ? 440 : c === "yellow" ? 494 : 523);
    }
    if (LAMPS.every((c) => lit[c]) && step === "wire" && !done.wire) {
      done.wire = 1;
      sound.chord(659);
      msg = null;
    }
    sel = null;
    paint();
    frame();
  }
  const DIR = V2(0, 0.7, 0.72).normalize();
  let camP = null, camGoal = null;
  function frame(now) {
    const w = stage.vw, h = stage.vh;
    narrow = w / h < 1;
    const up = narrow;
    if (up) {
      uno.g.position.set(0.6, 0, 0.35);
      bb.g.position.set(0, 0, 5.35);
    } else {
      uno.g.position.set(-4.45, 0, 2.55);
      bb.g.position.set(3.75, 0, 2.55);
    }
    stand();
    for (const p of parts) pose(p);
    cables();
    const box = (e) => {
      const q2 = $2(e);
      if (!q2 || q2.hidden) return null;
      const b2 = q2.getBoundingClientRect();
      return b2.height ? b2 : null;
    }, D = box("dock"), P2 = box(step === "real" ? "tlSheet" : "tlProg"), E = box("end") || box("side"), R = box("live"), strip2 = R && R.width > w * 0.5;
    let l = 8, r = w - 8, tp = (strip2 ? R.bottom : box("bar").bottom) + 6, b = h - 10;
    if (D) {
      const k = [step, w, h].join(), n = h - D.top;
      if (low.k !== k) low = { k, n };
      low.n = Math.max(low.n, n);
      b = h - low.n - 8;
    }
    if (P2) {
      if (P2.width > w * 0.6) b = P2.top - 6;
      else r = P2.left - 12;
    }
    if (E) {
      if (E.width > w * 0.6) b = Math.min(b, E.top - 6);
      else r = Math.min(r, E.left - 12);
    }
    if (R && !strip2) l = R.right * 0.45;
    const pts = [], lightTop = (p) => {
      for (const x of [-1, 1]) pts.push([p.x + x, p.y, p.z]);
    }, cityPts = (k = 1) => {
      for (const x of [-HW * k, HW * k]) pts.push([x, CY, CZ + HD * k], [x, CY + 2.4 * k, CZ - HD + 0.8]);
      lightTop(HOME().add(V2(0, step === "intro" ? 9.4 : 8.3, -0.6)));
    }, bench = () => {
      if (up) {
        for (const x of [-4.3, 4.3]) pts.push([x, 0, 8.2], [x, 0.9, 2.6]);
      } else {
        for (const x of [-7.95, 8]) pts.push([x, 0, 5.35], [x, 1.7, -0.2]);
      }
    };
    if (step === "wire") {
      bench();
      lightTop(BENCH().add(V2(0, up ? 5.2 : 4.7, -1.6)));
    } else if (narrow) cityPts(up ? 0.62 : 0.9);
    else {
      cityPts();
      if (step === "end") pts.push([-7, 1.4, 1.5], [7, 1.4, 1.5]);
      else if (step !== "prog" && step !== "rush") bench();
      else pts.push([-7.6, 0, 4.9], [7.6, 0, 4.9]);
    }
    const cam = st.camera, q = V2(), c = V2();
    for (const p of pts) c.add(q.set(...p));
    c.multiplyScalar(1 / pts.length);
    const dir = DIR.clone();
    if (step !== "wire" && narrow) dir.set(0, 0.55, 0.84).normalize();
    cam.up.set(0, 1, 0);
    cam.clearViewOffset();
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    let lo = 6, hi = 140, B;
    const proj = (d) => {
      cam.position.copy(c).addScaledVector(dir, d);
      cam.lookAt(c);
      cam.updateMatrixWorld(true);
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const p of pts) {
        q.set(...p).project(cam);
        x0 = Math.min(x0, q.x);
        x1 = Math.max(x1, q.x);
        y0 = Math.min(y0, q.y);
        y1 = Math.max(y1, q.y);
      }
      return [x0, x1, y0, y1].map((v, i) => i < 2 ? v * w / 2 : v * h / 2);
    };
    for (let i = 0; i < 30; i++) {
      const m = (lo + hi) / 2;
      B = proj(m);
      if (B[1] - B[0] < r - l && B[3] - B[2] < b - tp) hi = m;
      else lo = m;
    }
    B = proj(hi);
    const cx = (B[0] + B[1]) / 2 + w / 2, cy = h / 2 - (B[2] + B[3]) / 2;
    aim = c;
    camGoal = { p: c.clone().addScaledVector(dir, hi), q: cam.quaternion.clone(), x: cx - (l + r) / 2, y: cy - (tp + b) / 2 };
    if (!camP || now || calm2) camP = { p: camGoal.p.clone(), q: camGoal.q.clone(), x: camGoal.x, y: camGoal.y };
    look();
  }
  const look = () => {
    const c = st.camera, v = stage.view;
    c.position.copy(camP.p);
    c.quaternion.copy(camP.q);
    if (v.th || v.ph !== stage.PH || v.zoom !== 1) {
      const o = V2().copy(camP.p).sub(aim), s = new T2.Spherical().setFromVector3(o);
      s.theta += v.th;
      s.phi = clamp2(s.phi - (v.ph - stage.PH), 0.12, 1.35);
      s.radius *= v.zoom;
      c.position.setFromSpherical(s).add(aim);
      c.up.set(0, 1, 0);
      c.lookAt(aim);
    }
    c.setViewOffset(stage.vw, stage.vh, camP.x, camP.y, stage.vw, stage.vh);
    c.updateMatrixWorld(true);
  };
  const BENCH = () => narrow ? V2(-0.2, 0, -4.4) : V2(3.6, 0, -2.6), HOME = () => V2(city.HP.x, CY, CZ + city.HP.z);
  function stand() {
    const k = ease2(atCity), a = BENCH(), b = HOME(), p = a.lerp(b, k);
    p.y = mix2(0, CY, k) + Math.sin(k * Math.PI) * 1.2;
    big.at(p, mix2(0.5, 4.3, k), mix2(-0.42, -0.16, k));
    city.g.position.z = CZ - 12 * (1 - k);
  }
  function cables() {
    roadsAt = "";
    cabs.forEach((m, i) => {
      const col = LAMPS[i], l = ledOf(col), k = ease2(clamp2(cable[col] || 0));
      m.visible = k > 0.01 && !!l;
      if (!m.visible) return;
      const a = at_("j" + colOf(l.a)), f = big.foot(i), e = big.port(col), side = V2(e.x - 0.22 - i * 0.13, e.y, e.z), g0 = big.g.position, low_ = V2(g0.x - 0.24 - i * 0.13, g0.y + 0.5, g0.z + 0.22), front = V2(mix2(a.x, f.x, 0.55), 0.1, Math.min(a.z - 0.8, mix2(a.z, CZ + HD, 0.55))), pts = [a, V2(a.x, a.y + 0.75, a.z - 0.12), front, ...g0.y > 0.3 ? [V2(low_.x, 0.12, CZ + HD + 0.35), V2(low_.x, CY + 0.07, CZ + HD - 0.15)] : [], V2(low_.x, g0.y + 0.1, low_.z + 0.25), low_, V2(low_.x, mix2(low_.y, side.y, 0.5), mix2(low_.z, side.z, 0.5)), side, e], c = new T2.CatmullRomCurve3(pts, false, "centripetal"), n = 90;
      m.geometry.dispose();
      m.geometry = new T2.TubeGeometry(new T2.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, j) => c.getPoint(j / n * k)), false), n, 0.06, 7);
      m.userData.road = road2(c.getPoints(80));
    });
  }
  function way(col, Z) {
    const l = ledOf(col), pin = "D" + PINS[col], net = (h) => netOf(h), wire = (ok) => parts.find((p) => p.type === "wire" && ok(p)), up = (h, y = 0.04) => at_(h).add(V2(0, y, 0)), P_ = [];
    if (!l) return null;
    const run = (w2, from) => {
      const c = views[w2.id].curve.getPoints(26);
      return from === w2.a ? [up(w2.a), ...c, up(w2.b)] : [up(w2.b), ...c.reverse(), up(w2.a)];
    };
    const w = wire((p) => net(p.a) === pin || net(p.b) === pin);
    if (w) P_.push(...run(w, net(w.a) === pin ? w.a : w.b));
    P_.push(up(l.a), up(l.a, 0.5), at_(l.a).add(at_(l.b)).multiplyScalar(0.5).add(V2(0, 0.85, 0)), up(l.b, 0.5), up(l.b));
    const r = parts.find((p) => p.type === "res" && [p.a, p.b].some((h) => Z.joined(h, l.b) || Z.joined(h, l.a)));
    if (r) {
      const near = Z.joined(r.a, l.b) || Z.joined(r.a, l.a), a = near ? r.a : r.b, b = near ? r.b : r.a;
      P_.push(up(a), up(a, 0.32), up(b, 0.32), up(b));
      const g = wire((p) => [p.a, p.b].some((h) => /^GND/.test(h)) && [p.a, p.b].some((h) => net(h) === net(b)));
      if (g) P_.push(...run(g, /^GND/.test(g.a) ? g.b : g.a));
    }
    return road2(P_);
  }
  function currents(dt, Z) {
    const key = [ver, narrow, atCity, step].join();
    if (key !== roadsAt) {
      roadsAt = key;
      roads = {};
      if (parts.length) {
        const J = solve(parts, {});
        for (const c of LAMPS) if (ledOf(c)) roads[c] = way(c, J);
      }
    }
    flow.begin();
    for (const c of LAMPS) {
      const l = ledOf(c), ma = l && !l.dead && Z.led[l.id] || 0;
      if (ma < 1 || !roads[c] || step === "intro" || step === "wire" && c !== lastLit) continue;
      const s = calm2 ? 0 : tm * 2.6;
      flow.path(roads[c], s, {});
      const m = cabs[LAMPS.indexOf(c)];
      if (m.visible && cable[c] > 0.5) flow.path(m.userData.road, s, { hex: "#ffffff", gap: 0.9, size: 1.1, to: m.userData.road.len * ease2(clamp2(cable[c])) });
    }
    flow.end();
  }
  const ICON = { led: (c) => `<svg viewBox="0 0 48 52" aria-hidden="true"><path d="M20 30v20M28 30v13" stroke="#cfd5dd" stroke-width="3" stroke-linecap="round"/><path d="M12 30V15a12 12 0 0 1 24 0v15z" fill="${HEX2[c]}"/><rect x="9" y="27" width="30" height="6" rx="2" fill="${HEX2[c]}"/><path d="M17 25V15a7 7 0 0 1 5-7" stroke="#fff" stroke-width="3" fill="none" opacity=".75" stroke-linecap="round"/></svg>`, res: `<svg viewBox="0 0 48 52" aria-hidden="true"><path d="M2 26h44" stroke="#cfd5dd" stroke-width="3" stroke-linecap="round"/><rect x="10" y="17" width="28" height="18" rx="8" fill="#e2c78f"/><path d="M16 17v18M22 17v18" stroke="#e0382c" stroke-width="3.6"/><path d="M28 17v18" stroke="#74401b" stroke-width="3.6"/><path d="M34 18v16" stroke="#cfa036" stroke-width="3.2"/></svg>`, wire: (c) => `<svg viewBox="0 0 48 52" aria-hidden="true"><path d="M10 38C10 2 38 2 38 38" stroke="${WHEX2[c] === "#23262d" ? "#0c0e12" : WHEX2[c]}" stroke-width="6" fill="none"/><path d="M10 34v14M38 34v14" stroke="#e8ebf0" stroke-width="8" stroke-linecap="round"/></svg>` };
  function tell(k, a, s = 4) {
    msg = [k, a];
    msgT = s;
    refresh();
  }
  function hint() {
    let k = msg;
    const N = step === "wire" ? next() : null;
    if (step === "intro") k ||= ["intro"];
    else if (step === "wire") k ||= held ? [held.type === "wire" ? held.from ? "pickwire" : "wirehow" : "putit"] : N ? [N.say, N.arg] : ["w_done"];
    else if (step === "prog") k ||= running ? ["p_run"] : safe ? ["p_safe"] : last || ["p_first"];
    else if (step === "rush") k ||= running ? ["r_run"] : last || ["r_first"];
    else if (step === "real") k = ["real_p"];
    else k = ["end_h"];
    return t(k[0], k[1]);
  }
  function buttons() {
    const B = (k, f, main = true) => ({ label: t(k), main, go: () => {
      sound.wake();
      f();
    } }), N = step === "wire" && !held ? next() : null;
    if (step === "intro") return [B("start", () => go("wire"))];
    if (step === "wire") return held ? [] : N?.do && !msg ? [{ label: N.do === "led" ? "What is an LED?" : N.do === "res" ? "What is a resistor?" : "What is a wire?", main: false, go: () => ui.film(PARTS.indexOf(N.do === "led" ? "led" : N.do === "res" ? "strong" : "wire")) }] : !N ? [B("toProg", () => go("prog"))] : N.bad ? [N.say === "w_turned" ? B("turnIt", () => flip(N.bad)) : B("out", () => drop_(N.bad))] : [];
    if (running) return [];
    if (step === "prog") return safe ? [B("toRush", () => go("rush"))] : [];
    if (step === "rush") return rounds.length ? [B("toReal", () => go("real"))] : [];
    if (step === "real") return [B("finish", () => go("end"))];
    return ui.ending.shut ? [{ label: "Show the result", main: true, go: () => ui.ending.reopen() }] : [];
  }
  function tray() {
    const B = $2("tlTray"), N = step === "wire" ? next() : null, was = B.hidden, show = on && step === "wire" && (!!N || !!held);
    B.hidden = !show;
    $2("dock").classList.toggle("tl", show);
    if (show) {
      const id = document.activeElement?.parentElement === B ? document.activeElement.dataset.t + document.activeElement.dataset.c : null;
      B.replaceChildren(...[["led", "red"], ["led", "yellow"], ["led", "green"], ["res"], ["wire"]].map(([ty, c]) => {
        const b = el2("button", "", (ty === "led" ? ICON.led(c) : ty === "res" ? ICON.res : ICON.wire(N?.do === "wire" ? N.hex : "blue")) + `<span>${ty === "led" ? cn(c) : ty === "res" ? t("resistor") : t("wire")}</span>`);
        b.dataset.t = ty;
        b.dataset.c = c || "";
        if (ty === "led") b.setAttribute("aria-label", cn(c) + " " + t("lamp"));
        if (N?.do === ty && (ty !== "led" || N.c === c) && !held) b.classList.add("next");
        if (held && held.type === ty && (!c || held.hex === c)) b.classList.add("held");
        b.onpointerdown = (e) => grab(e, ty, c);
        b.onkeydown = (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            sound.wake();
            if (N?.do === ty && (ty !== "led" || N.c === c)) auto();
            else tell(N?.say || "w_done", N?.arg);
          }
        };
        return b;
      }));
      if (id) [...B.children].find((b) => b.dataset.t + b.dataset.c === id)?.focus({ preventScroll: true });
    }
    if (was !== B.hidden) refresh();
  }
  function panel() {
    const P2 = $2("tlProg"), run = !!running;
    app.classList.toggle("tlr", run);
    P2.hidden = !(on && (step === "prog" || step === "rush"));
    if (P2.hidden) return;
    P2.querySelector(".tabs").replaceChildren(...["blocks", "code"].map((k) => btn(t(k), () => {
      tab = k;
      panel();
    }, 0, { role: "tab", "aria-selected": tab === k })));
    $2("tlLoop").hidden = tab !== "blocks";
    $2("tlCode").hidden = tab !== "code";
    $2("tlLoop").querySelector("h2").innerHTML = `<span aria-hidden="true">↻</span>${t("loop")}`;
    const O = $2("tlList"), sc = O.scrollTop, edit = (f) => () => {
      if (running) halt();
      f();
      safe = false;
      last = [step === "prog" ? "p_try" : "r_try"];
      msg = null;
      sound.click(1);
      panel();
      refresh();
    };
    O.replaceChildren(...prog.map((s, i) => {
      const li = el2("li", "st"), n = { n: i + 1 };
      li.append(el2("b", "", String(i + 1)));
      const lp = el2("div", "lamps");
      for (const c of LAMPS) {
        const b = btn("<span></span>", edit(() => {
          s.on = { ...s.on, [c]: s.on[c] ? 0 : 1 };
        }), 0, { "aria-pressed": !!s.on[c], "aria-label": `${i + 1}: ${cn(c)}` });
        b.classList.add(c[0]);
        lp.append(b);
      }
      const sec = el2("div", "sec"), lo = btn("−", edit(() => {
        s.sec = Math.max(1, s.sec - 1);
      }), 0, { "aria-label": t("less", n) }), hi = btn("+", edit(() => {
        s.sec = Math.min(30, s.sec + 1);
      }), 0, { "aria-label": t("more", n) });
      lo.disabled = s.sec <= 1;
      hi.disabled = s.sec >= 30;
      const o = el2("output", "", `${s.sec} ${t("secs")}`);
      sec.append(lo, o, hi);
      li.append(lp, sec);
      const ops = el2("div", "ops");
      if (i) ops.append(btn("↑", edit(() => {
        [prog[i - 1], prog[i]] = [prog[i], prog[i - 1]];
      }), 0, { "aria-label": t("up", n) }));
      if (i < prog.length - 1) ops.append(btn("↓", edit(() => {
        [prog[i + 1], prog[i]] = [prog[i], prog[i + 1]];
      }), 0, { "aria-label": t("down", n) }));
      if (prog.length > 1) ops.append(btn("✕", edit(() => {
        prog.splice(i, 1);
      }), 0, { "aria-label": t("del", n) }));
      li.append(ops, el2("i", "p"));
      return li;
    }));
    if (prog.length < 8) {
      const a = el2("li");
      a.append(btn("+ " + t("add"), edit(() => {
        prog.push({ on: {}, sec: 2 });
        setTimeout(() => {
          O.scrollTop = 9999;
        }, 0);
      }), 0, { class: "plus" }));
      O.append(a);
    }
    O.scrollTop = sc;
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), C = $2("tlCode"), cs = C.scrollTop;
    C.innerHTML = code(prog, cw()).map((l) => `<div data-i="${l.i}">${esc(l.s).replace(/(\/\/.*)$/, "<em>$1</em>").replace(/\b(digitalWrite|pinMode|delay|const int|void)\b/g, "<strong>$1</strong>") || " "}</div>`).join("");
    C.scrollTop = cs;
    $2("tlGo").replaceChildren(btn(run ? "■ " + t("stop") : "▶ " + t("run"), () => run ? halt(true) : start(), 1), ...run ? [btn((fast ? "1×" : "3×") + " " + (fast ? "" : t("fast")), () => {
      fast = !fast;
      panel();
    }, 0, { "aria-pressed": fast })] : []);
    mark = -9;
  }
  const cw = () => ({ title: t("title"), red: cn("red"), yellow: cn("yellow"), green: cn("green"), none: t("none"), sec: t("sec") });
  let mark = -9;
  function progress(i, k) {
    if ($2("tlProg").hidden) return;
    const I = $2("tlList").children;
    if (mark !== i) {
      [...I].forEach((e, n) => {
        e.classList.toggle("on", n === i);
        const q = e.querySelector(".p");
        if (q && n !== i) q.style.width = 0;
      });
      if (tab === "blocks" && I[i] && i >= 0) {
        const e = I[i], O = $2("tlList");
        if (e.offsetTop < O.scrollTop || e.offsetTop + e.offsetHeight > O.scrollTop + O.clientHeight) O.scrollTop = e.offsetTop - 8;
      }
      for (const e of $2("tlCode").children) e.classList.toggle("on", +e.dataset.i === i && i >= 0);
      mark = i;
    }
    if (i >= 0 && I[i]) I[i].querySelector(".p").style.width = k * 100 + "%";
  }
  function paint() {
    tray();
    pop();
    marks();
    refresh();
  }
  function pop() {
    const p = $2("tlPop");
    p.hidden = !sel || !on;
    if (!sel) return;
    p.replaceChildren(...sel.type === "led" && !sel.dead ? [btn(t("turnIt"), () => flip(sel))] : [], btn(t("out"), () => {
      const s = sel;
      sel = null;
      drop_(s);
    }), btn("✕", () => {
      sel = null;
      pop();
    }, 0, { "aria-label": t("close") }));
  }
  function marks() {
    const N = step === "wire" && !msg?.[2] ? next() : null;
    let a = null, b = null;
    if (N?.do === "wire") {
      if (!held) a = N.a;
      else if (held.type === "wire") {
        if (!held.from) a = N.a;
        else if (held.from === N.a) b = N.b;
      }
    } else if (N?.do && held && held.type === N.do && (held.type !== "led" || held.hex === N.c)) {
      a = N.a;
      b = N.b;
    } else if (N?.do && !held) {
      a = N.a;
      b = N.b;
    }
    if (N?.bad && !held && views[N.bad.id]) a = N.bad.type === "wire" ? N.bad.b : N.bad.a;
    [a, b].forEach((h, i) => {
      ring[i].visible = !!h;
      if (h) {
        ring[i].position.copy(at_(h));
        ring[i].position.y += 0.02;
        ring[i].userData.a.visible = i === 0 || !a;
        ring[i].userData.bad = !!N?.bad;
        const c = N?.bad ? "#e02d1f" : "#1f7bff";
        ring[i].material.color.set(c);
        ring[i].userData.a.material.color.set(c);
      }
    });
    if (!held) strips.forEach((m, i) => strip(m, N?.do ? [N.do === "wire" ? null : N.a, N.b][i] : null));
  }
  const hands = {
    items: { help: { key: "help", name: "", kind: "tap", ask: false } },
    active: false,
    chosen: null,
    offer: null,
    held: null,
    busy: null,
    touching: false,
    idle: 0,
    places: () => [],
    back() {
    },
    auto() {
    },
    cancel() {
      this.offer = null;
      if (held) letGo();
    },
    helpers(dt) {
      this.idle += dt;
    },
    // the app's own buttons talk to the experiment through this
    show() {
      const o = advice();
      this.idle = 0;
      if (!o) return false;
      this.items.help.name = o[0];
      this.offer = { key: "help", go: o[1] };
      marks();
      return true;
    },
    perform() {
      const o = this.offer;
      this.offer = null;
      o?.go();
    }
  };
  function advice() {
    const N = step === "wire" ? next() : null;
    if (N?.do) return [N.do === "led" ? `Press the ${N.c} lamp, then the glowing place` : N.do === "res" ? "Press the resistor, then the glowing place" : "Press the glowing hole on the Arduino, then the one on the board", auto];
    if (running || step !== "prog" && step !== "rush") return null;
    if (step === "prog" && last && last[0] !== "p_try" && last[0] !== "p_change") return ["Press “Add a step” and light yellow after green", () => {
      prog = GOOD();
      last = ["p_try"];
      msg = null;
      safe = false;
      sound.click(3);
      panel();
      refresh();
    }];
    return ["Press Run", start];
  }
  const ray = new T2.Raycaster(), plane = new T2.Plane(V2(0, 1, 0), 0), ptr = { x: 0, y: 0 };
  const ground = (x, y, h) => {
    ray.setFromCamera(new T2.Vector2(x / stage.vw * 2 - 1, 1 - y / stage.vh * 2), st.camera);
    plane.constant = -h;
    return ray.ray.intersectPlane(plane, V2()) || V2();
  }, scr = (p) => {
    const q = p.clone().project(st.camera);
    return [(q.x + 1) / 2 * stage.vw, (1 - q.y) / 2 * stage.vh];
  }, dist = (p, x, y) => {
    const s = scr(p);
    return Math.hypot(s[0] - x, s[1] - y);
  };
  const nearHole = (p, ok = () => true) => {
    let bh = null, bd = 9;
    const u = used(), q = p.clone().sub(bb.g.position);
    for (let c = 1; c <= COLS2; c++) {
      const dx = Math.abs(colX2(c) - q.x);
      if (dx > 0.5) continue;
      for (const r of "abcdefghij") {
        const h = r + c, z = holePos2(h).z, d = Math.hypot(dx, z - q.z);
        if (d < bd && !u.has(h) && ok(h)) {
          bd = d;
          bh = h;
        }
      }
      if (railHole(c)) for (const r in RAILZ2) {
        const h = r + c, d = Math.hypot(dx, RAILZ2[r] - q.z);
        if (d < bd && !u.has(h) && ok(h)) {
          bd = d;
          bh = h;
        }
      }
    }
    return bd < 1.1 ? bh : null;
  };
  function hold(type, hex, from) {
    if (held) letGo();
    sel = null;
    held = { type, hex: hex || (from ? wireHex(from) : "blue"), from, id: "held" };
    if (type !== "wire" || from) {
      const v = held.v = make(held);
      st.scene.add(v.g);
      if (type === "led") v.legs(1.1, 0.75);
    }
    msg = null;
    paint();
  }
  const wireHex = (pin) => /^GND/.test(pin) ? "black" : LAMPS.find((c) => pin === "D" + PINS[c]) || (pin === "5V" ? "red" : "blue");
  function letGo() {
    if (held?.v) {
      st.scene.remove(held.v.g);
    }
    held = null;
    strips.forEach((m) => {
      m.visible = false;
    });
    paint();
  }
  function spotFor(x, y) {
    if (!held) return null;
    const lift = held.type === "wire" ? BY2 : BY2 + 0.9, p = ground(x, y, held.type === "wire" ? BY2 : BY2), N = next(), u = used(), okN = N?.do === held.type && (held.type !== "led" || N.c === held.hex) && (held.type !== "wire" || N.a === held.from);
    void lift;
    if (okN) {
      const q2 = held.type === "wire" ? at_(N.b) : at_(N.a).add(at_(N.b)).multiplyScalar(0.5), r = held.type === "wire" ? 0.75 : 1.05;
      if (Math.hypot(q2.x - p.x, q2.z - p.z) < r || dist(q2, x, y) < 34) return { a: N.a, b: N.b };
    }
    const q = p.clone().sub(bb.g.position);
    if (Math.abs(q.x) > 4.5 || Math.abs(q.z) > 3.1) return null;
    if (held.type === "wire") {
      const h = nearHole(p);
      return h && { a: held.from, b: h };
    }
    if (held.type === "led") {
      const h = nearHole(p.clone().add(V2(-PITCH / 2, 0, 0)), (h2) => /^[a-j]/.test(h2) && colOf(h2) < COLS2 && !u.has(h2[0] + (colOf(h2) + 1)));
      return h && { a: h, b: h[0] + (colOf(h) + 1) };
    }
    {
      let bc = 0, bd = 9;
      const low2 = q.z > 0;
      for (let c = 1; c <= COLS2; c++) if (railHole(c)) {
        const d = Math.abs(colX2(c) - q.x);
        if (d < bd && !u.has((low2 ? "a" : "j") + c) && !u.has((low2 ? "-b" : "-t") + c)) {
          bd = d;
          bc = c;
        }
      }
      return bc ? { a: (low2 ? "a" : "j") + bc, b: (low2 ? "-b" : "-t") + bc } : null;
    }
  }
  function follow(x, y) {
    ptr.x = x;
    ptr.y = y;
    if (!held) return;
    const s = held.spot = spotFor(x, y), p = ground(x, y, BY2 + 0.5);
    strips.forEach((m, i) => strip(m, s ? [held.type === "wire" ? null : s.a, s.b][i] : null));
    if (!held.v) return;
    if (held.type === "wire") held.v.to(at_(held.from), s ? at_(s.b) : p, 1);
    else if (s) pose({ ...held, ...s }, held.v, 0.45);
    else {
      held.v.g.position.copy(p);
      held.v.g.rotation.y = 0;
    }
    st.dirty = 2;
  }
  function putDown() {
    const s = held?.spot;
    if (!s) return false;
    const q = { type: held.type, hex: held.hex, a: s.a, b: s.b, ...held.type === "res" ? { ohm: 220 } : {} };
    letGo();
    msg = null;
    add(q);
    return true;
  }
  let drag = null;
  function grab(e, ty, c) {
    if (e.button) return;
    e.preventDefault();
    sound.wake();
    if (held && held.type === ty && held.hex === (c || held.hex) && !held.from) {
      letGo();
      return;
    }
    hold(ty, c);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, chip: true };
    follow(e.clientX, e.clientY - 40);
    sound.click(3);
  }
  const pinAt = (x, y) => {
    let bp = null, bd = 26;
    for (const h in uno.holes) if (/^(D\d+|GND\d|5V)$/.test(h) && !used().has(h)) {
      const d = dist(at_(h), x, y) - (next()?.a === h ? 16 : 0);
      if (d < bd) {
        bd = d;
        bp = h;
      }
    }
    return bp;
  }, partAt = (x, y) => {
    let b = null, bd = 30;
    for (const q of parts) {
      const L_ = q.type === "wire" ? [at_(q.a).add(V2(0, 0.5, 0)), at_(q.b).add(V2(0, 0.5, 0))] : [at_(q.a).add(at_(q.b)).multiplyScalar(0.5).add(V2(0, q.type === "led" ? 0.75 : 0.3, 0))];
      for (const p of L_) {
        const d = dist(p, x, y);
        if (d < bd) {
          bd = d;
          b = q;
        }
      }
    }
    return b;
  };
  cv.addEventListener("pointerdown", (e) => {
    if (!on) return;
    sound.wake();
    hands.idle = 0;
    if (step !== "wire" || e.button) return;
    const x = e.clientX, y = e.clientY;
    if (held) {
      if (held.type === "wire" && !held.from) {
        const p = pinAt(x, y);
        if (p) {
          hold("wire", null, p);
          drag = { id: e.pointerId, x, y, moved: false };
          follow(x, y);
        } else letGo();
        return;
      }
      follow(x, y);
      drag = { id: e.pointerId, x, y, moved: true, tap: true };
      return;
    }
    const N = next(), pin = pinAt(x, y), q = partAt(x, y);
    if (pin && (!q || N?.a === pin)) {
      hold("wire", null, pin);
      drag = { id: e.pointerId, x, y, moved: false };
      follow(x, y);
      sound.click(2);
      return;
    }
    if (q) {
      drag = { id: e.pointerId, x, y, moved: false, part: q };
      return;
    }
    if (sel) {
      sel = null;
      pop();
    }
  });
  addEventListener("pointermove", (e) => {
    if (!on) return;
    if (!drag || e.pointerId !== drag.id) {
      if (held && e.pointerType === "mouse") follow(e.clientX, e.clientY);
      else if (step === "wire" && e.pointerType === "mouse") cv.style.cursor = partAt(e.clientX, e.clientY) || pinAt(e.clientX, e.clientY) ? "grab" : "";
      return;
    }
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7) drag.moved = true;
    if (drag.part && drag.moved) {
      const q = drag.part;
      if (q.dead) return;
      drag.part = null;
      const keep = { type: q.type, hex: q.hex, from: q.type === "wire" ? q.a : void 0 };
      drop_(q);
      hold(keep.type, keep.hex, keep.from);
      drag.moved = true;
    }
    if (held) follow(e.clientX, e.clientY - (e.pointerType === "touch" && held.type !== "wire" ? 44 : 0));
  });
  addEventListener("pointerup", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (d.part) {
      sel = d.part;
      sound.click();
      pop();
      return;
    }
    if (!held) return;
    if (!d.moved) return;
    if (held.type === "wire" && !held.from) {
      const p = pinAt(e.clientX, e.clientY);
      if (p) hold("wire", null, p);
      else letGo();
      return;
    }
    if (!putDown()) {
      if (d.chip && held.type === "wire") return;
      sound.note(300, 0.05, 0.3);
      letGo();
    }
  });
  addEventListener("pointercancel", () => {
    drag = null;
    if (held) letGo();
  });
  addEventListener("keydown", (e) => {
    if (on && e.key === "Escape") {
      if (held) letGo();
      else if (sel) {
        sel = null;
        pop();
      }
    }
  });
  function auto() {
    const N = next();
    if (!N?.do) return;
    if (held) letGo();
    msg = null;
    add({ type: N.do, hex: N.do === "led" ? N.c : N.hex, a: N.a, b: N.b, ...N.do === "res" ? { ohm: 220 } : {} });
  }
  function flip(q) {
    [q.a, q.b] = [q.b, q.a];
    pose(q);
    msg = null;
    sound.click(5);
    changed();
  }
  function start() {
    if (running) return;
    msg = null;
    sel = null;
    const rush = step === "rush";
    W = createTraffic(rush ? { seed: 21, full: true, flow: [2, 3] } : { seed: 1 });
    if (!rush) for (let i = 0; i < 420; i++) W.step(i < 240 ? [{ on: { green: 1 }, sec: 99 }] : [{ on: { yellow: 1 }, sec: 99 }], 0, 1 / 60);
    W.passed = W.main = W.side = W.late = 0;
    W.longest = W.wm = W.ws = 0;
    W.t = 0;
    running = { W, t: 0, secs: rush ? 60 : 45, rush, acc: 0, told: 0 };
    wt = 0;
    sound.chord(392);
    panel();
    refresh();
    frame();
  }
  function halt(by) {
    if (!running) return;
    running = null;
    fast = false;
    if (by) {
      last = ["p_change"];
    }
    msg = null;
    panel();
    refresh();
    progress(-1, 0);
  }
  function result() {
    const w = W, r = running, bump = !!w.bump;
    running = null;
    fast = false;
    if (!r.rush) {
      if (bump) last = ["p_bump"];
      else if (w.late) last = ["p_unsafe", { n: w.late }];
      else if (!w.main) last = [prog.some((s) => s.on.red && s.on.green) ? "p_mad" : "p_nomain"];
      else if (!w.side) last = ["p_noside"];
      else {
        last = null;
        safe = true;
        sound.chord(523);
      }
    } else {
      if (bump) last = ["p_bump"];
      else if (w.late) last = ["p_unsafe", { n: w.late }];
      else {
        const s = w.passed >= 69 ? 3 : w.passed >= 64 ? 2 : 1;
        rounds.push({ n: w.passed, w: Math.round(w.longest), late: w.late, stars: s });
        keepRun(w.passed, s);
        last = [s === 3 ? "r_best" : w.wm > w.ws ? "r_main" : "r_side", { n: w.passed }];
        [523, 659, 784].slice(0, s).forEach((f, i) => sound.note(f, 0.1, 1.2, i * 0.18));
      }
    }
    if (bump || w.late) sound.low();
    msg = null;
    panel();
    refresh();
    progress(-1, 0);
  }
  function go(s) {
    if (running) halt();
    if (held) letGo();
    sel = null;
    msg = null;
    hands.offer = null;
    step = s;
    last = null;
    safe = s === "prog" ? safe : safe;
    nightTo = 0;
    if (s !== "intro" && s !== "wire") {
      for (let n = 0; n < 14 && next()?.do; n++) {
        const N = next();
        add({ type: N.do, hex: N.do === "led" ? N.c : N.hex, a: N.a, b: N.b, ...N.do === "res" ? { ohm: 220 } : {} }, true);
      }
      for (const c of LAMPS) lit[c] = !!ledOf(c) && S1(c) === "ok";
      done.wire = 1;
      for (const c of LAMPS) cable[c] = 1;
      ver++;
      cables();
    }
    if (s === "prog" || s === "rush") {
      W = createTraffic({ seed: 9 });
      wt = 0;
    }
    if (s === "real") {
      real();
      nightTo = 1;
      setTimeout(() => {
        if (step === "real") nightTo = 0;
      }, 12e3);
    }
    if (s === "end") {
      nightTo = 1;
      res = { id: ++times };
    } else res = null;
    if (s !== "intro") dismissed = false;
    $2("tlSheet").hidden = s !== "real";
    nodes();
    panel();
    paint();
    frame();
    sound.click(2);
  }
  function reset() {
    done = {};
    lit = {};
    cable = {};
    lastLit = null;
    night = nightTo = 0;
    st.setNight(0);
    city.night = 0;
    while (parts.length) drop_(parts[0], true);
    cables();
    known = null;
    ver++;
  }
  const ticks = /* @__PURE__ */ new Set();
  const nice = (h) => {
    const n = netOf(h);
    if (/^GND/.test(h)) return "GND";
    if (/^D/.test(h)) return `<b>${h.slice(1)}</b>`;
    if (/^[+-]/.test(h)) return h[0] === "-" ? t("minus") : t("plus");
    void n;
    return `<b>${h}</b>`;
  };
  function real() {
    const s = $2("tlSheet");
    const rows = [...parts].sort((a, b) => ["led", "res", "wire"].indexOf(a.type) - ["led", "res", "wire"].indexOf(b.type)).map((p) => p.type === "led" ? `<tr><td>${cn(p.hex)} ${t("lamp")}</td><td>${t("longleg")}: ${nice(p.a)}</td><td>${t("shortleg")}: ${nice(p.b)}</td></tr>` : `<tr><td>${p.type === "res" ? t("resistor") : t("wire")}</td><td>${nice(p.a)}</td><td>${nice(p.b)}</td></tr>`).join("");
    s.innerHTML = `<h2>${t("real_h")}</h2><h3>${t("need")}</h3><ul>${[1, 2, 3, 4, 5, 6].map((i) => `<li>${t("n" + i)}</li>`).join("")}</ul><h3>${t("do")}</h3><ol class="do">${[1, 2, 3, 4, 5].map((i) => `<li><label><input type="checkbox" data-i="${i}" ${ticks.has(i) ? "checked" : ""}><span>${i}. ${t("d" + i)}</span></label>${i === 2 ? `<table><tr><th>${t("t_part")}</th><th>${t("t_from")}</th><th>${t("t_to")}</th></tr>${rows}</table>` : ""}</li>`).join("")}</ol>`;
    const pre = el2("pre");
    pre.id = "realcode";
    pre.tabIndex = 0;
    pre.style.cssText = 'background:#0d1117;border-radius:16px;padding:12px;font:500 13px/19px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",NG,monospace;overflow:auto;max-height:240px;white-space:pre';
    pre.textContent = text();
    s.querySelector(".do").children[3].append(pre);
    const c = btn(t("copy"), async () => {
      let ok = false;
      try {
        await navigator.clipboard.writeText(text());
        ok = true;
      } catch {
        const a = el2("textarea");
        a.value = text();
        a.style.cssText = "position:fixed;opacity:0";
        document.body.append(a);
        a.select();
        try {
          ok = document.execCommand("copy");
        } catch {
        }
        a.remove();
      }
      c.textContent = ok ? "✓ " + t("copied") : t("nocopy");
      if (ok) sound.chord(523);
    }, 1);
    s.querySelector(".do").children[3].append(c);
    s.querySelectorAll("input").forEach((i) => i.onchange = () => {
      i.checked ? ticks.add(+i.dataset.i) : ticks.delete(+i.dataset.i);
      sound.note(i.checked ? 660 : 440, 0.07, 0.6);
    });
  }
  const text = () => code(prog, cw()).map((l) => l.s).join("\n") + "\n";
  const tags = {};
  const tag = (k, html, p) => {
    let e = tags[k];
    if (!html) {
      if (e) e.hidden = true;
      return;
    }
    if (!e) {
      e = tags[k] = el2("div", "tlTag");
      $2("tlTags").append(e);
    }
    e.hidden = false;
    if (e.dataset.h !== html) {
      e.innerHTML = html;
      e.dataset.h = html;
    }
    const s = scr(p);
    e.style.left = clamp2(s[0], 60, stage.vw - 60) + "px";
    e.style.top = s[1] + "px";
  };
  function nodes() {
    const p = on && (step === "prog" || step === "rush");
    app.classList.toggle("tlp", p);
    $2("tlTags").hidden = !on;
    $2("tlProg").hidden = !p;
    $2("tlSheet").hidden = !(on && step === "real");
    if (!on) {
      $2("tlTray").hidden = $2("tlPop").hidden = true;
      $2("dock").classList.remove("tl");
    }
  }
  function update(dt) {
    tm += dt;
    if (msgT > 0 && (msgT -= dt) <= 0) {
      msg = null;
      paint();
    }
    if (camGoal) {
      const k = damp2(5, dt);
      let far = camP.p.distanceTo(camGoal.p) + Math.abs(camP.x - camGoal.x) * 0.02 + Math.abs(camP.y - camGoal.y) * 0.02;
      if (far > 3e-3) {
        camP.p.lerp(camGoal.p, k);
        camP.q.slerp(camGoal.q, k);
        camP.x += (camGoal.x - camP.x) * k;
        camP.y += (camGoal.y - camP.y) * k;
        look();
      }
    }
    if (Math.abs(night - nightTo) > 2e-3) {
      night += clamp2(nightTo - night, -dt / 2.2, dt / 2.2);
      st.setNight(ease2(night));
      city.night = ease2(night);
      st.dirty = 3;
    }
    const n = running ? fast ? 3 : 1 : 1;
    for (let q = 0; q < n; q++) {
      if (running) {
        const r = running;
        r.acc += dt;
        while (r.acc >= 1 / 60 && running) {
          r.acc -= 1 / 60;
          const l0 = W.late;
          W.step(prog, r.t, 1 / 60);
          r.t += 1 / 60;
          if (W.late > l0 && !W.bump) {
            sound.horn();
            if (!r.rush && r.told < 2) {
              r.told++;
              tell("p_late", null, 3.4);
            }
          }
          if (W.bump && W.bump.t < 1 / 50) {
            sound.thud();
            sound.horn();
            msg = ["p_bump"];
            msgT = 0;
            refresh();
          }
          if (W.bump ? W.bump.t > 2.4 : r.t >= r.secs) result();
        }
      } else {
        wt += dt;
        const ok = step === "real" || step === "end" ? prog : step === "intro" || step === "wire" && !done.wire ? JAM : null;
        if (ok) {
          if (W.bump) W = createTraffic({ seed: 5 });
          W.step(ok, wt, Math.min(dt, 1 / 30));
        }
      }
    }
    const free_ = step === "intro" || step === "wire", R = running ? { ...at(prog, running.t) } : step === "real" || step === "end" ? at(prog, wt) : null, pins = {};
    for (const c of LAMPS) pins["D" + PINS[c]] = free_ ? 1 : R ? R.on[c] ? 1 : 0 : 0;
    const Z = parts.length ? solve(parts, pins) : { led: {} };
    for (const p of parts) if (p.type === "led") {
      const ma = Z.led[p.id] || 0, v = views[p.id];
      if (ma > MAX && !p.dead) {
        hot[p.id] = (hot[p.id] || 0) + dt;
        if (hot[p.id] > 0.1 && msg?.[0] !== "w_hot") tell("w_hot", null, 2);
        if (hot[p.id] > 1.6) {
          p.dead = true;
          sound.thud();
          smoke.forEach((s, i) => {
            s.t = -i * 0.1;
            s.p = at_(p.a).add(V2(0.12, 1, 0));
          });
          msg = null;
          changed();
        }
      }
      v.set(p.dead ? 0 : ma, dt, p.dead);
    }
    for (const s of smoke) {
      s.t += dt;
      const k = clamp2(s.t / 1.5);
      s.s.material.opacity = s.t > 0 && k < 1 ? (1 - k) * 0.55 : 0;
      if (s.p) s.s.position.set(s.p.x + Math.sin(s.t * 3 + s.p.x) * 0.15, s.p.y + k * 1.7, s.p.z);
      s.s.scale.setScalar(0.4 + k * 1.3);
    }
    {
      const goal = step === "wire" ? 0 : 1;
      let move = 0;
      if (atCity !== goal) {
        atCity = calm2 ? goal : atCity + clamp2(goal - atCity, -dt / 1.1, dt / 1.1);
        stand();
        move = 1;
      }
      for (const c of LAMPS) if (cable[c] > 0 && cable[c] < 1) {
        cable[c] = Math.min(1, cable[c] + dt * 1.1);
        move = 1;
      }
      if (move) {
        cables();
        st.dirty = 2;
      }
    }
    for (const id in views) {
      const v = views[id], p = parts.find((q) => q.id === id);
      if (v.drop > 0 && p) {
        v.drop = Math.max(0, v.drop - dt * 5);
        pose(p, v, v.drop * v.drop * 0.8);
        st.dirty = 2;
      }
    }
    const light = running ? W.look : step === "real" || step === "end" ? W.look : null;
    shown = light ? { A: light.A } : free_ ? { A: Object.fromEntries(LAMPS.map((c) => [c, lit[c] && cable[c] > 0.98])) } : { A: {} };
    big.set(shown.A || {}, dt);
    currents(dt, Z);
    uno.l13.set(0);
    city.draw(W, dt, tm);
    if (running) {
      progress(W.look?.step ?? -1, W.look?.k ?? 0);
    }
    if (step === "intro" && (hornT -= dt) < 0) {
      hornT = 4 + Math.random() * 4;
      if (tm > 2) sound.horn();
    }
    if (!calm2) {
      for (const m of ring) if (m.visible) {
        m.userData.a.position.y = 0.5 + 0.14 * Math.sin(tm * 5);
        m.scale.setScalar(1 + 0.1 * Math.sin(tm * 5));
      }
    }
    frames++;
    if (stage.quality < 2 || frames % (stage.quality > 2 ? 3 : 2) === 0) st.dirty = Math.max(st.dirty, 1);
    if (sel && views[sel.id]) {
      const p = sel.type === "wire" ? at_(sel.b) : views[sel.id].g.position, s = scr(V2(p.x, p.y + 1.5, p.z)), q = $2("tlPop"), w2 = q.offsetWidth / 2 + 8;
      q.style.left = clamp2(s[0], w2, stage.vw - w2) + "px";
      q.style.top = Math.max(150, s[1]) + "px";
    }
    const two = (a, b) => `${a} <small>${b}</small>`, showT = (step === "prog" || step === "rush") && !narrow && stage.vh > 560, meet = step === "intro" || step === "wire" && !parts.length && !held && atCity < 0.02, act = running && LAMPS.filter((c) => shown.A?.[c]);
    tag("a", meet ? two(t("bigl"), t("bigl_s")) : showT && !running ? two(t("main"), t("yours")) : "", big.top.add(V2(0, 0.1, 0)));
    tag("b", showT && !running ? two(t("side"), t("sideS")) : "", V2(1.4, CY + 0.6, CZ + HD - 0.6));
    tag("u", meet && !narrow ? two("Arduino", t("ard_s")) : "", uno.g.position.clone().add(V2(0, 1.1, -3)));
    tag("r", meet && !narrow ? two(t("bread"), t("bread_s")) : "", bb.g.position.clone().add(V2(step === "wire" ? 2.4 : 0, 1.1, -2.9)));
    tag("p", showT && act?.length === 1 ? t("pinon", { p: PINS[act[0]] }) : "", act?.length ? at_("D" + PINS[act[0]]).add(V2(-0.2, 1.9, 0)) : V2());
  }
  const layoutNow = () => ["dock", "live", "end", "side", "tlProg", "tlSheet", "tlTray"].map((i) => {
    const e = $2(i);
    return e.hidden ? 0 : i === "tlProg" ? !running + 1 : i === "dock" ? Math.max(low.n || 0, stage.vh - e.getBoundingClientRect().top) | 0 : 1;
  }).join() + step;
  const lab = {
    own: true,
    hands,
    noGoggles: true,
    keys: [],
    extraKeys: [],
    keyName: (i) => i.name,
    state: { get mode() {
      return step === "intro" ? "wire" : step === "end" ? "real" : step;
    }, get phase() {
      return step === "end" ? "done" : step;
    } },
    layout() {
      if (!on) {
        on = true;
        L2 = lang2.id === "ka" ? 1 : 0;
        nodes();
        panel();
        if (step === "real") real();
        paint();
      }
    },
    leave() {
      film?.hide();
      if (running) halt();
      on = false;
      nodes();
      cv.style.cursor = "";
    },
    frame: () => ({ tall: 6, wide: 8, lift: 3 }),
    fit(jump) {
      frame(jump);
      layoutKey = layoutNow();
    },
    tick(dt) {
      film?.hide();
      const l = lang2.id === "ka" ? 1 : 0;
      if (l !== L2) {
        L2 = l;
        panel();
        if (step === "real") real();
        for (const k2 in tags) tags[k2].dataset.h = "";
        paint();
        frame();
      }
      update(Math.min(dt, 0.05));
      look();
      const k = layoutNow();
      if (k !== layoutKey) {
        layoutKey = k;
        frame();
      }
      hands.idle += dt;
      return {};
    },
    draw() {
      st.draw();
    },
    warm: () => {
      st.scene.updateMatrixWorld(true);
      return Promise.race([stage.gl.compileAsync(st.scene, st.camera), new Promise((r) => setTimeout(r, 6e3))]);
    },
    scene: st.scene,
    hint,
    buttons,
    step() {
      const i = ["wire", "prog", "rush", "real"].indexOf(this.state.mode);
      return step === "end" ? null : [i + 1, 4];
    },
    restart: () => step === "wire" && !held && parts.length && (next()?.bad || !next()) ? () => {
      reset();
      go("wire");
    } : null,
    done: () => "Nothing to do yet. Just watch.",
    scenes: () => ({ first: "wire", next: [[EN("s2"), "One step after the other, again and again", "prog", "prog"], [EN("s3"), "One minute. How many cars get through?", "rush", "rush"], [EN("s4"), "The same circuit and code on a real table", "real", "real"], ["What does each part do?", "LED, resistor, breadboard, wire, Arduino", "parts"]] }),
    toScene(m) {
      if (m === "wire" && step === "end") {
        reset();
        prog = st0();
        rounds = [];
        safe = false;
        ticks.clear();
        go("intro");
      } else go(m);
    },
    stats() {
      if (step !== "prog" && step !== "rush") return null;
      const r = running, w = r?.W, n = step === "rush" && !r ? rounds.at(-1) : null, s = " " + t("secs");
      return [[String(r ? w.passed : n?.n ?? "–"), t("cars")], [r ? Math.round(w.longest) + s : n ? n.w + s : "–", t("wait")], [String(r ? w.late : n?.late ?? "–"), t("late")], n ? ["★".repeat(n.stars) + "☆".repeat(3 - n.stars), t("stars")] : [r ? Math.max(0, Math.ceil(r.secs - r.t)) + s : (step === "rush" ? 60 : 45) + s, t("left")]];
    },
    chart: { empty: "Every finished round of the class lands here.", count: () => data.runs.length, canUndo: () => !!cleared, clear() {
      if (cleared) {
        data = cleared;
        cleared = null;
      } else {
        cleared = data;
        data = { runs: [] };
      }
      store.set("traffic", data);
    }, html: () => [...data.runs].reverse().map((r) => `<li><div class="t"><span>${"★".repeat(r.stars || 1)}</span><strong data-raw>${r.n} ${t("carsN")}</strong></div><div class="b"><i style="width:${clamp2(r.n / 76 * 100, 3, 100)}%;background:#2fbf71"></i></div></li>`).join("") },
    finish() {
      if (step !== "end" || !res) return null;
      if (card?.id === res.id) return card;
      const top = best(), to = (m) => () => go(m), R = rounds.slice(-3);
      return card = {
        id: res.id,
        n: top,
        unit: "cars",
        ...top ? {} : { big: EN("end_h") },
        label: top ? "Your best minute" : "Its computer is your own work.",
        bars: R.map((r, i) => ({ name: `Round ${rounds.length - R.length + i + 1}`, v: r.n, main: r.n === top })),
        say: top ? EN("end_h") : "Now try rush hour: how many cars get through in one minute?",
        learned: LEARNED,
        ask: { q: "Why does every lamp need a resistor?", right: "It keeps the current small, so that the lamp survives", wrong: ["It gives the lamp its colour, red, yellow or green", "It saves electricity for the moment when it is dark"], why: "Without a resistor more than 90 milliamps would flow through the lamp. It can take about 20." },
        next: [{ title: EN("s3"), blurb: "One minute. How many cars get through?", thumb: "assets/traffic-rush.jpg", go: to("rush") }, { title: EN("s2"), blurb: "Change your program and test it", thumb: "assets/traffic-prog.jpg", go: to("prog") }, { title: "Plant keeper", blurb: "Invent a machine that waters a plant while nobody is there.", thumb: "assets/keep.jpg", go: () => {
          location.hash = "keep";
        } }]
      };
    },
    cheer() {
      sound.chord(523);
    },
    debug: { T: T2, st, city, scr, at_, next, go, start, halt, auto, add, drop_, sim, update, text, reset, refresh, get parts() {
      return parts;
    }, get step() {
      return step;
    }, get prog() {
      return prog;
    }, set prog(p) {
      prog = p;
      panel();
    }, get W() {
      return W;
    }, get running() {
      return running;
    }, get msg() {
      return hint();
    }, get held() {
      return held;
    }, get lit() {
      return lit;
    }, get safe() {
      return safe;
    }, get rounds() {
      return rounds;
    }, views, set night(v) {
      night = nightTo = v;
      st.setNight(v);
      city.night = v;
    } }
  };
  st.setNight(0);
  void mix2;
  void dismissed;
  return lab;
}
export {
  traffic_lab_default as default
};
