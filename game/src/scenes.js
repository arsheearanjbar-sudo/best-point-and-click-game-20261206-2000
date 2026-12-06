// The two rooms of the game and everything in them Wren can point at. A hotspot is
// a rectangle with a label, a place to stand, and a verb the cursor answers with.
// What a hotspot DOES lives in puzzles.js, keyed by the same id.
import { FLOOR_BOTTOM, FLOOR_TOP } from './config.js';

// Where Wren stands to use something: on the floor, just below its rectangle.
function stand(x, y, h) {
  return { standX: x, standY: Math.min(FLOOR_BOTTOM - 8, Math.max(FLOOR_TOP + 14, y + h - 6)) };
}

// The cottage: stove and Tomas on the left, the night window in the middle, the desk
// and the lamp-room door on the right. The window is the room's focal point.
export const COTTAGE_HOTSPOTS = [
  { id: 'stove', label: 'Warm stove', x: 58, y: 250, w: 150, h: 178, verb: 'use', ...stand(150, 250, 178) },
  { id: 'tomas', label: 'Old Tomas', x: 232, y: 296, w: 120, h: 150, verb: 'talk', ...stand(292, 296, 150) },
  { id: 'window', label: 'Night window', x: 470, y: 128, w: 330, h: 250, verb: 'look', ...stand(635, 128, 250) },
  { id: 'rug', label: 'Worn rug', x: 470, y: 430, w: 330, h: 70, verb: 'look', ...stand(635, 430, 70) },
  { id: 'coat', label: 'Coat rack', x: 800, y: 210, w: 92, h: 220, verb: 'use', ...stand(846, 210, 220) },
  { id: 'desk', label: 'Old desk', x: 902, y: 300, w: 170, h: 140, verb: 'use', ...stand(980, 300, 140) },
  { id: 'cupboard', label: 'Cupboard', x: 1082, y: 190, w: 130, h: 250, verb: 'use', ...stand(1140, 190, 250) },
  { id: 'drum', label: 'Oil drum', x: 1082, y: 440, w: 130, h: 100, verb: 'use', ...stand(1140, 440, 100) },
  { id: 'bucket', label: 'Fish bucket', x: 392, y: 440, w: 78, h: 88, verb: 'use', ...stand(431, 440, 88) },
  { id: 'door', label: 'Lamp-room door', x: 1200, y: 150, w: 72, h: 290, verb: 'use', ...stand(1220, 150, 290) },
];

// The lamp room: the great lens is the focal point, the lamp beneath it, the gull's
// nest on the gallery sill, the stairs back down to the cottage.
export const LAMP_HOTSPOTS = [
  { id: 'lens', label: 'Great lens', x: 470, y: 96, w: 340, h: 280, verb: 'use', ...stand(640, 96, 280) },
  { id: 'lamp', label: 'The lamp', x: 560, y: 376, w: 160, h: 110, verb: 'use', ...stand(640, 376, 110) },
  { id: 'gull', label: 'The gull', x: 1000, y: 300, w: 130, h: 110, verb: 'talk', ...stand(1060, 300, 110) },
  { id: 'nest', label: "Gull's nest", x: 980, y: 396, w: 170, h: 60, verb: 'use', ...stand(1060, 396, 60) },
  { id: 'gallery', label: 'Gallery window', x: 120, y: 140, w: 240, h: 220, verb: 'look', ...stand(240, 140, 220) },
  { id: 'stairs', label: 'Stairs down', x: 1200, y: 420, w: 72, h: 120, verb: 'use', ...stand(1220, 420, 120) },
];

export const SCENES = {
  cottage: { name: 'The cottage', hotspots: COTTAGE_HOTSPOTS },
  lamp: { name: 'The lamp room', hotspots: LAMP_HOTSPOTS },
};

/** The hotspots of the room Wren is standing in. */
export function currentHotspots(state) {
  return SCENES[state.scene].hotspots;
}

/** The hotspot under a scene point, or null. Checked topmost-first. */
export function hotspotAt(state, x, y) {
  const list = currentHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/** Is a point on the walkable floor? */
export function isFloorPoint(x, y) {
  return y >= FLOOR_TOP && y <= FLOOR_BOTTOM && x >= 40 && x <= 1240;
}
