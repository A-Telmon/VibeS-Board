/* VibeS Board — bozza interattiva
   In questa bozza l'audio esce dalle casse (simulazione). Nell'app vera i suoni e il
   microfono (filtrato) verranno mandati al dispositivo virtuale "VibeS Board Mic". */
"use strict";

// ------------------------------------------------------------------ lingue ---
const STRINGS = { // chiave: [italiano, inglese]
  nav_home: ["Home", "Home"],
  nav_settings: ["Impostazioni", "Settings"],
  nav_quit: ["Chiudi", "Quit"],
  home_sub: ["Clicca un quadrato o usa la sua scorciatoia. Tasto destro per modificarlo.",
             "Click a tile or use its shortcut. Right-click to edit it."],
  stop_all: ["Ferma tutto", "Stop all"],
  noise_on: ["Riduzione rumore: ON", "Noise reduction: ON"],
  noise_off: ["Riduzione rumore: OFF", "Noise reduction: OFF"],
  default_input: ["Microfono predefinito di Windows", "Windows default microphone"],
  status: ["Uscita: {out} · ingresso: {mic} · {n} suoni", "Output: {out} · input: {mic} · {n} sounds"],
  status_noout: ["Nessun cavo virtuale: i suoni escono dalle casse · {n} suoni",
                 "No virtual cable: sounds play on the speakers · {n} sounds"],
  page_of: ["Pagina <b>{p}</b> di {n}", "Page <b>{p}</b> of {n}"],
  page_act: ["attivazione: {a}", "activation: {a}"],
  prev: ["Pagina precedente", "Previous page"], next: ["Pagina successiva", "Next page"],
  settings_sub: ["Personalizza aspetto, audio e soundboard.", "Customize appearance, audio and soundboard."],
  appearance: ["Aspetto", "Appearance"],
  appearance_sub: ["Auto segue la modalità chiara/scura di Windows.", "Auto follows the Windows light/dark mode."],
  theme_system: ["Auto", "Auto"], theme_light: ["Giorno", "Day"], theme_dark: ["Notte", "Night"],
  language: ["Lingua", "Language"], language_sub: ["Scegli la lingua dell'app.", "Choose the language of the app."],
  audio: ["Audio", "Audio"],
  audio_sub: ["Il microfono vero entra in VibeS Board, si mescola ai suoni ed esce dal microfono virtuale.",
              "Your real mic goes into VibeS Board, is mixed with the sounds and comes out of the virtual mic."],
  input_dev: ["Ingresso originale", "Original input"],
  input_dev_sub: ["Il microfono fisico da usare.", "The physical microphone to use."],
  detect: ["Rileva microfoni", "Detect microphones"],
  virtual_dev: ["Uscita virtuale", "Virtual output"],
  virtual_dev_sub: ["Dove VibeS Board manda microfono e suoni. «Automatica» usa VB-CABLE.",
                    "Where VibeS Board sends mic and sounds. «Automatic» uses VB-CABLE."],
  vmic: ["Microfono virtuale", "Virtual microphone"],
  vmic_sub: ["Discord, OBS e i giochi sentono questo microfono: la tua voce (con la riduzione del rumore) e i suoni insieme.",
             "Discord, OBS and games hear this microphone: your voice (with noise reduction) and the sounds together."],
  vmic_steps: ["<b>Serve VB-CABLE</b>, un cavo audio virtuale gratuito che fa da tubo: tutto il resto lo fa VibeS Board. Con <b>Installa VB-CABLE</b> l'app lo scarica dal server ufficiale di VB-Audio, ne controlla la firma e avvia la sua installazione (Windows chiede una conferma); poi lo rinomina «VibeS Board Mic» e disattiva il canale che non serve. Alla fine riavvia il PC.",
               "<b>VB-CABLE is needed</b>, a free virtual audio cable that acts as the pipe: VibeS Board does everything else. With <b>Install VB-CABLE</b> the app downloads it from VB-Audio's official server, checks its signature and starts its setup (Windows asks for confirmation); then it names it «VibeS Board Mic» and disables the channel that is not needed. Restart the PC at the end."],
  vb_credit: ["VB-CABLE è un programma di VB-Audio Software (origine www.vb-cable.com). È donationware: gratuito, ogni contributo è benvenuto.",
              "VB-CABLE is made by VB-Audio Software (origin www.vb-cable.com). VB-CABLE is a donationware, all participations are welcome."],
  vb_install: ["Installa VB-CABLE", "Install VB-CABLE"],
  vb_site: ["Sito di VB-CABLE", "VB-CABLE website"],
  t_vb_wait: ["Scarico VB-CABLE e avvio la sua installazione: conferma la richiesta di Windows…", "Downloading VB-CABLE and starting its setup: confirm the Windows prompt…"],
  t_vb_done: ["VB-CABLE installato. Riavvia il PC per usarlo.", "VB-CABLE installed. Restart the PC to use it."],
  t_vb_e1: ["Non è stato possibile scaricare VB-CABLE (connessione assente o file non verificato).", "VB-CABLE could not be downloaded (no connection or file not verified)."],
  t_vb_e2: ["Installazione di VB-CABLE annullata.", "VB-CABLE installation cancelled."],
  t_vb_e3: ["VB-CABLE non risulta installato: prova a riavviare il PC o a installarlo dal sito.", "VB-CABLE does not seem to be installed: try restarting the PC or installing it from the website."],
  t_vb_e4: ["VB-CABLE è installato, ma non è stato possibile configurarlo: usa Rinomina.", "VB-CABLE is installed, but it could not be configured: use Rename."],
  vmic_check: ["Controlla di nuovo", "Check again"],
  vmic_found: ["VB-CABLE è installato. Dagli il nome <b>«VibeS Board Mic»</b>, così su Discord e nei giochi lo riconosci subito (Windows chiede una conferma).",
               "VB-CABLE is installed. Name it <b>«VibeS Board Mic»</b> so you spot it right away in Discord and games (Windows asks for confirmation)."],
  vmic_rename: ["Rinomina", "Rename"],
  vmic_ready: ["Pronto. Su Discord, OBS o nel gioco scegli come microfono <b>«{m}»</b>.",
               "Ready. In Discord, OBS or games pick <b>«{m}»</b> as microphone."],
  vmic_restore: ["Nomi originali", "Original names"],
  t_vmic_ok: ["Fatto: ora il microfono si chiama «VibeS Board Mic».", "Done: the microphone is now called «VibeS Board Mic»."],
  t_vmic_back: ["Ripristinati i nomi di VB-CABLE.", "VB-CABLE names restored."],
  t_vmic_fail: ["Non è stato possibile rinominarlo: {e}", "Couldn't rename it: {e}"],
  out_auto: ["Automatica · {d}", "Automatic · {d}"],
  out_auto_none: ["nessun cavo trovato", "no cable found"],
  out_none: ["Nessuna (suoni solo sulle casse)", "None (sounds on speakers only)"],
  vb_missing: ["Per mandare voce e suoni su Discord serve un cavo audio virtuale gratuito: installa VB-CABLE, riavvia il PC e torna qui.",
               "To send voice and sounds to Discord you need a free virtual audio cable: install VB-CABLE, restart the PC and come back."],
  vb_get: ["Scarica VB-CABLE", "Get VB-CABLE"],
  monitor: ["Ascolta i suoni in cuffia", "Hear sounds in headphones"],
  monitor_sub: ["Oltre al microfono virtuale, riproduce i suoni anche sulle tue cuffie.",
                "Besides the virtual mic, also plays sounds on your headphones."],
  mic_vol: ["Volume microfono", "Microphone volume"],
  mic_vol_sub: ["Sopra il 100% la voce viene amplificata. Un limitatore evita che gracchi.", "Above 100% your voice is amplified. A limiter keeps it from distorting."],
  mic_level: ["Livello della voce", "Voice level"],
  mic_level_sub: ["Quello che arriva a Discord, dopo la riduzione del rumore. Mentre parli la barra deve diventare azzurra: se resta grigia alza il volume del microfono.",
                  "What reaches Discord, after noise reduction. While you talk the bar should turn blue: if it stays grey, raise the microphone volume."],
  lvl_silent: ["silenzio", "silent"], lvl_voice: ["voce", "voice"], lvl_loud: ["troppo forte", "too loud"],
  sfx_vol: ["Volume suoni", "Sounds volume"],
  noise: ["Riduzione del rumore", "Noise reduction"],
  noise_sub: ["Toglie tastiera, ventole e rumori di fondo dal microfono prima di mandarlo all'uscita virtuale.",
              "Removes keyboard, fans and background noise from the mic before sending it to the virtual output."],
  noise_enable: ["Attiva riduzione del rumore", "Enable noise reduction"],
  noise_enable_sub: ["Puoi attivarla anche dal pulsante nella Home.", "You can also toggle it from the Home."],
  nr_mode: ["Livello", "Level"],
  nr_mode_sub: ["«Forte» toglie il rumore di fondo e lascia la voce naturale (consigliato). «Massimo» usa un filtro più deciso e abbassa il microfono quando non parli: spariscono anche i click di tastiera e mouse tra una frase e l'altra, ma la voce può suonare meno naturale.",
                "«Strong» removes background noise and keeps your voice natural (recommended). «Maximum» uses a harsher filter and lowers the mic when you're not talking: keyboard and mouse clicks between sentences disappear too, but your voice may sound less natural."],
  nr_strong: ["Forte", "Strong"], nr_max: ["Massimo", "Maximum"],
  mon_out: ["Cuffie o casse", "Headphones or speakers"],
  mon_out_sub: ["Dove senti i suoni. Mai il cavo virtuale, altrimenti non li sentiresti.",
                "Where you hear the sounds. Never the virtual cable, or you wouldn't hear them."],
  mon_auto: ["Automatica · {d}", "Automatic · {d}"],
  win_default_virtual: ["<b>Attenzione:</b> l'uscita predefinita di Windows è <b>{d}</b>, quindi tutto l'audio del PC finisce nel cavo virtuale e tu non lo senti. Installando VB-CABLE capita spesso. Apri le impostazioni audio e scegli le tue cuffie o casse come uscita.",
                        "<b>Warning:</b> the Windows default output is <b>{d}</b>, so all PC audio goes into the virtual cable and you can't hear it. This often happens when installing VB-CABLE. Open the sound settings and pick your headphones or speakers as output."],
  win_sound: ["Impostazioni audio", "Sound settings"],
  win_fix: ["Usa {d}", "Use {d}"],
  t_win_fixed: ["Fatto: l'audio del PC ora esce da {d}.", "Done: PC audio now plays on {d}."],
  vmic_def: ["Microfono predefinito di Windows mentre l'app è aperta", "Windows default microphone while the app is open"],
  vmic_def_sub: ["Giochi e programmi che usano il microfono predefinito sentono «VibeS Board Mic». Quando chiudi l'app Windows torna al microfono predefinito che usavi prima.",
                 "Games and apps using the default microphone hear «VibeS Board Mic». When you close the app Windows goes back to the default microphone you used before."],
  excl: ["Tieni la tua voce fuori dalle stream", "Keep your voice out of streams"],
  excl_sub: ["VibeS Board usa il cavo in modalità esclusiva: voce e suoni arrivano su Discord, ma se condividi lo schermo non finiscono anche nell'audio della stream. Nessun altro programma potrà usare «CABLE Input».",
             "VibeS Board uses the cable in exclusive mode: voice and sounds reach Discord, but when you share your screen they don't also end up in the stream audio. No other program can use «CABLE Input»."],
  excl_on: ["Attiva ({f}).", "On ({f})."],
  excl_fail: ["Non disponibile, si usa l'uscita normale: {e}. Controlla in Windows › Audio › CABLE Input › Proprietà › Avanzate che «Consenti alle applicazioni di assumere il controllo esclusivo» sia attivo.",
              "Not available, the normal output is used: {e}. In Windows › Sound › CABLE Input › Properties › Advanced, check that «Allow applications to take exclusive control» is on."],
  t_vmic_def_fail: ["Non è stato possibile cambiare il microfono predefinito: {e}", "Couldn't change the default microphone: {e}"],
  t_nr_fallback: ["Filtro avanzato non disponibile: uso la riduzione del rumore di base.", "Advanced filter unavailable: using basic noise reduction."],
  noise_level: ["Intensità", "Strength"],
  noise_level_sub: ["Più alta = più silenzio, ma la voce può risultare meno naturale.",
                    "Higher = more silence, but the voice may sound less natural."],
  board: ["Soundboard", "Soundboard"],
  board_sub: ["Come sono disposti i quadrati in ogni pagina. Una nuova pagina compare quando l'ultima è piena.",
              "How tiles are arranged on each page. A new page appears when the last one is full."],
  shortcuts: ["Scorciatoie", "Shortcuts"],
  shortcuts_sub: ["Tutte le pagine sono sempre attive. La scorciatoia di ogni suono si cambia dalla sua finestra di modifica.",
                  "All pages are always active. Each sound's shortcut is changed from its edit window."],
  mode_unique: ["Una combinazione per suono", "One combination per sound"],
  mode_unique_sub: ["Predefinite solo nella pagina 1: Ctrl sx + tastierino. Nelle altre pagine le assegni tu.",
                    "Defaults on page 1 only: Left Ctrl + numpad. On other pages you assign them."],
  mode_page: ["Tasto di attivazione per pagina", "Activation key per page"],
  mode_page_sub: ["Ogni pagina ha il suo tasto: tienilo premuto + il tasto del suono (predefinito: tastierino).",
                  "Each page has its own key: hold it + the sound's key (default: numpad)."],
  page_n: ["Pagina {p}", "Page {p}"],
  page_n_sub: ["{n} suoni", "{n} sounds"],
  hk_reset_all: ["Ripristina le scorciatoie predefinite", "Reset shortcuts to default"],
  hk_reset_all_sub: ["Rimette quelle iniziali su tutti i suoni.", "Restores the initial ones on every sound."],
  t_hk_reset: ["Scorciatoie ripristinate", "Shortcuts restored"],
  startup: ["Avvio", "Startup"],
  startup_sub: ["Pensata per partire con Windows senza dare fastidio.", "Made to start with Windows without getting in the way."],
  autostart: ["Avvia con Windows", "Start with Windows"],
  autostart_sub: ["Si apre in automatico all'accesso.", "Opens automatically when you sign in."],
  minimized: ["Avvia ridotta nell'area di notifica", "Start minimized to tray"],
  minimized_sub: ["Resta attiva vicino all'orologio; doppio clic per aprire la finestra.",
                  "Stays active near the clock; double-click to open the window."],
  info: ["Informazioni", "About"],
  info_sub: ["Dove sono i tuoi file.", "Where your files are."],
  info1: ["I suoni sono salvati in: {p}", "Sounds are saved in: {p}"],
  open_folder: ["Apri la cartella in Esplora file", "Open the folder in File Explorer"],
  info2: ["Formati accettati: MP3, WAV, OGG, FLAC, M4A/AAC, OPUS, oppure un link YouTube.",
          "Accepted formats: MP3, WAV, OGG, FLAC, M4A/AAC, OPUS, or a YouTube link."],
  info3: ["Ogni file viene convertito in WAV 48 kHz: parte all'istante e ha la stessa qualità di Discord.",
          "Each file is converted to 48 kHz WAV: instant playback, same quality as Discord."],
  info4: ["Banco di prova nel browser: le scorciatoie funzionano solo con la finestra in primo piano e il download da YouTube è simulato.",
          "Browser testbench: shortcuts only work while the window is focused and the YouTube download is simulated."],
  info4_app: ["Le scorciatoie funzionano ovunque, anche a finestra chiusa: la X riduce VibeS Board nell'area di notifica. Per chiuderla usa il tasto in basso a sinistra.",
              "Shortcuts work everywhere, even with the window closed: the X minimizes VibeS Board to the tray. To quit use the button at the bottom left."],
  info1_web: ["Nel banco di prova i suoni restano nel database di questo browser.", "In the testbench sounds stay in this browser's database."],
  add_title: ["Aggiungi suono", "Add sound"],
  add_sub: ["Da un file sul PC o da un video YouTube.", "From a file on your PC or a YouTube video."],
  add_drop: ["Trascina qui un file audio", "Drop an audio file here"],
  add_drop_sub: ["oppure clicca per sceglierlo · MP3, WAV, OGG, FLAC, M4A, OPUS",
                 "or click to choose it · MP3, WAV, OGG, FLAC, M4A, OPUS"],
  add_or: ["oppure", "or"],
  yt_label: ["Da un video YouTube", "From a YouTube video"],
  yt_btn: ["Scarica audio", "Download audio"],
  yt_bad: ["Questo non sembra un link YouTube valido.", "This doesn't look like a valid YouTube link."],
  yt_dl: ["Download dell'audio…", "Downloading audio…"],
  yt_conv: ["Conversione in WAV…", "Converting to WAV…"],
  yt_tool: ["Preparazione del downloader (solo la prima volta)…", "Setting up the downloader (first time only)…"],
  yt_fail: ["Download non riuscito: {e}", "Download failed: {e}"],
  yt_note: ["Bozza: il download è simulato e crea un suono di esempio. Nell'app vera l'audio verrà scaricato davvero.",
            "Draft: the download is simulated and creates a sample sound. The real app will actually download the audio."],
  ed_new: ["Nuovo suono", "New sound"], ed_edit: ["Modifica suono", "Edit sound"],
  ed_start: ["Inizio", "Start"], ed_end: ["Fine", "End"], ed_len: ["Durata", "Length"], ed_orig: ["Originale", "Original"],
  ed_play: ["Ascolta", "Play"], ed_stop: ["Ferma", "Stop"],
  ed_cursor: ["Testina", "Playhead"], ed_region: ["Selezione", "Selection"], ed_scroll: ["Scorri", "Scroll"],
  ed_zoom_in: ["Ingrandisci (rotellina)", "Zoom in (mouse wheel)"], ed_zoom_out: ["Riduci", "Zoom out"], ed_zoom_fit: ["Adatta", "Fit"],
  ed_cut: ["Taglia", "Cut"], ed_undo: ["Annulla", "Undo"],
  ed_sel: ["Parte selezionata:", "Selection:"], ed_sel_none: ["trascina sulla forma d'onda per selezionare una parte", "drag on the waveform to select a part"],
  ed_selvol: ["Volume", "Volume"], ed_apply: ["Applica", "Apply"],
  ed_loop: ["Ripeti questa parte", "Loop this part"], ed_unloop: ["Togli ripetizione", "Remove loop"],
  ed_loop_tip: ["Quando l'opzione «Ripeti» del suono è attiva: suona dall'inizio, poi ripete solo questa parte.",
                "When the sound's «Loop» option is on: plays from the start, then repeats only this part."],
  fxg_time: ["Tempo e tono", "Time and pitch"], fxg_color: ["Effetti", "Effects"], fxg_space: ["Eco e riverbero", "Echo and reverb"],
  fx_pitch: ["Tono (semitoni)", "Pitch (semitones)"], fx_pad: ["Silenzio all'inizio", "Silence at start"],
  fx_bass: ["Bassi", "Bass boost"], fx_drive: ["Distorsione", "Distortion"], fx_radio: ["Radio / telefono", "Radio / phone"],
  fx_echoMix: ["Eco", "Echo"], fx_echoTime: ["Ritardo eco", "Echo delay"], fx_echoFb: ["Ripetizioni eco", "Echo repeats"],
  fx_revMix: ["Riverbero", "Reverb"], fx_revTime: ["Durata riverbero", "Reverb length"],
  fx_reverse: ["Al contrario", "Reverse"], fx_normalize: ["Normalizza volume", "Normalize volume"],
  fx_normalize_tip: ["Porta il punto più forte al massimo senza distorcere: tutti i suoni normalizzati hanno un volume simile.",
                     "Brings the loudest point to the maximum without clipping: normalized sounds have a similar volume."],
  ed_restored: ["Sezione ripristinata", "Section restored"], ed_cut_all: ["Non puoi tagliare tutto il suono", "You can't cut the whole sound"],
  fx_fadeIn: ["Dissolvenza in entrata", "Fade in"], fx_fadeOut: ["Dissolvenza in uscita", "Fade out"], fx_speed: ["Velocità (cambia anche il tono)", "Speed (also changes pitch)"],
  ed_reset: ["Ripristina", "Reset"], ed_silence: ["Taglia silenzi", "Trim silence"],
  ed_name: ["Nome", "Name"], ed_icon: ["Icona", "Icon"],
  ed_img: ["Carica immagine", "Upload image"], ed_noicon: ["Nessuna", "None"],
  ed_emoji_ph: ["oppure scrivi un'emoji", "or type an emoji"],
  ed_hint: ["Maniglie rosa/azzurra: inizio e fine. Trascina sulla forma d'onda per selezionare una parte: puoi tagliarla (Canc), cambiarne il volume o farla ripetere; clic su una parte tagliata per rimetterla. Clic o righello: sposta la testina, anche mentre suona. Rotellina: zoom · Maiusc+rotellina: scorri · Spazio: ascolta · Ctrl+Z: annulla. L'ascolto va solo nelle tue cuffie.",
            "Pink/cyan handles: start and end. Drag on the waveform to select a part: you can cut it (Delete), change its volume or loop it; click a cut part to bring it back. Click or ruler: move the playhead, even while playing. Wheel: zoom · Shift+wheel: scroll · Space: play · Ctrl+Z: undo. Preview plays only in your headphones."],
  ed_hint_easy: ["Trascina la maniglia rosa (inizio) e quella azzurra (fine) per tenere solo la parte da A a B. Clic sulla forma d'onda: sposta la testina · Spazio: ascolta. L'ascolto va solo nelle tue cuffie.",
                 "Drag the pink (start) and cyan (end) handles to keep only the part from A to B. Click the waveform: move the playhead · Space: play. Preview plays only in your headphones."],
  ed_easy: ["Facile", "Easy"], ed_adv: ["Avanzata", "Advanced"],
  ed_mode_tip: ["Modalità dell'editor: facile (solo inizio e fine) o avanzata (tagli, effetti, zoom)", "Editor mode: easy (start and end only) or advanced (cuts, effects, zoom)"],
  ed_adv_note: ["Questo suono ha anche modifiche avanzate (tagli, effetti o velocità): restano attive. Passa a «Avanzata» per vederle.",
                "This sound also has advanced edits (cuts, effects or speed): they stay on. Switch to «Advanced» to see them."],
  hk: ["Scorciatoia", "Shortcut"],
  hk_key: ["Tasto del suono", "Sound key"],
  hk_record: ["Registra", "Record"],
  hk_rec_combo: ["Premi la combinazione… (Esc per annullare)", "Press the combination… (Esc to cancel)"],
  hk_rec_key: ["Premi un tasto… (Esc per annullare)", "Press a key… (Esc to cancel)"],
  hk_default: ["Predefinita", "Default"], hk_none: ["Nessuna", "None"],
  hk_is_default: ["predefinita", "default"],
  hk_conflict: ["Già usata da «{n}»: partiranno insieme.", "Already used by «{n}»: they'll play together."],
  hk_page_note: ["Pagina {p}: tieni premuto {a} + questo tasto.", "Page {p}: hold {a} + this key."],
  hk_no_act: ["La pagina {p} non ha un tasto di attivazione: impostalo in Impostazioni › Scorciatoie.",
              "Page {p} has no activation key: set it in Settings › Shortcuts."],
  act_none: ["Nessun tasto", "No key"],
  cancel: ["Annulla", "Cancel"], save: ["Salva", "Save"],
  m_play: ["Riproduci", "Play"], m_edit: ["Modifica", "Edit"], m_remove: ["Rimuovi", "Remove"],
  t_saved: ["Suono salvato", "Sound saved"], t_removed: ["Suono rimosso", "Sound removed"],
  t_bad: ["Formato non supportato o file danneggiato.", "Unsupported format or damaged file."],
  t_quit: ["Nell'app vera qui si chiude il programma (o si riduce nell'area di notifica).",
           "In the real app this quits (or minimizes to tray)."],
  t_mic: ["Permesso al microfono negato.", "Microphone permission denied."],
  t_mic_busy: ["Il microfono non si apre: Windows non lo rende disponibile (scollegalo e ricollegalo, o prova con Impostazioni › Suono › Prova microfono).", "The microphone won't open: Windows isn't making it available (unplug and replug it, or try Settings › Sound › Test microphone)."],
  confirm_remove: ["Rimuovere «{n}»?", "Remove «{n}»?"],
  // tasto di attivazione sopra la griglia
  act_bar: ["Tasto di attivazione · pagina {p}", "Activation key · page {p}"],
  act_bar_hint: ["Tienilo premuto + il tasto del suono", "Hold it + the sound's key"],
  act_todo: ["Da assegnare", "Not set"],
  act_todo_hint: ["Registra un tasto per usare le scorciatoie di questa pagina", "Record a key to use this page's shortcuts"],
  act_home_note: ["Il tasto di ogni pagina si imposta sopra i quadrati, nella Home.",
                  "Each page's key is set above the tiles, on the Home."],
  voice_muted: ["Voce silenziata", "Voice muted"],
  // volume e riproduzione
  ed_volume: ["Volume del suono", "Sound volume"],
  ed_repro: ["Modalità di riproduzione", "Playback mode"],
  ed_opts: ["Opzioni di riproduzione", "Playback options"],
  mode_restart: ["Riavvia", "Restart"], mode_restart_sub: ["Premendolo di nuovo ricomincia da capo.", "Pressing it again starts over."],
  mode_pause: ["Pausa", "Pause"], mode_pause_sub: ["Premendolo di nuovo va in pausa, poi riprende da lì.", "Pressing it again pauses, then resumes from there."],
  mode_stop: ["Stop", "Stop"], mode_stop_sub: ["Premendolo di nuovo si ferma (predefinita).", "Pressing it again stops it (default)."],
  mode_overlap: ["Sovrapponi", "Overlap"], mode_overlap_sub: ["Ogni pressione aggiunge una copia sopra l'altra.", "Each press layers a new copy on top."],
  opt_stopOthers: ["Ferma gli altri suoni", "Stop other sounds"],
  opt_muteOthers: ["Silenzia gli altri suoni finché suona", "Mute other sounds while it plays"],
  opt_muteVoice: ["Silenzia la mia voce finché suona", "Mute my voice while it plays"],
  opt_loop: ["Ripeti in loop", "Loop"],
  // emoji e immagini
  ed_emoji_btn: ["Emoji", "Emoji"],
  ed_search_btn: ["Cerca GIF / immagini", "Search GIFs / images"],
  emo_cats: [["Faccine", "Persone", "Animali", "Cibo", "Attività", "Viaggi", "Oggetti", "Simboli"],
             ["Smileys", "People", "Animals", "Food", "Activities", "Travel", "Objects", "Symbols"]],
  srch_title: ["Cerca un'immagine", "Search an image"],
  srch_sub: ["Scegli una GIF o uno sticker per il quadrato.", "Pick a GIF or sticker for the tile."],
  srch_ph: ["Cerca…", "Search…"],
  srch_gif: ["GIF", "GIFs"], srch_sticker: ["Sticker", "Stickers"],
  srch_empty: ["Nessun risultato.", "No results."],
  srch_demo: ["Risultati di esempio: manca la chiave KLIPY (file config.local.js).",
              "Sample results: the KLIPY key is missing (config.local.js file)."],
  srch_err: ["KLIPY non risponde. Controlla la connessione e riprova.", "KLIPY is not responding. Check your connection and try again."],
  srch_loading: ["Ricerca…", "Searching…"],
  // pannello laterale e spostamento
  sp_title: ["Impostazioni suono", "Sound settings"],
  sp_close: ["Chiudi pannello", "Close panel"],
  sp_trim: ["Taglia audio", "Trim audio"],
  sp_pos: ["Pagina {p} · posizione {n}", "Page {p} · slot {n}"],
  sp_autosave: ["Le modifiche si salvano da sole.", "Changes are saved automatically."],
  m_move: ["Sposta", "Move"], m_dup: ["Duplica", "Duplicate"], t_dup: ["Suono duplicato", "Sound duplicated"], dup_suffix: ["copia", "copy"],
  build: ["Versione {v} · build del {d}", "Version {v} · built {d}"],
  upd: ["Aggiornamenti", "Updates"],
  upd_sub: ["Nuove versioni stabili di VibeS Board, prese dalla pagina ufficiale del progetto su GitHub.",
            "New stable versions of VibeS Board, from the project's official GitHub page."],
  upd_auto: ["Scarica gli aggiornamenti all'avvio", "Download updates at startup"],
  upd_auto_sub: ["All'apertura l'app controlla se c'è una versione nuova e la scarica in silenzio. Si installa solo quando premi «Aggiorna ora».",
                 "When it opens, the app checks for a new version and downloads it quietly. It's installed only when you press «Update now»."],
  upd_state: ["Versione", "Version"],
  upd_latest: ["Hai l'ultima versione ({v}).", "You have the latest version ({v})."],
  upd_unknown: ["Versione {v}. Premi «Cerca aggiornamenti» per controllare.", "Version {v}. Press «Check for updates» to look."],
  upd_avail: ["È disponibile la versione {v} (hai la {c}).", "Version {v} is available (you have {c})."],
  upd_ready: ["La versione {v} è pronta da installare (hai la {c}).", "Version {v} is ready to install (you have {c})."],
  upd_dl: ["Scarico la versione {v}… {p}%", "Downloading version {v}… {p}%"],
  upd_checking: ["Controllo…", "Checking…"],
  upd_err: ["Controllo non riuscito: {e}", "Check failed: {e}"],
  upd_check: ["Cerca aggiornamenti", "Check for updates"],
  upd_now: ["Aggiorna ora", "Update now"],
  upd_notes: ["Novità", "What's new"],
  elev_title: ["Le scorciatoie non arrivano a VibeS Board", "Shortcuts can't reach VibeS Board"],
  elev_text: ["«{e}» è avviato come amministratore. Finché è in primo piano, Windows non passa i tasti ai programmi normali, quindi le scorciatoie dei suoni non funzionano.\n\nRiavvia VibeS Board come amministratore (Windows chiede una conferma). Così le scorciatoie funzionano anche lì; non potrai però trascinare file da Esplora file nella finestra.",
              "«{e}» is running as administrator. While it's in front, Windows doesn't pass keys to normal programs, so sound shortcuts don't work.\n\nRestart VibeS Board as administrator (Windows asks for confirmation). Shortcuts will then work there too; you won't be able to drag files from File Explorer into the window, though."],
  elev_restart: ["Riavvia come amministratore", "Restart as administrator"],
  elev_never: ["Non chiederlo più", "Don't ask again"],
  elev_later: ["Non ora", "Not now"],
  t_upd_installing: ["Installo l'aggiornamento: VibeS Board si chiude e si riapre da sola tra qualche secondo.",
                     "Installing the update: VibeS Board closes and reopens by itself in a few seconds."],
  t_upd_fail: ["Aggiornamento non riuscito: {e}", "Update failed: {e}"],
  move_bar: ["Sposta «{n}»", "Move «{n}»"],
  move_hint: ["Clicca uno spazio tra due suoni (anche prima del primo). Puoi cambiare pagina con le frecce in basso.",
              "Click a gap between two sounds (even before the first). Use the arrows below to change page."],
  t_moved: ["Suono spostato", "Sound moved"],
  pl_none: ["Nessun suono riprodotto", "No sound played yet"],
  pl_none_sub: ["Qui comparirà l'ultimo suono usato", "The last sound you used will show here"],
  pl_last: ["Ultimo suono", "Last sound"],
  pl_goto: ["Vai alla pagina", "Go to page"],
  pl_play: ["Riproduci", "Play"], pl_pause: ["Pausa", "Pause"], pl_stop: ["Ferma", "Stop"],
};
let LANG = "it";
function T(key, vars = {}) {
  const s = (STRINGS[key] || [key, key])[LANG === "it" ? 0 : 1];
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}

// -------------------------------------------------------------- icone SVG ---
const I = {
  home: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h5v-6h4v6h5V9"/></svg>',
  settings: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  power: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 4v16M4 12h16"/></svg>',
  play: '<svg viewBox="0 0 24 24"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff3fa4"/><stop offset="1" stop-color="#22e4ff"/></linearGradient></defs><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="url(#pg)"/></svg>',
  play_s: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>',
  stop: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="3"/></svg>',
  mic: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  noise: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2M21 12h0"/></svg>',
  more: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  left: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  sun: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  auto: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
  refresh: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/></svg>',
  scissors: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/></svg>',
  image: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  upload: '<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7 9l5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
  download: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  yt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/></svg>',
  keyboard: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="2" y="6" width="20" height="12" rx="2.5"/><path d="M6 10h0M10 10h0M14 10h0M18 10h0M7 14h10"/></svg>',
  m_restart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5v6h6"/><path d="M5.5 15a7.5 7.5 0 1 0 1.3-8.3L4 9.5"/><path d="M11 9.5v5l4-2.5z" fill="currentColor"/></svg>',
  m_pause: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M2.5 6.5v11a.8.8 0 0 0 1.2.7l8.5-5.5a.8.8 0 0 0 0-1.4L3.7 5.8a.8.8 0 0 0-1.2.7z"/><rect x="14.5" y="6" width="2.8" height="12" rx="1"/><rect x="19" y="6" width="2.8" height="12" rx="1"/></svg>',
  m_stop: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M2.5 6.5v11a.8.8 0 0 0 1.2.7l8.5-5.5a.8.8 0 0 0 0-1.4L3.7 5.8a.8.8 0 0 0-1.2.7z"/><rect x="14" y="6.5" width="8" height="11" rx="2"/></svg>',
  m_overlap: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3 6.5v11a.8.8 0 0 0 1.2.7l8.5-5.5a.8.8 0 0 0 0-1.4L4.2 5.8A.8.8 0 0 0 3 6.5z" opacity=".55"/><path d="M10 6.5v11a.8.8 0 0 0 1.2.7l8.5-5.5a.8.8 0 0 0 0-1.4l-8.5-5.5a.8.8 0 0 0-1.2.7z"/></svg>',
  pause: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
  copy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/></svg>',
  move: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>',
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  sliders: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  repeat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/></svg>',
  volume: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  smile: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h0M15 9.5h0"/></svg>',
  mic_off: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 3l18 18"/><path d="M9 9v2a3 3 0 0 0 5.1 2.1M15 10V6a3 3 0 0 0-5.7-1.3"/><path d="M5 11a7 7 0 0 0 11.6 5.3M19 11a7 7 0 0 1-.5 2.6M12 18v3"/></svg>',
  logo: '<svg viewBox="0 0 40 40"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff3fa4"/><stop offset="1" stop-color="#22e4ff"/></linearGradient></defs><rect x="2" y="2" width="36" height="36" rx="10" fill="none" stroke="url(#lg)" stroke-width="3"/><path d="M10 20v0M14 15v10M18 11v18M22 16v8M26 13v14M30 19v2" stroke="url(#lg)" stroke-width="3" stroke-linecap="round"/></svg>',
};

// ------------------------------------------------------------ impostazioni ---
const LAYOUTS = ["3x3", "4x2", "4x3", "5x3"];
const DEFAULTS = { edAdvanced: false, exclusive: true,
  theme: "dark", language: "it", layout: "3x3", input: "default",
  noise: true, nrMode: "strong", monitor: true, monOut: "auto", vmicDefault: false, micVol: 100, sfxVol: 80,
  autostart: true, minimized: true, updAuto: true,
  hkMode: "page",     // "page" = tasto di attivazione per pagina (predefinita) · "unique" = una combinazione per suono
  activators: {},     // indice pagina -> codice tasto, oppure "none"

  v: 3,
};
const S = { ...DEFAULTS, ...JSON.parse(localStorage.getItem("vibes.settings") || "{}") };
if (!LAYOUTS.includes(S.layout)) S.layout = DEFAULTS.layout;
// impostazioni salvate da versioni precedenti
function migrate() {
  if ((S.v || 1) < 2) { S.hkMode = "page"; S.v = 2; } // la modalità per pagina è diventata quella predefinita
  // 1.0.1: «Forte» (RNNoise) è il nuovo livello consigliato; il vecchio «Massimo» rovinava la voce
  if (S.v < 3) { if (S.nrMode === "max") S.nrMode = "strong"; S.v = 3; }
}
migrate();
if (!["unique", "page"].includes(S.hkMode)) S.hkMode = "page";
// identificativo anonimo richiesto da Klipy (nessun dato personale)
if (!S.customerId) S.customerId = crypto.randomUUID();
LANG = S.language;
// le impostazioni vanno sia in localStorage (lettura immediata all'avvio) sia in IndexedDB con
// scrittura "strict": se l'app viene chiusa di colpo (aggiornamento, spegnimento) localStorage
// può perdere le ultime modifiche, IndexedDB no.
const save = () => {
  S.savedAt = Date.now();
  localStorage.setItem("vibes.settings", JSON.stringify(S));
  queueMicrotask(() => db.setKv("settings", { ...S }).catch(e => NATIVE.log("impostazioni non salvate:", e)));
};
// vecchie voci delle impostazioni (chiavi API inserite a mano nelle prime bozze)
if (["gifProvider", "klipyKey", "giphyKey"].some(k => k in S)) { for (const k of ["gifProvider", "klipyKey", "giphyKey"]) delete S[k]; save(); }

// -------------------------------------------------- archivio suoni (bozza) ---
// Nell'app vera: cartella %APPDATA%\VibeS Board\sounds\*.wav + sounds.json
const db = (() => {
  let p;
  const open = () => p ||= new Promise((res, rej) => {
    const r = indexedDB.open("vibes-board", 2);
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains("sounds")) r.result.createObjectStore("sounds", { keyPath: "id" });
      if (!r.result.objectStoreNames.contains("kv")) r.result.createObjectStore("kv");
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  // "strict": la scrittura è su disco quando la transazione finisce (Chromium di base la rimanda)
  const tx = async (mode, fn, store = "sounds") => {
    const d = await open();
    return new Promise((res, rej) => {
      const t = d.transaction(store, mode, mode === "readwrite" ? { durability: "strict" } : undefined);
      const out = fn(t.objectStore(store));
      t.oncomplete = () => res(out.result);
      t.onerror = () => rej(t.error);
    });
  };
  return {
    all: () => tx("readonly", s => s.getAll()),
    put: rec => tx("readwrite", s => s.put(rec)),
    del: id => tx("readwrite", s => s.delete(id)),
    getKv: k => tx("readonly", s => s.get(k), "kv"),
    setKv: (k, v) => tx("readwrite", s => s.put(v, k), "kv"),
  };
})();

let sounds = []; // ordinati per .order (si riempiono da sinistra a destra, pagina dopo pagina)
async function loadSounds() {
  sounds = (await db.all()).sort((a, b) => a.order - b.order);
  sounds.forEach((s, i) => (s.order = i));
}
async function persistOrder() {
  for (const [i, s] of sounds.entries()) { s.order = i; await db.put(s); }
}

// --------------------------------------------------------------- pagine ---
const dims = () => S.layout.split("x").map(Number); // [colonne, righe]
const perPage = () => { const [c, r] = dims(); return c * r; };
const pageOf = i => Math.floor(i / perPage());
// una pagina nuova esiste solo quando l'ultimo quadrato della precedente è pieno
const pageCount = () => Math.floor(sounds.length / perPage()) + 1;
let curPage = 0;

// ---------------------------------------------------------- scorciatoie ---
const MOD_ORDER = ["ControlLeft", "ControlRight", "AltLeft", "AltRight", "ShiftLeft", "ShiftRight", "MetaLeft", "MetaRight"];
const MODS = new Set(MOD_ORDER);
const sortMods = list => [...list].sort((a, b) => MOD_ORDER.indexOf(a) - MOD_ORDER.indexOf(b));
// tasto predefinito della posizione nella pagina: 1…9, 0, poi / * - + . (bastano per il 5×3)
const SLOT_KEYS = ["Numpad1", "Numpad2", "Numpad3", "Numpad4", "Numpad5", "Numpad6", "Numpad7", "Numpad8", "Numpad9",
  "Numpad0", "NumpadDivide", "NumpadMultiply", "NumpadSubtract", "NumpadAdd", "NumpadDecimal"];
const PAGE_MODS = [["ControlLeft"]]; // modalità "unique": solo la pagina 1 ha combinazioni predefinite
const PAGE_ACTS = ["ControlLeft"]; // modalità "page": solo la pagina 1 ha un tasto predefinito, le nuove vanno assegnate

const defaultKey = i => SLOT_KEYS[i % perPage()] || null;
// valore salvato: null = predefinita · "none" = nessuna · altrimenti la scelta dell'utente
function effCombo(raw, i) {
  if (Array.isArray(raw)) return raw;
  if (raw === "none") return null;
  const k = defaultKey(i), mods = PAGE_MODS[pageOf(i)];
  return k && mods ? [...mods, k] : null;
}
function effKey(raw, i) {
  if (raw === "none") return null;
  return typeof raw === "string" ? raw : defaultKey(i);
}
function pageAct(p) {
  const v = S.activators[p];
  if (v === "none") return null;
  return v || PAGE_ACTS[p] || null;
}
// tasti effettivi di un suono, attivazione di pagina compresa
function soundKeys(raw, i) {
  if (S.hkMode === "unique") return effCombo(raw.hotkey, i);
  const k = effKey(raw.key, i), a = pageAct(pageOf(i));
  return k && a ? [a, k] : null;
}

function keyName(code) {
  const it = LANG === "it";
  let m;
  if ((m = code.match(/^(Control|Shift|Alt|Meta)(Left|Right)$/)))
    return { Control: "Ctrl", Shift: "Shift", Alt: "Alt", Meta: "Win" }[m[1]] + (m[2] === "Left" ? (it ? " sx" : " L") : (it ? " dx" : " R"));
  if ((m = code.match(/^Numpad(\d)$/))) return "Num " + m[1];
  const np = { NumpadDivide: "Num /", NumpadMultiply: "Num *", NumpadSubtract: "Num −", NumpadAdd: "Num +",
    NumpadDecimal: "Num .", NumpadEnter: it ? "Num Invio" : "Num Enter", Space: it ? "Spazio" : "Space",
    Enter: it ? "Invio" : "Enter", Backquote: "\\", CapsLock: "Caps Lock" };
  if (np[code]) return np[code];
  if ((m = code.match(/^Key([A-Z])$/))) return m[1];
  if ((m = code.match(/^Digit(\d)$/))) return m[1];
  return code.replace(/^Arrow/, "");
}
const comboName = c => c.map(keyName).join(" + ");
const keycaps = c => c.map(k => `<span class="keycap">${esc(keyName(k))}</span>`).join('<span class="sep">+</span>');

// tasti premuti in questo momento (serve per distinguere Ctrl sinistro da destro)
const held = new Set();
let recording = null;
// suoni che corrispondono al tasto appena premuto più quelli tenuti premuti
function fireHotkey(code) {
  const others = [...held].filter(c => c !== code);
  const hit = sounds.filter((s, i) => {
    const k = soundKeys(s, i);
    if (!k || k[k.length - 1] !== code) return false;
    const need = k.slice(0, -1);
    return need.length === others.length && need.every(c => others.includes(c));
  });
  // un errore qui (es. audio non decodificabile) altrimenti sparirebbe senza traccia
  hit.forEach(s => trigger(s).catch(e => NATIVE.log("riproduzione non riuscita:", s.name, e, ac?.state)));
  return hit.length > 0;
}
// con la finestra in primo piano si ignorano i tasti mentre si scrive o con una finestra aperta
function typingHere(code) {
  if ($("#modalRoot").children.length) return true;
  const tag = document.activeElement?.tagName;
  return /INPUT|SELECT|TEXTAREA/.test(tag) && ![...held].some(c => c !== code);
}
// banco di prova (browser): solo con la finestra in primo piano
addEventListener("keydown", e => {
  if (recording || NATIVE.app) return;
  held.add(e.code);
  if (e.repeat || MODS.has(e.code) || typingHere(e.code)) return;
  if (fireHotkey(e.code)) e.preventDefault();
}, true);
addEventListener("keyup", e => { if (!NATIVE.app) held.delete(e.code); }, true);
addEventListener("blur", () => { if (!NATIVE.app) held.clear(); });
// app: tasti globali, anche con VibeS Board in secondo piano o nell'area di notifica
let keysSeen = false;
const heldVk = new Map(); // tasto → codice virtuale, per confrontarlo con quelli davvero premuti
const lastDown = new Map(); // tasto → momento dell'ultima pressione (o ripetizione)
const MOD_VK = new Map([[0xA0, "ShiftLeft"], [0xA1, "ShiftRight"], [0xA2, "ControlLeft"], [0xA3, "ControlRight"],
  [0xA4, "AltLeft"], [0xA5, "AltRight"], [0x5B, "MetaLeft"], [0x5C, "MetaRight"]]);
NATIVE.onKey((code, down, ev) => {
  if (!keysSeen) { keysSeen = true; NATIVE.log("tasti globali attivi, primo tasto:", code); }
  if (!down) { held.delete(code); heldVk.delete(code); return; }
  // un rilascio perso (es. tasto lasciato mentre era attiva una finestra da amministratore)
  // lascerebbe il tasto "premuto" per sempre e nessuna combinazione funzionerebbe più
  // (ev.held arriva solo quando Windows ha confermato anche il tasto appena premuto: se no non è affidabile)
  if (Array.isArray(ev?.held)) {
    for (const [c, vk] of heldVk) if (c !== code && !ev.held.includes(vk)) { held.delete(c); heldVk.delete(c); }
    // e al contrario: un modificatore premuto la cui pressione non è arrivata (es. mentre il gioco
    // si prendeva il controllo della tastiera) viene recuperato, così Ctrl + tasto funziona lo stesso
    for (const [vk, c] of MOD_VK) if (ev.held.includes(vk) && !held.has(c) && !(c === "ControlLeft" && ev.held.includes(0xA5))) { held.add(c); heldVk.set(c, vk); }
  }
  // tenendo premuto un tasto Windows ripete la pressione ogni ~30 ms (dopo al massimo 1 s): se dall'ultima
  // è passato di più, il rilascio è andato perso e questa è una pressione nuova, non una ripetizione
  const now = performance.now();
  const repeat = held.has(code) && now - (lastDown.get(code) ?? 0) < 1100;
  lastDown.set(code, now);
  held.add(code); heldVk.set(code, ev?.vk);
  if (repeat || recording || MODS.has(code)) return;
  if (document.hasFocus() && typingHere(code)) return;
  if (fireHotkey(code)) NATIVE.log("scorciatoia:", [...held].join("+"));
  // tasto di un suono che non ha fatto partire nulla: si annota cosa era premuto, per capire perché
  else if (sounds.some((s, i) => soundKeys(s, i)?.at(-1) === code))
    NATIVE.log("scorciatoia non riconosciuta:", { premuti: [...held], servono: sounds.map((s, i) => soundKeys(s, i)).filter(k => k?.at(-1) === code).map(k => k.join("+")) });
});

// gioco (o launcher) avviato come amministratore in primo piano: Windows non ci passa i suoi tasti
let elevAsked = false;
NATIVE.listen("vibes-elevated-fg", ({ exe }) => {
  NATIVE.log("in primo piano da amministratore:", exe, "(le scorciatoie non arrivano)");
  if (elevAsked || S.elevNever) return;
  elevAsked = true;
  const back = h(`<div class="modal-back"><div class="modal">
    <h2>${T("elev_title")}</h2>
    <p class="file" style="white-space:pre-line">${esc(T("elev_text", { e: exe }))}</p>
    <div class="modal-foot">
      <button class="btn secondary" data-a="never">${T("elev_never")}</button>
      <button class="btn secondary" data-a="later">${T("elev_later")}</button>
      <button class="btn primary" data-a="restart">${T("elev_restart")}</button>
    </div></div></div>`);
  back.addEventListener("click", async e => {
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (!a) return;
    if (a === "never") { S.elevNever = true; save(); }
    back.remove();
    if (a === "restart") {
      // come prima di un aggiornamento: si salvano le impostazioni, poi l'app si chiude e riparte
      save();
      await db.setKv("settings", { ...S }).catch(() => {});
      NATIVE.invoke("restart_as_admin").catch(() => { elevAsked = false; });
    }
  });
  // non si porta la finestra davanti al gioco: l'avviso aspetta che l'utente apra VibeS Board
  $("#modalRoot").append(back);
});

// registra una scorciatoia: "combo" = modificatori + tasto · "key" = un tasto normale · "any" = qualsiasi tasto
function recordKeys(kind) {
  return new Promise(res => {
    const set = new Set();
    const finish = v => {
      removeEventListener("keydown", down, true);
      removeEventListener("keyup", up, true);
      recording = null; if (!NATIVE.app) held.clear();
      res(v);
    };
    const down = e => {
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.repeat) return;
      if (e.code === "Escape" && !set.size) return finish(undefined);
      if (kind === "any") return finish(e.code);
      if (MODS.has(e.code)) { if (kind === "combo") set.add(e.code); return; }
      finish(kind === "combo" ? [...sortMods(set), e.code] : e.code);
    };
    const up = e => { e.preventDefault(); set.delete(e.code); };
    recording = kind;
    addEventListener("keydown", down, true);
    addEventListener("keyup", up, true);
  });
}

// ---------------------------------------------------------------- audio ---
let ac;
let sfxGain;
const buffers = new Map();   // id -> AudioBuffer
// id -> { s, gain, insts: [{ src, t0 }], dur, paused, pausedAt }
const playing = new Map();
const MODES = ["restart", "pause", "stop", "overlap"];
// Percorso dell'audio:
//   microfono (con riduzione del rumore) ─┐
//   suoni ────────────────────────────────┴─> uscita virtuale (es. "CABLE Input") ─> Discord/OBS
//   suoni ─> cuffie (se "Ascolta i suoni in cuffia")
// Senza cavo virtuale i suoni escono dall'uscita predefinita e il microfono non viene usato.
let micAn = null; // analizzatore della voce in uscita
let micGain, micSrc, micStream, monAc, monDest, monSink = null, sinkNow = "", micKey = "";
let mixBus = null; // voce + suoni: va all'uscita del contesto e, in modalità esclusiva, al cavo tramite l'app
// riduzione del rumore: GTCRN (rete neurale per la voce) + noise gate, in vendor/noise
// Riduzione del rumore: «Forte» = RNNoise (banda piena, voce naturale) · «Massimo» = GTCRN + porta morbida
let micFilter = null;
const nrLoad = {};
const nrKind = () => (S.nrMode === "max" ? "max" : "strong");
function loadNoise(kind = nrKind()) {
  nrLoad[kind] ??= (async () => {
    const lib = await import("./vendor/noise/index.js");
    if (kind === "max") {
      const wasm = await lib.loadGtcrn({ url: "vendor/noise/gtcrn.wasm" });
      await ac.audioWorklet.addModule("vendor/noise/gtcrn/workletProcessor.js");
      await ac.audioWorklet.addModule("voice-gate.js");
      return { lib, wasm };
    }
    const wasm = await lib.loadRnnoise({ url: "vendor/noise/rnnoise.wasm", simdUrl: "vendor/noise/rnnoise_simd.wasm" });
    await ac.audioWorklet.addModule("vendor/noise/rnnoise/workletProcessor.js");
    return { lib, wasm };
  })();
  nrLoad[kind].catch(() => delete nrLoad[kind]);
  return nrLoad[kind];
}
// microfono → passa-alto 80 Hz → filtro [→ porta] → micGain; restituisce i nodi da scollegare
async function buildFilter(src) {
  const kind = nrKind();
  const { lib, wasm } = await loadNoise(kind);
  // il passa-alto toglie rimbombi e vibrazioni della scrivania, che la voce non ha
  const hp = ac.createBiquadFilter();
  hp.type = "highpass"; hp.frequency.value = 80; hp.Q.value = 0.7;
  const nodes = [hp, kind === "max"
    ? new lib.GtcrnWorkletNode(ac, { wasmBinary: wasm, maxChannels: 1 })
    : new lib.RnnoiseWorkletNode(ac, { wasmBinary: wasm, maxChannels: 1 })];
  // la porta abbassa il microfono nelle pause, con aperture e chiusure dolci (voice-gate.js)
  if (kind === "max") nodes.push(new AudioWorkletNode(ac, "vibes-voice-gate"));
  let prev = src;
  for (const n of nodes) { prev.connect(n); prev = n; }
  prev.connect(micGain);
  return nodes;
}
function audio() {
  if (!ac) {
    ac = new AudioContext({ sampleRate: 48000, latencyHint: "interactive" });
    sfxGain = ac.createGain();
    micGain = ac.createGain();
    // limitatore finale: con il microfono oltre il 100% o voce + suoni insieme non si va oltre 0 dB
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -2; limiter.knee.value = 0; limiter.ratio.value = 20;
    limiter.attack.value = 0.003; limiter.release.value = 0.1;
    // il limitatore è solo sulla voce: i suoni oltre il 100% possono distorcere apposta ("earrape")
    mixBus = ac.createGain();
    sfxGain.connect(mixBus);
    micGain.connect(limiter);
    limiter.connect(mixBus);
    mixBus.connect(ac.destination);
    // livello della voce che esce (dopo filtro e volume): per l'indicatore
    micAn = ac.createAnalyser(); micAn.fftSize = 1024;
    micGain.connect(micAn);
    meterLoop();
    applyRouting();
  }
  sfxGain.gain.value = S.sfxVol / 100;
  if (ac.state === "suspended") ac.resume();
  return ac;
}
// ---- modalità esclusiva del cavo (vedi src-tauri/src/cableout.rs)
// Il mix va all'app (worklet → worker → WebSocket locale), che lo scrive in «CABLE Input» senza
// passare dal mixer di Windows: così condividendo lo schermo su Discord la voce non finisce nella stream.
let cableX = null;          // { worker, tap, format } quando è attiva
let cableXFail = "";        // perché non è disponibile (si usa l'uscita normale)
let cableXBlocked = false;  // si è interrotta da sola: non si riprova finché non cambia qualcosa
let cableXStarting = null;
async function startExclusive() {
  if (cableX) return true;
  cableXStarting ??= (async () => {
    try {
      const info = await NATIVE.invoke("cable_out_start");
      await ac.audioWorklet.addModule("cable-tap.js");
      const tap = new AudioWorkletNode(ac, "cable-tap", {
        numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 2, channelCountMode: "explicit",
      });
      const worker = new Worker("cable-worker.js");
      const ch = new MessageChannel();
      tap.port.postMessage({ port: ch.port1 }, [ch.port1]);
      worker.postMessage({ cmd: "open", url: info.url, port: ch.port2 }, [ch.port2]);
      worker.onmessage = async e => {
        if (e.data?.ev !== "closed" || cableX?.worker !== worker) return;
        const st = await NATIVE.invoke("cable_out_status").catch(() => ({}));
        cableXFail = st.failed || "connessione interrotta";
        cableXBlocked = true;
        NATIVE.log("modalità esclusiva interrotta:", cableXFail);
        stopExclusive();
        applyRouting();
      };
      mixBus.connect(tap);
      tap.connect(ac.destination); // l'uscita del worklet è muta: serve solo a tenerlo attivo
      cableX = { worker, tap, format: info.format };
      cableXFail = "";
      NATIVE.log("cavo in modalità esclusiva:", info.format);
      return true;
    } catch (e) {
      cableXFail = String(e?.message || e);
      NATIVE.log("modalità esclusiva non disponibile:", cableXFail);
      NATIVE.invoke("cable_out_stop").catch(() => {});
      return false;
    }
  })();
  try { return await cableXStarting; } finally { cableXStarting = null; }
}
function stopExclusive() {
  if (!cableX) return;
  const { worker, tap } = cableX;
  cableX = null;
  try { mixBus.disconnect(tap); } catch { /* già scollegato */ }
  try { tap.disconnect(); } catch { /* già scollegato */ }
  worker.postMessage({ cmd: "close" });
  setTimeout(() => worker.terminate(), 500);
  NATIVE.invoke("cable_out_stop").catch(() => {});
}
async function setSink(sink) {
  const key = typeof sink === "string" ? sink : "none";
  if (key === sinkNow || !ac.setSinkId) return true;
  try { await ac.setSinkId(sink); sinkNow = key; return true; }
  catch (e) { console.warn("uscita audio", e); NATIVE.log("uscita audio non impostata:", String(e)); return false; }
}

// voce + suoni vanno all'uscita del contesto (il cavo) solo senza modalità esclusiva
let mixOut = true;
function mixToOutput(on) {
  if (on === mixOut) return;
  mixOut = on;
  if (on) mixBus.connect(ac.destination);
  else try { mixBus.disconnect(ac.destination); } catch { /* già scollegato */ }
}
let monDirect = null; // in modalità esclusiva le cuffie sono l'uscita del contesto stesso

async function applyRouting() {
  if (!ac) return;
  const v = virtualOut();
  const mo = monitorOut();
  const wantMon = !!v && S.monitor;
  const wantX = !!v && NATIVE.app && S.exclusive && !cableXBlocked && !/Voicemeeter/i.test(v.label);
  if (wantX) {
    // In modalità esclusiva il contesto suona nelle cuffie (solo i suoni da ascoltare, o silenzio):
    // così il ritmo dell'audio lo dà un dispositivo vero, anche con un gioco a schermo intero.
    // Senza cuffie né casse vere si usa un'uscita "muta".
    const xSink = mo && !(mo.id === "" && isVirtualOut(mo.label || "")) ? mo.id : { type: "none" };
    if (!cableX) {
      mixToOutput(false); // prima la voce smette di andare all'uscita, poi l'uscita diventa le cuffie
      if (!(await setSink(xSink)) || !(await startExclusive())) { await setSink(v.id); mixToOutput(true); }
    } else await setSink(xSink);
  } else {
    stopExclusive();
    if (monDirect) { try { sfxGain.disconnect(monDirect); } catch { /* già scollegato */ } monDirect.disconnect(); monDirect = null; }
    await setSink(v ? v.id : "");
    mixToOutput(true);
  }
  if (ac.state === "suspended") ac.resume();
  const direct = wantMon && !!cableX;
  if (direct && !monDirect) {
    monDirect = ac.createGain();
    sfxGain.connect(monDirect);
    monDirect.connect(ac.destination);
  } else if (!direct && monDirect) {
    try { sfxGain.disconnect(monDirect); } catch { /* già scollegato */ }
    monDirect.disconnect(); monDirect = null;
  }
  if (wantMon && !direct && !monAc) {
    monAc = new AudioContext({ sampleRate: 48000, latencyHint: "interactive" });
    monDest = ac.createMediaStreamDestination();
    sfxGain.connect(monDest);
    monAc.createMediaStreamSource(monDest.stream).connect(monAc.destination);
    monSink = null;
  } else if ((!wantMon || direct) && monAc) {
    try { sfxGain.disconnect(monDest); } catch { /* già scollegato */ }
    monAc.close(); monAc = monDest = null;
  }
  if (monAc && mo && mo.id !== monSink && monAc.setSinkId) {
    try { await monAc.setSinkId(mo.id); monSink = mo.id; } catch (e) { NATIVE.log("uscita cuffie non impostata:", e); }
  }
  if (monAc?.state === "suspended") monAc.resume();
  await startMic(!!v);
  NATIVE.log("audio:", { uscita: v ? v.label : "predefinita (nessun cavo)", cuffie: wantMon ? mo.label + (direct ? " (stesso contesto)" : "") : false,
    predefinita_windows: winDefaultOut, mic: !!micStream, rumore: S.noise ? (micFilter ? S.nrMode : "base") : false, stato: ac.state,
    esclusiva: cableX ? cableX.format : (S.exclusive ? cableXFail || false : "spenta") });
  renderHeader();
}
async function startMic(on) {
  const dev = micDeviceId();
  const key = on ? `${dev}|${S.noise}|${S.nrMode}` : "";
  if (key === micKey) return applyGains();
  micKey = key;
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop()); micSrc?.disconnect();
    micFilter?.forEach(n => { n.disconnect(); n.destroy?.(); });
    micStream = micSrc = micFilter = null;
  }
  if (on) {
    let advanced = S.noise;
    if (advanced) try { await loadNoise(); } catch (e) { advanced = false; NATIVE.log("filtro antirumore non caricato:", e); toast(T("t_nr_fallback")); }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: {
        deviceId: dev ? { exact: dev } : undefined, channelCount: 1,
        // col filtro avanzato quello del browser si spegne (due filtri insieme rovinano la voce)
        noiseSuppression: S.noise && !advanced, echoCancellation: false, autoGainControl: false } });
      micSrc = ac.createMediaStreamSource(micStream);
      if (advanced) micFilter = await buildFilter(micSrc);
      else micSrc.connect(micGain);
    } catch (e) { micKey = ""; NATIVE.log("microfono non disponibile:", e, e?.constraint || ""); micErr(e); }
  }
  applyGains();
}
// indicatore del livello della voce: barra nelle impostazioni e luce sul pulsante del microfono
const LVL_ON = -50, LVL_LOUD = -6; // dB: sopra -50 la voce passa, sopra -6 è troppo forte
let meterBuf = null, meterPeak = -100, meterPeakT = 0;
function voiceDb() {
  if (!micAn || !micStream) return -100;
  meterBuf ||= new Float32Array(micAn.fftSize);
  micAn.getFloatTimeDomainData(meterBuf);
  let sum = 0;
  for (const x of meterBuf) sum += x * x;
  return Math.max(-100, 10 * Math.log10(sum / meterBuf.length || 1e-10));
}
function meterLoop() {
  const db = voiceDb(), now = performance.now();
  if (db > meterPeak || now - meterPeakT > 1200) { meterPeak = db; meterPeakT = now; }
  const pct = d => Math.min(100, Math.max(0, (d + 60) / 60 * 100));
  const state = db > LVL_LOUD ? "loud" : db > LVL_ON ? "voice" : "silent";
  const m = document.getElementById("micMeter");
  if (m) {
    m.style.setProperty("--lvl", pct(db) + "%");
    m.style.setProperty("--peak", pct(meterPeak) + "%");
    m.dataset.state = state;
    const t = document.getElementById("micDb");
    if (t) t.textContent = T("lvl_" + state);
  }
  const chip = document.getElementById("chipMic");
  if (chip) { chip.classList.toggle("live", state !== "silent"); chip.style.setProperty("--lvl", pct(db) + "%"); }
  requestAnimationFrame(meterLoop);
}
async function bufferFor(s) {
  if (!buffers.has(s.id)) buffers.set(s.id, await audio().decodeAudioData(await s.blob.arrayBuffer()));
  return buffers.get(s.id);
}
// clic o scorciatoia: cosa succede dipende dalla modalità del suono
async function trigger(s) {
  const p = playing.get(s.id);
  if (p) {
    if (p.paused) return startInstance(s, p.pausedAt);
    const mode = s.mode || "stop";
    if (mode === "stop") return stopSound(s.id);
    if (mode === "pause") return pauseSound(s.id);
    if (mode === "restart") stopSound(s.id, true);
  }
  return startInstance(s, 0);
}
async function startInstance(s, offset) {
  audio();
  const buf = buffers.get(s.id) || await bufferFor(s);
  if (s.opts?.stopOthers) [...playing.keys()].filter(id => id !== s.id).forEach(id => stopSound(id, true));
  let p = playing.get(s.id);
  if (!p) {
    const gain = ac.createGain();
    gain.connect(sfxGain);
    p = { s, gain, insts: [], dur: buf.duration, paused: false, pausedAt: 0 };
    playing.set(s.id, p);
  }
  p.s = s; p.paused = false;
  if (S.lastId !== s.id) { S.lastId = s.id; save(); }
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = !!s.opts?.loop;
  if (src.loop && s.loopPts) { src.loopStart = s.loopPts[0]; src.loopEnd = s.loopPts[1]; }
  src.connect(p.gain);
  const inst = { src, t0: ac.currentTime - offset };
  src.onended = () => {
    p.insts = p.insts.filter(i => i !== inst);
    if (!p.insts.length && !p.paused) stopSound(s.id);
  };
  src.start(0, offset);
  p.insts.push(inst);
  afterChange();
  tick();
}
function pauseSound(id) {
  const p = playing.get(id);
  if (!p) return;
  const last = p.insts[p.insts.length - 1];
  p.pausedAt = last ? (ac.currentTime - last.t0) % p.dur : 0;
  p.paused = true;
  p.insts.forEach(i => { i.src.onended = null; try { i.src.stop(); } catch { /* fermo */ } });
  p.insts = [];
  afterChange();
}
function stopSound(id, quiet = false) {
  const p = playing.get(id);
  if (!p) return;
  playing.delete(id);
  p.insts.forEach(i => { i.src.onended = null; try { i.src.stop(); } catch { /* già fermo */ } });
  p.gain.disconnect();
  if (!quiet) afterChange();
}
function stopAll() { [...playing.keys()].forEach(id => stopSound(id, true)); afterChange(); }

// volume del suono + "silenzia gli altri suoni" + "silenzia la mia voce"
const active = () => [...playing.values()].filter(p => !p.paused);
function applyGains() {
  if (micGain) micGain.gain.value = voiceMuted() ? 0 : S.micVol / 100;
  const duck = active().some(p => p.s.opts?.muteOthers);
  for (const p of playing.values()) {
    const vol = (p.s.volume ?? 100) / 100;
    p.gain.gain.value = duck && !p.s.opts?.muteOthers ? 0 : vol;
  }
}
const voiceMuted = () => active().some(p => p.s.opts?.muteVoice);
function afterChange() { applyGains(); renderBoard(); renderHeader(); }

function tick() {
  if (!active().length) return;
  for (const [id, p] of playing) {
    const el = document.querySelector(`.tile[data-id="${id}"] .prog`);
    const last = p.insts[p.insts.length - 1];
    if (!el || !last) continue;
    const t = ac.currentTime - last.t0;
    const lp = p.s.opts?.loop && p.s.loopPts;
    const pos = !p.s.opts?.loop ? t : lp ? (t > lp[1] ? lp[0] + (t - lp[0]) % (lp[1] - lp[0]) : t) : t % p.dur;
    el.style.width = Math.min(100, (pos / p.dur) * 100) + "%";
  }
  requestAnimationFrame(tick);
}

// ------------------------------------------------------------ microfoni ---
let mics = [], outs = [];
async function listMics(askPermission = false) {
  // il permesso serve solo per avere i nomi dei dispositivi: se il microfono non si apre
  // (occupato, driver bloccato) l'elenco si fa lo stesso
  if (askPermission) {
    try { (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach(t => t.stop()); }
    catch (e) { NATIVE.log("prova microfono non riuscita:", e); micErr(e); }
  }
  try {
    const devs = await navigator.mediaDevices.enumerateDevices();
    const real = d => d.deviceId !== "default" && d.deviceId !== "communications";
    mics = devs.filter(d => d.kind === "audioinput" && real(d) && !VIRTUAL_IN_RE.test(d.label))
      .map((d, i) => ({ id: d.deviceId, label: d.label || `Microfono ${i + 1}` }));
    winDefaultOut = devs.find(d => d.kind === "audiooutput" && d.deviceId === "default")?.label.replace(/^[^-]*-\s*/, "") || "";
    winDefaultIn = devs.find(d => d.kind === "audioinput" && d.deviceId === "default")?.label.replace(/^[^-]*-\s*/, "") || "";
    outs = devs.filter(d => d.kind === "audiooutput" && real(d))
      .map((d, i) => ({ id: d.deviceId, label: d.label || `Uscita ${i + 1}` }));
    NATIVE.log("dispositivi:", { microfoni: mics.map(m => m.label), uscite: outs.map(o => o.label) });
  } catch (e) {
    NATIVE.log("elenco dispositivi non riuscito:", e);
  }
}
// un solo avviso per tipo di errore, con la causa vera
let micErrShown = "";
function micErr(e) {
  const k = e?.name === "NotAllowedError" || e?.name === "SecurityError" ? "t_mic" : "t_mic_busy";
  if (micErrShown === k) return;
  micErrShown = k;
  toast(T(k));
}
// cavo virtuale: VB-CABLE ("CABLE Input") o Voicemeeter, scelto in automatico se non indicato
const VIRTUAL_RE = /CABLE Input|CABLE In 16|Voicemeeter (Input|AUX Input|VAIO3 Input)|VB-Audio Virtual/i;
let winDefaultOut = ""; // uscita predefinita di Windows (nome)
let realMicName = "";   // microfono vero predefinito (dall'app), quando il predefinito di Windows è quello virtuale
// microfono da ascoltare: mai quello virtuale, altrimenti VibeS Board ascolterebbe sé stessa
// nome senza la sigla USB finale "(31b2:0011)", che a volte cambia
const devBase = l => l.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*$/i, "").trim();
let micMissingLogged = false;
function micDeviceId() {
  if (S.input !== "default") {
    if (!mics.length) return S.input;
    const same = mics.find(m => m.id === S.input);
    if (same) {
      if (S.inputLabel !== same.label) { S.inputLabel = same.label; save(); } // per ritrovarlo se il codice cambia
      return S.input;
    }
    // il codice del microfono cambia se Windows lo reinstalla (es. attaccato a un'altra porta USB):
    // lo si ritrova dal nome; se non c'è più si usa il predefinito, mai un codice che non esiste
    // (chiederlo farebbe fallire l'apertura e a Discord non arriverebbe la voce)
    const m = S.inputLabel && mics.find(m => devBase(m.label) === devBase(S.inputLabel));
    if (m) {
      S.input = m.id; S.inputLabel = m.label; save();
      NATIVE.log("microfono ritrovato dal nome:", m.label);
      return m.id;
    }
    if (!micMissingLogged) { micMissingLogged = true; NATIVE.log("microfono scelto non trovato, uso il predefinito:", S.inputLabel || "(nome non salvato)"); }
  }
  if (realMicName) { const m = mics.find(m => m.label.startsWith(realMicName)); if (m) return m.id; }
  return winDefaultIn && VIRTUAL_IN_RE.test(winDefaultIn) ? mics[0]?.id || "" : "";
}
let winDefaultIn = "";
// microfono virtuale come predefinito di Windows finché l'app è aperta (alla chiusura ci pensa l'app)
async function syncVmicDefault() {
  if (!NATIVE.app || !cable?.installed) return;
  try {
    realMicName = await NATIVE.invoke("vmic_default", { on: !!S.vmicDefault });
    NATIVE.log("microfono predefinito:", { virtuale: !!S.vmicDefault, vero: realMicName });
  } catch (e) { NATIVE.log("microfono predefinito non cambiato:", String(e)); toast(T("t_vmic_def_fail", { e: String(e) })); }
}
// ingressi virtuali: non sono microfoni veri (sceglierli farebbe rientrare l'audio in sé stesso)
const VIRTUAL_IN_RE = /VB-Audio Virtual|CABLE Output|VibeS Board Mic|Voicemeeter Out/i;
// stato di VB-CABLE letto da Windows (solo nell'app): { installed, mic, out, renamed }
let cable = null;
async function checkCable() {
  if (!NATIVE.app) return;
  try { cable = await NATIVE.invoke("cable_status"); NATIVE.log("vb-cable:", cable); }
  catch (e) { NATIVE.log("vb-cable non letto:", e); }
}
let cableBusy = false;
async function installCable() {
  if (cableBusy) return;
  cableBusy = true; renderSettings();
  toast(T("t_vb_wait"));
  let code = 3;
  try { code = await NATIVE.invoke("cable_install", { autoconfig: true }); }
  catch (e) { NATIVE.log("vb-cable installazione:", String(e)); }
  NATIVE.log("vb-cable installazione, codice:", code);
  toast(T(code === 0 ? "t_vb_done" : "t_vb_e" + (code >= 1 && code <= 4 ? code : 3)));
  cableBusy = false;
  await Promise.all([listMics(false), checkCable()]);
  renderSettings(); renderHeader(); applyRouting();
}
async function renameCable(restore) {
  try {
    cable = await NATIVE.invoke("cable_rename", { restore });
    NATIVE.log("vb-cable rinominato:", cable);
    toast(T(restore ? "t_vmic_back" : "t_vmic_ok"));
  } catch (e) {
    NATIVE.log("vb-cable rinomina non riuscita:", String(e));
    toast(T("t_vmic_fail", { e: String(e) }));
  }
  await listMics(false);
  renderSettings(); renderHeader(); applyRouting();
}
function virtualOut() {
  if (S.output === "none") return null;
  if (S.output && S.output !== "auto") return outs.find(o => o.id === S.output) || null;
  const v = outs.filter(o => VIRTUAL_RE.test(o.label) && !/16\s*ch/i.test(o.label));
  return v.find(o => /^(CABLE Input|VibeS Board Interno)\b/i.test(o.label)) || v[0] || null;
}
// uscita per l'ascolto: quella scelta, altrimenti la predefinita di Windows se è vera, altrimenti la prima vera
const isVirtualOut = l => VIRTUAL_RE.test(l) || /VibeS Board Interno/i.test(l);
function monitorOut() {
  if (S.monOut && S.monOut !== "auto") { const o = outs.find(o => o.id === S.monOut); if (o) return o; }
  if (winDefaultOut && !isVirtualOut(winDefaultOut)) return { id: "", label: winDefaultOut };
  return outs.find(o => !isVirtualOut(o.label)) || { id: "", label: winDefaultOut };
}
const shortDev = l => l.replace(/\s*\(.*\)\s*$/, "");
function statusText() {
  const v = virtualOut();
  const name = cable?.installed && /VB-Audio Virtual/i.test(v?.label || "") ? cable.mic : v && shortDev(v.label);
  return v ? T("status", { out: name, mic: micLabel(), n: sounds.length }) : T("status_noout", { n: sounds.length });
}
navigator.mediaDevices?.addEventListener?.("devicechange", async () => {
  await Promise.all([listMics(false), checkCable()]);
  renderSettings();
  applyRouting();
});
const micLabel = () => S.input === "default" ? T("default_input")
  : (mics.find(m => m.id === S.input)?.label || T("default_input"));

// --------------------------------------------------------------- utility ---
const $ = s => document.querySelector(s);
const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, "0")}`;
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2600);
}

// ---------------------------------------------------------------- tema ---
const mq = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const t = S.theme === "system" ? (mq.matches ? "dark" : "light") : S.theme;
  document.documentElement.dataset.theme = t;
}
mq.addEventListener("change", applyTheme);

// ------------------------------------------------------------- pagine ---
let page = "home";
function showPage(name) {
  page = name;
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("show", p.id === "page-" + name));
  document.querySelectorAll(".nav-btn[data-page]").forEach(b => b.classList.toggle("active", b.dataset.page === name));
  if (name === "home") sizeBoard();
}

function renderStatic() {
  document.documentElement.lang = LANG;
  $("#logo").innerHTML = I.logo;
  document.querySelector('[data-page="home"]').innerHTML = I.home;
  document.querySelector('[data-page="settings"]').innerHTML = I.settings;
  $("#powerBtn").innerHTML = I.power;
  document.querySelectorAll("[data-tip-key]").forEach(b => (b.dataset.tip = T(b.dataset.tipKey)));
  document.querySelectorAll("[data-t]").forEach(e => (e.textContent = T(e.dataset.t)));
  $("#stopAll").innerHTML = I.stop + `<span>${T("stop_all")}</span>`;
  renderHeader();
}

function renderHeader() {
  const chipMic = $("#chipMic");
  const vm = voiceMuted();
  chipMic.classList.toggle("muted", vm);
  chipMic.innerHTML = vm ? I.mic_off + `<span class="lbl">${T("voice_muted")}</span>`
    : I.mic + `<span class="lbl">${esc(micLabel())}</span><i class="chip-level"></i>`;
  chipMic.title = T("input_dev");
  const chipNoise = $("#chipNoise");
  chipNoise.classList.toggle("on", S.noise);
  chipNoise.innerHTML = I.noise + `<span class="lbl">${T(S.noise ? "noise_on" : "noise_off")}</span>`;
  $("#layoutSeg").innerHTML = LAYOUTS.map(l =>
    `<button data-layout="${l}" class="${l === S.layout ? "sel" : ""}">${l.replace("x", "×")}</button>`).join("");
  $("#statusText").textContent = statusText();
}

// -------------------------------------------------------------- board ---
function renderBoard() {
  const [c] = dims();
  const P = perPage();
  curPage = Math.max(0, Math.min(curPage, pageCount() - 1));
  const board = $("#board");
  board.style.gridTemplateColumns = `repeat(${c}, var(--cell))`;
  const cells = [];
  for (let i = curPage * P; i < (curPage + 1) * P; i++) {
    const s = sounds[i];
    if (s) {
      const ic = s.icon || {};
      const inner = ic.type === "image" ? `<img class="img" src="${ic.value}" alt="">`
        : ic.type === "emoji" ? `<div class="emoji">${esc(ic.value)}</div>`
        : `<div class="play">${I.play}</div>`;
      const k = soundKeys(s, i);
      const badge = S.hkMode === "unique" ? k : k?.slice(-1); // in modalità pagina basta il tasto del suono
      const p = playing.get(s.id);
      const state = (!p ? "" : p.paused ? "paused" : "playing") +
        (s.id === panelId ? " selected" : "") +
        (s.id === (dragSt || moveSt)?.id ? " moving" : "");
      const progW = p?.paused ? (p.pausedAt / p.dur) * 100 : 0;
      cells.push(`<button class="tile filled ${ic.type === "image" ? "has-img" : ""} ${state}"
        data-id="${s.id}" title="${esc(s.name)}${k ? " · " + esc(comboName(k)) : ""}">${inner}<div class="name">${esc(s.name)}</div>
        ${badge ? `<span class="hk">${esc(comboName(badge))}</span>` : ""}
        ${s.opts?.loop ? `<span class="loop-ic">${I.repeat}</span>` : ""}
        <span class="more" data-more="${s.id}">${I.more}</span><div class="prog" style="width:${progW}%"></div></button>`);
    } else if (i === sounds.length) {
      cells.push(`<button class="tile empty next" data-add><div class="plus">${I.plus}</div></button>`);
    } else {
      cells.push(`<div class="tile empty later"></div>`);
    }
  }
  board.innerHTML = cells.join("");
  renderActBar();
  renderMoveBar();
  renderPager();
  renderEdges();
  renderGaps();
  $("#statusText").textContent = statusText();
  renderPlayer();
}

function renderPager() {
  const n = pageCount();
  const live = new Set([...playing.keys()].map(id => pageOf(sounds.findIndex(s => s.id === id))));
  $("#pager").innerHTML = `
    <button class="pg-arrow" data-pg="-1" title="${T("prev")}" ${curPage === 0 ? "disabled" : ""}>${I.left}</button>
    <div class="pg-mid">
      <div class="dots">${[...Array(n)].map((_, p) =>
        `<button data-goto="${p}" class="${p === curPage ? "cur" : ""} ${live.has(p) && p !== curPage ? "live" : ""}" title="${T("page_n", { p: p + 1 })}"></button>`).join("")}</div>
      <span>${T("page_of", { p: curPage + 1, n })}</span>
    </div>
    <button class="pg-arrow" data-pg="1" title="${T("next")}" ${curPage >= n - 1 ? "disabled" : ""}>${I.right}</button>`;
}
$("#pager").addEventListener("click", e => {
  const d = e.target.closest("[data-pg]");
  const g = e.target.closest("[data-goto]");
  if (d && !d.disabled) curPage += +d.dataset.pg;
  else if (g) curPage = +g.dataset.goto;
  else return;
  renderBoard();
});

// tasto di attivazione della pagina visibile (solo in modalità "per pagina"), sopra i quadrati
let recActPage = null; // pagina di cui si sta registrando il tasto di attivazione
function renderActBar() {
  const bar = $("#actBar");
  bar.hidden = S.hkMode !== "page" || !!moveSt;
  if (bar.hidden) return;
  const a = pageAct(curPage), rec = recActPage === curPage;
  bar.classList.toggle("todo", !a && !rec); // pagina senza tasto: va assegnato
  bar.innerHTML = `
    <div class="ab-lbl"><b>${T("act_bar", { p: curPage + 1 })}</b><span>${T(a ? "act_bar_hint" : "act_todo_hint")}</span></div>
    <div class="keys ${rec ? "rec" : ""}">${rec ? T("hk_rec_key") : a ? keycaps([a]) : `<span class="todo-lbl">${T("act_todo")}</span>`}${S.activators[curPage] == null && a && !rec ? `<span class="hk-tag">${T("hk_is_default")}</span>` : ""}</div>
    <button class="btn ${a ? "secondary" : "primary"}" data-ab="rec">${I.keyboard}${T("hk_record")}</button>
    ${a ? `<button class="icon-btn" data-ab="none" title="${T("hk_none")}">${I.x}</button>` : ""}`;
}
$("#actBar").addEventListener("click", async e => {
  const a = e.target.closest("[data-ab]")?.dataset.ab;
  if (!a) return;
  const p = curPage;
  if (a === "rec" && !recording) {
    recActPage = p;
    const wait = recordKeys("any");
    renderActBar();
    const v = await wait;
    if (v !== undefined) S.activators[p] = v;
    recActPage = null;
  }
  if (a === "none") S.activators[p] = "none";
  save();
  renderBoard();
});

// quadrati sempre quadrati e grandi il più possibile nello spazio disponibile
function sizeBoard() {
  const wrap = $("#boardWrap");
  if (!wrap.clientWidth) return;
  const [c, r] = dims();
  const gap = Math.max(12, Math.min(22, wrap.clientWidth / 60));
  const bar = S.hkMode === "page" || moveSt ? 76 : 0; // barra del tasto di attivazione / dello spostamento
  const w = wrap.clientWidth - 72 - 120, hgt = wrap.clientHeight - 20 - 80 - bar; // 80 = frecce delle pagine
  const cell = Math.max(70, Math.min((w - gap * (c - 1)) / c, (hgt - gap * (r - 1)) / r, 220));
  const board = $("#board");
  board.style.setProperty("--cell", cell + "px");
  board.style.setProperty("--gap", gap + "px");
  board.classList.toggle("small", cell < 115);
  renderGaps();
}
new ResizeObserver(sizeBoard).observe($("#boardWrap"));

function setLayout(l) {
  const first = curPage * perPage(); // resta sulla pagina che contiene il primo suono visibile
  S.layout = l; save();
  curPage = pageOf(first);
  renderHeader(); renderBoard(); sizeBoard(); renderSettings();
}

// ---------------------------------------------------- menu contestuale ---
function openCtx(s, x, y) {
  const m = $("#ctxMenu");
  const i = sounds.indexOf(s);
  m.innerHTML = `
    <button data-a="play">${I.play_s}${T("m_play")}</button>
    <button data-a="edit">${I.edit}${T("m_edit")}</button>
    <button data-a="move">${I.move}${T("m_move")}</button>
    <button data-a="dup">${I.copy}${T("m_dup")}</button>
    <button data-a="remove" class="danger">${I.trash}${T("m_remove")}</button>`;
  m.hidden = false;
  const r = m.getBoundingClientRect();
  m.style.left = Math.min(x, innerWidth - r.width - 8) + "px";
  m.style.top = Math.min(y, innerHeight - r.height - 8) + "px";
  m.onclick = async e => {
    const a = e.target.closest("button")?.dataset.a;
    m.hidden = true;
    if (a === "play") trigger(s);
    if (a === "edit") openEditor(s);
    if (a === "move") startMove(s.id);
    if (a === "dup") duplicateSound(s);
    if (a === "remove") removeSound(s);
  };
}
document.addEventListener("pointerdown", e => { if (!e.target.closest("#ctxMenu")) $("#ctxMenu").hidden = true; });

// copia subito dopo l'originale, con le scorciatoie predefinite (per non avere due suoni sullo stesso tasto)
async function duplicateSound(s) {
  const i = sounds.indexOf(s);
  const rec = {
    ...s, opts: { ...s.opts }, trim: s.trim && { ...s.trim }, edit: s.edit && structuredClone(s.edit),
    id: crypto.randomUUID(), name: `${s.name} (${T("dup_suffix")})`.slice(0, 40),
    hotkey: s.hotkey === "none" ? "none" : null, key: s.key === "none" ? "none" : null,
    createdAt: new Date().toISOString(),
  };
  sounds.splice(i + 1, 0, rec);
  await db.put(rec);
  await persistOrder();
  curPage = pageOf(i + 1);
  afterChange();
  flash(rec.id);
  openPanel(rec.id);
  toast(T("t_dup"));
}
async function removeSound(s) {
  if (!confirm(T("confirm_remove", { n: s.name }))) return;
  stopSound(s.id, true);
  await db.del(s.id);
  buffers.delete(s.id);
  sounds.splice(sounds.indexOf(s), 1);
  await persistOrder();
  if (panelId === s.id) closePanel();
  afterChange();
  toast(T("t_removed"));
}

// ------------------------------------------- player dell'ultimo suono ---
function renderPlayer() {
  const el = $("#player");
  const i = sounds.findIndex(x => x.id === S.lastId);
  const s = sounds[i];
  if (!s) {
    el.className = "player empty";
    el.innerHTML = `<div class="pl-ic">${I.play}</div>
      <div class="pl-txt"><b>${T("pl_none")}</b><span>${T("pl_none_sub")}</span></div>`;
    return;
  }
  const p = playing.get(s.id), on = p && !p.paused;
  const ic = s.icon || {};
  const icon = ic.type === "image" ? `<img src="${ic.value}" alt="">`
    : ic.type === "emoji" ? `<span>${esc(ic.value)}</span>` : I.play;
  el.className = "player" + (on ? " on" : p ? " paused" : "");
  el.innerHTML = `
    <div class="pl-ic">${icon}</div>
    <div class="pl-txt"><span>${T("pl_last")} · ${T("sp_pos", { p: pageOf(i) + 1, n: (i % perPage()) + 1 })}</span><b>${esc(s.name)}</b></div>
    <button class="pl-btn main" data-pl="toggle" title="${on ? T("pl_pause") : T("pl_play")}">${on ? I.pause : I.play_s}</button>
    <button class="pl-btn" data-pl="stop" title="${T("pl_stop")}" ${p ? "" : "disabled"}>${I.stop}</button>
    <div class="pl-time"><span data-pl-cur>0:00.00</span><div class="pl-bar"><i></i></div><span>${fmt(s.duration)}</span></div>
    <button class="btn secondary pl-goto" data-pl="goto" ${pageOf(i) === curPage ? "disabled" : ""}>${I.right}${T("pl_goto")} ${pageOf(i) + 1}</button>`;
  playerProgress();
}
// posizione di riproduzione (in secondi) dell'ultimo suono, 0 se fermo
function playPos(p) {
  if (!p) return 0;
  if (p.paused) return p.pausedAt;
  const last = p.insts[p.insts.length - 1];
  return last ? (ac.currentTime - last.t0) % p.dur : 0;
}
let plRaf = 0;
function playerProgress() {
  cancelAnimationFrame(plRaf);
  const p = playing.get(S.lastId), bar = $("#player .pl-bar i");
  if (!bar) return;
  const t = playPos(p);
  bar.style.width = p ? (t / p.dur) * 100 + "%" : "0%";
  $("#player [data-pl-cur]").textContent = fmt(t);
  if (p && !p.paused) plRaf = requestAnimationFrame(playerProgress);
}
$("#player").addEventListener("click", e => {
  const a = e.target.closest("[data-pl]")?.dataset.pl;
  const i = sounds.findIndex(x => x.id === S.lastId), s = sounds[i];
  if (!a || !s) return;
  const p = playing.get(s.id);
  if (a === "toggle") {
    if (p && !p.paused) pauseSound(s.id);
    else startInstance(s, p ? p.pausedAt : 0);
  }
  if (a === "stop") stopSound(s.id);
  if (a === "goto") { curPage = pageOf(i); renderBoard(); flash(s.id); }
});

// ------------------------------------------------ pannello laterale ---
// clic su un suono: parte e a destra compaiono le sue impostazioni (salvataggio automatico)
let panelId = null;
function openPanel(id) {
  const s = sounds.find(x => x.id === id);
  if (!s) return closePanel();
  panelId = id;
  const i = sounds.indexOf(s);
  const st = formState(s, s.name);
  const el = $("#soundPanel");
  el.hidden = false;
  el.innerHTML = `
    <div class="sp-head">
      <div class="sp-title"><span>${T("sp_title")}</span><b data-sp-name>${esc(s.name)}</b></div>
      <button class="icon-btn" data-sp="close" title="${T("sp_close")}">${I.x}</button>
    </div>
    <p class="sp-info">${fmt(s.duration)} · ${T("sp_pos", { p: pageOf(i) + 1, n: (i % perPage()) + 1 })}</p>
    <div class="sp-actions">
      <button class="btn primary" data-sp="play">${I.play_s}${T("m_play")}</button>
      <button class="btn secondary" data-sp="trim">${I.scissors}${T("sp_trim")}</button>
    </div>
    ${soundFormHTML(st)}
    <div class="sp-foot">
      <button class="btn secondary" data-sp="move">${I.move}${T("m_move")}</button>
      <button class="btn secondary" data-sp="dup">${I.copy}${T("m_dup")}</button>
      <button class="btn danger" data-sp="remove">${I.trash}${T("m_remove")}</button>
    </div>
    <p class="note">${T("sp_autosave")}</p>`;
  let timer;
  bindSoundForm(el.querySelector(".ss"), st, {
    getIndex: () => sounds.findIndex(x => x.id === id),
    selfId: id,
    onChange: () => {
      const cur = sounds.find(x => x.id === id);
      if (!cur) return;
      Object.assign(cur, { name: st.name.trim() || cur.name, icon: st.icon, hotkey: st.hotkey, key: st.key,
        volume: st.volume, mode: st.mode, opts: { ...st.opts } });
      el.querySelector("[data-sp-name]").textContent = cur.name;
      const p = playing.get(id);
      if (p) p.s = cur;
      afterChange();
      clearTimeout(timer);
      timer = setTimeout(() => db.put(cur), 250);
    },
  });
  renderBoard();
}
function closePanel() {
  panelId = null;
  const el = $("#soundPanel");
  el.hidden = true; el.innerHTML = "";
  renderBoard();
}
document.addEventListener("click", e => {
  if (!panelId || moveSt || suppressClick || !e.target.isConnected) return;
  const busy = "button, input, select, textarea, label, a, .sound-panel, .modal, #modalRoot > *, .ctx, .emoji-pop, .player, .act-bar, .chip, .seg, .tile.filled";
  if (e.target.closest(busy)) return;
  closePanel();
});
$("#soundPanel").addEventListener("click", e => {
  const a = e.target.closest("[data-sp]")?.dataset.sp;
  const s = sounds.find(x => x.id === panelId);
  if (!a || !s) return;
  if (a === "close") closePanel();
  if (a === "play") trigger(s);
  if (a === "trim") openEditor(s);
  if (a === "move") startMove(s.id);
  if (a === "dup") duplicateSound(s);
  if (a === "remove") removeSound(s);
});

// ------------------------------------------------ spostare i suoni ---
// trascinando un quadrato, oppure tasto destro › Sposta e clic su uno spazio tra due suoni
let dragSt = null;   // { id, from, ghost, offX, offY, target, edge, edgeTimer }
let moveSt = null;   // { id }
let pending = null, suppressClick = false;

async function moveSound(from, to) {
  const [s] = sounds.splice(from, 1);
  const j = to > from ? to - 1 : to;
  sounds.splice(j, 0, s);
  await persistOrder();
  curPage = pageOf(j);
  renderBoard();
  flash(s.id);
  if (panelId === s.id) openPanel(s.id);
  toast(T("t_moved"));
}
function flash(id) {
  const t = document.querySelector(`.tile[data-id="${id}"]`);
  if (!t) return;
  t.classList.add("flash");
  setTimeout(() => t.classList.remove("flash"), 900);
}

// spazi dove si può inserire: uno prima di ogni suono della pagina e uno dopo l'ultimo
function renderGaps() {
  const layer = $("#gapLayer");
  layer.innerHTML = "";
  const act = dragSt || moveSt;
  layer.classList.toggle("show", !!moveSt);
  if (!act || page !== "home") return;
  const from = sounds.findIndex(s => s.id === act.id);
  const P = perPage(), start = curPage * P;
  const cells = [...$("#board").children];
  const count = Math.max(0, Math.min(P, sounds.length - start));
  const gap = parseFloat($("#board").style.getPropertyValue("--gap")) || 18;
  for (let L = 0; L <= count; L++) {
    const g = start + L;
    if (g === from || g === from + 1) continue; // lascerebbe il suono dov'è
    const ref = cells[L < count || count === 0 ? L : L - 1];
    if (!ref) continue;
    const r = ref.getBoundingClientRect();
    const x = L < count || count === 0 ? r.left - gap / 2 : r.right + gap / 2;
    const b = document.createElement("button");
    b.className = "gap";
    b.dataset.ins = g;
    Object.assign(b.style, { left: x + "px", top: r.top + r.height * 0.1 + "px", height: r.height * 0.8 + "px" });
    b.innerHTML = `<span>${I.plus}</span>`;
    layer.append(b);
  }
}
function nearestGap(x, y) {
  const br = $("#board").getBoundingClientRect();
  if (x < br.left - 40 || x > br.right + 40 || y < br.top - 40 || y > br.bottom + 40) return null;
  let best = null, bd = Infinity;
  for (const b of $("#gapLayer").children) {
    const r = b.getBoundingClientRect();
    const d = Math.hypot(x - (r.left + r.width / 2), Math.max(0, Math.abs(y - (r.top + r.height / 2)) - r.height / 2));
    if (d < bd) { bd = d; best = +b.dataset.ins; }
  }
  // vicino alla casella da cui è partito (sopra o ai suoi bordi): resta dov'era
  const own = dragSt && document.querySelector(`#board .tile[data-id="${dragSt.id}"]`);
  if (own) {
    const r = own.getBoundingClientRect();
    const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    const dy = Math.max(0, Math.abs(y - (r.top + r.height / 2)) - r.height * 0.4);
    const d = Math.min(Math.hypot(x - r.left, dy), Math.hypot(x - r.right, dy));
    if (inside || d < bd) return null;
  }
  return best;
}
function highlightGap(g) {
  for (const b of $("#gapLayer").children) b.classList.toggle("on", +b.dataset.ins === g);
}

// frecce ai lati durante il trascinamento: restandoci sopra si cambia pagina
function renderEdges() {
  const on = !!dragSt;
  $("#edgeL").hidden = !(on && curPage > 0);
  $("#edgeR").hidden = !(on && curPage < pageCount() - 1);
  $("#edgeL").innerHTML = I.left; $("#edgeR").innerHTML = I.right;
  if (on) { // accanto alla griglia, nello spazio lasciato libero da sizeBoard
    const br = $("#board").getBoundingClientRect(), wr = $("#boardWrap").getBoundingClientRect();
    $("#edgeL").style.left = br.left - wr.left - 66 + "px";
    $("#edgeR").style.left = br.right - wr.left + 12 + "px";
    $("#edgeL").style.top = $("#edgeR").style.top = br.top - wr.top + br.height / 2 + "px";
  }
  $("#edgeL").classList.toggle("armed", dragSt?.edge === -1);
  $("#edgeR").classList.toggle("armed", dragSt?.edge === 1);
}
function setEdge(dir) {
  const d = dragSt;
  if (d.edge === dir) return;
  clearTimeout(d.edgeTimer);
  d.edge = dir;
  renderEdges();
  if (!dir) return;
  const step = () => {
    const can = dir < 0 ? curPage > 0 : curPage < pageCount() - 1;
    if (!can || dragSt !== d) { d.edge = null; return renderEdges(); }
    curPage += dir;
    d.edge = null;     // la freccia si "ricarica": per un'altra pagina bisogna restare ancora un attimo
    renderBoard();
    d.edge = dir;
    renderEdges();
    d.edgeTimer = setTimeout(step, 900);
  };
  d.edgeTimer = setTimeout(step, 800);
}

function startDrag(e) {
  const from = sounds.findIndex(s => s.id === pending.id);
  const r = pending.el.getBoundingClientRect();
  const ghost = pending.el.cloneNode(true);
  ghost.classList.remove("playing", "paused", "selected");
  ghost.classList.add("ghost");
  ghost.style.width = r.width + "px"; ghost.style.height = r.height + "px";
  ghost.style.setProperty("--cell", r.width + "px");
  document.body.append(ghost);
  dragSt = { id: pending.id, from, ghost, offX: pending.x - r.left, offY: pending.y - r.top, target: null, edge: null, edgeTimer: null };
  pending = null;
  $("#ctxMenu").hidden = true;
  document.body.classList.add("is-dragging");
  renderBoard();
  dragMove(e);
}
function dragMove(e) {
  const d = dragSt;
  d.ghost.style.left = e.clientX + 14 + "px"; // accanto al cursore, così la linea di inserimento resta visibile
  d.ghost.style.top = e.clientY + 14 + "px";
  const br = $("#board").getBoundingClientRect(), wr = $("#boardWrap").getBoundingClientRect();
  let edge = null;
  if (e.clientY > wr.top && e.clientY < wr.bottom && e.clientX > wr.left - 72 && e.clientX < wr.right + 60) {
    if (e.clientX < br.left - 14 && curPage > 0) edge = -1;
    if (e.clientX > br.right + 14 && curPage < pageCount() - 1) edge = 1;
  }
  setEdge(edge);
  d.target = edge ? null : nearestGap(e.clientX, e.clientY);
  highlightGap(d.target);
}
async function endDrag(cancel = false) {
  const d = dragSt;
  dragSt = null;
  clearTimeout(d.edgeTimer);
  d.ghost.remove();
  document.body.classList.remove("is-dragging");
  if (!cancel && d.target != null) return moveSound(d.from, d.target);
  // lasciato fuori da uno spazio valido: non si sposta e si torna alla pagina del suono
  curPage = pageOf(d.from);
  renderBoard();
  flash(d.id);
}
$("#board").addEventListener("pointerdown", e => {
  if (e.button !== 0 || moveSt) return;
  const t = e.target.closest(".tile.filled");
  if (!t || e.target.closest("[data-more]")) return;
  pending = { id: t.dataset.id, x: e.clientX, y: e.clientY, el: t };
});
addEventListener("pointermove", e => {
  if (pending && !dragSt && Math.hypot(e.clientX - pending.x, e.clientY - pending.y) > 8) startDrag(e);
  else if (dragSt) dragMove(e);
});
addEventListener("pointerup", () => {
  pending = null;
  if (!dragSt) return;
  suppressClick = true;
  setTimeout(() => (suppressClick = false), 0);
  endDrag();
});

// tasto destro › Sposta: compaiono gli spazi tra i suoni, si clicca quello giusto
function startMove(id) {
  $("#ctxMenu").hidden = true;
  moveSt = { id };
  curPage = pageOf(sounds.findIndex(s => s.id === id));
  renderBoard(); sizeBoard();
}
function cancelMove() {
  const id = moveSt.id;
  moveSt = null;
  curPage = pageOf(sounds.findIndex(s => s.id === id));
  renderBoard(); sizeBoard();
  flash(id);
}
function renderMoveBar() {
  const bar = $("#moveBar");
  bar.hidden = !moveSt;
  if (!moveSt) return;
  const s = sounds.find(x => x.id === moveSt.id);
  bar.innerHTML = `${I.move}<div class="ab-lbl"><b>${T("move_bar", { n: esc(s?.name || "") })}</b><span>${T("move_hint")}</span></div>
    <button class="btn secondary" data-mv="cancel">${T("cancel")}</button>`;
}
$("#moveBar").addEventListener("click", e => { if (e.target.closest('[data-mv="cancel"]')) cancelMove(); });
$("#gapLayer").addEventListener("click", async e => {
  const g = e.target.closest(".gap");
  if (!g || !moveSt) return;
  const from = sounds.findIndex(s => s.id === moveSt.id);
  moveSt = null;
  await moveSound(from, +g.dataset.ins);
  sizeBoard();
});
addEventListener("keydown", e => {
  if (e.key !== "Escape" || recording || $("#modalRoot").children.length) return;
  if (dragSt) endDrag(true);
  else if (moveSt) cancelMove();
  else if (panelId) closePanel();
});

// ------------------------------------------- finestra "Aggiungi suono" ---
let addModal = null;
const YT_RE = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i;

function openAddModal() {
  if (addModal) return;
  const back = h(`<div class="modal-back"><div class="modal add">
    <h2>${T("add_title")}</h2>
    <p class="file">${T("add_sub")}</p>
    <div class="dropzone" tabindex="0">${I.upload}<b>${T("add_drop")}</b><span>${T("add_drop_sub")}</span></div>
    <div class="or">${T("add_or")}</div>
    <label class="yt-lbl">${I.yt}${T("yt_label")}</label>
    <div class="yt-row">
      <input type="text" data-f="yt" placeholder="https://www.youtube.com/watch?v=…" spellcheck="false">
      <button class="btn primary" data-a="yt">${I.download}${T("yt_btn")}</button>
    </div>
    <p class="err"></p>
    <div class="yt-status" hidden>
      <img class="yt-thumb" alt="">
      <div class="yt-info"><b></b><div class="bar"><i></i></div></div>
    </div>
    ${NATIVE.app ? "" : `<p class="note">${T("yt_note")}</p>`}
    <div class="modal-foot"><button class="btn secondary" data-a="cancel">${T("cancel")}</button></div>
  </div></div>`);
  $("#modalRoot").append(back);
  addModal = back;

  const dz = back.querySelector(".dropzone");
  const ytInput = back.querySelector('[data-f="yt"]');
  const err = back.querySelector(".err");
  const status = back.querySelector(".yt-status");
  let busy = false;

  dz.addEventListener("click", () => { $("#filePick").value = ""; $("#filePick").click(); });
  dz.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") dz.click(); });
  dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("over"); });
  dz.addEventListener("dragleave", () => dz.classList.remove("over"));
  dz.addEventListener("drop", e => {
    e.preventDefault(); dz.classList.remove("over");
    const f = e.dataTransfer.files[0];
    if (f) newFromFile(f);
  });

  async function download() {
    if (busy) return;
    const id = ytInput.value.match(YT_RE)?.[1];
    err.textContent = id ? "" : T("yt_bad");
    if (!id) return;
    busy = true;
    status.hidden = false;
    const img = status.querySelector("img");
    img.style.visibility = "visible";
    img.onerror = () => (img.style.visibility = "hidden");
    img.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
    const label = status.querySelector("b"), bar = status.querySelector(".bar i");
    if (NATIVE.app) return realDownload(id, label, bar);
    // banco di prova: download simulato con un suono di esempio
    for (let p = 0; p <= 100; p += 4) {
      label.textContent = p < 75 ? T("yt_dl") : T("yt_conv");
      bar.style.width = p + "%";
      await new Promise(r => setTimeout(r, 45));
    }
    const buf = await demoSound();
    const file = new File([await renderWav(buf, 0, buf.duration)], `youtube-${id}.wav`, { type: "audio/wav" });
    closeAddModal();
    openEditor(null, { file, buf, name: `YouTube ${id}` });
  }
  // app: yt-dlp scarica la traccia audio, poi la si apre nell'editor come un file normale
  async function realDownload(id, label, bar) {
    label.textContent = T("yt_dl"); bar.style.width = "0%";
    const unlisten = await NATIVE.listen("yt-progress", p => {
      label.textContent = T(p.stage === "tool" ? "yt_tool" : "yt_dl");
      bar.style.width = Math.min(100, p.pct) + "%";
    });
    try {
      const r = await NATIVE.invoke("yt_download", { url: `https://www.youtube.com/watch?v=${id}` });
      label.textContent = T("yt_conv");
      const bytes = await NATIVE.invoke("yt_take", { file: r.file });
      const ext = (r.file.split(".").pop() || "m4a").toLowerCase();
      const name = (r.title || `YouTube ${id}`).slice(0, 80);
      const file = new File([bytes], `${name.replace(/[\\/:*?"<>|]/g, "_")}.${ext}`, { type: ext === "m4a" ? "audio/mp4" : "audio/webm" });
      const buf = await audio().decodeAudioData(bytes.slice(0));
      closeAddModal();
      openEditor(null, { file, buf, name });
    } catch (e) {
      status.hidden = true;
      err.textContent = T("yt_fail", { e: String(e?.message || e).slice(0, 160) });
    } finally {
      unlisten();
      busy = false;
    }
  }
  ytInput.addEventListener("keydown", e => { if (e.key === "Enter") download(); });
  ytInput.addEventListener("input", () => (err.textContent = ""));
  back.addEventListener("click", e => {
    if (e.target === back) return closeAddModal();
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (a === "cancel") closeAddModal();
    if (a === "yt") download();
  });
  back._onKey = e => { if (e.key === "Escape" && !recording) closeAddModal(); };
  addEventListener("keydown", back._onKey);
}
function closeAddModal() {
  if (!addModal) return;
  removeEventListener("keydown", addModal._onKey);
  addModal.remove();
  addModal = null;
}

// suono di esempio per la simulazione YouTube (un "boing" di 2,5 s)
async function demoSound() {
  const sr = 48000, off = new OfflineAudioContext(2, sr * 2.5, sr);
  const o = off.createOscillator(), g = off.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(180, 0);
  o.frequency.exponentialRampToValueAtTime(620, 0.35);
  o.frequency.exponentialRampToValueAtTime(140, 1.6);
  g.gain.setValueAtTime(0, 0);
  g.gain.linearRampToValueAtTime(0.8, 0.05);
  g.gain.exponentialRampToValueAtTime(0.25, 0.9);
  g.gain.linearRampToValueAtTime(0.6, 1.1);
  g.gain.exponentialRampToValueAtTime(0.001, 2.3);
  o.connect(g); g.connect(off.destination);
  o.start();
  return off.startRendering();
}

$("#filePick").addEventListener("change", e => { const f = e.target.files[0]; if (f) newFromFile(f); });
async function newFromFile(file) {
  try {
    const buf = await audio().decodeAudioData(await file.arrayBuffer());
    closeAddModal();
    openEditor(null, { file, buf });
  } catch {
    toast(T("t_bad"));
  }
}

// ---------------------------------------------------------- editor ---
// tabella emoji: [icona della scheda, elenco]
const EMOJI_CATS = [
  ["😀", "😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 🤐 🤨 😐 😑 😶 😏 😒 🙄 😬 😮‍💨 🤥 😌 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤮 🤧 🥵 🥶 🥴 😵 🤯 🤠 🥳 🥸 😎 🤓 🧐 😕 😟 🙁 😮 😯 😲 😳 🥺 😦 😧 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 ☠️ 💩 🤡 👹 👺 👻 👽 👾 🤖 😺 😸 😹 😻 😼 😽 🙀 😿 😾"],
  ["👋", "👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🤝 🙏 💪 🦾 🧠 👀 👁️ 👅 👄 💋 👶 🧒 👦 👧 🧑 👱 👨 🧔 👩 🧓 👴 👵 🙍 🙎 🙅 🙆 💁 🙋 🧏 🙇 🤦 🤷 👮 🕵️ 💂 🥷 👷 🤴 👸 👳 🤵 👰 🤰 🎅 🤶 🦸 🦹 🧙 🧚 🧛 🧜 🧝 🧞 🧟 💃 🕺 🏃 🚶"],
  ["🐶", "🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐻‍❄️ 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🐤 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐜 🦟 🦗 🕷️ 🦂 🐢 🐍 🦎 🦖 🦕 🐙 🦑 🦐 🦞 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🐊 🐅 🐆 🦓 🦍 🦧 🐘 🦛 🦏 🐪 🦒 🦘 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🐈 🐓 🦃 🦚 🦜 🦢 🕊️ 🐇 🦝 🦨 🦡 🦦 🦥 🐁 🐀 🐿️ 🦔 🌵 🎄 🌲 🌳 🌴 🌱 🌿 🍀 🍁 🍂 🍄 🌷 🌹 🥀 🌺 🌸 🌼 🌻 🌞 🌝 🌚 🌙 ⭐ 🌟 ✨ ⚡ 🔥 💥 ☄️ 🌈 ☀️ ⛅ ☁️ 🌧️ ⛈️ ❄️ ☃️ 🌊"],
  ["🍕", "🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥬 🥒 🌶️ 🌽 🥕 🧄 🧅 🥔 🍠 🥐 🥯 🍞 🥖 🧀 🥚 🍳 🥞 🧇 🥓 🥩 🍗 🍖 🌭 🍔 🍟 🍕 🥪 🌮 🌯 🥗 🍝 🍜 🍲 🍛 🍣 🍱 🥟 🍤 🍙 🍚 🍘 🍥 🥠 🍢 🍡 🍧 🍨 🍦 🥧 🧁 🍰 🎂 🍮 🍭 🍬 🍫 🍿 🍩 🍪 🥜 🍯 🥛 ☕ 🍵 🧃 🥤 🧋 🍶 🍺 🍻 🥂 🍷 🥃 🍸 🍹 🧉 🍾 🧊"],
  ["⚽", "⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🏓 🏸 🏒 🏑 🥍 🏏 🥅 ⛳ 🏹 🎣 🥊 🥋 🎽 🛹 🛼 ⛸️ 🥌 🎿 ⛷️ 🏂 🏋️ 🤼 🤸 ⛹️ 🤺 🤾 🏌️ 🏇 🧘 🏄 🏊 🤽 🚣 🧗 🚵 🚴 🏆 🥇 🥈 🥉 🏅 🎖️ 🎗️ 🎫 🎟️ 🎪 🤹 🎭 🩰 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🎷 🎺 🎸 🪕 🎻 🎲 ♟️ 🎯 🎳 🎮 🕹️ 🎰 🧩 🎉 🎊 🎈 🎁 🪅"],
  ["🚗", "🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🛻 🚚 🚛 🚜 🏍️ 🛵 🚲 🛴 🚨 🚔 🚍 🚘 🚖 🚡 🚠 🚟 🚃 🚋 🚞 🚝 🚄 🚅 🚈 🚂 🚆 🚇 🚊 🚉 ✈️ 🛫 🛬 🛩️ 💺 🛰️ 🚀 🛸 🚁 🛶 ⛵ 🚤 🛥️ 🛳️ ⛴️ 🚢 ⚓ 🚧 ⛽ 🚏 🚦 🚥 🗺️ 🗿 🗽 🗼 🏰 🏯 🏟️ 🎡 🎢 🎠 ⛲ ⛱️ 🏖️ 🏝️ 🏜️ 🌋 ⛰️ 🏔️ 🗻 🏕️ ⛺ 🏠 🏡 🏘️ 🏚️ 🏗️ 🏭 🏢 🏬 🏣 🏤 🏥 🏦 🏨 🏪 🏫 🏩 💒 🏛️ ⛪ 🕌 🕍 🛕 🕋 ⛩️ 🌃 🏙️ 🌄 🌅 🌆 🌇 🌉 🎆 🎇"],
  ["💡", "⌚ 📱 💻 ⌨️ 🖥️ 🖨️ 🖱️ 🕹️ 💽 💾 💿 📀 📼 📷 📸 📹 🎥 📽️ 🎞️ 📞 ☎️ 📟 📠 📺 📻 🎙️ 🎚️ 🎛️ 🧭 ⏱️ ⏲️ ⏰ 🕰️ ⌛ ⏳ 📡 🔋 🔌 💡 🔦 🕯️ 🧯 💸 💵 💴 💶 💷 🪙 💰 💳 💎 ⚖️ 🧰 🔧 🔨 ⚒️ 🛠️ ⛏️ 🔩 ⚙️ 🧱 ⛓️ 🧲 🔫 💣 🧨 🪓 🔪 🗡️ ⚔️ 🛡️ 🚬 ⚰️ 🔮 📿 🧿 💈 ⚗️ 🔭 🔬 🩹 🩺 💊 💉 🧬 🦠 🧪 🌡️ 🧹 🧺 🧻 🚽 🚿 🛁 🧼 🔑 🗝️ 🚪 🛋️ 🛏️ 🧸 🖼️ 🛍️ 🛒 🎁 🎈 🎀 ✉️ 📦 📯 📜 📃 📄 📊 📈 📉 📅 📌 📍 ✂️ 🖊️ ✏️ 🔍 🔒 🔓 📢 📣 🔔 🔕"],
  ["❤️", "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 ☮️ ✝️ ☪️ 🕉️ ☯️ ☦️ 🛐 ⛎ ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ 🆔 ⚛️ ☢️ ☣️ 📴 📳 🆚 💮 🉐 ㊙️ ㊗️ 🅰️ 🅱️ 🆎 🆑 🅾️ 🆘 ❌ ⭕ 🛑 ⛔ 📛 🚫 💯 💢 ♨️ 🚷 🚯 🚳 🚱 🔞 📵 🚭 ❗ ❕ ❓ ❔ ‼️ ⁉️ 🔅 🔆 〽️ ⚠️ 🚸 🔱 ⚜️ 🔰 ♻️ ✅ 💹 ❇️ ✳️ ❎ 🌐 💠 Ⓜ️ 🌀 💤 🏧 🚾 ♿ 🅿️ 🚹 🚺 🚼 🎦 📶 🆗 🆙 🆒 🆕 🆓 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 🔢 #️⃣ *️⃣ ▶️ ⏸️ ⏯️ ⏹️ ⏺️ ⏭️ ⏮️ ⏩ ⏪ 🔀 🔁 🔂 🔼 🔽 ➡️ ⬅️ ⬆️ ⬇️ ↗️ ↘️ ↙️ ↖️ ↕️ ↔️ 🔄 ➕ ➖ ➗ ✖️ ♾️ 💲 💱 ™️ ©️ ®️ 〰️ ➰ ➿ ✔️ ☑️ 🔘 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🟤 🔺 🔻 🔸 🔹 🔶 🔷 🔳 🔲 ▪️ ▫️ ◾ ◽ ◼️ ◻️ 🟥 🟧 🟨 🟩 🟦 🟪 ⬛ ⬜ 🟫 🔈 🔇 🔉 🔊 🎵 🎶 💬 💭 🗯️ ♠️ ♣️ ♥️ ♦️ 🃏 🎴 🀄"],
];

// ------------------------------------------- impostazioni di un suono ---
// lo stesso modulo compare nell'editor (nuovo suono / taglio) e nel pannello laterale
const OPTS = ["stopOthers", "muteOthers", "muteVoice", "loop"];
function formState(s, fallbackName) {
  return {
    name: s?.name ?? fallbackName,
    icon: s?.icon ? { ...s.icon } : null,
    hotkey: s?.hotkey ?? null, key: s?.key ?? null,
    volume: s?.volume ?? 100, mode: s?.mode ?? "stop",
    opts: { stopOthers: false, muteOthers: false, muteVoice: false, loop: false, ...s?.opts },
  };
}
function soundFormHTML(st) {
  return `<div class="ss">
    <div class="ss-sec"><label>${T("ed_name")}</label><input type="text" maxlength="40" data-f="name" value="${esc(st.name)}"></div>
    <div class="ss-sec"><label>${T("ed_icon")}</label>
      <div class="icon-row">
        <div class="icon-preview"></div>
        <div class="icon-tools">
          <div class="icon-row">
            <input type="text" data-f="emoji" maxlength="8" placeholder="${T("ed_emoji_ph")}" value="${st.icon?.type === "emoji" ? esc(st.icon.value) : ""}">
            <button class="btn secondary" data-a="emoji">${I.smile}${T("ed_emoji_btn")}</button>
          </div>
          <div class="icon-row">
            <button class="btn secondary" data-a="search">${I.search}${T("ed_search_btn")}</button>
            <button class="btn secondary" data-a="img" title="${T("ed_img")}">${I.image}</button>
            <button class="btn secondary" data-a="noicon">${T("ed_noicon")}</button>
          </div>
        </div>
      </div>
      <div class="emoji-pop" hidden>
        <div class="emoji-tabs">${EMOJI_CATS.map(([ic], i) =>
          `<button data-ecat="${i}" class="${i === 0 ? "sel" : ""}" title="${STRINGS.emo_cats[LANG === "it" ? 0 : 1][i]}">${ic}</button>`).join("")}</div>
        <div class="emoji-grid"></div>
      </div>
    </div>
    <div class="ss-sec"><label>${T(S.hkMode === "unique" ? "hk" : "hk_key")}</label>
      <div class="hk-row">
        <div class="keys" data-hk></div>
        <button class="btn secondary" data-a="hk-rec">${I.keyboard}${T("hk_record")}</button>
      </div>
      <div class="hk-row" style="margin-top:8px">
        <button class="btn secondary" data-a="hk-def">${T("hk_default")}</button>
        <button class="btn secondary" data-a="hk-none">${T("hk_none")}</button>
      </div>
      <p class="hk-note"></p>
      <p class="hk-warn"></p>
    </div>
    <div class="ss-sec"><label>${T("ed_volume")}</label>
      <div class="vol-row">${I.volume}<input type="range" min="0" max="200" step="1" data-f="vol" value="${st.volume}"><span class="val" data-vol>${st.volume}%</span></div>
    </div>
    <div class="ss-sec ss-wide">
      <label class="sec-title">${I.repeat}${T("ed_repro")}</label>
      <div class="modes">${MODES.map(m => `<button class="mode" data-mode="${m}" title="${T("mode_" + m)}">${I["m_" + m]}</button>`).join("")}</div>
      <p class="mode-desc"></p>
      <label class="sec-title">${I.sliders}${T("ed_opts")}</label>
      ${OPTS.map(o => `<label class="opt"><input type="checkbox" data-opt="${o}" ${st.opts[o] ? "checked" : ""}><span class="c"></span>${T("opt_" + o)}</label>`).join("")}
    </div>
  </div>`;
}
// collega i controlli del modulo allo stato `st`; onChange(tipo) viene chiamato a ogni modifica
function bindSoundForm(root, st, { getIndex, selfId, onChange = () => {} }) {
  const q = sel => root.querySelector(sel);
  const iconPrev = q(".icon-preview"), emojiInput = q('[data-f="emoji"]');
  const emojiPop = q(".emoji-pop"), emojiGrid = q(".emoji-grid");
  const hkEl = q("[data-hk]"), hkNote = q(".hk-note"), hkWarn = q(".hk-warn");

  function renderIcon() {
    iconPrev.innerHTML = st.icon?.type === "image" ? `<img src="${st.icon.value}" alt="">`
      : st.icon?.type === "emoji" ? esc(st.icon.value) : I.play;
  }
  function renderModes() {
    root.querySelectorAll("[data-mode]").forEach(b => b.classList.toggle("sel", b.dataset.mode === st.mode));
    q(".mode-desc").innerHTML = `<b>${T("mode_" + st.mode)}</b> · ${T("mode_" + st.mode + "_sub")}`;
  }
  function renderHk() {
    const index = getIndex();
    const unique = S.hkMode === "unique";
    const raw = unique ? st.hotkey : st.key;
    const keys = unique ? effCombo(raw, index) : (k => k ? [k] : null)(effKey(raw, index));
    hkEl.classList.toggle("rec", !!recording);
    hkEl.innerHTML = recording ? T(unique ? "hk_rec_combo" : "hk_rec_key")
      : (keys ? keycaps(keys) : T("hk_none")) + (raw == null && keys ? `<span class="hk-tag">${T("hk_is_default")}</span>` : "");
    if (unique) hkNote.textContent = "";
    else {
      const p = pageOf(index), a = pageAct(p);
      hkNote.textContent = a ? T("hk_page_note", { p: p + 1, a: keyName(a) }) : T("hk_no_act", { p: p + 1 });
    }
    // stessa combinazione già usata da un altro suono?
    const mine = soundKeys({ hotkey: st.hotkey, key: st.key }, index);
    const other = mine && sounds.find((s, j) => s.id !== selfId && soundKeys(s, j)?.join() === mine.join());
    hkWarn.textContent = other ? T("hk_conflict", { n: other.name }) : "";
  }
  function showEmojiCat(i) {
    emojiGrid.innerHTML = EMOJI_CATS[i][1].split(" ").map(e => `<button data-emoji="${e}">${e}</button>`).join("");
    root.querySelectorAll("[data-ecat]").forEach(b => b.classList.toggle("sel", +b.dataset.ecat === i));
    emojiGrid.scrollTop = 0;
  }

  q('[data-f="name"]').addEventListener("input", e => { st.name = e.target.value; onChange("name"); });
  emojiInput.addEventListener("input", () => {
    const v = emojiInput.value.trim();
    st.icon = v ? { type: "emoji", value: [...v].slice(0, 2).join("") } : null;
    renderIcon(); onChange("icon");
  });
  const vol = q('[data-f="vol"]');
  vol.addEventListener("input", () => {
    st.volume = +vol.value;
    q("[data-vol]").textContent = st.volume + "%";
    onChange("volume");
  });
  root.querySelectorAll("[data-opt]").forEach(c => c.addEventListener("change", () => {
    st.opts[c.dataset.opt] = c.checked; onChange("opts");
  }));

  root.addEventListener("click", async e => {
    if (!e.target.closest(".emoji-pop, [data-a=\"emoji\"]")) emojiPop.hidden = true;
    const emo = e.target.closest("[data-emoji]")?.dataset.emoji;
    if (emo) { st.icon = { type: "emoji", value: emo }; emojiInput.value = emo; emojiPop.hidden = true; renderIcon(); return onChange("icon"); }
    const ecat = e.target.closest("[data-ecat]");
    if (ecat) return showEmojiCat(+ecat.dataset.ecat);
    const mode = e.target.closest("[data-mode]")?.dataset.mode;
    if (mode) { st.mode = mode; renderModes(); return onChange("mode"); }
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (a === "emoji") { emojiPop.hidden = !emojiPop.hidden; if (!emojiPop.hidden && !emojiGrid.children.length) showEmojiCat(0); }
    if (a === "img") {
      const pick = $("#imgPick");
      pick.onchange = async () => {
        const f = pick.files[0];
        if (!f) return;
        // le GIF restano animate; le altre immagini vengono ritagliate e rimpicciolite
        st.icon = { type: "image", value: f.type === "image/gif" && f.size < 3e6 ? await asDataURL(f) : await squareImage(f, 256) };
        pick.value = ""; emojiInput.value = "";
        renderIcon(); onChange("icon");
      };
      pick.click();
    }
    if (a === "search") {
      const url = await openImageSearch(st.name.trim() || "");
      if (url) { st.icon = { type: "image", value: url }; emojiInput.value = ""; renderIcon(); onChange("icon"); }
    }
    if (a === "noicon") { st.icon = null; emojiInput.value = ""; renderIcon(); onChange("icon"); }
    if (a === "hk-rec" && !recording) {
      const wait = recordKeys(S.hkMode === "unique" ? "combo" : "key");
      renderHk();
      const v = await wait;
      if (v !== undefined) { S.hkMode === "unique" ? (st.hotkey = v) : (st.key = v); onChange("hotkey"); }
      renderHk();
    }
    if (a === "hk-def") { S.hkMode === "unique" ? (st.hotkey = null) : (st.key = null); renderHk(); onChange("hotkey"); }
    if (a === "hk-none") { S.hkMode === "unique" ? (st.hotkey = "none") : (st.key = "none"); renderHk(); onChange("hotkey"); }
  });

  renderIcon(); renderHk(); renderModes();
  return { renderHk };
}

async function openEditor(existing, fresh) {
  let file, buf;
  if (existing) {
    file = existing.source;
    buf = await audio().decodeAudioData(await existing.source.arrayBuffer());
  } else ({ file, buf } = fresh);

  const st = formState(existing, (fresh?.name ?? file.name.replace(/\.[^.]+$/, "")).slice(0, 40));
  const DUR = buf.duration;
  // montaggio: selezione, tagli interni, dissolvenze, velocità (vedi editSegments/renderEdit)
  const ed = {
    start: existing?.trim.start ?? 0,
    end: existing?.trim.end ?? DUR,
    ...structuredClone(EDIT_DEF), ...structuredClone(existing?.edit || {}),
  };
  let cursor = ed.start;       // testina, in secondi del file originale
  let region = null;           // parte selezionata trascinando [a, b], da tagliare
  let view = { a: 0, d: DUR }; // parte visibile (zoom)

  const back = h(`<div class="modal-back"><div class="modal editor${S.edAdvanced ? "" : " easy"}">
    <div class="ed-head"><h2>${T(existing ? "ed_edit" : "ed_new")}</h2>
      <div class="ed-mode" title="${esc(T("ed_mode_tip"))}"><span class="m-easy">${T("ed_easy")}</span>
        <label class="toggle"><input type="checkbox" data-mode ${S.edAdvanced ? "checked" : ""} aria-label="${esc(T("ed_adv"))}"><span></span></label>
        <span class="m-adv">${T("ed_adv")}</span></div></div>
    <p class="file">${esc(file.name || "audio")} · ${T("ed_orig")} ${fmt(DUR)}</p>
    <p class="ed-hint adv">${T("ed_hint")}</p>
    <p class="ed-hint easy-only">${T("ed_hint_easy")}</p>
    <p class="ed-note easy-only" hidden>${T("ed_adv_note")}</p>
    <div class="wave-wrap"><canvas></canvas><div class="handle start"></div><div class="handle end"></div></div>
    <input type="range" class="ed-scroll adv" min="0" max="1000" value="0" aria-label="${T("ed_scroll")}">
    <div class="times"></div>
    <div class="ed-tools">
      <button class="btn primary" data-a="preview"></button>
      <div class="ed-group adv">
        <button class="btn secondary" data-a="zoom-out" title="${T("ed_zoom_out")}">−</button>
        <button class="btn secondary" data-a="zoom-in" title="${T("ed_zoom_in")}">+</button>
        <button class="btn secondary" data-a="zoom-fit">${T("ed_zoom_fit")}</button>
      </div>
      <button class="btn secondary adv" data-a="undo" disabled title="Ctrl+Z">↶ ${T("ed_undo")}</button>
      <button class="btn secondary" data-a="silence">${I.scissors}${T("ed_silence")}</button>
      <button class="btn secondary" data-a="reset">${I.refresh}${T("ed_reset")}</button>
    </div>
    <div class="ed-sel adv">
      <span class="ed-sel-lbl">${T("ed_sel")}</span><span class="ed-sel-none">${T("ed_sel_none")}</span>
      <button class="btn secondary" data-a="cut" disabled>${I.scissors}${T("ed_cut")}</button>
      <span class="selvol">${T("ed_selvol")} <input type="number" min="0" max="400" step="5" value="150" data-selvol>%
        <button class="btn secondary" data-a="selvol" disabled>${T("ed_apply")}</button></span>
      <button class="btn secondary" data-a="loop" disabled title="${esc(T("ed_loop_tip"))}">${I.repeat}${T("ed_loop")}</button>
      <button class="btn secondary" data-a="unloop" hidden>${T("ed_unloop")}</button>
    </div>
    <div class="ed-fx adv">${fxHTML()}</div>
    ${soundFormHTML(st)}
    <div class="modal-foot">
      <button class="btn secondary" data-a="cancel">${T("cancel")}</button>
      <button class="btn primary" data-a="save">${T("save")}</button>
    </div></div></div>`);
  $("#modalRoot").append(back);

  const wrap = back.querySelector(".wave-wrap");
  const canvas = back.querySelector("canvas");
  const hs = back.querySelector(".handle.start"), he = back.querySelector(".handle.end");
  const timesEl = back.querySelector(".times");
  const scroll = back.querySelector(".ed-scroll");
  const previewBtn = back.querySelector('[data-a="preview"]');
  const undoBtn = back.querySelector('[data-a="undo"]');
  // modalità facile: solo inizio e fine (da A a B); l'avanzata ha tagli, zoom ed effetti
  const modal = back.querySelector(".modal");
  const adv = () => !modal.classList.contains("easy");
  const hasAdvEdits = () => Object.keys(EDIT_DEF).some(k => JSON.stringify(ed[k]) !== JSON.stringify(EDIT_DEF[k]));
  function setMode(on) {
    modal.classList.toggle("easy", !on);
    S.edAdvanced = on; save();
    if (!on) { region = null; view = { a: 0, d: DUR }; peaksKey = ""; }
    draw();
  }
  back.querySelector("[data-mode]").addEventListener("change", e => setMode(e.target.checked));
  // anteprima: contesto audio a parte, solo in cuffia (mai nel microfono virtuale)
  const pv = { ctx: null, src: null, gain: null, t0: 0, buf: null, key: "", rendering: null };
  bindSoundForm(back.querySelector(".ss"), st, {
    getIndex: () => existing ? sounds.findIndex(x => x.id === existing.id) : sounds.length,
    selfId: existing?.id,
    onChange: k => { if (k === "volume" && pv.gain) pv.gain.gain.value = st.volume / 100; },
  });

  // ---------------------------------------------------------- annulla ---
  const undo = [];
  let editing = false;
  const snap = () => JSON.stringify(ed);
  function beginEdit() { if (!editing) { undo.push(snap()); if (undo.length > 100) undo.shift(); editing = true; undoBtn.disabled = false; } }
  function endEdit() { editing = false; }
  function doUndo() {
    const s = undo.pop();
    if (!s) return;
    Object.assign(ed, JSON.parse(s));
    undoBtn.disabled = !undo.length;
    region = null; syncFx(); changed();
  }

  // ------------------------------------------------- forma d'onda ---
  const BAR = 3; // px per barra (2 piena + 1 vuota)
  let globalMax = 0;
  {
    const step = Math.max(1, Math.floor(buf.length / 400000));
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < d.length; i += step) { const v = Math.abs(d[i]); if (v > globalMax) globalMax = v; }
    }
    globalMax ||= 1;
  }
  let peaks = new Float32Array(0), peaksKey = "";
  function computePeaks(nBars) {
    const key = `${nBars}|${view.a}|${view.d}`;
    if (key === peaksKey) return;
    peaksKey = key;
    const chans = [...Array(buf.numberOfChannels)].map((_, c) => buf.getChannelData(c));
    const sr = buf.sampleRate, per = view.d * sr / nBars, from0 = view.a * sr;
    peaks = new Float32Array(nBars);
    for (let b = 0; b < nBars; b++) {
      const from = Math.max(0, Math.floor(from0 + b * per)), to = Math.min(buf.length, Math.floor(from0 + (b + 1) * per) + 1);
      const step = Math.max(1, Math.floor((to - from) / 200)); // campionamento veloce
      let m = 0;
      for (const d of chans) for (let i = from; i < to; i += step) { const v = Math.abs(d[i]); if (v > m) m = v; }
      peaks[b] = m / globalMax; // stessa scala a ogni zoom
    }
  }
  const W = () => wrap.clientWidth;
  const xOf = t => (t - view.a) / view.d * W();
  const tOfX = x => Math.max(0, Math.min(DUR, view.a + x / W() * view.d));

  function draw() {
    const dpr = devicePixelRatio || 1;
    const w = W(), H = wrap.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(H * dpr); peaksKey = "";
    }
    computePeaks(Math.floor(w / BAR));
    const g = canvas.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, H);
    const css = getComputedStyle(document.documentElement);
    const pink = css.getPropertyValue("--pink").trim(), cyan = css.getPropertyValue("--cyan").trim();
    const muted = css.getPropertyValue("--muted").trim(), border = css.getPropertyValue("--border").trim();
    const RULER = 18, top = 8, WH = H - RULER, mid = WH / 2, amp = mid - top;
    const x0 = xOf(ed.start), x1 = xOf(ed.end);

    // righello del tempo
    g.font = "11px Segoe UI"; g.textBaseline = "middle";
    const stepT = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300]
      .find(s => w / (view.d / s) > 70) || 300;
    for (let k = Math.ceil(view.a / stepT); k * stepT <= view.a + view.d + 1e-9; k++) {
      const t = k * stepT, x = xOf(t);
      g.fillStyle = border; g.fillRect(x, WH, 1, 5);
      g.fillStyle = muted;
      if (x < w - 34) g.fillText(t < 60 ? `${+t.toFixed(3)}s` : fmt(t), x + 3, WH + RULER / 2 + 2);
    }
    g.fillStyle = border; g.fillRect(0, mid, w, 1);

    // barre: dentro la parte che resta gradiente rosa→azzurro, fuori spente
    const grad = g.createLinearGradient(Math.max(0, x0), 0, Math.min(w, Math.max(x0 + 1, x1)), 0);
    grad.addColorStop(0, pink); grad.addColorStop(1, cyan);
    for (let b = 0; b < peaks.length; b++) {
      const x = b * BAR, hBar = Math.max(1.5, peaks[b] * amp);
      const t = tOfX(x + 1);
      const inside = t >= ed.start && t <= ed.end && !ed.cuts.some(([a, c]) => t >= a && t <= c);
      g.fillStyle = inside ? grad : muted;
      g.globalAlpha = inside ? 1 : 0.3;
      g.fillRect(x, mid - hBar, 2, hBar * 2);
    }
    g.globalAlpha = 1;
    // ombra fuori selezione
    g.fillStyle = "rgba(10, 3, 22, .4)";
    if (x0 > 0) g.fillRect(0, 0, x0, WH);
    if (x1 < w) g.fillRect(x1, 0, w - x1, WH);
    // sezioni tagliate: righe oblique e ✕
    for (const [a, c] of ed.cuts) {
      const xa = xOf(a), xc = xOf(c);
      if (xc < 0 || xa > w) continue;
      g.save();
      g.beginPath(); g.rect(xa, 0, xc - xa, WH); g.clip();
      g.fillStyle = "rgba(10, 3, 22, .55)"; g.fillRect(xa, 0, xc - xa, WH);
      g.strokeStyle = "rgba(255, 63, 164, .45)"; g.lineWidth = 1;
      for (let x = xa - WH; x < xc; x += 8) { g.beginPath(); g.moveTo(x, WH); g.lineTo(x + WH, 0); g.stroke(); }
      g.restore();
      g.fillStyle = pink; g.fillRect(xa, 0, 1, WH); g.fillRect(xc - 1, 0, 1, WH);
      if (xc - xa > 26) {
        g.fillStyle = "#fff"; g.font = "bold 13px Segoe UI"; g.textAlign = "center";
        g.fillText("✕", (xa + xc) / 2, 12);
        g.textAlign = "start"; g.font = "11px Segoe UI";
      }
    }
    // parte selezionata da tagliare
    if (region) {
      const xa = xOf(region[0]), xb = xOf(region[1]);
      g.fillStyle = "rgba(34, 228, 255, .18)"; g.fillRect(xa, 0, xb - xa, WH);
      g.fillStyle = cyan; g.fillRect(xa, 0, 1, WH); g.fillRect(xb - 1, 0, 1, WH);
    }
    // volume per tratti: fascia colorata con la percentuale
    g.font = "bold 11px Segoe UI";
    for (const [a, c, v] of ed.gains) {
      const xa = xOf(a), xb = xOf(c);
      if (xb < 0 || xa > w) continue;
      g.fillStyle = v > 100 ? "rgba(255, 196, 60, .22)" : "rgba(160, 180, 255, .18)";
      g.fillRect(xa, 0, xb - xa, WH);
      g.fillStyle = v > 100 ? "#ffc43c" : "#a0b4ff";
      g.fillRect(xa, WH - 3, xb - xa, 3);
      if (xb - xa > 34) g.fillText(v + "%", Math.max(xa, 0) + 4, WH - 10);
    }
    g.font = "11px Segoe UI";
    // parte da ripetere: barra verde in alto
    if (ed.loop) {
      const xa = xOf(ed.loop[0]), xb = xOf(ed.loop[1]);
      g.fillStyle = "#4ef0a0"; g.fillRect(xa, 0, xb - xa, 4);
      g.fillRect(xa, 0, 2, 14); g.fillRect(xb - 2, 0, 2, 14);
      if (xb - xa > 20) { g.font = "bold 12px Segoe UI"; g.fillText("⟲", xa + 5, 15); g.font = "11px Segoe UI"; }
    }
    // inviluppo del volume (dissolvenze), tratteggiato
    const total = editLength(ed);
    if ((ed.fadeIn > 0 || ed.fadeOut > 0) && total > 0) {
      const fi = Math.min(ed.fadeIn, total / 2), fo = Math.min(ed.fadeOut, total / 2);
      const pts = [[0, fi > 0 ? 0 : 1], [fi, 1], [total - fo, 1], [total, fo > 0 ? 0 : 1]];
      g.strokeStyle = "rgba(255, 255, 255, .85)"; g.lineWidth = 1.5; g.setLineDash([5, 4]);
      g.beginPath();
      pts.forEach(([o, v], i) => {
        const x = xOf(fullOutToSrc(ed, (ed.pad || 0) + o)), y = top + (1 - v) * (WH - 2 * top);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      g.stroke(); g.setLineDash([]);
    }
    // testina (si trascina, anche mentre suona)
    const xc = xOf(cursor);
    if (xc >= -6 && xc <= w + 6) {
      g.fillStyle = "#fff"; g.fillRect(xc - 1, 0, 2, WH);
      g.beginPath(); g.moveTo(xc - 6, WH + 9); g.lineTo(xc + 6, WH + 9); g.lineTo(xc, WH); g.fill();
    }
    for (const [el, x] of [[hs, x0], [he, x1]]) {
      el.style.display = x < -8 || x > w + 8 ? "none" : "";
      el.style.left = x + "px"; el.style.height = WH + "px";
    }
    back.querySelector(".ed-note").hidden = adv() || !hasAdvEdits();
    if (!adv()) {
      timesEl.innerHTML = `${T("ed_start")} <b>${fmt(ed.start)}</b> · ${T("ed_end")} <b>${fmt(ed.end)}</b> · ${T("ed_len")} <b>${fmt(total + (ed.pad || 0))}</b>`;
      scroll.hidden = true;
      return;
    }
    timesEl.innerHTML = `${T("ed_start")} <b>${fmt(ed.start)}</b> · ${T("ed_end")} <b>${fmt(ed.end)}</b> · ` +
      `${T("ed_len")} <b>${fmt(total + (ed.pad || 0))}</b> · ${T("ed_cursor")} <b>${fmtMs(cursor)}</b>` +
      (region ? ` · ${T("ed_region")} <b>${fmtMs(region[1] - region[0])}</b>` : "") +
      (view.d < DUR - 1e-9 ? ` · zoom <b>${Math.round(DUR / view.d * 10) / 10}×</b>` : "");
    for (const b of back.querySelectorAll('[data-a="cut"], [data-a="selvol"], [data-a="loop"]')) b.disabled = !region;
    back.querySelector(".ed-sel").classList.toggle("on", !!region);
    back.querySelector('[data-a="unloop"]').hidden = !ed.loop;
    // barra di scorrimento solo con lo zoom
    scroll.hidden = view.d >= DUR - 1e-9;
    if (!scroll.hidden) scroll.value = Math.round(view.a / (DUR - view.d) * 1000);
  }
  const fmtMs = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(3).padStart(6, "0")}`;

  // ------------------------------------------------------- zoom ---
  const MIN_VIEW = Math.min(DUR, 0.02);
  function setView(a, d) {
    d = Math.max(MIN_VIEW, Math.min(DUR, d));
    a = Math.max(0, Math.min(DUR - d, a));
    view = { a, d }; draw();
  }
  function zoomAt(t, factor) { const d = Math.max(MIN_VIEW, Math.min(DUR, view.d * factor)); setView(t - (t - view.a) / view.d * d, d); }
  wrap.addEventListener("wheel", e => {
    if (!adv()) return;
    e.preventDefault();
    const t = tOfX(e.clientX - wrap.getBoundingClientRect().left);
    if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) setView(view.a + Math.sign(e.deltaX || e.deltaY) * view.d * 0.15, view.d);
    else zoomAt(t, e.deltaY > 0 ? 1.25 : 0.8);
  }, { passive: false });
  scroll.addEventListener("input", () => setView(scroll.value / 1000 * (DUR - view.d), view.d));
  // durante l'ascolto la vista segue la testina
  function follow() { if (cursor < view.a || cursor > view.a + view.d) setView(cursor - view.d * 0.1, view.d); }

  // --------------------------------------------------- trascinamenti ---
  // maniglie = inizio/fine · righello o vicino alla testina = sposta la testina
  // trascinare sulla forma d'onda = seleziona una parte da tagliare · clic = testina lì
  let drag = null;
  const MIN = 0.02;
  let lastSeek = 0;
  wrap.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    const r = wrap.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const t = tOfX(x);
    if (e.target === hs) drag = { kind: "start" };
    else if (e.target === he) drag = { kind: "end" };
    else if (y > wrap.clientHeight - 18 || Math.abs(x - xOf(cursor)) <= 6) drag = { kind: "cursor" };
    else drag = { kind: "press", x0: x, t0: t };
    if (drag.kind === "start" || drag.kind === "end") beginEdit();
    wrap.setPointerCapture(e.pointerId);
    move(e);
  });
  function move(e) {
    if (!drag) return;
    const x = e.clientX - wrap.getBoundingClientRect().left, t = tOfX(x);
    if (drag.kind === "start") { ed.start = Math.min(t, ed.end - MIN); changed(); }
    else if (drag.kind === "end") { ed.end = Math.max(t, ed.start + MIN); changed(); }
    else if (drag.kind === "cursor") {
      cursor = t; draw();
      // testina spostata mentre suona: riparte da lì
      if (pv.src && performance.now() - lastSeek > 60) { lastSeek = performance.now(); play(cursor); }
    } else {
      if (drag.kind === "press" && (Math.abs(x - drag.x0) < 4 || !adv())) return;
      drag.kind = "region";
      region = [Math.min(drag.t0, t), Math.max(drag.t0, t)];
      draw();
    }
  }
  wrap.addEventListener("pointermove", move);
  const up = () => {
    if (!drag) return;
    if (drag.kind === "press") {
      // clic su una sezione tagliata la ripristina, altrimenti sposta la testina
      const cut = adv() ? ed.cuts.findIndex(([a, c]) => drag.t0 >= a && drag.t0 <= c) : -1;
      if (cut >= 0) { beginEdit(); ed.cuts.splice(cut, 1); endEdit(); toast(T("ed_restored")); changed(); }
      else { region = null; cursor = drag.t0; if (pv.src) play(cursor); }
    }
    if (drag.kind === "cursor" && pv.src) play(cursor);
    if (drag.kind === "region" && region[1] - region[0] < MIN) region = null;
    endEdit(); drag = null; draw();
  };
  wrap.addEventListener("pointerup", up);
  wrap.addEventListener("pointercancel", up);

  function cutRegion() {
    if (!region) return;
    const before = snap();
    const [a, b] = region;
    // unito ai tagli che si sovrappongono
    const all = [...ed.cuts, [a, b]].sort((p, q) => p[0] - q[0]);
    const merged = [];
    for (const c of all) { const l = merged.at(-1); if (l && c[0] <= l[1]) l[1] = Math.max(l[1], c[1]); else merged.push([...c]); }
    const old = ed.cuts;
    ed.cuts = merged;
    if (!editSegments(ed).length) { ed.cuts = old; return toast(T("ed_cut_all")); }
    undo.push(before); undoBtn.disabled = false;
    region = null; cursor = Math.min(b, ed.end); changed();
  }

  // ------------------------------------------------------- effetti ---
  const fxDef = k => FX.find(f => f.k === k);
  const clampFx = (k, v) => { const f = fxDef(k); return Math.max(f.min, Math.min(f.max, Number.isFinite(v) ? v : f.def)); };
  function syncFx() {
    for (const f of FX) {
      back.querySelector(`[data-fx="${f.k}"]`).value = f.log ? Math.log2(ed[f.k]) : ed[f.k];
      const n = back.querySelector(`[data-fxn="${f.k}"]`);
      if (document.activeElement !== n) n.value = +(+ed[f.k]).toFixed(2);
      n.closest(".fx").classList.toggle("off", ed[f.k] === f.def && !f.always);
    }
    for (const k of FX_CHECKS) back.querySelector(`[data-fxc="${k}"]`).checked = !!ed[k];
  }
  back.querySelectorAll("[data-fx]").forEach(inp => {
    inp.addEventListener("input", () => {
      beginEdit();
      const k = inp.dataset.fx, f = fxDef(k);
      let v = clampFx(k, f.log ? 2 ** +inp.value : +inp.value);
      if (f.log) { v = Math.round(v * 100) / 100; if (Math.abs(v - 1) < 0.03) v = 1; } // aggancio a 1×
      ed[k] = v;
      syncFx(); changed();
    });
    inp.addEventListener("change", endEdit);
  });
  back.querySelectorAll("[data-fxn]").forEach(inp => {
    // valore esatto scritto a mano: si applica con Invio o uscendo dal campo
    const apply = () => {
      const k = inp.dataset.fxn, v = clampFx(k, parseFloat(String(inp.value).replace(",", ".")));
      if (v !== ed[k]) { beginEdit(); ed[k] = v; endEdit(); changed(); }
      inp.value = +v.toFixed(2); syncFx();
    };
    inp.addEventListener("change", apply);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); apply(); inp.blur(); } });
  });
  back.querySelectorAll("[data-fxc]").forEach(inp => inp.addEventListener("change", () => {
    beginEdit(); ed[inp.dataset.fxc] = inp.checked; endEdit(); syncFx(); changed();
  }));
  back.querySelector(".ed-fx").addEventListener("click", e => {
    const k = e.target.closest("[data-fxreset]")?.dataset.fxreset;
    if (!k) return;
    e.preventDefault();
    beginEdit(); ed[k] = fxDef(k).def; endEdit(); syncFx(); changed();
  });

  // volume della parte selezionata (100% = torna normale)
  function applySelVol() {
    if (!region) return;
    const v = Math.max(0, Math.min(400, Math.round(+back.querySelector("[data-selvol]").value || 100)));
    const [a, b] = region;
    beginEdit();
    const out = [];
    for (const [x, y, w] of ed.gains) {
      if (y <= a || x >= b) { out.push([x, y, w]); continue; }
      if (x < a) out.push([x, a, w]);
      if (y > b) out.push([b, y, w]);
    }
    if (v !== 100) out.push([a, b, v]);
    ed.gains = out.sort((p, q) => p[0] - q[0]);
    endEdit(); changed();
  }

  // ----------------------------------------------------- ascolto ---
  // Si sente il suono già montato (tagli, dissolvenze, velocità), solo in cuffia:
  // con il cavo virtuale installato va sull'uscita delle cuffie, non nel microfono per Discord.
  async function previewCtx() {
    if (!pv.ctx) {
      pv.ctx = new AudioContext({ latencyHint: "interactive" });
      const mo = virtualOut() ? monitorOut() : null; // senza cavo l'uscita predefinita è già quella giusta
      if (mo?.id && mo.id !== "default" && pv.ctx.setSinkId) {
        try { await pv.ctx.setSinkId(mo.id); } catch (e) { NATIVE.log("uscita dell'anteprima:", e?.message || e); }
      }
    }
    if (pv.ctx.state === "suspended") await pv.ctx.resume();
    return pv.ctx;
  }
  function rendered() {
    const key = snap();
    if (pv.key === key && pv.buf) return Promise.resolve(pv.buf);
    if (pv.rendering?.key === key) return pv.rendering.p;
    const p = renderEdit(buf, ed).then(b => { pv.buf = b; pv.key = key; return b; });
    pv.rendering = { key, p };
    return p;
  }
  function stopSrc() {
    if (pv.src) { pv.src.onended = null; try { pv.src.stop(); } catch { /* già fermo */ } }
    pv.src = null;
  }
  function stopPreview() {
    playToken++;
    stopSrc();
    previewBtn.innerHTML = I.play_s + T("ed_play");
    draw();
  }
  let playToken = 0;
  async function play(fromSrc) {
    const token = ++playToken;
    const [ctx, r] = await Promise.all([previewCtx(), rendered()]);
    if (token !== playToken) return; // nel frattempo è arrivata un'altra richiesta
    stopSrc();
    let pos = srcToFullOut(ed, fromSrc);
    if (pos >= r.duration - 0.01) pos = 0;
    const src = ctx.createBufferSource();
    pv.gain = ctx.createGain(); pv.gain.gain.value = st.volume / 100;
    src.buffer = r; src.connect(pv.gain); pv.gain.connect(ctx.destination);
    // con una parte da ripetere l'anteprima la ripete, per sentire bene il punto di ripresa
    const lp = loopPoints(ed);
    if (lp) { src.loop = true; src.loopStart = lp[0]; src.loopEnd = lp[1]; if (pos > lp[1]) pos = lp[0]; }
    src.start(0, pos);
    pv.src = src; pv.t0 = ctx.currentTime - pos;
    src.onended = () => { if (pv.src === src) { pv.src = null; cursor = ed.start; stopPreview(); } };
    previewBtn.innerHTML = I.stop + T("ed_stop");
    (function anim() {
      if (pv.src !== src) return;
      if (drag?.kind !== "cursor") {
        let el = ctx.currentTime - pv.t0;
        if (lp && el > lp[1]) el = lp[0] + (el - lp[0]) % (lp[1] - lp[0]);
        cursor = fullOutToSrc(ed, el); follow();
      }
      draw(); requestAnimationFrame(anim);
    })();
  }
  const togglePlay = () => pv.src ? stopPreview() : play(cursor < ed.start || cursor >= ed.end - 0.01 ? ed.start : cursor);

  // ogni modifica: ridisegna e, se sta suonando, riparte dal punto in cui era
  let reTimer = 0;
  function changed() {
    cursor = Math.max(ed.start, Math.min(ed.end, cursor));
    draw();
    if (pv.src) { clearTimeout(reTimer); reTimer = setTimeout(() => pv.src && play(cursor), 150); }
  }

  // --- taglio automatico dei silenzi all'inizio e alla fine
  function trimSilence() {
    const d = buf.getChannelData(0), thr = 0.02 * globalMax;
    let a = 0, b = d.length - 1;
    while (a < b && Math.abs(d[a]) < thr) a++;
    while (b > a && Math.abs(d[b]) < thr) b--;
    const pad = 0.02 * buf.sampleRate;
    beginEdit();
    ed.start = Math.max(0, (a - pad) / buf.sampleRate);
    ed.end = Math.min(DUR, (b + pad) / buf.sampleRate);
    endEdit(); changed();
  }

  function close() {
    stopPreview();
    clearTimeout(reTimer);
    pv.ctx?.close().catch(() => {});
    removeEventListener("resize", onResize);
    removeEventListener("keydown", onKey);
    back.remove();
  }
  const onResize = () => draw();
  const onKey = e => {
    if (recording || searchOpen) return;
    if (e.key === "Escape") return close();
    const el = document.activeElement;
    const typing = (el.tagName === "INPUT" && !["range", "checkbox"].includes(el.type)) || el.tagName === "TEXTAREA";
    if (typing) return;
    if (e.key === " ") { e.preventDefault(); togglePlay(); }
    else if ((e.key === "Delete" || e.key === "Backspace") && region && adv()) { e.preventDefault(); cutRegion(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && adv()) { e.preventDefault(); doUndo(); }
  };
  addEventListener("resize", onResize);
  addEventListener("keydown", onKey);

  back.addEventListener("click", async e => {
    if (e.target === back) return close();
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (a === "preview") togglePlay();
    if (a === "zoom-in") zoomAt(cursor >= view.a && cursor <= view.a + view.d ? cursor : view.a + view.d / 2, 0.5);
    if (a === "zoom-out") zoomAt(view.a + view.d / 2, 2);
    if (a === "zoom-fit") setView(0, DUR);
    if (a === "cut") cutRegion();
    if (a === "selvol") applySelVol();
    if (a === "loop" && region) { beginEdit(); ed.loop = [...region]; endEdit(); region = null; changed(); }
    if (a === "unloop") { beginEdit(); ed.loop = null; endEdit(); changed(); }
    if (a === "undo") doUndo();
    if (a === "reset") {
      beginEdit(); Object.assign(ed, { start: 0, end: DUR }, structuredClone(EDIT_DEF)); endEdit();
      region = null; syncFx(); changed();
    }
    if (a === "silence") trimSilence();
    if (a === "cancel") close();
    if (a === "save") {
      const btn = e.target.closest("button"); btn.disabled = true;
      stopPreview();
      const name = st.name.trim() || "Suono";
      const out = await renderEdit(buf, ed);
      const wav = encodeWav(out);
      const rec = {
        id: existing?.id || crypto.randomUUID(),
        order: existing?.order ?? sounds.length,
        name, icon: st.icon,
        blob: wav,                        // versione montata, quella che si suona
        source: existing?.source || file, // originale, così si può rimontare
        trim: { start: ed.start, end: ed.end },
        edit: Object.fromEntries(Object.keys(EDIT_DEF).map(k => [k, ed[k]])),
        loopPts: loopPoints(ed),          // parte da ripetere, in secondi del suono montato (null = tutto)
        duration: out.duration,
        volume: st.volume,                // 0–200 % (sopra 100 il suono può distorcere: voluto, "earrape")
        mode: st.mode,                    // restart · pause · stop · overlap
        opts: { ...st.opts },             // { stopOthers, muteOthers, muteVoice, loop }
        hotkey: st.hotkey,                // null = predefinita, "none", oppure ["ControlLeft","Numpad1"]
        key: st.key,                      // modalità pagina: null = predefinito, "none", oppure "Numpad1"
        createdAt: existing?.createdAt || new Date().toISOString(),
      };
      await db.put(rec);
      buffers.delete(rec.id);
      stopSound(rec.id);
      await loadSounds();
      curPage = pageOf(rec.order);
      close();
      renderBoard();
      if (panelId === rec.id) openPanel(rec.id);
      toast(T("t_saved"));
    }
  });

  syncFx();
  previewBtn.innerHTML = I.play_s + T("ed_play");
  requestAnimationFrame(draw);
}

// ------------------------------------------------------------ montaggio ---
// Un suono montato = parte scelta del file (start–end) meno le sezioni tagliate, con dissolvenze
// in entrata/uscita e velocità (cambia anche il tono, come un disco più veloce o più lento).
const EDIT_DEF = {
  cuts: [], gains: [], loop: null,        // tagli, volume per tratti [a, b, %], parte da ripetere [a, b]
  fadeIn: 0, fadeOut: 0, speed: 1, pitch: 0, pad: 0,
  reverse: false, normalize: false, radio: false,
  bass: 0, drive: 0, echoMix: 0, echoTime: 0.25, echoFb: 35, revMix: 0, revTime: 2,
};
// cursori degli effetti: def = valore "spento" (always = parametro sempre attivo, senza azzeramento)
const FX = [
  { k: "fadeIn", g: "time", min: 0, max: 5, step: 0.05, unit: "s", def: 0 },
  { k: "fadeOut", g: "time", min: 0, max: 5, step: 0.05, unit: "s", def: 0 },
  { k: "speed", g: "time", min: 0.25, max: 4, step: 0.01, unit: "×", def: 1, log: true },
  { k: "pitch", g: "time", min: -12, max: 12, step: 0.5, unit: "", def: 0 },
  { k: "pad", g: "time", min: 0, max: 5, step: 0.05, unit: "s", def: 0 },
  { k: "bass", g: "color", min: 0, max: 24, step: 0.5, unit: "dB", def: 0 },
  { k: "drive", g: "color", min: 0, max: 100, step: 1, unit: "%", def: 0 },
  { k: "echoMix", g: "space", min: 0, max: 100, step: 1, unit: "%", def: 0 },
  { k: "echoTime", g: "space", min: 0.05, max: 1, step: 0.01, unit: "s", def: 0.25, always: true },
  { k: "echoFb", g: "space", min: 0, max: 90, step: 1, unit: "%", def: 35, always: true },
  { k: "revMix", g: "space", min: 0, max: 100, step: 1, unit: "%", def: 0 },
  { k: "revTime", g: "space", min: 0.3, max: 6, step: 0.1, unit: "s", def: 2, always: true },
];
const FX_CHECKS = ["reverse", "normalize", "radio"];
function fxHTML() {
  const row = f => `<label class="fx"><span>${T("fx_" + f.k)}</span>
    <input type="range" min="${f.log ? -2 : f.min}" max="${f.log ? 2 : f.max}" step="${f.log ? 0.01 : f.step}" data-fx="${f.k}">
    <input type="number" min="${f.min}" max="${f.max}" step="${f.step}" data-fxn="${f.k}"><em>${f.unit}</em>
    ${f.always ? "<i></i>" : `<button class="fx-reset" type="button" data-fxreset="${f.k}" title="${T("ed_reset")}">${I.refresh}</button>`}</label>`;
  const check = (k, tip = "") => `<label class="fx-check" ${tip ? `title="${esc(tip)}"` : ""}><input type="checkbox" data-fxc="${k}"> ${T("fx_" + k)}</label>`;
  const grp = (g, extra = "") => `<fieldset class="fx-grp"><legend>${T("fxg_" + g)}</legend>${FX.filter(f => f.g === g).map(row).join("")}${extra}</fieldset>`;
  return grp("time", `<div class="fx-checks">${check("reverse")}${check("normalize", T("fx_normalize_tip"))}</div>`) +
    grp("color", `<div class="fx-checks">${check("radio")}</div>`) + grp("space");
}
// parti che restano, in secondi del file originale
function editSegments(ed) {
  const cuts = (ed.cuts || []).map(([a, b]) => [Math.max(a, ed.start), Math.min(b, ed.end)])
    .filter(([a, b]) => b > a).sort((p, q) => p[0] - q[0]);
  const segs = [];
  let t = ed.start;
  for (const [a, b] of cuts) { if (a > t) segs.push([t, a]); t = Math.max(t, b); }
  if (ed.end > t) segs.push([t, ed.end]);
  return segs;
}
const editLength = ed => editSegments(ed).reduce((s, [a, b]) => s + b - a, 0) / (ed.speed || 1);
// tempo nel suono montato → tempo nel file originale, e il contrario
function outToSrc(ed, o) {
  const sp = ed.speed || 1, segs = editSegments(ed);
  let acc = 0;
  for (const [a, b] of segs) { const d = (b - a) / sp; if (o <= acc + d) return a + Math.max(0, o - acc) * sp; acc += d; }
  return segs.at(-1)?.[1] ?? ed.start;
}
function srcToOut(ed, t) {
  const sp = ed.speed || 1;
  let acc = 0;
  for (const [a, b] of editSegments(ed)) { if (t < a) return acc; if (t <= b) return acc + (t - a) / sp; acc += (b - a) / sp; }
  return acc;
}
// tempo nel suono finale (con silenzio iniziale e "al contrario") ↔ tempo nel file originale
function fullOutToSrc(ed, o) {
  const L = editLength(ed);
  let c = Math.max(0, Math.min(L, o - (ed.pad || 0)));
  if (ed.reverse) c = L - c;
  return outToSrc(ed, c);
}
function srcToFullOut(ed, t) {
  const L = editLength(ed);
  let c = srcToOut(ed, t);
  if (ed.reverse) c = L - c;
  return c + (ed.pad || 0);
}
// parte da ripetere in secondi del suono finale, oppure null
function loopPoints(ed) {
  if (!ed.loop) return null;
  const a = srcToFullOut(ed, ed.loop[0]), b = srcToFullOut(ed, ed.loop[1]);
  const p = [Math.min(a, b), Math.max(a, b)];
  return p[1] - p[0] > 0.01 ? p : null;
}
// durata della coda di eco e riverbero
function fxTail(ed) {
  let t = 0;
  if (ed.echoMix > 0) {
    const fb = ed.echoFb / 100, reps = fb > 0.01 ? Math.ceil(Math.log(0.001) / Math.log(fb)) : 1;
    t = Math.max(t, Math.min(8, ed.echoTime * (reps + 1)));
  }
  if (ed.revMix > 0) t = Math.max(t, ed.revTime);
  return t;
}
// Cambio di durata senza cambiare il tono (WSOLA): finestre di 21 ms sovrapposte, ognuna
// spostata di poco per combaciare con la precedente. Serve al cambio di tono a velocità invariata.
function stretch(chans, outLen) {
  const inLen = chans[0].length, W = 1024, Hs = W / 2, tol = 256;
  if (inLen < W * 2) {
    return chans.map(d => {
      const o = new Float32Array(outLen);
      for (let i = 0; i < outLen; i++) o[i] = d[Math.min(inLen - 1, Math.floor(i * inLen / outLen))];
      return o;
    });
  }
  const Ha = Hs * inLen / outLen;
  const win = new Float32Array(W);
  for (let i = 0; i < W; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / W);
  const mono = chans.length > 1 ? chans[0].map((v, i) => v + chans[1][i]) : chans[0];
  const outs = chans.map(() => new Float32Array(outLen + W)), wsum = new Float32Array(outLen + W);
  let prev = 0;
  for (let k = 0; k * Hs < outLen; k++) {
    const op = k * Hs, nominal = Math.min(inLen - W, Math.round(k * Ha));
    let best = nominal;
    const nat = prev + Hs; // continuazione naturale della finestra precedente
    if (k > 0 && nat + W <= inLen) {
      let bc = -Infinity;
      const lo = Math.max(0, nominal - tol), hi = Math.min(inLen - W, nominal + tol);
      for (let c = lo; c <= hi; c += 2) {
        let sum = 0;
        for (let i = 0; i < Hs; i += 4) sum += mono[c + i] * mono[nat + i];
        if (sum > bc) { bc = sum; best = c; }
      }
    }
    for (let ch = 0; ch < chans.length; ch++) {
      const o = outs[ch], d = chans[ch];
      for (let i = 0; i < W; i++) o[op + i] += d[best + i] * win[i];
    }
    for (let i = 0; i < W; i++) wsum[op + i] += win[i];
    prev = best;
  }
  return outs.map(o => {
    const r = new Float32Array(outLen);
    for (let i = 0; i < outLen; i++) r[i] = wsum[i] > 0.05 ? o[i] / wsum[i] : 0;
    return r;
  });
}
// curva della distorsione: 0 = pulito, 100 = saturazione forte
function driveCurve(d) {
  const k = d / 100 * 60, n = 2048, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); }
  return c;
}
// risposta di una stanza: rumore che si spegne (sempre uguale, così l'anteprima è identica al salvato)
function reverbImpulse(ctx, secs) {
  const len = Math.max(1, Math.round(secs * ctx.sampleRate)), b = ctx.createBuffer(2, len, ctx.sampleRate);
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x3fffffff) - 1;
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = rnd() * Math.exp(-6.9 * i / len);
  }
  return b;
}
// il montaggio vero e proprio, a 48 kHz:
// 1) parti rimaste con velocità e tono · 2) al contrario · 3) volume per tratti, dissolvenze, effetti · 4) normalizza
async function renderEdit(buf, ed) {
  ed = { ...EDIT_DEF, ...ed };
  const SR = 48000, ch = Math.min(2, buf.numberOfChannels);
  const sp = ed.speed || 1, pr = 2 ** ((ed.pitch || 0) / 12), rate = sp * pr;
  const segs = editSegments(ed), L = Math.max(1 / SR, editLength(ed));
  const off = new OfflineAudioContext(ch, Math.max(1, Math.round(L / pr * SR)), SR);
  const X = 0.004; // 4 ms di raccordo a ogni taglio: niente "click"
  let t = 0;
  segs.forEach(([a, b], i) => {
    const d = (b - a) / rate, x = Math.min(X, d / 2);
    const src = off.createBufferSource();
    src.buffer = buf; src.playbackRate.value = rate;
    const g = off.createGain();
    src.connect(g); g.connect(off.destination);
    if (i > 0) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + x); }
    if (i < segs.length - 1) { g.gain.setValueAtTime(1, t + d - x); g.gain.linearRampToValueAtTime(0, t + d); }
    src.start(t, a, b - a);
    t += d;
  });
  const body = await off.startRendering();
  let chans = [...Array(ch)].map((_, c) => body.getChannelData(c));
  if (pr !== 1) chans = stretch(chans, Math.max(1, Math.round(L * SR))); // il tono resta cambiato, la durata torna giusta
  if (ed.reverse) chans = chans.map(d => d.slice().reverse());

  const n = chans[0].length, Lc = n / SR, pad = ed.pad || 0;
  const off2 = new OfflineAudioContext(ch, Math.max(1, Math.round((pad + Lc + fxTail(ed)) * SR)), SR);
  const b2 = off2.createBuffer(ch, n, SR);
  chans.forEach((d, c) => b2.copyToChannel(d, c));
  const src = off2.createBufferSource();
  src.buffer = b2;
  const sec = off2.createGain(), fade = off2.createGain();
  src.connect(sec); sec.connect(fade);
  // volume per tratti (5 ms di raccordo)
  const R = 0.005;
  const gains = (ed.gains || []).map(([a, b, v]) => {
    let x = srcToOut(ed, a), y = srcToOut(ed, b);
    if (ed.reverse) [x, y] = [Lc - y, Lc - x];
    return [pad + x, pad + y, v / 100];
  }).filter(([x, y]) => y - x > 0.002).sort((p, q) => p[0] - q[0]);
  for (const [x, y, v] of gains) {
    sec.gain.setValueAtTime(1, Math.max(0, x - R)); sec.gain.linearRampToValueAtTime(v, x);
    sec.gain.setValueAtTime(v, Math.max(x, y - R)); sec.gain.linearRampToValueAtTime(1, y);
  }
  const fi = Math.min(ed.fadeIn || 0, Lc / 2), fo = Math.min(ed.fadeOut || 0, Lc / 2);
  if (fi > 0) { fade.gain.setValueAtTime(0, pad); fade.gain.linearRampToValueAtTime(1, pad + fi); }
  if (fo > 0) { fade.gain.setValueAtTime(1, Math.max(pad + fi, pad + Lc - fo)); fade.gain.linearRampToValueAtTime(0, pad + Lc); }
  let node = fade;
  const chain = f => { node.connect(f); node = f; };
  if (ed.bass > 0) {
    const f = off2.createBiquadFilter(); f.type = "lowshelf"; f.frequency.value = 120; f.gain.value = ed.bass; chain(f);
  }
  if (ed.radio) {
    const hp = off2.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 400; hp.Q.value = 0.9; chain(hp);
    const lp = off2.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3200; lp.Q.value = 0.9; chain(lp);
    const pk = off2.createBiquadFilter(); pk.type = "peaking"; pk.frequency.value = 1700; pk.gain.value = 6; chain(pk);
  }
  if (ed.drive > 0) {
    const ws = off2.createWaveShaper(); ws.curve = driveCurve(ed.drive); ws.oversample = "4x"; chain(ws);
  }
  node.connect(off2.destination);
  if (ed.echoMix > 0) {
    const dl = off2.createDelay(2), fb = off2.createGain(), wet = off2.createGain();
    dl.delayTime.value = ed.echoTime; fb.gain.value = Math.min(0.9, ed.echoFb / 100); wet.gain.value = ed.echoMix / 100;
    node.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(off2.destination);
  }
  if (ed.revMix > 0) {
    const cv = off2.createConvolver(), wet = off2.createGain();
    cv.buffer = reverbImpulse(off2, ed.revTime); wet.gain.value = ed.revMix / 100;
    node.connect(cv); cv.connect(wet); wet.connect(off2.destination);
  }
  src.start(pad);
  const out = await off2.startRendering();
  if (ed.normalize) {
    let peak = 0;
    for (let c = 0; c < out.numberOfChannels; c++) for (const v of out.getChannelData(c)) { const a = Math.abs(v); if (a > peak) peak = a; }
    if (peak > 1e-4) {
      const k = 0.944 / peak; // −0,5 dB
      for (let c = 0; c < out.numberOfChannels; c++) { const d = out.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= k; }
    }
  }
  return out;
}

const asDataURL = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });

// ------------------------------------------------ ricerca GIF / immagini ---
// KLIPY. La chiave arriva da config.local.js (escluso da git); senza chiave si vedono risultati di esempio.
const KLIPY_KEY = String(window.VIBES_CONFIG?.klipyKey || "").trim();
let searchOpen = false;
async function searchGifs(q, kind) {
  const key = KLIPY_KEY;
  if (!key) return { demo: true, items: demoResults(q) };
  // documentazione: docs.klipy.com › GIF/Sticker Search API (locale = codice paese ISO 3166)
  const url = `https://api.klipy.com/api/v1/${encodeURIComponent(key)}/${kind}/search?q=${encodeURIComponent(q)}` +
    `&per_page=24&page=1&customer_id=${S.customerId}&locale=${LANG === "it" ? "it" : "us"}&content_filter=medium`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("klipy " + r.status);
  const j = await r.json();
  return { items: (j.data?.data || []).map(it => ({ slug: it.slug, kind, q,
    thumb: it.file?.sm?.gif?.url || it.file?.xs?.gif?.url, full: it.file?.md?.gif?.url || it.file?.sm?.gif?.url, title: it.title })) };
}
// Klipy chiede di segnalare quale GIF è stata scelta (migliora i risultati, nessun dato personale)
function registerShare(it) {
  const key = KLIPY_KEY;
  if (!key) return;
  fetch(`https://api.klipy.com/api/v1/${encodeURIComponent(key)}/${it.kind}/share/${encodeURIComponent(it.slug)}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customer_id: S.customerId, q: it.q }),
  }).catch(() => { /* non essenziale */ });
}
function demoResults(q) {
  const pals = [["#ff3fa4", "#22e4ff"], ["#b34dff", "#ff3fa4"], ["#22e4ff", "#5b2bff"], ["#ff8a3d", "#ff3fa4"],
    ["#00d1a0", "#22e4ff"], ["#ff3fa4", "#ffd23f"], ["#5b2bff", "#22e4ff"], ["#ff4d6d", "#b34dff"]];
  const emo = ["🔥", "😂", "💥", "😎", "🎉", "👀", "💀", "🚀"];
  return pals.map(([a, b], i) => {
    const c = document.createElement("canvas"); c.width = c.height = 200;
    const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 200, 200);
    gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 200, 200);
    g.font = "80px Segoe UI Emoji"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(emo[i], 100, 88);
    g.font = "bold 20px Segoe UI"; g.fillStyle = "#fff"; g.fillText((q || "VibeS").slice(0, 14), 100, 160);
    const url = c.toDataURL("image/png");
    return { thumb: url, full: url, title: q };
  });
}
function openImageSearch(initial) {
  return new Promise(resolve => {
    searchOpen = true;
    let kind = "gifs";
    const back = h(`<div class="modal-back"><div class="modal search">
      <h2>${T("srch_title")}</h2>
      <p class="file">${T("srch_sub")}</p>
      <div class="search-row">
        <input type="text" data-f="q" value="${esc(initial)}" placeholder="${T("srch_ph")}" spellcheck="false">
        <div class="seg"><button data-kind="gifs" class="sel">${T("srch_gif")}</button><button data-kind="stickers">${T("srch_sticker")}</button></div>
        <button class="btn primary" data-a="go">${I.search}</button>
      </div>
      <p class="note" data-msg></p>
      <div class="results"></div>
      <div class="powered">Powered by KLIPY</div>
      <div class="modal-foot"><button class="btn secondary" data-a="cancel">${T("cancel")}</button></div>
    </div></div>`);
    $("#modalRoot").append(back);
    const qIn = back.querySelector('[data-f="q"]'), res = back.querySelector(".results"), msg = back.querySelector("[data-msg]");
    let seq = 0;
    async function run() {
      const my = ++seq;
      msg.textContent = T("srch_loading"); res.innerHTML = "";
      try {
        const r = await searchGifs(qIn.value.trim() || initial, kind);
        if (my !== seq) return;
        msg.textContent = r.demo ? T("srch_demo") : r.items.length ? "" : T("srch_empty");
        res.innerHTML = r.items.filter(it => it.thumb).map((it, i) =>
          `<button data-pick="${i}" title="${esc(it.title || "")}"><img src="${it.thumb}" alt="" loading="lazy"></button>`).join("");
        res._items = r.items.filter(it => it.thumb);
      } catch {
        if (my === seq) msg.textContent = T("srch_err");
      }
    }
    function done(v) {
      searchOpen = false;
      removeEventListener("keydown", onKey, true);
      back.remove();
      resolve(v);
    }
    const onKey = e => { if (e.key === "Escape") { e.stopImmediatePropagation(); done(null); } };
    addEventListener("keydown", onKey, true);
    qIn.addEventListener("keydown", e => { if (e.key === "Enter") run(); });
    back.addEventListener("click", e => {
      if (e.target === back) return done(null);
      const k = e.target.closest("[data-kind]");
      if (k) { kind = k.dataset.kind; back.querySelectorAll("[data-kind]").forEach(b => b.classList.toggle("sel", b === k)); return run(); }
      const pick = e.target.closest("[data-pick]");
      if (pick) {
        const it = res._items[+pick.dataset.pick];
        if (it.slug) registerShare(it);
        return done(it.full);
      }
      const a = e.target.closest("[data-a]")?.dataset.a;
      if (a === "go") run();
      if (a === "cancel") done(null);
    });
    run();
    qIn.focus(); qIn.select();
  });
}

// ritaglia l'immagine al centro in un quadrato (piccola, così l'archivio resta leggero)
function squareImage(file, size) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const s = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      URL.revokeObjectURL(img.src);
      res(c.toDataURL("image/webp", 0.85));
    };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}

// taglia + converte a 48 kHz + codifica WAV PCM 16 bit
async function renderWav(buf, start, end) {
  return encodeWav(await renderEdit(buf, { start, end, ...EDIT_DEF }));
}
// WAV 16 bit 48 kHz, al massimo 2 canali
function encodeWav(out) {
  const SR = out.sampleRate, ch = Math.min(2, out.numberOfChannels), len = out.length;
  const data = new DataView(new ArrayBuffer(44 + len * ch * 2));
  const w = (o, s) => [...s].forEach((c, i) => data.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); data.setUint32(4, 36 + len * ch * 2, true); w(8, "WAVE");
  w(12, "fmt "); data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true);
  data.setUint32(24, SR, true); data.setUint32(28, SR * ch * 2, true); data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true);
  w(36, "data"); data.setUint32(40, len * ch * 2, true);
  const chans = [...Array(ch)].map((_, c) => out.getChannelData(c));
  let o = 44;
  for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) {
    const v = Math.max(-1, Math.min(1, chans[c][i]));
    data.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2;
  }
  return new Blob([data], { type: "audio/wav" });
}

// --------------------------------------------------------- impostazioni ---
function card(title, sub, body) {
  return `<section class="card"><h2>${title}</h2><p class="card-sub">${sub}</p>${body}</section>`;
}
function row(label, sub, ctl, extra = "") {
  return `<div class="row ${extra}"><div class="lbl"><b>${label}</b><span>${sub}</span></div><div class="ctl">${ctl}</div></div>`;
}
const toggle = (key) => `<label class="toggle"><input type="checkbox" data-s="${key}" ${S[key] ? "checked" : ""}><span></span></label>`;
const slider = (key, max = 100) => `<input type="range" min="0" max="${max}" data-s="${key}" value="${S[key]}"><span class="val" data-v="${key}">${S[key]}%</span>`;

// VB-CABLE si installa come uscita predefinita di Windows: allora non si sente più nulla
function winDefaultWarn() {
  if (!winDefaultOut || !isVirtualOut(winDefaultOut)) return "";
  return `<div class="vmic"><div class="vmic-text">${T("win_default_virtual", { d: esc(shortDev(winDefaultOut)) })}</div>
    ${NATIVE.app ? `<div class="vmic-btns"><button class="btn primary" data-a="win-fix">${esc(T("win_fix", { d: shortDev(monitorOut().label || "") }))}</button>
      <button class="btn secondary" data-a="win-sound">${T("win_sound")}</button></div>` : ""}</div>`;
}

// pannello del microfono virtuale: manca VB-CABLE → istruzioni · trovato → rinomina · pronto
function vmicPanel() {
  const hasOut = outs.some(o => VIRTUAL_RE.test(o.label));
  if (!NATIVE.app) return hasOut ? "" :
    `<div class="vb-warn"><p>${T("vb_missing")}</p><button class="btn primary" data-a="vbcable">${I.download}${T("vb_get")}</button></div>`;
  if (!cable?.installed && !hasOut) return `<div class="vmic">
      <div class="vmic-text">${T("vmic_steps")}<p class="vb-credit">${T("vb_credit")}</p></div>
      <div class="vmic-btns"><button class="btn primary" data-a="vb-install"${cableBusy ? " disabled" : ""}>${I.download}${T("vb_install")}</button>
        <button class="btn secondary" data-a="vbcable">${T("vb_site")}</button>
        <button class="btn secondary" data-a="vmic-check">${I.refresh}${T("vmic_check")}</button></div></div>`;
  if (cable?.installed && !cable.renamed) return `<div class="vmic">
      <div class="vmic-text">${T("vmic_found")}</div>
      <div class="vmic-btns"><button class="btn primary" data-a="vmic-rename">${I.mic}${T("vmic_rename")}</button></div></div>`;
  const m = cable?.installed ? cable.mic : (outs.find(o => VIRTUAL_RE.test(o.label))?.label || "").replace(/Input/i, "Output");
  return `<div class="vmic ok">
      <div class="vmic-text">${T("vmic_ready", { m: esc(shortDev(m)) })}</div>
      ${cable?.renamed ? `<div class="vmic-btns"><button class="btn secondary" data-a="vmic-restore">${T("vmic_restore")}</button></div>` : ""}</div>`;
}

function renderSettings() {
  const choice = (group, key, label, iconSvg = "") =>
    `<button class="choice ${iconSvg ? "" : "short"} ${S[group] === key ? "sel" : ""}" data-choice="${group}" data-key="${key}">${iconSvg}${label}</button>`;
  const wide = (group, key, label, sub) =>
    `<button class="choice wide ${S[group] === key ? "sel" : ""}" data-choice="${group}" data-key="${key}">${label}<span>${sub}</span></button>`;
  const miniGrid = l => { const [c, r] = l.split("x").map(Number);
    return `<div class="mini-grid" style="grid-template-columns:repeat(${c},9px)">${"<i></i>".repeat(c * r)}</div>`; };

  $("#settingsBody").innerHTML = [
    card(T("appearance"), T("appearance_sub"), `<div class="choices">
      ${choice("theme", "system", T("theme_system"), I.auto)}
      ${choice("theme", "light", T("theme_light"), I.sun)}
      ${choice("theme", "dark", T("theme_dark"), I.moon)}</div>`),
    card(T("language"), T("language_sub"), `<div class="choices">
      ${choice("language", "it", "Italiano")}${choice("language", "en", "English")}</div>`),
    card(T("audio"), T("audio_sub"),
      row(T("input_dev"), T("input_dev_sub"),
        `<select data-s="input"><option value="default">${esc(T("default_input"))}</option>
          ${mics.map(m => `<option value="${esc(m.id)}" ${m.id === S.input ? "selected" : ""}>${esc(m.label)}</option>`).join("")}</select>
         <button class="icon-btn" data-a="detect" title="${T("detect")}">${I.refresh}</button>`) +
      row(T("virtual_dev"), T("virtual_dev_sub"),
        `<select data-s="output">
          <option value="auto" ${!S.output || S.output === "auto" ? "selected" : ""}>${esc(T("out_auto", { d: (S.output === "none" || !outs.find(o => VIRTUAL_RE.test(o.label))) ? T("out_auto_none") : shortDev(outs.find(o => VIRTUAL_RE.test(o.label)).label) }))}</option>
          ${outs.map(o => `<option value="${esc(o.id)}" ${o.id === S.output ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
          <option value="none" ${S.output === "none" ? "selected" : ""}>${esc(T("out_none"))}</option></select>`) +
      vmicPanel() +
      (NATIVE.app && cable?.installed ? row(T("vmic_def"), T("vmic_def_sub"), toggle("vmicDefault")) : "") +
      (NATIVE.app && cable?.installed ? row(T("excl"), T("excl_sub") + (S.exclusive && (cableX || cableXFail)
        ? `<br><b>${cableX ? T("excl_on", { f: esc(cableX.format) }) : T("excl_fail", { e: esc(cableXFail) })}</b>` : ""), toggle("exclusive")) : "") +
      winDefaultWarn() +
      row(T("monitor"), T("monitor_sub"), toggle("monitor")) +
      (S.monitor ? row(T("mon_out"), T("mon_out_sub"),
        `<select data-s="monOut">
          <option value="auto" ${!S.monOut || S.monOut === "auto" ? "selected" : ""}>${esc(T("mon_auto", { d: shortDev(monitorOut().label || "—") }))}</option>
          ${outs.filter(o => !isVirtualOut(o.label)).map(o => `<option value="${esc(o.id)}" ${o.id === S.monOut ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`) : "") +
      row(T("mic_vol"), T("mic_vol_sub"), slider("micVol", 200)) +
      row(T("mic_level"), T("mic_level_sub"),
        `<div class="meter" id="micMeter" data-state="silent"><i></i><b></b><s></s></div><span class="val meter-val" id="micDb">${T("lvl_silent")}</span>`) +
      row(T("sfx_vol"), "", slider("sfxVol"))),
    card(T("noise"), T("noise_sub"),
      row(T("noise_enable"), T("noise_enable_sub"), toggle("noise")) +
      (S.noise ? row(T("nr_mode"), T("nr_mode_sub"), `<div class="choices">
        ${choice("nrMode", "strong", T("nr_strong"))}${choice("nrMode", "max", T("nr_max"))}</div>`) : "")),
    card(T("board"), T("board_sub"), `<div class="choices">
      ${LAYOUTS.map(l => choice("layout", l, l.replace("x", " × "), miniGrid(l))).join("")}</div>`),
    card(T("shortcuts"), T("shortcuts_sub"), `<div class="choices" style="margin-bottom:14px">
      ${wide("hkMode", "page", T("mode_page"), T("mode_page_sub"))}
      ${wide("hkMode", "unique", T("mode_unique"), T("mode_unique_sub"))}</div>` +
      (S.hkMode === "page" ? `<p class="hk-note" style="margin:0 0 12px">${T("act_home_note")}</p>` : "") +
      row(T("hk_reset_all"), T("hk_reset_all_sub"), `<button class="btn secondary" data-a="hk-reset">${I.refresh}${T("hk_default")}</button>`)),
    card(T("startup"), T("startup_sub"),
      row(T("autostart"), T("autostart_sub"), toggle("autostart")) +
      row(T("minimized"), T("minimized_sub"), toggle("minimized"))),
    (NATIVE.app ? card(T("upd"), T("upd_sub"),
      row(T("upd_state"), updText(), updBusy ? `<button class="btn secondary" disabled>${I.refresh}${T(upd?.newer ? "upd_now" : "upd_check")}</button>`
        : upd?.newer ? `<button class="btn primary" data-a="upd-now">${I.download}${T("upd_now")}</button>`
        : `<button class="btn secondary" data-a="upd-check">${I.refresh}${T("upd_check")}</button>`) +
      row(T("upd_auto"), T("upd_auto_sub"), toggle("updAuto"))) : ""),
    card(T("info"), T("info_sub"), `<div class="info">
      <p>${NATIVE.app ? T("info1", { p: `<button class="path-link" data-a="open-data" title="${esc(T("open_folder"))}"><code>${esc(dataDir)}</code></button>` }) : T("info1_web")}</p>
      <p>${T("info2")}</p><p>${T("info3")}</p><p>${T(NATIVE.app ? "info4_app" : "info4")}</p>
      ${appBuild ? `<p class="build">${T("build", { v: appBuild[0], d: new Date(appBuild[1] * 1000).toLocaleString(LANG === "en" ? "en-GB" : "it-IT", { dateStyle: "short", timeStyle: "short" }) })}</p>` : ""}</div>`),
  ].join("");
}

$("#settingsBody").addEventListener("click", async e => {
  const b = e.target.closest("[data-choice]");
  if (b) {
    const { choice: group, key } = b.dataset;
    if (group === "layout") return setLayout(key);
    S[group] = key; save();
    if (group === "nrMode") applyRouting();
    if (group === "theme") applyTheme();
    if (group === "language") { LANG = key; renderStatic(); }
    renderSettings(); renderBoard(); sizeBoard();
    return;
  }
  if (e.target.closest('[data-a="hk-reset"]')) {
    for (const s of sounds) { s.hotkey = null; s.key = null; await db.put(s); }
    renderBoard(); toast(T("t_hk_reset"));
  }
  if (e.target.closest('[data-a="detect"]')) { await listMics(true); renderSettings(); renderHeader(); applyRouting(); }
  if (e.target.closest('[data-a="vb-install"]')) await installCable();
  if (e.target.closest('[data-a="vbcable"]')) NATIVE.openUrl("https://vb-audio.com/Cable/");
  if (e.target.closest('[data-a="vmic-check"]')) { await Promise.all([listMics(false), checkCable()]); renderSettings(); renderHeader(); applyRouting(); }
  if (e.target.closest('[data-a="vmic-rename"]')) await renameCable(false);
  if (e.target.closest('[data-a="win-sound"]')) NATIVE.openUrl("ms-settings:sound");
  if (e.target.closest('[data-a="win-fix"]')) {
    const d = monitorOut().label;
    try { await NATIVE.invoke("set_default_output", { label: d }); toast(T("t_win_fixed", { d: shortDev(d) })); }
    catch (err) { NATIVE.log("uscita predefinita non cambiata:", String(err)); NATIVE.openUrl("ms-settings:sound"); }
    await listMics(false); renderSettings(); applyRouting();
  }
  if (e.target.closest('[data-a="upd-check"]')) await checkUpdate(false);
  if (e.target.closest('[data-a="upd-now"]')) await updateNow();
  if (e.target.closest('[data-a="open-data"]')) NATIVE.invoke("open_data_dir").catch(e => NATIVE.log("cartella non aperta:", String(e)));
  if (e.target.closest('[data-a="vmic-restore"]')) await renameCable(true);
});
$("#settingsBody").addEventListener("input", e => {
  const k = e.target.dataset.s;
  if (!k) return;
  if (e.target.type === "checkbox") S[k] = e.target.checked;
  else if (e.target.type === "range") { S[k] = +e.target.value; $(`[data-v="${k}"]`).textContent = S[k] + "%"; }
  else S[k] = e.target.value;
  if (k === "input") { S.inputLabel = mics.find(m => m.id === S.input)?.label || ""; micMissingLogged = false; }
  save();
  if (k === "sfxVol" && sfxGain) sfxGain.gain.value = S.sfxVol / 100;
  if (k === "micVol") applyGains();
  if (k === "noise" || k === "output" || k === "monitor") renderSettings();
  if (k === "noise" || k === "input") renderHeader();
  if (k === "vmicDefault") syncVmicDefault().then(() => applyRouting());
  if (k === "exclusive") { cableXBlocked = false; cableXFail = ""; applyRouting().then(() => renderSettings()); }
  if (["output", "input", "noise", "monitor", "monOut"].includes(k)) { audio(); applyRouting(); }
  if (k === "autostart" || k === "minimized") syncAutostart();
  if (k === "updAuto" && S.updAuto) checkUpdate(true);
});

// ---------------------------------------------------------- aggiornamenti ---
// (vedi src-tauri/src/updater.rs) · upd = ultima risposta: { current, latest, newer, ready, size, notes, page }
let upd = null, updBusy = false, updErr = "", updPct = -1;
function updText() {
  const c = appBuild?.[0] || "";
  if (updBusy && updPct >= 0) return T("upd_dl", { v: esc(upd?.latest || ""), p: updPct });
  if (updBusy) return T("upd_checking");
  if (updErr) return T("upd_err", { e: esc(updErr) });
  if (!upd) return T("upd_unknown", { v: esc(c) });
  if (!upd.newer) return T("upd_latest", { v: esc(upd.current) });
  return T(upd.ready ? "upd_ready" : "upd_avail", { v: esc(upd.latest), c: esc(upd.current) });
}
// pallino sull'icona delle impostazioni quando c'è una versione nuova
function updBadge() {
  document.querySelector('.nav-btn[data-page="settings"]')?.classList.toggle("has-dot", !!upd?.newer);
}
async function runUpd(cmd) {
  updBusy = true; updErr = ""; renderSettings();
  try { upd = await NATIVE.invoke(cmd); return upd; }
  catch (e) { updErr = String(e?.message || e); NATIVE.log("aggiornamento:", cmd, updErr); return null; }
  finally { updBusy = false; updPct = -1; updBadge(); renderSettings(); }
}
// auto = all'avvio: controlla e, se c'è una versione nuova, la scarica senza disturbare
async function checkUpdate(auto) {
  if (!NATIVE.app || updBusy) return;
  const r = await runUpd("update_check");
  if (r?.newer) NATIVE.log("aggiornamento disponibile:", r.latest);
  if (auto && r?.newer && !r.ready && S.updAuto) await runUpd("update_download");
  if (auto) updErr = ""; // all'avvio un controllo fallito (es. niente rete) non si segnala
  renderSettings();
}
async function updateNow() {
  if (updBusy) return;
  if (!upd?.ready) { const r = await runUpd("update_download"); if (!r?.ready) { if (updErr) toast(T("t_upd_fail", { e: updErr })); return; } }
  // prima si salvano le impostazioni, poi l'app si chiude e l'installer la riapre aggiornata
  save();
  await db.setKv("settings", { ...S }).catch(() => {});
  toast(T("t_upd_installing"));
  NATIVE.log("installo l'aggiornamento", upd.latest);
  await new Promise(r => setTimeout(r, 1200));
  try { await NATIVE.invoke("update_install"); }
  catch (e) { updErr = String(e?.message || e); toast(T("t_upd_fail", { e: updErr })); renderSettings(); }
}
NATIVE.listen("vibes-update-progress", ([done, total]) => {
  const p = total ? Math.min(99, Math.floor(done / total * 100)) : 0;
  if (p !== updPct) { updPct = p; renderSettings(); }
});

// ---------------------------------------------------------------- eventi ---
document.querySelectorAll(".nav-btn[data-page]").forEach(b => b.addEventListener("click", () => showPage(b.dataset.page)));
$("#powerBtn").addEventListener("click", () => NATIVE.app ? NATIVE.invoke("quit") : toast(T("t_quit")));
$("#stopAll").addEventListener("click", stopAll);
$("#chipNoise").addEventListener("click", () => { S.noise = !S.noise; save(); renderHeader(); renderSettings(); applyRouting(); });
$("#chipMic").addEventListener("click", () => showPage("settings"));
$("#layoutSeg").addEventListener("click", e => { const l = e.target.closest("[data-layout]")?.dataset.layout; if (l) setLayout(l); });

const board = $("#board");
board.addEventListener("click", e => {
  if (suppressClick || moveSt) return;
  const more = e.target.closest("[data-more]");
  if (more) { e.stopPropagation(); const s = sounds.find(x => x.id === more.dataset.more); const r = more.getBoundingClientRect(); return openCtx(s, r.left, r.bottom + 4); }
  if (e.target.closest("[data-add]")) return openAddModal();
  const t = e.target.closest(".tile.filled");
  if (!t) return;
  const s = sounds.find(x => x.id === t.dataset.id);
  trigger(s);
  if (panelId !== s.id) openPanel(s.id);
});
board.addEventListener("contextmenu", e => {
  const t = e.target.closest(".tile.filled");
  if (!t) return;
  e.preventDefault();
  openCtx(sounds.find(s => s.id === t.dataset.id), e.clientX, e.clientY);
});
// si può anche trascinare un file audio direttamente sul quadrato "+"
board.addEventListener("dragover", e => { const t = e.target.closest("[data-add]"); if (t) { e.preventDefault(); t.classList.add("drop"); } });
board.addEventListener("dragleave", e => e.target.closest("[data-add]")?.classList.remove("drop"));
board.addEventListener("drop", e => {
  const t = e.target.closest("[data-add]");
  if (!t) return;
  e.preventDefault(); t.classList.remove("drop");
  const f = e.dataTransfer.files[0];
  if (f) newFromFile(f);
});

// ----------------------------------------------------------------- avvio ---
// avvio con Windows: una voce nel registro dell'utente, aggiornata quando cambia l'impostazione
let dataDir = "", appBuild = null;
function syncAutostart() {
  if (NATIVE.app) NATIVE.invoke("set_autostart", { enabled: !!S.autostart, minimized: !!S.minimized }).catch(e => console.warn(e));
}
(async () => {
  applyTheme();
  if (NATIVE.app) dataDir = await NATIVE.invoke("data_dir").catch(() => "");
  if (NATIVE.app) appBuild = await NATIVE.invoke("app_build").catch(() => null);
  // copia sicura delle impostazioni: vince la più recente
  const kv = await db.getKv("settings").catch(() => null);
  if (kv && (kv.savedAt || 0) > (S.savedAt || 0)) { Object.assign(S, kv); migrate(); LANG = S.language; applyTheme(); localStorage.setItem("vibes.settings", JSON.stringify(S)); }
  else if (!kv) save();
  await Promise.all([listMics(NATIVE.app), checkCable()]); // nell'app il permesso al microfono è già concesso
  syncAutostart();
  await loadSounds();
  renderStatic();
  renderSettings();
  renderBoard();
  showPage("home");
  NATIVE.log("avvio", { versione: appBuild?.[0] || "prova", suoni: sounds.length, scorciatoie: S.hkMode });
  if (NATIVE.app) setTimeout(async () => NATIVE.log("tasti globali:", await NATIVE.invoke("keys_status")), 1500);
  await syncVmicDefault();
  if (NATIVE.app) audio(); // nell'app il microfono va subito all'uscita virtuale, senza aspettare un clic
  if (NATIVE.app && S.updAuto) setTimeout(() => checkUpdate(true), 8000);
})();
