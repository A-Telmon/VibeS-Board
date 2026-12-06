/* VibeS Board — ponte con l'app per Windows (Tauri).
   Nel browser (banco di prova) NATIVE.app è false e la bozza funziona come prima.
   Nell'app: tasti globali dall'hook di Windows, YouTube vero, avvio con Windows, uscita. */
"use strict";
(() => {
  const TAURI = window.__TAURI__;

  // codice "fisico" del tasto (come KeyboardEvent.code) dallo scan code di Windows,
  // così la tastiera italiana e quella inglese danno gli stessi nomi.
  const SC = {
    0x01: "Escape", 0x0C: "Minus", 0x0D: "Equal", 0x0E: "Backspace", 0x0F: "Tab",
    0x1A: "BracketLeft", 0x1B: "BracketRight", 0x27: "Semicolon", 0x28: "Quote", 0x29: "Backquote",
    0x2B: "Backslash", 0x33: "Comma", 0x34: "Period", 0x39: "Space", 0x3A: "CapsLock",
    0x46: "ScrollLock", 0x4A: "NumpadSubtract", 0x4C: "Numpad5", 0x4E: "NumpadAdd", 0x56: "IntlBackslash",
    0x57: "F11", 0x58: "F12",
  };
  "1234567890".split("").forEach((d, i) => (SC[0x02 + i] = "Digit" + d));
  "QWERTYUIOP".split("").forEach((k, i) => (SC[0x10 + i] = "Key" + k));
  "ASDFGHJKL".split("").forEach((k, i) => (SC[0x1E + i] = "Key" + k));
  "ZXCVBNM".split("").forEach((k, i) => (SC[0x2C + i] = "Key" + k));
  for (let i = 0; i < 10; i++) SC[0x3B + i] = "F" + (i + 1);
  // stesso scan code, tasto diverso se "esteso" (tastierino numerico vs. frecce, Invio, ecc.)
  const PAIR = {
    0x1C: ["Enter", "NumpadEnter"], 0x1D: ["ControlLeft", "ControlRight"], 0x35: ["Slash", "NumpadDivide"],
    0x37: ["NumpadMultiply", "PrintScreen"], 0x38: ["AltLeft", "AltRight"],
    0x47: ["Numpad7", "Home"], 0x48: ["Numpad8", "ArrowUp"], 0x49: ["Numpad9", "PageUp"],
    0x4B: ["Numpad4", "ArrowLeft"], 0x4D: ["Numpad6", "ArrowRight"],
    0x4F: ["Numpad1", "End"], 0x50: ["Numpad2", "ArrowDown"], 0x51: ["Numpad3", "PageDown"],
    0x52: ["Numpad0", "Insert"], 0x53: ["NumpadDecimal", "Delete"],
    0x5B: [null, "MetaLeft"], 0x5C: [null, "MetaRight"], 0x5D: [null, "ContextMenu"],
  };
  // tasti riconosciuti meglio dal codice virtuale
  const VK = { 0x13: "Pause", 0x90: "NumLock", 0xA0: "ShiftLeft", 0xA1: "ShiftRight",
    0xA2: "ControlLeft", 0xA3: "ControlRight", 0xA4: "AltLeft", 0xA5: "AltRight", 0x5B: "MetaLeft", 0x5C: "MetaRight" };
  for (let i = 0; i < 12; i++) VK[0x7C + i] = "F" + (13 + i);

  function codeOf({ vk, sc, ext }) {
    if (sc & 0x200) return null; // Ctrl "finto" che Windows aggiunge con AltGr
    if (VK[vk]) return VK[vk];
    if (PAIR[sc]) return PAIR[sc][ext ? 1 : 0];
    return SC[sc] || null;
  }

  window.NATIVE = {
    app: !!TAURI,
    invoke: (cmd, args) => (TAURI ? TAURI.core.invoke(cmd, args) : Promise.reject(new Error("solo nell'app"))),
    listen: (ev, fn) => (TAURI ? TAURI.event.listen(ev, e => fn(e.payload)) : Promise.resolve(() => {})),
    // fn(code, down, evento) per ogni tasto premuto o rilasciato in tutto Windows;
    // evento.vk = codice virtuale, evento.held = tasti fisicamente premuti (solo alla pressione)
    onKey(fn) {
      return this.listen("vibes-key", p => { const c = codeOf(p); if (c) fn(c, p.down, p); });
    },
    // nell'app scrive in vibes.log; nel browser va solo nella console
    log(...parts) {
      const line = parts.map(x => x instanceof Error ? `${x.name}: ${x.message}` : typeof x === "string" ? x : JSON.stringify(x)).join(" ");
      if (TAURI) this.invoke("log_line", { line }).catch(() => {});
      else console.info("[vibes]", line);
    },
    openUrl(url) {
      if (TAURI) return this.invoke("open_url", { url }).catch(() => {});
      window.open(url, "_blank", "noopener");
    },
  };
  if (TAURI) {
    window.NATIVE.log("interfaccia caricata", navigator.userAgent.match(/Edg\/[\d.]+/)?.[0] || "");
    addEventListener("error", e => window.NATIVE.log("errore:", e.message, `${e.filename}:${e.lineno}`));
    addEventListener("unhandledrejection", e => window.NATIVE.log("errore (promise):", e.reason instanceof Error ? e.reason : String(e.reason)));
  }
})();
