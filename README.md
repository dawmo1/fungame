# Houser House

A static website that plays **Houser House**, a Game Boy Advance game, in the browser. It uses [EmulatorJS](https://emulatorjs.org) with the mGBA core.

## Adding or updating the game

Put the ROM in the root of the repo (next to `index.html`), named exactly `houserhouse.gba`, on the `main` branch. Pushing to `main` redeploys the site automatically. Until the file is there, the site shows "Houser House isn't uploaded yet."

Visitors can only play Houser House: there is no way to load other games.

## Controls

| GBA | Keyboard |
| --- | --- |
| D-pad | Arrow keys |
| A / B | Alt / Ctrl |
| Start / Select | 1 / 6 |
| L / R | Q / E |

The layout is set in the `CONTROLS` block at the top of `app.js`. Touch controls and gamepads also work.

## Hosting on GitHub Pages

1. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions** (one time only).
2. The `Deploy to GitHub Pages` workflow publishes `main` to `https://dawmo1.github.io/fungame/`.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
