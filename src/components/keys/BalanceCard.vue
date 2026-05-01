<script setup lang="ts">
import { computed } from 'vue'
import { Coins, Bot, HelpCircle, CheckCircle2, XCircle } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { BalanceInfo } from '@/types/key'

const props = defineProps<{
  balance: BalanceInfo
  lastUpdated?: string | null
  loading?: boolean
}>()

defineEmits<{
  refresh: []
}>()

const providerIcon = computed(() => {
  const name = props.balance.provider.toLowerCase()
  if (name.includes('openai')) return Coins
  if (name.includes('anthropic') || name.includes('claude')) return Bot
  return HelpCircle
})

const usagePercent = computed(() => {
  if (!props.balance.total_grants || props.balance.total_grants === 0) return 0
  return ((props.balance.total_used || 0) / props.balance.total_grants) * 100
})

const remainingPercent = computed(() => 100 - usagePercent.value)

const barColor = computed(() => {
  if (remainingPercent.value > 50) return 'bg-green-500'
  if (remainingPercent.value > 20) return 'bg-yellow-500'
  return 'bg-red-500'
})

function formatUsd(val: number | null): string {
  return val != null ? `$${val.toFixed(2)}` : '\u2014'
}

function formatTimeAgo(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  return `${hours}h ago`
}
</script>

<template>
  <Card class="min-w-[220px] flex-1">
    <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
      <div class="flex items-center gap-2">
        <component :is="providerIcon" class="size-5 text-muted-foreground" />
        <CardTitle class="text-sm font-medium">{{ balance.provider }}</CardTitle>
      </div>
      <div class="flex items-center gap-1">
        <Badge
          v-if="balance.is_valid && balance.supports_billing"
          variant="default"
          class="text-xs"
        >
          Active
        </Badge>
        <Badge
          v-else-if="balance.is_valid && !balance.supports_billing"
          variant="secondary"
          class="text-xs"
        >
          <CheckCircle2 class="mr-1 size-3 text-green-500" />
          Valid
        </Badge>
        <Badge v-else variant="destructive" class="text-xs">
          <XCircle class="mr-1 size-3" />
          Invalid
        </Badge>
      </div>
    </CardHeader>
    <CardContent>
      <!-- Loading skeleton -->
      <div v-if="loading" class="space-y-2">
        <div class="h-2 rounded bg-muted animate-pulse" />
        <div class="h-4 w-24 rounded bg-muted animate-pulse" />
      </div>

      <!-- Billing info (OpenAI) -->
      <template v-else-if="balance.supports_billing && balance.is_valid">
        <div class="mb-2">
          <div class="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span>{{ formatUsd(balance.total_used) }} used</span>
            <span>{{ formatUsd(balance.total_grants) }} total</span>
          </div>
          <div class="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              class="h-full rounded-full transition-all"
              :class="barColor"
              :style="{ width: usagePercent + '%' }"
            />
          </div>
        </div>
        <p class="text-lg font-bold">
          {{ formatUsd(balance.total_available) }}
          <span class="text-xs font-normal text-muted-foreground">remaining</span>
        </p>
      </template>

      <!-- No billing API (Anthropic) -->
      <template v-else-if="!balance.supports_billing && balance.is_valid">
        <div class="flex items-center gap-2 text-sm text-muted-foreground">
          <CheckCircle2 class="size-4 text-green-500" />
          Key valid
        </div>
        <p class="text-xs text-muted-foreground mt-1">Billing API not available</p>
      </template>

      <!-- Invalid/error -->
      <template v-else>
        <p class="text-sm text-destructive">{{ balance.error || 'Unknown error' }}</p>
      </template>

      <!-- Last updated -->
      <p v-if="lastUpdated && !loading" class="mt-2 text-xs text-muted-foreground">
        Updated {{ formatTimeAgo(lastUpdated) }}
      </p>
    </CardContent>
  </Card>
</template>
