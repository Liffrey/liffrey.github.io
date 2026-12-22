import { motifPath } from '../lib/posters.js';

// What plays on the TV and the arcade cabinet, drawn on small canvases. s = seconds.
const bike = new Path2D(motifPath('bike'));
const wrap = (v, n) => ((v % n) + n) % n;

function sun(ctx, x, y, r, horizon, from, to) { // a big low sun, sliced by stripes toward the horizon
  const g = ctx.createLinearGradient(0, y - r, 0, y + r);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 320, horizon);
  for (let i = 0; i < 5; i++) ctx.rect(320, y + i * 9, -320, 1 + i); // drawn the other way round: cut out
  ctx.clip();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
  ctx.restore();
}

// Evening: a bike racing toward the sun on a neon grid. 320x180
export function drawRace(ctx, s) {
  const H = 98;
  ctx.fillStyle = '#1b0a45';
  ctx.fillRect(0, 0, 320, 180);
  sun(ctx, 160, 78, 48, H, '#ffd24a', '#ff2a6a');
  ctx.fillStyle = '#0c0524';
  for (let i = 0; i < 22; i++) { const h = 8 + wrap(i * 37, 29); ctx.fillRect(wrap(i * 19 - s * 4, 418) - 60, H - h, 15, h); }
  ctx.fillStyle = '#12062e';
  ctx.fillRect(0, H, 320, 82);
  ctx.strokeStyle = '#ff3a9a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = -14; i <= 14; i++) { ctx.moveTo(160 + i * 9, H); ctx.lineTo(160 + i * 62, 180); }
  for (let i = 0; i < 9; i++) { const k = (i + wrap(s * 2.5, 1)) / 9, y = H + 82 * k * k; ctx.moveTo(0, y); ctx.lineTo(320, y); }
  ctx.stroke();
  ctx.save();
  ctx.translate(112 + Math.sin(s * 0.9) * 46, 74 + Math.sin(s * 13));
  ctx.scale(1.15, 1.15);
  ctx.fillStyle = '#ffffff';
  ctx.fill(bike);
  ctx.restore();
  ctx.fillStyle = '#50f0ff';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillText(`${190 + Math.round(Math.sin(s * 0.6) * 24)} KM/H`, 12, 22);
  ctx.fillStyle = '#ffd24a';
  ctx.fillRect(12, 29, 40 + wrap(s * 9, 60), 5);
}

// Night: a widescreen film, a lone rider crossing in front of a huge red sun. 320x180
export function drawFilm(ctx, s) {
  ctx.fillStyle = '#3a0f1c';
  ctx.fillRect(0, 0, 320, 180);
  sun(ctx, 210, 88, 56, 130, '#ff5a3a', '#c01030');
  for (const [speed, color, top] of [[3, '#22091a', 58], [8, '#12050f', 82]]) {
    ctx.fillStyle = color;
    for (let i = 0; i < 18; i++) { const y = top + wrap(i * 53, 44); ctx.fillRect(wrap(i * 27 - s * speed, 486) - 60, y, 24, 180 - y); }
  }
  ctx.fillStyle = '#070205';
  ctx.fillRect(0, 134, 320, 46);
  ctx.save();
  ctx.translate(wrap(s * 16, 420) - 80, 73);
  ctx.scale(0.72, 0.72);
  ctx.fillStyle = '#f4ecd8';
  ctx.fill(bike);
  ctx.restore();
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 320, 26);
  ctx.fillRect(0, 154, 320, 26);
}

// The arcade cabinet's attract mode: rows of little crabs marching, a ship shooting back. 48x40
const CRAB = ['0100010', '1111111', '1011101', '1111111', '0100010'];
export function drawInvaders(ctx, s) {
  ctx.fillStyle = '#04120e';
  ctx.fillRect(0, 0, 48, 40);
  const shift = Math.round(4 + Math.sin(s * 0.8) * 4);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    ctx.fillStyle = ['#ff5c9a', '#ffd040', '#40f0b0'][r];
    CRAB.forEach((line, y) => [...line].forEach((on, x) => {
      if (on === '1') ctx.fillRect(shift + c * 10 + x, 3 + r * 7 + y + (y === 4 && Math.floor(s * 2) % 2 ? -4 : 0), 1, 1);
    }));
  }
  const ship = Math.round(21 + Math.sin(s * 1.3) * 16);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ship, 36, 6, 2);
  ctx.fillRect(ship + 2, 34, 2, 2);
  ctx.fillRect(ship + 2, 32 - Math.floor(wrap(s * 24, 30)), 1, 3);
}
