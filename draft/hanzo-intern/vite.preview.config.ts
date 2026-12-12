// Preview only: runs the site with the draft StemPage and draft assets swapped in.
// Nothing under src/ or public/ is changed. Run from the repo root:
//   npx vite --config draft/hanzo-intern/vite.preview.config.ts
import { existsSync, readFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../..')
const draftSrc = join(here, 'src')
const draftPublic = join(here, 'public')

const types: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
}

function draftPlugin(): Plugin {
  return {
    name: 'use-draft',
    enforce: 'pre',
    async resolveId(id, importer) {
      if (!importer) return null
      const from = importer.replace(/\\/g, '/')
      // App.tsx -> the draft page.
      if (from.endsWith('/src/App.tsx') && id === './pages/StemPage') {
        return join(draftSrc, 'pages/StemPage.tsx')
      }
      // The draft page's ../components imports -> the real components.
      const draftDir = draftSrc.replace(/\\/g, '/')
      if (from.startsWith(draftDir) && id.startsWith('.')) {
        const realDir = dirname(from).replace(draftDir, join(root, 'src').replace(/\\/g, '/'))
        return this.resolve(resolve(realDir, id), join(root, 'src/App.tsx'), { skipSelf: true })
      }
      return null
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = join(draftPublic, decodeURIComponent((req.url ?? '').split('?')[0]))
        if (file.startsWith(draftPublic) && existsSync(file) && extname(file)) {
          res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream')
          res.end(readFileSync(file))
          return
        }
        next()
      })
    },
  }
}

export default defineConfig({
  root,
  plugins: [draftPlugin(), react(), tailwindcss()],
  server: { port: 5188, strictPort: true },
})
