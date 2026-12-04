const DEFAULT_APP_NAME = 'React Project Base'

function readEnvString(value: string | undefined, fallback: string): string {
  const trimmedValue = value?.trim()
  return trimmedValue ? trimmedValue : fallback
}

export const ENV = {
  APP_NAME: readEnvString(import.meta.env.VITE_APP_NAME, DEFAULT_APP_NAME),
} as const
