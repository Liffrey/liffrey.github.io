---
name: room-visuals
description: Use when changing how this site looks - adding or restyling an object in the three.js room, the city, light or colors by hour, glow, outlines, panels, fonts or CSS - or when refreshing public/room.png.
---

# Changing the look of the room

## The look

Cel animation of a neon city at night: flat tones, dark ink outlines, light that glows. One red (`#ff2a44`) leads, with amber and cream beside it.

- **Lettering:** Dela Gothic One, cream with a thick ink edge. Running text: M PLUS 1.
- **Panels** are made of the thing they open from (terminal, film velvet, book paper, folder, red phone). A panel sets only its color variables in `dialog.panel-<route>`; the layout is shared.
- The room is the brightest, sharpest thing on screen. If the city starts to compete, add haze or light fewer windows.

## Adding an object

Build it with `kit` helpers inside the zone it belongs to, so hover and click work without extra code.

| Need | Use |
|---|---|
| Solid part | `box` (soft corners) or `flat(geometry, …)` |
| Something that shines | `glowBox`; `emissiveIntensity` above about 1.5 makes it glow |
| A moving display | `kit.screen(mesh, w, h)`, with the drawing in `screens.js` |
| Small click target | `hitArea` in `extras.js` |
| A color that follows the hour | a field in every keyframe of `time.js`, listed in `COLORS` or `NUMBERS`, applied in `lighting.js` |

## Traps

- The outline comes from depth. A see-through object needs `depthWrite: false`, or it is outlined even when invisible.
- `kit.rnd()` is one seeded sequence. An extra call reshuffles everything built after it; `buildCity` runs last for that reason.
- Shadows are redrawn only when the hour changes. A moving shadow caster needs `shadowMap.needsUpdate`.
- `.panel-x` loses to `dialog.panel`; write `dialog.panel-x`.
- Pale objects under a lamp blow out to white; use about `#a8a8b8`.

## Check it by looking

Tests do not see the picture. After `npm run build`, take screenshots and open them:

```bash
MSYS_NO_PATHCONV=1 node scripts/snapshot.mjs --url "/?h=21" --size 1600,900 --out <file>
```

Look at hours 7, 13, 18, 21 and 0.5 (the TV shows a film then), one open panel (`/?h=21#/cinema`), and a phone width. Headless Edge cannot go below about 492 px, so check phones with the browser's device mode.

When the room itself changed, refresh the still image with the command in `README.md`.
