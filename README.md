# STICKVERSE

A lightweight, client-side 2D autonomous stickman sandbox built with HTML5, CSS3, Canvas 2D, and Vanilla JavaScript ES modules.

## Features

- **Autonomous Stickmen:** Procedural limb animations, distinct personalities, decaying needs, bounded memories, and relationship scores.
- **Utility AI & Physics:** Goal-directed movement, gravity, ground/wall collisions, and character separation.
- **Objects & Weather:** Placeable food, water, coins, and houses; reversible weather (`clear`, `rain`, `wind`) and random/manual events.
- **Four Game Modes:** `Sandbox`, `Survival`, `Chaos`, and `Challenges` with live scoring and achievements.
- **Persistence & Audio:** Versioned `localStorage` saves, JSON export/import, and optional Web Audio API sound effects with mute toggle.
- **Responsive UI:** Desktop and mobile layouts with touch panning, wheel zoom, and keyboard shortcuts (`Space`, `R`, `+`, `-`).

## Local Setup

Serve the repository with any static HTTP server:

```bash
python -m http.server 4173
```

Then open `http://localhost:4173/index.html`.

## Running Tests

Requires Node.js 18+:

```bash
node --test tests/unit/core.test.js tests/integration/simulation.test.js tests/performance/stress100.test.js
```

## GitHub Pages Deployment

This repository includes `.github/workflows/deploy-pages.yml` for automatic static deployment to GitHub Pages on pushes to `main`. All asset paths are relative (`./`) so the app works under any repository subpath.
