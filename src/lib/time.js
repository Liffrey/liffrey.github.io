// Light keyframes by local hour; everything in between is blended.
// bg = the haze the city stands in; ct, cl, cr = the city's roofs, left and right faces; cu, cs = clouds, lit and shaded.
// pos = where the sun/moon light sits relative to its target (always outside the window).
const night = { sun: '#9ab8ff', si: 2.4, pos: [3.5, 9, -11], sky: '#0e1838', bg: '#0e5360', ct: '#3c5c84', cl: '#121c3a', cr: '#24386a', cu: '#e0506a', cs: '#5a1c50', hs: '#6a60c0', hg: '#4a2038', hi: 1.5, lamps: 1, stars: 1, city: 1, beam: '#5070b0', sunA: 0, moonA: 1 };
const noon = { sun: '#fff0d8', si: 4.5, pos: [0, 15, -11], sky: '#78b8ec', bg: '#7cc8ee', ct: '#fff4dc', cl: '#7c98c8', cr: '#dce4ea', cu: '#ffffff', cs: '#a8d0f0', hs: '#e8eeff', hg: '#8a6a50', hi: 3.2, lamps: 0, stars: 0, city: 0, beam: '#a09070', sunA: 1, moonA: 0 };

export const KEYFRAMES = [
  { h: 0, ...night, lamps: 0.5 },
  { h: 5.5, ...night, sun: '#7080b0', si: 1.2, pos: [3, 10, -11], sky: '#28305e', bg: '#3a4a88', ct: '#5a6098', cl: '#1e2450', cr: '#383e78', cu: '#c890b8', cs: '#54508c', hs: '#6a64a8', hi: 1.2, lamps: 0.7, stars: 0.5, city: 0.6, beam: '#5060a0', moonA: 0.6 },
  { h: 7, ...noon, sun: '#ffa868', si: 3.0, pos: [2, 7.5, -11], sky: '#e89a80', bg: '#ffb890', ct: '#ffe0c0', cl: '#6e5a98', cr: '#e8988c', cu: '#fff0d8', cs: '#f09aa0', hs: '#d8a8b8', hg: '#5a3a34', hi: 1.5, lamps: 0.2, city: 0.2, beam: '#a06040' },
  { h: 10, ...noon, pos: [1, 11, -11] },
  { h: 15, ...noon, pos: [-2, 10.5, -11] },
  { h: 18, ...noon, sun: '#ff9848', si: 3.6, pos: [-4.5, 7.5, -11], sky: '#f09858', bg: '#ff8a48', ct: '#ffc888', cl: '#5c3470', cr: '#e8684c', cu: '#ffe0a0', cs: '#e0506a', hs: '#c8a0e8', hg: '#6a3848', hi: 1.9, lamps: 0.3, city: 0.3, beam: '#b06030' },
  { h: 19.5, ...night, sun: '#5a68c0', si: 1.2, pos: [-4, 9, -11], sky: '#34387a', bg: '#5a3a80', ct: '#565098', cl: '#221e50', cr: '#3e3478', cu: '#ff7a70', cs: '#7a2868', hs: '#7068b8', hi: 1.3, lamps: 0.9, stars: 0.3, city: 0.9, beam: '#4050a0', moonA: 0.4 },
  { h: 21.5, ...night },
  { h: 23.5, ...night, lamps: 0.5 }, // lights dim for the late film
  { h: 24, ...night, lamps: 0.5 },
];

const COLORS = ['sun', 'sky', 'bg', 'ct', 'cl', 'cr', 'cu', 'cs', 'hs', 'hg', 'beam'];
const NUMBERS = ['si', 'hi', 'lamps', 'stars', 'city', 'sunA', 'moonA'];

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
function mixHex(a, b, f) {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * f).toString(16).padStart(2, '0')).join('');
}

// Sun crosses the window 6:00-20:00, moon 18:00-07:00 (window spans x -1.4..0.5, y 1.5..2.5).
// Each arc starts and ends while its disc is fully transparent, so neither is seen jumping back.
function arc(t, duration) {
  const p = Math.min(1, Math.max(0, t / duration));
  return [0.5 - p * 1.9, 1.5 + Math.sin(p * Math.PI) * 0.95];
}

export function sampleTime(h) {
  h = ((h % 24) + 24) % 24;
  let i = 0;
  while (KEYFRAMES[i + 1].h <= h) i++;
  const a = KEYFRAMES[i], b = KEYFRAMES[i + 1];
  let f = (h - a.h) / (b.h - a.h);
  f = f * f * (3 - 2 * f);
  const t = { pos: a.pos.map((v, j) => v + (b.pos[j] - v) * f) };
  for (const k of COLORS) t[k] = mixHex(a[k], b[k], f);
  for (const k of NUMBERS) t[k] = a[k] + (b[k] - a[k]) * f;
  t.sunDisc = arc(h - 6, 14);
  t.moonDisc = arc((h - 18 + 24) % 24, 13);
  return t;
}

export function routineAt(h) {
  if (h >= 6 && h < 12) return 'morning';
  if (h >= 12 && h < 18) return 'afternoon';
  if (h >= 18 && h < 23) return 'evening';
  return 'night';
}

export function formatHour(h) {
  const minutes = Math.floor(h * 60 + 1e-6); // h = hours + minutes/60 loses a hair to rounding; don't show a minute early
  return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
}

export function parseHourParam(s) {
  if (s === null || s.trim() === '') return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 && n < 24 ? n : null;
}

export const localHour = (d = new Date()) => d.getHours() + d.getMinutes() / 60;
