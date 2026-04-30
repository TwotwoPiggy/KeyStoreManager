<script setup lang="ts">
import { Eye, Copy, Pencil, Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import MaskedValue from './MaskedValue.vue'
import type { Key } from '@/types/key'

defineProps<{
  keys: Key[]
}>()

const emit = defineEmits<{
  edit: [key: Key]
  delete: [key: Key]
  reveal: [key: Key]
  copy: [key: Key]
}>()

function borderColor(keyItem: Key): string {
  return keyItem.tags.length > 0 ? keyItem.tags[0].color : 'transparent'
}
</script>

<template>
  <div class="divide-y rounded-lg border">
    <div
      v-for="keyItem in keys"
      :key="keyItem.id"
      class="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted/50"
      :style="{ borderLeft: `3px solid ${borderColor(keyItem)}` }"
    >
      <!-- Key name -->
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium">{{ keyItem.name }}</p>
      </div>

      <!-- Masked value -->
      <div class="hidden sm:block">
        <MaskedValue :value="keyItem.keychain_id" />
      </div>

      <!-- Vendor -->
      <div v-if="keyItem.vendor" class="hidden text-xs text-muted-foreground md:block">
        {{ keyItem.vendor }}
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-0.5">
        <TooltipProvider :delay-duration="300">
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-sm"
                @click="emit('reveal', keyItem)"
              >
                <Eye class="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Reveal</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <TooltipProvider :delay-duration="300">
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-sm"
                @click="emit('copy', keyItem)"
              >
                <Copy class="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <TooltipProvider :delay-duration="300">
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-sm"
                @click="emit('edit', keyItem)"
              >
                <Pencil class="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Edit</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <TooltipProvider :delay-duration="300">
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-sm"
                @click="emit('delete', keyItem)"
              >
                <Trash2 class="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  </div>
</template>
