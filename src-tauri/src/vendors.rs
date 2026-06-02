use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::Manager;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VendorConfig {
    pub name: String,
    #[serde(rename = "keyPrefix")]
    pub key_prefix: String,
    #[serde(rename = "envVarName")]
    pub env_var_name: String,
    #[serde(rename = "hasBalance")]
    pub has_balance: bool,
}

fn get_config_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to get app data dir: {}", e))?;
    fs::create_dir_all(&data_dir).map_err(|e| format!("Failed to create data dir: {}", e))?;
    Ok(data_dir.join("vendors.json"))
}

fn get_default_vendors() -> Vec<VendorConfig> {
    vec![
        VendorConfig {
            name: "OpenAI".into(),
            key_prefix: "sk-".into(),
            env_var_name: "OPENAI_API_KEY".into(),
            has_balance: true,
        },
        VendorConfig {
            name: "Anthropic".into(),
            key_prefix: "sk-ant-".into(),
            env_var_name: "ANTHROPIC_API_KEY".into(),
            has_balance: true,
        },
        VendorConfig {
            name: "Google".into(),
            key_prefix: String::new(),
            env_var_name: "GOOGLE_API_KEY".into(),
            has_balance: false,
        },
        VendorConfig {
            name: "Groq".into(),
            key_prefix: "gsk_".into(),
            env_var_name: "GROQ_API_KEY".into(),
            has_balance: false,
        },
        VendorConfig {
            name: "DeepSeek".into(),
            key_prefix: String::new(),
            env_var_name: "DEEPSEEK_API_KEY".into(),
            has_balance: false,
        },
        VendorConfig {
            name: "ZhipuAI".into(),
            key_prefix: String::new(),
            env_var_name: "ZHIPUAI_API_KEY".into(),
            has_balance: false,
        },
        VendorConfig {
            name: "Moonshot".into(),
            key_prefix: String::new(),
            env_var_name: "MOONSHOT_API_KEY".into(),
            has_balance: false,
        },
        VendorConfig {
            name: "MiniMax".into(),
            key_prefix: String::new(),
            env_var_name: "MINIMAX_API_KEY".into(),
            has_balance: false,
        },
        VendorConfig {
            name: "Qwen".into(),
            key_prefix: String::new(),
            env_var_name: "QWEN_API_KEY".into(),
            has_balance: false,
        },
        VendorConfig {
            name: "Mistral".into(),
            key_prefix: String::new(),
            env_var_name: "MISTRAL_API_KEY".into(),
            has_balance: false,
        },
        VendorConfig {
            name: "Cohere".into(),
            key_prefix: String::new(),
            env_var_name: "COHERE_API_KEY".into(),
            has_balance: false,
        },
        VendorConfig {
            name: "Mimo".into(),
            key_prefix: String::new(),
            env_var_name: "MIMO_API_KEY".into(),
            has_balance: false,
        },
    ]
}

#[tauri::command]
pub fn get_vendors_config(app: tauri::AppHandle) -> Result<Vec<VendorConfig>, String> {
    let config_path = get_config_path(&app)?;

    if !config_path.exists() {
        let defaults = get_default_vendors();
        let json =
            serde_json::to_string_pretty(&defaults).map_err(|e| format!("Serialize error: {}", e))?;
        fs::write(&config_path, json).map_err(|e| format!("Write error: {}", e))?;
        return Ok(defaults);
    }

    let json = fs::read_to_string(&config_path).map_err(|e| format!("Read error: {}", e))?;
    serde_json::from_str(&json).map_err(|e| format!("Parse error: {}", e))
}

#[tauri::command]
pub fn save_vendors_config(
    app: tauri::AppHandle,
    vendors: Vec<VendorConfig>,
) -> Result<(), String> {
    let config_path = get_config_path(&app)?;
    let json =
        serde_json::to_string_pretty(&vendors).map_err(|e| format!("Serialize error: {}", e))?;
    fs::write(&config_path, json).map_err(|e| format!("Write error: {}", e))?;
    Ok(())
}
