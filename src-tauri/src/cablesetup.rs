// Installazione guidata di VB-CABLE, usata dal wizard di installazione e dalle impostazioni.
//
// VB-Audio permette di distribuire VB-CABLE insieme ad altre app, anche installandolo in
// automatico, a patto che l'utente sappia che è un loro prodotto donationware
// (https://vb-audio.com/Services/licensing.htm). Qui non lo si include nell'installer:
// si scarica il pacchetto ufficiale dal sito di VB-Audio, si controlla la firma digitale
// e si avvia il loro setup, aspettando che finisca.
//
// Comandi (l'installer li lancia e aspetta il codice d'uscita):
//   --install-cable [--autoconfig]   scarica, controlla e installa (una sola conferma da amministratore)
//   --configure-cable                rinomina «VibeS Board Mic» e disattiva i canali che non servono
//   --uninstall-cable                rimuove VB-CABLE (chiede l'amministratore) e aspetta
//   --cable-remove-elevated          la rimozione vera, da amministratore, la avvia l'app stessa
//   --cable-elevated <setup|-> [--autoconfig]   parte da amministratore, la avvia l'app stessa
//
// Codici d'uscita: 0 fatto · 1 download o controllo non riusciti · 2 conferma di Windows annullata
//                  3 installazione non riuscita · 4 installato ma configurazione incompleta
use std::io::Read;
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};

use windows::core::PCWSTR;
use windows::Win32::Media::Audio::{eAll, DEVICE_STATE_ACTIVE};
use windows::Win32::System::Com::{CoCreateInstance, CoTaskMemFree, CLSCTX_ALL};

use crate::cable;
use crate::defmic::{IPolicyConfig, CLSID_POLICY_CONFIG};

const CABLE_PAGE: &str = "https://vb-audio.com/Cable/";
const DOWNLOAD_BASE: &str = "https://download.vb-audio.com/Download_CABLE/";
const FALLBACK_PACK: &str = "VBCABLE_Driver_Pack46.zip";
const SIGNER: &str = "BUREL VINCENT"; // titolare di VB-Audio, nome nel certificato di firma
const FLAG_KEY: &str = r"Software\VibeS Board";
const FLAG_NAME: &str = "VbCableByUs";

pub const OK: i32 = 0;
pub const E_DOWNLOAD: i32 = 1;
pub const E_CANCELLED: i32 = 2;
pub const E_INSTALL: i32 = 3;
pub const E_CONFIG: i32 = 4;

fn err<E: std::fmt::Display>(e: E) -> String {
    e.to_string()
}

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

fn data_dir() -> Option<PathBuf> {
    std::env::var_os("LOCALAPPDATA").map(|b| PathBuf::from(b).join("com.atelmon.vibesboard"))
}

/// Cartella di lavoro: %LOCALAPPDATA%\com.atelmon.vibesboard\tools\vbcable
/// (calcolata a mano: dal wizard l'app parte senza Tauri).
fn work_dir() -> Result<PathBuf, String> {
    let d = data_dir().ok_or("LOCALAPPDATA mancante")?.join("tools").join("vbcable");
    std::fs::create_dir_all(&d).map_err(err)?;
    Ok(d)
}

/// Una riga in vibes.log, come il resto dell'app.
fn log(line: &str) {
    let Some(dir) = data_dir() else { return };
    let _ = std::fs::create_dir_all(&dir);
    let secs = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(dir.join("vibes.log")) {
        let _ = std::io::Write::write_all(&mut f, format!("[{secs}] vb-cable: {line}\n").as_bytes());
    }
}

// ------------------------------------------------------------- download ---

/// Nome del pacchetto più recente, letto dalla pagina ufficiale (se non si legge, quello noto).
fn latest_pack() -> String {
    let page = ureq::get(CABLE_PAGE)
        .timeout(Duration::from_secs(20))
        .call()
        .ok()
        .and_then(|r| r.into_string().ok())
        .unwrap_or_default();
    let mut best: Option<(u32, String)> = None;
    for (i, _) in page.match_indices("VBCABLE_Driver_Pack") {
        let rest = &page[i + "VBCABLE_Driver_Pack".len()..];
        let num: String = rest.chars().take_while(|c| c.is_ascii_digit()).collect();
        if num.is_empty() || !rest[num.len()..].starts_with(".zip") {
            continue;
        }
        let n: u32 = num.parse().unwrap_or(0);
        if best.as_ref().map_or(true, |(b, _)| n > *b) {
            best = Some((n, format!("VBCABLE_Driver_Pack{num}.zip")));
        }
    }
    best.map(|(_, name)| name).unwrap_or_else(|| FALLBACK_PACK.to_string())
}

fn download(url: &str, to: &Path) -> Result<(), String> {
    let resp = ureq::get(url).timeout(Duration::from_secs(120)).call().map_err(err)?;
    let mut data = Vec::new();
    resp.into_reader().take(30 * 1024 * 1024).read_to_end(&mut data).map_err(err)?;
    if data.len() < 100 * 1024 {
        return Err("pacchetto troppo piccolo".into());
    }
    std::fs::write(to, data).map_err(err)
}

/// Estrae lo zip in `dir` (solo percorsi che restano dentro la cartella).
fn extract(zip_path: &Path, dir: &Path) -> Result<(), String> {
    let f = std::fs::File::open(zip_path).map_err(err)?;
    let mut z = zip::ZipArchive::new(f).map_err(err)?;
    for i in 0..z.len() {
        let mut e = z.by_index(i).map_err(err)?;
        let Some(rel) = e.enclosed_name() else { continue };
        let out = dir.join(rel);
        if e.is_dir() {
            std::fs::create_dir_all(&out).map_err(err)?;
            continue;
        }
        if let Some(p) = out.parent() {
            std::fs::create_dir_all(p).map_err(err)?;
        }
        let mut w = std::fs::File::create(&out).map_err(err)?;
        std::io::copy(&mut e, &mut w).map_err(err)?;
    }
    Ok(())
}

/// Firma digitale valida e intestata a VB-Audio (Vincent Burel).
fn signed_by_vbaudio(file: &Path) -> Result<(), String> {
    use windows::Win32::Foundation::HWND;
    use windows::Win32::Security::Cryptography::{CertGetNameStringW, CERT_NAME_SIMPLE_DISPLAY_TYPE};
    use windows::Win32::Security::WinTrust::*;
    let path = wide(&file.display().to_string());
    let mut info = WINTRUST_FILE_INFO {
        cbStruct: std::mem::size_of::<WINTRUST_FILE_INFO>() as u32,
        pcwszFilePath: PCWSTR(path.as_ptr()),
        ..Default::default()
    };
    let mut data = WINTRUST_DATA {
        cbStruct: std::mem::size_of::<WINTRUST_DATA>() as u32,
        dwUIChoice: WTD_UI_NONE,
        fdwRevocationChecks: WTD_REVOKE_NONE,
        dwUnionChoice: WTD_CHOICE_FILE,
        dwStateAction: WTD_STATEACTION_VERIFY,
        ..Default::default()
    };
    data.Anonymous.pFile = &mut info;
    let mut action = WINTRUST_ACTION_GENERIC_VERIFY_V2;
    let mut name = String::new();
    let r = unsafe {
        let r = WinVerifyTrust(HWND::default(), &mut action, &mut data as *mut _ as *mut _);
        if r == 0 {
            let prov = WTHelperProvDataFromStateData(data.hWVTStateData);
            if !prov.is_null() {
                let sgnr = WTHelperGetProvSignerFromChain(prov, 0, false, 0);
                if !sgnr.is_null() && (*sgnr).csCertChain > 0 && !(*sgnr).pasCertChain.is_null() {
                    let cert = (*(*sgnr).pasCertChain).pCert;
                    let mut buf = [0u16; 256];
                    let n = CertGetNameStringW(cert, CERT_NAME_SIMPLE_DISPLAY_TYPE, 0, None, Some(&mut buf));
                    name = String::from_utf16_lossy(&buf[..(n as usize).saturating_sub(1)]);
                }
            }
        }
        data.dwStateAction = WTD_STATEACTION_CLOSE;
        let _ = WinVerifyTrust(HWND::default(), &mut action, &mut data as *mut _ as *mut _);
        r
    };
    if r != 0 {
        return Err(format!("firma non valida (0x{:08x})", r as u32));
    }
    if !name.to_uppercase().contains(SIGNER) {
        return Err(format!("firmato da «{name}», non da VB-Audio"));
    }
    Ok(())
}

/// Scarica il pacchetto ufficiale, lo estrae e controlla il setup. Restituisce il percorso del setup.
fn prepare() -> Result<PathBuf, String> {
    let dir = work_dir()?;
    let pack = latest_pack();
    log(&format!("scarico {pack}"));
    let zip = dir.join("pack.zip");
    download(&format!("{DOWNLOAD_BASE}{pack}"), &zip)?;
    let out = dir.join("pack");
    let _ = std::fs::remove_dir_all(&out);
    std::fs::create_dir_all(&out).map_err(err)?;
    extract(&zip, &out)?;
    let _ = std::fs::remove_file(&zip);
    let name = if cfg!(target_arch = "aarch64") { "VBCABLE_Setup_arm64.exe" } else { "VBCABLE_Setup_x64.exe" };
    let setup = find_file(&out, name).ok_or(format!("{name} non trovato nel pacchetto"))?;
    signed_by_vbaudio(&setup)?;
    Ok(setup)
}

fn find_file(dir: &Path, name: &str) -> Option<PathBuf> {
    for e in std::fs::read_dir(dir).ok()?.flatten() {
        let p = e.path();
        if p.is_dir() {
            if let Some(f) = find_file(&p, name) {
                return Some(f);
            }
        } else if p.file_name().is_some_and(|n| n.to_string_lossy().eq_ignore_ascii_case(name)) {
            return Some(p);
        }
    }
    None
}

// ---------------------------------------------------- amministratore ---

/// Avvia un programma come amministratore (una conferma di Windows) e ne aspetta la fine.
/// Restituisce il codice d'uscita, oppure E_CANCELLED se la conferma è stata annullata.
fn run_elevated(exe: &Path, args: &str) -> i32 {
    use windows::Win32::Foundation::CloseHandle;
    use windows::Win32::System::Threading::{GetExitCodeProcess, WaitForSingleObject, INFINITE};
    use windows::Win32::UI::Shell::{ShellExecuteExW, SEE_MASK_NOCLOSEPROCESS, SHELLEXECUTEINFOW};
    use windows::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;
    let file = wide(&exe.display().to_string());
    let verb = wide("runas");
    let params = wide(args);
    let mut info = SHELLEXECUTEINFOW {
        cbSize: std::mem::size_of::<SHELLEXECUTEINFOW>() as u32,
        fMask: SEE_MASK_NOCLOSEPROCESS,
        lpVerb: PCWSTR(verb.as_ptr()),
        lpFile: PCWSTR(file.as_ptr()),
        lpParameters: PCWSTR(params.as_ptr()),
        nShow: SW_SHOWNORMAL.0,
        ..Default::default()
    };
    unsafe {
        if ShellExecuteExW(&mut info).is_err() || info.hProcess.is_invalid() {
            return E_CANCELLED;
        }
        WaitForSingleObject(info.hProcess, INFINITE);
        let mut code = 1u32;
        let _ = GetExitCodeProcess(info.hProcess, &mut code);
        let _ = CloseHandle(info.hProcess);
        code as i32
    }
}

fn installed() -> bool {
    cable::status().map(|s| s.installed).unwrap_or(false)
}

fn wait_installed(secs: u64) -> bool {
    let t = Instant::now();
    while t.elapsed() < Duration::from_secs(secs) {
        if installed() {
            return true;
        }
        std::thread::sleep(Duration::from_millis(700));
    }
    installed()
}

/// Disattiva i dispositivi di VB-CABLE che non servono (l'uscita a 16 canali "CABLE In 16ch"),
/// così in Windows e su Discord restano solo quelli giusti. Restituisce quanti ne ha disattivati.
fn disable_extra() -> Result<u32, String> {
    use windows::Win32::Devices::FunctionDiscovery::{PKEY_DeviceInterface_FriendlyName, PKEY_Device_DeviceDesc};
    unsafe {
        let en = cable::enumerator()?;
        let col = en.EnumAudioEndpoints(eAll, DEVICE_STATE_ACTIVE).map_err(err)?;
        let policy: IPolicyConfig = CoCreateInstance(&CLSID_POLICY_CONFIG, None, CLSCTX_ALL).map_err(err)?;
        let mut n = 0;
        for i in 0..col.GetCount().map_err(err)? {
            let Ok(dev) = col.Item(i) else { continue };
            if cable::read_str(&dev, &PKEY_DeviceInterface_FriendlyName) != cable::CABLE_IFACE {
                continue;
            }
            let desc = cable::read_str(&dev, &PKEY_Device_DeviceDesc).to_lowercase().replace(' ', "");
            if !desc.contains("16ch") {
                continue;
            }
            let Ok(id) = dev.GetId() else { continue };
            let r = policy.SetEndpointVisibility(PCWSTR(id.0), false.into());
            CoTaskMemFree(Some(id.0 as *const _));
            if r.is_ok() {
                n += 1;
            }
        }
        Ok(n)
    }
}

fn configure() -> i32 {
    let mut code = OK;
    if let Err(e) = cable::rename(false) {
        log(&format!("rinomina non riuscita: {e}"));
        code = E_CONFIG;
    }
    match disable_extra() {
        Ok(n) => log(&format!("canali disattivati: {n}")),
        Err(e) => {
            log(&format!("disattivazione non riuscita: {e}"));
            code = E_CONFIG;
        }
    }
    code
}

/// Parte da amministratore: installa (se serve) e configura.
fn elevated(setup: Option<&Path>, autoconfig: bool) -> i32 {
    if let Some(setup) = setup {
        if !installed() {
            let dir = setup.parent().unwrap_or(Path::new("."));
            // prima senza finestre (-i -h); se non basta, il setup normale con il pulsante "Install Driver"
            let _ = std::process::Command::new(setup).args(["-i", "-h"]).current_dir(dir).status();
            if !wait_installed(25) {
                log("installazione silenziosa non riuscita, apro il setup");
                let _ = std::process::Command::new(setup).current_dir(dir).status();
                if !wait_installed(25) {
                    return E_INSTALL;
                }
            }
        }
    }
    if autoconfig {
        return configure();
    }
    OK
}

// --------------------------------------------------------- registro ---

fn set_flag(on: bool) {
    use winreg::enums::HKEY_CURRENT_USER;
    if let Ok((k, _)) = winreg::RegKey::predef(HKEY_CURRENT_USER).create_subkey(FLAG_KEY) {
        let _ = if on { k.set_value(FLAG_NAME, &1u32) } else { k.delete_value(FLAG_NAME) };
    }
}

fn flag() -> bool {
    use winreg::enums::HKEY_CURRENT_USER;
    winreg::RegKey::predef(HKEY_CURRENT_USER)
        .open_subkey(FLAG_KEY)
        .and_then(|k| k.get_value::<u32, _>(FLAG_NAME))
        .map(|v| v == 1)
        .unwrap_or(false)
}

/// Programma di disinstallazione registrato da VB-CABLE (di solito C:\Program Files\VB\CABLE\VBCABLE_Setup_x64.exe).
fn uninstaller() -> Option<PathBuf> {
    use winreg::enums::{HKEY_LOCAL_MACHINE, KEY_READ, KEY_WOW64_64KEY};
    let root = winreg::RegKey::predef(HKEY_LOCAL_MACHINE)
        .open_subkey_with_flags(r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall", KEY_READ | KEY_WOW64_64KEY)
        .ok()?;
    for name in root.enum_keys().flatten() {
        let Ok(k) = root.open_subkey_with_flags(&name, KEY_READ | KEY_WOW64_64KEY) else { continue };
        let disp: String = k.get_value("DisplayName").unwrap_or_default();
        if name.starts_with("VB:VBCABLE ") || disp.starts_with("VBCABLE, The Virtual Audio Cable") {
            let s: String = k.get_value("UninstallString").ok()?;
            let p = PathBuf::from(s.trim().trim_matches('"'));
            return p.exists().then_some(p);
        }
    }
    None
}

// ------------------------------------------------------------ comandi ---

/// Codice d'uscita della copia da amministratore: se non è uno dei nostri (per esempio si è chiusa
/// per un errore) si guarda com'è davvero VB-CABLE, invece di dire "non installato" a caso.
fn checked(code: i32, autoconfig: bool) -> i32 {
    if matches!(code, OK | E_DOWNLOAD | E_CANCELLED | E_INSTALL | E_CONFIG) {
        return code;
    }
    log(&format!("codice inatteso {code} (0x{:08x})", code as u32));
    if !installed() {
        E_INSTALL
    } else if !autoconfig || cable::status().map(|s| s.renamed).unwrap_or(false) {
        OK
    } else {
        E_CONFIG
    }
}

/// Scarica e installa (senza essere amministratore: la conferma la chiede il passo successivo).
pub fn install(autoconfig: bool) -> i32 {
    if installed() {
        log("già installato");
        return if autoconfig { checked(configure_elevated(), true) } else { OK };
    }
    let setup = match prepare() {
        Ok(s) => s,
        Err(e) => {
            log(&format!("download non riuscito: {e}"));
            return E_DOWNLOAD;
        }
    };
    let Ok(me) = std::env::current_exe() else { return E_INSTALL };
    let mut args = format!("--cable-elevated \"{}\"", setup.display());
    if autoconfig {
        args.push_str(" --autoconfig");
    }
    let code = checked(run_elevated(&me, &args), autoconfig);
    log(&format!("installazione: codice {code}"));
    if code == OK || code == E_CONFIG {
        set_flag(true);
    }
    if let Ok(dir) = work_dir() {
        let _ = std::fs::remove_dir_all(dir.join("pack"));
    }
    code
}

fn configure_elevated() -> i32 {
    if !installed() {
        return E_INSTALL;
    }
    let Ok(me) = std::env::current_exe() else { return E_CONFIG };
    run_elevated(&me, "--cable-elevated - --autoconfig")
}

fn removed() -> bool {
    uninstaller().is_none() || !installed()
}

fn wait_removed(secs: u64) -> bool {
    let t = Instant::now();
    while t.elapsed() < Duration::from_secs(secs) {
        if removed() {
            return true;
        }
        std::thread::sleep(Duration::from_millis(700));
    }
    removed()
}

/// Parte da amministratore: rimuove VB-CABLE senza finestre (-u -h); se non basta apre il suo setup,
/// dove l'utente preme "Remove Driver". Il setup parte dalla sua cartella, dove ha i file del driver.
fn elevated_remove() -> i32 {
    let Some(exe) = uninstaller() else { return OK };
    let dir = exe.parent().unwrap_or(Path::new(".")).to_path_buf();
    let r = std::process::Command::new(&exe).args(["-u", "-h"]).current_dir(&dir).status();
    log(&format!("rimozione silenziosa: {r:?}"));
    if wait_removed(25) {
        return OK;
    }
    log("rimozione silenziosa non riuscita, apro il setup");
    let _ = std::process::Command::new(&exe).current_dir(&dir).status();
    if wait_removed(10) {
        OK
    } else {
        E_INSTALL
    }
}

/// Rimuove VB-CABLE (l'utente l'ha scelto nella pagina di conferma): una richiesta di amministratore
/// di Windows, poi la copia da amministratore fa il resto.
pub fn uninstall() -> i32 {
    log(&format!("rimozione (installato da VibeS Board: {})", flag()));
    if uninstaller().is_none() {
        set_flag(false);
        return OK;
    }
    let Ok(me) = std::env::current_exe() else { return E_INSTALL };
    let code = run_elevated(&me, "--cable-remove-elevated");
    log(&format!("rimozione: codice {code}"));
    if code == E_CANCELLED {
        return E_CANCELLED;
    }
    if removed() {
        set_flag(false);
        return OK;
    }
    E_INSTALL
}

/// Chiamata all'avvio: se l'app è stata lanciata per uno di questi comandi, lo esegue ed esce.
pub fn handle_cli() -> Option<i32> {
    let args: Vec<String> = std::env::args().collect();
    let has = |a: &str| args.iter().any(|x| x == a);
    let auto = has("--autoconfig");
    if has("--install-cable") {
        return Some(install(auto));
    }
    if has("--configure-cable") {
        return Some(configure_elevated());
    }
    if has("--uninstall-cable") {
        return Some(uninstall());
    }
    if has("--cable-remove-elevated") {
        return Some(elevated_remove());
    }
    if let Some(i) = args.iter().position(|x| x == "--cable-elevated") {
        let setup = args.get(i + 1).filter(|s| s.as_str() != "-").map(PathBuf::from);
        return Some(elevated(setup.as_deref(), auto));
    }
    None
}

/// Dalle impostazioni: installa (o configura) e restituisce il codice d'uscita.
#[tauri::command]
pub async fn cable_install(autoconfig: bool) -> Result<i32, String> {
    tauri::async_runtime::spawn_blocking(move || install(autoconfig)).await.map_err(err)
}

#[cfg(test)]
mod tests {
    // scarica davvero il pacchetto (niente installazione): cargo test --release prepare -- --ignored
    #[test]
    #[ignore]
    fn prepare_downloads_and_verifies() {
        let setup = super::prepare().expect("prepare");
        println!("pacchetto: {}  setup: {}", super::latest_pack(), setup.display());
        // un file non firmato da VB-Audio deve essere rifiutato
        let me = std::env::current_exe().unwrap();
        assert!(super::signed_by_vbaudio(&me).is_err());
        let _ = std::fs::remove_dir_all(super::work_dir().unwrap().join("pack"));
    }
}
