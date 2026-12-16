import { deserializeWorld, serializeWorld } from './serialization.js';

const STORAGE_KEY = 'stickverse_save_v1';

/**
 * LocalStorage save/load manager with safe error handling.
 */
export class SaveManager {
  save(state) {
    try {
      const payload = serializeWorld(state);
      window.localStorage.setItem(STORAGE_KEY, payload);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || 'Storage unavailable.' };
    }
  }

  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ok: false, error: 'No saved world found.' };
      return deserializeWorld(raw);
    } catch (err) {
      return { ok: false, error: err?.message || 'Storage unavailable.' };
    }
  }
}
