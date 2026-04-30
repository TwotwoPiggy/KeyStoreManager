<script setup lang="ts">
defineProps<{ value?: string; revealed?: boolean }>()
</script>

<template>
  <code class="text-sm font-mono text-muted-foreground select-all">
    <template v-if="!value">••••••••••••</template>
    <template v-else-if="revealed">{{ value }}</template>
    <template v-else>••••••••{{ value.slice(-4) }}</template>
  </code>
</template>
