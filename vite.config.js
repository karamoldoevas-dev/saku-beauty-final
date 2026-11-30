import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// На Vercel папка api/ работает сама. На компьютере её запускает этот маленький плагин (npm run dev).
const api = env => ({
  name: 'saku-api',
  configureServer(server) {
    for (const k of ['GEMINI_API_KEY', 'GEMINI_MODEL', 'VITE_FIREBASE_PROJECT_ID']) if (env[k] && !process.env[k]) process.env[k] = env[k]
    for (const name of ['lina', 'products']) server.middlewares.use('/api/' + name, async (req, res) => {
      let raw = ''
      for await (const c of req) { raw += c; if (raw.length > 20000) { res.statusCode = 413; return res.end() } }
      try { req.body = raw ? JSON.parse(raw) : {} } catch { req.body = {} }
      res.status = n => { res.statusCode = n; return res }
      res.json = o => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)) }
      try { const m = await server.ssrLoadModule(`/api/${name}.js`); await m.default(req, res) } catch (e) { console.error(e); if (!res.writableEnded) res.status(500).json({ error: 'server' }) }
    })
  },
})

// Две страницы: сайт (index.html) и админ-панель (admin.html)
export default defineConfig(({ mode }) => ({
  plugins: [react(), api(loadEnv(mode, process.cwd(), ''))],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
}))
