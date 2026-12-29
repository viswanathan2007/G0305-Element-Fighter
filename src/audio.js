class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensureCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, endFreq, duration, type = 'sine', volume = 0.12) {
    if (this.muted) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playSwitch(elementId) {
    const base = elementId === 'fire' ? 420 : elementId === 'water' ? 520 : 660;
    this._tone(base, base * 1.35, 0.09, 'triangle', 0.1);
  }

  playAttack(elementId) {
    if (elementId === 'fire') this._tone(320, 140, 0.12, 'sawtooth', 0.08);
    else if (elementId === 'water') this._tone(480, 260, 0.14, 'sine', 0.1);
    else this._tone(740, 380, 0.09, 'triangle', 0.08);
  }

  playHit(isSuper) {
    if (isSuper) this._tone(580, 880, 0.12, 'triangle', 0.12);
    else this._tone(240, 160, 0.08, 'square', 0.06);
  }

  playHurt() {
    this._tone(180, 75, 0.22, 'sawtooth', 0.14);
  }

  playLevelClear() {
    this._tone(440, 660, 0.18, 'triangle', 0.14);
    setTimeout(() => this._tone(660, 880, 0.24, 'triangle', 0.14), 120);
  }

  playLose() {
    this._tone(260, 95, 0.4, 'sawtooth', 0.14);
  }
}

export const sound = new SoundManager();
