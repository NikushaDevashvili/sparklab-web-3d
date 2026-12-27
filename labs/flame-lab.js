// app/labs/flame-lab.js
import * as T3 from "three";
import { V as V2, clamp as clamp3, damp, store } from "../core/util.js";
import { makeBurner, makeLighter, makeSplint, makeJar, makeTile, makeGoggles, makeStar } from "../core/kit.js";
import { createHands } from "../core/hands.js";
import { createFlame, embers } from "../core/flame.js";

// app/core/spectrum.js
import * as T from "three";
import { mesh, box, paint, write } from "../core/kit.js";
import { clamp } from "../core/util.js";
import { onLang } from "../core/i18n.js";
function hue(nm) {
  const s = (a, b2) => clamp((nm - a) / (b2 - a), 0, 1);
  let r = 0, g = 0, b = 0;
  if (nm < 440) {
    r = 0.75 * (1 - s(400, 440)) + 0.12;
    b = 1;
  } else if (nm < 490) {
    g = s(440, 490);
    b = 1;
  } else if (nm < 510) {
    g = 1;
    b = 1 - s(490, 510);
  } else if (nm < 580) {
    r = s(510, 580);
    g = 1;
  } else if (nm < 645) {
    r = 1;
    g = 0.86 * Math.pow(1 - s(574, 642), 1.25);
  } else r = 1;
  return [r, g, b].map((v) => Math.round(255 * Math.pow(v, 0.8)));
}
function makeSpectrum(keys, w = 6.5) {
  const CW = 1280, CH = 1010, h = w * CH / CW, A = 390, B = CW - 36, g = new T.Group(), c = document.createElement("canvas");
  c.width = CW;
  c.height = CH;
  const q = c.getContext("2d"), tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  const X = (nm) => A + (nm - 390) / (780 - 390) * (B - A);
  const strip = (y, hh, lines, k2) => {
    q.save();
    q.beginPath();
    q.roundRect(A, y, B - A, hh, 12);
    q.clip();
    q.fillStyle = "#020305";
    q.fillRect(A, y, B - A, hh);
    q.globalCompositeOperation = "lighter";
    for (const [nm, s, wd = 0] of lines) {
      const x = X(nm), [r, gg, b] = hue(nm), ww = 5 + wd / 390 * (B - A), glow = ww * 0.5 + (hh > 90 ? 26 : 12) * s, gr = q.createLinearGradient(x - glow, 0, x + glow, 0), al = Math.min(1, 0.25 + s) * k2;
      gr.addColorStop(0, `rgba(${r},${gg},${b},0)`);
      gr.addColorStop(0.5, `rgba(${r},${gg},${b},${0.62 * al})`);
      gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
      q.fillStyle = gr;
      q.fillRect(x - glow, y, glow * 2, hh);
      q.fillStyle = `rgba(${r},${gg},${b},${(wd ? 0.6 : 1) * al})`;
      q.fillRect(x - ww / 2, y, ww, hh);
      if (s > 0.7 && !wd) {
        q.fillStyle = `rgba(255,255,255,${0.35 * k2})`;
        q.fillRect(x - 1.5, y, 3, hh);
      }
    }
    q.restore();
  };
  let live = null, k = 0, target = 0, name = "", drawn = "", done = /* @__PURE__ */ new Set();
  function draw() {
    q.fillStyle = "#10181c";
    q.fillRect(0, 0, CW, CH);
    q.textAlign = "left";
    q.textBaseline = "middle";
    write(q, live ? name : "Flame", 34, live ? 74 : 92, 78, "#fff", 340);
    if (live) {
      q.fillStyle = "#9fb6bd";
      write(q, "its light, split", 34, 140, 40, "#a9c1c8", 340, 500);
    }
    strip(26, 160, live ? live.flatMap((m) => m.lines) : [], k);
    keys.forEach((m, i) => {
      const y = 226 + i * 128, on = done.has(m.id);
      q.fillStyle = "#1b282e";
      q.beginPath();
      q.roundRect(18, y, CW - 36, 114, 18);
      q.fill();
      q.fillStyle = m.flame;
      q.beginPath();
      q.arc(62, y + 57, 26, 0, 7);
      q.fill();
      write(q, m.name, 106, y + 62, 56, on ? "#8fa3aa" : "#fff", 262);
      strip(y + 14, 86, m.lines, on ? 0.45 : 1);
    });
    tex.needsUpdate = true;
  }
  const frame = paint("#b9814c", { roughness: 0.5 });
  mesh(box(w + 0.34, h + 0.34, 0.16, 0.08), frame, 0, 0, 0, g);
  const face = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, 0.09, g);
  face.castShadow = face.receiveShadow = false;
  for (const s of [-1, 1]) mesh(new T.CylinderGeometry(0.1, 0.1, 9, 20), frame, s * w * 0.4, -4.5 - h * 0.3, -0.1, g);
  g.userData = {
    height: h,
    face,
    show(label, m) {
      live = m ? [].concat(m) : null;
      name = label;
      k = 0;
      target = 1;
      draw();
    },
    mark(id, v = true) {
      v ? done.add(id) : done.delete(id);
      draw();
    },
    reset() {
      live = null;
      done.clear();
      k = target = 0;
      draw();
    },
    tick(dt, dim) {
      face.material.color.setScalar(0.92 - 0.14 * dim);
      if (k < target) {
        k = Math.min(1, k + dt * 2.4);
        const s = (k * 12 | 0) + name;
        if (s !== drawn) {
          drawn = s;
          draw();
        }
      }
    }
  };
  draw();
  onLang(draw);
  return g;
}

// app/core/atom.js
import * as T2 from "three";
import { V, clamp as clamp2, ease, calm, mix } from "../core/util.js";
import { paint as paint2, print, write as write2 } from "../core/kit.js";
var LEN = 9;
function createAtomFilm(stage, film2) {
  const s = new T2.Scene(), cam = new T2.PerspectiveCamera(30, 1, 0.1, 160), a = V(0, 0, 0);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 1.1;
  s.add(stage.makeSky([0.1, 0.14, 0.3], 5));
  const d = new T2.DirectionalLight("#ffe9c8", 2.8);
  d.position.set(-6, 7, 8);
  s.add(d);
  const gold = paint2("#ffc93d", { roughness: 0.16, clearcoat: 1 }), blob = new T2.SphereGeometry(1, 40, 28), acts = film2.acts.map((q) => {
    const g = new T2.Group(), tilt = new T2.Group();
    tilt.rotation.set(1.02, 0, 0.16);
    g.add(tilt);
    s.add(g);
    const core = new T2.Mesh(blob, paint2(q.ball || "#e8e2d6", { roughness: 0.2, clearcoat: 1 }));
    core.scale.setScalar(0.92);
    g.add(core);
    const tag = new T2.Sprite(new T2.SpriteMaterial({ depthTest: false, toneMapped: false, map: print(200, 160, (c) => {
      c.textAlign = "center";
      c.textBaseline = "middle";
      write2(c, q.sym, 100, 86, 118, "#2b1b12", 190);
    }) }));
    tag.scale.set(1.35, 1.08, 1);
    tag.renderOrder = 5;
    g.add(tag);
    const R = q.shells.map((_, i) => 1.5 + i * 0.62), last = R.at(-1), up = last + q.step, line = (r, o, dash) => {
      const m = new T2.MeshBasicMaterial({ color: "#dfe9ff", transparent: true, opacity: o });
      if (!dash) tilt.add(new T2.Mesh(new T2.TorusGeometry(r, 0.014, 8, 160), m));
      else for (let i = 0; i < 48; i++) {
        const t = new T2.Mesh(new T2.TorusGeometry(r, 0.02, 6, 6, 0.07), m);
        t.rotation.z = i / 48 * 6.2832;
        tilt.add(t);
      }
    };
    R.forEach((r) => line(r, 0.55));
    line(up, 0.85, true);
    const E = [];
    q.shells.forEach((n, i) => {
      for (let k = 0; k < n; k++) {
        const m = new T2.Mesh(blob, gold);
        m.scale.setScalar(i === R.length - 1 ? 0.2 : 0.1);
        tilt.add(m);
        E.push({ m, r: R[i], a: k / n * 6.2832 + i, v: 1.5 / (1 + i * 0.5), out: i === R.length - 1 });
      }
    });
    const pts = [];
    for (let i = 0; i <= 150; i++) {
      const u = i / 150 * 2 - 1;
      pts.push(V(u * 2.1, Math.sin(u * 2.1 * 6.2832 / q.wave) * 0.52 * Math.exp(-u * u * 3.4), 0));
    }
    const ph = new T2.Mesh(new T2.TubeGeometry(new T2.CatmullRomCurve3(pts), 260, 0.062, 8), new T2.MeshBasicMaterial({ color: new T2.Color(q.color).multiplyScalar(1.5), transparent: true }));
    s.add(ph);
    return { q, g, tilt, tag, E, last, up, ph };
  });
  const heat = Array.from({ length: 9 }, (_, i) => {
    const m = new T2.Mesh(blob, new T2.MeshBasicMaterial({ color: new T2.Color("#ff7a1a").multiplyScalar(1.5), transparent: true }));
    m.scale.setScalar(0.13);
    s.add(m);
    return { m, y: (i % 3 - 1) * 0.55 + Math.sin(i * 4.1) * 0.2, d: i * 0.11 };
  });
  let mt = 0;
  const end = acts.length * LEN;
  return {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    end,
    camera: cam,
    tip: "Press a ball to see its name.",
    captions: film2.acts.flatMap((q, i) => q.say.map(([v, s2], k) => [i * LEN + v, s2, i * LEN + (q.say[k + 1]?.[0] ?? 7.1)])),
    // the last step of an atom waits while its light is still in the picture
    things: () => acts.filter((A) => A.g.visible).flatMap((A) => [{ mesh: A.g.children[1], name: "Centre of the atom" }, ...A.E.map((e) => ({ mesh: e.m, name: "Electron" })), { mesh: A.ph, name: "Light" }]),
    tick(dt, t, hold) {
      if (!hold) mt += dt * 0.9;
      if (mt >= end) mt = 0;
      const now = mt / LEN | 0, u = mt - now * LEN, n = stage.narrow, x0 = n ? 0 : -1.7;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      cam.position.set(Math.sin(stage.view.th) * 5, 1, 6.2 / Math.tan(15 * Math.PI / 180) * Math.max(1, 1.02 / cam.aspect));
      cam.lookAt(0, 0.7, 0);
      acts.forEach((A, i) => {
        const on = i === now, k = ease(clamp2(u / 0.5, 0, 1)) * ease(clamp2((LEN - u) / 0.4, 0, 1));
        A.g.visible = on;
        A.ph.visible = false;
        if (!on) return;
        A.g.position.set(x0, 1.1, 0);
        A.g.scale.setScalar(Math.max(1e-3, k) * (n ? 0.82 : 1));
        a.copy(cam.position).sub(A.g.position).normalize();
        A.tag.position.copy(a).multiplyScalar(1);
        const jump = ease(clamp2((u - 3) / 0.45, 0, 1)) * (1 - ease(clamp2((u - 5.2) / 0.35, 0, 1)));
        for (const e of A.E) {
          if (!calm) e.a += dt * e.v;
          const r = e.out ? mix(A.last, A.up, jump) : e.r;
          e.m.position.set(Math.cos(e.a) * r, Math.sin(e.a) * r, 0);
          if (e.out) e.m.scale.setScalar(0.2 + 0.09 * jump * (1 + 0.3 * Math.sin(t * 22)));
        }
        const p = (u - 5.45) / 2.6;
        if (p > 0 && p < 1) {
          A.ph.visible = true;
          A.ph.position.set(x0 + 1.4 + p * (n ? 5 : 10), 1.1 + p * 1.1, 0.8);
          A.ph.rotation.z = 0.1;
          A.ph.material.opacity = clamp2(Math.min(p * 8, (1 - p) * 4), 0, 1);
        }
      });
      heat.forEach((h) => {
        const p = (u - 2.02 - h.d * 0.6) / 1;
        h.m.visible = p > 0 && p < 1;
        if (h.m.visible) {
          h.m.position.set(x0 - 7 + p * 5.2, 1.1 + h.y + Math.sin(p * 14 + h.d * 20) * 0.12, 1);
          h.m.material.opacity = Math.min(1, (1 - p) * 5);
        }
      });
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/flame-lab.js
import { sound } from "../core/sound.js";

// app/labs/flame-chem.js
var METALS = [
  { id: "Sr", no: 38, name: "Strontium", word: "red", flame: "#ff2a17", a: "#ff1a08", b: "#ff4a1c", lines: [[461, 0.55], [606, 0.8, 9], [636, 0.5, 7], [648, 0.45, 7], [662, 0.6, 8], [682, 0.6, 8]] },
  { id: "Li", no: 3, name: "Lithium", word: "red", flame: "#ff2456", a: "#ff0f3c", b: "#ff3f7a", lines: [[610, 0.35], [671, 1]] },
  { id: "Ca", no: 20, name: "Calcium", word: "orange", flame: "#ff7a1f", a: "#ff4a08", b: "#ff8a28", lines: [[423, 0.5], [554, 0.6, 9], [622, 1, 13]] },
  { id: "Na", no: 11, name: "Sodium", word: "bright yellow", flame: "#ffc51f", a: "#ff9d08", b: "#ffc848", lines: [[588, 1], [591.5, 1]] },
  { id: "Cu", no: 29, name: "Copper", word: "green", flame: "#25d978", a: "#0ddf5c", b: "#1f8dff", lines: [[436, 0.4, 6], [449, 0.4, 6], [488, 0.4, 6], [511, 0.7], [515, 0.7], [522, 0.7], [538, 0.6, 12], [552, 0.5, 10]] },
  { id: "K", no: 19, name: "Potassium", word: "lilac", flame: "#b98cff", a: "#a45cff", b: "#e08cff", lines: [[404, 0.5], [766, 0.9], [770, 0.8]] }
];
var byId = Object.fromEntries(METALS.map((m) => [m.id, m]));

// app/labs/flame-lab.js
var film = { create: createAtomFilm, acts: [
  { sym: "Li", shells: [2, 1], step: 0.85, wave: 1.5, color: "#ff1f45", say: [[0, "A lithium atom. Its outer electron sits on its lowest step."], [2, "The hot flame hits it, and the electron jumps up a step."], [5.1, "It cannot stay there. It falls back, and the spare energy flies off as red light."]] },
  { sym: "Na", shells: [2, 8, 1], step: 1.05, wave: 1.25, color: "#ffc02a", say: [[0, "A sodium atom. Its step is taller."], [2, "So the jump needs more energy."], [5.1, "The fall gives more energy back, so the light is yellow, not red."]] },
  { sym: "Cu", shells: [2, 8, 18, 1], step: 1.3, wave: 0.95, color: "#22e07a", say: [[0, "A copper atom. Its step is the tallest of the three."], [2, "This jump needs the most energy."], [5.1, "It falls back and gives green light. Every metal has its own colours, like a fingerprint."]] }
] };
var notes = `
<div><h3>The idea in one sentence</h3><p>Heat lifts electrons in a metal atom to a higher energy level, and as they fall back each metal gives out its own set of colours.</p></div>
<div><h3>How the round works</h3><p>Put on the goggles and light the burner. The room goes dark. Hold a soaked stick from each jar in the flame, then match its lines to the key on the screen and drag the right element tile to the jar. The jars are shuffled every round. When all six are named, a bunch of all six sticks appears for the finale. The class chart records how many tests and wrong names each round took.</p></div>
<div><h3>Three things to try</h3><ul><li><b>The red twins.</b> Two metals burn red. Ask the class to agree on which is which before anyone moves a tile.</li><li><b>Fewest tests.</b> Do you need to burn all six to name all six?</li><li><b>Lights on.</b> Open the blinds and test again. Which colours are hard to see, and why?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>All six salts are chlorides. How do we know the colour comes from the metal?</li><li>Which carries more energy, red light or violet light?</li><li>How could this tell us what a star is made of?</li><li>Which of these salts would you put in a green firework?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Use wooden splints soaked in salt solution, with eye protection, hair tied back and a heat-resistant mat. Follow your school’s own risk assessment: strontium chloride can damage eyes and copper chloride is harmful. <b>Never do the “rainbow” version with methanol or any other flammable liquid.</b> It has badly burned students, and the American Chemical Society and the National Science Teaching Association both say to stop using it.</p></div>
<div><h3>Where it fits</h3><p>High school light and matter (NGSS HS-PS4-3), and a good “wow” for younger classes. The Royal Society of Chemistry has the <a href="https://edu.rsc.org/resources/flame-tests-wooden-splint-method/759.article">wooden splint method</a>, and TeachEngineering has a <a href="https://www.teachengineering.org/activities/van_nanoparticles_lesson01_activity1">mystery-solution version</a>. On methanol, read the <a href="https://www.nsta.org/safety-alert-do-not-use-methanol-based-flame-tests-open-laboratory-desks">safety alert for teachers</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>The lines sit at their main measured wavelengths; strengths are approximate, and faint lines are left out. Flame colours are tuned for a screen, which can’t show pure spectral colours. In a real flame, traces of sodium add yellow to everything, and potassium’s lilac is easy to miss without blue glass. The jars are brown because copper chloride solution is blue-green and would give itself away. The electron film shows energy levels as rings, which is a simple model.</p></div>`;
var flame_lab_default = {
  id: "flame",
  title: "Mystery flames",
  blurb: "Six secret salts, one flame. Which metal is which?",
  topic: "Light and atoms",
  thumb: "assets/flame.jpg",
  lamp: true,
  filmName: "Atoms",
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { lit: false, dark: false, won: false, finale: 0, tests: 0, slips: 0, order: [] };
    let runs = store.get("flames", []), cleared = null, joy = 0, last = null, burning = null, seen = 0;
    if (!Array.isArray(runs)) runs = [];
    const burner = makeBurner();
    group.add(burner);
    const screen = makeSpectrum(METALS, 5.9);
    group.add(screen);
    const TOP = burner.userData.top, fire = createFlame(group, stage, METALS.map((m) => m.a));
    fire.group.position.y = TOP;
    const sparks = embers(group, stage);
    const jars = Array.from({ length: 6 }, (_, i) => {
      const g = makeJar(), star = makeStar(0.24);
      group.add(g, star);
      const j = { i, g, star, starK: 0, letter: "ABCDEF"[i], m: null, tested: false, tile: null, char: 0 };
      j.spot = { x: 0, z: 0, top: 0.2, r: 0.82, ring: 0.8, bottom: () => 0, j };
      return j;
    });
    const light = { x: 0, z: 0, top: TOP - 0.3, ring: 0.6, bottom: () => TOP }, burn = { x: 0, z: 0, top: TOP + 0.5, ring: 0.7, r: 1.2, bottom: () => TOP };
    const twins = (id) => id === "Sr" || id === "Li", left = () => jars.filter((j) => !j.tile), tiles = {};
    const label = (j) => j.g.userData.show(j.letter, j.tested ? j.m.flame : "");
    function fresh() {
      const ids = METALS.map((m) => m.id);
      let o;
      do {
        o = [...ids].sort(() => Math.random() - 0.5);
      } while (o.join() === S.order.join());
      Object.assign(S, { won: false, finale: 0, tests: 0, slips: 0, order: o });
      jars.forEach((j, i) => {
        Object.assign(j, { m: byId[o[i]], tested: false, tile: null, char: 0 });
        label(j);
        items["s" + i].model.userData.char(0);
      });
      last = null;
      screen.userData.reset();
      items.all.g.visible = false;
      items.all.model.userData.char(0);
      for (const m of METALS) items["t" + m.id].home.set(...tiles[m.id]);
      ui.note("");
      refresh();
    }
    function win() {
      S.won = true;
      joy = 3.5;
      const n = S.tests, k = S.slips;
      S.verdict = `All six named with ${n} test${n === 1 ? "" : "s"}${k ? ` and ${k} wrong name${k === 1 ? "" : "s"}` : ", and not one mistake"}! Now hold the whole bunch in the flame.`;
      runs = [...runs, { n, k, order: [...S.order] }].slice(-30);
      cleared = null;
      store.set("flames", runs);
      [520, 660, 780, 1040].forEach((f, i) => setTimeout(() => sound.pop(f), i * 120));
      items.all.g.visible = true;
      items.all.pos.copy(items.all.home).setY(3);
      ui.note("");
      refresh();
    }
    const hands = createHands({ stage, elephant, group, rules: {
      say: (s) => ui.note(s, 4),
      loud: () => S.lit,
      depth: 0.6,
      reach: 1,
      can: (it) => !(it.metal && (S.won || jars.some((j) => j.tile === it.metal))),
      targets: (it) => it?.key === "lighter" ? [light] : it?.metal ? left().map((j) => j.spot) : [burn],
      refuse(it, tg) {
        if (it.key === "lighter") return !elephant.goggles ? "Goggles first! Then we can light it." : S.lit ? "It’s already lit." : "";
        if (it.metal) {
          const j = tg.j;
          return j.tile ? true : !j.tested && left().length > 1 ? `Burn some of jar ${j.letter} first, then name it.` : "";
        }
        return !S.lit ? elephant.goggles ? "Light the burner first." : "Goggles first! Then light the burner." : "";
      },
      flow(it, tg, dt) {
        const t0 = it.time;
        it.time += dt;
        if (it.key === "lighter") {
          it.model.userData.spark.visible = true;
          if (it.time < 0.55) return false;
          it.model.userData.spark.visible = false;
          S.lit = S.dark = true;
          sound.pop(90, 0.3, 0.6);
          joy = Math.max(joy, 1);
          ui.note("Lit! The blinds are closed so you can see the colours.", 4);
          refresh();
          return true;
        }
        burning = it;
        seen = 0.12;
        const j = it.jar;
        it.model.userData.char(clamp3(it.time / 5, 0, 1) * 0.85);
        if (j) {
          fire.tint(j.m.a, j.m.b);
          if (t0 <= 0.45 && it.time > 0.45) {
            S.tests += S.won ? 0 : 1;
            j.tested = true;
            last = j;
            label(j);
            screen.userData.show(j.tile ? j.m.name : "Jar " + j.letter, j.m);
            ui.note(j.tile ? `${j.m.name} burns ${j.m.word}.` : `Jar ${j.letter} burns ${j.m.word}. ${twins(j.m.id) ? "Two metals burn red, so check the lines." : "Which lines match?"}`, 6);
            sound.pop(420, 0.06, 1.8);
            refresh();
          }
        } else if (t0 <= 0.3 && it.time > 0.3) {
          S.finale = 1;
          joy = 6;
          screen.userData.show("All six", METALS);
          ui.note("Six metals at once! Every line is still there. That’s how we read what stars are made of.", 9);
          sound.pop(110, 0.3, 0.5);
          refresh();
        }
        const over = it.time > (hands.held === it ? 7 : j ? 3.4 : 6.5);
        if (over) burning = null;
        return over;
      },
      best: (it) => it.metal ? (last && !last.tile ? last : left()[0])?.spot : it.key === "lighter" ? light : burn,
      onDrop(it, tg) {
        const j = tg.j, m = byId[it.metal];
        if (j.m.id !== it.metal) {
          S.slips++;
          it.shake = 0.5;
          sound.pop(200, 0.12, 0.6);
          ui.note(`Not ${m.name.toLowerCase()}. Burn jar ${j.letter} again and compare its lines with the key.`, 6);
          refresh();
          return;
        }
        j.tile = it.metal;
        it.home.set(tg.x, 0, tg.z);
        screen.userData.mark(m.id);
        joy = Math.max(joy, 0.9);
        sound.pop(560 + j.i * 60);
        ui.note(`Yes! Jar ${j.letter} is ${m.name.toLowerCase()}.`, 3);
        if (!left().length) win();
        refresh();
      },
      onGoggles: refresh,
      next(all) {
        if (!elephant.goggles) return { key: "goggles", to: burn };
        if (!S.lit) return { key: "lighter", to: light };
        if (S.won) return S.finale ? null : { key: "all", to: burn };
        const j = last && !last.tile ? last : null;
        if (j) return all || hands.idle > 12 ? { key: "t" + j.m.id, to: j.spot } : null;
        const u = left().find((q) => !q.tested) || left()[0];
        return u && (all || S.tests < 1 || hands.idle > 6) ? { key: "s" + u.i, to: burn } : null;
      }
    } }), items = hands.items;
    hands.add("goggles", makeGoggles(), { kind: "goggles", name: "Safety goggles" }).hit.scale.z = 0.5;
    hands.add("lighter", makeLighter(), { kind: "pour", name: "Lighter", tilt: 1.2, stream: { off: true } });
    jars.forEach((j) => hands.add("s" + j.i, makeSplint(1, 0.13), { kind: "pour", name: "Jar " + j.letter, jar: j, tilt: -1.02, stream: { off: true }, grip: 2.5, out: 1.7 }));
    hands.add("all", makeSplint(6, 0), { kind: "pour", name: "All six salts", tilt: -0.8, stream: { off: true }, grip: 2.5 });
    for (const m of METALS) hands.add("t" + m.id, makeTile({ symbol: m.id, name: m.name, no: m.no }), { kind: "place", name: m.name, metal: m.id });
    const papers = [...jars.map((j) => j.g.userData.label), ...METALS.map((m) => items["t" + m.id].model.userData.face)], look = V2(0, 0, 0), ALL = METALS.map((m) => m.flame);
    const lab = {
      hands,
      state: S,
      keys: ["goggles", "lighter", ...jars.map((j) => "s" + j.i), ...METALS.map((m) => "t" + m.id), "all"],
      extraKeys: [],
      keyName: (it) => it.key === "goggles" ? "Put on the goggles" : it.key === "lighter" ? "Light the burner" : it.key === "all" ? "Burn all six salts" : it.jar ? `Burn a stick from jar ${it.jar.letter}` : `Name ${it.name.toLowerCase()}:`,
      targetsFor: (it) => it.metal && hands.usable(it) ? left().map((j) => ({ label: "jar " + j.letter, target: j.spot })) : null,
      layout(n) {
        const xs = n ? [-4.2, -2.95, -1.7, 1.7, 2.95, 4.2] : [-6.1, -4.45, -2.8, 2.8, 4.45, 6.1], z = n ? 2.3 : 0.5;
        jars.forEach((j, i) => {
          const zz = z - (n ? 0 : Math.abs(i - 2.5) * -0.12);
          j.g.position.set(xs[i], 0, zz);
          j.g.rotation.y = -xs[i] * 0.02;
          Object.assign(j.spot, { x: xs[i], z: zz + 0.74 });
          j.star.position.set(xs[i], 1.75, zz + 0.3);
        });
        METALS.forEach((m, i) => {
          tiles[m.id] = n ? [(i % 3 - 1) * 1.62, 0, 4.7 + (i / 3 | 0) * 2.9] : [(i - 2.5) * 1.62, 0, 4.3];
          const at = jars.find((j) => j.tile === m.id);
          if (at) tiles["at" + m.id] = [at.spot.x, 0, at.spot.z];
        });
        hands.layout({ goggles: n ? [-3.5, 5.2] : [-6.6, 4.2], lighter: n ? [4, 5.6] : [7.3, 3.4], all: n ? [0, 5.4, 0.02] : [1.75, 3.7, 0.02], ...Object.fromEntries(jars.map((j, i) => ["s" + i, [xs[i], z - (n ? 0 : Math.abs(i - 2.5) * -0.12), 0.14]])), ...Object.fromEntries(METALS.map((m) => {
          const at = jars.find((j) => j.tile === m.id), p = at ? [at.spot.x, 0, at.spot.z] : tiles[m.id];
          return ["t" + m.id, [p[0], p[2]]];
        })) });
        screen.position.set(n ? 0 : 5.3, n ? 7.7 : 3.95, n ? -3.4 : -3.6);
        screen.rotation.y = n ? 0 : -0.2;
        screen.scale.setScalar(n ? 1.28 : 1);
        elephant.place(...n ? [-3.1, -3.6, 0.35] : [-5.6, -4.2, 0.42]);
      },
      frame: (n) => ({ tall: n ? 11.4 : 6.7, wide: n ? 10.6 : 17.4, lift: n ? 4.3 : 2.45, z: n ? 1 : 0.3, pitch: n ? 0.12 : 0.05, speed: 1.7, pad: n ? 1.5 : 1.5 }),
      tick(dt, t) {
        stage.dim = S.dark ? 1 : 0;
        seen -= dt;
        if (seen < 0) burning = null;
        hands.tick(dt, t);
        joy = Math.max(0, joy - dt);
        const it = burning, big = it && !it.jar;
        fire.tick(dt, t, { on: S.lit ? 1 : 0, salt: it ? 1 : 0, many: big ? 1 : 0, tip: it ? [it.pos.x, clamp3(it.pos.y - TOP, 0.3, 1.6)] : null });
        stage.lamp.color.copy(fire.glow);
        stage.lampPower = fire.power;
        screen.userData.tick(dt, stage.dimNow);
        sparks.tick(dt, big ? 85 : it ? 9 : 0, it ? big ? ALL : [it.jar.m.flame, "#ffd9a0"] : ALL, 0, TOP + 1.2, 0, big ? 4.6 : 2.6);
        if (S.lit) sound.hiss(big ? 0.26 : it ? 0.13 : 0.05, big ? 330 : it ? 420 : 260);
        for (const p of papers) p.emissiveIntensity = 0.2 * stage.dimNow;
        for (const j of jars) {
          j.starK += ((j.tile ? 1 : 0) - j.starK) * damp(7, dt);
          j.star.visible = j.starK > 0.02;
          j.star.scale.setScalar(j.starK || 1e-3);
          j.star.rotation.y = Math.sin(t * 1.4 + j.i) * 0.5 + (1 - j.starK) * 5;
          const s = items["s" + j.i];
          if (!hands.held && !hands.busy && s.pos.distanceTo(s.home) < 0.1) s.model.userData.char(0);
        }
        const act = hands.held || hands.busy;
        if (it) look.set(0, TOP + 1.8, 0);
        else if (act) look.copy(act.pos).setY(act.pos.y + 1);
        else look.copy(stage.camera.position);
        return { wow: big ? 1 : joy > 2 ? 0.9 : it ? 0.5 : joy > 0 ? 0.5 : 0, look, quiet: !!it };
      },
      hint() {
        if (!elephant.goggles) return "Safety first! Put the goggles on the elephant.";
        if (!S.lit) return "Light the burner with the lighter.";
        if (S.won) return S.finale ? "Burn any jar again, or shuffle them for a new mystery." : S.verdict;
        const L = left();
        if (!S.tests) return "Take a stick from any jar and hold it in the flame.";
        if (last && !last.tile) return `Which metal has the same lines as jar ${last.letter}? Put its tile by the jar.`;
        return L.length > 1 ? `${6 - L.length} of 6 named. Test another jar.` : `One left: jar ${L[0].letter}. Do you even need to test it?`;
      },
      buttons: () => [...S.lit ? [{ label: S.dark ? "Open the blinds" : "Close the blinds", go: () => {
        S.dark = !S.dark;
        refresh();
      } }] : [], ...S.won ? [{ label: "New mystery", main: true, go: fresh }] : []],
      step: () => S.won ? null : [!elephant.goggles ? 1 : !S.lit ? 2 : last && !last.tile ? 4 : 3, 4],
      restart: () => !S.won && S.tests ? fresh : null,
      stats: () => null,
      chart: {
        empty: "Every solved mystery lands here. Fewer wrong names is better, then fewer tests.",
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
          store.set("flames", runs);
        },
        html() {
          const sc = (r) => +r.k * 100 + +r.n, best = Math.min(...runs.map(sc));
          return [...runs].reverse().map((r, i) => `<li><div class="t"><span>Mystery ${runs.length - i}${sc(r) === best ? ", best so far" : ""}</span><b>${+r.k ? `${+r.k} wrong` : "No mistakes"}</b></div><div class="t"><span>${+r.n} flame test${+r.n === 1 ? "" : "s"}</span></div><div class="bar six">${(r.order || []).filter((c) => byId[c]).map((c) => `<s style="background:${byId[c].flame}"></s>`).join("")}</div></li>`).join("");
        }
      },
      debug: { S, jars, fire, fresh, screen }
    };
    lab.layout(stage.narrow);
    fresh();
    return lab;
  }
};
export {
  flame_lab_default as default
};
