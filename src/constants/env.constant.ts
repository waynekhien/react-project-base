import { stripTrailingSlashes, toNonEmptyText } from '../lib/string.ts'

const DEFAULT_APP_NAME = 'React Project Base'
const DEFAULT_API_BASE_URL = '/api/v1'

export const ENV = {
  APP_NAME: toNonEmptyText(import.meta.env.VITE_APP_NAME) ?? DEFAULT_APP_NAME,
  API_BASE_URL: stripTrailingSlashes(
    toNonEmptyText(import.meta.env.VITE_API_BASE_URL) ?? DEFAULT_API_BASE_URL,
  ),
} as const
