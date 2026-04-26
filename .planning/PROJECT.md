# API Key Manager

## What This Is

一个本地优先的 API Key 管理桌面应用。专为开发者设计，用于统一安全地存储、管理和调用各大模型或服务的 API Key，防止隐私泄露并提升工作流效率。

## Core Value

安全、便捷地管理所有 API Key，确保隐私绝对不离开本地设备，同时做到需要时一键获取或注入。

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

(None yet — ship to validate)

### Active

<!-- Current scope. Building toward these. -->

- [ ] 提供基于 Vue + Tauri + Rust/TS 的跨平台桌面端应用形态
- [ ] 结合操作系统凭据管理器（OS Keychain / Credential Manager）和本地数据库（SQLite/JSON）进行高强度安全存储，无需每次输入主密码
- [ ] 支持基础的 API Key 添加、修改、删除和查询
- [ ] 支持将 Key 分组和通过标签进行管理（如 OpenAI、Claude 等分类）
- [ ] 提供一键复制 API Key 的功能
- [ ] 提供环境变量快速注入能力（便于在终端中使用）
- [ ] 集成额度与余额查询功能，支持主流大模型提供商的接口

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- [云端同步] — 为确保最高级别的隐私安全，当前版本仅支持本地处理
- [多 Key 轮询分发] — 作为高级功能待定，不在首发版本内
- [使用日志统计] — 作为高级功能待定，不在首发版本内

## Context

- 开发者在日常工作中常需配置和切换多个大模型的 API Key，缺乏一个统一且安全的管理工具
- 隐私和安全性是核心痛点，不能依赖可能发生泄露的云端保存方案
- 交互层面需要能够与日常开发工作流（如终端操作、环境变量配置）无缝衔接

## Constraints

- **[Tech Stack]**: 前端使用 Vue，桌面端框架使用 Tauri，后端使用 Rust / TypeScript — 用户明确指定的技术栈，用于实现轻量且跨平台的本地 GUI
- **[Security]**: 必须且仅支持本地处理和存储，敏感数据必须对接系统级安全储存 API

## Key Decisions

<!-- Decisions that constrain future work. Add throughout project lifecycle. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 使用 OS Keychain + 本地库存储 | 免除记忆与输入主密码的麻烦，同时提供强力的系统级保护 | — Pending |
| 采用 Tauri 作为 GUI 框架 | 满足用户界面需求的同时保持轻量、资源消耗低，并且契合本地环境要求 | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-26 after initialization*
