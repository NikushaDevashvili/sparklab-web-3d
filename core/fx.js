// Things that float, fly and fizz: striped foam skin, steam, heavy fog, coloured flecks.
import * as T from 'three';
import { clamp } from './util.js';
import { paint, print } from './kit.js';
import { SUN, LUM } from './stage.js';

export function foamSkin() { // white foam with up to three crisp stripe colours that follow the flow. Made of real little bubbles: each has its own dome, its own glint, and the folds between are darker.
  const U = { cols: { value: [new T.Color(), new T.Color(), new T.Color()] }, nc: { value: 0 }, fizz: { value: 0 }, sunv: { value: SUN }, lum: LUM };
  const m = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .42, clearcoat: .55, clearcoatRoughness: .22, envMapIntensity: .6 });
  m.onBeforeCompile = (s, _, light) => {
    for (const k in U) if (!s.uniforms[k]) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 foam; attribute float occ; varying vec3 vF; varying vec3 vP; varying float vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=foam; vP=position; vO=occ;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vF; varying vec3 vP; varying float vO; uniform vec3 cols[3],sunv; uniform float nc,fizz; ${light ? '' : 'uniform vec3 lum;'}
    float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
    // nearest bubble: xyz points from its middle to here, w is 0 in the middle and 1 on the wall between two bubbles
    vec4 cell(vec3 q){vec3 i=floor(q-${light ? '.5' : '0.'}),f=q-i;float a=9.,b=9.;vec3 c=vec3(0.);for(int z=${light ? '0' : '-1'};z<=1;z++)for(int y=${light ? '0' : '-1'};y<=1;y++)for(int x=${light ? '0' : '-1'};x<=1;x++){vec3 g=vec3(x,y,z),d=f-g-.15-.7*h33(i+g);float l=dot(d,d);if(l<a){b=a;a=l;c=d;}else if(l<b)b=l;}return vec4(c,1.-clamp((sqrt(b)-sqrt(a))*2.6,0.,1.));}
    vec4 bubC;float bubS,bigB,bigR;vec3 bigD;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
    float S=nc<1.5?4.:6.; float an=atan(vF.y,vF.x)/6.28318+(n3(vP*2.1)-.5)*.09; float k=mod(an*S+S*4.,S); float ci=mod(floor(k),max(nc,1.)); float fk=fract(k); float e=.05;
    float on=smoothstep(.16-e,.16+e,fk)*(1.-smoothstep(.62-e,.62+e,fk))*smoothstep(.12,.30,length(vF.xy))*step(.5,nc);
    vec3 cc=ci<.5?cols[0]:ci<1.5?cols[1]:cols[2]; vec3 bq=vP*17.+vec3(0.,fizz*.12,0.); bubC=cell(bq); bubS=smoothstep(.5,1.,bubC.w); vec3 gq=vP*6.6+n3(vP*2.)*.6,gi=floor(gq),gh=h33(gi+3.);float gr=.16+.26*gh.x;vec3 gd=fract(gq)-mix(vec3(gr),vec3(1.-gr),h33(gi+11.));float gl2=length(gd)/gr;bigB=step(.42,gh.y)*smoothstep(1.,.9,gl2);bigR=bigB*smoothstep(.62,.93,gl2);bigD=gd/gr;bubS*=1.-bigB;
    vec3 col=mix(vec3(.83,.865,.92),cc*.80,on*.985); float fold=smoothstep(.12,.95,vO); col*=mix(vec3(1.),mix(vec3(.80,.86,.93),col,.35),.13*bubS); col=mix(col,col*vec3(.74,.80,.88),bigB*(1.-bigR)*.8); col=mix(col,min(vec3(1.),col*1.12+.05),bigR); diffuseColor.rgb*=col*mix(vec3(1.),mix(vec3(.26,.33,.52),col*.5,.45),fold);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    {vec3 up=(viewMatrix*vec4(mix(bubC.xyz*${light ? '.16' : '.2'},bigD*.8,bigB),0.)).xyz;up-=normal*dot(up,normal);normal=normalize(normal+up*smoothstep(.05,.55,dot(normal,normalize(vViewPosition))));}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    {vec3 V=normalize(vViewPosition),L=normalize((viewMatrix*vec4(sunv,0.)).xyz);float nl=dot(normal,L),thin=pow(1.-max(dot(normal,V),0.),2.);
     vec3 warm=mix(vec3(1.),diffuseColor.rgb,.8);totalEmissiveRadiance+=diffuseColor.rgb*warm*lum*(.05+.24*smoothstep(-.65,.25,nl)*(1.-smoothstep(.0,.8,nl))+.08*thin)*(1.-.75*smoothstep(.12,.95,vO));}`);
    if (!light) s.fragmentShader = s.fragmentShader.replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>\n clearcoatNormal=normal;').replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n clearcoatNormal=normal;');
  };
  m.stripes = cols => { cols.forEach((c, i) => U.cols.value[i].set(c)); U.nc.value = cols.length; };
  m.fizz = U.fizz; return m;
}

let smokeT; const smoke = () => smokeT ||= print(128, 128, (c, w) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46) * 38, x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, k = 9 + (i * 7 % 13) + (1 - r / 38) * 12, q = c.createRadialGradient(x, y, 0, x, y, k); q.addColorStop(0, 'rgba(90,0,0,1)'); q.addColorStop(.5, 'rgba(44,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = q; c.fillRect(0, 0, w, w); } c.globalCompositeOperation = 'source-over'; });
// Soft puffs. steam rises; fog is cold and heavy, so it climbs a little, spills over the rim and creeps along the bench.
export function puffs(parent, stage, { count = 130, heavy = false } = {}) {
  const pos = new Float32Array(count * 3).fill(-9), a = new Float32Array(count), sz = new Float32Array(count), P = Array.from({ length: count }, () => ({ l: 0 })), g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('a', new T.BufferAttribute(a, 1)); g.setAttribute('sz', new T.BufferAttribute(sz, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 }, o: { value: heavy ? .20 : .26 }, t: { value: smoke() }, lum: LUM },
    vertexShader: 'attribute float a,sz;varying float v,r;uniform float k;void main(){v=a;r=fract(sz*17.);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=k*sz*1.25/-p.z;}',
    fragmentShader: `varying float v,r;uniform float o;uniform sampler2D t;uniform vec3 lum;void main(){vec2 p=(gl_PointCoord-.5)*2.;float an=r*6.3+(r>.5?1.:-1.)*(1.-v)*${heavy ? '.5' : '1.1'},c=cos(an),s=sin(an);vec2 q=mat2(c,s,-s,c)*p;vec2 x=texture2D(t,q*.5+.5).rg,y=texture2D(t,(q+vec2(-c+s,s+c)*.10)*.5+.5).rg;/* a second look a little towards the sun tells which side is lit */
      float d=x.r,lit=clamp(.62+(d-y.r)*2.6,0.,1.);float f=smoothstep(.10,.95,d)*smoothstep(1.,.45,length(p));vec3 col=mix(vec3(.52,.60,.74),vec3(1.12,1.04,.94),lit);gl_FragColor=vec4(col*lum,f*o*min(1.,v*1.6)*min(1.,(1.-v)*7.));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 9; parent.add(pts); let owed = 0; const size = () => { m.uniforms.k.value = stage.pointScale; }; stage.onSize.push(size);
  return {
    clear() { for (const s of P) s.l = 0; owed = 0; },
    tick(dt, rate, x = 0, top = 0, z = 0, mouth = .3) {
      size(); owed = Math.min(9, owed + rate * dt);
      for (let i = 0; i < count; i++) { const s = P[i];
        if (s.l <= 0 && owed >= 1) { owed--; const an = Math.random() * 6.283, q = Math.sqrt(Math.random()) * mouth; Object.assign(s, { l: 1, x: x + Math.cos(an) * q, z: z + Math.sin(an) * q, y: top, an, cx: x, cz: z, rim: mouth + .12, top, vy: heavy ? .5 + Math.random() * .8 : 1 + Math.random() * 1.3, v: heavy ? .5 + Math.random() * .6 : (Math.random() - .3) * .7, s: heavy ? .7 + Math.random() * .7 : .9 }); }
        if (s.l > 0) {
          if (heavy) { s.l -= dt * .2; s.vy -= 1.5 * dt; s.vy = Math.max(s.vy, -2.2); const r = Math.hypot(s.x - s.cx, s.z - s.cz); if (r < s.rim && s.y < s.top) { s.y = s.top; s.vy = Math.max(s.vy, 0); }
            s.x += Math.cos(s.an) * s.v * dt; s.z += Math.sin(s.an) * s.v * dt; s.y += s.vy * dt; const fl = .22; if (s.y < fl) { s.y = fl; s.vy = 0; s.v += (1.3 - s.v) * dt * 2; } }
          else { s.l -= dt * .4; s.y += s.vy * dt; s.x += s.v * dt; }
        }
        pos[i * 3] = s.x || 0; pos[i * 3 + 1] = s.l > 0 ? s.y : -9; pos[i * 3 + 2] = s.z || 0; a[i] = Math.max(0, s.l); sz[i] = s.l > 0 ? s.s * (heavy ? 1 + 2.2 * (1 - s.l) : 1 + 2.9 * (1 - s.l)) + (i % 17) * .001 : 0; }
      for (const k of ['position', 'a', 'sz']) g.attributes[k].needsUpdate = true;
    }
  };
}

export function flecks(parent, count = 110, g = 13) { // little drops thrown out, landing on the bench
  const m = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), paint('#ffffff', { roughness: .4, clearcoat: .5 }), count), F = Array.from({ length: count }, () => ({ l: 0 })), M4 = new T.Matrix4(), c = new T.Color(); let owed = 0;
  m.castShadow = true; m.frustumCulled = false; for (let i = 0; i < count; i++) m.setColorAt(i, c.set('#fff')); parent.add(m);
  return { tick(dt, rate = 0, speed = 0, colors = ['#fff'], x = 0, top = 0, z = 0) {
    owed = clamp(owed + rate * dt, 0, 4);
    for (let i = 0; i < count; i++) { const s = F[i];
      if (s.l <= 0 && owed >= 1) { owed--; const a = Math.random() * 6.283, h = .6 + Math.random() * 1.9; Object.assign(s, { l: 1, x, y: top + .1, z, vx: Math.cos(a) * h, vz: Math.sin(a) * h, vy: speed * (.6 + Math.random() * .6), r: .015 + Math.random() * .045 }); m.setColorAt(i, c.set(colors[Math.random() * colors.length | 0])); m.instanceColor.needsUpdate = true; }
      if (s.l > 0) { s.vy -= g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.y < s.r * .6) { s.y = s.r * .6; s.vx = s.vz = s.vy = 0; s.l -= dt * .5; } }
      const k = s.l > 0 ? s.r * Math.min(1, s.l * 3) : 0; M4.makeScale(k, k * (s.vy ? 1 : .6), k).setPosition(s.x || 0, s.y || -5, s.z || 0); m.setMatrixAt(i, M4); }
    m.instanceMatrix.needsUpdate = true; } };
}
