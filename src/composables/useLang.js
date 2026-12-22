import { ref, onMounted, onUnmounted } from 'vue'

const STORAGE_KEY = 'iseemt.lang'
const LANGS = ['en', 'zh']
const DEFAULT_LANG = 'en'

const normalize = (value) => (LANGS.includes(value) ? value : DEFAULT_LANG)

const readLang = () => {
  try {
    return normalize(localStorage.getItem(STORAGE_KEY))
  } catch {
    return DEFAULT_LANG
  }
}

// Each Tauri window is a separate page, so the language is shared through
// localStorage; the "storage" event updates windows that are already open.
export function useLang() {
  const lang = ref(readLang())

  const setLang = (value) => {
    lang.value = normalize(value)
    try {
      localStorage.setItem(STORAGE_KEY, lang.value)
    } catch (e) {
      console.error(e)
    }
  }

  const onStorage = (e) => {
    if (e.key === STORAGE_KEY) lang.value = normalize(e.newValue)
  }
  onMounted(() => window.addEventListener('storage', onStorage))
  onUnmounted(() => window.removeEventListener('storage', onStorage))

  return { lang, setLang }
}
