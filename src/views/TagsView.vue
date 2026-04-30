<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Pencil, Trash2, X, Check } from 'lucide-vue-next'
import { useTags } from '@/composables/useTags'
import TagColorPicker from '@/components/tags/TagColorPicker.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import type { Tag } from '@/types/tag'

const { tags, loading, createTag, updateTag, deleteTag } = useTags()
const newTagName = ref('')
const editingId = ref<number | null>(null)
const editingName = ref('')
const deletingTag = ref<Tag | null>(null)

async function addTag(): Promise<void> {
  if (!newTagName.value.trim()) return
  await createTag({ name: newTagName.value.trim() })
  newTagName.value = ''
}

function startEdit(tag: Tag): void {
  editingId.value = tag.id
  editingName.value = tag.name
}

function cancelEdit(): void {
  editingId.value = null
  editingName.value = ''
}

async function saveEdit(tagId: number): Promise<void> {
  if (editingName.value.trim()) {
    await updateTag(tagId, { name: editingName.value.trim() })
  }
  editingId.value = null
}

async function changeColor(tagId: number, color: string): Promise<void> {
  await updateTag(tagId, { color })
}

async function confirmDelete(): Promise<void> {
  if (!deletingTag.value) return
  await deleteTag(deletingTag.value.id)
  deletingTag.value = null
}
</script>

<template>
  <div class="flex h-full flex-col">
    <!-- Header -->
    <div class="flex items-center justify-between border-b px-6 py-4">
      <h1 class="text-2xl font-bold">Tags</h1>
      <div class="flex items-center gap-2">
        <form class="flex items-center gap-2" @submit.prevent="addTag">
          <Input
            v-model="newTagName"
            placeholder="New tag name..."
            class="h-9 w-48"
            :disabled="loading"
          />
          <Button type="submit" size="sm" :disabled="loading">
            <Plus class="size-4" />
            Add Tag
          </Button>
        </form>
      </div>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-auto p-6">
      <!-- Loading -->
      <div v-if="loading" class="space-y-2">
        <div
          v-for="n in 3"
          :key="n"
          class="h-12 animate-pulse rounded-md bg-muted"
        />
      </div>

      <!-- Empty -->
      <div
        v-else-if="tags.length === 0"
        class="flex flex-col items-center justify-center py-16 text-center"
      >
        <p class="text-muted-foreground mb-2">
          No tags yet. Create one above to organize your keys.
        </p>
      </div>

      <!-- Tag list -->
      <div v-else class="space-y-1">
        <div
          v-for="tag in tags"
          :key="tag.id"
          class="flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors hover:bg-muted/50"
        >
          <!-- Color swatch -->
          <Popover>
            <PopoverTrigger as-child>
              <button
                class="size-5 shrink-0 rounded-full border-2 border-border transition-transform hover:scale-110"
                :style="{ backgroundColor: tag.color }"
                :title="'Change color'"
              />
            </PopoverTrigger>
            <PopoverContent class="w-auto p-2">
              <TagColorPicker
                @select="(color: string) => changeColor(tag.id, color)"
              />
            </PopoverContent>
          </Popover>

          <!-- Tag name -->
          <div class="flex-1">
            <template v-if="editingId === tag.id">
              <div class="flex items-center gap-1">
                <Input
                  v-model="editingName"
                  class="h-7 w-40 text-sm"
                  @keydown.enter="saveEdit(tag.id)"
                  @keydown.escape="cancelEdit()"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  @click="saveEdit(tag.id)"
                >
                  <Check class="size-3.5" />
                </Button>
                <Button variant="ghost" size="icon-sm" @click="cancelEdit()">
                  <X class="size-3.5" />
                </Button>
              </div>
            </template>
            <template v-else>
              <span class="text-sm font-medium">{{ tag.name }}</span>
            </template>
          </div>

          <!-- Key count -->
          <span class="text-xs text-muted-foreground">
            {{ tag.key_count ?? 0 }} key{{ tag.key_count !== 1 ? 's' : '' }}
          </span>

          <!-- Actions -->
          <div class="flex items-center gap-0.5">
            <Button
              v-if="editingId !== tag.id"
              variant="ghost"
              size="icon-sm"
              @click="startEdit(tag)"
            >
              <Pencil class="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              @click="deletingTag = tag"
            >
              <Trash2 class="size-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete confirmation dialog -->
    <div
      v-if="deletingTag"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      @click.self="deletingTag = null"
    >
      <div
        class="w-full max-w-sm rounded-lg border bg-background p-6 shadow-lg"
      >
        <h3 class="text-lg font-semibold">Delete Tag</h3>
        <p class="mt-2 text-sm text-muted-foreground">
          Remove tag "{{ deletingTag.name }}"
          <template v-if="(deletingTag.key_count ?? 0) > 0">
            from {{ deletingTag.key_count }} key{{
              deletingTag.key_count !== 1 ? 's' : ''
            }}</template
          >?
        </p>
        <div class="mt-4 flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            @click="deletingTag = null"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="sm"
            @click="confirmDelete()"
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
