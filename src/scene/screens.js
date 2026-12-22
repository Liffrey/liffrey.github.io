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

// Neon signs, read from top to bottom: noodles, computer street, bar, future city, pharmacy, games, cinema, bookshop, repairs, karaoke, sector 7.
export const SIGNS = ['ラーメン', '電脳街', '酒場', '未来都市', '薬局', 'ゲーム', '映画館', '本屋', '修理工場', 'カラオケ', '第七区'];
export const SIGN_FONT = "'Dela Gothic One Signs'";
const jp = px => `${px}px ${SIGN_FONT}, 'Yu Gothic UI', 'Noto Sans CJK JP', sans-serif`;

export const signAtlas = kit => kit.canvasTexture(SIGNS.length * 96, 384, ctx => { // one column per sign, stretched to its full height
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, SIGNS.length * 96, 384);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = jp(72);
  SIGNS.forEach((word, i) => [...word].forEach((ch, n) => {
    const cell = 384 / word.length;
    ctx.save();
    ctx.translate(i * 96 + 48, cell * (n + 0.5));
    ctx.scale(1, cell * 0.94 / 96); // the sign is as long as its word, so undo the stretch
    if (ch === 'ー') ctx.rotate(Math.PI / 2); // the long-vowel bar stands upright in vertical writing
    ctx.fillText(ch, 0, 3);
    ctx.restore();
  }));
});

// The giant screens: a pair of determined eyes, then the bike, over and over. 256x160
export function drawAd(ctx, s) {
  const scene = Math.floor(s / 4) % 2, t = s % 4;
  ctx.save();
  if (scene === 0) {
    ctx.fillStyle = '#ffc89a';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#e8956a'; // shadow of the hair over the brow
    ctx.beginPath();
    [[0, 0], [256, 0], [256, 52], [214, 34], [190, 62], [160, 30], [128, 70], [98, 30], [64, 60], [40, 34], [0, 56]].forEach(p => ctx.lineTo(...p));
    ctx.fill();
    ctx.fillStyle = '#2ad0b0';
    ctx.beginPath();
    [[0, 0], [256, 0], [256, 40], [214, 20], [190, 48], [160, 16], [128, 56], [98, 16], [64, 46], [40, 20], [0, 42]].forEach(p => ctx.lineTo(...p));
    ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#180c18'; ctx.stroke();
    const open = t % 3.1 < 0.12 ? 0.08 : 1; // a blink
    for (const m of [-1, 1]) {
      ctx.save();
      ctx.translate(128 + m * 58, 100);
      ctx.scale(m, 1);
      ctx.save();
      ctx.scale(1, open);
      ctx.beginPath();
      ctx.moveTo(-34, -6); ctx.lineTo(30, -26); ctx.quadraticCurveTo(38, 6, 22, 20); ctx.lineTo(-18, 20); ctx.quadraticCurveTo(-30, 10, -34, -6);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = '#180c18'; ctx.beginPath(); ctx.ellipse(-4 + Math.sin(s * 0.7) * 3 * m, 0, 13, 24, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-8, -8, 4.5, 7, 0, 0, 7); ctx.fill();
      ctx.restore();
      ctx.lineWidth = 7; ctx.stroke();
      ctx.restore();
      ctx.beginPath(); // the brow
      ctx.moveTo(-42, -18); ctx.lineTo(34, -48); ctx.lineTo(40, -36); ctx.lineTo(-36, -4); ctx.fillStyle = '#180c18'; ctx.fill();
      ctx.restore();
    }
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(124, 132); ctx.lineTo(134, 138); ctx.lineTo(126, 141); ctx.stroke();
  } else {
    ctx.fillStyle = '#e01830';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#ffd24a';
    for (let i = 0; i < 16; i++) { // speed lines bursting from the middle
      const a = i * 0.3927 + Math.floor(s * 8) * 0.13;
      ctx.beginPath(); ctx.moveTo(128 + Math.cos(a) * 58, 80 + Math.sin(a) * 44); ctx.lineTo(128 + Math.cos(a) * 220, 80 + Math.sin(a) * 220); ctx.lineTo(128 + Math.cos(a + 0.09) * 220, 80 + Math.sin(a + 0.09) * 220); ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = jp(74 + Math.max(0, 0.25 - t) * 200);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.strokeStyle = '#180c18';
    ctx.strokeText('燃えろ', 128, 84); ctx.fillText('燃えろ', 128, 84); // "burn!"
  }
  ctx.restore();
  ctx.fillStyle = '#00000022';
  for (let y = 0; y < 160; y += 4) ctx.fillRect(0, y, 256, 1.5);
}
