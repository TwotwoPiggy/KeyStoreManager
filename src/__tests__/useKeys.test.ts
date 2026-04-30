// RED phase test: These tests MUST fail until useKeys composable is implemented
// Task 1 TDD: Build useKeys composable with full key CRUD

import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock @tauri-apps/plugin-sql
const mockDb = {
  select: vi.fn(),
  execute: vi.fn(),
}

vi.mock('@tauri-apps/plugin-sql', () => ({
  default: {
    load: vi.fn().mockResolvedValue(mockDb),
  },
}))

// Mock @tauri-apps/api/core
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn().mockResolvedValue('mocked-result'),
}))

// We'll import the real composable after mocking
import { useKeys } from '@/composables/useKeys'
import Database from '@tauri-apps/plugin-sql'
import { invoke } from '@tauri-apps/api/core'

// Helper to reset mocks between tests
beforeEach(() => {
  vi.clearAllMocks()
  // Default: fetchKeys returns empty array
  mockDb.select.mockResolvedValue([])
  // Default: execute returns lastInsertId
  mockDb.execute.mockResolvedValue({ lastInsertId: 42 })
  // Database.load returns mock
  vi.mocked(Database.load).mockResolvedValue(mockDb as unknown as Database)
})

describe('useKeys composable', () => {
  it('exports all 6 required CRUD functions', () => {
    const composable = useKeys()

    expect(typeof composable.fetchKeys).toBe('function')
    expect(typeof composable.createKey).toBe('function')
    expect(typeof composable.updateKey).toBe('function')
    expect(typeof composable.deleteKey).toBe('function')
    expect(typeof composable.getKeyValue).toBe('function')
    expect(typeof composable.updateSortOrder).toBe('function')
  })

  it('returns reactive refs: keys, loading, error', () => {
    const composable = useKeys()

    expect(composable.keys).toBeDefined()
    expect(Array.isArray(composable.keys.value)).toBe(true)
    expect(composable.loading).toBeDefined()
    expect(typeof composable.loading.value).toBe('boolean')
    expect(composable.error).toBeDefined()
  })

  it('auto-fetches keys on composable init', () => {
    useKeys()
    expect(Database.load).toHaveBeenCalledWith('sqlite:apikeymanager.db')
    expect(mockDb.select).toHaveBeenCalled()
  })

  it('fetchKeys populates keys array from DB results', async () => {
    const mockRow = {
      id: 1,
      name: 'Test Key',
      description: 'test desc',
      keychain_id: 'key-mock-uuid',
      vendor: 'OpenAI',
      vendor_url: 'https://api.openai.com',
      expires_at: null,
      sort_order: 0,
      created_at: '2026-01-01',
      updated_at: '2026-01-01',
      tag_ids: '1,2',
      tag_names: 'Production,Staging',
      tag_colors: '#3b82f6,#ef4444',
    }
    // Reset mock for this test (after beforeEach already set [])
    mockDb.select.mockResolvedValue([mockRow])

    const { keys, fetchKeys } = useKeys()
    await fetchKeys()

    expect(keys.value).toHaveLength(1)
    expect(keys.value[0].name).toBe('Test Key')
    expect(keys.value[0].tags).toHaveLength(2)
    expect(keys.value[0].tags[0].name).toBe('Production')
    expect(keys.value[0].tags[1].color).toBe('#ef4444')
  })

  it('fetchKeys handles empty tag join gracefully', async () => {
    const mockRow = {
      id: 2,
      name: 'No Tags Key',
      description: '',
      keychain_id: 'key-no-tags',
      vendor: null,
      vendor_url: null,
      expires_at: null,
      sort_order: 1,
      created_at: '2026-01-02',
      updated_at: '2026-01-02',
      tag_ids: null,
      tag_names: null,
      tag_colors: null,
    }
    mockDb.select.mockResolvedValue([mockRow])

    const { keys, fetchKeys } = useKeys()
    await fetchKeys()

    expect(keys.value).toHaveLength(1)
    expect(keys.value[0].tags).toEqual([])
  })

  it('fetchKeys sets error on DB failure', async () => {
    mockDb.select.mockRejectedValue(new Error('DB connection failed'))

    const { error, fetchKeys } = useKeys()
    await fetchKeys()

    expect(error.value).toContain('DB connection failed')
  })

  it('createKey generates keychain_id with key- prefix and saves to keychain', async () => {
    // Mock crypto.randomUUID if not available in Node
    const mockUUID = '12345678-1234-4234-8234-123456789abc'
    const originalRandomUUID = crypto.randomUUID
    crypto.randomUUID = vi.fn().mockReturnValue(mockUUID)

    mockDb.select.mockResolvedValue([])

    const { createKey } = useKeys()

    const newKey = await createKey({
      name: 'New Key',
      value: 'secret123',
      description: 'A new key',
      vendor: 'Stripe',
      vendor_url: 'https://stripe.com',
      expires_at: '2027-01-01',
      tag_ids: [1],
    })

    // Verify keychain_id format
    expect(newKey.keychain_id).toBe(`key-${mockUUID}`)

    // Verify invoke was called to save to keychain
    expect(invoke).toHaveBeenCalledWith('save_key_to_keychain', {
      id: `key-${mockUUID}`,
      secret: 'secret123',
    })

    // Verify execute was called with parameterized query
    expect(mockDb.execute).toHaveBeenCalled()

    // Restore crypto
    crypto.randomUUID = originalRandomUUID
  })

  it('deleteKey removes DB record, keychain entry, and local state', async () => {
    const mockKey = {
      id: 1,
      name: 'To Delete',
      description: '',
      keychain_id: 'key-delete-me',
      vendor: null,
      vendor_url: null,
      expires_at: null,
      sort_order: 0,
      created_at: '2026-01-01',
      updated_at: '2026-01-01',
      tags: [],
    }
    mockDb.select.mockResolvedValue([mockKey])

    const { keys, deleteKey, fetchKeys } = useKeys()
    await fetchKeys()

    expect(keys.value).toHaveLength(1)

    await deleteKey(1)

    // DB record removed
    expect(mockDb.execute).toHaveBeenCalledWith(
      expect.stringContaining('DELETE FROM keys'),
      [1]
    )

    // Keychain entry removed
    expect(invoke).toHaveBeenCalledWith('delete_key_from_keychain', {
      id: 'key-delete-me',
    })

    // Local state updated
    expect(keys.value).toHaveLength(0)
  })

  it('deleteKey no-ops if key not found', async () => {
    mockDb.select.mockResolvedValue([])
    const { keys, fetchKeys, deleteKey } = useKeys()
    await fetchKeys()

    // Clear execute calls from fetchKeys
    mockDb.execute.mockClear()
    vi.mocked(invoke).mockClear()

    await deleteKey(999)

    // No DB or keychain calls should happen for non-existent key
    expect(mockDb.execute).not.toHaveBeenCalled()
    expect(invoke).not.toHaveBeenCalled()
    expect(keys.value).toHaveLength(0)
  })

  it('getKeyValue retrieves from keychain by keychain_id', async () => {
    const mockKey = {
      id: 1,
      name: 'Get Value Key',
      description: '',
      keychain_id: 'key-get-value',
      vendor: null,
      vendor_url: null,
      expires_at: null,
      sort_order: 0,
      created_at: '2026-01-01',
      updated_at: '2026-01-01',
      tags: [],
    }
    mockDb.select.mockResolvedValue([mockKey])
    vi.mocked(invoke).mockResolvedValue('sk-my-secret-api-key')

    const { fetchKeys, getKeyValue } = useKeys()
    await fetchKeys()

    const value = await getKeyValue(1)
    expect(value).toBe('sk-my-secret-api-key')
    expect(invoke).toHaveBeenCalledWith('get_key_from_keychain', {
      id: 'key-get-value',
    })
  })

  it('getKeyValue throws if key not found', async () => {
    mockDb.select.mockResolvedValue([])
    const { fetchKeys, getKeyValue } = useKeys()
    await fetchKeys()

    await expect(getKeyValue(999)).rejects.toThrow('Key not found')
  })

  it('updateKey handles COALESCE-based partial update', async () => {
    const mockKey = {
      id: 1,
      name: 'Original',
      description: 'original desc',
      keychain_id: 'key-update-me',
      vendor: 'OldVendor',
      vendor_url: null,
      expires_at: null,
      sort_order: 0,
      created_at: '2026-01-01',
      updated_at: '2026-01-01',
      tags: [],
    }
    mockDb.select.mockResolvedValue([mockKey])

    const { fetchKeys, updateKey } = useKeys()
    await fetchKeys()

    // Only update name and vendor
    await updateKey({
      id: 1,
      name: 'Updated Name',
      vendor: 'NewVendor',
    })

    expect(mockDb.execute).toHaveBeenCalled()
    // Should not have called keychain (no value change)
    expect(invoke).not.toHaveBeenCalled()
  })

  it('updateKey updates keychain when value provided', async () => {
    const mockKey = {
      id: 1,
      name: 'Original',
      description: '',
      keychain_id: 'key-update-value',
      vendor: null,
      vendor_url: null,
      expires_at: null,
      sort_order: 0,
      created_at: '2026-01-01',
      updated_at: '2026-01-01',
      tags: [],
    }
    mockDb.select.mockResolvedValue([mockKey])

    const { fetchKeys, updateKey } = useKeys()
    await fetchKeys()

    await updateKey({
      id: 1,
      value: 'new-secret-value',
    })

    expect(invoke).toHaveBeenCalledWith('save_key_to_keychain', {
      id: 'key-update-value',
      secret: 'new-secret-value',
    })
  })

  it('updateSortOrder batch-updates sort_order for all ids', async () => {
    const { updateSortOrder } = useKeys()

    await updateSortOrder([3, 1, 2])

    expect(mockDb.execute).toHaveBeenCalledTimes(3)
    expect(mockDb.execute).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('SET sort_order'),
      [0, 3]
    )
    expect(mockDb.execute).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('SET sort_order'),
      [1, 1]
    )
    expect(mockDb.execute).toHaveBeenNthCalledWith(
      3,
      expect.stringContaining('SET sort_order'),
      [2, 2]
    )
  })
})
