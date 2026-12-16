/**
 * Tracks unlocked achievements based on real simulation state.
 */
export class AchievementTracker {
  constructor() {
    this.unlocked = new Set();
  }

  reset() {
    this.unlocked.clear();
  }

  update(state, scoring, eventBus) {
    const check = (id, label, cond) => {
      if (cond && !this.unlocked.has(id)) {
        this.unlocked.add(id);
        eventBus?.emit('world:event', { text: `Achievement: ${label}!`, type: 'reward' });
      }
    };

    check('first_spawn', 'First Stickman', state.population >= 1);
    check('crowd_10', 'Crowd of 10', state.population >= 10);
    check('collector', 'Coin Collector', scoring.coinsTotal >= 3);
    check('survivor_60', 'One Minute World', state.simTimeSeconds >= 60);
  }
}
