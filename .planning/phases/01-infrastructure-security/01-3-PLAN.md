---
phase: 01-infrastructure-security
plan: 3
type: execute
wave: 2
depends_on: [1]
files_modified: [src-tauri/Cargo.toml, src-tauri/src/main.rs, package.json]
autonomous: true
requirements: [SEC-02]
must_haves:
  truths:
    - "Metadata can be stored in the local SQLite database"
  artifacts:
    - path: "src-tauri/src/main.rs"
      provides: "Tauri SQL plugin initialization"
    - path: "package.json"
      provides: "@tauri-apps/plugin-sql"
  key_links:
    - from: "src-tauri/src/main.rs"
      to: "sqlite plugin"
      via: "tauri builder plugin register"
      pattern: "tauri_plugin_sql::Builder"
---

<objective>
Implement local SQLite metadata database using the Tauri SQL plugin.
Purpose: Provide local storage for key metadata without exposing sensitive secrets (SEC-02).
Output: SQLite plugin configured with initial migration for `Keys` and `Tags` tables.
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
  <name>Task 1: Configure Tauri SQL plugin and Migrations</name>
  <read_first>
    - .planning/phases/01-infrastructure-security/01-RESEARCH.md
  </read_first>
  <files>src-tauri/Cargo.toml, package.json, src-tauri/src/main.rs</files>
  <action>
    Add `tauri-plugin-sql = { version = "2.0.0", features = ["sqlite"] }` to Cargo.toml.
    Run `npm install @tauri-apps/plugin-sql`.
    In `main.rs`, register the plugin `tauri_plugin_sql::Builder::default().add_migrations("sqlite:sqlite.db", vec![migration]).build()`.
    Define `migration` (version 1) to create `keys` table (id, name, description, keychain_id, created_at) and `tags` table.
  </action>
  <verify>
    <automated>cargo check --manifest-path src-tauri/Cargo.toml</automated>
  </verify>
  <acceptance_criteria>
    `src-tauri/src/main.rs` contains `CREATE TABLE keys`. Cargo check exits 0.
  </acceptance_criteria>
</task>

</tasks>

<threat_model>
## Trust Boundaries
| Boundary | Description |
|----------|-------------|
| UI → SQLite | SQL plugin executing queries |

## STRIDE Threat Register
| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-01-03 | Spoofing/Tampering | SQL Plugin | mitigate | Rely on Tauri plugin's bound parameters; do not manually concatenate SQL strings in frontend. |
</threat_model>

<verification>
App compiles with SQLite plugin and migrations.
</verification>

<success_criteria>
SQLite initialization is wired up to the Tauri app lifecycle.
</success_criteria>

<output>
After completion, create `.planning/phases/01-infrastructure-security/1-3-SUMMARY.md`
</output>
