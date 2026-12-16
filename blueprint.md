# STICKVERSE — Complete Development Blueprint

**Version:** 1.0  
**Project type:** Lightweight, single-page 2D autonomous stickman sandbox  
**Hosting:** GitHub Pages (static hosting)  
**Visual style:** Minimalist black-and-white with restrained colorful effects  
**Initial population:** 10–30 characters  
**Target maximum population:** 100 characters  
**Primary objective:** Maximum fun, replayability, and shareable emergent stories

---

## 1. Product vision

STICKVERSE is a browser-based miniature world inhabited by autonomous stickmen. The player creates situations—placing objects, changing weather, dropping resources, and triggering events—while characters make their own decisions.

Characters should have distinct personalities, needs, memories, and relationships. Their interactions should create surprising, funny, and sometimes chaotic stories without requiring a scripted storyline.

### Core design principles

1. Start playing quickly; no account or installation required.
2. Make character behaviour more interesting than graphical complexity.
3. Keep the game lightweight and fully client-side.
4. Make every simulation replayable through world seeds.
5. Make the interface usable on desktop and mobile.
6. Use real simulation state for all displayed statistics and events.
7. Build incrementally; do not add advanced features before the core loop works.

---

## 2. Technology and hosting

| Area | Technology | Purpose |
|---|---|---|
| Structure | HTML5 | Single-page application |
| Styling | CSS3 | Responsive interface |
| Programming | Vanilla JavaScript ES modules | Game logic |
| Rendering | Canvas 2D | World and characters |
| Animation | `requestAnimationFrame` | Rendering loop |
| Simulation timing | Fixed timestep | Stable physics and AI updates |
| Physics | Lightweight custom implementation | Movement and collisions |
| Autonomous behaviour | Utility-based decision system | Character decisions |
| Persistence | LocalStorage | Local saves and settings |
| Export | JSON and Canvas image | Share and backup worlds |
| Audio | Web Audio API | Lightweight generated sound effects |
| Hosting | GitHub Pages | Static public deployment |
| Testing | Unit, integration, browser and performance tests | Quality assurance |

### Constraints

- No backend, database, login, API key, or server-side runtime is required.
- Do not introduce React, Angular, Vue, or a large game engine for the initial release.
- Use relative paths so the project works when hosted under a GitHub Pages repository path.
- Prefer procedural Canvas graphics over large image assets.
- If a test framework or build tool is introduced, document it and ensure the published output remains a static site.
- The game must remain playable if audio is unavailable or disabled.

---

## 3. Project structure

```text
STICKVERSE/
├── index.html
├── style.css
├── README.md
├── CHANGELOG.md
├── DEVELOPMENT_STATUS.md
├── LICENSE
├── src/
│   ├── main.js
│   ├── core/
│   │   ├── engine.js
│   │   ├── clock.js
│   │   ├── config.js
│   │   ├── state.js
│   │   └── eventBus.js
│   ├── rendering/
│   │   ├── renderer.js
│   │   ├── camera.js
│   │   ├── drawing.js
│   │   ├── animations.js
│   │   └── particles.js
│   ├── entities/
│   │   ├── stickman.js
│   │   ├── object.js
│   │   ├── world.js
│   │   └── characterFactory.js
│   ├── ai/
│   │   ├── decisionEngine.js
│   │   ├── personality.js
│   │   ├── needs.js
│   │   ├── memory.js
│   │   ├── relationships.js
│   │   └── behaviorStates.js
│   ├── physics/
│   │   ├── physicsEngine.js
│   │   ├── collision.js
│   │   └── movement.js
│   ├── systems/
│   │   ├── interactionSystem.js
│   │   ├── resourceSystem.js
│   │   ├── weatherSystem.js
│   │   ├── eventSystem.js
│   │   └── survivalSystem.js
│   ├── gameplay/
│   │   ├── sandboxMode.js
│   │   ├── survivalMode.js
│   │   ├── chaosMode.js
│   │   ├── challengeMode.js
│   │   ├── achievements.js
│   │   └── scoring.js
│   ├── interface/
│   │   ├── ui.js
│   │   ├── toolbar.js
│   │   ├── inspector.js
│   │   ├── statistics.js
│   │   ├── eventFeed.js
│   │   ├── mobileControls.js
│   │   └── menus.js
│   ├── storage/
│   │   ├── saveManager.js
│   │   └── serialization.js
│   └── utils/
│       ├── math.js
│       ├── random.js
│       ├── spatialGrid.js
│       └── helpers.js
├── tests/
│   ├── unit/
│   ├── integration/
│   └── performance/
└── assets/
    ├── sounds/
    └── icons/
```

The exact structure may be adjusted if the implementation has a clear reason. Keep modules cohesive and avoid circular dependencies or a single oversized JavaScript file.

---

## 4. Visual identity and interface

### 4.1 Design system

Use a restrained monochrome palette:

| Token | Suggested value | Use |
|---|---|---|
| Main background | `#F7F7F5` | Page background |
| Character | `#171717` | Stickman outlines |
| Surface | `#FFFFFF` | Panels |
| Border | `#E5E5E5` | Separators |
| Main text | `#202020` | Text |
| Positive | `#16A34A` | Helpful/positive events |
| Danger | `#DC2626` | Danger/conflict |
| Water/weather | `#2563EB` | Water and rain |
| Reward | `#EAB308` | Rewards/discovery |
| Special | `#9333EA` | Special events |

Use accent colors sparingly. Do not communicate essential information through color alone.

### 4.2 Character graphics

Draw stickmen using Canvas primitives:
- Circular head.
- Neck and torso.
- Two arms.
- Two legs.

Create procedural animation for:
- Idle.
- Walking.
- Running.
- Jumping.
- Falling.
- Sitting.
- Sleeping.
- Celebrating.
- Social interaction.
- Fighting.
- Injured state.

Use animation states and limb angles rather than requiring a separate sprite for each character.

### 4.3 Desktop layout

- **Top bar:** STICKVERSE logo, game mode, population, happiness, world time, settings.
- **Left toolbar:** Spawn, food, water, money, house, objects, weather, events.
- **Center:** Main simulation Canvas.
- **Right panel:** Event feed, selected-character inspector, relationships, statistics.
- **Bottom controls:** Play, pause, reset, speed, active tool.

Keep the simulation area visually dominant. Panels should be collapsible where useful.

### 4.4 Mobile layout

- Responsive, full-width simulation.
- Compact top statistics.
- Collapsible tool drawer.
- Touch-friendly bottom toolbar.
- Tap to select a character.
- Tap a tool then tap the world to place an object.
- Drag objects where supported.
- Pinch to zoom and pan the camera where practical.
- No functionality may depend on hover.

---

## 5. Character and population system

### 5.1 Population

- Default starting population: 10.
- Normal play range: 10–30.
- Configurable target maximum: 100.
- Prevent spawning above the configured limit.
- Each character has a unique ID.
- Support character selection, inspection, creation, and removal.

### 5.2 Character data model

Each character should include:

| Field | Description |
|---|---|
| `id` | Unique identifier |
| `name` | Display name |
| `position` | World coordinates |
| `velocity` | Movement velocity |
| `health` | Health value |
| `hunger` | Hunger need |
| `thirst` | Thirst need |
| `energy` | Energy level |
| `happiness` | Happiness level |
| `loneliness` | Social need |
| `fear` | Fear level |
| `personality` | Numerical personality traits |
| `currentAction` | Current goal/action |
| `relationships` | Relationship scores |
| `memories` | Bounded significant-event history |
| `inventory` | Held resources |
| `alive` | Whether character is alive |
| `animationState` | Current animation |

Use documented value ranges, normally 0–100 for needs and emotional attributes. Validate values when loading saves.

### 5.3 Personality traits

Generate individual numerical traits:
- Friendliness.
- Curiosity.
- Aggression.
- Generosity.
- Greed.
- Courage.
- Laziness.
- Sociability.

Personality should influence probabilities and decision scores, not force one fixed behaviour. Two characters with similar traits should still be capable of different decisions.

---

## 6. Autonomous AI

This is the core gameplay system.

### 6.1 Needs

Implement:
- Hunger.
- Thirst.
- Sleep.
- Social interaction.
- Safety.
- Entertainment.

Needs change gradually according to simulation time. Avoid abrupt or unrealistic changes.

### 6.2 Candidate actions

Characters may evaluate:
- Eat.
- Drink.
- Sleep.
- Explore.
- Socialize.
- Collect resources.
- Trade.
- Help another character.
- Avoid danger.
- Investigate an object.
- Rest.
- Defend resources.

### 6.3 Utility-based decisions

For each available action, calculate a score using:
- Current needs.
- Personality.
- Nearby resources and objects.
- Relationships.
- Memories.
- Environmental conditions.
- Action feasibility.
- Controlled randomness.

Choose a high-scoring feasible action. Document the scoring function and keep weights configurable.

Do not recalculate every character's full decision set on every rendered frame. Use decision intervals, cooldowns, and action interruption rules.

### 6.4 Behaviour states

Use explicit states such as:
- Idle.
- Exploring.
- SeekingFood.
- SeekingWater.
- Sleeping.
- Socializing.
- Collecting.
- Trading.
- Helping.
- Fleeing.
- Investigating.
- Defending.
- Dead.

Define valid transitions and conditions. Prevent characters from switching actions every frame or becoming trapped in endless loops.

### 6.5 AI constraints

- No external LLM/API calls.
- Use seeded randomness for reproducible scenarios.
- Keep the AI understandable and debuggable.
- Provide fallback behaviour when resources or targets are unavailable.
- Avoid impossible goals and unreachable target loops.

---

## 7. Memory and social relationships

### 7.1 Memory model

Store significant interactions, not every movement.

Example:

```js
{
  event: "shared_food",
  source: "STK001",
  target: "STK004",
  emotionalImpact: 15,
  simulationTime: 120
}
```

Memory should have a configurable capacity. Important events may persist longer than minor interactions. Apply gradual decay where appropriate.

### 7.2 Relationship model

Maintain relationship scores between character pairs.

Suggested states:
- Stranger.
- Acquaintance.
- Friend.
- Best Friend.
- Rival.
- Enemy.

Suggested initial effects:

| Interaction | Score change |
|---|---:|
| Share food | +15 |
| Help another | +20 |
| Friendly conversation | +5 |
| Protect someone | +25 |
| Steal resources | -20 |
| Attack | -35 |
| Betrayal | -30 |

These are balancing starting points, not immutable rules. Make values configurable and prevent scores from exceeding defined limits.

### 7.3 Emergent stories

Example:
1. Character A finds an apple.
2. Character B asks for food.
3. A shares the apple.
4. Their relationship improves.
5. Character C notices and becomes jealous.
6. An argument begins.
7. Another character intervenes.

The event feed must describe actual simulation events. Avoid inventing events that did not occur or repeating the same notification continuously.

---

## 8. Physics and movement

Implement a lightweight custom physics system:
- Gravity.
- Horizontal and vertical movement.
- Acceleration.
- Friction.
- Ground detection.
- Collision detection.
- Jumping.
- Falling.
- Object interaction.
- Basic push mechanics.
- World boundaries.

Requirements:
- Characters must not fall through the ground.
- Prevent permanent character overlap where practical.
- Avoid unstable collision resolution.
- Use spatial partitioning for nearby-character and object queries.
- Separate fixed-step simulation updates from rendering.
- Interpolate visuals between simulation steps where appropriate.

Advanced ragdoll physics is optional and must not delay the core release.

---

## 9. World objects and resources

Initial objects:

1. Apple — restores hunger.
2. Water container — restores thirst.
3. Bed — restores energy.
4. House — provides shelter.
5. Money — used for trading.
6. Tree — obstacle/environmental object.
7. Wooden box — can be investigated or moved.
8. Wall — blocks movement.
9. Platform — supports movement.
10. Bridge — allows crossing gaps.
11. Treasure chest — discovery/reward.
12. Decorative objects.

Every object should define:
- ID and type.
- Position and dimensions.
- Collision properties.
- Available interactions.
- Resource properties.
- Durability, if relevant.

Allow players to place, move, and remove supported objects. Characters must be able to detect and use nearby objects autonomously.

---

## 10. Weather and random events

### 10.1 Weather

Implement:
- Sunny.
- Rain.
- Storm.
- Wind.

Weather should affect character decisions and the environment. For example, rain can encourage shelter seeking, storms can increase fear, and wind can move lightweight objects.

### 10.2 Random events

Implement:
- Mystery gifts.
- Food shortages.
- Treasure discoveries.
- Unexpected visitors.
- Community celebrations.
- Resource drops.
- Environmental emergencies.
- Random challenges.

### 10.3 Chaos controls

Allow players to trigger:
- Low gravity.
- High gravity.
- Sudden rain.
- Resource drops.
- Mystery box.
- Temporary darkness.
- Resource redistribution.

Events should be reversible where appropriate and must not corrupt the simulation state.

---

## 11. Game modes

### Sandbox
Unlimited experimentation. Allow spawning, placing objects, changing weather, triggering events, managing population, and changing simulation speed.

### Survival
Keep the population alive with limited resources. Include resource collection, health, a survival timer, and end-of-round results.

### Chaos
Trigger random events periodically. Score based on survival, population, and achievements.

### Challenges
Provide predefined missions, such as:
- Make five strangers become friends.
- Keep ten characters alive for five minutes.
- Build a community.
- Prevent a resource shortage.
- Create a peaceful society.
- Survive a storm.

Use a data-driven challenge format so new missions can be added without rewriting the game engine.

---

## 12. Replayability and sharing

### 12.1 Procedural scenarios

Use a seeded random-number generator. Seeds should reproduce the same initial scenario and random sequence when the same simulation inputs are used.

Vary:
- Personalities.
- Initial positions.
- Resources.
- Weather.
- Initial relationships.
- Events.

Provide a replay-same-seed option and a new-random-world option.

### 12.2 Event feed

Examples:
- “Alex shared his last apple with Sam.”
- “Ravi became jealous of John's new house.”
- “Three characters are arguing over one box.”
- “Someone discovered a mysterious treasure.”

Generate these from real event data. Use cooldowns, prioritization, and sensible limits to avoid notification spam.

### 12.3 Shareable moments

Initial release:
- Capture a Canvas screenshot.
- Export a world summary.
- Export a scenario seed.
- Export/import a world as JSON.

Future upgrade:
- Record a short Canvas animation and export a GIF.
- Add a small STICKVERSE watermark.
- Let players share the resulting animation.

GIF recording is not required for the first playable release.

### 12.4 Achievements

Initial examples:
- First Friendship.
- Community Builder.
- Peacekeeper.
- Survivor.
- Explorer.
- Chaos Creator.
- Perfect Society.

Persist achievements locally.

---

## 13. Controls

### Desktop
- Mouse click to select.
- Drag and drop supported objects.
- Scroll to zoom.
- Space to pause/resume.
- R to reset, with confirmation where needed.
- 1x, 2x, and 4x simulation speed.
- Visible control guide.

### Mobile
- Tap to select.
- Select a tool, then tap the world to place.
- Drag to move supported objects.
- Pinch to zoom and pan where practical.
- Large touch targets.
- No hover-only actions.

Do not interfere unnecessarily with browser navigation or accessibility gestures.

---

## 14. Save and load

Use versioned LocalStorage saves.

Support:
- Autosave.
- Manual save.
- Load previous world.
- New world.
- Reset world.
- JSON export.
- JSON import.

Persist:
- World configuration.
- Character attributes.
- Relationships.
- Important memories.
- Objects.
- Weather.
- Simulation seed.
- Game mode.
- Achievements.

Requirements:
- Validate imported JSON.
- Handle corrupted saves without crashing.
- Handle missing or outdated save versions.
- Warn before overwriting a saved world.
- Do not persist transient rendering objects unnecessarily.
- Provide clear feedback when storage is unavailable or full.

---

## 15. Performance targets

Population targets:
- Default: 10.
- Normal: 10–30.
- Stress-test target: 100.

Performance objectives:
- Aim for 60 FPS on suitable desktop hardware; do not guarantee this on every device.
- Remain usable on average mobile hardware.
- Avoid unnecessary allocations.
- Limit AI decision frequency.
- Use spatial grids for nearby queries.
- Cull offscreen rendering where useful.
- Reduce particle effects when performance drops.
- Use object pooling for frequently created effects.
- Pause or throttle simulation when the tab is inactive.

Provide a development-only performance monitor showing FPS, population, and useful update timings.

---

## 16. Accessibility and responsive design

Implement:
- Keyboard accessibility.
- Visible focus states.
- Readable typography.
- Sufficient contrast.
- Reduced-motion support.
- Touch-friendly controls.
- Responsive layouts.
- Pause controls.
- Sound mute.
- Text descriptions for important events.

Do not communicate critical information using color alone.

---

## 17. Testing plan

### Unit tests
Test:
- Character generation.
- Personality generation.
- Need decay.
- Utility scoring.
- Relationship changes.
- Memory storage and limits.
- Object interactions.
- Physics calculations.
- Collision detection.
- Save serialization.
- Seed reproducibility.

### Integration tests
Verify:
1. Spawn ten characters.
2. Spawn thirty characters.
3. Attempt to exceed the configured population limit.
4. Drop food near hungry characters.
5. Verify food collection.
6. Verify hunger reduction.
7. Verify relationship changes after interactions.
8. Trigger weather and verify behaviour changes.
9. Save and reload a world.
10. Export and import world data.
11. Switch game modes.
12. Pause and resume.
13. Test mobile controls.
14. Run a 100-character stress test.

### Performance tests
At 10, 30, 50, and 100 characters, monitor:
- Frame rate.
- Update duration.
- Memory growth.
- Simulation stability.
- Decision-processing frequency.

Run longer simulations to identify memory leaks, stuck characters, and runaway event generation.

### Regression tests
Every new phase must preserve previously working features. Do not mark a feature complete solely because its code exists; verify its behaviour.

---

## 18. Development phases and acceptance criteria

### Phase 1 — Project setup
Deliver: HTML entry point, CSS, module structure, Canvas, configuration, and basic game loop.

Acceptance: Page opens, Canvas renders, no critical console errors.

### Phase 2 — Rendering and camera
Deliver: World renderer, camera movement, zoom, procedural drawing, and resize handling.

Acceptance: World renders correctly at desktop and mobile sizes.

### Phase 3 — Characters and animation
Deliver: Character factory, unique IDs, procedural animation, selection, spawn and removal.

Acceptance: Ten independently animated characters can be created and inspected.

### Phase 4 — Movement and physics
Deliver: Movement, gravity, collision, ground detection, boundaries, and jumping.

Acceptance: Characters move and collide without falling through the ground or becoming permanently stuck.

### Phase 5 — Needs and personality
Deliver: Need changes, personality generation, and character inspection.

Acceptance: Characters have different traits and changing needs.

### Phase 6 — Autonomous decisions
Deliver: Utility scoring, action states, cooldowns, target selection, and fallback behaviour.

Acceptance: Characters pursue feasible goals without direct player control.

### Phase 7 — Memory and relationships
Deliver: Bounded memory, relationship scores, social interactions, and event descriptions.

Acceptance: Interactions change relationships and influence later decisions.

### Phase 8 — Objects and resources
Deliver: Placeable objects, resource collection, inventory, and object interactions.

Acceptance: Characters recognize and use relevant objects.

### Phase 9 — Weather and events
Deliver: Weather, random events, and manual event controls.

Acceptance: Environmental changes influence the simulation and events are reversible where appropriate.

### Phase 10 — Game modes
Deliver: Sandbox, Survival, Chaos, Challenges, scoring, and achievements.

Acceptance: All four modes have functional objectives and results.

### Phase 11 — UI and mobile
Deliver: Responsive layout, toolbar, inspector, event feed, touch controls, and keyboard controls.

Acceptance: All advertised controls work on desktop and mobile.

### Phase 12 — Persistence and replayability
Deliver: Versioned saves, import/export, seed replay, and scenario generation.

Acceptance: A saved world can be restored and an exported world can be imported safely.

### Phase 13 — Audio and polish
Deliver: Optional generated sound effects, settings, transitions, feedback, and visual polish.

Acceptance: Sound can be muted and the game remains fully playable without it.

### Phase 14 — Testing and optimization
Deliver: Automated tests, manual QA, performance profile, and bug fixes.

Acceptance: Critical tests pass and known limitations are documented.

### Phase 15 — Deployment
Deliver: README, final static build, GitHub Pages configuration, and deployment verification.

Acceptance: Public GitHub Pages URL loads the game and all assets correctly.

---

## 19. Release checklist

- [ ] Website loads without a backend.
- [ ] Simulation starts successfully.
- [ ] Characters can be created and removed.
- [ ] Characters move independently.
- [ ] Characters have distinct personalities.
- [ ] Needs influence decisions.
- [ ] Characters interact with objects.
- [ ] Relationships change after interactions.
- [ ] Characters remember significant events.
- [ ] Random events work.
- [ ] Physics and collisions work.
- [ ] Four game modes are playable.
- [ ] Pause, resume, reset, and speed controls work.
- [ ] Worlds can be saved and restored.
- [ ] JSON import/export works.
- [ ] Mobile controls work.
- [ ] 100-character stress test has been performed.
- [ ] No critical console errors remain.
- [ ] README includes local setup and deployment instructions.
- [ ] GitHub Pages deployment is verified.

---

## 20. Future roadmap

Do not delay the first release for these features.

### Version 1.1
- GIF recording.
- More emotions and animations.
- More environmental objects.
- Additional challenges.

### Version 1.2
- Deeper personality combinations.
- Community building.
- Economy and trading.
- Improved social memory.

### Version 1.3
- Scenario sharing.
- Custom world templates.
- Community challenge seeds.

### Version 2.0
- Advanced physics.
- Larger optimized populations.
- Optional online leaderboards through an external service.
- User-created scenarios.

---

## 21. Final product definition

STICKVERSE is a free, lightweight, browser-based autonomous stickman universe where players create situations and watch an unpredictable miniature society develop its own stories.

Prioritize, in order:

1. Fun.
2. Autonomous behaviour.
3. Unexpected stories.
4. Responsiveness.
5. Performance.
6. Visual polish.
7. Replayability.

The first minute should be immediately understandable and entertaining. Spawn characters with different personalities, place a resource and a mystery object, and let the player watch the consequences.

**Do not sacrifice working gameplay for visual appearance.**
