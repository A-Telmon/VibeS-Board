fn main() {
    // data della build, mostrata nelle impostazioni: così si vede se l'aggiornamento è andato a buon fine
    let secs = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    println!("cargo:rustc-env=VIBES_BUILD={secs}");
    println!("cargo:rerun-if-changed=src");
    println!("cargo:rerun-if-changed=../prototipo");
    tauri_build::build()
}
