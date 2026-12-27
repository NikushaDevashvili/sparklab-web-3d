// Experiment 5: turn a crank to split water, mix the two gases in a small rocket, and measure which mix gives the strongest pop.
import * as T from 'three';
import { V, clamp, mix, damp, ease, store } from '../core/util.js';
import { mesh, paint, makeCrank, makeRocket, makePad, makeButton, makeMeter, makeGoggles } from '../core/kit.js';
import { createHands } from '../core/hands.js';
import { createFlame, embers } from '../core/flame.js';
import { puffs, flecks } from '../core/fx.js';
import { sound } from '../core/sound.js';
import { water } from '../core/molecules.js';
import { splitter, TUBE, DOCK, CAP } from '../core/cell.js';
// How strong the pop is for each mix, out of 10. Full mixes of six parts are the relative loudness values in the Florida Solar Energy Center / US Department of Energy "Mini Rockets" sheet.
const POWER = [0, 2, 4, 7, 10, 7, 0]; // by parts of hydrogen out of six
function power(h, o) { const n = h + o; if (!n) return 0; const x = h / n * 6, i = Math.min(5, Math.floor(x)); return (POWER[i] + (POWER[i + 1] - POWER[i]) * (x - i)) * n / 6; }
function leftover(h, o) { const n = Math.min(h / 2, o); return { h: h - 2 * n, o: o - n }; }

const FULL = 6, SIZE = 1.25, NOSE = 2.1 * SIZE, tidy = p => Math.round(p * 10) / 10;
const film = (() => {
  const W = (x, y) => { const q = water(x, y); return [q.o, q.h[0], q.h[1]]; }, a = [...W(-3.4, 2), ...W(-3.4, -.6)], b = [...W(-1.4, 2.1), ...W(-1.4, -.5)];
  const split = [[2.6, 1.3, 0], [-3.4, 2.9, 0], [-2.7, 2.9, 0], [3.8, 1.3, 0], [-3.6, -.6, 0], [-2.9, -.6, 0]], close = [[.4, .9, 0], [-1.2, 2.2, 0], [-.5, 2.2, 0], [1.6, .9, 0], [-1.1, -.5, 0], [-.4, -.5, 0]], end = [...W(-1.7, 1.2), ...W(1.9, 1.2)], far = [...W(-3.6, 3.1), ...W(3.6, 3.4)];
  return { atoms: ['O', 'H', 'H', 'O', 'H', 'H'], extras: 'H2O', keys: [[0, a], [2.6, b], [3.6, b], [6, split], [8.6, close], [9.6, close], [10.4, end], [12.4, end], [15.5, far]],
    bonds: [[0, 1, 0, 3.7], [0, 2, 0, 3.7], [3, 4, 0, 3.7], [3, 5, 0, 3.7], [1, 2, 5.4, 9.6], [4, 5, 5.4, 9.6], [0, 3, 5.4, 9.6, 2], [0, 1, 10.3, 99], [0, 2, 10.3, 99], [3, 4, 10.3, 99], [3, 5, 10.3, 99]],
    captions: [[0, 'Two water molecules. Each one has two hydrogens and one oxygen: H₂O.'], [2.6, 'Your cranking sends electricity through the water and pulls them apart.'], [5.6, 'Now there are two pairs of hydrogen but only one pair of oxygen. So one tube fills twice as fast.', undefined, [1, 2, 4, 5]], [8.8, 'Mix the gases and add a spark. Bang! They snap back together as water.', 12.4], [12.4, 'All the energy from your cranking comes out at once. What is left is just water.']] };
})();
const notes = `
<div><h3>The idea in one sentence</h3><p>Electricity splits water into two parts hydrogen and one part oxygen, and putting them back together in that same recipe gives the energy back in one go.</p></div>
<div><h3>How the round works</h3><p>Turn the crank to split the water. Hold the rocket on a tap and it fills one gulp (10 ml) at a time, six in all. Stand it on the pad and press the button. The board behind the pad measures the strength of the pop from 0 to 10. <b>The class chart is a graph with one column for each of the seven full mixes</b>, blank until someone tests it, so teams can share the work and find the peak together.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Predict first.</b> Look at how fast the two tubes fill. What does that tell you about the best mix?</li><li><b>Test like scientists.</b> Give each team a different mix, then read the graph. Where is the peak, and why there?</li><li><b>Only hydrogen.</b> It’s rocket fuel, so why does it hardly move?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Where did the energy for the flight come from? Trace it back to someone’s breakfast.</li><li>What is the mist behind the rocket made of?</li><li>In a mix of 5 hydrogen and 1 oxygen, which gas is left over?</li><li>Why does the water turn blue on one side and orange on the other?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Hydrogen and oxygen mixtures explode. This is for a trained adult with a tested procedure, using only a few millilitres at a time in a soft plastic pipette bulb, never glass or a sealed container. Wear eye protection, protect ears, keep flames away from the gas supply, and never point a rocket at anyone. Our rocket is far bigger than a safe real one. Splitting the water with a 9 V battery is the student-friendly part. Use sodium sulfate or baking soda in the water, never table salt, which can give off chlorine.</p></div>
<div><h3>Where it fits</h3><p>Middle and high school: atoms rearranging (NGSS MS-PS1-5), energy changing form (MS-PS3-5) and reaction ratios (HS-PS1-7). The Royal Society of Chemistry splits water with a colour-changing indicator in <a href="https://edu.rsc.org/experiments/exploding-bubbles-of-hydrogen-and-oxygen/752.article">exploding bubbles</a>. For the rockets, see this <a href="https://serc.carleton.edu/sp/mnstep/activities/26400.html">classroom lab</a>, the <a href="https://www1.eere.energy.gov/education/pdfs/solar_minirockets.pdf">US Department of Energy mini rockets sheet</a> and <a href="https://science.cleapss.org.uk/Resource-Info/PP008-Preparing-and-Firing-Microscale-Hydrogen-Oxygen-Rockets.aspx">CLEAPSS safety guidance</a>.</p></div>
<div><h3>What is real and what is simplified</h3><p>The two-to-one split and the indicator colours are real, and the strengths are the relative loudness of each mix in the Department of Energy sheet, shown as height. Part-full rockets are our own estimate. The parachute is ours, to bring the rocket back. Making this much gas by hand would take far longer. Real tubes read slightly under two to one, because a little oxygen dissolves. Each molecule in the rocket stands for a very, very large number of them.</p></div>`;

export default {
  id: 'rocket', title: 'Water rocket', blurb: 'Split water, then find the mix with the strongest pop.', topic: 'Gases and ratios', thumb: 'assets/rocket.jpg', lamp: true, notes, film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { load: [], at: 'bench', w: 0, push: 0, auto: 0, angle: 0, sat: false, shots: 0, told: '' }; let runs = store.get('rockets', []), cleared = null, joy = 0, F = null, spark = 0; if (!Array.isArray(runs)) runs = [];
    const count = k => S.load.filter(x => x === k).length, mixText = (h, o) => `${h} hydrogen, ${o} oxygen`;
    const cell = splitter(group), pad = makePad(); group.add(pad); const meter = makeMeter({ zero: .46 + NOSE, step: .4 }); group.add(meter);
    const wires = [['#d8232f', .3], ['#20262b', -.3]].map(([c]) => { const m = new T.Mesh(new T.BufferGeometry(), paint(c, { roughness: .45, clearcoat: .4 })); m.castShadow = true; group.add(m); return m; });
    const fire = createFlame(group, stage); fire.tint('#7fb8ff', '#ffe0a8'); fire.group.rotation.z = Math.PI; fire.group.scale.setScalar(.62); const sparks = embers(group, stage, 200), mist = puffs(group, stage, { count: 90 }), drops = flecks(group, 90);
    const taps = [0, 1].map(i => ({ i, z: 0, top: DOCK, gap: -.5, snug: true, hold: true, r: 1.05, ring: .5, bottom: () => 1 })), stand = { place: true, z: 0, top: .66, r: 1.3, ring: .9, bottom: () => 0 }, bench = V(0, 0, 0), padAt = V(0, 0, 0);
    const put = where => { S.at = where; it.home.copy(where === 'pad' ? padAt : bench); }, reload = list => { S.load = list; rocket.userData.fill(list); refresh(); };
    function gulp(i) { cell.gas[i] = Math.max(0, cell.gas[i] - 1); reload([...S.load, i ? 'O' : 'H']); sound.pop(i ? 380 : 620, .1, 1.5); const h = count('H'), o = count('O'); ui.note(S.load.length >= FULL ? `Full: ${mixText(h, o)}. Off to the launch pad!` : `In the rocket: ${mixText(h, o)}.`, 3.5); }
    function launch() {
      if (F) return; if (!elephant.goggles) { ui.note('Goggles first! Then we can launch.', 4); return; } if (S.at !== 'pad') { ui.note(S.load.length ? 'Stand the rocket on the launch pad first.' : 'Fill the rocket with gas, then stand it on the launch pad.', 4); return; }
      const h = count('H'), o = count('O'), p = power(h, o); F = { ph: 'count', t: 0, h, o, p, small: p < 1, said: 0, y: padAt.y, top: Math.max(padAt.y + .12, meter.userData.at(p) - NOSE) }; meter.userData.mark(null); S.press = 1; sound.pop(140, .2, .7); refresh();
    }
    function result() {
      const { h, o, p } = F, L = leftover(h, o), full = h + o === FULL, first = full && !runs.some(r => +r.h === h && +r.o === o); let s;
      if (!o) s = 'Hardly a pop: 0. Hydrogen needs oxygen to burn, and there was none.'; else if (!h) s = 'Nothing: 0. Oxygen helps things burn, but it isn’t a fuel.'; else if (h === 2 * o) s = full ? 'Strength 10, the strongest there is! Two parts hydrogen to one part oxygen. That’s H₂O, water’s own recipe.' : `Strength ${tidy(p)}. The recipe is spot on, but the rocket wasn’t full. Try the same mix with six gulps.`;
      else s = `Strength ${tidy(p)}. ${L.h > L.o ? 'Some hydrogen was left with no oxygen to join.' : 'Some oxygen was left with no hydrogen to join.'}${full ? '' : ' The rocket wasn’t full, either.'}`;
      S.verdict = s; ui.note(s, 9); runs = [...runs, { h, o, p: tidy(p) }].slice(-60); cleared = null; store.set('rockets', runs); S.shots++; if (first) S.mark = 1; meter.userData.mark(p); refresh();
    }
    const hands = createHands({ stage, elephant, group, rules: {
      say: s => ui.note(s, 4), loud: () => S.w > .5 || !!F, depth: .4, reach: 4.2, can: i => !F || i.key === 'crank', targets: i => i?.key === 'rocket' ? [...taps, ...(S.at === 'pad' ? [] : [stand])] : [stand], best: () => S.load.length >= FULL ? stand : cell.gas[0] >= 1 && count('H') < 4 ? taps[0] : cell.gas[1] >= 1 ? taps[1] : taps[0],
      refuse(i, t) { if (t === stand) return S.load.length ? '' : 'The rocket is empty. Fill it at the taps first.'; if (!elephant.goggles) return 'Goggles first!'; if (S.load.length >= FULL) return 'The rocket is full. Take it to the launch pad.'; if (cell.gas[t.i] < 1) return `Not enough ${t.i ? 'oxygen' : 'hydrogen'} yet. Turn the crank!`; return ''; },
      onDrop(i, t) { put('pad'); sound.pop(260, .12, .8); ui.note('Ready! Press the big red button.', 5); refresh(); },
      flow(i, t, dt) { if (S.at === 'pad') put('bench'); i.time += dt; if (i.time < .62) return false; i.time = .02; if (cell.gas[t.i] < 1) { ui.note(`That’s all the ${t.i ? 'oxygen' : 'hydrogen'} for now. Turn the crank for more.`, 3.5); return true; } gulp(t.i); return S.load.length >= FULL || (hands.held !== i && !(S.fill && count(t.i ? 'O' : 'H') < S.fill) && !(S.fill = 0)); },
      onTurn(i, d, auto) { if (!elephant.goggles) { if (S.told !== 'gog') { S.told = 'gog'; ui.note('Goggles first! Then turn the crank.', 4); } i.shake = .3; return; } if (auto) S.auto = 4.5; else { S.push += Math.abs(d); if (Math.abs(d) > .002) S.dir = Math.sign(d); } },
      onTap: launch, onGoggles() { S.told = ''; refresh(); },
      next(all) { if (!elephant.goggles) return { key: 'goggles', to: stand }; if (F) return null; if (S.at === 'pad') return { key: 'fire', to: stand, press: true }; if (S.load.length >= FULL) return { key: 'rocket', to: stand }; if (cell.gas[0] < 3.9 && !S.load.length) return { key: 'crank', to: stand }; if (!all && S.load.length && hands.idle < 7) return null; const t = cell.gas[0] >= 1 && (S.load.length < 3 || cell.gas[1] < 1) ? taps[0] : cell.gas[1] >= 1 ? taps[1] : null; return t ? { key: 'rocket', to: t, go: () => { S.fill = 3; hands.auto('rocket', t); } } : { key: 'crank', to: stand }; }
    } }), items = hands.items;
    hands.add('goggles', makeGoggles(), { kind: 'goggles', name: 'Safety goggles' }).hit.scale.z = .5; const crank = makeCrank(), rocket = Object.assign(new T.Group(), {}), hull = makeRocket(), button = makeButton(); hull.scale.setScalar(SIZE); rocket.add(hull); rocket.userData = { ...hull.userData, hit: [.75, 2.6] }; hands.add('crank', crank, { kind: 'turn', name: 'Turn the crank', cy: crank.userData.cy, hit: [1.0, 2.3] }); const it = hands.add('rocket', rocket, { kind: 'pour', name: 'Rocket', tilt: -.0001, stream: { off: true }, grip: 2.3, again: true }); hands.add('fire', button, { kind: 'tap', name: 'Launch' });
    const look = V(0, 0, 0), GOLD = ['#ffd54a', '#ff6b5a', '#5ad1ff', '#8be06a', '#c08cff'];
    function fly(dt, t) {
      F.t += dt;
      if (F.ph === 'count') { const n = 3 - Math.floor(F.t / .75); if (n !== F.said && n > 0) { F.said = n; ui.note(n + '…', 1); sound.pop(300 + (3 - n) * 90, .14, 1.1); } it.pos.copy(padAt); it.pos.x += Math.sin(t * 60) * .012 * F.t; if (F.t > 2.25) { F.ph = 'up'; F.t = 0; reload([]); ui.note(F.small ? '' : 'Bang!', 1); sound.pop(F.small ? 200 : 70, F.small ? .1 : .16 + F.p * .022, .4); spark = F.small ? .2 : .4 + F.p * .06; F.v = Math.sqrt(2 * 9 * (F.top - padAt.y)); F.T = F.v / 9; } }
      else if (F.ph === 'up') { const u = Math.min(F.t, F.T); F.y = padAt.y + F.v * u - 4.5 * u * u; const k = u / F.T; it.pos.set(padAt.x, F.y, padAt.z); it.tiltNow = 0; if (F.t >= F.T) { F.ph = 'down'; F.t = 0; F.y0 = F.y; F.x0 = it.pos.x; F.z0 = padAt.z; if (F.p > 9.9) { joy = 4; F.party = 1; [520, 660, 780, 1040].forEach((f, i) => setTimeout(() => sound.pop(f), i * 110)); } else if (!F.small) { joy = 1.4; sound.pop(330 + F.p * 40, .14); } result(); } }
      else { const small = F.small, fall = small ? 4 * F.t * F.t : 0, open = small ? 0 : ease(clamp(F.t / .55, 0, 1)); F.y = small ? Math.max(padAt.y, F.y0 - fall) : Math.max(0, F.y0 - 2.5 * Math.max(0, F.t - .25) - .4 * F.t); const k = small ? 0 : ease(clamp((F.y0 - F.y) / F.y0, 0, 1)); it.pos.set(mix(F.x0, bench.x, k) + (small ? 0 : Math.sin(F.t * 2.1) * .35 * (1 - k)), F.y, mix(F.z0, bench.z, k)); it.tiltNow = small ? 0 : Math.sin(F.t * 2.1 + .6) * .14 * (1 - k); rocket.userData.chute(open * clamp(F.y / .5, 0, 1)); if (small ? F.y <= padAt.y : F.y <= .001) { put('bench'); rocket.userData.chute(0); it.tiltNow = 0; F = null; sound.pop(200, .07, .8); refresh(); } }
      it.g.position.copy(it.pos); it.g.rotation.z = it.tiltNow;
    }
    const lab = {
      hands, state: S, keys: ['goggles', 'crank', 'rocket', 'fire'], extraKeys: [], keyName: i => ({ goggles: 'Put on the goggles', crank: 'Turn the crank', rocket: 'Rocket', fire: 'Launch' })[i.key], targetsFor: i => i.key === 'rocket' ? [[taps[0], 'the hydrogen tap (one gulp)'], [taps[1], 'the oxygen tap (one gulp)'], [stand, 'the launch pad']].map(([target, label]) => ({ target, label })) : null,
      layout(n) {
        const P = n ? { cell: [-1.75, -.2], pad: [3.0, .4], crank: [-3.3, 4.2], rocket: [.2, 4.4], fire: [3.1, 4.4], gog: [-1.4, 7.0] } : { cell: [-2.7, 0], pad: [3.5, .3], crank: [-6.8, 1.3], rocket: [1.0, 2.9], fire: [5.9, 2.7], gog: [-3.6, 3.7] };
        cell.group.position.set(P.cell[0], 0, P.cell[1]); taps.forEach((t, i) => Object.assign(t, { x: P.cell[0] + (i ? TUBE : -TUBE), z: P.cell[1] })); pad.position.set(P.pad[0], 0, P.pad[1]); padAt.set(P.pad[0], pad.userData.top, P.pad[1]); Object.assign(stand, { x: P.pad[0], z: P.pad[1] }); bench.set(P.rocket[0], 0, P.rocket[1]);
        meter.position.set(P.pad[0] + (n ? 1.05 : 1.5), 0, P.pad[1] - (n ? 1.3 : 1.0)); const h = S.at === 'pad' ? padAt : bench; hands.layout({ goggles: P.gog, crank: P.crank, rocket: [h.x, h.z, h.y], fire: P.fire }); elephant.place(...(n ? [-1.6, -5.6, .1] : [1.15, -4.6, .02]));
        wires.forEach((m, i) => { const s = i ? -1 : 1, e = V(P.cell[0] + (i ? -TUBE : TUBE), .12, P.cell[1] + .95), c = n ? [V(P.crank[0] + s * .3, .3, P.crank[1] - .7), V(P.crank[0] + .4 + s * .3, .07, P.crank[1] - 1.8), V(e.x - .3, .07, e.z + .9), e] : [V(P.crank[0] + 1, .3 + i * .1, P.crank[1] - .1 - i * .3), V(P.crank[0] + 1.6, .07, P.crank[1] - .1 - i * .45), V(e.x - 1.0, .07, e.z + .55 + (i ? 0 : .35)), V(e.x - .1, .08, e.z + .3), e]; m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(c), 60, .055, 10); });
      },
      frame: n => ({ tall: n ? 11.8 : 7.4, wide: n ? 10.4 : 17.2, lift: n ? 4.4 : 2.95, z: n ? 1 : .3, pitch: n ? .08 : 0 }),
      tick(dt, t) {
        stage.dim = F && (F.ph === 'count' || (F.ph === 'up' && !F.small)) ? .45 : 0; joy = Math.max(0, joy - dt); S.press = Math.max(0, (S.press || 0) - dt * 2);
        // the crank: a heavy wheel that keeps going for a moment
        const rate = S.auto > 0 ? 9 : S.push / Math.max(dt, .001); S.auto = Math.max(0, S.auto - dt); S.push = 0; S.w += ((rate > S.w ? Math.min(rate, 16) : 0) - S.w) * damp(rate > S.w ? 7 : hands.held === items.crank ? 2.5 : 1.3, dt); S.angle += (S.dir || -1) * S.w * dt; crank.userData.turn(S.angle); const amps = clamp(S.w / 8, 0, 1) * (S.w > .4 ? 1 : 0); crank.userData.glow(amps * (.85 + .15 * Math.sin(t * 40)));
        const was = Math.floor(cell.gas[0]); cell.tick(dt, t, cell.gas[0] >= CAP && cell.gas[1] >= CAP / 2 ? 0 : amps); if (Math.floor(cell.gas[0]) !== was) refresh();
        hands.tick(dt, t); if (F) fly(dt, t); rocket.userData.tick(dt, t);
        const burn = F?.ph === 'up' ? (F.small ? .2 : clamp(1.15 - F.t / F.T, 0, 1)) : 0, x = it.pos.x, y = it.pos.y; fire.group.visible = burn > .05; fire.group.position.set(x, y + .05, it.pos.z); fire.tick(dt, t, { on: burn > .05 ? burn : 0, salt: burn > .05 ? 1 : 0, tip: [0, .25] }); if (F?.party) F.party = Math.max(0, F.party - dt); const party = F?.party > 0;
        sparks.tick(dt, burn > .1 ? 90 * burn : party ? 60 : 0, party ? GOLD : ['#bfe0ff', '#ffffff', '#ffe0a8'], x, party ? y + NOSE : y, it.pos.z, party ? 3 : 1.4); mist.tick(dt, burn > .1 ? 46 : 0, x, y - .25, it.pos.z, .18); drops.tick(dt, burn > .1 ? 26 : party ? 40 : 0, party ? 3.5 : 1, party ? GOLD : ['#9fd4f5', '#d9f1ff'], x, party ? y + 1.6 : y, it.pos.z);
        spark = Math.max(0, spark - dt * 1.4); stage.lampAt(x, y + .6, it.pos.z + 1.2); stage.lamp.color.set('#cfe4ff'); stage.lampPower = Math.max(burn * 1.1, spark * 1.6);
        meter.userData.tick(dt);
        button.userData.press(S.press ? Math.sin(Math.min(1, S.press) * Math.PI) : 0); button.userData.glow(S.at === 'pad' && !F ? .5 + .5 * Math.sin(t * 6) : 0);
        if (F) sound.hiss(burn > .1 ? .25 : F.ph === 'count' ? .03 : 0, burn > .1 ? 500 : 200); else if (S.w > .5) sound.hiss(.03 + .05 * amps, 700 + 300 * amps);
        const act = hands.held || hands.busy; if (F) look.copy(it.pos).setY(it.pos.y + 1); else if (act?.key === 'rocket') look.copy(act.pos).setY(act.pos.y + 1); else if (amps > .2) look.set(cell.group.position.x, 2, 0); else look.copy(stage.camera.position);
        return { wow: joy > 0 ? 1 : burn ? .95 : F ? .4 : amps > .4 ? .35 : 0, look, quiet: !!F };
      },
      hint() {
        if (!elephant.goggles) return 'Safety first! Put the goggles on the elephant.'; if (F) return F.ph === 'count' ? '' + Math.max(1, 3 - Math.floor(F.t / .75)) + '…' : F.ph === 'up' ? 'Up it goes!' : S.verdict || 'Down it comes.'; if (S.at === 'pad') return 'All set. Press the big red button!'; const n = S.load.length;
        if (n >= FULL) return 'The rocket is full. Stand it on the launch pad.'; if (n) return `In the rocket: ${mixText(count('H'), count('O'))}. Room for ${FULL - n} more.`; if (cell.gas[0] < 1.5) return 'Turn the crank to split the water.'; if (cell.gas[0] < 4) return 'It’s splitting! Which tube fills faster?'; if (S.shots) return 'New mix, new try! Fill the rocket again.'; return 'Fill the rocket with gas. You choose the mix: six gulps.';
      },
      buttons: () => !F && S.load.length ? [{ label: 'Empty the rocket', go: () => { put('bench'); reload([]); ui.note('Empty again. Try a new mix.', 3); } }] : [],
      step: () => F ? null : [!elephant.goggles ? 1 : S.at === 'pad' ? 5 : S.load.length >= FULL ? 4 : S.load.length || cell.gas[0] >= 3.9 ? 3 : 2, 5], restart: () => null,
      stats: () => [[Math.floor(cell.gas[0]) * 10 + ' ml', 'hydrogen'], [Math.floor(cell.gas[1]) * 10 + ' ml', 'oxygen'], [count('H') + ' : ' + count('O'), 'in the rocket']],
      chart: { empty: 'A graph of the pops. Test all seven full mixes to fill it in.', count: () => runs.length, canUndo: () => !!cleared, clear() { if (cleared) { runs = cleared; cleared = null; } else { cleared = runs; runs = []; } store.set('rockets', runs); },
        html() { const full = h => runs.find(r => +r.h === h && +r.o === FULL - h), n = Array.from({ length: 7 }, (_, h) => full(h)).filter(Boolean).length, last = runs.at(-1); return `<li><div class="t"><span>Strength of the pop, 0 to 10</span><b>${n} of 7</b></div><div class="graph" role="img" aria-label="${n} of 7 mixes tested">${Array.from({ length: 7 }, (_, h) => { const r = full(h); return `<div><i>${r ? +r.p : '?'}</i><s class="${r ? '' : 'no'}" style="height:${r ? 4 + +r.p * 9 : 94}px"></s><u>${h}</u><u class="o">${FULL - h}</u></div>`; }).join('')}</div><ul class="sr">${Array.from({ length: 7 }, (_, h) => full(h) ? `<li>${h} hydrogen, ${FULL - h} oxygen: strength ${+full(h).p}</li>` : '').join('')}</ul><div class="key"><span class="h">Parts hydrogen</span><span class="o">Parts oxygen</span></div></li>${last ? `<li><div class="t"><span>Last launch: ${+last.h} hydrogen, ${+last.o} oxygen</span><b>${+last.p}</b></div></li>` : ''}`; } },
      debug: { S, cell, meter, reload, launch, get F() { return F; } }
    };
    return lab;
  }
};
