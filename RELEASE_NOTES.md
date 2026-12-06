# VibeS Board 0.1.0 — prima versione di prova

Prima build per Windows da testare. Sono ancora possibili cambiamenti all'interfaccia e ai dati salvati.

## Installazione
1. Scarica **`VibeS Board_0.1.0_x64-setup.exe`** qui sotto e aprilo.
   Windows può mostrare l'avviso "PC protetto da Windows" perché l'installer non è ancora firmato:
   clicca **Ulteriori informazioni › Esegui comunque**.
2. Per mandare voce e suoni su Discord, OBS o nei giochi serve un cavo audio virtuale gratuito:
   installa **[VB-CABLE](https://vb-audio.com/Cable/)** e riavvia il PC.
3. Apri VibeS Board: trova da sola «CABLE Input». Su Discord scegli come microfono **«CABLE Output»**.

Non servono i permessi di amministratore: l'app si installa solo per il tuo utente.

## Cosa c'è
- Griglia di suoni 3×3, 4×2, 4×3 o 5×3 con emoji, immagini o GIF (ricerca KLIPY); più pagine, tutte attive.
- Suoni da file (MP3, WAV, OGG, FLAC, M4A, OPUS) o da un link YouTube, convertiti in WAV 48 kHz.
- Editor di taglio sulla forma d'onda, con taglio automatico dei silenzi.
- **Scorciatoie globali** che funzionano anche con l'app in secondo piano e distinguono Ctrl sinistro e destro:
  tasto di attivazione per pagina oppure una combinazione per suono.
- Modalità di riproduzione (ricomincia, pausa, ferma, sovrapponi) e opzioni: ferma gli altri,
  silenzia gli altri, silenzia la mia voce, ripeti. Volume per singolo suono.
- Microfono vero + suoni mandati insieme all'uscita virtuale, con **riduzione del rumore** e ascolto in cuffia.
- Pannello laterale con le impostazioni del suono, spostamento dei suoni trascinandoli o con tasto destro › Sposta,
  player dell'ultimo suono usato.
- Avvio con Windows, anche ridotta nell'area di notifica. La X riduce l'app vicino all'orologio:
  per chiuderla usa il tasto in basso a sinistra o il menu dell'icona.
- Italiano e inglese, tema scuro e chiaro.

## Da sapere in questa versione
- **Microfono virtuale:** si usa VB-CABLE (o Voicemeeter). Un dispositivo proprio «VibeS Board Mic» richiede un driver firmato ed è previsto più avanti.
- **Riduzione del rumore:** usa il filtro integrato in WebView2 (lo stesso dei browser basati su Chromium). Il filtro RNNoise, più forte, è previsto per una versione successiva.
- **YouTube:** al primo download l'app scarica *yt-dlp* (circa 23 MB) dal suo sito ufficiale su GitHub, nella cartella dell'app; serve solo per questa funzione.
- **Dove sono i dati:** suoni e impostazioni restano in `%LOCALAPPDATA%\com.atelmon.vibesboard`. Disinstallando l'app i suoni possono restare lì.
- Le scorciatoie non bloccano i tasti: il tasto premuto arriva comunque anche al gioco o al programma attivo.
- **Antivirus:** al primo avvio alcuni antivirus (per esempio Norton) analizzano l'app per qualche secondo prima di aprirla, perché è nuova e non firmata.

## Segnalare problemi
Apri una segnalazione nella scheda **Issues** del progetto, spiegando cosa hai fatto e cosa è successo.
Allega se puoi il file **`vibes.log`** che trovi in `%LOCALAPPDATA%\com.atelmon.vibesboard`
(incolla questo percorso nella barra di Esplora file): contiene solo errori, dispositivi audio e stato dell'app.
