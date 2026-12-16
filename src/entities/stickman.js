import { createNeeds } from '../ai/needs.js';
import { generatePersonality } from '../ai/personality.js';
import { MemoryStore } from '../ai/memory.js';
import { RelationshipMap } from '../ai/relationships.js';

/**
 * Autonomous stickman entity with procedural animation state, personality, and needs.
 */
export class Stickman {
  constructor({
    id,
    name,
    x,
    y,
    facing = 1,
    animState = 'idle',
    animPhase = 0,
    personality,
    needs,
    appearance,
  }) {
    this.id = id;
    this.name = name;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.isGrounded = true;
    this.radius = 12;
    this.walkTimer = 0;
    this.jumpCooldown = 0;
    this.facing = facing;
    this.animState = animState;
    this.animTime = animPhase;
    this.height = 46;
    this.personality = personality || generatePersonality();
    this.needs = needs || createNeeds();
    this.memory = new MemoryStore();
    this.relationships = new RelationshipMap();
    this.inventory = { coins: 0 };
    this.hp = 100;
    this.maxHp = 100;
    this.weapon = null; // null | 'sword' | 'club'
    this.isCriminal = false;
    this.insideHouseId = null;
    this.appearance = appearance || {
      hat: 'none',
      hair: 'none',
      glasses: false,
      mustache: false,
      shirt: 'none',
      shirtColor: '#2563EB',
    };
    this.attackCooldown = 0;
    this.socialCooldown = 0;
    this.behaviorState = 'wander';
    this.decisionCooldown = Math.random() * 1.0;
    this.targetId = null;
    this.targetX = null;
  }

  updateAnimation(dt) {
    this.animTime += dt;
  }
}
