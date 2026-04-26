# Phase 01: Infrastructure & Security - Research

**Phase:** 01 - Infrastructure & Security
**Date:** 2026-04-26

## 1. Core Technologies & Architecture

- **Frontend**: Vue 3 (Composition API, `<script setup>`), TypeScript, Tailwind CSS, shadcn-vue.
- **Backend/Desktop API**: Tauri V2 (Rust).
- **Secure Storage**: `keyring-rs` (Rust) for OS Keychain / Credential Manager.
- **Metadata Storage**: `@tauri-apps/plugin-sql` (SQLite).

## 2. Technical Investigation

### 2.1 Tauri V2 + Vue 3 Initialization
- 应该使用 `create-tauri-app` 工具初始化项目。
- 命令: `npm create tauri-app@latest -- --manager npm --template vue-ts --alpha` (Tauri v2 可能需要明确指定 beta/rc，或者默认最新 stable)。
- 配置 Tailwind CSS: 需要安装 `tailwindcss`, `postcss`, `autoprefixer`。
- 配置 shadcn-vue: 需要配置 `tsconfig.json` 的 paths，以及 `tailwind.config.js` 的 `content`。建议使用 `npx shadcn-vue@latest init` 进行快速初始化。

### 2.2 OS Keychain 存取 (`keyring` crate)
- **依赖**: 在 `src-tauri/Cargo.toml` 中添加 `keyring = "2.3"`.
- **功能点**: 需要向前端暴露 Tauri Commands，例如 `save_key_to_keychain`, `get_key_from_keychain`, `delete_key_from_keychain`.
- **实现细节**:
  - `keyring::Entry::new(service, username)`。
  - `service` 可以是我们的应用标识，如 `APIKeyManager`。
  - `username` 可以是对应的 `keychain_id` (由前端生成的一个 UUID 或系统唯一标识符)，从而实现 Metadata 库与 Keychain 的关联。
- **安全考量**: Keychain 数据只有当前用户可以访问。对于跨平台，macOS 使用 Keychain，Windows 使用 Credential Manager，Linux 使用 Secret Service API。Tauri 默认处理打包和权限。

### 2.3 SQLite 数据库集成
- **插件**: `@tauri-apps/plugin-sql`。
- **配置**:
  - Rust 侧 (`Cargo.toml`): `tauri-plugin-sql = { version = "2.0.0", features = ["sqlite"] }`
  - 前端侧 (`package.json`): `npm i @tauri-apps/plugin-sql`
- **初始化路径**: 
  - 插件支持 `sqlite:sqlite.db` 这样的格式，默认会在应用的专有数据目录中创建（如 Windows 的 `AppData/Roaming/com.your.app`）。
- **表结构设计 (Schema)**:
  - 可以通过 Tauri builder 初始化时的 migrations 特性来自动建表。
  - `Keys`: `id` (PK), `name` (TEXT), `description` (TEXT), `keychain_id` (TEXT, 关联 Keychain), `created_at` (DATETIME).
  - `Tags`: `id` (PK), `name` (TEXT).
  - `KeyTags`: 多对多关联表.

### 2.4 Security Threats & Mitigations (ASVS considerations)
- **Local SQLite Data**: SQLite 仅存储元数据，不存储实际 API Key 值。这是安全的核心边界。
- **Keychain Access**: 对 Keychain 的操作只通过受限的 Tauri Commands 暴露，避免前端代码直接注入恶意 payload 破坏系统级 Keychain。

## 3. Implementation Plan Considerations (For Planner)
- **Step 1**: 项目初始化 (Tauri + Vue + Tailwind + shadcn-vue)。
- **Step 2**: 配置 Tauri SQL Plugin 并编写 SQLite 数据库的初始化 Migrations (建立 Keys 和 Tags 表)。
- **Step 3**: 在 Rust 侧引入 `keyring` crate，实现安全存取 Tauri Commands，并在前端进行集成测试。
- **Step 4**: 构建一个简易的测试 UI (Success Criteria 需要 "A mock key can be saved... and retrieved" 以及 "Metadata can be stored...")。前端需要有一个按钮来触发存储动作并回显结果，以验证链路通畅。

## RESEARCH COMPLETE
