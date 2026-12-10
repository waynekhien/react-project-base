import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const TRAILING_SLASHES_PATTERN = /\/+$/

function resolveProxyConfig(env: Record<string, string>) {
  const target = env.VITE_API_PROXY_TARGET?.trim()
  const basePath = env.VITE_API_BASE_URL?.trim().replace(TRAILING_SLASHES_PATTERN, '')

  if (!target || !basePath || !basePath.startsWith('/')) {
    return undefined
  }

  return {
    [basePath]: {
      target,
      changeOrigin: true,
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxy = resolveProxyConfig(env)

  return {
    plugins: [react(), tailwindcss()],
    ...(proxy ? { server: { proxy } } : {}),
  }
})
