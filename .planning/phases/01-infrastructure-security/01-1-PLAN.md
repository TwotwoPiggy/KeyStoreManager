---
phase: 01-infrastructure-security
plan: 1
type: execute
wave: 1
depends_on: []
files_modified: [package.json, src-tauri/Cargo.toml, tailwind.config.js, src/App.vue, src/main.ts]
autonomous: true
requirements: [CORE-01, CORE-02]
must_haves:
  truths:
    - "Desktop app window opens successfully"
    - "UI uses Tailwind CSS and shadcn-vue"
  artifacts:
    - path: "package.json"
      provides: "Vue and Tauri dependencies"
    - path: "src-tauri/Cargo.toml"
      provides: "Rust backend config"
  key_links:
    - from: "src/main.ts"
      to: "src/App.vue"
      via: "Vue mount"
      pattern: "createApp.*mount"
---

<objective>
Initialize the Tauri + Vue 3 project with Tailwind CSS and shadcn-vue.
Purpose: Establish the foundation (CORE-01) and prepare for the dashboard UI (CORE-02).
Output: A running desktop shell with dark mode configured per UI-SPEC.
</objective>

<execution_context>
@~/.gemini/antigravity/get-shit-done/workflows/execute-plan.md
@~/.gemini/antigravity/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/phases/01-infrastructure-security/1-CONTEXT.md
@.planning/phases/01-infrastructure-security/01-UI-SPEC.md
</context>

<tasks>

<task type="auto">
  <name>Task 1: Initialize Tauri V2 Vue TypeScript project</name>
  <read_first>
    - .planning/phases/01-infrastructure-security/1-CONTEXT.md
  </read_first>
  <files>package.json, src-tauri/Cargo.toml, src-tauri/src/main.rs, src/App.vue</files>
  <action>
    Use create-tauri-app to scaffold the project in the current directory (`./`).
    Config: npm package manager, Vue + TypeScript. 
    Modify `src/App.vue` to simply render "API Key Manager initialized" for now.
  </action>
  <verify>
    <automated>npm run build</automated>
  </verify>
  <acceptance_criteria>
    `package.json` contains vue and @tauri-apps/api. `src-tauri/Cargo.toml` exists.
  </acceptance_criteria>
</task>

<task type="auto">
  <name>Task 2: Setup Tailwind CSS and shadcn-vue</name>
  <read_first>
    - .planning/phases/01-infrastructure-security/01-UI-SPEC.md
  </read_first>
  <files>tailwind.config.js, src/assets/index.css, tsconfig.json, tsconfig.app.json, components.json</files>
  <action>
    Install tailwindcss, postcss, autoprefixer. Init tailwind config.
    Configure `tsconfig.json` paths (`@/*` -> `./src/*`).
    Initialize shadcn-vue using `npx shadcn-vue@latest init -y --force`.
    Apply styles from 01-UI-SPEC.md to index.css (Dark mode default, zinc background).
  </action>
  <verify>
    <automated>npm run build</automated>
  </verify>
  <acceptance_criteria>
    `tailwind.config.js` exists, `components.json` exists, project builds without TS errors.
  </acceptance_criteria>
</task>

</tasks>

<threat_model>
## Trust Boundaries
| Boundary | Description |
|----------|-------------|
| System → App | Tauri backend serves frontend assets |

## STRIDE Threat Register
| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-01-01 | Tampering | Tauri Builder | mitigate | Use default Tauri security constraints |
</threat_model>

<verification>
npm run tauri build passes successfully.
</verification>

<success_criteria>
App builds and can be launched.
</success_criteria>

<output>
After completion, create `.planning/phases/01-infrastructure-security/1-1-SUMMARY.md`
</output>
