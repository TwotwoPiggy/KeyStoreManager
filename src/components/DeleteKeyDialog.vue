<script setup lang="ts">
import { TriangleAlert } from 'lucide-vue-next'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { Key } from '@/types/key'

defineProps<{
  open: boolean
  keyToDelete: Key | null
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()

function onOpenChange(open: boolean): void {
  if (!open) emit('close')
}
</script>

<template>
  <Dialog :open="open" @update:open="onOpenChange">
    <DialogContent class="sm:max-w-md" :show-close-button="false">
      <DialogHeader>
        <div class="mb-2 flex items-center gap-2">
          <div
            class="flex size-10 items-center justify-center rounded-full bg-destructive/10"
          >
            <TriangleAlert class="size-5 text-destructive" />
          </div>
        </div>
        <DialogTitle>Delete API Key</DialogTitle>
        <DialogDescription>
          Are you sure you want to delete
          <span class="font-semibold text-foreground">
            &ldquo;{{ keyToDelete?.name }}&rdquo;
          </span>
          ? This action cannot be undone. The key value will be removed from
          your system keychain.
        </DialogDescription>
      </DialogHeader>

      <DialogFooter class="gap-2">
        <Button variant="outline" @click="emit('close')">Cancel</Button>
        <Button variant="destructive" @click="emit('confirm')">
          Delete
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
