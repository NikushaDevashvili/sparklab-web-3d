// app/labs/fruit-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, calm as calm2, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";
import { mesh as mesh2, paint as paint2, box as box2 } from "../core/kit.js";
import { label as label2 } from "../core/rice.js";

// app/core/fruit.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, clearGlass, print, write, useRoomTexture, FONT } from "../core/kit.js";
import { label } from "../core/rice.js";
import { LUM, LAMP, ROOM } from "../core/stage.js";
import { FBM } from "../core/blaze.js";
import { METALS } from "./fruit-chem.js";
var M4 = new T.Matrix4();
var Q = new T.Quaternion();
var P = V();
var S3 = V();
var C = new T.Color();
var OUT = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
var SUNV = "vec3(-.876,.428,.169)";
var soft = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
var KINDS = { lemon: { name: "Lemon", flesh: "#ffdf3a", rind: "#ffcf1c", n: 9 }, orange: { name: "Orange", flesh: "#ff9a1f", rind: "#ff8412", n: 10 }, grape: { name: "Grapefruit", flesh: "#ff4d58", rind: "#ffae3d", n: 12 } };
var SX = 0.48;
var TOP = 1.62;
var LOW = false;
var lighter = (on) => {
  LOW = on;
};
var bar = (w, h, d, r) => LOW ? new T.BoxGeometry(w, h, d) : box(w, h, d, r);
var pores;
var poreMap = () => pores ||= (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle = "#999";
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const a = Math.random() * 256, b = Math.random() * 256, r = 2 + Math.random() * 3.5, g = x.createRadialGradient(a, b, 0, a, b, r);
    g.addColorStop(0, "rgba(20,20,20,.75)");
    g.addColorStop(1, "rgba(20,20,20,0)");
    x.fillStyle = g;
    x.fillRect(a - r, b - r, r * 2, r * 2);
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(4, 3);
  return t;
})();
function makeStrip(k) {
  const g = new T.Group(), F = METALS[k];
  const sk = metalSkin(F.col, F.col);
  sk.U.brush.value = 1;
  mesh(bar(0.38, 1.96, 0.07, 0.02), sk.m, 0, 0, 0, g);
  const t = print(160, 160, (c, w, h) => {
    c.fillStyle = "#132a4a";
    c.beginPath();
    c.roundRect(4, 4, w - 8, h - 8, 34);
    c.fill();
    c.fillStyle = "#fff";
    c.font = `800 92px ${FONT}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(k, w / 2, h / 2 + 6);
  }), l = new T.Mesh(new T.PlaneGeometry(0.37, 0.37), new T.MeshStandardMaterial({ map: t, roughness: 0.5, transparent: true }));
  l.position.set(0, 0.6, 0.045);
  g.add(l);
  g.userData = { mouth: 1, hit: [0.34, 2] };
  return g;
}
function makeFruit(kind) {
  const g = new T.Group(), b = new T.Group(), white = paint("#f4f1ea", { roughness: 0.25, clearcoat: 1 });
  mesh(turned([[0, 0.02], [0.62, 0.02, 0.05], [0.66, 0.1, 0.05], [0.4, 0.24, 0.1], [0.66, 0.52, 0.08], [0.6, 0.54], [0.34, 0.28, 0.1], [0, 0.26]], LOW ? 22 : 40), white, 0, 0, -0.12, g);
  b.position.y = 1.34;
  g.add(b);
  const rind = new T.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.35, bumpMap: poreMap(), bumpScale: 1.4 });
  mesh(new T.SphereGeometry(1, LOW ? 24 : 48, LOW ? 18 : 32, Math.PI, Math.PI), rind, 0, 0, 0, b);
  mesh(new T.TorusGeometry(0.972, 0.034, LOW ? 6 : 12, LOW ? 44 : 72), rind, 0, 0, 0, b);
  const U = { room: useRoomTexture(), lum: LUM, lampc: LAMP, time: { value: Math.random() * 9 }, on: { value: 0 }, n: { value: 9 }, flesh: { value: new T.Color() }, zest: { value: new T.Color() }, full: { value: new T.Vector2(0, 0) } };
  const d = new T.Mesh(new T.CircleGeometry(0.985, 72), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 p;varying vec3 w,nn,ax,ay;void main(){p=position.xy;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;nn=normalize(mat3(modelMatrix)*vec3(0.,0.,1.));ax=normalize(mat3(modelMatrix)*vec3(1.,0.,0.));ay=normalize(mat3(modelMatrix)*vec3(0.,1.,0.));gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `varying vec2 p;varying vec3 w,nn,ax,ay;uniform float time,on,n;uniform vec3 flesh,zest;uniform vec2 full;${ROOM}${FBM}
    float strip(float x){vec2 q=abs(vec2(p.x-x,p.y-.64))-vec2(.19,.98);return length(max(q,0.))+min(max(q.x,q.y),0.);}
    void main(){float r=length(p)/.985,a=atan(p.y,p.x)+.17,s=a/6.28318*n,f=fract(s)-.5,id=floor(s);id=mod(id,n);float dm=(.5-abs(f))*6.28318/n*r;float R1=.845+.02*h2(vec2(id,2.));float corner=(1.-smoothstep(0.,.11,dm))*.07;
      float pulp=smoothstep(.095,.15,r-corner*.6)*(1.-smoothstep(R1-.02,R1+.005,r+corner))*smoothstep(.010,.026,dm);
      float v=fb(vec2(a*7.+id*3.,r*2.6)),sac=fb(vec2(a*21.+v*1.2,r*3.1-abs(f)*2.+id*5.)),rid=smoothstep(.34,.66,sac);
      vec3 deep=flesh*mix(vec3(.80),flesh,.75),pc=mix(deep,mix(flesh,vec3(1.,.97,.85),.16),rid);vec3 pith=vec3(1.,.95,.82)*mix(vec3(1.),flesh,.12);vec3 c=mix(pith*(.86+.14*fb(p*18.)),pc,pulp);c=mix(c,zest,smoothstep(.945,.965,r));
      vec2 e=vec2(.02,0.);float h0=fb(p*11.),hx=fb((p+e)*11.)-h0,hy=fb((p+e.yx)*11.)-h0;vec3 N=normalize(nn-(ax*hx+ay*hy)*(2.2*pulp+.4));vec3 vw=normalize(w-cameraPosition);float sun=max(dot(N,${SUNV}),0.);
      float ao=1.;if(full.x>0.)ao*=mix(1.,.55+.45*smoothstep(-.02,.16,strip(-${SX.toFixed(2)})),full.x);if(full.y>0.)ao*=mix(1.,.55+.45*smoothstep(-.02,.16,strip(${SX.toFixed(2)})),full.y);
      vec3 o=c*lum*(.40+.42*sun+.16*max(nn.y+.4,0.))*ao+c*lampc*.22;o+=pc*lum*pulp*.30*smoothstep(.95,.1,r);
      float band=exp(-(p.y-.02)*(p.y-.02)*3.2)*smoothstep(.95,.15,abs(p.x)),st=fb(vec2(p.x*4.6-time*1.5,p.y*6.+.6*sin(p.x*5.))+3.*fb(p*3.+time*.2));o+=mix(flesh,vec3(1.,.95,.7),.25)*on*(pulp*.8+.2)*band*(.30+1.5*smoothstep(.50,.78,st));o+=flesh*on*.16*pulp;
      vec2 bq=vec2((p.x-${SX.toFixed(2)})*9.,p.y*9.-time*1.5),bi=floor(bq);float bh=h2(bi);vec2 bf=fract(bq)-.5-vec2(h2(bi+3.)-.5,h2(bi+7.)-.5)*.5;float bd=length(bf)/(.10+.16*h2(bi+5.)),near=smoothstep(.52,.22,abs(p.x-${SX.toFixed(2)}))*smoothstep(-.62,-.3,p.y)*smoothstep(.85,.6,r)*step(.14,abs(p.x-${SX.toFixed(2)}));if(bd<1.&&bh<.62*on){o=mix(o,o*.8+vec3(.55)*lum*smoothstep(.55,.95,bd)+lum*1.0*smoothstep(.35,.0,length(bf/(.10+.16*h2(bi+5.))-vec2(-.35,.35))),near*full.y);}
      vec3 Rf=reflect(vw,N);float fr=pow(1.-max(dot(-vw,N),0.),4.);o+=(panes(Rf,.10)*.35+roomAt(vec3(Rf.xy,-abs(Rf.z)-.01),2.)*(.02+.4*fr))*lum*(.3+.7*pulp);gl_FragColor=vec4(o,1.);${OUT}}` }));
  d.position.z = 0.012;
  b.add(d);
  const set = (k) => {
    const F = KINDS[k];
    rind.color.set(F.rind);
    U.flesh.value.set(F.flesh);
    U.zest.value.set(F.rind);
    U.n.value = F.n;
  };
  set(kind);
  const holds = [null, null];
  return { g, b, U, set, holds, put(i, k) {
    if (holds[i]) {
      b.remove(holds[i].g);
      holds[i] = null;
    }
    if (k) {
      const s = makeStrip(k);
      s.position.set(i ? SX : -SX, 0.64, 0.03);
      b.add(s);
      holds[i] = { g: s, k };
    }
    U.full.value.set(holds[0] ? 1 : 0, holds[1] ? 1 : 0);
  }, clip: (i) => V(i ? SX : -SX, TOP, 0.03) };
}
function makeWires(stage, max = 7) {
  const g = new T.Group();
  g.userData.fit = false;
  const L = Array.from({ length: max }, () => {
    const m = new T.Mesh(new T.BufferGeometry(), new T.MeshPhysicalMaterial({ roughness: 0.4, clearcoat: 0.6, color: "#e01f3a" }));
    m.castShadow = true;
    m.visible = false;
    m.frustumCulled = false;
    g.add(m);
    const c = [0, 1].map(() => {
      const q = new T.Group(), body = mesh(bar(0.2, 0.46, 0.2, 0.06), m.material, 0, 0.28, 0, q);
      void body;
      mesh(new T.CylinderGeometry(0.03, 0.055, 0.2, 8), new T.MeshStandardMaterial({ color: "#c3cad1", metalness: 0.9, roughness: 0.3 }), 0, 0, 0, q);
      q.visible = false;
      g.add(q);
      return q;
    });
    return { m, c, curve: null, len: 0 };
  });
  const N = 90, geo = new T.PlaneGeometry(2, 2), at = new T.InstancedBufferAttribute(new Float32Array(N * 2), 2);
  geo.setAttribute("inf", at);
  const E = new T.InstancedMesh(geo, new T.ShaderMaterial({ ...soft, uniforms: { lum: LUM }, vertexShader: "attribute vec2 inf;varying vec2 p,i;void main(){p=position.xy;i=inf;vec4 c=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);c.xyz+=vec3(position.xy*inf.x,.10);gl_Position=projectionMatrix*c;}", fragmentShader: `varying vec2 p,i;void main(){float r=length(p);if(r>1.)discard;float k=smoothstep(.36,.26,r),h=pow(1.-r,2.2);vec3 c=mix(vec3(.02,.30,1.),vec3(.85,.97,1.),smoothstep(.30,.05,length(p-vec2(-.05,.06))));vec3 o=c*k*1.3+vec3(.10,.50,1.)*h*.9;gl_FragColor=vec4(o,1.);${OUT}float a=max(k,h*.45)*i.y;gl_FragColor=vec4(gl_FragColor.rgb*i.y,a);}` }), N);
  E.frustumCulled = false;
  E.renderOrder = 9;
  g.add(E);
  let phase = 0;
  return {
    g,
    set(list) {
      L.forEach((q, i) => {
        const w = list[i];
        q.m.visible = !!w;
        for (const c of q.c) c.visible = false;
        q.curve = null;
        if (!w) return;
        q.still = w.still;
        q.m.material.color.set(w.col);
        q.curve = new T.CatmullRomCurve3(w.pts, false, "catmullrom", 0.45);
        q.len = q.curve.getLength();
        q.m.geometry.dispose();
        q.m.geometry = new T.TubeGeometry(q.curve, stage.quality > 1 ? 30 : 56, 0.048, stage.quality > 1 ? 5 : 8);
        (w.clips || []).forEach((k, j) => {
          if (!k) return;
          const c = q.c[j];
          c.visible = true;
          c.position.copy(j ? w.pts.at(-1) : w.pts[0]);
          c.position.y -= 0.3;
        });
      });
    },
    tick(dt, flow) {
      phase += dt * (0.5 + 1.5 * flow) * (flow > 0.01 ? 1 : 0) * (calm ? 0.35 : 1);
      let n = 0;
      const k = clamp(flow * 3, 0, 1);
      if (k > 0) for (const q of L) {
        if (!q.curve || q.still) continue;
        const m = Math.max(1, Math.round(q.len / 0.62));
        for (let i = 0; i < m && n < N; i++) {
          const u = (i + phase / 0.62 * 0.8) / m % 1;
          q.curve.getPointAt(u, P);
          E.setMatrixAt(n, M4.makeTranslation(P.x, P.y, P.z));
          at.setXY(n++, 0.21, k * clamp(Math.min(u, 1 - u) * q.len * 5, 0, 1));
        }
      }
      E.count = n;
      E.visible = n > 0;
      if (n) {
        E.instanceMatrix.needsUpdate = true;
        at.needsUpdate = true;
      }
    }
  };
}
var HALO = `varying vec2 p;uniform float k,time;uniform vec3 col;${FBM}void main(){float r=length(p),a=atan(p.y,p.x);float g=exp(-r*r*3.4)*.8+.35*exp(-r*r*14.);float ray=pow(fb(vec2(a*3.2+time*.05,time*.12)+4.),2.)*2.2*exp(-r*2.4)*smoothstep(.12,.4,r);float o=(g+ray)*k*smoothstep(1.,.72,r);gl_FragColor=vec4(mix(col,vec3(1.,.97,.86),exp(-r*r*16.))*o,o*.35);${OUT}}`;
function makeHalo(size, hex) {
  const U = { k: { value: 0 }, time: { value: 0 }, col: { value: new T.Color(hex) } }, m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ ...soft, uniforms: U, depthTest: false, vertexShader: "varying vec2 p;void main(){p=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*" + size.toFixed(2) + ";gl_Position=projectionMatrix*c;}", fragmentShader: HALO }));
  m.frustumCulled = false;
  m.renderOrder = 13;
  m.userData.fit = false;
  return { m, U };
}
function makeLed() {
  const g = new T.Group(), steel = new T.MeshStandardMaterial({ color: "#c3cad1", metalness: 0.92, roughness: 0.25 }), wood = paint("#8a5a32", { roughness: 0.5, clearcoat: 0.3 });
  mesh(turned([[0, 0.02], [1.05, 0.02, 0.06], [1.05, 0.34, 0.08], [0.7, 0.42, 0.05], [0, 0.42]], 48), wood, 0, 0, 0, g);
  for (const s of [-1, 1]) {
    mesh(new T.CylinderGeometry(0.1, 0.1, 0.22, 20), new T.MeshStandardMaterial({ color: "#d8a640", metalness: 0.9, roughness: 0.25 }), s * 0.72, 0.48, 0.3, g);
    mesh(box(0.07, 1.75, 0.07, 0.02), steel, s * 0.24, 1.1, 0, g);
  }
  const U = { room: useRoomTexture(), lum: LUM, on: { value: 0 }, time: { value: 0 } }, body = new T.Mesh(turned([[0, 0], [0.8, 0, 0.03], [0.8, 0.2, 0.03], [0.68, 0.22, 0.02], [0.68, 1.15, 0.1], [0.62, 1.45, 0.2], [0.4, 1.72, 0.2], [0, 1.83]], 56), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec3 o,w,n;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `varying vec3 o,w,n;uniform float on,time;${ROOM}
    float bx(vec2 q,vec2 c,vec2 s){vec2 d=abs(q-c)-s;return smoothstep(.02,-.02,max(d.x,d.y));}
    void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);float nv=max(dot(-v,N),0.),f=pow(1.-nv,2.6);vec3 rr=refract(v,N,.72);vec3 back=roomAt(vec3(-rr.x,rr.y,-abs(rr.z)-.01),1.6);vec3 tint=vec3(1.,.72,.08);vec3 c=back*tint*.55+tint*lum*(.13+.18*max(dot(N,${SUNV}),0.));
      vec2 q=vec2((o.x)/(.55+.45*nv),o.y);float an=bx(q,vec2(.20,.48),vec2(.17,.30))+bx(q,vec2(.20,.25),vec2(.08,.3)),po=bx(q,vec2(-.24,.42),vec2(.07,.42));c=mix(c,vec3(.34,.27,.12)*lum,clamp(an+po,0.,1.)*.75*smoothstep(.1,.5,nv));
      vec2 ch=q-vec2(.18,.84);float d=length(ch*vec2(1.,1.15));c+=on*(vec3(1.,.93,.55)*1.9*exp(-d*d*30.)+vec3(1.,.66,.07)*.80*exp(-d*d*2.8)+vec3(1.,.55,.03)*.34*(.4+f));
      vec3 R=reflect(v,N);c+=panes(R,.04)*lum*(.8+.4*f)+roomAt(R,2.)*f*.45;gl_FragColor=vec4(c,1.);${OUT}}` }));
  body.position.y = 1.55;
  body.castShadow = true;
  g.add(body);
  const halo = makeHalo(3.6, "#ffc02e");
  halo.m.position.set(0.1, 2.45, 0.3);
  g.add(halo.m);
  return { g, U, halo, minus: V(0.72, 0.62, 0.3), plus: V(-0.72, 0.62, 0.3), eye: V(-0.1, 2.45, 0), tick(dt) {
    U.time.value += dt;
    halo.U.time.value += dt;
    halo.U.k.value = Math.min(1, U.on.value) * 0.62;
    halo.m.visible = U.on.value > 0.01;
  } };
}
function makeMeter() {
  const g = new T.Group();
  mesh(box(1.9, 2.75, 0.46, 0.18), paint("#f2b705", { roughness: 0.4, clearcoat: 0.6 }), 0, 1.44, 0, g);
  mesh(box(1.64, 2.5, 0.1, 0.12), paint("#20262e", { roughness: 0.5 }), 0, 1.44, 0.21, g);
  let v = 0, now = "";
  const c = document.createElement("canvas");
  c.width = 460;
  c.height = 260;
  const x = c.getContext("2d"), t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const s = new T.Mesh(new T.PlaneGeometry(1.46, 0.825), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
  s.position.set(0, 2.14, 0.275);
  g.add(s);
  const knob = mesh(new T.CylinderGeometry(0.4, 0.44, 0.16, 40).rotateX(Math.PI / 2), paint("#3a434e", { roughness: 0.4 }), 0, 1.02, 0.3, g);
  mesh(box(0.09, 0.6, 0.1, 0.03), paint("#f4f6f8"), 0, 1.02, 0.4, g).rotation.z = -0.7;
  void knob;
  for (const [a, h] of [[-0.5, "#1b2430"], [0.5, "#d11f33"]]) mesh(new T.CylinderGeometry(0.09, 0.09, 0.1, 20).rotateX(Math.PI / 2), paint(h, { roughness: 0.35 }), a, 0.36, 0.28, g);
  const draw = (str) => {
    if (str === now) return;
    now = str;
    const q = x.createLinearGradient(0, 0, 0, 260);
    q.addColorStop(0, "#d9ecc7");
    q.addColorStop(1, "#b9d3a4");
    x.fillStyle = q;
    x.fillRect(0, 0, 460, 260);
    x.fillStyle = "#12301c";
    x.textBaseline = "middle";
    x.textAlign = "right";
    x.font = `800 176px ${FONT}`;
    x.fillText(str, 350, 142);
    x.textAlign = "left";
    x.font = `800 84px ${FONT}`;
    x.fillText("V", 372, 176);
    t.needsUpdate = true;
  };
  draw("0.0");
  return { g, minus: V(-0.5, 0.36, 0.32), plus: V(0.5, 0.36, 0.32), tick(dt, want) {
    v += (want - v) * damp(6, dt);
    if (Math.abs(v - want) < 0.02) v = want;
    const a = Math.abs(v) < 0.05 ? "0.0" : (v < 0 ? "−" : "") + Math.abs(v).toFixed(1);
    draw(a);
  } };
}
function makeStall(W, HT, shelf) {
  const g = new T.Group(), wood = paint("#9a6436", { roughness: 0.5, clearcoat: 0.3 });
  for (const s of [-1, 1]) mesh(bar(0.2, HT, 0.2, 0.05), wood, s * (W / 2 - 0.15), HT / 2, 0, g);
  mesh(box(W, 0.16, 0.16, 0.04), wood, 0, HT - 0.1, 0, g);
  const n = Math.round(W / 0.62) | 1, tex = print(1024, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const a = i * w / n, b = w / n;
      c.fillStyle = i % 2 ? "#fffaf0" : "#f5b81c";
      c.fillRect(a, 0, b + 1, h - b * 0.5 * (h / 256) - 60);
      c.beginPath();
      c.ellipse(a + b / 2, h - 90, b / 2, 78, 0, 0, Math.PI);
      c.fill();
      c.fillRect(a, h - 130, b + 1, 42);
    }
  });
  const top = mesh(new T.PlaneGeometry(W + 0.5, 1.5), new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.4, roughness: 0.8, side: T.DoubleSide }), 0, HT + 0.1, 0.55, g);
  top.rotation.x = -0.95;
  if (shelf) {
    mesh(box(W - 0.1, 0.18, 1.9, 0.05), wood, 0, shelf - 0.09, 0, g);
  }
  return g;
}
var LCOL = ["#ff5a4f", "#ff9233", "#ffc832", "#8fd14a", "#37b98a", "#2fb8e0", "#4a86f0", "#9a63e8", "#f062ad", "#ff5a4f"];
function makeChain(W, n = 10, big = 1) {
  const g = new T.Group(), sag = (x) => -0.55 * (1 - (2 * x / W) ** 2), pts = [];
  for (let i = 0; i <= 30; i++) {
    const x = (i / 30 - 0.5) * W;
    pts.push(V(x, sag(x), 0));
  }
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.022, 6), paint("#3a2c20"), 0, 0, 0, g).userData.fit = false;
  const geo = turned([[0, -0.62], [0.12, -0.62], [0.13, -0.57], [0.22, -0.52, 0.05], [0.34, -0.32, 0.16], [0.22, -0.12, 0.05], [0.13, -0.07], [0.12, -0.02], [0, -0.02]], LOW ? 10 : 28), on = new T.InstancedBufferAttribute(new Float32Array(n), 1), hue = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  LCOL.slice(0, n).forEach((h, i) => {
    C.set(h);
    hue.setXYZ(i, C.r, C.g, C.b);
  });
  geo.setAttribute("on", on);
  geo.setAttribute("hue", hue);
  const at = [...Array(n)].map((_, i) => {
    const x = ((i + 0.5) / n - 0.5) * W * 0.97;
    return V(x, sag(x), 0);
  });
  const L = new T.InstancedMesh(geo, new T.ShaderMaterial({ uniforms: { lum: LUM }, vertexShader: "attribute float on;attribute vec3 hue;varying vec3 n,c,o;varying float k;void main(){o=position;k=on;c=hue;n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}", fragmentShader: `uniform vec3 lum;varying vec3 n,c,o;varying float k;void main(){vec3 N=normalize(n);float rib=.82+.18*smoothstep(.0,.5,abs(fract(o.y*18.)-.5)*2.);float cap=step(-.10,o.y)+step(o.y,-.54);vec3 a=c*lum*(.30+.55*max(dot(N,${SUNV}),0.)+.12*N.z)*rib;a+=k*(c*1.5+mix(c,vec3(1.,.93,.7),.75)*1.7*exp(-pow((o.y+.34)*4.5,2.))*pow(max(N.z,0.),1.4))*rib;a=mix(a,vec3(.16,.11,.07)*lum,clamp(cap,0.,1.)*.85);gl_FragColor=vec4(a,1.);${OUT}}` }), n);
  L.frustumCulled = false;
  L.userData.fit = false;
  g.add(L);
  const hg = new T.PlaneGeometry(2, 2);
  hg.setAttribute("on", on);
  hg.setAttribute("hue", hue);
  const H = new T.InstancedMesh(hg, new T.ShaderMaterial({ ...soft, depthTest: false, vertexShader: "attribute float on;attribute vec3 hue;varying vec2 p;varying float k;varying vec3 c;void main(){p=position.xy;k=on;c=hue;vec4 q=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,-.34,0.,1.);q.xy+=position.xy*1.15;gl_Position=projectionMatrix*q;}", fragmentShader: `varying vec2 p;varying float k;varying vec3 c;void main(){float r=length(p);float o=(exp(-r*r*4.2)*.75)*k*smoothstep(1.,.7,r);gl_FragColor=vec4(c*o,1.);${OUT}gl_FragColor.a=o*.18;}` }), n);
  H.frustumCulled = false;
  H.renderOrder = 13;
  H.userData.fit = false;
  g.add(H);
  let t = 0;
  const want = Array(n).fill(0);
  return { g, want, at, tick(dt) {
    t += dt;
    at.forEach((p, i) => {
      on.array[i] += (want[i] - on.array[i]) * damp(want[i] ? 9 : 5, dt);
      Q.setFromAxisAngle(FZ, calm ? 0 : Math.sin(t * 1.1 + i * 0.9) * 0.05);
      M4.compose(p, Q, S3.setScalar(big * (1 + 0.1 * on.array[i])));
      L.setMatrixAt(i, M4);
      H.setMatrixAt(i, M4);
    });
    on.needsUpdate = L.instanceMatrix.needsUpdate = H.instanceMatrix.needsUpdate = true;
  } };
}
var FZ = V(0, 0, 1);
var metalSkin = (a, b) => {
  const U = { room: useRoomTexture(), lum: LUM, lampc: LAMP, coat: { value: 0 }, A: { value: new T.Color(a) }, B: { value: new T.Color(b) }, wet: { value: 0 }, shine: { value: 0 }, brush: { value: 0 } };
  return { U, m: new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec3 o,w,n;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `varying vec3 o,w,n;uniform float coat,wet,shine,brush;uniform vec3 A,B;${ROOM}${FBM}
    void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);float g=fb(o.xy*4.)*.55+.45*fb(o.xy*13.+7.);float e=smoothstep(g-.06,g+.05,coat*1.12),line=exp(-pow((coat*1.12-g)*16.,2.))*step(.01,coat)*step(coat,.985);vec3 t=mix(A,B,e);float rough=0.;N=normalize(N+(vec3(h2(o.xy*60.),h2(o.yx*57.),h2(o.xy*51.+3.))-.5)*rough);float br=fb(vec2(o.x*46.,o.y*1.3+3.));N=normalize(N+brush*vec3(o.x*1.5+(br-.5)*.22,o.y*.34-.1,0.));vec3 R=reflect(v,N);float f=pow(1.-max(dot(-v,N),0.),4.);t*=1.+brush*(br-.5)*.35;vec3 c=t*roomAt(vec3(R.xy,-abs(R.z)-.01),1.4)*(1.05+.6*f)+t*lum*(.20+.62*max(dot(N,${SUNV}),0.))+panes(R,.07)*lum*t*1.5+t*lampc*.12;c+=vec3(1.,.55,.22)*line*1.1;c+=vec3(1.,.60,.30)*shine*.45*pow(max(dot(R,normalize(vec3(.2,.5,.9))),0.),9.);gl_FragColor=vec4(c,1.);${OUT}}` }) };
};
function makeKey() {
  const s = new T.Shape();
  s.absarc(0, 1.15, 0.46, 0, Math.PI * 2);
  const h = new T.Path();
  h.absarc(0, 1.15, 0.25, 0, Math.PI * 2, true);
  s.holes.push(h);
  const b = new T.Shape();
  b.moveTo(-0.1, 0.75);
  b.lineTo(-0.1, -1.05);
  b.lineTo(0.1, -1.05);
  b.lineTo(0.1, -0.98);
  b.lineTo(0.44, -0.98);
  b.lineTo(0.44, -0.78);
  b.lineTo(0.3, -0.78);
  b.lineTo(0.3, -0.64);
  b.lineTo(0.46, -0.64);
  b.lineTo(0.46, -0.44);
  b.lineTo(0.1, -0.44);
  b.lineTo(0.1, 0.75);
  const o = { depth: 0.1, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 3, curveSegments: 28 }, k = metalSkin("#c9cfd6", "#d9622a"), g = new T.Group();
  for (const q of [s, b]) mesh(new T.ExtrudeGeometry(q, o).translate(0, 0, -0.05), k.m, 0, 0, 0, g);
  return { g, U: k.U };
}
function makeBath(stage) {
  const g = new T.Group(), R = 1.42, H = 3, low = stage.quality > 1, glass = new T.Mesh(turned([[0, 0.02], [R + 0.05, 0.02, 0.14], [R + 0.05, H], [R + 0.11, H + 0.05], [R + 0.04, H + 0.06], [R - 0.02, H - 0.02], [R - 0.02, 0.14, 0.1], [0, 0.1]], low ? 44 : 64), clearGlass());
  glass.renderOrder = 20;
  glass.material.fragmentShader = glass.material.fragmentShader.replace("panes(r,.035)*lum*(.55+.6*f)", "panes(r,.035)*lum*(.28+.3*f)");
  g.add(glass);
  const U = { lum: LUM, time: { value: 0 }, on: { value: 0 }, room: useRoomTexture() }, wall = (side, o) => {
    const m = new T.Mesh(new T.CylinderGeometry(R - 0.04, R - 0.04, 2.45, 56, 1, false), new T.ShaderMaterial({ uniforms: U, side, transparent: true, depthWrite: false, vertexShader: "varying vec3 o,w,n;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `varying vec3 o,w,n;uniform float time,on;${ROOM}${FBM}void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);float f=abs(dot(v,N));float ca=pow(fb(vec2(o.x*2.4+time*.12,o.y*1.6-time*.18)+2.*fb(vec2(o.y*2.,o.x*2.+time*.2))),3.);vec3 c=vec3(.012,.17,.78)*lum*(.45+.45*f)+vec3(.10,.50,1.)*lum*ca*.9+vec3(.02,.25,1.)*on*.16;if(abs(N.y)>.5)c=N.y>0.?vec3(.05,.33,.90)*lum*.8+roomAt(reflect(v,N),1.5)*.22:vec3(.01,.12,.55)*lum;gl_FragColor=vec4(c,1.);${OUT}gl_FragColor.a=${o};}` }));
    m.position.y = 1.36;
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  wall(T.BackSide, ".90").renderOrder = 1;
  wall(T.FrontSide, ".34").renderOrder = 6;
  const brass = new T.MeshStandardMaterial({ color: "#d8a640", metalness: 0.9, roughness: 0.25 }), rods = [-1, 1].map((s) => {
    mesh(new T.CylinderGeometry(0.05, 0.05, 3.3, 14).rotateX(Math.PI / 2), brass, s * 0.68, H + 0.1, 0, g);
    return s;
  });
  void rods;
  const st = metalSkin("#ee7f3e", "#f59a5e"), strip = mesh(box(0.62, 2.7, 0.09, 0.02), st.m, 0.68, 1.75, 0, g), key = makeKey(), hook = new T.Group();
  g.add(hook);
  hook.add(key.g);
  mesh(new T.CylinderGeometry(0.018, 0.018, 1, 8), brass, 0, 1.92, 0, hook);
  hook.position.set(-0.68, 1.62, 0);
  const N = low ? 40 : 60, geo = new T.PlaneGeometry(2, 2), at = new T.InstancedBufferAttribute(new Float32Array(N * 2), 2);
  geo.setAttribute("inf", at);
  const I = new T.InstancedMesh(geo, new T.ShaderMaterial({ ...soft, vertexShader: "attribute vec2 inf;varying vec2 p,i;void main(){p=position.xy;i=inf;vec4 c=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);c.xyz+=vec3(position.xy*.15,.05);gl_Position=projectionMatrix*c;}", fragmentShader: `varying vec2 p,i;void main(){float r=length(p);if(r>1.)discard;float k=smoothstep(.52,.40,r),h=pow(1.-r,2.);vec3 c=mix(vec3(.35,.80,1.),vec3(1.,.50,.18),i.x);vec3 o=(c*k*1.2+c*h*.7+vec3(1.)*smoothstep(.22,.0,length(p-vec2(-.15,.17)))*.7);gl_FragColor=vec4(o,1.);${OUT}gl_FragColor=vec4(gl_FragColor.rgb*i.y,max(k,h*.5)*i.y);}` }), N);
  I.frustumCulled = false;
  I.renderOrder = 8;
  I.userData.fit = false;
  g.add(I);
  const L = Array.from({ length: N }, (_, i) => ({ u: i / N, y: Math.random(), z: Math.random() - 0.5, s: 0.7 + Math.random() * 0.6 }));
  let t = 0;
  return { g, hook, key, strip, U, H, side: 0, place(right) {
    this.side = right ? 1 : 0;
    hook.position.set(right ? 0.68 : -0.68, 1.62, 0);
    strip.position.x = right ? -0.68 : 0.68;
  }, tick(dt, run) {
    t += dt;
    U.time.value += dt * (1 + run * 2);
    U.on.value += (run - U.on.value) * damp(4, dt);
    const k = U.on.value;
    let n = 0;
    if (k > 0.02) for (const q of L) {
      q.u += dt * 0.34 * q.s * (calm ? 0.4 : 1);
      if (q.u > 1) {
        q.u -= 1;
        q.y = Math.random();
        q.z = Math.random() - 0.5;
      }
      const x = mix(0.42, -0.48, q.u) + Math.sin(t * 3 + q.y * 20) * 0.03;
      I.setMatrixAt(n, M4.makeTranslation(x, 0.55 + q.y * 1.75 + Math.sin(t * 2 + q.z * 9) * 0.05, q.z * 0.9 + 0.25));
      at.setXY(n++, clamp((q.u - 0.82) * 8, 0, 1), k * clamp(q.u * 8, 0, 1) * clamp((1 - q.u) * 9, 0, 1));
    }
    I.count = n;
    I.visible = n > 0;
    if (n) {
      I.instanceMatrix.needsUpdate = true;
      at.needsUpdate = true;
    }
  } };
}
function makeClock() {
  const g = new T.Group();
  mesh(new T.CylinderGeometry(0.78, 0.78, 0.14, 48).rotateX(Math.PI / 2), paint("#132a4a", { roughness: 0.3, clearcoat: 0.8 }), 0, 0, 0, g);
  const f = new T.Mesh(new T.CircleGeometry(0.68, 48), new T.MeshStandardMaterial({ roughness: 0.5, map: print(300, 300, (c, w) => {
    c.fillStyle = "#fffaf0";
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.2832;
      c.strokeStyle = "#132a4a";
      c.lineWidth = i % 3 ? 7 : 14;
      c.beginPath();
      c.moveTo(150 + Math.sin(a) * 134, 150 - Math.cos(a) * 134);
      c.lineTo(150 + Math.sin(a) * (i % 3 ? 118 : 106), 150 - Math.cos(a) * (i % 3 ? 118 : 106));
      c.stroke();
    }
  }) }));
  f.position.z = 0.075;
  g.add(f);
  mesh(new T.CylinderGeometry(0.07, 0.07, 1.6, 14), paint("#d8a640", { metalness: 0.8, roughness: 0.3 }), 0, -1.5, -0.02, g);
  mesh(turned([[0, 0], [0.62, 0, 0.04], [0.62, 0.12, 0.05], [0.1, 0.2], [0, 0.2]], 36), paint("#8a5a32", { roughness: 0.5, clearcoat: 0.3 }), 0, -2.35, 0, g);
  const hand = (l, w, c) => {
    const q = new T.Group();
    mesh(box(w, l, 0.03, 0.01), paint(c), 0, l / 2 - 0.06, 0, q);
    q.position.z = 0.1;
    g.add(q);
    return q;
  }, h = hand(0.42, 0.08, "#132a4a"), m = hand(0.6, 0.05, "#d8222c");
  return { g, set(hours) {
    h.rotation.z = -hours / 12 * 6.2832;
    m.rotation.z = -(hours % 1) * 6.2832;
  } };
}
function createFruitFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.9;
  s.add(stage.makeSky([0.24, 0.18, 0.08], 5));
  const sun = new T.DirectionalLight("#fff4de", 2.6);
  sun.position.set(-4, 8, 9);
  s.add(sun);
  const root = new T.Group();
  s.add(root);
  const N = 300, ball = new T.InstancedMesh(new T.SphereGeometry(1, 18, 12), new T.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.6 }), N);
  ball.frustumCulled = false;
  for (let i = 0; i < N; i++) ball.setColorAt(i, C.set("#fff"));
  root.add(ball);
  const L = [...Array(4)].map(() => {
    const l = label(0.95, 640, 62);
    l.base = l.scale.clone();
    l.visible = false;
    s.add(l);
    return l;
  }), fade = (v, d) => ease(clamp(v / d, 0, 1)), sd = (i) => {
    const v = Math.sin(i * 127.1) * 43758.5;
    return v - Math.floor(v);
  }, wire = mesh(new T.BufferGeometry(), paint("#d11f33", { roughness: 0.4 }), 0, 0, 0, root), glow = makeHalo(1.25, "#ffc02e"), lem = [0, 1, 2].map(() => {
    const f = makeFruit("lemon");
    f.put(0, "Zn");
    f.put(1, "Cu");
    root.add(f.g);
    return f;
  });
  root.add(glow.m);
  let mt = 0, spots = [], wk = null, cur = null;
  const ZN = "#9fb0c0", CU = "#d9783f", EL = "#2f7bff", HY = "#ffc93d", RED = "#e8392f";
  return {
    get at() {
      return mt;
    },
    set at(v) {
      mt = v;
    },
    end: film2.end,
    camera: cam,
    tip: "Press a ball to see what it is.",
    pick(x, y, px) {
      let best = null, d0 = 70;
      const v = V();
      for (const [n, a, b, c] of spots) {
        const q = px(v.set(a, b, c).add(root.position)), d = Math.hypot(q[0] - x, q[1] - y);
        if (d < d0) {
          d0 = d;
          best = { name: n, x: q[0], y: q[1] };
        }
      }
      return best;
    },
    tick(dt, t, hold) {
      if (!hold) mt += dt;
      if (calm) t *= 0.3;
      const tall = stage.vw / stage.vh < 0.85;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const Dz = 4.8 / Math.tan(Math.PI / 12) * Math.max(1, (tall ? 1.02 : 1.5) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0, Dz);
      cam.lookAt(0, 0, 0);
      root.position.y = 0.5;
      const [a1, a2, a3, a4, a5] = film2.at;
      let n = 0;
      spots = [];
      for (const l of L) l.visible = false;
      wire.visible = glow.m.visible = false;
      for (const f of lem) f.g.visible = false;
      glow.U.time.value = t;
      const say = (i, w, x, y, on = true) => {
        const l = L[i];
        l.visible = on;
        if (!on) return;
        l.say(...Array.isArray(w) ? w : [w]);
        l.scale.copy(l.base).multiplyScalar(tall ? 0.85 : 0.78);
        l.position.set(x, y + 0.5, 1.6);
      }, put = (x, y, z, r, c, name) => {
        if (n >= N || r <= 1e-3) return;
        ball.setMatrixAt(n, M4.compose(P.set(x, y, z), Q.identity(), S3.setScalar(r)));
        ball.setColorAt(n++, C.set(c));
        if (name && r > 0.05) spots.push([name, x, y, z]);
      };
      const X = tall ? 1.75 : 3.3, block = (x, c, name, gone = 0) => {
        for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) {
          const id = j * 3 + i;
          if (id < gone) continue;
          put(x + (i - 1) * 0.62, -1.5 + j * 0.62, 0, 0.33, c, name);
        }
      }, el = (x, y, k = 1, z = 0.42) => put(x, y, z, 0.14 * k, EL, "Electron");
      if (mt < a1) {
        block(-X, ZN, "Zinc");
        block(X, CU, "Copper");
        for (let i = 0; i < 10; i++) {
          const w = i * 1.7;
          el(-X + (i % 4 - 1.5) * 0.5 + Math.sin(t * 3 + w) * 0.16, -1.3 + i % 5 * 0.6 + Math.cos(t * 2.6 + w) * 0.16, fade(mt - 1 - i * 0.1, 0.4));
          el(X + (i % 4 - 1.5) * 0.5 + Math.sin(t * 1.2 + w) * 0.03, -1.3 + i % 5 * 0.6 + Math.cos(t * 1.1 + w) * 0.03, fade(mt - 1 - i * 0.1, 0.4));
        }
        say(0, ["Zinc", "lets electrons go easily"], -X, -2.9);
        say(1, ["Copper", "holds them tight"], X, -2.9);
      } else if (mt < a4) {
        const two = mt >= a2, three = mt >= a3, u = mt - (three ? a3 : two ? a2 : a1), left = two ? 4 : Math.floor(clamp((u - 1) / 1.4, 0, 4));
        block(-X, ZN, "Zinc");
        block(X, CU, "Copper");
        for (let i = 0; i < (tall ? 26 : 44); i++) {
          const x = (sd(i) - 0.5) * (X * 2 - 2.4) + Math.sin(t * 0.5 + i) * 0.1, y = -1.7 + sd(i + 60) * 2.7 + Math.cos(t * 0.6 + i) * 0.08;
          if (i % 3) put(x, y, -0.7, 0.13, "#8fc4ee", "Water");
          else put(x, y, -0.3, 0.16, HY, "Hydrogen ion");
        }
        for (let i = 0; i < 4; i++) {
          const k = two ? 1 : ease(clamp((u - 1 - i * 1.4) / 1.6, 0, 1));
          if (k > 0) put(mix(-X + 0.62, -X + 1.35 + sd(i) * 0.9, k), mix(-1.2 + i * 0.62, -1.3 + i * 0.72, k), 0.3, 0.3, "#c7d6e4", "Zinc ion");
          if (!two && k > 0) for (const d of [-1, 1]) el(-X + 0.1 + d * 0.22, -1.2 + i * 0.62 + Math.sin(t * 4 + d) * 0.05, k);
        }
        const key = tall + "";
        if (two) {
          if (wk !== key) {
            wk = key;
            const a = tall ? 2.5 : 1.75, b = tall ? 3.05 : 2.1;
            cur = new T.CatmullRomCurve3([V(-X, 1.2, 0), V(-X, a, 0), V(-X * 0.45, b - 0.05, 0), V(0, b, 0), V(X * 0.45, b - 0.05, 0), V(X, a, 0), V(X, 1.2, 0)]);
            wire.geometry.dispose();
            wire.geometry = new T.TubeGeometry(cur, 60, 0.06, 8);
          }
          wire.visible = true;
          const k = two && !three ? fade(u - 0.6, 1) : 1;
          for (let i = 0; i < 12; i++) {
            const p = cur.getPointAt((i / 12 + t * 0.06) % 1);
            el(p.x, p.y, 1.15 * k, 0.16);
          }
          glow.m.visible = true;
          const pk = tall ? 3.05 : 2.1;
          glow.m.position.set(0, pk, 0.3);
          glow.U.k.value = k * 1.1;
          put(0, pk, 0.05, 0.3, "#ffd34d", "Lamp");
        }
        if (three) for (let i = 0; i < 5; i++) {
          const c = (t * 0.32 + i / 5) % 1, y0 = -1.3 + i * 0.55, x0 = X - 1.15;
          if (c < 0.4) {
            const e = ease(c / 0.4);
            put(mix(x0 - 0.8, x0, e), y0 + 0.15, 0.4, 0.17, HY, "Hydrogen ion");
            put(mix(x0 - 0.8, x0, e), y0 - 0.15, 0.4, 0.17, HY, "Hydrogen ion");
            el(mix(X - 0.6, x0 + 0.1, e), y0 + 0.02, 1, 0.6);
          } else {
            const e = (c - 0.4) / 0.6, y = mix(y0, 2.1, e * e);
            put(x0 - 0.13, y, 0.4, 0.2, "#ffffff", "Hydrogen gas");
            put(x0 + 0.13, y, 0.4, 0.2, "#ffffff", "Hydrogen gas");
          }
        }
        say(0, three ? ["At the copper", "hydrogen gas bubbles away"] : two ? ["Through the wire", "the electrons run to the copper"] : ["Zinc goes into the juice", "its electrons stay behind"], 0, -3.1);
      } else if (mt < a5) {
        const u = mt - a4, dx = tall ? 1.55 : 2.6;
        for (let i = 0; i < 3; i++) {
          const x = (i - 1) * dx, h = (i + 1) * (tall ? 1.05 : 0.8), k = fade(u - 0.5 - i * 1.1, 0.8), y = -1.9 + h * k;
          const fr = lem[i], sc = tall ? 0.62 : 0.8;
          fr.g.visible = true;
          fr.g.scale.setScalar(sc);
          fr.g.position.set(x, y - 1.34 * sc - 0.35, 0);
          fr.U.on.value = 0.7 * k;
          fr.U.time.value = t;
          for (let j = 0; j < 3; j++) {
            const c = (t * 0.5 + j / 3) % 1;
            el(x - dx * 0.5 + c * dx * 0.5, y - 1.05 * k * (1 - ease(c)) + 0.85 + Math.sin(c * 3.14) * 0.5, k, 0.5);
          }
        }
        say(0, "1.0 V", -dx, -3.2, u > 1.2);
        say(1, "2.0 V", 0, -3.2, u > 2.3);
        say(2, "3.0 V", dx, -3.2, u > 3.4);
      } else {
        const u = mt - a5;
        block(X, CU, "Copper");
        for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) put(-X + (i - 1) * 0.62, -1.5 + j * 0.62, 0, 0.33, "#cfd6dc", "Key");
        for (let i = 0; i < 9; i++) {
          const c = clamp((u - 0.6 - i * 0.55) / 2.2, 0, 1), e = ease(c), y = -1.6 + i % 5 * 0.64 + (i > 4 ? 0.3 : 0);
          put(mix(X - 0.9, -X + 1.2, e), y + Math.sin(c * 6) * 0.12, 0.2, 0.31, c > 0.97 ? CU : "#4aa3ff", c > 0.97 ? "Copper" : "Copper ion");
          if (c > 0.75 && c < 0.99) for (const d of [-1, 1]) el(-X + 0.75, y + d * 0.16, 1, 0.6);
        }
        say(0, "Key", -X, -2.9);
        say(1, "Copper", X, -2.9);
      }
      for (let i = n; i < N; i++) ball.setMatrixAt(i, M4.makeScale(0, 0, 0));
      ball.instanceMatrix.needsUpdate = ball.instanceColor.needsUpdate = true;
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/fruit-lab.js
import { METALS as METALS2, volts, total, solve, newBox, LED, coated } from "./fruit-chem.js";
import { sound } from "../core/sound.js";
var film = { create: createFruitFilm, at: [7, 15, 23, 31, 38], end: 46, captions: [[0, "Metals are full of electrons. Zinc lets them go easily, copper holds them tight."], [7, "In the sour juice, zinc atoms leave the metal as ions. Their electrons stay behind in the zinc."], [15, "Now connect a wire. The electrons run through it to the copper, and light the lamp on the way."], [23, "At the copper, hydrogen ions from the juice take the electrons and become hydrogen gas."], [31, "Lemons in a row push one after the other. Their volts add up."], [38, "It also works backwards: electricity pulls copper ions onto a key and gives them electrons. That is electrolysis."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>Two different metals in a sour juice push electrons through a wire, because one metal lets go of its electrons more easily than the other.</p></div>
<div><h3>How the rounds work</h3><p><b>Lemon light:</b> zinc and copper go into a lemon, then more lemons join until the lamp lights up.</p><p><b>Ten lanterns:</b> six metal strips, three fruits. Which strip goes where? The better the mix, the more lanterns light. Every round has a new box of metals.</p><p><b>The copper key:</b> three lemons work through the night and coat a key with copper. Which end must the key hang on?</p></div>
<div><h3>Three things to try</h3><ul><li><b>Read the small numbers.</b> After each test every fruit shows its own volts. Which pairs are strong, which are weak?</li><li><b>Turn a pair round.</b> One fruit then pushes the wrong way and its volts are taken away.</li><li><b>Work it out.</b> About 0.56 mA for ten hours is 20 coulombs. How much copper is that? (6.6 mg)</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Does the electricity come from the lemon or from the metals?</li><li>What happens with two strips of the same metal?</li><li>Why is copper always a good plus side?</li><li>Where does the copper on the key come from?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Never eat the fruit afterwards: metal has dissolved in it. Use a yellow or red light-emitting diode, three or four lemons, and look at it in a dark room, because the glow is faint. Magnesium burns, so keep it away from flames. Copper sulfate harms eyes and water life: goggles, and collect the leftovers. Flinn Scientific has <a href="https://www.flinnsci.com/api/library/Download/8996b245e06e424abeed104986357373">a lemon battery lesson with measured volts</a>, and the Royal Society of Chemistry describes <a href="https://edu.rsc.org/resources/electrolysis-of-copper-ii-sulfate-solution/476.article">the copper bath</a>.</p></div>
<div><h3>Where it fits</h3><p>Middle school: electricity and changes of energy. High school: redox reactions, batteries and electrolysis (AP Chemistry 9.8 and 9.11). In Georgia: grade 11, galvanic cells and electrolysis.</p></div>
<div><h3>What is real and what is simplified</h3><p>The volts are real measurements in a lemon, not numbers from a table of standard potentials. Aluminium does less than expected, because a thin skin of oxide protects it. A real meter may differ by 0.2 volts, and orange and grapefruit give a little less than lemon. Fruits, lamp and electrons are drawn much larger than life, and the lamp much brighter. The lanterns are a display for the meter: three fruits could not light ten lamps. The key is plated with nickel, because plain steel would turn copper-coloured in this bath even without electricity.</p></div>`;
var LEARNED = ["Two different metals and a sour juice make a battery.", "In a row, the volts of all fruits add up.", "Electricity can coat a key with copper."];
var ASK = [
  { q: "You put two copper strips into a lemon. What does the meter show?", right: "0 volts", wrong: ["1 volt", "2 volts"], why: "Both strips hold their electrons equally tight. Nobody pushes, so nothing flows." },
  { q: "Where does the energy for the lamp come from?", right: "From the zinc that dissolves", wrong: ["From the sugar in the lemon", "From the copper that dissolves"], why: "The zinc is used up bit by bit. The lemon only gives the sour juice in between." },
  { q: "Which pair gives the most volts in a lemon?", right: "Magnesium and copper", wrong: ["Tin and iron", "Aluminium and zinc"], why: "Magnesium lets its electrons go most easily and copper holds them tightest. The bigger the difference, the more volts." },
  { q: "Why must the key hang on the minus side?", right: "There it gets electrons", wrong: ["There it is warmer", "There it gets rid of electrons"], why: "Copper ions have lost two electrons each. On the minus side they get them back and become shiny copper metal." }
];
var plain = (r, h, m) => {
  const g = new T2.Group();
  g.userData = { mouth: m, hit: [r, h] };
  return g;
};
var footed = (k) => {
  const g = new T2.Group(), s = makeStrip(k);
  s.position.y = 1.12;
  g.add(s);
  mesh2(box2(0.62, 0.18, 0.5, 0.05), paint2("#8a5a32", { roughness: 0.5, clearcoat: 0.3 }), 0, 0.09, 0, g);
  g.userData = { mouth: 2.15, hit: [0.32, 2.1] };
  return g;
};
var VT = (v) => (Math.abs(v) < 0.05 ? "0.0" : (v < 0 ? "−" : "") + Math.abs(v).toFixed(1)) + " V";
var fruit_lab_default = {
  id: "fruit",
  title: "Fruit battery",
  blurb: "Two metals and a lemon make electricity. Can lemons light a lamp?",
  topic: "Batteries and electrolysis",
  thumb: "assets/fruit.jpg",
  mood: true,
  lamp: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { mode: "lamp", phase: "bet", t: 0, n: 1, right: 0, joy: 0, over: false, mg: 0 };
    let data = store.get("fruit", {}), cleared = null, res = null, times = 0, asks = 0, narrow = false, table = "", boxOf = newBox(true), sol = solve(boxOf), slot = Array(6).fill(-1), tries = 0, round = 0, shown = 0, want = 0, flow = 0, lit = 0, told = [], hours = 21, F = [-4.1, -1.2, 1.7], FS = 1, FZ2 = 0.2, SH = 0;
    if (!data || typeof data !== "object" || Array.isArray(data)) data = {};
    data.runs = Array.isArray(data.runs) ? data.runs.filter((r) => r && Number.isFinite(r.n) && Number.isFinite(r.v)).slice(-24) : [];
    lighter(stage.quality > 1);
    const fruits = ["lemon", "lemon", "lemon"].map((k) => {
      const f = makeFruit(k);
      f.grow = 1;
      group.add(f.g);
      return f;
    }), wires = makeWires(stage), led = makeLed(), meter = makeMeter(), bath = makeBath(stage), clock = makeClock(), stall = new T2.Group(), dev = new T2.Group(), party = createParty(group), look = V2(0, 3, 0), B = V2();
    group.add(wires.g, led.g, meter.g, bath.g, clock.g, stall);
    void dev;
    let chain = null;
    const signs = ["−", "+"].map((s, i) => {
      const l = label2(0.62, 200, 96);
      l.say(s);
      l.position.set(i ? 0.68 : -0.68, 3.62, 1.5);
      bath.g.add(l);
      return l;
    });
    void signs;
    const tags = fruits.map((f) => {
      const l = label2(0.62, 360, 84);
      l.visible = false;
      f.g.add(l);
      l.position.set(0, 0.3, 1.15);
      return l;
    });
    const room = new T2.Mesh(new T2.BoxGeometry(1, 1, 1), new T2.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    group.add(room);
    const save = () => store.set("fruit", data), best = () => data.runs.length ? Math.min(...data.runs.map((r) => r.n)) : null, go = (p) => {
      S.phase = p;
      S.t = 0;
      lay();
      refresh();
    };
    const T_ = Array.from({ length: 6 }, (_, i) => ({ i, x: 0, z: 0, top: 1.1, r: 0.5, bottom: () => 1, label: i % 2 ? "plus side" : "minus side" })), spots = [0, 1, 2].map((i) => ({ lemon: i, x: 0, z: 0, top: 0.3, r: 1.3, bottom: () => 0, label: "the row of lemons" }));
    const hands = createHands({ stage, elephant, group, rules: { depth: 1.2, reach: 3, say: (s) => ui.note(s, 4), loud: () => false, refuse: (i, t) => t && S.mode === "lanterns" && slot[t.i] >= 0 ? "There is a metal here already." : "", targets: (i) => i.key === "zn" ? [T_[0]] : i.key === "cu" ? [T_[1]] : i.key === "lem" ? S.n < 3 ? [spots[S.n]] : [] : i.piece !== void 0 ? T_.filter((t) => slot[t.i] < 0) : [], can: (i) => i.piece !== void 0 || i.out !== void 0 ? S.phase === "puzzle" : ["zn", "cu"].includes(i.key) ? S.phase === "metals" : S.phase === "more", onDrop(i, t) {
      i.piece !== void 0 ? put(i.piece, t.i) : i.key === "lem" ? lemon() : strip(i.key);
    }, onTap(i) {
      if (i.out !== void 0) take(i.out);
    }, next: () => {
      if (S.phase === "metals") return fruits[0].holds[0] ? { key: "cu", to: T_[1] } : { key: "zn", to: T_[0] };
      if (S.phase === "more") return { key: "lem", to: spots[S.n] };
      if (S.phase === "puzzle") return help();
      return null;
    } } }), items = hands.items;
    hands.add("zn", footed("Zn"), { kind: "drop", name: "Zinc" });
    hands.add("cu", footed("Cu"), { kind: "drop", name: "Copper" });
    {
      const f = makeFruit("lemon");
      f.put(0, "Zn");
      f.put(1, "Cu");
      f.g.scale.setScalar(0.8);
      const w2 = new T2.Group();
      w2.add(f.g);
      w2.userData = { mouth: 2.2, hit: [0.85, 2.2] };
      hands.add("lem", w2, { kind: "drop", name: "Another lemon" });
    }
    const pieces = [0, 1, 2, 3, 4, 5].map((i) => {
      const w2 = new T2.Group();
      w2.userData = { mouth: 2.15, hit: [0.32, 2.1] };
      const it = hands.add("p" + i, w2, { kind: "drop", name: "Metal" });
      it.piece = i;
      return it;
    });
    T_.forEach((t) => {
      hands.add("o" + t.i, plain(0.3, 1, 0.9), { kind: "tap", name: "Take it out", contact: false, quiet: true }).out = t.i;
    });
    const cur = () => slot.map((p) => p < 0 ? null : boxOf[p]), full = () => slot.every((p) => p >= 0), oops = (s) => [0, 1, 2].filter((i) => volts(s[i * 2], s[i * 2 + 1]) < 0).length;
    function fill() {
      boxOf.forEach((k, i) => {
        const it = pieces[i];
        it.model.clear();
        it.model.add(footed(k));
        it.name = METALS2[k].name;
      });
    }
    function help() {
      const c = cur(), near = [...sol.sets].sort((a, b) => sc(b) - sc(a))[0];
      function sc(s) {
        return s.reduce((n, m, i) => n + (c[i] === m), 0);
      }
      const bad = c.findIndex((m, i) => m && m !== near[i]);
      if (bad >= 0) return { key: "o" + bad, to: T_[bad], go: () => take(bad) };
      const e = c.findIndex((m) => !m);
      if (e >= 0) {
        const p = boxOf.findIndex((m, i) => m === near[e] && !slot.includes(i));
        return { key: "p" + p, to: T_[e] };
      }
      return { key: "o5", to: T_[5], go: test };
    }
    function strip(k) {
      const i = k === "zn" ? 0 : 1;
      fruits[0].put(i, i ? "Cu" : "Zn");
      wet(0);
      if (fruits[0].holds[0] && fruits[0].holds[1]) {
        want = volts("Zn", "Cu");
        wire();
        sound.note(392, 0.12, 1.4);
        ui.note("One volt! But the lamp needs almost two.", 5);
        go("more");
      } else {
        lay();
        refresh();
      }
    }
    function wet(i) {
      party.burst(F[i], 3 * FS, FZ2 + 0.6, calm2 ? 0 : 10, ["#ffe45e", "#fff3a8"]);
      sound.pop(240, 0.12, 1.7);
    }
    function lemon() {
      const f = fruits[S.n];
      f.g.visible = true;
      f.grow = 0;
      f.put(0, "Zn");
      f.put(1, "Cu");
      S.n++;
      want = S.n * volts("Zn", "Cu");
      wire();
      sound.note(392 * 2 ** (S.n * 2 / 12), 0.12, 1.4);
      if (S.n === 3) go("light");
      else {
        ui.note("Two volts: a faint glow. One more lemon!", 5);
        lay();
        refresh();
      }
    }
    function put(p, i) {
      slot[i] = p;
      fruits[i >> 1].put(i % 2, boxOf[p]);
      wet(i >> 1);
      calmDown();
      lay();
      refresh();
    }
    function take(i) {
      if (slot[i] < 0 || S.phase !== "puzzle") return;
      slot[i] = -1;
      fruits[i >> 1].put(i % 2, null);
      sound.pop(420, 0.08, 0.7);
      calmDown();
      lay();
      refresh();
    }
    function calmDown() {
      want = 0;
      flow = 0;
      lit = 0;
      told = [];
      for (const t of tags) t.visible = false;
      wire();
    }
    function test() {
      if (S.phase !== "puzzle" || !full()) return;
      tries++;
      S.v = +total(cur()).toFixed(2);
      want = S.v;
      lit = clamp2(Math.floor(S.v / sol.best * 10 + 1e-6), 0, 10);
      S.rung = 0;
      const s = cur();
      tags.forEach((t, i) => {
        t.say(VT(volts(s[i * 2], s[i * 2 + 1])));
        t.visible = true;
      });
      sound.pop(300, 0.12, 1.8);
      ui.note("");
      go("test");
    }
    function lampRound() {
      Object.assign(S, { mode: "lamp", n: 1, mg: 0 });
      fruits.forEach((f, i) => {
        f.set("lemon");
        f.put(0, null);
        f.put(1, null);
        f.g.visible = i === 0;
        f.grow = 1;
      });
      common();
      go("bet");
    }
    function common() {
      want = flow = lit = 0;
      told = [];
      res = null;
      party.clear();
      ui.note("");
      for (const t of tags) t.visible = false;
      if (chain) chain.want.fill(0);
      show();
      wire();
    }
    function begin() {
      lampRound();
    }
    function lanterns() {
      S.mode = "lanterns";
      boxOf = newBox(round++ === 0);
      sol = solve(boxOf);
      slot.fill(-1);
      tries = 0;
      ["lemon", "orange", "grape"].forEach((k, i) => {
        const f = fruits[i];
        f.set(k);
        f.put(0, null);
        f.put(1, null);
        f.g.visible = true;
        f.grow = 1;
      });
      fill();
      common();
      go("puzzle");
    }
    function key() {
      S.mode = "key";
      S.mg = 0;
      S.n = 3;
      fruits.forEach((f) => {
        f.set("lemon");
        f.put(0, "Zn");
        f.put(1, "Cu");
        f.g.visible = true;
        f.grow = 1;
      });
      bath.key.U.coat.value = bath.key.U.shine.value = 0;
      bath.place(false);
      up(0);
      S.hang = null;
      hours = 21;
      common();
      go("kbet");
    }
    const up = (x, d = 0) => narrow ? bath.hook.position.set(x, 1.75, 2.2) : bath.hook.position.set(x, 4.35 - d, 0);
    const hang = (right) => () => {
      S.right3 = right ? 0 : S.right3 ?? 1;
      S.hang = right;
      bath.place(right);
      up(bath.hook.position.x, 0.15);
      sound.pop(420, 0.1, 0.8);
      go("night");
    };
    function show() {
      const m = S.mode;
      led.g.visible = m === "lamp";
      meter.g.visible = m !== "key";
      bath.g.visible = clock.g.visible = m === "key";
      place();
    }
    const w = (o, v) => v.clone().multiplyScalar(o.scale.x).add(o.position), clipAt = (i, s) => {
      const f = fruits[i];
      return V2(F[i] + (s ? SX : -SX) * FS, (1.34 + TOP) * FS + 0.4, FZ2 + 0.03);
    };
    function wire() {
      const m = S.mode, n = m === "lamp" ? S.n : 3, L = [], has = (i, s) => fruits[i].holds[s];
      let mi, pl;
      if (m === "lamp") {
        mi = w(led.g, led.minus);
        pl = w(led.g, led.plus);
      } else if (m === "lanterns") {
        mi = w(meter.g, meter.minus);
        pl = w(meter.g, meter.plus);
      } else {
        mi = w(bath.g, V2(-0.68, bath.H + 0.1, -1.5));
        pl = w(bath.g, V2(0.68, bath.H + 0.1, -1.5));
      }
      if (has(0, 0)) {
        const a = clipAt(0, 0);
        L.push({ col: "#26324a", clips: [1, 0], pts: narrow ? [a, V2(a.x - 0.35, a.y + 0.45, a.z), V2(-3.45, SH + 0.2, -0.5), V2(mix2(-3.45, mi.x, 0.5), SH + 0.35, mi.z + 1), mi] : [a, V2(a.x - 0.35, a.y + 0.35, a.z), V2(a.x - 0.95, 2.6, 0.8), V2(a.x - 1, 0.8, 1.5), V2(a.x - 0.5, 0.06, 2), V2(-1, 0.06, 2.25), V2(mi.x - 1.4, 0.06, 2.1), ...m === "key" ? [V2(mi.x - 1.75, 0.9, 1.2), V2(mi.x - 1.6, 3, -0.4), V2(mi.x - 0.7, mi.y + 0.45, mi.z)] : [V2(mi.x - 0.3, 0.1, mi.z + 0.7)], mi] });
      }
      if (has(n - 1, 1)) {
        const a = clipAt(n - 1, 1);
        L.push({ col: "#e01f3a", clips: [0, 1], pts: narrow ? [pl, V2(pl.x + 0.3, pl.y + 0.1, pl.z + 0.9), V2(mix2(pl.x, a.x, 0.6), SH + 0.1, 0.2), V2(a.x + 0.2, a.y + 0.4, a.z), a] : m === "lanterns" ? [pl, V2(pl.x - 0.1, 0.12, pl.z + 0.75), V2(pl.x - 1.7, 0.1, pl.z + 1.5), V2(a.x + 1.35, 1.3, 0.9), V2(a.x + 0.75, a.y - 0.3, 0.4), V2(a.x + 0.25, a.y + 0.35, a.z), a] : [pl, V2(pl.x - 0.15, pl.y + (m === "key" ? 0.7 : 0.9), pl.z + 0.4), V2(mix2(pl.x, a.x, 0.5), Math.max(a.y, pl.y) + 0.75, 1), V2(a.x + 0.35, a.y + 0.5, a.z), a] });
      }
      for (let i = 0; i < n - 1; i++) if (has(i, 1) && has(i + 1, 0)) {
        const a = clipAt(i + 1, 0), b = clipAt(i, 1);
        L.push({ col: "#1f9d55", clips: [1, 1], pts: [a, V2(mix2(a.x, b.x, 0.22), a.y + 0.5, a.z), V2(mix2(a.x, b.x, 0.78), a.y + 0.5, a.z), b] });
      }
      if (m === "lamp") for (const [s, c] of [["minus", "#26324a"], ["plus", "#e01f3a"]]) {
        const a = w(led.g, led[s]), b = w(meter.g, meter[s]);
        L.push({ col: c, still: true, pts: [a, V2(mix2(a.x, b.x, 0.3), SH + 0.12, a.z + 0.7), V2(mix2(a.x, b.x, 0.8), SH + 0.1, b.z + 0.8), b] });
      }
      wires.set(L);
    }
    function place() {
      const n = narrow, m = S.mode;
      fruits.forEach((f, i) => {
        f.g.position.set(F[i], 0, FZ2);
        f.b.rotation.x = -0.05;
      });
      const x = n ? -1.55 : 6, z = n ? -1.7 : 0.1;
      led.g.position.set(x, SH, z);
      led.g.scale.setScalar(n ? 0.86 : 1.12);
      if (m === "lanterns") {
        meter.g.position.set(n ? 0 : 6.3, SH, n ? -1.7 : -0.9);
        meter.g.scale.setScalar(n ? 1 : 1.3);
      } else {
        meter.g.position.set(n ? 1.75 : 8.8, SH, n ? -1.7 : 0.1);
        meter.g.scale.setScalar(n ? 0.86 : 1);
      }
      bath.g.position.set(n ? -1.2 : 6, SH, n ? -1.9 : 0);
      bath.g.scale.setScalar(n ? 0.8 : 1.22);
      clock.g.position.set(n ? 1.9 : 8.9, SH + 2.36 * (n ? 0.78 : 1.1), n ? -1.8 : 0.1);
      clock.g.scale.setScalar(n ? 0.78 : 1.1);
    }
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["zn", "cu", "lem", ...pieces.map((p) => p.key), ...T_.map((t) => "o" + t.i)],
      extraKeys: [],
      keyName: (i) => i.out !== void 0 ? "Take it out" : i.name,
      layout(n) {
        narrow = n;
        F = n ? [-2.42, 0, 2.42] : [-4.3, -1.2, 1.9];
        FS = n ? 1 : 1.26;
        FZ2 = n ? 0.6 : 0.2;
        SH = n ? 4.75 : 0;
        for (const f of fruits) f.g.scale.setScalar(FS);
        stall.clear();
        if (chain) {
          group.remove(chain.g);
          chain.g.traverse((o) => o.geometry?.dispose());
        }
        const W = n ? 7.3 : 10, HT = n ? 8.95 : 6.45;
        const st = makeStall(W, HT, n ? SH : 0);
        stall.add(st);
        stall.position.set(n ? 0 : -1.2, 0, n ? -2.1 : -1.9);
        chain = makeChain(W - 0.9, 10, n ? 0.82 : 1.02);
        chain.g.position.set(stall.position.x, HT - 0.42, stall.position.z + 1.05);
        group.add(chain.g);
        T_.forEach((t) => {
          t.x = F[t.i >> 1] + (t.i % 2 ? SX : -SX) * FS;
          t.z = FZ2 + 0.05;
          t.top = 0.86 * FS;
          t.arrow = 2.9 * FS;
        });
        spots.forEach((s, i) => {
          s.x = F[i];
          s.z = FZ2;
          s.arrow = 2.4;
        });
        elephant.group.scale.setScalar(n ? 0.55 : 0.86);
        elephant.place(...n ? [2.6, -3.4, -0.3] : [-7.9, -0.8, 0.5]);
        elephant.brush.visible = false;
        elephant.wear(true);
        const O = {};
        T_.forEach((t) => {
          O["o" + t.i] = [t.x, t.z, 2.1 * FS];
        });
        const zf = n ? 3.6 : 2.7;
        hands.layout({ zn: [n ? -0.6 : -1.7, zf], cu: [n ? 0.6 : -0.6, zf], lem: [n ? 2.2 : 3.9, n ? 3.6 : 2.7], ...O, ...Object.fromEntries(pieces.map((p, i) => [p.key, n ? [(i - 2.5) * 1.08, 3.8] : [4 + i * 0.84, 2.6]])) });
        room.position.set(n ? 0 : 0.6, n ? 4.4 : 3.3, n ? 0 : 0);
        room.scale.set(n ? 7.4 : 17.6, n ? 8.8 : 6.6, 0.1);
        show();
        wire();
        lay(true);
      },
      leave() {
        elephant.brush.visible = true;
        elephant.wear(false);
        elephant.group.scale.setScalar(1);
        stage.dim = 0;
        stage.lampPower = 0;
        S.over = true;
        sound.hiss(0, 900);
      },
      frame: (n) => ({ tall: n ? 9.6 : 7.1, wide: n ? 7.4 : 17.6, lift: n ? 4.4 : 3.2, z: n ? 0 : 0.2 }),
      tick(dt, t) {
        if (S.over) {
          S.over = false;
          begin();
          elephant.wear(true);
        }
        const f = Math.min(dt, 0.05), p = S.phase, m = S.mode;
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        let dim = 0, hue = "#ffc34a", pw = 0;
        const F0 = m === "lamp" ? want >= LED ? 0.1 + (want - LED) * 0.75 : 0 : m === "key" ? p === "night" || p === "wrong" ? 0.55 : 0 : want > 0 && ["test", "puzzle", "win", "done"].includes(p) ? clamp2(want / sol.best, 0, 1) * 0.8 : 0;
        flow += (F0 - flow) * damp2(3, f);
        fruits.forEach((q, i) => {
          q.U.time.value += f * (calm2 ? 0.3 : 1);
          q.U.on.value += (Math.min(1, flow * 1.3) - q.U.on.value) * damp2(4, f);
          if (q.grow < 1) {
            q.grow = Math.min(1, q.grow + f * 2.6);
            const u = q.grow - 1;
            q.g.scale.setScalar(FS * Math.max(0.01, 1 + 2.4 * u ** 3 + 1.4 * u ** 2));
          }
        });
        wires.tick(f, flow);
        meter.tick(f, want);
        if (m === "lamp") {
          const on = want < LED ? 0 : S.n < 3 ? 0.07 + 0.015 * Math.sin(t * 9) : (p === "done" ? 1 : ease2(clamp2((S.t - 0.5) / 1.6, 0, 1))) * (0.96 + 0.04 * Math.sin(t * 5));
          led.U.on.value += (on - led.U.on.value) * damp2(6, f);
          led.tick(f);
          const b = led.U.on.value;
          dim = p === "light" ? 0.66 : p === "done" ? 0.42 : S.n === 2 ? 0.22 : 0;
          pw = b * 0.75;
          B.copy(led.g.position).add(P1.set(0.2, 2.6, 1.6));
          if (p === "light") {
            if (S.t > 0.9 && !S.rang) {
              S.rang = true;
              S.joy = 3;
              [0, 4, 7, 12, 16].forEach((d, i) => setTimeout(() => sound.note(392 * 2 ** (d / 12), 0.1, 1.6), i * 130));
            }
            if (S.t > 3.6) {
              party.burst(0, narrow ? 7 : 5.4, 1.2, 110, ["#ffd34d", "#fff3a8", "#ff9233", "#ffffff"]);
              res = { id: ++times, kind: "lamp" };
              go("done");
            }
          } else S.rang = p === "done";
        }
        if (m === "lanterns") {
          const k = p === "test" || p === "win" || p === "puzzle" || p === "done" ? lit : 0, upto = p === "test" ? Math.min(k, Math.floor((S.t - 0.5) / 0.13)) : k;
          for (let i = 0; i < 10; i++) chain.want[i] = i < upto ? 1 : 0;
          if (p === "test") {
            if (upto > S.rung) {
              S.rung = upto;
              sound.note(330 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16][upto - 1] / 12), 0.09, 0.8);
            }
            if (S.t > 0.9 + k * 0.13) {
              if (lit === 10) {
                S.joy = 3;
                go("win");
              } else {
                const bad = oops(cur());
                ui.note(bad ? "One fruit pushes the wrong way! Look at the minus sign." : "Swap some metals. The small numbers help you.", 7);
                sound.pop(200, 0.1, 0.8);
                go("puzzle");
              }
            }
          }
          if (p === "win") {
            if (S.t % 0.5 < f && S.t < 2.4) party.burst((Math.random() - 0.5) * (narrow ? 5 : 12), narrow ? 7 : 5.4, 1.4, 34, LCOL);
            if (S.t > 2.6) {
              data.runs = [...data.runs, { n: tries, v: sol.best }].slice(-24);
              cleared = null;
              save();
              res = { id: ++times, kind: "lanterns", n: tries, v: sol.best, s: cur() };
              go("done");
            }
          }
          dim = p === "win" ? 0.58 : p === "test" && lit > 0 ? 0.34 : p === "done" ? 0.45 : lit ? 0.18 : 0;
          hue = "#ffb066";
          pw = (upto || 0) / 10 * 0.7;
          B.set(stall.position.x, narrow ? 6 : 4.2, 1.8);
        } else chain.want.fill(0);
        if (m === "key") {
          const u = p === "night" ? clamp2((S.t - 0.9) / 7.2, 0, 1) : 0;
          if (p === "night") {
            bath.hook.position.y += (1.62 - bath.hook.position.y) * damp2(5, f);
            bath.hook.position.z *= 1 - damp2(3.5, f);
            hours = 21 + 10 * u;
            S.mg = coated(3) * u;
            if (!S.hang) bath.key.U.coat.value = u;
            if (S.t > 0.9 && S.t % 0.8 < f) sound.pop(900, 0.025, 0.9);
            dim = S.t < 0.4 || u > 0.9 ? 0 : 0.64;
            hue = "#7fa6ff";
            pw = dim * 0.5;
            B.set(bath.g.position.x - 2, SH + 5, 3);
            if (u >= 1) {
              sound.note(523, 0.1, 1.4);
              go(S.hang ? "wrong" : "shine");
              if (!S.hang) S.joy = 3;
            }
          }
          if (p === "shine") {
            const e = ease2(clamp2(S.t / 1.4, 0, 1));
            bath.hook.position.y = mix2(1.62, narrow ? 1.8 : 4.55, e);
            bath.hook.position.z = narrow ? 2.2 * e : 0;
            if (S.t > 0.5 && S.t - f <= 0.5) [0, 4, 7, 12].forEach((d, i) => setTimeout(() => sound.note(523 * 2 ** (d / 12), 0.1, 1.4), i * 120));
            if (S.t > 1.3 && S.t - f <= 1.3) party.burst(bath.g.position.x, SH + 5 * bath.g.scale.x, 1.6, 80, ["#ee7f3e", "#ffd3a8", "#ffffff", "#4aa3ff"]);
            if (S.t > 3.2) {
              res = { id: ++times, kind: "key" };
              go("done");
            }
          }
          if (p === "shine" || p === "done") {
            bath.key.g.rotation.y += f * (calm2 ? 0.2 : 1.1);
            bath.key.U.shine.value += (1 - bath.key.U.shine.value) * damp2(2, f);
          } else bath.key.g.rotation.y = 0;
          if (p === "kbet") {
            up(0);
            bath.hook.position.y += calm2 ? 0 : Math.sin(t * 2) * 0.05;
          }
          bath.tick(f, p === "night" && S.t > 0.8 && u < 1 ? 1 : 0);
          clock.set(hours);
        }
        chain.tick(f);
        stage.dim += (dim - stage.dim) * damp2(3, f);
        stage.lamp.color.set(hue);
        stage.lampAt(B.x, B.y, B.z);
        stage.lampPower += (pw - stage.lampPower) * damp2(5, f);
        const H = hands.held || hands.busy;
        if (H) look.copy(H.pos).setY(H.pos.y + 1);
        else if (p === "light" || m === "key" && p !== "kbet") look.set(narrow ? 0 : 5.6, SH + 2.5, 0);
        else if (p === "test" || p === "win") look.set(-1, 5.4, 0);
        else look.copy(stage.camera.position);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : 0, look, quiet: ["bet", "kbet", "light", "test", "win", "night", "wrong", "shine"].includes(p) };
      },
      hint() {
        const p = S.phase;
        if (p === "done") return res.kind === "lamp" ? "Three lemons light the lamp!" : res.kind === "key" ? "A copper key, made by lemons in one night." : `All ten lanterns! It took ${res.n === 1 ? "one try" : res.n + " tries"}.`;
        if (p === "puzzle") return !full() ? tries || slot.some((q) => q >= 0) ? "Every fruit needs two metals: one for minus, one for plus." : "Six metals, three fruits. Find the mix that lights all ten lanterns." : lit || tries && want ? `${VT(want)}. The most this box can give is ${sol.best.toFixed(1)} V.` : "All set. Switch it on!";
        return { bet: "One lemon and two metals. Can that light a lamp?", metals: fruits[0].holds[0] ? "Now the copper." : "Put the zinc strip into the lemon.", more: S.n === 1 ? "Add another lemon." : "Add the third lemon.", light: "Look at the lamp!", test: "How many lanterns will light?", win: "All ten!", kbet: "Three lemons will work all night. On which side must the key hang to turn copper?", night: "Good night! The lemons are working…", wrong: "The copper went to the strip, not to the key.", shine: "Good morning! Look at the key." }[p];
      },
      buttons() {
        const p = S.phase, b = (label3, fn, main) => ({ label: label3, go: fn, main }), bet = (v) => () => {
          S.right = v;
          sound.pop(520, 0.08, 1.3);
          go("metals");
        };
        if (p === "bet") return [b("Yes, easily", bet(0)), b("Only with more lemons", bet(1)), b("Never", bet(0))];
        if (p === "puzzle") return full() ? [b("Switch on", test, true)] : [];
        if (p === "kbet") return [b("Minus", hang(false)), b("Plus", hang(true))];
        if (p === "wrong") return [b("Hang it on minus", hang(false), true)];
        if (p === "done") return [b(res.kind === "lanterns" ? "New metals" : "Ten lanterns", lanterns), ...res.kind === "key" ? [] : [b("Copper key", key)], b("Show the result", () => ui.ending.reopen(), true)];
        return [];
      },
      step() {
        const i = { bet: 1, metals: 2, more: 3, light: 3 }[S.phase];
        return S.mode === "lamp" && i ? [i, 3] : null;
      },
      restart: () => S.phase === "metals" && fruits[0].holds[0] || S.phase === "more" ? begin : S.phase === "puzzle" && slot.some((q) => q >= 0) && !hands.busy && !hands.held ? () => {
        slot.fill(-1);
        fruits.forEach((q) => {
          q.put(0, null);
          q.put(1, null);
        });
        calmDown();
        lay();
        refresh();
      } : null,
      done: () => ({ bet: "What do you think? Press one of the answers.", kbet: "What do you think? Press one of the answers.", wrong: "Hang the key on the other side." })[S.phase] || "Nothing to do yet. Just watch.",
      finish() {
        if (S.phase !== "done" || !res) return null;
        if (lab.card?.id === res.id) return lab.card;
        const next = [{ title: "Ten lanterns", blurb: "Six metals, three fruits, one best mix", thumb: "assets/fruit-lanterns.jpg", go: lanterns }, { title: "The copper key", blurb: "Lemons work through the night", thumb: "assets/fruit-key.jpg", go: key }, { title: "Who pushes the electrons?", blurb: "Look inside the lemon", thumb: "assets/fruit-film.jpg", go: () => ui.film() }], base = { id: res.id, learned: LEARNED, next };
        if (res.kind === "lamp") return lab.card = { ...base, n: 3, unit: "", label: "lemons light the lamp. The bars show the volts.", say: S.right ? "You guessed right: it takes more than one lemon." : "Surprise! One lemon is too weak, three are enough.", bars: [["One lemon", 1], ["Two lemons", 2], ["Three lemons", 3]].map(([name, v]) => ({ name, v, text: v.toFixed(1) + " V", fill: "#ffc832", main: v === 3 })).concat([{ name: "The lamp needs", v: LED, text: LED + " V", fill: "#ff5a4f" }]), ask: ASK[asks++ % 2] };
        if (res.kind === "key") return lab.card = { ...base, n: 7, big: coated(3).toFixed(1) + " mg", unit: "", label: "of copper on the key after one night", say: S.right3 ? "You guessed right: the key must hang on the minus side." : "The key must hang on the minus side, because there it gets electrons.", bars: [{ name: "Key gained", v: coated(3), text: "+" + coated(3).toFixed(1) + " mg", fill: "#ee7f3e", main: true }, { name: "Copper strip lost", v: coated(3), text: "−" + coated(3).toFixed(1) + " mg", fill: "#4aa3ff" }], ask: ASK[3] };
        const NM = ["Lemon", "Sweet orange", "Grapefruit"], HU = ["#ffc832", "#ff9233", "#ff5a5f"];
        return lab.card = { ...base, n: res.n, unit: "", label: res.n === 1 ? "try for all ten lanterns" : "tries for all ten lanterns", say: `This box can give ${res.v.toFixed(1)} V.`, bars: NM.map((name, i) => {
          const v = volts(res.s[i * 2], res.s[i * 2 + 1]);
          return { name, v: Math.max(0, v), text: `${res.s[i * 2]} + ${res.s[i * 2 + 1]}: ${VT(v)}`, fill: HU[i] };
        }), ask: ASK[[2, 0][asks++ % 2]] };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(0, 5, 1, 50);
      },
      stats: () => S.mode === "key" ? [[(S.hang ? 0 : S.mg).toFixed(1) + " mg", "copper on the key"], [String(Math.floor(hours) % 24).padStart(2, "0") + ":" + String(Math.floor(hours % 1 * 60)).padStart(2, "0"), "time"], ["3.0 V", "from three lemons"]] : S.mode === "lamp" ? [[VT(want), "on the meter"], ["1.9 V", "the lamp needs"], [S.n + "", S.n === 1 ? "lemon" : "lemons"]] : [[VT(want), "on the meter"], [tries + "", "tries"], [best() === null ? "–" : best() + "", "best: tries"]],
      chart: { empty: "Every box with all ten lanterns lands here. How few tries can you do it in?", count: () => data.runs.length, canUndo: () => !!cleared, clear() {
        if (cleared) {
          data = cleared;
          cleared = null;
        } else {
          cleared = data;
          data = { runs: [] };
        }
        save();
      }, html: () => [...data.runs].reverse().map((r) => `<li><div class="t"><span>${r.v.toFixed(1)} V</span><strong>${r.n === 1 ? "1 try" : r.n + " tries"}</strong></div><div class="b"><i style="width:${clamp2(r.n * 10, 3, 100)}%;background:${r.n === 1 ? "#7fe08a" : "#ffc832"}"></i></div></li>`).join("") },
      debug: { S, begin, lanterns, key, test, put, take, help, sol: () => sol, box: () => boxOf, slot: () => slot, fruits, led, bath, solve(k = 6) {
        const s = sol.sets[0], u = [];
        for (let i = 0; i < k; i++) {
          if (slot[i] >= 0) continue;
          const p = boxOf.findIndex((m, j) => m === s[i] && !slot.includes(j));
          put(p, i);
          u.push(p);
        }
      }, data: () => data }
    };
    const P1 = V2();
    function lay(now) {
      const p = S.phase, id = [p, S.n, slot.join(), narrow, !!fruits[0].holds[0], !!fruits[0].holds[1]].join("|");
      if (id === table && !now) return;
      table = id;
      hands.only(p === "metals" ? [!fruits[0].holds[0] && "zn", !fruits[0].holds[1] && "cu"].filter(Boolean) : p === "more" ? ["lem"] : p === "puzzle" || p === "test" ? [...pieces.filter((q) => !slot.includes(q.piece)).map((q) => q.key), ...T_.filter((q) => slot[q.i] >= 0).map((q) => "o" + q.i)] : [], now);
    }
    fill();
    lab.layout(false);
    lampRound();
    return lab;
  }
};
export {
  fruit_lab_default as default
};
