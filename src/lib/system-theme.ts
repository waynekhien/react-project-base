import { NavThemeMode } from '../types/layout-settings.type.ts'
import type { ResolvedNavTheme } from '../types/layout-settings.type.ts'

const DARK_COLOR_SCHEME_MEDIA_QUERY = '(prefers-color-scheme: dark)'

function getDarkColorSchemeMediaQuery(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return null
  }

  return window.matchMedia(DARK_COLOR_SCHEME_MEDIA_QUERY)
}

export function getSystemNavTheme(): ResolvedNavTheme {
  const mediaQuery = getDarkColorSchemeMediaQuery()
  return mediaQuery?.matches ? NavThemeMode.REAL_DARK : NavThemeMode.LIGHT
}

export function subscribeSystemNavTheme(listener: () => void): () => void {
  const mediaQuery = getDarkColorSchemeMediaQuery()
  if (!mediaQuery) {
    return () => {}
  }

  mediaQuery.addEventListener('change', listener)
  return () => {
    mediaQuery.removeEventListener('change', listener)
  }
}

export function resolveNavTheme(
  navTheme: NavThemeMode,
  systemTheme: ResolvedNavTheme,
): ResolvedNavTheme {
  if (navTheme === NavThemeMode.SYSTEM) {
    return systemTheme
  }

  return navTheme
}
