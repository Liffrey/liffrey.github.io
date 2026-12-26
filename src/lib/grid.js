// Points of a honeycomb grid that fall inside a shape. u and v run from 0 to 1 across the area.
export function gridPoints(width, height, gap, inside) {
  const points = [], line = gap * 0.866;
  for (let row = 0; (row + 0.5) * line < height; row++) {
    for (let x = gap * (row % 2 ? 1 : 0.5); x < width; x += gap) {
      const y = (row + 0.5) * line;
      if (inside(Math.floor(x), Math.floor(y))) points.push({ x, y, u: x / width, v: y / height });
    }
  }
  return points;
}

// The section whose edge or body is closest to the middle of the screen.
export function nearest(boxes, height) {
  const distance = b => Math.max(b.top - height / 2, height / 2 - b.bottom, 0);
  return boxes.reduce((best, b, i) => (distance(b) < distance(boxes[best]) ? i : best), 0);
}
