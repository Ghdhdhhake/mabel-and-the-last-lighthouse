// Tiny synthesised sounds, made with WebAudio — no audio files, no network.
// Everything is created on the first user gesture so browsers allow it.
let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, startAt, dur, type, vol, slideTo) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + startAt);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + startAt + dur);
  gain.gain.setValueAtTime(0.0001, ac.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(vol, ac.currentTime + startAt + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startAt + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + startAt);
  osc.stop(ac.currentTime + startAt + dur + 0.05);
}

/** A soft click for hotspot presses. */
export function playClick() {
  tone(620, 0, 0.07, 'triangle', 0.12);
}

/** A bright two-note chime when Mabel picks something up. */
export function playPickup() {
  tone(660, 0, 0.12, 'sine', 0.16);
  tone(990, 0.09, 0.18, 'sine', 0.14);
}

/** A low wooden knock for a locked door or a stuck drawer. */
export function playKnock() {
  tone(140, 0, 0.09, 'square', 0.1);
  tone(110, 0.1, 0.12, 'square', 0.09);
}

/** The lamp catching: a rising arpeggio, then a warm held note. */
export function playLampLit() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, 'sine', 0.15));
  tone(1319, 0.4, 0.9, 'sine', 0.08);
}

/** A short sad slide for when something cannot be done. */
export function playNope() {
  tone(220, 0, 0.16, 'sawtooth', 0.05, 160);
}
