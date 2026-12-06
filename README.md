# VibeS Board

Soundboard leggera per Windows: manda i tuoi suoni nel microfono di Discord, OBS e dei giochi,
con riduzione del rumore e scorciatoie da tastiera.

> **Stato: versione di prova 0.1.0.** L'installer per Windows è nella pagina **Releases** del progetto
> (note in [RELEASE_NOTES.md](RELEASE_NOTES.md)). Per mandare voce e suoni su Discord serve
> [VB-CABLE](https://vb-audio.com/Cable/), gratuito.

![VibeS Board](assets/screenshot.jpg)

## Cosa fa
- **Griglia di suoni** 3×3, 4×2, 4×3 o 5×3, con emoji, immagini o GIF come icona; più pagine, tutte sempre attive.
- **Aggiungere suoni** trascinando un file (MP3, WAV, OGG, FLAC, M4A, OPUS) o incollando un link di YouTube.
- **Editor di taglio** sulla forma d'onda, con taglio automatico dei silenzi.
- **Scorciatoie globali** (anche con l'app in secondo piano): Ctrl sinistro + tastierino numerico, oppure un tasto di attivazione per ogni pagina.
- **Microfono + suoni** mandati insieme al cavo virtuale, con riduzione del rumore e ascolto in cuffia.
- **Modalità di riproduzione**: ricomincia, pausa, ferma, sovrapponi; opzioni "ferma gli altri", "silenzia gli altri", "silenzia la mia voce", "ripeti".
- **Volume per singolo suono**, pannello laterale con le impostazioni che si salvano da sole.
- **Spostare i suoni** trascinandoli (anche tra pagine) o con tasto destro › Sposta.
- **Player** in basso con l'ultimo suono usato e un tasto per tornare alla sua pagina.
- Tema scuro viola con rosa e azzurro neon, tema chiaro, italiano e inglese.

## Compilare l'app
Servono [Rust](https://rustup.rs), Node.js e gli strumenti C++ di Visual Studio (Build Tools).

1. Copia `prototipo/config.example.js` come `prototipo/config.local.js` e inserisci la chiave KLIPY
   (il file è escluso da git, così la chiave non finisce nella repository).
2. Poi:

```powershell
npm install
npm run build
```

L'installer esce in `src-tauri/target/release/bundle/nsis/`. Con `npm run dev` si apre l'app senza creare l'installer.

## Banco di prova nel browser
La stessa interfaccia si prova anche nel browser, per modifiche veloci (scorciatoie solo a finestra attiva, YouTube simulato):

```powershell
python -m http.server 8790 --directory prototipo
```

Poi apri `http://localhost:8790`. Con GitHub Pages attivo si prova anche online all'indirizzo `…/prototipo/`.

## Struttura
| Percorso | Contenuto |
|---|---|
| `prototipo/` | l'interfaccia, usata sia dall'app sia dal banco di prova: `index.html`, `style.css`, `app.js`, `native.js` (ponte con Windows) |
| `src-tauri/` | l'app per Windows in Rust: tasti globali, area di notifica, avvio con Windows, download da YouTube |
| `index.html` | pagina web del progetto (per GitHub Pages) |
| `assets/` | immagini per la pagina, il README e l'icona dell'app |

## Scelte tecniche
| Tema | In 0.1.0 | Più avanti |
|---|---|---|
| Tecnologia | **Tauri 2** (Rust + WebView2 di Windows): installer di pochi MB, avvio rapido; l'interfaccia è la stessa del banco di prova | — |
| Audio | Web Audio dentro WebView2, uscita scelta con `setSinkId` (cavo virtuale) e seconda uscita per le cuffie | motore in Rust (WASAPI con `cpal`) per latenza ancora più bassa |
| Riduzione rumore | filtro integrato di WebView2 (`noiseSuppression`) | **RNNoise** (crate `nnnoiseless`), più forte, tipo Krisp |
| Formato interno | **WAV PCM 48 kHz 16 bit**: parte all'istante, è il formato di Discord e Windows | — |
| Formati accettati | MP3, WAV, OGG, FLAC, M4A/AAC, OPUS, convertiti in WAV al caricamento | — |
| Suoni da YouTube | **yt-dlp** scaricato al primo uso (non nell'installer); si prende solo la traccia audio, quindi non serve ffmpeg | — |
| Scorciatoie globali | hook di tastiera di Windows (`WH_KEYBOARD_LL`): distingue Ctrl sinistro e destro e funziona a finestra chiusa | — |
| Archivio | database di WebView2 in `%LOCALAPPDATA%\com.atelmon.vibesboard` | cartella `sounds\` con file WAV, facile da copiare |
| Immagini e GIF | **KLIPY**: si salva solo l'indirizzo della GIF, mai il file (regole di KLIPY); alla scelta si avvisa KLIPY (`share`) e si mostra "Powered by KLIPY". La chiave è in `prototipo/config.local.js`, escluso da git | — |
| Avvio | voce nel registro dell'utente (`HKCU\...\Run`), con `--minimized` per partire nell'area di notifica | — |

## Punto aperto: il dispositivo audio virtuale
Windows non permette a un programma normale di creare un microfono virtuale: serve un **driver audio firmato**.
Le strade possibili sono:
1. **VB-CABLE** (gratuito, molto diffuso): **è la strada usata in 0.1.0**. L'app lo rileva e ci manda l'audio; va installato a parte (licenza da verificare se lo si vuole includere nell'installer).
2. **Driver virtuale open source** (es. *Virtual-Audio-Driver* su GitHub): si può includere nell'installer, ma va firmato.
3. Driver proprio: la soluzione più pulita (il dispositivo si chiama "VibeS Board Mic"), ma richiede la firma Microsoft, che costa ed è lunga da ottenere.

Schema: microfono vero → riduzione del rumore (se attiva) → mixer (+ suoni) → cavo virtuale → Discord/OBS/giochi.
In parallelo i suoni vanno anche alle cuffie, se è attiva l'opzione "Ascolta i suoni in cuffia".

## Licenza
Da decidere prima della prima versione pubblica.
