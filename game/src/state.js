// state.js — the whole memory of the game in one small object:
// where Wren is standing, what has happened, and what is in the
// satchel. Everything else reads or nudges this; nothing else
// keeps secrets.

export const ITEMS = {
  feather: { name: 'Lucky feather', tint: '#eef3ee', accent: '#7fb069' },
  fish: { name: 'Jetty fish', tint: '#b9d6de', accent: '#e07a5f' },
  key: { name: 'Brass key', tint: '#e9b949', accent: '#8a6420' },
  oilcan: { name: 'Oil can', tint: '#5d8a99', accent: '#2c4a54' },
  matches: { name: 'Matches', tint: '#c96f4a', accent: '#f2d492' },
};

export const state = {
  scene: 'shore',
  flags: {},
  inventory: [],
  held: null,
  // Puzzle progress, 0..4: gull fed, cottage open, lamp filled,
  // lamp lit. The mail boat reads this to decide how close it is.
  solved: 0,
  lampLit: false,
  ended: false,
};

export function resetState() {
  state.scene = 'shore';
  state.flags = {};
  state.inventory = [];
  state.held = null;
  state.solved = 0;
  state.lampLit = false;
  state.ended = false;
}

export function flag(name) {
  return state.flags[name] === true;
}

export function setFlag(name) {
  state.flags[name] = true;
}

export function has(item) {
  return state.inventory.includes(item);
}

export function give(item) {
  if (!has(item)) state.inventory.push(item);
  if (state.held === null) state.held = null;
}

export function take(item) {
  state.inventory = state.inventory.filter((held) => held !== item);
  if (state.held === item) state.held = null;
}
