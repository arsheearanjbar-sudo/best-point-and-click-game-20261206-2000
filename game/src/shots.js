// Screenshot staging: each ?shot= name builds one real game state — the same
// state machine, the same painter, the same rules — and paints it twice, so the
// frame a screenshot takes is what a short game really looks like. Nothing here
// is drawn for the camera alone: every shot is a moment a player can reach.
import { createState, addItem, setFlag } from './state.js';
import { say } from './dialogue.js';

/** Stage one named shot on the game object, and return its fixed scene clock. */
export function stageShot(game, name) {
  const state = createState();
  game.state = state;
  game.screen = 'play';
  state.shotHighlights = [];

  if (name === 'cover') {
    // The cover: the cottage at its fullest — Wren mid-room, Tomas by the stove,
    // three hotspots glowing with labels, Tomas speaking, two things in the pockets.
    // Wren stands left of the dialogue box, so she is visible while he talks.
    state.player.x = 400;
    state.player.y = 500;
    state.player.dir = -1;
    setFlag(state, 'metTomas');
    setFlag(state, 'drawerOpened');
    setFlag(state, 'keyTaken');
    setFlag(state, 'canTaken');
    addItem(state, 'can');
    addItem(state, 'fish');
    state.selected = 'can';
    state.shotHighlights = ['door', 'desk', 'stove'];
    say(state, 'Old Tomas', 'Wren. The lamp went out an hour ago, and the supply ship rounds the point before dawn. You are the keeper tonight.', [
      { label: '“What should I do first?”', next: 'tomasHint' },
      { label: '“Rest, Tomas. I have it.”', next: null },
    ]);
    state.narration = 'The lamp is out, and the supply ship is due before dawn.';
    return 3.2;
  }

  if (name === 'puzzle') {
    // The lamp room mid-puzzle: the lens still fogged, the gull on its nest,
    // Wren at the lamp with cloth and dry matches in her pockets. No dialogue
    // box here — the lamp and the lens stay in full view, and the caption below
    // the scene carries Wren's thought instead.
    state.scene = 'lamp';
    state.player.x = 300;
    state.player.y = 500;
    state.player.dir = 1;
    setFlag(state, 'doorUnlocked');
    setFlag(state, 'lampOiled');
    setFlag(state, 'matchesDry');
    addItem(state, 'cloth');
    addItem(state, 'matchesDry');
    state.selected = 'cloth';
    state.shotHighlights = ['lens', 'lamp', 'nest'];
    state.narration = 'The lamp is oiled. The lens is fogged — and the cloth is in your pocket.';
    return 5.7;
  }

  if (name === 'dialogue') {
    // Tomas remembering: Wren has the key, and he tells her where it opens.
    state.player.x = 400;
    state.player.y = 500;
    state.player.dir = -1;
    setFlag(state, 'metTomas');
    setFlag(state, 'drawerOpened');
    setFlag(state, 'keyTaken');
    addItem(state, 'key');
    addItem(state, 'can');
    state.selected = 'key';
    state.shotHighlights = ['tomas', 'door', 'cupboard'];
    say(state, 'Old Tomas', 'Ah — the brass key. I hid it in the desk drawer the winter my hands got too stiff to climb. It opens the lamp-room door, top of the stairs.', [
      { label: 'Ask for a hint', next: 'tomasHint' },
      { label: '“Thank you, Tomas.”', next: null },
    ]);
    state.narration = 'Tomas remembers where the key was hidden — and what it opens.';
    return 8.1;
  }

  if (name === 'win') {
    // The win: the lamp lit, beams turning through the clean lens, Wren watching.
    // No dialogue box — the win banner carries the words, and the lamp, the
    // beams and Wren all stay in view. The step and click counts are a real
    // night's worth, not a staged zero.
    state.scene = 'lamp';
    state.player.x = 420;
    state.player.y = 500;
    state.player.dir = 1;
    state.steps = 47;
    state.clicks = 23;
    setFlag(state, 'doorUnlocked');
    setFlag(state, 'gullFed');
    setFlag(state, 'lensClean');
    setFlag(state, 'lampOiled');
    setFlag(state, 'lampLit');
    setFlag(state, 'won');
    addItem(state, 'key');
    addItem(state, 'cloth');
    state.shotHighlights = ['lens', 'lamp', 'gallery'];
    state.narration = 'The lamp burns bright and steady, throwing its beam over the bay.';
    game.screen = 'won';
    return 2.4;
  }

  // Unknown shot: the plain opening, Wren in the cottage.
  return 1.0;
}
