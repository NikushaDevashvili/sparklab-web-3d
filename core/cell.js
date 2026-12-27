// A water splitter: a glass tank of coloured water, two upturned tubes over two electrodes, bubbles, and gas that pushes the water down.
//   const cell = splitter(group, { mid, left, right });  cell.tick(dt, t, current)  cell.gas = [left, right] in gulps
import * as T from 'three';
import { mesh, paint, box, glass, turned, print, write, CREAM } from './kit.js';
import { ROOM, LUM, LAMP } from './stage.js';
import { clamp } from './util.js';
export const TUBE = 1.12, TOPY = 4.05, GULP = .34, DOCK = 4.52, CAP = 8;
// always the light kind of glass, because see-through water has to show through it
export const thin = (o = {}) => { const m = glass(o).userData.lite; m.userData = {}; return m; };
export function splitter(parent, { mid = '#3f9b45', left = '#3d3fc4', right = '#f0872a', names = ['H₂', 'O₂'], words = ['hydrogen', 'oxygen'] } = {}) {
  const g = new T.Group(); parent.add(g); const at = { value: new T.Vector3() }, U = { room: null, spread: { value: 0 }, time: { value: 0 } }, clear = thin({ body: .04 });
  const water = (inTube, dens) => { const src = glass().userData.lite.uniforms; return new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { room: src.room, lum: LUM, lampc: LAMP, at, spread: U.spread, time: U.time, mid: { value: new T.Color(mid) }, a: { value: new T.Color(left) }, b: { value: new T.Color(right) }, dens: { value: dens } },
    vertexShader: 'varying vec3 n,w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 n,w;uniform vec3 at,mid,a,b;uniform float spread,time,dens;${ROOM}
    float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);vec3 o=w-at;float q=n3(vec3(o.x*2.1,o.y*1.7-time*.35,o.z*2.))*.65+n3(vec3(o.x*4.6,o.y*4.-time*.6,o.z*4.+5.))*.35;float R=spread*1.75;
      float y=${inTube ? '(o.y-.55)*.28' : '(o.y-.55)*.8'};float da=length(vec2(o.x+${TUBE.toFixed(2)},y))+(q-.5)*1.15,db=length(vec2(o.x-${TUBE.toFixed(2)},y))+(q-.5)*1.15;float ka=1.-smoothstep(R-.45,R+.35,da),kb=1.-smoothstep(R-.45,R+.35,db);
      vec3 c=mix(mix(mid,a,ka*step(0.001,spread)),b,kb*step(0.001,spread));float f=pow(1.-max(dot(-v,N),0.),3.);
      vec3 col=c*(.62+.45*max(dot(N,vec3(-.88,.43,.17)),0.)+.25*max(N.y,0.))*lum+c*lampc*.10+roomAt(reflect(v,N),2.)*(.03+.25*f);gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.a=dens+.2*f;}` }); };
  const W = 4.5, D = 1.75, LEVEL = 1.24, wall = (w, h, d, x, y, z) => { const m = mesh(box(w, h, d, .03), clear, x, y, z, g); m.castShadow = false; m.renderOrder = 4; return m; };
  mesh(box(W + .16, .12, D + .16, .05), paint('#22323a', { roughness: .4, clearcoat: .6 }), 0, .07, 0, g); wall(W, 1.5, .07, 0, .87, D / 2); wall(W, 1.5, .07, 0, .87, -D / 2); wall(.07, 1.5, D, W / 2, .87, 0); wall(.07, 1.5, D, -W / 2, .87, 0);
  const tank = mesh(new T.BoxGeometry(W - .1, LEVEL - .13, D - .1), water(false, .66), 0, (LEVEL + .13) / 2, 0, g); tank.castShadow = false; tank.receiveShadow = false; tank.renderOrder = 3;
  const carbon = paint('#23262a', { roughness: .45, metalness: .3 }), brass = paint('#d9a441', { metalness: 1, roughness: .25 }), tubes = [-1, 1].map((s, i) => {
    const x = s * TUBE; mesh(new T.CylinderGeometry(.085, .085, .62, 20), carbon, x, .44, 0, g); const t = mesh(turned([[.44, .78], [.44, TOPY - .05, .2], [.15, TOPY + .16, .1], [.13, TOPY + .3], [.09, TOPY + .3], [.10, TOPY + .12, .1], [.40, TOPY - .09, .2], [.40, .78]], 48), clear, x, 0, 0, g); t.castShadow = false; t.renderOrder = 4;
    const liq = mesh(new T.CylinderGeometry(.385, .385, 1, 40), water(true, .74), x, 1, 0, g); liq.castShadow = liq.receiveShadow = false; liq.renderOrder = 2; mesh(new T.CylinderGeometry(.13, .15, .16, 28), brass, x, TOPY + .36, 0, g); const k = mesh(box(.42, .1, .12, .04), paint(s < 0 ? '#2f55c4' : '#e0701a', { roughness: .3, clearcoat: .8 }), x + s * .26, TOPY + .34, 0, g); k.rotation.z = s * -.12;
    const marks = mesh(new T.CylinderGeometry(.447, .447, CAP * GULP, 48, 1, true, -.62, 1.24), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: print(220, 1088, (c, w, h) => { c.textAlign = 'left'; for (let m = 1; m <= CAP; m++) { const y = m * h / CAP; c.fillStyle = '#ffffff'; c.fillRect(0, Math.min(h - 7, y - 4), m % 2 ? 46 : 78, 7); if (m % 2 === 0) write(c, String(m * 10), 88, Math.min(h - 6, y + 22), 66, '#ffffff', 130); } }) }), x, TOPY - CAP * GULP / 2, 0, g); marks.castShadow = marks.receiveShadow = false; marks.renderOrder = 5;
    const sign = mesh(new T.PlaneGeometry(1.5, .62), new T.MeshPhysicalMaterial({ transparent: true, roughness: .5, map: print(480, 198, (c, w, h) => { c.fillStyle = CREAM; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 34); c.fill(); c.textAlign = 'center'; write(c, names[i], w / 2, 112, 118, s < 0 ? '#2f49b8' : '#c4580c', 220); write(c, words[i], w / 2, 172, 52, '#2b1b12', 420); }) }), x, .5, D / 2 + .05, g); sign.castShadow = false; sign.renderOrder = 6; return { x, liq, s };
  });
  const N = 132, balls = new T.InstancedMesh(new T.SphereGeometry(1, 12, 9), paint('#ffffff', { roughness: .08, clearcoat: 1, emissive: '#8fb2c4', emissiveIntensity: .35 }), N), B = Array.from({ length: N }, () => ({ l: 0 })), M = new T.Matrix4(); balls.frustumCulled = false; balls.castShadow = false; g.add(balls); let owed = [0, 0], shake = 0;
  const api = { group: g, gas: [0, 0], made: 0, uniforms: U, level: i => TOPY - api.gas[i] * GULP,
    tick(dt, t, current) {
      U.time.value += dt; g.getWorldPosition(at.value); if (current > .02) for (const i of [0, 1]) { const q = current * dt * (i ? .4 : .8), n = Math.min(CAP, api.gas[i] + q); api.gas[i] = n; owed[i] += current * dt * (i ? 15 : 30); } if (current > .02) api.made += current * dt * .8; U.spread.value += (clamp(.25 * Math.sqrt(api.made * 2.2), 0, .82) * (api.made > .02 ? 1 : 0) - U.spread.value) * Math.min(1, dt * 1.6);
      for (const u of tubes) { const i = u.s < 0 ? 0 : 1, top = Math.max(.9, api.level(i) + (current > .1 ? Math.sin(t * 19 + i) * .008 : 0)), shown = u.shown = (u.shown ?? top) + (top - (u.shown ?? top)) * Math.min(1, dt * 7); u.liq.scale.y = Math.max(.01, shown - .8); u.liq.position.y = (shown + .8) / 2; }
      B.forEach((b, k) => { if (b.l <= 0) { const i = owed[0] >= 1 && (k & 1 || owed[1] < 1) ? 0 : owed[1] >= 1 ? 1 : -1; if (i >= 0) { owed[i]--; Object.assign(b, { l: 1, i, x: (Math.random() - .5) * .3, z: (Math.random() - .5) * .3, y: .22 + Math.random() * .5, r: .022 + Math.random() * .045, v: 1.5 + Math.random() * 1.1, p: Math.random() * 6 }); } }
        if (b.l > 0) { b.y += b.v * dt; b.v += dt * .5; const u = tubes[b.i]; if (b.y > u.shown - .03) b.l = 0; const w = Math.sin(t * 7 + b.p) * .04; M.makeScale(b.r, b.r, b.r).setPosition(u.x + b.x + w, b.y, b.z); } else M.makeScale(0, 0, 0); balls.setMatrixAt(k, M); }); owed = owed.map(v => Math.min(3, v)); balls.instanceMatrix.needsUpdate = true;
    } };
  return api;
}
