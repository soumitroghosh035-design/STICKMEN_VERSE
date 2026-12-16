import { BEHAVIOR_STATES } from '../ai/behaviorStates.js';

/**
 * Goal-directed movement with fallback wandering.
 */
export function updateMovement(character, dt) {
  if (
    character.behaviorState === BEHAVIOR_STATES.REST ||
    character.behaviorState === BEHAVIOR_STATES.CELEBRATE ||
    character.behaviorState === BEHAVIOR_STATES.IDLE
  ) {
    character.vx = 0;
  } else if (typeof character.targetX === 'number') {
    const dx = character.targetX - character.x;
    if (Math.abs(dx) <= 14) {
      character.vx = 0;
    } else {
      character.facing = dx > 0 ? 1 : -1;
      character.vx = character.facing * 65;
    }
  } else {
    character.walkTimer -= dt;
    if (character.walkTimer <= 0) {
      character.walkTimer = 1.5 + Math.random() * 2.5;
      const roll = Math.random();
      if (roll < 0.25) {
        character.vx = 0;
      } else {
        character.facing = roll < 0.625 ? 1 : -1;
        character.vx = character.facing * (45 + Math.random() * 35);
      }
    }
  }

  character.jumpCooldown = Math.max(0, character.jumpCooldown - dt);
  if (character.isGrounded && character.jumpCooldown <= 0 && Math.random() < 0.008) {
    character.vy = -320;
    character.isGrounded = false;
    character.jumpCooldown = 2.0;
  }

  character.x += character.vx * dt;
  character.y += character.vy * dt;
}
