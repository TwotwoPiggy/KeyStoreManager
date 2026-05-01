import { ref } from 'vue'
import { toast } from 'vue-sonner'

export function useClipboard() {
  const copied = ref(false)
  let timer: ReturnType<typeof setTimeout> | null = null

  async function copy(text: string, message?: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text)
      copied.value = true
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        copied.value = false
      }, 2000)
      toast.success(message || 'Copied to clipboard')
      return true
    } catch {
      copied.value = false
      return false
    }
  }

  return { copied, copy }
}
