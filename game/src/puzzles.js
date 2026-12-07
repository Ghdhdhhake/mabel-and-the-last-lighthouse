// The puzzle rules: what happens when Mabel clicks a hotspot, with or without
// an inventory item in hand. Puzzles follow the story: the door needs its key,
// the cat needs his fish, the drawer needs oil, the lamp needs oil, a raised
// wick and a match — in that order.
import { say, sayLines } from './dialogue.js';
import { giveItem, hasItem, setFlag } from './state.js';
import { SCENE_ENTRANCES } from './scenes.js';
import { playClick, playKnock, playLampLit, playNope, playPickup } from './audio.js';

export function enterScene(state, scene) {
  state.scene = scene;
  state.mabel.x = SCENE_ENTRANCES[scene];
  state.mabel.targetX = SCENE_ENTRANCES[scene];
  state.mabel.face = 1;
  state.mabel.walking = false;
  state.selected = null;
  if (scene === 'room') {
    say(state, '', 'Inside at last. Oil, woodsmoke, and the smell of rain through the walls.');
  } else if (scene === 'lamp') {
    say(state, '', 'The lamp room. The great lamp stands dark in its brass cage, waiting.');
  } else if (scene === 'ending') {
    sayLines(state, 'Barnacle', [
      '“Not bad for one night\u2019s work, Keeper.”',
      'The beam sweeps out — and far below, the Wayfarer turns for home.',
    ]);
  }
}

/** A click on a hotspot, with the currently selected item (or null). */
export function interactWithHotspot(state, spot) {
  const item = state.selected;
  if (item) {
    useItemOnHotspot(state, item, spot);
    return;
  }
  playClick();
  const f = state.flags;
  switch (spot.id) {
    case 'door':
      if (f.doorUnlocked) {
        enterScene(state, 'room');
        return;
      }
      if (hasItem(state, 'brass-key')) {
        setFlag(state, 'doorUnlocked');
        playPickup();
        sayLines(state, '', [
          'The brass key turns with a satisfying clunk.',
          'The door swings open on warm lamplight and woodsmoke.',
        ]);
        // main.js moves Mabel through once the lines have been read.
        state.transition = 'room';
      } else {
        playKnock();
        say(state, '', 'Locked. The keeper\u2019s key must be around here somewhere.');
      }
      return;
    case 'doormat':
      if (!f.keyFound) {
        setFlag(state, 'keyFound');
        giveItem(state, 'brass-key');
        playPickup();
        say(state, '', 'Under the doormat: the brass key, warm from the house. Of course.');
      } else {
        say(state, '', 'Nothing but damp coir and one very old boot print.');
      }
      return;
    case 'rowboat':
      if (!f.fishTaken) {
        setFlag(state, 'fishTaken');
        giveItem(state, 'fish');
        playPickup();
        say(state, '', 'A smoked fish, wrapped in paper, forgotten in the boat. Lunch — or leverage.');
      } else {
        say(state, '', 'The boat rocks in the shallows. Nothing left in it but rainwater.');
      }
      return;
    case 'seagull':
      if (!f.seagullTalked) {
        setFlag(state, 'seagullTalked');
        say(state, 'Seagull', '“Kree! Kree!” Translation: the lamp is out, the lamp is out, the lamp is out.');
      } else {
        say(state, 'Seagull', '“Kree.” It eyes the rowboat, then the lighthouse. Even the birds know.');
      }
      return;
    case 'lantern-post':
      say(state, '', 'The post lamp still burns, small and stubborn against the dark. Small comforts.');
      return;
    case 'mantel':
      if (!f.matchesTaken) {
        setFlag(state, 'matchesTaken');
        giveItem(state, 'matches');
        playPickup();
        say(state, '', 'A box of matches on the mantel. Three left. Strike carefully.');
      } else {
        say(state, '', 'The mantel is bare now, apart from a clock that stopped in 1962.');
      }
      return;
    case 'workbench':
      if (!f.oilTaken) {
        setFlag(state, 'oilTaken');
        giveItem(state, 'oil-can');
        playPickup();
        say(state, '', 'On the bench: the oil can, full and heavy. The lamp drinks a lot.');
      } else {
        say(state, '', 'Oil, rags, and a drawer that hasn\u2019t moved in years. The drawer, Mabel. The drawer.');
      }
      return;
    case 'drawer':
      if (!f.drawerOiled) {
        playKnock();
        say(state, '', 'Stuck fast. The wood has swollen with damp. It needs something slippery.');
      } else if (!f.handleTaken) {
        setFlag(state, 'handleTaken');
        giveItem(state, 'crank-handle');
        playPickup();
        say(state, '', 'The drawer glides open: a crank handle, brass, made for the winding crank upstairs.');
      } else {
        say(state, '', 'Empty now, except for lint and one very old biscuit. Barnacle eyes the biscuit.');
      }
      return;
    case 'logbook':
      if (!f.logbookRead) {
        setFlag(state, 'logbookRead');
        sayLines(state, 'Logbook', [
          '“Oct 12 — The crank handle lives in the drawer. The drawer sticks. Oil it.”',
          '“Oct 13 — The lamp drinks oil, not wishes. Raise the wick before you strike.”',
        ]);
      } else {
        say(state, 'Logbook', '“Oct 14 — If you are reading this, the storm is here. Light it, Mabel.”');
      }
      return;
    case 'cat':
      talkToBarnacle(state);
      return;
    case 'stairs':
      if (!f.catMoved) {
        say(state, 'Barnacle', '“Mrrp.” Barnacle is asleep across the steps. He does not move for anyone. Anyone without fish, anyway.');
      } else {
        enterScene(state, 'lamp');
      }
      return;
    case 'fireplace':
      say(state, '', 'The fire mutters to itself. It is the only warm thing in the house tonight.');
      return;
    case 'great-lamp':
      describeLamp(state);
      return;
    case 'crank':
      turnCrank(state);
      return;
    case 'window-left':
    case 'window-right':
      say(state, '', 'Rain hammers the glass. Out past the breakers, the Wayfarer\u2019s lights bob in the dark.');
      return;
    default:
      say(state, '', 'Nothing to do with that, just yet.');
  }
}

/** Barnacle the cat: an NPC who remembers what Mabel did. */
export function talkToBarnacle(state) {
  const f = state.flags;
  if (f.catFed) {
    if (f.lampLit) {
      say(state, 'Barnacle', '“See? Told you. I\u2019m keeping the warm spot by the lamp now. Don\u2019t argue.”');
    } else {
      say(state, 'Barnacle', '“Mrrp. The lamp drinks oil, not wishes. And the drawer sticks — oil it. I said what I said.”');
    }
    return;
  }
  if (!f.catPetted) {
    setFlag(state, 'catPetted');
    say(state, 'Barnacle', 'Barnacle allows exactly one ear scratch. “The stairs are mine, human. Bring tribute.”');
  } else {
    say(state, 'Barnacle', 'Barnacle is guarding the stairs. He looks pointedly at your hands. (He is looking for fish.)');
  }
}

/** Using an inventory item on a hotspot. */
export function useItemOnHotspot(state, item, spot) {
  const f = state.flags;
  state.selected = null;
  if (spot.id === 'cat' && item === 'fish') {
    setFlag(state, 'catFed');
    setFlag(state, 'catMoved');
    playPickup();
    sayLines(state, 'Barnacle', [
      'Barnacle takes the fish with great dignity, eats it in four bites, and yawns.',
      '“Mrrp. The stairs are yours. The lamp drinks oil, not wishes — and the drawer sticks. Oil it.”',
    ]);
    return;
  }
  if (spot.id === 'drawer' && item === 'oil-can') {
    if (f.drawerOiled) {
      say(state, '', 'The drawer is oiled already. It glides like a dream. A sticky dream, but a dream.');
      return;
    }
    setFlag(state, 'drawerOiled');
    playPickup();
    say(state, '', 'You work a little oil into the drawer runners. It gives — just a crack. Enough.');
    return;
  }
  if (spot.id === 'great-lamp' && item === 'oil-can') {
    if (f.lampOiled) {
      say(state, '', 'The lamp is full. Any more and you\u2019d be mopping oil off the floor.');
      return;
    }
    setFlag(state, 'lampOiled');
    playPickup();
    say(state, '', 'You pour the oil in, slow and steady. The lamp drinks it down, ready.');
    return;
  }
  if (spot.id === 'great-lamp' && item === 'matches') {
    if (!f.lampOiled) {
      playNope();
      say(state, '', 'Dry as a bone. A match here would only make a smell. Oil first.');
      return;
    }
    if (!f.wickRaised) {
      playNope();
      say(state, '', 'The wick is down low — the flame would drown. Raise it with the crank first.');
      return;
    }
    setFlag(state, 'lampLit');
    playLampLit();
    sayLines(state, '', [
      'The match catches. The wick takes. Light blooms in the glass — gold, then white.',
      'Somewhere below, the beam is already sweeping out to sea.',
    ]);
    // main.js moves Mabel to the ending once the lines have been read.
    state.transition = 'ending';
    return;
  }
  if (spot.id === 'crank' && item === 'crank-handle') {
    if (f.crankAttached) {
      say(state, '', 'The handle is already on the crank, snug as a handshake.');
      return;
    }
    setFlag(state, 'crankAttached');
    playPickup();
    say(state, '', 'The handle slots onto the crank with a click. Now it can be turned.');
    return;
  }
  if (spot.id === 'door' && item === 'brass-key') {
    interactWithHotspot(state, { ...spot, id: 'door' });
    return;
  }
  playNope();
  say(state, '', 'That doesn\u2019t work here. Mabel pockets the idea for later.');
}

/** What Mabel says about the great lamp when clicked with empty hands. */
function describeLamp(state) {
  const f = state.flags;
  if (f.lampLit) {
    say(state, '', 'The lamp burns bright and steady. The beam is out there, doing its work.');
    return;
  }
  if (!f.lampOiled) {
    say(state, '', 'The great lamp, dark and dry. It needs oil before anything else.');
  } else if (!f.wickRaised) {
    say(state, '', 'Oiled and waiting. But the wick is down low — the crank raises it.');
  } else {
    say(state, '', 'Oiled, wick raised, ready. It only wants a match now.');
  }
}

/** Turning the winding crank by hand. */
function turnCrank(state) {
  const f = state.flags;
  if (!f.crankAttached) {
    playKnock();
    say(state, '', 'The crank is missing its handle. Something to grip it with would help.');
    return;
  }
  if (!f.wickRaised) {
    setFlag(state, 'wickRaised');
    playPickup();
    say(state, '', 'You wind the crank. The wick creeps up, click by click, into place.');
    return;
  }
  say(state, '', 'The wick is as high as it goes. The crank spins free now.');
}
