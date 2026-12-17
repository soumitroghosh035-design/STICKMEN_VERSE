import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterFactory } from '../../src/entities/characterFactory.js';
import { InteractionSystem } from '../../src/systems/interactionSystem.js';
import { EventBus } from '../../src/core/eventBus.js';

test('Combat resolves cleanly with block, flee, or KO without freezing', () => {
  const bus = new EventBus();
  const f = new CharacterFactory();
  const a = f.create({ x: 0, y: 200 });
  const b = f.create({ x: 10, y: 200 });
  a.weapon = 'sword';
  b.hp = 40;

  const chars = [a, b];
  const sys = new InteractionSystem(bus);

  // First hit drops b below 30 HP -> flee
  sys.update(chars, 0.1, 1);
  assert.equal(b.hp, 12);
  assert.equal(b.behaviorState, 'flee');

  // Second hit after cooldown -> KO
  a.attackCooldown = 0;
  b.x = 10;
  sys.update(chars, 0.1, 3);
  assert.equal(chars.length, 1);
  assert.equal(chars[0].id, a.id);
});
