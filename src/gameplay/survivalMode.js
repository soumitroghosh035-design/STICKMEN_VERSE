export const survivalMode = {
  name: 'Survival',
  objective: 'Keep at least 1 stickman alive for 60s.',
  update(engine) {
    const chars = engine.state.characters;
    for (let i = chars.length - 1; i >= 0; i--) {
      const c = chars[i];
      if (c.needs.hunger <= 0 && c.needs.energy <= 0) {
        chars.splice(i, 1);
        engine.state.population = chars.length;
      }
    }
  },
  getResult(state) {
    if (state.simTimeSeconds >= 60 && state.population > 0) return 'Survived 60s!';
    if (state.tickCount > 60 && state.population === 0) return 'Failed (0 alive)';
    return `${Math.floor(state.simTimeSeconds)}s / 60s`;
  },
};
