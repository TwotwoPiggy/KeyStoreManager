<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Pencil, Trash2, Loader2, RefreshCw, Download, CheckCircle2, AlertCircle } from 'lucide-vue-next'
import { useVendors } from '@/composables/useVendors'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { invoke } from '@tauri-apps/api/core'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import type { VendorConfig } from '@/types/vendor'

const {
  vendors,
  loading,
  saveVendors,
} = useVendors()

// ── Update checker state ──
const updateChecking = ref(false)
const updateAvailable = ref(false)
const updateError = ref('')
const updateVersion = ref('')
const updateProgress = ref(0)
const updateInstalling = ref(false)

// ── Modal state ──
const showModal = ref(false)
const editingIndex = ref<number | null>(null)
const saving = ref(false)
const modalError = ref('')
const form = ref<VendorConfig>({
  name: '',
  keyPrefix: '',
  envVarName: '',
  hasBalance: false,
})

// ── Delete confirmation ──
const deletingIndex = ref<number | null>(null)

function openAdd(): void {
  editingIndex.value = null
  form.value = { name: '', keyPrefix: '', envVarName: '', hasBalance: false }
  modalError.value = ''
  showModal.value = true
}

function openEdit(index: number): void {
  editingIndex.value = index
  const v = vendors.value[index]
  form.value = { ...v }
  modalError.value = ''
  showModal.value = true
}

async function handleSave(): Promise<void> {
  if (!form.value.name.trim()) {
    modalError.value = 'Vendor name is required'
    return
  }

  saving.value = true
  modalError.value = ''

  try {
    const updated = [...vendors.value]
    const entry: VendorConfig = {
      name: form.value.name.trim(),
      keyPrefix: form.value.keyPrefix,
      envVarName: form.value.envVarName,
      hasBalance: form.value.hasBalance,
    }

    if (editingIndex.value !== null) {
      updated[editingIndex.value] = entry
    } else {
      // Check for duplicate name
      if (updated.some((v) => v.name.toLowerCase() === entry.name.toLowerCase())) {
        modalError.value = 'A vendor with this name already exists'
        saving.value = false
        return
      }
      updated.push(entry)
    }

    await saveVendors(updated)
    showModal.value = false
  } catch (e: unknown) {
    modalError.value = String(e)
  } finally {
    saving.value = false
  }
}

async function confirmDelete(): Promise<void> {
  if (deletingIndex.value === null) return
  const updated = vendors.value.filter((_, i) => i !== deletingIndex.value)
  await saveVendors(updated)
  deletingIndex.value = null
}

// ── Update functions ──
async function checkForUpdates(): Promise<void> {
  updateChecking.value = true
  updateError.value = ''
  
  try {
    const response = await fetch('https://api.github.com/repos/lemony/apikeymanager/releases/latest')
    if (!response.ok) {
      updateAvailable.value = false
      updateVersion.value = ''
      return
    }
    
    const release = await response.json()
    const latestVersion = release.tag_name?.replace('v', '') || release.name?.replace('v', '')
    
    if (latestVersion) {
      const currentVersion = '0.1.0'
      if (latestVersion > currentVersion) {
        updateAvailable.value = true
        updateVersion.value = latestVersion
      } else {
        updateAvailable.value = false
        updateVersion.value = ''
      }
    } else {
      updateAvailable.value = false
      updateVersion.value = ''
    }
  } catch (error) {
    updateError.value = String(error)
    updateAvailable.value = false
  } finally {
    updateChecking.value = false
  }
}

async function downloadAndInstallUpdate(): Promise<void> {
  updateInstalling.value = true
  updateError.value = ''
  
  try {
    await invoke('open', { url: 'https://github.com/lemony/apikeymanager/releases/latest' })
  } catch (error) {
    updateError.value = String(error)
  } finally {
    updateInstalling.value = false
  }
}
</script>

<template>
  <div class="flex h-full flex-col">
    <!-- Header -->
    <div class="flex items-center justify-between border-b px-6 py-4">
      <h1 class="text-2xl font-bold">Settings</h1>
      <Button size="sm" @click="openAdd">
        <Plus class="size-4" />
        Add Vendor
      </Button>
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-auto p-6">
      <!-- Update Section -->
      <div class="mb-8 rounded-lg border p-4">
        <h2 class="mb-4 text-lg font-semibold">Updates</h2>
        
        <div v-if="updateError" class="mb-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertCircle class="mr-2 inline size-4" />
          {{ updateError }}
        </div>
        
        <div v-if="updateInstalling" class="space-y-3">
          <div class="flex items-center gap-2">
            <Loader2 class="size-4 animate-spin" />
            <span class="text-sm">Downloading and installing update...</span>
          </div>
          <div class="h-2 overflow-hidden rounded-full bg-muted">
            <div 
              class="h-full bg-primary transition-all duration-300"
              :style="{ width: `${updateProgress}%` }"
            />
          </div>
          <p class="text-xs text-muted-foreground">{{ Math.round(updateProgress) }}%</p>
        </div>
        
        <div v-else-if="updateAvailable" class="flex items-center gap-3">
          <AlertCircle class="size-5 text-amber-500" />
          <div class="flex-1">
            <p class="font-medium">Update available</p>
            <p class="text-sm text-muted-foreground">Version {{ updateVersion }} is available</p>
          </div>
          <Button size="sm" @click="downloadAndInstallUpdate">
            <Download class="mr-2 size-4" />
            Install
          </Button>
        </div>
        
        <div v-else class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <CheckCircle2 class="size-5 text-green-500" />
            <span>Your app is up to date</span>
          </div>
          <Button variant="outline" size="sm" :disabled="updateChecking" @click="checkForUpdates">
            <RefreshCw class="mr-2 size-4" :class="{ 'animate-spin': updateChecking }" />
            {{ updateChecking ? 'Checking...' : 'Check for updates' }}
          </Button>
        </div>
      </div>
      <!-- Loading -->
      <div v-if="loading" class="space-y-2">
        <div v-for="n in 5" :key="n" class="h-12 animate-pulse rounded-md bg-muted" />
      </div>

      <!-- Empty -->
      <div
        v-else-if="vendors.length === 0"
        class="flex flex-col items-center justify-center py-16 text-center"
      >
        <p class="text-muted-foreground">
          No vendors configured. Add one to get started.
        </p>
      </div>

      <!-- Vendor table -->
      <div v-else class="rounded-md border">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b bg-muted/50">
              <th class="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
              <th class="px-4 py-3 text-left font-medium text-muted-foreground">Key Prefix</th>
              <th class="px-4 py-3 text-left font-medium text-muted-foreground">Env Var Name</th>
              <th class="px-4 py-3 text-center font-medium text-muted-foreground">Has Balance</th>
              <th class="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(vendor, index) in vendors"
              :key="vendor.name"
              class="border-b last:border-0 hover:bg-muted/30 transition-colors"
            >
              <td class="px-4 py-3 font-medium">{{ vendor.name }}</td>
              <td class="px-4 py-3 text-muted-foreground">
                <code v-if="vendor.keyPrefix" class="rounded bg-muted px-1.5 py-0.5 text-xs">{{ vendor.keyPrefix }}</code>
                <span v-else class="text-xs text-muted-foreground/50">—</span>
              </td>
              <td class="px-4 py-3">
                <code class="rounded bg-muted px-1.5 py-0.5 text-xs">{{ vendor.envVarName }}</code>
              </td>
              <td class="px-4 py-3 text-center">
                <span
                  class="inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium"
                  :class="vendor.hasBalance
                    ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                    : 'bg-muted text-muted-foreground'"
                >
                  {{ vendor.hasBalance ? 'Yes' : 'No' }}
                </span>
              </td>
              <td class="px-4 py-3 text-right">
                <div class="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="icon-sm" @click="openEdit(index)">
                    <Pencil class="size-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon-sm" @click="deletingIndex = index">
                    <Trash2 class="size-3.5" />
                  </Button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <Dialog :open="showModal" @update:open="showModal = $event">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{{ editingIndex !== null ? 'Edit Vendor' : 'Add Vendor' }}</DialogTitle>
          <DialogDescription>
            {{ editingIndex !== null ? 'Update the vendor configuration.' : 'Add a new API vendor to the list.' }}
          </DialogDescription>
        </DialogHeader>

        <form class="space-y-4" @submit.prevent="handleSave">
          <div v-if="modalError" class="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {{ modalError }}
          </div>

          <!-- Name -->
          <div class="space-y-2">
            <Label for="vendor-name">Vendor Name <span class="text-destructive">*</span></Label>
            <Input
              id="vendor-name"
              v-model="form.name"
              placeholder="e.g., DeepSeek"
              :disabled="saving"
            />
          </div>

          <!-- Key Prefix -->
          <div class="space-y-2">
            <Label for="vendor-prefix">Key Prefix</Label>
            <Input
              id="vendor-prefix"
              v-model="form.keyPrefix"
              placeholder="e.g., sk- (leave blank if none)"
              :disabled="saving"
            />
            <p class="text-xs text-muted-foreground">
              Used for auto-detecting the vendor from a key value
            </p>
          </div>

          <!-- Env Var Name -->
          <div class="space-y-2">
            <Label for="vendor-env">Env Var Name</Label>
            <Input
              id="vendor-env"
              v-model="form.envVarName"
              placeholder="e.g., DEEPSEEK_API_KEY"
              :disabled="saving"
            />
            <p class="text-xs text-muted-foreground">
              Default environment variable name for export
            </p>
          </div>

          <!-- Has Balance -->
          <div class="flex items-center gap-3">
            <Switch
              id="vendor-balance"
              :model-value="form.hasBalance"
              @update:model-value="form.hasBalance = $event"
              :disabled="saving"
            />
            <Label for="vendor-balance" class="cursor-pointer">Supports balance checking</Label>
          </div>

          <DialogFooter class="gap-2 pt-2">
            <Button type="button" variant="outline" :disabled="saving" @click="showModal = false">
              Cancel
            </Button>
            <Button type="submit" :disabled="saving">
              <Loader2 v-if="saving" class="size-4 animate-spin" />
              {{ editingIndex !== null ? 'Save Changes' : 'Add Vendor' }}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <!-- Delete confirmation -->
    <div
      v-if="deletingIndex !== null"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      @click.self="deletingIndex = null"
    >
      <div class="w-full max-w-sm rounded-lg border bg-background p-6 shadow-lg">
        <h3 class="text-lg font-semibold">Delete Vendor</h3>
        <p class="mt-2 text-sm text-muted-foreground">
          Remove vendor "{{ vendors[deletingIndex]?.name }}" from the list?
        </p>
        <div class="mt-4 flex justify-end gap-2">
          <Button variant="outline" size="sm" @click="deletingIndex = null">Cancel</Button>
          <Button variant="destructive" size="sm" @click="confirmDelete">Delete</Button>
        </div>
      </div>
    </div>
  </div>
</template>
