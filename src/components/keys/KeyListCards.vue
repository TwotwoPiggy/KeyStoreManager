<script setup lang="ts">
import { Eye, Copy, Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString()
}
</script>

<template>
  <div
    class="grid gap-4 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
  >
    <Card
      v-for="keyItem in keys"
      :key="keyItem.id"
      class="group cursor-pointer transition-shadow hover:shadow-md"
      @click="emit('edit', keyItem)"
    >
      <CardHeader class="pb-2">
        <div class="flex items-start justify-between gap-2">
          <CardTitle class="text-base">{{ keyItem.name }}</CardTitle>
        </div>
        <MaskedValue :value="keyItem.keychain_id" />
      </CardHeader>

      <CardContent class="pb-2">
        <div v-if="keyItem.tags.length > 0" class="flex flex-wrap gap-1">
          <Badge
            v-for="tag in keyItem.tags"
            :key="tag.id"
            variant="secondary"
            :style="{ backgroundColor: tag.color + '20', color: tag.color, borderColor: tag.color + '40' }"
          >
            {{ tag.name }}
          </Badge>
        </div>
        <div v-if="keyItem.vendor" class="mt-2 text-xs text-muted-foreground">
          {{ keyItem.vendor }}
        </div>
      </CardContent>

      <CardFooter class="pt-0">
        <div class="flex w-full items-center justify-between">
          <span class="text-xs text-muted-foreground">
            {{ formatDate(keyItem.created_at) }}
          </span>
          <div class="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
            <TooltipProvider :delay-duration="300">
              <Tooltip>
                <TooltipTrigger as-child>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    @click.stop="emit('reveal', keyItem)"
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
                    @click.stop="emit('copy', keyItem)"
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
                    @click.stop="emit('delete', keyItem)"
                  >
                    <Trash2 class="size-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </CardFooter>
    </Card>
  </div>
</template>
