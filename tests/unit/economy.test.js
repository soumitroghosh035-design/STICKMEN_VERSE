import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterFactory } from '../../src/entities/characterFactory.js';
import { EconomySystem } from '../../src/systems/economySystem.js';
import { EventBus } from '../../src/core/eventBus.js';

test('EconomySystem detects shortage, forms partner bonds, and trades coins', () => {
  const bus = new EventBus();
  const events = [];
  bus.on('world:event', (ev) => events.push(ev.text));

  const f = new CharacterFactory();
  const a = f.create({ x: 0, y: 200 });
  const b = f.create({ x: 10, y: 200 });
  a.relationships.adjust(b.id, 15);
  a.inventory.coins = 3;
  a.needs.hunger = 40;

  const econ = new EconomySystem(bus);
  econ.shortageTimer = 0;
  econ.update([a, b], [], 0.1, 1);

  assert.equal(econ.inShortage, true);
  assert.equal(a.partnerId, b.id);
  assert.equal(b.partnerId, a.id);
  assert.equal(a.inventory.coins, 2);
  assert.equal(b.inventory.coins, 1);
  assert.equal(a.needs.hunger, 60);
  assert.ok(events.length >= 2);
});
