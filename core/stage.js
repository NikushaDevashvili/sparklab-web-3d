// app/core/stage.js
import * as T3 from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// app/core/lite.js
import * as T from "three";
import { ROOM, LUM, LAMP, LAMPAT } from "./stage.js";
var A0 = { value: new T.Vector3(1, 1, 1) };
var AX = { value: new T.Vector3() };
var AY = { value: new T.Vector3() };
var AZ = { value: new T.Vector3() };
var ROOMT = { value: null };
var all = /* @__PURE__ */ new Set();
var quickShadows = (f) => f.replace("#include <shadowmap_pars_fragment>", T.ShaderChunk.shadowmap_pars_fragment.replace(/#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)[\s\S]*?#elif defined\( SHADOWMAP_TYPE_VSM \)/, `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
  vec2 ts=1./shadowMapSize;shadow=0.;for(int k=0;k<2;k++){vec2 q=shadowCoord.xy+(k==0?vec2(-.55,-.25):vec2(.55,.25))*ts,f=fract(q*shadowMapSize-.5),b=(floor(q*shadowMapSize-.5)+.5)*ts;
  shadow+=.5*mix(mix(texture2DCompare(shadowMap,b,shadowCoord.z),texture2DCompare(shadowMap,b+vec2(ts.x,0.),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,b+vec2(0.,ts.y),shadowCoord.z),texture2DCompare(shadowMap,b+ts,shadowCoord.z),f.x),f.y);}
  #elif defined( SHADOWMAP_TYPE_VSM )`));
function measureRoom(data, w, h, room, gain = 1.15) {
  const f = T.DataUtils.fromHalfFloat, s = [A0, AX, AY, AZ].map(() => [0, 0, 0]);
  let n = 0;
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
    const la = ((y + 0.5) / h - 0.5) * Math.PI, lo = ((x + 0.5) / w - 0.5) * 6.283185, k = Math.cos(la), d = [1, k * Math.cos(lo), Math.sin(la), k * Math.sin(lo)], i = (y * w + x) * 4;
    n += k;
    for (let c = 0; c < 3; c++) {
      const L = Math.min(40, f(data[i + c])) * k;
      for (let j = 0; j < 4; j++) s[j][c] += L * d[j];
    }
  }
  [A0, AX, AY, AZ].forEach((u, j) => u.value.fromArray(s[j]).multiplyScalar(gain / n * (j ? 2 : 1)));
  ROOMT.value = room;
}
function lite(base) {
  const metal = base.metalness || 0, rough = base.roughness ?? 0.5, coat = base.clearcoat || 0, m = new T.MeshPhongMaterial({ vertexColors: base.vertexColors, side: base.side, transparent: base.transparent, opacity: base.opacity, depthWrite: base.depthWrite, shininess: 6 + 130 * Math.pow(1 - Math.min(rough, coat ? 0.35 : 1), 2), specular: new T.Color(1, 1, 1).multiplyScalar(0.03 + 0.1 * (1 - rough) + 0.14 * coat) });
  m.color = base.color;
  m.emissive = base.emissive;
  const shine = { value: new T.Vector3(Math.max(0.035 * (1 - rough) + 0.03 * coat, metal * 0.75), 0.1 + 0.35 * (1 - rough) + 0.3 * coat, Math.min(6, 1 + rough * 7)) };
  if (metal) {
    m.color = base.color.clone().multiplyScalar(1 - 0.75 * metal);
  }
  m.onBeforeCompile = (s) => {
    if (Object.hasOwn(base, "onBeforeCompile")) base.onBeforeCompile(s, null, true);
    Object.assign(s.uniforms, { a0: A0, ax: AX, ay: AY, az: AZ, shine });
    if (!s.uniforms.lampat) s.uniforms.lampat = LAMPAT;
    s.uniforms.room = ROOMT;
    s.uniforms.lum = LUM;
    s.uniforms.lampc = LAMP;
    const bench = s.fragmentShader.includes("uniform float moodk");
    const room = s.fragmentShader.includes("uniform vec3 lum,lampc") ? "" : ROOM;
    if (!room) s.fragmentShader = s.fragmentShader.replace("uniform vec3 lum,lampc,lampat;", "uniform vec3 lampat;").replace("uniform sampler2D wood;", ROOM + "uniform sampler2D wood;");
    s.fragmentShader = quickShadows(s.fragmentShader).replace("#include <common>", "#include <common>\nuniform vec3 a0,ax,ay,az,shine;\n" + room).replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
      {vec3 wn=inverseTransformDirection(normal,viewMatrix);reflectedLight.indirectDiffuse+=diffuseColor.rgb*max(vec3(0.),a0+ax*wn.x+ay*wn.y+az*wn.z)*lum;
       vec3 wv=inverseTransformDirection(normalize(vViewPosition),viewMatrix);float fr=pow(1.-max(dot(wn,wv),0.),4.);vec3 mr=reflect(-wv,wn);reflectedLight.indirectSpecular+=(roomAt(mr,shine.z)*(shine.x+shine.y*fr)+panes(mr,${(0.03 + 0.22 * Math.min(rough, coat ? 0.25 : 1)).toFixed(3)})*lum*${(bench ? 0 : (coat ? 0.3 * coat : 0) + metal * 0.8 + 0.1 * Math.max(0, 0.5 - rough)).toFixed(3)})*${bench ? "(1.-.9*moodk)*" : ""}${metal ? "diffuseColor.rgb*2.2" : "1."};}`);
  };
  m.customProgramCacheKey = () => "lite" + (metal ? "M" : "") + [rough, coat, metal].map((v) => v.toFixed(2)) + (Object.hasOwn(base, "onBeforeCompile") ? base.uuid : "");
  m.userData.full = base;
  let was = base.color.getHex();
  m.userData.sync = () => {
    if (metal && was !== base.color.getHex()) {
      was = base.color.getHex();
      m.color.copy(base.color).multiplyScalar(1 - 0.75 * metal);
    }
    for (const k of ["map", "emissiveMap", "bumpMap"]) if (m[k] !== base[k]) {
      if (!m[k] !== !base[k]) m.needsUpdate = true;
      m[k] = base[k];
    }
    m.emissiveIntensity = base.emissiveIntensity;
    m.opacity = base.opacity;
    m.bumpScale = base.bumpScale;
  };
  m.userData.sync();
  all.add(m);
  return m;
}
var syncLite = () => {
  for (const m of all) m.userData.sync();
};

// app/core/stage.js
import { V, clamp, mix, damp, calm, store } from "./util.js";

// app/core/look.js
import * as T2 from "three";
var CURVE = `vec3 filmK(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 ACESFilmicToneMapping(vec3 c){c=max(c,vec3(0.))*toneMappingExposure*vec3(.985,1.,1.0);float l=max(dot(c,vec3(.2126,.7152,.0722)),1e-5),f=filmK(vec3(l)).x;vec3 h=c*(f/l);float m=max(h.r,max(h.g,h.b));if(m>1.)h=mix(vec3(f),h,(1.-f)/max(m-f,1e-4));
  vec3 o=mix(filmK(c),h,.55*(1.-smoothstep(.45,1.5,l)));return o*(.58+.42*o*(3.-2.*o));}`;
{
  const s = T2.ShaderChunk.tonemapping_pars_fragment, i = s.indexOf("vec3 ACESFilmicToneMapping");
  let d = 0, j = s.indexOf("{", i);
  do {
    if (s[j] === "{") d++;
    if (s[j] === "}") d--;
    j++;
  } while (d);
  T2.ShaderChunk.tonemapping_pars_fragment = s.slice(0, i) + CURVE + s.slice(j);
}
var PANES = `vec3 panes(vec3 r,float soft){const vec3 S=vec3(-.885,.432,.171),X=vec3(-.190,0.,-.982),Y=vec3(-.424,.902,.082);float k=dot(r,S);vec3 o=vec3(0.);
  if(k>.05){vec2 p=vec2(dot(r,X),dot(r,Y))/k;vec2 h=vec2(.40,.78);vec2 e=smoothstep(h+soft,h-soft,abs(p));float bar=smoothstep(.028-soft*.5,.028+soft,abs(p.x))*smoothstep(.028-soft*.5,.028+soft,abs(abs(p.y)-.27));o+=vec3(1.,.95,.86)*e.x*e.y*mix(1.,bar,step(soft,.09));}
  float q=dot(r,vec3(.93,.25,-.27));o+=vec3(.62,.80,1.)*.42*smoothstep(.90-soft,.97,q);return o;}`;
var FLOOR = `float sunlit(vec2 p){float t=(p.x+15.)/.885;vec2 w=vec2(p.y+t*.171-1.6,t*.432-1.2);float s=.10+.012*t;vec2 c=abs(fract(w/vec2(4.3,3.6))-.5)*vec2(4.3,3.6);float b=smoothstep(.13-s,.13+s*1.6,2.15-c.x)*smoothstep(.13-s,.13+s*1.6,1.8-c.y);
  float v=exp(-dot(p*vec2(.085,.11),p*vec2(.085,.11)));return mix(.70,1.08,b)*mix(.62,1.10,v);}`;
function makeContacts(parent, max = 48) {
  const g = new T2.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), al = new T2.InstancedBufferAttribute(new Float32Array(max), 1).setUsage(T2.DynamicDrawUsage);
  g.setAttribute("al", al);
  const m = new T2.InstancedMesh(g, new T2.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: "attribute float al;varying vec2 p;varying float a;void main(){p=position.xz;a=al;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 p;varying float a;void main(){float d=length(p);float k=smoothstep(1.,.35,d);gl_FragColor=vec4(.09,.035,.015,k*k*a);}" }), max);
  m.frustumCulled = false;
  m.userData.fit = false;
  m.renderOrder = -1;
  m.position.y = 0.012;
  parent.add(m);
  const M = new T2.Matrix4();
  return { mesh: m, follow(list) {
    let n = 0;
    for (const [x, y, z, r, on] of list) {
      if (n >= max) break;
      const h = Math.max(0, y);
      if (!on || h > 1.2 || r <= 0) continue;
      const k = r * (1.42 + h * 0.7);
      M.makeScale(k, 1, k * 0.92).setPosition(x + h * 0.3, 0, z);
      m.setMatrixAt(n, M);
      al.array[n++] = 0.62 * (1 - h / 1.2) ** 2;
    }
    m.count = n;
    m.visible = n > 0;
    if (n) {
      m.instanceMatrix.needsUpdate = true;
      al.needsUpdate = true;
    }
  } };
}

// app/core/stage.js
var FILES = { bg: ["assets/bg.jpg", 103e3], top: ["assets/top.jpg", 339e3], env: ["assets/env.js", 263e3], ele: ["assets/ele.js", 1201e3], small: ["assets/ele-small.js", 88e3] };
async function loadAssets(progress) {
  let got = 0;
  const total = Object.values(FILES).reduce((a, f) => a + f[1], 0), out = {};
  await Promise.all(Object.entries(FILES).map(async ([k, [url]]) => {
    const r = await fetch(url);
    if (!r.ok) throw Error(url);
    const rd = r.body.getReader(), parts = [];
    for (; ; ) {
      const { done, value } = await rd.read();
      if (done) break;
      parts.push(value);
      got += value.length;
      progress(Math.min(1, got / total));
    }
    out[k] = new Blob(parts);
  }));
  return out;
}
async function unpack(blob) {
  const t = await blob.text(), i = t.indexOf('"') + 1, b = t.slice(i, t.lastIndexOf('"'));
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(b).buffer;
  const s = atob(b), a = new Uint8Array(s.length);
  for (let k = 0; k < a.length; k++) a[k] = s.charCodeAt(k);
  return a.buffer;
}
var picture = async (b) => {
  const t = new T3.Texture(await createImageBitmap(b, { imageOrientation: "flipY" }));
  t.flipY = false;
  t.minFilter = T3.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};
var SUN = V(-0.88, 0.43, 0.17).normalize();
var LUM2 = { value: V(1, 1, 1) };
var LAMP2 = { value: V(0, 0, 0) };
var LAMPAT2 = { value: V(0, 3.6, 0) };
var ONE = { value: V(1, 1, 1) };
var MOOD = { value: V(0, 0, 0) };
var MOODK = { value: 0 };
var OFF = { value: 0 };
var NONE = { value: V(0, 0, 0) };
var ROOM2 = `uniform sampler2D room; uniform vec3 lum,lampc; vec3 roomAt(vec3 d,float b){d=normalize(d);vec2 u=vec2(atan(d.x,-d.z)/2.443461+.5,(asin(clamp(d.y,-1.,1.))+.558505)/1.221730);u=clamp(u,vec2(.004),vec2(.996));return pow(textureLod(room,u,b).rgb,vec3(2.2))*4.*(lum+lampc*.05);}
${PANES}`;
async function createStage(canvas, box, files) {
  const gl = new T3.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  gl.debug.checkShaderErrors = /\bshaders\b/.test(location.search);
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T3.PCFSoftShadowMap;
  gl.toneMapping = T3.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.12;
  const scene = new T3.Scene(), camera = new T3.PerspectiveCamera(27, 1, 0.5, 160), room = await picture(files.bg), wood = await picture(files.top);
  {
    const h = new Uint16Array(await unpack(files.env)), n = h.length / 3, a = new Uint16Array(n * 4);
    for (let i = 0; i < n; i++) {
      a[i * 4] = h[i * 3];
      a[i * 4 + 1] = h[i * 3 + 1];
      a[i * 4 + 2] = h[i * 3 + 2];
      a[i * 4 + 3] = 15360;
    }
    const t = new T3.DataTexture(a, 256, 128, T3.RGBAFormat, T3.HalfFloatType, T3.EquirectangularReflectionMapping);
    measureRoom(a, 256, 128, room);
    t.minFilter = t.magFilter = T3.LinearFilter;
    t.wrapS = T3.RepeatWrapping;
    t.needsUpdate = true;
    scene.environment = new T3.PMREMGenerator(gl).fromEquirectangular(t).texture;
    scene.environmentIntensity = 1.15;
  }
  const rim = new T3.DirectionalLight("#e4ecff", 0.8);
  rim.position.set(15, 5, -17);
  scene.add(rim);
  const sun = new T3.DirectionalLight("#fff0da", 3.45);
  sun.position.copy(SUN).multiplyScalar(26);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -9, near: 2, far: 52 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -4e-4;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 3.2;
  scene.add(sun);
  const makeSky = (tint, blur, live) => {
    const m = new T3.Mesh(new T3.SphereGeometry(70, 24, 16), new T3.ShaderMaterial({
      side: T3.BackSide,
      depthWrite: false,
      uniforms: { room: { value: room }, tint: { value: V(...tint) }, lum: live ? LUM2 : ONE, lampc: live ? LAMP2 : NONE, mood: MOOD, moodk: live ? MOODK : OFF },
      vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 d;uniform vec3 tint,mood;uniform float moodk;${ROOM2}void main(){vec3 c=roomAt(d,${blur.toFixed(1)}+moodk*.9)*tint;if(moodk>0.){vec2 q=normalize(d).xy-vec2(0.,.02);/* the same classroom, in its own colours, only softer: bright walls are held back so that glass, foam and paper in front stay the brightest things */ float l=dot(c,vec3(.3,.59,.11));c=mix(c,mix(vec3(l),c,1.12)*mood*(.80+.35*exp(-dot(q,q)*20.))/(1.+l*.55),moodk);}gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
    }));
    m.renderOrder = -10;
    return m;
  };
  const sky = makeSky([1, 1, 1], 0, true), classroom = [sky];
  scene.add(sky);
  const lamp = new T3.PointLight("#fff", 0, 0, 1.7);
  lamp.position.copy(LAMPAT2.value);
  lamp.shadow.mapSize.set(512, 512);
  lamp.shadow.bias = -4e-3;
  lamp.shadow.normalBias = 0.05;
  lamp.shadow.radius = 5;
  lamp.shadow.camera.near = 0.35;
  lamp.shadow.camera.far = 40;
  lamp.visible = false;
  scene.add(lamp);
  let shade, edge, wax;
  const lampAt = (x, y, z) => {
    lamp.position.set(x, y, z);
    LAMPAT2.value.set(x, y, z);
  };
  {
    const m = new T3.MeshStandardMaterial({ color: 0, roughness: 0.34, emissive: "#fff", envMapIntensity: 0.55 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { wood: { value: wood }, lum: LUM2, lampc: LAMP2, lampat: LAMPAT2, moodk: MOODK });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvW=vec2(position.x/36.+.5,.5-position.z/17.);");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D wood;uniform float moodk;uniform vec3 lum,lampc,lampat;varying vec2 vW;" + FLOOR).replace("#include <color_fragment>", "#include <color_fragment>\nvec3 wd=pow(texture2D(wood,vW).rgb,vec3(2.2))*2.;wd*=mix(vec3(1.),vec3(.56,.50,.455),moodk);").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor+=.22*(.5-clamp(wd.g*1.4,0.,1.));").replace("#include <emissivemap_fragment>", "vec2 lq=vec2((vW.x-.5)*36.,(.5-vW.y)*17.)-lampat.xz;float lh=lampat.y;totalEmissiveRadiance=wd*(lum*sunlit(vec2((vW.x-.5)*36.,(.5-vW.y)*17.))+lampc*7.5*lh/pow(lh*lh+dot(lq,lq),1.28));");
    };
    const flat = () => new T3.PlaneGeometry(36, 17).rotateX(-Math.PI / 2), top = new T3.Mesh(flat(), m);
    top.receiveShadow = true;
    scene.add(top);
    classroom.push(top);
    wax = m;
    const sh = new T3.Mesh(flat(), new T3.ShadowMaterial({ color: "#2a1206", opacity: 0.56 }));
    sh.position.y = 3e-3;
    sh.receiveShadow = true;
    scene.add(sh);
    classroom.push(sh);
    shade = sh.material;
    const quick = new T3.ShadowMaterial({ color: "#2a1206" });
    quick.onBeforeCompile = (s) => {
      s.fragmentShader = quickShadows(s.fragmentShader);
    };
    quick.userData.full = shade;
    shade.userData.lite = quick;
    quick.userData.low = 2;
    const slab = new T3.Mesh(new RoundedBoxGeometry(36, 1.1, 17, 3, 0.12), new T3.MeshPhysicalMaterial({ color: "#c08a55", roughness: 0.5 }));
    slab.position.y = -0.556;
    slab.receiveShadow = true;
    scene.add(slab);
    classroom.push(slab);
    edge = slab.material;
  }
  const PH = 0.28, view = { th: 0, ph: PH, zoom: 1, y: 2, r: 20 }, spot = V(0, 0, 0);
  const pitchOf = (f) => f.ph ?? (stage.narrow ? 0.235 + (f.pitch || 0) : PH);
  function point(cam, x, y, z, r, th, ph) {
    const c = Math.cos(ph);
    cam.position.set(x + Math.sin(th) * c * r, y + Math.sin(ph) * r, z + Math.cos(th) * c * r);
    cam.lookAt(x, y + Math.sin(ph) * r, z);
    cam.updateMatrixWorld();
    const m = cam.projectionMatrix.elements;
    m[9] = 0;
    m[9] = spot.set(x, y, z).applyMatrix4(cam.matrixWorldInverse).y * m[5] / -spot.z;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  const stage = { gl, scene, camera, room, view, vw: 1, vh: 1, narrow: false, quality: 2, halo: { value: 0 }, makeSky, onSize: [], dim: 0, dimNow: 0, lamp, lampAt, lampPower: 0, darkGlow: 0.55, amb: 1, sun };
  const contacts = makeContacts(scene);
  classroom.push(contacts.mesh);
  stage.stand = (list) => contacts.follow(list);
  stage.classroom = (on) => {
    for (const o of classroom) o.visible = on;
    if (on) {
      stage.amb = 1;
      sun.color.set("#fff0da");
    }
  };
  stage.mood = (on) => {
    MOODK.value = on ? 1 : 0;
    sunny ? MOOD.value.set(0.8, 0.82, 0.84) : MOOD.value.set(0.47, 0.485, 0.49);
    edge.color.set(on ? "#94663c" : "#c08a55");
    wax.envMapIntensity = on ? sunny ? 0.5 : 0.25 : 0.55;
  };
  let suns, sunny = false;
  const old = [room.image, wood.image];
  stage.sunny = async (on) => {
    if (on === sunny) return;
    sunny = on;
    if (on && !suns) {
      try {
        suns = await Promise.all(["assets/bg2.jpg", "assets/top2.jpg"].map(async (u) => createImageBitmap(await (await fetch(u)).blob(), { imageOrientation: "flipY" })));
      } catch {
        return;
      }
      if (!sunny) return;
    }
    [room, wood].forEach((t, i) => {
      t.dispose();
      t.image = (sunny ? suns : old)[i];
      t.needsUpdate = true;
    });
    stage.mood(!!MOODK.value);
  };
  stage.light = (dt) => {
    stage.dimNow += (stage.dim - stage.dimNow) * damp(2.4, dt);
    const k = 1 - stage.dimNow, p = lamp.visible ? stage.lampPower : 0;
    LUM2.value.set(mix(0.095, 1, k), mix(0.11, 1, k), mix(0.17, 1, k)).multiplyScalar(stage.amb);
    LAMP2.value.set(lamp.color.r, lamp.color.g, lamp.color.b).multiplyScalar(p * mix(0.12, 1, stage.dimNow));
    sun.intensity = 3.45 * k;
    rim.intensity = 0.8 * (stage.rim ?? 1) * mix(0.12, 1, k) * stage.amb;
    sun.shadow.intensity = k;
    scene.environmentIntensity = mix(0.15, 1.15, k) * stage.amb;
    lamp.intensity = p * mix(8, 46, stage.dimNow);
    lamp.shadow.intensity = 0.7 * stage.dimNow;
    shade.opacity = shade.userData.lite.opacity = mix(0.8, 0.56, k);
    if (bloom) bloom.strength = mix(stage.darkGlow, 0.16, k);
  };
  const tan = Math.tan(camera.fov * Math.PI / 360), room4 = (f) => Math.max(f.tall * (f.pad ?? (stage.narrow ? 1.75 : 1.45)) / 2 / tan, f.wide / 2 / tan / camera.aspect + (stage.narrow ? 4.5 : 3.2));
  stage.fitTo = (roots, f, [l, t, r1, b1] = [0, 0, 1, 1]) => {
    const pts = [], bx = new T3.Box3(), cam = new T3.PerspectiveCamera(camera.fov, camera.aspect, 0.1, 200), p = V(0, 0, 0), ph = pitchOf(f);
    let r = room4(f), x = f.x || 0, y = f.lift;
    const walk = (o, cap) => {
      if (!o.visible || o.userData.fit === false) return;
      cap = o.userData.fit ?? cap;
      if (o.isMesh && !(o.material.transparent && o.material.opacity === 0)) {
        o.geometry.computeBoundingBox();
        bx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
        const h = Math.min(bx.max.y, cap);
        if (!bx.isEmpty() && isFinite(bx.min.x + bx.max.x + h) && h >= bx.min.y) for (const X of [bx.min.x, bx.max.x]) for (const Y of [Math.max(0, bx.min.y), Math.max(0, h)]) for (const Z of [bx.min.z, bx.max.z]) pts.push([X, Y, Z]);
      }
      for (const c of o.children) walk(c, cap);
    };
    for (const g of roots) {
      g.updateWorldMatrix(true, true);
      walk(g, Infinity);
    }
    if (!pts.length) {
      stage.fit = null;
      return;
    }
    const mx = Math.min(0.05, 28 / stage.vw), my = Math.min(0.07, 26 / stage.vh), L = (l + mx) * 2 - 1, R = (r1 - mx) * 2 - 1, TT = 1 - (t + my) * 2, B = 1 - (b1 - my) * 2;
    for (let i = 0; i < 24; i++) {
      point(cam, x, y, f.z ?? 0.3, r, 0, ph);
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const q of pts) {
        p.set(...q).project(cam);
        x0 = Math.min(x0, p.x);
        x1 = Math.max(x1, p.x);
        y0 = Math.min(y0, p.y);
        y1 = Math.max(y1, p.y);
      }
      const k = Math.max((x1 - x0) / (R - L), (y1 - y0) / (TT - B));
      x += ((x0 + x1) / 2 - (L + R) / 2 * k) * tan * r * camera.aspect * 0.9;
      y += ((y0 + y1) / 2 - (TT + B) / 2 * k) * tan * r * 0.9;
      r *= 1 + (k - 1) * 0.8;
    }
    stage.fit = { r, x, y };
  };
  stage.PH = PH;
  stage.frame = (f, dt, speed = 4) => {
    stage.light(dt);
    const F = stage.fit, need = F ? F.r * (1 + 0.5 * Math.abs(view.th)) : room4(f), e = damp(speed, dt);
    view.r += (need * view.zoom - view.r) * e;
    view.y += ((F ? F.y : f.lift) - view.y) * e;
    view.x = (view.x || 0) + ((F ? F.x : f.x || 0) - (view.x || 0)) * e;
    point(camera, view.x, view.y, f.z ?? 0.3, view.r, view.th, view.ph - PH + pitchOf(f));
    sky.position.set(camera.position.x * 0.75, camera.position.y * 0.8 - 0.5, camera.position.z * 0.75);
  };
  stage.toPixels = (v) => {
    v.project(camera);
    return [(v.x + 1) / 2 * stage.vw, (1 - v.y) / 2 * stage.vh];
  };
  let comp, ao, bloom, count = 0, fine = 1, ratio = 1, FX = null, asked = false;
  const effects = () => {
    if (asked) return;
    asked = true;
    Promise.all([import("three/addons/postprocessing/EffectComposer.js"), import("three/addons/postprocessing/UnrealBloomPass.js"), import("three/addons/postprocessing/OutputPass.js"), import("n8ao")]).then(([a, b, c, d]) => {
      FX = { ...a, ...b, ...c, ...d };
      if (!stage.quality && stage.vw > 1) {
        pipeline();
        stage.settle();
      }
    }, () => {
      asked = false;
    });
  };
  const DOTS = [34e5, 36e5, 21e5, 11e5], EVERY = [1, 2, 2, 3];
  function pipeline() {
    const q = stage.quality, { vw, vh } = stage, r = Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(DOTS[q] * fine / (vw * vh))));
    ratio = r;
    gl.setPixelRatio(r);
    gl.setSize(vw, vh, false);
    comp?.dispose();
    comp = ao = bloom = null;
    stage.halo.value = q ? 1 : 0;
    if (!q && !FX) effects();
    if (!q && FX) {
      const { EffectComposer, UnrealBloomPass, OutputPass, N8AOPass } = FX;
      comp = new EffectComposer(gl, new T3.WebGLRenderTarget(vw * r, vh * r, { type: T3.HalfFloatType, samples: 4 }));
      ao = new N8AOPass(scene, camera, vw * r, vh * r);
      Object.assign(ao.configuration, { aoRadius: 1.1, distanceFalloff: 0.8, intensity: 2.6, aoSamples: 12, denoiseSamples: 6, halfRes: true, gammaCorrection: false, color: new T3.Color("#2a1206") });
      ao.beautyRenderTarget.samples = 4;
      comp.addPass(ao);
      bloom = new UnrealBloomPass(new T3.Vector2(vw / 2, vh / 2), 0.16, 0.55, 0.95);
      comp.addPass(bloom);
      comp.addPass(new OutputPass());
    }
    const size = q < 2 ? 2048 : 1024;
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.mapSize.set(size, size);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    lamp.castShadow = !q;
    rim.visible = q < 3;
    gl.shadowMap.autoUpdate = false;
    count = 0;
    stage.pointScale = vh * r / (2 * Math.tan(camera.fov * Math.PI / 360));
    stage.dress(scene);
    stage.onLevel?.(q);
  }
  stage.dress = (root) => root.traverse((o) => {
    if (!o.material || Array.isArray(o.material)) return;
    const base = o.material.userData.full || o.material, u = base.userData, q = stage.quality;
    if (u.lite) o.material = q >= (u.lite.userData.low || 1) ? u.lite : base;
    else if (base.isMeshStandardMaterial) o.material = q > 1 || q && base.transmission ? u.cheap ||= lite(base) : base;
  });
  stage.draw = (s = scene, c = camera) => {
    gl.info.render.frame++;
    if (stage.quality) syncLite();
    if (s === scene && count++ % EVERY[stage.quality] === 0) gl.shadowMap.needsUpdate = true;
    if (!comp) {
      gl.render(s, c);
      return;
    }
    ao.scene = s;
    ao.camera = c;
    ao.configuration.intensity = s === scene ? 2.6 : 1.5;
    comp.render();
  };
  stage.resize = () => {
    const b = box.getBoundingClientRect();
    stage.vw = Math.max(1, Math.round(b.width));
    stage.vh = Math.max(1, Math.round(b.height));
    stage.narrow = stage.vw / stage.vh < 1;
    camera.aspect = stage.vw / stage.vh;
    camera.updateProjectionMatrix();
    pipeline();
    stage.settle();
    for (const f of stage.onSize) f(stage);
  };
  const guess = () => {
    let n = "";
    try {
      const c = gl.getContext(), e = c.getExtension("WEBGL_debug_renderer_info");
      n = String(c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER));
    } catch {
    }
    if (/swiftshader|llvmpipe|software|basic render/i.test(n)) return 3;
    if (/mali|adreno|powervr|videocore|intel.*(hd|uhd) graphics|mediatek/i.test(n) || (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4) return 2;
    return /nvidia|geforce|rtx|radeon (rx|pro)|apple m\d+ (pro|max|ultra)/i.test(n) && Math.min(innerWidth, innerHeight) > 600 ? 0 : 1;
  };
  let wait = 0, seen = [], trial = null, stop = false;
  const set = (q, f = 1) => {
    stage.quality = q;
    fine = f;
    pipeline();
    stage.settle(0.6);
  }, keep = () => {
    store.set("level", stage.quality);
    store.set("fine", fine);
  };
  stage.settle = (secs = 1) => {
    wait = secs;
    seen = [];
  };
  stage.choice = "auto";
  stage.pick = (c) => {
    stage.choice = c;
    store.set("picture", c);
    trial = null;
    stop = c !== "auto";
    const was = stage.quality, f = fine, q = c === "best" ? 0 : c === "fast" ? 3 : clamp(store.get("level", guess()), 0, 3);
    stage.quality = q;
    fine = c === "auto" ? clamp(+store.get("fine", 1) || 1, 0.3, 1) : 1;
    if ((q !== was || f !== fine) && stage.vw > 1) {
      pipeline();
      stage.settle();
    } else if (stage.vw > 1) stage.onLevel?.(q);
  };
  const lower = (ms) => {
    const f = Math.max(0.3, fine * clamp(15 / ms, 0.4, 0.7)), least = Math.max(1, Math.sqrt(DOTS[stage.quality] * f / (stage.vw * stage.vh)));
    if (ratio > 1.08 && least < ratio - 0.05 && fine > 0.31 && (ms < 40 || stage.quality > 2)) set(stage.quality, f);
    else if (stage.quality < 3) set(stage.quality + 1, ms < 40 ? 1 : fine);
    else return false;
    return true;
  };
  stage.watch = (raw) => {
    if (stop || raw > 1500) return;
    if (wait > 0) {
      wait -= raw / 1e3;
      return;
    }
    seen.push(raw);
    if (seen.length < 45 && seen.reduce((a, b) => a + b, 0) < 1e3 || seen.length < 8) return;
    const mid = [...seen].sort((a, b) => a - b)[seen.length >> 1];
    seen = [];
    if (trial) {
      const [t, q, f] = trial, two = trial[3];
      trial = null;
      if (mid > t * 0.92) {
        if (!two && mid > 20) {
          const was = [t, q, f, true];
          if (lower(mid)) {
            trial = was;
            return;
          }
        }
        stop = true;
        set(q, f);
        keep();
        return;
      }
      keep();
    }
    if (mid > 20) {
      const was = [mid, stage.quality, fine];
      if (lower(mid)) trial = was;
    }
  };
  stage.warm = () => {
    gl.setRenderTarget(comp ? ao.beautyRenderTarget : null);
    let p;
    try {
      p = gl.compileAsync(scene, camera);
    } finally {
      gl.setRenderTarget(null);
    }
    return Promise.race([p, new Promise((r) => setTimeout(r, 6e3))]);
  };
  new ResizeObserver(() => {
    const b = box.getBoundingClientRect();
    if (Math.round(b.width) !== stage.vw || Math.round(b.height) !== stage.vh) stage.resize();
  }).observe(box);
  stage.pick(["auto", "best", "fast"].includes(store.get("picture", "auto")) ? store.get("picture", "auto") : "auto");
  return stage;
}
export {
  LAMP2 as LAMP,
  LAMPAT2 as LAMPAT,
  LUM2 as LUM,
  MOOD,
  MOODK,
  NONE,
  OFF,
  ONE,
  ROOM2 as ROOM,
  SUN,
  createStage,
  loadAssets,
  unpack
};
