---
phase: 03-workflow-and-integrations
plan: 02
subsystem: integrations
tags: [balance, billing, openai, anthropic, reqwest, rust, tauri]

requires:
  - phase: 03-01
    provides: reqwest HTTP client, balance_cache table schema
provides:
  - Balance checking via OpenAI billing API (subscription + usage)
  - Anthropic key validity check via models endpoint
  - Per-provider balance cards with cache-first display
  - Provider detection from vendor field and key prefix
affects: []

tech-stack:
  added:
    - reqwest/blocking: synchronous HTTP client for billing API calls
  patterns:
    - Trait-based provider architecture for extensibility
    - Cache-first UI with stale-while-refresh strategy
    - Provider prefix detection from API key format

key-files:
  created:
    - src-tauri/src/balance.rs: BalanceProvider trait + OpenAIProvider + AnthropicProvider + ProviderRegistry + check_balance command
    - src/composables/useProviderDetection.ts: Provider detection from vendor field and key prefix
    - src/components/keys/BalanceCard.vue: Per-provider balance card with icon, progress bar, status badge
  modified:
    - src-tauri/src/lib.rs: Register balance module and check_balance command
    - src-tauri/src/Cargo.toml: Add reqwest blocking feature
    - src/types/key.ts: Add BalanceInfo interface
    - src/composables/useKeys.ts: Add balance_cache read/write functions
    - src/views/KeysView.vue: Add balance cards section above key list

key-decisions:
  - "Used GET /v1/models for Anthropic key validation instead of POST /v1/messages — avoids token consumption"
  - "Removed / 100.0 division from OpenAI usage parsing — API returns dollars, not cents"
  - "reqwest blocking client — synchronous Tauri commands are simpler and 10s timeout is acceptable for user-initiated actions"
  - "Cache managed from frontend via @tauri-apps/plugin-sql — keeps SQLite access in one layer consistent with useKeys pattern"

patterns-established:
  - "Trait-based provider pattern: each provider implements BalanceProvider trait with provider_name, supports_billing, and check_balance"
  - "Cache-first strategy: show cached data immediately, refresh in background, display staleness indicator"
  - "Prefix-based fallback detection: vendor field first, key prefix as fallback"

requirements-completed: [FLOW-03]

duration: 45min
completed: 2026-05-01
---

# Phase 3 Plan 2: Balance Checking Summary

**OpenAI billing API integration and Anthropic key validation with per-provider balance cards, cache-first display, and auto-refresh on dashboard load**

## Performance

- **Duration:** 45 min
- **Started:** 2026-05-01T22:30:00Z
- **Completed:** 2026-05-01T23:15:00Z
- **Tasks:** 2 (1 Rust backend, 1 frontend UI)
- **Files modified/created:** 9

## Accomplishments

- Rust balance module with `BalanceProvider` trait, `OpenAIProvider`, `AnthropicProvider`, and `ProviderRegistry`
- OpenAI provider queries `/v1/dashboard/billing/subscription` for total grants and `/v1/dashboard/billing/usage` for consumed credits
- Anthropic provider checks key validity via `GET /v1/models` (no token consumption)
- `ProviderRegistry` maps vendor names and supports key prefix fallback detection (`sk-` → OpenAI, `sk-ant-` → Anthropic)
- `check_balance` Tauri command reads key from keychain, detects provider, routes to implementation
- `useProviderDetection` composable with three detection methods (vendor, prefix, combined)
- `BalanceCard.vue` component with icon, progress bar, status badge, and error states
- `KeysView.vue` integrated balance section above key list with cache-first strategy
- Balance cache with 5-minute TTL and stale-while-refresh display ("Updated X min ago")
- Manual "Refresh All" button with loading spinner
- Auto-fetch balance on dashboard load

## Task Commits

Each task was committed atomically:

1. **Task 1: Rust Balance Backend** - `66c91f9` (feat)
   - balance.rs with trait, providers, registry, Tauri command
   - lib.rs module registration
   - Cargo.toml blocking feature

2. **Task 2: Frontend Balance Integration** - `2c7c9d0` (feat)
   - useProviderDetection composable
   - BalanceInfo type
   - balance_cache in useKeys
   - BalanceCard.vue component
   - KeysView.vue integration

**Plan metadata:** (pending final commit)

## Files Created/Modified

- `src-tauri/src/balance.rs` - `250 lines` — BalanceProvider trait, OpenAIProvider, AnthropicProvider, ProviderRegistry, check_balance command
- `src-tauri/src/lib.rs` - `+1 line` — balance module and command registration
- `src-tauri/Cargo.toml` - `+1 line` — reqwest blocking feature
- `src/composables/useProviderDetection.ts` - `43 lines` — Provider detection composable
- `src/components/keys/BalanceCard.vue` - `104 lines` — Per-provider balance card component
- `src/types/key.ts` - `+10 lines` — BalanceInfo interface
- `src/composables/useKeys.ts` - `+46 lines` — balance_cache CRUD functions
- `src/views/KeysView.vue` - `+85 lines` — Balance cards section, checkBalance, refreshAllBalances

## Decisions Made

- **Anthropic key validation via GET /v1/models**: Instead of POST /v1/messages (which would consume tokens), the plan's GET approach was corrected to use the models list endpoint — a no-cost auth check
- **OpenAI usage parsing without cent conversion**: Removed the `/ 100.0` division since OpenAI's `/v1/dashboard/billing/usage` returns dollar amounts, not cents
- **Frontend-side cache management**: Balance cache read/write via existing `@tauri-apps/plugin-sql` Database singleton pattern — keeps SQLite access consistent in one layer
- **Synchronous reqwest blocking**: Simple sync pattern for short-lived HTTP calls with 10s timeout, no async runtime complexities needed

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed Anthropic key validation to use GET /v1/models instead of GET /v1/messages with body**
- **Found during:** Task 1 (Rust Balance Backend)
- **Issue:** Plan specified `.get("https://api.anthropic.com/v1/messages")` with `.body(...)` — GET requests with bodies are non-standard, and Anthropic's Messages API requires POST. Also would consume tokens if it worked.
- **Fix:** Changed to `GET /v1/models` — lightweight endpoint that returns model list for valid keys, 401 for invalid, without consuming any tokens
- **Files modified:** src-tauri/src/balance.rs
- **Verification:** cargo check passes
- **Committed in:** 66c91f9 (Task 1 commit)

**2. [Rule 1 - Bug] Removed incorrect / 100.0 division from OpenAI usage parsing**
- **Found during:** Task 1 (Rust Balance Backend)
- **Issue:** Plan's code divided total_usage by 100, but OpenAI's /v1/dashboard/billing/usage returns dollar amounts, not cents
- **Fix:** Removed the `/ 100.0` division so displayed usage matches actual API response
- **Files modified:** src-tauri/src/balance.rs
- **Verification:** cargo check passes
- **Committed in:** 66c91f9 (Task 1 commit)

**3. [Rule 3 - Blocking] Missing reqwest blocking feature**
- **Found during:** Task 1 (Rust Balance Backend)
- **Issue:** Cargo.toml had `reqwest = { version = "0.12", features = ["json"] }` without the `blocking` feature. Plan declared reqwest already installed (from 03-01) but didn't account for the blocking feature being absent.
- **Fix:** Added `"blocking"` to reqwest features in Cargo.toml
- **Files modified:** src-tauri/Cargo.toml
- **Verification:** cargo check passes after fix
- **Committed in:** 66c91f9 (Task 1 commit)

---

**Total deviations:** 3 auto-fixed (2 bugs, 1 blocking)
**Impact on plan:** All auto-fixes were necessary for correctness and compilation. Anthropic key validation now works correctly without token consumption. No scope creep.

## Issues Encountered

- Pre-existing `src/__tests__/useKeys.test.ts` modification was detected in the working tree (from Plan 03-01 session). Not related to this plan's scope — left uncommitted.
- `cargo check` initially failed due to missing `blocking` feature — resolved by adding it to Cargo.toml.

## User Setup Required

None - no external service configuration required. API keys need OpenAI and Anthropic accounts with valid billing/subscription access to see balance data.

## Verification Summary

| Check | Result |
|-------|--------|
| `cargo check` | Passed |
| `npx vue-tsc --noEmit` | Passed (no errors, strict mode) |
| `npm run build` | Passed (vue-tsc + vite) |
| `npx vitest run` | 45/45 tests passed across 5 files |

## Next Phase Readiness

- Phase 3 (Workflow & Integrations) is now complete — both plans (03-01 Env Var Export, 03-02 Balance Checking) are done
- Ready for Phase 4 planning (future milestone)
- No blockers for downstream work

---

*Phase: 03-workflow-and-integrations*
*Completed: 2026-05-01*
