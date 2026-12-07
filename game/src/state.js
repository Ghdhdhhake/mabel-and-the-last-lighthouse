// Game state: the single source of truth for Mabel's adventure.
// Scenes: 'shore' | 'room' | 'lamp' | 'ending'. Flags remember what Mabel
// (and Barnacle the cat) have done, so the story answers back.
export const SCENES = ['shore', 'room', 'lamp'];

export const ITEMS = {
  'brass-key': { name: 'Brass Key', blurb: 'Warm from the doormat.' },
  fish: { name: 'Smoked Fish', blurb: 'Barnacle\u2019s favourite. Probably.' },
  'oil-can': { name: 'Oil Can', blurb: 'Heavy. Sloshes when shaken.' },
  matches: { name: 'Matches', blurb: 'Three left. Strike carefully.' },
  'crank-handle': { name: 'Crank Handle', blurb: 'Fits the winding crank.' },
};

export function newGameState() {
  return {
    scene: 'shore',
    title: true, // title screen until the first click
    mabel: { x: 300, y: 470, targetX: 300, walking: false, face: 1 },
    inventory: [],
    selected: null, // id of the inventory item in hand, or null
    flags: {
      doorUnlocked: false,
      keyFound: false,
      fishTaken: false,
      oilTaken: false,
      matchesTaken: false,
      drawerOiled: false,
      handleTaken: false,
      catFed: false,
      catPetted: false,
      catMoved: false,
      lampOiled: false,
      crankAttached: false,
      wickRaised: false,
      lampLit: false,
      seagullTalked: false,
      logbookRead: false,
      won: false,
    },
    // dialogue bar state
    dialogue: {
      speaker: '',
      lines: [],
      shown: '',
      typing: false,
      done: false,
    },
    // one-shot narration for the walk-then-act queue
    pendingAction: null,
    // ambient bits each scene can animate
    time: 0,
    rain: [],
    gulls: [{ x: 900, y: 90, vx: -22 }],
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}

export function setFlag(state, flag) {
  state.flags[flag] = true;
}
