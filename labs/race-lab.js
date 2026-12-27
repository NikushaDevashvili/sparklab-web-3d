// app/labs/race-lab.js
import * as T3 from "three";
import { V as V2, clamp as clamp3, mix as mix2, damp as damp2, calm as calm3, store } from "../core/util.js";
import { createHands } from "../core/hands.js";
import { createParty } from "../core/party.js";

// app/core/pool.js
import * as T from "three";
import { clamp, calm } from "../core/util.js";
import { mesh, paint, turned } from "../core/kit.js";
import { ROOM, LUM, LAMP, LAMPAT, SUN } from "../core/stage.js";
var VERT = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}";
var N = 8;
function makePool(stage, R, { depth = 0.95 } = {}) {
  const gl = stage.gl, g = new T.Group(), ok = !!(gl.getContext().getExtension("EXT_color_buffer_float") || gl.getContext().getExtension("EXT_color_buffer_half_float")), low = stage.quality > 2, SV = low ? 72 : 112, SD = low ? 256 : 448, SW = low ? 128 : 224;
  const rt = (n, type = T.HalfFloatType) => new T.WebGLRenderTarget(n, n, { type, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false }), pair = (n) => ({ a: rt(n), b: rt(n), swap() {
    const t = this.a;
    this.a = this.b;
    this.b = t;
  } });
  const vel = pair(SV), prs = pair(SV), div = rt(SV), curl = rt(SV), dye = pair(SD), wav = pair(SW), shot = rt(160, T.UnsignedByteType), fs = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  fs.add(quad);
  const arr = () => ({ value: Array.from({ length: N }, () => new T.Vector4()) }), sv = arr(), sr = { value: new Float32Array(N) }, dv = arr(), dr = { value: new Float32Array(N) }, wv = arr(), mat = (f, uniforms) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: "varying vec2 u;float disc(vec2 q){return length(q*2.-1.);}\n" + f, uniforms, depthTest: false, depthWrite: false }), tx = () => ({ value: null }), px = { value: 1 / SV }, dt_ = { value: 0.016 }, fade_ = { value: 1 };
  let rinse = 0;
  const mCurl = mat("uniform sampler2D v;uniform float px;void main(){float a=texture2D(v,u+vec2(px,0.)).y-texture2D(v,u-vec2(px,0.)).y,b=texture2D(v,u+vec2(0.,px)).x-texture2D(v,u-vec2(0.,px)).x;gl_FragColor=vec4((a-b)*.5,0.,0.,1.);}", { v: tx(), px });
  const mVel = mat(`uniform sampler2D v,w;uniform float px,dt;uniform vec4 s[${N}];uniform float r[${N}];void main(){vec2 q=u-dt*texture2D(v,u).xy;vec2 o=texture2D(v,q).xy*exp(-dt*.42);
    float c=texture2D(w,u).x;vec2 gr=vec2(abs(texture2D(w,u+vec2(px,0.)).x)-abs(texture2D(w,u-vec2(px,0.)).x),abs(texture2D(w,u+vec2(0.,px)).x)-abs(texture2D(w,u-vec2(0.,px)).x));gr/=length(gr)+1e-4;o+=vec2(gr.y,-gr.x)*c*dt*9.;
    for(int i=0;i<${N};i++){vec2 d=u-s[i].xy;o+=s[i].zw*exp(-dot(d,d)/r[i]);}
    float k=disc(u);vec2 n=normalize(u-.5+1e-5);float e=smoothstep(.9,1.,k);o-=n*max(0.,dot(o,n))*e;gl_FragColor=vec4(o*step(k,1.02),0.,1.);}`, { v: tx(), w: tx(), px, dt: dt_, s: sv, r: sr });
  const mDiv = mat("uniform sampler2D v;uniform float px;void main(){float a=texture2D(v,u+vec2(px,0.)).x-texture2D(v,u-vec2(px,0.)).x+texture2D(v,u+vec2(0.,px)).y-texture2D(v,u-vec2(0.,px)).y;gl_FragColor=vec4(a*.5,0.,0.,1.);}", { v: tx(), px });
  const mPrs = mat("uniform sampler2D p,d;uniform float px;void main(){float a=texture2D(p,u+vec2(px,0.)).x+texture2D(p,u-vec2(px,0.)).x+texture2D(p,u+vec2(0.,px)).x+texture2D(p,u-vec2(0.,px)).x;gl_FragColor=vec4((a-texture2D(d,u).x)*.25,0.,0.,1.);}", { p: tx(), d: tx(), px });
  const mSub = mat("uniform sampler2D p,v;uniform float px;void main(){vec2 o=texture2D(v,u).xy-.5*vec2(texture2D(p,u+vec2(px,0.)).x-texture2D(p,u-vec2(px,0.)).x,texture2D(p,u+vec2(0.,px)).x-texture2D(p,u-vec2(0.,px)).x);gl_FragColor=vec4(o,0.,1.);}", { p: tx(), v: tx(), px });
  const mDye = mat(`uniform sampler2D v,c;uniform float dt,px,fade;uniform vec4 s[${N}];uniform float r[${N}];void main(){vec2 q=u-dt*texture2D(v,u).xy;vec4 o=texture2D(c,q);vec4 m=(texture2D(c,q+vec2(px,0.))+texture2D(c,q-vec2(px,0.))+texture2D(c,q+vec2(0.,px))+texture2D(c,q-vec2(0.,px)))*.25;o=mix(o,m,.035);o.xy*=fade;o.z*=exp(-dt*2.2);for(int i=0;i<${N};i++){vec2 d=u-s[i].xy;float e=exp(-dot(d,d)/r[i]);o.xy+=s[i].zw*e;o.z+=(s[i].z+s[i].w)*e*2.;}gl_FragColor=min(o,vec4(9.));}`, { v: tx(), c: tx(), dt: dt_, px: { value: 1 / SD }, s: dv, r: dr, fade: fade_ });
  const mWav = mat(`uniform sampler2D h;uniform float px;uniform vec4 s[${N}];float at(vec2 q,float me){return disc(q)>.985?me:texture2D(h,q).x;}void main(){vec2 c=texture2D(h,u).xy;float a=(at(u+vec2(px,0.),c.x)+at(u-vec2(px,0.),c.x)+at(u+vec2(0.,px),c.x)+at(u-vec2(0.,px),c.x))*.25;float d2=(at(u+vec2(px,px),c.x)+at(u-vec2(px,px),c.x)+at(u+vec2(px,-px),c.x)+at(u+vec2(-px,px),c.x))*.25;float v=(c.y+(mix(a,d2,.34)-c.x)*.92)*.99,x=mix(c.x,a,.045)+v;x*=.9988;for(int i=0;i<${N};i++){vec2 d=u-s[i].xy;x+=s[i].z*exp(-dot(d,d)/s[i].w);}gl_FragColor=vec4(clamp(x,-2.,2.),v,0.,1.);}`, { h: tx(), px: { value: 1 / SW }, s: wv });
  const COL = `vec3 body(vec3 c,vec2 d){vec3 t=exp(-d.x*vec3(.10,2.5,.62));c=c*t+vec3(1.,.10,.52)*lum*.13*(1.-exp(-d.x*1.6));return mix(c,vec3(.90,.95,1.)*lum*.92*mix(vec3(1.),t,.8),1.-exp(-d.y*1.9));}
  float caus(vec2 p,float t){vec2 q=mod(p*6.2832,6.2832)-250.,i=q;float c=1.;for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));i=q+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(q.x/(sin(i.x+k)/.005),q.y/(cos(i.y+k)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
  vec3 tiles(vec2 p){float r=length(p),a=atan(p.y,p.x);vec3 c=mix(vec3(.62,.90,.93),vec3(.16,.52,.66),smoothstep(.1,1.02,r));float ring=smoothstep(.012,.004,abs(r-.33))+smoothstep(.012,.004,abs(r-.66));c=mix(c,vec3(.90,.98,.98),ring*.5);vec2 g=abs(fract(p*9.)-.5);float l=smoothstep(.485,.5,max(g.x,g.y));return c*(1.-.16*l);}`;
  const L = Array.from({ length: 4 }, () => new T.Vector4(0, 0, 0, 0)), LC = Array.from({ length: 4 }, () => new T.Vector3()), U = { dyeT: tx(), wavT: tx(), room: { value: stage.room }, lum: LUM, lampc: LAMP, lampat: LAMPAT, sun: { value: SUN }, R: { value: R }, depth: { value: depth }, time: { value: 0 }, px: { value: 1 / SW }, L: { value: L }, LC: { value: LC }, even: { value: 0 } };
  const water = new T.Mesh(new T.RingGeometry(1e-3, R, low ? 64 : 96, low ? 16 : 30).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    uniforms: U,
    vertexShader: `uniform sampler2D wavT;uniform float R;varying vec3 w;varying vec2 q;void main(){vec3 p=position;q=vec2(p.x,-p.z)/R*.5+.5;p.y+=texture2D(wavT,q).x*.11;vec4 o=modelMatrix*vec4(p,1.);w=o.xyz;gl_Position=projectionMatrix*viewMatrix*o;}`,
    fragmentShader: `varying vec3 w;varying vec2 q;uniform sampler2D dyeT,wavT;uniform vec3 sun;uniform float R,depth,time,px,even;uniform vec4 L[4];uniform vec3 LC[4];${ROOM}
${COL}
    void main(){vec3 V=normalize(cameraPosition-w);float hx=texture2D(wavT,q+vec2(px,0.)).x-texture2D(wavT,q-vec2(px,0.)).x,hy=texture2D(wavT,q+vec2(0.,px)).x-texture2D(wavT,q-vec2(0.,px)).x;
      vec2 mic=vec2(sin(q.x*41.+time*1.7)+sin(q.y*57.-time*1.3+q.x*20.),sin(q.y*47.+time*1.5)+sin(q.x*63.+time*1.1+q.y*18.))*.006;
      vec3 n=normalize(vec3(-hx*2.6+mic.x,1.,hy*2.6+mic.y));vec3 rd=refract(-V,n,.75);vec2 go=vec2(rd.x,-rd.z)/max(.35,-rd.y)*depth/R*.5;vec2 f=q+go;vec2 fp=f*2.-1.;float fr=length(fp),wall=smoothstep(.93,1.05,fr);if(fr>1.){fp/=fr;f=fp*.5+.5;}
      vec2 d=vec2(0.);float foam=texture2D(dyeT,q).z;for(int i=0;i<5;i++){float k=(float(i)+.3)/5.;d+=texture2D(dyeT,mix(q,f,k*.8)).xy*(1.5-1.25*k);}d*=.27;d+=even*vec2(1.,0.);
      float lap=texture2D(wavT,f+vec2(px*2.,0.)).x+texture2D(wavT,f-vec2(px*2.,0.)).x+texture2D(wavT,f+vec2(0.,px*2.)).x+texture2D(wavT,f-vec2(0.,px*2.)).x-4.*texture2D(wavT,f).x;
      float ca=(caus(fp*.85+3.,time*.55)*.55+clamp(-lap*2.4,-.35,1.6))*(1.-wall);vec3 lit=lum*(.62+.75*max(0.,ca)+.25*min(0.,ca));lit*=1.-.35*smoothstep(.8,1.,fr);
      for(int i=0;i<4;i++){vec3 e=vec3(w.x,w.y-depth*.5,w.z)-L[i].xyz;lit+=LC[i]*L[i].w/(1.+dot(e,e)*1.5)*(1.+1.2*max(0.,ca));}
      vec3 c=body(mix(tiles(fp),mix(vec3(.80,.93,.96),vec3(.42,.70,.80),clamp((fr-1.)*3.,0.,1.)),wall)*lit,d);
      vec3 r=reflect(-V,n);float F=.03+.97*pow(1.-max(dot(V,n),0.),5.);c=mix(c,roomAt(r,.6),min(1.,F*1.35));
      c+=lum*vec3(1.,.93,.8)*3.2*pow(max(dot(normalize(V+sun),n),0.),420.);
      for(int i=0;i<4;i++)if(L[i].w>0.){vec3 a=L[i].xyz-w;float t=max(0.,dot(a,r));vec3 m=w+r*t-L[i].xyz;m.y*=.42;c+=LC[i]*L[i].w*(.75*exp(-dot(m,m)*7.)+.16*exp(-dot(m,m)*1.1))*min(1.,F*7.);}
      if(foam>.03){vec3 fl=lum*.95;for(int i=0;i<4;i++){vec3 e=w-L[i].xyz;fl+=LC[i]*L[i].w*.5/(1.+dot(e,e)*1.2);}float b=0.;for(int o=0;o<2;o++){float sc=o==0?46.:97.;vec2 z=q*sc+hx*2.,id=floor(z),fr2=fract(z);float d1=9.,d2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 h=vec2(i,j),e=fract(sin(vec2(dot(id+h,vec2(127.1,311.7)),dot(id+h,vec2(269.5,183.3))))*43758.5);vec2 v=h+.5+.38*sin(time*1.4+6.283*e)-fr2;float l=dot(v,v);if(l<d1){d2=d1;d1=l;}else if(l<d2)d2=l;}float edge=sqrt(d2)-sqrt(d1),th=clamp(foam*(o==0?.55:.8),0.,1.);b=max(b,th*(1.-smoothstep(.03,.16+.3*th,edge))*.85+th*smoothstep(.10,.0,d1)*.25);}c=mix(c,fl*vec3(1.,.96,.99),clamp(b,0.,.9)*smoothstep(.03,.5,foam));}
      gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
  }));
  water.frustumCulled = false;
  g.add(water);
  const enamel = paint("#fbfdff", { roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.15 }), rim = paint("#1b57b8", { roughness: 0.2, clearcoat: 1 }), D = depth;
  mesh(turned([[0, -D - 0.12], [R * 0.5, -D - 0.12, 0.05], [R * 0.52, -D + 0.02, 0.05], [R * 0.74, -D + 0.06, 0.3], [R * 0.97, -D * 0.45, 0.5], [R + 0.13, 0.12, 0.12], [R + 0.2, 0.3, 0.03], [R + 0.06, 0.3, 0.02], [R - 0.01, -0.05], [R - 0.12, -0.5]], low ? 56 : 96), enamel, 0, 0, 0, g);
  const lip = mesh(new T.TorusGeometry(R + 0.13, 0.075, low ? 6 : 12, low ? 64 : 96).rotateX(Math.PI / 2), rim, 0, 0.3, 0, g);
  lip.castShadow = false;
  const mShot = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: `varying vec2 u;uniform sampler2D dyeT;uniform float even;const vec3 lum=vec3(1.);${COL}
void main(){vec2 p=u*2.-1.;float r=length(p);vec3 c=body(tiles(p)*.95,texture2D(dyeT,u).xy*1.35+even*vec2(1.,0.));c=mix(c,vec3(.98),smoothstep(.97,1.,r));gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`, uniforms: { dyeT: U.dyeT, even: U.even }, depthTest: false });
  let nv = 0, nd = 0, nw = 0, first = true, quiet = 0;
  const run = (m, to) => {
    quad.material = m;
    gl.setRenderTarget(to);
    gl.render(fs, cam);
  }, wipe = () => {
    const c = new T.Color(), a = gl.getClearAlpha(), was = gl.getRenderTarget();
    gl.getClearColor(c);
    gl.setClearColor(0, 0);
    for (const t of [vel.a, vel.b, prs.a, prs.b, dye.a, dye.b, wav.a, wav.b, div, curl]) {
      gl.setRenderTarget(t);
      gl.clear(true, false, false);
    }
    gl.setRenderTarget(was);
    gl.setClearColor(c, a);
  };
  const P = (v) => v * 0.5 + 0.5;
  return {
    g,
    water,
    ok,
    U,
    push(x, y, vx, vy, r = 0.05) {
      if (nv < N) {
        sv.value[nv].set(P(x), P(y), vx * 0.5, vy * 0.5);
        sr.value[nv++] = r * r;
      }
    },
    dye(x, y, pink, milk = 0, r = 0.05) {
      if (!ok) {
        U.even.value = Math.min(1.6, U.even.value + pink * 4e-3);
        return;
      }
      if (nd < N) {
        dv.value[nd].set(P(x), P(y), pink, milk);
        dr.value[nd++] = r * r;
      }
    },
    drop(x, y, force, r = 0.03) {
      if (nw < N) wv.value[nw++].set(P(x), P(y), force, r * r);
      quiet = 0;
    },
    light(i, x, y, z, colour, power) {
      L[i].set(x, y, z, power);
      if (colour) LC[i].set(colour.r, colour.g, colour.b);
    },
    rinse() {
      rinse = 1.6;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * 6.283;
        this.push(Math.cos(a) * 0.5, Math.sin(a) * 0.5, -Math.sin(a) * 1.2, Math.cos(a) * 1.2, 0.2);
      }
      this.drop(0, 0, -0.5, 0.2);
    },
    clear() {
      first = true;
      U.even.value = 0;
    },
    tick(dt) {
      U.time.value += calm ? dt * 0.3 : dt;
      if (!ok) return;
      const was = gl.getRenderTarget(), tone = gl.toneMapping;
      if (first) {
        wipe();
        first = false;
      }
      dt_.value = Math.min(dt, 0.033);
      for (let i = nv; i < N; i++) sv.value[i].set(9, 9, 0, 0), sr.value[i] = 1;
      for (let i = nd; i < N; i++) dv.value[i].set(9, 9, 0, 0), dr.value[i] = 1;
      for (let i = nw; i < N; i++) wv.value[i].set(9, 9, 0, 1);
      mCurl.uniforms.v.value = vel.a.texture;
      run(mCurl, curl);
      mVel.uniforms.v.value = vel.a.texture;
      mVel.uniforms.w.value = curl.texture;
      run(mVel, vel.b);
      vel.swap();
      mDiv.uniforms.v.value = vel.a.texture;
      run(mDiv, div);
      mPrs.uniforms.d.value = div.texture;
      for (let i = 0; i < (low ? 8 : 14); i++) {
        mPrs.uniforms.p.value = prs.a.texture;
        run(mPrs, prs.b);
        prs.swap();
      }
      mSub.uniforms.p.value = prs.a.texture;
      mSub.uniforms.v.value = vel.a.texture;
      run(mSub, vel.b);
      vel.swap();
      rinse = Math.max(0, rinse - dt);
      fade_.value = rinse > 0 ? Math.exp(-dt * 4.2) : 1;
      if (rinse > 0) U.even.value *= fade_.value;
      mDye.uniforms.v.value = vel.a.texture;
      mDye.uniforms.c.value = dye.a.texture;
      run(mDye, dye.b);
      dye.swap();
      for (let i = 0; i < 3; i++) {
        mWav.uniforms.h.value = wav.a.texture;
        run(mWav, wav.b);
        wav.swap();
        if (!i) for (let k = 0; k < N; k++) wv.value[k].z = 0;
      }
      gl.setRenderTarget(was);
      gl.toneMapping = tone;
      U.dyeT.value = dye.a.texture;
      U.wavT.value = wav.a.texture;
      nv = nd = nw = 0;
      void quiet;
    },
    photo() {
      const was = gl.getRenderTarget(), n = 160, b = new Uint8Array(n * n * 4), c = document.createElement("canvas");
      c.width = c.height = n;
      run(mShot, shot);
      gl.readRenderTargetPixels(shot, 0, 0, n, n, b);
      gl.setRenderTarget(was);
      const x = c.getContext("2d"), d = x.createImageData(n, n);
      for (let y = 0; y < n; y++) d.data.set(b.subarray((n - 1 - y) * n * 4, (n - y) * n * 4), y * n * 4);
      x.putImageData(d, 0, 0);
      return c.toDataURL("image/jpeg", 0.82);
    },
    dispose() {
      for (const t of [vel.a, vel.b, prs.a, prs.b, dye.a, dye.b, wav.a, wav.b, div, curl, shot]) t.dispose();
    }
  };
}

// app/labs/race-lab.js
import { createBlaze } from "../core/blaze.js";

// app/core/family.js
import * as T2 from "three";
import { V, clamp as clamp2, mix, damp, ease, calm as calm2 } from "../core/util.js";
import { mesh as mesh2, paint as paint2, box, turned as turned2, print, FONT, CLEAR } from "../core/kit.js";
import { label } from "../core/rice.js";
import { tr, onLang } from "../core/i18n.js";
import { METALS, KEYS, GROUP } from "./race-chem.js";
var CELL = [1.62, 1.16];
var SHELF = (r) => 0.22 + (4 - r) * CELL[1];
function makeRack() {
  const g = new T2.Group(), W = CELL[0] * 2 + 0.5, H = CELL[1] * 5 + 0.95, wood = paint2("#7a4a2a", { roughness: 0.5, clearcoat: 0.3 }), light = paint2("#b98352", { roughness: 0.55 });
  mesh2(box(W + 0.22, H + 0.16, 0.3, 0.07), wood, 0, H / 2, -0.32, g);
  for (const s of [-1, 1]) mesh2(box(0.16, H + 0.16, 0.95, 0.05), wood, s * (W / 2 + 0.05), H / 2, -0.02, g);
  mesh2(box(W + 0.1, 0.14, 0.95, 0.04), wood, 0, 0.02, -0.02, g);
  for (let r = 0; r < 5; r++) mesh2(box(W, 0.08, 0.62, 0.02), light, 0, SHELF(r) - 0.06, 0.06, g);
  const c = document.createElement("canvas");
  c.width = 936;
  c.height = 1696;
  const x = c.getContext("2d"), t = new T2.CanvasTexture(c);
  t.colorSpace = T2.SRGBColorSpace;
  t.anisotropy = 8;
  const f = new T2.Mesh(new T2.PlaneGeometry(W, W * 1696 / 936), new T2.MeshBasicMaterial({ map: t, toneMapped: false }));
  f.position.set(0, H / 2 + 0.02, -0.16);
  g.add(f);
  const PX = 936 / W, HH = 1696;
  let last = [{}, ""];
  const word = (s, px, py, size, max, col, align = "center", wt = 700) => {
    s = tr(s);
    x.font = `${wt} ${size}px ${FONT}`;
    const w = x.measureText(s).width;
    if (w > max) x.font = `${wt} ${size * max / w}px ${FONT}`;
    x.textAlign = align;
    x.textBaseline = "middle";
    x.fillStyle = col;
    x.fillText(s, px, py);
  };
  const draw = () => {
    const [got, hot] = last;
    const q = x.createLinearGradient(0, 0, 0, HH);
    q.addColorStop(0, "#17233f");
    q.addColorStop(1, "#0d1529");
    x.fillStyle = q;
    x.fillRect(0, 0, 936, HH);
    word("Group 1", 60 + CELL[0] * PX / 2, 74, 62, 380, "#ffffff");
    word("Group 2", 60 + CELL[0] * PX * 1.5, 74, 62, 380, "#ffffff");
    for (let r = 0; r < 5; r++) for (let k = 0; k < 2; k++) {
      const m = KEYS.find((m2) => METALS[m2].fam === k + 1 && METALS[m2].row === r), px = 60 + k * CELL[0] * PX + 8, y1 = HH / 2 + (H / 2 + 0.02 - SHELF(r)) * PX, h = CELL[1] * PX - 26, py = y1 - h - 6, w = CELL[0] * PX - 16;
      const M = METALS[m], on = m && got[m];
      x.fillStyle = !m ? "#121c35" : on ? "#22345f" : "#1a2747";
      x.beginPath();
      x.roundRect(px, py, w, h, 26);
      x.fill();
      if (!m) continue;
      if (on) {
        const e = x.createLinearGradient(px, 0, px + w, 0);
        e.addColorStop(0, M.edge + "00");
        e.addColorStop(1, M.edge + "99");
        x.fillStyle = e;
        x.beginPath();
        x.roundRect(px, py, w, h, 26);
        x.fill();
      }
      if (m === hot) {
        x.strokeStyle = "#ffe14d";
        x.lineWidth = 9;
        x.stroke();
      }
      word(m, px + w - 24, py + h * 0.55, 108, 190, "#ffffff", "right", 800);
      word(M.name, px + w - 26, py + h - 36, 38, 196, on ? "#ffffff" : "#c7d2ee", "right");
    }
    t.needsUpdate = true;
  };
  onLang(draw);
  draw();
  return { g, W, H, show(got, hot = "") {
    last = [{ ...got }, hot];
    draw();
  } };
}
function lump(k) {
  const o = k === "Mg" ? new T2.TorusKnotGeometry(0.13, 0.035, 40, 5, 2, 3) : new T2.IcosahedronGeometry(0.17, 2);
  if (k !== "Mg") {
    const p = o.attributes.position, v = V();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = Math.sin(v.x * 23 + v.y * 11) * Math.sin(v.y * 19 + v.z * 13);
      v.multiplyScalar(1 + n * 0.11);
      v.set(clamp2(v.x, -0.13, 0.13), clamp2(v.y, -0.12, 0.12), clamp2(v.z, -0.13, 0.13));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    o.computeVertexNormals();
  }
  return new T2.Mesh(o, new T2.MeshStandardMaterial({ color: k === "Cs" ? "#f1cf82" : k === "Ca" ? "#c9c4bb" : k === "Mg" ? "#d8dbe0" : "#e4e8ee", metalness: 0.95, roughness: k === "Ca" ? 0.5 : 0.2, envMapIntensity: 1.5 }));
}
function makeVial(k) {
  const g = new T2.Group();
  const glass = mesh2(turned2([[0, 0.01], [0.27, 0.01, 0.05], [0.27, 0.62, 0.05], [0.2, 0.68], [0.2, 0.72], [0.17, 0.72], [0.17, 0.67], [0.235, 0.6, 0.05], [0.235, 0.05, 0.04], [0, 0.05]], 20), CLEAR, 0, 0, 0, g);
  glass.renderOrder = 3;
  glass.castShadow = false;
  const oil = mesh2(new T2.CylinderGeometry(0.228, 0.228, 0.4, 20), new T2.MeshPhysicalMaterial({ color: "#f2cf6a", roughness: 0.08, transparent: true, opacity: 0.42, clearcoat: 1, depthWrite: false }), 0, 0.26, 0, g);
  oil.castShadow = false;
  const l = lump(k);
  l.castShadow = false;
  l.position.y = 0.2;
  l.scale.setScalar(0.95);
  g.add(l);
  mesh2(new T2.CylinderGeometry(0.215, 0.215, 0.16, 20), paint2("#22252d", { roughness: 0.4, clearcoat: 0.5 }), 0, 0.79, 0, g);
  g.userData = { mouth: 0.9, hit: [0.62, 1.05] };
  return g;
}
function createShellFilm(stage, film2) {
  const s = new T2.Scene(), cam = new T2.PerspectiveCamera(30, 1, 0.1, 200);
  s.environment = stage.scene.environment;
  s.environmentIntensity = 0.9;
  s.add(stage.makeSky([0.1, 0.15, 0.3], 5));
  const sun = new T2.DirectionalLight("#fff4de", 2.6);
  sun.position.set(-4, 8, 9);
  s.add(sun);
  const root = new T2.Group();
  s.add(root);
  const ball = new T2.SphereGeometry(1, 28, 20), dot = new T2.SphereGeometry(1, 10, 8), M4 = new T2.Matrix4(), Q0 = new T2.Quaternion(), P = V(), S3 = V(), C = new T2.Color(), E = V(), UP = V(0, 1, 0), QQ = new T2.Quaternion(), D = V();
  const inst = (n, m) => {
    const o = new T2.InstancedMesh(n > 100 ? dot : ball, m, n);
    o.frustumCulled = false;
    root.add(o);
    for (let i = 0; i < n; i++) o.setColorAt(i, C.set("#fff"));
    return o;
  }, core = inst(3, new T2.MeshPhysicalMaterial({ roughness: 0.25, clearcoat: 0.8, emissive: "#ffffff", emissiveIntensity: 0.12 })), el = inst(150, new T2.MeshBasicMaterial({ toneMapped: false })), h = inst(24, new T2.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.5 })), rings = [...Array(18)].map(() => {
    const m = new T2.Mesh(new T2.TorusGeometry(1, 0.016, 8, 90), new T2.MeshBasicMaterial({ color: "#7f9bdc", transparent: true, opacity: 0.75, toneMapped: false }));
    m.visible = false;
    root.add(m);
    return m;
  }), pull = [0, 1, 2].map(() => {
    const m = new T2.Mesh(new T2.CylinderGeometry(1, 1, 1, 10), new T2.MeshBasicMaterial({ color: "#ff9b3d", transparent: true, opacity: 0.8, toneMapped: false }));
    m.visible = false;
    root.add(m);
    return m;
  });
  const L = [...Array(6)].map(() => {
    const l = label(0.95, 640, 62);
    l.base = l.scale.clone();
    l.visible = false;
    s.add(l);
    return l;
  }), fade = (v, d) => ease(clamp2(v / d, 0, 1));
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
      let best = null, d0 = 90;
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
      const tall = stage.vw / stage.vh < 0.85;
      cam.aspect = stage.vw / stage.vh;
      cam.updateProjectionMatrix();
      const Dz = 4.8 / Math.tan(Math.PI / 12) * Math.max(1, (tall ? 1.02 : 1.5) / cam.aspect);
      cam.position.set(Math.sin(stage.view.th) * 6, 0, Dz);
      cam.lookAt(0, 0, 0);
      root.position.y = tall ? 0.5 : 0.5;
      const [a1, a2, a3, a4, a5] = film2.at;
      let ne = 0, nr = 0, nh = 0;
      spots = [];
      for (const l of L) l.visible = false;
      for (const p of pull) p.visible = false;
      const say = (i, w, x, y, on, k = 1) => {
        const l = L[i];
        l.visible = on;
        if (!on) return;
        l.say(...Array.isArray(w) ? w : [w]);
        l.scale.copy(l.base).multiplyScalar((tall ? 0.95 : 0.78) * k);
        l.position.set(x, y + root.position.y, 1.5);
      }, put = (o, i, x, y, z, r, col) => {
        o.setMatrixAt(i, M4.compose(P.set(x, y, z), Q0, S3.setScalar(Math.max(1e-3, r))));
        if (col) o.setColorAt(i, C.set(col));
      };
      const atom = (i, k, x, y, sc, u, { off = 0, glow = 0, to = [4, 1.2] } = {}) => {
        const M = METALS[k], R = (j) => (0.62 + j * 0.4) * sc;
        put(core, i, x, y, 0, 0.34 * sc * u, M.edge);
        spots.push(["Nucleus", x, y, 0]);
        M.shells.forEach((n, j) => {
          const r = R(j), o = rings[nr++];
          if (o) {
            o.visible = u > 0.02;
            o.position.set(x, y, 0);
            o.scale.setScalar(r * u);
            o.material.opacity = j === M.shells.length - 1 ? 0.95 * (1 - off) : 0.4;
            o.material.color.set(j === M.shells.length - 1 ? "#ffe14d" : "#7f9bdc");
          }
          for (let q = 0; q < n && ne < 150; q++) {
            const a = q / n * 6.283 + (calm2 ? 0 : t * (0.9 - j * 0.12)) + j, last = j === M.shells.length - 1, e = last ? off : 0;
            let ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
            if (e > 0) {
              ex = mix(ex, to[0], e);
              ey = mix(ey, to[1], e) + Math.sin(e * Math.PI) * 0.9;
            }
            put(el, ne++, ex, ey, 0.1, (last ? 0.11 + glow * 0.04 : 0.062) * sc * u, last ? "#ffe14d" : "#9fc0ff");
            if (last) spots.push(["Outer electron", ex, ey, 0]);
            if (glow && last) {
              const p = pull[i];
              p.visible = true;
              D.set(ex - x, ey - y, 0);
              const l = D.length();
              D.multiplyScalar(1 / l);
              p.position.set((x + ex) / 2, (y + ey) / 2, -0.1);
              p.quaternion.copy(QQ.setFromUnitVectors(UP, D));
              const w = 0.16 / Math.max(0.55, l / sc) ** 1.6 * sc * glow;
              p.scale.set(w, l, w);
            }
          }
        });
      };
      const trio = (glow, u = (i) => 1) => ["Li", "Na", "K"].forEach((k, i) => {
        const x = tall ? 0 : [-5, -0.7, 4.3][i], y = tall ? [2.9, 0.35, -2.6][i] : 0.3, sc = tall ? 0.62 : 1;
        atom(i, k, x, y, sc, u(i), { glow });
        say(i, METALS[k].name, tall ? 2.6 : x, tall ? y : y - [1.45, 1.85, 2.25][i], u(i) > 0.5);
      });
      if (mt < a1) trio(0, (i) => fade(mt - i * 0.8, 0.8));
      else if (mt < a2) trio(fade(mt - a1, 1));
      else if (mt < a3) {
        const v = fade(mt - a2 - 1.2, 2.2);
        atom(0, "K", tall ? -1 : -3.6, tall ? 1.4 : 0.3, tall ? 0.8 : 1.05, 1, { off: v, to: tall ? [1.6, -1.6] : [3.4, 0.2] });
        const wx = tall ? 1.6 : 3.4, wy = tall ? -1.6 : 0.2;
        for (let i = 0; i < 2; i++) {
          const y = wy + (i ? -1 : 1) * 1.05;
          put(h, nh++, wx, y, 0, 0.46, "#e2362f");
          put(h, nh++, wx - 0.42, y + (i ? 0.32 : -0.32), 0.1, 0.27, "#f4f7fb");
          put(h, nh++, wx + 0.44, y + 0.28, 0.1, 0.27, "#f4f7fb");
        }
        spots.push(["Water", wx, wy + 1, 0]);
        say(0, v > 0.6 ? "Potassium ion" : "Potassium", tall ? -1 : -3.6, tall ? -0.4 : -2.1, true);
        say(1, "Water", wx, wy - 2.1, true);
      } else if (mt < a4) {
        const u = mt - a3;
        for (let i = 0; i < 8; i++) {
          const w = (u * 0.55 + i / 8) % 1, x = tall ? (i % 3 - 1) * 1.05 - 1.7 : (i % 4 - 1.5) * 1.5 - 2.6, y = -2.4 + w * 5.4, k = Math.sin(w * Math.PI);
          put(h, nh++, x - 0.2, y, 0, 0.3 * k, "#f4f7fb");
          put(h, nh++, x + 0.2, y, 0, 0.3 * k, "#f4f7fb");
        }
        say(0, ["Hydrogen H₂", "burns"], tall ? -1.6 : -2.6, tall ? -3.4 : -2.9, true);
        const ox = tall ? 1.8 : 3.8;
        put(h, nh++, ox - 0.3, 0.4, 0, 0.5, "#e2362f");
        put(h, nh++, ox + 0.3, 0.75, 0.1, 0.28, "#f4f7fb");
        put(core, 0, ox + 1.25, 0.1, 0, 0.42, METALS.K.edge);
        say(1, ["Potassium hydroxide", "makes it pink"], ox + 0.3, tall ? -1.2 : -1.2, u > 0.8);
        spots.push(["Hydrogen", -2, 0, 0]);
      } else if (mt < a5) GROUP.forEach((k, i) => {
        const x = tall ? 0 : (i - 2) * 2.7, y = tall ? 3.1 - i * 1.5 : 0.3, u = fade(mt - a4 - i * 0.5, 0.6), r = (0.42 + i * 0.17) * (tall ? 0.7 : 1);
        put(h, nh++, tall ? -1.6 : x, y, 0, r * u, METALS[k].edge);
        put(el, ne++, (tall ? -1.6 : x) + Math.cos(t * 1.3 + i) * (r + 0.22), y + Math.sin(t * 1.3 + i) * (r + 0.22), 0.2, 0.12 * u, "#ffe14d");
        say(i, [METALS[k].name, String(METALS[k].ie)], tall ? 1.6 : x, tall ? y : y - 1.85, u > 0.5);
      });
      else {
        const u = fade(mt - a5, 0.8);
        atom(0, "K", tall ? 0 : -3.3, tall ? 2 : 0.3, tall ? 0.8 : 1.05, u);
        atom(1, "Ca", tall ? 0 : 3.3, tall ? -1.7 : 0.3, tall ? 0.8 : 1.05, fade(mt - a5 - 1, 0.8));
        say(0, ["Potassium", "one electron"], tall ? 0 : -3.3, tall ? 0.15 : -2.2, true);
        say(1, ["Calcium", "two electrons"], tall ? 0 : 3.3, tall ? -3.55 : -2.2, mt > a5 + 1.4);
      }
      for (let i = nr; i < 18; i++) rings[i].visible = false;
      for (let i = ne; i < 150; i++) put(el, i, 0, 0, 0, 1e-3);
      for (let i = nh; i < 24; i++) put(h, i, 0, 0, 0, 1e-3);
      if (mt >= a4 && mt < a5) for (let i = 0; i < 3; i++) put(core, i, 0, 0, 0, 1e-3);
      if (mt >= a2 && mt < a4) for (const i of [1, 2]) put(core, i, 0, 0, 0, 1e-3);
      if (mt >= a5) put(core, 2, 0, 0, 0, 1e-3);
      for (const o of [core, el, h]) {
        o.instanceMatrix.needsUpdate = true;
        o.instanceColor.needsUpdate = true;
      }
    },
    draw() {
      stage.draw(s, cam);
    }
  };
}

// app/labs/race-lab.js
import { METALS as METALS2, KEYS as KEYS2, GROUP as GROUP2 } from "./race-chem.js";
import { sound } from "../core/sound.js";
var film = { create: createShellFilm, at: [7, 14, 21, 28, 35], end: 41, captions: [[0, "Lithium, sodium, potassium. Each one has one electron alone on its outer shell. That makes them a family."], [7, "The nucleus pulls on that electron. The further out it is, the weaker the pull."], [14, "In water the electron leaves. Potassium loses it at once, because it is far away from the nucleus."], [21, "The water becomes hydrogen gas, and a base stays in the water. The base makes the indicator pink."], [28, "Down the family it gets easier and easier. The numbers say how much energy it takes to pull the electron off."], [35, "Calcium stands next to potassium. It must give two electrons, and they are held more tightly. So it is calmer."]] };
var notes = `
<div><h3>The idea in one sentence</h3><p>Metals of one family behave alike, and the further down they stand, the more easily they give away their outer electron.</p></div>
<div><h3>How the round works</h3><p>The class guesses which of three metals is the wildest, then puts lithium, sodium and potassium into water one after the other. A few drops of phenolphthalein are in the water: it turns pink where a base is made. After that they predict rubidium, which no school may show, and see it. Then they can try all seven metals, stir the pink water with a finger and keep photos of it.</p></div>
<div><h3>Three things to try</h3><ul><li><b>The neighbours.</b> Compare sodium with magnesium, and potassium with calcium. Same row, next family.</li><li><b>Milky water.</b> Watch what calcium does to the water. Its base hardly dissolves.</li><li><b>Water paintings.</b> Stir while the metal is still running, and take a photo for the class chart.</li></ul></div>
<div><h3>Questions to ask</h3><ul><li>What do all the metals in the left row do? What is different?</li><li>Why does the water turn pink?</li><li>Rubidium stands below potassium. What do you expect, and why?</li><li>Why are these metals kept in oil?</li></ul></div>
<div class="warn"><h3>If you do it for real</h3><p>Only a trained teacher may show lithium, sodium and potassium: pieces no larger than a grain of rice, a wide trough, safety screens, goggles for everybody, and distance. Never let pupils do it, and never use rubidium or caesium. The Royal Society of Chemistry describes <a href="https://edu.rsc.org/resources/alkali-metals/731.article">the demonstration</a> and has <a href="https://edu.rsc.org/lesson-plans/how-do-alkali-metals-react-with-water-14-16-years/89.article">a lesson plan where the class predicts rubidium and caesium</a>.</p></div>
<div><h3>Where it fits</h3><p>Middle and high school: families of the periodic table, properties of the metals of groups 1 and 2, and their hydroxides (NGSS HS-PS1-1 and HS-PS1-2, AP Chemistry 1.7). In the Georgian exam programme it belongs to 1.5 (periodic law) and 5.2 (metals of groups 1 and 2).</p></div>
<div><h3>What is real and what is simplified</h3><p>The order, the flame colours and the numbers are real. Lithium and sodium take longer in real life, and a large piece of sodium can also catch fire. Potassium burns with a lilac flame, because the hydrogen lights up and potassium vapour colours it. Rubidium and caesium are heavier than water and explode at once, and caesium usually breaks the glass. Magnesium does almost nothing in cold water. The water moves by the laws of flow, in a flat layer. The pieces are drawn larger than they should ever be.</p></div>`;
var LEARNED = ["Metals in one column of the periodic table behave alike.", "Down the column they get wilder, because the outer electron is further away.", "Metal and water make hydrogen gas and a base."];
var ASK = [
  { q: "Francium stands below caesium. What would it do in water?", right: "React even more easily", wrong: ["Nothing, it is too heavy", "Turn the water green"], why: "Its outer electron is even further from the nucleus. But francium is so rare that nobody has ever seen a piece of it." },
  { q: "Why does the water turn pink?", right: "A base is made in it", wrong: ["The metal is pink inside", "The flame colours it"], why: "The metal and the water make a hydroxide. That is a base, and the indicator in the water turns pink in a base." },
  { q: "Why are these metals kept in oil?", right: "So that air and water cannot reach them", wrong: ["So that they stay shiny and wet", "Oil makes them stronger"], why: "They react with the water and the oxygen in the air. Oil keeps both away." }
];
var race_lab_default = {
  id: "race",
  title: "Metals on water",
  blurb: "One family, seven metals. Each is wilder than the one before.",
  topic: "Families of elements",
  thumb: "assets/race.jpg",
  mood: true,
  lamp: true,
  notes,
  film,
  build({ stage, elephant, group, ui, refresh }) {
    const R = 3.75, S = { phase: "guess", t: 0, bet: null, story: true, i: 0, run: [], joy: 0, dark: 0, night: false, streak: 0, shake: 0, over: false, last: "", time: 0, duck: 0 };
    let data = store.get("race", {}), res = null, cleared = null, times = 0, narrow = false, table = "", stir = null;
    if (!data || typeof data !== "object" || Array.isArray(data)) data = {};
    data.got = data.got && typeof data.got === "object" ? data.got : {};
    data.art = Array.isArray(data.art) ? data.art.filter((a) => a && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(a.p)).slice(-9) : [];
    const bowl = new T3.Group(), pool = makePool(stage, R), fx = createBlaze(group, stage, stage.quality > 1 ? { sparks: 130, drops: 90, puffs: 60 } : {}), rack = makeRack(), party = createParty(group), look = V2(0, 3, 0), P1 = V2(), ray = new T3.Raycaster(), m2 = new T3.Vector2(), flat = new T3.Plane(new T3.Vector3(0, 1, 0), 0);
    group.add(bowl, rack.g);
    bowl.add(pool.g);
    pool.g.position.y = 1.08;
    const LEVEL = 1.08;
    const balls = [0, 1, 2].map(() => {
      const b = new T3.Mesh(new T3.SphereGeometry(1, 28, 20), new T3.MeshStandardMaterial({ color: "#eef1f6", metalness: 1, roughness: 0.07, envMapIntensity: 1.9 }));
      b.visible = false;
      b.castShadow = false;
      b.userData.fit = false;
      group.add(b);
      return b;
    }), solids = Object.fromEntries(["Li", "Ca", "Mg"].map((k) => {
      const m = lump(k);
      m.visible = false;
      m.userData.fit = false;
      group.add(m);
      return [k, m];
    }));
    const roof = new T3.Mesh(new T3.BoxGeometry(0.1, 0.1, 0.1), new T3.MeshBasicMaterial({ visible: false }));
    group.add(roof);
    const mouth = { x: 0, z: 0, top: 1.9, r: 2.7, ring: 1.6, bottom: () => LEVEL, label: "the water" }, save = () => store.set("race", data), count = () => KEYS2.filter((k) => data.got[k]).length, STORY = ["Li", "Na", "K"], go = (p) => {
      S.phase = p;
      S.t = 0;
      lay();
      refresh();
    }, w2 = (x, y) => [bowl.position.x + x * R * 0.94, bowl.position.z - y * R * 0.94], busy = () => S.run.length > 0, choices = () => S.story ? S.phase === "drop" ? [S.i < 3 ? STORY[S.i] : "Rb"] : [] : S.phase === "free" ? KEYS2 : [];
    const hands = createHands({ stage, elephant, group, rules: { depth: 1.2, reach: 3, say: (s) => ui.note(s, 4), refuse: () => S.run.length > 2 ? "Wait until one of them is gone." : "", loud: () => false, targets: (i) => i.key[0] === "m" ? [mouth] : [], can: (i) => choices().includes(i.key.slice(1)), onDrop(i) {
      put(i.key.slice(1));
    }, next: (more) => {
      const c = choices();
      if (!c.length || busy() && !more) return null;
      const k = c.length === 1 ? c[0] : KEYS2.find((k2) => !data.got[k2]) || "K";
      return !S.story && !more ? null : { key: "m" + k, to: mouth };
    } } }), items = hands.items;
    for (const k of KEYS2) hands.add("m" + k, makeVial(k), { kind: "drop", name: METALS2[k].name });
    function put(k) {
      const M = METALS2[k], a = Math.random() * 6.28, slot = [0, 1, 2].find((i) => !S.run.some((q2) => q2.slot === i)) ?? 0;
      const q = { k, M, slot, x: Math.cos(a) * 0.22, y: Math.sin(a) * 0.22, h: 1.6, vh: 0, vx: 0, vy: 0, dir: Math.random() * 6.28, m: 1, t: 0, wet: false, lit: 0, sp: 0 };
      S.run.push(q);
      S.last = k;
      S.time = 0;
      fx.colour(slot, M.core, M.edge);
      ui.note("");
      sound.pop(300, 0.1, 1.3);
      rack.show(data.got, k);
      if (S.story) go("run");
      else refresh();
    }
    function blast(q) {
      const M = q.M, [wx, wz] = w2(q.x, q.y), s = M.blast;
      fx.flash(wx, LEVEL + 0.5, wz, 7 * s, M.edge);
      fx.column(wx, LEVEL - 0.02, wz, 1.02 * s ** 0.5, M.edge);
      S.slow = calm3 ? 0 : 1.5;
      S.ball = { i: q.slot, k: 1, s, x: wx, z: wz };
      fx.splash(wx, LEVEL + 0.05, wz, Math.round(130 * s), 5.6 * s ** 0.5);
      fx.spark(wx, LEVEL + 0.2, wz, Math.round(80 * s), 6.5 * s ** 0.5, M.edge);
      fx.steam(wx, LEVEL + 0.2, wz, Math.round(24 * s), 0.95 * s, 2.3, "#ffffff", 0.35);
      pool.drop(q.x, q.y, -1.9 * s, 0.16 * s);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * 6.283 + Math.random();
        pool.push(q.x + Math.cos(a) * 0.1, q.y + Math.sin(a) * 0.1, Math.cos(a) * 2.6 * s, Math.sin(a) * 2.6 * s, 0.1);
      }
      pool.dye(q.x, q.y, 5 * s, 0, 0.13 * s);
      S.shake = s;
      S.duck = 1.3;
      S.boom = 1;
      S.boomC = M.edge;
      S.bx = wx;
      S.bz = wz;
      [70, 52, 41].forEach((f, i) => setTimeout(() => sound.note(f, 0.5, 0.9), i * 35));
      sound.hiss(0.4, 300);
      setTimeout(() => sound.hiss(0, 900), 420);
    }
    function gone(q) {
      const k = q.k, fresh2 = !data.got[k];
      data.got[k] = 1;
      cleared = null;
      save();
      S.run = S.run.filter((p) => p !== q);
      fx.flame(q.slot, 0, -9, 0, 0);
      pool.light(q.slot, 0, -9, 0, null, 0);
      rack.show(data.got, k);
      if (S.story) {
        S.gap = 1.5;
        go("gone");
      } else {
        if (fresh2) {
          S.joy = 1.6;
          party.burst(bowl.position.x, 4.4, 0.6, 60, [q.M.edge, "#ffffff", "#ff5fb0", "#ffd34d"]);
        }
        if (count() === KEYS2.length && fresh2) {
          res = { id: ++times, kind: "all" };
          go("done");
        } else refresh();
      }
    }
    const wager = (k) => () => {
      S.bet = k;
      sound.pop(520, 0.08, 1.3);
      go("drop");
    };
    function fresh() {
      S.run = [];
      S.ball = null;
      S.slow = 0;
      S.boom = 0;
      pool.clear();
      fx.still();
      for (const b of balls) b.visible = false;
      for (const k in solids) solids[k].visible = false;
      for (let i = 0; i < 4; i++) pool.light(i, 0, -9, 0, null, 0);
    }
    function free() {
      S.story = false;
      res = null;
      party.clear();
      ui.note("");
      fresh();
      go("free");
    }
    function begin() {
      Object.assign(S, { bet: null, story: true, i: 0, night: false, streak: 0, right: 0 });
      res = null;
      party.clear();
      ui.note("");
      fresh();
      rack.show(data.got, "");
      go("guess");
    }
    function photo() {
      const p = pool.photo();
      data.art = [...data.art, { p, k: S.last }].slice(-9);
      cleared = null;
      save();
      S.flash = 1;
      sound.pop(900, 0.12, 1.6);
      setTimeout(() => sound.pop(600, 0.1, 1.2), 90);
      ui.note("The painting is in the class chart.", 4);
      refresh();
    }
    const cv = stage.gl.domElement, at = (e) => {
      const r = cv.getBoundingClientRect();
      m2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
      ray.setFromCamera(m2, stage.camera);
      flat.constant = -LEVEL;
      return ray.ray.intersectPlane(flat, P1) ? [(P1.x - bowl.position.x) / R, -(P1.z - bowl.position.z) / R] : null;
    };
    cv.addEventListener("pointerdown", (e) => {
      if (!hands.active || hands.held || stir || e.button) return;
      const p = at(e);
      if (!p || Math.hypot(...p) > 0.97) return;
      stir = { id: e.pointerId, p, t: performance.now() };
      pool.drop(...p, -0.22, 0.05);
      sound.pop(700 + Math.random() * 200, 0.03, 1.8);
      S.stirred = true;
    });
    cv.addEventListener("pointermove", (e) => {
      if (!stir || e.pointerId !== stir.id) return;
      const p = at(e);
      if (!p || Math.hypot(...p) > 0.97) return;
      const n = performance.now(), dt = Math.max(8, n - stir.t) / 1e3, vx = clamp3((p[0] - stir.p[0]) / dt, -5, 5), vy = clamp3((p[1] - stir.p[1]) / dt, -5, 5);
      pool.push(...p, vx * 0.55, vy * 0.55, 0.075);
      pool.drop(...p, -0.05 * Math.min(1, Math.hypot(vx, vy)), 0.035);
      stir.p = p;
      stir.t = n;
    });
    for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, (e) => {
      if (stir?.id === e.pointerId) stir = null;
    });
    const QL = new T3.Color(), lab = {
      hands,
      state: S,
      noGoggles: true,
      keys: KEYS2.map((k) => "m" + k),
      extraKeys: [["Stir the water", () => {
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * 6.283;
          pool.push(Math.cos(a) * 0.5, Math.sin(a) * 0.5, -Math.sin(a) * 1.6, Math.cos(a) * 1.6, 0.16);
        }
      }]],
      keyName: (i) => i.name,
      layout(n) {
        narrow = n;
        bowl.position.set(n ? 0 : -1.25, 0, n ? 1.3 : 0.4);
        bowl.scale.setScalar(1);
        mouth.x = bowl.position.x;
        mouth.z = bowl.position.z;
        rack.g.position.set(n ? 0.75 : 5.35, n ? 1.75 : 0.1, n ? -3.7 : -1.4);
        rack.g.scale.setScalar(n ? 0.98 : 1);
        roof.position.set(bowl.position.x, n ? 5.6 : 6.4, 0);
        elephant.group.scale.setScalar(n ? 0.44 : 0.6);
        elephant.place(...n ? [-2.8, -3, 0.4] : [-6.5, -2.3, 0.6]);
        elephant.brush.visible = false;
        elephant.wear(true);
        const L = {};
        for (const k of KEYS2) {
          const M = METALS2[k], s = rack.g.scale.x;
          L["m" + k] = [rack.g.position.x + ((M.fam - 1.5) * CELL[0] - 0.5) * s, rack.g.position.z + 0.14 * s, rack.g.position.y + (SHELF(M.row) - 0.02) * s];
        }
        hands.layout(L);
        for (const i of Object.values(items)) i.model.scale.setScalar(rack.g.scale.x * 0.98);
        lay(true);
      },
      leave() {
        elephant.brush.visible = true;
        elephant.wear(false);
        elephant.group.scale.setScalar(1);
        stage.dim = 0;
        stage.lampPower = 0;
        S.night = false;
        S.over = true;
        stir = null;
        sound.hiss(0, 900);
      },
      frame: (n) => ({ tall: n ? 9.6 : 6.7, wide: n ? 8.1 : 14.9, lift: n ? 2.3 : 2.6, z: n ? 0 : -0.2, ph: n ? 0.5 : 0.46 }),
      tick(dt, t) {
        if (S.over) {
          S.over = false;
          begin();
          elephant.wear(true);
        }
        S.slow = Math.max(0, (S.slow || 0) - dt);
        const f = Math.min(dt, 0.05) * (S.slow > 0 ? mix2(1, 0.32, Math.min(1, S.slow * 2.2)) : 1), p = S.phase;
        S.t += f;
        hands.tick(dt, t);
        party.tick(dt);
        S.joy = Math.max(0, S.joy - dt);
        S.duck = Math.max(0, S.duck - dt);
        let fire = 0, fizz = 0;
        S.time += busy() ? f : 0;
        if (Math.random() < f * 0.7) {
          const a = Math.random() * 6.28;
          pool.push(Math.cos(a) * 0.6, Math.sin(a) * 0.6, (Math.random() - 0.5) * 0.14, (Math.random() - 0.5) * 0.14, 0.2);
        }
        for (const b of balls) b.visible = false;
        for (const k in solids) solids[k].visible = false;
        for (const q2 of [...S.run]) {
          const M = q2.M;
          if (!q2.wet) {
            q2.vh -= 11 * f;
            q2.h += q2.vh * f;
            if (q2.h <= 0) {
              q2.h = 0;
              q2.wet = true;
              pool.drop(q2.x, q2.y, -0.9, 0.06);
              const [a, b] = w2(q2.x, q2.y);
              fx.splash(a, LEVEL, b, 14, 2.1);
              sound.pop(420, 0.12, 1.6);
            }
          } else {
            q2.t += f;
            if (q2.k !== "Mg") q2.m -= f / M.time;
          }
          const sz = Math.cbrt(Math.max(0.02, q2.m)), sp = M.speed;
          if (q2.wet && sp) {
            q2.dir += (Math.random() - 0.5) * f * 26 * (0.3 + sp);
            const j = sp * (4 + 5 * Math.random());
            q2.vx += Math.cos(q2.dir) * j * f;
            q2.vy += Math.sin(q2.dir) * j * f;
            const v = Math.hypot(q2.vx, q2.vy), lim = sp * (1.15 - 0.25 * q2.m);
            if (v > lim) {
              q2.vx *= lim / v;
              q2.vy *= lim / v;
            }
            q2.x += q2.vx * f;
            q2.y += q2.vy * f;
            const r = Math.hypot(q2.x, q2.y);
            if (r > 0.88) {
              const nx = q2.x / r, ny = q2.y / r, d = q2.vx * nx + q2.vy * ny;
              if (d > 0) {
                q2.vx -= 1.9 * d * nx;
                q2.vy -= 1.9 * d * ny;
                q2.dir = Math.atan2(q2.vy, q2.vx);
              }
              q2.x = nx * 0.88;
              q2.y = ny * 0.88;
            }
          }
          const [wx, wz] = w2(q2.x, q2.y), ph = t * 40 + q2.slot;
          if (q2.wet && !M.blast) {
            const go_ = q2.k === "Mg" ? 0.02 : q2.k === "Li" ? 0.55 : q2.k === "Ca" ? 0.5 : 1.1;
            fizz = Math.max(fizz, go_ * sz);
            pool.dye(q2.x - q2.vx * 0.03, q2.y - q2.vy * 0.03, (q2.k === "Mg" ? 0.012 : q2.k === "Li" ? 0.16 : q2.k === "Ca" ? 0.1 : 0.3) * f * 60 * 0.16, M.milk ? 0.55 * f * 60 * 0.1 : 0, 0.045 + 0.02 * sz);
            const a = Math.random() * 6.283;
            pool.push(q2.x + Math.cos(a) * 0.03, q2.y + Math.sin(a) * 0.03, -q2.vx * 1.1 + Math.cos(a) * go_ * 0.5, -q2.vy * 1.1 + Math.sin(a) * go_ * 0.5, 0.05);
            pool.drop(q2.x + (Math.random() - 0.5) * 0.05, q2.y + (Math.random() - 0.5) * 0.05, (Math.random() - 0.5) * 0.3 * go_, 0.022);
            if (Math.random() < f * 34 * go_) fx.steam(wx, LEVEL + 0.1, wz, 1, 0.26 + 0.2 * sz, 0.75, "#ffffff", 0.1);
            if (Math.random() < f * 20 * go_) fx.splash(wx, LEVEL + 0.03, wz, 1, 1.5);
          }
          const body = ["Li", "Ca", "Mg"].includes(q2.k) ? solids[q2.k] : balls[q2.slot];
          body.visible = !(M.blast && q2.t > M.time);
          const bob = q2.wet ? Math.sin(ph * 0.3) * 0.012 : 0;
          if (body === solids[q2.k]) {
            body.scale.setScalar(q2.k === "Mg" ? 1.5 : 1.25 * sz);
            body.position.set(wx, LEVEL + q2.h * 1.6 + 0.07 * sz + bob + (q2.k === "Ca" ? Math.sin(t * 2.1) * 0.04 : 0), wz);
            body.rotation.set(t * 0.2 * sp * 10, q2.dir * 0.4 + t * 0.3, 0);
          } else {
            const w = 0.19 * sz * (1 + Math.sin(ph) * 0.05 * (q2.wet ? 1 : 0));
            const melt = q2.wet ? Math.min(1, q2.t * 1.4) : 0;
            body.scale.set(w, w * mix2(0.8, 0.86, melt), w);
            body.material.roughness = mix2(0.3, 0.06, melt);
            body.material.color.set(q2.k === "Cs" ? "#f3d48c" : "#eef1f6");
            body.position.set(wx, LEVEL + q2.h * 1.6 + w * 0.62 + bob - (M.blast && q2.wet ? Math.min(0.3, q2.t * 0.6) : 0), wz);
          }
          if (q2.wet && M.fire && !M.blast) {
            q2.lit = Math.min(1, q2.lit + f * 5);
            const fl = q2.lit * (0.36 + 0.5 * sz) * (0.9 + 0.1 * Math.sin(t * 23));
            fx.flame(q2.slot, wx, LEVEL + 0.1, wz, fl * 1.35, clamp3(-q2.vx * 0.9, -0.7, 0.7));
            pool.light(q2.slot, wx, LEVEL + 0.55, wz, fx.edge(q2.slot), fl * 2.4 * (0.85 + 0.15 * Math.sin(t * 31)));
            fire = Math.max(fire, fl);
            S.lx = wx;
            S.lz = wz;
            QL.copy(fx.edge(q2.slot));
            if (Math.random() < f * 26) fx.spark(wx, LEVEL + 0.2, wz, 1 + (Math.random() * 2 | 0), 2.4, M.edge);
            if (Math.random() < f * 5) sound.pop(1200 + Math.random() * 1200, 0.02, 0.5);
          }
          if (M.blast && q2.wet && q2.t > M.time && !q2.done) {
            q2.done = true;
            blast(q2);
          }
          if (q2.done && q2.t > M.time + 1.9) {
            gone(q2);
            continue;
          }
          if (!M.blast && q2.m <= 0.02) {
            if (q2.k !== "Li" && q2.k !== "Ca") {
              fx.spark(wx, LEVEL + 0.1, wz, q2.k === "K" ? 60 : 26, q2.k === "K" ? 4.4 : 3, M.edge);
              fx.flash(wx, LEVEL + 0.2, wz, q2.k === "K" ? 2.6 : 1.4, M.edge);
              fx.splash(wx, LEVEL, wz, 18, 2.8);
              fx.steam(wx, LEVEL + 0.1, wz, 7, 0.5, 1);
              pool.drop(q2.x, q2.y, -0.9, 0.07);
              sound.pop(180, 0.22, 0.8);
              sound.note(q2.k === "K" ? 98 : 131, 0.2, 0.5);
            }
            gone(q2);
          } else if (q2.k === "Mg" && q2.t > 6) gone(q2);
        }
        if (S.ball) {
          const b = S.ball;
          b.k -= f * 1.25;
          if (b.k <= 0) {
            fx.flame(b.i, 0, -9, 0, 0);
            S.ball = null;
          } else fx.flame(b.i, b.x, LEVEL + 0.05, b.z, 1.75 * b.s ** 0.5 * Math.min(1, (1 - b.k) * 14 + 0.4) * Math.min(1, b.k * 1.7), 0);
        }
        if (S.boom > 0) {
          S.boom = Math.max(0, S.boom - f * 1.15);
          pool.light(3, S.bx, LEVEL + 0.8, S.bz, QL.set(S.boomC), S.boom * S.boom * 22);
          fire = Math.max(fire, S.boom * 2.2);
          S.lx = S.bx;
          S.lz = S.bz;
        }
        sound.hiss(fizz * 0.05 + fire * 0.03, 1400 + 900 * fizz);
        S.shake = Math.max(0, S.shake - f * 1.6);
        bowl.position.y = Math.abs(Math.sin(t * 38)) * S.shake * 0.05;
        bowl.rotation.z = Math.sin(t * 31) * S.shake * 0.012;
        stage.dim += ((S.night ? 0.92 : clamp3(fire * 1.1, 0, 0.72)) - stage.dim) * damp2(fire ? 7 : 2.2, f);
        if (fire) {
          stage.lamp.color.copy(QL).lerp(V1.set("#ffffff"), 0.22);
          stage.lampAt(S.lx, LEVEL + 1, S.lz + 0.3);
        }
        stage.lampPower = fire * 0.85;
        fx.tick(f, LEVEL, (x, z, k) => {
          const a = (x - bowl.position.x) / R, b = -(z - bowl.position.z) / R;
          if (Math.hypot(a, b) < 0.97) pool.drop(a, b, -k, 0.03);
        });
        pool.tick(f);
        if (p === "gone" && (S.gap -= f) <= 0) {
          S.i++;
          if (S.i < 3) {
            pool.rinse();
            go("drop");
          } else if (S.i === 3) {
            S.right = S.bet === "K";
            go("predict");
          } else {
            S.joy = 3;
            party.burst(bowl.position.x, 4.6, 0.6, 140, ["#ff5fb0", "#ffffff", "#b765ff", "#ffd34d"]);
            [0, 4, 7, 12].forEach((d, i) => setTimeout(() => sound.note(523 * 2 ** (d / 12), 0.1, 1.2), i * 110));
            res = { id: ++times, kind: "story" };
            go("done");
          }
        }
        const Hh = hands.held || hands.busy, q = S.run[S.run.length - 1];
        if (Hh) look.copy(Hh.pos).setY(Hh.pos.y + 0.3);
        else if (q) {
          const [a, b] = w2(q.x, q.y);
          look.set(a, 1.2, b);
        } else if (p === "guess" || p === "predict") look.copy(stage.camera.position);
        else look.set(bowl.position.x, 1.2, bowl.position.z);
        return { wow: S.duck > 0 ? 1 : S.joy > 0 ? Math.min(1, S.joy) : fire > 0.2 ? 0.6 : 0, look, quiet: busy() || p === "guess" || p === "predict" || p === "gone" };
      },
      hint() {
        const p = S.phase, q = S.run[S.run.length - 1], M = q && METALS2[q.k];
        if (p === "done") return S.night ? "Drop another one in the dark!" : { story: "Down the family, each metal is wilder than the last.", all: "You have met all seven metals!" }[res.kind];
        if (q) return q.done || M.blast && q.t > M.time ? `${M.name} explodes!` : { Li: "Lithium fizzes and swims slowly.", Na: "Sodium melts to a silver ball and races.", K: "Potassium burns with a lilac flame!", Rb: "Hold on…", Cs: "Hold on…", Ca: "Calcium fizzes and makes the water milky.", Mg: "Magnesium hardly does anything in cold water." }[q.k];
        return { guess: "Lithium, sodium, potassium: three metals of one family. Which one goes wildest in water?", drop: `Put the ${METALS2[choices()[0] || "Li"].name.toLowerCase()} into the water.`, run: "", gone: "Look at the water: pink means a base.", predict: `${S.right ? "Right, potassium was the wildest! " : "It was potassium! "}Rubidium stands below it. What will it do?`, free: count() < 7 ? "Which metal now? You can stir the water with your finger." : "Paint with metals and stir with your finger." }[p];
      },
      buttons() {
        const p = S.phase, b = (label2, go2, main) => ({ label: label2, go: go2, main }), light = { label: "Lights off", on: S.night, go: () => {
          S.night = !S.night;
          sound.pop(S.night ? 200 : 520, 0.1, 1);
          refresh();
        } }, bet2 = (k) => () => {
          S.bet2 = k;
          sound.pop(520, 0.08, 1.3);
          pool.rinse();
          go("drop");
        };
        if (p === "guess") return ["Li", "Na", "K"].map((k) => b(METALS2[k].name, wager(k)));
        if (p === "predict") return [b("Be calmer", bet2(0)), b("The same", bet2(1)), b("Go wilder", bet2(2))];
        if (p === "done") return [b("Try all metals", free), b("Show the result", () => ui.ending.reopen(), true)];
        if (p === "free") return [light, ...S.last ? [b("Take a photo", photo), b("Fresh water", () => {
          pool.rinse();
          S.last = "";
          sound.pop(330, 0.1, 1.2);
          refresh();
        })] : []];
        return [];
      },
      step() {
        return S.story && S.phase !== "done" ? [{ guess: 1, drop: S.i < 3 ? 2 : 4, run: S.i < 3 ? 2 : 4, gone: S.i < 3 ? 2 : 4, predict: 3 }[S.phase], 4] : null;
      },
      restart: () => S.story && ["drop", "predict"].includes(S.phase) && !hands.busy && !hands.held ? begin : null,
      done: () => ({ guess: "What do you think? Press one of the answers.", predict: "What do you think? Press one of the answers." })[S.phase] || "Nothing to do yet. Just watch.",
      finish() {
        if (S.phase !== "done" || !res || S.night) return S.phase === "done" && res ? lab.card : null;
        const bar = (k) => ({ name: METALS2[k].name, v: METALS2[k].ie, text: `${METALS2[k].ie} kJ/mol`, fill: METALS2[k].edge, main: k === "Li" || k === "Rb" }), next = [{ title: "All seven metals", blurb: "Caesium is waiting. And paint with pink water", thumb: "assets/race-all.jpg", go: free }, { title: "Why is it getting wilder?", blurb: "Look at the last electron", thumb: "assets/race-film.jpg", go: () => ui.film() }, { title: "Silver tree", blurb: "Draw with copper wire, and watch real silver grow on it.", thumb: "assets/silver.jpg", go: () => {
          location.hash = "silver";
        } }], base = { id: res.id, unit: "", learned: LEARNED, next };
        return lab.card = res.kind === "story" ? { ...base, n: 1, label: "outer electron in each. The bars show how hard it is to pull off.", say: S.bet2 === 2 ? "You saw it coming! The lower, the wilder." : "Surprise! The lower, the wilder.", bars: ["Li", "Na", "K", "Rb"].map(bar), ask: ASK[(res.id - 1) % 2] } : { ...base, n: 7, label: "metals tried. The bars show how hard it is to pull the outer electron off.", say: "You have met all seven metals!", bars: GROUP2.map(bar), ask: ASK[2] };
      },
      cheer() {
        S.joy = 1.6;
        party.burst(bowl.position.x, 4.4, 0.6, 50);
      },
      stats: () => [[S.last || "–", "in the water"], [S.last ? `${METALS2[S.last].mp} °C` : "–", "melts at"], [`${count()} / 7`, "metals tried"]],
      chart: { empty: "Metals and water paintings of the class are kept here.", count: () => count() + data.art.length, canUndo: () => !!cleared, clear() {
        if (cleared) {
          data = cleared;
          cleared = null;
        } else {
          cleared = data;
          data = { got: {}, art: [] };
        }
        save();
        rack.show(data.got, "");
      }, html: () => (data.art.length ? `<li><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${[...data.art].reverse().map((a) => `<img src="${a.p}" alt="" style="width:100%;border-radius:50%;display:block">`).join("")}</div></li>` : "") + (count() ? '<li><div class="t"><span>Energy to pull one electron off, in kJ/mol</span></div></li>' : "") + KEYS2.filter((k) => data.got[k]).map((k) => `<li><div class="t"><span>${METALS2[k].name}</span><strong>${METALS2[k].ie}</strong></div><div class="b"><i style="width:${METALS2[k].ie / 7.4}%;background:${METALS2[k].edge}"></i></div></li>`).join("") },
      debug: { S, begin, go, put, free, pool, fx, rack, data: () => data, photo, fresh }
    };
    function lay(now) {
      const id = S.story + narrow;
      if (id === table && !now) {
        refresh();
        return;
      }
      table = id;
      hands.only(KEYS2.map((k) => "m" + k), now);
      refresh();
    }
    return lab;
  }
};
var V1 = new T3.Color();
export {
  race_lab_default as default
};
