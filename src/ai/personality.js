const TRAIT_KEYS = ['curiosity', 'sociability', 'bravery', 'greed', 'temper'];

const TRAIT_LABELS = {
  curiosity: 'Curious',
  sociability: 'Social',
  bravery: 'Brave',
  greed: 'Ambitious',
  temper: 'Fiery',
};

/**
 * Generate a personality profile with traits in [0.1, 0.95] and a dominant label.
 */
export function generatePersonality() {
  const traits = {};
  let dominantKey = TRAIT_KEYS[0];
  let maxVal = -1;

  for (const key of TRAIT_KEYS) {
    const val = Number((0.1 + Math.random() * 0.85).toFixed(2));
    traits[key] = val;
    if (val > maxVal) {
      maxVal = val;
      dominantKey = key;
    }
  }

  return {
    ...traits,
    traitLabel: TRAIT_LABELS[dominantKey],
  };
}
