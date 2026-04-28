mod keychain;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            keychain::save_key_to_keychain,
            keychain::get_key_from_keychain,
            keychain::delete_key_from_keychain
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
