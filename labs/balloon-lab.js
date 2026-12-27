// app/labs/balloon-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp, ease as ease2 } from "../core/util.js";
import { kitLab } from "../core/labkit.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, box as box2 } from "../core/kit.js";
import { makeDisplay } from "../core/circuit.js";
import { makeSuspect } from "../core/detective.js";
import { label } from "../core/rice.js";
import { heroRoom, heroTime, heroSize, bursts, rings as waves, motes, dots as dots2 } from "../core/hero.js";

// app/core/balloon.js
import * as T from "three";
import { V, clamp, mix, ease } from "../core/util.js";
import { mesh, paint, box, turned } from "../core/kit.js";
import { fuse } from "../core/fuse.js";
import { crowd } from "../core/jelly.js";
import { makeStory } from "../core/story.js";
import { flesh, metal, clear, syrup, halo, fibres, dots, NZ, heroU, heroEND, heroPRE, CLK } from "../core/hero.js";
var M4 = new T.Matrix4();
var CC = new T.Color();
var LA = (p, n = 60) => new T.LatheGeometry(p.map((q) => new T.Vector2(...q)), n);
var beach = () => new T.ShaderMaterial({ uniforms: heroU(), vertexShader: "varying vec3 n,op;void main(){op=position;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 n,op;uniform vec3 L,lum;void main(){vec3 p=normalize(op);float a=atan(p.z,p.x)/6.2832*6.+6.,i=mod(floor(a),6.);vec3 c=i<1.?vec3(1.,.22,.18):i<2.?vec3(1.,.95,.86):i<3.?vec3(1.,.62,.06):i<4.?vec3(1.,.95,.86):i<5.?vec3(.05,.50,.72):vec3(1.,.95,.86);c=mix(c,vec3(1.,.95,.86),smoothstep(.93,.95,abs(p.y)));vec3 N=normalize(n);float w=clamp(dot(N,L)*.6+.45,0.,1.);vec3 o=c*mix(.22,1.05,w)*lum+c*.12;o+=pow(max(dot(N,normalize(L+vec3(0.,.1,.9))),0.),60.)*.8;gl_FragColor=vec4(o,1.);${heroEND}}` });
function makeHotBall(r = 0.5) {
  const g = new T.Group(), m = metal("#c98f2e"), st = metal("#8f9aa6");
  mesh(new T.SphereGeometry(r, 56, 40), m, 0, 0, 0, g);
  mesh(new T.TorusGeometry(0.08, 0.025, 10, 24), st, 0, r + 0.07, 0, g);
  const c = new T.Group(), h = halo("#ff2a06", r * 3.6, 0.1, 5);
  g.add(c, h);
  for (let i = 0; i < 7; i++) {
    const t = mesh(new T.TorusGeometry(0.055, 0.017, 8, 18).scale(1, 1.5, 1), st, 0, r + 0.22 + i * 0.125, 0, c);
    t.rotation.y = i % 2 * 1.57;
  }
  mesh(new T.CapsuleGeometry(0.085, 0.42, 8, 20), flesh("#b5713a", { grain: ["#7a4520", [9, 1.2, 2]], gloss: 1.2 }), 0, r + 1.35, 0, c);
  g.userData = { mouth: r, hit: [1.2, 2.2] };
  return { g, r, m, heat(k) {
    m.uniforms.heat.value = k;
    h.power(k);
  } };
}
function makeRingStand(R = 0.53, h = 2.6) {
  const g = new T.Group(), st = metal("#8f9aa6"), base = flesh("#2c3640", { gloss: 0.7, sss: 0, rim: "#8fa4b8" });
  mesh(box(1.9, 0.18, 1.5, 0.08), base, -1.25, 0.09, 0, g);
  mesh(new T.CylinderGeometry(0.07, 0.07, h + 0.45, 24), st, -1.7, (h + 0.45) / 2 + 0.1, 0, g);
  mesh(new T.SphereGeometry(0.12, 24, 18), metal("#c98f2e"), -1.7, h + 0.58, 0, g);
  mesh(new T.CylinderGeometry(0.05, 0.05, 1.15, 18).rotateZ(Math.PI / 2), st, -1.12, h, 0, g);
  mesh(new T.SphereGeometry(0.17, 28, 20), flesh("#c8322a", { gloss: 0.6 }), -1.7, h, 0, g);
  const m = metal("#c98f2e"), H = halo("#ff2a06", 2.4, 0.08, 3);
  mesh(new T.TorusGeometry(R + 0.085, 0.085, 20, 72).rotateX(Math.PI / 2), m, 0, h, 0, g);
  H.position.set(0, h, 0);
  g.add(H);
  return { g, h, m, heat(k) {
    m.uniforms.heat.value = k;
    H.power(k);
  } };
}
function makeGasFlame() {
  const g = new T.Group();
  mesh(LA([[0, 0], [0.62, 0], [0.66, 0.04], [0.62, 0.12], [0.3, 0.2], [0.18, 0.3], [0.15, 0.34]]), flesh("#2f3d4c", { gloss: 1.4, rim: "#bfe0ff" }), 0, 0, 0, g);
  mesh(LA([[0.145, 0.3], [0.145, 1], [0.2, 1.03], [0.2, 1.14], [0.13, 1.14], [0.11, 1]]), metal("#c98f2e"), 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.19, 0.19, 0.14, 28), metal("#8f9aa6"), 0, 0.46, 0, g);
  mesh(new T.CylinderGeometry(0.055, 0.055, 0.6, 16).rotateZ(Math.PI / 2), metal("#8f9aa6"), 0.45, 0.22, 0, g);
  const h = halo("#ff9a3c", 2.6, 0.4, 4);
  h.position.y = 1.9;
  g.add(h);
  return { g, top: 1.14, tick(t, k) {
    h.power(k * (0.85 + 0.15 * Math.sin(t * 17)));
  } };
}
function makeCup() {
  const g = new T.Group();
  mesh(LA([[0, 0.02], [0.78, 0.02], [0.98, 0.5], [1, 0.56], [0.92, 0.56], [0.74, 0.14], [0, 0.12]]), flesh("#4a5a68", { gloss: 0.6, sss: 0, rim: "#b8c8d8" }), 0, 0, 0, g);
  mesh(new T.SphereGeometry(0.78, 40, 20, 0, 7, 0, 1.4).scale(1, 0.32, 1), flesh("#c9a873", { bump: 0.8, sss: 0.3, gloss: 0.05, rim: "#f0dcb8" }), 0, 0.16, 0, g);
  return g;
}
var envR = (y) => y > 1.62 ? 1.12 * Math.sqrt(Math.max(0, 1 - ((y - 1.62) / 1.12) ** 2)) : mix(0.25, 1.12, Math.sin(Math.max(0, y / 1.62) * Math.PI / 2) ** 0.92);
function makeBalloon() {
  const g = new T.Group(), GO = 16, A = GO * 10, B = 46, P = [], I = [], uv = [];
  for (let j = 0; j <= B; j++) {
    const v = j / B, y = v < 0.5 ? v * 2 * 1.62 : 1.62 + 1.12 * Math.sin((v - 0.5) * Math.PI), r = Math.max(5e-4, v < 0.5 ? envR(y) : 1.12 * Math.cos((v - 0.5) * Math.PI));
    for (let i = 0; i <= A; i++) {
      const a = i / A * Math.PI * 2, q = r * (1 + 0.075 * Math.sqrt(Math.abs(Math.sin(a * GO / 2))) * Math.min(1, (1 - v) * 5) * Math.min(1, v * 5));
      P.push(Math.cos(a) * q, y, Math.sin(a) * q);
      uv.push(i / A * GO, v);
      if (j < B && i < A) {
        const k = j * (A + 1) + i, l = k + A + 1;
        I.push(k, l, k + 1, l, l + 1, k + 1);
      }
    }
  }
  const env = new T.BufferGeometry();
  env.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  env.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  env.setIndex(I);
  env.computeVertexNormals();
  const U2 = { ...heroU(), burn: { value: 0 }, warm: { value: 0 } }, m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U2, vertexShader: "varying vec2 u;varying vec3 n,wp,op;uniform float t,burn;void main(){u=uv;op=position;vec3 q=position;q+=normal*(sin(q.y*5.-t*3.+uv.x)*.006+burn*.018*sin(q.y*9.-t*22.));vec4 w=modelMatrix*vec4(q,1.);wp=w.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `varying vec2 u;varying vec3 n,wp,op;uniform vec3 L,lum;uniform float t,burn,warm;${NZ}
vec3 pal(float i){i=mod(i,5.);return i<1.?vec3(.94,.10,.10):i<2.?vec3(1.,.42,.03):i<3.?vec3(1.,.74,.08):i<4.?vec3(1.,.90,.72):vec3(.01,.36,.50);}
void main(){vec3 N=normalize(n),E=normalize(cameraPosition-wp);bool bk=dot(N,E)<0.;if(bk)N=-N;float fx=fract(u.x),z=abs(fx-.5)*2.,row=u.y*7.5+z*.55*(mod(floor(u.x),2.)<1.?1.:-1.)*.0+z*.7;vec3 c=pal(floor(row));float band=fract(row);c*=mix(.80,1.,smoothstep(0.,.05,band)*smoothstep(1.,.95,band));float seam=smoothstep(.93,1.,z);c*=1.-.35*seam;c*=.94+.10*nz(vec2(u.x*3.,u.y*40.)).x;
float nl=dot(N,L),w=clamp((nl+.4)/1.4,0.,1.);vec3 o=c*mix(vec3(.10,.11,.19),vec3(.80,.74,.67),w)*lum;o+=c*c*vec3(1.,.8,.55)*.26*smoothstep(.2,-.7,nl)*lum;float f=pow(1.-clamp(dot(N,E),0.,1.),3.);o+=vec3(1.,.95,.85)*f*.16;o+=pow(max(dot(N,normalize(L+E)),0.),36.)*.18;
float fl=.75+.5*nz(vec2(t*6.,op.y*1.5)).x,y=op.y/2.74,in_=burn*exp(-y*1.9)*fl*1.25+burn*.30+warm*(.02+.06*(1.-y));o+=c*vec3(1.,.66,.30)*in_*.85+vec3(1.,.45,.10)*burn*exp(-y*6.)*.6;if(bk)o=c*vec3(.5,.42,.4)*.6+c*vec3(1.,.6,.25)*in_*1.6;gl_FragColor=vec4(o,1.);${heroEND}}` }), body = mesh(env, m, 0, 0.35, 0, g);
  body.receiveShadow = false;
  const rope = flesh("#c79a62", { gloss: 0.3 }), wick = flesh("#d9a05c", { grain: ["#8a5626", [30, 34, 0]], bump: 0.7, gloss: 0.35, sss: 0.4 });
  const crown = mesh(LA([[0, 0.05], [0.3, 0.03], [0.36, 0], [0.3, -0.01]], 40), flesh("#ff5a4a"), 0, 3.09, 0, g);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.283 + 0.39, r = mesh(new T.CylinderGeometry(0.01, 0.01, 0.66, 6), rope, Math.cos(a) * 0.26, 0.07, Math.sin(a) * 0.25, g);
    r.rotation.set(Math.sin(a) * -0.04, 0, Math.cos(a) * 0.04);
    r.castShadow = false;
  }
  mesh(box(0.62, 0.44, 0.54, 0.09), wick, 0, -0.47, 0, g);
  mesh(new T.TorusGeometry(0.05, 0.05, 8, 8), rope, 0, -9, 0, g);
  for (const [w, d] of [[0.68, 0.6]]) {
    const e = mesh(box(w, 0.08, d, 0.04), flesh("#8a3f22", { gloss: 1 }), 0, -0.25, 0, g);
    void e;
  }
  for (const [x, z] of [[-0.34, 0.12], [0.34, -0.08], [-0.1, 0.3], [0.18, 0.3]]) mesh(new T.CapsuleGeometry(0.055, 0.07, 6, 14), flesh("#e2c48c", { bump: 0.4 }), x, -0.42, z, g);
  mesh(new T.CylinderGeometry(0.09, 0.06, 0.12, 24), metal("#a4aeb9"), 0, 0.06, 0, g);
  const h = halo("#ff8a24", 1.6, 0.55, 9), seat = new T.Group();
  h.position.set(0, 0.35, 0.25);
  seat.position.set(0, -0.5, 0);
  g.add(seat, h);
  return { g, seat, U: U2, tick(t, burn, warm, vent = 0) {
    U2.burn.value = burn;
    U2.warm.value = warm;
    h.power(burn);
    crown.position.y = 3.09 + vent * 0.22;
  } };
}
var GL_H = `float riv(float x){return 1.05+.34*sin(x*.8)+.15*sin(x*1.9+1.);}float hh(float x,float z){float m=smoothstep(-.05,-1.75,z),a=x+.9*sin(z*1.1+x*.37),r1=abs(sin(a*.78)),r2=abs(sin(x*2.1+z*1.9+.8)),r3=abs(sin(x*4.7-z*3.1));float mt=m*(.25+2.05*pow(1.-r1,1.25)*(.62+.38*(1.-r2))+.22*(1.-r3)*m);float hl=.13*(sin(x*1.3+z*.9)+sin(x*.7-z*1.6)+2.)*(1.-.4*m);float d=abs(z-riv(x));return .10+hl*smoothstep(.10,.62,d)+mt-.10*smoothstep(.26,.08,d);}
`;
var sm = (a, b, v) => {
  const k = clamp((v - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
var riv = (x) => 1.05 + 0.34 * Math.sin(x * 0.8) + 0.15 * Math.sin(x * 1.9 + 1);
var ground = (x, z) => {
  const m = sm(-0.05, -1.75, z), a = x + 0.9 * Math.sin(z * 1.1 + x * 0.37), r1 = Math.abs(Math.sin(a * 0.78)), r2 = Math.abs(Math.sin(x * 2.1 + z * 1.9 + 0.8)), r3 = Math.abs(Math.sin(x * 4.7 - z * 3.1)), d = Math.abs(z - riv(x));
  return 0.1 + 0.13 * (Math.sin(x * 1.3 + z * 0.9) + Math.sin(x * 0.7 - z * 1.6) + 2) * (1 - 0.4 * m) * sm(0.1, 0.62, d) + m * (0.25 + 2.05 * (1 - r1) ** 1.25 * (0.62 + 0.38 * (1 - r2)) + 0.22 * (1 - r3) * m) - 0.1 * sm(0.26, 0.08, d);
};
function makeSky(W = 9.4, D = 4.3) {
  const g = new T.Group(), y0 = 0.34, U2 = { ...heroU(), x: { value: 0 }, W2: { value: W / 2 }, sh: { value: V(-2.6, 0.2, 0.5) } }, sun = "float sunl(vec3 N){return clamp(dot(N,L)*1.15+.12,0.,1.3);}";
  mesh(box(W + 0.34, 0.3, D + 0.34, 0.13), flesh("#cfc8bc", { deep: "#8d8273", gloss: 1, sss: 0.05 }), 0, 0.16, 0, g);
  const top = new T.PlaneGeometry(W, D, 156, 68).rotateX(-Math.PI / 2);
  const land = mesh(top, new T.ShaderMaterial({ uniforms: U2, vertexShader: `uniform float x;varying vec3 n,p;${GL_H}void main(){vec3 q=position;float X=q.x+x,e=.03;float h=hh(X,q.z);n=normalize(vec3(hh(X-e,q.z)-hh(X+e,q.z),2.*e,hh(X,q.z-e)-hh(X,q.z+e)));q.y=h;p=vec3(X,h,q.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`, fragmentShader: `varying vec3 n,p;uniform vec3 L,lum,sh;uniform float t,x;${NZ}${GL_H}${sun}void main(){vec3 N=normalize(n);vec4 a=nz(p.xz*2.6),b=nz(p.xz*9.);vec2 d2=nz(p.xz*22.+p.y*9.).zw-.5;float m=smoothstep(-.05,-1.2,p.z),st=N.y,rv=abs(p.z-riv(p.x));
vec3 g1=mix(vec3(.20,.46,.07),vec3(.48,.68,.12),smoothstep(.3,.7,a.x));vec2 fq=vec2(p.x*1.1+.3*sin(p.z*2.),p.z*1.7);vec2 fi=floor(fq);float fr=nz(fi*5.3+.5).y,fe=smoothstep(.0,.05,min(fract(fq).x,fract(fq).y));vec3 fd=fr<.46?vec3(.80,.62,.14):fr<.54?vec3(.36,.58,.10):vec3(.62,.70,.20);fd*=.88+.2*step(.5,fract(fq.y*9.+fr*7.));vec3 c=mix(g1,fd,step(.44,fr)*step(fr,.60)*(1.-m)*fe*smoothstep(.5,.62,rv)*step(p.y,.75));
c=mix(c,vec3(.07,.27,.09),smoothstep(.50,.62,b.x+.35*a.y-.12)*smoothstep(.25,.5,p.y)*smoothstep(1.35,.9,p.y)*.9);vec3 rk=mix(vec3(.26,.24,.30),vec3(.56,.50,.48),b.y);c=mix(c,rk,smoothstep(.80,.58,st+.16*(b.x-.5))*smoothstep(.35,.7,p.y));c=mix(c,rk*(.8+.35*smoothstep(.3,.7,nz(vec2(p.x*7.,p.y*3.)).x)),smoothstep(.95,1.25,p.y+.3*(a.x-.5)));float sn=smoothstep(1.05,1.28,p.y+.6*(a.x-.5)+.4*(b.y-.5))*mix(smoothstep(.10,.26,st+.30*(b.x-.5)),1.,smoothstep(1.35,1.75,p.y));c=mix(c,vec3(.96,.98,1.),sn);N=normalize(N+vec3(d2.x,0.,d2.y)*(.55-.3*sn));
float s=sunl(N);vec3 o=c*(vec3(.24,.30,.44)*(.55+.45*N.y)+vec3(1.10,.98,.80)*s)*lum;
if(rv<.17){float w=smoothstep(.17,.12,rv);vec2 rq=p.xz*vec2(5.,11.);float glt=nz(rq+vec2(-t*1.3,0.)).z*nz(rq*1.7+vec2(t*.9,3.)).w;vec3 wa=mix(vec3(.02,.34,.52),vec3(.18,.72,.86),smoothstep(.2,.5,glt))+vec3(1.)*smoothstep(.42,.52,glt)*.8;o=mix(o,wa*lum,w);}
float cl=smoothstep(.50,.68,nz(vec2(p.x*.9+t*.05,p.z*.9+2.)).x);o*=1.-.34*cl;vec2 q=vec2(p.x-x-sh.x,(p.z-sh.y));o*=1.-.62*smoothstep(sh.z,sh.z*.35,length(q));o=mix(o,vec3(.72,.86,1.)*lum,.30*smoothstep(-.9,-2.2,p.z));gl_FragColor=vec4(o,1.);${heroEND}}` }), 0, y0, 0, g);
  land.castShadow = false;
  land.frustumCulled = false;
  const wall = (n, at) => {
    const P = [], I = [];
    for (let i = 0; i <= n; i++) {
      const [a, b] = at(i / n);
      P.push(a, 0, b, a, 1, b);
      if (i < n) {
        const k = i * 2;
        I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
    }
    const q = new T.BufferGeometry();
    q.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    q.setIndex(I);
    return q;
  }, wm = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U2, vertexShader: `uniform float x;varying vec3 p;varying float tp;${GL_H}void main(){vec3 q=position;tp=hh(q.x+x,q.z);q.y*=tp;p=vec3(q.x+x,q.y,q.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`, fragmentShader: `varying vec3 p;varying float tp;uniform vec3 lum;${NZ}void main(){float s=p.x+p.z*1.7;vec4 a=nz(vec2(s*2.2,p.y*5.)),b=nz(vec2(s*7.,p.y*9.));float d=tp-p.y;vec3 c=mix(vec3(.40,.19,.08),vec3(.60,.33,.15),a.x);c=mix(c,vec3(.72,.52,.32),smoothstep(.02,.0,abs(fract(p.y*3.2+a.y*.6)-.5)-.13));c=mix(c,vec3(.50,.47,.46),smoothstep(.62,.68,b.x)*step(.12,d));c=mix(vec3(.25,.50,.09),c,smoothstep(.035,.075,d+.03*(b.y-.5)));gl_FragColor=vec4(c*(.62+.5*smoothstep(0.,.8,p.y))*lum,1.);${heroEND}}` });
  for (const q of [wall(150, (u) => [mix(-W / 2, W / 2, u), D / 2]), wall(60, (u) => [-W / 2, mix(-D / 2, D / 2, u)]), wall(60, (u) => [W / 2, mix(-D / 2, D / 2, u)])]) {
    const o = mesh(q, wm, 0, y0, 0, g);
    o.castShadow = false;
    o.frustumCulled = false;
  }
  const SP = 23, things = (geo, n, kind, seed) => {
    const q = new T.InstancedBufferGeometry();
    q.index = geo.index;
    for (const k of ["position", "normal", "color"]) q.setAttribute(k, geo.attributes[k]);
    const a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const r = (k) => {
        const v = Math.sin((i + 1) * k + seed) * 43758.5;
        return v - Math.floor(v);
      };
      a.set([r(12.9) * SP, kind ? mix(-0.35, 1.9, r(7.7)) : mix(-1.5, 2, r(7.7)), mix(0.75, 1.25, r(3.1)), r(5.3) * 6.28], i * 4);
    }
    if (kind) for (let i = 0; i < n; i++) {
      const c = Math.floor(i / 5) * 4.6 + 1.5;
      a[i * 4] = (c + (a[i * 4] / SP - 0.5) * 1.5 + SP) % SP;
      a[i * 4 + 1] = clamp(a[i * 4 + 1] * 0.45 - 0.05, -0.4, 0.5);
    }
    q.setAttribute("a", new T.InstancedBufferAttribute(a, 4));
    q.instanceCount = n;
    const o = new T.Mesh(q, new T.ShaderMaterial({ vertexColors: true, uniforms: U2, vertexShader: `attribute vec4 a;uniform float x,W2;varying vec3 n,c;varying float hz;${GL_H}void main(){c=color;float X=mod(a.x-x+${(SP / 2).toFixed(1)},${SP.toFixed(1)})-${(SP / 2).toFixed(1)},w=X+x,h=hh(w,a.y),sl=abs(hh(w+.06,a.y)-h)+abs(hh(w,a.y+.06)-h);float s=a.z*smoothstep(W2-.02,W2-.40,abs(X))*step(.22,abs(a.y-riv(w)))*step(h,${kind ? ".62" : "1.05"})*step(sl,${kind ? ".09" : ".16"});float C=cos(a.w),S=sin(a.w);vec3 q=position*s;q.xz=mat2(C,-S,S,C)*q.xz;vec3 k=normal;k.xz=mat2(C,-S,S,C)*k.xz;n=k;hz=smoothstep(-.9,-2.2,a.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(q+vec3(X,h-.012,a.y),1.);}`, fragmentShader: `varying vec3 n,c;varying float hz;uniform vec3 L,lum;void main(){vec3 N=normalize(n);float s=clamp(dot(N,L)*1.1+.18,0.,1.2);vec3 o=c*(vec3(.26,.32,.45)+vec3(1.1,.98,.80)*s)*lum;o=mix(o,vec3(.72,.86,1.)*lum,.3*hz);gl_FragColor=vec4(o,1.);${heroEND}}` }));
    o.position.y = y0;
    o.frustumCulled = false;
    o.userData.fit = false;
    g.add(o);
    return o;
  };
  const melt = (f) => {
    const s = new T.Group();
    f(s);
    return fuse(s).children[0].geometry;
  }, tree = melt((s) => {
    mesh(new T.CylinderGeometry(0.012, 0.018, 0.08, 6), paint("#6a4022"), 0, 0.04, 0, s);
    for (const [r, h, y, c] of [[0.085, 0.15, 0.06, "#1f6a2c"], [0.068, 0.14, 0.13, "#2c8438"], [0.046, 0.12, 0.2, "#46a548"]]) mesh(new T.ConeGeometry(r, h, 9).translate(0, h / 2, 0), paint(c), 0, y, 0, s);
  }), round = melt((s) => {
    mesh(new T.CylinderGeometry(0.012, 0.016, 0.08, 6), paint("#6a4022"), 0, 0.04, 0, s);
    mesh(new T.IcosahedronGeometry(0.075, 1), paint("#7cb83a"), 0, 0.14, 0, s);
    mesh(new T.IcosahedronGeometry(0.05, 1), paint("#97cc48"), 0.03, 0.2, 0.02, s);
  }), roof = (s, w, d, y, h, c) => {
    const q = new T.CylinderGeometry(1e-3, 0.7071, 1, 4, 1).rotateY(Math.PI / 4).scale(w, h, d).translate(0, y + h / 2, 0);
    mesh(q.toNonIndexed(), paint(c), 0, 0, 0, s);
  }, house = melt((s) => {
    mesh(new T.BoxGeometry(0.17, 0.1, 0.13), paint("#f7ead2"), 0, 0.05, 0, s);
    roof(s, 0.22, 0.18, 0.1, 0.09, "#d8452c");
    mesh(new T.BoxGeometry(0.03, 0.055, 5e-3), paint("#6a3a1e"), 0.02, 0.03, 0.067, s);
    mesh(new T.BoxGeometry(0.028, 0.028, 5e-3), paint("#3f7fb0"), -0.045, 0.06, 0.067, s);
  }), tower = melt((s) => {
    mesh(new T.CylinderGeometry(0.052, 0.07, 0.34, 4).rotateY(Math.PI / 4).toNonIndexed(), paint("#cbb08a"), 0, 0.17, 0, s);
    mesh(new T.BoxGeometry(0.105, 0.055, 0.105), paint("#bfa27a"), 0, 0.36, 0, s);
    roof(s, 0.13, 0.13, 0.385, 0.05, "#7a5a42");
    for (const y of [0.2, 0.3]) mesh(new T.BoxGeometry(0.012, 0.03, 4e-3), paint("#3a2c22"), 0, y, 0.046, s);
  });
  things(tree, 230, 0, 1.3);
  things(round, 90, 0, 8.1);
  things(house, 22, 1, 4.4);
  things(tower, 9, 1, 6.2);
  const NC = 64, cq = new T.InstancedBufferGeometry(), ca = new Float32Array(NC * 4), pl = new T.PlaneGeometry(2, 2);
  cq.index = pl.index;
  cq.setAttribute("position", pl.attributes.position);
  for (let i = 0; i < NC; i++) {
    const k = Math.floor(i / 8), j = i % 8, r = (q) => {
      const v = Math.sin((i + 3) * q) * 9137.3;
      return v - Math.floor(v);
    }, w = (j - 3.5) / 3.5, back = k % 2;
    ca.set([k * 1.9 + w * 0.85, 2.55 + k * 1.7 % 1 * 1.7 + (1 - w * w) * 0.16 * r(2.2) - Math.abs(w) * 0.08, back ? -1.7 - r(4.1) * 0.3 : 1.15 + r(4.1) * 0.3, mix(0.2, 0.46, (1 - w * w) * (0.55 + 0.45 * r(1.7)))], i * 4);
  }
  cq.setAttribute("a", new T.InstancedBufferAttribute(ca, 4));
  cq.instanceCount = NC;
  for (const back of [1, 0]) {
    const o = new T.Mesh(cq, new T.ShaderMaterial({ ...heroPRE, uniforms: { ...U2, bk: { value: back } }, vertexShader: "attribute vec4 a;uniform float x,t,W2,bk;varying vec2 u;varying float al,sd;void main(){u=position.xy;float P=15.2,X=mod(a.x-x*(a.z<0.?.75:1.15)-t*.05+P*.5,P)-P*.5;sd=a.x;al=smoothstep(W2+.5,W2-.9,abs(X))*((a.z<0.)==(bk>.5)?1.:0.);vec4 v=modelViewMatrix*vec4(X,a.y+sin(t*.4+a.x)*.04,a.z,1.);v.xy+=position.xy*a.w*length(modelMatrix[0].xyz);gl_Position=al>.001?projectionMatrix*v:vec4(9.,9.,9.,1.);}", fragmentShader: `varying vec2 u;varying float al,sd;uniform vec3 L,lum;uniform float t,bk;${NZ}void main(){float r=length(u),q=nz(u*2.1+sd*3.+t*.03).x+.5*nz(u*5.+sd-t*.02).z;float d=r+(q-.72)*.55;if(d>1.)discard;vec3 N=vec3(u,sqrt(max(0.,1.-min(1.,r*r))));float s=clamp(dot(normalize(N+vec3(0.,.25,0.)),L)*.6+.55,0.,1.);vec3 o=mix(vec3(.60,.72,.92),vec3(1.20,1.15,1.08),s)*lum;float a=smoothstep(1.,.45,d)*al*(bk>.5?.92:.62);gl_FragColor=vec4(o,1.);${heroEND}gl_FragColor=vec4(gl_FragColor.rgb*a,a);}` }));
    o.position.y = 0.25;
    o.renderOrder = back ? 2 : 10;
    o.frustumCulled = false;
    o.userData.fit = false;
    g.add(o);
  }
  const NB = 7, bg = new T.BufferGeometry();
  bg.setAttribute("position", new T.Float32BufferAttribute([0, 0, 0.03, 0, 0, -0.03, -0.13, 0, -0.015, 0, 0, 0.03, 0.13, 0, -0.015, 0, 0, -0.03], 3));
  const bi = new T.InstancedBufferGeometry();
  bi.setAttribute("position", bg.attributes.position);
  bi.setAttribute("i", new T.InstancedBufferAttribute(Float32Array.from({ length: NB }, (_, i) => i), 1));
  bi.instanceCount = NB;
  const birds = new T.Mesh(bi, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U2, vertexShader: "attribute float i;uniform float t,W2;void main(){float a=t*.22,k=i-3.;vec3 c=vec3(sin(a)*W2*.75,3.35+sin(a*2.3)*.35,-.75+cos(a)*.5);vec3 q=position;q.y+=abs(q.x)*sin(t*9.+i*1.3)*.9;float h=cos(a)>0.?1.57:-1.57;q=vec3(q.z*(cos(a)>0.?1.:-1.),q.y,q.x);c+=vec3(-abs(k)*.17*(cos(a)>0.?1.:-1.),abs(k)*.02+sin(t*1.7+i)*.03,k*.13);gl_Position=projectionMatrix*modelViewMatrix*vec4(q*1.1+c,1.);}", fragmentShader: `void main(){gl_FragColor=vec4(.10,.13,.22,1.);${heroEND}}` }));
  birds.frustumCulled = false;
  birds.userData.fit = false;
  g.add(birds);
  return { g, U: U2, W, y0, at: (x, z) => y0 + ground(x + U2.x.value, z) };
}
function makeHoop() {
  const g = new T.Group(), U2 = { t: CLK, c: { value: new T.Color("#ffc21a") }, k: { value: 1 }, skin: { value: 1 }, pop: { value: 0 } }, a = new T.Mesh(new T.TorusGeometry(0.98, 0.06, 16, 90), new T.ShaderMaterial({ uniforms: U2, vertexShader: "varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 v=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-v.xyz;gl_Position=projectionMatrix*v;}", fragmentShader: "varying vec2 u;varying vec3 n,e;uniform float t,k;uniform vec3 c;void main(){float d=abs(dot(normalize(n),normalize(e))),p=pow(.5+.5*cos(6.2832*(u.x*3.-t*.6)),10.);vec3 o=mix(c*.75,c*1.05+.12,d)+vec3(1.)*(p*.75+pow(d,8.)*.30);gl_FragColor=vec4(o*k,1.);\n#include <colorspace_fragment>\n}" })), s = new T.Mesh(new T.CircleGeometry(0.95, 60), new T.ShaderMaterial({ ...heroPRE, side: T.DoubleSide, uniforms: { ...U2, nt: heroU().nt }, vertexShader: "varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 u;uniform float t,skin;uniform vec3 c;${NZ}void main(){float r=length(u);vec2 q=nz(u*2.2+t*.2).xy;vec3 f=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+r*1.4+q.x*1.3+t*.1));float a=(.10+.30*pow(r,5.)+.10*smoothstep(.55,.75,q.y))*skin;gl_FragColor=vec4(mix(c,f,.55)*a*1.6,a*.6);}` }));
  a.castShadow = true;
  s.renderOrder = 8;
  const turn = new T.Group();
  turn.rotation.y = Math.PI / 2;
  turn.add(a, s);
  g.add(turn);
  g.rotation.y = 0.46;
  g.userData.fit = false;
  a.userData.fit = false;
  s.userData.fit = false;
  let st = 0, big = 0;
  const col = new T.Color();
  return { g, reset() {
    st = 0;
    big = 0;
    U2.skin.value = 1;
    U2.c.value.set("#ffc21a");
  }, set(v) {
    if (v !== st) {
      st = v;
      if (v === 1) big = 1;
    }
  }, tick(f) {
    col.set(["#ffc21a", "#35e08a", "#ff5a4a"][st]);
    U2.c.value.lerp(col, 1 - Math.exp(-9 * f));
    U2.skin.value += ((st ? 0 : 1) - U2.skin.value) * (1 - Math.exp(-10 * f));
    big = Math.max(0, big - f * 2);
    g.scale.setScalar(1 + 0.28 * Math.sin(big * Math.PI));
  } };
}
function makePipe(L = 8.6, R = 0.82, y = 1.75) {
  const N = 90, S = 36, P = new Float32Array((N + 1) * (S + 1) * 3), Q = new Float32Array(P.length), id = [], geo = new T.BufferGeometry();
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) {
    const a = i * (S + 1) + j, b = a + S + 1;
    id.push(a, b, a + 1, b, b + 1, a + 1);
  }
  geo.setAttribute("position", new T.BufferAttribute(P, 3));
  geo.setAttribute("normal", new T.BufferAttribute(Q, 3));
  geo.setIndex(id);
  geo.userData.fit = false;
  const g = new T.Group(), s = new T.Group(), BR = metal("#c98f2e");
  let rt = R;
  const rad = (x) => {
    const k = clamp(1 - Math.abs(x) / 1.5, 0, 1), e = Math.min(1, k * 1.9);
    return mix(R, rt, e * e * (3 - 2 * e));
  };
  const glass = mesh(geo, clear("#dff6ff"), 0, y, 0, g);
  glass.castShadow = false;
  glass.renderOrder = 6;
  for (const x of [-L / 2, L / 2]) mesh(new T.LatheGeometry([[R - 0.02, -0.2], [R + 0.16, -0.2], [R + 0.2, -0.16], [R + 0.2, 0.16], [R + 0.16, 0.2], [R - 0.02, 0.2]].map((p) => new T.Vector2(...p)), 60).rotateZ(Math.PI / 2), BR, x, y, 0, s);
  for (const x of [-L / 2 + 0.75, L / 2 - 0.75]) {
    mesh(new T.CylinderGeometry(0.09, 0.12, y - R + 0.02, 24), BR, x, (y - R) / 2, 0, s);
    mesh(new T.LatheGeometry([[0, 0], [0.5, 0], [0.5, 0.06], [0.3, 0.13], [0.12, 0.2], [0, 0.2]].map((p) => new T.Vector2(...p)), 40), BR, x, 0, 0, s);
    mesh(new T.TorusGeometry(R + 0.05, 0.06, 14, 60).rotateY(Math.PI / 2), BR, x, y, 0, s);
  }
  g.add(s);
  const XS = [-2.9, 0, 2.9], tubes = XS.map((x) => {
    const t = mesh(new T.CylinderGeometry(0.16, 0.16, 1, 24, 1, true).translate(0, 0.5, 0), clear("#e9f8ff"), x, 0, 0, g), w = mesh(new T.CylinderGeometry(0.125, 0.125, 1, 22).translate(0, 0.5, 0), syrup("#35c0ff", "#0b56c8", { a: 0.97 }), x, 0, 0, g);
    t.castShadow = false;
    t.renderOrder = 7;
    return { t, w, x, h: 1.6 };
  }), core = mesh(new T.BufferGeometry(), syrup("#4fd0ff", "#1560d8", { a: 0.8, flow: 0.9, glow: 0.22 }), 0, y, 0, g);
  core.geometry.setAttribute("position", new T.BufferAttribute(new Float32Array(P.length), 3));
  core.geometry.setAttribute("normal", new T.BufferAttribute(new Float32Array(P.length), 3));
  core.geometry.setIndex(id);
  core.geometry.userData.fit = false;
  core.renderOrder = 4;
  core.castShadow = false;
  const NB = 210, im = new T.InstancedMesh(new T.CapsuleGeometry(0.03, 0.06, 4, 8).rotateZ(Math.PI / 2), new T.MeshBasicMaterial({ toneMapped: false, transparent: true }), NB), B = Array.from({ length: NB }, (_, i) => {
    const a = i * 2.399, q = Math.sqrt(i * 0.618 % 1) * 0.86;
    return { x: -L / 2 + i * 0.37 % 1 * L, a, q };
  });
  im.castShadow = false;
  im.frustumCulled = false;
  im.userData.fit = false;
  im.renderOrder = 5;
  g.add(im);
  const shape = (p, n, k) => {
    for (let i = 0; i <= N; i++) {
      const x = -L / 2 + L * i / N, r = rad(x) * k;
      for (let j = 0; j <= S; j++) {
        const a = j / S * 6.2832, o = (i * (S + 1) + j) * 3;
        p[o] = x;
        p[o + 1] = Math.sin(a) * r;
        p[o + 2] = Math.cos(a) * r;
        n[o] = 0;
        n[o + 1] = Math.sin(a);
        n[o + 2] = Math.cos(a);
      }
    }
  };
  let was = -1;
  return { g, y, R, L, rad, get r() {
    return rt;
  }, tick(f, t, r, H) {
    rt = r;
    if (Math.abs(r - was) > 1e-4) {
      was = r;
      shape(P, Q, 1);
      shape(core.geometry.attributes.position.array, core.geometry.attributes.normal.array, 0.955);
      for (const q of [geo, core.geometry]) {
        q.attributes.position.needsUpdate = true;
        q.attributes.normal.needsUpdate = true;
      }
    }
    B.forEach((b, i) => {
      const q = rad(b.x);
      b.x += f * 1.15 * (R / q) ** 2;
      if (b.x > L / 2) b.x -= L;
      const e = q * b.q;
      const sp = (R / q) ** 2, cs = Math.cos(b.a);
      im.setMatrixAt(i, M4.makeScale(0.8 + sp * 0.62, 1, 1).setPosition(b.x, y + Math.sin(b.a) * e, cs * e));
      im.setColorAt(i, CC.setRGB(0.55 + Math.min(0.45, sp * 0.09), 0.88, 1).multiplyScalar(cs > 0 ? 1 : 0.82));
    });
    im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true;
    tubes.forEach((q, i) => {
      q.h += (H[i] - q.h) * Math.min(1, f * 5);
      const y0 = y + rad(q.x) - 0.06;
      q.t.position.y = q.w.position.y = y0;
      q.t.scale.y = 5.6 - y0;
      q.w.scale.y = Math.max(0.02, q.h);
    });
  }, at: (i) => [XS[i], y + rad(XS[i]) + tubes[i].h] };
}
function makeJet() {
  const g = new T.Group(), b = new T.Group(), s = new T.Group();
  mesh(new T.LatheGeometry([[0, 0], [1.05, 0], [1.1, 0.05], [1.05, 0.14], [0.5, 0.22], [0.3, 0.34], [0, 0.34]].map((p2) => new T.Vector2(...p2)), 60), flesh("#2c3640", { gloss: 0.7, sss: 0, rim: "#8fa4b8" }), 0, 0, 0, g);
  g.add(b);
  b.position.y = 0.75;
  mesh(new T.SphereGeometry(0.52, 34, 24), flesh("#c8322a", { gloss: 0.7 }), 0, 0, 0, s);
  mesh(new T.LatheGeometry([[0.44, 0.28], [0.46, 0.32], [0.36, 0.7], [0.27, 1.06], [0.3, 1.12], [0.24, 1.13], [0.21, 1.06], [0.3, 0.4]].map((p2) => new T.Vector2(...p2)), 48), metal("#a4aeb9"), 0, 0, 0, s);
  b.add(s);
  const lit = halo("#9fe4ff", 1.1, 0.3, 5);
  lit.position.y = 1.15;
  b.add(lit);
  const N = 210, D2_ = dots(N), FL = fibres(18, 5), ball = mesh(new T.SphereGeometry(0.42, 36, 26), beach(), 0, 0, 0, g);
  g.add(D2_.m, FL.im);
  const p = V(0, 3.2, 0), v = V();
  return { g, ball, p, tick(f, t, a) {
    b.rotation.z = -a;
    const D = 2.55, tx = Math.sin(a) * D + Math.sin(t * 5.1) * 0.05 + Math.sin(a) * 0, ty = 0.75 + Math.cos(a) * D - Math.sin(a) * 0.22 + Math.sin(t * 7.3) * 0.06;
    v.x += ((tx - p.x) * 60 - v.x * 7) * f;
    v.y += ((ty - p.y) * 60 - v.y * 7) * f;
    p.x += v.x * f;
    p.y += v.y * f;
    ball.position.copy(p);
    ball.rotation.z -= f * (1 + a * 9);
    ball.rotation.x += f * 0.7;
    for (let i = 0; i < N; i++) {
      const u = (t * 0.9 + i * 0.618) % 1, l = 1.05 + u * 3.9, w = (0.12 + u * 0.85) * Math.sin(i * 1.7 + 1), z = (0.16 + u * 0.62) * Math.cos(i * 2.4);
      let x = Math.sin(a) * l + Math.cos(a) * w, y = 0.75 + Math.cos(a) * l - Math.sin(a) * w;
      const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
      if (d < 0.56) {
        x = p.x + dx / d * 0.56;
        y = p.y + dy / d * 0.56;
      }
      D2_.set(i, x, y, z, i % 4 ? 0.035 + u * 0.04 : 0.06 + u * 0.05, i % 4 ? "#5fc4ff" : "#e8f8ff", (1 - u) * 0.45 * Math.min(1, u * 9));
    }
    D2_.done();
    const ca = Math.cos(a), sa = Math.sin(a), at = (w, l) => [sa * l + ca * w, 0.75 + ca * l - sa * w];
    for (let i = 0; i < 18; i++) {
      const w = (i % 9 - 4) / 4, s0 = at(w * 0.16, 1.1), up = i > 8, m1 = [p.x + ca * Math.sign(w || 0.4) * (0.52 + Math.abs(w) * 0.22), p.y - sa * Math.sign(w || 0.4) * (0.52 + Math.abs(w) * 0.22)], e1 = at(w * 0.95, 4.7);
      up ? FL.set(i, ...m1, ...e1, { bow: -0.1 * w, z: 0.1, r: 0.012, k: 1, on: 0.7, hex: "#8fdcff" }) : FL.set(i, ...s0, ...m1, { bow: 0.12 * w, z: 0.1, r: 0.013, k: 1, on: 0.8, hex: "#6fcaff" });
    }
    FL.done();
  } };
}
function makeHoney() {
  const g = new T.Group(), H = 4.1, B = [0.13, 0.26].map((r, i) => {
    const x = i ? 1.35 : -1.35, s = new T.Group();
    mesh(turned([[0, 0], [0.95, 0, 0.05], [0.9, 0.16, 0.03], [0, 0.16]], 44), metal("#c98f2e"), x, 0, 0, g);
    void s;
    const h = mesh(new T.CylinderGeometry(0.7, 0.7, H, 44).translate(0, H / 2, 0), syrup("#f29a10", "#a04a00", { a: 0.86, glow: 0.18 }), x, 0.16, 0, g), c = mesh(new T.CylinderGeometry(0.77, 0.77, H + 0.4, 44, 1, true).translate(0, (H + 0.4) / 2, 0), clear("#fff6e0"), x, 0.16, 0, g);
    h.renderOrder = 4;
    c.renderOrder = 6;
    h.castShadow = c.castShadow = false;
    const bub = [...Array(9)].map((_, j) => {
      const o = mesh(new T.SphereGeometry(0.025 + j % 3 * 0.014, 12, 10), clear("#fff2c8", { a: 0.2, edge: 0.8 }), x + Math.cos(j * 2.4) * 0.42, 0.4 + j * 0.37 % 1 * (H - 0.4), Math.sin(j * 2.4) * 0.3 + 0.25, g);
      o.castShadow = false;
      o.renderOrder = 5;
      return o;
    });
    void bub;
    return { b: mesh(new T.SphereGeometry(r, 26, 18), metal("#7d8894"), x, 0, 0, g), r };
  });
  return { g, set(i, k) {
    const q = B[i];
    q.b.renderOrder = 5;
    q.b.material.transparent = true;
    q.b.position.y = mix(H + 0.16 - q.r + (k < 0 ? 0.5 : 0), 0.16 + q.r, clamp(k, 0, 1));
  } };
}
var atoms = (g, n, r) => {
  const c = crowd(n, new T.SphereGeometry(1, 22, 16), flesh("#ffffff", { inst: true, gloss: 1.2, sss: 0.8 }), g);
  void r;
  return c;
};
var createBalloonFilm = makeStory([
  (k) => {
    k.title("Everything grows, holes as well");
    const A = new T.Group(), B = new T.Group(), a = atoms(A, 25), b = atoms(B, 25);
    k.two(A, B, { gap: 3.2, sc: 1, tsc: 0.74, up: 1.55 });
    k.note(A, "cold: they tremble a little", 0, -2.1, 0.4, 0.92, "#2f86de");
    k.note(B, "hot: they need more room", 0, -2.1, 2.2, 0.92, "#ff5a3a");
    const h = halo("#ff8a4a", 6.4, 0.28, 0);
    h.position.z = -1;
    B.add(h);
    return (u, t) => {
      const e = ease(clamp((u - 1.8) / 2.6, 0, 1));
      h.power(e);
      for (let i = 0; i < 25; i++) {
        const X = i % 5 - 2, Y = Math.floor(i / 5) - 2;
        a.set(i, X * 0.56 + Math.cos(t * 5 + i * 2.1) * 0.025, Y * 0.56 + Math.sin(t * 6 + i * 1.3) * 0.025, 0, 0.255, "#3f9cff");
        const s = mix(0.56, 0.72, e), w = mix(0.025, 0.115, e);
        CC.set("#3f9cff").lerp(new T.Color("#ff4a2a"), e);
        b.set(i, X * s + Math.cos(t * 17 + i * 2.1) * w, Y * s + Math.sin(t * 19 + i * 1.3) * w, 0, 0.255, "#" + CC.getHexString());
      }
      a.done();
      b.done();
    };
  },
  (k) => {
    k.title("Same room, fewer particles: lighter");
    const g = k.add(new T.Group()), bl = makeBalloon(), C = [0, 1].map((i) => {
      const q = new T.Group(), n2 = i ? 15 : 20, c = atoms(q, n2), s = mesh(new T.SphereGeometry(1.28, 48, 32), clear(i ? "#ffd9b0" : "#cfeaff", { a: 0.1, edge: 0.8 }), 0, 0, 0, q), bk = mesh(new T.CircleGeometry(1.26, 60), new T.MeshBasicMaterial({ color: i ? "#ffe3c4" : "#d8eefc", toneMapped: false }), 0, 0, -0.6, q);
      s.castShadow = bk.castShadow = false;
      s.renderOrder = 8;
      g.add(q);
      const p = [...Array(n2)].map((_, j) => {
        const y = 1 - 2 * (j + 0.5) / n2, r = Math.sqrt(1 - y * y), a = j * 2.4, f = 0.55 + 0.45 * (j * 0.618 % 1);
        return [Math.cos(a) * r * f * 0.98, y * 0.98 * (0.75 + 0.25 * f), Math.sin(a) * r * f * 0.5];
      });
      return { q, c, n: n2, p };
    });
    g.add(bl.g);
    const up = k.arrow(g, [0, 0], [0, 1.5], "#2f9d55", { from: 6.4, w: 0.34, z: 1.6 });
    const T0 = k.tag(g, "Cold air: many", "", () => C[0].p0 || [0, 0], [0, 0], 0.6, "#2f86de"), T1 = k.tag(g, "Hot air: few", "", () => C[1].p0 || [0, 0], [0, 0], 2.8, "#ff6a3a"), n = k.note(g, "Lift force", 0, 0, 6.6, 0.92, "#2f9d55");
    T0.at = () => k.tall ? [-1.4, 2.3] : [-1.9, 1.1];
    T1.at = () => k.tall ? [0, 0.9] : [0.35, 0.6];
    return (u, t) => {
      const w = k.tall, rise = ease(clamp((u - 6.6) / 2.4, 0, 1));
      bl.g.scale.setScalar(w ? 0.98 : 1.18);
      bl.g.position.set(0, (w ? -0.95 : -1.75) + rise * 0.35 + Math.sin(t) * 0.03, -0.4);
      const bu = u > 3 ? 0.45 + 0.3 * Math.sin(t * 2) ** 2 : 0;
      bl.tick(t, bu, 1, 0);
      C.forEach((q, i) => {
        q.q.position.set(w ? i ? 1.7 : -1.7 : i ? 4.6 : -4.6, w ? -2.85 : -0.15, 0.4);
        q.q.scale.setScalar(w ? 0.98 : 1.15);
        const v = i ? 1 : 0.35;
        q.p.forEach((p, j) => q.c.set(j, p[0] + Math.sin(t * (i ? 7 : 2.6) + j * 2) * 0.09 * v, p[1] + Math.cos(t * (i ? 8 : 2.9) + j) * 0.09 * v, p[2], 0.135, i ? "#ff6a3a" : "#3f9cff"));
        q.c.done();
      });
      T0.to = w ? [-1.5, -0.78] : [-4.6, 1.75];
      T1.to = w ? [1.5, -1.38] : [4.6, 1.75];
      n.to = w ? [-2.6, 1.6] : [-2.5, -1.9];
      up.a = w ? [-2.6, 1.95] : [-1.75, -1.6];
      up.m.scale.x = Math.max(1e-3, up.m.scale.x) * 0.8;
    };
  },
  (k) => {
    k.title("What goes in must come out");
    const g = k.add(new T.Group()), p = makePipe(8.6);
    g.add(p.g);
    p.g.position.set(0, -2.35, 0);
    k.place(() => {
      g.scale.setScalar(k.tall ? 0.66 : 0.84);
      g.position.y = k.tall ? -0.4 : -0.35;
    });
    k.tag(g, "Slow", "1 m/s", [-2, -0.6], [-3.9, -2.75], 0.8, "#2f86de", { tallTo: [-2.6, -3.6] });
    k.tag(g, "Fast", "4 m/s", [0, -0.6], [0, -2.75], 3.4, "#ff8a1f", { tallTo: [0.6, -3.6] });
    k.tag(g, "Pressure", "low where it is fast", [0.1, 0.55], [2.4, 1.65], 5, "#8a5ae0", { tallTo: [1.9, 4.2] });
    return (u, t, dt) => {
      const e = ease(clamp((u - 1.6) / 1.8, 0, 1));
      p.tick(Math.min(dt, 0.05), t, mix(0.82, 0.41, e), [2.5, 2.5 - 1.55 * e, 2.5]);
    };
  },
  (k) => {
    k.title("twice as big: four times as fast");
    const g = k.add(new T.Group()), h = makeHoney();
    g.add(h.g);
    h.g.position.y = -2.35;
    k.place(() => {
      g.scale.setScalar(k.tall ? 1 : 0.98);
      g.position.y = k.tall ? 0.1 : -0.25;
    });
    let y = 0;
    k.tag(g, "Honey rubs here", "", () => [1.35 + 0.24, y], [4.1, 0.6], 1.2, "#e08a10", { tallTo: [2.2, -3.1] });
    return (u, t) => {
      const c = u % 9, a = c * 0.055, b = c * 0.22;
      h.set(0, a);
      h.set(1, b);
      y = -2.35 + mix(4.1 + 0.16 - 0.26, 0.16 + 0.26, clamp(b, 0, 1));
    };
  }
]);

// app/labs/balloon-physics.js
var VOL = 2800;
var MASS = 800;
var rho = (c) => 353 / (c + 273.15);
var needT = (out) => 353 / (rho(out) - MASS / VOL) - 273.15;
var lift = (t, out) => (VOL * (rho(out) - rho(t)) - MASS) * 9.81;
var FAST = 12;
function fly(s, dt, out = 15) {
  const h = dt * FAST, n = 4;
  for (let i = 0; i < n; i++) {
    const q = h / n, m = MASS + rho(s.t) * VOL + 0.5 * rho(out) * VOL;
    s.t += -(s.t - out) / 1100 * q;
    const a = (lift(s.t, out) - 98 * s.v * Math.abs(s.v)) / m;
    s.v += a * q;
    s.h += s.v * q;
    if (s.h < 0) {
      s.h = 0;
      s.v = Math.max(0, s.v);
    }
    if (s.h > 300) {
      s.h = 300;
      s.v = Math.min(0, s.v);
    }
  }
}
function rings(n = 8) {
  const L = [];
  let h = 110;
  for (let i = 0; i < n; i++) {
    h = Math.max(50, Math.min(215, h + (Math.random() - 0.47) * 130));
    L.push(h);
  }
  return L;
}
var BRASS = 19e-6;
var grow = (d, dT) => d * BRASS * dT;
var D1 = 6;
var faster = (d) => (D1 / d) ** 2;
var drop = (d, v = 1) => 500 * v * v * (faster(d) ** 2 - 1);

// app/labs/balloon-lab.js
var notes = `
<div><h3>The idea in one sentence</h3><p>Warm particles need more room. That makes a ball bigger and air lighter, so light that it carries people.</p></div>
<div><h3>How the rounds work</h3><p><b>Ball and ring:</b> the ball fits when it is cold. Heat it, then heat the ring too, and guess first each time.</p><p><b>Fly the balloon:</b> with the burner and the flap through eight rings. Plan ahead, because the balloon answers slowly.</p><p><b>Narrow and wide:</b> set the pipe so that the water becomes as fast as ordered. Then a ball in a jet of air, and two balls in honey.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Give heat before you need it.</b> Real pilots do the same.</li><li><b>Watch the three standing tubes.</b> Where the water is fast, it stands lowest.</li><li><b>Divide the widths and square the result.</b> That is how much faster the water gets.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why do bridges have gaps?</li><li>Why do people like to start with a balloon early on a cold morning?</li><li>Why does a shower curtain move towards you?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Only the teacher heats the ball, with tongs, glasses and a mat that cannot burn. Hot metal looks just like cold metal: put it into water at the end. A hair dryer on cold air and a table tennis ball are harmless and just as nice.</p></div>
<div><h3>Where it fits</h3><p>Middle school: particles and heat (NGSS MS-PS1-4). AP Physics 1, unit 8: fluids in motion. AP Physics 2, unit 9: gases. In Georgia: grades 8 and 10, expansion with heat, floating in air, flow, and exam sections 4 and 5.</p></div>
<div><h3>What is real and what is simplified</h3><p>The balloon holds 2800 m³ and weighs 800 kg with passengers. Its lift, its speed and its slow answer are calculated, twelve times faster than real. Between 40 °C and 160 °C we let it do everything. A real one never gets hotter than about 120 °C. The white dots ahead show where the balloon will go if you do nothing. At 320 °C brass does not glow yet: we paint the heat so that you can see it. The brass ball of 25 mm grows by 0.14 mm: we show the gap larger. The pipe has no friction, so the pressure behind the narrow part comes back completely.</p></div>`;
var LEARNED = ["Warm things grow in every direction, holes too.", "Warm air is lighter than cold air. The difference carries the balloon.", "What flows through a narrow place gets faster, and its pressure falls."];
var ASK = [
  { q: "The metal lid of a jar is stuck. What helps?", right: "Hot water over the lid", wrong: ["Ice on the lid", "Hot water into the jar only"], why: "The metal grows more than the glass, and its hole grows with it." },
  { q: "Two balloons carry the same load, one in winter, one in summer. Which needs hotter air inside?", right: "The one in summer", wrong: ["The one in winter", "Both the same"], why: "Only the difference to the air outside counts. In summer the outside is already warm and light." },
  { q: "A garden hose is squeezed to half its width. How fast is the water there?", right: "Four times as fast", wrong: ["Twice as fast", "Half as fast"], why: "Half the width is a quarter of the area. The same water has to get through, so four times as fast." }
];
var HB = 3.05;
var U = 0.0158;
var Y0 = 1.42;
var f1 = (x) => (Math.round(x * 10) / 10).toString();
var GAP = 2.75;
var NR = 8;
var ORD = [3, 2, 4, 5];
var shuf = (a) => [...a].sort(() => Math.random() - 0.5);
var balloon_lab_default = kitLab({
  sunny: true,
  id: "balloon",
  title: "Hot-air balloon",
  blurb: "Fly through eight rings, only with heat.",
  topic: "Heat and expansion, flow",
  subject: "Physics",
  steps: 3,
  notes,
  learned: LEARNED,
  film: { create: createBalloonFilm, at: [8, 18, 27], end: 36, captions: [[0, "Warm particles tremble more and need more room. So a hot ball is bigger, and a hot ring has a bigger hole."], [8, "In the balloon there are fewer particles than outside in the same room. The air inside is lighter."], [18, "The same water has to pass everywhere. Where it is narrow it must hurry, and the pressure falls."], [27, "In honey, a ball twice as wide has eight times the weight, but only twice the rubbing for each speed."]] },
  build(c) {
    const { S, group, stage } = c, H = c.hands, B = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 120, puffs: 50, drops: 10 }), bu = bursts(420), rg = waves(6), tr = dots2(64), air = motes(18, [14, 6, 4], "#fff0c8", [0.02, 0.05], 9, 0.3), rnd = () => Math.random() - 0.5, spray = (x2, y, z, n, hex, v = 2.4, s = 0.08, l = 0.8, g = 1.5) => bu.fire(n, () => {
      const a = Math.random() * 6.283, q2 = 0.4 + Math.random() * 0.8;
      return { p: [x2 + Math.cos(a) * 0.1, y + Math.sin(a) * 0.1, z], v: [Math.cos(a) * v * q2, Math.sin(a) * v * q2, rnd()], s: s * (0.5 + Math.random()), l: l * (0.6 + Math.random() * 0.7), c: Array.isArray(hex) ? hex[Math.random() * hex.length | 0] : hex, g };
    }), W = V2(), L0 = V2(), GB = new T2.Group(), GF = new T2.Group(), GP = new T2.Group(), GJ = new T2.Group(), GH = new T2.Group();
    heroRoom(stage.room);
    air.position.set(0, 3.4, 1.2);
    group.add(B);
    B.add(GB, GF, GP, GJ, GH, bu.m, rg.g, tr.m, air);
    const HX = -2.5, HZ = 0.3, trail = [];
    const ghost = mesh2(box2(9.8, 5.9, 0.5), new T2.MeshBasicMaterial({ visible: false }), 0, 3.05, 0, B);
    ghost.castShadow = false;
    const st = makeRingStand(0.53, HB), fl = makeGasFlame(), cup = makeCup(), bl = makeHotBall(0.5), rl = { g: label(0.56, 420, 84), say(v) {
      this.g.say(v);
    } }, ml = label(0.5, 420, 84), bg = new T2.Group();
    bg.add(bl.g);
    bg.userData = { mouth: 0.5, hit: [1.4, 2.4] };
    const ball = H.add("ball", bg, { kind: "drop", name: "Drag me", mouth: 0.5 });
    GB.add(st.g, fl.g, cup, rl.g, ml);
    const RX = -1.3, FX = 2;
    st.g.position.x = RX;
    cup.position.x = RX;
    rl.g.position.set(2, 4.3, 0.3);
    const sky = makeSky(), bal = makeBalloon(), rider = makeSuspect("fox"), hoops = [...Array(NR)].map(() => {
      const h = makeHoop();
      GF.add(h.g);
      return h;
    }), td = label(0.46, 420, 84), ad = label(0.46, 420, 84);
    GF.add(sky.g, bal.g, td, ad);
    bal.g.scale.setScalar(0.7);
    rider.g.scale.setScalar(0.24);
    bal.seat.add(rider.g);
    const bt = new T2.Group();
    bt.userData = { mouth: 0.5, hit: [1.6, 2.2] };
    const bi = H.add("burn", bt, { kind: "tap", name: "Tap: fire!", contact: false });
    const pipe = makePipe(), vl = [0, 1].map(() => {
      const l = label(0.5, 420, 84);
      GP.add(l);
      return l;
    }), jet = makeJet(), hon = makeHoney();
    GP.add(pipe.g);
    GJ.add(jet.g);
    jet.g.scale.setScalar(1.15);
    GH.add(hon.g);
    let hb = 0, hr = 0, by = 0, mode = "rest", vy = 0, sc = 1, q = { t: 20, h: 110, v: 0 }, x = 0, R = [], hit = [], burn = 0, vent = 0, got = 0, d2 = 6, r2 = 0.82, lvl = 0, hold = 0, time = 0, tilt = 0, hz = 0, plan = [], warm = 0, drift = 2;
    const wx = (v) => B.position.x + v * sc, mw = (a, b, z = 0.4) => B.localToWorld(W.set(a, b, z)), show = (k) => {
      S.k = k;
      GB.visible = k === "ball";
      GF.visible = k === "fly";
      GP.visible = k === "pipe";
      GJ.visible = k === "jet";
      GH.visible = k === "honey";
    }, atRing = () => ({ x: wx(RX), z: 0, top: (HB + 0.5) * sc, r: 0.9, bottom: () => HB * sc, place: true, k: "ring", label: "the ring" }), atFire = () => ({ x: wx(FX), z: 0, top: 2.2 * sc, r: 0.9, bottom: () => 1.7 * sc, place: true, k: "fire", label: "the flame" }), pulse = (k) => () => {
      if (S.phase !== "fly") return;
      q.t = clamp2(q.t + k * 5, 40, 160);
      if (k > 0) {
        burn = 1;
        c.sound.hiss?.(0.09, 900);
      } else {
        vent = 1;
        c.sound.hiss?.(0.05, 2600);
      }
      S.hs = 0.28;
    }, slim = (k) => {
      if (S.phase !== "order") return;
      d2 = clamp2(d2 + k, 2, 6);
      c.sound.pop(500 - d2 * 40, 0.07, 1);
      c.refresh();
    };
    return {
      first: "ring",
      views: (m) => m === "fly" ? "fly" : m === "pipe" ? "pipe" : "ring",
      modes: { ring() {
        show("ball");
        hb = hr = 0;
        mode = "rest";
        S.fx_ = FX;
        c.go("t1");
      }, fly() {
        show("fly");
        R = rings(NR);
        hit = R.map(() => 0);
        hoops.forEach((h) => h.reset());
        trail.length = 0;
        q = { t: needT(15), h: 110, v: 0 };
        x = 0;
        got = 0;
        c.go(c.runs.some((r) => r.k === "fly") ? "ready" : "b4");
      }, pipe() {
        show("pipe");
        d2 = 6;
        r2 = 0.82;
        lvl = 0;
        time = 0;
        plan = shuf(ORD);
        c.go("b5");
      } },
      phases: {
        t1: { step: 1, items: ["ball"], enter: () => {
          mode = "rest";
        }, next: () => ({ key: "ball", to: atRing() }), hint: "Put the cold ball on the ring. Does it fit?", stuck: "Drag the ball to the ring." },
        fall1: { step: 1, quiet: true, items: ["ball"], hint: "It falls right through." },
        b2: { step: 2, items: ["ball"], enter: () => {
          mode = "rest";
        }, hint: "Now we heat the ball, up to 320 °C. Does it still fit?", buttons: [["Yes, metal is metal", c.bet("a1", 0, "heat")], ["No, it gets bigger", c.bet("a1", 1, "heat")], ["It gets smaller", c.bet("a1", 0, "heat")]] },
        heat: { step: 2, items: ["ball"], next: () => ({ key: "ball", to: atFire() }), hint: "Hold the ball in the flame.", stuck: "Drag the ball into the flame." },
        glow: { step: 2, quiet: true, items: ["ball"], hint: "It gets hot …" },
        t2: { step: 2, items: ["ball"], next: () => ({ key: "ball", to: atRing() }), hint: "Hot! Now back to the ring.", stuck: "Drag the ball to the ring." },
        stuck: { step: 2, quiet: true, items: ["ball"], hint: "Stuck! 25 millimetres became 25.14. That is enough." },
        b3: { step: 3, items: ["ball"], hint: "The ball stays where it is, and we heat the ring as well. What does its hole do?", buttons: [["It gets smaller", c.bet("a2", 0, "both")], ["It gets bigger", c.bet("a2", 1, "both")], ["It stays the same", c.bet("a2", 0, "both")]] },
        both: { step: 3, quiet: true, items: ["ball"], hint: () => mode === "fall" || mode === "down" ? "Plop! The hole has grown too, just as if it were made of metal." : "The ring gets hot …" },
        b4: { hint: "On which day does a balloon take off more easily?", buttons: [["On a cold morning", c.bet("a3", 1, "why4")], ["On a hot day", c.bet("a3", 0, "why4")], ["No difference", c.bet("a3", 0, "why4")]] },
        why4: { quiet: true, hint: "On a cold morning! At 0 °C the air inside needs 78 °C, on a day with 30 °C it needs 129 °C." },
        ready: { hint: "Fly through the rings. Fire makes you rise, the flap lets warm air out. The white dots show where you are heading.", buttons: [["Start!", () => {
          x = 0;
          c.go("fly");
        }, true]], stuck: "Press Start." },
        fly: { items: ["burn"], hint: () => `Ring ${Math.min(NR, hit.filter(Boolean).length + 1)} of ${NR}`, buttons: [["Flap: down", pulse(-1)], ["Fire: up", pulse(1), true]], stuck: "Press Fire or Flap." },
        b5: { hint: "Water flows through a pipe with a narrow part. How does it flow there?", enter: () => {
          d2 = 6;
        }, buttons: [["Slower", c.bet("a4", 0, "nar")], ["Faster", c.bet("a4", 1, "nar")], ["Just the same", c.bet("a4", 0, "nar")]] },
        nar: { quiet: true, enter: () => {
          d2 = 3;
        }, hint: "Half as wide: four times as fast. And look at the tube in the middle: the pressure has fallen!" },
        order: { enter: () => {
          hold = 0;
        }, next: () => null, hint: () => `Order ${lvl + 1} of 4: in the narrow part the water should be ${f1(faster(plan[lvl]))} times as fast.`, buttons: [["Narrower", () => slim(-0.5)], ["Wider", () => slim(0.5)]], stuck: "Make the pipe narrower or wider." },
        okay: { quiet: true, hint: () => `Right! ${D1} cm divided by ${d2} cm, squared.` },
        b6: { enter: () => {
          show("jet");
          tilt = 0;
        }, hint: "A ball floats in a jet of air. We tilt the jet. What does the ball do?", buttons: [["It falls down", c.bet("a5", 0, "tilt")], ["It stays in the jet", c.bet("a5", 1, "tilt")], ["It flies away", c.bet("a5", 0, "tilt")]] },
        tilt: { quiet: true, hint: "It stays! Where the air is fast, the pressure is low. The still air outside pushes the ball back in." },
        b7: { enter: () => {
          show("honey");
          hz = -1;
        }, hint: "Two steel balls fall in honey. The right one is twice as wide. How much faster does it fall?", buttons: [["Just as fast", c.bet("a6", 0, "sink")], ["Twice as fast", c.bet("a6", 0, "sink")], ["Four times as fast", c.bet("a6", 1, "sink")]] },
        sink: { quiet: true, enter: () => {
          hz = 0;
        }, hint: "Four times! In thick liquids the width counts twice." },
        done: { items: () => S.k === "ball" ? ["ball"] : [] }
      },
      targets: (i) => i.key !== "ball" ? [] : S.phase === "heat" ? [atFire()] : ["t1", "t2"].includes(S.phase) ? [atRing()] : [],
      onDrop(i, t) {
        if (t.k === "fire") {
          mode = "fire";
          c.go("glow");
        } else if (S.phase === "t1") {
          mode = "fall";
          by = HB + 0.55;
          vy = 0;
          c.go("fall1");
        } else {
          mode = "sit";
          S.fl_ = 1;
          spray(RX, HB, 0.7, 12, ["#ffb04a", "#ff6a20"], 2, 0.045, 0.5, 6);
          c.sound.pop(900, 0.12, 0.8);
          c.go("stuck");
        }
      },
      onTap(i) {
        if (i.key === "burn") pulse(1)();
      },
      layout(n) {
        sc = n ? 0.6 : 1;
        B.scale.setScalar(sc);
        B.position.set(n ? 0 : -1.25, 0, 0);
        for (const it of [ball, bi]) {
          it.model.scale.setScalar(sc);
          it.hit.scale.setScalar(sc);
        }
        return { items: { ball: [wx(3.6), 1 * sc, 0.5 * sc], burn: [wx(HX), 0.3, 3 * sc] }, elephant: n ? [0.27, 2.4, 8.2, -0.45] : [0.62, 5.05, 0.9, -0.62], frame: { tall: n ? 5.9 : 6.7, wide: n ? 6.4 : 11.3, lift: n ? 2.35 : 3.1, z: 0 } };
      },
      tick(f, t, p) {
        fx.tick(f, 0.02);
        heroTime(t);
        heroSize(stage);
        rg.tick(f);
        if (S.k !== "fly") {
          fx.flame(0, 0, 0, 0, 0);
          for (let i = 0; i < 64; i++) tr.off(i);
          tr.done();
        }
        let lk = L0.set(B.position.x, 3 * sc, 0.5), dim = 0.05;
        if (S.hs > 0) {
          S.hs -= f;
          if (S.hs <= 0) c.sound.hiss?.(0, 900);
        }
        if (S.k === "ball") {
          const fx_ = S.fx_ = (S.fx_ ?? FX) + ((p === "both" && mode !== "down" ? RX : FX) - (S.fx_ ?? FX)) * damp(3, f);
          fl.g.position.set(fx_, 0, fx_ < FX - 0.2 ? 0 : 0);
          cup.position.x = RX;
          cup.visible = Math.abs(fx_ - RX) > 1.3;
          const fire = p === "glow" || p === "heat" || p === "both" && mode === "sit" && Math.abs(fx_ - RX) < 0.2;
          fl.tick(t, fire ? 1 : 0.45);
          mw(fx_, 1.12, 0);
          fx.colour(0, "#fff0b8", "#ff6a10");
          fx.flame(0, W.x, W.y, W.z, (fire ? 0.62 : 0.4) * sc);
          S.fl_ = Math.max(0, (S.fl_ || 0) - f * 3);
          st.m.uniforms.flash.value = S.fl_ * 0.12;
          if (p === "glow") hb = Math.min(1, hb + f * 0.45);
          else if (p === "b2" || p === "t1" || p === "fall1") hb = Math.max(0, hb - f * 2);
          if (p === "both" && fire) hr = Math.min(1, hr + f * 0.4);
          if (p !== "both" && p !== "done") hr = Math.max(0, hr - f * 2);
          bl.heat(hb);
          st.heat(hr);
          bl.g.scale.setScalar(1 + hb * 0.12);
          rl.say(`${Math.round(20 + hb * 300)} °C`);
          if (mode === "fire") {
            ball.pos.set(wx(FX), 2.05 * sc, 0);
          } else if (mode === "sit") {
            ball.pos.set(wx(RX), (HB + 0.2) * sc, 0);
            if (p === "both" && hr >= 1) {
              mode = "fall";
              by = HB + 0.2;
              vy = 0;
              c.refresh();
              c.sound.pop(520, 0.1, 1);
            }
          } else if (mode === "fall") {
            vy -= 12 * f;
            by += vy * f;
            const lo = p === "both" ? 1.95 : 0.62;
            if (by < lo) {
              by = lo;
              mode = "down";
              c.sound.pop(150, 0.18, 0.7);
              if (p !== "both") {
                spray(RX, 0.55, 0.7, 20, ["#d8b67e", "#b8925a"], 2, 0.05, 0.5, 7);
              }
              if (p === "both") {
                spray(RX, HB, 0.5, 26, ["#ffb04a", "#ff6a20"], 2.6, 0.05, 0.7, 6);
                c.chord(true, 587);
              }
            }
            ball.pos.set(wx(RX), by * sc, 0);
          } else if (mode === "down") ball.pos.set(wx(RX), by * sc, 0);
          if (["fire", "sit", "fall", "down"].includes(mode)) ball.home.copy(ball.pos);
          else ball.home.set(wx(3.6), 0.5 * sc, 1 * sc);
          ml.visible = p !== "t1";
          ml.position.set(RX, 4.95, 0.3);
          ml.say(`${(25 + grow(25, hb * 300)).toFixed(2)} mm`);
          if (p === "fall1" && S.t > 2.6) c.go("b2");
          if (p === "glow" && hb >= 1) {
            mode = "rest";
            c.go("t2");
          }
          if (p === "stuck" && S.t > 3.2) c.go("b3");
          if (p === "both" && mode === "down" && (S.dn = (S.dn || 0) + f) > 3.4) {
            S.dn = 0;
            c.addRun({ k: "ring", n: 1 });
            c.win({ ring: 1 });
          }
          if (p === "done") {
            ball.pos.set(wx(RX), 1.95 * sc, 0);
            ball.home.copy(ball.pos);
          }
        }
        if (S.k === "fly") {
          const on = p === "fly", yb = (h) => Y0 + h * U;
          if (on) {
            x += f * 0.92;
            fly(q, f);
          } else if (p !== "done") {
            q.h = 110 + Math.sin(t) * 4;
          }
          burn = Math.max(0, burn - f * 2.6);
          vent = Math.max(0, vent - f * 1.8);
          warm = clamp2((q.t - 60) / 80, 0, 1);
          const Y = yb(q.h), by_ = Y - 0.42;
          bal.g.position.set(HX, by_, HZ);
          bal.g.rotation.set(Math.sin(t * 0.9) * 0.02, t * 0.1, clamp2(-q.v * 0.02, -0.1, 0.1) + Math.sin(t * 1.3) * 0.025);
          bal.tick(t, Math.min(1, burn * 1.6), warm, vent);
          mw(HX, by_ + 0.07, HZ + 0.02);
          fx.colour(0, "#fff6d0", "#ff8420");
          fx.flame(0, W.x, W.y, W.z, burn > 0.05 ? (0.14 + 0.26 * Math.min(1, burn * 1.6)) * sc : 0);
          if (vent > 0.3) bu.fire(2, () => ({ p: [HX + rnd() * 0.3, by_ + 2.2, HZ], v: [rnd() * 1.2, 1.6 + Math.random(), 0], s: 0.16, l: 0.8, c: "#ffffff", g: -0.4 }));
          if (burn > 0.5) bu.fire(1, () => ({ p: [HX + rnd() * 0.1, by_ + 0.15, HZ + 0.1], v: [rnd() * 0.5, 1.8 + Math.random(), 0], s: 0.05, l: 0.4, c: "#ffd07a", g: 0 }));
          rider.head.rotation.z = Math.sin(t * 3) * 0.1;
          bi.home.set(wx(HX), (Y - 0.4) * sc, 0.3);
          bi.pos?.copy(bi.home);
          drift += f * (on ? 0.92 : 0.3);
          sky.U.x.value = drift;
          sky.U.sh.value.set(HX + 0.3 + (Y - 1) * 0.16, HZ + 0.25, 0.42 + (Y - 1.4) * 0.05);
          hoops.forEach((o, i) => {
            const X = HX + 4.2 + i * GAP - x, vis = X > -4.9 && X < 4.75;
            o.g.visible = vis;
            o.tick(f);
            if (!vis) return;
            o.g.position.set(X, yb(R[i]) + 0.02, HZ);
            o.g.scale.multiplyScalar(1.36 * clamp2((4.75 - X) * 3, 0.02, 1) * clamp2((X + 4.9) * 3, 0.02, 1));
            if (on && !hit[i] && X < HX) {
              const ok = Math.abs(q.h - R[i]) < 46;
              hit[i] = ok ? 1 : 2;
              if (ok) {
                got++;
                c.sound.pop(620 + got * 70, 0.16, 1.3);
                const y = yb(R[i]) + 0.02;
                rg.hit(X, y, HZ - 0.3, 2.4, "#ffe39a", 0.6);
                bu.fire(34, (k) => {
                  const a = k / 54 * 6.283;
                  return { p: [X + Math.cos(a) * 0.6, y + Math.sin(a) * 1.3, HZ + 0.3], v: [Math.cos(a) * 1.8 + 0.8, Math.sin(a) * 2.6, rnd() * 2], s: 0.05 + Math.random() * 0.08, l: 0.9, c: ["#ffd23f", "#7dffb8", "#ffffff"][k % 3], g: 1.2 };
                });
              } else c.sound.pop(190, 0.14, 0.7);
              c.refresh();
            }
            o.set(hit[i]);
          });
          if (on && (S.tr_ = (S.tr_ || 0) + f) > 0.07) {
            S.tr_ = 0;
            trail.unshift([x, Y]);
            if (trail.length > 44) trail.pop();
          }
          const gh = { ...q };
          for (let i = 0; i < 64; i++) {
            if (i < 44) {
              const w = trail[i];
              w && HX + w[0] - x > -4.7 ? tr.set(i, HX + w[0] - x, w[1] + 0.02, HZ - 0.1, 0.075 * (1 - i / 60), i % 2 ? "#ffb02e" : "#ffe08a", 0.85 * (1 - i / 44)) : tr.off(i);
            } else if (on) {
              for (let k = 0; k < 3; k++) fly(gh, 0.05);
              const u = i - 43;
              tr.set(i, HX + u * 0.138 + 0.25, yb(gh.h) + 0.02, HZ + 0.1, 0.052, "#ffffff", 0.85 * (1 - u / 22));
            } else tr.off(i);
          }
          tr.done();
          td.position.set(HX - 1.42, by_ + 1.25, 0.9);
          ad.position.set(HX - 1.1, by_ - 0.34, 0.9);
          td.say(`${Math.round(q.t)} °C`);
          ad.say(`${Math.round(q.h)} m`);
          if (on && hit.every(Boolean) && x > 4.2 + (NR - 1) * GAP + 1.3) {
            c.addRun({ k: "fly", n: got });
            c.win({ fly: 1, n: got });
          }
          if (p === "why4" && S.t > 5) c.go("ready");
          lk = mw(HX, yb(q.h) + 0.4);
        }
        if (S.k === "pipe") {
          r2 += (d2 / D1 * 0.82 - r2) * damp(5, f);
          const k = (0.82 / r2) ** 2, h0 = 2.7, dp = Math.min(2.55, drop(D1 / Math.sqrt(k)) / 9810 * 1), hs = [h0, h0 - dp * (k > 5 ? 0.62 : 0.62), h0];
          pipe.tick(f, t, r2, hs);
          vl[0].position.set(-2.9, 0.55, 0.9);
          vl[0].say("1 m/s");
          vl[1].position.set(0, 0.55, 0.9);
          vl[1].say(`${f1(faster(d2))} m/s`);
          if (p === "nar" && S.t > 6) c.go("order");
          if (p === "order") {
            time += f;
            if (d2 === plan[lvl]) {
              hold += f;
              if (hold > 1) {
                c.chord(true, 523 + lvl * 50);
                spray(0, 1.75, 1, 50, ["#8fe4ff", "#ffffff", "#ffd34d"], 3.4, 0.09, 0.9);
                rg.hit(0, 1.75, 1, 3.4, "#7fdcff", 0.8);
                c.go("okay");
              }
            } else hold = 0;
          }
          if (p === "okay" && S.t > 2.4) {
            if (lvl < 3) {
              lvl++;
              c.go("order");
            } else c.go("b6");
          }
        }
        if (S.k === "jet") {
          tilt += ((p === "tilt" ? 0.55 * Math.sin(Math.min(1, S.t * 0.35) * 1.5708) * (S.t > 5 ? 1 : 1) : 0) - tilt) * damp(3, f);
          jet.tick(Math.min(f, 0.03), t, tilt);
          if (p === "tilt" && S.t > 7) c.go("b7");
          lk = mw(jet.p.x, jet.p.y);
        }
        if (S.k === "honey") {
          if (p === "sink") hz += f * 0.13;
          hon.set(0, hz < 0 ? -1 : hz);
          hon.set(1, hz < 0 ? -1 : hz * 4);
          if (p === "sink" && S.t > 8.2) {
            const s = Math.round(time);
            c.addRun({ k: "pipe", n: s });
            c.win({ pipe: 1, s });
          }
        }
        stage.dim += (dim - stage.dim) * damp(3, f);
        return { look: p === "done" ? null : lk, wow: burn > 0.8 ? 0.3 : 0 };
      },
      over: (r) => r.ring ? "Now you know why bridges have gaps!" : r.fly ? r.n === NR ? "All eight rings! What a pilot!" : `${r.n} of 8 rings.` : `Four orders in ${r.s} seconds!`,
      after: (r) => r.ring ? [["Fly the balloon", "fly"], ["Narrow and wide", "pipe"]] : r.fly ? [["Fly again", "fly"], ["Narrow and wide", "pipe"]] : [["Four new orders", "pipe"], ["Fly the balloon", "fly"]],
      next: [["Fly the balloon", "Eight rings, one burner", "fly", "fly"], ["Narrow and wide", "Why water hurries", "pipe", "pipe"], ["Why does it rise?", "Fewer particles inside", "film"]],
      card: (r) => r.ring ? { big: "0.14 mm", n: 0.14, unit: "mm", label: "bigger, and it is stuck", say: S.a1 && S.a2 ? "You knew both answers." : "The hole grows as if it were made of metal.", bars: [["Ball, cold", 25], ["Ring", 25.05], ["Ball, hot", 25.14]].map(([a, v], i) => ({ name: a, v: (v - 24.9) * 100, text: `${v.toFixed(2)} mm`, fill: ["#8fb8d8", "#d9a441", "#ff6a3c"][i], main: i === 2 })), ask: ASK[0] } : r.fly ? { n: r.n, unit: "", label: "of 8 rings", say: ((b) => b && r.n >= b ? "The best flight in this class!" : `The best flight in this class: ${b} rings.`)(c.best("fly")), bars: [[0, "#8fd6f0"], [15, "#6fb6e8"], [30, "#ff9a5a"]].map(([a, h], i) => ({ name: `Outside ${a} °C`, v: needT(a), text: `${Math.round(needT(a))} °C`, fill: h, main: i === 1 })), ask: ASK[1] } : { n: r.s, unit: "s", label: "for four orders", say: S.a4 && S.a6 ? "You have a feeling for flow." : "Divide the widths, then square.", bars: [[5, "#8fd6f0"], [4, "#5fb0ff"], [3, "#2f7be0"], [2, "#1f4fb0"]].map(([a, h], i) => ({ name: `${a} cm`, v: faster(a), text: `× ${f1(faster(a))}`, fill: h, main: i === 3 })), ask: ASK[2] },
      stats: () => S.k === "ball" ? [["320 °C", "the flame gives"], ["25 mm", "ball, cold"], ["25.05 mm", "ring, cold"]] : S.k === "fly" ? [[`${got} / 8`, "rings"], [`${Math.round(needT(15))} °C`, "to float"], ["15 °C", "outside"]] : S.k === "pipe" ? [[`${D1} cm`, "wide"], [`${d2} cm`, "narrow"], [`× ${f1(faster(d2))}`, "faster"]] : S.k === "jet" ? [[`${Math.round(Math.abs(tilt) * 57.3)}°`, "tilted"], ["less", "pressure in the jet"], ["more", "pressure around it"]] : [["× 2", "width"], [S.phase === "b7" ? "?" : "× 4", "speed"], ["10 000 ×", "thicker than water"]],
      chartEmpty: "Every flight ends up here.",
      row: (r) => r.k === "fly" ? ["Balloon flight", `${r.n} / 8`, r.n * 12.5, "#ffd23f"] : r.k === "pipe" ? ["Narrow and wide", `${r.n} s`, 4e3 / Math.max(40, r.n), "#2f9fe8"] : ["Ball and ring", "✓", 100, "#ff6a3c"],
      leave() {
        c.sound.hiss?.(0, 900);
      },
      debug: { put: (k) => {
        const T_ = k === "fire" ? atFire() : atRing();
        if (T_.k === "fire") {
          mode = "fire";
          c.go("glow");
        } else if (S.phase === "t1") {
          mode = "fall";
          by = HB + 0.55;
          vy = 0;
          c.go("fall1");
        } else {
          mode = "sit";
          c.go("stuck");
        }
      }, cheat: () => {
        const i = hit.findIndex((z) => !z);
        if (i >= 0) {
          const d = R[i] - q.h;
          q.h += clamp2(d, -3, 3);
          q.v = 0;
          q.t = needT(15);
        }
      }, wide: () => {
        d2 = plan[lvl];
      }, info: () => [q, got, x] }
    };
  }
});
export {
  balloon_lab_default as default
};
