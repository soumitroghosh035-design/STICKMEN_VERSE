export const sandboxMode = {
  name: 'Sandbox',
  objective: 'Open-ended world — experiment freely.',
  update() {},
  getResult(state) {
    return `Active (${state.population} stickmen)`;
  },
};
