/**
 * Optional Web Audio API sound effects manager.
 * Safe when AudioContext is unavailable or muted.
 */
export class SoundManager {
  constructor() {
    this.muted = false;
    this.ctx = null;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _ensureContext() {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq = 440, duration = 0.08, type = 'sine') {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playEvent(kind) {
    if (kind === 'spawn') this.playTone(520, 0.07, 'triangle');
    else if (kind === 'reward') this.playTone(740, 0.12, 'sine');
    else if (kind === 'danger') this.playTone(220, 0.12, 'sawtooth');
    else this.playTone(440, 0.06, 'sine');
  }
}
