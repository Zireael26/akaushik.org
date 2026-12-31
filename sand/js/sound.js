// Sound, only when asked for. No recordings: everything is made here from noise, the way sand makes it, as many small hits.
export class Sound {
  constructor() {
    const c = this.c = new (self.AudioContext || self.webkitAudioContext)(), sr = c.sampleRate; this.on = true; this.master = c.createGain(); this.master.gain.value = .0001; const soft = c.createDynamicsCompressor(); soft.threshold.value = -16; soft.ratio.value = 5; this.master.connect(soft).connect(c.destination); this.master.gain.setTargetAtTime(.85, c.currentTime, .25);
    // each grain is a click a millisecond long, with its own weight and pitch
    const rain = (rate, sec, lo, hi) => { const b = c.createBuffer(2, sr * sec, sr); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let k = rate * sec; k > 0; k--) { const at = Math.random() * d.length | 0, amp = Math.random() ** 5, f = lo * (hi / lo) ** Math.random(), len = sr * (.0008 + Math.random() * .0022) | 0; for (let i = 0; i < len; i++) d[(at + i) % d.length] += amp * Math.sin(6.283 * f * i / sr) * Math.exp(-5 * i / len) * (Math.random() * .6 + .7); } } return b; };
    const brown = () => { const b = c.createBuffer(1, sr * 4, sr), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = (v + (Math.random() * 2 - 1) * .02) * .998; d[i] = v * 3.2; } const n = sr / 10 | 0; for (let i = 0; i < n; i++) d[i] = d[i] * (i / n) + d[d.length - n + i] * (1 - i / n); return b; };
    const loop = (buf, f, type, q) => { const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = buf; s.loop = true; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; s.connect(k).connect(g).connect(p).connect(this.master); s.start(0, Math.random() * 2); return { s, k, g, p }; };
    this.pour = loop(rain(5200, 5, 1800, 9000), 5200, 'lowpass', .4); this.trickle = loop(rain(260, 7, 2600, 8000), 1400, 'highpass', .3); this.roll = loop(brown(), 190, 'lowpass', 1.1); this.noise = brown();
  }
  toggle() { this.on = !this.on; this.master.gain.setTargetAtTime(this.on ? .85 : 0, this.c.currentTime, .08); return this.on; }
  // flow: how much sand is moving. hit: how fast the ball is breaking things. speed and x: the ball's.
  feel({ flow, hit, speed, x, ground }) {
    const t = this.c.currentTime, set = (p, v, k = .06) => p.setTargetAtTime(v, t, k), f = Math.min(1, flow + hit * 1.3);
    set(this.pour.g.gain, f ** 1.3 * .5, .07); set(this.pour.k.frequency, 2200 + f * 6000, .1); set(this.trickle.g.gain, Math.min(.5, (flow > .02 || hit > .01 ? .32 : 0) + hit), .25); set(this.pour.p.pan, hit > flow ? x : 0, .1); set(this.trickle.p.pan, x * .6, .2);
    set(this.roll.g.gain, ground ? Math.min(1, speed / 9) ** 1.2 * .55 : 0, .05); set(this.roll.k.frequency, 90 + speed * 22, .08); set(this.roll.p.pan, x, .05);
  }
  // the ball lands, or a finished shape settles into place
  thud(w = 1, f = 74) { if (!this.on) return; const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .5, t + .22); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.55 * w, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .16 + .3 * w); o.connect(g).connect(this.master); o.start(t); o.stop(t + .6); const s = c.createBufferSource(), k = c.createBiquadFilter(), h = c.createGain(); s.buffer = this.noise; k.type = 'lowpass'; k.frequency.value = 900; h.gain.setValueAtTime(.5 * w, t); h.gain.exponentialRampToValueAtTime(.0001, t + .14); s.connect(k).connect(h).connect(this.master); s.start(t, Math.random() * 3, .2); }
}
