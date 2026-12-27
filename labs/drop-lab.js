// app/labs/drop-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, calm as calm2, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";
import { createBlaze } from "../core/blaze.js";
import { mesh as mesh2, paint as paint2, box as box2, turned as turned2, print as print2, FONT as FONT2 } from "../core/kit.js";
import { makeGlassful, GH } from "../core/garden.js";

// app/core/titrate.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, clearGlass, print, useRoomTexture, FONT } from "../core/kit.js";
import { label } from "../core/rice.js";
import { tr, onLang } from "../core/i18n.js";
import { LUM, LAMP, ROOM } from "../core/stage.js";
import { pink } from "./drop-chem.js";
var TIP = 3.62;
var TUBE = [4.35, 6.35];
var ND = 7;
var M4 = new T.Matrix4();
var Q = new T.Quaternion();
var P = V();
var S3 = V();
var C = new T.Color();
var C2 = new T.Color();
var OUT = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
var rIn = (y) => y < 0.32 ? mix(1.02, 1.16, clamp((y - 0.1) / 0.22, 0, 1)) : y < 1.92 ? mix(1.16, 0.36, (y - 0.32) / 1.6) : 0.36;
var surface = (V_) => {
  const L = 0.11 + (50 + V_) / 1e3 * 11.5;
  return clamp(L, 0.5, 1.35);
};
function makeRig(stage) {
  const g = new T.Group(), low = stage.quality > 1, steel = new T.MeshStandardMaterial({ color: "#b4bbc4", metalness: 0.9, roughness: 0.26 }), dark = paint("#1d2b38", { roughness: 0.35, clearcoat: 0.8 }), white = paint("#f4f6f8", { roughness: 0.3, clearcoat: 0.8 });
  mesh(box(3, 0.5, 2.7, 0.14), white, 0, 0.27, 0, g);
  mesh(new T.CylinderGeometry(1.28, 1.28, 0.06, 48), dark, 0, 0.55, 0, g);
  const knob = mesh(new T.CylinderGeometry(0.17, 0.17, 0.14, 24).rotateX(Math.PI / 2), dark, 0.9, 0.27, 1.38, g);
  void knob;
  const led = mesh(new T.SphereGeometry(0.05, 12, 8), new T.MeshStandardMaterial({ color: "#57e08a", emissive: "#39e07a", emissiveIntensity: 1.6 }), 0.5, 0.27, 1.36, g);
  led.castShadow = false;
  mesh(new T.CylinderGeometry(0.06, 0.06, 6.6, 16), steel, -1.15, 3.4, -1, g);
  for (const y of [4.75, 5.95]) {
    mesh(new T.CylinderGeometry(0.045, 0.045, 1.45, 12).rotateZ(Math.PI / 2), steel, -0.55, y, -0.62, g).rotation.y = -0.62;
    mesh(box(0.42, 0.22, 0.42, 0.05), dark, 0, y, -0.05, g);
  }
  const fl = new T.Group();
  fl.position.y = 0.58;
  g.add(fl);
  const shell = new T.Mesh(turned([[0, 0.02], [1.14, 0.02, 0.14], [1.22, 0.3, 0.12], [0.42, 1.9, 0.16], [0.42, 2.48, 0.03], [0.5, 2.55], [0.46, 2.57], [0.37, 2.5, 0.03], [0.36, 1.93, 0.16], [1.15, 0.32, 0.12], [1.08, 0.1, 0.06], [0, 0.1]], low ? 44 : 72), clearGlass());
  shell.material.fragmentShader = shell.material.fragmentShader.replace("panes(r,.035)*lum*(.55+.6*f)", "panes(r,.035)*lum*(.20+.35*f)");
  shell.renderOrder = 20;
  fl.add(shell);
  const U = { room: useRoomTexture(), lum: LUM, lampc: LAMP, time: { value: 0 }, top: { value: 1 }, all: { value: 0 }, eye: { value: V() }, blob: { value: Array.from({ length: ND }, () => new T.Vector4(0, -9, 0, 0)) }, size: { value: Array.from({ length: ND }, () => new T.Vector2(1, 1)) } }, N = low ? 7 : 12, lg = new T.BufferGeometry(), RS = 20, SG = 48, pos = new Float32Array((RS + 6) * (SG + 1) * 3), id = [];
  for (let j = 0; j < RS + 5; j++) for (let i = 0; i < SG; i++) {
    const a = j * (SG + 1) + i, b = a + SG + 1;
    id.push(a, b, a + 1, a + 1, b, b + 1);
  }
  lg.setIndex(id);
  lg.setAttribute("position", new T.BufferAttribute(pos, 3));
  lg.setAttribute("normal", new T.BufferAttribute(new Float32Array(pos.length), 3));
  const liq = new T.Mesh(lg, new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec3 o,w,n;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: `varying vec3 o,w,n;uniform float time,top,all;uniform vec3 eye;uniform vec4 blob[${ND}];uniform vec2 size[${ND}];${ROOM}
    float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float dens(vec3 p){float d=0.;float r=length(p.xz),a=atan(p.z,p.x);vec3 tw=vec3(cos(a+time*2.2-r*2.),p.y*1.4,sin(a+time*2.2-r*2.))*2.6;float wob=(n3(tw)-.5)+.6*(n3(tw*2.3+4.)-.5);for(int i=0;i<${ND};i++){vec4 b=blob[i];if(b.w<=.002)continue;float da=a-b.x;da=da-6.28318*floor(da/6.28318+.5);vec3 q=vec3(da*max(r,.12)/(size[i].x*size[i].y),(r-b.z)/size[i].x,(p.y-b.y)/size[i].x);q+=wob*1.25;d+=b.w*exp(-dot(q,q)*1.6);}return d;}
    void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);vec3 rd=normalize(o-eye);float s=0.,ln=1.9*sqrt(max(0.,1.-min(1.,dot(o.xz,o.xz)/1.9)))+.25;for(int i=0;i<${N};i++){float t=(float(i)+.5)/${N}.*ln;vec3 p=o+rd*t;if(p.y>top||p.y<.08)continue;s+=dens(p);}s*=ln/${N}.;
      float f=pow(1.-max(dot(-v,N),0.),4.);vec3 r=refract(v,N,.75);vec3 back=roomAt(mix(r,vec3(-r.x,r.y,r.z),.65),1.4)*.62*vec3(.74,.92,1.)+vec3(.12,.17,.19)*lum;float d=s*3.4+all*ln*1.5;vec3 c=back*exp(-d*vec3(.05,2.1,.62));c+=vec3(1.,.13,.50)*lum*(1.-exp(-d*1.15))*(.34+.18*dot(N,vec3(-.8,.5,.2)));c+=vec3(1.,.12,.5)*lampc*.10*(1.-exp(-d));
      vec3 R=reflect(v,N);c+=f*.5*roomAt(R,2.)+panes(R,.06)*lum*(.14+.3*f);gl_FragColor=vec4(c,1.);${OUT}}` }));
  liq.frustumCulled = false;
  liq.renderOrder = 2;
  fl.add(liq);
  let lastTop = -1;
  const fill = (top, spin2) => {
    const nn = lg.attributes.normal.array;
    let q = 0;
    for (let j = 0; j < RS + 6; j++) {
      const cap = j > RS, k = cap ? 1 - (j - RS) / 5 : 1, y = cap ? top : mix(0.11, top, j / RS), r = rIn(y) * 0.985 * k, dip = cap || j === RS ? -0.16 * spin2 * (1 - k * k) : 0;
      for (let i = 0; i <= SG; i++, q += 3) {
        const a = i / SG * 6.28318;
        pos[q] = Math.cos(a) * r;
        pos[q + 1] = y + dip;
        pos[q + 2] = Math.sin(a) * r;
        const e = cap ? 0.5 * spin2 * k : 1, l = Math.hypot(e, cap ? 1 : 0.45);
        nn[q] = (cap ? -1 : 1) * Math.cos(a) * e / l;
        nn[q + 1] = (cap ? 1 : 0.45) / l;
        nn[q + 2] = (cap ? -1 : 1) * Math.sin(a) * e / l;
      }
    }
    lg.attributes.position.needsUpdate = lg.attributes.normal.needsUpdate = true;
  };
  const bar = mesh(new T.CapsuleGeometry(0.07, 0.5, 6, 14).rotateZ(Math.PI / 2), white, 0, 0.2, 0, fl);
  bar.castShadow = false;
  const bt = new T.Mesh(turned([[0, TUBE[0]], [0.19, TUBE[0], 0.04], [0.19, TUBE[1]], [0.24, TUBE[1] + 0.06], [0.155, TUBE[1] + 0.04], [0.15, TUBE[0] + 0.06], [0, TUBE[0] + 0.06]], 32), clearGlass());
  bt.renderOrder = 20;
  g.add(bt);
  const tint = new T.MeshPhysicalMaterial({ color: "#cfe9f7", roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.72, emissive: "#7fb8d6", emissiveIntensity: 0.12 }), col = mesh(new T.CylinderGeometry(0.145, 0.145, 1, 24).translate(0, 0.5, 0), tint, 0, TUBE[0] + 0.06, 0, g);
  col.castShadow = false;
  const sc = print(128, 1500, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#fff";
    c.textAlign = "right";
    c.textBaseline = "middle";
    c.font = `800 50px ${FONT}`;
    for (let i = 0; i <= 25; i++) {
      const y = 10 + i / 25 * (h - 20);
      c.fillRect(0, y - 3, i % 5 ? 34 : 60, 6);
      if (i % 5 === 0) c.fillText(String(i), 126, y + (i ? 0 : 18));
    }
  }), sm = mesh(new T.CylinderGeometry(0.196, 0.196, TUBE[1] - TUBE[0] - 0.35, 24, 1, true, -0.55, 1.3), new T.MeshBasicMaterial({ map: sc, transparent: true, depthWrite: false }), 0, (TUBE[0] + TUBE[1]) / 2 - 0.05, 0, g);
  sm.renderOrder = 22;
  sm.castShadow = false;
  mesh(turned([[0, TIP + 0.02], [0.035, TIP], [0.05, TIP + 0.02], [0.09, TIP + 0.42, 0.05], [0.09, TUBE[0] + 0.02], [0, TUBE[0] + 0.02]], 24), new T.MeshPhysicalMaterial({ color: "#dff3f6", roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.75 }), 0, 0, 0, g);
  const drops = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshPhysicalMaterial({ color: "#e9f8ff", roughness: 0.04, clearcoat: 1, metalness: 0.1, envMapIntensity: 1.8, emissive: "#9fdcf4", emissiveIntensity: 0.25 }), 8);
  drops.frustumCulled = false;
  drops.userData.fit = false;
  g.add(drops);
  const D = Array.from({ length: 8 }, () => ({ on: false })), blobs = Array.from({ length: ND }, () => ({ t: 99 }));
  let nb = 0, nd = 0, spin = 0;
  const ring = mesh(new T.RingGeometry(0.6, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, fl);
  ring.castShadow = false;
  ring.renderOrder = 21;
  let rt = 9;
  return {
    g,
    fl,
    U,
    drip(v = 0) {
      Object.assign(D[nd++ % 8], { on: true, y: TIP - 0.1, v });
    },
    falling: () => D.some((d) => d.on),
    swirl(I, tau) {
      Object.assign(blobs[nb++ % ND], { t: 0, I, tau, a: Math.random() * 6.28 });
      rt = 0;
    },
    still() {
      for (const b of blobs) b.t = 99;
      for (const d of D) d.on = false;
    },
    tick(dt, slow, V_, onLand) {
      const f = dt * slow, top = surface(V_);
      U.time.value += f * (calm ? 0.3 : 1);
      spin = calm ? 0.3 : 1;
      if (Math.abs(top - lastTop) > 2e-3) {
        lastTop = top;
        fill(top, spin);
        U.top.value = top;
      }
      fl.updateMatrixWorld();
      U.eye.value.copy(stage.camera.position);
      fl.worldToLocal(U.eye.value);
      bar.rotation.y -= f * 14 * (calm ? 0.2 : 1);
      const k = clamp(1 - V_ / 25, 0, 1);
      col.scale.y = Math.max(1e-3, 0.07 + (TUBE[1] - TUBE[0] - 0.3) * k);
      D.forEach((d, i) => {
        if (d.on) {
          d.v += 13 * f;
          d.y -= d.v * f;
          if (d.y < top + 0.58 - 0.14) {
            d.on = false;
            onLand(d);
          }
        }
        const s = d.on ? 0.085 : 0, st = clamp(1 + (d.v || 0) * 0.05, 1, 1.4);
        drops.setMatrixAt(i, M4.compose(P.set(0, d.y || 0, 0), Q.identity(), S3.set(s / Math.sqrt(st), s * st, s / Math.sqrt(st))));
      });
      drops.instanceMatrix.needsUpdate = true;
      blobs.forEach((b, i) => {
        b.t += f;
        const on = b.t < b.tau * 6, a = b.t;
        U.blob.value[i].set((b.a || 0) + a * 3.6, top - 0.1 - (top - 0.3) * (1 - Math.exp(-a * 1.5)) * 0.85, 0.1 + 0.55 * (1 - Math.exp(-a * 1.3)), on ? b.I * Math.exp(-a / b.tau) : 0);
        U.size.value[i].set(0.1 + 0.23 * (1 - Math.exp(-a * 1.2)), 1 + 6.5 * (1 - Math.exp(-a * 1.2)));
      });
      rt += f;
      const u = clamp(rt * 1.6, 0, 1), R = rIn(top) * 0.95;
      ring.visible = u < 1;
      ring.position.y = top + 0.012;
      ring.scale.setScalar(0.12 + R * u);
      ring.material.opacity = 0.7 * (1 - u);
    }
  };
}
function makeLens(stage) {
  const g = new T.Group(), R = 1.38, brass = new T.MeshStandardMaterial({ color: "#d8a640", metalness: 0.9, roughness: 0.25 });
  mesh(new T.TorusGeometry(R + 0.05, 0.085, 16, 72), brass, 0, 0, 0, g);
  mesh(new T.CylinderGeometry(0.06, 0.06, 1.9, 14), brass, 0, -R - 0.95, 0, g);
  const U = { room: useRoomTexture(), lum: LUM, lampc: LAMP, grow: { value: 0 }, off: { value: 0 }, flow: { value: 0 }, time: { value: 0 }, tension: { value: 0 } };
  const d = new T.Mesh(new T.CircleGeometry(R, 64), new T.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 pp;void main(){pp=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 pp;uniform float grow,off,flow,time,tension;${ROOM}
    float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
    float shape(vec2 q){float d=1e3;float r=.13+.20*grow,y=.50-.10*grow-.42*grow*grow;float wob=sin(time*9.)*.012*tension;vec2 c=vec2(wob,y);float ball=length((q-c)*vec2(1.+.10*grow,1.-.07*grow))-r;float neck=max(abs(q.x)-(.115-.085*smoothstep(.72,1.,grow)),max(q.y-.72,y-q.y));d=smin(ball,neck,.10);if(off>0.){d=length((q-vec2(0.,.62))*vec2(1.,1.3))-.10;float yy=-.02-off*2.2;float sq=1.+.12*sin(off*22.);d=min(d,length((q-vec2(0.,yy))*vec2(sq,1./sq))-.32);}
      if(flow>.01){float w=.11+.018*sin(q.y*9.+time*30.)+.012*sin(q.y*17.+time*47.);d=mix(d,min(d,max(abs(q.x)-w,q.y-.72)),step(.5,flow));}return d;}
    void main(){vec2 p=pp*.812;float r=length(p)/1.12;vec3 bg=roomAt(vec3(p.x*.55+.22,p.y*.45+.02,-1.),4.2)*.55+vec3(.05,.10,.12)*lum;vec3 c=bg;float t=max(abs(p.x)-(.17+.05*smoothstep(.7,1.2,p.y)),.60-p.y);
      if(t<0.){float x=p.x/.22;c=mix(bg*1.1,vec3(.75,.93,.97)*lum*.75,.35+.45*pow(abs(x),3.));c+=smoothstep(.12,.0,abs(x+.45))*lum*.55;}
      float d=shape(p);if(d<.0){float e=.012;vec2 n=vec2(shape(p+vec2(e,0.))-shape(p-vec2(e,0.)),shape(p+vec2(0.,e))-shape(p-vec2(0.,e)));n/=max(length(n),1e-4);float k=clamp(1.+d/.22,0.,1.);vec3 N=normalize(vec3(n*k*k,sqrt(max(.02,1.-k*k*k*k))));vec3 rf=vec3(-N.x*1.15+p.x*.2,-N.y*1.05,-1.);vec3 b=roomAt(rf,1.7);float f=pow(1.-N.z,2.4);vec3 R3=reflect(vec3(0.,0.,-1.),N);c=b*vec3(.90,.99,1.02)*(1.-.62*smoothstep(.72,1.,k))+roomAt(R3,1.8)*f*.55+panes(R3,.05)*lum*1.4+vec3(.75,.93,1.)*lum*.10;c+=lum*.35*smoothstep(.0,-.02,d)*smoothstep(-.05,-.02,d);}
      else c*=1.-.32*exp(-d*12.);c+=vec3(1.,.25,.55)*tension*.10*smoothstep(.4,1.,r);float gl=smoothstep(.06,.0,abs(p.x*.8+p.y*.6-.72))*.10+smoothstep(.025,.0,abs(p.x*.8+p.y*.6-.60))*.10;c+=lum*gl;c*=1.-.35*smoothstep(.8,1.,r);gl_FragColor=vec4(c,1.);${OUT}}` }));
  g.add(d);
  d.userData.fit = false;
  const back = mesh(new T.CircleGeometry(R + 0.05, 48).rotateY(Math.PI), paint("#8a5a32"), 0, 0, -0.03, g);
  void back;
  mesh(turned([[0, 0], [0.62, 0, 0.05], [0.62, 0.12, 0.05], [0.12, 0.22, 0.06], [0, 0.22]], 40), brass, 0, -R - 1.92, 0, g);
  void stage;
  return { g, U, R, foot: R + 1.92 };
}
function makePlot() {
  const g = new T.Group(), W = 5.3, H = 4.1, wood = paint("#8a5a32", { roughness: 0.5, clearcoat: 0.3 });
  mesh(box(W + 0.24, H + 0.24, 0.16, 0.06), wood, 0, H / 2 + 0.95, 0, g);
  for (const s of [-1, 1]) mesh(box(0.14, 1.4, 0.14, 0.04), wood, s * W * 0.36, 0.65, -0.05, g);
  const c = document.createElement("canvas");
  c.width = 1325;
  c.height = 1025;
  const x = c.getContext("2d"), t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const f = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
  f.position.set(0, H / 2 + 0.95, 0.09);
  g.add(f);
  const X = (v) => 130 + v / 25 * 1140, Y = (p) => 900 - p / 14 * 790;
  let last = { pts: [], ghost: null, end: null, name: "" };
  const word = (s, px, py, size, col, al = "center", max = 900, wt = 700) => {
    s = tr(s);
    x.font = `${wt} ${size}px ${FONT}`;
    const w = x.measureText(s).width;
    if (w > max) x.font = `${wt} ${size * max / w}px ${FONT}`;
    x.textAlign = al;
    x.textBaseline = "middle";
    x.fillStyle = col;
    x.fillText(s, px, py);
  };
  const draw = () => {
    const { pts, ghost, end, name } = last, q = x.createLinearGradient(0, 0, 0, 1025);
    q.addColorStop(0, "#15213c");
    q.addColorStop(1, "#0c1326");
    x.fillStyle = q;
    x.fillRect(0, 0, 1325, 1025);
    const b = x.createLinearGradient(0, Y(14), 0, Y(8.2));
    b.addColorStop(0, "#ff2f92aa");
    b.addColorStop(0.75, "#ff5fb055");
    b.addColorStop(1, "#ff8fc800");
    x.fillStyle = b;
    x.fillRect(X(0), Y(14), X(25) - X(0), Y(8.2) - Y(14));
    x.strokeStyle = "#ffffff1f";
    x.lineWidth = 2;
    for (let p = 0; p <= 14; p += 2) {
      x.beginPath();
      x.moveTo(X(0), Y(p));
      x.lineTo(X(25), Y(p));
      x.stroke();
      word(String(p), 108, Y(p), 40, "#c7d2ee", "right");
    }
    for (let v = 0; v <= 25; v += 5) {
      x.beginPath();
      x.moveTo(X(v), Y(0));
      x.lineTo(X(v), Y(14));
      x.stroke();
      word(String(v), X(v), 936, 40, "#c7d2ee");
    }
    x.strokeStyle = "#7fe08a";
    x.setLineDash([14, 12]);
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(X(0), Y(7));
    x.lineTo(X(25), Y(7));
    x.stroke();
    x.setLineDash([]);
    word("Neutral", X(25) - 10, Y(7) - 28, 36, "#a6f0ae", "right", 260);
    word("pH", 108, 62, 50, "#ffffff", "right", 90, 800);
    word("mL of base", X(25), 990, 42, "#ffffff", "right", 420);
    word(name, X(0), 990, 42, "#ffe9a8", "left", 560);
    word("Pink", X(0) + 18, Y(12.6), 46, "#ffd3e8", "left", 260, 800);
    const line = (a, col, w, glow) => {
      if (a.length < 2) return;
      x.strokeStyle = col;
      x.lineWidth = w;
      x.lineJoin = x.lineCap = "round";
      if (glow) {
        x.shadowColor = col;
        x.shadowBlur = 22;
      }
      x.beginPath();
      a.forEach(([v, p], i) => i ? x.lineTo(X(v), Y(p)) : x.moveTo(X(v), Y(p)));
      x.stroke();
      x.shadowBlur = 0;
    };
    if (ghost) line(ghost, "#ffffff40", 7);
    line(pts, "#ffd34d", 11, true);
    const e = pts.at(-1);
    if (e) {
      x.fillStyle = e[1] > 8.2 ? "#ff4fa3" : "#ffffff";
      x.shadowColor = x.fillStyle;
      x.shadowBlur = 26;
      x.beginPath();
      x.arc(X(e[0]), Y(e[1]), 17, 0, 7);
      x.fill();
      x.shadowBlur = 0;
    }
    if (end) {
      x.strokeStyle = "#ff9fcd";
      x.lineWidth = 4;
      x.setLineDash([6, 10]);
      x.beginPath();
      x.moveTo(X(end), Y(0));
      x.lineTo(X(end), Y(14));
      x.stroke();
      x.setLineDash([]);
    }
    t.needsUpdate = true;
  };
  onLang(draw);
  draw();
  return { g, show(o) {
    last = { ...last, ...o };
    draw();
  } };
}
function createDropFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.9;
  s.add(stage.makeSky([0.22, 0.1, 0.18], 5));
  const sun = new T.DirectionalLight("#fff4de", 2.6);
  sun.position.set(-4, 8, 9);
  s.add(sun);
  const root = new T.Group();
  s.add(root);
  const N = 260, ball = new T.InstancedMesh(new T.SphereGeometry(1, 18, 12), new T.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.6 }), N);
  ball.frustumCulled = false;
  for (let i = 0; i < N; i++) ball.setColorAt(i, C.set("#fff"));
  root.add(ball);
  const RED = "#e8392f", WHT = "#f4f7fb", YEL = "#ffc93d", GRN = "#5fc98a", PNK = "#ff4fa3", GRY = "#cfd6e2";
  const L = [...Array(6)].map(() => {
    const l = label(0.95, 640, 62);
    l.base = l.scale.clone();
    l.visible = false;
    s.add(l);
    return l;
  }), fade = (v, d) => ease(clamp(v / d, 0, 1)), sd = (i) => {
    const v = Math.sin(i * 127.1) * 43758.5;
    return v - Math.floor(v);
  };
  let mt = 0, spots = [];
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
      }, H = (x, y, r = 0.2) => put(x, y, 0.1, r, YEL, "Hydrogen ion"), OH = (x, y, a = 0.6, k = 1) => {
        put(x, y, 0, 0.3 * k, RED, "Hydroxide ion");
        put(x + Math.cos(a) * 0.32 * k, y + Math.sin(a) * 0.32 * k, 0.05, 0.18 * k, WHT);
      }, W2 = (x, y, a = 0, k = 1) => {
        put(x, y, 0, 0.28 * k, RED, "Water");
        for (const q of [0.9, 2.25]) put(x + Math.cos(a + q) * 0.3 * k, y + Math.sin(a + q) * 0.3 * k, 0.05, 0.18 * k, WHT);
      };
      const cols = tall ? 3 : 5, spot = (i) => [(i % cols - (cols - 1) / 2) * (tall ? 1.75 : 1.9) + Math.sin(t * 0.7 + i) * 0.12, -1.7 + Math.floor(i / cols) * (tall ? 1.15 : 1.5) + Math.cos(t * 0.6 + i * 2) * 0.12], M = tall ? 9 : 10;
      if (mt < a1) {
        for (let i = 0; i < M; i++) {
          const [x, y] = spot(i);
          H(x, y, 0.24 * fade(mt - i * 0.15, 0.5));
          put(x + 0.62, y - 0.3, -0.3, 0.26 * fade(mt - i * 0.15, 0.5), GRN, "Chloride ion");
        }
        say(0, ["Acid", "full of hydrogen ions"], 0, -3.3);
      } else if (mt < a3) {
        const u = mt - a1, done = mt >= a2 ? M : clamp((u - 0.8) / (a2 - a1 - 2), 0, 1) * (M - 1), last = mt >= a2;
        for (let i = 0; i < M; i++) {
          const [x, y] = spot(i), k = clamp(done - i, 0, 1), e = ease(clamp((k - 0.2) / 0.6, 0, 1));
          if (k <= 0) H(x, y, 0.24);
          else if (e < 1) {
            H(x, y, 0.24);
            OH(mix(x + (sd(i) - 0.5) * 1.5, x - 0.3, e), mix(4.6, y, e));
          } else W2(x - 0.1, y, 0.1 + i, 1);
        }
        if (last) {
          const v = mt - a2, e = ease(clamp((v - 1.2) / 1.6, 0, 1));
          OH(mix(0, tall ? 0.1 : 0.2, e), mix(4.6, 0.55, e), 0.6 + t, 1.25);
          const g = ease(clamp((v - 2.8) / 1.2, 0, 1));
          for (let i = 0; i < 16; i++) {
            const a = i * 0.3927 + t * 0.3, r = (tall ? 2.5 : 4.2) * (0.5 + 0.5 * sd(i));
            put(Math.cos(a) * r, 0.5 + Math.sin(a) * r * 0.62, -0.8, 0.22, g > 0.02 ? "#" + C2.set(GRY).lerp(C.set(PNK), g).getHexString() : GRY, "Indicator");
          }
        }
        say(0, last ? ["One hydroxide too many", "the indicator turns pink"] : ["Base brings hydroxide", "together they make water"], 0, -3.3);
      } else if (mt < a4) {
        const u = mt - a3;
        for (let i = 0; i < 6; i++) {
          const x = (i % 3 - 1) * (tall ? 1.8 : 2.6) + Math.sin(t * 0.5 + i) * 0.1, y = -1.1 + Math.floor(i / 3) * 2 + Math.cos(t * 0.5 + i) * 0.1, k = clamp(u - 1.4 - i * 0.8, 0, 1);
          put(x, y, 0, 0.42, GRN, "Acetate");
          put(x + 0.42, y + 0.22, 0.05, 0.3, GRN);
          if (k < 1) H(x - mix(0.5, 0.9, k), y + mix(0.05, 0.5, k), 0.22);
          if (k > 0) {
            if (k < 1) OH(mix(x - 2, x - 1.2, k), mix(3.8, y + 0.5, k));
            else W2(x - 1.1, y + 0.55, i);
          }
        }
        say(0, ["A weak acid", "keeps its hydrogen in store"], 0, -3.1);
      } else if (mt < a5) {
        const u = mt - a4;
        for (let i = 0; i < 5; i++) {
          const x = (i - 2) * (tall ? 1.35 : 2.3), y = 0.3 + Math.sin(t * 0.6 + i * 1.7) * 0.3 + i % 2 * 0.9 - 0.4, k = i % 2 ? fade(u - 1.6 - i * 0.5, 1.2) : 0;
          put(x, y, 0, 0.42, GRN, "Acetate");
          put(x + 0.42, y + 0.22, 0.05, 0.3, GRN);
          const wx = x - 0.2, wy = y - 1.35;
          if (i % 2) {
            put(wx, wy, 0, 0.28, RED, k > 0.9 ? "Hydroxide ion" : "Water");
            put(wx + 0.3, wy - 0.05, 0.05, 0.18, WHT);
            put(mix(wx - 0.14, x - 0.45, k), mix(wy + 0.27, y + 0.1, k), 0.1, mix(0.18, 0.22, k), k > 0.5 ? YEL : WHT, "Hydrogen ion");
          } else W2(wx, wy, i);
        }
        say(0, ["The salt of a weak acid", "takes hydrogen from water"], 0, -3.1);
      } else {
        const X = tall ? 0 : 3.4;
        [["Sodium chloride", "neutral", "#3f9d46"], ["Sodium acetate", "basic", "#1f7fae"], ["Ammonium chloride", "acidic", "#e0b423"]].forEach(([a, b, c], i) => {
          const x0 = tall ? -1.3 : (i - 1) * X, y0 = tall ? 2.6 - i * 2.2 : 0.8, k = fade(mt - a5 - i * 0.7, 0.8);
          for (let j = 0; j < 40; j++) {
            const q = j * 2.4, r = (tall ? 0.95 : 1.35) * Math.sqrt(j / 40);
            put(x0 + Math.cos(q) * r, y0 + Math.sin(q) * r + Math.sin(t * 1.3 + j) * 0.03, 0, (tall ? 0.16 : 0.21) * k, c, "Water");
          }
          say(i, [a, b], tall ? 1.5 : x0, tall ? y0 : y0 - 2.4, k > 0.5);
        });
      }
      for (let i = n; i < N; i++) ball.setMatrixAt(i, M4.makeScale(0, 0, 0));
      ball.instanceMatrix.needsUpdate = ball.instanceColor.needsUpdate = true;
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/drop-lab.js
import { ACIDS, SALTS, DROP, SHOW, VA, CB, pH, first, pink as pink2, newAcid } from "./drop-chem.js";
import { sound } from "../core/sound.js";
var film = { create: createDropFilm, at: [7, 16, 24, 32, 39], end: 46, captions: [[0, "An acid is full of hydrogen ions. The flask also holds an indicator, and in acid it has no colour."], [7, "Every drop of base brings hydroxide ions. Each one catches a hydrogen ion, and together they make water."], [16, "When all hydrogen ions are gone, the next hydroxide has no partner. It stays, and the indicator turns pink."], [24, "Vinegar is a weak acid: it holds its hydrogen in store and lets go bit by bit. So the pH hardly moves. That is a buffer."], [32, "What is left of a weak acid likes to take hydrogen back from water. Hydroxide is left over, and the water turns basic."], [39, "So not every salt is neutral. It depends on the acid and the base that it was made from."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>An acid and a base cancel each other out, and near the end of that a single drop changes the pH by several steps, which is how chemists measure how much acid there is.</p></div>
<div><h3>How the rounds work</h3><p><b>One drop too many:</b> the class guesses how the colour will change, opens the tap and closes it in time, then goes on drop by drop. The deciding drop falls in slow motion. The result counts the drops that were too many. The amount of acid changes every time.</p><p><b>Vinegar:</b> the same with a weak acid. Compare the two curves on the board.</p><p><b>The salt test:</b> three white salts go into water with universal indicator. Are they all neutral?</p></div>
<div><h3>Three things to try</h3><ul><li><b>Read the curve.</b> Where is it flat, where is it steep? How many drops does the steep part take?</li><li><b>Work it out.</b> Base used times 0.1 mol/L, divided by 20 mL of acid, gives how much acid each litre holds. The result card shows it.</li><li><b>Class against class.</b> The class chart keeps every try. Who gets three perfect flasks in a row?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>Why does the pink vanish again at first?</li><li>Why does nothing seem to happen for so long?</li><li>Why does the curve for vinegar start higher and stay flat?</li><li>A salt is made from an acid and a base. Why is it not always neutral?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Dilute sodium hydroxide irritates, and stronger solutions burn eyes and skin: goggles for everybody, fill the burette below eye level with a small funnel, and wipe up spills. Phenolphthalein solution is flammable. The Royal Society of Chemistry has <a href="https://edu.rsc.org/experiments/microscale-titration-11-16-years/4020614.article">a small and safe titration for pupils</a>. The salt test is described by the <a href="https://chem.washington.edu/lecture-demos/ph-salts-water">University of Washington</a>: use pure sodium chloride, because table salt has additives that spoil it.</p></div>
<div><h3>Where it fits</h3><p>High school: neutralisation, titration curves, weak acids, buffers and salts in water (AP Chemistry 4.6, 8.5 and 8.8). In the Georgian exam programme it belongs to 4.2 (reactions of ions in water, pH and hydrolysis of salts).</p></div>
<div><h3>What is real and what is simplified</h3><p>The pH of every drop is calculated exactly: 20 mL of acid, 30 mL of water, base of 0.1 mol/L and drops of 0.05 mL. The curve and the jump at the end are what a pH meter would show. Drops and liquid are drawn larger than life. In real life the pink fades slowly, because carbon dioxide from the air makes a little acid. The pH values of the salts are for about 0.1 mol/L.</p></div>`;
var LEARNED = ["Acid and base cancel each other out and make salt and water.", "Near the end, one drop changes the pH by several steps.", "Weak acids act as a buffer, and their salts make water basic."];
var ASK = [
  { q: "Why does the pink vanish again at the beginning?", right: "The acid that is left uses up the base", wrong: ["The indicator is used up", "The light bleaches it"], why: "Where the drop falls, there is too much base for a moment. After mixing, the acid wins again, until it is used up." },
  { q: "You needed twice as much base for another flask. What does that say?", right: "It holds twice as much acid", wrong: ["It holds half as much acid", "It was twice as warm"], why: "Every bit of acid needs its own bit of base. Twice the base means twice the acid." },
  { q: "The vinegar curve is flat for a long time. What is that called?", right: "A buffer", wrong: ["A catalyst", "A crystal"], why: "Vinegar keeps hydrogen in store and lets go only bit by bit. So the pH hardly moves. Blood works with buffers too." },
  { q: "Sodium acetate comes from a weak acid and a strong base. Its water is…", right: "Basic", wrong: ["Acidic", "Exactly neutral"], why: "The strong side wins. What is left of the weak acid takes hydrogen from water, and hydroxide is left over." }
];
function saltDish(k) {
  const g = new T2.Group(), F = SALTS[k];
  mesh2(turned2([[0, 0.03], [0.46, 0.03, 0.05], [0.7, 0.28, 0.05], [0.74, 0.29], [0.74, 0.32], [0.67, 0.33, 0.03], [0.44, 0.1, 0.06], [0, 0.09]], 40), paint2("#3a4a5c", { roughness: 0.35, clearcoat: 0.7 }), 0, 0, 0, g);
  const s = new T2.SphereGeometry(0.5, 26, 12, 0, 6.2832, 0, 1.5708), p = s.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setY(i, Math.max(0, y * 0.62 + Math.sin(x * 29 + z * 13) * 0.018));
  }
  s.computeVertexNormals();
  mesh2(s, new T2.MeshStandardMaterial({ color: "#fbfcff", roughness: 0.8 }), 0, 0.1, 0, g);
  const t = print2(560, 176, (c, w, h) => {
    c.fillStyle = "#173a63";
    c.beginPath();
    c.roundRect(2, 2, w - 4, h - 4, 34);
    c.fill();
    c.fillStyle = "#fff";
    let z = 92;
    c.font = `800 ${z}px ${FONT2}`;
    const m = c.measureText(F.sym).width;
    if (m > w - 50) c.font = `800 ${z * (w - 50) / m}px ${FONT2}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(F.sym, w / 2, h / 2 + 6);
  }), l = new T2.Mesh(new T2.PlaneGeometry(1.4, 0.44), new T2.MeshStandardMaterial({ map: t, roughness: 0.5, transparent: true }));
  l.position.set(0, 0.18, 0.8);
  l.rotation.x = -0.32;
  g.add(l);
  g.userData = { mouth: 0.8, hit: [0.78, 0.9] };
  return g;
}
var drop_lab_default = {
  id: "drop",
  title: "One drop too many",
  blurb: "One single drop turns the whole glass pink. Can you stop in time?",
  topic: "Neutralising and titration",
  thumb: "assets/drop.jpg",
  mood: true,
  lamp: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { mode: "titr", phase: "bet", acid: "hcl", t: 0, n: 0, ca: newAcid(), open: false, story: true, joy: 0, over: false, shown: 0, slow: 1, d: null, tried: 0, right: 0 };
    let data = store.get("drop", {}), cleared = null, res = null, times = 0, asks = 0, narrow = false, table = "", pts = [], ghost = null, end = 0, drawn = -1, beat = 0, flow = 0, aid = 0, K = 1;
    if (!data || typeof data !== "object" || Array.isArray(data)) data = {};
    data.runs = Array.isArray(data.runs) ? data.runs.filter((r) => r && ACIDS[r.a] && Number.isFinite(r.o) && Number.isFinite(r.v)).slice(-24) : [];
    const rig = makeRig(stage), lens = makeLens(stage), plot = makePlot(), shelf = new T2.Group(), rigG = new T2.Group(), fx = createBlaze(group, stage, { flames: 1, sparks: 4, puffs: 10, drops: 50 }), party = createParty(group), look = V2(0, 3, 0), B = V2();
    rigG.add(rig.g);
    group.add(rigG, lens.g, plot.g, shelf);
    const tail = mesh2(new T2.BufferGeometry(), new T2.MeshBasicMaterial({ color: "#ffe9a8", transparent: true, opacity: 0.55, depthWrite: false }), 0, 0, 0, group);
    tail.castShadow = false;
    tail.userData.fit = false;
    const glasses = [0, 1, 2].map((i) => {
      const q = makeGlassful(stage);
      shelf.add(q.g);
      return Object.assign(q, { i, salt: null });
    });
    const valve = new T2.Group(), key = mesh2(box2(0.62, 0.17, 0.15, 0.06), paint2("#1b63c9", { roughness: 0.3, clearcoat: 0.9 }), 0, 0, 0.16, valve);
    mesh2(new T2.CylinderGeometry(0.13, 0.13, 0.34, 20).rotateX(Math.PI / 2), paint2("#eef2f5", { roughness: 0.3 }), 0, 0, 0, valve);
    valve.userData = { mouth: 0.3, hit: [0.55, 0.7] };
    const Vb = () => S.n * DROP, A = () => ACIDS[S.acid], now = (n) => pH((n ?? S.n) * DROP, S.ca, A().ka), save = () => store.set("drop", data), best = () => data.runs.length ? Math.min(...data.runs.map((r) => r.o)) : null, go = (p) => {
      S.phase = p;
      S.t = 0;
      lay();
      refresh();
    }, show = () => {
      const t = S.mode === "titr";
      rigG.visible = lens.g.visible = plot.g.visible = tail.visible = t;
      shelf.visible = !t;
    };
    const mouths = glasses.map((q) => ({ q, x: 0, z: 0, top: GH, r: 1.3, bottom: () => GH - 0.6, label: "the glass" })), hands = createHands({ stage, elephant, group, rules: { depth: 1.4, reach: 3, say: (s) => ui.note(s, 4), refuse: (i, t) => t?.q?.salt ? "This glass has a salt already." : "", loud: () => false, targets: (i) => i.kind === "drop" ? mouths.filter((t) => !t.q.salt) : [], can: (i) => i.kind === "tap" ? S.mode === "titr" && S.phase === "run" : S.phase === "salt", onTap() {
      tap();
    }, onDrop(i, t) {
      melt(i.key, t.q);
    }, next: () => {
      if (S.phase === "run") return S.d || S.open || pinkNow() ? null : { key: "valve", to: mouths[0], go: assist };
      if (S.phase === "salt") {
        const k = ["nacl", "ace", "amm"].find((k2) => !glasses.some((q) => q.salt === k2)), t = mouths.find((t2) => !t2.q.salt);
        return k && t ? { key: k, to: t } : null;
      }
      return null;
    } } }), items = hands.items;
    hands.add("valve", valve, { kind: "tap", name: "Tap", contact: false });
    for (const k in SALTS) hands.add(k, saltDish(k), { kind: "drop", name: SALTS[k].name, ask: false });
    const pinkNow = () => now() >= SHOW, near = () => now(S.n + 1) >= SHOW && !pinkNow();
    function tap() {
      if (S.phase !== "run" || S.d) return;
      S.open = !S.open;
      aid = 0;
      sound.pop(S.open ? 380 : 260, 0.12, S.open ? 1.5 : 0.7);
      S.wait = 1.5;
      ui.note("");
      refresh();
    }
    function one() {
      if (S.phase !== "run" || S.d || S.open || S.n >= 490) return;
      S.d = { u: 0, big: near() };
      if (S.d.big) {
        S.night = 1;
        beat = 0;
      }
      S.wait = 1.5;
      refresh();
    }
    function assist() {
      const left = first(S.ca, A().ka) - S.n;
      if (left > 8) {
        S.open = true;
        aid = S.n + left - 5;
        refresh();
      } else one();
    }
    function add(I = 1) {
      const p0 = now();
      S.n++;
      const p1 = now(), v = Vb();
      pts.push([v, p1]);
      if (p1 < SHOW) rig.swirl(0.55 * I, 0.2 + 0.95 * clamp2(v / (first(S.ca, A().ka) * DROP), 0, 1) ** 14);
      else rig.swirl(p0 < SHOW ? 1.6 : 0.7, 1.5);
      return p1;
    }
    function finish_() {
      const f = first(S.ca, A().ka), o = Math.max(0, S.n - f);
      data.runs = [...data.runs, { a: S.acid, o, v: +Vb().toFixed(2) }].slice(-24);
      cleared = null;
      save();
      end = f * DROP;
      plot.show({ pts, end });
      S.joy = o ? 1.4 : 2.6;
      if (o < 4) {
        party.burst(B.x, 5, 1, o ? 60 : 130, ["#ff4fa3", "#ffffff", "#ffd34d", "#ff9fcd"]);
        [0, 4, 7, 12].slice(0, o ? 2 : 4).forEach((d, i) => setTimeout(() => sound.note(523 * 2 ** (d / 12), 0.1, 1.2), i * 110));
      } else sound.pop(200, 0.12, 0.7);
      res = { id: ++times, kind: "titr", o, v: Vb(), f };
      go("done");
    }
    function flask(a) {
      if (pts.length > 1 && S.acid !== a) ghost = pts;
      else if (S.mode === "titr" && pts.length > 1 && S.acid === a) ghost = null;
      Object.assign(S, { mode: "titr", acid: a, n: 0, ca: newAcid(), open: false, d: null, shown: 0, slow: 1, night: 0, wait: 0 });
      rig.still();
      pts = [[0, now(0)]];
      drawn = -1;
      end = 0;
      res = null;
      party.clear();
      ui.note("");
      plot.show({ pts, ghost, end: null, name: A().name });
      show();
    }
    function begin() {
      flask("hcl");
      S.story = true;
      go("bet");
    }
    function again() {
      const g = ghost;
      flask(S.acid);
      ghost = g;
      S.story = false;
      go("run");
    }
    function vinegar() {
      flask("vin");
      S.story = false;
      go("run");
    }
    function salts() {
      Object.assign(S, { mode: "salt", story: true, open: false, d: null, right: 0 });
      sound.hiss(0, 900);
      res = null;
      party.clear();
      ui.note("");
      for (const q of glasses) {
        q.salt = q.show = null;
        q.set({ name: "Water", sym: "H₂O", sol: "#3f9d46", dense: 0.4, cloud: "#ffffff" });
      }
      show();
      go("sbet");
    }
    function melt(k, q) {
      const F = SALTS[k];
      q.salt = k;
      const x = q.g.position.x, z = q.g.position.z;
      fx.splash(x, GH - 0.6, z, 16, 2.2);
      fx.steam(x, GH - 0.9, z, 3, 0.4, -0.4, "#ffffff", 0.2);
      q.wait = 0.35;
      q.show = () => {
        if (F.ph !== 7) q.juice.bloom(F.ink);
        q.tag?.({ name: "pH " + F.ph, sym: F.sym });
        sound.note(F.ph === 7 ? 392 : F.ph > 7 ? 523 : 294, 0.12, 1.4);
      };
      S.wait = 2.6;
      refresh();
    }
    const bet = (v, next) => () => {
      S.right = v;
      sound.pop(520, 0.08, 1.3);
      go(next);
    };
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["valve", ...Object.keys(SALTS)],
      extraKeys: [["Add one drop", one]],
      keyName: (i) => i.key === "valve" ? "Turn the tap" : i.name,
      layout(n) {
        narrow = n;
        const R = n ? [-1.35, 0.2] : [-2, -0.1];
        K = n ? 1 : 1.14;
        rigG.position.set(R[0], 0, R[1]);
        rigG.scale.setScalar(K);
        B.copy(rigG.position);
        lens.g.position.set(n ? 1.8 : 0.95, n ? 3.1 : 3.3, n ? 0.9 : 0.9);
        lens.g.children[1].visible = true;
        plot.g.position.set(n ? 0 : 5.95, n ? 5.7 : 0, n ? -4.2 : -2.1);
        plot.g.scale.setScalar(n ? 1.22 : 0.96);
        elephant.group.scale.setScalar(n ? 0.62 : 0.84);
        elephant.place(...n ? [2.6, -2.6, -0.3] : [-6.2, -1.7, 0.5]);
        elephant.brush.visible = false;
        elephant.wear(true);
        const c = lens.g.position, a = [R[0] + 0.12, (TIP - 0.08) * K, R[1] + 0.1], pos = [];
        for (const s of [1, -1]) pos.push(a[0], a[1], a[2], c.x - 0.62, c.y + s * 1.27, c.z - 0.04, c.x - 0.62, c.y + s * 1.24, c.z - 0.04);
        tail.geometry.dispose();
        tail.geometry = new T2.BufferGeometry().setAttribute("position", new T2.Float32BufferAttribute(pos, 3));
        tail.material.side = T2.DoubleSide;
        const gx = n ? [-2.05, 0, 2.05] : [-3.1, -0.6, 1.9];
        glasses.forEach((q, i) => {
          q.g.position.set(gx[i], 0, -0.1);
          mouths[i].x = gx[i];
          mouths[i].z = -0.1;
        });
        const L = { valve: [R[0], R[1] + 0.16 * K, (TIP + 0.56) * K] };
        Object.keys(SALTS).forEach((k, i) => {
          L[k] = n ? [(i - 1) * 2.2, 3.4] : [4.2 + i % 2 * 1.9, -0.6 + i * 1.35];
        });
        hands.layout(L);
        lay(true);
      },
      leave() {
        elephant.brush.visible = true;
        elephant.wear(false);
        elephant.group.scale.setScalar(1);
        stage.dim = 0;
        stage.lampPower = 0;
        S.over = true;
        S.open = false;
        sound.hiss(0, 900);
      },
      frame: (n) => ({ tall: n ? 10.6 : 7.4, wide: n ? 7.4 : 16.4, lift: n ? 4.5 : 3.1, z: n ? 0 : 0.2 }),
      tick(dt, t) {
        if (S.over) {
          S.over = false;
          begin();
          elephant.wear(true);
        }
        const f = Math.min(dt, 0.05), p = S.phase;
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        const want = S.night && !calm2 ? 0.26 : 1;
        S.slow += (want - S.slow) * damp2(9, f);
        const g = f * S.slow;
        key.rotation.z += ((S.open ? Math.PI / 2 : 0) - key.rotation.z) * damp2(14, f);
        if (S.mode === "titr") {
          if (S.open) {
            flow += f * 30;
            while (flow >= 1 && S.open) {
              flow--;
              add(0.55);
              S.count = (S.count || 0) + 1;
              if (S.count % 4 === 0) rig.drip(2);
              if (aid && S.n >= aid || S.n >= 490) {
                S.open = false;
                aid = 0;
                sound.pop(260, 0.12, 0.7);
                refresh();
              }
            }
          }
          const U = lens.U;
          U.time.value += g;
          U.flow.value += ((S.open ? 1 : 0) - U.flow.value) * damp2(14, f);
          U.tension.value += ((S.night ? 1 : 0) - U.tension.value) * damp2(5, f);
          if (S.d) {
            const d = S.d;
            if (d.u < 1) {
              d.u += g * (d.big ? 1.55 : 2.4);
              U.grow.value = clamp2(0.25 + 0.75 * d.u, 0, 1);
              U.off.value = 0;
              if (d.big && (beat -= f) <= 0) {
                beat = 0.62;
                sound.note(58, 0.22, 0.35);
                setTimeout(() => sound.note(52, 0.16, 0.3), 170);
              }
              if (d.u >= 1) {
                rig.drip();
                d.fall = 0;
              }
            } else {
              d.fall += g * 1.9;
              U.off.value = Math.min(1, d.fall);
              U.grow.value = 0.05;
              if (!rig.falling()) {
                S.d = null;
                refresh();
              }
            }
          } else {
            U.off.value = U.off.value > 0 && U.off.value < 1 ? Math.min(1, U.off.value + g * 2) : 0;
            U.grow.value += (0.25 - U.grow.value) * damp2(4, f);
          }
          rig.tick(f, S.slow, Vb(), () => {
            if (S.open) return;
            if (S.d && !S.d.done) {
              S.d.done = true;
              const big = S.d.big;
              add();
              const w = B;
              fx.splash(w.x, (0.58 + surface(Vb())) * K, w.z, big ? 10 : 4, big ? 1.5 : 0.9);
              sound.pop(big ? 660 : 820, 0.09, 1.5);
              if (big) {
                S.pay = 1;
                sound.note(262, 0.16, 1.8);
                setTimeout(() => sound.note(392, 0.14, 1.8), 160);
                setTimeout(() => sound.note(523, 0.14, 2), 320);
                setTimeout(() => {
                  S.night = 0;
                }, 900);
              }
              refresh();
            }
          });
          if (drawn !== S.n && (t > (S.next || 0) || !S.open)) {
            drawn = S.n;
            S.next = t + 0.1;
            plot.show({ pts });
          }
          const goal = pinkNow() ? 1.45 * pink2(now()) + 0.06 : 0;
          S.shown += (goal - S.shown) * damp2(goal > S.shown ? S.slow < 0.6 ? 1.3 : 2.4 : 8, f);
          rig.U.all.value = S.shown;
          sound.hiss(S.open ? 0.035 : 0, 3200);
          if (p === "run" && !S.open && !S.d && pinkNow()) {
            S.wait = (S.wait ?? 1.5) - f;
            if (S.wait <= 0) finish_();
          }
        } else {
          for (const q of glasses) {
            q.tick(f, false, false);
            if (q.show && (q.wait -= f) <= 0) {
              q.show();
              q.show = null;
            }
          }
          if (p === "salt" && glasses.every((q) => q.salt) && (S.wait -= f) <= 0) {
            S.joy = 2.4;
            party.burst(-0.6, 5, 0.8, 110, ["#3f9d46", "#1f7fae", "#e0b423", "#ffffff"]);
            res = { id: ++times, kind: "salt" };
            go("done");
          }
        }
        fx.tick(f, S.mode === "titr" ? (0.58 + surface(Vb())) * K : GH - 0.6);
        S.pay = Math.max(0, (S.pay || 0) - f * 0.35);
        stage.dim += ((S.night ? 0.42 : 0) - stage.dim) * damp2(4, f);
        stage.lamp.color.set("#ff6fb4");
        stage.lampAt(B.x, 1.4, B.z + 1.7);
        stage.lampPower += ((S.mode === "titr" ? S.pay * 0.55 + (S.night ? S.shown * 0.3 : 0) : 0) - stage.lampPower) * damp2(6, f);
        const H = hands.held || hands.busy;
        if (H) look.copy(H.pos).setY(H.pos.y + 0.4);
        else if (S.mode === "titr" && ["run", "done"].includes(p)) look.set(B.x, S.d && S.d.u < 1 ? TIP : 1.4, B.z);
        else look.copy(stage.camera.position);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : S.night ? 0.5 : 0, look, slow: S.slow, quiet: ["bet", "sbet"].includes(p) || S.open || !!S.d };
      },
      hint() {
        const p = S.phase;
        if (p === "done") return res.kind === "salt" ? "Three salts, three colours. Only one is neutral." : res.o === 0 ? "Perfect! You stopped at the very drop." : res.o === 1 ? "Only one drop too many. So close!" : `${res.o} drops too many.`;
        if (p === "run") {
          const q = now();
          return S.night ? "This is the one…" : S.open ? S.n > first(S.ca, A().ka) ? "It is pink! Close the tap!" : q > (S.acid === "vin" ? 5.9 : 2.6) ? "The pink stays longer now. Close the tap soon!" : "The pink vanishes again. Get ready to close the tap." : S.n === 0 ? S.acid === "vin" ? "Now vinegar, a weak acid. Open the tap and watch the curve." : "Open the tap. Close it before the pink stays." : pinkNow() ? "It stays pink!" : "Go on, drop by drop. Or open the tap again.";
        }
        return { bet: "In the flask is a clear acid. We add a base. How will the colour change?", sbet: "Three salts, each made from an acid and a base. What will the green water do?", salt: "Put each salt into its own glass." }[p];
      },
      buttons() {
        const p = S.phase, b = (label2, fn, main) => ({ label: label2, go: fn, main });
        if (p === "bet") return [b("Slowly, bit by bit", bet(0, "run")), b("All at once", bet(1, "run")), b("Not at all", bet(0, "run"))];
        if (p === "sbet") return [b("Stay green in all", bet(0, "salt")), b("Change in some", bet(1, "salt"))];
        if (p === "run") return S.night ? [] : [{ label: S.open ? "Close the tap" : "Open the tap", main: S.open || S.n === 0, go: tap }, ...S.open || S.n === 0 ? [] : [b("One drop", one, true)]];
        if (p === "done") return res.kind === "salt" ? [b("Back to the flask", again), b("Show the result", () => ui.ending.reopen(), true)] : [b("Another flask", again), ...S.story ? [] : [b(S.acid === "hcl" ? "Try vinegar" : "Strong acid", S.acid === "hcl" ? vinegar : () => {
          flask("hcl");
          go("run");
        })], b("Show the result", () => ui.ending.reopen(), true)];
        return [];
      },
      step() {
        const i = { bet: 1, run: pinkNow() ? 3 : 2, sbet: 1, salt: 2 }[S.phase];
        return S.story && i ? [i, S.mode === "titr" ? 3 : 2] : null;
      },
      restart: () => S.phase === "run" && S.n && !S.open && !S.d ? () => {
        S.story ? begin() : again();
      } : S.phase === "salt" && !hands.busy && !hands.held ? salts : null,
      done: () => ({ bet: "What do you think? Press one of the answers.", sbet: "What do you think? Press one of the answers." })[S.phase] || (S.open ? "Close the tap before the pink stays." : "Nothing to do yet. Just watch."),
      finish() {
        if (S.phase !== "done" || !res) return null;
        if (lab.card?.id === res.id) return lab.card;
        const next = [{ title: "Vinegar", blurb: "A weak acid draws a different curve", thumb: "assets/drop-vinegar.jpg", go: vinegar }, { title: "The salt test", blurb: "Is every salt neutral?", thumb: "assets/drop-salt.jpg", go: salts }, { title: "Why all at once?", blurb: "Count the partners", thumb: "assets/drop-film.jpg", go: () => ui.film() }], base = { id: res.id, learned: LEARNED, next };
        if (res.kind === "salt") return lab.card = { ...base, n: 1, unit: "", label: "of three salts is neutral. The bars show the pH.", say: S.right ? "You guessed right: not every salt is neutral." : "Surprise! Not every salt is neutral.", bars: ["ace", "nacl", "amm"].map((k) => ({ name: SALTS[k].name, v: SALTS[k].ph, text: "pH " + SALTS[k].ph, fill: SALTS[k].ink, main: k === "nacl" })), ask: ASK[3] };
        const c = (res.f - 0.5) * DROP * CB / VA, run = data.runs.filter((r) => r.a === S.acid), prev = run.at(-2), top = Math.min(...run.map((r) => r.o)), M = Math.max(4, res.o, prev?.o || 0);
        void M;
        return lab.card = { ...base, n: res.o, unit: "", label: res.o === 1 ? "drop too many" : "drops too many", say: (S.story ? S.right ? "You guessed right: it happened all at once. " : "Surprise: it happened all at once. " : "") + `The acid has ${c.toFixed(3)} mol/L.`, bars: [{ name: "Base used", v: res.v, text: res.v.toFixed(2) + " mL", fill: "#ff4fa3", main: true }, { name: "Exactly enough", v: res.f * DROP, text: (res.f * DROP).toFixed(2) + " mL", fill: "#7fe08a" }, ...prev ? [{ name: "Best of the class", v: Math.max(0.01, top), text: top === 1 ? "1 drop" : top + " drops", fill: "#ffd34d" }] : []], ask: S.acid === "vin" ? ASK[2] : ASK[asks++ % 2] };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(B.x, 5, 1, 50);
      },
      stats: () => S.mode === "titr" ? [[Vb().toFixed(2) + " mL", "base added"], ["pH " + now().toFixed(1), "in the flask"], [best() === null ? "–" : best() + "", "best: drops too many"]] : [[glasses.filter((q) => q.salt).length + " / 3", "salts tested"], ["pH 7", "pure water"], [best() === null ? "–" : best() + "", "best: drops too many"]],
      chart: { empty: "Every flask of the class lands here. Zero drops too many is perfect.", count: () => data.runs.length, canUndo: () => !!cleared, clear() {
        if (cleared) {
          data = cleared;
          cleared = null;
        } else {
          cleared = data;
          data = { runs: [] };
        }
        save();
      }, html: () => [...data.runs].reverse().map((r) => `<li><div class="t"><span>${ACIDS[r.a].name}</span><strong>${r.o === 1 ? "1 drop" : r.o + " drops"}</strong></div><div class="b"><i style="width:${clamp2(r.o * 4, 2, 100)}%;background:${r.o ? "#ff4fa3" : "#7fe08a"}"></i></div></li>`).join("") },
      debug: { S, begin, tap, one, again, vinegar, salts, rig, lens, first: () => first(S.ca, A().ka), set(n) {
        S.n = 0;
        pts = [[0, now(0)]];
        while (S.n < n) {
          S.n++;
          pts.push([Vb(), now()]);
        }
        drawn = -1;
        refresh();
      }, data: () => data }
    };
    function lay(now_) {
      const id = [S.mode, narrow].join();
      if (id === table && !now_) return;
      table = id;
      hands.only(S.mode === "titr" ? ["valve"] : Object.keys(SALTS), now_);
    }
    pts = [[0, now(0)]];
    plot.show({ pts, name: A().name });
    show();
    return lab;
  }
};
export {
  drop_lab_default as default
};
