// Suoni da YouTube con yt-dlp.
// yt-dlp non è nell'installer: si scarica al primo uso nella cartella dell'app, così VibeS Board
// resta leggera. Si prende solo la traccia audio (m4a o webm/opus): WebView2 la sa già leggere,
// quindi non serve ffmpeg. La conversione in WAV 48 kHz la fa l'interfaccia, come per i file.
use std::io::{BufRead, BufReader, Read};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager};

const YTDLP_URL: &str = "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe";
const NO_WINDOW: u32 = 0x0800_0000; // CREATE_NO_WINDOW: niente finestra nera della console

#[derive(Clone, Serialize)]
struct Progress {
    stage: &'static str, // "tool" = scarico yt-dlp · "download" = scarico l'audio
    pct: f32,
}

#[derive(Serialize)]
pub struct Downloaded {
    title: String,
    file: String,
}

fn err<E: std::fmt::Display>(e: E) -> String {
    e.to_string()
}

fn tmp_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let d = app.path().app_cache_dir().map_err(err)?.join("youtube");
    std::fs::create_dir_all(&d).map_err(err)?;
    Ok(d)
}

fn ensure_ytdlp(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_local_data_dir().map_err(err)?.join("tools");
    std::fs::create_dir_all(&dir).map_err(err)?;
    let exe = dir.join("yt-dlp.exe");
    if exe.exists() {
        return Ok(exe);
    }
    let _ = app.emit("yt-progress", Progress { stage: "tool", pct: 0.0 });
    let resp = ureq::get(YTDLP_URL).call().map_err(err)?;
    let total: f32 = resp.header("Content-Length").and_then(|v| v.parse().ok()).unwrap_or(0.0);
    let mut reader = resp.into_reader();
    let part = dir.join("yt-dlp.exe.part");
    let mut out = std::fs::File::create(&part).map_err(err)?;
    let mut buf = [0u8; 64 * 1024];
    let mut done = 0f32;
    loop {
        let n = reader.read(&mut buf).map_err(err)?;
        if n == 0 {
            break;
        }
        std::io::Write::write_all(&mut out, &buf[..n]).map_err(err)?;
        done += n as f32;
        if total > 0.0 {
            let _ = app.emit("yt-progress", Progress { stage: "tool", pct: done / total * 100.0 });
        }
    }
    drop(out);
    std::fs::rename(&part, &exe).map_err(err)?;
    Ok(exe)
}

fn pct_of(line: &str) -> Option<f32> {
    // es. "[download]  42.7% of 3.21MiB at 1.2MiB/s ETA 00:02"
    if !line.contains("[download]") {
        return None;
    }
    let p = line.find('%')?;
    line[..p].split_whitespace().last()?.parse().ok()
}

/// Legge un flusso riga per riga fino alla fine, anche se contiene byte non UTF-8.
/// Non smettere mai di leggere: se il tubo si chiude, yt-dlp fallisce con "OSError: [Errno 22]".
fn each_line(r: impl Read, mut f: impl FnMut(String)) {
    let mut r = BufReader::new(r);
    let mut buf = Vec::new();
    loop {
        buf.clear();
        match r.read_until(b'\n', &mut buf) {
            Ok(0) | Err(_) => break,
            Ok(_) => f(String::from_utf8_lossy(&buf).trim_end().to_string()),
        }
    }
}

fn run(app: AppHandle, url: String) -> Result<Downloaded, String> {
    let ok_url = url.starts_with("https://www.youtube.com/")
        || url.starts_with("https://youtube.com/")
        || url.starts_with("https://m.youtube.com/")
        || url.starts_with("https://music.youtube.com/")
        || url.starts_with("https://youtu.be/");
    if !ok_url {
        return Err("link non valido".into());
    }
    let exe = ensure_ytdlp(&app)?;
    let dir = tmp_dir(&app)?;
    // file rimasti da download interrotti
    if let Ok(rd) = std::fs::read_dir(&dir) {
        for e in rd.flatten() {
            let _ = std::fs::remove_file(e.path());
        }
    }
    let template = dir.join("%(id)s.%(ext)s");
    let info = dir.join("info.txt");
    let mut child = {
        use std::os::windows::process::CommandExt;
        Command::new(&exe)
            .args([
                // certificati di Windows: funziona anche con antivirus che controllano HTTPS (es. Norton)
                "--compat-options",
                "no-certifi",
                "-f",
                "bestaudio[ext=m4a]/bestaudio",
                "--no-playlist",
                "--no-part",
                "--no-mtime",
                "--newline",
                "--progress",
                "--max-filesize",
                "200M",
                // titolo e percorso in un file UTF-8: dalla console arriverebbero nella codifica di
                // Windows (es. le virgolette “ ” si rovinano) e il resto dell'output andrebbe perso
                "--print-to-file",
                "before_dl:title",
            ])
            .arg(&info)
            .args(["--print-to-file", "after_move:filepath"])
            .arg(&info)
            .arg("-o")
            .arg(&template)
            .arg("--")
            .arg(&url)
            .env("PYTHONIOENCODING", "utf-8")
            .env("PYTHONUTF8", "1")
            .stdin(Stdio::null())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .creation_flags(NO_WINDOW)
            .spawn()
            .map_err(err)?
    };
    let _ = app.emit("yt-progress", Progress { stage: "download", pct: 0.0 });

    // l'avanzamento può arrivare su stderr: lo leggo in parallelo
    let stderr = child.stderr.take().unwrap();
    let app2 = app.clone();
    let err_thread = std::thread::spawn(move || {
        let mut last = String::new();
        each_line(stderr, |line| {
            if let Some(p) = pct_of(&line) {
                let _ = app2.emit("yt-progress", Progress { stage: "download", pct: p });
            } else if !line.trim().is_empty() {
                last = line;
            }
        });
        last
    });
    each_line(child.stdout.take().unwrap(), |line| {
        if let Some(p) = pct_of(&line) {
            let _ = app.emit("yt-progress", Progress { stage: "download", pct: p });
        }
    });
    let status = child.wait().map_err(err)?;
    let last_err = err_thread.join().unwrap_or_default();
    if !status.success() {
        return Err(if last_err.is_empty() { "download non riuscito".into() } else { last_err });
    }
    // righe scritte da --print-to-file: prima il titolo, poi il percorso del file
    let printed: Vec<String> = std::fs::read(&info)
        .map(|b| String::from_utf8_lossy(&b).lines().map(|l| l.trim().to_string()).filter(|l| !l.is_empty()).collect())
        .unwrap_or_default();
    let _ = std::fs::remove_file(&info);
    let file = printed
        .iter()
        .rev()
        .find(|l| Path::new(l.trim()).is_file())
        .cloned()
        .ok_or("file audio non trovato")?;
    let title = printed.first().filter(|t| **t != file).cloned().unwrap_or_else(|| "YouTube".into());
    let _ = app.emit("yt-progress", Progress { stage: "download", pct: 100.0 });
    Ok(Downloaded { title, file: file.trim().to_string() })
}

#[tauri::command]
pub async fn yt_download(app: AppHandle, url: String) -> Result<Downloaded, String> {
    tauri::async_runtime::spawn_blocking(move || run(app, url))
        .await
        .map_err(err)?
}

/// Consegna all'interfaccia i byte del file scaricato e lo cancella.
#[tauri::command]
pub fn yt_take(app: AppHandle, file: String) -> Result<tauri::ipc::Response, String> {
    let dir = tmp_dir(&app)?.canonicalize().map_err(err)?;
    let path = Path::new(&file).canonicalize().map_err(err)?;
    if !path.starts_with(&dir) {
        return Err("percorso non consentito".into());
    }
    let bytes = std::fs::read(&path).map_err(err)?;
    let _ = std::fs::remove_file(&path);
    Ok(tauri::ipc::Response::new(bytes))
}
