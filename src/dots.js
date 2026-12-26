// One flock of dots writes the name, then flies into the shape of each section as you scroll.
// They avoid the pointer and scatter on a click. With reduced motion they simply stand in place.
import { gridPoints, nearest } from './lib/grid.js';
import { SHAPES, RAINBOW } from './shapes.js';

const COLORS = { pink: '#ffc2dd', peach: '#ffd3b0', butter: '#fbeaa6', mint: '#b5ebd3', sky: '#afd8ff', lavender: '#c9b8ff', dust: '#36524c' };
const STEP = 1000 / 120; // the motion runs at a fixed pace, so it feels the same on every screen
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
const title = document.querySelector('h1');
const scenes = [...document.querySelectorAll('[data-shape]')].map(el => ({ el, slot: el.querySelector('.slot') ?? el, shape: el.dataset.shape, points: [] }));

let width = 0, height = 0, sizes = '', active = 0, dots = [], last = 0;
const pointer = { x: -9999, y: -9999 };

function pointsFor({ slot, shape }) {
  const w = slot.clientWidth, h = slot.clientHeight;
  const sheet = new OffscreenCanvas(w, h), c = sheet.getContext('2d', { willReadFrequently: true });
  let gap, colors;
  if (shape === 'name') {
    const text = title.textContent;
    const font = size => `800 ${size}px 'Funnel Display'`;
    c.font = font(100);
    const size = Math.min(100 * w * 0.9 / c.measureText(text).width, h * 0.7);
    c.font = font(size);
    c.textAlign = 'center';
    c.fillText(text, w / 2, h * 0.47 + size * 0.28);
    gap = Math.max(3.6, size / 42);
    colors = RAINBOW;
  } else {
    const size = Math.min(w, h) * 0.74;
    c.translate(w / 2, h / 2);
    c.scale(size / 2, size / 2);
    SHAPES[shape].draw(c);
    gap = Math.max(4.5, size / 50);
    colors = SHAPES[shape].colors;
  }
  const { data } = c.getImageData(0, 0, w, h);
  const points = gridPoints(w, h, gap, (x, y) => data[(y * w + x) * 4 + 3] > 128);
  const left = Math.min(...points.map(p => p.u)), span = Math.max(...points.map(p => p.u)) - left || 1;
  for (const p of points) {
    const t = (p.u - left) / span * 0.8 + p.v * 0.2 + (Math.random() - 0.5) * 0.18;
    p.color = colors[Math.min(colors.length - 1, Math.max(0, Math.floor(t * colors.length)))];
    p.r = gap * 0.42;
  }
  return points.sort((a, b) => a.u - b.u + (Math.random() - 0.5) * 0.25); // neighbors mostly travel together
}

function build() {
  for (const s of scenes) s.points = pointsFor(s);
  const count = Math.max(...scenes.map(s => s.points.length));
  while (dots.length < count) {
    dots.push({ x: Math.random() * width, y: Math.random() * height, vx: 0, vy: 0, r: 0, color: 'dust', scene: 0,
      pull: 0.008 + Math.random() * 0.009, delay: Math.random() * 380, dustX: Math.random(), dustY: Math.random() });
  }
  dots.length = count;
}

function goTo(scene, now) {
  active = scene;
  for (const d of dots) d.leave = now + d.delay;
}

// Dots a shape has no room for drift behind the page as faint dust.
function home(d, i, corners) {
  const p = scenes[d.scene].points[i], corner = corners[d.scene];
  return p ? { x: corner.left + p.x, y: corner.top + p.y, r: p.r, color: p.color }
    : { x: d.dustX * width, y: d.dustY * height, r: 1.1, color: 'dust' };
}

function move(d, to) {
  const dx = d.x - pointer.x, dy = d.y - pointer.y, near = Math.min(150, width * 0.17), distance = Math.hypot(dx, dy) || 1;
  if (distance < near) {
    const push = (1 - distance / near) * 1.5;
    d.vx += dx / distance * push;
    d.vy += dy / distance * push;
  }
  d.vx = (d.vx + (to.x - d.x) * d.pull) * 0.91;
  d.vy = (d.vy + (to.y - d.y) * d.pull) * 0.91;
  d.x += d.vx;
  d.y += d.vy;
  d.r += (to.r - d.r) * 0.06;
}

function frame(now) {
  if (canvas.clientWidth !== width || canvas.clientHeight !== height) {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  const wanted = scenes.map(s => `${s.slot.clientWidth}x${s.slot.clientHeight}`).join();
  if (wanted !== sizes) { sizes = wanted; build(); }

  const near = nearest(scenes.map(s => s.el.getBoundingClientRect()), height);
  if (near !== active) goTo(near, now);
  const corners = scenes.map(s => s.slot.getBoundingClientRect());
  const steps = Math.min(5, Math.floor((now - last) / STEP));
  last = steps === 5 ? now : last + steps * STEP;

  const paths = Object.fromEntries(Object.keys(COLORS).map(c => [c, new Path2D()]));
  dots.forEach((d, i) => {
    if (d.scene !== active && (calm.matches || now >= d.leave)) d.scene = active;
    const to = home(d, i, corners);
    if (calm.matches) Object.assign(d, { x: to.x, y: to.y, r: to.r });
    else for (let s = 0; s < steps; s++) move(d, to);
    const r = calm.matches ? d.r : d.r * (0.88 + 0.2 * Math.sin(now / 900 + d.x * 0.012 + d.y * 0.02));
    if (r < 0.2 || d.y < -r || d.y > height + r) return;
    paths[to.color].moveTo(d.x + r, d.y);
    paths[to.color].arc(d.x, d.y, r, 0, 7);
  });
  ctx.clearRect(0, 0, width, height);
  for (const c in paths) { ctx.fillStyle = COLORS[c]; ctx.fill(paths[c]); }
  requestAnimationFrame(frame);
}

addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, e => { if (e.pointerType !== 'mouse') pointer.x = pointer.y = -9999; });
document.documentElement.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });
addEventListener('click', e => {
  if (calm.matches || !e.detail) return; // keyboard clicks have no place on the screen
  for (const d of dots) {
    const dx = d.x - e.clientX, dy = d.y - e.clientY, distance = Math.hypot(dx, dy) || 1;
    const push = 44 * Math.exp(-distance / 260);
    d.vx += dx / distance * push;
    d.vy += dy / distance * push;
  }
});

canvas.id = 'dots';
canvas.setAttribute('aria-hidden', 'true');
await document.fonts.load("800 100px 'Funnel Display'");
document.body.prepend(canvas);
document.documentElement.classList.add('dotted'); // from here on the dots write the name, the text stays for screen readers
requestAnimationFrame(now => { last = now; frame(now); });
