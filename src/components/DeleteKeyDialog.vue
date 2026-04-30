<!-- PLACEHOLDER — replaced in Task 3 -->
<script setup lang="ts">
import type { Key } from '@/types/key'

defineProps<{ open: boolean; keyToDelete: Key | null }>()
defineEmits<{ close: []; confirm: [] }>()
</script>

<template>
  <div v-if="open" class="hidden" data-testid="delete-dialog-placeholder" />
</template>
