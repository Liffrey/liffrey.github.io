import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gridPoints, nearest } from '../src/lib/grid.js';

test('points stay inside the shape and the area', () => {
  const points = gridPoints(100, 60, 5, x => x < 50);
  assert.ok(points.length > 80);
  for (const p of points) {
    assert.ok(p.x < 50 && p.y < 60, `${p.x},${p.y}`);
    assert.ok(p.u >= 0 && p.u <= 0.5 && p.v >= 0 && p.v <= 1);
  }
  assert.deepEqual(gridPoints(100, 60, 5, () => false), []);
});
test('the section in the middle of the screen is the active one', () => {
  const at = (...tops) => tops.map((top, i) => ({ top, bottom: tops[i + 1] ?? top + 1000 }));
  assert.equal(nearest(at(0, 800, 1800), 800), 0);
  assert.equal(nearest(at(-500, 300, 1300), 800), 1);
  assert.equal(nearest(at(-5000, -4000, -3000), 800), 2);
});
test('every section has a shape and a color', async () => {
  const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
  const { SHAPES } = await import('../src/shapes.js');
  const used = [...read('../src/lib/render.js').matchAll(/^  \['\w+', '\w+', '(\w+)'/gm)].map(m => m[1]);
  assert.equal(used.length, 7);
  for (const s of used) {
    assert.ok(SHAPES[s], s);
    assert.ok(read('../src/style.css').includes(`[data-shape='${s}']`), s);
  }
});
