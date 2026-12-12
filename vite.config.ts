import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { stripTrailingSlashes, toNonEmptyText } from './src/lib/string.ts'

function resolveProxyConfig(env: Record<string, string>) {
  const target = toNonEmptyText(env.VITE_API_PROXY_TARGET)
  const basePath = stripTrailingSlashes(env.VITE_API_BASE_URL)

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
