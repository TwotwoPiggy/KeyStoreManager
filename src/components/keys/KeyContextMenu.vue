<script setup lang="ts">
import { Copy, Eye, FileCode, Pencil, Trash2 } from 'lucide-vue-next'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'
import type { Key } from '@/types/key'

defineProps<{ keyItem: Key }>()
const emit = defineEmits<{
  edit: []
  delete: []
  reveal: []
  copy: []
  copyEnvVar: []
}>()
</script>
<template>
  <ContextMenu>
    <ContextMenuTrigger as-child>
      <slot />
    </ContextMenuTrigger>
    <ContextMenuContent class="w-48">
      <ContextMenuItem @select="emit('copy')">
        <Copy class="mr-2 size-4" />
        Copy Value
        <ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem @select="emit('copyEnvVar')">
        <FileCode class="mr-2 size-4" />
        Copy as Env Var
        <ContextMenuShortcut>Ctrl+E</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuItem @select="emit('reveal')">
        <Eye class="mr-2 size-4" />
        Reveal Value
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem @select="emit('edit')">
        <Pencil class="mr-2 size-4" />
        Edit
      </ContextMenuItem>
      <ContextMenuItem
        @select="emit('delete')"
        class="text-destructive focus:text-destructive"
      >
        <Trash2 class="mr-2 size-4" />
        Delete
      </ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
</template>
