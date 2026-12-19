'use strict';
/* Tiny WebAudio synth: engine hum, ring chime and touchdown thump. */
const Sound = {
  ctx: null, engine: null, engineGain: null,
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    this.ctx = new AudioCtor();
    this.engine = this.ctx.createOscillator();
    this.engine.type = 'sawtooth'; this.engine.frequency.value = 72;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    this.engineGain = this.ctx.createGain(); this.engineGain.gain.value = 0.025;
    this.engine.connect(filter); filter.connect(this.engineGain); this.engineGain.connect(this.ctx.destination);
    this.engine.start();
  },
  update(throttle, speed) {
    if (!this.ctx || !this.engine) return;
    this.engine.frequency.setTargetAtTime(58 + throttle * 74 + speed * 0.08, this.ctx.currentTime, 0.08);
    this.engineGain.gain.setTargetAtTime(0.014 + throttle * 0.028, this.ctx.currentTime, 0.1);
  },
  tone(freq, delay, length, type, volume) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    const at = this.ctx.currentTime + delay;
    osc.type = type || 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume || 0.08, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(at); osc.stop(at + length + 0.02);
  },
  ring() { this.tone(880, 0, 0.28, 'sine', 0.09); this.tone(1318, 0.09, 0.34, 'sine', 0.08); },
  warning() { this.tone(196, 0, 0.16, 'square', 0.035); },
  touchdown() { this.tone(82, 0, 0.42, 'sine', 0.16); this.tone(523, 0.18, 0.3, 'triangle', 0.07); this.tone(784, 0.32, 0.42, 'triangle', 0.07); }
};
