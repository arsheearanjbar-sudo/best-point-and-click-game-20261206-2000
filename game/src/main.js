// Boot and the one loop: input is read every frame, Wren walks in fixed steps,
// and the renderer paints what is there. The game moves between three screens —
// title, play and won — and a ?shot= name stages a real game state for a
// screenshot instead of running the loop.
import { createState } from './state.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { nudge, settle, updateWalk } from './walk.js';
import { drawFrame } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const game = {
  state: createState(),
  screen: 'title',
  audio: createAudio(),
  /** Announce the narration line to screen readers. */
  announce() {
    status.textContent = this.state.narration;
  },
  /** Leave the title screen and begin the night. */
  start() {
    this.screen = 'play';
    this.audio.ensure();
    this.state.narration = 'The lamp is out, and the supply ship is due before dawn.';
    this.announce();
  },
  /** Begin again from a fresh night. */
  restart() {
    this.state = createState();
    this.screen = 'title';
    this.announce();
  },
};

const input = createInput(canvas, game);

// A staged shot paints twice at a fixed clock and raises the flag the
// screenshot tool waits for; a real game runs the loop instead.
if (shot) {
  const fixedTime = stageShot(game, shot);
  let painted = 0;
  const paint = () => {
    drawFrame(ctx, game.state, game.screen, fixedTime);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  let last = performance.now();
  let accumulator = 0;
  const STEP = 1 / 60;
  const MAX_FRAME = 0.25;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      tick(STEP);
    }
    drawFrame(ctx, game.state, game.screen, now / 1000);
    requestAnimationFrame(frame);
  }

  function tick(dt) {
    const state = game.state;
    if (game.screen !== 'play') return;
    if (state.dialogue) {
      settle(state.player);
      return;
    }
    const { dx, dy } = input.heldDirection();
    if (dx !== 0 || dy !== 0) {
      nudge(state.player, dx, dy, dt);
    } else {
      const landed = updateWalk(state.player, dt);
      if (landed === 'step') game.audio.play('step');
    }
    if (state.flags.won && game.screen === 'play') {
      state.wonAt += dt;
      if (state.wonAt > 1.2) game.screen = 'won';
    }
  }

  requestAnimationFrame(frame);
}

// Report errors where a headless run can read them: the error hook writes into
// the status line, so a --dump-dom check can see a failure without a console.
window.addEventListener('error', (event) => {
  status.textContent = `ERROR: ${event.message}`;
});
window.addEventListener('unhandledrejection', (event) => {
  status.textContent = `ERROR: ${event.reason}`;
});
