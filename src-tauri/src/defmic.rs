#![allow(non_snake_case)] // i metodi di IPolicyConfig hanno i nomi dell'interfaccia di Windows
// "VibeS Board Mic" come microfono predefinito di Windows solo mentre l'app è aperta.
// All'avvio si ricorda il microfono predefinito vero (es. Wavo POD) e si mette al suo posto
// quello virtuale; alla chiusura si rimette quello vero. Così giochi e programmi che usano
// "il microfono predefinito" sentono la soundboard solo quando VibeS Board è accesa.
// Non serve spegnere i driver (richiederebbe la conferma da amministratore ogni volta).
//
// Windows non ha un'API pubblica per cambiare il dispositivo predefinito: si usa l'interfaccia
// IPolicyConfig, la stessa del pannello Audio, usata anche da programmi come EarTrumpet e SoundSwitch.
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};
use windows::core::{IUnknown, IUnknown_Vtbl, GUID, HRESULT, PCWSTR};
use windows::Win32::Devices::FunctionDiscovery::PKEY_Device_FriendlyName;
use windows::Win32::Media::Audio::{
    eCapture, eCommunications, eConsole, eMultimedia, eRender, ERole, IMMDevice, IMMDeviceEnumerator, DEVICE_STATE_ACTIVE,
};
use windows::Win32::System::Com::{CoCreateInstance, CoTaskMemFree, CLSCTX_ALL};

use crate::cable;

// si chiamano SetDefaultEndpoint e SetEndpointVisibility (cablesetup.rs): le altre servono a tenere giusto l'ordine dei metodi
#[windows_core::interface("f8679f50-850a-41cf-9c72-430f290290c8")]
pub(crate) unsafe trait IPolicyConfig: IUnknown {
    fn GetMixFormat(&self) -> HRESULT;
    fn GetDeviceFormat(&self) -> HRESULT;
    fn ResetDeviceFormat(&self) -> HRESULT;
    fn SetDeviceFormat(&self) -> HRESULT;
    fn GetProcessingPeriod(&self) -> HRESULT;
    fn SetProcessingPeriod(&self) -> HRESULT;
    fn GetShareMode(&self) -> HRESULT;
    fn SetShareMode(&self) -> HRESULT;
    fn GetPropertyValue(&self) -> HRESULT;
    fn SetPropertyValue(&self) -> HRESULT;
    fn SetDefaultEndpoint(&self, id: PCWSTR, role: ERole) -> HRESULT;
    pub(crate) fn SetEndpointVisibility(&self, id: PCWSTR, visible: windows_core::BOOL) -> HRESULT;
}
pub(crate) const CLSID_POLICY_CONFIG: GUID = GUID::from_u128(0x870af99c_171d_4f9e_af0d_e63df40c2bc9);

/// true se in questa sessione l'app ha messo il microfono virtuale come predefinito
static ACTIVE: AtomicBool = AtomicBool::new(false);

/// microfoni predefiniti veri da rimettere alla chiusura (salvati su file: sopravvivono a un crash)
#[derive(Serialize, Deserialize, Default)]
struct Saved {
    console: String,
    comm: String,
}

fn saved_path(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_local_data_dir().ok().map(|d| d.join("default-mic.json"))
}

fn read_saved(app: &AppHandle) -> Saved {
    saved_path(app)
        .and_then(|p| std::fs::read_to_string(p).ok())
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

unsafe fn id_of(dev: &IMMDevice) -> String {
    match dev.GetId() {
        Ok(p) => {
            let s = p.to_string().unwrap_or_default();
            CoTaskMemFree(Some(p.0 as *const _));
            s
        }
        Err(_) => String::new(),
    }
}

unsafe fn default_id(en: &IMMDeviceEnumerator, role: ERole) -> String {
    en.GetDefaultAudioEndpoint(eCapture, role).map(|d| id_of(&d)).unwrap_or_default()
}

unsafe fn is_active(en: &IMMDeviceEnumerator, id: &str) -> bool {
    let w = wide(id);
    en.GetDevice(PCWSTR(w.as_ptr()))
        .and_then(|d| d.GetState())
        .map(|s| s == DEVICE_STATE_ACTIVE)
        .unwrap_or(false)
}

unsafe fn set_default(id: &str, roles: &[ERole]) -> Result<(), String> {
    let policy: IPolicyConfig = CoCreateInstance(&CLSID_POLICY_CONFIG, None, CLSCTX_ALL).map_err(|e| e.to_string())?;
    let w = wide(id);
    for &r in roles {
        policy.SetDefaultEndpoint(PCWSTR(w.as_ptr()), r).ok().map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// Primo microfono vero attivo (non VB-CABLE), se quello salvato non c'è più.
unsafe fn first_real_mic(en: &IMMDeviceEnumerator, cable_id: &str) -> Option<String> {
    let col = en.EnumAudioEndpoints(eCapture, DEVICE_STATE_ACTIVE).ok()?;
    (0..col.GetCount().ok()?)
        .filter_map(|i| col.Item(i).ok())
        .map(|d| id_of(&d))
        .find(|id| id != cable_id)
}

fn turn_on(app: &AppHandle) -> Result<(), String> {
    unsafe {
        let en = cable::enumerator()?;
        let mic = cable::find(&en, eCapture).ok_or("VB-CABLE non trovato")?;
        let cable_id = id_of(&mic);
        let (console, comm) = (default_id(&en, eConsole), default_id(&en, eCommunications));
        // se il predefinito è già il cavo (es. l'app si era chiusa di colpo) si tiene il salvataggio vecchio
        if console != cable_id {
            let saved = Saved { comm: if comm == cable_id { console.clone() } else { comm }, console };
            if let Some(p) = saved_path(app) {
                if let Some(dir) = p.parent() {
                    let _ = std::fs::create_dir_all(dir);
                }
                let _ = std::fs::write(p, serde_json::to_string(&saved).unwrap_or_default());
            }
        }
        set_default(&cable_id, &[eConsole, eMultimedia, eCommunications])?;
        ACTIVE.store(true, Ordering::SeqCst);
        Ok(())
    }
}

/// Rimette il microfono vero. Chiamata alla chiusura dell'app.
pub fn restore(app: &AppHandle) {
    if ACTIVE.swap(false, Ordering::SeqCst) {
        let _ = restore_now(app);
    }
}

fn restore_now(app: &AppHandle) -> Result<(), String> {
    unsafe {
        let en = cable::enumerator()?;
        let cable_id = cable::find(&en, eCapture).map(|d| id_of(&d)).unwrap_or_default();
        let saved = read_saved(app);
        let pick = |id: &str| if !id.is_empty() && id != cable_id && is_active(&en, id) { Some(id.to_string()) } else { None };
        let console = pick(&saved.console).or_else(|| first_real_mic(&en, &cable_id)).ok_or("nessun microfono vero")?;
        let comm = pick(&saved.comm).unwrap_or_else(|| console.clone());
        set_default(&console, &[eConsole, eMultimedia])?;
        set_default(&comm, &[eCommunications])?;
        if let Some(p) = saved_path(app) {
            let _ = std::fs::remove_file(p);
        }
        Ok(())
    }
}

/// Nome del microfono vero (quello che VibeS Board deve ascoltare quando l'ingresso è
/// "predefinito": il predefinito di Windows a quel punto è il microfono virtuale).
fn real_default_name(app: &AppHandle) -> String {
    unsafe {
        let Ok(en) = cable::enumerator() else { return String::new() };
        let cable_id = cable::find(&en, eCapture).map(|d| id_of(&d)).unwrap_or_default();
        let saved = read_saved(app);
        let current = default_id(&en, eConsole);
        let id = if !saved.console.is_empty() && is_active(&en, &saved.console) {
            saved.console
        } else if current != cable_id {
            current
        } else {
            first_real_mic(&en, &cable_id).unwrap_or_default()
        };
        let w = wide(&id);
        en.GetDevice(PCWSTR(w.as_ptr())).map(|d| cable::read_str(&d, &PKEY_Device_FriendlyName)).unwrap_or_default()
    }
}

/// on = true: microfono virtuale predefinito finché l'app resta aperta · false: rimette quello vero.
/// Restituisce il nome del microfono vero da ascoltare.
#[tauri::command]
pub async fn vmic_default(app: AppHandle, on: bool) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        if on {
            turn_on(&app)?;
        } else if ACTIVE.swap(false, Ordering::SeqCst) {
            restore_now(&app)?;
        }
        Ok(real_default_name(&app))
    })
    .await
    .map_err(|e| e.to_string())?
}

/// Uscita predefinita di Windows su un dispositivo vero (quando VB-CABLE l'ha presa per sé).
/// `label` è il nome visto dall'interfaccia, es. "Altoparlanti (Wavo POD) (31b2:0011)".
#[tauri::command]
pub async fn set_default_output(label: String) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || unsafe {
        let en = cable::enumerator()?;
        let col = en.EnumAudioEndpoints(eRender, DEVICE_STATE_ACTIVE).map_err(|e| e.to_string())?;
        for i in 0..col.GetCount().map_err(|e| e.to_string())? {
            let Ok(d) = col.Item(i) else { continue };
            let name = cable::read_str(&d, &PKEY_Device_FriendlyName);
            if !name.is_empty() && label.starts_with(&name) {
                return set_default(&id_of(&d), &[eConsole, eMultimedia, eCommunications]);
            }
        }
        Err("dispositivo non trovato".into())
    })
    .await
    .map_err(|e| e.to_string())?
}
