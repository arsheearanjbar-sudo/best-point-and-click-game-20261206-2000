// Input: mouse and keyboard, translated into game deeds. One click on a thing
// walks Wren to it and uses it; the cursor always says what will answer back.
// The keyboard mirrors everything: arrows walk, E uses, Tab looks around.
import {
  BAR_Y, SLOT_COUNT, SLOT_GAP, SLOT_SIZE, SLOT_X0, SLOT_Y, VIEW_H, VIEW_W,
} from './config.js';
import { currentHotspots, hotspotAt, isFloorPoint } from './scenes.js';
import { closeDialogue } from './dialogue.js';
import { followChoice, interact } from './puzzles.js';
import { stopWalking, walkTo } from './walk.js';
import { cursorFor, dialogueChoiceRects } from './render.js';

/** Convert a pointer event to canvas pixels (the canvas is scaled by CSS). */
function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** The inventory slot under a point, or -1. */
export function slotAt(x, y) {
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const sx = SLOT_X0 + i * (SLOT_SIZE + SLOT_GAP);
    if (x >= sx && x <= sx + SLOT_SIZE && y >= SLOT_Y && y <= SLOT_Y + SLOT_SIZE) return i;
  }
  return -1;
}

/**
 * Wire the canvas and the keyboard to the game object. `game` carries the state,
 * the screen, the audio engine and the helpers main.js owns; this module only
 * translates gestures into calls on it.
 */
export function createInput(canvas, game) {
  const keys = new Set();
  let lastPointer = { x: VIEW_W / 2, y: VIEW_H / 2 };

  function refreshHover() {
    const { x, y } = lastPointer;
    const state = game.state;
    if (game.screen !== 'play') {
      state.hover = null;
      canvas.style.cursor = game.screen === 'title' ? 'pointer' : 'default';
      return;
    }
    if (state.dialogue) {
      state.hover = null;
      canvas.style.cursor = 'pointer';
      return;
    }
    if (y >= BAR_Y) {
      state.hover = null;
      canvas.style.cursor = slotAt(x, y) >= 0 ? 'pointer' : 'default';
      return;
    }
    const hotspot = hotspotAt(state, x, y);
    state.hover = hotspot ? hotspot.id : null;
    canvas.style.cursor = cursorFor(hotspot);
  }

  function clickHotspot(hotspot) {
    const state = game.state;
    state.clicks += 1;
    const item = state.selected;
    // Walk there first; the deed happens on arrival, so walking and using are one gesture.
    walkTo(state.player, hotspot.standX, hotspot.standY, () => {
      const sound = interact(state, hotspot, item);
      game.audio.play(sound);
      game.announce();
    });
  }

  function clickFloor(x, y) {
    const state = game.state;
    state.clicks += 1;
    state.selected = null;
    walkTo(state.player, x, y, null);
    state.steps += 1;
  }

  canvas.addEventListener('pointermove', (event) => {
    lastPointer = toCanvas(canvas, event);
    refreshHover();
  });

  canvas.addEventListener('pointerdown', (event) => {
    game.audio.ensure();
    const { x, y } = toCanvas(canvas, event);
    lastPointer = { x, y };
    const state = game.state;

    if (game.screen === 'title') {
      game.start();
      return;
    }
    if (game.screen === 'won') return;

    // A dialogue choice answers first.
    if (state.dialogue) {
      const rects = dialogueChoiceRects(canvas.getContext('2d'), state);
      for (const rect of rects) {
        if (inRect(x, y, rect)) {
          game.audio.play('use');
          game.audio.ensure();
          const sound = followChoice(state, rect.next);
          game.audio.play(sound);
          game.announce();
          refreshHover();
          return;
        }
      }
      // Clicking the box itself closes it.
      closeDialogue(state);
      refreshHover();
      return;
    }

    // The inventory strip: pick a pocket up, or put it down.
    if (y >= BAR_Y) {
      const slot = slotAt(x, y);
      if (slot >= 0) {
        const item = state.inventory[slot] ?? null;
        state.selected = state.selected === item ? null : item;
        if (state.selected) game.audio.play('use');
        game.announce();
      }
      return;
    }

    // A hotspot: walk to it and use it. The floor: just walk.
    const hotspot = hotspotAt(state, x, y);
    if (hotspot) {
      clickHotspot(hotspot);
      return;
    }
    if (isFloorPoint(x, y)) clickFloor(x, y);
  });

  window.addEventListener('keydown', (event) => {
    const state = game.state;
    if (event.repeat && !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    game.audio.ensure();
    const key = event.key;

    if (game.screen === 'title' && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      game.start();
      return;
    }
    if (game.screen === 'won' && (key === 'r' || key === 'R')) {
      game.restart();
      return;
    }
    if (game.screen !== 'play') return;

    if (key === 'Escape') {
      if (state.dialogue) closeDialogue(state);
      else state.selected = null;
      return;
    }
    if (key === 'm' || key === 'M') {
      state.muted = !state.muted;
      game.audio.setMuted(state.muted);
      return;
    }
    // Number keys pick a pocket.
    if (/^[1-6]$/.test(key)) {
      const item = state.inventory[Number(key) - 1] ?? null;
      state.selected = state.selected === item ? null : item;
      return;
    }
    // Number keys answer a dialogue, too.
    if (state.dialogue && /^[1-3]$/.test(key)) {
      const choice = state.dialogue.choices[Number(key) - 1];
      if (choice) {
        const sound = followChoice(state, choice.next);
        game.audio.play(sound);
        game.announce();
      }
      return;
    }
    // Tab walks the eye from hotspot to hotspot.
    if (key === 'Tab') {
      event.preventDefault();
      const hotspots = currentHotspots(state);
      if (hotspots.length === 0) return;
      state.focusIndex = (state.focusIndex + 1) % hotspots.length;
      const h = hotspots[state.focusIndex];
      state.hover = h.id;
      state.narration = `${h.label} — press E to walk over and use it.`;
      canvas.style.cursor = cursorFor(h);
      return;
    }
    // E uses whatever the eye is on.
    if (key === 'e' || key === 'E' || key === 'Enter') {
      const hotspots = currentHotspots(state);
      const h = state.focusIndex >= 0 ? hotspots[state.focusIndex] : (state.hover ? hotspots.find((s) => s.id === state.hover) : null);
      if (h) clickHotspot(h);
      return;
    }
    // Arrow keys and WASD walk, directly and at once.
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(key)) {
      keys.add(key.toLowerCase());
      event.preventDefault();
    }
  });

  window.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
  });

  window.addEventListener('blur', () => {
    keys.clear();
    stopWalking(game.state.player);
  });

  /** The keys held down right now, for the main loop's direct walking. */
  function heldDirection() {
    let dx = 0;
    let dy = 0;
    if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
    if (keys.has('arrowright') || keys.has('d')) dx += 1;
    if (keys.has('arrowup') || keys.has('w')) dy -= 1;
    if (keys.has('arrowdown') || keys.has('s')) dy += 1;
    return { dx, dy };
  }

  return { heldDirection, refreshHover };
}
