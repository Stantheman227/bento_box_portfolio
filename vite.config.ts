import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Dev only: serves the Edge functions in api/ (chat agent, weather) so they work with
 * `npm run dev` (on Vercel the files run as Edge functions instead). Reads .env via Vite's loadEnv.
 */
function devApi(): Plugin {
  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(
        server.config.mode,
        server.config.envDir || server.config.root,
        '',
      )
      for (const key of ['GOOGLE_GENERATIVE_AI_API_KEY', 'CHAT_MODEL']) {
        if (env[key] && !process.env[key]) process.env[key] = env[key]
      }

      // Middleware added here runs *before* Vite's own host check, so guard against
      // DNS rebinding ourselves: a foreign page that rebinds its domain to 127.0.0.1
      // would otherwise pass the same-origin check in api/chat.ts and spend the API key.
      const allowedHosts = server.config.server.allowedHosts
      const isAllowedHost = (host: string | undefined) => {
        if (!host) return false
        let hostname: string
        try {
          hostname = new URL(`http://${host}`).hostname
        } catch {
          return false // malformed Host header — reject instead of crashing the dev server
        }
        if (['localhost', '127.0.0.1', '[::1]'].includes(hostname)) return true
        return (
          allowedHosts === true ||
          (Array.isArray(allowedHosts) && allowedHosts.includes(hostname))
        )
      }

      const serve = (route: string) =>
        server.middlewares.use(`/api/${route}`, async (req, res) => {
          if (!isAllowedHost(req.headers.host)) {
            res.statusCode = 403
            res.end('Forbidden host')
            return
          }

          try {
            const chunks: Buffer[] = []
            let size = 0
            for await (const chunk of req) {
              size += (chunk as Buffer).length
              if (size > 64_000) {
                res.statusCode = 413
                res.end('Payload too large')
                return
              }
              chunks.push(chunk as Buffer)
            }

            const headers = new Headers()
            for (const [k, v] of Object.entries(req.headers)) {
              if (typeof v === 'string') headers.set(k, v)
            }

            const request = new Request(
              `http://${req.headers.host}/api/${route}`,
              {
                method: req.method,
                headers,
                body:
                  req.method === 'GET' || req.method === 'HEAD'
                    ? undefined
                    : Buffer.concat(chunks),
              },
            )

            const { default: handler } = await server.ssrLoadModule(
              `/api/${route}.ts`,
            )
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

      serve('chat')
      serve('weather')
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
