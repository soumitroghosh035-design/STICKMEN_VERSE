export const WEATHER_TYPES = Object.freeze(['clear', 'rain', 'wind', 'storm']);

/**
 * Manages world weather state and its environmental effects on characters.
 */
export class WeatherSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.current = 'clear';
  }

  setWeather(type) {
    if (!WEATHER_TYPES.includes(type) || this.current === type) return;
    this.current = type;
    if (this.eventBus) {
      this.eventBus.emit('world:event', {
        text: `Weather changed to ${type}.`,
        type: type === 'clear' ? 'positive' : 'water',
      });
    }
  }

  update(characters, dt) {
    if (this.current === 'clear') return;

    for (const char of characters) {
      if (this.current === 'rain' || this.current === 'storm') {
        char.needs.energy = Math.max(0, char.needs.energy - 0.5 * dt);
      }
      if ((this.current === 'wind' || this.current === 'storm') && !char.isGrounded) {
        char.vx += 40 * dt;
      }
    }
  }
}
