import { ITEM_ORDER, ITEMS, itemIconSvg } from '../content/items.js';
import { contentCounts, SCENES } from '../content/scenes.js';
import { currentObjective, objectiveStates, scenesVisitedCount } from '../state.js';
import { dialogueModel } from '../systems/dialogue.js';
import { portraitSvg } from '../render/people.js';

export class GameUi {
  constructor(elements, callbacks) {
    this.elements = elements;
    this.callbacks = callbacks;
    this.lastInventoryKey = '';
    this.lastDialogueKey = '';
    this.lastNotebookKey = '';
    this.lastSceneKey = '';
    this.lastMessage = '';
    this.toastTimer = 0;
    this.notebookOpen = false;
    this.endingVisible = false;
    this.bind();
  }

  bind() {
    const e = this.elements;
    e.newGame.addEventListener('click', () => this.callbacks.newGame?.());
    e.continueGame.addEventListener('click', () => this.callbacks.continueGame?.());
    e.restartButton.addEventListener('click', () => this.callbacks.restart?.());
    e.soundButton.addEventListener('click', () => this.callbacks.toggleSound?.());
    e.notebookButton.addEventListener('click', () => this.toggleNotebook());
    e.notebookClose.addEventListener('click', () => this.toggleNotebook(false));
    e.playAgain.addEventListener('click', () => this.callbacks.restart?.());
    e.linger.addEventListener('click', () => {
      this.endingVisible = false;
      e.ending.hidden = true;
    });
  }

  toggleNotebook(force) {
    this.notebookOpen = typeof force === 'boolean' ? force : !this.notebookOpen;
    this.elements.notebook.hidden = !this.notebookOpen;
    this.lastNotebookKey = '';
  }

  showToast(text, tone = 'clue') {
    const toast = this.elements.toast;
    toast.textContent = text;
    toast.className = `visible ${tone}`;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.className = '';
    }, 3600);
  }

  render(state, meta = {}) {
    this.renderSceneChrome(state);
    this.renderInventory(state);
    this.renderDialogue(state);
    this.renderMessage(state);
    if (this.notebookOpen) this.renderNotebook(state);
    this.elements.startScreen.hidden = state.started;
    this.elements.continueGame.disabled = !meta.hasSave;
    this.elements.soundButton.textContent = state.sound ? 'Rain sound on' : 'Rain sound off';
    if (state.ended && !this.endingVisible) this.showEnding(state);
  }

  renderSceneChrome(state) {
    const counts = contentCounts();
    const scene = SCENES[state.scene];
    const objective = currentObjective(state);
    const key = [state.scene, objective.id, state.flags[objective.doneFlag], state.ended].join('|');
    if (key !== this.lastSceneKey) {
      this.lastSceneKey = key;
      this.elements.sceneTitle.textContent = scene.title;
      this.elements.sceneSubtitle.textContent = scene.subtitle;
      this.elements.objectiveChain.textContent = objective.chain;
      this.elements.objectiveText.textContent = objective.done ? 'Complete. The rain is already carrying the answer onward.' : objective.text;
      this.elements.contentMeter.textContent = `inventory · ${counts.scenes} scenes · ${counts.hotspots} hotspots · ${counts.inventoryPuzzles} item puzzles · ${counts.notebookClues} clues · ${counts.chains} chains`;
      this.elements.startCounts.textContent = `${counts.scenes} painted scenes · ${counts.hotspots} meaningful hotspots · ${counts.inventoryPuzzles} inventory puzzles · ${counts.memoryDialogues} memory dialogues · ${counts.notebookClues} notebook clues · ${counts.chains} chained mysteries`;
    }
  }

  renderInventory(state) {
    const key = [state.inventory.join(','), state.selectedItem].join('|');
    if (key === this.lastInventoryKey) return;
    this.lastInventoryKey = key;
    const wrap = this.elements.inventory;
    wrap.replaceChildren();
    for (let index = 0; index < 9; index += 1) {
      const itemId = state.inventory[index];
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = `slot${itemId ? '' : ' empty'}${state.selectedItem === itemId ? ' selected' : ''}`;
      slot.dataset.key = String(index + 1);
      if (itemId) {
        slot.innerHTML = `${itemIconSvg(itemId)}<span>${ITEMS[itemId].slot}</span>`;
        slot.title = `${ITEMS[itemId].name} — ${ITEMS[itemId].description}`;
        slot.addEventListener('click', () => this.callbacks.selectItem?.(itemId));
      } else {
        slot.innerHTML = '<span>empty</span>';
        slot.disabled = true;
      }
      wrap.append(slot);
    }
  }

  renderDialogue(state) {
    const model = dialogueModel(state);
    const key = model ? `${model.npc}|${model.line}|${model.choices.map((choice) => choice.label).join('|')}` : 'closed';
    if (key === this.lastDialogueKey) return;
    this.lastDialogueKey = key;
    const box = this.elements.dialogue;
    if (!model) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    this.elements.dialogueName.textContent = model.name;
    this.elements.dialogueLine.textContent = model.line;
    this.elements.dialoguePortrait.innerHTML = portraitSvg(model.npc, model.tint);
    const choices = this.elements.dialogueChoices;
    choices.replaceChildren();
    model.choices.forEach((choice, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = choice.label;
      button.addEventListener('click', () => this.callbacks.chooseDialogue?.(index));
      choices.append(button);
    });
  }

  renderMessage(state) {
    const text = state.message?.text ?? '';
    if (text === this.lastMessage) return;
    this.lastMessage = text;
    this.elements.hotspotCaption.textContent = text;
  }

  renderNotebook(state) {
    const cluesKey = state.notebook.map((entry) => entry.id).join(',');
    const statsKey = [
      state.stats.inventoryUses,
      state.stats.dialogueChoices,
      state.stats.hotspotsExamined,
      scenesVisitedCount(state),
      OBJECTIVES_KEY(state),
      cluesKey,
    ].join('|');
    if (statsKey === this.lastNotebookKey) return;
    this.lastNotebookKey = statsKey;

    const stats = this.elements.notebookStats;
    stats.replaceChildren();
    const statRows = [
      [state.stats.inventoryUses, 'item uses'],
      [state.stats.dialogueChoices, 'dialogue choices'],
      [state.stats.hotspotsExamined, 'hotspots read'],
    ];
    for (const [value, label] of statRows) {
      const cell = document.createElement('div');
      cell.innerHTML = `<strong>${value}</strong><span>${label}</span>`;
      stats.append(cell);
    }

    const chains = this.elements.notebookChains;
    chains.replaceChildren();
    for (const objective of objectiveStates(state)) {
      const li = document.createElement('li');
      li.dataset.number = String(objective.number);
      li.className = objective.done ? 'done' : '';
      li.innerHTML = `<strong>${objective.chain}</strong><span>${objective.done ? 'Complete' : objective.text}<br><em>${objective.done ? 'The rain has carried this forward.' : objective.hint}</em></span>`;
      chains.append(li);
    }

    const clues = this.elements.notebookClues;
    clues.replaceChildren();
    for (const entry of state.notebook) {
      const li = document.createElement('li');
      li.textContent = entry.text;
      clues.append(li);
    }
  }

  showEnding(state) {
    this.endingVisible = true;
    const elapsed = state.stats.startedAt ? Math.max(1, Math.round((state.stats.endedAt - state.stats.startedAt) / 60000)) : 1;
    this.elements.endingCopy.textContent = state.endingCopy ?? 'The signal rises. The house answers.';
    this.elements.endingStats.textContent = `${state.stats.hotspotsExamined} hotspots examined · ${state.stats.inventoryUses} inventory uses · ${state.stats.dialogueChoices} dialogue choices · ${scenesVisitedCount(state)} scenes crossed · ${elapsed} minute${elapsed === 1 ? '' : 's'} in the rain`;
    this.elements.ending.hidden = false;
  }
}

function OBJECTIVES_KEY(state) {
  return objectiveStates(state).map((objective) => `${objective.id}:${objective.done ? 1 : 0}`).join(',');
}
