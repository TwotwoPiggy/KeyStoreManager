<script setup lang="ts">
import { ref } from 'vue'
import { GripVertical } from 'lucide-vue-next'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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
  reorder: [orderedIds: number[]]
}>()

const draggedKeyId = ref<number | null>(null)

function onDragStart(keyId: number, e: DragEvent): void {
  draggedKeyId.value = keyId
  const el = e.target as HTMLElement
  el.classList.add('opacity-50')
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
  }
}

function onDragEnd(e: DragEvent): void {
  draggedKeyId.value = null
  const el = e.target as HTMLElement
  el.classList.remove('opacity-50')
}

function onDragOver(e: DragEvent): void {
  e.preventDefault()
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'move'
  }
}

function onDrop(targetKeyId: number, e: DragEvent, keys: Key[]): void {
  e.preventDefault()
  if (draggedKeyId.value === null || draggedKeyId.value === targetKeyId) return
  const orderedIds = keys.map((k) => k.id)
  const fromIdx = orderedIds.indexOf(draggedKeyId.value)
  const toIdx = orderedIds.indexOf(targetKeyId)
  if (fromIdx === -1 || toIdx === -1) return
  orderedIds.splice(fromIdx, 1)
  orderedIds.splice(toIdx, 0, draggedKeyId.value)
  emit('reorder', orderedIds)
  draggedKeyId.value = null
}

function onDragLeave(e: DragEvent): void {
  e.preventDefault()
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString()
}
</script>

<template>
  <div class="rounded-lg border">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="w-8" />
          <TableHead>Name</TableHead>
          <TableHead>Value</TableHead>
          <TableHead>Tags</TableHead>
          <TableHead>Vendor</TableHead>
          <TableHead>Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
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
          <TableRow
            :draggable="true"
            class="cursor-default"
            @dragstart="onDragStart(keyItem.id, $event)"
            @dragend="onDragEnd($event)"
            @dragover="onDragOver($event)"
            @drop="onDrop(keyItem.id, $event, keys)"
            @dragleave="onDragLeave($event)"
          >
            <TableCell class="w-8 p-0">
              <div class="flex h-full cursor-grab items-center justify-center">
                <GripVertical class="size-4 text-muted-foreground" />
              </div>
            </TableCell>
            <TableCell class="font-medium">{{ keyItem.name }}</TableCell>
            <TableCell>
              <MaskedValue
                :key-id="keyItem.id"
                :masked-value="keyItem.keychain_id"
                @copy-env-var="emit('copyEnvVar', keyItem)"
              />
            </TableCell>
            <TableCell>
              <div class="flex flex-wrap gap-1">
                <Badge
                  v-for="tag in keyItem.tags"
                  :key="tag.id"
                  variant="secondary"
                  :style="{
                    backgroundColor: tag.color + '20',
                    color: tag.color,
                    borderColor: tag.color + '40',
                  }"
                >
                  {{ tag.name }}
                </Badge>
              </div>
            </TableCell>
            <TableCell class="text-muted-foreground">
              {{ keyItem.vendor || '—' }}
            </TableCell>
            <TableCell class="text-sm text-muted-foreground">
              {{ formatDate(keyItem.created_at) }}
            </TableCell>
          </TableRow>
        </KeyContextMenu>
      </TableBody>
    </Table>
  </div>
</template>
