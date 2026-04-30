<script setup lang="ts">
import { Eye, Copy, Pencil, Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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
  <div class="rounded-lg border">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Value</TableHead>
          <TableHead>Tags</TableHead>
          <TableHead>Vendor</TableHead>
          <TableHead>Created</TableHead>
          <TableHead class="w-[120px] text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="keyItem in keys" :key="keyItem.id">
          <TableCell class="font-medium">{{ keyItem.name }}</TableCell>
          <TableCell>
            <MaskedValue :value="keyItem.keychain_id" />
          </TableCell>
          <TableCell>
            <div class="flex flex-wrap gap-1">
              <Badge
                v-for="tag in keyItem.tags"
                :key="tag.id"
                variant="secondary"
                :style="{ backgroundColor: tag.color + '20', color: tag.color, borderColor: tag.color + '40' }"
              >
                {{ tag.name }}
              </Badge>
            </div>
          </TableCell>
          <TableCell class="text-muted-foreground">
            {{ keyItem.vendor || '—' }}
          </TableCell>
          <TableCell class="text-muted-foreground text-sm">
            {{ formatDate(keyItem.created_at) }}
          </TableCell>
          <TableCell class="text-right">
            <div class="flex items-center justify-end gap-0.5">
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
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
