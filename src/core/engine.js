import { CONFIG } from './config.js';
import { Clock } from './clock.js';
import { createInitialState } from './state.js';
import { Camera } from '../rendering/camera.js';
import { Renderer } from '../rendering/renderer.js';
import { CharacterFactory } from '../entities/characterFactory.js';
import { PhysicsEngine } from '../physics/physicsEngine.js';
import { updateNeeds } from '../ai/needs.js';
import { updateEmotion } from '../ai/emotions.js';
import { DecisionEngine } from '../ai/decisionEngine.js';
import { InteractionSystem } from '../systems/interactionSystem.js';
import { ResourceSystem } from '../systems/resourceSystem.js';
import { WeatherSystem } from '../systems/weatherSystem.js';
import { EventSystem } from '../systems/eventSystem.js';
import { EconomySystem } from '../systems/economySystem.js';
import { SocietySystem } from '../systems/societySystem.js';
import { CrimeSystem } from '../systems/crimeSystem.js';
import { ConspiracySystem } from '../systems/conspiracySystem.js';
import { WorldObject } from '../entities/object.js';
import { ScoringSystem } from '../gameplay/scoring.js';
import { AchievementTracker } from '../gameplay/achievements.js';
import { sandboxMode } from '../gameplay/sandboxMode.js';
import { survivalMode } from '../gameplay/survivalMode.js';
import { chaosMode } from '../gameplay/chaosMode.js';
import { challengeMode } from '../gameplay/challengeMode.js';

const MODES = {
  Sandbox: sandboxMode,
  Survival: survivalMode,
  Chaos: chaosMode,
  Challenges: challengeMode,
};

/**
 * Core game loop orchestrating fixed-timestep updates and Canvas rendering.
 */
export class Engine {
  constructor({ canvas, eventBus, onStatsUpdate }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.eventBus = eventBus;
    this.onStatsUpdate = onStatsUpdate;
    this.clock = new Clock(CONFIG.fixedTimeStep, CONFIG.maxFrameDelta);
    this.state = createInitialState();
    this.camera = new Camera();
    this.renderer = new Renderer(this.camera);
    this.characterFactory = new CharacterFactory();
    this.physics = new PhysicsEngine();
    this.decisionEngine = new DecisionEngine();
    this.interactionSystem = new InteractionSystem(this.eventBus);
    this.resourceSystem = new ResourceSystem(this.eventBus);
    this.weatherSystem = new WeatherSystem(this.eventBus);
    this.eventSystem = new EventSystem(this.eventBus);
    this.economySystem = new EconomySystem(this.eventBus);
    this.societySystem = new SocietySystem();
    this.crimeSystem = new CrimeSystem(this.eventBus);
    this.conspiracySystem = new ConspiracySystem(this.eventBus);
    this.scoring = new ScoringSystem();
    this.achievements = new AchievementTracker();
    this._rafId = null;
    this._running = false;
  }

  seedStarterWorld() {
    this.spawnBatch(6);
    this.placeObject('food', -120);
    this.placeObject('food', 140);
    this.placeObject('sword', 0);
  }

  start() {
    if (this._running) return;
    this._running = true;
    this.resizeCanvas();
    const loop = (timestamp) => {
      if (!this._running) return;
      this.clock.tick(timestamp, this.state.isPaused, (dt) => this.update(dt));
      this.state.fps = this.clock.fps;
      this.render();
      if (this.onStatsUpdate) {
        this.onStatsUpdate(this.state);
      }
      this._rafId = window.requestAnimationFrame(loop);
    };
    this._rafId = window.requestAnimationFrame(loop);
  }

  stop() {
    this._running = false;
    if (this._rafId !== null) {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  togglePause() {
    this.state.isPaused = !this.state.isPaused;
    this.eventBus.emit('sim:pauseChanged', { isPaused: this.state.isPaused });
  }

  reset() {
    this.clock.reset();
    this.characterFactory.reset();
    const wasPaused = this.state.isPaused;
    this.state = createInitialState();
    this.state.isPaused = wasPaused;
    this.eventBus.emit('sim:reset');
  }

  getGroundY() {
    return Math.floor(CONFIG.worldHeight * (CONFIG.groundRatio - 0.5));
  }

  spawnCharacter(x) {
    if (this.state.characters.length >= CONFIG.maxPopulation) return null;
    const spawnX =
      typeof x === 'number'
        ? x
        : Math.round((Math.random() - 0.5) * (CONFIG.worldWidth * 0.6));
    const char = this.characterFactory.create({ x: spawnX, y: this.getGroundY() });
    this.state.characters.push(char);
    this.state.population = this.state.characters.length;
    this.eventBus.emit('character:spawned', char);
    return char;
  }

  spawnBatch(count = 10) {
    const created = [];
    for (let i = 0; i < count; i++) {
      const char = this.spawnCharacter();
      if (!char) break;
      created.push(char);
    }
    return created;
  }

  removeSelectedCharacter() {
    if (!this.state.selectedCharacterId) return false;
    const idx = this.state.characters.findIndex(
      (c) => c.id === this.state.selectedCharacterId
    );
    if (idx === -1) return false;
    const [removed] = this.state.characters.splice(idx, 1);
    this.state.selectedCharacterId = null;
    this.state.population = this.state.characters.length;
    this.eventBus.emit('character:removed', removed);
    return true;
  }

  selectCharacterAt(worldX, worldY) {
    for (let i = this.state.characters.length - 1; i >= 0; i--) {
      const c = this.state.characters[i];
      if (
        Math.abs(worldX - c.x) <= 18 &&
        worldY >= c.y - c.height - 6 &&
        worldY <= c.y + 8
      ) {
        this.state.selectedCharacterId = c.id;
        this.eventBus.emit('character:selected', c);
        return c;
      }
    }
    this.state.selectedCharacterId = null;
    this.eventBus.emit('character:selected', null);
    return null;
  }

  setMode(modeName) {
    if (!MODES[modeName]) return;
    this.state.mode = modeName;
    this.eventBus.emit('mode:changed', { mode: modeName });
  }

  restoreWorld(world) {
    this.state.mode = world.mode;
    this.state.weather = world.weather;
    this.weatherSystem.current = world.weather;
    this.state.simTimeSeconds = world.simTimeSeconds;
    this.state.characters = world.characters;
    this.state.objects = world.objects;
    this.state.population = world.characters.length;
    this.state.selectedCharacterId = null;
    this.eventBus.emit('world:event', { text: 'World restored.', type: 'positive' });
  }

  getModeInfo() {
    const mode = MODES[this.state.mode] || sandboxMode;
    const scoreData = this.scoring.compute(this.state);
    return {
      objective: mode.objective,
      result: mode.getResult(this.state, scoreData),
      ...scoreData,
      achievements: this.achievements.unlocked.size,
    };
  }

  setWeather(type) {
    this.weatherSystem.setWeather(type, this.state.characters);
    this.state.weather = this.weatherSystem.current;
  }

  triggerEvent(type) {
    this.eventSystem.trigger(type, this);
  }

  placeObject(type, x) {
    const obj = new WorldObject({ type, x, y: this.getGroundY() });
    this.state.objects.push(obj);
    this.eventBus.emit('object:placed', obj);
    return obj;
  }

  getSelectedCharacter() {
    if (!this.state.selectedCharacterId) return null;
    return (
      this.state.characters.find((c) => c.id === this.state.selectedCharacterId) ||
      null
    );
  }

  togglePossessSelected() {
    if (this.state.possessedCharacterId) {
      this.state.possessedCharacterId = null;
      return false;
    }
    const sel = this.getSelectedCharacter();
    if (!sel) return false;
    this.state.possessedCharacterId = sel.id;
    return true;
  }

  possessedSteal() {
    const thief = this.state.characters.find((c) => c.id === this.state.possessedCharacterId);
    if (!thief) return false;
    const victim = this.state.characters.find(
      (c) => c.id !== thief.id && Math.abs(c.x - thief.x) <= 40
    );
    if (!victim) return false;
    if ((victim.inventory?.coins || 0) > 0) {
      victim.inventory.coins -= 1;
      thief.inventory.coins += 1;
    }
    this.crimeSystem.reportTheft(thief, victim, this.state.characters, this.state.simTimeSeconds);
    return true;
  }

  resizeCanvas() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, parent.clientWidth);
    const height = Math.max(1, parent.clientHeight);
    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  update(dt) {
    this.state.simTimeSeconds += dt;
    this.state.tickCount += 1;
    this.decisionEngine.update(this.state.characters, dt, this.state.objects, this.state.weather);
    this.physics.update(this.state.characters, dt, this.getGroundY());
    this.interactionSystem.update(this.state.characters, dt, this.state.simTimeSeconds);
    this.state.population = this.state.characters.length;
    this.resourceSystem.update(this.state.characters, this.state.objects, this.state.simTimeSeconds, dt);
    this.economySystem.update(this.state.characters, this.state.objects, dt, this.state.simTimeSeconds);
    this.societySystem.update(this.state.characters, dt);
    this.crimeSystem.update(this.state.characters, dt, this.state.simTimeSeconds);
    this.conspiracySystem.update(this, dt, this.state.simTimeSeconds);
    this.state.gini = this.societySystem.gini;
    this.weatherSystem.update(this.state.characters, dt);
    this.eventSystem.update(dt, this);
    const activeMode = MODES[this.state.mode] || sandboxMode;
    activeMode.update(this, dt);
    const scoreData = this.scoring.compute(this.state);
    this.achievements.update(this.state, scoreData, this.eventBus);
    for (const char of this.state.characters) {
      updateNeeds(char.needs, char.personality, dt);
      updateEmotion(char, dt, this.state.weather);
      char.updateAnimation(dt);
    }
  }

  render() {
    this.renderer.render(
      this.ctx,
      this.canvas.clientWidth,
      this.canvas.clientHeight,
      this.state
    );
  }
}
