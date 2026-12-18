import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Dev only: serves /api/chat from api/chat.ts so the agent works with `npm run dev`
 * (on Vercel the file runs as an Edge function instead). Reads .env via Vite's loadEnv.
 */
function devApi(): Plugin {
  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.envDir || server.config.root, '')
      for (const key of ['GOOGLE_GENERATIVE_AI_API_KEY', 'CHAT_MODEL']) {
        if (env[key] && !process.env[key]) process.env[key] = env[key]
      }

      server.middlewares.use('/api/chat', async (req, res) => {
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)

          const headers = new Headers()
          for (const [k, v] of Object.entries(req.headers)) {
            if (typeof v === 'string') headers.set(k, v)
          }

          const request = new Request(`http://${req.headers.host}/api/chat`, {
            method: req.method,
            headers,
            body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
          })

          const { default: handler } = await server.ssrLoadModule('/api/chat.ts')
          const response: Response = await handler(request)

          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          if (response.body) {
            const reader = response.body.getReader()
            for (;;) {
              const { done, value } = await reader.read()
              if (done) break
              res.write(value)
            }
          }
          res.end()
        } catch (err) {
          server.config.logger.error(`[dev-api] ${String(err)}`)
          res.statusCode = 500
          res.end('Dev API error')
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), devApi()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
})
