use serde::{Deserialize, Serialize};
use std::collections::HashMap;

// ── Data types ──────────────────────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BalanceInfo {
    pub provider: String,
    pub total_grants: Option<f64>,
    pub total_used: Option<f64>,
    pub total_available: Option<f64>,
    pub reset_date: Option<String>,
    pub is_valid: bool,
    pub supports_billing: bool,
    pub error: Option<String>,
}

// ── BalanceProvider trait ────────────────────────────────────────────────────

pub trait BalanceProvider {
    fn provider_name(&self) -> &str;
    fn supports_billing(&self) -> bool;
    fn check_balance(&self, api_key: &str) -> Result<BalanceInfo, String>;
}

// ── OpenAI provider ──────────────────────────────────────────────────────────

pub struct OpenAIProvider;

impl BalanceProvider for OpenAIProvider {
    fn provider_name(&self) -> &str {
        "OpenAI"
    }

    fn supports_billing(&self) -> bool {
        true
    }

    fn check_balance(&self, api_key: &str) -> Result<BalanceInfo, String> {
        let client = reqwest::blocking::Client::builder()
            .timeout(std::time::Duration::from_secs(10))
            .build()
            .map_err(|e| format!("Failed to create HTTP client: {}", e))?;

        // ── Query /v1/dashboard/billing/subscription ──
        let sub_resp = client
            .get("https://api.openai.com/v1/dashboard/billing/subscription")
            .header("Authorization", format!("Bearer {}", api_key))
            .send()
            .map_err(|e| format!("Network error: {}", e))?;

        if !sub_resp.status().is_success() {
            let status = sub_resp.status();
            let body = sub_resp.text().unwrap_or_default();
            if status == 401 {
                return Ok(BalanceInfo {
                    provider: "OpenAI".into(),
                    total_grants: None,
                    total_used: None,
                    total_available: None,
                    reset_date: None,
                    is_valid: false,
                    supports_billing: true,
                    error: Some("Invalid API key — 401 Unauthorized".into()),
                });
            }
            if status == 429 {
                return Ok(BalanceInfo {
                    provider: "OpenAI".into(),
                    total_grants: None,
                    total_used: None,
                    total_available: None,
                    reset_date: None,
                    is_valid: true,
                    supports_billing: true,
                    error: Some("Rate limited — try again later".into()),
                });
            }
            return Err(format!(
                "OpenAI subscription API returned {}: {}",
                status, body
            ));
        }

        #[derive(Deserialize)]
        struct SubscriptionResponse {
            #[serde(rename = "hard_limit_usd")]
            hard_limit_usd: Option<f64>,
            #[serde(rename = "system_hard_limit_usd")]
            system_hard_limit_usd: Option<f64>,
        }

        let subscription: SubscriptionResponse = sub_resp
            .json()
            .map_err(|e| format!("Failed to parse subscription response: {}", e))?;

        let total_grants = subscription
            .hard_limit_usd
            .or(subscription.system_hard_limit_usd)
            .unwrap_or(0.0);

        // ── Query /v1/dashboard/billing/usage ──
        // Use a wide date range to cover the entire billing period
        let usage_resp = client
            .get("https://api.openai.com/v1/dashboard/billing/usage?start_date=2023-01-01&end_date=2030-12-31")
            .header("Authorization", format!("Bearer {}", api_key))
            .send()
            .map_err(|e| format!("Network error querying usage: {}", e))?;

        #[derive(Deserialize)]
        struct UsageResponse {
            total_usage: Option<f64>,
        }

        let total_used: f64 = if usage_resp.status().is_success() {
            match usage_resp.json::<UsageResponse>() {
                Ok(usage) => usage.total_usage.unwrap_or(0.0),
                Err(_) => 0.0,
            }
        } else {
            0.0
        };

        let total_available = (total_grants - total_used).max(0.0);

        Ok(BalanceInfo {
            provider: "OpenAI".into(),
            total_grants: Some(total_grants),
            total_used: Some(total_used),
            total_available: Some(total_available),
            reset_date: None,
            is_valid: true,
            supports_billing: true,
            error: None,
        })
    }
}

// ── Anthropic provider ───────────────────────────────────────────────────────

pub struct AnthropicProvider;

impl BalanceProvider for AnthropicProvider {
    fn provider_name(&self) -> &str {
        "Anthropic"
    }

    fn supports_billing(&self) -> bool {
        false
    }

    fn check_balance(&self, api_key: &str) -> Result<BalanceInfo, String> {
        let client = reqwest::blocking::Client::builder()
            .timeout(std::time::Duration::from_secs(10))
            .build()
            .map_err(|e| format!("Failed to create HTTP client: {}", e))?;

        // Use GET /v1/models as a lightweight key validity check
        // (returns 200 for valid keys, 401 for invalid — no token consumed)
        let resp = client
            .get("https://api.anthropic.com/v1/models")
            .header("x-api-key", api_key)
            .header("anthropic-version", "2023-06-01")
            .send()
            .map_err(|e| format!("Network error: {}", e))?;

        let status = resp.status();
        let is_valid = status != 401;

        Ok(BalanceInfo {
            provider: "Anthropic".into(),
            total_grants: None,
            total_used: None,
            total_available: None,
            reset_date: None,
            is_valid,
            supports_billing: false,
            error: if is_valid {
                None
            } else {
                Some("Invalid API key — 401 Unauthorized".into())
            },
        })
    }
}

// ── Provider registry ────────────────────────────────────────────────────────

pub struct ProviderRegistry {
    providers: HashMap<String, Box<dyn BalanceProvider>>,
}

impl ProviderRegistry {
    pub fn new() -> Self {
        let mut providers: HashMap<String, Box<dyn BalanceProvider>> = HashMap::new();
        providers.insert("openai".to_string(), Box::new(OpenAIProvider));
        providers.insert("anthropic".to_string(), Box::new(AnthropicProvider));
        ProviderRegistry { providers }
    }

    pub fn get(&self, vendor: &str) -> Option<&Box<dyn BalanceProvider>> {
        self.providers.get(&vendor.to_lowercase())
    }

    pub fn detect_from_prefix(&self, api_key: &str) -> Option<&str> {
        if api_key.starts_with("sk-") && !api_key.starts_with("sk-ant-") {
            Some("openai")
        } else if api_key.starts_with("sk-ant-") {
            Some("anthropic")
        } else {
            None
        }
    }
}

// ── Tauri command ────────────────────────────────────────────────────────────

#[tauri::command]
pub fn check_balance(vendor: &str, api_key: &str) -> Result<BalanceInfo, String> {
    let registry = ProviderRegistry::new();

    // Try exact vendor match first
    if let Some(provider) = registry.get(vendor) {
        return provider.check_balance(api_key);
    }

    // Fall back to prefix detection
    if let Some(name) = registry.detect_from_prefix(api_key) {
        if let Some(provider) = registry.get(name) {
            return provider.check_balance(api_key);
        }
    }

    Ok(BalanceInfo {
        provider: vendor.to_string(),
        total_grants: None,
        total_used: None,
        total_available: None,
        reset_date: None,
        is_valid: false,
        supports_billing: false,
        error: Some("Provider not recognized — billing unavailable".into()),
    })
}
