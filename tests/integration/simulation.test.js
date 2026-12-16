import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterFactory } from '../../src/entities/characterFactory.js';
import { WorldObject } from '../../src/entities/object.js';
import { ResourceSystem } from '../../src/systems/resourceSystem.js';
import { InteractionSystem } from '../../src/systems/interactionSystem.js';
import { WeatherSystem } from '../../src/systems/weatherSystem.js';
import { EventBus } from '../../src/core/eventBus.js';
import { challengeMode } from '../../src/gameplay/challengeMode.js';
import { ScoringSystem } from '../../src/gameplay/scoring.js';

test('Food collection reduces hunger and removes consumed object', () => {
  const f = new CharacterFactory();
  const c = f.create({ x: 0, y: 200 });
  c.needs.hunger = 40;
  const objs = [new WorldObject({ type: 'food', x: 5, y: 200 })];
  new ResourceSystem().update([c], objs, 1);
  assert.equal(c.needs.hunger, 75);
  assert.equal(objs.length, 0);
});

test('InteractionSystem updates relationships and emits world:event', () => {
  const bus = new EventBus();
  let emitted = 0;
  bus.on('world:event', () => emitted++);
  const f = new CharacterFactory();
  const a = f.create({ x: 0, y: 200 });
  const b = f.create({ x: 10, y: 200 });
  new InteractionSystem(bus).update([a, b], 0.1, 1);
  assert.notEqual(a.relationships.getScore(b.id), 0);
  assert.equal(emitted, 1);
});

test('WeatherSystem rain drains energy and is reversible', () => {
  const f = new CharacterFactory();
  const c = f.create({ x: 0, y: 200 });
  const e0 = c.needs.energy;
  const w = new WeatherSystem();
  w.setWeather('rain');
  w.update([c], 2);
  assert.ok(c.needs.energy < e0);
  w.setWeather('clear');
  assert.equal(w.current, 'clear');
});

test('Challenge mode completes at 10 characters', () => {
  const scoring = new ScoringSystem().compute({ characters: [] });
  assert.equal(challengeMode.getResult({ population: 10 }, scoring), 'Challenge Completed!');
});
