/**
 * Computes simulation score and average happiness from real character state.
 */
export class ScoringSystem {
  compute(state) {
    const chars = state.characters || [];
    if (chars.length === 0) {
      return { score: 0, happinessAvg: 0, coinsTotal: 0 };
    }

    let happinessSum = 0;
    let coinsTotal = 0;
    for (const c of chars) {
      const avgNeed =
        (c.needs.hunger + c.needs.thirst + c.needs.energy + c.needs.social + c.needs.fun) / 5;
      happinessSum += avgNeed;
      coinsTotal += c.inventory?.coins || 0;
    }

    const happinessAvg = Math.round(happinessSum / chars.length);
    const score = Math.round(chars.length * 10 + happinessAvg + coinsTotal * 25);
    return { score, happinessAvg, coinsTotal };
  }
}
