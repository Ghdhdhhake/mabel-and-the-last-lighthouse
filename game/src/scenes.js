// Scene definitions: every hotspot in the game — where it is, what it is
// called, what the cursor says about it, and where Mabel walks to use it.
// A hotspot's `hidden` test lets the scene change as the story moves.
export const SCENE_HOTSPOTS = {
  shore: [
    { id: 'door', x: 486, y: 396, w: 44, h: 76, label: 'Lighthouse Door', verb: 'Open', walkTo: 520 },
    { id: 'doormat', x: 462, y: 462, w: 76, h: 18, label: 'Doormat', verb: 'Look under', walkTo: 500 },
    { id: 'rowboat', x: 968, y: 452, w: 164, h: 56, label: 'Rowboat', verb: 'Look in', walkTo: 1020 },
    { id: 'seagull', x: 128, y: 366, w: 56, h: 40, label: 'Seagull', verb: 'Talk', walkTo: 220 },
    { id: 'lantern-post', x: 128, y: 348, w: 44, h: 128, label: 'Lantern Post', verb: 'Look', walkTo: 220 },
  ],
  room: [
    { id: 'mantel', x: 28, y: 276, w: 184, h: 26, label: 'Mantel', verb: 'Take', walkTo: 130 },
    { id: 'workbench', x: 420, y: 372, w: 280, h: 100, label: 'Workbench', verb: 'Look', walkTo: 560 },
    { id: 'drawer', x: 446, y: 428, w: 108, h: 40, label: 'Stuck Drawer', verb: 'Open', walkTo: 500 },
    { id: 'logbook', x: 782, y: 372, w: 76, h: 100, label: 'Logbook', verb: 'Read', walkTo: 820 },
    { id: 'cat', x: 1030, y: 415, w: 110, h: 56, label: 'Barnacle the Cat', verb: 'Talk', walkTo: 1010 },
    { id: 'stairs', x: 1096, y: 236, w: 150, h: 234, label: 'Stairs Up', verb: 'Climb', walkTo: 1120 },
    { id: 'fireplace', x: 56, y: 344, w: 128, h: 126, label: 'Fireplace', verb: 'Look', walkTo: 130 },
  ],
  lamp: [
    { id: 'great-lamp', x: 520, y: 168, w: 240, h: 260, label: 'The Great Lamp', verb: 'Use', walkTo: 640 },
    { id: 'crank', x: 896, y: 330, w: 130, h: 170, label: 'Winding Crank', verb: 'Turn', walkTo: 950 },
    { id: 'window-left', x: 96, y: 66, w: 170, h: 170, label: 'Storm Window', verb: 'Look', walkTo: 200 },
    { id: 'window-right', x: 1016, y: 66, w: 170, h: 170, label: 'Storm Window', verb: 'Look', walkTo: 1050 },
  ],
};

// Where Mabel stands when she arrives in a scene.
export const SCENE_ENTRANCES = {
  shore: 300,
  room: 240,
  lamp: 300,
};

// The inventory strip's slot rectangles, in canvas coordinates.
export const INVENTORY_SLOTS = [0, 1, 2, 3, 4].map((i) => ({
  index: i,
  x: 150 + i * 74,
  y: 652,
  w: 64,
  h: 56,
}));

/** The hotspot at canvas point (x, y) in this scene, or null. Where hotspots
 *  overlap (the drawer in the workbench, the doormat under the door), the
 *  smallest one wins, so every hotspot stays reachable. */
export function hotspotAt(state, x, y) {
  const spots = SCENE_HOTSPOTS[state.scene] ?? [];
  let best = null;
  let bestArea = Infinity;
  for (const spot of spots) {
    if (spot.hidden && spot.hidden(state)) continue;
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      const area = spot.w * spot.h;
      if (area < bestArea) {
        best = spot;
        bestArea = area;
      }
    }
  }
  return best;
}

/** The inventory slot at canvas point (x, y), or null. */
export function inventorySlotAt(x, y) {
  for (const slot of INVENTORY_SLOTS) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot;
  }
  return null;
}
