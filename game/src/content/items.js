export const ITEM_ORDER = [
  'bambooSkewer',
  'key13',
  'ceramicFuse',
  'coconutOil',
  'ledgerScrap',
  'cassetteTape',
  'brassCrank',
  'roofKey',
  'signalLantern',
];

export const ITEMS = {
  bambooSkewer: {
    name: 'bamboo skewer',
    slot: 'skewer',
    tint: '#c99b55',
    description: 'A springy satay skewer, long enough for a place fingers should never go.',
  },
  key13: {
    name: 'key stamped 13',
    slot: 'key 13',
    tint: '#d9ad55',
    description: 'Bent brass, warm from the drain water, with 13 punched deep into its bow.',
  },
  ceramicFuse: {
    name: 'ceramic fuse',
    slot: 'fuse',
    tint: '#e8ddc1',
    description: 'An old ceramic fuse, wrapped in blue thread and kept dry inside a spice tin.',
  },
  coconutOil: {
    name: 'coconut oil',
    slot: 'oil',
    tint: '#e6c06d',
    description: 'A small bottle of kitchen oil, fragrant enough to quiet rust and complaints.',
  },
  ledgerScrap: {
    name: 'waxed ledger scrap',
    slot: 'ledger',
    tint: '#d6c48d',
    description: 'A torn accounts-page corner, waxed against damp and punched through with pinholes.',
  },
  cassetteTape: {
    name: 'cassette for Laras',
    slot: 'cassette',
    tint: '#4c6d6d',
    description: 'Hand-labelled in Aksa’s careful print: FOR LARAS — WHEN THE ROOF IS QUIET.',
  },
  brassCrank: {
    name: 'brass winch crank',
    slot: 'crank',
    tint: '#a96935',
    description: 'The removable handle from the wedang cart winch, heavy and newly oiled.',
  },
  roofKey: {
    name: 'silver roof key',
    slot: 'roof key',
    tint: '#c8d8cf',
    description: 'A narrow silver key wrapped in banana fibre, tagged ATAP in pencil.',
  },
  signalLantern: {
    name: 'signal lantern',
    slot: 'lantern',
    tint: '#e0a948',
    description: 'A folding storm lantern with one red pane and one clear pane, small but bright.',
  },
};

export function itemDisplayName(itemId) {
  return ITEMS[itemId]?.name ?? itemId;
}

export function itemIconSvg(itemId) {
  const stroke = ITEMS[itemId]?.tint ?? '#d9ad55';
  const common = `fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
  const body = {
    bambooSkewer: `<path ${common} d="M7 45 L47 7"/><path ${common} d="M38 7 l8 8"/><path ${common} d="M11 40 l5 5"/>`,
    key13: `<circle ${common} cx="19" cy="22" r="9"/><path ${common} d="M26 28 L45 47"/><path ${common} d="M38 40 l6-5 M34 36 l5-4"/><text x="15" y="27" font-size="11" fill="${stroke}" font-family="Georgia">13</text>`,
    ceramicFuse: `<rect ${common} x="14" y="17" width="28" height="22" rx="6"/><path ${common} d="M9 23 h5 M42 23 h5 M18 17 v-5 M32 17 v-5"/><path ${common} d="M19 29 q7-8 14 0"/>`,
    coconutOil: `<path ${common} d="M20 10 h12 v7 q7 4 7 13 v12 q0 6-8 6 h-10 q-8 0-8-6 V30 q0-9 7-13z"/><path ${common} d="M20 30 q6 5 12 0 q5-4 7 1"/>`,
    ledgerScrap: `<path ${common} d="M12 8 h25 l7 8 v30 H12z"/><path ${common} d="M37 8 v9 h7"/><path ${common} d="M17 21 h20 M17 28 h18 M17 35 h14"/><circle fill="${stroke}" cx="20" cy="42" r="1.5"/><circle fill="${stroke}" cx="27" cy="42" r="1.5"/>`,
    cassetteTape: `<rect ${common} x="8" y="14" width="40" height="29" rx="3"/><circle ${common} cx="21" cy="28" r="5"/><circle ${common} cx="35" cy="28" r="5"/><path ${common} d="M15 39 l5-6 h16 l5 6"/>`,
    brassCrank: `<path ${common} d="M12 42 h18"/><circle ${common} cx="30" cy="42" r="5"/><path ${common} d="M30 37 L38 17"/><circle ${common} cx="40" cy="13" r="5"/>`,
    roofKey: `<circle ${common} cx="18" cy="20" r="7"/><path ${common} d="M23 26 L43 46"/><path ${common} d="M35 38 l7-6 M31 34 l5-5"/><path ${common} d="M10 32 q8 8 17 3"/>`,
    signalLantern: `<path ${common} d="M18 20 q10-13 20 0"/><path ${common} d="M15 23 h26 l4 21 H11z"/><path ${common} d="M22 23 v21 M34 23 v21"/><path fill="${stroke}" opacity=".45" d="M23 28 q5-8 10 0 v11 H23z"/>`,
  }[itemId] ?? `<path ${common} d="M12 12 h32 v32 H12z"/>`;
  return `<svg viewBox="0 0 56 56" role="img" aria-label="${ITEMS[itemId]?.name ?? 'item'}">${body}</svg>`;
}
