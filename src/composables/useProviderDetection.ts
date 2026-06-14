import type { Key } from '@/types/key'
import type { VendorConfig } from '@/types/vendor'

export type KnownProvider = 'openai' | 'anthropic'

export type DetectedProvider =
  | { provider: KnownProvider; confidence: 'exact' | 'prefix' }
  | { provider: 'unknown'; confidence: null }

export function useProviderDetection(vendors?: VendorConfig[]) {
  // Build prefix map from vendor config, with manual overrides for prefix conflicts
  const PREFIX_MAP: Array<{ prefix: string; provider: KnownProvider }> = [
    // sk-ant- must come before sk- to avoid false positive
    { prefix: 'sk-ant-', provider: 'anthropic' },
    { prefix: 'sk-', provider: 'openai' },
    // Add from vendor config
    ...(vendors ?? [])
      .filter((v) => v.keyPrefix && !['sk-', 'sk-ant-'].includes(v.keyPrefix))
      .map((v) => ({ prefix: v.keyPrefix, provider: v.name.toLowerCase() as KnownProvider })),
  ]

  function detectFromVendor(vendor: string | null): DetectedProvider | null {
    if (!vendor) return null
    const v = vendor.toLowerCase()
    if (v.includes('openai') || v === 'gpt') return { provider: 'openai', confidence: 'exact' }
    if (v.includes('anthropic') || v.includes('claude')) return { provider: 'anthropic', confidence: 'exact' }
    return null
  }

  function detectFromPrefix(apiKeyPrefix: string): DetectedProvider | null {
    for (const { prefix, provider } of PREFIX_MAP) {
      if (apiKeyPrefix.startsWith(prefix)) {
        return { provider, confidence: 'prefix' }
      }
    }
    return null
  }

  function detect(key: Key, apiKeyPrefix?: string): DetectedProvider {
    const fromVendor = detectFromVendor(key.vendor)
    if (fromVendor) return fromVendor
    if (apiKeyPrefix) {
      const fromPrefix = detectFromPrefix(apiKeyPrefix)
      if (fromPrefix) return fromPrefix
    }
    return { provider: 'unknown', confidence: null }
  }

  return { detectFromVendor, detectFromPrefix, detect }
}
