/**
 * Keep character within world horizontal bounds and above ground.
 */
export function resolveGroundAndBounds(character, groundY, worldWidth) {
  const margin = character.radius || 12;
  const halfW = worldWidth / 2 - margin;

  if (character.x < -halfW) {
    character.x = -halfW;
    character.vx = Math.abs(character.vx);
    character.facing = 1;
  } else if (character.x > halfW) {
    character.x = halfW;
    character.vx = -Math.abs(character.vx);
    character.facing = -1;
  }

  if (character.y >= groundY) {
    character.y = groundY;
    character.vy = 0;
    character.isGrounded = true;
  } else {
    character.isGrounded = false;
  }
}

/**
 * Gentle horizontal separation between nearby characters so they don't stack.
 */
export function resolveCharacterCollisions(characters) {
  for (let i = 0; i < characters.length; i++) {
    const a = characters[i];
    for (let j = i + 1; j < characters.length; j++) {
      const b = characters[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const minDist = (a.radius || 12) + (b.radius || 12);
      if (Math.abs(dy) < 30 && Math.abs(dx) < minDist) {
        const push = (minDist - Math.abs(dx)) * 0.5;
        const dir = dx >= 0 ? 1 : -1;
        a.x -= dir * push;
        b.x += dir * push;
      }
    }
  }
}
