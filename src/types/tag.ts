export interface Tag {
  id: number
  name: string
  color: string // hex color like '#3b82f6'
  key_count?: number // populated by fetchTags join
}

export interface CreateTagPayload {
  name: string
  color?: string // defaults to '#6b7280' (zinc-500) if not provided
}
