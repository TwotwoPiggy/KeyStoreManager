<script setup lang="ts">
import MaskedValue from './MaskedValue.vue'
import KeyContextMenu from './KeyContextMenu.vue'
import type { Key } from '@/types/key'

defineProps<{
  keys: Key[]
}>()

const emit = defineEmits<{
  edit: [key: Key]
  delete: [key: Key]
  reveal: [key: Key]
  copy: [key: Key]
  copyEnvVar: [key: Key]
}>()

function borderColor(keyItem: Key): string {
  return keyItem.tags.length > 0 ? keyItem.tags[0].color : 'transparent'
}
</script>

<template>
  <div class="divide-y rounded-lg border">
    <KeyContextMenu
      v-for="keyItem in keys"
      :key="keyItem.id"
      :key-item="keyItem"
      @edit="emit('edit', keyItem)"
      @delete="emit('delete', keyItem)"
      @reveal="emit('reveal', keyItem)"
      @copy="emit('copy', keyItem)"
      @copy-env-var="emit('copyEnvVar', keyItem)"
    >
      <div
        class="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted/50"
        :style="{ borderLeft: `3px solid ${borderColor(keyItem)}` }"
      >
        <!-- Key name -->
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium">{{ keyItem.name }}</p>
        </div>

        <!-- Masked value -->
        <div class="hidden sm:block">
          <MaskedValue
            :key-id="keyItem.id"
            :masked-value="keyItem.keychain_id"
            @copy-env-var="emit('copyEnvVar', keyItem)"
          />
        </div>

        <!-- Vendor -->
        <div
          v-if="keyItem.vendor"
          class="hidden text-xs text-muted-foreground md:block"
        >
          {{ keyItem.vendor }}
        </div>
      </div>
    </KeyContextMenu>
  </div>
</template>
