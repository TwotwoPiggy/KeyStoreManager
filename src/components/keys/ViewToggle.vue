<script setup lang="ts">
import { ref, watch } from 'vue'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Table, LayoutGrid, List } from 'lucide-vue-next'

const model = ref(localStorage.getItem('keyViewMode') || 'table')

const emit = defineEmits<{
  'update:mode': [mode: string]
}>()

watch(
  model,
  (val) => {
    localStorage.setItem('keyViewMode', val)
    emit('update:mode', val)
  },
  { immediate: true },
)
</script>

<template>
  <ToggleGroup v-model="model" type="single" size="sm" variant="outline">
    <ToggleGroupItem value="table" aria-label="Table view">
      <Table class="size-4" />
    </ToggleGroupItem>
    <ToggleGroupItem value="cards" aria-label="Card view">
      <LayoutGrid class="size-4" />
    </ToggleGroupItem>
    <ToggleGroupItem value="list" aria-label="List view">
      <List class="size-4" />
    </ToggleGroupItem>
  </ToggleGroup>
</template>
