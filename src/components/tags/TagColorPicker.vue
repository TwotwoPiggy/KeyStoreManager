<script setup lang="ts">
const emit = defineEmits<{ select: [color: string] }>()

const presetColors = [
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#84cc16',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#a855f7',
  '#ec4899',
  '#6b7280',
  '#94a3b8',
]
</script>
<template>
  <div class="flex flex-wrap gap-1.5">
    <button
      v-for="color in presetColors"
      :key="color"
      class="size-6 rounded-full border-2 border-border transition-transform hover:scale-110"
      :style="{ backgroundColor: color }"
      @click="emit('select', color)"
    />
  </div>
</template>
