import { ref } from 'vue'
import Database from '@tauri-apps/plugin-sql'
import type { Tag, CreateTagPayload } from '@/types/tag'

let db: Database | null = null

async function getDb(): Promise<Database> {
  if (!db) {
    db = await Database.load('sqlite:apikeymanager.db')
  }
  return db
}

export function useTags() {
  const tags = ref<Tag[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchTags(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const database = await getDb()
      tags.value = await database.select<Tag[]>(
        `SELECT t.*, (SELECT COUNT(*) FROM key_tags WHERE tag_id = t.id) as key_count
         FROM tags t ORDER BY t.name ASC`,
      )
    } catch (e: unknown) {
      error.value = String(e)
    } finally {
      loading.value = false
    }
  }

  async function createTag(payload: CreateTagPayload): Promise<Tag> {
    const database = await getDb()
    // Upsert: if tag name exists, return existing; else create new
    const existing = await database.select<Tag[]>(
      'SELECT * FROM tags WHERE name = $1',
      [payload.name],
    )
    if (existing.length > 0) return existing[0]

    await database.execute(
      'INSERT INTO tags (name, color) VALUES ($1, $2)',
      [payload.name, payload.color || '#6b7280'],
    )
    await fetchTags()
    return tags.value.find((t) => t.name === payload.name)!
  }

  async function updateTag(
    id: number,
    payload: Partial<CreateTagPayload>,
  ): Promise<void> {
    const database = await getDb()
    if (payload.name) {
      await database.execute('UPDATE tags SET name = $1 WHERE id = $2', [
        payload.name,
        id,
      ])
    }
    if (payload.color) {
      await database.execute('UPDATE tags SET color = $1 WHERE id = $2', [
        payload.color,
        id,
      ])
    }
    await fetchTags()
  }

  async function deleteTag(id: number): Promise<void> {
    const database = await getDb()
    await database.execute('DELETE FROM key_tags WHERE tag_id = $1', [id])
    await database.execute('DELETE FROM tags WHERE id = $1', [id])
    tags.value = tags.value.filter((t) => t.id !== id)
  }

  // Init
  fetchTags()

  return { tags, loading, error, fetchTags, createTag, updateTag, deleteTag }
}
