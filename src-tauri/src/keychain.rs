use keyring::Entry;

const SERVICE_NAME: &str = "APIKeyManager";

#[tauri::command]
pub fn save_key_to_keychain(id: &str, secret: &str) -> Result<(), String> {
    let entry = Entry::new(SERVICE_NAME, id).map_err(|e| e.to_string())?;
    entry.set_password(secret).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn get_key_from_keychain(id: &str) -> Result<String, String> {
    let entry = Entry::new(SERVICE_NAME, id).map_err(|e| e.to_string())?;
    entry.get_password().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_key_from_keychain(id: &str) -> Result<(), String> {
    let entry = Entry::new(SERVICE_NAME, id).map_err(|e| e.to_string())?;
    entry.delete_credential().map_err(|e| e.to_string())
}
