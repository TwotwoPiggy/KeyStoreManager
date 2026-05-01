# Requirements: API Key Manager

**Defined:** 2026-04-26
**Core Value:** 安全、便捷地管理所有 API Key，确保隐私绝对不离开本地设备，同时做到需要时一键获取或注入。

## v1 Requirements

### Foundation & UI
- [ ] **CORE-01**: Provide a cross-platform desktop application using Tauri and Vue.
- [ ] **CORE-02**: App has a main dashboard listing all keys.

### Security
- [ ] **SEC-01**: Securely store API keys using the OS Keychain/Credential Manager.
- [ ] **SEC-02**: Use a local SQLite or JSON database to store non-sensitive metadata (names, tags).

### Key Management
- [x] **MGMT-01**: User can add a new API key with a name, value, and tags/group.
- [x] **MGMT-02**: User can view/reveal the API key value.
- [x] **MGMT-03**: User can edit an existing API key.
- [x] **MGMT-04**: User can delete an API key.
- [x] **MGMT-05**: User can categorize keys using groups or tags (e.g., OpenAI, Anthropic).

### Workflow Integration
- [ ] **FLOW-01**: User can copy the API key to the clipboard with one click.
- [ ] **FLOW-02**: User can easily inject the key as an environment variable (e.g., copy export command).
- [x] **FLOW-03**: App can query and display balance/usage for major providers (OpenAI, Claude).

## v2 Requirements

### Advanced Routing
- **ADV-01**: Implement multi-key polling/rotation for heavy users.
- **ADV-02**: Keep usage statistics/logs of how often keys are used via the app.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Cloud Sync | Poses a security/privacy risk for highly sensitive keys. Local only. |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| CORE-01 | Phase 1 | Pending |
| CORE-02 | Phase 1 | Pending |
| SEC-01 | Phase 1 | Pending |
| SEC-02 | Phase 1 | Pending |
| MGMT-01 | Phase 2 | Complete |
| MGMT-02 | Phase 2 | Complete |
| MGMT-03 | Phase 2 | Complete |
| MGMT-04 | Phase 2 | Complete |
| MGMT-05 | Phase 2 | Complete |
| FLOW-01 | Phase 2 | Complete |
| FLOW-02 | Phase 3 | Complete |
| FLOW-03 | Phase 3 | Complete |

**Coverage:**
- v1 requirements: 12 total
- Mapped to phases: 12
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-26*
*Last updated: 2026-04-26 after initial definition*
