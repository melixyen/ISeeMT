// Browser version of the Rust commands in src-tauri/src/main.rs.
// vite.config.web.js resolves '@tauri-apps/api/core' to this file, so the shared
// components in src/ call these through the same invoke() and need no changes.
import { ref, shallowRef } from 'vue'
import { toMonitors } from './screens.js'

// The components only use invoke() when this marker exists
window.__TAURI_INTERNALS__ ??= {}

// Monitor being tested, or null while the selector is shown
export const activeMonitor = shallowRef(null)
// Changes whenever the list of monitors has to be read again
export const monitorsVersion = ref(0)
// 'all'         every screen is listed, or there is only one
// 'ask'         more screens exist, permission is needed to list them
// 'denied'      permission was refused
// 'unsupported' this browser can only use the screen its window is on
export const detection = ref('unsupported')

const canListScreens = typeof window.getScreenDetails === 'function'
let details = null

const refresh = () => { monitorsVersion.value++ }

// Without permission only the screen that holds the window is known
const currentScreens = () => (details ? [...details.screens] : [window.screen])

export const detectScreens = async () => {
  try {
    details = await window.getScreenDetails()
    details.addEventListener('screenschange', refresh)
    detection.value = 'all'
  } catch (e) {
    console.error(e)
    detection.value = 'denied'
  }
  refresh()
}

const permissionState = async () => {
  try {
    return (await navigator.permissions.query({ name: 'window-management' })).state
  } catch {
    return 'prompt'
  }
}

export const initScreens = async () => {
  // Fires when the window moves to another screen or the resolution changes
  window.screen.addEventListener?.('change', () => {
    if (canListScreens && !details) updateDetection()
    refresh()
  })
  if (canListScreens) await updateDetection()
}

const updateDetection = async () => {
  if (!window.screen.isExtended) { detection.value = 'all'; return }
  const state = await permissionState()
  if (state === 'granted') await detectScreens()
  else detection.value = state === 'denied' ? 'denied' : 'ask'
}

const closeTest = async () => {
  activeMonitor.value = null
  if (document.fullscreenElement) await document.exitFullscreen()
}

// The browser handles Esc itself in fullscreen, so leaving it ends the test
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) activeMonitor.value = null
})

const openTest = async ({ monitorId }) => {
  const screens = currentScreens()
  const options = { navigationUI: 'hide' }
  if (details) options.screen = screens[monitorId]
  activeMonitor.value = toMonitors(screens)[monitorId]
  try {
    // Must run right after the click: browsers require a user gesture
    await document.documentElement.requestFullscreen(options)
  } catch (e) {
    // No fullscreen here (iPhone, embedded page): test inside the window
    console.error(e)
  }
}

const commands = {
  get_monitors_command: () => toMonitors(currentScreens()),
  open_test_window: openTest,
  get_my_monitor_data: () => activeMonitor.value,
  close_window: closeTest,
}

export const invoke = async (cmd, args) => {
  if (!commands[cmd]) throw new Error(`Command ${cmd} is not available in the web version`)
  return commands[cmd](args)
}
