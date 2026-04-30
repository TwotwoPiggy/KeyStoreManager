---
phase: 02-core-key-management
plan: 01
subsystem: frontend-foundation
tags: [vue-router, shadcn-vue, types, migration, layout]
dependency_graph:
  requires: []
  provides: [router, layout, types, migration-v2]
  affects: ["02-02", "02-03"]
tech_stack:
  added: ["vue-router@4.6.4", "reka-ui@2.9.6", "@tanstack/vue-table@8.21.3", "@vueuse/core@14.2.1", "vitest@4.1.5"]
  patterns: [Vue 3 Composition API, <script setup>, TDD (RED/GREEN), lazy-loaded routes]
key_files:
  created:
    - src/router/index.ts
    - src/layouts/AppLayout.vue
    - src/views/KeysView.vue
    - src/views/TagsView.vue
    - src/types/key.ts
    - src/types/tag.ts
    - src/__tests__/types.test.ts
    - vitest.config.ts
    - src/components/ui/ (21 component directories)
  modified:
    - src/main.ts
    - src/App.vue
    - src-tauri/src/lib.rs
    - package.json
    - tsconfig.json
decisions:
  - "shadcn-vue components installed in subdirectory structure (e.g., src/components/ui/button/) per CLI convention"
  - "vitest configured with globals mode for describe/it/expect"
  - "TypeScript strict mode with noUnusedLocals enforced — removed unused Tag and Plus imports from AppLayout"
  - "Placeholder views for /keys and /tags are intentional stubs for Plans 02-02 and 02-03"
metrics:
  completed_date: "2026-05-01T00:51:45Z"
  tasks: 3
  files_created: 116
  files_modified: 6
---

# Phase 2 Plan 1: Foundation — Dependencies, Types, Layout, Router

**One-liner:** Installed 21 shadcn-vue components + vue-router, created AppLayout sidebar with router-view, added DB migration v2 for key metadata columns, and defined all Key/Tag TypeScript interfaces with TDD.

## What Was Built

### Task 1: Dependencies & Components
- **vue-router@4.6.4** installed for SPA navigation
- **21 shadcn-vue components** installed (new-york style): button, input, label, dialog, table, card, badge, dropdown-menu, context-menu, select, skeleton, separator, tooltip, textarea, switch, checkbox, scroll-area, popover, command, toggle-group, toggle
- **Peer dependencies** auto-installed: reka-ui v2.9.6, @tanstack/vue-table v8.21.3, @vueuse/core v14.2.1
- **keyring v2.3** already pinned (verified: no changes needed)

### Task 2: Types & Migration (TDD)
- **RED**: Created `src/__tests__/types.test.ts` with 6 structural tests for Key/Tag types; `tsc --noEmit` failed as expected
- **GREEN**: Created `src/types/key.ts` (Key, CreateKeyPayload, UpdateKeyPayload) and `src/types/tag.ts` (Tag, CreateTagPayload)
- **GREEN**: Added migration v2 to `src-tauri/src/lib.rs` — 5 ALTER TABLE statements for vendor, vendor_url, expires_at, sort_order (keys) and color (tags)
- Installed vitest@4.1.5 with globals config for test infrastructure

### Task 3: Layout & Router
- **Router** (`src/router/index.ts`): `/` redirects to `/keys`, lazy-loaded route components
- **AppLayout** (`src/layouts/AppLayout.vue`): 56-line sidebar + content wrapper using Tailwind v4 dark theme classes
- **Placeholder views**: KeysView.vue and TagsView.vue (stubs for Plans 02-02/02-03)
- **App.vue**: Thin wrapper rendering `<AppLayout />`
- **main.ts**: Registers router via `app.use(router)`

## Verification Results

| Check | Status | Details |
|-------|--------|---------|
| `npm run build` | ✅ PASS | 5 output files, code-split chunks for lazy routes |
| `cargo check` | ✅ PASS | Rust compiles with keyring v2.3 |
| `npx tsc --noEmit` | ✅ PASS | Zero type errors |
| `npx vitest run` | ✅ PASS | 6/6 tests pass |
| vue-router installed | ✅ PASS | node -e "require('vue-router')" OK |
| 21 shadcn-vue components | ✅ PASS | All 21 component directories exist |
| keyring v2.3 | ✅ PASS | `keyring = "2.3"` in Cargo.toml |
| Migration v2 exists | ✅ PASS | 5 ALTER TABLE statements in lib.rs |
| Router routes defined | ✅ PASS | /keys and /tags with redirect |
| AppLayout router-view | ✅ PASS | `<router-view />` present |
| main.ts router registration | ✅ PASS | `app.use(router)` present |
| App.vue wraps AppLayout | ✅ PASS | `<AppLayout />` in template |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed unused icon imports from AppLayout.vue**
- **Found during:** Task 3 build verification
- **Issue:** `Tag` and `Plus` icons imported from lucide-vue-next but never used in template, triggering `noUnusedLocals` TypeScript error
- **Fix:** Removed `Tag` and `Plus` from the import statement, kept only `Key` and `Tags`
- **Files modified:** src/layouts/AppLayout.vue
- **Commit:** fd1ef63

**2. [Rule 3 - Missing dependency] Installed vitest for TDD test infrastructure**
- **Found during:** Task 2 RED phase
- **Issue:** Test file used `describe`/`it`/`expect` globals but no test runner was installed
- **Fix:** Installed vitest@4.1.5, created vitest.config.ts with globals mode and @ alias, added `"types": ["vitest/globals"]` to tsconfig.json
- **Files modified:** package.json, vitest.config.ts, tsconfig.json
- **Commit:** 8d1ea7a

## Known Stubs

| File | Line | Description |
|------|------|-------------|
| src/views/KeysView.vue | 4 | Placeholder text "Key management dashboard — coming in Plan 02-02." — intentional, will be replaced by full Key CRUD UI in Plan 02-02 |
| src/views/TagsView.vue | 4 | Placeholder text "Tag management — coming in Plan 02-03." — intentional, will be replaced by full Tag management UI in Plan 02-03 |

## Commits

| # | Hash | Type | Message |
|---|------|------|---------|
| 1 | 579ba24 | feat | install vue-router, shadcn-vue components (21), and verify keyring v2.3 |
| 2 | 8d1ea7a | test | add failing type tests for Key/Tag interfaces (RED) |
| 3 | 9598fb2 | feat | add DB migration v2 and TypeScript type definitions (GREEN) |
| 4 | fd1ef63 | feat | build AppLayout with sidebar, vue-router, and placeholder views |

## TDD Gate Compliance

- ✅ `test(...)` commit exists (8d1ea7a — RED gate)
- ✅ `feat(...)` commit exists after it (9598fb2 — GREEN gate)
- ✅ No refactor needed — types and migration are clean on first pass

## Threat Flags

None — all new surface was anticipated in the plan's threat model (T-02-01 through T-02-05). No new endpoints, auth paths, or schema changes at trust boundaries beyond what was planned.

## Self-Check: PASSED

All created files verified existing:
- ✅ src/router/index.ts
- ✅ src/layouts/AppLayout.vue
- ✅ src/views/KeysView.vue
- ✅ src/views/TagsView.vue
- ✅ src/types/key.ts
- ✅ src/types/tag.ts
- ✅ src/__tests__/types.test.ts
- ✅ vitest.config.ts
- ✅ 21 component directories in src/components/ui/

All commits verified in git log:
- ✅ 579ba24
- ✅ 8d1ea7a
- ✅ 9598fb2
- ✅ fd1ef63
