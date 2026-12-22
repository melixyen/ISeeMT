<template>
  <div class="app">
    <div v-if="isTestWindow" style="width:100vw;height:100vh">
      <TestPatternDisplay :monitor="testMonitor" :lang="lang" />
    </div>
    <div v-else class="selector-wrapper">
      <MonitorSelector :lang="lang" @changeLang="setLang" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { invoke } from '@tauri-apps/api/core'
import MonitorSelector from './components/MonitorSelector.vue'
import TestPatternDisplay from './components/TestPatternDisplay.vue'
import { useLang } from './composables/useLang.js'

const { lang, setLang } = useLang()

// Decided synchronously so a test window never renders the selector first
const isTestWindow = !!window.__TAURI_INTERNALS__ && getCurrentWindow().label.startsWith('test-')
const testMonitor = ref(null)

onMounted(async () => {
  if (!isTestWindow) return
  try {
    testMonitor.value = await invoke('get_my_monitor_data')
  } catch (e) {
    console.error(e)
  }
})
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { overflow: hidden; background: #008080; }

.app { width: 100vw; height: 100vh; overflow: hidden; }

.selector-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
