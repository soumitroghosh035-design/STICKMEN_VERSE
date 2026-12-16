/**
 * Bounded per-character memory store.
 */
export class MemoryStore {
  constructor(maxEntries = 15) {
    this.maxEntries = maxEntries;
    this.entries = [];
  }

  add(text, timestamp = 0) {
    this.entries.push({ text, timestamp });
    if (this.entries.length > this.maxEntries) {
      this.entries.shift();
    }
  }

  getRecent(limit = 3) {
    return this.entries.slice(-limit).reverse();
  }
}
