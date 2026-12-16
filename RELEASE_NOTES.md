# VibeS Board 1.0.5

Aggiornamento correttivo. Chi ha già VibeS Board lo riceve da **Impostazioni › Aggiornamenti › Aggiorna ora**;
altrimenti scarica **`VibeS.Board_1.0.5_x64-setup.exe`** qui sotto e aprilo: suoni e impostazioni restano.

## Correzioni
- **La voce non arriva su Discord dopo aver spostato il microfono**: il microfono scelto nelle impostazioni veniva
  ricordato con un codice di Windows che può cambiare (per esempio attaccandolo a un'altra porta USB). Da quel momento
  VibeS Board non riusciva più ad aprirlo e a Discord arrivavano solo i suoni. Ora il microfono viene ritrovato
  anche dal nome; se non c'è proprio, si usa il microfono vero predefinito.

---

# VibeS Board 1.0.4

Aggiornamento correttivo. Chi ha già VibeS Board lo riceve da **Impostazioni › Aggiornamenti › Aggiorna ora**;
altrimenti scarica **`VibeS.Board_1.0.4_x64-setup.exe`** qui sotto e aprilo: suoni e impostazioni restano.

## Correzioni
- **Scorciatoie che non funzionano con la finestra di VibeS Board in primo piano**: dopo pochi secondi con
  VibeS Board in primo piano, l'ascolto della tastiera si bloccava e i tasti non arrivavano più né a VibeS Board
  né ad altri programmi che ascoltano la tastiera. Ora i tasti li ascolta un piccolo processo separato, senza
  finestre, che VibeS Board avvia e chiude da sola (nel Task Manager compaiono due voci «vibes-board»).
  Le scorciatoie funzionano con qualunque finestra in primo piano, VibeS Board compresa.

---

# VibeS Board 1.0.3

Aggiornamento correttivo. Chi ha la 1.0.1 o la 1.0.2 lo riceve da **Impostazioni › Aggiornamenti › Aggiorna ora**;
altrimenti scarica **`VibeS.Board_1.0.3_x64-setup.exe`** qui sotto e aprilo: suoni e impostazioni restano.

## Correzioni
- **Scorciatoie che smettono di funzionare**: se il computer era molto occupato (per esempio durante un gioco),
  Windows poteva disattivare in silenzio l'ascolto della tastiera di VibeS Board, e da quel momento le scorciatoie
  non partivano più in nessuna finestra, nemmeno in quella di VibeS Board, finché non si riapriva l'app.
  Ora l'ascolto ha la priorità massima e viene rinnovato ogni 3 secondi: se Windows lo toglie, torna da solo.
- **Tasti che risultavano ancora premuti**: se andava perso il rilascio di un tasto, le pressioni successive
  venivano ignorate. Ora una nuova pressione viene sempre riconosciuta.

---

# VibeS Board 1.0.2

Aggiornamento correttivo. Chi ha la 1.0.1 lo riceve da **Impostazioni › Aggiornamenti › Aggiorna ora**;
altrimenti scarica **`VibeS.Board_1.0.2_x64-setup.exe`** qui sotto e aprilo: suoni e impostazioni restano.

## Correzioni
- **Scorciatoie che non funzionano dentro alcuni giochi**: se il gioco (o il suo launcher) è avviato come amministratore,
  Windows non passa i suoi tasti ai programmi normali e le scorciatoie tacciono. Ora VibeS Board se ne accorge e,
  quando la riapri, propone **«Riavvia come amministratore»** (Windows chiede una conferma): così le scorciatoie
  funzionano anche lì. Da amministratore non si possono trascinare file da Esplora file nella finestra.
  C'è anche «Non chiederlo più».
- **Rimozione di VB-CABLE dalla disinstallazione**: con «Rimuovi anche VB-CABLE» ora Windows chiede subito il permesso
  di amministratore e VB-CABLE si rimuove da solo, senza dover premere «Remove Driver». Se non ci riesce, si apre
  la sua finestra come prima; se resta installato compare un avviso.
- Se un suono riconosciuto da una scorciatoia non parte, il motivo viene scritto nel registro (vibes.log).

---

# VibeS Board 1.0.1

Aggiornamento correttivo della 1.0.0. Per installarlo scarica **`VibeS.Board_1.0.1_x64-setup.exe`** qui sotto
e aprilo: suoni e impostazioni restano. Dalla prossima versione basterà **Impostazioni › Aggiornamenti › Aggiorna ora**.

## Novità
- **Aggiornamenti dall'app**: in *Impostazioni › Aggiornamenti* l'app controlla l'ultima versione stabile del progetto
  su GitHub. **Aggiorna ora** la scarica, ne controlla l'impronta (SHA-256) e la installa da sola, senza la procedura
  guidata: l'app si chiude e si riapre aggiornata. Con *Scarica gli aggiornamenti all'avvio* (attiva di base) la nuova
  versione viene scaricata in silenzio all'apertura; un pallino sull'icona delle impostazioni avvisa che è pronta.
- **Riduzione del rumore migliore**: il livello *Forte*, ora predefinito, usa **RNNoise**, un filtro a banda piena che
  lascia la voce naturale, con un filtro che toglie i rimbombi. *Massimo* usa ancora GTCRN, ma la "porta" che abbassa il
  microfono nelle pause ora si apre e si chiude dolcemente e non taglia più l'inizio e la fine delle parole.
  Chi aveva *Massimo* passa a *Forte*; si può sempre rimetterlo in *Impostazioni › Audio*.

## Correzioni
- **Con un gioco aperto i suoni non arrivavano al microfono** (e a volte nemmeno in cuffia): in modalità esclusiva il
  ritmo dell'audio era dato da un timer che Windows rallenta quando l'app è coperta da un gioco a schermo intero.
  Ora lo dà la scheda audio delle cuffie, e l'app non viene più messa in secondo piano quando è coperta o ridotta.
- **Scorciatoie che non partivano** (con l'app in primo piano o in alcuni giochi): a volte Ctrl risultava "non premuto"
  e la combinazione non veniva riconosciuta. Ora i tasti premuti si controllano solo quando Windows li conferma,
  e un Ctrl/Shift/Alt di cui si è persa la pressione viene recuperato.
- **«VB-CABLE does not seem to be installed»** alla fine dell'installazione anche se tutto funzionava: la configurazione
  automatica si chiudeva con un errore di memoria (-1073740940) dopo aver rinominato il microfono. Corretto; e se il
  programma di configurazione si chiude in modo inatteso, l'installer guarda com'è davvero VB-CABLE prima di avvisare.

---

# VibeS Board 1.0.0

La prima versione stabile di VibeS Board per Windows.

## Installazione
1. Scarica **`VibeS Board_1.0.0_x64-setup.exe`** qui sotto e aprilo.
   Windows può mostrare l'avviso "PC protetto da Windows" perché l'installer non è ancora firmato:
   clicca **Ulteriori informazioni › Esegui comunque**.
2. All'avvio scegli la lingua dell'installazione: **inglese** (predefinita) o **italiano**.
3. Per mandare voce e suoni su Discord, OBS o nei giochi serve il cavo audio virtuale gratuito
   **[VB-CABLE](https://vb-audio.com/Cable/)** di VB-Audio Software. L'installer ha una pagina apposta: con la casella spuntata
   scarica VB-CABLE dal server ufficiale di VB-Audio, ne controlla la firma e avvia la sua installazione
   (Windows chiede una conferma), poi aspetta che finisca. Con *Configura in automatico* il microfono diventa
   **«VibeS Board Mic»** e il canale che non serve (CABLE In 16ch) viene disattivato. Alla fine riavvia il PC.
   VB-CABLE è donationware (origine www.vb-cable.com): è gratuito e ogni contributo è benvenuto.
4. Se non l'hai installato subito, in *Impostazioni › Audio* c'è il pulsante **Installa VB-CABLE**.
   Su Discord, OBS o nel gioco scegli **«VibeS Board Mic»** come microfono.
5. Disinstallando VibeS Board puoi scegliere di rimuovere anche VB-CABLE.

VibeS Board non chiede i permessi di amministratore: si installa solo per il tuo utente.
Solo VB-CABLE, essendo un driver, chiede una conferma di Windows.

## Novità rispetto alla 0.1.0
- **Editor in due modalità**, con l'interruttore in alto a destra:
  - **Facile** (predefinita): si tiene solo la parte da A a B con le due maniglie, con ascolto, taglio dei silenzi e ripristino;
  - **Avanzata**: zoom, tagli di parti intermedie, volume di una parte, parte da ripetere, dissolvenze, velocità, tono ed effetti.
  La scelta resta salvata. Le modifiche avanzate di un suono restano attive anche in modalità facile, che lo segnala.
- **VB-CABLE dentro l'installazione**: download dal server ufficiale, controllo della firma, configurazione automatica
  e rimozione insieme all'app.
- **Installer in inglese**, con la possibilità di scegliere l'italiano.
- **La tua voce non finisce nelle stream**: condividendo l'intero schermo su Discord, chi guarda non sente più la tua voce
  una seconda volta dalla stream. VibeS Board usa il cavo in modalità esclusiva, così l'audio arriva al microfono
  ma non al mixer di Windows da cui Discord registra la stream. Si può spegnere in *Impostazioni › Audio*
  («Tieni la tua voce fuori dalle stream»); se Windows non concede la modalità esclusiva l'app usa l'uscita normale da sola.

## Cosa c'è
- Griglia di suoni 3×3, 4×2, 4×3 o 5×3 con emoji, immagini o GIF (ricerca KLIPY); più pagine, tutte attive.
- Suoni da file (MP3, WAV, OGG, FLAC, M4A, OPUS) o da un link YouTube, convertiti in WAV 48 kHz.
- **Editor di montaggio** sulla forma d'onda (facile o avanzato, vedi sopra). L'ascolto nell'editor va solo nelle tue cuffie.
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

## Da sapere
- **Microfono virtuale:** il "tubo" è VB-CABLE (o Voicemeeter), rinominato «VibeS Board Mic». Un driver tutto nostro richiederebbe la firma di Microsoft (a pagamento) e per ora non è previsto. I nomi originali di VB-CABLE si possono ripristinare dalle impostazioni.
- **Riduzione del rumore:** filtro a rete neurale per la voce (GTCRN) con due livelli: *Forte* e *Massimo*, che chiude anche il microfono quando non parli e toglie i click di tastiera e mouse tra una frase e l'altra. Se la voce risulta tagliata, scegli *Forte*.
- **Microfono predefinito (opzione, spenta di base):** mentre l'app è aperta «VibeS Board Mic» diventa il microfono predefinito di Windows; alla chiusura torna quello che usavi prima. Utile per i giochi che non permettono di scegliere il microfono.
- **Livello della voce:** in *Impostazioni › Audio* una barra mostra quello che arriva a Discord (azzurra = la voce passa) e il pulsante del microfono nella Home si illumina mentre parli. Il volume del microfono arriva al 200%, con un limitatore che evita la distorsione.
- **Stream su Discord:** con «Tieni la tua voce fuori dalle stream» attiva, nessun altro programma può usare «CABLE Input». I suoni che senti in cuffia arrivano comunque nella stream una volta, come l'audio di un gioco: se non vuoi, spegni «Ascolta i suoni in cuffia».
- **Ascolto in cuffia:** i suoni vanno sempre su cuffie o casse vere, scelte in automatico o a mano, mai nel cavo virtuale. Se installando VB-CABLE Windows lo ha messo come uscita predefinita, l'app lo segnala.
- **Se il microfono non si apre**, l'app lo dice e scrive la causa in `vibes.log`: di solito basta scollegarlo e ricollegarlo, o riavviare il PC.
- **YouTube:** al primo download l'app scarica *yt-dlp* (circa 23 MB) dal suo sito ufficiale su GitHub, nella cartella dell'app; serve solo per questa funzione.
- **Dove sono i dati:** suoni e impostazioni restano in `%LOCALAPPDATA%\com.atelmon.vibesboard`. Disinstallando l'app i suoni possono restare lì.
- Le scorciatoie non bloccano i tasti: il tasto premuto arriva comunque anche al gioco o al programma attivo.
- **Aggiornare dalla 0.1.0:** prima di installare chiudi VibeS Board con **Esci** (menu dell'icona vicino all'orologio), così suoni e impostazioni vengono salvati. In *Impostazioni › Informazioni* ci sono versione e data della build, per controllare che l'aggiornamento sia andato a buon fine.
- **Antivirus:** al primo avvio alcuni antivirus (per esempio Norton) analizzano l'app per qualche secondo prima di aprirla, perché è nuova e non firmata.

## Segnalare problemi
Apri una segnalazione nella scheda **Issues** del progetto, spiegando cosa hai fatto e cosa è successo.
Allega se puoi il file **`vibes.log`** che trovi in `%LOCALAPPDATA%\com.atelmon.vibesboard`
(incolla questo percorso nella barra di Esplora file): contiene solo errori, dispositivi audio e stato dell'app.
