// The shelf of reusable props: materials, glass, liquids, bottles, droppers, beakers, tray, ruler, sponge, goggles.
// 1 unit = 10 cm. Every make… function returns a Group standing on y = 0.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ROOM, LUM, LAMP, LAMPAT, MOODK } from './stage.js';
import { V, mix } from './util.js';
import { tr, lang, hasWords, watchWords, onLang } from './i18n.js';

export const paint = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .45, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0, parent) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent?.add(o); return o; };
export const box = (w, h, d, r = .06) => new RoundedBoxGeometry(w, h, d, 3, r);
// profile points are [radius, height, corner rounding]
const rounded = pts => { const out = []; for (let i = 0; i < pts.length; i++) { const [r, y, k = 0] = pts[i]; if (!k || !i || i === pts.length - 1) { out.push([r, y]); continue; } const a = pts[i - 1], b = pts[i + 1], da = Math.hypot(a[0] - r, a[1] - y), db = Math.hypot(b[0] - r, b[1] - y), ka = Math.min(k, da * .49) / da, kb = Math.min(k, db * .49) / db; for (let j = 0; j <= 4; j++) { const t = j / 4, p = [r + (a[0] - r) * ka, y + (a[1] - y) * ka], q = [r + (b[0] - r) * kb, y + (b[1] - y) * kb]; out.push([(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * r + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * y + t * t * q[1]]); } } return out; };
export const turned = (pts, seg = 44) => new T.LatheGeometry(rounded(pts).map(p => new T.Vector2(Math.max(p[0], 0), p[1])), seg);
export const plate = (w, d, r) => { const s = new T.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
export const slab = (shape, depth, bevel) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 12 }).rotateX(-Math.PI / 2);

/* ---- printed things ---- */
export const FONT = 'Rubik,"Noto Sans Georgian","Trebuchet MS",sans-serif';
export const print = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const words = watchWords(() => draw(c.getContext('2d'), w, h)), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (words) { const off = onLang(() => { c.width = w; draw(c.getContext('2d'), w, h); t.needsUpdate = true; }); t.addEventListener('dispose', () => { if (!t.asleep) off(); }); /* asleep: only taken out of graphics memory for a while */ } return t; };
// longer words in another language get smaller letters, then narrower ones, so that they stay tall enough to read
export const write = (g, s, x, y, size, color, maxW, weight = 700) => { if (/[A-Za-z]/.test(s)) hasWords(); s = tr(s); g.font = `${weight} ${size}px ${FONT}`; if (maxW && lang.id !== 'en') { const w = g.measureText(s).width; if (w > maxW) g.font = `${weight} ${Math.max(size * .78, size * maxW / w)}px ${FONT}`; } g.fillStyle = color; g.fillText(s, x, y, maxW); };
const side = w => lang.id === 'en' ? w : w * .82; // on round glass, keep longer words on the side that faces the class
export const paper = (w, h, draw) => new T.MeshPhysicalMaterial({ map: print(w, h, draw), roughness: .62 });
export const INK = '#2b1b12', CREAM = '#fdf8ee', deep = hex => '#' + new T.Color(hex).lerp(new T.Color(INK), .8).getHexString(); // deep() darkens a brand colour until small text in it is easy to read on cream

/* ---- glass and liquid ---- */
const ROOMTEX = { value: null };
// Real glass bends what is behind it, but that means drawing the scene twice. Each glass has a light twin (rim, reflections, highlights) for slower computers.
export const glass = ({ body = .05, shade = '#d5ecea', ...o } = {}) => {
  const m = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .03, transmission: 1, thickness: .42, ior: 1.5, attenuationColor: '#a9d8d6', attenuationDistance: 2.2, specularIntensity: 1, envMapIntensity: 1.5, ...o });
  if (body < .3) m.onBeforeCompile = s => { s.uniforms.moodk = MOODK; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float moodk;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=moodk*vec3(.42,.62,.68)*pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.4);'); }; // against a dark room the edge of the glass catches the light
  m.userData.lite = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { room: ROOMTEX, lum: LUM, lampc: LAMP, lampat: LAMPAT, moodk: MOODK, shade: { value: new T.Color(shade) }, body: { value: body } },
    vertexShader: 'varying vec3 n,w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 n,w;uniform vec3 shade,lampat;uniform float body,moodk;${ROOM}
    void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);float c=max(dot(-v,N),0.),f=pow(1.-c,3.2);vec3 r=reflect(v,N);
      float e=smoothstep(.52,.80,1.-c);float a=clamp(body+f*.42+e*.40,0.,.96);vec3 col=shade*mix(mix(vec3(.42),vec3(.62),f),mix(vec3(.09,.20,.23),vec3(.62,.86,.92),moodk),e)*(lum*.9+lampc*.10);
      vec3 s=roomAt(r,1.2)*(.03+.42*f)*(1.-.6*e)+panes(r,.035)*lum*(.55+.6*f)+vec3(.75,.92,1.)*lum*.55*smoothstep(.80,.93,1.-c)*smoothstep(1.,.95,1.-c)+lampc*pow(max(dot(r,normalize(lampat-w)),0.),70.)*1.3;
      gl_FragColor=vec4(col,1.);vec3 body3=col*a+s;gl_FragColor.rgb=body3;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.a=a;}` });
  m.userData.lite.userData.full = m; return m;
};
export const CLEAR = glass(), AMBER = glass({ body: .62, shade: '#6a2a0a', color: '#c8702a', attenuationColor: '#6b2503', attenuationDistance: .35, thickness: .25, roughness: .08 });
export const clearGlass = () => { const L = CLEAR.userData.lite; return new T.ShaderMaterial({ uniforms: L.uniforms, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader.replace('+lampc*pow(max(dot(r,normalize(lampat-w)),0.),70.)*1.3', ''), transparent: true, depthWrite: false, blending: L.blending, blendSrc: L.blendSrc, blendDst: L.blendDst }); }; // glass that lets smoke, fire and clouds inside it show on every level
let roomTex; export const useRoomTexture = () => ROOMTEX; export const useRoom = t => { roomTex = ROOMTEX.value = t; };
// dense 0 = water, 1 = opaque. bloom() lets a new colour swirl down through the old one; boil adds rising bubbles.
export function liquid(hex, dense = .5) {
  const c = () => new T.Color(hex), m = new T.ShaderMaterial({
    uniforms: { lum: LUM, lampc: LAMP, room: { value: roomTex }, tint: { value: c() }, next: { value: c() }, glow: { value: 0 }, swirl: { value: 0 }, dense: { value: dense }, time: { value: 0 }, boil: { value: 0 }, span: { value: new T.Vector2(0, 1) } },
    vertexShader: 'varying vec3 n,w,o;void main(){o=position;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 n,w,o;uniform vec3 tint,next;uniform float dense,swirl,time,boil,glow;uniform vec2 span;${ROOM}
    float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);if(dot(N,v)>0.)N=-N;
      vec3 t=tint;if(swirl>0.){float y=clamp((o.y-span.x)/max(.001,span.y-span.x),0.,1.);vec3 q=o*vec3(3.2,1.7,3.2)+vec3(0.,time*.55,0.);q+=1.3*vec3(n3(q*.8),n3(q*.8+9.),n3(q*.8+21.));float f=n3(q)*.65+n3(q*2.3)*.35;t=mix(tint,next,smoothstep(.0,.5,swirl*2.3-(1.-y)*1.05-f*.75));}
      vec3 r=refract(v,N,.75);float f=pow(1.-max(dot(-v,N),0.),4.);vec3 back=roomAt(mix(r,vec3(-r.x,r.y,r.z),.65),1.5)*.8+.10*lum;back=mix(back,vec3(1.4)*(.30+.70*max(dot(-v,N),0.)),glow);
      vec3 c=mix(back*mix(vec3(1.),t,.85),t*((.50+.55*max(dot(N,vec3(-.88,.43,.17)),0.))*lum+lampc*.12+.30*back.g),dense);
      if(boil>0.){float a=atan(o.z,o.x);vec2 g=vec2(a*3.98,o.y*9.-time*6.);vec2 id=floor(g);float k=h3(vec3(id,1.));g.y+=k*3.;id=floor(g);k=h3(vec3(id,2.));float R=.12+.26*fract(k*7.3);vec2 p=(fract(g)-.5-vec2(fract(k*3.1)-.5,fract(k*5.7)-.5)*(.9-2.*R))*vec2(.86,1.);float d=length(p)/R;float b=smoothstep(1.,.86,d)*step(1.-boil*.62,k);c+=b*(.06+.42*smoothstep(.45,.95,d)+.5*smoothstep(.3,.1,length(p/R-vec2(-.35,.35))))*mix(vec3(1.),t,.35);}
      vec3 R=reflect(v,N);c+=f*.55*roomAt(R,2.)+panes(R,.06)*lum*(.16+.3*f);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  m.color = m.uniforms.tint.value;
  m.bloom = hex2 => { if (m.uniforms.swirl.value > .5) m.color.copy(m.uniforms.next.value); m.uniforms.next.value.set(hex2); m.uniforms.swirl.value = .001; };
  m.tick = (dt, rate = .42) => { m.uniforms.time.value += dt; const s = m.uniforms.swirl; if (s.value > 0) { s.value += dt * rate; if (s.value >= 1) { m.color.copy(m.uniforms.next.value); s.value = 0; } } };
  return m;
}

/* ---- vessels: know their own inner shape, so liquid and foam fill them correctly ---- */
export function vessel({ out, inn, top, name, foot = 0, footR = 0 }) {
  const at = y => { if (y <= inn[0][1]) return inn[0][0]; for (let i = 1; i < inn.length; i++) if (y <= inn[i][1]) return mix(inn[i - 1][0], inn[i][0], (y - inn[i - 1][1]) / (inn[i][1] - inn[i - 1][1])); return inn.at(-1)[0]; };
  const v = { name, top, out, inn, rIn: at, y0: inn[0][1], mouth: Math.min(...inn.slice(-3).map(p => p[0])), rOut: y => y < foot ? footR : at(y) + .045, tab: [0] }, N = 240;
  for (let i = 1; i <= N; i++) { const r = at(v.y0 + (top - v.y0) * (i - .5) / N); v.tab.push(v.tab[i - 1] + Math.PI * r * r * (top - v.y0) / N); }
  v.cap = v.tab[N]; // litres
  v.level = L => { if (L >= v.cap) return top; let i = 1; while (i < N && v.tab[i] < L) i++; return v.y0 + (top - v.y0) * (i - 1 + (L - v.tab[i - 1]) / (v.tab[i] - v.tab[i - 1])) / N; };
  v.model = () => { const g = new T.Group(), k = (p, i) => i && i < inn.length - 1 ? .16 : 0; mesh(turned([...out, ...inn.map((p, i) => [p[0] + .045, p[1], k(p, i)]), [inn.at(-1)[0] + .02, top + .03], ...inn.map((p, i) => [p[0], p[1], k(p, i)]).reverse(), [0, v.y0 - .03]], 52), CLEAR, 0, 0, 0, g); return g; };
  return v;
}
export function column(mat, getVessel, parent) { // fills the inside of a vessel between two heights
  const S = 48, W = 34, P = 6, rows = W + P + 2, g = new T.BufferGeometry(), p = new Float32Array(rows * (S + 1) * 3), nn = new Float32Array(p.length), f = new Float32Array(p.length), id = [];
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + S + 1; id.push(a, b, a + 1, a + 1, b, b + 1); }
  g.setIndex(id); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nn, 3)); g.setAttribute('foam', new T.BufferAttribute(f, 3)); g.setAttribute('occ', new T.BufferAttribute(new Float32Array(rows * (S + 1)), 1));
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.visible = false; parent.add(m);
  m.set = (a, b, dome = 0, twist = 0) => {
    m.visible = b - a > .004; if (!m.visible) return; const ves = getVessel(); mat.uniforms?.span?.value.set(a, b);
    for (let j = 0, q = 0; j < rows; j++) { const cap = j > W, u = cap ? 1 : j / W, y = mix(a, b, u), k = cap ? 1 - (j - W) / (P + 1) : 1, r = ves.rIn(y) * .99 * k, yy = y + (cap ? dome * (1 - k * k) : 0);
      for (let i = 0; i <= S; i++, q += 3) { const t = i / S * 6.283185, c = Math.cos(t), s = Math.sin(t); p[q] = c * r; p[q + 1] = yy; p[q + 2] = s * r; nn[q] = cap ? 0 : c; nn[q + 1] = cap ? 1 : 0; nn[q + 2] = cap ? 0 : s; f[q] = Math.cos(t + twist) * .8 * k; f[q + 1] = Math.sin(t + twist) * .8 * k; } }
    for (const k of ['position', 'normal', 'foam']) g.attributes[k].needsUpdate = true;
  };
  return m;
}

/* ---- props ---- */
const band = (r, h, y, w, hpx, draw, parent, turn = 0, arc = 0) => { const l = mesh(arc ? new T.CylinderGeometry(r, r, h, 64, 1, true, -arc / 2, arc) : new T.CylinderGeometry(r, r, h, 64, 1, true), paper(w, hpx, draw), 0, y, 0, parent); l.rotation.y = turn; l.castShadow = false; return l; };
export function makeReagentBottle({ big, small, color, tint, turn = .3 }) { // brown lab bottle, or clear if tint is given
  const g = new T.Group(); mesh(turned([[0, .02], [.55, .02, .1], [.55, 1.5, .28], [.24, 1.78, .1], [.22, 2.06], [.25, 2.09], [.25, 2.18], [.18, 2.18], [.17, 1.8, .1], [.49, 1.46, .28], [.49, .1, .06], [0, .1]]), tint ? CLEAR : AMBER, 0, 0, 0, g);
  mesh(turned([[0, .11], [.48, .11], [.48, 1.2], [0, 1.2]]), tint ? liquid(tint, .25) : paint('#5a2408', { roughness: .15 }), 0, 0, 0, g).castShadow = false;
  band(.557, 1.06, .72, 1024, 324, (c, w, h) => { c.fillStyle = CREAM; c.fillRect(0, 0, w, h); c.fillStyle = color; c.fillRect(0, 0, w, 30); c.fillRect(0, h - 20, w, 20); c.textAlign = 'center'; for (const x of [0, .5, 1]) { if (small) { write(c, big, x * w, 178, big.length > 4 ? 104 : 168, INK, side(350)); write(c, small, x * w, 268, 72, deep(color), side(350)); } else write(c, big, x * w, 226, big.length > 4 ? 112 : 178, INK, side(360)); } }, g, turn);
  g.userData = { mouth: 2.18, hit: [.62, 2.3] }; return g;
}
export function makeSqueezeBottle({ label = 'SOAP', body = '#8cc21c', shell = '#b9e34a', deep = '#5f9a00', ink = '#3f7d00' } = {}) {
  const g = new T.Group(), b = mesh(turned([[0, .02], [.5, .02, .12], [.52, .7, .5], [.4, 1.05, .4], [.48, 1.45, .4], [.2, 1.82, .2], [.17, 1.95]]), glass({ body: .55, shade: deep, color: shell, attenuationColor: deep, attenuationDistance: .5, roughness: .16, thickness: .6 }), 0, 0, 0, g); b.scale.z = .74;
  const f = mesh(turned([[0, .06], [.44, .06, .1], [.46, .7, .5], [.34, 1.05, .4], [.4, 1.3], [0, 1.3]]), paint(body, { roughness: .1, clearcoat: 1 }), 0, 0, 0, g); f.scale.z = .74; f.castShadow = false;
  mesh(turned([[0, 1.93], [.23, 1.93, .04], [.22, 2.12, .05], [.1, 2.18, .04], [.07, 2.34, .03], [0, 2.34]]), paint('#fff8ec', { roughness: .3, clearcoat: .6 }), 0, 0, 0, g);
  const l = band(.54, .62, .44, 512, 186, (c, w, h) => { c.fillStyle = '#fffdf6'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 40); c.fill(); c.textAlign = 'center'; write(c, label, w / 2, 140, 132, INK, side(440)); }, g, 0, 1.9); l.scale.z = .76; l.material.transparent = true;
  g.userData = { mouth: 2.3, hit: [.62, 2.4] }; return g;
}
export function makeDropper(color) {
  const g = new T.Group(); mesh(turned([[0, .02], [.25, .02, .05], [.25, .66, .12], [.12, .8, .04], [.12, .9], [.08, .9], [.08, .78, .04], [.215, .62, .1], [.215, .07, .03], [0, .07]], 40), CLEAR, 0, 0, 0, g);
  mesh(turned([[0, .08], [.21, .08, .03], [.21, .52], [0, .52]], 40), liquid(color, .72), 0, 0, 0, g).castShadow = false;
  mesh(turned([[0, .86], [.15, .86, .02], [.15, 1.02, .03], [.09, 1.06, .03], [.105, 1.2, .08], [.05, 1.36, .05], [0, 1.37]], 32), paint('#26211f', { roughness: .6 }), 0, 0, 0, g);
  g.userData = { mouth: 1.36, hit: [.36, 1.45] }; return g;
}
export function makeBeaker({ label, sub, color, fill = '#eef6fb', dense = .1, froth, scale = 1, turn = -.25 }) {
  const g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(scale);
  mesh(turned([[0, .02], [.5, .02, .08], [.5, 1.05, .04], [.56, 1.12], [.5, 1.115], [.455, 1.04, .04], [.455, .09, .05], [0, .09]]), CLEAR, 0, 0, 0, b);
  const liquidMesh = mesh(turned([[0, .1], [.448, .1, .03], [.448, .58], [0, .58]]), liquid(fill, dense), 0, 0, 0, b); liquidMesh.castShadow = false;
  const frothMesh = froth ? mesh(turned([[0, .57], [.447, .57], [.44, .66, .04], [0, .69]]), paint(froth, { roughness: .8 }), 0, 0, 0, b) : null;
  band(.507, .56, .37, 512, 316, (q, w, h) => { q.fillStyle = CREAM; q.fillRect(0, 0, w, h); q.fillStyle = color; q.fillRect(0, 0, w, 28); q.textAlign = 'center'; if (sub) { write(q, label, w / 2, 170, label.length > 6 ? 108 : 150, INK, side(460)); write(q, sub, w / 2, 262, 86, deep(color), side(440)); } else write(q, label, w / 2, 222, 170, INK, side(460)); }, b, turn, 1.8);
  g.userData = { mouth: 1.12 * scale, hit: [.6 * scale, 1.25 * scale], liquid: liquidMesh, froth: frothMesh }; return g;
}
export function makeTray() {
  const g = new T.Group(), en = paint('#083a74', { roughness: .5, clearcoat: .45, clearcoatRoughness: .14, envMapIntensity: .35 }), lip = paint('#f3f6f8', { roughness: .22, clearcoat: 1 }); mesh(slab(plate(6.3, 4.9, .55), .02, .02), en, 0, .03, 0, g);
  const rim = plate(6.72, 5.32, .78); rim.holes.push(plate(6.34, 4.94, .6)); mesh(slab(rim, .24, .07), en, 0, .09, 0, g); const top = plate(6.80, 5.40, .82); top.holes.push(plate(6.56, 5.16, .71)); mesh(slab(top, .012, .03), lip, 0, .39, 0, g).castShadow = false; return g;
}
export function makeSponge() {
  const g = new T.Group(), t = print(256, 256, (c, w, h) => { c.fillStyle = '#f6c62f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = Math.random() < .7 ? '#d99e12' : '#ffe27a'; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 5, 1 + Math.random() * 4, 0, 0, 7); c.fill(); } });
  mesh(box(1.5, .42, .95, .1), new T.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 3, roughness: .9 }), 0, .23, 0, g); mesh(box(1.5, .14, .95), paint('#2f8a45', { roughness: 1 }), 0, .5, 0, g); g.userData = { mouth: .7, hit: [.85, .8] }; return g;
}
export function makeRuler(n = 12) { // n × 10 cm, standing
  const g = new T.Group(), t = print(200, 200 * n, (c, w, h) => { c.fillStyle = CREAM; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const y = h - (i + 1) * 200; if (i % 2 === 0) { c.fillStyle = '#c81a28'; c.fillRect(0, y, w, 200); } c.fillStyle = i % 2 ? INK : '#fff'; for (let k = 0; k < 10; k++) c.fillRect(0, y + k * 20, k ? (k === 5 ? 62 : 36) : 84, 5); c.textAlign = 'right'; write(c, String((i + 1) * 10), w - 10, y + 74, 72, i % 2 ? INK : '#fff'); } });
  const side = paint('#e9dcc6', { roughness: .5 }); mesh(new T.BoxGeometry(.72, n, .1), [side, side, side, side, new T.MeshPhysicalMaterial({ map: t, roughness: .4, clearcoat: .4 }), side], 0, n / 2 + .02, 0, g); mesh(box(1.7, .3, 1.1, .12), paint('#17606c', { roughness: .35, clearcoat: .6 }), 0, .15, 0, g); return g;
}
export function makeFlag() { // the sliding arrow; userData.show(small, big) writes on it
  const g = new T.Group(), s = new T.Shape(), y = paint('#f0a512', { roughness: .3, clearcoat: .8 }); s.moveTo(-1.9, -.33); s.lineTo(-.72, -.33); s.quadraticCurveTo(-.6, -.32, -.5, -.2); s.lineTo(-.4, 0); s.lineTo(-.5, .2); s.quadraticCurveTo(-.6, .32, -.72, .33); s.lineTo(-1.9, .33); s.quadraticCurveTo(-2.05, .33, -2.05, .2); s.lineTo(-2.05, -.2); s.quadraticCurveTo(-2.05, -.33, -1.9, -.33);
  mesh(new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4 }), y, 0, 0, .02, g); mesh(box(.9, .22, .3), y, 0, 0, 0, g);
  const face = mesh(new T.PlaneGeometry(1.5, .56), new T.MeshBasicMaterial({ transparent: true, toneMapped: false }), -1.28, 0, .152, g); face.castShadow = false;
  g.userData = { mouth: .4, hit: [1.05, 1], show(a, b) { face.material.map?.dispose(); face.material.map = print(300, 112, (c, w) => { c.textAlign = 'center'; const en = lang.id === 'en'; write(c, a, w / 2, en ? 40 : 34, en ? 42 : 36, INK, 280, 500); write(c, b, w / 2, en ? 102 : 98, en ? 72 : 60, INK, 294); }); face.material.needsUpdate = true; } }; return g;
}
export function makeGoggles() {
  const g = new T.Group(), b = new T.Group(), fr = paint('#17606c', { roughness: .35, clearcoat: .7 }); g.add(b);
  for (const s of [-1, 1]) { const c = new T.Group(); c.position.set(s * .6, 0, 0); c.rotation.y = s * .16; b.add(c); mesh(new T.TorusGeometry(.47, .1, 20, 48), fr, 0, 0, .12, c); const cup = mesh(new T.CylinderGeometry(.47, .55, .4, 48, 1, true), paint('#17606c', { roughness: .4, side: T.DoubleSide }), 0, 0, -.08, c); cup.rotation.x = Math.PI / 2; const ln = mesh(new T.SphereGeometry(.9, 32, 12, 0, 6.3, 0, .54), glass({ body: .12, color: '#d5f3ee', thickness: .02, ior: 1.2, roughness: 0 }), 0, 0, -.68, c); ln.rotation.x = Math.PI / 2; ln.castShadow = false; }
  mesh(new T.CapsuleGeometry(.07, .2, 6, 12), fr, 0, .05, .1, b).rotation.z = Math.PI / 2;
  const path = new T.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => { const a = mix(0, Math.PI, i / 23); return V(Math.cos(a) * (1.1 + .5 * Math.min(1, Math.sin(a) * 2.2)), Math.sin(a) * .12, -Math.sin(a) * 3 - .05); }));
  const strap = mesh(new T.TubeGeometry(path, 60, .07, 8), paint('#e8930c', { roughness: .8 }), 0, 0, 0, b); strap.scale.z = .3; g.userData = { mouth: .5, hit: [1.15, 1.1], body: b, strap }; return g;
}
export function makeStream(parent) { // the liquid falling from a bottle
  const m = liquid('#dff1ff', .1), s = mesh(new T.CylinderGeometry(.75, 1, 1, 14, 6), m, 0, 0, 0, parent); s.visible = false; s.castShadow = false;
  s.show = (from, bottom, x, z, r, color, dense, t) => { const h = Math.max(.05, from.y - bottom); s.visible = true; r *= 1 + Math.sin(t * 23) * .07; s.scale.set(r, h, r); s.position.set(mix(x, from.x, .4), bottom + h / 2, z); m.color.set(color); m.uniforms.dense.value = dense; }; return s;
}
export function makeLemon() { // squeezy lemon juice bottle
  const g = new T.Group(), skin = print(256, 256, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = Math.random() < .6 ? '#5a5a5a' : '#a0a0a0'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 1.6, 0, 7); c.fill(); } }); skin.wrapS = skin.wrapT = T.RepeatWrapping; skin.repeat.set(3, 2);
  mesh(turned([[0, .02], [.2, .02, .06], [.52, .32, .3], [.58, .72, .4], [.42, 1.18, .3], [.2, 1.38, .08], [.17, 1.46]]), paint('#f7cf1d', { roughness: .38, clearcoat: .5, bumpMap: skin, bumpScale: 1.2 }), 0, 0, 0, g);
  mesh(turned([[0, 1.42], [.21, 1.42, .03], [.2, 1.62, .04], [.09, 1.68, .03], [.06, 1.86, .02], [0, 1.86]]), paint('#2f9b57', { roughness: .35, clearcoat: .6 }), 0, 0, 0, g);
  const leaf = mesh(new T.SphereGeometry(.26, 20, 12), paint('#3aa64f', { roughness: .5 }), .24, 1.5, 0, g); leaf.scale.set(1, .16, .5); leaf.rotation.z = -.35;
  band(.585, .44, .74, 512, 196, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fffdf6'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 40); c.fill(); c.textAlign = 'center'; write(c, 'LEMON', w / 2, 140, 120, INK, side(450)); }, g, .25, 1.7).material.transparent = true;
  g.userData = { mouth: 1.84, hit: [.66, 1.9] }; return g;
}
export function makeCabbage() { // half a red cabbage, cut side to the viewer
  const g = new T.Group(), cut = print(512, 512, (c, w) => { const m = w / 2; c.fillStyle = '#dcb9df'; c.fillRect(0, 0, w, w); c.lineCap = 'round'; for (let r = 0; r < 13; r++) { const R = 236 - r * 17; if (R < 20) break; for (const s of [-1, 1]) { c.strokeStyle = r % 2 ? '#5d1263' : '#8a2a86'; c.lineWidth = 12 - r * .45; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = -Math.PI / 2 + s * i / 60 * 2.75, q = R * (1 + .05 * Math.sin(a * 7 + r * 1.9) + .035 * Math.sin(a * 13 + r)); const x = m + Math.cos(a) * q, y = m + Math.sin(a) * q * .96 + r * 3; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } } c.fillStyle = '#f7eff6'; c.beginPath(); c.moveTo(m - 34, w); c.quadraticCurveTo(m - 16, m + 60, m, m - 20); c.quadraticCurveTo(m + 16, m + 60, m + 34, w); c.fill(); });
  const dome = mesh(new T.SphereGeometry(.98, 48, 32, 0, Math.PI), paint('#6b1f74', { roughness: .36, clearcoat: .5 }), 0, .94, 0, g); dome.rotation.y = Math.PI; dome.scale.set(1, .96, .9);
  const face = mesh(new T.CircleGeometry(.98, 64), new T.MeshPhysicalMaterial({ map: cut, roughness: .5, clearcoat: .3 }), 0, .94, .002, g); face.scale.y = .96; g.rotation.x = -.16; g.position.y = .02;
  const w = new T.Group(); w.add(g); w.userData = { mouth: 1.9, hit: [1, 1.9] }; return w;
}
export function makeJug({ fill, label = 'CABBAGE', sub = 'juice' }) { // a bigger beaker with a handle
  const g = makeBeaker({ label, sub, color: '#6b1f74', fill, dense: .8, scale: 1.45, turn: .15 }), h = mesh(new T.TorusGeometry(.42, .075, 14, 40, Math.PI), CLEAR, .74, .82, 0, g); h.rotation.z = -Math.PI / 2; g.userData.liquid.scale.y = 1.5; return g;
}
export function makeIceBox() { // insulated box; userData.chunk is the piece you can take
  const g = new T.Group(), white = paint('#f4f6f5', { roughness: .85 }), ice = paint('#f2fbff', { roughness: .32, clearcoat: .6, transmission: .35, thickness: .5, ior: 1.31 }); mesh(box(2.1, .12, 1.5, .05), white, 0, .08, 0, g); for (const [w, d, x, z] of [[2.1, .16, 0, .67], [2.1, .16, 0, -.67], [.16, 1.5, .97, 0], [.16, 1.5, -.97, 0]]) mesh(box(w, .84, d, .05), white, x, .46, z, g);
  mesh(new T.PlaneGeometry(1.5, .42), new T.MeshPhysicalMaterial({ map: print(512, 144, (c, w, h) => { c.fillStyle = '#17606c'; c.beginPath(); c.roundRect(0, 0, w, h, 26); c.fill(); c.textAlign = 'center'; write(c, 'DRY ICE', w / 2, 100, 88, '#fff', 460); }), transparent: true, roughness: .6 }), 0, .47, .757, g).castShadow = false;
  const lump = s => { const q = new T.IcosahedronGeometry(s, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const k = .82 + .3 * Math.abs(Math.sin(p.getX(i) * 13 + p.getY(i) * 7.7 + p.getZ(i) * 9.1)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .8, p.getZ(i) * k); } q.computeVertexNormals(); return q; };
  for (const [x, y, z, s] of [[-.55, .5, .2, .3], [.05, .5, -.25, .33], [.6, .48, .2, .3], [.3, .46, .3, .26], [-.4, .46, -.3, .28]]) mesh(lump(s), ice, x, y, z, g).rotation.set(x * 5, z * 9, y); const chunk = new T.Group(); mesh(lump(.32), ice, 0, .28, 0, chunk); chunk.userData = { mouth: .6, hit: [.55, .75] }; g.userData = { chunk }; return g;
}
export function makeScale(colorAt) { // pH board with a sliding pointer: userData.point(pH)
  const on = p => { const q = new T.Color(colorAt(p)); return .2126 * q.r + .7152 * q.g + .0722 * q.b > .2 ? INK : '#fff'; }; // ink on light colours, white on dark ones
  const g = new T.Group(), W = 8.4, t = print(1680, 230, (c, w, h) => { for (let x = 0; x < w; x++) { c.fillStyle = colorAt(1 + (x - 56) / (w - 112) * 13); c.fillRect(x, 0, 1, h); } c.textAlign = 'center'; for (let i = 1; i <= 14; i++) { const x = 56 + (i - 1) / 13 * (w - 112); write(c, String(i), x, 146, i === 7 ? 104 : 84, on(i)); } write(c, 'acid', 110, 212, 50, on(1.6), 200, 600); write(c, 'neutral', 56 + 6 / 13 * (w - 112), 212, 50, on(7), 260, 600); write(c, 'base', w - 116, 212, 50, on(13.4), 200, 600); });
  const wood = paint('#b9814c', { roughness: .5 }); mesh(box(W + .3, 1.42, .14, .06), wood, 0, 0, 0, g); mesh(new T.PlaneGeometry(W, 1.15), new T.MeshPhysicalMaterial({ map: t, roughness: .4, clearcoat: .5 }), 0, 0, .076, g).castShadow = false; for (const s of [-1, 1]) mesh(new T.CylinderGeometry(.09, .09, 9, 20), wood, s * 3.6, -4.6, -.08, g);
  const p = new T.Group(); g.add(p); p.position.set(0, .82, .1); const s = new T.Shape(); s.moveTo(0, -.2); s.lineTo(-.22, .1); s.lineTo(-.72, .1); s.quadraticCurveTo(-.82, .1, -.82, .2); s.lineTo(-.82, .54); s.quadraticCurveTo(-.82, .64, -.72, .64); s.lineTo(.72, .64); s.quadraticCurveTo(.82, .64, .82, .54); s.lineTo(.82, .2); s.quadraticCurveTo(.82, .1, .72, .1); s.lineTo(.22, .1); mesh(new T.ExtrudeGeometry(s, { depth: .08, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3 }), paint('#f0a512', { roughness: .3, clearcoat: .8 }), 0, 0, 0, p);
  const face = mesh(new T.PlaneGeometry(1.5, .5), new T.MeshBasicMaterial({ transparent: true, toneMapped: false }), 0, .37, .112, p); face.castShadow = false; let shown = '';
  g.userData = { target: 7, pointer: p, point(v) { g.userData.target = v; const s = 'pH ' + v.toFixed(1); if (s === shown) return; shown = s; face.material.map?.dispose(); face.material.map = print(300, 100, (c, w) => { c.textAlign = 'center'; write(c, s, w / 2, 72, 68, INK, 290); }); face.material.needsUpdate = true; }, tick(k) { p.position.x += (((g.userData.target - 1) / 13 - .5) * W * (1 - 112 / 1680) - p.position.x) * k; } }; return g;
}
export function makeStar(size = .3) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 + Math.PI / 2, r = i % 2 ? size * .48 : size; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return mesh(new T.ExtrudeGeometry(s, { depth: size * .25, bevelEnabled: true, bevelSize: size * .12, bevelThickness: size * .12, bevelSegments: 4 }), paint('#ffc021', { roughness: .22, clearcoat: 1, metalness: .15 })); }

export function makeBurner() { // gas burner on a heat mat; userData.top is where the flame starts
  const g = new T.Group(), steel = paint('#c9ced2', { metalness: 1, roughness: .26, envMapIntensity: 1.3 }), dark = paint('#2f3a40', { roughness: .42, clearcoat: .5 }); mesh(slab(plate(3.1, 2.5, .16), .06, .015), paint('#d9d5cc', { roughness: .95 }), 0, .02, 0, g);
  mesh(turned([[0, .1], [.82, .1, .05], [.82, .2, .08], [.5, .34, .15], [.24, .46, .06], [.24, .62], [0, .62]]), dark, 0, 0, 0, g); mesh(turned([[.2, .5], [.27, .5, .02], [.27, .92, .02], [.2, .92]]), steel, 0, 0, 0, g); mesh(turned([[0, .6], [.2, .6], [.2, 1.94, .03], [.265, 1.98, .02], [.265, 2.12, .02], [.205, 2.12], [.205, 1.7], [0, 1.7]]), steel, 0, 0, 0, g);
  for (const s of [-1, 1]) { const o = mesh(new T.CylinderGeometry(.085, .085, .02, 24), paint('#0c0f11'), s * .16, .72, .222, g); o.rotation.x = Math.PI / 2; o.rotation.z = -s * .6; o.castShadow = false; if (s > 0) o.visible = false; else o.position.x = 0, o.rotation.z = 0, o.position.z = .27; }
  const hose = new T.CatmullRomCurve3([V(.2, .56, -.1), V(.75, .5, -.35), V(1.35, .22, -.9), V(1.9, .13, -1.9), V(2.6, .13, -3.2), V(2.4, .13, -5.2), V(3.4, .13, -8.4)]); mesh(new T.TubeGeometry(hose, 90, .11, 14), paint('#d8661a', { roughness: .5, clearcoat: .3 }), 0, 0, 0, g); const tap = mesh(new T.CylinderGeometry(.075, .075, .4, 16), steel, .32, .56, -.13, g); tap.rotation.z = Math.PI / 2; tap.rotation.y = .4; g.userData = { top: 2.12 }; return g;
}
export function makeLighter() { // long-necked gas lighter, standing on its base; userData.spark is its little flame
  const g = new T.Group(), red = paint('#d8232f', { roughness: .28, clearcoat: .9 }); mesh(turned([[0, .02], [.3, .02, .06], [.3, .5, .3], [.24, 1.0, .3], [.17, 1.35, .1], [0, 1.4]], 40), red, 0, 0, 0, g).scale.z = .72; mesh(box(.12, .36, .2, .05), paint('#2b1b12', { roughness: .4 }), .25, .86, 0, g); mesh(new T.CylinderGeometry(.062, .078, 1.3, 20), paint('#cfd3d6', { metalness: 1, roughness: .25 }), 0, 1.95, 0, g);
  const s = mesh(new T.SphereGeometry(.07, 16, 16), new T.MeshBasicMaterial({ color: new T.Color(2.2, 1.35, .5), transparent: true, blending: T.AdditiveBlending, depthWrite: false }), 0, 2.72, 0, g); s.scale.set(1, 2.3, 1); s.castShadow = false; s.visible = false; g.userData = { mouth: 2.65, hit: [.45, 2.6], spark: s }; return g;
}
export function makeSplint(n = 1, lean = .12) { // soaked wooden stick, wet tip at the origin; userData.char(0…1) blackens the tip. n > 1 makes a tied bunch
  const g = new T.Group(), wood = paint('#d9b27c', { roughness: .8 }), tip = paint('#8f6a3c', { roughness: .35, clearcoat: .6 }), wet = tip.color.clone(), coal = new T.Color('#17100c'); g.rotation.z = -lean;
  for (let i = 0; i < n; i++) { const s = new T.Group(), a = i / n * 6.283; if (n > 1) { s.position.set(Math.cos(a) * .16, 0, Math.sin(a) * .12); s.rotation.set(Math.sin(a) * .07, a, -Math.cos(a) * .1); } g.add(s); mesh(box(.17, .74, .06, .018), tip, 0, .36, 0, s); mesh(box(.17, 1.95, .06, .018), wood, 0, 1.67, 0, s); }
  if (n > 1) for (const y of [1.6, 1.68]) mesh(new T.TorusGeometry(.26, .035, 10, 40), paint('#c81a28', { roughness: .7 }), 0, y, 0, g).rotation.x = Math.PI / 2;
  const w = new T.Group(); w.add(g); w.userData = { mouth: 0, hit: n > 1 ? [.8, 2.7] : [.62, 2.7], char(k) { tip.color.copy(wet).lerp(coal, k); tip.clearcoat = .6 * (1 - k); } }; return w;
}
export function makeJar() { // brown glass jar that hides what is inside; userData.show(text, colour) prints its label
  const g = new T.Group(); mesh(turned([[0, .02], [.54, .02, .1], [.54, 1.12, .14], [.45, 1.26, .05], [.45, 1.36], [.5, 1.38, .02], [.5, 1.5, .02], [.4, 1.5], [.4, 1.24, .05], [.47, 1.08, .12], [.47, .1, .05], [0, .1]]), AMBER, 0, 0, 0, g); mesh(turned([[0, .11], [.46, .11], [.46, .92], [0, .92]]), paint('#3d1705', { roughness: .1, clearcoat: 1 }), 0, 0, 0, g).castShadow = false;
  const l = band(.547, .74, .58, 512, 330, () => { }, g, 0, 2.05), m = l.material; m.emissive.set('#fff');
  g.userData = { mouth: 1.5, hit: [.6, 1.6], label: m, show(text, color) { m.map?.dispose(); m.map = m.emissiveMap = print(512, 330, (c, w, h) => { c.fillStyle = CREAM; c.fillRect(0, 0, w, h); c.fillStyle = '#17606c'; c.fillRect(0, 0, w, 24); c.fillRect(0, h - 24, w, 24); c.textAlign = 'center'; c.textBaseline = 'middle'; write(c, text, color ? 158 : w / 2, 176, 230, INK); if (color) { c.fillStyle = color; c.beginPath(); c.moveTo(352, 52); c.bezierCurveTo(372, 120, 446, 150, 440, 216); c.bezierCurveTo(436, 270, 398, 286, 352, 286); c.bezierCurveTo(306, 286, 268, 268, 264, 214); c.bezierCurveTo(262, 170, 304, 160, 352, 52); c.fill(); } }); m.needsUpdate = true; } }; return g;
}
export function makeTile({ symbol, name, no }) { // an element tile that leans back a little
  const g = new T.Group(), b = new T.Group(), m = new T.MeshPhysicalMaterial({ roughness: .5, clearcoat: .3, emissive: '#fff' }); m.map = m.emissiveMap = print(384, 336, (c, w, h) => { c.fillStyle = CREAM; c.fillRect(0, 0, w, h); c.fillStyle = '#17606c'; c.fillRect(0, h - 92, w, 92); c.textAlign = 'left'; write(c, String(no), 22, 62, 50, '#6d5a4a', 100, 500); c.textAlign = 'center'; write(c, symbol, w / 2 + 18, 208, 190, INK, 290); write(c, name, w / 2, h - 28, 66, '#fff', 350); });
  mesh(box(1.4, 1.24, .16, .05), paint('#c79257', { roughness: .5 }), 0, .62, 0, b); mesh(new T.PlaneGeometry(1.28, 1.12), m, 0, .62, .083, b).castShadow = false; b.rotation.x = -.2; b.position.y = .02; g.add(b); g.userData = { mouth: 1.25, hit: [.72, 1.3], face: m }; return g;
}

export function makeHotPlate() { // userData.top is the height of the plate, userData.glow(0…1) lights it
  const g = new T.Group(), white = paint('#eef0ee', { roughness: .35, clearcoat: .6 }), ring = new T.MeshPhysicalMaterial({ color: '#1b1d20', roughness: .28, clearcoat: .8, emissive: '#ff3a0a', emissiveIntensity: 0 }); mesh(box(2.35, .46, 2.5, .1), white, 0, .29, 0, g); mesh(box(2.05, .1, 1.95, .04), paint('#15171a', { roughness: .22, clearcoat: 1 }), 0, .55, -.18, g); mesh(new T.CylinderGeometry(.86, .86, .03, 56), ring, 0, .605, -.18, g);
  const lamp = new T.MeshPhysicalMaterial({ color: '#5a1410', emissive: '#ff4422', emissiveIntensity: 0, roughness: .3 }), k = mesh(new T.CylinderGeometry(.19, .21, .14, 32), paint('#2b1b12', { roughness: .4 }), .62, .29, 1.3, g); k.rotation.x = Math.PI / 2; mesh(box(.05, .28, .05, .02), paint('#fff'), .62, .33, 1.38, g); mesh(new T.SphereGeometry(.07, 16, 12), lamp, .2, .3, 1.25, g);
  mesh(new T.PlaneGeometry(1.15, .34), new T.MeshPhysicalMaterial({ map: print(460, 136, (c, w) => { c.textAlign = 'center'; write(c, 'HOT PLATE', w / 2, 98, 82, '#c81a28', 440); }), transparent: true, roughness: .6 }), -.5, .29, 1.256, g).castShadow = false; for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) mesh(new T.CylinderGeometry(.1, .1, .08, 16), paint('#222'), x, .04, z, g);
  g.userData = { top: .62, z: -.18, glow(v) { ring.emissiveIntensity = v * 1.5; lamp.emissiveIntensity = v * 2.5; } }; return g;
}
export function makeIceBath() { // bowl of ice water; userData.floor is where a flask stands
  const g = new T.Group(); mesh(turned([[0, .02], [1.0, .02, .16], [1.24, .5, .3], [1.32, 1.0], [1.36, 1.03], [1.29, 1.04], [1.25, .98], [1.17, .5, .3], [.95, .1, .14], [0, .1]]), CLEAR, 0, 0, 0, g); const w = mesh(turned([[0, .11], [.94, .11, .1], [1.15, .5, .3], [1.2, .74], [0, .74]]), liquid('#8fd0ea', .35), 0, 0, 0, g); w.castShadow = false;
  const ice = paint('#e9f7ff', { roughness: .12, clearcoat: 1, transparent: true, opacity: .82 }); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + (i % 3) * .1, c = mesh(box(.27, .25, .27, .05), ice, Math.cos(a) * (1.0 + (i % 2) * .05), .75 + (i % 3) * .035, Math.sin(a) * (1.0 + (i % 2) * .05), g); c.rotation.set(i, i * 2.1, i * .7); }
  g.userData = { floor: .13 }; return g;
}
export function makeSlate() { const g = new T.Group(); mesh(turned([[0, .01], [1.3, .01, .03], [1.32, .1, .03], [0, .1]], 72), paint('#20262b', { roughness: .55, clearcoat: .2 }), 0, 0, 0, g); g.userData = { top: .1 }; return g; }
export function makeSeedRod() { // glass rod with a crystal on its tip; the tip is the origin
  const g = new T.Group(), rod = mesh(new T.CylinderGeometry(.055, .055, 2.2, 20), paint('#bfe3ea', { roughness: .08, clearcoat: 1 }), 0, 1.2, 0, g); rod.castShadow = true; const q = new T.IcosahedronGeometry(.12, 0); for (const [x, y, z, s] of [[0, .08, 0, 1], [.07, .15, .03, .7], [-.06, .16, -.03, .65]]) { const m = mesh(q, paint('#fff', { roughness: .2, clearcoat: 1, flatShading: true }), x, y, z, g); m.scale.setScalar(s); m.rotation.set(x * 40, y * 20, z * 30); }
  mesh(new T.SphereGeometry(.085, 16, 12), paint('#d8232f', { roughness: .3, clearcoat: 1 }), 0, 2.32, 0, g); g.userData = { mouth: 0, hit: [.5, 2.5] }; return g;
}

export function makeCrank() { // hand generator: userData.turn(angle) spins the wheel, userData.glow(0…1) lights the bulb, userData.cy is the wheel centre
  const g = new T.Group(), teal = paint('#17606c', { roughness: .35, clearcoat: .7 }), yel = paint('#f0a512', { roughness: .3, clearcoat: .8 }), steel = paint('#c9ced2', { metalness: 1, roughness: .26 }); mesh(box(2.1, .22, 1.3, .08), teal, 0, .12, 0, g); mesh(box(1.25, 1.5, .62, .12), teal, 0, .95, -.12, g); mesh(new T.CylinderGeometry(.16, .16, .5, 24), steel, 0, 1.3, .28, g).rotation.x = Math.PI / 2;
  const w = new T.Group(); w.position.set(0, 1.3, .5); g.add(w); mesh(new T.TorusGeometry(.78, .085, 14, 56), yel, 0, 0, 0, w); for (let i = 0; i < 3; i++) { const s = mesh(box(1.52, .1, .06, .03), yel, 0, 0, 0, w); s.rotation.z = i * Math.PI / 3; } mesh(new T.CylinderGeometry(.17, .17, .16, 28), steel, 0, 0, .02, w).rotation.x = Math.PI / 2; mesh(new T.CylinderGeometry(.075, .075, .5, 18), steel, .78, 0, .24, w).rotation.x = Math.PI / 2; const knob = mesh(new T.CapsuleGeometry(.14, .2, 8, 18), paint('#d8232f', { roughness: .3, clearcoat: 1 }), .78, 0, .5, w); knob.rotation.x = Math.PI / 2;
  const bulb = new T.MeshPhysicalMaterial({ color: '#fff3cf', roughness: .1, clearcoat: 1, emissive: '#ffb52e', emissiveIntensity: 0 }); mesh(new T.CylinderGeometry(.15, .17, .16, 24), steel, .72, 1.76, -.12, g).visible = false; mesh(new T.CylinderGeometry(.13, .15, .14, 24), steel, 0, 1.77, -.12, g); const b = mesh(new T.SphereGeometry(.2, 24, 18), bulb, 0, 1.98, -.12, g); b.scale.y = 1.15;
  g.userData = { mouth: 2.2, cy: 1.3, hit: [1.0, 2.3], turn(a) { w.rotation.z = a; }, glow(v) { bulb.emissiveIntensity = v * 2.6; } }; return g;
}
export function makeRocket() { // see-through rocket: userData.fill(['H','O',…]) shows the gas as molecules, userData.tick(t) makes them bounce, userData.chute(0…1) opens the parachute
  const g = new T.Group(), red = paint('#d8232f', { roughness: .25, clearcoat: 1 }), teal = paint('#17606c', { roughness: .3, clearcoat: .8 }), body = mesh(turned([[.15, .2], [.34, .36, .16], [.38, .9, .5], [.34, 1.36, .12], [.30, 1.4], [.27, 1.38], [.31, 1.32, .1], [.345, .9, .5], [.31, .39, .14], [.12, .24]], 48), glass({ body: .10 }), 0, 0, 0, g); body.castShadow = true; body.renderOrder = 4; mesh(new T.CylinderGeometry(.30, .30, .98, 36, 1, true), paint('#12414c', { roughness: .8, side: T.BackSide }), 0, .86, 0, g).castShadow = false;
  mesh(turned([[0, 1.36], [.35, 1.36, .03], [.33, 1.5, .3], [.17, 1.92, .2], [0, 2.1]], 40), red, 0, 0, 0, g); mesh(turned([[.16, 0], [.21, 0, .02], [.17, .24, .03], [.2, .3], [.1, .3], [.12, .05]], 32), paint('#c9ced2', { metalness: 1, roughness: .28 }), 0, 0, 0, g);
  const fin = new T.Shape(); fin.moveTo(.3, .72); fin.quadraticCurveTo(.72, .5, .74, -.02); fin.lineTo(.56, .02); fin.quadraticCurveTo(.46, .26, .27, .32); for (let i = 0; i < 4; i++) { const f = mesh(new T.ExtrudeGeometry(fin, { depth: .05, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), teal, 0, 0, 0, g); f.rotation.y = i * Math.PI / 2 + Math.PI / 4; }
  const ballH = paint('#ffffff', { roughness: .2, clearcoat: 1 }), ballO = paint('#e01e28', { roughness: .2, clearcoat: 1 }), geo = new T.SphereGeometry(1, 18, 14), M = Array.from({ length: 6 }, (_, i) => { const p = new T.Group(); g.add(p); const mk = m => [-1, 1].map(s => { const b = mesh(geo, m, s * (m === ballO ? .082 : .066), 0, 0, p); b.scale.setScalar(m === ballO ? .118 : .094); b.castShadow = false; return b; }); return { p, h: mk(ballH), o: mk(ballO), k: 0, on: '', home: [(i % 2 ? .13 : -.13) + (i % 3 - 1) * .02, .60 + (i / 2 | 0) * .27, .04 + (i % 3 - 1) * .05] }; });
  const chute = new T.Group(); chute.position.y = 2.0; g.add(chute); const cloth = print(512, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fdf8ee' : '#e8930c'; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } }); mesh(new T.SphereGeometry(1.25, 40, 14, 0, 6.2832, 0, 1.25), new T.MeshPhysicalMaterial({ map: cloth, roughness: .75, side: T.DoubleSide }), 0, 1.1, 0, chute).scale.y = .8; const cord = paint('#3a2a20'); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, s = mesh(new T.CylinderGeometry(.012, .012, 1.86, 6), cord, Math.cos(a) * .59, .72, Math.sin(a) * .59, chute); s.rotation.set(Math.sin(a) * .69, 0, -Math.cos(a) * .69); s.castShadow = false; } chute.visible = false;
  g.userData = { mouth: 0, hit: [.62, 2.1], fill(list) { M.forEach((m, i) => { m.on = list[i] || ''; if (m.on) for (const [b, k] of [[m.h, 'H'], [m.o, 'O']]) b.forEach(x => { x.visible = m.on === k; }); }); }, chute(k) { chute.visible = k > .02; chute.scale.set(k, .3 + .7 * k, k); }, tick(dt, t) { M.forEach((m, i) => { m.k += ((m.on ? 1 : 0) - m.k) * Math.min(1, dt * 9); m.p.visible = m.k > .02; m.p.scale.setScalar(m.k || .001); m.p.position.set(m.home[0] + Math.sin(t * 3.1 + i * 2) * .045, m.home[1] + Math.sin(t * 2.6 + i * 1.7) * .05, m.home[2] + Math.cos(t * 2.9 + i) * .05); m.p.rotation.set(t * 1.3 + i, t * 1.7 + i * 2, i); }); } }; g.userData.fill([]); return g;
}
export function makePad() { // launch stand; userData.top is where the rocket stands
  const g = new T.Group(), dark = paint('#2b3238', { roughness: .4, clearcoat: .5 }), steel = paint('#c9ced2', { metalness: 1, roughness: .28 }); mesh(turned([[0, .01], [1.2, .01, .05], [1.12, .2, .05], [0, .2]], 56), dark, 0, 0, 0, g); band(1.165, .17, .105, 1024, 48, (c, w, h) => { for (let i = 0; i < 32; i++) { c.fillStyle = i % 2 ? '#1d2226' : '#f0b012'; c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 32, 0); c.lineTo(i * 32 + 48, h); c.lineTo(i * 32 + 16, h); c.fill(); } }, g).scale.set(1, 1, 1); mesh(new T.CylinderGeometry(.11, .13, .3, 24), steel, 0, .33, 0, g); mesh(new T.CylinderGeometry(.05, .05, .9, 14), steel, -.55, .62, -.45, g); g.userData = { top: .46 }; return g;
}
export function makeButton(label = 'LAUNCH') { // big red launch button; userData.press(0…1), userData.glow(0…1)
  const g = new T.Group(), red = new T.MeshPhysicalMaterial({ color: '#d8101c', roughness: .22, clearcoat: 1, emissive: '#ff2a1a', emissiveIntensity: 0 }); mesh(box(1.5, .5, 1.5, .1), paint('#f0b012', { roughness: .4, clearcoat: .5 }), 0, .26, 0, g); mesh(new T.CylinderGeometry(.56, .6, .12, 48), paint('#23292e', { roughness: .4 }), 0, .55, 0, g); const b = mesh(turned([[0, 0], [.47, 0, .04], [.45, .16, .12], [0, .28]], 48), red, 0, .58, 0, g);
  mesh(new T.PlaneGeometry(1.3, .36), new T.MeshPhysicalMaterial({ transparent: true, roughness: .6, map: print(520, 144, (c, w) => { c.textAlign = 'center'; write(c, label, w / 2, 112, 124, INK, 500); }) }), 0, .26, .756, g).castShadow = false; g.userData = { mouth: 1.0, hit: [.8, 1.1], press(k) { b.position.y = .58 - k * .12; }, glow(k) { red.emissiveIntensity = k * 1.1; } }; return g;
}
export function makeMeter({ n = 10, step = .82, zero = 2.5, title = 'STRENGTH' } = {}) { // tall measuring board, 0 to n; userData.at(v) is a height, userData.mark(v, best) moves the pointers
  const g = new T.Group(), H = n * step, side = paint('#e9dcc6', { roughness: .5 }), u0 = Math.round(256 * step / .92), t = print(256, u0 * n, (c, w, h) => { const u = h / n; for (let i = 0; i < n; i++) { const y = h - (i + 1) * u, odd = i % 2; c.fillStyle = odd ? CREAM : '#17606c'; c.fillRect(0, y, w, u); c.fillStyle = odd ? INK : '#fff'; for (let k = 0; k < 5; k++) c.fillRect(0, y + k * u / 5, k ? 34 : 78, k ? 5 : 9); c.textAlign = 'right'; const f = Math.min(134, u * .86); write(c, String(i + 1), w - 18, y + u / 2 + f * .36, f, odd ? INK : '#fff', 180); } });
  mesh(new T.BoxGeometry(.92, H, .1), [side, side, side, side, new T.MeshPhysicalMaterial({ map: t, roughness: .45, clearcoat: .3 }), side], 0, zero + H / 2, 0, g); mesh(box(.3, zero + .1, .12, .04), side, 0, zero / 2, -.02, g); mesh(box(1.8, .26, 1.2, .1), paint('#17606c', { roughness: .35, clearcoat: .6 }), 0, .13, 0, g);
  mesh(new T.PlaneGeometry(1.5, .4), new T.MeshPhysicalMaterial({ transparent: true, roughness: .6, map: print(560, 150, (c, w, h) => { c.fillStyle = CREAM; c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 30); c.fill(); c.textAlign = 'center'; write(c, title, w / 2, 108, 92, INK, 520); }) }), 0, zero - .32, .09, g).castShadow = false;
  const tag = (bg, ink) => { const p = new T.Group(), s = new T.Shape(); s.moveTo(0, 0); s.lineTo(.26, .2); s.lineTo(1.12, .2); s.lineTo(1.12, -.2); s.lineTo(.26, -.2); p.add(new T.Mesh(new T.ExtrudeGeometry(s, { depth: .06, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), paint(bg, { roughness: .35, clearcoat: .7 }))); const f = new T.Mesh(new T.PlaneGeometry(.84, .36), new T.MeshBasicMaterial({ transparent: true, toneMapped: false })); f.position.set(.68, 0, .085); p.add(f); p.position.set(.5, zero, .02); p.visible = false; g.add(p); let was = ''; return { p, y: zero, set(v, text) { p.visible = v !== null; if (v === null) return; this.y = zero + v * step; if (was !== text) { was = text; f.material.map?.dispose(); f.material.map = print(252, 108, (c, w) => { c.textAlign = 'center'; write(c, text, w / 2, 80, 76, ink, 244); }); f.material.needsUpdate = true; } } }; }, now = tag('#f0a512', INK);
  g.userData = { at: v => zero + v * step, zero, step, mark(v) { now.set(v, v === null ? '' : String(Math.round(v * 10) / 10)); }, tick(dt) { now.p.position.y += (now.y - now.p.position.y) * Math.min(1, dt * 9); } }; return g;
}

export function makePen(label) { // black marker standing on its end, tip up; the tip is the mouth
  const g = new T.Group(), black = paint('#17181b', { roughness: .32, clearcoat: .7 }); mesh(turned([[0, .01], [.23, .01, .04], [.24, 1.5, .02], [.24, 1.62, .05], [.13, 1.86, .06], [.11, 1.92], [0, 1.92]], 36), black, 0, 0, 0, g); mesh(turned([[0, 1.9], [.085, 1.9], [.07, 2.08, .04], [0, 2.14]], 24), paint('#050506', { roughness: .8 }), 0, 0, 0, g);
  band(.247, .62, .92, 512, 260, (c, w, h) => { c.fillStyle = CREAM; c.fillRect(0, 0, w, h); c.textAlign = 'center'; for (const x of [0, .5, 1]) write(c, label, x * w, 204, 214, INK, 240); }, g, .1); g.userData = { mouth: 2.12, hit: [.42, 2.3] }; return g;
}
export function makeLens(radius, view) { // magnifying glass; the glass centre is at userData.eye above the end of the handle
  const g = new T.Group(), brass = paint('#d9a441', { metalness: 1, roughness: .24 }), wood = paint('#7a3f1d', { roughness: .35, clearcoat: .8 }), eye = 1.75 + radius; mesh(turned([[0, 0], [.13, .02, .05], [.16, .5, .4], [.12, 1.35, .1], [0, 1.36]], 28), wood, 0, 0, 0, g); mesh(new T.CylinderGeometry(.075, .1, .42, 20), brass, 0, 1.55, 0, g); mesh(new T.TorusGeometry(radius + .05, .085, 16, 64), brass, 0, eye, 0, g); view.position.set(0, eye, .02); view.castShadow = false; g.add(view); g.userData = { mouth: eye + radius, eye, hit: [radius + .05, eye + radius + .1] }; return g;
}
export function makeNote(lines, sign) { // a note on a clipboard, leaning back
  const g = new T.Group(), b = new T.Group(); g.add(b); mesh(box(2.3, 2.7, .1, .06), paint('#8a5a33', { roughness: .5 }), 0, 1.36, 0, b); const t = print(660, 780, (c, w, h) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#bcd6e6'; c.lineWidth = 3; for (let y = 170; y < h; y += 92) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#15161a'; c.font = 'italic 700 74px "Comic Sans MS","Segoe Print","Bradley Hand","Noto Sans Georgian",cursive'; if (lang.id !== 'en') c.font = '500 60px "Noto Sans Georgian",sans-serif'; hasWords(); lines.map(tr).forEach((l, i) => c.fillText(l, 48, 152 + i * 92, w - 80)); c.font = 'italic 700 128px "Comic Sans MS","Segoe Print",cursive'; c.textAlign = 'right'; c.fillText(sign, w - 60, h - 70); });
  mesh(new T.PlaneGeometry(2.0, 2.36), new T.MeshPhysicalMaterial({ map: t, roughness: .8 }), 0, 1.28, .056, b).castShadow = false; mesh(box(.9, .24, .16, .05), paint('#c9ced2', { metalness: 1, roughness: .28 }), 0, 2.62, .06, b); b.rotation.x = -.34; b.position.z = .3; const s = mesh(box(.1, 2.1, .1, .03), paint('#6e4526'), 0, .98, -.92, g); s.rotation.x = .32; g.userData = { mouth: 2.6, hit: [1.1, 2.6] }; return g;
}
export function makePeg() { // a big "match" tag
  const g = new T.Group(), b = new T.Group(); g.add(b); mesh(box(1.5, .62, .12, .06), paint('#d8232f', { roughness: .3, clearcoat: .9 }), 0, .34, 0, b); mesh(new T.PlaneGeometry(1.4, .52), new T.MeshPhysicalMaterial({ transparent: true, roughness: .5, map: print(560, 208, (c, w) => { c.textAlign = 'center'; write(c, 'MATCH!', w / 2, 152, 142, '#ffffff', 530); }) }), 0, .34, .066, b).castShadow = false; b.rotation.x = -.2; g.userData = { mouth: .7, hit: [.85, .85] }; return g;
}

export function makeTimer() { // big digital clock; userData.show('12.4', colour)
  const g = new T.Group(); mesh(box(2.5, 1.06, .3, .12), paint('#22323a', { roughness: .35, clearcoat: .7 }), 0, 0, 0, g); const c = document.createElement('canvas'); c.width = 460; c.height = 180; const q = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; mesh(new T.PlaneGeometry(2.24, .84), new T.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 0, .156, g).castShadow = false; let was = '', now = []; onLang(() => { was = ''; g.userData.show(...now); });
  g.userData = { show(s, color = '#ffd76a') { const k = s + color; if (k === was) return; was = k; now = [s, color]; q.fillStyle = '#0d1417'; q.fillRect(0, 0, 460, 180); q.textAlign = 'right'; q.textBaseline = 'middle'; write(q, s, 372, 98, 140, color, 350); q.textAlign = 'left'; write(q, 's', 388, 116, 72, '#8fa3aa', 60, 500); t.needsUpdate = true; } }; g.userData.show('0.0'); return g;
}
export function makeLever() { // post with a red handle; the handle slides, userData.post is the fixed part
  const post = new T.Group(), dark = paint('#22323a', { roughness: .4, clearcoat: .6 }), steel = paint('#c9ced2', { metalness: 1, roughness: .26 }); mesh(box(1.3, .3, 1.1, .1), paint('#f0b012', { roughness: .4, clearcoat: .5 }), 0, .15, 0, post); mesh(box(.5, 3.0, .28, .08), dark, 0, 1.75, -.12, post); mesh(box(.12, 2.4, .06, .02), paint('#05080a'), 0, 1.8, .03, post).castShadow = false;
  mesh(new T.PlaneGeometry(1.15, .24), new T.MeshPhysicalMaterial({ transparent: true, roughness: .6, map: print(460, 96, (c, w) => { c.textAlign = 'center'; write(c, 'PULL DOWN', w / 2, 74, 74, INK, 440); }) }), 0, .15, .556, post).castShadow = false; const g = new T.Group(); mesh(new T.CylinderGeometry(.08, .08, .5, 20), steel, 0, 0, .22, g).rotation.x = Math.PI / 2; const k = mesh(new T.CapsuleGeometry(.17, .72, 10, 24), paint('#d8232f', { roughness: .25, clearcoat: 1 }), 0, 0, .5, g); k.rotation.z = Math.PI / 2; g.userData = { mouth: .3, hit: [.75, .8], post }; return g;
}
export function makeTablets() { // dish of vitamin C tablets; userData.one is the piece you can take
  const g = new T.Group(), or = paint('#ff9a1f', { roughness: .7 }), tab = p => { const m = mesh(turned([[0, 0], [.24, 0, .05], [.24, .12, .05], [0, .12]], 32), or, 0, 0, 0, p); return m; }; mesh(turned([[0, .02], [.62, .02, .1], [.8, .3, .05], [.74, .31], [.58, .09, .1], [0, .09]], 48), paint('#fdf8ee', { roughness: .3, clearcoat: .8 }), 0, 0, 0, g); for (const [x, y, z, r] of [[-.22, .1, .1, .2], [.2, .1, .16, -.15], [.02, .1, -.24, .1], [.05, .22, .05, .3]]) { const m = tab(g); m.position.set(x, y, z); m.rotation.set(r, 0, r * .7); }
  const s = new T.Mesh(new T.PlaneGeometry(1.2, .34), new T.MeshPhysicalMaterial({ transparent: true, roughness: .6, map: print(480, 136, (c, w, h) => { c.fillStyle = CREAM; c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 30); c.fill(); c.textAlign = 'center'; write(c, 'VITAMIN C', w / 2, 98, 82, INK, 450); }) })); s.position.set(0, .2, .86); s.rotation.x = -.35; g.add(s); const one = new T.Group(); const m = tab(one); m.position.y = .1; m.rotation.x = .9; one.userData = { mouth: .4, hit: [.75, .7] }; g.userData = { one }; return g;
}
