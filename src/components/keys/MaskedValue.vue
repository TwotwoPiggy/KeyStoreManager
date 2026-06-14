<script setup lang="ts">
import { ref, watch, inject, type Ref } from 'vue'
import { Eye, EyeOff, Copy, Check, FileCode } from 'lucide-vue-next'
import { useKeys } from '@/composables/useKeys'
import { useReveal } from '@/composables/useReveal'
import { useClipboard } from '@/composables/useClipboard'
import { Button } from '@/components/ui/button'

const props = defineProps<{ keyId: number; maskedValue?: string; keyName?: string }>()
const emit = defineEmits<{
  copyEnvVar: []
}>()

const { getKeyValue } = useKeys()
const { isRevealed, reveal, hide } = useReveal(5000)
const { copied, copy } = useClipboard()

const revealed = ref(false)
const fullValue = ref('')

// Context menu handlers from parent KeysView via provide/inject
const contextRevealId = inject<Ref<number | null>>('contextRevealId', ref(null))
const contextCopyText = inject<Ref<string | null>>('contextCopyText', ref(null))

// Watch for context menu reveal trigger
watch(
  () => contextRevealId?.value,
  async (id) => {
    if (id === props.keyId) {
      if (!fullValue.value) {
        fullValue.value = await getKeyValue(props.keyId)
      }
      reveal(props.keyId)
      revealed.value = true
      if (contextRevealId) contextRevealId.value = null
    }
  },
)

// Watch for context menu copy trigger (all MaskedValue instances receive this)
watch(
  () => contextCopyText?.value,
  async (text) => {
    if (text !== null) {
      await copy(text)
      if (contextCopyText) contextCopyText.value = null
    }
  },
)

async function toggleReveal(): Promise<void> {
  if (isRevealed(props.keyId)) {
    hide()
    revealed.value = false
    return
  }
  if (!fullValue.value) {
    fullValue.value = await getKeyValue(props.keyId)
  }
  reveal(props.keyId)
  revealed.value = true
}

async function handleCopy(): Promise<void> {
  if (!fullValue.value) {
    fullValue.value = await getKeyValue(props.keyId)
  }
  await copy(fullValue.value)
}

// Reset on blur (auto-hide handled by useReveal timer)
function onBlur(): void {
  hide()
  revealed.value = false
}

watch(
  () => isRevealed(props.keyId),
  (val) => {
    if (!val) revealed.value = false
  },
)
</script>
<template>
  <div class="flex items-center gap-1.5" @blur="onBlur" @click.stop>
    <code
      class="select-all text-sm font-mono"
      :class="revealed ? 'text-foreground' : 'text-muted-foreground'"
    >
      <template v-if="revealed">{{ fullValue }}</template>
      <template v-else>
        ••••••••{{ maskedValue?.slice(-4) || '••••' }}
      </template>
    </code>
    <Button
      variant="ghost"
      size="icon-sm"
      @click="toggleReveal"
      :title="revealed ? 'Hide' : 'Reveal'"
    >
      <EyeOff v-if="revealed" class="size-3.5" />
      <Eye v-else class="size-3.5" />
    </Button>
    <Button
      variant="ghost"
      size="icon-sm"
      @click="handleCopy"
      :title="copied ? 'Copied!' : 'Copy to clipboard'"
    >
      <Check v-if="copied" class="size-3.5 text-green-500" />
      <Copy v-else class="size-3.5" />
    </Button>
    <Button
      variant="ghost"
      size="icon-sm"
      :title="'Copy as Env Var'"
      @click="emit('copyEnvVar')"
    >
      <FileCode class="size-3.5" />
    </Button>
  </div>
</template>
