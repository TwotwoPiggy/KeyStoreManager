import { useClipboard } from './useClipboard'
import type { Key } from '@/types/key'
import type { VendorConfig } from '@/types/vendor'

export type ShellFormat = 'bash' | 'powershell' | 'envfile'

export function useEnvVar(vendors?: VendorConfig[]) {
  const { copy } = useClipboard()

  // Build env var name lookup from vendor config
  const vendorEnvMap = new Map<string, string>()
  for (const v of vendors ?? []) {
    vendorEnvMap.set(v.name.toLowerCase(), v.envVarName)
  }

  // Platform-based auto-detection
  function detectShell(): ShellFormat {
    const platform = navigator.platform?.toLowerCase() || ''
    return platform.includes('win') ? 'powershell' : 'bash'
  }

  // Infer env var name from vendor (primary), env_var_name override, or key name (fallback)
  function inferVarName(key: Key): string {
    if (key.env_var_name) return key.env_var_name
    if (key.vendor) {
      // Look up from vendor config first
      const configured = vendorEnvMap.get(key.vendor.toLowerCase())
      if (configured) return configured
      return key.vendor.toUpperCase().replace(/\s+/g, '_') + '_API_KEY'
    }
    return key.name.toUpperCase().replace(/\s+/g, '_').replace(/[^A-Z0-9_]/g, '')
  }

  function inferVarNameFromVendor(vendor: string): string {
    // Look up from vendor config first
    const configured = vendorEnvMap.get(vendor.toLowerCase())
    if (configured) return configured
    return vendor.toUpperCase().replace(/\s+/g, '_') + '_API_KEY'
  }

  // Format a single key for export in the given shell format
  function formatKeyForExport(key: Key, value: string, format: ShellFormat): string {
    const varName = inferVarName(key)
    switch (format) {
      case 'bash':
        return `export ${varName}='${value}'`
      case 'powershell':
        return `$env:${varName}="${value}"`
      case 'envfile':
        return `${varName}=${value}`
    }
  }

  // Format all keys for batch export
  function formatAllKeysForExport(keys: Key[], values: Map<number, string>, format: ShellFormat): string {
    return keys
      .map((k) => {
        const val = values.get(k.id)
        return val ? formatKeyForExport(k, val, format) : ''
      })
      .filter(Boolean)
      .join('\n')
  }

  // Copy formatted env var to clipboard with Toast
  async function copyEnvVar(text: string): Promise<void> {
    await copy(text, 'Exported! Paste in your terminal')
  }

  return {
    detectShell,
    inferVarName,
    inferVarNameFromVendor,
    formatKeyForExport,
    formatAllKeysForExport,
    copyEnvVar,
  }
}
