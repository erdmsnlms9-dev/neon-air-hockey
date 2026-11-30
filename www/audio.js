/**
 * Next-Gen Procedural Web Audio Synthesizer for Neon Strike Air Hockey.
 * Uses layered sub-bass, filtered noise transients, harmonic FM/detuned synths,
 * and a master dynamics compressor for punchy, modern arcade sound.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;
    this.enabled = true;
    this.hapticEnabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-14, this.ctx.currentTime);
        comp.knee.setValueAtTime(18, this.ctx.currentTime);
        comp.ratio.setValueAtTime(6, this.ctx.currentTime);
        comp.attack.setValueAtTime(0.003, this.ctx.currentTime);
        comp.release.setValueAtTime(0.15, this.ctx.currentTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.85, this.ctx.currentTime);
        comp.connect(gain);
        gain.connect(this.ctx.destination);
        this.master = comp;

        // Pre-generate 1s white noise buffer for crisp transients
        const sr = this.ctx.sampleRate;
        this.noiseBuffer = this.ctx.createBuffer(1, sr, sr);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < sr; i++) data[i] = Math.random() * 2 - 1;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  vibrate(pattern) {
    if (!this.hapticEnabled || !navigator.vibrate) return;
    try { navigator.vibrate(pattern); } catch (_) {}
  }

  _playNoiseBurst(startTime, duration, filterType, freq, q, volume) {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }

  playPaddleHit(intensity = 0.6) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const c = Math.min(1, Math.max(0.2, intensity));

    // 1. Tactile acrylic click (bandpass noise)
    this._playNoiseBurst(now, 0.032, 'bandpass', 1800 + c * 1400, 2.2, 0.35 * c);

    // 2. Punchy sub-bass thump
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(160 + c * 90, now);
    sub.frequency.exponentialRampToValueAtTime(48, now + 0.09);
    subGain.gain.setValueAtTime(0.45 * c, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    sub.connect(subGain);
    subGain.connect(this.master);
    sub.start(now);
    sub.stop(now + 0.1);

    // 3. Modern harmonic body resonance
    const body = this.ctx.createOscillator();
    const bodyGain = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(360 + c * 220, now);
    body.frequency.exponentialRampToValueAtTime(140, now + 0.055);
    bodyGain.gain.setValueAtTime(0.18 * c, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    body.connect(bodyGain);
    bodyGain.connect(this.master);
    body.start(now);
    body.stop(now + 0.065);

    if (c > 0.55) this.vibrate(14);
  }

  playWallBounce(intensity = 0.4) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const c = Math.min(1, Math.max(0.15, intensity));

    // Crisp rim clack
    this._playNoiseBurst(now, 0.022, 'highpass', 2200, 1.5, 0.2 * c);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 + c * 240, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.045);
    gain.gain.setValueAtTime(0.2 * c, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playGoal(isPlayerOne = true) {
    this.vibrate([45, 35, 80]);
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // 1. Sub-bass stadium drop
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(130, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.45);
    subGain.gain.setValueAtTime(0.55, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    sub.connect(subGain);
    subGain.connect(this.master);
    sub.start(now);
    sub.stop(now + 0.5);

    // 2. Crisp cheer/whoosh burst
    this._playNoiseBurst(now, 0.35, 'bandpass', 1200, 0.8, 0.16);

    // 3. Modern detuned synth chord (warm low-pass filtered)
    const chord = isPlayerOne ? [261.63, 329.63, 392.0, 523.25] : [220.0, 277.18, 329.63, 440.0];
    chord.forEach((freq, idx) => {
      const start = now + idx * 0.045;
      [-4, 4].forEach((detune) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);
        osc.detune.setValueAtTime(detune, start);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2600, start);
        filter.frequency.exponentialRampToValueAtTime(600, start + 0.35);

        gain.gain.setValueAtTime(0.075, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        osc.start(start);
        osc.stop(start + 0.4);
      });
    });
  }

  playCountdown(go = false) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const baseFreq = go ? 880 : 440;
    [-5, 5].forEach((detune) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.detune.setValueAtTime(detune, now);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (go ? 0.28 : 0.14));
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + (go ? 0.3 : 0.16));
    });
  }

  playVictory() {
    this.vibrate([60, 40, 60, 40, 120]);
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const melody = [523.25, 659.25, 783.99, 1046.5];
    melody.forEach((freq, idx) => {
      const start = now + idx * 0.1;
      [-6, 6].forEach((detune) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);
        osc.detune.setValueAtTime(detune, start);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3200, start);
        filter.frequency.exponentialRampToValueAtTime(800, start + 0.45);

        gain.gain.setValueAtTime(0.1, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.48);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        osc.start(start);
        osc.stop(start + 0.5);
      });
    });
  }

  playPowerUpReady() {
    this.vibrate([30, 30, 50]);
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  playPowerUpActivate() {
    this.vibrate([40, 20, 40]);
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this._playNoiseBurst(now, 0.2, 'bandpass', 1600, 1.5, 0.14);

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(960, now + 0.24);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3000, now);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}

window.soundEngine = new SoundEngine();
