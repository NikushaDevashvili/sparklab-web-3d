// Living matter: soft see-through skins that wobble, flat pictures painted by a shader, crowds of little balls.
import * as T from 'three';
import { V, calm } from './util.js';
import { mesh, box, paint } from './kit.js';
import { FBM } from './blaze.js';
import { fuse } from './fuse.js';
const CLOCK = { value: 0 }; export const jellyTime = t => { CLOCK.value = calm ? t * .25 : t; };
export function jelly(hex, { wob = .03, freq = 2.2, a = .16, rim = 1, glow = .0, side = T.FrontSide } = {}) { // a: how solid in the middle
  const U = { c: { value: new T.Color(hex) }, t: CLOCK, wob: { value: wob }, freq: { value: freq }, a: { value: a }, rim: { value: rim }, glow: { value: glow }, k: { value: 1 } }; const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side, uniforms: U, vertexShader: 'uniform float t,wob,freq;varying vec3 n,e,p;void main(){p=position;vec3 q=position;float w=sin(q.x*freq+t*1.3)+sin(q.y*freq*1.3-t*1.1)+sin(q.z*freq*.9+t*.9);q+=normal*w*wob;vec4 v=modelViewMatrix*vec4(q,1.);n=normalize(normalMatrix*normal);e=normalize(-v.xyz);gl_Position=projectionMatrix*v;}', fragmentShader: `varying vec3 n,e,p;uniform vec3 c;uniform float a,rim,glow,k,t;
void main(){float d=abs(dot(normalize(n),normalize(e))),f=pow(1.-d,2.4);vec3 r=reflect(-normalize(e),normalize(n));float s=pow(max(dot(r,normalize(vec3(-.45,.75,.55))),0.),46.)+.35*pow(max(dot(r,normalize(vec3(.6,.3,.7))),0.),18.);vec3 o=mix(c*.82,mix(c,vec3(1.),.42),f*rim)+s*.95+c*glow;gl_FragColor=vec4(o,clamp(a+f*.62*rim+s*.8,0.,1.)*k);
#include <colorspace_fragment>
}` }); m.userData.U = U; return m; }
export const skin = (geo, hex, o, x = 0, y = 0, z = 0, parent) => { const m = mesh(geo, jelly(hex, o), x, y, z, parent); m.castShadow = m.receiveShadow = false; m.renderOrder = o?.order ?? 6; return m; };
export const squircle = (rx, ry, rz, n = 4, seg = 48) => { const g = new T.SphereGeometry(1, seg, seg * .7 | 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = (Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n) ** (-1 / n); p.setXYZ(i, x * k * rx, y * k * ry, z * k * rz); } g.computeVertexNormals(); return g; };
export function pane(U, body, w, h, x = 0, y = 0, z = -.2, parent) { const m = mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ uniforms: { t: CLOCK, ...U }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t;const vec2 S=vec2(${w.toFixed(3)},${h.toFixed(3)});${FBM}
${body}` }), x, y, z, parent); m.castShadow = m.receiveShadow = false; return m; }
export const endC = '\n#include <colorspace_fragment>\n';
export function makeStand(w = 9.2, h = 5.1, y = 3.35, hex = '#fdf8ee') { const g = new T.Group(), s = new T.Group(), wd = paint(hex, { roughness: .4, clearcoat: .6 }); for (const k of [-1, 1]) { mesh(box(w + .5, .24, .4, .08), wd, 0, y + k * (h / 2 + .1), -.3, s); mesh(box(.24, h + .4, .4, .08), wd, k * (w / 2 + .1), y, -.3, s); if (y - h / 2 > .2) mesh(box(.3, y - h / 2, .4, .05), wd, k * w * .35, (y - h / 2) / 2, -.35, s); } mesh(box(w + .1, h + .1, .08, .03), paint('#1a2433'), 0, y, -.42, s); g.add(fuse(s, { roughness: .4, clearcoat: .6 })); return g; }
const M4 = new T.Matrix4(), Q0 = new T.Quaternion(), P3 = V(), S3 = V(), C = new T.Color();
export function crowd(n, geo, mat, parent) { // set(i, x, y, z, r, colour, quaternion); done()
  const im = new T.InstancedMesh(geo || new T.SphereGeometry(1, 14, 10), mat || new T.MeshPhysicalMaterial({ roughness: .3, clearcoat: .7 }), n); im.castShadow = false; im.frustumCulled = false; im.userData.fit = false; for (let i = 0; i < n; i++) { im.setMatrixAt(i, M4.makeScale(0, 0, 0)); im.setColorAt(i, C.set('#fff')); } parent?.add(im); return { im, n, set(i, x, y, z, r, c, q) { im.setMatrixAt(i, M4.compose(P3.set(x, y, z), q || Q0, typeof r === 'number' ? S3.setScalar(r) : S3.copy(r))); if (c) im.setColorAt(i, C.set(c)); }, off(i) { im.setMatrixAt(i, M4.makeScale(0, 0, 0)); }, done() { im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; } }; }
export const tube = (pts, r, hex, o = {}, seg = 60) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2] || 0)), !!o.closed), seg, r, 10, !!o.closed), paint(hex, { clearcoat: .7, roughness: .3, ...o.mat }));
