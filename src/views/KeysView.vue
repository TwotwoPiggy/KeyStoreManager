<script setup lang="ts">
import { ref } from 'vue'
import { Plus } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { useKeys } from '@/composables/useKeys'
import ViewToggle from '@/components/keys/ViewToggle.vue'
import KeyListTable from '@/components/keys/KeyListTable.vue'
import KeyListCards from '@/components/keys/KeyListCards.vue'
import KeyListRows from '@/components/keys/KeyListRows.vue'
import EmptyState from '@/components/keys/EmptyState.vue'
import LoadingSkeleton from '@/components/keys/LoadingSkeleton.vue'
import AddEditKeyModal from '@/components/AddEditKeyModal.vue'
import DeleteKeyDialog from '@/components/DeleteKeyDialog.vue'
import type { Key } from '@/types/key'

const { keys, loading, error, deleteKey, fetchKeys } = useKeys()

const viewMode = ref(localStorage.getItem('keyViewMode') || 'table')
const showAddModal = ref(false)
const editingKey = ref<Key | null>(null)
const deletingKey = ref<Key | null>(null)

function onViewModeChange(mode: string): void {
  viewMode.value = mode
}

function openAddModal(): void {
  editingKey.value = null
  showAddModal.value = true
}

function openEditModal(keyItem: Key): void {
  editingKey.value = keyItem
  showAddModal.value = true
}

function closeAddModal(): void {
  showAddModal.value = false
  editingKey.value = null
}

function onKeySaved(): void {
  showAddModal.value = false
  editingKey.value = null
}

function openDeleteDialog(keyItem: Key): void {
  deletingKey.value = keyItem
}

function closeDeleteDialog(): void {
  deletingKey.value = null
}

async function confirmDelete(): Promise<void> {
  if (!deletingKey.value) return
  await deleteKey(deletingKey.value.id)
  deletingKey.value = null
}

async function handleReveal(): Promise<void> {
  // Reveal — implemented in Plan 02-03
}

async function handleCopy(): Promise<void> {
  // Copy — implemented in Plan 02-03
}
</script>

<template>
  <div class="flex h-full flex-col">
    <!-- Header Bar -->
    <div class="flex items-center justify-between border-b px-6 py-4">
      <h1 class="text-2xl font-bold">API Keys</h1>
      <div class="flex items-center gap-3">
        <ViewToggle @update:mode="onViewModeChange" />
        <Button @click="openAddModal">
          <Plus class="size-4" />
          Add Key
        </Button>
      </div>
    </div>

    <!-- Content Area -->
    <div class="flex-1 overflow-auto p-6">
      <!-- Loading State -->
      <LoadingSkeleton v-if="loading" />

      <!-- Error State -->
      <div
        v-else-if="error"
        class="flex flex-col items-center justify-center py-16 text-center"
      >
        <p class="text-destructive mb-4">{{ error }}</p>
        <Button variant="outline" @click="fetchKeys">Retry</Button>
      </div>

      <!-- Empty State -->
      <EmptyState v-else-if="keys.length === 0" @add-key="openAddModal" />

      <!-- Key List Views -->
      <template v-else>
        <KeyListTable
          v-if="viewMode === 'table'"
          :keys="keys"
          @edit="openEditModal"
          @delete="openDeleteDialog"
          @reveal="handleReveal"
          @copy="handleCopy"
        />
        <KeyListCards
          v-else-if="viewMode === 'cards'"
          :keys="keys"
          @edit="openEditModal"
          @delete="openDeleteDialog"
          @reveal="handleReveal"
          @copy="handleCopy"
        />
        <KeyListRows
          v-else-if="viewMode === 'list'"
          :keys="keys"
          @edit="openEditModal"
          @delete="openDeleteDialog"
          @reveal="handleReveal"
          @copy="handleCopy"
        />
      </template>
    </div>

    <!-- Modals -->
    <AddEditKeyModal
      :open="showAddModal"
      :editing-key="editingKey"
      @close="closeAddModal"
      @saved="onKeySaved"
    />
    <DeleteKeyDialog
      :open="!!deletingKey"
      :key-to-delete="deletingKey"
      @close="closeDeleteDialog"
      @confirm="confirmDelete"
    />
  </div>
</template>
