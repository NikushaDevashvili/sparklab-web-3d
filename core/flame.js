// A gas flame that can be coloured, and glowing sparks.
//   const fire = createFlame(group, stage); fire.group.position.set(x, topOfBurner, z)
//   fire.tick(dt, t, { on: 0…1, salt: 0…1, many: 0…1, tip: [x, y] })    fire.tint('#ff2030', '#ff80a0')
import * as T from 'three';
import { V, damp, clamp, calm } from './util.js';

export function createFlame(parent, stage, palette = []) {
  const W = 4.4, H = 7.2, group = new T.Group(); parent.add(group);
  const cols = Array.from({ length: 6 }, (_, i) => new T.Color(palette[i] || '#ffffff'));
  const U = { time: { value: 0 }, on: { value: 0 }, salt: { value: 0 }, many: { value: 0 }, tip: { value: new T.Vector2(0, .9) }, ca: { value: new T.Color() }, cb: { value: new T.Color() }, cols: { value: cols }, day: { value: 1 }, halo: stage.halo };
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation, side: T.DoubleSide,
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform float time,on,salt,many,day,halo;uniform vec2 tip;uniform vec3 ca,cb,cols[6];
    float h2(vec2 q){q=fract(q*vec2(123.34,345.45));q+=dot(q,q+34.345);return fract(q.x*q.y);}
    float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 q){return n2(q)*.55+n2(q*2.07+7.)*.28+n2(q*4.3+3.)*.17;}
    void main(){
      float Ht=(2.7+1.5*salt+1.1*many)*on; if(Ht<.02)discard;
      float below=step(0.,p.y); float y=max(p.y,0.)/Ht, sway=(fb(vec2(p.y*.55-time*1.7,3.))-.5)*p.y*.34, x=p.x-sway*min(1.,p.y*.6);
      vec3 c=vec3(0.);
      { // outer gas flame: a thin, nearly clear blue skin, brightest where you look along it
        float R=.27*(1.+.5*smoothstep(0.,.28,y))*pow(max(0.,1.-y),.6)*(1.+(fb(vec2(x*1.8+5.,p.y*1.5-time*2.6))-.5)*1.1*y); float u=abs(x)/max(R,.001);
        float s=(1.-smoothstep(.86,1.06,u))*(.22+.78*pow(clamp(u,0.,1.),3.)); c+=below*vec3(.13,.22,.95)*s*(1.15-.75*y)*(1.-.55*salt); }
      { // inner cone: bright rim, dark unburnt gas inside
        float hc=1.02*on*(1.+.05*sin(time*31.)*(n2(vec2(time*9.,1.))-.2)), v=p.y/hc; if(v<1.&&p.y>=0.){float R=.235*pow(1.-v,.72)+.004,u=abs(p.x-sway*.2)/R; float s=(1.-smoothstep(.93,1.08,u))*(.16+.95*pow(clamp(u,0.,1.),5.)+.5*smoothstep(.6,1.,v)); c+=vec3(.20,.78,1.35)*s*1.35;} }
      if(salt>.004){ // metal vapour streaming up from the wet tip
        float a=p.y-tip.y+.14, top=Ht-tip.y; if(a>0.){ float v=a/top; float bx=mix(tip.x,0.,smoothstep(0.,.5,v))+sway*1.15;
          vec2 q=vec2((p.x-bx)*2.1,p.y*1.15-time*3.1); q+=1.25*vec2(fb(q*.8+9.)-.5,fb(q*.8+31.)-.5); float st=fb(q*vec2(1.5,.75)), fine=fb(q*vec2(4.,1.5)+4.);
          float R=(.10+.62*smoothstep(0.,.42,v)*(1.+.45*many))*pow(max(0.,1.-v),.55)*(.72+.75*st); float u=abs(p.x-bx)/max(R,.001);
          float body=1.-smoothstep(.28,1.,u), core=1.-smoothstep(0.,.55,u); float lick=smoothstep(.30+.38*v,.62+.22*v,st+.25*core*(1.-v)+.12*fine);
          float d=body*(.42+.85*lick)*smoothstep(0.,.12,a)*(1.-smoothstep(.72,1.,v));
          vec3 one=mix(ca,cb,smoothstep(.42,.75,fine)*(1.-core*.4)*.8);
          float k=clamp((p.x-bx)/max(R*1.5,.01)*.5+.5+(st-.5)*.75+.10*sin(time*2.3+p.y*2.),0.,1.)*4.999; int i=int(k); float f=smoothstep(.25,.75,fract(k)); vec3 lo=cols[0],hi=cols[1]; for(int j=0;j<5;j++)if(j==i){lo=cols[j];hi=cols[j+1];}
          vec3 t=mix(one,mix(lo,hi,f),many); float hot=core*lick*(1.-smoothstep(.0,.6,v)); c+=salt*d*(t*1.75+hot*(t*.9+vec3(.30,.27,.22))); } }
      if(halo>.5){float k=on*(.10+.42*salt+.2*many);vec2 e=vec2(p.x-tip.x*.4,(p.y-1.9-.5*salt)*.62);vec3 g=mix(vec3(.10,.2,.8),mix(mix(ca,cb,.3),cols[int(mod(time*1.4,6.))],many),salt);c+=g*k*.40*max(0.,exp(-dot(e,e)*1.15)-.012)*(1.-.75*day);}
      gl_FragColor=vec4(c*mix(1.,.62,day),0.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const quad = new T.Mesh(new T.PlaneGeometry(W * 1.35, H + 1.6).translate(0, H / 2 - .8, 0), m); quad.renderOrder = 8; quad.frustumCulled = false; quad.userData.fit = false; group.add(quad); const at = V(0, 0, 0);
  let kick = 0, was = 0; const glow = new T.Color(), base = new T.Color('#4c6dff'), mixd = new T.Color();
  return {
    group, uniforms: U, glow, power: 0,
    tint(a, b = a) { U.ca.value.set(a); U.cb.value.set(b); },
    tick(dt, t, { on = 0, salt = 0, many = 0, tip }) {
      if (on && !was) kick = 1; was = on; kick = Math.max(0, kick - dt * 1.6); U.time.value += dt * (calm ? .45 : 1);
      U.on.value += (on - U.on.value) * damp(on ? 7 : 5, dt); U.salt.value += (salt - U.salt.value) * damp(salt > U.salt.value ? 4.5 : 3, dt); U.many.value += (many - U.many.value) * damp(4, dt); U.day.value = 1 - stage.dimNow; if (tip) U.tip.value.set(...tip);
      quad.scale.set(1 + kick * .35, 1 + Math.sin(kick * Math.PI) * .5, 1); quad.visible = U.on.value > .01;
      at.copy(stage.camera.position); group.worldToLocal(at); quad.rotation.y = Math.atan2(at.x, at.z);
      const f = calm ? 1 : .9 + .1 * Math.sin(t * 17) * Math.sin(t * 7.3) + .06 * Math.sin(t * 29); mixd.copy(U.ca.value); if (U.many.value > .3) mixd.copy(cols[Math.floor(t * 2.2) % 6]).lerp(cols[(Math.floor(t * 2.2) + 1) % 6], (t * 2.2) % 1);
      glow.copy(base).multiplyScalar(.16).lerp(mixd, clamp(U.salt.value * 1.3, 0, 1)); this.power = U.on.value * (.30 + 1.0 * U.salt.value + .75 * U.many.value + kick * .4) * f;
    }
  };
}

export function embers(parent, stage, count = 160) { // bright sparks that rise, drift and go out
  const pos = new Float32Array(count * 3).fill(-9), col = new Float32Array(count * 3), P = Array.from({ length: count }, () => ({ l: 0, c: new T.Color() })), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('col', new T.BufferAttribute(col, 3));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { k: { value: 1 } }, vertexShader: 'attribute vec3 col;varying vec3 v;uniform float k;void main(){v=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=k*.17/-p.z;}', fragmentShader: 'varying vec3 v;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float f=1.-smoothstep(0.,1.,d);gl_FragColor=vec4(v*(f*f*1.1+(1.-smoothstep(.1,.4,d))*2.2),0.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 9; parent.add(pts); let owed = 0;
  return { clear() { for (const s of P) s.l = 0; }, tick(dt, rate, colors, x = 0, y = 0, z = 0, speed = 3) {
    m.uniforms.k.value = stage.pointScale; owed = Math.min(6, owed + rate * dt);
    P.forEach((s, i) => { if (s.l <= 0 && owed >= 1) { owed--; const a = Math.random() * 6.283, q = Math.random(); Object.assign(s, { l: 1, x: x + Math.cos(a) * q * .25, y, z: z + Math.sin(a) * q * .25, vx: Math.cos(a) * q * speed * .42, vz: Math.sin(a) * q * speed * .3, vy: speed * (.7 + Math.random() * .8), d: .5 + Math.random() * .6 }); s.c.set(colors[Math.random() * colors.length | 0]); }
      if (s.l > 0) { s.l -= dt * s.d; s.vy -= 1.7 * dt; s.x += (s.vx + Math.sin(s.y * 3 + i) * .5) * dt; s.y += s.vy * dt; s.z += s.vz * dt; } const b = Math.max(0, s.l); pos[i * 3] = s.x || 0; pos[i * 3 + 1] = b ? s.y : -9; pos[i * 3 + 2] = s.z || 0; col[i * 3] = s.c.r * b; col[i * 3 + 1] = s.c.g * b; col[i * 3 + 2] = s.c.b * b; });
    g.attributes.position.needsUpdate = g.attributes.col.needsUpdate = true; } };
}
