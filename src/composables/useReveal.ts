import { ref, onUnmounted } from 'vue'

export function useReveal(timeoutMs = 5000) {
  const revealedKeyId = ref<number | null>(null)
  let timer: ReturnType<typeof setTimeout> | null = null

  function reveal(keyId: number): void {
    // Clear any existing timer
    clearTimer()
    revealedKeyId.value = keyId
    // Auto-hide after timeout
    timer = setTimeout(() => {
      revealedKeyId.value = null
    }, timeoutMs)
  }

  function hide(): void {
    clearTimer()
    revealedKeyId.value = null
  }

  function clearTimer(): void {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  }

  function isRevealed(keyId: number): boolean {
    return revealedKeyId.value === keyId
  }

  // Cleanup on component unmount
  onUnmounted(() => clearTimer())

  return { revealedKeyId, reveal, hide, isRevealed }
}
