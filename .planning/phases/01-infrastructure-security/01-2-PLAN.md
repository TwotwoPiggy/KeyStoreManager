---
phase: 01-infrastructure-security
plan: 2
type: execute
wave: 2
depends_on: [1]
files_modified: [src-tauri/Cargo.toml, src-tauri/src/main.rs, src-tauri/src/keychain.rs, src/App.vue]
autonomous: true
requirements: [SEC-01]
must_haves:
  truths:
    - "A mock key can be saved to the OS Keychain and retrieved"
  artifacts:
    - path: "src-tauri/src/keychain.rs"
      provides: "Keychain logic"
    - path: "src-tauri/Cargo.toml"
      provides: "keyring dependency"
  key_links:
    - from: "src-tauri/src/main.rs"
      to: "src-tauri/src/keychain.rs"
      via: "tauri builder invoke handler"
      pattern: "generate_handler!.*keychain"
---

<objective>
Implement OS Keychain integration using Rust and expose Tauri commands to the frontend.
Purpose: Securely store sensitive API keys in the native OS credential manager (SEC-01).
Output: Rust commands for save, get, and delete operations on the OS Keychain, plus a UI test hook.
</objective>

<execution_context>
@~/.gemini/antigravity/get-shit-done/workflows/execute-plan.md
@~/.gemini/antigravity/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/phases/01-infrastructure-security/1-CONTEXT.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Implement keychain-rs commands</name>
  <read_first>
    - .planning/phases/01-infrastructure-security/01-RESEARCH.md
  </read_first>
  <files>src-tauri/Cargo.toml, src-tauri/src/keychain.rs, src-tauri/src/main.rs</files>
  <action>
    Add `keyring = "2.3"` to Cargo.toml.
    Create `keychain.rs` with three Tauri commands: `save_key_to_keychain(id: &str, secret: &str) -> Result<(), String>`, `get_key_from_keychain(id: &str) -> Result<String, String>`, `delete_key_from_keychain(id: &str) -> Result<(), String>`.
    Register these commands in `main.rs` via `tauri::generate_handler!`.
  </action>
  <verify>
    <automated>cargo check --manifest-path src-tauri/Cargo.toml</automated>
  </verify>
  <acceptance_criteria>
    `src-tauri/src/keychain.rs` contains `save_key_to_keychain`, `get_key_from_keychain`, `delete_key_from_keychain` commands. `cargo check` exits 0.
  </acceptance_criteria>
</task>

<task type="auto">
  <name>Task 2: Frontend integration test hook</name>
  <read_first>
    - src-tauri/src/keychain.rs
  </read_first>
  <files>src/App.vue</files>
  <action>
    Add a temporary button in `App.vue` to invoke `save_key_to_keychain` and `get_key_from_keychain` to verify end-to-end functionality. Print results to console or simple UI text.
  </action>
  <verify>
    <automated>npm run build</automated>
  </verify>
  <acceptance_criteria>
    `src/App.vue` contains `invoke('save_key_to_keychain')`.
  </acceptance_criteria>
</task>

</tasks>

<threat_model>
## Trust Boundaries
| Boundary | Description |
|----------|-------------|
| App → Keychain | Tauri commands accessing native credential store |

## STRIDE Threat Register
| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-01-02 | Information Disclosure | Keychain Module | mitigate | Only use keyring-rs abstraction; never log secret values to console in Rust |
</threat_model>

<verification>
cargo check passes.
</verification>

<success_criteria>
Tauri commands are implemented and successfully compile.
</success_criteria>

<output>
After completion, create `.planning/phases/01-infrastructure-security/1-2-SUMMARY.md`
</output>
