const clampNeed = (v) => Math.max(0, Math.min(100, v));

/**
 * Create initial character needs (0 = critical, 100 = satisfied).
 */
export function createNeeds() {
  return {
    hunger: 85,
    thirst: 85,
    energy: 90,
    social: 80,
    fun: 80,
    safety: 95,
  };
}

/**
 * Decay needs over time based on dt (seconds) and personality modifiers.
 */
export function updateNeeds(needs, personality, dt) {
  const socialRate = 0.6 + (personality?.sociability || 0.5) * 0.6;
  const funRate = 0.5 + (personality?.curiosity || 0.5) * 0.6;

  needs.hunger = clampNeed(needs.hunger - 1.1 * dt);
  needs.thirst = clampNeed(needs.thirst - 1.4 * dt);
  needs.energy = clampNeed(needs.energy - 0.8 * dt);
  needs.social = clampNeed(needs.social - socialRate * dt);
  needs.fun = clampNeed(needs.fun - funRate * dt);
}
