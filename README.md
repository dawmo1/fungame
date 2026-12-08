# Emerald Web Player

A static website that plays Game Boy Advance games, such as **Pokémon Emerald**, in the browser. It uses [EmulatorJS](https://emulatorjs.org) with the mGBA core.

**No ROMs are included.** Each player loads a `.gba` backup of a cartridge they own. The file stays in their browser and is never uploaded.

## Features

- Drag and drop or pick a `.gba` / `.zip` / `.7z` file
- Remembers the last game on this device (stored in IndexedDB), so you can continue with one click
- In-game saves persist in the browser automatically; save states, fullscreen, and control remapping are in the emulator menu
- Keyboard, gamepad, and on-screen touch controls

## Hosted game (Houser House)

If a file named `houserhouse.gba` is in the root of the repo, next to `index.html`, the site shows a **Play Houser House** button that loads it directly. If the file isn't there, the button stays hidden. Only commit ROMs you made yourself or have the rights to share: everything in the repo is public on the site.

## Default controls

| GBA | Keyboard |
| --- | --- |
| D-pad | Arrow keys |
| A / B | X / Z |
| L / R | Q / E |
| Start / Select | Enter / Shift |

## Hosting on GitHub Pages

1. Merge this code into `main`.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The `Deploy to GitHub Pages` workflow publishes the site to `https://<your-username>.github.io/pokemonemerald/`.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Disclaimer

Unofficial fan project, not affiliated with Nintendo, Game Freak, or The Pokémon Company. Only play games you legally own.
