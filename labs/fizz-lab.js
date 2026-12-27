// app/labs/fizz-lab.js
import * as T2 from "three";
import { V as V2, clamp as clamp2, mix as mix2, damp as damp2, ease as ease2, calm as calm2, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";
import { createBlaze } from "../core/blaze.js";

// app/core/fizz.js
import * as T from "three";
import { V, clamp, mix, damp, ease, calm } from "../core/util.js";
import { mesh, paint, box, turned, clearGlass, print, write, useRoomTexture } from "../core/kit.js";
import { label } from "../core/rice.js";
import { LUM, LAMP, ROOM } from "../core/stage.js";
import { FBM } from "../core/blaze.js";
var M4 = new T.Matrix4();
var Q = new T.Quaternion();
var P = V();
var S3 = V();
var C = new T.Color();
var OUT = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
var PLAT = 2.06;
var MOUTH = PLAT + 1.5;
var STEPS = { x: 2.72, w: 0.98, top: 2.42, drop: 0.42, n: 6 };
var HUES = ["#ff5a4f", "#ff9233", "#ffc832", "#5cc95a", "#2fb8c6", "#4a86f0", "#9a63e8", "#f062ad"];
var stepY = (i) => i >= STEPS.n ? 0 : STEPS.top - STEPS.drop * i;
var ball;
var balloonGeo = () => {
  if (ball) return ball;
  const g = new T.BufferGeometry(), R = 34, S = 44, p = [], id = [];
  for (let j = 0; j <= R; j++) for (let i = 0; i <= S; i++) p.push(i / S * Math.PI * 2, j / R, 0);
  for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) {
    const a = j * (S + 1) + i, b = a + S + 1;
    id.push(a, b, a + 1, a + 1, b, b + 1);
  }
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setIndex(id);
  return ball = g;
};
function makeBalloon(hex) {
  const U = { room: useRoomTexture(), lum: LUM, lampc: LAMP, r: { value: 0.24 }, wob: { value: 0 }, time: { value: 0 }, lean: { value: 0 }, col: { value: new T.Color(hex) } };
  const m = new T.Mesh(balloonGeo(), new T.ShaderMaterial({
    uniforms: U,
    side: T.DoubleSide,
    vertexShader: `uniform float r,wob,time,lean;varying vec3 n,w;varying float k;
    vec2 prof(float t){float q=clamp(t/.13,0.,1.);if(t<.13)return vec2(.19-.05*smoothstep(0.,.35,q),q*.20);float u=(t-.13)/.87,f0=asin(min(.98,.14/r)),f=mix(f0,3.14159,u),el=mix(1.55,1.06,smoothstep(.24,.62,r));return vec2(r*sin(f)*(1.-.13*sin(3.14159*min(u*1.7,1.)))+.0,.20+r*(cos(f0)-cos(f))*el);}
    void main(){float a=position.x,t=position.y;vec2 c=prof(t),d=prof(min(1.,t+.004))-prof(max(0.,t-.004));vec2 e=normalize(vec2(d.y,-d.x)+1e-6);float wv=1.+wob*(.05*sin(c.y*4.6-time*13.)+.035*sin(a*2.+time*9.));vec3 q=vec3(cos(a)*c.x*wv,c.y,sin(a)*c.x*wv);q.x+=lean*c.y*c.y;k=t;
      n=normalize(mat3(modelMatrix)*vec3(cos(a)*e.x,e.y,sin(a)*e.x));vec4 g=modelMatrix*vec4(q,1.);w=g.xyz;gl_Position=projectionMatrix*viewMatrix*g;}`,
    fragmentShader: `uniform float r;uniform vec3 col;varying vec3 n,w;varying float k;${ROOM}
    void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);if(dot(N,v)>0.)N=-N;const vec3 S=vec3(-.876,.428,.169);float nv=max(dot(-v,N),0.),fr=pow(1.-nv,2.6),full=smoothstep(.3,1.05,r),neck=smoothstep(.30,.08,k),tip=smoothstep(.93,1.,k);
      vec3 thin=mix(col,sqrt(col),.55*full);vec3 rr=refract(v,N,.92);vec3 back=lum*mix(vec3(.50,.33,.20),vec3(.46,.52,.50),smoothstep(-.7,.7,rr.y+N.y*.5))*(.75+.35*dot(N,vec3(-.6,.3,.5)))*.75+roomAt(rr,-1.)*.16;float sun=max(dot(N,S),0.),thru=pow(max(dot(-N,S)*.5+.62,0.),2.2);
      vec3 c=col*lum*(.20+.62*sun)+thin*back*(.18+.52*full)*(1.-.75*fr)*(1.-neck*.8);c+=thin*lum*thru*(.20+.34*full)*(1.-neck);c+=col*lum*.22*fr;c=mix(c,col*lum*(.22+.45*sun),max(neck*.75,tip*.45));
      vec3 R=reflect(v,N);c+=panes(R,.035)*lum*(.75+.5*fr)+roomAt(vec3(R.xy,-abs(R.z)-.02),1.4)*.42*fr;vec3 R2=reflect(v,-N);c+=lum*thin*.22*full*pow(max(dot(R2,vec3(.876,-.428,.169)),0.),6.);c+=col*lampc*.16*(.4+max(dot(N,normalize(vec3(.5,-.4,.6))),0.));gl_FragColor=vec4(c,1.);${OUT}}`
  }));
  m.frustumCulled = false;
  m.castShadow = false;
  m.renderOrder = 3;
  m.userData.fit = false;
  return { m, U };
}
function makeRig(stage) {
  const g = new T.Group(), low = stage.quality > 1, seg = low ? 40 : 64, brass = new T.MeshStandardMaterial({ color: "#d8a640", metalness: 0.92, roughness: 0.24 }), enamel = paint("#f3ead6", { roughness: 0.28, clearcoat: 0.9 }), steel = new T.MeshStandardMaterial({ color: "#c3cad1", metalness: 0.92, roughness: 0.22 }), wood = paint("#8a5a32", { roughness: 0.5, clearcoat: 0.3 });
  mesh(box(4.3, 1.66, 2.5, 0.22), enamel, 0, 0.95, 0, g);
  mesh(box(4.5, 0.16, 2.7, 0.07), brass, 0, 0.1, 0, g);
  mesh(new T.CylinderGeometry(0.5, 0.72, 0.16, 40), brass, 0, 1.84, 0, g);
  mesh(turned([[0, 1.9], [2, 1.9, 0.05], [2.1, 2.02, 0.04], [2.02, 2.06, 0.03], [0, 2.04]], seg), steel, 0, 0, 0, g);
  const RA = 1.12, fan = mesh(new T.PlaneGeometry(3.9, 1.46), new T.MeshStandardMaterial({ roughness: 0.55, map: print(1326, 496, (c, w, h) => {
    c.fillStyle = "#132a4a";
    c.beginPath();
    c.roundRect(0, 0, w, h, 70);
    c.fill();
    c.fillStyle = "#fffaf0";
    c.beginPath();
    c.roundRect(14, 14, w - 28, h - 28, 58);
    c.fill();
    const X = w / 2, Y = h - 40, k = 372;
    for (let i = -20; i <= 20; i++) {
      const a = i / 20 * RA, big = i % 10 === 0, r1 = k + 22, r0 = r1 - (big ? 62 : i % 5 ? 26 : 44);
      c.strokeStyle = i ? "#1b2f4d" : "#0f8a4a";
      c.lineWidth = big ? 9 : 4;
      c.beginPath();
      c.moveTo(X + Math.sin(a) * r0, Y - Math.cos(a) * r0);
      c.lineTo(X + Math.sin(a) * r1, Y - Math.cos(a) * r1);
      c.stroke();
      if (big) {
        const r = r0 - (i ? 62 : 56);
        c.textAlign = "center";
        c.textBaseline = "middle";
        write(c, i > 0 ? "+" + i : i < 0 ? "−" + -i : "0", X + Math.sin(a) * r, Y - Math.cos(a) * r, i ? 88 : 104, i ? "#1b2f4d" : "#0f8a4a", 200, 800);
      }
    }
    c.textAlign = "left";
    write(c, "grams", 60, 78, 66, "#4c5a70", 300);
  }) }), 0, 0.99, 1.262, g);
  fan.castShadow = false;
  fan.material.transparent = true;
  const needle = new T.Group();
  needle.position.set(0, 0.99 - 0.73 + 0.118, 1.3);
  g.add(needle);
  const nd = new T.BufferGeometry();
  nd.setAttribute("position", new T.Float32BufferAttribute([-0.045, -0.1, 0, 0.045, -0.1, 0, 0.01, 1.14, 0, -0.01, 1.14, 0], 3));
  nd.setIndex([0, 1, 2, 0, 2, 3]);
  nd.computeVertexNormals();
  mesh(nd, new T.MeshBasicMaterial({ color: "#d8222c", side: T.DoubleSide }), 0, 0, 0, needle).castShadow = false;
  mesh(new T.CylinderGeometry(0.11, 0.11, 0.05, 24).rotateX(Math.PI / 2), brass, 0, 0, 0, needle);
  const halo = mesh(new T.PlaneGeometry(4.5, 2.05), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, map: print(256, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.filter = "blur(3px)";
    c.strokeStyle = "#39e27a";
    c.lineWidth = 7;
    c.beginPath();
    c.roundRect(24, 24, w - 48, h - 48, 18);
    c.stroke();
  }) }), 0, 0.99, 1.33, g);
  halo.castShadow = false;
  halo.renderOrder = 15;
  const bt = new T.Group();
  bt.position.y = PLAT;
  g.add(bt);
  const shell = new T.Mesh(turned([[0, 0.02], [1.02, 0.02, 0.14], [1.05, 0.74, 0.36], [0.19, 1.2, 0.16], [0.19, 1.46, 0.02], [0.24, 1.49], [0.22, 1.52], [0.145, 1.48, 0.02], [0.14, 1.2, 0.16], [0.99, 0.72, 0.34], [0.97, 0.09, 0.06], [0, 0.08]], seg), clearGlass());
  shell.renderOrder = 20;
  bt.add(shell);
  const U = { room: useRoomTexture(), lum: LUM, lampc: LAMP, time: { value: 0 }, lvl: { value: 0.6 }, foam: { value: 0 }, fizz: { value: 0 }, pile: { value: 0 } }, lg = new T.BufferGeometry(), RS = 22, SG = 44, lp = [], id = [];
  for (let j = 0; j <= RS; j++) for (let i = 0; i <= SG; i++) lp.push(i / SG * Math.PI * 2, j / RS * 1.25, 0);
  for (let j = 0; j < RS; j++) for (let i = 0; i < SG; i++) {
    const a = j * (SG + 1) + i, b = a + SG + 1;
    id.push(a, b, a + 1, a + 1, b, b + 1);
  }
  lg.setAttribute("position", new T.Float32BufferAttribute(lp, 3));
  lg.setIndex(id);
  const liq = new T.Mesh(lg, new T.ShaderMaterial({ uniforms: U, vertexShader: `uniform float lvl,foam,time,fizz;varying vec3 o,w,n;varying float cap;float rin(float y){return y<.44?.965:mix(.965,.135,pow(smoothstep(.40,1.20,y),.92));}void main(){float a=position.x,t=position.y,top=min(lvl+foam,1.44);cap=step(1.001,t);float k=t>1.?1.-(t-1.)/.25:1.,y=t>1.?top:mix(.095,top,t);float b=foam*(.10*sin(a*3.+time*2.)+.08*sin(a*5.-time*3.))*step(.95,t)*k;float R=rin(y)*.985*k;o=vec3(cos(a)*R,y+b,sin(a)*R);n=normalize(mat3(modelMatrix)*(t>1.?vec3(cos(a)*.35*k,1.,sin(a)*.35*k):vec3(cos(a),y>.5?.8:.0,sin(a))));vec4 q=modelMatrix*vec4(o,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`, fragmentShader: `uniform float time,lvl,foam,fizz,pile;varying vec3 o,w,n;varying float cap;${ROOM}${FBM}
    vec3 wor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=vec2(x,y),q=c+vec2(h2(i+c),h2(i+c+41.3))*.8+.1-f;float d=dot(q,q);if(d<a){b=a;a=d;id=h2(i+c+7.);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
    void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);float a=atan(o.z,o.x),R=length(o.xz);vec3 back=roomAt(mix(refract(v,N,.75),vec3(-refract(v,N,.75).x,0.,-1.),.5),1.6);vec3 c=back*vec3(.80,.90,.78)*.62+vec3(.17,.20,.15)*lum;
      float edge=pow(1.-max(dot(-v,N),0.),2.);
      for(int l=0;l<3;l++){float L=float(l),K=8.+L*4.5;vec2 q=vec2(a*R*K+L*3.7,o.y*K*.8-time*(5.+L*3.)*step(.01,fizz));vec2 i=floor(q);q.x+=.25*sin(o.y*14.+i.x*4.);i=floor(q);float h=h2(i+L*17.);vec2 f=fract(q)-.5-vec2(h2(i+3.)-.5,h2(i+9.)-.5)*.4;float r=.13+.24*h2(i+21.),d=length(f)/r;if(h<fizz*.85&&d<1.){float z=sqrt(1.-d*d);c=mix(c,back*.7+vec3(.35,.40,.38)*lum,.35)+lum*(.55*smoothstep(.62,.98,d)+1.1*smoothstep(.30,.0,length(f/r-vec2(-.35,.38))))*(1.-L*.2)*(.5+.5*z);}}
      float wv=.02*sin(a*4.+time*3.)*fizz;float f=smoothstep(lvl-.02+wv,lvl+.015+wv,o.y)*step(.012,foam);if(cap>.5&&foam>.012)f=1.;if(f>0.){vec2 q=cap>.5?o.xz*6.5:vec2(a*5.09,o.y*6.5-time*.9*fizz);vec3 k=wor(q),k2=wor(q*2.1+5.);float wall=smoothstep(.01,.13,k.y-k.x)*.8+.2*smoothstep(.02,.2,k2.y-k2.x);float light=.55+.45*max(dot(N,vec3(-.876,.428,.169)),0.);vec3 fo=mix(vec3(.72,.76,.74),vec3(1.,.995,.97),wall)*lum*light*.92;fo+=lum*.5*smoothstep(.16,.02,length(vec2(k.x-.12,k.z*.02)))*wall;c=mix(c,fo,f*(.9-.25*(1.-wall)));}
      float ph=pile*(.8+.35*n2(vec2(a*5.,2.)));if(o.y<.095+ph)c=vec3(.95,.95,.93)*lum*(.45+.5*max(dot(N,vec3(-.876,.428,.169)),0.))*(.88+.2*n2(vec2(a*40.,o.y*60.)));
      if(cap>.5&&foam<.012)c=mix(c,roomAt(reflect(v,N),1.2),.35);c+=panes(reflect(v,N),.05)*lum*.14+edge*.12*lum;gl_FragColor=vec4(c,1.);${OUT}}` }));
  liq.frustumCulled = false;
  liq.userData.fit = false;
  liq.renderOrder = 2;
  bt.add(liq);
  const bl = makeBalloon("#ff4d5e"), neck = new T.Group();
  neck.position.set(0, MOUTH - 0.06, 0);
  neck.add(bl.m);
  g.add(neck);
  const grains = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, emissive: "#ffffff", emissiveIntensity: 0.25 }), 110);
  grains.frustumCulled = false;
  grains.userData.fit = false;
  grains.castShadow = false;
  g.add(grains);
  const G = Array.from({ length: 110 }, () => ({ l: 9 }));
  let gn = 0, gt = 0;
  const DO = [], DI = [];
  for (let i = 0; i <= 26; i++) {
    const a = i / 26 * Math.PI / 2;
    DO.push(new T.Vector2(Math.max(0, 1.92 * Math.cos(a) ** 0.82), PLAT + 3.05 + 1.86 * Math.sin(a)));
    DI.unshift(new T.Vector2(Math.max(0, 1.86 * Math.cos(a) ** 0.82), PLAT + 3.05 + 1.8 * Math.sin(a)));
  }
  const dome = new T.Mesh(new T.LatheGeometry([new T.Vector2(1.92, PLAT + 0.02), new T.Vector2(1.92, PLAT + 1.5), ...DO, ...DI, new T.Vector2(1.86, PLAT + 1.5), new T.Vector2(1.86, PLAT + 0.02)], seg), clearGlass());
  dome.material.fragmentShader = dome.material.fragmentShader.replace("panes(r,.035)*lum*(.55+.6*f)", "panes(r,.035)*lum*(.26+.2*f)").replace("(.03+.42*f)", "(.02+.16*f)").replace("lum*.55*smoothstep(.80,.93,1.-c)", "lum*.30*smoothstep(.84,.95,1.-c)").replace("smoothstep(.52,.80,1.-c)", "smoothstep(.62,.92,1.-c)").replace("f*.42+e*.40", "f*.20+e*.34");
  dome.renderOrder = 22;
  g.add(dome);
  mesh(new T.TorusGeometry(1.88, 0.055, 12, 72).rotateX(Math.PI / 2), brass, 0, PLAT + 0.05, 0, g);
  mesh(new T.SphereGeometry(0.17, 24, 16), brass, 0, PLAT + 5.02, 0, g);
  const AY = PLAT + 1.02, tube = (pts, r, m) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p)), false, "catmullrom", 0.2), 40, r, 12), m, 0, 0, 0, g);
  tube([[0.4, AY, 0], [1.2, AY, 0], [1.86, AY, 0], [2.5, AY, 0], [2.82, AY - 0.03, 0], [2.92, AY - 0.16, 0], [2.93, AY - 0.34, 0]], 0.062, brass);
  mesh(new T.CylinderGeometry(0.15, 0.15, 0.12, 24).rotateZ(Math.PI / 2), brass, 1.88, AY, 0, g);
  mesh(new T.CylinderGeometry(0.13, 0.13, 0.28, 20), brass, 2.28, AY + 0.06, 0, g);
  const key = new T.Group();
  key.position.set(2.28, AY + 0.25, 0);
  g.add(key);
  mesh(box(0.56, 0.12, 0.14, 0.05), paint("#1b63c9", { roughness: 0.3, clearcoat: 0.9 }), 0, 0, 0, key);
  const st = new T.Group();
  g.add(st);
  for (let i = 0; i < STEPS.n; i++) mesh(box(STEPS.w - 0.02, stepY(i) - 0.04, 1.7, 0.05), i % 2 ? wood : paint("#a26c3e", { roughness: 0.5, clearcoat: 0.3 }), STEPS.x + (i + 0.5) * STEPS.w, (stepY(i) + 0.04) / 2, 0, st);
  const wax = [];
  for (let i = 1; i < STEPS.n; i++) {
    const x = STEPS.x + (i + 0.5) * STEPS.w, y = stepY(i);
    mesh(turned([[0, 0], [0.21, 0, 0.03], [0.21, 0.4, 0.04], [0.17, 0.42], [0, 0.37]], 24), paint(HUES[i], { roughness: 0.4, clearcoat: 0.5 }), x, y, 0.1, st);
    mesh(new T.CylinderGeometry(0.018, 0.018, 0.13, 6), paint("#22201e"), x, y + 0.44, 0.1, st);
    wax.push([x, y + 0.5, 0.14]);
  }
  const FU = { time: { value: 0 }, head: { value: 0 }, tail: { value: 0 }, jet0: { value: 2.8 }, lum: LUM }, W0 = STEPS.x - 0.1, flow = new T.Mesh(new T.PlaneGeometry(8.4, 4.2).translate(W0 + 4.2, 2.1, 0), new T.ShaderMaterial({ uniforms: FU, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `uniform float time,head,tail,jet0;uniform vec3 lum;varying vec2 p;${FBM}
    float hy(float x){float u=(x-${STEPS.x.toFixed(2)})/${STEPS.w.toFixed(2)},i=floor(u),f=fract(u);float a=i<0.?${STEPS.top.toFixed(2)}:i>${STEPS.n - 1}.5?0.:${STEPS.top.toFixed(2)}-${STEPS.drop.toFixed(2)}*i,b=i+1.>${STEPS.n - 1}.5?0.:${STEPS.top.toFixed(2)}-${STEPS.drop.toFixed(2)}*max(0.,i+1.);return mix(a,b,smoothstep(.80,1.12,f)*step(0.,u));}
    void main(){float y0=hy(p.x),d=p.y-y0,s=p.x-W0_+(${STEPS.top.toFixed(2)}-y0);float on=smoothstep(head,head-.7,s)*smoothstep(tail-.6,tail+.4,s);vec2 q=vec2(s*1.05-time*1.7,d*1.7+time*.25);vec2 w=vec2(fb(q+3.),fb(q+17.));float f=fb(q*1.3+w*1.7),fine=fb(q*3.1+w*2.4);float th=.55+.75*f+.10*smoothstep(head-1.1,head-.2,s);float a=smoothstep(th,th*.25,d)*smoothstep(-.10,.0,d)*(.52+.72*smoothstep(.28,.62,fine));a*=on*smoothstep(${(W0 + 8.2).toFixed(2)},${(W0 + 6.4).toFixed(2)},p.x)*smoothstep(${W0.toFixed(2)},${(W0 + 0.25).toFixed(2)},p.x);
      float j=abs(p.x-2.94+.03*sin(p.y*22.+time*18.))/(.075+.16*max(0.,jet0-p.y));float jet=smoothstep(1.,.2,j)*step(p.y,jet0)*step(2.3,p.y)*smoothstep(.05,.3,head)*smoothstep(1.2,.2,tail)*(.45+.6*fb(vec2(p.x*9.,p.y*5.+time*7.)));a=clamp(max(a,jet),0.,.92);vec3 c=mix(vec3(.42,.72,1.05),vec3(.97,1.,1.06),smoothstep(.35,.8,fine+.25*f))*lum*(.86+.3*f);gl_FragColor=vec4(c,1.);${OUT}gl_FragColor=vec4(gl_FragColor.rgb*a,a);}`.replaceAll("W0_", W0.toFixed(2)) }));
  flow.position.z = 0.62;
  flow.renderOrder = 14;
  flow.frustumCulled = false;
  flow.userData.fit = false;
  flow.visible = false;
  st.add(flow);
  return {
    g,
    st,
    bl,
    neck,
    U,
    FU,
    needle,
    halo,
    key,
    wax,
    dome,
    AY,
    drop(n) {
      for (let i = 0; i < n; i++) Object.assign(G[gn++ % 110], { l: -Math.random() * 1.1, a: Math.random() * 6.28, q: Math.random() * 0.1, s: 0.018 + Math.random() * 0.045 });
    },
    show(gramm, dt) {
      const a = -clamp(gramm, -21, 21) / 20 * RA;
      needle.rotation.z += (a - needle.rotation.z) * damp(7, dt);
    },
    still() {
      for (const q of G) q.l = 9;
    },
    tick(dt) {
      gt += dt;
      const f = dt * (calm ? 0.35 : 1);
      U.time.value += f;
      FU.time.value += f;
      bl.U.time.value += dt;
      flow.visible = FU.head.value > 0.02 && FU.tail.value < 11;
      const top = PLAT + U.lvl.value;
      G.forEach((q, i) => {
        let k = 0, y = 0;
        if (q.l < 2) {
          q.l += dt;
          if (q.l > 0) {
            y = MOUTH + 0.25 - 4.9 * q.l * q.l;
            k = q.s;
            if (y < top - 0.12) {
              q.l = 9;
              k = 0;
            }
          }
        }
        grains.setMatrixAt(i, M4.compose(P.set(Math.cos(q.a || 0) * (q.q || 0), y, Math.sin(q.a || 0) * (q.q || 0)), Q.identity(), S3.setScalar(k)));
      });
      grains.instanceMatrix.needsUpdate = true;
    }
  };
}
function makeRack() {
  const g = new T.Group(), D = 0.95, wood = paint("#8a5a32", { roughness: 0.5, clearcoat: 0.3 }), steel = new T.MeshStandardMaterial({ color: "#c3cad1", metalness: 0.9, roughness: 0.3 });
  mesh(box(8 * D + 0.3, 0.62, 0.8, 0.06), wood, 0, 1.55, 0, g);
  for (const s of [-1, 1]) mesh(box(0.18, 1.3, 0.5, 0.04), wood, s * 3.3, 0.65, 0, g);
  const t = mesh(new T.PlaneGeometry(8 * D + 0.1, 0.52), new T.MeshStandardMaterial({ roughness: 0.6, map: print(1460, 98, (c, w, h) => {
    c.fillStyle = "#132a4a";
    c.fillRect(0, 0, w, h);
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < 8; i++) {
      const x = 9 + (i + 0.5) * (w - 18) / 8;
      write(c, String(i + 1), x, h / 2 + 5, 84, "#ffffff", 150, 800);
    }
  }) }), 0, 1.55, 0.406, g);
  t.castShadow = false;
  const balls = HUES.map((h, i) => {
    const b = makeBalloon(h), s = new T.Group();
    s.position.set((i - 3.5) * D, 2.75, 0);
    b.m.scale.setScalar(0.36);
    s.add(b.m);
    mesh(new T.CylinderGeometry(0.018, 0.018, 0.9, 8), steel, 0, -0.42, 0, s);
    g.add(s);
    b.m.visible = false;
    b.g = s;
    return b;
  });
  const star = mesh(new T.TorusGeometry(0.38, 0.045, 10, 40).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: "#ffe07a" }), 0, 1.92, 0, g);
  star.visible = false;
  star.castShadow = false;
  return { g, balls, star, D, at: (i) => V((i - 3.5) * D, 2.75, 0) };
}
function makeBeads(n = 9) {
  const g = new T.Group(), D = 0.5, L = n * D + 0.62, wood = paint("#8a5a32", { roughness: 0.5, clearcoat: 0.3 });
  mesh(box(L + 0.5, 0.16, 0.95, 0.06), wood, 0, 0.09, 0, g);
  for (const s of [-1, 1]) mesh(box(0.16, 1, 0.5, 0.05), wood, s * (L / 2 + 0.12), 0.55, 0, g);
  mesh(new T.CylinderGeometry(0.035, 0.035, L + 0.2, 12).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ color: "#c3cad1", metalness: 0.9, roughness: 0.25 }), 0, 0.72, 0, g);
  const geo = turned([[0.05, -0.17], [0.17, -0.17, 0.07], [0.235, 0, 0.16], [0.17, 0.17, 0.07], [0.05, 0.17]], 30).rotateZ(Math.PI / 2), mats = [paint("#fbfbf7", { roughness: 0.35, clearcoat: 0.8 }), new T.MeshPhysicalMaterial({ color: "#f2b233", roughness: 0.12, clearcoat: 1, emissive: "#c77a08", emissiveIntensity: 0.18 })], beads = Array.from({ length: n }, (_, i) => mesh(geo, mats[0], 0, 0.72, 0, g)), h = new T.Group();
  g.add(h);
  mesh(box(0.16, 0.86, 0.5, 0.07), paint("#1b63c9", { roughness: 0.3, clearcoat: 0.9 }), 0, 0.72, 0, h);
  mesh(new T.SphereGeometry(0.15, 24, 16), paint("#1b63c9", { roughness: 0.25, clearcoat: 1 }), 0, 1.24, 0, h);
  let now = null;
  const sign = [-1, 1].map((s) => {
    const l = label(0.42, 640, 74);
    l.position.set(s * L / 4, 0.28, 0.56);
    g.add(l);
    return l;
  });
  return { g, D, L, h, x: (s) => -L / 2 + 0.31 + s * D, set(s) {
    if (s === now) return;
    now = s;
    beads.forEach((b, i) => b.material = mats[i < s ? 0 : 1]);
  }, sign, tick(dt, s) {
    const k = damp(14, dt);
    h.position.x += (-L / 2 + 0.31 + s * D - h.position.x) * k;
    beads.forEach((b, i) => {
      const x = -L / 2 + 0.25 + i * D + (i < s ? 0 : 0.62 - 0.5) + (i < s ? 0 : 0);
      b.position.x += ((i < s ? x - 0.06 : x + 0.24) - b.position.x) * k;
    });
  } };
}
var COL = { C: "#3b4350", H: "#f6f8fb", O: "#e8392f", N: "#9a6cff" };
var RAD = { C: 0.36, H: 0.21, O: 0.33, N: 0.42 };
var NAME = { C: "Carbon", H: "Hydrogen", O: "Oxygen", N: "Sodium" };
var KIND = "CCHHHOOHNCOOOH";
var AC = [[-0.62, 0], [0.05, 0], [-0.85, 0.48], [-0.95, -0.3], [-0.55, -0.55], [0.38, 0.52], [0.52, -0.4]];
var A0 = [...AC, [0.92, -0.22]];
var B0 = [[-1.25, -0.35], [0, 0], [0, 0.58], [-0.55, -0.32], [0.55, -0.32], [0.9, -0.05]];
function createFizzFilm(stage, film2) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.9;
  s.add(stage.makeSky([0.1, 0.17, 0.24], 5));
  const sun = new T.DirectionalLight("#fff4de", 2.6);
  sun.position.set(-4, 8, 9);
  s.add(sun);
  const root = new T.Group();
  s.add(root);
  const N = 260, ball2 = new T.InstancedMesh(new T.SphereGeometry(1, 20, 14), new T.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.6 }), N);
  ball2.frustumCulled = false;
  for (let i = 0; i < N; i++) ball2.setColorAt(i, C.set("#fff"));
  root.add(ball2);
  const bal = makeBalloon("#ff4d5e");
  bal.m.scale.setScalar(1.5);
  root.add(bal.m);
  const L = [...Array(4)].map(() => {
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
      bal.m.visible = false;
      const say = (i, w, x, y, on = true) => {
        const l = L[i];
        l.visible = on;
        if (!on) return;
        l.say(...Array.isArray(w) ? w : [w]);
        l.scale.copy(l.base).multiplyScalar(tall ? 0.85 : 0.78);
        l.position.set(x, y + 0.5, 1.6);
      }, put = (x, y, z, r, c, name) => {
        if (n >= N || r <= 1e-3) return;
        ball2.setMatrixAt(n, M4.compose(P.set(x, y, z), Q.identity(), S3.setScalar(r)));
        ball2.setColorAt(n++, C.set(c));
        if (name && r > 0.05) spots.push([name, x, y, z]);
      }, atom = (e, x, y, z = 0, k = 1) => put(x, y, z, RAD[e] * k, COL[e], NAME[e]);
      const co2 = (x, y, a = 0, k = 1) => {
        atom("C", x, y, 0, k);
        for (const s2 of [-1, 1]) atom("O", x + s2 * Math.cos(a) * 0.56 * k, y + s2 * Math.sin(a) * 0.56 * k, 0, k);
      }, G = tall ? 1.12 : 1.5, pA = tall ? [0, 1.7] : [-3.1, 0.2], pB = tall ? [0.15, -1] : [3.2, 0.2], pG = tall ? [0, 2.4] : [0, 2.4], pW = tall ? [1.7, 0.1] : [3.6, -0.2], pS = tall ? [-0.7, -1.1] : [-2.6, -0.4];
      const old = (i) => {
        const a = i < 8 ? A0[i] : B0[i - 8], p = i < 8 ? pA : pB;
        return [p[0] + a[0] * G, p[1] + a[1] * G];
      }, neu = (i) => i < 7 ? [pS[0] + AC[i][0] * G, pS[1] + AC[i][1] * G] : i === 8 ? [pS[0] + 1.22 * G, pS[1] - 0.3 * G] : i === 9 ? pG : i === 10 ? [pG[0] - 0.58 * G, pG[1]] : i === 11 ? [pG[0] + 0.58 * G, pG[1]] : i === 12 ? pW : i === 13 ? [pW[0] - 0.34 * G, pW[1] + 0.22 * G] : [pW[0] + 0.34 * G, pW[1] + 0.22 * G];
      if (mt < a2) {
        const u = mt - a1, e = mt < a1 ? 0 : ease(clamp((u - 0.8) / 3.2, 0, 1));
        for (let i = 0; i < 14; i++) {
          const p = old(i), q = neu(i), b = Math.sin(e * Math.PI) * 0.7, wv = Math.sin(t * 1.4 + i) * 0.03;
          atom(KIND[i], mix(p[0], q[0], e) + (sd(i) - 0.5) * 2 * b, mix(p[1], q[1], e) + (sd(i + 30) - 0.5) * 1.4 * b + wv, (sd(i + 9) - 0.5) * b, G * fade(mt - i * 0.07, 0.5));
        }
        if (mt < a1) {
          say(0, "Vinegar", pA[0], pA[1] - (tall ? 1.45 : 2.1));
          say(1, "Baking soda", pB[0], pB[1] - (tall ? 1.45 : 2.1));
        } else {
          const on = e > 0.96;
          say(0, ["Carbon dioxide", "the gas in the balloon"], pG[0], pG[1] - (tall ? 1 : 1.35), on);
          say(1, "Water", pW[0], pW[1] - (tall ? 0.85 : 1.5), on);
          say(2, "A salt", pS[0], pS[1] - (tall ? 1.55 : 2), on);
        }
      } else if (mt < a3) {
        const u = mt - a2, ord = [0, 1, 9, 2, 3, 4, 7, 13, 5, 6, 10, 11, 12, 8], per = tall ? 7 : 14, w = tall ? 0.82 : 0.86, k = tall ? 1 : 1.05;
        ord.forEach((i, j) => {
          const x = (j % per - (per - 1) / 2) * w, dy = Math.floor(j / per) * 0.85;
          atom(KIND[i], x, (tall ? 2.5 : 1.9) - dy, 0, k * fade(u - j * 0.12, 0.4));
          atom(KIND[i], x, (tall ? -0.6 : -0.9) - dy, 0, k * fade(u - 2.2 - j * 0.12, 0.4));
        });
        say(0, ["14 atoms", "before"], 0, tall ? 0.65 : 0.75, u > 1.2);
        say(1, ["14 atoms", "after"], 0, tall ? -2.55 : -2.15, u > 3.6);
      } else if (mt < a4) {
        const u = mt - a3, m = tall ? 4 : 6;
        for (let i = 0; i < m; i++) {
          const x = (i - (m - 1) / 2) * (tall ? 1.7 : 2), g0 = clamp((u - 1.5 - (m - 1 - i) * 0.4) / 2.6, 0, 1), e = ease(g0);
          put(x, -1.1, 0, 0.5, "#7fb8e6", "Salt water");
          put(x + 0.55, -1.35, -0.2, 0.4, "#7fb8e6");
          co2(x + e * 11, -0.1 + Math.sin(Math.min(1, e * 1.6) * 1.57) * 1.3 + Math.sin(t + i) * 0.06, 0.4 + i + e * 2, tall ? 0.85 : 1);
        }
        say(0, ["The gas leaves", "the scale shows less"], 0, -2.9);
      } else if (mt < a5) {
        const u = mt - a4, dx = tall ? 1.05 : 1.55;
        for (let i = 0; i < 5; i++) {
          const x = (i - 2) * dx, k = i < 3 ? fade(u - 1.2 - i * 0.5, 0.6) : 0;
          if (i < 3) put(x - 0.02, mix(3.4, 0.95, k), 0, 0.46, "#fbfbf7", "Baking soda");
          put(x, 0.1 - 0.05 * k, 0, 0.46, i < 3 ? "#f2b233" : "#f7cf7d", "Vinegar");
          if (k > 0.9) {
            put(x, 2.1 + Math.sin(t * 2 + i) * 0.1, 0, 0.3 * fade(u - 2.2 - i * 0.5, 0.5), "#ff4d5e", "Carbon dioxide");
          }
        }
        say(0, ["Three pairs", "make gas"], -dx, -1.6, u > 3);
        say(1, ["Left over", "no partner"], dx * 1.6, tall ? -2.9 : -1.6, u > 3.6);
      } else {
        const u = mt - a5;
        bal.m.visible = true;
        bal.U.r.value = mix(0.3, tall ? 1 : 1.2, fade(u - 0.4, 3));
        bal.U.time.value = t;
        bal.m.position.set(0, -1.6, 0);
        const R = bal.U.r.value * 1.5, cy = -1.3 + R * 1.06;
        for (let i = 0; i < 110; i++) {
          const a = sd(i) * 6.28 + t * 0.05, q = 1.2 + sd(i + 50) * (tall ? 2.6 : 5);
          let x = Math.cos(a) * q, y = cy + Math.sin(a) * q * 0.8;
          const d = Math.hypot(x, y - cy), m = R + 0.35;
          if (d < m) {
            x *= m / d;
            y = cy + (y - cy) * m / d;
          }
          if (y > -2.3) put(x + Math.sin(t * 1.5 + i) * 0.06, y + Math.cos(t * 1.3 + i) * 0.06, -0.6 + sd(i + 7), 0.1, i % 5 ? "#8fb7ff" : "#ff8d86", "Air");
        }
        say(0, ["In open air", "the air carries it a little"], 0, -3.3);
      }
      for (let i = n; i < N; i++) ball2.setMatrixAt(i, M4.makeScale(0, 0, 0));
      ball2.instanceMatrix.needsUpdate = ball2.instanceColor.needsUpdate = true;
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/fizz-lab.js
import { sound } from "../core/sound.js";
var { react, radius, PLACES, VIN } = /* @__PURE__ */ (() => {
  const M = { acid: 60.05, soda: 84.01, gas: 44.01 }, LITRE = 24, SCOOP = 0.1, CUPG = 30, PLACES2 = 9;
  const VIN2 = { 6: { cup: 0.03, best: 2 }, 10: { cup: 0.05, best: 3 }, 16: { cup: 0.08, best: 4 } };
  function react2(s, v) {
    const c = PLACES2 - s, soda = s * SCOOP, acid = c * VIN2[v].cup, n = Math.min(soda, acid), sodaLeft = (soda - n) / SCOOP, cupsLeft = (acid - n) / VIN2[v].cup;
    return { n, litres: n * LITRE, gas: n * M.gas, before: soda * M.soda + c * CUPG, sodaLeft: sodaLeft < 0.02 ? 0 : sodaLeft, cupsLeft: cupsLeft < 0.4 ? 0 : cupsLeft };
  }
  const radius2 = (L) => Math.cbrt(3 * L / (4 * Math.PI));
  return { react: react2, radius: radius2, PLACES: PLACES2, VIN: VIN2 };
})();
var film = { create: createFizzFilm, at: [7, 15, 23, 31, 39], end: 46, captions: [[0, "Vinegar and baking soda are made of atoms, like tiny building blocks."], [7, "When they meet, the atoms let go and join in a new way: gas, water and a salt."], [15, "Count them: 14 atoms before and 14 atoms after. No atom is lost, so the needle does not move."], [23, "The gas has mass too. When it flows away, its atoms leave the scale, and the needle goes down."], [31, "They always pair up one to one. When one of the two runs out, the fizz stops, and the rest is left over."], [39, "Without the glass dome the balloon would push air aside, and the air would carry it a little. The scale would show less, though nothing is lost."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>In a chemical reaction no atom is lost, so what goes in weighs exactly as much as what comes out, even if part of it is gas.</p></div>
<div><h3>How the rounds work</h3><p><b>The still needle:</b> the class guesses what the scale will do while the balloon grows. Then the gas is let out: the needle goes down, and the heavy gas puts out five candles, one after the other.</p><p><b>The biggest balloon:</b> nine measures fit, scoops of soda and cups of vinegar together. Which mix makes most gas? The class tests recipes until the biggest balloon and both its neighbours stand in the rack. Every new round has a vinegar of unknown strength.</p></div>
<div><h3>Three things to try</h3><ul><li><b>Look at the rack.</b> The balloons grow and shrink again. What runs out on the left side, what on the right?</li><li><b>Work it out.</b> One scoop is 0.1 mol of baking soda. At the biggest balloon the vinegar holds just as much acid. How strong is it?</li><li><b>Fewest tries.</b> Three tries are possible. Which class manages it with a vinegar it does not know?</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>The balloon is huge. Why does the needle not move?</li><li>Where are the missing grams when the gas is gone?</li><li>Why do the candles go out from top to bottom?</li><li>More soda, but a smaller balloon. How can that be?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Everybody wears goggles. Never close the bottle with a lid: only with a balloon or a loose bag, because the gas needs room. Without a dome a good scale shows about 1.2 g less for every litre of balloon, because the air carries the balloon: science teachers have described <a href="https://www.nsta.org/resources/science-sampler-conservation-mass-and-unsuspected-buoyancy-effect">this surprise</a>. Only the teacher works with candles. The Royal Society of Chemistry describes <a href="https://edu.rsc.org/experiments/the-density-of-carbon-dioxide/1775.article">how to pour carbon dioxide over a candle</a>.</p></div>
<div><h3>Where it fits</h3><p>Grades 5 to 9: conservation of mass (NGSS 5-PS1-2 and MS-PS1-5). High school: amounts, equations and the limiting reagent (HS-PS1-7, AP Chemistry 4.5). In Georgia: grades 1 to 6 (mass stays the same) and grade 9 (calculations with equations).</p></div>
<div><h3>What is real and what is simplified</h3><p>All masses, litres and leftovers are calculated from the equation, at 20 °C. The balloon has its true size, with 1 litre of gas for every 1.8 g. The liquid is drawn higher than life. Carbon dioxide is invisible: the mist is drawn so that the class can see where it flows. In real life a little gas stays dissolved in the water, and the bottle gets colder.</p></div>`;
var LEARNED = ["No atom is lost: the mass before and after is the same.", "Gas has mass too, and carbon dioxide is heavier than air.", "What runs out first decides how much gas you get."];
var ASK = [
  { q: "A piece of wood burns, and only a little ash is left. Where is the rest?", right: "It went into the air as gas", wrong: ["It was destroyed by the fire", "It turned into pure light"], why: "Wood turns into carbon dioxide and water vapour. If you caught all the gas, nothing would be missing." },
  { q: "Why did the candles go out from top to bottom?", right: "The gas is heavier than air and flows down", wrong: ["The gas is colder than ice and falls down", "The top candle was the oldest"], why: "Carbon dioxide is about one and a half times as heavy as air. It runs down the stairs like water and keeps the oxygen away." },
  { q: "There is too much soda in the bottle. What happens if you add even more soda?", right: "Just as little gas, and more soda left over", wrong: ["Much more gas, and no soda left over", "The scale shows a smaller mass"], why: "The acid has run out. Without acid, more soda has no partner. In this rail more soda even means less vinegar." },
  { q: "100 g of vinegar and 8 g of soda react in a closed bag. What does the scale show?", right: "Exactly 108 g", wrong: ["Less than 108 g", "More than 108 g"], why: "Nothing gets in and nothing gets out. 100 and 8 make 108, gas or no gas." }
];
var plain = (r, h, m) => {
  const g = new T2.Group();
  g.userData = { mouth: m, hit: [r, h] };
  return g;
};
var SC = 4;
var SV = 16;
var fizz_lab_default = {
  id: "fizz",
  title: "Fizz balance",
  blurb: "A balloon grows and grows on a scale. What will the needle do?",
  topic: "Mass stays the same",
  thumb: "assets/fizz.jpg",
  mood: true,
  lamp: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const S = { mode: "mass", phase: "bet", t: 0, s: SC, vin: SV, joy: 0, over: false, story: true, right: 0, right2: 0, grams: 0, vol: 0 };
    let data = store.get("fizz", {}), cleared = null, res = null, times = 0, asks = 0, narrow = false, table = "", R = react(SC, SV), tried = {}, order = [], round = 0, tip = 2.45, fly = null, K = 1, out = [0, 0, 0, 0, 0], squeak = 0, s0 = null;
    if (!data || typeof data !== "object" || Array.isArray(data)) data = {};
    data.runs = Array.isArray(data.runs) ? data.runs.filter((r) => r && VIN[r.v] && Number.isFinite(r.n)).slice(-24) : [];
    const rigG = new T2.Group(), rig = makeRig(stage), rack = makeRack(), beads = makeBeads(PLACES), fx = createBlaze(rig.st, stage, { flames: 5, sparks: 4, puffs: 60, drops: 40 }), party = createParty(group), look = V2(0, 3, 0), flyer = makeBalloon("#ff4d5e");
    rigG.add(rig.g);
    group.add(rigG, rack.g, beads.g, flyer.m);
    flyer.m.visible = false;
    const room = new T2.Mesh(new T2.BoxGeometry(1, 1, 1), new T2.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    group.add(room);
    const save = () => store.set("fizz", data), best = () => data.runs.length ? Math.min(...data.runs.map((r) => r.n)) : null, go = (p) => {
      S.phase = p;
      S.t = 0;
      lay();
      refresh();
    };
    const hands = createHands({ stage, elephant, group, rules: { depth: 1.4, reach: 3, say: (s) => ui.note(s, 4), refuse: () => true, loud: () => false, targets: () => [], can: (i) => i.key === "balloon" ? S.phase === "tip" : i.key === "valve" ? S.phase === "gas" : S.phase === "mix", onTap(i) {
      i.key === "balloon" ? pour() : i.key === "valve" ? open() : null;
    }, next: () => S.phase === "tip" ? { key: "balloon", to: SPOT, go: pour } : S.phase === "gas" ? { key: "valve", to: SPOT, go: open } : S.phase === "mix" ? { key: "rail", to: SPOT, go: guide } : null } }), SPOT = { x: 0, z: 0, top: 4, r: 1.3, bottom: () => 3, label: "the bottle" };
    hands.add("balloon", plain(0.7, 1.1, 0.8), { kind: "tap", name: "Balloon", contact: false });
    hands.add("valve", plain(0.5, 0.6, 0.4), { kind: "tap", name: "Tap", contact: false });
    const rail = hands.add("rail", plain(2.75, 1.4, 1.1), { kind: "place", name: "Bead rail", contact: false, grip: 0.8 });
    rail.onAuto = () => {
      const p = hands.spot, h = stage.toPixels(V2(beads.g.position.x + beads.h.position.x * beads.g.scale.x, 0.7, beads.g.position.z));
      if (p) step(p[0] > h[0] ? 1 : -1);
    };
    const step = (d) => {
      if (S.phase !== "mix") return;
      const n = clamp2(S.s + d, 1, 8);
      if (n !== S.s) {
        S.s = n;
        sound.pop(340 + n * 45, 0.08, 1.3);
        load();
        refresh();
      }
    }, unit = (n, one, many) => n === 1 ? one : `${n} ${many}`;
    function load() {
      R = react(S.s, S.vin);
      beads.set(S.s);
      beads.sign[0].say(unit(S.s, "1 scoop of soda", "scoops of soda"));
      beads.sign[1].say(unit(PLACES - S.s, "1 cup of vinegar", "cups of vinegar"));
      rig.U.lvl.value = 0.26 + (PLACES - S.s) * 0.052;
    }
    function reset() {
      S.vol = 0;
      tip = 2.45;
      S.grams = 0;
      rig.U.foam.value = rig.U.fizz.value = rig.U.pile.value = 0;
      rig.FU.head.value = rig.FU.tail.value = 0;
      rig.still();
      fx.still();
      out = [0, 0, 0, 0, 0];
      load();
    }
    function begin() {
      Object.assign(S, { mode: "mass", s: SC, vin: SV, story: true });
      reset();
      tried = {};
      party.clear();
      fly = null;
      res = null;
      ui.note("");
      rig.bl.U.col.value.set("#ff4d5e");
      show();
      go("bet");
    }
    function mix_() {
      const L = [10, 6, 16], v = round++ ? L[(L.indexOf(S.vin) + 1 + (Math.random() * 2 | 0)) % 3] : 10;
      Object.assign(S, { mode: "mix", vin: v, s: 5, story: false });
      tried = {};
      order = [];
      fly = null;
      res = null;
      party.clear();
      ui.note("");
      for (const b of rack.balls) b.m.visible = false;
      rack.star.visible = false;
      reset();
      tint();
      show();
      go("mix");
    }
    const tint = () => rig.bl.U.col.value.set(HUES[S.s - 1]);
    function show() {
      const m = S.mode === "mix";
      rig.st.visible = !m;
      rack.g.visible = beads.g.visible = m;
    }
    function pour() {
      if (S.phase !== "tip") return;
      sound.pop(420, 0.1, 1.4);
      go("fizz");
      S.poured = false;
    }
    function fizz() {
      if (S.phase !== "mix") return;
      tint();
      sound.pop(420, 0.1, 1.4);
      go("mfizz");
      S.poured = false;
      ui.note("");
    }
    function open() {
      if (S.phase !== "gas") return;
      sound.pop(320, 0.12, 0.7);
      go("flow");
    }
    function guide() {
      const V_ = VIN[S.vin].best, n = [V_, V_ - 1, V_ + 1].find((n2) => tried[n2] === void 0);
      if (n === void 0) return;
      if (n !== S.s) step(Math.sign(n - S.s));
      else fizz();
    }
    const done = () => {
      const b = VIN[S.vin].best;
      return [b - 1, b, b + 1].every((n) => tried[n] !== void 0);
    }, bet = (key, v, next) => () => {
      S[key] = v;
      sound.pop(520, 0.08, 1.3);
      go(next);
    };
    const left = (r) => r.sodaLeft ? `Left over: ${+r.sodaLeft.toFixed(1)} scoops of soda.` : r.cupsLeft ? `Left over: ${+r.cupsLeft.toFixed(1)} cups of vinegar.` : "Nothing is left over!";
    const lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: ["balloon", "valve", "rail"],
      extraKeys: [["Less soda", () => step(-1)], ["More soda", () => step(1)]],
      keyName: (i) => ({ balloon: "Tip the balloon", valve: "Turn the tap", rail: "More soda" })[i.key],
      layout(n) {
        narrow = n;
        K = n ? 0.8 : 1;
        const x = n ? -1.78 : -2.35;
        const sk = n ? 0.76 : 1;
        rig.st.scale.setScalar(sk);
        rig.st.position.x = 2.72 * (1 - sk);
        rig.FU.jet0.value = 2.8 / sk;
        rigG.position.set(x, 0, n ? -0.2 : -0.2);
        rigG.scale.setScalar(K);
        n ? (room.position.set(0, 4, 0), room.scale.set(7, 7.9, 0.1)) : (room.position.set(4.6, 1, 2.9), room.scale.set(6.6, 1.6, 0.1));
        rack.g.position.set(n ? 0 : 4.6, n ? 4.05 : 0, n ? -3.6 : -0.9);
        rack.g.scale.setScalar(n ? 0.88 : 1);
        beads.g.position.set(n ? 0 : 4.6, 0, n ? 3.3 : 2.6);
        beads.g.scale.setScalar(n ? 1.12 : 1.2);
        elephant.group.scale.setScalar(n ? 0.6 : 0.86);
        elephant.place(...n ? [2.3, -3.6, -0.3] : [-6.9, -1.4, 0.5]);
        elephant.brush.visible = false;
        elephant.wear(true);
        hands.layout({ balloon: [x + 0.75 * K, -0.2, (MOUTH - 1.15) * K], valve: [x + 2.28 * K, -0.2, rig.AY * K], rail: [beads.g.position.x, beads.g.position.z] });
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
        sound.tone(0, 0);
      },
      frame: (n) => ({ tall: n ? 11.4 : 7.1, wide: n ? 7.4 : 17.2, lift: n ? 4.95 : 3.15, z: n ? 0 : 0.2 }),
      tick(dt, t) {
        if (S.over) {
          S.over = false;
          begin();
          elephant.wear(true);
        }
        const f = Math.min(dt, 0.05), p = S.phase, U = rig.U, B = rig.bl.U;
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        let hiss = 0;
        if (hands.held === rail && p === "mix") {
          if (s0 === null) s0 = [S.s, rail.to.x];
          const n = clamp2(Math.round(s0[0] + (rail.to.x - s0[1]) / (beads.D * beads.g.scale.x)), 1, 8);
          if (n !== S.s) {
            S.s = n;
            sound.pop(340 + n * 45, 0.08, 1.3);
            load();
            refresh();
          }
        } else s0 = null;
        beads.tick(f, S.s);
        const fz = p === "fizz" || p === "mfizz", T1 = p === "mfizz" ? 3.4 : 6.2;
        if (fz) {
          tip += (0 - tip) * damp2(9, f);
          if (!S.poured && tip < 0.35) {
            S.poured = true;
            rig.drop(70);
            S.t = 0;
          }
          if (S.poured) {
            const u = clamp2((S.t - 0.45) / T1, 0, 1), w = 1 - (1 - u) ** 2.4;
            S.vol = R.litres * w;
            const live2 = u > 0 && u < 1 ? Math.sin(Math.min(1, u * 5) * 1.5708) * (1 - u) ** 0.7 : 0;
            U.fizz.value = live2;
            U.foam.value = 0.62 * live2 * (1 - 0.3 * u);
            hiss = 0.05 * live2;
            if (u < 0.9 && Math.random() < f * 9) sound.pop(700 + Math.random() * 900, 0.025, 1.6);
            if (u >= 1 && S.t > T1 + (p === "fizz" ? 2.6 : 0.9)) p === "fizz" ? go("bet2") : store_();
            if (u >= 1 && p === "fizz" && !S.rang) {
              S.rang = true;
              S.joy = 1.2;
              [0, 7].forEach((d, i) => setTimeout(() => sound.note(523 * 2 ** (d / 12), 0.1, 1.4), i * 140));
            }
          }
        } else S.rang = false;
        if (p === "mix" && S.vol > 0) {
          S.vol = Math.max(0, S.vol - f * 9);
          if (S.vol === 0) reset();
        }
        const u0 = U.pile, wantPile = fz && S.poured || p === "bet2" || p === "gas" || p === "flow" || p === "done" ? clamp2((S.mode === "mass" ? 0 : R.sodaLeft) * 0.022, 0, 0.17) + (fz ? 0.1 * clamp2(1 - S.t / 2, 0, 1) : 0) : 0;
        u0.value += (wantPile - u0.value) * damp2(5, f);
        if (p === "flow") {
          const u = clamp2(S.t / 6.4, 0, 1), k = 1 - (1 - u) ** 1.25;
          S.vol = R.litres * (1 - k);
          S.grams = -R.gas * k;
          const hd = clamp2((S.t - 0.25) * 1.75, 0, 12);
          rig.FU.head.value = hd;
          rig.FU.tail.value = clamp2((S.t - 6.2) * 3.4, 0, 12);
          hiss = 0.045 * (1 - u);
          if (S.t % 0.11 < f && S.t < 6.6) {
            const q = Math.random(), x = 2.75 + q * Math.min(5.7, Math.max(0, hd * 0.62));
            const i = Math.floor((x - 2.72) / 0.98);
            fx.steam(x, Math.max(0.1, 2.42 - 0.42 * i) + 0.16, 0.5, 1, 0.55, -0.16, "#e2f0ff", 0.2);
          }
          rig.wax.forEach((w, i) => {
            const s = w[0] - 2.62 + (2.42 - (w[1] - 0.5));
            if (!out[i] && hd > s + 0.75) {
              out[i] = 1;
              fx.steam(w[0], w[1] + 0.05, w[2], 5, 0.34, 0.85, "#dfe3ea", 0.05);
              sound.pop(420 - i * 45, 0.11, 0.6);
              sound.crack(0.05);
            }
            if (out[i] === 1 && S.t % 0.25 < f) fx.steam(w[0], w[1], w[2], 1, 0.24, 0.8, "#d8dce4", 0.02);
          });
          if (S.t > 8.2) {
            S.joy = 2.2;
            party.burst(rigG.position.x + 4 * K, 3.4, 1, 100, ["#ff4d5e", "#ffffff", "#ffd34d", "#8fc7ff"]);
            [0, 4, 7, 12].forEach((d, i) => setTimeout(() => sound.note(523 * 2 ** (d / 12), 0.1, 1.2), i * 110));
            res = { id: ++times, kind: "mass" };
            go("done");
          }
        }
        rig.key.rotation.y += ((p === "flow" || p === "done" && S.mode === "mass" ? Math.PI / 2 : 0) - rig.key.rotation.y) * damp2(12, f);
        if (fly) {
          fly.t += f;
          const q = fly, m = flyer.m;
          if (q.kind === "rack") {
            const u = ease2(clamp2(q.t / 0.8, 0, 1));
            m.position.lerpVectors(q.a, q.b, u);
            m.position.y += Math.sin(u * Math.PI) * 1.2;
            m.scale.setScalar(mix2(K, 0.36 * rack.g.scale.x, u));
            flyer.U.wob.value = 1 - u;
            if (u >= 1) land();
          } else {
            const u = q.t / 3.6, a = q.t * 3.1;
            if (calm2) {
              m.position.y = q.a.y + q.t * 0.3;
            } else {
              P0.copy(m.position);
              m.position.set(mix2(q.a.x, 0, Math.min(1, u * 3)) + Math.sin(a) * (narrow ? 2.4 : 5) * Math.min(1, u * 2.5), (narrow ? 6 : 4.4) + Math.sin(a * 1.9 + 1) * 1.7, 1.2 + Math.cos(a * 1.3));
              D0.subVectors(m.position, P0);
              if (D0.lengthSq() > 1e-6) m.quaternion.setFromUnitVectors(UP, D0.normalize());
              if (q.t % 0.09 < f) party.burst(m.position.x, m.position.y, m.position.z, 2, [HUES[VIN[S.vin].best - 1], "#ffffff"]);
            }
            flyer.U.r.value = mix2(q.r, 0.24, Math.min(1, u));
            flyer.U.wob.value = 1.6;
            m.scale.setScalar(0.6);
            sound.tone(170 + 60 * Math.sin(q.t * 40) - 60 * u, u < 1 ? 0.55 : 0);
            hiss = 0.05 * (1 - u);
            if (u >= 1) {
              sound.tone(0, 0);
              m.visible = false;
              m.quaternion.identity();
              fly = null;
              finish_();
            }
          }
        }
        const r = Math.max(0.24, radius(S.vol));
        B.r.value += (r - B.r.value) * damp2(16, f);
        const live = U.fizz.value;
        B.wob.value += (live * 0.55 + (p === "flow" ? 0.9 * clamp2(S.vol / 4, 0, 1) : 0) + 0.03 - B.wob.value) * damp2(6, f);
        if (p === "bet" || p === "tip" || p === "mix" && S.vol === 0) tip += ((p === "tip" && !calm2 ? 2.4 + Math.sin(t * 3) * 0.05 : 2.45) - tip) * damp2(6, f);
        rig.neck.rotation.z = -tip;
        rig.neck.position.x = 0.1 * clamp2(tip, 0, 1);
        B.lean.value = p === "flow" ? 0.02 * Math.sin(t * 7) * clamp2(S.vol, 0, 1) : 0;
        rig.show(S.grams, f);
        const spot = p === "fizz" && S.poured || p === "bet2" ? 0.55 + 0.35 * Math.sin(t * 4) : 0;
        rig.halo.material.opacity += (spot - rig.halo.material.opacity) * damp2(5, f);
        rig.halo.visible = rig.halo.material.opacity > 0.01;
        rig.tick(f);
        const lit = S.mode === "mass";
        let alive = 0;
        rig.wax.forEach((w, i) => {
          const on = lit && !out[i];
          alive += on ? 0.2 : 0;
          const lean = p === "flow" && on ? 0.5 * clamp2(rig.FU.head.value - (w[0] - 2.62 + (2.42 - (w[1] - 0.5))) + 0.6, 0, 1) : Math.sin(t * 2 + i) * 0.06;
          fx.colour(i, "#fff3c4", "#ffa033");
          fx.flame(i, w[0], w[1], w[2], on ? 0.3 : 0, lean);
        });
        fx.tick(f, 0);
        sound.hiss(hiss, p === "flow" || fly ? 2600 : 1500);
        stage.dim += ((p === "gas" || p === "flow" ? 0.34 : 0) - stage.dim) * damp2(3, f);
        stage.lamp.color.set("#ffb35c");
        stage.lampAt(rigG.position.x + 5.4 * K, 2.6, 1.8);
        stage.lampPower += (alive * (p === "gas" || p === "flow" ? 0.42 : 0.12) - stage.lampPower) * damp2(5, f);
        squeak += f;
        const H = hands.held;
        if (fly) look.copy(flyer.m.position);
        else if (H) look.copy(beads.g.position).setY(1);
        else if (fz) look.set(rigG.position.x, S.t > 4 ? 1.2 : 4, 0.5);
        else if (p === "flow") look.set(rigG.position.x + 3 * K + S.t * 0.4, 1.8, 0.4);
        else look.copy(stage.camera.position);
        return { wow: S.joy > 0 ? Math.min(1, S.joy) : fly?.kind === "fly" ? 0.8 : fz ? 0.35 : 0, look, quiet: ["bet", "bet2", "fizz", "mfizz", "flow"].includes(p) || !!fly };
      },
      hint() {
        const p = S.phase;
        if (p === "done") return res.kind === "mass" ? "The gas is gone, and 17.6 grams went with it." : `Found it in ${res.n} tries. It is flying home!`;
        if (p === "mix") {
          const b = VIN[S.vin].best, n = Object.keys(tried).length;
          return !n ? "Nine measures fit. Which mix makes the biggest balloon?" : tried[b] !== void 0 ? "Is that the biggest? Test the mix on both sides of it." : "Slide the beads and try another mix.";
        }
        return { bet: "Soda sits in the balloon, vinegar in the bottle. The scale is set to zero. What will it show when the balloon grows?", tip: "Press the balloon to tip the soda in.", fizz: S.vol > R.litres * 0.98 ? "Look at the needle: zero. Nothing is lost!" : S.poured ? "Now watch the needle!" : "Here it comes!", bet2: "Zero! Now we let the gas out of the tap. What will the scale show?", gas: "Turn the tap. Watch the needle and the candles.", flow: "The heavy gas runs down the stairs.", mfizz: "Fizz! How big will it get?", fly: "There is the best mix!" }[p];
      },
      buttons() {
        const p = S.phase, b = (label2, fn, main) => ({ label: label2, go: fn, main });
        if (p === "bet") return [b("More", bet("right", 0, "tip")), b("Less", bet("right", 0, "tip")), b("Still zero", bet("right", 1, "tip"))];
        if (p === "bet2") return [b("More", bet("right2", 0, "gas")), b("Less", bet("right2", 1, "gas")), b("Still zero", bet("right2", 0, "gas"))];
        if (p === "mix") return fly ? [] : [b("Less soda", () => step(-1)), b("More soda", () => step(1)), b("Fizz!", fizz, true)];
        if (p === "done") return [b(res.kind === "mass" ? "Biggest balloon" : "Mystery vinegar", mix_), b("Show the result", () => ui.ending.reopen(), true)];
        return [];
      },
      step() {
        const i = { bet: 1, tip: 2, fizz: 2, bet2: 3, gas: 4, flow: 4 }[S.phase];
        return S.mode === "mass" && i ? [i, 4] : null;
      },
      restart: () => S.phase === "gas" ? begin : S.phase === "mix" && order.length && !fly ? () => {
        tried = {};
        order = [];
        for (const b of rack.balls) b.m.visible = false;
        rack.star.visible = false;
        refresh();
      } : null,
      done: () => ({ bet: "What do you think? Press one of the answers.", bet2: "What do you think? Press one of the answers." })[S.phase] || "Nothing to do yet. Just watch.",
      finish() {
        if (S.phase !== "done" || !res) return null;
        if (lab.card?.id === res.id) return lab.card;
        const next = [{ title: "The biggest balloon", blurb: "Find the mix with nothing left over", thumb: "assets/fizz-rack.jpg", go: mix_ }, { title: "The candle stairs", blurb: "Let the heavy gas run again", thumb: "assets/fizz-gas.jpg", go: begin }, { title: "Where did it go?", blurb: "Count the atoms", thumb: "assets/fizz-film.jpg", go: () => ui.film() }], base = { id: res.id, learned: LEARNED, next };
        if (res.kind === "mass") {
          const r = react(SC, SV);
          return lab.card = { ...base, n: 0, unit: "", label: "grams of change while it fizzed", say: S.right && S.right2 ? "You guessed both right!" : S.right || S.right2 ? "You guessed one of two right." : "Surprise! Nothing gets lost, not even gas.", bars: [{ name: "Vinegar and soda before", v: r.before, text: r.before.toFixed(1) + " g", fill: "#f2b233", main: true }, { name: "Salt water after", v: r.before - r.gas, text: (r.before - r.gas).toFixed(1) + " g", fill: "#5aa9e6" }, { name: "Gas after", v: r.gas, text: r.gas.toFixed(1) + " g", fill: "#ff4d5e" }], ask: ASK[asks++ % 2] };
        }
        const b = VIN[S.vin].best;
        return lab.card = { ...base, n: res.n, unit: "", label: "tries to find the biggest balloon", say: (res.n === 3 ? "It cannot be done with fewer. " : "") + `The vinegar had ${S.vin} % acid.`, bars: [b - 1, b, b + 1].map((n) => ({ name: unit(n, "1 scoop of soda", "scoops of soda"), v: react(n, S.vin).litres, text: react(n, S.vin).litres.toFixed(1) + " L", fill: HUES[n - 1], main: n === b })), ask: ASK[2 + asks++ % 2] };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(rigG.position.x, 5, 1, 50);
      },
      stats: () => S.mode === "mass" ? [[(S.grams > -0.05 ? "0.0" : "−" + (-S.grams).toFixed(1)) + " g", "on the scale"], [S.vol.toFixed(1) + " L", "gas in the balloon"], [best() === null ? "–" : best() + "", "best: tries"]] : [["0.0 g", "on the scale"], [S.vol.toFixed(1) + " L", "gas in the balloon"], [order.length + "", "tries"]],
      chart: { empty: "Every hunt for the biggest balloon lands here. Three tries is perfect.", count: () => data.runs.length, canUndo: () => !!cleared, clear() {
        if (cleared) {
          data = cleared;
          cleared = null;
        } else {
          cleared = data;
          data = { runs: [] };
        }
        save();
      }, html: () => [...data.runs].reverse().map((r) => `<li><div class="t"><span>Vinegar with ${r.v} %</span><strong>${r.n} tries</strong></div><div class="b"><i style="width:${clamp2(r.n * 10, 2, 100)}%;background:${r.n === 3 ? "#7fe08a" : "#ff4d5e"}"></i></div></li>`).join("") },
      debug: { S, begin, mix: mix_, pour, open, fizz, rig, rack, guide, react: () => R, set(s) {
        S.s = s;
        load();
        refresh();
      }, fill() {
        S.poured = true;
        S.t = 99;
      }, tried: () => tried, data: () => data }
    };
    const P0 = V2(), D0 = V2(), UP = V2(0, 1, 0);
    function store_() {
      const again = tried[S.s] !== void 0;
      order.push(S.s);
      tried[S.s] = R.litres;
      const i = S.s - 1;
      flyer.U.col.value.set(HUES[i]);
      flyer.U.r.value = radius(R.litres);
      flyer.m.visible = true;
      flyer.m.quaternion.identity();
      fly = { kind: "rack", t: 0, i, r: radius(R.litres), a: V2(rigG.position.x, (MOUTH - 0.06) * K, rigG.position.z), b: rack.at(i).multiplyScalar(rack.g.scale.x).add(rack.g.position) };
      sound.pop(300, 0.1, 2);
      ui.note(again ? "You had this mix before. " + left(R) : left(R), 6);
      rig.bl.U.r.value = 0.24;
      S.vol = 0;
      reset();
      go("mix");
    }
    function land() {
      const b = rack.balls[fly.i];
      b.m.visible = true;
      b.U.r.value = Math.max(0.24, fly.r);
      flyer.m.visible = false;
      fly = null;
      sound.note(392 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][Math.round(b.U.r.value * 5) % 8] / 12), 0.1, 0.9);
      const top = Object.keys(tried).map(Number).sort((a, b2) => tried[b2] - tried[a])[0];
      rack.star.visible = true;
      rack.star.position.x = rack.at(top - 1).x;
      if (done()) {
        const n = VIN[S.vin].best - 1, q = rack.balls[n];
        q.m.visible = false;
        flyer.U.col.value.set(HUES[n]);
        flyer.m.visible = true;
        fly = { kind: "fly", t: 0, r: q.U.r.value, a: rack.at(n).multiplyScalar(rack.g.scale.x).add(rack.g.position) };
        flyer.m.position.copy(fly.a);
        ui.note("");
        go("fly");
      } else refresh();
    }
    function finish_() {
      rack.balls[VIN[S.vin].best - 1].m.visible = true;
      data.runs = [...data.runs, { v: S.vin, n: order.length }].slice(-24);
      cleared = null;
      save();
      S.joy = 2.2;
      party.burst(0, 5, 1, 120, HUES);
      [0, 4, 7, 12].forEach((d, i) => setTimeout(() => sound.note(523 * 2 ** (d / 12), 0.1, 1.2), i * 110));
      res = { id: ++times, kind: "mix", n: order.length };
      go("done");
    }
    function lay(now) {
      const id = [S.phase, narrow].join();
      if (id === table && !now) return;
      table = id;
      hands.only(S.phase === "tip" ? ["balloon"] : S.phase === "gas" ? ["valve"] : S.phase === "mix" ? ["rail"] : [], now);
    }
    reset();
    show();
    return lab;
  }
};
export {
  fizz_lab_default as default
};
