<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'
</script>

<template>
  <div class="space-y-3 p-1">
    <!-- Header skeleton row -->
    <div class="flex items-center gap-4 rounded-lg border px-4 py-3">
      <Skeleton class="h-4 w-1/4" />
      <Skeleton class="h-4 w-1/5" />
      <Skeleton class="h-4 w-1/6" />
      <Skeleton class="h-4 w-1/6" />
      <Skeleton class="h-4 w-1/6" />
    </div>
    <!-- Data skeleton rows -->
    <div
      v-for="i in 5"
      :key="i"
      class="flex items-center gap-4 rounded-lg border px-4 py-3"
    >
      <Skeleton class="h-4 w-1/4" />
      <Skeleton class="h-4 w-1/5" />
      <Skeleton class="h-3 w-16 rounded-full" />
      <Skeleton class="h-4 w-20" />
      <Skeleton class="h-8 w-24" />
    </div>
  </div>
</template>
