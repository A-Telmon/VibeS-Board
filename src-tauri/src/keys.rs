// Tasti globali: un hook di tastiera di basso livello (WH_KEYBOARD_LL) vede ogni tasto anche
// quando VibeS Board non è in primo piano e distingue Ctrl sinistro da destro.
// I tasti NON vengono bloccati: arrivano comunque al gioco o al programma attivo.
// Ogni pressione viene mandata all'interfaccia come evento "vibes-key"; è lì che si decide
// se corrisponde a un suono (stessa logica della bozza).
use std::sync::mpsc::{channel, Sender};
use std::sync::atomic::{AtomicI32, Ordering};
use std::sync::OnceLock;

use serde::Serialize;
use tauri::{AppHandle, Emitter};
use windows::Win32::Foundation::{HINSTANCE, LPARAM, LRESULT, WPARAM};
use windows::Win32::System::LibraryLoader::GetModuleHandleW;
use windows::Win32::UI::WindowsAndMessaging::{
    CallNextHookEx, DispatchMessageW, GetMessageW, SetWindowsHookExW, TranslateMessage,
    HC_ACTION, KBDLLHOOKSTRUCT, LLKHF_EXTENDED, MSG, WH_KEYBOARD_LL, WM_KEYDOWN, WM_KEYUP,
    WM_SYSKEYDOWN, WM_SYSKEYUP,
};

#[derive(Clone, Serialize)]
struct KeyEvent {
    vk: u32,
    sc: u32,
    ext: bool,
    down: bool,
    // tasti davvero premuti adesso (codici virtuali): se un rilascio si è perso, per esempio
    // mentre era in primo piano una finestra da amministratore, l'interfaccia lo scopre da qui.
    // None se Windows non conferma nemmeno il tasto appena premuto: allora l'elenco non è affidabile
    // (succede con alcuni giochi) e l'interfaccia non lo usa
    held: Option<Vec<u32>>,
}

/// Tasti fisicamente premuti in questo momento.
fn pressed_now() -> Vec<u32> {
    use windows::Win32::UI::Input::KeyboardAndMouse::GetAsyncKeyState;
    // 0x01-0x06 sono i tasti del mouse: non servono
    (0x08u32..=0xFE).filter(|&vk| unsafe { GetAsyncKeyState(vk as i32) } as u16 & 0x8000 != 0).collect()
}

static TX: OnceLock<Sender<KeyEvent>> = OnceLock::new();
// 0 = in avvio · 1 = hook attivo · -1 = Windows ha rifiutato l'hook
static STATUS: AtomicI32 = AtomicI32::new(0);

/// Stato dei tasti globali, per il registro della versione di prova.
#[tauri::command]
pub fn keys_status() -> &'static str {
    match STATUS.load(Ordering::Relaxed) {
        1 => "attivi",
        -1 => "non disponibili",
        _ => "in avvio",
    }
}

unsafe extern "system" fn hook(code: i32, wparam: WPARAM, lparam: LPARAM) -> LRESULT {
    if code == HC_ACTION as i32 {
        let k = &*(lparam.0 as *const KBDLLHOOKSTRUCT);
        let msg = wparam.0 as u32;
        let down = msg == WM_KEYDOWN || msg == WM_SYSKEYDOWN;
        let up = msg == WM_KEYUP || msg == WM_SYSKEYUP;
        if down || up {
            if let Some(tx) = TX.get() {
                // il callback deve restare velocissimo: si passa tutto a un altro thread
                let _ = tx.send(KeyEvent {
                    vk: k.vkCode,
                    sc: k.scanCode,
                    ext: k.flags.0 & LLKHF_EXTENDED.0 != 0,
                    down,
                    held: None,
                });
            }
        }
    }
    CallNextHookEx(None, code, wparam, lparam)
}

// ------------------------------------------------ giochi da amministratore ---
// Windows non passa i tasti di una finestra avviata come amministratore all'hook di un programma
// normale: con un gioco (o il suo launcher) da amministratore in primo piano le scorciatoie tacciono.
// Si controlla la finestra in primo piano e si avvisa l'interfaccia, che propone di riavviare
// VibeS Board come amministratore.

/// true se il processo ha il token "elevato". Se il token non si può nemmeno leggere,
/// il processo è quasi certamente più protetto del nostro: lo si conta come elevato.
fn process_elevated(pid: u32) -> bool {
    use windows::Win32::Foundation::{CloseHandle, HANDLE};
    use windows::Win32::Security::{GetTokenInformation, TokenElevation, TOKEN_ELEVATION, TOKEN_QUERY};
    use windows::Win32::System::Threading::{OpenProcess, OpenProcessToken, PROCESS_QUERY_LIMITED_INFORMATION};
    unsafe {
        let Ok(proc_) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) else { return true };
        let mut token = HANDLE::default();
        let ok = OpenProcessToken(proc_, TOKEN_QUERY, &mut token).is_ok();
        let _ = CloseHandle(proc_);
        if !ok {
            return true;
        }
        let mut el = TOKEN_ELEVATION::default();
        let mut len = 0u32;
        let r = GetTokenInformation(
            token,
            TokenElevation,
            Some(&mut el as *mut _ as *mut _),
            std::mem::size_of::<TOKEN_ELEVATION>() as u32,
            &mut len,
        );
        let _ = CloseHandle(token);
        r.is_ok() && el.TokenIsElevated != 0
    }
}

fn process_name(pid: u32) -> String {
    use windows::core::PWSTR;
    use windows::Win32::Foundation::CloseHandle;
    use windows::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION,
    };
    unsafe {
        let Ok(h) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid) else { return String::new() };
        let mut buf = [0u16; 1024];
        let mut n = buf.len() as u32;
        let ok = QueryFullProcessImageNameW(h, PROCESS_NAME_WIN32, PWSTR(buf.as_mut_ptr()), &mut n).is_ok();
        let _ = CloseHandle(h);
        if !ok {
            return String::new();
        }
        let path = String::from_utf16_lossy(&buf[..n as usize]);
        path.rsplit('\\').next().unwrap_or_default().to_string()
    }
}

/// VibeS Board stessa è avviata come amministratore?
#[tauri::command]
pub fn keys_elevated_self() -> bool {
    process_elevated(std::process::id())
}

#[derive(Clone, Serialize)]
struct ElevatedFg {
    exe: String,
}

/// Ogni secondo e mezzo guarda chi è in primo piano; avvisa una volta per processo.
fn watch_foreground(app: AppHandle) {
    use windows::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowThreadProcessId};
    if keys_elevated_self() {
        return; // da amministratore i tasti arrivano da tutti
    }
    std::thread::spawn(move || {
        let me = std::process::id();
        let mut last = 0u32;
        let mut warned: Vec<u32> = Vec::new();
        loop {
            std::thread::sleep(std::time::Duration::from_millis(1500));
            let mut pid = 0u32;
            unsafe {
                let w = GetForegroundWindow();
                if w.0.is_null() {
                    continue;
                }
                GetWindowThreadProcessId(w, Some(&mut pid));
            }
            if pid == 0 || pid == last || pid == me {
                last = pid;
                continue;
            }
            last = pid;
            if warned.contains(&pid) || !process_elevated(pid) {
                continue;
            }
            warned.push(pid);
            let exe = process_name(pid);
            // Gestione attività, Editor del Registro ecc.: non sono giochi, non si disturba
            let lower = exe.to_lowercase();
            if ["taskmgr.exe", "regedit.exe", "mmc.exe", "consent.exe", "cmd.exe", "powershell.exe", "pwsh.exe", "windowsterminal.exe", ""]
                .contains(&lower.as_str())
            {
                continue;
            }
            let _ = app.emit("vibes-elevated-fg", ElevatedFg { exe });
        }
    });
}

/// Riavvia VibeS Board come amministratore (una conferma di Windows). La nuova copia aspetta
/// che questa si chiuda (--after-exit), poi parte normalmente.
#[tauri::command]
pub fn restart_as_admin(app: AppHandle) -> Result<(), String> {
    use windows::core::{w, PCWSTR};
    use windows::Win32::UI::Shell::ShellExecuteW;
    use windows::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let file: Vec<u16> = exe.as_os_str().to_string_lossy().encode_utf16().chain([0]).collect();
    let r = unsafe { ShellExecuteW(None, w!("runas"), PCWSTR(file.as_ptr()), w!("--after-exit"), None, SW_SHOWNORMAL) };
    // ShellExecute riesce se restituisce un valore maggiore di 32
    if r.0 as isize <= 32 {
        return Err("annullato".into());
    }
    app.exit(0);
    Ok(())
}

pub fn start(app: AppHandle) {
    watch_foreground(app.clone());
    let (tx, rx) = channel::<KeyEvent>();
    if TX.set(tx.clone()).is_err() {
        return;
    }
    std::thread::spawn(move || {
        for mut ev in rx {
            if ev.down {
                // lo stato dei tasti si aggiorna un attimo dopo l'hook: si aspetta che mostri il tasto appena premuto
                let mut snap = pressed_now();
                for _ in 0..4 {
                    if snap.contains(&ev.vk) {
                        break;
                    }
                    std::thread::sleep(std::time::Duration::from_millis(2));
                    snap = pressed_now();
                }
                ev.held = snap.contains(&ev.vk).then_some(snap);
            }
            let _ = app.emit("vibes-key", ev);
        }
    });
    std::thread::spawn(move || listen_helper(tx));
}

// ------------------------------------------------------ processo di ascolto ---
// Un hook installato da VibeS Board smette di ricevere i tasti (e li toglie anche agli altri
// programmi) quando in primo piano c'è la sua stessa finestra con la WebView: succede a ogni hook
// rimesso dopo l'avvio. Per questo l'hook vive in una seconda copia del programma, senza finestre
// (vibes-board.exe --key-hook <pid>), che manda i tasti su stdout, una riga per tasto.

/// Avvia il processo di ascolto e ne legge i tasti; se si chiude lo riavvia.
/// Se non parte proprio, l'hook gira qui dentro come prima.
fn listen_helper(tx: Sender<KeyEvent>) {
    use std::io::BufRead;
    use std::os::windows::process::CommandExt;
    use std::process::{Command, Stdio};
    const CREATE_NO_WINDOW: u32 = 0x0800_0000;
    let Ok(exe) = std::env::current_exe() else { return hook_thread() };
    let mut failures = 0;
    loop {
        let child = Command::new(&exe)
            .args(["--key-hook", &std::process::id().to_string()])
            .stdin(Stdio::null())
            .stdout(Stdio::piped())
            .stderr(Stdio::null())
            .creation_flags(CREATE_NO_WINDOW)
            .spawn();
        let Ok(mut child) = child else {
            return hook_thread();
        };
        let started = std::time::Instant::now();
        if let Some(out) = child.stdout.take() {
            for line in std::io::BufReader::new(out).lines() {
                let Ok(line) = line else { break };
                match line.as_str() {
                    "ok" => STATUS.store(1, Ordering::Relaxed),
                    "err" => STATUS.store(-1, Ordering::Relaxed),
                    _ => {
                        if let Some(ev) = parse_event(&line) {
                            let _ = tx.send(ev);
                        }
                    }
                }
            }
        }
        let _ = child.wait();
        // si è chiuso: si riparte; se muore subito di continuo, si torna all'hook interno
        failures = if started.elapsed() < std::time::Duration::from_secs(5) { failures + 1 } else { 0 };
        if failures >= 3 {
            return hook_thread();
        }
        std::thread::sleep(std::time::Duration::from_millis(500));
    }
}

/// "vk sc ext down" → tasto
fn parse_event(line: &str) -> Option<KeyEvent> {
    let mut it = line.split(' ').map(|x| x.parse::<u32>().ok());
    Some(KeyEvent { vk: it.next()??, sc: it.next()??, ext: it.next()?? != 0, down: it.next()?? != 0, held: None })
}

/// Il processo di ascolto (vibes-board.exe --key-hook <pid>): installa l'hook e scrive i tasti
/// su stdout. Si chiude da solo quando si chiude VibeS Board.
pub fn helper_main(parent: u32) -> i32 {
    use std::io::Write;
    use windows::Win32::System::Threading::{OpenProcess, WaitForSingleObject, INFINITE, PROCESS_SYNCHRONIZE};
    match unsafe { OpenProcess(PROCESS_SYNCHRONIZE, false, parent) } {
        Ok(h) => {
            let h = h.0 as isize;
            std::thread::spawn(move || {
                unsafe { WaitForSingleObject(windows::Win32::Foundation::HANDLE(h as _), INFINITE) };
                std::process::exit(0);
            });
        }
        Err(_) => return 1, // VibeS Board non c'è già più
    }
    let (tx, rx) = channel::<KeyEvent>();
    let _ = TX.set(tx);
    std::thread::spawn(move || {
        let mut out = std::io::stdout().lock();
        let mut said = 0;
        loop {
            // lo stato dell'hook, appena noto
            let st = STATUS.load(Ordering::Relaxed);
            if st != said {
                said = st;
                if writeln!(out, "{}", if st == 1 { "ok" } else { "err" }).and_then(|_| out.flush()).is_err() {
                    std::process::exit(0);
                }
            }
            match rx.recv_timeout(std::time::Duration::from_millis(200)) {
                Ok(ev) => {
                    let line = format!("{} {} {} {}", ev.vk, ev.sc, ev.ext as u8, ev.down as u8);
                    if writeln!(out, "{line}").and_then(|_| out.flush()).is_err() {
                        std::process::exit(0); // VibeS Board ha chiuso il collegamento
                    }
                }
                Err(std::sync::mpsc::RecvTimeoutError::Timeout) => {}
                Err(_) => std::process::exit(0),
            }
        }
    });
    hook_thread();
    1
}

/// Thread dell'hook: lo installa e gira il ciclo di messaggi finché l'app è aperta.
fn hook_thread() {
    unsafe {
        use windows::Win32::System::Threading::{GetCurrentThread, SetThreadPriority, THREAD_PRIORITY_TIME_CRITICAL};
        use windows::Win32::UI::WindowsAndMessaging::{SetTimer, UnhookWindowsHookEx, WM_TIMER};
        // Windows toglie per sempre, senza dirlo, un hook che una volta risponde in ritardo
        // (succede quando un gioco occupa il processore): da lì nessun tasto arriva più.
        // Per questo il thread ha la priorità massima e l'hook viene rimesso ogni 3 secondi.
        let _ = SetThreadPriority(GetCurrentThread(), THREAD_PRIORITY_TIME_CRITICAL);
        let module = GetModuleHandleW(None).ok().map(|m| HINSTANCE(m.0));
        let Ok(mut current) = SetWindowsHookExW(WH_KEYBOARD_LL, Some(hook), module, 0) else {
            STATUS.store(-1, Ordering::Relaxed);
            return;
        };
        STATUS.store(1, Ordering::Relaxed);
        SetTimer(None, 0, 3000, None);
        let mut msg = MSG::default();
        while GetMessageW(&mut msg, None, 0, 0).as_bool() {
            if msg.message == WM_TIMER {
                // prima il nuovo, poi si toglie il vecchio: nessun buco in cui un tasto va perso
                // (un doppione nell'istante del cambio l'interfaccia lo tratta come tasto tenuto premuto)
                if let Ok(fresh) = SetWindowsHookExW(WH_KEYBOARD_LL, Some(hook), module, 0) {
                    let _ = UnhookWindowsHookEx(current);
                    current = fresh;
                }
                continue;
            }
            let _ = TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn elevation() {
        // i test girano senza privilegi: noi no, il processo di sistema (pid 4) sì
        assert!(!process_elevated(std::process::id()));
        assert!(process_elevated(4));
        assert!(process_name(std::process::id()).ends_with(".exe"));
    }

    fn tap(vk: u16) {
        use windows::Win32::UI::Input::KeyboardAndMouse::{SendInput, INPUT, INPUT_0, INPUT_KEYBOARD, KEYBDINPUT, KEYEVENTF_KEYUP, VIRTUAL_KEY};
        let key = |flags| INPUT {
            r#type: INPUT_KEYBOARD,
            Anonymous: INPUT_0 { ki: KEYBDINPUT { wVk: VIRTUAL_KEY(vk), dwFlags: flags, ..Default::default() } },
        };
        unsafe { SendInput(&[key(Default::default()), key(KEYEVENTF_KEYUP)], std::mem::size_of::<INPUT>() as i32) };
    }

    // l'hook rimesso ogni 3 secondi continua a ricevere i tasti, una volta sola ciascuno.
    // Usa F24 (0x87), che nessun programma usa. Va lanciato a mano: --ignored
    #[test]
    #[ignore]
    fn hook_survives_reinstall() {
        let (tx, rx) = channel::<KeyEvent>();
        TX.set(tx).ok();
        std::thread::spawn(hook_thread);
        std::thread::sleep(std::time::Duration::from_millis(500));
        let count = |rx: &std::sync::mpsc::Receiver<KeyEvent>| rx.try_iter().filter(|e| e.vk == 0x87 && e.down).count();
        for round in 0..3 {
            tap(0x87);
            std::thread::sleep(std::time::Duration::from_millis(300));
            assert_eq!(count(&rx), 1, "giro {round}");
            std::thread::sleep(std::time::Duration::from_millis(3200)); // c'è stata una reinstallazione
        }
    }

    #[test]
    fn event_line() {
        let e = parse_event("162 29 0 1").unwrap();
        assert_eq!((e.vk, e.sc, e.ext, e.down), (162, 29, false, true));
        assert!(parse_event("ok").is_none());
        assert!(parse_event("1 2 3").is_none());
    }
}
