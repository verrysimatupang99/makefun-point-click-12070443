import { addNotebookClue, rememberChoice, rememberFact, say } from '../state.js';

export const NPCS = {
  tien: {
    name: 'Ibu Tien',
    role: 'landlady and keeper of the ledger',
    tint: '#d89a62',
    greeting(state) {
      if (!state.memory.tien.met) return 'You came because of Aksa. Good. This house listens better when family asks the questions.';
      if (state.flags.ledgerAligned) return 'The pinholes mattered. I knew that boy hid sense inside paperwork.';
      if (state.flags.room13Open) return 'So the room opened. Tell me it still looks like a room and not a mouth.';
      return 'The rain is not waiting for us to feel ready, Laras.';
    },
    choices: [
      {
        id: 'lastSeen',
        label: 'When did you last see Aksa?',
        response: 'Midnight, under the porch light. He carried no bag, only the spare umbrella. A man running away packs shoes. A man returning soon makes the bed.',
        clue: {
          id: 'tienMidnight', chain: 1, heading: 'midnight, no bag',
          text: 'Ibu Tien saw Aksa at midnight with no bag, only the spare umbrella.',
        },
      },
      {
        id: 'buyer',
        label: 'Who wants this house sold?',
        response: 'A neat man with a neat stamp. He measured the front wall twice and said “renewal” as if eviction were a coat of paint. Aksa heard him.',
        clue: {
          id: 'neatMan', chain: 1, heading: 'the neat surveyor',
          text: 'A buyer’s agent measured the front wall twice this week and called eviction “renewal”.',
        },
      },
      {
        id: 'repairs',
        label: 'Where does Aksa tinker?',
        response: (state) => state.flags.powerRestored
          ? 'You found the fuse, so you already know one answer. The rest are radio wires on the roof and paper under anything that lifts. He believes a house should answer back.'
          : 'Everywhere I ask him not to. Radio wires on the roof, fuses in my kitchen cabinet, and paper under anything that lifts. He believes a house should answer back.',
        clue: {
          id: 'tienRepairs', chain: 2, heading: 'fuses in the kitchen',
          text: 'Ibu Tien knows Aksa kept spare electrical repairs in the kitchen cabinet.',
        },
      },
    ],
  },

  damas: {
    name: 'Damas',
    role: 'caretaker, cart keeper, reluctant witness',
    tint: '#a9b76a',
    greeting(state) {
      if (!state.memory.damas.met) return 'If this is about the wet floor, I already know. If this is about Aksa, I know less than the floor.';
      if (state.flags.crankTaken) return 'The cart feels lighter without that crank. Tell the roof it owes me tea.';
      if (state.flags.tapeHeard) return 'You heard his tape? Then stop looking at me like I hid it. I only hide good sugar.';
      if (state.flags.powerRestored) return 'The light is back. You did what I was afraid to touch.';
      return 'The rain keeps winning by small margins.';
    },
    choices: [
      {
        id: 'power',
        label: 'Why is the power out?',
        response: 'The ceramic fuse is gone. Not blown — gone. I shut the main off because the corridor ceiling leaks straight into the box. I fix hinges, not omens.',
        clue: {
          id: 'fuseRemoved', chain: 2, heading: 'fuse removed, not blown',
          text: 'Damas says the corridor fuse was removed, not blown; he shut the power because of the leak.',
        },
      },
      {
        id: 'cart',
        label: 'What is wrong with the cart crank?',
        response: (state) => state.flags.crankTaken
          ? 'You already have the crank, and my laziness has one less witness. Tell the roof it owes me tea.'
          : state.flags.crankOiled
            ? 'You oiled it — I heard the little tick from here. Now it only needs a hand that is not afraid of rust.'
            : 'Rust, rain and my laziness — in that order. A little coconut oil would free it. I would lend the crank to Aksa, so I suppose I owe it to whoever listens to him.',
        clue: {
          id: 'damasCrank', chain: 3, heading: 'oil the cart crank',
          text: 'Damas will part with the winch crank if coconut oil can free it from the wedang cart.',
        },
      },
      {
        id: 'roofwork',
        label: 'Did Aksa work on the roof?',
        response: 'He called the laundry pulley “the instrument”. I called it laundry. We were both right, which is why the rope is stronger than it looks.',
        clue: {
          id: 'instrumentPulley', chain: 4, heading: 'the instrument',
          text: 'Aksa reinforced the laundry pulley and called it “the instrument”.',
        },
      },
    ],
  },

  ningrum: {
    name: 'Ningrum',
    role: 'night-shift nurse in Room 11',
    tint: '#83c7b3',
    greeting(state) {
      if (!state.memory.ningrum.met) return 'I am awake because night shift teaches the body bad habits. Also because Room 13 clicked after midnight.';
      if (state.flags.roofDoorOpen) return 'You opened the roof. Then we stop whispering and start watching the sky.';
      if (state.flags.ledgerAligned) return 'Paper, oil, silver, light. That is not poetry. That is a checklist.';
      if (state.memory.ningrum.choices.includes('sounds')) return 'The clicks still matter: two, one, three. I counted them twice.';
      return 'You look like someone carrying questions that have become heavy.';
    },
    choices: [
      {
        id: 'sounds',
        label: 'What did you hear after midnight?',
        response: 'Two clicks, one click, three. Not a knock — metal. Then sandals in the alley, then the gate not opening. Whoever left did not use the gate.',
        clue: {
          id: 'clicksHeard', chain: 4, heading: 'two-one-three clicks',
          text: 'Ningrum heard two clicks, one click, then three after midnight; sandals went into the alley but the gate never opened.',
        },
      },
      {
        id: 'chalk',
        label: 'Can you read the chalk marks?',
        response: 'Tally rhythm. Nurses write worse codes on medicine charts. Two-one-three is not a room number; it is an instruction beat.',
        clue: {
          id: 'ningrumChalk', chain: 4, heading: 'instruction beat',
          text: 'Ningrum reads the chalk marks as an instruction rhythm rather than a room number.',
        },
      },
      {
        id: 'trust',
        label: 'Will you help if the roof matters?',
        response: (state) => state.memory.ningrum.facts.includes('ningrumPromised')
          ? 'I already said yes, Laras. When nurses promise twice, it becomes paperwork.'
          : 'If the roof matters, I will be there. Aksa once sat with my mother through dengue fever. Debts like that do not dissolve in rain.',
        fact: 'ningrumPromised',
      },
    ],
  },
};

export function openDialogue(state, npcId) {
  const npc = NPCS[npcId];
  if (!npc) return;
  state.memory[npcId].met = true;
  state.dialogue = { npc: npcId, mode: 'root', response: null };
}

export function closeDialogue(state) {
  state.dialogue = null;
}

export function dialogueModel(state) {
  const active = state.dialogue;
  if (!active) return null;
  const npc = NPCS[active.npc];
  if (!npc) return null;
  if (active.mode === 'response') {
    return {
      npc: active.npc,
      name: npc.name,
      role: npc.role,
      tint: npc.tint,
      line: active.response,
      choices: [
        { label: 'Ask something else', action: 'back' },
        { label: 'Leave the conversation', action: 'close' },
      ],
    };
  }
  return {
    npc: active.npc,
    name: npc.name,
    role: npc.role,
    tint: npc.tint,
    line: npc.greeting(state),
    choices: npc.choices
      .filter((choice) => !choice.once || !state.memory[active.npc].choices.includes(choice.id))
      .map((choice, index) => ({ label: choice.label, action: 'topic', index, id: choice.id }))
      .concat([{ label: 'Not now', action: 'close' }]),
  };
}

export function chooseDialogue(state, choiceIndex, hooks = {}) {
  const model = dialogueModel(state);
  if (!model) return;
  const choice = model.choices[choiceIndex];
  if (!choice) return;
  if (choice.action === 'close') {
    closeDialogue(state);
    say(state, 'The conversation folds back into the sound of rain.', 'clue');
    return;
  }
  if (choice.action === 'back') {
    state.dialogue.mode = 'root';
    state.dialogue.response = null;
    return;
  }
  const topic = NPCS[model.npc].choices[choice.index];
  if (!topic) return;
  const response = typeof topic.response === 'function' ? topic.response(state) : topic.response;
  rememberChoice(state, model.npc, topic.id);
  if (topic.fact) rememberFact(state, model.npc, topic.fact);
  if (topic.clue) {
    const added = addNotebookClue(state, topic.clue.id, topic.clue.chain, topic.clue.text);
    if (added) hooks.toast?.('Notebook updated: ' + topic.clue.heading, 'clue');
  }
  state.dialogue.mode = 'response';
  state.dialogue.response = response;
  hooks.sound?.('talk');
}
