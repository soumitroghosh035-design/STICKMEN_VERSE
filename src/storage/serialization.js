import { Stickman } from '../entities/stickman.js';
import { WorldObject } from '../entities/object.js';

export const SAVE_VERSION = 1;

export function serializeWorld(state) {
  return JSON.stringify({
    saveVersion: SAVE_VERSION,
    mode: state.mode,
    weather: state.weather,
    simTimeSeconds: state.simTimeSeconds,
    characters: state.characters.map((c) => ({
      id: c.id,
      name: c.name,
      x: c.x,
      y: c.y,
      facing: c.facing,
      animState: c.animState,
      personality: c.personality,
      needs: c.needs,
      inventory: c.inventory,
    })),
    objects: state.objects.map((o) => ({
      type: o.type,
      x: o.x,
      y: o.y,
      amount: o.amount,
    })),
  });
}

export function deserializeWorld(jsonString) {
  let data;
  try {
    data = JSON.parse(jsonString);
  } catch {
    return { ok: false, error: 'Invalid JSON format.' };
  }

  if (!data || typeof data !== 'object' || data.saveVersion !== SAVE_VERSION) {
    return { ok: false, error: 'Unsupported or missing save version.' };
  }

  if (!Array.isArray(data.characters) || !Array.isArray(data.objects)) {
    return { ok: false, error: 'Corrupted world data.' };
  }

  const characters = data.characters.map(
    (c) =>
      new Stickman({
        id: String(c.id || 'stick-1'),
        name: String(c.name || 'Stickman'),
        x: Number(c.x) || 0,
        y: Number(c.y) || 0,
        facing: c.facing === -1 ? -1 : 1,
        animState: c.animState || 'idle',
        personality: c.personality,
        needs: c.needs,
      })
  );

  characters.forEach((char, idx) => {
    const src = data.characters[idx];
    if (src?.inventory && typeof src.inventory.coins === 'number') {
      char.inventory.coins = src.inventory.coins;
    }
  });

  const objects = data.objects.map(
    (o) =>
      new WorldObject({
        type: o.type || 'food',
        x: Number(o.x) || 0,
        y: Number(o.y) || 0,
        amount: Number(o.amount) || 1,
      })
  );

  return {
    ok: true,
    world: {
      mode: data.mode || 'Sandbox',
      weather: data.weather || 'clear',
      simTimeSeconds: Number(data.simTimeSeconds) || 0,
      characters,
      objects,
    },
  };
}
