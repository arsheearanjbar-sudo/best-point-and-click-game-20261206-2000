// Words: every line the game speaks, and Old Tomas's memory. Tomas is the one NPC,
// and he remembers what Wren has done — his greeting, his hints and his farewell all
// change with the story flags, so the scene is worth re-reading after each puzzle.
import { ITEMS } from './config.js';

/** Open a dialogue box: speaker, one line, and choices that lead onward. */
export function say(state, speaker, text, choices = []) {
  state.dialogue = { speaker, text, choices };
}

/** Close the dialogue box. */
export function closeDialogue(state) {
  state.dialogue = null;
}

/** A short narration line above the inventory strip. */
export function narrate(state, text) {
  state.narration = text;
  state.narrationUntil = Number.POSITIVE_INFINITY;
}

// ---------------------------------------------------------------------------
// Old Tomas
// ---------------------------------------------------------------------------

/** What Tomas says depends on how far Wren has got — he remembers everything. */
export function tomasNode(state) {
  const f = state.flags;
  if (f.lampLit) {
    return {
      speaker: 'Old Tomas',
      text: 'There she burns! Fifty years I kept that light, and tonight you kept it. The ship will see us, Wren. Sit a while — dawn is coming, and you have earned it.',
      choices: [
        { label: '“We did it.”', next: 'tomasWon' },
        { label: 'Leave him to his pipe', next: null },
      ],
    };
  }
  if (f.doorUnlocked && f.lensClean && f.lampOiled) {
    return {
      speaker: 'Old Tomas',
      text: 'Lens clean, lamp full — you are one dry match from a lit lamp, Wren. Strike it careful. The wick has waited all night.',
      choices: [
        { label: 'Ask for a hint', next: 'tomasHint' },
        { label: '“Nearly there.”', next: null },
      ],
    };
  }
  if (f.doorUnlocked) {
    return {
      speaker: 'Old Tomas',
      text: 'You got the door open — good. Now look at that lamp with your own eyes: the lens is fogged with salt, the reservoir is dry, and the wick is damp. Three small jobs, one big light.',
      choices: [
        { label: 'Ask for a hint', next: 'tomasHint' },
        { label: '“Three jobs, then.”', next: null },
      ],
    };
  }
  if (f.keyTaken) {
    return {
      speaker: 'Old Tomas',
      text: 'Ah — the brass key. I hid it in the desk drawer the winter my hands got too stiff to climb. It opens the lamp-room door, top of the stairs.',
      choices: [
        { label: 'Ask for a hint', next: 'tomasHint' },
        { label: '“Thank you, Tomas.”', next: null },
      ],
    };
  }
  if (f.metTomas) {
    return {
      speaker: 'Old Tomas',
      text: 'Still here, still cold, still dark. The lamp-room door is locked, and I have not climbed those stairs in years. The key is somewhere in this room, Wren. I put it somewhere sensible — which means I have forgotten where.',
      choices: [
        { label: 'Ask for a hint', next: 'tomasHint' },
        { label: 'Leave him to his pipe', next: null },
      ],
    };
  }
  return {
    speaker: 'Old Tomas',
    text: 'Wren. The lamp went out an hour ago, and the supply ship rounds the point before dawn. If she does not see our light, she will not risk the rocks. You are the keeper tonight — I am only the warm body by the stove.',
    choices: [
      { label: '“What should I do first?”', next: 'tomasHint' },
      { label: '“Rest, Tomas. I have it.”', next: null },
    ],
  };
}

/** Tomas's hint, tailored to the next unsolved job — never a spoiler, always a nudge. */
export function tomasHint(state) {
  const f = state.flags;
  state.flags.hintCount += 1;
  let text;
  if (!f.doorUnlocked) {
    text = f.keyTaken
      ? 'The key opens the lamp-room door, up the stairs at the far end. Go on — the lamp is waiting.'
      : 'Look where a forgetful old man would hide a key: the desk drawer, perhaps. I always meant to be tidy.';
  } else if (!f.lampOiled) {
    text = f.canFilled
      ? 'The lamp drinks from its reservoir, under the lens. Pour the oil in slow — it has waited all night.'
      : f.canTaken
        ? 'The oil drum stands by the cupboard. Fill the can there, then carry it up to the lamp.'
        : 'The cupboard holds the oil can, and the drum beside it holds the oil. One fills the other.';
  } else if (!f.lensClean) {
    text = f.clothTaken
      ? 'Wipe the lens with the cloth, gentle as a window. Salt fog is stubborn, but linen is patient.'
      : f.gullFed
        ? 'The gull has gone — look in its nest. Gulls line their nests with the softest things they can steal.'
        : 'A gull guards the nest on the gallery sill, and something soft is tucked inside it. Gulls love dried fish more than nests.';
  } else if (!f.matchesDry) {
    text = f.matchesTaken
      ? 'Wet matches are no use at all. Hold them by the stove a moment — the fire dries more than hands.'
      : 'My old coat hangs by the door. I keep matches in its pocket — though the rain got in, I fear.';
  } else {
    text = 'Everything is ready. Strike a dry match to the wick and stand back — she will light like a sunrise.';
  }
  return { speaker: 'Old Tomas', text, choices: [{ label: '“Thank you.”', next: null }] };
}

/** The little farewell Tomas gives when Wren has won and says so. */
export function tomasWonNode() {
  return {
    speaker: 'Old Tomas',
    text: 'We? No — you, Wren. I only sat here and remembered when I was the one climbing. Keep the key. A keeper always keeps the key.',
    choices: [{ label: 'Watch the light', next: null }],
  };
}

// ---------------------------------------------------------------------------
// Examine lines: what Wren thinks when she looks at a thing with empty hands.
// ---------------------------------------------------------------------------

export const EXAMINE = {
  stove: 'The stove ticks with heat. A kettle, a poker, and a smell of woodsmoke. It could dry more than hands.',
  window: 'Beyond the glass the sea is black and the moon is a coin on the water. Somewhere out there, the supply ship is coming.',
  rug: 'A rug my grandmother hooked, faded where a hundred keepers have stood to watch the weather.',
  coat: 'Tomas’s old coat, smelling of pipe smoke and rain. Something small and boxy sits in its pocket.',
  desk: 'Charts, a pencil worn to a stub, and a drawer that sticks in the damp. Tomas keeps his secrets in drawers.',
  cupboard: 'Jars of beans, a tin of tea, and — behind the flour — an oil can, waiting to be useful.',
  drum: 'The oil drum, half full, with a tap that turns stiff. It smells of kerosene and long winters.',
  bucket: 'A bucket of dried fish, salt-stiff, for the gull that nests on the gallery. The gull comes every evening for one.',
  door: 'The lamp-room door, locked. The brass keyhole is polished bright by fifty years of turning keys.',
  lens: 'The great lens, fogged white with salt. Through the fog the sea is only a rumour. It needs a soft cloth, not a strong arm.',
  lamp: 'The lamp itself: a brass reservoir, a wick gone limp and damp, and a chimney black with soot. It is waiting for oil, and for fire.',
  gull: 'A grey gull, fat and unimpressed, sitting on its nest like a landlord. It watches the fish bucket with one yellow eye.',
  nest: 'A nest of twigs and stolen softness — and tucked among the twigs, something pale and folded. A cloth, perhaps.',
  gallery: 'From the gallery the whole bay opens up: black water, white moon-path, and far off, a tiny light moving. The ship.',
  stairs: 'The stairs wind down to the cottage, warm and smelling of woodsmoke. Tomas will be by the stove.',
};

// ---------------------------------------------------------------------------
// The gull's lines (it has no words, but it has opinions).
// ---------------------------------------------------------------------------

export const GULL = {
  hungry: 'The gull eyes you, then the nest, then the bucket far below. It is not moving for anyone without a fish.',
  fed: 'The gull snatches the fish, screams once with joy, and beats away into the night. The nest is empty now.',
  empty: 'The nest is empty now — twigs, a feather, and a soft folded cloth the gull stole from somebody’s washing line.',
};

/** The one-line name shown under a carried item. */
export function itemBlurb(id) {
  return ITEMS[id].blurb;
}
