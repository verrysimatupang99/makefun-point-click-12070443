import { contentCounts, hotspotsFor, SCENES } from './content/scenes.js';
import { itemDisplayName } from './content/items.js';
import { drawHotspotHalo, roundRectPath } from './render/paint.js';
import { drawPerson } from './render/people.js';
import { drawAtmosphere, drawScene } from './render/scenes.js';
import { KostAudio } from './systems/audio.js';
import { chooseDialogue, closeDialogue } from './systems/dialogue.js';
import { interactHotspot, useItemOnHotspot } from './systems/interactions.js';
import { GameUi } from './ui/hud.js';
import {
  clamp,
  clearSave,
  freshState,
  hasSave,
  loadGame,
  normalizeState,
  noteSceneVisit,
  saveGame,
  say,
} from './state.js';

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;
const WALK_SPEED = 315;

const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');

const elements = {
  sceneTitle: document.querySelector('#scene-title'),
  sceneSubtitle: document.querySelector('#scene-subtitle'),
  objectiveChain: document.querySelector('#objective-chain'),
  objectiveText: document.querySelector('#objective-text'),
  contentMeter: document.querySelector('#content-meter'),
  startCounts: document.querySelector('#start-counts'),
  inventory: document.querySelector('#inventory'),
  dialogue: document.querySelector('#dialogue'),
  dialoguePortrait: document.querySelector('#dialogue-portrait'),
  dialogueName: document.querySelector('#dialogue-name'),
  dialogueLine: document.querySelector('#dialogue-line'),
  dialogueChoices: document.querySelector('#dialogue-choices'),
  notebook: document.querySelector('#notebook'),
  notebookStats: document.querySelector('#notebook-stats'),
  notebookChains: document.querySelector('#notebook-chains'),
  notebookClues: document.querySelector('#notebook-clues'),
  notebookButton: document.querySelector('#notebook-button'),
  notebookClose: document.querySelector('#notebook-close'),
  soundButton: document.querySelector('#sound-button'),
  restartButton: document.querySelector('#restart-button'),
  hotspotCaption: document.querySelector('#hotspot-caption'),
  toast: document.querySelector('#toast'),
  cursorLabel: document.querySelector('#cursor-label'),
  startScreen: document.querySelector('#start-screen'),
  newGame: document.querySelector('#new-game'),
  continueGame: document.querySelector('#continue-game'),
  ending: document.querySelector('#ending'),
  endingCopy: document.querySelector('#ending-copy'),
  endingStats: document.querySelector('#ending-stats'),
  playAgain: document.querySelector('#play-again'),
  linger: document.querySelector('#linger'),
};

let state = freshState();
let hoverHotspot = null;
let mouse = { x: 0, y: 0, cssX: 0, cssY: 0, inside: false };
let lastFrame = performance.now();
let sceneFade = 0;
const particles = [];
const ripples = [];
const audio = new KostAudio();

const entryPositions = {
  porch: { default: 225, frontDoor: 640, porchDoor: 640, kitchenArch: 95 },
  kitchen: { default: 180, kitchenArch: 100, frontArch: 100, rearDoor: 1148, backDoor: 1148, stairsUp: 275, stairsDown: 275 },
  corridor: { default: 175, stairsUp: 165, stairsDown: 165, frontDoor: 620, door13: 650, roomDoor: 650, roofDoor: 1118, stairwell: 1118 },
  room13: { default: 180, door13: 180 },
  alley: { default: 170, rearDoor: 445, backDoor: 445 },
  rooftop: { default: 190, roofDoor: 430, stairwell: 430 },
};

function logicalPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (LOGICAL_WIDTH / rect.width),
    y: (event.clientY - rect.top) * (LOGICAL_HEIGHT / rect.height),
    cssX: event.clientX - rect.left,
    cssY: event.clientY - rect.top,
  };
}

function hotspotList() {
  return hotspotsFor(state.scene, state);
}

function hitTest(x, y) {
  const list = hotspotList();
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const hotspot = list[i];
    if (x >= hotspot.x && x <= hotspot.x + hotspot.w && y >= hotspot.y && y <= hotspot.y + hotspot.h) return hotspot;
  }
  return null;
}

function hotspotById(id) {
  return hotspotList().find((hotspot) => hotspot.id === id) ?? null;
}

function effect(type, x, y, color = '#ffd67b') {
  const count = type === 'ending' ? 90 : type === 'power' ? 55 : 28;
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = type === 'wrong' ? 45 + Math.random() * 75 : 70 + Math.random() * 150;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (type === 'take' ? 65 : 25),
      life: 0.55 + Math.random() * 0.65,
      age: 0,
      size: type === 'ending' ? 2.3 : 1.5 + Math.random() * 2.2,
      color,
      gravity: type === 'power' || type === 'ending' ? 30 : 95,
    });
  }
}

function ripple(x, y, color = '#ffd67b') {
  ripples.push({ x, y, age: 0, life: 0.45, color });
}

const hooks = {
  changeScene,
  effect,
  sound: (name) => audio.play(name),
  toast: (text, tone) => ui.showToast(text, tone),
  completeEnding(copy) {
    state.endingCopy = copy;
    say(state, 'The lantern rises. Across the wet roofs, another light answers.', 'chain');
  },
};

function selectInventoryItem(itemId) {
  if (!state.inventory.includes(itemId)) return;
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  if (state.selectedItem) say(state, `${itemDisplayName(itemId)} selected. Choose what it belongs with.`, 'clue');
  else say(state, `${itemDisplayName(itemId)} lowered.`, 'clue');
  audio.play('click');
  saveGame(state);
}

function queueHotspotAction(hotspot) {
  const itemId = state.selectedItem;
  state.player.pendingAction = { hotspotId: hotspot.id, itemId };
  state.player.targetX = clamp(hotspot.walkX ?? hotspot.x + hotspot.w / 2, 42, 1238);
  state.player.facing = state.player.targetX >= state.player.x ? 1 : -1;
  state.player.walking = true;
  const verb = itemId
    ? `Use ${itemDisplayName(itemId)} on ${hotspot.label}`
    : hotspot.kind === 'exit'
      ? `Go to ${hotspot.label}`
      : hotspot.kind === 'character'
        ? `Talk to ${hotspot.label}`
        : `Look at ${hotspot.label}`;
  say(state, `${verb}…`, itemId ? 'chain' : 'clue');
  ripple(hotspot.x + hotspot.w / 2, hotspot.y + hotspot.h / 2, itemId ? '#9ce5c5' : '#ffd67b');
}

function performPendingAction() {
  const pending = state.player.pendingAction;
  if (!pending) return;
  state.player.pendingAction = null;
  const hotspot = hotspotById(pending.hotspotId);
  if (!hotspot) {
    say(state, 'That part of the house shifted out of reach.', 'warning');
    return;
  }
  if (pending.itemId) useItemOnHotspot(state, pending.itemId, hotspot, hooks);
  else interactHotspot(state, hotspot, hooks);
  saveGame(state);
}

function activateHotspot(hotspot) {
  if (!hotspot) return;
  audio.ensure();
  queueHotspotAction(hotspot);
  if (Math.abs(state.player.x - state.player.targetX) < 20) performPendingAction();
}

function walkTo(x) {
  state.player.pendingAction = null;
  state.player.targetX = clamp(x, 42, 1238);
  state.player.facing = state.player.targetX >= state.player.x ? 1 : -1;
  state.player.walking = true;
  say(state, state.selectedItem ? `${itemDisplayName(state.selectedItem)} stays ready.` : 'Laras crosses through the wet light.', 'clue');
}

function changeScene(target, via = 'default') {
  if (!SCENES[target]) return;
  closeDialogue(state);
  state.previousScene = state.scene;
  state.scene = target;
  const positions = entryPositions[target] ?? {};
  const x = positions[via] ?? positions.default ?? SCENES[target].entryX;
  state.player.x = x;
  state.player.targetX = x;
  state.player.pendingAction = null;
  state.player.walking = false;
  state.player.facing = x < LOGICAL_WIDTH / 2 ? 1 : -1;
  hoverHotspot = null;
  sceneFade = 1;
  noteSceneVisit(state, target);
  audio.play('click');
  say(state, `${SCENES[target].title}. ${SCENES[target].subtitle}.`, 'clue');
  saveGame(state);
}

function beginNewGame() {
  clearSave();
  state = freshState();
  state.started = true;
  state.stats.startedAt = Date.now();
  audio.ensure();
  audio.play('chain');
  say(state, 'Rain on the tiles. Ibu Tien is waiting, and Room 13 is quiet in the wrong way.', 'clue');
  ui.showToast('The night begins — chain 1 of 4', 'chain');
  saveGame(state);
}

function continueGame() {
  const loaded = loadGame();
  state = loaded ?? freshState();
  normalizeState(state);
  state.started = true;
  state.stats.startedAt = state.stats.startedAt || Date.now();
  audio.ensure();
  audio.play('click');
  ui.showToast('Notebook and inventory restored', 'clue');
}

function restartGame() {
  clearSave();
  state = freshState();
  state.started = true;
  state.stats.startedAt = Date.now();
  sceneFade = 1;
  particles.length = 0;
  ripples.length = 0;
  audio.play('chain');
  say(state, 'The night restarts. Rain returns to the first drop.', 'clue');
  ui.showToast('Restarted', 'chain');
  ui.endingVisible = false;
  elements.ending.hidden = true;
  saveGame(state);
}

function toggleSound() {
  state.sound = !state.sound;
  audio.setEnabled(state.sound);
  if (state.sound) audio.ensure();
  saveGame(state);
}

const ui = new GameUi(elements, {
  newGame: beginNewGame,
  continueGame,
  restart: restartGame,
  toggleSound,
  selectItem: selectInventoryItem,
  chooseDialogue: (index) => {
    chooseDialogue(state, index, hooks);
    saveGame(state);
  },
});

canvas.addEventListener('mousemove', (event) => {
  const point = logicalPoint(event);
  mouse = { ...point, inside: true };
  hoverHotspot = hitTest(point.x, point.y);
  updateCursorFeedback();
});

canvas.addEventListener('mouseleave', () => {
  mouse.inside = false;
  hoverHotspot = null;
  updateCursorFeedback();
});

canvas.addEventListener('mousedown', (event) => {
  if (event.button !== 0 || !state.started) return;
  const point = logicalPoint(event);
  closeDialogue(state);
  const hotspot = hitTest(point.x, point.y);
  if (hotspot) activateHotspot(hotspot);
  else {
    ripple(point.x, point.y, '#8bd2b4');
    walkTo(point.x);
  }
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  if (state.selectedItem) {
    say(state, `${itemDisplayName(state.selectedItem)} lowered.`, 'clue');
    state.selectedItem = null;
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'h' || event.key === 'H' || event.key === 'Tab') {
    state.revealHotspots = true;
    event.preventDefault();
  }
  if (event.key === 'j' || event.key === 'J') ui.toggleNotebook();
  if (event.key === 'Escape') {
    if (state.dialogue) closeDialogue(state);
    else if (state.selectedItem) state.selectedItem = null;
    else if (ui.notebookOpen) ui.toggleNotebook(false);
  }
  const slot = Number.parseInt(event.key, 10);
  if (slot >= 1 && slot <= 9 && state.inventory[slot - 1]) selectInventoryItem(state.inventory[slot - 1]);
});

window.addEventListener('keyup', (event) => {
  if (event.key === 'h' || event.key === 'H' || event.key === 'Tab') state.revealHotspots = false;
});

function updateCursorFeedback() {
  canvas.classList.toggle('can-use', Boolean(hoverHotspot && hoverHotspot.kind === 'object'));
  canvas.classList.toggle('can-talk', Boolean(hoverHotspot && hoverHotspot.kind === 'character'));
  canvas.classList.toggle('can-exit', Boolean(hoverHotspot && hoverHotspot.kind === 'exit'));
  const label = elements.cursorLabel;
  if (!hoverHotspot || !mouse.inside) {
    label.className = '';
    return;
  }
  const selected = state.selectedItem;
  label.textContent = selected
    ? `Use ${itemDisplayName(selected)} on ${hoverHotspot.label}`
    : hoverHotspot.kind === 'exit'
      ? `Go to ${hoverHotspot.label}`
      : hoverHotspot.kind === 'character'
        ? `Talk to ${hoverHotspot.label}`
        : `Look at ${hoverHotspot.label}`;
  label.style.left = `${mouse.cssX}px`;
  label.style.top = `${mouse.cssY}px`;
  label.className = `visible${selected ? ' item-use' : ''}`;
}

function updatePlayer(delta) {
  const player = state.player;
  const distance = player.targetX - player.x;
  if (Math.abs(distance) > 2) {
    player.walking = true;
    player.facing = distance > 0 ? 1 : -1;
    const step = Math.sign(distance) * Math.min(Math.abs(distance), WALK_SPEED * delta);
    player.x += step;
    player.step += delta * 10;
  } else if (player.walking) {
    player.x = player.targetX;
    player.walking = false;
    performPendingAction();
  }
}

function updateParticles(delta) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const particle = particles[i];
    particle.age += delta;
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.vy += particle.gravity * delta;
    if (particle.age >= particle.life) particles.splice(i, 1);
  }
  for (let i = ripples.length - 1; i >= 0; i -= 1) {
    ripples[i].age += delta;
    if (ripples[i].age >= ripples[i].life) ripples.splice(i, 1);
  }
}

function drawActors(time) {
  const floor = SCENES[state.scene].floorY;
  for (const hotspot of hotspotList()) {
    if (hotspot.kind !== 'character') continue;
    drawPerson(ctx, hotspot.character, hotspot.x + hotspot.w / 2, floor, {
      scale: 1.04,
      facing: state.player.x < hotspot.x + hotspot.w / 2 ? -1 : 1,
      walk: Math.sin(time / 700) * 0.35,
    });
  }
  drawPerson(ctx, 'player', state.player.x, floor, {
    scale: 1.04,
    facing: state.player.facing,
    walk: state.player.walking ? state.player.step : 0,
  });
}

function drawParticles() {
  for (const rippleEffect of ripples) {
    const t = rippleEffect.age / rippleEffect.life;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = rippleEffect.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rippleEffect.x, rippleEffect.y, 8 + t * 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const particle of particles) {
    const t = particle.age / particle.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size * (1 - t * 0.45), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHotspotFeedback(time) {
  if (hoverHotspot) drawHotspotHalo(ctx, hoverHotspot, time, state.selectedItem ? 'selected' : 'hover');
  if (!state.revealHotspots) return;
  ctx.save();
  ctx.font = '700 13px monospace';
  ctx.textAlign = 'center';
  for (const hotspot of hotspotList()) {
    if (hotspot !== hoverHotspot) drawHotspotHalo(ctx, hotspot, time, hotspot.kind === 'exit' ? 'hover' : 'selected');
    const x = hotspot.x + hotspot.w / 2;
    const y = Math.max(78, hotspot.y - 10);
    const label = hotspot.label.toUpperCase();
    const width = ctx.measureText(label).width + 12;
    ctx.fillStyle = 'rgba(4,19,20,.78)';
    roundRectPath(ctx, x - width / 2, y - 16, width, 20, 5);
    ctx.fill();
    ctx.fillStyle = hotspot.kind === 'exit' ? '#a8d8c9' : '#ffe2a1';
    ctx.fillText(label, x, y - 2);
  }
  ctx.restore();
}

function drawSceneFade(delta) {
  if (sceneFade <= 0) return;
  sceneFade = Math.max(0, sceneFade - delta * 2.2);
  ctx.save();
  ctx.globalAlpha = sceneFade * 0.85;
  ctx.fillStyle = '#02090b';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  ctx.restore();
}

function frame(time) {
  const delta = Math.min(0.05, (time - lastFrame) / 1000);
  lastFrame = time;
  updatePlayer(delta);
  updateParticles(delta);

  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  drawScene(ctx, state, time);
  drawActors(time);
  drawAtmosphere(ctx, state, time);
  drawParticles();
  drawHotspotFeedback(time);
  drawSceneFade(delta);

  ui.render(state, { hasSave: hasSave(), counts: contentCounts() });
  requestAnimationFrame(frame);
}

// A tiny public console surface used by the author's automated browser checks.
// It invokes the same interaction pipeline as a mouse click; it never paints or edits screenshots.
window.KostNo13 = {
  getState: () => state,
  beginNewGame,
  reveal(value = true) {
    state.revealHotspots = value;
  },
  activate(id, itemId = null) {
    const hotspot = hotspotById(id);
    if (!hotspot) return false;
    if (itemId) {
      if (!state.inventory.includes(itemId)) return false;
      state.selectedItem = itemId;
    }
    state.player.x = hotspot.walkX ?? hotspot.x + hotspot.w / 2;
    state.player.targetX = state.player.x;
    activateHotspot(hotspot);
    performPendingAction();
    return true;
  },
  scene(id) {
    changeScene(id, 'default');
  },
  choose(index) {
    chooseDialogue(state, index, hooks);
  },
};

requestAnimationFrame(frame);
