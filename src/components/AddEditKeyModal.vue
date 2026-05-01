<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { Eye, EyeOff, Loader2 } from 'lucide-vue-next'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useKeys } from '@/composables/useKeys'
import { useEnvVar } from '@/composables/useEnvVar'
import TagPicker from '@/components/tags/TagPicker.vue'
import type { Key } from '@/types/key'

const props = defineProps<{
  open: boolean
  editingKey?: Key | null
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const { createKey, updateKey } = useKeys()
const { inferVarNameFromVendor } = useEnvVar()

const VENDOR_PRESETS = ['OpenAI', 'Anthropic', 'Google', 'Groq', 'Mistral', 'Cohere'] as const
const VENDOR_OTHER = 'Other...'

const selectedVendor = ref<string>('')
const otherVendor = ref<string>('')

const form = ref({
  name: '',
  value: '',
  description: '',
  vendor: '',
  vendor_url: '',
  env_var_name: '',
  expires_at: '',
  tag_ids: [] as number[],
})

// Auto-fill env_var_name when vendor changes (only if user hasn't manually set it)
watch(
  () => form.value.vendor,
  (vendor) => {
    if (vendor && !selectedVendor.value) {
      // Only auto-fill when vendor changes via preset selection
    }
  },
)

function onVendorChange(value: unknown): void {
  const vendor = String(value ?? '')
  if (vendor === VENDOR_OTHER) {
    form.value.vendor = otherVendor.value
    selectedVendor.value = vendor
  } else {
    form.value.vendor = vendor
    selectedVendor.value = vendor
    otherVendor.value = ''
    // Auto-fill env_var_name if not already set
    if (vendor) {
      form.value.env_var_name = inferVarNameFromVendor(vendor)
    }
  }
}

watch(otherVendor, (val) => {
  if (selectedVendor.value === VENDOR_OTHER) {
    form.value.vendor = val
  }
})

const isEdit = computed(() => !!props.editingKey)
const title = computed(() => (isEdit.value ? 'Edit API Key' : 'Add API Key'))
const description = computed(() =>
  isEdit.value
    ? 'Update the key metadata. Leave the value blank to keep the current secret.'
    : 'Add a new API key. The secret value will be stored securely in your operating system&rsquo;s keychain.',
)

const saving = ref(false)
const error = ref('')
const showValue = ref(false)

function resetForm(): void {
  if (props.editingKey) {
    form.value = {
      name: props.editingKey.name,
      value: '',
      description: props.editingKey.description || '',
      vendor: props.editingKey.vendor || '',
      vendor_url: props.editingKey.vendor_url || '',
      env_var_name: props.editingKey.env_var_name || '',
      expires_at: props.editingKey.expires_at || '',
      tag_ids: props.editingKey.tags?.map((t) => t.id) || [],
    }
    // Restore vendor dropdown state
    const vendor = props.editingKey.vendor || ''
    const isPreset = VENDOR_PRESETS.includes(vendor as typeof VENDOR_PRESETS[number])
    if (isPreset) {
      selectedVendor.value = vendor
      otherVendor.value = ''
    } else if (vendor) {
      selectedVendor.value = VENDOR_OTHER
      otherVendor.value = vendor
    } else {
      selectedVendor.value = ''
      otherVendor.value = ''
    }
  } else {
    form.value = {
      name: '',
      value: '',
      description: '',
      vendor: '',
      vendor_url: '',
      env_var_name: '',
      expires_at: '',
      tag_ids: [],
    }
    selectedVendor.value = ''
    otherVendor.value = ''
  }
  error.value = ''
  showValue.value = false
}

watch(
  () => props.open,
  (open) => {
    if (open) resetForm()
  },
)

async function handleSubmit(): Promise<void> {
  if (!form.value.name.trim()) {
    error.value = 'Name is required'
    return
  }
  if (!isEdit.value && !form.value.value.trim()) {
    error.value = 'Key value is required'
    return
  }

  saving.value = true
  error.value = ''
  try {
    if (isEdit.value && props.editingKey) {
      await updateKey({
        id: props.editingKey.id,
        name: form.value.name,
        value: form.value.value || undefined,
        description: form.value.description,
        vendor: form.value.vendor || null,
        vendor_url: form.value.vendor_url || null,
        env_var_name: form.value.env_var_name || null,
        expires_at: form.value.expires_at || null,
        tag_ids: form.value.tag_ids,
      })
    } else {
      await createKey({
        name: form.value.name,
        value: form.value.value,
        description: form.value.description,
        vendor: form.value.vendor || undefined,
        vendor_url: form.value.vendor_url || undefined,
        env_var_name: form.value.env_var_name || undefined,
        expires_at: form.value.expires_at || undefined,
        tag_ids: form.value.tag_ids,
      })
    }
    emit('saved')
    emit('close')
  } catch (e: unknown) {
    error.value = String(e)
  } finally {
    saving.value = false
  }
}

function onOpenChange(open: boolean): void {
  if (!open) emit('close')
}
</script>

<template>
  <Dialog :open="open" @update:open="onOpenChange">
    <DialogContent class="sm:max-w-lg" :show-close-button="false">
      <DialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription>{{ description }}</DialogDescription>
      </DialogHeader>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <!-- Error banner -->
        <div
          v-if="error"
          class="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {{ error }}
        </div>

        <!-- Name -->
        <div class="space-y-2">
          <Label for="key-name"
            >Key Name <span class="text-destructive">*</span></Label
          >
          <Input
            id="key-name"
            v-model="form.name"
            placeholder="e.g., OpenAI Production"
            :disabled="saving"
          />
        </div>

        <!-- Value -->
        <div class="space-y-2">
          <Label for="key-value">
            Key Value
            <span v-if="!isEdit" class="text-destructive">*</span>
          </Label>
          <div class="relative">
            <Input
              id="key-value"
              v-model="form.value"
              :type="showValue ? 'text' : 'password'"
              :placeholder="
                isEdit ? 'Leave blank to keep current value' : 'sk-...'
              "
              class="pr-10"
              :disabled="saving"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              class="absolute right-0 top-0 h-full"
              @click="showValue = !showValue"
            >
              <EyeOff v-if="showValue" class="size-4" />
              <Eye v-else class="size-4" />
            </Button>
          </div>
        </div>

        <!-- Tags -->
        <div class="space-y-2">
          <Label>Tags</Label>
          <TagPicker v-model="form.tag_ids" />
        </div>

        <!-- Description -->
        <div class="space-y-2">
          <Label for="key-description">Description / Notes</Label>
          <Textarea
            id="key-description"
            v-model="form.description"
            placeholder="What is this key used for?"
            :disabled="saving"
            rows="2"
          />
        </div>

        <!-- Vendor -->
        <div class="space-y-2">
          <Label for="key-vendor">Vendor</Label>
          <Select :model-value="selectedVendor" @update:model-value="onVendorChange" :disabled="saving">
            <SelectTrigger id="key-vendor" class="w-full">
              <SelectValue placeholder="Select a vendor..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="preset in VENDOR_PRESETS" :key="preset" :value="preset">
                {{ preset }}
              </SelectItem>
              <SelectItem :value="VENDOR_OTHER">{{ VENDOR_OTHER }}</SelectItem>
            </SelectContent>
          </Select>
          <Input
            v-if="selectedVendor === VENDOR_OTHER"
            v-model="otherVendor"
            placeholder="Enter custom vendor name"
            :disabled="saving"
            class="mt-2"
          />
        </div>

        <!-- Env Var Name -->
        <div class="space-y-2">
          <Label for="key-env-var-name">Env Var Name (optional)</Label>
          <Input
            id="key-env-var-name"
            v-model="form.env_var_name"
            placeholder="e.g., OPENAI_API_KEY (auto-detected if blank)"
            :disabled="saving"
          />
          <p class="text-xs text-muted-foreground">
            Leave blank to auto-detect from vendor name
          </p>
        </div>

        <!-- Vendor URL -->
        <div class="space-y-2">
          <Label for="key-vendor-url">Vendor URL</Label>
          <Input
            id="key-vendor-url"
            v-model="form.vendor_url"
            type="url"
            placeholder="e.g., https://api.openai.com"
            :disabled="saving"
          />
        </div>

        <!-- Expires At -->
        <div class="space-y-2">
          <Label for="key-expires">Expires At</Label>
          <Input
            id="key-expires"
            v-model="form.expires_at"
            type="date"
            :disabled="saving"
          />
        </div>

        <DialogFooter class="gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            :disabled="saving"
            @click="emit('close')"
          >
            Cancel
          </Button>
          <Button type="submit" :disabled="saving">
            <Loader2 v-if="saving" class="size-4 animate-spin" />
            {{ isEdit ? 'Save Changes' : 'Add Key' }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
