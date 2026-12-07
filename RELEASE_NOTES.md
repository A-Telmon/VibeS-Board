# VibeS Board 0.1.0 — prima versione di prova

Prima build per Windows da testare. Sono ancora possibili cambiamenti all'interfaccia e ai dati salvati.

## Installazione
1. Scarica **`VibeS Board_0.1.0_x64-setup.exe`** qui sotto e aprilo.
   Windows può mostrare l'avviso "PC protetto da Windows" perché l'installer non è ancora firmato:
   clicca **Ulteriori informazioni › Esegui comunque**.
2. Per mandare voce e suoni su Discord, OBS o nei giochi serve il cavo audio virtuale gratuito
   **[VB-CABLE](https://vb-audio.com/Cable/)** di VB-Audio Software. L'installer ha una pagina apposta: con la casella spuntata
   scarica VB-CABLE dal server ufficiale di VB-Audio, ne controlla la firma e avvia la sua installazione
   (Windows chiede una conferma), poi aspetta che finisca. Con *Configura in automatico* il microfono diventa
   **«VibeS Board Mic»** e il canale che non serve (CABLE In 16ch) viene disattivato. Alla fine riavvia il PC.
   VB-CABLE è donationware (origine www.vb-cable.com): è gratuito e ogni contributo è benvenuto.
3. Se non l'hai installato subito, in *Impostazioni › Audio* c'è il pulsante **Installa VB-CABLE**.
   Su Discord, OBS o nel gioco scegli **«VibeS Board Mic»** come microfono.
4. Disinstallando VibeS Board puoi scegliere di rimuovere anche VB-CABLE.

Non servono i permessi di amministratore: l'app si installa solo per il tuo utente.

## Cosa c'è
- Griglia di suoni 3×3, 4×2, 4×3 o 5×3 con emoji, immagini o GIF (ricerca KLIPY); più pagine, tutte attive.
- Suoni da file (MP3, WAV, OGG, FLAC, M4A, OPUS) o da un link YouTube, convertiti in WAV 48 kHz.
- **Editor di montaggio** sulla forma d'onda: zoom, testina da spostare anche durante l'ascolto, taglio di sezioni intermedie,
  volume di una parte (fino al 400%), parte da ripetere in loop, dissolvenze, velocità da 0,25× a 4×, tono in semitoni
  senza cambiare la velocità, silenzio all'inizio, al contrario, normalizza, bassi, distorsione, radio/telefono, eco e riverbero.
  I valori si possono anche scrivere a mano; annulla con Ctrl+Z. L'ascolto nell'editor va solo nelle tue cuffie.
- **Duplica** un suono (tasto destro o pannello laterale) per farne una variante.
- **Scorciatoie globali** che funzionano anche con l'app in secondo piano e distinguono Ctrl sinistro e destro:
  tasto di attivazione per pagina oppure una combinazione per suono.
- Modalità di riproduzione (ricomincia, pausa, ferma, sovrapponi) e opzioni: ferma gli altri,
  silenzia gli altri, silenzia la mia voce, ripeti. Volume per singolo suono fino al 200% (oltre il 100% può distorcere, apposta).
- Microfono vero + suoni mandati insieme al microfono virtuale «VibeS Board Mic», con **riduzione del rumore** e ascolto in cuffia.
- Pannello laterale con le impostazioni del suono, spostamento dei suoni trascinandoli o con tasto destro › Sposta,
  player dell'ultimo suono usato.
- Avvio con Windows, anche ridotta nell'area di notifica. La X riduce l'app vicino all'orologio:
  per chiuderla usa il tasto in basso a sinistra o il menu dell'icona.
- Italiano e inglese, tema scuro e chiaro.

## Da sapere in questa versione
- **Microfono virtuale:** il "tubo" è VB-CABLE (o Voicemeeter), rinominato «VibeS Board Mic». Un driver tutto nostro richiederebbe la firma di Microsoft (a pagamento) e per ora non è previsto. I nomi originali di VB-CABLE si possono ripristinare dalle impostazioni.
- **Se il microfono non si apre**, l'app lo dice e scrive la causa in `vibes.log`: di solito basta scollegarlo e ricollegarlo, o riavviare il PC.
- **YouTube:** corretto l'errore «OSError: [Errno 22]» con i titoli che contengono caratteri speciali (per esempio le virgolette “ ”).
- **Riduzione del rumore:** filtro a rete neurale per la voce (GTCRN) con due livelli: *Forte* e *Massimo*, che chiude anche il microfono quando non parli e toglie i click di tastiera e mouse tra una frase e l'altra. Se la voce risulta tagliata, scegli *Forte*.
- **Microfono predefinito (opzione, spenta di base):** mentre l'app è aperta «VibeS Board Mic» diventa il microfono predefinito di Windows; alla chiusura torna quello che usavi prima. Utile per i giochi che non permettono di scegliere il microfono.
- **Scorciatoie:** se un tasto veniva rilasciato mentre era attiva una finestra da amministratore, le scorciatoie potevano smettere di funzionare; ora l'app se ne accorge. Combinazioni predefinite solo per la pagina 1.
- **Livello della voce:** in *Impostazioni › Audio* una barra mostra quello che arriva a Discord (azzurra = la voce passa) e il pulsante del microfono nella Home si illumina mentre parli. Il volume del microfono arriva al 200%, con un limitatore che evita la distorsione.
- **Ascolto in cuffia:** i suoni vanno sempre su cuffie o casse vere, scelte in automatico o a mano, mai nel cavo virtuale. Se installando VB-CABLE Windows lo ha messo come uscita predefinita, l'app lo segnala.
- **YouTube:** al primo download l'app scarica *yt-dlp* (circa 23 MB) dal suo sito ufficiale su GitHub, nella cartella dell'app; serve solo per questa funzione.
- **Dove sono i dati:** suoni e impostazioni restano in `%LOCALAPPDATA%\com.atelmon.vibesboard`. Disinstallando l'app i suoni possono restare lì.
- Le scorciatoie non bloccano i tasti: il tasto premuto arriva comunque anche al gioco o al programma attivo.
- **Aggiornare:** prima di installare chiudi VibeS Board con **Esci** (menu dell'icona vicino all'orologio), così suoni e impostazioni vengono salvati. Reinstallando la stessa versione scegli la prima opzione («Aggiungi/reinstalla componenti»): «Disinstalla VibeS Board» toglie l'app e poi riapre l'installer. In *Impostazioni › Informazioni* c'è la data della build, per controllare che l'aggiornamento sia andato a buon fine.
- **Antivirus:** al primo avvio alcuni antivirus (per esempio Norton) analizzano l'app per qualche secondo prima di aprirla, perché è nuova e non firmata.

## Segnalare problemi
Apri una segnalazione nella scheda **Issues** del progetto, spiegando cosa hai fatto e cosa è successo.
Allega se puoi il file **`vibes.log`** che trovi in `%LOCALAPPDATA%\com.atelmon.vibesboard`
(incolla questo percorso nella barra di Esplora file): contiene solo errori, dispositivi audio e stato dell'app.
