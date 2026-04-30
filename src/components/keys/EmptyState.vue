<script setup lang="ts">
import { Key, Plus } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'

defineEmits<{
  'add-key': []
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center py-16 text-center">
    <div
      class="mb-4 flex size-16 items-center justify-center rounded-full bg-muted"
    >
      <Key class="size-8 text-muted-foreground" />
    </div>
    <h2 class="text-xl font-semibold text-foreground">No API keys yet</h2>
    <p class="mt-2 max-w-sm text-sm text-muted-foreground">
      Add your first key to get started. Your keys are stored securely in your
      operating system&rsquo;s keychain.
    </p>
    <Button class="mt-6" @click="$emit('add-key')">
      <Plus class="size-4" />
      Add Your First Key
    </Button>
  </div>
</template>
