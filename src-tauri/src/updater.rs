// Aggiornamenti dall'ultima versione stabile pubblicata su GitHub.
//
// 1. update_check: chiede a GitHub l'ultima release (non bozze né anteprime) e la confronta con questa.
// 2. update_download: scarica l'installer in %LOCALAPPDATA%\com.atelmon.vibesboard\updates e ne
//    controlla l'impronta con SHA256SUMS.txt della stessa release (senza impronta non si installa).
// 3. update_install: avvia l'installer senza finestre (/S), che sostituisce l'app e la riapre (/R);
//    l'app intanto si chiude da sola, così suoni e impostazioni vengono salvati.
// Si scaricano solo file della release del progetto (github.com/A-Telmon/VibeS-Board).
use std::io::Read;
use std::path::PathBuf;
use std::time::Duration;

use serde::Serialize;
use sha2::{Digest, Sha256};
use tauri::{AppHandle, Emitter, Manager};

const API: &str = "https://api.github.com/repos/A-Telmon/VibeS-Board/releases/latest";
const DOWNLOADS: &str = "https://github.com/A-Telmon/VibeS-Board/releases/download/";
const UA: &str = "VibeS-Board-Updater";

#[derive(Serialize, Clone, Default)]
pub struct UpdateInfo {
    current: String,
    latest: String,
    newer: bool,
    /// installer già scaricato e controllato
    ready: bool,
    size: u64,
    notes: String,
    page: String,
}

struct Release {
    info: UpdateInfo,
    setup_name: String,
    setup_url: String,
    sums_url: Option<String>,
}

fn err<E: std::fmt::Display>(e: E) -> String {
    e.to_string()
}

fn version_of(s: &str) -> Vec<u32> {
    s.trim().trim_start_matches(['v', 'V']).split(['.', '-', '+']).take(3).map(|p| p.parse().unwrap_or(0)).collect()
}

fn dir(app: &AppHandle) -> Result<PathBuf, String> {
    let d = app.path().app_local_data_dir().map_err(err)?.join("updates");
    std::fs::create_dir_all(&d).map_err(err)?;
    Ok(d)
}

fn get(url: &str, secs: u64) -> Result<ureq::Response, String> {
    ureq::get(url)
        .set("User-Agent", UA)
        .set("Accept", "application/vnd.github+json")
        .timeout(Duration::from_secs(secs))
        .call()
        .map_err(err)
}

fn fetch_release() -> Result<Release, String> {
    let v: serde_json::Value = serde_json::from_reader(get(API, 20)?.into_reader()).map_err(err)?;
    let current = env!("CARGO_PKG_VERSION").to_string();
    let latest = v["tag_name"].as_str().unwrap_or("").trim_start_matches(['v', 'V']).to_string();
    let assets = v["assets"].as_array().cloned().unwrap_or_default();
    let find = |pred: &dyn Fn(&str) -> bool| {
        assets.iter().find(|a| a["name"].as_str().is_some_and(pred)).map(|a| {
            (
                a["name"].as_str().unwrap_or("").to_string(),
                a["browser_download_url"].as_str().unwrap_or("").to_string(),
                a["size"].as_u64().unwrap_or(0),
            )
        })
    };
    let (setup_name, setup_url, size) =
        find(&|n: &str| n.ends_with("_x64-setup.exe")).ok_or("la release non contiene l'installer")?;
    // solo file della release del progetto, con un nome semplice
    if !setup_url.starts_with(DOWNLOADS) || setup_name.contains(['/', '\\', ':']) {
        return Err("indirizzo dell'installer non valido".into());
    }
    let sums_url = find(&|n: &str| n.eq_ignore_ascii_case("SHA256SUMS.txt"))
        .map(|(_, u, _)| u)
        .filter(|u| u.starts_with(DOWNLOADS));
    let newer = !latest.is_empty() && version_of(&latest) > version_of(&current);
    Ok(Release {
        info: UpdateInfo {
            current,
            latest,
            newer,
            ready: false,
            size,
            notes: v["body"].as_str().unwrap_or("").chars().take(4000).collect(),
            page: v["html_url"].as_str().unwrap_or("").to_string(),
        },
        setup_name,
        setup_url,
        sums_url,
    })
}

fn sha256_hex(data: &[u8]) -> String {
    Sha256::digest(data).iter().map(|b| format!("{b:02x}")).collect()
}

/// Impronta attesa per `name`, da SHA256SUMS.txt ("<hex> *nome" oppure "<hex>  nome").
fn expected_hash(sums: &str, name: &str) -> Option<String> {
    sums.lines().find_map(|l| {
        let (hash, rest) = l.trim().split_once(char::is_whitespace)?;
        let file = rest.trim().trim_start_matches('*');
        // GitHub cambia gli spazi dei nomi in punti ("VibeS Board_..." diventa "VibeS.Board_...")
        let same = file.replace(' ', ".").eq_ignore_ascii_case(&name.replace(' ', "."));
        (same && hash.len() == 64).then(|| hash.to_ascii_lowercase())
    })
}

fn installer_path(app: &AppHandle, r: &Release) -> Result<PathBuf, String> {
    Ok(dir(app)?.join(&r.setup_name))
}

/// L'installer già scaricato c'è ed è quello giusto.
fn verified(path: &PathBuf, hash: &str) -> bool {
    std::fs::read(path).map(|d| sha256_hex(&d) == hash).unwrap_or(false)
}

fn expected_for(r: &Release) -> Result<String, String> {
    let url = r.sums_url.as_deref().ok_or("la release non contiene SHA256SUMS.txt")?;
    let sums = get(url, 30)?.into_string().map_err(err)?;
    expected_hash(&sums, &r.setup_name).ok_or("impronta dell'installer non trovata".into())
}

fn check(app: &AppHandle) -> Result<UpdateInfo, String> {
    let r = fetch_release()?;
    let mut info = r.info.clone();
    let path = installer_path(app, &r)?;
    if !info.newer {
        // niente da installare: si tolgono gli installer rimasti da aggiornamenti passati
        let _ = std::fs::remove_dir_all(dir(app)?);
        return Ok(info);
    }
    if path.exists() {
        info.ready = expected_for(&r).map(|h| verified(&path, &h)).unwrap_or(false);
    }
    Ok(info)
}

fn download(app: &AppHandle) -> Result<UpdateInfo, String> {
    let r = fetch_release()?;
    let mut info = r.info.clone();
    if !info.newer {
        return Ok(info);
    }
    let hash = expected_for(&r)?;
    let path = installer_path(app, &r)?;
    if !verified(&path, &hash) {
        // si tiene solo l'installer di questa versione
        let d = dir(app)?;
        if let Ok(rd) = std::fs::read_dir(&d) {
            for e in rd.flatten() {
                let _ = std::fs::remove_file(e.path());
            }
        }
        let mut reader = get(&r.setup_url, 600)?.into_reader().take(200 * 1024 * 1024);
        let mut data = Vec::with_capacity(r.info.size as usize);
        let mut buf = vec![0u8; 64 * 1024];
        let mut last = 0usize;
        loop {
            let n = reader.read(&mut buf).map_err(err)?;
            if n == 0 {
                break;
            }
            data.extend_from_slice(&buf[..n]);
            if data.len() - last > 256 * 1024 {
                last = data.len();
                let _ = app.emit("vibes-update-progress", (data.len() as u64, r.info.size));
            }
        }
        if sha256_hex(&data) != hash {
            return Err("l'installer scaricato non corrisponde all'impronta: non lo uso".into());
        }
        let part = path.with_extension("part");
        std::fs::write(&part, &data).map_err(err)?;
        std::fs::rename(&part, &path).map_err(err)?;
    }
    info.ready = true;
    Ok(info)
}

/// Cerca un aggiornamento (non scarica niente).
#[tauri::command]
pub async fn update_check(app: AppHandle) -> Result<UpdateInfo, String> {
    tauri::async_runtime::spawn_blocking(move || check(&app)).await.map_err(err)?
}

/// Scarica e controlla l'installer dell'ultima versione (se è più nuova di questa).
#[tauri::command]
pub async fn update_download(app: AppHandle) -> Result<UpdateInfo, String> {
    tauri::async_runtime::spawn_blocking(move || download(&app)).await.map_err(err)?
}

/// Installa senza finestre l'aggiornamento scaricato: l'app si chiude e l'installer la riapre.
#[tauri::command]
pub async fn update_install(app: AppHandle) -> Result<(), String> {
    let a = app.clone();
    let path = tauri::async_runtime::spawn_blocking(move || -> Result<PathBuf, String> {
        let r = fetch_release()?;
        if !r.info.newer {
            return Err("nessun aggiornamento da installare".into());
        }
        let path = installer_path(&a, &r)?;
        if !verified(&path, &expected_for(&r)?) {
            return Err("l'aggiornamento non è ancora scaricato".into());
        }
        Ok(path)
    })
    .await
    .map_err(err)??;
    // una copia dell'app aspetta che questa si sia chiusa del tutto (dati salvati) e solo allora
    // avvia l'installer: così l'installer non deve chiuderla a forza
    let me = std::env::current_exe().map_err(err)?;
    std::process::Command::new(me).arg("--apply-update").arg(&path).spawn().map_err(err)?;
    app.exit(0);
    Ok(())
}

/// `--apply-update <installer>`: aspetta la chiusura dell'app (al massimo 20 s), poi avvia l'installer
/// senza finestre: /S nessuna domanda · /UPDATE aggiornamento · /R riapre l'app alla fine.
pub fn handle_cli(still_running: fn() -> bool) -> Option<i32> {
    let args: Vec<String> = std::env::args().collect();
    let i = args.iter().position(|a| a == "--apply-update")?;
    let path = PathBuf::from(args.get(i + 1)?);
    // solo un installer scaricato nella cartella degli aggiornamenti
    let ok_place = std::env::var_os("LOCALAPPDATA")
        .map(|b| PathBuf::from(b).join("com.atelmon.vibesboard").join("updates"))
        .is_some_and(|d| path.parent() == Some(d.as_path()));
    if !ok_place || path.extension().is_none_or(|e| !e.eq_ignore_ascii_case("exe")) {
        return Some(1);
    }
    let t = std::time::Instant::now();
    while still_running() && t.elapsed() < Duration::from_secs(20) {
        std::thread::sleep(Duration::from_millis(200));
    }
    std::thread::sleep(Duration::from_millis(500));
    Some(match std::process::Command::new(&path).args(["/S", "/UPDATE", "/R"]).spawn() {
        Ok(_) => 0,
        Err(_) => 1,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn versions() {
        assert!(version_of("v1.0.1") > version_of("1.0.0"));
        assert!(version_of("1.10.0") > version_of("1.9.9"));
        assert!(version_of("1.0.0") == version_of("v1.0.0"));
    }

    // legge davvero l'ultima release (niente download dell'installer): cargo test --release live -- --ignored
    #[test]
    #[ignore]
    fn live_release() {
        let r = fetch_release().expect("release");
        let h = expected_for(&r).expect("impronta");
        println!("ultima: {} · {} · {} byte · sha256 {h}", r.info.latest, r.setup_name, r.info.size);
    }

    #[test]
    fn sums() {
        let s = "622edb4934acafb956ba1da7d1b44fbf125d3e3adf947ac979dbff65bb62a3b8 *VibeS Board_1.0.0_x64-setup.exe\n";
        assert_eq!(
            expected_hash(s, "VibeS Board_1.0.0_x64-setup.exe").as_deref(),
            Some("622edb4934acafb956ba1da7d1b44fbf125d3e3adf947ac979dbff65bb62a3b8")
        );
        assert!(expected_hash(s, "VibeS.Board_1.0.0_x64-setup.exe").is_some());
        assert!(expected_hash(s, "altro.exe").is_none());
    }
}
