// The Last Light of Marrow Bay — painting the scene.
//
// Every pixel of Marrow Bay is drawn here by hand on the canvas: the storm sky,
// the moon breaking through cloud, the black sea, the cliff, the striped
// lighthouse with its lamp room, the workbench, and Wren herself. Nothing is an
// image file; the whole backdrop is brushwork in code, so the game ships as
// plain text and plays with no network request at all.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// A tiny seeded random so rain and spray look the same every run with one seed.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lerp(a, b, t) { return a + (b - a) * t; }

// ---------------------------------------------------------------- sky & sea

function paintSky(ctx, t, lit) {
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#101736');
  sky.addColorStop(0.45, '#22335c');
  sky.addColorStop(0.8, '#4a4a6e');
  sky.addColorStop(1, '#6a5570');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 430);

  // The moon, bruised pale behind fast cloud.
  const moonX = 1010, moonY = 120;
  const glow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 150);
  glow.addColorStop(0, 'rgba(235, 228, 190, 0.85)');
  glow.addColorStop(0.35, 'rgba(220, 210, 170, 0.28)');
  glow.addColorStop(1, 'rgba(220, 210, 170, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(moonX - 160, moonY - 160, 320, 320);
  ctx.fillStyle = '#e9e0b8';
  ctx.beginPath(); ctx.arc(moonX, moonY, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190, 178, 140, 0.55)';
  ctx.beginPath(); ctx.arc(moonX - 10, moonY - 6, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(moonX + 12, moonY + 10, 6, 0, Math.PI * 2); ctx.fill();

  // Storm clouds, three ragged bands drifting with the clock.
  ctx.fillStyle = 'rgba(16, 20, 40, 0.85)';
  for (let band = 0; band < 3; band++) {
    const y = 60 + band * 62;
    const speed = 6 + band * 4;
    const off = (t * speed) % 340;
    for (let i = -1; i < 5; i++) {
      const cx = i * 340 + off - 60 + band * 40;
      cloudBlob(ctx, cx, y, 150 + band * 30, 26 + band * 8);
    }
  }

  // The sea: black-green water under a sickle of moonlight.
  const sea = ctx.createLinearGradient(0, 380, 0, 560);
  sea.addColorStop(0, '#2c3550');
  sea.addColorStop(0.5, '#16233a');
  sea.addColorStop(1, '#0a1226');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 380, VIEW_W, 180);
  const moonPath = ctx.createLinearGradient(880, 0, 1140, 0);
  moonPath.addColorStop(0, 'rgba(233, 224, 184, 0)');
  moonPath.addColorStop(0.5, 'rgba(233, 224, 184, 0.22)');
  moonPath.addColorStop(1, 'rgba(233, 224, 184, 0)');
  ctx.fillStyle = moonPath;
  ctx.fillRect(880, 384, 260, 170);

  // Rolling wave lines, each crest catching a little moonlight.
  ctx.strokeStyle = 'rgba(180, 200, 230, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const wy = 400 + row * 32;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const wave = Math.sin((x + t * 40 + row * 90) / 90) * 6;
      const y = wy + wave;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // The mail ship is drawn by paintScene at its own position, drifting in.
}

function cloudBlob(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, h, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w * 0.28, y + h * 0.35, w * 0.32, h * 0.8, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.3, y + h * 0.3, w * 0.34, h * 0.75, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------- the ship

export function drawShipAt(ctx, x, y, t, lit) {
  ctx.save();
  ctx.translate(x, y);
  // Hull: a dark workboat with a warm cabin window.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.lineTo(44, 18); ctx.lineTo(-44, 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(-26, -22, 52, 22);
  ctx.fillStyle = lit ? '#ffd98a' : '#f4c95d';
  ctx.fillRect(-18, -16, 12, 10);
  ctx.fillRect(2, -16, 12, 10);
  // Mast and a sail reefed against the gale.
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, -64); ctx.stroke();
  ctx.fillStyle = '#d8cbb2';
  ctx.beginPath(); ctx.moveTo(2, -62); ctx.lineTo(34, -24); ctx.lineTo(2, -24); ctx.closePath(); ctx.fill();
  // A lantern swinging at the bow, and spray at the waterline.
  const swing = Math.sin(t * 1.4) * 4;
  ctx.fillStyle = '#ffdf8a';
  ctx.beginPath(); ctx.arc(-52 + swing, -8, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(200, 220, 240, 0.5)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-70, 20); ctx.quadraticCurveTo(-40, 10 + Math.sin(t * 2) * 3, -10, 20);
  ctx.moveTo(10, 20); ctx.quadraticCurveTo(40, 12 + Math.cos(t * 2) * 3, 70, 20);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- cliff & light

function paintCliff(ctx, t, lit) {
  // The cliff top Wren stands on: dark headland grass and broken rock.
  const ground = ctx.createLinearGradient(0, 520, 0, VIEW_H);
  ground.addColorStop(0, '#46423a');
  ground.addColorStop(0.25, '#33362c');
  ground.addColorStop(1, '#181a20');
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(220, 520, 460, 548);
  ctx.quadraticCurveTo(700, 572, 900, 540);
  ctx.quadraticCurveTo(1100, 512, VIEW_W, 545);
  ctx.lineTo(VIEW_W, VIEW_H); ctx.lineTo(0, VIEW_H);
  ctx.closePath(); ctx.fill();

  // Wet rock outcrops and tufts of sea grass.
  ctx.fillStyle = '#23261f';
  rock(ctx, 90, 700, 70, 34); rock(ctx, 1180, 742, 90, 40); rock(ctx, 700, 762, 60, 26);
  ctx.strokeStyle = 'rgba(120, 140, 90, 0.5)'; ctx.lineWidth = 2;
  for (const [gx, gy] of [[240, 690], [420, 720], [560, 700], [980, 760], [150, 760]]) {
    for (let b = -2; b <= 2; b++) {
      ctx.beginPath(); ctx.moveTo(gx + b * 5, gy); ctx.quadraticCurveTo(gx + b * 6, gy - 16, gx + b * 9, gy - 22); ctx.stroke();
    }
  }

  // The lighthouse: cream-and-rust bands rising off the right headland.
  const lx = 1010, baseY = 560, topY = 96;
  ctx.fillStyle = '#1a1c22';
  ctx.beginPath(); ctx.moveTo(lx - 95, baseY + 6); ctx.lineTo(lx + 95, baseY + 6); ctx.lineTo(lx + 70, baseY - 60); ctx.lineTo(lx - 70, baseY - 60); ctx.closePath(); ctx.fill();
  const bands = ['#e8dcc0', '#a34a32', '#e8dcc0', '#a34a32', '#e8dcc0'];
  const bandH = (baseY - 60 - topY - 70) / bands.length;
  for (let i = 0; i < bands.length; i++) {
    const y0 = topY + 70 + i * bandH;
    const wTop = lerp(58, 78, i / bands.length);
    const wBot = lerp(58, 78, (i + 1) / bands.length);
    ctx.fillStyle = bands[i];
    ctx.beginPath();
    ctx.moveTo(lx - wTop, y0); ctx.lineTo(lx + wTop, y0);
    ctx.lineTo(lx + wBot, y0 + bandH); ctx.lineTo(lx - wBot, y0 + bandH);
    ctx.closePath(); ctx.fill();
  }
  // Gallery railing and the lamp room.
  ctx.fillStyle = '#20242e';
  ctx.fillRect(lx - 66, topY + 44, 132, 10);
  ctx.strokeStyle = '#20242e'; ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(lx + i * 20, topY + 44); ctx.lineTo(lx + i * 20, topY + 26); ctx.stroke(); }
  ctx.fillStyle = lit ? '#ffe9a8' : '#3a3f4a';
  ctx.fillRect(lx - 52, topY - 6, 104, 52);
  ctx.fillStyle = '#20242e';
  ctx.fillRect(lx - 56, topY - 10, 112, 8);
  ctx.beginPath(); ctx.moveTo(lx - 60, topY - 10); ctx.lineTo(lx, topY - 44); ctx.lineTo(lx + 60, topY - 10); ctx.closePath(); ctx.fill();
  // Lamp-room glass mullions.
  ctx.strokeStyle = 'rgba(20, 22, 30, 0.9)'; ctx.lineWidth = 3;
  for (const mx of [-26, 0, 26]) { ctx.beginPath(); ctx.moveTo(lx + mx, topY - 4); ctx.lineTo(lx + mx, topY + 44); ctx.stroke(); }
  if (lit) {
    const halo = ctx.createRadialGradient(lx, topY + 20, 8, lx, topY + 20, 180);
    halo.addColorStop(0, 'rgba(255, 220, 130, 0.75)');
    halo.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(lx - 190, topY - 160, 380, 360);
  }
  // The beam, sweeping slow across the sea once the lamp is lit.
  if (lit) {
    const sweep = Math.sin(t * 0.45) * 0.35;
    const beamAngle = 2.9 + sweep;
    const bx = lx, by = topY + 20;
    const beam = ctx.createLinearGradient(bx, by, bx + Math.cos(beamAngle) * 700, by + Math.sin(beamAngle) * 700);
    beam.addColorStop(0, 'rgba(255, 226, 140, 0.5)');
    beam.addColorStop(1, 'rgba(255, 226, 140, 0)');
    ctx.fillStyle = beam;
    ctx.save();
    ctx.translate(bx, by); ctx.rotate(beamAngle);
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(720, -120); ctx.lineTo(720, 120); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // The lighthouse door and the crank wheel beside it.
  ctx.fillStyle = '#2b1d12';
  ctx.fillRect(lx - 78, baseY - 96, 44, 96);
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
  ctx.strokeRect(lx - 78, baseY - 96, 44, 96);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(lx - 56, baseY - 48, 4, 0, Math.PI * 2); ctx.fill();
}

function rock(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------- the bench

function paintBench(ctx, t) {
  // Wren's workbench and the little table by the cliff path, set high on the
  // headland so they stay clear of the dialogue box at the screen's foot.
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(96, 580, 210, 14);
  ctx.fillRect(110, 594, 14, 84);
  ctx.fillRect(278, 594, 14, 84);
  ctx.fillStyle = '#5d4229';
  ctx.fillRect(96, 580, 210, 6);
  // A brass oil can, catching the lamplight even unlit.
  drawOilCan(ctx, 168, 556, 1);
  // A coil of rope and a spare wick tin.
  ctx.strokeStyle = '#8a6f4d'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(262, 570, 14, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(262, 570, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#6b7c8c';
  ctx.fillRect(226, 562, 18, 12);

  // The keeper's table: logbook, inkwell, and the box of matches.
  ctx.fillStyle = '#3f2c1c';
  ctx.fillRect(392, 580, 150, 12);
  ctx.fillRect(404, 592, 12, 58);
  ctx.fillRect(518, 592, 12, 58);
  drawMatchbox(ctx, 470, 568, 1);
  // The logbook, open, its pages fluttering in the gale.
  ctx.save();
  ctx.translate(428, 572); ctx.rotate(-0.06 + Math.sin(t * 1.1) * 0.01);
  ctx.fillStyle = '#d9cba6'; ctx.fillRect(-26, -8, 52, 16);
  ctx.fillStyle = '#c4b28a'; ctx.fillRect(0, -8, 2, 16);
  ctx.strokeStyle = 'rgba(60, 45, 30, 0.7)'; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-22, -3 + i * 4); ctx.lineTo(-4, -3 + i * 4); ctx.stroke(); }
  ctx.restore();
  // Inkwell.
  ctx.fillStyle = '#1c1c26'; ctx.beginPath(); ctx.arc(508, 576, 7, 0, Math.PI * 2); ctx.fill();
}

export function drawOilCan(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#b08d3e';
  ctx.beginPath(); ctx.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a44f';
  ctx.fillRect(-14, -26, 28, 14);
  ctx.fillStyle = '#8a6d2c';
  ctx.beginPath(); ctx.moveTo(14, -18); ctx.lineTo(34, -30); ctx.lineTo(34, -24); ctx.lineTo(16, -10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6d2c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-20, -12, 10, Math.PI * 0.6, Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 240, 180, 0.7)';
  ctx.fillRect(-10, -24, 6, 10);
  ctx.restore();
}

export function drawMatchbox(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#7a2e22';
  ctx.fillRect(-18, -10, 36, 20);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(-18, -10, 36, 6);
  ctx.fillStyle = '#2b1d12';
  ctx.font = 'bold 9px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('MATCHES', 0, 7);
  ctx.restore();
}

// ---------------------------------------------------------------- Wren

export function paintWren(ctx, x, y, t, lit) {
  const bob = Math.sin(t * 1.6) * 3;
  const sway = Math.sin(t * 0.9) * 0.02;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(sway);
  // Warm pool of lantern light at her feet.
  const pool = ctx.createRadialGradient(0, 6, 4, 0, 6, 90);
  pool.addColorStop(0, 'rgba(255, 205, 110, 0.28)');
  pool.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(-95, -80, 190, 110);
  // Cloak: deep teal, flaring in the wind.
  ctx.fillStyle = '#1f4d4a';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(26, -60, 30, -6);
  ctx.quadraticCurveTo(18, 4, -4, 2);
  ctx.quadraticCurveTo(-28, 4, -34, -8);
  ctx.quadraticCurveTo(-28, -58, -8, -96);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2a6b66';
  ctx.beginPath();
  ctx.moveTo(0, -96); ctx.quadraticCurveTo(14, -60, 16, -10); ctx.lineTo(-14, -10); ctx.quadraticCurveTo(-12, -60, 0, -96);
  ctx.closePath(); ctx.fill();
  // Hood and face in warm shadow.
  ctx.fillStyle = '#173a38';
  ctx.beginPath(); ctx.arc(0, -108, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(2, -106, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(2, -114, 12, Math.PI, Math.PI * 2); ctx.fill();
  // Eyes, bright and looking out to sea.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(6, -107, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(12, -107, 1.8, 0, Math.PI * 2); ctx.fill();
  // Her arm holds the storm lantern out toward the sea.
  ctx.strokeStyle = '#1f4d4a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(8, -72); ctx.lineTo(34, -58); ctx.stroke();
  ctx.fillStyle = '#c9a44f';
  ctx.fillRect(30, -62, 14, 20);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(33, -58, 8, 12);
  ctx.fillStyle = '#8a6d2c';
  ctx.fillRect(28, -66, 18, 4);
  // Boots planted on the cliff.
  ctx.fillStyle = '#2b1d12';
  ctx.fillRect(-16, -2, 12, 8);
  ctx.fillRect(6, -2, 12, 8);
  ctx.restore();
}

// ---------------------------------------------------------------- weather

function paintRain(ctx, t, seed) {
  const rand = mulberry32(seed);
  const drops = [];
  for (let i = 0; i < 90; i++) drops.push([rand() * VIEW_W, rand() * VIEW_H, 0.5 + rand() * 0.5]);
  ctx.strokeStyle = 'rgba(190, 210, 235, 0.35)';
  ctx.lineWidth = 1.4;
  for (const [dx, dy, speed] of drops) {
    const fall = (dy + t * 420 * speed) % VIEW_H;
    const x = (dx + t * 60 * speed) % VIEW_W;
    ctx.beginPath(); ctx.moveTo(x, fall); ctx.lineTo(x - 6, fall + 16); ctx.stroke();
  }
}

// ---------------------------------------------------------------- the frame

export function paintScene(ctx, state) {
  const t = state.time;
  const lit = state.lampLit;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  paintSky(ctx, t, lit);
  drawShipAt(ctx, state.shipX, 448 + Math.sin(t * 0.8) * 5, t, lit);
  paintCliff(ctx, t, lit);
  paintBench(ctx, t);
  // Wren stands on the near slope, clear of the dialogue box at the foot.
  paintWren(ctx, 640, 585, t, lit);
  paintRain(ctx, t, 7);
  // Vignette: the storm closes in at the edges, the lamp room stays the light.
  const vig = ctx.createRadialGradient(640, 380, 260, 640, 380, 760);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4, 6, 16, 0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
