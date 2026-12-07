export const SCENE_ORDER = ['porch', 'kitchen', 'corridor', 'room13', 'alley', 'rooftop'];

export const SCENES = {
  porch: {
    title: 'Front porch',
    subtitle: 'serambi · rain combing the roof tiles',
    floorY: 592,
    entryX: 225,
    palette: { sky: '#071c22', wall: '#24483e', warm: '#d79a45', wet: '#102b2c' },
    hotspots: [
      {
        id: 'stormDrain', label: 'storm drain', kind: 'object', x: 72, y: 578, w: 190, h: 70, walkX: 210,
        look: 'Black water hurries through the drain. Something brass catches the lamp for half a second, then hides again.',
      },
      {
        id: 'jasminePlanter', label: 'jasmine planter', kind: 'object', x: 1010, y: 405, w: 165, h: 185, walkX: 1042,
        look: 'The jasmine has been crushed on one side. A red cotton thread clings to a broken stem, too bright to belong there.',
      },
      {
        id: 'motorbike', label: 'Damas’s motorbike', kind: 'object', x: 716, y: 420, w: 252, h: 156, walkX: 804,
        look: 'The motorbike is dry under the awning, but both foot pegs are muddy. Damas has already been out once tonight.',
      },
      {
        id: 'evictionNotice', label: 'pasted notice', kind: 'object', x: 505, y: 250, w: 92, h: 142, walkX: 536,
        look: 'A legal notice softened by rain: SEALED SURVEY, 06:00. Somebody has scratched one fingernail line through the buyer’s name.',
      },
      {
        id: 'rainGauge', label: 'nail rain gauge', kind: 'object', x: 42, y: 302, w: 68, h: 205, walkX: 100,
        look: 'Ibu Tien’s homemade gauge is a nail and three pencil marks on the doorpost. The water is already above the highest line.',
      },
      {
        id: 'wovenBench', label: 'woven bench', kind: 'object', x: 272, y: 445, w: 192, h: 94, walkX: 340,
        look: 'The bench still holds the shape of someone sitting forward, elbows on knees. A mosquito coil has burned itself into a grey question mark.',
      },
      {
        id: 'ibuTien', label: 'Ibu Tien', kind: 'character', character: 'tien', x: 348, y: 412, w: 110, h: 166, walkX: 315,
        when: (state) => !state.flags.roofSignalRaised,
        look: 'Ibu Tien keeps the ledger under her shawl and watches the rain as if it has debt.',
      },
      { id: 'frontDoor', label: 'front door', kind: 'exit', target: 'corridor', x: 590, y: 232, w: 150, h: 338, walkX: 642 },
      { id: 'kitchenArch', label: 'kitchen arch', kind: 'exit', target: 'kitchen', x: 5, y: 254, w: 112, h: 322, walkX: 88 },
    ],
  },

  kitchen: {
    title: 'Communal kitchen',
    subtitle: 'dapur bersama · turmeric steam and wet enamel',
    floorY: 598,
    entryX: 180,
    palette: { sky: '#092423', wall: '#385549', warm: '#e2a34d', wet: '#173331' },
    hotspots: [
      {
        id: 'utensilRack', label: 'utensil rack', kind: 'object', x: 772, y: 128, w: 230, h: 190, walkX: 835,
        look: 'Ladles, tongs and a bouquet of satay skewers knock together whenever the rear door breathes.',
      },
      {
        id: 'spiceCabinet', label: 'spice cabinet', kind: 'object', x: 138, y: 140, w: 252, h: 190, walkX: 270,
        look: 'Behind turmeric jars and a tin of kretek, Ibu Tien keeps the household’s small repairs: tape, wire, fuses and bent nails.',
      },
      {
        id: 'riceCooker', label: 'rice cooker', kind: 'object', x: 472, y: 382, w: 252, h: 154, walkX: 588,
        look: 'Steam threads up through the rice cooker’s vent. The smell is jasmine rice, scorched ginger and a little electricity.',
      },
      {
        id: 'sinkTap', label: 'brass sink tap', kind: 'object', x: 320, y: 342, w: 138, h: 156, walkX: 392,
        look: 'The tap leaks in patient intervals. Each drop hits a cup, then the cup overflows into the drain exactly as planned.',
      },
      {
        id: 'icebox', label: 'old icebox', kind: 'object', x: 946, y: 252, w: 150, h: 306, walkX: 984,
        look: 'The icebox hums like a nervous bee. Its door is a mosaic of rent reminders, magnetised fruit and one drawing of the rooftop antenna.',
      },
      {
        id: 'charcoalBrazier', label: 'charcoal brazier', kind: 'object', x: 688, y: 472, w: 120, h: 96, walkX: 735,
        look: 'The charcoal is banked low. Whoever warmed their hands here left a wet sleeve print on the rim.',
      },
      {
        id: 'damasKitchen', label: 'Damas', kind: 'character', character: 'damas', x: 908, y: 418, w: 102, h: 166, walkX: 870,
        when: (state) => !state.flags.tapeHeard || state.flags.crankTaken,
        look: 'Damas stands with a towel over one shoulder, trying not to drip on the floor he just mopped.',
      },
      { id: 'frontArch', label: 'front archway', kind: 'exit', target: 'porch', x: 6, y: 250, w: 108, h: 330, walkX: 88 },
      { id: 'stairsUp', label: 'stairs to rooms', kind: 'exit', target: 'corridor', x: 214, y: 486, w: 120, h: 108, walkX: 270 },
      { id: 'rearDoor', label: 'rear doorway', kind: 'exit', target: 'alley', x: 1112, y: 246, w: 128, h: 332, walkX: 1148 },
    ],
  },

  corridor: {
    title: 'Upstairs corridor',
    subtitle: 'lorong · tube light, wet slippers, numbered doors',
    floorY: 602,
    entryX: 175,
    palette: { sky: '#071b21', wall: '#25484a', warm: '#d9ad62', wet: '#132d30' },
    hotspots: [
      {
        id: 'fuseBox', label: 'fuse box', kind: 'object', x: 130, y: 238, w: 124, h: 166, walkX: 238,
        look: 'The fuse box is older than the staircase. One ceramic cradle is empty, its screws polished by many desperate thumbs.',
      },
      {
        id: 'noticeBoard', label: 'notice board', kind: 'object', x: 315, y: 210, w: 184, h: 170, walkX: 405,
        look: 'Room rules, a laundry roster, a surveyor’s card and four pinholes arranged like a constellation nobody meant to name.',
      },
      {
        id: 'laundryLine', label: 'laundry line', kind: 'object', x: 426, y: 132, w: 342, h: 118, walkX: 610,
        look: 'A line of half-dry shirts breathes over the corridor. One sleeve is stained with roof tar shaped like an arrow.',
      },
      {
        id: 'slipperRack', label: 'slipper rack', kind: 'object', x: 755, y: 500, w: 168, h: 88, walkX: 820,
        look: 'Pairs lean together by size. Aksa’s rubber sandals are missing, but his formal shoes remain polished and dry.',
      },
      {
        id: 'tubeLight', label: 'flickering tube light', kind: 'object', x: 500, y: 86, w: 264, h: 74, walkX: 620,
        look: 'The tube light ticks like an insect against glass. When it dims, every door number seems to lean toward 13.',
      },
      {
        id: 'wallCalendar', label: 'wall calendar', kind: 'object', x: 792, y: 216, w: 108, h: 150, walkX: 842,
        look: 'Tomorrow is circled twice in blue pencil: SURVEY — DO NOT OPEN GATE. Today’s date has been almost rubbed through.',
      },
      {
        id: 'ningrumCorridor', label: 'Ningrum', kind: 'character', character: 'ningrum', x: 903, y: 418, w: 102, h: 166, walkX: 862,
        when: (state) => !state.flags.roofDoorOpen,
        look: 'Ningrum is still in her nurse’s raincoat, listening to the house the way she listens for a pulse.',
      },
      { id: 'stairsDown', label: 'stairs to kitchen', kind: 'exit', target: 'kitchen', x: 10, y: 536, w: 202, h: 136, walkX: 124 },
      { id: 'porchDoor', label: 'door to porch', kind: 'exit', target: 'porch', x: 8, y: 270, w: 75, h: 270, walkX: 72 },
      { id: 'door13', label: 'Room 13 door', kind: 'exit', target: 'room13', x: 588, y: 224, w: 164, h: 350, walkX: 652 },
      { id: 'roofDoor', label: 'roof stair door', kind: 'exit', target: 'rooftop', x: 1080, y: 214, w: 132, h: 360, walkX: 1118 },
    ],
  },

  room13: {
    title: 'Room 13',
    subtitle: 'kamar Aksa · narrow bed, wide silence',
    floorY: 610,
    entryX: 180,
    palette: { sky: '#071d22', wall: '#344940', warm: '#d69c47', wet: '#162c2c' },
    hotspots: [
      {
        id: 'narrowBed', label: 'narrow bed', kind: 'object', x: 110, y: 410, w: 342, h: 154, walkX: 335,
        look: 'The blanket is tucked with military neatness except for one seam chewed loose by hurried fingers.',
      },
      {
        id: 'tapeDeck', label: 'cassette deck', kind: 'object', x: 724, y: 384, w: 190, h: 104, walkX: 790,
        look: 'A cassette deck shares the desk with coils of wire. Its power lamp is dark; its eject button has been pressed clean of paint.',
      },
      {
        id: 'looseTile', label: 'loose floor tile', kind: 'object', x: 482, y: 574, w: 150, h: 66, walkX: 548,
        look: 'One tile sits a fingernail higher than its neighbours. The grout around it has been licked clean by damp air.',
      },
      {
        id: 'wardrobeMirror', label: 'mirrored wardrobe', kind: 'object', x: 986, y: 190, w: 176, h: 362, walkX: 1040,
        look: 'The mirror holds a doubled corridor and a doubled you. Along its edge, pencil marks measure someone taller than Aksa.',
      },
      {
        id: 'barredWindow', label: 'barred window', kind: 'object', x: 506, y: 140, w: 190, h: 204, walkX: 565,
        look: 'Through the bars: banana leaves, cart canvas and one slice of roof. Rain beads every bar except the middle one.',
      },
      {
        id: 'radioDesk', label: 'radio desk', kind: 'object', x: 672, y: 278, w: 244, h: 112, walkX: 760,
        look: 'Schematics, a solderless radio and a tide table share the desk. Aksa drew the laundry pulley as if it were an instrument.',
      },
      {
        id: 'ceilingLeak', label: 'ceiling leak', kind: 'object', x: 372, y: 102, w: 176, h: 160, walkX: 445,
        look: 'The ceiling blot blooms like brown ink. Every seventh drip lands outside the bucket, deliberate as a bad conscience.',
      },
      { id: 'roomDoor', label: 'door to corridor', kind: 'exit', target: 'corridor', x: 8, y: 230, w: 112, h: 348, walkX: 90 },
    ],
  },

  alley: {
    title: 'Back alley',
    subtitle: 'gang belakang · banana leaves and cart canvas',
    floorY: 620,
    entryX: 170,
    palette: { sky: '#061a20', wall: '#243f36', warm: '#cc833e', wet: '#102828' },
    hotspots: [
      {
        id: 'bananaTree', label: 'banana tree', kind: 'object', x: 72, y: 120, w: 252, h: 432, walkX: 236,
        look: 'Rain makes the banana leaves applaud. Their purple flower nods low, heavy enough to hide a secret from the alley.',
      },
      {
        id: 'wedangCart', label: 'wedang cart', kind: 'object', x: 734, y: 388, w: 288, h: 184, walkX: 838,
        look: 'The wedang cart waits under patched canvas. Its little winch crank is locked in rust, too useful to be accidental.',
      },
      {
        id: 'orangeCat', label: 'orange cat', kind: 'object', x: 526, y: 548, w: 130, h: 72, walkX: 568,
        look: 'The orange cat has one dry paw and three opinions. It keeps looking from you to the banana flower.',
      },
      {
        id: 'gutterPipe', label: 'gutter pipe', kind: 'object', x: 1078, y: 96, w: 92, h: 470, walkX: 1070,
        look: 'The pipe plays the roof in small metallic syllables. Between bursts of water, something inside clicks twice, then once.',
      },
      {
        id: 'chalkWall', label: 'chalk marks', kind: 'object', x: 536, y: 256, w: 158, h: 184, walkX: 605,
        look: 'Chalk tally marks climb the wall: two strokes, one stroke, three. A fourth group is smeared into a white wing.',
      },
      {
        id: 'crateStack', label: 'crate stack', kind: 'object', x: 278, y: 462, w: 126, h: 120, walkX: 330,
        look: 'Crates stamped TEA — HOLD AT DAWN lean under a sheet of plastic. One has fresh heel marks on its lid.',
      },
      {
        id: 'damasAlley', label: 'Damas', kind: 'character', character: 'damas', x: 663, y: 418, w: 102, h: 166, walkX: 690,
        when: (state) => state.flags.tapeHeard && !state.flags.crankTaken,
        look: 'Damas guards the cart from the rain and pretends he is not guarding it from you.',
      },
      { id: 'backDoor', label: 'back door', kind: 'exit', target: 'kitchen', x: 402, y: 272, w: 126, h: 312, walkX: 446 },
    ],
  },

  rooftop: {
    title: 'Rooftop',
    subtitle: 'atap · wet concrete over a city holding its breath',
    floorY: 610,
    entryX: 190,
    palette: { sky: '#071b27', wall: '#233e44', warm: '#dda44e', wet: '#122d33' },
    hotspots: [
      {
        id: 'waterTank', label: 'water tank', kind: 'object', x: 88, y: 198, w: 254, h: 318, walkX: 260,
        look: 'The tank drumskin booms softly in the rain. Someone chalked a small 13 where only the roof could read it.',
      },
      {
        id: 'laundryPulley', label: 'laundry pulley', kind: 'object', x: 478, y: 178, w: 290, h: 272, walkX: 612,
        look: 'The pulley frame is part clothesline, part homemade crane. Its socket is empty, polished by a handle that is not here.',
      },
      {
        id: 'antennaMast', label: 'radio antenna', kind: 'object', x: 986, y: 82, w: 180, h: 392, walkX: 1034,
        look: 'Aksa’s antenna leans into the weather, every wire humming at a frequency too low to hear and too persistent to ignore.',
      },
      {
        id: 'roofEdge', label: 'roof edge', kind: 'object', x: 748, y: 504, w: 412, h: 106, walkX: 870,
        look: 'Beyond the parapet, wet roofs step down toward the city. One alley window still burns warm in the dark.',
      },
      {
        id: 'signalFrame', label: 'signal frame', kind: 'object', x: 820, y: 158, w: 156, h: 306, walkX: 872,
        look: 'The signal frame waits above the laundry lines: a hook, a pulley wheel and a small brass plaque reading LENTERA — lantern.',
      },
      {
        id: 'ventCap', label: 'vent cap', kind: 'object', x: 378, y: 452, w: 90, h: 104, walkX: 420,
        look: 'The vent cap spins in nervous bursts, throwing rain from its rim like a dog shaking water from its ears.',
      },
      {
        id: 'solarLamp', label: 'solar lamp', kind: 'object', x: 238, y: 452, w: 94, h: 108, walkX: 276,
        look: 'The little solar lamp is exhausted after midnight. Its cloudy cell still catches lightning and keeps it for one pale second.',
      },
      {
        id: 'ningrumRooftop', label: 'Ningrum', kind: 'character', character: 'ningrum', x: 573, y: 418, w: 102, h: 166, walkX: 548,
        when: (state) => state.flags.roofDoorOpen && !state.flags.roofSignalRaised,
        look: 'Ningrum followed without being asked. Her raincoat hood is up; her eyes are already on the signal frame.',
      },
      { id: 'stairwell', label: 'stairwell', kind: 'exit', target: 'corridor', x: 356, y: 342, w: 156, h: 252, walkX: 430 },
    ],
  },
};

export function hotspotsFor(sceneId, state) {
  const scene = SCENES[sceneId];
  if (!scene) return [];
  return scene.hotspots.filter((hotspot) => !hotspot.when || hotspot.when(state));
}

export function contentCounts() {
  const interactives = new Set();
  for (const scene of Object.values(SCENES)) {
    for (const hotspot of scene.hotspots) {
      if (hotspot.kind !== 'exit') interactives.add(hotspot.id);
    }
  }
  return {
    scenes: SCENE_ORDER.length,
    hotspots: interactives.size,
    inventoryPuzzles: 9,
    memoryDialogues: 9,
    notebookClues: 41,
    chains: 4,
  };
}
