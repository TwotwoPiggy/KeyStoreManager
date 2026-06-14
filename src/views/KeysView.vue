<script setup lang="ts">
import { ref, computed, provide, onMounted } from 'vue'
import { Plus, FileCode, RefreshCw } from 'lucide-vue-next'
import { safeInvoke } from '@/lib/tauri'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useKeys } from '@/composables/useKeys'
import { useTags } from '@/composables/useTags'
import { useEnvVar, type ShellFormat } from '@/composables/useEnvVar'
import { useProviderDetection } from '@/composables/useProviderDetection'
import ViewToggle from '@/components/keys/ViewToggle.vue'
import KeyListTable from '@/components/keys/KeyListTable.vue'
import KeyListCards from '@/components/keys/KeyListCards.vue'
import KeyListRows from '@/components/keys/KeyListRows.vue'
import EmptyState from '@/components/keys/EmptyState.vue'
import LoadingSkeleton from '@/components/keys/LoadingSkeleton.vue'
import BalanceCard from '@/components/keys/BalanceCard.vue'
import AddEditKeyModal from '@/components/AddEditKeyModal.vue'
import DeleteKeyDialog from '@/components/DeleteKeyDialog.vue'
import type { Key, BalanceInfo } from '@/types/key'

const { keys, loading, error, deleteKey, fetchKeys, getKeyValue, updateSortOrder, getBalanceCache, saveBalanceCache, isCacheStale } = useKeys()
const { tags } = useTags()
const { detectShell, formatKeyForExport, formatAllKeysForExport, copyEnvVar } = useEnvVar()
const { detect } = useProviderDetection()

const exportFormat = ref<ShellFormat>('bash')

const balanceData = ref<Map<string, { info: BalanceInfo; cachedAt: string | null }>>(new Map())
const balanceLoading = ref(false)

// Group keys by detected provider for per-provider balance queries
const providerGroups = computed(() => {
  const groups = new Map<string, Key[]>()
  for (const key of keys.value) {
    const detected = detect(key)
    const provider = detected.provider
    if (!groups.has(provider)) groups.set(provider, [])
    groups.get(provider)!.push(key)
  }
  return groups
})

// Active providers (those with matching keys, not 'unknown')
const activeProviders = computed(() => {
  const providers = new Set<string>()
  for (const key of keys.value) {
    const d = detect(key)
    if (d.provider !== 'unknown') providers.add(d.provider)
  }
  return providers
})

async function checkBalance(provider: string): Promise<void> {
  // Check cache first
  const cached = await getBalanceCache(provider)

  if (cached && !isCacheStale(cached.cached_at)) {
    // Cache is fresh — use it
    const info = JSON.parse(cached.response_json) as BalanceInfo
    balanceData.value.set(provider, { info, cachedAt: cached.cached_at })
    return
  }

  if (cached) {
    // Show stale cache immediately, then refresh
    const staleInfo = JSON.parse(cached.response_json) as BalanceInfo
    balanceData.value.set(provider, { info: staleInfo, cachedAt: cached.cached_at })
  }

  // Find first key for this provider
  const keyEntries = providerGroups.value.get(provider)
  if (!keyEntries || keyEntries.length === 0) return

  const keyItem = keyEntries[0]
  const detected = detect(keyItem)

  // If unknown, save placeholder
  if (detected.provider === 'unknown') {
    const info: BalanceInfo = {
      provider,
      total_grants: null,
      total_used: null,
      total_available: null,
      reset_date: null,
      is_valid: false,
      supports_billing: false,
      error: 'Provider not recognized \u2014 billing unavailable',
    }
    balanceData.value.set(provider, { info, cachedAt: null })
    return
  }

  try {
    const keyValue = await getKeyValue(keyItem.id)
    const result = await safeInvoke<BalanceInfo>('check_balance', {
      vendor: detected.provider,
      apiKey: keyValue,
    })
    balanceData.value.set(provider, { info: result, cachedAt: new Date().toISOString() })
    await saveBalanceCache(provider, JSON.stringify(result))
  } catch (e) {
    // If we had stale cache, keep it; otherwise set error
    if (!cached) {
      const info: BalanceInfo = {
        provider,
        total_grants: null,
        total_used: null,
        total_available: null,
        reset_date: null,
        is_valid: false,
        supports_billing: false,
        error: String(e),
      }
      balanceData.value.set(provider, { info, cachedAt: null })
    }
  }
}

async function refreshAllBalances(): Promise<void> {
  balanceLoading.value = true
  await Promise.all([...activeProviders.value].map(p => checkBalance(p)))
  balanceLoading.value = false
}

onMounted(() => {
  exportFormat.value = detectShell()
  refreshAllBalances()
})

// Shared reveal/copy state — used by children via provide/inject
const contextRevealId = ref<number | null>(null)
const contextCopyText = ref<string | null>(null)
provide('contextRevealId', contextRevealId)
provide('contextCopyText', contextCopyText)

const viewMode = ref(localStorage.getItem('keyViewMode') || 'table')
const showAddModal = ref(false)
const editingKey = ref<Key | null>(null)
const deletingKey = ref<Key | null>(null)
const activeTagId = ref<number | null>(null)

const filteredKeys = computed(() => {
  if (!activeTagId.value) return keys.value
  return keys.value.filter((k) => k.tags.some((t) => t.id === activeTagId.value))
})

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
  fetchKeys()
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

async function handleReveal(keyItem: Key): Promise<void> {
  contextRevealId.value = keyItem.id
}

async function handleCopy(keyItem: Key): Promise<void> {
  const value = await getKeyValue(keyItem.id)
  contextCopyText.value = value
}

async function handleCopyEnvVar(keyItem: Key): Promise<void> {
  const value = await getKeyValue(keyItem.id)
  const text = formatKeyForExport(keyItem, value, exportFormat.value)
  await copyEnvVar(text)
}

async function handleExportAll(): Promise<void> {
  const entries = await Promise.all(
    keys.value.map(async (k) => ({
      key: k,
      value: await getKeyValue(k.id),
    })),
  )
  const valueMap = new Map(entries.map((e) => [e.key.id, e.value]))
  const text = formatAllKeysForExport(keys.value, valueMap, exportFormat.value)
  await copyEnvVar(text)
}

async function handleReorder(orderedIds: number[]): Promise<void> {
  await updateSortOrder(orderedIds)
}
</script>

<template>
  <div class="flex h-full flex-col">
    <!-- Header Bar -->
    <div class="flex items-center justify-between border-b px-6 py-4">
      <h1 class="text-2xl font-bold">API Keys</h1>
      <div class="flex items-center gap-3">
        <Select v-model="exportFormat">
          <SelectTrigger class="w-[140px]">
            <SelectValue placeholder="Shell format" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bash">Bash / Zsh</SelectItem>
            <SelectItem value="powershell">PowerShell</SelectItem>
            <SelectItem value="envfile">.env file</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" @click="handleExportAll">
          <FileCode class="size-4" />
          Export All
        </Button>
        <ViewToggle @update:mode="onViewModeChange" />
        <Button @click="openAddModal">
          <Plus class="size-4" />
          Add Key
        </Button>
      </div>
    </div>

    <!-- Balance Cards -->
    <div v-if="balanceData.size > 0 || balanceLoading" class="border-b px-6 py-4">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-sm font-semibold text-muted-foreground">Balance Overview</h2>
        <Button
          variant="ghost"
          size="sm"
          :disabled="balanceLoading"
          @click="refreshAllBalances"
        >
          <RefreshCw class="size-3.5 mr-1" :class="{ 'animate-spin': balanceLoading }" />
          Refresh
        </Button>
      </div>
      <div class="flex flex-wrap gap-3">
        <div v-if="balanceLoading && balanceData.size === 0" class="flex gap-3">
          <div class="h-24 w-[220px] rounded-lg border bg-card animate-pulse" />
          <div class="h-24 w-[220px] rounded-lg border bg-card animate-pulse" />
        </div>
        <BalanceCard
          v-for="[provider, data] in balanceData"
          :key="provider"
          :balance="data.info"
          :last-updated="data.cachedAt"
          :loading="balanceLoading"
        />
      </div>
    </div>

    <!-- Tag Filter Bar -->
    <div
      v-if="tags.length > 0"
      class="flex items-center gap-2 border-b px-6 py-3 flex-wrap"
    >
      <span class="text-xs font-medium text-muted-foreground">Filter:</span>
      <Badge
        v-for="tag in tags"
        :key="tag.id"
        variant="outline"
        class="cursor-pointer transition-colors"
        :class="
          activeTagId === tag.id
            ? 'border-primary bg-primary/10 text-primary'
            : 'hover:bg-accent'
        "
        @click="activeTagId = activeTagId === tag.id ? null : tag.id"
      >
        {{ tag.name }}
      </Badge>
      <Button
        v-if="activeTagId"
        variant="ghost"
        size="sm"
        class="text-xs text-muted-foreground"
        @click="activeTagId = null"
      >
        Clear filter
      </Button>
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
        <p class="mb-4 text-destructive">{{ error }}</p>
        <Button variant="outline" @click="fetchKeys">Retry</Button>
      </div>

      <!-- Empty State -->
      <EmptyState
        v-else-if="filteredKeys.length === 0 && keys.length === 0"
        @add-key="openAddModal"
      />

      <!-- Filtered empty -->
      <div
        v-else-if="filteredKeys.length === 0"
        class="flex flex-col items-center justify-center py-16 text-center"
      >
        <p class="text-muted-foreground">
          No keys match the selected tag filter.
        </p>
      </div>

      <!-- Key List Views -->
      <template v-else>
        <KeyListTable
          v-if="viewMode === 'table'"
          :keys="filteredKeys"
          @edit="openEditModal"
          @delete="openDeleteDialog"
          @reveal="handleReveal"
          @copy="handleCopy"
          @copy-env-var="handleCopyEnvVar"
          @reorder="handleReorder"
        />
        <KeyListCards
          v-else-if="viewMode === 'cards'"
          :keys="filteredKeys"
          @edit="openEditModal"
          @delete="openDeleteDialog"
          @reveal="handleReveal"
          @copy="handleCopy"
          @copy-env-var="handleCopyEnvVar"
        />
        <KeyListRows
          v-else-if="viewMode === 'list'"
          :keys="filteredKeys"
          @edit="openEditModal"
          @delete="openDeleteDialog"
          @reveal="handleReveal"
          @copy="handleCopy"
          @copy-env-var="handleCopyEnvVar"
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
