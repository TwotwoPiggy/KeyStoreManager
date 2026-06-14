<script setup lang="ts">
import { useRoute } from 'vue-router'
import { Key, Tags, Cog } from 'lucide-vue-next'

const route = useRoute()

const navItems: Array<{ to: string; label: string; icon: typeof Key }> = [
  { to: '/keys', label: 'Keys', icon: Key },
  { to: '/tags', label: 'Tags', icon: Tags },
  { to: '/settings', label: 'Settings', icon: Cog },
]
</script>

<template>
  <div class="flex h-screen bg-background">
    <!-- Sidebar -->
    <aside class="w-56 border-r border-border bg-sidebar flex flex-col">
      <!-- App title -->
      <div class="px-4 py-5 border-b border-sidebar-border">
        <h1 class="text-sm font-semibold text-sidebar-foreground flex items-center gap-2">
          <Key class="size-4" />
          <span>Key Manager</span>
        </h1>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-2 py-3 space-y-1">
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
          :class="{ 'bg-sidebar-accent text-sidebar-accent-foreground': route.path.startsWith(item.to) }"
        >
          <component :is="item.icon" class="size-4" />
          <span>{{ item.label }}</span>
        </router-link>
      </nav>

      <!-- Footer -->
      <div class="px-4 py-3 border-t border-sidebar-border">
        <p class="text-xs text-muted-foreground">API Key Manager v0.1</p>
      </div>
    </aside>

    <!-- Content -->
    <main class="flex-1 overflow-auto">
      <router-view />
    </main>
  </div>
</template>
