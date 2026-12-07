# VibeS Board

**Italiano** · [English](README.en.md)

Soundboard leggera per Windows: manda i tuoi suoni nel microfono di Discord, OBS e dei giochi,
con riduzione del rumore, scorciatoie da tastiera e un editor per montare i suoni.

> **Versione 1.0.1.** L'installer per Windows è nella pagina **Releases** del progetto
> (note in [RELEASE_NOTES.md](RELEASE_NOTES.md)). Per mandare voce e suoni su Discord serve
> [VB-CABLE](https://vb-audio.com/Cable/), gratuito: l'installer lo scarica e lo installa per te (se vuoi) e lo rinomina in «VibeS Board Mic».

![La griglia dei suoni di VibeS Board con il pannello del suono aperto e il player in basso](assets/screenshot.jpg)

## Cosa fa
- **Griglia di suoni** 3×3, 4×2, 4×3 o 5×3, con emoji, immagini o GIF come icona; più pagine, tutte sempre attive.
- **Aggiungere suoni** trascinando un file (MP3, WAV, OGG, FLAC, M4A, OPUS) o incollando un link di YouTube.
- **Scorciatoie globali** (anche con l'app in secondo piano): Ctrl sinistro + tastierino numerico, oppure un tasto di attivazione per ogni pagina.
- **Microfono + suoni** mandati insieme al microfono virtuale «VibeS Board Mic», con riduzione del rumore a rete neurale,
  indicatore del livello della voce e volume del microfono fino al 200%.
- **Ascolto in cuffia**: i suoni si sentono anche sulle cuffie o casse vere, mai nel cavo virtuale.
- **Niente voce doppia nelle stream**: condividendo lo schermo su Discord la tua voce non finisce anche nell'audio della stream
  (il cavo viene usato in modalità esclusiva; si può spegnere dalle impostazioni).
- **Microfono predefinito di Windows** (opzione): mentre l'app è aperta «VibeS Board Mic» diventa il predefinito, alla chiusura torna il tuo.
- **Modalità di riproduzione**: ricomincia, pausa, ferma, sovrapponi; opzioni "ferma gli altri", "silenzia gli altri", "silenzia la mia voce", "ripeti".
- **Volume per singolo suono** fino al 200% (oltre il 100% può distorcere, apposta), pannello laterale con le impostazioni che si salvano da sole.
- **Spostare e duplicare i suoni** trascinandoli (anche tra pagine) o con il tasto destro.
- **Player** in basso con l'ultimo suono usato e un tasto per tornare alla sua pagina.
- Tema scuro viola con rosa e azzurro neon, tema chiaro, italiano e inglese.

## Editor di montaggio
![L'editor di montaggio con un taglio, una parte al 250%, una parte da ripetere ed effetti attivi](assets/editor.jpg)

Si apre aggiungendo un suono o con *Taglia audio*. In alto a destra un interruttore sceglie la modalità:
**Facile** (solo la parte da A a B con le due maniglie, più ascolto, taglio dei silenzi e ripristino) o **Avanzata**, con tutti gli strumenti qui sotto.
La scelta resta salvata. L'ascolto nell'editor va solo nelle tue cuffie, non nel microfono virtuale,
e fa già sentire tutte le modifiche.
- **Forma d'onda con zoom** (rotellina, Maiusc+rotellina per scorrere) e **testina** da spostare anche durante l'ascolto.
- **Inizio e fine** con le maniglie, **taglio dei silenzi** automatico.
- **Parte selezionata** (trascinando sulla forma d'onda): tagliarla, cambiarne il **volume** (fino al 400%) o farla **ripetere**
  quando il suono è in loop. Le parti tagliate restano visibili e si rimettono con un clic.
- **Tempo e tono**: dissolvenze in entrata e in uscita, velocità da 0,25× a 4×, tono in semitoni senza cambiare la velocità,
  silenzio all'inizio, al contrario, normalizza volume.
- **Effetti**: bassi, distorsione, radio/telefono, eco e riverbero.
- Ogni valore si può anche scrivere a mano; **Ctrl+Z** annulla.

L'originale resta salvato insieme alle modifiche: riaprendo l'editor si può cambiare tutto di nuovo.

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
| `prototipo/vendor/noise/` | filtri di riduzione del rumore (RNNoise e GTCRN, in WebAssembly) |
| `src-tauri/` | l'app per Windows in Rust: tasti globali, area di notifica, avvio con Windows, download da YouTube, VB-CABLE e microfono predefinito |
| `index.html` | pagina web del progetto (per GitHub Pages) |
| `assets/` | immagini per la pagina, il README e l'icona dell'app |

## Scelte tecniche
| Tema | In 1.0 | Più avanti |
|---|---|---|
| Tecnologia | **Tauri 2** (Rust + WebView2 di Windows): installer di pochi MB, avvio rapido; l'interfaccia è la stessa del banco di prova | — |
| Audio | Web Audio dentro WebView2 per il mix; verso il cavo l'app scrive in **modalità esclusiva WASAPI** (il mix arriva da un AudioWorklet tramite un worker e un WebSocket locale), così l'audio non passa dal mixer di Windows e Discord non lo registra nella stream. Se Windows non la concede si usa `setSinkId`. Seconda uscita per le cuffie; limitatore solo sulla voce | motore in Rust (WASAPI con `cpal`) per latenza ancora più bassa |
| Riduzione rumore | due livelli: *Forte* con **RNNoise** (banda piena, voce naturale) e *Massimo* con **GTCRN** più una porta morbida (`voice-gate.js`) | — |
| Montaggio | rendering con `OfflineAudioContext`; cambio di tono a velocità invariata con WSOLA; eco, riverbero (convoluzione), filtri e distorsione di Web Audio | — |
| Formato interno | **WAV PCM 48 kHz 16 bit**: parte all'istante, è il formato di Discord e Windows | — |
| Formati accettati | MP3, WAV, OGG, FLAC, M4A/AAC, OPUS, convertiti in WAV al caricamento | — |
| Suoni da YouTube | **yt-dlp** scaricato al primo uso (non nell'installer); si prende solo la traccia audio, quindi non serve ffmpeg | — |
| Scorciatoie globali | hook di tastiera di Windows (`WH_KEYBOARD_LL`): distingue Ctrl sinistro e destro e funziona a finestra chiusa | — |
| Microfono predefinito | interfaccia `IPolicyConfig` di Windows (la stessa del pannello Audio); il microfono di prima si rimette alla chiusura | — |
| Archivio | database di WebView2 in `%LOCALAPPDATA%\com.atelmon.vibesboard` | cartella `sounds\` con file WAV, facile da copiare |
| Immagini e GIF | **KLIPY**: si salva solo l'indirizzo della GIF, mai il file (regole di KLIPY); alla scelta si avvisa KLIPY (`share`) e si mostra "Powered by KLIPY". La chiave è in `prototipo/config.local.js`, escluso da git | — |
| Avvio | voce nel registro dell'utente (`HKCU\...\Run`), con `--minimized` per partire nell'area di notifica | — |

## Il microfono virtuale
Windows non permette a un programma di creare un microfono virtuale senza un **driver audio firmato da Microsoft**
(serve un certificato EV a pagamento). Per questo VibeS Board usa **VB-CABLE** (gratuito) solo come "tubo":
- l'installer (o il pulsante *Installa VB-CABLE* nelle impostazioni) lo scarica dal server ufficiale di VB-Audio,
  controlla che il setup sia firmato da VB-Audio e avvia la sua installazione, aspettando che finisca. VB-CABLE non è
  dentro l'installer di VibeS Board, e chi lo installa vede sempre da dove arriva;
- con la configurazione automatica, dopo una conferma da amministratore, i dispositivi vengono rinominati in Windows:
  **"VibeS Board Mic"** (il microfono da scegliere su Discord) e "VibeS Board Interno" (dove l'app manda l'audio),
  e il canale a 16 canali che non serve viene disattivato. Dalle impostazioni si possono ripristinare i nomi originali;
- disinstallando VibeS Board si può scegliere di rimuovere anche VB-CABLE;
- microfono vero, riduzione del rumore, mix e volumi li fa tutti VibeS Board.

VB-CABLE è un programma di VB-Audio Software (origine [www.vb-cable.com](https://vb-audio.com/Cable/)).
VB-CABLE è donationware: è gratuito e ogni contributo è benvenuto. La sua [licenza](https://vb-audio.com/Services/licensing.htm)
permette di distribuirlo con altre app a patto che l'utente possa riconoscerlo; chi lo usa in un ambiente professionale deve acquistare le licenze da VB-Audio.

Un driver proprio resta possibile più avanti: basterebbe cambiare il dispositivo di destinazione.

Schema: microfono vero → riduzione del rumore (se attiva) → mixer (+ suoni) → cavo virtuale → Discord/OBS/giochi.
In parallelo i suoni vanno anche alle cuffie, se è attiva l'opzione "Ascolta i suoni in cuffia".

## Licenza
Da decidere prima della prima versione pubblica.
