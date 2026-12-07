// The dialogue bar: narration and NPC speech, typed out one letter at a time.
// A line is { speaker, text }. The bar shows the speaker's name when there is one.
/** Show a line at once, already fully typed — for lines the player did not
 *  ask for (the opening line), so no click is ever eaten by typing. */
export function sayInstant(state, speaker, text) {
  state.dialogue.speaker = speaker;
  state.dialogue.lines = [text];
  state.dialogue.shown = text;
  state.dialogue.typing = false;
  state.dialogue.done = false;
  announce(text);
}

export function say(state, speaker, text) {
  state.dialogue.speaker = speaker;
  state.dialogue.lines = [text];
  state.dialogue.shown = '';
  state.dialogue.typing = true;
  state.dialogue.done = false;
  announce(text);
}

export function sayLines(state, speaker, lines) {
  state.dialogue.speaker = speaker;
  state.dialogue.lines = lines.slice();
  state.dialogue.shown = '';
  state.dialogue.typing = true;
  state.dialogue.done = false;
  announce(lines[0] ?? '');
}

/** Advance the typing by dt seconds; returns true while still typing. */
export function tickDialogue(state, dt) {
  const d = state.dialogue;
  if (!d.typing) return false;
  const current = d.lines[0] ?? '';
  const speed = 55; // characters per second
  d.shown = current.slice(0, d.shown.length + Math.max(1, Math.floor(speed * dt)));
  if (d.shown.length >= current.length) {
    d.shown = current;
    d.typing = false;
  }
  return d.typing;
}

/** Click the bar while typing: finish the line at once. Click again: next line. */
export function advanceDialogue(state) {
  const d = state.dialogue;
  if (d.typing) {
    d.shown = d.lines[0] ?? '';
    d.typing = false;
    return true;
  }
  d.lines.shift();
  if (d.lines.length === 0) {
    d.speaker = '';
    d.shown = '';
    d.done = true;
    return false;
  }
  d.shown = '';
  d.typing = true;
  announce(d.lines[0]);
  return true;
}

export function dialogueActive(state) {
  const d = state.dialogue;
  return d.typing || d.lines.length > 0;
}

/** Keep the screen-reader status line in step with the dialogue bar. */
function announce(text) {
  const el = document.getElementById('status');
  if (el) el.textContent = text;
}
