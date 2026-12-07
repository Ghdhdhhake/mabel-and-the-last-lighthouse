// Bootstrap and game loop: input, walking, the walk-then-act queue, and the
// per-frame paint. Mabel walks to what you click, then uses it — walking and
// using answer at once, never one after the other.
import { newGameState, hasItem, ITEMS } from './state.js';
import { paintGame, W, H, SCENE_H, DIALOGUE_Y, INVENTORY_Y } from './paint.js';
import { hotspotAt, inventorySlotAt } from './scenes.js';
import { advanceDialogue, dialogueActive, say, sayInstant, tickDialogue } from './dialogue.js';
import { interactWithHotspot, enterScene } from './puzzles.js';
import { stageShot } from './shots.js';
import { playClick, toggleMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// A read-only handle for play-testing (and nothing else): the live state.
Object.defineProperty(window, '__game', { get: () => state });

let state = newGameState();
let hover = null; // { id, x, y, cursor }
let mouse = { x: W / 2, y: H / 2 };
let lastTime = performance.now();
let shotMode = false;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  shotMode = true;
  stageShot(state, shot);
}

function toCanvas(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * W,
    y: ((clientY - rect.top) / rect.height) * H,
  };
}

function updateHover() {
  if (state.title || state.scene === 'ending') {
    hover = { id: null, x: mouse.x, y: mouse.y, cursor: null };
    return;
  }
  const spot = hotspotAt(state, mouse.x, mouse.y);
  if (spot) {
    const verb = state.selected ? `Use ${ITEMS[state.selected].name}` : spot.verb;
    hover = { id: spot.id, x: mouse.x, y: mouse.y, cursor: verb };
    return;
  }
  if (mouse.y >= INVENTORY_Y) {
    const slot = inventorySlotAt(mouse.x, mouse.y);
    if (slot && state.inventory[slot.index]) {
      const id = state.inventory[slot.index];
      hover = {
        id: null, x: mouse.x, y: mouse.y,
        cursor: state.selected === id ? 'Put away' : `Use ${ITEMS[id].name}`,
      };
      return;
    }
  }
  hover = { id: null, x: mouse.x, y: mouse.y, cursor: null };
}

function walkMabelTo(x) {
  state.mabel.targetX = Math.max(60, Math.min(W - 60, x));
  state.mabel.face = state.mabel.targetX >= state.mabel.x ? 1 : -1;
  state.mabel.walking = true;
}

function onClick(clientX, clientY) {
  const { x, y } = toCanvas(clientX, clientY);
  if (state.title) {
    state.title = false;
    playClick();
    sayInstant(state, '', 'Dusk on the point. The great lamp is dark — and somewhere out in the storm, the Wayfarer is coming in.');
    return;
  }
  if (state.scene === 'ending') {
    // The ending's lines come first: let the player read them before a
    // click anywhere else starts a new game.
    if (state.dialogue.typing) {
      advanceDialogue(state);
      return;
    }
    if (y >= DIALOGUE_Y && y < INVENTORY_Y) {
      advanceDialogue(state);
      return;
    }
    state = newGameState();
    state.title = false;
    sayInstant(state, '', 'Dusk on the point. The great lamp is dark — and somewhere out in the storm, the Wayfarer is coming in.');
    return;
  }
  // A click while a line is typing finishes the line; a click on the
  // dialogue bar moves to the next line. Other clicks act on the world.
  if (state.dialogue.typing) {
    advanceDialogue(state);
    return;
  }
  if (y >= DIALOGUE_Y && y < INVENTORY_Y) {
    advanceDialogue(state);
    return;
  }
  if (y >= INVENTORY_Y) {
    const slot = inventorySlotAt(x, y);
    if (slot && state.inventory[slot.index]) {
      const id = state.inventory[slot.index];
      state.selected = state.selected === id ? null : id;
      playClick();
    }
    return;
  }
  const spot = hotspotAt(state, x, y);
  if (spot) {
    walkMabelTo(spot.walkTo);
    state.pendingAction = () => interactWithHotspot(state, spot);
    return;
  }
  // Bare ground: walk there, and put away whatever is in hand.
  state.selected = null;
  state.pendingAction = null;
  walkMabelTo(x);
}

canvas.addEventListener('mousemove', (e) => {
  mouse = toCanvas(e.clientX, e.clientY);
  updateHover();
});
canvas.addEventListener('click', (e) => onClick(e.clientX, e.clientY));
canvas.addEventListener('mouseleave', () => {
  hover = null;
});

window.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '5') {
    const idx = Number(e.key) - 1;
    const id = state.inventory[idx];
    if (id) {
      state.selected = state.selected === id ? null : id;
      playClick();
    }
  } else if (e.key === 'Escape') {
    state.selected = null;
  } else if (e.key === 'm' || e.key === 'M') {
    toggleMuted();
  }
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  state.time += dt;

  // Mabel walks toward her target, then does the queued action.
  const m = state.mabel;
  const dx = m.targetX - m.x;
  if (Math.abs(dx) > 4) {
    m.walking = true;
    m.x += Math.sign(dx) * Math.min(Math.abs(dx), 260 * dt);
  } else {
    m.walking = false;
    if (state.pendingAction) {
      const action = state.pendingAction;
      state.pendingAction = null;
      action();
    }
  }

  tickDialogue(state, dt);

  // Scene changes wait until the current lines have been read.
  if (state.transition && !dialogueActive(state)) {
    const next = state.transition;
    state.transition = null;
    enterScene(state, next);
  }

  updateHover();
  paintGame(ctx, state, hover);
  requestAnimationFrame(frame);
}

// First paint, then the loop. In shot mode the flag tells the screenshot
// script the staged scene is ready.
paintGame(ctx, state, hover);
requestAnimationFrame(frame);
if (shotMode) {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  });
}
