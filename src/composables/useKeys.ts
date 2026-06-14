import { ref, type Ref } from 'vue'
import Database from '@tauri-apps/plugin-sql'
import { safeInvoke } from '@/lib/tauri'
import type { Key, CreateKeyPayload, UpdateKeyPayload } from '@/types/key'
import type { Tag } from '@/types/tag'

let db: Database | null = null

async function getDb(): Promise<Database> {
  if (!db) {
    db = await Database.load('sqlite:apikeymanager.db')
  }
  return db
}

type FlatRow = Record<string, unknown> & {
  id: number
  name: string
  description: string
  keychain_id: string
  vendor: string | null
  vendor_url: string | null
  env_var_name: string | null
  expires_at: string | null
  sort_order: number
  created_at: string
  updated_at: string
  tag_ids: string | null
  tag_names: string | null
  tag_colors: string | null
}

function parseJoinedTags(
  ids: string | null,
  names: string | null,
  colors: string | null,
): Tag[] {
  if (!ids || !names) return []
  const idArr = ids.split(',').map(Number)
  const nameArr = names.split(',')
  const colorArr = (colors || '').split(',')
  return idArr.map((id, i) => ({
    id,
    name: nameArr[i] || '',
    color: colorArr[i] || '#6b7280',
  }))
}

function rowToKey(row: FlatRow): Key {
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    keychain_id: row.keychain_id,
    vendor: row.vendor ?? null,
    vendor_url: row.vendor_url ?? null,
    env_var_name: row.env_var_name ?? null,
    expires_at: row.expires_at ?? null,
    sort_order: row.sort_order ?? 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
    tags: parseJoinedTags(row.tag_ids, row.tag_names, row.tag_colors),
  }
}

export function useKeys() {
  const keys: Ref<Key[]> = ref<Key[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchKeys(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const database = await getDb()
      const rows = await database.select<FlatRow[]>(
        `SELECT k.*, GROUP_CONCAT(t.name, ',') as tag_names,
                GROUP_CONCAT(t.color, ',') as tag_colors,
                GROUP_CONCAT(t.id, ',') as tag_ids
         FROM keys k
         LEFT JOIN key_tags kt ON k.id = kt.key_id
         LEFT JOIN tags t ON kt.tag_id = t.id
         GROUP BY k.id
         ORDER BY k.sort_order ASC, k.created_at DESC`,
      )
      keys.value = (rows as FlatRow[]).map(rowToKey)
    } catch (e: unknown) {
      error.value = String(e)
    } finally {
      loading.value = false
    }
  }

  async function createKey(payload: CreateKeyPayload): Promise<Key> {
    const keychainId = `key-${crypto.randomUUID()}`
    await safeInvoke('save_key_to_keychain', { id: keychainId, secret: payload.value })

    const database = await getDb()
    const result = await database.execute(
      `INSERT INTO keys (name, description, keychain_id, vendor, vendor_url, env_var_name, expires_at, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM keys))`,
      [
        payload.name,
        payload.description || '',
        keychainId,
        payload.vendor || null,
        payload.vendor_url || null,
        payload.env_var_name ?? null,
        payload.expires_at || null,
      ],
    )
    const newId = result.lastInsertId as number

    if (payload.tag_ids && payload.tag_ids.length > 0) {
      for (const tagId of payload.tag_ids) {
        await database.execute(
          'INSERT INTO key_tags (key_id, tag_id) VALUES ($1, $2)',
          [newId, tagId],
        )
      }
    }

    const now = new Date().toISOString()
    const newKey: Key = {
      id: newId,
      name: payload.name,
      description: payload.description || '',
      keychain_id: keychainId,
      vendor: payload.vendor ?? null,
      vendor_url: payload.vendor_url ?? null,
      env_var_name: payload.env_var_name ?? null,
      expires_at: payload.expires_at ?? null,
      sort_order: 0,
      created_at: now,
      updated_at: now,
      tags: [],
    }

    await fetchKeys()
    return newKey
  }

  async function updateKey(payload: UpdateKeyPayload): Promise<void> {
    const database = await getDb()
    await database.execute(
      `UPDATE keys
       SET name = COALESCE($2, name),
           description = COALESCE($3, description),
           vendor = $4,
           vendor_url = $5,
           env_var_name = COALESCE($6, env_var_name),
           expires_at = $7,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [
        payload.id,
        payload.name ?? null,
        payload.description ?? null,
        payload.vendor ?? null,
        payload.vendor_url ?? null,
        payload.env_var_name ?? null,
        payload.expires_at ?? null,
      ],
    )

    if (payload.value) {
      const key = keys.value.find((k) => k.id === payload.id)
      if (key) {
        await safeInvoke('save_key_to_keychain', {
          id: key.keychain_id,
          secret: payload.value,
        })
      }
    }

    if (payload.tag_ids !== undefined) {
      await database.execute('DELETE FROM key_tags WHERE key_id = $1', [
        payload.id,
      ])
      for (const tagId of payload.tag_ids) {
        await database.execute(
          'INSERT INTO key_tags (key_id, tag_id) VALUES ($1, $2)',
          [payload.id, tagId],
        )
      }
    }

    await fetchKeys()
  }

  async function deleteKey(id: number): Promise<void> {
    const key = keys.value.find((k) => k.id === id)
    if (!key) return

    const database = await getDb()
    await database.execute('DELETE FROM keys WHERE id = $1', [id])
    await safeInvoke('delete_key_from_keychain', { id: key.keychain_id })

    keys.value = keys.value.filter((k) => k.id !== id)
  }

  async function getKeyValue(id: number): Promise<string> {
    const key = keys.value.find((k) => k.id === id)
    if (!key) throw new Error('Key not found')
    return (await safeInvoke('get_key_from_keychain', {
      id: key.keychain_id,
    })) as string
  }

  async function updateSortOrder(orderedIds: number[]): Promise<void> {
    const database = await getDb()
    for (let i = 0; i < orderedIds.length; i++) {
      await database.execute('UPDATE keys SET sort_order = $1 WHERE id = $2', [
        i,
        orderedIds[i],
      ])
    }
    await fetchKeys()
  }

  // ── Balance Cache ──

  interface BalanceCacheRow {
    provider: string
    response_json: string
    cached_at: string
  }

  async function getBalanceCache(provider: string): Promise<BalanceCacheRow | null> {
    const database = await getDb()
    const rows = await database.select<BalanceCacheRow[]>(
      'SELECT provider, response_json, cached_at FROM balance_cache WHERE provider = $1',
      [provider],
    )
    return rows.length > 0 ? rows[0] : null
  }

  async function saveBalanceCache(provider: string, responseJson: string): Promise<void> {
    const database = await getDb()
    const now = new Date().toISOString()
    await database.execute(
      `INSERT INTO balance_cache (provider, response_json, cached_at)
       VALUES ($1, $2, $3)
       ON CONFLICT(provider) DO UPDATE SET response_json = $2, cached_at = $3`,
      [provider, responseJson, now],
    )
  }

  async function getAllBalanceCacheKeys(): Promise<string[]> {
    const database = await getDb()
    const rows = await database.select<{ provider: string }[]>(
      'SELECT provider FROM balance_cache',
    )
    return rows.map(r => r.provider)
  }

  function isCacheStale(cachedAt: string, ttlMs: number = 5 * 60 * 1000): boolean {
    const age = Date.now() - new Date(cachedAt).getTime()
    return age > ttlMs
  }

  fetchKeys()

  return {
    keys,
    loading,
    error,
    fetchKeys,
    createKey,
    updateKey,
    deleteKey,
    getKeyValue,
    updateSortOrder,
    getBalanceCache,
    saveBalanceCache,
    getAllBalanceCacheKeys,
    isCacheStale,
  }
}
