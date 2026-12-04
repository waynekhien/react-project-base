const DEFAULT_APP_NAME = 'React Project Base'
const DEFAULT_API_BASE_URL = 'http://localhost:3000/api/v1'
const TRAILING_SLASHES_PATTERN = /\/+$/

function readEnvString(value: string | undefined, fallback: string): string {
  const trimmedValue = value?.trim()
  return trimmedValue ? trimmedValue : fallback
}

function normalizeBaseUrl(url: string): string {
  return url.replace(TRAILING_SLASHES_PATTERN, '')
}

export const ENV = {
  APP_NAME: readEnvString(import.meta.env.VITE_APP_NAME, DEFAULT_APP_NAME),
  API_BASE_URL: normalizeBaseUrl(
    readEnvString(import.meta.env.VITE_API_BASE_URL, DEFAULT_API_BASE_URL),
  ),
} as const
