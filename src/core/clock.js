/**
 * Fixed-timestep simulation clock.
 */
export class Clock {
  constructor(fixedTimeStep = 1 / 60, maxFrameDelta = 0.1) {
    this.fixedTimeStep = fixedTimeStep;
    this.maxFrameDelta = maxFrameDelta;
    this.accumulator = 0;
    this.elapsedSeconds = 0;
    this.lastTimestamp = null;
    this.fps = 0;
    this._fpsFrames = 0;
    this._fpsTimer = 0;
  }

  reset() {
    this.accumulator = 0;
    this.elapsedSeconds = 0;
    this.lastTimestamp = null;
    this.fps = 0;
    this._fpsFrames = 0;
    this._fpsTimer = 0;
  }

  /**
   * Advance the clock and invoke `onStep(dt)` for each fixed timestep.
   * @param {number} timestampMs
   * @param {boolean} isPaused
   * @param {(dt: number) => void} onStep
   */
  tick(timestampMs, isPaused, onStep) {
    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestampMs;
      return;
    }

    let delta = (timestampMs - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestampMs;

    if (delta < 0) delta = 0;
    if (delta > this.maxFrameDelta) delta = this.maxFrameDelta;

    this._fpsFrames += 1;
    this._fpsTimer += delta;
    if (this._fpsTimer >= 0.5) {
      this.fps = Math.round(this._fpsFrames / this._fpsTimer);
      this._fpsFrames = 0;
      this._fpsTimer = 0;
    }

    if (isPaused) return;

    this.accumulator += delta;
    while (this.accumulator >= this.fixedTimeStep) {
      onStep(this.fixedTimeStep);
      this.elapsedSeconds += this.fixedTimeStep;
      this.accumulator -= this.fixedTimeStep;
    }
  }
}
