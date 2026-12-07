// scenes.js — the three rooms of Gullrock described as data:
// where the floor is, where Wren may stand, and which rectangles
// on the painting can be clicked. A hotspot may say when it is
// visible (a flag test) and where Wren should walk to use it.
// The engine gives the ids their behaviour; this file only maps
// the island.

export const SCENES = {
  shore: {
    floorY: 690,
    wrenStart: { x: 240, y: 690 },
    hotspots: [
      { id: 'feather', label: 'Lucky feather', x: 330, y: 640, w: 90, h: 60, walkTo: { x: 375, y: 690 }, hideWhen: 'tookFeather' },
      { id: 'crate', label: 'Jetty crate', x: 90, y: 520, w: 170, h: 130, walkTo: { x: 260, y: 665 } },
      { id: 'gull', label: 'The Captain (a gull)', x: 880, y: 500, w: 150, h: 120, walkTo: { x: 800, y: 665 } },
      { id: 'key', label: 'Brass key', x: 905, y: 585, w: 100, h: 45, walkTo: { x: 880, y: 665 }, showWhen: 'gullFed', hideWhen: 'tookKey' },
      { id: 'door', label: 'Cottage door', x: 520, y: 380, w: 110, h: 200, walkTo: { x: 575, y: 660 } },
      { id: 'sea', label: 'The evening sea', x: 0, y: 430, w: 420, h: 90, walkTo: { x: 200, y: 680 } },
      { id: 'boat', label: 'The mail boat', x: 1050, y: 380, w: 230, h: 90, walkTo: { x: 1080, y: 680 } },
      { id: 'tower', label: 'The lighthouse', x: 640, y: 90, w: 180, h: 300, walkTo: { x: 700, y: 665 } },
    ],
  },
  cottage: {
    floorY: 690,
    wrenStart: { x: 220, y: 690 },
    hotspots: [
      { id: 'marta', label: 'Marta', x: 760, y: 380, w: 170, h: 300, walkTo: { x: 690, y: 690 } },
      { id: 'oilcan', label: 'Oil can (on the shelf)', x: 130, y: 300, w: 150, h: 110, walkTo: { x: 230, y: 690 }, hideWhen: 'tookOil' },
      { id: 'shelf', label: 'The shelf', x: 90, y: 180, w: 420, h: 90, walkTo: { x: 300, y: 690 } },
      { id: 'stove', label: 'The stove', x: 420, y: 470, w: 170, h: 190, walkTo: { x: 505, y: 690 } },
      { id: 'stairs', label: 'Stairs to the lamp room', x: 1060, y: 150, w: 190, h: 540, walkTo: { x: 1120, y: 690 } },
      { id: 'exitDoor', label: 'Back to the shore', x: 20, y: 380, w: 110, h: 300, walkTo: { x: 90, y: 690 } },
    ],
  },
  lamp: {
    floorY: 700,
    wrenStart: { x: 240, y: 700 },
    hotspots: [
      { id: 'lamp', label: 'The great lamp', x: 480, y: 130, w: 320, h: 330, walkTo: { x: 640, y: 700 } },
      { id: 'downstairs', label: 'Down to the cottage', x: 30, y: 430, w: 150, h: 270, walkTo: { x: 110, y: 700 } },
      { id: 'window', label: 'The night view', x: 900, y: 120, w: 340, h: 320, walkTo: { x: 1020, y: 700 } },
    ],
  },
};

// A hotspot is on stage when its showWhen flag (if any) is set and
// its hideWhen flag (if any) is not.
export function hotspotVisible(hotspot, state) {
  if (hotspot.showWhen && !state.flags[hotspot.showWhen]) return false;
  if (hotspot.hideWhen && state.flags[hotspot.hideWhen]) return false;
  return true;
}

export function hotspotAt(scene, state, x, y) {
  const list = SCENES[scene].hotspots;
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (!hotspotVisible(h, state)) continue;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
