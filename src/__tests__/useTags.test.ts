// RED phase: Tests for useTags composable
// Must fail until useTags.ts is implemented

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

import { useTags } from '@/composables/useTags'
import Database from '@tauri-apps/plugin-sql'

beforeEach(() => {
  vi.clearAllMocks()
  mockDb.select.mockResolvedValue([])
  mockDb.execute.mockResolvedValue({ lastInsertId: 1 })
  vi.mocked(Database.load).mockResolvedValue(mockDb as unknown as Database)
})

describe('useTags composable', () => {
  it('exports all required CRUD functions', () => {
    const composable = useTags()
    expect(typeof composable.fetchTags).toBe('function')
    expect(typeof composable.createTag).toBe('function')
    expect(typeof composable.updateTag).toBe('function')
    expect(typeof composable.deleteTag).toBe('function')
  })

  it('returns reactive refs: tags, loading, error', () => {
    const composable = useTags()
    expect(composable.tags).toBeDefined()
    expect(Array.isArray(composable.tags.value)).toBe(true)
    expect(composable.loading).toBeDefined()
    expect(typeof composable.loading.value).toBe('boolean')
    expect(composable.error).toBeDefined()
  })

  it('auto-fetches tags on composable init', async () => {
    const { loading } = useTags()
    expect(loading.value).toBe(true)
    await new Promise((r) => setTimeout(r, 5))
    expect(loading.value).toBe(false)
  })

  it('fetchTags populates tags array from DB', async () => {
    mockDb.select.mockResolvedValue([
      { id: 1, name: 'Production', color: '#3b82f6', key_count: 3 },
      { id: 2, name: 'Staging', color: '#ef4444', key_count: 1 },
    ])
    const { tags, fetchTags } = useTags()
    await fetchTags()
    expect(tags.value).toHaveLength(2)
    expect(tags.value[0].name).toBe('Production')
    expect(tags.value[1].color).toBe('#ef4444')
  })

  it('fetchTags sets error on DB failure', async () => {
    mockDb.select.mockRejectedValue(new Error('DB error'))
    const { error, fetchTags } = useTags()
    await fetchTags()
    expect(error.value).toContain('DB error')
  })

  it('createTag upsert-by-name: returns existing if name matches', async () => {
    const existing = { id: 5, name: 'Production', color: '#3b82f6', key_count: 2 }
    mockDb.select.mockResolvedValue([existing])
    const { createTag } = useTags()
    const result = await createTag({ name: 'Production' })
    expect(result.id).toBe(5)
    expect(result.name).toBe('Production')
    // Should NOT have executed INSERT
    expect(mockDb.execute).not.toHaveBeenCalled()
  })

  it('createTag inserts new tag when name does not exist', async () => {
    // Auto-fetch consumes one select; then createTag: existing check + post-insert fetch
    mockDb.select
      .mockResolvedValueOnce([]) // auto-fetch from init
      .mockResolvedValueOnce([]) // existing check: tag does NOT exist
      .mockResolvedValueOnce([
        { id: 1, name: 'NewTag', color: '#6b7280', key_count: 0 },
      ]) // fetchTags after insert
    const { createTag } = useTags()
    await new Promise((r) => setTimeout(r, 5))
    const result = await createTag({ name: 'NewTag' })
    expect(result.name).toBe('NewTag')
    expect(mockDb.execute).toHaveBeenCalledWith(
      'INSERT INTO tags (name, color) VALUES ($1, $2)',
      ['NewTag', '#6b7280'],
    )
  })

  it('createTag accepts optional color', async () => {
    mockDb.select
      .mockResolvedValueOnce([]) // auto-fetch from init
      .mockResolvedValueOnce([]) // existing check
      .mockResolvedValueOnce([
        { id: 2, name: 'Custom Color', color: '#22c55e', key_count: 0 },
      ]) // post-insert fetch
    const { createTag } = useTags()
    await new Promise((r) => setTimeout(r, 5))
    const result = await createTag({ name: 'Custom Color', color: '#22c55e' })
    expect(result.color).toBe('#22c55e')
    expect(mockDb.execute).toHaveBeenCalledWith(
      'INSERT INTO tags (name, color) VALUES ($1, $2)',
      ['Custom Color', '#22c55e'],
    )
  })

  it('updateTag updates name when provided', async () => {
    mockDb.select.mockResolvedValue([])
    const { updateTag } = useTags()
    await updateTag(1, { name: 'Renamed' })
    expect(mockDb.execute).toHaveBeenCalledWith(
      'UPDATE tags SET name = $1 WHERE id = $2',
      ['Renamed', 1],
    )
  })

  it('updateTag updates color when provided', async () => {
    mockDb.select.mockResolvedValue([])
    const { updateTag } = useTags()
    await updateTag(1, { color: '#a855f7' })
    expect(mockDb.execute).toHaveBeenCalledWith(
      'UPDATE tags SET color = $1 WHERE id = $2',
      ['#a855f7', 1],
    )
  })

  it('updateTag updates both name and color', async () => {
    mockDb.select.mockResolvedValue([])
    const { updateTag } = useTags()
    await new Promise((r) => setTimeout(r, 5))
    await updateTag(1, { name: 'Renamed', color: '#a855f7' })
    expect(mockDb.execute).toHaveBeenCalledTimes(2) // 2 updates (name + color)
  })

  it('deleteTag removes key_tags and tag entries', async () => {
    mockDb.select.mockResolvedValue([
      { id: 1, name: 'ToDelete', color: '#6b7280', key_count: 0 },
    ])
    const { tags, deleteTag } = useTags()
    await new Promise((r) => setTimeout(r, 5))
    expect(tags.value).toHaveLength(1)
    vi.mocked(mockDb.execute).mockClear()

    await deleteTag(1)
    expect(mockDb.execute).toHaveBeenCalledWith(
      'DELETE FROM key_tags WHERE tag_id = $1',
      [1],
    )
    expect(mockDb.execute).toHaveBeenCalledWith(
      'DELETE FROM tags WHERE id = $1',
      [1],
    )
    expect(tags.value).toHaveLength(0)
  })
})
