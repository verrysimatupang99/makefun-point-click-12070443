import { ITEMS, itemDisplayName } from '../content/items.js';
import { ENDING_COPY, ITEM_FOUND_LINES, WRONG_USE_LINES } from '../content/story.js';
import {
  addItem,
  addNotebookClue,
  hasItem,
  markExamined,
  markItemUse,
  removeItem,
  say,
} from '../state.js';
import { openDialogue } from './dialogue.js';

function foundItem(state, itemId, hooks) {
  addItem(state, itemId);
  hooks.sound?.('take');
  hooks.effect?.('take', 640, 350, ITEMS[itemId]?.tint ?? '#ffd67b');
  hooks.toast?.(ITEM_FOUND_LINES[itemId] ?? `Taken: ${itemDisplayName(itemId)}.`, 'clue');
}

function solveUse(state, itemId, hotspotId, text, hooks, options = {}) {
  markItemUse(state, itemId, hotspotId);
  if (options.consume) removeItem(state, itemId);
  state.selectedItem = null;
  say(state, text, 'chain');
  hooks.sound?.(options.sound ?? 'unlock');
  hooks.effect?.(options.effect ?? 'solve', 640, 340, '#ffd67b');
  if (options.note) {
    const added = addNotebookClue(state, options.note.id, options.note.chain, options.note.text);
    if (added) hooks.toast?.('Notebook updated: ' + options.note.heading, 'chain');
  }
}

function inspect(state, hotspot, text, hooks, note) {
  markExamined(state, hotspot.id);
  state.stats.objectInteractions += 1;
  say(state, text, 'clue');
  hooks.sound?.('click');
  if (note) {
    const added = addNotebookClue(state, note.id, note.chain, note.text);
    if (added) hooks.toast?.('Notebook updated: ' + note.heading, 'clue');
  }
}

function lockedExit(state, hotspot, hooks) {
  if (hotspot.id === 'door13') {
    say(state, hasItem(state, 'key13')
      ? 'The key stamped 13 is already in your hand. Select it, then try the door.'
      : 'Room 13 is locked. The keyhole has been picked at so often it looks bruised.', 'warning');
    hooks.sound?.('wrong');
    return true;
  }
  if (hotspot.id === 'roofDoor') {
    say(state, hasItem(state, 'roofKey')
      ? 'The narrow silver key should fit this stair lock. Select it and use it here.'
      : 'The roof stair is locked with a narrow silver keyway. Above it, rain moves like static.', 'warning');
    hooks.sound?.('wrong');
    return true;
  }
  return false;
}

export function interactHotspot(state, hotspot, hooks) {
  state.stats.clicks += 1;
  if (hotspot.kind === 'character') {
    openDialogue(state, hotspot.character);
    hooks.sound?.('talk');
    return;
  }

  if (hotspot.kind === 'exit') {
    if (hotspot.id === 'door13' && !state.flags.room13Open) {
      lockedExit(state, hotspot, hooks);
      return;
    }
    if (hotspot.id === 'roofDoor' && !state.flags.roofDoorOpen) {
      lockedExit(state, hotspot, hooks);
      return;
    }
    hooks.changeScene?.(hotspot.target, hotspot.id);
    return;
  }

  const handler = objectHandlers[hotspot.id] ?? inspectFallback;
  handler(state, hotspot, hooks);
}

function inspectFallback(state, hotspot, hooks) {
  inspect(state, hotspot, hotspot.look ?? `${hotspot.label} answers with rain, wood and silence.`, hooks);
}

const objectHandlers = {
  stormDrain(state, hotspot, hooks) {
    if (state.flags.drainKeyFished) {
      inspect(state, hotspot, 'The drain is only water now, brown and quick. It has already given up the one thing it stole.', hooks);
    } else if (hasItem(state, 'bambooSkewer')) {
      inspect(state, hotspot, 'The brass glint is still there. The bamboo skewer in your inventory could reach between the bars.', hooks, {
        id: 'drainGlint', chain: 1, heading: 'brass in the drain',
        text: 'Something brass flashes in the porch drain, too deep for fingers and too deliberate to be rubbish.',
      });
    } else {
      inspect(state, hotspot, 'A key-sized flash turns over in the runoff, but fingers cannot fit between the iron bars.', hooks, {
        id: 'drainGlint', chain: 1, heading: 'brass in the drain',
        text: 'Something brass flashes in the porch drain, too deep for fingers and too deliberate to be rubbish.',
      });
    }
  },

  jasminePlanter(state, hotspot, hooks) {
    inspect(state, hotspot, state.flags.redThreadNoted
      ? 'The red thread is gone into your notebook. Rain keeps bending the jasmine toward the gate.'
      : hotspot.look, hooks, {
      id: 'redThread', chain: 1, heading: 'red thread in jasmine',
      text: 'A red cotton thread was caught in the jasmine outside, the same colour as the surveyor’s wax seal.',
    });
    state.flags.redThreadNoted = true;
  },

  motorbike(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'motorbikeMud', chain: 1, heading: 'mud on the motorbike',
      text: 'Damas’s motorbike went out before the worst rain; the mud on its pegs is pale alley clay, not porch soil.',
    });
  },

  evictionNotice(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'surveyNotice', chain: 1, heading: 'survey at dawn',
      text: 'A sealed survey is set for 06:00. Someone scratched through the buyer’s name but not hard enough to erase it.',
    });
  },

  rainGauge(state, hotspot, hooks) {
    inspect(state, hotspot, 'The waterline sits above Ibu Tien’s highest pencil mark. She has been measuring this storm like an argument.', hooks);
  },

  wovenBench(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'someoneWaited', chain: 1, heading: 'someone waited here',
      text: 'The porch bench held a forward-leaning sitter recently; Aksa often waited there when he wanted the gate to open first.',
    });
  },

  utensilRack(state, hotspot, hooks) {
    if (!hasItem(state, 'bambooSkewer') && !state.flags.skewerTaken) {
      state.flags.skewerTaken = true;
      inspect(state, hotspot, 'One long satay skewer slides free without disturbing the others.', hooks);
      foundItem(state, 'bambooSkewer', hooks);
    } else {
      inspect(state, hotspot, 'The remaining skewers knot together like pick-up sticks. The rack is satisfied with its one contribution.', hooks);
    }
  },

  spiceCabinet(state, hotspot, hooks) {
    if (!hasItem(state, 'ceramicFuse') && !state.flags.fuseTaken) {
      state.flags.fuseTaken = true;
      inspect(state, hotspot, 'Inside a clove tin, wrapped in blue thread, is exactly the sort of ceramic fuse the corridor box is missing.', hooks);
      foundItem(state, 'ceramicFuse', hooks);
    } else {
      inspect(state, hotspot, 'Turmeric dust coats the hinges. The cabinet smells of clove, bay leaf and careful household thrift.', hooks);
    }
  },

  riceCooker(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'riceWarm', chain: 2, heading: 'rice still warm',
      text: 'Aksa’s rice portion is still warm in the communal cooker. He expected to come back before it cooled.',
    });
  },

  sinkTap(state, hotspot, hooks) {
    if (!state.flags.sinkTightened) {
      state.flags.sinkTightened = true;
      inspect(state, hotspot, 'You close the tap one careful quarter-turn. The overflow stops; Damas’s mop can finally win one small battle.', hooks);
    } else {
      inspect(state, hotspot, 'The tap holds. Only the pipes keep ticking, older and less cooperative than the handle.', hooks);
    }
  },

  icebox(state, hotspot, hooks) {
    if (!hasItem(state, 'coconutOil') && !state.flags.coconutOilTaken) {
      state.flags.coconutOilTaken = true;
      inspect(state, hotspot, 'Behind the leftover tempeh sits a small bottle of coconut oil, labelled in pencil: FOR HINGES, NOT SATE.', hooks);
      foundItem(state, 'coconutOil', hooks);
    } else {
      inspect(state, hotspot, 'Magnets hold rent reminders and a childlike drawing of the antenna: a triangle, three wires and one smiling lightning bolt.', hooks);
    }
  },

  charcoalBrazier(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'warmHands', chain: 2, heading: 'wet sleeve print',
      text: 'Someone warmed wet hands at the kitchen brazier recently; the sleeve print is too long for Ibu Tien’s arms.',
    });
  },

  fuseBox(state, hotspot, hooks) {
    if (state.flags.powerRestored) {
      inspect(state, hotspot, 'The new ceramic fuse sits warm in its cradle. Upstairs light moves under Room 13’s door in one thin amber line.', hooks);
    } else if (hasItem(state, 'ceramicFuse')) {
      inspect(state, hotspot, 'The empty cradle matches the ceramic fuse in your inventory. Select it and fit it here.', hooks);
    } else {
      inspect(state, hotspot, hotspot.look, hooks, {
        id: 'missingFuse', chain: 2, heading: 'missing fuse',
        text: 'The corridor fuse box is missing one ceramic fuse; the screws are clean, so it was removed rather than burned out.',
      });
    }
  },

  noticeBoard(state, hotspot, hooks) {
    if (state.flags.ledgerAligned) {
      inspect(state, hotspot, 'The pinned ledger scrap completes the constellation: banana heart, cart crank, roof key, lantern last. Aksa wrote small because the house had ears.', hooks);
    } else {
      inspect(state, hotspot, hotspot.look, hooks, {
        id: 'pinholes', chain: 3, heading: 'four pinholes',
        text: 'Four pinholes on the corridor notice board match the waxed ledger scrap’s punctures exactly.',
      });
    }
  },

  laundryLine(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'tarArrow', chain: 3, heading: 'roof tar arrow',
      text: 'A shirt sleeve on the corridor line bears a roof-tar arrow, as if Aksa marked the direction while nobody watched.',
    });
  },

  slipperRack(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'missingSandals', chain: 1, heading: 'missing sandals',
      text: 'Aksa’s rubber sandals are gone but his formal shoes remain. He left through rain, not through a planned appointment.',
    });
  },

  tubeLight(state, hotspot, hooks) {
    inspect(state, hotspot, state.flags.powerRestored
      ? 'With the new fuse seated, the tube light steadies into a tired green-white line. Even the moths seem less argumentative.'
      : hotspot.look, hooks);
  },

  wallCalendar(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'doNotOpenGate', chain: 3, heading: 'do not open gate',
      text: 'The wall calendar warns DO NOT OPEN GATE at survey time. Aksa circled the order instead of obeying it.',
    });
  },

  narrowBed(state, hotspot, hooks) {
    if (!state.flags.powerRestored) {
      inspect(state, hotspot, 'In the dark the bed is only a shape with corners. Searching it blindly would scatter whatever Aksa arranged.', hooks);
      return;
    }
    if (!state.flags.cassetteTaken) {
      state.flags.cassetteTaken = true;
      inspect(state, hotspot, 'Under the loosened seam, flat against the mattress ticking, your fingers find a cassette tape.', hooks);
      foundItem(state, 'cassetteTape', hooks);
      return;
    }
    if (state.flags.tapeHeard && !state.flags.signalLanternTaken) {
      state.flags.signalLanternTaken = true;
      inspect(state, hotspot, 'Now that you know what to feel for, the second seam gives up a folding lantern wrapped in oilcloth.', hooks);
      foundItem(state, 'signalLantern', hooks);
      return;
    }
    inspect(state, hotspot, 'The bed is neat in a way that feels like resistance: no bag packed, no shoes taken, no goodbye written for strangers.', hooks);
  },

  tapeDeck(state, hotspot, hooks) {
    if (state.flags.tapeHeard) {
      inspect(state, hotspot, 'Aksa’s recorded voice waits in the machine: “Paper first. Oil second. Silver in the flower. Light last.”', hooks);
    } else if (!state.flags.powerRestored) {
      inspect(state, hotspot, 'The deck cannot wake without power. Its rubber belts seem to hold their breath.', hooks);
    } else if (hasItem(state, 'cassetteTape')) {
      inspect(state, hotspot, 'The cassette in your inventory fits this deck. Select it and press it into the machine.', hooks);
    } else {
      inspect(state, hotspot, hotspot.look, hooks);
    }
  },

  looseTile(state, hotspot, hooks) {
    if (!state.flags.powerRestored) {
      inspect(state, hotspot, 'The tile edge is a darker line in a dark room. You mark its place with your toe and wait for light.', hooks);
      return;
    }
    if (!state.flags.ledgerScrapTaken) {
      state.flags.ledgerScrapTaken = true;
      inspect(state, hotspot, 'The tile lifts on a breath of dust. Beneath it lies a waxed corner torn from the house ledger.', hooks);
      foundItem(state, 'ledgerScrap', hooks);
    } else {
      inspect(state, hotspot, 'The hollow below the tile is empty now, its dust shaped exactly like the paper that hid there.', hooks);
    }
  },

  wardrobeMirror(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'measuringMarks', chain: 3, heading: 'measuring marks',
      text: 'Pencil marks inside Aksa’s wardrobe measure someone taller than him beside the buyer’s initials.',
    });
  },

  barredWindow(state, hotspot, hooks) {
    inspect(state, hotspot, state.flags.tapeHeard
      ? 'Now the clean middle bar makes sense: it is a sightline to the banana flower, the cart and the roof pulley all at once.'
      : hotspot.look, hooks, {
      id: 'cleanBar', chain: 3, heading: 'one clean window bar',
      text: 'Only the middle window bar is free of rain beads, as if someone polished a sightline toward the alley.',
    });
  },

  radioDesk(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'pulleyDrawing', chain: 4, heading: 'pulley drawing',
      text: 'Aksa’s radio desk holds a careful drawing of the rooftop laundry pulley rebuilt as a signal hoist.',
    });
  },

  ceilingLeak(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks);
  },

  bananaTree(state, hotspot, hooks) {
    if (!state.flags.roofKeyTaken && (state.flags.tapeHeard || state.flags.ledgerAligned)) {
      state.flags.roofKeyTaken = true;
      inspect(state, hotspot, 'Inside the banana flower, wrapped in fibre and dry as a secret, is a narrow silver key tagged ATAP.', hooks);
      foundItem(state, 'roofKey', hooks);
    } else if (state.flags.roofKeyTaken) {
      inspect(state, hotspot, 'The banana flower hangs lighter now. Rain slips through the empty fold where the key waited.', hooks);
    } else {
      inspect(state, hotspot, hotspot.look, hooks, {
        id: 'bananaFlower', chain: 3, heading: 'weighted banana flower',
        text: 'The banana flower hangs too low for its size; something inside weighs it down.',
      });
    }
  },

  wedangCart(state, hotspot, hooks) {
    if (state.flags.crankTaken) {
      inspect(state, hotspot, 'The cart’s winch socket stands empty. Damas pretends not to miss the crank already.', hooks);
    } else if (state.flags.crankOiled) {
      state.flags.crankTaken = true;
      inspect(state, hotspot, 'The oiled crank turns once, sighs rust from its seams and comes free in your hand.', hooks);
      foundItem(state, 'brassCrank', hooks);
    } else {
      inspect(state, hotspot, hotspot.look, hooks, {
        id: 'rustedCrank', chain: 3, heading: 'rusted winch crank',
        text: 'The wedang cart’s winch crank is locked by rust; oil would loosen it without waking the whole alley.',
      });
    }
  },

  orangeCat(state, hotspot, hooks) {
    if (!state.flags.catNoticed) {
      state.flags.catNoticed = true;
      inspect(state, hotspot, 'The cat accepts one careful stroke, then looks pointedly toward the banana flower. Cats are bad at subtlety and excellent at evidence.', hooks, {
        id: 'catHint', chain: 3, heading: 'the cat’s evidence',
        text: 'The alley cat keeps looking at the banana flower as if it has seen something hidden there.',
      });
    } else {
      inspect(state, hotspot, 'The cat is done helping. It has rainwater to glare at.', hooks);
    }
  },

  gutterPipe(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'pipeClicks', chain: 4, heading: 'two clicks, one click',
      text: 'The gutter pipe clicks twice then once beneath the rain, the same rhythm chalked beside the roof door.',
    });
  },

  chalkWall(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'chalkRhythm', chain: 4, heading: 'chalk tally rhythm',
      text: 'Alley chalk marks count two-one-three, a rhythm matched by the gutter and the roof signal frame.',
    });
  },

  crateStack(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'holdAtDawn', chain: 1, heading: 'hold at dawn',
      text: 'Crates outside the kost are stamped HOLD AT DAWN, as if someone planned for the house to be empty before anyone objected.',
    });
  },

  waterTank(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'tankThirteen', chain: 4, heading: '13 on the tank',
      text: 'A small chalk 13 on the rooftop water tank confirms Aksa used the roof as his private instrument panel.',
    });
  },

  laundryPulley(state, hotspot, hooks) {
    if (state.flags.pulleyRaised) {
      inspect(state, hotspot, 'The pulley arm stands high, dripping but proud. Its rope points straight to the signal frame.', hooks);
    } else if (hasItem(state, 'brassCrank')) {
      inspect(state, hotspot, 'The empty socket matches the brass crank exactly. Select the crank and set it into the square shoulders.', hooks);
    } else {
      inspect(state, hotspot, hotspot.look, hooks);
    }
  },

  antennaMast(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'antennaTuned', chain: 4, heading: 'antenna still tuned',
      text: 'Aksa tuned the roof antenna before leaving; he expected the signal to be seen and perhaps heard.',
    });
  },

  roofEdge(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks, {
      id: 'answeringWindow', chain: 4, heading: 'one lit window',
      text: 'One alley window still burns beyond the roof edge, close enough to answer a lantern signal.',
    });
  },

  signalFrame(state, hotspot, hooks) {
    if (state.flags.roofSignalRaised) {
      inspect(state, hotspot, 'The lantern turns red-clear-red above the roofline. Even the rain seems to make way for it.', hooks);
    } else if (!state.flags.pulleyRaised) {
      inspect(state, hotspot, 'The hook is too high to reach safely. The laundry pulley would lift a lantern into the open weather.', hooks);
    } else if (hasItem(state, 'signalLantern')) {
      inspect(state, hotspot, 'The raised pulley rope waits beside the frame. Select Aksa’s lantern and hang it where the plaque says LENTERA.', hooks);
    } else {
      inspect(state, hotspot, hotspot.look, hooks);
    }
  },

  ventCap(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks);
  },

  solarLamp(state, hotspot, hooks) {
    inspect(state, hotspot, hotspot.look, hooks);
  },
};

export function useItemOnHotspot(state, itemId, hotspot, hooks) {
  state.stats.clicks += 1;
  const key = `${itemId}:${hotspot.id}`;
  const recipe = recipes[key];
  if (recipe) {
    recipe(state, itemId, hotspot, hooks);
    return;
  }
  state.selectedItem = null;
  const itemName = itemDisplayName(itemId);
  say(state, `${itemName}: ${WRONG_USE_LINES[itemId] ?? 'That pairing does not move the night forward.'}`, 'warning');
  hooks.sound?.('wrong');
  hooks.effect?.('wrong', hotspot.x + hotspot.w / 2, hotspot.y + hotspot.h / 2, '#e36f4c');
}

const recipes = {
  'bambooSkewer:stormDrain'(state, itemId, hotspot, hooks) {
    if (state.flags.drainKeyFished) {
      say(state, 'The drain has already surrendered its brass secret.', 'clue');
      return;
    }
    state.flags.drainKeyFished = true;
    solveUse(state, itemId, hotspot.id, 'The skewer bends, hooks, lifts. Out of the runoff comes the key stamped 13.', hooks, {
      consume: true,
      sound: 'take',
      note: {
        id: 'keyRecovered', chain: 1, heading: 'key recovered',
        text: 'Laras fished the key stamped 13 from the storm drain with a satay skewer.',
      },
    });
    foundItem(state, 'key13', hooks);
  },

  'key13:door13'(state, itemId, hotspot, hooks) {
    if (state.flags.room13Open) {
      say(state, 'Room 13 is already open. The key rests heavy with responsibility.', 'clue');
      return;
    }
    state.flags.room13Open = true;
    solveUse(state, itemId, hotspot.id, 'The key resists, remembers, then turns. Room 13 opens onto a narrowness full of weather.', hooks, {
      note: {
        id: 'roomOpen', chain: 1, heading: 'Room 13 open',
        text: 'The drain key opened Room 13. Aksa did not lock it behind himself.',
      },
    });
  },

  'ceramicFuse:fuseBox'(state, itemId, hotspot, hooks) {
    if (state.flags.powerRestored) {
      say(state, 'The fuse box is awake already. No need to press your luck or your fingers.', 'clue');
      return;
    }
    state.flags.powerRestored = true;
    solveUse(state, itemId, hotspot.id, 'The ceramic fuse seats with a small ceramic click. Down the corridor, light returns one tube at a time.', hooks, {
      consume: true,
      sound: 'chain',
      effect: 'power',
      note: {
        id: 'powerRestored', chain: 2, heading: 'power restored',
        text: 'A replacement ceramic fuse brought light back to the corridor and Room 13.',
      },
    });
  },

  'coconutOil:wedangCart'(state, itemId, hotspot, hooks) {
    if (state.flags.crankOiled) {
      say(state, 'The crank is already oiled. It needs a firm hand now, not another kitchen remedy.', 'clue');
      return;
    }
    state.flags.crankOiled = true;
    solveUse(state, itemId, hotspot.id, 'Oil disappears into the rust. The cart’s winch answers with a low, grateful tick.', hooks, {
      consume: true,
      sound: 'take',
      note: {
        id: 'crankOiled', chain: 3, heading: 'crank oiled',
        text: 'Coconut oil loosened the wedang cart’s rusted winch crank.',
      },
    });
  },

  'ledgerScrap:noticeBoard'(state, itemId, hotspot, hooks) {
    if (state.flags.ledgerAligned) {
      say(state, 'The scrap is already pinned in place, telling its small constellation of instructions.', 'clue');
      return;
    }
    state.flags.ledgerAligned = true;
    solveUse(state, itemId, hotspot.id, 'Pinhole meets pinhole. The scrap completes four words: FLOWER, CART, SILVER, LIGHT.', hooks, {
      consume: true,
      sound: 'clue',
      note: {
        id: 'ledgerAligned', chain: 3, heading: 'paper aligned',
        text: 'Pinned over the notice board, the ledger scrap reads: FLOWER, CART, SILVER, LIGHT.',
      },
    });
  },

  'cassetteTape:tapeDeck'(state, itemId, hotspot, hooks) {
    if (!state.flags.powerRestored) {
      say(state, 'The deck still has no power. Aksa’s voice cannot climb out of a dead machine.', 'warning');
      hooks.sound?.('wrong');
      return;
    }
    if (state.flags.tapeHeard) {
      say(state, 'The tape rewinds with a tired chirp: “Paper first. Oil second. Silver in the flower. Light last.”', 'clue');
      return;
    }
    state.flags.tapeHeard = true;
    solveUse(state, itemId, hotspot.id, 'Aksa’s voice crackles: “Laras — paper first, oil second, silver in the flower, light last. If the roof answers, I reached the archive.”', hooks, {
      sound: 'chain',
      note: {
        id: 'aksaTape', chain: 2, heading: 'Aksa’s tape',
        text: 'Aksa’s cassette says: paper first, oil second, silver in the flower, light last. The roof signal means he reached the archive.',
      },
    });
  },

  'brassCrank:laundryPulley'(state, itemId, hotspot, hooks) {
    if (state.flags.pulleyRaised) {
      say(state, 'The pulley arm is already raised, dripping and ready.', 'clue');
      return;
    }
    state.flags.pulleyRaised = true;
    solveUse(state, itemId, hotspot.id, 'The crank seats perfectly. Three turns lift the laundry arm until its rope points at the signal frame.', hooks, {
      consume: true,
      sound: 'chain',
      effect: 'pulley',
      note: {
        id: 'pulleyRaised', chain: 4, heading: 'pulley raised',
        text: 'The brass cart crank fit the rooftop laundry pulley and raised its signal arm.',
      },
    });
  },

  'roofKey:roofDoor'(state, itemId, hotspot, hooks) {
    if (state.flags.roofDoorOpen) {
      say(state, 'The roof stair is open. Rain and night air are already coming down.', 'clue');
      return;
    }
    state.flags.roofDoorOpen = true;
    solveUse(state, itemId, hotspot.id, 'The silver key turns without a sound. The roof door opens two inches, then all at once under the weather.', hooks, {
      note: {
        id: 'roofOpen', chain: 3, heading: 'roof stair open',
        text: 'The silver key from the banana flower opened the roof stair.',
      },
    });
  },

  'signalLantern:signalFrame'(state, itemId, hotspot, hooks) {
    if (!state.flags.pulleyRaised) {
      say(state, 'The lantern needs height. The pulley arm must rise before the frame can carry it above the roofline.', 'warning');
      hooks.sound?.('wrong');
      return;
    }
    if (state.flags.roofSignalRaised) {
      say(state, 'The signal is already burning red-clear-red over the kost.', 'clue');
      return;
    }
    state.flags.roofSignalRaised = true;
    state.ended = true;
    state.stats.endedAt = Date.now();
    solveUse(state, itemId, hotspot.id, 'The lantern catches. Red, clear, red. Across the wet roofs, another light answers.', hooks, {
      consume: true,
      sound: 'lantern',
      effect: 'ending',
    });
    hooks.completeEnding?.(ENDING_COPY);
  },
};
