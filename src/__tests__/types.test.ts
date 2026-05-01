// RED phase test: These imports will fail until types are created
// Task 2 TDD: Verify TypeScript type definitions exist and have correct shape

import type { Key, CreateKeyPayload, UpdateKeyPayload } from '@/types/key'
import type { Tag, CreateTagPayload } from '@/types/tag'

// Structural validation: TypeScript compiler enforces these shapes
describe('Key types', () => {
  it('Key interface has all required fields', () => {
    const key: Key = {
      id: 1,
      name: 'Test Key',
      description: 'A test key',
      keychain_id: 'kc-123',
      vendor: null,
      vendor_url: null,
      env_var_name: null,
      expires_at: null,
      sort_order: 0,
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
      tags: [],
    }
    expect(key.id).toBe(1)
    expect(key.name).toBe('Test Key')
  })

  it('CreateKeyPayload requires name and value', () => {
    const payload: CreateKeyPayload = {
      name: 'My API Key',
      value: 'secret-value-123',
    }
    expect(payload.name).toBe('My API Key')
    expect(payload.value).toBe('secret-value-123')
  })

  it('CreateKeyPayload accepts optional fields', () => {
    const payload: CreateKeyPayload = {
      name: 'My API Key',
      value: 'secret-value-123',
      description: 'Optional description',
      vendor: 'Stripe',
      vendor_url: 'https://stripe.com',
      expires_at: '2027-01-01T00:00:00Z',
      tag_ids: [1, 2],
    }
    expect(payload.vendor).toBe('Stripe')
  })

  it('UpdateKeyPayload has id as required', () => {
    const payload: UpdateKeyPayload = {
      id: 1,
      name: 'Updated Key',
    }
    expect(payload.id).toBe(1)
  })
})

describe('Tag types', () => {
  it('Tag interface has id, name, color', () => {
    const tag: Tag = {
      id: 1,
      name: 'Production',
      color: '#3b82f6',
    }
    expect(tag.color).toBe('#3b82f6')
  })

  it('CreateTagPayload requires name, color optional', () => {
    const payload: CreateTagPayload = {
      name: 'New Tag',
    }
    expect(payload.name).toBe('New Tag')
    expect(payload.color).toBeUndefined()
  })
})
