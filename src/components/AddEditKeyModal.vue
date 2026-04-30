<!-- PLACEHOLDER — replaced in Task 3 -->
<script setup lang="ts">
import type { Key } from '@/types/key'

defineProps<{ open: boolean; editingKey?: Key | null }>()
defineEmits<{ close: []; saved: [] }>()
</script>

<template>
  <div v-if="open" class="hidden" data-testid="add-edit-modal-placeholder" />
</template>
