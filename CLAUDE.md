# liffrey.github.io

Liffrey's portfolio: an isometric three.js room, drawn like an anime cel, on top of a tower in a cyberpunk city. Objects in the room open HTML panels. Vite + plain ES modules, three.js is the only runtime dependency. Site text is English only; Liffrey writes in Turkish.

## Commands

```bash
npm run dev      # http://localhost:5173
npm test         # node --test, under a second
npm run build    # dist/; fails on broken content or when JS is over 250 KB gzipped
```

**A push to `master` publishes the live site** (`.github/workflows/deploy.yml`, also daily). Commit or push only when asked.

## Map

- `content/*.json`: all text. `[PLACEHOLDER]` marks text only Liffrey can write; never invent it.
- `src/lib/`: pure logic, tested in `tests/`. `render.js` builds the HTML at build time, `time.js` holds the light and city colors per hour.
- `src/scene/`: the room. `index.js` runs the loop and camera, `kit.js` has the building helpers, `lighting.js` applies the hour, `post.js` does outlines and glow, `city.js` is everything outside, `rider.js` the bike, its rider and the robot, `surfaces.js` the drawing on walls and floor, `screens.js` what plays on every display and the neon signs. `room`, `games`, `tech`, `cinema`, `extras` hold the objects.
- `src/ui/` and `src/style.css`: panels, terminal, clock.

## Rules

- All content stays in HTML and works without WebGL (`public/room.png` is shown then). The room is a way in, never the only one.
- Everything in the room is built from code: no model files, no copied game or film art. Posters are abstract motifs (`posters.js`). The style borrows from 80s and 90s anime; the rider, bike and robot are original and must stay so.
- Respect `prefers-reduced-motion`: every `tick(s, routine, motion)` needs a good-looking still state.
- A new section must reach `ROUTES` (`route.js`), a panel in `render.js`, the menu in `index.html`, a `kit.zone()` and `tests/render.test.js`.
- To change how the room or the page looks, use the `room-visuals` skill.
