import type { Tag } from './tag'

export interface Key {
  id: number
  name: string
  description: string
  keychain_id: string
  vendor: string | null
  vendor_url: string | null
  env_var_name: string | null
  expires_at: string | null // ISO 8601
  sort_order: number
  created_at: string
  updated_at: string
  tags: Tag[] // populated on join
  // value is NEVER on this type — it lives only in the OS Keychain
}

export interface CreateKeyPayload {
  name: string
  value: string // goes to keychain, NOT to DB
  description?: string
  vendor?: string
  vendor_url?: string
  env_var_name?: string
  expires_at?: string // ISO 8601 or null
  tag_ids?: number[]
}

export interface BalanceInfo {
  provider: string
  total_grants: number | null
  total_used: number | null
  total_available: number | null
  reset_date: string | null
  is_valid: boolean
  supports_billing: boolean
  error: string | null
}

export interface UpdateKeyPayload {
  id: number
  name?: string
  value?: string // if present, update keychain too
  description?: string
  vendor?: string | null
  vendor_url?: string | null
  env_var_name?: string | null
  expires_at?: string | null
  tag_ids?: number[]
}
