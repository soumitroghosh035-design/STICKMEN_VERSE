export const challengeMode = {
  name: 'Challenges',
  objective: 'Reach 10 stickmen or collect 5 coins.',
  update() {},
  getResult(state, scoring) {
    if (state.population >= 10 || (scoring && scoring.coinsTotal >= 5)) {
      return 'Challenge Completed!';
    }
    return `Pop ${state.population}/10 | Coins ${scoring?.coinsTotal || 0}/5`;
  },
};
