// VB-CABLE come "tubo" del microfono virtuale.
// VB-CABLE lo scarica e installa l'installer o le impostazioni (vedi cablesetup.rs).
// Qui l'app lo riconosce e lo rinomina in Windows, così Discord e i giochi
// mostrano "VibeS Board Mic" invece di "CABLE Output".
// Si riconosce dal nome dell'interfaccia ("VB-Audio Virtual Cable"), che resta uguale anche
// dopo aver rinominato i dispositivi.
use serde::Serialize;
use windows::core::{PCWSTR, PWSTR};
use windows::Win32::Devices::FunctionDiscovery::{PKEY_DeviceInterface_FriendlyName, PKEY_Device_DeviceDesc};
use windows::Win32::Media::Audio::{
    eCapture, eRender, EDataFlow, IMMDevice, IMMDeviceEnumerator, MMDeviceEnumerator, DEVICE_STATE_ACTIVE,
};
use windows::Win32::System::Com::StructuredStorage::{PropVariantToStringAlloc, PROPVARIANT};
use windows::Win32::System::Com::{
    CoCreateInstance, CoInitializeEx, CoTaskMemAlloc, CoTaskMemFree, CLSCTX_ALL, COINIT_MULTITHREADED, STGM_READ, STGM_WRITE,
};
use windows::Win32::System::Variant::VT_LPWSTR;

pub(crate) const CABLE_IFACE: &str = "VB-Audio Virtual Cable";
pub const MIC_NAME: &str = "VibeS Board Mic";
const MIC_ORIG: &str = "CABLE Output";
const OUT_ORIG: &str = "CABLE Input";

#[derive(Serialize)]
pub struct CableStatus {
    pub(crate) installed: bool,
    mic: String,
    out: String,
    pub(crate) renamed: bool,
}

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

pub(crate) unsafe fn read_str(dev: &IMMDevice, key: &windows::Win32::Foundation::PROPERTYKEY) -> String {
    let Ok(store) = dev.OpenPropertyStore(STGM_READ) else { return String::new() };
    let Ok(v) = store.GetValue(key) else { return String::new() };
    match PropVariantToStringAlloc(&v) {
        Ok(p) => {
            let s = p.to_string().unwrap_or_default();
            CoTaskMemFree(Some(p.0 as *const _));
            s
        }
        Err(_) => String::new(),
    }
}

/// Il dispositivo di VB-CABLE per una direzione (eRender = "CABLE Input", eCapture = "CABLE Output").
/// VB-CABLE ha anche un'uscita a 16 canali ("CABLE In 16ch") sullo stesso cavo: si usa quella stereo.
pub(crate) unsafe fn find(en: &IMMDeviceEnumerator, flow: EDataFlow) -> Option<IMMDevice> {
    let col = en.EnumAudioEndpoints(flow, DEVICE_STATE_ACTIVE).ok()?;
    let mut fallback = None;
    for i in 0..col.GetCount().ok()? {
        let Ok(dev) = col.Item(i) else { continue };
        if read_str(&dev, &PKEY_DeviceInterface_FriendlyName) != CABLE_IFACE {
            continue;
        }
        let desc = read_str(&dev, &PKEY_Device_DeviceDesc).to_lowercase().replace(' ', "");
        if desc.contains("16ch") {
            fallback.get_or_insert(dev);
            continue;
        }
        return Some(dev);
    }
    if flow == eRender { None } else { fallback }
}

pub(crate) unsafe fn enumerator() -> Result<IMMDeviceEnumerator, String> {
    let _ = CoInitializeEx(None, COINIT_MULTITHREADED); // già inizializzato va bene lo stesso
    CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL).map_err(|e| e.to_string())
}

pub fn status() -> Result<CableStatus, String> {
    unsafe {
        let en = enumerator()?;
        let mic = find(&en, eCapture);
        let out = find(&en, eRender);
        let name = |d: &Option<IMMDevice>| d.as_ref().map(|d| read_str(d, &PKEY_Device_DeviceDesc)).unwrap_or_default();
        let (mic_name, out_name) = (name(&mic), name(&out));
        Ok(CableStatus {
            installed: mic.is_some() && out.is_some(),
            renamed: mic_name == MIC_NAME,
            mic: mic_name,
            out: out_name,
        })
    }
}

unsafe fn set_name(dev: &IMMDevice, name: &str) -> windows::core::Result<()> {
    let store = dev.OpenPropertyStore(STGM_WRITE)?;
    // Il testo va allocato con CoTaskMemAlloc: PROPVARIANT, quando esce di scena, chiama
    // PropVariantClear, che lo libera con CoTaskMemFree. (Prima puntava a un Vec di Rust, che
    // veniva così liberato due volte: il programma si chiudeva con "heap corruption", 0xC0000374,
    // e l'installer diceva che VB-CABLE non era installato anche se funzionava.)
    let text = wide(name);
    let p = CoTaskMemAlloc(text.len() * 2) as *mut u16;
    if p.is_null() {
        return Err(windows::Win32::Foundation::E_OUTOFMEMORY.into());
    }
    std::ptr::copy_nonoverlapping(text.as_ptr(), p, text.len());
    let mut v = PROPVARIANT::default();
    {
        let inner = &mut *v.Anonymous.Anonymous;
        inner.vt = VT_LPWSTR;
        inner.Anonymous.pwszVal = PWSTR(p);
    }
    let r = store.SetValue(&PKEY_Device_DeviceDesc, &v);
    if r.is_ok() {
        store.Commit()?;
    }
    r
}

/// Rinomina (o ripristina) i due dispositivi di VB-CABLE. Serve essere amministratore.
pub fn rename(restore: bool) -> Result<(), String> {
    unsafe {
        let en = enumerator()?;
        let (Some(mic), Some(out)) = (find(&en, eCapture), find(&en, eRender)) else {
            return Err("VB-CABLE non trovato".into());
        };
        // l'uscita resta «CABLE Input» (è il nome che l'app e le guide usano): si rinomina solo il microfono;
        // ripristinando si rimettono entrambi i nomi originali
        set_name(&mic, if restore { MIC_ORIG } else { MIC_NAME }).map_err(|e| e.to_string())?;
        if restore && read_str(&out, &PKEY_Device_DeviceDesc) != OUT_ORIG {
            set_name(&out, OUT_ORIG).map_err(|e| e.to_string())?;
        }
        Ok(())
    }
}

/// Avvia una copia di VibeS Board come amministratore solo per rinominare (una conferma di Windows).
fn rename_elevated(restore: bool) -> Result<(), String> {
    use windows::Win32::Foundation::CloseHandle;
    use windows::Win32::System::Threading::{GetExitCodeProcess, WaitForSingleObject, INFINITE};
    use windows::Win32::UI::Shell::{ShellExecuteExW, SEE_MASK_NOCLOSEPROCESS, SHELLEXECUTEINFOW};
    use windows::Win32::UI::WindowsAndMessaging::SW_HIDE;
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let exe = wide(&exe.display().to_string());
    let verb = wide("runas");
    let args = wide(if restore { "--restore-cable" } else { "--rename-cable" });
    let mut info = SHELLEXECUTEINFOW {
        cbSize: std::mem::size_of::<SHELLEXECUTEINFOW>() as u32,
        fMask: SEE_MASK_NOCLOSEPROCESS,
        lpVerb: PCWSTR(verb.as_ptr()),
        lpFile: PCWSTR(exe.as_ptr()),
        lpParameters: PCWSTR(args.as_ptr()),
        nShow: SW_HIDE.0,
        ..Default::default()
    };
    unsafe {
        // annullata dall'utente → errore "operazione annullata"
        ShellExecuteExW(&mut info).map_err(|e| e.message().to_string())?;
        if info.hProcess.is_invalid() {
            return Err("avvio non riuscito".into());
        }
        WaitForSingleObject(info.hProcess, INFINITE);
        let mut code = 1u32;
        let _ = GetExitCodeProcess(info.hProcess, &mut code);
        let _ = CloseHandle(info.hProcess);
        if code != 0 {
            return Err("Windows non ha permesso di rinominare il dispositivo".into());
        }
    }
    Ok(())
}

/// Chiamata all'avvio: se l'app è stata lanciata solo per rinominare, lo fa ed esce.
pub fn handle_cli() -> Option<i32> {
    let restore = std::env::args().any(|a| a == "--restore-cable");
    if !restore && !std::env::args().any(|a| a == "--rename-cable") {
        return None;
    }
    Some(if rename(restore).is_ok() { 0 } else { 1 })
}

#[tauri::command]
pub async fn cable_status() -> Result<CableStatus, String> {
    tauri::async_runtime::spawn_blocking(status).await.map_err(|e| e.to_string())?
}

/// Prima prova senza privilegi; se Windows rifiuta, chiede la conferma da amministratore.
#[tauri::command]
pub async fn cable_rename(restore: bool) -> Result<CableStatus, String> {
    tauri::async_runtime::spawn_blocking(move || {
        if rename(restore).is_err() {
            rename_elevated(restore)?;
        }
        status()
    })
    .await
    .map_err(|e| e.to_string())?
}
