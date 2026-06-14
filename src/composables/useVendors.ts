import { ref, type Ref } from 'vue'
import { safeInvoke } from '@/lib/tauri'
import type { VendorConfig } from '@/types/vendor'

export function useVendors() {
  const vendors: Ref<VendorConfig[]> = ref([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchVendors(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const result = await safeInvoke<VendorConfig[]>('get_vendors_config')
      vendors.value = result ?? []
    } catch (e: unknown) {
      error.value = String(e)
      vendors.value = []
    } finally {
      loading.value = false
    }
  }

  async function saveVendors(newVendors: VendorConfig[]): Promise<void> {
    loading.value = true
    error.value = null
    try {
      await safeInvoke('save_vendors_config', { vendors: newVendors })
      vendors.value = newVendors
    } catch (e: unknown) {
      error.value = String(e)
      throw e
    } finally {
      loading.value = false
    }
  }

  function getByName(name: string): VendorConfig | undefined {
    return vendors.value.find(
      (v) => v.name.toLowerCase() === name.toLowerCase(),
    )
  }

  function findEnvVarName(vendor: string): string | undefined {
    const found = getByName(vendor)
    return found?.envVarName
  }

  function findKeyPrefix(keyValue: string): string {
    return (
      vendors.value.find(
        (v) =>
          v.keyPrefix &&
          keyValue.startsWith(v.keyPrefix) &&
          keyValue.length > v.keyPrefix.length,
      )?.name || ''
    )
  }

  function getVendorNames(): string[] {
    return vendors.value.map((v) => v.name)
  }

  // Load on init
  fetchVendors()

  return {
    vendors,
    loading,
    error,
    fetchVendors,
    saveVendors,
    getByName,
    findEnvVarName,
    findKeyPrefix,
    getVendorNames,
  }
}
