import { BEHAVIOR_STATES } from './behaviorStates.js';
import { CONFIG } from '../core/config.js';

/**
 * Utility-based autonomous decision engine with cooldowns and target selection.
 */
export class DecisionEngine {
  scoreActions(character, allCharacters, objects = [], weather = 'clear') {
    const { needs, personality } = character;
    const hasPeers = allCharacters.length > 1;
    const hasFood = objects.some((o) => o.type === 'food');
    const hasWater = objects.some((o) => o.type === 'water');
    const hasCoin = objects.some((o) => o.type === 'coin');
    const hasWeapon = !character.weapon && objects.some((o) => o.type === 'sword' || o.type === 'club');
    const hasHouse = objects.some((o) => o.type === 'house' && !o.onFire);
    const badWeather = weather === 'rain' || weather === 'wind' || weather === 'storm';

    const resourceScore = Math.max(
      hasFood ? (100 - needs.hunger) * 1.4 : 0,
      hasWater ? (100 - needs.thirst) * 1.4 : 0,
      hasCoin ? personality.greed * 55 : 0,
      hasWeapon ? (personality.bravery + personality.temper) * 45 : 0
    );

    const scores = [
      {
        action: BEHAVIOR_STATES.SEEK_HOUSE,
        score: badWeather && hasHouse && !character.insideHouseId ? 95 : 0,
      },
      {
        action: BEHAVIOR_STATES.SEEK_RESOURCE,
        score: resourceScore,
      },
      {
        action: BEHAVIOR_STATES.REST,
        score: (100 - needs.energy) * 1.1,
      },
      {
        action: BEHAVIOR_STATES.SEEK_SOCIAL,
        score: hasPeers
          ? (100 - needs.social) * (0.7 + personality.sociability * 0.8)
          : 0,
      },
      {
        action: BEHAVIOR_STATES.CELEBRATE,
        score: needs.fun > 65 ? personality.curiosity * 25 : 0,
      },
      {
        action: BEHAVIOR_STATES.WANDER,
        score: 20 + personality.curiosity * 30,
      },
      {
        action: BEHAVIOR_STATES.IDLE,
        score: 15,
      },
    ];

    scores.sort((a, b) => b.score - a.score);
    return scores[0].action;
  }

  pickTarget(character, action, allCharacters, objects = []) {
    if (action === BEHAVIOR_STATES.SEEK_HOUSE) {
      const house = objects.find((o) => o.type === 'house' && !o.onFire);
      if (house) {
        character.targetId = house.id;
        character.targetX = house.x;
        return;
      }
    }

    if (action === BEHAVIOR_STATES.SEEK_RESOURCE && objects.length > 0) {
      let bestObj = null;
      let bestDist = Infinity;
      for (const obj of objects) {
        if (obj.consumed) continue;
        const d = Math.abs(obj.x - character.x);
        if (d < bestDist) {
          bestDist = d;
          bestObj = obj;
        }
      }
      if (bestObj) {
        character.targetId = bestObj.id;
        character.targetX = bestObj.x;
        return;
      }
    }

    if (action === BEHAVIOR_STATES.SEEK_SOCIAL) {
      let bestPeer = null;
      let bestScore = -Infinity;
      for (const other of allCharacters) {
        if (other.id === character.id) continue;
        const rel = character.relationships ? character.relationships.getScore(other.id) : 0;
        const dist = Math.abs(other.x - character.x);
        const peerScore = rel * 2 - dist * 0.1;
        if (peerScore > bestScore) {
          bestScore = peerScore;
          bestPeer = other;
        }
      }
      if (bestPeer) {
        character.targetId = bestPeer.id;
        character.targetX = bestPeer.x;
        return;
      }
    }

    if (action === BEHAVIOR_STATES.WANDER) {
      character.targetId = null;
      const halfW = CONFIG.worldWidth * 0.42;
      character.targetX = Math.round((Math.random() * 2 - 1) * halfW);
      return;
    }

    character.targetId = null;
    character.targetX = null;
  }

  update(characters, dt, objects = [], weather = 'clear') {
    for (const char of characters) {
      char.decisionCooldown = Math.max(0, char.decisionCooldown - dt);
      if (char.decisionCooldown > 0) continue;

      const chosen = this.scoreActions(char, characters, objects, weather);
      char.behaviorState = chosen;
      this.pickTarget(char, chosen, characters, objects);
      char.decisionCooldown = 1.8 + Math.random() * 1.5;
    }
  }
}
