export const WEATHER_TYPES = Object.freeze(['clear', 'rain', 'wind', 'storm']);

/**
 * Manages world weather state and its environmental effects on characters.
 */
export class WeatherSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.current = 'clear';
  }

  setWeather(type, characters = []) {
    if (!WEATHER_TYPES.includes(type) || this.current === type) return;
    this.current = type;
    if (type === 'clear') {
      characters.forEach((char, idx) => {
        if (char.insideHouseId) {
          char.releaseTimer = 1 + (idx % 6);
        }
      });
    }
    if (this.eventBus) {
      this.eventBus.emit('world:event', {
        text: `Weather changed to ${type}.`,
        type: type === 'clear' ? 'positive' : 'water',
      });
    }
  }

  update(characters, dt, objects = []) {
    for (const char of characters) {
      if (this.current === 'clear' && char.insideHouseId && typeof char.releaseTimer === 'number') {
        char.releaseTimer -= dt;
        if (char.releaseTimer <= 0) {
          const house = objects.find((o) => o.id === char.insideHouseId);
          if (house && Array.isArray(house.occupants)) {
            house.occupants = house.occupants.filter((id) => id !== char.id);
          }
          char.insideHouseId = null;
          delete char.releaseTimer;
        }
      }
      if (this.current === 'rain' || this.current === 'storm') {
        char.needs.energy = Math.max(0, char.needs.energy - 0.5 * dt);
      }
      if ((this.current === 'wind' || this.current === 'storm') && !char.isGrounded) {
        char.vx += 40 * dt;
      }
    }
  }
}
