// Rice on a chessboard: the board that writes its own numbers, grains, piles, the heap, rice that fills the room, and a model landscape for the really big numbers.
// Everything is drawn with few, simple shapes: all grains are one drawing call, all piles another.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, clamp, mix, damp, ease, calm } from './util.js';
import { mesh, paint, box, turned, print, FONT } from './kit.js';
import { tr, onLang } from './i18n.js';
import { coneR, litres, grains, short, SLOPE, pileM, metres } from '../labs/rice-math.js';

const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }; // the same "random" numbers every time
export const TILE = .85, TOP = .16, KINDS = { grains: 2100, fly: 260 };

// a dark label with white text that faces the class. One canvas, painted again when the words change
export function label(size = 1, w = 512, px = 64) {
  const c = document.createElement('canvas'), h = 176; c.width = w; c.height = h; const g = c.getContext('2d'), x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: x, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); s.scale.set(size * w / h, size, 1); s.renderOrder = 12; s.userData.fit = false; let now = [];
  const paintIt = () => { const L = now.map(tr); g.clearRect(0, 0, w, h); if (!L.length) return; g.textAlign = 'center'; g.textBaseline = 'middle'; const f = L.map((l, i) => { let q = L.length > 1 ? i ? px * 1.02 : px * .74 : px * 1.35; g.font = `800 ${q}px ${FONT}`; const m = g.measureText(l).width; if (m > w - 44) { q *= (w - 44) / m; g.font = `800 ${q}px ${FONT}`; } return [q, Math.min(m, w - 44)]; }), W = Math.max(...f.map(q => q[1])) + 40, H = L.length > 1 ? 156 : 116; g.fillStyle = 'rgba(28,24,30,.86)'; g.beginPath(); g.roundRect((w - W) / 2, (h - H) / 2, W, H, 34); g.fill(); g.fillStyle = '#fff'; L.forEach((l, i) => { g.font = `800 ${f[i][0]}px ${FONT}`; g.fillText(l, w / 2, L.length > 1 ? h / 2 + (i ? 32 : -38) : h / 2 + 4); }); x.needsUpdate = true; };
  onLang(paintIt); s.say = (...l) => { if (l.join('|') !== now.join('|')) { now = l; paintIt(); } return s; }; return s;
}

/* ---- the look of rice: one small picture of many grains, laid over every surface by its place in the room, so it never stretches ---- */
let pic = null; const picture = () => pic ||= (() => {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#c2a577'; g.fillRect(0, 0, N, N); g.lineCap = 'round';
  for (let i = 0; i < 2200; i++) { const x = rnd(i) * N, y = rnd(i + .37) * N, a = rnd(i + .71) * Math.PI, L = 9 + rnd(i + .13) * 3, dx = Math.cos(a) * L, dy = Math.sin(a) * L, k = i / 2200, v = 200 + 40 * k + rnd(i + .5) * 15 | 0; // lower grains are darker
    for (const X of x < 20 ? [x, x + N] : x > N - 20 ? [x, x - N] : [x]) for (const Y of y < 20 ? [y, y + N] : y > N - 20 ? [y, y - N] : [y]) { g.strokeStyle = 'rgba(92,66,34,.5)'; g.lineWidth = 9.5; g.beginPath(); g.moveTo(X - dx + 1, Y - dy + 2.2); g.lineTo(X + dx + 1, Y + dy + 2.2); g.stroke(); g.strokeStyle = `rgb(${v},${v - 9},${v - 34})`; g.lineWidth = 8; g.beginPath(); g.moveTo(X - dx, Y - dy); g.lineTo(X + dx, Y + dy); g.stroke(); g.strokeStyle = 'rgba(255,253,244,.55)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(X - dx * .7 - 1, Y - dy * .7 - 1.6); g.lineTo(X + dx * .7 - 1, Y + dy * .7 - 1.6); g.stroke(); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
})();
export function riceMat(size = 1.6, o = {}, upright = false) { // size: how many decimetres one picture covers
  const m = new T.MeshStandardMaterial({ map: picture(), roughness: .62, envMapIntensity: .8, ...o }), k = { value: 1 / size };
  m.customProgramCacheKey = () => 'rice' + upright; m.onBeforeCompile = s => { s.uniforms.rk = k; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float rk;').replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 rw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nrw=instanceMatrix*rw;\n#endif\nrw=modelMatrix*rw;vMapUv=rw.' + (upright ? 'xy' : 'xz') + '*rk;}'); }; return m;
}
const grainGeo = () => new T.SphereGeometry(.5, 6, 4).rotateZ(Math.PI / 2).scale(1, .27, .30);
// a poured cone, radius 1 and height 1, a little uneven
export function coneGeo(around = 48, rings = 12, rough = .05) {
  const P = [0, 1, 0], ix = []; for (let r = 1; r <= rings; r++) for (let a = 0; a < around; a++) { const t = a / around * 6.28318, q = r / rings, w = 1 + rough * (Math.sin(t * 3 + 1) * .6 + Math.sin(t * 7 + q * 5) * .4) * Math.min(1, q * 2), y = Math.max(0, 1 - q) + (r < rings ? rough * .35 * Math.sin(t * 5 + q * 11) * q : 0) - (q < .25 ? .05 * (1 - q * 4) : 0); P.push(Math.cos(t) * q * w, r === rings ? -.02 : y, Math.sin(t) * q * w); }
  P[1] = .94; for (let a = 0; a < around; a++) ix.push(0, 1 + (a + 1) % around, 1 + a); for (let r = 1; r < rings; r++) for (let a = 0; a < around; a++) { const i = 1 + (r - 1) * around + a, j = 1 + (r - 1) * around + (a + 1) % around; ix.push(i, j, i + around, j, j + around, i + around); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

/* ---- how big a pile looks. On the first squares the grains are drawn twice as long as real ones, so that everybody can see them; towards square 16 this shrinks to the true size ---- */
const boost = v => v <= 128 ? 8 : Math.pow(8, clamp((15 - Math.log2(v)) / 8, 0, 1)); // times the true volume
export const pileR = g => { const v = Number(g); return v ? coneR(litres(g) * boost(v)) : 0; };

export function makeBoard() {
  const group = new T.Group(), top = new T.Group(); group.add(top); const N = 1024, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; const c = N / 8, said = Array(64).fill(null);
  const square = (i, s, now) => { const x = i % 8 * c, y = (i >> 3) * c, dark = (i % 8 + (i >> 3)) % 2; said[i] = s; g.fillStyle = s ? dark ? '#0e5058' : '#166872' : dark ? '#7a4a28' : '#e9cfa2'; g.fillRect(x, y, c, c); if (s) { g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; const low = !/[A-Z]/.test(s) && +s <= 16, big = low ? 42 : s.length < 3 ? 66 : s.length < 4 ? 58 : s.length < 5 ? 48 : 37; /* on the first squares the number stands below the grains, so that both can be seen */ g.font = `800 ${big}px Rubik, sans-serif`; g.fillText(s, x + c / 2, y + (low ? c - 24 : c / 2 + 3)); } if (now) tex.needsUpdate = true; };
  for (let i = 0; i < 64; i++) square(i, null); tex.needsUpdate = true;
  const wood = paint('#5b3218', { roughness: .45, clearcoat: .4 }), W = TILE * 8; mesh(box(W + .56, .3, W + .56, .08), wood, 0, 0, 0, top); const face = mesh(new T.PlaneGeometry(W, W).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tex, roughness: .5, envMapIntensity: .5 }), 0, TOP - .005, 0, top); face.castShadow = false;
  const leg = mesh(box(W - .6, .9, .3, .06), wood, 0, -.5, -W / 2 + .4, top); leg.rotation.x = -.1;
  const ringG = new T.PlaneGeometry(TILE, TILE).rotateX(-Math.PI / 2), ring = new T.Mesh(ringG, new T.MeshBasicMaterial({ map: print(64, 64, q => { q.clearRect(0, 0, 64, 64); q.strokeStyle = '#ff2338'; q.lineWidth = 9; q.strokeRect(5, 5, 54, 54); }), transparent: true, depthWrite: false, toneMapped: false })); ring.position.y = TOP + .012; ring.visible = false; top.add(ring);
  const at = (i, out = V()) => out.set((i % 8 - 3.5) * TILE, TOP, ((i >> 3) - 3.5) * TILE);
  return { group, top, ring, at, world: (i, out = V()) => top.localToWorld(at(i, out)), write(i, s) { if (said[i] !== s) square(i, s, true); }, clear() { for (let i = 0; i < 64; i++) if (said[i]) square(i, null); tex.needsUpdate = true; }, mark(i, t) { ring.visible = i >= 0 && i < 64; if (ring.visible) { at(i, ring.position).y = TOP + .012; ring.material.opacity = calm ? 1 : .7 + .3 * Math.sin(t * 5); } } };
}

/* ---- all the grains and piles that lie on the board ---- */
export function makePiles(board) {
  const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = V(), s = V(), o = V(), white = new T.MeshStandardMaterial({ color: '#fff6e2', roughness: .42, envMapIntensity: 1.1 });
  const grain = new T.InstancedMesh(grainGeo(), white, KINDS.grains), cone = new T.InstancedMesh(coneGeo(14, 4, .06), riceMat(2.6), 64); grain.count = cone.count = 0; for (const m of [grain, cone]) { m.frustumCulled = false; m.userData.fit = false; m.receiveShadow = true; board.top.add(m); } cone.castShadow = true;
  let have = Array(64).fill(0n);
  const spot = (i, k, n, R, size) => { // grain k of n on square i. Up to 16 they lie in rows, so that the class can count them
    board.at(i, o); if (n <= 16) { const w = n <= 1 ? 1 : n <= 2 ? 2 : n <= 4 ? 2 : 4, h = Math.ceil(n / w), dx = Math.min(.3, .76 / w), dz = Math.min(.2, .44 / h); p.set(o.x + (k % w - (w - 1) / 2) * dx, TOP + .03, o.z - .14 + ((k / w | 0) - (h - 1) / 2) * dz); e.set(0, (rnd(k + i) - .5) * .5, 0); s.setScalar(n > 4 ? .17 : .22); }
    else { const u = Math.sqrt((k + .5) / n), a = k * 2.39996, y = Math.max(0, 1 - u) * R * SLOPE; p.set(o.x + Math.cos(a) * u * R * .94, TOP + .02 + y, o.z + Math.sin(a) * u * R * .94); e.set(0, rnd(k * 3 + i) * 6.28, (rnd(k + 5) - .5) * .7); s.setScalar(size); } return M.compose(p, q.setFromEuler(e), s);
  };
  const draw = fewer => { let a = 0, b = 0; for (let i = 0; i < 64; i++) { const v = Number(have[i]); if (!v) continue; const R = pileR(have[i]), n = v <= 64 ? v : fewer ? 14 : 40, size = .09 * Math.cbrt(boost(v)); for (let k = 0; k < n && a < KINDS.grains; k++) grain.setMatrixAt(a++, spot(i, k, n, R, size)); if (v > 16) { board.at(i, o); cone.setMatrixAt(b++, M.compose(p.set(o.x, TOP, o.z), q.setFromAxisAngle(o.set(0, 1, 0), i * 1.7), s.set(R, R * SLOPE, R))); } } grain.count = a; cone.count = b; grain.instanceMatrix.needsUpdate = cone.instanceMatrix.needsUpdate = true; };
  let light = null; return { grain, cone, get have() { return have; }, set(i, g) { have[i] = g; light = null; }, clear() { have = Array(64).fill(0n); light = null; }, tick(fewer) { if (light !== fewer) { light = fewer; draw(fewer); } }, spot: (i, k, n) => { spot(i, k, n, pileR(have[i]) || .1, .15); return p; }, show(on) { grain.visible = cone.visible = on; } };
}

/* ---- grains in the air: hopping from square to square, or raining down ---- */
export function makeFlight(group) {
  const N = KINDS.fly, m = new T.InstancedMesh(grainGeo(), new T.MeshStandardMaterial({ color: '#fff6e2', roughness: .45 }), N), A = new Float32Array(N * 3), B = new Float32Array(N * 3), D = new Float32Array(N), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = V(), s = V(); m.count = 0; m.frustumCulled = false; m.userData.fit = false; m.visible = false; group.add(m);
  let n = 0, t = 0, secs = .5, size = .19, high = 1, kind = '', land = null;
  const F = {
    get on() { return kind === 'hop' && t < 1; }, hop(k, from, to, o = {}) { n = Math.min(k, N); t = 0; kind = 'hop'; secs = o.secs || .55; size = o.size || .19; high = o.high || 1; for (let i = 0; i < n; i++) { from(i, p); p.toArray(A, i * 3); to(i, p); p.toArray(B, i * 3); D[i] = rnd(i + 3) * .3; } },
    rain(k, place) { if (kind !== 'rain') { for (let i = 0; i < N; i++) D[i] = -rnd(i) * 1.2; kind = 'rain'; } n = Math.min(k, N); land = place; size = .2; }, stop() { kind = ''; m.visible = false; m.count = 0; },
    tick(dt) { if (!kind) return; m.visible = true; m.count = n; t += dt / secs; if (kind === 'hop' && t >= 1) { F.stop(); return; }
      for (let i = 0; i < n; i++) { const j = i * 3; if (kind === 'hop') { const u = clamp((t - D[i] * .6) / .82, 0, 1), k = ease(u); p.set(mix(A[j], B[j], k), mix(A[j + 1], B[j + 1], k) + Math.sin(u * Math.PI) * high * (.8 + rnd(i) * .5), mix(A[j + 2], B[j + 2], k)); e.set(u * 5 + i, i * 2.1, u * 4); }
        else { D[i] += dt * 1.5; if (D[i] > 1) { D[i] = 0; } if (D[i] <= 0.02 || !A[j + 1]) { land(rnd(i * 7 + performance.now() % 997), rnd(i * 3 + performance.now() % 877), p); p.toArray(A, j); } const u = Math.max(0, D[i]); p.set(A[j], mix(13, A[j + 1], u * u), A[j + 2]); e.set(u * 9 + i, i, u * 7); }
        m.setMatrixAt(i, M.compose(p, q.setFromEuler(e), s.setScalar(kind === 'rain' && D[i] <= 0 ? 0 : size))); } m.instanceMatrix.needsUpdate = true; }
  }; return F;
}

/* ---- rice that no longer fits on the board: a heap over the table, then a room full of it ---- */
export function makeFlood(group) {
  const mat = riceMat(1.6), heap = mesh(coneGeo(56, 14, .05), mat, 0, 0, 0, group), top = mesh(new T.PlaneGeometry(40, 27, 20, 10).rotateX(-Math.PI / 2), mat, 0, 0, -4.8, group), wall = mesh(new T.PlaneGeometry(40, 28, 40, 1), riceMat(1.6, {}, true), 0, 0, 8.7, group);
  { const P = top.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, .22 * Math.sin(P.getX(i) * .9) * Math.cos(P.getZ(i) * .7)); top.geometry.computeVertexNormals(); const Q = wall.geometry.attributes.position; for (let i = 0; i < Q.count; i++) Q.setY(i, Q.getY(i) > 0 ? .22 * Math.sin(Q.getX(i) * .9) * Math.cos(13.5 * .7) : -28); wall.castShadow = top.castShadow = false; }
  for (const m of [heap, top, wall]) { m.userData.fit = false; m.visible = false; } let r = 0, l = -9; const F = {
    x: 0, z: 0, up: 0, tilt: 0, r: 0, level: -9, get nowR() { return r; }, get nowLevel() { return l; }, now() { r = F.r; l = F.level; F.put(); }, // r: wanted size of the heap, level: wanted height of the rice in the room (the table top is 0, the floor -7.5)
    high(x, z) { const h = Math.min(6.3, r * SLOPE), X = Math.min(15, r), Z = Math.min(8.4, r); return Math.max(r > .1 ? h * Math.max(0, 1 - Math.hypot((x - F.x) / X, (z - F.z) / Z)) : 0, l); },
    put() { heap.visible = r > .05; { const k = 1 - clamp((r - 3.6) / 4, 0, 1); heap.position.set(F.x, F.up * k, F.z); heap.rotation.x = F.tilt * k; } /* a small heap lies on the sloping board, a big one stands on the table */ heap.scale.set(Math.max(.01, Math.min(15, r)), Math.max(.01, Math.min(6.3, r * SLOPE)), Math.max(.01, Math.min(8.4, r))); wall.visible = l > -6; top.visible = l > -.2; wall.position.y = top.position.y = l; },
    tick(dt) { const R = r, L = l; r += (F.r - r) * damp(F.r > r ? 3.4 : 6, dt); l += clamp(F.level - l, -dt * 26, dt * 9) * (Math.abs(F.level - l) < .5 ? damp(6, dt) * 2 : 1); if (Math.abs(r - F.r) < .004) r = F.r; if (Math.abs(l - F.level) < .02) l = F.level; if (R !== r || L !== l) F.put(); return R !== r || L !== l; }
  }; F.put(); return F;
}

/* ---- the model landscape: the pile stays about as big, and the world around it shrinks ---- */
const dye = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new T.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; }, at = (g, x, y, z) => g.translate(x, y, z), B = (w, h, d, x, y, z, c) => dye(at(new T.BoxGeometry(w, h, d), x, y + h / 2, z), c);
const school = () => { const L = [B(3.0, .78, .9, 0, 0, 0, '#f2d9a6'), B(.8, 1, 1.05, 0, 0, .02, '#e8b96a'), B(3.12, .07, 1.02, 0, .78, 0, '#b6402c'), B(.92, .07, 1.17, 0, .93, .02, '#b6402c'), B(.24, .3, .05, 0, 0, .55, '#5a3214')]; for (let f = 0; f < 3; f++) for (const x of [-1.3, -.98, -.66, .66, .98, 1.3]) L.push(B(.2, .14, .03, x, .1 + f * .24, .45, '#4d7fae')); for (const x of [-.2, .2]) for (const y of [.4, .64]) L.push(B(.18, .14, .03, x, y, .54, '#4d7fae')); return mergeGeometries(L); };
const pyramid = () => { const L = []; for (let i = 0; i < 9; i++) { const w = 1.66 * (1 - i / 9); L.push(B(w, 1 / 9 + .004, w, 0, i / 9, 0, i % 2 ? '#d9b36a' : '#c99f55')); } return mergeGeometries(L); };
const mast = () => mergeGeometries([dye(at(new T.CylinderGeometry(.018, .05, .62, 8), 0, .31, 0), '#e4e7ec'), dye(at(new T.CylinderGeometry(.075, .05, .07, 12), 0, .58, 0), '#c8323c'), dye(at(new T.CylinderGeometry(.004, .014, .36, 6), 0, .82, 0), '#c8323c'), ...[0, 1, 2].map(i => dye(new T.CylinderGeometry(.008, .012, .56, 5).rotateZ(.34).translate(.1, .26, 0).rotateY(i * 2.094), '#c8323c'))]);
const tower = () => mergeGeometries([[.15, .3], [.115, .52], [.085, .7], [.055, .84], [.02, 1]].map(([r, h], i) => dye(at(new T.CylinderGeometry(r * .92, r, h, 7), 0, h / 2, 0), ['#7fa6bd', '#8fb5ca', '#a2c4d6', '#b6d3e1', '#e3ecf2'][i])));
const mountain = () => { const g = coneGeo(30, 12, .22), P = g.attributes.position, C = new Float32Array(P.count * 3), k = new T.Color(), a = new T.Color('#ffffff'), b = new T.Color('#6f7480'), c = new T.Color('#5f7a45'); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), t = Math.atan2(z, x), n = .5 + .5 * Math.sin(t * 9 + y * 7); P.setY(i, i ? Math.max(0, Math.pow(Math.max(0, y), 1.15) * (.92 + .12 * n)) : 1); const s = y + .12 * n; k.copy(s > .62 ? a : s > .26 ? b : c); k.toArray(C, i * 3); } P.needsUpdate = true; const G = g.toNonIndexed(); g.setAttribute('color', new T.BufferAttribute(C, 3)); const H = g.toNonIndexed(); H.deleteAttribute('uv'); H.computeVertexNormals(); void G; return H; };
// name, metres high, width per height, the square on which its row ends, place beside the pile (in radii of the pile at the end of the row)
export const THINGS = [['School', 12, school, 40, -.92, .82], ['Great Pyramid', 139, pyramid, 48, -.95, .8], ['Tbilisi TV tower', 274, mast, 56, -.42, 1.1], ['Tallest building', 828, tower, 56, -.98, .58], ['Mount Kazbek', 5054, mountain, 64, -.98, -.7]];
export function makeWorld() {
  const group = new T.Group(), land = new T.Group(); group.add(land); const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, flatShading: false }), H = 2.7, base = mesh(turned([[0, -.02], [4.9, -.02, .06], [4.9, .26, .08], [4.75, .3], [0, .3]], 56), paint('#8a5a30', { roughness: .5 }), 0, 0, 0, group), green = mesh(new T.CircleGeometry(4.72, 56).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ roughness: .9, map: print(256, 256, g => { g.fillStyle = '#6f9a4b'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.fillStyle = ['#7aa653', '#648f43', '#86ad5c'][i % 3]; g.beginPath(); g.ellipse(rnd(i) * 256, rnd(i + .4) * 256, 6 + rnd(i + .2) * 16, 4 + rnd(i + .6) * 9, 0, 0, 7); g.fill(); } }) }), 0, .305, 0, group); green.castShadow = false; void base;
  const pile = mesh(coneGeo(56, 14, .035), riceMat(.55), 0, .3, 0, group), note = label(.95); group.add(note); land.position.y = .3; const items = THINGS.map(([name, m, make, end, x, z]) => { const o = mesh(make(), mat, 0, 0, 0, land), t = label(1.05, 640); group.add(t); return { name, m, end, x, z, o, t, wide: name === 'Mount Kazbek' ? 1.25 : name === 'Great Pyramid' ? 1 : 1 }; });
  let view = 40, h = pileM(32), now = 32, wait = 0; const W = { group, items, pile, note, H, get size() { return H * h / pileM(view); }, get still() { return Math.abs(view - W.end) < .01 && Math.abs(h - pileM(W.n)) < pileM(W.n) * .004; }, n: 32, end: 40, words(k) { note.scale.set(.95 * k * 512 / 176, .95 * k, 1); for (const i of items) i.t.scale.set(1.05 * k * 640 / 176, 1.05 * k, 1); W.up = (k - 1) * .5; }, up: 0, jump() { view = W.end; h = pileM(W.n); now = -1; wait = 0; W.tick(0); },
    tick(dt) { // view: the square whose pile would be H high. It glides, so the world shrinks smoothly
      view += (W.end - view) * damp(3.2, dt); if (Math.abs(view - W.end) < .003) view = W.end; h = Math.exp(mix(Math.log(h), Math.log(pileM(W.n)), damp(4.5, dt) || (dt ? 0 : 1))); const S = H / (pileM(32) * 2 ** ((view - 32) / 3)), u = h * S; pile.scale.set(u / SLOPE, u, u / SLOPE); note.position.set(0, .3 + u + .62 + W.up, .3);
      for (const k of items) { const s = k.m * S, R = pileM(k.end) / SLOPE * S, on = W.end >= k.end && s > .05, a = on ? clamp((view - k.end + 5) * .5, .02, 1) : 0; k.o.visible = on; k.t.visible = on && view > k.end - 2.5 && view < k.end + 1.5; if (!on) continue; k.o.scale.set(s * k.wide, s * a, s * k.wide); k.o.position.set(k.x * R, 0, k.z * R); k.t.position.set(k.x * R - (k.name === 'Mount Kazbek' ? .3 : 0), .3 + s * a + .5 + W.up, k.z * R); }
      wait -= dt; const m = metres(h); if (now !== m && (wait <= 0 || W.still)) { now = m; wait = .1; note.say(m); } }
  }; for (const k of items) k.t.say(k.name, metres(k.m)); W.jump(); return W;
}

/* ---- things to hold ---- */
export function makeScoop() { const g = new T.Group(), wood = paint('#c08546', { roughness: .5, clearcoat: .3 }); mesh(turned([[0, 0], [.42, .02, .2], [.62, .5, .05], [.56, .52], [.36, .12, .12], [0, .09]], 28), wood, 0, 0, 0, g); const h = mesh(new T.CylinderGeometry(.075, .095, 1.5, 12), wood, .98, .62, 0, g); h.rotation.z = -1.12; mesh(new T.SphereGeometry(.12, 12, 8), wood, 1.66, .96, 0, g); const few = new T.InstancedMesh(grainGeo(), new T.MeshStandardMaterial({ color: '#fff6e2', roughness: .42 }), 4), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); for (let i = 0; i < 4; i++) few.setMatrixAt(i, M.compose(V([0, .16, -.14, .06][i], .2 + i % 2 * .03, [.05, .1, .14, -.14][i]), q.setFromEuler(e.set(0, i * 1.3 + .3, 0)), V(.26, .26, .26))); g.add(few); g.userData = { mouth: .55, hit: [.85, 1.1], few }; return g; }
