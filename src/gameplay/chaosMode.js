const CHAOS_WEATHERS = ['clear', 'rain', 'wind', 'storm'];

export const chaosMode = {
  name: 'Chaos',
  objective: 'Survive rapid weather shifts and frequent drops.',
  _timer: 10,
  update(engine, dt) {
    this._timer -= dt;
    if (this._timer <= 0) {
      this._timer = 10;
      const nextW = CHAOS_WEATHERS[Math.floor(Math.random() * CHAOS_WEATHERS.length)];
      engine.setWeather(nextW);
      engine.triggerEvent(Math.random() < 0.5 ? 'coin_rain' : 'food_drop');
    }
  },
  getResult(state) {
    return `Chaos active (${state.weather})`;
  },
};
