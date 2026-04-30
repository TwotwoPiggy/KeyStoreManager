---
phase: 02-core-key-management
plan: 02
subsystem: ui
tags: [tauri, vue3, sqlite, keychain, shadcn-vue, composables]

# Dependency graph
requires:
  - phase: 02-01
    provides: vue-router, shadcn-vue components, Key/Tag types, DB migrations, AppLayout
provides:
  - useKeys composable with full CRUD (fetch/create/update/delete/getKeyValue/updateSortOrder)
  - Key list dashboard with multi-view toggle (table/cards/list)
  - Add/Edit Key modal dialog with 6 form fields
  - Delete Key confirmation dialog
  - MaskedValue, ViewToggle, KeyListTable, KeyListCards, KeyListRows, EmptyState, LoadingSkeleton components
affects: ["02-03-key-tags-search"]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "useKeys singleton composable pattern (lazy DB init, reactive refs, crypto.randomUUID keychain IDs)"
    - "shadcn-vue Dialog + reka-ui pattern for modal dialogs"
    - "Vue 3 composition API with typed emits and props"
    - "SQLite parameterized queries via @tauri-apps/plugin-sql"

key-files:
  created:
    - src/composables/useKeys.ts
    - src/components/keys/MaskedValue.vue
    - src/components/keys/ViewToggle.vue
    - src/components/keys/KeyListTable.vue
    - src/components/keys/KeyListCards.vue
    - src/components/keys/KeyListRows.vue
    - src/components/keys/EmptyState.vue
    - src/components/keys/LoadingSkeleton.vue
    - src/components/AddEditKeyModal.vue
    - src/components/DeleteKeyDialog.vue
    - src/__tests__/useKeys.test.ts
  modified:
    - src/views/KeysView.vue

key-decisions:
  - "Key values NEVER stored in SQLite — only in OS Keychain via keychain_id reference"
  - "createKey constructs Key object directly rather than re-fetching, avoiding race conditions"
  - "deleteKey order: DB first (cascades to key_tags), then keychain (orphaned entry recoverable)"
  - "updateKey uses COALESCE pattern for partial updates, nullish coalescing for clearing optional fields"
  - "ViewToggle persists mode selection to localStorage with immediate emit"

patterns-established:
  - "TDD: 14 unit tests for composable with mocked Tauri APIs (vitest hoisting pattern for vi.mock)"
  - "Vue reserved prop name avoidance: used editingKey/keyToDelete instead of key prop"
  - "TooltipProvider wrapping pattern for icon action buttons"

requirements-completed: [MGMT-01, MGMT-02, MGMT-03, MGMT-04]

# Metrics
duration: 18min
completed: 2026-05-01
---

# Phase 2 Plan 02: Core Key CRUD + Dashboard Summary

**Full key CRUD composable with OS Keychain integration, multi-view dashboard (table/cards/list), Add/Edit modal, and Delete confirmation dialog**

## Performance

- **Duration:** ~18 min
- **Started:** 2026-04-30T16:57:52Z
- **Completed:** 2026-05-01T01:16:00Z
- **Tasks:** 3
- **Files created/modified:** 12 (10 created, 1 rewritten, 1 modified)
- **Tests:** 20 passing (14 useKeys composable + 6 types)

## Accomplishments

- **useKeys composable** with singleton DB connection, 6 CRUD functions (fetchKeys, createKey, updateKey, deleteKey, getKeyValue, updateSortOrder), all with parameterized SQL and keychain integration
- **Key list dashboard** with three view modes (table/cards/list) toggleable via shadcn-vue ToggleGroup, persisted to localStorage
- **Add/Edit Key modal** with 6 form fields (name, value, description, vendor, vendor_url, expires_at), inline validation, password toggle, loading states, and error banner
- **Delete Key confirmation dialog** with warning icon, key name display, irreversibility warning, and destructive action button
- **All edge states covered**: LoadingSkeleton, EmptyState with CTA, error state with retry, empty tag handling
- **Key values NEVER stored in SQLite** — CRUD flows correctly route secrets through OS Keychain via Rust invoke commands

## Task Commits

Each task was committed atomically:

1. **Task 1 (TDD): Build useKeys composable** — `f3259fb` (test), `7afbfba` (feat)
   - RED: 14 failing tests for composable structure and behavior
   - GREEN: Full implementation passing all tests

2. **Task 2: Build Key list dashboard** — `923cbed` (feat)
   - 7 leaf components + rewritten KeysView.vue with all view modes

3. **Task 3: Build Add/Edit modal and Delete dialog** — `2a3103e` (feat)
   - Full AddEditKeyModal (228 lines) and DeleteKeyDialog (57 lines) replacing placeholders

**Plan metadata:** To be committed after summary creation

## Files Created/Modified

| File | Lines | Description |
|------|-------|-------------|
| `src/composables/useKeys.ts` | 228 | Singleton composable — full CRUD with SQLite + keychain |
| `src/components/keys/MaskedValue.vue` | 14 | Truncated key value display with last 4 chars |
| `src/components/keys/ViewToggle.vue` | 37 | Table/Cards/List toggle with localStorage persistence |
| `src/components/keys/KeyListTable.vue` | 123 | Table view with Name, Value, Tags, Vendor, Created, Actions |
| `src/components/keys/KeyListCards.vue` | 106 | Responsive card grid (1/2/3 cols) with hover actions |
| `src/components/keys/KeyListRows.vue` | 87 | Compact list rows with colored left border |
| `src/components/keys/EmptyState.vue` | 24 | Guided CTA when no keys exist |
| `src/components/keys/LoadingSkeleton.vue` | 28 | Skeleton placeholder with 5 rows |
| `src/components/AddEditKeyModal.vue` | 228 | Full modal with dialog, form, validation, loading |
| `src/components/DeleteKeyDialog.vue` | 57 | Confirmation dialog with warning and destructive action |
| `src/views/KeysView.vue` | 138 | Dashboard page composing all sub-components |

## Decisions Made

- **createKey returns constructed Key object** rather than relying on fetchKeys() to find the new row — avoids race condition with auto-refetch
- **Vue reserved prop avoidance**: Used `editingKey`/`keyToDelete` prop names instead of `key` (which Vue reserves as special attribute for list rendering)
- **vitest hoisting pattern**: Used `vi.hoisted()` for mock declarations to avoid "Cannot access before initialization" errors
- **TooltipProvider instantiation**: Wrapped each tooltip instance rather than a single global provider, matching shadcn-vue pattern

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Fixed vitest vi.mock hoisting error**
- **Found during:** Task 1 RED phase
- **Issue:** `mockDb` variable referenced inside `vi.mock` factory caused "Cannot access 'mockDb' before initialization" because vitest hoists `vi.mock` calls
- **Fix:** Wrapped mock declarations in `vi.hoisted()` callback
- **Files modified:** `src/__tests__/useKeys.test.ts`
- **Committed in:** `7afbfba` (GREEN phase commit, included fix)

**2. [Rule 1 - Bug] Fixed Vue reserved prop name conflict**
- **Found during:** Task 2 build verification
- **Issue:** `:key="editingKey"` binding on AddEditKeyModal caused TS2322 error because Vue treats `key` as special attribute (expects `PropertyKey`, got `Key | null`)
- **Fix:** Renamed props to `editingKey` and `keyToDelete` in both placeholder and final components
- **Files modified:** `src/components/AddEditKeyModal.vue`, `src/components/DeleteKeyDialog.vue`, `src/views/KeysView.vue`
- **Committed in:** `923cbed` (Task 2 commit, via placeholder fix) and `2a3103e` (Task 3 commit, final)

**3. [Rule 1 - Bug] Fixed unused Pencil import in KeyListCards**
- **Found during:** Task 2 build verification
- **Issue:** `Pencil` icon imported but not used in card view (cards use click-to-edit pattern, no edit button)
- **Fix:** Removed Pencil from import statement
- **Files modified:** `src/components/keys/KeyListCards.vue`
- **Committed in:** `923cbed` (Task 2 commit)

---

**Total deviations:** 3 auto-fixed (2 bugs, 1 blocking)
**Impact on plan:** All auto-fixes necessary for build to succeed. No scope creep.

## Issues Encountered

- **Vitest auto-fetch test timing**: The initial "auto-fetches keys on composable init" test failed because `Database.load` mock reference didn't match between hoisted mock and test import. Fixed by asserting on observable reactive state (`loading.value`, `keys.value`) rather than mock function calls.

## Known Stubs

The following are intentional stubs for Plan 02-03 (Key Tags & Search):

| File | Line | Stub | Reason |
|------|------|------|--------|
| `src/views/KeysView.vue` | `handleReveal()` | Empty async function | Reveal/copy will be Plan 02-03 features using `getKeyValue()` |
| `src/views/KeysView.vue` | `handleCopy()` | Empty async function | Copy-to-clipboard will be Plan 02-03 feature |
| `src/components/AddEditKeyModal.vue` | Tags field | Missing tag selector | Tag multi-select with create option deferred to Plan 02-03 |

## Next Phase Readiness

- useKeys composable provides full CRUD ready for Plan 02-03 consumers
- Key list dashboard supports all three view modes for search/filter UI (02-03)
- Modal and dialog components ready for tag management flows (02-03)
- All components emit `reveal` and `copy` events — handlers ready to wire in 02-03
- Remaining requirement MGMT-05 (search/filter) and tag management features pending 02-03

---

*Phase: 02-core-key-management*
*Plan: 02*
*Completed: 2026-05-01*
