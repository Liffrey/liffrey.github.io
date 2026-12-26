// What the dots can draw. Shapes are drawn in a box from -1 to 1, black on nothing; `cut` erases.
const TAU = Math.PI * 2;
const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const box = (c, x, y, w, h, r = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const line = (c, width, ...points) => {
  c.lineWidth = width; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); points.forEach(p => c.lineTo(...p)); c.stroke();
};
const cut = (c, draw) => { c.globalCompositeOperation = 'destination-out'; draw(); c.globalCompositeOperation = 'source-over'; };

export const SHAPES = {
  gamepad: { colors: ['pink', 'peach'], draw(c) {
    box(c, -0.98, -0.48, 1.96, 0.78, 0.39);
    disc(c, -0.66, 0.26, 0.32); disc(c, 0.66, 0.26, 0.32);
    cut(c, () => {
      box(c, -0.72, -0.16, 0.42, 0.14); box(c, -0.58, -0.3, 0.14, 0.42);
      disc(c, 0.4, 0.02, 0.1); disc(c, 0.64, -0.2, 0.1);
    });
  } },
  prompt: { colors: ['mint', 'sky'], draw(c) {
    line(c, 0.24, [-0.8, -0.55], [-0.2, 0], [-0.8, 0.55]);
    line(c, 0.24, [0.12, 0.55], [0.82, 0.55]);
  } },
  reel: { colors: ['butter', 'peach'], draw(c) {
    disc(c, 0, 0, 0.92);
    cut(c, () => {
      disc(c, 0, 0, 0.1);
      for (let i = 0; i < 5; i++) disc(c, Math.sin(i * TAU / 5) * 0.53, -Math.cos(i * TAU / 5) * 0.53, 0.21);
    });
  } },
  heart: { colors: ['pink', 'lavender'], draw(c) {
    c.beginPath(); c.moveTo(0, 0.85);
    c.bezierCurveTo(-1.5, -0.1, -0.75, -1.15, 0, -0.4);
    c.bezierCurveTo(0.75, -1.15, 1.5, -0.1, 0, 0.85); c.fill();
  } },
  smile: { colors: ['butter', 'mint'], draw(c) {
    disc(c, 0, 0, 0.92);
    cut(c, () => {
      disc(c, -0.32, -0.22, 0.12); disc(c, 0.32, -0.22, 0.12);
      c.lineWidth = 0.13; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0.05, 0.5, 0.35, Math.PI - 0.35); c.stroke();
    });
  } },
  page: { colors: ['sky', 'lavender'], draw(c) {
    box(c, -0.65, -0.88, 1.3, 1.76, 0.14);
    cut(c, () => [-0.45, -0.1, 0.25].forEach((y, i) => box(c, -0.4, y, i === 2 ? 0.45 : 0.8, 0.12, 0.06)));
  } },
  at: { colors: ['lavender', 'sky'], draw(c) {
    c.font = "700 1.9px 'Funnel Display'"; c.textAlign = 'center';
    const m = c.measureText('@');
    c.fillText('@', 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  } },
};
export const RAINBOW = ['pink', 'peach', 'butter', 'mint', 'sky', 'lavender'];
