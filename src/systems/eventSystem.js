import { CONFIG } from '../core/config.js';

/**
 * Handles manual and random world events.
 */
export class EventSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.randomTimer = 25;
  }

  trigger(type, engine) {
    if (type === 'food_drop') {
      for (let i = 0; i < 3; i++) {
        const x = Math.round((Math.random() - 0.5) * CONFIG.worldWidth * 0.5);
        engine.placeObject('food', x);
      }
      this.eventBus?.emit('world:event', { text: 'Food drop arrived!', type: 'positive' });
    } else if (type === 'coin_rain') {
      for (let i = 0; i < 4; i++) {
        const x = Math.round((Math.random() - 0.5) * CONFIG.worldWidth * 0.5);
        engine.placeObject('coin', x);
      }
      this.eventBus?.emit('world:event', { text: 'Coin rain!', type: 'reward' });
    } else if (type === 'brawl') {
      for (let i = 0; i < 3; i++) {
        const x = Math.round((Math.random() - 0.5) * CONFIG.worldWidth * 0.4);
        engine.placeObject(i % 2 === 0 ? 'sword' : 'club', x);
      }
      this.eventBus?.emit('world:event', { text: 'Weapons dropped — Brawl!', type: 'danger' });
    }
  }

  update(dt, engine) {
    this.randomTimer -= dt;
    if (this.randomTimer <= 0) {
      this.randomTimer = 25 + Math.random() * 20;
      if (engine.state.characters.length > 0) {
        this.trigger(Math.random() < 0.5 ? 'food_drop' : 'coin_rain', engine);
      }
    }
  }
}
