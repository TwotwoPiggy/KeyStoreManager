# Secrets & Personal Data — Reference

This document lists every place in the **API Key Manager** project where a
secret or piece of personal data *could* appear, what the placeholder/sample
value looks like, and where the real value actually lives.

It contains **no real secrets** — copy the patterns below into your local,
git-ignored files.

---

## 1. Tauri updater signing key

| | |
|---|---|
| **What** | Private key used to sign Tauri update bundles |
| **Sample value** | *(empty — generated per machine)* |
| **Where it lives** | `~/.tauri/apikeymanager.key` (your home dir, **not** the repo) |
| **How the app reads it** | `TAURI_SIGNING_PRIVATE_KEY` env var at build/release time |

Generate your own:

```bash
npx @tauri-apps/cli signer generate -w ~/.tauri/apikeymanager.key
```

> The `.key` and `.key.pub` files are git-ignored (see `.gitignore`). If you
> copy them into the project by mistake they will be ignored.

---

## 2. End-user API keys (OpenAI, Anthropic, DeepSeek, …)

| | |
|---|---|
| **What** | The actual API key values users paste into the app |
| **Sample value** | `sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` |
| **Where they live** | OS keychain / Credential Manager only — **never** in the repo, never in SQLite |

The application stores these exclusively through the Rust `keychain.rs`
module (`keyring` crate):

```rust
save_key_to_keychain(id, secret)   // writes to OS keychain
get_key_from_keychain(id)          // reads from OS keychain
```

The SQLite DB (`sqlite:apikeymanager.db`) holds **metadata only**
(name, vendor, tags, keychain_id) — never the secret value. That database is
also git-ignored (`*.db`).

---

## 3. Environment variables for development builds

See [`.env.example`](./.env.example) for a copy-and-fill template. The real
`.env` file is git-ignored.

---

## Scan history

A full scan for `sk-`, `AIza`, `ghp_`, `xox`, `AKIA`, `Bearer <token>`,
`api_key`/`secret`/`password`/`token` assignments, PEM/private-key markers,
and high-entropy Base64 blobs was performed across the repo. **No real
secrets were found.** All matches were either env-var *names* (e.g.
`OPENAI_API_KEY`), function parameters, or obvious test fixtures (e.g.
`secret123`, `sk-my-secret-api-key`).
