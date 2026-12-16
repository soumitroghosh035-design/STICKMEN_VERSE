import { CONFIG } from '../core/config.js';
import { BEHAVIOR_STATES } from '../ai/behaviorStates.js';
import { updateMovement } from './movement.js';
import { resolveCharacterCollisions, resolveGroundAndBounds } from './collision.js';

const GRAVITY = 900;

/**
 * Fixed-timestep physics simulation for characters.
 */
export class PhysicsEngine {
  update(characters, dt, groundY) {
    for (const char of characters) {
      if (!char.isGrounded) {
        char.vy += GRAVITY * dt;
      }
      updateMovement(char, dt);
      resolveGroundAndBounds(char, groundY, CONFIG.worldWidth);

      if (!char.isGrounded) {
        char.animState = 'jumping';
      } else if (Math.abs(char.vx) > 5) {
        char.animState = 'walking';
      } else if (char.behaviorState === BEHAVIOR_STATES.REST) {
        char.animState = 'sitting';
      } else if (char.behaviorState === BEHAVIOR_STATES.CELEBRATE) {
        char.animState = 'celebrating';
      } else {
        char.animState = 'idle';
      }
    }

    resolveCharacterCollisions(characters);

    // Re-clamp after separation so nobody is pushed out of bounds
    for (const char of characters) {
      resolveGroundAndBounds(char, groundY, CONFIG.worldWidth);
    }
  }
}
