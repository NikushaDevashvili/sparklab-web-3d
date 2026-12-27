// app/labs/foam-lab.js
import * as T2 from "three";
import { V, clamp as clamp2, mix, damp, store } from "../core/util.js";
import { mesh, paint, liquid, turned, vessel, column, makeReagentBottle, makeSqueezeBottle, makeDropper, makeBeaker, makeTray, makeSponge, makeRuler, makeFlag, makeGoggles, print, write } from "../core/kit.js";
import { createHands } from "../core/hands.js";
import { foamSkin, puffs, flecks } from "../core/fx.js";
import { Foam } from "../core/foam.js";
import { sound as sound2 } from "../core/sound.js";
import { peroxide, water } from "../core/molecules.js";

// app/core/bubbles.js
import * as T from "three";
import { clamp, calm } from "../core/util.js";
import { LUM, ROOM } from "../core/stage.js";
import { useRoomTexture } from "../core/kit.js";
import { sound } from "../core/sound.js";
function createBubbles(parent, stage, max = 44) {
  const g = new T.PlaneGeometry(2, 2), a = new T.InstancedBufferAttribute(new Float32Array(max * 3), 3).setUsage(T.DynamicDrawUsage);
  g.setAttribute("inf", a);
  const m = new T.InstancedMesh(g, new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { room: useRoomTexture(), lum: LUM, lampc: { value: new T.Vector3() } },
    vertexShader: "attribute vec3 inf;varying vec2 p;varying vec3 i,w,rx,uy;void main(){p=position.xy;i=inf;vec4 c=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float s=length(instanceMatrix[0].xyz);c.xy+=position.xy*s;w=vec3(0.);rx=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);uy=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);gl_Position=projectionMatrix*c;}",
    fragmentShader: `varying vec2 p;varying vec3 i,w,rx,uy;${ROOM}
    void main(){float r=length(p);if(i.y>0.){/* popping: a ring of fine drops */float k=i.y,an=atan(p.y,p.x);float ring=smoothstep(.10,.0,abs(r-.62-.34*k))*step(.35,fract(an*2.55+i.x*3.));float o=ring*(1.-k);gl_FragColor=vec4(vec3(1.)*o,o);return;}
      if(r>1.)discard;float z=sqrt(1.-r*r);vec3 f=normalize(cross(rx,uy)),n=rx*p.x+uy*p.y+f*z;float fr=pow(1.-z,2.2);
      float th=1.1+i.x*.8+p.y*.55+sin(p.x*2.+i.z*1.3+i.x*9.)*.22+sin(p.y*2.6-i.z)*.14;vec3 film=.5+.5*cos(6.283*(th*vec3(1.,1.22,1.48)*(.45+.55*z)+vec3(0.,.33,.62)));
      vec3 rf=reflect(-f,n);vec3 c=film*lum*(.03+.62*fr)+roomAt(rf,3.)*(.012+.10*fr)+panes(rf,.05)*lum*.8+panes(vec3(-rf.x,-rf.y,rf.z),.10)*lum*.16;float al=.03+.26*fr;float edge=smoothstep(1.,.90,r);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*edge,al*edge);}`
  }), max);
  m.frustumCulled = false;
  m.userData.fit = false;
  m.renderOrder = 12;
  m.visible = false;
  parent.add(m);
  const B = Array.from({ length: max }, () => ({ s: 0 })), M = new T.Matrix4(), v = new T.Vector3();
  let n0 = 0, time = 0, run = 0, last = 0;
  const pop = (b) => {
    if (b.pop) return;
    b.pop = 1e-3;
    if (time - last > 1.4) run = 0;
    last = time;
    const S = [0, 2, 4, 7, 9];
    sound.note(659 * 2 ** ((S[run % 5] + 12 * Math.min(1, run / 5 | 0)) / 12), 0.07, 0.35);
    sound.pop(1500, 0.06, 0.5);
    run++;
  };
  return {
    mesh: m,
    get count() {
      return B.filter((b) => b.s && !b.pop).length;
    },
    clear() {
      for (const b of B) b.s = 0;
      m.visible = false;
    },
    blow(x, y, z, n = 1, speed = 1, size = 0.16) {
      if (calm) n = Math.min(n, 3);
      for (let i = 0; i < n; i++) {
        const an = Math.random() * 6.283, q = Math.random() ** 0.5, b = B[n0++ % max];
        Object.assign(b, { s: size * (0.45 + 1.1 * Math.random() ** 2), g: 0, x: x + Math.cos(an) * 0.25 * q, y, z: z + Math.sin(an) * 0.25 * q, vx: Math.cos(an) * speed * (0.3 + 0.8 * Math.random()), vy: speed * (0.6 + Math.random()), vz: Math.sin(an) * speed * 0.5, l: 5 + Math.random() * 7, h: Math.random(), pop: 0 });
      }
    },
    popAt(px, py) {
      let best = null, d0 = 1;
      for (const b of B) {
        if (!b.s || b.pop) continue;
        const [X, Y] = stage.toPixels(v.set(b.x, b.y, b.z)), [X2] = stage.toPixels(v.set(b.x + b.s, b.y, b.z)), d = Math.hypot(px - X, py - Y) / (Math.abs(X2 - X) + 14);
        if (d < d0) {
          d0 = d;
          best = b;
        }
      }
      if (best) pop(best);
      return !!best;
    },
    tick(dt) {
      time += dt;
      let any = false;
      for (let i = 0; i < max; i++) {
        const b = B[i];
        if (!b.s) {
          M.makeScale(0, 0, 0);
          m.setMatrixAt(i, M);
          continue;
        }
        any = true;
        if (b.pop) {
          b.pop += dt * 4.5;
          if (b.pop >= 1) b.s = 0;
        } else {
          b.l -= dt;
          b.g = Math.min(1, b.g + dt * 2.6);
          const dr = Math.exp(-1.25 * dt);
          b.vx = b.vx * dr + (Math.sin(time * 0.7 + b.h * 20) * 0.22 + 0.1) * dt;
          b.vz = b.vz * dr + Math.cos(time * 0.6 + b.h * 31) * 0.16 * dt;
          b.vy = b.vy * dr + (0.2 - 0.9 * b.s) * dt * 1.6;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.z += b.vz * dt;
          if (b.l < 0 || b.y < b.s + 0.05 || b.y > 9.5) {
            b.pop = 1e-3;
          }
        }
        const w = 1 + Math.sin(time * 3.1 + b.h * 40) * 0.02, k = b.s * (b.pop ? 1 + b.pop * 0.5 : 1 - (1 - b.g) ** 3);
        M.makeScale(k * w, k * w, k).setPosition(b.x, b.y, b.z);
        m.setMatrixAt(i, M);
        a.setXYZ(i, b.h, clamp(b.pop, 0, 1), time + b.h * 10);
      }
      m.visible = any;
      if (any) {
        m.instanceMatrix.needsUpdate = true;
        a.needsUpdate = true;
      }
    }
  };
}

// app/labs/foam-lab.js
import { plan, gone, molar } from "./foam-chem.js";
import { createMoon, createGiant } from "../core/wild.js";
import { makePull } from "../core/grips.js";
import { label } from "../core/rice.js";
var VES = {
  cyl: vessel({ name: "Tall cylinder", top: 4.3, foot: 0.32, footR: 0.74, out: [[0, 0.1], [0.74, 0.1, 0.05], [0.76, 0.2, 0.06], [0.62, 0.27, 0.1], [0.38, 0.34, 0.1], [0.345, 0.5, 0.1]], inn: [[0.3, 0.4], [0.3, 4.16], [0.36, 4.3]] }),
  flask: vessel({ name: "Flask", top: 2.6, out: [[0, 0.1], [0.86, 0.1, 0.12]], inn: [[0.78, 0.18], [0.83, 0.3], [0.8, 0.44], [0.27, 1.92], [0.22, 2.08], [0.22, 2.46], [0.28, 2.6]] }),
  bottle: vessel({ name: "Narrow bottle", top: 3.1, out: [[0, 0.1], [0.6, 0.1, 0.1]], inn: [[0.52, 0.18], [0.56, 0.3], [0.56, 1.62], [0.5, 1.92], [0.22, 2.44], [0.15, 2.66], [0.15, 2.98], [0.19, 3.1]] })
};
var DYES = { red: "#e01327", orange: "#ff7a00", green: "#0c9a52", blue: "#0f4fe0", purple: "#7a22c9" };
var film = (() => {
  const A0 = peroxide(-9, 2.4), A1 = peroxide(-2.25, 0.5), w1 = water(-3.4, 1.5), w1b = water(-9.5, 3.6), B0 = peroxide(3.5, 9, Math.PI), B1 = peroxide(-1, 3, Math.PI), w2 = water(-2.4, 1.6), w2b = water(-9, -2.6), hold = [-1.55, 0.55, 0], I = [0, 0, 0];
  return {
    atoms: ["O", "O", "H", "H", "O", "O", "H", "H", "I"],
    bubble: [4, 5, 7.8],
    keys: [[0, [...A0, ...B0, I]], [2.8, [...A1, ...B0, I]], [4.6, [w1.o, hold, ...w1.h, ...B0, I]], [6.6, [w1b.o, hold, ...w1b.h, ...B1, I]], [8.6, [w1b.o, w2.o, ...w1b.h, [0.9, 3.1, 0], [1.75, 3.1, 0], w2.h[1], w2.h[0], I]], [12, [w1b.o, w2b.o, ...w1b.h, [2.6, 9, 0], [3.45, 9, 0], w2b.h[1], w2b.h[0], I]]],
    bonds: [[0, 1, 0, 3], [0, 2, 0, 99], [1, 3, 0, 3.2], [0, 3, 4, 99], [1, 8, 3.6, 7.1], [4, 5, 0, 7.6], [4, 5, 7.6, 99, 2], [4, 6, 0, 7], [5, 7, 0, 7], [1, 6, 7.7, 99], [1, 7, 7.7, 99]],
    captions: [[0, "Peroxide is two oxygens and two hydrogens: H₂O₂. It drifts towards the purple catalyst.", void 0, [0, 1, 2, 3]], [2.8, "The catalyst grabs one oxygen. What is left is plain water, H₂O.", void 0, [1, 8]], [4.9, "Here comes a second peroxide.", void 0, [4, 5, 6, 7]], [6.9, "It hands over its hydrogens, so more water forms. Two oxygens leave as a gas, O₂.", void 0, [4, 5]], [9.3, "The catalyst is free again and has not changed. It can start over, thousands of times.", void 0, [8]]]
  };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>Hydrogen peroxide slowly falls apart into water and oxygen by itself. A catalyst makes that happen in seconds and is not used up, and soap traps the oxygen as foam.</p></div>
<div><h3>Three rounds to try</h3><ul><li><b>Does strength matter?</b> Run the 30% bottle, then the 3% bottle, with everything else the same.</li><li><b>What does the soap do?</b> Leave the soap out. The oxygen is still made, but where does it go?</li><li><b>Does the opening matter?</b> Use the same recipe in the narrow bottle.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Which one thing did we change? What stayed the same?</li><li>Where did the oxygen come from? Count the atoms in “How it works”.</li><li>Is the catalyst still there at the end? How could we check?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Strong peroxide (30%) burns skin and is for a trained adult to demonstrate, with goggles, gloves and distance. The foam comes out hot and can still hold peroxide, so nobody touches it: the sponge is only for this screen. Never cover or cork the container. For students, use 3% peroxide with yeast, and follow your school’s safety rules.</p></div>
<div><h3>Where it fits</h3><p>Grades 6 to 8 chemical reactions (NGSS MS-PS1-5, atoms are conserved, and MS-PS1-6, reactions that release energy). It pairs with <a href="https://www.acs.org/content/dam/acsorg/msc/downloads/chapter-6/lesson-5/ch6-l5-activity-sheet.pdf">Lesson 6.5 of the American Chemical Society’s Middle School Chemistry</a>. The real demonstration is described by the <a href="https://uwaterloo.ca/centre-advanced-science-education/news/sharing-chemistry-community-elephants-toothpaste">University of Waterloo</a> and the <a href="https://edu.rsc.org/download?ac=134030">Royal Society of Chemistry</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>Oxygen is calculated from the amount and strength of peroxide you pour, and temperature from the heat the reaction gives out. Foam height comes from a simplified foam simulation, so use it to compare runs, not to predict a real bench. Yeast and iodide speeds are estimates.</p></div>
<div><h3>The impossible half</h3><p>After a run, pull the foam open with the round handle. It has its own notes for the teacher. More places are behind “More impossible places”. Ask for a guess before each one.</p><ul><li><b>Inside the foam:</b> pupils take the molecules apart by hand and see what a catalyst really does.</li><li><b>Turn the world:</b> gravity and time in your hand.</li><li><b>On the Moon:</b> only the weak gravity is real. There is no air there, so real bubbles would burst at once.</li><li><b>As big as a house:</b> ten times taller, wider and deeper is 10 × 10 × 10, so it holds a thousand times more. We count 160 litres to a bathtub.</li></ul></div>`;
var ASK = {
  learned: ["Peroxide falls apart into water and oxygen.", "A catalyst makes it fast and is not used up.", "Soap traps the oxygen as foam."],
  dry: { q: "No soap, no foam. Where did the oxygen go?", right: "Into the air", wrong: ["It was never made", "It is still in the water"], why: "The gas bubbled out and flew away. Only soap can hold it in bubbles." },
  list: [
    { q: "What is inside every bubble of the foam?", right: "Oxygen", wrong: ["Soap", "Smoke"], why: "The peroxide let go of its oxygen, and the soap caught it." },
    { q: "Where is the catalyst now?", right: "Still in there, unchanged", wrong: ["It is used up", "It turned into foam"], why: "A catalyst helps, but it is not used up. It could do it all again." },
    { q: "The foam steams. Why?", right: "The reaction makes heat", wrong: ["The soap is burning", "The glass was hot"], why: "When peroxide falls apart, it gives out heat. That is why nobody touches the real foam." }
  ]
};
var foam_lab_default = {
  id: "foam",
  title: "Elephant toothpaste",
  blurb: "Make a foam eruption. How high can you get it?",
  topic: "Catalysts",
  thumb: "assets/foam.jpg",
  mood: true,
  notes,
  film,
  places: [{ id: "moon", title: "On the Moon", blurb: "Everything weighs six times less", thumb: "assets/moon.jpg", make: createMoon }, { id: "giant", title: "As big as a house", blurb: "A thousand times more foam", thumb: "assets/giant.jpg", make: createGiant }],
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "mix", ves: "cyl", ml: 0, mol: 0, soap: 0, dyes: [], cat: null, guessed: false, plain: false, painted: false, again: false, change: null, got: false, joy: 0 };
    let last = null;
    let P = null, rt = 0, made = 0, peak = 0, still = 0, shrink = 0, dirty = false, n0 = 0, verdict = "", stats = null, speed = 1, lastP = "p30";
    let guess = clamp2(store.get("guess", 50), 0, 115), runs = store.get("runs", []), cleared = null;
    if (!Array.isArray(runs)) runs = [];
    const ves = () => VES[S.ves], tint = new T2.Color();
    group.add(makeTray());
    const ruler = makeRuler();
    ruler.userData.fit = 7.5;
    group.add(ruler);
    const glassG = new T2.Group(), drips = new T2.Group();
    group.add(glassG);
    glassG.add(drips);
    const juice = liquid("#bfe3ff", 0.03), liq = column(juice, ves, glassG), suds = column(paint("#fbf4e2", { roughness: 0.5, clearcoat: 0.5 }), ves, glassG), skin = foamSkin(), inner = column(skin, ves, glassG);
    inner.castShadow = true;
    const foam = Foam(T2);
    Object.assign(foam.tray, { x: 3.05, z: 2.35, floor: 0.05, rim: 0.4 });
    const foamMesh = new T2.Mesh(foam.geo, skin);
    foamMesh.castShadow = foamMesh.receiveShadow = true;
    foamMesh.frustumCulled = false;
    foamMesh.userData.fit = false;
    group.add(foamMesh);
    const steam = puffs(group, stage), spray = flecks(group), bubbles = createBubbles(group, stage), best = mesh(new T2.BoxGeometry(1.02, 0.09, 0.3), new T2.MeshStandardMaterial({ color: "#ffc93d", emissive: "#ffb000", emissiveIntensity: 0.7, roughness: 0.3 }), 0, 0, 0, group);
    best.visible = false;
    best.userData.fit = false;
    const glow = new T2.Mesh(new T2.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T2.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0, blending: T2.AdditiveBlending, map: print(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
      r.addColorStop(0, "#ffdca0");
      r.addColorStop(0.55, "#ffc37a70");
      r.addColorStop(1, "#ffb86000");
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    }) }));
    glow.userData.fit = false;
    glow.renderOrder = 1;
    group.add(glow);
    const target = { x: 0, z: 0, get top() {
      return ves().top;
    }, bottom: () => ves().level(Math.max(4e-3, S.ml / 1e3)) };
    const refuse = (it) => {
      if (S.phase === "done") return "Clean up first: wipe the foam with the sponge.";
      if (S.phase !== "mix") return "Wait for the reaction to finish.";
      if (it.type === "perox" && S.ml >= 99) return "That’s 100 mL, enough for one run.";
      if (it.type === "soap" && S.soap) return "There’s already soap in there.";
      if (it.type === "dye") {
        if (S.dyes.length > 2) return "Three colours is the most that fits.";
        if (S.dyes.includes(it.col)) return "That colour is already in.";
        if (!S.soap) return "Add soap first, so there is foam to colour.";
      }
      if (it.type === "cat" && S.ml < 20) return "Pour in some peroxide first.";
      return "";
    };
    const levels = () => {
      const y = ves().level(S.ml / 1e3);
      liq.set(ves().y0, S.ml ? y : ves().y0);
      suds.set(y, S.soap ? ves().level(S.ml / 1e3 + 0.03 * S.soap) : y, 0.015);
    };
    function addDrips() {
      drips.clear();
      const N = S.dyes.length, reps = N === 1 ? 4 : N === 2 ? 3 : 2;
      S.dyes.forEach((c, i) => {
        for (let r = 0; r < reps; r++) {
          const an = (i + r * N + 0.39) / (N === 1 ? 4 : 6) * 6.2832, pts = [];
          for (let k = 0; k <= 16; k++) {
            const y = mix(ves().top - 0.04, ves().level(S.ml / 1e3 + 0.012), k / 16), q = ves().rIn(y) * 0.955;
            pts.push(V(Math.cos(an) * q, y, Math.sin(an) * q));
          }
          const m = mesh(new T2.TubeGeometry(new T2.CatmullRomCurve3(pts), 40, 0.036, 8), paint(c, { roughness: 0.1, clearcoat: 1 }), 0, 0, 0, drips), last2 = i === N - 1;
          m.castShadow = false;
          m.userData.u = last2 ? 0 : 1;
          m.geometry.setDrawRange(0, last2 ? 0 : Infinity);
        }
      });
      skin.stripes(S.dyes);
    }
    function flow(it, tg, dt) {
      it.time += dt;
      if (it.type === "perox") {
        const d = Math.min(100 - S.ml, dt * 62);
        S.ml += d;
        S.mol += d / 1e3 * molar(it.pc);
        lastP = it.key;
        levels();
        if (S.ml > 99.5) {
          S.ml = 100;
          if (S.again && S.change === "pc") same();
          levels();
          refresh();
          return true;
        }
      }
      if (it.type === "soap") {
        S.soap = Math.min(1, S.soap + dt / 1.1);
        levels();
        if (S.soap >= 1) {
          refresh();
          return true;
        }
      }
      if (it.type === "dye") {
        if (!S.dyes.includes(it.col)) {
          S.dyes.push(it.col);
          addDrips();
        }
        let u = 1;
        for (const m of drips.children) if (m.userData.u < 1) {
          m.userData.u = Math.min(1, m.userData.u + dt / 1.1);
          m.geometry.setDrawRange(0, Math.floor(m.userData.u * 40) * 48);
          u = Math.min(u, m.userData.u);
        }
        if (u >= 1) {
          if (S.dyes.length > 2) S.painted = true;
          refresh();
          return true;
        }
      }
      if (it.type === "cat") {
        const u = it.model.userData;
        u.liquid.visible = it.time < 0.55;
        if (u.froth) u.froth.visible = it.time < 0.3;
        if (it.time > 0.4 && S.phase === "mix") {
          S.cat = it.key;
          start();
        }
        if (it.time > 0.9) return true;
      }
      return false;
    }
    const stepNow = () => !elephant.goggles ? "goggles" : S.again && !S.change ? "change" : S.change === "ves" && !S.got ? "ves" : S.ml < 95 ? "pour" : S.soap < 1 && !S.plain ? "soap" : S.soap && !S.painted ? "colour" : !S.guessed ? "flag" : "cat";
    const free = () => ["red", "blue", "orange", "green", "purple"].find((k) => !S.dyes.includes(DYES[k])), other = () => last.cat === "ki" ? "yeast" : "ki";
    const next = () => {
      const k = stepNow();
      return k === "pour" ? S.change === "pc" && lastP === last.p ? last.p === "p30" ? "p3" : "p30" : lastP : k === "colour" ? free() : k === "cat" ? S.change === "cat" ? other() : S.again ? last.cat : "ki" : k === "ves" ? Object.keys(VES).find((v) => v !== S.ves) : k;
    };
    const TABLE = { goggles: () => ["goggles"], change: () => [], ves: () => Object.keys(VES), pour: () => ["p30", "p12", "p3"].filter((k) => S.change !== "pc" || k !== last.p), soap: () => ["soap"], colour: () => Object.keys(DYES), flag: () => ["flag"], cat: () => ["flag", ...S.change === "cat" ? [other()] : S.again ? [last.cat] : ["ki", "yeast"]] };
    let table = "", spot = null;
    function lay(now) {
      const L = [S.ves, ...S.phase === "mix" ? TABLE[stepNow()]() : S.phase === "done" ? ["flag", "sponge", ...S.soap ? ["open"] : []] : S.phase === "react" ? ["flag", ...S.cat && hands.items[S.cat].pos.distanceTo(hands.items[S.cat].home) > 0.3 ? [S.cat] : []] : []], k = L.join();
      if (k === table && !now) return;
      table = k;
      {
        const P2 = L.filter((i) => /^p\d/.test(i));
        if (spot) P2.forEach((i, n) => hands.layout({ [i]: [spot[0] + (n - (P2.length - 1) / 2) * spot[2], spot[1]] }, false));
      }
      hands.only(L, now);
      refresh();
    }
    const same = () => {
      S.ml = 100;
      if (S.change !== "pc") S.mol = last.mol;
      S.soap = S.change === "soap" ? last.soap ? 0 : 1 : last.soap;
      S.plain = !S.soap;
      S.dyes = S.soap ? [...last.dyes.length ? last.dyes : [DYES.red, DYES.blue]] : [];
      S.painted = true;
      addDrips();
      for (const m of drips.children) {
        m.userData.u = 1;
        m.geometry.setDrawRange(0, Infinity);
      }
      levels();
    };
    const change = (k) => {
      S.change = k;
      if (k === "cat" || k === "soap") {
        same();
        S.got = true;
      }
      sound2.pop(520);
      refresh();
    };
    const hands = createHands({ stage, elephant, group, rules: {
      say: (s) => ui.note(s),
      targets: () => [target],
      refuse,
      flow,
      loud: () => S.phase === "react",
      can: (it) => it.gesture ? S.phase === "done" : (S.phase === "mix" || S.phase === "done") && !(it.kind === "slide" && (S.phase !== "mix" || !["flag", "cat"].includes(stepNow()))) && !(it.kind === "swap" && it.key === S.ves),
      onAim: (it, p) => it.gesture?.aim(p),
      onShoot: (it) => it.gesture?.shoot(),
      onSwap: (it) => {
        if (S.phase === "mix") swap(it.key);
        else ui.note(refuse(it));
      },
      onSlide: (it, y) => {
        const g = clamp2(Math.round((y - 0.1) * 2) * 5, 0, 115);
        if (g !== guess) {
          setGuess(g);
          sound2.pop(500 + g * 4, 0.04, 1.1);
        }
      },
      placeSlide: (it) => it.pos.set(ruler.position.x, guess / 10 + 0.1, ruler.position.z + 0.08),
      onWipe: (it, tap) => {
        if (S.phase !== "done") return false;
        if (tap) {
          clean();
          return true;
        }
        const k = foam.wipe(it.pos.x, it.pos.z, 1.15);
        dirty = true;
        if (foam.count < n0 * 0.12 || !n0) {
          hands.cancel();
          clean();
        }
        return k;
      },
      onGoggles: refresh,
      next: () => {
        if (S.phase !== "mix") return null;
        const key = next();
        if (key === "change") return null;
        return { key, to: target, go: key === "flag" ? () => {
          setGuess(60);
          refresh();
        } : null };
      }
    } });
    const big = (m, k) => {
      const u = m.userData;
      m.scale.setScalar(k);
      u.mouth = (u.mouth ?? 1) * k;
      if (u.hit) u.hit = u.hit.map((v) => v * k);
      return m;
    };
    for (const [pc, c] of [[3, "#2f9b57"], [12, "#e8930c"], [30, "#c81a28"]]) hands.add("p" + pc, big(makeReagentBottle({ big: pc + "%", small: "peroxide", color: c, turn: -0.24 }), 1.3), { kind: "pour", type: "perox", pc, name: pc + "% peroxide", stream: { r: 0.07, color: "#dff1ff", dense: 0.12 } });
    hands.add("soap", big(makeSqueezeBottle(), 1.35), { kind: "pour", type: "soap", name: "Dish soap", tilt: 2.5, stream: { r: 0.06, color: "#a6d62e", dense: 0.8 } });
    for (const [k, c] of Object.entries(DYES)) hands.add(k, big(makeDropper(c), 1.45), { kind: "pour", type: "dye", col: c, tilt: 2.7, name: k[0].toUpperCase() + k.slice(1) + " colour", stream: { r: 0.028, color: c, dense: 0.8 } });
    hands.add("ki", big(makeBeaker({ label: "KI", sub: "iodide", color: "#17606c" }), 1.4), { kind: "pour", type: "cat", name: "Potassium iodide", stream: { r: 0.075, color: "#eef6fb", dense: 0.12 } });
    hands.add("yeast", big(makeBeaker({ label: "YEAST", sub: "", color: "#8a5316", fill: "#c99a5c", dense: 0.9, froth: "#e8cf9f" }), 1.4), { kind: "pour", type: "cat", name: "Yeast", stream: { r: 0.075, color: "#c99a5c", dense: 0.8 } });
    for (const k in VES) {
      const m = VES[k].model();
      m.userData = { mouth: VES[k].top, hit: [0.9, VES[k].top + 0.1] };
      if (k === "cyl") {
        const t = print(160, 1024, (g, w, h) => {
          g.clearRect(0, 0, w, h);
          for (let i = 1; i <= 10; i++) {
            const y = h - i * 98;
            g.fillStyle = "#fffdf6";
            g.fillRect(0, y, 66, 7);
            g.fillRect(0, y + 49, 36, 4);
            if (i % 2 === 0) write(g, String(i * 100), 74, y + 20, 46, "#fffdf6");
          }
        }), p = mesh(new T2.CylinderGeometry(0.348, 0.348, 3.62, 24, 1, true, -0.1, 0.9), new T2.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), 0, 2.25, 0, m);
        p.renderOrder = 5;
        p.castShadow = false;
      }
      hands.add(k, m, { kind: "swap", name: VES[k].name });
    }
    hands.add("goggles", big(makeGoggles(), 1.15), { kind: "goggles", name: "Safety goggles" }).hit.scale.z = 0.5;
    hands.add("sponge", makeSponge(), { kind: "wipe", name: "Sponge" });
    const flag = hands.add("flag", makeFlag(), { kind: "slide", name: "Class guess", onAuto: () => nudge(10) });
    flag.hit.position.set(-0.5, 0, 0.1);
    const nudge = (n) => {
      setGuess(clamp2(guess + n, 0, 115));
      sound2.pop(500 + guess * 4, 0.05, 1.1);
      refresh();
    };
    function setGuess(g, touched = true) {
      guess = g;
      if (touched) S.guessed = true;
      flag.model.userData.show("guess", g + " cm");
      store.set("guess", g);
    }
    setGuess(guess, false);
    const lure = label(0.42, 900, 90);
    lure.position.set(2.2, 3.35, 2.7);
    lure.say("Pull the foam open");
    lure.renderOrder = 16;
    lure.userData.fit = false;
    group.add(lure);
    let gape = 0;
    const open = makePull({ hands, sound: sound2, group }, null, group, "open", { name: "Pull the foam open", a: [1.1, 2.4], b: [4.6, 2.4], z: 2.6, size: 1, hit: 0.9, stay: true, drag: 2.6, onMove: (k) => {
      gape = k;
      if (Math.random() < 0.5) bubbles.blow(0, 2.6, 0.8, 1, 1.4, 0.3 + k * 0.5);
    }, onDone: () => {
      location.hash = "inside";
    } });
    let slotA = [0, 0, 0], slotB = [0, 0, 0];
    const placeGlass = (now) => {
      const rest = Object.keys(VES).filter((k) => k !== S.ves);
      hands.layout({ [S.ves]: [0, 0], [rest[0]]: slotA, [rest[1]]: slotB }, now);
    };
    function start() {
      P = plan(S);
      bubbles.clear();
      best.visible = false;
      S.phase = "react";
      rt = made = peak = still = n0 = 0;
      speed = 1;
      foam.clear();
      foam.vessel(ves());
      refresh();
    }
    function fresh() {
      foam.clear();
      foam.skin();
      inner.set(0, 0);
      drips.clear();
      drips.visible = true;
      Object.assign(S, { phase: "mix", ml: 0, mol: 0, soap: 0, dyes: [], cat: null, guessed: false, plain: false, painted: false, change: null, got: false });
      stats = null;
      best.visible = false;
      skin.stripes([]);
      juice.color.set("#bfe3ff");
      levels();
      for (const k of ["ki", "yeast"]) {
        const u = hands.items[k].model.userData;
        u.liquid.visible = true;
        if (u.froth) u.froth.visible = true;
      }
      refresh();
    }
    function swap(k) {
      const c = S.change;
      S.ves = k;
      foam.vessel(ves());
      fresh();
      if (c === "ves") {
        S.change = c;
        S.got = true;
        same();
      }
      placeGlass(false);
      sound2.pop(620);
      refresh();
    }
    function clean() {
      if (S.phase !== "done") return;
      S.phase = "clean";
      shrink = 1;
      sound2.pop(300, 0.1, 2.4);
      refresh();
    }
    function react(dt) {
      const p = gone(rt / P.tau);
      rt += dt;
      const q = gone(rt / P.tau), dv = P.foam * (q - p), w0 = S.ml / 1e3, was = made, G = ves();
      made += dv;
      const tot = w0 + made, over = Math.max(0, tot - G.cap) - Math.max(0, w0 + was - G.cap), rate = dt ? dv / dt : 0, v0 = clamp2(3.5 * Math.sqrt(rate / (Math.PI * G.mouth ** 2)), 1.2, 23), w = clamp2(rate / 1.6, 0, 1);
      foam.step(dt, over, v0);
      dirty = true;
      skin.fizz.value += dt * (1 + 5 * w);
      const y = G.level(w0), lv = G.level(tot);
      liq.set(G.y0, y);
      suds.set(0, 0);
      if (S.soap) {
        inner.set(y, lv, tot < G.cap ? 0.05 : 0, -rt * 0.5);
        if (tot > G.cap * 0.55) drips.visible = false;
      } else juice.color.lerp(tint.set(S.cat === "ki" ? "#e0b050" : "#d8bf92"), dt * 0.5);
      const top = Math.max(foam.top(), S.soap ? lv : y), heat = 20 + (P.hot - 20) * q, gas = P.o2 * (q - p) / (dt || 1);
      peak = Math.max(peak, (top - 0.1) * 10);
      if (S.soap && over > 0) {
        froth += dt * (1.2 + 5 * w);
        if (froth > 1) {
          froth = 0;
          bubbles.blow(0, top - 0.1, 0.3, 1, 0.9 + w, 0.15);
        }
      }
      if (rt < P.tau * 1.1) shake = Math.max(shake, 0.35 + 0.65 * w);
      steam.tick(dt, heat > (S.soap ? 60 : 45) ? clamp2(gas * (S.soap ? 14 : 30), 0, 60) + 3 : 0, 0, S.soap ? Math.min(top, 9) : G.top);
      spray.tick(dt, over > 0 ? clamp2((v0 - 5) * 2, 0, 24) : 0, v0, ["#ffffff", ...S.dyes], 0, G.top);
      sound2.hiss(clamp2(0.02 + gas * 0.13, 0, 0.32), 900 + 1500 * w);
      stats = [[Math.round(S.soap ? peak : 0) + " cm", "foam height"], [Math.round(heat) + " °C", "temperature"], [(P.o2 * q).toFixed(1) + " L", "oxygen made"]];
      still = foam.moving < Math.max(4, foam.count * 0.02) ? still + dt : 0;
      if (rt > P.tau * 5.2 && (still > 0.5 || rt > P.tau * 5.2 + 4)) finish();
      return S.soap ? clamp2(0.45 + w, 0, 1) : w;
    }
    function finish() {
      S.phase = "done";
      S.again = true;
      last = { p: lastP, mol: S.mol, soap: S.soap ? 1 : 0, dyes: [...S.dyes], cat: S.cat };
      sound2.hiss(0, 900);
      n0 = foam.count;
      const prev = runs.at(-1), r = { ves: S.ves, pc: P.pc, cat: S.cat, soap: S.soap ? 1 : 0, ml: Math.round(S.ml / 10) * 10, dyes: S.dyes, h: S.soap ? Math.round(peak) : 0, L: +P.o2.toFixed(1), T: Math.round(P.hot), guess }, off = Math.abs(r.h - guess);
      stats = [[r.h + " cm", "foam height"], [r.T + " °C", "temperature"], [r.L.toFixed(1) + " L", "oxygen made"]];
      verdict = !r.soap ? `No foam at all, yet it made ${r.L} L of oxygen. It just escaped.` : `${r.h} cm! ` + (off <= 5 ? "Amazing guess." : `Your guess was ${off} cm too ${guess > r.h ? "high" : "low"}.`);
      if (prev) {
        const names = { ves: "glass", pc: "peroxide strength", cat: "catalyst", soap: "soap", ml: "amount of peroxide" }, ch = Object.keys(names).filter((k) => prev[k] !== r[k]);
        if (ch.length === 1) verdict += ` You only changed the ${names[ch[0]]}, so that made the difference.`;
        else if (ch.length > 1) verdict += ` You changed ${ch.length} things, so you can’t tell which one did it.`;
      }
      res = { id: ++count, r, prev, cols: S.soap ? S.dyes.length ? S.dyes : ["#e9dfcf"] : [] };
      best.visible = r.h > 5;
      best.position.set(ruler.position.x, r.h / 10 + 0.1, ruler.position.z + 0.06);
      S.joy = 2.5;
      if (r.soap) for (let i = 0; i < 4; i++) setTimeout(() => S.phase === "done" && bubbles.blow(0.4 - i * 0.3, 1.6 + i * 0.5, 0.9, off <= 5 ? 9 : 6, 1.5, 0.24), i * 260);
      runs = [...runs, r].slice(-30);
      cleared = null;
      store.set("runs", runs);
      refresh();
      sound2.pop(520);
      setTimeout(() => sound2.pop(780), 130);
    }
    let shake = 0, froth = 0;
    stage.gl.domElement.addEventListener("pointerdown", (e) => {
      if (!hands.active || hands.held) return;
      const r = stage.gl.domElement.getBoundingClientRect();
      bubbles.popAt(e.clientX - r.left, e.clientY - r.top);
    });
    let res = null, count = 0;
    const HINT = { goggles: "Safety first! Put the goggles on the elephant.", soap: "Add the dish soap. It traps the gas as foam.", flag: "How high will the foam go? Make a guess.", ki: "Ready! Pour in a catalyst: iodide is fast, yeast is slower.", pour: "Pour in some peroxide. Which bottle?", colour: "Add colours to make stripes. Up to three!", change: "Change only one thing. Which one?", ves: "Which glass this time?" }, look = V(0, 0, 0);
    const lab = {
      hands,
      state: S,
      keys: ["goggles", "p30", "p12", "p3", "soap", ...Object.keys(DYES), "ki", "yeast", ...Object.keys(VES)],
      keyName: (it) => it.kind === "swap" ? "Use the " + it.name.toLowerCase() : it.kind === "goggles" ? "Put on the goggles" : "Add " + it.name.toLowerCase(),
      extraKeys: [["Guess higher", () => setGuess(clamp2(guess + 5, 0, 115))], ["Guess lower", () => setGuess(clamp2(guess - 5, 0, 115))]],
      layout(n) {
        const x = n ? 0 : 6.5, z = n ? 4.5 : 1, g = n ? 2 : 1.75, L = { p30: [x - g, z], p12: [x, z + 0.15], p3: [x + g, z], soap: [x, z], goggles: [x, z + 0.5], sponge: n ? [0, 4.5] : [-3.6, 3.4], ki: [x - 1.15, z], yeast: [x + 1.15, z] };
        Object.keys(DYES).forEach((k, i) => {
          L[k] = [x + (i - 2) * (n ? 1.3 : 1.12), z + 0.3 + i % 2 * 0.3];
        });
        glow.position.set(x, 0.012, z + 0.1);
        glow.scale.set(n ? 10 : 8.8, 1, 5.4);
        spot = [x, z, g];
        hands.layout(L);
        slotA = [x - 1.15, z, -0.09];
        slotB = [x + 1.15, z, -0.09];
        ruler.position.set(n ? 2.1 : 2.7, 0, n ? -3.6 : -3.4);
        elephant.place(...n ? [-2.35, -4.6, 0.3] : [-5.3, -2.4, 0.5]);
        placeGlass(true);
        lay(true);
      },
      frame: (n) => ({ tall: n ? 7 : 5.7, wide: n ? 8 : 16.4, lift: n ? 2 : 1.9, z: n ? 1.5 : 0.3, pitch: n ? 0.3 : 0 }),
      // the tallest foam any recipe makes is 86 cm
      tick(dt, t) {
        foam.light = stage.quality > 1;
        hands.tick(dt, t);
        lay();
        bubbles.tick(dt);
        shake = Math.max(0, shake - dt * 1.8);
        glassG.position.copy(hands.items[S.ves].pos);
        {
          const q = shake ** 2 * 0.02;
          glassG.position.x += Math.sin(t * 61) * q;
          glassG.position.z += Math.cos(t * 53) * q;
          hands.items[S.ves].g.position.copy(glassG.position);
        }
        let wow = 0;
        {
          const on = S.phase === "mix" && !["flag", "change"].includes(stepNow());
          glow.material.opacity += ((on ? 0.5 : 0) - glow.material.opacity) * damp(5, dt);
          glow.visible = glow.material.opacity > 0.01;
        }
        S.joy = Math.max(0, S.joy - dt);
        if (S.phase === "clean") {
          shrink -= dt * 2.2;
          foam.skin(Math.max(0, shrink));
          inner.set(0, 0);
          if (shrink <= 0) fresh();
        }
        if (S.phase === "react") {
          if (speed) wow = react(dt * speed);
          else wow = 0.5;
        } else {
          steam.tick(dt, S.phase === "done" && P.hot > 80 ? 2.5 : 0, 0, clamp2(foam.top(), ves().top, 5));
          spray.tick(dt);
          if (S.phase === "done") wow = 0.2;
        }
        if (dirty && S.phase !== "clean") {
          foam.skin();
          dirty = false;
        }
        open.on(S.phase === "done" && !!S.soap);
        if (S.phase !== "done" && open.k) {
          open.set(0);
          gape = 0;
        }
        open.tick(dt);
        lure.visible = S.phase === "done" && !!S.soap && !open.held;
        {
          const q = 1 + 0.5 * gape * gape;
          foamMesh.scale.set(q, 1 + 0.25 * gape * gape, q);
        }
        const act = hands.held || hands.busy;
        if (S.phase === "react") look.set(0, Math.max(ves().top, foam.top()), 0);
        else if (act) look.copy(act.pos).setY(act.pos.y + 1);
        else look.copy(stage.camera.position);
        return { wow: Math.max(wow, S.joy ? 0.9 : 0), look, slow: S.phase === "react" && speed < 1 ? Math.max(speed, 0.02) : 1, quiet: S.phase !== "mix" };
      },
      hint() {
        if (S.phase === "react") return !S.soap ? "Oxygen is rushing out, but nothing traps it. All you get is fizz and steam." : rt < P.tau * 1.3 ? "The catalyst is splitting peroxide into water and oxygen gas!" : rt < P.tau * 3.2 ? "Soap catches the oxygen. Every bubble in the foam is full of it." : P.hot > 60 ? "See the steam? This reaction gives out a lot of heat." : "The foam is warm, because this reaction gives out heat.";
        if (S.phase === "done") return verdict;
        if (S.phase === "clean") return "All clean. Ready for the next run.";
        const k = stepNow();
        return k === "cat" ? S.again && S.change !== "cat" ? "Everything else is the same. Pour in the catalyst!" : S.change === "cat" ? "Everything else is the same. Pour in the other catalyst!" : HINT.ki : HINT[k];
      },
      buttons: () => S.phase === "react" ? [["Pause", 0], ["Slow motion", 0.2], ["Normal", 1]].map(([l, v]) => ({ label: l, on: speed === v, go() {
        speed = v;
        if (!v) sound2.hiss(0, 900);
        refresh();
      } })) : S.phase === "done" ? [{ label: "Clean up and run again", go: clean }, { label: "Show the result", main: true, go: () => ui.ending.reopen() }] : S.phase !== "mix" ? [] : stepNow() === "change" ? [["Strength", "pc"], ["The glass", "ves"], ["Catalyst", "cat"], ["Soap", "soap"]].map(([label2, k]) => ({ label: label2, go: () => change(k) })) : stepNow() === "soap" ? [{ label: "Leave it out", go() {
        S.plain = true;
        refresh();
      } }] : stepNow() === "colour" ? [{ label: S.dyes.length ? "That’s enough" : "No colour", go() {
        S.painted = true;
        refresh();
      } }] : ["flag", "cat"].includes(stepNow()) ? [{ label: "Lower", go: () => nudge(-5) }, { label: "Higher", go: () => nudge(5) }] : [],
      step() {
        if (S.phase !== "mix") return null;
        const k = stepNow();
        if (S.again && elephant.goggles) {
          const n = S.change === "cat" || S.change === "soap" ? 1 : 2;
          return [{ change: 1, ves: 2, pour: 2, flag: n + 1, cat: n + 2 }[k], n + 2, true];
        }
        return [{ goggles: 1, pour: 2, soap: 3, colour: 4, flag: 5, cat: 6 }[k], 6];
      },
      restart: () => S.phase === "mix" && (S.ml || S.soap || S.dyes.length || S.guessed || S.again) ? () => {
        S.again = false;
        lastP = "p30";
        if (S.ves !== "cyl") {
          S.change = null;
          swap("cyl");
        } else fresh();
      } : null,
      finish() {
        if (S.phase !== "done" || !res) return null;
        const { r, prev, cols } = res, A = !r.soap ? ASK.dry : ASK.list[(res.id - 1) % ASK.list.length];
        return {
          id: res.id,
          n: r.h,
          unit: "cm",
          label: "foam height",
          say: verdict.replace(/^\d+ cm! /, ""),
          bars: [{ name: "Your guess", v: r.guess }, { name: "Your foam", v: r.h, main: true, fill: cols.length ? `repeating-linear-gradient(115deg,${cols.map((c, i) => `${c} ${i * 26}px ${i * 26 + 16}px,#fff ${i * 26 + 16}px ${i * 26 + 26}px`).join(",")})` : "" }, ...prev ? [{ name: "Last time", v: prev.h }] : []],
          ask: A,
          learned: ASK.learned,
          next: [{ title: "Inside the foam", blurb: "What no laboratory can show", thumb: "assets/inside.jpg", go: () => {
            location.hash = "inside";
          } }, { title: "More impossible places", blurb: "Gravity, the Moon, a giant glass", thumb: "assets/moon.jpg", go: () => ui.places() }, { title: "Change one thing", blurb: "Then compare the two results", thumb: "assets/foam.jpg", go: clean }]
        };
      },
      cheer() {
        S.joy = 1.6;
        bubbles.blow(-0.6, 3, 1.4, 14, 1.8, 0.22);
      },
      best: () => runs.at(-1)?.h || 0,
      stats: () => stats || [["0 cm", "foam height"], ["21 °C", "temperature"], ["0 L", "oxygen made"]],
      chart: {
        empty: "Every run lands here so you can compare. The dark line is the class guess.",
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
          store.set("runs", runs);
        },
        html() {
          const top = Math.max(60, ...runs.map((r) => Math.max(r.h, r.guess || 0)));
          return [...runs].reverse().map((r) => {
            const c = (r.dyes || []).filter((x) => Object.values(DYES).includes(x)), st = c.length ? c.map((x, i) => `${x} ${i * 18}px ${i * 18 + 11}px,#fff ${i * 18 + 11}px ${i * 18 + 18}px`).join(",") : "#fff 0 10px,#efe4d2 10px 20px", nm = [VES[r.ves]?.name || "", +r.pc + "%", r.cat === "ki" ? "iodide" : "yeast", r.soap ? "" : "no soap", r.ml < 95 ? +r.ml + " mL" : ""].filter(Boolean).join(", ");
            return `<li><div class="t"><span>${nm}<br>${+r.L} L oxygen, ${+r.T} °C</span><b>${+r.h} cm</b></div><div class="bar"><i ${r.h ? "" : "hidden "}style="width:${r.h / top * 100}%;background:repeating-linear-gradient(115deg,${st})"></i>${r.guess == null ? "" : `<u style="left:${r.guess / top * 100}%" title="Guess: ${+r.guess} cm"></u>`}</div></li>`;
          }).join("");
        }
      },
      debug: { S, foam, swap, clean, setGuess, get rt() {
        return rt;
      }, get peak() {
        return peak;
      } }
    };
    foam.vessel(ves());
    fresh();
    return lab;
  }
};
export {
  foam_lab_default as default
};
