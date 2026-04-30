// RED phase: Tests for useClipboard composable
// Must fail until useClipboard.ts is implemented

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

import { useClipboard } from '@/composables/useClipboard'

// Mock navigator.clipboard
const mockWriteText = vi.fn()

beforeEach(() => {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: mockWriteText },
    writable: true,
    configurable: true,
  })
  vi.useRealTimers()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useClipboard composable', () => {
  it('exports copied ref and copy function', () => {
    const { copied, copy } = useClipboard()
    expect(copied).toBeDefined()
    expect(copied.value).toBe(false)
    expect(typeof copy).toBe('function')
  })

  it('copy writes text to clipboard and sets copied to true', async () => {
    mockWriteText.mockResolvedValue(undefined)
    const { copied, copy } = useClipboard()
    const result = await copy('sk-secret-key')
    expect(result).toBe(true)
    expect(mockWriteText).toHaveBeenCalledWith('sk-secret-key')
    expect(copied.value).toBe(true)
  })

  it('copy returns false on clipboard error', async () => {
    mockWriteText.mockRejectedValue(new Error('Permission denied'))
    const { copied, copy } = useClipboard()
    const result = await copy('test-value')
    expect(result).toBe(false)
    expect(copied.value).toBe(false)
  })

  it('copied ref auto-resets to false after 2 seconds', async () => {
    vi.useFakeTimers()
    mockWriteText.mockResolvedValue(undefined)
    const { copied, copy } = useClipboard()
    await copy('test')
    expect(copied.value).toBe(true)

    // 1 second — still true
    vi.advanceTimersByTime(1000)
    expect(copied.value).toBe(true)

    // 2 seconds — should reset
    vi.advanceTimersByTime(1000)
    expect(copied.value).toBe(false)
  })

  it('calling copy again resets the timer', async () => {
    vi.useFakeTimers()
    mockWriteText.mockResolvedValue(undefined)
    const { copied, copy } = useClipboard()
    await copy('first')
    expect(copied.value).toBe(true)

    vi.advanceTimersByTime(1500)
    await copy('second')
    expect(copied.value).toBe(true)

    // 1.5s after second copy — still true
    vi.advanceTimersByTime(1500)
    expect(copied.value).toBe(true)

    // 2s after second copy — false
    vi.advanceTimersByTime(500)
    expect(copied.value).toBe(false)
  })
})
