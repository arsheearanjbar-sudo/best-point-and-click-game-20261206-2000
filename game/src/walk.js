// Walking: Wren moves toward where she was sent, at once, and answers the moment
// she arrives. Walking and using are one gesture — a click on a thing walks her
// to it and uses it, never two separate chores.
import { ARRIVE_DIST, FLOOR_BOTTOM, FLOOR_TOP, WALK_SPEED } from './config.js';

/** Send Wren to a floor point; `onArrive` runs the moment she gets there. */
export function walkTo(player, x, y, onArrive) {
  const clampedX = Math.max(48, Math.min(1232, x));
  const clampedY = Math.max(FLOOR_TOP + 8, Math.min(FLOOR_BOTTOM - 4, y));
  player.targetX = clampedX;
  player.targetY = clampedY;
  player.onArrive = onArrive ?? null;
  player.walking = true;
}

/** Stop where she stands, forgetting where she was going. */
export function stopWalking(player) {
  player.targetX = null;
  player.targetY = null;
  player.onArrive = null;
  player.walking = false;
}

/**
 * Advance one frame: move toward the target, bob the walk cycle, and fire the
 * arrival callback exactly once. Returns 'step' on the frames a foot lands, so
 * the caller can play a footstep sound, and null otherwise.
 */
export function updateWalk(player, dt) {
  if (!player.walking || player.targetX === null || player.targetY === null) return null;
  const dx = player.targetX - player.x;
  const dy = player.targetY - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= ARRIVE_DIST) {
    player.x = player.targetX;
    player.y = player.targetY;
    player.walking = false;
    player.targetX = null;
    player.targetY = null;
    const arrived = player.onArrive;
    player.onArrive = null;
    if (arrived) arrived();
    return null;
  }
  const speed = WALK_SPEED * dt;
  const stepX = (dx / dist) * Math.min(speed, dist);
  const stepY = (dy / dist) * Math.min(speed, dist);
  player.x += stepX;
  player.y += stepY;
  if (Math.abs(dx) > 4) player.dir = dx > 0 ? 1 : -1;
  const before = player.phase;
  player.phase += dt * 9;
  // A foot lands each half-cycle: that is when a footstep sounds.
  if (Math.floor(before / Math.PI) !== Math.floor(player.phase / Math.PI)) return 'step';
  return null;
}

/** Nudge Wren with the arrow keys or WASD: direct walking, no target. */
export function nudge(player, dx, dy, dt) {
  if (dx === 0 && dy === 0) return;
  stopWalking(player);
  player.x = Math.max(48, Math.min(1232, player.x + dx * WALK_SPEED * dt));
  player.y = Math.max(FLOOR_TOP + 8, Math.min(FLOOR_BOTTOM - 4, player.y + dy * WALK_SPEED * dt));
  if (dx !== 0) player.dir = dx > 0 ? 1 : -1;
  player.walking = true;
  player.phase += dt * 9;
}

/** Wren is standing still when she has no target and is not being nudged. */
export function settle(player) {
  player.walking = false;
}
