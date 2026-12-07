import { OBJECTIVES, OPENING_CLUES } from './content/story.js';
import { SCENES } from './content/scenes.js';

const SAVE_KEY = 'kost13-rain-ledger-save-v2';

export function freshState() {
  return {
    version: 2,
    started: false,
    ended: false,
    scene: 'porch',
    previousScene: null,
    player: {
      x: 225,
      targetX: 225,
      facing: 1,
      walking: false,
      step: 0,
      pendingAction: null,
    },
    inventory: [],
    selectedItem: null,
    flags: {},
    memory: {
      tien: { met: false, choices: [], facts: [] },
      damas: { met: false, choices: [], facts: [] },
      ningrum: { met: false, choices: [], facts: [] },
    },
    notebook: [...OPENING_CLUES],
    examined: {},
    itemUses: {},
    sceneVisits: { porch: 1 },
    stats: {
      clicks: 0,
      objectInteractions: 0,
      inventoryUses: 0,
      dialogueChoices: 0,
      hotspotsExamined: 0,
      startedAt: 0,
      endedAt: 0,
    },
    message: {
      text: 'Rain on the tiles. Ibu Tien is waiting, and Room 13 is quiet in the wrong way.',
      tone: 'clue',
      stamp: 0,
    },
    dialogue: null,
    sound: true,
    revealHotspots: false,
  };
}

export function normalizeState(state) {
  if (!SCENES[state.scene]) state.scene = 'porch';
  state.player.y = SCENES[state.scene].floorY;
  state.player.targetX = clamp(state.player.targetX ?? state.player.x, 40, 1240);
  state.player.x = clamp(state.player.x ?? state.player.targetX, 40, 1240);
  return state;
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function say(state, text, tone = 'clue') {
  state.message = { text, tone, stamp: Date.now() };
}

export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function markExamined(state, hotspotId) {
  if (!state.examined[hotspotId]) {
    state.examined[hotspotId] = 1;
    state.stats.hotspotsExamined += 1;
  } else {
    state.examined[hotspotId] += 1;
  }
}

export function addNotebookClue(state, id, chain, text) {
  if (state.notebook.some((entry) => entry.id === id)) return false;
  state.notebook.push({ id, chain, text });
  return true;
}

export function rememberChoice(state, npc, choiceId) {
  const memory = state.memory[npc];
  if (!memory) return;
  memory.met = true;
  if (!memory.choices.includes(choiceId)) memory.choices.push(choiceId);
  state.stats.dialogueChoices += 1;
}

export function rememberFact(state, npc, factId) {
  const memory = state.memory[npc];
  if (!memory || memory.facts.includes(factId)) return false;
  memory.facts.push(factId);
  return true;
}

export function markItemUse(state, itemId, hotspotId) {
  const key = `${itemId}:${hotspotId}`;
  if (!state.itemUses[key]) {
    state.itemUses[key] = true;
    state.stats.inventoryUses += 1;
  }
}

export function objectiveStates(state) {
  return OBJECTIVES.map((objective) => ({
    ...objective,
    done: Boolean(state.flags[objective.doneFlag]),
  }));
}

export function currentObjective(state) {
  return objectiveStates(state).find((objective) => !objective.done) ?? OBJECTIVES[OBJECTIVES.length - 1];
}

export function scenesVisitedCount(state) {
  return Object.keys(state.sceneVisits).length;
}

export function noteSceneVisit(state, sceneId) {
  state.sceneVisits[sceneId] = (state.sceneVisits[sceneId] ?? 0) + 1;
}

export function saveGame(state) {
  try {
    const copy = JSON.parse(JSON.stringify(state));
    copy.dialogue = null;
    copy.revealHotspots = false;
    copy.player.pendingAction = null;
    copy.player.walking = false;
    localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
  } catch {
    // A browser with storage disabled can still play the whole night.
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return normalizeState({ ...freshState(), ...JSON.parse(raw), started: true });
  } catch {
    return null;
  }
}

export function hasSave() {
  try {
    return Boolean(localStorage.getItem(SAVE_KEY));
  } catch {
    return false;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Nothing to clear.
  }
}
