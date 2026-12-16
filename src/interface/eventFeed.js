/**
 * Renders live world events in the right-hand panel.
 */
export class EventFeed {
  constructor(containerEl, eventBus, maxItems = 12) {
    this.containerEl = containerEl;
    this.maxItems = maxItems;
    this.items = [];
    if (eventBus) {
      eventBus.on('world:event', (ev) => this.push(ev));
      eventBus.on('sim:reset', () => this.clear());
    }
  }

  push(ev) {
    if (!ev || !ev.text) return;
    this.items.unshift(ev);
    if (this.items.length > this.maxItems) {
      this.items.pop();
    }
    this.render();
  }

  clear() {
    this.items = [];
    this.render();
  }

  render() {
    if (!this.containerEl) return;
    if (this.items.length === 0) {
      this.containerEl.innerHTML = '<div class="panel-placeholder">No events yet.</div>';
      return;
    }
    this.containerEl.innerHTML = this.items
      .map((item) => `<div class="event-item event-${item.type || 'neutral'}">${item.text}</div>`)
      .join('');
  }
}
