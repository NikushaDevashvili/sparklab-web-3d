// Picking up, dragging, pouring and dropping. Each experiment makes its own set of hands, tells it what stands
// on the bench, where things can go, and what happens when they get there.
//
//   const hands = createHands({ stage, elephant, group, rules })
//   hands.add('soap', model, { kind: 'pour', name: 'Dish soap', side, tilt, stream: { color, r, dense } })
//   hands.layout({ soap: [x, z], … })
//
// kinds: pour (tips over a target) · drop (falls into a target) · swap (goes onto a spot) · slide (moves up and down)
//        (a target with `place: true` takes a thing put down on it, whatever its kind; `free` lets a pouring hand steer: target.fx sideways, target.gap above; `hold` stops the pour on letting go; `near`: several places stand one behind the other, so the one closest to the finger on the screen is taken)
//        aim (pulled like a rubber band: rules.onAim(item, point) while it is pulled, rules.onShoot(item) when it is let go; a tap calls onTap; item.off moves it)
//        place (goes down where you let go of it) · wipe (rubs along the bench) · goggles (goes on the elephant) · turn (a wheel, turned round a centre `cy` above its foot: rules.onTurn(item, angle)) · tap (stays put, does something when tapped)
// an item can also have grip (height of its handle, if that is not its mouth) and out (how far it lifts before moving sideways)
// a tap item can have tug(dx, dy): it is pulled by the hand, in units of the room from where it was grabbed; it returns true when the move is done; tug(null) means let go. A tap item without tug that is dragged and let go counts as pressed, unless it is let go over something else
// an item can also have quiet (no name tag when the mouse is over it) and depth (how far forward it travels) and onAuto (what a tap or the keyboard does)
// tapping: an item with one possible place does its move at once. With several, it lifts up and an arrow stands over every
//        place it may go (hands.choices, set by app.js from the lab's targetsFor); tapping an arrow or the thing under it finishes the move.
//        `again: true` keeps it in hand afterwards, for things used many times. A second tap or hands.back() puts it down.
// helping: next() is the step everybody needs. next(true) must also answer in the puzzle parts, for the Help me button:
//        hands.show() points at that step, hands.perform() does it (or calls the step's own go()).
// rules: targets(item) → [{ x, z, top, bottom }]   refuse(item, target) → '' if fine, a reason to show, or true to skip quietly   flow(item, target, dt) → true when finished
//        onDrop, onSwap, onSlide, onWipe, onGoggles, can(item), next() → { key, to } for the helping hand
import * as T from 'three';
import { $, V, clamp, mix, ease, damp, calm } from './util.js';
import { tr } from './i18n.js';
import { makeStream } from './kit.js';
import { sound } from './sound.js';

const hitM = new T.MeshBasicMaterial({ visible: false }), ray = new T.Raycaster(), mouse = new T.Vector2(), plane = new T.Plane();
const a = V(), b = V(), c = V(), P1 = V(), P2 = V();
export function createHands({ stage, elephant, group, rules }) {
  const items = {}, { camera, view, gl } = stage, cv = gl.domElement; let held = null, busy = null, hover = null, idle = 0, wiping = 0; const grab = V(), ptr = new Map(); let bench = null, later = null, apart = 0, looked = 0, pinch = 0, moved = 0, from = [0, 0], chosen = null, chosenAt = 0, repeat = null, offer = null, guide = null;
  const stream = makeStream(group), zone = new T.Mesh(new T.RingGeometry(.86, 1, 72), new T.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); zone.rotation.x = -Math.PI / 2; group.add(zone);
  const H = {
    items, active: false, get held() { return held; }, get busy() { return busy; }, get touching() { return ptr.size > 0; }, get idle() { return idle; }, get chosen() { return chosen; }, get offer() { return offer; }, choices: null,
    add(key, model, o) {
      const g = new T.Group(); g.add(model); group.add(g); const u = model.userData, it = { key, g, model, home: V(0, 0, 0), pos: V(0, 0, 0), to: V(0, 0, 0), tiltNow: 0, tilt: 1.95, side: 1, time: 0, mouth: u.mouth ?? 1, lift: 0, ...o };
      const [r, h] = o.hit || u.hit || [.6, 1.4], hit = new T.Mesh(new T.CylinderGeometry(r, r, h, 12), hitM); hit.position.y = h / 2; g.add(hit); it.hit = hit; hit.userData.it = g.userData.it = it; items[key] = it; return it;
    },
    layout(where, now = true) { for (const k in where) if (items[k]) { const [x, z, y = 0] = where[k]; items[k].home.set(x, y, z); items[k].side = Math.sign(x) || 1; if (now && items[k] !== held) items[k].pos.copy(items[k].home); } },
    only(keys, now = false) { let n = 0; for (const k in items) { const it = items[k], on = keys.includes(k); if (it.want === on) continue; it.want = on; it.late = on ? n++ * .07 : 0; if (on) { it.g.visible = true; it.pos.copy(it.home); it.grown = 0; } if (now) { it.grown = on ? 1 : 0; it.late = 0; } it.g.visible = on || it.grown > 0; it.g.scale.setScalar(Math.max(.001, it.grown)); } }, // puts just these things on the table; the others go away until they are needed
    cancel() { chosen = repeat = offer = guide = null; marks([]); if (held) held.engaged = null; if (busy) busy.engaged = null; held = busy = later = null; ptr.clear(); stream.visible = false; },
    places: it => { const c = H.choices?.(it); if (!c) return null; const now = rules.targets(it); return c.filter(t => now.includes(t.target) && !rules.refuse(it, t.target)); }, // where may it go now? null: there is only one way to use it
    tap(it) {
      if (chosen === it) { if (performance.now() - chosenAt > 600) H.back(); return true; } /* a double click must not put it straight back */ chosen = repeat = null; if (!usable(it) || held) return false;
      const c = it.ask === false ? null : H.places(it); if (!c || !c.length) return H.auto(it.key); if (c.length === 1 && !it.again) return H.auto(it.key, c[0].target); choose(it); return true;
    },
    back() { chosen = repeat = null; sound.pop(240, .05, .9); },
    putAt(t) { const it = chosen; if (!it) return; chosen = null; repeat = it.again ? it : null; if (!H.auto(it.key, t)) choose(it); },
    show() { const n = rules.next(true); chosen = repeat = null; offer = n && items[n.key] && usable(items[n.key]) ? n : null; idle = 0; return !!offer; },
    perform() { const o = offer; offer = null; if (!o || busy || held) return; if (o.go) { sound.wake(); o.go(); } else H.auto(o.key, o.to); },
    auto(key, target) { // tapping an item, or using the keyboard, does the whole move by itself
      const it = items[key]; if (!usable(it) || held) return false; sound.wake(); idle = 0;
      offer = null; if (it.onAuto) { it.onAuto(target); return true; } if (it.kind === 'goggles') { elephant.face(it.to); it.to.y -= .2; it.to.z += .6; it.fly = 1; busy = it; return true; }
      if (it.kind === 'slide') return false; if (it.kind === 'turn') { rules.onTurn(it, 0, true); return true; } if (it.kind === 'tap' || it.kind === 'aim') { rules.onTap(it, H.spot); /* where it was pressed; nothing after the keyboard or Help me */ return true; } if (it.kind === 'wipe') { rules.onWipe?.(it, true); return true; } if (it.kind === 'swap') { rules.onSwap(it); return true; }
      const t = target || rules.best?.(it) || rules.targets(it)[0], no = t ? rules.refuse(it, t) : true; if (no) { if (no !== true) rules.say(no); it.shake = .5; return false; }
      it.time = 0; it.to.copy(it.pos); it.engaged = t; busy = it; return true;
    }, shake(it) { it.shake = .5; }, stream
  };
  const choose = it => { chosen = it; chosenAt = performance.now(); idle = 0; offer = null; it.time = 0; grab.set(0, 0, 0); sound.pop(420, .08, 1.3); rules.say(''); };
  const there = it => it && it.g.visible && it.want !== false && rules.can(it), usable = it => there(it) && !busy;
  const aim = e => { const r = cv.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(mouse, camera); };
  // A press takes the thing you can see under the finger: first its real shape, then the simple cylinder around it, then the nearest thing
  const owner = o => { while (o && !o.userData.it) { if (!o.visible) return null; o = o.parent; } return o?.userData.it || null; };
  const pick = (e, ok = usable) => { aim(e); const L = Object.values(items).filter(ok); for (const h of ray.intersectObjects(L.map(i => i.model), true)) if (h.object.isMesh && h.object.material.visible !== false) { const it = owner(h.object); if (it) return it; } for (const h of ray.intersectObjects(L.map(i => i.hit), false)) return h.object.userData.it; return null; };
  // how big does a thing look on the screen? [left, top, right, bottom]
  const seen = it => { const h = it.hit, g = h.geometry.parameters, y = h.position.y * 1, x = it.pos.x + h.position.x, z = it.pos.z + h.position.z, p = stage.toPixels(P1.set(x - g.radiusTop * h.scale.x, it.pos.y + y - g.height / 2, z)), l = p[0], b0 = p[1], q = stage.toPixels(P1.set(x + g.radiusTop * h.scale.x, it.pos.y + y + g.height / 2, z)); return [l, q[1], q[0], b0]; };
  const gap = (r, x, y) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - y, 0, y - r[3]));
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const nearby = (e, ok = usable) => { const [x, y] = at(e); let best = null, d0 = e.pointerType === 'touch' ? 34 : 22; for (const it of Object.values(items)) if (ok(it)) { const d = gap(seen(it), x, y); if (d < d0) { d0 = d; best = it; } } return best; }; // just missed it? take the nearest thing
  const spotAt = e => { const [x, y] = at(e); let best = null, d0 = 1e9; for (const c of H.places(chosen) || []) { const t = c.target, u = stage.toPixels(P1.set(t.x - (t.r || .8), t.top + .6, t.z)), l = u[0], tp = u[1], v = stage.toPixels(P1.set(t.x + (t.r || .8), Math.min(t.top, t.bottom()) - .5, t.z)), m = (l + v[0]) / 2, w = Math.max(26, (v[0] - l) / 2), d = gap([m - w, tp, m + w, v[1]], x, y), k = d * 100 + Math.abs(x - m); if (d < 22 && k < d0) { d0 = k; best = t; } } return best; };
  /* arrows over the places a thing can go: real buttons, so they can be tapped, or reached with the Tab key */
  const box = $('marks'); let shown = [];
  function marks(list, live = false) {
    while (box.children.length < list.length) { const m = document.createElement('button'); m.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M5.500 12.500L12 19l6.500-6.500"/></svg>'; m.addEventListener('click', () => box.pick?.([...box.children].indexOf(m))); /* the buttons are shared by all experiments */ box.append(m); }
    if (list.length) box.pick = i => { const c = shown[i]; if (c && chosen && H.active) H.putAt(c.target); }; shown = list; [...box.children].forEach((m, i) => { const c = list[i], on = !!c; if (m.hidden === on) m.hidden = !on; if (!on) return; if (m.disabled === live) m.disabled = !live; const n = tr(c.label || ''); if (m.ariaLabel !== n) m.ariaLabel = n; const t = c.target, [x, y] = stage.toPixels(P1.set(t.x, (t.arrow || t.top) + .35, t.z)); m.style.transform = `translate(${clamp(x - 26, 4, stage.vw - 56) | 0}px,${Math.max(4, y - 56) | 0}px)`; });
  }
  const upright = (z, out) => { c.set(camera.position.x - (view.x || 0), 0, camera.position.z).normalize(); plane.setFromNormalAndCoplanarPoint(c, b.set(view.x || 0, 0, z)); return ray.ray.intersectPlane(plane, out); };
  const pours = it => it.kind === 'pour' || it.kind === 'drop' || it.kind === 'place';
  function drag(it) { if (it.kind === 'tap') return; // blend from the plane the thing stands on to the plane of the glass, so it lands where you point
    if (it.kind === 'wipe') { plane.set(b.set(0, 1, 0), -.5); if (ray.ray.intersectPlane(plane, P1)) it.to.set(clamp(P1.x, -8, 8), it.hover ?? .12, clamp(P1.z, -5, 6)); return; }
    if (it.kind === 'turn') { if (upright(it.home.z, P1)) { const n = Math.atan2(P1.y - it.home.y - it.cy, P1.x - it.home.x); let d = it.last === undefined ? 0 : n - it.last; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; it.last = n; rules.onTurn(it, clamp(d, -1.2, 1.2)); } return; }
    if (it.kind === 'aim') { if (upright(it.home.z, P1)) rules.onAim?.(it, P1); return; }
    if (it.kind === 'slide') { if (upright(it.pos.z, P1)) rules.onSlide(it, P1.y - grab.y); return; }
    const gg = it.kind === 'goggles', tz = gg ? elephant.group.position.z + 1.5 : it.depth ?? rules.depth ?? 0; if (!upright(it.home.z, P1) || !upright(tz, P2)) return;
    let w; if (gg) w = clamp((P1.y - .4) / 2, 0, 1); else { const reach = rules.reach || 0, span = Math.max(1, Math.abs(it.home.x) - reach); w = ease(clamp(Math.max(1.25 - Math.max(0, Math.abs(P2.x) - reach) / span, (P1.y - 1) / 2.4), 0, 1)); }
    P1.lerp(P2, w).sub(grab); it.to.set(clamp(P1.x, -9.5, 9.5), clamp(P1.y, .12, 8.5), P1.z);
  }
  function over(it, k = 1, list = rules.targets(it)) { // which target is it being held above?
    P2.copy(it.to).add(grab); let best = null, d0 = 1e9;
    if (list[0]?.near) { // places that stand one behind the other: go by what the finger points at on the screen
      const [px, py] = stage.toPixels(b.copy(P2)); for (const t of list) { const q = stage.toPixels(b.set(t.x, t.top + .1, t.z)), s = Math.abs(stage.toPixels(b.set(t.x + 1, t.top + .1, t.z))[0] - q[0]) * k, x = Math.abs(px - q[0]), y = py - q[1], d = Math.hypot(x, y); if (x < (t.r || 1.35) * s && y < s * .5 && y > -2.6 * s && d < d0) { best = t; d0 = d; } } return best;
    }
    for (const t of list) { const d = Math.abs(P2.x - t.x), r = (t.r || 1.35) * k; if (d < r && d < d0 && P2.y > t.top - 1.5 * k && P2.y < t.top + 3.4 * k) { best = t; d0 = d; } } return best;
  }
  const nearElephant = it => { const p = stage.toPixels(a.copy(it.pos)), x = p[0], y = p[1], q = stage.toPixels(elephant.face(b)); return Math.hypot(x - q[0], y - q[1]) < Math.max(120, stage.vh * .24); };
  function wear(it) { busy = null; it.fly = 0; it.g.visible = false; elephant.wearGoggles(); rules.onGoggles?.(); }
  function release() {
    const it = held; held = null; cv.style.cursor = ''; if (!it) return; if (it.kind === 'aim') { rules.onShoot?.(it); return; } if (it.engaged) { if (!it.engaged.hold) { busy = it; return; } it.engaged = null; it.time = 0; }
    const put = pours(it) && over(it); if (it.kind === 'place' || put?.place) { const o = put, no = o ? rules.refuse(it, o) : true; if (!no) { it.engaged = o; it.time = 0; busy = it; return; } if (no !== true) { rules.say(no); it.shake = .4; } }
    if (it.kind === 'goggles' && nearElephant(it)) wear(it);
    else if (it.kind === 'swap' && Math.abs(it.to.x) < 3.1 && it.to.y < 6) rules.onSwap(it);
    else if (pours(it) && !put && !it.stay && moved > 30) { const c = (H.places(it) || rules.targets(it).filter(t => !rules.refuse(it, t)).map(target => ({ target }))).map(c => c.target), t = c.find(t => t === over(it, 1.9, c)); if (t) { sound.pop(300, .05); H.auto(it.key, t); return; } if (c.length && it.pos.distanceTo(it.home) > 1.4) rules.say('Nearly! Let go where an arrow points.'); } // a near miss still counts
    sound.pop(200, .05, .8);
  }
  const down = (e, on) => {
    if (!H.active) return; sound.wake(); ptr.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch { } moved = 0; from = [e.clientX, e.clientY];
    if (ptr.size > 1) { pinch = 0; apart = 0; return; } // a second finger, or a second child, never takes away what the first one holds
    if (chosen && !on) { const p = pick(e), t = p !== chosen && spotAt(e); if (t) { ptr.delete(e.pointerId); H.putAt(t); return; } }
    if (busy && !on) { const w = pick(e, there) || nearby(e, there); if (w && w !== busy) { later = { it: w, id: e.pointerId, up: false, t: performance.now() }; sound.pop(300, .04, 1.2); } return; } // something is still on its way: remember what was pressed, and do it next
    let it = on || pick(e); if (!it) { if (ray.intersectObject(elephant.skin, false).length) { elephant.poke(); return; } it = nearby(e); } if (!it) { if (!chosen) idle = Math.max(idle, 3.9); if (rules.onBench?.(0, 0, 0)) { bench = e.pointerId; cv.style.cursor = 'grabbing'; } return; } // dragging the bench never turns the view. It brings the pointing hand a little sooner
    take(it, e);
  };
  const take = (it, e) => {
    held = it; it.by = e.pointerId; it.to.copy(it.pos); it.time = 0; idle = 0; it.last = undefined; if (it.kind === 'tap' || it.kind === 'turn' || it.kind === 'aim') { if (it.instant) { aim(e); drag(it); } if (it.tug && upright(it.pos.z, P1)) { grab.copy(P1); sound.pop(260, .06, 1.4); } cv.style.cursor = 'grabbing'; return; } if (upright(it.pos.z, P1)) grab.copy(P1).sub(it.pos); else grab.set(0, 1, 0); if (it.kind === 'swap' || it.kind === 'goggles') grab.multiplyScalar(.6); if (it.center) grab.set(0, it.mouth * .55, 0); /* big things hang in the middle of the finger */ grab.z = 0; sound.pop(260, .06, 1.4); cv.style.cursor = 'grabbing';
  };
  const move = e => {
    if (!H.active) return; const p = ptr.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse' && performance.now() - looked > 40) { looked = performance.now(); hover = pick(e); cv.style.cursor = hover ? 'grab' : ''; } return; }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved = Math.max(moved, Math.hypot(e.clientX - from[0], e.clientY - from[1])); idle = 0;
    if (ptr.size === 2 && !held && !later) { const [q, r] = [...ptr.values()], d = Math.hypot(q[0] - r[0], q[1] - r[1]); if (!apart) apart = d; if (Math.abs(d - apart) < 40 && !pinch) return; /* two fingers on the empty bench, clearly moving apart or together: zoom */ view.moved = true; if (pinch) view.zoom = clamp(view.zoom * pinch / d, .45, 1.35); pinch = d; return; }
    if (bench === e.pointerId) { rules.onBench(1, dx, dy); return; }
    if (held?.sweep && held.by === e.pointerId) { const it = pick(e); if (it && it !== held && it.sweep) { if (!held.swept) { held.swept = true; rules.onTap(held); } held = it; it.by = e.pointerId; it.swept = true; rules.onTap(it); } return; } /* brushing over many things in one go */
    if (held && held.by === e.pointerId && (moved > 4 || held.engaged)) { aim(e); if (held.kind === 'tap' && held.tug) { if (upright(held.pos.z, P1) && held.tug(P1.x - grab.x, P1.y - grab.y)) { held = null; chosen = null; cv.style.cursor = ''; } return; } drag(held); }
  };
  const up = e => {
    if (!ptr.delete(e.pointerId)) return; if (bench === e.pointerId) { bench = null; cv.style.cursor = ''; rules.onBench(2, 0, 0); } pinch = apart = 0; if (later?.id === e.pointerId) { if (e.type === 'pointerup' && moved < 40) later.up = true; else later = null; } if (!held || held.by !== e.pointerId) return; const it = held; if (it.swept) { it.swept = false; held = null; cv.style.cursor = ''; return; }
    if (e.type === 'pointerup' && moved < (e.pointerType === 'touch' ? 18 : 11) && !it.engaged) /* a slow or shaky press is still a press */ { held = null; cv.style.cursor = ''; H.spot = at(e); H.tap(it); H.spot = null; } else if (it.kind === 'tap') { held = chosen = repeat = null; cv.style.cursor = ''; if (it.tug) it.tug(null); else if (e.type === 'pointerup') { const o = pick(e); if (!o || o === it) { H.spot = [e.clientX, e.clientY]; const s = at({ clientX: from[0], clientY: from[1] }); H.spot = s; H.tap(it); H.spot = null; } } } else { chosen = repeat = null; release(); }
  };
  cv.addEventListener('pointerdown', e => down(e)); $('tip').addEventListener('pointerdown', e => { if (guide && H.active && usable(guide)) down(e, guide); }); // the name tag of the next thing can be grabbed too
  cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { if (!H.active) return; e.preventDefault(); if (!e.ctrlKey && !rules.onBench?.(3, 0, 0)) return; /* pinching zooms, plain scrolling does nothing */ view.moved = true; view.zoom = clamp(view.zoom * Math.exp(e.deltaY * .001), .45, 1.35); }, { passive: false });

  H.tick = (dt, t) => {
    if (later && !busy && !held) { const w = later; later = null; if (performance.now() - w.t < 6000 && usable(w.it)) { if (w.up) H.tap(w.it); else { const q = ptr.get(w.id); if (q) { const e = { clientX: q[0], clientY: q[1], pointerId: w.id }; aim(e); take(w.it, e); } } } }
    let pouring = null, target = null;
    { const L = [], b = elephant.group; if (b.visible) L.push([b.position.x, b.position.y, b.position.z + .25 * b.scale.x, 1.75 * b.scale.x, true]); for (const k in items) { const it = items[k]; if (it.g.visible && it.kind !== 'slide' && it.contact !== false) L.push([it.pos.x, it.pos.y, it.pos.z, it.hit.geometry.parameters.radiusTop * it.hit.scale.x * it.g.scale.x, true]); } stage.stand?.(L); }
    for (const k in items) { const it = items[k], g = it.g; if (it.want !== undefined && (it.want ? it.grown < 1 : it.grown > 0 && held !== it && busy !== it)) { if (it.late > 0) it.late -= dt; else it.grown = calm ? +it.want : clamp(it.grown + dt * (it.want ? 3.2 : -5), 0, 1); const u = it.grown - 1; g.scale.setScalar(Math.max(.001, it.want ? 1 + 2.4 * u ** 3 + 1.4 * u ** 2 : it.grown)); if (!it.want && it.grown <= 0) g.visible = false; } if (!g.visible) continue; if (it.kind === 'slide') { rules.placeSlide(it); g.position.copy(it.pos); continue; }
      if (it.kind === 'tap' || it.kind === 'turn' || it.kind === 'aim') { it.pos.copy(it.home); if (it.off) it.pos.add(it.off); g.position.copy(it.pos); continue; }
      const mine = held === it || busy === it || chosen === it; if (chosen === it && !held) { it.to.copy(it.home); it.to.y += .75; it.to.z += .35; } let tx = it.home.x, ty = it.home.y, tz = it.home.z, tilt = 0, spd = 9;
      if (mine) {
        tx = it.to.x; ty = it.to.y; tz = it.to.z; spd = 20;
        if (pours(it) && it.kind !== 'place' && held === it) {
          let o = over(it, it.engaged ? 1.45 : 1); if (o?.place) o = null;
          if (o !== it.engaged) { if (it.engaged) { it.engaged = null; it.time = 0; it.spent = null; } if (o && it.spent !== o) { const no = rules.refuse(it, o); if (!no) { it.engaged = o; it.time = 0; sound.pop(420, .06); } else if (no !== true) { if (it.told !== o) { rules.say(no); it.shake = .4; it.told = o; } } } } if (!o) it.spent = it.told = null;
        }
        const E = it.engaged;
        if (E) {
          const an = it.tiltNow, m = it.mouth, sd = it.pos.x < E.x ? -1 : 1; if (!it.dir) it.dir = sd;
          if (it.kind === 'drop' || it.kind === 'place' || E.place) { tx = E.x; ty = E.top + (it.time ? -.2 : .9); tz = E.z; spd = 12; if (Math.hypot(it.pos.x - tx, it.pos.z - tz) < .25) { it.time += dt; if (it.time > .18) { rules.onDrop(it, E); it.engaged = null; it.dir = 0; it.spent = E; if (busy === it) busy = null; held = held === it ? null : held; cv.style.cursor = ''; if (it.kind === 'drop') { it.pos.copy(it.home); it.pos.y -= .1; } } } }
          else {
            if (E.free) { P1.copy(it.to).add(grab); const h = held === it; E.fx = h ? clamp(P1.x - E.x, -E.free, E.free) : 0; E.gap = h ? clamp(P1.y - E.top, .08, 2.4) : .75; }
            tilt = it.dir * it.tilt; tx = E.x + (E.fx || 0) + it.dir * (E.snug ? 0 : .1) + Math.sin(an) * m; ty = E.top + (E.gap ?? .42) - Math.cos(an) * m + (1 - Math.min(1, Math.abs(an) / 1.4)) * .5; tz = E.z; spd = 11;
            const close = Math.hypot(it.pos.x - tx, it.pos.y - ty, it.pos.z - tz) < .5; if (!close && Math.abs(an) < .3) tilt *= .12;
            if (close && Math.abs(an) > it.tilt * .8) { pouring = it; target = E; if (rules.flow(it, E, dt)) { it.engaged = null; it.spent = E; it.time = 0; const more = busy === it && rules.after?.(it); if (more) it.engaged = more; else if (busy === it) busy = null; else if (!it.stay) { held = null; cv.style.cursor = ''; } sound.pop(500 + Object.keys(items).indexOf(k) * 15); } }
          }
        } else it.dir = 0;
        if (it.fly) { spd = 5; if (it.pos.distanceTo(it.to) < .35) { wear(it); continue; } }
      } else { it.engaged = null; it.dir = 0; it.spent = it.told = null; }
      if (it.out && Math.hypot(tx - it.home.x, tz - it.home.z) + Math.hypot(it.pos.x - it.home.x, it.pos.z - it.home.z) > .25) { const y = it.home.y + it.out, there = Math.hypot(it.pos.x - it.home.x, it.pos.z - it.home.z); if (mine && there < .5 && it.pos.y < y - .35) { tx = it.home.x; tz = it.home.z; ty = Math.max(ty, y); } else if (!mine && there > .12) ty = y; }
      const e = damp(spd, dt), ox = it.pos.x; it.pos.x += (tx - it.pos.x) * e; it.pos.y += (ty - it.pos.y) * e; it.pos.z += (tz - it.pos.z) * e; if (!mine && it.pos.distanceTo(it.home) > 1.2) it.pos.y += dt * 3 * Math.min(1, it.pos.distanceTo(it.home) - 1.2);
      it.sway = mix(it.sway || 0, mine && !it.engaged ? clamp((it.pos.x - ox) / Math.max(dt, .001) * -.028, -.4, .4) : 0, damp(8, dt)); it.tiltNow += (tilt - it.tiltNow) * damp(it.engaged ? 5.5 : 9, dt); it.shake = Math.max(0, (it.shake || 0) - dt);
      g.position.copy(it.pos); g.rotation.z = it.tiltNow + it.sway + (it.shake ? Math.sin(it.shake * 45) * .24 * it.shake : 0); if (hover === it && !held && !busy && !calm && chosen !== it) g.position.y += .07;
      if (it.kind === 'goggles') { const u = it.model.userData; u.body.position.y = .56; u.body.rotation.x = mix(u.body.rotation.x, mine ? 0 : -.28, damp(8, dt)); g.rotation.y = mix(g.rotation.y, mine ? elephant.group.rotation.y : .35, damp(6, dt)); }
      if (it.kind === 'wipe') { g.rotation.set(0, it.hover === undefined ? .25 : 0, it.hover === undefined ? 0 : (it.lean || 0)); if (held === it && rules.onWipe(it, false)) wiping = .12; }
    }
    stream.visible = false;
    if (pouring) { const an = pouring.tiltNow, s = pouring.stream || {}; a.set(pouring.pos.x - Math.sin(an) * pouring.mouth, pouring.pos.y + Math.cos(an) * pouring.mouth, pouring.pos.z); if (!s.off) stream.show(a, target.bottom(), target.x + (target.fx || 0) + (target.sway || 0), target.z, s.r || .07, s.color || '#dff1ff', s.dense ?? .12, t); if (!rules.loud?.()) sound.hiss(.05, 520); }
    else if (!rules.loud?.()) { wiping -= dt; sound.hiss(wiping > 0 ? .06 : 0, wiping > 0 ? 1800 : 600); }
    // glowing ring where the thing in your hand can go
    const want = held && !held.engaged && (pours(held) || held.kind === 'swap'); let tgt = null; if (want && pours(held)) { P2.copy(held.to).add(grab); let d0 = 1e9; for (const q of rules.targets(held)) if (Math.abs(q.x - P2.x) < d0) { d0 = Math.abs(q.x - P2.x); tgt = q; } }
    zone.material.opacity += ((want ? .65 + .3 * Math.sin(t * 6) : 0) - zone.material.opacity) * damp(10, dt); zone.visible = zone.material.opacity > .02; if (tgt) { zone.position.set(tgt.x, tgt.top + .25, tgt.z); zone.scale.setScalar(tgt.ring || .75); } else if (held?.kind === 'swap') { zone.position.set(0, .09, 0); zone.scale.setScalar(1.35); }
  };
  H.helpers = (dt, quiet) => { // the hand that shows the next move, the name tag, and the arrows
    if (!held && !busy && !ptr.size && !quiet) idle += dt; else idle = 0; const hand = $('hand');
    if (chosen && (!chosen.g.visible || !rules.can(chosen))) chosen = null; if (repeat && !busy && !held) { const it = repeat; repeat = null; if (usable(it) && H.places(it)?.length) { choose(it); chosenAt = 0; } }
    if (offer) { const n = rules.next(true); if (!n || n.key !== offer.key || held || chosen) offer = null; }
    const free = !held && !busy && !chosen, step = free && (offer || (!quiet && rules.next())), nx = step && items[step.key]?.g.visible ? step : null, since = offer ? idle + 4 : idle; guide = nx && (offer || idle > .5) ? items[nx.key] : null;
    if (nx && since > 4 && !calm) { const k = ((since - 4) % 3.4) / 3.4, it = items[nx.key], sl = it.kind === 'slide'; a.copy(it.pos); if (!sl) a.y += it.grip ? it.grip * .8 : it.mouth * .5; if (it.kind === 'goggles') elephant.face(b); else if (sl) { a.x -= 1.2; b.copy(a).setY(a.y + (nx.down ? -1.2 : 1.6)); } else b.set(nx.to.x, nx.to.top + 1.2, nx.to.z); const u = ease(clamp((k - .15) / .5, 0, 1)); P1.lerpVectors(a, b, u); P1.y += Math.sin(u * Math.PI) * (sl ? 0 : .9); if (it.kind === 'turn') P1.set(it.pos.x + Math.cos(-k * 12.6) * .75, it.pos.y + it.cy + Math.sin(-k * 12.6) * .75, it.pos.z + .6); if (it.kind === 'tap') P1.copy(it.pos).setY(it.pos.y + it.mouth); const [x, y] = stage.toPixels(P1); hand.style.transform = `translate(${x - 20}px,${y - 8}px) scale(${k < .15 ? 1.12 - k * .8 : 1})`; hand.style.opacity = clamp(Math.min(k * 8, (1 - k) * 5), 0, 1); } else hand.style.opacity = 0;
    const inHand = held && !held.engaged && pours(held) ? held : null, list = chosen ? H.places(chosen) || [] : inHand ? H.places(inHand) || rules.targets(inHand).filter(t => !rules.refuse(inHand, t)).map(target => ({ target })) : offer && pours(items[offer.key]) ? [{ target: offer.to }] : [];
    marks(list, !!chosen);
    const lab = held && held.kind !== 'slide' && held.kind !== 'turn' && !held.engaged ? held : !ptr.size && hover && !hover.quiet && !busy && usable(hover) ? hover : chosen || guide, tip = $('tip'), point = !!lab && lab === guide;
    if (lab) { a.copy(lab.pos); a.y += lab.kind === 'slide' ? (lab.mouth > 3 ? lab.mouth + .35 : .5) : (lab.grip || lab.mouth) + .45; const [x, y] = stage.toPixels(a); { const s = tr(lab.name); if (tip.firstChild.textContent !== s) tip.firstChild.textContent = s; } if (tip.classList.contains('point') !== point) tip.classList.toggle('point', point); tip.style.transform = `translate(${clamp(x - tip.offsetWidth / 2, 6, stage.vw - tip.offsetWidth - 6) | 0}px,${Math.max(4, y - (point ? 48 : 34)) | 0}px)`; tip.style.opacity = 1; } else { tip.style.opacity = 0; if (tip.classList.contains('point')) tip.classList.remove('point'); }
  };
  H.at = (x, y, type = 'mouse') => { const r = cv.getBoundingClientRect(), e = { clientX: x + r.left, clientY: y + r.top, pointerType: type }; return pick(e) || nearby(e); }; /* what would a press here take? */ H.usable = usable; return H;
}
