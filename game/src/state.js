// The game's memory: one plain object, created fresh for a new game and for every
// screenshot staging. Flags are the story's memory — the NPC reads them, the puzzles
// read them, and the win check reads them.
import { ITEMS } from './config.js';

/** A brand-new game: Wren in the cottage, the lamp out, the ship due before dawn. */
export function createState() {
  return {
    scene: 'cottage',
    // Wren's feet, in scene pixels. She starts by the door, coat still on the hook.
    player: { x: 640, y: 500, dir: 1, walking: false, phase: 0, targetX: null, targetY: null, onArrive: null },
    inventory: [],
    selected: null, // id of the selected inventory item, or null
    flags: {
      metTomas: false,
      drawerOpened: false,
      keyTaken: false,
      canTaken: false,
      canFilled: false,
      fishTaken: false,
      matchesTaken: false,
      matchesDry: false,
      doorUnlocked: false,
      gullFed: false,
      clothTaken: false,
      lensClean: false,
      lampOiled: false,
      lampLit: false,
      won: false,
      hintCount: 0,
    },
    // The dialogue box: null when hidden, otherwise { speaker, text, choices }.
    dialogue: null,
    // A one-line narration shown above the inventory strip (examine text, hints).
    narration: 'The lamp is out, and the supply ship is due before dawn.',
    narrationUntil: 0,
    // Hover / keyboard focus: the hotspot the cursor is answering, or null.
    hover: null,
    focusIndex: -1,
    // Time the win banner has been up (0 while playing).
    wonAt: 0,
    muted: false,
    // How many times Wren has been clicked to walk — the win screen quotes it.
    steps: 0,
    clicks: 0,
  };
}

/** Does the inventory hold this item? */
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Add an item (once) and announce it in the narration line. */
export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  state.narration = `Picked up: ${ITEMS[id].name} — ${ITEMS[id].blurb}`;
  state.narrationUntil = Number.POSITIVE_INFINITY;
}

/** Take an item out of the inventory, clearing the selection if it was chosen. */
export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

/** Swap one carried item for another (the oil can filling, the matches drying). */
export function swapItem(state, from, to) {
  removeItem(state, from);
  addItem(state, to);
}

/** Set a story flag. */
export function setFlag(state, name, value = true) {
  state.flags[name] = value;
}

/** The win check: the lamp is lit, so the ship will see the light. */
export function isWon(state) {
  return state.flags.lampLit;
}
