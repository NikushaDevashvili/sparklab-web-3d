// app/labs/steady-lab.js
import * as T2 from "three";
import { clamp as clamp2, mix as mix2, damp, ease as ease2, V as V2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { makeSet, shuffle, pickOne } from "../core/scene.js";
import { label } from "../core/rice.js";
import { crowd as crowd2 } from "../core/jelly.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { playSet, bench, matte as matte2 } from "../core/play.js";
import { flesh as flesh2 } from "../core/hero.js";
import { makeTorso as makeTorso2, makeCoat, lump as lump2, sweep as sweep2, ORGANS as ORGANS2 } from "../core/torso.js";
import { makeSandwich } from "../core/lunch.js";

// app/core/steady.js
import * as T from "three";
import { V, clamp, mix, ease, calm } from "../core/util.js";
import { mesh, box } from "../core/kit.js";
import { crowd } from "../core/jelly.js";
import { makeStory } from "../core/story.js";
import { flesh, clear, syrup, NZ, heroU, heroEND } from "../core/hero.js";
import { lathe, wood, matte, glassPot } from "../core/play.js";
import { makeGauge } from "../core/yeast.js";
import { sweep, lump, ORGANS, makeTorso } from "../core/torso.js";
import { cellGeo } from "../core/breath.js";
var E = new T.Euler();
var Q = new T.Quaternion();
var S3 = V();
var M = (hex, o = {}) => flesh(hex, { sss: 1.1, gloss: 0.7, bump: 0.5, rim: "#ffe6dc", ...o });
function makeWeather(W = 5.4, H = 5) {
  const g = new T.Group(), U = { ...heroU(), a: { value: V(1, 0, 0) } }, m = mesh(new T.PlaneGeometry(W, H), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;uniform vec3 a;uniform float t;${NZ}
void main(){float n=nz(u*vec2(9.,5.)+vec2(t*.05,0.)).x,h1=.34+.07*sin(u.x*7.+.6)+.03*sin(u.x*17.),h2=.24+.06*sin(u.x*5.+3.);
vec3 sky=mix(vec3(.99,.72,.36),vec3(.30,.55,.86),u.y);float sd=length((u-vec2(.78,.80))*vec2(${(W / H).toFixed(2)},1.));sky+=vec3(1.,.75,.35)*exp(-sd*sd*22.)*.9+vec3(1.)*smoothstep(.085,.075,sd);vec3 d=mix(sky,vec3(.88,.60,.30)*(.9+.2*n),smoothstep(h1+.004,h1-.004,u.y));d=mix(d,vec3(.78,.47,.20)*(.9+.25*n),smoothstep(h2+.004,h2-.004,u.y));
vec3 sn=mix(vec3(.72,.82,.92),vec3(.30,.45,.66),u.y);float mt=.42+.16*abs(sin(u.x*4.3+.8))+.04*sin(u.x*21.);sn=mix(sn,mix(vec3(.42,.52,.66),vec3(.93,.96,1.),smoothstep(mt-.13,mt-.02,u.y+.03*n)),smoothstep(mt+.004,mt-.004,u.y));sn=mix(sn,vec3(.90,.94,.99)*(.9+.12*n),smoothstep(h2+.05,h2+.04,u.y));for(int i=0;i<3;i++){float f=float(i);vec2 q=u*vec2(9.+f*4.,8.+f*4.)+vec2(sin(t*.4+f)*.6,t*(.8+f*.3));vec2 c=floor(q);float r=fract(sin(dot(c,vec2(12.9,78.2))+f)*43758.);sn=mix(sn,vec3(1.),smoothstep(.13,.06,length(fract(q)-.5-.3*(r-.5)))*step(.45,r));}
vec3 rc=mix(vec3(.70,.86,.97),vec3(.32,.60,.90),u.y);rc=mix(rc,vec3(.25,.52,.26)*(.8+.4*n),smoothstep(.47+.02*n,.45+.02*n,u.y));float y=u.y/.33;if(u.y<.33){rc=vec3(.80,.32,.20)*(.92+.14*n);float w=(u.x-.5)/(1.35-y);rc=mix(rc,vec3(1.),smoothstep(.022,.010,abs(fract(w*3.2)-.5)*.7)*step(abs(w),.62));rc*=.92+.08*step(.5,fract(y*3.+t*1.5));}
vec3 o=d*a.x+sn*a.y+rc*a.z;o=mix(o*o*1.05,o,.25*a.y);gl_FragColor=vec4(o,1.);${heroEND}}` }), 0, 0, 0, g);
  m.castShadow = false;
  const f = wood();
  for (const [w, h, x, y] of [[W + 0.4, 0.22, 0, H / 2 + 0.05], [W + 0.4, 0.26, 0, -H / 2 - 0.05], [0.22, H, -W / 2 - 0.05, 0], [0.22, H, W / 2 + 0.05, 0]]) mesh(box(w, h, 0.22, 0.05), f, x, y, 0.02, g);
  return { g, set(k, f_) {
    const v = U.a.value;
    for (let i = 0; i < 3; i++) v.setComponent(i, v.getComponent(i) + ((i === k ? 1 : 0) - v.getComponent(i)) * f_);
    const s = v.x + v.y + v.z;
    v.multiplyScalar(1 / s);
  } };
}
function makeRange(parent, lo, hi, { r = 0.36, h = 4.2, hex = ["#f0281c", "#7a060c"] } = {}) {
  const q = makeGauge(hex[0], hex[1], parent, { r, h }), y = (k) => 0.18 + k * (h - 0.15), b = mesh(new T.CylinderGeometry(r + 0.05, r + 0.05, y(hi) - y(lo), 44, 1, true), new T.MeshBasicMaterial({ color: "#5fd35a", transparent: true, opacity: 0.34, side: T.DoubleSide, depthWrite: false, toneMapped: false }), 0, (y(lo) + y(hi)) / 2, 0, q.g);
  b.castShadow = false;
  b.renderOrder = 10;
  for (const k of [lo, hi]) mesh(new T.TorusGeometry(r + 0.06, 0.035, 12, 44).rotateX(Math.PI / 2), matte("#2f8f3a"), 0, y(k), 0, q.g);
  return { ...q, band: b, get y() {
    return q.y;
  } };
}
function makeKey(hex = "#ffc53a") {
  const g = new T.Group(), m = flesh(hex, { gloss: 1.1, sss: 0.6 });
  mesh(new T.TorusGeometry(0.17, 0.06, 14, 34), m, 0, 0.34, 0, g);
  mesh(new T.CylinderGeometry(0.05, 0.05, 0.52, 14), m, 0, -0.06, 0, g);
  for (const y of [-0.28, -0.14]) mesh(box(0.17, 0.07, 0.07, 0.015), m, 0.1, y, 0, g);
  return g;
}
var sugarGeo = new T.CylinderGeometry(0.16, 0.16, 0.11, 6).rotateX(Math.PI / 2);
function makeVessel(pts, r = 0.55, parent, a = 0.16, back = "#b8443e") {
  const cv = new T.CatmullRomCurve3(pts.map((p) => V(...p))), G = new T.TubeGeometry(cv, 110, r, 24), b = mesh(G, flesh(back, { side: T.BackSide, gloss: 0.08, sss: 0.15, bump: 0.3, deep: "#5a1518", rim: back }), 0, 0, 0, parent), f = mesh(G, clear("#c8565a", { a, edge: 0.6 }), 0, 0, 0, parent);
  b.castShadow = f.castShadow = false;
  f.renderOrder = 7;
  return { cv, b, f };
}
function makeKidney(parent) {
  const g = new T.Group(), f = (x, y, z) => {
    const d = Math.exp(-((y * 2.2) ** 2)) * 0.42;
    return [x + (x < 0 ? d * -x * 1 : -d * 0.1), y, z];
  };
  mesh(lump(1.05, 1.62, 0.42, f), M("#a8382e", { deep: "#5f1512" }), 0, 0, -0.1, g);
  mesh(lump(0.8, 1.28, 0.2, f), M("#d9746a"), 0.06, 0, 0.22, g);
  mesh(lump(0.36, 0.78, 0.14, f), M("#f2d9a8", { gloss: 0.5 }), -0.1, 0, 0.38, g);
  for (let i = 0; i < 6; i++) {
    const a = -1.15 + i * 0.46;
    const p = mesh(new T.ConeGeometry(0.2, 0.52, 26).rotateZ(Math.PI / 2 + a), M("#b8453c"), 0.06 + Math.cos(a) * 0.52, Math.sin(a) * 0.88, 0.38, g);
    p.castShadow = false;
  }
  parent?.add(g);
  return g;
}
function makeBladder(parent) {
  const g = new T.Group(), f = mesh(new T.CylinderGeometry(0.62, 0.56, 1, 44).translate(0, 0.5, 0), syrup("#ffe066", "#d9a51a", { a: 0.95, glow: 0.3 }), 0, 0.08, 0, g);
  f.castShadow = false;
  f.renderOrder = 2;
  glassPot(0.68, 1.5, g);
  parent?.add(g);
  return { g, set(v, dark) {
    f.scale.y = Math.max(0.01, v * 1.25);
    f.material.uniforms.a_.value.set("#ffee9a").lerp(D1, dark);
    f.material.uniforms.b_.value.set("#e8c23a").lerp(D2, dark);
  } };
}
var D1 = new T.Color("#f0a81a");
var D2 = new T.Color("#a8620a");
var createSteadyFilm = makeStory([
  (k) => {
    k.title("A control room keeps you at 37 °C");
    const A = new T.Group(), B = new T.Group();
    k.two(A, B, { gap: 3.5, up: 1.9, tsc: 0.66 });
    const mk = (g, hot) => {
      const b2 = makeTorso({ shirt: hot ? "#f2a03a" : "#3f7fb8" }), w = makeWeather(4.6, 4.3);
      w.set(hot ? 0 : 1, 1);
      w.set(hot ? 0 : 1, 1);
      w.g.position.set(0, 0.12, -1);
      g.add(w.g);
      b2.position.y = -3;
      b2.scale.setScalar(0.86);
      g.add(b2);
      b2.userData.skin.uniforms.c.value.set(hot ? "#ee9a74" : "#c9a6a0");
      return b2;
    }, a = mk(A, 1), b = mk(B, 0), d = crowd(14, lump(0.06, 0.09, 0.05), flesh("#fff", { inst: true, gloss: 1.2 }), A);
    k.tag(A, "Too hot", "sweat dries and cools", [0.45, 1.5], [1.7, -1.7], 0.6, "#e07a1e", { tallTo: [0, -1.75] });
    k.tag(B, "Too cold", "shaking muscles give heat", [-0.9, 0.2], [-1.6, -1.7], 3, "#2f86de", { tallTo: [0, -1.75] });
    return (u, t) => {
      b.position.x = calm ? 0 : Math.sin(t * 38) * 0.025;
      for (let i = 0; i < 14; i++) {
        const w = (t * 0.22 + i / 14) % 1, x = (i % 7 / 6 - 0.5) * 1;
        d.set(i, x * 0.85, 1.65 - (1 - Math.abs(x)) * 0 - w * 0.9, 0.62, Math.sin(w * 3.14), "#a8dcf8");
      }
      d.done?.();
      void a;
    };
  },
  (k) => {
    k.title("Two keys for the sugar");
    const g = k.add(new T.Group()), v = makeVessel([[-6, 1.05, 0], [-3, 1.15, 0], [0, 1, 0], [3, 1.15, 0], [6, 1.05, 0]], 0.62, g), s = crowd(34, sugarGeo, flesh("#fff", { inst: true, gloss: 0.8 }), g), li = ORGANS.liver(), k1 = makeKey("#ffc53a"), k2 = makeKey("#5fc8e8");
    li.position.set(0.7, -5, 0);
    li.scale.setScalar(1.45);
    g.add(li, k1, k2);
    k.tag(g, "Insulin", "locks sugar away in the store", () => [k.tall ? -1.95 : -2.6, -0.1], [-4.2, -1.6], 0.8, "#e0a01e", { tallTo: [-1.5, -3.2] });
    k.tag(g, "Glucagon", "brings sugar back", () => [k.tall ? 1.74 : 2.9, -0.1], [4.3, -1.6], 4, "#2fa0c8", { tallTo: [1.6, -4.2] });
    k.note(g, "Liver: the store", 0.2, -2.35, 0.5, 0.95, "#8a2f24");
    return (u, t) => {
      const w = k.tall ? 0.62 : 1;
      v.b.scale.x = v.f.scale.x = w;
      g.position.y = k.tall ? 0.8 : 0;
      const ph = u % 9 / 9, down = ph < 0.5;
      k1.position.set(-2.6 * (w < 1 ? 0.75 : 1), 0.15 + Math.sin(t * 2) * 0.05, 0.9);
      k2.position.set(2.9 * (w < 1 ? 0.6 : 1), 0.15 + Math.cos(t * 2) * 0.05, 0.9);
      k1.scale.setScalar(down ? 1.25 : 0.9);
      k2.scale.setScalar(down ? 0.9 : 1.25);
      for (let i = 0; i < 34; i++) {
        const q = (t * 0.05 + i / 34) % 1;
        if (i % 3) {
          s.set(i, (q - 0.5) * 11 * w, 1.08 + Math.sin(i * 5) * 0.3, 0.3 + i % 4 * 0.06, 0.85, "#eaf4ff");
          continue;
        }
        const z = (t * 0.3 + i / 34) % 1, y = down ? mix(0.9, -1.3, z) : mix(-1.3, 0.9, z), x = (down ? -1 : 1.2) * w + Math.sin(i * 3) * 0.4;
        s.set(i, x, y, 0.8, 0.85 * Math.sin(z * 3.14), "#eaf4ff");
      }
      s.done?.();
    };
  },
  (k) => {
    k.title("The kidneys clean the blood");
    const g = k.add(new T.Group()), kd = makeKidney(g);
    mesh(sweep([[-3.4, 0.55, 0], [-2, 0.5, 0.1], [-0.9, 0.25, 0.2]], 0.15, { seg: 30 }), M("#d8323a"), 0, 0, 0, g);
    mesh(sweep([[-3.4, -0.05, 0], [-2, -0.05, 0.1], [-0.9, -0.05, 0.2]], 0.15, { seg: 30 }), M("#8e2a3e"), 0, 0, 0, g);
    mesh(sweep([[-0.8, -0.35, 0.3], [-1.25, -1.1, 0.2], [-1.2, -2.3, 0.1]], 0.1, { seg: 30 }), M("#f2d08a"), 0, 0, 0, g);
    k.tag(g, "Blood goes in", "1,800 litres a day", [-2.6, 0.55], [-3.9, 1.9], 0.5, "#d8232f", { tallTo: [-1.7, 2.4] });
    k.tag(g, "Clean blood goes back", "with the sugar and most water", [-2.6, -0.05], [-4, -1], 2.4, "#8e2a3e", { tallTo: [-1.6, -1.4] });
    k.tag(g, "Urine", "about 1.5 litres a day", [-1.2, -2], [2.6, -2.2], 5, "#e0a01e", { tallTo: [1.4, -3] });
    const d = crowd(16, cellGeo, M("#fff", { inst: true }), g);
    return (u, t) => {
      g.position.set(k.tall ? 0.75 : 0.9, 0.1, 0);
      g.scale.setScalar(k.tall ? 0.92 : 1.15);
      void kd;
      for (let i = 0; i < 16; i++) {
        const q = (t * 0.22 + i / 16) % 1, a = i % 2;
        d.set(i, a ? mix(-3.5, -0.7, q) : mix(-0.7, -3.5, q), a ? 0.55 - q * 0.28 : -0.05, 0.35, 0.3, a ? "#e2333a" : "#c02a35", Q.setFromEuler(E.set(0.8, 0.4, t + i)));
      }
      d.done?.();
    };
  }
]);

// app/labs/steady-lab.js
var { GOAL, LO, HI, PLACES, warm, SUGAR, FILTER } = /* @__PURE__ */ (() => {
  const GOAL2 = 37, LO2 = 36, HI2 = 38;
  const PLACES2 = [{ id: "desert", name: "Desert", T: 45, sun: 1 }, { id: "snow", name: "Snow", T: -10, sun: 0 }, { id: "race", name: "Race", T: 24, sun: 0.4, work: 1 }];
  function warm2(b, p, acts, dt) {
    const coat = acts.coat ? 0.35 : 1, out = (p.T - b) * 0.01 * coat, own = 0.19 + (p.work ? 0.42 : 0) + p.sun * 0.09, sweat = acts.sweat ? 0.56 * (acts.coat ? 0.3 : 1) : 0, shiver = acts.shiver ? 0.34 : 0, skin = b > GOAL2 ? (b - GOAL2) * 0.03 : 0;
    return Math.max(33.5, Math.min(41.5, b + (own + out - sweat + shiver - skin) * dt));
  }
  const SUGAR2 = { lo: 70, hi: 140, start: 90 };
  const MEALS = { apple: ["Apple", 45, 9], sweets: ["Sweets", 95, 3.2], run: ["Run", -55, 6] };
  const FILTER2 = { blood: 1800, filtrate: 180, urine: 1.5 };
  const DRINK = [["Two glasses of water", 0.5, "pale"], ["Nothing for hours", 0, "dark"], ["Salty crisps", 0.1, "dark"]];
  return { GOAL: GOAL2, LO: LO2, HI: HI2, PLACES: PLACES2, warm: warm2, SUGAR: SUGAR2, FILTER: FILTER2 };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>The body measures all the time and answers at once, so that the inside stays the same.</p></div>
<div><h3>How the rounds work</h3><p><b>37 degrees:</b> 45 seconds through desert, snow and a race. Switch sweat, shivering and the jacket on and off, and stay in the green range.</p><p><b>Sugar keys:</b> meals and a run move the blood sugar. Insulin stores sugar, glucagon brings it back.</p><p><b>Keep or out:</b> you are the kidney. Sort what floats by.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Let three pupils share the switches,</b> one each. Talking is allowed!</li><li><b>Wet the back of your hand</b> and blow on it. That is how sweat cools.</li><li><b>Touch nothing</b> in the first round and see how fast it goes wrong.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why do you get goose bumps?</li><li>Why do you need to drink more on a hot day?</li><li>What other things in your life keep themselves steady? Think of a fridge.</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Only talk about numbers in general. Do not ask pupils about their own blood sugar or illness, and never test blood in class. A pupil with diabetes may need food or a pause at any time.</p></div>
<div><h3>Where it fits</h3><p>Middle school: the body as a system of parts that work together (NGSS MS-LS1-3), sensing and answering (MS-LS1-8). High school: feedback keeps the inside steady (HS-LS1-3), systems (HS-LS1-2). In Georgia: hormones, kidneys and skin in the exam programme.</p></div>
<div><h3>What is real and what is simplified</h3><p>37 °C is a round number: healthy bodies are between about 36 and 37.5, and a little warmer in the evening. The model runs many times faster than a body, and it exaggerates. Blood sugar is shown in milligrams in 100 millilitres; 70 to 140 is a usual range between and after meals. (In Georgia and most of Europe, doctors often write 3.9 to 7.8 millimoles in a litre.) Insulin really works like a key that opens doors in cells. In type 1 diabetes the body makes too little of this key, and people take it from a pen or a pump. The kidneys take about 180 litres of water and small parts out of the blood each day and give nearly all of it back.</p></div>`;
var LEARNED = ["The body holds its inside steady: about 37 °C, whatever the weather.", "Insulin puts sugar into the store, glucagon brings it back.", "The kidneys keep what is useful and let waste go out with a little water."];
var ASK = [{ q: "Why does sweat cool you?", right: "Drying water takes heat away", wrong: ["Sweat is ice cold", "Sweat blocks the sun"], why: "To become vapour, water needs heat. It takes this heat from your skin." }, { q: "You ate a lot of sweets. Which key does the body need now?", right: "Insulin", wrong: ["Glucagon", "None"], why: "Insulin opens the doors, and the sugar goes from the blood into the stores." }, { q: "You drank a lot of water. What does the urine look like?", right: "Pale and plenty", wrong: ["Dark and little", "Red"], why: "The kidneys let the extra water out, so it is thin and pale." }];
var SEC = 45;
var TX = -2.35;
var RX = 2.95;
var MEAL = [[2, "apple", "An apple!", 42, 8], [12, "sweets", "A bag of sweets!", 95, 5], [24, "run", "You run for the bus!", -60, 6], [34, "apple", "Another apple!", 42, 8]];
var KIND = { sugar: ["Sugar", 1], urea: ["Waste: urea", 0], water: ["Water", 2] };
var GATE = -0.6;
var steady_lab_default = kitLab({
  id: "steady",
  sunny: true,
  title: "Keep it steady",
  blurb: "You are the control room. Stay in the green!",
  topic: "Body warmth, blood sugar, kidneys",
  subject: "Biology",
  steps: 2,
  notes,
  learned: LEARNED,
  film: { create: createSteadyFilm, at: [10, 21], end: 32, captions: [[0, "A control room in the brain feels the blood. Too warm: you sweat, and drying water cools the skin. Too cold: muscles shake and make heat."], [10, "After a meal there is much sugar in the blood. Insulin locks it away in the liver and the muscles. Between meals, glucagon brings it back."], [21, "All your blood runs through the kidneys again and again. Waste and extra water go out. Sugar and most of the water are kept."]] },
  build(c) {
    const { S } = c, H = c.hands, K = makeSet(c, ["heat", "sugar", "kidney"], { wide: 12.8, shift: -0.75, big: [0.62, 5.95, 0.6, -0.62], tall: 6.5, lift: 3, bounds: [11, 5.9, 3.05], ptall: 7, plift: 2.8, small: 0.56, phone: [0.25, 2.5, 7.6, -0.45] }), { G } = K, X = playSet(c, K), { rg, pop } = X;
    const wea = makeWeather(5.6, 5), man = makeTorso2({ shirt: "#2f9c8f" }), coat = new T2.Group(), rh = makeRange(G.heat, (LO - 34) / 6, (HI - 34) / 6, { h: 4.3 }), hl = label(0.62, 620, 92), pl = label(0.5, 620, 88), drops = crowd2(26, lump2(0.055, 0.085, 0.05), flesh2("#fff", { inst: true, gloss: 1.2, sss: 1 }), G.heat), tm = label(0.5, 420, 90);
    coat.add(makeCoat());
    wea.g.position.set(TX, 2.95, -0.95);
    man.position.set(TX, 0.05, 0.2);
    man.scale.setScalar(0.98);
    man.add(coat);
    rh.g.position.set(RX, 0, 0.4);
    hl.position.set(RX, 5.05, 0.8);
    pl.position.set(TX + 1.5, 5.75, 0.2);
    tm.position.set(RX, 5.75, 0.3);
    G.heat.add(wea.g, man, hl, pl, tm);
    const ves = makeVessel([[-6, 3.9, 0], [-3.4, 4.05, 0], [-0.6, 3.85, 0], [1.6, 4, 0], [2.35, 3.9, 0]], 0.74, G.sugar), sg = crowd2(64, sugarGeo, flesh2("#fff", { inst: true, gloss: 0.8 }), G.sugar), liv = ORGANS2.liver(), rs = makeRange(G.sugar, 0.7 * 0.357, 0.357 * 1.4, { h: 4.3, hex: ["#f4f8ff", "#9fc4e8"] }), sl = label(0.5, 760, 90), ev = label(0.6, 1e3, 92), ts = label(0.5, 420, 90), ki = [makeKey("#ffc53a"), makeKey("#5fc8e8")], kit_ = ki.map((g, i) => {
      g.scale.setScalar(1.3);
      return H.add(i ? "glu" : "ins", g, { kind: "tap", name: i ? "Glucagon" : "Insulin", contact: false, quiet: true });
    }), food = { apple: (() => {
      const g = new T2.Group();
      mesh2(lump2(0.42, 0.4, 0.42, (x, y, z) => [x, y - 0.18 * Math.exp(-(x * x + z * z) * 9) * Math.sign(y), z]), flesh2("#d8322f", { gloss: 1, grain: ["#e8a13a", [1.5, 0.6, 1]] }), 0, 0.4, 0, g);
      const st = mesh2(new T2.CylinderGeometry(0.03, 0.04, 0.22, 10), matte2("#5a3a1c"), 0.02, 0.86, 0, g);
      st.rotation.z = -0.2;
      return g;
    })(), sweets: (() => {
      const g = new T2.Group();
      [["#e0457c", -0.35, 0.22], ["#2f9be0", 0.05, 0.2], ["#ffc53a", 0.42, 0.22], ["#6fbf3a", -0.12, 0.55], ["#e07a1e", 0.26, 0.56]].forEach(([h, x, y]) => {
        mesh2(new T2.SphereGeometry(0.18, 26, 18), flesh2(h, { gloss: 1.2 }), x, y, 0, g);
        for (const k of [-1, 1]) {
          const q = mesh2(new T2.ConeGeometry(0.1, 0.16, 14), flesh2(h, { gloss: 0.8 }), x + k * 0.24, y, 0, g);
          q.rotation.z = k * Math.PI / 2;
        }
      });
      return g;
    })(), run: (() => {
      const g = new T2.Group(), m = flesh2("#2f86de", { gloss: 0.5 });
      mesh2(lump2(0.52, 0.22, 0.24, (x, y, z) => [x, y + (x < -0.2 ? 0.5 * (-0.2 - x) : 0), z]), m, 0, 0.32, 0, g);
      mesh2(box2(1.08, 0.13, 0.46, 0.05), matte2("#ffffff"), 0, 0.12, 0, g);
      for (const x of [-0.02, 0.14, 0.3]) mesh2(box2(0.05, 0.06, 0.36, 0.02), matte2("#ffffff"), x, 0.5 - x * 0.25, 0.04, g);
      return g;
    })() };
    liv.position.set(-0.9, -2.35, 0.2);
    liv.scale.setScalar(1.5);
    rs.g.position.set(3.3, 0, 0.4);
    sl.position.set(3.3, 5.05, 0.8);
    ev.position.set(-1.7, 5.75, 0.3);
    ts.position.set(3.3, 5.75, 0.3);
    for (const f in food) {
      food[f].scale.setScalar(1.5);
      G.sugar.add(food[f]);
    }
    G.sugar.add(liv, sl, ev, ts);
    const wbL = bench(3.4, 0.72, 1.2, G.sugar);
    wbL.position.set(-1.45, 0, 0.2);
    const dry = makeSandwich();
    void dry;
    const kd = makeKidney(G.kidney), pipe = makeVessel([[-5.6, 4.3, 0.3], [-3.4, 4.35, 0.35], [-1.6, 4.05, 0.4], [GATE, 3.45, 0.45]], 0.52, G.kidney, 0.14), up = mesh2(sweep2([[GATE + 0.1, 3.5, 0.1], [0.6, 4.2, 0], [2, 4.6, -0.1], [4.2, 4.55, -0.2]], 0.42, { seg: 50 }), flesh2("#d8323a", { sss: 1, gloss: 0.8 }), 0, 0, -0.35, G.kidney), dn = mesh2(sweep2([[GATE, 3.3, 0.1], [GATE + 0.1, 2.6, 0.1], [GATE, 1.7, 0.1]], 0.3, { seg: 40 }), flesh2("#f2d08a", { sss: 1, gloss: 0.8 }), 0, 0, -0.2, G.kidney), bla = makeBladder(G.kidney), its = [...Array(6)].map(() => {
      const g = new T2.Group(), a = mesh2(sugarGeo, flesh2("#eef6ff", { gloss: 0.8, deep: "#8fb4d8" }), 0, 0, 0, g), b2 = mesh2(lump2(0.2, 0.17, 0.18, (x, y, z) => {
        const n2 = 1 + 0.16 * Math.sin(x * 6 + 1) * Math.cos(y * 5);
        return [x * n2, y * n2, z * n2];
      }), flesh2("#a8782a", { bump: 1.2, gloss: 0.3 }), 0, 0, 0, g), w = mesh2(new T2.LatheGeometry([[0, -0.2], [0.1, -0.18], [0.17, -0.08], [0.15, 0.04], [0.07, 0.17], [0, 0.3]].map((p) => new T2.Vector2(...p)), 26), flesh2("#4aaef0", { gloss: 1.4, sss: 1.3 }), 0, 0, 0, g);
      a.scale.setScalar(1.6);
      b2.scale.setScalar(1.35);
      w.scale.setScalar(1.35);
      G.kidney.add(g);
      return { g, P: { sugar: a, urea: b2, water: w }, on: false };
    }), rl = label(0.52, 1e3, 90), nm = label(0.42, 620, 86), tk = label(0.5, 420, 90), keepL = label(0.44, 420, 88), outL = label(0.44, 420, 88);
    kd.position.set(-3.7, 1.75, -0.3);
    kd.scale.setScalar(1.02);
    bla.g.position.set(GATE, 0, 0.3);
    up.castShadow = dn.castShadow = false;
    rl.position.set(-1.6, 5.75, 0.3);
    nm.position.set(GATE - 1.5, 3.1, 1.2);
    tk.position.set(3.4, 5.75, 0.3);
    keepL.position.set(2.4, 5, 0.5);
    outL.position.set(GATE + 1.2, 2.3, 0.8);
    G.kidney.add(rl, nm, tk, keepL, outL);
    let b = 37, acts = { sweat: 0, shiver: 0, coat: 0 }, pi = 0, order = [], left = SEC, good = 0, tot = 0, live = false, s = 90, act = 0, evs = [], evL = "", evT = 0, evK = "", cur = null, n = 0, bad = 0, wet = 0, blad = 0, dark = 0.4, nextT = 0, coatK = 0, first = true;
    const flip = (k) => {
      if (!["play", "try1"].includes(S.phase)) return;
      acts[k] = acts[k] ? 0 : 1;
      if (acts[k]) {
        if (k === "sweat") acts.shiver = 0;
        if (k === "shiver") acts.sweat = 0;
      }
      c.sound.pop(acts[k] ? 620 : 380, 0.09, 1);
      c.refresh();
    }, turn = (v) => {
      if (S.phase !== "splay") return;
      act = act === v ? 0 : v;
      c.sound.pop(act ? 620 : 380, 0.09, 1);
      c.refresh();
    }, sort = (v) => {
      if (S.phase !== "kplay" || !cur || cur.d != null || cur.u < 0.35) return;
      const k = cur.kind, right = k === "sugar" ? 1 : k === "urea" ? 0 : wet ? 0 : 1;
      cur.d = v;
      cur.t = 0;
      if (v === right) {
        n++;
        cur.ok = 1;
        c.sound.note(523 * 2 ** (n % 8 / 12), 0.08, 1);
      } else {
        bad++;
        cur.ok = 0;
        c.sound.pop(170, 0.15, 0.7);
        c.note({ sugar: "Sugar is food. Keep it!", urea: "Urea is waste. Out with it!", water: wet ? "There is too much water now. Out!" : "The body is thirsty. Keep the water!" }[k], 2.5);
      }
      if (!v) {
        blad = Math.min(1, blad + 0.035);
        dark += ((k === "water" ? 0 : 1) - dark) * 0.16;
      }
      c.refresh();
    };
    const spawn = () => {
      const q = its.find((i) => !i.on);
      if (!q) return;
      Object.assign(q, { on: true, u: 0, d: null, t: 0, ok: 0, kind: pickOne(["sugar", "urea", "urea", "water", "water"]) });
      for (const k in q.P) q.P[k].visible = k === q.kind;
    }, score = () => Math.round(100 * good / Math.max(0.1, tot)), endScore = (k) => {
      const v = score();
      c.addRun({ k, n: v });
      c.win({ [k]: 1, n: v });
    };
    return {
      first: "heat",
      views: (m) => m,
      modes: { heat() {
        K.show("heat");
        b = 37;
        acts = { sweat: 0, shiver: 0, coat: 0 };
        left = SEC;
        good = tot = 0;
        live = false;
        order = [0, 1, 2, ...shuffle([0, 1])];
        pi = 0;
        c.go(c.runs.some((r) => r.k === "heat") ? "ready" : "h1");
      }, sugar() {
        K.show("sugar");
        s = SUGAR.start;
        act = 0;
        left = SEC;
        good = tot = 0;
        live = false;
        evs = MEAL.map((e) => [...e]);
        evL = "";
        evK = "";
        evT = 0;
        c.go("s1");
      }, kidney() {
        K.show("kidney");
        n = bad = 0;
        left = SEC;
        wet = 0;
        blad = 0.08;
        dark = 0.5;
        cur = null;
        its.forEach((q) => {
          q.on = false;
          q.g.visible = false;
        });
        nextT = 0;
        c.go("k1");
      } },
      phases: {
        h1: { step: 1, hint: "You run through the desert, then you stand in the snow. How much does the warmth inside your body change?", buttons: [["Hardly at all", c.bet("q1", 1, "ready")], ["About 10 degrees", c.bet("q1", 0, "ready")], ["About 50 degrees", c.bet("q1", 0, "ready")]] },
        ready: { step: 1, hint: "Hardly at all, but that is hard work! You are the control room now. Keep the red column inside the green range.", buttons: [["Start", () => {
          live = true;
          c.go("play");
        }, true]] },
        play: { step: 2, hint: () => `${PLACES[order[pi]].name}! ${b > HI ? "Too hot!" : b < LO ? "Too cold!" : "Good, in the green."}`, buttons: () => [["Sweat", () => flip("sweat"), !!acts.sweat], ["Shiver", () => flip("shiver"), !!acts.shiver], ["Jacket", () => flip("coat"), !!acts.coat]], stuck: "Blue means on. Switch off what you do not need." },
        s1: { step: 1, hint: "You eat a bag of sweets. What would happen to the sugar in your blood without any control?", buttons: [["It would shoot up", c.bet("q1", 1, "s2")], ["Nothing", c.bet("q1", 0, "s2")], ["It would go down", c.bet("q1", 0, "s2")]] },
        s2: { step: 1, hint: "Right: up, and later far down. You have two keys. The yellow one, insulin, locks sugar into the liver. The blue one, glucagon, brings it back.", buttons: [["Start", () => {
          live = true;
          c.go("splay");
        }, true]] },
        splay: { step: 2, items: ["ins", "glu"], next: () => null, hint: () => s > SUGAR.hi ? "Too much sugar in the blood!" : s < SUGAR.lo ? "Too little sugar: you feel weak!" : "Good, in the green.", buttons: () => [["Insulin", () => turn(1), act === 1], ["Glucagon", () => turn(-1), act === -1]], stuck: "Sugar too high: insulin. Too low: glucagon." },
        k1: { step: 1, hint: "Your kidneys take water and small parts out of the blood, clean them, and give most of it back. How many litres a day?", buttons: [["About 2", c.bet("q1", 0, "k2")], ["About 20", c.bet("q1", 0, "k2")], ["About 180", c.bet("q1", 1, "k2")]] },
        k2: { step: 1, hint: `About ${FILTER.filtrate} litres, a full bathtub! Only ${FILTER.urine} litres go out. Now you sort: sugar stays, urea goes out. Water depends on how much you drank.`, buttons: [["Start", () => {
          live = true;
          c.go("kplay");
        }, true]] },
        kplay: { step: 2, items: [], next: () => null, hint: () => wet ? "You drank a lot! Let the water out." : "You are thirsty. Keep the water!", buttons: () => [["Keep", () => sort(1)], ["Out", () => sort(0)]], stuck: "Sugar: keep. Brown lumps: out. Water: look at the sign." },
        done: {}
      },
      targets: () => [],
      onDrop() {
      },
      onTap(i) {
        turn(i.key === "ins" ? 1 : -1);
      },
      layout: (q) => K.layout(q),
      tick(f, t, p) {
        X.tick(f, t);
        let lk = K.look(0, 3);
        const sec = () => {
          left -= f;
          if (Math.ceil(left) !== S.sec) {
            S.sec = Math.ceil(left);
            c.refresh();
          }
        };
        if (K.now === "heat") {
          const P = PLACES[order[pi]];
          if (p === "play") {
            sec();
            tot += f;
            const was = b;
            b = warm(b, P, acts, f * 0.82);
            const in_ = b >= LO && b <= HI;
            if (in_) good += f;
            if ((was >= LO && was <= HI) !== in_) {
              c.refresh();
              if (!in_) c.sound.pop(200, 0.15, 0.8);
              else c.sound.note(660, 0.07, 1);
            }
            const q = Math.min(4, Math.floor((SEC - left) / 9));
            if (q !== pi) {
              pi = q;
              c.refresh();
              c.sound.note(392, 0.1, 1.4);
            }
            if (left <= 0) {
              live = false;
              endScore("heat");
            }
          }
          wea.set(order[pi] ?? 0, damp(4, f));
          rh.set((b - 34) / 6);
          hl.say(`${b.toFixed(1)} °C`);
          pl.say(P.name);
          pl.visible = p === "play";
          tm.visible = p === "play";
          tm.say(`${Math.max(0, Math.ceil(left))} s`);
          const hot = clamp2((b - 37) / 2, -1, 1), sk = man.userData.skin.uniforms.c.value;
          sk.set("#e2a878").lerp(hot > 0 ? C1 : C2, Math.abs(hot) * 0.75);
          man.position.x = TX + (acts.shiver && p === "play" ? Math.sin(t * 42) * 0.035 : 0);
          coatK = clamp2(coatK + (acts.coat ? f * 4 : -f * 5), 0, 1);
          coat.visible = coatK > 0.02;
          coat.scale.setScalar(Math.max(1e-3, 0.8 + 0.2 * ease2(coatK)));
          man.userData.mouth(P.work && p === "play" ? 0.5 + 0.5 * Math.sin(t * 7) : 0.25);
          man.position.y = 0.05 + (P.work && p === "play" ? Math.abs(Math.sin(t * 6)) * 0.08 : 0);
          for (let i = 0; i < 26; i++) {
            const w = (t * 0.3 + i * 0.0385 * 3) % 1;
            if (!acts.sweat || p !== "play") {
              drops.off(i);
              continue;
            }
            const h = i % 13, x = (h / 12 - 0.5) * 1.15, y0 = 5.35 - Math.abs(x) * 0.35;
            drops.set(i, TX + x, y0 - w * 2.6, 0.86, Math.sin(w * 3.14) * 1.4, "#6cc4f5");
          }
          drops.done?.();
          lk = K.look(TX, 3.4);
        }
        if (K.now === "sugar") {
          if (p === "splay") {
            sec();
            tot += f;
            const T_ = SEC - left;
            for (const e of evs) if (!e.on && T_ >= e[0]) {
              e.on = true;
              e.u = 0;
              evL = e[2];
              evK = e[1];
              evT = 3;
              c.sound.note(e[3] > 0 ? 523 : 330, 0.1, 1.4);
            }
            let r = -1.3;
            for (const e of evs) if (e.on && e.u < e[4]) {
              e.u += f;
              r += e[3] / e[4];
            }
            r += act === 1 ? -11 : act === -1 ? 11 : 0;
            const was = s;
            s = clamp2(s + r * f, 30, 260);
            const in_ = s >= SUGAR.lo && s <= SUGAR.hi;
            if (in_) good += f;
            if ((was >= SUGAR.lo && was <= SUGAR.hi) !== in_) {
              c.refresh();
              in_ ? c.sound.note(660, 0.07, 1) : c.sound.pop(200, 0.15, 0.8);
            }
            if (left <= 0) {
              live = false;
              act = 0;
              endScore("sugar");
            }
          }
          evT = Math.max(0, evT - f);
          const pre = p === "s1" ? "sweets" : "";
          for (const k in food) {
            const on = pre === k || evT > 0 && evK === k, g = food[k];
            g.visible = on;
            const e = pre ? 0 : ease2(clamp2((1.6 - (evT - 1.4)) / 1.6, 0, 1));
            g.position.set(-4.7, mix2(4.9, 1.6, e) * (pre ? 0 : 1) + (pre ? 1 : 0), 0.8);
            g.scale.setScalar(1.35 * (evT && evT < 0.5 ? evT * 2 : 1));
          }
          ev.visible = evT > 0;
          ev.say(evL || " ");
          rs.set(s / 280);
          sl.say(`${Math.round(s)} mg`);
          ts.visible = p === "splay";
          ts.say(`${Math.max(0, Math.ceil(left))} s`);
          const N = Math.round(s / 5);
          for (let i = 0; i < 64; i++) {
            if (i < N) {
              const q = (t * 0.075 + i * 0.618) % 1;
              ves.cv.getPointAt(clamp2(q * 0.98 + 0.01, 0, 1), P0);
              const a = i * 2.4;
              sg.set(i, P0.x, P0.y + Math.sin(a) * 0.42, 0.1 + Math.cos(a) * 0.4, clamp2(Math.min(q, 1 - q) * 14, 0, 1), "#f2f8ff", Q2.setFromEuler(EU.set(0.3, 0.4, t * 0.4 + i)));
            } else if (act && i >= 52) {
              const w = (t * 0.8 + i / 12) % 1, y = act === 1 ? mix2(3.5, 1.8, w) : mix2(1.8, 3.5, w);
              sg.set(i, -1.5 + Math.sin(i * 4) * 0.8, y, 0.85, Math.sin(w * 3.14), "#f2f8ff");
            } else sg.off(i);
          }
          sg.done?.();
          ki.forEach((g, i) => {
            const on = act === (i ? -1 : 1), it = kit_[i];
            K.at(it, i ? 1.9 : -4, 0.62 + (on ? 0.25 + Math.sin(t * 6) * 0.06 : 0), 1.2);
            g.rotation.y = on ? t * 3 : Math.sin(t + i) * 0.3;
            g.scale.setScalar(K.sc * (on ? 1.7 : 1.35));
          });
          liv.scale.setScalar(1.5 * (1 + (act ? 0.03 * Math.sin(t * 6) : 0)));
          lk = K.look(-1, 3);
        }
        if (K.now === "kidney") {
          if (p === "kplay") {
            sec();
            const T_ = SEC - left, w = Math.floor(T_ / 9) % 2;
            if (w !== wet) {
              wet = w;
              c.sound.note(wet ? 523 : 392, 0.1, 1.4);
              c.refresh();
            }
            if (left <= 0) {
              live = false;
              its.forEach((q) => {
                q.on = false;
              });
              c.addRun({ k: "kidney", n });
              c.win({ kidney: 1, n, bad });
            }
            const sp = 0.34 + T_ * 75e-4;
            nextT -= f;
            if (nextT <= 0 && its.filter((q) => q.on && q.d == null).length < 3) {
              spawn();
              nextT = 1 / sp * 0.52;
            }
            for (const q of its) if (q.on) {
              if (q.d == null) {
                const ahead = its.filter((o) => o.on && o.d == null && o.u > q.u).reduce((a, o) => Math.min(a, o.u), 9);
                q.u = Math.min(q.u + f * sp, ahead - 0.22, 1);
                q.w = q.u >= 0.99 ? (q.w || 0) + f : 0;
                if (q.w > 2.6 / (1 + T_ * 0.02)) {
                  q.w = 0;
                  cur = q;
                  sort(q.kind === "sugar" ? 0 : q.kind === "urea" ? 1 : wet ? 1 : 0);
                }
              } else {
                q.t += f;
                if (q.t > 0.9) q.on = false;
              }
            }
            cur = its.filter((q) => q.on && q.d == null).sort((a, b_) => b_.u - a.u)[0] || null;
          }
          for (const q of its) {
            q.g.visible = q.on;
            if (!q.on) continue;
            if (q.d == null) {
              pipe.cv.getPointAt(clamp2(q.u, 0, 1), P0);
              q.g.position.set(P0.x, P0.y + Math.sin(t * 3 + q.u * 9) * 0.05, 0.75);
              q.g.scale.setScalar(q === cur ? 1.25 + 0.08 * Math.sin(t * 7) : 0.95);
            } else {
              const e = ease2(clamp2(q.t / 0.8, 0, 1));
              q.d ? q.g.position.set(mix2(GATE, 3.9, e), 3.5 + Math.sin(e * 1.8) * 1.05, 0.6) : q.g.position.set(GATE + Math.sin(e * 3) * 0.05, mix2(3.3, 0.6, e * e), 0.7);
              q.g.scale.setScalar(1.15 * (1 - e * 0.5));
            }
            q.g.rotation.z = Math.sin(t * 1.5 + q.u * 7) * 0.2;
          }
          bla.set(blad, dark);
          rl.visible = p === "kplay";
          rl.say(wet ? "You drank a lot" : "You are thirsty");
          nm.visible = !!cur && p === "kplay";
          if (cur) nm.say(KIND[cur.kind][0]);
          tk.visible = p === "kplay";
          tk.say(`${Math.max(0, Math.ceil(left))} s`);
          keepL.say("Keep");
          outL.say("Out");
          lk = K.look(-1, 3);
        }
        void live;
        void first;
        void rg;
        void pop;
        K.dim(f, 0.05);
        return { look: p === "done" ? null : lk, wow: 0 };
      },
      over: (r) => r.kidney ? `${r.n} sorted right!` : r.n > 89 ? `${r.n}% in the green. The body could not do it better!` : `${r.n}% of the time in the green.`,
      after: (r) => r.heat ? [["Again", "heat"], ["Sugar keys", "sugar"], ["Keep or out", "kidney"]] : r.sugar ? [["Again", "sugar"], ["Keep or out", "kidney"]] : [["Again", "kidney"], ["37 degrees", "heat"]],
      next: [["Sugar keys", "Two keys, one bag of sweets", "sugar", "sugar"], ["Keep or out", "Be a kidney for 45 seconds", "kidney", "kidney"], ["How does it work?", "The control room of your body", "film"]],
      card: (r) => r.kidney ? { n: r.n, unit: "", label: `sorted in ${SEC} seconds`, say: ((q) => r.n >= (q ?? 0) ? "The best in this class!" : `The best in this class: ${q}.`)(c.best("kidney")), bars: [["Taken out of the blood", FILTER.filtrate, "#d8323a"], ["Out as urine", FILTER.urine, "#e0a01e"]].map(([name, v, fill], i) => ({ name, v, text: `${v} litres a day`, fill, main: !i })), ask: ASK[2] } : { n: r.n, unit: "%", label: "of the time in the green", say: ((q) => r.n >= (q ?? 0) ? "The best in this class!" : `The best in this class: ${q}%.`)(c.best(r.heat ? "heat" : "sugar")), bars: [["You", r.n, "#2f86de"], ["A healthy body", 99, "#4fa62a"]].map(([name, v, fill], i) => ({ name, v, text: `${v}%`, fill, main: !i })), ask: ASK[r.heat ? 0 : 1] },
      stats: () => K.now === "heat" ? [[`${b.toFixed(1)} °C`, "inside"], [`${tot ? score() : 0}%`, "in the green"], [S.phase === "play" ? `${PLACES[order[pi]].T} °C`.replace("-", "−") : "–", "outside"]] : K.now === "sugar" ? [[`${Math.round(s)} mg`, "sugar in 100 ml"], [`${tot ? score() : 0}%`, "in the green"], [act === 1 ? "Insulin" : act === -1 ? "Glucagon" : "–", "key"]] : [[String(n), "right"], [String(bad), "mistakes"], [S.phase === "kplay" ? `${Math.max(0, Math.ceil(left))} s` : "–", "time"]],
      chartEmpty: "Every finished round ends up here.",
      row: (r) => r.k === "heat" ? ["37 degrees", `${r.n}%`, r.n, "#d8432f"] : r.k === "sugar" ? ["Sugar keys", `${r.n}%`, r.n, "#e0a01e"] : ["Keep or out", String(r.n), r.n * 4, "#2f86de"],
      debug: { flip, turn, sort, bot() {
        if (S.phase === "play") {
          const P = PLACES[order[pi]], w = { sweat: 0, shiver: 0, coat: 0 };
          if (P.id === "snow") {
            w.coat = 1;
            if (b < 36.6) w.shiver = 1;
          } else if (b > 37.3) w.sweat = 1;
          for (const k in w) if (acts[k] !== w[k]) flip(k);
        }
        if (S.phase === "splay") {
          const a = s > 125 ? 1 : s < 82 ? -1 : 0;
          if (a !== act) turn(a || act);
        }
        if (S.phase === "kplay" && cur && cur.d == null && cur.u > 0.4) sort(cur.kind === "sugar" ? 1 : cur.kind === "urea" ? 0 : wet ? 0 : 1);
      }, info: () => [S.phase, b, s, n, bad] }
    };
  }
});
var P0 = V2();
var Q2 = new T2.Quaternion();
var EU = new T2.Euler();
var C1 = new T2.Color("#e8593a");
var C2 = new T2.Color("#9db4d8");
export {
  steady_lab_default as default
};
