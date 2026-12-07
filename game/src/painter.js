// painter.js — every picture in the game is painted here, in code,
// on the one canvas: dusk gradients, a little deterministic grain
// for a storybook feel, layered silhouettes, and the cast. Nothing
// is loaded from disk; if it is on screen, a function below drew it.

import { SCENES, hotspotVisible } from './scenes.js';

export const W = 1280;
export const H = 800;

// A small deterministic hash-noise, so painted texture is the
// same on every load and every machine.
function grain(x, y) {
  let n = (x * 374761393 + y * 668265263) % 4294967296;
  n = ((n ^ (n >> 13)) * 1274126177) % 4294967296;
  return ((n ^ (n >> 16)) % 1000) / 1000;
}

function speckle(ctx, x0, y0, w, h, n, color, alpha, size) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const gx = Math.floor(x0 + grain(i, 7) * w);
    const gy = Math.floor(y0 + grain(3, i) * h);
    ctx.globalAlpha = alpha * (0.4 + grain(i, i) * 0.6);
    ctx.fillRect(gx, gy, size, size);
  }
  ctx.restore();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function path(ctx, points, color, close) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  if (close !== false) ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Soft pulsing rings on everything the player can use, so the
// interactive painting reads as interactive at a glance.
function sparkles(ctx, scene, state, time) {
  for (const h of SCENES[scene].hotspots) {
    if (!hotspotVisible(h, state)) continue;
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    for (let k = 0; k < 3; k++) {
      const phase = (time / 1400 + k / 3 + (h.x % 7) / 11) % 1;
      const sx = cx + Math.sin(phase * Math.PI * 2 + k * 2.1) * h.w * 0.32;
      const sy = cy + Math.cos(phase * Math.PI * 2 + k * 1.3) * h.h * 0.3;
      const r = 2 + Math.sin(phase * Math.PI) * 2.4;
      ctx.save();
      ctx.globalAlpha = 0.35 + Math.sin(phase * Math.PI) * 0.55;
      ctx.fillStyle = '#ffe9ad';
      ctx.beginPath();
      ctx.moveTo(sx, sy - r * 2);
      ctx.lineTo(sx + r * 0.7, sy - r * 0.7);
      ctx.lineTo(sx + r * 2, sy);
      ctx.lineTo(sx + r * 0.7, sy + r * 0.7);
      ctx.lineTo(sx, sy + r * 2);
      ctx.lineTo(sx - r * 0.7, sy + r * 0.7);
      ctx.lineTo(sx - r * 2, sy);
      ctx.lineTo(sx - r * 0.7, sy - r * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawSky(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 520);
}

function drawSun(ctx) {
  ellipse(ctx, 1085, 415, 95, 95, 'rgba(255,170,80,.22)');
  ellipse(ctx, 1085, 415, 58, 58, '#ffb35c');
  ellipse(ctx, 1085, 415, 44, 44, '#ffc978');
}

function drawSea(ctx, time) {
  const g = ctx.createLinearGradient(0, 470, 0, 800);
  g.addColorStop(0, '#2e6f79');
  g.addColorStop(0.35, '#1d4e5c');
  g.addColorStop(1, '#12333f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, W, 330);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,205,130,.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = 500 + row * 42;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x / 90 + time / 1600 + row * 1.7) * 3.5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.globalAlpha = 0.5 - row * 0.05;
    ctx.stroke();
  }
  ctx.restore();
  // The sun's road across the water.
  ctx.save();
  ctx.fillStyle = 'rgba(255,180,90,.20)';
  for (let i = 0; i < 16; i++) {
    const y = 486 + i * 19;
    const wdt = 30 + grain(i, 21) * 90;
    ctx.fillRect(1085 - wdt / 2 + Math.sin(time / 900 + i) * 6, y, wdt, 5);
  }
  ctx.restore();
}

// The mail boat: a dark hull and one warm window, creeping closer
// (and lower in the frame) with every puzzle solved.
function drawBoat(ctx, state) {
  const step = state.solved;
  const bx = 1150 - step * 46;
  const by = 428 + step * 7;
  const s = 1 + step * 0.13;
  ctx.save();
  ctx.translate(bx, by);
  ctx.scale(s, s);
  path(ctx, [[-70, 0], [70, 0], [52, 22], [-48, 22]], '#101d24');
  ctx.fillStyle = '#182b34';
  ctx.fillRect(-34, -20, 62, 20);
  ctx.fillRect(6, -38, 12, 20);
  ellipse(ctx, 0, -46, 5, 9, '#0e1a20');
  ctx.fillStyle = '#ffd982';
  ctx.fillRect(-22, -15, 9, 7);
  ctx.fillRect(0, -15, 9, 7);
  ctx.fillRect(20, -15, 9, 7);
  ctx.fillStyle = 'rgba(16,29,36,.5)';
  ctx.fillRect(-64, 24, 128, 4);
  ctx.restore();
}

function drawTower(ctx, state) {
  // The tower behind everything on the shore.
  ctx.save();
  path(ctx, [[668, 400], [692, 150], [772, 150], [796, 400]], '#31424c');
  path(ctx, [[668, 400], [692, 150], [724, 150], [712, 400]], '#3e5561');
  ctx.fillStyle = '#c8552e';
  ctx.fillRect(690, 128, 84, 24);
  ctx.fillStyle = '#22313a';
  ctx.fillRect(700, 84, 64, 46);
  if (state.lampLit) {
    ctx.fillStyle = '#ffd982';
    ctx.fillRect(706, 90, 52, 34);
  } else {
    ctx.fillStyle = '#5d7d88';
    ctx.fillRect(706, 90, 52, 34);
  }
  ctx.fillStyle = '#18262e';
  ctx.beginPath();
  ctx.moveTo(694, 84);
  ctx.lineTo(732, 52);
  ctx.lineTo(770, 84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22313a';
  ctx.fillRect(716, 268, 30, 44);
  speckle(ctx, 668, 150, 128, 250, 60, '#0e1c22', 0.25, 3);
  ctx.restore();
}

function drawCottageShape(ctx) {
  ctx.save();
  path(ctx, [[430, 580], [430, 420], [640, 420], [640, 580]], '#5a4030');
  path(ctx, [[408, 428], [535, 330], [662, 428]], '#33302e');
  ctx.fillStyle = '#ffd982';
  ctx.fillRect(452, 452, 42, 42);
  ctx.fillStyle = '#2b2018';
  ctx.fillRect(470, 452, 5, 42);
  ctx.fillRect(452, 470, 42, 5);
  // The door Wren needs the key for.
  ctx.fillStyle = '#274b57';
  ctx.fillRect(528, 388, 94, 192);
  ctx.fillStyle = '#1b333c';
  ctx.fillRect(536, 396, 78, 80);
  ellipse(ctx, 606, 492, 5, 5, '#e9b949');
  speckle(ctx, 430, 420, 210, 160, 40, '#241812', 0.3, 3);
  ctx.restore();
}

function drawShore(ctx, state, time) {
  drawSky(ctx, '#274b63', '#7a5a78', '#e8905a');
  drawSun(ctx);
  drawSea(ctx, time);
  drawBoat(ctx, state);
  drawTower(ctx, state);
  drawCottageShape(ctx);
  // The rocky island foreground.
  path(ctx, [[0, 800], [0, 640], [180, 600], [430, 622], [760, 596], [1010, 618], [1280, 590], [1280, 800]], '#4a3b31');
  path(ctx, [[0, 800], [0, 668], [240, 640], [560, 660], [900, 642], [1280, 636], [1280, 800]], '#5d4a3a');
  speckle(ctx, 0, 620, 1280, 180, 260, '#2e2119', 0.35, 3);
  speckle(ctx, 0, 620, 1280, 180, 120, '#c9a06a', 0.28, 2);
  // Sand patch where the feather lies.
  ellipse(ctx, 375, 668, 95, 22, '#c9a06a');
  // The jetty, reaching into the sea on the left.
  ctx.save();
  ctx.fillStyle = '#3a2b20';
  ctx.fillRect(40, 548, 260, 14);
  for (let i = 0; i < 5; i++) ctx.fillRect(58 + i * 56, 548, 12, 66);
  ctx.fillStyle = '#4c3828';
  for (let i = 0; i < 6; i++) ctx.fillRect(44 + i * 44, 540, 38, 9);
  ctx.restore();
  // The crate on the jetty.
  ctx.save();
  ctx.fillStyle = '#7a5a36';
  ctx.fillRect(96, 452, 128, 96);
  ctx.strokeStyle = '#54391f';
  ctx.lineWidth = 5;
  ctx.strokeRect(99, 455, 122, 90);
  ctx.beginPath();
  ctx.moveTo(99, 455); ctx.lineTo(221, 545);
  ctx.moveTo(221, 455); ctx.lineTo(99, 545);
  ctx.stroke();
  if (!state.flags.tookFish) {
    // A silvery tail sticks out of the crate, mid-wiggle.
    ctx.save();
    ctx.translate(160, 448);
    ctx.rotate(Math.sin(time / 300) * 0.16);
    path(ctx, [[0, 0], [-26, -26], [-6, -6], [14, -30]], '#b9d6de');
    ctx.restore();
  }
  ctx.restore();
  // The gull's rock, right of the jetty's world.
  ellipse(ctx, 955, 640, 130, 42, '#3c4a50');
  ellipse(ctx, 955, 622, 105, 34, '#4c5e66');
  speckle(ctx, 860, 590, 190, 60, 50, '#1f2b31', 0.3, 3);
  if (!state.flags.tookFeather) drawFeatherAt(ctx, 372, 660, 1);
  if (state.flags.gullFed && !state.flags.tookKey) drawKeyAt(ctx, 952, 606, 1);
}

function drawFeatherAt(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#eef3ee';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9c8bb';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, 3);
  ctx.lineTo(24, -3);
  ctx.stroke();
  ctx.restore();
}

function drawKeyAt(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#e9b949';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-12, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e9b949';
  ctx.fillRect(-4, -3, 30, 6);
  ctx.fillRect(16, 2, 6, 9);
  ctx.fillRect(24, 2, 6, 7);
  ctx.restore();
}

function drawCottage(ctx, state, time) {
  // Walls the colour of tea, one warm pool of lamplight.
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#4a3220');
  g.addColorStop(1, '#332216');
  ctx.fillStyle = '#3a2817';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ellipse(ctx, 640, 430, 560, 330, 'rgba(255,180,90,.10)');
  // Floorboards.
  ctx.fillStyle = '#54391f';
  ctx.fillRect(0, 660, W, 140);
  ctx.strokeStyle = 'rgba(20,12,6,.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 678 + i * 17);
    ctx.lineTo(W, 672 + i * 17);
    ctx.stroke();
  }
  // Window with the dusk still in it.
  ctx.fillStyle = '#274b63';
  ctx.fillRect(880, 120, 150, 170);
  ctx.fillStyle = '#e8905a';
  ctx.fillRect(880, 226, 150, 64);
  ctx.strokeStyle = '#241812';
  ctx.lineWidth = 8;
  ctx.strokeRect(880, 120, 150, 170);
  ctx.beginPath();
  ctx.moveTo(955, 120); ctx.lineTo(955, 290);
  ctx.moveTo(880, 205); ctx.lineTo(1030, 205);
  ctx.stroke();
  // The shelf and its library of jars.
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(90, 262, 430, 16);
  ctx.fillRect(90, 190, 430, 10);
  const jars = ['#7fb069', '#c96f4a', '#5d8a99', '#e9b949'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = jars[i];
    ctx.fillRect(300 + i * 52, 214, 34, 48);
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.fillRect(306 + i * 52, 220, 8, 36);
  }
  ctx.fillStyle = '#8a2f2a';
  ctx.fillRect(116, 208, 26, 54);
  ctx.fillRect(148, 216, 26, 46);
  if (!state.flags.tookOil) drawOilCanAt(ctx, 208, 236, 1.15);
  // The stove, ticking with heat.
  ctx.save();
  ctx.fillStyle = '#22252a';
  ctx.fillRect(428, 478, 156, 178);
  ctx.fillRect(488, 402, 34, 80);
  ellipse(ctx, 506, 560, 34, 40, '#15171b');
  ellipse(ctx, 506, 560, 22, 27, '#e07a3f');
  ellipse(ctx, 506, 566, 12, 15, '#ffb35c');
  ctx.fillStyle = '#3a3f47';
  ctx.fillRect(418, 462, 176, 16);
  ctx.restore();
  // Stairs climbing out of the right side of the room.
  ctx.save();
  ctx.fillStyle = '#6b4a2c';
  for (let i = 0; i < 7; i++) ctx.fillRect(1052 + i * 4, 640 - i * 74, 228 - i * 4, 20);
  ctx.fillStyle = '#54391f';
  for (let i = 0; i < 7; i++) ctx.fillRect(1052, 640 - i * 74, 14, 74);
  ctx.restore();
  // The door back out, left.
  ctx.fillStyle = '#274b57';
  ctx.fillRect(28, 388, 96, 272);
  ellipse(ctx, 108, 530, 5, 5, '#e9b949');
  // A hanging oil lamp over the middle of the room.
  ctx.strokeStyle = '#1d130a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 84); ctx.stroke();
  ellipse(ctx, 640, 118, 30, 36, '#ffd982');
  ellipse(ctx, 640, 112, 46, 46, 'rgba(255,200,100,.22)');
}

function drawOilCanAt(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#5d8a99';
  ctx.fillRect(-16, -22, 32, 40);
  ctx.fillStyle = '#2c4a54';
  ctx.fillRect(-16, -22, 32, 8);
  ctx.strokeStyle = '#2c4a54';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -14);
  ctx.lineTo(28, -30);
  ctx.stroke();
  ellipse(ctx, 29, -31, 4, 4, '#2c4a54');
  ctx.restore();
}

function drawLampRoom(ctx, state, time) {
  // Night, mostly: iron, glass, and the sea far below.
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#0d2233');
  g.addColorStop(1, '#123039');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Stars, deterministic.
  ctx.fillStyle = '#dfeeff';
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = 0.3 + grain(i, 31) * 0.6;
    ctx.fillRect(grain(i, 5) * 1280, grain(9, i) * 300, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
  ellipse(ctx, 1120, 90, 34, 34, '#e8eef2');
  ellipse(ctx, 1106, 80, 30, 30, '#0d2233');
  // The sea below the gallery.
  ctx.fillStyle = '#16323e';
  ctx.fillRect(0, 640, W, 160);
  ctx.fillStyle = 'rgba(255,220,150,.25)';
  for (let i = 0; i < 10; i++) ctx.fillRect(grain(i, 41) * 1200, 660 + grain(3, i) * 110, 26, 3);
  // Glass panes of the lamp room.
  ctx.strokeStyle = '#060f14';
  ctx.lineWidth = 10;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 320, 60);
    ctx.lineTo(i * 320, 640);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(W, 60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(W, 640); ctx.stroke();
  // Iron floor.
  ctx.fillStyle = '#1c2a31';
  ctx.fillRect(0, 668, W, 132);
  speckle(ctx, 0, 668, 1280, 132, 90, '#0a151a', 0.4, 3);
  // The hatch and stair head, left.
  ctx.fillStyle = '#101c22';
  ctx.fillRect(36, 470, 140, 198);
  ctx.fillStyle = '#26363e';
  for (let i = 0; i < 4; i++) ctx.fillRect(48, 500 + i * 42, 116, 12);
  drawGreatLamp(ctx, state, time);
}

function drawGreatLamp(ctx, state, time) {
  const cx = 640;
  ctx.save();
  // Pedestal and brasswork.
  ctx.fillStyle = '#31424c';
  ctx.fillRect(cx - 90, 452, 180, 216);
  ctx.fillStyle = '#e9b949';
  ctx.fillRect(cx - 100, 440, 200, 14);
  ctx.fillRect(cx - 60, 300, 120, 14);
  // The lens: stacked glass rings around the flame.
  const lit = state.lampLit;
  for (let i = 0; i < 5; i++) {
    const wdt = 150 - Math.abs(i - 2) * 22;
    ctx.fillStyle = lit ? 'rgba(255,217,130,.85)' : 'rgba(140,180,195,.4)';
    ctx.fillRect(cx - wdt / 2, 322 + i * 24, wdt, 20);
  }
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - 78, 316, 156, 128);
  if (state.flags.lampFilled && !lit) {
    ellipse(ctx, cx, 396, 10, 14, '#7fb069');
  }
  if (lit) {
    // The flame's heart, and the beam sweeping out to sea.
    ellipse(ctx, cx, 384, 17, 26, '#fff3c4');
    ellipse(ctx, cx, 384, 30, 40, 'rgba(255,190,80,.5)');
    const sweep = Math.sin(time / 2600) * 0.5;
    ctx.save();
    ctx.translate(cx, 384);
    ctx.rotate(sweep - 0.12);
    const beam = ctx.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, 'rgba(255,220,140,.5)');
    beam.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(640, -86);
    ctx.lineTo(640, 86);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(cx, 384);
    ctx.rotate(sweep + Math.PI + 0.12);
    const beam2 = ctx.createLinearGradient(0, 0, 560, 0);
    beam2.addColorStop(0, 'rgba(255,220,140,.32)');
    beam2.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = beam2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(560, -70);
    ctx.lineTo(560, 70);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Wren: a clear silhouette in a yellow oilskin, sou'wester hat,
// with a gentle bob while walking and a lantern-swing arm.
export function drawWren(ctx, wren, time) {
  const bob = wren.walking ? Math.abs(Math.sin(time / 130)) * 5 : Math.sin(time / 700) * 1.2;
  const x = wren.x;
  const y = wren.y - bob;
  const face = wren.face || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face, 1);
  // Shadow.
  ellipse(ctx, 0, bob - 1, 30, 7, 'rgba(0,0,0,.3)');
  // Legs and boots.
  const stride = wren.walking ? Math.sin(time / 130) * 11 : 0;
  ctx.strokeStyle = '#26343c';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-6 + stride, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(8 - stride, -4); ctx.stroke();
  ctx.fillStyle = '#141d22';
  ctx.fillRect(-14 + stride, -8, 17, 7);
  ctx.fillRect(2 - stride, -8, 17, 7);
  // The yellow coat, bell-shaped.
  path(ctx, [[-24, -118], [24, -118], [32, -46], [-32, -46]], '#e9b949');
  path(ctx, [[0, -118], [24, -118], [32, -46], [0, -46]], '#dca93a');
  ctx.fillStyle = '#8a6420';
  ctx.fillRect(-32, -52, 64, 7);
  // Arm, swinging a little as she walks.
  const swing = wren.walking ? Math.sin(time / 130) * 8 : 2;
  ctx.strokeStyle = '#e9b949';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(18, -108); ctx.lineTo(30, -70 + swing); ctx.stroke();
  ellipse(ctx, 31, -66 + swing, 6, 6, '#e8b98d');
  ctx.beginPath(); ctx.moveTo(-18, -108); ctx.lineTo(-28, -72 - swing); ctx.stroke();
  ellipse(ctx, -29, -68 - swing, 6, 6, '#e8b98d');
  // Head and sou'wester.
  ellipse(ctx, 0, -136, 17, 19, '#e8b98d');
  path(ctx, [[-24, -146], [24, -146], [14, -160], [-14, -160]], '#e9b949');
  ctx.fillStyle = '#c9932b';
  ctx.fillRect(-26, -149, 52, 6);
  // A determined eye.
  ellipse(ctx, 7, -136, 2.4, 3.2, '#26343c');
  ctx.restore();
}

export function drawGull(ctx, state, time) {
  // After feeding, the Captain hops down beside his rock.
  const fed = state.flags.gullFed;
  const x = fed ? 1052 : 955;
  const y = fed ? 632 : 588;
  const hop = fed ? 0 : Math.sin(time / 500) * 2;
  ctx.save();
  ctx.translate(x, y - hop);
  ellipse(ctx, 0, 34, 34, 9, 'rgba(0,0,0,.25)');
  // Body.
  ellipse(ctx, 0, 8, 36, 24, '#f2f4f2');
  ellipse(ctx, -8, 2, 26, 15, '#dde5e6');
  // Wing.
  path(ctx, [[-16, -2], [16, -6], [22, 10], [-6, 14]], '#c3ced1');
  // Head, turning now and then to regard the player.
  const tilt = Math.sin(time / 900) > 0.6 ? 0.18 : 0;
  ctx.save();
  ctx.translate(28, -14);
  ctx.rotate(tilt);
  ellipse(ctx, 0, 0, 15, 13, '#f7f9f7');
  path(ctx, [[12, -2], [32, 2], [12, 6]], '#e07a3f');
  ellipse(ctx, 5, -3, 2.6, 2.6, '#1c262b');
  ctx.restore();
  // Legs.
  ctx.strokeStyle = '#e07a3f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-6, 28); ctx.lineTo(-6, 38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 28); ctx.lineTo(8, 38); ctx.stroke();
  ctx.restore();
}

export function drawMarta(ctx, time) {
  const x = 845;
  const y = 682;
  const sway = Math.sin(time / 800) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, 2, 40, 9, 'rgba(0,0,0,.3)');
  // Long skirt and shawl.
  path(ctx, [[-16 + sway, -150], [16 + sway, -150], [38, 0], [-38, 0]], '#4c5e66');
  path(ctx, [[-30 + sway, -148], [30 + sway, -148], [22, -78], [-22, -78]], '#8a4a56');
  speckle(ctx, -28, -146, 56, 66, 26, '#5e2f38', 0.5, 3);
  // Arms folded, patient as geology.
  ctx.strokeStyle = '#8a4a56';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-18 + sway, -128); ctx.lineTo(14, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18 + sway, -128); ctx.lineTo(-14, -96); ctx.stroke();
  // Head with a grey bun.
  ellipse(ctx, sway, -168, 17, 19, '#e0b491');
  ellipse(ctx, sway, -186, 10, 8, '#cfd4d6');
  ellipse(ctx, sway - 4, -166, 2.2, 3, '#26343c');
  ellipse(ctx, sway + 6, -166, 2.2, 3, '#26343c');
  ctx.restore();
}

// One frame of the world. `wren` carries position and motion.
export function drawScene(ctx, scene, state, wren, time) {
  ctx.clearRect(0, 0, W, H);
  if (scene === 'shore') {
    drawShore(ctx, state, time);
    drawGull(ctx, state, time);
  } else if (scene === 'cottage') {
    drawCottage(ctx, state, time);
    drawMarta(ctx, time);
  } else {
    drawLampRoom(ctx, state, time);
  }
  drawWren(ctx, wren, time);
  sparkles(ctx, scene, state, time);
}

// Little painted icons for the inventory strip, drawn on demand
// onto the small canvas each slot owns.
export function drawIcon(canvas, item) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(24, 24);
  if (item === 'feather') drawFeatherAt(ctx, 0, 0, 0.85);
  else if (item === 'key') drawKeyAt(ctx, 0, 0, 0.9);
  else if (item === 'oilcan') drawOilCanAt(ctx, 0, 2, 1.05);
  else if (item === 'fish') {
    path(ctx, [[-20, 0], [-4, -10], [14, -6], [20, 0], [14, 6], [-4, 10]], '#b9d6de');
    path(ctx, [[14, 0], [24, -9], [24, 9]], '#8fb2bd');
    ellipse(ctx, -12, -2, 2.4, 2.4, '#26343c');
  } else if (item === 'matches') {
    ctx.fillStyle = '#c96f4a';
    ctx.fillRect(-16, -11, 32, 22);
    ctx.fillStyle = '#f2d492';
    ctx.fillRect(-16, -11, 32, 7);
    ctx.strokeStyle = '#8a4a2a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(2, -16); ctx.lineTo(10, 4); ctx.stroke();
    ellipse(ctx, 1, -17, 3.4, 3.4, '#8a2f2a');
  }
  ctx.restore();
}
