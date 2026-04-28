<script setup lang="ts">
import { ref } from "vue";
import { invoke } from "@tauri-apps/api/core";

const testResult = ref("");
const testId = "test-key-001";
const testSecret = "sk-test-secret-value-12345";

async function testKeychain() {
  try {
    testResult.value = "⏳ Saving key to keychain...";
    await invoke("save_key_to_keychain", { id: testId, secret: testSecret });

    testResult.value = "⏳ Retrieving key from keychain...";
    const retrieved = await invoke("get_key_from_keychain", { id: testId });

    if (retrieved === testSecret) {
      testResult.value = `✅ Keychain test passed! Retrieved: ${(retrieved as string).substring(0, 10)}...`;
    } else {
      testResult.value = `❌ Mismatch! Expected: ${testSecret}, Got: ${retrieved}`;
    }

    // Cleanup
    await invoke("delete_key_from_keychain", { id: testId });
  } catch (err) {
    testResult.value = `❌ Error: ${err}`;
  }
}
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center gap-6 bg-background text-foreground">
    <h1 class="text-3xl font-bold">API Key Manager initialized</h1>
    <button
      class="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 transition-colors"
      @click="testKeychain"
    >
      Test Keychain
    </button>
    <p class="text-sm text-muted-foreground max-w-md text-center">{{ testResult }}</p>
  </main>
</template>