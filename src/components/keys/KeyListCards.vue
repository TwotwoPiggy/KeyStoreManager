<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString()
}
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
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
      <Card
        class="group cursor-pointer transition-shadow hover:shadow-md"
        @click="emit('edit', keyItem)"
      >
        <CardHeader class="pb-2">
          <div class="flex items-start justify-between gap-2">
            <CardTitle class="text-base">{{ keyItem.name }}</CardTitle>
          </div>
          <MaskedValue
            :key-id="keyItem.id"
            :masked-value="keyItem.keychain_id"
            @copy-env-var="emit('copyEnvVar', keyItem)"
          />
        </CardHeader>

        <CardContent class="pb-2">
          <div v-if="keyItem.tags.length > 0" class="flex flex-wrap gap-1">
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
          <div
            v-if="keyItem.vendor"
            class="mt-2 text-xs text-muted-foreground"
          >
            {{ keyItem.vendor }}
          </div>
        </CardContent>

        <CardFooter class="pt-0">
          <div class="flex w-full items-center justify-between">
            <span class="text-xs text-muted-foreground">
              {{ formatDate(keyItem.created_at) }}
            </span>
          </div>
        </CardFooter>
      </Card>
    </KeyContextMenu>
  </div>
</template>
