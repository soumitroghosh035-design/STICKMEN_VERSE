/**
 * Computes wealth inequality (Gini), character power scores, social tiers, and resentment.
 */
export class SocietySystem {
  constructor() {
    this.gini = 0;
    this._timer = 0;
  }

  computeGini(characters) {
    const n = characters.length;
    if (n <= 1) return 0;
    const wealths = characters.map((c) => c.inventory?.coins || 0).sort((a, b) => a - b);
    const total = wealths.reduce((s, w) => s + w, 0);
    if (total === 0) return 0;

    let diffSum = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        diffSum += Math.abs(wealths[i] - wealths[j]);
      }
    }
    return Number((diffSum / (2 * n * total)).toFixed(2));
  }

  update(characters, dt) {
    this._timer += dt;
    if (this._timer < 1.0) return;
    this._timer = 0;

    this.gini = this.computeGini(characters);

    for (const c of characters) {
      c.powerScore =
        (c.inventory?.coins || 0) * 10 +
        (c.weapon ? 15 : 0) +
        (c.insideHouseId ? 10 : 0) +
        Math.round((c.hp || 0) * 0.2);

      if (c.powerScore >= 40) c.tier = 'Elite';
      else if (c.powerScore >= 20) c.tier = 'Citizen';
      else c.tier = 'Struggler';

      if (c.tier === 'Struggler' && this.gini > 0.25) {
        c.resentment = Math.min(100, (c.resentment || 0) + Math.round(this.gini * 12));
      } else {
        c.resentment = Math.max(0, (c.resentment || 0) - 1);
      }
    }
  }
}
