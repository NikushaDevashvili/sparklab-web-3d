// app/labs/ice-lab.js
import * as T2 from "three";
import { V, clamp as clamp2, mix, damp, store } from "../core/util.js";
import { mesh, paint, liquid, vessel, column, makeHotPlate, makeIceBath, makeSlate, makeSeedRod, makeBeaker, makeRuler, makeGoggles } from "../core/kit.js";
import { createHands } from "../core/hands.js";
import { puffs } from "../core/fx.js";
import { sound } from "../core/sound.js";

// app/core/crystal.js
import * as T from "three";
import { Foam } from "../core/foam.js";
import { clamp } from "../core/util.js";
var COOL = 16;
var ROOM_T = 21;
var PEAK = 54;
var STOPS = [[0, "#0a1a6b"], [18, "#2438b8"], [26, "#7a22b0"], [36, "#e02a5c"], [46, "#ff8a14"], [56, "#ffe24a"], [90, "#ffffff"]];
var ca = new T.Color();
var cb = new T.Color();
var heat = (t) => {
  let i = 0;
  while (i < STOPS.length - 2 && STOPS[i + 1][0] < t) i++;
  return ca.set(STOPS[i][1]).lerp(cb.set(STOPS[i + 1][1]), clamp((t - STOPS[i][0]) / (STOPS[i + 1][0] - STOPS[i][0]), 0, 1));
};
var warmth = (age) => age < 0 ? ROOM_T : ROOM_T + (PEAK - ROOM_T) * Math.exp(-age / COOL);
var v3 = (h) => {
  const c = new T.Color(h);
  return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
};
var HEAT = `vec3 heat(float t){vec3 c=${v3(STOPS[0][1])};${STOPS.slice(1).map((s, i) => `c=mix(c,${v3(s[1])},clamp((t-${STOPS[i][0].toFixed(1)})/${(s[0] - STOPS[i][0]).toFixed(1)},0.,1.));`).join("")}return c;}`;
var NOISE = `float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
var LOSS = `${(PEAK - ROOM_T).toFixed(1)}*exp(-max(age,0.)/${COOL.toFixed(1)})`;
function crystalPool(parent, radius, speed = 0.34) {
  const N = 8, seeds = Array.from({ length: N }, () => new T.Vector3(0, 0, -1)), U = { seeds: { value: seeds }, now: { value: 0 }, cam: { value: 0 }, away: { value: 0 } };
  let used = 0;
  const m = new T.MeshPhysicalMaterial({ color: "#fff", roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.12, transparent: true, emissive: "#000" });
  m.onBeforeCompile = (s, _, light) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vP;uniform vec3 seeds[${N}];uniform float now,cam,away;${NOISE}${HEAT}`).replace("#include <color_fragment>", `#include <color_fragment>
      float t1=1e6,t2=1e6;vec2 rd=vec2(1.,0.);float rr=0.,id=0.;for(int i=0;i<${N};i++){if(seeds[i].z<0.)continue;vec2 d=vP.xz-seeds[i].xy;float r=length(d)+1e-4;vec2 u=d/r;float k=float(i)*9.;
        float sp=.70+.38*nn(vec3(u*5.+k,r*.7))+.34*nn(vec3(u*19.+k,r*1.6));float ta=seeds[i].z+r/(${speed.toFixed(3)}*sp);if(ta<t1){t2=t1;t1=ta;rd=u;rr=r;id=k;}else t2=min(t2,ta);}
      float age=now-t1,ice=smoothstep(0.,.10,age);float f1=nn(vec3(rd*24.+id,rr*1.3)),f2=nn(vec3(rd*${light ? "50." : "64."}+id,rr*3.)),fib=f1*.6+f2*.4;float seam=smoothstep(0.,.16,t2-t1);
      vec3 solid=mix(vec3(.66,.79,.90),vec3(1.),smoothstep(.18,.62,fib))*(.80+.20*seam);solid+=.35*exp(-max(age,0.)*5.);
      diffuseColor=vec4(mix(vec3(.62,.80,.86),solid,ice),mix(.34,.98,ice)*(1.-away));diffuseColor.rgb*=1.-.9*cam;`).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
 normal=normalize(normal+(viewMatrix*vec4(-rd.y,0.,rd.x,0.)).xyz*(fib-.5)*1.5*ice);`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
 totalEmissiveRadiance+=mix(solid*ice*.16,heat(${ROOM_T.toFixed(1)}+${LOSS}*ice)*(.55+.45*fib*ice+.2*(1.-ice)),cam);`);
  };
  const mesh2 = new T.Mesh(new T.CircleGeometry(radius, 72).rotateX(-Math.PI / 2), m);
  mesh2.receiveShadow = true;
  mesh2.renderOrder = 2;
  mesh2.visible = false;
  parent.add(mesh2);
  const at = (x, z) => {
    let t = 1e6;
    for (const s of seeds) if (s.z >= 0) t = Math.min(t, s.z + Math.hypot(x - s.x, z - s.y) / (speed * 0.98));
    return t;
  };
  return {
    mesh: mesh2,
    uniforms: U,
    get touched() {
      return used;
    },
    frozen: (x, z) => U.now.value > at(x, z),
    touch(x, z) {
      if (used >= N) return false;
      seeds[used++].set(x, z, U.now.value);
      return true;
    },
    clear() {
      used = 0;
      for (const s of seeds) s.z = -1;
      U.away.value = 0;
    },
    done() {
      if (!used) return 0;
      let n = 0;
      for (let i = 0; i < 60; i++) {
        const r = Math.sqrt((i + 0.5) / 60) * radius * 0.97, a = i * 2.39996;
        if (this.frozen(Math.cos(a) * r, Math.sin(a) * r)) n++;
      }
      return n / 60;
    },
    age: () => used ? U.now.value - seeds[0].z : -1,
    tick(dt) {
      U.now.value += dt;
    }
  };
}
function crystalTower(parent, { base = 0.1, reach = 1.15 } = {}) {
  const body = Foam(T), CELL = 0.05, G = 47, map = new Float32Array(G * G), U = { now: { value: 0 }, cam: { value: 0 } };
  body.cell(0.052);
  let owed = 0, top = base, dirty = false, turn = 0;
  const m = new T.MeshPhysicalMaterial({ color: "#fff", roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: "#000" });
  m.onBeforeCompile = (s, _, light) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 foam;varying vec3 vP;varying float vB;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;vB=foam.z;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vP;varying float vB;uniform float now,cam;${NOISE}${HEAT}
 float grain(vec3 p){return nn(p*vec3(26.,9.,26.))*.6+nn(p*vec3(61.,24.,61.))*.4;}`).replace("#include <color_fragment>", `#include <color_fragment>
 float age=now-vB,gr=grain(vP),wet=exp(-max(age,0.)*2.2);diffuseColor.rgb=mix(vec3(.60,.72,.83),vec3(1.),smoothstep(.2,.68,gr))*(1.-.18*wet)*(1.-.9*cam);`).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
 ${light ? "normal=normalize(normal+vec3(dFdx(gr),dFdy(gr),0.)*-1.2);" : "{float q=.012;vec3 g=vec3(grain(vP+vec3(q,0,0))-gr,grain(vP+vec3(0,q,0))-gr,grain(vP+vec3(0,0,q))-gr)/q;normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*.045);}"}`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
 totalEmissiveRadiance+=mix(vec3(.10,.12,.14),heat(${ROOM_T.toFixed(1)}+${LOSS})*(.6+.5*gr),cam);`);
  };
  const mesh2 = new T.Mesh(body.geo, m);
  mesh2.castShadow = mesh2.receiveShadow = true;
  mesh2.frustumCulled = false;
  parent.add(mesh2);
  const id = (v) => clamp(Math.round(v / CELL + (G - 1) / 2), 1, G - 2);
  const LOOK = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  function drop(x, z, size = 1) {
    let i = id(x + (Math.random() - 0.5) * 0.16), j = id(z + (Math.random() - 0.5) * 0.16);
    for (let k = 0; k < 60; k++) {
      const h = map[j * G + i], low = LOOK.filter(([a2, b2]) => {
        const p = i + a2, q = j + b2;
        return p > 0 && q > 0 && p < G - 1 && q < G - 1 && map[q * G + p] < h - 0.035;
      });
      if (!low.length || k > 1 && Math.random() < 0.055) break;
      const [a, b] = low[Math.random() * low.length | 0];
      i += a;
      j += b;
    }
    const y = Math.max(base, map[j * G + i]), px = (i - (G - 1) / 2) * CELL, pz = (j - (G - 1) / 2) * CELL, r = 0.1 * size;
    if (!body.put(px + (Math.random() - 0.5) * 0.03, y + r * 0.25, pz + (Math.random() - 0.5) * 0.03, 0.13 * size, U.now.value)) return;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
      const p = i + a, q = j + b, d = Math.hypot(a, b) * CELL;
      if (p < 0 || q < 0 || p >= G || q >= G || d > r) continue;
      const n = y + Math.sqrt(r * r - d * d) * 0.46, c = q * G + p;
      if (n > map[c]) map[c] = n;
    }
    top = Math.max(top, y + r * 0.55);
    dirty = true;
  }
  const api = {
    mesh: mesh2,
    uniforms: U,
    get top() {
      return top;
    },
    get count() {
      return body.count;
    },
    under: (x, z) => Math.max(base, map[id(z) * G + id(x)]),
    pour(share, x, z = 0) {
      owed += share;
      while (owed >= 1) {
        owed--;
        drop(clamp(x, -reach, reach), z);
      }
    },
    clear() {
      body.clear();
      map.fill(base);
      top = base;
      owed = 0;
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4, r = 0.035 * Math.sqrt(k);
        drop(Math.cos(a) * r * 2, Math.sin(a) * r * 2, 0.8);
      }
      dirty = true;
    },
    last: -1,
    light: false,
    tick(dt, shrink = 1) {
      U.now.value += dt;
      if (shrink < 1 || dirty && !(api.light && turn++ % 3)) {
        body.skin(shrink);
        dirty = false;
      }
    }
  };
  api.clear();
  return api;
}

// app/labs/ice-lab.js
var FLASK = vessel({ name: "Flask", top: 2.6, out: [[0, 0.1], [0.86, 0.1, 0.12]], inn: [[0.78, 0.18], [0.83, 0.3], [0.8, 0.44], [0.3, 1.86], [0.25, 2.04], [0.25, 2.46], [0.31, 2.6]] });
var DISH = vessel({ name: "Dish", top: 0.46, out: [[0, 0.02], [1.42, 0.02, 0.08]], inn: [[1.32, 0.1], [1.36, 0.3], [1.4, 0.46]] });
var FULL = 0.95;
var DISHFUL = 0.5;
var MELT = 58;
var DROPS = 900;
var cm = (u) => Math.max(0, Math.round((u - 0.19) * 10));
var film = (() => {
  const grid = [], R = [-1, 0, 1];
  for (let x = -3; x <= 2; x++) for (const y of R) grid.push([x * 1.42 - 0.1, y * 1.42 + 0.9, 0]);
  const kinds = grid.map((_, i) => ((i / 3 | 0) + i % 3) % 2 ? "Ac" : "Na"), f = (i, k) => {
    const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5;
    return v - Math.floor(v);
  };
  const loose = (s) => grid.map((g, i) => [(f(i, s) - 0.5) * 17, (f(i, s + 1) - 0.5) * 8.5 + 0.9, (f(i, s + 2) - 0.5) * 4]), A = loose(1), B = A.map((p, i) => [p[0] + (f(i, 7) - 0.5) * 5, p[1] + (f(i, 8) - 0.5) * 3.4, p[2]]), C = B.map((p, i) => [p[0] * 0.8 + (f(i, 9) - 0.5) * 2, p[1] * 0.85 + 0.1, p[2] * 0.6]);
  const seed = (i) => i < 3, step = (n) => grid.map((g, i) => (i / 3 | 0) <= n ? g : [mix(C[i][0], g[0], n * 0.13), mix(C[i][1], g[1], n * 0.13), C[i][2] * (1 - n * 0.15)]), out = (p) => p.map((q, i) => seed(i) ? [q[0] - 12, q[1], 0] : q), bonds = [];
  grid.forEach((_, i) => {
    const c = i / 3 | 0, t = c ? 6.3 + c * 0.8 : 0;
    if (i % 3 < 2) bonds.push([i, i + 1, t, 99]);
    if (c < 5) bonds.push([i, i + 3, 6.3 + (c + 1) * 0.8, 99]);
  });
  return {
    atoms: kinds,
    extras: "H2O",
    bonds,
    keys: [[0, out(A.map((p, i) => seed(i) ? grid[i] : p))], [3, out(B.map((p, i) => seed(i) ? grid[i] : p))], [4.6, out(C.map((p, i) => seed(i) ? grid[i] : p))], [6.2, C.map((p, i) => seed(i) ? grid[i] : p)], ...[1, 2, 3, 4, 5].map((n) => [6.3 + n * 0.8, step(n)]), [14.5, grid]],
    captions: [[0, "Hot and liquid: sodium (Na⁺) and acetate (Ac⁻) drift about in the water."], [3, "Now it is cold enough to freeze, but nobody knows how to line up. So it stays liquid."], [4.8, "A tiny seed crystal comes in. It already has the pattern.", void 0, [0, 1, 2]], [6.4, "Row after row clicks into place, and every click gives off a little heat.", 10.8], [10.8, "Billions of clicks at once make it warm. That is why this ice is hot.", 12]]
  };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>A liquid can sit below its freezing point with nothing to start it off; one seed crystal sets it going, and freezing gives out heat.</p></div>
<div><h3>How the round works</h3><p>Melt the crystals on the hot plate, cool the flask in ice water, then choose. Pour some in the dish and touch it with the seed crystal, or pour it slowly onto the seeds on the black slate to build a tower. While you pour, your hand steers: <b>too close and the crystals climb the stream and freeze the flask, too high and the stream wobbles</b>. “Melt it all again” puts everything back in the flask. The class chart keeps the tower heights.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Many seeds.</b> Touch the dish in four places. What happens where the crystals meet?</li><li><b>Heat camera.</b> Turn it on before you touch the dish. Where is it warmest, and when?</li><li><b>Tower contest.</b> Everyone gets one flask. Who has the steadiest hand?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Water ice feels cold. Why does this ice feel warm?</li><li>Is this a new substance, or the same one in a different state? How could you prove it?</li><li>Where did the heat come from? Think back to the hot plate.</li><li>How would you turn this into a hand warmer you can use again?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Use sodium acetate trihydrate, very clean glassware and eye protection. An adult should handle the hot flask, since the liquid is far hotter than it looks. Cover it and let it cool without a knock, because dust or a bump can set it off early. The solid gets to about 54 °C, so let it cool before anyone holds it. Don’t taste it.</p></div>
<div><h3>Where it fits</h3><p>Middle school states of matter and energy (NGSS MS-PS1-4 and MS-PS1-6, designing something that gives out heat). The Royal Society of Chemistry has the <a href="https://edu.rsc.org/resources/sodium-ethanoate-stalagmite/1771.article">crystal stalagmite practical</a>, <a href="https://edu.rsc.org/exhibition-chemistry/hot-ice/2000049.article">teaching notes on hot ice</a> and a <a href="https://edu.rsc.org/resources/hand-warmers/789.article">hand warmer activity</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>The melting point (58 °C) and the peak warmth (about 54 °C) are measured values. Heating, cooling and crystal growth are sped up, and real cooling takes an hour or more. Our seed always works and our liquid never sets off by accident, which real ones do. Each tower is built drop by drop, so no two are the same. The film leaves out the water held inside the crystal and draws acetate as one ball.</p></div>`;
var ice_lab_default = {
  id: "ice",
  title: "Hot ice",
  blurb: "Touch a clear liquid and it freezes, warm!",
  topic: "Crystals and heat",
  thumb: "assets/ice.jpg",
  filmName: "Crystal",
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { at: "bench", vol: FULL, solid: 1, T: ROOM_T, dish: 0, cam: false, scoop: 0, climbed: false, sent: false, warn: 0, told: "" };
    let runs = store.get("towers", []), cleared = null, joy = 0, flash = 0, pouring = 0, boiled = 0;
    if (!Array.isArray(runs)) runs = [];
    const plate = makeHotPlate(), bath = makeIceBath(), slate = makeSlate(), ruler = makeRuler(5), pot = makeBeaker({ label: "SEEDS", sub: "", color: "#17606c", fill: "#ffffff", dense: 0.95, froth: "#ffffff", scale: 0.95, turn: 0.1 });
    group.add(plate, bath, slate, ruler, pot);
    const dishG = new T2.Group();
    group.add(dishG);
    dishG.add(DISH.model());
    const under = mesh(new T2.CircleGeometry(1.5, 64).rotateX(-Math.PI / 2), paint("#20262b", { roughness: 0.6 }), 0, 0.012, 0, dishG);
    under.castShadow = false;
    const pool = crystalPool(dishG, 1.315), towerG = new T2.Group();
    group.add(towerG);
    const tower = crystalTower(towerG, { base: 0.1 }), steam = puffs(group, stage, { count: 60 });
    const fl = new T2.Group();
    fl.add(FLASK.model());
    const wet = liquid("#dff0f6", 0.12), liq = column(wet, () => FLASK, fl), ice = paint("#ffffff", { roughness: 0.4, clearcoat: 0.6, emissive: "#000" }), snow = column(ice, () => FLASK, fl);
    fl.userData = { mouth: 2.6, hit: [0.85, 2.7] };
    const hot = { place: true, z: 0, ring: 0.9, r: 1.25, bottom: () => 1, id: "plate" }, cold = { place: true, z: 0, ring: 1, r: 1.25, bottom: () => 1, id: "bath" }, dish = { z: 0, top: 0.75, ring: 1.1, r: 1.3, bottom: () => 0.16, id: "dish" };
    const spire = { z: 0, ring: 0.7, r: 1.3, free: 0.7, hold: true, fx: 0, sway: 0, gap: 0.75, id: "tower", get top() {
      return Math.max(0.35, tower.top);
    }, bottom: () => tower.under(spire.fx + spire.sway, 0) };
    const best = () => S.solid > 0.02 ? hot : S.T > 35 ? cold : S.dish < 0.05 && tower.count < 30 ? dish : spire, spots = { bench: [0, 0, 0] }, dishDone = () => pool.done() > 0.97;
    const put = (id) => {
      S.at = id;
      const p = spots[id];
      it.home.set(...p);
    };
    function record() {
      const h = cm(tower.top);
      if (h < 4 || S.sent) return;
      S.sent = true;
      const top = Math.max(0, ...runs.map((r) => +r.h));
      runs = [...runs, { h }].slice(-30);
      cleared = null;
      store.set("towers", runs);
      joy = 3;
      [520, 660, 780].forEach((f, i) => setTimeout(() => sound.pop(f), i * 120));
      ui.note(h > top && runs.length > 1 ? `${h} cm! That’s a new class record.` : `A ${h} cm crystal tower, and it’s warm all the way through.`, 7);
      refresh();
    }
    function again() {
      if (S.scoop) return;
      record();
      S.scoop = 1e-3;
      ui.note("");
      sound.pop(300, 0.1, 0.6);
      refresh();
    }
    function finish() {
      Object.assign(S, { scoop: 0, vol: FULL, solid: 1, T: ROOM_T, dish: 0, climbed: false, sent: false, warn: 0 });
      pool.clear();
      pool.mesh.visible = false;
      tower.clear();
      steam.clear();
      put("bench");
      ui.note("Same crystals, back in the flask. Melting and freezing can go round for ever.", 5);
      refresh();
    }
    function touch(x, z) {
      if (S.dish < 0.1 || pool.frozen(x, z) || !pool.touch(x, z)) return false;
      joy = 2;
      flash = 1;
      sound.pop(1250, 0.1, 1.5);
      if (pool.touched === 1) ui.note("One touch, and it freezes from there!", 4);
      else ui.note("");
      refresh();
      return true;
    }
    const hands = createHands({ stage, elephant, group, rules: {
      say: (s) => ui.note(s, 4.5),
      loud: () => S.at === "plate" || flash > 0,
      depth: 0.6,
      reach: 6.5,
      can: (i) => !S.scoop,
      targets: () => [hot, cold, dish, spire].filter((t) => !(t.place && t.id === S.at)),
      best,
      refuse(i, t) {
        if (!elephant.goggles) return "Goggles first! We’re about to heat things up.";
        if (S.vol < 0.02) return "The flask is empty. Melt it all again to refill it.";
        if (t === hot) return "";
        if (t === cold) return S.solid > 0.02 ? "Melt it on the hot plate first." : "";
        if (S.solid > 0.02) return S.at === "plate" ? "Some crystals are left. Give it a little longer." : "It’s solid. Melt it on the hot plate first.";
        if (S.T > 35) return `It’s still ${Math.round(S.T)} °C. Cool it in the ice water, or it will just melt the crystals.`;
        if (t === dish) return pool.touched ? "That dish has already frozen. Try building a tower." : S.dish >= DISHFUL - 0.01 ? "The dish is full. Touch it with the seed crystal." : "";
        return "";
      },
      onDrop(i, t) {
        put(t.id);
        sound.pop(220, 0.1, 0.8);
        if (t === hot) {
          boiled = 0;
          ui.note("Heating up. The crystals melt at 58 °C.", 4);
        } else ui.note("Cooling down, very gently…", 3);
        refresh();
      },
      flow(i, t, dt) {
        i.time += dt;
        pouring = 0.1;
        if (S.at !== "bench") {
          spots.bench = spots.bench;
          put("bench");
        }
        if (t === dish) {
          const v2 = Math.min(S.vol, 0.16 * dt, DISHFUL - S.dish);
          S.vol -= v2;
          S.dish += v2;
          if (S.dish >= DISHFUL - 5e-3 || S.vol < 0.01) {
            refresh();
            return true;
          }
          return false;
        }
        const near = t.gap < 0.3;
        S.warn = near ? S.warn + dt : Math.max(0, S.warn - dt * 2);
        if (near && S.warn > 0.25) ui.note("Too close! Lift it higher.", 0.4);
        if (S.warn > 1.5) {
          S.solid = 1;
          S.T = PEAK;
          S.climbed = true;
          S.warn = 0;
          flash = 1;
          sound.pop(1300, 0.14, 0.5);
          ui.note("The crystals climbed up the stream and froze the whole flask! Melt it all and try again.", 8);
          refresh();
          return true;
        }
        const lift = Math.max(0, t.gap - 0.55), q = i.time;
        t.sway = (Math.sin(q * 1.7) * 0.6 + Math.sin(q * 2.9 + 1) * 0.4) * (0.05 + 0.24 * lift + 0.05 * (tower.top - 0.2));
        const v = Math.min(S.vol, 0.085 * dt);
        S.vol -= v;
        tower.pour(v / FULL * DROPS, t.fx + t.sway);
        joy = Math.max(joy, 0.4);
        if (Math.random() < dt * 9) sound.pop(900 + Math.random() * 900, 0.025, 1.4);
        if (S.vol < 8e-3) {
          S.vol = 0;
          record();
          refresh();
          return true;
        }
        return false;
      },
      onWipe(i, tap) {
        if (tap) {
          if (S.dish < 0.1) {
            i.shake = 0.5;
            ui.note(S.solid > 0.02 ? "That’s a seed crystal. Save it for the dish." : "Pour some liquid in the dish first, then touch it.", 4);
            return;
          }
          const a = Math.random() * 6.3, r = Math.random() * 0.8;
          i.dip = 1;
          i.dipAt = [Math.cos(a) * r, Math.sin(a) * r];
          return;
        }
        const x = i.pos.x - dishG.position.x, z = i.pos.z - dishG.position.z;
        if (Math.hypot(x, z) < 1.24) {
          if (S.dish < 0.1) {
            if (S.told !== "dry") {
              S.told = "dry";
              ui.note("Pour some liquid in the dish first, then touch it.", 4);
            }
          } else if (!pool.touched || Math.min(...pool.uniforms.seeds.value.filter((s) => s.z >= 0).map((s) => Math.hypot(s.x - x, s.y - z))) > 0.45) touch(x, z);
        } else S.told = "";
        return false;
      },
      onGoggles: refresh,
      next() {
        if (!elephant.goggles) return { key: "goggles", to: dish };
        if (S.scoop) return null;
        if (S.dish >= DISHFUL - 0.02 && !pool.touched) return { key: "rod", to: dish };
        if (S.vol < 0.02 || S.climbed) return null;
        if (S.solid > 0.02 ? S.at === "plate" : S.T > 35 && S.at === "bath") return null;
        const t = best();
        return { key: "flask", to: t };
      }
    } }), items = hands.items;
    hands.add("goggles", makeGoggles(), { kind: "goggles", name: "Safety goggles" }).hit.scale.z = 0.5;
    const it = hands.add("flask", fl, { kind: "pour", name: "Sodium acetate", stay: true, tilt: 1.62, out: 0.75, stream: { r: 0.055, color: "#e4f4fa", dense: 0.12 } }), rod = hands.add("rod", makeSeedRod(), { kind: "wipe", name: "Seed crystal", grip: 2.2, out: 1, hover: 0.2, lean: -0.28 });
    const look = V(0, 0, 0), black = new T2.Color("#000"), clear = new T2.Color("#dff0f6"), hotC = new T2.Color();
    const lab = {
      hands,
      state: S,
      keys: ["goggles", "flask", "rod"],
      extraKeys: [],
      keyName: (i) => i.key === "goggles" ? "Put on the goggles" : i.key === "rod" ? "Touch the dish with the seed crystal" : "Move the flask",
      targetsFor: (i) => i.key === "flask" ? [[hot, "the hot plate"], [cold, "the ice water"], [dish, "the dish (pour)"], [spire, "the tower (pour)"]].map(([target, label]) => ({ target, label })) : null,
      layout(n) {
        const P = n ? { plate: [-3.5, -0.6], bath: [-0.5, -1.2], slate: [3, -0.2], ruler: [4.5, -1.1], dish: [0.9, 3.5], pot: [3.9, 3.3], flask: [-3.2, 3.6], gog: [-2.7, 6.6] } : { plate: [-6.6, 0.2], bath: [-3.65, 0.1], slate: [4.7, 0.3], ruler: [6.55, -0.7], dish: [1.1, 2.3], pot: [-1.3, 3.3], flask: [-4.6, 3.1], gog: [-6.7, 4.3] };
        for (const [o, k] of [[plate, "plate"], [bath, "bath"], [slate, "slate"], [ruler, "ruler"], [dishG, "dish"], [pot, "pot"]]) o.position.set(P[k][0], 0, P[k][1]);
        towerG.position.copy(slate.position);
        const pz = P.plate[1] + plate.userData.z;
        Object.assign(hot, { x: P.plate[0], z: pz, top: plate.userData.top + 0.12 });
        Object.assign(cold, { x: P.bath[0], z: P.bath[1], top: bath.userData.floor + 0.2 + 0.15 });
        Object.assign(dish, { x: P.dish[0], z: P.dish[1] });
        Object.assign(spire, { x: P.slate[0], z: P.slate[1] });
        spots.bench = [P.flask[0], 0, P.flask[1]];
        spots.plate = [hot.x, plate.userData.top - 0.08, hot.z];
        spots.bath = [cold.x, bath.userData.floor - 0.06, cold.z];
        const f = spots[S.at];
        hands.layout({ goggles: P.gog, flask: [f[0], f[2], f[1]], rod: [P.pot[0] + 0.1, P.pot[1], 0.62] });
        elephant.place(...n ? [-1.6, -5.4, 0.16] : [0.7, -4.3, 0.05]);
      },
      frame: (n) => ({ tall: n ? 9.4 : 6.4, wide: n ? 10.8 : 17, lift: n ? 2.8 : 1.95, z: n ? 1 : 0.4, pitch: n ? 0.2 : 0.13, speed: 1.7, pad: n ? 1.6 : 1.5 }),
      tick(dt, t) {
        stage.dim = S.cam ? 0.8 : 0;
        tower.light = stage.quality > 1;
        const on = S.at === "plate" && hands.held !== it, inBath = S.at === "bath" && hands.held !== it;
        joy = Math.max(0, joy - dt);
        pouring = Math.max(0, pouring - dt);
        if (!pouring) S.warn = 0;
        if (rod.dip) {
          rod.dip -= dt * 0.7;
          const k = rod.dip, d = clamp2(Math.min((1 - k) * 4, k * 4), 0, 1);
          rod.pos.set(mix(rod.home.x, dishG.position.x + rod.dipAt[0], d), mix(rod.home.y, 0.2, d) + Math.sin(d * Math.PI) * 1.2, mix(rod.home.z, dishG.position.z + rod.dipAt[1], d));
          if (k < 0.5 && !rod.did) {
            rod.did = true;
            touch(...rod.dipAt);
          }
          if (k <= 0) {
            rod.dip = 0;
            rod.did = false;
          }
        }
        hands.tick(dt, t);
        if (rod.dip) {
          rod.g.position.copy(rod.pos);
          rod.g.rotation.z = rod.lean;
        } else if (hands.held !== rod) rod.g.rotation.z = -0.16;
        const was = S.solid, goal = on ? 92 : inBath ? 18 : ROOM_T;
        S.T += (goal - S.T) * damp(on ? S.solid > 0 && S.T > 56 ? 0.1 : 0.42 : inBath ? 0.55 : 0.035, dt);
        if (S.solid > 0 && S.T > MELT) S.solid = Math.max(0, S.solid - dt * 0.34);
        else if (S.solid > 0 && S.solid < 1 && S.T < MELT) S.solid = Math.min(1, S.solid + dt * 0.5);
        if (was > 0 && !S.solid) {
          ui.note("All melted, and perfectly clear. Now move it to the ice water.", 5);
          sound.pop(640);
          refresh();
        }
        if (inBath && S.T < 21.6 && S.told !== "cold") {
          S.told = "cold";
          ui.note(`${Math.round(S.T)} °C, and still liquid! It should have frozen at 58 °C.`, 6);
          refresh();
        }
        if (S.T > 40) S.told = "";
        plate.userData.glow(plate.k = mix(plate.k || 0, on ? 1 : S.at === "plate" ? 0.8 : 0, damp(2.5, dt)));
        const h = FLASK.level(S.vol), solidTop = FLASK.level(S.vol * Math.sqrt(S.solid));
        if (S.vol > 4e-3) {
          liq.set(FLASK.y0, S.solid >= 1 ? FLASK.y0 : h);
          snow.set(FLASK.y0 + 2e-3, S.solid > 0.01 ? solidTop : 0, 0.05 * S.solid, t * 0);
        } else {
          liq.set(0, 0);
          snow.set(0, 0);
        }
        snow.scale.set(1.004, 1, 1.004);
        wet.uniforms.boil.value = mix(wet.uniforms.boil.value, on && S.T > 62 ? 0.75 : 0, damp(2, dt));
        wet.tick(dt);
        hotC.copy(heat(S.T));
        wet.color.lerp(S.cam ? hotC : clear, damp(5, dt));
        wet.uniforms.dense.value = mix(wet.uniforms.dense.value, S.cam ? 0.95 : 0.12, damp(5, dt));
        ice.color.set(S.cam ? "#222" : "#fff");
        ice.emissive.lerp(S.cam ? hotC : black, damp(5, dt));
        steam.tick(dt, on && S.T > 64 ? 9 : 0, it.pos.x, it.pos.y + 2.6, it.pos.z, 0.16);
        if (S.scoop) {
          S.scoop += dt * 0.75;
          const k = clamp2(1 - S.scoop, 0, 1);
          pool.uniforms.away.value = 1 - k;
          tower.tick(dt, k);
          if (S.scoop >= 1) finish();
        } else tower.tick(dt);
        for (const c of [pool, tower]) c.uniforms.cam.value = mix(c.uniforms.cam.value, S.cam ? 1 : 0, damp(5, dt));
        pool.tick(dt);
        pool.mesh.visible = S.dish > 0.01;
        pool.mesh.position.y = 0.11 + S.dish * 0.19;
        pool.mesh.scale.setScalar(clamp2(0.35 + S.dish * 2.6, 0, 1));
        const fd = pool.touched ? pool.done() : 0, growing = pool.touched > 0 && fd < 1;
        flash = Math.max(0, flash - dt * 0.5);
        if (growing) {
          flash = Math.max(flash, 0.2);
          if (Math.random() < dt * 14) sound.pop(1400 + Math.random() * 1500, 0.02, 1.3);
        }
        if (fd > 0.97 && S.told !== "dish") {
          S.told = "dish";
          joy = 2;
          ui.note(S.vol > 0.1 ? "Solid, and warm! The rest of the flask will build a tower on the black slate." : "Solid, and warm!", 7);
          refresh();
        }
        if (on) sound.hiss(S.T > 62 ? 0.1 : 0.03, S.T > 62 ? 380 : 200);
        else if (flash > 0) sound.hiss(growing ? 0.035 : 0, 5200);
        const act = hands.held || hands.busy;
        if (growing || rod.dip) look.set(dishG.position.x, 0.3, dishG.position.z);
        else if (pouring && spire.x) look.set(it.pos.x, it.pos.y + 1, it.pos.z);
        else if (act) look.copy(act.pos).setY(act.pos.y + 1);
        else look.copy(stage.camera.position);
        return { wow: growing ? 0.95 : joy > 1.5 ? 0.9 : joy > 0 ? 0.4 : 0, look, quiet: growing || !!S.scoop || on && S.solid > 0 || inBath && S.T > 30 };
      },
      hint() {
        if (!elephant.goggles) return "Safety first! Put the goggles on the elephant.";
        if (S.scoop) return "Scooping it all back into the flask…";
        if (S.climbed) return "Frozen solid. Melt it all again, and hold the flask a bit higher next time.";
        if (S.vol < 0.02) return pool.touched || !S.dish ? "Melt it all again and see if you can go higher." : "Touch the dish with the seed crystal.";
        if (S.solid > 0.02) return S.at === "plate" ? "Wait for the last crystal to melt…" : "Put the flask on the hot plate.";
        if (S.T > 35) return S.at === "bath" ? "Cooling down…" : "All liquid. Now put the flask in the ice water.";
        if (S.dish >= DISHFUL - 0.02 && !pool.touched) return "Now touch the liquid with the seed crystal.";
        if (pool.touched) return "Now pour onto the black slate to build a tower.";
        return tower.count > 30 ? "Keep pouring. Stay just above the tip." : "Still liquid! Pour some in the dish.";
      },
      buttons: () => [{ label: "Heat camera", on: S.cam, go: () => {
        S.cam = !S.cam;
        refresh();
      } }, ...!S.scoop && (S.climbed || S.vol < 0.02 || tower.count > 30 || pool.touched && dishDone()) ? [{ label: "Melt it all again", main: S.vol < 0.02 || S.climbed, go: again }] : []],
      step: () => S.scoop || S.climbed || S.vol < 0.02 ? null : [!elephant.goggles ? 1 : S.solid > 0.02 ? 2 : S.T > 35 ? 3 : pool.touched ? 6 : S.dish >= DISHFUL - 0.02 ? 5 : 4, 6],
      restart: () => null,
      stats: () => {
        const o = [[Math.round(S.T) + " °C", "in the flask"]], a = pool.age();
        o.push([pool.touched ? Math.round(warmth(a)) + " °C" : "–", "in the dish"], [(tower.count > 30 ? cm(tower.top) : 0) + " cm", "crystal tower"]);
        return o;
      },
      chart: { empty: "Every crystal tower lands here. The taller the better!", count: () => runs.length, canUndo: () => !!cleared, clear() {
        if (cleared) {
          runs = cleared;
          cleared = null;
        } else {
          cleared = runs;
          runs = [];
        }
        store.set("towers", runs);
      }, html() {
        const top = Math.max(...runs.map((r) => +r.h), 1);
        return [...runs].reverse().map((r, i) => `<li><div class="t"><span>Tower ${runs.length - i}${+r.h === top ? ", tallest so far" : ""}</span><b>${+r.h} cm</b></div><div class="bar"><i style="width:${+r.h / top * 100}%;background:linear-gradient(90deg,#7fd0e6,#fff)"></i></div></li>`).join("");
      } },
      debug: { S, pool, tower, spire, touch, again }
    };
    return lab;
  }
};
export {
  ice_lab_default as default
};
