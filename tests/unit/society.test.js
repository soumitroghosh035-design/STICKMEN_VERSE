import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterFactory } from '../../src/entities/characterFactory.js';
import { SocietySystem } from '../../src/systems/societySystem.js';

test('SocietySystem computes Gini, assigns tiers, and grows resentment with inequality', () => {
  const f = new CharacterFactory();
  const rich = f.create({ x: 0, y: 200 });
  const poor = f.create({ x: 20, y: 200 });
  rich.inventory.coins = 10;
  poor.inventory.coins = 0;
  poor.hp = 50;

  const soc = new SocietySystem();
  soc.update([rich, poor], 1.0);

  assert.ok(soc.gini > 0.25);
  assert.equal(rich.tier, 'Elite');
  assert.equal(poor.tier, 'Struggler');
  assert.ok(poor.resentment > 0);
});
