export const EMOTIONS = Object.freeze({
  HAPPY: 'happy',
  SAD: 'sad',
  ANGRY: 'angry',
  HUNGRY: 'hungry',
  THIRSTY: 'thirsty',
  TIRED: 'tired',
  SCARED: 'scared',
  JEALOUS: 'jealous',
  IN_LOVE: 'in_love',
  SUSPICIOUS: 'suspicious',
  SMUG: 'smug',
});

/**
 * Compute dominant emotion from real character state and weather.
 * Holds current emotion for at least 1.5s to prevent face flickering.
 */
export function updateEmotion(character, dt, weather = 'clear') {
  if (!character.emotionState) {
    character.emotionState = { current: EMOTIONS.HAPPY, intensity: 0.4, holdTimer: 0 };
  }

  character.emotionState.holdTimer = Math.max(0, character.emotionState.holdTimer - dt);
  if (character.emotionState.holdTimer > 0) return character.emotionState.current;

  const { needs, hp, maxHp, isCriminal, weapon, animState } = character;
  let next = EMOTIONS.HAPPY;
  let intensity = 0.5;

  if (animState === 'fighting' || isCriminal) {
    next = EMOTIONS.ANGRY;
    intensity = 0.9;
  } else if (weather === 'storm' || hp < maxHp * 0.35) {
    next = EMOTIONS.SCARED;
    intensity = 0.85;
  } else if (needs.hunger < 30) {
    next = EMOTIONS.HUNGRY;
    intensity = 0.8;
  } else if (needs.thirst < 30) {
    next = EMOTIONS.THIRSTY;
    intensity = 0.8;
  } else if (needs.energy < 25) {
    next = EMOTIONS.TIRED;
    intensity = 0.75;
  } else if (character.partnerId && needs.social > 70) {
    next = EMOTIONS.IN_LOVE;
    intensity = 0.75;
  } else if (character.jealousTimer > 0) {
    next = EMOTIONS.JEALOUS;
    intensity = 0.75;
  } else if (weapon && (character.inventory?.coins || 0) >= 2) {
    next = EMOTIONS.SMUG;
    intensity = 0.7;
  } else if (hp < maxHp * 0.7) {
    next = EMOTIONS.SAD;
    intensity = 0.65;
  } else if (needs.hunger > 60 && needs.energy > 60) {
    next = EMOTIONS.HAPPY;
    intensity = 0.6;
  }

  if (next !== character.emotionState.current) {
    character.emotionState.current = next;
    character.emotionState.intensity = intensity;
    character.emotionState.holdTimer = 1.5;
  }
  return character.emotionState.current;
}
