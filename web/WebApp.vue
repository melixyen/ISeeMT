<template>
  <TestPatternDisplay v-if="activeMonitor" :monitor="activeMonitor" :lang="lang" />
  <div v-else class="page">
    <div v-if="detection !== 'all'" class="notice">
      {{ text[detection] }}
      <button v-if="detection === 'ask'" @click="detectScreens">{{ text.detect }}</button>
    </div>
    <!-- The selector reads the monitors once when mounted, so a new key reloads it -->
    <MonitorSelector :key="monitorsVersion" :lang="lang" @changeLang="setLang" />
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import MonitorSelector from '../src/components/MonitorSelector.vue'
import TestPatternDisplay from '../src/components/TestPatternDisplay.vue'
import { useLang } from '../src/composables/useLang.js'
import { activeMonitor, detection, detectScreens, initScreens, monitorsVersion } from './backend.js'
import messages from './messages.js'

const { lang, setLang } = useLang()
const text = computed(() => messages[lang.value])

onMounted(initScreens)
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { background: #008080; }

.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: safe center;
  justify-content: center;
  gap: 8px;
}

.notice {
  width: 784px;
  padding: 6px 10px;
  background: #ffffcc;
  border: 1px solid #808080;
  font: 13px "Tahoma", sans-serif;
}
.notice button { margin-left: 8px; padding: 2px 10px; }

/* A page cannot close its own tab: hide "Close" and the divider before it */
.page .toolbar .vline,
.page .toolbar .vline + .btn { display: none; }
</style>
