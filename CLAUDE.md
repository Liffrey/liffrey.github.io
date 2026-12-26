# liffrey.github.io

Liffrey's portfolio: one simple, modern page: a flock of pastel dots on deep green writes the name, then becomes a new shape for each section. Vite + plain ES modules, no runtime dependency. Site text is English only; Liffrey writes in Turkish.

## Commands

```bash
npm run dev      # http://localhost:5173
npm test         # node --test, under a second
npm run build    # dist/; fails on broken content or when JS is over 10 KB gzipped
```

**A push to `master` publishes the live site** (`.github/workflows/deploy.yml`, also daily). Commit or push only when asked.

## Map

- `content/*.json`: all text. `[PLACEHOLDER]` marks text only Liffrey can write; it is never shown to visitors, and a section with no real text is left out. Never invent it.
- `src/lib/render.js`: builds the page at build time; `sections` lists every section with its shape. `src/style.css`: the look.
- `src/dots.js`: moves and draws the dots. `src/shapes.js`: what they can form. `src/lib/grid.js`: the tested logic.
- `public/share.png`: link preview, a 1200x630 screenshot of the hero.

## Rules

- The dots are the one idea; type and space do the rest. No illustrations, no generated images, no fantasy theme; Liffrey rejected all of these.
- Colors stay pastel on dark. `COLORS` in `dots.js` and `--c` in `style.css` hold the same values.
- All content works without JavaScript (the name is then plain text). With `prefers-reduced-motion` the dots stand still in place.
- A new section needs a line in `sections`, a shape in `shapes.js` and its `--c` color.
