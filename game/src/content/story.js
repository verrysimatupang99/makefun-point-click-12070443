export const OBJECTIVES = [
  {
    id: 'enter13',
    number: 1,
    chain: 'Chain 1 · the key below the runoff',
    text: 'Find a way into Room 13 before dawn reaches the drain.',
    hint: 'Something brass flashes under the porch drain. A long thin tool could reach it.',
    doneFlag: 'room13Open',
  },
  {
    id: 'light13',
    number: 2,
    chain: 'Chain 2 · current for a careful voice',
    text: 'Restore power, then search Aksa’s room for what he could not carry.',
    hint: 'The corridor fuse box is missing its ceramic heart. Ibu Tien keeps household repairs in the kitchen.',
    doneFlag: 'tapeHeard',
  },
  {
    id: 'paperTrail',
    number: 3,
    chain: 'Chain 3 · paper, oil and silver',
    text: 'Decode Aksa’s paper trail and gather what the roof mechanism needs.',
    hint: 'Pinholes, chalk, banana fibre and a rusted cart winch belong to the same instructions.',
    doneFlag: 'roofDoorOpen',
  },
  {
    id: 'roofSignal',
    number: 4,
    chain: 'Chain 4 · the lantern above the city',
    text: 'Open the roof stair and raise the signal before the survey car arrives.',
    hint: 'The laundry pulley needs its crank; the signal frame needs the lantern hidden in Aksa’s room.',
    doneFlag: 'roofSignalRaised',
  },
];

export const OPENING_CLUES = [
  {
    id: 'emptyRoom',
    chain: 1,
    text: 'Aksa’s bed is made, his formal shoes are polished, and his room key is missing. People who vanish in a hurry do not polish shoes first.',
  },
];

export const ENDING_COPY = 'The lantern rises red-clear-red over the wet roofs. Three windows answer first, then the night watch’s whistle, then motorcycle lights threading the alley. Aksa is already on his way to the district archive with the true ledger; at dawn the survey car finds every tenant awake, every door open, and no empty room for them to erase.';

export const ENDING_TITLE = 'The House Answers Back';

export const WRONG_USE_LINES = {
  bambooSkewer: 'The skewer is useful for reaching narrow wet places, not for persuading this.',
  key13: 'The brass key knows one door in this house, and this is not it.',
  ceramicFuse: 'The fuse belongs where electricity can be coaxed back without burning the house down.',
  coconutOil: 'A drop of oil might help something metal move. This is already doing its best.',
  ledgerScrap: 'The scrap needs a flat place where its pinholes can line up with the past.',
  cassetteTape: 'The cassette needs a deck and power; shaking it only makes the tape inside nervous.',
  brassCrank: 'The crank is shaped for a socket with square shoulders and a stubborn history.',
  roofKey: 'The silver roof key is narrow, precise and entirely uninterested in this lock.',
  signalLantern: 'The lantern deserves height, weather and an audience. This spot offers only one of those.',
};

export const ITEM_FOUND_LINES = {
  bambooSkewer: 'Taken: a bamboo skewer. It flexes like a patient finger.',
  key13: 'Taken: the key stamped 13, cold and gritty from the drain.',
  ceramicFuse: 'Taken: a ceramic fuse wrapped in blue thread.',
  coconutOil: 'Taken: a small bottle of coconut oil.',
  ledgerScrap: 'Taken: the waxed ledger scrap, its pinholes sharp as tiny windows.',
  cassetteTape: 'Taken: the cassette labelled FOR LARAS.',
  brassCrank: 'Taken: the brass winch crank, finally free.',
  roofKey: 'Taken: the silver roof key from the banana flower.',
  signalLantern: 'Taken: Aksa’s folding signal lantern.',
};
