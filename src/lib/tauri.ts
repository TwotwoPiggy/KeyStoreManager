type InvokeArgs = Record<string, unknown>

function isTauri(): boolean {
  return !!(window as unknown as Record<string, unknown>).__TAURI_INTERNALS__
}

async function safeInvoke<T>(cmd: string, args?: InvokeArgs): Promise<T> {
  if (!isTauri()) {
    throw new Error(
      `Tauri IPC not available: cannot invoke "${cmd}". ` +
      'Make sure to run with "npm run tauri dev" instead of "npm run dev".',
    )
  }
  const { invoke } = await import('@tauri-apps/api/core')
  return invoke<T>(cmd, args)
}

export { isTauri, safeInvoke }
