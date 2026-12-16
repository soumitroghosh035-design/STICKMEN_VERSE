const clampScore = (v) => Math.max(-100, Math.min(100, v));

/**
 * Per-character relationship scores (-100 to 100) keyed by other character ID.
 */
export class RelationshipMap {
  constructor() {
    this.scores = new Map();
  }

  getScore(otherId) {
    return this.scores.get(otherId) || 0;
  }

  adjust(otherId, delta) {
    const next = clampScore(this.getScore(otherId) + delta);
    this.scores.set(otherId, next);
    return next;
  }

  getLabel(otherId) {
    const s = this.getScore(otherId);
    if (s >= 35) return 'Friend';
    if (s >= 10) return 'Acquaintance';
    if (s <= -35) return 'Rival';
    return 'Neutral';
  }
}
