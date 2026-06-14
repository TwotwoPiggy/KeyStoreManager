import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockDb } = vi.hoisted(() => {
  const selectFn = vi.fn()
  const executeFn = vi.fn()
  return {
    mockDb: { select: selectFn, execute: executeFn },
  }
})

vi.mock('@tauri-apps/plugin-sql', () => ({
  default: {
    load: vi.fn().mockResolvedValue(mockDb),
  },
}))

vi.mock('@/lib/tauri', () => ({
  isTauri: vi.fn().mockReturnValue(true),
  safeInvoke: vi.fn().mockResolvedValue('mocked-result'),
}))

import { useKeys } from '@/composables/useKeys'
import Database from '@tauri-apps/plugin-sql'
import { safeInvoke } from '@/lib/tauri'

beforeEach(() => {
  vi.clearAllMocks()
  mockDb.select.mockResolvedValue([])
  mockDb.execute.mockResolvedValue({ lastInsertId: 42 })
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

  it('auto-fetches keys on composable init', async () => {
    const { loading, keys } = useKeys()
    expect(loading.value).toBe(true)
    await new Promise((r) => setTimeout(r, 5))
    expect(loading.value).toBe(false)
    expect(Array.isArray(keys.value)).toBe(true)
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

    expect(newKey.keychain_id).toBe(`key-${mockUUID}`)

    expect(safeInvoke).toHaveBeenCalledWith('save_key_to_keychain', {
      id: `key-${mockUUID}`,
      secret: 'secret123',
    })

    expect(mockDb.execute).toHaveBeenCalled()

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

    expect(mockDb.execute).toHaveBeenCalledWith(
      expect.stringContaining('DELETE FROM keys'),
      [1]
    )

    expect(safeInvoke).toHaveBeenCalledWith('delete_key_from_keychain', {
      id: 'key-delete-me',
    })

    expect(keys.value).toHaveLength(0)
  })

  it('deleteKey no-ops if key not found', async () => {
    mockDb.select.mockResolvedValue([])
    const { keys, fetchKeys, deleteKey } = useKeys()
    await fetchKeys()

    mockDb.execute.mockClear()
    vi.mocked(safeInvoke).mockClear()

    await deleteKey(999)

    expect(mockDb.execute).not.toHaveBeenCalled()
    expect(safeInvoke).not.toHaveBeenCalled()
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
    vi.mocked(safeInvoke).mockResolvedValue('sk-my-secret-api-key')

    const { fetchKeys, getKeyValue } = useKeys()
    await fetchKeys()

    const value = await getKeyValue(1)
    expect(value).toBe('sk-my-secret-api-key')
    expect(safeInvoke).toHaveBeenCalledWith('get_key_from_keychain', {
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

    await updateKey({
      id: 1,
      name: 'Updated Name',
      vendor: 'NewVendor',
    })

    expect(mockDb.execute).toHaveBeenCalled()
    expect(safeInvoke).not.toHaveBeenCalled()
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

    expect(safeInvoke).toHaveBeenCalledWith('save_key_to_keychain', {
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
