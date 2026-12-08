# VibeS Board

[Italiano](README.md) · **English**

A lightweight soundboard for Windows: send your sounds into the microphone of Discord, OBS and games,
with noise reduction, keyboard shortcuts and an editor to cut and shape your sounds.

> **Version 1.0.4.** The Windows installer is on the project's **Releases** page
> (notes in [RELEASE_NOTES.md](RELEASE_NOTES.md), in Italian). To send your voice and sounds to Discord you need
> the free [VB-CABLE](https://vb-audio.com/Cable/): the installer can download and install it for you and renames it to "VibeS Board Mic".

![The VibeS Board sound grid with the sound panel open and the player at the bottom](assets/screenshot.jpg)

## Features
- **Sound grid** 3×3, 4×2, 4×3 or 5×3, with emoji, images or GIFs as icons; multiple pages, all always active.
- **Add sounds** by dropping a file (MP3, WAV, OGG, FLAC, M4A, OPUS) or pasting a YouTube link.
- **Global shortcuts** (even with the app in the background): left Ctrl + numeric keypad, or one activation key per page.
- **Microphone + sounds** sent together to the "VibeS Board Mic" virtual microphone, with neural-network noise reduction,
  a voice level meter and microphone volume up to 200%.
- **Headphone monitoring**: you hear the sounds on your real headphones or speakers, never in the virtual cable.
- **No doubled voice in streams**: when you share your screen on Discord your voice doesn't also end up in the stream audio
  (the cable is used in exclusive mode; it can be turned off in the settings).
- **Windows default microphone** (option): while the app is open "VibeS Board Mic" becomes the default; on exit yours comes back.
- **Playback modes**: restart, pause, stop, overlap; options "stop others", "mute others", "mute my voice", "loop".
- **Per-sound volume** up to 200% (above 100% it can distort, on purpose), side panel with settings that save themselves.
- **Move and duplicate sounds** by dragging them (across pages too) or with right click.
- **Player** at the bottom with the last sound used and a button to jump to its page.
- Dark purple theme with neon pink and cyan, light theme, Italian and English.

## Sound editor
![The sound editor with a cut, a part at 250%, a loop region and effects on](assets/editor.jpg)

It opens when you add a sound or with *Trim audio*. A switch in the top right picks the mode:
**Easy** (just the part from A to B with the two handles, plus preview, silence trimming and reset) or **Advanced**, with every tool below.
The choice is remembered. Preview plays only in your headphones, never in the virtual microphone,
and already includes every change.
- **Zoomable waveform** (mouse wheel, Shift+wheel to scroll) and a **playhead** you can move even while playing.
- **Start and end** with the handles, automatic **silence trimming**.
- **Selection** (drag on the waveform): cut it, change its **volume** (up to 400%) or **loop** it when the sound is set to loop.
  Cut parts stay visible and come back with a click.
- **Time and pitch**: fade in and fade out, speed from 0.25× to 4×, pitch in semitones without changing speed,
  silence at start, reverse, normalize volume.
- **Effects**: bass boost, distortion, radio/phone, echo and reverb.
- Every value can also be typed in; **Ctrl+Z** undoes.

The original file is kept together with the edits: reopen the editor to change anything again.

## Building the app
You need [Rust](https://rustup.rs), Node.js and the Visual Studio C++ Build Tools.

1. Copy `prototipo/config.example.js` to `prototipo/config.local.js` and add your KLIPY key
   (the file is ignored by git, so the key never ends up in the repository).
2. Then:

```powershell
npm install
npm run build
```

The installer is created in `src-tauri/target/release/bundle/nsis/`. `npm run dev` opens the app without building the installer.

## Browser testbench
The same interface also runs in the browser, for quick changes (shortcuts only while the window is focused, YouTube simulated):

```powershell
python -m http.server 8790 --directory prototipo
```

Then open `http://localhost:8790`. With GitHub Pages enabled it also runs online at `…/prototipo/`.

## Structure
| Path | Contents |
|---|---|
| `prototipo/` | the interface, used by both the app and the testbench: `index.html`, `style.css`, `app.js`, `native.js` (bridge to Windows) |
| `prototipo/vendor/noise/` | noise reduction filters (RNNoise and GTCRN, in WebAssembly) |
| `src-tauri/` | the Windows app in Rust: global keys, tray icon, start with Windows, YouTube download, VB-CABLE and default microphone |
| `index.html` | project web page (for GitHub Pages) |
| `assets/` | images for the page, the README and the app icon |

## Technical choices
| Topic | In 1.0 | Later |
|---|---|---|
| Technology | **Tauri 2** (Rust + Windows WebView2): installer of a few MB, fast startup; the interface is the same as the testbench | — |
| Audio | Web Audio inside WebView2 for the mix; the app writes to the cable in **WASAPI exclusive mode** (the mix comes from an AudioWorklet through a worker and a local WebSocket), so the audio skips the Windows mixer and Discord doesn't record it in the stream. If Windows doesn't allow it, `setSinkId` is used. Second output for headphones; limiter on the voice only | Rust engine (WASAPI with `cpal`) for even lower latency |
| Noise reduction | two levels: *Strong* with **RNNoise** (full band, natural voice) and *Maximum* with **GTCRN** plus a soft gate (`voice-gate.js`) | — |
| Editing | rendering with `OfflineAudioContext`; pitch shift at constant speed with WSOLA; echo, reverb (convolution), filters and distortion from Web Audio | — |
| Internal format | **WAV PCM 48 kHz 16-bit**: starts instantly, it is the format of Discord and Windows | — |
| Accepted formats | MP3, WAV, OGG, FLAC, M4A/AAC, OPUS, converted to WAV on import | — |
| YouTube sounds | **yt-dlp** downloaded on first use (not in the installer); only the audio track is fetched, so ffmpeg is not needed | — |
| Global shortcuts | Windows keyboard hook (`WH_KEYBOARD_LL`): tells left and right Ctrl apart and works with the window closed | — |
| Default microphone | Windows `IPolicyConfig` interface (the same as the Sound control panel); the previous microphone is restored on exit | — |
| Storage | WebView2 database in `%LOCALAPPDATA%\com.atelmon.vibesboard` | `sounds\` folder with WAV files, easy to copy |
| Images and GIFs | **KLIPY**: only the GIF address is saved, never the file (KLIPY rules); KLIPY is notified on selection (`share`) and "Powered by KLIPY" is shown. The key lives in `prototipo/config.local.js`, ignored by git | — |
| Startup | entry in the user registry (`HKCU\...\Run`), with `--minimized` to start in the tray | — |

## The virtual microphone
Windows does not let a program create a virtual microphone without an **audio driver signed by Microsoft**
(it needs a paid EV certificate). That is why VibeS Board uses the free **VB-CABLE** only as a "pipe":
- the installer (or the *Install VB-CABLE* button in the settings) downloads it from VB-Audio's official server,
  checks that the setup is signed by VB-Audio and starts its installation, waiting for it to finish. VB-CABLE is not
  inside the VibeS Board installer, and whoever installs it always sees where it comes from;
- with automatic configuration, after an administrator confirmation, its devices are renamed in Windows:
  **"VibeS Board Mic"** (the microphone to pick in Discord) and "VibeS Board Interno" (where the app sends audio),
  and the unneeded 16-channel output is disabled. The original names can be restored from the settings;
- when uninstalling VibeS Board you can choose to remove VB-CABLE too;
- the real microphone, noise reduction, mixing and volumes are all handled by VibeS Board.

VB-CABLE is made by VB-Audio Software (origin [www.vb-cable.com](https://vb-audio.com/Cable/)).
VB-CABLE is a donationware, all participations are welcome. Its [license](https://vb-audio.com/Services/licensing.htm)
allows distributing it with other apps as long as users can identify it; professional use requires buying licenses from VB-Audio.

A driver of its own is still possible later: only the destination device would change.

Signal flow: real microphone → noise reduction (if on) → mixer (+ sounds) → virtual cable → Discord/OBS/games.
In parallel the sounds also go to your headphones, when "Hear sounds in headphones" is on.

## License
To be decided before the first public release.
