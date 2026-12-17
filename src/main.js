import { Engine } from './core/engine.js';
import { EventBus } from './core/eventBus.js';
import { EventFeed } from './interface/eventFeed.js';
import { SaveManager } from './storage/saveManager.js';
import { deserializeWorld, serializeWorld } from './storage/serialization.js';
import { SoundManager } from './utils/audio.js';

function formatSimTime(totalSeconds) {
  const secs = Math.floor(totalSeconds);
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function bootstrap() {
  const canvas = document.getElementById('world-canvas');
  const modeSelect = document.getElementById('mode-select');
  const statPop = document.getElementById('stat-pop');
  const statScore = document.getElementById('stat-score');
  const statTime = document.getElementById('stat-time');
  const statFps = document.getElementById('stat-fps');
  const btnPlayPause = document.getElementById('btn-play-pause');
  const btnReset = document.getElementById('btn-reset');
  const btnResetView = document.getElementById('btn-reset-view');
  const btnWorldMenu = document.getElementById('btn-world-menu');
  const worldMenu = document.getElementById('world-menu');
  const modeBanner = document.getElementById('mode-banner');
  const btnSave = document.getElementById('btn-save');
  const btnLoad = document.getElementById('btn-load');
  const btnExport = document.getElementById('btn-export');
  const btnImport = document.getElementById('btn-import');
  const btnMute = document.getElementById('btn-mute');
  const importFile = document.getElementById('import-file');
  const btnSpawnOne = document.getElementById('btn-spawn-one');
  const btnSpawnTen = document.getElementById('btn-spawn-ten');
  const btnRemoveSelected = document.getElementById('btn-remove-selected');
  const btnPossess = document.getElementById('btn-possess');
  const btnMobileTools = document.getElementById('btn-mobile-tools');
  const btnMobileInspector = document.getElementById('btn-mobile-inspector');
  const leftToolbar = document.querySelector('.left-toolbar');
  const rightPanel = document.querySelector('.right-panel');
  const inspectorBody = document.getElementById('inspector-body');
  const eventFeedEl = document.getElementById('event-feed');
  const simStatus = document.getElementById('sim-status');

  if (!canvas) {
    throw new Error('Missing #world-canvas element');
  }

  const eventBus = new EventBus();
  new EventFeed(eventFeedEl, eventBus);
  const sound = new SoundManager();
  eventBus.on('character:spawned', () => sound.playEvent('spawn'));
  eventBus.on('world:event', (ev) => {
    sound.playEvent(ev?.type);
    if (ev?.text) engine.state.latestNews = ev.text;
  });
  const engine = new Engine({
    canvas,
    eventBus,
    onStatsUpdate(state) {
      if (statPop) statPop.textContent = String(state.population);
      if (statScore) statScore.textContent = String(engine.getModeInfo().score);
      if (statTime) statTime.textContent = formatSimTime(state.simTimeSeconds);
      if (statFps) statFps.textContent = state.fps > 0 ? String(state.fps) : '--';
      if (modeBanner && state.tickCount % 15 === 0) {
        const info = engine.getModeInfo();
        modeBanner.textContent = `${state.mode}: ${info.objective} (${info.result})`;
      }
      if (state.selectedCharacterId && state.tickCount % 15 === 0) {
        renderInspector(engine.getSelectedCharacter());
      }
    },
  });

  modeSelect?.addEventListener('change', (e) => {
    engine.setMode(e.target.value);
  });

  btnPlayPause?.addEventListener('click', () => {
    engine.togglePause();
    const paused = engine.state.isPaused;
    btnPlayPause.textContent = paused ? 'Play' : 'Pause';
    if (simStatus) simStatus.textContent = paused ? 'Paused' : 'Running';
  });

  btnReset?.addEventListener('click', () => {
    engine.reset();
  });

  btnResetView?.addEventListener('click', () => {
    engine.camera.reset();
  });

  const saveManager = new SaveManager();
  btnSave?.addEventListener('click', () => {
    const res = saveManager.save(engine.state);
    eventBus.emit('world:event', {
      text: res.ok ? 'World saved locally.' : `Save failed: ${res.error}`,
      type: res.ok ? 'positive' : 'danger',
    });
  });

  btnLoad?.addEventListener('click', () => {
    const res = saveManager.load();
    if (res.ok) {
      engine.restoreWorld(res.world);
      if (modeSelect) modeSelect.value = res.world.mode;
    } else {
      eventBus.emit('world:event', { text: `Load failed: ${res.error}`, type: 'danger' });
    }
  });

  btnExport?.addEventListener('click', () => {
    const blob = new Blob([serializeWorld(engine.state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stickverse-world.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  btnImport?.addEventListener('click', () => importFile?.click());
  importFile?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = deserializeWorld(text);
    if (res.ok) {
      engine.restoreWorld(res.world);
      if (modeSelect) modeSelect.value = res.world.mode;
    } else {
      eventBus.emit('world:event', { text: `Import failed: ${res.error}`, type: 'danger' });
    }
    importFile.value = '';
  });

  function renderInspector(char) {
    if (!inspectorBody) return;
    if (!char) {
      inspectorBody.className = 'panel-placeholder';
      inspectorBody.textContent = 'Click a stickman to inspect.';
      return;
    }
    const recentMem = char.memory ? char.memory.getRecent(2) : [];
    const memHtml = recentMem.length
      ? recentMem.map((m) => `<div style="font-size:11px;color:#666">• ${m.text}</div>`).join('')
      : '<div style="font-size:11px;color:#666">No memories yet.</div>';
    const app = char.appearance || {};
    inspectorBody.className = 'inspector-card';
    inspectorBody.innerHTML = `
      <div><strong>Name:</strong> ${char.name} ${char.isCriminal ? '<span style="color:#DC2626">(WANTED)</span>' : ''}</div>
      <div><strong>ID:</strong> ${char.id}</div>
      <div><strong>Trait:</strong> ${char.personality.traitLabel} | <strong>Mood:</strong> ${char.emotionState?.current || 'happy'}</div>
      <div><strong>Tier:</strong> ${char.tier || 'Citizen'} | <strong>Resentment:</strong> ${char.resentment || 0}%</div>
      <div><strong>HP:</strong> ${Math.round(char.hp)}/${char.maxHp} | <strong>Weapon:</strong> ${char.weapon || 'None'}</div>
      <div><strong>Coins:</strong> ${char.inventory?.coins || 0} | <strong>House:</strong> ${char.insideHouseId || 'Outside'} | <strong>Partner:</strong> ${char.partnerId || 'None'}</div>
      <div><strong>Style:</strong> Hat:${app.hat || 'none'}, Hair:${app.hair || 'none'}, Shirt:${app.shirt || 'none'}${app.glasses ? ', Glasses' : ''}${app.mustache ? ', Mustache' : ''}</div>
      <div><strong>Goal:</strong> ${char.behaviorState}</div>
      <div><strong>State:</strong> ${char.animState}</div>
      <div><strong>Pos:</strong> (${Math.round(char.x)}, ${Math.round(char.y)})</div>
      <div><strong>Hunger:</strong> ${Math.round(char.needs.hunger)}%</div>
      <div><strong>Thirst:</strong> ${Math.round(char.needs.thirst)}%</div>
      <div><strong>Energy:</strong> ${Math.round(char.needs.energy)}%</div>
      <div><strong>Social:</strong> ${Math.round(char.needs.social)}%</div>
      <div><strong>Fun:</strong> ${Math.round(char.needs.fun)}%</div>
      <div><strong>Recent Memories:</strong>${memHtml}</div>
    `;
  }

  eventBus.on('character:selected', renderInspector);
  eventBus.on('character:removed', () => renderInspector(null));
  eventBus.on('sim:reset', () => renderInspector(null));

  btnSpawnOne?.addEventListener('click', () => {
    engine.spawnCharacter();
  });

  btnSpawnTen?.addEventListener('click', () => {
    engine.spawnBatch(10);
  });

  btnRemoveSelected?.addEventListener('click', () => {
    engine.removeSelectedCharacter();
  });

  btnPossess?.addEventListener('click', () => {
    const active = engine.togglePossessSelected();
    btnPossess.textContent = active ? 'Release Possess' : 'Possess Selected';
  });

  const toolButtons = document.querySelectorAll('.tool-btn');
  toolButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.state.activeTool = btn.dataset.tool || 'select';
      toolButtons.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  btnWorldMenu?.addEventListener('click', () => {
    if (worldMenu) worldMenu.hidden = !worldMenu.hidden;
  });

  document.querySelectorAll('.weather-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.setWeather(btn.dataset.weather || 'clear');
    });
  });

  document.querySelectorAll('.event-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      engine.triggerEvent(btn.dataset.event);
    });
  });

  // Pointer pan, click-to-select, and wheel zoom
  let isPanning = false;
  let downX = 0;
  let downY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    isPanning = true;
    downX = e.clientX;
    downY = e.clientY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isPanning) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    engine.camera.pan(dx, dy);
  });

  const endPan = (e) => {
    if (!isPanning) return;
    isPanning = false;
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moved < 5) {
      const rect = canvas.getBoundingClientRect();
      const worldPt = engine.camera.screenToWorld(
        e.clientX - rect.left,
        e.clientY - rect.top,
        canvas.clientWidth,
        canvas.clientHeight
      );
      if (engine.state.activeTool === 'select') {
        engine.selectCharacterAt(worldPt.x, worldPt.y);
      } else {
        engine.placeObject(engine.state.activeTool, worldPt.x);
      }
    }
  };
  canvas.addEventListener('pointerup', endPan);
  canvas.addEventListener('pointercancel', endPan);

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      engine.camera.zoomBy(
        factor,
        e.clientX - rect.left,
        e.clientY - rect.top,
        canvas.clientWidth,
        canvas.clientHeight
      );
    },
    { passive: false }
  );

  btnMute?.addEventListener('click', () => {
    const muted = sound.toggleMute();
    btnMute.textContent = muted ? 'Unmute' : 'Mute';
  });

  btnMobileTools?.addEventListener('click', () => {
    rightPanel?.classList.remove('open');
    leftToolbar?.classList.toggle('open');
  });

  btnMobileInspector?.addEventListener('click', () => {
    leftToolbar?.classList.remove('open');
    rightPanel?.classList.toggle('open');
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.code === 'Space') {
      e.preventDefault();
      btnPlayPause?.click();
    } else if (e.key === 'r' || e.key === 'R') {
      engine.camera.reset();
    } else if (e.key === '=' || e.key === '+') {
      engine.camera.zoomBy(1.15, canvas.clientWidth / 2, canvas.clientHeight / 2, canvas.clientWidth, canvas.clientHeight);
    } else if (e.key === '-') {
      engine.camera.zoomBy(0.87, canvas.clientWidth / 2, canvas.clientHeight / 2, canvas.clientWidth, canvas.clientHeight);
    } else if (e.key === 'e' || e.key === 'E') {
      engine.possessedSteal();
    } else if (engine.state.possessedCharacterId) {
      const p = engine.state.characters.find((c) => c.id === engine.state.possessedCharacterId);
      if (p) {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          p.vx = -120;
          p.facing = -1;
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          p.vx = 120;
          p.facing = 1;
        } else if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && p.isGrounded) {
          p.vy = -320;
          p.isGrounded = false;
        }
      }
    }
  });

  window.addEventListener('resize', () => engine.resizeCanvas());
  window.addEventListener('orientationchange', () => {
    setTimeout(() => engine.resizeCanvas(), 100);
  });
  engine.seedStarterWorld();
  engine.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
