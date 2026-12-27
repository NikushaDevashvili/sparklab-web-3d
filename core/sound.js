// All sound is made in code: a hiss for pouring and fizzing, a pop for small events.
import { store } from './base.js';
let ac, noise, filter, gain, osc, osc2, loud, on = store.get('snd', true);
addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); }); // silent while the page is out of sight
export const sound = {
  get on() { return on; },
  toggle() { on = !on; store.set('snd', on); if (on) this.wake(); else this.hiss(0, 900); return on; },
  wake() { // browsers only allow this after a tap
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; } if (!on) return;
    try { ac = new AudioContext(); const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .03 ? 1 : .35); noise = b; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = .5; gain = ac.createGain(); gain.gain.value = 0; s.connect(filter).connect(gain).connect(ac.destination); s.start(); } catch { ac = null; }
  },
  hiss(v, f = 600) { if (!ac) return; gain.gain.setTargetAtTime(on ? v : 0, ac.currentTime, .08); filter.frequency.setTargetAtTime(f, ac.currentTime, .1); },
  note(f, v = .16, long = 1.1) { if (!ac || !on) return; const t = ac.currentTime; for (const [k, a] of [[1, 1], [2.01, .35], [3.98, .12]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + long / (1 + k * .25)); o.connect(g).connect(ac.destination); o.start(); o.stop(t + long + .05); } }, // a small bell
  tone(f, v) { // one steady note, for as long as it is asked for; v 0…1. High notes are kept softer
    if (!ac) return; if (!osc) { if (!v) return; osc = ac.createOscillator(); osc2 = ac.createOscillator(); loud = ac.createGain(); const h = ac.createGain(); h.gain.value = .16; loud.gain.value = 0; osc.connect(loud); osc2.connect(h).connect(loud); loud.connect(ac.destination); osc.start(); osc2.start(); }
    const t = ac.currentTime; if (f) { osc.frequency.setTargetAtTime(f, t, .02); osc2.frequency.setTargetAtTime(f * 2, t, .02); } else f = 260; loud.gain.setTargetAtTime(on ? v * .1 * Math.min(1, Math.pow(260 / f, .6)) : 0, t, .07);
  },
  crack(v = .5) { if (!ac || !on) return; const t = ac.currentTime, s = ac.createBufferSource(), h = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; h.type = 'highpass'; h.frequency.value = 1500 - v * 900; g.gain.setValueAtTime(.12 + v * .3, t); g.gain.exponentialRampToValueAtTime(.001, t + .08 + v * .22); s.connect(h).connect(g).connect(ac.destination); s.start(t, Math.random()); s.stop(t + .4); this.pop(120, .1 + v * .2, .4); }, // a spark
  pop(f, v = .12, up = 1.6) { if (!ac || !on) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * up, t + .09); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g).connect(ac.destination); o.start(); o.stop(t + .17); }
};
