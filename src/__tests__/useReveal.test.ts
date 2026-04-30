// RED phase: Tests for useReveal composable
// Must fail until useReveal.ts is implemented

import { describe, it, expect, vi, afterEach } from 'vitest'

import { useReveal } from '@/composables/useReveal'

describe('useReveal composable', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('exports reveal, hide, isRevealed, and revealedKeyId', () => {
    const { revealedKeyId, reveal, hide, isRevealed } = useReveal()
    expect(revealedKeyId).toBeDefined()
    expect(typeof reveal).toBe('function')
    expect(typeof hide).toBe('function')
    expect(typeof isRevealed).toBe('function')
  })

  it('revealedKeyId is null initially', () => {
    const { revealedKeyId } = useReveal()
    expect(revealedKeyId.value).toBeNull()
  })

  it('reveal sets revealedKeyId to the given id', () => {
    const { revealedKeyId, reveal } = useReveal()
    reveal(42)
    expect(revealedKeyId.value).toBe(42)
  })

  it('isRevealed returns true for the revealed key id', () => {
    const { reveal, isRevealed } = useReveal()
    reveal(7)
    expect(isRevealed(7)).toBe(true)
    expect(isRevealed(99)).toBe(false)
  })

  it('hide clears revealedKeyId', () => {
    const { revealedKeyId, reveal, hide } = useReveal()
    reveal(1)
    expect(revealedKeyId.value).toBe(1)
    hide()
    expect(revealedKeyId.value).toBeNull()
  })

  it('auto-hides after timeout (5s default)', async () => {
    vi.useFakeTimers()
    const { revealedKeyId, reveal } = useReveal()
    reveal(100)
    expect(revealedKeyId.value).toBe(100)

    // Advance time by 5 seconds
    vi.advanceTimersByTime(5000)
    expect(revealedKeyId.value).toBeNull()
  })

  it('respects custom timeout duration', async () => {
    vi.useFakeTimers()
    const { revealedKeyId, reveal } = useReveal(3000)
    reveal(200)
    expect(revealedKeyId.value).toBe(200)

    // 2 seconds — not yet hidden
    vi.advanceTimersByTime(2000)
    expect(revealedKeyId.value).toBe(200)

    // 3 seconds — should be hidden
    vi.advanceTimersByTime(1000)
    expect(revealedKeyId.value).toBeNull()
  })

  it('revealing a different key resets the timer', async () => {
    vi.useFakeTimers()
    const { revealedKeyId, reveal } = useReveal(5000)
    reveal(1)
    expect(revealedKeyId.value).toBe(1)

    vi.advanceTimersByTime(2000)
    reveal(2)
    expect(revealedKeyId.value).toBe(2)

    // Old timer cancelled, so after 3s total (only 1s since new reveal) still visible
    vi.advanceTimersByTime(1000)
    expect(revealedKeyId.value).toBe(2)

    // After full 5s from second reveal
    vi.advanceTimersByTime(4000)
    expect(revealedKeyId.value).toBeNull()
  })
})
