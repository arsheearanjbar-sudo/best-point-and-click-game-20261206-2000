// Painting: every background is drawn by code — plaster, wood, sea and moonlight —
// with one clear focal point per room, and characters who read by silhouette:
// Wren's red scarf and teal coat, Tomas's white beard, the gull's grey wing.
// The painter takes a fixed time `t` so a screenshot stages exactly.
import {
  BAR_H, BAR_Y, FLOOR_BOTTOM, FLOOR_TOP, ITEMS, PALETTE, SCENE_H, SLOT_COUNT,
  SLOT_GAP, SLOT_SIZE, SLOT_X0, SLOT_Y, VIEW_H, VIEW_W,
} from './config.js';
import { currentHotspots } from './scenes.js';

// A tiny seeded random, so the grain and the wood knots are the same every run.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let grainCanvas = null;
/** A faint film of grain, made once and laid over every frame. */
function grain() {
  if (grainCanvas) return grainCanvas;
  const rand = mulberry32(20261206);
  grainCanvas = document.createElement('canvas');
  grainCanvas.width = 320;
  grainCanvas.height = 180;
  const g = grainCanvas.getContext('2d');
  const img = g.createImageData(320, 180);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 118 + Math.floor(rand() * 20);
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 14;
  }
  g.putImageData(img, 0, 0);
  return grainCanvas;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function woodPlanks(ctx, x, y, w, h, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const rand = mulberry32(7);
  for (let py = y + 14; py < y + h; py += 26) {
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i += 1) {
    const kx = x + rand() * w;
    const ky = y + rand() * h;
    ctx.beginPath();
    ctx.ellipse(kx, ky, 3 + rand() * 5, 1.5 + rand() * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function seaAndMoon(ctx, x, y, w, h, t) {
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#0a1626');
  grad.addColorStop(0.55, PALETTE.sea);
  grad.addColorStop(1, '#0d1f31');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  // Moon and its path on the water.
  const mx = x + w * 0.68;
  const my = y + h * 0.26;
  const glow = ctx.createRadialGradient(mx, my, 4, mx, my, 90);
  glow.addColorStop(0, 'rgba(244,234,208,0.85)');
  glow.addColorStop(1, 'rgba(244,234,208,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(mx - 90, my - 90, 180, 180);
  ctx.fillStyle = PALETTE.moon;
  ellipse(ctx, mx, my, 26, 26);
  ctx.fillStyle = 'rgba(244,234,208,0.35)';
  for (let i = 0; i < 7; i += 1) {
    const wy = y + h * 0.58 + i * 11;
    const ww = 10 + i * 7 + Math.sin(t * 0.8 + i) * 3;
    ctx.fillRect(mx - ww / 2, wy, ww, 2);
  }
  // A far-off light: the ship, moving slow on the dark.
  const sx = x + w * 0.2 + Math.sin(t * 0.05) * 6;
  ctx.fillStyle = '#ffd98a';
  ellipse(ctx, sx, y + h * 0.62, 3, 3);
  ctx.fillStyle = 'rgba(255,217,138,0.25)';
  ellipse(ctx, sx, y + h * 0.62, 9, 9);
}

// ---------------------------------------------------------------------------
// The cottage
// ---------------------------------------------------------------------------

function drawCottage(ctx, state, t) {
  // Walls: warm plaster, darkening toward the corners; floor: old wood.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#b39a72');
  wall.addColorStop(0.7, PALETTE.plaster);
  wall.addColorStop(1, '#8a6f4d');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.fillRect(0, 0, 60, SCENE_H);
  ctx.fillRect(VIEW_W - 60, 0, 60, SCENE_H);
  woodPlanks(ctx, 0, FLOOR_TOP, VIEW_W, FLOOR_BOTTOM - FLOOR_TOP, '#7a5a38', '#5d4126');
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, FLOOR_TOP - 4, VIEW_W, 4);

  // The night window: the room's focal point, moon over the sea.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, 458, 116, 354, 274, 10);
  ctx.fill();
  seaAndMoon(ctx, 470, 128, 330, 250, t);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(635, 128); ctx.lineTo(635, 378);
  ctx.moveTo(470, 253); ctx.lineTo(800, 253);
  ctx.stroke();
  // Curtains, drawn back.
  ctx.fillStyle = '#7a2e2a';
  ctx.beginPath();
  ctx.moveTo(458, 116); ctx.lineTo(500, 116); ctx.lineTo(478, 390); ctx.lineTo(458, 390);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(812, 116); ctx.lineTo(770, 116); ctx.lineTo(792, 390); ctx.lineTo(812, 390);
  ctx.closePath(); ctx.fill();

  // The rug under the window.
  ctx.fillStyle = '#8a3b2e';
  roundRect(ctx, 470, 430, 330, 70, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, 484, 440, 302, 50, 8);
  ctx.stroke();
  ctx.fillStyle = '#c9b18c';
  ellipse(ctx, 635, 465, 60, 16);

  // The stove, left: stone, iron door, and a fire that breathes.
  ctx.fillStyle = PALETTE.stone;
  roundRect(ctx, 58, 250, 150, 190, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.stoneLight;
  roundRect(ctx, 70, 262, 126, 150, 6);
  ctx.fill();
  ctx.fillStyle = '#2b2320';
  roundRect(ctx, 92, 330, 82, 82, 6);
  ctx.fill();
  const flick = 0.75 + Math.sin(t * 7) * 0.12 + Math.sin(t * 13.7) * 0.08;
  const fire = ctx.createRadialGradient(133, 372, 4, 133, 372, 46);
  fire.addColorStop(0, PALETTE.flameCore);
  fire.addColorStop(0.5, `rgba(255,179,71,${0.85 * flick})`);
  fire.addColorStop(1, 'rgba(226,96,58,0)');
  ctx.fillStyle = fire;
  ellipse(ctx, 133, 372, 40, 36);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(120, 396, 26, 8);
  ctx.fillRect(140, 400, 26, 8);
  // Warm light spilling from the stove across the floor.
  const spill = ctx.createRadialGradient(133, 400, 10, 133, 400, 190);
  spill.addColorStop(0, 'rgba(255,179,71,0.20)');
  spill.addColorStop(1, 'rgba(255,179,71,0)');
  ctx.fillStyle = spill;
  ctx.fillRect(0, 300, 340, 240);
  // Kettle on top.
  ctx.fillStyle = '#3a3a3a';
  ellipse(ctx, 133, 252, 26, 10);
  ctx.fillRect(122, 236, 22, 16);
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(133, 240, 16, Math.PI, 0); ctx.stroke();

  // The coat rack.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(846, 210); ctx.lineTo(846, 440); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(846, 210); ctx.lineTo(812, 196); ctx.moveTo(846, 210); ctx.lineTo(880, 196); ctx.stroke();
  ctx.fillStyle = PALETTE.tealDark;
  ctx.beginPath();
  ctx.moveTo(846, 226); ctx.lineTo(818, 300); ctx.lineTo(830, 400); ctx.lineTo(862, 400); ctx.lineTo(874, 300);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(838, 226, 16, 34);
  // The matches box peeking from the pocket (before Wren takes it).
  if (!state.flags.matchesTaken) {
    ctx.fillStyle = '#b3392e';
    ctx.fillRect(856, 330, 16, 22);
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(856, 330, 16, 5);
  }

  // The desk, right, with its sticking drawer.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(902, 330, 170, 16);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(912, 346, 12, 96);
  ctx.fillRect(1050, 346, 12, 96);
  ctx.fillStyle = PALETTE.woodLight;
  roundRect(ctx, 916, 352, 140, 40, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 986, 372, 7, 7);
  if (state.flags.drawerOpened) {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(920, 392, 132, 10);
  }
  // Charts and a pencil on top.
  ctx.fillStyle = PALETTE.cream;
  ctx.save();
  ctx.translate(950, 316); ctx.rotate(-0.08);
  ctx.fillRect(0, 0, 64, 22);
  ctx.restore();
  ctx.strokeStyle = '#5a4a35';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(960, 322); ctx.lineTo(1000, 320); ctx.moveTo(958, 330); ctx.lineTo(990, 328); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(1020, 318, 34, 4);

  // The cupboard, tall, beside the desk.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, 1082, 190, 130, 250, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1147, 190); ctx.lineTo(1147, 440); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 1136, 320, 5, 5);
  ellipse(ctx, 1158, 320, 5, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(1082, 190, 130, 14);

  // The oil drum, squat, by the cupboard.
  ctx.fillStyle = '#4a5a52';
  roundRect(ctx, 1082, 440, 130, 100, 8);
  ctx.fill();
  ctx.fillStyle = '#5d6f66';
  ctx.fillRect(1082, 462, 130, 8);
  ctx.fillRect(1082, 508, 130, 8);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(1136, 432, 22, 12);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 1147, 494);

  // The fish bucket, by the window's left side.
  ctx.fillStyle = '#6a6f75';
  ctx.beginPath();
  ctx.moveTo(392, 440); ctx.lineTo(470, 440); ctx.lineTo(462, 528); ctx.lineTo(400, 528);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a3d40';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(431, 440, 34, Math.PI, 0); ctx.stroke();
  if (!state.flags.fishTaken) {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(408, 448); ctx.quadraticCurveTo(431, 428, 454, 448);
    ctx.stroke();
    ctx.fillStyle = '#c9a86a';
    ellipse(ctx, 452, 446, 5, 7);
  }

  // The lamp-room door, far right: arched, brass-handled, locked until the key.
  ctx.fillStyle = '#3a2a1a';
  roundRect(ctx, 1196, 146, 80, 296, 34);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, 1202, 152, 68, 290, 30);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1236, 152); ctx.lineTo(1236, 442); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 1222, 320, 7, 7);
  if (!state.flags.doorUnlocked) {
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(1232, 300, 8, 16);
  } else {
    ctx.fillStyle = 'rgba(255,220,140,0.9)';
    ctx.fillRect(1204, 156, 64, 282);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(1204, 156, 64, 282);
  }

  drawTomas(ctx, state, t);
}

// Old Tomas, seated by the stove: a big grey silhouette, white beard, pipe smoke
// curling up — the warmest shape in the cold room.
function drawTomas(ctx, state, t) {
  const x = 292;
  const y = 446;
  // Chair.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 46, y - 96, 10, 96);
  ctx.fillRect(x + 36, y - 96, 10, 96);
  ctx.fillRect(x - 52, y - 10, 104, 10);
  // Body: a heavy grey coat, knees up, hands in his lap.
  ctx.fillStyle = '#5d5a52';
  ctx.beginPath();
  ctx.moveTo(x - 44, y); ctx.lineTo(x - 40, y - 88); ctx.quadraticCurveTo(x, y - 108, x + 40, y - 88); ctx.lineTo(x + 44, y);
  ctx.closePath(); ctx.fill();
  // Head and beard.
  ctx.fillStyle = '#d9c1a3';
  ellipse(ctx, x, y - 118, 22, 24);
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 106); ctx.quadraticCurveTo(x - 16, y - 78, x, y - 72); ctx.quadraticCurveTo(x + 16, y - 78, x + 20, y - 106);
  ctx.closePath(); ctx.fill();
  // Cap and pipe.
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath(); ctx.ellipse(x, y - 134, 24, 9, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 24, y - 140, 48, 8);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 16, y - 108); ctx.lineTo(x + 34, y - 100); ctx.stroke();
  // Pipe smoke, curling.
  ctx.strokeStyle = `rgba(220,220,220,${0.35 + Math.sin(t * 1.4) * 0.1})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  const sx = x + 34;
  ctx.moveTo(sx, y - 100);
  ctx.quadraticCurveTo(sx + 8, y - 130, sx - 2, y - 150);
  ctx.quadraticCurveTo(sx - 10, y - 168, sx + 2, y - 184);
  ctx.stroke();
  // Eyes, half-closed in the warmth.
  ctx.fillStyle = '#241a12';
  ellipse(ctx, x - 8, y - 120, 2.5, 2);
  ellipse(ctx, x + 8, y - 120, 2.5, 2);
}

// ---------------------------------------------------------------------------
// The lamp room
// ---------------------------------------------------------------------------

function drawLampRoom(ctx, state, t) {
  // Round walls: stone, curving in shadow at the edges; a floor of dark boards.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#4a4640');
  wall.addColorStop(0.7, '#5d5a52');
  wall.addColorStop(1, '#3a372f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, 0, 50, SCENE_H);
  ctx.fillRect(VIEW_W - 50, 0, 50, SCENE_H);
  woodPlanks(ctx, 0, FLOOR_TOP, VIEW_W, FLOOR_BOTTOM - FLOOR_TOP, '#54402c', '#3e2d1e');
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, FLOOR_TOP - 4, VIEW_W, 4);

  // The gallery window, left: the whole bay, and the ship's far light.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, 108, 128, 264, 244, 10);
  ctx.fill();
  seaAndMoon(ctx, 120, 140, 240, 220, t);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(240, 140); ctx.lineTo(240, 360);
  ctx.moveTo(120, 250); ctx.lineTo(360, 250);
  ctx.stroke();

  // The great lens: the room's focal point, a tower of glass.
  const lx = 640;
  const ly = 236;
  // Pedestal.
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(lx - 110, 376, 220, 20);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(lx - 92, 356, 184, 22);
  // The glass: fogged white with salt until Wren cleans it.
  const fogged = !state.flags.lensClean;
  const glass = ctx.createRadialGradient(lx - 40, ly - 50, 10, lx, ly, 170);
  if (fogged) {
    glass.addColorStop(0, 'rgba(214,226,232,0.95)');
    glass.addColorStop(0.7, 'rgba(190,206,214,0.9)');
    glass.addColorStop(1, 'rgba(150,168,178,0.9)');
  } else {
    glass.addColorStop(0, 'rgba(200,228,255,0.55)');
    glass.addColorStop(0.7, 'rgba(140,190,230,0.45)');
    glass.addColorStop(1, 'rgba(90,140,190,0.5)');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(lx - 150, 376);
  ctx.lineTo(lx - 120, 130);
  ctx.quadraticCurveTo(lx, 84, lx + 120, 130);
  ctx.lineTo(lx + 150, 376);
  ctx.closePath();
  ctx.fill();
  // Brass rings around the lens.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(lx - 138, 300); ctx.lineTo(lx + 138, 300); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx - 148, 340); ctx.lineTo(lx + 148, 340); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx - 126, 210); ctx.lineTo(lx + 126, 210); ctx.stroke();
  // Salt streaks on the fogged glass.
  if (fogged) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i += 1) {
      const sx = lx - 110 + i * 44;
      ctx.beginPath();
      ctx.moveTo(sx, 150 + (i % 3) * 20);
      ctx.quadraticCurveTo(sx + 8, 240, sx - 4, 330);
      ctx.stroke();
    }
  } else {
    // Clean glass: a bright glint.
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(lx - 90, 150); ctx.lineTo(lx - 40, 140); ctx.lineTo(lx - 70, 260); ctx.lineTo(lx - 110, 270);
    ctx.closePath(); ctx.fill();
  }

  // The lamp beneath the lens: brass reservoir, wick, chimney.
  const lit = state.flags.lampLit;
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(lx - 70, 396, 140, 14);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(lx, 420, 62, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.ellipse(lx, 412, 62, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oil level in the reservoir's sight-glass.
  ctx.fillStyle = '#1d1d1d';
  ctx.fillRect(lx + 48, 396, 10, 40);
  if (state.flags.lampOiled || lit) {
    ctx.fillStyle = '#8a5a1a';
    ctx.fillRect(lx + 49, 404, 8, 30);
  }
  // Wick and chimney.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(lx - 4, 388, 8, 14);
  ctx.fillStyle = 'rgba(220,230,235,0.35)';
  ctx.beginPath();
  ctx.moveTo(lx - 22, 388); ctx.lineTo(lx - 14, 340); ctx.lineTo(lx + 14, 340); ctx.lineTo(lx + 22, 388);
  ctx.closePath(); ctx.fill();
  // The flame, when lit — and the beams it throws.
  if (lit) {
    const flame = ctx.createRadialGradient(lx, 372, 2, lx, 372, 60);
    flame.addColorStop(0, PALETTE.flameCore);
    flame.addColorStop(0.5, `rgba(255,179,71,${0.9 + Math.sin(t * 9) * 0.06})`);
    flame.addColorStop(1, 'rgba(226,96,58,0)');
    ctx.fillStyle = flame;
    ellipse(ctx, lx, 372, 46, 44);
    // Rotating beams through the clean lens.
    const beamAngle = t * 0.25;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(beamAngle);
    const beam = ctx.createLinearGradient(0, 0, 700, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.5)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(700, -90); ctx.lineTo(700, 90); ctx.lineTo(0, 14);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(beamAngle + Math.PI);
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(700, -90); ctx.lineTo(700, 90); ctx.lineTo(0, 14);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // Warm wash over the whole room.
    const wash = ctx.createRadialGradient(lx, 360, 20, lx, 360, 420);
    wash.addColorStop(0, 'rgba(255,200,110,0.28)');
    wash.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  }

  // The gull's nest on the gallery sill, right.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(980, 396); ctx.lineTo(1150, 396); ctx.lineTo(1120, 452); ctx.lineTo(1010, 452);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(990 + i * 20, 400);
    ctx.lineTo(1000 + i * 20, 448);
    ctx.stroke();
  }
  // The cloth, tucked in the nest until Wren takes it.
  if (state.flags.gullFed && !state.flags.clothTaken) {
    ctx.fillStyle = '#e8e0cc';
    ctx.beginPath();
    ctx.moveTo(1040, 396); ctx.lineTo(1090, 396); ctx.lineTo(1080, 420); ctx.lineTo(1050, 420);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b39a72';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(1050, 404); ctx.lineTo(1080, 404); ctx.stroke();
  }
  drawGull(ctx, state, t);

  // The stairs down, far right: a dark arch with worn steps.
  ctx.fillStyle = '#241a12';
  roundRect(ctx, 1196, 420, 80, 136, 30);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(1206, 512 - i * 22, 60, 8);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DOWN', 1236, 548);
}

// The gull: a fat grey silhouette with a yellow eye, sitting until it is fed.
function drawGull(ctx, state, t) {
  if (state.flags.gullFed) return;
  const x = 1065;
  const y = 372 + Math.sin(t * 2) * 2;
  ctx.fillStyle = '#dfe3e6';
  ellipse(ctx, x, y, 42, 26);
  ctx.fillStyle = '#c8ccd0';
  ctx.beginPath();
  ctx.moveTo(x - 30, y + 6); ctx.quadraticCurveTo(x - 62, y - 6, x - 40, y - 18); ctx.lineTo(x - 28, y - 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#dfe3e6';
  ellipse(ctx, x + 34, y - 22, 16, 14);
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(x + 46, y - 24); ctx.lineTo(x + 62, y - 18); ctx.lineTo(x + 46, y - 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, x + 38, y - 26, 3, 3);
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 8, y + 24); ctx.lineTo(x - 8, y + 34); ctx.moveTo(x + 8, y + 24); ctx.lineTo(x + 8, y + 34); ctx.stroke();
}

// ---------------------------------------------------------------------------
// Wren
// ---------------------------------------------------------------------------

// Wren reads by silhouette: a teal coat, a red scarf flying behind her, a dark
// bun, small boots that lift as she walks.
function drawWren(ctx, player, t) {
  const bob = player.walking ? Math.abs(Math.sin(player.phase)) * 5 : Math.sin(t * 1.6) * 1.2;
  const x = player.x;
  const y = player.y - bob;
  const dir = player.dir;
  const swing = player.walking ? Math.sin(player.phase) * 7 : 0;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x, player.y + 2, 26, 6);
  // Boots and legs.
  ctx.fillStyle = '#2b2320';
  ctx.fillRect(x - 12 + swing, y - 26, 9, 26);
  ctx.fillRect(x + 3 - swing, y - 26, 9, 26);
  // Coat: teal, flaring, belted.
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 24); ctx.lineTo(x - 13, y - 78); ctx.quadraticCurveTo(x, y - 86, x + 13, y - 78); ctx.lineTo(x + 20, y - 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.tealDark;
  ctx.fillRect(x - 20, y - 30, 40, 6);
  // Arms.
  ctx.strokeStyle = PALETTE.teal;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 12, y - 72); ctx.lineTo(x - 20, y - 44 + swing * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12, y - 72); ctx.lineTo(x + 20, y - 44 - swing * 0.5); ctx.stroke();
  // The red scarf, flying behind her.
  ctx.fillStyle = PALETTE.scarf;
  const tail = 18 + (player.walking ? 10 : 4) + Math.sin(t * 3) * 2;
  ctx.beginPath();
  ctx.moveTo(x - dir * 8, y - 82);
  ctx.lineTo(x - dir * tail, y - 74 + Math.sin(t * 4) * 3);
  ctx.lineTo(x - dir * tail, y - 66 + Math.sin(t * 4) * 3);
  ctx.lineTo(x - dir * 8, y - 70);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 12, y - 84, 24, 8);
  // Head and bun.
  ctx.fillStyle = '#e8c39a';
  ellipse(ctx, x, y - 96, 14, 15);
  ctx.fillStyle = '#2b1d12';
  ctx.beginPath();
  ctx.arc(x, y - 102, 14, Math.PI, 0);
  ctx.fill();
  ellipse(ctx, x - dir * 4, y - 112, 7, 7);
  // One eye, looking where she walks.
  ctx.fillStyle = '#241a12';
  ellipse(ctx, x + dir * 6, y - 96, 2, 2.5);
}

// ---------------------------------------------------------------------------
// Hotspot answers: glow, label, and the cursor that says what answers back
// ---------------------------------------------------------------------------

const CURSORS = { use: 'pointer', talk: 'pointer', look: 'help', walk: 'default' };

function drawHotspotAnswers(ctx, state, t) {
  const highlights = state.shotHighlights ?? [];
  const hotspots = currentHotspots(state);
  for (const h of hotspots) {
    const isHover = state.hover === h.id;
    const isFocus = state.focusIndex >= 0 && hotspots[state.focusIndex] === h;
    const isShot = highlights.includes(h.id);
    if (!isHover && !isFocus && !isShot) continue;
    const pulse = 0.55 + Math.sin(t * 4) * 0.2;
    ctx.strokeStyle = `rgba(232,194,104,${isShot ? 0.95 : pulse})`;
    ctx.lineWidth = isHover || isShot ? 3 : 2;
    roundRect(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 12);
    ctx.stroke();
    // The label, floating above the thing.
    ctx.font = 'bold 17px Georgia, serif';
    const labelW = ctx.measureText(h.label).width + 22;
    const lx = Math.max(8, Math.min(VIEW_W - labelW - 8, h.x + h.w / 2 - labelW / 2));
    const ly = Math.max(8, h.y - 34);
    ctx.fillStyle = 'rgba(11,14,26,0.88)';
    roundRect(ctx, lx, ly, labelW, 26, 13);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'center';
    ctx.fillText(h.label, lx + labelW / 2, ly + 18);
    // A small pulsing marker at the hotspot's heart.
    ctx.fillStyle = `rgba(232,194,104,${pulse})`;
    ellipse(ctx, h.x + h.w / 2, h.y + h.h / 2, 5, 5);
  }
}

// ---------------------------------------------------------------------------
// Inventory, dialogue, narration
// ---------------------------------------------------------------------------

function drawItemIcon(ctx, id, x, y, size) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 3;
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(-s * 0.12, -s * 0.14, s * 0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.05, 0); ctx.lineTo(s * 0.32, s * 0.28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.2, s * 0.16); ctx.lineTo(s * 0.28, s * 0.08); ctx.moveTo(s * 0.26, s * 0.22); ctx.lineTo(s * 0.34, s * 0.14); ctx.stroke();
  } else if (id === 'can' || id === 'canFull') {
    ctx.fillStyle = '#5d6f66';
    roundRect(ctx, -s * 0.28, -s * 0.1, s * 0.5, s * 0.34, 4); ctx.fill();
    ctx.strokeStyle = '#5d6f66';
    ctx.beginPath(); ctx.moveTo(s * 0.2, -s * 0.02); ctx.lineTo(s * 0.34, -s * 0.22); ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-s * 0.06, -s * 0.26, s * 0.12, s * 0.16);
    if (id === 'canFull') {
      ctx.fillStyle = '#8a5a1a';
      ctx.fillRect(-s * 0.2, s * 0.08, s * 0.34, s * 0.08);
    }
  } else if (id === 'fish') {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, 0); ctx.quadraticCurveTo(0, -s * 0.3, s * 0.3, 0); ctx.quadraticCurveTo(0, s * 0.3, -s * 0.3, 0);
    ctx.stroke();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.moveTo(s * 0.28, 0); ctx.lineTo(s * 0.4, -s * 0.12); ctx.lineTo(s * 0.4, s * 0.12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ellipse(ctx, -s * 0.18, -s * 0.04, 2.5, 2.5);
  } else if (id === 'matches' || id === 'matchesDry') {
    ctx.fillStyle = '#b3392e';
    roundRect(ctx, -s * 0.24, -s * 0.2, s * 0.48, s * 0.4, 3); ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(-s * 0.24, -s * 0.2, s * 0.48, s * 0.1);
    ctx.fillStyle = id === 'matchesDry' ? '#e8c268' : '#7a8a99';
    for (let i = 0; i < 3; i += 1) ellipse(ctx, -s * 0.14 + i * s * 0.14, s * 0.06, 3, 3);
  } else if (id === 'cloth') {
    ctx.fillStyle = '#e8e0cc';
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.22); ctx.lineTo(s * 0.3, -s * 0.22); ctx.lineTo(s * 0.22, s * 0.24); ctx.lineTo(-s * 0.22, s * 0.24);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b39a72';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-s * 0.2, 0); ctx.lineTo(s * 0.2, 0); ctx.moveTo(-s * 0.14, s * 0.12); ctx.lineTo(s * 0.14, s * 0.12); ctx.stroke();
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  // The strip: dark wood, a brass rail, and one slot per carried thing.
  ctx.fillStyle = '#1d1712';
  ctx.fillRect(0, BAR_Y, VIEW_W, BAR_H);
  ctx.fillStyle = '#2e241a';
  ctx.fillRect(0, BAR_Y, VIEW_W, 6);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Wren’s pockets', SLOT_X0, BAR_Y + 24);
  ctx.fillStyle = '#8a7a5c';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click a thing to hold it — then click where it belongs.  1–6 pick a pocket, M mutes.', VIEW_W - 28, BAR_Y + 24);
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const x = SLOT_X0 + i * (SLOT_SIZE + SLOT_GAP);
    const y = SLOT_Y;
    const item = state.inventory[i] ?? null;
    const selected = item && state.selected === item;
    ctx.fillStyle = selected ? '#3a2f1c' : '#241c14';
    roundRect(ctx, x, y, SLOT_SIZE, SLOT_SIZE, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : '#4a3a26';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, x, y, SLOT_SIZE, SLOT_SIZE, 8);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, x + SLOT_SIZE / 2, y + SLOT_SIZE / 2 - 8, 56);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[item].name, x + SLOT_SIZE / 2, y + SLOT_SIZE - 10);
    } else {
      ctx.fillStyle = '#5d4a32';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('—', x + SLOT_SIZE / 2, y + SLOT_SIZE / 2 + 5);
    }
  }
  // The scene name and the lamp's state, on the strip's right side.
  const f = state.flags;
  const lampState = f.lampLit ? 'The lamp burns bright' : f.lampOiled ? 'Lamp: oiled, waiting for fire' : f.doorUnlocked ? 'Lamp: dry, fogged, waiting' : 'The lamp is out';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.scene === 'cottage' ? 'The cottage' : 'The lamp room', 760, SLOT_Y + 30);
  ctx.fillStyle = f.lampLit ? PALETTE.flame : '#c9b18c';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(lampState, 760, SLOT_Y + 56);
  ctx.fillStyle = '#8a7a5c';
  ctx.fillText(f.lampLit ? 'The ship will see the light.' : 'The supply ship rounds the point before dawn.', 760, SLOT_Y + 80);
}

// The dialogue box sits to the right, leaving the left of the floor open — so
// Wren stays visible while she talks, instead of hiding behind her own words.
const DLG_X = 470;
const DLG_Y = SCENE_H - 176;
const DLG_W = VIEW_W - DLG_X - 90;
const DLG_H = 150;

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const x = DLG_X;
  const y = DLG_Y;
  const w = DLG_W;
  const h = DLG_H;
  ctx.fillStyle = 'rgba(11,14,26,0.92)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker, x + 24, y + 30);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '18px Georgia, serif';
  wrapText(ctx, d.text, x + 24, y + 52, w - 48, 24);
  // Choices, as small buttons along the bottom of the box.
  let cx = x + 24;
  ctx.font = '16px Georgia, serif';
  for (let i = 0; i < d.choices.length; i += 1) {
    const label = d.choices[i].label;
    const bw = ctx.measureText(label).width + 28;
    const by = y + h - 36;
    ctx.fillStyle = '#3a2f1c';
    roundRect(ctx, cx, by, bw, 26, 13);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.5;
    roundRect(ctx, cx, by, bw, 26, 13);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.textAlign = 'center';
    ctx.fillText(label, cx + bw / 2, by + 18);
    cx += bw + 12;
  }
  if (d.choices.length > 0) {
    ctx.fillStyle = '#8a7a5c';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Keys 1–3 choose · Esc closes', x + w - 16, y + 24);
  }
}

/** Wrap one paragraph into lines inside a width. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawNarration(ctx, state) {
  // The caption stays quiet while a dialogue is open — the two never overlap.
  if (!state.narration || state.dialogue) return;
  ctx.font = 'italic 18px Georgia, serif';
  const w = ctx.measureText(state.narration).width + 32;
  const x = (VIEW_W - Math.min(w, VIEW_W - 60)) / 2;
  // The caption bar rides just above the inventory strip, over the floor's edge.
  ctx.fillStyle = 'rgba(11,14,26,0.82)';
  roundRect(ctx, x, BAR_Y - 36, Math.min(w, VIEW_W - 60), 30, 15);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.textAlign = 'center';
  ctx.fillText(state.narration, VIEW_W / 2, BAR_Y - 15);
}

// ---------------------------------------------------------------------------
// Title and win overlays
// ---------------------------------------------------------------------------

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(7,9,18,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Wren and the Tide Lantern', VIEW_W / 2, 240);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A one-night point and click adventure', VIEW_W / 2, 286);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('The lamp is out, and the supply ship rounds the point before dawn.', VIEW_W / 2, 340);
  ctx.fillText('Click the floor to walk. Click glowing things to use them.', VIEW_W / 2, 370);
  ctx.fillText('Talk to Old Tomas — he remembers everything you do.', VIEW_W / 2, 400);
  ctx.fillStyle = '#3a2f1c';
  roundRect(ctx, VIEW_W / 2 - 130, 448, 260, 52, 26);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, VIEW_W / 2 - 130, 448, 260, 52, 26);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Begin the night', VIEW_W / 2, 482);
  ctx.fillStyle = '#8a7a5c';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Keyboard: arrows or WASD to walk · E to use · Tab to look around · 1–6 pockets · M mute', VIEW_W / 2, 540);
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(7,9,18,0.55)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is back.', VIEW_W / 2, 210);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Far out on the bay, the supply ship turns toward the light.', VIEW_W / 2, 256);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Wren walked ${state.steps} steps and clicked ${state.clicks} times to bring the lamp home.`, VIEW_W / 2, 300);
  ctx.fillText('Thank you for playing — press R to keep the light another night.', VIEW_W / 2, 330);
}

// ---------------------------------------------------------------------------
// The frame
// ---------------------------------------------------------------------------

/**
 * Paint one frame. `screen` is 'title', 'play' or 'won'; `t` is the scene clock
 * in seconds (fixed for screenshots, live for play).
 */
export function drawFrame(ctx, state, screen, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.scene === 'cottage') drawCottage(ctx, state, t);
  else drawLampRoom(ctx, state, t);
  drawHotspotAnswers(ctx, state, t);
  drawWren(ctx, state.player, t);
  drawInventory(ctx, state);
  // The caption stays off the title screen — the title has its own words.
  if (screen !== 'title') drawNarration(ctx, state);
  drawDialogue(ctx, state);
  if (screen === 'title') drawTitle(ctx, state);
  if (screen === 'won') drawWin(ctx, state);
  // Grain and a soft vignette, so the paint reads as paint.
  ctx.globalAlpha = 0.5;
  ctx.drawImage(grain(), 0, 0, VIEW_W, VIEW_H);
  ctx.globalAlpha = 1;
  const vig = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.85);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

/** The clickable rectangles of the dialogue choices, in the same layout as drawDialogue. */
export function dialogueChoiceRects(ctx, state) {
  const d = state.dialogue;
  if (!d) return [];
  const x = DLG_X;
  const y = DLG_Y;
  const h = DLG_H;
  let cx = x + 24;
  ctx.font = '16px Georgia, serif';
  return d.choices.map((choice) => {
    const bw = ctx.measureText(choice.label).width + 28;
    const rect = { x: cx, y: y + h - 36, w: bw, h: 26, next: choice.next };
    cx += bw + 12;
    return rect;
  });
}

/** The clickable rectangle of the title screen's Begin button. */
export const TITLE_BUTTON = { x: VIEW_W / 2 - 130, y: 448, w: 260, h: 52 };

/** The cursor the canvas shows for the hotspot under the pointer. */
export function cursorFor(hotspot) {
  if (!hotspot) return 'default';
  return CURSORS[hotspot.verb] ?? 'pointer';
}
