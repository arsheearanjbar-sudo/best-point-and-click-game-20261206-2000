// Shared constants for Wren and the Tide Lantern: canvas size, layout, palette and
// the catalogue of things Wren can carry. Nothing here knows about any one scene.
export const VIEW_W = 1280;
export const VIEW_H = 720;

// The painted scene lives above the inventory strip; the floor band is where Wren walks.
export const SCENE_H = 556;
export const FLOOR_TOP = 428;
export const FLOOR_BOTTOM = 552;
export const BAR_Y = 556;
export const BAR_H = 164;

// Walking speed in pixels per second, and how close is close enough to stop.
export const WALK_SPEED = 210;
export const ARRIVE_DIST = 6;

// The palette is one voice: cold night blue outside, warm lamp amber inside.
export const PALETTE = {
  night: '#0b0e1a',
  nightDeep: '#070912',
  sea: '#12283e',
  seaLight: '#1d425f',
  moon: '#f4ead0',
  woodDark: '#4a3220',
  wood: '#6b4a2f',
  woodLight: '#8a6242',
  plaster: '#c9b18c',
  plasterDark: '#a98f68',
  stone: '#5d5a52',
  stoneLight: '#7d786c',
  brass: '#c9973f',
  brassLight: '#e8c268',
  flame: '#ffb347',
  flameCore: '#ffe9a8',
  ember: '#e2603a',
  teal: '#2e6f6a',
  tealDark: '#1d4a46',
  scarf: '#c0392b',
  scarfDark: '#8e2a20',
  cream: '#f2e7c9',
  ink: '#241a12',
  gold: '#e8c268',
  fog: 'rgba(200, 214, 228, 0.55)',
};

// Everything Wren can pick up, in the order it first appears.
export const ITEMS = {
  key: { name: 'Brass key', blurb: 'Heavy, warm from the drawer. It fits the lamp-room door.' },
  can: { name: 'Oil can', blurb: 'Empty. It smells faintly of kerosene.' },
  canFull: { name: 'Oil can, full', blurb: 'Full to the brim. Careful not to spill it.' },
  fish: { name: 'Dried fish', blurb: 'Salt-stiff and smelly. A gull would love it.' },
  matches: { name: 'Damp matches', blurb: 'Wet through. They will never strike like this.' },
  matchesDry: { name: 'Dry matches', blurb: 'Dried by the stove. One good strike each.' },
  cloth: { name: 'Soft cloth', blurb: 'Clean linen, smelling of lavender. Good for glass.' },
};

// Inventory slots shown in the strip (six, left to right).
export const SLOT_COUNT = 6;
export const SLOT_SIZE = 92;
export const SLOT_GAP = 14;
export const SLOT_X0 = 36;
export const SLOT_Y = 596;
