/**
 * Central simulation state container.
 */
export function createInitialState() {
  return {
    mode: 'Sandbox',
    isPaused: false,
    population: 0,
    simTimeSeconds: 0,
    fps: 0,
    tickCount: 0,
    characters: [],
    objects: [],
    selectedCharacterId: null,
    activeTool: 'select',
    weather: 'clear',
  };
}
