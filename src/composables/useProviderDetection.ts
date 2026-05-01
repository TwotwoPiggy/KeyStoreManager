import type { Key } from '@/types/key'

export type KnownProvider = 'openai' | 'anthropic'

export type DetectedProvider =
  | { provider: KnownProvider; confidence: 'exact' | 'prefix' }
  | { provider: 'unknown'; confidence: null }

export function useProviderDetection() {
  const PREFIX_MAP: Array<{ prefix: string; provider: KnownProvider }> = [
    { prefix: 'sk-ant-', provider: 'anthropic' },
    { prefix: 'sk-', provider: 'openai' },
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
