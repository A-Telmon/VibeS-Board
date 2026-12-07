// Uscita verso il cavo virtuale in modalità esclusiva.
//
// Condividendo l'intero schermo, Discord registra l'audio di tutti i programmi (tranne sé stesso)
// dal mixer di Windows: se VibeS Board suona nel cavo in modo normale, chi guarda la stream sente
// la tua voce una seconda volta. In modalità esclusiva l'audio va dritto al driver senza passare
// dal mixer, quindi arriva al microfono del cavo ma non finisce nella stream.
//
// L'interfaccia (Web Audio) fa il mix e lo manda qui come float32 stereo 48 kHz attraverso una
// connessione WebSocket locale (solo 127.0.0.1, con un codice segreto); un thread lo scrive nel
// cavo. Se Windows non concede la modalità esclusiva, l'interfaccia torna all'uscita normale.
use std::collections::VecDeque;
use std::hash::{BuildHasher, Hasher};
use std::io::ErrorKind;
use std::net::{TcpListener, TcpStream};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::mpsc;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use serde::Serialize;
use windows::core::HRESULT;
use windows::Win32::Foundation::{CloseHandle, WAIT_OBJECT_0};
use windows::Win32::Media::Audio::*;
use windows::Win32::Media::KernelStreaming::{KSDATAFORMAT_SUBTYPE_PCM, WAVE_FORMAT_EXTENSIBLE};
use windows::Win32::Media::Multimedia::KSDATAFORMAT_SUBTYPE_IEEE_FLOAT;
use windows::Win32::System::Com::{CoInitializeEx, CLSCTX_ALL, COINIT_MULTITHREADED};
use windows::Win32::System::Threading::{AvSetMmThreadCharacteristicsW, CreateEventW, WaitForSingleObject};

use crate::cable;

const RATE: u32 = 48000;
const MS: usize = (RATE as usize) * 2 / 1000; // campioni (stereo) in 1 ms
const TARGET: usize = 40 * MS; // riserva prima di partire e dopo un vuoto
const MAX: usize = 150 * MS; // oltre questo si butta il vecchio (latenza sotto controllo)

#[derive(Clone, Copy)]
struct Fmt {
    bits: u16,
    float: bool,
}

struct Shared {
    ring: Mutex<VecDeque<f32>>,
    stop: AtomicBool,
    underruns: AtomicU64,
    client_gen: AtomicU64,
    failed: Mutex<Option<String>>,
}

struct Running {
    port: u16,
    token: String,
    format: String,
    shared: Arc<Shared>,
}

static STATE: Mutex<Option<Running>> = Mutex::new(None);

#[derive(Serialize)]
pub struct OutInfo {
    url: String,
    format: String,
}

#[derive(Serialize)]
pub struct OutStatus {
    running: bool,
    underruns: u64,
    failed: Option<String>,
}

fn e2s<E: std::fmt::Display>(e: E) -> String {
    e.to_string()
}

fn token() -> String {
    let mut s = String::new();
    for _ in 0..2 {
        let mut h = std::collections::hash_map::RandomState::new().build_hasher();
        h.write_u128(std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_nanos()).unwrap_or(0));
        h.write_u32(std::process::id());
        s.push_str(&format!("{:016x}", h.finish()));
    }
    s
}

fn make_fmt(f: Fmt) -> WAVEFORMATEXTENSIBLE {
    let block = 2 * f.bits / 8;
    let mut x = WAVEFORMATEXTENSIBLE::default();
    x.Format = WAVEFORMATEX {
        wFormatTag: WAVE_FORMAT_EXTENSIBLE as u16,
        nChannels: 2,
        nSamplesPerSec: RATE,
        nAvgBytesPerSec: RATE * block as u32,
        nBlockAlign: block,
        wBitsPerSample: f.bits,
        cbSize: 22,
    };
    x.Samples.wValidBitsPerSample = f.bits;
    x.dwChannelMask = 3; // sinistro + destro
    x.SubFormat = if f.float { KSDATAFORMAT_SUBTYPE_IEEE_FLOAT } else { KSDATAFORMAT_SUBTYPE_PCM };
    x
}

struct Opened {
    client: IAudioClient,
    render: IAudioRenderClient,
    event: windows::Win32::Foundation::HANDLE,
    fmt: Fmt,
    frames: u32,
}

/// Apre "CABLE Input" in modalità esclusiva (un formato a 48 kHz stereo che il driver accetta).
unsafe fn open() -> Result<Opened, String> {
    let en = cable::enumerator()?;
    let dev = cable::find(&en, eRender).ok_or("VB-CABLE non trovato")?;
    let mut client: IAudioClient = dev.Activate(CLSCTX_ALL, None).map_err(e2s)?;
    let cands = [
        Fmt { bits: 32, float: false },
        Fmt { bits: 24, float: false },
        Fmt { bits: 16, float: false },
        Fmt { bits: 32, float: true },
    ];
    let mut fmt = None;
    for c in cands {
        let x = make_fmt(c);
        if client.IsFormatSupported(AUDCLNT_SHAREMODE_EXCLUSIVE, &x.Format, None) == HRESULT(0) {
            fmt = Some(c);
            break;
        }
    }
    let fmt = fmt.ok_or("nessun formato accettato in modalità esclusiva")?;
    let x = make_fmt(fmt);
    let (mut period, mut minp) = (0i64, 0i64);
    client.GetDevicePeriod(Some(&mut period), Some(&mut minp)).map_err(e2s)?;
    let flags = AUDCLNT_STREAMFLAGS_EVENTCALLBACK;
    if let Err(e) = client.Initialize(AUDCLNT_SHAREMODE_EXCLUSIVE, flags, period, period, &x.Format, None) {
        if e.code() != AUDCLNT_E_BUFFER_SIZE_NOT_ALIGNED {
            return Err(e2s(e));
        }
        // periodo non allineato: si rifà con la dimensione che il driver propone
        let frames = client.GetBufferSize().map_err(e2s)?;
        let p = (10_000_000.0 * frames as f64 / RATE as f64 + 0.5) as i64;
        client = dev.Activate(CLSCTX_ALL, None).map_err(e2s)?;
        client.Initialize(AUDCLNT_SHAREMODE_EXCLUSIVE, flags, p, p, &x.Format, None).map_err(e2s)?;
    }
    let event = CreateEventW(None, false, false, None).map_err(e2s)?;
    client.SetEventHandle(event).map_err(e2s)?;
    let frames = client.GetBufferSize().map_err(e2s)?;
    let render: IAudioRenderClient = client.GetService().map_err(e2s)?;
    Ok(Opened { client, render, event, fmt, frames })
}

unsafe fn put(p: *mut u8, i: usize, v: f32, f: Fmt) {
    let v = v.clamp(-1.0, 1.0) as f64;
    match (f.float, f.bits) {
        (true, _) => (p as *mut f32).add(i).write_unaligned(v as f32),
        (false, 16) => (p as *mut i16).add(i).write_unaligned((v * 32767.0) as i16),
        (false, 32) => (p as *mut i32).add(i).write_unaligned((v * 2147483647.0) as i32),
        _ => {
            let s = (v * 8388607.0) as i32;
            let q = p.add(i * 3);
            *q = s as u8;
            *q.add(1) = (s >> 8) as u8;
            *q.add(2) = (s >> 16) as u8;
        }
    }
}

unsafe fn run(o: &Opened, sh: &Shared) -> Result<(), String> {
    let n = o.frames as usize * 2;
    // primo buffer muto, poi si parte
    let b = o.render.GetBuffer(o.frames).map_err(e2s)?;
    for i in 0..n {
        put(b, i, 0.0, o.fmt);
    }
    o.render.ReleaseBuffer(o.frames, 0).map_err(e2s)?;
    o.client.Start().map_err(e2s)?;
    let mut primed = false;
    while !sh.stop.load(Ordering::Relaxed) {
        if WaitForSingleObject(o.event, 500) != WAIT_OBJECT_0 {
            return Err("il driver del cavo non risponde".into());
        }
        let b = o.render.GetBuffer(o.frames).map_err(e2s)?;
        {
            let mut ring = sh.ring.lock().unwrap();
            if ring.len() > MAX {
                let extra = ring.len() - TARGET;
                ring.drain(..extra);
            }
            if !primed && ring.len() >= TARGET {
                primed = true;
            }
            let mut empty = false;
            for i in 0..n {
                let v = if primed { ring.pop_front() } else { None };
                if primed && v.is_none() {
                    empty = true;
                }
                put(b, i, v.unwrap_or(0.0), o.fmt);
            }
            if empty {
                // l'interfaccia è rimasta indietro: si riparte con un po' di riserva
                primed = false;
                sh.underruns.fetch_add(1, Ordering::Relaxed);
            }
        }
        o.render.ReleaseBuffer(o.frames, 0).map_err(e2s)?;
    }
    let _ = o.client.Stop();
    Ok(())
}

fn render_thread(sh: Arc<Shared>, ready: mpsc::Sender<Result<String, String>>) {
    unsafe {
        let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
        let mut task = 0u32;
        let _ = AvSetMmThreadCharacteristicsW(windows::core::w!("Pro Audio"), &mut task);
        let o = match open() {
            Ok(o) => o,
            Err(e) => {
                sh.stop.store(true, Ordering::Relaxed);
                let _ = ready.send(Err(e));
                return;
            }
        };
        let desc = format!("{} bit{}", o.fmt.bits, if o.fmt.float { " float" } else { "" });
        let _ = ready.send(Ok(desc));
        if let Err(e) = run(&o, &sh) {
            *sh.failed.lock().unwrap() = Some(e);
        }
        let _ = CloseHandle(o.event);
    }
    sh.stop.store(true, Ordering::Relaxed);
}

// ------------------------------------------------------------ WebSocket ---
fn server(listener: TcpListener, token: String, sh: Arc<Shared>) {
    let _ = listener.set_nonblocking(true);
    while !sh.stop.load(Ordering::Relaxed) {
        match listener.accept() {
            Ok((stream, addr)) if addr.ip().is_loopback() => {
                let (sh, token) = (sh.clone(), token.clone());
                std::thread::spawn(move || ws_client(stream, &token, &sh));
            }
            Ok(_) => {}
            Err(e) if e.kind() == ErrorKind::WouldBlock => std::thread::sleep(Duration::from_millis(50)),
            Err(_) => break,
        }
    }
}

fn ws_client(stream: TcpStream, token: &str, sh: &Shared) {
    use tungstenite::handshake::server::{ErrorResponse, Request, Response};
    use tungstenite::Message;
    let _ = stream.set_nonblocking(false);
    let _ = stream.set_read_timeout(Some(Duration::from_secs(2)));
    let _ = stream.set_nodelay(true);
    let want = format!("t={token}");
    let check = |req: &Request, resp: Response| {
        if req.uri().query() == Some(want.as_str()) {
            Ok(resp)
        } else {
            let mut r = ErrorResponse::new(None);
            *r.status_mut() = tungstenite::http::StatusCode::FORBIDDEN;
            Err(r)
        }
    };
    let Ok(mut ws) = tungstenite::accept_hdr(stream, check) else { return };
    let _ = ws.get_ref().set_read_timeout(Some(Duration::from_millis(300)));
    // una sola connessione alla volta: l'ultima arrivata sostituisce le altre
    let gen = sh.client_gen.fetch_add(1, Ordering::SeqCst) + 1;
    loop {
        if sh.stop.load(Ordering::Relaxed) || sh.client_gen.load(Ordering::SeqCst) != gen {
            let _ = ws.close(None);
            let _ = ws.flush();
            return;
        }
        match ws.read() {
            Ok(Message::Binary(b)) => {
                let mut ring = sh.ring.lock().unwrap();
                for c in b.chunks_exact(4) {
                    ring.push_back(f32::from_le_bytes([c[0], c[1], c[2], c[3]]));
                }
                if ring.len() > 2 * MAX {
                    let extra = ring.len() - TARGET;
                    ring.drain(..extra);
                }
            }
            Ok(Message::Close(_)) => return,
            Ok(_) => {}
            Err(tungstenite::Error::Io(e)) if matches!(e.kind(), ErrorKind::WouldBlock | ErrorKind::TimedOut) => {}
            Err(_) => return,
        }
    }
}

// -------------------------------------------------------------- comandi ---
fn start() -> Result<OutInfo, String> {
    let mut st = STATE.lock().unwrap();
    if let Some(r) = st.as_ref() {
        if !r.shared.stop.load(Ordering::Relaxed) {
            return Ok(OutInfo { url: format!("ws://127.0.0.1:{}/?t={}", r.port, r.token), format: r.format.clone() });
        }
    }
    let shared = Arc::new(Shared {
        ring: Mutex::new(VecDeque::with_capacity(2 * MAX)),
        stop: AtomicBool::new(false),
        underruns: AtomicU64::new(0),
        client_gen: AtomicU64::new(0),
        failed: Mutex::new(None),
    });
    let (tx, rx) = mpsc::channel();
    let sh = shared.clone();
    std::thread::spawn(move || render_thread(sh, tx));
    let format = rx
        .recv_timeout(Duration::from_secs(5))
        .map_err(|_| "il cavo non risponde".to_string())??;
    let listener = match TcpListener::bind("127.0.0.1:0") {
        Ok(l) => l,
        Err(e) => {
            shared.stop.store(true, Ordering::Relaxed);
            return Err(e2s(e));
        }
    };
    let port = listener.local_addr().map_err(e2s)?.port();
    let token = token();
    let (sh, tk) = (shared.clone(), token.clone());
    std::thread::spawn(move || server(listener, tk, sh));
    let url = format!("ws://127.0.0.1:{port}/?t={token}");
    *st = Some(Running { port, token, format: format.clone(), shared });
    Ok(OutInfo { url, format })
}

/// Apre il cavo in modalità esclusiva. Errore = Windows non lo concede (si usa l'uscita normale).
#[tauri::command]
pub async fn cable_out_start() -> Result<OutInfo, String> {
    tauri::async_runtime::spawn_blocking(start).await.map_err(e2s)?
}

/// Rilascia il cavo (si torna all'uscita normale).
#[tauri::command]
pub fn cable_out_stop() {
    if let Some(r) = STATE.lock().unwrap().take() {
        r.shared.stop.store(true, Ordering::Relaxed);
    }
}

#[tauri::command]
pub fn cable_out_status() -> OutStatus {
    match STATE.lock().unwrap().as_ref() {
        Some(r) => OutStatus {
            running: !r.shared.stop.load(Ordering::Relaxed),
            underruns: r.shared.underruns.load(Ordering::Relaxed),
            failed: r.shared.failed.lock().unwrap().clone(),
        },
        None => OutStatus { running: false, underruns: 0, failed: None },
    }
}
