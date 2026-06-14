import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

describe('tauri utility', () => {
  const originalWindow = globalThis.window

  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    globalThis.window = originalWindow
  })

  describe('isTauri', () => {
    it('returns true when __TAURI_INTERNALS__ exists', async () => {
      globalThis.window = {
        __TAURI_INTERNALS__: { invoke: vi.fn() },
      } as unknown as Window & typeof globalThis

      const { isTauri } = await import('@/lib/tauri')
      expect(isTauri()).toBe(true)
    })

    it('returns false when __TAURI_INTERNALS__ is undefined', async () => {
      globalThis.window = {} as unknown as Window & typeof globalThis

      const { isTauri } = await import('@/lib/tauri')
      expect(isTauri()).toBe(false)
    })
  })

  describe('safeInvoke', () => {
    it('throws descriptive error when not in Tauri environment', async () => {
      globalThis.window = {} as unknown as Window & typeof globalThis

      const { safeInvoke } = await import('@/lib/tauri')
      await expect(safeInvoke('some_command')).rejects.toThrow(
        'Tauri IPC not available: cannot invoke "some_command"',
      )
    })

    it('throws error mentioning npm run tauri dev', async () => {
      globalThis.window = {} as unknown as Window & typeof globalThis

      const { safeInvoke } = await import('@/lib/tauri')
      await expect(safeInvoke('test')).rejects.toThrow('npm run tauri dev')
    })

    it('delegates to @tauri-apps/api/core invoke when in Tauri environment', async () => {
      const mockInvoke = vi.fn().mockResolvedValue('result-from-tauri')
      globalThis.window = {
        __TAURI_INTERNALS__: { invoke: mockInvoke },
      } as unknown as Window & typeof globalThis

      vi.doMock('@tauri-apps/api/core', () => ({
        invoke: mockInvoke,
      }))

      const { safeInvoke } = await import('@/lib/tauri')
      const result = await safeInvoke<string>('greet', { name: 'World' })

      expect(result).toBe('result-from-tauri')
      expect(mockInvoke).toHaveBeenCalledWith('greet', { name: 'World' })
    })
  })
})
