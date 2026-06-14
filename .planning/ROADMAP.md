# Roadmap: API Key Manager

## Overview

从零搭建基于 Tauri + Vue 的本地 API 密钥管理工具，首先建立基础设施与系统级安全存储，然后开发核心的增删改查及标签功能，最后完善工作流集成（一键复制与额度查询）。

## Phases

- [ ] **Phase 1: Infrastructure & Security** - Setup Tauri app, Vue frontend, and OS Keychain integration.
- [x] **Phase 2: Core Key Management** - CRUD operations, UI dashboard, and tags/groups. (completed 2026-04-30)
- [x] **Phase 3: Workflow & Integrations** - Clipboard copy, env injection, and balance checking.
- [x] **Phase 4: Vendor Config Management** - Configurable vendor list via JSON config file + Settings UI.

## Phase Details

### Phase 1: Infrastructure & Security
**Goal**: App launches and can securely read/write to the OS Keychain.
**Depends on**: Nothing
**Requirements**: CORE-01, CORE-02, SEC-01, SEC-02
**Success Criteria**:
  1. Desktop app window opens successfully.
  2. A mock key can be saved to the OS Keychain and retrieved.
  3. Metadata can be stored in the local SQLite/JSON database.
**Plans**: TBD

Plans:
- [x] 01-01: Initialize Tauri + Vue project
- [x] 01-02: Implement OS Keychain Rust commands
- [x] 01-03: Implement local SQLite metadata DB

### Phase 2: Core Key Management
**Goal**: User can fully manage their API keys through the UI.
**Depends on**: Phase 1
**Requirements**: MGMT-01, MGMT-02, MGMT-03, MGMT-04, MGMT-05
**Success Criteria**:
   1. User can add, edit, and delete an API key via the GUI.
   2. Keys are listed in the dashboard and can be revealed.
   3. User can filter/group keys by tags.
**Plans**: 3 plans

Plans:
- [x] 02-01-PLAN.md — Foundation: shadcn-vue components, vue-router, AppLayout, keyring v2.3, DB migration v2, TypeScript types
- [x] 02-02-PLAN.md — Key CRUD: useKeys composable (SQL + keychain), multi-view list (table/card/list), Add/Edit modal, Delete dialog
- [x] 02-03-PLAN.md — Tags & Security UX: tag management, tag picker/filtering, reveal auto-hide, clipboard copy, context menu, drag-drop

**Cross-cutting constraints:**
- Keychain value NEVER stored in SQLite (only OS Keychain)
- Parameterized SQL for all queries (no injection risk)
- Reveal auto-hides after 4-5s timeout or on focus loss

### Phase 3: Workflow & Integrations
**Goal**: User can easily copy keys, generate env vars, and check balances.
**Depends on**: Phase 2
**Requirements**: FLOW-01, FLOW-02, FLOW-03
**Success Criteria**:
   1. Clicking a key copies it to clipboard. (Done in Phase 2)
   2. App provides a snippet to export key as an environment variable.
   3. App fetches and displays API balances for supported providers.
**Plans**: 2 plans (Wave 1 → 2)

Plans:
- [x] 03-01-PLAN.md — Env Var Export: useEnvVar composable, vendor dropdown+env_var_name in modal, context menu + inline + Export All buttons, Toast system, shared reqwest dep + migration v3
- [x] 03-02-PLAN.md — Balance Checking: Rust balance.rs (trait + providers + Tauri command), useProviderDetection composable, BalanceCard widget, cache-first display with 5min TTL

### Phase 4: Vendor Config Management
**Goal**: Vendor list is managed via a JSON config file and Settings UI, not hardcoded.
**Depends on**: Phase 3
**Requirements**: CFG-01
**Success Criteria**:
  1. Vendor list reads from `vendors.json` in app data directory on launch.
  2. Default vendors (including Chinese LLM providers) seeded on first launch.
  3. User can add/edit/delete vendors via Settings page UI.
  4. Add/Edit key modal reads vendor presets from config.
  5. Env var name auto-fill uses config's `envVarName` field.

**Plans**:
- [x] 04-01 — Config backend: Rust vendors.rs (read/write/seed vendors.json via Tauri commands)
- [x] 04-02 — Settings UI: SettingsView.vue with vendor CRUD table + modal
- [x] 04-03 — Integration: Update AddEditKeyModal, useProviderDetection, useEnvVar to consume config

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Infrastructure & Security | 3/3 | Complete | 2026-04-28 |
| 2. Core Key Management | 3/3 | Complete | 2026-04-30 |
| 3. Workflow & Integrations | 2/2 | Complete | 2026-05-01 |
| 4. Vendor Config Management | 3/3 | Complete | 2026-05-02 |
