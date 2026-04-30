<script setup lang="ts">
import { ref, computed } from 'vue'
import { Plus, X } from 'lucide-vue-next'
import { useTags } from '@/composables/useTags'
import { Button } from '@/components/ui/button'

const props = defineProps<{ modelValue: number[] }>()
const emit = defineEmits<{ 'update:modelValue': [value: number[]] }>()

const { tags, createTag } = useTags()
const search = ref('')
const open = ref(false)

function toggleTag(tagId: number): void {
  const current = [...props.modelValue]
  const idx = current.indexOf(tagId)
  if (idx >= 0) current.splice(idx, 1)
  else current.push(tagId)
  emit('update:modelValue', current)
}

async function createAndSelect(): Promise<void> {
  const tag = await createTag({ name: search.value.trim() })
  emit('update:modelValue', [...props.modelValue, tag.id])
  search.value = ''
}

function removeTag(tagId: number): void {
  emit(
    'update:modelValue',
    props.modelValue.filter((id) => id !== tagId),
  )
}

const selectedTags = computed(() =>
  tags.value.filter((t) => props.modelValue.includes(t.id)),
)

const filteredTags = computed(() => {
  if (!search.value) return tags.value
  return tags.value.filter((t) =>
    t.name.toLowerCase().includes(search.value.toLowerCase()),
  )
})

const canCreate = computed(() => {
  return (
    search.value.trim() &&
    !tags.value.some(
      (t) => t.name.toLowerCase() === search.value.trim().toLowerCase(),
    )
  )
})

const showDropdown = computed(() => open.value)
</script>
<template>
  <div class="relative">
    <!-- Selected tags -->
    <div
      class="flex min-h-[2.25rem] flex-wrap items-center gap-1 rounded-md border border-input bg-transparent px-3 py-1.5 text-sm shadow-sm"
      @click="open = !open"
      role="button"
      tabindex="0"
      @keydown.enter="open = !open"
    >
      <template v-if="selectedTags.length > 0">
        <span
          v-for="tag in selectedTags"
          :key="tag.id"
          class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
          :style="{
            backgroundColor: tag.color + '20',
            color: tag.color,
            border: '1px solid ' + tag.color + '40',
          }"
        >
          {{ tag.name }}
          <button
            type="button"
            class="ml-0.5 rounded-full hover:bg-black/10"
            @click.stop="removeTag(tag.id)"
          >
            <X class="size-3" />
          </button>
        </span>
      </template>
      <span v-if="selectedTags.length === 0" class="text-muted-foreground">
        Select tags...
      </span>
    </div>

    <!-- Dropdown -->
    <div
      v-if="showDropdown"
      class="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-md"
    >
      <!-- Search input -->
      <div class="border-b px-3 py-2">
        <input
          v-model="search"
          type="text"
          class="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          placeholder="Search or type to create..."
          @keydown.enter.prevent="
            canCreate ? createAndSelect() : undefined
          "
        />
      </div>

      <!-- Tag list -->
      <div class="max-h-48 overflow-auto p-1">
        <template v-if="filteredTags.length > 0">
          <button
            v-for="tag in filteredTags"
            :key="tag.id"
            type="button"
            class="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm transition-colors hover:bg-accent"
            @click="toggleTag(tag.id)"
          >
            <span
              class="size-2.5 rounded-full shrink-0"
              :style="{ backgroundColor: tag.color }"
            />
            <span class="flex-1 text-left">{{ tag.name }}</span>
            <span
              v-if="props.modelValue.includes(tag.id)"
              class="text-xs text-primary"
            >
              &#10003;
            </span>
          </button>
        </template>
        <p
          v-else-if="!canCreate"
          class="px-2 py-4 text-center text-sm text-muted-foreground"
        >
          No tags found
        </p>
      </div>

      <!-- Create new tag -->
      <div
        v-if="canCreate"
        class="border-t p-1"
      >
        <Button
          variant="ghost"
          class="w-full justify-start text-sm"
          size="sm"
          @click="createAndSelect()"
        >
          <Plus class="size-3.5 mr-1.5" />
          Create "{{ search.trim() }}"
        </Button>
      </div>
    </div>
  </div>
</template>
