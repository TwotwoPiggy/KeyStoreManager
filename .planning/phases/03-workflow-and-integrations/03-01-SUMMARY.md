---
phase: 03-workflow-and-integrations
plan: 01
subsystem: "Env Var Export (FLOW-02)"
tags: ["env-var", "export", "clipboard", "toast", "vendor-select", "migration"]
dependency_graph:
  requires: ["Phase 2 (Core Key Management)"]
  provides: ["03-02 (Balance Checking) — balance_cache table, reqwest dep"]
  affects: []
tech-stack:
  added:
    - "rust: reqwest 0.12 (json features)"
    - "vue: vue-sonner 1.2 (Toast notifications)"
    - "vue: useEnvVar composable"
  patterns:
    - "Vendor dropdown with presets + free-text override using Select component"
    - "Event bubbling: MaskedValue → list component → KeysView for env var copy"
    - "Auto shell detection via navigator.platform with user override"
key-files:
  created:
    - src/composables/useEnvVar.ts
  modified:
    - src-tauri/Cargo.toml (added reqwest)
    - src-tauri/src/lib.rs (migration v3)
    - src/types/key.ts (env_var_name field)
    - src/composables/useKeys.ts (env_var_name in queries)
    - src/composables/useClipboard.ts (toast on copy)
    - src/components/AddEditKeyModal.vue (vendor dropdown + env var field)
    - src/components/keys/KeyContextMenu.vue (Copy as Env Var item)
    - src/components/keys/MaskedValue.vue (inline env var button)
    - src/components/keys/KeyListTable.vue (copyEnvVar wiring)
    - src/components/keys/KeyListCards.vue (copyEnvVar wiring)
    - src/components/keys/KeyListRows.vue (copyEnvVar wiring)
    - src/views/KeysView.vue (Export All + format selector)
    - src/App.vue (Toaster component)
    - src/__tests__/types.test.ts (updated for env_var_name)
decisions:
  - "COALESCE pattern for env_var_name in UPDATE (preserves existing if not provided)"
  - "Event emission pattern: child emits signal → parent provides key context"
  - "Shell format stored as reactive ref in KeysView, shared across all export actions"
metrics:
  duration: 13.1 minutes
  completed_date: "2026-05-01"
  tasks_total: 3
  tasks_completed: 3
  commits: 3
---

# Phase 3 Plan 01: Env Var Export Summary

**One-liner:** Environment variable export system — vendor-specific env var name inference, multi-format shell output (bash/PowerShell/.env), Toast feedback on all copy operations, and vendor dropdown with presets.

## Completed Tasks

### Task 1: Shared Foundation

- **reqwest dependency**: Added `reqwest = { version = "0.12", features = ["json"] }` to Cargo.toml (shared with Plan 03-02 balance checking)
- **Migration v3**: Added `env_var_name TEXT DEFAULT NULL` column to `keys` table + created `balance_cache` table (`provider`, `response_json`, `cached_at`) for Plan 03-02
- **Type updates**: Added optional `env_var_name` to `Key`, `CreateKeyPayload`, and `UpdateKeyPayload`
- **useKeys queries**: Updated `FlatRow` type, `rowToKey`, INSERT (adds env_var_name), UPDATE (uses COALESCE on env_var_name)
- **vue-sonner**: Installed Toast notification library
- **Toaster**: Added `<Toaster />` with rich colors, close button, bottom-right positioning
- **useClipboard**: Added Toast.success after successful copy operations (optional `message` parameter)

**Commit:** `05bbd3f`

### Task 2: Env Var Logic & Vendor UI

- **useEnvVar composable**: Created with `detectShell()` (navigator.platform-based auto-detection), `inferVarName()`, `inferVarNameFromVendor()`, `formatKeyForExport()` (bash/PowerShell/.env), `formatAllKeysForExport()`, `copyEnvVar()`
- **Vendor dropdown**: Replaced free-text vendor input with `Select` component containing presets (OpenAI, Anthropic, Google, Groq, Mistral, Cohere) + "Other..." free-text fallback
- **Env Var Name field**: Added custom override field below vendor selector; auto-filled when vendor preset is selected (e.g., OpenAI → OPENAI_API_KEY)
- **Wiring**: `env_var_name` passed through `createKey` and `updateKey` payloads

**Commit:** `134827e`

### Task 3: Export UI & Wiring

- **KeyContextMenu**: Added "Copy as Env Var" menu item with `FileCode` icon and `Ctrl+E` shortcut hint
- **MaskedValue**: Added inline env var copy button per key row with `FileCode` icon
- **KeysView Export All**: Added format selector dropdown (Bash/Zsh, PowerShell, .env file) + "Export All" button in header bar with `FileCode` icon
- **Shell auto-detection**: Initial format auto-detected on mount (Windows → PowerShell, other → bash); user can switch via dropdown
- **Event propagation**: `copyEnvVar` wired through all three list view components (table/cards/list) — MaskedValue and KeyContextMenu both emit, list components provide `keyItem` context, KeysView handles formatting and clipboard copy
- **Toast feedback**: All copy operations (plain value + env var) show Toast notifications ("Copied to clipboard" / "Exported! Paste in your terminal")

**Commit:** `46ff22c`

## Verification Results

| Check | Status |
|-------|--------|
| `cargo check` | ✅ Passed |
| `npx vue-tsc --noEmit` | ✅ Passed (no errors) |
| `npm run build` | ✅ Passed (vue-tsc + vite build) |
| `npx vitest run` | ✅ 45 tests passed across 5 test files |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Fixed UPDATE SQL pattern oversight**
- **Found during:** Task 1
- **Issue:** Initially changed `vendor` and `vendor_url` assignments to COALESCE pattern inadvertently, which would prevent clearing those fields to null
- **Fix:** Reverted vendor/vendor_url to direct assignment pattern, applied COALESCE only to new env_var_name field
- **Files modified:** `src/composables/useKeys.ts`
- **Commit:** `05bbd3f`

**2. [Rule 3 - Blocking] Fixed Select component type incompatibility**
- **Found during:** Task 2
- **Issue:** `onVendorChange` function parameter typed as `string` but `Select` component emits `AcceptableValue` type (includes `null`)
- **Fix:** Changed parameter type to `unknown` with `String()` conversion
- **Files modified:** `src/components/AddEditKeyModal.vue`
- **Commit:** `134827e`

## Success Criteria

- [x] Cargo.toml has reqwest dependency (compiles)
- [x] lib.rs has migration v3 (env_var_name + balance_cache)
- [x] Key types include env_var_name field
- [x] useEnvVar composable created with all export functions
- [x] Vendor dropdown (presets + free text) in AddEditKeyModal
- [x] Env Var Name field in AddEditKeyModal
- [x] "Copy as Env Var" in context menu
- [x] Inline env var button per key (all views)
- [x] Export All button + format selector in header
- [x] Toast on every copy operation (plain + env var)
- [x] TypeScript strict mode compiles cleanly
- [x] `cargo check` passes
- [x] `npm run build` passes
- [x] All tests pass

## Self-Check: PASSED
