import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../../src/core/config.js';
import { CharacterFactory } from '../../src/entities/characterFactory.js';
import { PhysicsEngine } from '../../src/physics/physicsEngine.js';
import { DecisionEngine } from '../../src/ai/decisionEngine.js';
import { InteractionSystem } from '../../src/systems/interactionSystem.js';
import { WeatherSystem } from '../../src/systems/weatherSystem.js';

test('100-character 600-tick stress test stays bounded and fast', () => {
  const f = new CharacterFactory();
  const chars = Array.from({ length: 100 }, (_, i) =>
    f.create({ x: ((i % 20) - 10) * 60, y: 252 })
  );
  const physics = new PhysicsEngine();
  const decision = new DecisionEngine();
  const interaction = new InteractionSystem();
  const weather = new WeatherSystem();
  const groundY = 252;

  const t0 = performance.now();
  for (let tick = 0; tick < 600; tick++) {
    decision.update(chars, 1 / 60, []);
    physics.update(chars, 1 / 60, groundY);
    interaction.update(chars, 1 / 60, tick / 60);
    weather.update(chars, 1 / 60);
  }
  const elapsedMs = performance.now() - t0;

  for (const c of chars) {
    assert.ok(c.y <= groundY, 'Character fell below ground');
    assert.ok(Math.abs(c.x) <= CONFIG.worldWidth / 2, 'Character escaped world bounds');
  }
  assert.ok(elapsedMs < 2000, `Expected <2000ms for 600 ticks, got ${elapsedMs.toFixed(1)}ms`);
});
