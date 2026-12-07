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

pub fn start(app: AppHandle) {
    let (tx, rx) = channel::<KeyEvent>();
    if TX.set(tx).is_err() {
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
    std::thread::spawn(|| unsafe {
        // l'hook funziona finché questo thread gira il suo ciclo di messaggi
        let module = GetModuleHandleW(None).ok().map(|m| HINSTANCE(m.0));
        if SetWindowsHookExW(WH_KEYBOARD_LL, Some(hook), module, 0).is_err() {
            STATUS.store(-1, Ordering::Relaxed);
            return;
        }
        STATUS.store(1, Ordering::Relaxed);
        let mut msg = MSG::default();
        while GetMessageW(&mut msg, None, 0, 0).as_bool() {
            let _ = TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
    });
}
