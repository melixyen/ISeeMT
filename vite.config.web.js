// Web version: builds one self-contained dist-web/index.html that also runs when
// opened by double click. The desktop build uses vite.config.js and dist/.
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))

// Browsers refuse to load module files from file://, but inline ones run
const inlineAssets = () => ({
  name: 'inline-assets',
  generateBundle: {
    order: 'post',  // after Vite has filled in its own placeholders in the code
    handler(_, bundle) {
      const html = bundle['index.html']
      const take = (path) => {
        const name = path.replace(/^\.\//, '')
        const file = bundle[name]
        delete bundle[name]
        return String(file.code ?? file.source)
      }
      html.source = html.source
        .replace(/<script type="module"[^>]* src="([^"]+)"><\/script>/g, (_, src) =>
          `<script type="module">${take(src).replace(/<\/script/gi, '<\\/script')}</script>`)
        .replace(/<link rel="stylesheet"[^>]* href="([^"]+)">/g, (_, href) =>
          `<style>${take(href)}</style>`)
      const left = Object.keys(bundle).filter((name) => name !== 'index.html')
      if (left.length) this.error(`Not inlined into index.html: ${left.join(', ')}`)
      if (html.source.includes('__VITE_PRELOAD__')) this.error('Unresolved Vite placeholder')
    },
  },
})

export default defineConfig({
  root: here('./web'),
  base: './',
  plugins: [vue(), inlineAssets()],
  resolve: {
    alias: { '@tauri-apps/api/core': here('./web/backend.js') },
  },
  server: { port: 1421 },
  build: {
    outDir: here('./dist-web'),
    emptyOutDir: true,
    modulePreload: false,
    assetsInlineLimit: Infinity,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
