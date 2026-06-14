mod balance;
mod keychain;
mod vendors;

use tauri_plugin_sql::{Migration, MigrationKind};

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

fn get_migrations() -> Vec<Migration> {
    vec![
        Migration {
            version: 1,
            description: "create_initial_tables",
            sql: "
                CREATE TABLE IF NOT EXISTS keys (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    description TEXT DEFAULT '',
                    keychain_id TEXT NOT NULL UNIQUE,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS tags (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL UNIQUE
                );

                CREATE TABLE IF NOT EXISTS key_tags (
                    key_id INTEGER NOT NULL,
                    tag_id INTEGER NOT NULL,
                    PRIMARY KEY (key_id, tag_id),
                    FOREIGN KEY (key_id) REFERENCES keys(id) ON DELETE CASCADE,
                    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
                );
            ",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "add_key_metadata_and_tag_color",
            sql: "
                ALTER TABLE keys ADD COLUMN vendor TEXT DEFAULT NULL;
                ALTER TABLE keys ADD COLUMN vendor_url TEXT DEFAULT NULL;
                ALTER TABLE keys ADD COLUMN expires_at TEXT DEFAULT NULL;
                ALTER TABLE keys ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;
                ALTER TABLE tags ADD COLUMN color TEXT NOT NULL DEFAULT '#6b7280';
            ",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "add_env_var_name_and_balance_cache",
            sql: "
                ALTER TABLE keys ADD COLUMN env_var_name TEXT DEFAULT NULL;

                CREATE TABLE IF NOT EXISTS balance_cache (
                    provider TEXT PRIMARY KEY,
                    response_json TEXT NOT NULL,
                    cached_at TEXT NOT NULL
                );
            ",
            kind: MigrationKind::Up,
        },
    ]
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:apikeymanager.db", get_migrations())
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            greet,
            keychain::save_key_to_keychain,
            keychain::get_key_from_keychain,
            keychain::delete_key_from_keychain,
            balance::check_balance,
            vendors::get_vendors_config,
            vendors::save_vendors_config
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
