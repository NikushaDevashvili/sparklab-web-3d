// app/labs/ink-lab.js
import * as T2 from "three";
import { V, clamp, mix, damp, ease, store } from "../core/util.js";
import { mesh, paint, box, liquid, makePen, makeLens, makeNote, makePeg, makeDropper, makeStar } from "../core/kit.js";
import { createHands } from "../core/hands.js";
import { flecks } from "../core/fx.js";
import { sound } from "../core/sound.js";
import { water } from "../core/molecules.js";
import { thin } from "../core/cell.js";

// app/core/paper.js
import * as T from "three";
import { print, write } from "../core/kit.js";
var DYES = [{ name: "pink", hex: "#ff3f93", rf: 0.06 }, { name: "red", hex: "#ee2430", rf: 0.19 }, { name: "orange", hex: "#ff8418", rf: 0.35 }, { name: "yellow", hex: "#ffd012", rf: 0.52 }, { name: "purple", hex: "#7b34d1", rf: 0.69 }, { name: "blue", hex: "#1479ea", rf: 0.86 }];
var K = DYES.length;
var NOISE = `float hh(vec2 p){p=fract(p*vec2(.3183,.3678)+.1);p*=17.;return fract(p.x*p.y*(p.x+p.y));}
 float nn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){return nn(p)*.55+nn(p*2.1+5.)*.29+nn(p*4.7+9.)*.16;}`;
var cols = { value: DYES.map((d) => new T.Color(d.hex)) };
var rfs = { value: DYES.map((d) => d.rf) };
function paperMaterial(U, head, body, o = {}) {
  const m = new T.MeshPhysicalMaterial({ color: "#fbf7ec", roughness: 0.86, side: T.DoubleSide, emissive: "#000", ...o });
  m.onBeforeCompile = (s, _, light) => {
    Object.assign(s.uniforms, U, { dyes: cols, rf: rfs });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vP;uniform vec3 dyes[${K}];uniform float rf[${K}],glow,time;${NOISE}
${head}`).replace("#include <color_fragment>", `#include <color_fragment>
 vec3 ink=vec3(1.);float wet=0.,line=0.;{${body}}
 float fibre=${light ? ".96+.06*nn(vP.xy*31.+vP.z*31.)" : ".93+.07*nn(vP.xy*vec2(23.,60.)+vP.z*40.)+.03*nn(vP.xy*vec2(90.,31.))"};diffuseColor.rgb*=ink*fibre*mix(vec3(1.),vec3(.86,.91,.94),wet);`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
 totalEmissiveRadiance+=diffuseColor.rgb*glow*(.95+.25*wet)+vec3(.55,.85,1.)*line*(.12+.5*glow);`);
  };
  return m;
}
function sheet(parent, { w = 5.7, h = 4.8, lanes = ["1", "2", "3", "4", "?"], base = 0.74 } = {}) {
  const N = lanes.length, LW = w / (N + 0.25), amt = new Float32Array(N * K), mob = new Float32Array(N).fill(1), spot = new Float32Array(N), x0 = -LW * N / 2;
  const U = { amt: { value: amt }, mob: { value: mob }, spot: { value: spot }, front: { value: 0 }, wash: { value: 0 }, glow: { value: 0 }, time: { value: 0 } };
  const marks = print(1140, 960, (c, W, H) => {
    const px = W / w, y = H - base * px;
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "#6d6a66";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(24, y);
    for (let i = 0; i <= 40; i++) c.lineTo(24 + i * (W - 48) / 40, y + Math.sin(i * 1.7) * 1.4);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    lanes.forEach((l, i) => write(c, l, (x0 + (i + 0.5) * LW + w / 2) * px, y + 78, 76, "#4d4a47"));
  });
  const head = `uniform float amt[${N * K}],mob[${N}],spot[${N}],front,wash;`, body = `
    float x=vP.x-(${x0.toFixed(4)}),y=vP.y;float li=floor(x/${LW.toFixed(4)});int L=int(clamp(li,0.,${(N - 1).toFixed(1)}));float lx=x-(float(L)+.5)*${LW.toFixed(4)};
    float edge=front+(fb(vec2(vP.x*2.3,1.7))-.5)*.34*smoothstep(0.,.8,front);wet=1.-smoothstep(edge-.05,edge+.03,y);line=exp(-pow((y-edge)/.035,2.))*step(.02,front);
    float up=max(0.,front-${base.toFixed(3)});float M=0.,Sp=0.;for(int i=0;i<${N};i++)if(i==L){M=mob[i];Sp=spot[i];}
    float n1=fb(vec2(vP.x*5.,y*3.2))-.5,n2=fb(vec2(vP.x*13.+3.,y*2.1))-.5;float fade=1.-wash*.92;
    if(Sp>0.){ float black=1.-smoothstep(.02,.42,up*M);
      for(int k=0;k<${K};k++){float a=0.;for(int i=0;i<${N * K};i++)if(i==L*${K}+k)a=amt[i];if(a<=0.)continue;float t=up*rf[k]*M;float dy=y-${base.toFixed(3)}-t+n1*.30*min(1.,t)+n2*.16*min(1.,t);float s=dy>0.?.10+.048*t:.105+.10*t;float sx=.13+.055*t+n1*.05*min(1.,t);
        float d=a*Sp*fade*exp(-lx*lx/(sx*sx)*.8-dy*dy/(s*s))*(1.35-.08*t);d+=a*Sp*fade*.10*smoothstep(0.,.3,t)*exp(-lx*lx/(sx*sx))*step(${base.toFixed(3)},y)*(1.-smoothstep(t+${base.toFixed(3)}-.1,t+${base.toFixed(3)}+.05,y));ink*=pow(dyes[k],vec3(d*1.35));}
      vec2 q=vec2(lx,y-${base.toFixed(3)});float r=length(q)+n2*.03;ink*=mix(1.,.07,black*fade*(1.-smoothstep(.115*Sp,.145*Sp,r)));}
    ink*=mix(vec3(1.),vec3(.72,.70,.80),wash*(1.-smoothstep(.2,1.5,y)));`;
  const mat = paperMaterial(U, head, body, { map: marks }), geo = new T.PlaneGeometry(w, h, 24, 10).translate(0, h / 2, 0), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 1.1) * 0.035);
  geo.computeVertexNormals();
  const mesh2 = new T.Mesh(geo, mat);
  mesh2.castShadow = mesh2.receiveShadow = true;
  parent.add(mesh2);
  const api = {
    mesh: mesh2,
    U,
    base,
    h,
    w,
    laneX: (i) => x0 + (i + 0.5) * LW,
    ink(i, recipe, mobile = 1) {
      amt.fill(0, i * K, i * K + K);
      recipe.forEach((k) => {
        amt[i * K + k] = 1;
      });
      mob[i] = mobile;
    },
    clear() {
      amt.fill(0);
      spot.fill(0);
      mob.fill(1);
      U.front.value = 0;
      U.wash.value = 0;
    },
    at(x, y, out) {
      const i = Math.floor((x - x0) / LW), up = Math.max(0, U.front.value - base);
      out.fill(0);
      if (i < 0 || i >= N || !spot[i]) return -1;
      const lx = x - api.laneX(i);
      for (let k = 0; k < K; k++) {
        if (!amt[i * K + k]) continue;
        const t = up * DYES[k].rf * mob[i], dy = y - base - t, s = dy > 0 ? 0.16 + 0.09 * t : 0.16 + 0.16 * t, sx = 0.2 + 0.07 * t;
        out[k] = (1 - U.wash.value) * Math.exp(-lx * lx / (sx * sx) - dy * dy / (s * s));
      }
      return i;
    }
  };
  return api;
}
function disc(parent, radius = 1.5) {
  const RINGS = 3, amt = new Float32Array(RINGS * K), mob = new Float32Array(RINGS), at = new Float32Array(RINGS), U = { amt: { value: amt }, mob: { value: mob }, at: { value: at }, front: { value: 0 }, glow: { value: 0 }, time: { value: 0 } };
  let used = 0;
  const head = `uniform float amt[${RINGS * K}],mob[${RINGS}],at[${RINGS}],front;`, body = `
    vec2 q=vP.xz;float r=length(q),an=atan(q.y,q.x);vec2 u=q/max(r,.001);float n1=fb(u*3.1+r*.9)-.5,n2=fb(u*11.+vec2(r*1.3))-.5;float edge=front*(1.+n1*.22+n2*.07);wet=1.-smoothstep(edge-.05,edge+.03,r);line=exp(-pow((r-edge)/.03,2.))*step(.02,front)*step(edge,${radius.toFixed(2)});
    for(int g=0;g<${RINGS};g++){float r0=at[g];if(r0<=0.)continue;float N=8.+4.*float(g),up=max(0.,front-r0)*mob[g];float c=.5+.5*cos(an*N+float(g)*3.1416);float black=1.-smoothstep(.01,.22,up);float da=(1.-c);
      for(int k=0;k<${K};k++){float a=amt[g*${K}+k];if(a<=0.)continue;float t=up*(.10+.92*rf[k]);float rk=r0+t;float dr=r-rk+(n1*.34+n2*.20)*min(1.,t*1.6);float s=dr>0.?.05+.07*t:.06+.17*t;float petal=exp(-da*mix(5.,1.15,smoothstep(0.,.7,t)));float d=a*petal*exp(-dr*dr/(s*s))*1.25;ink*=pow(dyes[k],vec3(d*1.3));}
      float dd=length(vec2(r-r0,sqrt(da)*r0*1.35/N*2.2));ink*=mix(1.,.07,black*(1.-smoothstep(.05,.075,dd)));}`;
  const geo = new T.CircleGeometry(radius, 96).rotateX(-Math.PI / 2), mat = paperMaterial(U, head, body), mesh2 = new T.Mesh(geo, mat);
  mesh2.castShadow = mesh2.receiveShadow = true;
  parent.add(mesh2);
  return { mesh: mesh2, U, radius, get used() {
    return used;
  }, full: () => used >= RINGS, ring(recipe, mobile) {
    if (used >= RINGS) return;
    recipe.forEach((k) => {
      amt[used * K + k] = 1;
    });
    mob[used] = mobile;
    at[used] = [0.26, 0.52, 0.8][used];
    used++;
  }, clear() {
    used = 0;
    amt.fill(0);
    at.fill(0);
    U.front.value = 0;
  } };
}
function lens(radius) {
  const U = { here: { value: new Float32Array(K) }, wet: { value: 0 }, run: { value: 0 }, time: { value: 0 }, dyes: cols, rf: rfs, move: { value: new T.Vector2() }, ink: { value: 0 } };
  const m = new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 p;uniform vec3 dyes[${K}];uniform float rf[${K}],here[${K}],wet,run,time,ink;uniform vec2 move;${NOISE}
    void main(){float r=length(p)/${radius.toFixed(3)};vec2 q=p*(1.-.22*r*r)*2.1+move;vec3 c=mix(vec3(.80,.76,.68),vec3(.50,.70,.80),wet*.8);
      for(int i=0;i<3;i++){float f=float(i);float a=.5+f*1.15;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 w=R*q*(1.+f*.25)+f*7.;float v=abs(nn(w*vec2(.55,1.9)+nn(w*.8)*.7)-.5);float s=1.-smoothstep(.035,.10,v);c=mix(c,mix(vec3(.97,.94,.86),vec3(.86,.93,.96),wet*.6)*(.78+.3*smoothstep(.09,.0,v))*(1.-.10*f),s*.86);}
      if(wet>.02){float w=nn(q*3.+vec2(0.,-time*1.4*run));c+=vec3(.25,.35,.4)*smoothstep(.70,.86,w)*wet*.6;}
      for(int k=0;k<${K};k++){float a=here[k];if(a<.03)continue;float fk=float(k);vec2 g=q*2.15+vec2(fk*3.7,fk*1.9);float hop=time*(.18+2.3*rf[k])*run;float stick=rf[k]<.4?.35*sin(time*2.2+fk)*run:0.;g.y-=hop+stick;vec2 id=floor(g);float h=hh(id+fk*13.);if(h>.16+a*.50)continue;vec2 o=vec2(hh(id+3.1+fk),hh(id+8.7+fk))*.4+.3;vec2 d=fract(g)-o;float e=length(d);float R=.21;float b=1.-smoothstep(R-.03,R,e);vec3 dc=dyes[k]*(.62+.5*smoothstep(.2,-.12,d.x*.7-d.y*.8+.02));dc+=vec3(.75)*smoothstep(.075,.02,length(d-vec2(-.07,.08)));c=mix(c*(1.-.30*(1.-smoothstep(R,R+.09,e))),dc,b);}
      c*=1.-.42*smoothstep(.72,1.,r);c+=vec3(.30)*smoothstep(.10,.0,abs(length(p/${radius.toFixed(3)}-vec2(-.22,.26))-.62))*smoothstep(.2,.9,dot(normalize(p+.0001),vec2(-.7,.7)));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
  m.toneMapped = false;
  return { mesh: new T.Mesh(new T.CircleGeometry(radius, 64), m), U };
}

// app/labs/ink-lab.js
var TWINS = [[[0, 3, 5], [1, 3, 5]], [[1, 3, 5], [1, 2, 5]], [[0, 2, 5], [0, 3, 5]], [[1, 3, 5], [1, 3, 4, 5]], [[0, 2, 4, 5], [0, 2, 5]]];
var OTHERS = [[1, 2, 4], [0, 3, 4], [2, 4, 5], [1, 4, 5]];
var HIGH = 1.9;
var WATER = 0.82;
var GOOD = 0.46;
var LOW = 0.04;
var LANES = ["1", "2", "3", "4", "?"];
var colours = (r) => r.map((k) => DYES[k].name);
var say = (l) => l.length > 1 ? l.slice(0, -1).join(", ") + " and " + l.at(-1) : l[0];
var film = (() => {
  const P = [-3, -1.1, 0.8, 2.7].map((y) => [-0.9, y + 0.3, 0]), w = (x, y) => {
    const q = water(x, y);
    return [q.o, q.h[0], q.h[1]];
  }, at = (pk, bl, a, b) => [...P, [0.15, pk, 0.4], [2.6, bl, 0.2], ...w(3.9, a), ...w(1.6, b)];
  return {
    atoms: ["Pa", "Pa", "Pa", "Pa", "Pk", "Bl", "O", "H", "H", "O", "H", "H"],
    extras: "H2O",
    keys: [[0, at(-2.7, -2.7, -3.4, -3.6)], [2.5, at(-2.7, -1.6, -2, -2.4)], [4, at(-1, -0.4, -0.8, -1)], [6.2, at(-0.8, 1, 0.7, 0.5)], [7.6, at(0.9, 1.9, 1.7, 1.5)], [10, at(1.1, 3.3, 3.2, 3)], [14, at(1.1, 3.5, 3.4, 3.1)]],
    bonds: [[0, 4, 0, 2.6], [1, 4, 3.9, 6.3], [2, 4, 7.6, 99], [0, 1, 0, 99], [1, 2, 0, 99], [2, 3, 0, 99]],
    captions: [[0, "Water climbs the paper and picks up two dyes, a blue one and a pink one.", void 0, [4, 5]], [2.6, "Blue likes the water more, so it rides straight up.", void 0, [5]], [4.4, "Pink likes the paper more, so it keeps stopping.", void 0, [4]], [7.8, "They started together, but now they are far apart.", void 0, [4, 5]], [10.6, "That is how one black ink comes apart into its colours.", 12]]
  };
})();
var notes = `
<div><h3>The idea in one sentence</h3><p>Black ink is a mixture of dyes, and water carries each one up the paper at its own speed, so the mixture comes apart.</p></div>
<div><h3>How the round works</h3><p>Someone left the elephant a note. Put a dot from each pen on the pencil line, and a drop of ink from the note in the last lane. Lower the paper until its edge touches the water, but <b>keep the pencil line above it</b>, or the ink washes off. Watch the colours climb, lift the paper out, then clip the MATCH tag to the pen that fits. Two pens are always nearly the same, and one is permanent, so its ink stays put. Afterwards, use the pens to make an ink flower. The class chart keeps every case with its colour code.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Vote early.</b> Stop the class when the colours first appear. Who changes their mind by the end?</li><li><b>Look closer.</b> Drag the magnifying glass over a colour. Which dyes move fast, and which keep stopping?</li><li><b>Lift it early.</b> Take the paper out halfway. Can you still tell the twins apart?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why draw the line in pencil and not in pen?</li><li>One pen didn’t move at all. What does that tell you about its ink? What could you use instead of water?</li><li>Did the water make the colours, or were they there all along?</li><li>Would this prove who wrote the note, or only which pen?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>This one is safe for students to do themselves. Use washable black felt tips of different brands and one permanent marker, coffee filters or filter paper, and about a centimetre of water. Test the pens first, because some separate far better than others. If you try alcohol for the permanent pen, keep it away from flames and in a well-aired room.</p></div>
<div><h3>Where it fits</h3><p>Upper primary and middle school: mixtures and how to separate them (NGSS 5-PS1-3, identifying materials by their properties, and MS-PS1-2). The Royal Society of Chemistry has a <a href="https://edu.rsc.org/outreach/crime-scene-chromatography/1607.article">crime scene chromatography</a> activity with three black pens, and <a href="https://edu.rsc.org/outreach/chromatography-how-black-is-a-black-pen/1612.article">How black is a black pen?</a></p></div>
<div><h3>What is real and what is simplified</h3><p>The distances for red, yellow and blue are close to <a href="https://openlab.citytech.cuny.edu/bio1101-seto/?p=270">class results for food dyes in salt water</a>. The other three are typical values. Real pens vary, and their colours overlap more. A run takes 10 to 20 minutes in class and about 15 seconds here. The view in the magnifying glass is a model: real molecules are far too small to see.</p></div>`;
var ink_lab_default = {
  id: "ink",
  title: "Ink detective",
  blurb: "Whose pen wrote the note? Make the ink confess.",
  topic: "Mixtures",
  thumb: "assets/ink.jpg",
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { phase: "spot", y: HIGH, goal: null, run: 0, slips: 0, box: true, pens: [], who: 0, match: -1, deep: 0, solved: false, bloom: false, told: "" };
    let runs = store.get("cases", []), cleared = null, joy = 0;
    if (!Array.isArray(runs)) runs = [];
    const rig = new T2.Group();
    group.add(rig);
    const steel = paint("#c9ced2", { metalness: 1, roughness: 0.28 }), dark = paint("#22323a", { roughness: 0.4, clearcoat: 0.6 }), wood = paint("#b9814c", { roughness: 0.5 });
    for (const s of [-1, 1]) {
      mesh(new T2.CylinderGeometry(0.075, 0.075, 7.3, 18), steel, s * 3.5, 3.65, -0.1, rig);
      mesh(new T2.CylinderGeometry(0.42, 0.48, 0.14, 32), dark, s * 3.5, 0.07, -0.1, rig);
    }
    const clear = thin({ body: 0.05 }), wall = (w, h, d, x, y, z) => {
      const m = mesh(box(w, h, d, 0.03), clear, x, y, z, rig);
      m.castShadow = false;
      m.renderOrder = 4;
    };
    mesh(box(6.5, 0.1, 1.2, 0.04), dark, 0, 0.06, 0, rig);
    wall(6.4, 1.15, 0.07, 0, 0.66, 0.53);
    wall(6.4, 1.15, 0.07, 0, 0.66, -0.53);
    wall(0.07, 1.15, 1.1, 3.18, 0.66, 0);
    wall(0.07, 1.15, 1.1, -3.18, 0.66, 0);
    const pool = new T2.MeshPhysicalMaterial({ color: "#bfe3ee", roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.42, depthWrite: false }), wet = mesh(new T2.BoxGeometry(6.3, WATER - 0.12, 1), pool, 0, (WATER + 0.12) / 2, 0, rig);
    wet.castShadow = false;
    wet.renderOrder = 3;
    const hang = new T2.Group(), paper = sheet(hang, { lanes: LANES });
    mesh(new T2.CylinderGeometry(0.1, 0.1, 7.3, 24), wood, 0, paper.h + 0.06, 0, hang).rotation.z = Math.PI / 2;
    for (const x of [-2, 0, 2]) mesh(box(0.3, 0.34, 0.22, 0.05), paint("#f0a512", { roughness: 0.3, clearcoat: 0.8 }), x, paper.h - 0.02, 0.04, hang);
    hang.userData = { mouth: paper.h, hit: [2.85, paper.h] };
    const note = makeNote(["Thanks for the", "peanuts! You’ll", "never guess who", "took them."], "?");
    group.add(note);
    const spray = flecks(group, 90), stars = LANES.slice(0, 4).map(() => {
      const s = makeStar(0.3);
      hang.add(s);
      s.visible = false;
      return s;
    });
    let starK = 0;
    const stand = new T2.Group();
    group.add(stand);
    const cup = new T2.Group();
    stand.add(cup);
    mesh(new T2.CylinderGeometry(0.2, 0.62, 1.35, 40), dark, 0, 0.67, 0, stand);
    const flower = disc(cup, 1.62), rim = mesh(new T2.TorusGeometry(1.64, 0.035, 10, 80), wood, 0, 0, 0, cup);
    rim.rotation.x = Math.PI / 2;
    cup.position.y = 1.6;
    cup.rotation.x = 0.72;
    stand.visible = false;
    let standK = 0;
    const lanes = LANES.map((l, i) => ({ i, r: 0.5, ring: 0.3, get top() {
      return S.y + paper.base - 0.42;
    }, get arrow() {
      return S.phase === "done" ? S.y + paper.h : 0;
    }, bottom: () => 1, z: 0.14, x: 0 })), filter = { x: 0, z: 0, top: 1.35, r: 1.6, ring: 1.5, bottom: () => 1, filter: true }, dots = () => paper.U.spot.value, done = () => S.phase === "done" || S.phase === "solved";
    const pattern = (i) => S.pens[i], names = (i) => i < 4 ? "Pen " + LANES[i] : "The note", recipeText = (p) => p.fixed ? "didn’t move at all" : say(colours(p.r));
    function fresh(sameCase = false) {
      if (!sameCase) {
        const [a, b] = TWINS[Math.random() * TWINS.length | 0];
        let o;
        do {
          o = OTHERS[Math.random() * OTHERS.length | 0];
        } while (o.join() === a.join() || o.join() === b.join());
        const list = [{ r: a }, { r: b }, { r: o }, { r: [1, 3, 5], fixed: true }].sort(() => Math.random() - 0.5);
        let w;
        do {
          w = Math.random() * 4 | 0;
        } while (list[w].fixed && Math.random() < 0.65);
        Object.assign(S, { pens: list, who: w, slips: 0 });
      }
      Object.assign(S, { phase: "spot", goal: HIGH, run: 0, match: -1, deep: 0, solved: false, bloom: false, told: "" });
      paper.clear();
      flower.clear();
      starK = 0;
      [...S.pens, S.pens[S.who]].forEach((p, i) => paper.ink(i, p.r, p.fixed ? 0 : 1));
      pool.color.set("#bfe3ee");
      for (const k of ["p0", "p1", "p2", "p3"]) items[k].depth = 0.3;
      items.peg.home.copy(pegHome);
      items.drop.g.visible = false;
      items.ink.g.visible = true;
      ui.note("");
      refresh();
    }
    function aside() {
      if (!stage.narrow) filter.x = stand.position.x = rig.position.x + (S.match < 2 ? 1.5 : -1.5);
    }
    function start() {
      if (S.phase !== "spot") return;
      S.phase = "run";
      S.goal = null;
      sound.pop(420, 0.08, 0.7);
      ui.note("The water is climbing. Watch the black dots…", 4);
      refresh();
    }
    function lift() {
      S.goal = HIGH;
      if (S.phase === "run" || S.phase === "full") {
        S.phase = "done";
        const up = paper.U.front.value - paper.base;
        ui.note(up < 1.7 ? "That was early, so the colours are still close together. Can you tell them apart?" : "Look at those colours! Which pen has the same pattern as the note?", 6);
        refresh();
      }
    }
    function wash() {
      if (S.phase === "washed") return;
      S.phase = "washed";
      sound.pop(160, 0.2, 0.5);
      ui.note("Oh no! The pencil line went under water, and the ink washed off. Keep the dots above the water.", 8);
      refresh();
    }
    function judge(i) {
      const a = pattern(i), b = pattern(S.who);
      if (i === S.who) {
        S.match = i;
        S.solved = true;
        S.phase = "solved";
        joy = 4;
        [520, 660, 780, 1040].forEach((f, k) => setTimeout(() => sound.pop(f), k * 110));
        S.verdict = `Case closed! Pen ${LANES[i]} wrote the note: ${a.fixed ? "neither ink moved, because both are permanent" : `${say(colours(a.r))}, just like the note`}.`;
        ui.note(S.verdict, 9);
        runs = [...runs, { p: i + 1, k: S.slips, d: a.fixed ? [] : a.r }].slice(-40);
        cleared = null;
        store.set("cases", runs);
        for (const k of ["p0", "p1", "p2", "p3"]) items[k].depth = null;
        aside();
        stand.visible = true;
        items.drop.g.visible = true;
        items.ink.g.visible = false;
        refresh();
        return true;
      }
      S.slips++;
      sound.pop(200, 0.12, 0.6);
      let why;
      if (a.fixed !== b.fixed) why = a.fixed ? `Pen ${LANES[i]} didn’t move, but the note’s ink did.` : `Pen ${LANES[i]} moved, but the note’s ink didn’t.`;
      else {
        const extra = a.r.filter((k) => !b.r.includes(k)), miss = b.r.filter((k) => !a.r.includes(k));
        why = miss.length ? `The note has ${say(colours(miss))}, and pen ${LANES[i]} doesn’t.` : `Pen ${LANES[i]} has ${say(colours(extra))}, and the note doesn’t.`;
      }
      ui.note("Not that one. " + why, 7);
      refresh();
      return false;
    }
    const pegHome = V(0, 0, 0), eye = new Float32Array(6), LR = 0.88, glass = lens(LR), view = V(0, 0, 0), dir = V(0, 0, 0);
    const hands = createHands({ stage, elephant, group, rules: {
      say: (s) => ui.note(s, 4.5),
      loud: () => S.phase === "run",
      depth: 0.3,
      reach: 3.4,
      can: (i) => i.key === "sheet" ? ["spot", "run", "full"].includes(S.phase) : i.key === "peg" ? S.phase === "done" : !(S.bloom && (i.pen !== void 0 || i.key === "drop")),
      targets: (i) => i?.key === "lens" ? [] : i?.key === "peg" ? lanes.slice(0, 4) : i?.key === "drop" ? [filter] : i?.pen !== void 0 ? S.solved ? [filter] : [lanes[i.pen]] : [lanes[4]],
      best: (i) => i.key === "peg" ? lanes[S.guess ?? 0] : i.key === "drop" || S.solved ? filter : i.pen !== void 0 ? lanes[i.pen] : lanes[4],
      refuse(i, t) {
        if (t.filter) return i.key === "drop" ? flower.used ? "" : "Stamp some ink on the filter first." : flower.full() ? "Three rings is plenty. Now drip some water in the middle." : "";
        if (i.key === "peg") return "";
        if (S.phase === "washed") return "That sheet is spoiled. Take a new one.";
        if (S.phase !== "spot") return "The paper is already wet. Finish this run first.";
        return dots()[t.i] ? `${names(t.i)} already has its dot.` : "";
      },
      flow(i, t, dt) {
        i.time += dt;
        if (t.filter) {
          if (i.time < 0.42) return false;
          if (i.key === "drop") {
            S.bloom = true;
            sound.pop(700, 0.1, 0.6);
            ui.note("Watch it open up…", 5);
          } else {
            const p = S.pens[i.pen];
            flower.ring(p.r, p.fixed ? 0 : 1);
            sound.pop(300 + i.pen * 60, 0.1);
            ui.note(flower.full() ? "Three rings! Now drip water in the middle." : `A ring of dots from pen ${LANES[i.pen]}. Add another, or drip water in the middle.`, 4);
          }
          refresh();
          return true;
        }
        const s = dots(), k = clamp((i.time - 0.12) / 0.35, 0, 1);
        s[t.i] = Math.max(s[t.i], k);
        if (k >= 1) {
          sound.pop(280 + t.i * 50, 0.1);
          const n = [...s].filter((v) => v > 0).length;
          ui.note(t.i === 4 ? "A drop of ink from the note itself." : `Pen ${LANES[t.i]}. Looks black, just like the others…`, 3);
          if (n === 5) ui.note("All five look the same. Now lower the paper until its edge touches the water.", 6);
          refresh();
          return true;
        }
        return false;
      },
      onDrop(i, t) {
        if (i.key !== "peg") return;
        if (judge(t.i)) items.peg.home.set(rig.position.x + paper.laneX(t.i), HIGH + 0.02, 0.22);
      },
      placeSlide(i) {
        i.pos.set(rig.position.x, S.y, 0);
      },
      onSlide(i, y) {
        if (S.goal !== null) S.goal = null;
        const s = dots(), ok = S.phase !== "spot" || s[4] > 0 && [...s].filter((v) => v > 0).length > 1;
        if (!ok && y < HIGH - 0.3 && !ui.text) ui.note(s[4] ? "Add a dot from at least one pen first." : "Put the dots on first, including the ink from the note.", 4);
        S.want = clamp(y, ok ? LOW : HIGH - 0.3, HIGH);
      },
      next(all) {
        const s = dots();
        if (S.phase === "spot") {
          const k = [0, 1, 2, 3].find((k2) => !s[k2]);
          if (k !== void 0) return { key: "p" + k, to: lanes[k] };
          if (!s[4]) return { key: "ink", to: lanes[4] };
          return { key: "sheet", to: filter, down: true };
        }
        if (S.phase === "full") return { key: "sheet", to: filter };
        if (S.phase === "done") return all || hands.idle > 9 ? { key: "peg", to: lanes[S.who], go: () => pin(S.who) } : null;
        if (S.solved && !S.bloom) return flower.used < 2 ? { key: "p" + (S.who + flower.used) % 4, to: filter } : { key: "drop", to: filter };
        return null;
      }
    } }), items = hands.items;
    [0, 1, 2, 3].forEach((i) => hands.add("p" + i, makePen(LANES[i]), { kind: "pour", name: "Pen " + LANES[i], pen: i, tilt: 1.15, stream: { off: true } }));
    hands.add("ink", makeDropper("#17181b"), { kind: "pour", name: "Ink from the note", tilt: 2.5, stream: { r: 0.02, color: "#17181b", dense: 0.95 } });
    hands.add("drop", makeDropper("#7fc8ea"), { kind: "pour", name: "Water", tilt: 2.6, stream: { r: 0.035, color: "#bfe6f7", dense: 0.3 } });
    const sh = hands.add("sheet", hang, { kind: "slide", name: "Paper", onAuto() {
      if (S.phase !== "spot") return lift();
      const s = dots();
      if (s[4] > 0 && [...s].filter((v) => v > 0).length > 1) S.goal = GOOD;
      else ui.note("Put the dots on first, including the ink from the note.", 4);
    } });
    sh.hit.scale.z = 0.06;
    hands.add("peg", makePeg(), { kind: "place", name: "Match!", depth: 0.3, onAuto(t) {
      if (S.phase === "done" && t) pin(t.i);
    } });
    const pin = (i) => {
      if (judge(i)) items.peg.home.set(rig.position.x + paper.laneX(i), HIGH + 0.02, 0.22);
    };
    const mag = hands.add("lens", makeLens(LR, glass.mesh), { kind: "pour", name: "Magnifying glass", stay: true, depth: 1.5, tilt: 0, onAuto() {
      S.peek = 5;
      S.peekLane = ((S.peekLane ?? -1) + 1) % 5;
    } });
    const look = V(0, 0, 0), GOLD = DYES.map((d) => d.hex);
    function magnify(dt, t) {
      const u = glass.U, held = hands.held === mag || S.peek > 0;
      if (S.peek > 0) {
        S.peek -= dt;
        const x2 = rig.position.x + paper.laneX(S.peekLane), up = Math.max(0.1, paper.U.front.value - paper.base), y2 = S.y + paper.base + (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(S.peek * 1.3))) * Math.min(up, 3.2);
        (S.peekAt ||= mag.pos.clone()).lerp(dir.set(x2 + 0.05, y2 - mag.model.userData.eye, 1.2), damp(5, dt));
        mag.pos.copy(S.peekAt);
        mag.g.position.copy(mag.pos);
        if (S.peek <= 0) S.peekAt = null;
      }
      glass.mesh.getWorldPosition(view);
      dir.copy(view).sub(stage.camera.position);
      const onStand = stand.visible && standK > 0.9 && view.y < 3 && view.z > stand.position.z - 1.6;
      const k = (-0 - stage.camera.position.z) / dir.z, x = stage.camera.position.x + dir.x * k - rig.position.x, y = stage.camera.position.y + dir.y * k - S.y;
      eye.fill(0);
      let lane = -1;
      if (!onStand && Math.abs(x) < paper.w / 2 && y > 0 && y < paper.h) lane = paper.at(x, y, eye);
      const front = paper.U.front.value;
      for (let i = 0; i < 6; i++) u.here.value[i] += ((held ? eye[i] : 0) - u.here.value[i]) * damp(7, dt);
      u.wet.value += ((front > y && y > 0 && Math.abs(x) < paper.w / 2 ? 1 : 0) - u.wet.value) * damp(6, dt);
      u.run.value += ((S.phase === "run" && lane >= 0 && !(lane < 5 && (lane === 4 ? S.pens[S.who] : S.pens[lane])?.fixed) ? 1 : S.phase === "run" ? 0 : 0.12) - u.run.value) * damp(4, dt);
      u.time.value += dt;
      u.move.value.set(x * 3, y * 3);
      if (held && lane >= 0 && !ui.text) {
        let b = -1;
        eye.forEach((v, i) => {
          if (v > 0.07 && (b < 0 || v > eye[b])) b = i;
        });
        if (b >= 0 && (lane === 4 ? S.pens[S.who] : S.pens[lane]).fixed && front > paper.base + 0.4) S.lensSay = "This ink won’t dissolve in water, so it stays put.";
        else if (b >= 0 && front > paper.base + 0.4) {
          const d = DYES[b];
          S.lensSay = d.rf > 0.6 ? `${cap(d.name)} loves the water, so it rides along.` : d.rf < 0.3 ? `${cap(d.name)} clings to the paper, so it hardly moves.` : `${cap(d.name)} likes both, so it ends up in the middle.`;
        } else S.lensSay = "";
      } else if (!held) S.lensSay = "";
    }
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    const lab = {
      hands,
      state: S,
      keys: ["p0", "p1", "p2", "p3", "ink", "sheet", "lens", "drop"],
      extraKeys: [0, 1, 2, 3].map((i) => [`Say pen ${LANES[i]} matches the note`, () => {
        if (S.phase === "done" && judge(i)) items.peg.home.set(rig.position.x + paper.laneX(i), HIGH + 0.02, 0.22);
      }]),
      keyName: (i) => i.pen !== void 0 ? `Use pen ${LANES[i.pen]}` : { ink: "Add a drop of ink from the note", sheet: S.phase === "spot" ? "Lower the paper into the water" : "Lift the paper out", lens: "Look through the magnifying glass", drop: "Drip water on the filter" }[i.key],
      layout(n) {
        const P = n ? { rig: 0, note: [3, 4], stand: [0, 6.1], p: [[-3.9, 3.2], [-3.1, 3.5], [-2.3, 3.2], [-1.5, 3.5]], ink: [0.9, 3.6], drop: [2.3, 6.6], lens: [4.2, 1], peg: [-2.6, 5.6] } : { rig: 0, note: [7.5, 1.7], stand: [0, 1.9], p: [[-7.6, 2.3], [-6.75, 2.5], [-5.9, 2.3], [-5.05, 2.5]], ink: [5, 2.5], drop: [3.5, 2.7], lens: [-5.6, -1.6], peg: [-3.4, 2.5] };
        rig.position.x = P.rig;
        lanes.forEach((l, i) => {
          l.x = P.rig + paper.laneX(i);
        });
        note.position.set(P.note[0], 0, P.note[1]);
        note.rotation.y = n ? -0.12 : -0.22;
        note.scale.setScalar(n ? 0.74 : 1);
        stand.position.set(P.stand[0], 0, P.stand[1]);
        Object.assign(filter, { x: P.stand[0], z: P.stand[1] });
        if (S.match >= 0) aside();
        pegHome.set(P.peg[0], 0, P.peg[1]);
        const pk = S.match >= 0 ? [P.rig + paper.laneX(S.match), 0.22, HIGH + 0.02] : P.peg;
        hands.layout({ ...Object.fromEntries(P.p.map((q, i) => ["p" + i, q])), ink: P.ink, drop: P.drop, lens: P.lens, peg: pk, sheet: [P.rig, 0, S.y] });
        elephant.place(...n ? [-3.7, -4.2, 0.34] : [6.6, -3.6, -0.34]);
      },
      frame: (n) => ({ tall: n ? 9.8 : 7.3, wide: n ? 10 : 17.8, lift: n ? 3.4 : 3.1, z: n ? 1 : 0.3, pitch: n ? 0.1 : 0.02, speed: 1.7, pad: n ? 1.5 : 1.42 }),
      tick(dt, t) {
        const running = S.phase === "run", lit = S.box && (running || S.phase === "full" || done());
        stage.dim = lit ? 0.6 : 0;
        stage.darkGlow = 0.05;
        const bright = stage.quality ? 0.85 : 0.34;
        joy = Math.max(0, joy - dt);
        hands.tick(dt, t);
        if (S.goal !== null) {
          S.y += (S.goal - S.y) * damp(3.2, dt);
          if (Math.abs(S.goal - S.y) < 0.01) {
            S.y = S.goal;
            S.goal = null;
          }
        } else if (S.want !== void 0 && hands.held === sh) S.y += (S.want - S.y) * damp(14, dt);
        else {
          S.want = void 0;
          if (S.phase === "spot" && S.y < HIGH && S.y > WATER) S.y += (HIGH - S.y) * damp(5, dt);
        }
        const under = WATER - S.y, U = paper.U;
        if (under > 0.02 && S.phase === "spot") start();
        if (S.phase === "run" && under > paper.base - 0.14) {
          S.deep += dt;
          if (S.deep > 0.22) wash();
        } else S.deep = 0;
        if ((S.phase === "run" || S.phase === "full") && under < -0.15) lift();
        if (S.phase === "washed") {
          U.wash.value = Math.min(1, U.wash.value + dt * 0.8);
          pool.color.lerp(look.set ? new T2.Color("#5d5a72") : pool.color, damp(1.2, dt));
          if (hands.held !== sh && S.goal === null && S.y < HIGH - 0.01 && U.wash.value >= 1) S.goal = HIGH;
        }
        if (under > 0) U.front.value = Math.max(U.front.value, Math.min(under + 0.02, 1.2));
        if (S.phase === "run" && under > 0) {
          const h = U.front.value - 0.3;
          U.front.value = Math.min(4.5, U.front.value + dt * 0.6 / (Math.max(0, h) + 0.22));
          S.run += dt;
          if (U.front.value >= 4.48) {
            S.phase = "full";
            ui.note("The water has nearly reached the top. Lift the paper out!", 6);
            refresh();
          }
        }
        U.time.value += dt;
        U.glow.value += ((lit ? bright : 0) - U.glow.value) * damp(2.2, dt);
        sh.pos.y = S.y;
        sh.g.position.set(rig.position.x, S.y, 0);
        standK += ((stand.visible ? 1 : 0) - standK) * damp(4, dt);
        if (!S.solved && standK < 0.02) stand.visible = false;
        else if (!S.solved) {
          standK *= 0.8;
        }
        stand.scale.setScalar(Math.max(1e-3, standK));
        flower.U.glow.value += ((S.solved && S.box ? bright : 0) - flower.U.glow.value) * damp(2.4, dt);
        if (S.bloom) {
          const f = flower.U.front;
          f.value = Math.min(1.75, f.value + dt * 0.24 / (f.value + 0.28));
          if (f.value >= 1.7 && S.told !== "flower") {
            S.told = "flower";
            joy = 2;
            ui.note("An ink flower! Every petal was hiding in black ink.", 8);
            refresh();
          }
        }
        magnify(dt, t);
        starK += ((S.solved ? 1 : 0) - starK) * damp(5, dt);
        stars.forEach((s, i) => {
          s.visible = S.match === i && starK > 0.02;
          s.position.set(paper.laneX(i), paper.h - 0.55, 0.12);
          s.scale.setScalar(starK || 1e-3);
          s.rotation.y = Math.sin(t * 1.4) * 0.5;
        });
        spray.tick(dt, joy > 3.2 ? 60 : 0, 4, GOLD, lanes[Math.max(0, S.match)].x, HIGH + 3.6, 0.3);
        if (running) sound.hiss(0.025, 1500);
        const act = hands.held || hands.busy;
        if (act) look.copy(act.pos).setY(act.pos.y + 1);
        else if (running || S.phase === "full") look.set(rig.position.x, S.y + paper.U.front.value, 0.2);
        else if (S.bloom) look.set(stand.position.x, 1, stand.position.z);
        else look.copy(stage.camera.position);
        return { wow: joy > 0 ? 0.95 : running && U.front.value > 1.4 ? 0.4 : 0, look, quiet: running || S.bloom && flower.U.front.value < 1.7 };
      },
      hint() {
        if (S.lensSay) return S.lensSay;
        const s = dots(), n = [...s].filter((v) => v > 0).length;
        if (S.phase === "spot") {
          if (!n) return "Who wrote the note? Make a dot with each pen.";
          if (!s[4]) return n < 4 ? "Keep going: one dot from every pen." : "Now add a drop of ink from the note.";
          return n < 5 ? "Test every pen, or lower the paper now." : "Lower the paper into the water. Keep the dots dry!";
        }
        if (S.phase === "run") return paper.U.front.value < 1.3 ? "The water is climbing. Watch the black dots…" : "Black was never just black! Try the magnifying glass.";
        if (S.phase === "full") return "The colours are apart. Lift the paper out.";
        if (S.phase === "washed") return "The ink washed off. Take a new sheet and keep the line dry.";
        if (S.phase === "done") return "Which pen has the same colours as the note? Put the MATCH! tag on it.";
        return S.bloom ? "Every colour was hiding in black ink." : flower.used ? "Add another ring, or drip water in the middle." : "Now make an ink flower! Press a pen on the round paper.";
      },
      buttons: () => [...S.phase !== "spot" ? [{ label: "Light box", on: S.box, go: () => {
        S.box = !S.box;
        refresh();
      } }] : [], ...S.solved && S.told === "flower" ? [{ label: "New flower", go: () => {
        flower.clear();
        S.bloom = false;
        S.told = "";
        refresh();
      } }] : [], ...S.phase === "washed" ? [{ label: "New sheet", main: true, go: () => {
        sound.pop(500);
        fresh(true);
      } }] : S.solved ? [{ label: "New case", main: true, go: () => fresh() }] : []],
      choices: (i) => i.key === "peg" && S.phase === "done" ? lanes.slice(0, 4).map((l) => ({ label: "Pen " + LANES[l.i], target: l })) : null,
      noGoggles: true,
      step() {
        const s = dots();
        return S.phase === "spot" ? [[0, 1, 2, 3].some((k) => !s[k]) ? 1 : !s[4] ? 2 : 3, 5] : S.phase === "run" ? [3, 5] : S.phase === "full" ? [4, 5] : S.phase === "done" ? [5, 5] : null;
      },
      restart: () => !S.solved && S.phase !== "washed" && (S.phase !== "spot" || [...dots()].some((v) => v > 0)) ? () => fresh(true) : null,
      stats: () => null,
      chart: {
        empty: "Every closed case lands here, with the colours that gave the pen away.",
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
          store.set("cases", runs);
        },
        html: () => [...runs].reverse().map((r, i) => `<li><div class="t"><span>Case ${runs.length - i}: pen ${+r.p}</span><b>${+r.k ? `${+r.k} wrong` : "First try"}</b></div><div class="bar six">${(r.d || []).length ? r.d.map((k) => `<s style="background:${DYES[k]?.hex || "#ccc"}"></s>`).join("") : '<s style="background:#17181b"></s>'}</div><div class="t"><span>${(r.d || []).length ? cap(say(r.d.map((k) => DYES[k]?.name).filter(Boolean))) : "didn’t move at all"}</span></div></li>`).join("")
      },
      debug: { S, paper, flower, fresh, judge, glass }
    };
    lab.layout(stage.narrow);
    fresh();
    S.y = HIGH;
    return lab;
  }
};
export {
  ink_lab_default as default
};
