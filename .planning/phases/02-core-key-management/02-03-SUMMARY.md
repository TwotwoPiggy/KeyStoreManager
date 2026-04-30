---
phase: 02-core-key-management
plan: 03
subsystem: tags-security-ux
tags: [composables, tags, security-ux, context-menu, drag-drop, tag-filtering]
requires: [02-01, 02-02]
provides:
  - Tag management page with full CRUD
  - Mixed-mode TagPicker (select existing + create new)
  - Secure key reveal with 5s auto-hide
  - Clipboard copy with 2s feedback
  - Right-click context menu on keys
  - Drag-and-drop key reorder
  - Tag-based key filtering
affects:
  - src/composables/ (useTags, useReveal, useClipboard)
  - src/components/tags/ (TagPicker, TagColorPicker)
  - src/components/keys/ (MaskedValue, KeyContextMenu, KeyListTable, KeyListCards, KeyListRows)
  - src/views/ (TagsView, KeysView)
tech-stack:
  added:
    - Tag tag type key_count field
    - useTags composable with upsert-by-name + key_count
    - useReveal composable with 5s auto-hide
    - useClipboard composable with 2s auto-reset
  patterns:
    - provide/inject for parent-child context menu coordination
    - Singleton DB pattern for composable connections
    - Parameterized SQL ($1, $2) for all DB queries
key-files:
  created:
    - src/composables/useTags.ts (82 lines)
    - src/composables/useReveal.ts (34 lines)
    - src/composables/useClipboard.ts (23 lines)
    - src/__tests__/useTags.test.ts (170 lines)
    - src/__tests__/useReveal.test.ts (91 lines)
    - src/__tests__/useClipboard.test.ts (92 lines)
    - src/components/tags/TagColorPicker.vue (28 lines)
    - src/components/tags/TagPicker.vue (131 lines)
    - src/components/keys/KeyContextMenu.vue (47 lines)
  modified:
    - src/views/TagsView.vue (rewritten — full CRUD page)
    - src/views/KeysView.vue (tag filtering, reorder, context reveal/copy)
    - src/components/AddEditKeyModal.vue (TagPicker integration + tag_ids)
    - src/components/keys/MaskedValue.vue (reveal/copy inline with inject)
    - src/components/keys/KeyListTable.vue (context menu + drag-drop)
    - src/components/keys/KeyListCards.vue (context menu + MaskedValue)
    - src/components/keys/KeyListRows.vue (context menu + MaskedValue)
    - src/types/tag.ts (added key_count field)
    - src/composables/useTags.ts (key_count subquery)
decisions:
  - Context menu reveal/copy uses provide/inject pattern to coordinate between KeysView and MaskedValue instances
  - Tag key_count fetched via subquery in fetchTags SELECT for performance
  - Drag-drop uses native HTML Drag and Drop API (no external library)
  - MaskedValue fetches keychain value on demand, cached in fullValue ref for reveal duration
metrics:
  duration: ~20 minutes
  completed_date: 2026-05-01
  files_created: 9
  files_modified: 8
  tests_added: 25 (3 new test files)
  total_tests: 45 (all passing)
---

# Phase 2 Plan 03: Tag Management + Security UX Summary

**One-liner:** Full tag lifecycle management, secure key reveal/copy with auto-hide, context menu, drag-drop reorder, and tag-based key filtering — completing the Core Key Management phase.

## Completed Tasks

### Task 1: Build useTags, useReveal, and useClipboard composables (TDD)
- **Commit:** `5223686` (RED), `c8049fc` (GREEN)
- **useTags:** Tag CRUD with upsert-by-name, singleton DB, parameterized SQL, key_count subquery. Exports: `{ tags, loading, error, fetchTags, createTag, updateTag, deleteTag }`
- **useReveal:** Reveal state with configurable 5s auto-hide timer + onUnmounted cleanup. Exports: `{ revealedKeyId, reveal(keyId), hide(), isRevealed(keyId) }`
- **useClipboard:** Clipboard with 2s auto-reset of copied state. Exports: `{ copied, copy(text) }`
- **Tests:** 25 new tests across 3 test files, all passing

### Task 2: Build tag management page and tag picker component
- **Commit:** `5ecab25`
- **TagColorPicker:** 12 preset color swatches in a grid, emits `select` event
- **TagPicker:** Mixed-mode (select existing + create new), dropdown with search, multi-select with checkmarks, shows selected tags as removable badges
- **TagsView:** Full CRUD page with + color picker popover, inline rename (click to edit, Enter to save), delete with key count confirmation
- **AddEditKeyModal:** TagPicker integrated between value and description fields; `tag_ids` passed in create/update payloads

### Task 3: Enhance security UX, context menu, drag-drop, and tag filtering
- **Commit:** `d674fc8`
- **MaskedValue:** Inline reveal (eye icon, 5s auto-hide, blur hide) + copy (checkmark 2s feedback). Fetches from keychain on demand. Context menu coordination via provide/inject.
- **KeyContextMenu:** Right-click context menu with Copy, Reveal, Edit, Delete items + keyboard shortcut indicators
- **KeyListTable:** Context menu wrapper, drag-and-drop with grip handle, native HTML Drag and Drop API, emits `reorder` event
- **KeyListCards/KeyListRows:** Context menu wrapper, enhanced MaskedValue integration
- **KeysView:** Tag filter bar with clickable badges, `filteredKeys` computed, `handleReorder` via `updateSortOrder`, context menu reveal/copy via provide/inject

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] useReveal internal function naming mismatch**
- **Found during:** Task 1 GREEN phase
- **Issue:** `reveal()` called `clear()` but internal function was named `clearTimer()`; `hide()` also called `clear()`
- **Fix:** Renamed calls to `clearTimer()` in both `reveal()` and `hide()`
- **Files modified:** `src/composables/useReveal.ts`
- **Commit:** `c8049fc`

**2. [Rule 1 - Bug] useReveal timer test advancement insufficient**
- **Found during:** Task 1 GREEN phase
- **Issue:** Test expected null after 3000ms from second reveal, but timer was 5000ms — not enough advancement
- **Fix:** Adjusted test to advance 1000ms + 4000ms = full 5000ms from second reveal
- **Files modified:** `src/__tests__/useReveal.test.ts`
- **Commit:** `c8049fc`

**3. [Rule 1 - Bug] useTags test mock ordering broken by auto-fetch**
- **Found during:** Task 1 GREEN phase
- **Issue:** Composables auto-call `fetchTags()` on init, consuming mock select calls before test assertions
- **Fix:** Added extra `mockResolvedValueOnce([])` for auto-fetch, waited for init to complete before createTag/updateTag calls
- **Files modified:** `src/__tests__/useTags.test.ts`
- **Commit:** `c8049fc`

**4. [Rule 1 - Bug] updateTag execute call count wrong**
- **Found during:** Task 1 GREEN phase
- **Issue:** Test expected 3 execute calls (2 updates + 1 fetchTags), but fetchTags uses select not execute (only 2 calls)
- **Fix:** Corrected expected count to 2
- **Files modified:** `src/__tests__/useTags.test.ts`
- **Commit:** `c8049fc`

**5. [Rule 3 - Blocking] KeyContextMenu prop name collision with Vue's reserved `key`**
- **Found during:** Task 3
- **Issue:** Prop named `key` conflicts with Vue's special `key` attribute
- **Fix:** Renamed prop to `keyItem` in KeyContextMenu and all 3 parent components (KeyListTable, KeyListCards, KeyListRows)
- **Files modified:** `KeyContextMenu.vue`, `KeyListTable.vue`, `KeyListCards.vue`, `KeyListRows.vue`
- **Commit:** `d674fc8`

**6. [Rule 3 - Blocking] TypeScript inject default null type mismatch**
- **Found during:** Task 3 build check
- **Issue:** `inject<Ref<number | null>>('contextRevealId', null)` failed — `null` not assignable to `Ref`
- **Fix:** Changed default to `ref(null)` for proper Ref type
- **Files modified:** `MaskedValue.vue`
- **Commit:** `d674fc8`

**7. [Rule 2 - Missing] Tag key_count not in original composable**
- **Found during:** Task 2
- **Issue:** TagsView plan requires key count badges, but useTags only fetched basic tag fields
- **Fix:** Added `key_count` subquery to fetchTags SELECT, added optional `key_count` field to Tag interface
- **Files modified:** `src/composables/useTags.ts`, `src/types/tag.ts`, test mocks
- **Commit:** `5ecab25`

**8. [Rule 3 - Blocking] fetchTags imported but unused in TagsView**
- **Found during:** Task 2 build
- **Issue:** `fetchTags` destructured from `useTags()` but never called (auto-init handles it)
- **Fix:** Removed `fetchTags` from destructuring
- **Files modified:** `src/views/TagsView.vue`
- **Commit:** `5ecab25`

## Success Criteria Verification

- [x] Tag management page: create, rename, recolor, delete tags — TagsView.vue
- [x] TagPicker: select existing tags, type to create new tags, multi-select — TagPicker.vue
- [x] Tag filtering: click tag badge to filter key list, clear to show all — KeysView.vue tag filter bar
- [x] Reveal: shows full value, auto-hides after 5s or on blur — MaskedValue.vue + useReveal
- [x] Copy: copies full value without revealing, shows checkmark feedback — MaskedValue.vue + useClipboard
- [x] Mask: shows `••••••••` + last 4 chars — MaskedValue.vue template
- [x] Context menu: right-click shows Copy/Reveal/Edit/Delete — KeyContextMenu.vue
- [x] Drag-drop: reorder keys, persists via sort_order column — KeyListTable.vue + updateSortOrder
- [x] All operations use parameterized SQL ($1, $2) — verified in useTags.ts and useKeys.ts
- [x] `npm run build` passes
- [x] `npx tsc --noEmit` passes
- [x] 45 tests pass (20 existing + 25 new)

## Threat Flags

| Flag | File | Description |
|------|------|-------------|
| threat_flag: DOM-exposed | src/components/keys/MaskedValue.vue | Full key value rendered in DOM when revealed (T-02-11 mitigated by 5s auto-hide + blur hide) |
| threat_flag: clipboard-exposed | src/composables/useClipboard.ts | Full key value crosses to OS clipboard via navigator.clipboard.writeText (T-02-12 accepted) |

## TDD Gate Compliance

RED/GREEN gates verified in git log:
- `5223686` — `test(02-core-key-management-03): add failing tests...` (RED)
- `c8049fc` — `feat(02-core-key-management-03): implement useTags, useReveal, useClipboard...` (GREEN)

Both gates present and in correct order.

## Self-Check

All created files verified existing on disk:
- src/composables/useTags.ts — FOUND
- src/composables/useReveal.ts — FOUND
- src/composables/useClipboard.ts — FOUND
- src/__tests__/useTags.test.ts — FOUND
- src/__tests__/useReveal.test.ts — FOUND
- src/__tests__/useClipboard.test.ts — FOUND
- src/components/tags/TagColorPicker.vue — FOUND
- src/components/tags/TagPicker.vue — FOUND
- src/components/keys/KeyContextMenu.vue — FOUND

All commits verified:
- `5223686` — FOUND
- `c8049fc` — FOUND
- `5ecab25` — FOUND
- `d674fc8` — FOUND

Build: PASS — `npm run build` succeeds
TypeScript: PASS — `npx tsc --noEmit` clean
Tests: PASS — 45/45 passing
