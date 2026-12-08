// Emerald Web Player: loads a user-supplied GBA ROM into EmulatorJS (mGBA core).
// The ROM is kept only in this browser's IndexedDB so the player can resume later.
(() => {
  const EJS_CDN = "https://cdn.emulatorjs.org/stable/data/";
  const DB_NAME = "emerald-web-player";
  const STORE = "rom";

  const $ = (id) => document.getElementById(id);
  const picker = $("picker");
  const player = $("player");
  const fileInput = $("file");
  const drop = $("drop");
  const errorBox = $("error");
  let started = false;

  // ---- tiny IndexedDB helpers -------------------------------------------
  function openDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function dbCall(mode, fn) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req && req.result);
      tx.onerror = () => reject(tx.error);
    });
  }
  const saveRom = (name, blob) => dbCall("readwrite", (s) => s.put({ name, blob }, "last"));
  const loadRom = () => dbCall("readonly", (s) => s.get("last"));
  const forgetRom = () => dbCall("readwrite", (s) => s.delete("last"));

  // ---- UI ---------------------------------------------------------------
  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = !msg;
  }

  async function refreshSaved() {
    try {
      const rec = await loadRom();
      $("saved").hidden = !rec;
      if (rec) $("saved-name").textContent = rec.name;
    } catch {
      $("saved").hidden = true;
    }
  }

  async function handleFile(file) {
    showError("");
    if (!file) return;
    if (!/\.(gba|zip|7z)$/i.test(file.name)) {
      showError("That doesn't look like a GBA ROM. Please choose a .gba file (or a .zip/.7z containing one).");
      return;
    }
    if (file.size > 64 * 1024 * 1024) {
      showError("That file is too large to be a GBA ROM (max 64 MB).");
      return;
    }
    try { await saveRom(file.name, file); } catch { /* storage may be unavailable; still play */ }
    start(file.name, file);
  }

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

  // Hosted game: a ROM committed next to index.html, served by GitHub Pages.
  const HOSTED_ROM = "houserhouse.gba";

  function start(name, blob) {
    startFromUrl(URL.createObjectURL(blob), name);
  }

  function startFromUrl(url, name) {
    if (started) {
      // EmulatorJS can only boot once per page; reload to switch games.
      location.reload();
      return;
    }
    started = true;
    picker.hidden = true;
    $("hosted").hidden = true;
    player.hidden = false;

    const gameName = name.replace(/\.[^.]+$/, "");
    window.EJS_player = "#game";
    window.EJS_core = "gba";
    window.EJS_gameName = gameName; // keys save data per game
    window.EJS_gameUrl = url; // blob: URL for picked files, relative URL for hosted ones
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
      picker.hidden = false;
      started = false;
      showError("Couldn't load the emulator. Check your internet connection and try again.");
    };
    document.body.appendChild(s);
  }

  fileInput.addEventListener("change", () => handleFile(fileInput.files[0]));

  ["dragenter", "dragover"].forEach((ev) =>
    drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) =>
    drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", (e) => handleFile(e.dataTransfer.files[0]));

  $("resume").addEventListener("click", async () => {
    const rec = await loadRom();
    if (rec) start(rec.name, rec.blob);
  });
  $("forget").addEventListener("click", async () => {
    await forgetRom();
    refreshSaved();
  });
  $("change").addEventListener("click", () => location.reload());

  // Show the "Play Houser House" button only if the ROM is actually in the repo.
  async function checkHosted() {
    try {
      const res = await fetch(HOSTED_ROM, { method: "HEAD", cache: "no-store" });
      $("hosted").hidden = !res.ok;
    } catch {
      $("hosted").hidden = true;
    }
  }
  $("play-hosted").addEventListener("click", () => startFromUrl(HOSTED_ROM, "houserhouse"));

  checkHosted();
  refreshSaved();
})();
