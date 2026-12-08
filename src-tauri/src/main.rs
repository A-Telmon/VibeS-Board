// VibeS Board — app per Windows (Tauri 2).
// L'interfaccia è la stessa della bozza (cartella `prototipo/`); qui ci sono solo le parti
// che il browser non può fare: tasti globali, area di notifica, avvio con Windows, YouTube.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod cable;
mod cableout;
mod cablesetup;
mod defmic;
mod keys;
mod updater;
mod youtube;

use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager, RunEvent, WindowEvent};

const RUN_KEY: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
const RUN_NAME: &str = "VibeS Board";

fn show_main(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
}

/// Avviata da Windows all'accesso con l'opzione "ridotta": resta nell'area di notifica.
fn started_minimized() -> bool {
    std::env::args().any(|a| a == "--minimized")
}

#[tauri::command]
fn show_window(app: AppHandle) {
    show_main(&app);
}

#[tauri::command]
fn quit(app: AppHandle) {
    app.exit(0);
}

/// Versione e momento della build (secondi dal 1970), per le impostazioni.
#[tauri::command]
fn app_build() -> (String, u64) {
    (env!("CARGO_PKG_VERSION").to_string(), env!("VIBES_BUILD").parse().unwrap_or(0))
}

/// Segnale "VibeS Board è aperta", usato da `--quit`: se non c'è niente da chiudere non si apre l'app.
const RUNNING_MUTEX: windows::core::PCWSTR = windows::core::w!(r"Local\VibeSBoard.Running");

fn already_running() -> bool {
    use windows::Win32::Foundation::CloseHandle;
    use windows::Win32::System::Threading::{OpenMutexW, SYNCHRONIZATION_SYNCHRONIZE};
    match unsafe { OpenMutexW(SYNCHRONIZATION_SYNCHRONIZE, false, RUNNING_MUTEX) } {
        Ok(h) => {
            let _ = unsafe { CloseHandle(h) };
            true
        }
        Err(_) => false,
    }
}

#[tauri::command]
fn launch_minimized() -> bool {
    started_minimized()
}

/// Avvio con Windows: una voce in HKCU\...\Run (niente privilegi di amministratore).
#[tauri::command]
fn set_autostart(enabled: bool, minimized: bool) -> Result<(), String> {
    use winreg::enums::{HKEY_CURRENT_USER, KEY_SET_VALUE};
    let run = winreg::RegKey::predef(HKEY_CURRENT_USER)
        .open_subkey_with_flags(RUN_KEY, KEY_SET_VALUE)
        .map_err(|e| e.to_string())?;
    if enabled {
        let exe = std::env::current_exe().map_err(|e| e.to_string())?;
        let mut cmd = format!("\"{}\"", exe.display());
        if minimized {
            cmd.push_str(" --minimized");
        }
        run.set_value(RUN_NAME, &cmd).map_err(|e| e.to_string())
    } else {
        match run.delete_value(RUN_NAME) {
            Err(e) if e.kind() != std::io::ErrorKind::NotFound => Err(e.to_string()),
            _ => Ok(()),
        }
    }
}

/// Cartella dove WebView2 tiene i dati dell'app (suoni e impostazioni).
#[tauri::command]
fn data_dir(app: AppHandle) -> String {
    app.path()
        .app_local_data_dir()
        .map(|p| p.display().to_string())
        .unwrap_or_default()
}

/// Registro per la versione di prova: %LOCALAPPDATA%\com.atelmon.vibesboard\vibes.log
/// (errori e stato dell'audio, utile quando qualcosa non va). Si azzera oltre 1 MB.
#[tauri::command]
fn log_line(app: AppHandle, line: String) {
    use std::io::Write;
    let Ok(dir) = app.path().app_local_data_dir() else { return };
    let _ = std::fs::create_dir_all(&dir);
    let path = dir.join("vibes.log");
    if std::fs::metadata(&path).map(|m| m.len() > 1_000_000).unwrap_or(false) {
        let _ = std::fs::remove_file(&path);
    }
    let secs = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(path) {
        let line: String = line.chars().take(2000).collect();
        let _ = writeln!(f, "[{secs}] {line}");
    }
}

/// Apre in Esplora file la cartella con suoni e impostazioni.
#[tauri::command]
fn open_data_dir(app: AppHandle) -> Result<(), String> {
    let dir = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    std::process::Command::new("explorer")
        .arg(dir)
        .spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

/// Apre nel browser predefinito solo indirizzi noti (pagina di VB-CABLE, sito del progetto).
#[tauri::command]
fn open_url(url: String) -> Result<(), String> {
    const ALLOWED: [&str; 3] = [
        "https://vb-audio.com/",
        "https://github.com/A-Telmon/",
        "https://a-telmon.github.io/",
    ];
    // impostazioni audio di Windows (per cambiare l'uscita predefinita)
    if !ALLOWED.iter().any(|p| url.starts_with(p)) && url != "ms-settings:sound" {
        return Err("indirizzo non consentito".into());
    }
    std::process::Command::new("explorer")
        .arg(&url)
        .spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

/// WebView2 chiede il permesso per il microfono: l'interfaccia è nostra (file locali dell'app),
/// quindi si concede il microfono e basta, senza finestre di conferma a ogni avvio.
fn allow_microphone(app: &AppHandle) {
    use webview2_com::Microsoft::Web::WebView2::Win32::{
        COREWEBVIEW2_PERMISSION_KIND, COREWEBVIEW2_PERMISSION_KIND_MICROPHONE,
        COREWEBVIEW2_PERMISSION_STATE_ALLOW,
    };
    use webview2_com::PermissionRequestedEventHandler;
    let Some(win) = app.get_webview_window("main") else { return };
    let _ = win.with_webview(|wv| unsafe {
        let Ok(core) = wv.controller().CoreWebView2() else { return };
        let handler = PermissionRequestedEventHandler::create(Box::new(|_, args| {
            if let Some(args) = args {
                let mut kind = COREWEBVIEW2_PERMISSION_KIND::default();
                args.PermissionKind(&mut kind)?;
                if kind == COREWEBVIEW2_PERMISSION_KIND_MICROPHONE {
                    args.SetState(COREWEBVIEW2_PERMISSION_STATE_ALLOW)?;
                }
            }
            Ok(())
        }));
        let mut token = Default::default();
        let _ = core.add_PermissionRequested(&handler, &mut token);
    });
}

fn main() {
    // processo di ascolto dei tasti globali (vedi keys.rs): niente finestre, niente "una sola istanza"
    let args: Vec<String> = std::env::args().collect();
    if let Some(i) = args.iter().position(|a| a == "--key-hook") {
        let parent = args.get(i + 1).and_then(|p| p.parse().ok()).unwrap_or(0);
        std::process::exit(keys::helper_main(parent));
    }
    // copia avviata come amministratore solo per rinominare VB-CABLE: lo fa ed esce subito,
    // prima del controllo "una sola istanza"
    if let Some(code) = cable::handle_cli() {
        std::process::exit(code);
    }
    // installazione/configurazione/rimozione di VB-CABLE chiesta dal wizard: lo fa ed esce
    if let Some(code) = cablesetup::handle_cli() {
        std::process::exit(code);
    }
    // aggiornamento dall'app: aspetta che quella aperta si chiuda, poi avvia l'installer
    if let Some(code) = updater::handle_cli(already_running) {
        std::process::exit(code);
    }
    // riavvio come amministratore chiesto dall'app: aspetta che la copia normale si chiuda
    if std::env::args().any(|a| a == "--after-exit") {
        let t = std::time::Instant::now();
        while already_running() && t.elapsed() < std::time::Duration::from_secs(15) {
            std::thread::sleep(std::time::Duration::from_millis(200));
        }
        std::thread::sleep(std::time::Duration::from_millis(300));
    }
    // --quit (usato dall'installer prima di aggiornare): chiude quella aperta, altrimenti non fa niente
    if std::env::args().any(|a| a == "--quit") && !already_running() {
        std::process::exit(0);
    }
    tauri::Builder::default()
        // una sola VibeS Board alla volta: riaprirla porta in primo piano quella già attiva
        // con --quit (es. prima di un aggiornamento) chiude quella già attiva in modo pulito,
        // così WebView2 salva su disco suoni e impostazioni
        .plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
            if args.iter().any(|a| a == "--quit") {
                app.exit(0);
            } else {
                show_main(app);
            }
        }))
        .setup(|app| {
            // resta aperto finché l'app è aperta (Windows lo chiude all'uscita)
            let _ = unsafe { windows::Win32::System::Threading::CreateMutexW(None, false, RUNNING_MUTEX) };
            let open = MenuItem::with_id(app, "open", "Apri VibeS Board", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Esci", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open, &quit])?;
            TrayIconBuilder::with_id("main")
                .icon(app.default_window_icon().cloned().expect("icona mancante"))
                .tooltip("VibeS Board")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, ev| match ev.id.as_ref() {
                    "open" => show_main(app),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, ev| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = ev
                    {
                        show_main(tray.app_handle());
                    }
                })
                .build(app)?;

            allow_microphone(app.handle());
            keys::start(app.handle().clone());

            if !started_minimized() {
                show_main(app.handle());
            }
            Ok(())
        })
        // la X chiude la finestra ma la soundboard resta attiva nell'area di notifica
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .invoke_handler(tauri::generate_handler![
            show_window,
            quit,
            launch_minimized,
            app_build,
            set_autostart,
            data_dir,
            open_url,
            open_data_dir,
            log_line,
            keys::keys_status,
            keys::keys_elevated_self,
            keys::restart_as_admin,
            youtube::yt_download,
            youtube::yt_take,
            cable::cable_status,
            cable::cable_rename,
            cablesetup::cable_install,
            cableout::cable_out_start,
            cableout::cable_out_stop,
            cableout::cable_out_status,
            defmic::vmic_default,
            defmic::set_default_output,
            updater::update_check,
            updater::update_download,
            updater::update_install
        ])
        .build(tauri::generate_context!())
        .expect("errore all'avvio di VibeS Board")
        .run(|app, event| {
            // alla chiusura (Esci, tasto in basso a sinistra, --quit) torna il microfono vero
            if let RunEvent::Exit = event {
                defmic::restore(app);
            }
        });
}
