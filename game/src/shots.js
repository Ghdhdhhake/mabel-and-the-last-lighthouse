// Screenshot staging behind ?shot=cover|room|lamp|ending (with &seed=N).
// Each shot plays the real game forward into a chosen state — real scenes,
// real inventory, real dialogue — then paints it, so the screenshots are
// honest renders of the game's own code.
import { giveItem, setFlag } from './state.js';
import { say, sayLines } from './dialogue.js';

function baseShot(state, scene, x) {
  state.title = false;
  state.scene = scene;
  state.mabel.x = x;
  state.mabel.targetX = x;
  state.mabel.walking = false;
  state.mabel.face = 1;
  state.selected = null;
  state.pendingAction = null;
  state.transition = null;
}

export function stageShot(state, name) {
  if (name === 'cover') {
    // The cover: the shore at dusk, Mabel mid-scene, two objects in the
    // inventory, a dialogue line, and the hotspots glinting.
    baseShot(state, 'shore', 640);
    setFlag(state, 'keyFound');
    setFlag(state, 'fishTaken');
    giveItem(state, 'fish');
    giveItem(state, 'oil-can');
    say(state, '', 'The lamp is dark — and the Wayfarer is out there in the storm.');
    state.dialogue.shown = state.dialogue.lines[0];
    state.dialogue.typing = false;
  } else if (name === 'room') {
    // The keeper's room: Barnacle on the stairs, mid-conversation.
    baseShot(state, 'room', 760);
    state.mabel.face = -1;
    setFlag(state, 'oilTaken');
    setFlag(state, 'matchesTaken');
    giveItem(state, 'oil-can');
    giveItem(state, 'matches');
    say(state, 'Barnacle', '“Mrrp. The stairs are mine, human. Bring tribute.”');
    state.dialogue.shown = state.dialogue.lines[0];
    state.dialogue.typing = false;
  } else if (name === 'lamp') {
    // The lamp room, oiled and wound, one match away from the ending.
    baseShot(state, 'lamp', 500);
    setFlag(state, 'lampOiled');
    setFlag(state, 'crankAttached');
    setFlag(state, 'wickRaised');
    setFlag(state, 'handleTaken');
    giveItem(state, 'crank-handle');
    giveItem(state, 'matches');
    say(state, '', 'Oiled, wick raised, ready. It only wants a match now.');
    state.dialogue.shown = state.dialogue.lines[0];
    state.dialogue.typing = false;
  } else if (name === 'ending') {
    // The ending: the beam sweeping out, the ship turning for home.
    baseShot(state, 'ending', 640);
    setFlag(state, 'lampLit');
    giveItem(state, 'matches');
    giveItem(state, 'crank-handle');
    sayLines(state, 'Barnacle', [
      '“Not bad for one night\u2019s work, Keeper.”',
      'The beam sweeps out — and far below, the Wayfarer turns for home.',
    ]);
    state.dialogue.shown = state.dialogue.lines[0];
    state.dialogue.typing = false;
  }
}
