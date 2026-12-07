// All canvas painting: the three scenes, Mabel, Barnacle the cat, the HUD
// (dialogue bar, inventory strip, objective line), hotspot glints and the
// title and ending screens. Every picture in the game is drawn here, in code.
import { SCENE_HOTSPOTS } from './scenes.js';
import { ITEMS } from './state.js';

export const W = 1280;
export const H = 720;
export const SCENE_H = 556;
export const DIALOGUE_Y = 556;
export const INVENTORY_Y = 640;

// ---------- small drawing helpers ----------

function rr(ctx, x, y, w, h, r) {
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

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SCENE_H);
}

function stars(ctx, time, count, seed) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = ((seed * 7919 + i * 173) % 1240) + 20;
    const y = ((seed * 104729 + i * 97) % 180) + 10;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.7 + i * 1.7));
    ctx.globalAlpha = tw * 0.9;
    ctx.fillStyle = '#e8ecff';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

function updateRain(state, dt) {
  // a stable set of drops drifting down-left, shared by every window
  if (state.rain.length === 0) {
    for (let i = 0; i < 70; i++) {
      state.rain.push({ x: Math.random() * W, y: Math.random() * SCENE_H, v: 420 + Math.random() * 180 });
    }
  }
  for (const d of state.rain) {
    d.y += d.v * dt;
    d.x -= d.v * 0.22 * dt;
    if (d.y > SCENE_H) { d.y = -12; d.x = Math.random() * (W + 100); }
  }
}

function drawRainDrops(ctx, state) {
  ctx.save();
  ctx.strokeStyle = 'rgba(180, 200, 235, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const d of state.rain) {
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - 4, d.y + 13);
  }
  ctx.stroke();
  ctx.restore();
}

/** Rain visible only through a rectangular window — never across a room. */
function rainInRect(ctx, state, dt, x, y, w, h) {
  updateRain(state, dt);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  drawRainDrops(ctx, state);
  ctx.restore();
}

/** Rain visible only through a round window. */
function rainInCircle(ctx, state, dt, cx, cy, r) {
  updateRain(state, dt);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  drawRainDrops(ctx, state);
  ctx.restore();
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(W / 2, SCENE_H / 2, SCENE_H * 0.45, W / 2, SCENE_H / 2, W * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SCENE_H);
}

// ---------- Mabel, the keeper's apprentice ----------

export function drawMabel(ctx, x, y, face, walking, time) {
  const bob = walking ? Math.sin(time * 14) * 3 : Math.sin(time * 2) * 1.2;
  const legSwing = walking ? Math.sin(time * 14) * 9 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(face, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 2, 26, 6);
  // boots and legs
  ctx.strokeStyle = '#2a1c12';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -26); ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -26); ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // red hooded coat
  ctx.fillStyle = '#a63a2e';
  ctx.beginPath();
  ctx.moveTo(-20, -28);
  ctx.quadraticCurveTo(-24, -78, -10, -82);
  ctx.lineTo(10, -82);
  ctx.quadraticCurveTo(24, -78, 20, -28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8c2f24';
  ctx.fillRect(-20, -34, 40, 6);
  // hood and face
  ctx.fillStyle = '#a63a2e';
  ctx.beginPath();
  ctx.arc(0, -88, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(4, -87, 11, -Math.PI * 0.45, Math.PI * 0.55);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(9, -90, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // yellow scarf, fluttering
  ctx.strokeStyle = '#e8b93c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-8, -74);
  ctx.quadraticCurveTo(-26, -70 + Math.sin(time * 3) * 3, -34, -62 + Math.sin(time * 3) * 4);
  ctx.stroke();
  // lantern in her hand, warm glow
  const glow = ctx.createRadialGradient(26, -52, 2, 26, -52, 34);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.85)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(26, -52, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(21, -60, 10, 16);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(23, -58, 6, 12);
  ctx.restore();
}

// ---------- Barnacle the cat ----------

export function drawCat(ctx, x, y, sleeping, time) {
  ctx.save();
  ctx.translate(x, y);
  const breathe = Math.sin(time * 1.6) * 1.5;
  // tail, curling
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, -6);
  ctx.quadraticCurveTo(-44, -14, -38, -30 + Math.sin(time * 1.2) * 4);
  ctx.stroke();
  // body, a loaf
  ctx.fillStyle = '#6b543a';
  ctx.beginPath();
  ctx.ellipse(0, -12 + breathe * 0.4, 30, 16 + breathe * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  // stripes
  ctx.strokeStyle = '#4a3823';
  ctx.lineWidth = 3;
  for (const dx of [-14, -4, 6]) {
    ctx.beginPath();
    ctx.moveTo(dx, -26);
    ctx.lineTo(dx, -14);
    ctx.stroke();
  }
  // head with ears
  ctx.fillStyle = '#6b543a';
  ctx.beginPath();
  ctx.arc(24, -26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, -34); ctx.lineTo(17, -46); ctx.lineTo(22, -35); ctx.closePath();
  ctx.moveTo(28, -36); ctx.lineTo(33, -47); ctx.lineTo(36, -34); ctx.closePath();
  ctx.fill();
  if (sleeping) {
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(28, -27, 3, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(230, 235, 255, 0.85)';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('z', 44, -44 - Math.abs(Math.sin(time)) * 6);
    ctx.fillText('z', 52, -56 - Math.abs(Math.sin(time + 1)) * 6);
  } else {
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(28, -28, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- the three scenes ----------

function paintShoreScene(ctx, state, time) {
  skyGradient(ctx, [[0, '#141b38'], [0.45, '#3a3358'], [0.75, '#8a5238'], [1, '#c97a44']]);
  stars(ctx, time, 60, 3);
  // low sun glow on the horizon
  const sun = ctx.createRadialGradient(980, 330, 10, 980, 330, 260);
  sun.addColorStop(0, 'rgba(255, 170, 90, 0.55)');
  sun.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(700, 60, 580, 420);
  // sea
  const sea = ctx.createLinearGradient(0, 330, 0, SCENE_H);
  sea.addColorStop(0, '#274a68');
  sea.addColorStop(1, '#0e1c30');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, W, SCENE_H - 330);
  ctx.strokeStyle = 'rgba(160, 200, 235, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 350 + i * 30;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + time * 1.4 + i * 2) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // distant rocks and the ship
  ctx.fillStyle = '#0a1424';
  ctx.beginPath();
  ctx.moveTo(250, 360); ctx.lineTo(310, 305); ctx.lineTo(370, 360); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0a1424';
  ctx.beginPath();
  ctx.moveTo(1080, 340); ctx.lineTo(1140, 306); ctx.lineTo(1170, 340); ctx.closePath();
  ctx.fill();
  drawDistantShip(ctx, 620 + Math.sin(time * 0.5) * 8, 318);
  // the lighthouse: white tower, red bands, dark lamp
  ctx.save();
  ctx.translate(430, 0);
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(28, 470); ctx.lineTo(44, 150); ctx.lineTo(116, 150); ctx.lineTo(132, 470); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a63a2e';
  ctx.fillRect(38, 250, 84, 34);
  ctx.fillRect(32, 360, 96, 30);
  // gallery and lamp room (dark — the lamp is out)
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(30, 128, 100, 26);
  ctx.fillStyle = '#3a342c';
  ctx.fillRect(48, 96, 64, 34);
  ctx.fillStyle = state.flags.lampLit ? '#ffd98a' : '#1a2028';
  ctx.fillRect(56, 102, 48, 22);
  ctx.fillStyle = '#2c2620';
  ctx.beginPath();
  ctx.moveTo(44, 96); ctx.lineTo(80, 74); ctx.lineTo(116, 96); ctx.closePath();
  ctx.fill();
  // door at the base
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(62, 400, 36, 70);
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(62, 400, 36, 70);
  ctx.fillStyle = '#6b4a2c';
  ctx.beginPath();
  ctx.arc(90, 436, 4, 0, Math.PI * 2);
  ctx.fill();
  // doormat
  ctx.fillStyle = '#7a5c38';
  rr(ctx, 46, 468, 68, 14, 4);
  ctx.fill();
  ctx.restore();
  // rocky shore in the foreground
  ctx.fillStyle = '#232030';
  ctx.beginPath();
  ctx.moveTo(0, 470); ctx.lineTo(180, 430); ctx.lineTo(420, 480); ctx.lineTo(700, 450);
  ctx.lineTo(980, 486); ctx.lineTo(1280, 452); ctx.lineTo(1280, 556); ctx.lineTo(0, 556); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e2a3e';
  ctx.beginPath();
  ctx.moveTo(0, 510); ctx.lineTo(260, 488); ctx.lineTo(560, 520); ctx.lineTo(900, 500); ctx.lineTo(1280, 528);
  ctx.lineTo(1280, 556); ctx.lineTo(0, 556); ctx.closePath();
  ctx.fill();
  // rowboat with the fish
  ctx.save();
  ctx.translate(1050, 480);
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.lineTo(52, 26); ctx.lineTo(-52, 26); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-70, -4, 140, 8);
  if (!state.flags.fishTaken) {
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.ellipse(0, -12, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(20, -12); ctx.lineTo(32, -20); ctx.lineTo(32, -4); ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // lantern post
  ctx.save();
  ctx.translate(150, 470);
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(-4, -96, 8, 96);
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(-14, -116, 28, 22);
  const lg = ctx.createRadialGradient(0, -105, 2, 0, -105, 42);
  lg.addColorStop(0, 'rgba(255, 190, 90, 0.9)');
  lg.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(0, -105, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(-8, -113, 16, 16);
  ctx.restore();
  // seagull on the post
  ctx.save();
  ctx.translate(150, 392);
  ctx.fillStyle = '#e8ecf2';
  ellipse(ctx, 0, 0, 16, 10);
  ctx.beginPath();
  ctx.arc(14, -8, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33c';
  ctx.beginPath();
  ctx.moveTo(20, -9); ctx.lineTo(28, -6); ctx.lineTo(20, -5); ctx.closePath();
  ctx.fill();
  ctx.restore();
  drawMabel(ctx, state.mabel.x, state.mabel.y, state.mabel.face, state.mabel.walking, time);
}

function drawDistantShip(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#0a1424';
  ctx.fillRect(-34, -6, 68, 10);
  ctx.fillRect(-8, -26, 5, 20);
  ctx.fillRect(8, -20, 4, 14);
  ctx.fillStyle = 'rgba(255, 210, 120, 0.9)';
  ctx.fillRect(-20, -3, 4, 4);
  ctx.fillRect(4, -3, 4, 4);
  ctx.restore();
}

function paintKeepersRoom(ctx, state, time) {
  // warm interior: stone walls, wooden floor, firelight
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#4a3626');
  wall.addColorStop(1, '#2e2115');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.fillStyle = '#5a4430';
  ctx.fillRect(0, 0, W, 10);
  ctx.fillStyle = '#3a2c1e';
  for (let x = 0; x < W; x += 90) ctx.fillRect(x, 10, 3, 60);
  // floor
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, 470, W, SCENE_H - 470);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let y = 490; y < SCENE_H; y += 22) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // window with rain and the storm sea — rain only inside the glass
  ctx.save();
  ctx.translate(900, 80);
  ctx.fillStyle = '#0e1c30';
  rr(ctx, 0, 0, 150, 190, 8);
  ctx.fill();
  ctx.fillStyle = '#274a68';
  ctx.fillRect(8, 118, 134, 64);
  ctx.fillStyle = '#c97a44';
  ctx.fillRect(8, 106, 134, 12);
  drawDistantShip(ctx, 75, 150);
  ctx.strokeStyle = '#5a4430';
  ctx.lineWidth = 8;
  ctx.strokeRect(0, 0, 150, 190);
  ctx.beginPath(); ctx.moveTo(75, 0); ctx.lineTo(75, 190); ctx.stroke();
  ctx.restore();
  rainInRect(ctx, state, 0.016, 900, 80, 150, 190);
  // fireplace, left
  ctx.save();
  ctx.translate(120, 470);
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(-90, -180, 180, 180);
  ctx.fillStyle = '#1a1210';
  ctx.fillRect(-60, -120, 120, 120);
  const fire = ctx.createRadialGradient(0, -40, 6, 0, -40, 90);
  fire.addColorStop(0, 'rgba(255, 170, 60, 0.95)');
  fire.addColorStop(0.5, 'rgba(230, 110, 40, 0.5)');
  fire.addColorStop(1, 'rgba(230, 110, 40, 0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(0, -40, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath();
  ctx.moveTo(-26, -20);
  ctx.quadraticCurveTo(-10, -70 - Math.sin(time * 6) * 8, 0, -46);
  ctx.quadraticCurveTo(12, -72 - Math.cos(time * 5) * 8, 26, -20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-70, -24, 140, 12);
  ctx.restore();
  // mantel with the matches above the fire
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(30, 282, 180, 14);
  if (!state.flags.matchesTaken) {
    ctx.fillStyle = '#8c2f24';
    ctx.fillRect(96, 258, 44, 24);
    ctx.fillStyle = '#e8e2d4';
    ctx.fillRect(100, 250, 36, 10);
    ctx.fillStyle = '#2c2620';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('MATCHES', 100, 275);
  }
  // workbench with the oil can
  ctx.save();
  ctx.translate(560, 470);
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(-130, -90, 260, 16);
  ctx.fillRect(-120, -74, 14, 74);
  ctx.fillRect(106, -74, 14, 74);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-120, -40, 240, 40);
  if (!state.flags.oilTaken) drawOilCan(ctx, -40, -92);
  // drawer, stuck until oiled
  ctx.fillStyle = state.flags.drawerOiled ? '#7a5c38' : '#5a4028';
  ctx.fillRect(-110, -38, 100, 34);
  ctx.fillStyle = '#e8b93c';
  ctx.beginPath(); ctx.arc(-60, -21, 5, 0, Math.PI * 2); ctx.fill();
  if (state.flags.drawerOiled && !state.flags.handleTaken) {
    ctx.fillStyle = '#3a2c1e';
    ctx.fillRect(-110, -38, 100, 34);
    drawCrankHandle(ctx, -60, -21);
  }
  ctx.restore();
  // logbook on the table
  ctx.save();
  ctx.translate(820, 470);
  ctx.fillStyle = '#5a4430';
  ctx.fillRect(-70, -70, 140, 14);
  ctx.fillRect(-60, -56, 10, 56);
  ctx.fillRect(50, -56, 10, 56);
  ctx.fillStyle = '#7a2e22';
  rr(ctx, -34, -92, 68, 24, 3);
  ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ctx.fillRect(-30, -90, 60, 20);
  ctx.fillStyle = '#2c2620';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('logbook', -24, -76);
  ctx.restore();
  // stairs up, right — a stepped climb to an arched doorway, with a handrail
  ctx.save();
  ctx.fillStyle = '#3a2c1e';
  ctx.beginPath();
  ctx.moveTo(1100, 470);
  ctx.lineTo(1100, 440); ctx.lineTo(1126, 440); ctx.lineTo(1126, 410); ctx.lineTo(1152, 410);
  ctx.lineTo(1152, 380); ctx.lineTo(1178, 380); ctx.lineTo(1178, 350); ctx.lineTo(1204, 350);
  ctx.lineTo(1204, 320); ctx.lineTo(1230, 320); ctx.lineTo(1230, 470);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1100, 440); ctx.lineTo(1126, 440); ctx.lineTo(1126, 410); ctx.lineTo(1152, 410);
  ctx.lineTo(1152, 380); ctx.lineTo(1178, 380); ctx.lineTo(1178, 350); ctx.lineTo(1204, 350);
  ctx.lineTo(1204, 320); ctx.lineTo(1230, 320);
  ctx.stroke();
  // handrail
  ctx.strokeStyle = '#6b4a2c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1104, 420); ctx.lineTo(1226, 300);
  ctx.stroke();
  // arched doorway at the top
  ctx.fillStyle = '#171208';
  ctx.beginPath();
  ctx.moveTo(1200, 320); ctx.lineTo(1200, 268);
  ctx.quadraticCurveTo(1235, 236, 1270, 268);
  ctx.lineTo(1270, 320); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 190, 90, 0.25)';
  ctx.fillRect(1216, 268, 38, 52);
  ctx.restore();
  drawCat(ctx, 1085, 468, !state.flags.catMoved, time);
  drawMabel(ctx, state.mabel.x, state.mabel.y, state.mabel.face, state.mabel.walking, time);
}

function paintLampRoom(ctx, state, time) {
  // round lamp room: brass, glass, storm outside the windows
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, '#2c2418');
  wall.addColorStop(1, '#171208');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, SCENE_H);
  // two round windows with the storm
  for (const wx of [180, 1100]) {
    ctx.save();
    ctx.translate(wx, 150);
    ctx.fillStyle = '#0e1c30';
    ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#274a68';
    ctx.fillRect(-70, 20, 140, 50);
    drawDistantShip(ctx, -10 + Math.sin(time * 0.5) * 6, 58);
    ctx.strokeStyle = '#b08d4f';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-78, 0); ctx.lineTo(78, 0); ctx.stroke();
    ctx.restore();
  }
  rainInCircle(ctx, state, 0.016, 180, 150, 78);
  rainInCircle(ctx, state, 0.016, 1100, 150, 78);
  // floor
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, 470, W, SCENE_H - 470);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let y = 490; y < SCENE_H; y += 22) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // the great lamp: brass frame, Fresnel lens, funnel
  ctx.save();
  ctx.translate(640, 300);
  const lit = state.flags.lampLit;
  if (lit) {
    const beam = ctx.createRadialGradient(0, 0, 20, 0, 0, 420);
    beam.addColorStop(0, 'rgba(255, 214, 130, 0.75)');
    beam.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.arc(0, 0, 420, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#4a3a22';
  ctx.fillRect(-30, 120, 60, 60);
  ctx.fillStyle = '#b08d4f';
  ctx.fillRect(-110, -120, 220, 16);
  ctx.fillRect(-110, 104, 220, 16);
  ctx.fillRect(-110, -120, 16, 240);
  ctx.fillRect(94, -120, 16, 240);
  // lens panels
  ctx.fillStyle = lit ? '#ffe9a8' : '#5a6a78';
  for (let i = 0; i < 4; i++) ctx.fillRect(-92 + i * 48, -100, 40, 188);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) ctx.strokeRect(-92 + i * 48, -100, 40, 188);
  // the wick and oil level
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(-8, 88, 16, 16);
  if (state.flags.lampOiled) {
    ctx.fillStyle = '#8a6a2e';
    ctx.fillRect(-70, 84, 140, 12);
  }
  if (lit) {
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath();
    ctx.moveTo(0, 60);
    ctx.quadraticCurveTo(-16, 20, 0, -6);
    ctx.quadraticCurveTo(16, 20, 0, 60);
    ctx.fill();
  }
  // funnel on the side
  ctx.fillStyle = '#8a6a2e';
  ctx.beginPath();
  ctx.moveTo(130, -40); ctx.lineTo(170, -40); ctx.lineTo(150, -8); ctx.lineTo(140, -8); ctx.closePath();
  ctx.fill();
  ctx.restore();
  // the winding crank, right of the lamp
  ctx.save();
  ctx.translate(950, 430);
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(-14, -60, 28, 100);
  ctx.strokeStyle = '#b08d4f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, -70, 42, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + (state.flags.wickRaised ? 0.6 : 0);
    ctx.beginPath();
    ctx.moveTo(0, -70);
    ctx.lineTo(Math.cos(a) * 42, -70 + Math.sin(a) * 42);
    ctx.stroke();
  }
  if (state.flags.crankAttached) {
    ctx.strokeStyle = '#d8b25e';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(48, -30); ctx.stroke();
    ctx.fillStyle = '#d8b25e';
    ctx.beginPath(); ctx.arc(48, -30, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  drawMabel(ctx, state.mabel.x, state.mabel.y, state.mabel.face, state.mabel.walking, time);
}

// ---------- item icons (drawn, no image files) ----------

export function drawOilCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a8f96';
  rr(ctx, -16, -26, 34, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#6a6f76';
  ctx.fillRect(-20, -34, 12, 10);
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(18, -22); ctx.lineTo(30, -34); ctx.stroke();
  ctx.restore();
}

function drawCrankHandle(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#d8b25e';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(14, -8); ctx.stroke();
  ctx.fillStyle = '#d8b25e';
  ctx.beginPath(); ctx.arc(16, -10, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-16, 10, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const k = s / 48;
  ctx.scale(k, k);
  if (id === 'brass-key') {
    ctx.strokeStyle = '#d8b25e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-6, -6, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, 2); ctx.lineTo(20, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 14); ctx.lineTo(20, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, 18); ctx.lineTo(24, 12); ctx.stroke();
  } else if (id === 'fish') {
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(30, -8); ctx.lineTo(30, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath(); ctx.arc(-14, -2, 2, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'oil-can') {
    drawOilCan(ctx, 0, 6);
  } else if (id === 'matches') {
    ctx.fillStyle = '#8c2f24';
    ctx.fillRect(-16, -14, 32, 26);
    ctx.fillStyle = '#e8e2d4';
    ctx.fillRect(-12, -20, 24, 8);
    ctx.fillStyle = '#2c2620';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.fillText('MATCH', -11, 4);
  } else if (id === 'crank-handle') {
    drawCrankHandle(ctx, 0, 0);
  }
  ctx.restore();
}

// ---------- HUD: objective, dialogue bar, inventory strip ----------

function paintObjective(ctx, state) {
  const text = state.flags.lampLit
    ? 'The lamp burns — the Wayfarer is coming home.'
    : 'Relight the great lamp before the Wayfarer reaches the rocks.';
  ctx.save();
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = 'rgba(10, 14, 28, 0.55)';
  const w = ctx.measureText(text).width + 28;
  rr(ctx, 18, 14, w, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#e8d9a8';
  ctx.fillText(text, 32, 36);
  // mute note, top right
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(232, 217, 168, 0.75)';
  ctx.textAlign = 'right';
  ctx.fillText('M to mute sound', W - 24, 36);
  ctx.restore();
}

export function paintDialogueBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#1c150e';
  ctx.fillRect(0, DIALOGUE_Y, W, INVENTORY_Y - DIALOGUE_Y);
  ctx.fillStyle = '#f2e6c8';
  ctx.fillRect(0, DIALOGUE_Y, W, 3);
  const d = state.dialogue;
  if (d.speaker) {
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillStyle = '#e8b93c';
    ctx.fillText(d.speaker, 28, DIALOGUE_Y + 28);
  }
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f2e9d0';
  const text = d.shown
    || (state.scene === 'ending' ? 'Click anywhere to play again.' : 'Click a glowing hotspot — or just walk and look around.');
  wrapText(ctx, text, d.speaker ? 28 : 28, DIALOGUE_Y + 56, W - 56, 26);
  if (!d.typing && d.lines.length > 0) {
    ctx.fillStyle = '#e8b93c';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('▼', W - 28, DIALOGUE_Y + 62);
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

export function paintInventoryStrip(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, INVENTORY_Y, W, H - INVENTORY_Y);
  ctx.fillStyle = '#f2e6c8';
  ctx.fillRect(0, INVENTORY_Y, W, 3);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#c8a86a';
  ctx.fillText('INVENTORY', 28, INVENTORY_Y + 50);
  const slotW = 64;
  const slotH = 56;
  const startX = 150;
  for (let i = 0; i < 5; i++) {
    const x = startX + i * (slotW + 10);
    const y = INVENTORY_Y + 12;
    const id = state.inventory[i];
    ctx.fillStyle = state.selected === id ? '#4a3a1e' : '#1c150e';
    rr(ctx, x, y, slotW, slotH, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === id ? '#e8b93c' : '#5a4a30';
    ctx.lineWidth = state.selected === id ? 3 : 2;
    rr(ctx, x, y, slotW, slotH, 8);
    ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, x + slotW / 2, y + slotH / 2 + 4, 40);
      ctx.font = '10px Georgia, serif';
      ctx.fillStyle = '#8b93ad';
      ctx.textAlign = 'center';
      ctx.fillText(`${i + 1}`, x + slotW / 2, y + slotH - 4);
      ctx.textAlign = 'left';
    }
  }
  // selected item's name, or the scene's name
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#e8d9a8';
  const label = state.selected
    ? `${ITEMS[state.selected].name} — ${ITEMS[state.selected].blurb} (click a hotspot to use it)`
    : state.scene === 'shore'
      ? 'The Shore — dusk, and the storm is coming in.'
      : state.scene === 'room'
        ? 'The Keeper\u2019s Room — warm, close, and smelling of oil and rain.'
        : state.scene === 'lamp'
          ? 'The Lamp Room — the great lamp waits, dark and dry.'
          : 'The Ending — the beam is out, and the Wayfarer turns for home.';
  ctx.fillText(label, 560, INVENTORY_Y + 50);
  ctx.restore();
}

// ---------- hotspot glints ----------

export function paintHotspotGlints(ctx, state, hoverId, time) {
  const spots = SCENE_HOTSPOTS[state.scene] ?? [];
  for (const spot of spots) {
    if (spot.hidden && spot.hidden(state)) continue;
    const pulse = 0.45 + 0.3 * Math.sin(time * 2.4 + spot.x * 0.01);
    const isHover = hoverId === spot.id;
    ctx.save();
    ctx.globalAlpha = isHover ? 0.95 : pulse;
    ctx.strokeStyle = isHover ? '#ffd98a' : '#ffe9a8';
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -time * 24;
    rr(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // a small sparkle at the hotspot's corner
    const sx = spot.x + spot.w - 4;
    const sy = spot.y + 2;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 7); ctx.lineTo(sx + 2.5, sy - 2.5); ctx.lineTo(sx + 7, sy);
    ctx.lineTo(sx + 2.5, sy + 2.5); ctx.lineTo(sx, sy + 7); ctx.lineTo(sx - 2.5, sy + 2.5);
    ctx.lineTo(sx - 7, sy); ctx.lineTo(sx - 2.5, sy - 2.5); ctx.closePath();
    ctx.fill();
    if (isHover) {
      ctx.globalAlpha = 1;
      ctx.font = 'bold 15px Georgia, serif';
      const label = spot.label;
      const tw = ctx.measureText(label).width + 20;
      const lx = Math.max(8, Math.min(W - tw - 8, spot.x + spot.w / 2 - tw / 2));
      const ly = Math.max(8, spot.y - 34);
      ctx.fillStyle = 'rgba(10, 14, 28, 0.85)';
      rr(ctx, lx, ly, tw, 26, 13);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(label, lx + 10, ly + 18);
    }
    ctx.restore();
  }
}

// ---------- title and ending ----------

export function paintTitleScreen(ctx, state, time) {
  paintShoreScene(ctx, { ...state, mabel: { ...state.mabel, x: 300, y: 470, walking: false } }, time);
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 24, 0.62)';
  ctx.fillRect(0, 0, W, SCENE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8b93c';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('A POINT AND CLICK ADVENTURE', W / 2, 150);
  ctx.fillStyle = '#f2e9d0';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Mabel and the', W / 2, 225);
  ctx.fillText('Last Lighthouse', W / 2, 295);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = '#c8cdd8';
  ctx.fillText('The lamp is dark. The storm is here. The Wayfarer is out there.', W / 2, 350);
  ctx.fillText('Find what the lighthouse needs — and light it before the rocks do.', W / 2, 382);
  const pulse = 0.6 + 0.4 * Math.sin(time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', W / 2, 460);
  ctx.restore();
  paintDialogueBar(ctx, state);
  paintInventoryStrip(ctx, state);
}

export function paintEndingScreen(ctx, state, time) {
  // night sea, the beam sweeping, the ship turning for home
  skyGradient(ctx, [[0, '#0a1024'], [0.6, '#1c2a4a'], [1, '#3a4a6a']]);
  stars(ctx, time, 80, 11);
  const sea = ctx.createLinearGradient(0, 340, 0, SCENE_H);
  sea.addColorStop(0, '#1e3a56');
  sea.addColorStop(1, '#0a1626');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 340, W, SCENE_H - 340);
  // the lighthouse with its beam sweeping
  ctx.save();
  ctx.translate(180, 0);
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(28, 470); ctx.lineTo(44, 150); ctx.lineTo(116, 150); ctx.lineTo(132, 470); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a63a2e';
  ctx.fillRect(38, 250, 84, 34);
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(30, 128, 100, 26);
  ctx.fillStyle = '#3a342c';
  ctx.fillRect(48, 96, 64, 34);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(56, 102, 48, 22);
  const sweep = Math.sin(time * 0.6) * 0.5;
  ctx.save();
  ctx.translate(80, 112);
  ctx.rotate(sweep);
  const beam = ctx.createLinearGradient(0, 0, 900, 0);
  beam.addColorStop(0, 'rgba(255, 220, 140, 0.85)');
  beam.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -8); ctx.lineTo(900, -70); ctx.lineTo(900, 70); ctx.lineTo(0, 8); ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
  drawDistantShip(ctx, 900 + Math.sin(time * 0.4) * 10, 380);
  // the ship's wake, turning
  ctx.strokeStyle = 'rgba(200, 220, 250, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(760, 396);
  ctx.quadraticCurveTo(860, 420, 980, 396);
  ctx.stroke();
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 24, 0.55)';
  rr(ctx, W / 2 - 380, 60, 760, 150, 14);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('The beam sweeps out —', W / 2, 112);
  ctx.fillText('and the Wayfarer turns for home.', W / 2, 152);
  ctx.fillStyle = '#f2e9d0';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('“Not bad for one night\u2019s work, Keeper.” — Barnacle', W / 2, 188);
  ctx.restore();
  paintDialogueBar(ctx, state);
  paintInventoryStrip(ctx, state);
}

// ---------- top-level paint ----------

export function paintGame(ctx, state, hover) {
  ctx.clearRect(0, 0, W, H);
  if (state.title) {
    paintTitleScreen(ctx, state, state.time);
    return;
  }
  if (state.scene === 'ending') {
    paintEndingScreen(ctx, state, state.time);
    return;
  }
  if (state.scene === 'shore') paintShoreScene(ctx, state, state.time);
  else if (state.scene === 'room') paintKeepersRoom(ctx, state, state.time);
  else paintLampRoom(ctx, state, state.time);
  vignette(ctx);
  paintHotspotGlints(ctx, state, hover?.id ?? null, state.time);
  paintObjective(ctx, state);
  paintDialogueBar(ctx, state);
  paintInventoryStrip(ctx, state);
  if (hover && hover.cursor) drawCursor(ctx, hover.x, hover.y, hover.cursor);
}

// ---------- the custom cursor: a brass ring that says what answers back ----------

export function drawCursor(ctx, x, y, verb) {
  ctx.save();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
  if (verb) {
    ctx.font = 'bold 14px Georgia, serif';
    const tw = ctx.measureText(verb).width + 18;
    ctx.fillStyle = 'rgba(10, 14, 28, 0.9)';
    rr(ctx, x + 16, y - 24, tw, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(verb, x + 25, y - 7);
  }
  ctx.restore();
}
