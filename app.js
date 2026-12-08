// Houser House: plays houserhouse.gba (hosted next to index.html) in EmulatorJS (mGBA core).
(() => {
  const EJS_CDN = "https://cdn.emulatorjs.org/stable/data/";
  const ROM_URL = "houserhouse.gba"; // relative URL → same folder as index.html
  const GAME_NAME = "houserhouse";   // keys this game's saves in the browser

  // Keyboard layout. Indexes are EmulatorJS button slots (for GBA: 8 = A, 0 = B,
  // 2 = Select, 3 = Start, 4-7 = D-pad, 10/11 = L/R). Key names come from
  // EmulatorJS's keyMap ("alt", "ctrl", "up arrow", ...). value2 is the gamepad button.
  const CONTROLS = {
    0: {
      8: { value: "alt", value2: "BUTTON_1" },            // A
      0: { value: "ctrl", value2: "BUTTON_2" },           // B
      3: { value: "1", value2: "START" },                 // Start
      2: { value: "6", value2: "SELECT" },                // Select
      4: { value: "up arrow", value2: "DPAD_UP" },
      5: { value: "down arrow", value2: "DPAD_DOWN" },
      6: { value: "left arrow", value2: "DPAD_LEFT" },
      7: { value: "right arrow", value2: "DPAD_RIGHT" },
      10: { value: "q", value2: "LEFT_TOP_SHOULDER" },    // L
      11: { value: "e", value2: "RIGHT_TOP_SHOULDER" },   // R
      24: {},                                             // quick save (was "1": freed for Start)
      25: { value: "2" },                                 // quick load
      26: { value: "3" },                                 // change save slot
    },
    1: {}, 2: {}, 3: {},
  };

  const $ = (id) => document.getElementById(id);
  const intro = $("intro");
  const player = $("player");
  const status = $("status");
  const playBtn = $("play");
  const errorBox = $("error");

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = !msg;
  }

  function start() {
    showError("");
    intro.hidden = true;
    player.hidden = false;

    window.EJS_player = "#game";
    window.EJS_core = "gba";
    window.EJS_gameName = GAME_NAME;
    window.EJS_gameUrl = ROM_URL;
    window.EJS_pathtodata = EJS_CDN;
    window.EJS_startOnLoaded = true;
    window.EJS_color = "#34d399";
    window.EJS_backgroundColor = "#000000";
    window.EJS_defaultControls = CONTROLS;
    window.EJS_defaultOptions = { "save-state-location": "browser" };

    const s = document.createElement("script");
    s.src = EJS_CDN + "loader.js";
    s.onerror = () => {
      player.hidden = true;
      intro.hidden = false;
      showError("Couldn't load the emulator. Check your internet connection and refresh the page.");
    };
    document.body.appendChild(s);
  }

  // Only offer the Play button once we know the game file is actually on the site.
  async function checkRom() {
    try {
      const res = await fetch(ROM_URL, { method: "HEAD", cache: "no-store" });
      if (res.ok) {
        status.textContent = "Ready when you are.";
        playBtn.hidden = false;
        return;
      }
    } catch { /* fall through */ }
    status.textContent = "Houser House isn't uploaded yet. Check back soon!";
  }

  playBtn.addEventListener("click", start);
  checkRom();
})();
