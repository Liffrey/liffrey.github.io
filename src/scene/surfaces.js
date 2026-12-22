// The drawn detail on walls and floor: plates, seams, bolts, vents, stains and stencils. rnd keeps them the same on every visit.
const PX = 200; // canvas pixels per unit

function plate(ctx, rnd, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.13)'; // the lit upper edge
  ctx.fillRect(x + 6, y + 6, w - 12, 5);
  ctx.strokeStyle = 'rgba(14,10,30,0.75)';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = 'rgba(14,10,30,0.7)';
  for (const [bx, by] of [[14, 20], [w - 14, 20], [14, h - 14], [w - 14, h - 14]]) { ctx.beginPath(); ctx.arc(x + bx, y + by, 4.5, 0, 7); ctx.fill(); }
  for (let i = 0; i < 3; i++) if (rnd() < 0.4) { // streaks and scratches
    ctx.fillStyle = 'rgba(14,10,40,0.16)';
    ctx.fillRect(x + 20 + rnd() * (w - 50), y + 8, 5 + rnd() * 14, h * (0.2 + rnd() * 0.6));
  }
}

export function drawWall(ctx, rnd, w, h, fill, low) { // y runs down from the ceiling; the lowest 1.2 units are darker
  const W = w * PX, H = h * PX, split = H - 1.2 * PX;
  for (let x = 0, i = 0; x < W; i++) {
    const pw = Math.min(W - x, (1 + (i * 7 % 3) * 0.35) * PX), cut = split * (0.3 + rnd() * 0.35);
    plate(ctx, rnd, x, 0, pw, cut, fill);
    plate(ctx, rnd, x, cut, pw, split - cut, fill);
    plate(ctx, rnd, x, split, pw, H - split, low);
    if (i % 2) { // a vent low on the wall
      ctx.fillStyle = 'rgba(14,10,30,0.7)';
      for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.roundRect(x + pw * 0.22, split + 50 + k * 20, pw * 0.56, 10, 5); ctx.fill(); }
    }
    x += pw;
  }
}

export function drawFloor(ctx, rnd, sign) { // seen from above, 8 x 8 units; x to the right, z down
  const N = 8 * PX, tone = ['#6a7a94', '#62718c', '#72829a', '#667690'];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
    const x = (c * 2 - (r % 2)) * PX, y = r * PX;
    plate(ctx, rnd, x, y, 2 * PX, PX, tone[Math.floor(rnd() * 4)]);
    if (r % 2 && c === 3) plate(ctx, rnd, x + 2 * PX, y, 2 * PX, PX, tone[2]);
    if (rnd() < 0.3) { // tread pattern
      ctx.strokeStyle = 'rgba(14,10,30,0.35)'; ctx.lineWidth = 4;
      for (let i = 0; i < 12; i++) for (let k = 0; k < 4; k++) { const tx = x + 40 + i * 28, ty = y + 44 + k * 32, d = (i + k) % 2 ? 7 : -7; ctx.beginPath(); ctx.moveTo(tx - 7, ty - d); ctx.lineTo(tx + 7, ty + d); ctx.stroke(); }
    }
  }
  // the bike's parking bay: a hazard-striped frame with a stencil
  const [bx, by, bw, bh] = [2.55 * PX, 5.1 * PX, 4.5 * PX, 2.5 * PX], t = 0.24 * PX;
  ctx.save();
  ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.rect(bx + bw - t, by + t, -(bw - 2 * t), bh - 2 * t); ctx.clip();
  ctx.fillStyle = '#ffb820'; ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = '#1c1828';
  for (let i = -20; i < 40; i++) { const s = bx + i * 60; ctx.beginPath(); ctx.moveTo(s, by + bh); ctx.lineTo(s + 30, by + bh); ctx.lineTo(s + 30 + bh, by); ctx.lineTo(s + bh, by); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(14,10,30,0.8)'; ctx.lineWidth = 5;
  ctx.strokeRect(bx, by, bw, bh); ctx.strokeRect(bx + t, by + t, bw - 2 * t, bh - 2 * t);
  ctx.fillStyle = 'rgba(255,240,216,0.85)';
  sign(ctx, bx + bw - 1.15 * PX, by + bh - 0.55 * PX);
}
