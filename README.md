# VibeS Board

Soundboard leggera per Windows: manda i tuoi suoni nel microfono di Discord, OBS e dei giochi,
con riduzione del rumore e scorciatoie da tastiera.

> **Stato: bozza dell'interfaccia.** Nessuna versione da scaricare per ora: la cartella `prototipo/`
> si apre nel browser e serve a decidere com'è fatta l'app prima di costruire quella vera.

![VibeS Board](assets/screenshot.jpg)

## Cosa fa (nella bozza)
- **Griglia di suoni** 3×3, 4×2, 4×3 o 5×3, con emoji, immagini o GIF come icona; più pagine, tutte sempre attive.
- **Aggiungere suoni** trascinando un file (MP3, WAV, OGG, FLAC, M4A, OPUS) o incollando un link di YouTube (download simulato).
- **Editor di taglio** sulla forma d'onda, con taglio automatico dei silenzi.
- **Scorciatoie**: Ctrl sinistro + tastierino numerico, oppure un tasto di attivazione diverso per ogni pagina.
- **Modalità di riproduzione**: ricomincia, pausa, ferma, sovrapponi; opzioni "ferma gli altri", "silenzia gli altri", "silenzia la mia voce", "ripeti".
- **Volume per singolo suono**, pannello laterale con le impostazioni che si salvano da sole.
- **Spostare i suoni** trascinandoli (anche tra pagine) o con tasto destro › Sposta.
- **Player** in basso con l'ultimo suono usato e un tasto per tornare alla sua pagina.
- Tema scuro viola con rosa e azzurro neon, tema chiaro, italiano e inglese.

## Come provare la bozza
Serve Python (solo per un piccolo server locale) e Chrome o Edge:

```powershell
python -m http.server 8790 --directory prototipo
```

Poi apri `http://localhost:8790`. In questa bozza l'audio esce dalle casse: il microfono virtuale arriverà con l'app vera.
I suoni restano salvati nel browser.

Se la pagina del progetto è pubblicata con GitHub Pages, la bozza si prova anche online all'indirizzo `…/prototipo/`.

## Struttura
| Percorso | Contenuto |
|---|---|
| `index.html` | pagina web del progetto (per GitHub Pages) |
| `prototipo/` | la bozza interattiva: `index.html`, `style.css`, `app.js` |
| `assets/` | immagini per la pagina e per questo file |

## Decisioni proposte per l'app vera (da confermare)
| Tema | Proposta | Perché |
|---|---|---|
| Tecnologia | **Tauri 2** (Rust + WebView2 di Windows) | eseguibile di circa 5–10 MB, si avvia in meno di 1 s, usa poca RAM; l'interfaccia di questa bozza si riutilizza così com'è |
| Audio | Rust con WASAPI (`cpal`), decodifica con `symphonia` | bassa latenza, nessun programma esterno |
| Riduzione rumore | **RNNoise** (crate `nnnoiseless`) | open source, leggerissimo, stesso tipo di filtro di Krisp; in alternativa DeepFilterNet (migliore ma più pesante) |
| Formato interno | **WAV PCM 48 kHz 16 bit** | parte all'istante, niente decodifica durante la riproduzione, 48 kHz è il formato di Discord e Windows; un clip di 10 s pesa circa 1,9 MB |
| Formati accettati | MP3, WAV, OGG, FLAC, M4A/AAC, OPUS | tutti convertiti in WAV al caricamento |
| Suoni da YouTube | **yt-dlp** + ffmpeg, scaricati al primo uso (non nell'installer) | così l'app resta leggera; nella bozza il download è simulato |
| Scorciatoie globali | hook di tastiera di Windows (`WH_KEYBOARD_LL`) | serve per distinguere Ctrl sinistro e destro e per funzionare anche a finestra chiusa |
| Archivio | `%APPDATA%\VibeS Board\sounds\` + `sounds.json` | la bozza usa il database del browser al posto della cartella |
| Immagini e GIF | **KLIPY** (GIPHY come alternativa; Tenor chiude il 30/06/2026) | si salva solo l'indirizzo della GIF, mai il file: le regole di KLIPY vietano di copiarlo o ripubblicarlo. Alla scelta si avvisa KLIPY (`share`), si mostra "Powered by KLIPY" e si tiene l'ordine dei risultati |

## Punto aperto: il dispositivo audio virtuale
Windows non permette a un programma normale di creare un microfono virtuale: serve un **driver audio firmato**.
Le strade possibili sono:
1. **VB-CABLE** (gratuito, molto diffuso): l'app lo rileva e ci manda l'audio; va installato a parte (licenza da verificare se lo si vuole includere nell'installer).
2. **Driver virtuale open source** (es. *Virtual-Audio-Driver* su GitHub): si può includere nell'installer, ma va firmato.
3. Driver proprio: la soluzione più pulita (il dispositivo si chiama "VibeS Board Mic"), ma richiede la firma Microsoft, che costa ed è lunga da ottenere.

Schema: microfono vero → RNNoise (se attiva) → mixer (+ suoni) → cavo virtuale → Discord/OBS/giochi.
In parallelo i suoni vanno anche alle cuffie, se è attiva l'opzione "Ascolta i suoni in cuffia".

## Licenza
Da decidere prima della prima versione pubblica.
