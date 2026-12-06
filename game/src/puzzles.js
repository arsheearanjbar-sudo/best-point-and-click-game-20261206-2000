// Puzzles: what happens when Wren reaches a hotspot, with or without a carried
// item in hand. Every puzzle is solved from the story — a thing used where the story
// says it belongs — never by combining everything with everything.
import { addItem, hasItem, removeItem, setFlag, swapItem } from './state.js';
import { EXAMINE, GULL, closeDialogue, narrate, say, tomasHint, tomasNode, tomasWonNode } from './dialogue.js';

/**
 * Wren has arrived at a hotspot. `item` is the selected inventory item's id, or
 * null for empty hands. Returns a sound name for the audio engine: 'pickup',
 * 'use', 'unlock', 'talk', 'error', 'gull', 'win' or 'step'.
 */
export function interact(state, hotspot, item) {
  const f = state.flags;
  const id = hotspot.id;

  // --- Using a carried item on a hotspot ------------------------------------
  if (item) {
    switch (id) {
      case 'door':
        if (item === 'key' && !f.doorUnlocked) {
          setFlag(state, 'doorUnlocked');
          removeItem(state, 'key');
          narrate(state, 'The brass key turns with a deep, satisfying clunk. The lamp-room door is open.');
          return 'unlock';
        }
        break;
      case 'drum':
        if (item === 'can' && !f.canFilled) {
          setFlag(state, 'canFilled');
          swapItem(state, 'can', 'canFull');
          narrate(state, 'The can fills, glug by glug, until the kerosene kisses the brim.');
          return 'use';
        }
        break;
      case 'stove':
        if (item === 'matches' && !f.matchesDry) {
          setFlag(state, 'matchesDry');
          swapItem(state, 'matches', 'matchesDry');
          narrate(state, 'Held by the stove, the matches steam, sigh, and come back dry. One good strike each.');
          return 'use';
        }
        break;
      case 'gull':
        if (item === 'fish' && !f.gullFed) {
          setFlag(state, 'gullFed');
          removeItem(state, 'fish');
          say(state, 'The gull', GULL.fed, [{ label: 'Look in the nest', next: 'nest' }]);
          return 'gull';
        }
        break;
      case 'lens':
        if (item === 'cloth' && !f.lensClean) {
          setFlag(state, 'lensClean');
          removeItem(state, 'cloth');
          narrate(state, 'The cloth circles the glass, and the salt fog lifts like a curtain. The lens is clear.');
          return 'use';
        }
        break;
      case 'lamp':
        if (item === 'canFull' && !f.lampOiled) {
          setFlag(state, 'lampOiled');
          swapItem(state, 'canFull', 'can');
          narrate(state, 'The reservoir fills. The wick drinks, darkening, ready for a flame.');
          return 'use';
        }
        if (item === 'matchesDry' && f.lampOiled) {
          if (!f.lensClean) {
            narrate(state, 'The wick catches — but the light scatters through the salt-fogged lens, a dull smear. Clean the lens first, then light it true.');
            return 'error';
          }
          setFlag(state, 'lampLit');
          setFlag(state, 'won');
          removeItem(state, 'matchesDry');
          state.wonAt = 0;
          say(state, 'Wren', 'There. There she is — burning bright, burning true. The ship will see us now.', [{ label: 'Watch the light', next: null }]);
          return 'win';
        }
        if (item === 'matchesDry' && !f.lampOiled) {
          narrate(state, 'The match flares and dies. The reservoir is dry — a flame has nothing to drink.');
          return 'error';
        }
        break;
      default:
        break;
    }
    // The item does not belong here: say so in Wren's voice, never silently.
    narrate(state, wrongUseLine(item, id));
    return 'error';
  }

  // --- Empty hands: the hotspot's own action --------------------------------
  switch (id) {
    case 'tomas': {
      setFlag(state, 'metTomas');
      say(state, tomasNode(state).speaker, tomasNode(state).text, tomasNode(state).choices);
      return 'talk';
    }
    case 'desk':
      if (!f.drawerOpened) {
        setFlag(state, 'drawerOpened');
        setFlag(state, 'keyTaken');
        addItem(state, 'key');
        narrate(state, 'The drawer sticks, then gives — inside, wrapped in oilcloth: the brass key to the lamp room.');
        return 'pickup';
      }
      narrate(state, 'Just old charts now, and a pencil worn to a stub. The key is already in your pocket.');
      return 'use';
    case 'cupboard':
      if (!f.canTaken) {
        setFlag(state, 'canTaken');
        addItem(state, 'can');
        narrate(state, 'Behind the flour, the oil can. Empty, but that is a problem with a solution.');
        return 'pickup';
      }
      narrate(state, 'Beans, tea, flour. The oil can is already in your hand, or in your pocket.');
      return 'use';
    case 'bucket':
      if (!f.fishTaken) {
        setFlag(state, 'fishTaken');
        addItem(state, 'fish');
        narrate(state, 'You take the stiffest dried fish. It smells like low tide. The gull will not resist it.');
        return 'pickup';
      }
      narrate(state, 'More dried fish, for more evenings. One was enough for tonight.');
      return 'use';
    case 'coat':
      if (!f.matchesTaken) {
        setFlag(state, 'matchesTaken');
        addItem(state, 'matches');
        narrate(state, 'In the coat pocket: a box of matches, damp through from the rain. They need the stove first.');
        return 'pickup';
      }
      narrate(state, 'The coat is empty now, except for pipe smoke and the smell of rain.');
      return 'use';
    case 'door':
      if (f.doorUnlocked) {
        state.scene = 'lamp';
        state.player.x = 640;
        state.player.y = 500;
        state.player.targetX = null;
        state.player.targetY = null;
        state.hover = null;
        narrate(state, 'Up the stairs, the lamp room: the great lens, the lamp, and the gull on the gallery sill.');
        return 'use';
      }
      narrate(state, 'Locked. The brass keyhole is polished bright by fifty years of turning keys — and the key is somewhere in this room.');
      return 'error';
    case 'stairs':
      state.scene = 'cottage';
      state.player.x = 1180;
      state.player.y = 500;
      state.player.targetX = null;
      state.player.targetY = null;
      state.hover = null;
      narrate(state, 'Down the stairs, back to the cottage warmth. Tomas is by the stove, as always.');
      return 'use';
    case 'gull':
      say(state, 'The gull', f.gullFed ? 'The gull is gone, off to brag about its fish somewhere over the bay.' : GULL.hungry, [{ label: 'Step back', next: null }]);
      return 'talk';
    case 'nest':
      if (!f.gullFed) {
        say(state, 'The gull', GULL.hungry, [{ label: 'Step back', next: null }]);
        return 'talk';
      }
      if (!f.clothTaken) {
        setFlag(state, 'clothTaken');
        addItem(state, 'cloth');
        narrate(state, 'Tucked among the twigs: a soft folded cloth, smelling faintly of lavender. The gull had taste.');
        return 'pickup';
      }
      narrate(state, 'Twigs, a feather, and nothing else worth taking. The nest is done with you.');
      return 'use';
    case 'lens':
      narrate(state, f.lensClean
        ? 'The lens is clear as a window after rain. Through it the moon-path shines like a road.'
        : EXAMINE.lens);
      return 'use';
    case 'lamp':
      if (f.lampLit) {
        narrate(state, 'The lamp burns bright and steady, throwing its beam over the bay. The ship will see it.');
        return 'use';
      }
      narrate(state, lampStatus(state));
      return 'use';
    default:
      narrate(state, EXAMINE[id] ?? 'Nothing more to see here.');
      return 'use';
  }
}

/** What the lamp still needs, told plainly so the player is never stuck. */
function lampStatus(state) {
  const f = state.flags;
  if (!f.lampOiled && !f.lensClean) return 'The lamp waits: its reservoir is dry, its lens is fogged with salt, and its wick is damp.';
  if (!f.lampOiled) return 'The lamp waits for oil — the reservoir is dry.';
  if (!f.lensClean) return 'The lamp is oiled, but its lens is fogged with salt. Light would only smear. Clean the lens first.';
  if (!f.matchesDry) return 'The lamp is oiled and the lens is clear. Only a dry match is missing now.';
  return 'The lamp is ready: oiled, clear, and waiting for a dry match.';
}

/** A wrong pairing, answered in Wren's voice — never a silent nothing. */
function wrongUseLine(item, hotspotId) {
  const lines = {
    key: 'The key does not belong there.',
    can: 'The oil can does not belong there.',
    canFull: 'Pouring oil there would only make a mess.',
    fish: 'The fish does not belong there — and it smells.',
    matches: 'The matches are wet. Nothing will strike with them.',
    matchesDry: 'A match struck there would only burn out.',
    cloth: 'The cloth does not belong there.',
  };
  const base = lines[item] ?? 'That does not work here.';
  if (hotspotId === 'lamp' && item === 'matches') return 'The matches are wet through. Dry them at the stove first.';
  if (hotspotId === 'door' && item !== 'key') return 'The door wants its key, not that.';
  if (hotspotId === 'gull' && item !== 'fish') return 'The gull is not interested in that. It has eyes only for fish.';
  return base;
}

/** Follow a dialogue choice: 'tomasHint' and 'tomasWon' are Tomas's branches,
// 'nest' walks Wren's attention to the nest; null closes the box. */
export function followChoice(state, next) {
  if (next === null || next === undefined) {
    closeDialogue(state);
    return 'use';
  }
  if (next === 'tomasHint') {
    const node = tomasHint(state);
    say(state, node.speaker, node.text, node.choices);
    return 'talk';
  }
  if (next === 'tomasWon') {
    const node = tomasWonNode();
    say(state, node.speaker, node.text, node.choices);
    return 'talk';
  }
  if (next === 'nest') {
    closeDialogue(state);
    const nest = { id: 'nest', label: "Gull's nest", x: 980, y: 396, w: 170, h: 60, verb: 'use', standX: 1060, standY: 456 };
    return interact(state, nest, null);
  }
  closeDialogue(state);
  return 'use';
}
